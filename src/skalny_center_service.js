import { block, frontOf, plane } from './architecture.js';
import { beam, pipe, shell, disc } from './plant.js';
import { drain, entry, flat, gable, metal, paint, shaft, shadow, solid, tone, trim, xz, zinc } from './newtown_forms.js';
import { drapePolygon } from './works.js';
import { site } from './skalny_center_plan.js';
import { context, pane } from './skalny_center_finish.js';

// Если в плане не задан фасад, выбираем стену со стороны соответствующего
// проезда. Там, где длинная стена почти вплотную к улице, въезд только с торца.
const bearings={
  'n2-31':68,'n3-01':155,'n3-02':331,'n3-03':241,'n3-04':156,'n3-05':331,'n3-06':247,
  'n3-10':183,'c1-33':64,'c1-34':240,'a1-01':180,'a1-02':90,'a1-28':78,'a1-31':111,
  'b1-07':267,'c2-27':356,'d1-26':146,'d2-31':144,'d3-01':150,'d3-13':146,
  'd3-16':329,'e3-08':80,'e4-31':10,'e4-33':238,'e4-34':326,'e4-35':326,
  'e4-36':329,'prime-c1-01':196,
};
const tints=['#476a70','#455957','#8a5442','#706f66','#687e88','#78694f'].map(paint);
const shopTrim=['#8b3d35','#406c73','#627c46','#a95a37'].map(paint);
const concrete=paint('#aea695');

function porchPad(c,f,u,w,len){
  const points=[[-w/2,0],[w/2,0],[w/2,len],[-w/2,len]].map(([x,d])=>xz(f.point(u+x,0,d)));
  drapePolygon(c.b,c.at,points,paint('#a39783'),.042,1.3);
}
function shutter(c,f,u,w,h,color,raised=false) {
  const x=u-w/2,z=u+w/2;
  const low=raised?.326:.112,b=c.b;
  block(b,f,x-.123,z+.123,low-.064,low+h+.194,-.037,.086,shadow);
  for(const a of [x,z])block(b,f,a-.078,a+.078,low-.082,h+low+.078,.044,.142,metal);
  for(const a of [x+.088,u+.028])block(b,f,a,a+w/2-.116,low,low+h,.081,.119,color);
  block(b,f,x-.26,z+.26,h+low+.164,h+low+.244,.014,.624,tone(color,.732));
  block(b,f,x-.21,z+.21,-.312,low,-.055,raised?1.022:.469,concrete);
  c.detail(n=>{
    for(let j=1;j<16;j++){
      const l=x+w*j/16;plane(n,f,l-.02,l+.02,low,low+h,.131,tone(color,.66));
    }
    for(const a of [x+.127,u+.062]){
      const r=a+w/2-.198;
      for(const y of [low+.227,low+h-.213])
        plane(n,f,a,r,y-.037,y+.037,.141,tone(color,1.25));
      beam(n,f.point(a,low+.209,.15),f.point(r,low+h-.192,.15),.063,.051,tone(color,.796));
      for(const y of [low+.421,low+h-.416])block(n,f,a-.058,a+.182,y,y+.072,.15,.185,metal);
    }
    block(n,f,u-.143,u+.134,low+1.175,low+1.269,.147,.205,tone(color,.417));
  });
}
function vent(c,f,u,y,w,h) {
  const a=u-w*.5,r=u+w*.5;
  block(c.b,f,a-.044,r+.044,y,y+h,-.017,.083,metal);
  plane(c.b,f,a,r,y+.04,y+h-.036,.113,shadow);
  c.detail(n=>{
    for(let t=y+.082;t<y+h-.044;t+=.118)plane(n,f,a,r,t,t+.034,.14,zinc);
  });
}
function warehouse(c,main,walls,seed,spec){
  const n=Math.max(1,Math.floor(main.length/10.4)),step=main.length/n,col=tints[seed%tints.length];
  const h=Math.min(2.936,spec.eave-.752);
  for(let j=0;j<n;j++) {
    const u=(j+.5)*step;
    const width=Math.min(3.929,step*.62);
    shutter(c,main,u,width,h,col,seed%4===1);
    if(step>8.5)pane(c,main,u-.369*step,1.528,1.279,1.177,2,seed+j,'hall',zinc);
  }
  for(const [i,f] of walls.entries()){
    if(f===main)continue;
    const count=Math.max(1,Math.floor(f.length/6.61));
    if(f.length<6.2){vent(c,f,f.length/2,2.291,1.322,.65);continue;}
    for(let j=0;j<count;j++) {
      const u=(j+.5)*f.length/count;
      if(i===1&&j===0&&seed%3===2)entry(c,f,u,.157,1.091,2.114,col,.005,false);
      else if((i+seed+j)%5===2)vent(c,f,u,1.916,1.703,.775);
      else pane(c,f,u,1.872,Math.min(2.271,f.length/count*.477),1.076,3,seed+j,'hall',metal,.022,0);
    }
  }
  for(const f of walls) {
    const count=f===main?n:Math.floor(f.length/6.61);
    for(let j=1;j<count;j++) {
      const x=f.length*j/count;
      block(c.b,f,x-.088,x+.088,.251,spec.eave-.096,.005,.095,tone(spec.wallColor,1.13));
    }
  }
}
function utility(c,main,walls,seed,spec) {
  const station=spec.id.startsWith('rail-'),color=station?paint('#4c7492'):tints[seed%tints.length];
  const large=main.length>15&&!spec.name;
  const w=large?5.45:0;
  if(large)shutter(c,main,3.1,3.53,2.829,color);
  const count=Math.max(1,Math.round((main.length-w)/3.33)),pitch=(main.length-w)/count;
  const front=Math.min(count-1,Math.floor(count*.42));
  for(let j=0;j<count;j++) {
    const u=w+(j+.5)*pitch;
    if(j===front){
      entry(c,main,u,.174,1.211,2.173,color,.009,true,station);
      porchPad(c,main,u,1.85,2.182);
      if(spec.name||station) {
        block(c.b,main,u+1.021,u+1.482,1.322,1.771,.018,.073,color);
        plane(c.b,main,u+1.092,u+1.369,1.481,1.531,.093,trim);
      }
    } else pane(c,main,u,.999,Math.min(1.625,pitch*.603),1.624,2,seed+j,station?'hall':'room');
  }
  for(const [i,f]of walls.entries())if(f!==main&&f.length>3.54) {
    const n=Math.max(1,Math.floor(f.length/4.71)),q=f.length/n;
    for(let j=0;j<n;j++){
      const u=(j+.5)*q;
      if((seed+i*2+j*3)%8===0)vent(c,f,u,2.049,1.48,.588);
      else pane(c,f,u,1.21,1.473,1.379,2,seed+i+j,'hall',station?trim:zinc);
    }
  }
  if(spec.roof.type==='flat') {
    const u=main.length*.28;
    shaft(c,main,u,spec.eave+.065,1.07,.791,-1.59,'#a28f79');
    if(main.length>19.6)shaft(c,main,main.length*.71,spec.eave+.036,1.336,.928,-2.65,'#a18a78');
  }
}
function smallStore(c,main,walls,seed,spec) {
  const col=shopTrim[seed%shopTrim.length],t=spec.eave-.096,r=main.length;
  const count=Math.max(2,Math.floor(r/3.13)),pitch=r/count;
  const door=Math.min(count-1,Math.floor(count*(seed%2===0?.37:.64)));
  for(let j=0;j<count;j++){
    const u=(j+.5)*pitch;
    if(j!==door){
      pane(c,main,u,.566,Math.min(2.725,pitch*.793),1.897,3,31+seed+j,'shop',trim,.018,.73);
      plane(c.b,main,u-pitch*.335,u+pitch*.335,.71,.872,.166,col);
    }else{
      entry(c,main,u,.149,1.624,2.193,col,.011,true,true);
      porchPad(c,main,u,2.493,1.998);
      const d=u-1.185;
      block(c.b,main,d-.193,d+.193,1.294,1.796,.026,.068,col);
      for(let k=0;k<4;k++)plane(c.b,main,d-.117,d+.118,1.384+k*.071,1.399+k*.071,.09,trim);
    }
  }
  block(c.b,main,-.11,r+.11,t-.419,t-.033,.059,.194,col);
  block(c.b,main,-.127,r+.125,t-.086,t+.016,.118,.221,trim);
  for(const [i,f] of walls.entries())if(f!==main) {
    const n=Math.max(1,Math.floor(f.length/4.735));
    for(let j=0;j<n;j++) {
      const x=(j+.5)*f.length/n;
      if(j===0&&i===1)shutter(c,f,x,2.208,2.28,tone(col,.654));
      else pane(c,f,x,1.327,1.697,1.097,2,seed+i+j,'hall',trim,.017,0);
    }
  }
}
export function serviceBuilding(spec,ctx) {
  const frame=site(...spec.corners),uv=spec.corners.map(frame.uv);
  const centre=uv.reduce(([u,v],[x,z])=>[u+x/uv.length,v+z/uv.length],[0,0]);
  const c=context(ctx,frame,ctx.at(...frame.p(...centre)));
  const seed=Array.from(spec.id).reduce((a,t)=>a+t.charCodeAt(0),0);
  const rail=spec.id.startsWith('rail-');
  const brick=rail?'#c1cec6':tone(spec.wallColor,1.1+(seed%3)*.065);
  const walls=solid(c,spec.corners,c.Y,spec.eave,brick,'brick',rail?.367:.306,rail?'#647e8d':'#81766a');
  const main=frontOf(walls,spec.frontBearing??bearings[spec.id]??146);
  if(spec.roof.type==='flat')flat(c,spec.corners,c.Y,spec.eave,spec.roof.color,metal,.141);
  else gable(c,spec.corners,c.Y,spec.eave,spec.roof.rise,spec.roof.color,brick);
  if(spec.kind==='shop')smallStore(c,main,walls,seed,spec);
  else if(spec.kind==='warehouse')warehouse(c,main,walls,seed,spec);
  else utility(c,main,walls,seed,spec);
  for(const f of walls){
    block(c.b,f,-.025,f.length+.025,spec.eave-.217,spec.eave-.12,-.006,.123,tone(brick,.78));
    if(f.length>8)drain(c,f,.378,.135,spec.eave,zinc);
  }
}

// Верхний посёлок. Точка на участке a1-29 соединяет существующую пару
// труб с котельной. Дымоход доводим до отдельной трубы boiler-flue.
export function boiler(spec,ctx) {
  const plot=site(...spec.corners);
  const c=context(ctx,plot,ctx.at(...plot.p(19,8)));
  const rust=paint('#8d5944'),steel=paint('#575d5b'),slate=paint('#707878');
  const [rear,exit,front,end]=solid(c,spec.corners,c.Y,4.51,'#b17c63','brick',.492,'#7d776c');
  gable(c,spec.corners,c.Y,4.51,1.18,slate,rust);
  shutter(c,front,4.21,4.097,3.383,steel,true);
  shutter(c,front,32.764,3.92,3.27,tone(steel,.89));
  for(let i=0;i<6;i++)pane(c,front,8.947+3.78*i,1.02,2.447,2.727,3,i+7,'hall',zinc,.02,.58);
  entry(c,exit,12.534,.248,1.431,2.273,'#5a6b68');
  pane(c,exit,9.432,1.21,1.62,2.379,2,56,'hall');
  pane(c,exit,2.465,1.172,1.741,2.345,2,57,'hall');
  for(const u of [2.325,6.181,10.019,13.85])vent(c,end,u,1.36,2.17,1.815);
  for(const u of [2.91,7.19,11.469,15.806,27.46,31.68,35.589])pane(c,rear,u,1.265,2.177,2.336,3,u+26,'hall',zinc);
  for(const u of [7.042,10.83,14.577,18.381,22.169,25.959,29.78]) {
    block(c.b,front,u-.16,u+.16,.389,4.443,.034,.289,tone(rust,1.073));
    block(c.b,front,u-.215,u+.215,4.224,4.418,.082,.376,concrete);
  }
  for(const f of [rear,front]){
    block(c.b,f,-.15,f.length+.145,4.217,4.382,.03,.16,concrete);
    drain(c,f,.39,.05,4.56);
    drain(c,f,f.length-.414,.05,4.577);
  }
  for(const u of [8.17,17.233,25.787,32.156]){
    const [x,z]=plot.p(u,7.83);
    shell(c.b,x,z,c.Y+5.178,c.Y+6.49,.402,.399,steel,9);
    shell(c.b,x,z,c.Y+6.41,c.Y+6.66,.64,.152,slate,9);
    disc(c.b,x,z,c.Y+6.66,.153,steel,9);
  }
  const s=21.867;
  block(c.b,rear,s-.86,s+.86,1.137,2.982,-.021,.325,steel);
  block(c.b,rear,s-.626,s+.626,1.405,2.733,.267,2.869,tone(steel,1.177));
  for(const z of [.443,1.583])block(c.b,rear,s-.678,s+.678,1.359,2.787,z,z+.068,metal);
  block(c.b,exit,5.365,6.743,.371,1.642,-.044,.137,steel);
  for(const z of [-.18,.18]){
    pipe(c.b,[exit.point(6.02+z,1.1,.135),[8847,ctx.at(8847,-8173)+1.1,-8173+z]],.139,steel,8);
  }
  // Соединяем площадку погрузки с уже существующим проездом вдоль гаражей.
  c.pad(-2.8,40.71,15.942,22.39,'#867f6f',.044,2.27);
  c.pad(38.012,44.31,7.01,16.031,'#908776',.039,2.14);
  c.pad(5.71,9.98,22.35,26.19,'#9b927e',.042,2.01);
  c.detail(n=>{
    for(const d of [14.882,15.457])beam(n,exit.point(d,.09,.221),exit.point(d,5.141,.245),.057,.057,steel);
    for(let y=.26;y<5.15;y+=.321)beam(n,exit.point(14.851,y,.239),exit.point(15.485,y,.239),.042,.042,steel);
  });
}
