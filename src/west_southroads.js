// The landing by Братская and the opposite service yard. Ferry outline and
// berths from the overhead survey, launch and deck fittings from the 2025
// approach photograph by Viktor Karasev, https://lori.ru/51616376 .
import {Color} from 'three';
import {beam,shell,disc} from './plant.js';
import {block,plane,wallFrame,windowAt} from './architecture.js';
import {lettering} from './old_materials.js';
import {parkedCar} from './newtown_parking_cars.js';
import {detail as timberStacks} from './west_villages1.js';

const tint=s=>new Color(s);
const iron=tint('#4a4743'),rubber=tint('#292d31'),oxide=tint('#884634'),
  darkRust=tint('#603a32'),red=tint('#b73d2b'),gunwale=tint('#763929'),
  white=tint('#eee9d9'),enamel=tint('#216fa4'),navy=tint('#234864'),
  blue=tint('#358fbc'),sun=tint('#e5bd41'),orange=tint('#df572f'),
  glass=tint('#354855'),seal=tint('#30363a'),hinge=tint('#6e7170'),
  zinc=tint('#aaa89e'),timber=tint('#8b6041'),planks=tint('#bca57f'),
  planking=['#a28a69','#a79170','#ad997b','#af9471','#b09e82'].map(tint);
const mix=(a,b,t)=>a+(b-a)*t;
const xz=p=>[p[0],p[2]];
const clamp=t=>Math.max(0,Math.min(t,1));

// s runs from the vehicle ramp to the back of the pontoon. q is positive
// towards the attached launch. Elevations here are relative to the deck.
function station(origin,heading,y){
  const a=heading*Math.PI/180, u=Math.sin(a), v=-Math.cos(a);
  const at=(s,q,h=0)=>[origin[0]+u*s-v*q,y+h,origin[1]+v*s+u*q];
  const xy=(s,q)=>xz(at(s,q));
  const along=wallFrame(origin,xy(1,0),y);
  const face=(s,q1,q2,h=0)=>wallFrame(xy(s,q1),xy(s,q2),y+h);
  const slab=(b,s1,s2,q1,q2,h1,h2,color)=>block(b,along,s1,s2,h1,h2,-q2,-q1,color);
  const bar=(b,p,r,w,h,col)=>beam(b,at(...p),at(...r),w,h,col);
  const ring=(s1,s2,q1,q2)=>[xy(s1,q1),xy(s2,q1),xy(s2,q2),xy(s1,q2)];
  const solid=(c,...bounds)=>c.collision.insert([ring(...bounds)]);
  return {at,xy,along,face,slab,bar,ring,solid,y,u,v,origin};
}

// Each straight part is shared by the walk controller and the seven-float
// bridge records in the desktop export. Its end caps stop at the hinge.
function walkway(context,f,s0,s1,width,h0,h1){
  const a=f.xy(s0,0),b=f.xy(s1,0);
  const along=(x,z)=>(x-a[0])*f.u+(z-a[1])*f.v;
  const across=(x,z)=>(z-a[1])*f.u-(x-a[0])*f.v;
  context.bridges.push({a,b,width,lift:0,
    contains(x,z){
      const s=along(x,z);
      return s>=-.055&&s<=s1-s0+.055&&Math.abs(across(x,z))<=width*.5;
    },
    heightAt(x,z){return f.y+mix(h0,h1,clamp(along(x,z)/(s1-s0)))}
  });
}

function tyre(c,f,s,q,h,r,side=1,life=false,end=false){
  const thickness=r*(life?.24:.47);
  function pos(j,m,d){
    const a=j*Math.PI/8,x=m*r*Math.cos(a),y=h+m*r*Math.sin(a);
    return end?f.at(s+side*d,q+x,y):f.at(s+x,q+side*d,y);
  }
  const b=c.detail;
  for(let i=0;i<16;i++){
    const col=life?(i%4===0?white:orange):rubber;
    const rim=life?.61:.48;
    b.quad(pos(i,1,0),pos(i+1,1,0),pos(i+1,1,thickness),pos(i,1,thickness),col);
    b.quad(pos(i,1,thickness),pos(i+1,1,thickness),pos(i+1,rim,thickness),pos(i,rim,thickness),col);
    b.quad(pos(i,rim,0),pos(i+1,rim,0),pos(i+1,rim,thickness),pos(i,rim,thickness),col);
  }
}

// Stations define the flared bow and the narrower immersed part of a hull.
function hull(c,f,q,rows,bottom,deck,paint,edge){
  const {at,bar}=f;
  for(let i=1;i<rows.length;i++){
    const [a,w,ha]=rows[i-1],[b,r,hb]=rows[i];
    c.b.quad(at(a,q-w,ha),at(a,q+w,ha),at(b,q+r,hb),at(b,q-r,hb),deck);
    for(const d of [-1,1]){
      const p=(s,t,y)=>at(s,q+t*d,y);
      c.b.quad(p(a,w,ha),p(b,r,hb),p(b,r*.83,bottom),p(a,w*.83,bottom),paint);
      bar(c.detail,[a,q+w*d,ha],[b,q+r*d,hb],.116,.12,edge);
    }
  }
  for(const [s,w,h] of [rows[0],rows.at(-1)])
    c.b.quad(at(s,q-w,h),at(s,q+w,h),at(s,q+w*.83,bottom),at(s,q-w*.83,bottom),paint);
}

function apron(c,f,context,ramp,r){
  const {at,xy,bar,face}=f;
  const start=c.at(...xy(-ramp,0))+.109-f.y;
  const height=s=>start*(-s/ramp);
  const end=2.045;
  walkway(context,f,-ramp,0,end*2,start,0);
  const p=(s,q,lift=0)=>at(s,q,height(s)+lift);
  c.b.quad(p(-ramp,-end),p(-ramp,end),p(0,end),p(0,-end),hinge);
  for(let i=0;i<25;i++){
    const x=-ramp*i/25;
    beam(c.detail,p(x,-end,.017),p(x,end,.017),.045,.034,i%4?zinc:iron);
  }
  for(const d of [-1,1]){
    const q=d*end;
    beam(c.b,p(-ramp,q,-.033),p(0,q,-.033),.128,.19,oxide);
    beam(c.b,p(-ramp,d*.94,.009),p(0,d*.94,.009),.64,.017,zinc);
    f.solid(c,-ramp,.15,q-.085,q+.085);
    f.solid(c,-.1,.14,Math.min(q,d*r),Math.max(q,d*r));
    bar(c.b,[0,q,-.12],[0,q,2.25],.139,.155,oxide);
    bar(c.b,[0,q,2.12],[1.42,q,.07],.092,.126,darkRust);
    bar(c.detail,[.4,q,1.52],[-ramp+.94,q,height(-ramp+.94)+.16],.027,.029,iron);
    bar(c.detail,[.14,q,2.15],[-ramp+1.22,q,height(-ramp+1.22)+.18],.025,.03,gunwale);
    for(let i=0;i<4;i++){
      const x=-.13+i*.099;
      bar(c.detail,[x,q-.092,.66],[x,q+.092,.66],.092,.28,hinge);
    }
    bar(c.b,[.06,q,.087],[.06,d*r,.087],.16,.16,oxide);
    bar(c.b,[.06,q,1.15],[.06,d*r,1.15],.063,.063,blue);
    const wall=face(-.012,d*3.05+.69,d*3.05-.69);
    block(c.detail,wall,0,1.38,.31,.997,-.04,.038,sun);
    lettering(c.letters,wall,'ВНИМАНИЕ',.69,.824,.047,1.21,.178,'#342d25');
    for(let j=0;j<3;j++)
      plane(c.fine,wall,.137+.043*j,1.23-.043*j,.462+j*.092,.491+j*.092,.049,iron);
    for(const x of [-.12,.29])bar(c.b,[x,d*2.51,-.03],[x,d*2.51,.42],.19,.18,darkRust);
    bar(c.detail,[-.27,d*2.51,.42],[.47,d*2.51,.42],.249,.065,hinge);
  }
}

function pontoon(c,f,context,survey){
  const {length:L,width,ramp}=survey;
  const {at,xy,slab,bar,face,solid}=f,r=width/2;
  hull(c,f,0,[[0,r-.22,-.09],[.57,r,-.09],[L-.85,r,-.09],[L,r-.21,-.09]],
    -1.44,iron,darkRust,gunwale);
  slab(c.b,0,L,-r+.115,r-.115,-.091,-.023,planks);
  for(let i=0;i<26;i++){
    const a=-r+.18+i*(width-.36)/26,b=-r+.18+(i+1)*(width-.36)/26;
    c.b.quad(at(0,a),at(0,b-.019),at(L,b-.019),at(L,a),planking[(7*i+3)%5]);
  }
  for(const q of [-2.96,-.97,.97,2.96]){
    const col=q<0?planking[0]:planking[1];
    c.detail.quad(at(.96,q-.134,.012),at(1.91,q+.166,.012),
      at(24.08,q+.139,.012),at(24.59,q-.169,.012),col);
  }
  for(let i=0;i<8;i++)
    bar(c.detail,[.11+3.56*i,-r+.12,.007],[.11+3.56*i,r-.12,.007],.046,.02,hinge);
  walkway(context,f,0,L,width,0,0);
  apron(c,f,context,ramp,r);
  for(const d of [-1,1]){
    const q=d*(r-.125);
    solid(c,0,L,q-.098,q+.098);
    slab(c.b,.08,L-.07,q-.085,q+.085,.002,.174,enamel);
    for(let j=0;j<=18;j++){
      const s=.12+(L-.27)*j/18;
      bar(c.detail,[s,q,.12],[s,q,1.153],.054,.057,j%3?blue:enamel);
      if(j%3===0)bar(c.detail,[s+.028,q,.513],[s+.028,q,.609],.067,.071,white);
    }
    for(const [h,col] of [[.55,enamel],[1.083,blue],[1.15,white]])
      bar(c.b,[.03,q,h],[L-.05,q,h],.062,.065,col);
    for(let j=0;j<8;j++){
      const s=2.6+3.26*j;
      if(d===1&&j>1&&j<7)continue;
      tyre(c,f,s,d*(r-.013),-.38,.315,d);
      bar(c.fine,[s,d*(r-.015),-.2],[s-.093,q,.19],.029,.035,iron);
    }
    for(const s of [3.8,19.37]){
      tyre(c,f,s,q-.08*d,.731,.346,-d,true);
      bar(c.fine,[s-.205,q,.52],[s+.205,q,.963],.025,.028,white);
    }
  }
  solid(c,L-.28,L,-r,r);
  const aft=L-2.63;
  slab(c.b,aft,L-.23,-3.61,3.62,.19,2.47,enamel);
  slab(c.b,aft-.21,L-.063,-3.75,3.75,2.44,2.607,navy);
  solid(c,aft-.017,L-.23,-3.61,3.62);
  for(let i=0;i<6;i++){
    const q=-3.23+1.31*i;
    bar(c.b,[aft+.18,q,-.026],[aft+.18,q,.38],.11,.11,hinge);
    bar(c.detail,[aft-.013,q,.28],[aft-.013,q,2.433],.043,.049,navy);
  }
  const back=face(aft,3.6,-3.6);
  block(c.detail,back,2.58,4.68,.83,2.18,.023,.196,red);
  for(const [s,t] of [[2.63,3.57],[3.62,4.61]]){
    plane(c.detail,back,s,t,.91,2.11,.202,darkRust);
    for(const [a,b] of [[s,t],[t,s]])beam(c.fine,back.point(a,1,.224),back.point(b,2.04,.224),.053,.05,red);
  }
  plane(c.detail,back,5.12,6.98,1.041,2.201,.047,zinc);
  for(let j=0;j<7;j++)plane(c.fine,back,5.27,6.7-(j%3)*.11,1.19+.105*j,1.22+.105*j,.058,hinge);
  const [x,z]=xy(21.23,2.023);
  parkedCar({b:c.b,detail:draw=>draw(c.fine),collision:c.collision},
    [x,z,survey.heading+180,'crossover','#39454d'],()=>f.y+.021);
}

function launch(c,f){
  const q=6.36,r=1.847;
  const {slab,bar,at,xy,face}=f;
  hull(c,f,q,[[8.24,.091,.593],[8.73,.83,.501],[10.2,1.5,.339],[12.1,r,.263],
    [21.6,r,.246],[23.36,1.66,.243],[24.34,1.31,.271]],-1.38,oxide,rubber,iron);
  for(const d of [-1,1]){
    const edge=q+d*r;
    bar(c.b,[11.84,edge,-.324],[21.67,edge,-.323],.105,.16,oxide);
    bar(c.b,[12.12,edge,.113],[21.49,edge,.115],.086,.112,white);
    for(const [s,y] of [[10.54,.293],[11.91,.11],[15.9,-.024],[19.5,-.029],[22.86,.21]]){
      const t=q+d*(s<11?1.623:s>22?1.71:r);
      tyre(c,f,s,t,y,.359,d);
      bar(c.fine,[s-.07,t,.285],[s+.12,t,.876],.031,.03,iron);
    }
    const path=[[8.38,q+.09*d,1],[10.31,q+d*1.51,.961],[12.01,edge,.878],
      [15.9,edge,.861],[20.46,edge,.859],[23.22,q+d*1.64,.881],[24.2,q+d*1.27,.847]];
    path.forEach(([s,t,h],j)=>{
      if(j)bar(c.detail,path[j-1],path[j],.043,.048,white);
      bar(c.detail,[s,t,.286],[s,t,h],.039,.039,white);
    });
  }
  // Front glazing, narrow painted mullions, gasket and windshield wipers.
  slab(c.b,12.04,16.95,q-1.46,q+1.46,.22,2.483,white);
  slab(c.b,11.82,17.13,q-1.572,q+1.572,2.451,2.55,hinge);
  slab(c.detail,11.96,17.12,q-1.537,q+1.537,2.539,2.613,white);
  const front=face(12.039,q+1.45,q-1.45);
  for(let i=0;i<3;i++){
    const l=.119+i*.929;
    plane(c.detail,front,l,l+.81,1.356,2.315,.019,darkRust);
    plane(c.detail,front,l+.052,l+.749,1.409,2.248,.034,seal);
    plane(c.glass,front,l+.082,l+.722,1.435,2.225,.056,glass);
    beam(c.fine,front.point(l+.08,1.4,.075),front.point(l+.449,1.918,.075),.026,.027,iron);
  }
  for(const d of [-1,1]){
    for(const [j,k] of [[12.23,13.04],[13.17,14.08],[14.41,15.08],[15.61,16.48]]){
      slab(c.detail,j,k,q+1.48*d-.018,q+1.48*d+.018,1.342,2.296,seal);
      slab(c.glass,j+.05,k-.05,q+1.51*d-.012,q+1.51*d+.012,1.406,2.231,glass);
    }
    bar(c.detail,[9.54,q+d*.88,.49],[10.91,q+d*1.38,.265],.078,.084,hinge);
    bar(c.detail,[11.91,q+d*1.48,2.62],[12.74,q+d*1.48,2.62],.121,.127,d<0?red:tint('#4e966a'));
  }
  slab(c.b,17.18,22.42,q-1.14,q+1.14,.222,.944,white);
  slab(c.detail,17.13,22.47,q-1.18,q+1.18,.938,1.03,zinc);
  for(let j=0;j<11;j++){
    const s=18.74+.226*j;
    slab(c.fine,s,s+.102,q-.659,q+.645,1.036,1.057,hinge);
  }
  for(const [s,t,lo,hi,w,col] of [[14.2,q,2.56,5.66,.065,white],[13.92,q-.86,2.58,4.34,.046,iron],
    [15.29,q+1.27,2.55,5.48,.035,hinge],[16.07,q+.24,2.53,4.3,.143,seal],[18.7,q-1,.976,3.367,.155,navy]]){
    bar(c.b,[s,t,lo],[s,t,hi],w,w,col);
  }
  bar(c.detail,[14.2,q-.77,3.786],[14.2,q+.77,3.786],.068,.062,white);
  bar(c.fine,[13.19,q-1.36,2.588],[14.2,q,5.15],.017,.017,iron);
  bar(c.fine,[14.2,q,5.15],[16.51,q+1.18,2.588],.017,.017,iron);
  const [x,z]=xy(12.74,q-.68);
  shell(c.detail,x,z,f.y+2.594,f.y+2.81,.08,.08,white,10);
  shell(c.detail,x,z,f.y+2.81,f.y+3.138,.267,.22,blue,12);
  disc(c.detail,x,z,f.y+3.139,.224,enamel,12);
  for(const [s,t] of [[10.01,8.67],[16.95,17.67],[22.43,23.99]]){
    bar(c.detail,[s,3.97,.212],[t,q-1.56,.436],.137,.139,iron);
    bar(c.fine,[s,3.97,.375],[t-.228,q-1.43,.588],.049,.049,planks);
  }
  tyre(c,f,8.3,q,.206,.385,-1,false,true);
}

const concrete=tint('#a8a093'),mortar=tint('#d2ad89'),maroon=tint('#6b322b'),
  roofBrown=tint('#614339'),rusted=tint('#844c39'),coal=tint('#373a39');

// The narrow gables at the ferry hut and the station face along the road.
function roof(c,f,l,d,eaves,rise,cover,gable){
  const {at,bar}=f,a=l+.23,b=d+.27,h=eaves+rise;
  for(const sign of [-1,1]){
    c.b.face(at(sign*l,-d,eaves),at(sign*l,d,eaves),at(sign*l,0,h),gable);
    const edge=sign*b;
    c.slate.quad(at(-a,edge,eaves-.09),at(a,edge,eaves-.09),at(a,0,h),at(-a,0,h),
      cover,[[0,0],[a/2.16,0],[a/2.16,b/4.32],[0,b/4.32]]);
    bar(c.detail,[-a,edge,eaves-.11],[a,edge,eaves-.11],.096,.123,cover);
    for(const end of [-a,a])
      bar(c.detail,[end,edge,eaves-.113],[end,0,h],.093,.124,cover);
    for(let j=1;j*1.006<a*2;j++){
      const x=j*1.006-a;
      bar(c.fine,[x,edge,eaves-.061],[x,0,h+.019],.036,.034,cover);
    }
  }
  bar(c.b,[-a-.035,0,h],[a+.035,0,h],.154,.113,cover);
}

function gateHouse(c,b){
  const [a,d,,e]=b.p,l=Math.hypot(a[0]-d[0],a[1]-d[1])*.5,r=Math.hypot(a[0]-e[0],a[1]-e[1])*.5;
  const base=Math.max(...b.p.map(p=>c.at(...p)))+.106;
  const s=b.p.reduce((m,[x,z])=>[m[0]+x/4,m[1]+z/4],[0,0]);
  const f=station(s,Math.atan2(d[0]-a[0],a[1]-d[1])*180/Math.PI,base);
  const {slab,bar,xy,face}=f;
  const front=wallFrame(xy(l,r),xy(-l,r),base);
  slab(c.b,-l-.058,l+.058,-r-.049,r+.049,-1.4,.204,concrete);
  slab(c.boards,-l,l,-r,r,.188,b.height,tint(b.wall));
  roof(c,f,l,r,b.height,.847,roofBrown,timber);
  for(const side of [-1,1]){
    const q=side*r;
    for(const u of [-l+.062,l-.062])bar(c.detail,[u,q,.166],[u,q,b.height],.133,.116,darkRust);
    for(const z of [.288,2.512])bar(c.detail,[-l,q,z],[l,q,z],.071,.097,darkRust);
  }
  windowAt(c.detail,front,1.585,1.035,1.694,.951,.016,planks,glass,{panes:3,sashes:2});
  windowAt(c.detail,face(l,-r,r),r,1.024,1.357,.995,.014,zinc,glass,{panes:2,sashes:1});
  block(c.detail,front,.493,2.674,.906,.976,.093,.37,timber);
  for(const u of [.696,2.477])
    beam(c.fine,front.point(u,.55,.063),front.point(u,.916,.332),.054,.064,hinge);
  block(c.detail,front,.61,2.56,2.091,2.438,.015,.105,navy);
  lettering(c.letters,front,'ПАРОМ',1.585,2.265,.115,1.67,.267,'#f6edd8');
  block(c.detail,front,3.29,4.384,.174,2.304,.003,.101,darkRust);
  plane(c.boards,front,3.361,4.314,.216,2.219,.113,tint('#63544c'));
  windowAt(c.detail,front,3.84,1.339,.599,.598,.118,zinc,glass,{panes:1});
  block(c.fine,front,4.149,4.221,.973,1.187,.125,.193,iron);
  block(c.b,front,3.083,4.59,-.349,.162,.05,.784,concrete);
  block(c.b,front,3.046,4.651,2.267,2.363,.04,.867,roofBrown);
  for(const x of [3.176,4.528])
    beam(c.detail,front.point(x,1.831,.036),front.point(x,2.312,.798),.067,.067,iron);
  tyre(c,f,-2.21,r+.06,1.527,.352,1,true);
  const box=face(-l,r,-r);
  block(c.detail,box,.73,2.44,.864,2.089,.017,.10,navy);
  plane(c.detail,box,.8,2.371,.935,1.79,.107,white);
  lettering(c.letters,box,'ПАРОМ',1.59,1.936,.119,1.36,.182,'#f6edd8');
  for(let i=0;i<7;i++)plane(c.fine,box,.919,2.25-i%3*.112,1.017+i*.103,1.047+i*.103,.115,hinge);
}

function bollard(c,x,z,high=.69){
  const y=c.at(x,z);
  shell(c.b,x,z,y-.31,y+.162,.433,.375,concrete,10);
  shell(c.b,x,z,y+.13,y+high,.195,.16,iron,12);
  shell(c.detail,x,z,y+high-.097,y+high+.029,.249,.233,rusted,12);
  disc(c.detail,x,z,y+high+.031,.233,darkRust,12);
  station([x,z],0,y).solid(c,-.215,.215,-.215,.215);
  return [x,y+high-.127,z];
}

function landings(cell,plan,f){
  const gate=plan.buildings.find(v=>v.id==='landingGate');
  gateHouse(cell(...gate.p[0]),gate);
  for(const row of plan.cars){
    const c=cell(row[0],row[1]);
    parkedCar({b:c.b,detail:draw=>draw(c.fine),collision:c.collision},row,(x,z)=>c.at(x,z)+.071);
  }
  const c=cell(...f.origin);
  for(const side of [-1,1]){
    const p=f.xy(-8.71,3.82*side);
    const end=bollard(c,...p);
    const from=f.at(-.059,side*2.51,.322);
    const mid=from.map((v,j)=>mix(v,end[j],.55)-(j===1?.094:0));
    beam(c.detail,from,mid,.037,.034,planks);
    beam(c.detail,mid,end,.037,.034,planks);
  }
  const far=cell(-39884,11240);
  for(const p of [[-39887.24,11244.31],[-39876.94,11248.04],[-39890.46,11233.87]])
    bollard(far,...p);
}

// The two long hulls above the right landing. One is moored against the
// shore and the other rests on sleepers next to the access road.
function workboat(c,[x,z,angle,length,width],water,dry){
  const level=dry?c.at(x,z)+2.21:water+1.082;
  const f=station([x,z],angle,level),l=length/2,d=width/2;
  const {slab,at,xy,bar}=f;
  const ends=[[-l,d*.52,.18],[-l+1.655,d*.836,.084],[-l+4.02,d,0],
    [l-4.6,d,0],[l-1.734,d*.901,.061],[l,d*.506,.172]];
  const below=dry?-1.773:-2.027;
  const paint=dry?tint('#87624a'):tint('#693c33');
  const deck=dry?tint('#ab9477'):tint('#764536');
  const rim=dry?tint('#918371'):darkRust;
  hull(c,f,0,ends,below,paint,deck,rim);
  f.solid(c,-l+1.39,l-1.47,-d,d);
  if(dry){
    for(let j=0;j<7;j++){
      const s=-l+3.69+j*(length-7.38)/6;
      slab(c.b,s-.226,s+.226,-d-.377,d+.377,below-1.62,below-.167,darkRust);
      slab(c.detail,s-.31,s+.31,-d+.058,d-.058,below-.2,below+.068,timber);
    }
  }else{
    for(const [s,a,b] of [[-9.83,-39891.72,11031.42],[10.364,-39888.41,11060.37]]){
      const start=at(s,-d*.886,.427),end=bollard(c,a,b,.674);
      const mid=start.map((v,j)=>mix(v,end[j],.5)-(j===1?.321:0));
      beam(c.detail,start,mid,.077,.072,timber);
      beam(c.detail,mid,end,.077,.072,timber);
    }
  }
  const span=l-4.49,r=d-1.017,rise=dry?.732:1.175;
  slab(c.b,-span,span,-r,r,-.015,.032,coal);
  for(const sign of [-1,1]){
    const edge=sign*r;
    slab(c.b,-span,span,edge-.064,edge+.064,.015,rise,paint);
    bar(c.b,[-span,edge,rise],[span,edge,rise],.185,.088,rim);
    const end=span*sign;
    slab(c.b,end-.091,end+.091,-r,r,0,rise,rim);
    for(let j=0;j<13;j++){
      const s=-span+.28+j*(span*2-.56)/12;
      bar(c.detail,[s,edge+.055*sign,rise-.038],[s,edge+.31*sign,.051],.114,.091,darkRust);
      if(dry||j%3===1){
        const q=sign*(d+.031);
        bar(c.detail,[s,q,.016],[s,q-.126*sign,-.31],.089,.086,oxide);
      }
    }
    for(const s of [-l+3.76,l-3.642]){
      const q=d*.84*sign;
      for(const h of [-.202,.202])bar(c.detail,[s+h,q,-.014],[s+h,q,.48],.14,.13,iron);
      bar(c.detail,[s-.491,q,.464],[s+.491,q,.464],.185,.083,hinge);
    }
    if(!dry)for(const s of [-7.698,-2.514,2.595,7.68])tyre(c,f,s,sign*d,-.421,.446,sign);
  }
  const arcs=dry?8:3;
  for(let i=0;i<arcs;i++){
    const s=-span+.764+(2*span-1.6)*i/(arcs-1);
    bar(c.detail,[s,-r,rise],[s,r,rise],.117,.105,dry?rusted:iron);
  }
  if(!dry){
    slab(c.b,-l+1.213,-l+3.79,-1.54,1.471,.073,1.543,hinge);
    slab(c.b,-l+1.114,-l+3.911,-1.717,1.66,1.536,1.64,zinc);
    for(const side of [-1,1]){
      const edge=side<0?-1.561:1.494;
      slab(c.glass,-l+1.606,-l+3.466,edge-.023,edge+.023,.643,1.35,glass);
      bar(c.detail,[-l+2.478,edge,.618],[-l+2.478,edge,1.426],.082,.083,white);
    }
    const [a,b]=xy(l-2.047,0);
    shell(c.detail,a,b,level+.117,level+.693,.621,.556,iron,12);
    disc(c.detail,a,b,level+.695,.555,oxide,12);
  }
}

function riverCover(c,[x,z,angle,length,width],water){
  const f=station([x,z],angle,water+.482),l=length/2,d=width/2;
  const {slab,bar,at,xy,solid}=f;
  hull(c,f,0,[[-l,d*.837,.022],[-l+.611,d,0],[l-.326,d,0],[l,d*.944,0]],
    -.97,oxide,planks,timber);
  solid(c,-l,l,-d,d);
  for(const side of [-1,1]){
    const q=side*(d-.188);
    slab(c.b,-l+.44,l-.326,q-.04,q+.04,.041,.754,zinc);
    for(let j=0;j<4;j++){
      const s=-l+.57+j*(length-1.036)/3;
      bar(c.b,[s,q,.048],[s,q,2.086],.084,.084,white);
    }
    c.b.quad(at(-l+.216,side*d,2.048),at(l,side*d,2.048),at(l,0,2.373),at(-l+.216,0,2.373),white);
    bar(c.detail,[-l+.217,side*d,2.034],[l,side*d,2.034],.155,.118,zinc);
    tyre(c,f,-1.507,side*d,-.215,.286,side);
    const [a,b]=side<0?[-39866.5,11194]:xy(l+4.1,side*(d+.67));
    const end=bollard(c,a,b,.501);
    beam(c.detail,at(l-.38,q,.361),end,.035,.035,timber);
  }
  slab(c.detail,-2.31,1.13,-.957,.957,.046,.568,navy);
  slab(c.detail,-2.415,1.224,-1.023,1.015,.555,.64,blue);
}

// Stacks of pale precast slabs beside the north slipway. Their two-metre
// spacing and staggered ends follow the bright rows in the service yard.
function yardSlabs(c,[x,z,angle,count,layers]){
  const f=station([x,z],angle,c.at(x,z)),{xy,slab}=f;
  const shades=[tint('#b4aa94'),tint('#cac1ad'),tint('#9c9684'),tint('#b9b19e')];
  for(let i=0;i<count;i++){
    const s=2*i-count+1;
    const bottom=Math.max(c.at(...xy(s,-1.377)),c.at(...xy(s,1.377)))-f.y+.096;
    const n=layers-(i%5===2?1:0);
    for(const side of [-1,1]){
      const d=side*2.094;
      slab(c.b,s-.749,s+.749,d-.108,d+.108,bottom-.974,bottom+.053,timber);
    }
    for(let j=0;j<n;j++){
      const y=bottom+.253*j,t=.051*((i*9+j)%4)-.071;
      slab(c.b,s-.952,s+.952,t-2.67,t+2.67,y+.043,y+.264,shades[(i+3*j)%4]);
      if(j)for(const side of [-1,1]){
        const d=side*2.06;
        slab(c.detail,s-.734,s+.734,d-.124,d+.124,y+.001,y+.061,timber);
      }
    }
  }
  f.solid(c,-count,count,-2.741,2.741);
}

function brickShelter(c,[x,z,angle]){
  // The little building immediately east of the water tower at Комарихинская.
  const f=station([x,z],angle,c.at(x,z)+.169);
  const {slab,solid,bar}=f,l=2.074,d=1.264;
  slab(c.b,-l-.153,l+.153,-d-.31,d+.136,-.67,.015,concrete);
  for(const [a,b,m,n] of [[-l,l,d-.204,d],[-l,-l+.183,-d,d-.203],[l-.183,l,-d,d-.203]]){
    slab(c.b,a,b,m,n,.015,.329,maroon);
    slab(c.brick,a,b,m,n,.329,2.503,mortar);
    solid(c,a,b,m,n);
  }
  roof(c,f,l,d,2.503,.607,maroon,maroon);
  bar(c.b,[-l,-d,2.462],[l,-d,2.462],.237,.219,maroon);
  for(const s of [-1.21,1.21]){
    bar(c.detail,[s,.532,.03],[s,.532,.531],.062,.073,iron);
    bar(c.detail,[s,.969,.03],[s,.969,1.053],.066,.067,iron);
    bar(c.detail,[s,.47,.47],[s,1.006,.47],.066,.068,iron);
  }
  for(let j=0;j<3;j++){
    slab(c.detail,-1.633,1.633,.43+.173*j,.583+.173*j,.478,.539,timber);
    slab(c.detail,-1.633,1.633,.923,.984,.642+.143*j,.759+.143*j,timber);
  }
  solid(c,-1.636,1.636,.429,1.01);
}

// Шалыги and Байкалово have visible sawtooth markings at the edge of each bay.
function roadPaint(c,[x,z,angle,w,q]){
  const {xy}=station([x,z],angle,0);
  const point=(s,d)=>{
    const [a,b]=xy(s,d);
    return [a,c.at(a,b)+.163,b];
  };
  const mark=(s,t,d,r)=>{
    const n=Math.ceil(Math.hypot(s-t,d-r)/1.05);
    for(let i=0;i<n;i++){
      const a=point(mix(s,t,i/n),mix(d,r,i/n)),b=point(mix(s,t,(i+1)/n),mix(d,r,(i+1)/n));
      beam(c.detail,a,b,.118,.013,sun);
    }
  };
  for(let j=0;j<8;j++){
    const a=-6.43+1.625*j;
    mark(a,a+1.625,j%2?w+.194:q,j%2?q:w+.194);
  }
  for(const s of [-6.43,6.57])mark(s,s,w+.158,q);
}

// The paved fan where the field road joins the Комарихинский road. Its
// broken give-way line follows the bend across the two exit directions.
function priorityPaint(c,{teeth,divider,chevron}){
  const point=([x,z])=>[x,c.at(x,z)+.151,z];
  const grow=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=1;i<teeth.length;i++){
    const a=teeth[i-1],b=teeth[i],d=length(a,b),n=Math.round(d/.75);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,[x,z]=grow(a,b,t);
      const tip=[x+(b[1]-a[1])*.73/d,z-(b[0]-a[0])*.73/d];
      c.detail.face(point(grow(a,b,t-.254/d)),point(grow(a,b,t+.254/d)),point(tip),white);
    }
  }
  const [a,b]=divider,n=Math.ceil(length(a,b)/1.033);
  for(let j=0;j<n;j++)
    beam(c.detail,point(grow(a,b,j/n)),point(grow(a,b,(j+1)/n)),.149,.011,white);
  for(let j=0;j<3;j++)
    beam(c.detail,point(chevron[j]),point(chevron[(j+1)%3]),.268,.014,white);
}

// L-shaped workshop and the small craft just north of the ferry. The survey
// gives the outlines and positions. Door leaves, roof seams, cabin fittings
// and the handler's grapple are modelled from typical river-yard equipment.
function workshop(c,b){
  const [a,d,e]=b.p;
  const h=b.height,base=Math.max(...b.p.map(p=>c.at(...p)))+.094;
  const r=Math.hypot(a[0]-d[0],a[1]-d[1])*.5,l=Math.hypot(e[0]-d[0],e[1]-d[1])*.5;
  const angle=Math.atan2(e[0]-d[0],d[1]-e[1])*180/Math.PI;
  const f=station([mix(a[0],e[0],.5),mix(a[1],e[1],.5)],angle,base);
  const {at,xy,slab,bar}=f;
  const wall=tint(b.wall),cover=tint(b.roof),forest=tint('#506451');
  const wing=r+3.77,cut=l-7.51;
  for(const [s,q,t,y]of [[-l,-r,r,h],[cut,r,wing,h-.26]]){
    slab(c.b,s-.061,l+.061,q-.038,t+.036,-1.65,.204,concrete);
    slab(c.boards,s,l,q,t,.2,y,wall);
    for(const edge of [s,l])for(const u of [q,t])
      bar(c.detail,[edge,u,.21],[edge,u,y],.112,.117,timber);
  }
  roof(c,f,l,r,h,1.607,cover,planks);
  const ridge=(l+cut)*.5;
  c.b.face(at(l,wing,h-.26),at(cut,wing,h-.26),at(ridge,wing,h+.925),timber);
  for(const x of [l+.178,cut-.189]){
    c.slate.quad(at(x,wing+.221,h-.328),at(x,2.21,h-.328),at(ridge,2.21,h+.925),at(ridge,wing+.221,h+.925),
      cover,[[0,0],[1.23,0],[1.23,.92],[0,.92]]);
    bar(c.b,[x,wing+.238,h-.315],[ridge,wing+.238,h+.925],.124,.098,zinc);
    bar(c.b,[x,wing+.242,h-.293],[x,r-.181,h-.293],.122,.094,zinc);
  }
  bar(c.b,[ridge,2.22,h+.936],[ridge,wing+.28,h+.936],.166,.094,cover);
  const front=wallFrame(xy(-l,-r),xy(l,-r),base);
  for(const u of [1.351,3.664,11.453])
    windowAt(c.detail,front,u,1.003,1.268,1.27,.016,planks,glass,{panes:2,sashes:2});
  for(const [u,w,y]of [[5.32,1.109,2.24],[8.52,3.357,2.7]]){
    block(c.detail,front,u-w/2-.084,u+w/2+.084,.128,y+.09,.015,.061,darkRust);
    block(c.b,front,u-w/2,u+w/2,.164,y,.055,.082,forest);
    const halves=w>2?2:1;
    for(let i=0;i<halves;i++){
      const x=u-w/2+i*w/halves,m=x+w/halves;
      block(c.detail,front,x,x+.059,.177,y,.082,.123,hinge);
      block(c.fine,front,m-.17,m-.089,1.17,1.35,.085,.184,iron);
      beam(c.detail,front.point(x,.348,.11),front.point(m,2.099,.11),.069,.064,timber);
    }
    block(c.b,front,u-w/2-.156,u+w/2+.156,-.637,.158,.059,.537,concrete);
    block(c.b,front,u-w/2-.169,u+w/2+.169,y+.139,y+.204,.025,.754,zinc);
  }
  const panel=f.face(-l,r,-r);
  windowAt(c.detail,panel,r,1.084,1.582,1.229,.015,concrete,glass,{panes:3,sashes:2});
  slab(c.b,l-2.345,l-1.855,-1.213,-.824,h+.57,h+2.189,oxide);
  slab(c.detail,l-2.409,l-1.788,-1.286,-.761,h+2.132,h+2.223,zinc);
}

function mooring(c,start,end,slack=.186){
  const bend=start.map((v,j)=>mix(v,end[j],.51)-(j===1?slack:0));
  for(const p of [start,end])beam(c.detail,p,bend,.043,.039,timber);
}

function servicePontoon(c,context,[x,z,angle,L,width,ramp],water){
  const f=station([x,z],angle,water+.7),r=width*.5;
  const {at,xy,slab,bar,solid}=f;
  const deck=tint('#a18c74'),rim=tint('#8b4936');
  hull(c,f,0,[[0,r-.16,-.074],[.38,r,-.074],[L-.38,r,-.074],[L,r-.14,-.074]],-1.39,rim,darkRust,rim);
  slab(c.b,.16,L-.17,.15-r,r-.15,-.069,-.011,deck);
  for(let i=0;i<17;i++){
    const q=.165-r+i*(width-.33)/17;
    c.b.quad(at(.325,q),at(.325,q+.4),at(L-2.45,q+.4),at(L-2.45,q),planking[i%5]);
  }
  for(const s of [1.65,6.23,11.48,L-2.45])bar(c.detail,[s,.2-r,.009],[s,r-.2,.009],.076,.018,hinge);
  slab(c.b,L-2.443,L-.056,.06-r,r-.06,-.033,.014,rim);
  walkway(context,f,0,L,width,0,0);
  const q=1.919,start=c.at(...xy(-ramp,0))+.103-f.y;
  walkway(context,f,-ramp,0,q*2,start,0);
  c.b.quad(at(-ramp,-q,start),at(-ramp,q,start),at(0,q),at(0,-q),hinge);
  for(let j=0;j<14;j++){
    const a=j/14;
    bar(c.detail,[-ramp*a,-q,start*a+.022],[-ramp*a,q,start*a+.022],.065,.046,zinc);
  }
  for(const d of [-1,1]){
    const side=d*(r-.088),u=d*q;
    bar(c.b,[-ramp,u,start],[0,u,0],.139,.19,rim);
    bar(c.b,[-ramp,u,start+.918],[0,u,.918],.067,.065,zinc);
    for(const a of [0,.5,1])
      bar(c.b,[-ramp*a,u,start*a],[-ramp*a,u,start*a+.924],.072,.068,rim);
    solid(c,-ramp,.091,u-.087,u+.087);
    solid(c,-.062,.103,Math.min(side,u),Math.max(side,u));
    solid(c,0,L,side-.115,side+.115);
    bar(c.b,[0,u,.088],[0,side,.088],.156,.168,rim);
    slab(c.b,.054,L-.032,side-.074,side+.074,-.082,.17,rim);
    for(const s of [1.15,L-1.225]){
      const t=(r-.511)*d;
      for(const ds of [-.13,.13])bar(c.b,[s+ds,t,0],[s+ds,t,.406],.132,.137,iron);
      bar(c.b,[s-.351,t,.391],[s+.351,t,.391],.189,.082,iron);
      solid(c,s-.31,s+.31,t-.103,t+.103);
      if(s<2)mooring(c,at(s,t,.344),bollard(c,...xy(-3.914,t+.822*d),.548),.17);
    }
    for(const s of [3.045,9.56,15.946])tyre(c,f,s,d*r,-.256,.389,d);
  }
  solid(c,L-.136,L,-r,r);
  bar(c.b,[L-.129,.12-r,.079],[L-.129,r-.12,.079],.251,.171,rim);
}

function slipLaunch(c,[x,z,angle,L,B,kind],water){
  const tug=kind==='tug',ashore=kind==='slip';
  const w=B/2,l=L/2;
  const f=station([x,z],angle,water+(ashore?1.36:tug?.87:.746));
  const {bar,at,slab,face,solid,xy}=f;
  const edge=ashore?darkRust:navy,paint=tug?enamel:ashore?rusted:white;
  const bow=tug||ashore?red:blue,side=ashore?gunwale:navy;
  const stations=[[-l,.166,.451],[-l+1.319,w*.701,.248],[-l+3.575,w,.076],
    [l-2.573,w,0],[l,w*.868,.097]];
  hull(c,f,0,stations,-1.709,ashore?hinge:blue,side,edge);
  solid(c,-l+1.11,l,-w,w);
  for(let j=1;j<3;j++){
    const [s,t,h]=stations[j-1],[m,n,y]=stations[j];
    c.b.quad(at(s,-t,h+.015),at(s,t,h+.015),at(m,n,y+.015),at(m,-n,y+.015),bow);
  }
  const start=ashore?-2.68:-3.904,end=tug?-.25:ashore?1.03:-.827;
  const r=.665*w,top=tug?2.754:ashore?2.01:2.33;
  slab(c.b,start-.464,l-2.486,-r-.173,r+.173,.036,.687,paint);
  slab(c.b,start-.512,l-2.381,-r-.225,r+.225,.664,.763,white);
  slab(c.b,start,end,-r,r,.747,top,paint);
  slab(c.b,start-.196,end+.18,-r-.173,r+.173,top-.021,top+.132,tug?enamel:white);
  const front=face(start,r,-r);
  for(let j=0;j<3;j++)
    plane(c.glass,front,.106+j*(r*2-.121)/3,(j+1)*(r*2-.121)/3,top-.913,top-.181,.034,glass);
  for(const d of [-1,1]){
    const q=r*d,outer=(w-.115)*d;
    for(let j=0;j<3;j++){
      const s=start+.132+j*(end-start-.141)/3;
      slab(c.glass,s,s+(end-start-.141)/3-.102,q-.015,q+.015,top-.884,top-.157,glass);
    }
    for(const s of [-l+3.84,.98,l-2.864]){
      bar(c.detail,[s,outer,.045],[s,outer,.857],.054,.049,white);
      if(s<0||s>2.3)tyre(c,f,s,w*d,-.198,.317,d);
    }
    for(const y of [.427,.844])bar(c.detail,[-l+3.836,outer,y],[l-2.863,outer,y],.054,.054,white);
    bar(c.detail,[-l+3.838,outer,.84],[-l+.448,d*.252,1.037],.056,.065,white);
    bar(c.detail,[-l+.445,.252*d,.35],[-l+.445,.252*d,1.037],.047,.047,white);
    const s=end+.755;
    bar(c.detail,[s,d*.876,.754],[s,d*.876,top-.422],.157,.169,iron);
    bar(c.detail,[s,d*.876,top-.478],[s+.221,d*.876,top-.199],.193,.191,iron);
    bar(c.detail,[l-1.365,d*(w-.404),.055],[l-1.365,d*(w-.404),.454],.157,.155,iron);
  }
  if(!ashore)tyre(c,f,end-.47,r+.048,1.152,.327,1,true);
  const h=top+1.26;
  bar(c.b,[end-.456,0,top],[end-.456,0,h],.077,.082,white);
  bar(c.detail,[end-.456,-.568,h-.46],[end-.456,.568,h-.46],.059,.063,seal);
  slab(c.detail,end-.571,end-.347,-.112,.112,h-.076,h+.113,sun);
  slab(c.b,end+1.219,l-2.774,-1.047,1.047,.748,tug?1.108:1.286,tug?navy:zinc);
  if(tug){
    mooring(c,at(-l+3.841,-w+.115,.449),[-40442.8,water+.872,11047.48]);
    mooring(c,at(l-1.366,-w+.404,.372),[-40436.54,water+.868,11047.43]);
  }else{
    const p=ashore?[-40464.96,11004.73]:[-40458.37,11022.79];
    mooring(c,at(-l+.736,-.122,.485),bollard(c,...p,.564));
    if(ashore)for(const s of [-l+1.674,-l+2.98])
      slab(c.b,s-.154,s+.154,-w-.594,w+.594,-1.405,-.709,timber);
  }
}

function coveredFloat(c,[x,z,angle,L,B],water){
  const f=station([x,z],angle,water+.43),l=L/2,r=B/2;
  const {at,bar,solid,xy,slab}=f;
  hull(c,f,0,[[-l,r-.04,0],[l,r-.04,0]],-.762,timber,gunwale,iron);
  solid(c,-l,l,-r,r);
  const frame=station(xy(.084,0),angle,f.y);
  roof(c,frame,l-.266,r-.147,1.928,.499,roofBrown,timber);
  for(const sign of [-1,1]){
    const q=sign*(r-.14);
    slab(c.boards,-l+.35,l-.208,q-.044,q+.044,0,.795,timber);
    for(let j=0;j<4;j++){
      const s=.074-l+.28+(L-.56)*j/3;
      bar(c.b,[s,q,.037],[s,q,1.946],.113,.115,planks);
    }
    tyre(c,f,1.995,sign*r,-.157,.273,sign);
  }
  const begin=[-40478.5,11061.05],start=[begin[0],c.at(...begin)+.047,begin[1]];
  const end=at(-l,0,.064);
  beam(c.b,start,end,.914,.097,zinc);
  beam(c.detail,start,end,.546,.121,planks);
  mooring(c,at(-l,r-.112,.612),bollard(c,-40478.76,11064.94,.588),.167);
  const wh=station(begin,angle,0);
  wh.solid(c,0,Math.hypot(begin[0]-end[0],begin[1]-end[2]),-.44,.44);
}

// The edge of the hardstand is a long straight line in both surveys, with
// the tops of the stockpiles visible immediately behind the retaining wall.
function wharf(c,context,[x,z,angle,L]){
  const toe=station([x,z],angle,0);
  const f=station(toe.xy(0,.43),angle,c.at(...toe.xy(L*.5,3.177))+.087);
  const {slab,bar,solid,xy}=f;
  const stone=tint('#8e887a'),face=tint('#66554a');
  slab(c.b,0,L,-2.021,2.021,-2.347,-.14,stone);
  slab(c.b,0,L,-2.067,2.058,-.252,0,concrete);
  walkway(context,f,0,L,4.102,0,0);
  solid(c,0,L,-2.112,-1.928);
  for(let j=0;j<16;j++){
    const s=L*j/16;
    bar(c.detail,[s,-2.032,-2.149],[s,-2.032,-.16],.257,.243,face);
    bar(c.detail,[s,-2.058,.011],[s,2.041,.011],.043,.021,stone);
    if(j%4===1)bollard(c,...xy(s,1.52),.678);
    if(j%4===3)tyre(c,f,s+1.247,-2.071,-1.04,.548,-1);
  }
  for(const h of [-.452,-1.438])bar(c.b,[0,-2.038,h],[L,-2.038,h],.219,.235,face);
}

function handler(c,[x,z,angle]){
  const f=station([x,z],angle,c.at(x,z)+.061);
  const {at,slab,bar,solid}=f;
  const ochre=tint('#ba7738'),green=tint('#32655e'),tracks=tint('#484642');
  const rim=tint('#dbcaa2');
  solid(c,-2.82,2.72,-1.707,1.707);
  function wheel(s,q,y,r,w,color,n=8){
    const p=(i,d)=>at(s+r*Math.cos(i*2*Math.PI/n),q+d,y+r*Math.sin(i*2*Math.PI/n));
    for(let j=0;j<n;j++){
      c.detail.quad(p(j,-w),p(j+1,-w),p(j+1,w),p(j,w),color);
      for(const t of [-w,w])c.detail.face(p(j,t),p(j+1,t),at(s,q+t,y),color);
    }
  }
  for(const sign of [-1,1]){
    const q=sign*1.357;
    slab(c.b,-2.237,2.237,q-.319,q+.319,-.041,.851,tracks);
    for(let j=0;j<7;j++){
      const s=-2.23+.743*j;
      wheel(s,q,.402,j%6?.365:.445,j%6?.337:.349,j%6?iron:tracks);
      wheel(s,sign*1.712,.402,.142,.034,j%6?zinc:ochre);
    }
    bar(c.b,[-2.262,q,.856],[2.251,q,.856],.772,.127,iron);
    for(let i=0;i<13;i++){
      const t=-2.347+.391*i;
      bar(c.detail,[t,q-.349,.919],[t,q+.349,.919],.098,.048,tracks);
    }
  }
  slab(c.b,-1.74,1.783,-1.298,1.298,.587,.942,seal);
  shell(c.b,x,z,f.y+.805,f.y+1.357,1.166,1.14,hinge,16);
  slab(c.b,-2.744,2.207,-1.549,1.528,1.201,1.55,green);
  slab(c.b,-2.846,-1.068,-1.589,1.567,1.519,2.597,green);
  slab(c.b,-2.867,-2.767,-1.572,1.548,2.122,2.407,white);
  slab(c.b,-1.633,.749,-1.531,1.278,1.56,2.49,white);
  for(let i=0;i<6;i++){
    const h=1.656+.127*i;
    bar(c.detail,[-1.226,-1.552,h],[.49,-1.552,h],.056,.063,seal);
  }
  bar(c.b,[-1.58,-1.176,2.441],[-1.58,-1.176,3.12],.169,.169,iron);
  bar(c.detail,[-1.58,-1.176,3.11],[-1.775,-1.176,3.253],.164,.156,iron);
  slab(c.b,.046,2.258,.366,1.639,1.529,2.279,ochre);
  slab(c.glass,.042,2.228,.396,1.591,2.261,3.959,glass);
  slab(c.b,-.024,2.317,.298,1.698,3.939,4.062,white);
  for(const q of [.368,1.614]){
    for(const s of [.094,1.424,2.201])bar(c.b,[s,q,2.238],[s,q,3.986],.095,.097,rim);
    bar(c.b,[.073,q,2.821],[2.21,q,2.821],.082,.065,iron);
    slab(c.detail,2.29,2.406,q-.101,q+.101,3.767,3.931,sun);
  }
  for(const s of [-2.251,-.578]){
    bar(c.detail,[s,1.481,2.542],[s,1.481,3.282],.054,.057,rim);
    for(let j=0;j<3;j++){
      const h=1.221+j*.362;
      bar(c.detail,[s,1.484,h],[s,1.884,h],.081,.08,iron);
    }
  }
  bar(c.detail,[-2.251,1.481,3.272],[-.578,1.481,3.272],.069,.067,rim);
  const boom=[[1.21,-.337,2.093],[3.437,-.796,6.748],[7.762,-1.693,8.223],[10.502,-2.267,5.219]];
  for(let j=0;j<3;j++)bar(c.b,boom[j],boom[j+1],j===2?.475:.612,j===2?.521:.731,white);
  for(const [s,q,h]of boom)wheel(s,q,h,.243,.437,hinge);
  for(const d of [-1,1]){
    bar(c.b,[1.93,d*.422-.342,1.78],[3.026,d*.422-.617,3.885],.163,.177,ochre);
    bar(c.detail,[3.024,d*.422-.617,3.877],[4.679,d*.422-1.05,7.159],.114,.132,zinc);
    bar(c.detail,[4.126,d*.228-.957,7.293],[6.296,d*.228-1.42,8.273],.137,.134,ochre);
    bar(c.detail,[6.278,d*.228-1.421,8.268],[7.984,d*.228-1.717,8.429],.098,.104,zinc);
  }
  bar(c.b,boom[3],[10.502,-2.267,4.713],.307,.277,iron);
  bar(c.b,[10.122,-2.267,4.65],[10.882,-2.267,4.65],.974,.268,green);
  for(const d of [-1,1])for(const q of [-2.62,-1.914]){
    const claw=[[10.502+.216*d,q,4.583],[10.502+.861*d,q,4.03],[10.502+.941*d,q,3.557],[10.502+.534*d,q,3.181]];
    for(let j=0;j<3;j++)bar(c.detail,claw[j],claw[j+1],.113,.138,j===2?iron:ochre);
  }
}

function portDetails(cell,context,plan){
  const b=plan.buildings.find(p=>p.id==='landingWorkshop');
  workshop(cell(...b.p[0]),b);
  const {berth,quay,craft,loader}=plan.port,water=plan.ferry.water;
  servicePontoon(cell(...berth),context,berth,water);
  for(const row of craft){
    const build=row[5]==='float'?coveredFloat:slipLaunch;
    build(cell(...row),row,water);
  }
  wharf(cell(...quay),context,quay);
  handler(cell(...loader),loader);
}

export function detail(cell,ground,context,plan){
  const ferry=plan.ferry;
  const toe=station(ferry.start,ferry.heading,ferry.water+ferry.freeboard);
  const f=station(toe.xy(ferry.ramp,0),ferry.heading,toe.y);
  const c=cell(...f.origin);
  pontoon(c,f,context,ferry);
  launch(c,f);
  landings(cell,plan,f);
  const [moored,dry,cover]=plan.vessels;
  workboat(cell(...moored),moored,ferry.water,false);
  workboat(cell(...dry),dry,ferry.water,true);
  riverCover(cell(...cover),cover,ferry.water);
  for(const stack of plan.slabs)yardSlabs(cell(...stack),stack);
  timberStacks(cell,ground,context,{buildings:[],fences:[],solids:plan.solids});
  brickShelter(cell(...plan.brickStop),plan.brickStop);
  portDetails(cell,context,plan);
  for(const bay of plan.stopBays)roadPaint(cell(...bay),bay);
  for(const junction of plan.giveWay)priorityPaint(cell(...junction.teeth[0]),junction);
}
