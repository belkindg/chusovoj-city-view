import layout from './skalny_town.json';
import plan from './skalny_homes.json';
import { finishes,seed,finishBatch } from './skalny_homes_forms.js';
import { newtownMaterial } from './newtown_faces.js';
import { apartment } from './skalny_homes_flats.js';
import { blocks } from './skalny_homes_blocks.js';
import { timberHouse,garages } from './skalny_homes_timber.js';
import { property,streetRows } from './skalny_homes_yards.js';

// По одному набору поверхностей на группу смежных кварталов.
// Детали рам и метизов попадают в существующие ближние ячейки посёлка.
export function residential(ctx){
  const mats=finishes(ctx.group,ctx.Triangles);
  const modern={...ctx.modern,panes:new ctx.Triangles()};
  const yards=new Map(layout.yards.map(y=>[y.house,y]));
  return {
    build(spec,b){
      const {id,kind,quarter}=spec;
      const entry=plan.entries[id];
      if(!entry&&kind!=='garage'&&kind!=='brick-apartments')return false;
      const c={...ctx,modern,b,...mats.get(quarter)};
      const k=seed(id);
      if(kind==='brick-apartments')apartment(c,spec,k);
      else if(kind==='garage')garages(c,spec,k);
      else {
        timberHouse(c,spec,entry,k);
        if(kind==='izba')property(c,spec,yards.get(id),k);
      }
      return true;
    },
    finish(){
      streetRows(ctx,ctx.batchFor);
      blocks({...ctx,b:ctx.batchFor('Дворы Гагарина')});
      if(modern.panes.position.length){
        const mesh=finishBatch(modern.panes,newtownMaterial());
        mesh.name='Скальный · домофоны';
        modern.group.add(mesh);
      }
      mats.flush();
    }
  };
}
