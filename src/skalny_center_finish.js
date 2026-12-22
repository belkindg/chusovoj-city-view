import { block, concreteFinish, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { atHeight, paint, tone, trim, metal, shadow, mix } from './newtown_forms.js';
import { newtownMaterial, newtownPane } from './newtown_faces.js';
import { drapePolygon } from './works.js';

// Панели, кладка и стекло общие для всего центра. Декоративные элементы
// остаются в подгружаемых ячейках квартала вместо отдельных объектов сцены.
const surfaces=new WeakMap();
export function context(ctx,axis,Y) {
  const {group,Triangles,at,batch:b,details}=ctx;
  if(!surfaces.has(group))surfaces.set(group,{
    brick:new Triangles(), stone:new Triangles(), panes:new Triangles()
  });
  const {p,rect}=axis;
  const xyz=(u,v,h=0)=>atHeight(p(u,v),Y+h);
  const g=(u,v,h=0)=>atHeight(p(u,v),at(...p(u,v))+h);
  const frame=(l,b,r,f)=>wallFrame(p(l,b),p(r,f),Y);
  const pad=(l,r,bk,f,color,lift=.055,step=3.4)=>drapePolygon(b,at,rect(l,r,bk,f),paint(color),lift,step);
  return {...ctx,...surfaces.get(group),b,Y,p,rect,xyz,g,frame,pad,axis,
    detail:draw=>details.add(xyz(7,6),draw)};
}
export function finishCenter({group}) {
  const batches=surfaces.get(group);
  if(!batches)return;
  for(const [batch,material,label] of [
    [batches.brick,concreteFinish(false,true),'кладка'],
    [batches.stone,concreteFinish(true),'бетон'],
    [batches.panes,newtownMaterial(),'стёкла']
  ]) {
    if(!batch.position.length)continue;
    const mesh=batch.mesh(material);
    mesh.name='Скальный · общественные здания · '+label;
    mesh.castShadow=batch!==batches.panes;
    group.add(mesh);
  }
  surfaces.delete(group);
}
export function sign(c,f,u,y,d,text,w,h,bg,ink) {
  if(typeof document!=='undefined')
    renderSign(c.group,f,u,y,d,text,w,h,bg,ink,'street');
}
export function pane(c,f,u,y,w,h,n,seed,kind='hall',col=trim,d=0,transom=.68) {
  const a=u-w/2,r=u+w/2,t=y+h,e=Math.min(.079,w*.067),b=c.b;
  const trimColor=paint(col);
  plane(b,f,a-.043,r+.043,y-.03,t+.037,d+.025,shadow);
  plane(b,f,a,r,y,t,d+.046,trimColor);
  newtownPane(c.panes,f,a+e,r-e,y+e,t-e,d+.072,seed,kind);
  for(let i=1;i<n;++i) {
    const x=a+w*i/n;
    plane(b,f,x-.027,x+.027,y+.025,t-.02,d+.093,trimColor);
  }
  if(transom>0)plane(b,f,a+.012,r-.012,y+transom*h-.026,y+transom*h+.027,d+.096,trimColor);
  c.detail(near=>{
    for(const x of [a,r])block(near,f,x-.03,x+.03,y,t,d+.012,d+.117,trimColor);
    block(near,f,a-.08,r+.08,y-.062,y+.016,d+.012,d+.185,tone(col,.88));
    plane(near,f,a-.063,r+.063,t+.035,t+.074,d+.031,tone(col,.78));
  });
}
export function bed(c,u,v,w,d,stone,flowers) {
  const f=c.frame(u+w/2,v,u-w/2,v),soil=paint('#564936');
  const ground=([x,y,z])=>c.at(x,z)-y,mid=ground(f.point(w/2,0));
  const low=Math.min(...[0,w].map(x=>ground(f.point(x,0))))-.37;
  block(c.b,f,0,w,low,mid+.25,-d*.5,d*.5,paint(stone));
  block(c.b,f,.095,w-.095,mid+.24,mid+.263,.09-d*.5,d*.5-.09,soil);
  c.detail(b=>{
    const n=Math.max(3,Math.floor(5*w));
    for(let i=0;i<n;i++) {
      const t=1+i*2.74,x=.17+(w-.34)*i/(n-1),z=d*.23*Math.sin(t);
      const [X,Y,Z]=f.point(x,mid+.25,z);
      const h=.13+.05*Math.cos(3.2*i);
      shell(b,X,Z,Y,Y+h,.096,.181,paint(i%2?'#527140':'#62793c'),5);
      disc(b,X,Z,Y+h,.18,paint('#688343'),5);
      for(let j=0;j<2;j++)disc(b,X+.086*Math.cos(t+j*3),Z+.069*Math.sin(t+j*3),Y+h+.02,.074,
        paint(flowers[(i+j)%flowers.length]),5);
    }
  });
}
export function bench(c,u,v,w,flip=false) {
  const t=flip?-1:1,a=c.p(u+t*w*.5,v),z=c.p(u-t*w*.5,v),f=wallFrame(a,z,c.at(...c.p(u,v)));
  const oak=paint('#916c4f');
  for(const j of [0,1,2,3])block(c.b,f,0,w,.432,.492,-.22+j*.12,-.119+j*.12,tone(oak,1-.04*j));
  for(const j of [0,1])block(c.b,f,0,w,.67+j*.143,.785+j*.143,-.246,-.202,tone(oak,.85));
  for(const x of [.23,w-.23]) {
    beam(c.b,f.point(x,-.27,-.19),f.point(x,.895,-.266),.062,.049,metal);
    block(c.b,f,x-.031,x+.031,-.27,.43,.114,.169,metal);
    block(c.b,f,x-.04,x+.04,.38,.442,-.26,.21,metal);
  }
}
export function border(c,points,w,h,col,lift=.065,step=1.35) {
  const q=paint(col);
  for(let i=1;i<points.length;++i){
    const A=points[i-1],B=points[i],n=Math.ceil(Math.hypot(A[0]-B[0],A[1]-B[1])/step);
    for(let j=1;j<=n;j++)beam(c.b,c.g(...mix(A,B,(j-1)/n),lift),c.g(...mix(A,B,j/n),lift),w,h,q);
  }
}
export function padShape(c,coords,col,dy=.066,step=2.7) {
  drapePolygon(c.b,c.at,c.axis.ring(coords),paint(col),dy,step);
}
export function wreath(c,f,x,y,d,r,n,fill) {
  const point=i=>f.point(x+r*Math.sin(i*Math.PI*2/n),y+r*Math.cos(i*Math.PI*2/n),d);
  for(let i=0;i<n;++i)c.b.face(f.point(x,y,d),point(i),point(i+1),paint(fill));
}
