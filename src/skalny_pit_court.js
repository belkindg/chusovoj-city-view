import * as THREE from 'three';
import { frame } from './lyamino.js';
import { beam, pipe, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import layout from './skalny_mine.json';

const color=h=>new THREE.Color(h);
const iron=color('#333b38'), soot=color('#292b2d'), silver=color('#a7a99e'), zinc=color('#7d8074');
const plaster=color('#d9d4bd'), mortar=color('#a49d89'), sill=color('#b9b098'), dark=color('#555651');
const green=color('#355c51'), brick=color('#8b624c'), oak=color('#77533a'), glass=color('#46595a');
const red=color('#922f29'), gold=color('#d4b56b'), lamp=color('#e5d9b5');
const { smoothstep, lerp }=THREE.MathUtils;
const xz=([x,,z])=>[x,z];
const ring=(p,a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].map(([s,q])=>xz(p(s,q,0)));
const bath=layout.buildings.bath;
const plot=frame(bath.at,bath.angle,0);
const stairS=-8.35, stairQ=16.62, landing=.87, tread=.368, rise=.153, top=-1.245;
const lower=top-7*rise;
const annex=[-6.38,-1.87,18.61,22.05];
export const lowerFootprint=ring(plot,...annex);

// In the archive view DSCF0007 the locker building opens to a level yard.
// A separate door sits below the edge. Set the lower landing into the bank
// on the far side of the drive, keeping the entire 5.5 m vehicle lane free.
export function courtyardGrade(at) {
  const [x0,z0]=bath.at, [x1,,z1]=plot(1,0,0);
  const u=x1-x0,v=z1-z0, datum=at(x0,z0);
  return (x,z,y)=>{
    const s=(x-x0)*u+(z-z0)*v, q=(z-z0)*u-(x-x0)*v;
    if(s < -30 || s > 23 || q < -10 || q > 28) return y;
    const pad=smoothstep(s,-30,-25.6)*(1-smoothstep(s,18.5,22.5))*smoothstep(q,-10,-6.5)*
      (1-smoothstep(q,9.5,13.36));
    y=lerp(y,datum,pad);
    const recess=smoothstep(s,-14.9,-10.2)*(1-smoothstep(s,-.8,3.7))*smoothstep(q,13.8,16.07)*
      (1-smoothstep(q,23.4,27.4));
    const cut=lerp(top-.07,lower-.215,smoothstep(q,16.64,19.93));
    return lerp(y,datum+cut,recess);
  };
}

function motorcycle(batch,p,paint,chair) {
  const rod=(a,b,r=.021,t=iron)=>pipe(batch,[p(...a),p(...b)],r,t,6,true);
  const wheel=(s,q,front=false)=>{
    const rim=(a,r,off=0)=>p(s+Math.cos(a)*r,q+off,.34+Math.sin(a)*r);
    const arc=(n,a,b,r,k=0)=>Array.from({length:n+1},(_,i)=>rim(lerp(a,b,i/n),r,k));
    pipe(batch,arc(8,0,Math.PI*2,.292),.052,soot,7);
    pipe(batch,arc(8,0,Math.PI*2,.245),.016,silver,5);
    pipe(batch,arc(4,front?.33:.02,front?2.94:2.89,.379),.033,paint,6,true);
    rod([s,q-.091,.34],[s,q+.091,.34],.082,zinc);
    for(let i=0;i<14;i++)beam(batch,p(s,q+(i%2?.045:-.045),.34),rim(i*Math.PI/7,.239),.009,.01,silver);
  };
  wheel(-.694,0); wheel(.723,0,true);
  for(const k of [-1,1]) {
    const q=k*.104;
    rod([-.694,q,.34],[-.425,q,.714],.029,silver);
    rod([-.694,q,.34],[.3,q,.285]);
    rod([-.38,q,.708],[.085,q,.274]);
    rod([.288,q,.28],[.515,q,.89]);
    rod([.722,q,.334],[.553,q,.948],.029,silver);
    rod([.723,q,.333],[.642,q,.65],.039,paint);
    rod([.547,q,1.008],[.404,k*.39,1.075],.019,silver);
    rod([.404,k*.39,1.075],[.267,k*.415,1.065],.03,soot);
    rod([.21,q,.377],[.15,q*1.97,.224],.026,silver);
    rod([.15,q*1.97,.224],[-.833,q*1.97,.248],.046,silver);
    rod([-.828,q*1.97,.248],[-.933,q*1.97,.245],.026,iron);
    rod([.267,q,.416],[.102,q*1.56,.609],.099,zinc);
    for(let i=0;i<4;i++)
      rod([.208-.023*i,q,.462+.027*i],[.18-.023*i,q,.49+.027*i],.115,dark);
  }
  rod([-.119,0,.39],[.235,0,.4],.139,zinc);
  rod([-.169,0,.736],[.409,0,.819],.124,paint);
  rod([.017,0,.818],[.384,0,.84],.095,paint);
  rod([.538,0,.947],[.56,0,1.015],.045,iron);
  rod([.555,0,.872],[.707,0,.894],.105,paint);
  rod([.706,0,.894],[.725,0,.895],.085,lamp);
  beam(batch,p(-.79,0,.776),p(-.112,0,.758),.289,.112,soot);
  beam(batch,p(-.73,0,.693),p(-.118,0,.708),.262,.063,paint);
  rod([-.211,0,.332],[-.32,-.247,.015],.022);
  rod([-.833,0,.641],[-.933,0,.659],.036,red);
  if(!chair)return;
  wheel(-.296,.982);
  for(const s of [-.422,.235])rod([s,.109,.299],[s,.921,.312],.039);
  beam(batch,p(-.676,.571,.423),p(.583,.571,.441),.57,.23,paint);
  beam(batch,p(-.644,.571,.553),p(-.474,.571,.799),.552,.112,soot);
  beam(batch,p(-.45,.571,.548),p(-.021,.571,.548),.49,.067,soot);
  for(const q of [.303,.832]) beam(batch,p(-.635,q,.596),p(.462,q,.607),.046,.167,paint);
  beam(batch,p(.066,.571,.632),p(.52,.571,.545),.52,.125,paint);
  rod([.485,.571,.543],[.625,.571,.497],.111,paint);
  rod([.341,.863,.645],[.447,.863,.629],.053,lamp);
}

function motorcycleRow(near,at,collision) {
  for(const [s,q,bearing,tone,chair] of [[-21.43,-1.4,169,'#36403b',true],
    [-21.06,1.16,195,'#613b2e',false],[4.5,7.03,78,'#293935',false],[8.08,7.03,81,'#523530',false]]) {
    const centre=xz(plot(s,q,0)), level=at(...centre), p=frame(centre,bearing,level);
    collision.insert([ring(p,-.978,.984,-.23,chair?1.02:.24)]);
    near.add(p(0,0,0),b=>motorcycle(b,p,color(tone),chair));
  }
}

function brickDoor(batch,near,p) {
  const x=-13.69, q=bath.width/2+.113;
  // Deep dark transom and twin light-coloured wooden leaves, DSCF0007.
  const panel=(s,h,d=0)=>p(x+s,q+d,h);
  beam(batch,panel(-1.113,1.405),panel(1.113,1.405),.129,2.74,iron);
  beam(batch,panel(-1.026,2.417,.078),panel(1.026,2.417,.078),.038,.476,glass);
  for(const i of [-1,0,1])
    beam(batch,panel(i*.485,2.154,.124),panel(i*.485,2.674,.124),.039,.037,oak);
  for(const side of [-1,1]) {
    const mid=.516*side;
    beam(batch,panel(mid-.492,1.119,.087),panel(mid+.492,1.119,.087),.072,2.007,oak);
    beam(batch,panel(mid-.415,1.138,.131),panel(mid+.415,1.138,.131),.044,1.826,plaster);
    beam(batch,panel(mid-.365,1.561,.166),panel(mid+.365,1.561,.166),.033,.884,glass);
    beam(batch,panel(mid,1.116,.184),panel(mid,2.002,.184),.041,.045,plaster);
    beam(batch,panel(mid-.398,1.548,.184),panel(mid+.398,1.548,.184),.037,.048,plaster);
    pipe(batch,[panel(.166*side,.862,.154),panel(.166*side,.862,.264),
      panel(.166*side,1.094,.264),panel(.166*side,1.094,.154)],.016,zinc,6);
  }
  beam(batch,panel(-1.24,.022,.465),panel(1.24,.022,.465),1.052,.164,sill);
  for (const s of [-18.47,18.47]) {
    beam(batch,p(s,-6.37,6.79),p(s,6.37,6.79),.278,.118,plaster);
    beam(batch,p(s,-6.37,.37),p(s,6.37,.37),.194,.637,sill);
  }
  near.add(panel(0,1), close=>{
    for(let i=0;i<8;i++){
      const q=-5.89+i*1.541;
      for(let j=0;j<8;j++) {
        const a=q+.06*((j*63+i*11)%21), h=.792+((j*47+i*53)%274)*.0206;
        if(Math.abs(a)<1.1 || (Math.abs(a)>2.35 && Math.abs(a)<5.39)) continue;
        beam(close,p(-18.522,a,h),p(-18.522,a+.176,h),.021,.054,(i+j)%3===0?mortar:sill);
      }
    }
    for(let i=0;i<4;i++) {
      const h=.092+.078*i;
      beam(close,p(-18.577,-6.27,h),p(-18.577,6.27,h),.059,.012,mortar);
    }
  });
}

function lowerDoor(batch,near,collision,p) {
  const [a,b,c,d]=annex, centre=(c+d)/2, middle=(a+b)/2;
  collision.insert([ring(p,a,b,c,d)]);
  const box=(x1,x2,z1,z2,y1,y2,fill)=>beam(batch,p(x1,(z1+z2)/2,(y1+y2)/2),p(x2,(z1+z2)/2,(y1+y2)/2),z2-z1,y2-y1,fill);
  box(a,b,c,d,lower-.48,lower+2.48,sill);
  box(a-.04,b+.04,c-.04,d+.04,lower-.55,lower+.24,dark);
  box(a-.17,b+.17,c-.14,d+.14,lower+2.434,lower+2.593,zinc);
  box(a-.224,b+.224,c-.198,d+.198,lower+2.592,lower+2.694,iron);
  const door=(q,h,off=0)=>p(a-off,centre+q,lower+h);
  beam(batch,door(-.659,1.12,.07),door(.659,1.12,.07),.162,2.21,mortar);
  beam(batch,door(-.563,1.09,.171),door(.563,1.09,.171),.066,2.125,iron);
  beam(batch,door(-.485,1.077,.216),door(.485,1.077,.216),.046,2.022,dark);
  beam(batch,door(-.66,2.219,.09),door(.66,2.219,.09),.29,.166,plaster);
  for(let j=0;j<8;j++) {
    const q=-.427+j*.122;
    beam(batch,door(q,.096,.24),door(q,2.088,.24),.014,.011,iron);
  }
  pipe(batch,[door(-.376,.932,.25),door(-.376,1.14,.25)],.024,silver,6);
  const side=p(middle,d-.69,lower+2.61);
  shell(batch,side[0],side[2],side[1],side[1]+.916,.135,.117,zinc,9);
  shell(batch,side[0],side[2],side[1]+.9,side[1]+1.006,.222,.055,iron,9);
  near.add(door(0,0),close=>{
    for(let j=0;j<24;j++){
      const h=.292+j*.09;
      for(const k of [-1,1]) {
        beam(close,door(.651*k,h,.012),door((d-c)*k/2,h,.012),.021,.009,mortar);
        for(let t=0;t<3;t++) {
          const q=k*(.751+t*.31+(j%2)*.147);
          beam(close,door(q,h,.011),door(q,h+.089,.011),.016,.012,mortar);
        }
      }
      beam(close,p(a,c-.01,lower+h),p(b,c-.01,lower+h),.022,.009,mortar);
    }
  });

  const stair=(u,h,v)=>p(stairS-u,stairQ+v,h);
  const depth=landing+tread*7, half=.983;
  for(let i=0;i<8;i++) {
    const v=i===0?0:landing+(i-1)*tread, w=landing+i*tread, h=top-i*rise;
    box(stairS-half,stairS+half,stairQ+v,stairQ+w,lower-.47,h,i%2?mortar:sill);
    beam(batch,stair(-half,h+.001,w-.031),stair(half,h+.001,w-.031),.057,.009,plaster);
  }
  box(stairS-half,a,stairQ+depth,d-.42,lower-.54,lower,sill);
  collision.flight({point:stair},-half,half,landing,tread,top,rise,8);
  collision.flight({point:(u,h,v)=>p(stairS-u,stairQ+depth+v,h)},stairS-a,half,d-.42-stairQ-depth,.3,lower,0,1);
  for(const k of [-1,1]) {
    const u=1.071*k;
    const last=k>0 ? d-.42-stairQ : depth-.18;
    const sec=[[0,top+.058],[landing,top+.04],[depth-.2,lower+.16],[last,lower+.16]];
    for(let i=0;i<sec.length-1;i++) {
      const [l,h]=sec[i], [r,h2]=sec[i+1];
      if(r-l<=.05)continue;
      beam(batch,stair(u,h-.487,l),stair(u,h2-.487,r),.207,.997,mortar);
      beam(batch,stair(u,h,l),stair(u,h2,r),.239,.088,sill);
      beam(batch,stair(u,h+.819,l),stair(u,h2+.819,r),.054,.064,iron);
      beam(batch,stair(u,h+.353,l),stair(u,h2+.353,r),.042,.045,iron);
    }
    for(const [v,h] of sec.slice(0,k>0?4:3))
      beam(batch,stair(u,h-.011,v),stair(u,h+.86,v),.058,.057,iron);
    collision.insert([ring(p,stairS-u-.075,stairS-u+.075,stairQ,stairQ+last)]);
  }
  box(stairS-half-.17,a,d-.42,d-.18,lower-.397,lower+.298,mortar);
}

export function historicCourtyard(batch,near,at,collision) {
  const p=frame(bath.at,bath.angle,at(...bath.at));
  brickDoor(batch,near,p);
  lowerDoor(batch,near,collision,p);
  motorcycleRow(near,at,collision);
  // Paved forecourt at the two murals, flag halyard and the little aerial
  // visible outside the building in the archive photograph.
  beam(batch,p(-24.83,.47,-.102),p(-18.44,.47,-.102),12.16,.29,color('#948875'));
  for(const q of [-5.58,6.53])
    beam(batch,p(-24.84,q,.037),p(-18.46,q,.037),.156,.135,sill);
  const t=(s,q,h)=>p(-12.07+s,q,h);
  for(const k of [-1,1]) beam(batch,t(0,k*.412,8.935),t(0,0,10.373),.024,.024,iron);
  beam(batch,t(0,0,9.04),t(0,0,10.596),.052,.048,iron);
  for(let i=0;i<5;i++){
    const h=10.037+i*.121;
    beam(batch,t(-.687+i*.073,0,h),t(.687-i*.073,0,h),.018,.021,zinc);
  }
  const a=p(-17.7,9.9,9.18);
  const level=at(...xz(a))+9.25;
  shell(batch,a[0],a[2],level-.025,level+.145,.12,.087,gold,7);
  near.add(a,close=>{
    for(const k of [-1,1])
      beam(close,p(-17.646,9.9+k*.035,.843),p(-17.616,9.9+k*.025,level-p(0,0,0)[1]),.013,.013,mortar);
    for(let j=0;j<8;j++){
      const s=-23.7+j*.666;
      beam(close,p(s,-5.58,.052),p(s,6.517,.052),.014,.016,mortar);
    }
  });
}

export function pitGate(batch,near,at,collision) {
  const [a,b]=layout.gate;
  const p=frame([(a[0]+b[0])/2,(a[1]+b[1])/2],180,Math.max(at(...a),at(...b)));
  const label='ШАХТА СКАЛЬНАЯ';
  for(const k of [-1,1]){
    const s=k*4.492;
    beam(batch,p(s,0,2.271),p(s,0,5.89),.216,.212,green);
    beam(batch,p(s,0,4.065),p(k*3.51,0,4.762),.11,.111,green);
    beam(batch,p(k*3.59,0,4.747),p(s,0,5.732),.068,.075,green);
    beam(batch,p(k*3.54,0,5.703),p(s,0,4.748),.068,.075,green);
    for(const h of [2.396,3.858,5.883])
      beam(batch,p(s-.162,0,h),p(s+.162,0,h),.321,.113,zinc);
    collision.insert([ring(p,s-.115,s+.115,-4.411,.127)]);
    collision.insert([ring(p,k*5.4-.713,k*5.4+.713,.281,1.694)]);
    const light=(q,h)=>p(k*2.315,q,h);
    pipe(batch,[light(0,5.719),light(0,6.102),light(.693,6.077),light(.741,5.929)],.029,green,6);
    const [x,y,z]=light(.741,5.793);
    shell(batch,x,z,y,y+.172,.243,.06,green,10);
    shell(batch,x,z,y-.051,y,.103,.228,lamp,10);
  }
  for(const h of [4.747,5.687])
    beam(batch,p(-4.55,0,h),p(4.55,0,h),.145,.134,green);
  beam(batch,p(-3.588,0,5.211),p(3.588,0,5.211),.212,1.014,green);
  for(const k of [-1,1]) {
    wallText(batch,(s,h)=>p(s*k,k*.122,4.954+h),label,.074,lamp);
    for(const h of [4.792,5.63]) beam(batch,p(-3.464,k*.113,h),p(3.464,k*.113,h),.023,.028,gold);
    for(const side of [-1,1])
      beam(batch,p(side*3.443,k*.114,4.792),p(side*3.443,k*.114,5.63),.025,.027,gold);
  }
  const hut=layout.buildings.gatehouse;
  const h=frame(hut.at,hut.angle,at(...hut.at));
  const x=(.5-hut.gates[0].at)*hut.length,q=hut.width/2;
  const face=(s,y,d=0)=>h(s+x,q+d,y);
  beam(batch,face(-.59,1.134,.093),face(.59,1.134,.093),.107,2.193,green);
  beam(batch,face(-.42,1.568,.162),face(.42,1.568,.162),.078,.972,glass);
  for(const y of [1.037,1.586,2.072])
    beam(batch,face(-.46,y,.209),face(.46,y,.209),.05,.044,plaster);
  for(const s of [-.447,0,.447]) beam(batch,face(s,1.026,.209),face(s,2.076,.209),.044,.042,plaster);
  beam(batch,face(-.893,.018,.541),face(.893,.018,.541),1.276,.185,sill);
  beam(batch,face(-.951,2.73,.064),face(.951,2.73,.064),.102,.417,green);
  wallText(batch,(s,y)=>face(s,2.629+y,.131),'ПРОХОДНАЯ',.029,plaster);
  beam(batch,face(-.932,2.331,.489),face(.932,2.331,.489),1.218,.08,zinc);
  for(const k of [-1,1]){
    beam(batch,face(k*.832,1.864,.033),face(k*.832,2.287,.861),.037,.045,green);
    beam(batch,face(k*.871,2.229,.953),face(k*.871,2.392,.953),.063,.055,iron);
  }
  near.add(face(0,1),close=>{
    for(const s of [-1.739,0,1.739]){
      const edge=(u,y,d)=>h(-hut.length/2-d,s+u,y);
      beam(close,edge(-.693,.931,.064),edge(.693,.931,.064),.205,.102,sill);
    }
    pipe(close,[face(.384,.775,.184),face(.384,1.015,.188)],.026,silver,6);
    const board=(s,y,d=0)=>h(3.35+s,q+.134+d,1.324+y);
    beam(close,board(-.391,0),board(.391,0),.124,.68,brick);
    for(const y of [-.135,-.036,.066,.159])
      beam(close,board(-.297,y,.07),board(.271,y,.07),.021,.021,plaster);
  });
}
