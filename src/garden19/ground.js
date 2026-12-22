import {beds,buildings,wellCut,bedCrossings,limits,pathAxis,rectangle,contains,channel,rim} from './plan.js';
import {add,sub,mul,unit,mix,cross,up,norm,PI,TAU,tint,blend} from './forms.js';

// Горбыль. The sawn face is flat. The other face swells towards the core.
// "a,b" follow the grain. "across" follows the width of the board and
// "out" is the normal pointing towards the viewer.
export function slab(g,a,b,across,out,width,col,thick=.045,rag=.018,material='plank'){
 const {q,rand:r}=g,L=norm(sub(b,a)),n=Math.max(3,Math.ceil(L/.44)),s=r(0,6),phase=r(0,5),taper=r(-1,1);
 const fractions=[0,.095,.33,.64,.90,1],round=[.39,.69,.96,1,.65,.38],tone=[.62,.81,1,.93,.7,1];
 let prev;
 for(let i=0;i<=n;i++){
  let t=i/n,o=mix(a,b,t),v=Math.sin(t*5+phase),w=width+rag*(v*.55+taper*(t-.5)*1.5+r(-.4,.4));
  let shift=rag*(Math.sin(5*t+s)*.37+r(-.21,.21));
  let pts=fractions.map((f,j)=>add(add(o,mul(across,w*f+shift)),mul(out,thick*round[j]*(1+v*.12+r(-.055,.055)))));
  pts.push(add(o,mul(across,w+shift)),add(o,mul(across,shift)));
  if(i>0){
   for(let j=0;j<8;j++){
    const k=(j+1)%8,d0=(i-1)*L/n+s,d1=t*L+s,v0=(fractions[j]??(j===6?1:0))*width,v1=(fractions[k]??(k===6?1:0))*width;
    const uv=material==='backplank'?[s+v0,d0,s+v0,d1,s+v1,d1,s+v1,d0]:[d0,v0,d1,v0,d1,v1,d0,v1];
    q(prev[j],pts[j],pts[k],prev[k],tint(col,tone[j]??.73),material,uv)
   }
  }
  if(i===0||i===n)for(let j=0;j<5;j++)g.tri(pts[7],pts[j],pts[j+1],tint(col,.7),material);
  prev=pts;
 }
}
function pin(g,p,u,v,type,h){
 const {box,stick,cyl,rand:r}=g,col=blend(0x644032,0x63584b,r()),base=add(p,mul(v,.052));
 const a=[base[0],.016,base[2]],b=add(a,[r(-.015,.015),h,r(-.015,.015)]);
 if(type===0){
  g.pole(a,b,.0185,col,8,.018,'iron');
  cyl(b[0],b[1]+.0005,b[2],.014,.001,0x251f16,8);
  g.loop(...b,.017,.0022,0x947052,'y',8);
 }else{
  const k=type===1?1:-1;
  for(const d of [mul(u,k),v]){
   const pt=add(a,mul(d,.034)),end=add(b,mul(d,.034));
   g.q(a,b,end,pt,col,'iron');g.stick(pt,end,.003,.003,tint(col,1.18),'iron')
  }
 }
}
export function edge(g,poly,h=.177,c=0x98816a,pins=true){
 const {rand:r}=g;
 const sign=Math.sign(poly.reduce((sum,a,i)=>sum+a[0]*poly[(i+1)%poly.length][1]-a[1]*poly[(i+1)%poly.length][0],0));
 for(let i=0;i<poly.length;i++){
  const [a,b]=[poly[i],poly[(i+1)%poly.length]],p=[a[0],.014,a[1]],q=[b[0],.014,b[1]],u=unit(sub(q,p)),v=mul(cross(up,u),sign);
  const L=norm(sub(p,q)),n=Math.max(1,Math.ceil(L/3.27));
  for(let j=0;j<n;j++){
   const A=mix(p,q,j/n),B=mix(p,q,(j+1)/n),tint1=tint(c,r(.80,1.14)),length=L/n;
   const face=(j+i)%4===0?'rimwood':'silverwood';
   slab(g,add(A,mul(u,.004)),add(B,mul(u,-.004)),up,v,h*r(.93,1.055),blend(0xf2e9d9,tint1,.225),r(.037,.056),r(.012,.024),face);
   // Тёмная тонкая кромка вдоль сырой земли, светлый скол на торце.
   const V=mul(v,.058),R=mul(up,h*.88),F=add(A,R),E=add(B,R);
   g.q(add(A,V),add(B,V),add(B,[0,.035,0]),add(A,[0,.037,0]),0x493224,'stain');
   if(length>.61)g.tri(F,add(F,mul(u,.104)),add(F,add(mul(up,-.021),mul(v,.026))),0xae9073,'plank');
   if(pins){
    const posts=Math.max(1,Math.round(length/1.36));
    for(let k=0;k<posts;k++)pin(g,mix(A,B,Math.min(.6,.063/length)+k/posts),u,v,r()<.52?0:r()<.5?1:2,h*r(1.02,1.44));
   }
   const d=add(A,mul(v,.029)),e=add(B,mul(v,.029));
   g.q(d,e,add(e,mul(v,.063)),add(d,mul(v,.063)),0x1b1209,'stain');
  }
 }
}
// Dust and exposed rubber on individual lengths of conveyor belt. The two
// edges follow separate points instead of covering all paths with paving.
// Резина на снимках 148 и 151. У каждого отрезка своя кромка и прогиб.
// Пыль, трещинки и светлые крапинки вдоль стены взяты с настоящей ленты.
function belt(g,points,w,y=.032,shade=1){
 const {q,rand:r}=g,along=[],across=[];
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  along.push([points[i][0],y+.002,points[i][1]]);
  across.push(mul(unit([b[1]-a[1],0,a[0]-b[0]]),w*.5));
 }
 let prev;
 for(let i=1;i<points.length;i++){
  const A=along[i-1],B=along[i],len=norm(sub(B,A)),n=Math.ceil(len/.26),warm=i%3===1;
  const main=points===pathAxis,lit=main&&(A[2]>3.5||B[2]<-2.9);
  const c=tint(warm?0xffedde:0xf4f2ee,r(.855,1.055)*shade),scroll=i%2===1?0:1;
  const mat=lit?'sunbelt':'belt';
  for(let j=0;j<=n;j++){
   const t=j/n,P=mix(A,B,t),S=mix(across[i-1],across[i],t);
   const row=[-1,-.67,.24,.86,1].map((s,k)=>{
    const turn=k===0||k===4;
    const p=add(P,mul(S,(s+(turn?r(-.025,.026):0))*(main&&P[2]>4.14?.861:1)));
    p[1]+=turn?r(-.005,.015):r(-.001,.0018);
    if(main&&turn&&t>.82)p[1]+=(t-.82)*(.021+.042*Math.sin(i*4));
    return p
   });
   if(j===0&&prev){
    row.forEach((p,k)=>{p[0]=prev[k][0];p[2]=prev[k][2];p[1]=prev[k][1]+.0009});
    for(let k=0;k<4;k++){
     const a=row[k],b=row[k+1],V=mul(unit(sub(B,A)),.011);
     g.q(add(a,[0,.003,0]),add(b,[0,.003,0]),add(b,V),add(a,V),0x312e27);
     g.q(add(a,V),add(b,V),add(add(b,V),[0,-.011,0]),add(add(a,V),[0,-.011,0]),0x211d19);
    }
   }
   if(j){
    const v=scroll+t*len*.62,b=v-len*.62/n,u=[1,.833,.38,.067,.002];
    for(let k=0;k<4;k++)q(prev[k],row[k],row[k+1],prev[k+1],c,mat,[u[k],b,u[k],v,u[k+1],v,u[k+1],b],null,[k===0?.69:1,k===0?.69:1,k===3?.7:1,k===3?.7:1]);
    for(let k of [0,4])q(prev[k],row[k],add(row[k],[0,-.019,0]),add(prev[k],[0,-.019,0]),0x272524);
   }
   prev=row
  }
 }
}
export function gardenGround(g){
 const {rect,patch,rand:r,shadow,box,stick,line}=g;
 ditches(g);
 const lotSoil=[[-12.76,-15.65],[-9,-15.79],[-8.92,-14.19],[2.06,-14.46],[2.46,-16.7],[7.486,-16.55],[7.631,-13.639],[7.737,-12.69],[7.98,.67],[6.74,3.19],[4.97,4.25],[4.79,12.9],[3.92,13.05],[3.36,12.42],[-7.59,13.05],[-8.88,12.66],[-9.23,11.08],[-12.35,10.53]];
 patch(lotSoil,.013,0xfffbf3,'slag',1,0,0,wellCut);
 patch([[-9.01,-4.02],[-8.50,-3.37],[-8.45,4.86],[-10.20,5.38],[-12.55,5.21],[-12.47,1.85],[-9.49,1.75]],.016,0x849649,'lawn');
 patch([[4.865,3.567],[5.497,3.533],[7.337,3.621],[7.33,16.883],[4.707,16.977],[4.51,11.877],[4.563,8.339],[4.715,5.133]],.017,0xe3f2c3,'fieldgrass');
 patch([[3.7,11.729],[3.875,16.21],[2,17.438],[-7.278,16.355],[-7.329,11.877],[-2.004,11.757],[1.674,11.66]],.022,0xe7f1c9,'fieldgrass');
 for(const [x,z]of [[4.84,3.72],[4.67,6.54],[4.543,9.52],[4.541,12.369],[4.637,15.032]]){
  const after=z>9.45?.051:-.068;
  stick([x,.06,z],[x+after,.072,z+2.805],.042,.128,0xddd1c4,'silverwood');
 }
 rect(-2,.018,15.61,12.02,3.39,0x678338,'lawn',0,12,3.39);
 for(const [name,poly]of Object.entries(beds)){
  const h=['berry','iris','raspberry','middle','boards'].includes(name)?.185:r(.14,.183);
  const [x0,z0,x1,z1]=limits(poly);
  const c=name==='boards'||name==='north'?0xb29981:name==='glass'?0xada08e:0xae9781;
  patch(poly,h-.029,blend(c,0xfdf6e9,.61),'soil',1,r(),r());edge(g,poly,h,blend(0x887461,0xaea48b,r()));
  const n=Math.min(170,(x1-x0)*(z1-z0)*14);
  for(let i=0;i<n;i++){
   let x=r(x0,x1),z=r(z0,z1);
   if(contains(poly,x,z)){
    const w=r(.009,.044);
    g.oval(x,h-.029,z,w,w*r(.27,.6),w*r(.61,1.8),tint(c,r(.36,.698)),'plain',4,2);
   }
  }
 }
 for(const [x,z,u,v]of bedCrossings)stick([x,.181,z],[u,.179,v],r(.117,.143),.027,0xb0a38c,'plank');
 stick([-2.65,.151,-10.61],[-2.57,.156,-9.68],.19,.026,0x958976,'plank');
 for(const [x,z,w,d]of [[0,0,9.1,7.36],[-2.49,3.58,3,2.88],[5,-15.76,6.08,2.8],[-2.4,-11.09,11.09,2.42]]){
  shadow(x,z,w,d,.021);shadow(x,z,w*.85,d*.92,.022);
 }
 belt(g,pathAxis,.798,.048,1.012);
 patch([[3.941,16.26],[4.74,16.303],[4.98,17.985],[4.051,17.986]],.028,0xafa696,'ash');
 belt(g,[[4.177,2.81],[2.312,2.775],[.196,2.763],[-.617,2.747]],.767,.041);
 // Второй кусок с рваным краем лежит у цветов и заходит под основной.
 belt(g,[[4.188,3.332],[2.796,3.35],[1.862,3.397],[.089,3.369],[-.282,3.381]],.519,.03,.76);
 for(let i=0;i<11;i++){
  const x=r(-.06,3.6),z=r(3.491,3.572),s=r(.027,.118);
  g.tri([x,.033,z],[x+s,.033,z+.023],[x+s*.8,r(.048,.077),z-.09],0x35322d);
 }
 belt(g,[[4.05,-11.41],[3.22,-11.48],[1.72,-11.58]],.46);
 belt(g,[[4.06,-3.02],[2.17,-2.96],[.11,-2.98],[-2.01,-2.99],[-3.88,-3.01]],.313);
 belt(g,[[4.005,-2.53],[3.995,-1.12],[4.003,.51],[4.006,2.23],[4.002,3.554]],.423,.026,1.24);
 belt(g,[[4.964,-2.639],[5.028,-1.528],[5.025,.21],[5.014,1.357],[5.037,2.74]],.496,.031,1.3);
 belt(g,[[-1.441,3.843],[-1.424,4.269],[-4.08,4.348],[-4.028,2.56],[-4.058,.09],[-4.081,-2.74]],.35);
 // Old water pipe and green garden hose beside the rubber strip.
 line([[4.95,.086,-11.56],[4.98,.08,-10.29],[4.93,.065,-8.32],[5.05,.072,-6.79],[4.92,.066,-4.06],[4.93,.062,-2.48],[4.98,.055,-1.74],[5.04,.054,.94],[5.13,.051,1.74],[5.241,.05,1.908],[5.449,.039,1.959],[5.459,-.041,1.962]],.017,0x313d32,7);
 const hose=[];
 for(let i=0;i<63;i++){let t=i/64;hose.push([4.85+.064*Math.sin(16*t)-.067*t**6,.068-.021*t**7,-2.55-t*9.16])}
 // На № 121 шланг продолжается по шлаку вдоль бортика и огибает угол перед скамьёй.
 const bend=(A,B,C,n)=>{
  let P=hose.at(-1);
  for(let i=1;i<=n;i++){
   const t=i/n;
   hose.push(mix(mix(mix(P,A,t),mix(A,B,t),t),mix(mix(A,B,t),mix(B,C,t),t),t))
  }
 };
 bend([4.765,.031,-12.105],[4.755,.031,-12.463],[4.563,.033,-12.989],19);
 bend([4.381,.033,-13.468],[4.432,.031,-13.873],[4.126,.031,-14.144],16);
 bend([3.612,.029,-14.584],[2.519,.031,-14.298],[2.419,.032,-14.039],19);

 // Возле теплицы запас шланга лежит отдельными кольцами по краю плиток.
 g.line(hose,.014,0x294c40,8);hose.length=0;hose.push([3.82,.051,-11.56]);
 bend([3.512,.048,-11.376],[2.825,.038,-11.224],[2.583,.043,-11.221],14);
 bend([2.256,.047,-11.206],[2.1,.052,-11.302],[2.082,.058,-11.564],11);
 // Три витка с меняющимся радиусом, отрезок у самой бочки.
 for(let j=0;j<=117;j++){
  let a=j*TAU/36+PI,t=j/117,rad=.349+.054*Math.sin(t*3.386);
  hose.push([2.457+rad*Math.cos(a),.055+.102*t,-11.553+.697*rad*Math.sin(a)])
 }
 bend([2.871,.121,-11.824],[2.361,.06,-11.885],[2.496,.044,-12.464],22);
 bend([2.592,.045,-13.087],[2.609,.038,-13.554],[2.305,.049,-13.593],21);
 line(hose,.014,0x2e5f4b,7);
 for(let j=0;j<10;j++){
  let z=j===9?1.457:-13.48+j*1.63;
  g.pole([7.80,.00,z],[7.8,.36+r(-.02,.06),z+r(-.04,.08)],.021,0x654334,8);
 }
 for(let j=0;j<2;j++)stick([7.8,.079+j*.105,-13.63],[7.80,.12+j*.096,2.49],.05,.063,0x82503b,'iron');
 // Кран с маховичком, обмотка штуцера и невысокая опора в цветах на № 163.
 const valve=[5.434,.498,-9.895];
 line([[7.693,.157,-9.691],[7.193,.383,-9.767],[5.892,.45,-9.837],valve],.022,0x794b36,9,'iron');
 line([[5.811,.096,-9.882],[5.753,.451,-9.854],[5.481,.142,-9.896]],.012,0x7a634b,7);
 g.pole([5.487,.496,-9.891],[5.311,.503,-9.907],.038,0x795237,11,.044,'iron');
 g.cyl(5.415,.5,-9.896,.042,.074,0x9d7556,9,.036,'iron');
 g.cyl(5.415,.572,-9.896,.012,.059,0x745945,8);
 g.loop(5.415,.63,-9.896,.047,.009,0x424746,'y',18);
 for(let i=0;i<4;i++)g.pole([5.415,.629,-9.896],[5.415+.042*Math.sin(i*1.57),.63,-9.896+.042*Math.cos(i*1.57)],.005,0x414c49,5);
 g.pole([5.332,.503,-9.907],[5.168,.503,-9.924],.024,0xa65f31,9,.022,'iron');
 for(let i=0;i<7;i++){
  const x=5.276-.015*i,z=-9.91-.001*i;
  g.pole([x,.504,z],[x-.014,.504,z-.002],.027,i===3||i===2?0x5584ac:0x864629,10)
 }
 g.pole([5.167,.503,-9.924],[5.161,.503,-9.925],.017,0x302521,10);
 // На открытой земле различимы крупные осколки в мелком шлаке.
 for(let j=0;j<4018;j++){
  const x=r(-12.19,7.28),z=r(-15.689,11.65);
  if(!contains(lotSoil,x,z)||Object.values(beds).some(p=>contains(p,x,z))||
    Object.values(buildings).some(p=>contains(p,x,z)))continue;
  const w=r(.004,.029),C=blend(0x353332,0xa7a698,r());
  g.tri([x,.015,z],[x-w,.016,z+.008],[x+.006,.022+w*.19,z+w*.7],C);
  if(j%2===0)g.tri([x,.016,z],[x+.006,.022+w*.19,z+w*.7],[x+.014,.015,z+.003],tint(C,.69))
 }
 for(const [X,Z] of [[4.041,4.251],[4.796,-11.104],[4.024,10.215],[4.561,6.383],[4.746,-1.834]]){
  for(let i=0;i<21;i++){
   const x=X+r(-.087,.079), z=Z+r(-.356,.263);
   const w=r(.002,.011);
   g.tri([x,.058,z],[x+w,.061,z-.003],[x-.008,.059,z-w],0x63513a);
  }
 }
 g.flush('Грядки, горбыль и лента');
}


// Lower trailer sideboards. Ribbed steel bays, rolled top and bottom rails,
// hinge knuckles at the joints, weathered upright ribs. Some steel is buried.
export function sidePanel(g,A,B,y,h,count=3,detail=true){
 const {q,stick,rand:r}=g,u=unit(sub(B,A)),v=cross(up,u),len=norm(sub(B,A));
 const p=(t,dy,off=0)=>add(add(add(A,[0,y+dy,0]),mul(u,t)),mul(v,off));
 const mat=blend(0x775344,0x4f524b,r());
 q(p(0,0),p(len,0),p(len,h),p(0,h),mat,'iron');
 const edge=blend(0x593929,0x6e726a,r());
 for(const height of [.03,h-.026])stick(p(0,height),p(len,height),.073,.051,edge,'iron');
 for(let j=0;j<=count;j++){
  const t=j*len/count;
  if(j<count){
   const l=t+.045,b=(j+1)*len/count-.045;
   for(const f of (detail?[.29,.37,.45,.53,.61,.69]:[.46,.62])){
    const height=h*f,k=r(.76,1.13);
    const off=.016;
    q(p(l,height-.013),p(b,height-.013),p(b,height,off),p(l,height,off),tint(mat,k*.79),'iron');
    q(p(l,height,off),p(b,height,off),p(b,height+.015),p(l,height+.015),tint(mat,k*1.18),'iron');
   }
  }
  stick(p(t,.021,.017),p(t,h-.03,.017),.073,.053,mat,'iron');
  if(j===count||j===0){g.pole(p(t-.052,.032,.044),p(t+.052,.032,.044),.026,0x5d3622,7)}
  if(detail)for(const u of [.075,h-.06])g.pole(p(t,u,.04),p(t,u,.063),.012,0x745c4d,6);
 }
}
function ditches(g){
 const {patch,q,rand:r}=g;
 patch(channel,.005,0x8a9954,'lawn',1,0,0,wellCut);
 patch([...rim,[10,19.7],[24,19.7],[24,-29],[-27,-29],[-27,19.7],[-13.22,19.7]],.006,0x859453,'lawn');
 const a=channel[0],b=channel.at(-1);
 patch([a,b,[b[0],19.7],[a[0],19.7]],.007,0x81944d,'lawn');
 for(let i=1;i<channel.length;i++){
  const p=(edge,j,h)=>[edge[j][0],h,edge[j][1]];
  const A=p(channel,i-1,0),B=p(channel,i,0),c=p(rim,i-1,.006),d=p(rim,i,.006),L=norm(sub(B,A));
  const a=add(A,[0,-.244,0]),b=add(B,[0,-.244,0]);
  const C=add(mix(c,A,.16),[0,-.25,0]),D=add(mix(d,B,.16),[0,-.25,0]);
  q(a,b,D,C,0x30251c,'dirt');q(A,a,b,B,0x624233,'dirt');q(c,C,D,d,0x62503b,'dirt');
  let n=Math.max(1,Math.round(L/2.58));
  for(let j=0;j<n;j++){
   const r1=j/n,r2=(j+1)/n;
   const high=r(.365,.482),first=mix(A,B,r1),last=mix(A,B,r2);
   // Окончание водостока выходит над укреплённой межой.
   const outlet=first[0]>7&&first[2]<1.211&&last[2]>.927;
   sidePanel(g,first,last,-.238,outlet?Math.min(.454,high):high,4,r()<.60)
  }
  for(let j=0;j<L*5;j++){
   let x=mix(c,d,r());g.oval(x[0],.001,x[2],r(.02,.072),r(.008,.037),r(.03,.07),tint(0x715a3a,r(.63,1.01)),'plain',4,2)
  }
 }
}

