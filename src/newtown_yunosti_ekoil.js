import * as THREE from 'three';
import { roadFinishes } from './newtown_streets_surface.js';
import { ekoilSigns } from './newtown_yunosti_ekoil_signs.js';
import { parkedCar } from './newtown_parking_cars.js';
import { paint } from './newtown_forms.js';
import { beam, pipe } from './plant.js';

// Юности, 1. Esri World Imagery: T-shaped canopy, shop, two driveways
// and the fenced triangle between them. The survey frame follows Yunosti
// from the north exit toward Mira. u points to the filling station.
const length=Math.hypot(20,75.9),cos=75.9/length,sin=20/length;
const xy=(u,v)=>[455.2+u*cos+v*sin,2000.7-u*sin+v*cos];
const local=(x,z)=>[(x-455.2)*cos-(z-2000.7)*sin,(x-455.2)*sin+(z-2000.7)*cos];
const ring=points=>points.map(([u,v])=>xy(u,v));

// The old 3.5 m OSM service lane cuts through a pump island. Only its
// pavement is retired here, keeping the street index and profile intact.
export const yunostiEkoilMasks=[ring([[4.01,-.1],[80,-.1],[80,81],[4.01,81]])];
export function keepYunostiEkoilTree(x,z) {
  if(x<457||x>565||z<1984||z>2083)return true;
  const [u,v]=local(x,z);
  return !(u>2.3 && u<95 && v>Math.max(-1,Math.min(10,.25*u-2)) && v<89 &&
      (v<82 || u>26) && u<106-.38*v);
}

// In the DEM the valley side continues straight through the site. In photos
// the island bases are almost level, below the avenue and above the treetops
// to the east. Keep a gentle drainage fall towards the outer edge of the lot.
// Blend to the existing banks outside the concrete, not below the buildings.
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function yunostiEkoilGrade(ground){
  const ref=ground.heightAt(...xy(0,39))-1.16;
  return {bounds:[453,1976,585,2096],spacing:1.5,
    gradeGround(x,z,y){
      const [u,v]=local(x,z);
      if(u<5.7||v<-.4||u>107||v>101)return;
      const north=1+13*smooth((u-14)/27);
      const weight=smooth((u-5.7)/26)*smooth((v-north+9)/9)*smooth((101-v)/13)*
        smooth((107-u-Math.max(0,v-42)*.42)/12);
      if(!weight)return;
      const level=ref-(u-56)*.006-(v-46)*.0015+Math.max(0,34-u)*.021;
      return {weight,distance:1-weight,y:y+(level-y)*weight};
    }};
}


// Street View, May 2019. The south and north approaches show four main
// dispenser pairs and the lower freestanding station by the north exit.
// Distances across the forecourt come from the ortho. Sizes of handles,
// trims, equipment behind the shop and the service side are approximate.
const blue=0x183b83,darkBlue=0x112856,white=0xf3f3eb,chrome=0xc2c6c3;
const wall=0xadb1af,zinc=0x939c9f,steel=0x747c7c,black=0x23282a,iron=0x394044;
const concrete=0xc2bfb2;
const point=(u,v,h)=>{
  const [x,z]=xy(u,v);
  return [x,h,z];
};
const rect=(u,v,w,d)=>[
  [u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]
];
const sw=paint(0xffffff);
const mix=(a,b,t)=>a+(b-a)*t;

function stationKit(b,letters,terrain,collision,signs) {
  const at=(u,v)=>terrain.heightAt(...xy(u,v));
  const mark=(u,v,w,d)=>collision.insert([ring(rect(u,v,w,d))]);
  const bar=(a,z,w,d,col)=>beam(b,a,z,w,d,paint(col));
  const tube=(points,r,col,n=7)=>pipe(b,points,r,paint(col),n,true);
  // Footprints in the tilted survey frame. Shells and letters share faces
  // but use the sign atlas only on the front surfaces.
  function prism(poly,h0,h1,col,cap=col){
    const floor=poly.map(([u,v])=>point(u,v,h0)),roof=poly.map(([u,v])=>point(u,v,h1));
    const n=poly.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      b.quad(floor[j],floor[i],roof[i],roof[j],paint(col));
      if(i>0&&j){
        b.face(floor[0],floor[i],floor[j],paint(col));
        b.face(roof[0],roof[j],roof[i],paint(cap));
      }
    }
  }
  const box=(u,v,y,w,d,h,col,cap)=>prism(rect(u,v,w,d),y,y+h,col,cap);
  function panel(name,u,v,y,du,dv,w,h){
    const p=(k,j)=>point(u+k*w*du,v+k*w*dv,y+j*h);
    letters.quad(p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),sw,
      [[0,0],[1,0],[1,1],[0,1]].map(([t,s])=>signs.uv(name,t,s)));
  }
  return {b,at,mark,bar,tube,prism,box,panel,letters,signs};
}

// Keep both driveways passable. The north and south flares meet the edge
// at the same u as the pavement cut. The fenced lawn remains actual terrain.
const north=[[4,0],[6.5,2.05],[10.5,4],[16.5,5.65],[28.2,7.15],[42.5,10.7],[54,11.8],
  [86.4,11.8],[89.3,12.5],[90.1,14.4],[90.2,40.3],[89.2,50.6],[86.7,60.5],
  [81.4,73.2],[76.7,80.5],[72.6,84],[68.8,85.1],[32.3,85.5]];
const turn=[[32.3,85.5],[31.45,84.6],[31,69],[30.7,65.3],[29.6,63.5],[27.5,62.65],
  [25.3,62.6],[19,64.5],[13,66.7],[9.4,69.1],[6.6,72.3],[5.1,75.45],[4,78.5]];
const lawn=[[4,59],[7.6,59],[10.8,58.75],[15.9,57.6],[22.3,55],[27.2,52.65],
  [29.35,50.7],[30,48.7],[30,28.8],[29.35,26.8],[27.55,25.35],
  [24.5,24.55],[14.5,22.06],[10.8,21.7],[8,21.8],[5.95,22.15],[4,22.5]];
const service=[[44,64],[60.5,64],[61.6,64.5],[62,66],[62,77.9],[61.5,78.8],
  [60.35,79.35],[44,79.35],[42.65,78.9],[42.3,77.9],[42.3,65.25],[42.83,64.45]];
const padLift=.059;
function groundworks(c,pavement){
  const {at,bar,b}=c;
  const lay=(u,v,h)=>point(u,v,at(u,v)+h);
  const face=(a,b,d,tone)=>{
    const uv=p=>[p[0]/8,p[2]/8];
    pavement.face(a,b,d,paint(tone),[uv(a),uv(b),uv(d)]);
  };
  // Longest-edge bisection contracts even the narrow triangles along the
  // curved kerb. Refine the ramps, but leave the plate under the canopy coarse.
  function drape(boundary,holes,tint,lift){
    const asVector=poly=>poly.map(([u,v])=>new THREE.Vector2(u,v));
    const faces=THREE.ShapeUtils.triangulateShape(asVector(boundary),holes.map(asVector));
    const pts=[boundary,...holes].flat().map(([u,v])=>[u,v,at(u,v)+lift]);
    const split=(a,q,d,depth=0)=>{
      const tri=[a,q,d];
      let best=0,side=0;
      for(let i=0;i<3;i++){
        const m=tri[i],n=tri[(i+1)%3],len2=(m[0]-n[0])**2+(m[1]-n[1])**2;
        if(len2>best){best=len2;side=i;}
      }
      const l=tri[side],r=tri[(side+1)%3],k=tri[(side+2)%3];
      const u=(l[0]+r[0])/2,v=(l[1]+r[1])/2;
      const flat=u>34&&u<73&&v>17&&v<81;
      if(best<(flat?25:2.25)||depth>=19){
        face(point(...a),point(...d),point(...q),tint);
        return;
      }
      const mid=[u,v,at(u,v)+lift];
      split(l,mid,k,depth+1);split(mid,r,k,depth+1);
    };
    for(const [i,j,k]of faces)split(pts[i],pts[j],pts[k]);
  }
  drape([...north,...turn.slice(1),...lawn],[service],0xcac6bc,padLift);
  // Closed perimeter of the old concrete. Side skirts cover the rise on
  // the downhill side and prevent sunlight leaking under the slab.
  function edge(line,kerb,sidewalk=false){
    for(let i=1;i<line.length;i++){
      const [u,v]=line[i-1],[x,z]=line[i],n=Math.ceil(Math.hypot(x-u,z-v)/1.1);
      const p=(s,r)=>lay(mix(u,x,s/n),mix(v,z,s/n),r);
      // The footway passes through dropped kerbs at both ends and the two
      // flared mouths. Keep the drop clear of the streetlight between them.
      const h=k=>{
        if(!sidewalk)return .105;
        const X=mix(u,x,k/n),Z=mix(v,z,k/n);
        const atWalk=smooth((Math.abs(X-7.71)-.88)/1.03);
        const flare=line===lawn||line===turn?smooth((X-4)/1.92):smooth(Math.min(Z-22.5,59-Z)/1.54);
        return .005+.10*Math.min(atWalk,flare);
      };
      for(let j=0;j<n;j++){
        b.quad(p(j,-.12),p(j+1,-.12),p(j+1,padLift),p(j,padLift),paint(0x908e87));
        if(kerb)bar(p(j,h(j)),p(j+1,h(j+1)),.165,.135,(i+j)%4?concrete:0xb0ada4);
      }
    }
  }
  edge(north,false);edge(turn,true,true);edge(lawn,true,true);
  edge([[4.075,22.5],[4.075,59]],true,true);
  edge([...service,service[0]],true);
  drape(rect(52.1,70.3,16.7,10),[],0xd7d5ce,.094);

  // The approaches start on the original street footpath. At each flare
  // the exact v of the drive edge differs for the left and right shoulder.
  function end(poly,u){
    for(let i=1;i<poly.length;i++){
      const [x,z]=poly[i-1],[p,q]=poly[i];
      if((u-x)*(u-p)<=0&&x!==p)return mix(z,q,(u-x)/(p-x));
    }
  }
  function walk(section,n){
    const u0=7.71,spread=[-.86,-.77,.77,.86];
    let prev;
    for(let i=0;i<=n;i++){
      const row=spread.map(offset=>{
        const u=u0+offset;
        if(section===0){
          const v=mix(-.03,end(north,u)+.02,i/n);
          return lay(u,v,.076);
        }
        if(section===2){
          const v=mix(end(turn,u)-.02,78.52,i/n);
          return lay(u,v,mix(.073,.168,smooth((v-end(turn,u))/1.63)));
        }
        const a=end(lawn,u),q=end(lawn.slice(-6),u);
        const v=mix(Math.min(a,q)-.033,Math.max(a,q)+.033,i/n);
        const bend=smooth((v-23.08)/9.3)*smooth((56.95-v)/14.7);
        const ramp=smooth(Math.min(v-q,a-v)/1.62);
        return lay(u-1.82*bend,v,mix(.077,.166,ramp));
      });
      if(prev){
        for(let k=0;k<3;k++){
          const tone=k===1?0xaba99f:0x938f84;
          face(prev[k],row[k],row[k+1],tone);face(prev[k],row[k+1],prev[k+1],tone);
        }
        const toe=([x,y,z])=>[x,y-.225,z];
        for(const k of [0,3])b.quad(prev[k],row[k],toe(row[k]),toe(prev[k]),paint(0x847f75));
      }
      prev=row;
    }
  }
  walk(0,4);walk(1,41);walk(2,10);
}

// The blue end fascia projects over the silver return and has a white
// stripe. The walk to the shop runs underneath a second, lower roof.
function canopy(c,u,v,y,w,d,h,marks=false){
  const {box,panel}=c;
  box(u,v,y,w-.25,d-.25,.096,0xc7c9c6);
  box(u,v,y+.086,w,d,h-.1,blue,0xb1b6b6);
  box(u,v,y+h-.061,w+.23,d+.23,.11,darkBlue,0xaeb2b0);
  box(u,v,y+h-.017,w+.25,d+.25,.045,blue);
  box(u,v,y+h*.223,w+.026,d+.026,.092,white);
  box(u,v,y+.101,w+.013,d+.013,.049,darkBlue);
  for(let i=1;i<w/1.12;i++){
    box(u-w/2+i*1.12,v,y-.015,.026,d-.33,.021,wall);
  }
  if(marks){
    for(const side of [-1,1]){
      const end=u+side*(w/2+.035);
      box(end,v,y+.074,.075,5.44,.832,blue);
      panel('name',end+side*.055,v,y+.08,0,-side,5.39,.817);
      for(const delta of [-w/2+4.7,w/2-4.7]){
        const front=v+side*(d/2+.032);
        box(u+delta,front,y+.08,5.39,.075,.83,blue);
        panel('name',u+delta,front+side*.056,y+.086,side,0,5.35,.806);
      }
    }
    for(let j=-2;j<=2;j++)for(const h of [-2.88,2.88]){
      box(u+j*8.12,v+h,y-.069,.87,.44,.083,zinc);
      box(u+j*8.12,v+h,y-.083,.76,.34,.024,0xfff7d5);
    }
  }
}

function office(c){
  const {box,at,mark,panel,tube}=c;
  const x0=47.85,x1=67.72,z0=21.3,z1=34.23,u=(x0+x1)/2,v=(z0+z1)/2;
  const base=at(u,v)+.17,w=x1-x0,d=z1-z0;
  box(u,v,base-.48,w+.08,d+.08,.74,zinc);
  box(u,v,base+.26,w,d,3.23,wall);
  box(u,v,base+.23,w+.072,d+.072,.081,chrome);
  mark(u,v,w,d);
  canopy(c,u,v,base+3.49,w+.66,d+.66,.72);
  // Orient every local frame from the outside, left to right.
  const west=(s,y,a,l,h,q,col)=>box(x0-a,z0+s,base+y,q,l,h,col);
  const south=(s,y,a,l,h,q,col)=>box(x0+s,z1+a,base+y,l,q,h,col);
  const north=(s,y,a,l,h,q,col)=>box(x1-s,z0-a,base+y,l,q,h,col);
  const east=(s,y,a,l,h,q,col)=>box(x1+a,z1-s,base+y,q,l,h,col);
  function window(f,s,l,n){
    f(s,.72,.039,l+.205,2.15,.096,white);
    const [du,dv,cu,cv]=f===south?[1,0,x0,z1]:f===west?[0,1,x0,z0]:
      f===north?[-1,0,x1,z0]:[0,-1,x1,z1];
    const step=l/n;
    for(let i=0;i<n;i++){
      const p=s-l*.5+(i+.5)*step;
      f(p,.812,.102,step-.075,1.377,.048,[0x405359,0x34484f,0x41545b,0x364e58][i%4]);
      f(p,2.269,.102,step-.075,.496,.048,0x293a44);
      panel('glass',cu+du*p-dv*.142,cv+dv*p+du*.142,base+.821,du,dv,step-.087,1.354);
      f(p,.795,.14,step-.065,.063,.034,zinc);
    }
    f(s,.733,.19,l+.23,.077,.33,white);
    f(s,2.824,.097,l+.28,.066,.21,zinc);
  }
  for(const f of [west,south,east,north]){
    const l=f===west||f===east?d:w;
    for(let i=1;i<Math.floor(l);i++)f(i,.33,.01,.019,3.16,.019,0x949998);
    for(const s of [.051,l-.051])f(s,.295,.047,.112,3.21,.103,chrome);
  }
  window(west,3.65,4.19,4);window(west,9.1,4.19,4);
  for(const s of [2.85,6.8,13.44,17.42])window(south,s,2.82,3);
  for(const s of [2.8,8.47])window(east,s,2.32,3);
  for(const s of [3.3,6.8,11.2])window(north,s,2.34,2);
  for(const [f,p]of [[south,10.13],[north,16.7],[east,11.78]]){
    const front=f===south;
    f(p,-.023,.06,front?2.14:1.24,2.611,.111,white);
    for(const delta of front?[-.52,.52]:[0]){
      f(p+delta,.02,.14,front?.937:1.067,2.454,.044,front?0x374e56:steel);
      if(front)f(p+delta,.415,.168,.923,.116,.035,white);
      f(p+delta-(delta>0?.34:-.34),.9,.209,.047,.54,.069,chrome);
    }
    f(p,-.209,.59,front?3.6:1.84,.223,1.19,concrete);
  }
  south(10.13,2.756,.092,2.01,.59,.18,blue);
  panel('pay',x0+10.13,z1+.199,base+2.77,1,0,1.93,.554);
  for(const s of [3.1,10,16.9]){
    south(s,3.263,.094,.46,.147,.128,zinc);
    south(s,3.265,.178,.364,.128,.056,white);
  }
  for(const a of [x0-.145,x1+.145])for(const q of [z0+.29,z1-.33]){
    tube([point(a,q,base+3.99),point(a,q,base+.18)],.067,chrome,7);
  }
  for(const k of [1.56,5.5,17.3]){
    // Low ventilation caps on the roof, set back from the fascia.
    box(x0+k,z0+3.7,base+4.18,.68,.71,.34,zinc);
    box(x0+k,z0+3.7,base+4.52,.81,.84,.078,steel);
  }
  const y=at(56.5,47.4)+5.94;
  canopy(c,56.61,47.47,y,37.36,9.07,1.031,true);
  canopy(c,57.35,38.33,y-.43,8.8,10.03,.79);
  for(const x of [53.4,61.34]){
    tube([point(x,z1+1.03,base-.16),point(x,z1+1.03,y-.4)],.184,chrome,10);
    mark(x,z1+1.03,.38,.38);
  }
  return y;
}

// Each dispenser is a separate walkable-around island. The nozzle banks
// face the two lanes and the hoses return to the top of the pump.
function dispenser(c,u,v,y,index){
  const {box,panel,tube}=c;
  box(u,v,y,.601,1.28,.843,zinc);
  box(u,v,y+.035,.632,1.31,.072,iron);
  box(u,v,y+.113,.615,1.296,.635,index?wall:blue);
  box(u,v,y+.831,.654,1.33,.135,chrome);
  box(u,v,y+.917,.435,.682,.38,iron);
  box(u,v,y+1.25,.594,1.007,.52,chrome);
  box(u,v,y+1.772,.551,1.036,.068,steel);
  for(const side of [-1,1]){
    const edge=u+side*.316;
    panel('instrument',edge,v,y+1.324,0,-side,.88,.366);
    if(!index)panel('one',edge,v,y+.14,0,-side,.617,.586);
    else{
      box(edge,v,y+.607,.034,.988,.052,blue);
      panel('number',edge+side*.032,v,y+.31,0,-side,.65,.236);
    }
    const a=v+.54*side;
    box(u+side*.128,a,y+.936,.147,.198,1.078,iron);
    box(u+side*.172,a,y+1.986,.437,.204,.096,steel);
    for(let n=0;n<2;n++){
      const p=v+side*(.414+n*.248);
      const end=u+.359*side;
      // Short asymmetric hose loops; the bottom clears the island.
      tube([point(u+side*.301,p,y+1.997),point(end+side*(.18+.065*n),p+.094*side,y+1.575),
        point(end+side*(.176+.098*n),p+.119*side,y+.389),point(end+side*.061,p,y+.267),
        point(end,p-.085*side,y+.56),point(end,p,y+1.129)],.026,black,5);
      box(end,p,y+1.05,.1,.108,.272,n?(index===4?black:0x3c9562):(index?0x2a78ac:0xa74037));
      box(end+side*.026,p,y+1.258,.108,.136,.067,iron);
      // Trigger guard and the angled grip on the nozzle, separately from
      // the return hose so the profile stays readable beside a parked car.
      const grip=(du,h)=>point(end+du*side,p,y+h);
      tube([grip(.032,1.295),grip(.176,1.174),grip(.126,1.009)],.032,0x282d2e,5);
      tube([grip(.12,1.011),grip(.008,1.055)],.018,steel,5);
      tube([grip(.015,1.316),grip(-.085,1.425)],.022,zinc,6);
    }
  }
}
function pumps(c,ceiling){
  const {at,box,mark,panel,prism,tube}=c;
  for(let i=0;i<5;i++){
    const u=i?41.9+9.66*(i-1):36.35,v=i?47.47:25.55;
    const base=at(u,v)+padLift,H=i?ceiling:base+3.876;
    const island=[[-.73,-2.31],[-.48,-2.64],[.48,-2.64],[.73,-2.31],
      [.73,2.31],[.48,2.64],[-.48,2.64],[-.73,2.31]].map(([x,z])=>[u+x,v+z]);
    prism(island,base-.153,base+.167,0xe0ded4,0xc3c0b2);
    mark(u,v,1.44,5.14);
    for(const row of [-1,1]){
      const z=v+row*1.79;
      box(u,z,base+.159,i?.7:.652,.705,H-base-.12,0xd4d5ce);
      box(u,z,base+.166,.789,.812,.192,chrome);
      box(u,z,H-.269,.752,.761,.293,chrome);
      for(const edge of [-1,1]){
        box(u+edge*(i?.36:.337),z,H-1.48,.02,.66,1.448,0xb0b4b4);
        box(u+edge*(i?.36:.337),z+row*.322,base+.307,.02,.031,H-base-.31,zinc);
      }
    }
    if(!i)canopy(c,u,v,H,.99,4.62,.286);
    box(u,v,H-1.404,.632,2.967,1.423,wall);
    for(const side of [-1,1]){
      const a=u+side*.337;
      box(a,v,H-1.337,.064,2.876,1.205,darkBlue);
      panel('bay'+(i*2+(side===-1?1:2)),a+side*.048,v,H-1.29,0,-side,2.769,1.051);
    }
    dispenser(c,u,v,base+.167,i);
    if(!i)for(const p of [-.68,.68])for(const d of [-2.82,2.82]){
      tube([point(u+p,v+d,base-.09),point(u+p,v+d,base+.57)],.039,blue);
    }
  }
}


// Three batches. The rigid roofs belong to the shadow casters; road paint
// and atlas faces receive sunlight and shadows without projecting their own.
export function yunostiEkoil(terrain,scene,{Triangles,collision,texture}){
  const b=new Triangles(),paving=new Triangles(),letters=new Triangles();
  const signs=ekoilSigns(texture),c=stationKit(b,letters,terrain,collision,signs);
  groundworks(c,paving);
  pumps(c,office(c));
  priceSign(c);fence(c);driveSigns(c);serviceYard(c);vehicles(c,terrain,collision);
  const add=(batch,material,shade)=>{
    const mesh=batch.mesh(material);
    mesh.castShadow=shade;scene.add(mesh);
  };
  add(paving,roadFinishes(texture).street,false);
  add(b,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),true);
  add(letters,signs.material,false);
}


// The price sign is double-faced and bows slightly toward the approaching
// drivers. The flags, sign and the arch-shaped ironwork have separate
// footings so none of them follows the tilted canopy or crosses the walk.
function priceSign(c){
  const {box,mark,at,tube,letters,signs,b}=c;
  const u=17.52,v=53.51,h=at(u,v),width=2.38;
  mark(u,v,2.4,.59);
  box(u,v,h-.18,2.41,.61,.33,concrete);
  box(u,v,h+.137,2.19,.25,1.212,0xe7e9e7);
  const foot=h+1.26,top=h+8.51;
  const segment=(side,i,q,r)=>{
    const k=(i-5)/5;
    const y=mix(foot,top-.294*k*k,r);
    return point(u+.5*width*side*k,v+side*(.35-.144*k*k+q),y);
  };
  for(const side of [-1,1]){
    const p=(i,r,delta=0)=>segment(side,i,delta,r);
    for(let i=0;i<10;i++){
      const j=i+1;
      const uv=(k,r)=>signs.uv('pylon',k/10,r);
      letters.quad(p(i,0),p(j,0),p(j,1),p(i,1),sw,[uv(i,0),uv(j,0),uv(j,1),uv(i,1)]);
      const fill=paint(zinc);
      for(const t of [0,1])b.quad(p(i,t),p(j,t),p(j,t,-.35),p(i,t,-.35),fill);
    }
    for(const i of [0,10])b.quad(p(i,0),p(i,1),p(i,1,-.35),p(i,0,-.35),paint(chrome));
    box(u+side*1.192,v,foot-.04,.081,.447,top-foot-.209,chrome);
    tube([point(u+side*.846,v-.135,h+.143),point(u+side*.846,v-.135,foot)],.032,chrome);
  }
  // Three narrow vertical banners. The reverse is seen from the avenue.
  for(let i=0;i<3;i++){
    const x=15.48,z=39.87+i*1.768,y=at(x,z);
    tube([point(x,z,y-.11),point(x,z,y+8.42)],.043,chrome);
    tube([point(x,z,y+8.32),point(x,z+1.485,y+8.202)],.024,steel,5);
    box(x,z,y-.087,.31,.31,.195,concrete);mark(x,z,.19,.19);
    const cloth=(a,t)=>point(x+.097*(1-.9*t)*Math.sin(a*Math.PI*2.73+.62*i+t*2.86),
      z+.035+a*1.294+.047*(1-t),y+4.251+t*4.05-.106*a+.043*Math.sin(a*4.52+i)*(1-t));
    for(let j=0;j<5;j++)for(let k=0;k<5;k++){
      const a=j/5,d=(j+1)/5,t=k/5,q=(k+1)/5;
      const uv=(l,r)=>signs.uv('flag',1-l,r);
      if(k===4)letters.quad(cloth(a,t),cloth(d,t),cloth(d,q),cloth(a,q),sw,
        [uv(a,0),uv(d,0),uv(d,1),uv(a,1)]);
      else b.quad(cloth(a,t),cloth(d,t),cloth(d,q),cloth(a,q),paint(0xeeeef0));
    }
  }
}

function fence(c){
  const {at,bar,tube,mark}=c;
  const u=9.33,a=22.24,d=58.35,n=11;
  const atFence=(s,y,dx=0)=>point(u+dx,s,at(u,s)+y);
  const rod=(x,z,r=.021)=>bar(x,z,r,r,iron);
  mark(u,(a+d)/2,.124,d-a);
  for(let i=0;i<=n;i++){
    const p=mix(a,d,i/n);
    rod(atFence(p,-.09),atFence(p,1.117),.063);
    tube([atFence(p,.968),atFence(p,1.046)],.062,zinc,8);
    tube([atFence(p,1.046),atFence(p,1.132)],.087,0xd7dfd9,8);
    tube([atFence(p,1.132),atFence(p,1.167)],.056,chrome,8);
    if(i===n)break;
    const q=mix(a,d,(i+1)/n),mid=(p+q)/2;
    bar(atFence(p,.057),atFence(q,.057),.145,.12,concrete);
    rod(atFence(p,.158),atFence(q,.158),.043);
    const wave=t=>.805+.235*Math.sin(Math.PI*t);
    for(let j=1;j<=18;j++){
      const x=mix(p,q,j/18),h=wave(j/18);
      rod(atFence(mix(p,q,(j-1)/18),wave((j-1)/18)),atFence(x,h),.034);
      if(j<18&&(j<8||j>10))rod(atFence(x,.148),atFence(x,h+.054),.024);
    }
    // A small drop is bent into each panel rather than a texture on a wall.
    const outline=[[0,1.032],[-.028,.893],[-.109,.79],[-.215,.665],[-.264,.576],[-.268,.452],
      [-.215,.328],[-.12,.253],[.015,.226],[.134,.251],[.221,.316],[.266,.436],
      [.242,.583],[.18,.697],[.052,.869],[0,1.032]];
    for(const [j,[x,z]]of outline.entries())if(j)rod(atFence(mid+x,z),
      atFence(mid+outline[j-1][0],outline[j-1][1]),.026);
    rod(atFence(mid,.229),atFence(mid-.086,.518));
    rod(atFence(mid-.086,.518),atFence(mid+.046,.758));
  }
  // Two smaller street-lamps are on the inside of the lawn.
  for(const [x,z]of [[13.7,24.14],[23.53,53.21]]){
    const y=at(x,z);
    tube([point(x,z,y-.06),point(x,z,y+6.71)],.061,zinc,8);
    bar(point(x,z,y+6.69),point(x+1.38,z,y+7.42),.082,.081,zinc);
    bar(point(x+1.22,z,y+7.411),point(x+1.925,z,y+7.429),.239,.155,steel);
    bar(point(x+1.281,z,y+7.359),point(x+1.91,z,y+7.367),.195,.096,white);
  }
}

function driveSigns(c){
  const {at,letters,signs,b,tube,box,panel}=c;
  const sign=(name,x,z,cy,r,du,dv)=>{
    const p=(angle,t,offset)=>point(x+du*Math.cos(angle)*t-dv*offset,
      z+dv*Math.cos(angle)*t+du*offset,cy+Math.sin(angle)*t);
    const uv=(angle,t)=>signs.uv(name,.5+t*.483*Math.cos(angle),.5+t*.483*Math.sin(angle));
    const red=paint(0xc63632);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,d=(i+1)*Math.PI/12;
      b.face(p(a,0,0),p(d,r,0),p(a,r,0),paint(zinc));
      b.quad(p(a,r,0),p(d,r,0),p(d,r,.047),p(a,r,.047),paint(chrome));
      const tri=[p(a,0,.047),p(a,r,.047),p(d,r,.047)];
      if(name)letters.face(...tri,sw,[uv(a,0),uv(a,1),uv(d,1)]);
      else b.face(...tri,red);
    }
    if(!name){
      const corner=(t,h)=>point(x+t*du-.052*dv,z+t*dv+.052*du,cy+h);
      b.quad(corner(-.28,-.057),corner(.28,-.057),corner(.28,.057),corner(-.28,.057),paint(white));
    }
  };
  const exitY=at(19.67,23.93),entryY=at(15.26,66.26);
  tube([point(19.67,23.93,exitY-.16),point(19.67,23.93,exitY+2.61)],.037,zinc);
  sign(null,19.581,23.953,exitY+2.594,.35,.269,.963);
  tube([point(15.26,66.26,entryY-.17),point(15.26,66.26,entryY+2.529)],.041,zinc);
  sign('5',15.212,66.333,entryY+2.443,.352,.852,.524);
  const X=16.95,V=67.46,H=at(X,V);
  for(const k of [-.5,.5])tube([point(X+k,V,H-.1),point(X+k,V,H+2.94)],.035,zinc);
  box(X,V,H+.98,1.045,.073,1.991,zinc);
  panel('plan',X,V+.057,H+1,1,0,1.033,1.951);
  const [u,v]=local(471.17,2033.35),h=at(u,v);
  for(const [id,y]of [['40',2.915],['pass',3.692]]){
    sign(id,u-.04,v+.171,h+y,.354,.97,.242);
  }
}


// Utility yard on the south loop. Low silver-and-blue cabin, guarded caps,
// double-arm light and the yellow sign are visible on the road panorama.
function serviceYard(c){
  const {at,box,tube,panel,mark,bar}=c;
  const h=at(56.86,71.1)+.13;
  box(56.8,71.2,h-.181,4.54,8.4,2.41,wall);
  box(56.8,71.2,h+1.69,4.581,8.451,.607,blue);
  box(56.8,71.2,h+2.277,4.94,8.795,.163,steel,zinc);
  for(let i=0;i<34;i++){
    box(54.446,67.138+i*.247,h+2.34,.172,.058,.117,chrome);
  }
  mark(56.8,71.2,4.54,8.4);
  box(50.5,77.89,h-.261,6.5,2.01,1.896,0x858e90);
  box(50.5,77.89,h+1.634,6.7,2.23,.135,0x4b5559);mark(50.5,77.89,6.5,2.01);
  for(const u of [46.56,50.25]){
    for(const v of [68.94,72.22]){
      tube([point(u,v,h-.04),point(u,v,h+.117)],.64,zinc,12);
      tube([point(u,v,h+.114),point(u,v,h+.193)],.538,steel,12);
      box(u,v,h+.171,.31,.111,.108,black);
    }
  }
  box(44.83,69.37,h-.186,.857,4.66,.841,concrete);
  mark(44.83,69.37,.86,4.66);
  for(const v of [67.1,68.56,70.02,71.63]){
    bar(point(44.94,v,h+.59),point(44.94,v,h+.918),.061,.049,zinc);
  }
  bar(point(44.94,66.94,h+.886),point(44.94,71.82,h+.886),.086,.089,steel);
  for(let i=0;i<5;i++){
    const u=47.5+i*.48;
    tube([point(u,74.83,h-.06),point(u,74.83,h+3.71)],.052,chrome,6);
    box(u,74.83,h+3.661,.166,.166,.18,0xe1be62);
  }
  for(const v of [72.12,73.53])tube([point(45,v,h-.121),point(45,v,h+2.407)],.05,iron);
  box(45,72.828,h+.766,.09,1.54,1.73,steel);
  panel('service',44.937,72.828,h+.781,0,1,1.531,1.701);
  for(const [u,v]of [[43.32,74.37],[86,17.7],[81.52,69.15]]){
    const y=at(u,v);
    tube([point(u,v,y-.169),point(u,v,y+8.47)],.079,zinc,8);
    for(const side of [-1,1]){
      bar(point(u,v,y+8.415),point(u,v+side*1.627,y+8.929),.061,.069,zinc);
      bar(point(u,v+side*1.39,y+8.889),point(u,v+side*2.05,y+8.925),.276,.137,zinc);
      bar(point(u,v+side*1.402,y+8.849),point(u,v+side*2.063,y+8.875),.239,.058,white);
    }
  }
}

function vehicles(c,terrain,collision){
  const carKit={b:c.b,collision,detail:fn=>fn(c.b)};
  const lane=-Math.atan2(sin,cos)*180/Math.PI;
  for(const [u,v,h,model,body]of [
    [44.81,27.26,178.6,'crossover',0x424748],
    [39.58,47.25,1.6,'compact',0xe8e7df],
    [54.23,48.22,1.95,'sedan',0xa9a9a2],
    [63.52,46.91,-1.42,'compact',0x8b3e36]
  ]){
    parkedCar(carKit,[...xy(u,v),lane+h,model,body],(x,z)=>terrain.heightAt(x,z)+padLift);
  }
}

