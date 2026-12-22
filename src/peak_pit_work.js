// Receiving yard, mine-car repair, loading spur and auxiliary winding engine.
import {track,train,trainLength} from './plant_shops.js';
import {resident,transport} from './peak_life_models.js';
import {basis,sketch} from './peak_life_mesh.js';
import {blocks,ring,work} from './peak_pit_site.js';
import pit from './skalny_mine.json';

const iron='#383e3c',rust='#834d35',coal='#282925',steel='#686b61',ochre='#b8893a';
const timber='#78573b',cream='#e6d5ae',cherry='#943e31', green='#506756';

function keg(n,s,q,h,c) {
  n.rod([s,q,h],[s,q,h+.832],.282,c,10);
  for(const y of [.018,.246,.57,.815])n.rod([s,q,h+y-.02],[s,q,h+y+.02],.298,steel,10,.298,0);
  n.rod([s+.173,q+.048,h+.828],[s+.173,q+.048,h+.855],.038,iron,6);
}
function partsBox(n,s,q,h,c) {
  const w=.438,l=.677;
  n.box(s-l,s+l,q-w,q+w,h,h+.711,c);
  for(const i of [-1,1]){
    n.box(s-l-.018,s+l+.018,q-w-.018,q+w+.018,h+.338+i*.314,h+.411+i*.314,timber);
    n.box(s+.514*i-.051,s+.514*i+.051,q-w-.032,q+w+.032,h,h+.729,'#aa885b');
  }
  n.box(s-.077,s+.088,q+.435,q+.448,h+.426,h+.533,cream);
}
function fireStand(c,x,z,angle) {
  const {n,bar,floor,block,sign}=work(c,{x,z,angle});
  for(const s of [-.91,.91])n.box(s-.048,s+.048,-.06,.06,floor(s,0,-.125),2.18,cherry);
  n.box(-1.13,1.13,-.056,.05,.48,2.08,'#d5c795');
  n.box(-1.18,1.18,-.21,.32,2.06,2.18,cherry);
  n.box(-1.07,1.07,.05,.091,1.66,2.027,cherry);
  sign('ПОЖАРНЫЙ ЩИТ',0,.101,1.75,.022,cream);
  // Tapered pails, two spades and an axe.
  for(const s of [-.85,-.45]){
    n.rod([s,.21,.85],[s,.21,1.19],.022,cherry,9,.168);
    for(const d of [-1,1])bar([s+d*.16,.21,1.19],[s,.21,1.47],.018,.016,iron);
  }
  for(const s of [.02,.39]){
    bar([s,.155,.72],[s+.05,.155,1.59],.049,.046,timber);
    n.box(s-.121,s+.117,.123,.172,.551,.78,iron);
  }
  bar([.72,.127,.69],[.804,.127,1.53],.052,.044,timber);
  n.box(.64,.88,.088,.165,1.41,1.537,cherry);
  block(-1.1,1.1,-.1,.22);
}

export function dispatch(c) {
  // The line of low store buildings follows the slope in two steps.
  for(const id of ['storeA','storeB']){
    const {n,bar,sign,floor,foot}=work(c,blocks[id]);
    n.box(-6.51,6.51,3.777,3.86,3.168,3.302,'#d1bc99');
    for(const s of [-6.42,6.42])bar([s,3.786,floor(s,3.786)],[s,3.786,3.287],.12,.121,timber);
    if(id==='storeA'){
      n.box(-1.59,1.59,3.81,3.91,2.63,3.161,green);
      sign('СКЛАД',0,3.938,2.75,.044,cream);
      resident(c.near,foot(-2.43,4.42,.032),117,'man',9,c.shade);
      resident(c.near,foot(-1.1,4.86,.032),269,'miner',6,c.shade);
    }
  }
  const parts=work(c,{x:9538.2,z:-7741.2,angle:85});
  for(let k=0;k<3;k++)for(let j=0;j<=k%2;j++){
    const s=1.5*(k-1);
    partsBox(parts.n,s,0,parts.floor(s,0)+.726*j,k%2?'#b69669':'#94734f');
  }
  parts.block(-2.22,2.22,-.48,.48);
  const garage=work(c,blocks.hangar);
  for(const [s,q] of [[-6.66,5.92],[-5.88,5.94],[-6.3,6.54]]){
    keg(garage.n,s,q,garage.floor(s,q),s<-6.6?cherry:green);
  }
  garage.block(-6.94,-5.56,5.63,6.87);
  // The middle doors are part-open. A work light, bench and wheels are just inside.
  garage.n.box(-1.52,1.43,3.93,4.39,.29,.436,timber);
  garage.n.box(-1.52,1.43,3.93,4.39,.28,.35,iron);
  for(const s of [-1,-.42,.18,.85]){
    garage.n.rim(s,4.17,.813,[[.239,-.113],[.394,-.127],[.42,0],[.394,.127],[.239,.113]],coal,12);
    garage.n.rod([s,4.106,.813],[s,4.218,.813],.24,steel,10);
  }
  garage.n.rod([0,4.12,3.68],[0,4.12,2.65],.023,iron,6);
  garage.n.rod([0,4.12,2.61],[0,4.12,2.89],.275,green,9,.055);
  garage.n.rod([0,4.12,2.544],[0,4.12,2.62],.125,cream,7);
  fireStand(c,9597.87,-7737.2,86);
  const motor=work(c,blocks.motor);
  motor.n.box(-2.3,2.3,-3.413,-3.28,3.73,4.177,'#3e564d');
  motor.sign('ГАРАЖ',0,-3.432,3.81,.043,cream,-1);
  const truck=[9533.1,-7690.05];
  c.collision.insert([transport(c.near,[truck[0],c.at(...truck),truck[1]],88,'truck',1,c.at,false,c.shade)]);
  resident(c.near,motor.foot(-.46,-4.51,.032),255,'man',3,c.shade);
  for(let i=0;i<3;i++){
    const s=4.8+.71*i;
    keg(motor.n,s,-4.79,motor.floor(s,-4.79),i===2?rust:'#536668');
  }
  motor.block(4.41,6.67,-5.08,-4.5);
}

// The timber sleeper benches carry the same narrow gauge and wheel dimensions
// as the mine cars on the spoil line. One car body is lifted off its frame.
function mineCar(m,s,q,h,lift) {
  const {n,far,bar,block}=m;
  block(s-1.44,s+1.44,q-.61,q+.61);
  const body=h+lift;
  far.box(s-1.42,s+1.42,q-.48,q+.48,h+.336,h+.519,iron);
  for(const i of [-1,1]){
    const x=s+i*.83;
    n.rod([x,q-.55,h+.23],[x,q+.55,h+.23],.062,steel);
    for(const d of [-1,1]){
      const y=q+d*.376;
      n.rod([x,y-.067,h+.23],[x,y+.067,h+.23],.229,iron,10);
      n.rod([x,y-.075,h+.23],[x,y+.075,h+.23],.154,steel,10);
    }
    n.box(s+i*1.515-.164,s+i*1.515+.164,q-.13,q+.13,h+.365,h+.486,steel);
  }
  const corners=(x,z,y)=>[[s-x,q-z,y],[s+x,q-z,y],[s+x,q+z,y],[s-x,q+z,y]];
  far.loft([corners(.939,.356,body+.543),corners(1.28,.611,body+1.43)],lift?'#905236':'#794932',1);
  n.box(s-.911,s+.911,q-.353,q+.353,body+.552,body+.601,'#433a31');
  for(const d of [-1,1]){
    n.box(s-1.31,s+1.31,q+.605*d-.041,q+.605*d+.041,body+1.39,body+1.493,iron);
    n.box(s+1.28*d-.041,s+1.28*d+.041,q-.6,q+.6,body+1.393,body+1.49,iron);
    for(let i=-1;i<=1;i++){
      const x=s+i*.913;
      bar([x,q+.35*d,body+.546],[x,q+.61*d,body+1.46],.066,.037,'#64402d');
    }
    if(lift)for(const a of [-1,1])bar([s+a*1.21,q+.56*d,body+1.47],[s,q,body+2.45],.033,.033,iron);
  }
}

function travellingHoist(c) {
  const m=work(c,blocks.gantry),{n,far,bar,block,foot}=m;
  const y=.264;
  // Shallow service rails laid across the level repair apron.
  for(let k=-10;k<=10;k++){
    const s=k*.621;
    n.box(s-.094,s+.094,-.63,.83,m.floor(s,0,-.066),y-.085,timber);
  }
  for(const q of [.1-.376,.1+.376]){
    n.box(-6.48,6.48,q-.093,q+.093,y-.097,y-.071,steel);
    n.box(-6.48,6.48,q-.025,q+.025,y-.085,y-.021,iron);
    n.box(-6.48,6.48,q-.053,q+.053,y-.036,y,steel);
  }
  mineCar(m,-3.57,.1,y,0);
  mineCar(m,.53,.1,y,.63);
  far.box(-7.64,7.64,-.031,.226,3.741,4.183,'#774935');
  n.box(-7.64,7.64,-.103,.304,3.704,3.759,ochre);
  for(const s of [-5.02,-1.38,2.21,6.09]){
    n.box(s-.054,s+.054,-.192,.401,3.924,4.66,iron);
  }
  n.box(.22,.92,-.269,.466,3.562,3.89,ochre);
  n.rod([.53,-.16,3.55],[.53,.39,3.55],.19,iron,9);
  n.rod([.53,.371,3.55],[.53,.467,3.55],.116,ochre,9);
  bar([.53,.11,3.33],[.53,.11,3.43],.06,.067,steel);
  for(const x of [-.19,-.125])bar([x,.412,3.58],[x,.412,1.36],.025,.025,steel);
  n.box(-.223,-.093,.342,.497,1.203,1.39,ochre);
  // A detached wheelset and newly turned spindles on trestles.
  for(const s of [3.72,5.83])n.box(s-.21,s+.21,-.71,.92,-.14,.72,'#716048');
  for(let k=0;k<4;k++){
    const q=-.4+.38*k;
    n.rod([3.18,q,.823],[6.3,q,.823],.101,steel,8);
    for(const x of [3.54,5.876])n.rod([x,q,.823],[x+.121,q,.823],.148,iron,8);
  }
  for(const d of [-1,1]){
    n.rod([4.82+d*.399,1.49,.234],[4.82+d*.537,1.49,.234],.23,iron,9);
  }
  n.rod([4.19,1.49,.234],[5.44,1.49,.234],.06,steel,7);
  block(3.19,6.27,-.72,1.74);
  resident(c.near,foot(2.44,1.155,.026),247,'miner',3,c.shade);
  resident(c.near,foot(-.42,1.537,.021),21,'man',9,c.shade);
  resident(c.near,foot(-4.8,2.02,.031),52,'miner',6,c.shade);
}
function furnace(c) {
  const {n,far,bar,foot,sign,floor,block}=work(c,blocks.forge);
  const hood='#6b6357';
  // Forge flue, square brick base with a tapered hood and a cowl.
  far.box(-4.21,-2.43,-1.91,-.22,5.47,8.2,'#954f3c');
  far.box(-4.34,-2.28,-2.07,-.087,7.87,8.11,'#a76749');
  far.rod([-3.31,-1.08,8.13],[-3.31,-1.08,11.62],.564,hood,11,.328);
  far.rod([-3.31,-1.08,11.59],[-3.31,-1.08,11.83],.427,iron,11);
  n.rod([-3.31,-1.08,11.78],[-3.31,-1.08,11.857],.337,coal,11);
  for(let k=0;k<7;k++){
    const y=8.196+.52*k,r=.597-k*.033;
    n.rod([-3.31,-1.08,y],[-3.31,-1.08,y+.051],r,iron,10);
  }
  far.box(-2.58,2.58,5.93,6.02,4.18,4.833,'#674639');
  sign('КУЗНИЦА',0,6.047,4.312,.054,cream);
  // Fire bed, hot stock and a peaked extractor visible through the doors.
  n.box(-1.41,1.38,3.776,5.13,-.27,.78,'#643a2d');
  n.box(-1.02,1.01,3.94,5.04,.784,.894,'#bd4920');
  n.box(-.664,.68,4.2,5.06,.887,.946,'#f49439');
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.173;
    n.rod([x,4.843,.816],[x+.065,4.843,.961+.082*Math.sin(9.24*i)],.087,
      i%3?'#a43718':'#d77127',6,.078);
    n.rod([x,4.993,.891],[x+.04,4.992,.916+.04*Math.sin(i)],.069,
      i%3?'#6e2f20':'#934827',6,.039);
  }
  n.loft([[[ -1.36,3.56,1.79],[1.36,3.56,1.79],[1.36,5.29,1.79],[-1.36,5.29,1.79]],
    [[-.33,4.115,2.7],[.33,4.115,2.7],[.33,4.74,2.7],[-.33,4.74,2.7]]],iron);
  n.box(-.33,.33,4.115,4.74,2.69,3.68,iron);
  bar([.51,4.88,.963],[.78,6.248,.927],.048,.055,steel);
  bar([-.77,5.04,.972],[.52,5.13,.94],.091,.092,'#e68637');
  // Forged tip, tongs and a blacksmith's anvil bolted to a low oak stump.
  const s=1.64,q=7.14,h=floor(s,q);
  block(s-.38,s+.42,q-.31,q+.31);
  n.rod([s,q,h-.055],[s,q,h+.546],.291,timber,9,.269);
  n.box(s-.243,s+.243,q-.14,q+.14,h+.519,h+.59,iron);
  n.box(s-.143,s+.143,q-.107,q+.107,h+.576,h+.783,iron);
  n.box(s-.34,s+.236,q-.109,q+.109,h+.713,h+.841,steel);
  n.rod([s+.23,q,h+.773],[s+.582,q,h+.801],.077,steel,8,.021);
  bar([s-.441,q+.03,h+.865],[s+.281,q+.02,h+.865],.042,.045,'#bf5023');
  n.box(s-.229,s-.135,q-.11,q+.064,h+.887,h+.976,iron);
  bar([s-.18,q,h+.932],[s-.288,q-.458,h+.952],.028,.037,'#b8945c');
  resident(c.near,foot(.76,6.54,.026),8,'man',9,c.shade);
  resident(c.near,foot(-1.37,6.93,.026),69,'miner',3,c.shade);
}

export function repair(c) {
  travellingHoist(c);
  furnace(c);
  const hall=work(c,blocks.mechanics);
  hall.far.box(-6.37,6.37,6.09,6.27,5.988,6.746,'#783934');
  hall.sign('МЕХАНИЧЕСКАЯ МАСТЕРСКАЯ',0,6.298,6.126,.063,cream);
  // Short raised roof monitor, with individual ventilating shutters.
  hall.far.box(-9.61,9.61,-1.23,1.23,8.19,9.76,'#827362');
  hall.far.box(-9.79,9.79,-1.38,1.38,9.68,9.88,'#5e5a4c');
  for(const d of [-1,1]){
    for(let i=0;i<7;i++){
      const s=(i-3)*2.68;
      hall.n.box(s-1.17,s+1.17,d*1.25-.063,d*1.25+.063,8.95,9.57,'#424843');
      for(const h of [9.045,9.238,9.431])hall.n.box(s-1.168,s+1.168,d*1.29-.081,d*1.29+.081,h,h+.059,steel);
    }
  }
  const x=9675.6,z=-7742.5;
  c.collision.insert([transport(c.near,[x,c.at(x,z),z],87,'truck',3,c.at,false,c.shade)]);
  resident(c.near,[9672,c.at(9672,-7742.6),-7742.6],89,'man',12,c.shade);
  fireStand(c,9623.5,-7742.6,81);
}

function minerGroup(c) {
  // North face of the main shaft, as seen in the group photograph.
  for(const [x,z,angle,seed] of [[9804.57,-7714.91,69,3],[9805.75,-7715.39,275,6],
    [9804.22,-7716.16,106,9],[9806.55,-7716.37,28,5],[9809.21,-7718.57,241,7]]){
    resident(c.near,[x,c.at(x,z)+.022,z],angle,'miner',seed,c.shade);
  }
}
// Follow the shunter's pitched frame between bogie centres to keep the
// grille, lamps and access rails on its end platforms along the turnout.
function shunterFittings(c,a,b,at,length) {
  const yaw=Math.atan2(a[0]-b[0],b[2]-a[2])*180/Math.PI;
  const base=basis([at[0],(a[1]+b[1])*.5,at[2]],yaw);
  const grade=(a[1]-b[1])/(length*.62);
  const n=sketch(c.near,(s,q,h)=>base(s,q,h+s*grade));
  const end=length/2,hood=end-.92;
  n.box(hood,hood+.048,-.743,.743,1.683,2.47,iron);
  for(let k=-4;k<=4;k++){
    const h=2.068+k*.081;
    n.box(hood+.037,hood+.081,-.683,.687,h,h+.038,steel);
  }
  n.box(hood+.01,hood+.055,-.94,.94,2.53,2.702,cream);
  n.rod([hood+.114,0,3.1],[hood+.232,0,3.1],.207,iron,14);
  n.rod([hood+.23,0,3.1],[hood+.257,0,3.1],.161,'#efdea9',14);
  for(const s of [-end,end])n.box(s-.048,s+.048,-1.338,1.338,.652,1.114,cherry);
  for(const d of [-1,1]){
    const q=d*1.196;
    n.rod([end-.115,q,1.41],[end-.115,q,2.352],.033,cream,6);
    n.rod([end-.115,q,2.352],[hood-.17,.949*d,2.352],.033,cream,6);
    n.box(.239,hood+.024,d*.972-.031,d*.972+.031,2.533,2.698,cream);
    n.box(-5.284,-2.248,d*.978-.034,d*.978+.034,2.536,2.698,cream);
    n.box(-2.238,.23,d*1.431-.024,d*1.431+.024,2.535,2.697,cream);
    n.rod([-.018,.75*d,4.308],[.49,.75*d,4.308],.07,steel,9,.12);
    n.rod([.485,.75*d,4.308],[.504,.75*d,4.308],.084,coal,9);
    for(const x of [.714,1.49,2.277,3.042]){
      n.box(x-.324,x+.324,.944*d-.012,.944*d+.012,2.761,3.187,'#8e632f');
      for(let i=0;i<3;i++)n.box(x-.259,x+.253,.959*d-.015,.959*d+.015,2.827+i*.122,2.878+i*.122,'#715132');
    }
    for(const s of [-end,end]){
      const dir=Math.sign(s);
      n.rod([s,q*.736,1.36],[s+.095*dir,q*.736,1.36],.145,coal,9);
      n.rod([s+.095*dir,q*.736,1.36],[s+.12*dir,q*.736,1.36],.119,cream,9);
      for(let j=0;j<3;j++){
        const inner=(.32+.321*j)*d;
        n.quad([s+.056*dir,inner,.67],[s+.056*dir,inner+d*.157,.67],
          [s+.056*dir,inner+d*.321,1.09],[s+.056*dir,inner+d*.164,1.09],cream);
      }
    }
  }
  n.rod([.922,0,3.841],[.922,0,4.199],.143,iron,11);
  n.rod([.922,0,4.17],[.922,0,4.25],.178,steel,11);
  n.rod([.922,0,4.252],[.922,0,4.271],.133,coal,11);
}

export function haulage(c) {
  const {rail}=pit;
  // The body under the gate is already in the original layer. Match the
  // existing height law and couple to its west end, leaving the turnout clear.
  const main=track(rail.main,()=>0);
  const storage=track(rail.storage,(x,z)=>rail.stationGrade-rail.fallPerMeter*main.project([x,z]).s);
  const first=rail.consists.find(v=>v.track==='storage');
  const middle=storage.project(first.at).s;
  const vehicles=['tgm','gondola','gondola'],span=trainLength(vehicles);
  const gap=trainLength([...vehicles,...first.vehicles])-span-trainLength(first.vehicles);
  const end=middle-trainLength(first.vehicles)/2-gap,start=end-span;
  const stock={vehicles,reverse:true,cargo:'#343331'};
  train(c.shell,storage,stock,start+span/2,'body');
  train(c.near,storage,stock,start+span/2,'wheels');
  let position=start;
  for(const car of vehicles){
    const length=trainLength([car]),u=position+length/2,at=storage.point(u);
    const a=storage.point(u-length*.31),b=storage.point(u+length*.31);
    const p=basis(at,Math.atan2(b[0]-a[0],a[2]-b[2])*180/Math.PI);
    if(car==='tgm')shunterFittings(c,a,b,at,length);
    c.collision.insert([ring(p,-length*.5,length*.5,-1.5,1.5)]);
    position+=length+gap;
  }
  const loco=storage.point(start+2.25,-2.52);
  resident(c.near,[loco[0],c.at(loco[0],loco[2]),loco[2]],148,'rail',3,c.shade);
  minerGroup(c);
}

export function hoist(c) {
  // Frame normal to the auxiliary headgear. The old winding engine stands
  // 3.05 m off the centreline. The controls remain visible through the portal.
  const hall=pit.buildings.aux;
  const room=basis([hall.at[0],c.at(...hall.at),hall.at[1]],hall.angle-90);
  const p=(s,q,h)=>room(s-3.05,q,h);
  const n=sketch(c.near,p);
  const blue='#47636b',yellow='#bc8b35';
  for(const d of [-1,1]){
    // Yellow guards over both brake levers. The upper half of each drum and
    // the two tangents to the headgear remain open to inspection.
    const q=d*1.963;
    n.box(-1.76,1.135,q-.062,q+.062,.51,1.232,yellow);
    n.quad([-1.76,q,1.232],[1.135,q,1.232],[.77,q,1.827],[-1.39,q,1.827],yellow);
    n.box(-1.67,-1.53,q-.109,q+.108,.32,1.779,steel);
  }
  // Angle-faced six-instrument panel next to the lever bank.
  n.box(-1.887,-1.43,-3.263,-1.85,.243,.952,blue);
  n.box(-1.912,-1.42,-3.315,-1.804,.94,1.026,'#81a0a6');
  n.box(-1.591,-1.443,-3.298,-1.831,1.027,1.432,yellow);
  for(let k=0;k<6;k++){
    const q=-3.161+k*.241;
    n.rod([-1.662,q,1.24],[-1.555,q,1.24],.107,iron,10);
    n.rod([-1.674,q,1.24],[-1.662,q,1.24],.087,cream,10);
    n.rod([-1.678,q,1.24],[-1.678,q+.05*Math.cos(k),1.24+.053*Math.sin(k)],.009,iron,5);
    n.rod([-1.788,q,1.03],[-1.788,q,1.078],.038,k===2?cherry:steel,6);
  }
  resident(c.near,p(-2.265,-2.51,.193),293,'man',9);
  // Yellow and blue two-tone walls, control cabinets and overhead service rail.
  n.box(7.92,8.67,-10.4,10.4,.18,2.27,blue);
  n.box(8.18,8.67,-10.4,10.4,2.27,5.52,'#cab880');
  for(let i=0;i<6;i++){
    const q=-3.713+1.44*i;
    n.box(7.48,7.97,q-.66,q+.66,.2,2.659,'#597474');
    n.box(7.41,7.55,q-.49,q+.49,1.404,2.328,slateBlue);
    for(let j=0;j<3;j++)n.rod([7.385,q-.24+j*.24,1.994],[7.422,q-.24+j*.24,1.994],.087,cream,7);
  }
  n.box(.8,1.21,-16.73,16.74,5.52,5.975,ochre);
  for(const q of [-4.1,4.1]){
    n.rod([-.65,q,5.53],[-.65,q,4.42],.027,iron,5);
    n.rod([-.65,q,4.36],[-.65,q,4.62],.356,green,10,.061);
    n.rod([-.65,q,4.279],[-.65,q,4.374],.135,'#efdca8',8);
  }
}
const slateBlue='#364747';
