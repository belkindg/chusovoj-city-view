import * as THREE from 'three';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { clamp, paint, tone } from './newtown_forms.js';
import { wallColor } from './old_materials.js';
import { dormerWindow } from './old_windows.js';

const dot=([x,z],[a,b])=>x*a+z*b;
const along=(p,v,s)=>[p[0]+v[0]*s,p[1]+v[1]*s];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const raised=([x,z],y)=>[x,y,z];
const value=(plane,p)=>dot(plane,p)+plane[2];
const cross=([x,z])=>[z,-x];
const normal=f=>[f.nx,f.nz];
const board=paint('#ded5bb'),flue=paint('#9a6148'),tar=paint('#494841');

// The roof is the lower envelope of eave planes. Clip the triangulated
// footprint to those planes, retaining courtyards and re-entrant corners.
// Each gable conversely follows the exact roof profile on its own wall.
function region(points,a,b){
  const out=[];
  let p=points.at(-1),d=value(a,p)-value(b,p);
  for(const q of points){
    const h=value(a,q)-value(b,q);
    if((h>0)!==(d>0))out.push(mix(p,q,d/(d-h)));
    if(h<=0)out.push(q);
    p=q;d=h;
  }
  return out;
}
function profiles(r,{planes,sections,dir}){
  const triangles=THREE.ShapeUtils.triangulateShape(r.map(([x,z])=>new THREE.Vector2(x,z)),[]);
  const patches=[];
  for(const face of triangles){
    const triangle=face.map(i=>r[i]);
    if(sections){
      for(const [lo,hi,plane] of sections){
        const p=region(triangle,[0,0,lo],[...dir,0]);
        if(p.length<3)continue;
        const strip=region(p,[...dir,0],[0,0,hi]);
        if(strip.length>=3)patches.push([strip,plane]);
      }
      continue;
    }
    for(const a of planes){
      let p=triangle;
      for(const b of planes)if(a!==b&&p.length>=3)p=region(p,a,b);
      if(p.length>=3)patches.push([p,a]);
    }
  }
  return patches;
}
function extent(r,u){
  const proj=r.map(p=>dot(p,u));
  return [Math.min(...proj),Math.max(...proj)];
}
function roofShape(s){
  const {ring,frames,front,code,id}=s;
  const kind=code[0], form=code[2],main=frames[front];
  const side=frames.reduce((a,b)=>a.length>b.length?a:b);
  let dir=normal(form==='g'||form==='e'||form==='n'||form==='s'?main:side);
  const end=form==='g'||form==='n';
  if(end)dir=cross(dir);
  if(s.lean)dir=s.lean;
  const span=extent(ring,dir),axis=cross(dir),length=extent(ring,axis);
  let width=span[1]-span[0];
  const depth=length[1]-length[0];
  // Some surveys include a later, narrower side wing under the same
  // footprint. Centre the gable over the observed wall, then join lean-to
  // roofs along the return walls. A small offset is just survey noise.
  const ctr=main.point(main.length*.5,0);
  const mid=dot([ctr[0],ctr[2]],dir);
  const wing=end&&main.length>=4.1&&main.length<width-.93&&main.length>width*.339;
  if(wing)width=main.length;
  // The break in a gambrel roof may run along the street-facing eave.
  // Use form 'e' with the mansard flag when the gable faces the side yard.
  const mansard=form==='n'||s.has('mansard');
  let rise=width*(mansard?.364:'SGW'.includes(kind)?.175:.255+.026*(id%4));
  rise=clamp(rise,.62,mansard?3.49:'SG'.includes(kind)?1.6:kind==='M'?3.39:2.76);
  if(s.has('steep'))rise=clamp(width*(mansard?.452:.417),1.58,mansard?4.21:3.71);
  if(s.has('low'))rise=Math.min(1.86,width*.187);
  if(s.has('deck')||s.floors===1&&s.has('balcony'))rise=Math.max(rise,3.04);
  if(kind==='T')rise=.61;
  if(form==='s')rise=clamp(width*.102,.32,1.06);
  if(s.lean)rise=s.leanRise??Math.min(rise,.53);
  if(form==='f')rise=0;
  if(s.has('base'))rise=0;
  const planes=[];
  if(wing){
    const points=[],sections=[];
    const low=mid-width/2,high=mid+width/2;
    const a=Math.max(0,low-span[0]),b=Math.max(0,span[1]-high);
    const slope=(mansard?3.86:2)*rise/width;
    const l=Math.min(a*.135,rise*.42,.68),r=Math.min(b*.135,rise*.42,.68);
    points.push([span[0]-.005,0]);
    if(a>.12)points.push([low+l/slope,l]);
    if(mansard)points.push([mid-width*.319,rise*.699]);
    points.push([mid,rise]);
    if(mansard)points.push([mid+width*.319,rise*.699]);
    if(b>.12)points.push([high-r/slope,r]);
    points.push([span[1]+.005,0]);
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[u,v]=points[j],m=(v-y)/(u-x);
      sections.push([x,u,[dir[0]*m,dir[1]*m,y-m*x]]);
    }
    const at=p=>{
      const d=dot(dir,p),piece=sections.find(row=>d<=row[1])||sections.at(-1);
      return value(piece[2],p);
    };
    return {planes,sections,dir,axis,width,depth,rise,mid,at};
  }
  function pair(n,[a,b],slope,offset=0){
    planes.push([n[0]*slope,n[1]*slope,offset-a*slope],[-n[0]*slope,-n[1]*slope,offset+b*slope]);
  }
  if(!rise)planes.push([0,0,0]);
  else if(form==='s')planes.push([-dir[0]*rise/width,-dir[1]*rise/width,span[1]*rise/width]);
  else {
    pair(dir,span,rise/width*(mansard?3.86:2));
    if(mansard)pair(dir,span,rise/width*.94,rise*.53);
    if(form==='h')pair(axis,length,Math.max(rise*2/depth,rise*2.15/width),s.has('halfHip')?.55*rise:0);
  }
  return {planes,dir,axis,width,depth,rise,at:p=>Math.min(...planes.map(v=>value(v,p)))};
}
function roofSkin(batch,points,base,col,axis,dir){
  const uv=p=>[dot(p,axis)/2.73,dot(p,dir)/3.8];
  for(let i=2;i<points.length;i++){
    const a=points[0],b=points[i-1],d=points[i];
    if(Math.abs((b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]))<.00002)continue;
    batch.face(raised(a,base(a)),raised(b,base(b)),raised(d,base(d)),col,[uv(a),uv(b),uv(d)]);
  }
}
function breaks(a,b,{planes,sections,dir}){
  const ts=[0,1];
  if(sections){
    const start=dot(a,dir),end=dot(b,dir);
    if(Math.abs(end-start)>.0001)for(const [,p] of sections){
      const t=(p-start)/(end-start);
      if(t>.0001&&t<.9999)ts.push(t);
    }
  }
  for(let i=0;i<planes.length;i++)for(let j=i+1;j<planes.length;j++){
    const p=planes[i],q=planes[j],u=value(p,a)-value(q,a),v=value(p,b)-value(q,b);
    if(u*v<0){
      const t=u/(u-v),w=mix(a,b,t);
      if(!planes.some(h=>value(h,w)<value(p,w)-.001)&&t>.0001&&t<.9999)ts.push(t);
    }
  }
  ts.sort((x,y)=>x-y);
  return ts.filter((t,i)=>!i||t-ts[i-1]>.0001);
}
function chimney(c,s,shape,pt,index){
  const {axis,dir,depth}=shape;
  const distance=clamp(depth*.042,.35,.56);
  const f=wallFrame(along(pt,axis,-distance/2),along(pt,axis,distance/2),s.y+s.top);
  const local=shape.at(pt);
  const peak=local+(index%2===1||s.id%3===0?.8:1.07);
  const shade=(index+s.id)%3===1?board:flue;
  block(c.b,f,0,distance,Math.max(-.22,local-.58),peak,-.22,.22,shade);
  c.detail(b=>{
    block(b,f,-.045,distance+.045,peak-.078,peak+.04,-.26,.26,tar);
    block(b,f,.052,distance-.041,peak+.038,peak+.046,-.153,.154,paint('#292828'));
  });
}
function flues(c,s,shape){
  if(s.lean||s.has('ruin')||s.has('empty')||s.has('noFlue')||'SGTPW'.includes(s.code[0])||s.id===2223)return;
  const n=s.id===424||s.id===423?6:s.has('flue4')?4:s.has('flue2')?2:s.code[0]==='D'?Math.max(2,Math.round(shape.depth/7)):s.code[0]==='B'?3:1;
  const {axis,dir}=shape;
  const [lo,hi]=extent(s.ring,axis),[left,right]=extent(s.ring,dir);
  const mid=shape.mid??(left+right)*.5;
  for(let j=0;j<n;j++){
    const t=n===1?.32+.11*(s.id%4):(j+.5)/n;
    let pos=null;
    for(const ratio of [t,.5*t+.25]){
      const u=lo+(hi-lo)*ratio;
      for(const offset of [s.id%2?.11:-.09,0,.235,-.235]){
        const p=along([axis[0]*u,axis[1]*u],dir,mid+shape.width*offset);
        if(s.inside(p,.43)){pos=p;break;}
      }
      if(pos)break;
    }
    if(pos)chimney(c,s,shape,pos,j);
  }
}

function dormer(c,s,f){
  if(f.length<5.6)return;
  const p=f.point,mid=f.length*(s.id===510?.5:.46),len=Math.min(1.78,f.length*.14);
  const depth=s.top+.66;
  const loc=(x,y,d)=>p(mid+x,depth+y,d);
  const timbers=tone(s.house,.78),edge=tone(s.roof,.74);
  const side=len/2;
  c.detail(b=>{
    plane(b,f,mid-side,mid+side,s.top+.01,depth+.87,-.92,timbers);
    b.face(loc(-side,.87,-.92),loc(0,1.21,-.92),loc(side,.87,-.92),timbers);
    for(const a of [-side,side]){
      b.quad(loc(a,-.37,-.92),loc(a,.87,-.92),loc(a,.87,-2.45),loc(a,-.37,-2.45),timbers);
      b.quad(loc(0,1.23,-.82),loc(a*1.15,.86,-.82),loc(a*1.15,.86,-2.71),loc(0,1.23,-2.71),s.roof);
      beam(b,loc(0,1.19,-.82),loc(a*1.15,.84,-.82),.087,.11,edge);
    }
    plane(b,f,mid-side*.66,mid+side*.66,depth+.02,depth+.8,-.876,board);
    plane(b,f,mid-side*.57,mid+side*.57,depth+.09,depth+.75,-.85,tar);
    plane(b,f,mid-.026,mid+.026,depth+.07,depth+.77,-.83,board);
  });
}

// Береговая, 50. У каждой пары створок внизу своя люкарна. Два ската
// сходятся с основной кровлей по диагональным линиям ендов.
function twinDormers(c,s,f,shape){
  const bat=c.b, fascia=paint('#76402f'), glass=paint('#46575c');
  const y=s.top, slope=2*shape.rise/shape.width, depth=-1.71/slope;
  plane(bat,f,0,f.length,y-.67,y-.53,.017,paint('#9d5941'));
  plane(bat,f,0,f.length,y-.53,y,.017,paint('#b4844c'));
  for(const u of [.44+(f.length-.88)*.25,.44+(f.length-.88)*.75]){
    const p=(x,h,d)=>f.point(u+x,y+h,d);
    block(bat,f,u-1.01,u+1.01,y-.37,y+.54,-.02,.365,fascia);
    bat.face(p(-1.02,.53,.365),p(0,1.58,.365),p(1.02,.53,.365),fascia);
    for(const a of [-1,1]){
      bat.quad(p(a*1.01,.54,.365),p(a*1.01,-.06,.365),p(a*1.01,-.06,-.72/slope),p(a*1.01,.54,-.72/slope),fascia);
      bat.quad(p(0,1.72,.53),p(a*1.42,.24,.53),p(a*1.42,.24,-.22/slope),p(0,1.72,depth),s.roof);
      beam(bat,p(a*1.42,.19,.53),p(0,1.67,.53),.13,.14,fascia);
    }
    const pane=(w,low,hi,tip,d,col)=>{
      plane(bat,f,u-w,u+w,y+low,y+hi,d,col);
      bat.face(p(-w,hi,d),p(0,tip,d),p(w,hi,d),col);
    };
    pane(.84,-.3,.48,1.35,.382,s.trim);
    pane(.75,-.21,.45,1.23,.397,glass);
    plane(bat,f,u-.8,u+.8,y+.14,y+.21,.405,s.trim);
  }
}

export function roof(c,s){
  const {frames,ring,front,id,y,top,code,house,trim}=s;
  const shape=roofShape(s),{dir,axis,planes,at}=shape;
  const flat=!shape.rise;
  const width=flat?.09:code[0]==='T'?.065:'GS'.includes(code[0])?.18:.29;
  const base=y+top;
  const broken=s.has('ruin');
  const cover=code[3]==='s'?c.slate:c.metal;
  const border=s.has('fringe')||s.has('saw')?trim:tone(s.roof,.64);
  const gableTint=s.features.find(v=>v.startsWith('gable'));
  const gable=gableTint?wallColor(gableTint.at(-1),id):tone(house,id%3===1?.88:1.08);
  // Parallel offset for the fascia with capped mitres at acute corners.
  const out=ring.map((p,i)=>{
    const a=normal(frames[(i+ring.length-1)%ring.length]),b=normal(frames[i]);
    return along(p,[a[0]+b[0],a[1]+b[1]],width/Math.max(.65,1+dot(a,b)));
  });
  if(!broken){
    const skin=p=>base+at(p)+.115;
    // Adjoining households sometimes replaced just one half of the
    // covering. Keep the common ridge and clip each existing slope.
    let split;
    if(s.has('twoCover')){
      const f=frames[front],along=[-f.nz,f.nx],[a,b]=extent(ring,along);
      const bands=[[...along,0],[0,0,(a+b)*.5]];
      split=s.has('reverseCover')?bands.reverse():bands;
    }
    for(const [points,f] of profiles(ring,shape)){
      const n=Math.hypot(...f.slice(0,2)),across=n?[f[0]/n,f[1]/n]:dir;
      if(split){
        roofSkin(cover,region(points,split[0],split[1]),skin,s.roof,cross(across),across);
        roofSkin(c.slate,region(points,split[1],split[0]),skin,paint('#a6a7a3'),cross(across),across);
      }else roofSkin(cover,points,skin,s.roof,cross(across),across);
    }
  }
  const gables=[];
  for(let i=0;i<ring.length;i++){
    const next=(i+1)%ring.length,f=frames[i],a=ring[i],b=ring[next];
    const cuts=breaks(a,b,shape);
    const offset=t=>mix(out[i],out[next],t);
    const reverse=Math.hypot(f.point(0,0)[0]-a[0],f.point(0,0)[2]-a[1])>.04;
    let peak=-1,mid=0;
    for(let j=1;j<cuts.length;j++){
      const h=cuts[j-1],k=cuts[j],p=mix(a,b,h),q=mix(a,b,k),left=offset(h),right=offset(k);
      const u=at(p),v=at(q),l=(reverse?1-h:h)*f.length,r=(reverse?1-k:k)*f.length;
      if(Math.max(u,v)>.024){
        const col=broken?tone(gable,.53):gable;
        if((!broken||id===1342)&&code[0]!=='T'){
          c.boards.quad(raised(p,base-.018),raised(q,base-.018),raised(q,base+v+.047),raised(p,base+u+.047),col,
            [[0,l/2.31],[0,r/2.31],[v/3,r/2.31],[u/3,l/2.31]]);
        }
        if(u>peak){peak=u;mid=l;}
        if(v>peak){peak=v;mid=r;}
      }
      const slope=clamp((at(left)-u+at(right)-v)*.5,-.18,.035);
      const x=base+u+slope,z=base+v+slope;
      if(!broken){
        c.b.quad(raised(p,base+u+.115),raised(q,base+v+.115),raised(right,z+.115),raised(left,x+.115),s.roof);
        c.b.quad(raised(left,x-.02),raised(right,z-.02),raised(right,z+.115),raised(left,x+.115),border);
        c.b.quad(raised(p,base+u-.009),raised(left,x-.02),raised(right,z-.02),raised(q,base+v-.009),tone(gable,.59));
      } else c.detail(batch=>beam(batch,raised(left,x),raised(right,z),.12,.14,tone(gable,.7)));
    }
    const canGable=!broken&&shape.rise>1.18&&peak>1.18&&Math.abs(dot(normal(f),axis))>.97&&
      Math.min(mid,f.length-mid)>1.18;
    if(canGable&&!(s.seams>>i&1))gables.push({i,mid,peak});
    if(!broken&&code[0]!=='T'&&f.length>2.2)c.detail(batch=>{
      const col=s.has('fringe')?trim:tone(house,.7);
      plane(batch,f,0,f.length,top-.123,top+.02,.025,col);
    });
  }
  if(broken){
    const [l,r]=extent(ring,axis),[start,end]=extent(ring,dir);
    c.detail(b=>{
      const timber=paint('#584836');
      for(let u=l+.26;u<r-.1;u+=1.04){
        const a=along([axis[0]*u,axis[1]*u],dir,(start+end)/2);
        if(!s.inside(a,.13))continue;
        const ridge=raised(a,base+Math.max(.1,at(a))*(.92+.06*Math.sin(u)));
        for(const direction of [-1,1]){
          let p=a;
          for(let d=.19;d<end-start;d+=.26){const q=along(a,dir,direction*d);if(!s.inside(q,0))break;p=q;}
          if(Math.hypot(p[0]-a[0],p[1]-a[1])>.25&&Math.sin(u*6.54+direction)>.07)beam(b,ridge,raised(p,base-.1),.105,.14,timber);
        }
      }
    });
    return;
  }
  for(const g of gables){
    const garageLoft=code[0]==='G'&&g.i===front&&s.has('loftGarage');
    if('GWST'.includes(code[0])&&id!==1224&&!garageLoft||s.has('noAttic')&&g.i===front&&!s.has('deck'))continue;
    if(![251,308,445,464,827,2204,2223].includes(s.id)&&(g.i===front||g.i===gables[0].i||code[0]==='M'))
      dormerWindow(c,s,frames[g.i],g.mid,g.peak);
  }
  if(s.has('twinDormers')&&shape.rise>1.8)twinDormers(c,s,frames[front],shape);
  else if(id!==308&&s.has('dormer')&&!gables.some(v=>v.i===front)&&!flat&&shape.rise>1.52)dormer(c,s,frames[front]);
  flues(c,s,shape);
}
