// Матросова, 1. Положение крыльев сохраняет обмеры old_houses.
// Фасад резиденции, лестницы и роспись по панорамам августа 2025 г.
import { wallFrame, block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, frames, flat, metal, trim, surface, gable } from './newtown_forms.js';
import { hallAxis as p, ledge, hallTop as Y, bottomStep as B } from './mechanical_ground.js';
import { printPanel, fill, poly, word, barrier, guard, ledgedGlass, drainpipe } from './old_street_art.js';

const snow=paint('#eeeee5'),post=paint('#39434a'),blue=paint('#addbdd'),cap=paint('#cde3df');
const pt=(u,t,y)=>[p(u,t)[0],y,p(u,t)[1]];
const section=(l,r,t,y=Y)=>wallFrame(p(r,t),p(l,t),y);

function canopy(g,x,y,w,h,roll,tones){
  g.save();g.translate(x,y);g.rotate(roll);
  const n=15;
  const head=i=>[w*i/n,-h*4*(i/n)*(1-i/n)];
  const base=i=>[w*(.056+.889*i/n),h*.042-h*.684*4*i*(n-i)/(n*n)];
  for(let i=0;i<n;i++){
    const a=head(i),b=head(i+1),d=base(i),e=base(i+1),c=tones[Math.floor(i*tones.length/n)];
    poly(g,c,[a,b,e,d]);
    poly(g,i%3===1?'#ffffff26':'#1c30521c',[a,b,d]);
    g.lineWidth=.38;g.strokeStyle=c;g.stroke();
  }
  const hX=w*.44,hY=h*.72;
  g.lineWidth=Math.max(.65,w/514);
  for(const i of [1,3,5,7,10,12,14]){
    g.strokeStyle='#456272aa';g.beginPath();g.moveTo(...base(i));g.lineTo(hX,hY);g.stroke();
  }
  g.fillStyle='#273843';
  g.beginPath();g.ellipse(hX,hY+3.5,w*.042,w*.024,-.25,0,Math.PI*2);g.fill();
  g.fillStyle='#dda04e';g.beginPath();g.arc(hX-2,hY-w*.024,w*.016,0,Math.PI*2);g.fill();
  poly(g,'#7a2d69',[[hX-w*.031,hY+1],[hX,hY-w*.017],[hX+w*.04,hY+1],[hX+w*.014,hY+w*.026]]);
  g.restore();
}
function mural(g,w,h){
  fill(g,'#f3f3e8',w,h);
  poly(g,'#c8e6e5',[[0,.43*h],[w,.43*h],[w,h],[0,h]]);
  poly(g,'#8cced4',[[0,.68*h],[w,.68*h],[w,h],[0,h]]);
  poly(g,'#52b8cf',[[0,.84*h],[w*.5,.9*h],[w,h],[0,h]]);
  poly(g,'#ffe390',[[w*.89,h],[w,.76*h],[w,h]]);
  g.save();g.scale(w/1000,h/565);
  canopy(g,10,176,141,58,-.32,['#ed6841','#ef953d','#fed04b','#c0ca44']);
  canopy(g,274,320,452,143,-.431,['#543984','#80417e','#e04648','#ef6146','#e87737','#e4bc54','#afd04f','#65beaa']);
  canopy(g,313,352,376,103,-.61,['#53589a','#367bb5','#31b6c9','#94d1ca','#aaca4b','#e9bb48']);
  canopy(g,649,244,108,77,-.11,['#b9bf49','#bdd84e','#ecc244','#db7025']);
  canopy(g,744,186,156,67,-.324,['#64337a','#743981','#bd5d7a','#d78942']);
  g.restore();
}
function colourBands(i){
  return (g,w,h)=>{
    const P=(ink,a)=>poly(g,ink,a.map(([x,y])=>[x*w,y*h]));
    if(i===1){
      fill(g,'#39a3b3',w,h);
      P('#f4edb2',[[0,.56],[1,.407],[1,1],[0,1]]);
      P('#bdd76c',[[.27,1],[.89,.835],[1,.852],[1,1]]);
    }else if(i===2){
      fill(g,'#5fbcc6',w,h);
      P('#f1edb0',[[0,.348],[1,.257],[1,1],[0,1]]);
      P('#bbd96b',[[0,.665],[1,.595],[1,1],[0,1]]);
    }else if(i===3){
      fill(g,'#aace57',w,h);
      P('#b5d76d',[[0,.13],[1,.08],[1,.92],[0,.79]]);
    }else{
      fill(g,'#5ab5c1',w,h);
      P('#9bc550',[[0,0],[.35,0],[.18,1],[0,1]]);
      P('#86cbcb',[[.35,0],[.5,0],[.27,1],[.18,1]]);
      word(g,'резиденция',w*.665,h*.33,w*.565,h*.127,'#fff9ea','400','Segoe UI');
      word(g,'ДКЖ',w*.701,h*.528,w*.495,h*.274,'#fffeee','500','Segoe UI');
    }
  };
}
function wing(c,i,l,r,front,back,eave,rise,plaster){
  const b=c.b,ring=[p(l,back),p(r,back),p(r,front),p(l,front)];
  const [north,east,f,west]=frames(ring,Y);
  const left=i===0||i===2||i===4;
  const top=eave+rise,mid=(r-l)*.5;
  const base=i===4?-1.56:-1.15;
  for(const side of [north,east,f,west]){
    surface(c.stone,side,0,side.length,base,.39,0,'#888b82');
    surface(c.plaster,side,0,side.length,.39,eave,0,plaster);
    if(side!==f||!left)block(b,side,-.042,side.length+.042,eave-.145,eave,-.061,.122,cap);
  }
  if(rise>0){
    for(const side of [north,f]){
      b.face(side.point(0,eave),side.point(mid,top),side.point(mid*2,eave),paint(plaster));
      for(let k=0;k<2;k++)beam(b,side.point(mid*k,k===0?eave:top,.021),
        side.point((k+1)*mid,k===0?top:eave,.021),.152,.14,snow);
    }
    for(const a of [l-.25,r+.25]){
      b.quad(pt(a,front+.048,Y+eave),pt(a,back-.25,Y+eave),
        pt((l+r)/2,back-.25,Y+top),pt((l+r)/2,front+.048,Y+top),paint('#737b7a'));
    }
  }else flat(c,ring,Y,eave,'#777e76',metal,.092);
  printPanel(c,f,.006,r-l-.006,.008,top-.008,.028,i===0?1350:670,i===0?762:346,
    i===0?mural:colourBands(i),rise?[eave-.008,mid,eave-.008]:null);
  if(i===0){
    block(b,f,0,r-l,9.14,9.26,.035,.204,cap);
    for(const x of [.12,r-l-.12])block(b,f,x-.084,x+.084,.065,eave,.03,.166,cap);
  }
  const slot=(u,y,w,h,seed)=>ledgedGlass(c,f,r-u,y,w,h,seed,.115);
  if(!i){
    const columns=[-27.25,-25.67,-24.11,-21.57,-19,-16.43,-13.89,-12.33,-10.75];
    columns.forEach((u,a)=>{
      const w=a>2&&a<6?1.59:.81;
      if(a!==1)slot(u,.95,w,2.19,a);
      slot(u,5.42,w,2.51,a+10);
    });
    const v=r+25.67;
    block(b,f,v-1.19,v+1.19,-.02,2.84,.021,.202,paint('#c2d5cc'));
    plane(b,f,v-1.05,v+1.05,.042,2.67,.214,paint('#343c42'));
    for(const x of [v-.51,v+.51]){
      plane(b,f,x-.462,x+.462,.105,2.51,.224,paint('#e6e4d8'));
      plane(b,f,x-.38,x+.38,.875,2.411,.238,paint('#354d58'));
      block(b,f,x-.055,x+.034,.94,1.43,.231,.28,metal);
    }
    for(const k of [-1,1])beam(b,f.point(v+k*1.29,0,1.64),f.point(v+k*1.29,2.98,1.64),.11,.118,metal);
    block(b,f,v-1.63,v+1.63,2.91,3.055,-.02,2.064,snow);
    for(const x of [v-1.37,v,v+1.37])beam(b,f.point(x,2.86,.055),f.point(x,2.86,1.98),.057,.086,post);
  }else{
    const n=[0,6,3,5,5][i];
    for(let j=0;j<n;j++){
      const u=l+(j+.5)*(r-l)/n;
      slot(u,.86,i===3?1.22:1.54,i>=3?1.85:2.17,10*i+j);
      if(i<3)slot(u,4.97,1.55,2.36,10*i+j+7);
    }
  }
  const rows=i<3?2:1;
  function blind(side,n){
    for(let k=0;k<n;k++)for(let j=0;j<rows;j++)ledgedGlass(c,side,(k+.5)*side.length/n,.99+4.02*j,1.27,1.95,k*5+j);
  }
  if(i>0)blind(north,Math.max(3,Math.round((r-l)/3.24)));
  if(!i)blind(west,7);
  if(i===4){
    for(let k=1;k<8;k++){
      const x=k*east.length/8;
      block(c.plaster,east,x-.51,x+.51,-1.21,eave-.16,-.075,.232,paint('#e9ebd7'));
      block(b,east,x-.58,x+.58,eave-.76,eave-.58,.078,.289,cap);
    }
  }
  if(i<=2){
    drainpipe(c,f,.31,.35,eave-.21,metal,.185);
    if(!i)drainpipe(c,f,6.48,.36,eave-.16,metal,.184);
  }
}


// The lower flights run parallel to the road. Their intermediate landing
// links to the two straight runs up the centre of the bank.
function landing(c,l,r,t,d,y,depth=.42,col='#b5b1a6'){
  const f=section(l,r,t,y);
  block(c.b,f,0,r-l,-depth,0,0,d-t,paint(col));
  c.collision.flight(f,0,r-l,d-t,.31,0,0,1);
}
export function flight(c,start,end,width,high,low,count,rail=true,locate=p){
  const [x,z]=locate(...start),[u,v]=locate(...end);
  const n=Math.hypot(u-x,v-z),du=(z-v)/n,dz=(u-x)/n;
  const f=wallFrame([x,z],[x+du,z+dz],high);
  const step=n/count,rise=(high-low)/count,w=width*.5;
  c.collision.flight(f,-w,w,step,step,0,rise,count);
  const b=c.b;
  for(let i=0;i<count;i++){
    const y=-i*rise,v=i*step,d=v+step;
    block(b,f,-w,w,y-.55,y-.038,v,d,paint('#989180'));
    block(b,f,-w-.012,w+.012,y-.041,y,v,d+.015,paint(i%4?'#c6bca6':'#bcb29d'));
    c.detail(m=>{
      plane(m,f,-w,w,y-.032,y-.02,d+.017,paint('#dfd6c4'));
      for(let k=1;k<Math.ceil(width/1.25);k++){
        const t=-w+width*k/Math.ceil(width/1.25);
        beam(m,f.point(t,y+.003,v+.015),f.point(t,y+.003,d),.014,.008,paint('#756e62'));
      }
    });
  }
  for(const side of [-1,1]){
    const sideX=side*(w+.083),innerX=side*(w-.055);
    const from=f.point(sideX,0,0),to=f.point(sideX,low-high,n);
    barrier(c,[from[0],from[2]],[to[0],to[2]],.065);
    const q=(v,y)=>f.point(innerX,y-(high-low)*v/n,v);
    beam(b,f.point(sideX,.015,0),f.point(sideX,low-high+.015,n),.22,.34,blue);
    if(!rail)continue;
    for(let i=0;i<=count;i+=i+2>count?1:2)beam(b,q(i*step,0),q(i*step,1.016),.052,.052,post);
    for(const h of [.36,.93,1.02])beam(b,q(0,h),q(n,h),h>1?.09:.042,h>1?.085:.043,h>1?paint('#a35129'):post);
    c.detail(m=>{
      for(let i=0;i<count;i++)beam(m,q((i+.5)*step,.36),q((i+.5)*step,.92),.023,.023,metal);
    });
  }
}
function entrance(c){
  const middle=22.90;
  // Upper terrace and centre flight. Both landings use the same surface
  // records as the treads so the pedestrian camera steps onto the paving.
  landing(c,-29,47.58,1.815,7.03,Y,.515,'#b6b1a3');
  for(const [l,r]of [[-9,9],[19,30]])landing(c,l,r,0,1.816,Y);
  c.detail(b=>{
    for(let i=-28;i<=46;i+=2)beam(b,pt(i,1.835,Y+.004),pt(i,7,Y+.004),.018,.009,paint('#817e75'));
    for(let d=3.12;d<7;d+=1.41)beam(b,pt(-29,d,Y+.004),pt(47.52,d,Y+.004),.02,.01,paint('#918d83'));
  });
  flight(c,[-19,7.03],[-19,9.84],3.62,Y,24.18,8);
  landing(c,-20.82,-17.18,9.84,11.19,24.18,.61);
  flight(c,[-19,11.19],[-19,14.12],3.62,24.18,middle,8);
  for(const side of [-1,1]){
    const a=-19+1.76*side;
    guard(c,[[...p(a,9.85),24.18],[...p(a,11.19),24.18]],1,post,.12,1.47,[.4,.93,1],true);
    flight(c,[-19+side*1.82,15.67],[-19+side*6.73,15.67],3.08,middle,B,15);
    const from=-19+side*6.73,to=from+side*1.65;
    landing(c,Math.min(from,to),Math.max(from,to),14.11,18.25,B,.71);
    guard(c,[[...p(to,14.08),B],[...p(to,17.18),B]],.83,post,.135,1.93,[.25,.62,1],true);
  }
  landing(c,-20.82,-17.18,14.12,17.22,middle,2.98);
  const f=section(-25.82,-12.18,17.255,B);
  const b=c.b;
  for(const a of [0,8.66])block(b,f,a,a+4.98,-.4,.36,-.38,.025,blue);
  const xy=(u,h)=>f.point(u,h,.024);
  b.quad(xy(0,.32),xy(6.82,.32),xy(6.82,3.01),xy(4.84,3.01),blue);
  b.quad(xy(6.82,.32),xy(13.64,.32),xy(8.80,3.01),xy(6.82,3.01),blue);
  block(b,f,4.84,8.8,-.23,3.017,-.36,.02,blue);
  const art=(g,w,h)=>{
    fill(g,'#82c6d0',w,h);
    poly(g,'#65b0be',[[0,h*.43],[w,h*.75],[w,h],[0,h]]);
    poly(g,'#e8f8ec',[[0,h*.88],[w,h*.59],[w,h*.88],[0,h*.91]]);
    word(g,'МЕСТО ПРИТЯЖЕНИЯ',w*.5,h*.276,w*.964,h*.23,'#eff6f4');
    word(g,'МОЛОДЁЖИ',w*.5,h*.537,w*.84,h*.24,'#f5f7eb');
  };
  printPanel(c,f,4.76,8.88,.14,2.817,.05,435,267,art);
  beam(b,f.point(0,.36,.026),f.point(4.84,3.01,.026),.108,.112,cap);
  beam(b,f.point(8.8,3.01,.026),f.point(13.64,.36,.026),.108,.112,cap);
  beam(b,f.point(4.84,3.02,.015),f.point(8.8,3.02,.015),.108,.112,cap);
  barrier(c,p(-25.84,17.27),p(-12.16,17.27),.093);
  // A second way up the hill wraps around the east gable.
  landing(c,46.96,48.1,3.96,6.54,Y-.002,1.5);
  flight(c,[48.1,5.25],[52.37,5.25],2.52,Y,23.35,13);
  landing(c,52.37,54.91,4,6.51,23.35,4.39);
  flight(c,[53.64,4],[53.64,-.16],2.48,23.35,21.24,13);
  landing(c,52.37,54.91,-2.64,-.16,21.24,2.16);
  flight(c,[54.91,-1.4],[58.72,-1.4],2.37,21.24,19.35,11);
  guard(c,[[...p(52.35,6.5),23.35],[...p(54.91,6.5),23.35],[...p(54.91,4.05),23.35]],.96,post,.09,1.27,[.3,.68,1],true);
  guard(c,[[...p(52.37,-.16),21.24],[...p(52.37,-2.63),21.24],[...p(54.92,-2.63),21.24]],.96,post,.09,1.28,[.3,.68,1],true);
}


function bank(c){
  const b=c.b;
  for(const [l,r]of [[-42.5,-21.08],[-16.92,47.45]]){
    const f=section(l,r,6.997,Y),d=r-l;
    block(b,f,0,d,-.62,.526,-.124,.165,blue);
    block(b,f,-.045,d+.041,.526,.588,-.156,.212,cap);
    for(let u=.19;u<d;u+=5.54)block(b,f,u-.144,u+.144,-.36,.641,-.15,.223,blue);
    barrier(c,p(l,7.08),p(r,7.08),.158);
  }
  for(const [l,r]of [[-64,-27.56],[-10.44,53.6]]){
    const n=Math.ceil((r-l)/4.55);
    for(let i=1;i<=n;i++){
      const v=l+(r-l)*(i-1)/n,w=l+(r-l)*i/n;
      const a=p(v,ledge(v)),d=p(w,ledge(w));
      const base=Math.max(c.at(...a),c.at(...d))+.48;
      const high=v< -37||w>41;
      const f=wallFrame(d,a,base),m=f.length;
      const h=high?.74:.083;
      block(b,f,-.04,m+.01,-1.65,h,-.29,.02,i%3?blue:paint('#bfded8'));
      block(b,f,-.04,m+.023,h,h+.049,-.305,.075,cap);
      barrier(c,a,d,.17);
      if(high)continue;
      for(const x of [.025,m-.025])block(b,f,x-.185,x+.185,-.47,.789,-.364,.063,blue);
      for(const y of [.24,.708])beam(b,f.point(.12,y,-.114),f.point(m-.12,y,-.114),.045,.047,post);
      c.detail(q=>{
        for(let x=.25;x<m-.225;x+=.219){
          beam(q,f.point(x,.226,-.113),f.point(x,.737,-.113),.018,.016,post);
          const h=.428;
          if(x+.217<m-.188){
            beam(q,f.point(x,h,-.119),f.point(x+.106,h+.13,-.119),.015,.02,post);
            beam(q,f.point(x+.106,h+.13,-.119),f.point(x+.215,h,-.119),.015,.02,post);
          }
        }
      });
    }
  }
}
export function dkzh(site){
  const c=site(...p(0,0)),b=c.b;
  const volumes=[
    [-29,-9,1.7,-21,9.95,1.45,'#cde4dd'],
    [-9,9,0,-18,8.88,0,'#cde4cd'],
    [9,19,1.8,-18,8.82,1.46,'#b1d7c6'],
    [19,30,0,-18,5.62,0,'#b3cc85'],
    [30,47.5,1.8,-28.5,7.43,1.12,'#dbe1ca']
  ];
  volumes.forEach((v,i)=>wing(c,i,...v));
  // High auditorium behind the left-hand front. A lower transverse link
  // closes the recess between the auditorium and the two-storey wing.
  const back=[p(-29,-45),p(-5,-45),p(-5,-20.997),p(-29,-20.997)];
  for(const [i,f]of frames(back,Y).entries()){
    surface(c.plaster,f,0,f.length,-1.1,9.52,0,'#cbddd9');
    if(i!==2)for(let k=0;k<6;k++)ledgedGlass(c,f,(k+.5)*f.length/6,4.06,1.44,3.61,i*8+k);
    block(b,f,-.03,f.length+.03,9.36,9.54,-.14,.176,snow);
  }
  gable(c,back,Y,9.54,1.29,'#78817f','#c2d6d4',1,3.76);
  const link=section(-9,-5,-21,Y);
  block(b,link,0,4,-1,8.17,0,3.03,paint('#bbcec6'));
  for(const x of [-20,-8,13,37]){
    const f=section(x-1,x+1,-14,Y);
    const y=x< -10?9.37:x>30?7.23:8.57;
    block(c.brick,f,.67,1.33,y,y+1.83,-.42,.39,paint('#b07b5d'));
    block(b,f,.6,1.4,y+1.83,y+1.97,-.47,.46,post);
  }
  entrance(c);bank(c);
}
