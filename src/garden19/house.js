import {ShapeUtils,Vector2,Group} from 'three';
import {PI,TAU,mul,sub,add,tint,blend,forms} from './forms.js';
import {plane,strip,panel,frame,insideWall,splitWall,boards,cutRail,windowFrame,corrugated,hingeDoor,curtains} from './craft.js';
import {floor as F,upstairs as U,flight as L,mezzanine as M,loft as A,flue,overLanding} from './plan.js';

import {jar} from './props.js';
import {H,roofAt,soffit,pitch} from './house-plan.mjs';
const E=2.82,split=H.band,top=H.ridge-.071,D=H.doors,I=H.windows;
export const W={
 back:[[...I.bed,'sun'],[...I.parlour,'sun'],[...I.vent,'vent']],
 north:[[...I.north,'sun']],
 south:[[...I.bath,'bath'],[...I.side,'porch']],
 veranda:[[...I.veranda,'porch']],
 door:[[...D.outside,'door']]
};
const pr=0x79432e,yp=0xe4a037;
function finishPanel(g,axis,k,side,l,r,b,t,gaps,coat,wear){
 const {rand:random}=g,p=plane(axis,k),d=side*.066;
 const ps=plane(axis,k+d);
 // The two gauges of lining share an apron. A part-depth cut in the
 // face leaves a staggered brick pattern without breaking the boards.
 // Швы № 166 через 13–16 см снизу и 8,5–9 см сверху. Номер ряда
 // общий по всей стене, в том числе у подоконников.
 const lower=[.20,.344,.484,.636,.786,.93,1.06,1.19,split];
 const upper=Array.from({length:18},(_,i)=>split+(E-split)*i/17);
 const skin=(x1,x2,y1,y2,idx,wide)=>{
  const baseColor=wide?(wear?0xa47355:0x8b432e):(wear?0xe6b458:0xe5ad42);
  const color=tint(baseColor,random(.915,1.056)),dy=y2-y1;
  if(x2-x1<.001||dy<.0001)return;
  const offset=side*random(.0,.003);
  const a=y1+.0037,c=y2-.0021;
  if(c>a){
   let start=x1;
   while(start<x2-.0001){
    let end=Math.min(x2,start+random(.88,3.28));
    const tin=wide?color:blend(color,[0xffc947,0xd39022,0xe7b439,0xf4cf5a,0xd99e36][Math.floor(random(0,5))],random(.14,.55));
    if(wear){
     const back=axis==='x',n=wide?5:back?13:10;
     const uv=wide?'wornred':back?'wornback':'sunwood';
     const row=wide?[4,3,1,0,1,2,3,4][idx]:back?[10,0,1,2,3,4,5,6,7,8,9,10,11,12,9,5,1][idx]:[0,1,2,3,4,5,6,7,8,9,5,8,6,9,7,6,9][idx];
     const scale=wide?.42:back?1.031:.966;
     const shift=wide?.043*idx:(idx%2)*.24+idx*.11;
     const A=start*scale+shift,B=end*scale+shift,lo=(row+.147)/n,hi=(row+.853)/n;
     const wash=blend(tin,0xffffff,wide?random(.82,.994):back?random(.87,1):random(.815,.99));
     g.q(ps(start,a,offset),ps(end,a,offset),ps(end,c,offset),ps(start,c,offset),wash,uv,[A,lo,B,lo,B,hi,A,hi]);
    }else if(side>0&&axis==='x'&&k<H.porch-.1){
     // У крыльца сохранилась окраска. Из образца берём ряд между швами,
     // границы досок и неглубокие пропилы остаются объёмными.
     const A=start*.891+.372*(idx%2),B=end*.891+.372*(idx%2);
     const [lo,hi]=wide?[.03,.98]:idx===0?[0,.996]:[[.05,.254],[.378,.623],[.755,.942]][idx%3];
     const wash=wide?tint(0xfef6ef,random(.938,1.025)):blend(tin,0xffffff,idx===0?.92:random(.79,.985));
     g.q(ps(start,a,offset),ps(end,a,offset),ps(end,c,offset),ps(start,c,offset),wash,wide?'facade':idx===0?'flaked':'ochre',[A,lo,B,lo,B,hi,A,hi]);
    }else g.q(ps(start,a,offset),ps(end,a,offset),ps(end,c,offset),ps(start,c,offset),tin,'plank',[start,idx*.155,end,idx*.155,end,idx*.155+dy,start,idx*.155+dy]);
    start=end;
   }
   g.q(ps(x1,y1,-.007*side),ps(x2,y1,-.007*side),ps(x2,a,offset),ps(x1,a,offset),tint(color,.55),'plain');
  }
  const pitch=wide?.378:.434;
  for(let x=l+pitch*(idx%2?.5:1);x<x2-.028;x+=pitch){
   if(x<x1+.019||x>r-.019)continue;
   const z=offset+side*.0024;
   g.q(ps(x-.0027,a,z),ps(x+.0026,a,z),ps(x+.0026,c,z),ps(x-.0027,c,z),tint(color,wide?.615:.77));
   g.q(ps(x+.0026,a,z),ps(x+.0044,a,z),ps(x+.0044,c,z),ps(x+.0026,c,z),tint(color,1.08));
  }
  // Local loss of paint on the west and north elevations.
  if(wear){
   const n=Math.ceil((x2-x1)*(wide?20:13));
   for(let i=0;i<n;i++){
    const x=random(x1,x2),y=random(y1+.008,y2-.008),w=Math.min(x2-x,random(.01,.23));
    if(w<.005)continue;
    const h=Math.max(.002,Math.min(y2-y,random(.001,.018)));
    const col=blend(baseColor,wide?0xcebd9d:0xa88357,random(.25,.84)),u=side*.0046;
    g.q(ps(x,y,offset+u),ps(x+.21*w,y+.57*h,offset+u),ps(x+w,y+.91*h,offset+u),ps(x+w*.65,y,offset+u),col,'plain');
   }
  }
 };
 splitWall(l,r,b,t,gaps,(a,c,y,h)=>{
  if(h<=y)return;
  strip(g,axis,k,(a+c)*.5,y,c-a,h-y,.115,0x68432b);
  const cuts=axis==='x'?[H.west,H.east]:[H.bath];
  let left=a;
  for(const end of [...cuts.filter(v=>v>a&&v<c),c]){
   const [ink,tex]=coat((left+end)/2);
   panel(g,axis,k-side*.062,left,y,end,h,ink,tex);
   left=end;
  }
  if(y<F+.05)strip(g,axis,k-side*.081,(a+c)/2,F,c-a,.077,.048,0x8a563a);
 });
 // Board laid flat along the change in lining. It ends at the door jamb.
 if(t>split)splitWall(l,r,split-.042,split,gaps,(a,c)=>{
  strip(g,axis,k+side*.091,(a+c)*.5,split-.032,c-a,.033,.107,0x9a856a);
  strip(g,axis,k+side*.102,(a+c)*.5,split-.006,c-a,.011,.09,0xc2a88b);
  strip(g,axis,k+side*.079,(a+c)*.5,split-.058,c-a,.021,.041,0x513725)
 });
 for(const band of [lower,upper])for(let i=0;i<band.length-1;i++){
  const y=band[i],end=band[i+1],wide=band===lower;
  if(y>=t||end<=b)continue;
  const holes=gaps.filter(([a,z,m,h])=>m<end&&h>y);
  // Horizontal cuts around each window end at the trim.
  let x=l;
  for(const [u,v,m,h]of holes.sort((A,B)=>A[0]-B[0])){
   if(u>x)skin(x,Math.min(u,r),y,end,i,wide);
   if(m>y)skin(Math.max(u,l),Math.min(v,r),y,m,i,wide);
   if(h<end)skin(Math.max(u,l),Math.min(v,r),h,end,i,wide);
   x=Math.max(x,v)
  }
  if(x<r)skin(x,r,y,end,i,wide);
 }
}
function wall(g,nav,axis,k,side,a,b,openings,coat,weather=false){
 const holes=openings.map(v=>v.slice(0,4));
 finishPanel(g,axis,k,side,a,b,.2,E,holes,coat,weather);
 splitWall(a,b,F+.161,F+.66,holes,(x,y)=>nav.wall(axis,k,x,y,.118,0));
 for(const [l,r,y,t,type] of openings){
  if(type==='skip'||type==='door')continue;
  if(type==='vent'){
   frame(g,axis,k,l,r,y,t,.014,.162,0x755135);
   frame(g,axis,k-.076,l,r,y,t,.018,.041,0x956439);
   const vp=plane(axis,k+.046);
   for(let i=1;i<17;i++){
    const x=l+i*(r-l)/17,h=y+i*(t-y)/17;
    g.pole(vp(x,y),vp(x,t),.0012,0x716f63,5);
    g.pole(vp(l,h),vp(r,h),.0009,0x727568,5)
   }
  }else windowFrame(g,axis,k,(l+r)*.5,y,r-l,t-y,side,type,type!=='bath')
 }
 for(const x of [a,b]){
  const at=x+(x===a?.012:-.012);
  strip(g,axis,k+side*.079,at,.2,.143,split-.2,.041,weather?0x86533c:0x783d29);
  strip(g,axis,k+side*.081,at,split,.144,E-split,.041,weather?0x986036:0xbe7d30);
  strip(g,axis,k+side*.104,at+(x===a?-.052:.052),split,.012,E-split,.008,0x78503a);
  for(let h of [.31,1.21,1.54,2.75])strip(g,axis,k+side*.106,at,h,.01,.01,.008,0x3b3427,'iron');
 }
}
function stilts(g){
 const {box,shadow}=g;
 for(const z of [-2.164,-.167,2.116,3.67]){
  const porch=z>H.end;
  for(const x of porch?[-3.63,H.west-.17]:[-3.62,H.west,H.east,3.61]){
   box(x,.016,z,.30,.041,.302,0x817569,'gravel');
   box(x,.052,z,.204,H.ground-.047,.213,0x494033,'iron');
   box(x,H.ground-.018,z,.26,.024,.248,0x443327,'iron');
   shadow(x,z,.73,.72,.026)
  }
  box(porch?H.porchCenter:0,H.ground,z,porch?H.porchWidth-.125:7.438,.201,.155,0x4a3827);
 }
 for(const x of [-3.644,H.west-.15,.05,H.east,3.636])box(x,.206,x< -1?.75:0,.152,.253,x< -1?5.961:4.46,0x513b2b);
 box(0,.424,0,7.453,.201,4.49,0x683f2a);
 box(H.porchCenter,.424,2.965,H.porchWidth-.126,.204,1.524,0x563725);
}
// Узкие дощечки с настоящим вырезом на нижнем конце, как на снимках 139 и 140.
function frieze(g,axis,k,a,b,y,h,n,col,sign=1){
 const p=plane(axis,k),w=(b-a)/n;
 for(let j=0;j<n;j++){
  const u=a+(j+.5)*w,wood=tint(col,g.rand(.943,1.053));
  strip(g,axis,k,u,y,w-.0017,h,.071,wood);
  const v=y-.039,R=Math.min(.051,w*.496);
  const P=(x,t,d=0)=>p(u+x*R,v+t*.043,sign*(d+.033));
  for(let s of [-1,1]){
   const outline=[[0,.27],[.29*s,0],[0,-.31]],rim=[[.30*s,.85],[.73*s,0],[0,-1.07]];
   for(let i=1;i<=2;i++){
    let l=outline[i-1],r=outline[i],c=rim[i],d=rim[i-1];
    g.q(P(...l),P(...r),P(...c),P(...d),wood,'plank');
    g.q(P(...l),P(...r),P(...r,-.022),P(...l,-.022),tint(wood,.53),'plank');
    g.q(P(...d),P(...c),P(...c,-.022),P(...d,-.022),tint(wood,.685),'plank')
   }
  }
  g.tri(P(-.315,.91),P(0,.26),P(.315,.91),wood,'plank');
 }
}
// Плоские стальные полосы с четырьмя завитками в узлах. Два тонких
// прутка горизонтальны, полоса посередине ромбов идёт вертикально.
function balconyGrille(g,k,left,right,low,top,under){
 const R=g.rand,W=(right-left)/5.61,Y=(top-low)/2.73,frame=0x8e6629;
 function flat(a,b,w,col,off=.0,depth=.006){
  const [ax,ay]=a,[bx,by]=b,q=w*.5/Math.max(1e-7,Math.hypot(bx-ax,by-ay)),dx=(by-ay)*q,dy=(ax-bx)*q;
  const pt=(x,y,s,z)=>[x+s*dx,y+s*dy,k+z+off];
  const p=(s,z=0)=>pt(ax,ay,s,z),r=(s,z=0)=>pt(bx,by,s,z);
  g.q(p(1),p(-1),r(-1),r(1),col,'painted');
  g.q(p(-1,-depth),p(1,-depth),r(1,-depth),r(-1,-depth),tint(col,.96),'painted');
  for(const s of [-1,1])g.q(p(s),r(s),r(s,-depth),p(s,-depth),tint(col,.72),'iron')
 }
 const bar=(a,b,w,col,off=0)=>{
  // Подрезка по наклонному углу над дверцей.
  for(const f of [pt=>pt[0]-left,pt=>pt[1]-low,pt=>under(pt[0])-pt[1]]){
   const aa=f(a),bb=f(b);
   if(aa<0&&bb<0)return;
   if(aa*bb<=0&&aa!==bb){
    const t=aa/(aa-bb),m=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    if(aa<0)a=m;else if(bb<0)b=m
   }
  }
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>.0001)flat(a,b,w,col,off);
 };
 flat([left,low],[right,low],.026,frame,0,.026);
 for(const x of [left,right])flat([x,low],[x,under(x)],.02,frame,0,.012);
 const golden=0xe9b845;
 for(let i=0;i<6;i++){
  const x=right-i*W;
  if(i)bar([x,low],[x,top],.016,tint(golden,R(.87,1.051)),.001);
  for(let j=-1;j<3;j++){
   const y=low+(.425+j)*Y;
   bar([x,y],[x-W,y+Y],.016,tint(golden,R(.94,1.031)),.004);
   bar([x,y+Y],[x-W,y],.016,tint(golden,R(.86,1.012)),.008);
   if(j<0)continue;
   for(const u of [-1,1])for(const v of [-1,1]){
    if((!i&&u>0)||(j===2&&v>0))continue;
    const radius=R(.038,.044),tone=tint(golden,R(.82,1.043));
    let last;
    for(let t=0;t<=19;t++){
     const f=t/19,theta=PI*1.68*f,rad=radius*(1-.438*f*f);
     const px=x+u*(radius-rad*Math.cos(theta)),py=y+v*(radius+.015+rad*Math.sin(theta));
     if(last)bar(last,[px,py],.009,t<3?0x986732:tone,.0085);
     last=[px,py]
    }
   }
   g.pole([x,y,k-.008],[x,y,k+.014],.011,0x835324,7)
  }
 }
 for(const j of [.922,1.922]){
  const y=low+j*Y;
  g.pole([left,y,k+.017],[right,y,k+.017],.0046,0x87582c,7)
 }
 for(let i=0;i<68;i++){
  const x=R(left+.01,right-.051),w=R(.002,.043),h=R(.001,.008);
  g.tri([x,low+.002,k+.002],[x+w,low+.002,k+.002],[x+w*.49,low+h,k+.002],tint(0x713817,R(.7,1.29)));
 }
}
const lining=(g,p,poly,a,step,col,d=.003)=>boards(g,p,poly,a,step,col,d,.089,0,'oiled');
function gables(g,nav){
 const t=4.901,h=U+.878,a=A.balLeft,b=A.right;
 const slope=x=>top-(top-2.999)*Math.abs(x)/H.half;
 const corner=a+.163,under=x=>t+Math.min(0,x-corner)*.948;
 for(const side of [-1,1]){
  const k=side*H.front,p=plane('x',k+side*.073);
  const left=side<0?a:I.upper[0],right=side<0?b:I.upper[1],bottom=side<0?U:I.upper[2],high=side<0?t:I.upper[3];
  const boardsOut=poly=>boards(g,p,poly,-.78,.094,side<0?0xffe8ac:0xe1c691,.0032,.053,side);
  boardsOut([[-H.half,E],[left,E],[left,slope(left)],[-H.half,2.999]]);
  boardsOut([[right,E],[H.half,E],[H.half,2.999],[right,slope(right)]]);
  boardsOut([[left,E],[right,E],[right,bottom],[left,bottom]]);
  boardsOut([...(side<0?[[left,under(left)],[corner,high]]:[[left,high]]),[right,high],[right,slope(right)],[0,top],[left,slope(left)]]);
  function fringe(l,r,y,n){
   const w=(r-l)/n;
   for(let j=0;j<n;j++){
    const x=l+w*j;
    const X=p(x,y+.002,side*.007),V=p(x+w/2,y-.061,side*.007),Q=p(x+w,y+.002,side*.007);
    g.tri(X,V,Q,tint(side<0?0xf3cf7c:0xd9ad67,g.rand(.911,1.033)),'plank');
    g.stick(X,V,.016,.007,0x775335);g.stick(V,Q,.016,.007,0x895f3b)
   }
  }
  fringe(-H.half,H.half,E,58);
  if(side<0)fringe(corner,b,t,16);
  for(const s of [-1,1]){
   g.stick(p(0,top-.006,.039*side),p(H.half*s,2.962,.039*side),.061,.128,0x7e5e41);
   g.stick(p(0,top-.048,.069*side),p(H.half*s,2.918,.069*side),.045,.054,0xdfb862);
  }
  if(side===1){
   const face=plane('x',A.front);
   // Room ends square at the partition. Only the opposite end abuts the slope.
   windowFrame(g,'x',k,(left+right)/2,bottom,right-left,high-bottom,1,'top',false);
   lining(g,face,[[A.roomSide,U],[left,U],[left,A.flat],[A.seam,A.flat],[A.roomSide,A.knee]],-.783,.104,0xc18451);
   lining(g,face,[[right,U],[b,U],[b,A.flat],[right,A.flat]],-.783,.104,0xc88a55);
   for(const [y,u]of [[U,bottom],[high,A.flat]])lining(g,face,[[left,y],[right,y],[right,u],[left,u]],-.783,.104,0xc38655);
   lining(g,face,[[b,U],[3.732,U],[3.732,soffit(3.732)],[-A.seam,A.flat],[b,A.flat]],.77,.096,0xb88952);
   // Короткая траверса с двумя белыми роликами справа от окна. № 99 и 105.
   g.stick(p(.852,3.43,.072),p(1.329,3.43,.072),.029,.038,0x64584b,'iron');
   for(const [i,x] of [.962,1.214].entries()){
    g.stick(p(x,3.405,.006),p(x,3.424,.077),.014,.026,0x544a40,'iron');
    g.pole(p(x,3.431,.072),p(x,3.544,.072),.0068,0x534339,8);
    g.cyl(x,3.495,k+.145,.025,.025,0xdfd6b8,12,.016,'painted');
    g.cyl(x,3.52,k+.145,.017,.019,0xaca18b,12,.018,'painted');
    g.cyl(x,3.539,k+.145,.024,.011,0xfaf2d9,12,.018,'painted');
    g.line([p(1.088,3.43,.077),p(x,3.48,.077),p(x,3.531,.097),p(x,3.525,.052),p(x,3.454,.051),p(1.078+i*.029,3.212,.018),p(1.121+i*.012,3.056,.018),p(1.084+i*.011,2.811,.014)],.0057,0x544945,6);
   }
  }
 }
 // Ограждение в фасадной плоскости. За ним до рамы балконной двери один метр.
 const k=-2.306,Z=A.back-.048,lo=D.low;
 for(let i=0;i<9;i++)g.box((a+b)/2,U-.016,k+.055+i*.105,b-a-.063,.019,.103,0xbb9864,'plank');
 g.box((a+b)/2,U+.003,-1.89,2.293,.008,.548,0xb09672,'rugentry');
 const joist=(b-corner)/25;
 for(let i=0;i<25;i++){
  const x=corner+(i+.5)*joist;
  g.box(x,t-.011,(k+Z)/2,joist-.0026,.054,Z-k+.012,tint(0xe0ad54,g.rand(.923,1.068)),'plank');
  for(const z of [k+.186,Z-.144])g.cyl(x,t-.014,z,.004,.005,0x6c4b32,6);
 }
 g.box((corner+b)/2,t+.019,(k+Z)/2,b-corner,.035,Z-k,0x71492b,'plank');
 g.stick([a,under(a)+.018,-1.843],[corner,t+.015,-1.843],.957,.047,0xd7a652,'plank');
 g.box((a+b)/2+.033,t-.109,k+.105,2.321,.122,.107,0xc7903f,'plank');
 for(const x of [a,b]){
  const p=plane('z',x),mid=(k+Z)*.5;
  for(let s of [-1,1]){
   const z=s<0?k:Z;
   splitWall(Math.min(z,mid),Math.max(z,mid),U,under(x),x===a?[lo]:[],(l,r,v,h)=>{
    if(h>v&&!(x===a&&v>=lo[3]-.001))boards(g,p,[[l,v],[r,v],[r,h],[l,h]],s*.793,.092,0xd7a344,.004)
   })
  }
  if(x===a){
   const step=(under(a)-lo[3])/3;
   for(let i=0;i<3;i++)
    g.box(a+.025,lo[3]+i*step,(k+Z)/2,.061,step-.003,Z-k-.027,tint(0xdba345,g.rand(.944,1.053)),'plank');
   g.box(a+.016,U+.007,(lo[0]+lo[1])/2,.086,.031,lo[1]-lo[0],0x753f27,'plank')
  }
  g.box(x,U,k,.091,under(x)-U,.093,0xb57b2d,'plank');
  g.box(x,U,Z,.076,under(x)-U,.069,0xd29b48,'plank');
 }
 piercedRail(g,'x',k,a+.016,b-.016,17,true);
 strip(g,'x',k-.016,(a+b)/2,h-.032,b-a+.111,.043,.146,0xece2c4);
 const grille=(x,y)=>[x,h+(y-h)*(under(x)-h)/(t-h),k];
 g.line([grille(a,t),grille(a,h),grille(b,h),grille(b,t),grille(corner,t),grille(a,t)],.014,0xbc8723,6,'iron');
 balconyGrille(g,k,a,b,h,t,under);
 const gaps=[D.balcony,I.balcony];
 insideWall(g,nav,'x',A.back,a,b,U,t,gaps,[0xcc8f36,'plank'],null,.091);
 boards(g,plane('x',A.back-.049),[[a,U],[I.balcony[0],U],[I.balcony[0],t],[a,under(a)]],.761,.103,0xcc9846);
 const [l,r,v,y]=I.balcony;
 windowFrame(g,'x',A.back,(l+r)/2,v,r-l,y-v,-1,'balcony',false);
 nav.wall('x',k,a,b,.067,1,.117);nav.wall('z',b,k,A.back,.10,1);
 nav.wall('z',a,k,lo[0],.10,1,.095);nav.wall('z',a,lo[1],A.back,.10,1,.095);
}
function roof(g){
 const grey=0xbabec6,pr=0x79543c,span=2*H.gable;
 for(const s of [-1,1]){
  const x=H.over*s,ridge=[0,H.ridge,-H.gable],foot=[x,H.eave,-H.gable],over=[0,0,span];
  corrugated(g,ridge,foot,over,37,.0238,grey,{rows:4,mat:'slate',nails:false});
  const lift=[0,-.05,0],a=add(ridge,lift),b=add(foot,lift);
  g.q(a,b,add(b,over),add(a,over),0x634932,'plank');
  for(const z of [-2.707,2.707]){
   g.stick([0,H.ridge-.049,z],[x,2.72,z],.114,.127,pr);
   g.stick([0,H.ridge-.064,z+.061*Math.sign(z)],[x,2.711,z+.061*Math.sign(z)],.042,.077,0xb28355);
  }
  g.box(s*4.147,2.665,0,.097,.139,span,0x684634);
  for(let z=-2.558;z<2.7;z+=.585)g.stick([s*3.746,3.034,z],[s*4.187,2.685,z],.066,.089,0x86623f);
  if(s>0){
   const u=4.237,getY=z=>2.751-.016*(z+2.731);
   halfPipe(g,[u,getY(-2.731),-2.731],[u,getY(2.273),2.273],.074);
   halfPipe(g,[u,2.704,2.742],[u,getY(2.273),2.273],.074);
   for(let z=-2.53;z<2.71;z+=.739){
    const y=getY(z);
    g.stick([3.776,2.71,z],[u,y-.08,z],.034,.018,0x66594a,'iron');
    for(let i=0;i<10;i++){
     const p=j=>[u+.078*Math.cos(j*PI/10),y-.078*Math.sin(j*PI/10),z];
     g.stick(p(i),p(i+1),.033,.006,0x8d8a80,'iron')
    }
   }
   for(let z of [-.71,1.47])halfPipe(g,[u,getY(z)+.003,z-.051],[u,getY(z)-.003,z+.049],.079);
  }else{
   const p=(u,t)=>[-4.226+u,2.487+.226*t+Math.abs(u),-2.671+6.954*t];
   for(const d of [-.114,.114]){
    g.q(p(0,0),p(0,1),p(d,1),p(d,0),0x806644,'plank');
    g.stick(p(d,0),p(d,1),.023,.028,0x9a7850)
   }
   g.stick(p(0,0),p(0,1),.033,.035,0x533c25);
   for(let t=.035;t<1;t+=.126)g.stick([-3.792,p(0,t)[1]+.04,p(0,t)[2]],add(p(0,t),[-.09,-.022,0]),.045,.03,0x6e5743);
   const end=p(0,0);
   for(const u of [-.098,.098]){
    g.q(add(end,[u,Math.abs(u),0]),end,[-4.045,2.338,-3.038],[-4.045+u,2.439,-3.038],0x927353,'plank');
   }
  }
 }
 g.pole([0,H.ridge+.019,-2.797],[0,H.ridge+.019,2.793],.084,0x756a60,10,.086,'iron');
 // Скат над выступом веранды заходит под большую крышу.
 const px=H.porchCenter,py=H.porchRidge;
 for(const s of [-1,1]){
  const x=px+s*(H.porchWidth/2+.397),T=[px,py,1.821],B=[x,H.eave-.016,1.821],run=[0,0,2.483];
  corrugated(g,T,B,run,17,.0238,0xabaeb8,{rows:2,mat:'slate',nails:false});
  g.q(add(T,[0,-.05,0]),add(B,[0,-.05,0]),add(B,[0,-.05,2.45]),add(T,[0,-.05,2.45]),0x89623a,'plank');
  g.stick([px,py-.028,4.254],[x,2.698,4.254],.113,.128,0x684132);
  g.box(x,2.661,3.054,.092,.116,2.427,0x694133);
  if(s>0){
   halfPipe(g,[x+.026,2.719,2.338],[x+.026,2.665,4.061],.05);
   for(let j=0;j<3;j++)g.stick([x-.051,2.677,2.422+j*.677],[x+.061,2.65-j*.024,2.422+j*.677],.016,.014,0x786e60,'iron')
  }
  const edge=s<0?-H.half:H.west;
  boards(g,plane('x',H.porch),[[px,E],[edge,E],[edge,3.016],[px,py-.051]],-s*.73,.099,0xde9b36);
  g.q([edge,E,2.312],[edge,3.048,2.312],[edge,3.048,3.816],[edge,E,3.816],0xb68133,'plank')
 }
 g.pole([px,py+.028,1.804],[px,py+.028,4.314],.058,0x655c57);
 // Два разных выхода из кладовок. Оси продолжают печи внизу.
 for(const [P,height,R] of [[flue,5.673,.058],[H.bathPipe,5.89,.088]]){
  let {x,z}=P;
  const surf=roofAt(x);
  const rise=P.rise??0;
   g.cyl(x,U+rise-.016,z,R,height-U-rise, x>0?0xf1dfd6:0x534035,23,R,x>0?'oldPipe':'iron');
  g.stick([x-.19,roofAt(x-.19)+.012,z],[x+.19,roofAt(x+.19)+.012,z],.394,.048,0x63574b,'iron');
  g.cyl(x,surf-.043,z,R*1.237,.165,0x544537,17,R*1.106,'iron');
  g.cyl(x,height-.113,z,R*1.116,.058,0x3c302a);
  g.cyl(x,height-.02,z,R*1.79,.046,0x584638,18,.016,'iron')
 }
 halfPipe(g,[4.237,2.558,2.273],[5.949,2.363,2.025],.081);
 g.stick([3.78,2.391,2.33],[4.346,2.396,2.245],.045,.033,0x595750,'iron');
}
function halfPipe(g,A,B,r){
 const u=sub(B,A),k=Math.hypot(u[0],u[2]),v=[-u[2]/k,0,u[0]/k];
 function offset(pt,t,R){return add(add(pt,mul(v,R*Math.cos(t))),[0,-R*Math.sin(t),0])}
 for(let i=0;i<16;i++){
  const t=i*PI/16,w=(i+1)*PI/16;
  for(let d of [r,r-.005])g.q(offset(A,t,d),offset(A,w,d),offset(B,w,d),offset(B,t,d),d===r?0x8e9daa:0x68727b,'painted');
  g.q(offset(B,t,r),offset(B,w,r),offset(B,w,r-.006),offset(B,t,r-.006),0x7b8280)
 }
 for(const t of [0,PI])g.pole(offset(A,t,r),offset(B,t,r),.004,0xc0c4bd,5)
}
// На снимке 164 девять пар острых ромбов. Между ними просверлены
// маленький ромб и два треугольника. На крыльце рисунок повторяется.
function piercedRail(g,axis,k,l,r,n,balcony=false){
 const p=plane(axis,k),span=(r-l)/n,R=g.rand,out=balcony?-1:1;
 const bottom=balcony?U:F,h=balcony?.847:.835,cap=0x7b6142,d=.013;
 for(let i=0;i<n;i++){
  const mid=l+span*(i+.5),a=mid-span*.497,b=mid+span*.497;
  const y=bottom+R(.006,.012),top=bottom+h,paired=balcony?i%2===0:i%2===1;
  const board=[[a,y],[a,top],[b,top],[b,y]],holes=[];
  function notch(t,w,m,triangle=false){
   const u=mid+R(-.002,.002),v=bottom+t;
   holes.push(triangle?[[u-w,v-m],[u+w,v-m],[u,v+m]]:[[u,v-m],[u+w,v],[u,v+m],[u-w,v]])
  }
  if(paired){
   notch(.086,.029,.061);notch(.296,.047,.098);notch(.498,.048,.098);
  }else{
   notch(.154,.04,.056,true);notch(.343,.043,.066,true);notch(.671,.034,.069)
  }
  const shape=[board,...holes].map(ring=>ring.map(([u,v])=>new Vector2(u,v)));
  const ids=ShapeUtils.triangulateShape(shape[0],shape.slice(1)),points=shape.flat();
  const tone=tint(balcony?0xfff1d1:0xedb645,R(.939,1.047));
  for(const face of [-d,d])for(const tri of ids){
   const pts=tri.map(j=>points[j]);
   const c=balcony&&face>0?0xd29e46:tone;
   g.tri(...pts.map(q=>p(q.x,q.y,face)),c,'plank',pts.flatMap(q=>[q.y+i*.92,q.x*2]))
  }
  for(const ring of [board,...holes])for(let j=0;j<ring.length;j++){
   const A=ring[j],B=ring[(j+1)%ring.length];
   g.q(p(...A,-d),p(...A,d),p(...B,d),p(...B,-d),tint(0x88562f,R(.76,1.09)),'plank');
  }
  if(paired)for(const u of [mid-.039,mid+.039]){
   g.pole(p(u,bottom+.395,out*d),p(u,bottom+.395,out*.018),.01,0x64412a,9);
   g.pole(p(u,bottom+.395,out*.018),p(u,bottom+.395,out*.022),.005,0x876045,6);
  }
  for(const v of [y+.045,top-.017])for(const u of [a+.012,b-.015])
   g.pole(p(u,v,out*.012),p(u,v,out*.016),.0044,0x654633,7);
  // Пропилы приходятся на стык штакетин.
  const voids=[y,...holes.flatMap(q=>[Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[1]))]),top];
  for(let t=0;t<voids.length;t+=2)
   g.stick(p(mid,voids[t],out*.0135),p(mid,voids[t+1],out*.0135),.0014,.0022,tint(tone,.56),'plain');
  const lost=balcony&&(i===4||i===6||i===1);
  for(let j=0;j<(lost?107:52);j++){
   const upper=j%2===0,u=R(a+.006,b-.006),edge=upper?top:y;
   const v=edge+(upper?-1:1)*R(.002,lost?.143:.048);
   if(Math.abs(u-mid)<.035&&v<y+.16)continue;
   const w=R(.001,lost?.013:.007),dh=R(.002,lost?.084:.021)*(upper?-1:1),off=out*.0139;
   g.q(p(u-w,v,off),p(u+w,v+.001,off),p(u+w*.63,v+dh,off),p(u-.002,v+dh*1.4,off),j%3===1?0x99764f:0xc4b799,'painted')
  }
 }
 const edge=k-out*.024;
 for(const u of [l+.019,r-.019])strip(g,axis,edge,u,bottom,.036,h+.002,.029,cap);
 strip(g,axis,edge,(l+r)/2,bottom+h,r-l+.043,.029,.091,cap);
 strip(g,axis,edge,(l+r)/2,bottom+h+.029,r-l+.046,.009,.096,0x80745d,'iron');
 strip(g,axis,edge,(l+r)/2,bottom+.009,r-l,.024,.057,0x78603e);
}
function porch(g,nav,moving){
 const face=H.porch,k=H.west-.07,p=plane('x',face+.005);
 for(const s of [-1,1]){
  const a=H.porchCenter,b=s<0?-H.half:H.west;
  splitWall(Math.min(a,b),Math.max(a,b),split,E,W.veranda,(l,r,v,t)=>{
   if(v<t)boards(g,p,[[l,v],[r,v],[r,t],[l,t]],-s*.727,.093,0xe8a035,.004);
  })
 }
 splitWall(H.end,H.porch,split,E,W.door,(a,b,c,d)=>{
  if(c<d)boards(g,plane('z',H.west+.005),[[a,c],[b,c],[b,d],[a,d]],.75,.092,0xe2a33b,.004)
 });
 const e=H.entry,base=H.west,edge=base+e.deck,mid=(e.low+e.split)/2,run=e.tread;
 const R=g.rand,rise=(F-e.base)/3,center=(e.rim+H.end)/2,breadth=e.rim+.023-H.end;
 // Низ площадки, выцветшая краска на подступенке, светлые доски настила.
 g.box(base+e.deck*.48,.086,center,e.deck*.963,F-.146,breadth-.043,0x403029,'plank');
 for(let j=0;j<4;j++){
  const y=.087+j*.131,c=[0x663e2d,0x895643,0xbfb6a7,0xbab2a6][j];
  const a=H.end+.031,b=e.rim+.016;
  strip(g,'z',edge-.017,(a+b)/2,y,b-a,.127,.033,j<2?c:0xffffff,j<2?'plank':'porchwood');
  strip(g,'x',b-.017,(base+edge)/2,y,e.deck-.006,.127,.034,tint(c,.918));
  for(const u of [a+.047,mid,e.split+.018,b-.06])
   g.pole([edge-.006,y+.086,u],[edge+.003,y+.086,u],.005,0x493932,7);
 }
 for(let j=0;j<9;j++){
  const u=H.end+(j+.5)*breadth/9;
  g.box(base+e.deck*.502,F-.063,u,e.deck+R(.016,.024),.062,breadth/9-.003,tint(0xbbafa0,R(.87,1.07)),'plank');
  for(const xx of [base+.064,edge-.038])g.cyl(xx,F-.002,u,.005,.002,0x594737,7);
  const end=edge+.016;
  for(let i=0;i<8;i++){
   const w=R(.002,.033),v=u+R(-.054,.053),y=F-R(.002,.05);
   g.tri([end,y,v-w],[end,y+.002,v+w],[end,y-R(.003,.011),v],i%2?0xd4c8ab:0x786753,'painted')
  }
 }
 // Приставные ступени стоят у стены. Сквозь узкие зазоры видны боковые тетивы.
 for(let i=0;i<2;i++){
  const tip=edge+(2-i)*run,x=tip-run/2,h=F-(2-i)*rise;
  for(const u of [e.low+.028,e.split-.028])
   g.box(x,e.base-.012,u,run+.002,h-e.base-.028,.055,i?0x564032:0x433023,'plank');
  g.box(tip-.06,h-rise+.004,mid,.034,rise-.013,e.split-e.low-.119,i?0xc7bba8:0xad9d8e,'porchwood');
  for(let j=0;j<2;j++)g.box(x+.006+(j-.5)*run/2,h-.045,mid,run/2-.002,.045,e.split-e.low+.025,j?0xf8efdf:0xf3e9da,'porchwood');
  for(const u of [e.low+.029,e.split-.023])for(const xx of [tip-.026,tip-.179])
   g.cyl(xx,h-.001,u,.005,.003,0x514035,7);
  for(let j=0;j<26;j++){
   const w=R(.002,.039),v=R(e.low+.035,e.split-.035),y=h-R(.002,.036);
   g.tri([tip+.0065,y,v-w],[tip+.0065,y+.002,v+w],[tip+.0065,y-R(.003,.008),v],j%2?0x765441:0xdbccb5,'painted')
  }
 }
 piercedRail(g,'x',e.rim,base+.023,edge,4);
 piercedRail(g,'z',edge,e.split+.036,e.rim+.012,2);
 nav.wall('x',e.rim,base,edge,.084);nav.wall('z',edge,e.split+.036,e.rim,.074);
 const [l,r,b,t]=D.outside;
 frame(g,'z',k,l-.026,r+.026,F,t,.051,.171,0x6f4028,false);
 hingeDoor(g,moving,nav,{axis:'z',k:k+.071,hinge:r-.006,dir:-1,open:1,w:r-l-.014,h:t-b-.015,y:b,paint:0x7f5345,inner:0xf3eee2,kind:'iron',name:'С крыльца на веранду'});
 for(let j=0;j<3;j++)for(let i=0;i<2;i++){
  const u=e.split+.128+j*.244,x=edge+.19+i*.256;
  g.box(x,.018,u,.25,R(.028,.033),.238,tint(0xc4b7a1,R(.86,1.02)),'painted',R(-.014,.014));
  if(!i)for(let a=0;a<6;a++){
   const xx=x+R(-.123,.12);
   g.tri([xx,.022,u+.115],[xx+.013,.025,u+.123],[xx+R(-.026,.026),R(.049,.109),u+.123],0x47582a);
  }
 }
 g.box(edge+.698,.026,3.486,.247,.027,.758,0x7d7066,'plank',-.019);
 g.shadow(base+.52,3.33,2.29,1.973,.057);
 const x=3.518,Z=H.end+.031;
 g.box(x,2.609,Z-.008,.19,.136,.014,0x68563c,'iron');
 g.q([x-.091,2.612,Z],[x+.091,2.612,Z],[x+.091,2.74,Z],[x-.091,2.74,Z],0xffffff,'number',[0,0,1,0,1,1,0,1]);
}
// Парная укладка коротких планок. Каждая заканчивается в боковой грани соседней.
function herringbone(g,p,w,h,step,color,N=5){
 const d=step*Math.SQRT1_2,m=Math.ceil((w+h)/d)+N;
 function clip(poly,axis,limit,s){
  let out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],c=(a[axis]-limit)*s,t=(b[axis]-limit)*s;
   if(c>=0)out.push(a);
   if(c*t<0)out.push(a.map((v,j)=>v+(b[j]-v)*c/(c-t)))
  }
  return out
 }
 for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i+=1)for(let s of [0,1]){
  if((s?j-i-1:i-j)%(N*2))continue;
  const a=s?1:N,b=s?N:1;
  if((i+j)*d>w||(i+j+N+1)*d<0||(j-i-a)*d>h||(j-i+b)*d<0)continue;
  let q=[[i,j],[i+a,j],[i+a,j+b],[i,j+b]].map(([x,y])=>[(x+y)*d,(y-x)*d]);
  for(const [axis,l,r]of [[0,0,1],[0,w,-1],[1,0,1],[1,h,-1]])q=clip(q,axis,l,r);
  if(q.length<3)continue;
  const c=tint(color,g.rand(.883,1.092)),u=g.rand(.01,5);
  for(let k=2;k<q.length;k++){
   const v=[q[0],q[k-1],q[k]];
   g.tri(...v.map(x=>p(...x)),c,'oiled',v.flatMap(([x,y])=>s?[u+(x+y)*.707,(x-y)*.707]:[u+(x-y)*.707,(x+y)*.707]));
  }
  for(let k=0;k<q.length;k++){
   const x=q[k],y=q[(k+1)%q.length];
   if(x[0]-y[0]>.001)g.stick(p(...x),p(...y),.0027,.0022,tint(c,.52),'plain')
  }
 }
}
function floors(g,nav){
 const opening=[[L.head,H.wall,M.edge,H.front]];
 function painted(a,b,c,d,y){
  for(let x=a;x<b-.001;x+=1.215)for(let z=c;z<d-.001;z+=2.436){
   const u=Math.min(b,x+1.215),v=Math.min(d,z+2.436);
   g.box((x+u)/2,y-.026,(z+v)/2,u-x-.0015,.026,v-z-.0015,tint(0x9d5537,g.rand(.973,1.026)),'floorpaint')
  }
 }
 const {wall:w,front:z,ceiling:h,west:a,east:b}=H;
 painted(-w,w,-z,z,F);painted(-w,a-.052,z,H.porch-.07,F);
 splitWall(-w,w,-z,z,opening,(l,r,c,d)=>{
  if(d-c<.001)return;
  g.box((l+r)*.5,h+.006,(d+c)/2,r-l,U-h-.028,d-c,0x764521,'plank');
  painted(l,r,c,d,U)
 });
 for(const [l,r,c,d]of [[-w,a,-z,H.bath],[-w,a,H.bath,H.porch-.065],[a,b,-z,z],[b,w,-z,M.edge],[b,L.head,M.edge,z]]){
  if(l===-w&&d===H.bath){
   boards(g,(x,z)=>[x,h,z],[[l,c],[r,c],[r,d],[l,d]],0,.16,0x845e3f);continue
  }
  herringbone(g,(u,v)=>[l+v,h,c+u],d-c,r-l,.091,0xcb914e);
  const n=Math.max(1,Math.round((r-l)/.894));
  for(let j=1;j<n;j++)g.box(l+(r-l)*j/n,h-.059,(c+d)/2,.154,.065,d-c,0x975f36,'plank')
 }
}
function attic(g,nav,moving){
 const {box,stick}=g,{left:a,right:b,front:end,back,knee,flat,seam}=A;
 const start=back+.041,len=end-start;
 littleStore(g,nav,moving);
 const p=plane('z',A.roomSide);
 // За наклонной обшивкой сразу стропила и кровля. У наклона нет независимого угла.
 // За левой щекой балкона комната доходит до той же линии ската.
 const B=A.balLeft;
 const backpanel=[[a,U],[B,U],[B,soffit(B)],[a,soffit(a)]];
 lining(g,plane('x',back-.045),backpanel,.78,.112,0x84603f);
 lining(g,plane('z',a-.048),[[back,U],[end,U],[end,soffit(a-.048)],[back,soffit(a-.048)]],0,.148,0x70543a);
 nav.wall('x',back,a,B,.091,1,.087);
 lining(g,p,[[start,U],[end,U],[end,knee],[start,knee]],-.779,.099,0xcb9158,.0034);
 const slopeLen=Math.hypot(seam-A.roomSide,flat-knee);
 herringbone(g,(u,v)=>{
  const x=A.roomSide+v/slopeLen*(seam-A.roomSide);
  return [x,soffit(x),start+u]
 },len,slopeLen,.092,0xeec589,4);
 herringbone(g,(u,v)=>[seam+v,flat,start+u],len,b-seam,.093,0xe3bf82,5);
 stick([seam,flat-.012,start],[seam,flat-.012,end],.045,.027,0xd0a46b);
 frieze(g,'z',a+.113,start,end,knee-.179,.186,36,0xe0b77e);
 frieze(g,'x',end-.274,seam+.008,b-.042,flat-.189,.191,26,0xb08253,-1);
 // Цельная перегородка со шкафом несёт прямую кромку потолка.
 for(let s of [-1,1]){
  box(s<0?a+.056:b-.074,U,(start+end)/2,.034,.057,len,0xd4a974,'plank');
  for(let z of [start+.025,end-.022])box(s<0?a+.067:b-.057,U,z,.041,s<0?knee-U:flat-U,.044,0x9c6e3f,'plank')
 }
 for(let z of [start+.021,end-.012])stick([a+.057,knee-.011,z],[seam,flat-.021,z],.045,.056,0xc49357);
 // Полная торцевая стена с окном и открывающейся дверью на балкон.
 splitWall(a,b,U,flat,[D.balcony,I.balcony],(l,r,c,d)=>{
  const height=x=>Math.min(d,soffit(Math.min(seam,x)));
  let poly=[[l,c],[r,c],[r,height(r)]];
  if(l<seam&&r>seam)poly.push([seam,height(seam)]);
  poly.push([l,height(l)]);
  if(height(l)<c||height(r)<c)return;
  lining(g,plane('x',start+.012),poly,.78,.098,0xc78d54,.004)
 });
 const [l,r,v,t]=D.balcony;
 frame(g,'x',start+.032,l-.032,r+.032,v,t,.062,.051,0xf3e6d2,false,'painted');
 hingeDoor(g,moving,nav,{axis:'x',k:start+.036,hinge:r-.005,dir:-1,open:1,w:r-l-.013,h:t-v-.014,y:v,paint:0xf6f1e2,inner:0xe8e1d2,name:'Балкон',kind:'glazed'});
 nav.wall('z',a,start,end,.105,1);
 nav.wall('x',end,-H.wall,H.wall,.113,1);
 nav.wall('x',-H.front,b,H.wall,.125,1);
 landing(g,nav,moving)
}
// На № 129 ромбы составлены из парных вырезов на кромках вертикальных досок.
// Их вершины лежат на отвесе, наклон марша задаёт только концы каждой доски.
function flightRail(g,start,end,h){
 const [x,y,z]=start,span=x-end[0],slope=(end[1]-y)/span;
 const count=8,w=span/count,thick=.023;
 const profile=[[0,0],[.063,0],[.132,.198],[.199,0],[.234,0],
  [.376,.301],[.449,0],[.463,0],[.536,.30],[.677,0],
  [.749,0],[.821,.212],[.893,0],[1,0]];
 function edge(u,side){
  const a=y+u*slope;
  return (side===0?[[0,0],[1,0]]:profile).map(([v,t])=>new Vector2(u+side*t*w,a+v*h))
 }
 for(let i=0;i<=count;i++){
  const a=i===0?0:w*(i-.5),b=i===count?span:w*(i+.5),off=g.rand(-.0008,.0008);
  const contour=edge(a,i===0?0:1).concat(edge(b,i===count?0:-1).reverse());
  const color=tint(0xde9e5f,g.rand(.91,1.068)),p=(v,side)=>[x-v.x,v.y,z+off+thick*side*.5];
  const seed=g.rand(0,3),wood=v=>[v.y+seed,v.x-a+seed];
  for(let t of ShapeUtils.triangulateShape(contour,[])){
   const [u,v,r]=t.map(k=>contour[k]);
   for(let s of [-1,1])g.tri(p(u,s),p(v,s),p(r,s),color,'oiled',[...wood(u),...wood(v),...wood(r)])
  }
  for(let j=0;j<contour.length;j++){
   const u=contour[j],v=contour[(j+1)%contour.length];
   g.q(p(u,-1),p(u,1),p(v,1),p(v,-1),tint(color,.614),'plank');
   if(Math.abs(u.x-v.x)<1e-5&&i<count&&u.x===b)g.stick(p(u,-1),p(v,-1),.002,.003,0x875530)
  }
 }
 for(let v of [0,h])g.stick([x,y+v,z],[end[0],end[1]+v,z],.076,.055,0xa0653c)
}
// За дверью под лестницей остаётся вся ширина от перегородки до нижней
// ступени. По углу верхней площадки проходит только шов в обшивке.
function pantry(g,nav,moving){
 const {front:k,clipW,clipH}=H.pantry,[l,r,b,t]=D.pantry,a=H.east+.05,
       top=H.ceiling,depth=.067,j=L.head,f=L.foot,p=plane('x',k),wall=0xfff9f0;
 const high=x=>Math.min(top,F+(U-F-.048)*(f-x)/(f-j));
 const edge=f-(f-j)*(top-F)/(U-F-.048);
 const panelShape=(geo,pts,Z,face,back,origin=0)=>{
  const shape=pts.map(q=>new Vector2(...q)),tris=ShapeUtils.triangulateShape(shape,[]);
  for(const [offset,material,color]of [[0,'wallcream',face],[back,'boardfibre',0xb09c81]]){
   for(const ids of tris){
    const polygon=ids.map(i=>pts[i]);
    geo.tri(...polygon.map(([x,y])=>[x-origin,y,Z+offset]),color,material,polygon.flatMap(([x,y])=>[x,y]))
   }
  }
  for(let n=0;n<pts.length;n++){
   const [x,y]=pts[n],[u,v]=pts[(n+1)%pts.length];
   geo.q([x-origin,y,Z],[u-origin,v,Z],[u-origin,v,Z+back],[x-origin,y,Z+back],0x926749,'plank')
  }
 };
 panelShape(g,[[H.east,F],[l,F],[l,top],[H.east,top]],k,wall,depth);
 panelShape(g,[[l,F],[r,F],[r,b],[l,b]],k,wall,depth);
 panelShape(g,[[l,t],[r-clipW,t],[r,t-clipH],[r,high(r)],[l,top]],k,wall,depth);
 panelShape(g,[[r,F],[f,F],[edge,top],[r,high(r)]],k,wall,depth);
 g.tri(p(j,top),p(edge,top),p(j,U-.046),wall,'wallcream',[j,top,edge,top,j,U-.046]);
 // Дверь вровень со стеной, верхний левый угол срезан по косоуру.
 const pivot=new Group(),gap=.004,blade=forms(pivot,g.materials,191);
 pivot.name='Кладовка под лестницей';pivot.position.set(l,0,k-.004);g.target.add(pivot);
 const contour=[[l+gap,b+gap],[r-gap,b+gap],[r-gap,t-clipH-gap],[r-clipW-gap,t-gap],[l+gap,t-gap]];
 panelShape(blade,contour,0,0xfffbf4,.036,l);
 for(let i=0;i<5;i++){
  const [x,y]=contour[i],[u,v]=contour[(i+1)%5];
  blade.stick([x-l,y,-.001],[u-l,v,-.001],.003,.0035,0x835f43,'plain')
 }
 for(const y of [.876,2.293]){
  g.box(l-.015,y,k-.009,.031,.053,.009,0x88785a,'iron');
  g.cyl(l,y-.014,k-.016,.0063,.081,0x755739,9);
  blade.box(.016,y,-.007,.03,.056,.007,0x897861,'iron')
 }
 const u=r-l-.048,Y=1.451;
 blade.pole([u,Y,0],[u,Y,-.047],.014,0x453f32,13);
 blade.loop(u,Y,-.046,.013,.003,0x685749,'x',13);
 const hook=f-(1.626-F)*(f-j)/(U-F-.048);
 g.pole([hook,1.626,k-.004],[hook,1.626,k-.047],.011,0x584632,9);
 g.line([[hook,1.626,k-.047],[hook-.009,1.56,k-.062],[hook-.039,.864,k-.056],[hook+.017,.819,k-.071]],.0046,0x59452c,6);
 blade.box(u-.027,t-.025,-.005,.073,.016,.011,0x584536,'iron');
 blade.line([[u-.012,t-.013,-.018],[u-.012,t-.071,-.022],[u+.003,t-.094,-.02]],.004,0x564635,8);
 for(const v of [.022,(r-l)/2,r-l-.021])blade.box(v,b+.006,.036,.006,t-b-(v>r-l-.04?.07:.024),.004,0x634833);
 blade.flush('Дверь с косым углом');
 moving.push({pivot,angle:PI*.495,amount:0,k,axis:'x',y:F,center:(l+r)*.5,name:pivot.name,near:.804});
 nav.wall('x',k+.027,a,l,.063,0,.097);
 nav.wall('x',k+.027,r,f,.063,0,.072);
 // Узкие листы термоплиты, как в бане. 
 const T=H.stop-.012;
 for(let i=0;i<7;i++){
  const q=a+i*(f-a)/7,Q=q+(f-a)/7,y=high(q),v=high(Q),tinting=tint(0xcdb191,g.rand(.79,1.028));
  g.q([q,F,T],[Q,F,T],[Q,v,T],[q,y,T],tinting,'boardfibre',[q,F,Q,F,Q,v,q,y]);
  g.box(q,F,T-.002,.004,y-F,.004,0x4a3323);
  for(let h=F+.117;h<y;h+=.24)g.pole([q+.01,h,T],[q+.01,h,T-.005],.004,0x563829,6)
 }
 for(let i=0;i<2;i++)g.box(a+.006,F,k+.214+i*.285,.009,top-F,.281,0xa8937d,'boardfibre');
 g.stick([j,high(j)-.018,k+.088],[f-.024,F+.027,k+.088],.039,.041,0x59412b);
 g.q([edge,top,k+.063],[edge,top,T],[f,F,T],[f,F,k+.063],0xa68c71,'boardfibre',[0,0,.6,0,.6,2.37,0,2.37]);
 g.box((edge+a)/2,top-.017,(T+k)/2,edge-a,.017,T-k,0xb9a285,'boardfibre');
 meterAndBoxes(g,nav,T,a);
}
// Положение счётчика известно по памяти. Корпус, колодка и мелочи
// под маршем восстановлены ориентировочно.
function meterAndBoxes(g,nav,T,a){
 const {box,pole,cyl,line,loop,shadow,rand}=g,x=a+.48,y=2.025,z=T-.102;
 box(x,y-.244,T-.012,.383,.478,.026,0x5c503b,'plank');
 box(x,y-.224,T-.031,.355,.444,.023,0x66635b,'iron');
 for(const s of [-1,1])for(const f of [-1,1])pole([x+s*.164,y+f*.202,T-.043],[x+s*.164,y+f*.202,T-.051],.006,0x433833,7);
 line([[x-.103,2.122,T-.061],[x-.103,2.614,T-.061],[x-.09,2.642,T-.041],[1.292,2.642,T-.025],[1.28,2.642,1.624]],.008,0x413a2d,9);
 line([[x+.12,2.143,T-.063],[x+.12,2.673,T-.059],[x+.101,2.704,T-.024],[1.33,2.704,T-.024]],.009,0xdbd0aa,8);
 for(const dx of [-.103,.12])for(const b of [2.311,2.483])box(x+dx,b,T-.071,.027,.008,.008,0x685e54,'iron');
 box(x-.052,y-.107,z,.184,.19,.103,0x211d19,'painted');
 pole([x-.05,y+.037,z+.037],[x-.05,y+.037,z-.06],.108,0x211f1c,40,.106,'painted');
 pole([x-.05,y+.037,z-.06],[x-.05,y+.037,z-.066],.092,0xd1c4a4,40,.092,'felt');
 loop(x-.05,y+.037,z-.067,.092,.009,0x1c1614,'z',42,1,'painted');
 const d=plane('x',z-.067);
 g.q(d(x-.129,y-.016),d(x+.028,y-.016),d(x+.028,y+.094),d(x-.129,y+.094),0xffffff,'meterface',[1,0,0,0,0,1,1,1]);
 pole([x-.05,y+.037,z-.07],[x-.05,y+.037,z-.074],.087,0xacc9b9,34,.087,'haze');
 box(x-.049,y-.154,z-.001,.144,.07,.083,0x2c2621,'painted');
 for(const h of [y-.059,y+.056]){
  const u=x+.109;
  pole([u,h,z+.05],[u,h,z-.014],.042,0x362f27,16,.043,'painted');
  pole([u,h,z-.013],[u,h,z-.054],.031,0xf4e8cb,17,.029,'painted');
  for(let i=0;i<16;i++){
   const X=u+.03*Math.cos(i*PI/8),Y=h+.03*Math.sin(i*PI/8);
   pole([X,Y,z-.018],[X,Y,z-.051],.0037,0xbcb5a4,6)
  }
  pole([u,h,z-.054],[u,h,z-.057],.007,0x59493b,9)
 }
 // Коробки на полу уходят под наклонную часть марша.
 for(const [u,v,w,d,h,f]of [[2.325,1.89,.531,.481,.31,F],[2.311,1.914,.456,.434,.267,F+.315],[2.774,1.893,.326,.402,.204,F],[2.683,1.975,.27,.265,.209,F+.209],[1.528,2.004,.438,.27,.15,F]]){
  box(u,f,v,w,h,d,0xa78054,'felt');
  box(u,f+h-.046,v,w+.009,.047,d+.011,tint(0xb29067,rand(.829,1.02)),'felt');
  box(u,f+h+.001,v,w,.002,.051,0x90714c,'painted');
  box(u,f+h*.41,v-d/2-.002,.113,.061,.004,0xd3bf95,'felt');
  for(let b=0;b<4;b++)box(u,f+h*.41+.009+b*.01,v-d/2-.005,.088-b*.012,.002,.002,0x655342);
  shadow(u,v,w*1.422,d*1.552,F+.008);
 }
 for(let i=0;i<3;i++){
  const u=2.135+i*.116;
  cyl(u,F+.588,1.963,.049,.119,0x736d60,14,.052,'iron');
  for(let v of [F+.606,F+.71])loop(u,v,1.963,.051,.003,0x969084,'y',15);
  for(let j=0;j<5;j++)pole([u,F+.592,1.961],[u+rand(-.068,.068),F+rand(.786,.922),1.961+rand(-.069,.069)],.005,0x997856,6)
 }
 for(let i=0;i<6;i++)loop(1.474,F+.407,2.123-i*.009,.119-rand(0,.029),.0063,0x29221d,'z',16,1.271);
 nav.box(1.514,2.033,.441,.272,0,.032);
}
function stair(g,nav,moving){
 const {box,stick}=g,{foot:x0,head:x1,n,outer:A,inner:B}=L,len=x0-x1,step=len/n,rise=(U-F)/n,z=(A+B)*.5;
 for(let i=0;i<n;i++){
  const x=x0-step*(i+.5),y=F+rise*(i+1);
  box(x+.017,y-.041,z,step+.064,.041,B-A-.008,0xbb804a,'plank');
  box(x+step*.5-.018,y-rise-.004,z,.033,rise-.032,B-A-.018,0x8e5832,'plank');
  box(x+step*.5+.044,y-.016,z,.018,.016,B-A-.009,0xe0af70,'plank')
 }
 // Ромбы от первой ступени. Резьба заканчивается в углу площадки.
 const start=[x0-.018,F+.13,A],end=[x1,U+.006,A];
 flightRail(g,start,end,.826);
 stick([x0,F+.017,A],[x1,U-.058,A],.056,.114,0x945937);
 stick([x0,F+.063,B-.036],[x1,U+.02,B-.036],.071,.112,0x8e5631);
 for(let f of [0,1])box(x0-.021-(len-.021)*f,F+.043+(U-F)*f,A,.051,.899,.059,0x9d623d,'plank');
 stick([x0-.019,F+.971,A],[x1,U+.852,A],.078,.038,0xad7345);
 pantry(g,nav,moving);
 nav.wall('x',A,x1,x0-.014,.054,1,.09);
 nav.wall('z',x1-.041,A,B,.052,0,.089);
}
export function buildHouse(g,nav,moving){
 const rose=[0xfff3df,'wallrose'],cream=[0xfffbf1,'wallcream'],dots=[0xffecd4,'dots'],bath=[0x986a4b,'felt'];
 const {wall:k,front:z,west:a,east:b,porch:r,reach:t,bath:j,ceiling:c}=H;
 stilts(g);floors(g,nav);
 wall(g,nav,'x',-z,-1,-H.half,H.half,W.back,x=>x<a?bath:x>b?cream:dots,true);
 wall(g,nav,'x',z,1,a-.064,H.half,[],x=>x>b?cream:dots);
 wall(g,nav,'z',k,1,-z,z,W.north,()=>cream,true);
 wall(g,nav,'z',-k,-1,-z,r-.069,W.south,v=>v<j?bath:rose);
 wall(g,nav,'x',r-.07,1,-H.half,a,W.veranda,()=>rose);
 wall(g,nav,'z',a-.07,1,z,r-.071,W.door,()=>rose);
 insideWall(g,nav,'x',j,-k,a,F,c,[D.bath],bath,rose);
 insideWall(g,nav,'z',a,-z,j,F,c,[],bath,dots);
 insideWall(g,nav,'z',a,j,z,F,c,[D.living],rose,dots);
 insideWall(g,nav,'z',b,-z,z,F,c,[D.second],dots,cream);
 for(let [x,s]of [[a-.066,-1],[b+.063,1]]){
  for(let z0 of [-H.stop+.03,H.stop-.025])g.box(x,F,z0,.084,c-F,.05,0x926235,'plank')
 }
 const [l,r0,d,h]=D.bath;
 g.box((l+r0)/2,F,j,r0-l,d-F,.148,0x795033,'plank');
 frame(g,'x',j+.062,l-.023,r0+.023,d,h,.074,.061,0xa76939,false);
 hingeDoor(g,moving,nav,{axis:'x',k:j+.077,hinge:r0-.008,dir:-1,w:r0-l-.012,h:h-d-.012,paint:0xb47542,inner:0xa36739,y:d,kind:'wash',name:'Баня',open:1,near:.817});
 const [dl,dr,db,dt]=D.living;
 hingeDoor(g,moving,nav,{axis:'z',k:a+.069,hinge:dl+.007,dir:1,w:dr-dl-.014,h:dt-db-.012,y:db,paint:0xf2efe7,inner:0xf4f3ea,open:1,kind:'smooth',name:'Комната',near:.863});
 gables(g,nav);roof(g);porch(g,nav,moving);stair(g,nav,moving);attic(g,nav,moving);
 g.flush('Дом № 19');
}

// Единственная прямая стена между комнатой и чердаком. Вторая дверь справа,
// в плоскости единой прямой стены за антресолью. У трубы весь остаток ската.
function landing(g,nav,moving){
 const {box,stick,q,cyl,pole,line,oval}=g,{right:b,front:e,flat:h,back:t}=A;
 const face=M.wall,f=H.front;
 insideWall(g,nav,'z',b,t,f,U,h,[D.room],null,null,.10);
 for(let i of [-1,1])splitWall(t,e,U,h,[D.room],(l,r,y,u)=>{
  if(u<=y)return;
  lining(g,plane('z',b+i*.053),[[l,y],[r,y],[r,u],[l,u]],i*.777,.097,i<0?0xc78d58:0xac7047,.0037)
 });
 strip(g,'z',b-.063,(t+e)*.5,h-.045,e-t,.049,.026,0x96603d);
 const [l,r,d,u]=D.room;
 for(let s of [-1,1])frame(g,'z',b+s*.069,l-.032,r+.032,d,u,.066,.034,0xe8dfd3,false,'painted');
 hingeDoor(g,moving,nav,{axis:'z',k:b-.075,hinge:r-.006,dir:-1,w:r-l-.012,h:u-d-.013,y:d,open:-1,paint:0xf1ece2,inner:0xfffcf2,kind:'glazed',name:'Комната наверху',start:1});
 const [dl,dr,y0,y1]=D.loft;
 // Стенка спускается до самого настила. От двери к балкону за ней нет перегородок.
 const cx=-A.seam;
 for(let s of [-1,1]){
  const p=plane('x',face+s*.043),color=s>0?0xb97d46:0x875637;
  const sq=(a,r,y,z)=>lining(g,p,[[a,y],[r,y],[r,z],[a,z]],s*.777,.095,color,.0035);
  sq(b,cx,U,h);
  lining(g,p,[[cx,U],[dl,U],[dl,overLanding(dl)],[cx,h]],s*.777,.095,color,.0035);
  const L=Math.max(dl,cx);
  if(dl<cx)sq(dl,cx,y1,h);
  lining(g,p,[[L,y1],[dr,y1],[dr,overLanding(dr)],[L,overLanding(L)]],s*.777,.095,color,.0035);
  lining(g,p,[[dr,U],[3.747,U],[3.747,overLanding(3.747)],[dr,overLanding(dr)]],s*.777,.095,color,.0035)
 }
 frame(g,'x',face,dl-.025,dr+.024,y0,y1,.049,.124,0x885933,false);
 nav.wall('x',face,b,dl,.086,1,.091);nav.wall('x',face,dr,3.75,.086,1,.091);
 hingeDoor(g,moving,nav,{axis:'x',k:face+.022,hinge:dl+.006,dir:1,w:dr-dl-.013,h:y1-y0-.012,y:U+.005,open:-1,paint:0xb97d46,inner:0x875637,name:'Кладовка с гнездом',kind:'loft',near:.88});
 // Необработанная термоплита тянется и над первым шагом. Нет горизонтальной подшивки проёма.
 const above=(x,z)=>[x,overLanding(x),z];
 for(let i=0;i<4;i++){
  const lx=[b,cx,2.269,3.06][i],rx=[cx,2.269,3.06,3.744][i];
  for(let [v,w]of [[face,M.edge],[M.edge,e]]){
   q(above(lx,v),above(lx,w),above(rx,w),above(rx,v),tint(0xc09b6c,1-.022*i),'felt');
   stick(above(lx,v),above(lx,w),.005,.004,0x775637,'plain');
   stick(above(lx,v),above(rx,v),.004,.004,0x805638,'plain');
   for(let z of [v+.047,(v+w)*.5,w-.047]){
    const pt=above(lx+.027,z);pole(pt,add(pt,[-.004,-.004,0]),.0048,0x624938,7)
   }
  }
 }
 box((L.head+3.72)*.5,U-.057,M.edge-.014,3.72-L.head,.054,.032,0x955e34,'plank');
 box(3.665,2.808,(e+M.edge)/2,.075,.254,e-M.edge,0xa77043,'plank');
 // Короткая секция поперёк, без ограждения вдоль края антресоли.
 const V=M.rail;
 cutRail(g,[V,U+.054,face+.048],[V,U+.054,M.edge-.018],.707,4,0xc48a4e);
 for(let z of [face+.066,M.edge-.016])box(V,U,z,.066,.801,.069,0x996036,'plank');
 nav.wall('z',V,face+.018,M.edge-.038,.064,1,.079);
 // Видимые на записи 20150815_173421 стропила, чёрная подложка и гнездо под доской.
 const at=(x,z)=>[x,soffit(x),z];
 boards(g,plane('x',-2.168),[[b,U],[3.756,U],[3.756,soffit(3.756)],[b,soffit(b)]],.734,.137,0x604023);
 panel(g,'z',b,A.back-.008,U,-1.317,h,0x855532);
 panel(g,'z',b+.009,-2.186,U,A.back,h,0x754728);
 box(b+.012,h-.001,(face-2.18)/2,.054,.244,face+2.18,0x65472f,'plank');
 q(at(b,-H.front),at(b,face-.016),at(3.752,face-.016),at(3.752,-H.front),0x282421,'felt');
 for(let z of [-2.166,-1.643,-1.101,-.514,.014,.526,face-.101]){
  stick(at(1.36,z),at(3.691,z),.087,.114,0x986438);
  box(3.302,U,z,.86,.099,.082,0x70472c,'plank')
 }
 for(let x of [1.554,2.812,3.423]){
  const P=at(x,0);
  box(x,P[1]-.147,(face-2.226)/2,.092,.112,face+2.134,0x98603b,'plank')
 }
 const x=flue.x,z=flue.z,h0=at(x,z)[1];
 stick([x-.213,h0+.144,z],[x+.239,h0-.23,z],.392,.121,0xa7a194,'gravel');
 for(let j=0;j<18;j++){
  const a=j*TAU/18,r=g.rand(.098,.161),u=x+r*Math.cos(a),v=z+.92*r*Math.sin(a);
  oval(u,at(u,v)[1]-.102,v,.059,.039,.048,tint(0xaea592,g.rand(.65,1.2)),'gravel',6,4)
 }
 box(x,U+.016,z,.366,.031,.359,0x736459,'iron');cyl(x,U+.042,z,.089,.117,0xb2a494,17,.08,'oldPipe');
 nav.box(x,z,.182,.182,1,.075);
 const nx=x-.118,ny=h0-.104,nz=z-.074;
 stick([x-.285,h0+.127,z-.129],[x+.134,h0-.237,z-.129],.052,.076,0xb38b52,'oiled');
 // Лёгкая оболочка из налегающих друг на друга бумажных полосок.
 oval(nx,ny,nz,.061,.076,.059,0x898689,'felt',19,12);
 for(let i=0;i<10;i++){
  const seed=i*.665;
  const paper=(k,v)=>{
   const angle=k*TAU/28,t=(i+v+.12)/10.16,q=Math.cos(PI*t);
   const radius=(.0615+.0021*Math.sin(angle*3+seed)+.0028*Math.cos(6*angle-seed)-.002*v)*Math.sin(PI*t)*(.96+.064*q);
   return [nx+radius*Math.cos(angle),ny-.078*q+.004*Math.cos(angle*3+t*11)+.002*Math.sin(angle*5+seed),nz+radius*Math.sin(angle)*.98]
  };
  const col=tint(0xb1aa9f,g.rand(.797,1.068));
  for(let k=0;k<28;k++)q(paper(k,-.135),paper(k+1,-.135),paper(k+1,1.138),paper(k,1.138),tint(col,g.rand(.925,1.038)),'felt')
 }
 cyl(nx,ny-.079,nz,.012,.009,0x282320);
 for(let i=0;i<7;i++)box(2.993,U+.036+i*.051,-1.096,.62,.042,1.946-i*.057,tint(0x97714e,g.rand(.8,1.13)),'plank');
 for(let z of [-1.878,-1.305,-.62])atticBox(g,2.478,U+.019,z,.418,.293,.408,1);
 for(let v=0;v<4;v++)jar(g,2.414+(v%2)*.169,U+.33,-1.343+Math.floor(v/2)*.149,.063,.168,0x69837b,0x746956,'painted');
 for(let i=0;i<5;i++)g.loop(2.449,U+.344+.017*i,-1.875,.137+.006*Math.sin(i),.009,0x503428,'y',23,1,'felt');
}
// Воспоминание фиксирует назначение кладовок. Содержимое коробок условно.
function atticBox(g,x,y,z,w,h,d,sign){
 const {box,stick}=g;
 box(x,y,z,w,h,d,0x8b663e,'felt');
 box(x,y+h-.041,z,w+.009,.039,d+.009,0xa38156,'felt');
 for(let s of [-1,1])box(x,y+h,z+s*d*.253,w+.003,.009,d*.489,0x987341,'felt');
 box(x,y+h+.009,z,w+.023,.002,.042,0xb89b77,'painted');
 for(const s of [-1,1]){
  box(x+s*(w/2+.01),y+h-.094,z,.003,.104,.042,0xac8b61,'painted');
  stick([x+s*w*.5,y,z-d/2],[x+s*w*.5,y+h,z-d/2],.004,.005,0x765534)
 }
 box(x-sign*(w*.5+.003),y+h*.34,z+.036,.005,.056,.117,0xc5b896,'felt');
 g.shadow(x,z,w*1.61,d*1.57,y+.002);
}
function littleStore(g,nav,moving){
 const {box,stick,cyl}=g,{x,z}=H.bathPipe,[l,r,y,t]=D.low;
 frame(g,'z',A.balLeft,l-.023,r+.023,U,t,.048,.11,0xb77d2e,false);
 hingeDoor(g,moving,nav,{axis:'z',k:A.balLeft-.063,hinge:l+.003,dir:1,w:r-l-.012,h:t-U-.016,y:U,open:-1,paint:0xd4a448,inner:0x855837,kind:'chevron',name:'Низкая дверь с балкона',near:.84});
 nav.wall('x',-H.front,-H.wall,A.balLeft,.1,1,.094);
 nav.box(x,z,H.bathPipe.w,H.bathPipe.d,1,.091);
 for(let v=-2.181;v<2.22;v+=.619){
  const inner=(v<A.back?A.balLeft:A.left)-.081;
  stick([inner,soffit(inner)-.033,v],[-3.644,soffit(-3.644)-.035,v],.085,.111,0x764d2c);
  box(-2.99,U,v,1.236,.118,.089,0x65412a,'plank')
 }
 for(let i=0;i<9;i++){
  const long=i<4;
  const u=-2.571+i*.137;
  if(long&&i>0){
   for(const [a,b] of [[-2.135,z-.205],[z+.205,2.155]])box(u,U+.034,(a+b)/2,.136,.025,b-a,0x855d3a,'plank');
  }else box(u,U+.034,long?.01:-1.783,.136,.025,long?4.289:.84,0x855d3a,'plank')
 }
 // Четыре ряда кирпича над полом, дальше круглая труба.
 const rise=H.bathPipe.rise;
 box(x,U+.055,z,.513,.009,.507,0x967d62,'iron');
 for(let i=0;i<4;i++){
  const yy=U+i*rise/4;
  box(x,yy,z,.407,rise/4,.386,0xaba291,'felt');
  for(let s of [-1,1]){
   if(i%2===0)box(x+s*.103,yy+.002,z,.199,rise/4-.004,.399,tint(0xa76540,g.rand(.71,1.046)),'felt');
   else box(x,yy+.002,z+s*.101,.415,rise/4-.004,.197,tint(0xa66242,g.rand(.86,1.11)),'felt');
  }
 }
 box(x,U+rise-.007,z,.418,.008,.41,0xaa9a7d,'felt');
 cyl(x,U+rise,z,.141,.032,0x72665a,24,.131,'iron');
 cyl(x,U+rise+.023,z,.105,.061,0x5d4c3c,24,.095,'iron');
 cyl(x,4.184,z,.118,.225,0x574130,14,.114,'iron');
 stick([x+.182,soffit(x+.182),z],[x-.182,soffit(x-.182),z],.431,.121,0xb7aa91,'gravel');
 for(let j=0;j<5;j++)box(-3.07,U+.124+j*.062,-.908,.28,.052,2.28-g.rand(0,.26),tint(0xad8958,g.rand(.8,1.051)),'plank');
 for(let v of [.526,1.139,1.773])atticBox(g,-2.927,U+.122,v,.597,.322,.536,-1);
 for(let i=0;i<6;i++)g.loop(-2.802,U+.467+.011*i,.517,.102+.014*Math.cos(i),.007,0x3a322a,'y',23,1.151);
 for(let i=0;i<3;i++)jar(g,-2.845+i*.119,U+.461,1.064+i*.032,.048,.134,0x70746a,0x8c7450,'iron');
 // Разномастные обрезки и небольшой ящик под низкой частью ската.
 const x0=-2.85,z0=-1.278,Y=U+.108;
 box(x0,Y,z0,.289,.029,.525,0x765434,'oiled');
 for(let s of [-1,1])for(let t of [-1,1])box(x0+s*.129,Y,z0+t*.249,.022,.229,.022,0x8b6d4c,'oiled');
 for(let i=0;i<3;i++)for(let s of [-1,1]){
  box(x0+s*.147,Y+.075*i,z0,.013,.061,.524,0x997250,'oiled');
  box(x0,Y+.075*i,z0+s*.258,.302,.061,.013,0xa5815a,'oiled');
 }
 for(let i=0;i<13;i++){
  const X=x0+g.rand(-.101,.101),Z=z0+g.rand(-.194,.194);
  stick([X,Y+.026,Z],[X+g.rand(-.089,.079),Y+g.rand(.247,.458),Z+g.rand(-.061,.061)],g.rand(.02,.044),.019,tint(0xbb976d,g.rand(.646,.99)),'oiled')
 }
 g.shadow(x,z,.781,.799,U+.063);
}
