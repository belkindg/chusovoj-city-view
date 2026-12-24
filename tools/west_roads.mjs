// Add western roads only after the existing city and its route indexes are ready.
// Surface meshes live in west_roads.js. Bridge decks use the shared transport
// pipeline so browser walking and the Direct3D guide use the same spans.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {joinApproaches} from '../src/west_roads_join.mjs';

const src=resolve(fileURLToPath(new URL('../',import.meta.url)), process.env.CHUSOVOY_SRC||'src');
const load=name=>JSON.parse(readFileSync(resolve(src,name),'utf8'));

export function join(data,westAddRoads=[]) {
  const plan=load('west_roads.json'), spans=load('west_roads_spans.json');
  const bridges=new Set(plan.bridges);
  data.neMapRoads??=[];
  for(const [name,width,k,points,id] of joinApproaches(plan,westAddRoads)){
    if(!points?.length)continue;
    const kind=k==='h'?'avenue':k==='p'||(k==='d'&&width<2.25)?'path':'street';
    const deck=bridges.has(id);
    const row=[kind,width,name||'',deck,false,points.flat(),true];
    if(!deck){
      data.neMapRoads.push(row);
      continue;
    }
    const span=spans[id];
    if(!span)throw new Error('Нет отметок пролёта OSM '+id);
    const index=data.roads.push(row)-1;
    data.transport.roads.push({way:String(id),rows:[index],width,main:k==='h',west:k,
      bridge:'river',piers:span.piers,profile:span.profile.flat(),river:span.river});
  }
}
