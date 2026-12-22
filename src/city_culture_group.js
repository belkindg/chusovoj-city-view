// Первомайская, 11А. Дворы трёх групп. Проходы и навесы привязаны
// к снимку сверху. Положение инвентаря под кронами оценочное.
import { block, plane } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, tone, trim } from './newtown_forms.js';
import { barrier, bench, flower, frame, ground, position } from './city_culture_forms.js';
import { scuff, local } from './newtown_southyards_ground.js';
import { playStructure, sandpit } from './education_play.js';

const aqua=paint('#489c9e'),rust=paint('#b4483b'),silver=paint('#eee9cf'),oak=paint('#a56b3d');
const tones=[['#44a595','#d5bf45','#b44d46'],['#bd5245','#5d969e','#e9bf5e'],['#e3bc46','#5186b7','#488669']];
const greens=['#51773b','#3d5b37','#699344','#809e4e'].map(paint);
export function reeds(c,f,l,r,d){
  c.detail(b=>{
    // Мечевидные листья ирисов в цветнике у торца.
    for(let i=0,u=l;u<r;u+=.217,i++){
      const v=d+.059*Math.sin(i*3.38),y=ground(c,f,u,v)+.056;
      for(let j=0;j<10;j++){
        const q=j*2.399+i*.778,dx=Math.cos(q),dz=Math.sin(q);
        const h=.369+.255*Math.cos(j*.642+i)+.116;
        const p=f.point,tip=p(u+.187*dx,y+h,v+.198*dz);
        const a=p(u+.061*dx-.036*dz,y+h*.607,v+.058*dz+.035*dx);
        const t=p(u+.061*dx+.036*dz,y+h*.607,v+.058*dz-.035*dx);
        b.face(p(u,y,v),a,t,greens[j%4]);
        b.face(a,t,tip,greens[(j+1)%4]);
      }
    }
  });
}

function planter(c,f,u,d,r,col,i){
  // Выкрашенное колесо с низкой клумбой, видимое у бокового входа.
  const [x,z]=position(f,u,d),y=c.at(x,z),b=c.b,k=paint(col),N=18;
  shell(b,x,z,y-.063,y+.123,r*.972,r,k,N);
  shell(b,x,z,y+.123,y+.178,r,.92*r,tone(k,1.17),N);
  shell(b,x,z,y+.178,y+.178,r*.92,r*.65,k,N);
  shell(b,x,z,y+.178,y+.118,r*.65,r*.612,tone(k,.65),N);
  disc(b,x,z,y+.126,.628*r,paint('#67523c'),N);
  c.detail(m=>{
    for(let j=0;j<4;j++){
      const a=(j+i)*2.399;
      flower(m,f,u+.31*r*Math.cos(a),y-f.point(0,0)[1]+.113,d+.31*r*Math.sin(a),.584+i*.048,j+i);
    }
  });
}

export function groupYards(c,f){
  // Перенос в локальную систему длинного фасада. Обходит три основные
  // дорожки, включая ответвления от калитки и со стороны школы.
  const detail={add:(_,draw)=>c.detail(draw)};
  const a=f.point(0,0),b=f.point(1,0);
  const bearing=Math.atan2(b[0]-a[0],a[2]-b[2])*180/Math.PI;
  const toy=(kind,u,d,turn,scale,i)=>{
    const center=position(f,u,d),angle=bearing+turn;
    playStructure(c.b,detail,c.at,{at:center,angle,kind,swings:kind==='swings',palette:tones[i],scale},i);
    const [lo,hi,w]={slide:[-2.05,3.27,.797],climb:[-1.31,1.31,.337],swings:[-1.423,1.423,.885],
      truck:[-1.226,1.236,.501],rocker:[-1.22,1.22,.194]}[kind];
    const t=turn*Math.PI/180;
    const s=frame(f,u,d,u+Math.cos(t),d-Math.sin(t));
    barrier(c,s,lo*scale,hi*scale,-w*scale,w*scale);
    const q=local(c.at,...center,angle-90,.047);
    if(kind==='slide'){
      scuff(c.sand,q,3.386*scale,0,.421,.53,'#d8bf94');
      scuff(c.sand,q,-2.24*scale,0,.387,.548,'#c0a47d');
    }else if(kind==='swings'){
      for(const x of [-.67,.67])scuff(c.sand,q,x,0,.483,1.203,'#c3a780');
    }
  };
  for(const [i,[u,d]] of [[-10.461,9.896],[29.74,11.625],[54.938,28.102]].entries()){
    sandpit(c.b,detail,c.at,['sandbox',...position(f,u,d),bearing,i===1],i);
    barrier(c,f,u-.816,u+.816,d-.805,d+.805);
  }
  hut(c,f,-13.316,12.104);
  toy('slide',-6.816,8.961,-90,.827,0);
  toy('climb',-13.31,8.179,-90,.956,0);
  toy('rocker',-10.126,12.547,0,.968,0);
  toy('climb',23.586,11.53,-90,.946,1);
  toy('slide',29.427,14.341,0,.788,1);
  toy('rocker',29.672,8.49,0,1,1);
  toy('swings',58.786,27.32,-90,1,2);
  toy('truck',51.377,25.382,0,.972,2);
  toy('climb',55.033,31.018,0,.934,2);
  bench(c,f,-8.939,5.567,2.114,['#449880','#ecd578','#e3dcb5']);
  bench(c,f,57.421,22.603,2.143,['#458877','#c78444']);
  for(let n=0;n<6;n++){
    const [x,z]=position(f,50.511+n*.432,30.428+.238*Math.sin(n*1.45)),base=c.at(x,z);
    const k=paint(tones[n%3][n%2]),y=base+.129+.067*Math.sin(n*.6);
    shell(c.b,x,z,base-.044,y,.164,.147,k,10);
    disc(c.b,x,z,y,.147,silver,10);
  }
  planter(c,f,12.884,4.934,.423,'#348f94',0);
  planter(c,f,45.125,4.831,.407,'#a14c46',1);
  planter(c,f,-18.312,.671,.459,'#ad5149',2);
}

function hut(c,f,u,d){
  // Невысокий игровой домик возле штакетника. Вокруг окон оставлены
  // полосы окрашенной доски, открытый проём смотрит на подход к группе.
  const s=frame(f,u+.97,d+.789,u-.97,d+.789),p=s.point,b=c.b;
  const y=ground(c,s,.97,.79)+.101,t=y+1.295,h=t+.523;
  block(b,s,0,1.94,y-.283,y,0,1.578,oak);
  for(const x of [.061,1.879])for(const z of [.055,1.519])
    beam(b,p(x,y,z),p(x,t,z),.1,.1,silver);
  const front=1.521;
  for(const [l,r] of [[.06,.559],[1.38,1.88]]){
    block(b,s,l,r,y,t,front-.043,front+.043,aqua);
  }
  for(const z of [.055,front])b.face(p(.036,t,z),p(1.904,t,z),p(.97,h,z),aqua);
  for(const x of [.057,1.883]){
    for(const [a,v] of [[y,y+.623],[t-.138,t]])
      block(b,s,x-.047,x+.047,a,v,.051,1.523,aqua);
    beam(b,p(x,y+.627,.056),p(x,y+.627,1.53),.206,.045,silver);
  }
  for(const [v,t0] of [[y,y+.63],[t-.136,t]])
    block(b,s,.039,1.904,v,t0,.012,.092,aqua);
  for(const x of [-.12,2.06]){
    b.quad(p(x,t-.054,-.119),p(.97,h,-.119),p(.97,h,1.75),p(x,t-.054,1.75),rust);
    for(const k of [-.119,1.75])beam(b,p(x,t-.054,k),p(.97,h,k),.079,.077,tone(rust,.821));
  }
  barrier(c,s,0,1.94,0,1.578);
  c.detail(n=>{
    for(const x of [.56,1.38])block(n,s,x-.032,x+.032,y,t,front-.074,front+.076,silver);
    for(const x of [.15,.284,.419,1.533,1.667,1.801])
      plane(n,s,x,x+.018,y,t,front+.053,tone(aqua,.697));
    for(const x of [.051,1.889]){
      beam(n,p(x,y+.64,.794),p(x,t-.11,.794),.049,.052,silver);
      for(let q=.071;q<1.514;q+=.192){
        const z=x<.1?0:1.94;
        n.quad(p(z,y,q),p(z,y,q+.017),p(z,y+.6,q+.017),p(z,y+.6,q),tone(aqua,.722));
      }
    }
    for(let i=0;i<14;i++){
      const v=j=>p(.97+.104*Math.cos(j*Math.PI/7),t+.18+.104*Math.sin(j*Math.PI/7),front+.023);
      n.face(v(i),v(i+1),p(.97,t+.18,front+.023),trim);
    }
  });
}
