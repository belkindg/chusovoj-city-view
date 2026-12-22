// North-west of Chusovoy. Insert the survey on the existing 18 m grid in both exports.
// Coordinate systems and positions of all older city and quarry insets stay unchanged.
export function extendCorner(city,land,site) {
  const t=city.terrain,[w,h]=t.size,[nx,nz]=land.size;
  if(nx>w||nz>h||land.step!==t.step||t.min.some((v,i)=>Math.abs(land.min[i]-v)>.0001))
    throw Error('Unexpected grid under the Usva valley');
  for(const [field,size] of [['height',2],['color',3]]) {
    const source=Buffer.from(land[field],'base64'),data=Buffer.from(t[field],'base64');
    if(data.length!==w*h*size||source.length!==nx*nz*size)throw Error('Damaged corner raster');
    for(let j=0;j<nz;j++)source.copy(data,j*w*size,j*nx*size,(j+1)*nx*size);
    t[field]=data.toString('base64');
  }
  t.patches.push(...land.patches);
  city.water[0][0]=land.shore;
  for(const [level,area] of land.rivers) {
    city.waterLevels[city.water.length]=level;
    city.water.push(area);
  }
  // Run after the district edits, which refer to the original road and tile numbers.
  function join(data) {
    const pts=data.walkOutline;
    const vertex=(x,z)=>pts.findIndex((v,i)=>!(i&1)&&v===x&&pts[i+1]===z);
    const first=vertex(-7450,-1350),end=vertex(-3150,-8240);
    if(first<0||end<=first)throw Error('Missing north-west walking boundary');
    data.walkOutline=[...pts.slice(first,end+2),-8320,-8240,-8320,-1350,-7450,-1350];
    data.valleyPlaces=site.places;
    for(const [id,x,z] of site.replaced) {
      const row=data.roads[id];
      if(row[5][0]!==x||row[5][1]!==z)throw Error('Unexpected old road '+id);
      row[5]=[];row[2]='';
    }
    for(const [id,n,spans] of site.paving) {
      const record=data.paving[id],old=record[2];
      // One triangle is 24 bytes, i.e. 32 complete base-64 characters.
      if(old.length!==n*32)throw Error('Unexpected paving tile '+id);
      record[2]=spans.map(([a,b])=>old.slice(a*32,b*32)).join('');
    }
    const offset=data.transport.tracks.length;
    data.transport.platforms.push({...site.platform,track:offset+site.platform.track});
    for(const {points,track} of site.tracks) {
      const row=data.roads.length;
      data.roads.push(['rail',2.5,'',!!track.bridge,false,points]);
      data.transport.tracks.push({...track,row});
    }
  }
  function trees(cells,insert) {
    // Replace only the old scattered forest within the survey. Respect the Takman trails.
    const {zones,points}=land.trees;
    const within=(x,z)=>zones.some(([a,b,c,d])=>x>=a&&x<c&&z>=b&&z<d);
    for(const [key,cell] of cells) {
      if(cell[0]>-1050||cell[1]>-1320)continue;
      cell[2]=cell[2].filter(([x,z])=>!within(x,z));
      if(!cell[2].length)cells.delete(key);
    }
    // Ten-centimetre heights and 20 cm horizontal spacing, relative to the corner.
    const p=Buffer.from(points,'base64');
    if(p.length%6)throw Error('Incomplete north-west tree record');
    for(let i=0;i<p.length;i+=6) {
      const x=(p.readUInt16LE(i)-50000)/5,z=(p.readUInt16LE(i+2)-56000)/5;
      insert([x,z,p[i+4]/10,p[i+5]>>3,p[i+5]&7]);
    }
  }
  return {join,trees};
}

