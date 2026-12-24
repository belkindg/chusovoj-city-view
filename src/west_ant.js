// The western shore at Antybary is inside the original city grid. Keep its
// search labels, road indices, map footprints and walkable terrain in sync.
import plan from './west_ant_plan.json';
import {villageBatches} from './ne_pol.js';
import {settlement} from './west_ant_houses.js';
import {villageSite} from './west_ant_site.js';
export {grades} from './west_ant_ground.js';

export const antMasks=plan.masks;
export const footprints=plan.structures.map(([,p])=>p);
export const mapRoads=plan.roads.filter(row=>row[4]===null)
  .map(([name,width,kind,p])=>[kind==='g'||kind==='r'?'street':'path',width,name,false,false,p]);

export function prepare(data){
  const byEnds=new Map();
  for(const [,width,,points,ends] of plan.roads)if(ends)byEnds.set(ends.join(),[width,points]);
  for(const row of data.roads){
    const line=row[5];
    if(!line||line[0]>-3250||line[0]<-6500)continue;
    const edit=byEnds.get([line[0],line[1],line.at(-2),line.at(-1)].join());
    if(!edit)continue;
    const [width,points]=edit;
    // Preserve the initial direction of the corresponding OSM way.
    const reversed=Math.hypot(points[0][0]-line[0],points[0][1]-line[1])>10;
    row[1]=width;
    row[5]=(reversed?points.slice().reverse():points).flat();
  }
  // Replace only the straight bank and the narrow willow inlet. Keep islands
  // and the other bank unchanged for the map and the walking water test.
  const [from,to,insert,count]=plan.replace;
  const ring=data.water[0][0];
  const at=([x,z])=>ring.findIndex((v,i)=>i%2===0&&v===x&&ring[i+1]===z);
  const first=at(from),last=at(to);
  if(first>=0&&last-first===2*(count+1))ring.splice(first+2,2*count,...insert.flat());
}

export function build(ground,scene,context){
  const {cell,finish}=villageBatches(ground,scene,context,'Антыбары');
  settlement(cell);
  villageSite(cell,context.data.waterLevel);
  return finish();
}
