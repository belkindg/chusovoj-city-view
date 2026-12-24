// A gable is in the plane of the end wall. Only rafters and the wind
// boards project beyond it. Every slope is parameterised in metres.
import * as THREE from 'three';
import {plane} from './architecture.js';
import {newtownPane} from './newtown_faces.js';
import {col} from './ne_pol_houses.js';

const shade=col('#4b443b'),zinc=col('#b8b8aa');
const dist=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
const lerp=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));
const lift=([x,y,z],h)=>[x,y+h,z];
const dim=(c,s)=>c.clone().multiplyScalar(s);

function cap(c,a,b,colour,width=.088){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  if(len<.05)return;
  const lead=lift(a,.07),tail=lift(b,.07);
  for(const sign of [-1,1]){
    const offset=p=>[p[0]+sign*width*dz/len,p[1]-.015,p[2]-sign*width*dx/len];
    c.detail.quad(lead,tail,offset(b),offset(a),colour);
  }
}
function board(c,a,b,h,colour){
  c.detail.quad(lift(a,.021),lift(b,.021),lift(b,-h),lift(a,-h),colour);
}
function slope(c,a,b,d,e,colour){
  const w=dist(a,b),dx=(b[0]-a[0])/w,dz=(b[2]-a[2])/w;
  if(w<.055)return;
  const uv=p=>{
    const u=(p[0]-a[0])*dx+(p[2]-a[2])*dz;
    return [u/3.15,Math.hypot(p[1]-a[1],(p[2]-a[2])*dx-(p[0]-a[0])*dz)/4.35];
  };
  const origin=[0,0],right=[w/3.15,0];
  if(!e)c.slate.face(a,b,d,colour,[origin,right,uv(d)]);
  else c.slate.quad(a,b,d,e,colour,[origin,right,uv(d),uv(e)]);
}

// Long timber houses and houses with a return are frequently L-shaped.
// Split every surveyed triangle at the ridge, including re-entrant corners.
// This closes the top without inventing a flat slab over an open court.
function outlineRoof(c,p,face,axis,high,rise,roof,panel){
  const f=face[axis],a=p[axis];
  const uu=([x,z])=>-(x-a[0])*f.nz+(z-a[1])*f.nx;
  const vv=([x,z])=>(x-a[0])*f.nx+(z-a[1])*f.nz;
  const v=p.map(vv),lo=Math.min(...v),hi=Math.max(...v),center=(lo+hi)*.5;
  const half=Math.max(.1,(hi-lo)*.5),pitch=rise/half,Y=f.point(0,high)[1];
  const side=p=>vv(p)-center;
  const height=q=>Y+Math.max(0,rise-Math.abs(side(q))*pitch);
  const pt=q=>[q[0],height(q),q[1]];
  const uv=q=>[uu(q)/3.15,side(q)*Math.hypot(1,pitch)/4.35];
  const faces=THREE.ShapeUtils.triangulateShape(p.map(([x,z])=>new THREE.Vector2(x,z)),[]);
  for(const tri of faces){
    const points=tri.map(i=>p[i]);
    for(const sign of [-1,1]){
      const run=[];
      for(let k=0;k<3;k++){
        const q=points[k],r=points[(k+1)%3],d=sign*side(q),e=sign*side(r);
        if(d>=0)run.push(q);
        if(d*e<0)run.push(lerp(q,r,d/(d-e)));
      }
      for(let j=2;j<run.length;j++){
        const t=[run[0],run[j-1],run[j]];
        c.slate.face(...t.map(pt),roof,t.map(uv));
      }
    }
  }
  for(const [i,q] of p.entries()){
    const r=p[(i+1)%p.length],d=side(q),e=side(r),f=face[i],ext=.20;
    const interval=d*e<0?[0,d/(d-e),1]:[0,1];
    for(let k=1;k<interval.length;k++){
      const u=interval[k-1]*f.length,t=interval[k]*f.length;
      if(t-u<.02)continue;
      const h0=height(lerp(q,r,interval[k-1]))-Y;
      const h1=height(lerp(q,r,interval[k]))-Y;
      const l=f.point(u,high+h0),b=f.point(t,high+h1);
      if(h0+h1>.005)c.boards.quad(f.point(u,high),f.point(t,high),b,l,panel,
        [[0,u/2.26],[0,t/2.26],[h1/2.24,t/2.26],[h0/2.24,u/2.26]]);
      const over=(x,h)=>f.point(x,high+h,ext);
      const m=over(u,h0),n=over(t,h1);
      c.b.quad(l,b,n,m,roof);
      board(c,m,n,.115,panel);
    }
  }
}
function attic(c,f,high,rise,trim,type,seed){
  const w=f.length,m=w/2;
  if(type==='blind'||rise<.95||w<1.98)return;
  const h=Math.min(1.25,rise*.41),low=high+Math.min(.48,rise*.176);
  const vent=type==='vent',two=type==='twin'&&w>4.45;
  const half=Math.min(w*(two?.088:.135),vent?.32:.54);
  for(const u of two?[m-half-.13,m+half+.13]:[m]){
    const l=u-half,r=u+half,t=low+(vent?h*.76:h);
    plane(c.detail,f,l-.079,r+.079,low-.069,t+.093,.046,trim);
    if(vent){
      plane(c.detail,f,l,r,low,t,.062,shade);
      for(let j=1;j<=3;j++)plane(c.fine,f,l-.025,r+.025,low+j*(t-low)/4,low+j*(t-low)/4+.041,.078,trim);
    }else{
      newtownPane(c.glass,f,l,r,low,t,.062,seed+11,'room');
      if(r-l>.76)plane(c.fine,f,u-.029,u+.029,low,t,.082,trim);
      if(t-low>.9)plane(c.fine,f,l,r,t-.25,t-.205,.087,trim);
      plane(c.fine,f,l-.11,r+.11,low-.114,low-.063,.13,trim);
      c.fine.quad(f.point(l-.11,low,.034),f.point(r+.11,low,.034),
        f.point(r+.11,low-.06,.131),f.point(l-.11,low-.06,.131),zinc);
    }
  }
}

function gable(c,f,high,rise,overhang,style,roof,panel,trim,seed,small){
  const w=f.length,m=w*.5,broken=style.shape==='mansard';
  const edge=overhang,run=m+edge;
  // Interpolation on the two pitch lines accounts for the eave return.
  const strip=broken?[[0,0],[.32,.672],[1,1]]:[[0,0],[1,1]];
  for(const sign of [-1,1])for(let j=1;j<strip.length;j++){
    const [a,b]=strip[j-1],[e,h]=strip[j];
    const x=t=>m+sign*run*(1-t);
    const y=t=>high+rise*t;
    const u=x(a),v=x(e),s=y(b),t=y(h),depth=.013;
    const p=f.point(u,s,depth),q=f.point(v,t,depth);
    const uv=(x,y)=>[(y-high)/2.3,(x+2.7)/2.38];
    if(b===0)c.boards.face(p,q,f.point(v,high,depth),panel,[uv(u,s),uv(v,t),uv(v,high)]);
    else c.boards.quad(f.point(u,high,depth),p,q,f.point(v,high,depth),panel,
      [uv(u,high),uv(u,s),uv(v,t),uv(v,high)]);
    const r=f.point(u,s,edge+.024),n=f.point(v,t,edge+.024);
    c.detail.quad(lift(p,-.096),lift(q,-.096),lift(n,-.096),lift(r,-.096),shade);
    board(c,r,n,small?.095:.143,trim);
    if(!small)c.fine.quad(lift(r,.039),lift(n,.039),lift(n,.005),lift(r,.005),roof);
  }
  if(small&&rise<1.65)return;
  const type=style.attic??(small?'vent':broken||w>7.1&&rise>2.3&&seed%7===1?'twin':
    seed%6===1?'blind':seed%5===0?'vent':'window');
  plane(c.detail,f,-.035,w+.035,high-.033,high+.069,.054,trim);
  attic(c,f,high,rise,trim,type,seed);
}

export function ruralRoof(c,item,face,axis,high,rise,shape,roof,panel,trim,seed,small){
  const p=item.p,Y=face[0].point(0,high)[1];
  if(p.length!==4)return outlineRoof(c,p,face,axis,high,rise,roof,panel);
  const edge=small?.20:.27+.03*(seed%4);
  const peakColour=dim(roof,1.17);
  const rim=p.map(([x,z],i)=>{
    const f=face[(i+3)%4],g=face[i];
    const reach=edge/Math.max(.58,1+f.nx*g.nx+f.nz*g.nz);
    return [x+(f.nx+g.nx)*reach,Y,z+(f.nz+g.nz)*reach];
  });
  for(let i=0;i<4;i++){
    const j=(i+1)%4,f=face[i],a=rim[i],b=rim[j];
    if(shape==='hipped'||i%2===axis%2)board(c,a,b,.116,small?roof:trim);
    c.detail.quad(f.point(0,high-.10),f.point(f.length,high-.10),lift(b,-.1),lift(a,-.1),shade);
  }
  const [a,b,d,e]=rim.map((_,i)=>rim[(i+axis)%4]);
  const hip=shape==='hipped',broken=shape==='mansard';
  const cut=hip?Math.min(.466,dist(b,d)*(.38+(seed%4)*.032)/Math.max(.1,dist(a,b))):0;
  const start=lift(lerp(a,e,.5),rise),end=lift(lerp(b,d,.5),rise);
  const first=lerp(start,end,cut),last=lerp(start,end,1-cut);
  // Adjoining flats often have their own replacement sheets. Share the
  // ridge and eaves and split the two roof pitches at identical stations.
  if(!hip&&!broken&&item.roofSections?.length>1){
    const parts=item.roofSections.map(v=>Array.isArray(v)?[v[0],col(v[1])]:[1,col(v)]);
    const total=parts.reduce((sum,[width])=>sum+width,0);
    let sum=0,L=a,R=e,peak=first;
    for(const [i,[width,paint]] of parts.entries()){
      sum+=width;
      const u=sum/total,h=lerp(first,last,u),l=lerp(a,b,u),r=lerp(e,d,u);
      slope(c,L,l,h,peak,paint);
      slope(c,r,R,peak,h,paint);
      cap(c,peak,h,dim(paint,1.17),.136);
      if(i+1<parts.length){
        const half=.046/dist(a,b);
        const left=lift(lerp(first,last,u-half),.03),right=lift(lerp(first,last,u+half),.03);
        for(const [low,high] of [[a,b],[e,d]])
          c.detail.quad(lift(lerp(low,high,u-half),.03),lift(lerp(low,high,u+half),.03),right,left,zinc);
      }
      L=l;R=r;peak=h;
    }
    gable(c,face[(axis+1)%4],high,rise,edge,{shape,attic:item.attic},parts.at(-1)[1],panel,trim,seed+(axis+1)%4,small);
    gable(c,face[(axis+3)%4],high,rise,edge,{shape,attic:item.attic},parts[0][1],panel,trim,seed+(axis+3)%4,small);
    return;
  }
  cap(c,first,last,peakColour,.136);
  for(const [l,r,s,t] of [[a,b,last,first],[d,e,first,last]]){
    if(broken){
      const turnL=lift(lerp(l,t,.32),rise*.352),turnR=lift(lerp(r,s,.32),rise*.352);
      slope(c,l,r,turnR,turnL,roof);
      slope(c,turnL,turnR,s,t,roof);
      board(c,turnL,turnR,.057,peakColour);
    }else slope(c,l,r,s,t,roof);
  }
  if(hip){
    for(const [l,r,crest] of [[b,d,last],[e,a,first]]){
      slope(c,l,r,crest,null,dim(roof,.945));
      if(!small)for(const end of [l,r])cap(c,end,crest,peakColour,.071);
    }
  }else for(const i of [(axis+1)%4,(axis+3)%4])
    gable(c,face[i],high,rise,edge,{shape,attic:item.attic},roof,panel,trim,seed+i,small);
}
