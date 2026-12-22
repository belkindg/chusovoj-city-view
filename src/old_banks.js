// Дворы на склонах. Поправки к треугольной поверхности в сантиметрах.
// Одна исходная ячейка DEM занимает 18 м. Изменённые площадки получают
// метровый шаг, остальные части той же вставки сохраняют трёхметровый.
import grading from './old_banks.json';

const benches=new Map(),affected=new Set(),cuts=new Set();
const key=(a,b)=>a*32768+b;
for(const [x,z,w,h,runs]of grading){
  benches.set(key(x,z),{w,h,runs});
  for(let i=x;i<x+w+18;i+=18)for(let j=z;j<z+h+18;j+=18)
    affected.add(key(Math.floor(i/18),Math.floor(j/18)));
}
export const oldBankAt=(x,z)=>x>=-1080&&x<2780&&z>=-3380&&z<1190&&
  affected.has(key(Math.floor(x/18),Math.floor(z/18)));

// Return a disjoint cover in the native DEM cell frame. A moved vertex on a
// shared edge is sampled by both cells. No T-junction has a height offset.
export function fitBanks(p,gridHeight,decode){
  const [x,z]=p.min,[w,h]=p.size,source=p.step;
  const bank=benches.get(key(Math.round(x-.35),Math.round(z+.1)));
  if(!bank||![3,1,.75].includes(source))return;
  const [i0,j0,i1,j1]=p.cells,nx=i1-i0,nz=j1-j0;
  if(nx*18+1!==bank.w||nz*18+1!==bank.h||
    source*(w-1)!==nx*18||source*(h-1)!==nz*18)return;
  const changes=new Int16Array(bank.w*bank.h),fine=new Uint8Array(nx*nz);
  for(const run of bank.runs){
    const start=run[0];
    for(let k=1;k<run.length;k++){
      if(!run[k])continue;
      const index=start+k-1,i=index%bank.w,j=Math.floor(index/bank.w);
      changes[index]=run[k];
      for(let a=Math.max(0,Math.floor((i-1)/18));a<=Math.min(nx-1,i/18);a++)
        for(let b=Math.max(0,Math.floor((j-1)/18));b<=Math.min(nz-1,j/18);b++)fine[a+b*nx]=1;
    }
  }
  for(let b=0;b<nz;b++)for(let a=0;a<nx;a++)if(fine[a+b*nx])
    cuts.add(key(Math.floor(x/18)+a,Math.floor(z/18)+b));
  const rgb=p.sub?null:p.colors??(p.color?decode(p.color):null);
  const parts=[];
  for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){
    const level=fine[a+b*nx];
    if(level>1)continue;
    let right=a+1,bottom=b+1;
    while(right<nx&&fine[right+b*nx]===level)right++;
    outer:while(bottom<nz){
      for(let i=a;i<right;i++)if(fine[i+bottom*nx]!==level)break outer;
      bottom++;
    }
    for(let j=b;j<bottom;j++)fine.fill(2,a+j*nx,right+j*nx);
    // An independently refined crossing already has 0.75 m spacing. Its
    // common grid with the 1 m courtyard survey has 0.25 m spacing.
    const step=level?(source===.75?.25:1):source,W=(right-a)*18/step+1,H=(bottom-b)*18/step+1;
    const heights=new Float32Array(W*H),colors=rgb?new Uint8Array(3*W*H):undefined;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const u=a*18+i*step,v=b*18+j*step,k=j*W+i;
      const delta=level?(step===1?changes[v*bank.w+u]:
        gridHeight(changes,bank.w,bank.h,0,0,1,1,u,v)):0;
      heights[k]=gridHeight(p.heights,w,h,0,0,source,1,u,v)+delta;
      if(!colors)continue;
      const l=Math.min(w-2,Math.floor(u/source)),t=Math.min(h-2,Math.floor(v/source));
      const s=u/source-l,q=v/source-t;
      for(let c=0;c<3;c++){
        const r=3*(t*w+l)+c,m=r+3*w;
        colors[3*k+c]=Math.round((rgb[r]*(1-s)+rgb[r+3]*s)*(1-q)+(rgb[m]*(1-s)+rgb[m+3]*s)*q);
      }
    }
    parts.push({...p,id:'yard-'+(a+i0)+'-'+(b+j0),min:[x+a*18,z+b*18],size:[W,H],
      step,sub:p.sub?18/step:undefined,cells:[i0+a,j0+b,i0+right,j0+bottom],heights,colors});
  }
  return parts;
}

// Sample the three sides independently. A long edge parallel to a bank can
// be flat while its much shorter neighbour spans the whole change of grade.
// The same test on the adjoining face produces the same rim and deck vertices.
export function atCut(x,z){
  return x>=-1080&&x<2780&&z>=-3380&&z<1190&&
    cuts.has(key(Math.floor((x-1.35)/18),Math.floor((z-1.9)/18)));
}
function splitEdge(a,b,len,limit,spot,eps){
  if(len<.034)return;
  const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5,mid=spot(x,z);
  if(len>limit||Math.abs(mid[1]-.5*(a[1]+b[1]))>eps)return mid;
  if(len>1.2){
    for(const v of [a,b]){
      const q=spot((v[0]+x)*.5,(v[2]+z)*.5);
      if(Math.abs(q[1]-.5*(v[1]+mid[1]))>eps)return mid;
    }
  }
}
export function fitTop(a,b,c,limit,spot,draw,eps=.014,depth=0){
  let best=0,k=0,tip;
  if(depth<20){
    const pts=[a,b,c];
    for(let i=0;i<3;i++){
      const u=pts[i],v=pts[(i+1)%3];
      const d=(u[0]-v[0])**2+(u[2]-v[2])**2;
      if(d<=best)continue;
      const m=splitEdge(u,v,d,limit,spot,eps);
      if(m){best=d;k=i;tip=m;}
    }
    if(tip){
      const end=pts[(k+2)%3];
      fitTop(pts[k],tip,end,limit,spot,draw,eps,depth+1);
      fitTop(tip,pts[(k+1)%3],end,limit,spot,draw,eps,depth+1);
      return;
    }
    if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))>.096){
      const mid=spot((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3);
      if(Math.abs(mid[1]-(a[1]+b[1]+c[1])/3)>.019){
        draw(a,b,mid);draw(b,c,mid);draw(c,a,mid);
        return;
      }
    }
  }
  draw(a,b,c);
}
export function fitRim(a,b,limit,spot,draw,eps=.014){
  const m=splitEdge(a,b,(a[0]-b[0])**2+(a[2]-b[2])**2,limit,spot,eps);
  if(m){fitRim(a,m,limit,spot,draw,eps);fitRim(m,b,limit,spot,draw,eps);}
  else draw(a,b);
}
