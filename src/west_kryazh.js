// Кряж на левом берегу Лысьвы. Планы домов, дворов и тропинок общие
// для вида сверху, прогулки и настольного экспорта.
import plan from './west_kryazh_plan.json';
import {dwellings,store} from './west_kryazh_houses.js';
import {lanes,yards} from './west_kryazh_yards.js';
import {landmarks} from './west_kryazh_landmarks.js';

export const footprints=[
  ...plan.homes.map(r=>r[5]),...plan.other.map(r=>r[2]),...plan.works,
  plan.shop,plan.vest,plan.stop,plan.compound
];
export const mapRoads=plan.roads.map(([name,width,type,path])=>[
  type==='p'||type==='t'?'path':'street',width,name,false,false,path
]);

export function buildKryazh(cell){
  lanes(cell,plan);
  yards(cell,plan);
  dwellings(cell,plan);
  store(cell,plan);
  landmarks(cell,plan);
}
