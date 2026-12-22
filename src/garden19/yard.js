import * as THREE from 'three';
import {runningWater} from './runoff.js';
import {shaft,pickets,table19,drain19,troughBed} from './plan.js';
import {forms,PI,TAU,add,mul,mix,unit,sub,blend,tint} from './forms.js';
import {jar} from './props.js';
import {wellBucket} from './bucket.js';
import {slab,sidePanel} from './ground.js';
import {corrugated} from './craft.js';
export function drum(g,x,z,y=.028,c=0x477548,r=.303,h=.886,water=.83){
 const {cyl,loop,line,pole,rand:R}=g;
 cyl(x,y,z,r,h,c,24,r,'iron',false);
 cyl(x,y+.006,z,r*.986,h-.009,tint(c,.48),24,r*.984,'iron',false);
 cyl(x,y,z,r,.014,0x4a3425,22);
 for(let f of [.012,.303,.674,.992]){
  let a=f*h;
  cyl(x,y+a-.012,z,r,.012,tint(c,.71),24,r+.014,'painted',false);
  cyl(x,y+a,z,r+.014,.015,tint(c,1.21),24,r,'painted',false)
 }
 loop(x,y+h,z,r,.009,0x73513b,'y',24);
 // Нижний пояс бочки у тавриковой теплицы на 122-м снимке.
 if(water&&x>0){
  const at=(a,t,k=0)=>[x+(r+.0026+k)*Math.cos(a),y+t,z+(r+.0026+k)*Math.sin(a)];
  for(let i=0;i<168;i++){
   const a=i*2.3999,b=.026+.065*Math.sin(i*2.43)**4,d=.004+.021*Math.cos(i*8.13)**4;
   const height=i%8===0?h-.015-.012*Math.sin(i):.037+(i%3?.171:.053)*Math.sin(i*9.395)**2;
   const colour=blend(0x392d25,0x7a5b39,.492+.329*Math.cos(i));
   const p=at(a-b*.31,height+d),u=at(a-b,height),l=at(a+b*.63,Math.max(.004,height-d*.677)),v=at(a+b,height+.002);
   g.q(u,p,v,l,colour);
   g.tri(v,at(a+b*1.245,height+d*1.83),at(a+b*1.46,height+.007),tint(colour,.68));
  }
  loop(x,y+h-.012,z,r*.989,.007,0x70452c,'y',26);
 }
 if(water){
  cyl(x,y+h*water,z,r*.988,.005,0x364b3d,25,r*.988,'painted');
  cyl(x,y+h*water+.004,z,r*.977,.006,0x87afbb,25,r*.975,'haze');
 }
 for(let i=0;i<28;i++){
  let a=R(0,TAU),t=R()<.44?h-R(.0,.062):R(.019,h-.068),P=b=>[x+(r+.002)*Math.cos(a+b),y+t,z+(r+.002)*Math.sin(a+b)];
  g.tri(P(-R(.014,.121)),P(.009),add(P(.03),[0,-R(.006,.059),0]),blend(c,0x72361c,R(.36,.98)));
 }
 g.shadow(x,z,r*3.83,r*3.97,y+.001);
}
function tank(g,nav,moving){
 const {box,stick,line,pole,cyl,shadow,rand:r}=g;
 const x=5.977,z=2.046,rad=.741,y=.84,h=1.459;
 // The stand and the shell have settled together. The boards and water remain level.
 const vessel=new THREE.Group();
 vessel.position.set(x,.025,z);vessel.rotation.set(-.026,-.031,.059);
 vessel.name='Бак на просевших опорах';
 g.target.add(vessel);const s=forms(vessel,g.materials,1343);
 const green=0x93ba76,steel=0x547648;
 // В верхней обвязке полки уголка смотрят внутрь, концы ног
 // погружены в просевшую землю. Угол наклона общий для рамы и бака.
 const dx=.617,dz=.605;
 for(let sign of [-1,1]){
  s.box(sign*dx,y-.079,0,.009,.078,dz*2,steel,'iron');
  s.box(sign*(dx-.039),y-.009,0,.08,.009,dz*2,steel,'iron');
  s.box(0,y-.079,sign*dz,dx*2,.078,.009,0x557846,'iron');
  s.box(0,y-.009,sign*(dz-.039),dx*2,.009,.079,steel,'iron');
  for(let f of [-1,1]){
   const u=sign*dx,v=f*dz;
   s.box(u-sign*.041,-.108,v,.082,y+.113,.009,steel,'iron');
   s.box(u,-.108,v-f*.04,.009,y+.113,.08,tint(steel,.921),'iron');
   s.box(u-sign*.041,-.093,v-f*.041,.149,.062,.153,0x513828,'iron');
   s.stick([u,y-.274,v],[u*.604,y-.014,v],.022,.033,0x465d39,'iron');
   s.stick([u,y-.286,v],[u,y-.014,v*.641],.021,.029,0x67513b,'iron');
   for(let j=0;j<32;j++){
    const X=u-sign*r(.007,.076),h=j<17?y-r(.004,.118):r(.023,.611),P=v+f*.0051;
    s.tri([X-.002,h,P],[X+.004,h,P],[X+.003,h-r(.004,.028),P],tint(0x81442b,r(.59,1.02)))
   }
  }
  for(let i=0;i<89;i++){
   const u=r(-.591,.611),v=sign*(dz+.0053),b=y-r(.052,.081),w=r(.004,.043);
   s.q([u,b,v],[u+w*.41,b+.005,v],[u+w,b-.002,v],[u+w*.12,b-r(.002,.017),v],blend(0x72392b,0xa76644,r(.09,.975)))
  }
 }
 for(let j=0;j<5;j++)s.box(.002,y-.039,-.467+j*.232,1.201,.038,.222,0x56412e,'plank');
 s.cyl(0,y,0,rad,.022,tint(green,.8),58,rad,'iron');
 s.cyl(0,y+.011,0,rad,h,0xe1ffe7,84,rad+.004,'tankpaint',false);
 s.cyl(0,y+.019,0,rad-.007,h-.004,0x594836,64,rad-.003,'iron',false);
 s.loop(0,y+h+.011,0,rad+.001,.007,0x88864e,'y',72);
 s.loop(0,y+.021,0,rad,.008,0x705135,'y',72);
 const bead=[];
 for(let i=0;i<=75;i++){
  const f=i/75;bead.push([-.027+r(-.001,.001),y+.022+f*(h-.012),rad+.002+f*.004])
 }
 s.line(bead,.0028,0x7f9e63,5,'iron');
 for(let i=0;i<262;i++){
  let a=r(0,TAU),H=r()<.38?y+h-r(.01,.078):r()<.61?y+r(.023,.134):y+r(.01,h-.02);
  const point=(d,k)=>[(rad+.0018+.004*(H-y)/h)*Math.sin(a+d),H+k,(rad+.0018+.004*(H-y)/h)*Math.cos(a+d)];
  const t=r(.0009,.0083),sag=r(.002,.019);
  s.q(point(-t,0),point(0,.003),point(t*.76,-.002),point(0,-sag),blend(0x8dae5d,0x713922,r(.29,.89)))
 }
 // № 165. Кран на стенке, обращённой к колодцу. Сгиб и маховик
 // наклонены вместе с ёмкостью. Носик выведен над корытом.
 const a=-.088,Y=y+.083,Z=-.998,paint=0x91ae79;
 const barrel=(u,v,R,col,n=16,t=R)=>s.pole([a,Y,u],[a,Y,v],R,col,n,t,'zinc');
 barrel(-.711,-.753,.049,0x625c3b,18,.043);
 barrel(-.753,-.838,.031,paint);
 barrel(-.778,-.808,.037,0xb1b58f,6);
 barrel(-.823,-.881,.039,0x879a62,8);
 barrel(-.865,-.948,.038,paint,18,.029);
 barrel(-.934,-.96,.032,0x849367);
 const curve=[];
 for(let j=0;j<=10;j++){
  let t=j*PI/20;
  curve.push([a,Y-.043*(1-Math.cos(t)),Z+.043*(1-Math.sin(t))])
 }
 s.line(curve,.024,0x93aa74,14,'zinc');
 s.cyl(a,Y-.145,Z,.0194,.104,0xa0b686,16,.023,'zinc',false);
 for(const h of [.132,.096,.081])s.cyl(a,Y-h,Z,.0217,.005,0x72805e,16);
 s.cyl(a,Y-.146,Z,.018,.004,0x343831,14);
 s.cyl(a,Y+.006,-.869,.03,.057,paint,10,.019,'zinc');
 s.cyl(a,Y+.048,-.869,.024,.02,0x88936d,6,.024,'zinc');
 s.cyl(a,Y+.062,-.869,.009,.041,0x6b5837,9);
 const wheel=new THREE.Group(),hand=forms(wheel,g.materials,547);
 wheel.position.set(a,Y+.103,-.869);wheel.name='Маховик крана';vessel.add(wheel);
 hand.loop(0,0,0,.047,.0077,0x77875a,'y',19,1,'zinc');
 for(let i=0;i<4;i++)hand.pole([0,0,0],[Math.cos(i*PI/2+.257)*.046,0,Math.sin(i*PI/2+.257)*.046],.0061,0x89a366,7);
 hand.cyl(0,-.009,0,.013,.019,0x8b7548,6);hand.flush(wheel.name);
 vessel.updateMatrix();
 const tip=new THREE.Vector3(a,Y-.146,Z).applyMatrix4(vessel.matrix).toArray();
 runningWater(g,nav,moving,wheel,tip);
 s.flush('Бак и сварные уголки');
 cyl(x-.121,2.058,z-.054,rad-.012,.003,0x374d3d,42,rad-.012,'painted');
 cyl(x-.121,2.064,z-.054,rad-.012,.004,0xa3bfb3,42,rad-.012,'haze');
 shadow(x,z,2.26,2.39,.03);shadow(x,z,1.86,1.98,.032);
 // Под баком концы старых досок видны со стороны колодца.
 for(let j=0;j<10;j++)for(let i=0;i<6;i++){
  const X=x-.474+i*.166+r(-.012,.011),Z=z+r(-.052,.025),Y=.046+j*.064;
  const c=blend(0x46382c,0xa38a69,r()),w=r(.102,.154),l=r(.8,1.032);
  const A=[X+r(-.018,.018),Y,Z-l/2],B=[X,Y+r(-.014,.018),Z+l/2];
  stick(A,B,w,r(.041,.068),c,'plank',r(-.06,.06));
  if(i%2)g.tri(add(A,[-.029,.014,-.001]),add(A,[.01,.008,-.003]),add(A,[.013,-.016,-.002]),0x554133);
 }
 for(let j=0;j<5;j++){
  const A=[x-.593,.109+j*.132,z+.551-.004*j],B=[x+.568,.106+j*.146,z+.541-.002*j];
  const c=tint(0xb3a9a0,r(.81,1.14));
  stick(A,B,.032,.124,c,'plank',r(-.047,.078));
  for(let i=0;i<4;i++){
   const a=.018+i*.244+.084*Math.cos(j*12.385+i),p=add(mix(A,B,a),[0,.052*Math.cos(5.17*j+i),.0187]);
   g.tri(p,add(p,[.082,-.005,0]),add(p,[.17,.004,-.0015]),tint(c,.445+.109*Math.cos(j+i)))
  }
  for(let t of [.076,.913]){
   const pt=add(mix(A,B,t),[0,.036,.017]);
   pole(pt,add(pt,[0,0,.008]),.005,0x473022,7)
  }
 }
 ventGutter(g);
 nav.box(x-.037,z,1.439,1.412);
}
// Половина металлической вентиляционной трубы лежит открытой стороной
// вверх. На № 153 виден торец, V12 показывает второй конец над канавой.
function ventGutter(g){
 const f=forms(g.target,g.materials,76251),{rand:r,pole,q}=f;
 const {start:[x0],end:[x1],radius:R}=drain19;
 const p=(u,t,d=0)=>{
  const [x,y,z]=troughBed(x0+u*(x1-x0)),rad=R+d;
  return [x,y+R-rad*Math.sin(t),z+rad*Math.cos(t)]
 };
 for(let i=0;i<32;i++){
  const a=PI*i/32,b=PI*(i+1)/32;
  q(p(0,a),p(1,a),p(1,b),p(0,b),tint(0x9bae69,r(.946,1.061)),'iron',[0,i/32,2.67,i/32,2.67,(i+1)/32,0,(i+1)/32]);
  q(p(0,b,-.002),p(1,b,-.002),p(1,a,-.002),p(0,a,-.002),blend(0x84866a,0x865131,.826*Math.sin(a)**2),'iron',[0,b,2.36,b,2.36,a,0,a]);
  for(const u of [0,1])pole(p(u,a),p(u,b),.0032,0x776d4a,6,.0032,'iron',false);
 }
 for(const a of [0,PI])pole(p(0,a),p(1,a),.0041,0x819259,8,.0043,'iron');
 for(let i=0;i<231;i++){
  const u=r(.002,.962),t=r(.012,PI-.119),s=r(.00067,.036),d=r(.007,.108);
  const D=i%3?.0008:-.0027;
  f.tri(p(u,t,D),p(u+s,t+d*.52,D),p(u+s*.076,t+d,D),blend(0x613922,0xc2935c,r()),'iron')
 }
 for(let u of [.038,.279,.632,.894]){
  const k=r(-.21,.141);
  f.q(p(u,1.572+k,-.004),p(u+.048,1.52+k,-.004),p(u+.081,1.572+k,-.004),p(u+.013,1.641+k,-.004),0x444034,'painted')
 }
 // Свободная петля шланга у правого края стола на № 165.
 const hose=new THREE.CatmullRomCurve3([[5.511,.547,1.012],[5.431,.561,1.045],[5.366,.641,1.117],[5.302,.681,1.126],[5.251,.662,1.105],[5.241,.549,1.089],[5.201,.313,.913],[5.231,.081,.276],[5.196,.064,-.337],[5.23,.077,-1.486],[5.082,.069,-1.978],[4.85,.071,-2.55]].map(v=>new THREE.Vector3(...v)));
 f.line(hose.getPoints(71).map(v=>v.toArray()),.014,0x335d43,8);
 f.flush('Жёлоб из половины венттрубы до канавы')
}
function well(g,nav,moving){
 const {box,pole,stick,line,q,rand:r}=g,{x,z,depth}=shaft,D=1.036,W=1.38;
 // Земля, газон и гравий имеют общий сквозной вырез. Шахта до отметки −4 м.
 // По рассказу хозяина стенки набраны из просмоленной сороковки.
 const gauge=.04,rows=25,dy=depth/rows,water=shaft.water;
 for(let i=0;i<rows;i++){
  const y=-depth+i*dy,k=(i+.5)/rows,lit=.27+.73*k**2;
  for(const s of [-1,1]){
   const c=tint(i<6?0x433329:0x634635,r(.8,1.08)*lit);
   const a=x+s*(W-gauge)/2,b=z+s*(D-gauge)/2;
   box(a,y,z,gauge,dy-.002,D,tint(c,1.815),'creosote');
   box(x,y,b,W-2*gauge,dy-.002,gauge,tint(c,r(1.619,1.921)),'creosote');
   for(let j=0;j<6;j++){
    const v=r(-.45,.45),f=r(.021,.136),t=b-s*.0206,u=a-s*.0206;
    const dark=tint(c,r(.39,.68)),w=r(.003,.019);
    g.tri([x+v,y+dy-.002,t],[x+v+w,y+dy-.002,t],[x+v,y+dy-f,t],dark);
    g.tri([u,y+dy-.002,z+v],[u,y+dy-.002,z+v+w],[u,y+dy-f,z+v],dark);
   }
  }
 }
 box(x,-depth-.041,z,W,.041,D,0x211913,'dirt');
 for(const s of [-1,1]){
  box(x+s*(W/2+.045),-depth,z,.09,depth,D+.16,0x241c16,'dirt');
  box(x,-depth,z+s*(D/2+.043),W,depth,.086,0x241c16,'dirt');
  for(const t of [-1,1])box(x+s*.611,-depth,z+t*.442,.073,depth+(s<0?.455:.271),.073,0x3c2d23,'plank');
 }
 box(x,water-.025,z,W-.061,.026,D-.063,0x132425,'painted');
 g.rect(x,water+.003,z,W-.061,D-.065,0x566d71,'haze');
 for(let j=0;j<85;j++){
  const X=x+r(-.31,.24),Z=z+r(-.26,.25),l=r(.015,.101);
  g.tri([X-l,water+.004,Z],[X+l,water+.004,Z-.005],[X+.021,water+.004,Z+r(.002,.014)],j%6?0x355459:0x877f62,'haze')
 }
 for(const a of [.09,.121,.173,.213])g.loop(x-.099,water+.005,z+.029,a,.00125,0x536969,'y',26,.906);
 // На № 152 край со стороны дорожки выше, под свесом видны три
 // потемневшие доски разной ширины. На задней стороне остаются две.
 const {slope,cover,overhang:L,half:T,lid:[A,B,Z]}=shaft;
 const p=(a,b,v=0)=>[x+a,cover-slope*a+v,z+b];
 for(const s of [-1,1]){
  const wide=s<0;
  const a=s*(W*.5-.022),v=s*(D*.5-.022);
  const gaps=wide?[.005,.166,.295,cover-slope*a-.049]:[.005,.143,cover-slope*a-.049];
  const col=[0x726254,0x846f5e,0xa9977e];
  for(let i=0;i<gaps.length-1;i++){
   const y=gaps[i],h=gaps[i+1]-y-.0025;
   box(x+a,y,z,.045,h,D,tint(col[i],r(.968,1.114)),'silverwood');
   const X=x+a+.023*s,M=add([X,y,z],[.001*s,.005,-D/2]);
   q(M,add(M,[0,0,D]),add(M,[s*.003,.015,D]),add(M,[s*.002,.014,0]),tint(col[i],.513),'plank');
   for(let j=0;j<25;j++){
    const u=r(-.514,.371),w=r(.025,.135),t=y+r(.008,h-.002),d=r(.001,.009);
    const P=[X+.0017*s,t,z+u];
    g.tri(P,add(P,[0,d,w*.1]),add(P,[0,-d*.59,w]),tint(col[i],r(.34,1.12)),'plank')
   }
   for(const j of [-1,1]){
    const H=[X,y+h*.57,z+j*.438];
    pole(H,add(H,[.006*s,0,0]),.0068,0x4c3e31,8);
    if(i===2)g.tri(add(H,[0,.016,-.002]),add(H,[0,.003,.006]),add(H,[0,-.049,.003]),0x513824)
   }
  }
  box(x+a+.024*s,.036,z,.015,.017,D+.011,0x382a21,'creosote');
  if(wide)box(x+a-.009,.29,z,.074,.022,D+.011,0x544435,'creosote');
  for(let j=0;j<2;j++){
   box(x,.002+.138*j,z+v,W-.091,.136,.044,tint(col[j],.956),'silverwood')
  }
  const l=-W*.5+.046,h=W*.5-.046;
  q([x+l,.277,z+s*.518],[x+h,.277,z+s*.518],p(h,s*.518,-.044),p(l,s*.518,-.044),0x99876e,'silverwood',[0,0,1.28,0,1.28,.026,0,.219]);
  stick(p(l,v,-.062),p(h,v,-.062),.043,.043,0x504131,'creosote');
  for(const a of [-.598,.599]){
   box(x+a,.017,z+s*.522,.046,cover-slope*a-.085,.019,0x674c38,'creosote');
   for(const t of [.071,.201])pole([x+a,t,z+s*.528],[x+a,t,z+s*.536],.006,0x382b26,7)
  }
 }
 // Глухая часть: старый настил под тонким оцинкованным железом.
 function sheet(f,P,l,h,a,b,dy,color){
  const F=(u,v)=>P(u,v,dy);
  f.q(F(l,a),F(h,a),F(h,b),F(l,b),color,'tinSheet',[l,a,h,a,h,b,l,b])
 }
 function fixed(l,h,u,v,n){
  for(let j=0;j<n;j++){
   const w=(v-u)/n,b=u+w*(j+.5);
   stick(p(l,b,-.024),p(h,b,-.024),w-.002,.042,tint(0x877053,r(.831,1.103)),'creosote')
  }
  sheet(g,p,l,h,u,v,0,0xb6bdb3)
 }
 fixed(-L,L,-T,-Z,2);fixed(-L,L,Z,T,2);
 fixed(-L,A,-Z,Z,6);fixed(B,L,-Z,Z,6);
 for(const s of [-1,1]){
  stick(p(-.702,s*(Z+.019),-.063),p(.7,s*(Z+.019),-.063),.043,.049,0x69503c);
  stick(p(-L+.018,s*(Z+.031),.002),p(L-.01,s*(Z+.031),.002),.009,.006,0x919590,'zinc');
  for(let i=0;i<13;i++){
   const a=-L+i*2*L/13,t=a+2*L/13,b=T*s,k=r(.024,.04);
   q(p(a,b),p(t,b),p(t+.003,b+s*.004,-k),p(a-.004,b+s*.006,-k-.004),tint(0xb4b4a8,r(.848,1.122)),'zinc');
   stick(p(a,b,-k),p(t,b,-k),.007,.005,0x827359,'zinc')
  }
  for(let i=0;i<12;i++){
   const a=L*s,b=-T+i*2*T/12,t=b+2*T/12;
   const edge=u=>p(a+s*(.005+.002*Math.cos(37*u)),u,-.03+.005*Math.sin(u*39));
   q(p(a,b),p(a,t),edge(t),edge(b),tint(0xc9c7b5,r(.85,1.07)),'tinSheet');
   stick(edge(t),edge(b),.006,.004,0x9a8e7d,'iron')
  }
  for(const a of [-L+.05,-.374,.31,L-.064]){
   const P=p(a,s*.53,.002);
   pole(P,add(P,[0,.003,0]),.007,0x61483a,8)
  }
 }

 const hatch=new THREE.Group();hatch.position.set(...p(B,0,.017));
 hatch.name='Люк в сторону соседской канавы';g.target.add(hatch);
 const h=forms(hatch,g.materials,194),u=(a,b,c=0)=>[a-B,(B-a)*slope+c,b],lip=A-.036;
 for(let j=0;j<5;j++){
  const b=(j-2)*.133;
  h.stick(u(A+.006,b,-.025),u(B-.004,b,-.025),.131,.04,tint(0x907f6b,r(.893,1.146)),'silverwood');
 }
 for(const f of [A+.107,B-.109]){
  h.stick(u(f,-.318,-.058),u(f,.318,-.058),.061,.035,0x6e5138);
  for(let j=-2;j<=2;j++)h.pole(u(f,j*.131,-.079),u(f,j*.131,-.074),.0054,0x645343,6)
 }
 const side=Z+.019;
 sheet(h,u,lip,B,-side,side,0,0xb8bbb3);
 for(const s of [-1,1]){
  const b=s*side;
  h.stick(u(lip,b,-.007),u(B,b,-.007),.006,.021,0x9a9483,'tinSheet');
  h.stick(u(lip,b,.003),u(B,b,.003),.008,.006,0xb1b39d,'zinc');
  const d=s*.247,hinge=0x685a4a;
  h.stick(u(B-.176,d,.004),u(B,d,.004),.035,.006,hinge,'iron');
  stick(p(B,d,.018),p(B+.144,d,.005),.035,.009,0x6a5b4d,'iron');
  pole(p(B,d-.036,.022),p(B,d+.036,.022),.011,0x635140,11);
  for(const a of [lip+.026,B-.149,B-.048])h.pole(u(a,d,.003),u(a,d,.012),.0058,0x7b5f47,8);
  for(const a of [.063,.119])pole(p(B+a,d,.009),p(B+a,d,.019),.0053,0x5c4d38,7)
 }
 h.stick(u(lip,-side,-.013),u(lip,side,-.013),.011,.032,0xb1ae9e,'tinSheet');
 // Гнутая металлическая скоба у кромки со стороны дорожки.
 const shape=[[-.478,-.103,0],[-.464,-.101,.117],[-.458,-.088,.14],[-.458,.088,.14],[-.464,.103,.117],[-.478,.103,0]];
 for(let i=1;i<shape.length;i++)h.stick(u(...shape[i-1]),u(...shape[i]),.026,.014,0x625e51,'zinc');
 for(const s of [-1,1]){
  h.stick(u(-.511,.102*s,.002),u(-.422,.102*s,.002),.036,.007,0x686152,'iron');
  h.pole(u(-.436,.102*s,.004),u(-.436,.102*s,.012),.006,0x6c513d,8)
 }
 for(let j=0;j<123;j++){
  const a=r(A+.014,B-.067),b=r(-.33,.33),w=r(.001,.012);
  h.tri(u(a,b,.0008),u(a+w,b+w*.81,.0008),u(a+w*2.131,b,.0008),blend(0x655d44,0x969984,r()),'zinc')
 }
 h.flush('Откидной люк');
 moving.push({pivot:hatch,angle:-PI*.547,amount:0,k:x-.536,axis:'z',y:-.123,near:.704,center:z,name:hatch.name,hatch:true});
 nav.box(x,z,1.502,1.121);
}

function worktable(g,nav,moving){
 const {box,stick,rect,shadow,rand:r,line}=g,{x,z,w:width,d:len,y:base}=table19,c=0x8cab69;
 // Под ногами мелкие старые плитки в несколько рядов вдоль грядки.
 for(let i=0;i<7;i++)for(let j=0;j<12;j++){
  const X=5.217+i*.168+(j%2?.029:0),Z=-2.201+j*.172;
  if(X>6.31||Z>-.151&&X<5.48||X>5.301&&Z<-1.944)continue;
  box(X,.018,Z,r(.153,.165),r(.019,.031),r(.157,.171),tint(0xb5a28b,r(.72,1.05)),'painted',r(-.027,.027));
  if(r()<.16)line([[X-.08,.05,Z+.04],[X,.05,Z+.012],[X+.037,.05,Z-.076]],.0028,0x665444,4)
 }
 shadow(x,z,1.626,2.287,.055);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const u=x+s*.314,v=z+t*.601;
   box(u,.041,v,.059,.778,.062,tint(c,r(.86,1.04)),'plank');
   box(u,.04,v,.061,.148,.065,0x68513b,'iron');
   for(let j=0;j<13;j++){
    const P=[u+s*.0305,r(.193,.701),v+r(-.029,.024)];
    g.tri(P,add(P,[0,.001,.006]),add(P,[0,r(.009,.043),.003]),j%3===0?0x80533b:0xb9b398)
   }
   for(const y of [.25,.724])g.pole([u,y,v+t*.03],[u,y,v+t*.036],.006,0x563e30,7)
  }
  for(const y of [.21,.692]){
   const col=y>.3?c:0x766f51;
   box(x+s*.307,y,z,.045,y>.3?.106:.058,1.224,tint(col,.923),'plank');
   box(x,y,z+s*.596,.661,y>.3?.106:.062,.041,tint(col,.85),'plank')
  }
 }
 box(x,.792,z,.763,.041,1.371,0xa7ac8c,'plank');
 // Светлая поверхность с ромбами и волнистым свесом, кадры 151, 152, 165.
 const step=width/5;
 box(x,base-.011,z,width,.011,len,0xe4dcc5,'painted');
 for(let i=1;i<=5;i++)for(let j=1;j<=9;j++){
  const X=x+(i-3)*step,Z=z+(j-5)*.1571;
  rect(X,base+.0006,Z,.158,.153,tint(0xe5dfc8,r(.976,1.028)),'painted',0);
  if(i<5&&j<9)rect(X+.081,base+.0012,Z+.078,.037,.037,0x9e8972,'painted',PI*.25);
 }
 for(const axis of [0,1])for(const s of [-1,1]){
  const n=axis?5:9,w=axis?width:len,D=axis?len:width;
  const pt=(t,d,dw=0)=>axis?[x+t,base-d,z+s*(D/2+dw)]:[x+s*(D/2+dw),base-d,z+t];
  for(let i=0;i<n;i++){
   const h=r(.032,.052),color=tint(0xe6dec7,r(.96,1.03));
   for(let j=0;j<10;j++){
    const A=((i+j/10)/n-.5)*w,B=A+w/n/10;
    const low=v=>.009+h*Math.sin(PI*v/10)**.62;
    g.q(pt(A,0),pt(B,0),pt(B,low(j+1),.007),pt(A,low(j),.007),color,'painted');
    g.pole(pt(A,low(j),.007),pt(B,low(j+1),.007),.0016,0xb2987d,4);
   }
  }
 }
 nav.box(x,z,.789,1.392);
 // Оцинкованное ведро и привязанная к дужке верёвка хранятся на столе.
 wellBucket(g,nav,moving,x,base+.004,z);
 // Narrow rest along the wall facing the water.
 for(let Z of [-2.134,-.017,1.877]){
  box(3.993,.019,Z,.056,.36,.072,0x726556,'plank');
  stick([3.804,.351,Z],[4.09,.345,Z],.066,.078,0x6d614d);
  stick([3.857,.311,Z],[4.012,.128,Z],.046,.046,0x615843);
 }
 box(3.932,.386,-.091,.234,.046,4.667,0x8a7c69,'plank');
 box(3.961,.432,-.091,.012,.003,4.658,0x53483a);
 nav.box(3.923,-.09,.226,4.63,0,.106)
}
function byLane(g,nav,moving){
 const {box,stick,pole,cyl,q,shadow,rand:r,line}=g;
 // Boards under weathered sheets immediately behind the amelanchier.
 const A=-4.596,B=2.091,Z=15.055;
 for(let x of [-4.064,-1.331,1.591])box(x,.022,Z,.14,.114,1.331,0x564536,'plank');
 for(let k=0;k<8;k++){
  for(let i=0;i<6;i++){
   const z=Z-.554+i*.184;
   const y=.114+.047*k;
   const a=[A+r(.01,.47),y,z],b=[B-r(.11,.55),y+r(-.021,.027),z+r(-.04,.07)];
   if(i===0||i===5||k===7)slab(g,a,b,[0,0,1],[0,1,0],r(.167,.185),blend(0x6b5038,0xb5946c,r()),.056,.028);
   else stick(a,b,.172,.052,0x735638);
  }
 }
 for(let j=0;j<7;j++){
  let x=A+j*.947,z=Z+r(-.07,.031);
  corrugated(g,[x,.635,z+.654],[x,.456,z-.809],[1.033,0,r(-.034,.038)],7,.025,tint(0x938f89,r(.81,1.115)),{rows:1});
 }
 for(let x=A+.68;x<B;x+=1.395)stick([x,.629,Z+.526],[x,.489,Z-.804],.078,.042,0x665549);
 // № 149, 154 и V38. Перед горбылём стоят щит и прислонённые листы.
 box(.89,.053,14.168,2.362,.389,.067,0x84b898,'plank');
 for(const [X,W,T,H,color]of [[.17,1.005,13.968,.488,0xadaea5],[-.811,1.279,13.998,.439,0xbabeb6],[-2.041,1.246,13.906,.381,0xa9aaa7],[-3.329,1.146,13.874,.426,0xa1a59e]]){
  corrugated(g,[X,.025,T],[X-.053,H,T+.357],[-W,0,.042],8,.009,tint(color,r(.981,1.17)),{rows:1});
 }
 nav.box(-2.034,14.098,4.555,.292,0,.055);
 nav.box(-1.247,Z,6.616,1.548);
 shadow(-1.268,Z,8.31,2.339,.013);
 // Manure and compost corner seen in the July overhead sweep.
 const x=-8.686,z=15.326;
 // Вдоль аллеи два борта телеги поставлены один над другим. Проезда нет.
 for(let i=0;i<2;i++){
  sidePanel(g,[-7.066,0,16.717+i*.022],[-10.469,0,16.71+i*.015],.026+.727*i,.718,5,true);
  for(let x of [-7.14,-8.756,-10.395]){
   box(x,.024+i*.716,16.661,.084,.732,.074,0x683828,'iron');
   for(let y of [.073,.63])pole([x,.026+.73*i+y,16.62],[x,.026+.73*i+y,16.596],.014,0x4c3025,7)
  }
 }
 stick([-7.092,1.47,16.745],[-10.443,1.462,16.743],.123,.044,0x814437,'iron');
 sidePanel(g,[-10.469,0,16.71],[-10.388,0,14.238],.006,.724,4,true);
 for(let i=0;i<5;i++){
  stick([-10.384,.079+i*.124,14.24],[-7.113,.064+i*.119,14.27],.047,.118,tint(0x8e7562,r(.74,1.11)));
  stick([-7.088,.073+i*.152,14.27],[-7.066,.107+i*.141,16.682],.044,.149,tint(0x755241,r(.87,1.1)))
 }
 for(const u of [-10.389,-9.062,-7.133])box(u,0,14.202,.075,.839,.082,0x6a4835,'iron');
 // Между передними досками и высоким задним бортом остаётся свободный угол с бочкой.
 const height=(u,v)=>.26+.547*Math.exp(-1.29*((u-.251)**2+1.65*(v-.024)**2))+.036*Math.sin(4*u+3*v)+.113*v;
 for(let i=0;i<5;i++){
  stick([-9.442,.055+i*.119,15.54],[-9.486,.079+i*.129,16.593],.043,.124,tint(0x886853,r(.66,1.115)),'plank');
  stick([-10.349,.066+i*.127,15.549],[-9.469,.056+i*.121,15.561],.053,.124,tint(0x715542,r(.714,1.12)),'plank');
 }
 for(let i=0;i<3;i++)stick([-9.626,.613+i*.03,15.49],[-8.934,.734+i*.044,16.601],.292,.033,0x82705c,'plank',r(-.14,.11));
 let prev;
 for(let i=0;i<=22;i++){
  let ri=[];
  for(let j=0;j<=20;j++){
   let u=-1.682+i*.148,v=-1.066+.119*j;
   ri.push([x+u,height(u,v)+r(-.064,.118),z+v]);
   if(i*j)q(prev[j-1],prev[j],ri[j],ri[j-1],tint(0x5c3f23,r(.78,1.081)),'dirt')
  }
  prev=ri
 }
 for(let i=0;i<116;i++){
  let u=r(-1.457,1.479),v=r(-1.033,1.199),h=height(u,v)+.047;
  stick([x+u-.085,h,z+v],[x+u+r(.044,.183),h+r(-.045,.063),z+v+r(-.092,.087)],r(.004,.011),.005,tint(0xd9a465,r(.53,1.09)))
 }
 drum(g,-6.691,14.639,.024,0x824235,.328,.921,0);
 drum(g,-9.976,16.129,.193,0x803728,.315,.88,0);
 nav.box(x,z,3.51,2.501);nav.box(-6.689,14.639,.691,.664);
 // Loose spare corrugated sheets by the grass.
 for(let i=0;i<4;i++)corrugated(g,[-10.406,.264+i*.042,13.847],[-8.917,.046+i*.042,13.831],[0,0,-.908],6,.022,0x918b83,{rows:1});
 // Pale pointed pickets at the entrance between the bushes.
 function fencePart(f,l,h,k,y,c){
  let n=Math.round((h-l)/.176),w=(h-l)/n;
  for(let j=0;j<n;j++){
   let x=l+(j+.5)*w+.005*Math.cos(j*9.233),H=y+f.rand(-.025,.035)+.029*Math.sin(1.102*x);
   let C=tint(c,f.rand(.839,1.133));
   f.box(x,.082,k,.113,H-.082,.027,C,'plank');
   for(const s of [-1,1]){
    const v=k+s*.01361,t=.124+.203*Math.sin(x*2.377)**4,col=blend(C,0x655336,.48);
    f.q([x-.056,.082,v],[x+.055,.082,v],[x+.055,.128,v],[x-.056,t,v],col,'plank');
    for(let j=0;j<4;j++){
     const a=x+.047*Math.sin(j*2.438+x*7.413),b=.154+(H-.22)*Math.cos(x*1.462+j)**4;
     f.tri([a-.004,b,v],[a+.007,b,v],[a,b-.062,v],tint(col,.852+.165*Math.cos(j)))
    }
   }
   f.tri([x-.057,H-.001,k-.0135],[x+.057,H-.001,k-.0135],[x-.057,H+.106,k-.0135],C,'plank');
   f.tri([x-.057,H-.001,k+.0135],[x+.057,H-.001,k+.0135],[x-.057,H+.106,k+.0135],C,'plank');
   f.stick([x-.057,H+.103,k],[x+.055,H,k],.028,.006,0x897954);
   for(let Y of [.31,.888])f.pole([x,Y,k+.014],[x,Y,k+.017],.005,0x714931,5)
  }
  for(let h0 of [.266,.845])f.box((l+h)/2,h0,k-.038,h-l,.094,.043,c,'plank')
 }
 const [l,u,K]=pickets;
 // № 154 снят из сада, поэтому отрезок справа от калитки с дороги
 // читается слева на фотографии. До столба с другой стороны росла ирга.
 fencePart(g,l,u,K,1.155,0xb2ce9d);
 nav.wall('x',K,l,u,.107);
 box(u-.025,.005,K-.095,.093,1.322,.106,0x766045,'plank');
 for(const x of [4.006,5.049])nav.box(x,K,.093,.093,0,.114);
 const leaf=new THREE.Group();leaf.position.set(5.002,0,K);g.target.add(leaf);leaf.name='Калитка';
 let f=forms(leaf,g.materials,38);
 fencePart(f,-.958,.002,0,1.199,0xc2d7b2);
 f.stick([-.945,.889,-.084],[-.032,.273,-.084],.049,.112,0xbec9a4);
 f.box(-.859,.748,-.08,.191,.064,.023,0x645742,'iron');
 f.loop(-.881,.743,-.119,.053,.008,0x5c4a3e,'z',15,.77);
 for(let y of [.264,.855]){
  f.box(-.108,y,.021,.203,.037,.012,0x604b37,'iron');
  f.cyl(-.013,y-.033,.032,.012,.101,0x50473c,8);
  for(let x of [-.186,-.077])f.pole([x,y,.021],[x,y,.034],.007,0xbc9566,6)
 }
 for(let j=0;j<5;j++){
  const x=-.862+j*.19;
  for(let i=0;i<24;i++){
   let y=f.rand(.105,1.181),l=f.rand(.003,.048),d=f.rand(-.036,.042);
   f.tri([x+d,y,-.014],[x+d+.005,y+l,-.014],[x+d-.005,y+.006,-.014],0x918c6a)
  }
 }
 f.flush('Калитка');
 moving.push({pivot:leaf,angle:PI*.511,amount:0,k:K,axis:'x',y:0,center:4.511,name:'Калитка'});
 for(let X of [4.01,5.038]){
  box(X,0,K,.082,1.346,.083,0x847b5b,'plank');
  box(X,1.343,K,.093,.019,.093,0x73604d,'iron')
 }
 // Выход на обочину без ряда столбиков вдоль места для машины.
 g.patch([[4.046,17.811],[4.977,17.884],[5.013,18.451],[5.106,19.028],[5.279,19.422],[5.161,19.583],[4.735,19.644],[4.308,19.571],[3.844,19.532],[4.022,18.761]],.034,0xbca98a,'dust',1.08);
 for(let j=0;j<3;j++)box(4.506+j*.021,.021,18.154+j*.488,.904,.038,.472,tint(0xa9a58f,r(.86,1.116)),'gravel',j*.037-.03);
}
export function yard(g,nav,moving){
 tank(g,nav,moving);well(g,nav,moving);worktable(g,nav,moving);
 drum(g,-4.046,-2.871,.031,0x568253,.286,.844,.714);nav.box(-4.046,-2.871,.566,.572,0,.075);
 drum(g,2.153,-13.267,.024,0x739351,.301,.911,.922);nav.box(2.151,-13.27,.599,.591);
 byLane(g,nav,moving);
 g.flush('Колодец, стол, бак, бочки и аллея')
}
