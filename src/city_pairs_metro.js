// Метростроевская, 126 и 128. Панорамы 2013 года помогают различить
// проёмы, а на двух ракурсах 2025 года видны новые красные крыши.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,glass,metal,trim,light,entry,solid,drain} from './newtown_forms.js';
import {Y,rect,segment,along,land,lane,boards,vent,gable,lean,hood,fence,gate,box,nameplate,white,dark} from './city_pairs_forms.js';

const red=paint('#963c39'),redEdge=paint('#6c342c'),blue=paint('#487c93'),whitewash=paint('#e6e0cb');
const salmon=paint('#ae6f5a'),wood=paint('#886347'),pine=paint('#805e48'),slate=paint('#706860');
function paleTrim(c,f,u,w=.893){
  const y=.957,h=1.386,l=u-w*.5,r=u+w*.5;
  block(c.b,f,l-.087,r+.089,y-.075,y+h+.112,.024,.084,blue);
  light(c,f,u,y,w,h,2,5,whitewash,.061,true);
  block(c.b,f,l-.123,r+.133,y-.131,y-.041,.036,.234,blue);
  block(c.b,f,l-.126,r+.124,y+h+.027,y+h+.141,.064,.173,blue);
  block(c.b,f,l-.068,r+.068,y+h+.139,y+h+.187,.084,.162,whitewash);
  c.detail(n=>{
    for(let i=0;i<7;i++){
      const x=l+(i+.5)*w/7;
      plane(n,f,x-.016,x+.016,y+h+.082,y+h+.129,.181,trim);
    }
  });
}
function upright(c,f,x){
  block(c.b,f,x-.164,x+.164,.183,2.984,-.047,.098,blue);
  plane(c.b,f,x-.119,x+.119,.271,2.814,.11,paint('#c58d7a'));
  for(const h of [.755,1.694,2.46]){
    const p=(t,s)=>f.point(x+t,h+s,.13);
    c.b.quad(p(0,-.25),p(.054,0),p(0,.25),p(-.054,0),blue);
    for(const y of [h-.383,h+.379])plane(c.b,f,x-.121,x+.121,y,y+.027,.125,blue);
  }
}
function timberGarage(c,f){
  const boxFront=segment(f,[-6.648,-14.12],[-6.648,-7.074]);
  const ring=rect(boxFront,0,boxFront.length,-6.72,0);
  const walls=solid(c,ring,Y(f),2.493,'#77563c','plaster',.193,'#755d48');
  gable(c,boxFront,6.692,2.493,1.267,'#904038','#7c5742','#5a3831',.213,.234);
  for(const v of walls)boards(c,v,.183,2.481,'#816047',.033,.176);
  for(const m of [1.868,5.156]){
    const v=along(boxFront,m-1.41,m+1.41,.088);
    block(c.b,v,-.052,v.length+.069,.039,2.188,-.041,.046,pine);
    boards(c,v,.091,2.118,'#927258',.064,.134);
    for(const x of [.02,1.385,v.length-.016])block(c.b,v,x-.038,x+.042,.036,2.179,.066,.117,dark);
    for(const h of [.359,1.782]){
      for(const x of [0,v.length-.27])block(c.b,v,x,x+.27,h,h+.046,.112,.157,metal);
    }
    block(c.b,v,1.452,1.584,.857,.957,.126,.186,metal);
  }
  hood(c,boxFront,-.106,boxFront.length+.112,2.514,.195,.495,slate,.016);
  const low=rect(f,-6.633,.09,-7.089,-4.201);
  const [v]=solid(c,low,Y(f),2.017,'#7a624c','plaster',.111,'#695b4c');
  boards(c,v,.111,2.009,'#735a46');
  lean(c,v,2.935,2.018,.628,'#775f4a',pine,dark,.238);
  entry(c,v,4.029,.129,1.058,1.789,'#644834',.018,false);
  const rear=rect(f,-6.645,.031,-15.797,-14.111);
  const [q]=solid(c,rear,Y(f),1.778,wood,'plaster',.099,'#866858');
  lean(c,q,1.722,1.784,.414,slate,wood,dark);
}
function yard(c,f){
  const v=segment(f,[-6.924,2.151],[14.759,3.455]);
  fence(c,v,0,v.length,1.389,'#81786b','pale',2.335);
  const s=segment(f,[-6.768,-4.052],[-6.924,2.151]);
  fence(c,s,0,2.167,1.451,'#807365','pale');
  fence(c,s,3.465,s.length,1.477,'#847669','pale');
  const leaf=segment(s,[3.465,0],[3.587,-1.159]);
  fence(c,leaf,0,leaf.length,1.414,'#846d59','pale');
  box(c,s,3.774,land(c,s,3.774)+1.084,'#788982');
  lane(c,f,[[-9.439,-1.228],[-9.475,-2.717],[-7.129,-2.67],[-5.968,-1.897],[-2.817,-2.156],
    [-2.935,-4.137],[-1.853,-4.155],[-1.657,-1.392],[-5.181,-.991],[-6.658,-.857]],'#97866b');
  lane(c,f,[[-6.594,-14.199],[-8.931,-14.268],[-9.584,-7.136],[-6.656,-7.031]],'#aa9983');
  const lean=segment(f,[-6.255,-3.709],[-4.486,-3.699]);
  const h=land(c,lean,.81);
  for(let i=0;i<7;i++){
    const d=.136+.035*i;
    beam(c.b,lean.point(.26+i*.183,h,d+.246),lean.point(.174+i*.19,h+1.591-.041*i,d-.29),.134,.061,tone(pine,.874+.104*(i%3)));
  }
}
export function metro126(c,r,f){
  const cabin=rect(f,.016,6.421,-9.841,0);
  const [front,west,,east]=solid(c,cabin,Y(f),3.009,salmon,'plaster',.288,'#745744');
  for(const v of [front,west,east]){
    boards(c,v,.287,3.006,salmon,.022,.146);
    block(c.b,v,.028,v.length-.029,.944,1.018,.014,.068,blue);
    for(const x of [.112,v.length-.109])block(c.b,v,x-.072,x+.074,.273,3.023,-.07,.076,blue);
  }
  gable(c,front,9.864,3.012,2.504,red,'#a56b50',redEdge,.316,.189);
  hood(c,front,.108,front.length-.089,3.118,.157,.477,'#af6351');
  for(const x of [.155,front.length-.151])upright(c,front,x);
  for(const x of [1.987,4.411])paleTrim(c,front,x,.887);
  for(const x of [6.46,8.502])paleTrim(c,east,x,1.006);
  const m=front.length*.5;
  block(c.b,front,m-.176,m+.176,4.046,4.348,.014,.084,whitewash);
  plane(c.b,front,m-.131,m+.131,4.093,4.301,.09,glass[3]);
  nameplate(c,front,.365,2.639,.159,'126',.405);
  vent(c,f,2.243,-6.34,4.171,5.834,dark,.089);
  const rear=rect(f,.027,6.583,-15.682,-9.829);
  const side=solid(c,rear,Y(f),2.443,'#74533d','plaster',.146,'#674e3e');
  for(const a of [side[1],side[2]])boards(c,a,.152,2.442,'#735340',.023,.19);
  gable(c,side[0],5.879,2.448,1.413,'#9b4b40',pine,redEdge,.227);
  light(c,side[2],4.511,1.126,1.207,.799,3,2,white,.029);
  timberGarage(c,f);
  yard(c,f);
}
const graphite=paint('#46565b'),rust=paint('#954338');
function newSkin(c,f,upper){
  // В 2025 с юга видна полоса ещё не закрытой обшивкой древесины.
  boards(c,f,.371,upper-.641,'#495865',.024,.217,true);
  boards(c,f,upper-.632,upper,'#976e47',.022,.18);
  for(const u of [.031,f.length-.036])block(c.b,f,u-.049,u+.053,.326,upper,.021,.12,graphite);
  for(const h of [.324,upper-.671])block(c.b,f,-.029,f.length+.024,h,h+.065,.019,.106,graphite);
}
function yard128(c,f){
  // Штакетник вдоль проезда с двумя входами. Дальняя половина улицы
  // остаётся в городской линии оград, примыкание привязано к её узлам.
  const v=segment(f,[-5.35,3.023],[8.604,3.522]);
  fence(c,v,0,2.026,1.492,'#82715d','pale');
  gate(c,v,2.081,5.608,1.771,'#575d5d',true);
  fence(c,v,5.667,7.46,1.512,'#816e5d','pale');
  gate(c,v,7.568,8.819,1.609,'#555c5c');
  fence(c,v,8.898,v.length,1.522,'#807866','pale');
  box(c,v,9.314,land(c,v,9.314)+.982,'#717a79');
  lane(c,f,[[-3.597,5.212],[.618,5.381],[.161,-6.987],[-2.827,-7.654],[-3.513,-1.77]],'#a2947d');
  lane(c,f,[[1.978,5.418],[3.278,5.536],[2.694,-.318],[1.491,-.236]],'#9c8d73');
  const rail=segment(f,[9.736,-14.68],[9.562,-19.753]);
  const h=land(c,rail,1.801);
  for(let i=0;i<=3;i++)block(c.b,rail,i*1.665,i*1.665+.045,h-.097,h+.879,-.023,.028,silverTint);
  beam(c.b,rail.point(0,h+.869),rail.point(5.045,h+.869),.047,.053,silverTint);
}
const silverTint=paint('#b8b4a4');
export function metro128(c,r,f){
  // В верхней части участка теперь высокий тёмный объём с красной
  // кровлей. Низкая пристройка под светлой кровлей остаётся со двора.
  const house=rect(f,.019,8.334,-14.442,-.782),H=5.324;
  const walls=solid(c,house,Y(f),H,graphite,'plaster',.361,'#8d7e71');
  c.collision.insert([house]);
  for(const v of walls)newSkin(c,v,H);
  const [front,south,rear,north]=walls;
  gable(c,front,13.683,H,3.293,rust,'#795036','#75382e',.331,.175);
  for(const x of [4.429,6.578])light(c,front,x,1.082,1.114,1.564,2,2,white,.036,true);
  light(c,front,4.315,3.561,1.879,1.126,3,3,white,.043);
  block(c.b,front,3.676,4.841,6.158,7.252,.026,.078,dark);
  plane(c.b,front,3.742,4.78,6.228,7.174,.088,glass[0]);
  plane(c.b,front,4.236,4.287,6.22,7.183,.096,trim);
  hood(c,front,.91,3.323,2.989,.319,1.04,'#914638');
  entry(c,front,2.105,.314,1.117,2.234,'#713f2f',.031,false);
  for(const x of [2.184,6.537])light(c,north,x,1.136,1.177,1.435,2,2,white,.053);
  for(const x of [1.437,3.739,9.329,11.44]){
    const base=x>9?4.11:1.202;
    if(x>9){
      block(c.b,south,x-.56,x+.558,base,base+.951,.026,.066,wood);
      plane(c.b,south,x-.477,x+.477,base+.07,base+.876,.081,glass[0]);
    }else light(c,south,x,base,1.072,1.452,2,4,white,.044);
  }
  vent(c,f,6.49,-11.465,6.681,8.328,'#915848',.126);
  drain(c,south,.249,.209,H,rust,.141);
  const wing=rect(f,-2.536,.047,-14.461,-7.968);
  const [a]=solid(c,wing,Y(f),3.066,'#526169','plaster',.284,'#7f6f62');
  c.collision.insert([wing]);
  lean(c,a,6.513,3.069,1.033,rust,wood,redEdge,.206);
  boards(c,a,.284,3.057,'#485861',.017,.197,true);
  entry(c,a,1.427,.213,.966,2.115,'#614638',.014,false);
  const ext=rect(f,-2.54,8.357,-20.211,-14.419);
  const sides=solid(c,ext,Y(f),2.341,'#927150','plaster',.256,'#715d4e');
  c.collision.insert([ext]);
  boards(c,sides[2],.262,2.327,'#826349',.019,.152);
  gable(c,sides[1],10.942,2.343,.835,'#a69f93',pine,'#645647',.164,.244);
  light(c,sides[1],3.733,.976,1.517,.711,3,1,white,.026);
  yard128(c,f);
}
