// Kosmonavtov garage courts. Numbers in the group names refer to the
// opposite house. Each record gives centre (east, south), bearing of the
// eaves in the XZ plane, width, length and metal finish. The ridge runs
// from the centre seam of the two leaves to the back of the box.
import groups from './kosm_garages.json';
import {plane,wallFrame,block} from './architecture.js';
import {beam} from './plant.js';
import {wire} from './plant_power.js';
import {paint,tone} from './newtown_forms.js';

export const metalPlots=[];
for(const [group,rows] of Object.entries(groups)){
  for(const [x,z,angle,w,d,finish] of rows){
    const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const at=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
    const ring=[at(w/2,d/2),at(-w/2,d/2),at(-w/2,-d/2),at(w/2,-d/2)];
    metalPlots.push({x,z,ring,w,d,c,s,finish,group,at});
  }
}

// Galvanised steel, faded enamel, primer, and rusted sheet. Preserve
// the pale line at No. 12 and the darker boxes under the firs at No. 4.
const metal={
  s:['#ced0c8','#d7d9cf','#c6c8c2','#c2c6c4'],
  g:['#a7aba7','#9b9f9d','#b3b8b4','#949692'],
  a:['#85837a','#82786c','#949288','#848578'],
  b:['#557386','#788c90','#697e84','#506a72'],
  r:['#884635','#964d39','#834333','#904c41'],
  o:['#765346','#814e3d','#745043','#85604b'],
  e:['#68705d','#6b8277','#878f7e','#697a73'],
  d:['#554239','#57453d','#654238','#5d443b']
};
const roofTones=['#6d706e','#918b81','#694938','#938f85','#746962','#636568','#857b70'];
const brown=paint('#705040'),edge=paint('#514c44'),grit=paint('#a49174');
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

export function garageLevel({ring,w,d,at:point},at){
  let bottom=Infinity,sill=-Infinity;
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%4],n=Math.ceil(dist(a,b)/.86);
    for(let j=0;j<n;j++){
      const y=at(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n);
      bottom=Math.min(bottom,y);
    }
  }
  for(let i=-4;i<=4;i++)sill=Math.max(sill,at(...point(i*w/8,d/2+.075)));
  return {base:sill+.083,foot:bottom-.22};
}

function apron(c,f,w,k){
  const out=c.paving;
  const len=1.43+.25*(k%4);
  const p=(u,t)=>{
    const [x,y,z]=f.point(u,0,.068+t*len);
    return [x,t===0?y+.003:c.at(x,z)+.047,z];
  };
  const colour=paint(k%5===0?'#978f81':k%3===0?'#a79b84':'#a39980');
  for(const [l,r] of [[.06,w/2],[w/2,w-.06]]){
    for(let j=0;j<3;j++)out.quad(p(l,j/3),p(r,j/3),p(r,(j+1)/3),p(l,(j+1)/3),colour);
  }
  const under=([x,y,z])=>[x,y-.54,z];
  for(const u of [.06,w-.06]){
    const a=p(u,0),b=p(u,1/3);
    out.quad(a,b,under(b),under(a),tone(colour,.71));
  }
}

function garage(c,plot,k){
  const {w,d,finish,ring}=plot,{base,foot}=garageLevel(plot,c.at);
  const b=c.b,wall=paint(metal[finish][k%4]);
  const roof=paint(roofTones[(k*3+(k>>3))%roofTones.length]);
  const h=2.073+(k%8)*.035,peak=h+.38+(k%5)*.042;
  const f=wallFrame(ring[0],ring[1],base);
  const p=f.point;
  const rim=tone(wall,.68),post=tone(wall,.49),low=foot-base;
  for(let i=0;i<4;i++){
    const g=wallFrame(ring[i],ring[(i+1)%4],base);
    const a=g.length;
    plane(b,g,0,a,low,-.048,0,edge);
    plane(b,g,0,a,-.048,h,0,i===0?post:wall);
    if(i%2===0)b.face(g.point(0,h),g.point(a,h),g.point(a/2,peak),tone(wall,.91));
    plane(b,g,0,a,h-.052,h+.015,.018,post);
  }
  const ridge=w/2;
  for(const e of [-.054,w+.054]){
    b.quad(p(e,h,.105),p(e,h,-d-.078),p(ridge,peak,-d-.078),p(ridge,peak,.105),roof);
    b.quad(p(e,h,.105),p(e,h-.049,.105),p(ridge,peak-.049,.105),p(ridge,peak,.105),rim);
  }
  const inset=.107,top=h-.078;
  const left=wall,right=tone(wall,k%11===3?.72:.953);
  plane(b,f,inset,ridge-.016,0,top,.043,left);
  plane(b,f,ridge+.016,w-inset,0,top,.043,right);
  plane(b,f,ridge-.023,ridge+.023,.011,top,.057,post);
  plane(b,f,.044,w-.044,top+.011,h-.008,.058,post);
  apron(c,f,w,k);
  c.detail(n=>{
    // Folded sheet edges, strap hinges and the padlock at the meeting stile.
    for(const i of [-1,1]){
      const a=i<0?inset:w-inset;
      block(n,f,a-.026,a+.026,-.025,top+.015,.038,.085,rim);
      for(const y of [.32,top-.37]){
        block(n,f,a-.032,a+.032,y-.074,y+.074,.064,.115,post);
        const t=a-i*.223;
        plane(n,f,Math.min(t,a),Math.max(t,a),y-.023,y+.031,.087,rim);
      }
      for(const u of [a-i*.47,a-i*.89]){
        plane(n,f,u-.012,u+.012,.016,top-.022,.059,tone(wall,.84));
      }
    }
    block(n,f,ridge-.099,ridge+.114,.849,.927,.065,.146,edge);
    block(n,f,ridge-.028,ridge+.037,.799,.88,.122,.158,paint('#988d77'));
    if(k%4===1){
      const r=ridge+.981;
      plane(n,f,ridge+.091,r,.085,1.87,.064,post);
      plane(n,f,ridge+.119,r-.033,.111,1.838,.074,tone(right,.934));
      block(n,f,r-.13,r-.03,.907,.953,.076,.128,edge);
    }
    if(k%6===2)plane(n,f,.21,.47,top-.296,top-.17,.077,paint('#ddd8c5'));
    for(let side=0;side<=1;side++){
      const a=side?w:0,g=wallFrame(ring[side?1:3],ring[side?2:0],base);
      for(let u=.14;u<d;u+=.39)plane(n,g,u,u+.024,-.036,h-.064,.019,rim);
      for(let u=.45;u<d;u+=.856)beam(n,p(a,h+.003,-u),p(ridge,peak+.005,-u),.023,.022,tone(roof,1.17));
      if(k%3!==0)plane(n,f,side?ridge+.042:.11,side?w-.11:ridge-.051,.012,.041+(side?.006:.016)*(k%5),.055,finish==='s'?rim:brown);
    }
    beam(n,p(ridge,peak+.01,.114),p(ridge,peak+.01,-d-.08),.078,.043,roof);
  });
}

// Keep the grass shoulders between the short dirt tracks. The existing
// mapped streets already connect the main rows to Kosmonavtov.
const tracks=[
  [[-156,1433],[-132,1429],[-101,1424],[-71,1422],[-53,1419.8],[-44.5,1413]],
  [[-135,1429],[-129,1441],[-127,1450]],
  [[-112,1427],[-110,1446]],
  [[-91,1423],[-90,1440]],
  [[-61.2,1421],[-59,1434]],
  [[-134,1400],[-140,1401],[-139,1411],[-137.4,1418],[-136.2,1425],[-133,1428]],
  [[-90,1319],[-94,1325],[-94,1333.5],[-84.4,1333.3],[-74,1334],[-73,1321]],
  [[-347,1442],[-344,1451],[-339,1466],[-337,1474]],
  [[-386,1417],[-373,1416],[-364,1415]],
  [[-449,1529],[-437,1533]],
  [[-382,1508],[-378,1517],[-373,1530]]
];

function drive(c,path){
  const mesh=c.paving;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],f=wallFrame(a,b,0),len=f.length;
    const n=Math.ceil(len/1.07);
    const point=(u,d,y)=>{
      const [x,,z]=f.point(u*len/n,0,d);
      return [x,c.at(x,z)+y,z];
    };
    for(let j=0;j<n;j++){
      for(const side of [-1,1]){
        const w=side*(1.22+.075*Math.sin(.47*j+i));
        const l=side*.31;
        const y=.042+side*.001;
        mesh.quad(point(j,l,y),point(j,w,y),point(j+1,w,y),point(j+1,l,y),grit);
        mesh.quad(point(j,side*.61,y+.013),point(j,side*.94,y+.013),point(j+1,side*.94,y+.013),point(j+1,side*.61,y+.013),paint('#99896f'));
      }
    }
  }
}

// Low-voltage feeders on the shoulder, clear of the access lanes. Poles
// are visible in the 2013 street views. Spans between views are estimated.
const feeder=[[-448,1545],[-406,1529],[-370,1507],[-331,1494],[-295,1487],
  [-259,1476],[-219,1465],[-166,1445],[-122,1439],[-79,1433],[-46,1427]];
function poles(cellAt){
  const post=paint('#8a867b'),iron=paint('#494842'),ceramic=paint('#766253');
  let last;
  for(const [i,[x,z]] of feeder.entries()){
    const {b,at}=cellAt(x,z);
    const y=at(x,z);
    const p=(h,s=0)=>[x+.31*s,y+h,z+.95*s];
    beam(b,p(-.39),p(8.53),.19,.2,post);
    beam(b,p(8.07,-.82),p(8.07,.82),.086,.075,iron);
    if(!i||i===feeder.length-1||i===2)beam(b,p(-.35,1.48),p(7.28),.16,.18,post);
    const tips=[p(8.31,-.69),p(8.73),p(8.31,.69)];
    for(const [j,t] of tips.entries()){
      beam(b,[t[0],t[1]-.24,t[2]],t,.11,.11,ceramic);
      if(last)wire(b,last[j],t,.62,.033);
    }
    last=tips;
  }
}

export function vergeTrees(){
  const trees=[];
  for(const [x,z,h]of [[-451,1529,3.8],[-444,1544,1],[-415,1533,1.5],[-400,1524,1],
    [-372,1513,.9],[-355,1502,1.1],[-322,1494,.8],[-293,1493,1.2],[-256,1477,.7],
    [-170,1439,4.1],[-154,1442,1],[-146,1442,1.2],[-120,1443,.7],[-102,1436,1.1],
    [-72,1428,.8],[-52,1425,1.4],[-32,1417,3.6],[-403,1486,8.1],[-379,1484,12.6],
    [-407,1490,10.1],[-440,1514,10.8],[-411,1487,12.9],[-436,1509,12.4]]){
    const v=(z-x)%6;
    trees.push([x,z,h,h>6?1:6,v]);
    if(h<6)for(let i=1;i<=4;i++){
      const t=i*2.4+v;
      trees.push([x+1.55*Math.cos(t),z+1.25*Math.sin(t),Math.min(1.73,h*(.43+i*.1)),6,(v+i)%6]);
    }
  }
  return trees;
}

export function garagesOnKosmonavtov(cellAt){
  poles(cellAt);
  for(const [i,plot] of metalPlots.entries()){
    const c=cellAt(plot.x,plot.z);
    c.collision.insert([plot.ring]);
    garage(c,plot,3+i*13+Math.floor(i/6));
  }
  for(const path of tracks)drive(cellAt(...path[0]),path);
}

// Remove generated trunks only where they hit a wall, threshold or driveway.
export function keepGarageTree(x,z){
  if(x<-460||x>-24||z<1294||z>1548)return true;
  for(const p of metalPlots){
    const a=x-p.x,b=z-p.z;
    if(Math.abs(a)>9||Math.abs(b)>9||Math.abs(a*p.c+b*p.s)>p.w/2+1.27)continue;
    const y=b*p.c-a*p.s;
    if(y>-p.d/2-1.09&&y<p.d/2+3.52)return false;
  }
  for(const path of tracks)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],a=path[i][0]-u,b=path[i][1]-v;
    const t=Math.min(1,Math.max(0,((x-u)*a+(z-v)*b)/(a*a+b*b)));
    if(Math.hypot(x-u-a*t,z-v-b*t)<1.76)return false;
  }
  return true;
}
