// Individual structures use the same footprints as the rural collision layer.
import {civicModels} from './west_nikif_civic.js';
import {school} from './west_nikif_school.js';
import {masonry} from './west_nikif_church.js';
import {monastery,boardwalk} from './west_nikif_monastery.js';
import {southGate,southTower,enclosure} from './west_nikif_southgate.js';
import {southHill} from './west_nikif_slope.js';
import {workshops} from './west_nikif_workshops.js';

const models={...civicModels,...masonry,...monastery,...workshops,southGate,southTower,schoolMain:school};

export function detail(cell,ground,context,plan){
  for(const wall of plan.fences??[]){
    if(wall[0]==='custom')enclosure(cell(...wall[1][0]),wall);
  }
  for(const b of plan.buildings){
    const key=b.custom;
    if(!key)continue;
    // The full school and both piers of the northern gate share a datum.
    if(key==='northWing'||(key.startsWith('school')&&key!=='schoolMain'))continue;
    const c=cell(...b.p[0]);
    models[key](c,b);
    if(key==='kazan')boardwalk(c);
    if(key==='southGate')southHill(c);
  }
}
