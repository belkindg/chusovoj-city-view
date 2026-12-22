import {Group} from 'three';
import {forms,PI,TAU,add,mix,sub,unit,mul,tint,blend} from './forms.js';
import {slab} from './ground.js';
import {plane,frame,panel,strip,corrugated,hingeDoor} from './craft.js';
import {legs,table,jar,pail,cup,angleIron} from './props.js';
import {shoot,head,direction} from './growing.js';
const L=2.96,R=6.82,F=-15.84,B=-18.44,f=.158;
const patina=0x837466,iron=0x706a5c,dark=0x5b4531,grey=0x948771;
const high=z=>2.574+(z-F)*.158;
function basins(g){
 const {loop,pole,oval,q,line}=g;
 // Four oblong enamel tubs hung on the outer wall, bottoms out.
 for(let j=0;j<4;j++){
  const Z=-16.236-j*.583,X=L-.069,H=1.458,shade=[0xb8c4cf,0x9aa8ab,0xb0c2c0,0xc6c3b7][j];
  pole([X+ .048,H+.459,Z],[X-.074,H+.459,Z],.007,0x473122,7);
  line([[X,H+.37,Z-.056],[X-.031,H+.483,Z],[X,H+.37,Z+.056]],.006,0x787564,5);
  let last;
  for(const [k,r] of [[0,.216],[.039,.212],[.223,.163],[.246,.131]]){
   const row=[];
   for(let i=0;i<=24;i++){
    const a=i*TAU/24,s=Math.sin(a),u=Math.cos(a);
    row.push([X-k,H+(r+.178)*Math.sign(s)*Math.abs(s)**.624,Z+r*Math.sign(u)*Math.abs(u)**.862]);
    if(i&&last)q(last[i-1],row[i-1],row[i],last[i],shade,'painted');
    if(i&&k>.24)g.tri(row[i-1],row[i],[X-k,H,Z],tint(shade,1.074),'painted')
   }
   if(!k)line(row,.012,0x888686,5);
   last=row
  }
 }
}
function exterior(g,nav,moving){
 const {rand:r,box,stick,pole,loop,shadow,q,line}=g,T=high(F);
 box(4.89,.014,-17.14,3.764,.098,2.558,0x483321);
 // На № 157 и 158 доски идут от кабины к тачке.
 for(let i=0;i<15;i++){
  const z=F-.088-i*.1717,u=r(.04,.56),v=r(.23,1.34);
  box(4.89,.107,z,3.821,.049,.17,0x574332,'plank');
  q([3.005,f,z+.084],[6.778,f,z+.084],[6.778,f,z-.084],[3.005,f,z-.084],
   tint(0xf4e1c4,r(.85,1.087)),'barnfloor',[u,v,u,v+3.773,u+.167,v+3.773,u+.167,v]);
  for(let x of [L+.133,4.128,5.57,R-.17])g.cyl(x,f,z+r(-.053,.053),.005,.0025,0x332b27,7)
 }
 // The flat face of one slab is hidden by the bark edge of the next.
 function wall(axis,k,l,u,sign){
  const p=plane(axis,k),a=axis==='x'?[1,0,0]:[0,0,1],v=axis==='x'?[0,0,sign]:[sign,0,0];
  const endH=t=>high(axis==='x'?k:t);
  let x=l,j=0;
  while(x<u-.009){
   let w=Math.min(r(.163,.246),u-x+.026),Y=r(.064,.122),H=endH(x);
   if(u-x<.264)w=u-x;
   const t=x+w/2;
   const hole=axis==='x'&&k===F&&x>=4.36&&x+w<=5.456;
   let col=blend(0x594f45,0xaaa08a,r(.13,.91));
   const inside=tint(0xf1e8d1,r(.758,1.061)),out=r(.0,.013);
   for(const [a1,b1]of hole?[[Y,1.948],[2.179,H]]:[[Y,H]]){
    slab(g,p(x,a1,out*sign),p(x+sign*r(-.009,.011),b1,out*sign),a,v,w,blend(0xe5e2e0,col,.254),.053,.015,'backplank');
    strip(g,axis,k-.023*sign,t,a1,w-.006,b1-a1,.042,inside,'roughwood');
    // Knots and long split marks on the exposed faces.
    if(b1-a1>.51){
     let h=r(a1+.107,b1-.218),d=r(.077,.34);
     g.tri(p(t,h,sign*(out+.054)),p(t-.009,h+.048,sign*(out+.055)),p(t+.006,h+d,sign*(out+.053)),tint(col,.494))
    }
   }
   if(j%2===0||j%3===1)for(let h of [.274,1.62])pole(p(t,h,sign*.042),p(t,h,sign*.075),.0065,0x43362c,6);
   if(x+w>u-.004)break;
   x+=w-.041;j++;
  }
 }
 wall('x',F,L,3.265,1);wall('x',F,4.178,R,1);
 wall('x',B,L,R,-1);wall('z',L,B,F,-1);wall('z',R,B,F,1);
 for(let x of [L+.081,4.191,5.781,R-.078])for(let z of [F-.079,B+.076])box(x,f,z,.116,high(z)-f,.114,0x634730,'plank');
 for(let x of [L+.077,R-.082])for(let y of [.281,1.903])box(x,y,-17.124,.076,.125,2.547,dark,'plank');
 for(let z of [F-.103,B+.103])box(4.89,.231,z,3.653,.103,.082,dark,'plank');
 for(let x=L-.096;x<R+.277;x+=.458)stick([x,high(B-.16),B-.16],[x,high(F+.635),F+.635],.079,.122,0x6a4f3a);
 for(let j=0;j<22;j++){
  let z=B-.197+j*.161;
  stick([L-.28,high(z)+.081,z],[R+.201,high(z)+.081,z],.157,.039,tint(0x836a4c,r(.77,1.22)))
 }
 const cols=[0xbab6ac,0x92503f,0x93483e,0x9c5345,0x965040,0x804338];
 for(let j=0;j<6;j++){
  let x=L-.312+j*.749;
  for(let i=0;i<3;i++){
   const z=B-.223+i*1.157,ink=tint(cols[j],r(.85,1.094)),A=(u,t)=>[x+u,high(z+t)+.122+j*.001+i*.002,z+t];
   const u=.477*j+.187*i,v=.285*j+.738*i;
   q(A(0,0),A(.767,0),A(.767,1.188),A(0,1.188),ink,j?'storeRoof':'iron',[u,v,u+.846,v,u+.846,v+1.313,u,v+1.313]);
   stick(A(0,0),A(0,1.16),.017,.017,tint(ink,.644),'iron');
   stick(A(0,1.159),A(.75,1.159),.021,.008,0x794e44,'iron');
  }
 }
 stick([L-.339,2.724,F+.639],[R+.284,2.726,F+.639],.046,.073,0x765847);
 // Real opening, short board threshold and the catch on the jamb.
 frame(g,'x',F+.019,3.253,4.186,f,2.163,.111,.144,0x8b7154,false);
 box(3.713,2.189,F,.883,T-2.194,.087,0x796653,'plank');
 box(3.717,.057,F+.039,1.063,.109,.244,0x6a5039,'plank');
 hingeDoor(g,moving,nav,{axis:'x',k:F+.08,hinge:3.293,dir:1,w:.845,h:1.994,y:f,open:1,paint:0x85432b,inner:0x8e452a,name:'Кладовка во дворе',kind:'store',start:1});
 loop(4.183,1.088,F+.152,.047,.009,0x63554b,'z',13,1.298);
 box(4.181,.985,F+.158,.085,.086,.047,0x64615d,'iron');
 box(4.161,.479,F+.102,.073,1.641,.035,0xeee9d6,'silverwood');
 box(4.154,.814,F+.133,.036,.868,.018,0xcfcac3,'iron');
 for(let y of [.862,1.635])pole([4.152,y,F+.13],[4.152,y,F+.145],.005,0x69564e,7);
 loop(4.186,1.042,F+.19,.024,.005,0x96958b,'z',13,1.51);
 box(4.184,.966,F+.189,.076,.057,.035,0x514942,'iron',.21);
 for(let y of [.97,.978,.989])box(4.182,y,F+.21,.072,.003,.002,0x817d76,'iron');
 // High narrow window illuminating the shelves next to the door.
 frame(g,'x',F-.033,4.479,5.313,1.938,2.185,.044,.096,0x635340);
 panel(g,'x',F,4.478,1.954,5.313,2.179,0xbdd7dc,'glass');
 basins(g);
 nav.wall('z',L,B,F,.144);nav.wall('z',R,B,F,.147);nav.wall('x',B,L,R,.139);
 nav.wall('x',F,L,3.268,.131);nav.wall('x',F,4.176,R,.14);
 nav.box(2.793,-17.195,.268,2.269);nav.box(3.364,-15.331,.183,.776,0,.072);
 shadow(4.852,-15.697,5.027,2.063,.035);
 // Narrow bench and the small brick stand for spare sheets and pots.
 legs(g,5.208,.021,-15.421,1.514,.352,.344,grey,.061);
 for(let i of [-1,1])box(5.207,.354,-15.408+i*.09,1.623,.05,.172,tint(0x99836b,1+i*.034),'plank');
 box(5.192,.251,-15.222,1.573,.109,.032,0x8d795c,'plank');nav.box(5.201,-15.432,1.643,.43);
 for(let j=0;j<9;j++)for(let i=0;i<4;i++)for(let s of [0,1,2,3]){
  if((i===1||i===2)&&s>1&&j>3)continue;
  const shade=r()<.077?0xbbb3a0:blend(0x863825,0xc56a47,r());
  box(6.274+i*.235+(j%2)*.058+r(-.019,.017),.038+j*.072,-15.647+s*.125,.232,.067,.123,shade,'gravel',r(-.031,.034))
 }
 box(6.712,.691,-15.385,1.216,.048,.724,0x674734,'plank');
 corrugated(g,[6.081,.812,-15.797],[6.103,.727,-14.997],[1.274,0,.011],9,.019,0x7f786f,{rows:1});
 pail(g,6.329,.371,-15.128,.104,.207,0xd2a04d,true);
 nav.box(6.689,-15.369,1.135,.712);
 for(let j=0;j<4;j++){
  const x=4.655+j*.517,z=F+.391,y=[1.641,1.991,1.753,1.961][j],C=[0xe6dfbd,0xcdd6c1,0x82ad8b,0x9dc5a2][j];
  g.cyl(x,y-.104,z,.091,.165,C,14,.139,'painted');
  g.cyl(x,y+.033,z,.148,.034,C,14,.15,'painted');
  g.cyl(x,y+.069,z,.134,.002,0x433024,13);
  for(let k=0;k<3;k++)line([add([x,y+.047,z],direction(TAU*k/3,.129,0)),[x,2.442,z],[x,2.631,z+.026]],.004,0xb0ac93,4);
  for(let k=0;k<27;k++){
   let a=k*2.394,P=[x,y+.055,z],Q=add(P,direction(a,r(.052,.253),r(-.115,.223))),M=add(mix(P,Q,.54),[0,.077,0]);
   line([P,M,Q],.003,0x43631c,4);
   shoot(g,P,Q,.118,tint(0x52732c,r(.74,1.26)),'twig',r(-2,2));
   const col=k%6===1?0xfffaf0:[0xfffcc3,0xe4296b,0xb00b61,0xff5b97][j];
   if(k%3!==0)head(g,Q,r(.065,.113),col,'bloom',3)
  }
 }
 g.flush('Кладовка, скамья и подвесные кашпо');
}
// За белой дверью слева от верстака отдельная кабина. Число
// квадратов и отбитый угол снизу видны в проёме на снимке № 157.
function lavatory(g,nav,moving){
 const {box,pole,shadow,stick}=g,X=3.466,Z=-17.054,left=3.076,right=3.856,back=-18.318;
 const T=2.102,top=.602,wood=0x98795b;
 const tile=(part,axis,K,start,end,y,height,cols,rows,loss=false)=>{
  const w=(end-start)/cols,h=height/rows,c=0xf3f0db;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const x=start+i*w+.002,b=y+j*h+.002,sz=part.rand(.932,1.02);
   const C=blend(tint(c,sz),i%3?0xe1e8e0:0xf5f4ef,part.rand(.09,.71));
   const face=(a,b)=>axis==='x'?[a,b,K]:[K,b,a],u=x+w-.0037,H=b+h-.0037;
   if(loss&&i===2&&!j){
    const A=face(x+.035,b),B=face(x+.031,b+.107),C1=face(x,b+.121);
    part.q(A,face(u,b),face(u,H),B,C,'enamel');
    part.q(B,face(u,H),face(x,H),C1,C,'enamel');
   }else part.q(face(x,b),face(u,b),face(u,H),face(x,H),C,'enamel');
   // Узкие отблески по вальцованным кромкам тонкой плитки.
   part.q(face(x,H-.0025),face(u,H-.0025),face(u,H),face(x,H),0xfdfcf0,'painted');
   if((i+j)%4===1){
    const A=face(u-.004,H-.004);
    part.tri(A,face(u-.004,H-.007),face(u-.01,H-.004),0x74624b);
   }
  }
 };
 box(3.89,f,(Z+back)/2,.061,2.021,Z-back+.15,wood,'plank');
 for(const x of [left-.012,right+.012]){
  box(x,f,Z,.059,T-f+.046,.102,0x906543,'plank');
  box(x,f,Z+.052,.068,T-f+.012,.022,0xb68753,'plank');
 }
 box(X,T,Z,.872,.053,.103,0x8f633d,'plank');
 box(X,f,Z,.855,.028,.097,0x7e644b,'plank');
 box(X,T+.042,(Z+back)/2,.807,.028,Z-back+.054,0x957a5a,'plank');
 box(X,f,back-.014,.798,T-f,.022,0x695446,'plank');
 box(left-.017,f,(Z+back)/2,.026,T-f,Z-back,0x5e503f,'plank');
 tile(g,'x',back,left,right,f,T-f,6,15);
 tile(g,'z',left,back,Z,f,T-f,10,15);
 tile(g,'z',right,back,Z,f,T-f,10,15);
 for(const x of [left+.012,right-.012]){
  box(x,f,-17.698,.024,.05,1.241,wood,'plank');
  box(x,f,back+.024,.021,T-f,.025,0xdfdacc,'painted')
 }
 // Щитовое полотно, с обеих сторон белые пластиковые квадраты.
 const door=new Group(),leaf=forms(door,g.materials,157);
 door.name='Белая дверь в туалет';door.position.set(3.106,.196,Z+.05);g.target.add(door);
 const w=.714,h=1.894;
 leaf.box(w*.5,0,0,w,h,.037,0x795639,'plank');
 for(const s of [-1,1]){
  tile(leaf,'x',s*.0196,.004,w-.006,.004,h-.004,5,14,s>0);
  leaf.box(w-.064,.965,s*.029,.094,.033,.018,0x8a7f71,'iron');
  leaf.pole([w-.081,.982,s*.036],[w-.081,.982,s*.065],.012,0x604f41,9);
  leaf.oval(w-.081,.981,s*.068,.025,.023,.019,0xe3e2cc,'enamel');
  for(let y of [.204,h-.302]){
   leaf.box(.033,y,s*.023,.058,.08,.007,0x84775b,'iron');
   leaf.cyl(.003,y-.009,.025,.0095,.1,0x665643,8);
   for(let v of [.012,.064])leaf.pole([.053,y+v,s*.024],[.053,y+v,s*.029],.004,0x45382c,6)
  }
 }
 leaf.box(.626,1.273,-.033,.156,.031,.026,0x706352,'iron');
 leaf.box(.658,1.279,-.052,.022,.036,.039,0x433b34,'iron');
 leaf.flush('Пластиковые плитки и задвижка');
 moving.push({pivot:door,axis:'x',k:Z+.05,center:X,angle:-PI*.507,amount:0,near:1.193,y:f,name:door.name});
 nav.wall('z',3.89,back-.043,Z,.073,0,.112);
 nav.wall('x',Z,3.054,left+.048,.092,0,.091);
 nav.wall('x',Z,right-.033,3.949,.092,0,.092);
 // Подиум поперёк кабины. Реальный овальный вырез в крышке ящика.
 const C=-18.015,front=C+.264;
 for(let i=0;i<4;i++){
  box(X,f+.1005*i,front,.748,.0994,.026,tint(wood,.877+i*.061),'plank');
  for(let dx of [-.33,.318])pole([X+dx,f+.049+i*.101,front],[X+dx,f+.049+i*.101,front+.014],.0039,0x5b5147,6)
 }
 const ring=(a,t=0)=>Array.from({length:40},(_,i)=>{
   const k=TAU*i/40;return [X+(a+t)*Math.cos(k),C+(a*1.223+t)*Math.sin(k)]
 });
 const hole=ring(.121);
 const outline=[[left+.012,back+.009],[right-.012,back+.009],[right-.012,front+.032],[left+.012,front+.032]];
 g.patch(outline,top,0xba9269,'plank',1.2,0,0,hole);
 box(X,top-.04,front+.019,.764,.04,.029,0x926e4c,'plank');
 for(let z of [C-.146,C-.008,C+.145]){
  const off=.121*Math.sqrt(Math.max(0,1-((z-C)/.148)**2));
  for(let k of [-1,1])stick([X+k*.372,top+.001,z],[X+k*(off+.001),top+.001,z],.003,.002,0x624c36)
 }
 const band=(rx,d,ry,D,y,c)=>{
  const pt=(i,T)=>[X+(rx+T*d)*Math.cos(i*TAU/40),y,C+(ry+T*D)*Math.sin(i*TAU/40)];
  for(let i=0;i<40;i++){
   const a=pt(i,0),b=pt(i+1,0),u=pt(i,1),v=pt(i+1,1);
   g.q(a,u,v,b,c,'enamel');
   g.q(u,add(u,[0,-.023,0]),add(v,[0,-.023,0]),v,tint(c,.78),'enamel');
   g.q(a,b,add(b,[0,-.026,0]),add(a,[0,-.026,0]),tint(c,.71),'enamel')
  }
 };
 for(let k of [-1,1])box(X+k*.081,top,C-.213,.036,.051,.068,0x716757,'iron');
 pole([X-.105,top+.041,C-.209],[X+.105,top+.041,C-.209],.009,0x544536,9);
 band(.111,.066,.148,.06,top+.027,0xd7c4a2);
 // Крышка лежит сверху, край ободка виден из-под неё.
 g.oval(X,top+.041,C,.166,.018,.198,0xb99468,'plank',32,6);
 nav.box(X,C,.795,.567,0,.122);
 shadow(X,front,.994,.38,f+.003);
 g.flush('Туалет в кладовке');
}
function storeEquipment(g,nav){
 const {box,pole,cyl,line,loop,stick,oval,shadow,rand:r}=g;
 // Long worktop in the corner, drawer below, top shelf with folded sacks.
 table(g,4.882,f,-18.034,1.757,.644,.784,0x73462e);
 nav.box(4.883,-18.038,1.726,.621);
 box(4.983,.739,-17.742,1.254,.132,.048,0x78583f,'plank');
 for(let j=0;j<3;j++){
  box(4.557+j*.437,.751,-17.712,.416,.104,.037,0x8a6141,'plank');
  box(4.557+j*.437,.795,-17.679,.105,.018,.031,0x39362a,'iron')
 }
 for(let j=0;j<6;j++){
  const z=-18.298+j*.103,s=j*.191;
  box(4.872,.944,z,1.699,.009,.102,0x493631,'plank');
  g.q([4.023,.955,z+.05],[5.722,.955,z+.05],[5.722,.955,z-.05],[4.023,.955,z-.05],
   tint(0xffe2b9,r(.915,1.21)),'workbench',[.03,s,1.729,s,1.729,s+.099,.03,s+.099])
 }
 shadow(4.897,-18.004,2.51,.931,.166);
 for(let [H,z,D]of [[1.99,-17.992,.779],[.381,-18.035,.582]])box(4.995,H,z,2.093,.053,D,0xa08263,'plank');
 for(let i=0;i<8;i++){
  let x=4.086+i*.24;
  for(let k=0;k<2;k++)oval(x,2.09+k*.099,-17.924+r(-.118,.098),r(.139,.22),r(.07,.135),r(.154,.265),tint(0xfef9f2,r(.77,1.054)),'whitebag',10,5);
  stick([x-.054,2.135,-17.643],[x+.054,2.142,-17.632],.043,.044,0xd0ccc3,'felt')
 }
 for(let i=0;i<6;i++)box(4.537,.433+.018*i,-18.009,.976,.016,.324,0x75523a,'plank',r(-.045,.067));
 for(let i=0;i<3;i++)pail(g,5.262+.163*i,.414,-17.971,.085,.198,[0x527d7d,0xbb9a79,0x10625a][i],true,'painted',false);
 // Two small dark shelves with cream tins and the yellow spotted pattern.
 for(let y of [1.264,1.525,1.8])box(4.697,y,-18.214,1.052,.032,.297,0x48392e,'plank');
 for(let x of [4.198,5.199]){
  box(x,1.144,-18.227,.041,.722,.247,0x41372c,'plank');
  stick([x,1.108,-18.349],[x,1.27,-18.118],.028,.046,0x392f29)
 }
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  let x=4.302+i*.155,y=1.299+j*.26,z=-18.189,C=i>3&&!j?0xc9d1bc:0xebd59e;
  jar(g,x,y,z,.067,.174+(i%2)*.044,C,0x916a3c,'painted',.916);
  for(let k=0;k<7;k++){
   let t=(k+.35)*PI/7;
   for(let l=0;l<4;l++)g.oval(x+.067*Math.cos(t),y+.028+l*.034,z+.067*Math.sin(t),.006,.006,.005,0xb17526,'plain',4,2)
  }
 }
 for(let y of [1.088,1.318,1.594,1.84])box(4.067,y,-17.778,.292,.032,1.094,0x735338,'plank');
 box(3.939,.936,-17.729,.026,1.069,1.179,dark,'plank');nav.box(4.058,-17.748,.291,1.198);
 for(let k=0;k<3;k++){
  box(4.07,1.121+.045*k,-17.764,.204,.042,.524,[0x373739,0x66513d,0x453731][k],'iron')
 }
 box(4.074,1.634,-17.901,.276,.122,.694,0x454141,'painted');
 box(4.075,1.756,-17.901,.301,.05,.71,0x9a9893,'painted');
 box(4.214,1.706,-17.889,.022,.047,.091,0xb6321e,'iron');
 cup(g,4.157,.967,-18.047,0xe9e0cb,.064);
 for(let i=0;i<3;i++){
  let x=4.031+i*.005;
  cyl(x,1.002+i*.059,-17.585,.081,.061,[0x95856d,0x861e1f,0x994e32][i],16,.103,'painted',false);
 }
 jar(g,4.06,1.358,-17.962,.064,.205,0x522824,0x836746,'darkbottle');
 box(4.119,1.421,-17.961,.006,.051,.073,0xcdb16d,'felt');
 for(let i=0;i<4;i++){
  const x=4.64+i*.163;
  for(let j=0;j<4;j++)box(x,1.84+j*.023,-18.196,.199,.025,.23,tint([0x62767b,0xb6b7ac,0x975040,0xd1cbc2][i],r(.88,1.178)),'felt',r(-.11,.099));
 }
 for(let i=0;i<31;i++){
  let x=r(4.151,5.116),z=r(-18.262,-17.765);
  stick([x,.956,z],[x+r(.019,.147),.956,z+r(-.031,.021)],.002,.001,tint(0xb4987e,r(.73,1.25)))
 }
 for(let j=0;j<8;j++)stick([4.155,.981,-18.046],[4.141+r(-.046,.091),1.168+r(.04,.12),-18.047+r(-.08,.061)],.009,.009,j%2?0x725244:0x515759);
 for(let k of [-1,1]){
  let x=5.528+k*.166;
  pole([x,1.481,-18.377],[x,1.481,-18.318],.148,k<0?0x853923:0xb2bbb6,22,.173,'painted');
  loop(x,1.481,-18.314,.162,.009,0x544d42,'z',25);
  loop(x,1.673,-18.323,.025,.005,iron,'z',11)
 }
 for(let j=0;j<6;j++)loop(5.51,.965+j*.013,-17.994,.142,.009,0x25262a,'y',16,.73);
 line([[5.395,.985,-17.98],[5.389,.977,-17.761],[5.417,.866,-17.628],[5.435,.743,-17.718]],.008,0x1e221f,6);
 // № 160. За стёклами бутылок видны тёмные доски, над верхней
 // перекладиной свет из небольшого прямоугольного окошка.
 const X=4.975,Z=-16.114,w=.968;
 for(let y of [.224,.689,1.171,1.63]){
  const old=y===.689;
  box(X,y,Z,w,.031,.306,tint(0x987155,r(.819,1.048)),'plank');
  if(old){
   box(X,y+.03,Z,w+.008,.008,.326,0xf8dbb7,'hessian');
   for(let j=0;j<58;j++){
    let x=X-w*.5+w*j/58,u=x+w/58,b=y-r(.008,.029);
    g.q([x,b,Z-.163],[u,b+.002,Z-.164],[u,y+.037,Z-.164],[x,y+.037,Z-.163],0xf1ddbc,'hessian',[x,0,u,0,u,.062,x,.061]);
    if(j%3)g.tri([x,b,Z-.163],[x+.005,b-.024,Z-.16],[x+.01,b,Z-.163],0xafa385)
   }
  }
 }
 box(X,1.471,-15.963,w,.121,.059,0x77533e,'plank');
 box(X,.233,-15.95,w,.498,.045,0x68503d,'plank');
 for(let k of [-1,1])box(X+k*.494,.178,Z,.045,1.529,.313,0xb18e6c,'plank');
 nav.box(X,Z,1.046,.339);
 const bottle=(x,y,z,R,H,C,cap,paper)=>{
  const section=(a,b,ra,rb,col=C,mat='darkbottle')=>cyl(x,y+H*a,z,R*ra,(b-a)*H,col,16,R*rb,mat,false);
  section(0,.039,.896,1);section(.039,.667,1,.969);
  section(.667,.719,.969,.903);section(.719,.808,.903,.451);section(.808,.842,.451,.377);
  section(.842,.957,.377,.371);section(.946,.975,.435,.432,cap,'painted');
  cyl(x,y+.968*H,z,R*.423,.032*H,cap,16,R*.44,'iron');
  section(.057,.073,1.002,1.002,tint(C,1.45));
  if(paper){
   section(.147,.59,1.01,1.004,paper,'felt');
   for(let v of [.174,.562])section(v,v+.016,1.019,1.018,0x6e543a,'painted');
   oval(x,y+H*.369,z-R*1.02,R*.645,H*.071,.001,blend(C,0xa0896e,.433),'painted',11,4);
   for(let k=0;k<4;k++)box(x,y+H*(.229+.023*k),z-R*1.021,R*(.71+(k%2)*.38),.002,.002,0x594836)
  }
  // Длинная полоса оконного света на цилиндрической части.
  g.line([[x-R*.721,y+H*.078,z-R*.702],[x-R*.678,y+H*.68,z-R*.699],[x-R*.272,y+H*.805,z-R*.396]],.0019,0xa5afb0,4,'haze')
 };
 const y=.729;
 for(let [dx,r,h,c,cap,label]of [[.355,.052,.378,0x1f4545,0xa82a36,null],[.245,.044,.374,0x5c665f,0x22222a,0xbbb9c9],[.149,.046,.353,0x361c17,0xceb79c,0xe0d9b3],[.054,.042,.307,0x758682,0xe5ddd0,0xc3d9c8]]){
  bottle(X+dx,y,Z-.023,r,h,c,cap,label)
 }
 jar(g,X-.357,y,Z-.013,.073,.199,0xb7b5a3,0x96252a,'painted',.981);
 for(let i=0;i<3;i++)loop(X-.224,1.027+i*.006,Z-.016,.182,.006,0x534a42,'z',27,.167);
 g.line([[X-.226,1.021,Z-.045],[X-.084,1.019,Z-.14],[X+.003,.985,Z-.193],[X+.047,.915,Z-.203]],.006,0x87745e,6);
 // Воронка широким концом на полке, банки с обеих сторон.
 cyl(X+.11,1.204,Z-.077,.076,.129,0xdaccb5,21,.013,'enamel');
 cyl(X+.11,1.327,Z-.077,.012,.04,0xe6d9c1,11,.009,'enamel');
 for(let i=0;i<2;i++){
  let yy=1.205+i*.174;
  cyl(X-.367,yy,Z,.069,.171,0xe5d6ae,14,.069,'felt');
  for(let b of [.04,.126])cyl(X-.367,yy+b,Z,.0698,.023,0x9b3936,16,.0698,'painted',false);
  loop(X-.367,yy+.169,Z,.067,.004,0x82786b,'y',19);
  cyl(X-.367,yy+.17,Z,.064,.003,0x645845,17);
 }
 for(let k of [0,1]){
  let x=X+.275+k*.114;
  cyl(x,1.204,Z,.048,.237,k===0?0x745e49:0x382924,14,.065,'haze',false);
  loop(x,1.443,Z,.065,.005,0xe4e1ce,'y',16,1,'haze');
  loop(x,1.21,Z,.048,.004,0x94918c,'y',16);
  if(k)cyl(x,1.286,Z,.061,.099,0xae3e37,13,.062,'felt',false)
 }
 for(let i=0;i<3;i++){
  let X1=X+.135+i*.114;
  bottle(X1,.257,Z,.051,.343-i*.047,[0x2c4341,0x562714,0x737878][i],0xb1a797,i===0?0xa3988a:0xe6d6c8)
 }
 cyl(X-.314,.26,Z-.014,.069,.147,0xcbb46e,14,.084,'painted',false);
 for(let i=0;i<8;i++){
  const dx=X-.314+r(-.048,.041);
  stick([dx,.263,Z],[dx+r(-.126,.138),r(.511,.651),Z-.067],.028,.012,i%3===1?0x388295:0x5a4c36,'painted')
 }
 // Подвесная проволочная сушилка со стопкой блюдец и прищепками (№ 159).
 for(let i=0;i<4;i++){
  const K=1.628+i*.108,dx=5.761;
  line([[dx-.15,K,-15.92],[dx-.15,K,-16.123],[dx+.151,K,-16.123],[dx+.15,K,-15.92]],.0045,0x878b87,6,'iron');
  for(let j=0;j<7;j++)pole([dx-.148+.049*j,K,-16.123],[dx-.148+.049*j,K,-15.92],.003,0x888b88,4);
  cyl(dx,K+.009,-16.013,.062,.041,[0xfffbd7,0xb3b6a2,0x377667,0x417474][i],14,.098,'enamel',false)
 }
 for(let x of [5.611,5.912])pole([x,1.578,-16.122],[x,2.075,-16.122],.004,0x8e8476,6);
 for(let i=0;i<6;i++){
  let x=5.643+i*.043;
  stick([x,1.643,-16.116],[x-.013,1.571,-16.141],.012,.016,[0x1c7538,0xae3438,0xdfb331][i%3],'painted')
 }
 // A pair of timber strips inside the wall for hand tools, and gloves over the rail.
 for(let h of [.426,.978,1.29])box(5.963,h,-15.97,.806,.064,.064,0xb08a60,'plank');
 for(let i=0;i<6;i++){
  let X=5.627+i*.119,v=r(-.04,.017);
  pole([X,1.054,-16.011],[X+v,1.361,-16.023],.009,0x797870,7);
  pole([X+v,1.337,-16.023],[X+v*1.34,1.486+r(-.059,.066),-16.027],.023,[0x8c8e84,0x923423,0xc49a49,0xc33620,0x3d453f,0x523226][i],8,.019,'painted')
 }
 for(let i=0;i<2;i++){
  let x=5.822+i*.139;
  oval(x,.987,-16.026,.064,.065,.035,0x4385aa,'felt');
  box(x,1.018,-16.003,.118,.039,.065,0x639cbc,'felt');
  for(let k=0;k<5;k++)pole([x+(k-2)*.021,.979,-16.048],[x+(k-2)*.026,.859+r(-.019,.016),-16.033],.012,0x457899,6)
 }
 for(let i=0;i<5;i++){
  let X=6.264+.071*i,Z=-16.149+r(-.086,.043),T=r(1.423,2.197);
  pole([X-.071,f,Z],[X+.04,T,Z+.075],.019,i%2?0x9d794b:0x60422b,8);
  if(i%2)box(X-.073,f,Z,.197,.249,.036,0x4c4b45,'iron');
  else{
   box(X-.061,.266,Z,.265,.035,.049,0x63533d,'iron');
   for(let k=-5;k<=5;k++)box(X-.069+k*.025,f,Z,.008,.137,.016,0x645340,'iron')
  }
 }
 pail(g,4.477,f,-16.342,.194,.336,0xe1d6bd,false,'painted',false);
 pail(g,5.844,f,-16.206,.168,.327,0x827866,false,'iron',false);
 nav.box(4.477,-16.344,.366,.379,0,.078);
 g.flush('Полки, посуда, стол и инструмент')
}
function woodpile(g,nav){
 const {box,q,stick,pole,loop,oval,rand:r,line}=g;
 // Worn brown ladder at the right of the entrance leans into the end bay.
 const P=(t,s)=>[5.941+t*.672,f+t*1.865,-16.468+s*.427+.023*t];
 for(let j=0;j<2;j++)stick(P(0,j),P(1,j),.069,.089,j?0x844331:0x884533);
 for(let j=0;j<7;j++)stick(P(.103+j*.136,0),P(.103+j*.136,1),.047,.041,0x9b6745);
 nav.box(6.369,-16.324,.739,.664);
 for(let z of [-16.827,-17.783])for(let x of [6.191,6.68])box(x,.163,z,.083,1.808,.069,0x74553b,'plank');
 box(6.307,1.396,-17.393,.908,.077,1.777,0x826248,'plank');
 for(let j=0;j<13;j++)for(let i=0;i<6;i++){
  let z=-17.783+i*.181+r(-.024,.024),Y=f+.059+j*.091;
  let x1=6.087+r(-.134,.133),a=[x1,Y,z],b=[6.704,Y+r(-.039,.048),z+r(-.056,.063)],c=blend(0xc49b65,0x65482f,r());
  if(r()<.57)stick(a,b,r(.121,.196),r(.059,.094),c,'plank',r(-.21,.158));
  else{
   pole(a,b,.062,0x6d563e,7,.071,'plank');
   pole(a,add(a,[-.005,0,0]),.051,c,7,.052,'felt')
  }
 }
 nav.box(6.416,-17.334,.811,1.224);
 for(let j=0;j<30;j++){
  let z=-17.992+(j%6)*.222+r(-.154,.1),y=1.521+Math.floor(j/6)*.064,x=5.7+r(-.18,.49);
  let a=[x,y,z],b=[6.618,y+r(-.057,.057),z+r(-.1,.1)];
  stick(a,b,r(.124,.286),.039,blend(0x99714c,0xbe9b73,r()),'plank',r(-.13,.12))
 }
 pole([5.723,1.878,-17.059],[6.603,1.961,-17.384],.092,0xe1ddca,10,.088,'felt');
 pole([5.715,1.878,-17.057],[5.729,1.879,-17.071],.051,0x4d4332,9);
 // Steel wheelbarrow standing handle-up. Hollow flared tray, tyre, spokes, handles and braces.
 const x=5.806,z=-17.427,c=0x285a49,Y=.393;
 const ring=(a,h,w)=>[[x+a,.495+h,z+w*.774],[x+a,.532+h,z+w],[x+a,1.163-h,z+w],[x+a,1.268-h,z+w*.71],[x+a,1.268-h,z-w*.71],[x+a,1.163-h,z-w],[x+a,.532+h,z-w],[x+a,.495+h,z-w*.774]];
 const A=ring(.208,0,.339),D=ring(-.084,.123,.258);
 for(let i=0;i<8;i++){
  let j=(i+1)%8;
  q(A[i],A[j],D[j],D[i],0xadbbc0,'painted');
  g.tri(D[i],D[j],[x-.085,.824,z],0x96a4a7,'painted');
 }
 line([...A,A[0]],.011,0x8c9491,5);
 for(let k of [-1,1]){
  line([[x-.13,Y,z+k*.084],[x-.173,.682,z+k*.135],[x-.182,1.183,z+k*.212],[x-.119,1.808,z+k*.292]],.018,c,8,'painted');
  line([[x-.17,.675,z+k*.14],[x-.367,.979,z+k*.216],[x-.178,1.069,z+k*.207]],.013,0x3d7059,7);
  pole([x-.129,1.704,z+k*.285],[x-.11,1.851,z+k*.309],.023,0x212c27,9)
 }
 line([[x-.187,1.186,z-.219],[x-.188,1.186,z+.218]],.016,c,7);
 pole([x-.137,Y,z-.114],[x-.137,Y,z+.114],.041,0x64635d,11);
 loop(x-.137,Y,z,.184,.048,0x302e27,'z',27);
 pole([x-.137,Y,z-.046],[x-.137,Y,z+.046],.146,0x447862,20,.146,'painted');
 for(let j=0;j<8;j++){
  let a=j*TAU/8;
  pole([x-.137,Y,z+.049],[x-.137+.13*Math.cos(a),Y+.131*Math.sin(a),z+.049],.008,c,5)
 }
 nav.box(5.767,-17.43,.375,.704);
 for(let j=0;j<3;j++)pail(g,6.378,.161+j*.083,-16.602,.152,.278,0xababa0,false,'iron',false);
 
 g.flush('Тачка, лестница и дрова')
}
export function shed(g,nav,moving){
 exterior(g,nav,moving);lavatory(g,nav,moving);storeEquipment(g,nav);woodpile(g,nav)
}
