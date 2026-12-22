import { block, plane } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { paint, tone, metal, trim, shadow } from './newtown_forms.js';
import { wreath } from './skalny_center_finish.js';
import { resident } from './peak_life_models.js';
import { news, badge, box, slab, stop, heading, ivory, oak, iron } from './peak_center_detail.js';

// План зала оценён по ширине высокого крыла. Проём из фойе и расстояние
// между креслами оставлены свободными до передней кромки эстрады.
const parquet='#b8885b',wall='#ead7ac',cherry='#9c2a28',gold=paint('#f4be60');
function room(c,l,r,b,f,y,ceiling) {
  slab(c,l,r,b,f,y,parquet);
  slab(c,l,r,b,f,ceiling,'#f8eacb');
  const floor=c.frame(r,b,l,b);
  c.collision.flight?.(floor,0,r-l,f-b,.25,y,.14,1);
  for(let u=l+.219;u<r-.018;u+=.222) {
    slab(c,u,u+.008,b,f,y+.006,'#865937');
    const k=Math.floor((u-l)/.221);
    for(let v=b+.79+.79*(k%4);v<f-.02;v+=3.17)slab(c,u-.217,u,v,v+.007,y+.007,'#815e3e');
  }
}
function shade(c,u,v,ceiling,hang,r) {
  const [x,z]=c.p(u,v),y=c.Y+ceiling-hang,b=c.b;
  shell(b,x,z,y,y+hang+.025,.038,.021,iron,6);
  shell(b,x,z,y-.06,y+.086,r,.072,paint('#ae7740'),12);
  shell(b,x,z,y-r*.84,y-.06,r*.73,r*.98,ivory,12);
  shell(b,x,z,y-r*1.21,y-r*.84,.045,r*.73,trim,12);
  disc(b,x,z,y-.056,r,trim,12);
}
function stage(c) {
  const b=c.b,p=c.xyz;
  box(c,24.03,36.17,4.25,10.14,-.023,.804,'#744932');
  box(c,24.03,36.17,4.25,10.21,.774,.857,'#c2986d');
  stop(c,24,36.2,4.25,10.2);
  for(let i=0;i<22;i++){
    const l=24.28+i*.529;
    box(c,l,l+.485,10.146,10.174,.24,.643,'#99663c');
  }
  for(const l of [24.42,34.59]){
    for(let j=0;j<3;j++)box(c,l,l+1.18,10.18,10.48+j*.278,.07,.67-j*.184,j%2?'#bd9169':'#ac794e');
    stop(c,l,l+1.18,10.16,11.08);
  }
  // За кулисами остаётся глубина для прохода. Задник с силуэтом
  // уральских сопок — театральная декорация, а не герб или портрет.
  const curtain=c.frame(35.66,6.11,24.54,6.11),a=curtain.point;
  block(b,curtain,-.1,11.23,.86,5.48,-.133,.02,paint('#e2b275'));
  const disk=(u,y,r,col,d)=>wreath(c,curtain,u,y,d,r,29,col);
  disk(5.56,3.55,1.239,'#ed9b37',.037);
  disk(5.56,3.55,1.088,'#ffe29b',.043);
  for(let i=0;i<25;i++){
    const t=Math.PI*2*i/25;
    const pt=(a0,r)=>a(5.56+Math.cos(a0)*r,3.55+Math.sin(a0)*r,.053);
    b.face(pt(t-.059,1.29),pt(t+.066,1.29),pt(t,1.7),gold);
  }
  const layer=(col,d,fn)=>{
    for(let i=0;i<25;i++){
      const u=i*.445,v=u+.445;
      b.quad(a(u,.841,d),a(v,.841,d),a(v,fn(v),d),a(u,fn(u),d),paint(col));
    }
  };
  layer('#a66d4d',.075,u=>2.676+.35*Math.cos(u*.92)+.46*Math.sin(u*1.487));
  layer('#536567',.113,u=>2.1+.55*Math.sin(2.324+u*1.094));
  for(let i=0;i<27;i++){
    const u=.21+.39*i,h=1.944+.67*Math.sin(i*.42+2.44)+.454*Math.sin(3*i);
    for(let k=0;k<3;k++){
      const w=.26-.049*k;
      b.face(a(u-w,h+.156*k-.148,.124),a(u+w,h+.156*k-.148,.124),
        a(u,h+.156*k+.48,.124),paint('#304744'));
    }
  }
  layer('#977540',.141,u=>1.46+.202*Math.cos(u*1.08));
  layer('#668d97',.157,u=>1.16+.129*Math.cos(u*.74+.57));
  // Складки боковых полотен, золотой подхват и фестоны портала.
  for(const sign of [-1,1]){
    for(let j=0;j<14;j++){
      const point=(i,y)=>{
        const q=1+.33*Math.cos((y-.84)*1.36);
        return p(30.1+sign*(5.954-i*q*.126),9.58+.147*Math.cos(2.52*i),y);
      };
      for(const [low,high] of [[.867,2.27],[2.27,2.45],[2.45,3.535],[3.535,4.72],[4.72,5.723]])
        b.quad(point(j,low),point(j+1,low),point(j+1,high),point(j,high),
          low===2.27?gold:tone(cherry,.8+.397*Math.cos(j*2.47)));
    }
    for(const v of [6.8,7.94,8.88])box(c,sign<0?24.07:34.95,sign<0?25.26:36.16,v,v+.094,.837,5.64,'#682931');
  }
  for(let i=0;i<48;i++){
    const point=(k,h=0)=>p(24.1+.25*k,9.832+.064*Math.cos(k*1.15),4.696+.323*Math.cos(Math.PI*k/8)+h);
    const top=k=>p(24.1+.25*k,9.832+.064*Math.cos(k*1.15),5.795);
    b.quad(point(i),point(i+1),top(i+1),top(i),tone('#b5372e',.78+.291*Math.sin(i*1.18)));
    b.quad(point(i),point(i+1),point(i+1,-.072),point(i,-.072),gold);
  }
  for(const u of [25,25.43,34.74,35.15]){
    beam(b,p(u,10.18,.899),p(u,10.18,5.72),.196,.2,gold);
    box(c,u-.179,u+.17,10.04,10.38,.842,1.12,oak);
  }
  for(let i=0;i<10;i++){
    const u=26.61+.77*i;
    box(c,u-.156,u+.156,9.914,10.058,.856,.973,'#44403a');
    box(c,u-.118,u+.118,9.906,9.954,.962,1.016,'#d9b370');
  }
  // Стойка для нот и микрофон по разные стороны авансцены.
  beam(b,p(32.12,8.58,.846),p(32.12,8.58,1.941),.046,.046,iron);
  beam(b,p(27.81,8.92,.846),p(27.81,8.92,2.288),.027,.027,metal);
  beam(b,p(27.81,8.92,2.298),p(27.81,8.686,2.395),.084,.073,iron);
  b.quad(p(31.849,8.46,1.815),p(32.39,8.46,1.815),p(32.39,8.69,2.196),p(31.849,8.69,2.196),iron);
  for(const [u,v]of [[32.12,8.58],[27.81,8.92]]){
    const [x,z]=c.p(u,v);
    shell(b,x,z,c.Y+.851,c.Y+.938,.176,.055,iron,10);
  }
}

function seating(c) {
  const b=c.b,p=c.xyz;
  // Восемь рядов по четырнадцать кресел. Подлокотники общие для пары.
  for(const [a,r]of [[25.2,29.156],[31.04,34.996]]) {
    stop(c,a-.04,r+.04,11.88,20.156);
    for(let j=0;j<8;j++){
      const v=12.23+j*1.067;
      for(const y of [.414,.78])beam(b,p(a,v+.224,y),p(r,v+.224,y),.062,.056,iron);
      for(let k=0;k<=7;k++){
        const u=a+.565*k;
        beam(b,p(u,v+.126,.112),p(u,v+.252,1.006),.047,.05,iron);
        beam(b,p(u,v-.21,.764),p(u,v+.23,.764),.056,.061,oak);
        if(k===7)continue;
        const wood=tone('#a75631',.935+.127*Math.cos(j+k));
        const l=u+.037,r0=u+.528;
        b.quad(p(l,v-.197,.549),p(l,v+.184,.55),p(r0,v+.184,.55),p(r0,v-.197,.549),wood);
        b.quad(p(l,v+.178,.633),p(r0,v+.178,.633),p(r0,v+.259,1.021),p(l,v+.259,1.021),wood);
        beam(b,p(l,v+.259,1.014),p(r0,v+.259,1.014),.052,.046,tone(wood,.65));
      }
    }
  }
  for(const [u,v,seed] of [[27.752,14.365,4],[28.322,14.365,15],[32.452,17.565,11]])
    resident(b,p(u,v,.11),heading(c,180),'sit',seed);
}
function interior(c) {
  const b=c.b;
  room(c,23.998,36.1,4.275,24.447,.113,5.776);
  room(c,17.183,23.998,20.369,24.558,.113,3.58);
  room(c,22.847,28.727,24.447,26.554,.115,2.875);
  for(const f of [c.frame(24.168,10.32,24.168,21.66),c.frame(36.056,21.66,36.056,10.32)]) {
    for(const [y,h,col]of [[.103,.254,oak],[.257,1.22,'#986446'],[1.22,1.333,'#75462b'],[1.333,5.77,wall]])
      plane(b,f,0,f.length,y,h,0,paint(col));
    for(let j=0;j<5;j++) {
      const x=.79+j*2.452;
      block(b,f,x-.13,x+.13,1.333,5.77,-.056,.105,ivory);
      for(const a of [1.35,5.27,5.48])block(b,f,x-.179,x+.179,a,a+.133,-.027,.163,ivory);
      block(b,f,x-.145,x+.145,2.53,2.916,.153,.266,trim);
      block(b,f,x-.176,x+.176,2.46,2.53,.126,.282,oak);
    }
  }
  for(const v of [11.07,14.54,18.163,21.72]){
    box(c,24.16,36.07,v-.123,v+.123,5.483,5.784,'#d1bb8d');
    for(const u of [27.46,32.74])shade(c,u,v,5.555,.658,.32);
  }
  for(const l of [24.06,31.25]){
    const r=l<26?28.96:36.14;
    box(c,l,r,21.523,21.729,.075,5.78,wall);
    box(c,l,r,21.503,21.756,.123,1.22,'#94674b');
    stop(c,l,r,21.524,21.728);
    for(const v of [21.479,21.79])box(c,l,r,v-.046,v+.046,1.198,1.32,oak);
    const u=l<26?r:l;
    box(c,u-.115,u+.115,21.431,21.855,.137,2.733,oak);
    const f=c.frame(r,21.753,l,21.753);
    badge(c,f,(r-l)/2,2.04,.094,l<26?'В ЗАЛ  →':'←  В ЗАЛ',1.414,.357,'#3c6059');

  }
  const doors=c.frame(24.057,21.471,36.17,21.471);
  badge(c,doors,6.045,3.017,.104,'ВЫХОД',1.78,.411,'#734134','#fff6cc');
  for(const u of [2.517,9.619]) {
    block(b,doors,u-1.375,u+1.375,3.744,4.397,.044,.148,oak);
    for(let j=0;j<3;j++){
      const x=u+(j-1)*.897;
      block(b,doors,x-.393,x+.393,3.816,4.328,.144,.184,iron);
      plane(b,doors,x-.342,x+.342,3.876,4.265,.201,paint('#26343b'));
    }
    for(let j=0;j<2;j++)block(b,doors,u-.47+j*.897,u-.421+j*.897,3.798,4.371,.182,.193,ivory);
  }
  const foyer=c.frame(28.85,26.441,28.85,24.67);
  news(c,foyer,.896,.966,.286,1.267,1.362,'КРУЖКИ',1);
  const left=c.frame(17.31,20.535,17.31,24.468);
  news(c,left,2.488,.917,.154,1.725,1.421,'РЕПЕРТУАР');
  box(c,28.937,31.281,21.522,21.727,2.58,5.784,wall);
  box(c,28.84,31.34,21.446,21.872,2.54,2.771,oak);
  const f=c.frame(23.85,20.5,17.17,20.5);
  box(c,17.13,23.998,20.257,20.5,.01,3.659,'#e9d2a8');
  box(c,17.13,23.998,20.464,20.523,.016,1.171,oak);
  plane(b,f,.85,2.86,1.178,2.452,.034,shadow);
  block(b,f,.676,3.026,1.086,1.21,.036,.389,oak);
  for(const x of [.822,1.336,2.378,2.89])block(b,f,x-.034,x+.034,1.209,2.477,.028,.1,ivory);
  block(b,f,.755,2.937,1.844,1.908,.029,.103,ivory);
  badge(c,f,1.85,2.805,.112,'КАССА',1.584,.427);
  badge(c,f,4.82,2.433,.111,'ГАРДЕРОБ',1.648,.318,'#526860');
  block(b,f,3.66,6.51,1.953,2.052,.036,.148,oak);
  for(let j=0;j<9;j++)block(b,f,3.77+j*.316,3.8+j*.316,1.922,2.099,.131,.201,iron);
  box(c,17.43,20.357,21.386,21.94,.118,1.108,'#986648');
  box(c,17.39,20.402,21.33,22.004,1.105,1.193,'#d4a469');
  stop(c,17.39,20.402,21.33,22.004);
  shade(c,21.733,22.946,3.591,.455,.242);
  shade(c,26.04,25.42,2.89,.16,.158);
  shade(c,29.933,23.07,5.777,1.822,.299);
  resident(b,c.xyz(21.965,21.756,.116),heading(c,179),'woman',17);
}
export function auditorium(c) {
  interior(c);
  stage(c);
  seating(c);
}
