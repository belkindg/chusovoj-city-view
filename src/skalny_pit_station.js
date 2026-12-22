import * as THREE from 'three';
import { beam, pipe } from './plant.js';
import { wallText } from './plant_halls.js';
import { westernPoints } from './skalny_pit_tracks.js';

const { lerp, clamp, smoothstep } = THREE.MathUtils;
const tint = h => new THREE.Color(h);
const plaster = tint('#e1e0d1'), blue = tint('#33638b'), sky = tint('#76a2bf'), slate = tint('#344c61');
const steel = tint('#4e534f'), tar = tint('#46413d'), kerb = tint('#aca997'), joint = tint('#757469');
const stone = ['#a7a498', '#a6a396', '#aca99b', '#b0ab9e', '#a19e91'].map(tint);
const wood = ['#86644a', '#937456', '#815d41', '#78583f'].map(tint);
const plan = ([x, ,z]) => [x,z];
const up = ([x,y,z],h) => [x,y+h,z];
const blend = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t));
const corners = (p,a,b,c,d,h) => [p(a,c,h), p(b,c,h), p(b,d,h), p(a,d,h)];

// Rail 1028580998, at the west end of the island. s increases towards the
// buffer, q towards the mine. The shelter (OSM 1028587418) is on the bank.
const x0 = 9630.997, z0 = -7783.504, ux = .94655544, uz = -.32254115;
const at = (s,q,y=0) => [x0 + s*ux - q*uz, y, z0 + s*uz + q*ux];
const station = (x,z) => [(x-x0)*ux + (z-z0)*uz, (z-z0)*ux - (x-x0)*uz];
const stairs = [9601.987, -7806.424], end = [9604.768, -7797.335];
const length = Math.hypot(end[0]-stairs[0],end[1]-stairs[1]);
const dx = (end[0]-stairs[0])/length, dz = (end[1]-stairs[1])/length;
const stepAt = (s,q,y=0) => [stairs[0]+s*dx-q*dz, y, stairs[1]+s*dz+q*dx];
const fromTop = (x,z) => (x-stairs[0])*dx + (z-stairs[1])*dz;
// Upper landing matches the station walk (surveyed patch, plus the paving).
// The terrain beneath the stair is separately cut a little below its treads.
const topLevel=199.197, pathStart=-21.552, pathEnd=-6.55, apron=196.736, bottom=197.31, roofY=apron+.015;
const centre = q => lerp(-20.366,-20.7,(q-pathStart)/(pathEnd-pathStart));
const pavement = q => lerp(bottom,apron,(q-pathStart)/(pathEnd-pathStart));
const stairProfile = [
  [0,1.14,0], ...Array.from({length:6},(_,i)=>[1.14+i*.4,1.54+i*.4,i+1]),
  [3.54,5.04,6], ...Array.from({length:6},(_,i)=>[5.04+i*.4,5.44+i*.4,i+7]),
  [7.44,length,12],
];
const stairHeight = (top,s) => lerp(top,bottom,(stairProfile.find(r=>s<r[1])?.[2]??12)/12);
const roofRing = [[9620.309,-7789.193],[9627.073,-7791.487],[9628.123,-7788.413],[9621.359,-7786.118]];
export const shelterFootprint = roofRing;
export const stationPaving = [
  corners(stepAt,0,length,-1.26,1.26), corners(at,-22.16,-18.88,pathStart-.2,pathEnd+.2),
  corners(at,-22.16,11.2,pathEnd-.1,-2.93),
].map(rect => rect.map(plan));

// Two landings and a shallow cut behind the covered waiting area. Keep
// the existing 3 m rail formation and the station forecourt at both ends.
export function stationGrade(ground) {
  const top = ground.heightAt(...stairs);
  return { bounds:[9594,-7810,9646,-7775], spacing:1.5, gradeGround(x,z,natural) {
    const [s,q] = station(x,z);
    let weight, y;
    if (q < pathStart) {
      const run = fromTop(x,z), side = (z-stairs[1])*dx-(x-stairs[0])*dz;
      weight = (1-smoothstep(Math.abs(side),2.2,6.3))*smoothstep(run,-1.6,.8);
      y = lerp(top,bottom-.17,clamp(run/7.85,0,1))-.33*smoothstep(run,0,2.3)*(1-smoothstep(run,6.15,length));
    } else {
      const walk = (1-smoothstep(Math.abs(s-centre(q)),2.25,6.2))*(1-smoothstep(q,pathEnd,-3.6));
      const platform = (1-smoothstep(Math.abs(s+5.7),16.6,20.4))*smoothstep(q,-14.8,-10.25)*(1-smoothstep(q,-3.4,-1.48));
      weight = Math.max(walk,platform);
      y = lerp(pavement(Math.min(pathEnd,q))-.17,apron-.176,smoothstep(q,-13.5,pathEnd));
      y -= .19*smoothstep(s,7.35,12.75);
    }
    if(weight>0) return { y:lerp(natural,y,weight), distance:0, weight };
  }};
}

function descent(batch,near,top,collision) {
  const y = s => stairHeight(top,s);
  for(const [a,b,i] of stairProfile) {
    const level = lerp(top,bottom,i/12);
    beam(batch,stepAt(a,0,level-.28),stepAt(b,0,level-.28),2.06,.56,stone[(i+1)%stone.length]);
    if(i!==12 && b<length-.1) beam(batch,stepAt(b-.045,-1,level+.004),stepAt(b-.045,1,level+.004),
      .071,.011,i===0||i===6?plaster:joint);
  }
  for(const side of [-1,1]) {
    const q=side*.96;
    const points=[[.12,0],[1.11,0],[3.55,6],[5.03,6],[7.45,12],[length-.5,12]];
    const post=(s,i,h)=>stepAt(s,q,lerp(top,bottom,i/12)+h);
    for(const [s,i] of points) {
      beam(batch,post(s,i,-.13),post(s,i,.92),.055,.055,blue);
      beam(batch,post(s,i,-.035),post(s,i,.078),.108,.103,slate);
    }
    for (let j=1;j<points.length;j++) {
      const [a,i]=points[j-1], [b,k]=points[j];
      beam(batch,post(a,i,-.062),post(b,k,-.062),.16,.285,kerb);
      beam(batch,post(a,i,.42),post(b,k,.42),.038,.04,blue);
      pipe(batch,[post(a,i,.922),post(b,k,.922)],.036,blue,7,true);
    }
    collision.insert([corners(stepAt,.12,length-.5,q-.04,q+.04).map(plan)]);
  }
  const edge = (q,side,h=0)=>at(centre(q)+side*1.03,q,pavement(q)+h);
  for(let i=0;i<10;i++) {
    const a=lerp(pathStart,pathEnd,i/10), b=lerp(pathStart,pathEnd,(i+1)/10);
    batch.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),stone[i%stone.length]);
    for(const side of [-1,1]) {
      batch.quad(edge(a,side),edge(a,side,-.33),edge(b,side,-.33),edge(b,side),joint);
      beam(batch,edge(a,side,-.042),edge(b,side,-.042),.11,.145,kerb);
    }
  }
  near.add(stepAt(length,0,bottom), close=>{
    for(let i=1;i<10;i++) {
      const q=lerp(pathStart,pathEnd,i/10);
      beam(close,edge(q,-1,.004),edge(q,1,.004),.018,.013,joint);
    }
    for(const s of [.49,4.25,8.23])
      beam(close,stepAt(s,-.91,y(s)+.005),stepAt(s,.91,y(s)+.005),.019,.011,joint);
  });
}

function bench(batch,p,lo,hi,q) {
  for (const a of [lo+.3,hi-.3]) {
    for(const k of [-.16,.16]) beam(batch,p(a,q+k,.009),p(a,q+k,.41),.055,.063,slate);
    beam(batch,p(a,q-.25,.399),p(a,q+.245,.399),.067,.063,blue);
    beam(batch,p(a,q-.188,.41),p(a,q-.31,.932),.054,.06,blue);
  }
  for(let i=0;i<4;i++) beam(batch,p(lo,q-.18+.12*i,.461),p(hi,q-.18+.12*i,.461),.108,.052,wood[i]);
  for(let i=0;i<3;i++) beam(batch,p(lo,q-.21-.032*i,.637+.122*i),p(hi,q-.21-.032*i,.637+.122*i),.052,.106,wood[i]);
}

function pavilion(batch,near,collision) {
  const p=(s,q,h=0)=>at(s-4.711,q-7.203,roofY+h);
  const shade=tint('#40576b'), zinc=tint('#849ca9');
  beam(batch,p(-3.44,0,-.087),p(3.44,0,-.087),3.024,.174,kerb);
  for(const side of [-1,1]) {
    const q=side*1.336;
    for (const s of [-3.32,0,3.32]) {
      beam(batch,p(s,q,0),p(s,q,2.406),.083,.088,blue);
      beam(batch,p(s,q,.004),p(s,q,.217),.147,.152,slate);
      beam(batch,p(s,q,1.98),p(s+(s>0?-1:1)*.44,q,2.394),.062,.061,blue);
      beam(batch,p(s,0,3.01),p(s,side*1.56,2.42),.092,.128,plaster);
    }
    beam(batch,p(-3.562,side*1.577,2.42),p(3.562,side*1.577,2.42),.092,.142,plaster);
    batch.quad(p(-3.566,0,3.087),p(3.566,0,3.087),p(3.566,side*1.62,2.48),
      p(-3.566,side*1.62,2.48),side===1?blue:shade);
    for(const x of [-3.556,3.556]) {
      beam(batch,p(x,0,3.039),p(x,side*1.614,2.433),.092,.14,blue);
      batch.face(p(x,0,3.033),p(x,side*1.614,2.433),p(x,0,2.433),sky);
    }
    const x=side*3.308;
    batch.quad(p(x,-1.338,.18),p(x,.22,.18),p(x,.22,1.22),p(x,-1.338,1.22),sky);
    for(const h of [.18,1.22]) beam(batch,p(x,-1.345,h),p(x,.256,h),.073,.069,blue);
    beam(batch,p(x,.233,.154),p(x,.233,1.268),.064,.064,blue);
    collision.insert([corners(p,x-.053,x+.053,-1.36,.247).map(plan)]);
  }
  beam(batch,p(-3.565,0,3.072),p(3.565,0,3.072),.12,.098,zinc);
  for(const s of [-3.32,0,3.32]) {
    beam(batch,p(s,-1.36,2.385),p(s,1.36,2.385),.092,.102,blue);
    beam(batch,p(s,0,2.41),p(s,0,3.02),.062,.061,plaster);
  }
  const rear = -1.337;
  batch.quad(p(-3.324,rear,.176),p(3.324,rear,.176),p(3.324,rear,2.415),p(-3.324,rear,2.415),sky);
  for(const h of [.17,1.18,2.39]) beam(batch,p(-3.355,rear,h),p(3.355,rear,h),.078,.07,blue);
  for(const s of [-1.66,1.66]) beam(batch,p(s,rear,.16),p(s,rear,2.37),.068,.066,blue);
  bench(batch,p,-3.09,-.69,-.815);
  bench(batch,p,.69,3.09,-.815);
  collision.insert([corners(p,-3.31,3.31,-1.378,-1.31).map(plan)]);
  for(const s of [-1.89,1.89]) collision.insert([corners(p,s-1.2,s+1.2,-1.113,-.58).map(plan)]);
  beam(batch,p(-1.255,1.359,2.254),p(1.255,1.359,2.254),.09,.429,slate);
  wallText(batch,(s,h)=>p(s,1.414,2.122+h),'СКАЛЬНЫЙ',.036,plaster);

  near.add(p(0,0),close=>{
    for(let i=-18;i<=18;i++) for(const q of [-1.607,1.607])
      beam(close,p(.191*i,0,3.098),p(.191*i,q,2.498),.031,.029,zinc);
    for (let i=-25;i<=25;i++) {
      if (i%13===0)continue;
      beam(close,p(i*.127,rear,.2),p(i*.127,rear,1.17),.018,.042,blue);
    }
    // Timetable in the central bay. No invented destinations or train times.
    beam(close,p(-.52,-1.244,1.484),p(.52,-1.244,1.484),.093,.944,blue);
    beam(close,p(-.454,-1.187,1.445),p(.454,-1.187,1.445),.027,.712,plaster);
    wallText(close,(s,h)=>p(s,-1.184,1.851+h),'РАСПИСАНИЕ',.0125,plaster);
    for (let i=0;i<7;i++) {
      const h=1.172+i*.09;
      beam(close,p(-.45,-1.166,h),p(.45,-1.166,h),.009,.009,sky);
      for(const offset of [-.39,.04]) beam(close,p(offset,-1.167,h+.036),p(offset+.25+(i%3)*.03,-1.167,h+.036),.009,.018,joint);
    }
    for(const s of [-1.63,1.63]) {
      beam(close,p(s-.57,0,2.528),p(s+.57,0,2.528),.18,.096,slate);
      beam(close,p(s-.53,0,2.463),p(s+.53,0,2.463),.14,.053,plaster);
    }
  });
}

function forecourt(batch,near) {
  const left=-21.93, right=11.12, rear=-6.55;
  const pad=(s,q)=>at(s,q,apron);
  const slab=(a,b,c,d,n) => {
    const edge=(s,q)=>at(s,q,apron-.485);
    for(let i=0;i<n;i++){
      const l=lerp(a,b,i/n),r=lerp(a,b,(i+1)/n);
      batch.quad(...corners(pad,l,r,c,d),stone[(i*3+2)%5]);
      if(i)beam(batch,up(pad(l,c),.003),up(pad(l,d),.003),.024,.016,joint);
    }
    for(const q of [c,d]) batch.quad(edge(a,q),edge(b,q),pad(b,q),pad(a,q),joint);
    for(const s of [a,b]) batch.quad(edge(s,c),edge(s,d),pad(s,d),pad(s,c),joint);
  };
  slab(left,right,rear,-3.31,21);
  slab(-9.3,9.96,-9.07,rear,12);
  // Low precast edge with upright ends behind the waits, clear of the
  // abandoned spur and of the walking line from the blue staircase.
  beam(batch,at(-9.44,-9.214,apron-.07),at(10.14,-9.214,apron-.07),.23,.79,kerb);
  for (let s=-8.97;s<10;s+=2.32)
    beam(batch,at(s,-9.214,apron-.09),at(s,-9.214,apron+.486),.32,.32,stone[2]);
  for(const [a,b] of [[left,-8.665],[-6.54,right]])
    beam(batch,at(a,-3.31,apron-.022),at(b,-3.31,apron-.022),.16,.128,plaster);
  const p=(s,q,h)=>at(s,q,apron+h);
  for (const s of [1.87,6.17]) bench(batch,p,s-1.54,s+1.54,-7.8);
  for (const s of [.08,4.02,8]) {
    beam(batch,p(s,-8.17,-.025),p(s,-8.17,.172),.42,.45,kerb);
    beam(batch,p(s,-8.17,.165),p(s,-8.17,1.05),.125,.13,plaster);
    beam(batch,p(s,-8.17,1.04),p(s,-8.17,1.094),.152,.154,slate);
  }
  beam(batch,p(.04,-8.17,1.007),p(8.04,-8.17,1.007),.059,.069,blue);
  near.add(p(3,-7,0),close=>{
    for(let i=0;i<33;i++){
      const s=.16+i*.238;
      beam(close,p(s,-8.17,.125),p(s,-8.17,.994),.027,.038,sky);
    }
  });
}

export function stationWorks(batch,near,collision) {
  descent(batch,near,topLevel,collision);
  forecourt(batch,near);
  pavilion(batch,near,collision);
}

const cross = -7.6, half = 1;
const boardY = q => q < -.87 ? lerp(apron,196.71,(q+3.31)/2.44) :
  q<.87 ? 196.71 : lerp(196.71,196.768,(q-.87)/4.08);

function deck(batch,p) {
  // Keep a clear flangeway about both rail heads (centres ±801 mm).
  const walk=(s,q,h=0)=>at(s,q,boardY(q)+h);
  const a=cross-half, b=cross+half;
  for(const [u,v] of [[-3.31,-.878],[-.69,.69],[.878,4.95]]) {
    batch.quad(...corners(walk,a,b,u,v,-.018),tar);
    for (let i=0;i<10;i++) {
      const s=a+.1+i*.2;
      beam(batch,walk(s,u,-.048),walk(s,v,-.048),.19,.096,wood[(i*7)%4]);
    }
    for(const s of [a+.064,b-.064])
      beam(batch,walk(s,u,.007),walk(s,v,.007),.128,.015,plaster);
  }
  const join = q => blend(p[0],p[1],(q-1.969)/4.312);
  const q1=2.76, q2=4.95;
  batch.quad(walk(b,q1),join(q1),join(q2),walk(b,q2),kerb);
  for (const q of [q1,q2]) {
    batch.quad(walk(b,q),join(q),up(join(q),-.58),walk(b,q,-.58),joint);
    beam(batch,walk(b,q,.008),up(join(q),.008),.102,.017,plaster);
  }
  batch.quad(walk(a,q2),walk(b,q2),walk(b,q2,-.49),walk(a,q2,-.49),joint);
  for(const s of [a,b]) batch.quad(walk(s,1.56),walk(s,2.77),walk(s,2.77,-.38),walk(s,1.56,-.38),tar);
  batch.quad(walk(a,q1),walk(a,q2),walk(a,q2,-.49),walk(a,q1,-.49),joint);
  // Short return rail across the outside of the turn onto the island.
  for(const s of [a,b-.05]) beam(batch,walk(s,4.92,-.22),walk(s,4.92,.87),.051,.052,blue);
  for(const h of [.45,.86]) beam(batch,walk(a,4.92,h),walk(b-.05,4.92,h),.053,.051,blue);
  for(const s of [a-.39,b+.36]) {
    beam(batch,at(s,-3.77,apron-.25),at(s,-3.77,apron+.92),.079,.077,blue);
    for(const h of [.45,.75]) beam(batch,at(s,-3.77,apron+h),at(s,-3.77,apron+h+.139),.084,.084,plaster);
  }
}

const islandPairs=[[0,1],[13,2],[12,3],[11,4],[10,5],[9,6],[8,7]];
function paving(batch,p,ground) {
  // Ordered pairs of actual paving edges (north to south). Interpolate
  // heights on the existing triangles, following the bend in the island.
  const nodes=islandPairs;
  const slab=(a,h=.012)=>{
    const [x,,z]=a; return [x,ground(x,z)+h,z];
  };
  for(let i=1;i<nodes.length;i++) {
    const [a,b]=nodes[i-1].map(j=>p[j]),[c,d]=nodes[i].map(j=>p[j]);
    const n=Math.round(Math.hypot(c[0]-a[0],c[2]-a[2])/.82);
    for(let j=0;j<n;j++) {
      const cell=(t,q,h=.012)=>{
        const u=(j+t)/n;
        return slab(blend(blend(a,c,u),blend(b,d,u),q),h);
      };
      for(let k=0;k<5;k++) {
        const u=k/5+.004,v=(k+1)/5-.004;
        batch.quad(cell(.014,u),cell(.986,u),cell(.986,v),cell(.014,v),
          stone[(i*29+j*13+k*k)%stone.length]);
      }
      for(const q of [.103,.897]) {
        batch.quad(cell(0,q-.014,.027),cell(1,q-.014,.027),cell(1,q+.014,.027),cell(0,q+.014,.027),plaster);
      }
      if(j%3===0)for (const [a,b] of [[cell(0,0),cell(0,.024)],[cell(0,1),cell(0,.976)]]) {
        const edge=blend(a,b,-.072);
        beam(batch,up(edge,-.07),up(edge,-.282),.037,.043,joint);
      }
    }
  }
}

export function skalnyIsland(batch,p,base,axis) {
  westernPoints(batch,axis);
  paving(batch,p,base.heightAt);
  deck(batch,p);
  const floor = (x,z) => {
    if(x<9599 || x>9681 || z< -7808 || z> -7774) return;
    if(base.contains(x,z))return base.heightAt(x,z)+.012;
    const [s,q]=station(x,z);
    if(s>=cross-half && s<=cross+half && q>=-3.32 && q<=4.95)return boardY(q);
    if(s>cross+half && s<=-5.82 && q>=2.76 && q<=4.95)return boardY(q);
    if(s>=-21.93 && s<=11.12 && q>=-6.55 && q<=-3.31)return apron;
    if(s>=-9.3 && s<=9.96 && q>=-9.07 && q< -6.55)return apron;
    if(q>=pathStart && q<pathEnd && Math.abs(s-centre(q))<=1.06)return pavement(q);
    const run=fromTop(x,z), side=(z-stairs[1])*dx-(x-stairs[0])*dz;
    if(run>=0 && run<length+.06 && Math.abs(side)<1.04)return stairHeight(topLevel,run);
  };
  // Follow the bend at the same pairs of paving edges as the visible island.
  const spans=[];
  const span=(a,b,width)=>spans.push([...plan(a),a[1],...plan(b),b[1],width-.30]);
  const frame=([a,b])=>{
    const [x,,z]=blend(p[a],p[b],.5);
    return {centre:[x,z,base.heightAt(x,z)+.012],width:Math.hypot(p[a][0]-p[b][0],p[a][2]-p[b][2])};
  };
  // The timber crossing turns onto the island beyond both running rails.
  for(const [u,v] of [[-3.31,-.87],[-.87,.87],[.87,4.95]])
    span(at(cross,u,boardY(u)),at(cross,v,boardY(v)),2*half);
  span(at(cross+half,3.855,boardY(3.855)),at(-5.82,3.855,boardY(3.855)),2.19);
  span(at(-21.93,-4.93,apron),at(11.12,-4.93,apron),3.24);
  span(at(-9.3,-7.81,apron),at(9.96,-7.81,apron),2.52);
  span(at(centre(pathStart),pathStart,bottom),at(centre(pathEnd),pathEnd,apron),2.12);
  for(let i=0;i+1<islandPairs.length;i++){
    const l=frame(islandPairs[i]),r=frame(islandPairs[i+1]);
    spans.push([...l.centre,...r.centre,Math.min(l.width,r.width)-.30]);
  }
  return {contains:(x,z)=>floor(x,z)!==undefined, heightAt:floor, lift:0,spans};
}
