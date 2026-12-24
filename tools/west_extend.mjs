// All existing index-based edits (yards, turnouts, roads) must run before
// this pass. Terrain is unpacked after their local height calculations too.
import {join as joinWestRoads} from './west_roads.mjs';
import {localPlanting} from './woodland.mjs';

function trimCells(cells,origin,runs){
  const [x0,z0]=origin;
  const cut=new Uint8Array(4858*2941);
  for(const [k,n] of runs)cut.fill(1,k,k+n);
  function keep(x,z,rim){
    if(x<x0)return false; // the former western backdrop is now real terrain
    if(rim)return true;
    const i=Math.round((x-x0)/6),j=Math.round((z-z0)/6);
    return i<0||j<0||i>=4858||j>=2941||!cut[i+j*4858];
  }
  const result=[];
  for(const cell of cells){
    const [x,z,s]=cell;
    if(x>x0+2600){result.push(cell);continue}
    if(x<x0-180)continue;
    const rim=s[0]==='^';
    if(!rim&&s[0]!==':'){
      const list=JSON.parse(s).filter(([x,z])=>keep(x,z,false));
      if(list.length)result.push([x,z,JSON.stringify(list)]);
      continue;
    }
    const bytes=Buffer.from(s.slice(1),'base64');
    let end=0;
    for(let i=0;i<bytes.length;i+=6){
      const X=x+(rim?bytes[i]-84:bytes.readInt16LE(i)/100),Z=z+(rim?bytes[i+1]-84:bytes.readInt16LE(i+2)/100);
      if(!keep(X,Z,rim))continue;
      if(end!==i)bytes.copy(bytes,end,i,i+6);
      end+=6;
    }
    if(end)result.push([x,z,s[0]+bytes.subarray(0,end).toString('base64')]);
  }
  return result;
}
export async function extendWest(city,read){
  const land=await read('terrain');
  if(city.terrain.step!==18||Math.abs(city.terrain.min[0]-land.min[0]-land.join*18)>.01||
    Math.abs(city.terrain.min[1]-land.min[1])>.01)throw Error('Сетка Чусового не совпадает с западным краем');
  const rim=await read('rim');
  city.west={...land,south:rim.south,apron:rim.apron};
  city.bounds=land.bounds;
  city.walkOutline=land.outline;
  city.treeCells=trimCells(city.treeCells,city.terrain.min,(await read('border')).runs).concat(rim.cells);
  city.woodline=[city.woodline[1],city.woodline[2],...rim.edges];
  const plans=await Promise.all(['kalino','museum','villages1','villages2','villages3',
    'gorodki','uspen','nikif','zagor','komar','sela','plyos','kulik','rail','southroads','vereino',
          'sites','utility','burial','maydan','oldgardens','camp','tracts'].map(s=>read(s+'_plan')));
  const extra=[];
  for(const plan of plans){
    for(const h of plan.buildings??[])city.neFootprints.push(h.p.flat());
    for(const r of plan.roads??[])extra.push(r);
  }
  localPlanting(city,plans.map(plan=>({cut:[],put:plan.trees??[]})));
  joinWestRoads(city,extra);
  const {tracks,...westRail}=await read('rail');
  city.transport.westRail=westRail;
  for(const {points,track} of tracks){
    const row=city.roads.length;
    city.roads.push(['rail',2.5,'',!!track.bridge,false,points]);
    city.transport.tracks.push({...track,row});
  }
  for(const {rings,profile} of await read('water')){
    city.waterLevels[city.water.length]=profile;
    city.water.push(rings);
  }
  console.log('West · '+plans.reduce((k,p)=>k+(p.buildings?.length??0),0)+' buildings · '+tracks.length+' tracks · '+(land.grids.length-1)+' relief insets');
}
