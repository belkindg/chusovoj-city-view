// Шахтёрский переулок и участок на склоне со стороны Жуковского.
import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {solid,paint,light,entry,metal,shadow} from './newtown_forms.js';
import {Y,rect,along,segment,land,lane,boards,gable,lean,vent,fence,gate,slope,box,white,dark} from './city_pairs_forms.js';

const pine=paint('#ac613f'),oak=paint('#7c5842'),gray=paint('#7d7366'),blue=paint('#5288a2');
const sage=paint('#c5d5bb'),slate=paint('#88857c');
function trimLight(c,f,x,sill,w,h,n=2,col=blue){
  const a=x-w/2,b=x+w/2,t=sill+h;
  block(c.b,f,a-.105,b+.101,sill-.115,t+.094,.006,.067,paint(col));
  light(c,f,x,sill,w,h,n,4,white,.051,true);
  block(c.b,f,a-.179,b+.164,t+.045,t+.163,.043,.151,paint(col));
  block(c.b,f,a-.149,b+.138,sill-.119,sill-.028,.053,.175,paint(col));
}
function timberEnclosure(c,front){
  const line=segment(front,[-6.006,4.455],[16.877,5.755]);
  fence(c,line,0,11.399,1.451,'#a3a7a0','sheet',1.927);
  fence(c,line,12.748,line.length,1.763,'#b0b6b2','sheet',2.195);
  const y=land(c,line,11.996);
  for(const x of [11.414,12.754]){
    block(c.b,line,x-.058,x+.058,y-.193,y+1.667,-.084,.061,oak);
  }
  // В 2013 проём был прикрыт двумя поперечными досками.
  for(const h of [.357,1.086])
    block(c.b,line,11.361,12.792,y+h,y+h+.159,-.094,-.045,paint('#c6a47a'));
  const patch=along(line,10.323,11.332,.062);
  fence(c,patch,0,patch.length,1.763,'#939994','sheet');
  const side=segment(front,[-6.006,4.455],[-7.214,-16.269]);
  fence(c,side,0,side.length,1.512,'#979f9a','sheet',2.041);
  for(let i=0;i<3;i++){
    const x=11.476-.04*i;
    block(c.b,line,x-.132,x+1.485,y+.049+.062*i,y+.094+.062*i,.334+i*.041,.603+i*.056,gray);
  }
  lane(c,front,[[4.102,1.148],[5.178,1.17],[6.772,4.546],[6.731,6.77],[5.468,6.706],[5.233,4.587]]);
}
function porch(c,f){
  const ring=rect(f,1.206,5.307,-.034,1.487);
  const [v,,,g]=solid(c,ring,Y(f),2.473,'#876b57','plaster',.273,'#5f5345');
  c.collision.insert([ring]);
  boards(c,v,.258,2.47,'#9b694c');
  const shade=paint('#51493d');
  // Под остеклением полка с досками, слева от рамы глухая дверь.
  plane(c.b,v,.181,2.457,.329,1.182,.052,shade);
  for(const h of [.413,.779,1.102])block(c.b,v,.137,2.541,h,h+.079,.036,.187,woodTint(h));
  block(c.b,v,1.985,2.326,.471,.807,.053,.171,paint('#386c5b'));
  for(let i=0;i<4;i++)block(c.b,v,.216+i*.064,1.738-i*.026,.392+.083*i,.454+.083*i,.036,.206,i%2?pine:oak);
  light(c,v,1.381,1.162,2.439,1.187,4,2,sage,.077,true);
  light(c,g,.799,1.163,1.309,1.188,2,2,sage,.067,true);
  entry(c,v,3.311,.393,1.212,1.941,'#84503a',.023,false);
  const p=(x,d)=>v.point(x,2.435-.283*d,d);
  slope(c,p(-.207,.355),p(v.length+.272,.355),p(-.207,-1.623),p(v.length+.272,-1.623),slate,.111,shade);
  for(const x of [0,v.length])c.b.face(p(x,0),p(x,-1.527),v.point(x,2.432,-1.527),oak);
}
const woodTint=h=>paint(h>.76?'#806856':'#78573e');
function northShed(c,f){
  const wing=rect(f,-4.722,.063,-7.423,-.183);
  const [v,,,side]=solid(c,wing,Y(f),2.243,'#796154','plaster',.163,'#6d5d52');
  c.collision.insert([wing]);
  boards(c,v,.163,2.236,'#79645a',.033,.222);
  boards(c,side,.208,2.229,'#736154',.023,.188);
  lean(c,v,7.246,2.245,1.157,'#736962','#765e50','#4c443a',.177,true);
  const m=3.201;
  block(c.b,v,m-.689,m+.692,1.655,2.352,.027,.104,blue);
  plane(c.b,v,m-.619,m+.614,1.711,2.298,.117,shadow);
  for(const dx of [-.358,.373])plane(c.b,v,m+dx-.026,m+dx+.026,1.72,2.3,.139,sage);
  plane(c.b,v,m-.616,m+.614,1.988,2.047,.145,white);
  block(c.b,v,m-.723,m+.722,2.323,2.417,.042,.215,blue);
  const alcove=rect(f,-5.821,-4.71,-5.673,-2.944);
  const [t]=solid(c,alcove,Y(f),1.671,'#756157','plaster',.078,'#5f5146');
  c.collision.insert([alcove]);
  boards(c,t,.116,1.665,'#6f5e57');
  lean(c,t,2.734,1.68,.478,'#726054',gray,dark,.206,true);
}
function aerial(c,f){
  const u=3.856,d=-.238;
  beam(c.b,f.point(u,5.326,d),f.point(u,6.319,d),.033,.035,metal);
  beam(c.b,f.point(u,6.255,.668),f.point(u,6.255,-1.319),.028,.031,metal);
  for(let i=0;i<9;i++){
    const t=.616-.227*i,l=.443-i*.018;
    beam(c.b,f.point(u-l,6.262,t),f.point(u+l,6.262,t),.022,.024,metal);
  }
}
export function shakhty(c,r,f){
  const [north,front,south,back]=solid(c,r,Y(f),3.147,pine,'plaster',.429,'#806d5b');
  gable(c,north,11.393,3.142,2.573,'#90877c','#796457','#564f48',.384,.137);
  for(const v of [north,front,south,back]){
    boards(c,v,.412,1.077,'#a48c73',.024,.154);
    boards(c,v,1.083,3.147,pine,.036,.217,true);
    block(c.b,v,.026,v.length-.025,1.03,1.101,.02,.078,oak);
  }
  trimLight(c,front,6.413,1.148,.976,1.407);
  trimLight(c,front,9.495,1.157,1.184,1.389);
  for(const x of [1.657,4.833])trimLight(c,south,x,1.151,1.131,1.416);
  for(const x of [3.228,7.918])light(c,back,x,1.232,1.241,1.378,2,3,sage,.043,true);
  block(c.b,north,3.56,4.39,3.961,4.941,.026,.096,dark);
  plane(c.b,north,3.611,4.339,4.037,4.887,.113,oak);
  aerial(c,north);
  block(c.b,front,5.764,6.161,4.459,5.897,-3.708,-3.279,paint('#a6573e'));
  block(c.b,front,5.717,6.213,5.889,5.991,-3.749,-3.232,metal);
  porch(c,f);
  northShed(c,f);
  timberEnclosure(c,f);
}
export function zhukovsky(c,r,f){
  // С улицы нижний участок закрыт склоном. Диагональ дома и светлый
  // боковой скат читаются на спутнике, раскладка проёмов приблизительна.
  const h=Y(f)-.398;
  const house=rect(f,-.043,5.197,-9.319,0),side=rect(f,5.169,7.749,-9.337,0);
  const faces=solid(c,house,h,3.064,'#907454','plaster',.386,'#716459');
  const [v,left,,right]=faces;
  gable(c,v,9.32,3.073,2.077,'#817e76','#7b6453','#4e4b43',.289,.243);
  for(const a of faces)boards(c,a,.391,3.059,'#877058',.021,.181,true);
  const [shed,flank]=solid(c,side,h,2.815,'#977b5b','plaster',.277,'#756d61');
  lean(c,shed,9.342,2.821,-.577,'#c0c1b9','#795b47','#a7a6a1',.203);
  boards(c,shed,.278,2.813,'#967451');
  boards(c,flank,.278,2.812,'#866c51');
  for(const x of [1.229,3.652])trimLight(c,v,x,1.037,1.026,1.417,2,'#b7b89f');
  for(const x of [2.24,6.31])light(c,right,x,1.038,1.182,1.432,2,2,white,.031,true);
  for(const x of [2.952,6.46])light(c,flank,x,1.366,1.531,.946,3,5,white,.03,true);
  light(c,faces[2],2.62,1.187,1.124,1.379,2,4,white,.023);
  block(c.b,v,2.312,2.95,3.224,3.939,.001,.074,dark);
  vent(c,v,1.718,-6.366,4.056,5.817,'#6d5847',.128);
  entry(c,shed,1.293,.678,.977,1.955,'#6b5242',.026,false);
  const front=segment(f,[-6.17,6.713],[12.215,11.374]);
  fence(c,front,0,12.819,1.183,'#877868','picket');
  fence(c,front,14.152,front.length,1.191,'#756c60','picket');
  gate(c,front,12.891,14.087,1.21,'#796651');
  box(c,front,12.491,land(c,front,12.491)+.885,'#83634e');
  lane(c,f,[[5.884,.167],[7.072,.167],[7.506,12.251],[6.127,12.145]],'#927e61');
  const dividing=segment(f,[12.215,11.374],[12.12,-9.386]);
  fence(c,dividing,0,dividing.length,1.279,'#807660','pale');
}
