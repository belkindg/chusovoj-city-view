// Extend rows on their eastern side. The origin and cell coordinates of all city insets stay fixed.
export function extendTerrain(data,land) {
  const t=data.terrain,grid=land.grid,[w,h]=t.size,[nx,nz]=grid.size;
  if(w!==grid.oldWidth || h!==nz || t.step!==grid.step || t.min.some((v,i)=>Math.abs(v-grid.min[i])>1e-4))
    throw new Error('Unexpected terrain origin or cell dimensions');
  function extend(field,extra,bytes) {
    const old=Buffer.from(t[field],'base64'),east=Buffer.from(extra,'base64');
    const stride=bytes*nx,a=bytes*w,b=stride-a;
    if(old.length!==a*h || east.length!==b*h) throw new Error('Incorrect terrain '+field+' strip');
    const whole=Buffer.allocUnsafe(stride*h);
    const border=field==='color'&&land.border, band=border&&Buffer.from(border.data,'base64');
    const len=border&&(w-border.i)*bytes;
    if(border && (border.i<0 || len<0 || band.length!==len*h))throw new Error('Incorrect terrain border');
    for(let j=0;j<h;j++) {
      old.copy(whole,j*stride,j*a,j*a+a);
      if(border)band.copy(whole,j*stride+a-len,j*len,(j+1)*len);
      east.copy(whole,j*stride+a,j*b,j*b+b);
    }
    t[field]=whole.toString('base64');
  }
  extend('height',land.heights,2);
  extend('color',land.colours,3);
  t.size=grid.size;
  data.walkOutline=land.walk;
  data.bounds=land.bounds;
  data.nePonds=land.water;
  data.neForest=land.forest;
  for(const [,level,points] of land.water) {
    data.waterLevels[data.water.length]=level;
    data.water.push([points.flat()]);
  }
}
