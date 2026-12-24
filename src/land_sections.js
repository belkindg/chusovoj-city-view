// Inset boundaries are expressed in whole cells of the original 18 m DEM.
// Keep a single owner of every cell for the renderer, walking grid and export.
// New surveys can include a palette and a blend weight per grid vertex.
// Otherwise inherit the existing terrain colours.
export function landSections(terrain,patches,sections,decode){
  if(!sections.length)return;
  const [nx]=terrain.size,step=terrain.step,[ox,oz]=terrain.min;
  const cells=new Map(),old=new Map(),ink=new Map();
  for(const tile of sections){
    const [a,b,c,d]=tile;
    for(let j=b;j<d;j++)for(let i=a;i<c;i++)cells.set(j*nx+i,tile);
  }
  function rgb(p){
    if(p.colors)return p.colors;
    if(!ink.has(p))ink.set(p,decode(p.color));
    return ink.get(p);
  }
  const retained=[];
  for(const p of patches){
    const [a,b,c,d]=p.cells;
    let count=0;
    for(let j=b;j<d;j++)for(let i=a;i<c;i++){
      const k=j*nx+i;
      if(!cells.has(k))continue;
      count++;
      if(!old.has(k))old.set(k,p);
    }
    if(!count){retained.push(p);continue}
    if(count===(c-a)*(d-b))continue;
    // Split only the original insets which straddle a new boundary.
    const s=Math.round(step/p.step),w=p.size[0];
    for(let j=b;j<d;j++){
      for(let i=a;i<c;){
        if(cells.has(j*nx+i)){i++;continue}
        const left=i++;
        while(i<c&&!cells.has(j*nx+i))i++;
        const cols=(i-left)*s+1,rows=s+1;
        const copy=(src,n)=>{
          const dst=new src.constructor(cols*rows*n);
          for(let v=0;v<rows;v++){
            const offset=(((j-b)*s+v)*w+(left-a)*s)*n;
            dst.set(src.subarray(offset,offset+cols*n),v*cols*n);
          }
          return dst;
        };
        retained.push({...p,id:p.id+'-'+left+'-'+j,min:[ox+left*step,oz+j*step],
          size:[cols,rows],cells:[left,j,i,j+1],heights:copy(p.heights,1),
          color:undefined,colors:p.sub?undefined:copy(rgb(p),3)});
      }
    }
  }
  const base=decode(terrain.color);
  for(const [a,b,c,d,s,body,tint] of sections){
    const w=(c-a)*s+1,h=(d-b)*s+1;
    const heights=new Int16Array(decode(body).buffer),colors=new Uint8Array(w*h*3);
    const overlay=tint?decode(tint):null;
    if(overlay&&overlay.length!==w*h*4)throw Error('Неполная окраска рельефа '+[a,b]);
    if(heights.length!==w*h)throw Error('Неполная вставка рельефа '+[a,b]);
    for(let v=0,k=0;v<h;v++)for(let u=0;u<w;u++){
      const i=a+u/s,j=b+v/s;
      const p=old.get(Math.min(d-1,Math.floor(j))*nx+Math.min(c-1,Math.floor(i)));
      let source=base,x=i,z=j,stride=nx;
      if(p&&!p.sub){
        source=rgb(p);stride=p.size[0];
        x=Math.min(stride-1.00001,(i-p.cells[0])*step/p.step);
        z=Math.min(p.size[1]-1.00001,(j-p.cells[1])*step/p.step);
      }
      const l=Math.floor(x),t=Math.floor(z),f=x-l,g=z-t;
      for(let channel=0;channel<3;channel++){
        const m=(t*stride+l)*3+channel,n=m+stride*3;
        const oldValue=(source[m]*(1-f)+source[m+3]*f)*(1-g)+(source[n]*(1-f)+source[n+3]*f)*g;
        const q=(v*w+u)*4;
        colors[k++]=Math.round(overlay?oldValue+(overlay[q+channel]-oldValue)*overlay[q+3]/255:oldValue);
      }
    }
    retained.push({id:'relief-'+a+'-'+b,min:[ox+a*step,oz+b*step],step:step/s,
      cells:[a,b,c,d],size:[w,h],heights,colors,graded:true});
  }
  patches.length=0;
  for(const p of retained)patches.push(p);
}
