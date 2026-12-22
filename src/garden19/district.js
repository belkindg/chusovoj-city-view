// Небольшие строения за смежными участками. Все координаты в системе
// балкона. Разные торцы, веранды и скаты строятся по единому обмеру крыши.
import {city,base} from './plan.js';
import {corrugated} from './craft.js';
import {allotments} from './allotments.js';
import {survey,distantGlass,adjacent,nearGlass,outline,avenueZ} from './survey.js';
import {add,mix,blend,tint,random,PI,TAU} from './forms.js';
import {shoot,direction} from './growing.js';

function place(g,row,height){
 const [x,z,w,d,f=0,,,kind=0,angle=0]=row,a=f*PI/2+angle*PI/180,c=Math.cos(a),s=Math.sin(a);
 const floor=outline(row).map(([X,Z])=>height(X,Z));
 const level=Math.max(...floor)+.035,bottom=Math.min(...floor)-level-.26;
 const p=([u,y,v])=>[x+c*u+s*v,level+y,z+c*v-s*u];
 const q=(A,B,C,D,...params)=>g.q(p(A),p(B),p(C),p(D),...params);
 const tri=(A,B,C,...params)=>g.tri(p(A),p(B),p(C),...params);
 const stick=(A,B,...params)=>g.stick(p(A),p(B),...params);
 const box=(u,y,v,b,h,t,col,m='plank')=>{
  const [X,Y,Z]=p([u,y,v]);g.box(X,Y,Z,b,h,t,col,m,a)
 };
 return {q,tri,stick,p,box,bottom,level,l:(f%2?d:w)/2,b:(f%2?w:d)/2,kind};
}

// Крытая пристройка разворачивается к нужной стене. Отсчёт её кромок
// идёт по плану, независимо от того, какой из двух торцов обращён к аллее.
function wing(g,nav,row,part,frame,detail){
 const [x,z,w,d,f,wall,roof,kind,a,,[E,H]]=row;
 const [side,left,right,out,tone,style]=part,dir=side*PI/2+(a||0)*PI/180;
 const C=Math.cos(dir),S=Math.sin(dir),width=(right-left)*.5;
 const mid=(left+right)*.5*[1,-1,-1,1][side],l=width-.142;
 const edge=(side%2?w:d)*.5;
 const p=([u,y,v])=>[x+(u+mid)*C+(v+edge)*S,frame.level+y,z+(v+edge)*C-(u+mid)*S];
 const box=(u,y,v,b,h,t,col,m='plank')=>g.box(...p([u,y,v]),b,h,t,col,m,dir);
 const q=(A,B,C,D,...params)=>g.q(p(A),p(B),p(C),p(D),...params);
 const stick=(A,B,...params)=>g.stick(p(A),p(B),...params);
 const tri=(A,B,C,col)=>g.tri(p(A),p(B),p(C),col,'plank');
 const open=style===2,glazed=style===1,cross=style===3;
 const e=cross?E-.21:Math.min(3.15,E-.11);
 const low=cross?e:Math.max(1.887,e-.16-.164*out),to=out-.156,from=-.342;
 const c=blend(wall,tone,open?.45:.21),plain=tint(c,.73);
 const trim=glazed?0xe5dfc9:blend(c,0xe0daca,.415);
 const pos=p([0,0,(to+from)*.5]),t=to-from;
 const base=frame.bottom;
 box(0,base,(to+from)*.5,l*2,.241-base,t,open?0x74614b:0x554d46,'gravel');
 if(!open){
  nav.box(pos[0],pos[2],side%2?t:l*2,side%2?l*2:t,0,.16);
  box(0,.233,(to+from)*.5,l*2,low-.23,t,c);
  if(!cross){
   for(const a of [-l,l])tri([a,low,from],[a,low,to],[a,e,from],plain)
  }
 }else{
  box(0,.231,(to+from)*.5,2*l,.061,t,tint(c,.91));
  for(const u of [-l,l])stick([u,.765,to],[u,.765,from],.087,.087,trim)
 }
 // У открытого крыльца видны подкосы, у закрытой веранды — частый переплёт.
 for(const sign of [-1,1]){
  box(sign*l,.215,to,.111,low-.206,.108,trim);
  if(open)stick([l*sign,low-.545,to],[l*sign,low+.009,to-.536],.068,.082,trim);
  if(glazed&&t>1.105){
   box(sign*(l+.016),.919,(to+from)*.5,.042,low-1.116,t-.269,trim);
   box(sign*(l+.032),.978,(to+from)*.5,.037,low-1.23,t-.414,0x435159,'plain');
   for(let j=1;j<Math.ceil(t/.739);j++)box(sign*(l+.062),.926,from+t*j/Math.ceil(t/.739),.041,low-1.114,.056,trim)
  }
 }
 box(0,low-.107,to,2*l,.116,.122,trim);
 if(glazed){
  const entry=side===f&&l>1.8&&x!==19.8,span=2*l-(entry?1.15:.292),u=entry?-.456:0;
  const units=Math.max(2,Math.round(span/.638));
  box(u,.888,to+.022,span+.17,low-1.042,.06,trim);
  for(let i=0;i<units;i++){
   const a=u+span*((i+.5)/units-.5);
   box(a,.951,to+.07,span/units-.054,low-1.179,.063,i%3===0?0x414946:0x556267,'plain');
  }
  box(u,.876,to+.105,span+.168,.076,.15,trim);
  box(u,low-.54,to+.124,span+.129,.053,.022,trim);
  if(entry){
   box(l-.478,.241,to+.03,.84,low-.435,.07,trim);
   box(l-.478,.267,to+.08,.717,low-.534,.048,plain);
   box(l-.478,.956,to+.108,.606,low-1.37,.02,0x415153,'plain')
  }
 }else if(!open&&l>.965){
  const u=side===f?l-.559:0;
  box(u,.244,to+.056,.918,Math.min(1.925,low-.411),.096,trim);
  box(u,.25,to+.123,.787,Math.min(1.854,low-.476),.05,plain);
  box(u+.286,1.015,to+.168,.118,.077,.056,0x3a332e,'iron')
 }
 if(cross){
  const Y=Math.min(H-.149,e+width*.79);
  tri([-l,low,to],[l,low,to],[0,Y-.122,to],c);
  for(const s of [-1,1]){
   const A=[s*width,low-.054,out],B=[0,Y,out];
   q(A,B,[0,Y,-.174],[A[0],A[1],-.174],tone,'slate');
   stick(A,B,.128,.13,trim)
  }
  stick([0,Y,-.175],[0,Y,out],.14,.091,tint(tone,.873),'iron');
  box(0,low+.157,to+.048,.806,.891,.075,trim);
  box(0,low+.22,to+.107,.684,.764,.052,0x405152,'plain');
  box(0,low+.22,to+.155,.059,.764,.052,trim)
 }else{
  const high=u=>[u,e,from],bottom=u=>[u,low,out];
  q(high(-width),high(width),bottom(width),bottom(-width),tone,'iron');
  stick(bottom(-width),bottom(width),.09,.123,tint(tone,.778),'iron');
  if(detail){
   const n=Math.ceil(2*width/.717);
   for(let j=0;j<=n;j++){
    const u=width*(2*j/n-1);
    stick(high(u),bottom(u),.033,j===0||j===n?.104:.04,tint(tone,.829),'iron')
   }
  }
 }
}

// Облёт 15 и 16 июля. У белой стены три тёмных продуха. Поверху
// видны стойки, широкая нижняя полоса рубероида и открытые промежутки.
// Поперечный профиль и обратная сторона видны лишь частично.
function openGambrel(g,nav,row,height,frame){
 const [x,z,w,d,,wall,roof,,,,[E,H,ridge]]=row;
 const {q,tri,stick,p,box,bottom,l:L,b:B}=frame,l=L-.193,b=B-.174;
 nav.box(x,z,2*l,2*b,0,.17);
 box(0,bottom,0,l*2,.301-bottom,b*2,0x514846,'gravel');
 box(0,.298,0,l*2,E-.255,b*2,wall,'gravel');
 for(const k of [-1,1]){
  box(l*k,.258,0,.069,.183,b*2+.074,0x595452,'gravel');
  box(0,.258,b*k,2*l,.183,.055,0x685e53,'gravel');
  box(0,E-.198,k*b,2*l,.244,.095,0x948c7c);
  for(const a of [-l,l])box(a,.242,k*b,.089,E-.216,.092,0x827e73);
  box(l*k,E-.157,0,.114,.229,d,0x817160);
 }
 for(let j=-1;j<=1;j++){
  const v=j*1.58-.09;
  box(l+.008,1.856,v,.029,.227,.199,0x9a9281,'gravel');
  box(l+.027,1.874,v,.017,.161,.127,0x2c2b29,'plain')
 }
 box(.136,.275,b+.024,1.073,2.106,.092,0x948578);
 box(.136,.306,b+.079,.909,1.981,.04,0x63584f);
 for(const y of [.565,1.936])box(-.215,y,b+.113,.274,.059,.041,0x3d3634,'iron');
 box(.483,1.207,b+.128,.084,.092,.101,0x382f2b,'iron');
 const A=[-L,E],C=[ridge,H],D=[L*.668,E+.549*(H-E)],F=[L,E];
 const pt=(p,v)=>[p[0],p[1],v];
 const cover=(a,c,v,t,tone)=>q(pt(a,v),pt(c,v),pt(c,t),pt(a,t),tone,'felt');
 const strip=(a,b,u,w,m)=>stick(pt(a,u),pt(b,u),w,w+.012,m);
 for(const k of [-b,b]){
  tri(pt(A,k),pt(C,k),pt(D,k),0x594f49,'plank');
  tri(pt(A,k),pt(D,k),pt(F,k),0x71625b,'plank');
 }
 for(const pt0 of [A,F,C,D])stick(pt(pt0,-B),pt(pt0,B),.097,.121,0x60544b);
 cover(A,C,-B,B,0x504d4b);
 cover(C,D,-B,-.267,0x494147);
 cover(C,D,b-.428,B,0x423b3c);
 for(let i=0;i<9;i++){
  const v=d*(i/9-.5),to=v+d/9;
  cover(D,F,v,to,tint(roof,[1.06,.91,.996][i%3]));
  if(i%3===0||i>=5)strip(D,F,v,.046,0x85786d)
 }
 for(const v of [-B,-B*.61,-.25,B*.296,B*.678,B]){
  strip(A,C,v,.094,0x605143);strip(D,F,v,.096,0x87776e);
  strip(C,D,v,.11,0x978775);
  strip([D[0],E-.033],D,v,.091,0x826f60);
  strip([C[0],E-.013],C,v,.104,0x88735e)
 }
 for(const t of [.15,.411,.794]){const a=[D[0]*(1-t)+L*t+.021,D[1]*(1-t)+E*t+.012];stick(pt(a,-B),pt(a,B),.017,.047,0x635b58)}
 stick(pt(C,-B),pt(C,B),.151,.108,0x514545);
 g.shadow(x,z,w*1.45,d*1.48,height(x,z)+.045)
}

function villa(g,nav,row,height){
 const [x,z,w,d,f,wall,roof,kind,angle,parts,[E,H]]=row;
 const id=survey.indexOf(row),frame=place(g,row,height);
 if(row===adjacent[12])return openGambrel(g,nav,row,height,frame);
 const barn=row===adjacent[7]||row===adjacent[10];
 const {q,tri,stick,p,box,bottom,l:L,b:B}=frame;
 const l=L-.271,b=B-.274,rise=H-E;
 const r=random(Math.round((x+283)*18731+(z+250)*1047));
 const close=Math.hypot(x,z)<79;
 const known=[0,2,3,5,6,28,29,46,50,52,53,54,66,67,68,69,70,84,85,86,88].includes(id);
 const detail=close||known;
 const two=kind===4,brick=id===84||id===6||two&&id!==3&&r()<.49;
 const storey=two?E*.529:0;
 const trim=barn?0x695c50:id===66?0xefe5ce:known&&id!==50||r()<.62?0xe9e2cf:blend(wall,0x6e4631,.49);
 const eave=tint(wall,.725);
 const metal=![29,50,52,53,54,68,85,86].includes(id)&&((roof>>16)&255)!==((roof>>8)&255)&&Math.abs((roof>>16)-(roof&255))>11;
 const mat=metal?'iron':'slate';
 const clear=(side,u,size=.4)=>!parts.some(([face,a,b,,,type])=>face===side&&type!==2&&u+size>a&&u-size<b);
 const sideClear=(local,u,size)=>{const side=(local+f)%4;return clear(side,u*[1,-1,-1,1][side],size)};
 nav.box(x,z,w-.48,d-.48,0,.19);
 box(0,bottom,0,l*2,.26-bottom,b*2,0x564f46,'gravel');
 box(0,.248,0,2*l,E-.248,2*b,tint(wall,detail?.89:1),brick?'painted':'plank');
 function win(side,X,Z,Y,W,H,bar,glass=0x384142){
  const dx=[1,0,-1,0][side],dz=[0,-1,0,1][side];
  const panel=(u,v,y,w,h,col)=>q(...[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([a,t])=>
   [X+(u+a*w)*dx-v*dz,y+t*h,Z+(u+a*w)*dz+v*dx]),col);
  panel(0,.027,Y-.047,W+.194,H+.174,eave);
  panel(0,.035,Y,W+.147,H+.14,trim);
  panel(0,.049,Y+.069,W,H,glass);
  panel(0,.051,Y+.073,W,.109,blend(glass,0x8095aa,.46));
  for(let i=1;i<=bar;i++)panel(W*(i/(bar+1)-.5),.059,Y+.066,.044,H,trim);
  if(detail){
   panel(0,.061,Y+H*.78,W,.044,trim);
   box(X-.077*dz,Y-.032,Z+.077*dx,dx?W+.25:.16,.064,dx?.16:W+.25,tint(trim,.89));
   box(X-.079*dz,Y+H+.138,Z+.079*dx,dx?W+.22:.158,.061,dx?.158:W+.22,trim)
  }
 }
 for(const k of [-1,1]){
  const end=k*b,side=k>0?0:2,flank=k>0?1:3;
  if(detail&&!brick){
   const horiz=known?id!==52&&id!==85:r()>.17;
   const N=horiz?Math.round((E-.22)/.151):Math.ceil(l*2/.155);
   for(let j=0;j<N;j++){
    const h=(E-.268)/N,Y=.255+h*j,X=-l+j*2*l/N,step=l*2/N;
    const tone=tint(wall,r(.922,1.087)*(two&&Y>storey?1.063:1));
    if(horiz){
     q([-l,Y,end+.008*k],[l,Y,end+.008*k],[l,Y+h-.008,end+.008*k],[-l,Y+h-.008,end+.008*k],tone,'plank');
     q([k*(l+.009),Y,-b],[k*(l+.009),Y,b],[k*(l+.009),Y+h-.009,b],[k*(l+.009),Y+h-.009,-b],tone,'plank')
    }else q([X,.242,end+.01*k],[X+step-.008,.242,end+.01*k],[X+step-.008,E,end+.01*k],[X,E,end+.01*k],tone,'plank')
   }
  }
  for(const j of [-1,1])box(l*j,.218,end,.143,E-.209,.114,tint(trim,.865));
  box(0,E-.139,end,2*l,.128,.132,id===68||id===85||id===86?trim:eave);
  if(two){
   box(0,storey-.12,end,2*l+.117,.127,.15,tint(trim,.93));
   box(k*l,storey-.12,0,.151,.127,b*2+.121,tint(trim,.93));
  }
  const face=id===53?0x245198:id===66?0x8dc9c0:id===85?0x804b39:id===88?0x77452f:tint(wall,r(.889,1.06));
  if(kind===3){
   const m=L*(id===53?.362:.746),h=E+rise*(id===53?.759:.735);
   q([-l,E,end],[l,E,end],[m,h,end],[-m,h,end],face,'plank');
   tri([-m,h,end],[m,h,end],[0,H,end],face,'plank')
  }else tri([-l,E,end],[l,E,end],[0,H,end],face,brick?'painted':'plank');
  if(id===52&&k>0){
   win(0,0,end,E+.371,.624,1.117,1,0x333c40)
  }else if(id===53&&k>0){
   box(0,E+1.172,end+.037,.766,.388,.053,0x1b2546,'plain');
   box(0,E+1.56,end+.048,.848,.066,.107,0x8298a8)
  }else if(id===54){
   box(0,E+.247,end+k*.031,.336,.144,.061,0x40332e)
  }else if(id===66&&k>0){
   // Тёмное квадратное слуховое окошко под коньком бирюзового фронтона.
   box(0,E+1.06,end+.025,.608,.609,.044,0xb1d1bc);
   box(0,E+1.103,end+.067,.489,.515,.042,0x202b30,'plain')
  }else if(barn){
   for(let j=-6;j<=6;j++){
    const v=.206*j,off=rise*(1-Math.abs(v)/l)-.217;
    if(off>.119)box(v,E-.03,end+k*.026,.19,off,.049,tint(0x524339,r(.72,1.18)),'storewood')
   }
  }else if(id===50||id===84||two&&rise<2.36||id===2){
   if(id!==50&&id!==84)box(0,E+.345,end+k*.023,.377,.213,.044,0x443623)
  }else if(rise>1.51){
   const ww=id===85?1.076:id===68?.674:id===86?.613:Math.min(1.108,l*.422);
   const wh=id===85?1.14:id===68?.897:Math.min(.995,rise*.43);
   win(side,0,end,E+(id===85?.801:id===68?.462:id===86?.593:.22),ww,wh,id===86?0:1,id===85?0x48474c:0x334046);
   if([68,85,86].includes(id)){
    box(0,E+.067,end+.053*k,2*l-.137,.093,.122,trim);
    box(0,E+.213,end+.054*k,2*l-.398,.039,.13,tint(trim,.884));
   }
  }else if(detail)box(0,E+.33,end+k*.023,.377,.226,.042,0x443623);
  // Боковые рамы. У ближайшей бирюзовой дачи (V07) к нам обращена глухая стена.
  const count=id===29?2:id===2?1:barn||id===50||[0,52,53,54].includes(id)&&k<0||[5,6].includes(id)&&k>0?0:b>3.237&&two?3:b>2.13?2:1;
  for(let j=0;j<count;j++){
   const u=id===2?-.961:((j+.5)/count-.5)*(2*b)*.965;
   if(sideClear(flank,-k*u,.562)){
    win(flank,k*l,u,two?.731:.898,id===29?(j?1.31:.63):id===2?.91:Math.min(1.331,b*.529),two?.905:1.024,id===29?(j?2:0):j?1:2)
   }
   if(two)win(flank,k*l,u,storey+.386,Math.min(1.161,b*.49),Math.min(1,E-storey-.69),j%2?2:1)
  }
  if(two){
   const n=id===84&&k>0?1:l>3?3:2;
   for(let j=0;j<n;j++)win(side,n===1?1.065:((j+.5)/n-.5)*2*l,end,storey+.393,n===1?1.304:1.075,Math.min(.921,E-storey-.747),n===1?2:1)
  }
  // Размеры в обмере даны со свесом. Стык и нижняя кромка попадают на замеренные высоты.
  const A=[0,H,-B],D=[L*k,E-.071,-B];
  const pieces=kind===3?[A,[L*k*(id===53?.379:.769),E+rise*(id===53?.765:.74),-B],D]:[A,D];
  const length=B*2;
  for(let j=1;j<pieces.length;j++){
   const P=pieces[j-1],Q=pieces[j],dv=[0,0,length],R=add(Q,dv),T=add(P,dv);
   const tone=id===53&&j===1?0x98584a:id===46&&j===1?0xb06073:roof;
   const ripple=barn||[50,52,53,54,68,69,85,86].includes(id);
   if(ripple){
    const X=p(P),Y=p(Q),Z=p(T);
    corrugated(g,X,Y,Z.map((v,i)=>v-X[i]),Math.round(length/.181),.017,tone,{rows:kind===3?1:2,seg:5,mat:'slate'})
   }else q(P,Q,R,T,tone,mat);
   stick(P,Q,.11,.13,tint(trim,.929));stick(T,R,.12,.137,trim);
   if(detail){
    const n=ripple?0:Math.round(length/(metal?.566:1.061));
    for(let i=1;i<n;i++)stick(mix(P,T,i/n),mix(Q,R,i/n),.024,.038,tint(tone,.749),mat);
    if(!metal&&!ripple)stick(mix(P,Q,.48),mix(T,R,.48),.055,.039,tint(tone,.719),mat);
    for(const v of [T,P]){
     const s=v===P?-1:1,U=v===P?Q:R;
     stick(add(v,[0,-.115,.005*s]),add(U,[0,-.115,.005*s]),.08,.064,tint(eave,.83));
    }
   }
  }
  stick(D,add(D,[0,0,length]),.112,.126,eave)
 }
 box(0,H-.039,0,.143,.11,2*B+.064,tint(roof,.82),'iron');
 if(id===5){
  // V42, 01:10–01:16. Здесь виден глухой зелёный бок с двумя белыми стойками.
  for(const v of [-b,b])box(l+.054,.171,v,.105,E-.16,.168,0xe1dece);
  const slope=t=>H-(rise+.071)*t/L+.031;
  const seam=(s,z)=>[s,slope(s),z];
  // Отогнутый участок металла отбрасывает косую тень на красный лист.
  q(seam(.041,-.395),seam(1.218,-.395),seam(1.463,1.458),seam(.041,1.397),0xbe6556,'iron');
  stick(seam(1.218,-.395),seam(1.463,1.458),.041,.053,0x7d2b23,'iron');
  stick(seam(.08,-.395),[1.196,slope(1.196)+.218,-.395],.104,.148,0x8a392e,'iron');
  // Под коротким щитком сложены остатки досок.
  for(let i=0;i<10;i++)box(l+.641,.068+i*.081,-1.468,1.134,.076,1.677+i*.026,tint(0x866044,r(.726,1.217)),'storewood');
  q([l+.13,.911,-.458],[l+.13,.915,-2.491],[l+1.356,.817,-2.474],[l+1.356,.816,-.456],0x625957,'slate');
 }else if(id===52){
  // № 146. Рисунок обшивки сходится к светлым стойкам. В последнем пролёте тёмный проём.
  const edge=b-1.033,step=(edge+b-.069)/4;
  for(let i=0;i<4;i++){
   const lo=-b+.036+i*step,hi=lo+step;
   for(let j=-9;j<18;j++){
    const v=.276+j*.176,s=Math.max(0,.262-v),t=Math.min(step,E-.111-v);
    if(t-s<.023)continue;
    const end=a=>i%2?hi-a:lo+a;
    stick([-l-.013,v+s,end(s)],[-l-.013,v+t,end(t)],.021,.021,i%2?0x75aecb:0x99c5d9);
   }
   box(-l-.021,.23,hi,.04,E-.234,.068,0x90bed0);
  }
  box(-l-.039,.231,b-.501,.049,2.111,.877,0x1c2329);
  box(-l-.059,.262,b-.897,.062,2.014,.092,0x668fb4);
  win(3,-l,-.863,.754,.942,1.278,1);
  for(let z of [-.863-.24,-.863+.24])for(let sign of [-1,1])
   stick([-l-.079,.826,z+sign*.206],[-l-.079,1.741,z-sign*.206],.024,.033,trim);
  box(-l-.079,E-.114,0,.12,.113,2*b+.094,0x2e4e69);
  box(0,E-.149,b+.041,2*l+.107,.136,.117,0x304d70);
 }else if(id===54){
  const A=[-.928,H-.928/L*(rise+.071)+.051,-.853],P=add(A,[-.384,-.384/L*(rise+.071),0]);
  q(A,P,add(P,[0,0,.557]),add(A,[0,0,.557]),0x403428,'iron');
  for(const z of [-.798,-.363])box(-1.12,H-.702,z,.055,.325,.073,0x473a2e,'iron');
 }
 if(id===28){
  for(const side of [-1,1]){
   const A=[0,H+.035,-1.886],P=[L*side,E-.047,-1.886];
   q(A,P,add(P,[0,0,1.973]),add(A,[0,0,1.973]),0x938d89,'slate')
  }
 }
 if(x===-3.32){
  // На верхней трети одного ската лист заменён тёмным железом.
  const A=[0,H+.02,-.73],end=mix(A,[-L,E-.05,-.73],.545);
  q(A,end,add(end,[0,0,.89]),add(A,[0,0,.89]),0x7a4834,'iron');
  // Тонкие волны шифера и тёмная полоса на стене под окнами мятной дачи.
  for(let j=1;j<56;j++){
   const v=-B+2*B*j/56;
   stick([0,H+.007,v],[-L,E-.069,v],.028,.021,j%3?0x98908c:0xa19b94,'slate')
  }
  box(-l-.037,.737,0,.104,.056,2*b+.067,0x495d52);
  for(let j=0;j<9;j++){
   const u=r(-l-1.47,-l-.52),v=r(-b+.185,b-.1),m=[0xb8754d,0xd1d1bd,0x88a488,0x775d52][j%4];
   const A=p([u,.023,v]);
   g.cyl(...A,.129,.283,m,11,.156,'iron');
   g.cyl(...add(A,[0,.278,0]),.147,.008,0x433122,11)
  }
  for(let i=0;i<6;i++)box(-l-.51,.12,-b+.96+i*.649,.77,.265,.54,i%3?0x88816c:0xa68973);
  for(const [u,v,c] of [[-l-.77,2.27,0x508ea1],[-l-1.31,2.49,0x8d5138]]){
   const A=p([u,.045,v]);g.cyl(...A,.315,.891,c,10,.308,'iron');g.cyl(...add(A,[0,.895,0]),.289,.018,0x242d2b,10)
  }
 }
 if(![5,52,53,54].includes(id)&&(kind!==0||id!==50&&id!==-1&&r()<.5)){
  const X=id===0?-.93:id===6?.79:id===68?-.391:id===84?1.14:l*r(-.52,.49);
  const Z=id===0?.347:id===6?.618:id===68?-1.531:r(-b+.662,b-.467);
  const ty=H+(id===68?.69:.46);
  const A=p([X,E+.238,Z]),B=p([X,ty,Z]);
  const col=id===0||id===2||id===6?0xe9e7dc:0x4c433e;
  if(id===84||brick&&id!==6){
   box(X,E+.142,Z,.312,ty-E-.142,.364,id===84?0xa25643:0xb7aca6,'painted');
   box(X,ty-.018,Z,.392,.097,.425,0xaaa196,'iron')
  }else{
   g.pole(A,B,id===0?.111:.093,col,8,.091,'iron');
   g.pole(B,add(B,[0,.077,0]),.172,0x554c44,8,.043,'iron')
  }
 }
 const door=(side,u,v,col,sz=1.912)=>{
  const s=side===0?1:-1;
  box(u,.237,v+s*.055,.956,sz,.095,trim);
  box(u,.257,v+s*.113,.821,sz-.094,.041,col);
  if(detail){
   box(u-.298,1.048,v+s*.141,.133,.05,.095,0x352f26,'iron');
   box(u,bottom,v+s*.29,1.242,.219-bottom,.534,0x716050)
  }
 };
 if(barn){
  const clear=E-.279;
  for(let k=0;k<7;k++)box((k-3)*.166,.139,b+.041,.162,clear,.046,tint(0x655442,r(.762,1.232)),'storewood');
  for(let y of [.355,clear-.08])box(0,y,b+.071,1.23,.11,.076,0x574334,'storewood');
  stick([-.512,.356,b+.09],[.51,clear-.081,b+.09],.111,.051,0x56402f,'storewood');
 }else if(id===-1){
  door(0,l*.37,b,tint(wall,.832),Math.min(1.835,E-.244))
 }else if(id===50){
  // Маленькая постройка с отдельным синим полотном ворот между теплицами.
  box(0,.233,b+.033,2.889,1.982,.062,0x493931,'storewood');
  for(let k of [-1,1]){
   box(k*.659,.246,b+.092,1.282,1.791,.068,k<0?0x575454:0x646779);
   for(let y of [.465,1.723])box(k*1.161,y,b+.133,.273,.06,.04,0x332628,'iron');
  }
  box(-.069,1.341,b+.153,.211,.041,.05,0x938477,'iron');
 }else if(id===5){
  door(0,-1.203,b,0x305a53);win(0,.737,b,.724,.934,.789,1);
 }else if(id===6){
  door(0,-1.17,b,0x57483c);win(0,1.222,b,.666,1.416,1.067,2);
 }else if(id===52){
  win(0,.583,b,.741,.758,1.282,1);
  door(0,-1.893,b,0x294967);
 }else if(id===53){
  door(0,-1.475,b,0x486692);
 }else if([68,85,86,88,84].includes(id)){
  if(id!==85&&id!==86)win(0,id===84?-.914:0,b,.849,id===68?1.574:1.446,1.037,2);
  if(id===68){
   // Справа от большого белого переплёта отступ под скатом, в глубине тёмный вход.
   box(l+.034,.213,2.435,.09,2.025,.945,0x432a21);
   box(l+.078,.219,2.435,.05,1.911,.811,0x302823);
   box(l+1.431,.223,2.413,.109,2.312,1.336,0xd58041);
   box(l+1.174,.239,3.034,.537,2.239,.121,0xe78f43);
   box(l+1.135,1.535,3.118,.344,.671,.084,trim);
   box(l+1.135,1.594,3.182,.256,.552,.053,0x56433a)
  }else if(id===84)door(0,1.396,b,0x976951)
 }else{
  const U=l-.674,W=Math.min(1.319,l*.62),X=-l*.464;
  if(sideClear(0,X,W*.5))win(0,X,b,two?.741:.883,W,two?.884:1.007,1);
  if(l>2.571&&sideClear(0,.479,.449))win(0,.479,b,.882,.794,.943,1);
  if(sideClear(0,U,.472))door(0,U,b,tint(wall,.686),Math.min(1.931,E-.272))
 }
 if(id!==50&&id!==-1&&sideClear(2,0,.762))win(2,0,-b,.874,Math.min(1.633,l*.728),.978,2);
 for(const part of parts)wing(g,nav,row,part,frame,detail);
 g.shadow(x,z,w*1.463,d*1.469,height(x,z)+.055)
}

function glasshouse(g,nav,row,height){
 const [x,z,w,d,arch]=row;
 const {p,box,stick,q,tri,l,b,bottom}=place(g,[x,z,w,d,w>d?1:0,0,0,0,row[8]],height);
 const portal=row===distantGlass[4]; // V42. Открытый белый торец у зелёной дачи.
 const r=random(3721+x*603+z*726),tone=portal?0xcdd1c6:r()<.35?0x567062:0x655e51;
 const shape=arch?Array.from({length:11},(_,i)=>[-l*Math.cos(i*PI/10),.273+1.863*Math.sin(i*PI/10)]):[[-l,.239],[-l,1.625],[0,2.335],[l,1.625],[l,.239]];
 const color=arch?0xd9e1ce:0xb7c6b7;
 nav.box(x,z,w,d);
 box(0,bottom,0,l*2,.353-bottom,b*2,0x71634d);
 const N=Math.ceil(b*1.75);
 const P=(i,k)=>[...shape[i],k];
 for(let j=1;j<shape.length;j++){
  q(P(j-1,-b),P(j,-b),P(j,b),P(j-1,b),portal?0xf1f4ee:color,portal?'poly':'oldglass');
  if(!arch||j===5)stick(P(j,-b),P(j,b),.067,.058,tone);
  for(let k=0;k<=N;k++){
   const v=b*(2*k/N-1);
   if(arch)g.pole(p(P(j-1,v)),p(P(j,v)),.026,tone,4,.026,'plain',false);
   else stick(P(j-1,v),P(j,v),.067,.067,tone)
  }
  for(const s of [-1,1]){
   if(portal&&s===1){
    const v=i=>[Math.max(-.421,Math.min(.421,shape[i][0])),1.811,b];
    tri(P(j-1,b),P(j,b),v(j),0xf4f6ed,'poly');
    if(v(j-1)[0]!==v(j)[0])tri(P(j-1,b),v(j-1),v(j),0xf4f6ed,'poly')
   }else tri(P(j-1,s*b),P(j,s*b),[0,.241,s*b],color,'oldglass')
  }
 }
 for(let s of [-1,1]){
  box(s*.423,.277,b+.031,.064,1.54,.072,tone);
  box(s*.747,.258,0,.763,.591,b*1.916,0x486634,'lawn');
  if(Math.hypot(x,z)<69)for(let i=0;i<16;i++){
   const A=p([s*r(.55,.91),.373,r(.19-b,b-.19)]);
   shoot(g,A,add(A,direction(i*1.78,.36,r(.601,1.32))),.859,blend(0x48672c,0x879641,r()),'twig',r(-1.19,1.16))
  }
 }
 box(0,1.733,b+.039,.912,.085,.078,tone);
 if(portal)for(const s of [-1,1]){
  tri([s*l,.273,b],[s*.42,1.81,b],[s*.42,.273,b],0xf4f5ed,'poly');
  stick([s*l,.38,b],[s*.42,.38,b],.039,.036,0xc9cabb);
  const a=[.426,.306,b+.046],c=[.733,.306,b+.856];
  if(s===1){
   for(const e of [a,c])stick(e,add(e,[0,1.458,0]),.05,.046,0xe0e3d9);
   for(const h of [0,.673,1.458])stick(add(a,[0,h,0]),add(c,[0,h,0]),.047,.048,0xdddcd1);
   q(a,c,add(c,[0,1.458,0]),add(a,[0,1.458,0]),0xe8eae1,'poly')
  }
 }
}


// Выемки по краям грядок, поперечные полосы и зелёные межи продолжают
// видимый ритм посадок. Детали вдали оценены по расстояниям между крышами.
const used=[...adjacent,...survey,...distantGlass,...nearGlass].map(row=>{
 const points=outline(row),x=points.map(q=>q[0]),z=points.map(q=>q[1]);
 return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
});
function busy(x,z,u,v){
 return used.some(([a,b,c,d])=>x+u>a&&x-u<c&&z+v>b&&z-v<d)
}
function foliage(g,height,x,z,h,w,r,hedge=false){
 const near=Math.hypot(x,z)<65;
 const y=height(x,z),P=[x,y-.164,z],T=add(P,[r(-.21,.22),h*.759,r(-.21,.22)]);
 const tone=hedge?blend(0x345625,0x6c8037,r()):blend(0x415c2e,0x859643,r());
 const bark=h>5.3&&r()<.22?0xb7b299:0x5c4935;
 if(!hedge)g.pole(P,T,h*.022,bark,6,.045,'plank',false);
 const n=near?hedge?8:13:hedge?5:9;
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,a=2.3997*i+r(-.34,.17);
  const root=hedge?P:mix(P,T,.309+t*.63);
  const mid=add(root,direction(a,w*r(.22,.55)*(1-t*t*.47),h*(hedge?.403+.287*t:.122)));
  if(!hedge&&near)g.pole(root,mid,.033,bark,4,.016,'plain',false);
  const N=near?hedge?9:12:hedge?5:6;
  for(let j=0;j<N;j++){
   const k=a+j*2.4;
   const low=hedge?mix(P,mid,.106):mix(root,mid,.356);
   const tip=add(mid,direction(k,w*r(.176,.569),h*r(hedge?.05:-.15,.245)));
   shoot(g,j%3?mid:low,tip,w*r(.522,1.04),tint(tone,r(.758,1.068)*(.824+.245*t)),'twig',r(-1.61,1.63))
  }
 }
 if(near)g.shadow(x,z,w*1.91,w*1.77,y+.036,.36)
}
// Плотная земля на продолжении первой аллеи и на следующих проездах.
// Поперечный профиль повторяет рельеф и оставляет свободными перекрёстки.
function track(g,height,i,x1,x2,r){
 const offsets=[-2.05,-1.54,-1.14,-.57,-.269,.287,.554,1.112,1.55,2.01];
 const colors=[0x80914c,0xb4a486,0xdbc7ab,0xc7b396,0xbaaa89,0xc8b291,0xddc9ad,0xb4a789,0x8d9251];
 const n=Math.ceil((x2-x1)/1.638);
 let prev;
 for(let j=0;j<=n;j++){
  const t=j/n,x=x1+t*(x2-x1),z=avenueZ(i,x);
  const curr=offsets.map((offset,k)=>{
   const a=z+offset+.106*Math.sin(x*.319+i)+.051*Math.cos(x*.55)+(k===0||k===9?r(-.176,.095):r(-.049,.047));
   return [x,height(x,a)+(k===0||k===9?.032:k===4||k===5?.112:.098)+r(-.004,.007),a]
  });
  if(j)for(let k=0;k<9;k++){
   const u=(j-1)*.68,v=offsets[k],w=offsets[k+1];
   g.q(prev[k],prev[k+1],curr[k+1],curr[k],tint(colors[k],r(.963,1.034)),k===0||k===8?'lawn':'dust',[u,v,u,w,u+.68,w,u+.68,v])
  }
  prev=curr
 }
}
export function district(g,nav,elevation){
 const height=(x,z)=>elevation(...city(x,z))-base;
 const rand=random(718517);
 for(let i=0;i<4;i++){
  const chosen=([,z])=>i===0?z> -17.81:i===1?z<=-17.81&&z> -84.46:i===2?z<=-84.46&&z> -151:z<=-151;
  for(const row of [...survey,...adjacent].filter(chosen))if(row[7]!==-1&&row[7]!==5)villa(g,nav,row,height);
  for(const row of distantGlass.filter(chosen))glasshouse(g,nav,row,height);
  g.flush('ЧМЗ-1 · дома и теплицы вдоль проезда '+(i+1));
  if(!i){
   track(g,height,0,-201.22,-27.962,rand);
   track(g,height,0,28.027,91.37,rand)
  }else track(g,height,i,-199.918,i===3?89.12:91.39,rand);
  g.flush('ЧМЗ-1 · межи, проезд '+(i+1))
 }
 allotments(g,height,foliage,busy);
 forestEdge(g,height,rand);
 // V39. Провода уходят вдоль кромки аллеи.
 for(const [start,stop,s] of [[-35.92,-196.27,-1],[35.086,87.74,1]]){
  let end=start;
  for(let j=1;Math.abs(end-stop)>3;j++){
   const u=end+s*Math.min(18.65+rand(-.91,1.32),Math.abs(stop-end));
   const Z=18.76,Y=height(u,Z);
   g.pole([u,Y-.167,Z],[u+.077,Y+6.827,Z-.034],.109,0x715e4c,7,.077,'plank');
   g.box(u+.053,Y+6.39,Z,.087,.084,1.174,0x635d55);
   for(const sign of [-1,1]){
    g.cyl(u+.071,Y+6.47,Z+sign*.45,.041,.115,0xd9ccae,6);
    const line=[];
    for(let i=0;i<=9;i++){
     let t=i/9;
     line.push([end+.071+(u-end)*t,height(end,Z)*(1-t)+Y*t+6.56-.526*Math.sin(t*PI),Z+sign*.45])
    }
    g.line(line,.011,0x332e27,4)
   }
   end=u
  }
 }
 g.flush('Вдоль первой аллеи');
}

// Между парниками через первую аллею и тыльной стороной гаражей
// сплошная полоса крон на подложке. На V48–50 видны просветы и бочки.
function forestEdge(g,height,r){
 const {box,stick,pole}=g;
 for(let x=-187;x<89;x+=r(1.43,2.74)){
  const z=r(62.76,68.91);
  if(r()<.13&&x< -57)continue;
  foliage(g,height,x,z,r(4.9,9.34),r(3.1,5.2),r);
  if(r()<.72)foliage(g,height,x-.09,z-1.383,r(1.915,3.393),r(1.96,3.31),r,true)
 }
 for(const [x0,x1,z0,z1] of [[-42.72,-11.97,74.03,73.11],[-1.88,93.46,72.79,74.12]]){
  const n=Math.round((x1-x0)/3.42),P=t=>[x0+(x1-x0)*t,z0+(z1-z0)*t];
  const roof=(height(...P(0))+height(...P(1)))*.5+3.149;
  for(let j=0;j<n;j++){
   const [x,z]=P((j+.5)/n),d=(x1-x0)/n,top=roof+r(-.087,.067),y=height(x,z)-.43;
   if(top<y+.4)continue;
   const c=blend(0x756254,0xa99a86,r());
   box(x,y,z-.096,d-.016,top-y,.185,c,'gravel');
   box(x,top,z+3.297,d-.01,.126,7.31,blend(0x48484b,0x877d74,r()),'felt');
   box(x+d/2,top-.083,z+3.297,.08,.201,7.41,tint(c,.661));
   box(x-d*.476,y,z-.195,.115,top-y,.089,tint(c,.738),'gravel')
  }
 }
 // Небольшие проходы вдоль посадок. Выложенные разными материалами
 // дорожки и границы грядок на V42, V47 и V48.
 const P=(x,z)=>[x,height(x,z)+.079,z];
 for(const [x,a,b,t] of [[-34.78,16.927,-19.94,.42],[-50.51,-12.551,16.88,.55],[-6.931,24.011,59.3,.61],[7.37,25.338,57.934,.469],[34.46,-15.2,17.53,.58],[10.46,-46.23,-31.41,.54],[-13.58,-45.417,-31.35,.43]]){
  const n=Math.ceil(Math.abs(a-b)/1.18);
  for(let i=0;i<n;i++){
   const z=a+i*(b-a)/n,Z=z+(b-a)/n;
   if(busy(x,z,t*.5,.656))continue;
   g.q(P(x,z),P(x+t,z),P(x+t,Z),P(x,Z),tint(0xb19e82,r(.828,1.094)),'gravel')
  }
 }
 for(let j=0;j<13;j++){
  const x=-8.46+j*1.603,z=37.97+r(-.48,.42);
  if(busy(x,z,.571,.914)||j===1||j===10)continue;
  foliage(g,height,x,z,r(1.13,1.938),r(1.408,1.916),r,true)
 }
 for(const [a,z,c]of [[-5.844,38.557,0x4c9892],[-4.961,38.641,0x529088],[-7.944,46.59,0x516e63],[-40.3,2.5,0x325876],[-39.65,2.52,0x896452],[40.96,-6.84,0x4e8479]]){
  const y=height(a,z);
  g.cyl(a,y,z,.304,.866,c,10,.312,'iron');
  g.cyl(a,y+.873,z,.281,.003,0x2d3739,10);
  for(const v of [.22,.633])g.cyl(a,y+v,z,.323,.023,tint(c,.74),10)
 }
 // V48. Между двумя голубыми бочками и домом три гряды,
 // средняя частично накрыта светлым полотном на невысоких дугах.
 const rowRand=random(148493);
 for(let k=0;k<3;k++){
  const x=-5.64+k*1.424,z=39.56+k*.21,len=10.67-k*.188;
  const pt=(x,z,y=.169)=>[x,height(x,z)+y,z];
  const point=(s,t,h)=>pt(x+s*(.488+.012*Math.sin(5*t+k))-.089*t,z+t*len,h);
  for(let j=0;j<9;j++){
   let a=j/9,b=(j+1)/9;
   g.q(point(-1,a),point(1,a),point(1,b),point(-1,b),0x674a36,'dirt');
   for(let s of [-1,1]){
    stick(point(s,a,.121),point(s,b,.121),.059,.195,j%5?0xd1c9b0:0xa3a499,'plank');
    if(j%3===0)g.pole(point(s,a,.025),point(s,a,.308),.022,0x5b4a3f,6)
   }
  }
  for(let t of [0,1])stick(point(-1,t,.109),point(1,t,.109),.055,.209,0xb3a785,'plank');
  for(let j=0;j<83;j++){
   let t=rowRand(.022,.984);
   if(k===1&&t>.25&&t<.68)continue;
   const p=point(rowRand(-.761,.761),t);
   for(let i=0;i<7;i++){
    const a=2.4*i;
    shoot(g,p,add(p,direction(a,rowRand(.141,.36),rowRand(.145,k===0?.62:.383))),rowRand(.155,.315),blend(0x546a20,0x97ae52,rowRand()),'twig',a)
   }
  }
  if(k!==1)continue;
  const hood=(i,j)=>point(Math.cos(i*PI/8),.258+j*.084,.262+.543*Math.sin(i*PI/8)-.067*(j%2));
  for(let j=0;j<=5;j++)for(let i=0;i<8;i++){
   if(j%2===0)stick(hood(i,j),hood(i+1,j),.027,.022,0x625b52,'iron');
   if(j!==5)g.q(hood(i,j),hood(i+1,j),hood(i+1,j+1),hood(i,j+1),0xe3dfcb,'painted')
  }
 }
 for(let [x,z,h,w] of [[.67,51.637,4.52,2.24],[-9.46,52.53,2.25,2.78],[2.74,47.52,2.54,1.67],[.236,49.11,1.42,1.73],[-10.69,54.238,3.85,2.74],[5.938,48.86,2.279,1.95]]){
  foliage(g,height,x,z,h,w,rowRand,h<2.7)
 }
 g.flush('За проездом · деревья, дорожки и тыльная сторона гаражей')
}
export const laneMasks=[0,1,2].map(i=>{
 const L=i?-199.73:-201.17,R=90.75;
 return [[L,-1],[R,-1],[R,1],[L,1]].map(([x,s])=>city(x,avenueZ(i,x)+s*1.67))
});
