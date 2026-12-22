import {PlaneGeometry,Group} from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {PI,TAU,add,tint,forms} from './forms.js';
import {plane,strip,frame,curtains,panel,splitWall} from './craft.js';
import {H,stovePoint} from './house-plan.mjs';
import {floor as F,upstairs as U,base,local} from './plan.js';
import {pail,jar,cup,legs,table,frameArt} from './props.js';
import {cushion} from './upholstery.js';

function drape(g,axis,k,a,b,y,t,c,bands=false){
 const p=plane(axis,k),N=Math.ceil((b-a)*119),w=b-a;
 function point(j,v){
  const u=j/N,phase=j*.612+.51*Math.sin(5*u+v*PI)+.19*v;
  const depth=Math.sin(phase)*(.034-.009*v)+.005*Math.cos(2*phase);
  return p(a+u*w-.018*Math.sin(j*.106)*(1-v),
    y+(t-y)*v-.012*Math.sin(j*.267)*(1-v),
    depth+.029*Math.sin(PI*v)+.004*Math.sin(u*26+3*v))
 }
 const levels=Array.from({length:17},(_,i)=>i/16);
 if(bands)for(let i=0;i<4;i++){
   const h=(.072+i*.258)/(t-y);levels.push(h,h+.022,h+.052,h+.069);
 }
 levels.sort((a,b)=>a-b);
 for(let i=0;i<N;i++){
  const l=i*w/N,r=(i+1)*w/N;
  for(let j=1;j<levels.length;j++){
   const u=levels[j-1],v=levels[j],a=u*(t-y),b=v*(t-y);
   const stripe=(.5*(a+b)+.186)%.258;
   const color=bands&&stripe<.069*(t-y)?(stripe>.022*(t-y)&&stripe<.052*(t-y)?0xd39856:0xbb6b34):c;
   g.q(point(i,u),point(i+1,u),point(i+1,v),point(i,v),tint(color,.9+.102*Math.sin(i*.61)),'felt',[l,a,r,a,r,b,l,b]);
  }
  if(i%7===1)g.loop(...point(i,1),.018,.0035,0xb19d7f,axis,10,1.15)
 }
}
function stove(parent,nav){
 const S=H.stove,body=new Group();body.name='Буржуйка у лестницы';
 body.position.set(S.x,0,S.z);body.rotation.y=-S.bearing;
 parent.target.add(body);
 const g=forms(body,parent.materials,129),{box,cyl,pole,shadow}=g;
 const x=0,z=0,{w,d,h,leg,r}=S,b=F+.012,T=F+h,A=x-w*.5,B=x+w*.5,L=z-d*.5,R=z+d*.5;
 // Под топкой лежит тонкий лист. Между ним и корпусом хорошо видно четыре ножки.
 box(x+.091,F+.002,z,.997,.009,.714,0x6f6c63,'iron');
 for(let a of [A-.048,B+.235])for(let k of [z-.31,z+.31])cyl(a,F+.01,k,.007,.003,0x393b39);
 shadow(x+.017,z,.938,.648,F+.014);
 for(let a of [A+.037,B-.037])for(let k of [L+.029,R-.029]){
  const xx=a+(a<x?-.009:.009),zz=k+(k<z?-.006:.006);
  pole([xx,b,zz],[a,b+leg+.023,k],r,0x3c322e,10,r,'iron');
  cyl(a,b+leg-.008,k,.013,.031,0x2f2929,10,.014,'iron');
  shadow(xx,zz,.13,.122,F+.017)
 }
 const rb=b+leg;
 box(x,rb,z,w,T-rb-.011,d,0x433f40,'iron');
 // Welded steel, with the heat-blued top and the rust bloom below the flue.
 box(x,T-.014,z,w+.012,.014,d+.014,0xe0d4c4,'coalTop');
 for(const k of [L,R]){
  box(x,rb+.013,k,w-.016,T-rb-.031,.005,0xc5c7d2,'coalTop');
  for(let u of [T-.019,rb+.006])pole([A,u,k],[B,u,k],.0034,0x363335,6,.0034,'iron');
  for(let a of [A+.005,B-.005])cyl(a,rb+.002,k,.0033,T-rb-.017,0x706152,6,.002,'iron')
 }
 box(A,rb+.004,z,.009,T-rb-.018,d-.009,0x342e2b,'iron');
 for(let [y,h,D]of [[rb+.039,.078,.198],[rb+.168,.234,.272]]){
  box(B+.002,y-.008,z,.017,h+.021,D+.022,0x272626,'iron');
  box(B+.015,y,z,.014,h,D,0xf2e4d3,'coalTop');
  for(let v of [y+.014,y+h-.032]){
   box(B+.031,v,z-D/2+.038,.006,.024,.075,0x605650,'iron');
   cyl(B+.029,v-.002,z-D/2+.003,.007,.032,0x705d53,8,.007,'iron');
   pole([B+.034,v+.013,z-D/2+.057],[B+.042,v+.013,z-D/2+.057],.005,0x8c8073,7)
  }
  const u=y+.55*h,k=z+D/2-.022;
  pole([B+.016,u,k],[B+.067,u,k],.007,0x3d3430,9);
  pole([B+.066,u,k-.083],[B+.066,u,k+.032],.0078,0x433632,9);
  pole([B+.066,u,k-.092],[B+.066,u,k-.048],.011,0x312922,8);
  box(B+.033,u-.016,k+.042,.025,.037,.009,0x594036,'iron')
 }
 const X=-S.offset,Z=0;
 for(let i=0;i<4;i++)cyl(X,T+.0004+i*.0004,Z,.111-i*.011,.001,[0x5b4134,0x57372e,0x372d29,0x45322a][i],26,.11-i*.011,'iron');
 cyl(X,T+.001,Z,.074,.059,0xf4d1b1,23,.062,'oldPipe');
 cyl(X,T+.032,Z,.058,U-T-.018,0xffefda,28,.058,'oldPipe');
 for(let y of [T+.047,H.ceiling-.074])cyl(X,y,Z,.061,.019,0x614836,22,.06,'iron');
 box(X,H.ceiling-.017,Z,.354,.016,.361,0x8b7868,'iron');
 for(let i of [-1,1])for(let j of [-1,1])cyl(X+.147*i,H.ceiling-.022,Z+.149*j,.005,.005,0x3a342c);
 g.flush('Корпус, подставка и труба');
 // По узким поперечным сечениям корпуса остаётся проход к двери кладовки.
 for(let i=0;i<6;i++){
  const [px,pz]=stovePoint((i-2.5)*w/6+.014,0);
  nav.box(px,pz,w/6+.149,d*.93,0,.092)
 }
}
function bedroom(g,nav){
 const {box,cyl,pole,loop,shadow,line,rect,oval,stick,q}=g;
 // Три звезды и непрерывная кайма. Геометрия поля по плоскости пола на № 137.
 const rx=2.409,rz=-.354,rw=.794,rd=.45,e=.211,ry=F+.009;
 rect(rx,ry-.002,rz,2*(rw+e)+.018,2*(rd+e)+.015,0x772a21,'felt');
 q([rx+rw,ry,rz-rd],[rx+rw,ry,rz+rd],[rx-rw,ry,rz+rd],[rx-rw,ry,rz-rd],0xfff7e4,'rugred',[0,1,1,1,1,-2,0,-2]);
 for(const side of [-1,1])for(const long of [false,true]){
  const d=long?rw:rd,t=long?rd:rw,n=long?3.4:2;
  const P=(sign,v)=>long?[rx+sign*(d+v*e),ry,rz+side*(t+v*e)]:[rx+side*(t+v*e),ry,rz+sign*(d+v*e)];
  q(P(-1,0),P(-1,1),P(1,1),P(1,0),0xfff8ee,'rugedge',[0,0,1,0,1,n,0,n]);
  for(const v of [0,1])pole(P(-1,v),P(1,v),.0033,v?0x902a1a:0xc79b5d,5)
 }
 // Кровать с узкой полоской на покрывале и лаковым щитком у изголовья.
 const place=id=>{const p=H.furniture[id];nav.box(...p,0,.109);return p};
 let [x,z,w,d]=place('bed');
 shadow(x,z,w+.618,d+.432,F+.015);
 legs(g,x,F,z,w-.082,d-.048,.229,0x54301c);
 box(x,F+.186,z,w-.039,.097,d-.037,0x834021,'plank');
 box(x,F+.273,z,w,.054,d,0x653624,'plank');
 box(x+w/2,F+.096,z,.047,.676,d+.026,0x653223,'plank');
 box(x+w/2-.026,F+.383,z,.007,.378,d+.02,0xde9d7c,'veneer');
 cushion(g,x-.014,F+.292,z,w-.015,d-.018,.164,0xfff9e7,'stripe',.071);
 for(let s of [-1,1])line([[x-.935,F+.398,z+s*.449],[x-.871,F+.452,z+s*.46],[x+.906,F+.452,z+s*.46]],.007,0xd7bd94);
 [x,z,w,d]=place('chest');
 shadow(x,z,w+.399,d+.473,F+.016);
 for(let s of [-1,1])for(let a of [-1,1])cyl(x+s*(w/2-.052),F,z+a*(d/2-.06),.019,.153,0x714125,8,.029,'plank');
 const face=x-w*.5;
 box(x,F+.132,z,w,.478,d,0x673722,'plank');
 box(x,F+.602,z,w+.026,.042,d+.017,0x874425,'plank');
 box(x+w/2,F+.624,z,.017,.086,d,0x81452d,'plank');
 for(let [a,k,D,h]of [[F+.151,z+.249,.401,.447],[F+.151,z-.216,.505,.318],[F+.478,z-.216,.505,.117]]){
  box(face-.014,a,k,.032,h,D,0x90432b,'plank');
  box(face-.034,a+.001,k,.009,h-.007,D-.012,0xffeace,'veneer')
 }
 box(face-.048,F+.424,z-.215,.016,.054,.045,0x302322);
 pole([face-.05,F+.456,z-.214],[face-.069,F+.456,z-.214],.009,0x8f8268,8);
 loop(face-.067,F+.433,z-.214,.021,.0036,0x393020,'x',13);
 rect(x,F+.648,z,w+.01,d-.019,0xfffbeb,'lace',0,w,d);
 for(let i=0;i<21;i++)oval(face-.02,F+.649,z-d/2+.026+i*.044,.019,.009,.026,0xf5ead9,'felt',7,4);
 // Узкий пояс деревянных планок сверху и открытая проводка за перилами (128 и 129).
 const X=H.inner-.013,Z=-1.611,T=H.stop-.016,cap=H.ceiling-.178;
 for(let i=0;i<35;i++){
  const v=-T+(i+.5)*2*T/35;
  box(X+.003,cap,v,.023,.176,2*T/35-.002,tint(0x995628,g.rand(.825,1.09)),'oiled');
 }
 box(X-.008,cap-.012,0,.019,.019,2*T,0x74482a,'plank');
 for(let i=0;i<8;i++){
  const xx=H.flight.head+.107+(i+.5)*.181;
  box(xx,cap,T,.18,.178,.031,tint(0xae7342,g.rand(.847,1.081)),'oiled')
 }
 for(let v of [-T+.025,T-.025])box(X-.017,F,v,.061,H.ceiling-F,.054,0x93552e,'oiled');
 line([[X-.018,2.404,-1.359],[X-.025,cap-.051,-1.359],[X-.026,cap-.028,-1.314],[X-.025,cap-.022,-.695],[X-.026,cap-.023,.216],[X-.027,cap-.021,2.014],[X-.034,cap-.032,2.113],[X-.094,cap-.022,2.127],[2.267,cap-.024,2.128]],.0088,0x676455,9);
 for(let z of [-1.281,-.947,-.481,.037,.531,1.151,1.712,1.992]){
  box(X-.029,cap-.043,z,.029,.036,.012,0x8d8878,'iron');
  pole([X-.044,cap-.012,z],[X-.047,cap-.012,z],.005,0x44372a,6)
 }
 pole([X+.017,2.035,Z],[X-.057,2.035,Z],.086,0x3d312f,16);
 for(let e of [-1,1]){
  const v=Z+e*.087;
  line([[X-.041,2.023,Z],[X-.092,1.957,v],[X-.151,2.011,v],[X-.151,2.088,v]],.014,0x322520);
  cyl(X-.149,2.068,v,.044,.019,0x4b3731,13,.058);
  cyl(X-.149,2.086,v,.019,.092,0xd0b99b);
  oval(X-.15,2.213,v,.017,.059,.017,0xede4cc)
 }
 line([[X-.089,2.035,Z],[X-.102,1.718,Z+.034],[X-.092,1.483,Z+.071]],.004,0x463929);
 line([[X-.018,2.403,-1.359],[X-.012,2.25,-1.362],[X-.019,1.453,-1.359]],.0095,0x51402d);
 box(X,1.418,-1.359,.047,.076,.123,0xe0d7c5);
 for(let a of [-1,1]){
  const z=-1.359+.03*a;
  pole([X-.022,1.454,z],[X-.035,1.454,z],.022,0x908a7a,16);
  for(let v of [-.007,.007])pole([X-.035,1.454+v,z],[X-.037,1.454+v,z],.003,0x171513,7)
 }
 stove(g,nav)
}
function clothHooks(g,x,y,z,col=0x183c72,w=.34,h=.693,axis='x'){
 const p=plane(axis,axis==='x'?z:x),a=axis==='x'?x:z,d=-1;
 g.pole(p(a,y),p(a,y,-.073),.013,0xb09974,7);
 g.line([p(a-w*.5,y-.108,-.064),p(a,y-.031,-.064),p(a+w*.5,y-.108,-.064),p(a-w*.5,y-.108,-.064)],.01,0x69503a);
 for(let i=0;i<10;i++){
  const P=(i,v)=>{
   const u=i/10-.5;
   return p(a+u*w*(v===0?.41:v===1?1.14:1),y-(v===0?.024:v===1?.131:h)+.02*Math.sin(i*.83),-.107+.031*Math.cos(i*1.55)-v*.012);
  };
  for(let j=0;j<2;j++)g.q(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),tint(col,g.rand(.90,1.11)),'felt');
 }
}
function wallLamp(g,x,y,z){
 g.cyl(x,y-.036,z,.059,.036,0xddd0b8);
 g.cyl(x,y-.09,z,.037,.061,0xaa9067);
 g.oval(x,y-.146,z,.063,.083,.063,0xffecc5,'light',16,9);
}
// Полотенца висят на одной петле. Направление складок и косых полос
// определяется положением этой петли, а не ориентацией стены.
function towel(g,axis,k,u,y,len,w,stripe=true){
 const p=plane(axis,k),cols=[0xece7de,0x27394f,0x91b8ba,0xfffade,0xb9614a,0xe7d3a4,0x287687,0xe7e4d1,0x5c728e];
 const P=(i,j)=>{
  const s=i/10-.5,t=j/25;
  return p(u+w*(s*(.142+t*.9)+.083*t),y-t*len+.116*t*s+.03*t*Math.cos(s*7.3),
  -.032-.046*t+(.013+.012*t)*Math.sin(i*1.763-.25*t));
 };
 for(let i=0;i<10;i++)for(let j=0;j<25;j++)g.q(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),
  tint(stripe?cols[j%9]:0x46c7dc,.91+.119*Math.cos(i*1.76)),'felt');
}
function sittingRoom(g,nav){
 const {box,pole,shadow,rect,oval,cyl,line}=g,f=H.furniture;
 // Снимок 130. Спинка стоит вдоль перегородки, край подлокотника
 // не перекрывает сквозной проход во вторую комнату.
 let [x,z,w,d]=f.firstSofa;
 shadow(x,z,w+.27,d+.37,F+.015);
 legs(g,x,F,z,w-.075,d-.095,.176,0x62341e);
 box(x,F+.099,z,w-.023,.17,d-.05,0x79533c,'plank');
 for(let s of [-1,1]){
  cushion(g,x-.048,F+.232,z+s*(d-.205)/4,w-.098,(d-.209)/2,.185,0xfff8eb,'sofa');
  cushion(g,x+.209,F+.405,z+s*(d-.205)/4,.162,(d-.209)/2,.466,0xffeddb,'sofa',.069,.099);
  cushion(g,x,F+.123,z+s*(d-.099)/2,w-.008,.101,.394,0xb79680,'twill');
  cushion(g,x,F+.468,z+s*(d-.098)/2,w-.014,.117,.062,0xd9bcaa)
 }
 nav.box(x,z,w,d);
 frameArt(g,H.east-.076,2.184,-1.536,.606,.425,-1);
 const [wl,wr,,top]=H.windows.parlour;
 for(let a of [wl-.155,wr-.053]){
  drape(g,'x',-H.stop+.222,a,a+.201,1.428,top+.056,0xdf9952,true);
 }
 // Два отделения буфета, выдвижные ящики, полочка с чайником.
 [x,z,w,d]=f.buffet;
 const front=x+w/2,back=x-w/2,work=F+.823,A=z-d/2,B=z+d/2;
 shadow(x,z,w+.27,d+.19,F+.018);
 box(x,F,z,w-.061,.088,d-.036,0x665243,'plank');
 box(x-.016,F+.088,z,w-.038,.707,d-.02,0xc4bda9,'painted');
 box(x,work-.033,z,w,.033,d,0xc1dddc,'painted');
 box(back+.015,work,z,.03,.598,d-.015,0xc9c7b9);
 for(let k of [A+.017,B-.017])box(back+.171,work,k,.342,.585,.021,0xe9e4d8,'painted');
 box(back+.168,work+.263,z,.336,.023,d-.043,0xd6d8cd,'painted');
 box(back+.158,work+.58,z,.316,.702,d-.021,0xe9dfcf,'painted');
 for(let [X,y,h,col,offset]of [[front-.021,F+.093,.549,0xb6c9bf,.466],[front-.021,F+.648,.132,0xc2dbd5,.062],[back+.324,work+.581,.697,0xd5e1dd,.048]]){
  for(let sign of [-1,1]){
   box(X,y,z+sign*d*.246,.023,h,d*.485,col,'painted');
   const T=z+sign*.061;
   pole([X+.009,y+offset,T],[X+.03,y+offset,T],.009,0x948e78,7);
   oval(X+.034,y+offset,T,.013,.011,.024,0x766e54,'painted')
  }
 }
 let X=back+.246,Z=z+.139;
 oval(X,work+.068,Z,.099,.075,.102,0xbbb2a3,'zinc',32,16);
 cyl(X,work+.003,Z,.062,.013,0x675446,32,.075,'iron');
 cyl(X,work+.124,Z,.074,.012,0x877562,32,.064,'zinc');
 cyl(X,work+.136,Z,.065,.013,0xc9bda9,32,.039,'zinc');
 cyl(X,work+.149,Z,.011,.014,0x3a2a23,16,.02);
 cyl(X,work+.162,Z,.02,.005,0x41342a,16,.017);
 for(let i=0;i<12;i++){
  const P=t=>[X,work+.065+.092*t,Z-.081-.03*Math.sin(PI*t*.81)-.065*t];
  const R=t=>.032-.018*t+.004*Math.pow(t,6);
  pole(P(i/12),P((i+1)/12),R(i/12),0xc1b9aa,18,R((i+1)/12),'zinc')
 }
 g.loop(X,work+.12,Z,.098,.009,0x302622,'x',34,1.021);
 cup(g,back+.18,work,z+.361,0xf2eed8);
 nav.box(x,z,w,d);
 const center=-.411,mid=-.518;
 rect(center,F+.01,mid,.89,3.219,0x9d6141,'felt');
 for(let i=0;i<38;i++)rect(center,F+.012,mid-1.592+i*.085,.875,.004,0x7b442c);
 for(let s of [-1,1])for(let j=0;j<7;j++)rect(center+s*(.437-.016*j),F+.013,mid,.015,3.215,[0x326558,0x744032,0xb99654,0x4a693a,0x653527,0xc39969,0x622b1c][j]);
 [x,z,w,d]=f.dining;
 table(g,x,F,z,w,d,.754,0x6a4031,true);
 shadow(x,z,w+.236,d+.469,F+.018);
 nav.box(x,z,w,d);
 for(let s of [-1,1]){
  const k=z+s*.701;
  table(g,x,F,k,.388,.35,.424,0x78482f);
  for(let e of [-1,1])box(x+e*.17,F+.402,k+s*.152,.035,.509,.04,0x653b2a,'plank');
  box(x,F+.77,k+s*.152,.371,.146,.038,0x7a4728,'plank');
  box(x,F+.442,k+s*.152,.023,.348,.028,0x714124,'plank');
  nav.box(x,k,.388,.35)
 }
 // Снимок 064 и видео из комнаты. У шкафа четыре лакированные створки,
 // две нижние секции и ручки, на которые набрасывали полотенца.
 [x,z,w,d]=f.wardrobe;
 const face=z-d/2,high=H.ceiling-.108;
 shadow(x,z,w+.296,d+.278,F+.011);
 box(x,F,z,w-.044,.083,d-.037,0x4b281c,'plank');
 box(x,F+.083,z+.014,w,high-F-.083,d-.028,0x60361e,'plank');
 for(let j=0;j<4;j++){
  const X=x+(j-1.5)*w/4,y=F+.53;
  box(X,y,face+.014,w/4-.006,high-y-.012,.028,tint(0xf9ddc3,1-.043*(j%3)),'veneer');
  const a=X+(j%2?-.162:.162);
  pole([a,F+1.119,face],[a,F+1.119,face-.033],.011,0x584336,9);
  oval(a,F+1.119,face-.033,.019,.019,.011,0x794f37,'painted');
  if(j===0||j===3)towel(g,'x',face-.002,a,F+1.132,.697,.222,j===0)
 }
 for(let sign of [-1,1]){
  const X=x+sign*w*.25;
  for(let [b,h]of [[F+.081,.357],[F+.447,.073]])box(X,b,face+.014,w/2-.006,h,.028,0xecd2bc,'veneer');
  cyl(X,high+.001,z,.047,.021,0xd4c6a8);
  box(X,high+.003,z,w*.408,.05,.269,sign>0?0xece2ce:0x806049,'felt');
  box(X,F+.443,face-.003,w*.494,.006,.006,0xeac090,'painted');
  oval(X,F+.401,face-.013,.016,.017,.012,0xa99072,'painted')
 }
 line([[x-.362,F+1.12,face-.051],[x-.157,F+.668,face-.07],[x-.324,F+.598,face-.075],[x-.362,F+1.12,face-.051]],.006,0x673e21);
 cushion(g,x-.251,F+.45,face-.084,.202,.062,.175,0xdfd6bf);
 box(x-.256,F+.572,face-.119,.058,.032,.01,0xe8b045,'painted');
 nav.box(x,z,w,d);
 [x,z,w,d]=f.coats;
 table(g,x,F,z,w,d,.416,0x734827);
 box(x,2.451,z,w,.035,d,0x78472d,'plank');
 for(let j=0;j<4;j++){
  let k=x+w*(j-1.5)/4;
  clothHooks(g,k,2.412,z+.038,[0x292935,0xb5c2ce,0xdad4b6,0x8a8e72][j],.212,.898+.051*(j%3));
  box(k,2.49,z,.158,.137,.265,[0x543836,0xaf8261,0xc1a087,0x3a2c20][j],'felt');
  cushion(g,k,F+.42,z,.174,.231,.142,[0x886754,0xd7937b,0xeee8cb,0xb7a9a2][j])
 }
 nav.box(x,z,w,d);
 const k=H.east-.058,m=-.452;
 pole([k,2.238,m],[k-.04,2.238,m],.117,0xcab48b,22);
 pole([k-.04,2.238,m],[k-.05,2.238,m],.102,0xfff4de,22);
 for(let j=0;j<12;j++){
  let t=TAU*j/12;
  box(k-.053,2.232+Math.cos(t)*.083,m+Math.sin(t)*.083,.007,.013,.008,0x4e3d2a)
 }
 line([[k-.058,2.285,m-.065],[k-.058,2.238,m],[k-.058,2.211,m+.049]],.005,0x372717);
 line([[H.west+.055,2.771,.646],[-.162,2.805,.646],[-.162,2.805,.042]],.009,0xe8dbca);
 wallLamp(g,-.162,2.805,.042);
}
function upperCurtain(g){
 const {q,box,pole,line}=g;
 const mid=(H.windows.upper[0]+H.windows.upper[1])/2,edge=H.landing.flat-.169;
 // Тюль на торце, две подобранные половины, узкая оборка и длинные края.
 for(const s of [-1,1]){
  const point=(t,v,hem=0)=>{
   const u=(.759-.026*v)*t,drop=Math.min(1,Math.max(0,(t-.768)/.232));
   const fold=Math.sin((t*11.8+.156*Math.sin(v*4+13*t))*PI+.192)*(.016+.018*v)+.008*Math.sin(t*27*PI);
   const sill=.942-.11*Math.sin(t*PI*1.217)-.709*Math.pow(drop,.361);
   const y=U+sill+(edge-.047-U-sill)*v+.009*Math.cos(t*28)+hem;
   const pull=.103*(1-v)*Math.sin(PI*t)+.033*(1-t)*Math.sin(Math.PI*v*.91);
   return [mid+s*(u-.061+pull),y,H.stop-.196+fold-.045*Math.sin(v*PI)*Math.cos(t*4)-.012*Math.cos(t*3)+s*.016];
  };
  for(let i=0;i<64;i++){
   const u=i/64,w=(i+1)/64,c=tint(0xf8fbfa,.931+.079*Math.cos(u*37));
   for(let j=0;j<12;j++){
    const v=j/12,t=v+1/12;
    q(point(u,v),point(w,v),point(w,t),point(u,t),c,'upperLace',[u*.718,v*1.52,w*.718,v*1.52,w*.718,t*1.52,u*.718,t*1.52])
   }
   const a=point(u,0),b=point(w,0);
   q(a,b,point(w,0,-.054+.008*Math.cos(i*1.91)),point(u,0,-.055+.008*Math.cos((i-1)*1.91)),0xfff8e8,'upperLace');
   g.stick(a,b,.003,.004,0xe5e2dd,'felt');
   const uv=[u*.718,0,w*.718,0,w*.718,.039,u*.718,.039];
   q(point(u,.057,.004),point(w,.057,.004),point(w,.057,-.042),point(u,.057,-.042),0xe4ebef,'upperLace',uv)
  }
 }
 // Штанга и кронштейны за резным подзором дальнего окна.
 const bar=H.stop-.188;
 pole([mid-.742,edge,bar],[mid+.741,edge,bar],.012,0x825333);
 for(let x of [mid-.718,mid+.719])line([[x,edge,H.stop],[x,edge,bar],[x,edge-.029,bar]],.012,0x795431);
 for(let j=0;j<23;j++)g.loop(mid-.673+j*.0612,edge-.021,bar,.02,.003,0xe3cb9a,'x',10,1.59);
 // На фото 138 жёлтая портьера собрана в самом конце прямой подшивки.
 // Штанга целиком в комнате, ткань расширяется только ниже наклонной кромки.
 const [a,b]=H.windows.balcony,z0=H.landing.back+.224,high=H.landing.flat-.112;
 pole([a-.074,high,z0],[b+.092,high,z0],.013,0xaf7e45,11);
 for(let x of [a-.043,b+.071]){
  box(x,high-.026,H.landing.back+.06,.043,.058,.034,0x875634,'plank');
  pole([x,high,H.landing.back+.076],[x,high,z0+.021],.012,0x8c633b,10);
  g.oval(x,high,z0+.021,.017,.017,.017,0xd1ac62,'painted')
 }
 function hanging(l,r,left,right,d,c,mat,n){
  const p=(i,v)=>{
   const u=i/n,f=1-Math.pow(1-v,5);
   const x=(1-f)*(l+(r-l)*u)+f*(left+(right-left)*u);
   return [x+.007*Math.sin(v*PI)*Math.sin(7*u),high-.035-v*(high-U-.094-.022*Math.sin(u*11.8)),z0+d+(.016+.015*v)*Math.sin(i*.986)+.015*Math.sin(PI*v)]
  };
  for(let i=0;i<n;i++){
   const u=i*(right-left)/n,r=u+(right-left)/n;
   for(let j=0;j<16;j++){
    const v=j/16,s=(j+1)/16;
    q(p(i,v),p(i+1,v),p(i+1,s),p(i,s),tint(c,.93+.077*Math.cos(i*.986)),mat,[u,1.91-v*1.91,r,1.91-v*1.91,r,1.91-s*1.91,u,1.91-s*1.91])
   }
   if(i%3===1){
    const [x,y,z]=p(i,0);
    g.loop(x,high-.01,z0,.017,.0035,0xdab785,'x',10,1.29);
    pole([x,high-.029,z0],[x,y-.003,z],.003,0xe6dac1,6)
   }
   g.stick(p(i,1),p(i+1,1),.009,.005,0xffefdd,'felt')
  }
 }
 hanging(a-.03,b+.043,a-.041,b+.039,-.025,0xf8fdff,'upperLace',47);
 hanging(a-.048,a+.11,a-.097,a+.115,.043,0xf1cd7e,'roseLace',13);
 hanging(b-.12,b+.051,b-.133,b+.073,.043,0xf3d58b,'roseLace',13);
}
function carpet(g){
 const l=H.landing.roomSide+.026,r=H.east-.067,x=(l+r)/2,z=.462,y=U+.012,a=-1.251,b=2.163;
 g.q([l,y,b],[r,y,b],[r,y,a],[l,y,a],0xffeacd,'rugflower',[0,1.15,2.74,1.15,2.74,-1.15,0,-1.15]);
 // Четверть центрального орнамента, видимая на снимке №139, отражена в обеих осях.
 const point=t=>{
  const radius=.443+.024*Math.cos(8*t)+.012*Math.sin(24*t);
  const u=radius*Math.cos(t),v=radius*Math.sin(t);
  return [[x+u,y+.002,z+v],[Math.abs(u)*2.05,Math.abs(v)*2.04]]
 };
 for(let i=0;i<104;i++){
  const [P,p]=point(i*TAU/104),[Q,q]=point((i+1)*TAU/104);
  g.tri([x,y+.002,z],P,Q,0xffeacd,'carpetCore',[0,0,...p,...q])
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let c=[0x482b21,0xaf916c,0x67352a][j];
   g.rect(x+s*((r-l)/2-.006-.012*j),y+.001,z,.011,b-a,c);
   g.rect(x,y+.001,s>0?b-.012*j:a+.012*j,r-l-.008,.011,c)
  }
 }
}
function upstairs(g,nav){
 const {box,cyl,oval,rect,shadow,stick,pole,line,q}=g;
 const item=id=>{
  const arr=H.furniture[id];nav.box(...arr,1,.102);return arr
 };
 carpet(g);upperCurtain(g);
 // Каркас с высокой спинкой и мягкие валики на подлокотниках, № 138.
 const Y=H.upstairsFurniture,seat=Y.seat,arm=Y.arm;
 let [x,z,w,d]=item('sofa');
 shadow(x,z,1.445,2.174,U+.02);
 legs(g,x,U,z,w-.057,d-.084,.14,0x583322);
 box(x,U+.103,z,w-.026,.153,d-.023,0xae826e,'twill');
 cushion(g,x+.012,U+.196,z,w-.027,d-.144,seat-.196,0xf1d5c3,'twill',.076);
 let farBack;
 for(const s of [-1,1]){
  const zz=z+s*(d-.152)/4;
  farBack=cushion(g,x-.238,U+seat-.041,zz,.173,(d-.154)/2-.005,Y.sofa-seat+.041,0xeac3ac,'twill',.043,-.069);
  const v=z+s*(d-.075)/2;
  cushion(g,x+.004,U+.136,v,w-.009,.076,arm-.141,0xe1bca8,'twill',.027);
  box(x,U+arm-.022,v,w+.008,.023,.074,0xddd4bd,'painted');
  stick([x+w*.5,U+.214,v],[x+w*.5,U+arm-.006,v],.061,.014,0xe7d6bd,'painted');
  line([[x+.386,U+seat-.041,v-.048*s],[x+.327,U+seat-.003,v-.048*s],[x-.121,U+seat-.003,v-.048*s]],.0042,0xdfb79b);
  for(let i=0;i<3;i++)shadow(x-.30+i*.271,v,.216,.203,U+.024,.45);
 }
 // Тёмный след на светлой спинке и кант края сиденья.
 const spot=(a,h)=>add(farBack(h+.041,.614+a-(d-.152)/4),[.0038,0,0]);
 for(let i=0;i<22;i++){
  const a=i*TAU/22,b=(i+1)*TAU/22;
  const p=t=>spot(.041*Math.cos(t),.189+.054*Math.sin(t));
  g.tri(spot(0,.189),p(a),p(b),0x692e13,'stain')
 }
 q(spot(-.01,.026),spot(.013,.026),spot(.038,.18),spot(-.037,.181),0x935932,'stain');
 line([[x+.397,U+.274,z-d*.5+.08],[x+.397,U+.271,z],[x+.397,U+.272,z+d*.5-.08]],.0025,0xbc9180);
 [x,z,w,d]=item('tea');
 shadow(x,z,w+.389,d+.418,U+.02);
 const top=Y.table;
 legs(g,x,U,z,w-.071,d-.083,top-.022,0x805135,.031);
 box(x,U+top-.026,z,w,.023,d,0x6f3929,'plank');
 box(x,U+top-.005,z,w+.005,.006,d+.005,0x703d2d,'veneerTop');
 for(let s of [-1,1])box(x+s*(w*.5-.065),U+top-.196,z,.027,.026,d-.14,0x936039,'plank');
 [x,z,w,d]=item('armchair');
 shadow(x,z,1.194,1.237,U+.021);
 legs(g,x,U,z,.656,.734,.116,0x392821);
 cushion(g,x,U+.081,z,.74,.754,.205,0x302922,'leather');
 cushion(g,x+.051,U+.24,z,.657,.645,.194,0xf6e7da,'armcloth',.077);
 // Непрерывная обивка, округлая верхняя кромка, боковины и шнур по шву.
 const back=(a,t,off=0)=>{
  const r=.264+.064*Math.sin(t*PI*.89)+.014*t;
  const crown=.066*(1-Math.sqrt(Math.max(0,1-a*a)));
  return [x-.148-.115*t+.077*a*a+.041*Math.sin(t*PI)-off,
          U+.253+t*(Y.chair-.253-crown),z+a*r];
 };
 const N=36,J=17;
 for(let i=0;i<N;i++)for(let j=0;j<J;j++){
  const u=i/N,v=(i+1)/N,a=j/J,b=(j+1)/J;
  const P=back(2*u-1,a),Q=back(2*v-1,a),R=back(2*v-1,b),S=back(2*u-1,b);
  const A=back(2*u-1,a,.113),B=back(2*v-1,a,.113),C=back(2*v-1,b,.113),D=back(2*u-1,b,.113);
  q(P,Q,R,S,0xfff8ee,'armcloth',[u*.416,a*.534,v*.416,a*.534,v*.416,b*.534,u*.416,b*.534],null,[.7+.31*a,.7+.31*a,.7+.31*b,.7+.31*b]);
  q(A,B,C,D,0x53433a,'leather');
  if(i===0)q(P,S,D,A,0x5a4a3d,'leather');
  if(i===N-1)q(Q,R,C,B,0x5a4a3d,'leather');
  if(j===J-1){
   const mid=(p,q)=>[(p[0]+q[0])/2,p[1]+.021,p[2]];
   const E=mid(R,C),F=mid(S,D);
   q(S,R,E,F,0xc5ae95,'armcloth');q(F,E,C,D,0x574039,'leather');
   pole(E,F,.005,0x40342c,5)
  }
 }
 for(const s of [-1,1]){
  const l=z+.328*s,axis=[x+.345,U+.562,l];
  cushion(g,x+.013,U+.146,l,.651,.118,.377,0x443a31,'leather',.044);
  const profile=[[.366,.226],[.352,.381],[.351,.493],[.372,.549],[.36,.597],[.321,.626],[.22,.629],[.071,.639],[-.084,.654],[-.177,.673]];
  for(let i=1;i<profile.length;i++){
   let A=profile[i-1],B=profile[i];
   for(const edge of [-1,1])pole([x+A[0],U+A[1],l+edge*.061],[x+B[0],U+B[1],l+edge*.061],.0048,0x826657,6,.0044,'leather')
  }
  pole(axis,[x-.197,U+.59,l],.074,0x53463c,20,.081,'leather');
  oval(...axis,.036,.071,.072,0x4d4136,'leather',16,10);
  g.loop(axis[0]+.031,axis[1],axis[2],.027,.0063,0x30241d,'x',19);
  line([[x+.345,U+.227,l],[x+.321,U+.369,l],[x+.297,U+.55,l]],.049,0x55463c,9,'leather');
 }
 [x,z,w,d]=item('cabinet');
 shadow(x,z,w+.541,d+.523,U+.02);
 box(x,U+.022,z,w,Y.cabinet-.036,d,0x60301e,'plank');
 for(const s of [-1,1]){
  const m=z+s*(d-.004)*.25;
  box(x-w/2-.017,U+.044,m,.036,Y.cabinet-.058,d/2-.004,0xf8ebe2,'veneer');
 }
 const pos=x-w/2-.047;
 box(pos,U+.929,z+.031,.017,.053,.029,0x8b8c7f,'painted');
 pole([pos,U+.956,z+.031],[pos-.028,U+.956,z+.031],.007,0xddd6bd,9);
 pole([pos-.028,U+.956,z+.031],[pos-.028,U+.944,z+.104],.006,0xc6c7b8,9);
 box(x,U+Y.cabinet-.016,z,w+.026,.021,d+.022,0x743b28,'plank');
}
function ironDoor(g,x,y,z,w,h){
 const {box,cyl,pole,line}=g,f=z-.018;
 box(x,y-.006,z-.004,w+.01,h+.013,.009,0x282a29,'iron');
 box(x,y,f,w,h,.016,0x60696b,'zinc');
 const top=y+h,l=x-w/2,r=x+w/2;
 for(let s of [-1,1]){
  const m=s*(h>.23?.572:.885);
  for(let k=y-.27;k<top+.27;k+=(h>.23?.032:.031)){
   const a=Math.max(l+.006,x+((m>0?y+.005:top-.005)-k)/m),b=Math.min(r-.006,x+((m<0?y+.005:top-.005)-k)/m);
   if(b<=a)continue;
   const p=(u,t)=>[u,k+m*(u-x)+t,f-.0083];
   g.stick(p(a,0),p(b,0),.003,.0033,0x363a3a,'iron');
   line([p(a,.0025),p(b,.0025)],.0011,0x878684,4)
  }
 }
 for(let v of [y+.028,top-.056]){
  box(r-.008,v,f-.009,.06,.04,.009,0x484b4a,'iron');
  cyl(r-.001,v-.011,f-.024,.009,.062,0x777976,10,.008,'iron');
  for(let j of [v-.005,v+.042])cyl(r-.001,j,f-.024,.011,.009,0x5a5952,9);
  pole([r-.029,v+.019,f-.015],[r-.029,v+.019,f-.024],.006,0x787b77,9)
 }
 const m=y+h*.50;
 pole([x-.014,m,f-.023],[x-.014,m,f-.051],.011,0x565852,10);
 pole([x-.014,m,f-.049],[x-.014,m,f-.058],.015,0x969389,13,.008,'iron');
 box((x+l)*.5-.016,m-.009,f-.031,w*.50+.026,.018,.009,0x3c3b38,'iron');
 box(l-.016,m-.022,f-.007,.021,.052,.017,0x4b5356,'iron');
 line([[l+.019,m-.029,f-.014],[l+.019,m-.026,f-.052],[l+.015,m+.035,f-.051],[l+.014,m+.041,f-.011]],.0054,0x959089,8);
 line([[l+.04,m,f-.032],[l+.04,m+.013,f-.066],[l-.009,m+.013,f-.073]],.0087,0x282b2a,9)
}
function bathStove(g,nav){
 const {box,cyl,pole,shadow,loop,q,oval,line}=g;
 const {x,z,w,d,h}=H.heater,L=x-w/2,R=x+w/2,V=z-d/2,B=z+d/2;
 const T=F+h,Y=F+.037,f=F+.475;
 // Стальной лист с отогнутым у стены краем. Свет в бане падал справа от камеры.
 box(x-.181,Y-.002,V-.065,1.057,.008,1.019,0x959696,'zinc');
 box(Math.min(R+.075,H.west-.064),Y,V-.139,.012,.472,.517,0x9ba2a9,'zinc');
 shadow(x-.145,V-.043,1.64,1.046,Y+.011);
 box(x,Y+.01,z+.049,w,T-Y-.014,d-.098,0x777e7e,'zinc');
 box(x,T-.017,z,w+.008,.017,d+.006,0x484947,'iron');
 box(x,Y+.006,V+.048,w,f-.092-Y,.1,0x686d6f,'iron');
 box(x,f+.083,V+.048,w,T-.084-f,.10,0x575d60,'iron');
 for(let a of [L+.004,R-.004]){
  box(a,Y+.011,z,.009,T-Y-.015,d,0x939999,'zinc');
  g.stick([a,T-.008,V],[a,T-.008,B],.01,.011,0x888b8a,'iron');
  for(let j=0;j<56;j++){
   const y=Y+.014+j*(T-Y-.029)/56;
   pole([a,y,V-.002],[a,y+.022,V-.002],g.rand(.0029,.0052),tint(0x868888,g.rand(.71,1.17)),7,.0043,'iron')
  }
 }
 // Потемневшие отверстия в листе, с реальной глубиной и неровно обваренным кантом.
 for(let s of [-1,1]){
  const X=x+s*.086,rad=.052;
  const ring=(j,outer)=>{
   const a=j*TAU/32,Xp=Math.cos(a),Yp=Math.sin(a);
   const k=outer?Math.min((Xp*s>=0?w*.5-.086:.086)/Math.abs(Xp),.085/Math.abs(Yp)):rad;
   return [X+Xp*k,f+Yp*k,V-.003]
  };
  for(let j=0;j<32;j++){
   const p=ring(j,false),r=ring(j+1,false);
   q(p,r,ring(j+1,true),ring(j,true),0x656968,'iron');
   pole(p,r,.0035,tint(0x999890,g.rand(.7,1.3)),6,.0036,'iron')
  }
  pole([X,f,V-.004],[X+.004,f-.005,V+.084],rad-.003,0x151819,32,rad-.003,'iron',false);
  pole([X+.004,f-.005,V+.076],[X+.004,f-.005,V+.078],rad,0x090a09,22)
 }
 ironDoor(g,x,F+.751,V-.003,.345,.296);
 ironDoor(g,x,F+.091,V-.004,.34,.231);
 const p=H.bathPipe;
 // Белёная кирпичная труба, неровные швы под слоем извести.
 const front=p.z-p.d*.5,left=p.x-p.w*.5,rows=13,step=(H.ceiling-T)/rows;
 box(p.x,T-.002,p.z,p.w-.004,H.ceiling-T+.017,p.d-.004,0xf4e9d9,'plaster');
 for(let j=0;j<rows;j++){
  const yy=T+j*step,shift=j%2?.144:.266;
  for(const side of [-1,1]){
   const pane=plane('x',p.z+side*p.d*.5),face=plane('z',p.x+side*p.w*.5);
   for(const [xy,a,t] of [[pane,left,p.w],[face,front,p.d]]){
    const cut=j%2===0?t-shift:shift;
    for(const [q0,q1]of [[0,cut],[cut,t]]){
     const A=a+q0+.0007,B=a+q1-.0009,D=g.rand(.0002,.0022)*side;
     const c=tint(0xfff8ee,g.rand(.948,1.04));
     const Y=yy+step-.0011;
     q(xy(A,yy,D),xy(B,yy,D),xy(B,Y,D),xy(A,Y,D),c,'plaster',[A,yy,B,yy,B,Y,A,Y]);
     if(j<11&&g.rand()<.56){
      const middle=(A+B)/2;
      g.tri(xy(A,Y,D+side*.0006),xy(B,Y,D+side*.0006),xy(middle,Y-.003,D+side*.0007),0xc1bdb1,'felt')
     }
    }
   }
  }
 }
 // В плоскую рамку задвижки входит лист с отогнутым концом, фото 134.
 const valve=T+step*6.45,mid=p.x+.034;
 box(mid,valve-.008,front-.005,.211,.018,.012,0x403a34,'iron');
 box(mid,valve,front-.061,.169,.006,.121,0x545048,'iron');
 box(mid,valve-.015,front-.121,.164,.021,.009,0x36342f,'iron');
 for(const s of [-1,1])pole([mid+.078*s,valve,front-.008],[mid+.078*s,valve,front-.126],.005,0x453930,8);
 line([[mid-.091,valve+.014,front-.005],[mid-.106,valve+.061,front-.005],[mid-.149,valve+.088,front-.003],[mid-.163,valve+.141,front-.004]],.0019,0x67615a,4);
 const M=H.bathTank,t=F+M.h,u=M.x,v=u+.043;
 box(u,F+.106,z,M.w-.012,M.h-.117,M.d-.011,0xa5a9a9,'zinc');
 box(u-M.w/2,F+.055,z,.052,M.h-.056,M.d+.021,0xc9b08a,'plank');
 for(let a of [V+.031,B-.031])box(u-M.w/2-.014,F+.066,a,.051,.535,.041,0xc59a6a,'plank');
 box(u,t-.022,z,M.w+.012,.021,M.d+.017,0xe0e1dc,'painted');
 for(let a of [u+.059,u-.103])box(a,t,z,a>u?.208:.103,.012,M.d-.006,0xf6f4ea,'painted');
 box(u-.047,t+.007,z,.011,.013,M.d-.019,0xc4c4bd,'iron');
 for(const s of [-1,1])box(v,t+.011,z+.215*s,.011,.043,.036,0xe6e5de,'painted');
 box(v,t+.05,z,.012,.014,.467,0xf3eee2,'painted');
 pole([u-.031,F+.136,V+.011],[u-.031,F+.136,V-.088],.015,0xb0b2ab,13,.014,'iron');
 pole([u-.031,F+.137,V-.006],[u-.031,F+.137,V-.028],.022,0x8f928b,6,.022,'iron');
 pole([u-.031,F+.136,V-.083],[u-.031,F+.091,V-.134],.014,0xb9bbb4,12,.014,'iron',false);
 nav.box(x-.173,z,.793,.693,0,.107)
}
// Полок складывается у перегородки. Ножки подвешены к наружной
// доске вторым шарниром. На снимке 133 весь настил поднят.
function foldingBench(g,nav,moving){
 const {x,y,z,reach:w,length:d,thick:h}=H.shelf,F0=F+.034;
 const top=new Group(),legs=new Group(),basin=new Group();
 top.name='Настил полка';legs.name='Ножки полка';basin.name='Таз';
 g.target.add(top,basin);top.add(legs);top.position.set(x,y,z);
 legs.position.set(-w+.029,-.051,0);
 const deck=forms(top,g.materials,133),strut=forms(legs,g.materials,1133),bowl=forms(basin,g.materials,2133);
 g.box(x+.026,y-.068,z,.044,.133,d+.028,0x775134,'plank');
 for(let i=0;i<6;i++){
  const X=-w*(i+.5)/6;
  deck.box(X,-h*.5,0,w/6-.004,h,d,tint(0xa37347,deck.rand(.82,1.08)),'plank');
  for(let f of [-1,1])for(let j of [-1,1])deck.cyl(X+j*.027,h/2-.002,f*(d/2-.122),.0032,.003,0x775840,6);
 }
 const length=y-.051-F0;
 for(const s of [-1,1]){
  const v=s*(d/2-.122);
  deck.box(-w*.499,-h/2-.057,v,w-.019,.057,.065,0x825b3b,'plank');
  for(let a of [-1,1]){
   const Z=v+a*.039;
   deck.box(-.063,-.028,Z,.113,.009,.04,0x6b6556,'iron');
   deck.pole([0,-.014,Z-.039],[0,-.014,Z+.036],.012,0x8b897a,12);
   deck.pole([-.54,-.053,Z-.033],[-.54,-.053,Z+.033],.011,0x675748,10);
   g.box(x+.009,y-.052,z+Z,.014,.112,.051,0x807769,'iron')
  }
  // У лавки оставлен зазор перед вёдрами.
  const pos=s<0?-.287:.598;
  strut.box(0,-length,pos,.056,length-.017,.069,0x897561,'plank');
  strut.box(0,-length+.003,pos,.057,.091,.072,0x514334,'plank');
  strut.box(0,-.128,pos,.058,.116,.073,0x918a74,'iron');
  strut.pole([-.042,-.041,pos],[.04,-.041,pos],.008,0x4f4333,9);
  strut.stick([0,-.245,pos],[0,-.051,pos-.16*s],.026,.041,0x756247)
 }
 strut.box(-.026,-.071,0,.147,.085,d+.009,0x8b9a94,'painted');
 strut.box(-.094,-.071,0,.014,.109,d+.014,0x788b82,'plank');
 strut.box(-.089,.034,0,.019,.006,d+.018,0xa5b3ac,'iron');
 for(let Z of [-.688,-.287,.598,.692])strut.pole([-.107,-.029,Z],[-.099,-.029,Z],.005,0x595145,8);
 strut.box(-.012,-.529,.155,.026,.051,.941,0x80694e,'plank');
 deck.flush('Доски и петли');strut.flush('Доска и опоры');
 // Глубокий эмалированный таз, обод, отбортовка и следы потёртости.
 const enamel=0x793c26;
 for(const [a,b,r0,r1,c]of [[0,-.009,.123,.149,0x834123],[-.009,-.038,.149,.173,enamel],[-.038,-.132,.173,.207,enamel],[-.132,-.146,.207,.218,0xa2562e]]){
  bowl.pole([a,0,0],[b,0,0],r0,c,40,r1,'painted',false)
 }
 bowl.pole([0,0,0],[-.009,0,0],.146,0x853b24,36,.138,'painted');
 bowl.loop(-.146,0,0,.218,.008,0xab6642,'x',44,1,'painted');
 bowl.loop(-.151,0,0,.218,.003,0x69351c,'x',44,1,'iron');
 bowl.loop(-.014,0,0,.136,.0035,0x984e27,'x',36,1,'painted');
 bowl.flush('Эмалированный таз');
 // Когда опускаем полок, таз переставляем на лавку у двери.
 const seats=H.furniture.seatBath;
 const min=x-w-.101,near=z+d/2+.08;
 const bounds=nav.rect(x-.162,z-d/2,H.west,near,0,0);
 let amount=0,lower=false,clear=true;
 function smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 function move(v){
  const lift=smooth(v/.433),turn=smooth((v-.396)/.604);
  top.rotation.z=-(1-turn)*PI*.5;
  legs.rotation.z=-top.rotation.z-.104*Math.sin(turn*PI);
  const p=smooth(lift/.64),q=smooth((lift-.281)/.719);
  const ax=x-.102,bx=seats[0]+.022,az=z-.351,bz=seats[1]-.063;
  const up=y+w+.236,down=F0+.418;
  basin.position.set(ax+(bx-ax)*p,up+.16*Math.sin(lift*PI)+(down-up)*smooth((lift-.638)/.362),az+(bz-az)*q);
  basin.rotation.y=.431*(1-lift);
  basin.rotation.z=-lift*PI*.5;
  bounds[0]=lower||v>.375?min:x-.234;
 }
 move(0);
 const state={
  get lower(){return lower},get clear(){return clear},
  toggle(){if(lower||clear){lower=!lower;move(amount)}},
  reset(){lower=false;amount=0;clear=true;move(amount)},
  update(px,py,pz,dt){
   clear=px<min||pz>near||pz<z-d/2||py>U;
   if(lower&&((pz>H.bath+.4||px>H.west+.3||py>U+.9)&&amount===1))lower=false;
   if((lower&&amount===1)||(!lower&&amount===0))return false;
   amount=Math.min(1,Math.max(0,amount+dt*(lower?1:-1)/1.99));
   move(amount);return true
  }
 };
 nav.polok=state;moving.push(state)
}
function washroom(g,nav,moving){
 const {box,cyl,pole,line,loop,q,rect,shadow,oval}=g,C=H.ceiling;
 const y=F+.034,x0=-H.inner,x1=H.west-.05,s=H.stop,v=H.bath-.05;
 for(let i=0;i<13;i++){
  const d=(x1-x0)/13,x=x0+d*(.5+i);
  box(x,F+.002,(-s+v)/2,d-.003,.032,s+v,tint(0xa7794e,g.rand(.811,1.066)),'plank');
  for(let z of [-2.123,.514])cyl(x,y,z,.0033,.0016,0x514135,5)
 }
 // На снимке 133 от угла до угла шесть узких листов термоплиты.
   // Такие же листы идут вокруг проёмов. Стыки с тонкими гвоздиками.
   const stop=-s+.002;
   function lining(axis,k,a,b,count,sign,cuts,colors){
    const p=plane(axis,k);
    for(let i=0;i<count;i++){
     const l=a+i*(b-a)/count,r=a+(i+1)*(b-a)/count;
     splitWall(l,r,y,C,cuts,(left,right,low,high)=>{
      if(high-low<.002||right-left<.002)return;
      panel(g,axis,k,left+.0018,low,right-.0018,high,colors[i%colors.length],'boardfibre');
      if(Math.abs(left-l)<.001){
       g.stick(p(l,low),p(l,high),.003,.003,0x533e2f,'plain');
       for(let h=low+.095;h<high-.029;h+=.195){
        const X=l+.011+g.rand(-.002,.002);
        pole(p(X,h),p(X,h,.003*sign),.0036,0x463c32,6)
       }
      }
     })
    }
   }
   const light=[0xbfb7b5,0xfffdf3,0xc5b7ad,0xd3c6bc,0xcbbeb9,0xbeafa8];
   const dark=[0xb5ada7,0xa79e98,0xb7b2a7,0xbeb4aa,0xaca097,0xb2a8a1];
   lining('x',stop+.005,x0,x1,6,1,[H.windows.vent],light);
   lining('x',v-.007,x0,x1,6,-1,[H.doors.bath],dark);
   lining('z',x0+.009,-s,v,8,1,[H.windows.bath],dark);
   lining('z',x1-.008,-s,v,8,-1,[],light);
   for(const k of [x0+.013,x1-.017]){
    box(k,y,(v-s)/2,.043,.317,s+v,0x2c2723,'felt');
    box(k,y,-2.103,.089,C-y,.093,0x2c231e,'felt')
   }
   box((x0+x1)/2,y,stop+.019,x1-x0,.329,.036,0x322a20,'felt');
   const [a,b,c,h]=H.windows.vent;
 frame(g,'x',stop+.014,a,b,c,h,.021,.034,0x4c3726);
 const [l,r,d,t]=H.windows.bath;
 frame(g,'z',-3.642,l-.047,r+.047,d-.047,t+.047,.054,.038,0x8d643c);
 // Полка с тремя перевёрнутыми вёдрами и оцинкованное ведро возле окна.
 // Маленькая мыльница рядом с окошком.
 box(x0+.047,1.709,-1.565,.109,.021,.091,0x999270,'zinc');
 oval(x0+.065,1.739,-1.565,.052,.023,.069,0xd5c19b,'painted',11,5);
 const [x,z,w,D]=H.furniture.bench;
 for(let X of [x-.465,x+.506])for(let Z of [z-.144,z+.159])box(X,y,Z,.062,.414,.067,0x6a5039,'plank');
 for(let j=0;j<3;j++)box(x,F+.45,z+(j-1)*D/3,w,.038,D/3-.004,0x9f8a71,'plank');
 shadow(x,z,1.91,.824,y+.006);nav.box(x,z,w,D);
 for(let i=0;i<3;i++){
  const xx=x-.46+i*.464,rad=i===0?.19:.146;
  pail(g,xx,F+.49,z,rad,i===0?.349:.286,i===0?0xe4c494:0xf5f0db,true,'painted',false);
  shadow(xx,z,rad*3.1,rad*2.65,F+.489);
  for(const y of [.023,.031,.071])loop(xx,F+.49+y,z,rad*(1.02-.21*y/.31),.0036,0xaaa086,'y',35)
 }
 pail(g,-3.449,y+.006,-1.224,.169,.347,0xa2a193,true,'iron',false);
 nav.box(-3.448,-1.224,.294,.327,0,.104);
 const [X,Z,W,Q]=H.furniture.seatBath;
 for(let z of [Z-.268,Z+.276])for(let x of [X-.073,X+.073])box(x,y,z,.055,.367,.051,0x795538,'plank');
 box(X,y+.367,Z,W,.046,Q,0xb38756,'plank');nav.box(X,Z,W,Q,0,.084);
 foldingBench(g,nav,moving);
 box(-3.515,F+1.803,-1.192,.264,.033,1.405,0x9b734e,'plank');
 box(-3.554,F+1.834,-1.011,.133,.041,.242,0xbd6d44);
 // Патрон и изолирующая колодка у дверного косяка (134).
 cyl(-3.328,2.78,.423,.082,.053,0x76492c,18,.082,'plank');
 line([[-3.328,2.791,.423],[-3.327,2.793,.569],[-3.34,2.765,.581],[-3.34,2.484,.589]],.006,0x483729);
 wallLamp(g,-3.328,2.792,.423);
 bathStove(g,nav)
}
function hallMirror(g,wall,center,bottom,height,width){
 const x=wall-.035;
 frame(g,'z',x,center-width/2,center+width/2,bottom,bottom+height,.016,.016,0x756654,true,'iron');
 g.box(x+.01,bottom,center,.011,height,width,0x775537,'plank');
 // Отражается сама веранда. Обновляем небольшую текстуру, только когда зеркало
 // попадает в кадр изнутри. Оно остаётся частью дома при повороте карты.
 const mirror=new Reflector(new PlaneGeometry(width-.011,height-.012),{
  textureWidth:512,textureHeight:512,multisample:0,clipBias:.0003,color:0x84837e
 });
 mirror.rotation.y=-PI/2;mirror.position.set(x-.003,bottom+height*.5,center);
 mirror.name='Зеркало на веранде';
 const render=mirror.onBeforeRender;
 mirror.onBeforeRender=function(renderer,scene,camera){
  const [u,v]=local(camera.position.x,camera.position.z);
  if(u>-3.74&&u<wall&&v>.669&&v<3.804&&camera.position.y-base<2.874)render.call(this,renderer,scene,camera)
 };
 g.target.add(mirror)
}
function veranda(g,nav){
 const {box,cyl,q,oval,pole,loop,line,shadow,rect}=g,f=H.furniture;
 const {west,inner,reach,ceiling:C}=H,wall=west-.05,v=H.bath+.05;
 rect(H.porchCenter,F+.009,2.193,H.porchWidth-.31,2.91,0xfff5e8,'rugentry',0,2.22,3.108);
 rect(west-.453,F+.012,3.066,.605,.819,0xdbbb90,'rugentry',0,.63,.829);
 // Снимки 131 и 136. Письменный стол с тумбой под боковым окном.
 let [x,z,w,d]=f.desk,top=F+.739;
 table(g,x,F,z,w,d,.733,0x865432,true);
 box(x+.006,F+.065,z-.259,w-.029,.632,.519,0x5e311f,'plank');
 for(let j=0;j<4;j++){
  box(x+w/2,F+.071+j*.16,z-.259,.018,.153,.497,0xa27455,'veneer');
  box(x+w/2+.013,F+.208+j*.16,z-.259,.012,.01,.489,0xc8ad8f,'painted')
 }
 shadow(x,z,w+.28,d+.34,F+.018);
 nav.box(x,z,w,d,0,.076);
 jar(g,x-.069,top,z-.034,.054,.313,0x999b93,0x332f29,'painted',.68);
 cup(g,x+.211,top,z-.239,0x3385a3);
 cup(g,x+.175,top,z+.424,0xf5ecdd,.055);
 cyl(x+.121,top,z+.144,.112,.023,0xfaf2d4,18,.117);
 oval(x+.119,top+.071,z+.15,.089,.053,.077,0xe0c7a1,'painted',12,7);
 pole([x+.125,top+.073,z+.122],[x+.195,top+.128,z+.099],.022,0xe0c7a1,8,.017);
 box(x-.114,top,z+.347,.163,.047,.143,0x34241b,'felt');
 for(let i=0;i<6;i++)oval(x+.094+.051*(i%3),top+.021,z+.328+Math.floor(i/3)*.046,.027,.017,.019,[0xf2e4b0,0x619069,0xbe6337][i%3],'felt');
 // Две белые табуретки с вязаными круглыми накидками.
 for(let [a,b]of [[-2.979,2.548],[-3.349,1.98]]){
  table(g,a,F,b,.343,.332,.442,0xe3ddca);
  for(let j=0;j<7;j++){
   const c=[0x862d2e,0xe3c8a2,0x983836,0xb5513a,0xf1dbb6,0x87382f,0xc1936b][j];
   cyl(a,F+.445+j*.002,b,.167-j*.022,.0025,c,10,.166-j*.022,'felt');
   loop(a,F+.447+j*.002,b,.167-j*.022,.003,tint(c,.882),'y',10)
  }
  for(let k of [-1,1])box(a+k*.149,F+.196,b,.021,.036,.287,0xeeebde,'painted');
  nav.box(a,b,.301,.31,0,.063)
 }
 // Невысокая этажерка в зелёную клетку. Туфли стоят на полу под ней.
 [x,z,w,d]=f.shoes;
 for(let X of [x-w/2+.016,x+w/2-.016])box(X,F,z,.032,.701,d,0x775332,'plank');
 for(let y of [F+.442,F+.688]){
  box(x,y,z,w,.029,d,0x895b37,'plank');
  box(x,y+.03,z-.003,w+.01,.009,d+.01,0xe6f4cd,'check');
  box(x,y-.02,z-d/2-.007,w+.009,.06,.012,0xcfeab3,'check')
 }
 nav.box(x,z,w,d,0,.071);
 for(let i=0;i<6;i++){
  const X=x-.337+.136*i,Z=z+g.rand(-.049,.009),c=i<2?0x473b36:i<4?0xbbb39e:0x8e3d2c;
  oval(X,F+.044,Z,.061,.045,.12,c,'felt');
  oval(X,F+.08,Z-.029,.049,.017,.056,0x302721);
  oval(X,F+.067,Z+.046,.059,.024,.058,tint(c,1.11),'felt')
 }
 drape(g,'x',reach-.246,-2.48,-2.173,1.438,2.699,0xe7ddd1);
 drape(g,'z',-inner+.243,1.397,1.874,F+.241,2.691,0xe8e3dc);
 drape(g,'z',-inner+.243,3.092,3.428,1.433,2.691,0xefe8dd);
 // Узкое зеркало рядом с дверью первой комнаты. Над вешалкой —
 // полочка с завязанным жёлтой лентой свёртком.
 hallMirror(g,wall,2.039,1.032,1.491,.272);
 const edge=west-.147;
 for(let h of [1.989,2.483]){
  box(edge-.093,h,2.396,.195,.019,.239,0x936848,'plank');
  for(let r of [2.323,2.473])g.stick([edge-.021,h-.111,r],[edge-.123,h-.011,r],.016,.015,0x7e6244,'plank')
 }
 for(let r of [2.323,2.473])box(edge-.014,1.876,r,.026,.687,.022,0x996c4b,'plank');
 cushion(g,edge-.096,2.505,2.395,.157,.176,.107,0x94582b,'felt');
 box(edge-.093,2.548,2.399,.17,.022,.189,0xc78d33,'felt');
 box(edge-.098,2.497,2.396,.168,.124,.017,0xd4a143,'felt');
 for(let i of [-1,1]){
  loop(edge-.188,2.572,2.394+i*.038,.039,.005,0xe0a938,'x',13,.62);
  line([[edge-.193,2.566,2.394],[edge-.201,2.502,2.389+i*.058],[edge-.194,2.435,2.392+i*.034]],.008,0xe7ac35)
 }
 box(edge-.011,1.72,2.393,.029,.074,.34,0x53382c,'plank');
 for(let k of [2.255,2.344,2.478])pole([edge-.018,1.753,k],[edge-.068,1.778,k],.009,0x3d3028,8);
 towel(g,'z',edge-.041,2.462,1.795,.677,.248);
 line([[edge-.062,1.753,2.255],[edge-.069,1.44,2.235],[edge-.077,1.39,2.254],[edge-.055,1.758,2.255]],.011,0x5f3522);
 box(wall-.02,1.379,1.832,.042,.088,.082,0xe1dccf,'painted');
 box(wall-.045,1.39,1.832,.013,.063,.06,0xf4f0e2,'painted',-.022);
 for(let j=0;j<4;j++)box(wall-.048,1.518+j*.328,1.829,.013,.009,.033,0x6d685f,'iron');
 for(let sign of [-1,1]){
   const z=2.039+sign*.127;
   for(let y of [1.052,2.468]){
     box(wall-.042,y,z,.009,.019,.016,0xb9b9ae,'zinc');
     pole([wall-.048,y,z],[wall-.054,y,z],.0037,0x514636,9);
   }
 }
 line([[wall-.043,1.423,1.829],[wall-.043,2.762,1.829],[wall-.043,2.782,v+.096]],.009,0x3d302b,6);
 // Фото 132. Щиток слева от банной двери и букет в белой вазочке.
 [x,z,w,d]=f.bags;
 const lid=F+.667;
 box(x,F+.091,z,w-.024,.423,d-.024,0x9a5c35,'plank');
 box(x,F+.102,z+d/2-.006,w-.041,.377,.027,0xb27549,'plank');
 box(x,F+.381,z+d/2+.013,.089,.017,.037,0xb9af98,'painted');
 for(let sign of [-1,1])box(x+sign*(w/2-.019),F+.015,z,.031,.633,d-.027,0x925327,'plank');
 box(x,lid-.044,z,w,.043,d+.005,0xeee6cb,'felt');
 box(x,lid-.072,z+d/2,w,.068,.019,0xe1ceaa,'felt');
 nav.box(x,z,w,d,0,.078);
 cushion(g,x-.061,lid,z+.037,.357,.223,.167,0x8e2637,'felt');
 loop(x-.065,lid+.148,z+.039,.092,.011,0x762130,'z',16,.531);
 box(x-.067,lid+.042,z+.147,.201,.064,.012,0x79172a,'felt');
 box(x-.067,lid+.075,z+.156,.052,.021,.008,0xcebea1,'painted');
 const K=-inner+.093;
 box(K,1.943,1.073,.17,.347,.323,0xefe7cf,'painted');
 box(K+.092,1.95,1.073,.017,.33,.313,0xfffbeb,'painted');
 box(K+.111,2.092,1.172,.027,.034,.009,0x665248,'painted');
 line([[K,2.274,1.019],[K,2.764,1.019],[K,2.764,.803],[-2.981,2.76,.806],[wall-.072,2.76,.806]],.011,0xa1a8a7);
 box(-3.542,2.298,.818,.067,.092,.058,0xe2dbbf,'painted');
 box(-3.548,1.635,.762,.081,.074,.037,0xe9e0d8,'painted');
 line([[-3.548,1.68,.748],[-3.548,2.763,.748],[-3.288,2.772,.748]],.009,0x908775,5);
 cyl(K,2.295,1.088,.051,.129,0xf7f2eb,11,.032,'painted');
 for(let j of [0,1])loop(K,2.322+j*.056,1.088,.049-j*.01,.005,0x2f447c,'y',10);
 for(let j=0;j<15;j++){
  const X=K+g.rand(-.044,.067),Z=1.088+g.rand(-.087,.077),Y=2.512+g.rand(-.055,.061);
  pole([K,2.405,1.088],[X,Y,Z],.0031,0x385331,5);
  oval(X,Y-.036,Z+.011,.013,.016,.023,0x3b643c,'felt',6,3);
  oval(X,Y,Z,.022,.021,.023,[0xdd7296,0xe8b6bf,0xf6ede7,0x95314a][j%4],'felt',7,4)
 }
 // Над притолокой — три доски, постепенно сужающиеся к потолку.
 const [L,R,,T]=H.doors.bath,m=(L+R)/2;
 for(let i=0;i<4;i++){
  const a=.444-.03*i,b=a-.03,l=T+.046+i*.09,t=l+.088;
  q([m-a,l,v+.052],[m+a,l,v+.052],[m+b,t,v+.052],[m-b,t,v+.052],tint(0xb47a42,g.rand(.935,1.08)),'plank',[0,0,.885-i*.06,0,.855-i*.06,.088,.03,.088]);
  g.stick([m-a,l,v+.051],[m+a,l,v+.051],.01,.007,0x643821);
  for(let sign of [-1,1])pole([m+sign*(a-.073),l+.038,v+.045],[m+sign*(a-.073),l+.038,v+.056],.0043,0x513e32,6)
 }
 // Два параллельных прутка, загнутые на концах. Синяя куртка,
 // белое полотенце и низкий табурет под ними.
 for(let h of [2.332,2.431])pole([R+.054,h,v+.109],[wall-.067,h,v+.109],.008,0x343431);
 for(let X of [R+.054,wall-.067])line([[X,2.317,v+.003],[X,2.323,v+.096],[X,2.36,v+.126],[X,2.415,v+.119],[X,2.432,v+.006]],.009,0x3f3a31);
 const coat=wall-.246;
 clothHooks(g,coat,2.354,v+.284,0x213b5a,.309,.77);
 for(let s of [-1,1]){
  const l=coat+s*.123;
  pole([l,2.219,v+.17],[l+s*.039,1.882,v+.218],.066,0x1d3654,9,.073,'felt');
  pole([l+s*.039,1.882,v+.218],[l+s*.067,1.444,v+.176],.074,0x213d62,9,.054,'felt');
  cyl(l+s*.064,1.418,v+.174,.054,.04,0x1a3054,9,.057,'felt')
 }
 clothHooks(g,coat-.077,2.349,v+.368,0xe4e5de,.187,.372);
 const xS=wall-.246;
 table(g,xS,F,v+.177,.409,.281,.41,0x865632);
 cushion(g,xS+.083,F+.414,v+.171,.131,.112,.043,0xf5f2e6);
 nav.box(xS,v+.177,.409,.281,0,.069);
 wallLamp(g,H.porchCenter,C-.018,2.37)
}
export function furnish(g,nav,moving){
 bedroom(g,nav);sittingRoom(g,nav);upstairs(g,nav);washroom(g,nav,moving);veranda(g,nav);
 g.flush('Обстановка и вещи');
}
