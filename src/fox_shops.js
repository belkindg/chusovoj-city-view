import * as THREE from 'three';
// Лисьи Гнёзда. Обмеры по контурам, аэрофото и уличным видам 2013–2025.
// У каждой плоскости начало u справа, если смотреть на фасад с улицы.
// Все крыльца и небольшие объекты привязаны к фактическим отметкам участка.
import { block, plane, wallFrame, renderSign } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { gate } from './newtown_garages.js';
import { paint, tone, mix, xz, solid, levels, gable, flat, light, entry, steps,
  drain, plaque, pad, glass, trim, zinc, metal, shadow } from './newtown_forms.js';

const ivory=paint('#f6f3e7'), steel=paint('#5b6669'), slate=paint('#696d6a');
const point=(f,u,d)=>xz(f.point(u,0,d));
const ringAt=(f,uv)=>uv.map(([u,d])=>point(f,u,d));
const rect=(f,a,b,s,t)=>ringAt(f,[[a,s],[b,s],[b,t],[a,t]]);
function ground(c,f,u,d=0){
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}
function threshold(c,f,u,w,run=.9) {
  let y=-Infinity;
  for(const v of [-.5,0,.5])for(const d of [.12,run])
    y=Math.max(y,ground(c,f,u+w*v,d));
  return y+.135;
}
function apron(c,f,uv,fill='#a6a098'){
  pad(c,ringAt(f,uv),fill,.069);
}
function pitched(c,f,a,b,d,top,drop,col){
  const p=(u,v)=>f.point(u,top-v*drop,d*v);
  c.b.quad(p(a,0),p(b,0),p(b,1),p(a,1),paint(col));
  beam(c.b,p(a,1),p(b,1),.094,.095,tone(col,.74));
  c.detail(q=>{
    for(let u=a+.18;u<b;u+=.43)beam(q,p(u,0),p(u,1),.025,.036,tone(col,.85));
    for(const v of [a+.14,b-.14])beam(q,f.point(v,top-drop-.52,.06),p(v,.85),.053,.057,metal);
  });
}
function siding(c,f,a,b,low,high,tint,step=.23,d=.023){
  c.detail(q=>{
    const edge=tone(tint,.68),rim=tone(tint,1.13);
    for(let y=low+step;y<high-.016;y+=step){
      plane(q,f,a,b,y-.016,y,d,edge);
      plane(q,f,a,b,y,y+.013,d,rim);
    }
  });
}
function pole(c,f,u,d,high,col,size=.085){
  const y=ground(c,f,u,d);
  beam(c.b,f.point(u,y-.15,d),f.point(u,high,d),size,size,paint(col));
}
function bin(c,f,u,d,col){
  const [x,,z]=f.point(u,0,d),y=c.at(x,z)+.058;
  shell(c.b,x,z,y,y+.63,.165,.211,paint(col),10);
  disc(c.b,x,z,y+.635,.201,shadow,10);
  shell(c.b,x,z,y+.6,y+.67,.222,.217,metal,10);
}
function bench(c,f,u,d,w,wood,back=true){
  const y=ground(c,f,u,d)+.488;
  for(const v of [u-w*.39,u+w*.39]){
    pole(c,f,v,d,y,steel,.078);
    if(back)pole(c,f,v,d-.183,y+.417,steel,.056);
    block(c.b,f,v-.044,v+.044,y-.113,y-.052,d-.216,d+.216,metal);
  }
  for(const dz of [-.134,0,.134])block(c.b,f,u-w/2,u+w/2,y-.057,y,d+dz-.058,d+dz+.058,paint(wood));
  if(back)for(const dy of [.19,.34])block(c.b,f,u-w/2,u+w/2,y+dy-.067,y+dy+.067,d-.156,d-.097,paint(wood));
}
function ac(c,f,u,y,d=.05){
  block(c.b,f,u-.44,u+.44,y-.313,y+.313,d,d+.37,ivory);
  c.detail(q=>{
    const r=.247;
    for(let j=0;j<14;j++){
      const p=i=>f.point(u+.106+r*Math.cos(i*Math.PI/7),y+r*Math.sin(i*Math.PI/7),d+.386);
      q.face(f.point(u+.106,y,d+.386),p(j),p(j+1),metal);
    }
    for(let i=-2;i<=2;i++)plane(q,f,u-.106,u+.314,y+i*.066-.008,y+i*.066+.008,d+.394,zinc);
    for(const v of [u-.34,u+.34])block(q,f,v-.03,v+.03,y-.39,y-.31,d-.067,d+.419,metal);
  });
}
function shopWindow(c,f,u,y,w,h,n,seed){
  const a=u-w/2,b=u+w/2,top=y+h;
  block(c.b,f,a-.07,b+.07,y-.057,top+.04,0,.083,shadow);
  for(let k=0;k<n;k++){
    const v=a+w*k/n,p=v+w/n;
    plane(c.b,f,v,p,y,top,.093,glass[(seed+k)%6]);
    plane(c.b,f,v,p,top-h*.32,top,.095,glass[(seed+k+2)%6]);
  }
  for(let k=0;k<=n;k++){
    const m=a+w*k/n;
    block(c.b,f,m-.044,m+.044,y,top,.091,.167,ivory);
  }
  for(const t of [y,y+h*.347,y+h*.68,top])
    block(c.b,f,a-.04,b+.04,t-.043,t+.043,.096,.175,ivory);
}
// Боковые вывески и круг над входом набраны на месте. Картинок в модели нет.
function five(c,f,u,y,d,size){
  const mesh=renderSign(c.signs,f,u,y,d,'5',size,size,'#cb3524','#ffffff',true);
  if(!mesh)return;
  const map=mesh.material.map,cv=map.image;
  cv.width=cv.height=192;
  const ctx=cv.getContext('2d');
  ctx.beginPath();ctx.arc(96,96,94,0,2*Math.PI);ctx.fillStyle='#fffcf0';ctx.fill();
  ctx.beginPath();ctx.arc(96,96,84,0,2*Math.PI);ctx.fillStyle='#e33a24';ctx.fill();
  ctx.fillStyle='#fffdf1';ctx.font='italic bold 156px Arial';ctx.textAlign='center';
  ctx.fillText('5',90,154);
  ctx.fillStyle='#3d9c43';ctx.strokeStyle='#fffdf1';ctx.lineWidth=6;ctx.beginPath();
  ctx.moveTo(70,54);ctx.bezierCurveTo(75,22,116,16,143,19);ctx.bezierCurveTo(137,45,114,53,70,54);
  ctx.fill();ctx.stroke();map.needsUpdate=true;
}
// Положение решётчатой мачты найдено пересечением направлений из трёх панорам.
function mast(c) {
  const x=-2422,z=-1545.6,y=c.at(x,z),h=29.4;
  const p=(j,t,r=.57)=>[x+r*Math.cos(j*Math.PI*2/3),y+t,z+r*Math.sin(j*Math.PI*2/3)];
  shell(c.b,x,z,y-.38,y+.36,1.24,1.08,slate,8);
  disc(c.b,x,z,y+.36,1.08,zinc,8);
  c.collision.insert([Array.from({length:8},(_,j)=>[x+1.226*Math.cos(j*Math.PI/4),z+1.226*Math.sin(j*Math.PI/4)])]);
  for(let j=0;j<3;j++){
    beam(c.b,p(j,0),p(j,h),.101,.101,steel);
    for(let k=0;k<19;k++){
      const a=h*k/19,b=h*(k+1)/19;
      beam(c.b,p(j,a),p(j+1,a),.055,.055,zinc);
      beam(c.b,p(j+(k%2),a),p(j+(1-k%2),b),.056,.056,steel);
    }
    for(const [t,r] of [[h-1.03,1.12],[h-3.32,1.02]]){
      beam(c.b,p(j,t),p(j,t,r),.093,.093,metal);
      beam(c.b,p(j,t-.98,r),p(j,t+.98,r),.43,.225,ivory);
      beam(c.b,p(j,t+.48,.81),p(j+1,t+.48,.81),.082,.09,zinc);
    }
    c.detail(q=>{
      for(let t=.8;t<h;t+=1.54)beam(q,p(j,t),p(j+1,t),.033,.037,zinc);
      for(const r of [.06,.125])beam(q,p(j,.48,r),p(j,h-.43,r),.047,.054,metal);
    });
  }
}

// Клубная, 16. В исходном контуре была только дальняя половина здания.
// На ортофото видна общая кровля 24 × 26 м с коньком поперёк улицы.
export const foxMarketRing=[[-2440.35,-1542.01],[-2456.13,-1559.69],[-2437.08,-1576.71],[-2421.29,-1559.03]];
function market(c){
  const r=foxMarketRing,b=c.b,green='#339a38',silver='#c2c7c5',white='#f0eee4';
  const edge=wallFrame(r[0],r[1],0),mid=edge.length/2;
  const Y=threshold(c,edge,mid,6.1,1.75)-.172,h=3.86,rise=4.89;
  const [f,left,back,right]=solid(c,r,Y,h,white,'plaster',.14,'#b4a796');
  gable(c,r,Y,h,rise,silver,'#e1e0d8',1,0,.49);
  for(const side of [f,left,right]){
    block(b,side,-.054,side.length+.054,h-.99,h-.132,-.042,.131,paint(green));
    c.detail(q=>{
      for(let u=.14;u<side.length;u+=.184)
        plane(q,side,u-.012,u+.012,h-.99,h-.132,.14,paint('#1e682b'));
    });
  }
  for(const side of [f,back]){
    const m=side.length/2;
    c.detail(q=>{
      for(let u=.12;u<side.length;u+=.18){
        const t=h+rise*(1-Math.abs(u-m)/m)-.11;
        if(t>h)plane(q,side,u-.011,u+.012,h,t,.018,zinc);
      }
    });
    block(b,side,m-.647,m+.647,h+rise-1.52,h+rise-.97,0,.063,paint('#a9a89e'));
    for(let i=0;i<7;i++)plane(b,side,m-.596,m+.596,h+rise-1.48+i*.07,h+rise-1.46+i*.07,.073,steel);
  }
  pitched(c,f,-.38,f.length+.38,.78,4.34,.42,silver);
  for(const [side,u] of [[left,9.04],[right,18.72]]){
    plaque(c,side,u,3.33,.19,'Пятёрочка',5.26,.79,green);
    five(c,side,u+3.1,3.33,.22,1.15);
    drain(c,side,side.length-1.26,.11,h,zinc,.213);
  }
  for(const u of [5.37,18.31]){
    shopWindow(c,f,u,.196,3.82,2.61,4,Math.floor(u));
    // Цветные элементы за витринной решёткой и небольшие таблички на стекле.
    c.detail(q=>{
      for(const [j,ink]of ['#c59032','#7a9c52','#aa4137','#d5994a'].entries()){
        const v=u-1.804+j*.953;
        plane(q,f,v,v+.741,.301,.55+.293*((j+1)%3),.109,paint(ink));
        plane(q,f,v+.11,v+.552,.36,.441,.117,trim);
      }
      for(const a of [u-.95,u+.95])plane(q,f,a-.472,a+.47,1.368,1.536,.119,paint('#a8874e'));
    });
  }
  plaque(c,f,5.323,2.391,.205,'Кофе с собой',1.476,.412,'#f6f3e7','#513b2c');
  for(const u of [11.94,20.2])light(c,left,u,1.29,2.27,1.4,3,3);
  for(const u of [11.32,13.89])light(c,right,u,1.31,2.25,1.43,3,4);
  ac(c,right,12.61,1.34);
  for(const u of [mid-2.69,mid,mid+2.69]){
    block(b,f,u-.33,u+.33,-.11,2.992,.012,.622,paint('#d7cbb3'));
    for(let t=.31;t<2.87;t+=.48)plane(b,f,u-.33,u+.33,t,t+.015,.637,paint('#aea999'));
  }
  const y=threshold(c,f,mid,5.9,1.86);
  for(const u of [mid-1.351,mid+1.351]){
    block(b,f,u-.98,u+.98,y,2.91,0,.112,metal);
    for(const v of [u-.472,u+.472]){
      plane(b,f,v-.43,v+.43,y+.14,2.71,.13,glass[0]);
      block(b,f,v-.48,v+.48,y+.71,y+.78,.119,.158,zinc);
      for(const a of [-.394,.394])beam(b,f.point(v+a,y+.23,.161),f.point(v-a,y+.685,.161),.026,.03,zinc);
    }
    for(const a of [-.114,.114])block(b,f,u+a-.022,u+a+.022,y+.91,y+1.39,.15,.225,ivory);
  }
  steps(c,f,mid,y,6.008,0,1.91);
  block(b,f,mid-3.11,mid+3.11,2.99,3.858,.101,1.958,paint(green));
  block(b,f,mid-3.18,mid+3.18,3.831,3.944,.065,2.01,zinc);
  five(c,f,mid,3.433,2.061,1.365);
  bin(c,f,mid-3.288,.927,'#424e4b');
  apron(c,f,[[-6,-.19],[33.51,-.19],[33.51,8.307],[-4.8,8.236],[-6,6.48]],'#a49e94');
  apron(c,left,[[.19,-.05],[25.69,-.05],[25.69,4.2],[21,9.411],[.19,9.808]],'#a49e94');
  apron(c,right,[[5.64,-.06],[25.4,-.06],[25.4,5.876],[14.5,6.38],[6,4.18]],'#a49e94');
  for(const u of [2.86,8.35,14,19.45]){
    for(const a of [-1,0,1]){
      const v=u+a*1.09,low=ground(c,left,v,.96);
      pole(c,left,v,.96,low+1,'#5b5044',.101);
      for(let j=0;j<3;j++)block(b,left,v-.055,v+.055,low+.29+j*.24,low+.395+j*.24,.901,1.018,paint('#d4ba62'));
    }
    const y=ground(c,left,u,.96);
    block(b,left,u-1.247,u+1.247,y+.943,y+1.046,.89,1.05,steel);
  }
  for(const u of [1,2.71,21.51,22.99]){
    const d=.669,[x,,z]=f.point(u,0,d),q=c.at(x,z);
    shell(b,x,z,q-.06,q+.18,.246,.19,slate,12);
    shell(b,x,z,q+.18,q+.25,.19,.062,slate,12);
  }
  // Сохранившийся тыльный выступ исходного контура.
  const service=rect(back,18.92,22.58,-.05,2.08);
  const ext=solid(c,service,Y,2.86,white,'plaster',.13);
  flat(c,service,Y,2.86,silver,steel,.09);c.collision.insert([service]);
  entry(c,ext[2],1.82,threshold(c,ext[2],1.82,1.98),1.25,2.08,steel,0,false);
  const small=rect(right,5.52,8.54,3.02,5.59),floor=levels(c.at,small).base;
  const kiosk=solid(c,small,floor,2.29,'#dbdbcf','plaster',.06);
  flat(c,small,floor,2.29,zinc,metal,.04);c.collision.insert([small]);
  gate(c,kiosk[1],1.29,.067,2.31,2.08,'#c4c4bb');
  mast(c);
}

// Клубная, 7. В 2025 году витрины закрыты светлыми роллетами.
// От двух синих козырьков «Виража» остался один.
function virazh(c,r){
  const b=c.b,tint='#e7ba35',Y=levels(c.at,r).base,h=3.57;
  const [f,east,back,west]=solid(c,r,Y,h,tint,'plaster',.66,'#817563');
  gable(c,r,Y,h,2.44,'#93504e',tint,0,6.25,.42);
  for(const s of [f,east,back,west]){
    siding(c,s,0,s.length,.67,h,tint,.181,.028);
    block(b,s,-.049,s.length+.049,h-.132,h+.021,0,.146,paint('#642e29'));
  }
  plane(b,f,1.66,23.99,1.974,2.435,.035,ivory);
  for(const u of [.78,2.72,5.62,9.71,14.2,18.71,23.19])plane(b,f,u,u+.019,.68,h-.14,.04,paint('#9e7632'));
  for(const [u,w] of [[2.6,1.67],[8.68,1.86],[14.36,1.18],[19.45,1.18],[22.62,1.41]]){
    block(b,f,u-w/2-.06,u+w/2+.06,.891,2.697,.047,.119,shadow);
    block(b,f,u-w/2,u+w/2,.923,2.623,.118,.176,paint('#dcdacd'));
    block(b,f,u-w/2-.081,u+w/2+.081,2.61,2.833,.065,.288,trim);
    siding(c,f,u-w/2,u+w/2,.922,2.602,'#dcdacd',.093,.192);
  }
  const middle=17.14;
  for(const [u,w] of [[5.578,1.48],[middle,1.08],[23.91,.855]]){
    const y=threshold(c,f,u,w+.67);
    entry(c,f,u,y,w,2.251,'#763934',.048,false);
  }
  const p=(i,v)=>f.point(middle+1.055*Math.cos(Math.PI*i/12),2.538+.651*Math.sin(Math.PI*i/12),v);
  for(let i=0;i<12;i++){
    b.quad(p(i,0),p(i+1,0),p(i+1,1.42),p(i,1.42),paint('#27496b'));
    for(const v of [.13,1.413])beam(b,p(i,v),p(i+1,v),.047,.053,metal);
  }
  for(const i of [0,12])beam(b,p(i,1.38),f.point(middle+(i?-.99:.99),1.848,.121),.051,.054,metal);
  plaque(c,f,12.47,2.278,.095,'ПРОДАМ',2.02,.589,'#e7e4d6','#a3342c');
  ac(c,east,1.761,2.572);
  apron(c,f,[[-4,-.125],[30,-.125],[30,5.75],[24,8.91],[2.818,8.706],[-4,7.628]],'#9c978d');
  apron(c,f,[[-4,7.628],[2.818,8.706],[24,8.91],[29.98,5.76],[30,10.16],[18.03,16.738],[8,15.443],[-3.681,9.861]],'#998976');
  drain(c,west,1.227,.275,h,metal);
  drain(c,back,1.197,.34,h,zinc);
}

// Два похожих кирпичных дома по сторонам устья Клубной.
// У первого низкая кровля с колпаками, у второго высокая вальма со слуховым окном.
function brickHouse(c,r,onTraktovaya){
  const b=c.b,Y=levels(c.at,r).base,H=onTraktovaya?6.59:6.28;
  const clay=onTraktovaya?'#b2a78c':'#bfb3a2',col=onTraktovaya?'#68635d':'#999894';
  const all=solid(c,r,Y,H,clay,'brick',.494,'#878278');
  const [f,e,back,w]=onTraktovaya?all:[all[2],all[3],all[0],all[1]];
  const rise=onTraktovaya?1.64:3.47,hip=6.76;
  gable(c,r,Y,H,rise,col,clay,0,hip,.423);
  for(const s of all){
    block(b,s,-.05,s.length+.05,H-.28,H-.189,-.018,.109,paint('#9d927d'));
    block(b,s,-.04,s.length+.04,H-.18,H-.058,-.054,.225,paint('#776451'));
    plane(b,s,0,s.length,.34,.44,.025,paint('#716a5f'));
    if(onTraktovaya)plane(b,s,0,s.length,-.132,-.092,.021,steel);
  }
  for(const [j,s]of [f,back].entries()){
    for(const level of [0,1])for(let k=0;k<5;k++){
      const u=s.length*(.157+.1715*k),wide=k%2===1;
      if(j===1&&level===0&&k===2)continue;
      const h=1.206+2.893*level,ww=wide?2.272:1.261;
      const frameColor=onTraktovaya&&!level&&k<3?'#95765a':trim;
      light(c,s,u,h,ww,1.467,wide?3:2,5*k+level+j,frameColor,0,onTraktovaya&&k===2);
      plane(b,s,u-ww/2-.195,u+ww/2+.195,h+1.488,h+1.608,.041,paint('#c9c1b3'));
      if(onTraktovaya&&level===0&&k<=2){
        plane(b,s,u-ww/2+.091,u+ww/2-.09,h+.075,h+1.377,.086,paint(k?'#665d51':'#797264'));
      }
    }
  }
  for(const s of [e,w]){
    for(const [k,u] of [3.52,6.78,9.99].entries()){
      for(const level of [0,1]){
        light(c,s,u,(k===1?1.66:1.19)+2.92*level,k===1?.714:1.243,k===1?.86:1.431,
          k===1?1:2,k+3*level,k===1?'#8c735b':trim);
      }
    }
    drain(c,s,.597,.241,H,zinc);
  }
  for(const [u,t]of [[3.74,3.07],[4.33,8.22],[8.59,5.88],[12.54,9.17],[15.88,3.09],[17.9,8.79]]){
    const roof=H+rise*Math.min(1,u/hip,(f.length-u)/hip,t/6.8,(13.57-t)/6.8);
    const top=roof+(onTraktovaya?1.23:1.47),wid=onTraktovaya?.33:.402;
    block(b,f,u-wid,u+wid,H-.12,top,-t-.353,-t+.351,paint(onTraktovaya?'#d4cbb9':'#91816b'));
    block(b,f,u-wid-.064,u+wid+.064,top-.121,top+.041,-t-.436,-t+.426,slate);
    if(onTraktovaya){
      for(const v of [-.26,.26])block(b,f,u+v-.027,u+v+.027,top,top+.233,-t-.041,-t+.042,metal);
      block(b,f,u-.451,u+.451,top+.218,top+.282,-t-.477,-t+.477,metal);
    }
  }
  const mid=back.length*.5,sill=threshold(c,back,mid,2.33,1.44);
  entry(c,back,mid,sill+.197,1.35,2.205,onTraktovaya?'#677573':'#805b3c',0,false);
  pitched(c,back,mid-1.52,mid+1.52,1.74,sill+2.962,.285,col);
  apron(c,back,[[mid-1.63,0],[mid+1.63,0],[mid+1.75,3.66],[mid-1.62,4.35]],'#a99980');
  if(onTraktovaya){
    plaque(c,f,1.694,2.327,.092,'ул. Трактовая  1',2.024,.376,'#24416a');
    // Низкий ящик у угла и открытый навес во дворе.
    const low=ground(c,f,.54,.58);
    block(b,f,.134,.93,low-.1,low+.69,.201,.801,paint('#7b928e'));
    block(b,f,.083,.966,low+.674,low+.742,.16,.833,slate);
    const points=[[16,1.49],[22.55,1.49],[22.55,5.79],[16,5.79]];
    for(const [u,d]of points)pole(c,back,u,d,2.59-.081*d,'#7b5840',.155);
    const tops=points.map(([u,d])=>back.point(u,2.616-.081*d,d));
    b.quad(...tops,paint('#907260'));
    for(let i=0;i<4;i++)beam(b,tops[i],tops[(i+1)%4],.149,.163,paint('#6c5039'));
    bench(c,back,mid-3,.946,2.45,'#826449');
  }else{
    // Маленький двускатный слух на скате над средней осью.
    const u=f.length/2,t=H+1.125;
    block(b,f,u-.637,u+.637,t-.407,t+.694,-4.072,-1.825,paint('#756c59'));
    plane(b,f,u-.403,u+.403,t+.016,t+.601,-1.797,shadow);
    for(const a of [-1,1]){
      const q=(v,d)=>f.point(u+a*.891*v,t+1.061-.536*v,-d);
      b.quad(q(0,1.581),q(1,1.581),q(1,4.502),q(0,4.502),paint('#6a645b'));
      beam(b,q(0,1.584),q(1,1.584),.085,.085,metal);
    }
    b.face(f.point(u-.753,t+.614,-1.82),f.point(u+.753,t+.614,-1.82),f.point(u,t+1.052,-1.82),paint('#725345'));
    const p=(j,d)=>f.point(1.704+.342*Math.cos(Math.PI*j/9),4.912+.402*Math.sin(Math.PI*j/9),d);
    for(let j=0;j<18;j++)b.face(f.point(1.704,4.912,.182),p(j,.31),p(j+1,.31),ivory);
    beam(b,p(14,.289),f.point(1.703,4.781,.766),.031,.055,metal);
    apron(c,w,[[-1,0],[13.77,0],[14.56,3.611],[-2.44,5.244]],'#958675');
  }
}

// На северной стороне кусты закрывают оба малых контура. Замкнутые
// павильоны показаны по плану, без неподтверждённых торговых обозначений.
function kiosks(c,r,booth){
  const Y=levels(c.at,r).base,H=booth?2.516:2.887,b=c.b;
  const all=solid(c,r,Y,H,booth?'#9f8a74':'#74807c','plaster',.192,'#73685c');
  if(booth){
    const f=all[2],side=all[1];
    flat(c,r,Y,H,'#696159','#4f5049',.114);
    gate(c,f,1.356,1.086,1.79,.964,'#afa899',true);
    block(b,f,.317,2.384,1.015,1.096,-.015,.327,metal);
    pitched(c,f,.185,2.511,.725,2.38,.163,'#766554');
    entry(c,side,1.456,threshold(c,side,1.456,1.21),.859,1.992,'#625445',0,false);
  }else{
    const f=all[0];
    gable(c,r,Y,H,.575,'#59635e','#6b7369',0,0,.159);
    gate(c,f,2.04,.096,3.258,2.487,'#495853',false,1);
    light(c,f,4.422,1.234,.957,.865,2,5);
    entry(c,f,5.651,threshold(c,f,5.651,1.233),.924,2.108,'#624f3b',0,false);
    for(const k of [1,2])siding(c,all[k],0,all[k].length,.217,H,'#858479',.282,.013);
    apron(c,f,[[.18,0],[6.42,0],[6.56,2.664],[.48,3.073]],'#928672');
  }
}

// 2-я Калужская, 9. Светлая полоса и тёмный низ, скат над южным крылом.
function blackSea(c,r){
  const Y=levels(c.at,r).mean-.183,b=c.b,H=4.047,base='#563c39',white='#e0e2d9';
  const all=solid(c,r,Y,H,base,'plaster',.125,'#7b7368');
  const a=all[1],wing=all[3],door=7.664;
  flat(c,r,Y,H,'#90554c','#523d37',.093);
  for(const [j,s]of all.entries()){
    if(j!==6)plane(b,s,0,s.length,2.457,H-.089,.019,paint(white));
    c.detail(q=>{
      const low=paint('#442f2d'),high=paint('#b5b8b1');
      for(let t=.122;t<s.length;t+=.197){
        plane(q,s,t,t+.016,.163,2.455,.027,low);
        if(j!==6)plane(q,s,t,t+.016,2.461,H-.089,.031,high);
      }
    });
    block(b,s,-.068,s.length+.067,H-.096,H+.053,-.012,.263,paint('#4d3932'));
  }
  pitched(c,wing,-.052,wing.length+.059,1.203,3.858,1.151,'#d5dbd9');
  for(const t of [0,wing.length]){
    b.face(wing.point(t,2.685,0),wing.point(t,3.856,0),wing.point(t,2.703,1.205),paint('#8d8d84'));
  }
  light(c,a,5.29,1.379,1.31,1.075,2,4,ivory,.06,true);
  plane(b,a,4.638,5.938,.918,1.392,.085,paint('#356650'));
  light(c,a,9.529,.917,1.474,1.469,2,1,trim,.06);
  const y=threshold(c,a,door,2.77,1.39);
  entry(c,a,door,y,1.941,2.176,'#c9c6b9',.075,false,true);
  for(const dx of [-1,1]){
    const s=wallFrame(point(a,door+dx*.913,.171),point(a,door+dx*1.189,.983),Y);
    block(b,s,0,s.length,y+.024,y+2.136,-.034,.034,paint(dx>0?'#8eb1c7':'#5f8c69'));
    plane(b,s,.051,s.length-.051,y+.746,y+2.035,.042,glass[dx>0?1:4]);
    block(b,s,.13,s.length-.154,y+.211,y+.624,.035,.042,trim);
  }
  // Вывеска в две строки, вентилятор над серединой.
  renderSign(c.signs,a,7.041,2.999,.139,'ЧЕРНОМОРСКИЙ',5.839,.819,'transparent','#213e69','street');
  renderSign(c.signs,a,7.041,2.628,.151,'КРУГЛОСУТОЧНО',4.063,.276,'transparent','#243345','street');
  ac(c,a,6.348,3.691);
  bin(c,a,6.246,.578,'#c9cdbe');
  drain(c,all[0],6.28,.075,H,metal);
  apron(c,a,[[-1.075,-.114],[10.791,-.114],[10.798,3.061],[15.845,3.063],[16.189,6.56],[14.732,12.975],[8.038,13.695],[2.419,15.235],[1.65,21.348],[-3.836,21.471],[-3.978,1.437]],'#969088');
}

// Бывшее кафе на повороте. В августе 2025 года рекламных щитов уже нет.
// Входной тамбур повёрнут к подъезду от Клубной.
function cafe(c,r){
  const b=c.b,tint='#debcae',plinth='#745144',top=3.66;
  const edge=wallFrame(r[3],r[4],0),Y=ground(c,edge,10.817,0)-.11;
  const main=[r[3],r[4],r[5],mix(r[0],r[5],.188)],roof='#777a76';
  const [f,g,back,end]=solid(c,main,Y,top,tint,'plaster',.434,plinth);
  gable(c,main,Y,top,2.695,roof,tint,0,0,.329);
  for(const s of [f,g,back,end])siding(c,s,0,s.length,.45,top,tint,.148);
  for(const s of [g,end])c.detail(q=>{
    for(let i=1;i<=17;i++){
      const y=top+i*.148,offset=s.length*.5*(y-top)/2.695;
      plane(q,s,offset,s.length-offset,y-.017,y,.024,tone(tint,.74));
    }
  });
  const old=[r[0],r[1],r[2],main[3]];
  solid(c,old,Y,2.81,'#cdb7ad','brick',.37,plinth);
  flat(c,old,Y,2.81,roof,steel,.045);
  const projected=ringAt(f,[[.19,-.106],[.19,2.754],[6.69,2.754],[10.254,.769],[10.254,-.106]]);
  const [side,wide,door]=solid(c,projected,Y,3.103,tint,'plaster',.311,plinth);
  c.collision.insert([projected]);flat(c,projected,Y,3.116,'#686f68',slate,.088);
  for(const s of [side,wide,door])siding(c,s,0,s.length,.338,3.02,tint,.151);
  light(c,f,11.432,.783,1.41,1.663,2,0,trim,0,true);
  for(const u of [1.96,4.03])light(c,g,u,.871,.701,1.531,1,2,trim,0,true);
  for(const u of [3.942,5.546])light(c,wide,u,.655,.596,1.762,1,3,ivory,0,true);
  for(const u of [.46,door.length-.46])light(c,door,u,.584,.626,1.793,1,0,trim,0,true);
  const mid=door.length*.5,y=threshold(c,door,mid,2.307);
  entry(c,door,mid,y,1.191,2.174,'#65423c',.023,false);
  bin(c,door,mid+1.531,.561,'#44645a');
  // Низкая кровля тамбура и вентиляционный короб на шиферном скате.
  const hood=f.point(8.711,3.866,1.325);
  for(let i=0;i<4;i++)b.face(hood,[projected[i][0],Y+3.176,projected[i][1]],
    [projected[i+1][0],Y+3.176,projected[i+1][1]],paint('#626963'));
  block(b,f,10.517,11.817,top-.061,top+1.367,-2.486,-.586,zinc);
  block(b,f,10.434,11.896,top+1.349,top+1.439,-2.496,-.497,metal);
  plane(b,f,10.605,11.741,top+.443,top+1.318,-.569,shadow);
  for(let i=0;i<6;i++)plane(b,f,10.606,11.742,top+.512+i*.13,top+.538+i*.13,-.545,steel);
  apron(c,f,[[-.108,2.878],[6.796,2.802],[10.439,.831],[10.4,0],[22.583,0],[23.174,7.318],[17.242,11.26],[9.812,18.62],[4.94,18.321],[-.776,9.514]],'#a79b8b');
  apron(c,door,[[mid-.63,.588],[mid+.63,.588],[mid+.692,3.714],[mid-.691,3.714]],'#bbb4a4');
  for(const v of [1.418,6.302,14.409])light(c,back,v,1.013,1.269,1.286,2,Math.floor(v));
  drain(c,f,18.861,.419,top,zinc);
}

// Крупской, 3. Мозаика из разноцветных осколков в бетонных панелях.
// Одна повторяемая текстура для четырёх стен, без фотографий и мешей на каждый осколок.
function mosaic(c,all,h){
  const n=256,bytes=new Uint8Array(n*n*4);
  let state=4507;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const colors=[[75,69,62],[174,176,174],[198,189,158],[111,130,134],[104,83,63],[140,134,113],[207,207,198]];
  for(let k=0;k<n*n;++k){
    const v=150+(rand()-.5)*29;
    bytes.set([v,v-6,v-17,255],4*k);
  }
  for(let i=0;i<2770;i++){
    const x=Math.floor(rand()*n),z=Math.floor(rand()*n),a=rand()*Math.PI;
    const w=1.29+rand()*1.575,s=1.073+rand()*1.16,t=Math.sin(a),v=Math.cos(a);
    const color=colors[Math.floor(rand()*colors.length)];
    for(let u=-3;u<=3;u++)for(let j=-3;j<=3;j++){
      if(Math.abs(u*v+j*t)>w||Math.abs(u*t-j*v)>s)continue;
      const k=((x+u+n)%n+n*((z+j+n)%n))*4;
      bytes[k]=color[0];bytes[k+1]=color[1];bytes[k+2]=color[2];
    }
  }
  const map=new THREE.DataTexture(bytes,n,n);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  const mat=new THREE.MeshLambertMaterial({map});
  for(const f of all){
    const geo=new THREE.PlaneGeometry(f.length,h-.354),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*f.length/3.3,uv.getY(i)*(h-.354)/3.3);
    const m=new THREE.Mesh(geo,mat);
    m.position.set(...f.point(f.length/2,(h+.354)/2,.016));
    m.rotation.y=Math.atan2(f.nx,f.nz);
    m.receiveShadow=true;c.signs.add(m);
    c.detail(q=>{
      const grout=paint('#827967');
      for(const y of [3.117,5.931])plane(q,f,0,f.length,y-.055,y+.063,.027,grout);
      const panels=Math.round(f.length/3.06);
      for(let i=0;i<=panels;i++){
        const x=i*f.length/panels;
        plane(q,f,x-.035,x+.035,.375,h,.027,grout);
      }
    });
  }
}
function fence(c,f,left,right,d,tint,picket=false){
  const length=right-left,n=Math.ceil(length/2.242),s=length/n;
  const p=(u,h)=>f.point(u,ground(c,f,u,d)+h,d),fill=paint(tint);
  for(let j=0;j<=n;j++){
    const a=left+j*s,r=a+s;
    beam(c.b,p(a,-.11),p(a,1.196),.081,.081,fill);
    if(j===n)continue;
    for(const level of [.214,.992])beam(c.b,p(a,level),p(r,level),.059,.065,fill);
    c.detail(q=>{
      for(let i=1;i<10;i++){
        const t=a+i*s/10;
        beam(q,p(t,.132),p(t,picket?1.157+.076*Math.cos(i+j):1.11),picket?.117:.023,picket?.042:.022,fill);
      }
    });
  }
}
function post(c,r){
  const b=c.b,Y=levels(c.at,r).mean-.083,h=6.422;
  const all=solid(c,r,Y,h,'#aba698','stone',.354,'#726856'),[f,south,back,north]=all;
  mosaic(c,all,h);
  gable(c,r,Y,h,1.576,'#878882','#9f9585',0,6.393,.483);
  const m=27.698;
  // Ритм широких и узких простенков меняется у большого входа в середине.
  const row=[2.24,5.736,9.138,12.344,15.625,19.207,22.78,26.693,30.433,33.214,35.598,37.894,40.275,42.953,46.118,49.606,52.867,56.231];
  for(const q of [f,back])for(let j=0;j<row.length;j++){
    const width=[0,2,4,5,6,7,8,13,14,16].includes(j)?1.885:1.237,u=row[j];
    for(const k of [0,1]){
      if(k===0&&q===f&&j===7)continue;
      light(c,q,(j===8&&q===f&&!k)?31.157:u,1.092+2.926*k,width,1.491,width>1.5&&j%3===1?3:2,(j*3+k)%7,j%6===1?'#d3d4ce':trim,.009);
    }
  }
  for(const end of [north,south]){
    for(const y of [1.113,4.046])light(c,end,6.524,y,1.398,1.494,2,1,ivory,.011);
    drain(c,end,end.length-.633,.307,h,zinc);
  }
  for(const s of [f,back])for(const u of [1.02,18.185,40.21,s.length-1.027])drain(c,s,u,.41,h,zinc,.161);
  for(const u of [15.273,42.879]){
    block(b,f,u-.41,u+.41,h+.293,h+1.782,-8.34,-5.127,slate);
    block(b,f,u-.521,u+.521,h+1.666,h+1.831,-8.44,-5.007,metal);
  }
  const y=threshold(c,f,m,5.889,2.619),blue='#467188';
  block(b,f,m-2.395,m+2.391,y-.357,3.235,0,.272,paint('#b5beb8'));
  // Вход отделения со двора. Цвет, навес, расположение ворот взяты с уличного вида.
  for(const [u,width,color] of [[m-1.064,1.518,'#774f34'],[m+1.083,1.277,'#b1a18c']]){
    block(b,f,u-width/2-.063,u+width/2+.063,y,y+2.248,.253,.353,paint(blue));
    plane(b,f,u-width/2,u+width/2,y,y+2.167,.371,paint(color));
    plane(b,f,u-width/2+.139,u+width/2-.138,y+.954,y+2.019,.389,glass[0]);
    block(b,f,u+.358,u+.394,y+.681,y+1.128,.393,.45,ivory);
  }
  steps(c,f,m,y,7.84,0,2.513);
  pitched(c,f,m-3.882,m+3.884,2.723,3.612,.441,'#945e52');
  for(const v of [-3.63,-2.72,2.715,3.624])block(b,f,m+v-.065,m+v+.065,y-.19,3.175,2.225,2.347,paint(blue));
  block(b,f,m-3.731,m+3.731,3.038,3.166,2.199,2.431,paint(blue));
  plaque(c,f,m-1.091,2.847,.301,'ПОЧТА РОССИИ',2.349,.419,'#285994');
  plaque(c,f,m+1.141,2.813,.31,'618202',1.452,.421,'#285994');
  block(b,f,m-2.998,m-2.446,y+.848,y+1.551,.023,.354,paint('#225087'));
  plane(b,f,m-2.918,m-2.524,y+1.363,y+1.41,.364,shadow);
  bench(c,f,m+6.113,.917,2.77,'#896151');bin(c,f,m-3.883,.989,'#66544c');
  const d=15.558;
  apron(c,f,[[m-4.47,.071],[m+4.33,.071],[m+4.61,6.103],[33.391,15.327],[33.66,20.282],[28.146,20.331],[27.983,15.406],[m-3.849,5.231]],'#a49a88');
  fence(c,f,.275,27.957,d,'#90534a');
  fence(c,f,33.882,40.396,d,'#90534a');
  fence(c,f,40.396,56.768,d,'#527c66');
  for(const [a,v] of [[27.957,1],[33.882,-1]]){
    const side=wallFrame(point(f,a,d),point(f,a+.52*v,d+2.134*v),Y);
    fence(c,side,0,side.length,0,'#90534a');
  }
  // Торцевой вход с отдельным жестяным козырьком и обводом газовой трубы.
  const u=8.342,low=threshold(c,north,u,1.964,1.341);
  entry(c,north,u,low,1.018,2.246,'#304766',.013,false);
  pitched(c,north,u-1.23,u+1.251,1.684,low+2.873,.671,'#b8bfbe');
  apron(c,north,[[u-1.22,0],[u+1.37,0],[u+1.617,7.496],[u-.752,7.487]],'#a29c8e');
  const gas=paint('#c0a04f');
  beam(b,north.point(12.691,1.729,.078),north.point(15.723,1.729,.12),.084,.085,gas);
  pole(c,north,15.722,.119,1.739,gas);
}

// Ветлечебница на Клубной, 47. С запада виден в первую очередь низкий
// гараж. Со стороны сада два разных тамбура под односкатными крышами.
function clinic(c,r){
  const b=c.b,brick='#c9bfb1',Y=levels(c.at,r).mean-.146,H=6.32;
  const main=[mix(r[11],r[8],.226),r[8],r[9],mix(r[10],r[9],.226)];
  const [f,e,back,w]=solid(c,main,Y,H,brick,'brick',.312,'#77766c');
  flat(c,main,Y,H,'#62615a','#686459',.11);
  for(const s of [e,w]){
    block(b,s,-.024,s.length+.024,H-.094,H+.874,-.286,.062,paint('#b7aca1'));
    block(b,s,-.139,s.length+.139,H+.838,H+.941,-.348,.142,paint('#795849'));
  }
  for(const s of [f,back])block(b,s,-.037,s.length+.037,H-.283,H-.145,-.064,.113,paint('#a99a8c'));
  for(const u of [1.836,5.324,7.747,10.617,14.596,17.825,20.179,22.781]){
    light(c,f,u,3.984,1.377,1.498,2,Math.floor(u),u<5?ivory:trim);
  }
  for(const u of [1.926,11.257,13.767,22.562])light(c,f,u,.922,1.899,1.577,3,Math.floor(u),u===11.257?'#5a8797':trim);
  for(const [i,u] of [1.659,3.768,5.941,8.477,14.849,17.086,19.328,21.447,23.264].entries()){
    const small=i===2||i===5||i===6;
    for(const k of [0,1])light(c,back,u,.986+k*2.991,small?.812:1.261,1.488,small?1:2,i+k,trim,.004,i%3===2);
  }
  for(const u of [2.758,7.873,12.891,17.881,22.324]){
    const top=H+.682+.14*Math.cos(u);
    block(b,f,u-.401,u+.401,H,top,-5.02,-4.243,paint('#a19687'));
    block(b,f,u-.457,u+.457,top-.038,top+.087,-5.129,-4.161,slate);
  }
  const wing=[r[11],main[0],main[3],r[10]],garage=solid(c,wing,Y,3.775,'#cec4b5','brick',.273);
  const s=garage[3],rear=garage[2],a=garage[0],L=a.length;
  block(b,s,-.032,s.length+.03,.148,3.311,-.019,.115,paint('#aaa69b'));
  for(let i=0;i<6;i++)plane(b,s,i*s.length/6+.039,(i+1)*s.length/6-.042,.195,3.116,.139,paint(i%2?'#c8c4be':'#bab7ab'));
  for(const q of [s,a,rear])block(b,q,-.022,q.length+.022,3.468,3.708,-.031,.125,paint('#966654'));
  light(c,a,5.911,1.137,.751,1.397,1,4,ivory,.02,true);
  const hood=(u,d)=>a.point(u,3.858+1.124*u/L,d);
  b.quad(hood(-.285,.308),hood(L,.308),hood(L,-9.61),hood(-.285,-9.61),paint('#77889a'));
  for(const d of [0,-9.24]){
    b.face(hood(0,d),hood(L,d),a.point(L,3.747,d),paint('#68564a'));
    b.face(hood(0,d),a.point(L,3.747,d),a.point(0,3.747,d),paint('#68564a'));
  }
  for(let i=0;i<18;i++)beam(b,hood(-.262,.297-i*.579),hood(L,.297-i*.579),.035,.063,zinc);
  beam(b,hood(-.272,.31),hood(-.272,-9.61),.148,.172,metal);
  gate(c,rear,rear.length*.681,.163,3.183,2.918,'#343a40');
  apron(c,rear,[[3.078,0],[6.799,0],[6.823,2.51],[3.127,2.66]],'#968b7b');
  const shut=([i,j,k,l],color,cold)=>{
    const rr=[r[i],r[j],r[k],r[l]],height=3.081;
    const [fl,front,fr]=solid(c,rr,Y,height,color,'plaster',.168,'#777266');
    const lip=u=>front.point(u,height+.036,.251),high=u=>front.point(u,height+.397,-1.978);
    b.quad(lip(-.167),lip(front.length+.165),high(front.length+.165),high(-.167),paint(cold?'#7b5147':'#786d5e'));
    for(const side of [fl,fr]){
      const left=side===fl;
      b.face(side.point(0,height),side.point(side.length,height),side.point(left?0:side.length,height+.426),paint(color));
      if(!cold||side===fl)light(c,side,side.length/2,.966,.882,1.292,2,2,trim,.006,true);
    }
    const m=front.length/2;
    if(cold){
      siding(c,front,0,front.length,.171,height,color,.139);
      const y=threshold(c,fr,.955,1.348);
      entry(c,fr,.955,y,.866,2.088,'#657379',0,false);
    }else{
      for(const u of [.543,front.length-.543])light(c,front,u,.533,.869,2.199,2,5,'#90756a',0,true);
      entry(c,front,m,threshold(c,front,m,2.438),1.713,2.281,'#77463d',0,false);
      for(let t=1.102;t<front.length-1.064;t+=.21)plane(b,front,t,t+.014,.186,height,.022,paint('#644138'));
    }
  };
  shut([0,1,2,3],'#794e44',false);shut([4,5,6,7],'#9aa5ac',true);
  const mid=11.887,y=threshold(c,back,mid,2.879,1.245);
  entry(c,back,mid,y,1.351,2.186,'#865b36',.063,false);
  pitched(c,back,mid-1.957,mid+1.967,1.673,3.208,.536,'#aa5145');
  for(const dx of [-1.671,1.671])pole(c,back,mid+dx,1.491,2.784,'#95723b',.096);
  plaque(c,back,mid+1.245,2.093,.139,'Клубная 47',.963,.336,'#365370');
  apron(c,back,[[mid-1.852,0],[mid+1.863,0],[mid+1.888,3.103],[mid-1.928,3.094]],'#a29883');
  fence(c,f,-.167,5.311,9.529,'#796450',true);
  fence(c,f,7.776,18.393,9.529,'#756755',true);
  fence(c,f,21.37,26.81,9.529,'#78624b',true);
  fence(c,back,1.483,9.467,2.386,'#817565',true);
  drain(c,back,21.211,.226,H,steel);
}

// «Лисий Лог». Веранда стоит под продолжением левого ската.
// Вблизи видны венцы сруба и торцы выступающих брёвен.
function logSkin(c,f,floor,eave,rise=0){
  const W=f.length;
  c.detail(q=>{
    for(let i=0;i<36;i++){
      const y=floor+i*.232;
      if(y>=eave+rise-.048)break;
      const off=rise?Math.max(0,(y+.102-eave)/rise*W*.5):0;
      if(off>=W/2)break;
      const oak=i%4===1?'#a26539':i%4===3?'#a97345':'#955d35';
      const rows=[[0,.019],[.05,.072],[.149,.086],[.213,.05],[.23,.012]];
      for(let j=0;j<4;j++){
        const [a,d]=rows[j],[b,v]=rows[j+1];
        q.quad(f.point(off,y+a,d),f.point(W-off,y+a,d),f.point(W-off,y+b,v),f.point(off,y+b,v),
          tone(oak,[.63,.91,1.138,.72][j]));
      }
      for(const u of [0,W,W*.428]){
        if(u<off||u>W-off)continue;
        const p=(a,d)=>f.point(u+.124*Math.cos(a*Math.PI/4),y+.117+.119*Math.sin(a*Math.PI/4),d);
        for(let j=0;j<8;j++){
          q.face(f.point(u,y+.117,.172),p(j,.172),p(j+1,.172),paint(i%2?'#583523':'#65391e'));
          q.quad(p(j,0),p(j+1,0),p(j+1,.17),p(j,.17),paint('#603821'));
        }
      }
    }
  });
}
function lodge(c,r){
  const b=c.b,logs='#a56c3d',roof='#5f5048',dark=paint('#57321f');
  const Y=levels(c.at,r).hi-.693,room=[r[3],mix(r[3],r[0],.796),mix(r[2],r[1],.796),r[2]];
  const [front,porch,rear,wall]=solid(c,room,Y,4.949,logs,'plaster',.743,'#9a9386');
  const H=4.949,rise=3.318,W=front.length,span=porch.length;
  for(const [i,s] of [front,rear].entries()){
    const m=s.length*.5;
    b.face(s.point(0,H),s.point(m,H+rise),s.point(s.length,H),paint(logs));
    logSkin(c,s,.755,H,rise);
    for(const [j,u] of [1.741,5.861].entries()){
      for(let k=0;k<2;k++){
        const w=j?2.007:k?.838:1.527,h=k?1.179:1.373,y=k?4.443:1.704;
        block(b,s,u-w/2-.113,u+w/2+.113,y-.103,y+h+.115,.061,.133,dark);
        light(c,s,u,y,w,h,j?3:k?1:2,2*j+i+k,trim,.129);
      }
    }
  }
  for(const s of [porch,wall])logSkin(c,s,.755,H);
  const ridge=(v,d)=>front.point(v,H+rise-Math.abs(v-W*.5)*rise/(W*.5),d);
  for(const edge of [-.59,W+2.575]){
    const edgePoint=d=>ridge(edge,d),top=d=>ridge(W*.5,d);
    b.quad(edgePoint(.575),top(.575),top(-span-.575),edgePoint(-span-.575),paint(roof));
    for(const d of [.564,-span-.526])beam(b,edgePoint(d),top(d),.219,.243,slate);
    beam(b,edgePoint(.615),edgePoint(-span-.61),.178,.173,dark);
    c.detail(q=>{
      for(let d=.43;d> -span-.55;d-=.396)beam(q,edgePoint(d),top(d),.035,.044,paint('#725d51'));
      for(let d=.34;d> -span-.38;d-=1.455){
        const under=v=>{const q=ridge(v,d);q[1]-=.172;return q;};
        beam(q,under(edge),under(W*.5),.126,.19,dark);
      }
    });
  }
  beam(b,ridge(W*.5,.601),ridge(W*.5,-span-.598),.193,.152,metal);
  block(b,porch,-.047,span+.042,-1.5,.735,-.067,2.115,paint('#989487'));
  for(let j=0;j<12;j++)block(b,porch,-.056,span+.032,.733,.796,.172*j,.172*j+.162,paint('#855432'));
  for(let i=0;i<=5;i++){
    const [x,,z]=porch.point(i*span/5,.711,1.866);
    shell(b,x,z,Y+.745,Y+3.412,.111,.102,paint('#915227'),10);
  }
  beam(b,porch.point(-.21,3.299,1.873),porch.point(span+.209,3.299,1.873),.163,.205,dark);
  block(b,porch,.861,2.053,.779,3.033,.108,.214,dark);
  plane(b,porch,.927,1.985,.811,2.966,.234,paint('#c3c4bf'));
  block(b,porch,1.796,1.829,1.696,1.976,.232,.311,metal);
  for(const v of [4.272,8.227])light(c,porch,v,1.793,1.25,1.238,2,Math.floor(v),trim,.131);
  steps(c,front,W+1.047,.796,1.923,0,.451);
  // Под крыльцом и у лавки оставляем свободный проход вдоль Трактовой.
  c.collision.insert([room]);
  c.collision.flight?.(porch,0,span,2.103,.28,.792,.158,1);
  apron(c,front,[[.986,.031],[W+2.163,.031],[W+2.93,3.152],[W+2.312,4.196],[2.295,3.471],[1.021,1.171]],'#a69b8c');
  bench(c,front,4.53,.677,2.867,'#734d37',false);
  const q=ground(c,front,1.162,.757);
  block(b,front,.609,1.737,q-.207,q+.717,.333,1.076,paint('#835437'));
  plane(b,front,.972,1.362,q+.157,q+.591,1.087,shadow);
  b.face(front.point(.612,q+.712,1.072),front.point(1.165,q+1.246,1.072),front.point(1.735,q+.712,1.072),paint('#825133'));
  for(const k of [-1,1]){
    const t=1.163+k*.663;
    b.quad(front.point(t,q+.637,.236),front.point(t,q+.637,1.194),front.point(1.163,q+1.276,1.194),front.point(1.163,q+1.276,.236),paint('#754a3f'));
  }
  // Небольшая поленница рядом с печной трубой.
  const y=ground(c,wall,2.627,.249);
  block(b,wall,.683,4.219,y-.237,y+1.677,.081,.477,paint('#6b4e37'));
  c.detail(q=>{
    for(let j=0;j<12;j++)for(let i=0;i<17;i++){
      const u=.699+i*.207+(j%2)*.069,t=y+j*.142;
      plane(q,wall,u,u+.188,t,t+.119,.486,paint(['#c39868','#ba8656','#8e6a49','#d1ac7c'][(i+3*j)%4]));
    }
  });
  beam(b,wall.point(5.112,.892,.176),wall.point(5.112,6.361,.176),.126,.148,metal);
  beam(b,wall.point(5.112,.904,.203),wall.point(5.112,2.972,.203),.23,.22,zinc);
}

const forms={
  '231552026':market, '230985289':virazh,
  '400379899':(c,r)=>brickHouse(c,r,true),
  '336519980':(c,r)=>kiosks(c,r,false), '396832187':(c,r)=>kiosks(c,r,true),
  '336519990':(c,r)=>brickHouse(c,r,false),
  '336520009':cafe, '231589660':clinic, '231552012':lodge,
  '229836254':post, '336520042':blackSea
};
export const foxShopIds=new Set(Object.keys(forms));
export function foxShopModel(c,key,ring){
  forms[key](c,ring);
}

// Освободить только входной путь почты и площадку между магазином и остановкой.
export function keepFoxShopTree(x,z){
  if(x> -2368&&x< -2346&&z> -1613.14&&z< -1604.76)return false;
  if(x> -2285&&x< -2271&&z> -1978&&z< -1964)return false;
  return true;
}
// В исходной выгрузке конец ограды перерезал подъезд к бывшему кафе.
// Сохраняем линию участка до границы площадки на снимке.
export function fitFoxShopFence(record){
  const q=record[3];
  if(q.length===6&&q[2]===-2418.4&&q[3]===-1620&&q[4]===-2454.8&&q[5]===-1587.8){
    q[4]=-2446.45;q[5]=-1595.19;
  }
}
