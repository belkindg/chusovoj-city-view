// Компоновка скипового подъёма. Для «Скальной-2» описан ствол диаметром
// 5 м. Размеры копра, стальных укосин и машины подобраны по технике
// Кизеловского бассейна, положение ствола оценено по знаку на карте ГГЦ.
import { beam, disc, pipe, railing, shell, truss } from './plant.js';
import { stairFlight, verticalLadder } from './plant_bf.js';
import { wallText } from './plant_halls.js';
import { hopperBin } from './plant_shops.js';
import { cladding } from './plant_finish.js';
import { P, block, steel, ox, iron, pale, zinc, green, concrete, glass, brick,
  soot, ochre, black, color } from './ne_mine_layout.js';

const safety = color('#bca153'), dark = color('#423833'), red = color('#9f3428');
const wall = color('#bfb6a2'), light = color('#d4d0b9'), roof = color('#646660');
const bronze = color('#98734d'), blue = color('#355155'), grey = color('#989486');

function slab(batch,l,t,r,d,b,h,fill) {
  beam(batch,P(l,(t+d)/2,(h+b)/2),P(r,(t+d)/2,(h+b)/2),d-t,h-b,fill);
}
function face(batch,f,l,r,lo,hi,fill,kind='silicate',offset=0) {
  batch.quad(f(l,lo,offset),f(r,lo,offset),f(r,hi,offset),f(l,hi,offset),
    fill,cladding(kind,l,r,lo,hi));
}
function windowPane(batch,close,f,s,y,w,h,cols,rows,paint=glass) {
  const l=s-w/2,r=s+w/2;
  face(batch,f,l,r,y,y+h,paint,'glass',.045);
  for (let i=0;i<=cols;i++) {
    const u=l+i*w/cols, b=i===0||i===cols;
    beam(b?batch:close,f(u,y,.087),f(u,y+h,.087),b?.104:.05,b?.104:.063,light);
  }
  for(let i=0;i<=rows;i++) {
    const t=y+i*h/rows, b=i===0||i===rows;
    beam(b?batch:close,f(l,t,.085),f(r,t,.085),b?.106:.052,b?.117:.053,light);
  }
  beam(batch,f(l-.14,y-.095,.095),f(r+.14,y-.095,.095),.235,.116,grey);
}
function sign(batch,f,s,y,message,size,paint) {
  wallText(batch,(ds,h)=>f(s+ds,y+h,.165),message,size,paint);
}
function wrap(batch,f,l,r,b,h,kind,paint,trim) {
  face(batch,f,l,r,b,h,paint,kind);
  if(trim) beam(batch,f(l,h,.088),f(r,h,.088),.19,.18,trim);
}

// Точка касания каната с ободом и барабаном. Первый канат сходит сверху,
// второй снизу. От шкива обе ветви уходят вертикально в устье.
const wheelU=128, wheelY=22.5, rim=2.06;
const drumU=99, drumY=2.38, drumR=1.53;
function rope(v,spin) {
  const du=wheelU-drumU, dy=wheelY-drumY, d=Math.hypot(du,dy);
  const k=(spin*drumR-rim)/d, n=Math.sqrt(1-k*k);
  const x=(k*du-n*dy)/d, y=(k*dy+n*du)/d;
  const start=[drumU+x*spin*drumR,drumY+y*spin*drumR];
  const top=[wheelU+x*rim,wheelY+y*rim];
  return {v,start,top,entry:start[1]+(104-start[0])*(top[1]-start[1])/(top[0]-start[0])};
}

function windingRoom(batch,close,collision,ropes) {
  const south=(s,y,d)=>P(-s,29+d,y), north=(s,y,d)=>P(s,13-d,y);
  const east=(s,y,d)=>P(104+d,s,y), west=(s,y,d)=>P(86-d,-s,y);
  slab(batch,85.87,12.92,104.12,29.08,-.28,.11,concrete);
  const eave=8.93, ridge=10.66;
  for (const [f,l,r] of [[south,-104,-100.7],[south,-91.3,-86],[north,86,104],[west,-29,-13]]) {
    wrap(batch,f,l,r,.02,eave,'silicate',wall,pale);
    face(batch,f,l,r,.025,.73,grey,'concrete',.023);
  }
  // Два узких проёма в стене для сходящих с барабанов канатов.
  let edge=13;
  for(const {v,entry} of ropes) {
    const l=v-.46, r=v+.46;
    face(batch,east,edge,l,.06,eave,wall);
    face(batch,east,l,r,.06,entry-.51,wall);
    face(batch,east,l,r,entry+.51,eave,wall);
    for(const s of [l,r]) beam(batch,east(s,entry-.54,.03),east(s,entry+.54,.03),.087,.096,iron);
    for(const h of [entry-.52,entry+.52]) beam(batch,east(l,h,.03),east(r,h,.03),.096,.09,iron);
    edge=r;
  }
  face(batch,east,edge,29,.06,eave,wall);
  for(const f of [east,west]) {
    const s=f===east ? 21 : -21;
    batch.face(f(s-8,eave,0),f(s+8,eave,0),f(s,ridge,0),wall);
    beam(batch,f(s-8,eave,.08),f(s+8,eave,.08),.18,.21,pale);
  }
  for(const s of [15.75,26.35]) windowPane(batch,close,east,s,1.97,3.12,4.62,4,6);
  for(const s of [-26.4,-21,-15.6]) windowPane(batch,close,west,s,1.97,3.28,4.62,4,6);
  for(const s of [88.3,92.9,97.4,101.8]) windowPane(batch,close,north,s,1.85,2.88,4.76,4,6);
  for(const s of [-102.4,-88.45]) windowPane(batch,close,south,s,1.74,1.73,3.44,2,5);
  wrap(batch,south,-100.7,-91.3,5.35,eave,'silicate',wall,pale);
  windowPane(batch,close,south,-96,5.91,8.27,1.75,10,2);
  for(const s of [91.25,100.75]) {
    beam(batch,P(s,29,.03),P(s,29,5.4),.24,.24,steel);
    const d=s<96?-1:1;
    const door=(u,y)=>P(s+d*u*.32,29+u,y);
    batch.quad(door(0,.2),door(4.25,.2),door(4.25,5.27),door(0,5.27),green,
      cladding('sheet',0,4.25,.2,5.27));
    for(const h of [.26,2.8,5.2]) beam(close,door(0,h),door(4.25,h),.11,.14,steel);
    for(const k of [0,1]) beam(close,door(0,.27+k*2.47),door(4.25,2.76+k*2.4),.09,.088,steel);
    beam(batch,door(4.25,.19),door(4.25,5.29),.107,.12,steel);
    collision.insert([block(Math.min(s,s+d*1.36)-.08,29,Math.max(s,s+d*1.36)+.08,33.25)]);
  }
  slab(batch,90.94,28.7,101.08,30.11,5.21,5.44,roof);
  for(const side of [1,-1]) {
    const v=21+side*8.43;
    batch.quad(P(85.6,v,eave),P(104.4,v,eave),P(104.4,21,ridge),P(85.6,21,ridge),
      roof,cladding('roof',0,18.8,0,8.6));
    beam(batch,P(85.56,v,eave-.02),P(104.44,v,eave-.02),.18,.21,zinc);
    for(let s=86;s<=104;s+=2) beam(close,P(s,v,eave+.04),P(s,21,ridge+.04),.056,.057,zinc);
    for(const s of [86.16,91.16,100.84,103.82]) {
      beam(batch,P(s,21+side*7.8,.09),P(s,21+side*7.8,eave),.28,.28,concrete);
      beam(batch,P(s,21+side*7.8,8.52),P(s,21,10.3),.15,.17,steel);
    }
  }
  beam(batch,P(85.4,21,ridge+.05),P(104.6,21,ridge+.05),.22,.15,zinc);
  sign(batch,north,95,7.22,'ПОДЪЕМ',.11,red);
  for(const r of [[86,13,104,13.26],[86,13,86.27,29],[103.71,13,104,29],
    [86,28.74,91.25,29],[100.75,28.74,104,29]]) collision.insert([block(...r)]);

  // Общий вал, два барабана с витками каната, опоры, редуктор и привод.
  slab(batch,96.64,14.18,101.35,24.75,.10,.63,concrete);
  pipe(batch,[P(drumU,15.15,drumY),P(drumU,24.58,drumY)],.16,iron,12,true);
  for(const {v} of ropes) {
    const at=(off,r,h=drumY)=>P(drumU+r,v+off,h);
    pipe(batch,[at(-.94,0),at(.94,0)],1.49,iron,22,true);
    for(const t of [-.94,.94]) {
      pipe(batch,[at(t-.032,0),at(t+.032,0)],1.69,green,28,true);
      for(let i=0;i<10;i++) {
        const a=Math.PI*.2*i;
        beam(close,at(t*1.045,0),at(t*1.045,Math.cos(a)*1.6,drumY+Math.sin(a)*1.6),.062,.095,zinc);
      }
    }
    for(let t=-.84;t<.93;t+=.19) pipe(close,[at(t-.044,0),at(t+.044,0)],1.509,soot,18);
    for(const dx of [-1,1]) {
      // Колодки прижимаются к обечайке со стороны реборды, не на канавке каната.
      const offset=v+.61;
      beam(batch,P(99+1.9*dx,offset,.59),P(99+1.74*dx,offset,3.15),.17,.17,steel);
      beam(close,P(99+1.74*dx,offset,1.83),P(99+1.68*dx,offset,2.83),.5,.16,ox);
    }
  }
  for(const v of [18.3,23.7]) {
    slab(batch,98.29,v-.2,99.71,v+.2,.6,2.05,steel);
    slab(batch,98.56,v-.28,99.44,v+.28,2.05,2.75,green);
    pipe(batch,[P(drumU,v-.42,drumY),P(drumU,v+.42,drumY)],.28,bronze,12,true);
  }
  slab(batch,97.55,16.53,100.45,17.87,.63,2.98,green);
  pipe(batch,[P(99,14.42,2.38),P(99,16.42,2.38)],.89,blue,16,true);
  for(let v=14.62;v<16.34;v+=.17) pipe(close,[P(99,v,2.38),P(99,v+.038,2.38)],.943,steel,16);
  railing(batch,[P(96.61,17.52,.57),P(96.61,24.78,.57),P(101.35,24.78,.57)],safety);
  slab(batch,92.25,19.97,93.04,22.69,.11,1.11,green);
  slab(batch,92.64,19.95,93.03,22.71,1.1,1.63,grey);
  for(let i=0;i<4;i++) {
    const v=20.32+i*.64;
    pipe(close,[P(92.56,v,1.38),P(92.67,v,1.38)],.18,black,12,true);
    pipe(close,[P(92.55,v,1.38),P(92.57,v,1.38)],.15,pale,12,true);
    beam(close,P(92.54,v,1.38),P(92.54,v+(i%2?.06:-.085),1.49),.028,.028,iron);
    beam(close,P(92.38,v,1.08),P(92.26,v,1.24),.032,.04,red);
  }
  for(const r of [[96.58,14.07,101.4,24.84],[92.21,19.94,93.62,22.72],[87.36,13.23,91.08,14.19]]) collision.insert([block(...r)]);
}


function windingInterior(batch,close) {
  const skirt=color('#6e9387'), stripe=color('#486357'), shade=color('#d3d7bb');
  const lightGlass=color('#96aba9'), glow=color('#fff4d4');
  const inside=[
    [(s,y,d)=>P(s,13+d,y),86,104],
    [(s,y,d)=>P(104-d,s,y),13,29],
    [(s,y,d)=>P(86+d,s,y),13,29],
    [(s,y,d)=>P(s,29-d,y),86,91.3],
    [(s,y,d)=>P(s,29-d,y),100.7,104],
  ];
  for(const [f,l,r] of inside) {
    face(batch,f,l,r,.105,1.64,skirt,'plaster',.024);
    face(batch,f,l,r,.11,.26,stripe,'plaster',.045);
    beam(close,f(l,1.64,.066),f(r,1.64,.066),.065,.095,stripe);
    beam(close,f(l,7.17,.078),f(r,7.17,.078),.078,.064,grey);
    beam(close,f(l,7.32,.078),f(r,7.32,.078),.078,.064,grey);
  }
  // Та же сетка переплётов со стороны зала, с нижней окраской стен.
  for(const s of [15.75,26.35]) windowPane(batch,close,inside[1][0],s,1.97,3.12,4.62,4,6,lightGlass);
  for(const s of [26.4,21,15.6]) windowPane(batch,close,inside[2][0],s,1.97,3.28,4.62,4,6,lightGlass);
  for(const s of [88.3,92.9,97.4,101.8]) windowPane(batch,close,inside[0][0],s,1.85,2.88,4.76,4,6,lightGlass);
  for(const s of [102.4,88.45]) windowPane(batch,close,inside[3][0],s,1.74,1.73,3.44,2,5,lightGlass);
  windowPane(batch,close,inside[3][0],96,5.91,8.27,1.75,10,2,lightGlass);
  // Светильники и таль на балке над открытой площадкой рядом с приводом.
  for(const u of [87.5,94.82,102.2]) for(const v of [15.8,25.9]) {
    const [x,y,z]=P(u,v,6.8);
    beam(close,P(u,v,9.48),P(u,v,6.97),.053,.056,steel);
    shell(batch,x,z,y-.21,y+.18,.44,.118,green,12);
    pipe(close,[P(u,v,6.94),P(u,v,7.21)],.129,black,8,true);
    disc(close,x,z,y-.207,.424,glow,12);
    shell(batch,x,z,y-.31,y-.14,.157,.226,glow,9);
  }
  for(const u of [91.2,100.8]) {
    beam(batch,P(u,13.24,8.1),P(u,28.75,8.1),.24,.34,iron);
    for(const v of [14,28]) beam(close,P(u,v,8.1),P(u,21,10.05),.112,.135,steel);
  }
  for(const v of [19.24,20.15]) beam(batch,P(91.07,v,7.69),P(101.04,v,7.69),.19,.48,ochre);
  slab(batch,94.41,18.94,95.44,20.42,7.17,7.56,green);
  for(const u of [94.77,95.08]) beam(close,P(u,19.66,7.3),P(u,19.66,5.15),.047,.038,black);
  pipe(close,[P(94.6,19.67,5.13),P(95.21,19.67,5.13)],.155,safety,10,true);
  pipe(close,[P(94.9,19.67,5.1),P(94.9,19.67,4.61),P(94.64,19.67,4.45),P(94.48,19.67,4.69)],.069,iron,7);

  for(const u of [87,90,93,96,99,102]) beam(close,P(u,13.1,.116),P(u,28.9,.116),.019,.011,grey);
  for(const v of [15,18,21,24,27]) beam(close,P(86.2,v,.116),P(103.9,v,.116),.019,.011,grey);
  for(const [u0,u1,v] of [[87.3,96.07,19.06],[87.3,96.07,23.55],[96.07,102.12,25.33]]) {
    beam(close,P(u0,v,.128),P(u1,v,.128),.076,.015,shade);
  }
  beam(close,P(96.05,16,.128),P(96.05,25.3,.128),.093,.013,shade);
  // Настенный щит, механический указатель глубины и сигнальная стойка.
  slab(batch,87.4,13.24,91.03,14.02,.11,2.43,green);
  for(let i=0;i<4;i++) {
    const u=87.89+i*.87;
    slab(close,u-.398,14.02,u+.4,14.071,.23,2.34,skirt);
    slab(close,u-.28,14.08,u+.28,14.11,1.55,2.17,stripe);
    for(const [h,r,c] of [[1.9,.182,black],[1.9,.146,pale],[1.12,.069,red],[.88,.069,green]]) {
      const v=(c===pale?14.19:14.13);
      pipe(close,[P(u,v,h),P(u,v+.04,h)],r,c,10,true);
    }
    beam(close,P(u,14.238,1.86),P(u+.064,14.238,1.97),.028,.026,black);
    for(let j=0;j<4;j++) beam(close,P(u-.24,14.104,.42+j*.062),P(u+.24,14.104,.42+j*.062),.03,.025,stripe);
    beam(close,P(u,13.49,2.37),P(u,13.49,2.69),.072,.079,steel);
  }
  slab(batch,93.32,20.29,93.62,21.37,.11,3.12,stripe);
  slab(close,93.24,20.37,93.32,21.29,.61,3.05,black);
  for(const v of [20.58,21.07]) {
    beam(close,P(93.21,v,.7),P(93.21,v,2.89),.064,.073,grey);
    for(let i=0;i<14;i++) beam(close,P(93.19,v-.135,.8+i*.15),P(93.19,v+.129,.8+i*.15),.038,.037,shade);
    const h=v<21 ? 2.65:.92;
    slab(close,93.13,v-.147,93.23,v+.147,h-.14,h+.14,red);
  }
  // Доступ к тормозам со стороны привода.
  for(let i=0;i<3;i++)
    slab(batch,95.84+.272*i,16.15,96.68,17.46,.1,.24+i*.148,zinc);
  for(const [a,b,c,d] of [[97.01,18.26,97.41,23.36],[100.66,18.34,101.01,23.45]]) {
    for(const u of [a,c]) beam(close,P(u,b,.67),P(u,d,.67),.072,.072,ox);
  }
  for(const v of [20.51,22.71]) {
    const p=(u,s,h)=>P(u,v+s,h);
    for(const u of [97.25,100.75]) {
      beam(close,p(u,-.17,3.07),p(u,.17,3.07),.28,.179,ox);
      beam(close,p(u,0,3.03),p(u,0,4.3),.071,.096,steel);
      pipe(close,[p(u,-.18,.86),p(u,.18,.86)],.12,steel,10,true);
    }
    beam(close,p(97.14,0,4.31),p(100.86,0,4.31),.099,.09,iron);
  }
}

function sheaves(batch,close,ropes) {
  pipe(batch,[P(wheelU,18.05,wheelY),P(wheelU,23.95,wheelY)],.159,zinc,12,true);
  for(const s of [18.49,21,23.51]) {
    slab(batch,127.18,s-.21,128.82,s+.21,20.03,20.57,concrete);
    for(const i of [-1,1]) beam(batch,P(128+i*.63,s,20.51),P(128,s,wheelY),.24,.28,steel);
    slab(batch,127.66,s-.17,128.34,s+.17,wheelY-.28,wheelY+.3,grey);
  }
  for(const {v,start,top} of ropes) {
    const point=(a,r,z=0)=>P(wheelU+r*Math.cos(a),v+z,wheelY+r*Math.sin(a));
    pipe(batch,[P(wheelU,v-.47,wheelY),P(wheelU,v+.47,wheelY)],.35,ox,14,true);
    for(let i=0;i<32;i++) {
      const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
      beam(batch,point(a,rim-.088),point(b,rim-.088),.345,.166,ox);
      for(const z of [-.151,.151]) beam(close,point(a,rim+.02,z),point(b,rim+.02,z),.051,.085,grey);
      if(i%2===0) {
        beam(batch,point(a,.28),point(a,rim-.13),.177,.107,steel);
        beam(close,point(a,.285),point(a+.18,rim-.12),.064,.056,ox);
      }
    }
    beam(batch,P(start[0],v,start[1]),P(top[0],v,top[1]),.064,.062,black);
    beam(batch,P(wheelU+rim,v,wheelY),P(wheelU+rim,v,v<21?15.73:7.5),.059,.061,black);
  }
}

function crown(batch,close) {
  for(const v of [18.1,23.9]) {
    for(const u of [125.72,131.89]) beam(batch,P(u,v,20.18),P(u,v,25.92),.175,.18,steel);
    beam(batch,P(125.45,v,25.95),P(132.1,v,25.95),.2,.26,ox);
    beam(batch,P(125.4,v,25.51),P(132.15,v,25.51),.2,.25,steel);
    for(let i=0;i<9;i++) {
      const u=125.51+.73*i;
      beam(close,P(u,v,i%2?25.94:25.5),P(u+.73,v,i%2?25.51:25.95),.093,.093,steel);
    }
  }
  for (const u of [125.72,131.89]) beam(batch,P(u,17.95,25.79),P(u,24.05,25.79),.18,.29,steel);
  slab(batch,125.2,17.74,132.31,24.26,26.02,26.16,roof);
  beam(batch,P(129.2,21,26.12),P(129.2,21,28.67),.13,.14,iron);
  for(const u of [125.75,131.95]) beam(close,P(u,23.81,26.06),P(u,23.81,28.13),.054,.054,steel);
  // На обложке местного сборника «Здесь мой причал» видна звезда на копре.
  const star=t=>P(129.2+Math.sin(t*Math.PI/5)*(t%2?.47:1.24),21,
    27.92+Math.cos(t*Math.PI/5)*(t%2?.47:1.24));
  for(let i=0;i<10;i++)for(const k of [-1,1])
    batch.face(P(129.2,21+k*.23,27.92),star(i),star(i+1),i%2?red:color('#bb4331'));
}

function shaft(batch,close,collision,ropes) {
  const north=(s,y,d)=>P(s,15-d,y), south=(s,y,d)=>P(-s,27+d,y);
  const west=(s,y,d)=>P(124-d,-s,y);
  slab(batch,123.97,14.95,136,27.05,-.27,1.08,ox);
  for(const [f,l,r] of [[north,124,136],[south,-136,-124],[west,-27,-15]]) {
    wrap(batch,f,l,r,1,8.86,'brick',brick,pale);
    beam(batch,f(l,1.1,.09),f(r,1.1,.09),.19,.14,concrete);
    for(const s of [l+2,l+6,l+10]) windowPane(batch,close,f,s,5.58,2.72,2.18,3,3);
  }
  for(const s of [125.65,134.5]) windowPane(batch,close,north,s,1.85,2.16,2.35,3,3);
  face(batch,north,128.15,131.83,.11,4.17,green,'sheet',.11);
  for(const s of [128.13,130,131.85]) beam(close,north(s,.11,.16),north(s,4.19,.16),.091,.098,zinc);
  slab(batch,127.52,13.37,132.45,15,4.23,4.42,zinc);
  sign(batch,south,-130,4,'СКАЛЬНАЯ',.146,pale);
  slab(batch,123.79,14.62,136,27.36,8.85,9.1,roof);
  collision.insert([block(124,15,136,27)]);
  // Портал и две наклонные опорные ноги с отдельными бетонными тумбами.
  for(const side of [-1,1]) {
    const v=21+side*4.79, stop=21+side*2.48;
    slab(batch,111.38,v-1.06,113.66,v+1.06,-.21,.89,concrete);
    truss(batch,P(112.5,v,.78),P(126.82,stop,20.11),.85,.79,steel,2.51,.163);
    collision.insert([block(111.36,v-1.07,113.66,v+1.07)]);
    for(const u of [126.02,132.14]) beam(batch,P(u,21+side*2.93,9),P(u,stop,20.1),.342,.345,steel);
  }
  const vAt=(y,i)=>21+i*(2.93-.45*(y-9)/11.1);
  const leg=(t,i)=>P(112.5+14.32*t,21+i*(4.79-2.31*t),.78+19.33*t);
  for(let i=0;i<4;i++) {
    const y=9+i*2.76;
    for(const side of [-1,1]) {
      const v=vAt(y,side), next=vAt(y+2.76,side);
      beam(batch,P(126.02,v,y),P(132.14,v,y),.168,.176,steel);
      beam(batch,P(126.02,v,y),P(132.14,next,y+2.76),.12,.12,steel);
      beam(batch,P(132.14,v,y),P(126.02,next,y+2.76),.12,.12,steel);
      beam(batch,leg(i/4,side),leg((i+1)/4,-side),.144,.14,steel);
    }
    beam(batch,leg(i/4,1),leg(i/4,-1),.176,.181,steel);
    for(const u of [126.02,132.14]) {
      beam(batch,P(u,vAt(y,-1),y),P(u,vAt(y,1),y),.155,.177,steel);
      beam(batch,P(u,vAt(y,i%2?1:-1),y),P(u,vAt(y+2.76,i%2?-1:1),y+2.76),.109,.112,steel);
    }
  }
  for(const v of [18.91,20.83,21.17,23.09]) {
    beam(batch,P(130.14,v,9.02),P(130.14,v,19.94),.097,.11,zinc);
  }
  // Скип между проводниками, скобы подвески и разгрузочный лоток.
  slab(batch,129.32,19.04,130.83,20.75,10.84,14.97,ox);
  for(const v of [19.09,20.7]) {
    beam(close,P(130.06,v,14.81),P(130.06,19.9,15.76),.092,.092,iron);
    for(const y of [11.02,12.86,14.75]) beam(close,P(129.26,v,y),P(130.89,v,y),.137,.12,steel);
  }
  beam(batch,P(130.76,19.87,12.57),P(136.38,19.87,10.43),1.85,.28,zinc);
  for(const v of [19,20.77]) beam(batch,P(130.8,v,12.79),P(136.24,v,10.72),.1,.65,steel);
  // Настил и лестницы оставляют открытый просвет для канатов.
  for(const v of [17.46,23.48]) slab(batch,125.1,v,132.48,v+1.07,19.91,20.17,grey);
  for(const u of [125.1,131.5]) slab(batch,u,18.52,u+.98,23.48,19.91,20.17,grey);
  railing(batch,[P(125.2,18.44,20.17),P(125.2,17.46,20.17),P(132.43,17.46,20.17),
    P(132.43,24.55,20.17),P(125.2,24.55,20.17),P(125.2,23.5,20.17)],zinc);
  verticalLadder(batch,close,P,131.63,24.76,9.06,20.25);
  verticalLadder(batch,close,P,125.43,27.28,.14,9.08);
  sheaves(batch,close,ropes);
  crown(batch,close);
}

// Закрытая наклонная галерея сортировки. Торец заходит в верхний ярус
// бункера. Нижний пояс фермы остаётся выше габарита полувагона.
function gallery(batch,close,collision) {
  const a=155.81,b=18.4,du=49.79,dv=-16.06,L=Math.hypot(du,dv);
  const f=(s,v,h)=>P(a+(du*s-dv*v)/L,b+(dv*s+du*v)/L,6.57+6.49*s/L+h);
  truss(batch,f(0,0,-.64),f(L,0,-.64),3.46,1.06,steel,3.8,.146);
  beam(batch,f(0,0,0),f(L,0,0),3.55,.24,iron);
  beam(batch,f(0,0,1.11),f(L,0,1.11),1.24,.23,soot);
  for(let i=0;i<13;i++) {
    const s=L*i/13, t=L*(i+1)/13;
    for(const d of [1,-1]) {
      const q=1.71*d;
      const panel=(low,hi,paint,kind)=>batch.quad(f(s,q,low),f(t,q,low),f(t,q,hi),f(s,q,hi),paint,
        cladding(kind,s,t,low,hi));
      panel(.04,1.09,i%3===2?grey:wall,'sheet');
      panel(2.08,2.56,grey,'sheet');
      if(i%5===3) panel(1.08,2.09,grey,'sheet');
      else if(i!==4 && i!==8) panel(1.08,2.09,i%3?glass:blue,'glass');
      beam(batch,f(s,q,.06),f(s,q,2.58),.111,.113,steel);
      for(const y of [1.08,2.09,2.57]) beam(close,f(s,q,y),f(t,q,y),.101,.09,steel);
      if(i%5!==3) {
        for(let j=1;j<4;j++) beam(close,f(s+(t-s)*j/4,q,1.09),f(s+(t-s)*j/4,q,2.1),.06,.073,zinc);
      }
      batch.quad(f(s,0,2.98),f(t,0,2.98),f(t,q*1.1,2.55),f(s,q*1.1,2.55),
        i%4?roof:ox,cladding('roof',s,t,0,1.93));
      beam(close,f(s,0,2.99),f(s,q*1.1,2.59),.068,.072,grey);
    }
  }
  for(const s of [L*3/13,L*7/13,L*11/13]) {
    const base=-6.57-6.49*s/L, h=base*.48;
    for(const side of [-1,1]) {
      const v=side*1.56;
      beam(batch,f(s,v,base-.17),f(s,v,-1.15),.33,.33,steel);
      beam(batch,f(s,v,base-.23),f(s,v,base+.7),.88,.77,concrete);
      const u0=a+(du*s-dv*v)/L, v0=b+(dv*s+du*v)/L;
      collision.insert([block(u0-.42,v0-.43,u0+.42,v0+.43)]);
      for(const [x,y] of [[base+.66,h],[h,-1.08]]) beam(batch,f(s,v,x),f(s,-v,y),.135,.138,steel);
    }
    for(const y of [h,-1.16]) beam(batch,f(s,-1.87,y),f(s,1.87,y),.25,.21,steel);
  }
}

function loading(batch,close,collision) {
  for(const s of [203.87,208.75,213.66]) {
    for(const v of [-3.57,3.57]) {
      slab(batch,s-.3,v-.3,s+.3,v+.3,.06,9.93,concrete);
      slab(batch,s-.49,v-.49,s+.49,v+.49,-.16,.59,grey);
      slab(batch,s-.38,v-.38,s+.38,v+.38,8.26,9.36,grey);
      for(const h of [.76,1.07,1.38]) beam(close,P(s-.318,v,h),P(s+.318,v,h),.631,.144,ochre);
      collision.insert([block(s-.5,v-.5,s+.5,v+.5)]);
    }
    beam(batch,P(s,-4.22,9.01),P(s,4.21,9.01),.54,.61,concrete);
  }
  for(const v of [-3.57,3.57]) beam(batch,P(203.53,v,8.98),P(213.98,v,8.98),.59,.82,concrete);
  for(const u of [206.31,211.19]) {
    hopperBin(batch,P,u,0,5.51,9.34,4.29,6.05,1.36,1.38,ox);
    slab(batch,u-.78,-.79,u+.78,.79,5.28,5.57,steel);
    for(const side of [-1,1]) {
      for(const s of [-1,1]) {
        beam(batch,P(u+.68*s,side*.69,5.54),P(u+2.13*s,side*3,9.17),.12,.1,dark);
        beam(close,P(u+.79*s,side*.73,5.36),P(u+.93*s,side*2.8,8.85),.072,.082,iron);
      }
      beam(close,P(u-.85,side*.81,5.32),P(u+.85,side*.81,5.32),.1,.13,steel);
    }
  }
  slab(batch,203.46,-4.16,214,4.16,9.3,9.69,grey);
  const north=(s,y,d)=>P(s,-4-d,y), south=(s,y,d)=>P(-s,4+d,y);
  const end=(s,y,d)=>P(214+d,s,y), back=(s,y,d)=>P(203.5-d,-s,y);
  for(const [f,l,r] of [[north,203.5,214],[south,-214,-203.5],[end,-4,4],[back,-4,4]]) {
    wrap(batch,f,l,r,9.68,16.49,'sheet',mossPaint,zinc);
    face(batch,f,l,r,10.12,12.56,grey,'sheet',.03);
    const count=f===north||f===south?3:2;
    for(let i=0;i<count;i++) {
      const s=l+(i+.5)*(r-l)/count;
      if(f!==back || i===1) windowPane(batch,close,f,s,13.17,2.33,2.12,3,3);
    }
  }
  face(batch,north,204.25,205.81,9.68,12.23,green,'sheet',.081);
  sign(batch,end,0,11.1,'ПОГРУЗКА',.103,pale);
  for(const f of [end,back]) batch.face(f(-4,16.46,0),f(4,16.46,0),f(0,17.58,0),mossPaint);
  for(const v of [-4.31,4.31]) {
    batch.quad(P(203.1,v,16.46),P(214.4,v,16.46),P(214.4,0,17.61),P(203.1,0,17.61),
      roof,cladding('roof',0,11.3,0,4.45));
    beam(batch,P(203.1,v,16.47),P(214.4,v,16.47),.14,.17,zinc);
  }
  slab(batch,202.02,-5.94,214.17,-4,9.49,9.7,steel);
  railing(batch,[P(202.02,-5.94,9.68),P(214.17,-5.94,9.68),P(214.17,-4,9.68)],safety);
  stairFlight(batch,P(186.52,-5.14,.18),P(193.16,-5.14,4.91),1.34,steel);
  stairFlight(batch,P(195.1,-5.14,4.91),P(202.12,-5.14,9.69),1.34,steel);
  slab(batch,193.07,-5.86,195.19,-4.42,4.69,4.92,steel);
  for(const v of [-5.81,-4.47]) {
    beam(batch,P(194.1,v,-.06),P(194.1,v,4.81),.17,.17,steel);
    beam(batch,P(202.11,v,-.12),P(202.11,v,9.58),.17,.17,steel);
    beam(batch,P(202.11,v,6.4),P(203.96,-3.7,9.27),.13,.14,steel);
    railing(batch,[P(193.14,v,4.93),P(195.11,v,4.93)],zinc);
  }
  collision.insert([block(186.48,-5.88,202.04,-4.38)]);
  // Высокая стенка навеса над бункером, контрольный рычаг и тяга.
  for(const u of [206.31,211.19]) {
    beam(batch,P(u,-4.36,5.56),P(u,-4.36,8.91),.087,.087,steel);
    beam(batch,P(u,-4.36,5.56),P(u,-.83,5.34),.083,.083,ox);
  }
}

const mossPaint=color('#877967');
export function pit(batch,close,collision) {
  const ropes=[rope(19.9,1),rope(22.1,-1)];
  windingRoom(batch,close,collision,ropes);
  windingInterior(batch,close);
  shaft(batch,close,collision,ropes);
  gallery(batch,close,collision);
  loading(batch,close,collision);
}
