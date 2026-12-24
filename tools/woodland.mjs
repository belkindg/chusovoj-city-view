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


// These observations refine the regional raster. Apply them last so a
// woodland clearing doesn't erase the fruit trees in a surveyed garden.
export function localPlanting(city,lists){
  const key=(x,z)=>Math.round(x*100)*4000000+Math.round(z*100);
  const tile=(x,z)=>Math.floor(x/256)*1000+Math.floor(z/256);
  const affected=new Set(),remove=new Set(),newGroups=new Map();
  for(const list of lists){
    for(const [x,z]of list.cut){
      remove.add(key(x,z));
      const k=tile(x,z);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)affected.add(k+1000*i+j);
    }
    for(const t of list.put){
      const [x,z]=t,i=Math.floor(x/168),j=Math.floor(z/168),k=i*1000+j;
      if(!newGroups.has(k))newGroups.set(k,[i*168+84,j*168+84,[]]);
      newGroups.get(k)[2].push(t);
    }
  }
  const kept=[];
  for(const cell of city.treeCells){
    const [x,z,row]=cell;
    if(!affected.has(tile(x,z))){kept.push(cell);continue}
    if(![':', '^'].includes(row[0])){
      const arr=JSON.parse(row).filter(p=>!remove.has(key(p[0],p[1])));
      if(arr.length)kept.push([x,z,JSON.stringify(arr)]);
      continue;
    }
    const bytes=Buffer.from(row.slice(1),'base64'),rim=row[0]==='^';
    let n=0;
    for(let i=0;i<bytes.length;i+=6){
      const X=x+(rim?bytes[i]-84:bytes.readInt16LE(i)/100);
      const Z=z+(rim?bytes[i+1]-84:bytes.readInt16LE(i+2)/100);
      if(remove.has(key(X,Z)))continue;
      if(i!==n)bytes.copy(bytes,n,i,i+6);
      n+=6;
    }
    if(n)kept.push([x,z,row[0]+bytes.subarray(0,n).toString('base64')]);
  }
  for(const [x,z,trees]of newGroups.values()){
    const out=Buffer.alloc(trees.length*6);
    let i=0;
    for(const [X,Z,h,kind,tint]of trees){
      out.writeInt16LE(Math.round((X-x)*100),i);
      out.writeInt16LE(Math.round((Z-z)*100),i+2);
      out[i+4]=Math.max(1,Math.min(255,Math.round(h*10)));
      out[i+5]=(kind<<3)|tint;
      i+=6;
    }
    kept.push([x,z,':'+out.toString('base64')]);
  }
  city.treeCells=kept;
}
