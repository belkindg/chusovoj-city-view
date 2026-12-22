// Kommunalnaya workshops, service yards off Yuzhnaya and Lenina and the
// low platform building. Photo directions and roof survey: dec18-fox/service.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {atHeight,clamp,drain,entry,gable,levels,light,mix,pad,paint,shadow,solid,tone,xz,zinc} from './newtown_forms.js';
import {band,bars,doors,floorAt,lean} from './old_rail_forms.js';
import {platformTop} from './station_plan.js';

const sites={
  1182:longShop,1183:clearedYard,1185:verge,1194:oldOffice,1199:backLot,
  1220:endBay,1221:tinShop,1222:whiteGarage,1223:pinkBay,1224:repairShop,
  2715:platformStore
};
export const isOldService=id=>Object.hasOwn(sites,id);
export function oldService(c,s){
  if(!isOldService(s.id))return false;
  // The district has one shared batch for lime render and rough concrete.
  sites[s.id]({...c,stone:c.plaster,paving:c.plaster},s);
  return true;
}

const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
// The two adjoining garages share a forecourt. The coarse survey grid put
// the white doors 4.5 m above the grey building, with a step in the drive.
export const oldServiceGrade=[{
  bounds:[311,-1025,384,-946],spacing:1.75,
  gradeGround(x,z,y){
    const u=(x-344.5)*.655-(z+976.8)*.756,d=(x-344.5)*.756+(z+976.8)*.655;
    const back=ease((u+3)/19);
    const weight=ease((u+25)/8)*ease((42-u)/10)*ease((d+13+9*back)/7)*ease((23-d)/14);
    // A second bench carries the five doors of the uphill workshop.
    // Ease into the shared back wall of the white garage and the lane.
    const upper=ease((u-5)/7)*ease((43-u)/9)*ease((d+39)/9)*ease((-d-2)/10);
    if(!weight&&!upper)return;
    const h=18.25+.035*u+.014*d+.60*ease((u-20)/15)+1.56*back*ease((-d-5)/12);
    const lower=y+(h-y)*weight;
    const shop=20.46+.018*(u-21)-.04*(d+15);
    return {distance:0,weight:Math.max(weight,upper),y:lower+(shop-lower)*upper};
  }
}];

const chalk='#e0dfd5',iron=paint('#4e5054');
const point=(f,u,d)=>xz(f.point(u,0,d));
function apron(c,f,a,b,d,col='#9e9686'){
  pad(c,[point(f,a,0),point(f,b,0),point(f,b+.26,d),point(f,a-.26,d)],col,.041);
}
// Subdivide along the drive as well as across it, including the short
// transition across the embankment. This keeps the surface on the grade.
function yardStrip(c,rows,col,lift=.067,step=1.31){
  const fill=paint(col),span=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const width=Math.ceil(Math.max(...rows.map(([a,b])=>span(a,b)))/step);
  const cross=(a,b)=>Array.from({length:width+1},(_,k)=>{
    const [x,z]=mix(a,b,k/width);
    return [x,c.at(x,z)+lift,z];
  });
  let prev=cross(...rows[0]);
  for(let j=1;j<rows.length;j++){
    const [a,b]=rows[j-1],[q,p]=rows[j];
    const count=Math.ceil(Math.max(span(a,q),span(b,p))/step);
    for(let i=1;i<=count;i++){
      const next=cross(mix(a,q,i/count),mix(b,p,i/count));
      for(let k=1;k<=width;k++)c.b.quad(prev[k-1],prev[k],next[k],next[k-1],fill);
      prev=next;
    }
  }
}
function canopy(c,f,a,b,top,reach,slope,col){
  const p=f.point,k=paint(col),h=top-slope;
  c.metal.quad(p(a,top,0),p(b,top,0),p(b,h,reach),p(a,h,reach),k,
    [[0,0],[(b-a)/1.9,0],[(b-a)/1.9,1],[0,1]]);
  beam(c.b,p(a,h,reach),p(b,h,reach),.06,.099,tone(k,.64));
  for(const u of [a,b])beam(c.b,p(u,top,0),p(u,h,reach),.056,.082,k);
}

// Standing seams run from each eave to the short ridge and the hip rafters.
function hipped(c,r,Y,eave,rise,sheet,inset){
  const centre=mix(mix(r[0],r[2],.5),mix(r[1],r[3],.5),.5);
  const e=r.map(p=>atHeight(mix(p,centre,-.052),Y+eave-.061));
  const a=mix(e[0],e[3],.5),b=mix(e[1],e[2],.5);
  const ridge=t=>{const [x,,z]=mix(a,b,t);return [x,Y+eave+rise,z];};
  const A=ridge(inset),B=ridge(1-inset),seam=tone(sheet,.64);
  for(let j=0;j<4;j++){
    const p=e[j],q=e[(j+1)%4],u=j===0||j===3?A:B,v=j===0||j===1?B:A;
    if(u===v)c.b.face(p,q,u,paint(sheet));else c.b.quad(p,q,v,u,paint(sheet));
    beam(c.b,p,q,.14,.16,seam);
    beam(c.b,p,u,.09,.09,seam);
    c.detail(t=>{
      const n=Math.ceil(Math.hypot(p[0]-q[0],p[2]-q[2])/.81);
      const hip=u===v?.5:inset;
      for(let i=1;i<n;i++){
        const s=i/n;
        const to=s<=hip?mix(p,u,s/hip):s>=1-hip?mix(q,v,(1-s)/hip):mix(u,v,(s-hip)/(1-2*hip));
        beam(t,mix(p,q,s),to,.03,.037,seam);
      }
      beam(t,mix(p,u,.51),mix(q,v,.51),.032,.028,seam);
    });
  }
  beam(c.b,A,B,.14,.125,seam);
}

function longShop(c,s){
  const r=s.ring,q=[r[1],r[2],r[3],r[4]],Y=levels(c.at,q).mean,h=4.43;
  const [f,west,back]=solid(c,q,Y,h,'#c7b69d','brick',.28,'#89796a');
  gable(c,q,Y,h,1.08,'#664239','#b1a396',0,0,.21);
  band(c,f,h,.14,'#706157',.19);
  // The front faces the industrial lane behind the grey, two-storey garage.
  for(let j=0;j<4;j++){
    const u=2.46+5.01*j;
    doors(c,f,u,3.71,3.34,j===1?'#65524a':'#78453a',{wicket:j===2});
  }
  entry(c,f,21.65,.09,1.08,2.2,'#64624e',0,false);
  canopy(c,f,20.73,22.57,2.89,.73,.24,'#6c4943');
  for(const u of [2.36,5.37,8.39])light(c,west,u,2.21,1.61,1.04,2,3);
  for(let j=0;j<5;j++)light(c,back,2.38+4.67*j,2.32,2.08,1.11,3,j);
  // Shared hardstanding between the two rows of workshops.
  yardStrip(c,[
    [[305.2,-991.44],[311.8,-985.42]],
    [r[2],[320.46,-992.35]],
    [[321.06,-1009.76],[333.81,-1001.56]],
    [r[1],[339.49,-1008.94]],
    [[332.3,-1022.1],[345.1,-1016.5]],
    [[337.8,-1028.7],[350.85,-1022.6]],
    [[342.8,-1031.9],[353.9,-1022.76]]
  ],'#9e9483',.098,.72);
}
function endBay(c,s){
  const r=s.ring,q=[r[0],r[1],r[4],r[5]],Y=levels(c.at,q).mean,top=3.78;
  const [f,,rear]=solid(c,q,Y,top,'#bcb1a0','brick',.31);
  lean(c,q,Y,top,.31,0,'#969b9b','#bcb1a0',.13);
  doors(c,f,2.51,3.62,2.94,'#605855');
  doors(c,f,6.36,3.19,2.92,'#71564c',{wicket:true});
  light(c,rear,3.22,2.04,1.59,.85,2,2);
}

function tinShop(c,s){
  const r=s.ring,q=[r[0],r[1],r[2],r[4]],Y=levels(c.at,q).hi-.07,h=3.66;
  const [yard,end,,back]=solid(c,q,Y,h,'#ad826b','brick',.21,'#76695b');
  lean(c,q,Y,h,.67,0,'#afb8ba','#b0b5b0',.24);
  for(const u of [2.86,8.2,13.64])doors(c,yard,u,3.72,3.15,'#78554a',{wicket:u<3});
  for(const u of [2.62,7.69])doors(c,end,u,3.59,2.81,'#926249');
  light(c,back,6.37,2.34,1.52,.83,2,3);
  band(c,end,h,.085,'#7c6e5e',.14);
  yardStrip(c,[
    [r[1],[350.85,-1022.6]],
    [r[2],[359.34,-1012.34]]
  ],'#9e9483');
}

function whiteGarage(c,s){
  const r=s.ring,Y=levels(c.at,[r[2],r[3]]).mean,h=4.1;
  const [,end,f]=solid(c,r,Y,h,'#e7e4da','brick',.21,'#a19989');
  lean(c,r,Y,h,.14,2,'#575453',chalk,.045);
  band(c,f,h,.095,'#d5d1c7',.15);
  band(c,f,h-.19,.057,'#ada79d',.093);
  for(const u of [2.79,8.19])doors(c,f,u,3.42,2.92,'#373733');
  plane(c.b,f,7.97,8.45,h-.52,h-.37,.037,shadow);
  block(c.b,end,.18,end.length-.17,h-.16,h+.17,-.26,.035,paint('#ad937f'));
  yardStrip(c,[[r[2],[361.27,-997.1]],[r[3],[362.17,-985.82]]],'#999081');
}
function pinkBay(c,s){
  const Y=levels(c.at,s.ring).mean,top=2.71;
  const [,,f]=solid(c,s.ring,Y,top,'#d7a18c','plaster',.17,'#876657');
  lean(c,s.ring,Y,top,.13,2,'#754742','#bf836e',.12);
  doors(c,f,4.52,2.94,2.19,'#343638');
  sideBays(c);
}

function repairShop(c,s){
  // In both 2013 and 2019 panoramas three high bays face the same apron.
  // The taller stair projection and grey siding appear in the later view.
  const r=s.ring,Y=levels(c.at,[r[3],r[4]]).mean,h=7.52;
  const q=[r[0],r[3],r[4],r[6]],split=.784;
  const [gableEnd,f,side,back]=solid(c,q,Y,h,'#c1bfbe','boards',.68,'#64463e');
  const a=mix(r[3],r[4],split),b=mix(r[0],r[6],split),tower=[b,a,r[4],r[6]];
  const wall='#b9b9b7',roof='#67585a',frame='#635b59';
  solid(c,tower,Y,8.55,'#bcbab9','boards',0,wall,h);
  gable(c,[r[0],r[3],a,b],Y,h,2.46,roof,wall,1,0,.23);
  gable(c,tower,Y,8.55,1.07,roof,wall,0,0,.17);
  const edge=f.length*split,L=f.length;
  for(const u of [2.57,7.17,11.45])doors(c,f,u,3.04,3.92,'#533c36');
  for(const u of [2.19,5.53,9.37,12.56]){
    light(c,f,u,4.94,1.76,1.38,3,3,frame);
    for(const a of [-.78,.28])plane(c.b,f,u+a,u+a+.51,5.026,6.222,.081,paint('#c7bfae'));
    for(const a of [-.272,.272])plane(c.b,f,u+a-.023,u+a+.023,5.026,6.22,.102,paint('#d7d1c6'));
  }
  canopy(c,f,.18,edge+.14,4.82,1.15,.56,'#a7a5a2');
  block(c.b,f,-.16,edge+.15,h-.136,h+.015,.01,.25,iron);
  entry(c,f,(edge+L)*.5,.145,1.07,2.19,'#4b3e38',0,false);
  for(const t of [2.96,6.16])light(c,f,(edge+L)*.5,t,1.16,1.39,2,3,frame);
  for(const t of [3.33,6.44])light(c,side,3.46,t,1.27,1.23,2,3,frame);
  for(const u of [6.68,11.28])light(c,gableEnd,u,4.96,1.13,1.51,2,3,frame);
  const mid=gableEnd.length*.5;
  plane(c.b,gableEnd,mid-.43,mid+.43,7.81,8.79,.04,shadow);
  plane(c.b,gableEnd,1.03,2.13,4.22,6.35,.036,shadow);
  block(c.b,gableEnd,.64,2.56,4.08,4.2,.017,1.17,iron);
  for(const u of [.73,2.38])beam(c.b,gableEnd.point(u,3.35,.04),gableEnd.point(u,4.09,1.12),.077,.083,iron);
  for(const u of [2.17,6.98,11.53,15.23])light(c,back,u,4.95,1.42,1.31,2,4,frame);
  drain(c,f,.19,.18,h,iron);
  c.detail(batch=>{
    const pipe=paint('#bc9144');
    beam(batch,f.point(edge+.27,1.13,.189),f.point(edge+.27,2.64,.189),.056,.05,pipe);
    beam(batch,f.point(edge+.27,2.64,.189),f.point(L,2.64,.189),.066,.059,pipe);
    beam(batch,side.point(0,2.64,.19),side.point(5.7,2.64,.19),.064,.057,pipe);
    for(let u=.2;u<edge;u+=.86)beam(batch,f.point(u,h,-.18),f.point(u,h+.43,-.18),.022,.027,iron);
    for(const y of [h+.183,h+.42])beam(batch,f.point(.09,y,-.18),f.point(edge,y,-.18),.031,.036,iron);
    for(let u=6.55;u<12.51;u+=1.27)plane(batch,gableEnd,u,u+.037,.64,4.87,.03,paint('#888381'));
  });
  yardStrip(c,[
    [[328.3,-960.64],[342.16,-949.47]],
    [r[4],[349.74,-951.94]],
    [[339.66,-971.22],[361.17,-962.38]],
    [r[3],[362.15,-971.36]],
    [r[2],[362.15,-977.81]],
    [[347.6,-983.5],[362.17,-981.42]],
    [[352.9,-989.6],[362.17,-985.82]]
  ],'#a59a89');
  for(const [u,d]of [[11.2,7.85],[12.13,8.77],[10.45,9.27]]){
    brush(c,f,u,d,u===11.2?2.07:.69,Math.floor(u));
  }
}

// Two small service doors are visible between the pink bay and the white
// garage. Their backs abut the yard wall, well clear of Kommunalnaya.
function sideBays(c){
  const f=wallFrame([352.9,-989.6],[347.6,-983.5],0);
  const shed=(a,b,L,y,wall,roof,door)=>{
    const p=[point(f,a,-.55),point(f,b,-.55),point(f,b,-L),point(f,a,-L)];
    const Y=levels(c.at,p.slice(0,2)).mean;
    c.collision.insert([p]);
    const [front]=solid(c,p,Y,y,wall,y>2.31?'brick':'boards',.1);
    if(y>2.31){
      lean(c,p,Y,y,.16,0,roof,wall,.075);
      doors(c,front,(b-a)/2,2.29,1.99,door);
      plane(c.b,front,.22,b-a-.22,2.26,2.51,.045,paint('#c6b893'));
    }else{
      gable(c,p,Y,y,.44,roof,wall,1,0,.089);
      doors(c,front,(b-a)/2,2.18,1.82,door);
    }
  };
  shed(.06,3.46,3.44,2.62,'#dad4c6','#817368','#7e4b40');
  shed(3.52,6.18,2.98,2.12,'#84664f','#5a4940','#7e6245');
}

function brush(c,f,u,d,h,k){
  const [x,z]=point(f,u,d),y=c.at(x,z),radius=.43+h*.31;
  const leaf=paint(['#627437','#7d8542','#66753f','#5c713c'][k%4]);
  const b=c.b,p=(j,r,t)=>{
    const a=j*Math.PI/3+k*.76;
    return [x+r*radius*Math.cos(a),y+t*h,z+r*radius*Math.sin(a)];
  };
  const top=p(1,.18,1),low=[x,y-.12,z],dark=tone(leaf,.71);
  const mid=i=>p(i,1+.112*Math.sin(3.7*i+k),.27+.11*Math.cos(2*i+k));
  const high=i=>p(i+.4,.68+.14*Math.sin(4.3*i+k),.74+.12*Math.cos(i*2.8+k));
  for(let j=0;j<6;j++){
    const next=(j+1)%6,a=mid(j),q=mid(next),v=high(j),w=high(next);
    b.face(top,v,w,leaf);
    b.face(a,q,v,leaf);b.face(q,w,v,leaf);
    b.face(low,a,q,dark);
  }
  c.detail(batch=>{
    for(let i=0;i<7;i++)batch.face(p(i,.76,.09),p(i+.32,.75,.12),p(i,.92,.61+.21*Math.sin(i+k)),leaf);
  });
}
function clearedYard(c,s){
  // On the orthophoto there are broken slabs and pale rubble, with the
  // industrial drive continuing across the old outline. This site is open.
  const r=s.ring,f=s.frames[0];
  pad(c,[r[0],r[1],r[2],r[3]],'#a49985',.044);
  const p=(u,v,h)=>{
    const [x,z]=point(f,u,-v);return [x,c.at(x,z)+h,z];
  };
  for(let i=0;i<5;i++){
    const u=8.12+i*2.41;
    c.b.quad(p(u,.21,.073),p(u+2.34,.22,.073),p(u+2.32,4.41,.073),p(u,4.38,.073),paint(i%2?'#aeaa9e':'#a59f94'));
  }
  c.detail(b=>{
    for(let i=0;i<37;i++){
      const u=.69+6.3*((i*.3571)%1),v=1.26+(i*.43%1)*8.82,w=.1+(i%7)*.087;
      const a=p(u,v,.041),q=p(u+w,v-.19,.042),r=p(u+.47*w,v+.56*w,.044),t=p(u+.31*w,v,.12+w*.29);
      const fill=paint(['#d2c7b0','#b7b09c','#bca897'][i%3]);
      b.face(a,q,t,fill);b.face(a,r,t,fill);b.face(q,r,t,fill);
    }
  });
  for(const [i,u,v] of [[0,.53,-1.02],[1,1.11,-9.77],[2,1.22,-6.37]])brush(c,f,u,v,.52+i*.16,i);
}
function verge(c,s){
  const f=s.frames[1];
  pad(c,s.ring,'#737647',.042);
  for(let j=0;j<26;j++){
    const i=j%13;
    brush(c,f,1.14+1.84*i+.41*Math.sin(j),-2.54-3.54*Math.floor(j/13)+.98*Math.cos(1.9*j),
      .56+.91*(.5+.5*Math.cos(j*2.77)),j);
  }
  for(let j=1;j<10;j++){
    const u=1.71+j*2.17;
    block(c.b,f,u,u+1.93,floorAt(c,f,u,-.28)-.12,floorAt(c,f,u,-.28)+.13,-.38,-.12,paint('#9a9688'));
  }
}

function oldOffice(c,s){
  // Kommunalnaya. Five dark openings between painted brick piers and an
  // almost square hipped roof with rusty standing seams.
  const r=s.ring,Y=levels(c.at,r).mean-.18,h=3.67;
  const fs=solid(c,r,Y,h,'#e0dcd0','brick',.26,'#948b7e');
  hipped(c,r,Y,h,2.98,'#744737',.417);
  for(const f of fs){
    band(c,f,h,.17,'#bcb8a7',.16);
    band(c,f,h-.19,.132,'#bbb6a9',.135);
    band(c,f,h-.36,.086,'#d2cdc0',.081);
    for(const u of [.21,f.length-.21])block(c.brick,f,u-.21,u+.21,-.24,h-.29,-.035,.112,paint(chalk));
  }
  const f=fs[0];
  for(const u of [1.99,4.15,6.39,10.1,12.86])bars(c,f,u,1.07,1.34,1.85,2,.14);
  for(const u of [8.18,14.72])block(c.brick,f,u-.21,u+.21,-.16,h-.28,.019,.102,paint(chalk));
  for(const u of [2.43,5.52,8.62,11.71])light(c,fs[1],u,1.04,1.42,1.76,2,3,'#645e52');
  for(const u of [2.62,5.49,11.91])light(c,fs[2],u,1.09,1.36,1.68,2,4,'#797161');
  entry(c,fs[2],8.94,.174,1.06,2.17,'#6d5947',0,false);
  // Recessed, infilled bay alongside the gate into the yard.
  const court=fs[3];
  plane(c.plaster,court,1.41,7.36,.23,2.94,.019,paint('#ccc0b5'));
  block(c.b,court,1.26,7.48,2.94,3.11,.016,.15,paint('#bdb6a6'));
  bars(c,court,9.33,1.04,1.19,1.75,2,.14);
  bars(c,court,12.73,1.04,1.19,1.75,2,.14);
  drain(c,court,14.38,.12,h,iron);
  for(const [i,u]of [1.07,2.76,6.05,7.69,10.44,12.68].entries())
    brush(c,f,u,1.03+.23*(i%2),1.63+.67*Math.sin(.81+i*1.53),i);
  for(const [i,u]of [7.19,9.96,11.88,13.76].entries())
    brush(c,court,u,1.03,1.35+.29*i,i);
  // Only the fixed railings flank the open gate.
  yardStrip(c,[
    [[367.8,-964.21],[365.71,-961.02]],
    [[375.85,-959.21],[373.25,-955.21]],
    [[384.71,-952.25],[381.96,-948.84]],
    [[390.88,-947.09],[389.06,-944.71]]
  ],'#a79f96',.106,.65);
  const gate=wallFrame([372.3,-954.3],r[0],0),metal=paint('#69443a');
  for(const [a,b]of [[0,1.63],[gate.length-1.22,gate.length]]){
    const y=Math.max(floorAt(c,gate,a),floorAt(c,gate,b));
    for(const u of [a,b])block(c.b,gate,u-.086,u+.086,floorAt(c,gate,u)-.18,y+2.23,-.08,.08,metal);
    for(const t of [.19,1.85])block(c.b,gate,a,b,y+t,y+t+.066,-.04,.04,metal);
    for(let u=a+.17;u<b;u+=.133)block(c.b,gate,u-.017,u+.017,y+.19,y+2.06,-.022,.022,iron);
    c.collision.insert([[point(gate,a,-.06),point(gate,b,-.06),point(gate,b,.06),point(gate,a,.06)]]);
  }
}
function backLot(c,s){
  // Behind Lenina 20 the small detached block is masked from the road by
  // other buildings. The hipped zinc roof and central flue are visible above.
  const r=s.ring,Y=levels(c.at,r).mean,h=4.11;
  const [end,f,west,rear]=solid(c,r,Y,h,'#d2c7b0','plaster',.42,'#9c8977');
  hipped(c,[r[1],r[2],r[3],r[0]],Y,h,2.26,'#979e9e',.359);
  for(const g of [end,f,west,rear])band(c,g,h,.155,'#ddd1bd',.198);
  for(const u of [2.24,5.28,11.51,14.47])light(c,f,u,1.15,1.35,1.79,2,3,'#dad5c3',0,true);
  entry(c,f,8.39,.31,1.24,2.27,'#68594a',0,false);
  canopy(c,f,7.41,9.36,2.98,.97,.16,'#707d80');
  for(const g of [end,west])for(const u of [2.63,6.41,10.04])light(c,g,u,1.21,1.32,1.75,2,1);
  for(const u of [3.27,7.11,12.19])light(c,rear,u,1.64,1.22,1.14,2,0);
  block(c.brick,rear,6.62,7.91,h+1.08,h+3.19,-4.08,-3.02,paint('#d3c8b5'));
  block(c.b,rear,6.51,8.02,h+3.17,h+3.33,-4.15,-2.95,iron);
  drain(c,f,.34,.21,h,zinc);
  apron(c,f,7.27,9.41,2.26);
}

function platformStore(c,s){
  // Only the lower level remains beside the platform. The 2013 view shows
  // an unroofed upper shell, absent by 2019. The terrace road is above it.
  const r=s.ring,q=[r[0],r[1],r[2],r[7]],Y=platformTop,h=3.05;
  const [rear,end,front,west]=solid(c,q,Y,h,'#ded9cc','brick',.4,'#995f4f');
  lean(c,q,Y,h,.08,0,'#525152','#a29483',.135);
  for(const f of [rear,end,front,west]){
    band(c,f,h,.121,'#807772',.085);
    band(c,f,h-.11,.08,'#c5b8a5',.097);
  }
  const doorway=[r[3],r[4],r[5],r[6]],wall=solid(c,doorway,Y,2.56,'#dad4c6','brick',.38,'#9b6454');
  lean(c,doorway,Y,2.56,.21,3,'#505050','#cfc4ac',.089);
  entry(c,wall[1],wall[1].length*.5,.126,1.06,2.13,'#5c605d',0,false);
  for(const u of [1.51,7.95,10.79])bars(c,front,u,1.09,1.31,1.29,2,.26);
  for(const u of [1.28,4.67,8.09,11.49]){
    plane(c.b,rear,u-.61,u+.61,1.34,2.34,.025,paint('#847a6c'));
    plane(c.brick,rear,u-.56,u+.56,1.39,2.29,.042,paint('#bfa998'));
  }
  for(const f of [end,west]){
    block(c.b,f,1.92,4.26,.98,1.07,.031,.102,paint('#b7ada2'));
    light(c,f,3.08,1.11,1.84,1.19,3,2,'#aca89a');
  }
  drain(c,front,12.39,.1,h,zinc);
}
