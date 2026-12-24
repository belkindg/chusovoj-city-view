// Городская библиотека им. А. П. Чехова № 1, ул. Коммунистическая, 6/5.
// Угловой вход под лоджией. У посадки окон и наклонов под стенами есть
// два ракурса Google, май 2019, kDF6fE-Xu26SHO7dMEMyRw и YVktf1fyCSlQwurvxcuu2w.
// Новая роспись и поручни видны на chuslib.ru/images/2022/Filiali/1ф.jpg
// и в галерее https://yandex.ru/maps/org/130633926693/gallery/
import * as THREE from 'three';
import {beam} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {libraryPaint,plaster} from './komm_library_mural.js';
import {libraryPorch} from './komm_library_porch.js';

const top=3.33,base=.14,bottom=-.86,sill=.96,head=2.57;
const outer4=[[4.85,1.94],[7.25,1.35],[10.05,1.94],[12.59,1.33]];
const outer5=[[5.95,1.94],[9.11,1.35]];
const zinc='#a5a6a4',blue='#363e58',eggshell='#ebe9e1',frame='#c7c6c1';
const color=hex=>new THREE.Color(hex);
const unit=([x,z])=>[x/Math.hypot(x,z),z/Math.hypot(x,z)];
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const offset=([x,z],[dx,dz],u)=>[x+dx*u,z+dz*u];

// Местные оси идут от проекции угла верхних этажей, X вправо при
// взгляде на дверь, D от стены к проезду. Вход и коллизия используют
// одну ломаную. Сквозная арка слева сохраняет свои собственные границы.
function plan(wing){
  const o=wing.outline,c=o[5],v=unit(delta(o[4],c)),w=unit(delta(o[0],c));
  const dir=unit(delta(v,w)),n=[-dir[1],dir[0]];
  const local=(x,d)=>offset(offset(c,dir,x),n,d);
  const side=(s,d=0)=>offset(offset(c,v,s),[-v[1],v[0]],d);
  const front=(s,d=0)=>offset(offset(c,w,s),[w[1],-w[0]],d);
  const L4=Math.hypot(...delta(o[4],c)),L5=Math.hypot(...delta(o[0],c));
  const arch=wing.profile.edgeFaces[5].passages[0];
  const end=arch.at*L5-arch.width/2;
  const line=[front(end),front(3.82),local(-.92,-1.72),local(2.38,-1.72),
    side(2.4,.42),side(8.9,.42),side(8.9),o[4]];
  return {L4,end,line};
}

export function shapeLibrary(house){
  if(house.id!=='230732699')return;
  const wing=house.wings[1];
  const {L4,end,line}=plan(wing);
  wing.profile.libraryWall=line;
  for(const [i,span]of [[4,L4],[5,end]]){
    const f=wing.profile.edgeFaces[i];
    // Верхние этажи сохраняют номера рядов и собственные переплёты.
    f.windows.forEach((row,j)=>{if(f.sills[j]<top)row.length=0});
    f.komm.recess={u:span/2,half:span/2,top,recessed:true};
    f.komm.library=true;
  }
  const ring=wing.collision[0],corner=wing.outline[5];
  const k=ring.findIndex(p=>Math.hypot(...delta(p,corner))<.01);
  if(k>=0)ring.splice(k,1,...line.slice(1,-1).reverse());
}

function distant(f,face){
  const {sheet}=f.joinery,side=face.komm.i===4,L=f.length;
  sheet(0,face.komm.recess.half*2,base,top,.036,plaster);
  sheet(0,face.komm.recess.half*2,bottom,base,.036,zinc);
  for(const [s,w]of side?outer4:[[2.19,1.48],...outer5]){
    const u=side?L-s:s;
    sheet(u-w/2,u+w/2,sill,head,.061,eggshell);
    sheet(u-w/2+.055,u+w/2-.055,sill+.063,head-.06,.068,'#506162');
    for(const x of w>1.65 ? [u-w/6,u+w/6] : [u])sheet(x-.024,x+.024,sill,head,.086,eggshell);
  }
  if(side){
    sheet(L-2.3,L-1,-.12,2.18,.06,blue);
    sheet(L-.92,L-.33,1.76,2.15,.072,'#84273c');
  }else sheet(6.72,8.33,3.815,4.1,.07,'#31578c');
}

export function detailLibrary(f,face,model,holes,ground,simple){
  const k=face.komm;
  if(!k?.library)return;
  if(simple)return distant(f,face);
  if(k.i!==5)return;
  libraryFacade(f,model,ground,model.libraryWall);
}


// Рисуем справа и слева от настоящих проёмов, включая внутренние откосы.
function wall(a,b,y0){
  const [dx,dz]=unit(delta(b,a));
  return (u,y,d=0)=>[a[0]+u*dx-d*dz,y0+y,a[1]+u*dz+d*dx];
}

function sheet(b,p,l,r,y,t,d,paint){
  b.quad(p(r,y,d),p(l,y,d),p(l,t,d),p(r,t,d),color(paint));
}

function bar(b,p,x,y,u,v,d,w,c){
  const n=.5*w/Math.hypot(u-x,v-y),a=(v-y)*n,r=(x-u)*n;
  b.quad(p(x+a,y+r,d),p(x-a,y-r,d),p(u-a,v-r,d),p(u+a,v+r,d),color(c));
}

// У широкого окна две неравные секции решётки. У узкого один веер.
function grille(b,p,l,r){
  const mid=(l+r)/2,y=sill+.046,w=.5*(r-l),h=head-y-.046;
  const stroke=(a,e,d=.012)=>bar(b,p,...a,...e,-.017,d,eggshell);
  const point=(r,t)=>[mid+r*Math.cos(t),y+r*Math.sin(t)];
  for(const radius of [Math.min(.128,w*.35),w*1.62]){
    const angle=radius>w?Math.acos(w/radius):0;
    for(let i=0;i<14;i++){
      const q=(Math.PI-2*angle)/14;
      stroke(point(radius,angle+i*q),point(radius,angle+(i+1)*q),radius>w?.011:.02);
    }
  }
  const m=w>.43?12:7;
  for(let i=0;i<=m;i++){
    const a=.49+(Math.PI-.98)*i/m;
    stroke(point(Math.min(.128,w*.35),a),point(Math.min(w/Math.abs(Math.cos(a)),h/Math.sin(a)),a),.015);
  }
  for(const x of [l,r])sheet(b,p,x-.012,x+.012,y,head-.026,-.015,eggshell);
}

function windowFrame({b,panels,glass},p,l,r,seed,flip){
  const y=sill,t=head,d=-.145,step=.054;
  const n=r-l>1.7?3:2,w=(r-l-2*step)/n;
  for(const u of [l,r])b.quad(p(u,y),p(u,y,d),p(u,t,d),p(u,t),color('#ccc1bf'));
  b.quad(p(r,t,d),p(l,t,d),p(l,t),p(r,t),color('#b8aba7'));
  b.quad(p(l-.036,y-.014,.106),p(r+.036,y-.014,.106),p(r,y,d),p(l,y,d),color(eggshell));
  sheet(b,p,l-.036,r+.036,y-.056,y-.014,.106,eggshell);
  sheet(b,p,l,r,y-.074,y-.052,.009,zinc);
  sheet(b,p,l,r,y,t,d-.01,eggshell);
  for(let i=0;i<n;i++){
    const a=l+step+i*w,e=a+w;
    newtownPane(panels,{point:p},a,e,y+step,t-step,d,seed+157*i,seed%3?'room':'shop');
    if(glass)glass.quad(p(e,y+step,d+.009),p(a,y+step,d+.009),p(a,t-step,d+.009),p(e,t-step,d+.009),color('#c4d1d7'));
    if(i)sheet(b,p,a-.033,a+.033,y,t,d+.024,eggshell);
  }
  for(const x of [l+.035,r-.035])for(const h of [y+.14,t-.23])sheet(b,p,x-.026,x+.026,h,h+.09,.009,frame);
  if(n===3){
    const u=l+step+w*(flip?1:2);
    grille(b,p,l+.033,u);grille(b,p,u,r-.033);
  }else grille(b,p,l+.033,r-.033);
}

function windows(joinery,paint,p,len,axes,key,flip=false){
  const {b}=joinery;
  const band=(l,r,y,t)=>{
    if(r-l<.001)return;
    if(key&&paint)paint.tile(p,key,l,r,y,t,0,[0,len,base,top]);
    else sheet(b,p,l,r,y,t,0,plaster);
  };
  sheet(b,p,0,len,bottom,base,0,'#a8a7a7');
  band(0,len,base,sill);
  band(0,len,head,top);
  let last=0;
  for(const [x,w]of axes){
    const l=x-w/2,r=x+w/2;
    band(last,l,sill,head);
    windowFrame(joinery,p,l,r,Math.round(100*x),flip);
    last=r;
  }
  band(last,len,sill,head);
}

function fixture(b,p,x,y,r,tint){
  for(let i=0;i<12;i++){
    const point=(j,h,d)=>p(x+h*Math.cos(j*Math.PI/6),y+h*Math.sin(j*Math.PI/6),d);
    b.quad(point(i,r,0),point(i+1,r,0),point(i+1,r*.92,.036),point(i,r*.92,.036),color('#83817e'));
    b.face(point(i,r*.92,.036),point(i+1,r*.92,.036),p(x,y,.064),color(tint));
  }
}

function entrance(b,paint,p,h){
  const l=.776,r=1.971,split=l+.354,t=h+2.19;
  const draw=(...args)=>sheet(b,p,...args);
  draw(-.92,l,bottom,top,0,plaster);
  draw(-.92,.084,bottom,base,.006,'#a8a7a7');
  draw(r,2.38,bottom,top,0,plaster);
  draw(l,r,t,top,0,plaster);
  draw(l,r,bottom,h,-.04,'#777271');
  draw(l,r,h,t,-.043,'#242935');
  draw(l+.023,split-.005,h+.014,t-.023,-.029,'#404960');
  draw(split+.006,r-.023,h+.014,t-.023,-.029,blue);
  for(const x of [l,r]){
    b.quad(p(x,h,-.043),p(x,h),p(x,t),p(x,t,-.043),color('#6d656a'));
    for(const a of [h+.35,h+1.81])beam(b,p(x,a),p(x,a+.109),.026,.034,color('#2c3042'));
  }
  b.quad(p(l,t),p(r,t),p(r,t,-.043),p(l,t,-.043),color('#71676a'));
  draw(l-.014,r+.02,t-.021,t+.011,.007,'#242a39');
  draw(split+.067,split+.092,h+1.075,h+1.125,-.016,'#bbb290');
  beam(b,p(split+.15,h+1.104,-.04),p(split+.15,h+1.104,.043),.034,.031,color('#121627'));
  beam(b,p(split+.15,h+1.104,.043),p(split+.21,h+1.015,.043),.033,.031,color('#16172a'));
  beam(b,p(split+.21,h+1.015,.043),p(split+.21,h+1.015,-.04),.031,.031,color('#151623'));
  draw(.112,.706,h+1.709,h+2.162,.012,'#7e2636');
  paint?.tile(p,'plaque',.116,.702,h+1.716,h+2.155,.021);
  paint?.tile(p,'portrait',-.904,.057,h+.737,h+2.284,.006);
  paint?.tile(p,'paper',l+.049,split-.022,h+1.467,h+1.789,-.014);
  paint?.tile(p,'leaflet',l+.089,split-.054,h+1.184,h+1.455,-.014);
  fixture(b,p,1.44,t+.185,.091,'#ded9cd');
  fixture(b,p,2.134,t+.102,.054,'#dfc8a1');
  draw(2.114,2.156,t+.084,t+.119,.073,'#882632');
  bar(b,p,1.445,t+.083,1.466,t+.009,.017,.012,'#827a75');
  bar(b,p,r,t+.027,2.129,t+.027,.014,.009,'#9a8881');
}

function pipes(f,paint,model,side,len,p){
  const {b,box}=f.joinery;
  const address=7.55,d=.078;
  box(address-.783,address+.783,3.816,4.127,-.03,d-.014,'#355785');
  // Для этой стены штатный U направлен от угла в сторону арки.
  paint?.tile((u,y,e)=>f.point(address-u,y,e),'address',-.777,.777,3.82,4.122,d);
  const pipe=(points,tint,size)=>{
    for(let i=1;i<points.length;i++)beam(b,points[i-1],points[i],size,size,color(tint));
  };
  const run=(at,line,c,w)=>pipe(line.map(args=>at(...args)),c,w);
  const arch=model.edgeFaces[5].passages[0],end=arch.at*f.length-arch.width*.5;
  const gas='#dec280',wire='#504a43',y=3.282;
  run(f.point,[[3.83,y,1.112],[3.83,y,.125],[end-.228,y,.125],[end-.228,arch.height+.186,.125],[f.length,arch.height+.186,.125]],gas,.064);
  run(f.point,[[3.81,6.03,.141],[4.27,6.03,.141],[4.37,5.9,.141],[4.37,3.854,.141],[4.44,3.732,.141],[end-.133,3.732,.141],[end-.133,arch.height+.352,.141],[f.length,arch.height+.352,.141]],wire,.051);
  for(const u of [4.87,7.42,10.11,12.24])box(u-.016,u+.016,y-.065,y+.072,-.014,.16,'#8e7553');
  const corner=p(0,y,1.2);
  // Скобы под плитой лоджии держат тот участок трубы, который огибает угол.
  for(const [at,u]of [[f.point,.48],[f.point,2.91],[side,1.05],[side,2.85]]){
    beam(b,at(u,y,1.128),at(u,3.378,.96),.046,.047,color('#806c54'));
  }
  pipe([f.point(3.83,y,1.112),corner,side(3.11,y,1.112)],gas,.064);
  run(side,[[3.11,y,1.112],[3.11,y,.544],[8.982,y,.544],[8.982,y,.135],[len,y,.135]],gas,.064);
  for(const u of [4.94,7.994,10.57,13.692]){
    const d=u<8.9 ? .42 : 0;
    beam(b,side(u,y,d),side(u,y,d+.165),.039,.067,color('#9f8966'));
  }
  run(side,[[3.1,6.036,.166],[len-.157,6.036,.166],[len-.08,5.908,.166],[len-.08,5.638,.166],[len,5.638,.166]],wire,.046);
}

function libraryFacade(f,model,ground,line){
  const j=f.joinery,{b}=j,paint=libraryPaint(j),datum=f.point(0,0)[1];
  const [arch,left,c,d,e,g,h,last]=line;
  const len=(a,v)=>Math.hypot(...delta(v,a));
  const local=wall(c,d,datum);
  const p=(x,y,z=0)=>local(x+.92,y,z+1.72);
  const outer=wall(h,last,datum),side=(s,y,z)=>outer(s-8.9,y,z);
  const apron=libraryPorch(b,p,ground);
  const front=wall(arch,left,datum),width=len(arch,left);
  windows(j,paint,front,width,outer5.map(([x,w])=>[width+3.82-x,w]).reverse(),null,true);
  const span=len(left,c);
  windows(j,paint,wall(left,c,datum),span,[[span*.485,1.49]]);
  entrance(b,paint,(x,y,z=0)=>p(x,y,z-1.72),apron);
  const back=wall(d,e,datum),depth=len(d,e);
  sheet(b,back,0,depth,bottom,top,0,plaster);
  paint?.tile(back,'books',.044,depth-.045,apron+.746,apron+2.444,.009);
  windows(j,paint,wall(e,g,datum),len(e,g),outer4.slice(0,2).map(([u,w])=>[u-2.4,w]),'cherry');
  windows(j,paint,wall(g,h,datum),len(g,h),[]);
  windows(j,paint,outer,len(h,last),outer4.slice(2).map(([u,w])=>[u-8.9,w]),'flowers');
  // Низ плиты над выемкой и узкая полка над выступающим простенком.
  const [x,,z]=p(0,0),soffit=[left,c,d,e,[x,z]];
  const under=soffit.map(([x,z])=>[x,datum+top,z]);
  for(const [a,i,q]of THREE.ShapeUtils.triangulateShape(soffit.map(([x,z])=>new THREE.Vector2(x,z)),[]))
    b.face(under[a],under[i],under[q],color('#c9bab5'));
  b.quad(side(2.4,top,.42),side(8.9,top,.42),side(8.9,top,0),side(2.4,top,0),color('#c9bab5'));
  pipes(f,paint,model,side,len(h,last)+8.9,p);
  paint?.add();
}
