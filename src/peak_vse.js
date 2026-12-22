// Всесвятская. Старые жилые полосы по обе стороны станции.
// В карту входят исчезнувшие кварталы, а не дополнительные экземпляры
// уцелевших домов. Привязка типовых усадеб внутри полос приближённая.
import plan from './peak_vse_map.json';
import { corners, district, fade } from './ne_vse_geometry.js';
import { gradeBuilding } from './ne_vse_layout.js';
import { house, shed } from './peak_vse_homes.js';
import { civic,postalSign } from './peak_vse_civic.js';
import { outdoor } from './peak_vse_streets.js';
import { places } from './peak_vse_places.js';

export { places };
const sites=[...plan.homes,...plan.aux];
export const footprints=sites.map(s=>corners(s.box));
export const { clearings }=plan;
export const mapRoads=[
  ...plan.streets.map(([w,kind,p])=>[kind==='street'?'residential':w<2?'path':'track',w,'',false,false,p.flat()]),
  ...plan.paths.filter(([w])=>w>=1.2).map(([w,,p])=>['path',w,'',false,false,p.flat()])
];

// At the stop the natural bank is 0.7 m higher than the road. Extend the
// measured longitudinal grade of Sporta across both kerb and waiting area.
const bay={
  bounds:[15238,-6531,15256,-6503],spacing:1.04,
  gradeGround(x,z,y){
    const w=fade((x-15238)/7)*fade((-6503-z)/8)*fade((z+6531)/8);
    if(!w||x>15256)return;
    const t=236.389-.0252*(z+6518.5);
    return {distance:-.01,weight:w,y:y+(t-y)*w};
  }
};
export function grades(ground){
  return sites.map((s,i)=>s.kind==='stop'?bay:gradeBuilding(ground,{
    kind:i>=plan.homes.length?'shed':s.kind==='library'?'shelter':'house',
    box:s.box
  })).filter(Boolean);
}
export function build(ground,scene,{Triangles,collision}){
  const region=district(scene,Triangles,ground);
  for(let i=0;i<sites.length;i++){
    const s=sites[i],ring=footprints[i],b=region.cell(...s.box);
    if(i>=plan.homes.length)shed(b,s,ring);
    else if(!civic(b,s,ring))house(b,s,ring);
    if(s.kind!=='stop'&&s.kind!=='library')collision.insert([ring]);
  }
  postalSign(region);
  outdoor(plan,region);
  return region.finishCells();
}
