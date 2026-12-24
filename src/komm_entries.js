// Детали дворовых и уличных входов Коммунистической. Все размеры в
// локальных координатах наружной стены. Положительное u смотрит влево.
import * as THREE from 'three';
import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';

const colour=v=>new THREE.Color(v);
const concrete=colour('#a7a095'),slate=colour('#817a70'),edge=colour('#c2bbb0');
const graphite=colour('#4f5350'),zinc=colour('#a09b91'),plaster=colour('#ded6c8');
const blue=colour('#548397'),rust=colour('#8d5545'),pine=colour('#397161');
const lamp=colour('#ede8d6'),shade=colour('#464949'),glass=colour('#425558');

// Между стенкой арки и асфальтом отмостка по уклону проезда.
// Берём обе реальные кромки, поскольку торцы вставок не параллельны.
export function kommCurb(batch,[[a,b],[c,d]],grade){
  const count=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/.49);
  const along=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  let prev;
  for(let i=0;i<=count;i++){
    const u=along(a,c,i/count),v=along(b,d,i/count);
    const span=Math.hypot(v[0]-u[0],v[1]-u[1]);
    const edge=Math.max(.171,span*.5-1.623)/span;
    const row=[0,edge,1-edge,1].map(t=>{
      const [x,z]=along(u,v,t);
      return [x,grade(x,z)+.092,z];
    });
    if(prev)for(const j of [0,2])batch.quad(prev[j],row[j],row[j+1],prev[j+1],slate);
    prev=row;
  }
}

function floorAt(f,at){
  return (u,d)=>{
    const [x,h,z]=f.point(u,0,d);
    return at(x,z)-h;
  };
}

// Подбираем число ступеней по наружной кромке каждой проступи. На
// поперечном уклоне замер только в центре оставлял угол над газоном.
function flightPlan(grade,l,r,top,run,tread){
  const mid=(l+r)*.5;
  let low=Math.min(grade(l,0),grade(r,0)),limit=.169,drop=0,n=0;
  for(let j=0;j<14;j++){
    const d=run+j*tread;
    const left=grade(l,d),centre=grade(mid,d),right=grade(r,d);
    const high=Math.max(left,centre,right);
    low=Math.min(low,left,centre,right);
    if(j)limit=Math.min(limit,(top-high-.093)/j);
    n=j+1;
    drop=Math.min(limit,(top-centre-.012)/n);
    if(top-centre<=.169*n+.016||limit<.118)break;
  }
  return {n,drop:Math.max(.046,drop),foot:low-.21};
}

function railing(b,f,u,top,run,tread,count,drop,paint,foot){
  const point=(d,h)=>f.point(u,h,d);
  const end=run+(count-1)*tread-.067;
  const flat=run-.082,lower=top-(count-1)*drop;
  const bar=(a,p,w,h=w,c=paint)=>beam(b,a,p,w,h,c);
  for(const [d,y]of [[.109,top],[flat,top],[end,lower]]){
    bar(point(d,y-.061),point(d,y+.923),.044);
    block(b,f,u-.068,u+.068,y+.002,y+.036,d-.058,d+.058,foot);
  }
  for(const [h,w]of [[.233,.027],[.895,.052]]){
    bar(point(.072,top+h),point(flat,top+h),w);
    bar(point(flat,top+h),point(end,lower+h),w);
  }
  for(let k=1;k<count-1;k++){
    const d=flat+(end-flat)*k/(count-1),y=top-drop*k;
    bar(point(d,y+.225),point(d,y+.895),.023);
  }
  const len=Math.max(1,Math.round((flat-.109)/.285));
  for(let k=1;k<len;k++){
    const d=.109+(flat-.109)*k/len;
    bar(point(d,top+.225),point(d,top+.895),.022);
  }
}

function steps(b,f,at,l,r,top,run,tread,paint,cheeks=false){
  const grade=floorAt(f,at);
  const {n,drop,foot}=flightPlan(grade,l,r,top,run,tread);
  // This is the exact same frame and spacing used to walk the staircase.
  b.flight?.(f,l,r,run,tread,top,drop,n);
  for(let i=0;i<n;i++){
    const d=run+i*tread,y=top-i*drop;
    const a=i?d-tread:.001;
    const start=i?d-tread:-.011;
    block(b,f,l,r,foot,y-.033,start,d-.015,concrete);
    block(b,f,l-.004,r+.004,y-.033,y,a,d,edge);
    if(i===0&&run>.84){
      // Joint between the precast landing and the sill.
      plane(b,f,l+.026,r-.026,y-.071,y-.034,d-.011,slate);
    }
  }
  for(const u of [l+.079,r-.079]){
    if(cheeks){
      block(b,f,u-.091,u+.091,foot,top+.153,0,run,slate);
      block(b,f,u-.102,u+.102,top+.153,top+.197,0,run,edge);
      if(n>1){
        const end=run+tread*(n-1),base=top-drop*(n-1);
        for(const s of [u-.091,u+.091]){
          b.quad(f.point(s,top+.153,run),f.point(s,base+.153,end),
            f.point(s,foot,end),f.point(s,foot,run),concrete);
        }
        beam(b,f.point(u,top+.168,run),f.point(u,base+.168,end),.205,.056,edge);
        plane(b,f,u-.091,u+.091,foot,base+.154,end,slate);
      }
    }else if(paint&&n>1)railing(b,f,u,top,run,tread,n,drop,paint,slate);
  }
  return {n,drop,foot,end:run+(n-1)*tread};
}

const xz=([x,,z])=>[x,z];
function alongWall(f,u,near,far,sign=1){
  // Здесь наружная нормаль лестницы направлена вдоль стены дома.
  const a=f.point(u,0,sign>0?far:near),b=f.point(u,0,sign>0?near:far);
  return wallFrame(xz(a),xz(b),a[1]);
}
function sideSteps(b,f,u,y,at,paint){
  const start=u-.94;
  const rotated=alongWall(f,start,.028,1.575);
  steps(b,rotated,at,0,rotated.length,y,2.03,.307,paint);
  const a=rotated.point(.072,y+.895,.11),c=rotated.point(rotated.length-.076,y+.895,.11);
  for(const h of [0,-.672])beam(b,[a[0],a[1]+h,a[2]],[c[0],c[1]+h,c[2]],.043,.043,paint);
  // The crossing braces span the front of the landing, leaving the left side open.
  const p=(v,d,h)=>rotated.point(v,y+h,d);
  for(const [a,c]of [[.16,1.92],[1.92,.16]]){
    beam(b,p(.079,a,.247),p(.079,c,.865),.028,.029,paint);
  }
}


// Пандусы у банка, у южной лоджии и у офиса в 2/3. Верхняя кромка
// вровень с площадкой. Поперечник нижней привязан к высшей из обочин.
function ramp(b,f,u,y,at,length,paint){
  const r=alongWall(f,u,.244,1.624),w=r.length;
  const grade=floorAt(r,at),p=r.point;
  const lower=Math.max(grade(0,length),grade(w,length))+.077;
  const foot=Math.min(grade(0,length),grade(w,length),grade(0,0),grade(w,0))-.35;
  b.quad(p(0,y,0),p(w,y,0),p(w,lower,length),p(0,lower,length),edge);
  plane(b,r,0,w,foot,lower,length,slate);
  for(const v of [0,w]){
    b.quad(p(v,foot,0),p(v,foot,length),p(v,lower,length),p(v,y,0),concrete);
    const x=v===0?.066:w-.066,parts=Math.ceil(length/1.36);
    const along=(a,h)=>p(x,y+(lower-y)*a+h,length*a);
    for(const h of [.074,.659,.917]){
      beam(b,along(0,h),along(1,h),h<.1?.087:.039,h<.1?.172:.039,paint);
    }
    for(let j=0;j<=parts;j++){
      const t=.011+.978*j/parts;
      beam(b,along(t,.008),along(t,.923),.042,.042,paint);
    }
  }
  // Шаг сетки пешеходного слоя даёт меньше 2 см ошибки по высоте.
  const count=Math.ceil(length/.164);
  b.flight?.(r,0,w,length/count,length/count,y,(y-lower)/count,count);
}

// Низкие сдвоенные входы в девятиэтажку. У основной двери своё
// выступающее обрамление, сдвигаем ручку и домофон вместе с полотном.
function vestibule(b,f,h,entryLeaf,height){
  const {u,half,bottom:y,top:t,outline:e}=h;
  const c=u+1.47,a=u-half,r=u+half,offset=.652;
  steps(b,f,e.atGrade,c-2.574,c+2.574,y,1.455,.282,null);
  for(const [l,s]of [[a-.369,a],[r,r+.369]]){
    block(b,f,l,s,y,t+.12,.011,offset,plaster);
    block(b,f,l,s,y,y+.143,.012,offset+.01,slate);
  }
  block(b,f,a,r,t,t+.12,.02,offset,plaster);
  block(b,f,a-.427,r+.427,t+.117,t+.202,.008,1.108,edge);
  block(b,f,c-2.66,c+2.66,t+.34,t+.459,.016,1.193,slate);
  block(b,f,c-2.706,c+2.706,t+.451,t+.49,.016,1.234,graphite);
  const {box,sheet}=f.joinery;
  const copy={...f,point:(x,h,d=0)=>f.point(x,h,d+offset),joinery:{...f.joinery,
    box:(l,r,y,t,d,z,k)=>box(l,r,y,t,d+offset,z+offset,k),
    sheet:(l,r,y,t,d,k)=>sheet(l,r,y,t,d+offset,k)}};
  entryLeaf(copy,h,height);
}

function glazing(b,f,u,half,t){
  // Прямоугольная фрамуга со стальными прутками под плитой № 8.
  block(b,f,u-half-.034,u+half+.034,t-.011,t+.533,.013,.087,zinc);
  plane(b,f,u-half+.033,u+half-.033,t+.031,t+.495,.093,glass);
  for(let i=-3;i<=3;i++){
    const x=u+half*i/4;
    block(b,f,x-.009,x+.009,t+.027,t+.499,.095,.109,graphite);
  }
}

function tent(b,f,u,y,t){
  // Зелёная двускатная кровля, фронтон и светлые стойки.
  const p=f.point,high=t+.556,low=t+.175,d=1.352;
  b.face(p(u-1.062,low,d),p(u+1.062,low,d),p(u,high,d),zinc);
  block(b,f,u-1.07,u+1.07,low-.086,low,.015,d,plaster);
  for(const side of [-1,1]){
    const outer=u+side*1.166,x=u+side*.924;
    block(b,f,x-.037,x+.037,y,low,d-.213,d-.139,zinc);
    block(b,f,x-.068,x+.068,y,y+.071,d-.244,d-.108,slate);
    b.quad(p(outer,low-.015,0),p(u,high,.001),p(u,high,d+.107),p(outer,low-.015,d+.107),pine);
    for(const z of [.09,d+.088]){
      beam(b,p(outer,low-.019,z),p(u,high,z),.061,.095,pine);
    }
    for(let j=1;j<=6;j++){
      const a=j/7,s=u+(outer-u)*a,h=high+(low-.015-high)*a;
      beam(b,p(s,h,.02),p(s,h,d+.09),.023,.025,pine);
    }
  }
  block(b,f,u-.054,u+.054,high-.007,high+.055,0,d+.109,pine);
}

function slab(b,f,k,u,y,t,a,r,depth,paint){
  const tall=k==='transom',bracket=k==='brick'||k==='board';
  const posts=tall||k==='steel';
  const top=t+(tall?.724:k==='corner'?.121:k==='red'?.166:k==='post'?.213:.267);
  const height=k==='corner'||k==='red'?.087:.151;
  block(b,f,a,r,top-height,top,.002,depth,concrete);
  block(b,f,a-.039,r+.039,top-.009,top+.033,.002,depth+.042,paint);
  block(b,f,a-.027,r+.027,top-.056,top+.013,depth,depth+.055,paint);
  for(const x of [a+.122,r-.122]){
    if(posts){
      const tube=tall?blue:graphite;
      block(b,f,x-.032,x+.032,y,top-height,depth-.142,depth-.078,tube);
      block(b,f,x-.067,x+.067,y,y+.037,depth-.173,depth-.05,zinc);
    }else if(bracket){
      block(b,f,x-.034,x+.034,top-height-.075,top-height,.009,depth-.092,graphite);
      beam(b,f.point(x,top-height-.453,.01),f.point(x,top-height-.052,depth-.23),.055,.055,graphite);
    }
  }
  block(b,f,u-.188,u+.188,top-height-.047,top-height,depth*.419,depth*.54,shade);
  block(b,f,u-.146,u+.146,top-height-.08,top-height-.046,depth*.427,depth*.536,lamp);
}

export function kommPorch(b,f,h,entryLeaf,height){
  const {u,bottom:y,top:t,half,outline:e}=h;
  const {komm:k,atGrade:at}=e;
  if(k==='vestibule')return vestibule(b,f,h,entryLeaf,height);
  const shop=['office','bank','south','north','post','corner','red'].includes(k);
  // У крайних витрин рядом нет вывески, по которой определялось
  // остекление полотна. Оставляем одинаковую фурнитуру на всех трёх.
  const frame=shop?{...f,joinery:{...f.joinery,commercial:()=>'hall'}}:f;
  entryLeaf(frame,h,height);
  if(k==='service')return;
  if(k==='side'||k==='corner'){
    sideSteps(b,f,u,y,at,k==='corner'?rust:blue);
    slab(b,f,k,u,y,t,u-1.04,u+1.166,1.446,k==='corner'?rust:graphite);
    return;
  }
  if(k==='transom')glazing(b,f,u,half,t);
  const ramped=k==='bank'||k==='south'||k==='office';
  const w=ramped?1.342:k==='north'?1.162:k==='gable'?1.096:k==='red'?.937:half+.432;
  const a=Math.max(.052,u-(k==='office'?1.01:w)),r=Math.min(f.length-.052,u+w);
  const run=ramped?1.687:k==='gable'?1.307:k==='north'?1.18:
    k==='transom'||k==='steel'?1.171:k==='high'||k==='cheeks'?1.052:.92;
  const hasRail=k==='high'||k==='red'||k==='shop'||k==='north'||k==='brick'||
    (!ramped&&floorAt(f,at)(u,1.5)<y-.529);
  const rail=k==='red'?rust:k==='brick'?zinc:graphite;
  const s=steps(b,f,at,a,r,y,run,.299,hasRail?rail:null,k==='cheeks');
  if(ramped){
    const paint=k==='south'?pine:k==='bank'?plaster:graphite;
    ramp(b,f,r,y,at,k==='office'?7.382:k==='bank'?6.96:6.697,paint);
    if(s.n>1)railing(b,f,a+.079,y,run,.299,s.n,s.drop,paint,slate);
    if(k!=='office')return;
  }
  if(k==='north')return;
  if(k==='gable')return tent(b,f,u,y,t);
  if(k==='post'){
    const x=u+half+.415,c=colour('#325782');
    block(b,f,x-.186,x+.186,y+.816,y+1.298,.013,.208,c);
    plane(b,f,x-.145,x+.145,y+1.193,y+1.227,.216,shade);
    plane(b,f,x-.107,x+.107,y+1.01,y+1.081,.216,plaster);
  }
  const depth=k==='steel'||k==='transom'?1.242:k==='office'?1.52:k==='high'?1.362:1.206;
  const fascia=e.fascia?colour(e.fascia):k==='red'?rust:k==='board'?zinc:graphite;
  slab(b,f,k,u,y,t,a-.02,r+.02,depth,fascia);
}

export {ramp as kommRamp};
