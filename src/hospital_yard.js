import * as THREE from 'three';
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, pipe, shell } from './plant.js';
import { verticalLadder } from './plant_bf.js';
import { wallText } from './plant_halls.js';
import { drawVehicle, groundedVehicleFrame } from './vehicles.js';
import { parkStair } from './hospital_ground.js';
import plan from './hospital_plan.json';

const c=hex=>new THREE.Color(hex);
const iron=c('#414540'), zinc=c('#888f8e'), dark=c('#52585b'), concrete=c('#aaa89d');
const paint=c('#3f6d89'), enamel=c('#e6e3d3'), wood=c('#856348'), red=c('#a1382f');
const xz=([x,,z])=>[x,z];
const grade=(at,p)=>at(p[0],p[2]);

// Course is along the front edge of the object, clockwise from north.
function frame(at,x,z,course,y=0){
  const a=course*Math.PI/180;
  return wallFrame([x,z],[x+Math.sin(a),z-Math.cos(a)],at(x,z)+y);
}
function footprint(collision,f,a,b,d,e){
  collision.insert([[[a,d],[b,d],[b,e],[a,e]].map(([u,v])=>xz(f.point(u,0,v)))]);
}
function board(B,f,u,y,d,w,h,text,background,ink=enamel){
  block(B,f,u-w/2,u+w/2,y-h/2,y+h/2,d-.033,d,background);
  const unit=Math.min((w-.07)/(text.length*6-1),h*.69/7);
  wallText(B,(s,t)=>f.point(u-s,y-3.5*unit+t,d+.008),text,unit,ink);
}
function bench(B,f,u,d,width=2.15){
  const a=u-width/2,b=u+width/2;
  for(const p of [a+.21,b-.21]){
    for(const q of [d+.06,d+.41]) block(B,f,p-.038,p+.038,-.24,.43,q-.04,q+.04,iron);
    beam(B,f.point(p,.39,d-.05),f.point(p,.39,d+.51),.057,.061,iron);
    beam(B,f.point(p,.4,d+.05),f.point(p,.91,d-.06),.046,.048,iron);
  }
  for(const z of [d,d+.16,d+.32])block(B,f,a,b,.421,.473,z,z+.139,wood);
  for(const y of [.61,.77])block(B,f,a,b,y,y+.132,d-.025,d+.035,wood);
}

// The pale fascia and blue steel posts are visible immediately south of the
// tower on the July 2013 Street View panorama LQHdyeJTPFN9RatgO4SzNg.
function busStop(B,near,at,collision){
  const f=frame(at,-582.2,-1350.8,158,.14);
  block(B,f,-2.68,2.68,-.37,0,-.21,2.46,concrete);
  for(const u of [-2.33,2.33]) {
    for(const d of [0,1.81])block(B,f,u-.051,u+.051,0,2.48,d-.057,d+.057,paint);
    block(B,f,u-.045,u+.045,.23,2.39,-.03,1.17,zinc);
    for(const y of [.17,1.04,2.27])block(B,f,u-.067,u+.067,y,y+.064,-.09,1.92,paint);
    footprint(collision,f,u-.05,u+.05,0,1.8);
  }
  block(B,f,-2.37,2.37,.17,2.44,-.086,.02,zinc);
  block(B,f,-2.53,2.53,2.4,2.49,-.24,2.22,dark);
  block(B,f,-2.55,2.55,2.13,2.49,2.14,2.25,enamel);
  footprint(collision,f,-2.36,2.36,-.09,.15);
  near.add(f.point(0,1),D=>{
    board(D,f,0,2.31,2.26,2.73,.3,'ГОРБОЛЬНИЦА',paint);
    for(const y of [.17,1.04,2.27])block(D,f,-2.37,2.37,y,y+.067,.02,.092,paint);
    for(let u=-2.28;u<2.36;u+=.23)block(D,f,u,u+.034,.2,2.36,.014,.056,concrete);
    bench(D,f,0,.24,3.4);
  });
  const sign=frame(at,-575.65,-1341.5,70);
  block(B,sign,-.05,.05,-.12,3.01,-.05,.05,dark);
  for(const side of [-1,1]){
    const p={point:(s,y,d)=>sign.point(s*side,y,d*side)};
    block(B,p,-.24,.24,2.14,2.91,0,.056,paint);
    plane(B,p,-.205,.205,2.35,2.87,.069,enamel);
    block(B,p,-.164,.164,2.47,2.76,.071,.084,iron);
    for(let u=-.14;u<.121;u+=.1)plane(B,p,u,u+.075,2.59,2.72,.091,enamel);
  }
}

function garageDoor(D,f,door,y) {
  const u=door.at*f.length,a=u-door.width/2,b=u+door.width/2;
  const fill=c(door.solid),rim=fill.clone().multiplyScalar(.67),stile=fill.clone().multiplyScalar(1.21);
  block(D,f,u-.041,u+.041,y,y+door.height,.073,.122,rim);
  for(const x of [a,u+.03]){
    const stop=x+door.width*.5-.04;
    for(let q=x+.08;q<stop;q+=.23)plane(D,f,q,q+.024,y+.065,y+door.height-.072,.084,stile);
    for(const h of [y+.21,y+1.52,y+2.62])block(D,f,x,stop,h,h+.063,.079,.107,rim);
    for(const h of [y+.4,y+2.21]) {
      const j=x===a?a:b;
      block(D,f,j-.051,j+.051,h,h+.181,.09,.16,iron);
    }
  }
  block(D,f,u-.25,u-.083,y+1.08,y+1.12,.108,.192,iron);
}
function drainage(B,D,f,h){
  for(const u of [1.02,f.length-1.02]){
    const p=(d,y)=>f.point(u,y,d);
    beam(B,p(.33,h-.07),p(.14,h-.46),.105,.104,zinc);
    beam(B,p(.14,h-.46),p(.14,.53),.113,.113,zinc);
    beam(B,p(.14,.54),p(.39,.31),.115,.115,zinc);
    for(let y=.93;y<h-.54;y+=2.52)block(D,f,u-.073,u+.073,y,y+.055,0,.214,dark);
  }
}
function dormer(B,f,at,y,w,h,depth,front,top){
  const u=f.length*at;
  const p=(s,d,g)=>f.point(u+w*s*.5,y+h*g,-d);
  B.face(p(-1,0,0),p(1,0,0),p(0,0,1),front);
  for(const s of [-1,1]) {
    B.quad(p(s,0,0),p(0,0,1),p(0,depth,1),p(s,depth,0),top);
    beam(B,p(s,-.034,0),p(0,-.034,1),.093,.094,top);
  }
  for(let j=0;j<3;j++)plane(B,f,u-w*.146,u+w*.146,y+.16+j*.117,y+.218+j*.117,.029,iron);
}

function wardTrim(B,near,at,wards,site){
  for(const b of site.buildings){
    const model=wards.get(b.id);
    if(!model)continue;
    const {base,walls,eave}=model;
    for(const [i,f] of walls.entries()){
      if(f.length<2.2)continue;
      const doors=b.entries?.filter(d=>d.edge===i)??[];
      const down=f.length>13&&b.floors>1||b.id==='hosp.b4769'&&f.length>28;
      const trim=b.id==='hosp.b4769';
      if(down)block(B,f,.02,f.length-.02,eave-.14,eave-.03,.17,.32,zinc);
      if(!down&&!trim&&!doors.length)continue;
      near.add(f.point(f.length*.5,0),D=>{
        if(down)drainage(D,D,f,eave);
        if(trim){
          const white=c('#ded8c1');
          for(const [t,y,w,h,type] of b.facades[i].windows){
            if(type!=='arch'||doors.some(d=>Math.abs(d.at-t)*f.length<(d.width+w)*.5+.24))continue;
            const u=t*f.length;
            for(const s of [-1,1]){
              const x=u+s*(w*.5+.136);
              block(D,f,x-.054,x+.054,y-.27,y+h+.14,.006,.129,white);
              block(D,f,x-.092,x+.092,y-.27,y-.13,0,.181,white);
            }
            block(D,f,u-w*.5-.21,u+w*.5+.21,y-.17,y-.045,.052,.232,white);
            block(D,f,u-.136,u+.136,y+h+w*.44+.02,y+h+w*.44+.24,.01,.143,white);
          }
        }
        for(const d of doors){
          const u=d.at*f.length;
          const g=grade(at,f.point(u,0,.35))-base;
          if(!d.steps){
            const y=g+d.threshold;
            const a=u-d.width/2-.16,b=u+d.width/2+.16;
            block(D,f,a,b,g-.15,y,0,.32,concrete);
            D.quad(f.point(a,y,.32),f.point(b,y,.32),f.point(b,g+.052,.89),f.point(a,g+.052,.89),concrete);
            if(d.bay)garageDoor(D,f,d,y);
          }
          if(d.canopy){
            const [width,depth,h]=d.canopy;
            block(D,f,u-width/2,u+width/2,g+h+.17,g+h+.27,depth,depth+.061,dark);
            block(D,f,u-.28,u+.28,g+h-.092,g+h,.56,.79,enamel);
          }
        }
      });
    }
  }
  const redBlock=wards.get('hosp.b4769');
  dormer(B,redBlock.walls[2],.49,4.66,2.15,1.02,3.35,c('#8b573c'),c('#67413a'));
  const main=wards.get('hosp.main_4767');
  const f=main.walls[11];
  verticalLadder(B,B,(s,q,y)=>f.point(s,y,q),f.length-1.8,.35,2.91,main.eave,.61);
  dormer(B,f,.59,main.eave+.1,1.97,.83,2.9,c('#927a62'),dark);
  const wing=plan.outline.b4768;
  const g=at(...wing[2]);
  const pediment=wallFrame(wing[2],wing[3],g);
  const width=pediment.length,centre=width*.5;
  // Broad central pediment overlooking the drive, visible between the two
  // projecting return wings from the main gate.
  const p=(s,h,d)=>pediment.point(centre+s,h,d);
  const top=p(0,9.25,.18);
  B.face(p(-7.52,7.04,.18),p(7.52,7.04,.18),top,c('#a58b71'));
  for(const side of [-1,1]){
    B.quad(p(side*7.61,7.05,.31),p(0,9.36,.31),p(0,9.36,-8.1),p(side*7.61,7.05,-8.1),c('#6f7e80'));
    beam(B,p(side*7.63,7.04,.35),p(0,9.36,.35),.15,.12,zinc);
  }
  block(B,pediment,centre-.67,centre+.67,7.46,7.98,.17,.27,dark);
  for(let i=-2;i<=2;i++)block(B,pediment,centre-.66,centre+.66,7.72+i*.099,7.75+i*.099,.28,.31,zinc);
  near.add(p(0,3,0),D=>board(D,pediment,centre+1.82,2.1,.141,1.26,.35,'НЕКРАСОВА 1',paint));
}

function wheelchairRamp(B,at,model) {
  const f=model.walls[6],u=f.length*.84,top=u-2.925,end=top-5.02;
  const y=grade(at,f.point(u,0,.35))-model.base+.48;
  const toe=grade(at,f.point(end,0,.95))-model.base+.068;
  const p=f.point;
  B.quad(p(top,y,.06),p(end,toe,.06),p(end,toe,1.42),p(top,y,1.42),concrete);
  for(const z of [.06,1.42]){
    B.quad(p(top,y,z),p(end,toe,z),p(end,toe-.23,z),p(top,y-.63,z),concrete);
    for(const h of [.18,.7,.93])beam(B,p(top,y+h,z),p(end,toe+h,z),.039,.039,iron);
    for(let i=0;i<=4;i++){
      const q=top+i*(end-top)/4,h=y+i*(toe-y)/4;
      beam(B,p(q,h,z),p(q,h+.93,z),.048,.048,iron);
    }
  }
  const right=u+2.83;
  for(const d of [.19,1.43,2.33]){
    const h=d>2?y-.32:y;
    beam(B,p(right,h,d),p(right,h+.89,d),.047,.047,iron);
  }
  beam(B,p(right,y+.89,.19),p(right,y+.89,1.43),.05,.05,iron);
  beam(B,p(right,y+.89,1.43),p(right,y+.57,2.33),.05,.05,iron);
}

// A period UAZ is a scale reference for the through canopy and the turning bay.
function ambulance(B,near,at,collision,model) {
  const f=model.walls[11],point=f.point(.43*f.length-.26,0,4.47);
  const axes=[[-1.18,.935,.38,.24],[1.21,.935,.38,.24]];
  const P=groundedVehicleFrame(xz(point),70,1,(x,z)=>at(x,z)+.062,axes);
  const finish={paint:'#e9e7d8'};
  drawVehicle(B,'uaz452',P,finish);
  collision.insert([[xz(P(-2.2,-.95,0)),xz(P(2.2,-.95,0)),xz(P(2.2,.95,0)),xz(P(-2.2,.95,0))]]);
  near.add(point,D=>{
    drawVehicle(D,'uaz452',P,finish,true);
    for(const side of [-1,1]){
      const p=(s,h,add=0)=>P(s,side*(.87+(h-.44)*.087+.014+add),h);
      D.quad(p(-2.02,.89),p(2.02,.89),p(2.02,1.07),p(-2.02,1.07),red);
      D.quad(p(-.55,.69,.005),p(.08,.69,.005),p(.08,1.29,.005),p(-.55,1.29,.005),enamel);
      for(const [w,h]of [[.23,.08],[.08,.23]])D.quad(p(-.24-w,.99-h,.011),p(-.24+w,.99-h,.011),p(-.24+w,.99+h,.011),p(-.24-w,.99+h,.011),red);
    }
    pipe(D,[P(1.11,0,2.11),P(1.11,0,2.2)],.14,iron,10,true);
    pipe(D,[P(1.11,0,2.2),P(1.11,0,2.38)],.105,c('#286bb1'),10,true);
  });
}

function gazebo(B,near,at,collision) {
  const x=-545.25,z=-1227.67,y=at(x,z)+.21,r=2.11;
  const roof=c('#87594a');
  const p=(k,r,h)=>[x+r*Math.cos(k*Math.PI/4),y+h,z+r*Math.sin(k*Math.PI/4)];
  shell(B,x,z,y-.47,y,r,r,concrete,8);
  disc(B,x,z,y,r,concrete,8);
  shell(B,x,z,y+2.27,y+3.26,r+.32,0,roof,8);
  for(let k=0;k<8;k++){
    beam(B,p(k,r,0),p(k,r,2.46),.108,.108,wood);
    beam(B,p(k,r,2.24),p(k+1,r,2.24),.14,.15,wood);
    beam(B,p(k,r+.32,2.27),p(k,0,3.29),.044,.056,dark);
    if(k===0||k===4)continue;
    const f=wallFrame(xz(p(k,r,0)),xz(p(k+1,r,0)),y);
    block(B,f,.026,f.length-.026,.81,.88,-.048,.07,wood);
    block(B,f,.026,f.length-.026,.38,.446,-.42,.012,wood);
    footprint(collision,f,.026,f.length-.026,-.42,.04);
    near.add(p(k,r,0),D=>{
      for(let i=.15;i<f.length-.1;i+=.182)block(D,f,i-.024,i+.024,0,.82,-.027,.015,wood);
    });
  }
}
function paths(B,near,at,site) {
  // A short run of whitewashed curb separates the footway and the grass
  // island between the central ward and the covered entrance.
  for(const line of [
    [[-607.5,-1276.5],[-598.8,-1279.7],[-589.8,-1283.1],[-578.8,-1287]],
    [[-580.5,-1285],[-586.7,-1281],[-595.6,-1275.2],[-606.7,-1267.8]],
    [[-562,-1279],[-556.5,-1263.4],[-550.4,-1246.8],[-542.6,-1225]],
  ]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(a-x,b-z)/1.2);
      const p=t=>{const u=x+(a-x)*t,v=z+(b-z)*t;return [u,at(u,v)+.077,v];};
      for(let s=0;s<n;s++)beam(B,p(s/n),p((s+.989)/n),.13,.17,c('#b5b5a6'));
    }
  }
  for (const [x,z,bearing] of [[-582.1,-1283.7,240],[-603.8,-1262.4,70],[-590.1,-1232.1,68],
    [-550.37,-1237.41,160],[-674.1,-1184.5,158],[-613.6,-1203.6,70]]) {
    const f=frame(at,x,z,bearing,.034);
    near.add(f.point(0,0),D=>{
      bench(D,f,0,0);
      const [px,,pz]=f.point(1.56,0,.21),h=at(px,pz);
      shell(D,px,pz,h,h+.67,.14,.21,dark,8);
      disc(D,px,pz,h+.59,.194,iron,8);
    });
  }
  for(const [x,z,a] of [[-581.24,-1285.65,75],[-610.8,-1273.48,50],[-595.5,-1231.6,305],
    [-562.4,-1213.5,19],[-657.5,-1204.2,330],[-668.1,-1280.3,297],[-647.3,-1301.93,130]]) {
    const f=frame(at,x,z,a);
    beam(B,f.point(0,-.12),f.point(0,6.82),.133,.132,dark);
    block(B,f,-.081,.081,-.11,1.37,-.08,.08,enamel);
    beam(B,f.point(0,6.52),f.point(1.36,6.98),.068,.063,zinc);
    block(B,f,.97,1.71,6.9,7.021,-.19,.19,zinc);
    block(B,f,1.05,1.65,6.81,6.905,-.14,.14,enamel);
  }
  const sign=frame(at,...site.noEntry,160);
  board(B,sign,0,2.17,.12,.94,.164,'КРОМЕ',enamel,iron);
  board(B,sign,0,2.02,.12,.94,.164,'СЛУЖЕБНОГО',enamel,iron);
  board(B,sign,0,1.87,.12,.94,.164,'ТРАНСПОРТА',enamel,iron);
}

function parkSteps(B,at) {
  const {start,end,level,flights,tread,rise,steps}=parkStair;
  const f=wallFrame(start,end,level),p=f.point;
  // Sit the two edges of each tread above the actual triangular terrain.
  const height=s=>Math.max(...[-.82,0,.82].map(q=>grade(at,p(s,0,q))))-level+.109;
  let previous;
  for(const from of flights){
    const top=from+steps*tread;
    const base=height(from)+rise;
    let last=base;
    for(let n=0;n<steps;n++){
      const s=from+n*tread;
      last=Math.max(base+n*rise,height(s+tread));
      block(B,f,s,s+tread,last-.48,last,-.87,.87,concrete);
    }
    if(previous)block(B,f,previous.top,from,previous.last-.4,previous.last,-.87,.87,concrete);
    for(const q of [-.79,.79]){
      for(let n=0;n<=steps;n+=3){
        const u=n/steps,y=base+(last-base)*u,s=from+u*steps*tread;
        beam(B,p(s,y-.23,q),p(s,y+.91,q),.047,.047,iron);
      }
      for(const h of [.24,.91]){
        beam(B,p(from,base+h,q),p(top,last+h,q),.055,.055,iron);
        if(previous)beam(B,p(previous.top,previous.last+h,q),p(from,base+h,q),.055,.055,iron);
      }
    }
    previous={top,last};
  }
}

export function finishHospital(B,details,at,collision,models,paving,site) {
  wardTrim(B,details,at,models,site);
  wheelchairRamp(B,at,models.get('hosp.main_4767'));
  ambulance(B,details,at,collision,models.get('hosp.main_4767'));
  gazebo(B,details,at,collision);
  busStop(B,details,at,collision);
  paths(B,details,at,site);
  parkSteps(B,at);
}
