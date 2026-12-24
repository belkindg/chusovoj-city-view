// The shared Kalino plan owns addresses, collisions and terrain shelves.
// Each landmark uses exactly the same footprint and height sample as its pin.
import {middle} from './west_houses.js';
import {station,utility,railwayShed,waterTower,firehouse} from './west_kalino_station.js';
import {school,gym,kindergarten,library,schoolFence} from './west_kalino_school.js';
import {church,spring} from './west_kalino_church.js';
import {grounds,memorial,mill} from './west_kalino_grounds.js';
import {club,clinic} from './west_kalino_civic.js';
import {postwar,podgornaya} from './west_kalino_residential.js';

const landmarks={
  kalSide123:podgornaya,ka1146:club,ka374:clinic,ka575:postwar,
  '1381450818':postwar,'1381450819':postwar,'1381450820':postwar,
  '293888420':utility,'293888424':station,'293888431':railwayShed,'293888434':railwayShed,
  '293888435':waterTower,'902099496':church,
  kalSchool:school,kalGym:gym,kalKindergarten:kindergarten,kalLibrary:library,
  kalFire:firehouse,kalSpring:spring,kalMemorial:memorial,kalMill0:mill
};
export function detail(cell,ground,context,plan){
  for(const b of plan.buildings){
    if(!b.custom)continue;
    const [x,z]=middle(b.p),c=cell(x,z);
    landmarks[b.id](c,b,c.at(x,z),x,z);
  }
  schoolFence(cell,plan);
  grounds(cell,ground,plan);
}
