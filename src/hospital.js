import * as THREE from 'three';
import civic from './civic.json';
import oldHouses from './old_houses.json';
import plan from './hospital_plan.json';
import { finishHospital } from './hospital_yard.js';
import { cladding, metric, worksMaterial } from './plant_finish.js';

export { hospitalGround } from './hospital_ground.js';

// Nekrasova, 1. Compare the entrance and eastern elevation on Yandex panoramas
// 1418523866_645314812_23_1755779883 (August 2025), Google VwxVXdfjI7wZCb7l_uEW1A
// and wW6RiNyAYmVYI95e-rWhnA (July 2013). Roofs and internal service ways use
// the 2017 Esri Wayback image; the long southern ward was still there then.
const site=civic.hospital;
const buildings=site.buildings.map(b=>({...b,roof:{...b.roof},outline:plan.outline[b.id.slice(5)]}));
const item=id=>buildings.find(b=>b.id==='hosp.'+id);
const blank={windows:[]};
const porch=(edge,at,width=1.5,steps=3)=>({
  edge,at,width,height:2.3,steps,porch:{width:width+1.12,depth:.98,railPaint:'#494e50'},
  canopy:[width+1.86,1.63,2.95],
});
function utility(id,osm,style,eave,wall,roof,rise,entries,facades={}) {
  const b={id:'hosp.'+id,osm,style,outline:plan.outline[id],eave,wall,floors:1,entries,facades,
    plinth:'#5e5b53',plinthHeight:.38,roof:{color:roof,form:'gable',rise,overhang:.21}};
  buildings.push(b);
  return b;
}
function shutters(edge,at,width,paint) {
  return {edge,at,width,height:2.86,solid:paint,framePaint:'#686963',bay:true};
}
function row(n,rows,width=1.38,height=1.68,first=1.03,step=3.44,type) {
  return {windows:Array.from({length:rows},(_,floor)=>Array.from({length:n},
    (_,i)=>[(i+.5)/n, first+floor*step, width,height,type])).flat()};
}

const main=item('main_4767');
delete main.upper;
main.wall='#c5aa85';
main.plinth='#605649';
main.profile={material:'silicate',height:1.67,width:1.43,sill:1.03};
main.roof.overhang=.30;
main.bands=[[.54,.12,'#ae987c'],[13.65,.15,'#b5946d']];
main.facades={0:row(4,4),1:blank,2:row(14,4,1.42),3:blank,4:row(4,4),5:row(6,4),
  6:row(19,4),7:row(4,4,1.32,1.63),8:row(3,4),9:row(3,4),10:blank,11:row(8,4)};
main.facades[11].windows=main.facades[11].windows.filter(([u])=>u<.86);
main.entries=[
  {...porch(6,.84,1.9),canopy:[6.6,3,3.28],porch:{width:5.85,depth:1.43},
    sign:['ОТДЕЛЕНИЕ','СТАЦИОНАРА']},
  {edge:11,at:.43,width:2.05,height:2.55,canopy:[10.2,8.1,3.9],driveThrough:true,sign:['ПРИЁМНОЕ','ОТДЕЛЕНИЕ']},
  {...porch(0,.75,1.32,3),solid:'#345f4a',canopy:[2.23,.89,2.94]},
  {...porch(2,.72,1.67,3),canopy:[3.7,2.17,3.02],sign:['СТАЦИОНАР']},
  {...porch(7,.67,1.18,1),solid:'#65594d',canopy:null}
];

// This address is rendered by reviewed_houses. Reuse its measured roof and
// window openings, leaving just one collision footprint and one map card.
const ward=oldHouses.find(h=>h.id==='229904768').wings[0].profile;
Object.assign(ward,{wall:'#b89e7c',stone:'#ccba9a',roof:'#77848a',finish:'silicate'});
for(const face of Object.values(ward.edgeFaces)){
  face.quoins=false;
  face.bands=[[6.82,.11,.14]];
  face.frameColor='#e3ddd0';
  face.belt={height:.61,paint:'#a59883'};
}
for(const [edge,at,width] of [[2,.5,1.68],[4,.3,1.44],[8,.41,1.27]]){
  const face=ward.edgeFaces[edge];
  face.windows[0]=face.windows[0].filter(f=>Math.abs(f-at)>.09);
  face.entries=[{at,width,bottom:.49,stepGround:0,run:.96,height:2.25,canopy:true,paint:'#595749'}];
}
const annex=item('b4768_annex');
annex.facades={0:blank,1:blank,3:row(3,1,1.15,1.1)};
annex.entries=[{edge:2,at:.52,width:1.18,height:2.11,steps:1,solid:'#546659'}];

// The single-storey red-brick range has tall white architraves towards both
// gates, a pair of unequal end windows, and a small vent in the hipped roof.
const red=item('b4769');
red.wall='#934933';
red.plinth='#584f44';
red.roof.color='#844544';
red.roof.overhang=.39;
red.facades={0:row(4,1,1.25,2.17,1.11,0,'arch'),1:row(11,1,1.22,2.19,1.14,0,'arch'),
  2:{windows:[[.32,1.15,1,2.08,'arch'],[.51,1.16,2.1,2.22,'arch'],[.91,2.82,1.02,.53]]},
  3:row(12,1,1.18,2.25,1.08,0,'arch')};
red.entries=[{...porch(1,.72,1.36),canopy:[2.71,1.76,2.93],gable:'#666b68'}];
red.bands=[[.62,.10,'#7b4030'],[4.27,.092,'#743d2b']];

const west=item('b4775');
west.entries=[{...porch(0,.48,1.55),canopy:[3.74,1.84,2.96]},porch(3,.5,1.25,2)];
west.facades={0:row(10,2,1.45,1.95,1.11,3.83),1:row(4,2,1.48,1.95,1.11,3.83),
  2:row(10,2,1.45,1.95,1.11,3.83),3:row(4,2,1.48,1.95,1.11,3.83)};
west.bands=[[3.96,.14,'#d8d5bf'],[7.55,.21,'#dedcca']];
west.roof.overhang=.35;
const north=item('b4778');
north.entries=[porch(0,.83,1.4,2)];
north.facades={0:{windows:row(6,2,1.39,1.75,1.2,3.61).windows.filter(([f,y])=>f>.58||y>4)}};
north.bands=[[3.71,.12,'#c68c68']];
north.roof.overhang=.27;
utility('north_porch',null,'service',3.17,'#e1dbcb','#7d5849',1.04,
  [{edge:1,at:.57,width:1.21,height:2.19,steps:2,solid:'#625d51'}],{3:blank}).roof.form='hip';
const brown=item('demolished_brown');
brown.entries=[porch(1,.48,1.6,2),porch(2,.47,1.49,2)];
brown.bands=[[3.42,.16,'#dad3bf'],[6.61,.12,'#d3cdb7']];
brown.roof.overhang=.28;
brown.facades={1:row(4,2),2:row(11,2)};

// The two service buildings meet along a short wall. The former garage door
// opened into the adjacent bay. The doors now face the common turning area.
const garage=item('b4779');
garage.entries=[.19,.48,.77].map((at,k)=>shutters(2,at,3.52,['#555f66','#757973','#606d77'][k]));
garage.facades={0:blank,1:blank,2:blank,4:row(4,1,1.37,.81,2.87)};
garage.roof.overhang=.23;
garage.wall='#b8afa0';
const workshop=utility('b4777','229904777','workshop',4.13,'#bda28a','#85847b',1.15,
  [shutters(3,.53,3.35,'#5c6259'),{edge:3,at:.17,width:1.29,height:2.3,solid:'#534b3d'}],
  {2:row(2,1,1.62,1.15,1.54,0,'steel'),3:{windows:[[.79,1.56,1.81,1.26,'steel']]},4:blank});
workshop.vents=[[-666.5,-1327.2]];
const south=item('b4776');
south.facades={3:blank,0:row(2,1,1.19,1.13)};
south.entries=[shutters(3,.21,3.31,'#70584b'),shutters(3,.53,3.35,'#6a685c'),
  {edge:3,at:.83,width:1.19,height:2.17,solid:'#4d5557'}];
utility('b4780','229904780','service',3.8,'#b09479','#605c57',1.39,
  [shutters(0,.26,3.12,'#596662'),{edge:0,at:.73,width:1.27,height:2.2,steps:1,solid:'#736656'}],{0:blank});
utility('b4771','229904771','brickLow',3.54,'#97604a','#8a8175',1.25,
  [{edge:1,at:.39,width:1.35,height:2.11,steps:1,solid:'#4a5752'}],
  {0:row(2,1,1.13,1.12),1:blank,2:row(2,1,1.13,1.12),3:blank});
utility('b4772','229904772','service',3.6,'#a7aea5','#888f90',1.26,
  [shutters(0,.5,2.77,'#677778')],{0:blank});
utility('b4773','229904773','service',3.05,'#a48d7b','#7c7263',.97,
  [{edge:0,at:.51,width:1.27,height:2.1,solid:'#625849'}],{0:blank,2:blank});
utility('b4774','229904774','sheet',2.82,'#9ba5a5','#a1adb4',.62,
  [{edge:2,at:.49,width:1.89,height:2.21,solid:'#667478'}]);
utility('west_shed',null,'workshop',3.52,'#aea292','#747879',1.13,
  [{edge:0,at:.7,width:1.24,height:2.19,solid:'#61624c'}],{2:blank});

function roofFinish(batch,start){
  const {position:p,uv}=batch;
  for(let j=start;j<p.length;j+=9) {
    // Keep the rolled seams running downslope for each individual hip.
    const ax=p[j+3]-p[j],ay=p[j+4]-p[j+1],az=p[j+5]-p[j+2];
    const bx=p[j+6]-p[j],by=p[j+7]-p[j+1],bz=p[j+8]-p[j+2];
    const nx=ay*bz-az*by,nz=ax*by-ay*bx;
    const length=Math.hypot(nx,nz);
    if(length<.00001||Math.abs(ax*bz-az*bx)<.00001)continue;
    const u=nx/length,v=nz/length;
    for(let i=j;i<j+9;i+=3) {
      const x=p[i]+625,z=p[i+2]+1245;
      const [s,t]=metric('roof',v*x-u*z,u*x+v*z);
      uv[i/3*2]=s;
      uv[i/3*2+1]=t;
    }
  }
}
for (const b of buildings) {
  b.cladding=cladding;
  b.roofFinish=roofFinish;
  b.entries=b.entries?.map(door=>({...door,threshold:door.bay ? .12 : .145}));
}

// Retain the old street frontage, but let the paved drive through the gates
// replace the obsolete road drawn straight through the gatehouse.
export const hospitalMasks=[
  [[-751,-1355],[-551,-1355],[-551,-1156],[-751,-1156]],
  [[-598,-1383],[-579,-1383],[-545,-1294],[-545,-1279],[-563,-1279]],
];
export function hospitalPaving(){
  return plan.paving.map(([type,lift,areas])=>{
    const flat=[];
    for(const area of areas){
      const [shell,...holes]=area.map(r=>r.map(([x,z])=>new THREE.Vector2(x,z)));
      const triangles=THREE.ShapeUtils.triangulateShape(shell,holes);
      const points=area.flat();
      for(const triangle of triangles)for(const i of triangle)flat.push(...points[i]);
    }
    return [type,lift,new Float32Array(flat)];
  });
}

const clearing=[
  [[-625,-1281],[-568,-1300],[-542,-1281],[-540,-1243],[-568,-1234],[-609,-1230]],
  [[-615,-1312],[-586,-1347],[-575,-1350],[-557,-1289],[-602,-1281]],
  [[-592,-1372],[-579,-1375],[-559,-1329],[-576,-1322],[-593,-1355]],
  [[-567,-1276],[-551,-1280],[-524,-1209],[-541,-1204]],
  [[-701,-1323],[-668,-1332],[-659,-1305],[-681,-1301],[-698,-1308]],
  [[-574,-1295],[-546,-1308],[-533,-1294],[-550,-1285]],
  [[-550,-1290],[-535,-1290],[-527,-1276],[-544,-1273]],
  [[-596,-1237],[-578,-1239],[-577,-1223],[-588,-1227]],
  [[-621,-1343],[-592,-1351],[-586,-1327],[-611,-1317]],
  [[-698,-1213],[-664,-1212],[-662,-1183],[-688,-1171]],
  // Keep the low branches of the procedural firs out of the two flights.
  [[-657,-1122],[-648,-1158],[-639,-1156],[-647,-1120]],
];
const planted=[
  [-579,-1286.2,12,2,1],[-598.6,-1278.2,10.9,2,3],[-608.7,-1259.1,11.5,2,2],
  [-567,-1301.7,12,2,2],[-570.1,-1313.7,15,0,1],[-573.3,-1329,13,2,4],
  [-557,-1272.8,9,2,2],[-552.6,-1261.7,13.8,2,1],[-544.7,-1241.8,11.8,2,3],
  [-540.9,-1232.1,12.2,0,0],[-538.3,-1218.6,12,2,4],
  [-585.7,-1291.6,2.22,6,1],[-590.6,-1289.8,2.3,6,2],[-593.5,-1288.8,2.04,6,3],
  [-603.5,-1273.9,1.82,6,4],[-606.1,-1272.3,2.12,6,2],[-605.8,-1269.5,1.75,6,3],
];
const fences=site.fences.slice();
// Break the eastern fence at the three paved wicket paths. The northern
// return used to cut through the driveway alongside the red-brick building.
fences[1]=[[-560.6,-1280],[-557.8,-1271],[-553.1,-1261.4],[-552.13,-1258.89]];
fences.push([[-551.23,-1256.57],[-544.34,-1238.83]],
  [[-543.36,-1236.3],[-542,-1232.8],[-540.78,-1229.2]],
  [[-539.87,-1226.55],[-532.5,-1204.82]]);
fences[4]=[[-584.6,-1321.6],[-587.1,-1323.84],[-613.4,-1314.42]];
fences[5]=[[-585.5,-1349.3],[-578.7,-1333],[-577.8,-1330.8]];
const tower={...site.tower,center:[-589.8,-1366]};
export const civicLayout={...civic,hospital:{...site,buildings,fences,approaches:[],finish:finishHospital,material:worksMaterial,
  clearings:[...site.clearings,...clearing,...plan.clearings],trees:planted,tower}};

