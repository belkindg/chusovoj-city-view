import { C, walkSurfaces } from './west_rail_parts.js';
import { kalinoPlatforms } from './west_rail_station.js';
import { kalinoHardware } from './west_rail_equipment.js';
import { kalinoCrossings } from './west_rail_crossings.js';
import { komarRail, komarRows } from './west_rail_komar.js';
export { detail } from './west_rail_buildings.js';

// Shared overhead supports follow the curves at Kalino and its long freight fan.
export const kalinoYardRows = [
  { start:[-11925,4525], end:[-11250,3825], half:55, step:48, first:44 },
  { start:[-11250,3825], end:[-10525,3352], half:64, step:48, first:28 },
  { start:[-10525,3352], end:[-10120,3124], half:52, step:48, first:26 },
  { start:[-10120,3124], end:[-9741,2964], half:43, step:48, first:39 },
  { start:[-11758,4394], end:[-11572,4353], half:24, step:48, first:34 },
  { start:[-11572,4353], end:[-10890,4503], half:31, step:48, first:28 },
  { start:[-11427,4015], end:[-11479,4155], half:30, step:46, first:32 },
  { start:[-11479,4155], end:[-11444,4288], half:33, step:47, first:22 },
  { start:[-11444,4288], end:[-11339,4379], half:32, step:46, first:28 },
  ...komarRows,
];

// The ballast in runningRails ends 35 mm above the grade. A short gravel
// slope closes that edge against both the new grid and the lower old cut
// on the line to Lysva. Follow each leg through its original seam.
function toes(batch,axis,ground) {
  for(const side of [-1,1]) {
    let last;
    for(const s of axis.stations) {
      const top=axis.point(s,2.18*side,.035);
      if(top[0]>-9490) { last=undefined; continue; }
      const bottom=axis.point(s,2.54*side);
      bottom[1]=Math.min(top[1]-.095,ground(bottom[0],bottom[2])-.13);
      if(last)batch.quad(last[0],last[1],bottom,top,C.gravel);
      last=[top,bottom];
    }
  }
}

export function kalinoRail(batch, details, ground, walking, data, specs, axes) {
  if (!data) return null;
  const rail=new Map();
  let bridge;
  for(const [i,spec] of specs.entries()) {
    // Each of the three through lines shares its OSM id with the section
    // east of the seam at −9628.55 m. Use its westward continuation here.
    const axis=axes[i];
    if(axis.xy[0][0]>-9629 && axis.xy.at(-1)[0]>-9629) {
      if(spec.way==='293888365'||spec.way==='1032756671'||spec.way==='1032776121')toes(batch,axis,ground);
      continue;
    }
    if(!spec.bridge)toes(batch,axis,ground);
    if(+spec.way===121042549)bridge=spec;
    // A second section of 1107002602 starts at the old southern edge.
    // Its predecessor still owns the signals measured from Kalino.
    if(!spec.continuation)rail.set(+spec.way,axis);
  }
  const walk=walkSurfaces(walking);
  kalinoPlatforms(batch,details,ground,walk,data);
  kalinoCrossings(batch,ground,walk,rail,data.crossings);
  kalinoHardware(batch,details,ground,walk,rail,data,bridge);
  if(data.south) {
    const south=komarRail(batch,details,ground,walking,rail,data);
    return (x,z)=>walk.obstacle(x,z)||south(x,z);
  }
  return walk.obstacle;
}
