import * as THREE from 'three';
import { wallFrame, plane, block } from './architecture.js';
import { shell, beam, pipe } from './plant.js';
import { southPoint as pt, southStation, southSplits } from './yuzhnaya_ground.js';
import { stops, zebras, southYard } from './yuzhnaya_paving.js';
import { southSigns } from './yuzhnaya_signs.js';
import { groundedVehicleFrame, drawVehicle } from './vehicles.js';

const color=t=>new THREE.Color(t);
const steel=color('#737978'),rail=color('#9d9f95'),light=color('#e0dbcd'),glass=color('#566973'),
  dark=color('#464842'),red=color('#a73225'),rust=color('#81462d'),oxide=color('#583a2c'),
  white=color('#f1ede0'),sand=color('#a79f8b'),concrete=color('#c0bbad'),yellow=color('#d8a34b');
const mix=THREE.MathUtils.lerp;

function here(at,s,q,dy=0){
  const [x,z]=pt(s,q);
  return [x,at(x,z)+dy,z];
}
function frame(at,s,q,dir,dy=0){
  const p=pt(s,q);
  return wallFrame(p,pt(s+dir,q),at(...p)+dy);
}
function footprint(collision,f,u,v,a,b){
  collision.insert([[[u,a],[v,a],[v,b],[u,b]].map(([x,z])=>{
    const [X,,Z]=f.point(x,0,z);return [X,Z];
  })]);
}

// The back panels stand beyond the platform. The front opens towards the bay.
function shelter(B,at,collision,sign,s,side,name){
  const f=frame(at,s,side*10.38,side,.161);
  const wide=name==='РМЗ',w=wide?2.82:2.08;
  const bar=(...args)=>block(B,f,...args);
  bar(-w,w,2.42,2.54,-.12,1.97,steel);
  bar(-w,w,2.52,2.58,-.12,2,light);
  bar(-w,w,2.1,2.56,1.91,2.01,light);
  bar(-w,w,.34,2.4,-.01,.045,color('#abaeaa'));
  bar(-w,w,.31,.39,.06,.13,red);
  for(const y of [.92,1.55,2.15])bar(-w,w,y,y+.055,.055,.132,red);
  const n=wide?5:4;
  for(let i=0;i<=n;i++){
    const u=mix(-w,w,i/n);
    bar(u-.044,u+.044,-.1,2.45,.02,.12,red);
  }
  for(const u of [-w,w]){
    bar(u-.053,u+.053,.22,2.39,.12,1.3,light);
    bar(u-.07,u+.07,-.12,2.47,1.27,1.39,red);
    footprint(collision,f,u-.065,u+.065,0,1.39);
  }
  bar(w-.16,w+.08,-.07,2.52,1.36,1.95,light);
  bar(w-.43,w-.23,-.07,2.52,1.4,1.64,red);
  const x=w-.76;
  B.quad(f.point(x-.54,2.11,2.016),f.point(x-.18,2.11,2.016),f.point(x+.1,2.55,2.016),f.point(x-.25,2.55,2.016),red);
  sign(f,w-.13,2.14,2.028,.37,.36,'А','#d1cec0','#bb2919');
  sign(f,-.51,2.13,2.026,wide?2.61:2.74,.38,name,'#d7d4c7');
  for(const u of [-1.17,.3,1.17])bar(u-.05,u+.05,-.08,.44,.34,.47,red);
  for(const y of [.37,.63,.89])bar(-1.58,1.58,.45,.51,y-.11,y+.11,color('#9b663e'));
  footprint(collision,f,-w,w,0,.16);
  footprint(collision,f,-1.55,1.55,.26,.99);
}
function signpost(B,at,sign,s,q,name,side=Math.sign(q),bottom=2.02,second){
  const p=pt(s,q),y=at(...p),f=wallFrame(p,pt(s,q-side),y);
  const w=name==='turn'?2.54:name==='pedestrian'?.89:name==='bus'?.49:.73;
  const h=name==='turn'?.65:name==='bus'?.84:w;
  const pole=u=>{
    const [x,,z]=f.point(u,0);
    shell(B,x,z,y-.4,y+bottom+h-.12,.051,.039,rail,7);
    shell(B,x,z,y-.13,y+.2,.095,.083,steel,7);
  };
  if(name==='turn'){pole(-.89);pole(.89);}else pole(0);
  sign(f,0,bottom,.064,w,h,name);
  if(second)sign(f,0,bottom-.8,.064,.72,.72,second);
  if(name==='pedestrian'||name==='bus')sign(wallFrame(p,pt(s,q+side),y),0,bottom,.064,w,h,name);
}

function barrier(B,at,a,b,q,kind,dy=0){
  const hand=kind==='rail',solid=kind==='wall',guard=kind==='crash';
  const height=solid?2.34:guard?.83:1.09;
  const gaps=southSplits(a,b),unit=solid?3.7:hand?2.4:3.8;
  const top=(s,r,h)=>here(at,s,r,h+dy);
  const post=(s,r,h,d,fill)=>beam(B,top(s,r,-.28),top(s,r,h),d,d,fill);
  for(let j=1;j<gaps.length;j++){
    const u=gaps[j-1],v=gaps[j],n=Math.ceil((v-u)/unit);
    if(j===1)post(u,q,height,solid?.22:.09,steel);
    for(let k=0;k<n;k++){
      const l=mix(u,v,k/n),r=mix(u,v,(k+1)/n);
      const run=(h,w,d,t,shift=0)=>beam(B,top(l,q+shift,h),top(r,q+shift,h),w,d,t);
      if(solid){
        const tone=(k%5===2?sand:concrete).clone().multiplyScalar(.89+.09*Math.cos(l*1.81));
        const shift=q>0?-.07:.07;
        B.quad(top(l,q,-.47),top(r,q,-.47),top(r,q,height-.11),top(l,q,height-.11),tone);
        run(height-.11,.175,.095,steel);run(.19,.16,.27,sand);
        run(height-.48,.052,.029,rail,shift);
        post(r,q,height,.205,concrete);
      }else if(guard){
        post(r,q,.78,.119,steel);
        const foot=s=>Math.min(1,(s-a)/3.52,(b-s)/3.52);
        for(const h of [.54,.7])
          beam(B,top(l,q-.136,.07+(h-.07)*foot(l)),top(r,q-.136,.07+(h-.07)*foot(r)),.114,.154,rail);
        if(k%2===0&&foot(r)>.9)post(r,q-.195,.79,.048,light);
      }else{
        post(r,q,height,.064,steel);
        run(.14,.045,.05,rail);run(1.07,.055,.063,rail);
        const bars=Math.round((r-l)/.275);
        for(let i=1;i<bars;i++){
          const t=mix(l,r,i/bars);
          const p=top(t,q,.136),e=top(t,q,1.08);
          // Two crossed strips read as narrow balusters from either side.
          for(const [x,z] of [[.014,0],[0,.014]]){
            const [a,y,b]=p;
            B.quad([a-x,y,b-z],[a+x,y,b+z],[a+x,e[1],b+z],[a-x,e[1],b-z],rail);
          }
        }
      }
    }
  }
}

function mainTrestle(B,at,collision){
  const mid=398.75,q0=-8.48,q1=9.31,soffit=at(...pt(mid,0))+6.34;
  const truss=(q,u,h)=>{
    const [x,z]=pt(mid+u,q);
    return [x,soffit+h,z];
  };
  for(const q of [q0,q1]){
    const x=pt(mid,q),f=frame(at,mid,q,1);
    const y0=at(...x),high=soffit-y0+.94;
    block(B,f,-.73,.73,-.75,.34,-.62,.62,concrete);
    footprint(collision,f,-.66,.66,-.57,.57);
    for(const u of [-.45,.45])for(const v of [-.33,.33]){
      block(B,f,u-.07,u+.07,.22,high,v-.07,v+.07,rust);
      block(B,f,u-.13,u+.13,.28,.4,v-.13,v+.13,oxide);
    }
    for(let i=0;i<5;i++){
      const a=mix(.36,high,i/5),b=mix(.36,high,(i+1)/5);
      for(const side of [-1,1]){
        beam(B,f.point(-.45,a,.33*side),f.point(.45,b,.33*side),.064,.064,oxide);
        beam(B,f.point(.45,a,.33*side),f.point(-.45,b,.33*side),.064,.064,rust);
        beam(B,f.point(.45*side,a,-.35),f.point(.45*side,b,.35),.058,.058,oxide);
      }
      block(B,f,-.54,.54,b-.083,b,-.41,.41,rust);
    }
    for(const u of [-.41,.41]){
      for(const y of [high-2.96,high-1.34]) {
        const d=q<0?1:-1;
        beam(B,f.point(u,y),f.point(u,y,1.18*d),.112,.133,rust);
        beam(B,f.point(u,y-.76),f.point(u,y,d),.071,.071,oxide);
      }
    }
    const beyond=q>0?21.2:-12.45;
    pipe(B,[here(at,mid,beyond,-.08),truss(beyond,0,-2.04),truss(q,0,-2.04),truss(q,0,1.04)],.145,concrete,9,true);
  }
  for(const u of [-.41,.41]){
    beam(B,truss(q0,u,0),truss(q1,u,0),.116,.122,oxide);
    beam(B,truss(q0,u,.79),truss(q1,u,.79),.124,.119,rust);
  }
  const n=13;
  for(let i=0;i<n;i++) {
    const q=mix(q0,q1,i/n),r=mix(q0,q1,(i+1)/n);
    beam(B,truss(q,-.42,0),truss(q,.42,0),.067,.066,oxide);
    beam(B,truss(q,-.42,.8),truss(q,.42,.8),.085,.1,rust);
    beam(B,truss(q,-.42,0),truss(r,.42,0),.067,.068,oxide);
    for(const u of [-.41,.41]){
      beam(B,truss(q,u,0),truss(q,u,.84),.069,.073,rust);
      beam(B,truss(q,u,i<n/2?.79:0),truss(r,u,i<n/2?0:.79),.066,.06,rust);
    }
    if(i%2===0)shell(B,...pt(mid,q),soffit+.83,soffit+1.09,.18,.18,steel,7);
  }
  pipe(B,[truss(q0,0,1.04),truss(q1,0,1.04)],.143,light,10);
  pipe(B,[truss(q0,.3,.96),truss(q1,.3,.96)],.065,rust,7);

  // The smaller, second pipe crosses at the next works access.
  const y=at(...pt(568,0))+5.96;
  const span=[pt(568,-10.8),pt(568,8.31),pt(560,24.3),pt(555,33.5)];
  const points=span.map(([x,z])=>[x,y,z]);
  pipe(B,points,.158,sand,10,true);
  for(const [x,,z] of points){
    shell(B,x,z,at(x,z)-.28,y-.05,.115,.108,oxide,7);
    shell(B,x,z,y-.29,y-.17,.24,.24,steel,7);
  }
  for(let i=1;i<span.length;i++)beam(B,[points[i-1][0],y-.19,points[i-1][2]],[points[i][0],y-.19,points[i][2]],.16,.106,oxide);
}
const railStart=[-507,-971.06],railEnd=[-481,-972.96];
const deckFrame=wallFrame(railStart,railEnd,0);
const left=8.79,right=16.65;
function deckLevel(d){
  if(d<-2)return mix(.06,.277,(d+5.4)/3.4);
  if(d>2)return mix(.277,.094,(d-2)/3.32);
  return .277;
}
export function gateHeight(x,z,at){
  if(x< -500||x> -487||z< -979||z> -965)return;
  const dx=x-railStart[0],dz=z-railStart[1];
  const u=dz*deckFrame.nx-dx*deckFrame.nz,d=dx*deckFrame.nx+dz*deckFrame.nz;
  if(u>=left&&u<=right&&d>=-5.4&&d<=5.32)return at(x,z)+deckLevel(d);
}
function worksGate(B,at,sign,collision) {
  // Parallel to the actual rail centreline. Leave a flangeway at both rails.
  const on=(u,d)=>{
    const [x,,z]=deckFrame.point(u,0,d);
    return [x,at(x,z)+deckLevel(d),z];
  };
  for(const [v,w,tone] of [[-5.4,-2,sand],[-2,-.878,concrete],
    [-.64,.64,rail],[.88,2,concrete],[2,5.32,sand]]){
    for(let i=0;i<6;i++) {
      const u=mix(left,right,i/6),r=mix(left,right,(i+1)/6);
      B.quad(on(u,v),on(r,v),on(r,w),on(u,w),tone);
    }
  }
  // Open concrete-panel fence, red-and-white gate and the two wing leaves.
  for(const [a,b,q] of [[259,339.45,24.5],[348.65,394,24.5]]){
    barrier(B,at,a,b,q,'wall');
    const u=a<300?b:a,f=frame(at,u,q,1);
    block(B,f,-.22,.22,-.32,2.89,-.21,.21,concrete);
    footprint(collision,f,-.22,.22,-.21,.21);
    block(B,f,-.29,.29,2.82,2.97,-.29,.29,oxide);
    for(const y of [.39,1.41,2.24])block(B,f,-.06,.06,y,y+.07,-3.95,0,steel);
    for(let t=0;t<28;t++){
      const d=-.14*t;
      block(B,f,-.043,.043,.32,2.36,d-.028,d+.026,t%2?color('#425345'):dark);
    }
    for(let i=0;i<8;i++)block(B,f,-.071,.071,1.21,1.37,-.49*(i+1),-.49*i,i%2?red:white);
    footprint(collision,f,-.07,.07,-3.93,-.14);
  }
  const f=frame(at,348.16,22,1);
  block(B,f,-.065,.065,-.31,3.69,-.06,.06,steel);
  sign(f,0,1.91,.07,.72,.72,'stop');
  sign(f,0,1.06,.07,.71,.71,'arrow');
  for(const i of [-1,1]){
    const p=u=>f.point(u,3.1+u*.43*i,.094+.036*i);
    beam(B,p(-.86),p(.86),.16,.16,red);
    for(const u of [-.5,0,.5])beam(B,p(u-.135),p(u+.135),.17,.171,white);
  }
  const base=at(...pt(344,0));
  const posts=[pt(339.16,23.5),pt(350.11,24.11),pt(376.25,23.55)];
  for(const [x,z] of posts)shell(B,x,z,at(x,z)-.15,base+5.5,.097,.074,dark,7);
  for(let i=1;i<posts.length;i++)for(const h of [4.93,5.35]){
    const [a,b]=posts[i-1],[x,z]=posts[i];
    const cable=Array.from({length:10},(_,j)=>[mix(a,x,j/9),base+h-.29*Math.sin(Math.PI*j/9),mix(b,z,j/9)]);
    pipe(B,cable,.016,dark,4);
  }
}

export function southLights(records){
  const lamps=records.filter(([x,z])=>{
    const v=southStation(x,z);
    return !v||v[0]<84||v[0]>1369||Math.abs(v[1])>9.2;
  });
  for(const [s,q] of [[103,-7.44],[139,-10.22],[164,-9.19],[181,8.34],[214,10.14],
    [249,-6.97],[283,-6.85],[313,-7.53],[344,-7.42],[359,7.33],[385,-6.74],
    [412,6.72],[444,6.86],[475,6.75],[507,6.85],[538,6.9],[578,6.83],[610,6.74],[635,6.72],
    [662,-6.42],[705,7.4],[787,-6.78],[839,10.1],[915,-10.32],[975,-6.94],[1060,7],[1174,7]]){
    const [x,z]=pt(s,q),[a,b]=pt(s,0);
    lamps.push([x,z,Math.atan2(z-b,a-x),'pole']);
  }
  return lamps;
}

export function southTrees(trees,inside,distance){
  const keep=trees.filter(([x,z,h])=>{
    if(x>-505&&x<-427&&z>-975&&z<-895&&
      (inside(x,z,southYard)||southYard.some((p,i)=>distance(x,z,p,southYard[(i+1)%southYard.length])[0]<.5+h*.23)))return false;
    const v=southStation(x,z);
    if(!v)return true;
    const [s,q]=v;
    if(s<56||s>1370)return true;
    if(s<239&&q>9&&q<23)return false;
    if(s>252&&s<400&&q>0&&q<27)return false;
    if(s>779&&s<868&&q>0&&q<25)return false;
    if(s>1208&&s<1331&&q>0&&q<53)return false;
    if(s>1197&&s<1276&&q<0&&q>-38)return false;
    if(s>1102&&s<1173&&q>0&&q<19)return false;
    if(s>980&&Math.abs(q)<17)return false;
    return Math.abs(q)>10.5;
  });
  let state=53267;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const plant=(s,q,h,t)=>{
    const [x,z]=pt(s,q);
    keep.push([x,z,h,t,Math.floor(rnd()*6)]);
  };
  function band(a,b,q,w,low,high,gap,bush=false) {
    for(let s=a;s<b;s+=gap*(.64+.8*rnd())){
      const h=low+(high-low)*rnd(),offset=q+w*rnd();
      plant(s,offset,h,bush?6:rnd()<.29?2:rnd()<.6?0:5);
    }
  }
  // Close-growing deciduous stands on the uphill side, low growth at
  // junctions. Keep the view through the openings and along the rails.
  for(const [a,b] of [[86,114],[117,190],[195,344],[350,386],[406,556],[574,655]]){
    band(a,b,-12.65,-4,5.2,11.5,4.9);
    band(a,b,-10.7,-1.75,2,4.9,2.37,true);
  }
  for(const [a,b] of [[78,114],[192,228],[244,335],[569,661]])band(a,b,-7.4,-1.9,.69,1.95,1.74,true);
  band(99,170,21.5,2.4,1.66,4.25,2.9,true);
  band(111,167,24.3,3,5.9,10.9,6.8);
  band(187,245,23.8,1.85,2.1,4.5,2.22,true);
  band(260,300,20.5,2.22,.75,2.15,2.05,true);
  band(292,323,21.65,1.65,5.5,10.9,5.84);
  band(296,321,20.45,1,1.4,3,2.2,true);
  band(354,391,19.6,3,2.1,4.2,2.53,true);
  band(366,389,21.6,1.7,5.1,9.6,6.8);
  band(401,423,11.7,2.69,.87,1.65,2.4,true);
  band(440,454,10,1.9,1.74,3.6,2.33,true);
  band(575,659,10.8,6.83,3.4,9.43,5.52);
  band(595,665,8.72,3,1.37,3.85,2.26,true);
  band(650,782,13.8,4.56,4.6,11.36,5.82);
  band(648,782,7.72,3.45,1.26,3.5,2.69,true);
  band(761,874,-8.28,-1.8,2.48,4.78,2.3,true);
  band(798,874,-12.95,-4.62,4.2,9.27,5.03);
  band(885,911,-12.85,-3,2.19,6.5,3.7);
  for(const [a,b,q] of [[876,881,9],[903,936,9],[962,972,8],[997,1021,9],[1032,1099,9],[1178,1181,9],
    [1020,1025,-12],[1098,1105,-9],[1151,1167,-7.9],[1280,1321,-11]]){
    band(a,b,q,Math.sign(q)*1.8,1.41,3.52,2.23,true);
    if(b-a>18)band(a+4,b-3,q+Math.sign(q)*3,Math.sign(q)*1.4,5.6,9.3,8.66);
  }
  for(const [s,q,h] of [[171,24.9,12.7],[251,21.52,6.23],[388,16.2,7.9],[585,9.7,9.64],
    [785,11.72,8.75],[964,10,7.76],[1075,12,10.13],[1277,-15.4,6.42],[1320,-12.4,7.61]])plant(s,q,h,2);
  band(1287,1321,9.1,6.11,1.3,3.8,2.53,true);
  band(1290,1302,13.2,1.7,4.2,7.3,4.7);
  band(1310,1320,15.2,1.7,4.2,7.25,5.3);
  band(916,934,-15.1,-2.22,3.45,5.1,3.6,true);
  band(944,957,-23.94,-2.03,2.32,4.56,3.1,true);
  band(986,1007,14,3.32,3.68,5.97,4.53);
  band(78,118,21.88,3.02,1.09,2.11,2.55,true);
  band(247,290,10,1.38,.42,.94,1.33,true);
  band(270,315,22.01,.83,1.03,2.33,1.61,true);
  band(1184,1203,-7.2,-3.88,1.3,3.46,2.19,true);
  band(1186,1200,-13.17,-5.38,3.63,8.34,4.17);
  return keep;
}

export function southStreet(terrain,scene,Triangles,collision){
  const B=new Triangles(),at=terrain.heightAt,atlas=southSigns(scene,Triangles);
  const sign=atlas.draw;
  for(const [s,side,name] of stops){
    shelter(B,at,collision,sign,s,side,name);
    signpost(B,at,sign,s-3.9*side,side*8.86,'bus',side,2.39);
  }
  for(const s of zebras){
    for(const side of [-1,1])signpost(B,at,sign,s-2.55*side,side*6.85,'pedestrian');
  }
  for(const spec of [[77.5,7.29,'40'],[197,11.2,'priority'],[301,10.44,'lanes'],[329,12.4,'priority'],
    [343,-6.68,'turn',1,1.15],[365,7.13,'40'],[583,7.5,'40'],[619,7.51,'priority'],
    [722,-5.99,'island',1,1.28],[773,6.45,'40'],[823,7.15,'warning'],[947,6.5,'priority'],
    [1170,-7.25,'turn',1,1.24],[1215,6.48,'40'],[1360,7.04,'priority']]){
    signpost(B,at,sign,...spec);
  }
  for(const [a,b,q] of [[114,126,-9.5],[156,161,-10.13],[186,196,10.03],[212,218,10.14],[359,555,6.21],[574,636,6.21]])
    barrier(B,at,a,b,q,'rail',.108);
  for(const [a,b] of [[351.58,398.15],[636,772]])barrier(B,at,a,b,4.74,'crash');
  for(const [a,b,q] of [[383,397,-9.04],[400.1,560,-9.16]])barrier(B,at,a,b,q,'wall');
  for(const [a,b] of [[399,454],[455,523]]){
    const pipeRun=[];
    for(let s=a;s<=b;s+=2)pipeRun.push(here(at,s,-8.86,1.46));
    pipe(B,pipeRun,.085,rail,7,true);
  }
  worksGate(B,at,sign,collision);
  mainTrestle(B,at,collision);
  archStore(B,at,collision);
  roadsideWires(B,at);
  shopForecourts(B,at,sign,collision);
  atlas.finish();
  const mesh=B.mesh(new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}));
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
}

// Detached corrugated hangar beyond the two red-fronted arch warehouses.
// Its long axis runs along the street, unlike the pair facing the street.
function archStore(B,at,collision){
  const a=[307.83,-805.67],b=[318.13,-811.32];
  const f=wallFrame(a,b,at(319.38,-796.56)),w=f.length,length=26.54;
  const end=wallFrame(floorPoint(w,-length),floorPoint(0,-length),at(319.38,-796.56));
  function floorPoint(s,q){const [x,,z]=f.point(s,0,q);return [x,z];}
  const roof=(d,r,i)=>{
    const t=Math.PI*i/32;
    return f.point(w/2+(w/2+r)*Math.cos(t),.46+(5.59+r)*Math.sin(t),d);
  };
  const sheet=color('#778082'),rim=color('#5d666a'),shade=color('#6e7573');
  for(let i=0;i<32;i++){
    B.quad(roof(.16,0,i),roof(-length-.16,0,i),roof(-length-.16,0,i+1),roof(.16,0,i+1),i%2?sheet:shade);
    for(const z of [0,-length])B.face(f.point(w/2,.44,z),roof(z,0,i),roof(z,0,i+1),shade);
    for(let j=0;j<=24;j++){
      const z=-j*length/24;
      B.quad(roof(z,.048,i),roof(z-.068,.048,i),roof(z-.068,.048,i+1),roof(z,.048,i+1),rim);
    }
  }
  block(B,f,0,w,-1.14,.48,-length,0,steel);
  for(const wall of [f,end]){
    const x=w/2;
    block(B,wall,x-2.18,x+2.18,.02,4.21,0,.14,dark);
    block(B,wall,x-2.02,x+2.02,.05,4.06,.14,.168,color('#8a9192'));
    for(let j=-1.95;j<2.06;j+=.26)plane(B,wall,x+j,x+j+.042,.12,4,.175,rim);
    block(B,wall,x-.038,x+.038,.06,4.1,.18,.218,dark);
    block(B,wall,x-2.05,x+2.05,4.29,4.99,0,.164,concrete);
    for(const u of [x-2.13,x+2.13])block(B,wall,u-.068,u+.068,-.28,4.12,.12,.18,light);
  }
  footprint(collision,f,0,w,-length,0);
}
function roadsideWires(B,at){
  // Three service conductors on the small timber/concrete poles. Retain
  // the separate lattice high-voltage crossing at Kommunalnaya.
  const runs=[
    [[86,11.3],[121,11.6],[159,12.5],[194,14.4],[233,12.68],[271,11.28],[304,12.4],[332,19.84]],
    [[793,14.29],[837,16.74],[872,13.95],[906,13.12]],
    [[1054,14.28],[1098,11.59],[1139,9.36],[1177,9.25],[1214,9.25],[1254,10.33],[1293,10.12],[1330,10.4],[1364,10.8]],
    [[1099,-9.36],[1149,-7.13],[1187,-9.3],[1226,-9.26],[1262,-10.86],[1301,-10.33],[1338,-8.72],[1366,-11.28]]
  ];
  for(const row of runs){
    let prev;
    row.forEach(([s,q],i)=>{
      const [x,z]=pt(s,q),y=at(x,z),h=y+7.6+.28*Math.sin(i*3.85);
      const col=s>850&&i%3!==0?concrete:color('#735a43');
      shell(B,x,z,y-.27,h+.3,.123,.095,col,8);
      shell(B,x,z,y-.13,y+.65,.152,.148,steel,8);
      const pins=[];
      for(let j=0;j<3;j++){
        const [u,v]=pt(s,q+(j===1?-.34:.34)),b=h-.5*j;
        beam(B,[x,b-.09,z],[u,b-.09,v],.053,.046,steel);
        shell(B,u,v,b-.13,b+.045,.064,.056,dark,6);
        pins.push([u,b,v]);
        if(!prev)continue;
        const cable=Array.from({length:10},(_,k)=>{
          const t=k/9;
          return [mix(prev[j][0],u,t),mix(prev[j][1],b,t)-2.9*t*(1-t),mix(prev[j][2],v,t)];
        });
        pipe(B,cable,.018,dark,4);
      }
      prev=pins;
    });
  }
}

function shopForecourts(B,at,sign,collision) {
  // Concrete wheel stops on the gravel forecourt of the double arch.
  for(const s of [1226,1229.45,1232.9,1242.4,1245.85,1249.3,1252.75]){
    const f=frame(at,s,8.84,1);
    block(B,f,-1.31,1.31,-.055,.18,-.12,.12,concrete);
    for(const x of [-1.29,1.05])block(B,f,x,x+.24,.075,.191,-.13,.13,light);
  }
  for(const s of [1332,1335,1349,1353]){
    const f=frame(at,s,10.23,1);
    block(B,f,-1.12,1.12,-.15,.24,-.11,.11,sand);
  }
  // The station's tall blue totem stands on the island, clear of both
  // pump lanes and the access to the side street.
  const p=pt(1238,-10.62),f=wallFrame(p,pt(1238,-11.62),at(...p));
  const blue=color('#1c3c77');
  block(B,f,-.97,.97,-.12,.22,-.37,.37,concrete);
  block(B,f,-.82,.82,.18,5.22,-.23,.23,light);
  block(B,f,-.86,.86,1.12,3.98,-.27,.27,blue);
  sign(f,0,4.14,.241,1.54,.74,'V&V','#eeece3','#b33229');
  sign(f,0,2.13,.282,1.57,1.25,'АИ-92  АИ-95|ДТ','#203e75','#fff1c5');
  sign(f,0,1.27,.286,1.48,.54,'←','#203e75','#f9dd53');
  footprint(collision,f,-.97,.97,-.37,.37);
  // Small paved strips in front of the doors. Leave the approach to the
  // exposed end entrance and both exits from the gas station open.
  for(const [a,b,q] of [[986,1009,-6.5],[1119,1128,6.71],[1143,1162,6.72],[1348,1364,-9.89]]){
    for(let s=a;s<b;s+=1.9){
      const u=Math.min(b,s+1.9);
      const p=here(at,s,q,.109),r=here(at,u,q,.109);
      beam(B,p,r,.153,.15,(s-a)%3.8<1.85?concrete:sand);
    }
  }
  // Low open railing in front of the furniture shop.
  for(let s=1347;s<1364;s+=2.3){
    const l=s,r=s+2.31;
    beam(B,here(at,l,-10.04),here(at,l,-10.04,.64),.06,.06,red);
    beam(B,here(at,l,-10.04,.62),here(at,r,-10.04,.62),.058,.07,red);
    beam(B,here(at,l+.47,-10.04,.62),here(at,l+1.53,-10.04,.62),.071,.074,light);
  }
  const axles=[[-1.21,.8,0,.16],[1.21,.8,0,.16]];
  const truck=[[-1.63,.99,.36,.30],[1.75,.96,.36,.23]];
  for(const [s,q,turn,type,paint] of [
    [805.4,14.3,88,'vaz2107','#aab3ae'],[822.6,14.16,-91,'niva','#52625c'],
    [1114,-7.36,182,'vaz2109','#edeadc'],[1122.67,9.47,89,'niva','#684236'],
    [1146.15,9.67,-90,'vaz2107','#c3c8be'],[1159.54,9.51,-89,'vaz2109','#526d86'],
    [1249.34,12.07,-88,'vaz2107','#d5d3c6'],[1282.38,40,180,'gazelleVan','#cfd0c9'],
    [1328.64,31.23,55,'vaz2109','#3d5557'],[1336.23,-10.42,86,'niva','#b0afa4']
  ]){
    const [x,z]=pt(s,q),[a,b]=pt(s+.1,q),van=type==='gazelleVan';
    const heading=Math.atan2(a-x,z-b)*180/Math.PI+turn;
    const F=groundedVehicleFrame([x,z],heading,1,(u,v)=>at(u,v)+.055,van?truck:axles);
    for(const near of [false,true])drawVehicle(B,type,F,{paint},near);
    const l=van?2.76:2.09,w=van?1.01:.8;
    collision.insert([[[l,w],[l,-w],[-l,-w],[-l,w]].map(([s,q])=>{
      const [x,,z]=F(s,q,0);return [x,z];
    })]);
  }
}
