import {model} from './kit.js';
import {datum} from './plot.js';
import {towers} from './house.js';
import {surface} from './site.js';
import {groundwork} from './groundwork.js';
import {yard} from './yard.js';
import {neighbors} from './neighbors.js';
import {cars} from './cars.js';
import {vegetation} from './vegetation.js';

// Только участок № 10. Дома № 8, 50 лет ВЛКСМ, 31, дальний план,
// уличные фонари, свет и камера принадлежат общей прогулке.
export function buildDistrict(plot){
  const m=model();
  m.local=true;
  m.tag('Двор');
  surface(m,plot);
  groundwork(m);
  towers(m,true);
  yard(m,true);
  cars(m,true);
  vegetation(m);
  const block=m.flush();
  block.name='Космонавтов, 10 · двор и дом';
  block.position.y=datum;
  return block;
}
// Unlike the detailed yard, these two buildings have no alternate outline.
export function buildShops(){
  const m=model();
  m.local=true;
  neighbors(m,true);
  const shops=m.flush();
  shops.name='Дом с красной крышей и хлебный киоск';
  shops.position.y=datum;
  return shops;
}
