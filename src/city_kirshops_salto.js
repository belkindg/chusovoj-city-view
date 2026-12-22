// На двух панорамах 2025 года одинаковая вывеска «Сальто».
// Сами здания разные — высокий экран на Кирова и выцветшая обшивка
// низкого кирпичного здания на углу Кольцова и Метростроевской.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,levels,solid,gable,flat,light,entry,trim,metal,shadow} from './newtown_forms.js';
import {point,rect,ground,apron,ribs,board,label,ac,lamp,bin,door,stair,shutter,linen,graphite} from './city_kirshops_forms.js';

function salto(c,f,u,y,d,w,h){
  board(c,f,u,y,d,w,h,680,280,g=>{
    const blue='#3179b4',orange='#e67443';
    g.fillStyle=blue;
    g.shadowColor='#0a2346';g.shadowOffsetX=-4;g.shadowOffsetY=5;g.shadowBlur=2;
    g.beginPath();g.moveTo(178,258);
    g.bezierCurveTo(93,286,14,223,14,139);
    g.bezierCurveTo(14,-19,242,-31,273,97);
    g.bezierCurveTo(283,134,230,148,224,103);
    g.bezierCurveTo(207,4,36,13,31,141);
    g.bezierCurveTo(28,211,91,274,178,258);g.fill();
    g.fillStyle=orange;
    g.beginPath();g.arc(152,201,52,0,Math.PI*2);g.fill();
    g.font='900 48px Arial';g.fillText('М А Г А З И Н',291,130,322);
    g.fillStyle=blue;
    g.font='900 147px Arial Black, Arial, sans-serif';
    g.fillText('САЛЬТО',219,251,409);
    g.font='bold 31px Arial';g.fillStyle='#ffe1bc';g.fillText('®',633,164);
    g.shadowColor='transparent';
    g.strokeStyle='#ffe0ba';g.lineCap='round';g.lineWidth=9;
    g.beginPath();g.arc(152,201,41,Math.PI,1.75*Math.PI);g.stroke();
    g.lineWidth=2.6;g.beginPath();g.arc(152,201,41,Math.PI*1.68,Math.PI*2.47);g.stroke();
  });
}
function blueScreen(c,f){
  const a=-.45,b=f.length+.45,width=b-a,tin=paint('#254587'),rim=paint('#d7d9cf');
  const roof=u=>6.09+.29*Math.sin(Math.PI*(u-a)/width);
  const p=(u,d)=>f.point(u,roof(u),d);
  for(let j=0;j<12;j++){
    const x=a+width*j/12,y=a+width*(j+1)/12;
    for(const d of [-.056,.83])c.b.quad(f.point(x,3.176,d),f.point(y,3.176,d),p(y,d),p(x,d),tin);
    c.b.quad(p(x,-.056),p(y,-.056),p(y,.83),p(x,.83),tone(tin,.66));
    beam(c.b,p(x,.843),p(y,.843),.046,.048,rim);
  }
  for(const x of [a,b]){
    c.b.quad(f.point(x,3.176,-.056),f.point(x,3.176,.83),p(x,.83),p(x,-.056),tin);
    beam(c.b,p(x,.83),p(x,-.056),.05,.05,rim);
    for(const d of [-.056,.83])beam(c.b,f.point(x,3.174,d),p(x,d),.049,.05,rim);
  }
  block(c.b,f,a,b,3.125,3.182,-.063,.851,rim);
  c.detail(n=>{
    const edge=tone(tin,.65);
    for(let u=a+.082;u<b-.04;u+=.112)
      plane(n,f,u-.021,u,3.174,roof(u)-.016,.842,edge);
  });
  salto(c,f,f.length*.51,4.67,.89,5.37,2.37);
}
function entranceRail(c,f,a,b,d,tail){
  const col=paint('#477eaf');
  for(const u of [a,b])block(c.b,f,u-.045,u+.045,-.073,.978,d-.044,d+.044,col);
  for(const y of [.424,.933])block(c.b,f,a,b,y-.044,y+.044,d-.045,d+.045,col);
  block(c.b,f,tail-.045,tail+.045,-.123,.98,-.596,-.505,col);
  block(c.b,f,tail-.044,tail+.044,.888,.977,-.558,d+.044,col);
  c.collision.insert([rect(f,a-.04,b+.04,d-.052,d+.052)]);
}
export function kirova139(c,r){
  const Y=levels(c.at,r).hi,sun=paint('#edbd27'),blue=paint('#27538a');
  const [f,left,rear,right]=solid(c,r,Y,3.64,sun,'plaster',.106,'#8d8474');
  gable(c,r,Y,3.64,1.67,'#295caa','#295590',1,0,.29);
  for(const v of [left,right,rear,f]){
    plane(c.b,v,0,v.length,.093,3.623,.009,sun);
    ribs(c,v,0,v.length,.12,3.613,.019,sun,.141);
    block(c.b,v,-.013,.066,.1,3.58,-.038,.049,trim);
  }
  blueScreen(c,f);
  const mid=f.length*.507;
  door(c,f,mid,.121,1.94,2.127,'#3c5b92',0,false,true);
  stair(c,f,mid-1.14,mid+1.14,.121,.62,.33,1,.12,'#847f77','#8c8782');
  lamp(c,f,mid,2.79);
  c.detail(n=>{
    for(const x of [mid-.483,mid+.483])for(const y of [.33,1.32]){
      plane(n,f,x-.367,x+.367,y,y+.693,.104,blue);
      plane(n,f,x-.33,x+.33,y+.038,y+.652,.114,paint('#466594'));
    }
    plane(n,f,mid+.281,mid+.536,1.394,1.513,.128,linen);
  });
  block(c.b,f,8.09,9.56,.766,1.402,-.012,.069,trim);
  plane(c.b,f,8.15,9.504,.814,1.36,.09,blue);
  block(c.b,f,8.083,9.576,.747,.803,.02,.211,metal);
  label(c,f,1.02,2.798,.068,'КИРОВА  139',1.06,.253,'#254c72','#fff1b1');
  entranceRail(c,f,-.238,3.372,.586,-.238);
  entranceRail(c,f,7.782,11.364,.586,11.364);
  // Узкие горизонтальные окна выше уровня глаз, погрузка в глубине двора.
  for(const [j,u] of [1.91,4.04,6.23,8.44,10.66,12.92].entries()){
    light(c,left,u,2.307,1.404,.609,1,j,trim,.017);
    if(j<5)light(c,right,right.length-u,2.297,1.337,.616,1,j+1,trim,.017);
  }
  entry(c,left,16.776,.163,1.21,2.03,'#9da8a7',.011,false);
  ac(c,right,right.length-.689,3.105,.071);
  for(const side of [left,right])block(c.b,side,-.135,side.length+.147,3.513,3.613,-.04,.226,blue);
  apron(c,f,[[-2.52,5.795],[-2.437,-.295],[11.27,-.295],[11.27,-18.98],[15.79,-18.98],[15.79,5.682]],'#a59d8f');
  apron(c,f,[[-.632,5.733],[-.404,-.172],[11.653,-.172],[11.811,5.707]],'#9e988e',.083);
  c.detail(n=>{
    for(const u of [.65,2.54,4.44,6.34,8.237,10.153]){
      const p=d=>f.point(u,ground(c,f,u,d)+.088,d);
      beam(n,p(.224),p(5.72),.013,.009,paint('#80796f'));
    }
  });
}
function wire(c,f,a,b,Y){
  const v=wallFrame(point(f,...a),point(f,...b),Y),count=Math.ceil(v.length/2.31);
  for(let i=0;i<=count;i++){
    const u=v.length*i/count;
    block(c.b,v,u-.041,u+.041,ground(c,v,u)-.08,1.63,-.038,.038,graphite);
  }
  for(const y of [.268,1.36])block(c.b,v,0,v.length,y,y+.029,-.031,.031,metal);
  c.detail(n=>{
    for(let u=.11;u<v.length;u+=.172)
      beam(n,v.point(u,.147),v.point(u,1.571),.018,.019,graphite);
  });
  c.collision.insert([rect(v,0,v.length,-.045,.045)]);
}
function gate(c,f,a,b,Y){
  const v=wallFrame(point(f,...a),point(f,...b),Y);
  block(c.b,v,0,v.length,.096,1.409,-.048,.048,paint('#407ca6'));
  ribs(c,v,0,v.length,.12,1.385,.059,'#407ca6',.143);
  for(const u of [0,v.length])block(c.b,v,u-.048,u+.048,-.058,1.53,-.057,.058,paint('#245f88'));
  c.collision.insert([rect(v,0,v.length,-.059,.059)]);
}
export function metrostroevskaya84(c,r){
  const Y=levels(c.at,r).hi,blue=paint('#63a4c2');
  const sides=solid(c,r,Y,3.366,'#e4bc2d','brick',.212,'#27586a');
  const f=sides[2];
  flat(c,r,Y,3.67,'#6c6f6c',blue,.091);
  for(const side of sides){
    block(c.b,side,-.268,side.length+.27,3.04,4.029,-.034,.262,blue);
    ribs(c,side,-.268,side.length+.27,3.065,4.02,.278,blue,.108,true);
    for(const y of [3.055,3.371,3.687,3.988])
      block(c.b,side,-.28,side.length+.28,y,y+.037,.235,.31,paint('#367292'));
    c.detail(n=>{
      // Группы потёртостей в окраске верхних досок.
      for(let j=0;j<39;j++){
        const x=(j*.439+Math.sin(j*12)*.32)%side.length,y=3.159+.103*((j*5)%8);
        plane(n,side,x-.039,x+.124,y-.058,y-.012,.287,paint(j%3?'#637f88':'#83766a'));
        plane(n,side,x+.041,x+.247,y-.005,y+.027,.29,paint('#507788'));
      }
    });
  }
  salto(c,f,5.512,3.892,.381,4.208,1.785);
  for(const u of [1.868,8.786]){
    light(c,f,u,1.04,1.081,1.584,1,3,linen,0,true);
    block(c.b,f,u-.626,u+.626,2.565,2.733,-.018,.122,linen);
  }
  shutter(c,f,5.113,1.072,1.007,1.558);
  door(c,f,6.855,.319,1.321,2.12,'#eae7db',0,false,true);
  stair(c,f,2.875,9.914,.319,1.094,.35,2,.142,'#4b5352','#b4b98d');
  plane(c.b,f,2.874,9.916,.247,.302,1.112,paint('#d5bd47'));
  ac(c,f,3.745,2.62);
  label(c,f,10.171,2.739,.073,'МЕТРОСТРОЕВСКАЯ 84',1.255,.219,'#674e29','#f9d684');
  label(c,f,5.945,2.063,.06,'САЛЬТО',.476,.304,'#e4e1d5','#3969a2');
  bin(c,f,4.061,.651,.326);
  for(let i=0;i<4;i++){
    const u=1.174+i*.46;
    for(const d of [.347,.895])block(c.b,f,u-.023,u+.023,.047,.483,d-.024,d+.023,blue);
    block(c.b,f,u-.026,u+.026,.451,.495,.331,.907,blue);
  }
  block(c.b,f,1.111,2.618,.08,.122,.874,.92,blue);
  entry(c,sides[0],8.234,.254,1.422,2.134,'#7797a3',0,false);
  apron(c,f,[[-3.96,13.14],[-3.592,-5.914],[.04,-5.914],[.04,-.057],[12.185,-.057],
    [12.445,1.528],[14.666,2.467],[14.738,7.916],[12.002,8.514],[11.78,11.815],[1.595,11.89],[.982,13.22]],'#827f79');
  wire(c,f,[11.824,-11.164],[11.85,.657],Y);
  wire(c,f,[11.85,.657],[11.041,.186],Y);
  wire(c,f,[11.982,8.45],[11.778,11.909],Y);
  wire(c,f,[11.778,11.909],[1.67,11.93],Y);
  gate(c,f,[11.85,.657],[9.562,1.14],Y);
  gate(c,f,[11.982,8.45],[10.705,10.114],Y);
}

