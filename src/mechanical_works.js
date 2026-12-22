import { block,plane,wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { worksAxis as M,depotAxis as D } from './mechanical_ground.js';
import { mix,paint,tone,solid,frames,levels,gable,flat,entry,light,metal,trim,shadow } from './newtown_forms.js';
import { fill,word,poly,printPanel,sign,enamel,guard,barrier,drainpipe } from './old_street_art.js';
import { body,boxRing,cap,sheet,sill,paneRows,rolling,openBay,splitGate,door,bow,blower,leafFence,bone,warm,brown,yellow,dark,oxide } from './mechanical_walls.js';
function barrel(c,r,base,wall,rise,color,face,capColor=color){
  // Ribbed metal roof, with a separate end cap at each end of the arch.
  const b=c.b,all=solid(c,r,base,wall,face,'plaster',Math.min(.372,wall-.04),'#898173');
  const [a,d,q,p]=r,f=all[0],length=f.length,n=20;
  const arch=(i,t)=>{
    const alpha=i*Math.PI/n,part=(1-Math.cos(alpha))*.5;
    const [x,z]=mix(mix(a,d,t),mix(p,q,t),part);
    return [x,base+wall+rise*Math.sin(alpha),z];
  };
  for(const t of [0,1]){
    const [x,z]=mix(t?d:a,t?q:p,.5);
    const centre=[x,base+wall-.01,z];
    for(let i=0;i<n;i++)b.face(centre,arch(i,t),arch(i+1,t),paint(capColor));
    for(let i=0;i<n;i++)beam(b,arch(i,t),arch(i+1,t),.084,.119,tone(color,.76));
  }
  for(let i=0;i<n;i++){
    b.quad(arch(i,0),arch(i,1),arch(i+1,1),arch(i+1,0),tone(color,1-.012*(i%3)));
    if(i===0||i===n-1||i===8||i===12)beam(b,arch(i,0),arch(i,1),.054,.058,tone(color,.67));
  }
  c.detail(m=>{
    const tint=tone(color,.847);
    for(let j=.187;j<length;j+=.432)for(let i=0;i<n;i++)
      beam(m,arch(i,j/length),arch(i+1,j/length),.032,.04,tint);
  });
  return all;
}
export function motorOil(c,[r]){
  const b=c.b,col=paint('#dbb846');
  const o=body(c,r,3.724,'#d2cdbc','plaster',.29);
  gable(c,r,o.y,o.h,2.76,'#b0ada5',col,1);
  for(let i=0;i<4;i++){
    const f=o.sides[i];
    const end=i%2===0;
    if(i===2){
      plane(b,f,-.022,f.length+.022,.053,o.h,.037,col);
      sheet(c,f,.294,o.h,col,0,f.length,.756,false,.058);
      splitGate(c,f,6.13,3.346,2.961,'#356342',.106,true);
      sign(c,f,6.157,3.272,.225,'МАСЛОМАГ',3.989,.454,'#b65c1e');
      for(const side of [-1,1]){
        beam(b,f.point(6.12,5.621,.105),f.point(6.12+side*4.39,3.07,.105),.105,.106,brown);
        beam(b,f.point(6.12+side*4.39,3.07,.105),f.point(6.12+side*4.39,.06,.105),.105,.106,brown);
      }
      enamel(c,f,1.43,2.89,'МЕХАНИЧЕСКАЯ','1');
      continue;
    }
    if(end){rolling(c,f,6.32,3.52,2.85);continue;}
    sheet(c,f,.29,3.723,'#d2cdbc',.04,f.length-.04,.635,false);
    block(b,f,-.083,f.length+.082,2.75,3.726,-.024,.15,paint('#283e70'));
    for(const u of [5.83,19.947])sill(c,f,u,.92,.96,1.446,2,4,metal,true);
  }
  const f=o.sides[3],t=f.length;
  block(b,f,t-9.644,t+.07,-.086,3.79,-.104,.171,paint('#424344'));
  block(b,f,t-9.179,t-.294,2.472,3.523,.168,.182,paint('#353536'));
  const enter=t-6.788;
  sign(c,f,t-4.895,3.081,.234,'М А С Л О М А Г',8.73,.839,'#794033','#f7dbc5');
  door(c,f,enter,'#81322f',1.015,true,.132,.192);
  block(b,f,t-4.471,t-1.753,.401,2.591,.171,.285,oxide);
  light(c,f,t-3.113,.585,2.258,1.856,2,2,bone,.302);
  for(let k=0;k<3;k++)plane(b,f,t-4.117+.66*k,t-3.536+.66*k,.767,1.334,.41,paint(k===1?'#bc9441':'#973126'));
}
export function archFirst(c,[ring]){
  const r=[ring[3],ring[0],ring[1],ring[2]];
  const y=levels(c.at,r).base;
  const sides=barrel(c,r,y,1.32,4.334,'#c3ac79','#bfb086','#c9b389'),f=sides[0];
  for(const u of [9.37,18.92,26.938]){
    block(c.b,f,u-1.647,u+1.646,1.15,2.964,-.467,.147,paint('#b9a467'));
    light(c,f,u,1.287,2.94,1.583,3,3,bone,.159);
  }
  splitGate(c,sides[1],5.2,4.471,3.351,'#736043');
}
export function archStore(c,[ring]){
  const r=[ring[3],ring[0],ring[1],ring[2]];
  const y=levels(c.at,r).base;
  const sides=barrel(c,r,y,1.417,5.366,'#c2bfb0','#aaa690','#b2b2a1');
  openBay(c,sides[3],8.41,4.39,3.483,metal,.206);
  sign(c,sides[3],8.561,4.932,.148,'МЕТАЛЛОБАЗА',8,.751,'#e0d1ac','#a4281c');
  for(const u of [3.98,10.707,17.24,23.87])sill(c,sides[0],u,.587,2.19,.82,3,2);
  splitGate(c,sides[1],7.04,4.53,3.72,'#645347',.117,true);
}
export function tyres(c,[main,extra]){
  const y=levels(c.at,main).base;
  const [f,r,,l]=barrel(c,main,y,2.703,4.501,'#c2bfb2','#c7c4b0','#b3aea1');
  for(const [i,u]of [7.95,11.54,18.71,22.604].entries())sill(c,f,u,1.044,2.593,1.406,3,i,bone);
  for(const [j,t]of ['VIANOR','ШИНЫ        ДИСКИ        ШИНОМОНТАЖ        МАСЛА'].entries()){
    const u=15.135;
    sign(c,f,u,5.97-j*1.125,.365,t,j?17.729:8.254,j?.568:1.163,'#d2c6ab','#ad371f');
    block(c.b,f,u-2.488,u+2.472,5.662-j*1.124,5.743-j*1.126,-3.64,.351,metal);
  }
  door(c,f,15.179,'#2a4466',1.357,true,.319);
  const o=body(c,extra,3.289,'#ad9f87');
  cap(c,o);
  block(c.b,f,13.849,16.492,2.673,2.818,.01,1.656,bone);
  for(const u of [13.963,16.352])block(c.b,f,u-.062,u+.082,-.167,2.73,1.337,1.467,metal);
  splitGate(c,r,7.21,4.925,4.113,'#67584c',.106,true);
  sign(c,r,7.35,5.132,.239,'ШИНОМОНТАЖ',7.979,.634,'#23527c','#ebd087');
  rolling(c,l,7.144,4.91,3.598);
}


function yellowWorks(c,r,y){
  const yellow=paint('#eccc56'),red=paint('#be302c');
  const {h,f,sides}=body(c,r,8.947,yellow,'plaster',1.5,red,y);
  cap(c,{h,r,y},'#777a77','#843430');
  for(const side of sides){
    const length=side.length;
    block(c.b,side,-.086,length+.103,7.557,h+.035,-.01,.11,red);
    block(c.b,side,-.171,length+.182,h+.019,h+.136,-.052,.217,tone(red,.654));
    sheet(c,side,1.497,7.546,yellow,0,length,.156,false,.029);
    sheet(c,side,7.626,h,red,0,length,.156,false,.132);
  }
  for(let k=0;k<5;k++)sill(c,f,3.16+6.081*k,4.892,1.955,2.428,2,k,bone,true);
  for(const x of [4.327,24.19]){
    block(c.b,f,x-2.357,x+2.356,-.069,3.43,-.167,.144,red);
    block(c.b,f,x-2.11,x+2.104,.107,3.184,.139,.206,bone);
    for(const side of [-1,1]){
      for(const t of [1.582,.506]){
        const u=x+side*t;
        plane(c.b,f,u-.477,u+.479,.238,2.277,.218,paint('#394448'));
        plane(c.b,f,u-.474,u+.472,2.356,3.083,.22,paint('#59625e'));
      }
      block(c.b,f,x+.102*side-.024,x+.102*side+.025,.931,1.375,.223,.329,metal);
    }
    block(c.b,f,x-2.08,x+2.04,-.255,.123,0,.435,paint('#988d75'));
  }
  for(let k=0;k<4;k++)sill(c,sides[2],4.427+6.41*k,5.26,1.984,1.763,3,k);
  for(const u of [6.71,17.16,24.924])splitGate(c,sides[2],u,4.473,4.314,'#63564c',.102,true);
}
export function workshop(c,[old,lower]){
  const b=c.b;
  const y=levels(c.at,lower).base;
  const cut=mix(lower[0],lower[1],.624),rear=mix(lower[3],lower[2],.624);
  yellowWorks(c,[lower[0],cut,rear,lower[3]],y);
  const white=paint('#ddd6c8');
  const left=body(c,[cut,lower[1],lower[2],rear],9.879,white,'plaster',3.133,'#bca992',y);
  cap(c,left,'#a6a396',bone,.248);
  for(const i of [0,1,2]){
    const face=left.sides[i];
    sheet(c,face,3.408,9.74,white,0,face.length,.75,false);
    paneRows(c,face,[3.927,7.13],4,2.89,1.64,bone,.146,face.length-.346,true);
    block(b,face,-.126,face.length+.116,3.116,3.292,.039,.226,brown);
    for(const u of [1.433,5.914])sill(c,face,u,.74,2.39,1.512,3,1,warm,true);
    door(c,face,9.479,'#958376',1.124,false);
  }
  blower(c,left.f,2.899,5.987);
  for(const z of [.455,11.713,18.724])drainpipe(c,left.f,z,.619,left.h);
  const o=body(c,old,6.397,'#c8c0aa','brick',.364,'#827867',levels(c.at,old).base);
  cap(c,o,'#736759',metal);
  const f=o.f;
  paneRows(c,f,[3.958],9,3.34,1.638,metal,.28,f.length-.184,true);
  for(let i=0;i<9;i++){
    const u=(i+.5)*f.length/9;
    if(i===1||i===6||i===8)door(c,f,u,'#684940',1.246,false);
    else sill(c,f,u,.97,i%3===2?1.582:2.352,1.541,2,i,bone);
    block(b,f,u-2.969,u+2.924,3.267,3.482,.018,.116,tone(white,.72));
  }
  for(const u of [2,19,35,54])drainpipe(c,f,u,.448,o.h);
  for(const u of [4.18,19.68,30.76,39.93,53.943])splitGate(c,o.sides[2],u,5.77,3.949,'#5d594b');
}
export function workshopEnd(c,[r]){
  const o=body(c,r,6.468,'#c7b79e','brick',.37);
  cap(c,o,'#797369',metal);
  paneRows(c,o.sides[1],[3.94],3,2.54,1.534,metal);
  paneRows(c,o.f,[.971,3.872],4,2.273,1.673,brown,.1,o.f.length-.1,true);
  door(c,o.sides[1],4.138,'#644638',1.086,false);
  splitGate(c,o.sides[1],9.631,4.974,3.447,'#5f5141');
}

export function dining(c,[r]){
  // The short red-brick facade ends in a broken mansard. Two dormers
  // have their own vertical windows below the green roof ridge.
  const b=c.b,red=paint('#b56249'),roof=paint('#2a6050');
  const {y,sides,h}=body(c,r,8.12,red,'brick',.65,'#756c61'),f=sides[3];
  const close=[0,1,2,3].map(i=>mix(r[i],r[(i+2)%4],.056));
  const at=(p,t)=>[p[0],y+t,p[1]];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    b.quad(at(r[i],h),at(r[j],h),at(close[j],h+1.91),at(close[i],h+1.91),roof);
    beam(b,at(r[i],h),at(r[j],h),.17,.212,tone(roof,.643));
    c.detail(q=>{
      const n=Math.round(sides[i].length/.49);
      for(let k=0;k<n;k++)beam(q,at(mix(r[i],r[j],k/n),h),at(mix(close[i],close[j],k/n),h+1.93),.032,.041,tone(roof,.718));
    });
  }
  gable(c,close,y,h+1.936,1.232,roof,red,1,3.5,.14);
  for(const i of [0,1,2,3]){
    const f=sides[i],n=i===3?4:3;
    for(let j=0;j<n;j++){
      const u=(j+.5)*f.length/n;
      if(i!==3||j!==2)sill(c,f,u,1.469,1.967,1.797,3,j,brown);
      sill(c,f,u,5.358,1.859,1.728,3,j+4,brown);
    }
    const mid=f.length*.5;
    if(i!==1){
      block(b,f,mid-2.846,mid+2.844,h-.022,h+2.18,-.992,.059,red);
      for(const d of [1.37,-1.37])light(c,f,mid+d,h+.272,2.009,1.518,3,1,brown,.079);
      block(b,f,mid-3.064,mid+3.035,h+2.056,h+2.216,-1.53,.293,roof);
    }
  }
  const x=f.length*.615;
  entry(c,f,x,.831,1.334,2.338,'#593528',.027,false,true);
  const hut=boxRing((u,v)=>{const [a,,d]=f.point(u,0,v);return [a,d]},x-1.688,-.18,x+1.681,2.37);
  gable(c,hut,y,3.58,.964,roof,'#594233',0,1.71,.086);
  for(const z of [-1.399,1.399])block(b,f,x+z-.05,x+z+.055,-.196,3.58,2.113,2.214,dark);
  blower(c,f,6.95,6.623);
  for(const u of [1.974,f.length-2.025]){
    sign(c,f,u,4.981,.177,'СТОЛОВАЯ',3.294,.541,'#99472e','#f7df87');
    sign(c,f,u,3.794,.177,'САУНА',1.713,.412,'#a24d30','#f8df8e');
  }
  enamel(c,f,6.371,3.133,'МЕХАНИЧЕСКАЯ','26');
  leafFence(c,[M(221.265,-6.63),M(222.2,-3.95),M(227.4,-3.947)],1.12,'#3e3d39',true);
  leafFence(c,[M(231.28,-3.832),M(237.4,-3.692),M(239.28,-6.206)],1.12,'#3e3d39',true);
}
