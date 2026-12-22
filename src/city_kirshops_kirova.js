import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,solid,frames,levels,flat,gable,surface,light,entry,metal,trim,zinc} from './newtown_forms.js';
import {ground,point,rect,ribs,apron,board,label,ac,lamp,bin,door,leaf,stair,guard,linen,graphite} from './city_kirshops_forms.js';

// Старая реклама в нише. Окраска неоднородная, нижний край выгорел.
function products(c,f){
  const u=8.319,w=2.553;
  block(c.b,f,u-w*.5,u+w*.5,.373,2.873,-.018,.032,paint('#ac9985'));
  board(c,f,u,1.62,.047,w,2.485,376,368,g=>{
    const bg=g.createLinearGradient(0,0,0,368);
    bg.addColorStop(0,'#e2b451');bg.addColorStop(.62,'#e6c499');bg.addColorStop(1,'#e6d4c1');
    g.fillStyle=bg;g.fillRect(0,0,376,368);
    g.fillStyle='#f8e5ca';g.fillRect(2,12,372,61);
    g.textAlign='center';
    g.fillStyle='#ba4933';g.font='bold 69px Arial';g.fillText('ПРОДУКТЫ',188,67,355);
    for(const [x,y,w,shade] of [[8,110,64,'#6d7657'],[51,93,69,'#91513f'],[109,126,69,'#657e69'],[323,180,56,'#b07f54']]){
      g.fillStyle=shade;
      g.fillRect(x,y,w,172);g.fillRect(x+w*.35,y-33,w*.3,42);
      g.fillStyle='#cfb69a';g.fillRect(x+1,y+45,w-2,61);
      g.fillStyle='#eee0bf7a';g.fillRect(x+5,y+3,8,156);
    }
    g.save();g.translate(263,170);g.rotate(-.3);
    g.fillStyle='#b65342';g.beginPath();g.moveTo(-62,-6);g.lineTo(63,-43);
    g.lineTo(54,-9);g.lineTo(-67,7);g.closePath();g.fill();g.restore();
    g.fillStyle='#a7604c';g.fillRect(1,293,374,75);
    g.fillStyle='#faf1df';g.font='bold 26px Arial';g.fillText('ВОЗЬМИ С СОБОЙ',94,326,170);
    g.fillStyle='#fbf4e289';g.beginPath();g.moveTo(0,253);g.lineTo(98,263);g.lineTo(102,202);
    g.lineTo(186,255);g.lineTo(262,227);g.lineTo(374,256);g.lineTo(376,368);g.lineTo(0,368);g.fill();
  });
}
export function chunzhinsky(c,r){
  const Y=levels(c.at,r).hi,f=wallFrame(r[3],r[0],Y);
  // Плита замыкает весь контур. Стена справа от витрины отодвинута вглубь.
  const cut=[r[0],r[1],r[2],point(f,0,-1.535),point(f,10.963,-1.535),point(f,10.963,0)];
  c.collision.insert([cut]);
  const sides=solid(c,cut,Y,2.978,'#f0ebdf','plaster',.109,'#a8a08e'),back=sides[3];
  const shell=frames(r,Y);
  flat(c,r,Y,3.396,'#88877e','#898175',.074);
  for(const v of shell){
    block(c.b,v,-.168,v.length+.166,2.939,3.443,-.083,.166,linen);
    ribs(c,v,-.149,v.length+.142,2.957,3.435,.18,'#f7f5ed',.178);
  }
  block(c.b,f,-.022,f.length+.016,2.909,3.407,-1.555,.048,linen);
  lamp(c,f,10.945,3.283,.199);
  c.detail(n=>{
    for(let u=0;u<f.length;u+=.193)block(n,f,u-.041,u+.034,3.46,3.498,-10.453,.183,metal);
    for(let u=2.48;u<f.length-.34;u+=2.67)plane(n,f,u-.014,u+.014,2.943,3.439,.194,zinc);
  });
  // Единая невысокая площадка вдоль ниши. Сход только в середине.
  const end=1.763;
  for(const [a,b,n] of [[0,4.313,1],[4.313,6.287,2],[6.287,10.96,1]])
    stair(c,back,a,b,.325,end,.326,n,.146,'#ab9a85','#826855');
  guard(c,back,6.224,.638,.336,2.018,.172,'#645046',.908);
  door(c,back,4.72,.327,1.131,2.126,'#eae7d8',0,false,false,trim);
  // Старая открытая створка у двери сохранила розовую окраску.
  plane(c.b,back,2.933,4.097,.93,2.468,.025,paint('#e3a999'));
  door(c,back,10.224,.329,.784,2.049,'#eae5d6',0,false,false,trim);
  light(c,back,1.89,.908,1.301,1.529,1,0,linen);
  leaf(c,back,.623,.884,1.181,1.58);
  light(c,f,13.48,.921,1.177,1.596,2,3,linen);
  leaf(c,f,12.245,.891,1.146,1.628);
  label(c,back,6.136,2.239,.067,'РЕЖИМ РАБОТЫ',.405,.42,'#633f40');
  bin(c,back,6.503,.558,.332,'#3e816b');
  products(c,back);
  ac(c,sides[2],6.717,2.51);
  apron(c,f,[[-3.749,1.637],[-1.002,-.494],[.031,-3.065],[.1,-1.23],[10.94,-1.169],[11.447,.427],[13.321,1.619]],'#a89985');
}
function bluePlate(c,f){
  block(c.b,f,3.88,6.44,3.634,4.203,.173,.283,paint('#274692'));
  board(c,f,5.16,3.918,.302,2.544,.553,644,150,g=>{
    g.fillStyle='#23458d';g.fillRect(0,0,644,150);
    g.fillStyle='#f2e8cf';g.font='bold 42px Arial';g.fillText('м а г а з и н',265,43,300);
    for(const a of [117,576]){
      g.fillStyle='#f3e9d2';g.fillRect(a+11,26,5,17);
      g.beginPath();g.arc(a+14,16,13,0,Math.PI*2);g.fill();
    }
    g.font='900 74px Georgia';g.fillText('ЕРЕВЕНЬКА',115,105,513);
    g.font='900 147px Georgia';g.fillText('Д',3,117,115);
    g.fillStyle='#bf493a';g.font='bold 31px Arial';g.strokeStyle='#ebd7ba';g.lineWidth=4;
    g.strokeText('ПРОДУКТЫ',316,140,305);g.fillText('ПРОДУКТЫ',316,140,305);
  });
}
function brickPorch(c,f,Y){
  const a=3.728,b=6.75,run=2.168,u=5.243,w=1.282;
  const r=rect(f,a,b,-.018,run),walls=frames(r,Y),v=walls[0];
  // Открытый тамбур. В нём есть пол, боковые стенки, внутренний проём и
  // распахнутая наружу створка. Коллизия оставляет проход шириной 1,28 м.
  for(const [x,t] of [[a,a+.144],[b-.144,b]]){
    block(c.b,f,x,t,.17,2.688,-.029,run,paint('#c2b49e'));
    c.collision.insert([rect(f,x,t,0,run)]);
  }
  const color=paint('#b07058');
  for(const s of [walls[1],walls[3]])surface(c.brick,s,0,s.length,.186,2.701,.01,color,2.792,2.457);
  for(const [x,t,lo] of [[a,u-w/2,.179],[u+w/2,b,.179],[u-w/2,u+w/2,2.346]]){
    block(c.b,f,x,t,lo,2.71,run-.153,run,color);
    surface(c.brick,f,x,t,lo,2.702,run+.013,color,2.792,2.457);
    if(lo<1)c.collision.insert([rect(f,x,t,run-.153,run)]);
  }
  block(c.b,f,a,b,2.635,2.708,-.052,run+.013,paint('#c6b8a5'));
  gable(c,r,Y,2.7,.691,'#e6e2d6',linen,1,0,.146);
  lamp(c,v,v.length*.5,2.815);
  for(const x of [u-w/2,u+w/2])block(c.b,f,x-.058,x+.058,.196,2.39,run-.183,run+.049,zinc);
  block(c.b,f,u-w/2,u+w/2,2.324,2.41,run-.165,run+.05,zinc);
  door(c,f,u,.222,1.16,2.077,'#5d524a',.024,true);
  stair(c,f,a,b,.206,run+.209,.303,1,.18,'#938779','#b1a28d');
  const open=wallFrame(point(f,u-w/2,run+.043),point(f,u-w/2-1.151,run+.539),Y);
  block(c.b,open,0,open.length,.218,2.321,-.02,.027,paint('#828078'));
  for(const d of [-.034,.036])plane(c.b,open,.072,open.length-.084,.31,2.239,d,paint('#ada699'));
  block(c.b,open,open.length-.172,open.length-.126,1.084,1.372,-.119,.113,metal);
  c.collision.insert([rect(open,0,open.length,-.031,.031)]);
  label(c,v,2.486,1.713,.05,'РЕЖИМ РАБОТЫ',.468,.369,'#314f91');
  c.detail(n=>{
    for(let x=.184;x<v.length-.125;x+=.177){
      const y=3.364-.438*Math.abs(x-v.length*.5);
      if(y>2.734)plane(n,v,x-.014,x,2.725,y,.024,paint('#bfbdb7'));
    }
    for(let x=.151;x<run+.15;x+=.147)
      for(const left of [a-.142,b+.142])beam(n,f.point(left,2.663,x),f.point(u,3.406,x),.021,.026,trim);
  });
}
export function derevenka(c,r){
  const Y=levels(c.at,r).mean;
  const walls=solid(c,r,Y,3.86,'#eae8e0','plaster',.225,'#887966'),f=walls[1];
  flat(c,r,Y,4.167,'#a9b0b0',zinc,.083);
  for(const side of walls){
    ribs(c,side,0,side.length,.212,3.524,.019,'#e7e6e1',.135);
    block(c.b,side,-.227,side.length+.226,3.49,4.327,-.025,.228,paint('#e6e2db'));
    ribs(c,side,-.211,side.length+.214,3.462,4.325,.244,'#ede9de',.127,true);
    block(c.b,side,-.04,.066,.209,3.55,-.041,.05,linen);
  }
  bluePlate(c,f);
  brickPorch(c,f,Y);
  leaf(c,f,7.921,1.294,1.488,1.349,.082);
  light(c,f,2.139,1.302,1.477,1.323,2,4,linen,.014);
  leaf(c,f,3.393,1.292,.948,1.358);
  // Цветные вкладыши видны за стеклом в правой витрине.
  board(c,f,2.137,1.962,.103,1.23,1.067,186,160,g=>{
    g.fillStyle='#7b4935';g.beginPath();g.moveTo(33,10);g.lineTo(52,10);g.lineTo(54,43);
    g.lineTo(68,68);g.lineTo(69,153);g.lineTo(15,153);g.lineTo(16,69);g.lineTo(31,46);g.fill();
    g.fillStyle='#bb9464';g.fillRect(17,85,51,36);
    g.fillStyle='#b2ad65';g.fillRect(111,114,62,16);g.fillRect(111,15,62,12);
  });
  entry(c,walls[0],1.958,.244,1.127,2.038,'#a2a29a',.024,false);
  light(c,walls[0],4.549,1.997,1.04,.63,2,3,trim,.017);
  light(c,walls[2],4.381,2.015,1.251,.625,2,0,trim,.017);
  ac(c,walls[2],1.813,2.998);
  apron(c,f,[[-2.461,5.161],[-1.438,-5.951],[.059,-6.021],[.063,-.058],[7.503,-.064],[7.842,2.218],[9.153,5.124]],'#a99981');
}

