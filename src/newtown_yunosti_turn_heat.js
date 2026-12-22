// Теплосети у Чайковского, 31. Съёмка вдоль Юности, июль 2018,
// май 2019 и август 2025. У первой эстакады оставлен пролёт из civic.js.
// Вторая проходит и над основной дорогой, и над боковым проездом.
import { beam, pipe } from './plant.js';
import { block, plane, wallFrame } from './architecture.js';
import { paint, mix, metal, zinc } from './newtown_forms.js';
import { barrier } from './newtown_northyards_tools.js';
import civic from './civic.json';

const steel=paint('#7f8782'), dull=paint('#9da5a5'), collar=paint('#67635c');
const silver=paint('#bcbfba'), rust=paint('#824a36'), brick=paint('#854631');
const slab=paint('#928d83'), carbon=paint('#343735');
const add=(p,h)=>[p[0],p[1]+h,p[2]],xz=p=>[p[0],p[2]];
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

function steelPipe(b,a,d,r,tone){
  const n=Math.max(1,Math.round(Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/5.6));
  pipe(b,[a,d],r,tone,9);
  for(let i=0;i<n;i++)pipe(b,[mix(a,d,i/n),mix(a,d,(i+.022)/n)],r+.026,collar,9);
}

// Ровная ось между опорами. Подсыпка рассчитывается в точке каждой стойки.
// У тропы к боксам и на краях видимого участка трубы уходят под землю.
export function vergePipe(c,points,colour=silver,r=.245,dropA=true,dropB=true) {
  const {b,at}=c;
  const spans=[];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],d=points[i],n=Math.ceil(length(a,d)/6.4);
    for(let j=0;j<n;j++)spans.push(mix(a,d,j/n));
  }
  spans.push(points.at(-1));
  const levels=spans.map(([x,z])=>at(x,z)+.49+r);
  for(let i=1;i<spans.length;i++){
    const a=spans[i-1],d=spans[i];
    for(const t of [.25,.5,.75]){
      const [x,z]=mix(a,d,t),gap=at(x,z)+.17+r-levels[i-1]*(1-t)-levels[i]*t;
      if(gap>0){levels[i]+=gap;levels[i-1]+=gap;}
    }
  }
  let prev;
  for(const [i,[x,z]] of spans.entries()){
    const h=levels[i],p=[x,h,z];
    if(i)steelPipe(b,prev,p,r,i%6===4&&colour===silver?dull:colour);
    if((!i&&dropA)||(i===spans.length-1&&dropB)){
      pipe(b,[[x,at(x,z)-r,z],add(p,.04)],r,colour,9,true);
    }else if(i||dropA){
      beam(b,[x,at(x,z)-.11,z],add(p,-r-.07),.32,.47,slab);
      beam(b,[x-.31,h-r-.035,z],[x+.31,h-r-.035,z],.61,.14,steel);
    }
    prev=p;
  }
  // Не давать пешеходу идти сквозь низкую трубу.
  for(let i=1;i<points.length;i++)barrier(c,points[i-1],points[i],r*2);
  return prev;
}

function branch(c){
  const {b,at,civicAt}=c;
  const {span:[a,d],roadSpan,clearance}=civic.boiler.heatBridge;
  const f=wallFrame(a,d,0);
  // Повтор отметки низа существующей обшивки над полосами движения.
  let datum=-Infinity;
  for(let u=roadSpan[0];u<=roadSpan[1]+.01;u+=.2)
    for(const q of [-.94,0,.94])datum=Math.max(datum,civicAt(...xz(f.point(u,0,q))));
  const x0=xz(f.point(58.6,0,1.22));
  const end=vergePipe(c,[[682.8,2426.6],[699,2440.1],[723.45,2450.15],
    [744.1,2473.8],[769.6,2503.6],[792.8,2524.5],[813.5,2542.8],x0],silver,.25,true,false);
  const top=f.point(58.6,datum+.81+clearance,1.22);
  steelPipe(b,end,top,.254,steel);
  pipe(b,[top,f.point(58.6,top[1],.72)],.26,silver,10);
  // Разрыв по пешеходной тропе и месту выхода с остановки.
  vergePipe(c,[[548.5,2284.7],[553.4,2293.7],[560.3,2304.7],[575.6,2323.7],
    [591.8,2336.9],[619.8,2364.1],[644.4,2386.6],[672.8,2414.2]],silver,.245,false);
  // Короткие стыки и хомуты на коробе сквозь дорогу.
  for(let s=2.7;s<f.length-.25;s+=4.25){
    const h=datum+.28+clearance;
    for(const side of [-1,1]){
      const q=.944*side;
      beam(b,f.point(s,h+.04,q),f.point(s,h+1.08,q),.038,.044,steel);
    }
    beam(b,f.point(s,h+1.116,-.93),f.point(s,h+1.116,.93),.035,.042,steel);
  }
}

function crossing(c) {
  const {b,at}=c,a=[873.6,2644.8],d=[914.7,2629.3];
  const f=wallFrame(a,d,0),L=f.length, p=f.point;
  // Проекция обеих проезжих частей и островка. Вблизи тротуара
  // консоль передаёт нагрузку на стойку за бровкой.
  let high=-Infinity;
  for(let s=0;s<L;s+=.35)for(const q of [-.72,0,.72])high=Math.max(high,at(...xz(p(s,0,q))));
  const Y=high+6.5,middle=L*.497;
  for(const u of [0,middle,L]) {
    const [x,z]=xz(p(u,0)),floor=at(x,z);
    const sides=u===0?[1]:u===L?[-1]:[1,-1];
    block(b,f,u-.39,u+.39,floor-.24,floor+.32,-.67,.67,slab);
    block(b,f,u-.32,u+.32,floor+.29,floor+.41,-.55,.55,metal);
    for(const q of [-.38,.38]){
      beam(b,p(u,floor+.39,q),p(u,Y-.28,q),.255,.27,steel);
      for(const s of sides){
        beam(b,p(u,Y-.4,q),p(u+3.36*s,Y-.4,q),.19,.24,metal);
        beam(b,p(u,Y-2.1,q),p(u+1.91*s,Y-.42,q),.134,.152,steel);
      }
    }
    for(let y=floor+.48;y<Y-.74;y+=1.23)beam(b,p(u,y,-.39),p(u,y,.39),.19,.108,steel);
    for(const s of sides)for(const a of [.26,1.99,3.22]){
      beam(b,p(u+s*a,Y-.285,-.69),p(u+s*a,Y-.285,.69),.143,.11,zinc);
    }
    barrier(c,xz(p(u,0,-.59)),xz(p(u,0,.59)),.74);
  }
  for(const side of [-1,1]){
    const q=side*.351,painted=side===1?paint('#8c6a53'):silver;
    steelPipe(b,p(-.47,Y,q),p(middle,Y,q),.248,painted);
    steelPipe(b,p(middle,Y,q),p(L+.47,Y,q),.248,painted);
    for(const u of [-.47,L+.47]){
      const leg=p(u,Y,q),entry=add(leg,at(...xz(leg))+.69-Y);
      steelPipe(b,add(leg,.03),entry,.249,painted);
      beam(b,add(leg,-.07),add(leg,.08),.41,.43,painted);
      const low=u<0?
        [[862,2645+q],[852,2645.25+q],[844.4,2645.8+q]]:
        [[915.8+q,2635.8],[916.13+q,2638.92]];
      const next=vergePipe(c,[...low.reverse(),xz(entry)],side>0?rust:collar,.224,true,false);
      if(Math.abs(next[1]-entry[1])>.08)pipe(b,[next,entry],.227,steel,8);
    }
  }
  // Пустая рама, крепления и баннер над боковым проездом.
  for(const [l,r] of [[3.1,middle-3.8],[middle+4.9,L-3.68]]){
    for(const h of [Y+.27,Y+1.48])beam(b,p(l,h),p(r,h),.05,.057,collar);
    for(let u=l;u<r;u+=2.37)beam(b,p(u,Y),p(u,Y+1.48),.054,.059,steel);
    beam(b,p(r,Y),p(r,Y+1.48),.064,.058,steel);
  }
}

function hall(c) {
  const {b,civicAt}=c,main=civic.boiler.buildings[0],ring=main.outline;
  const datum=ring.map(v=>civicAt(...v)).sort((a,b)=>a-b)[1];
  // Лицевая и северная стены. Отметки совпадают с основанием в civic.js.
  for(const i of [0,3]){
    const f=wallFrame(ring[i],ring[(i+1)%ring.length],datum);
    const L=f.length;
    block(b,f,-.16,L+.14,10.61,11.35,-.24,.19,brick);
    block(b,f,-.17,L+.16,11.27,11.42,-.28,.23,collar);
    for(const x of [.32,L-.32]){
      block(b,f,x-.31,x+.31,10.79,11.64,-.42,.23,brick);
      block(b,f,x-.36,x+.36,11.62,11.7,-.46,.29,collar);
    }
    for(const [u,y,w,h,type] of main.facades[i].windows){
      if(type==='door'||y<2)continue;
      const x=u*L;
      block(b,f,x-w/2-.12,x+w/2+.12,y-.128,y-.022,.02,.21,collar);
      block(b,f,x-w/2-.09,x+w/2+.09,y+h+.036,y+h+.207,.01,.12,
        type==='board'?slab:paint('#62493a'));
      // Верхние фрамуги и стальные импосты высоких окон.
      if(type==='steel'){
        block(b,f,x-w/2,x+w/2,y+h*.74,y+h*.74+.041,.062,.136,metal);
        for(const d of [-.25,.25])block(b,f,x+w*d-.027,x+w*d+.027,y,y+h,.06,.137,metal);
      }
    }
    if(i===0){
      block(b,f,1.15,5.36,4.99,5.21,.07,.19,steel);
      block(b,f,1.32,5.17,5.024,5.172,.19,.201,slab);
      const post=.26;
      pipe(b,[f.point(post,1.62,.245),f.point(post,10.81,.245)],.068,rust,7);
      for(let y=1.79;y<10;y+=1.44)block(b,f,.17,.34,y,y+.05,.02,.31,collar);
    }
    for(const x of [L*.22,L*.66]){
      const low=f.point(x,11.4,-.29);
      beam(b,low,add(low,.47),.07,.08,metal);
      block(b,f,x-.18,x+.18,11.75,11.92,-.32,-.072,metal);
      plane(b,f,x-.146,x+.146,11.771,11.89,-.058,silver);
    }
  }
  // Металлический короб ржавого газохода и листы в местах стыков.
  const [x,z]=civic.boiler.brickStack.center,[u,v]=civic.boiler.flue.elbow;
  const h=civicAt(x,z)+5.2, f=wallFrame([x,z],[u,v],h), l=f.length;
  for(const k of [.51,.77,.98]){
    const s=l*k;
    block(b,f,s-.049,s+.049,-.68,.67,-.678,.678,collar);
  }
  for(const side of [-1,1]){
    for(let y=-4.64;y<.7;y+=1.24)beam(b,f.point(l-.69,y,side*.685),f.point(l+.69,y,side*.685),.075,.061,carbon);
    beam(b,f.point(l+.728,-4.6,.68*side),f.point(l+.728,.68,.68*side),.071,.069,metal);
  }

}

export function yunostiHeat(c){
  branch(c);
  crossing(c);
  hall(c);
}
