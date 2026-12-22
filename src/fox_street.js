// Лисьи Гнёзда и Углежжение. Distances follow the existing street centrelines.
// The stops on Клубная follow the August 2025 panoramas. The three different
// shelters up the hill follow the July 2013 views and the mapped footprints.
import { wallFrame, block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, xz, mix } from './newtown_forms.js';
import { southSigns } from './yuzhnaya_signs.js';
import lines from './fox_street.json';

const steel=paint('#696e6c'), zinc=paint('#a8aba6'), charcoal=paint('#333737');
const cream=paint('#e9e4d6'), white=paint('#f2eee2'), red=paint('#b03624'), blue=paint('#225989');
const wood=paint('#915932'), path=paint('#918f86'), kerb=paint('#c8c3b6'), gravel=paint('#a4967a');
const axis={};
// Use a shared normal at a bend so adjacent verges meet without a slit.
for(const [key,line] of Object.entries(lines)){
  const distances=[0],sides=[];
  for(let j=1;j<line.length;j++){
    const x=line[j][0]-line[j-1][0],z=line[j][1]-line[j-1][1],d=Math.hypot(x,z);
    distances.push(distances[j-1]+d);sides.push([-z/d,x/d]);
  }
  const normals=line.map((_,j)=>{
    const a=sides[j-1]||sides[0],b=sides[j]||sides.at(-1),k=1+a[0]*b[0]+a[1]*b[1];
    return [(a[0]+b[0])/k,(a[1]+b[1])/k];
  });
  axis[key]=(s,q=0)=>{
    let i=1;
    while(i<distances.length-1&&s>distances[i])i++;
    const t=(s-distances[i-1])/(distances[i]-distances[i-1]);
    const a=line[i-1],b=line[i],u=normals[i-1],v=normals[i];
    return [0,1].map(j=>a[j]+t*(b[j]-a[j])+q*(u[j]+t*(v[j]-u[j])));
  };
}
const here=(i,s,q)=>axis[i](s,q);
function apron(i,a,b,l,r){
  return [here(i,a,l),here(i,b,l),here(i,b,r),here(i,a,r)];
}
const modern=[
  [1650,68.5,-9.35,'ул. КЛУБНАЯ'],
  [1650,225.2,9.1,'ул. КЛУБНАЯ'],
  [1696,573.3,-9.85,'ул. КАСПИЙСКАЯ'],
  [1696,622,9.4,'ул. КАСПИЙСКАЯ']
];
export const foxStreetClearings=[
  ...modern.map(([i,s,q])=>apron(i,s-6,s+6,4.1*Math.sign(q),q+3.5*Math.sign(q))),
  apron(1650,181,277,4.04,9.2),apron(1650,207,287,9.1,33.8),
  apron(1520,296,308,3.6,10.5),apron(1523,152,161,3.53,8.6),
  apron(1524,.2,10.6,3.1,15.5)
];
// Pollarded trees behind the arch and the line of poplars along the depot fence.
export const foxStreetTrees=[
  ...[212,219,226,233,239,245,251,257,263,269,275,281].map((s,i)=>
    [...here(1650,s,16.5+.44*Math.sin(s)),6.6+(.43*i)%1.51,4,i%6]),
  [...here(1650,260,13.3),11.3,2,2],
  ...[551,560,569,579,587,595,603,612,620,629].map((s,i)=>
    [...here(1696,s,-13.9+.21*Math.sin(s)),9.6+(.57*i)%1.85,4,(i+1)%6])
];
const site=(c,f,x,z)=>{const [a,y,b]=f.point(x,0,z);return c.at(a,b)-y;};
const wall=(c,f,l,r,a,b)=>c.collision.insert([[[l,a],[r,a],[r,b],[l,b]].map(([u,v])=>xz(f.point(u,0,v)))]);
function base(c,i,s,q,lift=.15,along=Math.sign(q)){
  const p=here(i,s,q);
  return wallFrame(p,here(i,s+along,q),c.at(...p)+lift);
}
function footing(c,f,x,d,top,w,color){
  const low=site(c,f,x,d)-.12;
  block(c.b,f,x-w/2,x+w/2,low,top,d-w/2,d+w/2,color);
}
function bench(c,f,l,r,d,frame,seat,h=.48){
  const y=site(c,f,(l+r)/2,d)+h+.15;
  for(const x of [l+.19,r-.19]){
    footing(c,f,x,d,y,.063,frame);
    block(c.b,f,x-.04,x+.04,y-.089,y-.022,d-.24,d+.24,frame);
  }
  for(let j=0;j<4;j++)block(c.b,f,l,r,y-.024,y+.02,d-.227+j*.118,d-.123+j*.118,seat);
}
function bin(c,f,u,d,color){
  const y=site(c,f,u,d)+.16;
  block(c.b,f,u-.17,u+.17,y-.07,y+.61,d-.17,d+.17,color);
  block(c.b,f,u-.145,u+.145,y+.61,y+.615,d-.145,d+.145,charcoal);
  for(const sign of [-1,1])block(c.b,f,u+sign*.19-.021,u+sign*.19+.021,y-.16,y+.48,d-.031,d+.031,steel);
}
function tactile(c,i,s,side,r=4.35){
  const pos=(a,d,h)=>{const [x,z]=here(i,s+a,side*(r+d));return [x,c.at(x,z)+h,z];};
  c.paving.quad(pos(-1.1,0,.217),pos(1.1,0,.217),pos(1.1,.6,.217),pos(-1.1,.6,.217),paint('#d7a346'));
  c.detail(b=>{
    for(let j=-10;j<=10;j++)beam(b,pos(j*.103,.04,.222),pos(j*.103,.56,.222),.026,.014,paint('#edc267'));
  });
}
function platform(c,f,reach,w,depth,lift=.19){
  // The front of the flare meets the existing road edge. All corners and the
  // interior follow the terrain, including the grade change at Сплавщиков.
  const ring=[[-w-3,reach],[w+3,reach],[w+.65,.55],[w,depth],[-w,depth],[-w-.65,.55]];
  drapePolygon(c.paving,c.at,ring.map(([a,b])=>xz(f.point(a,0,b))),path,lift,1.7);
  const n=Math.ceil((w+3)*2);
  const edge=(j,h)=>{
    const [x,z]=xz(f.point((w+3)*(2*j/n-1),0,reach));
    return [x,c.at(x,z)+h,z];
  };
  for(let j=1;j<=n;j++)c.paving.quad(edge(j-1,lift),edge(j,lift),edge(j,-.05),edge(j-1,-.05),path);
}
function clubShelter(c,i,s,q,name,label){
  const f=base(c,i,s,q,.19),b=c.b,p=f.point,w=2.08;
  const bar=(...args)=>block(b,f,...args);
  platform(c,f,Math.abs(q)-4.26,3.35,-1.53);
  bar(-w-.17,w+.17,2.42,2.54,-1.02,1.07,steel);
  bar(-w-.18,w+.18,2.52,2.57,-1.04,1.08,cream);
  bar(-w-.18,w+.18,2.1,2.56,.98,1.09,cream);
  bar(-w,w,.28,2.42,-.89,-.816,paint('#a5a49d'));
  for(const y of [.28,.91,1.55,2.2])bar(-w,w,y,y+.065,-.82,-.742,red);
  for(let j=0;j<=4;j++)footing(c,f,-w+j*w/2,-.78,2.47,.081,red);
  for(const u of [-w,w]){
    bar(u-.051,u+.051,.25,2.44,-.9,.83,paint('#c1beb3'));
    for(const d of [-.8,.81])footing(c,f,u,d,2.44,.082,red);
    bar(u-.08,u+.08,2.1,2.54,-1.01,1.055,cream);
    wall(c,f,u-.073,u+.073,-.9,.845);
  }
  wall(c,f,-w,w,-.9,-.75);
  footing(c,f,w-.11,.947,2.49,.174,cream);
  footing(c,f,w-.31,.949,2.16,.165,red);
  b.quad(p(w-.38,2.1,1.102),p(w-.02,2.1,1.102),p(w-.25,2.56,1.102),p(w-.61,2.56,1.102),red);
  label(f,-.3,2.125,1.106,2.96,.391,name,'#e9e4d6');
  bench(c,f,-1.55,1.56,-.355,red,wood);
  bin(c,f,-w-.46,.088,steel);
  c.detail(n=>{
    // Small red shields on the end panels, with no invented lettering.
    for(const side of [-1,1]){
      const a=(d,y,r=0)=>p(side*(w+.059+r),y,d);
      n.quad(a(-.18,1.49),a(.2,1.49),a(.2,1.93),a(-.18,1.93),red);
      n.face(a(-.18,1.49),a(.2,1.49),a(.016,1.423),red);
      for(const [l,r,y,h] of [[-.11,.1,1.63,.09],[.06,.14,1.64,.061],[-.095,-.067,1.579,.059],[.054,.082,1.586,.06],[-.023,.003,1.72,.086],[-.055,.03,1.76,.026]])
        n.quad(a(l,y,.006),a(r,y,.006),a(r,y+h,.006),a(l,y+h,.006),cream);
    }
    for(const x of [-1.6,-.52,.52,1.6])block(n,f,x-.016,x+.016,.34,2.21,-.905,-.883,steel);
    for(let j=0;j<=11;j++)block(n,f,-w,w,2.388,2.421,-.86+j*.154,-.835+j*.154,zinc);
  });
  tactile(c,i,s+1.26*Math.sign(q),Math.sign(q));
}

function vilva(c){
  const f=base(c,1520,301.8,8.22),b=c.b,p=f.point,w=2.11;
  const panel=paint('#8b8b82'),cobalt=paint('#185a9e');
  platform(c,f,4.697,2.73,-1.52,.151);
  drapePolygon(c.paving,c.at,[[304.1,6],[305.4,7.72],[309.31,8.27],[309.1,6.96],[306.64,6.59]]
    .map(([s,q])=>here(1520,s,q)),gravel,.079,.93);
  block(b,f,-w-.16,w+.16,2.34,2.48,-1.39,1.45,cobalt);
  block(b,f,-w,w,-.21,2.34,-1.26,-1.19,cobalt);
  plane(b,f,-w,w,-.2,2.33,-1.17,panel);
  for(let i=0;i<=4;i++)footing(c,f,-w+i*w*.5,-1.129,2.34,.038,steel);
  wall(c,f,-w,w,-1.26,-1.12);
  for(const sign of [-1,1]){
    const x=w*sign;
    block(b,f,x-.055,x+.055,-.22,2.36,-1.25,.38,cobalt);
    const v=x-sign*.058;
    b.quad(p(v,-.21,-1.11),p(v,-.21,.36),p(v,2.33,.36),p(v,2.33,-1.11),panel);
    plane(b,f,x-.058,x+.058,-.22,2.31,-1.24,blue);
    for(const d of [.4,.79,1.18])footing(c,f,x,d,2.34,.057,cobalt);
    wall(c,f,x-.057,x+.057,-1.27,1.18);
    bench(c,f,sign*1.26-.641,sign*1.26+.641,-.83,steel,paint('#897d6b'),.4);
    c.detail(n=>{
      block(n,f,x-.065,x+.065,2.27,2.35,.36,1.21,cobalt);
      for(let j=0;j<4;j++)for(const m of [-1,1]){
        const pt=k=>p(x,.019+.563*(j+k/6),.79+m*.36*(1-.68*Math.sin(Math.PI*k/6)));
        for(let k=0;k<6;k++)beam(n,pt(k),pt(k+1),.024,.025,cobalt);
      }
    });
  }
  bin(c,f,-w+.21,1.04,cobalt);
}
function chernomorskaya(c){
  // The small shelter by the shop has no rear panel. Its centre remains open.
  const f=base(c,1523,156,6.25),b=c.b,p=f.point,w=1.93;
  const tin=paint('#c1c0b7'),oxide=paint('#8b654a');
  platform(c,f,3.251,2.21,-1.39,.135);
  drapePolygon(c.paving,c.at,[[-1.72,-1.16],[1.69,-1.16],[1.82,-4.56],[-1.83,-4.86]]
    .map(([a,d])=>xz(p(a,0,d))),paint('#9c9488'),.106,1);
  for(const side of [-1,1]){
    const x=side*w;
    block(b,f,x-.05,x+.05,-.1,2.249,-.83,.82,side===1?tin:blue);
    b.face(p(x,2.245,-.83),p(x,2.245,.82),p(x,2.426,0),side===1?tin:blue);
    for(const d of [-.91,.91]){
      footing(c,f,x,d,2.26,.06,steel);
      beam(b,p(x,1.8,d),p(x,2.18,d*1.38),.036,.039,zinc);
      block(b,f,x-.124,x+.124,-.07,.36,d-.061,d+.061,oxide);
    }
    wall(c,f,x-.063,x+.063,-.93,.93);
    c.detail(n=>{
      for(let j=-7;j<=7;j++)block(n,f,x-.067,x+.067,-.05,2.16,j*.109-.009,j*.109+.009,side===1?zinc:paint('#20476c'));
    });
  }
  footing(c,f,.05,-.9,2.4,.042,steel);
  wall(c,f,.028,.072,-.922,-.878);
  block(b,f,-w,w,.03,.08,-.95,-.865,oxide);
  const peak=(s,d)=>p(s,2.426-.212*Math.abs(d),d);
  for(const side of [-1,1]){
    const a=1.34*side;
    b.quad(peak(-2.32,0),peak(2.32,0),peak(2.32,a),peak(-2.32,a),tin);
    beam(b,peak(-2.32,a),peak(2.32,a),.048,.055,zinc);
    c.detail(n=>{
      for(let j=-18;j<=18;j++)beam(n,peak(j*.125,0),peak(j*.125,a),.021,.025,zinc);
    });
  }
  beam(b,peak(-2.34,0),peak(2.34,0),.062,.056,zinc);
}
function terminal(c){
  // The long edge is the surveyed frontage of OSM 336419534. The white room
  // and blue vestibule occupy the left part, the rear of the other bay is open.
  const p0=[-2217.08,-2423.49],p1=[-2222.78,-2415.54];
  const f=wallFrame(p0,p1,c.at(...mix(p0,p1,.5))+.14),b=c.b,p=f.point,w=f.length;
  const enamel=paint('#dadad3'),door=paint('#61869a'),iron=paint('#474c4d');
  const pad=(points,t,lift)=>drapePolygon(c.paving,c.at,points.map(([u,d])=>xz(p(u,0,d))),t,lift,1.52);
  pad([[-.38,-3.04],[4.62,-3.04],[4.62,.18],[-.38,.18]],path,.145);
  pad([[-1.08,.03],[w+.44,.03],[w+.61,6.103],[7.2,6.25],[3,6.451],[0,6.886],
    [-1.53,6.72],[-2.13,4.64]],paint('#988971'),.11);
  pad([[-.41,2.12],[1.32,1.75],[4.8,1.99],[7.25,3.14],[5.03,2.54],[2.12,2.33]],gravel,.128);
  pad([[4.81,4.03],[6.71,3.69],[9.4,4.04],[9.21,4.19],[7.05,4.36]],paint('#827661'),.127);
  block(b,f,4.52,w,-.24,2.69,-4.61,-.03,enamel);
  block(b,f,6.57,7.92,-.26,2.39,-.07,.66,enamel);
  block(b,f,6.46,8.01,2.39,2.46,-.15,.74,steel);
  block(b,f,6.85,7.65,-.128,1.91,.659,.693,door);
  block(b,f,6.79,7.72,-.185,-.11,.645,.89,paint('#837c69'));
  for(const u of [5.56,8.82])block(b,f,u-.563,u+.563,.91,1.842,-.03,.015,door);
  wall(c,f,4.51,w,-4.61,0);
  wall(c,f,6.56,7.93,-.01,.682);
  block(b,f,-.17,w+.13,2.682,2.76,-3.58,.31,iron);
  block(b,f,4.46,w+.056,2.63,2.711,-4.77,-3.56,zinc);
  block(b,f,0,.069,-.012,2.69,-3.33,-.014,enamel);
  wall(c,f,-.025,.093,-3.31,.041);
  for(const d of [0,-3.25])for(const u of [0,4.5])footing(c,f,u,d,2.72,.094,blue);
  footing(c,f,2.25,-3.25,2.7,.071,blue);
  for(const y of [1.69,2.24,2.59]){
    block(b,f,.056,.142,y,y+.068,-3.32,.02,blue);
    block(b,f,0,4.53,y,y+.073,-3.31,-3.23,blue);
  }
  bench(c,f,.13,4.41,-2.86,steel,paint('#7e7869'),.416);
  c.detail(n=>{
    for(let j=0;j<40;j++){
      const x=j*.252;
      if(x>4.54&&x<w)block(n,f,x-.009,x+.009,.012,2.67,-.03,-.014,zinc);
      block(n,f,x-.012,x+.012,2.748,2.785,-3.66,.34,steel);
    }
    for(const x of [5.44,8.62,9.12,6.99]){
      const y=1.16+.127*Math.sin(x*29),d=x<6||x>8?.021:.701;
      plane(n,f,x-.092,x+.086,y,y+.211,d,cream);
      for(let j=1;j<5;j++)plane(n,f,x-.058,x+.06,y+j*.034,y+j*.034+.009,d+.005,iron);
    }
    block(n,f,6.921,6.967,.78,1.048,.67,.74,iron);
  });
}
// The route to Суворовский родник fits between the two mapped fences. The
// grass between the wheel tracks tapers into the footpath on the Трактовая end.
function springPath(c){
  const route=[
    [-2771.53,-1556.5,1.02],[-2768.91,-1556.03,.66],[-2762.53,-1554.85,.46],
    [-2759.81,-1554.28,.57],[-2756.51,-1552,.64],[-2753.12,-1549.3,.56],
    [-2751.34,-1548.31,.49],[-2748.83,-1547.6,.61],[-2745.92,-1545.22,1],
    [-2740.83,-1541.43,1.51],[-2734.82,-1538.8,1.55],[-2727.66,-1536.07,1.4],
    [-2723.31,-1535.77,1.45],[-2717.22,-1536.68,1.57],[-2708.87,-1538.31,1.56],
    [-2705.36,-1537.1,1.5],[-2701.39,-1533.91,1.62]
  ];
  const stations=route.map(([x,z,w],j)=>{
    const [x0,z0]=route[j-1]||route[j],[x1,z1]=route[j+1]||route[j];
    const k=w/Math.hypot(x1-x0,z1-z0);
    return a=>[x+(z0-z1)*k*a,z+(x1-x0)*k*a];
  });
  const soil=paint('#958568'),track=paint('#ae9c7c');
  for(let j=1;j<route.length;j++){
    const a=stations[j-1],b=stations[j];
    const strip=(l,r,color,h)=>drapePolygon(c.paving,c.at,[a(l),a(r),b(r),b(l)],color,h,1.26);
    if(j<=9||j>=14)strip(-1,1,soil,.066);
    if(j>8)for(const side of [-1,1])strip(side*.33,side*.817,track,.084);
  }
  // Three weathered planks and the low covered outlet in the July views.
  for(let j=-1;j<=1;j++){
    const p=(x,z)=>[x,c.at(x,z)+.113,z];
    beam(c.b,p(-2764.04,-1555.13+j*.21),p(-2762.13,-1554.75+j*.21),.192,.079,
      j===0?paint('#81664b'):paint('#8e785f'));
  }
  const origin=[-2751.62,-1550.23];
  const f=wallFrame(origin,[-2750.74,-1549.69],c.at(...origin)),tin=paint('#a5a59b'),rust=paint('#8b513e');
  block(c.b,f,-.94,.94,-.22,.56,-.55,.55,tin);
  block(c.b,f,.94,.974,-.085,.53,-.47,.46,rust);
  block(c.b,f,-1.05,1.04,.557,.618,-.63,.64,steel);
  for(let j=0;j<7;j++)block(c.b,f,-1.04,1.03,.616,.635,-.61+.18*j,-.448+.18*j,tin);
}
function whiteGate(c){
  // The three spans are cut through the masonry, including the soffits.
  // Each pier has its own footprint, so the openings remain walkable.
  const f=base(c,1650,272,10.35,.035),p=f.point,b=c.b;
  const stone=paint('#e3ddca'),shade=paint('#c2bdaa'),trim=paint('#eee9d9');
  const moulding=paint('#d8d1bc'),baseStone=paint('#aaa291'),spring=2.94,top=4.887;
  const piers=[[-4.91,-3.87],[-2.44,-1.57],[1.57,2.44],[3.87,4.91]];
  const bar=(...args)=>block(b,f,...args);
  for(const [a,r] of piers){
    const mid=(a+r)/2;
    const low=Math.min(site(c,f,a,0),site(c,f,r,0))-.29;
    bar(a,r,low,top,-.295,.295,stone);
    bar(a-.067,r+.067,low,.54,-.342,.342,baseStone);
    bar(a-.041,r+.041,.54,.63,-.352,.352,shade);
    bar(a-.104,r+.104,.624,.708,-.38,.38,trim);
    bar(a-.037,r+.037,.71,.754,-.333,.333,moulding);
    for(const side of [-1,1]){
      const d=.297*side;
      bar(mid-.251,mid+.251,.741,4.401,d-.039,d+.039,cream);
      bar(mid-.28,mid+.28,4.379,4.475,d-.068,d+.068,moulding);
      bar(mid-.314,mid+.314,4.47,4.53,d-.084,d+.084,trim);
      bar(mid-.346,mid+.346,4.52,4.63,d-.093,d+.093,stone);
    }
    for(const x of [a,r])if(Math.abs(x)<4.6){
      bar(x-.093,x+.093,.725,spring-.14,-.341,.341,trim);
      bar(x-.161,x+.161,spring-.165,spring-.081,-.37,.37,moulding);
      bar(x-.2,x+.2,spring-.086,spring,-.399,.399,trim);
    }
    wall(c,f,a-.062,r+.062,-.34,.34);
  }
  for(const [x,w,h] of [[-3.155,.715,.714],[0,1.57,1.413],[3.155,.715,.714]]){
    const arc=(t,d,k=0)=>p(x+(w+k)*Math.cos(t),spring+(h+k)*Math.sin(t),d);
    const count=x===0?20:14;
    for(let j=0;j<count;j++){
      const a=Math.PI*j/count,r=Math.PI*(j+1)/count;
      b.quad(arc(a,-.296),arc(r,-.296),arc(r,.296),arc(a,.296),shade);
      for(const side of [-1,1]){
        const d=side*.295;
        b.quad(arc(a,d),arc(r,d),p(x+w*Math.cos(r),top,d),p(x+w*Math.cos(a),top,d),stone);
        for(const [l,u,depth,tone] of [[0,.046,.375,trim],[.046,.121,.329,moulding],[.122,.168,.357,trim]]){
          const z=side*depth;
          b.quad(arc(a,z,l),arc(r,z,l),arc(r,z,u),arc(a,z,u),tone);
          b.quad(arc(a,z,l),arc(r,z,l),arc(r,d,l),arc(a,d,l),shade);
          b.quad(arc(a,z,u),arc(r,z,u),arc(r,d,u),arc(a,d,u),tone);
        }
      }
    }
    bar(x-.118,x+.118,spring+h-.013,spring+h+.244,-.396,.396,cream);
  }
  bar(-4.974,4.974,4.612,4.68,-.362,.362,trim);
  bar(-4.91,4.91,4.686,4.731,-.308,.308,moulding);
  bar(-4.977,4.977,4.876,4.944,-.353,.353,trim);
  bar(-5.014,5.014,4.942,5.027,-.392,.392,shade);
  bar(-5.062,5.062,5.021,5.055,-.43,.43,charcoal);
  // A worn strip behind the rail. No flight, kerb or pad crosses the road.
  drapePolygon(c.paving,c.at,[[-.74,-5.38],[.85,-5.16],[.94,1.19],[.6,1.69],[-.74,1.56],[-.92,.66]]
    .map(([u,d])=>xz(p(u,0,d))),paint('#9f966e'),.061,1.25);
}

// New asphalt footways fill only the gaps in the existing street mesh. The
// wider ends meet its setback walks. Positive station offsets are on the right.
const footways=[
  [1650,1,[[77.2,6.85,8.72],[87,4.16,6.29],[303,4.16,6.29],[312.4,6.85,8.72]]],
  [1650,-1,[[77.2,6.84,8.74],[88,4.16,6.26],[111,4.16,6.26],[119,4.19,5.36]]],
  [1696,1,[[0,6.85,8.75],[9,4.16,6.32],[75,4.16,6.32]]],
  [1696,1,[[85.3,4.16,6.29],[217,4.16,6.29],[228,6.85,8.72]]],
  [1696,-1,[[57,4.18,6.22],[65,4.18,6.22]]],
  [1696,-1,[[75,4.17,6.22],[109,4.17,6.22],[118,4.19,5.58]]],
  [1696,1,[[378,6.85,8.72],[389,4.16,6.26],[673,4.16,6.26],[678,4.22,5.88]]],
  [1696,-1,[[531,4.18,5.87],[541,4.16,6.3],[679,4.16,6.3]]],
  [1649,-1,[[1.4,4.16,6.3],[86.5,4.16,6.3]]],
  [1649,-1,[[94.5,4.16,6.27],[168,4.16,6.27],[174,4.2,5.47]]]
];
function walkway(cellAt,i,side,profile){
  for(let j=1;j<profile.length;j++){
    const a=profile[j-1],r=profile[j],n=Math.ceil((r[0]-a[0])/1.49);
    const edge=k=>{
      const [s,l,h]=mix(a,r,k/n);
      const place=q=>{const [x,z]=here(i,s,q*side);return [x,z];};
      return [place(l),place(h)];
    };
    let prev=edge(0);
    for(let k=1;k<=n;k++){
      const next=edge(k),c=cellAt(...prev[0]),b=c.paving;
      const lift=([x,z],h)=>[x,c.at(x,z)+h,z];
      const left=prev.map(p=>lift(p,.16)),right=next.map(p=>lift(p,.16));
      b.quad(left[0],left[1],right[1],right[0],path);
      b.quad(left[1],right[1],lift(next[1],-.065),lift(prev[1],-.065),steel);
      beam(b,lift(prev[0],.101),lift(next[0],.101),.155,.18,kerb);
      prev=next;
    }
  }
}
function rail(cellAt,[i,a,r,q,kind]){
  const car=kind==='guard',n=Math.ceil((r-a)/(car?3.3:2.41)),h=car?.82:1.064;
  for(let j=0;j<n;j++){
    const l=a+(r-a)*j/n,v=a+(r-a)*(j+1)/n,c=cellAt(...here(i,l,q)),b=c.b;
    const pt=(s,y,d=0)=>{const [x,z]=here(i,s,q+d);return [x,c.at(x,z)+y,z];};
    const post=s=>beam(b,pt(s,-.145),pt(s,h+.041),car?.127:.064,car?.109:.059,steel);
    if(!j)post(l);
    post(v);
    if(car){
      const cap=s=>Math.min(1,(s-a)/3.2,(r-s)/3.2);
      for(const y of [.586,.709]){
        const at=s=>pt(s,.12+(y-.12)*cap(s),-.098*Math.sign(q));
        beam(b,at(l),at(v),.086,.153,zinc);
      }
      if(j%2===1)beam(b,pt(v,.768),pt(v,.881),.071,.087,white);
      continue;
    }
    for(const y of [.18,h])beam(b,pt(l,y),pt(v,y),.05,.049,zinc);
    if(kind==='cross'){
      beam(b,pt(l,.18),pt(v,h),.042,.044,zinc);
      beam(b,pt(v,.18),pt(l,h),.042,.044,zinc);
    }else{
      const count=Math.round((v-l)/.184),a=pt(l,.18),e=pt(v,.18);
      c.detail(n=>{
        for(let k=1;k<count;k++){
          const [x,y,z]=mix(a,e,k/count),t=y+h-.18;
          for(const [dx,dz] of [[.014,0],[0,.014]])n.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,t,z+dz],[x-dx,t,z-dz],zinc);
        }
      });
    }
  }
}
function lamp(c,i,s,q,kind='light',stripes=false){
  const f=base(c,i,s,q,0),p=f.point,b=c.b,concrete=kind==='line',high=kind==='trunk';
  const [x,,z]=p(0,0),h=concrete?7.85:high?9.35:7.63;
  const metal=concrete?paint('#999386'):paint('#9fa5a4');
  shell(b,x,z,c.at(x,z)-.19,c.at(x,z)+h,concrete?.147:.125,concrete?.107:.055,metal,8);
  if(!concrete)shell(b,x,z,c.at(x,z)-.035,c.at(x,z)+.36,.173,.16,zinc,8);
  const level=concrete?h-.75:h;
  beam(b,p(0,level),p(0,level+.61,1.53),.067,.068,steel);
  beam(b,p(0,level+.61,1.53),p(0,level+.671,2.03),.185,.106,steel);
  block(b,f,-.081,.081,level+.559,level+.59,1.61,1.995,cream);
  if(stripes)c.detail(n=>{
    shell(n,x,z,c.at(x,z)+.331,c.at(x,z)+1.43,.131,.131,white,8);
    for(let j=0;j<3;j++){
      const y=.34+j*.272;
      for(let k=0;k<8;k++){
        const v=(t,d)=>p(.14*Math.sin(t*Math.PI/4),y+.11*(1-Math.sin(t*Math.PI/4))+d,.14*Math.cos(t*Math.PI/4));
        n.quad(v(k,0),v(k+1,0),v(k+1,.121),v(k,.121),charcoal);
      }
    }
  });
  if(concrete){
    for(const side of [-1,1]){
      block(b,f,-.035,.035,h-.43,h-.37,side*.33-.061,side*.33+.061,steel);
      block(b,f,-.023,.023,h-.42,h-.379,Math.min(side*.36,0),Math.max(side*.36,0),steel);
      block(b,f,-.046,.046,h-.373,h-.257,side*.32-.043,side*.32+.043,charcoal);
    }
    return [p(0,h-.31,-.32),p(0,h-.31,.32)];
  }
}
function wiring(cellAt,i,meters,q){
  let before;
  for(const s of meters){
    const c=cellAt(...here(i,s,q)),top=lamp(c,i,s,q,'line');
    if(before){
      const prev=before;
      c.detail(n=>{
        for(let j=0;j<2;j++){
          const end=t=>{const p=mix(prev[j],top[j],t);p[1]-=2.02*t*(1-t);return p;};
          for(let k=0;k<5;k++)beam(n,end(k/5),end((k+1)/5),.016,.016,charcoal);
        }
      });
    }
    before=top;
  }
}
function disc(b,f,x,y,d,r,color){
  for(let k=0;k<16;k++){
    const p=a=>f.point(x+Math.cos(a*Math.PI/8)*r,y+Math.sin(a*Math.PI/8)*r,d);
    b.face(f.point(x,y,d),p(k),p(k+1),color);
  }
}
function faceAt(c,i,s,q,direction=Math.sign(q)){
  const a=here(i,s,q);
  return wallFrame(a,here(i,s,q-direction),c.at(...a));
}
function localPole(c,i,s,q,stay=false){
  const f=base(c,i,s,q,0),p=f.point,[x,y,z]=p(0,0),b=c.b;
  shell(b,x,z,y-.34,y+7.42,.139,.102,paint('#948c7d'),7);
  for(const h of [1.42,1.93,5.79,6.28,6.98]){
    shell(b,x,z,y+h,y+h+.049,.141,.141,steel,7);
    if(h>4){
      block(b,f,-.039,.039,h,h+.041,-.28,.262,steel);
      for(const d of [-.23,.23])block(b,f,-.04,.04,h+.04,h+.147,d-.037,d+.037,charcoal);
    }
  }
  if(stay)beam(b,p(.012,6.38,-.11),p(-1.47,site(c,f,-1.47,-1.92)-.14,-1.92),.162,.172,paint('#90745a'));
}
function pin(c,f,x,h){
  const [a,,b]=f.point(x,0),y=c.at(a,b);
  shell(c.b,a,b,y-.22,f.point(x,h)[1],.04,.037,zinc,7);
  shell(c.b,a,b,y-.061,y+.169,.088,.076,steel,7);
}
function passing(b,f,y){
  const p=f.point;
  disc(b,f,0,y,.053,.367,red);
  disc(b,f,0,y,.058,.303,white);
  for(const side of [-1,1]){
    const x=side*.135,tint=side>0?red:charcoal;
    plane(b,f,x-.109,x+.109,y-.063,y+.052,.065,tint);
    b.quad(p(x-.101,y+.051,.066),p(x+.1,y+.051,.066),p(x+.065,y+.108,.066),p(x-.064,y+.108,.066),tint);
    for(const u of [-.073,.073])plane(b,f,x+u-.02,x+u+.02,y-.117,y-.06,.066,tint);
  }
}
function stopSign(c,i,s,q,name,draw,below,dir=Math.sign(q)){
  const f=faceAt(c,i,s,q,dir),b=c.b;
  const cross=name==='pedestrian',bus=name==='bus',turn=name==='turn',priority=name==='priority';
  const w=turn?2.73:cross?.964:bus?.574:priority?.846:.75,h=turn?.616:bus?.887:w;
  const y=turn?1.23:below?2.51:bus?2.162:2.041,mid=y+h/2;
  if(turn){pin(c,f,-.85,y+h-.07);pin(c,f,.85,y+h-.07);}
  else if(i!==1523)pin(c,f,0,y+h*.78);
  if(name==='passing')passing(b,f,mid);
  else if(name==='parking'){
    disc(b,f,0,mid,.05,.377,red);
    disc(b,f,0,mid,.055,.309,blue);
    for(const d of [-1,1])beam(b,f.point(-.224,mid+d*.224,.066),f.point(.224,mid-d*.224,.066),.02,.055,red);
  }else{
    const offset=i===1523?.164:.062;
    draw(f,0,y,offset,w,h,name);
    if(bus||cross){
      block(b,f,-w*.495,w*.495,y+.004,y+h-.004,-offset+.004,offset-.004,steel);
      draw(faceAt(c,i,s,q,-dir),0,y,offset,w,h,name);
    }
    if(priority){
      const p=f.point;
      b.quad(p(0,y+.012,.051),p(-w*.485,mid,.051),p(0,y+h-.012,.051),p(w*.485,mid,.051),steel);
    }
    if(turn)plane(b,f,-w/2,w/2,y,y+h,.052,steel);
  }
  if(!bus&&!cross&&!priority&&!turn)disc(b,f,0,mid,.045,.366,steel);
  if(below){
    draw(f,0,y-.821,.066,.753,.753,below);
    disc(b,f,0,y-.447,.047,.36,steel);
  }
}
function headingBoards(cellAt,draw){
  // 2025 entrance on 57К-0011, east of the older mapped town-limit node.
  const board=(s,q,w,h,y)=>{
    const c=cellAt(...here(2046,s,q)),f=faceAt(c,2046,s,q);
    for(const u of [-w*.29,w*.29])pin(c,f,u,y+h-.08);
    block(c.b,f,-w/2,w/2,y,y+h,.043,.086,white);
    plane(c.b,f,-w/2+.027,w/2-.027,y+.024,y+h-.024,.092,charcoal);
    plane(c.b,f,-w/2+.046,w/2-.046,y+.043,y+h-.043,.098,white);
    return [c,f];
  };
  const [,city]=board(134.1,6.83,2.53,.62,2.06);
  draw(city,0,2.125,.106,2.266,.49,'ЧУСОВОЙ','#f2eee2');
  const [c,f]=board(152.8,7.29,2.91,.692,1.923),b=c.b,p=f.point;
  draw(f,.327,2.098,.108,2.01,.354,'САЛАМАТОВО','#17599b','#fffdf1');
  draw(f,-.832,2.098,.109,.292,.354,'3','#f2eee2');
  b.quad(p(-1.026,2.404,.108),p(-1.086,2.46,.108),p(-1.258,2.258,.108),p(-1.208,2.201,.108),charcoal);
  b.face(p(-1.108,2.192,.109),p(-1.281,2.328,.109),p(-1.311,2.083,.109),charcoal);
  stopSign(c,2046,156.24,5.66,'priority',draw);
  const g=faceAt(c,2046,156.24,5.66),m=g.point;
  block(b,g,-.328,.328,1.326,1.981,.037,.071,white);
  plane(b,g,-.313,-.014,1.626,1.65,.076,charcoal);
  plane(b,g,-.026,.026,1.352,1.658,.078,charcoal);
  b.quad(m(-.023,1.657,.08),m(.018,1.618,.08),m(.313,1.911,.08),m(.278,1.953,.08),charcoal);
}
function schoolBoard(c,draw){
  const f=faceAt(c,1650,262,6.57),b=c.b,p=f.point,y=2.34;
  const yellow=paint('#efdb36'),pink=paint('#f1c39d');
  pin(c,f,0,2.798);
  block(b,f,-.414,.414,y-.598,y+.598,.041,.081,charcoal);
  plane(b,f,-.402,.402,y-.585,y+.585,.088,yellow);
  draw(f,0,y+.357,.099,.732,.18,'СПАСИБО!','#efdb36','#90261a');
  draw(f,0,y-.551,.099,.706,.302,'ДОБРОГО|ПУТИ','#efdb36','#90261a');
  for(const side of [-1,1]){
    const x=side*.169,t=side===1?blue:red;
    disc(b,f,x,y+.162,.106,.097,charcoal);
    disc(b,f,x,y+.139,.113,.078,pink);
    for(const a of [-1,1]){
      disc(b,f,x+a*.027,y+.14,.121,.005,charcoal);
      if(side<0)disc(b,f,x+a*.105,y+.183,.103,.043,charcoal);
      const d=x+a*.042;
      plane(b,f,d-.027,d+.027,y-.137,y-.054,.113,t);
      disc(b,f,d,y-.146,.115,.031,charcoal);
      beam(b,p(x,y+.048,.115),p(x+a*.127,y+.016,.115),.037,.053,t);
    }
    b.quad(p(x-.06,y+.064,.111),p(x+.06,y+.064,.111),p(x+.082,y-.092,.111),p(x-.082,y-.092,.111),t);
  }
}
function bypassJunction(cellAt,draw){
  // Signal heads on the approach from the bypass. The lamps are shown at
  // the phase visible in the survey. Their poles stay clear of the lanes.
  for(const [s,q] of [[1252,7.45],[1304.5,-3.23]]){
    const c=cellAt(...here(2180,s,q)),b=c.b,f=faceAt(c,2180,s,q,1),p=f.point;
    const top=s<1290?7.4:5.47;
    pin(c,f,0,top);
    block(b,f,-.219,.219,2.418,3.63,.04,.225,steel);
    block(b,f,-.197,.197,2.444,3.593,.17,.249,charcoal);
    for(let j=0;j<3;j++){
      const y=3.406-j*.376;
      disc(b,f,0,y,.27,.14,paint(j===0?'#ef2719':'#191f21'));
      block(b,f,-.143,.143,y+.128,y+.162,.232,.427,charcoal);
    }
    block(b,f,-.564,-.187,2.422,2.811,.036,.228,steel);
    disc(b,f,-.367,2.611,.233,.137,charcoal);
    if(s<1290){
      pin(c,f,14.85,7.4);
      beam(b,p(0,7.37),p(14.85,7.37),.025,.025,steel);
    }else{
      for(const u of [-1.31,-3.39])pin(c,f,u,1.75);
      draw(f,-1.632,1.328,.063,1.426,.552,'turn');
      draw(f,-3.05,1.328,.063,-1.426,.552,'turn');
      plane(b,f,-3.756,-.923,1.329,1.871,.048,steel);
    }
  }
}
export function foxStreet(cellAt){
  const anchor=cellAt(...here(1650,225,9));
  const atlas=southSigns(anchor.signs,anchor.b.constructor),draw=atlas.draw;
  for(const spec of footways)walkway(cellAt,...spec);
  for(const [i,s,q,name] of modern){
    const c=cellAt(...here(i,s,q));
    clubShelter(c,i,s,q,name,draw);
    const side=Math.sign(q);
    stopSign(c,i,s-side*6.56,side*6.66,'bus',draw);
  }
  springPath(cellAt(-2752,-1550));
  terminal(cellAt(-2222,-2421));
  chernomorskaya(cellAt(...here(1523,156,6.25)));
  vilva(cellAt(...here(1520,301.8,8.22)));
  whiteGate(cellAt(...here(1650,272,10.35)));
  // The short X-pattern panels at the shop differ from the straight bars
  // along the embankment. Intervals stop short of driveways and footpaths.
  for(const spec of [
    [1949,488,631,5.47,'guard'],[1949,495,625,-5.31,'guard'],
    [1479,132,197,-5.133,'guard'],[1650,4,46,-5.62,'cross'],
    [1650,235,305,6.276],[1650,308,325,6.34],[1650,346,371,5.733,'guard'],
    [1696,2,51,6.28],[1696,79,94,-6.27],[1696,109,142,6.21],
    [1696,537,566,-6.27],[1696,581,639,-6.29],[1696,554,614,6.29],[1696,630,661,6.29],
    [1649,25,78,4.91,'guard']
  ])rail(cellAt,spec);
  for(const [i,q,sites] of [
    [1479,6.12,[21,56,103,134]],
    [1650,6.15,[96,125,155,196,235,280,306]],[1650,-6.28,[87,173,202]],
    [1696,6.22,[17,54,90,125,163,198,389,431,474,512,551,585,611,648,670]],
    [1696,-6.22,[55,87,549,583,612,650]],[1649,-6.22,[23,70,124,165]],
    [2206,7.43,[26,68,101]],[2206,-7.55,[29,71,102]],
    [1949,7.41,[45,87]],[1949,-7.53,[36,78]],
    [2180,-8.53,[1220,1261]],[2180,9.24,[1228,1269]]
  ])for(const s of sites)lamp(cellAt(...here(i,s,q)),i,s,q,i>1900?'trunk':'light',
    i===1696&&(s===90||s===583||s===611)||i===1650&&(s===87||s===173));
  wiring(cellAt,1524,[34,81,125,166,203,245,285],-4.05);
  wiring(cellAt,1523,[96,137,176,219,264,306],-4.62);
  wiring(cellAt,1520,[27,64],-4.68);
  wiring(cellAt,1520,[249,294,335,379,418,456,500,538,578],-4.68);
  for(const [i,s] of [[1479,330],[1650,182],[1696,101],[1696,595],[1649,80]]){
    for(const side of [-1,1]){
      const q=side*5.63,a=s-side*2.07,c=cellAt(...here(i,a,q));
      stopSign(c,i,a,q,'pedestrian',draw,i===1696&&s===101&&side>0?'40':undefined);
      if(i===1696||i===1650&&side>0||i===1649&&side<0)tactile(c,i,s,side);
    }
  }
  for(const [i,s,q,kind,below] of [
    [2046,108,6.32,'parking'],[2046,234,6.18,'parking'],
    [1479,39,5.73,'passing','40'],[1479,107,-5.446,'priority'],
    [1479,295,-5.47,'passing','40'],[1650,142,-5.4,'passing','40'],
    [1650,361,-5.54,'passing','40'],[1650,409,-5.64,'priority'],
    [1650,424,-5.19,'turn'],[1696,547,-5.44,'passing','40'],
    [1696,641,5.61,'priority'],[1649,78,-6.15,'passing','40'],
    [1523,149,5.621,'bus']
  ])stopSign(cellAt(...here(i,s,q)),i,s,q,kind,draw,below);
  localPole(cellAt(...here(1524,12.29,9.31)),1524,12.29,9.31);
  localPole(cellAt(...here(1523,149,5.621)),1523,149,5.621,true);
  headingBoards(cellAt,draw);
  schoolBoard(cellAt(...here(1650,262,6.57)),draw);
  bypassJunction(cellAt,draw);
  atlas.finish();
}
