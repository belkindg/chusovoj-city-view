// Cut the embankment, village pads and road shoulders into the same surface used for walking.
import plan from './nw_plan.json';
import {trace,dist,mix,clamp} from './ne_pol_ground.js';

const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const stationLevel=10.359;
export function grades(ground) {
  const tiles=new Map(),size=36;
  const at=(x,z)=>ground.heightAt(x,z);
  function insert(op,ext,spacing) {
    const [a,b,c,d]=ext;
    for(let i=Math.floor(a/size);i<=Math.floor(c/size);i++)
      for(let j=Math.floor(b/size);j<=Math.floor(d/size);j++){
        const key=i*2048+j;
        if(!tiles.has(key))tiles.set(key,{bounds:[i*size,j*size,(i+1)*size,(j+1)*size],spacing,parts:[]});
        const tile=tiles.get(key);
        tile.spacing=Math.min(tile.spacing,spacing);
        tile.parts.push({...op,a,b,c,d});
      }
  }
  function level(p,level,margin,skirt,spacing) {
    const [a,b,c]=p,w=dist(a,b),d=dist(b,c),nx=(b[0]-a[0])/w,nz=(b[1]-a[1])/w,
      x=(a[0]+c[0])*.5,z=(a[1]+c[1])*.5;
    const ex=Math.abs(nx)*w/2+Math.abs(nz)*d/2+skirt+margin,
      ez=Math.abs(nz)*w/2+Math.abs(nx)*d/2+skirt+margin;
    insert({pad:true,x,z,nx,nz,width:w*.5,depth:d*.5,level:level??at(x,z),margin,skirt},
      [x-ex,z-ez,x+ex,z+ez],spacing);
  }
  function axis(path,half,skirt,priority,step) {
    const pad=half+skirt;
    for(let i=1;i<path.length;i++){
      const [x,z,h]=path[i-1],[a,b,y]=path[i],u=a-x,v=b-z,den=u*u+v*v;
      if(den<.0001)continue;
      insert({x,z,h,y,u,v,den,half,skirt,priority},
        [Math.min(x,a)-pad,Math.min(z,b)-pad,Math.max(x,a)+pad,Math.max(z,b)+pad],step);
    }
  }
  for(const [,,p] of plan.houses.houses)level(p,null,1.35,5.45,1.5);
  for(const [kind,,p] of plan.houses.other){
    const hall=kind==='hall';
    level(p,null,hall?1.3:.66,hall?6.75:3.32,hall?1.8:2.25);
  }
  const [P,Q]=plan.rail.platform, [dx,dz]=plan.rail.axis;
  const t=(s,n)=>[P[0]+dx*s+dz*n,P[1]+dz*s-dx*n];
  level([t(-9,-1),t(56,-1),t(56,30),t(-9,30)],stationLevel-.095,.65,10,1.5);
  for(const p of plan.rail.grade)axis(p,3.36,12.35,3,2.25);
  for(const [,width,kind,points] of plan.roads){
    if(kind==='d')continue;
    const trunk=kind==='h',sections=trace(points,trunk?8:6),last=sections.at(-1).s;
    // A symmetric length-based filter smooths the DEM without cutting across the inside of a bend.
    const path=sections.map(({x,z,s},i)=>{
      const center=at(x,z),span=trunk?56:18;
      let sum=0,total=0;
      for(let j=Math.max(0,i-11);j<=Math.min(i+11,sections.length-1);j++){
        const pt=sections[j],w=Math.max(0,1-Math.abs(pt.s-s)/span);
        if(w){sum+=w*at(pt.x,pt.z);total+=w;}
      }
      return [x,z,mix(center,sum/total,smooth(Math.min(s,last-s)/span))];
    });
    axis(path,width*.5+(trunk?1.55:.46),trunk?11.5:4.1,trunk?2:1,trunk?2.25:2);
    if(trunk)for(const [a,b] of plan.bus){
      const stop=sections.reduce((v,n)=>Math.hypot(n.x-a,n.z-b)<Math.hypot(v.x-a,v.z-b)?n:v);
      const q=(s,n)=>[stop.x-stop.nz*s+stop.nx*n,stop.z+stop.nx*s+stop.nz*n];
      const sign=Math.sign((a-stop.x)*stop.nx+(b-stop.z)*stop.nz);
      level([q(-13,4*sign),q(13,4*sign),q(13,14*sign),q(-13,14*sign)],at(stop.x,stop.z),.8,9,1.5);
    }
  }
  return Array.from(tiles.values(),({bounds,spacing,parts})=>({bounds,spacing,
    gradeGround(x,z,natural){
      if(x<bounds[0]||x>bounds[2]||z<bounds[1]||z>bounds[3])return;
      let padGap=Infinity,pad=0,blend=0,total=0;
      let route=0,w=0,near=Infinity,best=Infinity;
      for(const o of parts){
        if(x<o.a||x>o.c||z<o.b||z>o.d)continue;
        const rx=x-o.x,rz=z-o.z;
        if(o.pad){
          const d=Math.hypot(Math.max(0,Math.abs(rx*o.nx+rz*o.nz)-o.width),
            Math.max(0,Math.abs(rz*o.nx-rx*o.nz)-o.depth));
          const weight=1-smooth((d-o.margin)/o.skirt);
          if(!weight)continue;
          const factor=weight*weight/(.18+d*d);
          total+=factor;pad+=factor*o.level;blend=Math.max(blend,weight);padGap=Math.min(padGap,d);
        }else{
          const t=clamp((rx*o.u+rz*o.v)/o.den);
          const d=Math.hypot(rx-o.u*t,rz-o.v*t),gap=d-o.half;
          if(gap>o.skirt)continue;
          const weight=1-smooth(gap/o.skirt),rank=gap+(1-weight)*3-o.priority*.32;
          if(rank>=best)continue;
          route=mix(o.h,o.y,t)-(o.priority===3?.085:0);
          near=gap;best=rank;w=weight;
        }
      }
      if(!w&&!total)return;
      const level=total?mix(natural,pad/total,blend):natural;
      if(near>0&&blend)w*=1-smooth(near/1.7)*(1-smooth(padGap/3));
      return {y:mix(level,route,w),distance:Math.max(0,Math.min(near,padGap)),weight:Math.max(w,blend)};
    }
  }));
}
