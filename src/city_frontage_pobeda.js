// Победы, 24А. На двух июльских видах видны восточная и южная стены
// гаража, между ним и домом проходит узкая дорожка к деревянным сеням.
import {block,plane} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint,light,entry,zinc} from './newtown_forms.js';
import {along,segment,land,lane,gable,slope,fence,nameplate,boards,vent,white,dark} from './city_pairs_forms.js';
import {building,shift,poles,mesh,heap,lumber,splitGate,reveal,casement} from './city_frontage_yard.js';

const oak=paint('#91623f'),blue=paint('#346690'),apple=paint('#c8bca6'),pale=paint('#eee8d8');
function garage(c,f){
  const t=shift(f,land(c,f,12.043,4.717));
  const walls=building(c,t,9.783,14.207,-3.661,4.733,2.754,pale,'brick',.074,'#887758');
  const [v,side]=walls,w=v.length;
  const p=(x,d)=>v.point(x,2.81-.021*d,d);
  slope(c,p(-.243,.382),p(w+.261,.382),p(-.243,-side.length-.251),p(w+.261,-side.length-.251),'#7c776d',.136,'#a87b43');
  for(const x of [0,w]){
    c.b.quad(v.point(x,2.734,0),v.point(x,2.734,-side.length),p(x,-side.length),p(x,0),pale);
    beam(c.b,p(x,-side.length-.212),p(x,.413),.131,.167,paint('#b68a4f'));
  }
  block(c.b,v,-.207,w+.249,2.596,2.767,.09,.37,paint('#bd9452'));
  splitGate(c,v,.575,3.687,.039,2.118,'#b39652',.111);
  block(c.b,v,.031,4.107,2.159,2.267,.056,.224,apple);
  for(const h of [.778,1.693])plane(c.b,v,.597,3.677,h,h+.013,.12,paint('#6c5737'));
  const apron=paint('#a8977b');
  lane(c,t,[[10.013,4.748],[13.889,4.758],[13.521,8.61],[13.278,13.736],
    [9.643,13.703],[9.377,10.893],[9.735,6.673]],apron);
  // Снизу у дороги виден торец продольной трубы под въездом.
  const a=segment(t,[13.691,11.768],[13.691,12.491]);
  const h=land(c,a,.354);
  const pt=(ang,d,R)=>a.point(.353+R*Math.cos(ang),h+.044+R*Math.sin(ang),d);
  for(let j=0;j<12;j++){
    const l=j*Math.PI/12,r=l+Math.PI/12;
    c.b.quad(pt(l,.086,.343),pt(r,.086,.343),pt(r,-3.693,.343),pt(l,-3.693,.343),paint('#9b6951'));
    c.b.face(pt(l,.09,.307),pt(r,.09,.307),pt(0,.09,0),dark);
  }
  const behind=building(c,t,9.787,14.078,-9.698,-3.644,2.382,'#907257');
  gable(c,behind[0],6.054,2.386,.74,'#8e5042',oak,dark,.171,.208);
  boards(c,behind[1],.256,2.381,'#927258');
}
function ladder(c,v){
  const x=6.695,foot=land(c,v,x-.833,1.669)-.028;
  const p=(u,t)=>v.point(x+u-.833*(1-t),foot+(4.07-foot)*t,1.489*(1-t)+.18);
  const iron=paint('#87867e');
  for(const u of [-.306,.306])beam(c.b,p(u,0),p(u,1),.041,.046,iron);
  for(let j=1;j<=12;j++)beam(c.b,p(-.306,j/13),p(.306,j/13),.022,.031,iron);
}
function entrance(c,v){
  const w=v.length;
  block(c.b,v,9.39,w,.134,3.28,.013,.045,oak);
  c.detail(n=>{
    for(let j=0;j<22;j++){
      const h=.137+j*.143;
      plane(n,v,9.388,w,h,h+.132,.061,paint(j>13?(j%3?'#c9ac83':'#b5875b'):(j%3?'#956445':'#85512d')));
    }
  });
  entry(c,v,10.346,.407,1.126,1.981,'#614435',.086,false);
  block(c.b,v,10.157,10.564,.816,1.589,.236,.258,paint('#745340'));
  plane(c.b,v,9.986,10.749,1.712,2.184,.267,dark);
  nameplate(c,v,12.563,2.371,.133,'Победы 24А',1.132);
  for(let x=8.288;x<w-.07;x+=.975){
    const a=v.point(x,3.106,.058),b=v.point(x,3.615,1.184);
    beam(c.b,a,b,.093,.106,paint('#85765e'));
    if(x>w-1.74)beam(c.b,v.point(x,2.858,.07),b,.064,.089,oak);
  }
  ladder(c,v);
}
function yard(c,f){
  // Центральная опора стоит между калиткой и маленьким окном.
  poles(c,f,[[-9.009,4.688,8.77],[6.639,4.106,8.576],[21.217,4.284,8.951]],5,
    [[1,4.658,-5.12,6.174,2],[1,9.604,-1.471,3.345]]);
  const front=segment(f,[-6.517,5.124],[9.78,5.896]);
  mesh(c,front,0,11.657,1.325,'#805b43');
  mesh(c,front,12.976,front.length,1.165,'#6e4b36');
  const leaf=segment(front,[11.643,0],[11.454,.986]);
  mesh(c,leaf,0,leaf.length,1.379,'#925d3e');
  const path=[[5.847,-1.03],[7.001,-1.023],[6.823,1.264],[6.188,3.307],[6.322,5.618],
    [6.769,8.732],[7.181,13.721],[5.612,13.768],[5.311,8.79],[5.151,5.401],[5.099,2.928],[5.827,.99]];
  lane(c,f,path,'#a59883');
  c.detail(n=>{
    for(let i=0;i<10;i++){
      const d=5.831-i*.418,x=5.721+.19*Math.sin(i*.51),y=land(c,f,x,d);
      block(n,f,x-.547,x+.516,y-.072,y+.088,d-.17,d+.171,paint(i%3?'#aca392':'#c6bcaa'));
    }
  });
  const right=segment(f,[-6.517,5.124],[-7.617,-10.19]);
  fence(c,right,0,right.length,1.403,'#887560','pale');
  const floral=along(f,6.814,9.371,5.47);
  const low=land(c,floral,1.357);
  block(c.b,floral,.463,1.641,low-.083,low+.742,-1.322,-.416,pale);
  block(c.b,floral,.369,1.734,low+.72,low+.786,-1.428,-.321,apple);
  plane(c.b,floral,.867,1.223,low+.069,low+.53,-.4,dark);
  lumber(c,f,1.287,6.151,3.214,.44,'#98846c');
  for(let i=0;i<4;i++){
    const d=6.383+.273*i;
    const a=f.point(-1.834,land(c,f,-1.834,d)+.064,d),b=f.point(2.671,land(c,f,2.671,d)+.369,d);
    beam(c.b,a,b,.236,.071,i%2?apple:zinc);
  }
  const stone=['#b7a490','#bcaf9e','#d2c6b4','#b3a391'].map(paint);
  heap(c,f,13.976,6.162,1.203,.989,.512,stone);
  heap(c,f,10.212,6.033,.58,.93,.351,stone);
  c.detail(n=>{
    for(let j=0;j<26;j++){
      const u=13.908+1.364*Math.cos(j*4.29),d=6.272+.674*Math.sin(j*3.017);
      const [x,y,z]=f.point(u,land(c,f,u,d),d);
      shell(n,x,z,y-.04,y+.093+.109*Math.sin(j)**2,.192,.084,stone[j%4],5);
    }
  });
}
export function pobeda24(c,r,f){
  const [v,side,rear,right]=building(c,f,-3.835,9.773,-11.798,-1.489,3.231,pale,'plaster',.238,'#91826e');
  gable(c,v,10.317,3.226,3.307,'#923e4e',apple,'#773844',.313,.176);
  // Доски светлого фронтона и щит на месте чердачного проёма.
  block(c.b,v,.007,v.length-.018,3.164,3.261,.012,.133,paint('#8f7556'));
  block(c.b,v,5.396,7.086,4.002,5.411,.041,.102,paint('#a49d8a'));
  block(c.b,v,5.332,7.13,5.419,5.468,.028,.143,dark);
  for(const x of [5.926,6.221])beam(c.b,v.point(x,4.001,.115),v.point(6.098,4.329,.126),.024,.032,dark);
  casement(c,v,2.224,.989,.861,1.381,white,blue);
  reveal(c,v,4.099,.936,1.911,1.446,3,3,pale);
  block(c.b,v,2.777,5.371,2.414,2.502,.043,.432,paint('#908267'));
  casement(c,v,7.961,1.228,.774,1.089,pale,blue);
  for(const q of [rear,right])for(const u of [2.473,6.328])light(c,q,u,1.114,1.451,1.454,2,4,white,.021);
  light(c,side,3.133,1.021,1.127,1.314,2,2,white,.021);
  vent(c,v,8.794,-4.931,4.853,6.199,'#d8d9c9',.129);
  entrance(c,v);
  garage(c,f);
  yard(c,f);
}
