// Shops on Заводская and Ермакова. The short entrance recesses, shutters,
// plinths and ramps are separate from the structural walls.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { light, mix, paint, plaque, tone } from './newtown_forms.js';
import { point, rectangle, rel, ribs } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { base, charcoal, clapboard, iron, occupy, on, patch, plot, post, scrub, shellWalls, snow, wires, yardFence } from './city_valeria_forms.js';
import { smakSign, valeriaName, valeriaPrint } from './city_valeria_signs.js';

function shopWindow(c,f,u,y,w,h,trim,panes,blind,display=false){
  const left=u-w/2,right=u+w/2,t=y+h;
  const color=paint(trim),glass=paint(display?'#363f41':'#495558');
  block(c.b,f,left-.087,right+.087,y-.082,t+.21,.018,.092,tone(color,.73));
  plane(c.b,f,left,right,y,t,.105,glass);
  for(const x of [left,right])block(c.b,f,x-.04,x+.04,y,t,.087,.157,color);
  for(const v of [y,t])block(c.b,f,left,right,v-.046,v+.046,.088,.159,color);
  for(let j=1;j<panes;j++){
    const x=left+w*(display ? .303 : j/panes);
    plane(c.b,f,x-.035,x+.035,y,t,.15,color);
  }
  block(c.b,f,left-.134,right+.134,t,t+.18,.096,.261,color);
  block(c.b,f,left-.105,right+.105,y-.08,y-.019,.091,.244,tone(color,.76));
  c.detail(n=>{
    if(display){
      for(let row=0;row<2;row++){
        const v=y+.08+row*.329;
        plane(n,f,left,right,v,v+.044,.114,paint('#aba791'));
        for(let i=0;i<10;i++){
          const x=left+.04+i*(w-.09)/10;
          const col=['#b59268','#ad8074','#857f5b','#a39d87','#728d8b'][(i+3*row)%5];
          plane(n,f,x,x+.118,v+.044,v+.21+.058*Math.sin(i*12+row),.118,paint(col));
        }
      }
    }else if(blind<.5){
      for(let u=left;u<right-.034;u+=.055){
        plane(n,f,u,u+.048,t-.41+.054*Math.cos(9*u),t,.131,tone('#c6c2ab',.88+.08*Math.sin(u*26)));
      }
    }
  });
  if(blind>0){
    const low=t-h*blind;
    plane(c.b,f,left-.02,right+.02,low,t,.173,color);
    c.detail(n=>{
      for(let v=low+.035;v<t;v+=.062)plane(n,f,left,right,v,v+.01,.18,tone(color,.61));
    });
  }
}

function landing(c,f,a,b,out,rise){
  const y=Math.max(...[a,(a+b)/2,b].map(u=>rel(c,f,u,out)))+rise;
  block(c.b,f,a,b,y-.39,y,0,out,paint('#90877a'));
  c.collision.flight?.(f,a,b,out,.2,y,.15,1);
  return y;
}
function valeriaDoor(c,f){
  const u=8.61,outer=.96,frame=paint('#b7d1d5'),yellow=paint('#cf9724');
  const y=landing(c,f,u-1.12,u+1.12,1.03,.217);
  for(const sign of [-1,1]){
    const x=u+sign*.965;
    block(c.b,f,x-.156,x+.156,y,2.87,.02,outer,frame);
    occupy(c,f,x-.156,x+.156,.02,outer);
  }
  block(c.b,f,u-1.106,u+1.106,y+2.094,2.89,.015,outer,frame);
  plane(c.b,f,u-.821,u+.815,y,y+2.124,.053,paint('#25242a'));
  for(const v of [y+.44,y+.81,y+1.18,y+1.55])plane(c.b,f,u-.55,u+.62,v,v+.047,.074,iron);
  for(const x of [u-.765,u+.795])block(c.b,f,x-.057,x+.057,y,y+2.11,outer-.06,outer+.036,yellow);
  block(c.b,f,u-.775,u+.812,y+2.05,y+2.125,outer-.055,outer+.039,yellow);
  block(c.b,f,u-.764,u+.006,y+.025,y+2.08,outer-.058,outer+.036,yellow);
  occupy(c,f,u-.775,u+.006,outer-.058,outer+.036);
  block(c.b,f,u-.76,u+.01,y+.81,y+.85,outer+.038,outer+.072,tone(yellow,.66));
  block(c.b,f,u-.105,u-.054,y+.86,y+1.14,outer+.044,outer+.118,iron);
  block(c.b,f,u+.713,u+.766,y+.08,y+1.98,.114,.93,yellow);
  plaque(c,f,u,2.555,1.004,'Заводская 9А',.897,.211);
  // Timber ramp on the open half of the threshold.
  const a=u-.064,b=u+.844;
  const x=f.point(a,y+.007,1.028),z=f.point(b,y+.007,1.028);
  const w=on(c,f,a,2.52,.077),v=on(c,f,b,2.52,.077);
  c.b.quad(x,z,v,w,paint('#b28962'));
  for(const [A,B]of [[x,w],[z,v]])beam(c.b,A,B,.069,.071,paint('#8c6542'));
  c.detail(n=>{
    for(let t=.09;t<1;t+=.089)beam(n,mix(x,w,t),mix(z,v,t),.017,.016,paint('#886348'));
  });
  const ramp=wallFrame(point(f,a,1.028),point(f,b,1.028),base(f));
  c.collision.flight?.(ramp,0,b-a,.1865,.1865,y+.007,(y+.007+base(f)-w[1])/8,8);
}

export function valeria(c,ring){
  const f=plot(c,ring,0),box=[.05,12.32,-7.31,0],yellow='#ecca31';
  const [face,east,rear,west]=shellWalls(c,f,box,3.12,'#c6c9bf','b',.185,'#813e37');
  lean(c,rectangle(f,...box),base(f),3.1,.23,0,'#787468','#9c9273',.12);
  valeriaPrint(c,face);
  for(const g of [face,east,rear,west]){
    const front=g===face,depth=front ? .237 : .161;
    block(c.b,g,-.17,g.length+.17,2.77,3.57,-.119,depth,paint(yellow));
    block(c.b,g,-.19,g.length+.19,3.54,3.61,-.196,depth+.038,paint('#ac8526'));
    ribs(c,g,3.54,yellow,depth,2.79,.168);
  }
  for(const g of [east,west])ribs(c,g,2.77,'#af514a',0,.19,.242);
  for(const g of [east,west])plane(c.b,g,0,g.length,.182,2.77,.009,paint('#9e4844'));
  shopWindow(c,face,10.93,.88,1.55,1.49,'#d2d6d4',2,.086,true);
  shopWindow(c,face,6.13,.88,1.56,1.49,'#d2d6d4',2,.32,true);
  valeriaDoor(c,face);
  block(c.b,face,7.178,10.046,2.727,3.721,.01,1.037,paint('#80aab6'));
  valeriaName(c,face,8.61,3.217,1.054);
  block(c.b,face,8.48,8.76,3.672,3.797,1.063,1.23,charcoal);
  const bin=rel(c,face,10.42,.68)+.083;
  block(c.b,face,10.24,10.64,bin,bin+.66,.47,.86,paint('#415346'));
  block(c.b,face,10.22,10.66,bin+.593,bin+.668,.45,.88,charcoal);
  occupy(c,face,10.23,10.65,.46,.87);
  // The side addition visible in 2019 is gone in the August 2025 panorama.
  patch(c,f,[[-.25,.04],[12.52,.04],[12.84,2.34],[9.85,2.91],[1.96,2.78],[-.51,2.06]],'#8c8273',.061);
  patch(c,f,[[.82,4.93],[4.02,4.48],[8.71,4.97],[13.35,5.26],[15.89,13.76],[-.13,14.47]],'#a59379');
  patch(c,f,[[-9.4,2.51],[17.7,2.55],[17.63,4.56],[8.98,4.84],[-9.4,4.39]],'#a3967f',.067);
  patch(c,f,[[-2.68,3.48],[-.61,2.53],[-.61,-8.65],[-2.03,-8.05]],'#867b61',.054);
  const lamp=post(c,f,.18,6.68,true),pole=post(c,f,14.51,1.4);
  wires(c,lamp,pole,.37);
  scrub(c,f,[12.54,16.69,-7.3,2.34],.59,114);
  scrub(c,f,[-5.72,-2.87,-7.34,2.27],.83,99);
  scrub(c,f,[-2.02,1.21,4.81,9.62],.35,58);
  scrub(c,f,[1.34,10.12,-12.64,-7.54],.74,123);
}

function smakRoof(c,f,L){
  // The lower course over the shopfront pitches more steeply than the rest.
  const brown=paint('#773f3d'),side=paint('#dbd4bc'),p=f.point;
  const edge=[[.29,2.71],[-.67,3.82],[-5.14,5.48],[-10.21,3.1]];
  const v=(u,i)=>p(u,edge[i][1],edge[i][0]);
  plane(c.b,f,0,L,2.787,3.06,-.032,side);
  plane(c.b,f,0,L,2.787,3.24,-9.905,side);
  for(const u of [0,L]){
    c.b.quad(p(u,2.73,0),v(u,1),v(u,2),v(u,3),side);
    c.b.face(p(u,2.73,0),v(u,3),p(u,2.73,-9.92),side);
  }
  for(let i=0;i<3;i++){
    const a=-.23,b=L+.23;
    c.b.quad(v(a,i),v(b,i),v(b,i+1),v(a,i+1),paint(i?'#89484a':'#94494a'));
    beam(c.b,v(a,i),v(b,i),.113,.123,brown);
    for(const x of [a,b])beam(c.b,v(x,i),v(x,i+1),.134,.113,brown);
    c.detail(n=>{
      for(let u=a+.06;u<b;u+=.145)beam(n,v(u,i),v(u,i+1),.026,.037,brown);
    });
  }
  beam(c.b,v(-.23,3),v(L+.23,3),.112,.116,brown);
}
function stairHouse(c,f,L){
  const p=f.point,low=-1.11,top=-7.52,edge=L+1.49;
  const cover=paint('#e1d9c7'),board=paint('#bcb19c'),ink=paint('#6a413e');
  const roof=d=>2.45+(low-d)*.347;
  const floor=d=>Math.max(.034,roof(d)-2.2);
  const side=(d,h)=>p(edge,h,d);
  c.b.quad(side(low,floor(low)),side(top,floor(top)),side(top,roof(top)),side(low,roof(low)),cover);
  c.b.quad(side(top,floor(top)),side(low,floor(low)),p(L,floor(low),low),p(L,floor(top),top),board);
  c.b.quad(p(L,2.47,low),p(edge+.13,2.47,low),p(edge+.13,roof(top),top),p(L,roof(top),top),ink);
  block(c.b,f,L,edge,2.1,4.57,top-1.26,top,cover);
  block(c.b,f,L,edge+.14,4.55,4.698,top-1.39,top+.069,ink);
  block(c.b,f,L+.02,edge,-.1,2.48,low-.17,low,ink);
  plane(c.b,f,L+.144,edge-.14,.16,2.33,low+.021,paint('#664139'));
  for(const d of [top-1.17,top+.03]){
    beam(c.b,on(c,f,edge-.08,d,-.11),p(edge-.08,2.17,d),.136,.14,iron);
  }
  c.detail(n=>{
    for(let y=.31;y<4.62;y+=.144){
      const a=Math.min(low,low-(y-2.45)/.347),b=Math.max(top,low-(y-.25)/.347);
      if(a>b)beam(n,side(a,y),side(b,y),.017,.018,board);
    }
  });
  occupy(c,f,L,edge,top-1.243,low);
}
function smakEntry(c,g){
  const u=6.53,w=1.93,out=1.39;
  const y=landing(c,g,u-w/2,u+w/2,out+.07,.109);
  const trim=paint('#5a4339'),clad=paint('#dbd3bd');
  for(const s of [-1,1]){
    const a=u+s*w/2;
    block(c.b,g,a-.057,a+.057,y,2.77,0,out,clad);
    block(c.b,g,a-.064,a+.064,y,2.85,out-.091,out+.056,trim);
    occupy(c,g,a-.057,a+.057,.01,out);
  }
  const window=wallFrame(point(g,u+w/2,out),point(g,u+w/2,0),base(g));
  light(c,window,.66,.82,.48,1.01,1,0,'#fbf9ec',.06);
  block(c.b,g,u-.92,u+.92,2.241,2.788,out-.137,out,clad);
  for(const a of [u-.727,u+.727]){
    block(c.b,g,a-.218,a+.218,y,2.29,out-.113,out,clad);
  }
  plane(c.b,g,u-.887,u+.887,y,2.35,.033,paint('#242625'));
  plane(c.b,g,u-.478,u+.48,y+.25,2.013,.06,paint('#3f4849'));
  block(c.b,g,u-.529,u-.481,y,2.29,out-.137,out+.084,trim);
  const hinge=wallFrame(point(g,u-.51,out),point(g,u-1.28,out+.59),base(g));
  block(c.b,hinge,0,hinge.length,y+.017,2.241,-.072,.008,trim);
  plane(c.b,hinge,.051,hinge.length-.053,y+.102,2.16,.012,paint('#685045'));
  block(c.b,hinge,.726,.786,y+.86,y+1.14,-.098,.092,charcoal);
  occupy(c,hinge,0,hinge.length,-.074,.012);
  block(c.b,g,u-1.178,u+1.178,2.739,2.827,-.012,out+.398,trim);
  for(const x of [u-.833,u+.833])beam(c.b,g.point(x,2.82,out+.36),g.point(x,3.399,.011),.028,.024,iron);
  block(c.b,g,u-.91,u+.91,2.821,3.982,out+.207,out+.386,trim);
  smakSign(c,g,u,3.402,out+.402);
}
export function smak(c,ring){
  const f=plot(c,ring,0);
  const [front,south,rear,north]=shellWalls(c,f,[-.62,15.43,-9.92,.018],2.82,'#ddd5be','b',.109,'#7d7466');
  for(const g of [front,south,rear,north]){
    clapboard(c,g,.143,2.82,'#dad1b8',.121);
    block(c.b,g,0,.112,.08,2.809,-.01,.031,paint('#603f35'));
  }
  smakRoof(c,front,front.length);
  stairHouse(c,front,front.length);
  shopWindow(c,front,11.736,1.024,2.775,1.192,'#674c40',3,.048);
  shopWindow(c,front,2.393,.888,1.438,1.39,'#4e4239',1,1);
  smakEntry(c,front);
  const back=[-3.51,-.62,-9.88,-3.72];
  shellWalls(c,f,back,2.46,'#8c8479','b');
  lean(c,rectangle(f,...back),base(f),2.46,.36,1,'#8c6253','#938271',.14);
  patch(c,f,[[-4.9,-.03],[15.52,.04],[17.19,3.25],[12.14,4.364],[3.62,6.53],[-4.28,7.07]],'#ab9f90');
  yardFence(c,f,[17.19,-1.304],[19.41,-1.53],1.61,'#756555');
  yardFence(c,f,[19.41,-1.53],[19.41,-15.98],1.61,'#756555');
  scrub(c,f,[17.64,21.51,-1.18,1.6],1.04,87);
  scrub(c,f,[-8.53,-5.29,-2.42,5.16],.89,124);
}
