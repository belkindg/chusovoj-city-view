// Small shops, houses and service yards west of the town centre.
// Sources are the clear 2013/2019 street views, August 2025 panoramas and
// aerial roof outlines. A former utility shed behind Заводская, 28 is gone.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, plaque } from './newtown_forms.js';
import { point, rectangle, rel, ribs } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { base, charcoal, clapboard, iron, on, patch, plot, post, scrub, shellWalls, wires } from './city_valeria_forms.js';
import { birches, garden, numberTwo } from './city_valeria_houses.js';
import { smak, valeria } from './city_valeria_shops.js';

const sites={
  '429857003':firstMay,
  '429813254':service,
  '318785354':smak,
  '427281280':birches,
  '1574057187':valeria,
  '427281283':numberTwo,
  '1275924884':garden,
  '430205752':clearing,
};
export const cityValeriaIds=new Set(Object.keys(sites));
// Each solid footprint is inserted at its actual location. No collision in
// the cleared area or across the open paths round the houses.
export const cityValeriaOpen=cityValeriaIds;
export function cityValeriaModel(c,key,ring){
  sites[key](c,ring);
}

function firstMay(c,r){
  // The 2013 view shows the entire siding and the 5А plate. On the later
  // panorama shrubs obscure nearly all of the front and the door.
  const f=plot(c,r,4),box=[.114,9.79,-3.921,-.076];
  const [front,north,rear,south]=shellWalls(c,f,box,2.595,'#e0e0d7','b',.086,'#88513c');
  for(const face of [front,north,rear,south])clapboard(c,face,.147,2.58,'#e6e4dc',.129);
  lean(c,rectangle(f,...box),base(f),2.574,.39,0,'#635f52','#783b34',.062);
  block(c.b,front,-.084,front.length+.074,2.556,3.081,-.051,.104,paint('#4d695e'));
  block(c.b,front,-.087,front.length+.086,2.506,2.568,-.047,.114,paint('#8b4b38'));
  ribs(c,front,3.081,'#8ca191',.093,2.56,.112);
  const y=rel(c,front,4.819,.291)+.114;
  block(c.b,front,4.276,5.342,y-.082,y+2.196,-.047,.092,charcoal);
  plane(c.b,front,4.335,5.28,y,y+2.137,.11,paint('#a8a9b1'));
  block(c.b,front,5.049,5.231,y+.928,y+.961,.124,.198,iron);
  plaque(c,front,.427,1.718,.042,'5А',.369,.167,'#e9e5db','#4e4942');
  patch(c,f,[[1.96,.019],[7.718,.021],[7.846,2.76],[5.639,6.824],[4.038,7.241],[3.89,3.27],[2.169,2.761]],'#9d8f7c');
  const a=post(c,f,-.92,.31),b=post(c,f,8.81,10.44);
  wires(c,a,b,.277);
  beam(c.b,on(c,f,-1.436,-1.09,-.16),a[1],.148,.14,paint('#927359'));
  beam(c.b,on(c,f,10.69,10.54,-.156),b[0],.14,.14,paint('#978166'));
  scrub(c,f,[-1.223,3.976,.45,8.697],1.13,182);
  scrub(c,f,[5.734,13.695,.243,9.938],1.29,283);
}
function service(c,r){
  // A plain blind wall faces the former refuse point. The large double
  // doors are on the opposite, south-western end of the building.
  const f=plot(c,r,0),box=[-.84,5.86,-10.569,-.406];
  const [front,east,gate,street]=shellWalls(c,f,box,3.423,'#dbd1c2','plaster',.231,'#91826d');
  lean(c,rectangle(f,...box),base(f),3.403,.338,2,'#706964','#766758',.198);
  for(const g of [gate,street]){
    block(c.b,g,-.34,g.length+.34,3.378,4.344,-.069,.34,paint('#514038'));
    ribs(c,g,4.339,'#5f4e46',.343,3.38,.099);
    block(c.b,g,-.36,g.length+.36,4.315,4.381,-.136,.35,charcoal);
  }
  const floor=Math.max(...[1.7,3.31,4.92].map(u=>rel(c,gate,u,.14)))+.112;
  block(c.b,gate,1.63,4.99,floor-.088,floor+2.77,-.012,.037,iron);
  for(const x of [1.698,3.326]){
    plane(c.b,gate,x,x+1.592,floor,floor+2.703,.049,paint('#929393'));
  }
  block(c.b,gate,2.086,3.03,floor,floor+2.03,.052,.076,iron);
  plane(c.b,gate,2.125,2.989,floor+.056,floor+1.989,.084,paint('#929393'));
  block(c.b,gate,2.193,2.237,floor+.821,floor+1.054,.091,.136,iron);
  c.detail(n=>{
    for(const g of [street,east])block(n,g,2.212,2.32,1.866,1.981,.026,.21,charcoal);
    for(const u of [1.669,4.921])for(const v of [.33,1.36,2.47]){
      block(n,gate,u-.026,u+.025,floor+v-.076,floor+v+.076,.071,.109,iron);
    }
    for(let i=0;i<16;i++){
      const u=.331+i*.379,y=.173+.123*Math.sin(i*1.341);
      plane(n,gate,u,u+.155,y,y+.083,.023,paint('#a99b86'));
    }
    beam(n,street.point(9.864,4.312,.36),street.point(9.843,2.783,.23),.027,.031,iron);
  });
  patch(c,f,[[-2.67,-11.313],[-1.617,-15.632],[6.853,-15.277],[7.026,-10.317],[-.771,-10.328],[-.73,-.457],[-1.238,-.921]],'#938b7d');
  scrub(c,f,[.049,9.395,-.149,8.925],1.08,286);
  scrub(c,f,[6.212,12.143,-8.796,.071],.973,191);
}
function clearing(c,r){
  const f=plot(c,r,1);
  // The two southern vertices meet the rear apron of the supermarket.
  // The mast next to its western corner belongs to that model.
  patch(c,f,[[14.47,1.86],[-.45,4.51],[-2.182,-1.686],[.795,-3.549],[5.55,-3.217],
    [8.173,-1.246],[13.898,-1.787],[15.824,.403]],'#a19683');
  scrub(c,f,[.933,14.125,-11.816,-3.836],1.095,398);
  scrub(c,f,[8.773,13.621,-3.819,-2.067],.583,68);
  scrub(c,f,[-.917,2.378,-3.391,-1.682],.612,36);
  c.detail(n=>{
    for(let i=0;i<43;i++){
      const u=7.61+6.1*Math.sin(i*23.44),d=-1.16+1.488*Math.cos(i*1.747),v=rel(c,f,u,d);
      const w=.091+.061*Math.cos(i*2.67);
      block(n,f,u-w,u+w,v+.012,v+.108,d-.09,d+.096,paint(['#aa9d86','#a18b6e','#928a78'][i%3]));
    }
  });
}

// Local plantings, keyed by street wall, measured along the wall and outwards.
const greenery={
  '429857003':[4,[[1.04,2.36,2.89,5],[2.31,1.99,2.12,6],[2.79,5.35,4.28,5],
    [6.569,2.88,3.796,5],[7.31,6.38,3.233,5],[8.341,.56,3.687,5],[9.693,2.13,2.02,6],
    [3.137,11.61,3.41,5],[1.29,8.181,2.8,6],[7.665,10.763,2.19,6]]],
  '429813254':[0,[[4.72,5.943,1.13,6],[7.335,-2.21,1.85,6],[8.471,.39,1.371,6],[10.821,3.188,2.11,5]]],
  '318785354':[0,[[19.034,-.01,1.46,6],[18.129,.703,1.18,6],[-7.561,-3.29,2.27,6],[18.664,-12.79,3.582,5]]],
  '427281280':[0,[[.63,1.946,13.421,2],[-.844,3.174,11.86,2],[11.161,1.597,14.61,2],
    [12.295,3.297,11.91,2],[-3.139,-.417,4.53,5],[.362,-11.913,2.773,6]]],
  '1574057187':[0,[[13.153,-1.462,14.951,2],[14.773,-4.044,12.14,2],[12.316,-9.461,15.84,2],
    [8.393,-10.776,13.142,0],[5.565,-10.521,10.681,5],[2.539,-9.52,12.874,2],[-2.533,-4.264,14.477,2],
    [-3.179,-1.064,9.124,0],[-5.981,-8.04,12.121,0],[15.967,-2.123,4.853,5],
    [16.968,-.747,2.32,6],[14.073,-2.849,3.651,5],[-4.144,-2.451,3.822,5],[-5.157,.276,2.219,6]]],
  '427281283':[2,[[5.85,-.687,6.54,5],[4.9,.48,3.437,5],[.268,-2.804,5.195,0],
    [-1.634,-6.626,4.945,5],[.142,-11.715,4.08,5],[16.514,-14.661,4.821,0],
    [16.682,-16.321,3.482,5],[2.134,-.775,1.734,6],[3.564,-.799,1.834,6]]],
  '1275924884':[0,[[20.793,-3.188,3.597,5],[19.687,-9.119,2.841,5],[20.19,-6.702,1.963,6]]],
  '430205752':[1,[[.432,-8.252,4.367,5],[3.747,-10.803,5.23,5],[6.118,-8.622,4.213,0],
    [11.321,-5.178,2.75,5],[12.941,-9.992,3.129,5],[2.487,-4.171,1.807,6],[4.886,-6.647,2.361,6]]]
};
export function cityValeriaPrepare(data){
  for(const [,,rings,key]of data.buildings){
    const group=greenery[key];
    if(!group)continue;
    const [edge,plants]=group,r=rings[0],a=edge*2,b=(a+2)%r.length;
    const f=wallFrame(r.slice(a,a+2),r.slice(b,b+2),0);
    for(const [i,[u,d,h,k]]of plants.entries()){
      const [x,z]=point(f,u,d);
      data.trees.push([+x.toFixed(2),+z.toFixed(2),h,k,i%6]);
    }
  }
}
