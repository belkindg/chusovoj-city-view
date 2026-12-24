// Local building coordinates for the survey of Сёла. The datum is the
// first wall of a rectangle, or the survey mark of a stepped footprint.
// u and v are plan distances in metres, h is relative to the levelled site.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {col, foundation, skin, steps} from './ne_pol_houses.js';

export const white=col('#eeeae0'), steel=col('#4d5354'), zinc=col('#9c9e97');
export const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
export const xz=([x,,z])=>[x,z];
export const worldFrame=(f,a,b,h=0)=>wallFrame(xz(f.point(...a)),xz(f.point(...b)),f.point(0,h)[1]);

export function frame(c,[x,z,deg],base=c.at(x,z)){
  const co=Math.cos(deg*Math.PI/180),si=Math.sin(deg*Math.PI/180);
  const point=(u,v,h=0)=>[x+co*u-si*v,base+h,z+si*u+co*v];
  const map=(u,v)=>xz(point(u,v));
  const edge=(u,v,U,V)=>wallFrame(map(u,v),map(U,V),base);
  const sides=([l,r,a,b])=>[edge(l,a,r,a),edge(r,a,r,b),edge(r,b,l,b),edge(l,b,l,a)];
  const origin=edge(0,0,1,0);
  const box=(batch,l,r,a,b,bottom,top,color)=>block(batch,origin,l,r,bottom,top,-b,-a,col(color));
  const ground=(u,v)=>c.at(...map(u,v))-base;
  return {c,point,map,edge,sides,box,ground,base};
}

export function survey(c,b,i=0){
  const {p}=b,a=p[i],e=p[(i+1)%p.length],k=p[(i+2)%p.length];
  const datum=b.datum??[...a,Math.atan2(e[1]-a[1],e[0]-a[0])*180/Math.PI];
  const base=c.at(...[0,1].map(n=>p.reduce((s,pos)=>s+pos[n],0)/p.length));
  const {bottom,hi}=foundation(c.at,p,base);
  return {...frame(c,datum,base),b,bottom,hi,w:length(a,e),d:length(e,k)};
}

export function wall(s,f,top,mat=s.b.finish||'brick',paint=s.b.wall,plinth='#857d71',base=.36){
  const {c,bottom}=s;
  skin(c.plaster,f,0,f.length,bottom,base,0,plinth,2.4,2.2);
  skin(c[mat],f,0,f.length,base,top,0,paint,mat==='brick'?2.67:2.74,mat==='log'?1.89:2.19);
  plane(c.detail,f,0,f.length,base-.042,base+.011,.032,steel);
}

export function shell(s,rect,top,mat,paint,plinth,base,skip=[]){
  const sides=s.sides(rect);
  for(const [i,f]of sides.entries())if(!skip.includes(i))wall(s,f,top,mat,paint,plinth,base);
  return sides;
}

// A gable or a shortened hipped ridge. The slope texture runs down to
// the eave. The eave has a fascia and a separate soffit on each side.
export function roof(s,rect,h,rise,paint,opt={}){
  const {alongV=false,hip=0,over=.31,side=over,end=over,trim='#6d655c',
         gable=s.b?.wall??'#b7b0a6',mat='boards',open=[]}=opt;
  const {c}=s;
  const p=alongV?(u,v,y)=>s.point(v,u,y):s.point;
  const [l,r,a,b]=alongV?[rect[2],rect[3],rect[0],rect[1]]:rect;
  const mid=(a+b)/2,peak=h+rise,left=l-end,right=r+end;
  const k=Math.min(hip,(r-l)*.473),u0=k?l+k:left,u1=k?r-k:right;
  const q0=p(u0,mid,peak),q1=p(u1,mid,peak),color=col(paint),rim=col(trim);
  const y=Math.hypot((b-a)*.5+side,rise)/3.08;
  for(const [v,w] of [[a-side,a],[b+side,b]]){
    const t0=p(left,v,h),t1=p(right,v,h);
    c.slate.quad(t0,t1,q1,q0,color,[[0,0],[(right-left)/3.18,0],[(u1-left)/3.18,y],[(u0-left)/3.18,y]]);
    c.b.quad(t0,t1,p(right,v,h-.126),p(left,v,h-.126),rim);
    if(side>.001)c.detail.quad(p(left,v,h-.126),p(right,v,h-.126),
      p(right,w,h-.126),p(left,w,h-.126),rim);
  }
  for(const [n,u,U,q]of [[0,l,left,q0],[1,r,right,q1]]){
    const front=p(U,a-side,h),back=p(U,b+side,h);
    if(k){
      c.slate.face(front,back,q,color,[[0,0],[(b-a+2*side)/3,0],[(b-a+2*side)/6,y]]);
      c.b.quad(front,back,p(U,b+side,h-.126),p(U,a-side,h-.126),rim);
      if(end>.001)c.detail.quad(p(U,a-side,h-.126),p(U,b+side,h-.126),
        p(u,b+side,h-.126),p(u,a-side,h-.126),rim);
    }else if(!open.includes(n)){
      const delta=side*rise/(mid-a+side);
      if(side>.001)c[mat].quad(p(u,a,h-.04),p(u,b,h-.04),p(u,b,h+delta),
        p(u,a,h+delta),col(gable),[[0,0],[(b-a)/2.67,0],[(b-a)/2.67,delta/2.19],[0,delta/2.19]]);
      c[mat].face(p(u,a,h+delta),p(u,b,h+delta),p(u,mid,peak),
        col(gable),[[0,delta/2.19],[(b-a)/2.67,delta/2.19],[(b-a)/5.34,rise/2.19]]);
    }
    for(const tip of [front,back])beam(c.detail,tip,q,.088,.119,k?color:rim);
  }
  beam(c.detail,q0,q1,.138,.123,color);
}

export function pane(c,f,u,y,w,h,opt={}){
  const {depth=0,trim=white,parts=2,kind='hall',casing=.086,bar=.67,
    sill=true,flash=zinc}=opt;
  const l=u-w/2,r=u+w/2,t=y+h,color=col(trim);
  plane(c.b,f,l-casing,r+casing,y-casing,t+casing,depth+.021,color);
  plane(c.b,f,l,r,y,t,depth+.044,col('#4e5c60'));
  newtownPane(c.glass,f,l,r,y,t,depth+.061,Math.round(u*277+y*51+f.length),kind);
  for(let i=1;i<parts;i++){
    const q=l+i*w/parts;
    plane(c.detail,f,q-.029,q+.029,y,t,depth+.084,color);
  }
  if(bar)plane(c.detail,f,l,r,y+h*bar-.025,y+h*bar+.025,depth+.093,color);
  if(sill)block(c.fine,f,l-casing-.034,r+casing+.034,y-casing-.029,y-casing+.026,depth,depth+.188,col(flash));
}

export function door(c,f,u,y,w,h,paint='#56413a',opt={}){
  const {trim='#746153',glass=false,depth=0,double=w>1.37}=opt;
  const l=u-w/2,r=u+w/2,t=y+h,color=col(trim);
  plane(c.b,f,l-.102,r+.102,y-.043,t+.104,depth+.026,color);
  block(c.detail,f,l,r,y,t,depth+.021,depth+.084,col(paint));
  const leaves=double?[[l,u],[u,r]]:[[l,r]];
  if(double)plane(c.detail,f,u-.016,u+.016,y,t,depth+.094,col('#302727'));
  for(const [a,b]of leaves){
    if(glass)pane(c,f,(a+b)*.5,y+.97,b-a-.226,h-1.084,{trim:color,depth:depth+.073,
      parts:1,kind:'entry',bar:0,sill:false,casing:.039});
    const k=double?(a===l?b-.087:a+.087):a+.098;
    block(c.fine,f,k-.024,k+.024,y+.86,y+1.136,depth+.088,depth+.178,zinc);
  }
}

// Match the access ramp visually and in the walkable height profile.
// The local +depth of the frame points from the landing to the pavement.
export function ramp(c,f,width,run,top,opt={}){
  const {floor='#a9a7a0',rails=true,rail='#747d80',stock=false}=opt;
  const a=-width/2,b=width/2;
  const [x,y,z]=f.point(0,0,run),low=c.at(x,z)-y+.042;
  const p=f.point;
  c.detail.quad(p(a,top),p(b,top),p(b,low,run),p(a,low,run),col(floor));
  const n=Math.max(2,Math.ceil(run/.21));
  c.collision.flight(f,a,b,run/n,run/n,top,(top-low)/n,n);
  for(const u of [a,b]){
    const l=stock?.126:.27;
    c.detail.quad(p(u,top),p(u,low,run),p(u,low-l,run),p(u,stock?top-l:low-l),col('#797873'));
    if(!rails)continue;
    for(const h of [.58,.894])beam(c.detail,p(u,top+h),p(u,low+h,run),.052,.047,col(rail));
    const m=Math.ceil(run/1.77);
    for(let i=0;i<=m;i++){
      const v=run*i/m,t=top+(low-top)*i/m;
      beam(c.detail,p(u,t-.05,v),p(u,t+.894,v),.047,.047,col(rail));
    }
  }
}

export function porch(c,f,u,y,w,h,colDoor,opts={}){
  door(c,f,u,y,w,h,colDoor,opts);
  return steps(c,f,u,y,opts.span??w+.57,opts.room??2.67,opts);
}
