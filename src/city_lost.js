// Dated street photographs take precedence over the old OSM building type.
// Source views and dates for each site are listed in the city address cards.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { drain, entry, gable, levels, light, pad, paint, plaque, solid, tone } from './newtown_forms.js';
import { feeder, fence, gate, grass, pitch, site, timber, wire } from './city_lost_site.js';
import { chapaeva, embankment, kamges } from './city_lost_remains.js';

const models={
  '401903423':kamges, '232950760':kalinskaya, '401711384':leningradskaya,
  '401321086':luxemburg, '428578498':embankment, '428482288':sadovaya,
  '400868913':beregovaya, '430106957':chapaeva
};
export const cityLostIds=new Set(Object.keys(models));
export const cityLostOpen=new Set(['401903423','428578498','430106957','400868913']);
export function cityLostModel(c,key,r){models[key](c,r);}

export function cityLostPrepare(data){
  // Shorten just the last bay of the shared line. The new burgundy gate
  // follows the same endpoints but has a separate, open pedestrian wicket.
  for(const row of data.fences){
    const p=row[3],i=p.length-4;
    if(i>=2&&p[i]===-4470.7&&p[i+1]===698.5&&p[i+2]===-4461.5&&p[i+3]===702.6)p.splice(i+2);
    if(p[0]===885.4&&p[1]===700.2&&p[i+2]===915.8&&p[i+3]===661.8){
      // Timber boards at the corner of Beregovaya and Zhukovskogo.
      row[0]=1;row[1]=1.67;row[2]=2;
    }
  }
  function plant(a,b,items){
    const f=wallFrame(a,b,0);
    for(const [u,v,h,kind=6,shade=0]of items){
      const [x,,z]=f.point(u,0,-v);
      data.trees.push([x,z,h,kind,shade]);
    }
  }
  plant([2713.9,1924.9],[2686.5,1919.5],[
    [1.72,-3.49,3.12,6,3],[2.4,-2.1,2.56],[1.15,-2.25,5.6,5,1],[4.58,-2.84,1.85,6,1],
    [6.3,-3.42,1.6,6,4],[12.72,-2.7,1.86,6,1],[14.38,-3.45,2.21],[16.32,-3.12,3.07,5,2],
    [17.36,-1.78,2.15,6,2],[21.93,-3.18,2.63,6,1],[23.5,-2.19,4.12,5,4],
    [25.64,-3.02,2.48,6,2],[27.75,-2.55,1.54],[28.94,4.8,4.8,5,1],[29.7,7.41,2.2,6,1],
    [3.12,8.13,1.41,6,1],[15.13,1.74,1.84,6,3],[26.22,10.37,2.13]
  ]);
  plant([-4461.3,702.7],[-4447.1,710.6],[
    [1.7,.96,3.57,5,3],[2.97,.29,1.43,6,2],[5.3,-.51,.91],[7.76,2.33,1.31,6,3],
    [15.9,-.41,1.76,6,1],[16.94,.87,4.77,5,2],[16.9,2.66,2.43,6,3],[6.02,9.48,1.75]
  ]);
  plant([-6559.7,81.9],[-6561.4,72.9],[
    [.35,2.08,1.28],[2.67,8.46,4.1,5,1],[6.02,4.09,2.53,5,3],[8.65,3.11,3.6,5,2],
    [8.61,-.47,1.82],[9.86,-3.14,2.31,6,1],[10.74,6.43,5.32,5,1],[4.28,11.65,4.67,5,3]
  ]);
  plant([-1831.6,1037],[-1825.1,1041.8],[[9.64,-2.54,12.2,2,1],[10.86,1.67,2.25],[7.14,-.67,1.08]]);
  plant([902,670.4],[902.6,661.1],[[1.9,-3.84,2.58,5,1],[2.32,-2.11,1.94,6,3],[6.72,-4.65,1.26]]);
}

export function cityLostKeepTree(x,z){
  // The extension on Leningradskaya and the clear vegetable garden between
  // the west gable and the bridge on Beregovaya are visible from the lane.
  if(x>892&&x<900&&z>658.1&&z<672&&(x<897||z<665))return false;
  return x!==-1828.8||z!==1051.6;
}

function kalinskaya(c,r){
  // July 2013: a blind end on the lane, a five-panel opening, three
  // upstairs lights on the garden side, only two on the river side.
  const s=site(c,r,3),fs=solid(c,r,s.y,5.7,'#c4beb2','brick',.53,'#91614b');
  const f=fs[3],rear=fs[1];
  for(const w of fs){
    plane(c.b,w,0,w.length,2.97,3.12,.015,paint('#a29c91'));
    plane(c.b,w,0,w.length,3.12,5.68,.011,paint('#d6cfc0'));
    c.detail(n=>{
      for(let i=0;i<10;i++){
        const h=3.12+i*.255;
        plane(n,w,0,w.length,h,h+.018,.018,paint('#b8b5a9'));
        for(let u=i%2?.29:.57;u<w.length;u+=.58)plane(n,w,u-.013,u,h,h+.245,.018,paint('#bbb6aa'));
      }
    });
  }
  for(const [i,u]of [3.32,8.11,13.28].entries())light(c,f,u,3.69,i===2?1.31:2.15,1.62,i===2?2:3,i,'#ece7d9');
  for(const u of [1.83,5.45])light(c,rear,u,3.72,1.35,1.58,2,1);
  light(c,f,7.81,1.05,4.08,1.49,5,4);
  entry(c,f,1.63,.53,1.08,2.06,'#484a4c',0,false);
  entry(c,f,13.43,.53,1.06,2.06,'#574638',0,false);
  gable(c,r,s.y,5.73,1.46,'#614743','#b1a28d',3,0,.24);
  drain(c,f,.33,.53,5.79);
  const shed=s.box(10.56,15.77,-8.08,-2.61),Y=levels(c.at,shed).base;
  const w=solid(c,shed,Y,2.48,'#987354','plaster',.22);
  c.collision.insert([shed]);
  for(const q of w)timber(c,q,.22,2.48,'#987354');
  entry(c,w[3],2.27,.22,1.43,2.02,'#684b39',0,false);
  gable(c,shed,Y,2.5,.78,'#674d4d','#97806a',1,0,.19);
  fence(c,s,[.89,-3.2],[1.54,-11.67],1.36,'#807668',.86);
  pad(c,s.box(-.67,2.21,-2.92,-1.21),'#a69880');
  grass(c,s,[1.18,-3.25],[1.83,-11.36],32,.43,.49);
}

function leningradskaya(c,r){
  // A small timber front and blue side vestibule on the old street view.
  // The later overhead views show a longer silver roof running into the plot.
  const s=site(c,r,0),{P}=s;
  const body=[r[0],r[1],s.pt(8.02,9.94),s.pt(-.08,9.94)];
  const fs=solid(c,body,s.y,3.23,'#8f6851','plaster',.42,'#7f746a');
  c.collision.insert([s.box(-.05,8.02,5.52,9.93)]);
  for(const f of fs){
    timber(c,f,.43,3.23,'#88654f');
    plane(c.b,f,0,f.length,1.53,1.58,.023,paint('#6c4f3d'));
  }
  light(c,fs[0],4.93,1.16,1.18,1.49,2,3,'#e6e6d9',0,true);
  for(const u of [2.19,7.18])light(c,fs[1],u,1.13,1.16,1.47,2,1,'#e6e6d9',0,true);
  light(c,fs[2],3.1,1.14,1.23,1.47,2,4);
  light(c,fs[3],2.28,1.16,1.19,1.47,2,1);
  gable(c,body,s.y,3.27,2.3,'#818483','#735342',1,0,.3);
  light(c,fs[0],4.04,3.78,.81,.86,2,2,'#b6ae99');
  const porch=s.box(-2.17,.02,.58,5.01);
  c.collision.insert([porch]);
  const fp=solid(c,porch,s.y,2.6,'#76695c','plaster',.19);
  for(const f of fp)timber(c,f,.19,2.6,'#76695c');
  light(c,fp[3],3.28,1.32,1.16,.84,3,0,'#9c9682');
  entry(c,fp[3],1.54,.28,.91,1.96,'#588093',0,false);
  pitch(c,P(-2.36,.39,2.58),P(-2.36,5.19,2.58),P(.063,.39,2.97),P(.063,5.19,2.97),'#726c67');
  for(const v of [.58,5.01])c.b.face(P(-2.17,v,2.58),P(.02,v,2.58),P(.02,v,2.97),paint('#6d6157'));
  fence(c,s,[-6,-6.98],[-4.69,-6.85],1.1);
  fence(c,s,[-2.83,-6.66],[1.52,-6.32],1.09);
  fence(c,s,[7.06,-4.79],[10.92,-4.35],1.12);
  fence(c,s,[10.92,-4.35],[10.94,5.43],1.12);
  grass(c,s,[.32,-1.12],[8.36,-1.04],48,.81,.68);
  grass(c,s,[-2.39,-6.22],[1.56,-5.83],20,.83,.48);
}

function luxemburg(c,r){
  // Retain both the old L and the shared boundary with the garage to
  // the south. The long roof is now visible where only walls stood in 2013.
  const s=site(c,r,6),{P}=s,a=s.pt(12.414,11.26);
  const main=[r[6],r[0],a,r[5]],wing=[r[4],a,r[2],r[3]];
  const f=solid(c,main,s.y,3.45,'#d7ccba','plaster',.56,'#96816d');
  const side=solid(c,wing,s.y,2.83,'#bcab91','brick',.56);
  for(const [i,u]of [4.02,8.54].entries())light(c,f[0],u,1.22,1.75,1.53,3,i);
  for(const u of [2.08,5.8])light(c,f[3],u,1.29,1.48,1.43,2,3);
  entry(c,f[3],8.98,.47,1.08,2.07,'#695946');
  light(c,f[1],8.73,1.28,1.3,1.46,2,1);
  light(c,f[2],10.01,1.23,1.24,1.37,2,4);
  for(const [i,u]of [2.01,5.82].entries())light(c,side[2],u,1.16,1.21,1.16,2,i);
  entry(c,side[3],2.65,.36,1.05,2.03,'#755744',0,false);
  gable(c,main,s.y,3.46,2.38,'#8d827a','#b9a080',0,0,.19);
  light(c,f[3],5.64,3.89,.72,.93,1,4,'#c4b698');
  pitch(c,P(4.25,16.7,2.81),P(12.62,16.7,2.81),P(4.25,11.21,3.24),P(12.62,11.21,3.24),'#79716a');
  for(const x of [4.43,12.405])c.b.face(P(x,11.26,2.81),P(x,16.58,2.81),P(x,11.26,3.24),paint('#b1a38e'));
  for(const x of [.3,12.09])drain(c,f[0],x,.38,3.5);
  fence(c,s,[-4.58,3.66],[-4.64,-2.81],1.41,'#938373',.82);
  gate(c,s,[-4.64,-2.81],[-3.02,-2.81],1.48,'#6d5e4f');
  fence(c,s,[-1.29,-2.81],[12.23,-2.63],1.22,'#8b7864',.75);
  pad(c,s.box(-2.84,-1.51,-4.31,3.13),'#aa9e89');
  grass(c,s,[-.85,-2.04],[11.83,-1.83],41,.41,.63);
}

function sadovaya(c,r){
  // The formwork on the 2013 corner is followed by a silver gable and
  // a lower attached strip on the west side in both later overhead views.
  const s=site(c,r,2),{P}=s;
  const fs=solid(c,r,s.y,3.57,'#c4ac85','plaster',.54,'#928878');
  for(const f of fs){
    plane(c.b,f,0,f.length,.54,.76,.021,paint('#995e44'));
    c.detail(n=>{for(let i=.87;i<3.49;i+=.184)plane(n,f,0,f.length,i,i+.021,.014,paint('#a88c6d'));});
  }
  gable(c,r,s.y,3.61,2.22,'#95a3ae','#9b8061',2,0,.34);
  for(const [k,list]of [[2,[2.08,5.21,8.54]],[1,[2.11,5.67,8.88]],[0,[2.08,8.14]]]){
    for(const [i,u]of list.entries())light(c,fs[k],u,1.38,1.51,1.53,2,i+k);
  }
  light(c,fs[1],5.46,4.05,1.15,1.02,2,4);
  drain(c,fs[2],.21,.49,3.62);
  const porch=s.box(10.98,14.67,.4,10.73);
  c.collision.insert([porch]);
  const side=solid(c,porch,s.y,2.86,'#bca482','plaster',.38);
  for(const f of side)timber(c,f,.38,2.86,'#b59e80');
  pitch(c,P(14.93,.18,2.83),P(14.93,10.94,2.83),P(10.92,.18,3.49),P(10.92,10.94,3.49),'#a1abb1');
  for(const v of [.4,10.73])c.b.face(P(14.71,v,2.84),P(10.96,v,2.84),P(10.96,v,3.5),paint('#b29570'));
  light(c,side[0],1.79,1.25,1.49,1.16,2,4);
  entry(c,side[1],2.08,.43,1.03,2.02,'#594a3b');
  light(c,side[1],5.08,1.24,1.12,1.15,2,3);
  const f=side[1];
  block(c.b,f,6.5,9.96,-.24,2.52,-.03,.11,paint('#68584d'));
  for(const x of [6.57,8.245]){
    block(c.b,f,x,x+1.644,-.11,2.44,.092,.147,paint('#91857a'));
    c.detail(n=>{for(let u=x+.05;u<x+1.62;u+=.163)plane(n,f,u,u+.021,.05,2.43,.16,paint('#786a59'));});
  }
  for(const v of [7.08,9.01])pad(c,s.box(14.66,21.41,v,v+.56),'#ad9a7e');
  pad(c,s.box(14.71,21.43,1.98,3.12),'#b2a389');
  fence(c,s,[.24,-.97],[18.43,-.96],1.09,'#c3b297',.8);
  fence(c,s,[18.43,-.96],[18.42,1.71],1.14,'#c3b297',.8);
  fence(c,s,[18.42,3.31],[18.42,6.17],1.14,'#c3b297',.8);
  fence(c,s,[18.42,10.35],[18.42,14.8],1.14,'#c3b297',.8);
  grass(c,s,[18.73,10.65],[18.88,15.22],22,.42,.43);
}

function beregovaya(c,r){
  // The low grey block addition faces Zhukovskogo. The log end with
  // the broad six-light mansard is at the opposite end, towards the bridge.
  const s=site(c,r,3),{P}=s,Y=s.y;
  const main=s.box(0,9.32,0,9.1),wing=s.box(2.17,9.29,9.1,13.23);
  c.collision.insert([main]);
  c.collision.insert([wing]);
  const fs=solid(c,main,Y,3.58,'#5c4b40','plaster',.49,'#756656');
  for(const f of fs)timber(c,f,.49,3.58,'#5e4e43',true);
  for(const [k,list]of [[0,[3.12,6.23]],[1,[4.37,7.13]],[3,[6.37]]]){
    for(const [i,u]of list.entries())light(c,fs[k],u,1.23,k===1?1.08:1.34,1.55,2,k+i,'#eee6d4');
  }
  plaque(c,fs[1],1.63,3.02,.083,'ул. Береговая   1',1.54,.27);
  c.detail(n=>{
    for(let i=0;i<13;i++)block(n,fs[1],6.24,6.44,.51+.226*i,.716+.226*i,.025,.174,tone('#806852',.97+.15*Math.cos(i)));
  });
  entry(c,fs[2],8.19,.42,1.02,2.01,'#725b42',0,false);
  const roof='#9a3835';
  for(const [u,j]of [[-.23,1.08],[9.55,8.24]]){
    pitch(c,P(u,-.4,3.43),P(u,9.36,3.43),P(j,-.4,6.47),P(j,9.36,6.47),roof);
    pitch(c,P(j,-.4,6.47),P(j,9.36,6.47),P(4.66,-.4,7.89),P(4.66,9.36,7.89),roof);
  }
  for(const x of [0,9.32]){
    c.b.quad(P(x,0,3.56),P(x,9.1,3.56),P(x,9.1,3.96),P(x,0,3.96),paint('#664832'));
  }
  for(const v of [0,9.1]){
    const color=paint(v?'#938776':'#b16d48');
    c.b.quad(P(-.23,v,3.43),P(9.55,v,3.43),P(8.24,v,6.47),P(1.08,v,6.47),color);
    c.b.face(P(1.08,v,6.47),P(8.24,v,6.47),P(4.66,v,7.89),color);
  }
  block(c.b,fs[0],.04,9.28,3.39,3.7,-.117,.163,paint('#906540'));
  for(const [i,u]of [3.036,6.284].entries())light(c,fs[0],u,4.06,3.21,2.15,3,i+3,'#faf3df');
  block(c.b,fs[0],5.1,5.68,6.89,8.32,-4.06,-3.42,paint('#a05734'));
  block(c.b,fs[0],5.04,5.74,8.27,8.39,-4.12,-3.36,paint('#61564e'));
  const w=solid(c,wing,Y,3.38,'#938c7e','plaster',.15);
  entry(c,w[1],2.7,.31,1.04,2.03,'#513a2f',0,false);
  for(const f of w)c.detail(n=>{
    for(let i=0;i<14;i++){
      const h=.16+i*.229;
      for(let u=i%2?-.22:0;u<f.length;u+=.46){
        const col=tone('#827f74',.982+.089*Math.sin(u*4.33+i*1.43));
        plane(n,f,Math.max(0,u),Math.min(f.length,u+.441),h,h+.208,.018,col);
      }
    }
  });
  pitch(c,P(1.72,13.63,3.3),P(9.68,13.63,3.3),P(1.72,9.05,4.94),P(9.68,9.05,4.94),roof);
  for(const u of [2.17,9.29])c.b.face(P(u,13.23,3.38),P(u,9.1,3.38),P(u,9.1,4.93),paint('#8b7f68'));
  for(const v of [12.71,12.99]){
    const h=3.45+(13.63-v)*.358;
    beam(c.b,P(3.28,v,h),P(8.94,v,h),.043,.052,paint('#673e33'));
    for(let u=3.5;u<9;u+=1.36)beam(c.b,P(u,v,h-.19),P(u,v,h),.055,.054,paint('#56342e'));
  }
  fence(c,s,[.04,13.19],[.17,11.74],1.66,'#ac875b',.97);
  pad(c,s.box(.44,1.74,9.3,14.83),'#a29278');
  grass(c,s,[2.32,13.73],[9.12,13.67],36,.25,.42);
  grass(c,s,[13.94,12.39],[13.92,-8.84],85,.42,.57);
  const pole=feeder(c,s,15.36,13.89,7.31);
  wire(c,pole,P(8.77,8.66,5.12),.39);
  beam(c.b,P(8.77,8.66,5.12),P(9.42,8.66,3.31),.04,.04,paint('#57453a'));
}
