import * as THREE from 'three';
import {forms,add,mul,sub,norm,unit,cross,up,PI,TAU,tint,blend,mix} from './forms.js';
import {plane,strip,frame,panel} from './craft.js';
import {pail} from './props.js';
import {vines,cucumberZ,hoopLine} from './growing.js';
const steel=0x595550,iron=0x66503e,pipe=0xa4aaa4,wood=0x88796a;
function transparentDoor(g,moving,axis,k,hinge,w,y,h,skin,open,name){
 const pivot=new THREE.Group(),G=forms(pivot,g.materials,114);
 pivot.position.set(...plane(axis,k)(hinge,y));pivot.name=name;
 g.target.add(pivot);
 const tint=skin==='poly'?0xabb1a3:iron,p=plane(axis,0),poly=skin==='poly';
 frame(G,axis,0,0,w,.009,h,.04,.039,tint,true,'iron');
 panel(G,axis,0,.012,.028,w-.012,h-.017,poly?0xe3ecda:0xc2d4d8,poly?'hoop':skin,1,1);
 if(poly){
  frame(G,axis,.012,.011,w-.017,1.029,h-.03,.022,.031,0xa4a9a2,true,'iron');
  for(let a of [.033,w-.041])for(let u of [.085,.495,1.035,1.795]){
   G.pole(p(a,u,.018),p(a,u,.03),.006,0x706452,5)
  }
 }else{
  for(let j=0;j<2;j++)G.stick(p(.017,j*.998+.041,.024),p(w-.017,j*.998+.886,.024),.017,.017,0x714d36,'iron');
  G.stick(p(.038,.015,-.021),p(w-.036,.015,-.02),.038,.041,0x73614b,'iron')
 }
 for(const u of [.58,h*.71])strip(G,axis,.004,w*.5,u,w,.021,.034,tint,'iron');
 if(skin==='poly')G.stick(p(0,h,.012),p(w,.58,.012),.019,.019,tint,'iron');
 for(let s of [-1,1]){
  G.line([p(w-.073,.91,.021*s),p(w-.073,.91,.081*s),p(w-.09,1.042,.081*s),p(w-.09,1.043,.012*s)],.012,0x595142,7);
  G.cyl(...p(-.016,s<0?.183:1.548),.017,.108,0x75604c,8)
 }
 G.flush(name);
 moving.push({pivot,angle:(axis==='x'?-1:1)*open*1.646,amount:0,k,axis,y,center:hinge+w*.5,name})
}
function tee(g,a,b,w,h,c){
 const s=unit(sub(b,a)),D=unit(cross(s,[1,0,0])),K=mul(D,Math.sign(D[1])||1);
 g.stick(a,b,w,.006,c,'iron');
 const u=mul(K,-h*.51);
 g.stick(add(a,u),add(b,u),.006,h,c,'iron');
}
function panes(g,A,B,C,D,c,mat='glass'){
 const {rand:r}=g;
 if(mat==='film'){
  // Soft folds between the wooden bars, with film wrapped over the edge battens.
  const n=6,m=4,pattern=r(.4,1.2);
  let last=null;
  for(let j=0;j<=m;j++){
   let o=mix(A,D,j/m),p=mix(B,C,j/m),row=[];
   for(let i=0;i<=n;i++){
    let u=i/n;
    let d=Math.sin(PI*j/m)*Math.sin(PI*u)*(.022*Math.cos(i*2-j*.4+pattern)+.034);
    let X=add(mix(o,p,u),[0,0,d]);row.push(X);
    if(i&&j)g.q(last[i-1],last[i],X,row[i-1],tint(c,r(.92,1.025)),'sheet',
      [(i-1)/n,(j-1)/m,u,(j-1)/m,u,j/m,(i-1)/n,j/m])
   }
   last=row;
  }
 }else g.q(A,B,C,D,c,mat);
}
// Ряд над боком со стороны дома. Положение нахлёстов в долях
// ската от карниза к коньку по № 147, каждая полоса отдельно.
const cuts=[
 [.05,.257,.51,.62,.878],[.153,.494,.803],[.18,.398,.712],[.206,.397,.694],
 [.115,.278,.516,.752],[.173,.346,.641,.757],[.09,.18,.286,.418,.559,.693,.864],
 [.119,.348,.578,.814],[.184,.381,.689],[.063,.359,.671,.771,.867],[.078,.376,.663],
 [.11,.294,.498,.781,.916],[.196,.437,.532,.726,.832,.884],[.139,.432,.61,.851,.947],
 [.295,.459,.647,.865],[.122,.411,.559,.745],[.14,.438,.576,.742],[.106,.476,.71,.839]
];
const eaveMarks=[8,47,87,127,168,208,246,287,328,367,408,447,487,526,566,606,645,685,726];
const l=-6.65,b=1.71,center=-12.195,half=1.285;
function glasshouse(g,nav,moving){
 const {box,stick,pole,q,cyl,rand:r,line,rect,shadow}=g,F=.477,eave=1.906,ridge=2.728,span=b-l;
 shadow((l+b)*.5,center,10.37,4.73,.028);
 // Head and sides of the deep beds sit well above the paths outside.
 box((l+b)*.5,.01,center,span-.061,.444,2.52,0x47382b,'soil');
 box((l+b)*.5,.441,center,span-.058,.032,.731,0x735d4a,'dirt');
 rect((l+b)*.5,F,center,span-.043,.589,0xcab79c,'slag',0,span*.77,.589*.77);
 for(const sign of [-1,1]){
  const k=center+sign*half,Z=center+sign*.785;
  box((l+b)*.5,.393,Z,span-.049,.161,.949,0xcbaf94,'soil');
  for(let i=0;i<3;i++){
   const joints=[[l,-5.17,-2.09,-.145,b],[l,-3.171,.762,b],[l,-5.04,-2.101,.519,b]][i];
   for(let n=1;n<joints.length;n++){
    const a=joints[n-1],d=joints[n],h=.042+i*.158;
    box((a+d)/2,h,k-.057*sign,d-a-.007,.155,.083,tint(0x91816d,r(.81,1.14)),'plank');
    const y0=h+.002,y1=h+.151,z=k-sign*.0145,t=r(.2,1.988);
    q([a,y0,z],[d-.006,y0,z],[d-.006,y1,z],[a,y1,z],tint(0xe4ddd2,r(.83,1.122)),'footplank',
     [t,0,t+d-a,0,t+d-a,.176,t,.176]);
    for(let u of [a+.066,d-.069])pole([u,h+.08,z],[u,h+.08,z+.005*sign],.005,0x4d3829,6);
   }
  }
  box((l+b)*.5,.431,center+sign*.293,span,.166,.037,0xe7bd9d,'rimwood');
  for(let i=0;i<79;i++){
   let x=r(l+.04,b-.04),z=center+sign*r(.354,1.231),w=r(.003,.029);
   g.tri([x,.561,z],[x+w,.559,z+.019],[x-w*.814,.558,z+.021],tint(0xad9f7d,r(.53,1.123)))
  }
  for(let i=0;i<6;i++){
   const x=l+.321+i*1.395;
   box(x,.555,center+sign*.778,.144,.027,.889,tint(0xa79070,r(.68,1.15)),'plank',r(-.027,.031));
   box(x,.351,center+sign*.284,.042,.276,.034,0x67513b,'plank')
  }
  nav.box((l+b)*.5,Z,span+.033,.941,0,.063);
  // Continuous welded members and detachable film frames down the long walls.
  for(const y of [.515,eave-.04])box((l+b)/2,y,k,span,.043,.049,iron,'iron');
  let prev=l;
  for(let i=0;i<=18;i++){
   const x=l+span*(eaveMarks[i]-8)/718;
   const c=blend(iron,steel,r());
   if(!(i%2)){
    box(x,i%4===0?.006:.481,k,.029,i%4===0?eave:eave-.485,.033,c,'iron');
    box(x,.478,k+sign*.017,.013,eave-.49,.035,0x785d45,'iron');
   }
   const start=[x,eave,k+sign*.073],end=[x,ridge+.018,center];
   tee(g,start,end,.037,.038,steel);
   if(i%4===0||i===18){
    stick([x,.115,k-.057*sign],[x,.642,k-.048*sign],.041,.032,0x473124,'iron');
    for(let y of [.142,.433,.802])pole([x,y,k],[x,y,k+sign*.036],.011,0xa29a8c,7)
   }
   if(i){
    // Девять рам на двух стойках каждая. Средник заметно тоньше наружной обвязки.
    const t=k+.031*sign,u=i%2?prev:l+span*(eaveMarks[i-2]-8)/718;
    const vent=(i===9||i===10),H=vent?1.428:1.859;
    const a=prev+(i%2?.033:.012),d=x-(i%2?.012:.033);
    const C=sign>0&&i<=2?0xe1c898:blend(0xb9c0bd,0xdde3e4,r(.24,.99));
    const side=(U,Y)=>[U,Y,t+sign*.006];
    panes(g,side(a,.528),side(d,.528),side(d,H),side(a,H),C,'film');
    if(i%2){
     box(x,.513,t,.027,H-.495,.034,tint(wood,r(.715,.951)),'plank');
     for(let yy of [.533,H-.032])pole([x,yy,t+sign*.016],[x,yy,t+sign*.021],.0044,0x433320,6);
    }else{
     const l0=u+.013,l1=x-.013,v=t+.019*sign;
     frame(g,'x',t,l0,l1,.501,1.887,.033,.049,tint(wood,r(.756,.95)),true,'plank');
     for(let a of [l0+.009,l1-.009]){
      stick([a,.526,v],[a,1.864,v],.012,.009,tint(0xa5937f,r(.72,1.134)),'plank');
      for(let Y of [.552,.799,1.116,1.45,1.835])pole([a,Y,v],[a,Y,v+.012*sign],.0036,0x676055,6);
     }
     for(let Y of [.514,1.876])for(let a of [l0+.119,l1-.131]){
      box(a,Y,t+.023*sign,.064,.025,.007,0x695445,'iron');
      pole([a,Y,t],[a,Y,v+.014*sign],.006,0x564236,6);
     }
     if(vent){
      box((l0+l1)*.5,1.414,t,l1-l0,.041,.056,0x654e39,'plank');
      frame(g,'x',v,l0+.035,l1-.035,1.452,1.846,.024,.036,0x75604a,true,'plank');
      panes(g,side(l0+.067,1.47),side(l1-.068,1.47),side(l1-.068,1.83),side(l0+.067,1.83),0xdfdfcc,'film');
      box(u+.348,1.399,v+sign*.018,.031,.092,.018,0x503828,'iron');
      for(let h of [.12,.77])pole([u+h,1.853,v],[u+h+.076,1.853,v],.009,0x504938,6);
     }
    }
    const p=(u,t,d=.006)=>[u,eave+(ridge-eave+.018)*t+d,center+sign*(half+.073)*(1-t)];
    const parts=[0,...(sign>0?cuts[i-1]:[r(.303,.484),r(.576,.802)]),1];
    for(let j=0;j<parts.length-1;j++){
     const m=parts[j],h=parts[j+1],s=prev+.004,e=x-.004;
     const color=blend(0xaebebc,0xe6f2f4,r(.07,.903));
     // Кромка верхней заплаты лежит на нижней. В центре у поперечного
     // стыка видна тёмная прижимная скоба и белая кромка стекла.
     const thin=r(.002,.004),height=.007+.001*j;
     panes(g,p(s,m,height),p(e,m,height+.001),p(e,h,height+thin),p(s,h,height+thin),color,'canopy');
     if(j>0){
      const o=(prev+x)*.5+r(-.029,.019);
      q(p(s,m-.009,height+.002),p(e,m-.009,height+.003),p(e,m+.004,height+.003),p(s,m+.004,height+.002),tint(0xa7b3af,r(.77,1.026)),'haze');
      stick(p(s,m,height+.003),p(e,m,height+.004),.009,.004,tint(0x746f67,r(.711,1.091)),'iron');
      stick(p(o,m-.015,height+.005),p(o,m+.014,height+.006),.017,.007,0x615347,'iron');
      pole(p(o,m,.022),p(o,m,.027),.006,0x705d53,6);
      line([p(s,m-.006,.015),p(e,m-.006,.015)],.0017,0xc0d2cc,4);
     }
     if(r()<.146)line([p(s+.011,m+.004,.019),p(s+.075,m+.034,.018),p(s+.049,m+.052,.018),p(s+.025,m+.059,.018)],.0019,0x99a5a2,3);
    }
   }
   prev=x;
  }
  stick([l,eave+.03,k+sign*.055],[b,eave+.03,k+sign*.055],.073,.072,0x948475);
 }
 box((l+b)*.5,ridge,center,span+.089,.043,.084,0x77716b,'iron');
 for(let j=0;j<7;j++){
  let x=l+.046+j*(span-.074)/6;
  pole([x,1.815,center-half],[x,1.815,center-half+.369],.01,iron,7);
  pole([x,1.815,center+half],[x,1.815,center+half-.369],.01,iron,7);
  if(j%2===0)line([[x,2.085,center-1.009],[x,2.041,center],[x,2.085,center+1.009]],.0045,0x9a958a,4)
 }
 // Гнутые крючки под шпагат и две пары поперечных подкосов.
 for(const k of [4,12]){
  const x=l+span*(eaveMarks[k]-8)/718;
  for(const sign of [-1,1]){
   const low=[x,1.769,center+sign*1.241],high=[x,2.703,center];
   stick(low,high,.041,.054,0x5a5850,'iron');
   stick([x,1.546,center+sign*1.28],[x,2.109,center+sign*.93],.023,.031,0x67645c,'iron');
   pole([x-.026,2.666,center+sign*.034],[x+.026,2.666,center+sign*.034],.011,0x705a45,7)
  }
 }
 for(const sign of [-1,1]){
  const V=center+sign*.766;
  for(let i=0;i<15;i++){
   const x=l+.386+.52*i;
   g.line([[x-.033,2.187,V],[x-.011,2.199,V],[x+.009,2.184,V],[x,2.149,V],[x+.035,2.119,V]],.0035,0xd3cbb6,4);
   if(i%3===0){
    let U=center+sign*1.214;
    stick([x-.049,.493,U],[x+.016,1.91,U],.021,.02,0x756b52);
    box(x,1.18,U,.137,.018,.022,0x80735a,'plank')
   }
  }
 }
 // Both gables are glazed, including the end facing the shed.
 for(let X of [l,b]){
  const a=center-half,d=center+half,H=F+1.901,W=.436;
  const upper=z=>ridge-Math.abs(z-center)*(ridge-eave)/half;
  box(X,.044,center,.083,.424,2.517,0x806d57,'plank');
  for(let Y of [.168,.318,.454])box(X,Y,center,.097,.012,2.498,0x4a3e33,'plank');
  const p=plane('z',X);
  for(const sign of [-1,1]){
   let prev=center+sign*W;
   for(let i=1;i<3;i++){
    const z=center+sign*(W+(half-W)*i/2);
    const k=X===l?blend(0xbbbda2,0xe2d5bc,r()):tint(0xc9d6d2,r(.82,1.121));
    for(const [y,h]of [[F,1.297],[1.297,eave]])panes(g,p(prev,y),p(z,y),p(z,h),p(prev,h),k,'oldglass');
    q(p(prev,eave),p(z,eave),p(z,upper(z)),p(prev,upper(prev)),k,'oldglass');
    stick(p(prev,1.297),p(z,1.297),.021,.022,steel,'iron');
    stick(p(prev,eave),p(z,eave),.028,.022,steel,'iron');
    strip(g,'z',X,prev,.419,.037,upper(prev)-.409,.044,steel,'iron');
    prev=z;
   }
  }
  strip(g,'z',X,center,H,.911,.037,.04,steel,'iron');
  q(p(center-W,H),p(center+W,H),p(center+W,upper(center+W)),p(center-W,upper(center-W)),0xd7e0df,'glass');
  g.tri(p(center-W,upper(center-W)),p(center+W,upper(center-W)),p(center,ridge),0xc9d9db,'glass');
  if(X===b)transparentDoor(g,moving,'z',X+.023,center-W+.024,.822,F,1.894,'glass',1,'В теплицу с помидорами');
  else{
   // По № 107, в глухом застеклённом торце узкая верхняя форточка.
   panel(g,'z',X,center-W,F,center+W,1.892,0xd5d1b3,'oldglass');
   strip(g,'z',X,center,1.865,W*2,.035,.044,iron,'iron');
   strip(g,'z',X,center,.494,.029,1.386,.031,steel,'iron');
   stick(p(center-.351,.532),p(center-.034,1.877),.022,.025,iron,'iron');
   for(let s of [-1,1]){
    const a=center+s*.182,b=center+s*W;
    strip(g,'z',X,a,1.892,.026,.489,.033,steel,'iron');
    panel(g,'z',X,Math.min(a,b),1.895,Math.max(a,b),H,0xdfe5d6,'oldglass');
   }
   frame(g,'z',X+.017,center-.18,center+.18,1.922,H-.016,.021,.028,steel,true,'iron');
   const V=(u,t)=>p(center+u,H-t,-.44*t);
   q(V(-.16,.018),V(.16,.018),V(.16,.437),V(-.16,.437),0xd8e8e4,'glass');
   for(const s of [-1,1])stick(V(s*.173,.016),V(s*.173,.443),.015,.018,steel,'iron');
   stick(V(-.18,.441),V(.18,.441),.021,.018,steel,'iron');
   nav.wall('z',X,a,d,.052)
  }
 }
 box(1.731,.411,center,.167,.073,.977,0x84715f,'plank');
 for(let s of [-1,1]){
  box(2.095,.035,center+s*.411,.674,.068,.081,0x85715e,'plank');
  for(let j=0;j<2;j++){
   const x=2.237-j*.309,y=.193+j*.152;
   for(let a of [-1,1])cyl(x+a*.089,y,center+s*.366,.005,.002,0x5b4b3e,6);
   pole([x,y-.063,center+s*.357],[x,y-.063,center+s*.392],.009,0x70513d,6);
  }
 }
 box(2.35,.029,center,.082,.094,.929,0x927e68,'plank');
 // Two free-standing, slightly unequal treads, with the raised sill behind.
 for(let j=0;j<2;j++){
  const X=2.237-j*.309,Y=.183+j*.152;
  for(let s of [-1,1]){
   box(X,.024,center+s*.364,.281,Y-.043,.051,0x574431,'plank');
   box(X+s*.074,Y-.036,center,.143,.043,.872,tint(0x9b8975,r(.91,1.04)),'plank');
  }
  box(X-.117,.029,center,.044,Y-.057,.738,0x6c5944,'plank')
 }
 // Reused asphalt squares run around the corner of the hydrangea, clear of the bed.
 for(let i=0;i<7;i++)for(let j=0;j<9;j++){
  let x=1.912+i*.312,z=-13.792+.316*j;
  if((x>2.412&&z< -11.67)||(x>3.62&&z< -12.76))continue;
  box(x,.017,z,.304,r(.022,.033),.307,tint(0xbbaca1,r(.698,1.268)),'ash',r(-.03,.034))
 }
 // Лейка с синим корпусом, длинный носик с зелёным раструбом, вёдра под плёнкой.
 const X=1.066,Z=-11.635;
 cyl(X,.55,Z,.111,.263,0x1850ad,18,.123,'painted');
 cyl(X,.811,Z,.11,.008,0x253947,16);
 cyl(X,.816,Z,.082,.013,0x9dbcd3,16);
 g.loop(X,.782,Z,.144,.013,0x2d61ca,'z',19,1.24);
 pole([X-.07,.628,Z],[X-.286,.916,Z],.025,0x2661c8,9,.015);
 pole([X-.282,.907,Z],[X-.331,.973,Z],.016,0x28a779,10,.056);
 stick([l,1.185,center-half+.023],[b,1.185,center-half+.023],.028,.034,0x726045);
 for(let i=0;i<5;i++){
  let X=l+.79+i*1.564,Z=center-1.117;
  cyl(X,.551,Z,.078,.178,0xe4e1d4,12,.069,'enamel',false);
  cyl(X,.729,Z,.069,.007,0xfffdfa,12,.07,'painted');g.loop(X,.563,Z,.079,.005,0xedeee4,'y',14);
  if(i%2){
   pail(g,X+.219,.978,Z-2.156,.083,.157,0xe8e8da,true,'enamel',false);
   line([[X+.219,.99,Z-2.156],[X+.219,1.137,Z-2.156],[X+.219,1.185,center-half]],.0054,iron,5,'iron');
  }
 }
 g.flush('Таврик, стекло и съёмные рамы');
}
function arch(g,nav,moving){
 const {box,q,line,stick,cyl,rand:r,pole}=g,x=-10.68,A=5.96,B=10.08,R=1.46,h=.721,H=1.459;
 const point=(t,z,d=0)=>[x-(R+d)*Math.cos(t),h+(H+d-.084*Math.sin((z-A)*PI/(B-A)))*Math.sin(t),z];
 const P=(u,z)=>[x+u,h+H*Math.sqrt(Math.max(0,1-(u/R)**2)),z];
 const arc=z=>{
  const pts=[[x-R,.071,z]];
  for(let j=0;j<=28;j++)pts.push(point(j*PI/28,z));
  pts.push([x+R,.071,z]);return pts;
 };
 const strips=[0,.992,2.071,3.109,4.12];
 for(let i=0;i<strips.length;i++){
  const z=A+strips[i],K=arc(z);
  line(K,.016,0xc4c5b6,7,'iron');
  for(let j=1;j<K.length;j++){
   const C=i===0||i===4?0xd2cebd:i===2?0xdce0d3:0xbec4ba;
   stick(K[j-1],K[j],i===2?.044:.032,.026,C,'painted');
   if(j%3===0){
    const k=(j-1)*PI/28;
    pole(point(k,z,.009),point(k,z,.026),.009,0x6e6b5c,6);
   }
  }
  for(let s of [-1,1]){
   box(x+s*R-.014,0,z,.039,.709,.041,0x8f9088,'iron');
   for(let y of [.149,.44,.668])pole([x+s*R,y,z],[x+s*(R+.038),y,z],.008,0x6c6b61,6);
  }
  if(!i)continue;
  const L=arc(A+strips[i-1]);
  for(let j=1;j<K.length;j++){
   let a=L[j-1],b=K[j-1],c=K[j],d=L[j],v=j*.168;
   const color=blend(0xd1dad7,0xf3f6df,.433+.248*Math.sin(j*.23+i*.73));
   q(a,b,c,d,color,'hoop',[a[2]*2.82,v,b[2]*2.82,v,c[2]*2.82,v+.17,d[2]*2.82,v+.17])
  }

 }
 for(let k of [3,8,14,20,25])for(let i=1;i<strips.length;i++)
  pole(point(k*PI/28,A+strips[i-1],-.021),point(k*PI/28,A+strips[i],-.021),.012,0xc4c9c5,7);
 box(x,.01,8.019,2.934,.091,4.136,0x76604b,'dirt');
 for(let s of [-1,1]){
  const u=x+s*.917;
  box(x+s*1.423,.023,8.018,.086,.182,4.189,0x7d6247,'plank');
  box(u,.091,8.021,1.008,.137,4.11,0x8b694e,'soil');
  box(x+s*.384,.064,8.021,.039,.192,4.114,0x947958,'plank');
  for(let j=0;j<4;j++)box(x+s*.364,.021,6.309+j*1.141,.027,.281,.042,0x725033,'iron');
  pole([x+s*R,h-.026,A],[x+s*R,h-.026,B],.021,pipe,8);
  nav.box(u,8.02,1.031,4.149,0,.081);
 }
 for(let z of [A,B]){
  const p=plane('x',z),k=.445;
  for(let s of [-1,1]){
   for(let j=0;j<12;j++){
    const a=s*(k+(R-k)*j/12),b=s*(k+(R-k)*(j+1)/12);
    q(p(x+a,.097),p(x+b,.097),P(b,z),P(a,z),0xe2e2d1,'hoop',[a,.097,b,.097,b,P(b,z)[1],a,P(a,z)[1]]);
   }
   stick(p(x+s*k,.073),P(k*s,z),.027,.027,pipe,'iron');
   stick(p(x+s*k,.87),P(s*1.219,z),.028,.026,pipe,'iron')
  }
  for(let j=0;j<10;j++){
   let a=(j*.2-1)*k,b=a+k*.2;
   q(p(x+a,2.004),p(x+b,2.004),P(b,z),P(a,z),0xeeeade,'hoop',[a,2.004,b,2.004,b,P(b,z)[1],a,P(a,z)[1]])
  }
  frame(g,'x',z,x-k,x+k,.085,2.002,.036,.031,pipe,true,'iron');
  if(z===B){
   panel(g,'x',z,x-k,.08,x+k,2.01,0xdcd8ca,'hoop');
   box(x,1.372,z,k*2,.033,.037,pipe,'iron');
   nav.wall('x',z,x-1.444,x+1.444,.052)
  }else{
   transparentDoor(g,moving,'x',z-.019,x-k+.022,.841,.11,1.874,'poly',-1,'В теплицу с огурцами');
   // Небольшой козырёк над торцом, виден у края крыльца на № 148.
   q(p(x-.598,2.089),p(x+.598,2.089),p(x+.6,1.994,-.292),p(x-.601,1.994,-.292),0xebeacf,'hoop');
   for(let s of [-1,1])stick(p(x+s*.556,2.09),p(x+s*.556,1.999,-.27),.015,.015,0xbbbdaf,'iron');
   box(x,.062,z,.911,.054,.11,0x87704e,'plank')
  }
 }
 for(let j=0;j<3;j++)box(x,.025,A-.139-j*.218,.793,.044,.21,tint(0x8b7661,r(.83,1.17)),'plank',r(-.025,.017));
 for(let j=0;j<2;j++)box(x-.164+j*.339,.016,B+.244,.304,.048,.495,tint(0x817663,r(.837,1.15)),'plank',r(-.089,.034));
 pail(g,x+1.081,.229,6.211,.142,.281,0xdedacf,false,'enamel',false);
 for(let s of [-1,1]){
  for(let z of [6.076,9.962]){
   pole([x+s*.755,hoopLine-.018,z],[x+s*.755,1.945,z],.008,0x5d6260,6);
   pole([x+s*.755,1.938,z],[x+s*.755,1.955,z<8?A:B],.008,0x5d6260,6);
   stick([x+s*.462,1.615,z<8?A:B],[x+s*.755,hoopLine,z],.019,.019,0x969c95,'iron')
  }
  for(let i=0;i<8;i++){
   let z=cucumberZ(i,s),a=x+s*.755;
   line([[a-.022,hoopLine-.019,z],[a,hoopLine+.005,z],[a+.026,hoopLine-.028,z]],.003,0xeadfbd,4)
  }
 }
 g.flush('Дуги под сотовым поликарбонатом')
}
export function greenhouses(g,nav,moving){
 glasshouse(g,nav,moving);
 arch(g,nav,moving);
 vines(g);
}
