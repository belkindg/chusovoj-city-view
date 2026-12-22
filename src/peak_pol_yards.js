import {Group} from 'three';
import {wallFrame,plane,block} from './architecture.js';
import {beam,shell} from './plant.js';
import {col,faceAt} from './ne_pol_houses.js';
import {village,outline,dist} from './ne_pol_ground.js';
import site from './peak_pol_site.json';
import plan from './peak_pol_plan.json';

const brass=col('#b99054'),brown=col('#674937'),tar=col('#4d4b40'),iron=col('#424946'),
 shellWhite=col('#dedbc8'),wood=col('#a78358'),sap=col('#d0ac73'),straw=col('#bcb498'),
 blue=col('#506e75'),red=col('#964d38'),green=col('#567759'),steel=col('#92948b');
const paints=[green,blue,red,col('#877046'),col('#547777')];

function gate(c,a,d,seed){
  const f=wallFrame(a,d,0),A=c.at(...a),B=c.at(...d),L=f.length;
  const paint=paints[seed%paints.length],b=c.detail,k=c.fine,h=1.22+(seed%3)*.09;
  const p=(u,y,v=0)=>f.point(u,A+(B-A)*u/L+y,v);
  block(b,f,-.079,.079,A-.22,A+h+.096,-.077,.076,brown);
  b.quad(p(0,.055),p(L,.055),p(L,h),p(0,h),paint);
  for(const y of [.17,h-.17]){
    k.quad(p(0,y-.039,.021),p(L,y-.039,.021),p(L,y+.039,.021),p(0,y+.039,.021),wood);
  }
  for(let i=1;i<7;i++){
    const u=i*L/7;
    k.quad(p(u,.061,-.008),p(u+.013,.061,-.008),p(u+.013,h,-.008),p(u,h,-.008),iron);
  }
  k.quad(p(.05,.157,.023),p(L-.059,h-.22,.023),p(L-.059,h-.145,.023),p(.05,.241,.023),sap);
  if(seed%3===0){
    block(k,f,-.162,.162,A+.856,A+1.196,-.186,-.06,col('#456980'));
    plane(k,f,-.126,.126,A+1.107,A+1.136,-.199,iron);
  }
}

function clothes(c,p,J){
  const b=c.fine,W=dist(p[0],p[1]),a=p[0],z=p[1],f=wallFrame(a,z,0);
  const A=c.at(...a),B=c.at(...z);
  const at=(u,v=0)=>f.point(u,A+(B-A)*u/W+1.91-.073*Math.sin(Math.PI*u/W)+v,-.02);
  for(const u of [0,W])beam(b,at(u,-2.13),at(u,.085),.079,.084,brown);
  const paint=[col('#f2eee2'),col('#c9d3c1'),col('#86a5b0'),col('#d7bd9e')];
  for(let j=0;j<6;j++){
    const l=W*j/6,r=W*(j+1)/6;
    b.quad(at(l),at(r),at(r,.019),at(l,.019),iron);
    if((J+j)%5===0)continue;
    const h=.65+((J*3+j)%4)*.139;
    const foot=(u,d)=>{
      const [x,y,z]=at(u,d);return [x+.009*j,y,z+.062*Math.sin(j*2.31)];
    };
    b.quad(at(l+.071),at(r-.046),foot(r-.048,-h),foot(l+.072,-h-.011),paint[(j+J)%4]);
    if((j+J)%4===1)b.quad(foot(l+.075,-h+.12),foot(r-.05,-h+.12),foot(r-.05,-h+.073),foot(l+.075,-h+.073),blue);
  }
}
function storage(c,p,kind,id){
  const x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;
  const b=c.fine,y=c.at(x,z),f=faceAt(p,0,y),W=f.length;
  if(kind==='drum'){
    const fill=paints[id%paints.length];
    shell(b,x,z,y-.065,y+.93,.362,.365,fill,10);
    for(const h of [.16,.68,.916])shell(b,x,z,y+h,y+h+.048,.368,.371,iron,10);
    shell(b,x,z,y+.87,y+.898,.36,0,blue,10);
  }else{
    const c0=col('#7d5940');
    block(b,f,.18,W-.18,-.144,1.14,-.79,-.142,c0);
    for(let i=0;i<5;i++){
      const t=.14+.177*i;
      for(let j=0;j<11;j++){
        const u=.331+j*.191+(i%2?.08:0);
        const color=(i+j+id)%3?sap:wood;
        b.quad(f.point(u-.08,t,-.125),f.point(u,t+.084,-.124),f.point(u+.08,t,-.125),f.point(u,t-.084,-.124),color);
      }
    }
    block(b,f,.067,W-.067,1.128,1.199,-.947,-.045,tar);
  }
}

// Single wooden service poles along the narrower lanes. Wires have their
// own sag between surveyed road stations and never cut through a roof.
function electric(cell,row,J){
  const q=outline(row);
  let last;
  q.forEach(([x,z],i)=>{
    const c=cell(x,z),f=c.fine,b=c.detail,y=c.at(x,z),cap=y+7.23;
    const nxt=q[i+1]||q[i-1],e=Math.max(1,Math.hypot(nxt[0]-x,nxt[1]-z)),sign=q[i+1]?1:-1;
    const nx=(nxt[1]-z)*sign/e,nz=(x-nxt[0])*sign/e;
    const P=(u,t=0)=>[x+nx*u,cap+t,z+nz*u];
    beam(b,[x,y-.31,z],P(0,.18),.176,.177,brown);
    beam(b,[x,y-.26,z],[x,y+.76,z],.195,.2,tar);
    beam(f,P(-.76,-.21),P(.76,-.21),.09,.122,tar);
    for(const a of [-.58,.58])beam(f,P(a,-.16),P(a,.012),.081,.081,shellWhite);
    if((i+J)%3===0){
      const u=J%2?1.03:-1.03;
      beam(b,P(0,-1.31),P(u,-.74),.084,.072,iron);
      beam(b,P(u,-.74),P(u*1.34,-.74),.077,.07,iron);
      const [A,h,B]=P(u*1.3,-.74);
      shell(f,A,B,h-.21,h,.271,.067,steel,8);
      shell(f,A,B,h-.281,h-.201,.037,.183,shellWhite,8);
    }
    if(last)for(const u of [-.58,.58]){
      const a=last(u),d=P(u),at=(t,dy=0)=>[
        a[0]+(d[0]-a[0])*t,
        a[1]+(d[1]-a[1])*t-.77*Math.sin(Math.PI*t)+dy,
        a[2]+(d[2]-a[2])*t
      ];
      for(let j=0;j<7;j++)f.quad(at(j/7),at((j+1)/7),at((j+1)/7,.031),at(j/7,.031),iron);
    }
    last=P;
  });
}
export function yards(cell){
  site.gates.forEach(([a,b],i)=>gate(cell(...a),a,b,i));
  site.lines.forEach((row,i)=>electric(cell,row,i));
  plan.walk.forEach(([kind,p],i)=>{
    const c=cell(...p[0]);
    if(kind==='linen')clothes(c,p,i);else storage(c,p,kind,i);
  });
}

export function grovePatch(scene,{grove,collision},other){
  if(!grove)return ()=>{};
  const cells=new Map(),views=[];
  for(const row of [...site.trees,...other]){
    const [x,z,h,k]=row;
    const i=Math.floor(x/470),j=Math.floor(z/470),key=i*2048+j;
    if(!cells.has(key))cells.set(key,{x:i*470+235,z:j*470+235,trees:[]});
    cells.get(key).trees.push(row);
    if(h>=4&&k<6){
      const r=h*(k===2?.008:.012);
      collision.insert([[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]]);
    }
  }
  for(const {x,z,trees} of cells.values()){
    const group=new Group();
    group.name='Половинка · сады и уличные посадки';
    grove(group,trees);
    for(const o of group.children){o.castShadow=true;o.receiveShadow=true;}
    scene.add(group);views.push([group,x,z]);
  }
  return (x,z)=>{
    for(const [g,a,b]of views)g.visible=(a-x)**2+(b-z)**2<2250**2;
  };
}

// Level fitted to the existing valley. The historic pond held by the left
// road embankment was later drained. The modern creek is untouched beneath it.
export const mapPonds=[site.wet];
export function reservoir(c,scene,{Triangles,polygon,water,collision}){
  const surface=water?new Triangles():c.b,level=169.76;
  polygon(surface,[site.pond],level,col('#547e7d'));
  collision.insert([site.wet]);
  const b=c.b,m=c.detail,k=c.fine;
  const d=Math.SQRT1_2;
  const P=(u,t,v=0)=>[12343.65+(u+v)*d,t,-4908.65+(v-u)*d];
  const H=(u,v)=>{
    const [x,,z]=P(u,0,v);return c.at(x,z);
  };
  const soil=col('#877459'),gravel=col('#a89572'),grass=col('#90945c');
  function flank(left,right){
    const n=Math.ceil((right-left)/1.76);
    let prev;
    for(let i=0;i<=n;i++){
      const u=left+(right-left)*i/n,top=Math.max(170.29,H(u,0)+.07);
      const row=[P(u,H(u,-4.57)-.163,-4.57),P(u,top-.19,-1.06),P(u,top,-.68),
        P(u,top,.27),P(u,top-.25,.7),P(u,H(u,3.42)-.213,3.42)];
      if(i)for(let j=0;j<5;j++)b.quad(prev[j],row[j],row[j+1],prev[j+1],[grass,soil,gravel,soil,soil][j]);
      prev=row;
    }
  }
  flank(-43,-1.18);flank(1.18,24);
  // Boards across the small sluice, timber cheeks and the falling strip of
  // water. The outlet aligns with the open end of the modern road culvert.
  const f=wallFrame([P(-2,0)[0],P(-2,0)[2]],[P(2,0)[0],P(2,0)[2]],level);
  const wood=col('#806448');
  for(const sign of [-1,1]){
    const u=2+sign*1.16;
    block(m,f,u-.173,u+.173,-1.68,.73,-2.34,2.35,wood);
    for(const v of [-1.26,1.13]){
      block(m,f,u-.097,u+.097,-1.65,1.57,v-.092,v+.092,tar);
    }
  }
  block(m,f,.8,3.2,-1.45,-.046,-.13,.181,tar);
  for(let i=0;i<13;i++){
    const u=.56+i*.216;
    block(m,f,u,u+.209,.49,.591,-.2,.85,i%2?wood:brown);
  }
  for(const v of [-1.26,1.13])beam(m,f.point(.74,1.49,v),f.point(3.26,1.49,v),.104,.09,tar);
  const end=[12344.21,168.615,-4913.48];
  // The spill widens into the narrow stream, so the lower end follows its axis.
  const U=(s,t)=>[
    12343.65+(end[0]-12343.65)*t+(1-.26*t)*s,
    level+.025+(end[1]-level)*Math.min(1,t*1.87),
    -4908.65+(end[2]+4908.65)*t-(1-t)*s
  ];
  for(let j=0;j<9;j++){
    const a=j/9,b=(j+1)/9;
    surface.quad(U(-.81,a),U(-.81,b),U(.81,b),U(.81,a),col('#58817c'));
    if(j===4||j===5)for(const u of [-.62,-.19,.41]){
      const p=U(u,a),q=U(u+.19,a),r=U(u+.03,b);
      p[1]+=.05;q[1]+=.05;r[1]+=.057;k.face(p,q,r,col('#d5daca'));
    }
  }
  // Low reed groups only at actual water level.
  site.wet.forEach(([x,z],i)=>{
    if(i===0||i===site.wet.length-1||i%3===1)return;
    for(let j=0;j<19;j++){
      const a=j*2.71+i,r=.19+(j%6)*.169,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
      const y=Math.max(level-.086,c.at(X,Z)-.08);
      if(y>level+.2)continue;
      const t=y+.37+.065*((i*7+j)%9);
      m.face([X-.038,y,Z],[X+.039,y,Z],[X+.21*Math.cos(a),t,Z+.17*Math.sin(a)],j%3?grass:straw);
    }
  });
  if(water){
    const pond=surface.mesh(water);
    pond.name='Половинка · нижний пруд';pond.receiveShadow=true;scene.add(pond);
  }
}

