// Центральный, summer 1972. The ГГЦ 25 drawing shows one L-shaped row
// plus two staggered blocks astride the eastern lane. The two westernmost
// marks in the L coincide with the existing apartment fronts. Seven more
// are represented below. These are lot-scale estimates, not house addresses.
import { wallFrame } from './architecture.js';
import { clamp } from './newtown_forms.js';
import { distance } from './newtown_ground.js';
import { point, rect } from './city_south_site.js';

export function axis(x,z,heading,y=0) {
  const a=heading*Math.PI/180;
  return wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],y);
}

function parcel([x,z,heading,width,depth,kind],index) {
  const f=axis(x,z,heading);
  const ring=rect(f,-width/2,width/2,-depth/2,depth/2);
  const barrack=kind==='barrack', home=barrack||kind==='house';
  const doors=home?(barrack?[-width*.25,width*.25]:[0]):[];
  return {x,z,heading,width,depth,kind,index,ring,doors,home,barrack};
}

export const houses=[
  [15472.7,-2950.5,351,13.3,7.42,'house'],
  [15484.9,-2910.8,158,9.27,6.72,'house'],
  [15478.8,-2873.9,165,9.2,6.94,'house'],
  [15568.7,-2842.6,270,21.9,8.32,'barrack'],
  [15564.7,-2809.6,264,20.15,7.95,'barrack'],
  [15525.2,-2772.2,107,11.8,7.62,'house'],
  [15516.7,-2751.8,110,9.46,7.11,'house']
].map(parcel);

// Short service ranges are aligned to the same plot edges and traces of
// surviving roofs on the garden track. Front-facing ends remain accessible.
export const backs=[
  [15463.7,-2937.7,348,5.36,3.6,'bath'],
  [15469.5,-2896.4,163,6.8,3.35,'shed'],
  [15586.9,-2828.8,269,6.34,4.45,'bath'],
  [15580.7,-2803.1,269,10.64,4.1,'shed'],
  [15512.3,-2785.9,161,6.47,3.44,'shed'],
  [15522.8,-2759,106,4.45,3.32,'bath']
].map(parcel);
export const veranda=parcel([15391.1,-2828.49,174,6.85,3.52,'shelter']);
export const sandbox=parcel([15388.04,-2821.74,175,5.09,2.27,'play']);
export const footprints=[...houses,...backs,veranda].map(p=>p.ring);
export const clearings=[
  [[15545,-2864],[15600,-2865],[15596,-2790],[15552,-2787],[15537,-2795]],
  [[15503,-2795],[15542,-2798],[15536,-2731],[15507,-2733]],
  [[15454,-2963],[15486,-2963],[15496,-2867],[15453,-2867]]
];

// Every lane connects to an existing track in ne_central. Keep the kink at
// the two southern house fronts instead of extending the road into woodland.
const lane=(points,width=1.22)=>({points,width,kind:'path'});
const junctions=[
  [[15472.6,-2967]],
  [[15492.3,-2888.6]],
  [[15482.8,-2856.3]],
  [[15553.5,-2837.12],[15553.6,-2848.08]],
  [[15550.3,-2803.01],[15551.4,-2813.34]],
  [[15536.6,-2768.3]],
  [[15528.1,-2747.3]]
];
export const lanes=[
  lane([[15547.6,-2858.4],[15553.6,-2858.6],[15553.6,-2848.08],[15553.5,-2837.12],
    [15553,-2830],[15551.4,-2813.34],[15550.3,-2803.01],[15549.5,-2796.8],[15541.4,-2794.1]],1.49),
  lane([[15546,-2830],[15553,-2830],[15557,-2826.8],[15578.8,-2825.8],[15583.9,-2828.8]],1.16),
  lane([[15374.4,-2839.4],[15377.1,-2831],[15377.4,-2813.3],[15381,-2800.5]],1.53),
  lane([[15377.2,-2813.5],[15382,-2812.6],[15391.3,-2812.3],[15403.3,-2816.3],[15411.6,-2811.2]],1.18),
  lane([[15475,-2881],[15472,-2888.8],[15469.5,-2894.0]]),
  lane([[15390,-2801.5],[15391.3,-2812.3]],1.24),
  lane([[15362.4,-2838.6],[15367,-2837],[15373.8,-2832.8],[15377.1,-2831]]),
  ...houses.flatMap(({x,z,heading,depth,doors,index})=>{
    const f=axis(x,z,heading);
    return doors.map((u,j)=>lane([junctions[index][j],point(f,u,depth/2+2.81),point(f,u,depth/2+1.38)],1.24));
  })
];
export const mapRoads=lanes.map(({points,width})=>['path',width,'',false,false,points.flat()]);

// The old road and original courtyards keep their levels. Each added porch
// and its log house get a short level shelf, feathered into the natural bank.
export function grades(ground) {
  const pads=[...houses,...backs,veranda,sandbox].map(({x,z,ring,home,kind})=>{
    const y=ground.heightAt(x,z)*.5+ring.reduce((s,p)=>s+ground.heightAt(...p),0)/8;
    const play=kind==='shelter'||kind==='play';
    const shelf=home?2.4:play?1.2:.64,reach=home?8.6:play?4.35:3.45;
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const edges=ring.map(([x,z],i)=>{
      const [a,b]=ring[(i+1)%ring.length],dx=a-x,dz=b-z;
      return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
    });
    return {edges,shelf,reach,y,bounds:[Math.min(...xs)-reach,Math.min(...zs)-reach,
      Math.max(...xs)+reach,Math.max(...zs)+reach]};
  });
  return pads.map(({bounds})=>{
    const [x0,z0,x1,z1]=bounds;
    const near=pads.filter(({bounds:[a,b,c,d]})=>a<x1&&b<z1&&c>x0&&d>z0);
    return {bounds,spacing:1.6,gradeGround(x,z,natural){
      let distanceToHouse=Infinity,weight=0,total=0,elev=0;
      for(const p of near) {
        const d=distance(x,z,p.edges);
        if(d>=p.reach)continue;
        const t=clamp((p.reach-d)/(p.reach-p.shelf),0,1),w=t*t*(3-2*t);
        const v=w/Math.max(.25,Math.max(0,d-p.shelf)**2);
        distanceToHouse=Math.min(distanceToHouse,d);
        weight=Math.max(weight,w);
        total+=v;
        elev+=v*(p.y-.011*Math.min(d,p.shelf));
      }
      if(total)return {distance:distanceToHouse,weight,y:natural+(elev/total-natural)*weight};
    }};
  });
}
