// КамГЭС. Street elevations from Google (July 2013) and Yandex (August 2025).
// OSM footprints are retained, including the recess behind the portico at 23.
// The folded roofs and yards follow the aerial images. See kamdom/views.json.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {frames,levels,solid,wall,flat,gable,surface,paint,glass,tone,metal,trim,shadow,
  mix,light,plaque,drain,steps,entry,xz} from './newtown_forms.js';
import {point,rectangle,rel,at,apron,bay} from './fox_base_forms.js';

const houses={
  '232975330':club22, '232975332':redRoof, '232975333':(c,r)=>brickFlats(c,r,38),
  '232975335':workshop24, '232975336':(c,r)=>brickFlats(c,r,37), '232975337':greyHouse,
  '232975338':station, '232975340':garages, '232975341':construction, '232975345':portico
};
export const cityKamdomIds=new Set(Object.keys(houses));
export function cityKamdomModel(c,key,ring){houses[key](c,ring);}

const chalk=paint('#eeeae1'),cream=paint('#e8c793'),rust=paint('#785343');
const zinc=paint('#959a9b'),wood=paint('#775f4e');
const stone='#9e9385',lightStone='#b8afa2',iron=paint('#53514d');
const lightStoneColor=paint(lightStone),stoneColor=paint(stone);
const rectHit=(c,f,...v)=>c.collision.insert([rectangle(f,...v)]);
const lowDoor=(c,f,u)=>rel(c,f,u,.4)+.18;

// Narrow strips avoid the high chord across a sloping yard.
function walk(c,route,width,col='#b8ab94',lift=.072){
  const uv=([x,,z])=>[x/3.2,z/3.2],fill=paint(col);
  const sections=route.map(([x,z],i)=>{
    const f=wallFrame(route[Math.max(i-1,0)],route[Math.min(route.length-1,i+1)],0);
    return [x,z,f.nx,f.nz];
  });
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.4);
    const pair=t=>{
      const [x,z,nx,nz]=mix(a,b,t);
      return [-.5,.5].map(s=>at(c,[x+nx*s*width,z+nz*s*width],lift));
    };
    let [l,r]=pair(0);
    for(let j=1;j<=count;j++){
      const [p,q]=pair(j/count),v=[l,r,q,p];
      c.stone.quad(...v,fill,v.map(uv));l=p;r=q;
    }
  }
}

function disk(b,f,u,y,d,r,col){
  const p=i=>f.point(u+r*Math.cos(Math.PI*i/10),y+r*Math.sin(Math.PI*i/10),d);
  const m=f.point(u,y,d);
  for(let i=0;i<20;i++)b.face(m,p(i),p(i+1),col);
}
function oculus(c,f,u,y,d,r,louvres){
  for(const [offset,scale,col] of [[0,1.09,stone],[.02,1,trim],[.04,.81,lightStone],[.06,.67,louvres?metal:shadow]])
    disk(c.b,f,u,y,d+offset,r*scale,paint(col));
  if(louvres)c.detail(b=>{
    for(let i=-2;i<=2;i++) {
      const z=r*.21*i,w=Math.sqrt((r*.64)**2-z*z);
      plane(b,f,u-w,u+w,y+z-.022,y+z+.022,d+.094,zinc);
    }
  });
}
function archedLight(c,f,u,y,w,h,index,frame=chalk){
  const r=w/2,t=y+h-r,b=c.b;
  for(const [radius,offset,col] of [[r+.095,.031,tone(frame,.54)],[r,.051,frame],[r-.083,.073,glass[index%glass.length]]]){
    plane(b,f,u-radius,u+radius,y+r-radius,t,offset,col);
    const p=i=>f.point(u+radius*Math.cos(i*Math.PI/10),t+radius*Math.sin(i*Math.PI/10),offset);
    for(let i=0;i<10;i++)b.face(f.point(u,t,offset),p(i),p(i+1),col);
  }
  plane(b,f,u-r,u+r,t-.036,t+.035,.092,frame);
  plane(b,f,u-.031,u+.031,y+.05,t,.094,frame);
  c.detail(n=>{
    block(n,f,u-r-.086,u+r+.086,y-.088,y+.02,.008,.195,frame);
    if(index%3===2)plane(n,f,u-r+.089,u-.037,y+.1,t-.053,.084,paint('#85837a'));
  });
}
function moulding(c,f,a,b,h,fill=chalk){
  block(c.b,f,a-.09,b+.09,h-.285,h-.17,-.04,.126,tone(fill,.92));
  block(c.b,f,a-.18,b+.18,h-.174,h-.036,-.04,.24,fill);
}
// A transverse ridge dies into the main roof. Its front gable has real depth.
function pediment(c,f,m,span,y,top,d,back,body,roof,edge){
  const b=c.b,p=f.point,l=m-span/2,r=m+span/2;
  const a=p(l,y,d),z=p(r,y,d),tip=p(m,top,d),end=p(m,top,back);
  b.face(a,z,tip,body);
  b.quad(a,z,p(r,y,back),p(l,y,back),tone(body,.81));
  for(const u of [l,r]){
    const outer=p(u+(u<m?-.19:.19),y-.04,d+.16);
    const lower=p(u+(u<m?-.19:.19),y-.04,back);
    b.quad(outer,lower,end,p(m,top,d+.16),roof);
    beam(b,outer,p(m,top,d+.175),.173,.145,edge);
    beam(b,outer,lower,.114,.12,edge);
    c.detail(n=>{
      const length=d-back+.16;
      for(let j=.52;j<length;j+=.62){
        const q=j/length;
        beam(n,mix(outer,lower,q),mix(tip,end,q),.022,.038,tone(roof,.71));
      }
    });
  }
  b.face(p(l,y,back),p(r,y,back),end,body);
  beam(b,tip,end,.149,.105,roof);
}

function portico(c,r){
  const Y=levels(c.at,r).mean,h=4.62;
  const fs=solid(c,r,Y,h,cream,'plaster',.29,'#a78e77');
  const f=fs[6],W=f.length,m=W/2,p=f.point,b=c.b;
  for(const [i,g] of fs.entries()){
    moulding(c,g,0,g.length,h);
    if(i===6)continue;
    const count=i===5||i===7?6:3;
    for(let j=0;j<count;j++){
      const u=g.length*(j+.5)/count;
      if(i===2&&j===1)entry(c,g,u,.29,1.2,2.19,'#7d674e');
      else light(c,g,u,.98,1.12,1.62,2,i+j,chalk,0,true);
    }
    if(i===5||i===7)drain(c,g,.49,.08,h);
  }
  // Continuous hipped U with two valleys, leaving the north court uncovered.
  const roof=paint('#b4b7b4'),e=(u,d)=>p(u,h,d),t=(u,d)=>p(u,h+3.22,d);
  const D=fs[5].length,cut=D-fs[3].length;
  const pts=[e(-.27,.3),e(W+.27,.3),e(W+.27,-D-.27),e(W-fs[0].length-.24,-D-.27),
    e(W-fs[0].length-.24,-cut-.24),e(fs[4].length+.24,-cut-.24),e(fs[4].length+.24,-D-.27),e(-.27,-D-.27)];
  const [a,z,h1,h2,h3,h4,h5,h6]=pts;
  const A=t(5.57,-6.91),B=t(W-5.2,-6.91),C=t(W-5.2,-D+5.2),D1=t(5.57,-D+5.57);
  b.quad(a,z,B,A,roof);b.quad(z,h1,C,B,roof);b.face(h1,h2,C,roof);
  b.quad(h2,h3,B,C,roof);b.quad(h3,h4,A,B,roof);b.quad(h4,h5,D1,A,roof);
  b.face(h5,h6,D1,roof);b.quad(h6,a,A,D1,roof);
  for(const [s,t] of [[A,B],[B,C],[D1,A],[a,A],[z,B],[h3,B],[h4,A],[h1,C],[h6,D1]])
    beam(b,s,t,.11,.106,zinc);
  c.detail(n=>{
    for(let i=.45;i<W;i+=.53){
      const q=Math.min(W-5.2,Math.max(5.57,i));
      beam(n,e(i,.28),t(q,-6.91),.018,.046,zinc);
    }
  });
  for(const side of [-1,1]){
    for(const [j,d] of [3.99,6.92,10.22,13.56].entries())light(c,f,m+side*d,1,1.1,1.61,2,j+(side+1),chalk,0,true);
    const a=m+side*1.88;
    plane(b,f,a-.46,a+.46,.16,3.15,.023,tone(cream,.72));
    plane(b,f,a-.405,a+.405,.16,3.065,.039,tone(cream,.928));
  }
  const y=.217;
  steps(c,f,m,y,4.74,0,2.24);
  block(b,f,m-.97,m+.97,y,2.51,-.04,.099,shadow);
  for(const s of [-1,1]){
    const u=m+s*.435;
    plane(b,f,u-.422,u+.422,y,2.46,.111,s<0?wood:tone(wood,.69));
    c.detail(n=>{
      for(let i=0;i<5;i++)plane(n,f,u-.4+i*.163,u-.381+i*.163,y+.031,2.44,.122,tone(wood,.48));
      block(n,f,m+s*.1-.015,m+s*.1+.015,1.04,1.38,.115,.187,iron);
    });
  }
  for(const d of [-5.55,-2.79,2.79,5.55]){
    const u=m+d;
    block(b,f,u-.4,u+.4,-.59,.33,1.04,1.86,lightStoneColor);
    block(b,f,u-.335,u+.335,.33,3.97,1.11,1.79,trim);
    block(b,f,u-.408,u+.408,3.96,4.075,1.038,1.863,chalk);
    block(b,f,u-.47,u+.47,4.067,4.21,.98,1.92,trim);
    rectHit(c,f,u-.4,u+.4,1.04,1.86);
  }
  block(b,f,m-6.04,m+6.04,4.17,5.33,-.08,1.88,cream);
  block(b,f,m-6.04,m+6.04,4.15,4.27,.92,1.92,tone(cream,.89));
  pediment(c,f,m,12.21,5.32,7.54,1.88,-6.45,cream,roof,trim);
  for(const s of [-1,1]){
    const l=s<0?m-6.17:m+2.26;
    block(b,f,l,l+3.91,5.23,5.38,1.81,2.045,trim);
    beam(b,p(m,7.33,1.95),p(m+s*5.64,5.31,1.95),.108,.099,trim);
  }
  oculus(c,f,m,5.87,1.915,.62,true);
  walk(c,[point(f,m,1.95),point(f,m,12),[2742.55,1942.5]],4.26,'#a9a59b');
}


function club22(c,r){
  const Y=levels(c.at,r).mean,fs=frames(r,Y),[east,south,west,north]=fs;
  const tall=7.94,low=5.25,T=16.85,L=west.length,cut=L-T;
  const wallCol=paint('#e7e5e2'),roof=paint('#95999a');
  const b=c.b;
  for(const [i,g] of fs.entries()){
    wall(c,g,-1.4,.53,i===3?tall:low,wallCol,'plaster','#94877d');
    if(i===0||i===2){
      const split=i===0?T:cut;
      const [l,t]=i===0?[0,split]:[split,g.length];
      surface(c.plaster,g,l,t,low,tall,0,wallCol);
      moulding(c,g,l,t,tall);
      moulding(c,g,i===0?split:0,i===0?g.length:split,low);
      for(const [j,d] of [2.01,4.36,8.42,12.42,14.79].entries()){
        const u=l+d;
        archedLight(c,g,u,4.22,1.34,2.81,j+1);
        light(c,g,u,1.14,1.31,2.05,2,j+3,chalk,0,true);
      }
      for(const d of [l+.26,t-.27])drain(c,g,d,-.18,tall,metal);
      continue;
    }
    moulding(c,g,0,g.length,i===3?tall:low);
  }
  const splitA=point(east,T,0),splitB=point(west,cut,0);
  const joint=wallFrame(splitA,splitB,Y);
  surface(c.plaster,joint,0,joint.length,low,tall,0,wallCol);
  gable(c,[r[0],splitA,splitB,r[3]],Y,tall,2.38,roof,wallCol,1,5.9,.26);
  gable(c,[splitA,r[1],r[2],splitB],Y,low,2.11,zinc,wallCol,0,0,.23);
  for(const [j,u] of [11.76,14.14,16.56].entries()){
    light(c,west,u,1.08,1.31,3.18,2,j+1,chalk);
    for(const h of [2.1,3.17])plane(b,west,u-.58,u+.58,h-.034,h+.035,.112,chalk);
  }
  for(const u of [T+3.2,T+6.1,T+9.04,T+11.93])light(c,east,u,1.19,1.26,2.98,2,1,trim,0,true);
  for(const i of [1.65,4.8,8.04,9.91,13.1,16.28]){
    archedLight(c,north,i,4.26,1.29,2.65,Math.round(i));
    light(c,north,i,1.13,1.21,2.11,2,2,trim,0,true);
  }
  for(const g of [north,south]){
    const m=g.length/2,H=g===north?tall:low;
    for(const d of [-5.6,-2.1,2.1,5.6]){
      block(b,g,m+d-.24,m+d+.24,.12,H-.24,-.03,.183,wallCol);
      block(b,g,m+d-.33,m+d+.33,H-.47,H-.21,.03,.25,trim);
    }
    if(g===north)pediment(c,g,m,12.29,H-.08,H+1.77,.31,-4.79,wallCol,roof,trim);
  }
  // The turquoise entrance opens on the lane. The flight runs along the wall.
  const u=6.18,p=west.point,colour=paint('#528b8d'),hand=paint('#497878');
  const y=.45,inner=u-.94,outer=u+1.16;
  const landing=wallFrame(point(west,inner,1.86),point(west,inner,.02),Y);
  steps(c,landing,.92,y,1.84,0,outer-inner);
  block(b,west,u-.805,u+.805,y,y+2.32,-.06,.074,metal);
  plane(b,west,u-.748,u+.748,y,y+2.26,.091,colour);
  plane(b,west,u-.654,u-.617,y,y+2.23,.113,hand);
  block(b,west,u+.49,u+.54,y+.91,y+1.2,.13,.207,metal);
  block(b,west,inner-.08,outer+.08,y+2.34,y+2.449,-.017,1.98,hand);
  const q=outer+1.76;
  b.quad(p(outer,y+2.41,.003),p(outer,y+2.41,1.97),p(q,y+1.44,1.97),p(q,y+1.44,.003),colour);
  for(const t of [inner+.07,outer-.12,q-.11]){
    const k=t>outer?y+1.5:y+2.38;
    beam(b,p(t,rel(c,west,t,1.72)-.19,1.72),p(t,k,1.72),.073,.075,hand);
  }
  beam(b,p(q,y+1.44,1.97),p(outer,y+2.41,1.97),.087,.097,hand);
  beam(b,p(outer,y+.91,1.72),p(q-.11,y-.02,1.72),.061,.061,hand);
  for(const h of [.43,.92])beam(b,p(inner,y+h,.03),p(inner,y+h,1.72),.049,.056,hand);
  for(const d of [2.48,2.65])beam(b,p(d,rel(c,west,d)-.08,.24),p(d,low+.7,.24),.119,.116,iron);
  for(const h of [.2,2.74,4.77])beam(b,p(2.35,h,.06),p(2.77,h,.31),.108,.09,rust);
  // Two lines visible above the door in July 2013.
  block(b,west,u-.926,u+.926,y+2.77,y+3.65,.012,.09,hand);
  for(const [i,word] of ['ДЛЯ','ВАС'].entries())
    plaque(c,west,u,y+3.39-.36*i,.126,word,1.22,.354,'#eee3cc','#883e31');
  const start=point(west,q+.63,1.03);
  walk(c,[start,[2713,1998],[2710.4,1998.3]],1.34);
}


// 22А. Nine semicircular upstairs windows, the central trio below the gable.
function redRoof(c,r){
  const Y=levels(c.at,r).mean,h=7.14,red=paint('#853632');
  const [end,f,other,rear]=solid(c,r,Y,h,'#f0efeb','plaster',.22,'#a9a39a');
  const m=f.length/2,b=c.b;
  gable(c,r,Y,h,3.38,red,'#5d372e',1,5.23,.42);
  pediment(c,f,m,6.13,h-.12,h+3.37,.218,-6.11,chalk,red,tone(red,.71));
  oculus(c,f,m,h+1.5,.244,.395,false);
  for(const [i,d] of [-9.93,-7.05,-4.51,-1.86,0,1.86,4.51,7.05,9.93].entries()){
    const narrow=Math.abs(d)===1.86;
    archedLight(c,f,m+d,4.26,narrow ? .98 : 1.39,2.02,i+1);
    archedLight(c,rear,m+d,4.26,narrow?.98:1.39,2.02,i+2);
    light(c,rear,m+d,1.17,1.11,1.37,2,i+2);
  }
  for(const [i,d] of [-10.72,-7.12,-4.28,4.4].entries())
    light(c,f,m+d,2.04,1.16,.64,1,i+1);
  for(const d of [-1.85,1.84,7.46,11.74])light(c,f,m+d,1.01,Math.abs(d)<2?.63:.86,1.73,Math.abs(d)>4?2:1,2);
  entry(c,f,m,.28,1.53,2.43,'#465663',0,false);
  entry(c,f,m+9.97,.36,.91,2.24,'#566779',0,false);
  for(const g of [end,other]){
    drain(c,g,.37,-.02,h,paint('#825d49'));
    for(const u of [2.67,6.04,9.49])light(c,g,u,4.23,1.17,1.81,2,2);
  }
  // Low lean-to at the west end, clear of the secondary doorway.
  const l=1.2,t=end.length-.12,s=2.16;
  block(b,end,l,t,-.97,2.83,-.01,s,paint('#aaa498'));
  const p=end.point;
  b.quad(p(l-.13,3.12,0),p(t+.14,3.12,0),p(t+.14,2.82,s+.13),p(l-.13,2.82,s+.13),zinc);
  for(const u of [l,t])b.face(p(u,2.82,0),p(u,3.12,0),p(u,2.82,s),paint('#aaa498'));
  rectHit(c,end,l,t,0,s);
  apron(c,[point(f,-.2,0),point(f,f.length+1.9,0),point(f,f.length+2,8.31),
    [2714.5,2026.4],[2723.6,2021.3],[2737,2031.4]],'#b5ac9c',.06);
  walk(c,[point(f,m,.75),[2724,2034.7],[2719.7,2017.4]],3.26,'#bab0a0',.086);
}

// The western gable, adjoining lower bay and transverse rear roof at 24.
function workshop24(c,r){
  const Y=levels(c.at,r).mean,h=3.57;
  const [rear,east,front,west]=solid(c,r,Y,h,'#d1d4d3','plaster',.43,'#938e83');
  const L=front.length,A=L-11.45,B=west.length-7.96;
  const roof=paint('#918d89'),board=paint('#8c785f');
  const rearSpan=rectangle(front,0,L,-west.length,-B);
  const westSpan=rectangle(front,A,L,-B,0),eastSpan=rectangle(front,0,A,-B,0);
  gable(c,rearSpan,Y,h,1.73,'#736e6b',board,0,0,.178);
  gable(c,westSpan,Y,h,3.18,roof,board,1,0,.315);
  gable(c,eastSpan,Y,h,1.31,'#a8a5a1',board,1,0,.18);
  const m=(L+A)/2;
  c.detail(n=>{
    for(let d=-5.24;d<=5.24;d+=.24){
      const t=3.16*(1-Math.abs(d)/5.725);
      plane(n,front,m+d,m+d+.034,h+.03,h+t,.044,wood);
    }
  });
  light(c,front,m,h+.74,.68,.92,1,1,wood);
  for(const u of [1.97,5.44,8.9,16.7,22.89])light(c,front,u,1.19,1.23,1.34,2,1,wood,0,true);
  for(const u of [3.98,9.79])light(c,west,u,1.14,1.45,1.29,3,2,wood);
  for(const u of [3.22,8.18,13.42,19.33])light(c,east,u,1.28,1.12,.98,2,1,wood);
  for(const u of [4.65,9.96,19.36])light(c,rear,u,1.29,1.26,.95,2,2,wood);
  entry(c,west,B+.95,lowDoor(c,west,B+.95),1.18,2.24,'#905e3d',0,true);
  entry(c,front,11.92,lowDoor(c,front,11.92),1.28,2.24,'#775c42');
  for(const u of [B-1.5,B+3.47]){
    beam(c.b,west.point(u,rel(c,west,u,3.61)-.13,3.61),west.point(u,2.37,3.61),.098,.093,rust);
    beam(c.b,west.point(u,2.37,3.61),west.point(u,2.62,.18),.086,.08,rust);
  }
  beam(c.b,west.point(B-1.5,2.37,3.61),west.point(B+3.47,2.37,3.61),.083,.09,rust);
  walk(c,[point(west,B+.95,.73),point(west,B+.95,3.19),point(west,2.4,3.19),[2753.4,2028.52]],1.05);
  walk(c,[point(front,11.92,.7),[2769.4,2033.65]],1.03);
}

function siteChimney(c,f,u,d,base,cap){
  block(c.b,f,u-.316,u+.316,base,cap,d-.338,d+.338,paint('#a38972'));
  block(c.b,f,u-.37,u+.37,cap-.2,cap-.116,d-.4,d+.4,paint('#b99d7e'));
  block(c.b,f,u-.42,u+.42,cap,cap+.091,d-.42,d+.42,iron);
  c.detail(n=>{
    for(let t=base+.14;t<cap-.21;t+=.125)plane(n,f,u-.318,u+.318,t,t+.017,d+.352,wood);
  });
}
function dormer(c,f,H,m,fill,dish=false){
  const p=f.point,b=c.b,a=m-.91,r=m+.91,D=-2.1;
  block(b,f,a,r,H+.14,H+1.64,-4.67,D,fill);
  block(b,f,a-.139,r+.139,H+1.64,H+1.75,-4.7,D+.193,metal);
  plane(b,f,a+.21,r-.21,H+.8,H+1.54,D+.032,shadow);
  c.detail(n=>{
    for(let i=0;i<6;i++)plane(n,f,a+.21,r-.21,H+.86+i*.114,H+.908+i*.114,D+.057,zinc);
    for(const u of [m-.28,m+.28])block(n,f,u-.028,u+.028,H+.76,H+1.59,D+.04,D+.09,zinc);
  });
  if(dish){
    beam(b,p(m,H+1.69,D-.37),p(m,H+2.27,D-.37),.053,.053,metal);
    pipe(b,[p(m,H+2.14,D-.36),p(m+.09,H+2.19,D-.24)],.449,trim,18,true);
    beam(b,p(m,H+2.04,D-.2),p(m+.24,H+2.17,D+.15),.054,.052,metal);
  }
}
function gardenFence(c,route,H=.95){
  for(let i=1;i<route.length;i++){
    const f=wallFrame(route[i-1],route[i],0),L=f.length,n=Math.ceil(L/2.56);
    const p=(u,h)=>at(c,point(f,u,0),h);
    rectHit(c,f,0,L,-.044,.044);
    for(let j=0;j<=n;j++){
      const a=L*j/n,r=L*(j+1)/n;
      beam(c.b,p(a,-.08),p(a,H+.14),.113,.111,wood);
      if(j===n)break;
      for(const h of [.21,H-.18])beam(c.b,p(a,h),p(r,h),.052,.083,tone(wood,.78));
    }
    c.detail(g=>{
      for(let u=.086;u<L-.11;u+=.18){
        const y=rel(c,f,u),k=Math.round(u*11)%6,top=y+H+.014*(k-2),ink=tone('#887c67',.79+.064*k);
        plane(g,f,u-.062,u+.062,y+.053,top,.028,ink);
        g.face(f.point(u-.062,top,.028),f.point(u+.062,top,.028),f.point(u,top+.063,.028),ink);
      }
    });
  }
}
function bars(c,f,u,y,w,h,rosettes){
  c.detail(n=>{
    const p=(x,z)=>f.point(x,z,.142),light=paint('#a2a5a3');
    const l=u-w/2+.082,r=u+w/2-.08,t=y+h-.073;
    for(let i=0;i<6;i++){
      const x=l+(r-l)*i/6,q=l+(r-l)*(i+1)/6;
      const points=[p(x,y+.07),p(q,t),p(q+.016,t),p(x+.016,y+.07)];
      n.quad(...points,light);
      n.quad(p(q,y+.072),p(x,t),p(x+.018,t),p(q+.018,y+.072),light);
    }
    if(!rosettes)return;
    for(const dx of [-.24,.24])for(const dy of [.33,.66]){
      const xy=(j,radius)=>p(u+dx*w+.141*radius*Math.cos(Math.PI*j/5),y+dy*h+.141*radius*Math.sin(Math.PI*j/5));
      for(let j=0;j<10;j++)n.quad(xy(j,1),xy(j+1,1),xy(j+1,.865),xy(j,.865),light);
    }
  });
}

// No. 30. The paved lane ends at the barred windows of the roughcast building.
function greyHouse(c,r){
  const Y=levels(c.at,r).base,h=6.34,wallCol=paint('#999695');
  const [rear,side,f,end]=solid(c,r,Y,h,wallCol,'stone',.18,'#beb8ac');
  const W=f.length;
  gable(c,r,Y,h,2.71,'#838282',wallCol,0,5.97,.39);
  for(const u of [4.53,W-4.53])siteChimney(c,f,u,-6.73,h+.79,h+2.87);
  dormer(c,f,h,W/2,wood);
  for(const g of [side,end]){
    for(const u of [2.26,4.82,9.36,11.91])for(const y of [.81,3.92])light(c,g,u,y,1.23,1.38,2,2,wood);
    for(const u of [0,g.length-.35])plane(c.b,g,u,u+.36,-1.13,h,.021,trim);
    block(c.b,g,6.94,7.38,-.92,h,-.12,.25,lightStoneColor);
  }
  const us=[3.45,7.54,11.38,15.43,19.32,23.36];
  for(const [j,u] of us.entries()){
    const door=j===1||j===4,w=door?1.09:(j===2||j===3?2.42:1.94);
    for(const y of [.82,3.95]){
      if(door&&y<1){
        entry(c,f,u,lowDoor(c,f,u),1.09,2.06,j===1?'#835139':'#986248',0,false);
      }else{
        light(c,f,u,y,w,1.41,w>2?3:2,j+1,wood);
        plane(c.b,f,u-w/2-.1,u+w/2+.1,y-.108,y+.022,.218,trim);
        bars(c,f,u,y,w,1.41,j>0&&j<5);
      }
      light(c,rear,u,y,w,1.41,w>2?3:2,j+2,wood);
    }
  }
  for(const x of [0,W-.33])plane(c.b,f,x,x+.33,-.97,h,.026,trim);
  const p=f.point;
  beam(c.b,p(.03,2.97,.23),p(W,2.97,.23),.071,.064,rust);
  beam(c.b,p(.03,2.97,.23),p(.03,2.97,6.14),.071,.064,rust);
  beam(c.b,p(.03,2.97,6.14),p(.03,rel(c,f,.03,6.14)-.06,6.14),.088,.088,rust);
  for(let u=.46;u<W;u+=3.6)beam(c.b,p(u,2.97,.02),p(u,2.97,.25),.108,.083,iron);
  walk(c,[[2859.26,2095.4],[2849.1,2094.3],[2824.7,2084.8],[2810.4,2076.6],point(f,2,3.2),point(f,W,3.25)],5.48,'#9e9c94',.072);
}


// Nos. 37 and 38 share their window rhythm, with both sets of entrances on the west.
function brickFlats(c,r,number){
  const upper=number===37,Y=levels(c.at,r).base,h=6.72;
  const fs=solid(c,r,Y,h,upper?'#c8c2b8':'#d6cbb9','brick',.29,upper?'#807e76':'#917e70');
  const [north,east,south,west]=upper?fs:[fs[3],fs[0],fs[1],fs[2]];
  const L=east.length,depth=north.length;
  gable(c,r,Y,h,2.46,upper?'#6e6c67':'#a7aaa8',lightStone,upper?1:0,5.56,.424);
  for(const f of [north,south]){
    const m=f.length/2;
    for(const d of [-1.12,1.12]){
      const u=m+d;
      siteChimney(c,f,m+2.23*Math.sign(d),-1.02,h-.21,h+(upper&&d>0 ? .78 : 1.43));
      for(const y of [1.42,4.72]){
        if(f===north&&(d>0&&y>4||upper&&y<4)){
          surface(c.brick,f,u-.38,u+.38,y,y+.74,.016,y>4?'#a67d61':'#91867a');
          plane(c.b,f,u-.42,u+.42,y+.734,y+.823,.027,wood);
        }else light(c,f,u,y,.67,.72,2,3,d>0?wood:chalk);
      }
    }
    beam(c.b,f.point(.12,.63,.21),f.point(f.length-.12,.63,.21),.061,.065,metal);
    drain(c,f,m+2.37,-.28,h,iron);
  }
  for(const [i,d] of [.072,.166,.293,.383,.463,.537,.617,.712,.846,.933].entries()){
    const x=L*d,narrow=i===4||i===5,modern=upper?i!==5:i<2;
    const s=narrow ? .99 : 2.03;
    for(const [level,y] of [1.03,4.11].entries()){
      const w=level===0?s*.92:s,white=modern||(!upper&&narrow);
      const hu=level===0?1.31:1.56;
      light(c,east,x,y,w,hu,w>1.85?3:2,(i+level*3)%7,white?chalk:wood,0,narrow);
      // У дома 37 решётки видны на северной половине восточной стены.
      if(level===0&&upper&&i<=4){
        for(const v of [y-.132,y+hu+.089])plane(c.b,east,x-w*.64,x+w*.64,v,v+.098,.036,chalk);
        bars(c,east,x,y,w,hu,false);
      }else{
        plane(c.b,east,x-w*.5-.16,x+w*.5+.16,y+hu+.058,y+hu+.187,.018,
          white?lightStoneColor:paint('#a59a88'));
      }
      // Тёмные рамы и две закрытые средние створки на южном конце № 38.
      if(!upper&&level===1&&(i===7||i===8))
        plane(c.b,east,x-w*.15,x+w*.15,y+.1,y+hu-.1,.082,paint(i===7?'#a68462':'#bc9a72'));
      if(level===0&&(i===2||i===7))continue;
      light(c,west,x,y,w,hu,w>1.85?3:2,level+i+3,i%3===0?wood:trim,0,narrow);
    }
  }
  for(const i of [.293,.712]){
    const u=west.length*i,d=upper?5.64:4.81;
    entry(c,west,u,Math.max(.2,lowDoor(c,west,u)),1.4,2.19,'#315a73');
    walk(c,[point(west,u,.86),point(west,u,d)],1.48,'#a9a498');
  }
  dormer(c,east,h,L/2,paint('#8a7765'),!upper);
  dormer(c,west,h,L/2,paint('#867061'));
  for(const f of [west,east]){
    drain(c,f,.64,-.09,h,iron);
    drain(c,f,f.length-.64,-.07,h,iron);
  }
  const gas=paint(upper?'#d5b253':'#796251'),g=upper?L-1.33:1.49,v=3.24;
  beam(c.b,west.point(.3,v,.254),west.point(L-.28,v,.254),.082,.082,gas);
  beam(c.b,west.point(g,v,.25),west.point(g,v,10.08),.095,.092,gas);
  beam(c.b,west.point(g,v,10.08),west.point(g,rel(c,west,g,10.08)-.13,10.08),.082,.085,rust);
  beam(c.b,west.point(g,v,.25),west.point(g,rel(c,west,g,.25),.25),.068,.068,rust);
  for(let u=.5;u<L;u+=4.13)beam(c.b,west.point(u,v,.017),west.point(u,v,.26),.084,.081,iron);
  if(upper){
    plaque(c,north,1.37,2.91,.096,'ул. КАМГЭС 37',1.15,.278,'#295092');
    c.detail(n=>{
      beam(n,north.point(.43,4.49),north.point(.43,4.33,.42),.044,.044,iron);
      block(n,north,.29,.57,4.22,4.32,.23,.56,iron);
      block(n,north,.347,.513,4.116,4.226,.285,.514,lightStoneColor);
    });
    walk(c,[point(west,L-2,5.47),[2835.44,1983.61],[2839.25,1968.53]],2.99,'#aeaa98');
    walk(c,[[2854.21,1972.84],[2852.35,1981.03],[2856.73,1985.85],
      point(east,0,3.83),point(east,L+2.6,3.45),[2842.9,2035.57]],1.075);
    gardenFence(c,[point(north,depth-1.31,3.07),point(east,-3.1,2.39),point(east,L,2.49)],.84);
    // Small water pump beside the northern footpath.
    const a=wallFrame([2853.38,1980.78],[2854.74,1981.08],c.at(2854.04,1981.14));
    block(c.b,a,0,1.36,-.32,.104,-.67,.64,lightStoneColor);
    pipe(c.b,[a.point(.72,.11),a.point(.72,.965)],.084,metal,9,true);
    beam(c.b,a.point(.66,.69),a.point(.23,.66),.089,.076,iron);
    beam(c.b,a.point(.4,1.14),a.point(.78,.91),.049,.057,iron);
  }else{
    plaque(c,east,L-1.19,2.09,.043,'38',.43,.277,'#d8cdb5','#774735');
    // Boiler-room annex and paired flues visible beyond no. 37.
    const u=3.84,y=rel(c,north,u,1.24);
    block(c.b,north,u-1.88,u+1.88,y-.54,y+2.65,-.04,1.95,lightStoneColor);
    block(c.b,north,u-2,u+2,y+2.62,y+2.8,-.09,2.08,iron);
    rectHit(c,north,u-1.88,u+1.88,0,1.95);
    const entrance=wallFrame(point(north,u-1.88,1.95),point(north,u+1.88,1.95),Y);
    entry(c,entrance,1.88,y+.18,1.12,2.11,'#345672',0,false);
    for(const x of [u-.41,u+.04])pipe(c.b,[north.point(x,y+2.72,.64),north.point(x,h+.25,.64)],.098,iron,7,true);
    walk(c,[point(north,u,2.83),[2850.23,2038.29]],1.12);
    walk(c,[[2834.35,2088.76],point(west,-1,5.02),point(west,L+1.11,5.02),[2847.39,2036.04]],1.61,'#a59f8b');
    walk(c,[point(west,-4.3,5.12),[2859.34,2086.61]],.95);
    gardenFence(c,[point(west,5.37,0),point(west,5.37,3.49),point(west,-2.46,3.47),
      point(east,L+2.43,5.14),point(east,2.11,5.22),point(east,2.11,.06)],1.01);
  }
}

// Five vehicle doors and one pedestrian door. The three eastern bays are taller.
function garages(c,r){
  const Y=levels(c.at,r).mean,h=5.09;
  const [f,...sides]=solid(c,r,Y,h,'#cec8b9','stone',.184,'#91877a');
  const b=c.b,L=f.length;
  flat(c,r,Y,h,'#747372',iron,.074);
  block(b,f,0,L,h-.314,h+.042,-.17,.049,paint('#825844'));
  const panels=paint('#a79f91'),top=h-.312;
  const openings=[[3.76,3.83,2.62],[9.62,3.82,2.66],[22.82,3.91,3.41],[28.83,3.91,3.49],[34.85,3.82,3.57]];
  for(let i=0;i<4;i++){
    const y=top-.736*(i+1);
    plane(b,f,0,L,y,y+.05,.034,tone(panels,.62));
    for(let x=2.1+(i%2)*3.15;x<L;x+=6.13)plane(b,f,x,x+.053,y,y+.74,.032,tone(panels,.51));
  }
  for(const [i,[x,w,t]] of openings.entries()){
    const y=Math.max(...[-w/2,0,w/2].map(q=>rel(c,f,x+q,.16)))+.102;
    const a=x-w/2,r=x+w/2,k=t+(i<2?0:.08);
    block(b,f,a-.106,r+.106,y-.18,k+.081,-.041,.103,paint('#4b332b'));
    block(b,f,a-.32,r+.32,k,k+.092,.025,.214,rust);
    for(const s of [-1,1]){
      const center=x+s*w*.25,col=paint((i+(s>0?1:0))%2?'#743e2d':'#663628');
      plane(b,f,center-w/4+.022,center+w/4-.022,y,k,.119,col);
      c.detail(n=>{
        for(const d of [-.218,.218])plane(n,f,center+d*w-.023,center+d*w+.023,y,k,.147,tone(col,.7));
        for(const d of [.14,.5,.83])plane(n,f,center-w*.229,center+w*.229,y+(k-y)*d,y+(k-y)*d+.062,.143,tone(col,.83));
        for(const d of [.23,.82])block(n,f,center+s*.825-.126,center+s*.825+.126,y+(k-y)*d,y+(k-y)*d+.071,.15,.184,iron);
        block(n,f,x+s*.106-.019,x+s*.106+.019,y+.83,y+1.06,.122,.21,metal);
      });
    }
  }
  entry(c,f,17.95,lowDoor(c,f,17.95),.96,1.95,'#77432a',0,false);
  light(c,f,15.79,.73,1.23,1.35,2,4,trim);
  bars(c,f,15.79,.73,1.23,1.35,false);
  plane(b,f,15.32,16.35,3.45,4.01,.077,iron);
  for(const u of [2.43,14.32,33.6])plane(b,f,u,u+1.08,4.126,4.636,.048,paint('#916e52'));
  for(const f of sides)for(const k of [1.78,2.55,3.32,4.09])plane(b,f,0,f.length,k,k+.053,.039,panels);
  const d=point(f,L+1.63,0);
  apron(c,[point(f,-1.2,.01),[2826.91,2096.9],[2836.8,2090.46],[2851.4,2093.19],
    [2859.3,2101.56],point(f,L+1.27,7.51),d],'#b9ae98',.068);
  walk(c,[[2857,2101],[2850,2105],point(f,20.73,6.36)],2.89,'#bfb69e',.089);
}

function station(c,r){
  // The road side is partly screened by saplings. Yard bays are inferred.
  const Y=levels(c.at,r).mean,h=4.64;
  const [end,road,last,yard]=solid(c,r,Y,h,'#b9ab94','brick',.72,'#9c9287');
  flat(c,r,Y,h,'#52525a','#55524c',.092);
  const b=c.b,f=yard;
  for(const g of [end,road,last,yard]){
    block(b,g,0,g.length,h-.56,h-.17,-.02,.109,rust);
    for(let u=.45;u<g.length;u+=5.94)block(b,g,u-.18,u+.18,-1.34,h-.54,-.04,.104,lightStoneColor);
  }
  for(const x of [3.41,9.38,15.29,21.26,27.2])bay(c,f,x,3.98,3.69,'#824b3d');
  entry(c,f,32.34,lowDoor(c,f,32.34),1.14,2.22,'#595c56');
  light(c,f,35.18,.73,1.69,1.48,2,3);
  for(let x=3.5;x<road.length-1;x+=5.95)light(c,road,x,2.37,2.52,.94,4,2,metal);
  for(const x of [3.47,8.32])light(c,end,x,1.24,1.82,1.43,3,4);
  for(let x=1.5;x<f.length;x+=1.34)
    b.quad(f.point(x,h+.012,-.21),f.point(x+.043,h+.012,-.21),
      f.point(x+.043,h+.012,-11.96),f.point(x,h+.012,-11.96),iron);
  apron(c,[point(f,-.85,-.07),point(f,f.length+1,-.07),point(f,f.length+4,10.62),
    point(f,19.2,15.7),point(f,-2.56,12.27)],'#a6967d',.058);
  walk(c,[point(f,f.length-1.6,6.13),point(f,f.length+5.26,1.8),[2980.75,2060.3],[2995.19,2061.9]],4.68,'#b4a58a',.079);
  // A van of the type assigned to the station, with the wheelbase on the slope.
  const v=groundedVehicleFrame(point(f,2.11,9.63),39,1,(x,z)=>c.at(x,z)+.061,
    [[-1.18,.935,.38,.24],[1.21,.935,.38,.24]]);
  const style={paint:'#a54333'};
  drawVehicle(b,'uaz452',v,style);c.detail(n=>drawVehicle(n,'uaz452',v,style,true));
  c.collision.insert([[[-2.19,-.942],[-2.19,.942],[2.13,.942],[2.13,-.942]].map(([x,z])=>xz(v(x,z,0)))]);
}


// Raised walls at no. 19, August 2025. These are holes through both faces,
// with a sill, two jambs and a segmental soffit, rather than dark glazing.
function openArches(c,f,l,r,centres,w,sill,spring,rise,H){
  const p=f.point,col=paint('#c6bfb1'),face=paint('#cbc5ba'),soffit=paint('#837a70');
  const thickness=.36;
  const panel=(l,r,b,t)=>{
    surface(c.plaster,f,l,r,b,t,0,face);
    surface(c.plaster,f,l,r,b,t,-thickness,tone(col,.72));
  };
  let start=l;
  panel(l,r,-1.03,sill);
  for(const u of centres){
    const a=u-w/2,b=u+w/2;
    panel(start,a,sill,H);
    for(const x of [a,b])
      c.b.quad(p(x,sill),p(x,spring),p(x,spring,-thickness),p(x,sill,-thickness),soffit);
    c.b.quad(p(a,sill),p(b,sill),p(b,sill,-thickness),p(a,sill,-thickness),col);
    const arc=(i,d=0)=>p(u-w*.5*Math.cos(Math.PI*i/12),spring+rise*Math.sin(Math.PI*i/12),d);
    for(let i=0;i<12;i++){
      const upper=(i,d)=>p(u-w*.5*Math.cos(Math.PI*i/12),H,d);
      for(const d of [0,-thickness])c.b.quad(arc(i,d),arc(i+1,d),upper(i+1,d),upper(i,d),d?soffit:face);
      c.b.quad(arc(i),arc(i+1),arc(i+1,-thickness),arc(i,-thickness),soffit);
    }
    start=b;
  }
  panel(start,r,sill,H);
  c.b.quad(p(l,H),p(r,H),p(r,H,-thickness),p(l,H,-thickness),col);
}
function construction(c,r){
  const Y=levels(c.at,r).mean,h=7.11,peak=9.73,D=10.71,lower=3.91;
  const [front,east,rear,west]=frames(r,Y),W=front.length,b=c.b,p=front.point;
  const pale=paint('#c8c1b6'),brick=paint('#996a50'),plank=paint('#81644c');
  openArches(c,front,0,W,[4.43,8.8,13.35,17.84],2.23,4.76,6.03,.58,h);
  entry(c,front,W-2.1,lowDoor(c,front,W-2.1),1.57,2.31,'#473d37',0,false);
  for(const u of [2.25,6.95])light(c,front,u,1.23,1.54,1.09,2,2,wood);
  for(const f of [east,west]){
    const x=f===west?f.length-D:0,m=x+D/2;
    openArches(c,f,x,x+D,[m],4.29,4.32,6.03,.982,h);
    const u=f.point;
    for(const s of [-1,1]){
      const edge=m+s*D*.5,q=m+s*.31;
      b.face(u(edge,h),u(q,h),u(q,peak-.18),pale);
      beam(b,u(edge,h),u(q,peak-.15),.205,.255,plank);
      for(const d of [1.04,2.71,4.22])block(b,f,m+s*d-.183,m+s*d+.183,h,h+(peak-h)*(1-d/(D*.5)),-.29,.066,brick);
      beam(b,u(m+s*2.13,4.62,-.102),u(m+s*2.13,6.03,-.102),.19,.27,plank);
    }
    const arc=i=>u(m+2.18*Math.cos(i*Math.PI/12),6.02+1.08*Math.sin(i*Math.PI/12),.025);
    for(let i=0;i<12;i++)beam(b,arc(i),arc(i+1),.173,.203,brick);
    beam(b,u(m,h-.047,-.19),u(m,peak,-.19),.21,.23,brick);
    const [a,z]=f===west?[0,x]:[D,f.length];
    surface(c.brick,f,a,z,-1.04,lower,0,'#ccb79b');
    for(let i=0;i<3;i++)plane(b,f,a+.04,z-.07,lower-.27-i*.46,lower-.23-i*.46,.026,stoneColor);
  }
  // Shallow blue rear roof, with the central part of the site still open.
  surface(c.brick,rear,0,rear.length,-1.02,lower,0,'#cbb89f');
  const inner=wallFrame(point(front,W,-D),point(front,0,-D),Y);
  surface(c.stone,inner,0,inner.length,-1.03,lower+.5,0,lightStone);
  b.quad(p(0,lower+.53,-D),p(W,lower+.53,-D),p(W,lower,-east.length),p(0,lower,-west.length),paint('#43638a'));
  b.quad(p(.12,3.56,-.21),p(W-.14,3.56,-.21),p(W-.14,3.56,-D),p(.12,3.56,-D),paint('#978a79'));
  for(const d of [.31,D-.25]){
    const z=-d-.29;
    for(const x of [.49,3.97,6.7,9.57,12.26,15.19,18.21,21.32,W-.49]){
      const y=d<1?h:lower+.42;
      block(b,front,x-.23,x+.23,y,peak-.12,z-.221,z+.221,brick);
    }
    beam(b,p(.21,peak-.07,z),p(W-.21,peak-.07,z),.129,.137,metal);
    beam(b,p(.16,peak-.84,z-.37),p(W-.18,peak-.84,z-.37),.89,.159,plank);
    beam(b,p(.16,h+.19,z-.49),p(W-.18,h+.19,z-.49),.127,.122,plank);
    c.detail(n=>{
      for(let x=1.4;x<W-3.55;x+=4.07){
        for(const j of [0,1]){
          const t=x+j*2.03;
          beam(n,p(t,3.55,z-.51),p(t,peak-.61,z-.51),.044,.046,metal);
          beam(n,p(t,h+.23,z-.51),p(x+2.03*(1-j),peak-.84,z-.51),.042,.042,metal);
        }
      }
    });
  }
  for(const x of [.12,W-.12]){
    beam(b,p(x,h,-.13),p(x,peak,-D/2),.149,.242,plank);
    beam(b,p(x,peak,-D/2),p(x,h,-D+.12),.149,.242,plank);
  }
  apron(c,[point(front,15,0),point(front,W,0),point(front,W,-9.01),[2701.34,1960.81],
    [2704.2,1946.71],[2699.65,1935.03],[2695.39,1934.18],[2694.28,1944.35],point(front,15,4.34)],'#b2a694',.058);
}


// Retain the gaps between the paths and the line of small trees. These occupy
// otherwise bare strips in the base tree layer, identified in the street views.
export function cityKamdomPrepare(data){
  for(const [x,z,h,k] of [
    [2667,1940,3,6],[2672,1942,2.67,6],[2677,1945,2.8,6],[2680,1944,1.85,6],
    [2731,1926,5.55,2],[2734,1932,2.2,6],[2751,1930,2.06,6],[2758,1936,7.86,1],
    [2764,1941,3.22,6],[2769,1930,5.71,2],[2768,1919,2.01,6],
    [2719,1961,9.43,2],[2724,1951,6.11,1],[2728,1961,7.1,2],[2736,1964,4.99,1],
    [2740,1962,9.6,2],[2735,1971,2.75,6],[2716,1988,7.8,2],[2714,1991,4.1,2],
    [2717.1,1988,2.9,6],[2714.98,2004.9,2.21,6],[2725,2016.45,1.95,6],
    [2745,2014,6.9,1],[2743,2000,4.2,2],[2748,2006,3.8,1],[2751,2015,2.9,6],
    [2752,2010,5.37,2],[2761,2028.43,1.53,6],[2785,2027,2.15,6],[2764,2039,8.9,2],
    [2755,2050,5.2,2],[2757,2055,4.1,2],[2768,2056,10.91,1],[2775,2063,4.1,2],
    [2783,2045,7.3,2],[2802,2049,5.6,2],[2810,2064,3.63,2],[2811,2068,8.3,1],
    [2817.43,2071.25,4.84,2],[2814,2087,3.08,2],[2814,2071,1.56,6],
    [2848.2,1984,9.7,2],[2856.9,1995,2.93,2],[2860,1994,2.33,6],
    [2820,2023,4.67,2],[2832.2,2076,8.77,2],[2838,2082,2.14,6],
    [2854.6,2077,4.3,2],[2857.1,2073,2.09,6],[2861,2063,2.65,6],
    [2862,2060,2.07,6],[2864,2054,2.25,6],[2867,2051,1.67,6],
    [2817,2123,5.77,1],[2864,2133,6.21,2],[2866,2128,3.97,2],
    [2954,2102,4.27,2],[2958,2098,5.87,1],[2961,2095,3.97,2],[2963,2093,3.27,2],
    [2967,2089,5.37,2],[2972,2081,4.76,1],[2976,2075,5.12,2],[2976,2079,3.2,1],
    [2978,2072,2.8,2],[2953,2106,4.35,2],[2960,2100,2.51,6],[2969,2084,2.13,6]
  ])data.trees.push([x,z,h,k,Math.abs(Math.round(x+z))%6]);
}

