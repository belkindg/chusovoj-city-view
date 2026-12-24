// Low platforms on the Komarikhinskaya approaches and at Kamenka.
// The railway layer also owns their decks in the browser and desktop player.
// https://railwayz.info/photolines/photo/116539
// https://yandex.ru/maps/11108/perm-krai/stops/station__lh_9607501/
import {beam,shell,disc} from './plant.js';
import {train} from './plant_shops.js';
import {C,block,frame,length,mix,ribbon,walkSurfaces} from './west_rail_parts.js';
import {text} from './west_rail_station.js';
import {trackFittings} from './west_rail_equipment.js';
import {kalinoCrossings} from './west_rail_crossings.js';
import {stationBridge} from './west_rail_footbridge.js';
import {disusedLine,drainPipe} from './west_rail_remnants.js';

// A continuous chain of shared supports through the two throats. The gap
// either side of the footbridge leaves room for the four stair runs.
export const komarRows=[
  {start:[-41395,22020],end:[-41044,22069],half:34,first:39,step:51},
  {start:[-41044,22069],end:[-40887,22036],half:37,first:39,step:51},
  {start:[-40887,22036],end:[-40646,21915],half:43,first:35,step:46},
  {start:[-40646,21915],end:[-40354,21762],half:39,first:16,step:49.6},
  {start:[-40354,21762],end:[-40085,21621],half:39,first:30,step:45.8},
  {start:[-40085,21621],end:[-39954,21572],half:39,first:42,step:48},
  {start:[-39954,21572],end:[-39530,21569],half:36,first:34,step:47.8},
];

function surface(batch,walk,p) {
  const {front,rear,y,site}=p,N=front.length;
  const w=front.map((v,i)=>length(v,rear[i]));
  const ends=front.map((a,i)=>{
    if(!i||i===N-1&&site!=='island')return .417;
    if(p.notch) {
      const d=length(p.notch,a);
      return .202*Math.min(1,Math.max(0,(3.43-d)/1.96));
    }
    return 0;
  });
  const point=(i,q,h=0)=>{
    const [x,z]=mix(front[i],rear[i],q/w[i]);
    return [x,y+h-ends[i],z];
  };
  for(let i=1;i<N;i++) {
    const edge=(j,d=0,h=0)=>[point(j,d,h),point(j,w[j]-d,h)];
    const verge=(j,back)=>back
      ?[point(j,w[j]-.119,.008),point(j,w[j],.008)]
      :[point(j,0,.008),point(j,.119,.008)];
    const tone=site==='island'?C.old:site==='kamenka'?C.concrete:C.pavement;
    ribbon(batch,edge(i-1),edge(i),tone,C.stone,.658);
    for(const back of [true,false])
      ribbon(batch,verge(i-1,back),verge(i,back),back&&site==='village'?C.curb:C.white);
    if(site!=='island' && site!=='inner')beam(batch,...edge(i,.13,.006),.018,.01,C.joint);
    if(site==='village'&&i>1&&i<N-1) {
      const rule=j=>[point(j,.704,.009),point(j,.805,.009)];
      ribbon(batch,rule(i-1),rule(i),C.curb);
    }
    walk.deck(point(i-1,w[i-1]/2),point(i,w[i]/2),.5*(w[i-1]+w[i]),.044);
  }
  for(const i of [0,N-1])batch.quad(point(i,0),point(i,w[i]),point(i,w[i],-.62),point(i,0,-.62),C.concrete);
}

function board(batch,walk,P,halt=false) {
  const [russian,latin]=halt?['КАМЕНКА','KAMENKA']:['СТАНЦИЯ КОМАРИХИНСКАЯ','KOMARIKHINSKAYA STATION'];
  const width=halt?2.45:4.48,height=halt?.85:1.39;
  const bottom=1.62;
  for(const side of [-1,1]){
    const s=side*width*.294;
    block(batch,P,s,0,1.01,.079,.074,2.74,C.zinc);
    walk.protect(P(s),.56);
  }
  block(batch,P,0,0,bottom+height/2,width,.103,height,C.blue);
  block(batch,P,0,-.056,bottom+.103,width,.019,.203,C.red);
  block(batch,P,0,0,bottom+height,width+.096,.154,.045,C.iron);
  text(batch,P,russian,-width*.445,-.062,bottom+height*.636,halt?.257:.173);
  text(batch,P,latin,-width*.447,-.062,bottom+height*.294,halt?.148:.138,true);
  for(const s of [-width*.469,width*.469])
    for(const y of [bottom+.056,bottom+height-.067])block(batch,P,s,-.063,y,.042,.015,.04,C.zinc);
}

function seats(batch,P,s,q) {
  for(const u of [-.681,.681]) {
    block(batch,P,s+u,q,.231,.15,.447,.443,C.curb);
    block(batch,P,s+u,q,.041,.36,.52,.082,C.concrete);
  }
  for(const h of [-.18,-.06,.06,.18])block(batch,P,s,q+h,.474,2.04,.104,.068,C.white);
}

function canopy(batch,details,walk,P,width,depth,small=false) {
  const x=width/2,z=depth/2,H=small?2.31:2.48;
  const legs=small?1:4;
  for(let i=0;i<=legs;i++) {
    const s=(x-.096)*(2*i/legs-1);
    for(const q of [-z+.063,z-.063]) {
      block(batch,P,s,q,H/2-.043,.062,.073,H+.122,C.steel);
      walk.protect(P(s,q),.54);
    }
    beam(batch,P(s,-z,H+.085),P(s,z,H-.064),.074,.087,C.grey);
  }
  block(batch,P,0,z-.04,1.315,width-.135,.054,2.12,C.grey);
  if(small)for(const d of [-1,1])
    block(batch,P,d*(x-.08),.247,1.214,.051,depth-.52,2.08,C.zinc);
  const edge=s=>[P(s,-z-.22,H+.177),P(s,z+.118,H+.016)];
  ribbon(batch,edge(-x-.186),edge(x+.186),small?C.curb:C.zinc,C.steel,.084);
  block(batch,P,0,z-.328,.482,width-.19,.487,.075,C.grey);
  details.add(P(0),close=>{
    for(let s=-x;s<x;s+=.248)beam(close,...edge(s),.051,.021,C.bright);
    for(let s=-x+.22;s<x;s+=.41)block(close,P,s,z-.078,1.315,.041,.023,2.12,C.steel);
    for(let j=0;j<=legs;j++)block(close,P,(x-.15)*(2*j/legs-1),z-.38,.217,.063,.071,.51,C.steel);
    if(!small) {
      for(const s of [-x*.53,x*.53])block(close,P,s,0,H-.066,1.22,.157,.062,C.lamp);
      block(close,P,x+.463,z-.26,.428,.43,.39,.826,C.steel);
      block(close,P,x+.463,z-.26,.85,.38,.344,.022,C.shadow);
    }
  });
}

function access(batch,walk,P,s,q,width,depth) {
  const half=width/2;
  const edge=(d,h)=>[P(s-half,d,h),P(s+half,d,h)];
  const a=q-.13,b=q+depth;
  ribbon(batch,edge(a,0),edge(b,-.43),C.slab,C.concrete,.52);
  walk.deck(P(s,a),P(s,b,-.43),width,.058);
  for(const x of [-half,half])beam(batch,P(s+x,a,.023),P(s+x,b,-.406),.084,.076,C.curb);
}

// Pairs of pendant lights over the island, on the tension wire running
// between the crossbeams. The short hangers terminate above the benches.
function islandLights(batch,P) {
  // The portal nearest the stairs has a rusty double-web lattice, visible
  // at eye level on the bridge. Fit the front face to the same 49.6 m row.
  const beamFace=(j,h)=>P(-16.498,-24.39+37.32*j/18,7.77+h);
  for(const y of [0,.951])beam(batch,beamFace(0,y),beamFace(18,y),.093,.133,C.oxide);
  for(let j=0;j<=18;j++) {
    beam(batch,beamFace(j,0),beamFace(j,.951),.052,.066,C.oxide);
    if(j<18)beam(batch,beamFace(j,j%2?.951:0),beamFace(j+1,j%2?0:.951),.048,.066,C.oxide);
  }
  const wire=(s,t)=>P(s-49.6*t,.752,7.734-2.04*t*(1-t));
  for(let i=0;i<5;i++) {
    const s=-16.68-i*49.6;
    for(let j=0;j<8;j++)beam(batch,wire(s,j/8),wire(s,(j+1)/8),.029,.026,C.iron);
    const mid=s-24.8;
    beam(batch,wire(s,.5),P(mid,.752,5.366),.033,.04,C.charcoal);
    block(batch,P,mid,.752,5.366,1.05,.047,.064,C.iron);
    for(const side of [-1,1]) {
      const [x,y,z]=P(mid+side*.432,.752,5.121);
      shell(batch,x,z,y,y+.226,.213,.062,C.grey,10);
      disc(batch,x,z,y,.214,C.lamp,10);
    }
  }
}

function furnishings(batch,details,walk,P,ground) {
  // Front edge of the shelter paving on the village side.
  const Q=(s,q,h=0)=>P(s,q,.5+h);
  const edge=x=>[Q(x,15.91),Q(x,21.29)];
  ribbon(batch,edge(70.78),edge(93.67),C.slab,C.concrete,.65);
  walk.deck(Q(70.78,18.6),Q(93.67,18.6),5.38,.032);
  for(const i of [16.65,17.00])
    block(batch,Q,82.22,i,.012,22.66,.14,.024,C.yellow);
  for(let s=71.6;s<93.5;s+=1.047)
    beam(batch,Q(s,15.93,.005),Q(s,17.38,.005),.013,.013,C.joint);
  canopy(batch,details,walk,(s,q=0,h=0)=>Q(s+82.54,q+20.02,h),9.81,2.51);
  access(batch,walk,Q,158,15.9,1.74,2.96);
  access(batch,walk,Q,60.3,15.9,1.83,2.98);
  for(const s of [73.78,90.16]){
    block(batch,Q,s,16.82,.215,.998,1.027,.413,C.curb);
    block(batch,Q,s,16.82,.419,.91,.94,.024,C.brown);
    for(const dx of [-.27,0,.27])for(const dz of [-.23,.235])
      block(batch,Q,s+dx,16.82+dz,.489,.126,.151,.131,dx*dz<0?C.amber:C.wine);
  }
  for(const s of [32,182]) {
    const [x,,z]=P(s,17.46);
    board(batch,walk,frame([x,ground(x,z),z],[.88595,-.46378]));
  }
  for(const s of [-255,-224,-191,-161,-126,-93,-61]) {
    seats(batch,Q,s,-.32);
    walk.protect(Q(s,-.32),1.12);
  }
  islandLights(batch,P);
  // Steel stock stored between the last loop track and the service sheds.
  for(const x of [-134,-122,-111])for(let j=0;j<7;j++){
    const q=20.56+j*.54;
    block(batch,P,x,q,.13,10.32+j*.41,.24,.34,C.oxide);
    block(batch,P,x,q,.331,10.32+j*.41,.244,.07,C.steel);
  }
  // The long loading edge north of the unelectrified dead-end track.
  const ramp=(s,h)=>[P(s,-32.5,h),P(s,-37.2,h)];
  ribbon(batch,ramp(227,.13),ramp(235,.97),C.old,C.concrete,1.24);
  ribbon(batch,ramp(235,.97),ramp(294,.97),C.old,C.concrete,1.24);
  ribbon(batch,ramp(294,.97),ramp(301,.13),C.old,C.concrete,1.24);
  walk.deck(P(227,-34.85,.13),P(235,-34.85,.97),4.7);
  walk.deck(P(235,-34.85,.97),P(294,-34.85,.97),4.7);
  walk.deck(P(294,-34.85,.97),P(301,-34.85,.13),4.7);
}

function halt(batch,details,walk,p,ground) {
  const a=p.rear[0],b=p.rear.at(-1);
  const along=[b[0]-a[0],b[1]-a[1]];
  const P=frame([a[0],p.y,a[1]],along);
  for(const s of [10,86]) {
    const [x,,z]=P(s,.37);
    board(batch,walk,frame([x,ground(x,z),z],along),true);
  }
  const Q=(s,q=0,h=0)=>P(s+66.44,q+1.04,h);
  ribbon(batch,[Q(-1.44,-1.06),Q(-1.44,1.13)],[Q(1.44,-1.06),Q(1.44,1.13)],C.slab,C.stone,.72);
  walk.deck(Q(-1.44),Q(1.44),2.17,.056);
  canopy(batch,details,walk,Q,2.34,1.93,true);
  seats(batch,P,59.5,-.314);
  access(batch,walk,P,29.2,0,1.39,2.89);
}

export function komarRail(batch,details,ground,walking,rail,data) {
  const d=data.south;
  const bridge=stationBridge(batch,details,ground,walking,d);
  const station=walkSurfaces(walking),kamenka=walkSurfaces(walking);
  for(const p of d.platforms){
    const unit=p.site==='kamenka'?kamenka:station;
    surface(batch,unit,p);
    if(p.site==='kamenka')halt(batch,details,unit,p,ground);
  }
  const [x,z]=d.origin,P=frame([x,d.station,z],d.along);
  furnishings(batch,details,station,P,ground);
  const fittings=[];
  trackFittings(batch,details,ground,{protect:([x,,z],r)=>fittings.push([x,z,r])},rail,d);
  for(const crossing of d.crossings)
    kalinoCrossings(batch,ground,crossing.arrival?kamenka:station,rail,[crossing]);
  const loop=rail.get(1301044838);
  // A static freight group on the western loop, clear of the passenger bridge.
  train(batch,{length:loop.length,point:(s,q,h=0)=>loop.point(s,q,h+.30)},
        {vehicles:['gondola','gondola','gondola','hopper','gondola','hopper',
                   'gondola','gondola','gondola','hopper','gondola','gondola'],cargo:'#a58c71'},224);
  const old=disusedLine(batch,details,ground,walking,data);
  drainPipe(batch,ground,d.pipe);
  return (x,z)=>bridge.obstacle(x,z)||station.obstacle(x,z)||kamenka.obstacle(x,z)||
    old.obstacle(x,z)||fittings.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r);
}
