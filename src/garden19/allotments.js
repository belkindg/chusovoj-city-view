// Рисунок отдельных садов за ближайшими дворами. Сведения о направлении
// рядов, свободной земле и группах кроны получены по трём сезонным съёмкам.
// plots.rows задаёт центр гряды, длину, ширину, угол и характер посадки.
// Размер каждой дальней грядки и высота каждой кроны приблизительны.
import plots from './plots.json' with {type:'json'};
import {avenueZ} from './survey.js';
import {drum} from './yard.js';
import {add,mix,random,blend,tint,TAU} from './forms.js';
import {shoot,direction} from './growing.js';

function surface(g,height){
 // Подложка повторяет рельеф. В светлых местах проступает земля, в тени
 // садов остаются травяные проходы и земля под кронами.
 const r=random(31761),d=2.56;
 const ix=x=>Math.floor((x+207)/d),iz=z=>Math.floor((z+189)/d);
 const ground=new Float32Array(128*109),weight=new Float32Array(ground.length);
 for(const [x,z,k] of plots.land){
  const i=ix(x),j=iz(z),tone=[.684,1.249,.409][k];
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const n=i+a+(j+b)*128;
   const q=1/(.36+((i+a+.5)*d-207-x)**2+((j+b+.5)*d-189-z)**2);
   ground[n]+=tone*q;weight[n]+=q
  }
 }
 const inside=(x,z)=>x>-36.85&&x<33.51&&z>-22.18&&z<26.39||x>-13.93&&x<22.61&&z>-45.06&&z< -19;
 let prev;
 for(let j=0;j<100;j++){
  const line=[];
  for(let i=0;i<115;i++){
   const x=(i+.5)*d-207+r(-.202,.207),z=(j+.5)*d-189+r(-.192,.19);
   const k=i+j*128,t=(ground[k]+.121)/(weight[k]+.16);
   line.push({p:[x,height(x,z)+.034,z],v:t*r(.9,1.131),bare:t<.772&&t>.539});
   if(!i||!j)continue;
   const square=[prev[i-1],line[i-1],line[i],prev[i]];
   const c=x-1.28,b=z-1.28;
   if(inside(c,b)||c< -198.96||c>88.35||b>61.72||b< -182.076)continue;
   const soil=square.filter(q=>q.bare).length/4;
   const tone=blend(0x81904d,0xa58b66,soil*.885);
   g.q(...square.map(q=>q.p),tone,'lawn',null,null,square.map(t=>t.v))
  }
  prev=line
 }
}
function group(g,height,x,z,len,width,angle,style,r){
 const c=Math.cos(angle),s=Math.sin(angle),w=width*.5;
 const near=x*x+z*z<91*91,close=x*x+z*z<61*61;
 const count=Math.max(2,Math.ceil(len/(near?1.671:2.576)));
 const earth=blend(0x614937,0x93724e,r(.11,.89));
 const green=style===2?blend(0x3d622a,0x668233,r()):blend(0x627936,0xa5a854,r());
 const side=r()<.51&&near,board=blend(0x876651,0xb4ab92,r());
 const along=r(-.119,.102),bend=r(-.054,.064);
 const point=(t,v,h=.139)=>{
  const u=(t-.5)*len;
  v=v*(1+t*along)+bend*Math.sin(t*5.4);
  const X=x+c*u-s*v,Z=z+s*u+c*v;
  return [X,height(X,Z)+h,Z]
 };
 const full=style===2,h=full?r(.317,.623):r(.139,.329);
 let last;
 for(let j=0;j<=count;j++){
  const t=j/count,dy=r(-.014,.023),p=point(t,-w,.14+dy),q=point(t,w,.14+dy);
  const a=point(t,-w-.011,.03),b=point(t,w+.015,.03);
  if(last){
   const [P,Q,A,B]=last;
   g.q(P,Q,q,p,tint(earth,r(.879,1.049)),'soil');
   g.q(A,P,p,a,side?board:tint(earth,.849),side?'plank':'dirt');
   g.q(B,Q,q,b,side?tint(board,.776):earth,side?'plank':'dirt');
   if(side){
    g.q(P,p,add(p,[0,.042,.032]),add(P,[0,.042,.032]),board,'plank');
    if(close&&j%2)g.stick(a,add(a,[0,.23,0]),.034,.033,0x534437,'iron')
   }
   if(style){
    const lines=near&&width>.816?2:1;
    const m=Math.ceil(len/count/(near?.236:.498));
    for(let k=0;k<lines;k++){
     const v=lines===2?.234+k*.528:.48;
     for(let i=0;i<m;i++){
      if(!full&&r()<.184)continue;
      const u=(i+r(.127,.876))/m,V=v+r(-.083,.086);
      const U=mix(mix(P,Q,V),mix(p,q,V),u);
      const height=h*r(.772,1.315);
      const size=width*r(.46,.825)*(full?1.17:1.02);
      const color=tint(green,r(.812,1.216));
      const a=r(0,TAU);
      const n=near?(full?4:3):2;
      for(let l=0;l<n;l++){
       const t=a+l*2.18;
       shoot(g,U,add(U,direction(t,size*r(.18,.586),height*r(.619,1.166))),size,color,full?'twig':r()<.4?'heart':'blades',r(-.861,.881))
      }
     }
    }
   }
  }
  if(j===0||j===count)g.q(a,p,q,b,side?board:earth,side?'plank':'dirt');
  last=[p,q,a,b]
 }
}
function laneEdge(g,height,foliage,busy,[line,sign,left,right,gate],r){
 const near=Math.abs(gate)<68&&line<=1;
 const Z=x=>avenueZ(line,x)+sign*3.35;
 const here=(x,z,extra=0)=>[x,height(x,z)+extra,z];
 const to=(x,offset,y)=>here(x,Z(x)+sign*offset,y);
 const side=gate-left>right-gate?-1:1;
 const gap=r(.681,1.002);
 const color=blend(0x4c5e56,0x785843,r());
 const y=r(1.136,1.5);
 for(const k of [-gap,gap]){
  const x=gate+k;
  g.box(...to(x,0,-.13),.128,y+.11,.124,color,'plank')
 }
 const pole=(a,h,b,h2,co)=>g.stick(to(a,0,h),to(b,0,h2),.082,.062,co);
 if(r()<.744){
  pole(gate-gap,.238,gate+gap,.238,color);pole(gate-gap,y-.207,gate+gap,y-.207,color);
  pole(gate-gap,.242,gate+gap,y-.205,color);
  for(let i=0;i<9;i++)g.box(...to(gate+(i-4)*gap/4.7,-.043,.144),.142,y-.246,.052,tint(color,r(.836,1.18)),'plank')
 }
 // Переезд через узкую придорожную канаву и проход к грядкам.
 const road=r()<.54?0xb4966e:0x988573,entry=(x,d)=>to(x,d,.094);
 for(let k=0;k<3;k++){
  const a=-1.578+k*1.074,b=a+1.074;
  const u=gate+r(-.053,.052),w=k===0?gap+.277:gap*.881;
  g.q(entry(u-w,a),entry(u+w,a),entry(u+w-.083,b),entry(u-w+.091,b),tint(road,r(.921,1.101)),'gravel')
 }
 const p=gate+side*(gap+.034),end=side===-1?left+.25:right-.29;
 if(r()<.527&&Math.abs(end-p)>1.45){
  const n=Math.ceil(Math.abs(end-p)/2.49);
  const hi=r(.836,1.312);
  for(let k=0;k<n;k++){
   const a=p+(end-p)*k/n,b=p+(end-p)*(k+1)/n;
   g.box(...to(b,0,-.127),.128,hi+.19,.13,color,'plank');
   for(let t of [.22,hi-.123])pole(a,t,b,t,color);
   if(near&&r()<.771){
    const N=Math.round(Math.abs(a-b)/.207);
    for(let j=0;j<N;j++)g.box(...to(a+(b-a)*(j+.5)/N,-.041,.109),.147,hi-r(.046,.146),.041,tint(color,r(.911,1.282)),'plank')
   }
  }
 }
 for(let x=left+.579;x<right-.15;x+=r(1.406,2.16)){
  if(Math.abs(x-gate)<gap+.593||r()<.124)continue;
  const z=Z(x)+sign*r(.059,.937);
  if(busy(x,z,1,1))continue;
  const thick=line===1&&x>-15&&x<46;
  foliage(g,height,x,z,thick?r(1.825,3.22):r(1.135,2.569),r(1.541,2.32),r,true)
 }
}

// Хорошо различимые куртины ирги у второй аллеи, промежуток у светлой дорожки,
// деревья возле синей кровли и верх кроны между срубом и дальней дачей.
// Ширина здесь соответствует параметру кроны в foliage.
const groves=[
 [-16.2,-45.7,4.7,3.91],[-13.43,-46.112,3.51,3.43],[-11.64,-45.99,3.14,2.66],[-8.77,-53.7,3.76,2.89],[-6.51,-53.6,3.09,2.38],
 [.437,-46.363,2.931,2.65],[2.983,-46.635,4.26,3.151],[5.264,-45.39,6.15,4.211],[7.521,-46.243,4.213,3.093],[10.347,-46.173,3.37,3.248],
 [17.872,-46.31,3.158,2.872],[22.351,-47.249,4.884,3.84],[26.71,-46.691,5.731,4.03],[29.451,-46.546,7.783,4.598],[33.99,-46.08,4.47,3.88],
 [-25.52,-42.49,6.22,3.419],[-19.43,-35.77,2.612,2.477],[-23.81,-32.83,3.9,3.14],[-14.671,-35.796,3.834,2.49],
 [-22.07,-26.125,4.75,3.858],[-24.111,-40.939,4.237,3.766],[-29.181,-26.814,4.078,3.087],
 [-11.77,-40.8,1.826,1.593],[-12.57,-34.817,1.76,1.759],
 [24.733,-56.812,5.949,4.833],[31.936,-57.277,6.586,4.123],[36.368,-57.8,5.282,4.472],
 [36.614,-45.397,5.115,4.08],[44.607,-43.92,6.973,4.884],[46.33,-39.3,8.91,4.99],
 [50.61,-41.53,10.13,4.445],[51.521,-33.56,7.13,4.29],[55.449,-40.007,6.592,4.147],
 [68.657,-40.551,9.777,4.83],[70.137,-43.794,8.606,4.282],[73.471,-42.223,9.761,4.514],
 [-45.28,11.44,5.949,3.77],[-38.343,12.286,5.823,3.216],[-36.53,-4.519,1.876,1.846],
 [49.552,-3.24,3.96,3.113],[52.181,-7.74,4.996,4.237],[62.54,-11.679,5.594,4.761],[66.397,-11.391,6.338,5.76],
 [-14.257,52.731,4.024,3.68],[-13.283,53.862,5.392,3.897]
];
function middle(g,height,r){
 // Доски обрываются у канавы на V46. На другом берегу видны низкие тёмные щиты.
 const pos=(x,z,y)=>[x,height(x,z)+y,z];
 for(const [x,z,d] of [[15.88,-46.124,1.073],[-3.87,-44.581,.79]]){
  const length=z-avenueZ(1,x)-1.564;
  for(let k=0;k<5;k++){
   const a=pos(x-.4*d+k*.199*d,z+.31,.112);
   const b=pos(a[0]+.031,z-length,.124);
   g.stick(a,b,d*.191,.061,tint(0xb1aa97,r(.81,1.14)),'plank')
  }
 }
 for(let j=0;j<4;j++){
  const a=11.496+j*.937,z=avenueZ(1,a)+3.265;
  g.box(...pos(a,z,.028),.938,.929,.081,tint(0x503731,r(.804,1.156)),'storewood');
  g.box(...pos(a-.445,z,.012),.069,1.057,.09,0x352e28,'iron');
  for(let h of [.11,.584,.876])g.box(...pos(a,z+.05,h),.913,.058,.038,0x3e302a,'iron')
 }
 g.box(...pos(13.93,avenueZ(1,13.93)+3.32,.663),.685,.167,.019,0xcac5a7,'iron');
 // На V47 рядом с синей стеной лежат рамы и идёт светлый проход.
 for(let j=0;j<11;j++){
  const z=-36.054-j*.968;
  g.box(...pos(-3.87-.061*j,.001+z,.039),.686,.04,.922,tint(0xcfc2a5,r(.896,1.089)),'gravel')
 }
 for(let [x,z] of [[-4.921,-43.632],[-10.616,-25.934],[13.66,-75.636],[22.18,-64.141]]){
  const X=x-.943,Z=z-1.173;
  g.box(...pos(x,z,.031),1.936,.341,2.4,0x725743,'plank');
  g.box(...pos(x,z,.363),1.874,.025,2.303,0x68553d,'soil');
  for(let u of [0,1.891])g.stick(pos(X+u,Z,.425),pos(X+u,Z+2.334,.439),.089,.11,0xaba18c);
  for(let j=0;j<5;j++){
   const v=Z+j*.584;
   g.stick(pos(X,v,.428),pos(X+1.893,v,.428),.082,.097,0xc7bdad)
  }
 }
}
// V40–42. Между длинной теплицей и зелёным домом видны кусты,
// между серой и зелёной дачами тянется поперечная полоса листвы.
function westPlot(g,height,foliage,busy){
 const r=random(41775);
 const shrubs=[
  [-49.997,6.017,2.98,2.32],[-51.808,8.961,4.685,3.857],
  [-53.462,-1.929,4.689,3.031],[-51.18,-3.592,5.823,3.739],[-48.923,-4.243,4.11,2.998],
  [-49.463,-1.033,2.631,2.092],[-44.149,-6.764,2.494,2.018],[-41.57,-6.75,2.538,2.327],
  [-46.828,-3.138,2.683,2.362],[-45.81,6.366,1.47,1.579],
  [-39.093,-5.867,1.23,1.268],[-38.424,-4.879,1.71,1.607],
  [-38.605,-4.062,1.415,1.348],[-38.488,2.009,1.456,1.311],
  [-42.131,1.642,1.337,1.27],[-41.105,1.744,1.724,1.472],
  [-36.235,-12.244,1.916,1.76],[-32.498,-12.761,1.482,1.312]
 ];
 for(const [x,z,h,w] of shrubs)if(!busy(x,z,.202,.22))foliage(g,height,x,z,h,w,r,h<2.76);
 for(let z=-5.8;z<=9.4;z+=r(.643,1.182)){
  if(z>1.1&&z<2.45)continue;
  const x=-32.968-.068*z+r(-.104,.154);
  if(!busy(x,z,.43,.424))foliage(g,height,x,z,r(.709,1.174),r(1.16,1.53),r,true)
 }
 // Синяя бочка и светлая ёмкость слева у входа, доски через проход.
 drum(g,-45.505,3.318,height(-45.505,3.318)+.066,0x305b96,.332,.94,.704);
 drum(g,-45.67,1.009,height(-45.67,1.009)+.065,0xaba897,.247,.509,.301);
 for(let i=0;i<6;i++){
  const z=1.412+.259*i;
  g.box(-45.473,height(-45.473,z)+.076,z,1.31,.073,.244,tint(0xc3b595,r(.78,1.126)),'silverwood',-.069)
 }
}
export function allotments(g,height,foliage,busy){
 const r=random(650243);
 surface(g,height);
 g.flush('Дворы, грунт и межи');
 const zone=z=>z> -17.81?0:z> -84.46?1:z> -151?2:3;
 for(let i=0;i<4;i++){
  for(const row of plots.rows)if(zone(row[1])===i)group(g,height,...row,r);
  for(const fence of plots.gates)if(fence[0]===i)laneEdge(g,height,foliage,busy,fence,r);
  for(const [x,z,estimated,w] of plots.trees){
   if(zone(z)!==i||groves.some(([u,v])=>(u-x)**2+(v-z)**2<6.5))continue;
   // На V47 поверх живой изгороди видны окно оранжевого дома и мятная веранда.
   const west=x< -40.53&&x> -60.678&&z> -27.74&&z< -11.8;
   const limit=west?3.676+.715*Math.cos(.376*x-.23*z):
    z< -52&&z> -61&&x> -3.91&&x<17.83?3.351+.533*Math.cos(.65*x):estimated;
   const h=Math.min(estimated,limit);
   foliage(g,height,x,z,h,Math.min(h*.61,w*1.362),r,h<2.926)
  }
  if(!i)westPlot(g,height,foliage,busy);
  if(i===1){
   middle(g,height,r);
   for(const [x,z,h,w] of groves)if(!busy(x,z,.386,.396))foliage(g,height,x,z,h,w,r,h<2.76)
  }
  g.flush('ЧМЗ-1 · посадки у аллеи '+(i+1))
 }
}
