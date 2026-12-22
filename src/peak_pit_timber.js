// Mechanised pit-prop yard. The roller bed leads into the western sawmill
// doorway. All gauges, work benches and stock are at model scale in metres.
import {work,blocks} from './peak_pit_site.js';
import {resident,transport,bicycle} from './peak_life_models.js';
import {sketch,tau} from './peak_life_mesh.js';

const oak='#885939',edge='#bf915e',cream='#eed8b2',dark='#363a35',iron='#51574e';
const paint='#40665d',green='#4e654b',red='#a24a33',metal='#918878',brass='#ad7d36';
const bark=['#79523b','#805133','#936043','#986c43','#725138','#7e5636'];

function log(n,s,q,y,len,r,j){
  const a=s-len*.5,b=s+len*.5;
  n.rod([a,q,y],[b,q,y],r,bark[j%bark.length],7,r*.94,0);
  n.rod([a-.018,q,y],[a,q,y],r*.96,edge,7,r,1);
  n.rod([b,q,y],[b+.018,q,y],r*.94,cream,7,r*.9,2);
}
function tray(m,s,q,len,cols,rows) {
  const {n,block}=m;
  const w=.142*cols+.05,l=.346*len;
  for(const dx of [-l,l]){
    n.box(s+dx-.12,s+dx+.12,q-w-.17,q+w+.17,-.057,.218,oak);
    for(const d of [-1,1])n.box(s+dx-.051,s+dx+.051,q+w*d-.061,q+w*d+.061,.19,.28+.236*rows,iron);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols-j%2;i++){
    const u=q+(i-(cols-1-j%2)/2)*.273,k=(j+i*3)%7;
    log(n,s+.024*(k-3),u,.35+j*.234,len-.044*(k%3),.14,k);
  }
  block(s-len*.51,s+len*.51,q-w,q+w);
}

function cutShop(c) {
  const m=work(c,blocks.cutoff),{n,far,foot,bar,block,sign}=m;
  const h=1.11,q=.223;
  // The operating side of the saw is kept clear. The upper sector of
  // the pendulum blade is enclosed by the bright curved guard.
  const bed=(s0,s1)=>{
    const count=Math.round((s1-s0)/.579);
    for(const d of [-1,1]){
      const z=q+d*.507;
      far.box(s0,s1,z-.058,z+.058,h-.169,h-.031,green);
      for(let k=0;k<=count;k+=3){
        const s=s0+(s1-s0)*k/count;
        n.box(s-.065,s+.065,z-.06,z+.06,-.051,h-.094,green);
        n.box(s-.108,s+.108,z-.105,z+.105,-.078,.135,'#948875');
        if(k<count)bar([s,z,.234],[s+.592,z,h-.147],.044,.041,iron);
      }
    }
    for(let i=0;i<count;i++){
      const s=s0+(i+.5)*(s1-s0)/count;
      n.rod([s,q-.49,h-.087],[s,q+.489,h-.087],.087,i%4?iron:metal,7);
      n.rod([s,q-.614,h-.087],[s,q-.549,h-.087],.056,metal,6);
    }
  };
  bed(-8.54,-.183);bed(.174,13.81);
  block(-8.54,12.41,q-.606,q+.619);
  log(n,-3.335,q,h+.199,6.09,.208,1);
  for(const [i,s] of [1.68,5.21,8.19,11.39].entries()){
    log(n,s,q,h+.208,2.53,.212,i);
    for(const d of [-1,1])n.box(s-.043,s+.043,q-.212,q+.212,h+.01,h+.403,'#8f5f43');
  }
  for(const d of [-1,1]){
    const x=d*.374;
    far.box(x-.101,x+.101,1.39,1.58,-.03,2.429,paint);
    n.box(x-.188,x+.188,1.265,1.725,.012,.149,iron);
    bar([x,1.45,2.29],[x,.294,1.676],.103,.164,paint);
    bar([x,1.453,.34],[x,.731,.963],.091,.088,paint);
  }
  far.rod([-.598,1.486,2.312],[.571,1.486,2.312],.171,iron,10);
  far.rod([-.622,q,1.66],[.567,q,1.66],.087,iron,8);
  n.rod([-.023,q,1.66],[.021,q,1.66],.512,'#a19886',30);
  for(let k=0;k<28;k++){
    const at=(a,r)=>[-.003,q+r*Math.cos(a),1.66+r*Math.sin(a)];
    const a=k*tau/28;
    n.tri(at(a,.49),at(a+.131,.557),at(a+.216,.49),'#918c7c');
  }
  for(const d of [-1,1]){
    const x=.129*d;
    for(let i=0;i<=12;i++){
      const at=(k,y)=>[y,q+.599*Math.cos((k-1)*Math.PI/12),1.66+.599*Math.sin((k-1)*Math.PI/12)];
      n.tri(at(i,x),at(i+1,x),[x,q,1.63],brass);
      if(d===1)n.quad(at(i,-x),at(i+1,-x),at(i+1,x),at(i,x),'#d39432');
    }
  }
  far.rod([.413,.949,2.079],[1.043,.949,2.079],.257,green,10);
  for(let j=0;j<4;j++){
    const s=.492+j*.133;
    n.rod([s,.949,2.079],[s+.049,.949,2.079],.281,paint,10,.281,0);
  }
  bar([1.031,.949,1.838],[.533,q,1.559],.033,.078,dark);
  bar([1.031,.949,2.305],[.533,q,1.764],.033,.078,dark);
  bar([-.374,.32,1.69],[-.851,-.761,1.25],.042,.041,red);
  n.box(-1.132,-.702,-.904,-.597,1.163,1.309,paint);
  n.box(-1.087,-1.024,-.832,-.759,1.308,1.374,red);
  n.box(-.921,-.868,-.832,-.759,1.309,1.371,'#91a267');
  n.box(-3.52,3.52,-4.249,-4.109,3.03,3.76,green);
  sign('РАЗДЕЛКА ЛЕСА',0,-4.267,3.179,.058,cream,-1);
  for(const s of [-3.15,3.15])n.box(s-.029,s+.029,-4.183,-4.118,3.71,4.16,iron);
  tray(m,-5.04,2.413,5.1,5,3);
  tray(m,5.36,2.53,3.18,4,4);
  resident(c.near,foot(-1.04,-1.27,.005),155,'miner',3,c.shade);
  resident(c.near,foot(-5.13,-2.098,.01),97,'man',12,c.shade);
  resident(c.near,foot(4.28,-1.55,.024),205,'miner',6,c.shade);
  resident(c.near,foot(6.14,-2.81,.022),309,'man',5,c.shade);
}

function sawMill(c){
  const m=work(c,blocks.saw),{far,n,bar,block,foot,sign}=m;
  far.box(-4.36,4.36,-5.414,-5.28,4.14,5.04,'#75513d');
  sign('ЛЕСОПИЛЬНЫЙ ЦЕХ',0,-5.428,4.31,.074,cream,-1);
  // Cyclone, separator outlet and feed duct stand beside the eastern gable.
  const x=14.97;
  for(const s of [x-1.13,x+1.13])for(const q of [-1.13,1.13]){
    far.box(s-.106,s+.106,q-.111,q+.111,m.floor(s,q,-.11),5.524,'#655644');
    bar([s,q,.48],[2*x-s,q,3.83],.075,.069,'#735c47');
    bar([s,q,.48],[s,-q,3.83],.075,.069,'#735c47');
  }
  far.rod([x,0,1.24],[x,0,4.81],.276,metal,12,1.263);
  far.rod([x,0,4.8],[x,0,7.297],1.26,'#827d6b',12);
  far.rod([x,0,7.26],[x,0,7.723],1.289,steelGrey,12,.571);
  far.rod([x,0,7.68],[x,0,9.2],.575,iron,10);
  far.rod([x,0,9.192],[x,0,9.48],.802,steelGrey,10,.143);
  far.rod([10,.79,6.39],[x+.21,.79,6.39],.312,steelGrey,10);
  n.rod([x,0,.59],[x,0,1.41],.291,iron,9);
  n.box(x-.66,x+.66,-.623,.623,.02,.82,'#966f4e');
  block(x-1.21,x+1.21,-1.2,1.2);
  for(const y of [4.89,5.94,7.16])n.rod([x,0,y],[x,0,y+.067],1.294,iron,12,1.294,0);
  for(const s of [-9.54,4.88]){
    const y=5.63+1.89;
    far.box(s-.61,s+.61,-.58,.58,y-.431,y+.55,'#a48061');
    far.box(s-.73,s+.73,-.66,.66,y+.56,y+.691,iron);
  }
  resident(c.near,foot(-6.76,-5.99,.02),44,'man',6,c.shade);
  resident(c.near,foot(-5.35,-6.191,.06),269,'miner',9,c.shade);
}

const steelGrey='#656860';
function sorting(c){
  // Staged sets of props are kept separate from incoming long logs.
  const m=work(c,blocks.sorting);
  tray(m,-2.26,.72,3.44,5,6);
  tray(m,2.15,.72,3.44,5,4);
  m.n.box(-1.85,1.85,-2.851,-2.74,2.937,3.505,'#795639');
  m.sign('РУДСТОЙКА',0,-2.861,3.077,.041,cream,-1);
  for(const s of [-1.57,1.57])m.n.box(s-.029,s+.029,-2.801,-2.681,3.49,3.77,iron);
  resident(c.near,m.foot(-2.31,-1.16,.02),144,'miner',3,c.shade);
  resident(c.near,m.foot(2.39,-1.16,.02),229,'man',9,c.shade);
  const wood=work(c,blocks.bundles);
  for(let i=0;i<3;i++){
    const s=(i-1)*2.919;
    wood.block(s-1.39,s+1.39,-1.2,1.1);
    for(const q of [-.763,.52])for(let k=0;k<6;k++){
      const h=.172+k*.24;
      for(let j=0;j<5;j++){
        const p=q+(j-2)*.221;
        wood.n.box(s-1.32,s+1.32,p-.104,p+.104,h,h+.18,k%2?edge:oak);
      }
      for(const d of [-1,1])wood.n.box(s+d-.07,s+d+.07,q-.57,q+.57,h-.059,h,oak);
    }
  }
}
function foreman(c) {
  const m=work(c,blocks.foreman),{foot,far,n,bar,sign}=m;
  far.box(-4.36,4.36,2.795,2.969,2.78,3.534,paint);
  sign('ЛЕСНОЙ СКЛАД',0,2.983,2.907,.065,cream);
  for(const s of [-3.6,0,3.6])bar([s,2.75,3.068],[s,2.924,3.49],.074,.074,iron);
  n.box(-3.38,-.42,2.857,2.915,.491,1.931,'#614532');
  n.box(-3.29,-.51,2.91,2.956,.545,1.86,'#4b6659');
  for(let j=0;j<4;j++){
    const s=-3.22+j*.674;
    n.box(s,s+.566,2.939,2.966,.861,1.53,j%2?cream:'#dece9d');
    for(let i=0;i<6;i++){
      const w=.318+(j+i)%4*.04;
      n.quad([s+.043,2.976,1.436-i*.084],[s+w,2.976,1.436-i*.084],
        [s+w,2.976,1.406-i*.084],[s+.043,2.976,1.406-i*.084],i?steelGrey:red);
    }
  }
  sign('НАРЯДЫ',-1.88,2.981,1.602,.025,cream);
  bicycle(c.near,foot(-5.04,1.45,.013),198,3,c.shade);
  resident(c.near,foot(-2.59,3.989,.027),28,'man',9,c.shade);
  resident(c.near,foot(-1.57,4.732,.029),359,'miner',3,c.shade);
  const x=9573.3,z=-7539.2,heading=355;
  const at=[x,c.at(x,z),z];
  c.collision.insert([transport(c.near,at,heading,'truck',2,c.at,false,c.shade)]);
  const bed=sketch(c.near,at,heading);
  for(let k=0;k<4;k++)for(let i=0;i<7-k%2;i++){
    const q=(i-(6-k%2)/2)*.263;
    log(bed,-1.34,q,1.2+k*.234,2.74,.136,k+i);
  }
  for(const s of [-2.185,-.56]){
    bed.box(s-.028,s+.028,-.782,.782,2.021,2.051,iron);
    for(const d of [-1,1])bed.rod([s,.781*d,2.03],[s,d*1.065,1.482],.022,dark,4);
  }
  resident(c.near,[9571.49,c.at(9571.49,-7540.9),-7540.9],67,'man',3,c.shade);
}

export function woodYard(c) {
  cutShop(c);
  sawMill(c);
  sorting(c);
  foreman(c);
}
