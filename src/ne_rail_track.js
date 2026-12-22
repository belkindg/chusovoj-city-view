// Horizontal and vertical survey shared by terrain, the flat map, sleepers,
// catenary, crossings and the walkable bridge. Heights use the Chusovoy datum.
import survey from './ne_rail.json';
import { line3 } from './ne_rail_end.js';

const clamp = (v, lo=0, hi=1) => Math.max(lo, Math.min(hi,v));
const smooth = v => (v=clamp(v), v*v*(3-2*v));
export const mainBridge = {start:3237.19,end:3244.70};
export const halt = {id:'halt', ...line3(survey.halt), points:survey.halt,
    sections:[],decks:[],pipes:[],wired:true};
export const signals = survey.signals;
const wired = new Set(['main','467964221','467964222','289938464']);
const dormant = new Set(['1028534448','1028537539']);
const groups = new Set(['467964221','467964222','289938464','289938468','467964231']);
export const tracks = Object.entries(survey.lines).map(([id,points]) => {
  const main=id==='main', old=id==='pit'||id==='skalny', bare=dormant.has(id);
  return {id,points,...line3(points),main,old,bare,second:groups.has(id),
          wired:wired.has(id),decks:[],pipes:[],sections:[]};
});
export const route = Object.fromEntries(tracks.map(t=>[t.id,t]));
export const mapRoads = tracks.filter(t=>!t.bare).map(t=>
  ['rail',2.5,'',false,false,t.points.flatMap(([x,,z])=>[x,z]),false,.03]);

// Surveyed road axes. A board goes between the railheads, with gaps on
// both inner edges. The direction controls the skew of the whole deck.
const widths = {52361307:5.5,738938975:4.8,738938979:1.6,738938985:2.6,
               1524347027:6.2,477965235:6.2,289938471:4.7,289938484:5.8};
function crossing(id,road,s,ux,uz){
  const track=route[id];
  const [x,y,z]=track.point(s),[a,,b]=track.point(s+.2);
  const dx=(a-x)*5,dz=(b-z)*5;
  const walk=!road||road===738938979;
  if (!road){ux=-dz;uz=dx;}
  const width=widths[road]??1.7;
  const sine=dx*uz-dz*ux, slope=(dx*ux+dz*uz)/sine;
  const half=(width+(walk?.32:.82))*.5/Math.abs(sine);
  const raise = track.bare ? -.09 : road===738938975||road===738938979||road===738938985 ? .19 : .135;
  const at={track,road,s,x,y,z,ux,uz,slope,half,width,walk,raise};
  track.decks.push(at);
  return at;
}
export const crossings=survey.crossings.map(row=>crossing(...row));
crossings.push(crossing('main',0,3595.216));

// The pipe portals are at the toes of the slopes. The lateral cut into each
// toe exposes the mouth, yet leaves a continuous crown across the ballast.
export const pipes = [
  ['pit',483.0,[10065,191.03,-8609],[10089,189.04,-8573],1.35],
  ['pit',1002.9,[10574,191.33,-8646],[10574,191.22,-8614],1.34],
  ['pit',5864.2,[13126,188.15,-5058.78],[13092.5,186.75,-5057.16],1.98],
  ['main',1742.9,[13539,231.65,-6366],[13520,230.74,-6340],1.18],
  ['main',1987.1,[13743,233.50,-6236],[13732,231.64,-6213],.94],
  ['main',5457.6,[14702,239.34,-8859],[14725,239.22,-8853],.75],
  ['main',5516.4,[14714,239.37,-8918],[14735,239.20,-8909],.75]
].map(([key,s,a,b,width])=>{
  const t={s,a,b,width};
  route[key].pipes.push(t);
  return t;
});

// Compact cell index shared by tree clearance, poles and the ground sampler.
const tiles = new Map(), cellSize=36;
const cell = (x,z)=> Math.floor(x/cellSize)*65536+Math.floor(z/cellSize);
const extents = (points,pad) => {
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[2]);
  return [Math.min(...xs)-pad,Math.min(...zs)-pad,Math.max(...xs)+pad,Math.max(...zs)+pad];
};
function section(track,i,j) {
  const {chain,points,main,old,id}=track;
  const a=chain[i], b=chain[j];
  const decks=track.decks.filter(d=>a<d.s+22&&b>d.s-22);
  const pipes=track.pipes.filter(t=>a<t.s+34&&b>t.s-34);
  const atSpan=main && a<mainBridge.end+14&&b>mainBridge.start-14;
  const joint=old && (id==='skalny'||a<630);
  const forest=(id==='pit' && a>700 && (b<4760||a>5590))||
    (main && (b<3070 || a>4890));
  const full = track.bare ? 3.5 : forest ? 7.3 : joint ? 3.8 : 5.9;
  const margin = forest || pipes.length ? 21.5 : joint ? 10 : 15;
  // The warehouse and substation floors use a 3 m grid. Keep that spacing
  // along their whole yard to avoid cracks at the ends of turnouts.
  const yard=!track.wired&&!old;
  const spacing = decks.length||atSpan ? 2.25 : pipes.length||id==='halt'||yard ? 3 : 4.5;
  const legs=[];
  for(let k=i;k<j;k++){
    const [x,y,z]=points[k], [cx,cy,cz]=points[k+1];
    const len=chain[k+1]-chain[k];
    const dx=(cx-x)/len,dz=(cz-z)/len;
    legs.push({x,y,z,dx,dz,len,s:chain[k],grade:(cy-y)/len});
  }
  const bounds=extents(points.slice(i,j+1),margin);
  function project(x,z,radius=margin) {
    if (x<bounds[0]||x>bounds[2]||z<bounds[1]||z>bounds[3]) return;
    let best=radius*radius,hit,offset=0;
    for (const leg of legs){
      const ux=x-leg.x,uz=z-leg.z;
      const f=clamp(ux*leg.dx+uz*leg.dz,0,leg.len);
      const dist=(ux-leg.dx*f)**2+(uz-leg.dz*f)**2;
      if (dist<best) {best=dist;hit=leg;offset=f;}
    }
    if (!hit) return;
    return {distance:Math.sqrt(best),s:hit.s+offset,y:hit.y+offset*hit.grade,
            q:(z-hit.z)*hit.dx-(x-hit.x)*hit.dz};
  }
  function gradeGround(x,z,natural) {
    const p=project(x,z);
    if(!p) return;
    const {distance:d,s,q}=p;
    let target=p.y-.09;
    // The old stock rails on either side of the throat retain their grade.
    if (joint && d>3.25) {
      const existing=distanceToOldRail(x,z);
      if (existing<d && existing<3.3) return;
    }
    for (const deck of decks) {
      const along=Math.abs(s-deck.s-deck.slope*q)-deck.half;
      if (along>4) continue;
      const factor=1-smooth((along-.5)/3.5);
      target += (deck.raise+.09)*factor;
    }
    if(atSpan){
      const edge=Math.max(mainBridge.start-s,s-mainBridge.end);
      if(edge<2.7) target+=(Math.min(natural,target-1.67)-target)*(1-smooth((edge+.6)/3.3));
    }
    const weight=1-smooth((d-full)/(margin-full));
    let y=natural+(target-natural)*weight;
    for(const pipe of pipes) for(const [a,b,c] of [pipe.a,pipe.b]) {
      const r=Math.hypot(x-a,z-c);
      if (r<6.5 && d>4.5){
        const cut=(1-smooth((r-1.3)/5.2))*smooth((d-4.5)/3);
        y+= (Math.min(y,b-.22)-y)*cut;
      }
    }
    // A negative priority is reserved for the central part of the formation.
    return {distance:(d-4.65)*.215,weight,y};
  }
  const sec={track,project,gradeGround,spacing,bounds,a,b};
  for(let col=Math.floor(bounds[0]/cellSize);col<=Math.floor(bounds[2]/cellSize);col++){
    for(let row=Math.floor(bounds[1]/cellSize);row<=Math.floor(bounds[3]/cellSize);row++){
      const key=col*65536+row;
      if(!tiles.has(key)) tiles.set(key,[]);
      tiles.get(key).push(sec);
    }
  }
  return sec;
}

for(const track of [...tracks,halt]){
  for(let i=0;i<track.points.length-1;i+=3){
    track.sections.push(section(track,i,Math.min(i+3,track.points.length-1)));
  }
}
const oldLegs=[];
export function prepare(data){
  oldLegs.length=0;
  for(const spec of data.transport?.tracks??[]){
    if(!['1028580998','289940531','1028567865'].includes(String(spec.way)))continue;
    const line=spec.profile;
    for(let i=3;i<line.length;i+=3){
      const x=line[i-3],z=line[i-1],dx=line[i]-x,dz=line[i+2]-z;
      if(x<9600||x>10310)continue;
      const ll=dx*dx+dz*dz;
      if(ll>1e-6)oldLegs.push({x,z,dx,dz,ll,way:String(spec.way)});
    }
  }
}
function distanceToOldRail(x,z) {
  let best=30**2;
  for(const leg of oldLegs) {
    const u=x-leg.x,v=z-leg.z;
    if(Math.abs(u)>22||Math.abs(v)>22)continue;
    const t=clamp((u*leg.dx+v*leg.dz)/leg.ll);
    best=Math.min(best,(u-t*leg.dx)**2+(v-t*leg.dz)**2);
  }
  return Math.sqrt(best);
}

// Keep saplings clear of the spillways, bridge faces and sight lines to the
// crossing boards. Coarse forest-mask pixels cover some of these openings.
const square = (x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]];
export const clearings=[
  ...pipes.flatMap(({a,b})=>[a,b].map(([x,,z])=>square(x,z,5.2))),
  square(14756,-6724,15),
  ...crossings.filter(c=>!c.walk&&!c.track.bare).map(c=>square(c.x,c.z,13.6))
];
export function legacyOffset(way,point,along){
  const [x,,z]=point(along),[u,,v]=point(along,1);
  let best=Infinity,q;
  for(const leg of oldLegs){
    if(leg.way!==way)continue;
    const a=x-leg.x,b=z-leg.z;
    const t=clamp((a*leg.dx+b*leg.dz)/leg.ll);
    const dx=t*leg.dx-a,dz=t*leg.dz-b;
    const r=dx*dx+dz*dz;
    if(r<best){best=r;q=dx*(u-x)+dz*(v-z);}
  }
  return q;
}
const empty = [];
export function nearest(x,z,radius=8,except) {
  let hit;
  for(const sec of tiles.get(cell(x,z))??empty){
    if (sec.track===except) continue;
    const p=sec.project(x,z,radius);
    if (!p)continue;
    radius=p.distance;
    hit={...p,track:sec.track};
  }
  return hit;
}
function stepHalt(x,z) {
  return Math.abs(x-11955)<39&&Math.abs(z+7199)<31 &&
     Math.abs(.799*(z+7199)-.602*(x-11955))<8.5;
}
export function clears(x,z){
  if(stepHalt(x,z))return true;
  const p=nearest(x,z,8.2);
  return !!p&&p.distance<(p.track.bare?3.2:p.track.wired?8.2:5.7);
}
export function blocksPole(x,z){
  return stepHalt(x,z)&&.799*(z+7199)-.602*(x-11955)<0 ||
    x<10290&&z< -7700&&!!nearest(x,z,2.5);
}
export function grades(ground,data){
  if(data&&!oldLegs.length)prepare(data);
  return [...tracks,halt].flatMap(t=>t.sections).sort((a,b)=>a.spacing-b.spacing);
}

// Height is continuous underfoot between the deck and both approaches.
export function walkingSurfaces(bridges,ground) {
  const deck = (axis,start,stop,q0,q1,h,ramp)=>{
    const points=axis.chain.filter(v=>start<v&&v<stop).map(v=>axis.point(v));
    const [x0,z0,x1,z1]=extents([axis.point(start),...points,axis.point(stop)],Math.max(-q0,q1)+1.5);
    function project(x,z) {
      let s;
      if(x<x0||z<z0||x>x1||z>z1)return;
      if(axis===halt){
        const [ax,,az]=axis.point(0);
        s=(x-ax)*.799+(z-az)*.602;
        const [u,,v]=axis.point(s);
        return {s,q:(z-v)*.799-(x-u)*.602};
      }
      const p=nearest(x,z,Math.max(-q0,q1)+1);
      return p?.track===axis?p:null;
    }
    bridges.push({
      lift:0,
      contains(x,z){
        const p=project(x,z);
        return p&&p.s>start&&p.s<stop&&p.q>q0&&p.q<q1;
      },
      heightAt(x,z) {
        const s=project(x,z)?.s??start, h0=ground.heightAt(x,z);
        const weight=clamp(Math.min(s-start,stop-s)/ramp);
        return h0+(axis.point(s)[1]+h-h0)*weight;
      }
    });
  };
  deck(route.main,mainBridge.start-7,mainBridge.end+7,-2.35,2.35,.173,3.5);
  deck(halt,11.7,66.3,-4.35,-1.94,.52,1.3);
}

