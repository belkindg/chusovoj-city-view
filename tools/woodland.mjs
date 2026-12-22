// Apply the multispectral survey after local scenery and historical layers.
// The same six-metre edit mask owns the soil and all displaced crowns. Leave
// hand-placed trees in courtyards and at the ski area at their original precision.
export function woodland(city,land,newCells,places) {
  const t=city.terrain;
  if(String(t.size)!==String(land.grid)||t.step!==18||land.step!==6||
      land.min.some((v,i)=>Math.abs(v-t.min[i])>.0001))throw Error('Woodland grid differs from terrain');
  const hg=Buffer.from(t.height,'base64');
  for (const [i,value] of land.grades)hg.writeInt16LE(value,i*2);
  t.height=hg.toString('base64');t.color=land.color;
  for(const [i,name,color]of land.recolor){
    const p=t.patches[i];
    if(!p||p.id!==name||p.color.length!==color.length)throw Error('Unknown woodland tile '+name);
    p.color=color;
  }
  t.patches.push(...land.patches);
  city.walkOutline=land.walk;
  city.bounds=[land.walk[0],land.walk[1],land.walk[4],land.walk[5]];
  city.forestPlaces.push(...places);
  const [ox,oz]=land.min,[w,h]=land.size,cut=Buffer.from(land.replace,'base64');
  if(cut.length!==Math.ceil(w*h/8))throw Error('Damaged planting raster');
  const outside=(x,z)=>{
    const i=Math.round((x-ox)/land.step),j=Math.round((z-oz)/land.step),k=j*w+i;
    return i<0||j<0||i>=w||j>=h||!(cut[k>>3]&(1<<(k&7)));
  };
  const saved=[];let keep=0,added=0;
  for (const [x,z,data] of city.treeCells){
    if(data[0]===':') {
      const b=Buffer.from(data.slice(1),'base64');
      let n=0;
      for(let i=0;i<b.length;i+=6)if(outside(x+b.readInt16LE(i)*.01,z+b.readInt16LE(i+2)*.01)){
        if(i!==n)b.copy(b,n,i,i+6);
        n+=6;
      }
      if(n)saved.push([x,z,':'+b.subarray(0,n).toString('base64')]);
      keep+=n/6;
    } else {
      const a=JSON.parse(data).filter(p=>outside(p[0],p[1]));
      if(a.length)saved.push([x,z,JSON.stringify(a)]);
      keep+=a.length;
    }
  }
  for(const cell of newCells){
    if(cell[2][0]!==':'||(cell[2].length-1)%8)throw Error('Damaged stand');
    added+=(cell[2].length-1)/8;
  }
  city.treeCells=saved.concat(newCells);
  console.log('Local planting',keep,'woodland',added,'total',keep+added);
}

