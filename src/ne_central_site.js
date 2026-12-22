// Центральный (Скальный-2). Distances are metres in the Chusovoy grid.
// Mapped ways retain their vertex order. Extra lean-tos and the narrow paths
// between vegetable plots are estimates from the two aerial views.
import survey from './ne_central_map.json';
import profiles from './ne_roads.json';
import { wallFrame } from './architecture.js';
import { distance } from './newtown_ground.js';
import { clamp, mix, xz } from './newtown_forms.js';

export const house = id => survey.buildings[id < 100 ? 1524347000 + id : 289938000 + id];
export const perimeter = survey.boundaries[289938491];
export const workshopEdge = survey.boundaries[289938497];
export const dwellings = [431, 364, 411, 379];
export const yards = [360, 407, 383, 435, 378, 455, 51, 361, 417, 461, 392, 354, 374];
const publicIds = new Set([...dwellings, ...yards]);
export const distant = Object.keys(survey.buildings).map(k=>Number(k.slice(-3))).filter(id=>!publicIds.has(id));

const streetWidths = {
  289938473:3.9, 289938474:4.2, 289938475:4, 289938486:3.8, 1455539337:4,
  1455539338:3.2, 1455539339:1.55, 1455539340:4.6, 1455539453:4, 1455540679:3.15
};
const paths = [
  [[15414.2,-2882.7],[15425,-2886],[15434.3,-2889.8]],
  [[15400.2,-2856.5],[15419,-2862],[15426.8,-2864.5],[15440,-2866.3],[15451,-2870]],
  [[15420,-2862.4],[15424,-2847.2]],
  [[15424.3,-2863.9],[15420,-2884.5],[15416,-2898],[15428.5,-2901.3]],
  [[15402,-2843.5],[15409.3,-2837.2],[15428,-2837],[15434.8,-2818.1],[15440.9,-2802.4]],
  [[15433.4,-2817.7],[15447,-2821.5],[15455.4,-2823]],
  [[15431.4,-2848.7],[15439,-2837.7],[15452.2,-2824.7]],
  [[15362.5,-2797.5],[15381,-2800.5],[15390,-2801.5],[15390,-2790.2]],
  [[15370.7,-2952.2],[15379,-2951],[15391,-2957],[15404,-2958.8]],
  [[15345,-2849],[15318,-2868],[15289,-2885],[15247,-2939]],
  [[15477.4,-2820.2],[15489.5,-2824.8],[15523.1,-2829.3],[15546,-2830]],
  [[15468.8,-2857.7],[15484,-2856.4],[15527,-2856.9],[15547.6,-2858.4]],
  [[15529.4,-2910.8],[15555.3,-2931.2],[15565.9,-2942],[15559,-2948.5]]
];
// Two ruts continue past the last houses into the garden plots.
const tracks = [
  [[15444.5,-2849.9],[15461.4,-2852.8],[15468.8,-2857.7],[15465.6,-2866.5],
   [15467,-2873],[15475,-2881],[15496,-2890],[15529.4,-2910.8],[15545.2,-2887.2],
   [15547.6,-2858.4],[15546,-2830],[15539,-2778],[15529,-2748],[15506.2,-2729.5]],
  [[15411.9,-2984.1],[15429.4,-2978.7],[15452.6,-2973.5],[15482.3,-2963.8],[15505.7,-2934],[15529.4,-2910.8]],
  [[15406.9,-2970.6],[15416.6,-2956.5],[15433,-2959.1],[15448.8,-2961.3],[15470.2,-2965]],
  [[15106,-2919],[15110,-2893],[15144.6,-2884],[15163.8,-2905],[15166.1,-2925.8],[15167.2,-2928.1]],
  [[15240,-2946.6],[15238,-2938.5],[15221.9,-2933.2],[15207,-2927],[15175,-2921.1],[15162.4,-2923.5]],
  [[15062.2,-2759.3],[15070,-2764.8],[15087.7,-2766.2],[15106.9,-2766.7]],
];
export const lanes = [
  ...Object.entries(survey.streets).map(([id,points])=>({
    points, width:streetWidths[id], kind:id==='1455539339'?'path':id==='1455540679'?'track':'lane', id:+id
  })),
  ...paths.map(points=>({points,width:1.36,kind:'path'})),
  ...tracks.map(points=>({points,width:2.8,kind:'track'}))
];
export const mapRoads = lanes.map(({points,width,kind})=>
  [kind==='path'?'path':'service',width,'',false,false,points.flat()]);

// Two ridge endpoints, depth, eave height and material of small detached roofs.
// A row of lockups has a continuous roof, with individual doors on the street.
const annexes = [
  [15409,-3088,15420,-3099,5.6,2.6,'wood'],
  [15463.1,-3057.2,15477.6,-3073.6,5.9,2.7,'steel'],
  [15442.3,-3028.7,15447.6,-3023.9,4.2,2.5,'steel'],
  [15450.6,-3020.2,15460.4,-3010.6,5.8,2.6,'steel'],
  [15463,-3009,15471.7,-3000.7,6.8,2.7,'steel'],
  [15428,-2993,15435,-2989,4,2.4,'wood'],
  [15437.8,-2981.4,15445.8,-2979.6,3.7,2.3,'wood'],
  [15437.5,-2968,15442.8,-2966.1,4,2.3,'wood'],
  [15417.4,-2941.8,15425.3,-2945.5,5.8,2.8,'wood'],
  [15450.2,-2938.9,15453,-2932.1,4.3,2.2,'wood'],
  [15456.1,-2924.7,15463.5,-2926.7,3.2,2.1,'wood'],
  [15415,-2907.7,15421.2,-2909.5,2.8,2.2,'wood'],
  [15483,-2933,15486.8,-2924.1,6.3,2.8,'wood'],
  [15492,-2922.7,15494,-2915.9,3.2,2.3,'wood'],
  [15474.1,-2885.3,15480.6,-2887.6,3.4,2.3,'wood'],
  [15492,-2879.7,15494.7,-2866.2,3.4,2.7,'wood'],
  [15501,-2863.6,15507,-2864.1,3.8,2.2,'wood'],
  [15509.4,-2834.4,15515,-2835.6,4.2,2.2,'wood'],
  [15534,-2822,15540.8,-2824,3.5,2.3,'wood'],
  [15487.1,-2817.3,15490.2,-2809.4,8.8,2.8,'wood'],
  [15483.2,-2828.9,15483.1,-2835,3.5,2.2,'steel'],
  [15551.7,-2949.2,15568.4,-2960.8,5.9,2.9,'wood'],
  [15552.7,-2924.2,15559.5,-2927.2,3.7,2.6,'wood'],
  [15583.7,-2845,15592.3,-2846.1,3.8,2.5,'wood'],
  [15578.4,-2854.7,15585.7,-2855.6,4.6,2.5,'wood'],
  [15381,-2983.3,15390,-2981.9,4.3,2.4,'wood'],
  [15346.5,-2899.3,15348.7,-2893,4.1,2.2,'wood'],
  [15350.5,-2897.6,15355.9,-2899.2,4,2.3,'wood'],
  [15213,-2963.6,15217.9,-2954.4,6.4,3.4,'wood'],
  [15171,-2935.8,15179.8,-2939.3,6.3,2.8,'wood'],
  [15181.5,-2938.9,15187.9,-2941.3,6.8,3.2,'wood'],
  [15172.9,-2914.7,15180.1,-2917.5,3.6,2.3,'wood']
];
export const sheds = annexes.map(([x,z,a,b,width,top,kind])=>{
  const f=wallFrame([x,z],[a,b],0), p=(u,s)=>xz(f.point(u,0,s*width/2));
  return {ring:[p(0,1),p(f.length,1),p(f.length,-1),p(0,-1)],top,kind};
});
export const footprints = [...Object.values(survey.buildings),...sheds.map(d=>d.ring)];

export const clearings = [
  [[15057,-2905],[15111,-2970],[15255,-3063],[15349,-3085],[15398,-3153],[15475,-3170],
   [15544,-3115],[15571,-3051],[15644,-3052],[15664,-3000],[15609,-2914],[15568,-2891],
   [15601,-2848],[15512,-2781],[15542,-2662],[15515,-2599],[15467,-2571],[15132,-2524],
   [15089,-2720],[15101,-2804]],
  [[15021,-2778],[15075,-2795],[15106,-2779],[15102,-2746],[15045,-2739]]
];
const verges = [];
for (const {points,width,kind} of lanes) {
  const pad=width*.5+(kind==='path'?1.65:2.9);
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[a,b]=points[i],dx=a-x,dz=b-z;
    verges.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz),left:Math.min(x,a)-pad,
      right:Math.max(x,a)+pad,top:Math.min(z,b)-pad,bottom:Math.max(z,b)+pad,r2:pad*pad});
  }
}
export function clears(x,z) {
  if (x<14805 || x>15852 || z< -3100 || z> -2178) return false;
  for (const e of verges) {
    if (x<e.left||x>e.right||z<e.top||z>e.bottom) continue;
    const t=clamp(((x-e.x)*e.dx+(z-e.z)*e.dz)*e.inv,0,1);
    if ((x-e.x-t*e.dx)**2+(z-e.z-t*e.dz)**2<e.r2) return true;
  }
  return false;
}

// Only the last stretch of the regional road reaches a building apron.
// Use its surveyed vertical profile to feather the two earthworks together.
// At the northwest corner of the first block simply picking the nearest
// of the two grades left a two-metre step halfway up the bank.
const approach=[];
let run=0;
for(let i=profiles.central.length-1;i>0&&run<370;i--){
  const [x,z,h]=profiles.central[i],[a,b,k]=profiles.central[i-1];
  const dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
  approach.push({x,z,h,dx,dz,dh:k-h,len,run});
  run+=len;
}
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function roadside(x,z,natural,home,weight,d) {
  if(x<15345||x>15514||z< -3120||z> -2850)return;
  let h,station,r=23;
  for(const s of approach){
    if(Math.abs(x-s.x)>r+s.len||Math.abs(z-s.z)>r+s.len)continue;
    const u=x-s.x,v=z-s.z,t=clamp((u*s.dx+v*s.dz)/(s.len*s.len),0,1);
    const gap=Math.hypot(u-s.dx*t,v-s.dz*t);
    if(gap<r){
      h=s.h+t*s.dh;
      station=s.run+t*s.len;
      r=gap;
    }
  }
  // Leave the 5.8 m deck, shoulders and a small verge to the road builder.
  if(h===undefined || r<=4.3)return;
  const outer=ease((station-224)/24),flat=6.1+outer*1.4,edge=12+outer*4;
  const source=natural+(h-natural)*ease((edge-r)/(edge-flat));
  const along=ease((r-4.3)/(r-4.3+Math.max(.37,d-1.38)));
  const bank=h+(home-h)*along;
  const plain=natural+(home-natural)*weight;
  const y=plain+(source+(bank-source)*weight-plain)*ease((23-r)/7);
  return {distance:-.92,weight:1,y};
}

// Each block sits on its own cut. Blend the two aprons where the terrain
// climbs along the alley, rather than putting all four on a common slab.
export function grades(ground) {
  // The sloping parking courts need their own short shelf as well. Without
  // it, the raw hillside gives nearly 40 cm crossfall over a parked car.
  const parking=[
    [[15413,-2858.2],[15426,-2861.4],[15428,-2854],[15415,-2851.7]],
    [[15441.1,-2798.5],[15447.3,-2799.9],[15448.7,-2792.9],[15442.5,-2791.6]],
    [[15481,-3020.5],[15486,-3022.4],[15488.3,-3015.3],[15483.2,-3013]],
    [[15325,-2776],[15358,-2781.7],[15360,-2770.6],[15328,-2763]]
  ];
  const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
  const grade=ring=>(mean(ring.map(p=>ground.heightAt(...p)))+
      ground.heightAt(mean(ring.map(p=>p[0])),mean(ring.map(p=>p[1]))))*.5;
  const aprons=[
    [grade(house(431))+.46,.021],
    [grade(house(379))+.74,.038],
    [grade(house(455))-.39,.009],
    [grade(house(352))-.14,.018]
  ];
  const pads=[...dwellings,...yards,...distant,-1,-2,-3,-4].map(id=>{
    const ring=id<0?parking[-1-id]:house(id), residential=dwellings.includes(id)||id===352, covered=distant.includes(id)&&id!==352;
    const edges=ring.map(([x,z],i)=>{
      const [a,b]=ring[(i+1)%ring.length],dx=a-x,dz=b-z;
      return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
    });
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
    const [h,fall]=id<0?aprons[-1-id]:[grade(ring),0];
    const shelf=residential?3.25:covered||id<0?1.4:2.25, reach=shelf+(residential?13:covered?8:10);
    return {h,origin:mean(x),fall,edges,shelf,reach,spacing:residential||id<0?1.8:covered?3.6:2.6,
      bounds:[Math.min(...x)-reach, Math.min(...z)-reach, Math.max(...x)+reach, Math.max(...z)+reach]};
  });
  return pads.map(({bounds,spacing})=>{
    const [x0,z0,x1,z1]=bounds;
    const adjacent=pads.filter(({bounds:[a,b,c,d]})=>a<x1&&b<z1&&c>x0&&d>z0);
    return {bounds,spacing,gradeGround(x,z,natural) {
      if(x<x0 || x>x1 || z<z0 || z>z1)return;
      let nearest=Infinity,weight=0,target=0,total=0;
      for(const pad of adjacent) {
        const d=distance(x,z,pad.edges);
        if(d>=pad.reach) continue;
        const t=clamp((pad.reach-d)/(pad.reach-pad.shelf),0,1),blend=t*t*(3-2*t);
        const w=blend/Math.max(1,d*d);
        weight=Math.max(weight,blend);
        nearest=Math.min(nearest,d);
        target+=w*(pad.h+pad.fall*(x-pad.origin)-.013*Math.min(d,pad.shelf));
        total+=w;
      }
      if(total) return roadside(x,z,natural,target/total,weight,nearest)
        ?? {weight,distance:nearest,y:natural+(target/total-natural)*weight};
    }};
  });
}

const vegetation = [
  [15424,-2897.5,4.8,5],[15436,-2871,2.6,5],[15434,-2877,1.4,6],[15432,-2871,1.3,6],
  [15412,-2862,1.7,6],[15404,-2859.2,1.4,6],[15445,-2871,1.6,6],
  [15440,-2813,5.5,5],[15443,-2812,3.3,5],[15439.5,-2811,1.85,6],
  [15447,-2816,1.8,6],[15401,-2821,6.8,2],[15397,-2823,1.5,6],[15381,-2827,1.6,6],
  [15353.4,-2803.6,4.6,5],[15353,-2820.3,3.2,5],[15348,-2836,1.4,6],
  [15372.6,-2762.4,3.6,5],[15376.2,-2762.6,1.8,6],[15380.2,-2762.9,2.2,6],
  [15321,-2771.8,1.47,6],[15319.5,-2774,1.86,6],[15319.1,-2776.7,1.49,6],
  [15335.8,-2793.6,2.92,5],[15337.4,-2796.1,1.25,6],[15339.8,-2795,1.76,6],
  [15355.1,-2792,1.2,6],[15358,-2802.2,1.7,6],[15357.2,-2813.1,1.4,6],
  [15380,-2867,3.4,5],[15389,-2870,1.9,6],[15384,-2887,7.1,2],
  [15460,-2892,7.7,2],[15459,-2899,5.6,5],[15462,-2906,3.1,5],[15462,-2895,3.8,5],
  [15461,-2884,1.8,6],[15465,-2876,2.8,5],[15486,-2868,7.9,2],[15480,-2871,3.2,5],
  [15482,-2820,4.6,5],[15486,-2848,5.2,5],[15479,-2840,2.1,6],[15481,-2805,3.3,5],
  [15542,-2852,4.9,5],[15538,-2853.6,2.3,5],[15532,-2853.9,1.4,6],
  [15536.7,-2867.4,5.3,5],[15533.1,-2865.6,2.4,5],[15530,-2866.2,1.9,6],
  [15514,-2864.1,3.7,5],[15510,-2863.1,1.2,6],[15515.6,-2864,1.7,6],
  [15489,-2864.2,3,5],[15491.4,-2864.8,1.1,6],[15506.7,-2854.1,2.4,5],
  [15498,-2876,4.2,5],[15497.7,-2880,1.47,6],[15521,-2867,1.27,6],
  [15513.3,-2892,4.4,5],[15514.6,-2893.3,2.2,5],[15508,-2891,1.6,6],
  [15481,-2938,6.3,2],[15479.2,-2936,2.8,5],[15476,-2935.6,1.84,6],
  [15467.2,-2946.3,5.8,5],[15459.8,-2958.4,1.51,6],[15461,-2957,1.64,6],
  [15428.5,-3004,6.4,2],[15431,-3002,3.4,5],[15432,-3004.3,1.36,6],
  [15436,-2997.5,1.84,6],[15445,-2995.6,4.4,5],[15453,-3000,4.8,2],
  [15455,-3000,2.8,5],[15464,-2990,1.96,6],[15458,-2984,7.7,2],
  [15407.1,-2949.6,2.56,5],[15367,-2944,1.4,6],[15380,-2921,4.6,5],
  [15465,-2951,3.2,5],[15475,-2964,7.1,2],[15467,-2979,6.4,5],[15457,-2980,4,5],
  [15435,-2955,4.6,5],[15376,-2969,3.5,5],[15385,-2959.6,4,5],[15391,-2972.2,5.7,2],
  [15376,-2999,5.7,5],[15355,-2994,5,2],[15378,-3021,8.7,2],[15368,-3035,7.1,2],
  [15417,-2976,5.3,5],[15423,-2984,6.7,2],[15444,-3063,4.8,2],[15521,-3039,8,2],
  [15321,-2902.1,3.6,5],[15311,-2950.1,9,2],[15270.7,-2918,5,5],[15276,-2906,6.1,2],
  [15238.8,-2910.6,6.3,2],[15233.6,-2907.5,3.6,5],[15219.6,-2899.6,5.7,5],
  [15188,-2948,4.7,5],[15184.7,-2947.1,2.6,5],[15193.6,-2944.8,1.38,6],
  [15191.4,-2944.3,2.08,6],[15209.8,-2946,4.82,5],[15208.3,-2948,2.5,5],
  [15210,-2951,1.69,6],[15232.8,-2959.6,3.9,5],[15229.7,-2959,1.3,6],
  [15173,-2899,1.64,6],[15172,-2897,2.4,5],[15133.1,-2899.2,2.3,5],
  [15188.2,-2888,8.8,2],[15198,-2890.1,6,5],[15128.5,-2891.9,7.3,2],[15107.6,-2874,9.8,2],
  [15101,-2884,8.8,1],[15069.8,-2755.9,7.7,2],[15073.9,-2753.8,6.7,1],[15041,-2763,10.2,1]
];
// Clumps at the far edge of the gardens and along the approach to the farm.
for (const [x,z,r,n] of [
  [15574,-2920,12,12],[15572,-2888,10,7],[15561,-2840,8,6],[15564,-2804,13,10],
  [15524,-2794,8,6],[15579,-2816,17,12],[15563,-2874,7,5],[15582,-2958,6,5],[15524,-2897,4,4],[15536,-2939,6,6],[15518,-2961,10,8],
  [15528,-2973,10,6],[15469,-3108,7,5],[15313,-3039,8,8],[15280,-2977,9,6],
  [15220,-2977,16,9],[15195,-2956,8,6],[15150,-2862,8,9],[15113,-2843,7,7]
]) for(let j=0;j<n;j++){
  const phase=j*2.4+x, spread=r*Math.sqrt((j+1)/n);
  const [a,b]=mix([x,z],[x+Math.cos(phase),z+Math.sin(phase)],spread);
  if(!clears(a,b))vegetation.push([a,b,4.6+(x+j*5)%9,[1,2,0,5][j%4]]);
}
// Young trees now cover the former junction and two strips of dwellings
// along the eastern track. Keep that regrowth only in the present-day view.
export const trees=[],regrowth=[];
for(const [i,p] of vegetation.entries()) {
  const [x,z]=p;
  const onFormerLots=x>15455&&x<15492&&z> -2967&&z< -2860 ||
    x>15511&&x<15593&&z> -2860&&z< -2730 ||
    x>15378&&x<15403&&z> -2836&&z< -2804;
  (onFormerLots?regrowth:trees).push([...p,(i*131+47)%256]);
}
