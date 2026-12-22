import * as THREE from 'three';
import { block, plane, windowAt } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import schools from './municipal.json';

// Координаты для каждого корпуса отсчитываются от середины лицевой стены.
// X направлен вправо, если смотреть на здание, глубина D — от двери во двор.
const color = value => new THREE.Color(value);
const white = color('#ebeae1'), stone = color('#ada69a'), metal = color('#505550');
const glass = color('#546872'), pale = color('#d3d0bf'), zinc = color('#919b9c');
const xz = ([x,,z]) => [x,z];
const mix = (a,b,t) => a + (b-a)*t;
const sat = t => Math.max(0,Math.min(t,1));
const smooth = t => (t = sat(t), t*t*(3-2*t));

// У обеих лестниц на ул. Ленина есть отдельный верхний тротуар.
// По краям выреза отметки совпадают с общей площадкой корпуса в education_ground.
const stairs = {
  'kaleidoscope-1': { edge:3, level:23.94, reach:12, start:7.45, run:1.9, drop:.77 },
  'kaleidoscope-2': { edge:7, level:32.27, reach:17, start:6.45, run:2.48, drop:1.07 },
};

export function kaleidoGrades(ground) {
  return Object.entries(stairs).map(([id,{edge,level,reach,start,run,drop}]) => {
    const ring = schools.find(s => s.id===id).buildings[0].outline;
    const a = ring[edge], b = ring[(edge+1)%ring.length];
    const cx = (a[0]+b[0])/2, cz = (a[1]+b[1])/2;
    const length = Math.hypot(a[0]-b[0],a[1]-b[1]);
    const ux = (a[0]-b[0])/length, uz = (a[1]-b[1])/length;
    return {
      bounds:[cx-25,cz-25,cx+25,cz+25], spacing:1,
      gradeGround(x,z,y) {
        const d = (z-cz)*ux-(x-cx)*uz;
        if (d<=0 || d>=22) return;
        const side = Math.abs((x-cx)*ux+(z-cz)*uz);
        const weight = smooth((10-side)/6) * smooth((22-d)/9);
        if (!weight) return;
        const flat = level-.015*Math.min(d,4);
        const apron = mix(y,flat,smooth((reach-d)/(reach-4)));
        const flight = flat-drop*sat((d-start)/run)-.016*Math.max(0,d-start-run);
        return {distance:-6,weight,y:mix(apron,flight,weight)};
      },
    };
  });
}

function front(model, edge, at) {
  const wall = model.walls[edge], point = (x,y,d=0) => wall.point(wall.length*.5-x,y,d);
  const grade = (x,d) => at(...xz(point(x,0,d)))-model.base;
  const ground = (x,d,up=0) => point(x,grade(x,d)+up,d);
  return { point, ground, grade };
}

function solid(c, left, right, back, outside) {
  c.collision.insert([[[left,back],[right,back],[right,outside],[left,outside]]
    .map(([x,d]) => xz(c.f.point(x,0,d)))]);
}

// На небольших уклонах горизонтальны ступени и площадки, а не низ всего крыльца.
function entrySteps({fixed,f},width,depth,n,top,paint=stone,start=.04) {
  const half = width/2, floor = f.grade(0,depth+.325*n)+.083;
  block(fixed,f,-half,half,floor-.32,top,start,depth,paint);
  for (let i=0;i<n;i++) {
    const d=depth+.325*i;
    block(fixed,f,-half,half,floor-.21,mix(top,floor,(i+1)/(n+1)),d,d+.326,paint);
  }
}

function lowerFlight({site,fixed,f,detail},width,tone) {
  const {start,run,drop} = stairs[site.id], end = start+run, half=width/2;
  const top = f.grade(0,start-.75)+.099, bottom = f.grade(0,end+.65)+.093;
  const n = Math.max(2,Math.round(drop/.155)), p=f.point;
  block(fixed,f,-half,half,top-.43,top,start-.73,start,stone);
  for (let i=0;i<n;i++) {
    const a=i/n,b=(i+1)/n, d=mix(start,end,a);
    const y=Math.max(mix(top,bottom,a),f.grade(0,d)+.12);
    block(fixed,f,-half,half,bottom-.26,y,d,mix(start,end,b)+.002,stone);
  }
  for (const x of [-half-.145,half+.145]) {
    const left=x-.145,right=x+.145;
    for (const s of [left,right]) {
      fixed.quad(p(s,bottom-.26,start),p(s,bottom-.26,end),p(s,bottom+.28,end),p(s,top+.31,start),tone);
    }
    fixed.quad(p(left,top+.31,start),p(right,top+.31,start),p(right,bottom+.28,end),p(left,bottom+.28,end),tone);
    block(fixed,f,left,right,bottom-.26,bottom+.28,end,end+.14,tone);
    block(fixed,f,left,right,top-.28,top+.31,start-.45,start,tone);
    detail.add(p(x,0,start),near => beam(near,p(x,top+.32,start),p(x,bottom+.29,end),.33,.06,pale));
  }
}

function rail(batch, p, a, b, tone, high=.90) {
  const point = (t,h) => p(mix(a[0],b[0],t),mix(a[1],b[1],t)+h,mix(a[2],b[2],t));
  const n = Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/1.37));
  for (let i=0;i<=n;i++) beam(batch,point(i/n,-.035),point(i/n,high),.047,.047,tone);
  for (const h of [.49,high]) beam(batch,point(0,h),point(1,h),.052,.051,tone);
}

function ramp({fixed,f},a,b,width,height,paint) {
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=width*.5*(b[1]-a[1])/length, dd=-width*.5*(b[0]-a[0])/length;
  const low=f.grade(...b)+.116, p=f.point;
  const A=side=>[a[0]+side*dx,height,a[1]+side*dd];
  const B=side=>[b[0]+side*dx,low,b[1]+side*dd];
  fixed.quad(p(...A(-1)),p(...A(1)),p(...B(1)),p(...B(-1)),stone);
  for (const sign of [-1,1]) {
    const left=A(sign),right=B(sign);
    fixed.quad(p(...left),p(...right),p(right[0],low-.2,right[2]),p(left[0],low-.2,left[2]),stone);
    beam(fixed,p(...left),p(...right),.088,.122,pale);
    rail(fixed,p,left,right,paint);
  }
}

function pitched(batch,f,center,half,d,back,eave,peak,wall,roof,trim) {
  const p=f.point;
  batch.face(p(center-half,eave,d),p(center+half,eave,d),p(center,peak,d),wall);
  for (const sign of [-1,1]) {
    const x=center+half*sign;
    batch.quad(p(x,eave,d+.13),p(center,peak,d+.13),p(center,peak,back),p(x,eave,back),roof);
    beam(batch,p(x,eave,d+.13),p(center,peak,d+.13),.156,.166,trim);
    beam(batch,p(x,eave,d+.14),p(x,eave,back),.137,.123,trim);
  }
}

function drain({detail,f},x,d,high,tone) {
  const p=f.point;
  detail.add(p(x,high/2,d),near=>{
    const low=f.grade(x,d)+.28;
    for (const y of [1.43,3.03,5.12]) if (low<y && y<high) beam(near,p(x,y,d-.14),p(x,y,d+.077),.156,.041,metal);
    beam(near,p(x,low,d),p(x,high-.27,d),.113,.12,tone);
    beam(near,p(x,high-.27,d),p(x,high,d+.19),.121,.125,tone);
    beam(near,p(x,low,d),p(x,low-.16,d+.23),.128,.134,tone);
  });
}

// Окантовка клумб, кустики и небольшие цветовые пятна. Каждая лунка привязана к грунту.
function border({fixed,detail,f},x,d,x1,d1,tone,flowers) {
  const p=f.ground, len=Math.hypot(x1-x,d1-d);
  const P=(t,h)=>p(mix(x,x1,t),mix(d,d1,t),h);
  const n=Math.ceil(len/1.15);
  for (let i=0;i<n;i++) beam(fixed,P(i/n,.106),P((i+1)/n,.106),.124,.137,tone);
  if (!flowers) return;
  detail.add(P(.5,0),near=>{
    const dx=(d1-d)/len*.28, dd=(x-x1)/len*.28;
    const green=color('#668144'), yellow=color('#ddac3b'), petals=color('#b45a51');
    for (let i=0;i<2*n;i++) {
      const t=(i+.5)/(2*n), [X,Y,Z]=p(mix(x,x1,t)+dx,mix(d,d1,t)+dd,.08);
      const h=Y+.16+.04*(i%3);
      shell(near,X,Z,Y-.04,h,.18,.24,green,6);
      disc(near,X,Z,h,.24,green,6);
      for (const j of [-1,1]) {
        const q=X+j*.093;
        shell(near,q,Z,h-.04,h+.095,.035,.101,(i+j)%3?yellow:petals,5);
        disc(near,q,Z,h+.095,.101,(i+j)%3?yellow:petals,5);
      }
    }
  });
}

function tub({fixed,detail,f},x,d,paint) {
  const [X,Y,Z]=f.ground(x,d,.092), leaf=color('#54754b');
  shell(fixed,X,Z,Y-.08,Y+.12,.31,.28,paint,12);
  shell(fixed,X,Z,Y+.1,Y+.34,.29,.48,paint,14);
  shell(fixed,X,Z,Y+.33,Y+.42,.5,.5,paint,14);
  disc(fixed,X,Z,Y+.42,.5,leaf,14);
  detail.add([X,Y,Z],near=>{
    for (let i=0;i<9;i++) {
      const a=i*2.4,r=.32*Math.sqrt(i/9),t=X+r*Math.cos(a),v=Z+r*Math.sin(a);
      const h=Y+.52+.047*(i%3),petals=color(['#c8584e','#f4d492','#d1778d'][i%3]);
      shell(near,t,v,Y+.41,h,.11,.145,leaf,5);
      shell(near,t,v,h,h+.08,.066,.099,petals,6);
      disc(near,t,v,h+.08,.099,petals,6);
    }
  });
}

function lamp({fixed,f},x,d) {
  const p=h=>f.ground(x,d,h), steel=color('#39413e');
  beam(fixed,p(-.08),p(.64),.19,.17,steel);
  beam(fixed,p(.6),p(4.24),.093,.092,steel);
  const [X,Y,Z]=p(4.19);
  shell(fixed,X,Z,Y,Y+.43,.185,.286,color('#e8d8b8'),4);
  shell(fixed,X,Z,Y+.43,Y+.59,.406,.051,steel,4);
  for (let k=0;k<4;k++) {
    const dx=Math.cos(k*Math.PI/2),dz=Math.sin(k*Math.PI/2);
    beam(fixed,[X+dx*.186,Y,Z+dz*.186],[X+dx*.287,Y+.45,Z+dz*.287],.036,.04,steel);
  }
}


// Ленина, 14А. Два неглубоких ризалита и решётка белой сборной ограды.
function whiteFence({fixed,f,detail},left,right,d) {
  const bays=Math.ceil((right-left)/3.25), p=(i,h)=>f.ground(mix(left,right,i/bays),d,h);
  for (let i=0;i<=bays;i++) {
    beam(fixed,p(i,-.21),p(i,1.76),.3,.32,white);
    beam(fixed,p(i,1.68),p(i,1.8),.405,.405,pale);
    if (!i) continue;
    for (const [h,t] of [[.26,.62],[1.33,.29],[1.54,.072]]) beam(fixed,p(i-1,h),p(i,h),.183,t,white);
    detail.add(p(i,.5),near=>{
      const panes=6;
      for (let j=0;j<panes;j++) {
        const a=i-1+j/panes,b=a+1/panes;
        for (const dh of [0,.31]) for (const [u,v] of [[a,b],[b,a]]) {
          beam(near,p(u,.549+dh),p(v,.88+dh),.075,.071,white);
        }
      }
    });
  }
}

function lenina14(c) {
  const {fixed,f,detail,model,site}=c, p=f.point;
  const wall=color(site.buildings[0].wall), tile=color('#7d878b'), sill=color('#f3ebd5');
  const h=model.eave;
  for (const sign of [-1,1]) {
    const centre=10.36*sign,a=centre-3.82,b=centre+3.82,depth=1.36;
    solid(c,a,b,0,depth);
    block(fixed,f,a,b,-.37,.78,-.07,depth,color('#8e7e6e'));
    block(fixed,f,a,b,.78,h,-.06,depth,wall);
    block(fixed,f,a-.12,b+.12,h-.36,h+.06,-.18,depth+.24,white);
    const top=p(centre,h+.93,-2.9);
    fixed.face(p(a-.2,h+.04,depth+.25),p(b+.2,h+.04,depth+.25),top,tile);
    for (const side of [-1,1]) {
      const s=centre+3.93*side;
      fixed.face(p(s,h+.04,depth+.25),p(s,h+.04,-2.91),top,tile);
      const x=centre+3.44*side;
      block(fixed,f,x-.347,x+.347,.69,h-.25,-.065,depth+.125,white);
      block(fixed,f,x-.39,x+.39,.27,.94,.7,depth+.19,sill);
      block(fixed,f,x-.408,x+.408,h-.64,h-.32,.68,depth+.19,white);
    }
    for (const y of [.92,3.74,7.13]) block(fixed,f,a,b,y,y+.092,depth,depth+.103,sill);
    for (const dx of [-2.05,0,2.05]) for (const y of [1.32,4.55]) {
      const x=centre+dx;
      plane(fixed,f,x-.732,x+.732,y,y+2.39,depth+.016,glass);
      detail.add(p(x,y,depth),near=>{
        windowAt(near,f,x,y,1.41,2.39,depth+.027,white,glass,{panes:2,sashes:3+Math.round(dx*.5)});
        block(near,f,x-.86,x+.86,y+2.44,y+2.56,depth,depth+.135,white);
      });
    }
    drain(c,6.09*sign,.154,h-.15,zinc);
    beam(fixed,p(sign*1.34,3.39,.09),p(sign*1.34,4.02,1.34),.116,.17,white);
    tub(c,sign*2.37,3.54,pale);
  }
  block(fixed,f,-6.54,6.54,h-.24,h-.056,-.06,.27,white);
  block(fixed,f,-1.86,1.86,3.92,4.13,-.03,1.59,pale);
  block(fixed,f,-1.97,1.97,4.12,4.26,-.04,1.74,white);
  plane(fixed,f,-.96,.96,3.02,3.35,.111,glass);
  const level=f.grade(0,.35)+.96;
  entrySteps(c,3.15,1.52,6,level);
  for (const x of [-1.53,1.53]) {
    block(fixed,f,x-.12,x+.12,-.14,level+.18,.12,1.51,stone);
    rail(fixed,p,[x,level,.22],[x,level,1.55],metal,.76);
    beam(fixed,p(x,level+.12,1.51),f.ground(x,3.58,.255),.27,.31,stone);
  }
  detail.add(p(0,3),near=>{
    const paints=['#bc4b48','#418f99','#f5ca3b','#71a33f','#507bbb','#ca6549'].map(color);
    [...'КАЛЕЙДОСКОП'].forEach((letter,i) => {
      const cx=(i-5)*.494;
      wallText(near,(x,h)=>p(cx+x,6.949+h,.098),letter,.074,paints[(i*5+3)%paints.length]);
    });
    plane(near,f,-.03,.03,level,level+2.1,.128,pale);
    for (const x of [-1,1]) {
      plane(near,f,x*.77,x*.17,1.23,2.79,.121,color('#ebe8df'));
      beam(near,p(x*.123,1.71,.171),p(x*.123,2.07,.171),.033,.032,zinc);
    }
    for (const x of [-1.53,1.53]) for (let d=.36;d<1.51;d+=.16) {
      beam(near,p(x,level+.08,d),p(x,level+.76,d),.024,.026,metal);
    }
  });
  for (const [a,b] of [[-33,-2.2],[2.2,15.35],[19.65,27]]) whiteFence(c,a,b,4.9);
  // Ряд плит образует подпорную стенку. Пологий въезд к правым воротам оставлен открытым.
  const brick=color('#a96650');
  for (const [x0,x1] of [[-27,-2.18],[2.18,14.9],[20.05,29.7]]) {
    const n=Math.ceil((x1-x0)/1.41);
    const v=(t,d,h)=>f.ground(mix(x0,x1,t),d,h);
    for (let i=0;i<n;i++) {
      const a=i/n,b=(i+1)/n;
      fixed.quad(v(a,7.66,-.3),v(b,7.66,-.3),v(b,7.66,.44),v(a,7.66,.44),brick);
      fixed.quad(v(a,7.66,.44),v(b,7.66,.44),v(b,7.98,.44),v(a,7.98,.44),pale);
      fixed.quad(v(a,7.98,.44),v(b,7.98,.44),v(b,7.98,-.23),v(a,7.98,-.23),brick);
      beam(fixed,v(a,7.92,.363),v(b,7.92,.363),.326,.095,pale);
    }
  }
  lowerFlight(c,3.74,brick);
  border(c,1.29,13.12,1.36,32.81,brick,false);
  border(c,-4.73,29.28,1.36,32.81,brick,false);
  border(c,-4.73,12.65,-4.73,29.29,pale,false);
  border(c,-4.72,12.63,2.47,11.77,pale,false);
  for (const [x,d] of [[-7.5,8.3],[4.69,8.42],[13.44,8.4],[24.9,8.4],[-3.59,17.42],[-3.59,30.56],[-3.59,45.18]]) lamp(c,x,d);
  for (const [x,d] of [[6.5,12.22],[17.7,12.22],[27.92,12.22],[2.37,33.53],[10.87,33.53],[20.07,33.53],[-1.84,48.18],[9.83,48.18],[22.54,48.18]]) {
    tub(c,x,d,color('#7c5c46'));
  }
}


// Секции на Ленина, 30 с двумя рядами сварных колец.
function rings(c,left,right,d) {
  const {fixed,f,detail}=c, paint=color('#adb5ae');
  const count=Math.ceil((right-left)/2.77);
  const p=(i,h)=>f.ground(mix(left,right,i/count),d,h);
  for (let i=0;i<=count;i++) {
    beam(fixed,p(i,-.13),p(i,1.64),.119,.12,zinc);
    if (!i) continue;
    for (const h of [.23,.52,1.19,1.5]) beam(fixed,p(i-1,h),p(i,h),.054,.059,paint);
    detail.add(p(i,1),near=>{
      for (let k=0;k<8;k++) for (const level of [.377,1.347]) {
        const center=i-1+(k+.5)/8;
        const x=mix(left,right,center/count),y=f.grade(x,d)+level;
        const vertex=(t,r=1)=>f.point(x+.060*r*(right-left)/count*Math.cos(t*Math.PI/4),y+.132*r*Math.sin(t*Math.PI/4),d);
        for (let j=0;j<8;j++) near.quad(vertex(j),vertex(j+1),vertex(j+1,.86),vertex(j,.86),paint);
      }
    });
  }
}

function lenina30(c) {
  const {fixed,detail,f,model,site}=c, h=model.eave, p=f.point;
  const peach=color(site.buildings[0].wall), crimson=color('#8a4241'), railPaint=color('#753e37');
  pitched(fixed,f,0,5.78,.59,-7.7,h-.15,h+3.17,peach,crimson,white);
  block(fixed,f,-5.86,5.86,h-.36,h-.089,-.04,.59,peach);
  for (const sign of [-1,1]) {
    const x=.702*sign;
    plane(fixed,f,x-.41,x+.41,h+.53,h+1.57,.632,glass);
    detail.add(p(x,h,.6),near=>windowAt(near,f,x,h+.53,.806,1.00,.639,white,glass,{panes:2,arch:true}));
    beam(fixed,p(5.76*sign,h-.27,.7),p(0,h+3.02,.7),.125,.116,pale);
    drain(c,5.68*sign,.124,h-.31,zinc);
    drain(c,26.89*sign,.141,h-.22,crimson);
    block(fixed,f,sign*5.46-.105,sign*5.46+.105,.55,h-.32,-.04,.13,peach);
    const a=sign*1.68;
    beam(fixed,p(a,2.21,.07),p(a,3.22,1.67),.075,.065,railPaint);
    beam(fixed,p(a,3.19,1.63),p(a,3.19,2.42),.074,.075,railPaint);
  }
  block(fixed,f,-27.59,27.59,3.69,3.8,-.032,.118,pale);
  block(fixed,f,-2.24,2.24,3.15,3.28,-.035,2.55,white);
  const azure=color('#527a97');
  block(fixed,f,-2.23,2.23,3.13,3.59,2.45,2.57,azure);
  detail.add(p(0,2),near=>{
    wallText(near,(x,y)=>p(x,3.228+y,2.592),'КАЛЕЙДОСКОП',.038,white);
    plane(near,f,-.034,.034,.613,2.86,.124,railPaint);
    for (const x of [-.128,.128]) beam(near,p(x,1.46,.172),p(x,1.82,.172),.031,.031,metal);
  });
  const top=f.grade(0,.35)+.64;
  entrySteps(c,3.4,2.04,4,top);
  ramp(c,[-1.7,1.16],[-9.57,1.16],1.38,top,railPaint);
  rail(fixed,p,[1.65,top,.1],[1.65,top,2.04],railPaint);
  rail(fixed,p,[1.65,top,2.04],[1.65,f.grade(1.65,3.34)+.14,3.34],railPaint);
  rail(fixed,p,[-1.65,top,2.04],[-1.65,f.grade(-1.65,3.34)+.14,3.34],railPaint);
  lowerFlight(c,3.32,pale);
  for (const [left,right] of [[-37,-1.14],[1.14,32]]) rings(c,left,right,29);
  for (const sign of [-1,1]) {
    const x=sign*1.14;
    for (const h of [.24,.52,1.2,1.48]) beam(fixed,f.ground(x,29,h),f.ground(x,27.93,h),.068,.066,zinc);
    beam(fixed,f.ground(x,27.93,.21),f.ground(x,27.93,1.51),.072,.069,zinc);
  }
  border(c,-20.12,6.08,-11.75,6.08,stone,true);
  border(c,5.1,6.11,13.53,6.11,stone,true);
  border(c,-2,18,-2,11,pale,true);
  border(c,2,11,2,18,pale,true);
  // Балансир с бирюзовыми ручками рядом с площадкой на старом асфальте.
  const plank=color('#dfbe56'), seat=color('#328e96');
  const [x,y,z]=f.ground(-8.32,12.62,.08);
  const a=(s,h,d)=>p(-8.32+s,y-model.base+h,12.62+d);
  for (const d of [-.27,.27]) beam(fixed,a(0,0,d),a(0,.65,d),.106,.11,metal);
  beam(fixed,a(0,.57,-.35),a(0,.57,.35),.096,.13,metal);
  beam(fixed,a(-1.73,.42,0),a(1.73,.78,0),.36,.105,plank);
  detail.add([x,y,z],near=>{
    for (const side of [-1,1]) {
      const t=side*1.15,h=.6+t*.105;
      beam(near,a(t,h,0),a(t,h+.42,0),.052,.057,seat);
      beam(near,a(t,h+.41,-.17),a(t,h+.41,.17),.055,.052,seat);
      beam(near,a(t*1.2,h+.10,0),a(t*1.46,h+.13,0),.322,.08,seat);
    }
  });
}

function rodnichok(c) {
  const {f,fixed,detail,model}=c, p=f.point;
  const teal=color('#8ba29e'), shade=color('#687278'), amber=color('#ddae5d');
  const top=f.grade(0,.35)+.64, paint=color('#7d8787');
  const h=model.eave;
  for (const sign of [-1,1]) {
    drain(c,sign*6.18,.15,h-.18,shade);
    block(fixed,f,sign*6.31-.07,sign*6.31+.07,.85,h-.27,-.02,.119,pale);
    block(fixed,f,sign*15.89-.32,sign*15.89+.32,.85,h-.27,-.02,.123,white);
  }
  for (const [a,b] of [[-16.1,-6.19],[-6.16,6.16],[6.19,16.1]]) {
    block(fixed,f,a,b,h-.24,h-.02,-.023,.311,shade);
    detail.add(p((a+b)/2,h),near=>{
      for (let x=a+.35;x<b-.2;x+=.89) beam(near,p(x,h-.386,.023),p(x,h-.209,.332),.108,.107,color('#65453a'));
    });
  }
  block(fixed,f,-2.24,2.26,top-.77,top,.015,1.83,stone);
  const foot=f.grade(-.69,3.15)+.09;
  for (let i=0;i<4;i++) block(fixed,f,-2.24,.88,foot-.12,mix(top,foot,(i+1)/5),1.825+i*.33,2.159+i*.33,stone);
  ramp(c,[1.59,1.83],[1.59,9.02],1.29,top,paint);
  rail(fixed,p,[-2.15,top,.14],[-2.15,top,1.83],paint);
  rail(fixed,p,[-2.15,top,1.83],[-2.15,foot+.03,3.15],paint);
  // Невысокий свод на сварной раме. Боковые стойки стоят на верхней площадке.
  const canopy=(k,d)=>p(2.36*k,3.075+.68*(1-k*k),d);
  for (let i=-7;i<7;i++) {
    const a=i/7,b=(i+1)/7;
    fixed.quad(canopy(a,-.03),canopy(b,-.03),canopy(b,2.13),canopy(a,2.13),shade);
    beam(fixed,canopy(a,2.13),canopy(b,2.13),.072,.066,paint);
  }
  beam(fixed,p(-2.36,3.075,2.13),p(2.36,3.075,2.13),.079,.074,paint);
  for (const side of [-1,1]) {
    beam(fixed,p(2.21*side,top,1.64),p(2.21*side,3.16,1.64),.068,.069,paint);
    beam(fixed,p(2.2*side,2.49,1.64),p(2.2*side,3.16,.53),.053,.06,paint);
    beam(fixed,p(2.2*side,3.15,1.64),p(1.07*side,3.63,1.64),.046,.044,paint);
    block(fixed,f,2.05*side-.31,2.05*side+.31,.87,3.37,.013,.049,teal);
  }
  block(fixed,f,-1.12,1.12,3.162,3.692,2.06,2.162,color('#435e7a'));
  detail.add(p(0,3),near=>{
    wallText(near,(x,y)=>p(x,3.237+y,2.183),'РОДНИЧОК',.034,color('#f1c67c'));
    wallText(near,(x,y)=>p(x,3.512+y,2.183),'ДЕТСКИЙ САД',.015,color('#e3c793'));
    plane(near,f,-.037,.037,top,top+2.2,.112,metal);
    plane(near,f,-.75,-.42,top+1.56,top+1.77,.122,white);
    block(near,f,-.2,.2,top+2.31,top+2.4,.054,.186,pale);
    for (const x of [-1.39,1.39]) plane(near,f,x-.25,x+.25,2.246,2.572,.13,color('#50697e'));
    // Настенные стенды слева от входа.
    block(near,f,-5.78,-4.42,1.48,3.18,.043,.129,teal);
    plane(near,f,-5.65,-4.54,1.59,3.08,.144,pale);
    plane(near,f,-5.62,-4.57,2.89,3.03,.157,color('#9a704e'));
    for (const x of [-5.44,-5.1,-4.77]) plane(near,f,x-.15,x+.15,2.04,2.68,.161,white);
  });
  for (const x of [-3.075,3.075]) {
    block(fixed,f,x-.198,x+.198,-.14,1.96,11.63,12.06,paint);
    block(fixed,f,x-.228,x+.228,1.93,2,11.6,12.09,zinc);
  }
  // Окрашенная кромка цветников из коротких дощечек со скошенными торцами.
  for (const side of [-1,1]) {
    const x=3.15*side;
    border(c,x,4.75,x,10.45,amber,true);
    detail.add(p(x,0,6.5),near=>{
      for (let i=0;i<26;i++) {
        const z=4.88+i*.214;
        const y=f.grade(x,z)+.41;
        block(near,f,x-.045,x+.045,y-.313,y,z-.088,z+.088,i%2?amber:pale);
        near.face(p(x,y,z-.086),p(x,y,z+.086),p(x,y+.085,z),amber);
      }
    });
  }
}


// Балашова, 22. Полосы идут через все секции, калитка сдвинута левее двери.
function striped(c,left,right,d,d1) {
  const {fixed,detail,f}=c;
  const dark=color('#686259'), cream=color('#cdbfa9'), posts=color('#a9a192');
  const n=Math.ceil(Math.hypot(right-left,d1-d)/2.62);
  const p=(i,h,q=0)=>f.ground(mix(left,right,i/n),mix(d,d1,i/n)+q,h);
  for (let i=0;i<=n;i++) {
    beam(fixed,p(i,-.18),p(i,1.98),.11,.13,posts);
    if (!i) continue;
    for (const [low,hi,tone] of [[.012,.414,dark],[.414,.679,cream],[.679,1.14,dark],[1.14,1.41,cream],[1.41,1.89,dark]]) {
      fixed.quad(p(i-1,low),p(i,low),p(i,hi),p(i-1,hi),tone);
    }
    beam(fixed,p(i-1,1.899),p(i,1.899),.065,.056,posts);
    detail.add(p(i,1),near=>{
      for (let j=1;j<17;j++) {
        const v=i-1+j/17;
        near.quad(p(v,.062,.013),p(v+.009,.062,.013),p(v+.009,1.876,.013),p(v,1.876,.013),metal);
      }
    });
  }
}

function kolobok(c) {
  const {fixed,detail,f,model}=c, h=model.eave, p=f.point;
  const fascia=color('#e3d8be'), zincRoof=color('#808384'), iron=color('#5f4c38');
  for (const side of [-1,1]) {
    const x=side*1.98;
    block(fixed,f,x-.173,x+.173,.23,h-.05,-.029,.181,white);
    drain(c,side*15.88,.16,h-.1,zincRoof);
    block(fixed,f,side*16.02-.159,side*16.02+.159,.25,h-.18,.025,.103,fascia);
  }
  pitched(fixed,f,0,2.27,.72,-7.23,h-.38,h+2.23,white,zincRoof,fascia);
  block(fixed,f,-2.12,2.12,h-.72,h-.34,-.065,.727,white);
  block(fixed,f,-2,2,2.82,3.17,.012,.181,white);
  const top=f.grade(0,.35)+.48;
  entrySteps(c,2.48,.94,3,top,color('#b6a387'));
  // Кованый ажурный козырёк без тяжёлых бетонных стоек.
  const arc=(k,d)=>p(1.36*k,2.58+.55*(1-k*k),d);
  for (let i=-6;i<6;i++) {
    const a=i/6,b=(i+1)/6;
    fixed.quad(arc(a,.07),arc(b,.07),arc(b,1.18),arc(a,1.18),color('#978267'));
    beam(fixed,arc(a,1.18),arc(b,1.18),.036,.041,iron);
  }
  detail.add(p(0,2),near=>{
    for (let y=h-.3;y<h+2.09;y+=.214) {
      const width=2.27*(h+2.23-y)/2.61;
      plane(near,f,-width,width,y,y+.013,.733,color('#d9d3c4'));
    }
    beam(near,p(-1.36,2.593,1.17),p(1.36,2.593,1.17),.041,.042,iron);
    for (const sign of [-1,1]) {
      beam(near,p(1.26*sign,2.07,.14),arc(.928*sign,1.14),.042,.047,iron);
      beam(near,p(1.26*sign,2.09,.14),arc(.928*sign,.14),.04,.036,iron);
    }
    for (let k=-3;k<=3;k++) {
      const r=.175-.008*k*k;
      const q=t=>p(k*.31+r*Math.cos(t*Math.PI/5),2.615+r+r*Math.sin(t*Math.PI/5),1.175);
      for (let j=0;j<10;j++) beam(near,q(j),q(j+1),.026,.029,iron);
    }
    plane(near,f,-.02,.02,top,top+2.22,.106,color('#804d40'));
    for (const x of [-.21,.21]) beam(near,p(x,top+.96,.14),p(x,top+1.09,.14),.035,.036,iron);
  });
  for (const edge of [0,2]) {
    const end=front(model,edge,c.at);
    windowAt(fixed,end,0,4.14,1.57,.862,.052,white,glass,{panes:2});
  }
  // city_streetprep отделяет соседнее домовладение от этого фрагмента.
  striped(c,-10.57,-4.04,4.194,4.204);
  striped(c,-2.31,16.089,4.207,4.241);
  for (const [low,hi,tone] of [[.115,.5,metal],[.5,.767,fascia],[.767,1.18,metal],[1.18,1.43,fascia],[1.43,1.9,metal]]) {
    block(fixed,f,-4.126,-4.037,low,hi,2.49,4.204,tone);
  }
  beam(fixed,p(-4.08,.02,2.43),p(-4.08,1.97,2.43),.1,.1,zinc);
  border(c,-14.67,1.89,-5.16,1.89,color('#a09276'),false);
  border(c,2.46,1.88,13.46,1.88,color('#a09276'),false);
}

function vestibule(c,center,side) {
  const {fixed,detail,f}=c,p=f.point;
  const at=f.grade(center,1.12), floor=at+.161;
  const brick=color('#9d503d'), cover=color('#788695'), fascia=color('#724535');
  const jamb=color('#6d473d'), door=color('#633f38'), mortar=color('#be8167');
  const width=side ? 3.52 : 2.68, depth=side ? 2.2 : 2.14;
  const l=center-width/2,r=center+width/2, h=at+2.52;
  solid(c,l,r,0,depth);
  block(fixed,f,l,r,at-.22,floor+.093,-.033,depth,stone);
  block(fixed,f,l,r,floor+.093,h,-.033,depth,brick);
  const face=side?{point:(x,y,d)=>p(r+d,y,depth/2-x)}
                 :{point:(x,y,d)=>p(center+x,y,depth+d)};
  pitched(fixed,face,0,side ? 1.21 : 1.47,.069,side ? -width : -depth-.05,h,h+.735,brick,cover,fascia);
  if (side) fixed.face(p(l,h,0),p(l,h,depth),p(l,h+.735,depth*.5),brick);
  block(fixed,face,-.895,.895,at+.069,h-.069,-.028,.068,jamb);
  block(fixed,face,-.815,.815,floor,h-.145,.055,.089,door);
  block(fixed,face,-1,1,at-.08,floor,.027,.45,stone);
  detail.add(p(center,2),near=>{
    for (let j=0;j<22;j++) {
      const y=floor+.112+j*.099;
      plane(near,f,l,r,y,y+.012,depth+.014,mortar);
      for (const x of [l+.063,r-.063]) {
        if (!(side && x>center)) plane(near,f,x-.069,x+.069,y,y+.024,depth+.022,fascia);
      }
    }
    plane(near,face,-.026,.024,floor,h-.158,.111,metal);
    beam(near,face.point(-.11,at+.94,.157),face.point(-.11,at+1.23,.157),.041,.043,zinc);
    block(near,face,-.13,.13,h-.079,h+.088,.121,.255,pale);
    plane(near,face,.217,.68,at+1.31,at+1.48,.126,pale);
    if (!side) {
      const ink=color('#283f42');
      block(near,face,-.443,.443,h+.091,h+.485,.096,.121,color('#78afa1'));
      wallText(near,(x,y)=>face.point(x,h+.175+y,.143),'НЕЗАБУДКА',.013,ink);
      wallText(near,(x,y)=>face.point(x,h+.331+y,.143),'ДЕТСКИЙ САД 34',.009,ink);
    }
  });
}

function lyamino(c) {
  const {f,fixed,model,detail}=c, p=f.point;
  vestibule(c,-8.68,true);
  vestibule(c,8.68,false);
  const brick=color('#8a705c'), roof=color('#52667b');
  for (const side of [-1,1]) {
    drain(c,18.57*side,.135,model.eave-.08,brick);
    const x=13.24*side;
    // Слуховые окна с металлическими отливами.
    const h=model.eave+.61;
    block(fixed,f,x-.88,x+.88,h-.609,h+.44,-3.7,-1.34,brick);
    pitched(fixed,f,x,.96,-1.3,-4.6,h+.41,h+.79,brick,roof,pale);
    plane(fixed,f,x-.46,x+.46,h-.12,h+.44,-1.312,metal);
    detail.add(p(x,h,-1.32),near=>{
      for (let y=h-.08;y<h+.419;y+=.094) block(near,f,x-.46,x+.46,y,y+.036,-1.329,-1.268,brick);
    });
  }
  // Уложенные по дорожке бордюры с цветниками идут до разрывов у тамбуров.
  for (const [a,b] of [[-18.53,-10.6],[-4.95,6.91],[10.31,18.62]]) {
    border(c,a,1.04,b,1.04,white,true);
    border(c,a,3.23,b,3.23,pale,false);
  }
  border(c,16.4,9.47,16.4,27.82,pale,true);
  border(c,13.76,27.82,13.76,9.47,pale,true);
  // Треугольные раскосы у калитки на Свободы.
  const teal=color('#40897f');
  for (const [a,b] of [[11.33,13.82],[16.38,18.91]]) {
    for (const h of [0,.69]) {
      beam(fixed,f.ground(a,15.54,.21+h),f.ground(b,15.54,.81+h),.048,.047,teal);
      beam(fixed,f.ground(b,15.54,.21+h),f.ground(a,15.54,.81+h),.048,.047,teal);
    }
  }
}

function pickets({f,fixed,detail},a,b) {
  const count=Math.ceil((b-a)/2.55);
  const p=(i,y,d=0)=>{
    const x=mix(a,b,i/count);
    return f.ground(x,6.57+.0289*x+d,y);
  };
  const boards=['#806e5c','#938370','#675e53','#8c7763','#8a8275'].map(color);
  for (let i=0;i<=count;i++) {
    beam(fixed,p(i,-.08),p(i,1.24),.114,.107,boards[2]);
    if (!i) continue;
    for (const h of [.31,.92]) beam(fixed,p(i-1,h),p(i,h),.058,.102,boards[0]);
    detail.add(p(i,.69),near=>{
      const n=11;
      for (let j=0;j<n;j++) {
        const t=i-1+(j+.5)/n,y=1.16+(i+j*13)%5*.022;
        const q=boards[(i*21+j*3)%5];
        near.quad(p(t-.023,.101,.049),p(t+.023,.101,.049),p(t+.023,y,.049),p(t-.023,y,.049),q);
        near.face(p(t-.023,y,.049),p(t+.023,y,.049),p(t,y+.072,.049),q);
      }
    });
  }
}

function lesnaya(c) {
  const {f,fixed,model,detail,site}=c,p=f.point;
  const wood=color(site.buildings[0].wall), joint=color('#89a5a6'), paint=color('#a77b70');
  const roof=color('#82949c'), trim=color('#d1d9d4'), oak=color('#ac7d5d');
  const h=model.eave;
  // Обшивка из узких вертикальных досок, обведённые белым рамы.
  model.walls.forEach((wall,index)=>{
    const frame=front(model,index,c.at), half=wall.length/2;
    detail.add(frame.point(0,1),near=>{
      for (let x=-half+.16;x<half;x+=.157) plane(near,frame,x,x+.014,.415,3.145,.016,joint);
      for (const x of [-half+.086,half-.086]) block(near,frame,x-.08,x+.08,.37,h-.147,-.019,.066,trim);
    });
  });
  const depth=2.19, width=2.58;
  const top=f.grade(0,depth)+.362;
  solid(c,-width,width,0,depth);
  block(fixed,f,-width,width,top-.52,top,-.06,depth,color('#887f74'));
  block(fixed,f,-width,width,top,3.003,-.08,depth,wood);
  fixed.quad(p(-2.76,3.29,-.14),p(2.76,3.29,-.14),p(2.76,3.045,2.47),p(-2.76,3.045,2.47),roof);
  block(fixed,f,-2.76,2.76,2.941,3.064,2.13,2.49,trim);
  for (const side of [-1,1]) {
    const x=side*width;
    fixed.face(p(x,2.993,depth),p(x,2.993,-.02),p(x,3.27,-.02),wood);
    beam(fixed,p(x,3.012,2.46),p(x,3.26,.04),.134,.113,trim);
  }
  block(fixed,f,-.971,.971,top-.01,top+2.342,depth-.025,depth+.094,color('#936e62'));
  plane(fixed,f,-.887,.887,top,top+2.243,depth+.11,paint);
  block(fixed,f,-1.83,1.83,top-.31,top-.032,depth,2.87,oak);
  block(fixed,f,-1.56,1.56,top-.342,top-.151,2.86,3.31,oak);
  const green=color('#418044');
  block(fixed,f,-.536,.536,top-.055,top-.009,depth+.095,2.891,green);
  block(fixed,f,-.536,.536,top-.146,top-.126,2.86,3.317,green);
  detail.add(p(0,1.36,depth),near=>{
    for (let x=-2.47;x<width;x+=.16) plane(near,f,x,x+.016,top,2.951,depth+.014,joint);
    plane(near,f,-.15,-.131,top,top+2.24,depth+.131,color('#7b5045'));
    beam(near,p(-.06,top+.94,depth+.18),p(-.06,top+1.15,depth+.18),.034,.032,metal);
    block(near,f,-1.16,-.98,top+2.34,top+2.46,depth+.03,depth+.126,color('#bc7649'));
    for (const d of [2.42,2.62,3.09]) for (const s of [-1,1]) {
      const y=top-(d<2.86 ? .028 : .146);
      beam(near,p(.54*s,y,d),p((d<2.86 ? 1.8 : 1.55)*s,y,d),.014,.013,color('#836349'));
    }
  });
  for (const side of [-1,1]) {
    tub(c,2.29*side,2.96,color('#c08a85'));
    tub(c,4.22*side,3.17,color('#7691a1'));
    const x=side*.81;
    beam(fixed,f.ground(x,6.57,-.156),f.ground(x,6.57,1.53),.116,.11,color('#ceb271'));
  }
  pickets(c,-21.1,-.81);
  pickets(c,.81,28);
  const red=color('#992e33');
  block(fixed,f,.742,.819,.022,1.324,5.01,6.56,red);
  for (const y of [.023,1.32]) beam(fixed,p(.78,y,5.01),p(.78,y,6.56),.118,.052,pale);
  detail.add(p(.82,.7,6.4),near=>{
    for (let d=5.08;d<6.57;d+=.106) block(near,f,.726,.828,.016,1.306,d,d+.012,color('#83272b'));
  });
}

const entrances = {
  'kaleidoscope-1': [3,lenina14],
  'kaleidoscope-2': [7,lenina30],
  'kaleidoscope-3': [2,rodnichok],
  kolobok: [3,kolobok],
  'lyamino-kindergarten': [0,lyamino],
  'nezabudka-lesnaya': [2,lesnaya],
};

export function kaleido({ site, fixed, paving, detail, at, models, collision }) {
  const [edge,draw]=entrances[site.id], model=models[0];
  draw({ site, fixed, paving, detail, at, model, collision, f:front(model,edge,at) });
}

