// ЧМЗ. Описание доменного цеха (2006–2007), RU2365650C1 (существующая схема).
// Расстановка оборудования в пролётах и типы вагонов — реконструкция.
import { Color } from 'three';
import { beam, disc, pipe, railing, shell } from './plant.js';
import { track, underframe } from './plant_shops.js';

const paint = x => new Color(x);
const steel = paint('#574e46'), worn = paint('#928377'), red = paint('#8c4e37');
const iron = paint('#363333'), dark = paint('#282627'), rope = paint('#312c29');
const ochre = paint('#c58b38'), sun = paint('#dca34b'), oxide = paint('#8f5d36');
const green = paint('#3c7969'), faded = paint('#6d8c7c'), trim = paint('#b04b30');
const concrete = paint('#a79c8a'), dust = paint('#776b61'), glass = paint('#35494d');
const lamp = paint('#ffe9aa'), ivory = paint('#d9c59a'), stone = paint('#53504f');
const along = (x,y,k) => x + k*(y-x);
const plan = ([x,,z]) => [x,z];

function frame([x,z],[X,Z],grade,sign=1) {
  const len=Math.hypot(X-x,Z-z), dx=(X-x)/len, dz=(Z-z)/len;
  return (s,q,h=0)=>[x+dx*s-sign*dz*q,grade+h,z+dz*s+sign*dx*q];
}
function carriage(line,t) {
  const a=line.point(t-3.3), b=line.point(t+3.3);
  const o=plan(line.point(t));
  const p=frame(o,[o[0]+b[0]-a[0],o[1]+b[2]-a[2]],.5*(a[1]+b[1]));
  return (s,q,h=0)=>p(s,q,h+s*(b[1]-a[1])/6.6);
}
function kit(batch,p) {
  const bar=(a,b,w,h,c)=>beam(batch,p(...a),p(...b),w,h,c);
  const box=(s,q,y,l,w,h,c)=>bar([s-l/2,q,y+h/2],[s+l/2,q,y+h/2],w,h,c);
  const tube=(a,b,r,c,n=7)=>pipe(batch,[p(...a),p(...b)],r,c,n,true);
  const panel=(a,b,c,d,fill)=>batch.quad(p(...a),p(...b),p(...c),p(...d),fill);
  const drum=(s,q,y,h,r,c,t=r,n=14)=>{
    const [x,Y,z]=p(s,q,y);
    shell(batch,x,z,Y,Y+h,r,t,c,n);
    disc(batch,x,z,Y+h,t,c,n);
    disc(batch,x,z,Y,r,c,n);
  };
  return {bar,box,tube,panel,drum};
}

// Двухчелюстной грейфер. Пальцы тяг соединяют нижнюю траверсу с обеими щеками.
function grab(batch,p,s,q,h,head,gap=0) {
  const {box,bar,tube,panel}=kit(batch,p);
  const v=(x,y,z)=>[s+x,q+y,h+z];
  for (const d of [-1,1]) {
    const outline=[[gap,.02],[gap+.39,.08],[gap+.72,.3],[gap+.91,.65],
      [gap+.93,1.04],[gap+.20,1.04]];
    const at=(i,f)=>v(d*outline[i][0],f*.73,outline[i][1]);
    for (let i=0;i<4;i++) panel(at(i,1),at(i+1,1),at(i+1,-1),at(i,-1),i%2?steel:red);
    for (const f of [-1,1]) {
      for (let i=0;i<4;i++) batch.face(p(...at(5,f)),p(...at(i,f)),p(...at(i+1,f)),d>0?oxide:red);
      bar(at(4,f),at(5,f),.1,.11,worn);
      bar(at(4,f),v(d*.18,f*.54,2.12),.115,.115,steel);
      bar(at(5,f),v(-d*.16,f*.57,1.32),.11,.12,iron);
      tube(v(d*(gap+.82),f*.68,.95),v(d*(gap+.82),f*.82,.95),.105,worn);
    }
    for (const f of [-.55,-.18,.18,.55]) box(s+d*(gap+.05),q+f,h-.07,.24,.13,.13,worn);
    tube(v(.22*d,0,1.34),[s+d*.29,q,head],.029,rope,5);
    tube(v(0,.41*d,2.15),[s,q+d*.46,head],.033,rope,5);
  }
  box(s,q,h+1.23,.55,1.29,.21,iron);
  box(s,q,h+2.03,.52,1.24,.25,red);
  tube(v(0,-.34,2.13),v(0,.34,2.13),.21,iron,10);
}

// Подкрановые пути по обеим сторонам пролёта. Связей поперёк колеи у земли нет.
function runway(batch,p,left,right,start,step,n,top) {
  const {box,bar}=kit(batch,p);
  const end=start+step*n;
  for (const q of [left,right]) {
    for (let i=0;i<=n;i++) {
      const s=start+step*i;
      box(s,q,-.52,.8,.72,.91,concrete);
      box(s,q,.36,.51,.44,top-1.05,steel);
      box(s,q,.4,.55,.49,1.45,concrete);
      box(s,q,top-.92,1.14,.65,.23,iron);
      for (const d of [-1,1]) {
        if (i+d<0 || i+d>n) continue;
        bar([s,q,top-2.17],[s+d*1.47,q,top-.7],.14,.16,steel);
      }
      if (i===0 || i===n) box(s,q,top,.34,.47,.44,trim);
    }
    const L=end-start+.97, mid=(start+end)/2;
    box(mid,q,top-.72,L,.28,.56,red);
    for (const y of [top-.78,top-.22]) box(mid,q,y,L,.55,.1,steel);
    box(mid,q,top-.12,L,.13,.12,worn);
  }
}

// Один мост с двумя главными балками, тележкой, кабиной и площадкой обслуживания.
function bridge(batch,p,s,left,right,q,y,fill) {
  const {box,bar,tube}=kit(batch,p);
  const span=right-left, m=(left+right)/2;
  for (const rail of [left,right]) {
    box(s,rail,y+.21,4.24,.68,.48,steel);
    for (const i of [-1,1]) tube([s+i*1.69,rail-.24,y+.29],[s+i*1.69,rail+.24,y+.29],.295,iron,10);
  }
  for (const d of [-1,1]) {
    const a=s+d*1.14;
    box(a,m,y+.34,.36,span+.21,.96,fill);
    box(a,m,y+.26,.51,span+.25,.12,oxide);
    box(a,m,y+1.23,.49,span+.32,.1,sun);
    for(let k=0;k<=10;k++) box(a+d*.18,left+span*k/10,y+.36,.095,.13,.9,oxide);
    box(a,m,y+1.33,.09,span,.09,iron);
    box(s,q+d*.85,y+1.42,2.69,.21,.26,steel);
    bar([s+d*.69,q-.81,y+1.59],[s+d*.69,q+.81,y+1.59],.18,.28,red);
    tube([s+d*.36,q-.74,y+1.72],[s+d*.36,q+.74,y+1.72],.245,iron,12);
  }
  box(s+1.8,m,y+.38,.87,span-.2,.13,steel);
  railing(batch,[p(s+2.15,left,y+.51),p(s+2.15,right,y+.51)],ochre);
  // Кабина над свободным коридором, сбоку от бункеров.
  const c=left+span*.49;
  box(s+1.29,c,y-1.97,1.47,1.6,.72,fill);
  box(s+1.29,c,y-1.25,1.44,1.56,1.45,glass);
  box(s+1.29,c,y+.19,1.65,1.81,.12,steel);
  for(const a of [-.72,.72]) for (const b of [-.78,.78]) box(s+1.29+a,c+b,y-1.26,.09,.09,1.5,fill);
  box(s+1.29,c,y-2.07,1.64,1.7,.13,iron);
  box(s+1.29,c,y-.94,1.52,1.64,.068,oxide);
  for (const d of [-1,1]) {
    box(s+1.29+d*.73,c,y-1.25,.095,.06,1.44,oxide);
    box(s+1.29,c+d*.79,y-1.25,.061,.09,1.44,oxide);
    box(s+1.29,c+d*.56,y-2.15,.43,.31,.09,lamp);
  }
  for(const a of [-1,1]) {
    box(s+1.14*a,c,y+.77,.4,1.56,.26,ivory);
    for(const end of [left+1,right-1]) for(let k=0;k<3;k++) {
      const v=end-.41+k*.31;
      bar([s+1.33*a,v-.19,y+.41],[s+1.33*a,v+.19,y+1.18],.044,.15,iron);
    }
  }
  return y+1.64;
}

// Неровные откосы раздельных штабелей и навал в приёмных бункерах.
function heap(batch,p,s,q,y,l,w,h,fill,seed) {
  const edge=[], crest=[];
  for(let i=0;i<14;i++) {
    const a=i*Math.PI/7, k=.88+.10*Math.cos(i*7+seed);
    edge.push(p(s+l*k*Math.sin(a),q+w*k*Math.cos(a),y));
    crest.push(p(s+l*(.59*Math.sin(a)+.08*Math.cos(seed)),q+w*.21*Math.cos(a),y+h*(.82+.16*Math.sin(i*2+seed))));
  }
  const top=p(s+.17*l,q,y+h);
  for(let i=0;i<14;i++) {
    const j=(i+1)%14, shade=fill.clone().multiplyScalar(.85+.13*Math.sin(seed+i));
    batch.quad(edge[i],edge[j],crest[j],crest[i],shade);
    batch.face(crest[i],crest[j],top,fill);
  }
}

function yardCrane(batch,p) {
  const {box,tube,drum,bar}=kit(batch,p);
  underframe(batch,p,8.14,2,trim,true);
  box(0,0,1.39,8.06,3,.17,red);
  drum(0,0,1.56,.34,1.47,iron);
  box(.43,0,1.9,6.52,3.04,.33,steel);
  box(1.04,0,2.23,5.14,2.93,2.17,green);
  box(3.22,0,2.22,1.08,3.06,1.01,steel);
  box(1.06,0,4.4,5.23,2.97,.15,faded);
  box(1.44,0,4.55,3.59,2.27,.18,green);
  tube([2.45,.83,4.63],[2.45,.83,5.23],.11,iron);
  box(-2.34,-.96,2.21,1.87,1.25,.91,green);
  box(-2.34,-.96,3.12,1.83,1.22,1.27,glass);
  box(-2.26,-.96,4.39,2.36,1.41,.19,green);
  for(const q of [-1.57,-.35]) for(const s of [-3.24,-2.12,-1.48]) box(s,q,3.1,.075,.076,1.33,faded);
  for (const d of [-1,1]) {
    box(1,d*1.47,2.46,5.21,.06,.085,trim);
    box(1.96,d*1.48,2.81,1.24,.04,1.36,iron);
    for(let i=0;i<7;i++) box(1.96,d*1.51,2.85+i*.18,1.25,.055,.074,faded);
    box(-.53,d*1.474,3.34,1.38,.07,.86,glass);
    box(-.5,d*1.51,3.34,.055,.055,.86,faded);
    box(.46,d*1.49,2.64,.72,.07,.41,red);
    box(.46,d*1.53,2.78,.54,.053,.09,ivory);
    for (const s of [-3.18,3.17]) box(s,d*1.5,1.05,.67,.2,.54,steel);
    bar([1.45,d*.86,4.5],[.12,d*.63,5.5],.15,.13,steel);
    bar([-.92,d*.63,4.5],[.12,d*.63,5.5],.15,.13,steel);
  }
  tube([.12,-.84,5.5],[.12,.84,5.5],.2,iron);
  // Пята смещена относительно кабины. Сужающийся оголовок над осью полувагона.
  const head=11.15, reach=-13.33;
  const node=(i,d,f)=>{
    const t=i/9, r=.39+.21*Math.sin(t*3.14);
    return [along(-2.43,reach,t)+.63*r*f,along(.59,0,t)+r*d,along(2.66,head,t)+.79*r*f];
  };
  for(const d of [-1,1]) {
    for (let i=0;i<9;i++) {
      const v=i%2===0?1:-1;
      for (const f of [-1,1]) bar(node(i,d,f),node(i+1,d,f),.103,.103,iron);
      bar(node(i,d,v),node(i+1,d,-v),.065,.065,steel);
      bar(node(i,v,d),node(i+1,-v,d),.064,.064,steel);
      bar(node(i,d,1),node(i,d,-1),.066,.066,iron);
    }
    tube([.12,.62*d,5.55],node(9,d,1),.034,rope,5);
    tube([-1.29,.53*d,4.49],node(9,d,-1),.035,iron,5);
  }
  tube([reach,-.49,head],[reach,.49,head],.36,trim,12);
  grab(batch,p,reach,0,3.21,head);
}

function externalStore(batch,details,ground,line) {
  const p=carriage(line,55.3);
  const yard=frame(plan(p(0,0)),plan(p(1,0)),ground(...plan(p(0,-12))));
  const {box}=kit(batch,yard);
  box(0,-11.35,-.22,47,16,.31,dust);
  for(const s of [-23,0,23]) box(s,-11.6,-.21,.42,15.3,1.91,concrete);
  box(0,-19,-.16,46,.47,2.15,concrete);
  for(const d of [-1,1]) {
    const c=d>0?concrete:stone;
    heap(batch,yard,d*11.4,-12.53,.085,11.32,6.19,4.32,c,4+d);
    heap(batch,yard,d*14,-8.61,.08,6.86,4.05,2.85,c,7+d);
  }
  details.add(p(0,0),near=>yardCrane(near,p));
}

function hopper(batch,p,s,q,y,h,l,w,fill) {
  const {box,panel}=kit(batch,p);
  const v=(d,f,top)=>[s+d*(top?l/2:.51),q+f*(top?w/2:.49),top?y+h:y];
  for(const d of [-1,1]) {
    panel(v(d,-1,0),v(d,1,0),v(d,1,1),v(d,-1,1),oxide);
    panel(v(-1,d,0),v(1,d,0),v(1,d,1),v(-1,d,1),fill);
    box(s+d*l/2,q,y+h-.16,.14,w+.1,.2,steel);
    box(s,q+d*w/2,y+h-.16,l,.14,.2,steel);
  }
  box(s,q,y-.29,1.05,1.02,.31,iron);
}

function belt(batch,p,a,b) {
  const {bar,tube}=kit(batch,p);
  const len=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const dx=(b[0]-a[0])/len, dz=(b[1]-a[1])/len;
  const v=(t,d,h)=>[along(a[0],b[0],t)-dz*d,along(a[1],b[1],t)+dx*d,along(a[2],b[2],t)+h];
  bar(a,b,1.05,.12,dark);
  for (const d of [-.62,.62]) bar(v(0,d,-.16),v(1,d,-.16),.14,.3,red);
  const n=Math.ceil(len/1.67);
  for(let i=0;i<=n;i++){
    tube(v(i/n,-.67,-.11),v(i/n,.67,-.11),.113,worn,7);
    if (i%3===0) for(const d of [-.58,.58]) {
      const t=v(i/n,d,-.21);
      bar([t[0],t[1],0],t,.1,.12,steel);
    }
  }
}

function agglomeration(batch,details,ground,line) {
  const p=frame([-271.399,-560.6186],[-314.6525,-636.4501],ground(-281,-579));
  const inner=-11.68, outer=8.63, y=7.09;
  runway(batch,p,inner,outer,1.55,6.34,6,y);
  const {box}=kit(batch,p);
  box(21.5,-5.87,-.22,41.3,14.31,.32,dust);
  // Подъём со второго полувагона и раскрытие над седьмым бункером.
  const s=13.26, car=line.point(line.project(plan(p(s,6.1))).s);
  const q=Math.hypot(car[0]-p(s,0)[0],car[2]-p(s,0)[2]);
  details.add(p(20,0),near=>{
    const {box,bar,tube}=kit(near,p);
    const head=bridge(near,p,s,inner,outer,q,y,ochre);
    grab(near,p,s,q,car[1]-p(s,0)[1]+3.21,head,.11);
    const second=32.7;
    grab(near,p,second,-8,4.76,bridge(near,p,second,inner,outer,-8,y,ochre),.57);
    // Подкрановый пролёт. Сборная лента под течками всех восьми дозаторов.
    belt(near,p,[40.2,-8,.72],[-4.89,-8,.72]);
    const burden=[concrete,stone,red,iron,dust,red,stone,iron];
    for (let i=0;i<8;i++) {
      const s=3.3+i*4.9;
      hopper(near,p,s,-8,1.69,2.39,4.36,4.16,i%2?red:steel);
      box(s,-8,3.89,3.94,3.75,.048,burden[i]);
      heap(near,p,s,-8,3.93,1.94,1.83,.3+i%3*.11,burden[i],i);
      box(s,-8,1.12,1.66,1.23,.31,red);
      tube([s,-8.8,1.3],[s,-6.79,1.3],.21,steel);
      box(s,-6.62,1.08,.64,.55,.49,green);
      for (const d of [-1,1]) {
        const q=-8+d*1.85;
        box(s,q,3.54,4.91,.25,.31,iron);
        for (const f of [-1,1]) {
          box(s+1.88*f,q,0,.24,.25,3.6,steel);
          bar([s,q,1.19],[s+1.88*f,q,3.52],.105,.12,steel);
        }
      }
    }
    // Смеситель и подъём в начало существующей галереи к агломашине.
    box(-4.9,-8,.07,3.2,3.7,1.31,steel);
    tube([-4.9,-6.13,1.7],[-4.9,-10.42,1.7],1.29,red,16);
    for (const q of [-6.77,-9.81]) tube([-4.9,q,1.7],[-4.9,q-.27,1.7],1.36,iron,16);
    belt(near,p,[-4.9,-10.24,1.24],[-4.96,-18.18,4.74]);
  });
}

// Застывшие колоды с обломанными кромками. Площадка под магнит остаётся плоской.
function slag(batch,p,s,q,y,r,h,seed) {
  const top=p(s,q,y+h), foot=p(s,q,y);
  const v=(i,upper)=>{
    const a=i*Math.PI/6, k=r*(.88+.09*Math.sin(i*17+seed))*(upper ? .81 : 1);
    return p(s+Math.cos(a)*k,q+Math.sin(a)*k,y+(upper?h:0));
  };
  for(let i=0;i<12;i++) {
    const a=v(i,true), b=v(i+1,true);
    batch.quad(v(i,false),v(i+1,false),b,a,(i+seed)%4===0?stone:iron);
    batch.face(a,b,top,i%3?stone:steel);
    batch.face(v(i,false),v(i+1,false),foot,iron);
  }
}
function slagTrain(batch,line,center) {
  for (let i=0;i<3;i++) {
    const p=carriage(line,center-i*11.5), {box}=kit(batch,p);
    underframe(batch,p,10.93,2,red,true);
    box(0,0,1.39,10.93,2.92,.13,steel);
    for(const d of [-1,1]) {
      box(0,1.44*d,1.15,10.93,.12,.43,red);
      box(5.38*d,0,1.48,.17,2.91,.41,oxide);
      for(let j=-4;j<=4;j++) box(j*1.12,d*1.51,1.16,.11,.072,.41,worn);
    }
    for(let j=-2;j<=2;j++) if (i || j) slag(batch,p,j*2.03,j%2*.12,1.52,.98,.76+.1*((i+j)%3),j+3*i);
  }
}

function magnet(batch,p,s,q,head) {
  const {drum,box,tube}=kit(batch,p);
  const y=4.03;
  slag(batch,p,s,q,y-.89,1,.89,7);
  drum(s,q,y,.18,.81,iron);
  drum(s,q,y+.18,.37,.84,trim,.67);
  drum(s,q,y+.53,.13,.58,oxide,.48);
  for(let i=0;i<3;i++) {
    const a=i*2*Math.PI/3, dx=.65*Math.sin(a), dz=.65*Math.cos(a);
    box(s+dx,q+dz,y+.43,.16,.16,.26,steel);
    tube([s+dx,q+dz,y+.61],[s,q,y+1.65],.048,iron);
  }
  tube([s,-.25+q,y+1.87],[s,q+.25,y+1.87],.32,iron,12);
  for(const d of [-1,1]) {
    box(s,q+d*.24,y+1.59,.46,.085,.62,ochre);
    tube([s+.21*d,q,y+1.88],[s+d*.33,q,head],.035,rope,5);
  }
  pipe(batch,[p(s+.55,q,head),p(s+1.09,q,y+2.35),p(s+.91,q,y+.83),p(s+.51,q,y+.43)],.052,iron,6);
}

function breaker(batch,p) {
  const {box,bar,drum}=kit(batch,p);
  box(17.39,19.21,.09,29.9,9.25,.22,iron);
  for(const q of [14.67,23.75]) {
    box(17.39,q,.2,30.3,.29,1.55,dust);
    for(let i=3;i<33;i+=3) box(i,q,.25,.23,.48,1.53,steel);
  }
  for (let j=0;j<3;j++) for(let i=0;i<5;i++) {
    slag(batch,p,4.6+i*2.52+j*.16,16.77+j*2.46,.33,1.19,.71+(i+j)%3*.16,6*i+j);
  }
  box(19.58,18,.31,4.77,4.33,.32,worn);
  slag(batch,p,19.45,17.84,.63,1.14,.93,5);
  box(18.69,21.69,.3,2.17,2.09,.56,steel);
  bar([18.69,21.69,.83],[18.69,21.69,1.19],.52,.51,iron);
  // Копровый шар у плиты.
  const r=.68;
  for (let i=0;i<8;i++) {
    const a=i*Math.PI/8, b=(i+1)*Math.PI/8;
    drum(21.44,21.6,.31+r*(1-Math.cos(a)),r*(Math.cos(a)-Math.cos(b)),r*Math.sin(a),iron,r*Math.sin(b));
  }
  heap(batch,p,27.6,18.88,.31,5.27,4.36,2.52,stone,6);
  for (let i=0;i<26;i++) {
    const a=i*2.4,k=.49+(i%6)*.081;
    slag(batch,p,27.6+k*4.85*Math.cos(a),18.88+k*4.08*Math.sin(a),.31+1.85*(1-k),.55,.48,i);
  }
}

function crushing(batch,p) {
  const {box,tube,bar}=kit(batch,p);
  // Два спуска на общую ленту, затем подъём к поперечной ленте галереи.
  belt(batch,p,[32.47,18.84,.73],[38.5,18.84,.73]);
  for(const s of [33.48,37.47]) {
    box(s,18.84,1.14,2.41,2.28,1.63,green);
    box(s,18.84,2.69,2.7,2.66,.29,steel);
    hopper(batch,p,s,18.84,3.12,1.53,3.27,3.55,red);
    for (const d of [-1,1]) {
      for (const f of [-1,1]) box(s+1.12*d,18.84+f*.99,.04,.31,.34,1.25,iron);
      bar([s+d*.39,18.84,3.16],[s+d*1.23,18.84,4.68],2.58,.16,worn);
      const q=18.84+d*1.42;
      tube([s,q,2.13],[s,q+d*.22,2.13],.91,steel,16);
      tube([s,q,2.13],[s,q+d*.27,2.13],.68,green,16);
      tube([s,q,2.13],[s,q+d*.36,2.13],.19,iron,10);
      for(let i=0;i<3;i++) {
        const a=i*Math.PI/3, dx=.72*Math.sin(a), dy=.72*Math.cos(a);
        bar([s-dx,q+d*.29,2.13-dy],[s+dx,q+d*.29,2.13+dy],.1,.12,faded);
      }
    }
    tube([s,15.5,.84],[s,16.43,.84],.42,green,12);
    box(s,15.96,.11,1.25,1.21,.42,concrete);
    for (const h of [-.19,.19]) bar([s+h,16.44,.84],[s+h,17.05,2.13],.097,.11,iron);
  }
  // Ковшовый подъём на участке, где не хватает длины для наклона ленты.
  box(39.46,18.84,.03,1.82,1.78,5.16,steel);
  for(const s of [38.88,40.04]) box(s,18.84,.38,.53,1.87,4.89,red);
  tube([39.46,17.74,5.02],[39.46,19.97,5.02],.79,iron,12);
  belt(batch,p,[39.97,18.84,4.68],[44.76,18.84,5.1]);
  box(44.76,18.84,4.29,1.71,1.44,.69,red);
  belt(batch,p,[44.76,18.84,4.26],[44.76,26.17,5.61]);
  box(36.62,21.83,3.43,9.74,1.44,.19,steel);
  railing(batch,[p(31.78,22.44,3.62),p(41.44,22.44,3.62)],ochre);
  for (const s of [32.11,36.62,40.99]) box(s,22.21,.05,.19,.24,3.41,iron);
  for (let j=0;j<17;j++) box(41.58+.26*j,21.83,3.46-j*.208,.29,1.26,.15,worn);
  for (const q of [21.23,22.43]) {
    bar([41.5,q,3.39],[45.92,q,.04],.12,.17,steel);
    bar([41.47,q,4.67],[45.86,q,1.13],.076,.084,ochre);
    for (let i=0;i<=16;i+=4) box(41.58+.26*i,q,3.42-.208*i,.071,.071,1.21,ochre);
  }
}

function slagStore(batch,details,ground,line,depth) {
  const p=frame([-431.5,-727.3],[-418.7,-704.7],ground(-423.95,-731.58),-1);
  const s=16.6,q=8.68;
  const {box,bar}=kit(batch,p);
  box(36,12.95,-.21,71.85,25.47,.29,dust);
  // Маркировка кромок железнодорожных ворот.
  for(const a of [q-3.36,q+3.36]) {
    box(-.533,a,.15,.16,.48,2.43,iron);
    for(let j=0;j<4;j++) bar([-.635,a-.205,.35+j*.55],[-.635,a+.205,.67+j*.55],.062,.22,ochre);
  }
  // Раздвижные створки убраны за косяки по сторонам пути.
  for (const d of [-1,1]) {
    const m=q+4.68*d;
    box(-.24,m,.16,.19,2.82,6.11,steel);
    for(let k=0;k<8;k++) box(-.37,m-1.25+k*.36,.27,.09,.078,5.86,worn);
    for(const y of [.39,3.15,5.93]) box(-.44,m,y,.085,2.82,.14,iron);
    for(const k of [0,1]) bar([-.45,m-1.29,.51+k*2.77],[-.45,m+1.29,3.13+k*2.77],.1,.14,iron);
  }
  box(-.45,q,6.54,.29,12.82,.25,steel);
  box(-.35,q,7.39,.81,3.14,.19,steel);
  box(-.62,q,7.26,.37,2.56,.13,lamp);
  const center=line.length-depth+s;
  slagTrain(batch,line,center);
  details.add(p(22,12),near=>{
    const {box,bar}=kit(near,p);
    // Ось галереи s=44.76 проходит между стойками 41.42 и 47.42.
    runway(near,p,1.24,24.67,5.42,6,10,6.87);
    const head=bridge(near,p,s,1.24,24.67,q,6.87,ochre);
    magnet(near,p,s,q,head);
    breaker(near,p);
    crushing(near,p);
    for(let i=0;i<12;i++) {
      const a=5.42+6*i;
      box(a,13,9.14,.19,25.92,.36,steel);
      for(const b of [4.18,20.85]) {
        box(a,b,8.98,.64,2.79,.16,iron);
        box(a,b,8.91,.47,2.62,.09,lamp);
      }
      for(const d of [-1,1]) {
        box(a,13+d*12.5,0,.38,.34,9.33,concrete);
        bar([a,13+d*12.5,7.85],[a,13+d*11.12,9.21],.16,.2,steel);
      }
    }
  });
}

export function unloading(batch,details,ground,site) {
  const {agloTrack,storeTrack,apronTrack,storeDepth}=site.unloading;
  const line=id=>track(site.tracks.find(t=>t.id===id).points,ground);
  externalStore(batch,details,ground,line(apronTrack));
  agglomeration(batch,details,ground,line(agloTrack));
  slagStore(batch,details,ground,line(storeTrack),storeDepth);
}