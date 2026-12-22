import * as THREE from 'three';
import {yellowHouse,orangeHouse,rightGarden,yardShelter,rearLots,leftGarden,alley,farGarden} from './adjoining.js';
import {city,base} from './plan.js';
import {forms,add,sub,unit,blend,mix,tint,TAU,PI} from './forms.js';
import {panel,frame,plane,strip,corrugated} from './craft.js';
import {tree} from './orchard.js';
import {tuft,bush} from './planting.js';
import {drum} from './yard.js';
import {shoot,direction as dir} from './growing.js';

// Landmarks visible past the ditches. Only the exterior is modelled next door.
function cottage(g,nav,x,z,w,d,H,rise,wall,roof,turn=0,kind='dacha'){
 const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=turn;g.target.add(group);
 const f=forms(group,g.materials,Math.abs(x*1013+z*372)|0),C=wall,G=roof,{box,q,stick,rand:r,pole}=f;
 const l=w/2,b=d/2;
 group.name='Соседний участок';
 box(0,.018,0,w,H,d,tint(C,.87),'plank');
 box(0,.021,0,w+.013,.247,d+.017,0x534637,'gravel');
 function win(axis,k,u,y,W,h,s=1,bars=true){
  strip(f,axis,k,u,y,W,h,.029,0x405052,'painted');
  frame(f,axis,k+.027*s,u-W*.5,u+W*.5,y,y+h,.066,.027,0xf5ebdc,true,'plank');
  if(bars)for(let j=1;j<3;j++)strip(f,axis,k+.03*s,u+(j-1.5)*W/3,y,.032,h,.03,0xe6dfcc);
  strip(f,axis,k+.033*s,u,y+h*.732,W,.031,.028,0xd8d6c2)
 }
 for(let s of [-1,1]){
  for(let axis of ['x','z']){
   const K=axis==='x'?b:l,U=axis==='x'?l:b,k=s*(K+.009);
   for(let y=.223;y<H;y+=.126)panel(f,axis,k,-U,y,U,Math.min(y+.123,H),tint(C,r(.92,1.08)));
   strip(f,axis,k+ .023*s,0,H-.076,U*2,.08,.064,tint(C,.66))
  }
  for(let t of [-1,1])box(l*s,.119,b*t,.113,H-.056,.143,tint(C,.698),'plank');
  const Z=s*(b+.017);
  f.tri([-l,H,Z],[l,H,Z],[0,H+rise,Z],tint(C,.83),'plank');
  for(let a=-l+.04;a<l-.04;a+=.146){
   let h=(1-Math.abs(a)/l)*rise;
   box(a,H,Z,.134,h,.032,tint(C,r(.74,1.08)),'plank')
  }
  const A=[0,H+rise+.073,-b-.32],B=[s*(l+.291),H-.142,-b-.32],D=[0,0,d+.64];
  if(kind==='dacha')corrugated(f,A,B,D,Math.ceil((d+.64)/.168),.019,G,{rows:2,seg:5});
  else{
   const n=Math.ceil((d+.64)/.574);
   for(let i=0;i<n;i++){
    const v=mix([0,0,0],D,i/n),a=add(A,v),p=add(B,v),e=mix([0,0,0],D,(i+1)/n);
    q(a,p,add(B,e),add(A,e),tint(G,r(.844,1.131)),'iron');
    stick(a,p,.028,.037,tint(G,.749),'iron')
   }
  }
  for(let v of [b+.271,-b-.285])stick([0,H+rise,v],[s*(l+.278),H-.179,v],.128,.139,0x645035);
  if(s>0&&rise>1.5&&kind!=='grey')win('x',Z+.032,0,H+.209,.878,.867);
  if(kind!=='grey'||s<0)win('z',s*(l+.031),b*.154,1.036,1.407,1.122,s);
  box(s*(l+.246),H-.231,0,.131,.123,d+.572,tint(G,.741),'plank');
 }
 pole([0,H+rise+.086,-b-.319],[0,H+rise+.086,b+.323],.059,tint(G,.71),7,.056,'iron');
 const X=l*.368;
 f.cyl(X,H+rise*.602,-.128,.083,.818+rise*.44,0x4c443e,9,.082,'iron');
 f.cyl(X,H+rise*1.042+.782,-.128,.134,.062,0x504035,9,.046,'iron');
 if(kind==='grey'){
  // На № 144 правая половина фронтона глубоко в тени. Под проёмом красные доски.
  f.tri([-l+.17,H+.066,b+.055],[l-.172,H+.066,b+.055],[0,H+rise-.158,b+.055],0x302323,'storewood');
  for(let i=0;i<6;i++)box(0,H-.793+i*.131,b+.08,2*l-.134,.124,.046,tint(0xa75042,r(.88,1.086)),'plank');
  box(-.31,.053,b+.038,.921,1.934,.08,0x584633,'plank');
  for(let k=0;k<7;k++)box(-.748+k*.137,.085,b+.098,.131,1.879,.047,tint(0x77695c,r(.724,1.126)),'storewood');
  frame(f,'x',b+.134,-.818,.211,.123,2.034,.084,.076,0x665448)
 }else{
  win('x',b+.034,-l*.469,1.079,1.151,1.142);
  if(w>4.15)win('x',b+.037,l*.401,1.076,1.12,1.127);
  else box(.823,.128,b+.014,.796,2.098,.071,0x817665,'plank')
 }
 f.flush(group.name);
 nav.box(x,z,turn?d:w,turn?w:d);
 g.shadow(x,z,(turn?d:w)*1.59,(turn?w:d)*1.33,.015)
}
function westApron(g,nav){
 // Два пониженных ската на V42 и узкая площадка под торцом на № 144.
 const {box,stick,rand:r}=g;
 const x=-30.812,z=-18.344;
 box(x,.011,z,3.221,1.987,2.471,0x725950,'storewood');
 nav.box(x,z,3.221,2.471);
 corrugated(g,[-32.584,2.324,-16.985],[-32.584,2.061,-19.753],[3.809,0,0],21,.01,0x8f5748,{seg:4,rows:2});
 corrugated(g,[-28.809,2.013,-19.487],[-26.417,1.873,-19.487],[0,0,2.467],13,.018,0x6b6358,{seg:4,rows:1});
 for(const a of [-28.736,-26.581])for(const b of [-19.381,-17.138])box(a,.032,b,.105,1.896,.108,0x6b4d36);
 for(let j=0;j<12;j++)box(-27.725,.141*j,-19.195,2.131,.134,.061,tint(0x776558,r(.731,1.264)),'silverwood');
 for(let j=0;j<8;j++)stick([-27.133+r(-.129,.179),.031,-18.546+j*.152],[-26.621,1.387,-18.45+j*.156],.133,.069,0xb69e78,'silverwood');
 for(let j=0;j<6;j++)box(-26.648,.087+j*.081,-2.497,1.12,.081,.886,tint(0x766551,r(.714,1.29)),'storewood');
 g.shadow(-28.712,-18.171,5.641,3.99,.018)
}
function blueBoxes(g,nav){
 const {box,pole,cyl,rand:r}=g;
 const x=8.972,z=-3.716;
 // Corrugated blue cubicle and the small header tank on the flat roof.
 box(x,.047,z,1.291,2.181,1.301,0x1955a2,'painted');
 for(let s of [-1,1]){
  for(let j=0;j<17;j++){
   let d=(j-8)*.075;
   box(x+s*.652,.089,z+d,.033,2.109,.043,tint(0x315db4,r(.91,1.087)),'iron');
   box(x+d,.089,z+s*.651,.042,2.109,.038,tint(0x396bc5,r(.89,1.071)),'iron');
  }
  for(let i of [-1,1])box(x+.637*s,.019,z+i*.647,.039,2.24,.046,0x203d67,'iron');
 }
 box(x,2.192,z,1.387,.112,1.391,0x3765a4,'painted');
 box(x,2.314,z,1.032,.349,1.162,0x2a5a99,'painted');
 box(x,2.664,z,1.083,.037,1.214,0x243b5c);
 box(x-.036,2.681,z-.125,.34,.043,.381,0x27384c,'iron');
 for(let u of [-.423,.423])box(x+u,.098,z+.694,.033,2.037,.04,0x243b5c,'iron');
 for(let u of [.166,.87,1.975]){
  box(x,u,z+.697,.896,.04,.035,0x22426e,'iron');
  box(x-.379,u,z+.714,.155,.036,.035,0xa7a69a,'iron')
 }
 box(x+.334,1.045,z+.732,.057,.183,.051,0xcfc9b4,'iron');
 g.line([[x-.493,2.359,z-.293],[x-.736,2.368,z-.29],[x-.76,1.013,z-.31],[x-.821,.922,z-.329],[x-.815,.83,z-.329]],.019,0x565a56,7);
 for(let dx of [-.34,.34])box(x+dx,2.268,z+.579,.069,.401,.059,0x153867,'iron');
 g.shadow(x,z,2.469,2.015,.016);
 nav.box(x,z,1.354,1.363);
 const a=8.918,b=-1.538,C=0x638bb6;
 for(let k of [-1,1])for(let j of [-1,1])box(a+k*.637,0,b+j*.641,.058,.477,.059,0x483c32,'iron');
 box(a,.374,b,1.466,.062,1.534,0x322b25,'iron');
 for(let s of [-1,1]){
  box(a+s*.694,.433,b,.031,1.269,1.438,C,'iron');
  box(a,.433,b+s*.717,1.411,1.269,.029,C,'iron');
  box(a+s*.694,1.694,b,.046,.037,1.476,0x4f5863,'iron');
  box(a,1.697,b+s*.71,1.445,.04,.036,0x404958,'iron')
 }
 box(a,1.444,b,1.356,.022,1.411,0x334549,'painted');
 g.rect(a,1.468,b,1.355,1.392,0x698595,'haze');
 for(const side of [-1,1]){
  for(let j=0;j<29;j++){
   let t=j/28-.5,Y=.445+.071*Math.sin(9.171*j)**2,m=a+side*.7099;
   let z=b+t*1.358;
   g.tri([m,.434,z-.025],[m,.434,z+.015],[m,Y,z],blend(0x5b5251,C,.226+.192*Math.cos(j*7.15)));
   if(j%4===1)g.tri([m,1.685,z-.018],[m,1.685,z+.011],[m,1.652-.169*Math.sin(j)**2,z+.006],blend(0x845532,C,.38));
  }
 }
 for(const s of [-1,1])box(a+s*.587,.226,b, .081,.178,1.571,0x705445,'plank');
 g.shadow(a,b,2.069,2.198,.024);
 g.line([[8.207,1.599,b],[8.131,1.629,b],[8.144,1.241,b],[8.267,.602,b]],.028,0x242628,6);

 box(a-.712,.446,b,.036,.024,1.449,0x473e39,'iron');
 for(let s of [-1,1])box(a-.719,.432,b+s*.7,.033,1.278,.047,0x476383,'iron');
 pole([a-.663,.579,b+.343],[a-.811,.579,b+.343],.025,0x88715d,8);
 cyl(a-.802,.547,b+.343,.026,.091,0x89725a,8);
 box(a-.793,.635,b+.343,.027,.021,.141,0xa33f32,'iron');
 drum(g,9.755,-2.688,.019,0x774d43,.259,.611,.628);
 g.shadow(a,b,2.282,1.963,.016);
 nav.box(a,b,1.444,1.462)
}
// Жёсткие рамы с узкими стёклами и форточкой. Длина идёт по x, при rot по z.
function neighborGlass(g,nav,X,Z,W,D,rot=0,color=0x4d5957,door=0x6a7963,e=1.524,h=2.339){
 const {stick,q,rand:r}=g,c=color,d=D/2;
 const A=(x,y,z)=>rot?[X+z,y,Z+x]:[X+x,y,Z+z];
 const N=Math.round(W/.702);let last;
 for(let k=0;k<=N;k++){
  const x=(k/N-.5)*W;
  const row=[A(x,.136,-d),A(x,e,-d),A(x,h,0),A(x,e,d),A(x,.136,d)];
  for(let j=0;j<4;j++){
   stick(row[j],row[j+1],.041,.044,tint(c,r(.806,1.083)),'iron');
   if(k>0){
    const top=j===1||j===2;
    q(last[j],last[j+1],row[j+1],row[j],tint(top?0xe1ebe7:0xc9d7cf,r(.79,1.04)),top?'canopy':'glass',[0,0,0,1,1,1,1,0]);
    if(top&&r()<.361){
     const t=r(.37,.69);
     stick(mix(last[j],last[j+1],t),mix(row[j],row[j+1],t),.018,.023,c,'iron')
    }
   }
  }
  if(k===0||k===N){
   const s=k===0?-1:1;
   q(row[0],row[1],row[3],row[4],0xe1e1d1,'film');
   g.tri(row[1],row[2],row[3],0xc3d4c9,'glass');
   stick(row[1],row[3],.05,.037,c);
   for(let t of [-1,1]){
    stick(A(x,.128,t*.421),A(x,h-.421*(h-e)/d,t*.421),.059,.068,door);
    stick(A(x,.129,t*(d+.413)/2),A(x,e,t*(d+.413)/2),.044,.039,c)
   }
   const u=x+.027*s;
   for(let y of [.211,.725,1.931])stick(A(u,y,-.424),A(u,y,.424),.065,.064,door);
   const solid=rot&&X===-8.29&&s>0,high=solid?1.939:.716;
   q(A(u,.218,-.417),A(u,high,-.417),A(u,high,.417),A(u,.218,.417),solid?0x2b8146:tint(door,.867),'plank');
   if(!solid)stick(A(u,.712,-.411),A(u,1.924,.406),.031,.052,door);
   stick(A(u,.154,-d),A(u,.154,d),.109,.1,0x887b63)
  }
  last=row;
  if(k<N)for(let s of [-1,1])for(let j=0;j<4;j++){
   const U=A(x+r(.01,.611),.159,s*r(.551,d-.223)),V=add(U,dir(j*2.4,.176,r(.691,1.397)));
   for(let p of [-.213,.247])shoot(g,U,add(V,[p,0,0]),.741,tint(0x57903d,r(.61,1.205)),'twig',r(-1.26,1.26))
  }
 }
 for(let s of [-1,1])for(let [y,r0,C] of [[.16,.133,0x97907e],[.756,.027,c],[e,.052,c],[h,.049,c]]){
  if(y===h&&s>0)continue;
  stick(A(-W/2,y,y===h?0:s*d),A(W/2,y,y===h?0:s*d),r0,y===h?.084:.064,C)
 }
 const a=rot?D:W,b=rot?W:D;
 const deep=Z< -39?.198:0;
 g.box(X,.023-deep,Z,a,.116+deep,b,0x5b4c3d,'soil');
 g.shadow(X,Z,a*1.2,b*1.23,.019);
 nav.box(X,Z,a,b)
}
function polyTunnel(g,nav,X,Z,w,rot=0){
 const {line,q,stick,rand:r}=g,A=(x,y,z)=>rot?[X+z,y,Z+x]:[X+x,y,Z+z];
 const n=Math.ceil(w/.924),base=.124,d=1.394;
 let last;
 for(let i=0;i<=n;i++){
  const x=(i/n-.5)*w,row=[A(x,base,d)],C=tint(0xfff7d9,r(.939,1.06));
  for(let j=0;j<=14;j++){
   const a=PI*j/14;
   row.push(A(x,.902+Math.sin(a)*1.293,Math.cos(a)*d))
  }
  row.push(A(x,base,-d));
  for(let j=1;j<row.length;j++){
   if(i>0)q(last[j-1],last[j],row[j],row[j-1],C,'poly',[0,0,0,1,1,1,1,0]);
   if(!i||i===n)g.tri(row[j-1],row[j],A(x,base,0),0xf7f9f1,'poly')
  }
  if(i===0||i===n){
   for(let u of [-.456,.456])stick(A(x,base,u),A(x,2.094,u),.035,.038,0xe4e0d0,'iron');
   for(let v of [base,1.42,1.893])stick(A(x,v,-.456),A(x,v,.456),.033,.04,0xc4c9c8,'iron');
   stick(A(x,.894,-d),A(x,.894,d),.024,.024,0xe4dfd0,'iron')
  }
  line(row,i%2?.016:.028,0xe7e5dc,5);last=row;
  if(i<n)for(const s of [-1,1])for(let j=0;j<4;j++){
   const P=A(x+j*.208,.118,s*r(.671,1.035));
   shoot(g,P,add(P,dir(r(0,TAU),.211,r(.55,1.373))),1.31,0x799043,'twig',r(-1.19,1.23))
  }
 }
 for(let s of [-1,1])for(let y of [base,.909,1.849]){
  const t=s*(y>1?.939:d);
  stick(A(-w/2,y,t),A(w/2,y,t),y===base?.127:.021,y===base?.071:.02,y===base?0x6d5e4f:0xdad9d1)
 }
 g.box(X,.03,Z,rot?d*2:w,.085,rot?w:d*2,0x685742,'soil');
 nav.box(X,Z,rot?d*2:w,rot?w:d*2)
}
function powerLine(g){
 const {box,line,pole}=g;
 // Pole line follows the alley. The service lead ends at the hook on the east gable.
 for(let x of [-35.92,-21.05,-3.287,16.764,35.086]){
  pole([x,0,18.782],[x+.071,6.844,18.731],.115,0x71604d,9,.078,'plank');
  box(x+.036,6.409,18.762,.079,.066,1.137,0x71675b,'iron');
  for(let s of [-1,1])g.cyl(x+.036,6.467,18.762+.45*s,.04,.131,0xd2c8af,8)
 }
 function cable(a,b,bow,d){
  let p=[];for(let i=0;i<=16;i++)p.push(add(mix(a,b,i/16),[0,-Math.sin(PI*i/16)*bow,0]));
  line(p,d,0x292720,4)
 }
 for(let pair of [[-35.92,-21.05],[-21.05,-3.287],[-3.287,16.764],[16.764,35.086]]){
  for(let k of [-.45,.45])cable([pair[0],6.559,18.762+k],[pair[1],6.559,18.762+k],.553,.011)
 }
 cable([-3.201,6.56,18.305],[1.09,3.43,2.40],.22,.0052);
 cable([-21.029,6.56,18.312],[-18.738,3.541,2.516],.313,.007);
 cable([16.767,6.544,18.31],[17.811,3.487,4.271],.357,.007);
}
export function neighbours(g,nav){
 // To the right as seen from the balcony.
 yellowHouse(g,nav);
 blueBoxes(g,nav);
 orangeHouse(g,nav);
 rightGarden(g,nav);
 yardShelter(g,nav);
 polyTunnel(g,nav,18.903,-17.62,11.05);
 neighborGlass(g,nav,24.4,-6.906,10.31,3.112,1,0x344747,0x93532f);
 polyTunnel(g,nav,22.1,-20.709,8.01);
 g.flush('Участок за правой канавой');
 // За дальним торцом участка.
 rearLots(g,nav);
 neighborGlass(g,nav,-9.12,-23.58,5.743,3.157,0,0x394347,0x2b8756,1.635,2.655);
 neighborGlass(g,nav,-8.29,-43.32,5.85,3.637,1,0x393b34,0x387648,1.736,2.611);
 neighborGlass(g,nav,-22.04,-44.29,7.395,3.18,0,0x687274,0x988456,1.704,2.747);
 // На месте двух ранее поставленных домиков открытое поле и ряд под плёнкой.
 polyTunnel(g,nav,27.592,-20.861,6.377,1);
 g.flush('За дальней канавой');
 // Слева от балкона и дальше, за парником.
 leftGarden(g,nav);
 neighborGlass(g,nav,-18.987,-15.578,5.796,3.145,0,0x665d4e,0x505547);
 // № 144. Красная постройка справа от края жёлтой стены. Зелёная дача с V42 стоит дальше.
 cottage(g,nav,-28.62,-14.976,3.858,5.759,2.477,1.776,0x835646,0x974133,PI/2,'grey');
 polyTunnel(g,nav,-28.65,-34.95,5.693,1);
 neighborGlass(g,nav,-34.674,-8.213,6.906,3.044,1,0x726a5e,0x695c4b,1.631,2.562);
 polyTunnel(g,nav,-24.13,-33.07,6.427,1);
 westApron(g,nav);
 g.flush('Сады у торца с баней');
 farGarden(g);
 g.flush('Дальние участки');
 alley(g,nav);
 powerLine(g);
 g.flush('Смежные сады и первая аллея');
 for(let [x,z,h,w]of [[11.43,15.111,4.74,3.334],[8.083,-45.227,3.379,3.187],[29.065,-29.928,8.428,3.919],[-24.472,6.357,2.246,1.956]])tree(g,x,z,h,w,0x547333,'yard',false);
 g.flush('Деревья за границей участка')
}

