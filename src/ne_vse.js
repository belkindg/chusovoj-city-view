// Off-line village mesh for both viewers. The long-distance roads, station
// and rail geometry are rendered by ne_roads, ne_station and ne_rail.
import {district} from './ne_vse_geometry.js';
import {sites} from './ne_vse_layout.js';
import {building} from './ne_vse_houses.js';
import {club,school,pavilion,publicYards} from './ne_vse_center.js';
import {surroundings} from './ne_vse_yards.js';

export {places,footprints,modernFootprints,trees,mapRoads,clearings,grades} from './ne_vse_layout.js';
export function build(ground,scene,{Triangles,collision,modern}){
  const region=district(scene,Triangles,ground);
  const now=modern?.(scene,collision)??{scene,collision};
  const current=now.scene===scene?region:district(now.scene,Triangles,ground);
  surroundings(region);
  for(const {s,ring,later} of sites){
    const b=(later?current:region).cell(s.box[0],s.box[1]);
    if(s.kind!=='shelter')(later?now.collision:collision).insert([ring]);
    const periodSign=s.kind==='club'||s.kind==='school'||s.address?.startsWith('70 лет Октября ');
    const signs=periodSign?current.cell(s.box[0],s.box[1]):b;
    if(s.kind==='club')club(b,s,ring,signs);
    else if(s.kind==='school')school(b,s,ring,signs);
    else if(s.kind==='shelter')pavilion(b,s);
    else building(b,s,ring,s.key,signs);
  }
  publicYards(region.cell);
  const update=region.finishCells();
  if(current===region)return update;
  const updateCurrent=current.finishCells();
  return (x,z)=>{update(x,z);updateCurrent(x,z);};
}

