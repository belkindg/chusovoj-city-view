// Индивидуальные объекты Верхнечусовских Городков, в исходной сетке
// карты. За адреса, коллизии и обычные дома отвечает общий план.
import {mid} from './west_gorodki_shapes.js';
import {culture,memorial,swans,squares} from './west_gorodki_centre.js';

import {church} from './west_gorodki_church.js';

import {school,craft,garden,gazebo,educationGrounds} from './west_gorodki_education.js';

import {clinic,oldclinic,flats} from './west_gorodki_civil.js';

import {streetDetail} from './west_gorodki_streets.js';
import {market,ermak,post,forecourts,sber,mfc,pickup,dorozhnik,pobedyCorner} from './west_gorodki_trade.js';

import {works,tower,slip,riverside,footings} from './west_gorodki_shore.js';

const models={culture,memorial,swans,church,school,craft,garden,gazebo,clinic,oldclinic,flats,market,ermak,post,works,tower,slip,footings,sber,mfc,pickup,dorozhnik,pobedyCorner};
export function detail(cell,ground,context,plan) {
  for(const item of plan.buildings){
    if(!item.custom)continue;
    const draw=models[item.custom];
    if(draw)draw(cell(...mid(item.p)),item);
  }
  squares(cell);
  educationGrounds(cell);
  forecourts(cell);
  riverside(cell,plan);
  streetDetail(cell,ground,context,plan);
}
