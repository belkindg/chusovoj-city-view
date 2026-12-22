// Отметки в системе высот города. Граница площадки повторяет составной
// контур. Уклон от стен переходит в исходный склон перед соседними домами.
import { distance } from './newtown_ground.js';
import sites from './municipal.json';

const terraces={
  school5:[59.01,13], school7:[53.42,14,['318785345']],
  school9:[41.65,16], school11:[24.39,16],
  // У длинного корпуса № 75 было 5,55 м от пола до земли на южном торце.
  // Промежуточная отметка близка к старому крыльцу у Ленина.
  school75:[13.74,21,['229952973']], school14:[18.03,14,['230604664']],
  'boarding-old':[43.14,11,['231283294']], 'boarding-new':[90.92,16],
  'school-lyamino':[6.87,18],
  'kaleidoscope-1':[23.94,12], 'kaleidoscope-2':[32.27,17,['230604706','230604724']],
  'planet-78':[97.01,14], 'planet-12':[75.07,12], 'planet-10':[71.68,13],
  'science-4':[43.54,14,['229830610']], 'science-5':[45.27,14,['230723040']],
  'science-10':[49.36,13,['229830636']], 'science-14':[57.41,12,['318786561']]
};
function edges(ring){
  return ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length],dx=a-x,dz=b-z;
    return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
  }).filter(e=>Number.isFinite(e.inv));
}
function smooth(t){
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}
export function campusGround(city){
  const neighbours=new Map(city.buildings.map(b=>[String(b[3]),b[2][0]]));
  const patches=[];
  for(const {id,buildings} of sites){
    if(!terraces[id])continue;
    const [floor,reach,near=[]]=terraces[id];
    const footprints=buildings.map(b=>edges(b.outline));
    const corners=footprints.flat(),X=corners.map(e=>e.x),Z=corners.map(e=>e.z);
    const bounds=[Math.min(...X)-reach,Math.min(...Z)-reach,Math.max(...X)+reach,Math.max(...Z)+reach];
    const limits=near.map(k=>neighbours.get(k)).filter(Boolean).map(r=>edges(
      Array.from({length:r.length/2},(_,i)=>[r[2*i],r[2*i+1]])));
    // Проезд у сада на Ленина, 30 проходит в девяти метрах от корпуса.
    if(id==='kaleidoscope-2')for(const [,w,,,,p]of city.roads){
      if(w<4)continue;
      for(let i=2;i<p.length;i+=2){
        const x=p[i-2],z=p[i-1],a=p[i],b=p[i+1],dx=a-x,dz=b-z;
        if(Math.min(x,a)>bounds[2]+w||Math.max(x,a)<bounds[0]-w||
           Math.min(z,b)>bounds[3]+w||Math.max(z,b)<bounds[1]-w)continue;
        const s=(w*.5+.6)/Math.hypot(dx,dz);
        if(Number.isFinite(s))limits.push(edges([[x+dz*s,z-dx*s],[a+dz*s,b-dx*s],[a-dz*s,b+dx*s],[x-dz*s,z+dx*s]]));
      }
    }
    patches.push({bounds,gradeGround(x,z,y){
      let d=Infinity;
      for(const ring of footprints)d=Math.min(d,distance(x,z,ring));
      if(d>=reach)return;
      let weight=smooth((reach-d)/(reach-4));
      for(const limit of limits)weight*=smooth((distance(x,z,limit)-.7)/5.7);
      return {distance:d,weight,y:y+(floor-.015*Math.min(d,4)-y)*weight};
    }});
  }
  return patches;
}
