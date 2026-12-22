// Лисьи Гнёзда and Углежжение. Runs of 3 m grid vertices, each recorded as
// [first column, row, heights in cm ...] from the city terrain origin. The
// shared profile follows the panorama strips, tied to the local map datum.
// Includes the short landings above the ravine and below the Вильвенская bank.
import runs from './fox_ground.json';
import bypass from './fox_ground_bypass.json';

export function foxGround(city,heights,patches,gridHeight){
  const {min:[ox,oz],size:[nx,nz],step}=city.terrain;
  const sub=6,h=step/sub,stride=(nx-1)*sub+1;
  const levels=new Map(),cells=new Set();
  // The last 510 m before 57К-0011 use a separate transport profile.
  // Match the deck and its cut to the through road. These absolute levels
  // are applied both when preparing the city and when opening the map.
  const leg=city.transport?.roads.find(r=>r.way===bypass.way);
  if(leg)for(let i=0;i<bypass.levels.length;i++)leg.profile[i*3+1]=bypass.levels[i];
  for(const row of leg?runs.concat(bypass.runs):runs){
    const j=row[1],b=Math.floor(j/sub);
    for(let k=2;k<row.length;k++){
      const i=row[0]+k-2,a=Math.floor(i/sub);
      levels.set(i+j*stride,row[k]);
      // Boundary samples also belong to the previous row or column of tiles.
      for(let z=b-(j%sub?0:1);z<=b;z++)for(let x=a-(i%sub?0:1);x<=a;x++)
        cells.add(x+z*nx);
    }
  }

  // Keep a single ground mesh where a street meets an existing house plot.
  for(const p of patches){
    const [l,t,r,b]=p.cells;
    let hit=false;
    for(let j=t;j<b;j++)for(let i=l;i<r;i++)if(cells.delete(i+j*nx))hit=true;
    if(!hit||p.step!==h)continue;
    p.graded=true;
    const [w,d]=p.size;
    for(let v=0;v<d;v++)for(let u=0;u<w;u++){
      const y=levels.get(l*sub+u+(t*sub+v)*stride);
      if(y!==undefined)p.heights[u+v*w]=y;
    }
  }
  // Only refine cells touched by the road or the adjacent cut and fill.
  for(const key of [...cells].sort((a,b)=>a-b)){
    if(!cells.has(key))continue;
    const l=key%nx,t=Math.floor(key/nx);
    let r=l+1,b=t+1;
    while(r<l+9&&cells.has(r+t*nx))r++;
    rows:while(b<t+9){
      for(let i=l;i<r;i++)if(!cells.has(i+b*nx))break rows;
      b++;
    }
    for(let j=t;j<b;j++)for(let i=l;i<r;i++)cells.delete(i+j*nx);
    const x=ox+l*step,z=oz+t*step,w=(r-l)*sub+1,d=(b-t)*sub+1;
    const fine=new Float32Array(w*d);
    for(let v=0;v<d;v++)for(let u=0;u<w;u++){
      fine[u+v*w]=levels.get(l*sub+u+(t*sub+v)*stride)??
        gridHeight(heights,nx,nz,ox,oz,step,.1,x+u*h,z+v*h)*100;
    }
    patches.push({id:'fox-'+key,cells:[l,t,r,b],min:[x,z],size:[w,d],sub,step:h,heights:fine});
  }
}
