// Offline survey of Металлургов, Чунжино, Шибаново, Совхозный and КамГЭС.
// A stable slot is needed by the railway crossings and the period-specific
// paving masks. Surveying a street must not renumber the other streets.
import plan from './five_lanes.json';
import verges from './five_verges.json';

function reviseTile(tiles,[i,length,first,skip,edges]) {
  const tile=tiles[i],previous=tile?.[2];
  if(previous?.length!==length||!previous.startsWith(first))
    throw new Error('Изменилась исходная геометрия улицы, плитка '+i);
  // XZ triangles occupy 24 bytes each, exactly 32 base64 characters.
  // Keep the rest of the source geometry bit-for-bit unchanged.
  const kept=[];
  let previousEnd=0;
  for(let k=0;k<skip.length;k+=2){
    const offset=skip[k]*32;
    kept.push(previous.slice(previousEnd,offset));
    previousEnd=offset+skip[k+1]*32;
  }
  kept.push(previous.slice(previousEnd),edges);
  tile[2]=kept.join('');
}

export function applySurvey(data){
  for(const [id,[width,line]]of Object.entries(plan.axes)){
    const road=data.roads[id];
    road[1]=width;
    road[5]=line;
  }
  data.roads.push(...(plan.paths||[]));
  for(const change of plan.edits)reviseTile(data.paving,change);
  data.paving.push(...plan.tiles);
  const cleared=new Set(plan.removed);
  data.buildings=data.buildings.filter(b=>!cleared.has(String(b[3])));
  for(const b of data.buildings){
    const outline=plan.overrides[b[3]];
    if(outline)b[2]=[outline];
  }
  data.buildings.push(...plan.added);
  const cuts=new Set(verges.removeFences.map(line=>line.join(',')));
  data.fences=data.fences.filter(a=>!cuts.has(a[3].join(',')));
  data.fences.push(...verges.fences);
  const removedLights=new Set(verges.removeLights.map(([x,z])=>x+','+z));
  data.streetLamps=data.streetLamps.filter(([x,z])=>!removedLights.has(x+','+z));
  data.streetLamps.push(...(plan.lights||[]));
  const stop=data.transport?.places?.find(p=>p.title==='Шибаново'&&Math.abs(p.x+1331)<3);
  if(stop)Object.assign(stop,{title:'Станция Шибаново',subtitle:'Железная дорога · платформа и лестница с Путевой',aliases:'вокзал остановка ж д платформа Шибаново'});
}

export function surveyTrees(cells,plant){
  const removed=new Set(verges.removeTrees.map(([x,z])=>x+','+z));
  for(const cell of cells.values()){
    const [x,z,list]=cell;
    if(x< -4500||x>4300||z<0||z>5250)continue;
    cell[2]=list.filter(([px,pz])=>!removed.has(px+','+pz));
  }
  for(const tree of verges.trees)plant(tree);
}
