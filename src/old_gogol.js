// Гоголя, 20. По панорамам июля 2013 г. с двух точек вдоль улицы.
// 334128421 объединяет правый гараж и отнесённый от дороги сруб.
// Гараж с противоположной стороны ворот имеет свой контур 334128403.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { frames, mix, paint, surface, tone } from './newtown_forms.js';
import { lettering } from './old_materials.js';
import { entrance, groundAt } from './old_entries.js';
import { light } from './old_windows.js';

export const isGogol=id=>id===2178||id===2181;

const logs=paint('#983f32'), siding=paint('#a3503e'), gable=paint('#b26340');
const crown=paint('#ac783b'), cut=paint('#d3a663'), sash=paint('#8f5937');
const tile=paint('#ac405a'), edge=paint('#5e2731'), plinth=paint('#a0998d');
const shutter=paint('#554136'), iron=paint('#39352f'), bricks=paint('#b26248');
const slat=paint('#934332'), cap=paint('#d1cfc0'), gravel=paint('#837e70');

const span=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
const xz=([x,,z])=>[x,z];
const raised=([x,z],y)=>[x,y,z];

// Грунт понижается в глубину участка. Подъезды и бордюры повторяют его,
// гаражные ворота и ступени опираются на отметки у собственных проёмов.
function apron(b,at,f,a,r,d0,d1,col,across=0){
  const p=(u,v)=>{
    const d=v+across*(u-a)/(r-a)*(v-d0)/(d1-d0);
    const [x,,z]=f.point(u,0,d);
    return [x,at(x,z)+.038,z];
  };
  const n=Math.ceil(Math.abs(d1-d0)/.72);
  for(let i=0;i<n;i++){
    const v=d0+(d1-d0)*i/n, w=d0+(d1-d0)*(i+1)/n;
    b.quad(p(a,v),p(r,v),p(r,w),p(a,w),col);
  }
}

// Два длинных гаража под пологими односкатными кровлями. Ворота
// секционные, со светлой обвязкой крыши и небольшими боковыми продухами.
function garage(c,ring,left){
  const level=Math.max(c.at(...ring[0]),c.at(...ring[1]));
  const walls=frames(ring,level),f=walls[0],w=f.length,depth=walls[1].length;
  const low=Math.min(...ring.map(p=>c.at(...p)))-level-.3;
  const high=left?2.93:3.67, drop=left?.54:.47;
  const roofY=p=>high+drop*((p[0]-ring[0][0])*f.nx+(p[1]-ring[0][1])*f.nz)/depth;
  for(const [i,wall] of walls.entries()){
    const l=wall.length,t0=roofY(ring[i]),t1=roofY(ring[(i+1)%4]);
    surface(c.plaster,wall,0,l,low,.12,0,plinth);
    c.log.quad(wall.point(0,.12),wall.point(l,.12),wall.point(l,t1),wall.point(0,t0),
      siding,[[0,0],[l/3.8,0],[l/3.8,(t1-.12)/2.14],[0,(t0-.12)/2.14]]);
    plane(c.b,wall,.008,.085,.12,t0,.022,tone(siding,.78));
  }
  const roofPoint=(u,d)=>f.point(u,high-drop*d/depth,-d);
  const u0=left?-.48:-.37,u1=w+(left?.46:.04),v0=-.66,v1=depth+.23;
  const corners=[roofPoint(u0,v0),roofPoint(u1,v0),roofPoint(u1,v1),roofPoint(u0,v1)];
  c.metal.quad(...corners,edge,[[0,0],[w/2,0],[w/2,1],[0,1]]);
  const lower=corners.map(([x,y,z])=>[x,y-.22,z]);
  c.b.quad(...lower,crown);
  for(let i=0;i<4;i++){
    const next=(i+1)%4;
    c.b.quad(corners[i],corners[next],lower[next],lower[i],cut);
    beam(c.b,corners[i],corners[next],.082,.077,edge);
  }
  const u=w*(left?.505:.54),half=left?1.79:1.84;
  const sill=Math.max(...[u-half,u,u+half].map(x=>groundAt(c.at,f,x,.13)))+.054;
  const top=sill+(left?2.13:2.54);
  plane(c.b,f,u-half-.09,u+half+.09,sill-.05,top+.095,.036,iron);
  plane(c.b,f,u-half,u+half,sill,top,.052,shutter);
  c.detail(b=>{
    for(let i=1;i<6;i++){
      const h=sill+(top-sill)*i/6;
      plane(b,f,u-half,u+half,h-.015,h+.015,.068,iron);
    }
    for(const x of [u-half-.42,u+half+.42]){
      plane(b,f,x-.183,x+.183,top+.046,top+.329,.038,sash);
      plane(b,f,x-.144,x+.144,top+.076,top+.298,.059,iron);
    }
    for(const x of [.048,w-.048]){
      beam(b,f.point(x,.11,.06),f.point(x,high-.13,.06),.08,.094,iron);
    }
    if(!left){
      const yard=walls[1];
      plane(b,yard,.79,1.81,.124,2.25,.047,shutter);
      block(b,yard,1.62,1.666,.97,1.14,.055,.153,cut);
    }
  });
  // До кромки улицы Гоголя с учётом изменения азимута у въездов.
  apron(c.b,c.at,f,u-half-.22,u+half+.22,.017,left?6.04:6,gravel,left?-.063:.185);
  if(left)sideFence(c,walls[1]);
}

function roundEnd(b,f,u,y,r,d,col){
  const center=f.point(u,y,d);
  let p=f.point(u+r,y,d);
  for(let k=1;k<=10;k++){
    const t=k*Math.PI/5,q=f.point(u+Math.cos(t)*r,y+Math.sin(t)*r,d);
    b.face(p,q,center,col);p=q;
  }
}

// Ступенчатый штакетник вдоль боковой стены левого гаража.
function sideFence(c,f){
  const pt=(x,h)=>{
    const [u,,v]=f.point(x,0,1.49);
    return [u,c.at(u,v)+h,v];
  };
  const post=wallFrame(xz(pt(0,0)),xz(pt(f.length,0)),0);
  const level=pt(0,0)[1];
  block(c.b,post,-.145,.145,level-.09,level+1.82,-.16,.16,bricks);
  block(c.b,post,-.181,.181,level+1.82,level+1.89,-.181,.181,cap);
  c.detail(b=>{
    // Низкая секция замыкает зазор между опорой и наружным углом гаража.
    for(const y of [.25,1.18])beam(b,post.point(0,level+y,-1.48),post.point(0,level+y,-.136),.067,.08,edge);
    for(let i=0;i<10;i++){
      const x=-1.473+i*.135;
      block(b,post,-.056,-.029,level+.07,level+1.42,x,x+.106,slat);
    }
    const gray=paint('#938776');
    for(let j=0;j<6;j++){
      const a=f.length*j/6,r=f.length*(j+1)/6,h=j<2?1.52:j<4?1.29:1.19;
      const paint0=j<2?slat:gray;
      for(const y of [.26,h-.24])beam(b,pt(a,y),pt(r,y),.055,.083,tone(paint0,.64));
      if(j)beam(b,pt(a,-.052),pt(a,h),.09,.09,paint0);
      for(let k=0;k<16;k++){
        const x=a+(r-a)*(k+.04)/16,l=x+(r-a)*(j<2?.79:.9)/16;
        b.quad(pt(x,.03),pt(l,.03),pt(l,h),pt(x,h),k%2?paint0:tone(paint0,.87));
      }
    }
  });
}

// Облицовка гаражей и более крупное оцилиндрованное бревно сруба
// имеют разный шаг. Торцы и выпуски балок видны на уличной стороне.
function logWall(c,f,lo,hi,step,atEave=false){
  surface(c.log,f,0,f.length,lo,hi,0,logs,3.98,step*12);
  c.detail(b=>{
    for(const x of [.077,f.length-.077]){
      const col=tone(logs,.67);
      const top=atEave?hi-step:hi;
      block(b,f,x-.108,x+.108,lo,top,-.037,.14,col);
      for(let y=lo+step*.5;y<top;y+=step)roundEnd(b,f,x,y,.527*step,.157,cut);
    }
  });
}

function roof(c,home,front,ends,high){
  const w=front.length,depth=ends[0].length,rise=3.88;
  const tip=high+rise,out=.54,low=high-2*rise*out/depth;
  const a=front.point(-out,tip,-depth/2),b=front.point(w+out,tip,-depth/2);
  const soffit=paint('#b57e43');
  for(const v of [out,-depth-out]){
    const p=front.point(-out,low,v),q=front.point(w+out,low,v);
    const below=([x,y,z])=>[x,y-.123,z];
    c.slate.quad(p,q,b,a,tile,[[0,0],[w/3.9,0],[w/3.9,1],[0,1]]);
    c.b.quad(below(p),below(q),below(b),below(a),soffit);
    beam(c.b,p,q,.11,.147,edge);
    for(const [end,peak] of [[p,a],[q,b]])beam(c.b,end,peak,.121,.154,edge);
    c.detail(batch=>{
      // Стыки рядов металлочерепицы.
      for(let i=1;i<17;i++){
        const point=(u,t)=>front.point(u,low+(tip-low)*t+.015,v-(v+depth/2)*t);
        const s=i/17;
        batch.quad(point(-out,s),point(w+out,s),point(w+out,s+.004),point(-out,s+.004),tone(tile,.71));
      }
    });
  }
  beam(c.b,a,b,.166,.143,edge);
  for(const [i,end]of ends.entries()){
    const l=end.length;
    c.boards.face(end.point(0,high-.018),end.point(l,high-.018),end.point(l*.5,tip),
      gable,[[0,0],[l/3.4,0],[l/6.8,rise/2.31]]);
    block(c.b,end,.045,l-.045,high-.163,high-.047,-.028,.116,crown);
    light(c,home,end,l*.5,high+.82,1.83,1.12,8+i,false,true);
  }
}

function cabin(c,s,ring){
  const grade=Math.max(...ring.map(p=>c.at(...p)));
  const low=Math.min(...ring.map(p=>c.at(...p)))-grade-.33;
  const [front,left,back,right]=frames(ring,grade);
  const width=front.length,depth=left.length,veranda=2.02;
  const base=.26,step=.245,upper=base+12*step,high=base+25*step;
  const home={...s,top:high,trim:sash,house:logs,roof:tile,doorU:1.92,limit:.58};
  for(const f of [front,left,back,right])surface(c.plaster,f,0,f.length,low,base,0,plinth);
  logWall(c,front,base,high,step,true);
  logWall(c,back,base,upper,step);
  const recessed=wallFrame(xz(left.point(depth-veranda,0)),xz(right.point(veranda,0)),grade);
  logWall(c,recessed,upper,high,step);
  for(const [k,side]of [left,right].entries()){
    logWall(c,side,base,upper,step);
    const inner=wallFrame(xz(side.point(k?veranda:0,0)),xz(side.point(k?side.length:side.length-veranda,0)),grade);
    logWall(c,inner,upper,high,step,true);
    const t=k?0:side.length-veranda;
    block(c.b,side,t,t+veranda,upper,upper+.84,-.08,.092,logs);
    beam(c.b,side.point(t+(k?veranda:0),high-.97),side.point(t+(k?0:veranda),high-.113),.113,.137,sash);
  }
  // На дворовом фасаде верхний этаж отступает за ограждение лоджии.
  block(c.b,back,0,back.length,upper-.129,upper+.031,-veranda,.135,crown);
  block(c.b,back,0,back.length,upper,upper+.84,-.033,.077,logs);
  block(c.b,back,0,back.length,upper+.84,upper+.914,-.079,.117,crown);
  block(c.b,back,0,back.length,high-.151,high-.08,-veranda,.015,gable);
  for(let i=0;i<3;i++){
    const u=width*(.19+i*.31);
    light(c,home,front,u,4.29,1.17,1.29,i,false,true);
    light(c,home,back,u,1.14,1.25,1.24,i+2,false);
    if(i===1)light(c,home,recessed,u,upper+.103,.93,2.13,i+4,false);
    else light(c,home,recessed,u,4.21,1.19,1.28,i+4,false);
  }
  light(c,home,front,width*.677,1.22,1.76,1.25,5,false);
  for(const u of [.98,2.86])light(c,home,front,u,1.13,.354,1.27,3,false,true);
  entrance(c,home,front);
  // Под карнизом идёт тёмный нащельник, за ним лежат верхние венцы.
  block(c.b,front,-.06,width+.06,high-.28,high-.16,-.04,.13,tone(logs,.66));
  roof(c,home,front,[left,right],high);
  c.detail((b,letters)=>{
    for(let i=1;i<=6;i++)roundEnd(b,front,width*i/7,upper,.099,.037,cut);
    const u=home.doorU;
    plane(b,front,u-.183,u+.183,2.564,2.804,.052,edge);
    lettering(letters,front,'20',u,2.684,.068,.31,.227);
    for(let j=1;j<5;j++)plane(b,back,0,back.length,upper+j*.165,upper+j*.165+.017,.089,edge);
  });
  return front;
}

function fence(c,from,to,front){
  const f=wallFrame(from,to,0);
  const posts=[.178,1.14,2.73,5.88,9.06,f.length-1.73,f.length-.18];
  const point=(u,d,h)=>{
    const [x,,z]=f.point(u,0,d);
    return [x,c.at(x,z)+h,z];
  };
  for(const x of posts){
    const y=point(x,0,0)[1];
    block(c.b,f,x-.173,x+.173,y-.15,y+1.86,-.166,.166,bricks);
    surface(c.brick,f,x-.173,x+.173,y,y+1.86,.174,bricks);
    block(c.b,f,x-.219,x+.219,y+1.86,y+1.899,-.207,.207,cap);
    const tip=f.point(x,y+1.981);
    const corners=[[x-.219,-.21],[x+.219,-.21],[x+.219,.21],[x-.219,.21]];
    for(let i=0;i<4;i++){
      const p=j=>f.point(corners[j][0],y+1.899,corners[j][1]);
      c.b.face(p(i),p((i+1)%4),tip,cap);
    }
  }
  c.detail(b=>{
    for(let j=1;j<posts.length;j++){
      const a=posts[j-1]+.182,r=posts[j]-.182;
      // Калитка открыта внутрь, на проходе от улицы к входной площадке.
      const open=j===2;
      const p=(x,y)=>open?point(a+.065*(x-a),a-x,y):point(x,0,y);
      for(const h of [.27,1.27])beam(b,p(a,h),p(r,h),.064,.097,edge);
      const n=Math.ceil((r-a)/.137);
      for(let k=0;k<n;k++){
        const x=a+(r-a)*(k+.095)/n,l=x+(r-a)*.773/n;
        const col=k%3?slat:tone(slat,.91);
        b.quad(p(x,.062),p(l,.062),p(l,1.535),p(x,1.535),col);
        b.face(p(x,1.535),p(l,1.535),p((x+l)/2,1.584),col);
      }
    }
    for(const x of posts.slice(2,5)){
      const a=point(x,.17,.077),r=point(x,2.12,.077);
      beam(b,a,r,.162,.235,plinth);
      beam(b,point(x,.17,.234),point(x,2.12,.234),.142,.129,bricks);
    }
    // Участок низкой сетки вдоль травы, в стороне от прохода и проездов.
    for(let j=2;j<4;j++){
      const a=posts[j],r=posts[j+1],n=16;
      for(const h of [.085,.255,.427,.598,.771])beam(b,point(a,2.14,h),point(r,2.14,h),.012,.013,iron);
      for(let k=0;k<=n;k++){
        const x=a+(r-a)*k/n,w=k===0||k===n?.035:.011;
        beam(b,point(x,2.14,.062),point(x,2.14,.824),w,w,k===0||k===n?edge:iron);
      }
    }
  });
  apron(c.b,c.at,front,1.38,2.46,.06,10.93,tone(gravel,1.12),.03);
}

export function oldGogol(c,s){
  if(!isGogol(s.id))return false;
  if(s.id===2181){
    garage(c,s.ring,true);
    return true;
  }
  // По выступу у дороги и внутреннему углу делим общий контур.
  // Линия раздела заканчивается у узкого уступа с дворовой стороны.
  const [a,b,d,e,h,j,k,m]=s.ring;
  const back=mix(h,j,span(d,e)/span(h,j));
  const seam=mix(d,back,1-span(j,k)/span(d,back));
  garage(c,[a,b,seam,m],false);
  const front=cabin(c,s,[d,e,h,back]);
  // Маленькая перемычка между задним углом сруба и гаражом.
  const bay=[k,seam,back,j], y=c.at(...k);
  for(const f of frames(bay,y))surface(c.boards,f,0,f.length,-.37,2.63,0,siding);
  c.metal.quad(...bay.map(p=>raised(p,y+2.63)),edge);
  fence(c,b,[1235.4,-1286.5],front);
  return true;
}