import sites from './municipal.json';
import {miraStair} from './newtown_square_mira.js';
import {mall} from './newtown_square_mall.js';
import {cafe} from './newtown_square_cafe.js';
import {plaza} from './newtown_square_plaza.js';
import {saturnLot} from './newtown_square_lot.js';
import {schoolShell,squareSchool} from './newtown_square_schools.js';
import {sportShell,sport} from './newtown_square_sport.js';
export {squareGrades} from './newtown_square_mira.js';

// Use civicBuilding for the measured footprint, roof, plinth and collisions.
// The two shopfronts and cafe terrace take the place of the generic infill.
export function squareShell(site){
  if(site.id==='sport')return sportShell(site);
  if(site.id!=='city-square'&&site.id!=='saturn')return schoolShell(site);
  const buildings=site.buildings.map(b=>({...b,bands:[],entries:[],profile:{step:0},facades:{}}));
  if(site.id==='saturn')return {...site,buildings,paving:[],parking:[],vehicles:[]};
  return {...site,buildings,tables:[],furniture:site.furniture.filter(([kind])=>kind!=='lamp'),
    paving:site.paving.filter(item=>item.tone!=='plaza-tile')};
}

// Same floor datum as the original shell in civic.js.
function floor(at,spec){
  if(spec.datumAt)return at(...spec.datumAt);
  const levels=spec.outline.map(p=>at(...p)).sort((a,b)=>a-b);
  return spec.datum==='high'?levels.at(-1):levels[Math.floor((levels.length-1)*.45)];
}

export function newtownSquare(cellAt){
  miraStair(cellAt);
  for(const site of sites){
    if(site.id==='sport'){
      const b=site.buildings[0],c=cellAt(...b.outline[0]);
      sport(c,b,floor(c.at,b));
      continue;
    }
    if(site.id==='city-square')plaza(cellAt,site,sites.find(s=>s.id==='saturn'));
    if(site.id==='saturn')saturnLot(cellAt,site);
    if(site.id!=='city-square'&&site.id!=='saturn'){
      squareSchool(cellAt,site,floor);
      continue;
    }
    for(const building of site.buildings){
      const c=cellAt(...building.outline[0]);
      const draw=site.id==='saturn'?mall:cafe;
      draw(c,building,floor(c.at,building));
    }
  }
}
