// Install the eastern and south-western survey after the numbered city edits.
export function forestExtension(land, places) {
  function join(data) {
    const t=data.terrain, [w,h]=t.size;
    if(w!==land.size[0]||h!==land.size[1]||t.step!==18||t.min.some((v,i)=>Math.abs(v-land.start[i])>.0001))
      throw Error('Forest survey does not match the city grid');
    const height=Buffer.from(t.height,'base64'), color=Buffer.from(t.color,'base64');
    for(const [first,heights,rgb] of land.edits) {
      const a=Buffer.from(heights,'base64'),b=Buffer.from(rgb,'base64');
      if(a.length*3!==b.length*2||first<0||first+a.length/2>w*h)throw Error('Damaged survey row');
      a.copy(height,first*2); b.copy(color,first*3);
    }
    t.height=height.toString('base64');
    t.color=color.toString('base64');
    for(const patch of land.repairs) {
      const i=t.patches.findIndex(v=>v.id===patch.id);
      if(i<0||String(t.patches[i].cells)!==String(patch.cells))throw Error('Missing Lysva tile '+patch.id);
      t.patches[i]=patch;
    }
    t.patches.push(...land.patches);
    for(const [profile,rings] of land.water) {
      data.waterLevels[data.water.length]=profile;
      data.water.push(rings);
    }
    for(const {points,track} of land.tracks) {
      const row=data.roads.length;
      data.roads.push(['rail',2.5,'',!!track.bridge,false,points]);
      data.transport.tracks.push({...track,row});
    }
    for(const {points,road} of land.bridges) {
      const row=data.roads.length;
      data.roads.push(['street',road.width,'',true,false,points]);
      data.transport.roads.push({...road,rows:[row]});
    }
    data.forestPlaces=places;
    data.walkOutline=land.walk;
    const xs=land.walk.filter((_,i)=>!(i&1)),zs=land.walk.filter((_,i)=>i&1);
    data.bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  }
  function clear(cells) {
    const {step,width,height,min:[x0,z0],data}=land.clear;
    const mask=Buffer.from(data,'base64');
    if(mask.length!==Math.ceil(width*height/8))throw Error('Damaged forest mask');
    for(const [key,cell] of cells) {
      if(cell[1]<z0-90)continue;
      cell[2]=cell[2].filter(([x,z])=>{
        const i=Math.round((x-x0)/step),j=Math.round((z-z0)/step),k=j*width+i;
        return i<0||i>=width||j<0||j>=height||!(mask[k>>3]&(1<<(k&7)));
      });
      if(!cell[2].length)cells.delete(key);
    }
  }
  return {join,clear};
}
