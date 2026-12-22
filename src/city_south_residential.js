// The two large plans off Ermak and Izhevskaya have different intersecting
// hips. Corner, valley and ridge positions below are in the street-wall frame.
// Colours, window bays and the number of residential levels are estimates.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,mix,levels,solid,steps,light,drain,trim,metal,shadow} from './newtown_forms.js';
import {slab,face,rect,rel,point,mat,track,occupy,wallLamp,panelDoor,seat} from './city_south_site.js';

const cream='#e8dcc3',wood='#705344',brown='#584134';
const fpost=(c,p,width,h,col)=>{
  const f=wallFrame(p,[p[0]+1,p[1]],c.at(...p));
  const d=width/2;
  slab(c,f,-d,d,-.159,h,-d,d,col);
  slab(c,f,-d-.038,d+.038,h,h+.087,-d-.038,d+.038,'#5f5850');
  occupy(c,rect(f,-d,d,-d,d));
};

// Each facet meets its neighbour at the surveyed valley, without placing
// rectangular roofs over the inner courts.
function roof(c,fs,f,h,slope,nodes,facets,lines,col){
  const p=Object.fromEntries(Object.entries(nodes).map(([k,[x,z,v=0]])=>[k,f.point(x,h+v*slope,-z)]));
  const ink=paint(col);
  facets.forEach(([seq,k])=>{
    const color=tone(ink,k);
    for(let i=2;i<seq.length;i++)c.b.face(p[seq[0]],p[seq[i-1]],p[seq[i]],color);
  });
  for(const seq of lines){
    for(let i=1;i<seq.length;i++)beam(c.b,p[seq[i-1]],p[seq[i]],.156,.129,tone(ink,1.131));
  }
  for(const w of fs){
    const n=w.length;
    slab(c,w,-.274,n+.274,h-.201,h+.019,-.255,.266,tone(col,.692));
    slab(c,w,-.313,n+.313,h-.095,h+.066,.184,.312,col);
    slab(c,w,-.075,n+.075,h-.388,h-.229,-.043,.082,cream);
  }
}

function dormer(c,f,u,h,w,rise,depth,color,wall){
  const x=w/2,top=h+rise,P=f.point,peak=P(u,top,.375),tip=P(u,top,-depth);
  const ridge=paint(color),edge=tone(color,.701);
  const side=k=>P(u+k*x,h-.072,.357);
  c.b.face(P(u-x,h-.138,.117),P(u+x,h-.138,.117),P(u,top,.117),paint(wall));
  for(const k of [-1,1]){
    c.b.face(side(k),peak,tip,ridge);
    beam(c.b,side(k),peak,.145,.158,edge);
    beam(c.b,side(k),tip,.088,.072,edge);
    c.detail(b=>{
      for(let i=1;i<=5;i++)beam(b,mix(peak,side(k),i/6),mix(tip,side(k),i/6),.035,.036,edge);
    });
  }
  beam(c.b,peak,tip,.105,.113,edge);
  light(c,f,u,h+.177,1.163,.897,2,1,brown,.139);
}

function stacks(c,f,h,spec,col){
  for(const [u,v,w,high]of spec){
    const l=u-w/2,r=u+w/2,y=h+high;
    slab(c,f,l,r,h+.758,y,-v-.495,-v+.481,col);
    slab(c,f,l-.08,r+.08,y-.34,y-.24,-v-.566,-v+.554,tone(col,1.138));
    slab(c,f,l-.11,r+.11,y,y+.115,-v-.579,-v+.583,metal);
    for(const s of [-.22,.22])slab(c,f,u+w*s-.123,u+w*s+.123,y+.112,y+.159,-v-.271,-v+.234,shadow);
  }
}

function doorway(c,f,u,y,w,d,col){
  const l=u-w/2,r=u+w/2,t=y+2.833;
  panelDoor(c,f,u,y,1.591,2.332,.068,brown,true);
  steps(c,f,u,y,w-.973,0,d-.204,true);
  for(const x of [l+.222,r-.222]){
    slab(c,f,x-.157,x+.157,-.809,t,d-.309,d+.001,col);
    slab(c,f,x-.206,x+.206,-.852,y+.286,d-.367,d+.057,'#897564');
    slab(c,f,x-.193,x+.193,t-.193,t,d-.337,d+.037,cream);
    occupy(c,rect(f,x-.169,x+.169,d-.331,d+.033));
    wallLamp(c,f,x,y+1.864,d+.002);
  }
  slab(c,f,l-.128,r+.128,t,t+.186,-.094,d+.328,col);
  slab(c,f,l-.168,r+.168,t+.173,t+.254,-.104,d+.362,metal);
}

function casing(c,f,u,y,w,k,col){
  light(c,f,u,y,w,1.792,w>1.61?3:2,k,col,.023,true);
  slab(c,f,u-w/2-.119,u+w/2+.119,y+1.867,y+1.966,-.03,.129,cream);
  c.detail(b=>{
    for(const s of [-1,1]){
      const x=u+w*s/2;
      plane(b,f,x+.089*s-.041,x+.089*s+.041,y-.061,y+1.882,.044,trim);
    }
  });
}

// Two cuts in the existing fence line match the front approach and the drive.
const gate=z=>[875.8+(5261.5-z)*6.4/59.2,z];
const stops=[5251.863,5246.301,5237.241,5232.439];
export function frontGates(data){
  const old=data.fences.find(q=>q[3][0]===875.8&&q[3][1]===5261.5&&q[3][2]===882.2&&q[3][3]===5202.3);
  if(old){
    const [a,b,d,e]=stops.map(gate);
    old[3]=[...e,...old[3].slice(2),...a];
    data.fences.push([...old.slice(0,3),[...b,...d]]);
  }
  // The separate kiosk occupies the north end of the fence at Energetikov 74.
  const key=data.fences.find(q=>q[3].at(-2)===1059.3&&q[3].at(-1)===5215.5);
  if(key)key[3].splice(-2,2,1058.418,5223.8);
  const garden=data.fences.find(q=>q[3][0]===1024.6&&q[3][1]===5204.7&&q[3][2]===1026.9);
  if(garden)garden.splice(0,3,0,1.782,4);
  // Closed garden on three sides. The pair of gates faces Izhevskaya.
  data.fences.push([0,1.563,4,[297.39,3744.768,296.91,3726.281,246.049,3727.428,246.654,3760.98,297.83,3759.842,297.604,3752.269]],
    [0,1.563,4,[297.474,3747.516,297.509,3748.396]]);
}

export function ermak(c,r){
  const Y=levels(c.at,r).hi-.24,h=6.548,col='#bba28a';
  const fs=solid(c,r,Y,h,col,'brick',.537,'#7d6c5e'),f=fs[9];
  const roofMetal='#acb3b5';
  const nodes={A:[0,0],B:[38.51,0],C:[38.52,5.51],D:[42.13,5.44],E:[42.06,24.5],
    F:[28.63,24.51],G:[28.6,18.8],H:[13.25,18.76],I:[13.18,24.48],J:[-.06,24.47],
    S:[6.624,12.15,6.624],L:[6.621,17.86,6.621],M:[31.851,12.139,6.662],
    P:[35.36,12.16,6.708],O:[35.352,17.768,6.715],R:[9.39,9.39,9.39],T:[29.12,9.39,9.39]};
  roof(c,fs,f,h,.37,nodes,[['ABTR',1],['BCMT',.935],['CDPM',1.018],['DEOP',.883],
    ['EFO',.936],['FGPO',.918],['GHSP',.872],['MSRT',.872],['HILS',1.034],
    ['IJL',.871],['AJLS',.922],['ASR',.922]],['ARTB','DPOE','CMT','GPM','FO','HSR','JLS','IL'],roofMetal);
  for(const u of [15.976,22.859])dormer(c,f,u,h,5.685,2.163,5.858,roofMetal,col);
  stacks(c,f,h,[[11.11,9.994,1.508,4.691],[30.27,10.33,1.413,4.678],[34.483,20.116,.717,2.914]],'#766868');
  const windows=[
    [0,[2.631]],[2,[2.269,5.528,9.329,13.46,16.723]],
    [3,[2.446,5.302,8.126,11.009]],[4,[2.878]],[5,[2.42,5.331,10.705,13.38]],
    [6,[2.926]],[7,[2.524,5.27,8.071,10.927]],[8,[2.597,5.775,9.538,13.812,17.166,20.767]],
    [9,[2.039,5.034,8.027,11.236,14.312,16.91,19.461,22.011,24.737,27.69,30.514,33.286,36.36]]
  ];
  for(const [k,us]of windows)for(const [j,u]of us.entries()){
    for(const [floor,y]of [[0,1.01],[1,4.018]]){
      if(k===9&&!floor&&(j<3||j===6))continue;
      casing(c,fs[k],u,y,k===9&&j===6?1.907:k===8?1.646:1.484,3*k+j+floor,cream);
    }
  }
  for(const [k,f]of fs.entries()){
    const n=f.length;
    for(const [y,t]of [[.509,.614],[3.253,3.414]])slab(c,f,-.037,n+.037,y,t,-.063,.082,cream);
    for(const x of [0,n-.399])slab(c,f,x,x+.399,.621,6.197,-.019,.085,'#d6bf9f');
    if(n>7.5)for(const x of [.581,n-.581])drain(c,f,x,.037,h,zincRoof,.177);
  }
  const u=19.461;
  doorway(c,f,u,.473,4.071,1.453,'#d0b89c');
  // Short drive on the south wing, visible from the west through the second gap.
  const a=2.741,b=7.264,x=5.015,y=Math.max(rel(c,f,a,.163),rel(c,f,b,.163))+.105;
  slab(c,f,a-.159,b+.159,y-.298,2.796,.066,.14,'#4d403b');
  face(c,f,a,b,y,2.658,.176,'#745445');
  c.detail(g=>{
    for(let v=y+.312;v<2.611;v+=.354)plane(g,f,a,b,v,v+.031,.187,paint(brown));
    block(g,f,x-.142,x+.142,.813,.874,.177,.239,metal);
  });
  mat(c,rect(f,a-.314,b+.314,0,8.17),'#ab9e8f',.081);
  mat(c,rect(f,u-1.471,u+1.471,0,8.735),'#c8b49e',.078);
  for(const z of stops)fpost(c,gate(z),.39,1.719,'#a1836a');
  // Recessed east terrace with the return wings to either side.
  const back=fs[5];
  doorway(c,back,7.871,.514,3.962,2.008,'#c5b295');
  mat(c,rect(back,1.019,14.269,-.036,6.871),'#bba891',.082);
  track(c,point(back,7.86,6.53),[914.312,5236.362],1.15,'#ab9d83');
  seat(c,back,3.089,.777);
  for(const [lo,hi]of [[8.416,16.295],[23.14,36.881]])mat(c,rect(f,lo,hi,.462,1.321),'#756147',.059);
}
const zincRoof=paint('#767d7b');

export function izhevskaya(c,r){
  const Y=levels(c.at,r).hi-.127,h=6.07,col='#dbccb0',roofColor='#3a4657';
  const fs=solid(c,r,Y,h,col,'plaster',.57,'#746f69'),front=fs[1];
  roof(c,fs,front,h,.478,{A:[0,0],B:[20.52,0],C:[20.48,10.41],D:[14.87,10.36],
    E:[14.8,15.57],F:[-.02,15.52],U:[15.312,5.181,5.181],V:[9.683,5.187,5.187],
    R:[7.427,7.427,7.427],S:[7.427,8.143,7.427]},
    [['ABUV',1],['AVR',1],['BCU',1.04],['CDVU',.911],['VESR',.945],['VDE',.945],['EFS',.894],['FARS',.863]],
    ['AR','BUC','DVU','VRSE','FS'],roofColor);
  const u=8.39;
  dormer(c,front,u,h,4.891,2.092,4.359,roofColor,col);
  stacks(c,front,h,[[3.864,7.751,.767,3.251],[14.851,5.679,.6,3.384]],'#785946');
  for(const [k,spots]of [[0,[2.176,5.364,10.52,13.692]],[1,[2.15,5.137,u,11.852,15.358,18.382]],
    [2,[2.58,5.349,8.161]],[3,[2.763]],[4,[2.697]],[5,[2.571,5.529,9.202,12.357]]]){
    const f=fs[k],n=f.length;
    slab(c,f,-.035,n+.035,3.098,3.234,-.055,.083,'#94775e');
    for(const x of [0,n-.394])slab(c,f,x,x+.394,.561,5.71,-.019,.095,'#997756');
    for(const [j,s]of spots.entries()){
      for(const [level,y]of [[0,1.019],[1,3.885]]){
        if(!level&&((k===1&&s===u)||(k===5&&j===1)))continue;
        light(c,f,s,y,(k===1&&s===u)||k===0?1.835:1.517,1.567,2,k+level+j,brown,.011,true);
        slab(c,f,s-.929,s+.929,y-.131,y-.041,-.023,.149,cream);
      }
    }
    if(n>8)for(const s of [.539,n-.539])drain(c,f,s,.115,h,metal);
  }
  doorway(c,front,u,.579,3.695,1.804,wood);
  const back=fs[5];
  panelDoor(c,back,5.529,.559,1.331,2.202,0,brown,true);
  steps(c,back,5.529,.559,2.383,0,1.384,true);
  seat(c,back,8.493,.956,1.942);
  mat(c,rect(front,u-1.069,u+1.069,0,15.189),'#c6b9a5',.081);
  mat(c,[[297.019,3744.993],[308.685,3742.669],[308.751,3746.058],[297.402,3747.48]],'#b2aa96',.077);
  mat(c,[[285.673,3747.536],[297.518,3748.586],[297.709,3752.197],[285.348,3751.168]],'#afa190',.079);
  mat(c,[[297.42,3748.591],[308.64,3747.232],[308.935,3752.446],[297.597,3752.156]],'#af9f88',.077);
  for(const p of [[297.39,3744.768],[297.474,3747.516],[297.509,3748.396],[297.604,3752.269]])fpost(c,p,.316,1.894,'#9d795c');
  for(const v of [6.373,10.461])mat(c,rect(front,v-.496,v+.531,3.035,14.171),'#77684f',.052);
}
