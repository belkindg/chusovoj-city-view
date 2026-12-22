// The display is redrawn in local coordinates from the photographed 25-year
// board. These are positions in the image, not an invented series of tonnages.
import {blocks,basin,work} from './peak_pit_site.js';
import {resident} from './peak_life_models.js';
import {tau} from './peak_life_mesh.js';

const pale='#e5d9b7',cream='#eee3cc',ink='#3b3026',umber='#70533b',slate='#47504a';
const metal='#79786b',red='#983b2e',brass='#b39053',pine='#396558',steel='#474b48';

function display(c,m) {
  const {n,bar,sign}=m;
  const s=-8.46,z=5.99,U=.0072,x=u=>s+(u-339)*U,h=v=>3.43+(32-v)*U;
  const face=(a,b,v,w,color,y=.04)=>n.quad([x(a),z+y,h(w)],[x(b),z+y,h(w)],[x(b),z+y,h(v)],[x(a),z+y,h(v)],color);
  const stroke=(a,b,r,color,y=.056)=>bar([x(a[0]),z+y,h(a[1])],[x(b[0]),z+y,h(b[1])],.009,r*U,color);
  n.box(x(32),x(648),5.87,z+.018,h(480),h(22),'#60462c');
  face(38,643,28,474,'#ebd9ae',.026);
  face(38,66,28,474,ink,.03);
  face(67,642,425,474,'#9c7855',.03);
  const front=z+.071;
  sign('ДИАГРАММА ДОБЫЧИ ПО ШАХТЕ СКАЛЬНАЯ',s,front,h(66),.0171,ink);
  sign('ЗА 25 ЛЕТ',s,front,h(93),.0174,ink);
  // Conical spoil heap, headgear with a sheave, the long incline to the screen.
  n.tri([x(70),z+.033,h(287)],[x(207),z+.033,h(115)],[x(446),z+.033,h(287)],'#c9aa78');
  for(let j=0;j<14;j++){
    const y=135+10*j;
    for(let i=0;i<j+1;i++){
      const u=209-j*7+i*16;
      stroke([u,y+(i%2)*3],[u+6,y+(i%2)*3],1.5,'#a2825c',.039);
    }
  }
  const a=120,b=159;
  for(const u of [a,b])stroke([u,83],[u,278],4,ink);
  for(let j=0;j<5;j++){
    const top=82+37*j;
    stroke([a,top],[b,top],4,ink);
    stroke([a,top],[b,top+37],3,ink);
    stroke([b,top],[a,top+37],3,ink);
  }
  stroke([160,95],[249,261],4,ink);
  n.rim(x(139),front,h(103),[[.117,-.003],[.141,-.003],[.141,.004],[.117,.004]],ink,12);
  face(87,166,267,335,ink,.045);face(164,264,257,278,pale,.046);
  for(const v of [258,275])stroke([162,v],[266,v],4,ink);
  for(const u of [194,221,247])stroke([u,275],[u,324],4,ink);
  stroke([265,257],[285,284],4,ink);
  stroke([285,284],[363,284],4,ink);
  stroke([363,284],[380,318],4,ink);
  for(const u of [184,203,221,240])face(u,u+6,263,268,ink,.058);
  for(const u of [299,316,335,353])face(u,u+7,294,300,ink,.058);
  const line=[405,376,363,358,350,342,329,322,321,326,334,327,329,324,307,281,251,224,192,164,145,182,236,226,213];
  for(let i=0;i<line.length;i++){
    const y=line[i],u=81+22.94*i;
    face(u-10.9,u+11,y+4,428,i%2?'#d1b381':'#dbc092',.069);
    stroke([u-11,y],[u-11,428],2,umber,.08);
    if(i)stroke([u-22.94,line[i-1]],[u,y],18,ink,.09);
    if(i%5===0||i===24)sign(String(1942+i),x(u),z+.105,h(461),.0058,cream);
  }
  for(let i=0;i<line.length;i++){
    const u=81+22.94*i;
    n.rod([x(u),z+.094,h(line[i])],[x(u),z+.10,h(line[i])],.032,brass,7);
  }
  // The labels on the source refer to the left-hand reference scale.
  for(const [v,label] of [[353,'100'],[277,'200'],[205,'300']])sign(label,x(52),z+.08,h(v),.0074,pale);
  resident(c.near,m.foot(-9.7,8.16,.026),12,'miner',3,c.shade);
  resident(c.near,m.foot(-8.43,8.46,.028),333,'miner',6,c.shade);
}

function lampUnit(n,s,q,h,detailed) {
  // Battery, the lead and the round lens of a cap lamp.
  n.box(s-.091,s+.091,q-.072,q+.072,h,h+.19,'#464640');
  n.box(s-.098,s+.098,q-.08,q+.08,h+.164,h+.206,'#292d2d');
  n.rod([s,q,h+.263],[s,q+.109,h+.263],.066,'#242525',8);
  n.rod([s,q+.108,h+.263],[s,q+.116,h+.263],.051,'#edd69a',8);
  if(!detailed)return;
  n.rod([s-.064,q+.044,h+.206],[s-.104,q+.043,h+.295],.011,ink,5);
  n.rod([s-.104,q+.043,h+.295],[s-.046,q+.057,h+.302],.011,ink,5);
  n.box(s-.046,s+.046,q+.071,q+.077,h+.063,h+.126,brass);
}

function lampRoom(c) {
  const m=work(c,blocks.lamps),{n,far,bar,sign,foot,p,block}=m;
  display(c,m);
  far.box(-4.25,7,3.54,3.68,-.55,2.59,'#4c5e55');
  far.box(-4.2,7,3.64,5.87,2.53,2.71,'#847b65');
  far.box(-4.2,7,3.64,5.83,-.35,-.27,'#8a816a');
  for(const s of [-4.14,6.93])far.box(s-.05,s+.05,3.68,5.88,-.6,2.52,'#c6b997');
  far.box(-4.18,6.94,5.87,6.1,2.72,3.51,'#90362b');
  sign('ЛАМПОВАЯ',1.38,6.121,2.85,.079,'#f6e4bc');
  far.box(-4.34,7.1,5.77,7.17,3.48,3.61,'#5c614e');
  for(const s of [-3.84,-1.41,4.14,6.67])bar([s,5.92,2.49],[s,7.04,3.47],.063,.063,slate);
  for(const [j,s] of [-2.22,2.11,5.36].entries()){
    far.box(s-1.27,s+1.27,5.49,5.97,-.78,.676,'#54746a');
    far.box(s-1.3,s+1.3,5.42,6.21,.668,.731,'#9a7854');
    block(s-1.24,s+1.24,5.84,6.13);
    for(const h of [.76,1.59,2.22])n.box(s-1.24,s+1.24,5.75,5.86,h-.036,h+.035,pale);
    for(const ds of [-1.18,-.61,.61,1.18])n.box(s+ds-.04,s+ds+.04,5.77,5.85,.73,2.24,pale);
    for(const ds of [-.9,.9]){
      n.box(s+ds-.244,s+ds+.244,5.68,5.71,.75,1.59,j===1?'#476063':'#495a57');
      for(let k=0;k<4;k++)n.box(s+ds-.18+.12*k,s+ds-.166+.12*k,5.72,5.76,.75,1.6,steel);
    }
    n.box(s-1.17,s+1.17,5.69,5.78,1.62,2.2,'#3c524f');
    n.box(s-.9,s+.9,5.86,5.93,1.71,2.09,pine);
    sign(['ПРИЁМ','ВЫДАЧА','ВЫДАЧА'][j],s,5.947,1.78,.0318,cream);
    n.box(s-.63,s+.63,3.67,3.97,.69,.73,umber);
    for(let k=0;k<4;k++)lampUnit(n,s-.46+.305*k,3.82,.74,false);
    if(j!==2)resident(c.near,p(s-.05,4.99,-.27),178,'woman',6+j*3);
    else{
      for(let k=0;k<6;k++){
        const x=s-.446+.178*k;
        n.rod([x,4.93,.83],[x,4.93,1.35],.012,metal,5);
        n.rod([x,4.93,1.35],[x,4.97,1.35],.057,'#d5ba78',7);
      }
      n.box(s-.58,s+.58,4.85,5,.70,.86,'#575450');
    }
    lampUnit(n,s-.376,5.986,.742,true);
    if(j===2)lampUnit(n,s+.368,5.976,.742,true);
    resident(c.near,foot(s+.11,6.74,.035),352,'miner',3*j+3,c.shade);
  }
  for(const [s,q,angle,seed] of [[-2.67,7.76,15,0],[.54,8.49,66,7],[1.89,7.96,9,12],
    [4.58,7.99,71,9],[6.13,8.13,289,6],[10.73,8.35,268,4]]){
    resident(c.near,foot(s,q,.059),angle,'miner',seed,c.shade);
  }
  // Twin dryer cowls and roof exhaust risers, set over the service rooms.
  for(const [s,q] of [[-5.55,-2.6],[6.26,-2.1],[9.13,1.12]]){
    far.box(s-.75,s+.75,q-.55,q+.55,7.4,8.18,'#97826b');
    far.box(s-.84,s+.84,q-.62,q+.62,8.18,8.28,slate);
    far.rod([s,q,8.28],[s,q,8.96],.33,metal,9);
    far.rod([s,q,8.91],[s,q,9.2],.53,slate,9,.06);
  }
  for(const s of [-4.26,.21,4.28]){
    const dry=work(c,blocks.laundry);
    dry.far.rod([s,-.5,4.35],[s,-.5,6.29],.31,metal,8);
    dry.far.rod([s,-.5,6.29],[s,-.5,6.67],.4,slate,8,.65);
  }
}

function buffet(c) {
  const m=work(c,blocks.buffet),{far,n,sign,foot,bar,p,block}=m;
  // Small serving pavilion, separate from the miners' canteen on Smirnova.
  far.box(-3.15,3.15,-2.22,2.22,-.48,.23,'#938573');
  far.box(-3.15,3.15,-2.22,2.22,.23,.88,pine);
  far.box(-3.15,3.15,-2.22,-2.06,.86,3.05,'#ceb895');
  far.box(-3.15,3.15,-2.02,2.22,2.43,3.15,pale);
  far.box(-3.15,3.15,-1.58,-1.04,.86,2.42,'#5a695b');
  for(const d of [-1,1]){
    const q=2.22*d;
    far.quad([-3.47,0,3.83],[3.47,0,3.83],[3.47,q*1.15,3.14],[-3.47,q*1.15,3.14],'#73736a');
    far.box(-3.54,3.54,q*1.15-.062,q*1.15+.062,3.04,3.18,pine);
    const u=3.15*d;
    far.tri([u,-2.53,3.14],[u,0,3.83],[u,2.53,3.14],cream);
    far.box(u-.055,u+.055,-2.2,2.22,.86,2.44,'#506662');
    for(const s of [-2.15,-.71,.72,2.18])far.box(u-.1,u+.1,s-.056,s+.056,.87,2.52,pale);
    n.box(u-.12,u+.12,-2.19,2.19,1.96,2.028,pale);
  }
  for(const s of [-3.1,-1.37,1.18,3.08])far.box(s-.078,s+.078,2.08,2.29,.84,2.51,pale);
  far.box(-3.09,3.09,1.76,2.52,.865,.93,'#885c3d');
  far.box(-1.92,1.92,2.26,2.34,2.5,3.04,pine);
  sign('БУФЕТ',0,2.363,2.57,.059,cream);
  for(let i=0;i<16;i++){
    const left=-3.24+.405*i,right=left+.405,color=i%2?'#dcccab':'#a94835';
    n.quad([left,2.14,2.49],[right,2.14,2.49],[right,3.32,2.18],[left,3.32,2.18],color);
    n.quad([left,3.32,2.18],[right,3.32,2.18],[right,3.32,2.01],[left,3.32,2.01],color);
    n.tri([left,3.32,2.01],[right,3.32,2.01],[(left+right)/2,3.32,1.944],color);
  }
  for(const s of [-2.98,2.91])bar([s,2.24,1.76],[s,3.28,2.19],.041,.045,slate);
  // Tall tea urn, handled cups, trays of bread and two shelves of drinks.
  for(const h of [1.25,1.73]){
    n.box(-2.84,2.84,-1.08,-.72,h-.047,h,umber);
    for(let j=0;j<12;j++){
      const s=-2.53+.156*j+3.37*(h>1.6?1:0),bottle=j%3?'#475d3a':'#8c652f';
      n.rod([s,-.88,h],[s,-.88,h+.19],.05,bottle,6);
      n.rod([s,-.88,h+.19],[s,-.88,h+.231],.05,bottle,6,.022);
      n.rod([s,-.88,h+.231],[s,-.88,h+.298],.022,bottle,6);
      n.box(s-.031,s+.031,-.938,-.926,h+.08,h+.145,pale);
    }
  }
  n.rod([-2.17,1.89,.93],[-2.17,1.89,1.57],.253,'#af9560',12);
  n.rod([-2.17,1.89,1.57],[-2.17,1.89,1.66],.27,brass,12,.095);
  n.rod([-2.17,2.11,1.04],[-2.17,2.29,1.04],.032,slate);
  for(const s of [.81,1.66,2.46]){
    n.box(s-.33,s+.33,1.79,2.23,.93,.977,cream);
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
      const u=s+(j-1)*.193,v=1.842+k*.217;
      n.rod([u-.081,v,1.017],[u+.081,v,1.017],.064,(j+k)%2?'#b77744':'#d69b55',7);
    }
  }
  for(let j=0;j<4;j++)n.rod([-.32+j*.153,2.17,.93],[-.32+j*.153,2.17,1.07],.059,cream,7);
  // The customer's side is lower than the floor inside the kiosk.
  resident(c.near,p(-.22,1.38,.055),189,'woman',3);
  resident(c.near,foot(.46,2.98,.052),357,'miner',9,c.shade);
  resident(c.near,foot(1.46,3.57,.04),322,'man',4,c.shade);
  for(const [s,q] of [[-4.94,1.26],[4.85,1.78]]){
    const h=m.floor(s,q);
    n.rod([s,q,h],[s,q,h+.16],.29,steel,9,.089);
    n.rod([s,q,h+.16],[s,q,h+1.076],.066,steel,7);
    n.rod([s,q,h+1.067],[s,q,h+1.116],.53,cream,14);
    block(s-.37,s+.37,q-.37,q+.37);
    for(const d of [-1,1]){
      n.rod([s+d*.293,q,h+1.116],[s+d*.293,q,h+1.236],.052,'#ceb679',7);
      resident(c.near,foot(s+d*.84,q+d*.12,.02),d===1?283:103,d===1?'miner':'man',d===1?12:15,c.shade);
    }
  }
}

function cooling(c){
  // Use the nine nozzles, water level and feed pipes of the same old basin.
  // The rail follows the exposed downhill edge. The valve stem is at the inlet.
  const {n,block,bar}=work(c,basin,basin.lift);
  const L=basin.length/2,W=basin.width/2;
  block(-L,L,-W,W);
  for(const s of [-4.4,0,4.4])for(const q of [-2,0,2]){
    n.rod([s,q,1.196],[s,q,1.227],.068,brass,8,.05);
    for(let j=0;j<8;j++){
      const a=j*tau/8,r=j%2?.96:.79;
      const jet=t=>[s+Math.cos(a)*t*r,q+Math.sin(a)*t*r,1.22+t*(1.68-(2.44+.05*(j%2))*t)];
      let start=jet(0);
      for(let i=1;i<=5;i++){
        const end=jet(i/5);
        bar(start,end,.014,.014,i%2?'#afd2d0':'#85aaaf');
        start=end;
      }
      const x=s+r*Math.cos(a),z=q+r*Math.sin(a);
      n.quad([x-.08,z,.47],[x,z-.026,.468],[x+.15,z,.47],[x,z+.05,.472],'#98b5b5');
    }
  }
  for(const d of [-1,1]){
    const x=d*(L-.055);
    for(const q of [-W+.12,0,W-.12])n.box(x-.04,x+.04,q-.041,q+.041,.774,1.73,slate);
    for(const h of [1.22,1.71])n.box(x-.038,x+.038,-W+.12,W-.12,h,h+.044,slate);
  }
  for(let k=1;k<=6;k++){
    const s=(L-.055)*(2*k/7-1);
    n.box(s-.035,s+.035,W-.14,W-.077,.77,1.74,slate);
  }
  for(const h of [1.22,1.71])n.box(-L+.19,L-.055,W-.14,W-.074,h,h+.045,slate);
  n.rod([-2.1,-W+.49,1.45],[-2.1,-W+.49,1.76],.045,steel,7);
  n.rod([-2.1,-W+.49,1.721],[-2.1,-W+.49,1.771],.212,red,12);
}

export function shift(c) {
  lampRoom(c);
  buffet(c);
  cooling(c);
}
