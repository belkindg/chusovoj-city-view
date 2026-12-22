// South of z=2150 in the New Town. Coordinates are metres in the city grid.
// Outlines: OSM lanes, the aligned courtyard imagery, known entrances in the
// city model. Compare panoramas 230740759-go1, 230740697-go1, 230740721-go4,
// 230732712-go1 and 224329014-go2 in the local review archive.
// Courtyard equipment is reconstructed. The 50 лет ВЛКСМ sites are documented in
// https://souztv.online/sites/default/files/newspaper/pdf/2020-10/ilovepdfmerged9.pdf#page=2
// and https://ok.ru/group/55437341360206/topic/153262674497614 . Positions of the
// small fittings and parked cars are approximate, especially under tree canopy.
import plan from './newtown_southyards.json';
import { local, footway, parking, motor } from './newtown_southyards_ground.js';
import { playground } from './newtown_southyards_play.js';
import { court } from './newtown_southyards_sport.js';
import { barrier, fitting, garden } from './newtown_southyards_small.js';

export const southYardTrees=plan.trees;
const cleared=new Set(plan.cleared.map(([x,z])=>x+','+z));
export function keepSouthYardTree(x,z){
  return z<2148||z>3482||x< -960||x>1800||!cleared.has(x+','+z);
}

export function southYards(cellAt){
  for(const area of plan.areas)court(cellAt(area[1],area[2]),area);
  for(const walk of plan.trails)footway(cellAt(...walk[2][0]),walk);
  for(const bay of plan.bays)parking(cellAt(bay[0],bay[1]),bay);
  for(const car of plan.cars)motor(cellAt(car[0],car[1]),car);
  for(const run of plan.line)barrier(cellAt(run[0],run[1]),run);
  for(const [type,x,z,angle,v,lift] of plan.props){
    const c=cellAt(x,z),p=local(c.at,x,z,angle,lift);
    if(!fitting(c,p,type,v))playground(c,p,type,v);
  }
  for(const bed of plan.gardens)garden(cellAt(bed[0],bed[1]),bed);
}
