// Local axes from the long surveyed walls. u follows the wall, v points into
// the block. x runs east and z runs south. All elevations are in game metres.
import {outsideCrossingMasks} from './earthworks.js';
import {clamp} from './newtown_forms.js';

function axes(x,z,dx,dz) {
  const l=Math.hypot(dx,dz),a=dx/l,b=dz/l;
  return {
    at:(u,v)=>[x+a*u-b*v,z+b*u+a*v],
    local:(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b],
  };
}
export const motor=axes(3054.7,1901.2,34,23.4);
export const works=axes(3058,2027,66.9,-23.4);
export const pasture=axes(2861.5,1759.5,19,8.2);
export const ruin=axes(2910.6,2131.1,13.3,5.7);
export const office=axes(2305.9,1710.2,21.6,12.7);
const checkpoint=axes(2282.5,1717.2,6.6,10.2);

// Paths picked on the two satellite coverages. The mill approach bends round
// the wooded bank, climbing from the haul road to a second, higher terrace.
export const millDrive=[[3004,2052.7,64.67],[3013,2056,65.57],[3020,2053,66.42],
  [3029,2043,67.97],[3043,2027,70.52],[3055,2019,72.08],[3074,2011,72.29]];
export const sideTrack=[[3007,1964,55.63],[3019,1940,58.49],[3047,1898,61.28],
  [3054,1893,61.48],[3063,1895,61.78],[3093,1916,63.24],[3112,1942,66.96],
  [3127,1964,70.62],[3132,1976,72.44]];
const frontage=[[3005,2011,60.25],[3017,2003,61.1],[3024,1994,61.49]];
const clip=t=>clamp(t,0,1);
const ease=t=>{t=clip(t);return t*t*(3-2*t);};
const blend=(a,b,w)=>a+(b-a)*w;

function nearest(path,x,z) {
  let distance=Infinity,height=0;
  for(let i=1;i<path.length;i++){
    const [a,b,h]=path[i-1],[c,d,q]=path[i],u=c-a,v=d-b;
    const t=clip(((x-a)*u+(z-b)*v)/(u*u+v*v));
    const r=Math.hypot(x-a-u*t,z-b-v*t);
    if(r<distance){distance=r;height=blend(h,q,t);}
  }
  return {distance,height};
}

// Signed distances to the edges of worked ground. The area between the two
// drives is a steep green embankment. Keep the south wall of 43V on its bench.
function motorEdge(u,v,x){
  return Math.max(-u,u-(v<52?42:47),-v,v-105.6,(v-59)*.43-u,3013.8-x);
}
function millEdge(u,v){
  return Math.max(-u,u-98,v-(u<31?26:21),-v-clamp(9+u*.57,9,28));
}
function farmEdge(u,v){
  return Math.max(-u,u-57,-v-3,v-32);
}

export function retain(x,z){
  if(x>2265&&x<2455&&z>1710&&z<1897){
    const [s,t]=checkpoint.local(x,z);
    if(s>-.4&&s<12.7&&t>-8.8&&t<10)return false;
    // Inside the yard at No. 16 the satellite image shows a clear backing
    // apron on BOTH sides of the long shop. Keep the trees on the road side.
    const [u,v]=office.local(x,z);
    if(v>2&&v<82&&u> -8&&u<128&&z<1803+(x-2294)*1.09&&z>1764+(x-2398)*1.54)return false;
  }
  if(x<2835||x>3170||z<1740||z>2185)return true;
  if(z<1840){
    const [u,v]=pasture.local(x,z);
    return farmEdge(u,v)>3.8 && !(u>49&&u<81&&v>11&&v<42&&Math.abs(v-.8*u+23)<9);
  }
  if(z>2110){
    const [u,v]=ruin.local(x,z);
    return u< -3||u>17||v< -3||v>33.5;
  }
  if(x<2997||z<1880||z>2072)return true;
  return motorEdge(...motor.local(x,z),x)>2.8 && millEdge(...works.local(x,z))>3
    && nearest(millDrive,x,z).distance>6.3 && nearest(sideTrack,x,z).distance>4.1
    && nearest(frontage,x,z).distance>6.2;
}

function grade(x,z,y){
  let soil=0,color;
  const tint=(rgb,weight)=>{if(weight>soil){soil=weight;color=rgb;}};
  if(z<1835){
    const [u,v]=pasture.local(x,z),edge=farmEdge(u,v);
    const level=50.52+.004*v+Math.max(0,u-31)*.044+Math.max(0,v-27)*.046;
    y=blend(y,level,ease((14-edge)/9));
    tint([174,151,121],ease((4-edge)/6));
  }else if(z>2100){
    const [u,v]=ruin.local(x,z),edge=Math.max(-u,u-14.5,-v,v-30.65);
    y=blend(y,66.94,ease((14-edge)/8));
    tint([175,157,130],ease((6-edge)/8));
    tint([106,125,73],ease((edge-1)/7)*ease((18-edge)/8));
  }else{
    const [u,v]=motor.local(x,z),bank=motorEdge(u,v,x);
    const [s,t]=works.local(x,z),upper=millEdge(s,t);
    const driveway=61.67+.002*u-.0025*v-.068*Math.max(0,v-100);
    y=blend(y,driveway,ease((14-bank)/9)*ease((x-3007)/10));
    y=blend(y,72.19+.0048*s-.001*t,ease((13-upper)/8));
    tint([161,153,138],ease((2-bank)/4));
    if(v>61&&v<107)tint([107,119,70],ease((bank-.4)/4)*ease((10-bank)/4));
    tint([184,159,122],ease((3-upper)/5));
    for(const [path,w,falloff]of [[frontage,4.4,4],[millDrive,4.65,5],[sideTrack,2.35,3.3]]){
      const {distance,height}=nearest(path,x,z);
      if(distance>w+falloff)continue;
      const mask=ease((w+falloff-distance)/falloff)*ease((x-3004)/6);
      y=blend(y,height,mask);
      tint([188,170,141],mask);
    }
  }
  return {y,soil,color};
}

// Use the original quarry inset, shared by road, terrain, collision, vegetation
// and building batches. Keep its outer edge intact at the western paddock.
export function terraces(patches){
  const p=patches.find(q=>q.id==='kamges-quarry');
  if(!p)return;
  const [x0,z0]=p.min,[nx,nz]=p.size,h=p.step;
  if(!p.colors){
    const raw=atob(p.color);
    p.colors=Uint8Array.from(raw,c=>c.charCodeAt(0));
  }
  for(const [l,t,r,b]of [[2999,1877,3175,2076],[2845,1740,2937,1835],[2870,2113,2943,2181]]){
    for(let j=Math.max(1,Math.floor((t-z0)/h));j<nz-1&&z0+j*h<=b;j++){
      for(let i=Math.max(1,Math.floor((l-x0)/h));i<nx-1&&x0+i*h<=r;i++){
        const k=i+j*nx,orig=p.heights[k]*.01;
        const {y,soil,color}=grade(x0+i*h,z0+j*h,orig);
        p.heights[k]=Math.round(y*100);
        if(soil>0){
          const variation=((j*17+i*9)%13)-6;
          for(let n=0;n<3;n++)p.colors[3*k+n]=Math.round(blend(p.colors[3*k+n],color[n]+variation,soil));
        }
      }
    }
  }
}

// Remove the paved cap of each cul-de-sac only. Keep the original tile
// slots and the street axes, including the rest of the route to the junction.
export function driveEnds(data){
  const masks=[[[2874,1782],[2930,1782],[2930,1832],[2874,1832]],
    [[2875,2111],[2906,2111],[2906,2153],[2875,2153]],
    [[2910,1831.9],[2924.5,1831.9],[2926,1839.5],[2915.7,1842.8]],
    [[2861.8,2104.5],[2878.9,2115.1],[2875.1,2121.1],[2858.2,2110.3]],
    // Last unpaved stretch of КамГЭС. Begin just beyond the turn for 42.
    [[2905,1975.4],[3004,1999],[3000,2015.6],[2901,1992.2]]];
  for(const tile of data.paving??[]){
    if(!['asphalt','curb','walk','yard'].includes(tile[0])||!tile[2])continue;
    // City paving is tiled in the source grid. Read only the first point
    // to skip distant tiles before decoding the triangle list.
    const first=Uint8Array.from(atob(tile[2].slice(0,12)),c=>c.charCodeAt(0));
    const [x,z]=new Float32Array(first.buffer,0,2);
    if(x<2620||x>3170||z<1540||z>2400)continue;
    const flat=new Float32Array(Uint8Array.from(atob(tile[2]),c=>c.charCodeAt(0)).buffer);
    const rest=[];
    let cut=false;
    for(let i=0;i<flat.length;i+=6){
      const tri=[[flat[i],flat[i+1]],[flat[i+2],flat[i+3]],[flat[i+4],flat[i+5]]];
      const pieces=outsideCrossingMasks(tri,masks);
      if(pieces.length!==1||pieces[0]!==tri)cut=true;
      for(const q of pieces)for(let j=2;j<q.length;j++)rest.push(...q[0],...q[j-1],...q[j]);
    }
    if(!cut)continue;
    const bytes=new Uint8Array(new Float32Array(rest).buffer);
    let text='';
    for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
    tile[2]=btoa(text);
  }
  data.streetLamps=data.streetLamps?.filter(([x,z])=>!(x>=2874&&x<=2930&&z>=1782&&z<=1837)
    &&!(x===2909.96&&z===1991.6));

  // The historic haul line is also an animation path. Keep its slot, width,
  // points and the OSM axis intact, replacing just the flat 14 m ribbon.
  const haul=data.roads?.find(([kind,,,,,p])=>kind==='path'&&p[0]===3865&&p[1]===3012
    &&p.at(-2)===3174&&p.at(-1)===1756.5);
  if(haul)haul[6]=false;

  // The last span along the street at No. 16 is a wooden paling. Only
  // remove that span from the old panel batch. Preserve the rear perimeter.
  const perimeter=data.fences?.find(([,,,p])=>p[0]===2294&&p[1]===1804.8&&p.at(-2)===2327.7&&p.at(-1)===1723.1);
  if(perimeter)perimeter[3]=perimeter[3].slice(0,-2);
  if(data.fences)data.fences=data.fences.filter(([,,,p])=>
    !(p[0]===2305.6&&p[1]===1710.3&&p[2]===2289.6&&p[3]===1715.1)
    &&!(p[0]===2286&&p[1]===1716.1&&p[2]===2282.7&&p[3]===1717.1));
}
