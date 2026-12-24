// Commercial annexes, schools, shops and free-standing buildings in New Town.
// Dimensions and facade numbers refer to the individual footprint in newtown_blocks.
import { block, plane, wallFrame, hippedRoof } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { tower2 } from './komm_2_tower.js';
import { gate } from './newtown_garages.js';
import { flat, gable, paint, tone, frames, clamp, levels, solid, steps, drain, shaft, plaque, xz, pad, rect, mix, glass, metal, zinc, shadow, trim } from './newtown_forms.js';
import { entry, light, displayPane, unit, board, sideRamp } from './newtown_shops.js';
import { letters, marketLogo, alleyMural } from './newtown_shops_signs.js';
import { pharmacies, troika, cornerCafe } from './newtown_shops_kiosks.js';
import { flowerStrip, registryGate, lionShop } from './newtown_shops_details.js';

const red=paint('#b63736'), white=paint('#f4f2eb'), blue=paint('#2f4979'),basalt=paint('#695d54');
const axis=(f)=>(x,z,y=0)=>f.point(x,y,-z);
const landing=(c,f,u,low=.19,run=1.78)=>{
  const [x,y,z]=f.point(u,0,run);
  return Math.max(low,c.at(x,z)-y+.153);
};
function apron(c,f,u,w,d,paving='#a59e94',lo=-.13){
  const a=u-w/2,r=u+w/2;
  pad(c,[[a,lo],[r,lo],[r,d],[a,d]].map(([x,t])=>xz(f.point(x,0,t))),paving,.061);
}
function curtain(c,f,l,r,y,h,n,m,d,frame,glaze='#476474',seed=1){
  const b=c.b,s=(r-l)/n,v=(h-y)/m,clr=paint(frame),fill=paint(glaze);
  if(r-l<.216 || h-y<.183)return;
  plane(b,f,l,r,y,h,d+.02,clr);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const x=l+i*s,t=y+j*v;
    const key=seed+2*i+j*7;
    plane(b,f,x+.044,x+s-.044,t+.047,t+v-.047,d+.046,tone(fill,.74+.091*(key%5)+.045*j));
    let finish=c.use;
    if(glaze==='#668cb0')finish='blue';
    else if(c.use==='shop'&&(j||t>=1.542||m>2)){
      const blind=glaze==='#506964'&&j===m-1;
      finish=blind?'hall':j===0&&t<1.42&&i%4===1?'shop':'smoke';
    }
    displayPane(c,f,x+.044,x+s-.044,t+.047,t+v-.047,d,key,finish);
  }
  c.detail(q=>{
    for(let i=0;i<=n;i++){
      const x=l+i*s;
      block(q,f,x-.032,x+.032,y,h,d+.034,d+.118,clr);
    }
    for(let t=1;t<m;t++)block(q,f,l,r,y+t*v-.032,y+t*v+.032,d+.061,d+.11,clr);
  });
}
function doorway(c,f,u,y,w,col,hood=true,d=.077,shared=false){
  y=entry(c,f,u,y,w,2.295,col,d,hood,true,shared);
  const a=u-w/2,r=u+w/2;
  for(const v of [a,r])block(c.b,f,v-.069,v+.069,y,y+2.334,d+.136,d+.203,white);
  if(hood)block(c.b,f,a-.438,r+.438,y+2.576,y+2.711,d,d+1.72,metal);
  apron(c,f,u,w+1.78,4.14);
}

// Угол пристройки № 1. У дверей полоса уходит на северный фасад,
// два наружных вытяжных канала поднимаются над кровлей.
export function groceryAnnex(c,walls){
  const {b}=c,f=walls[3],side=walls[2],u=f.length*.061;
  const dark=paint('#427d3a'),green=paint('#368638'),light=paint('#ded1bc');
  for(const [w,l,r] of [[f,-.142,f.length+.09],[side,side.length-8.983,side.length+.156]]){
    block(b,w,l,r,2.771,3.764,-.032,.182,green);
    for(let a=r-.796;a>l;a-=1.149)plane(b,w,a-.017,a+.017,2.779,3.741,.202,dark);
  }
  for(const x of [5.129,16.502,28.374]){
    marketLogo(c,f,x,3.278,.229,.793,'Пятёрочка');
    if(x<10)continue;
    letters(c,f,x-2.396,3.246,.246,3.796,.711,'Пятёрочка','#f6f5eb','round','#305d37');
  }
  // Стыки навесных плит на верхнем этаже и небольшие серебристые отливы.
  c.detail(q=>{
    for(const w of [f,side]){
      for(let x=.024;x<w.length-.071;x+=1.496)plane(q,w,x,x+.019,3.777,7.293,.019,light);
      for(const y of [4.192,5.749,7.083])plane(q,w,.016,w.length-.025,y,y+.028,.021,light);
    }
  });
  block(b,f,u-1.614,u+1.593,-.258,2.832,-.029,.186,dark);
  entry(c,f,u,landing(c,f,u,.103),1.987,2.291,'#378338',.237,false,true);
  board(c,f,u+1.273,1.814,.215,.391);
  apron(c,f,u+.535,4.895,5.916,'#aba69c');
  for(const x of [7.832,8.357]){
    block(b,side,x-.204,x+.197,.651,6.611,-.052,.389,metal);
    beam(b,side.point(x,6.538,.233),side.point(x,7.293,.996),.421,.408,zinc);
    block(b,side,x-.215,x+.218,7.253,8.612,.788,1.196,zinc);
    block(b,side,x-.252,x+.251,8.627,8.714,.722,1.261,metal);
  }
  for(const x of [4.141,5.657,9.454])unit(c,side,x,3.268,.245);
}

// Коммунистическая, 2/2. В августе 2025-го оранжевая облицовка заняла
// южную часть пристройки. Линия входа проходит примерно в 25,6 м от торца.
function monetkaAnnex(c,r){
  const {b}=c,Y=levels(c.at,r).base,H=4.318;
  const [,,f,g]=solid(c,r,Y,H,'#cdc9bf','plaster',.685,'#a8a298');
  flat(c,r,Y,H,'#706c66',zinc);
  const w=f.length,u=25.635,a=2.68,e=33.115;
  const orange=paint('#e57726'),green=paint('#579242');
  for(const t of [g,f]){
    block(b,t,0,t.length,H-.291,H-.059,-.08,.106,paint('#d9d3c6'));
    for(const m of [.38,t.length-.393])drain(c,t,m,.16,H);
  }
  block(b,f,a,e,.109,H-.085,-.041,.128,paint('#ede9de'));
  block(b,f,a,e,-.105,.54,.114,.158,green);
  block(b,f,a,e,2.973,H+.046,.115,.272,orange);
  for(let x=e;x<w-.2;x+=7.593)block(b,f,x-.151,x+.151,.675,H+.79,-.042,.362,paint('#d8d3c6'));
  for(let x=e+3.738;x<w-1;x+=7.593)light(c,f,x,.238,1.24,.372,1,1);
  c.detail(q=>{
    for(let x=a+.67;x<e;x+=1.239){
      plane(q,f,x-.012,x+.012,.55,2.972,.154,paint('#cfc9bd'));
      plane(q,f,x-.014,x+.014,2.987,H+.042,.284,paint('#c56720'));
    }
    for(const y of [1.48,2.283])plane(q,f,a,e,y,y+.018,.157,paint('#d3cdc2'));
    plane(q,f,a,e,3.569,3.591,.285,paint('#c56720'));
  });
  curtain(c,f,12.39,18.267,.613,2.708,5,1,.202,trim,'#494f4b');
  plane(b,f,12.44,18.173,2.196,2.249,.346,trim);
  marketLogo(c,f,14.929,1.002,.362,.534,'Монетка');
  // Красно-коричневый навес подвального приямка и сетка у холодильников.
  const roof=paint('#914937');
  block(b,f,34.618,37.677,-.233,1.726,.033,1.314,paint('#d2c9ac'));
  b.quad(f.point(34.48,2.132,.045),f.point(37.832,2.132,.045),
    f.point(37.832,1.688,1.485),f.point(34.48,1.688,1.485),roof);
  for(let x=34.56;x<37.84;x+=.178)
    beam(b,f.point(x,2.143,.049),f.point(x,1.699,1.484),.027,.037,tone(roof,.77));
  block(b,f,8.743,12.31,.17,2.903,.146,1.579,paint('#c6c5b9'));
  for(let x=8.81;x<12.27;x+=.857)block(b,f,x-.02,x+.02,.184,2.921,1.57,1.626,trim);
  for(let y=.232;y<2.914;y+=.309)plane(b,f,8.754,12.294,y,y+.018,1.607,tone(zinc,1.12));
  const deck=landing(c,f,u,.427,2.761),lo=deck+2.455;
  block(b,f,u-1.922,u+1.897,-.381,lo,.102,.581,orange);
  const floor=entry(c,f,u,deck,2.162,2.197,'#d15c1f',.606,false,true,true);
  steps(c,f,u,floor,4.36,.344,1.818,true);
  sideRamp(c,f,u+2.18,u+7.292,floor,.74,2.072);
  block(b,f,u-3.018,u+2.262,lo-.041,H+.105,.127,2.235,orange);
  for(const x of [u-2.724,u+1.998])block(b,f,x-.074,x+.074,floor-.584,lo,1.847,1.984,orange);
  letters(c,f,u-.869,3.547,2.263,4.051,.97,'монетка','#fffced','slant','#a24621');
  marketLogo(c,f,u+1.517,3.795,2.312,1.071,'Монетка');
  board(c,f,u+1.49,1.932,.612,.456);
  apron(c,f,u+1.235,13.477,5.685);
  const edge=(x,d)=>xz(f.point(x,0,d));
  pad(c,[edge(u-1.265,5.641),edge(u+1.285,5.641),[-502.496,1847.172],[-504.412,1849.748]],'#aaa69b',.06);
}

// «Домино». На ортопроекции с Коммунистической второй этаж начинается
// примерно в десяти метрах от южного торца. Севернее видна низкая крыша.
function domino(c,r,s){
  const {b}=c,Y=levels(c.at,r).base,H=3.845,walls=solid(c,r,Y,H,'#a45335','brick',.524,'#d8d3c2');
  const f=walls[s.front],w=f.length;
  flat(c,r,Y,H,'#756b62',metal,.076);
  const cut=10.553,ratio=cut/w;
  const upper=[mix(r[3],r[0],ratio),mix(r[2],r[1],ratio),r[2],r[3]];
  const attic=solid(c,upper,Y,6.261,'#eadcca','plaster',H+.03,'#b6a798',H-.035);
  flat(c,upper,Y,6.261,'#756963',trim,.147);
  for(const wall of attic)siding(c,wall,H+.069,6.203,.185,'#c9b8a0',false);
  light(c,attic[3],6.924,4.309,1.291,1.456,2,4,trim,.027);
  for(const x of [6.882,12.153,20.574])light(c,f,x,1.376,1.397,1.416,2,Math.round(x));
  const u=s.door*w,red=paint('#84393a');
  for(const [a,d,D]of [[0,u-1.783,.612],[u-1.783,u+1.783,1.208],[u+1.783,w,.612]]){
    block(b,f,a,d,3.064,4.007,-.154,D,red);
    for(let x=a+.106;x<d-.141;x+=.422)plane(b,f,x,x+.209,3.069,4.006,D+.017,trim);
    block(b,f,a,d,2.991,3.092,-.216,D+.033,metal);
  }
  block(b,f,u-1.727,u+1.727,-.369,3.037,-.085,.68,paint('#9c4f33'));
  letters(c,f,u,3.518,1.259,3.391,.784,s.label.toUpperCase(),'#faf6ed','serif','#43201e');
  const deck=entry(c,f,u,landing(c,f,u,.596,2.013),1.176,2.196,'#d7d3c3',.739,false,true,true);
  steps(c,f,u,deck,3.645,.202,1.873,true);
  apron(c,f,u,3.528,6.34);
  for(const wall of [walls[1],walls[2]]){
    for(const t of [.288,.671])light(c,wall,wall.length*t,1.424,1.534,1.412,2,1);
    drain(c,wall,.335,.034,H,zinc,.194);
  }
}

function shoppingGlass(c,r){
  const {b}=c,Y=levels(c.at,r).base,H=10.26;
  const walls=solid(c,r,Y,H,'#b3b4ad','plaster',.436);
  flat(c,r,Y,H,'#8b9292',zinc);
  const f=walls[2],w=f.length;
  const cuts=[0,w*.339,w*.655,w],depth=[.17,1.044,.813,.191];
  const segments=[];
  for(let i=0;i<3;i++){
    const u=cuts[i],v=cuts[i+1],d=depth[i],t=depth[i+1];
    const a=f.point(u,0,d),bb=f.point(v,0,t),q=wallFrame(xz(a),xz(bb),Y);
    segments.push(q);
    curtain(c,q,0,q.length,.294,H-.372,8,6,.012,'#bcc1bc',i===1?'#668cb0':'#283d47',4);
    block(b,q,-.048,q.length+.054,H-.384,H+.169,-1.155,.441,paint('#c7c6be'));
    block(b,q,0,q.length,.181,.479,-1.12,.289,zinc);
    for(const y of [3.816,6.678])block(b,q,0,q.length,y,y+.123,.058,.196,metal);
  }
  const q=segments[0],L=q.length,mid=L/2;
  for(const [s,t] of [[.248,2.914],[L-.16,L+.185]]){
    beam(b,q.point(s,0,.27),q.point(t,H+.696,.27),.286,.394,zinc);
    beam(b,q.point(s,0,.65),q.point(t,H+.696,.65),.123,.152,metal);
    for(let v=1;v<10;v+=1.09){
      const x=s+(t-s)*(v/(H+.7));
      beam(b,q.point(x,v,.191),q.point(x,v,.662),.082,.082,trim);
    }
  }
  // Космонавтов, 10А. The crown, screen and lettering all hang from
  // the same three lattice uprights, braced back onto the roof.
  const frame=paint('#b29f77'),black=paint('#262626');
  for(const u of [3,6.44,11.351]){
    const [x,y,z]=q.point(u,0,.578),g=c.at(x,z)-y;
    block(b,q,u-.247,u+.247,g-.192,g+.191,.263,.853,zinc);
    for(const a of [u-.124,u+.124])beam(b,q.point(a,g+.104,.527),q.point(a,11.937,.527),.069,.075,frame);
    beam(b,q.point(u,H+.2,-1.226),q.point(u,11.804,.527),.106,.079,metal);
    c.detail(n=>{
      const ym=11.907,dy=(ym-g-.142)/26;
      for(let j=0;j<26;j++){
        const a=j%2?.124:-.124;
        beam(n,q.point(u-a,ym-dy*j,.524),q.point(u+a,ym-dy*(j+1),.524),.043,.047,frame);
      }
    });
  }
  for(const y of [6.027,7.023,9.362,10.915,11.514]){
    beam(b,q.point(2.341,y,.61),q.point(12.231,y,.61),.073,.087,frame);
  }
  block(b,q,2.427,8.439,6.991,9.747,.175,.716,black);
  plane(b,q,2.569,8.295,7.112,9.61,.733,paint('#373337'));
  marketLogo(c,q,10.647,H+1.012,.701,1.13,'Чижик');
  letters(c,q,8.722,H+1.002,.694,2.974,.812,'чижик','#252420','slant','#84621b');
  letters(c,q,4.933,H+1.027,.693,4.419,.874,'ПРОДУКТЫ','#e4b639','sans','#69572e');
  letters(c,q,mid,6.168,.782,9.128,1.209,'КАРОЛИНА','#ead5cb','hand','#703f42');
  const crown=[[9.577,7.653],[8.924,9.156],[10.582,8.574],[11.209,9.33],[12.156,8.769],[13.37,9.12],[12.49,7.653]];
  for(let i=0;i<crown.length;i++){
    const q0=crown[i],q1=crown[(i+1)%crown.length];
    b.face(q.point(11.1,8,.729),q.point(...q0,.729),q.point(...q1,.729),red);
    beam(b,q.point(...q0,.729),q.point(...q1,.729),.067,.121,tone(red,.761));
  }
  const door=8.042;
  for(const [t,w]of [[q,door],[segments[2],segments[2].length*.63]]){
    doorway(c,t,w,landing(c,t,w,.38),2.013,'#c1c7c5',false,.212);
  }
  entry(c,q,1.977,.341,1.32,2.234,'#d5d6cc',.212,false,true);
  marketLogo(c,q,10.831,3.123,.283,.694,'Чижик');
  letters(c,q,8.71,3.119,.282,3.338,.524,'ПРОДУКТЫ','#e4b639','sans','#48352b');
  letters(c,q,4.745,3.127,.282,2.72,.49,'чижик','#ce4038','slant');
  c.detail(n=>{
    const cl=['#5875a4','#c59c48','#6e9b77','#bb5a83'].map(paint);
    for(const [d,y] of [[.237,4.751],[.232,4.168]]){
      for(let i=0;i<21;i++){
        const u=3.446+i*.371,z=y-.184*Math.sin(i*Math.PI/20);
        beam(n,q.point(u,z,d),q.point(u+.361,z,d),.026,.02,trim);
        n.face(q.point(u,z,d),q.point(u+.332,z,d),q.point(u+.156,z-.391,d+.02),cl[(i+Math.floor(y*3))%4]);
      }
    }
  });
  for(const j of [1,3]){
    const s=walls[j];
    for(let i=1;i<6;i++)plane(b,s,s.length*i/6-.09,s.length*i/6+.09,.431,H,.023,zinc);
    gate(c,s,4.03,.137,3.25,3.311,'#858784',true);
    if(j===1)entry(c,s,6.828,.281,1.116,2.135,'#555958');
  }
  const rear=walls[0];
  for(let i=0;i<9;i++){
    light(c,rear,2.24+i*4.785,6.72,2.794,1.53,3,2+i);
    if(i%3===0)shaft(c,rear,2.24+i*4.785,H,1.386,.881,-3.14,'#9ca2a2');
  }
  entry(c,rear,16,.303);
  pad(c,rect(axis(f),-.49,w+.497,-12.9,-.036),'#9b9991');
}

// At "Южная" the footprint marks the canopy. At the station on Sivkova it
// marks the shop. Keep the forecourt open between the actual pump islands.
function fillingStation(c,r,west){
  const {b}=c,Y=levels(c.at,r).base,f=frames(r,Y)[west?0:5],p=axis(f);
  const cover=west?[[1090.36,3211.28],[1104.15,3207.59],[1104.92,3210.47],[1114.57,3207.9],[1117.97,3220.61],[1094.54,3226.86]]:r;
  const store=west?r:rect(p,-5.482,10.337,-6.634,.329);
  const fascia=west?'#b63b42':'#b04237';
  if(!west)c.collision.insert([store]);
  const walls=solid(c,store,Y,3.926,'#edece3','plaster',.277,'#827b73');
  flat(c,store,Y,3.907,'#888986',zinc);
  const front=walls[west?3:2],L=front.length,t=L*.56;
  for(const g of walls){
    block(b,g,-.14,g.length+.14,3.35,3.924,-.133,.227,west?red:white);
    block(b,g,-.179,g.length+.18,3.909,4.078,-.198,.177,white);
  }
  curtain(c,front,L*.131,L*.86,.912,3.111,7,2,.099,trim,'#445153');
  doorway(c,front,t,landing(c,front,t,.391),1.688,'#726c62',false,.278);
  plaque(c,front,L/2,3.65,.253,west?'МИНИМАРКЕТ':'ЮЖНАЯ',6.329,.577,fascia,'#fffdf2');
  const side=walls[0];
  entry(c,side,side.length*.79,.327,1.051,2.183,'#59635f');
  light(c,side,side.length*.25,1.379,1.664,1.093,2,6);
  if(west)plaque(c,side,side.length*.445,3.65,.27,'МИНИМАРКЕТ',6.271,.595,fascia,'#fffdf0');
  const roof=frames(cover,Y);
  c.polygon(b,[cover],Y+5.801,paint('#97968f'));
  c.polygon(b,[cover],Y+4.831,paint('#c9c9c2'));
  for(const g of roof){
    block(b,g,-.06,g.length+.06,4.797,5.912,-.143,.063,white);
    if(west){
      block(b,g,0,g.length,5.631,5.789,.056,.092,red);
      if(g.length>9)plaque(c,g,g.length*.412,5.236,.105,'❯ ❯ ❯',2.01,.521,'#efefeb',fascia);
    }
    c.detail(n=>{
      for(let j=.15;j<g.length;j+=.242)plane(n,g,j-.016,j+.016,4.858,5.88,.086,paint('#dbd7ce'));
    });
  }
  const islands=west?[[-20.14,8.343],[-12.397,8.343]]:[[2.519,4.394],[2.519,13.636]];
  for(const [index,[x,z]] of islands.entries()){
    const a=x-.821,v=x+.821,l=z-2.827,h=z+2.827;
    const ring=rect(p,a,v,l,h),q=frames(ring,Y),u=q[1],w=u.length;
    c.collision.insert([ring]);
    block(b,f,a,v,-.749,.214,-h,-l,paint('#999286'));
    for(const i of [0,2]){
      const g=q[i];
      plane(b,g,0,g.length,.036,.236,.022,paint('#d2b443'));
      for(let j=.03;j<1.527;j+=.359)b.quad(g.point(j,0,.046),g.point(j+.129,0,.046),g.point(j+.266,.23,.046),g.point(j+.142,.23,.046),shadow);
    }
    for(const t0 of [-1,1]){
      const [X,,Z]=p(x,z+t0*1.925);
      shell(b,X,Z,Y+.128,Y+4.855,.229,.229,white,12);
      shell(b,X,Z,Y+.16,Y+.659,.347,.347,metal,12);
      block(b,f,x-.657,x+.657,4.682,4.852,-z-t0*1.843-.358,-z-t0*1.843+.358,trim);
    }
    block(b,f,x-.284,x+.284,.226,2.107,-z-.81,-z+.81,white);
    block(b,f,x-.331,x+.331,2,2.22,-z-.938,-z+.938,red);
    for(const j of [1,3]){
      const g=q[j];
      plane(b,g,w/2-.802,w/2+.802,.236,.99,-.511,red);
      plane(b,g,w/2-.587,w/2+.587,1.227,1.731,-.517,shadow);
      plaque(c,g,w/2,2.747,-.578,String(1+2*index+(j===3?1:0)),.659,.567,fascia,'#ffffff');
      block(b,g,w/2-.165,w/2+.165,2.118,2.766,-.846,-.622,zinc);
      c.detail(n=>{
        for(const k of [-1,1]){
          const p0=g.point(w/2+k*.662,1.388,-.471),m=g.point(w/2+k*1.13,.396,-.418);
          beam(n,p0,m,.054,.055,shadow);
          beam(n,m,g.point(w/2+k*1.251,1.896,-.527),.064,.054,metal);
        }
      });
    }
  }
  const ax=west?-26.899:-3.526,az=west?16.12:21.589;
  const post=rect(p,ax-1.07,ax+1.07,az-.271,az+.271);
  c.collision.insert([post]);
  block(b,f,ax-1.067,ax+1.067,-.821,6.733,-az-.264,-az+.264,white);
  for(const t of [0,2]){
    const g=frames(post,Y)[t];
    plaque(c,g,1.07,5.816,.135,west?'ЛУКОЙЛ':'ЮЖНАЯ',1.923,.654,fascia,'#ffffff');
    for(const [i,k]of ['95','92','ДТ'].entries()){
      const y=4.766-i*.721;
      block(b,g,.173,1.96,y-.318,y+.318,-.051,.078,shadow);
      plaque(c,g,.498,y,.139,k,.568,.501,'#414843','#ffdc86');
      plane(b,g,.932,1.847,y-.082,y+.082,.12,red);
    }
    plane(b,g,.126,1.997,.278,2.561,.078,red);
  }
  pad(c,west?rect(p,-29.67,10.66,-5.99,19.372):rect(p,-10.671,15.227,-6.84,20.169),'#97958e');
}
function shelter(c,r){
  const b=c.b,Y=levels(c.at,r).base,f=frames(r,Y)[0],p=axis(f),w=f.length;
  const H=3.327;
  const back=rect(p,.01,w,3.911,9.591),kiosk=rect(p,.004,7.19,0,4.112),k2=rect(p,w-7.313,w,.04,4.18);
  for(const v of [back,kiosk,k2]){
    c.collision.insert([v]);
    solid(c,v,Y,H,'#d2d1c9','plaster',.291);
  }
  const g=frames(back,Y)[0];
  for(let x=7.271;x<w-7.341;x+=.278)plane(b,g,x,x+.036,.196,3.009,.067,zinc);
  block(b,f,0,w,-.305,.191,-4.234,.211,paint('#a5a298'));
  block(b,f,-.149,w+.139,3.113,H+.035,-9.652,.42,paint('#775858'));
  block(b,f,-.159,w+.147,2.737,3.509,-.059,.511,paint('#7e3e46'));
  const red=paint('#794146');
  for(const u of [7.239,w-7.329,3.761,16.397])block(b,f,u-.066,u+.066,.072,2.803,-.187,.153,red);
  for(const u of [2.71,17.276])entry(c,f,u,.194,1.082,2.095,'#7a706a',.055,false,true);
  for(const u of [5.124,15.58,19.126])light(c,f,u,1.173,.857,1.228,1,4);
  for(let i=1;i<=3;i++)plane(b,f,-.11,w+.088,H-.482+i*.162,H-.464+i*.162,.523,paint('#92515a'));
  board(c,f,14.496,1.917,.069,.798);
  board(c,f,1.408,1.392,.065,1.01);
  board(c,f,8.116,1.768,-3.817,.973);
  board(c,f,w-8.364,1.913,-3.831,1.223);
  block(b,f,w-1.426,w-.091,.763,2.542,.04,.155,red);
  plaque(c,f,w-.751,1.414,.194,'ПРОДУКТЫ',1.277,.425,'#e8d9c1','#8b3936');
  unit(c,f,2.789,2.626,.072);
  const x1=7.674,x2=w-7.719;
  for(const x of [x1+.151,(x1+x2)/2,x2-.142]){
    for(const t of [-.166,.166])block(b,f,x-.078,x+.079,.101,.789,-2.553+t,-2.425+t,metal);
    block(b,f,x-.078,x+.079,.673,1.232,-2.926,-2.838,metal);
  }
  for(let j=0;j<4;j++)block(b,f,x1,x2,.724,.799,-2.86+.148*j,-2.732+.148*j,paint('#8a6c46'));
  for(const h of [.89,1.081])block(b,f,x1,x2,h,h+.164,-2.873,-2.794,paint('#886648'));
  c.collision.insert([rect(p,x1,x2,2.312,2.883)]);
  apron(c,f,w/2,w+.627,3.24);
}

export function publicBuilding(c,r,s,key){
  const use=s.form==='tower'||s.form==='sanatorium'?'residence':
    ['office','workshop','college','library','registry','youth','gasOffice','firestation','roundHall'].includes(s.form)?'stair':'shop';
  c={...c,use};
  if(key==='224884407')return domino(c,r,s);
  if(key==='230723027')return pharmacies(c,r,s);
  if(key==='229885923')return troika(c,r,s);
  if(key==='224365077')return cornerCafe(c,r,s);
  if(key==='224884406')return landysh(c,r,s);
  switch(s.form){
    case 'southFuel':return fillingStation(c,r,false);
    case 'westFuel':return fillingStation(c,r,true);
    case 'tower':return tower2(c,r,landing,apron);
    case 'monetkaAnnex':return monetkaAnnex(c,r);
    case 'glassMall':return shoppingGlass(c,r);
    case 'shelter':return shelter(c,r);
    case 'library':return library(c,r);
    case 'cityMall':return cityMall(c,r);
    case 'youth':return youth(c,r);
    case 'registry':return registry(c,r);
    case 'sanatorium':return sanatorium(c,r);
    case 'rhythm':return rhythm(c,r);
    case 'college':return college(c,r);
    case 'gasOffice':return gasOffice(c,r);
    case 'firestation':return fireStation(c,r);
    case 'stand':return stand(c,r,s.pitch);
    case 'forecourt':return forecourt(c,r);
    case 'pavilions':return pavilions(c,r);
    case 'roundHall':return roundHall(c,r);
    case 'vlad':return vlad(c,r);
    default:return publicFront(c,r,s,key);
  }
}

function siding(c,f,y,h,pitch,col,vertical=true,d=.012){
  c.detail(b=>{
    const n=Math.max(1,Math.round((vertical?f.length:h-y)/pitch));
    for(let i=1;i<n;i++){
      const x=i*f.length/n,t=y+i*(h-y)/n;
      if(vertical)plane(b,f,x-.016,x+.016,y,h,d,paint(col));
      else plane(b,f,0,f.length,t-.016,t+.016,d,paint(col));
    }
  });
}
function rowLights(c,f,a,r,y,h,step,width,frame,seed=0,d=0){
  if(r-a<1.047)return;
  const n=Math.max(1,Math.round((r-a)/step)),dx=(r-a)/n;
  for(let k=0;k<n;k++){
    const w=Math.min(width,dx*.79);
    light(c,f,a+(k+.5)*dx,y,w,h,Math.ceil(w/1.054),k+seed,frame,d,w>2.14);
  }
}
function cornice(c,f,h,depth=.194){
  block(c.b,f,-.095,f.length+.086,h-.238,h-.114,-.036,depth,trim);
  block(c.b,f,-.111,f.length+.111,h-.088,h+.052,-.119,depth+.071,metal);
}
function publicRoof(c,r,Y,s,all){
  const {b}=c,H=s.height,roof=paint(s.roof||'#776f66');
  const j=s.axis??s.front,f=all[j];
  if(s.roofForms){
    const a=r.map(([x,z])=>x*f.nx+z*f.nz),W=Math.max(...a)-Math.min(...a);
    const hip=s.roofForms==='hip',rise=clamp(W*(s.form==='workshop'?.095:s.style==='salon'?.214:.157),.951,s.style==='salon'?3.69:2.97);
    if(s.roofForms==='saw'){
      // The workshop has a raised north-light above the long slope.
      block(b,f,0,f.length,H-.142,H+.088,-W,0,metal);
      const panel=(l,d,h)=>f.point(l,H+h,-d);
      for(const [l,t,y0,y1]of [[0,W*.69,0,1.99],[W*.69,W,.287,.029]]){
        b.quad(panel(0,l,y0),panel(f.length,l,y0),panel(f.length,t,y1),panel(0,t,y1),roof);
        for(const u of [0,f.length])b.quad(panel(u,l,0),panel(u,l,y0),panel(u,t,y1),panel(u,t,0),paint(s.wall));
      }
      block(b,f,0,f.length,H,H+2.112,-W*.7,-W*.685,metal);
      const g=all[(j+2)%4];
      curtain(c,g,.12,g.length-.13,H+.54,H+1.896,19,1,-W*.299,zinc,'#50616a');
    }else if(r.length===4)gable(c,r,Y,H,rise,roof,s.style==='salon'?s.accent:s.wall,j,hip?Math.min(W*.458,f.length*.441):0,.313);
    else hippedRoof(b,c.polygon,r,Y+H,rise,roof,'profiledGable',paint(s.wall),[f.nx,f.nz]);
    for(const g of all)block(b,g,0,g.length,H-.139,H+.035,-.067,.137,roof);
  }else{
    flat(c,r,Y,H,roof,s.form==='office'?zinc:metal);
    if(r.length===4 && f.length>11){
      for(let t=3.42;t<f.length-2.91;t+=9.32)shaft(c,f,t,H,1.032,.79,-2.149,'#aaa799');
    }
  }
}
// Коммунистическая, 18. Два входа в глубине общей ниши и ступенчатый
// парапет из красного кирпича, северная часть надстраивается по центру.
function enterpriseCentre(c,f,s){
  const {b}=c,H=s.height,w=f.length,m=w/2,l=m-6.73,r=m+6.73;
  const lime=paint('#dfd8c7'),ochre=paint('#c5af87'),brick=paint(s.accent);
  block(b,f,-.082,w+.062,H-.746,H+.188,-.112,.366,brick);
  block(b,f,l,r,H-.763,H+.872,-.129,.704,brick);
  block(b,f,l-.046,r+.046,H+.825,H+.976,-.156,.791,metal);
  for(const [a,d] of [[0,l],[r,w]]){
    block(b,f,a,d,.424,H-.749,-.021,.256,lime);
    for(let i=0;i<4;i++){
      const x=a+(i+.5)*(d-a)/4;
      block(b,f,x-.888,x+.888,.493,H-.762,.237,.287,ochre);
      for(const y of [.934,4.829])light(c,f,x,y,1.471,1.652,2,i,trim,.329);
    }
  }
  for(const q of [l,r])block(b,f,q-.335,q+.335,.21,H-.742,-.054,.766,lime);
  block(b,f,l,r,3.559,H-.74,-.053,.722,lime);
  for(const dx of [-5.13,-2.812,-1.171,1.384,3.023,5.297]){
    light(c,f,m+dx,4.921,1.31,1.718,2,4,trim,.751);
  }
  for(let y=H-.651;y<=H+.86;y+=.109)plane(b,f,l,r,y,y+.018,.708,paint('#ce9175'));
  plaque(c,f,m,4.153,.874,'ЦЕНТР ИНВЕСТИЦИЙ, ПОДДЕРЖКИ И РАЗВИТИЯ ПРЕДПРИНИМАТЕЛЬСТВА',
    10.99,.841,'#305b80','#f1f5f1');
  const deck=Math.max(landing(c,f,m-3.293,.482,2.889),landing(c,f,m+3.293,.482,2.889));
  steps(c,f,m,deck,12.261,0,2.873,true);
  for(const side of [-1,1]){
    const x=m+side*3.293;
    entry(c,f,x,deck,1.373,2.119,'#edece4',.057,false,true,true);
    board(c,f,x+side*1.024,2.256,.093,.435);
    const a=m+side*5.793;
    for(const d of [.918,2.71])beam(b,f.point(a,deck,d),f.point(a,deck+.917,d),.059,.059,zinc);
    for(const y of [.517,.905])beam(b,f.point(a,deck+y,.893),f.point(a,deck+y,2.795),.057,.057,zinc);
    const [px,,pz]=f.point(m+side*6.924,0,5.283),y=c.at(px,pz);
    shell(b,px,pz,y-.291,y+2.367,.073,.06,metal,8);
    for(const offset of [-.572,.572]){
      const [x,,z]=f.point(m+side*6.924+offset,0,5.283);
      beam(b,[px,y+2.249,pz],[x,y+2.249,z],.086,.083,metal);
      shell(b,x,z,y+2.243,y+2.413,.067,.118,metal,8);
      for(let j=0;j<6;j++){
        const rad=i=>.218*Math.sin(i*Math.PI/6);
        const h=i=>y+2.554-.218*Math.cos(i*Math.PI/6);
        shell(b,x,z,h(j),h(j+1),rad(j),rad(j+1),white,8);
      }
    }
  }
  apron(c,f,m,14.637,5.281);
  flowerStrip(c,f,.72,l-.865,1.583,1.268,2);
}

function officeFront(c,f,j,s){
  const {b}=c,H=s.height,n=s.floors,w=f.length,m=w/2,front=j===s.front,step=s.rhythm||3.177;
  const pitch=(H-(s.style==='shutters'?1.616:.721))/n;
  const mid=clamp(w*(s.door??.5),1.153,w-1.147),stone=s.style==='twoTone',nursery=s.style==='nursery';
  const y0=s.style==='shutters'?2.386:1.454;
  const col=paint(s.accent),fill=paint(s.wall);
  cornice(c,f,H);
  if(stone){
    plane(c.brick,f,0,w,.34,pitch+.338,.017,col);
    siding(c,f,pitch+.36,H-.281,.321,tone(fill,.84),false);
    if(w<16){drain(c,f,.182,.11,H);return;}
  }
  if(s.style==='ribs'){
    plane(b,f,0,w,.197,1.396,.031,col);
    siding(c,f,1.362,H-.234,.167,tone(fill,.762),false);
    if(!front && [5,6,8,10].includes(j)){
      for(let u=2.892;u<w-.45;u+=6.88){
        light(c,f,u,3.05,.512,2.857,1,5,metal,.046,true);
        drain(c,f,u-.683,.234,H,metal);
      }
      return;
    }
  }
  if(s.style==='sports'){
    if(w>25){
      block(b,f,.41,w-.41,.964,H-.611,-.05,.043,paint('#e4e3d8'));
      siding(c,f,1,H-.685,.236,zinc,false,.075);
      for(let k=0;k<2;k++)curtain(c,f,.868,w-.899,1.394+k*3.711,2.635+k*3.711,Math.round(w/1.097),1,.109,trim,'#506060',k);
      for(const x of [w*.285,w*.653])drain(c,f,x,.111,H,zinc,.338);
      return;
    }
    if(j===2)entry(c,f,m-1.591,landing(c,f,m-1.591,.423),1.53,2.286,'#6c604d');
    if(j===0)rowLights(c,f,.627,w-.627,5.17,1.577,3.1,1.83,trim,j);
    return;
  }
  if(front && s.portico==='energy'){
    const u=m-.39,Y=landing(c,f,u,1.201,3.078);
    // High portico and full-width glazed gallery on the first landing.
    block(b,f,u-5.916,u+5.914,3.968,7.343,-.072,2.184,paint('#a69e92'));
    curtain(c,f,u-5.635,u+5.635,4.417,7.143,8,3,2.186,trim,'#646d70');
    block(b,f,u-6.147,u+6.149,7.302,7.479,-.104,2.491,blue);
    block(b,f,u-5.551,u+5.55,3.802,3.961,.142,2.506,trim);
    b.face(f.point(u-5.482,3.942,2.294),f.point(u+5.479,3.942,2.294),f.point(u,4.435,2.294),red);
    letters(c,f,u,4.124,2.437,2.317,.317,'ЭНЕРГИЯ','#efe6cf');
    for(const k of [-1,1]){
      const side=u+k*5.47;
      block(b,f,side-.147,side+.147,.126,4.09,1.469,1.881,trim);
      light(c,f,u+k*3.513,Y+.393,2.698,1.778,3,k+7,trim);
      beam(b,f.point(side,3.872,2.282),f.point(u,4.391,2.282),.212,.219,red);
      drain(c,f,u+6.111*k,.303,H);
    }
    entry(c,f,u,Y,1.824,2.265,'#6c4032',.071,false,false,true);
    steps(c,f,u,Y,10.498,.013,2.424,true);
    board(c,f,u-1.523,Y+1.652,.121,.878);
    plaque(c,f,u+6.516,3.634,.134,'2А',1.164,.509);
    for(const v of [-1,1]){
      const x=u+v*4.297;
      const t=wallFrame(xz(f.point(u+v*5.917,0,v>0?2.09:.12)),xz(f.point(u+v*5.917,0,v>0?.12:2.09)),f.point(u,0)[1]);
      curtain(c,t,.076,t.length-.077,4.413,7.153,2,3,.052,trim,'#546467');
      block(b,f,x-.162,x+.159,Y,Y+.548,.342,.694,metal);
      block(b,f,x-.182,x+.178,Y+.519,Y+.603,.323,.715,shadow);
    }
    c.detail(n=>{
      for(let i=0;i<6;i++){
        const x=w-3.095+i*.406,[X,h,Z]=f.point(x,0,2.254),g=c.at(X,Z)-h;
        for(let j=0;j<9;j++){
          const p=k=>f.point(x,g+.078+.728*Math.sin(k*Math.PI/9),2.177+.544*Math.cos(k*Math.PI/9));
          beam(n,p(j),p(j+1),.039,.041,metal);
        }
      }
    });
    light(c,f,u,7.655,1.457,1.929,2,1,trim);
    apron(c,f,u,14.792,9.32);
    return;
  }
  const admin=s.style==='admin';
  if(admin&&front)return enterpriseCentre(c,f,s);
  if(admin||nursery){
    const spans=Math.max(1,Math.floor(w/step));
    for(let i=0;i<=spans;i++){
      const x=clamp(i*w/spans,.25,w-.25);
      block(b,f,x-.194,x+.194,.584,H-.268,-.04,.084,tone(fill,1.109));
    }
    if(admin)block(b,f,-.069,w+.069,H-.814,H+.217,-.096,.211,col);
    if(nursery)for(let y=pitch,n0=1;n0<n;y+=pitch,n0++)plane(b,f,0,w,y+.169,y+.332,.094,tone(col,1.265));
  }
  if(s.style==='shutters'){
    for(let i=1;i<5;i++){
      const x=i*w/5;
      plane(b,f,x-1.124,x+1.124,.43,1.602,.014,paint('#cec9b4'));
    }
    if(w<17 && !front){
      if(j===2)entry(c,f,mid,landing(c,f,mid,.626));
      light(c,f,mid,4.734,1.257,1.45,2,j);
      return;
    }
  }
  const count=Math.max(1,Math.round(w/step)),dx=w/count;
  let u=front && count%2===1 && !s.door?m:mid;
  const big=front && s.portico==='admin';
  const skip=front?(big?4.61:2.171):0;
  const rim=admin?1.932:1.859;
  for(let k=0;k<count;k++){
    const x=(k+.5)*dx;
    if(big && Math.abs(x-u)<skip)continue;
    if(s.style==='shutters'){
      for(let q=0;q<n;q++){
        if(front && q===0 && Math.abs(x-u)<skip)continue;
        const y=q*pitch+y0;
        plane(b,f,x-dx*.491,x+dx*.491,y-.057,y+1.661,.041,paint(k%2?'#b67798':'#8278ad'));
        light(c,f,x,y,dx*.697,1.55,3,k+q,trim,.048);
      }
    }else for(let q=0;q<n;q++){
      if(front && q===0 && Math.abs(x-u)<skip)continue;
      const t=q*pitch+y0;
      const W=Math.min(2.534,dx*(nursery?.735:stone?.355:admin?.623:.571));
      light(c,f,x,t,W,Math.min(rim,pitch*.485),W>1.865?3:2,k+q+j,trim,nursery||admin?.116:.044,nursery||admin);
    }
  }
  if(big){
    block(b,f,m-4.618,m+4.618,.38,H-.01,-.07,.931,paint('#dee1d8'));
    curtain(c,f,m-3.78,m+3.78,1.421,6.733,7,4,.952,trim,'#556571');
    doorway(c,f,m,.502,2.008,'#51748a',false,1.056);
    block(b,f,m-4.363,m+4.363,3.151,3.5,.871,2.884,paint('#355475'));
    plaque(c,f,m,6.956,1.131,s.number,1.247,.632);
    apron(c,f,m,12.04,5.019);
  }else if(front){
    const Y=landing(c,f,u,s.style==='shutters'?.957:.365);
    entry(c,f,u,Y,nursery?1.362:1.268,2.168,s.style==='shutters'?'#405d76':'#644d41',.16,true,nursery);
    apron(c,f,u,3.217,4.851);
    if(s.number)plaque(c,f,u+1.115,2.024,.287,s.number,.782,.416);
  }
  if(w>9)for(const v of [.247,w-.247])drain(c,f,v,.16,H,zinc,.262);
}
function workshopFront(c,f,j,s){
  const b=c.b,H=s.height,w=f.length;
  if(s.style==='komm7'){
    block(b,f,0,w,H-.347,H+.08,-.126,.116,paint('#968573'));
    if(j===s.front){
      // На юге трое тёмных гаражных ворот, без наддверных окон.
      for(let i=0;i<s.gates;i++){
        const u=(i+.5)*w/s.gates;
        gate(c,f,u,landing(c,f,u,.058,.21),4.076,2.831,s.accent,false,i);
        apron(c,f,u,5.632,4.852);
      }
      block(b,f,0,w,3.516,4.05,-.067,.117,trim);
    }else if(j===6){
      for(const x of [4.253,7.416,10.579,13.742]){
        const col=paint('#885043');
        light(c,f,x,1.325,2.477,2.246,3,3,zinc);
        for(let u=x-1.18;u<=x+1.19;u+=.121)
          plane(b,f,u,u+.057,1.302,3.613,.177,col);
        for(let y=1.31;y<3.64;y+=.548)plane(b,f,x-1.23,x+1.23,y,y+.055,.181,col);
      }
    }else if(j===4){
      entry(c,f,w*.224,.138,1.21,2.166,'#575b5b',.104,true);
      for(const x of [w*.44,w*.69,w*.84])light(c,f,x,2.971,1.93,.54,2,4,zinc);
      // Невысокая решётчатая мачта над крайним отсеком.
      const point=(u,y,d)=>f.point(w*.734+u,H+y,d-5.765);
      for(let i=0;i<9;i++){
        const y=1.472*i,r=.328-.014*i;
        for(const [x,d]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          beam(b,point(x*r,y,d*r),point(x*(r-.014),y+1.472,d*(r-.014)),.062,.062,metal);
          beam(b,point(x*r,y,d*r),point(d*(r-.014),y+1.472,-x*(r-.014)),.033,.033,metal);
        }
      }
      beam(b,point(0,13.161,0),point(0,14.878,0),.063,.063,metal);
      for(const y of [10.81,12.44])for(const x of [-1,1]){
        beam(b,point(0,y,0),point(x*.71,y,0),.062,.062,metal);
        beam(b,point(x*.71,y-.614,0),point(x*.71,y+.458,0),.127,.134,zinc);
      }
    }else if(j===2)rowLights(c,f,1.267,w-.758,3.042,.669,5.225,2.21,zinc);
    if(w>12)drain(c,f,.322,.038,H,metal);
    return;
  }
  const main=j===s.front,extra=s.sideGates?.includes(j),parts=s.style==='parts',auto=s.form==='auto',door=s.style==='shutters';
  const end=main||extra||auto&&j===0;
  cornice(c,f,H);
  if(auto){
    for(const x of [.292,w-.292])block(b,f,x-.294,x+.294,.27,H,-.13,.129,blue);
    block(b,f,-.114,w+.115,H-.951,H+.076,-.086,.147,blue);
    plane(b,f,0,w,.141,.617,.035,blue);
  }
  siding(c,f,.523,H-.411,parts?.321:.21,tone(s.wall,.881),true);
  if(main&&auto){
    curtain(c,f,1.05,w*.572,.728,H-1.184,10,2,.021,trim,'#4e616a');
    doorway(c,f,w*.279,landing(c,f,w*.279,.317),2.111,'#cbc9ba',false,.128);
    plaque(c,f,w*.31,H-.487,.196,s.label,14.82,.889,'#e9e5d7','#be2926');
    entry(c,f,w*.849,.251,1.216,2.167,'#626564',.11,true);
    light(c,f,w*.682,1.509,2.865,1.476,3,0);
    apron(c,f,w*.368,w*.724,6.298);
  }else if(end){
    const n=auto?2:main?s.gates:Math.max(1,Math.floor(w/8.181));
    const a=auto?w*.433:parts?w*.216:.626;
    const dx=(w-a-.517)/n,gw=clamp(.816*dx,1.5,auto?3.664:4.256);
    const h=Math.min(H-(auto?1.34:.652),auto?3.55:door?2.73:3.896);
    for(let k=0;k<n;k++){
      const u=a+(k+.5)*dx,[x,y,z]=f.point(u,0,.42);
      const level=c.at(x,z)-y+.066;
      gate(c,f,u,level,gw,h,auto?'#cac8bc':door?'#bdbeb5':s.accent,auto||door,k);
      apron(c,f,u,gw+.566,4.762);
      if(dx>7.137)light(c,f,u-dx*.397,1.749,1.211,1.287,2,k);
      if(h>3.2)light(c,f,u,h*.706+level,gw*.531,.365,3,k,metal,.143);
    }
    if(w>13.1){
      let u=parts?2.01:auto?2.891:.932;
      if(auto)light(c,f,5.216,1.613,2.141,1.325,2,1);
      if(door)u=w*.335;
      entry(c,f,u,landing(c,f,u,.197),1.064,2.167,auto||door?'#384f79':'#685e56',.077,false);
    }
    if(parts)plaque(c,f,3.774,3.276,.156,s.label,5.777,.637,'#438873','#faf4e6');
  }else{
    if(w>7.75){
      const y=H>4?H-1.934:1.667;
      rowLights(c,f,.897,w-.825,y,.867,6.764,2.365,zinc,j);
      if(w>19.47 && j!==2 && !auto)entry(c,f,w*.517,.191,1.138,2.012,'#565d57');
    }
  }
  if(w>7)drain(c,f,w-.273,.166,H,zinc,.279);
}

// Мира, 12А. Front facing the pass between the two pavilions, green
// ribbed parapet and single shutter by the curved pavement to the east.
function landysh(c,r,s){
  const Y=levels(c.at,r).base,{b}=c,H=s.height,green=paint('#347044');
  const walls=solid(c,r,Y,H,'#a45433','brick',.559,'#a69b8a');
  flat(c,r,Y,H,'#7c8173',green,.094);
  for(const [j,f]of walls.entries()){
    const w=f.length;
    block(b,f,-.194,w+.192,H-1.051,H+.143,-.152,.332,green);
    block(b,f,-.194,w+.192,H-1.084,H-1.012,.174,.37,paint('#275834'));
    c.detail(n=>{
      for(let x=-.12;x<w+.16;x+=.135)plane(n,f,x-.019,x+.021,H-.991,H+.091,.351,tone(green,.637));
    });
    if(j===0){
      const u=w*.534,y=landing(c,f,u,.66,2);
      for(const x of [2.047,4.191,w-4.24,w-2.512]){
        light(c,f,x,1.126,.892,1.842,1,j,trim,.024);
        gate(c,f,x,1.143,.937,1.846,'#e2dfd5',true,0,.153);
      }
      entry(c,f,u,y,1.488,2.189,'#854432',.127,false,false,true);
      steps(c,f,u,y,3.904,0,1.855,true);
      for(const x of [u-2.164,u+2.164]){
        const [X,Y,Z]=f.point(x,0,1.696);
        block(b,f,x-.064,x+.062,c.at(X,Z)-Y-.069,3.313,1.63,1.758,green);
        beam(b,f.point(x,2.807,1.688),f.point(x,3.269,.312),.069,.077,green);
      }
      block(b,f,u-2.345,u+2.345,3.256,3.384,-.089,1.933,green);
      c.detail(n=>{
        for(let x=u-2.223;x<u+2.331;x+=.351){
          beam(n,f.point(x,3.29,1.84),f.point(x+.158,3.076,1.84),.031,.031,metal);
          beam(n,f.point(x+.158,3.076,1.84),f.point(x+.34,3.29,1.84),.031,.032,metal);
        }
      });
      unit(c,f,w-1.128,2.572);
      plaque(c,f,5.673,2.535,.124,s.number,.915,.464);
      apron(c,f,u,6.061,4.194);
    }else if(j===1){
      const h=H-1.104;
      plane(c.brick,f,w-7.266,w,.521,h,.038,paint('#cd9259'));
      for(const x of [.258,3.244,6.522,w-6.357]){
        block(b,f,x-.061,x+.058,.568,h,-.019,.092,paint('#8a462b'));
      }
      gate(c,f,w*.341,1.184,1.691,1.912,'#3e4b43',true);
      entry(c,f,w-6.204,.482,1.107,2.128,'#4f4436',.118,false);
      for(const [i,x]of [w-3.536,w-1.427].entries()){
        const tint=paint(i?'#895b4d':'#4d302e');
        block(b,f,x-.957,x+.957,.62,3.311,.014,.112,tint);
        c.detail(n=>{
          for(let j=0;j<22;j++){
            const q=j*.285,g=(j+1)*.285;
            beam(n,f.point(x+.693*Math.cos(q),1.976+.924*Math.sin(q),.134),
              f.point(x+.693*Math.cos(g),1.976+.924*Math.sin(g),.134),.058,.053,i?trim:red);
          }
          for(const y of [1.318,2.346,2.541])plane(n,f,x-.606,x+.608,y,y+.071,.154,tone(tint,2.352));
        });
      }
      letters(c,f,w-2.296,3.963,.406,1.845,.552,'Д Ы М','#e0b172','serif');
      flowerStrip(c,f,1.224,13.017,.547,.723,6);
      drain(c,f,w-4.892,.158,3.487,green,.254);
    }else if(j===2){
      const u=2.913;
      entry(c,f,u,.535,1.332,2.216,'#dcd8c9',.076,false,true);
      block(b,f,u-1.213,u+1.207,2.933,3.157,-.04,1.296,green);
      for(const x of [u-1.043,u+1.046])beam(b,f.point(x,2.571,.072),f.point(x,2.962,1.174),.053,.053,green);
      board(c,f,u+1.102,1.984,.082,.626);
      apron(c,f,u,4.608,3.104);
    }
  }
}
function retail(c,f,j,s){
  const b=c.b,w=f.length,H=s.height,front=s.front===j,side=j===s.returnSide,style=s.style;
  const low=style==='kiosk',end=style==='end',slate=style==='dark',classic=style==='classic';
  const isLion=style==='lion',salon=style==='salon',clinic=style==='clinic';
  const accent=paint(s.accent),base=paint('#8c8478');
  const depth=.058;
  const top=H-(classic?.847:slate?1.289:isLion?1.162:.909);
  const signed=front || side;
  if(!salon && !clinic){
    if(isLion){
      const Q=(x,y,d)=>f.point(x,y,d);
      b.quad(Q(-.482,top,.478),Q(w+.482,top,.478),Q(w+.044,H,.036),Q(-.044,H,.036),accent);
      c.detail(n=>{for(let x=.28;x<w;x+=.276)beam(n,Q(x,top,.48),Q(x,H,.046),.028,.035,tone(accent,.722));});
    }else{
      block(b,f,-.153,w+.153,top,H+.081,-.134,.236,accent);
      if(low||slate||end)siding(c,f,top,H,.238,tone(accent,.83),true,.25);
      block(b,f,-.186,w+.186,top-.053,top+.039,.03,.316,tone(accent,.671));
    }
  }
  if(!slate)plane(b,f,0,w,.04,low?.361:.426,.047,base);
  if(front&&isLion)return lionShop(c,f,s,top);
  if(isLion&&j===2){
    // Красная дверь на южной стене выходит в разрыв между двумя магазинами.
    const u=w-1.641;
    entry(c,f,u,landing(c,f,u,.286,1.158),1.207,2.074,'#742f2e',.084,false);
    board(c,f,u+1.012,2.017,.074,.46);
    light(c,f,w-5.292,1.132,1.023,1.39,1,7,trim,.043);
    apron(c,f,u,2.27,2.286);
    return;
  }
  if(slate){
    // The annex has a wall of pale horizontal siding. The street door
    // is next to the red fascia of the neighbouring shop on the right.
    siding(c,f,.291,top-.016,.196,paint('#ad9e83'),false,.063);
    if(front){
      const door=w*.194;
      entry(c,f,door,landing(c,f,door,.327),1.115,2.136,'#615242',.123,false,true);
      block(b,f,door-.796,door+.792,2.645,2.788,.033,.283,zinc);
      board(c,f,door-1.097,1.967,.072,.533);
      marketLogo(c,f,w-1.263,H-.584,.339,1.268,'Суши Мастер');
      letters(c,f,w-4.315,H-.321,.347,3.173,.568,'СУШИ','#fffaf2','round');
      letters(c,f,w-4.301,H-.894,.35,4.052,.646,'МАСТЕР','#fffaf2','round');
      apron(c,f,door,3.826,3.475);
    }else if(j===2){
      for(const x of [3.983,9.836])unit(c,f,x,1.842,.102);
      for(const x of [2.069,7.043])gate(c,f,x,1.326,1.421,1.247,'#b5aca1',true);
    }else if(j===3)entry(c,f,w*.433,.178,1.044,2.14,'#6f5e53',.063,false);
    return;
  }
  if(!signed){
    if(w>9 && !end && !low && !isLion && !salon && !classic){
      rowLights(c,f,.731,w-.746,1.633,Math.min(.868,top-1.836),5.842,1.268,zinc,j);
    }
    if(w>9 && j===(s.front+2)%4 && !end && !low){
      entry(c,f,clamp(w*.226,1.109,w-1.112),.245,1.112,2.173,'#676456',.075,false);
    }
    if(w>4)drain(c,f,w-.218,.114,H,zinc,.391);
    if(w>10 && s.side==='roll')gate(c,f,w*.659,.114,2.456,2.643,'#847b6c',true);
    if(w>4&&!isLion)siding(c,f,.51,top-.014,.695,tone(s.wall,.864),true,.032);
    return;
  }
  const u=clamp(w*(s.door??.5),1.187,w-1.227);
  const Y=landing(c,f,u,salon?.314:low?.205:clinic?.375:.289);
  const dWidth=low?1.041:clinic?1.223:1.598;
  if(salon){
    for(const k of [-1,1]){
      const x=u+k*w*.324;
      entry(c,f,x,.172,1.158,2.106,'#874c3b',.056,false);
      const r=1.106,at=(j,d)=>f.point(x+r*Math.cos(j*Math.PI/12),2.423+.322*Math.sin(j*Math.PI/12),d);
      for(let j=0;j<12;j++){
        b.quad(at(j,.076),at(j+1,.076),at(j+1,1.285),at(j,1.285),paint('#7d4534'));
        beam(b,at(j,1.293),at(j+1,1.293),.044,.049,metal);
      }
      for(const s of [-1,1])beam(b,f.point(x+s*.943,1.997,.109),f.point(x+s*.952,2.56,1.147),.047,.05,metal);
    }
    block(b,f,u-1.668,u+1.665,.148,3.452,-.021,.119,trim);
    curtain(c,f,u-1.59,u+1.59,2.562,3.387,3,1,.137,trim,'#8e9496');
    plane(b,f,u-.581,u+.639,H+2.415,H+2.939,.079,shadow);
    for(let t=H+2.434;t<H+2.954;t+=.094)block(b,f,u-.587,u+.645,t,t+.022,.083,.15,metal);
    block(b,f,u+1.783,u+3.229,2.697,3.732,.014,.051,blue);
    for(let j=0;j<7;j++)plane(b,f,u+1.865,u+3.13-(j%3)*.076,2.826+j*.126,2.904+j*.126,.073,trim);
    letters(c,f,u+1.051,H+1.107,.12,2.115,.656,'Красное','#dc3635','slant');
    letters(c,f,u-1.063,H+1.109,.12,2.141,.649,'&Белое','#f1ede3','slant');
  }else if(classic||end||clinic){
    const ww=clinic?2.332:end?1.318:1.523;
    if(!front)rowLights(c,f,.658,w-.613,1.032,1.44,3.01,2.263,trim,j);
    else if(!end || w>=10){
      for(const [l,t] of [[.609,u-1.238],[u+1.237,w-.625]]){
        if(t-l<1.047)continue;
        const count=Math.max(1,Math.round((t-l)/(classic?2.791:3.518)));
        const step=(t-l)/count;
        for(let k=0;k<count;k++){
          const center=l+step*(k+.5),W=Math.min(step*.746,ww),hi=Math.min(top-.293,2.677);
          light(c,f,center,.936,W,hi-.936,Math.round(W/.862),k+j,white,depth,classic||clinic);
          if(classic)block(b,f,center-W/2-.125,center+W/2+.125,hi+.1,hi+.243,.049,.173,trim);
        }
      }
    }
    if(front&&s.label){
      const ink=classic?'#ffe7a4':'#fff8e4';
      const width=Math.min(w-.58,Math.max(3.086,s.label.length*.732));
      plaque(c,f,clamp(u,width/2+.158,w-width/2-.158),clinic?H-.326:(top+H)/2,clinic?.138:.269,s.label,width,clinic?.565:.763,clinic?'#81544b':s.accent,ink);
    }
  }else{
    if(low)curtain(c,f,.299,w-.266,.711,H-.926,Math.max(2,Math.round(w/1.266)),2,.077,trim,'#436372');
    else for(const [a,z]of [[.397,u-1.181],[u+1.181,w-.386]]){
      if(z-a<1.53)continue;
      curtain(c,f,a,z,.871,H-1.196,Math.round((z-a)/1.068),2,.065,white,'#435a5e');
    }
    if(s.label)plaque(c,f,w/2,(top+H)/2,.275,s.label,Math.min(w-.451,s.label.length*.755+.88),.719,s.accent,'#fcf6e9');
  }
  if(front){
    const hasHood=classic&&Y<.722;
    entry(c,f,u,Y,dWidth,Math.min(2.187,H-Y-.568),classic?'#773c28':'#546b71',depth+.092,hasHood,true);
    if(s.number && w>9)plaque(c,f,w-.749,1.927,.211,s.number,.794,.406);
    if(classic)for(const t of [u-1.306,u+1.306])block(b,f,t-.164,t+.164,.056,top,-.077,.275,trim);
    apron(c,f,u,Math.min(w+.533,low?4.823:8.165),4.147);
  }
  if(w>9)drain(c,f,.197,.185,H,zinc,.328);
}
// 50 лет ВЛКСМ, 5. Two sets of windows, a single service door and
// the long handrail turn towards the street on the west face.
function monetka(c,f,s,front){
  const {b}=c,w=f.length,H=s.height,green=paint('#51933f'),orange=paint('#d26628');
  const roof=paint('#9d4536'),lip=H-1.27;
  block(b,f,-.083,w+.083,-.987,.231,-.085,.094,green);
  block(b,f,-.001,w+.007,lip-.367,lip,-.066,.143,orange);
  const roofAt=(x,t)=>f.point(x,lip+t*1.465,.818-.733*t);
  b.quad(roofAt(-.812,0),roofAt(w+.812,0),roofAt(w+.084,1),roofAt(-.084,1),roof);
  block(b,f,-.816,w+.82,lip-.116,lip,-.142,.825,metal);
  block(b,f,-.843,w+.842,lip-.086,lip+.032,.801,.897,trim);
  c.detail(n=>{
    for(let x=.093;x<w;x+=.266)beam(n,roofAt(x,0),roofAt(x,1),.032,.047,tone(roof,.766));
    for(let t=.188;t<1;t+=.191)beam(n,roofAt(-.812+.72*t,t),roofAt(w+.812-.72*t,t),.039,.037,tone(roof,.627));
    for(let u=.55;u<w;u+=1.163)plane(n,f,u-.014,u+.014,.202,lip-.342,.024,paint('#cac0ac'));
  });
  if(!front){
    unit(c,f,3.027,2.141);
    for(const x of [5.452,7.338,8.327])shaft(c,f,x,H,.312,1.457,-1.652,'#c6c5c0');
    for(const x of [1.28,w-.26])drain(c,f,x,-.355,lip,zinc,.262);
    return;
  }
  for(const a of [4.062,12.691]){
    const r=a+5.495;
    curtain(c,f,a,r,1.126,2.926,6,2,.097,metal,'#313e43',Math.floor(a));
    for(const [y,t,col] of [[1.163,1.284,green],[1.302,1.429,orange],[2.743,2.909,orange]])plane(b,f,a+.059,r-.061,y,t,.213,col);
    for(const x of [a+2.461,r-.512])marketLogo(c,f,x,1.552,.232,.861,'Монетка');
  }
  for(const y of [3.819,4.374])beam(b,f.point(9.081,y,.602),f.point(15.117,y,.602),.056,.072,metal);
  for(const x of [9.296,12.172,14.852])beam(b,f.point(x,3.632,.55),f.point(x,4.616,.55),.054,.057,metal);
  letters(c,f,11.671,4.293,.671,5.341,1.251,'монетка','#f47a2f','slant','#713621');
  marketLogo(c,f,14.901,4.513,.732,1.199,'Монетка');
  letters(c,f,15.362,2.956,.283,3.31,.454,'ГЛАВПИВО','#ffefdc','sans','#623227');
  const u=20.971,y=landing(c,f,u,.156);
  block(b,f,u-1.48,u+1.47,-.178,2.791,-.019,.514,orange);
  doorway(c,f,u,y,1.775,'#ad4e24',false,.553,true);
  block(b,f,u-1.661,u+1.657,2.585,3.19,.484,1.612,orange);
  letters(c,f,u-.169,2.905,1.631,1.759,.47,'В Х О Д','#fffce7');
  marketLogo(c,f,u+1.053,2.919,1.639,.473,'Монетка');
  board(c,f,u-1.212,y+1.314,.574,.412);
  steps(c,f,u,y,4.77,.093,1.864,true);
  sideRamp(c,f,u-2.385,11.162,y,.554,1.926);
  entry(c,f,2.34,.095,1.643,2.168,'#a7a79d',.089,false);
  apron(c,f,w*.5,w+.61,5.318,'#a89e90');
  for(const x of [9.847,18.355]){
    const [X,Y,Z]=f.point(x,0,3.211),h=c.at(X,Z)-Y;
    block(b,f,x-.224,x+.223,h+.058,h+.674,3.006,3.436,orange);
    block(b,f,x-.239,x+.238,h+.661,h+.737,2.987,3.456,shadow);
  }
  for(const x of [.213,w-.241])drain(c,f,x,-.439,lip,zinc,.265);
}

function modernMarket(c,f,j,s){
  const {b}=c,H=s.height,w=f.length,front=j===s.front,other=j===6;
  const edge=paint('#716f69'),base=paint('#a7a59e');
  if(front||j===5||j===7){
    siding(c,f,-.266,H+.084,.13,edge,true,.032);
    c.detail(n=>{
      for(let u=.211;u<w;u+=.261)plane(n,f,u-.016,u+.015,-.238,H,.037,paint('#aca79e'));
    });
  }else block(b,f,-.004,w+.004,.029,H,-.132,.069,base);
  block(b,f,-.118,w+.113,H-.08,H+.09,-.237,.154,edge);
  if(!front&&!other){
    if(j===1){
      gate(c,f,w*.302,landing(c,f,w*.302,.198),3.412,3.131,'#817970',true,0,.128);
      entry(c,f,w*.562,.311,1.173,2.154,'#6e7069',.124,true);
    }
    if(w>6)drain(c,f,w-.204,.104,H,zinc,.17);
    return;
  }
  // Сивкова, 18. The facade close to the street has bare metal ribs,
  // with a second, smaller entrance in the rear wing.
  const u=front?w*s.door:w*.478,y=landing(c,f,u,front?.528:.583);
  const doorW=front?1.667:1.422,portal=front?1.089:1.486;
  for(const x of [u-(front?4.028:3.728),u+(front?4.576:3.728)]){
    const width=front?1.592:1.272;
    block(b,f,x-width/2-.111,x+width/2+.112,1.355,2.963,-.019,.089,edge);
    light(c,f,x,1.432,width,1.42,2,j+3,front?zinc:trim,.093);
    block(b,f,x-width/2-.075,x+width/2+.075,2.878,2.962,.169,.292,edge);
  }
  const top=y+2.329;
  for(const x of [u-portal,u+portal])block(b,f,x-.065,x+.065,.123,top,-.063,.461,base);
  block(b,f,u-portal,u+portal,top,top+.122,-.052,.53,metal);
  doorway(c,f,u,y,doorW,'#88877e',false,.143,true);
  const stepWidth=front?3.332:3.157;
  steps(c,f,u,y,stepWidth,.091,1.937,true);
  const sign=front?u:u-3.583;
  marketLogo(c,f,sign+1.695,top+.504,.24,.641,'Пятёрочка');
  letters(c,f,sign-.312,top+.517,.218,3.207,.603,'Пятёрочка','#c32d2d','sans','#722520');
  if(front){
    marketLogo(c,f,w-1.029,4.233,.227,1.121,'Пятёрочка');
    sideRamp(c,f,u+stepWidth*.5,20.948,y,.564,1.933);
  }
  board(c,f,u-.037-portal,y+1.517,.465,.329);
  apron(c,f,front?u+1.618:u,front?13.294:5.564,4.217);
}
function market(c,f,j,s){
  const H=s.height,w=f.length,b=c.b,front=j===s.front,side=j===s.returnSide;
  const {style}=s,coin=style==='coin',disc=style==='discount',five=style==='five',magnit=style==='magnit',long=style==='longHall';
  if(style==='modernFive')return modernMarket(c,f,j,s);
  const col=paint(s.accent),tint=coin?paint('#468248'):tone(s.wall,.736);
  if(disc||long)siding(c,f,.547,H-.059,long?1.744:.235,tone(s.wall,.782));
  if(coin||magnit||five)siding(c,f,.499,H-.145,.426,tone(s.wall,.851),false);
  if(coin&&(front||side))return monetka(c,f,s,front);
  const coloured=(front||side)&&!(disc||long);
  const band=long?2.344:coloured?H-1.298:H-.266;
  const main=long||coloured||coin?col:tone(s.wall,.86);
  block(b,f,-.067,w+.067,band,long?3.175:H+.121,-.099,.193,main);
  block(b,f,0,w,.082,.483,-.044,.112,tint);
  if(!front&&!side){
    if(w>12 && (j+2)%4===s.front%4){
      gate(c,f,w*.305,landing(c,f,w*.305,.184),3.478,Math.min(3.071,H-.904),'#847e71',true);
      entry(c,f,w*.543,.361,1.197,2.14,'#717064',.077,true);
      apron(c,f,w*.412,7.721,5.02);
    }
    if(w>8)for(const v of [.355,w-.346])drain(c,f,v,.116,H,zinc,.261);
    if(w>24 && !long)for(let t=2.92;t<w-1.811;t+=8.983)light(c,f,t,H-1.843,1.662,.597,2,j);
    return;
  }
  const u=clamp(w*(s.door??.5),1.741,w-1.776),deck=landing(c,f,u,magnit?.575:.303);
  const hi=long?2.184:disc?3.255:H-1.514;
  if(magnit)block(b,f,-.11,w+.113,H-1.31,H-1.113,-.023,.421,tone(s.accent,.856));
  if(long){
    // Along the fenced return the sports hall presents a continuous high side.
    for(let i=.24;i<w;i+=6.37)block(b,f,i-.084,i+.084,.41,H,-.022,.133,tone(s.accent,.91));
    if(w>12)rowLights(c,f,1.056,w-1.041,.832,.937,5.088,3.891,metal);
  }else if(disc && front){
    // № 11. Две витрины между простенками. Справа красный козырёк
    // вынесен над стеклянным тамбуром почти до края входной площадки.
    for(const [l,r]of [[.518,.728],[.814,.977]]){
      curtain(c,f,l*w,r*w,.679,3.062,3,1,.046,trim,'#47595e');
    }
    block(b,f,.216,w*.412,3.284,4.731,-.121,2.056,paint('#cb3724'));
    for(const u of [.49,w*.396])block(b,f,u-.051,u+.051,-.103,3.39,1.722,1.829,zinc);
    curtain(c,f,.524,3.791,.24,3.229,3,1,1.646,trim,'#535754');
    block(b,f,w*.395,w*.411,.021,3.313,-.105,1.796,paint('#898884'));
    block(b,f,w*.417,w*.974,H-.943,H+.433,-.26,.143,paint(s.wall));
    block(b,f,w*.261,w*.725,H-.088,H+.834,-.368,.153,paint(s.wall));
    letters(c,f,w*.627,4.369,.267,w*.326,1.16,s.label,'#342e2b','sans','#eee7d8',1);
    for(const [i,k]of ['#ae3d2c','#dba437','#569348'].entries()){
      const t=w*.927-i*.647;
      for(const [rd,col,d] of [[.678,trim,.236],[.619,shadow,.253],[.465,paint(k),.271]]){
        const P=j=>f.point(t+rd*Math.cos(j*Math.PI/10),4.389+rd*Math.sin(j*Math.PI/10),d+i*.067);
        for(let j=0;j<20;j++)b.face(f.point(t,4.389,d+i*.067),P(j),P(j+1),col);
      }
    }
  }else if(magnit){
    // № 15А. Невысокий ряд световых окон тянется вдоль торгового зала.
    const l=front?8.527:7.919,r=front?33.725:w-4.364;
    curtain(c,f,l,r,2.079,3.193,Math.round((r-l)/1.286),1,.079,trim,'#506964',j);
    for(let x=l+.198;x<r-.295;x+=2.568)plane(b,f,x-.19,x+1.023,2.592,2.657,.234,trim);
    if(front){
      curtain(c,f,.213,u-1.903,.576,3.58,3,2,.054,trim,'#597168');
      curtain(c,f,u+1.921,8.477,.737,3.58,2,2,.054,trim,'#597168');
      curtain(c,f,35.74,37.056,2.079,3.193,2,1,.071,trim,'#506964');
    }else curtain(c,f,r+.053,w-.236,.522,3.54,4,2,.062,trim,'#597168');
  }else if(front){
    const start=.652,end=w-.652;
    for(const [l,h]of [[start,u-1.5],[u+1.531,end]]){
      if(h-l<1.175)continue;
      const n=Math.max(1,Math.round((h-l)/(five?4.8:4.103))),dx=(h-l)/n;
      for(let k=0;k<n;k++){
        const x=l+dx*(k+.5),width=dx*(five?.581:.767);
        curtain(c,f,x-width/2,x+width/2,.862,hi,Math.max(1,Math.round(width/.917)),2,.058,trim,'#485c5c',j+k);
      }
    }
  }
  if(front){
    if(long)entry(c,f,u,deck,1.377,2.158,'#756252',.224,true);
    else if(disc)doorway(c,f,u,deck,2.211,'#a8aaa6',false,1.664);
    else{
      const color=magnit?'#c9c6bd':'#576457';
      const loH=deck+2.616;
      block(b,f,u-1.864,u+1.864,.087,loH,-.154,.542,paint(color));
      doorway(c,f,u,deck,2.211,color,false,.584,magnit);
      block(b,f,u-2.021,u+2.021,loH-.124,loH+.138,-.144,1.819,paint(color));
      if(magnit){
        steps(c,f,u,deck,5.318,0,1.881,true);
        sideRamp(c,f,u+2.659,u+9.384,deck,.483,1.841);
        block(b,f,u-1.922,u-1.168,deck,loH,.591,.725,red);
        marketLogo(c,f,u-1.542,loH-.471,.748,.605,'Магнит');
        board(c,f,u-1.541,loH-1.206,.735,.465);
      }
    }
    apron(c,f,u,Math.min(10.731,w),7.23);
    if(s.label&&!disc){
      const W=Math.min(w-.439,magnit?9.33:8.491);
      const t=clamp(u,W/2+.204,w-W/2-.204);
      if(five){
        for(const i of [-1,0,1])block(b,f,t+i*W*.428-.039,t+i*W*.428+.039,H-.08,H+.83,.076,.151,metal);
        for(const y of [H+.121,H+.679])beam(b,f.point(t-W*.464,y,.153),f.point(t+W*.466,y,.153),.045,.06,metal);
        marketLogo(c,f,t+3.087,H+.393,.301,1.476,'Пятёрочка');
        letters(c,f,t-.762,H+.403,.273,6.176,1.125,s.label,'#c8352b','sans','#fff7e4');
      }else if(magnit){
        marketLogo(c,f,w*.703,H-.558,.259,.851,'Магнит');
        letters(c,f,w*.626,H-.558,.264,5.124,.82,s.label,'#fffaee');
        letters(c,f,w*.546,H-.566,.26,1.012,.844,'24','#fff9ee');
        letters(c,f,w*.946,H-.558,.268,2.917,.877,'24   →','#fff9ee');
      }
    }
  }
  if(side && w>9 && magnit){
    marketLogo(c,f,w*.733,H-.597,.267,.914,'Магнит');
    letters(c,f,w*.574,H-.591,.271,6.816,.928,'МАГНИТ','#fff6ed');
  }
  if(w>6)drain(c,f,w-.228,.242,H,zinc,.295);
}
function centre(c,f,j,s){
  const H=s.height,b=c.b,w=f.length,slate=s.style==='slate',apple=s.style==='apple',front=j===s.front;
  const col=paint(s.accent),t=apple?w*.301:.161;
  siding(c,f,.556,H-.348,1.894,tone(s.wall,.701),true);
  siding(c,f,.523,H-.187,.793,tone(s.wall,.72),false,.017);
  block(b,f,-.038,w+.038,.088,slate?1.37:apple?1.344:.677,-.164,.12,apple?col:metal);
  block(b,f,-.099,w+.099,H-(apple?.821:.359),H+.16,-.14,.15,slate||apple?col:zinc);
  if(s.style==='europe'&&j===s.returnSide){
    // По южной стене ТЦ «Европа» тёмное остекление собрано в высокие
    // вертикальные группы с общим импостом на уровне второго этажа.
    for(const ratio of [.104,.291,.478,.665,.852]){
      const x=w*ratio;
      curtain(c,f,x-1.176,x+1.176,1.476,H-1.09,3,3,.06,trim,'#384243',j);
      plane(b,f,x-1.178,x+1.178,4.084,4.219,.196,trim);
    }
    for(const x of [.174,w-.163])drain(c,f,x,.162,H,metal,.246);
    return;
  }
  if(!(front || (j===s.returnSide && slate))){
    if(w>7.6){
      const door=w>14&&j===(s.front+2)%4;
      const ys=apple?[1.498,3.959,6.112]:[1.611,5.74];
      for(const y of ys){
        const bays=door&&y<2?[[.615,w*.766-1.108],[w*.766+1.108,w-.609]]:[[.61,w-.609]];
        for(const [l,r] of bays)rowLights(c,f,l,r,y,apple?1.167:1.365,slate?6.561:apple?3.324:4.467,slate?4.406:apple?1.772:2.49,slate?col:trim,j);
      }
      if(door)entry(c,f,w*.766,landing(c,f,w*.766,.403),1.357,2.209,'#666555',.036,true);
      for(const z of [.218,w-.22])drain(c,f,z,.247,H,zinc,.241);
    }
    return;
  }
  const d=slate?.387:apple?.48:.076,u=w*s.door;
  // The dark-glass shop turns just around the right corner. Past the
  // corner the two horizontal rows of windows sit in a grey tiled wall.
  const l=slate&&!front?w-3.746:t,r=w-t;
  block(b,f,l-.093,r+.092,.314,H-.132,-.03,d,slate?col:apple?metal:paint(s.wall));
  const n=Math.max(2,Math.round((r-l)/(slate?1.842:apple?1.904:1.352)));
  const lower=slate?1.395:.397,upper=apple?H-.242:slate?H-1.053:H-1.981;
  curtain(c,f,l,r,lower,upper,n,4,d+.029,slate?col:apple?zinc:paint('#acaca7'),slate?'#506964':apple?'#485d54':'#3f474c',j);
  if(apple){
    const y=H+.532;
    for(let x=t+.195;x<w-t-.071;x+=2.331)block(b,f,x,x+.094,H-.193,y+.298,.159,.449,metal);
    block(b,f,t-.141,w-t+.15,H-.285,H+.474,-.218,.681,trim);
    for(const x of [t-.088,w-t+.102])block(b,f,x-.117,x+.119,.048,H+.473,-.031,.723,trim);
    letters(c,f,w*.558,y,.725,3.624,1.526,'ЯБЛ','#bd312f','round','#6e2e29');
    marketLogo(c,f,w*.477,y+.126,.739,1.528,'Яблоко');
    letters(c,f,w*.417,y,.723,2.344,1.541,'КО','#bd312f','round','#6e2e29');
    letters(c,f,t*.502,5.755,.155,t*.797,.703,'ЭЛЕКТРОНИКА','#c44736');
    letters(c,f,w-t*.459,4.424,.137,t*.561,.617,'К О В Р Ы','#ad4048','serif');
    block(b,f,t-.162,w-t+.157,2.929,3.097,.164,.876,zinc);
    for(const x of [u-2.818,u+2.733]){
      block(b,f,x-1.021,x+1.021,2.141,2.936,.63,.69,red);
      letters(c,f,x,2.547,.71,1.611,.379,x>u?'ВХОД  →':'←  ВХОД','#fff7eb');
    }
    unit(c,f,t-1.043,4.519);
  }else if(slate){
    block(b,f,-.016,w+.021,H-1.018,H+.133,-.042,.577,col);
    const x=w*(front?.474:.775),y=H-.402;
    marketLogo(c,f,x+1.971,y,.625,.914,'Магнит');
    letters(c,f,x-.531,y,.637,3.808,.826,s.label,'#fffaf4','round','#181915');
    if(!front){
      for(const y of [1.886,6.128])rowLights(c,f,.362,l-.077,y,1.128,5.731,4.395,col,j);
      for(const x of [.227,l/2,l-.296])block(b,f,x-.063,x+.063,.935,H-.291,.036,.149,col);
    }
    for(let x=l+1.047;x<r;x+=3.566)block(b,f,x-.066,x+.067,upper-.216,upper+.038,d+.083,d+.349,shadow);
  }else{
    const ruby='#a62c36',pink='#af285d';
    for(const y of [2.539,4.096,5.739]){
      plane(b,f,l,r,y,y+.041,d+.163,paint('#b2b6b4'));
    }
    for(let i=1;i<n;i++){
      const x=l+(r-l)*i/n;
      plane(b,f,x-.022,x+.022,lower,upper,d+.164,paint('#b6b8b7'));
    }
    letters(c,f,w*.535,H-.718,.215,9.517,1.236,'Е В Р О П А',ruby,'round','#641b1e');
    letters(c,f,w*.535,H-1.555,.218,7.766,.502,'Т О Р Г О В Ы Й   Ц Е Н Т Р',ruby);
    marketLogo(c,f,5.013,H-.878,.216,1.144,'Магнит',pink);
    letters(c,f,2.878,H-.591,.217,2.941,.498,'МАГНИТ',pink,'sans','#6f2541');
    letters(c,f,2.529,H-1.179,.217,3.651,.458,'КОСМЕТИК',pink,'sans','#6f2541');
    for(const h of [2.967,3.741])block(b,f,.17,w-.184,h,h+.048,d+.103,d+.18,metal);
    letters(c,f,w-2.211,3.33,.277,2.941,.61,'OZON','#e2e6ec','round','#30355a');
    letters(c,f,17.984,3.331,.272,3.193,.461,'Красное','#ba3230','slant');
    letters(c,f,15.584,3.321,.272,1.846,.476,'& Белое','#fff8ec','slant');
    letters(c,f,4.148,3.348,.267,2.403,.395,'ДЫМНО','#f1bc45','sans');
  }
  if(front){
    const y=landing(c,f,u,slate?.772:.277,3.6);
    doorway(c,f,u,y,2.324,slate?'#485551':'#727167',false,d+.169,true);
    const width=slate?5.467:apple?6.478:8.278;
    steps(c,f,u,y,width,d,1.835,true);
    if(s.style==='europe'){
      sideRamp(c,f,u+width/2,w-.452,y,.419,1.834);
      apron(c,f,w-2.878,5.771,2.585);
    }
    if(slate){
      sideRamp(c,f,u-width*.5,.487,y,.688,2.121);
      block(b,f,u-2.078,u+2.077,y+2.382,y+2.481,d,2.306,zinc);
      for(const x of [u-1.826,u+1.83])beam(b,f.point(x,y+3.223,d+.119),f.point(x,y+2.462,2.116),.042,.046,metal);
      block(b,f,u-1.864,u-1.188,y-.025,y+2.389,.694,.861,red);
      marketLogo(c,f,u-1.531,y+2.065,.892,.596,'Магнит');
      board(c,f,u-1.543,y+1.461,.872,.457);
      board(c,f,u+1.903,y+1.344,d+.164,.624);
    }
    apron(c,f,u,Math.min(w,12.57),6.148);
  }
}
function publicFront(c,r,s,key){
  const Y=levels(c.at,r).base,H=s.height;
  const walls=solid(c,r,Y,H,s.wall,s.style==='classic'||s.style==='salon'||s.style==='twoTone'||s.style==='nursery'?'brick':'plaster',s.style==='shutters'?1.823:.415);
  publicRoof(c,r,Y,s,walls);
  for(const [j,f]of walls.entries()){
    if(f.length<.721||s.blocked?.includes(j))continue;
    if(s.form==='office')officeFront(c,f,j,s);
    else if(s.form==='workshop'||s.form==='auto')workshopFront(c,f,j,s);
    else if(s.form==='market')market(c,f,j,s);
    else if(s.form==='centre')centre(c,f,j,s);
    else retail(c,f,j,s);
  }
}

// Мира, 4А. Retain both measured arcs. The central glazed stair is a straight
// chord between them. Give the blue roof real pitch and raised dormer cheeks.
function youth(c,r){
  const {b}=c,Y=levels(c.at,r).base,H=12.246;
  const stone=paint('#a68e73'),tile=paint('#bcbebb'),sand=paint('#c7b89d'),azure=paint('#2e5283');
  const fs=solid(c,r,Y,H,tile,'plaster',3.476,stone);
  flat(c,r,Y,H,'#6e747b',metal);
  const p=axis(fs[15]);
  const stair=wallFrame(xz(p(22.276,24.132)),xz(p(16.675,24.132)),Y);
  const dormers=(f,l,r)=>{
    const P=(x,y)=>f.point(x,y,.879+1.051*(10.991-y)/3.216);
    const low=7.775,high=10.991;
    b.quad(P(l,low),P(r,low),P(r,high),P(l,high),azure);
    b.quad(P(l,high),P(r,high),f.point(r,high,-.24),f.point(l,high,-.24),leadRoof);
    for(const t of [l,r])b.quad(P(t,low),P(t,high),f.point(t,high,-1.31),f.point(t,low,-1.31),azure);
    b.quad(P(l,low),P(r,low),f.point(r,low,-1.41),f.point(l,low,-1.41),metal);
    beam(b,P(l,low),P(r,low),.096,.138,metal);
    for(let k=l+.372;k<r;k+=.383)beam(b,P(k,low),P(k,high),.036,.054,paint('#224878'));
    for(let i=1;i<7;i++){
      const y=low+i*(high-low)/7;
      beam(b,P(l,y),P(r,y),.026,.035,paint('#26446d'));
    }
    for(const t of [l+(r-l)*.294,r-(r-l)*.296]){
      const L=t-.562,R=t+.562;
      for(const [d,col]of [[.076,metal],[.133,trim],[.172,glass[1]]]){
        const a=L+d-.074,q=R-d+.074;
        const at=(u,h)=>{const v=P(u,h);return [v[0]+f.nx*d,v[1],v[2]+f.nz*d];};
        b.quad(at(a,8.666+d),at(q,8.666+d),at(q,10.01-d),at(a,10.01-d),col);
      }
      beam(b,P(t-.639,10.038),P(t+.639,10.038),.204,.159,leadRoof);
    }
  };
  const leadRoof=paint('#324c73');
  for(let i=0;i<fs.length;i++){
    const f=fs[i],w=f.length,u=w/2;
    if(i>=14){
      rowLights(c,f,.537,w-.53,1.336,1.788,4.613,1.438,trim,i);
      for(let k=0;k<2;k++)rowLights(c,f,.611,w-.611,4.859+3.514*k,1.62,3.481,1.443,trim,2*k+i);
      if(i===15){
        entry(c,f,w*.275,.333,1.187,2.178,'#626567');
        gate(c,f,w*.634,.215,2.833,2.753,'#8a877d',true);
        for(const v of [3.803,14.214,29.83,35.122])shaft(c,f,v,H,1.217,1.008,-3.006,'#bcae91');
      }else{
        const x=i===16?w*.72:w*.269;
        doorway(c,f,x,.41,1.817,'#696863',true);
        block(b,f,x-2.315,x+2.316,3.156,3.682,-.127,1.837,azure);
      }
      siding(c,f,3.57,H,1.086,tone(tile,.762));
      drain(c,f,.242,.24,H);
      continue;
    }
    const wings=i<=2 || i>=11;
    if(wings){
      block(b,f,-.095,w+.095,3.367,12.386,-.061,.364,sand);
      curtain(c,f,0,w,4.981,7.35,2,1,.401,trim,'#657575',i);
      curtain(c,f,0,w,7.373,8.55,2,1,.401,'#978976','#614f44',i);
      curtain(c,f,0,w,8.543,10.578,2,1,.401,trim,'#768884',i);
      for(const y of [4.751,10.732,11.54])block(b,f,0,w,y,y+.051,.334,.414,tone(sand,.804));
      block(b,f,-.094,w+.092,12.3,12.451,-.186,.42,sand);
      if(i===1||i===12){
        curtain(c,f,.031,w-.032,.32,3.321,4,2,.081,zinc,'#334049',i);
        entry(c,f,u,.33,1.662,2.324,'#74736b',.173,false,true);
        letters(c,f,u,11.879,.484,.791,.713,'4','#fbf6e9','sans','#554b41');
        letters(c,f,u,11.249,.483,w-.384,.749,'МИРА','#fbf6e9','sans','#554b41');
        apron(c,f,u,6.373,3.743);
      }else if(i===2||i===11)curtain(c,f,0,w,.47,3.26,2,2,.037,zinc,'#423934',i);
      else{
        const h1=i===0?1.012:.746;
        block(b,f,.373,w-.375,h1,3.119,.047,.163,paint('#5c5046'));
        for(const [j,col]of ['#536f7b','#c19353','#914636'].entries()){
          const t=2.466-j*.487;
          block(b,f,.467,w-.466,t,t+.422,.155,.211,paint(col));
          for(let n=0;n<3;n++)plane(b,f,.793,w-.781-(n+j)%2*.287,t+.078+n*.094,t+.123+n*.094,.222,trim);
        }
      }
      continue;
    }
    block(b,f,-.021,w+.022,3.432,3.634,.027,.119,metal);
    siding(c,f,3.644,H,1.137,tone(tile,.746));
    siding(c,f,3.644,H,1.218,tone(tile,.77),false,.016);
    const back=i===6||i===7;
    if(back)continue;
    for(const x of [u-.817,u+.817]){
      light(c,f,x,1.006,1.014,1.837,2,2+i,trim,.058,true);
      light(c,f,x,4.688,1.017,1.512,2,2+i,trim);
      if(i===3||i===10)light(c,f,x,8.336,1.017,1.491,2,1+i,trim);
    }
    if(i===3||i===10)gate(c,f,u-.825,1.009,1.011,1.833,'#d5cfc0',true,0,.138);
    if(i===4||i===9){
      const q=i===4?wallFrame(r[4],r[6],Y):wallFrame(r[8],r[10],Y);
      dormers(q,.021,q.length-.047);
    }
  }
  block(b,stair,0,stair.length,.948,H+.517,-4.16,.037,sand);
  curtain(c,stair,.99,stair.length-.99,1.092,10.409,4,7,.101,'#c8c3b3','#37454c');
  // Lettering on the centre section and the two rounded ends in the
  // August 2025 views. The property card retains its historic name.
  for(const [i,text]of ['ГОСТИНИЧНО-','РАЗВЛЕКАТЕЛЬНЫЙ','КОМПЛЕКС'].entries()){
    const width=[3.638,4.284,2.427][i];
    letters(c,stair,stair.length/2,12.228-i*.481,.197,width,.464,text,'#fbfaf1','sans','#554537');
  }
  pad(c,rect(p,-2.64,41.865,19.964,31.538),'#aba295');
}
function registry(c,r){
  const Y=levels(c.at,r).base,H=4.88,{b}=c;
  const fs=solid(c,r,Y,H,'#d5b6aa','plaster',.906,'#a8655b'),stone=paint('#be7d70');
  flat(c,r,Y,H,'#758089',zinc,.092);
  for(const [j,f]of fs.entries()){
    const w=f.length;
    siding(c,f,.908,H,.733,paint('#bd9990'));
    siding(c,f,.921,H,.744,paint('#c49a90'),false,.014);
    if(j===5){
      const m=w/2;
      block(b,f,0,w,.115,H+.313,-.143,.146,paint('#d5b5a7'));
      block(b,f,0,w,.028,.861,.097,.214,stone);
      siding(c,f,.92,H+.273,.771,paint('#bc9b90'),false,.162);
      siding(c,f,.907,H+.274,.698,paint('#be9e91'),true,.165);
      for(const x of [.271,w-.269])block(b,f,x-.384,x+.384,.032,H+.287,-.184,.316,stone);
      entry(c,f,m,.287,1.782,2.397,'#51372b',.231,false);
      for(const j of [-1,1]){
        const x=m+j*1.734;
        block(b,f,x-.622,x+.623,.887,2.972,.092,.181,paint('#e5e2d5'));
        gate(c,f,x,.944,1.169,1.88,'#edece6',true,0,.186);
        block(b,f,x-.678,x+.683,.839,.944,.135,.349,zinc);
      }
      block(b,f,.614,w-.607,2.833,3.541,-.021,1.445,zinc);
      block(b,f,.546,w-.548,3.45,3.559,.067,1.471,paint('#b9b4a8'));
      letters(c,f,m,4.307,.226,3.382,1.288,'ЗАГС','#fff5e3','roman','#542f2b');
      registryGate(c,f,m);
      apron(c,f,m-4.298,25.824,16.884,'#bbada2');
      c.detail(n=>{
        for(let d=.832;d<16.751;d+=1.216){
          const points=[];
          for(let i=0;i<=12;i++){
            const [x,,z]=f.point(m-16.172+i*2.027,0,d);
            points.push([x,c.at(x,z)+.073,z]);
          }
          for(let i=1;i<points.length;i++)beam(n,points[i-1],points[i],.027,.017,paint('#99847a'));
        }
      });
    }else if(j===3){
      for(let i=0;i<=4;i++){
        const x=i*w/4;
        block(b,f,x-.292,x+.292,.02,H+.132,-.102,.254,stone);
        if(i===4)break;
        gate(c,f,x+w/8,.938,2.401,1.861,'#f1eee5',true);
        block(b,f,x+.26,x+w/4-.27,.881,.942,.021,.283,zinc);
      }
      unit(c,f,w/2,2.923,.277);
    }else if(j===6){
      for(const [u,width,bottom]of [[10.224,2.166,1.83],[13.728,2.179,2.181],[16.492,1.127,2.466]]){
        light(c,f,u,.943,width,1.827,2,j,trim,.028);
        gate(c,f,u,bottom,width+.043,2.809-bottom,'#e8e6df',true,0,.158);
      }
      entry(c,f,18.034,.336,1.348,2.154,'#603b34',.086,true);
      unit(c,f,w-2.756,3.208);
    }else if(j===0){
      rowLights(c,f,1.494,w*.58,1.177,1.583,3.33,1.771,trim,3);
    }
  }
}
function library(c,r){
  const {b}=c,Y=levels(c.at,r).base,H=10.375;
  const tile=paint('#d6bd99'),brick=paint('#b3715c');
  const fs=solid(c,r,Y,H,tile,'plaster',.826,'#846d58');
  gable(c,r,Y,H,3.964,'#9b3c36',tile,1,0,.425);
  for(const [j,f]of fs.entries()){
    const w=f.length,m=w/2;
    siding(c,f,.834,H,.82,tone(tile,.764));
    siding(c,f,.832,H,.78,tone(tile,.747),false,.018);
    if(j===2){
      plane(b,f,m-3.395,m+3.395,.311,6.826,.04,paint('#af9c81'));
      curtain(c,f,m-3.083,m+3.083,4.358,6.778,5,2,.078,trim,'#505456');
      curtain(c,f,m-2.884,m+2.884,.997,3.56,5,2,.076,trim,'#495055');
      entry(c,f,m,.919,1.912,2.295,'#626564',.153,false,true,true);
      steps(c,f,m,.931,5.761,.14,1.965,true);
      const roof=(x,d)=>f.point(m+x,3.953-.129*d,d);
      b.quad(roof(-3.565,2.462),roof(3.585,2.462),roof(3.585,.049),roof(-3.565,.049),metal);
      block(b,f,m-3.541,m+3.547,3.516,3.677,2.331,2.489,zinc);
      c.detail(n=>{
        for(let v=-3.557;v<3.558;v+=.152)beam(n,roof(v,.077),roof(v,2.46),.049,.047,zinc);
      });
      // Keep the side of the landing free at the top of the ramp.
      for(const v of [-1,1])beam(b,f.point(m+v*3.094,-.124,2.388),f.point(m+v*3.094,3.657,2.388),.088,.092,zinc);
      block(b,f,m-3.091,m+3.09,3.896,4.637,.05,.183,trim);
      block(b,f,m-3.097,m+3.098,6.768,6.889,.038,.718,zinc);
      plane(b,f,m-2.917,m+2.908,.925,1.839,.211,trim);
      for(let t=0;t<3;t++){
        const x=m+(t-1)*5.773;
        curtain(c,f,x-2.413,x+2.413,7.927,10.088,4,2,.036,trim,'#545454',t);
        if(t<2)plane(c.brick,f,x+2.482,x+3.264,7.934,10.08,.064,brick);
      }
      plaque(c,f,m+4.342,2.443,.128,'БИБЛИОТЕКА',1.998,.354,'#65483d','#f7d5a1');
      apron(c,f,m,6.524,7.523,'#a69b8a');
      sideRamp(c,f,m+2.8805,w-.516,.931,.634,2.046);
      flowerStrip(c,f,m-7.543,m-3.462,3.863,.913,8);
      flowerStrip(c,f,m+3.591,m+7.032,3.771,.798,9);
    }else{
      for(const [i,y]of [1.458,4.877,8.122].entries()){
        if(i===0 && j===0)continue;
        rowLights(c,f,.84,w-.844,y,1.635,j===0?3.056:3.116,2.16,trim,i+j);
      }
      if(j===0)entry(c,f,m,landing(c,f,m,.407),1.245,2.11,'#754e41');
      if(j!==0)for(const x of [.284,w-.284])drain(c,f,x,.225,H);
    }
  }
}
function cityMall(c,r){
  const {b}=c,Y=levels(c.at,r).base,H=8.636;
  const fs=solid(c,r,Y,H,'#bca69b','plaster',.583,'#695650'),skin=paint('#d64e30');
  flat(c,r,Y,H,'#847e78',metal);
  for(const [k,f] of fs.entries()){
    const w=f.length;
    if([1,2,3,4].includes(k)){
      const main=k===2;
      block(b,f,-.068,w+.067,.421,H+.087,-.116,.089,skin);
      siding(c,f,.659,H,1.259,tone(skin,.709),true,.113);
      siding(c,f,.663,H,.679,tone(skin,.717),false,.117);
      if(w>11){
        const a=main?w*.057:.828,r0=main?w*.88:w-1.042;
        curtain(c,f,a,r0,.823,H-1.758,Math.round((r0-a)/1.981),5,.158,'#71635b','#54656b');
        block(b,f,a-.093,r0+.094,3.974,4.186,.093,.29,metal);
        if(main||k===1){
          const u=main?w*.545:w*.63;
          doorway(c,f,u,landing(c,f,u,.531),2.153,'#676863',false,.32);
          block(b,f,u-3.272,u+3.262,3.081,3.481,-.255,2.307,red);
          for(const x of [u-3.034,u+3.034]){
            const [X,h,Z]=f.point(x,0,2.021);
            beam(b,f.point(x,c.at(X,Z)-h-.134,2.021),f.point(x,3.121,2.021),.113,.109,zinc);
          }
          block(b,f,u-3.323,u+3.315,3.39,3.566,.354,2.368,paint('#6e282e'));
          for(const x of [u-2.284,u+2.292]){
            block(b,f,x-.347,x+.346,3.021,3.094,.731,1.023,white);
            board(c,f,x,2.031,.311,.816);
          }
          letters(c,f,w*.541,H-.714,.258,10.783,1.018,'СИТИ МОЛЛ','#fff5e9','round','#84302b');
          if(main){
            flowerStrip(c,f,2.171,9.486,.831,.711,17);
            flowerStrip(c,f,19.632,w-1.831,.827,.747,21);
          }
        }
        if(k===4){
          letters(c,f,w/2,H-.484,.237,8.039,.638,'КОСМЕТИКА','#ffd066','round','#814329');
          letters(c,f,w/2,H-1.119,.234,9.923,.74,'ТУАЛЕТНАЯ ВОДА','#fff4e3','round','#713226');
        }
      }
      if(k===2||k===1)apron(c,f,w*.467,w,8.477);
    }else{
      for(let x=1;x<w;x+=3.665)block(b,f,x-.139,x+.139,.564,H,-.045,.129,skin);
      rowLights(c,f,.754,w-.744,5.419,1.668,3.616,2.227,metal,k);
      if(k===0)gate(c,f,7.142,.233,3.361,3.111,'#75685c',true);
      entry(c,f,w*.658,.368,1.167,2.121,'#675d57');
    }
    if(w>7)drain(c,f,.33,.227,H,zinc,.361);
  }
}


// Профилакторий ЧМЗ, Сивкова 11. The courtyard photos show fifteen bays,
// continuous open galleries, a low return wing and an accessible approach.
function sanatorium(c,r){
  const b=c.b,Y=levels(c.at,r).base,p=axis(frames(r,Y)[4]);
  const body=rect(p,-1.584,16.169,13.413,66.826),front=rect(p,.061,26.591,0,13.481);
  const pink=paint('#e5b099'),stone=paint('#9c634d'),steel=paint('#774634'),roof=paint('#823c35');
  const H=13.591,F=solid(c,body,Y,H,pink,'plaster',.625,'#916d57');
  const a=solid(c,front,Y,4.168,'#e6b49f','plaster',.987,'#9a6550');
  gable(c,body,Y,H,2.416,roof,pink,1,0,.702);
  gable(c,front,Y,4.168,1.826,roof,pink,0,4.674,.514);
  for(const f of a){
    const w=f.length;
    if(f===a[2])rowLights(c,f,.517,9.73,1.472,1.587,2.861,1.581,trim,3);
    else rowLights(c,f,.564,w-.631,1.458,1.735,3.116,1.587,trim,2);
    block(b,f,0,w,3.937,4.112,-.072,.187,steel);
    drain(c,f,.274,.226,4.176,steel,.257);
  }
  // One small light in each gable, the main roof runs the length of the block.
  for(const f of [F[0],F[2]]){
    const u=f.length/2;
    light(c,f,u,9.166,1.368,1.629,2,3,trim);
    block(b,f,u-.828,u+.823,H+1.818,H+2.989,-2.687,-.108,stone);
    block(b,f,u-1.066,u+1.066,H+2.893,H+3.161,-2.984,.092,roof);
    if(f===F[2])light(c,f,u,6.17,1.196,1.396,2,2);
  }
  const terrace=rect(p,2.876,11.121,66.754,70.118);
  const sub=solid(c,terrace,Y,4.367,pink,'plaster',.624);
  gable(c,terrace,Y,4.384,.837,roof,pink,0,1.434);
  rowLights(c,sub[2],.343,sub[2].length-.334,1.303,1.767,2.535,1.712,trim);
  const f=F[3],L=f.length,n=15,w=(L-.441)/n;
  const porch=L-w*3.748;
  const rise=landing(c,f,porch,.715,3.171);
  for(let i=0;i<n;i++){
    const u=.22+(i+.5)*w;
    if(Math.abs(u-porch)>2.546)light(c,f,u,1.423,1.728,1.631,3,i+1,trim,.015,true);
    for(let j=0;j<3;j++){
      const y=3.642+j*3.134;
      light(c,f,u-.364,y+.808,1.555,1.427,2,i+j,trim,.025,true);
      plane(b,f,u+.387,u+1.167,y+.118,y+2.239,.104,trim);
      plane(b,f,u+.466,u+1.094,y+.298,y+2.11,.127,glass[(3*j+i)%7]);
      if((i+j*5)%4===1){
          unit(c,f,u-1.422,y+1.68,.089);
      }
    }
  }
  for(let j=0;j<3;j++){
    const y=3.642+j*3.134;
    block(b,f,-.011,L+.035,y-.202,y,-.036,1.409,trim);
    block(b,f,.053,L-.052,y+.067,y+.628,1.276,1.397,white);
    block(b,f,.016,L-.016,y+.852,y+.932,1.279,1.418,steel);
    for(let i=0;i<=n;i++){
      const x=.218+i*w;
      block(b,f,x-.046,x+.046,y-.087,y+.928,1.321,1.422,zinc);
      if(i===0||i===n)block(b,f,x-.057,x+.057,y,y+.708,0,1.379,white);
    }
  }
  for(let t=0;t<2;t++){
    const f=F[t?1:3];
    block(b,f,-.317,L+.284,H-.643,H-.057,-.074,t?.664:1.645,trim);
    block(b,f,-.544,L+.518,H-.082,H+.157,-.212,t?.799:1.739,steel);
    for(const x of [.63,13.679,26.749,39.796,52.813])drain(c,f,x,.229,H,steel,t?.268:1.491);
    if(t){
      for(let z=0;z<4;z++)rowLights(c,f,.77,L-.758,1.394+z*3.119,1.574,3.127,1.849,trim,z);
      for(const v of [5.218,43.002])shaft(c,f,v,H+1.393,1.187,1.297,-5.072,'#9e725e');
    }
  }
  entry(c,f,porch,rise,1.642,2.226,'#9a6534',.075,false,true,true);
  steps(c,f,porch,rise,4.168,0,1.788,true);
  sideRamp(c,f,porch+2.084,L+1.584,rise,.279,1.746);
  board(c,f,porch-1.637,rise+1.454,.182,.694);
  plaque(c,f,porch+1.796,rise+1.647,.151,'ЧМЗ',.931,.551,'#ba9a39','#534227');
  apron(c,f,L/2,L+.387,5.729,'#a29a8b');
  // Slide and climbing frames in the clearing on the opposite side of the drive.
  const T=(x,z,h=0)=>{const a=p(-13.351+x,35+z);return [a[0],c.at(a[0],a[2])+h,a[2]];};
  const h0=T(0,0)[1],q=(x,z,h)=>{const pt=T(x,z);pt[1]=h0+h;return pt;};
  pad(c,rect(T,-4.6,2.479,-4.47,9.082),'#b5a287');
  const pine=paint('#336d5a'),sun=paint('#cf9a3d');
  const platform=rect(q,-.809,.798,-.748,.775);
  c.collision.insert([platform]);
  c.polygon(b,[platform],h0+1.486,sun);
  for(const x of [-.752,.752])for(const z of [-.711,.732]){
    beam(b,T(x,z,-.088),q(x,z,2.888),.085,.079,pine);
  }
  for(const [j,corner]of platform.entries()){
    const next=platform[(j+1)%4];
    b.face([corner[0],h0+2.825,corner[1]],[next[0],h0+2.825,next[1]],q(0,0,3.392),blue);
  }
  for(let j=0;j<6;j++)beam(b,q(-.59,.749+j*.253,1.44-j*.238),q(.59,.749+j*.253,1.44-j*.238),.21,.078,sun);
  b.quad(q(-.467,-.735,1.487),q(.465,-.735,1.487),q(.469,-3.343,.229),q(-.468,-3.343,.229),red);
  for(const i of [-1,1]){
    beam(b,q(i*.473,-.757,1.566),q(i*.473,-3.343,.318),.094,.218,sun);
    beam(b,q(i*.582,.709,2.182),q(i*.582,2.342,.764),.085,.093,pine);
  }
  for(const z of [4.072,7.962]){
    for(const t of [-1,1])beam(b,T(t*.96,z),q(0,z,2.445),.103,.104,pine);
  }
  beam(b,q(0,4.028,2.44),q(0,8.12,2.44),.089,.106,pine);
  for(const z of [5.067,6.996]){
    for(const t of [-1,1])beam(b,q(0,z+t*.314,2.4),q(0,z+t*.323,.54),.033,.028,metal);
    beam(b,q(0,z-.356,.527),q(0,z+.361,.527),.364,.106,sun);
  }
}

// Дом быта «Ритм». The southern block is three storeys. The middle bay has
// a recessed foyer. The clock shaft stands in front of their seam.
function rhythm(c,r){
  const {b}=c,Y=levels(c.at,r).base,p=axis(frames(r,Y)[6]);
  const oak=paint('#b59e7d'),eaves=paint('#7b6958'),tile=paint('#e0d9ca');
  const low=rect(p,.07,33.719,.03,20.212),high=rect(p,2.058,33.812,30.413,49.582),hall=rect(p,10.244,32.4,20.164,30.535);
  const h=12.153;
  const main=solid(c,high,Y,h,oak,'brick',.719,basalt);
  const single=solid(c,low,Y,4.939,tile,'plaster',.71,basalt);
  const middle=solid(c,hall,Y,4.587,'#dfd6c6','plaster',.591);
  flat(c,high,Y,h,'#827b70',eaves);
  flat(c,low,Y,4.939,'#857e73',eaves);
  flat(c,hall,Y,4.587,'#ab6050',eaves);
  const tower=rect(p,29.226,34.181,29.587,33.534),top=15.437;
  const t=solid(c,tower,Y,top,oak,'brick',.687);
  flat(c,tower,Y,top,'#736d63',metal,.099);
  function medallion(f,u,y,r,d,color){
    const Q=(a,k,q)=>f.point(u+Math.cos(a)*r*k,y+Math.sin(a)*r*k,q);
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12,g=a+Math.PI/12;
      b.face(f.point(u,y,d),Q(a,1,d),Q(g,1,d),color);
      b.quad(Q(a,1,d),Q(g,1,d),Q(g,1,d-.104),Q(a,1,d-.104),zinc);
    }
  }
  for(const j of [1,2]){
    const f=t[j],u=f.length/2,y=13.821;
    block(b,f,-.054,f.length+.061,12.068,12.214,-.051,.125,eaves);
    medallion(f,u,y,.896,.149,metal);
    medallion(f,u,y,.812,.198,trim);
    for(let k=0;k<12;k++){
      const cos=Math.cos(k*Math.PI/6),sin=Math.sin(k*Math.PI/6);
      beam(b,f.point(u+cos*.645,y+sin*.645,.222),f.point(u+cos*.779,y+sin*.779,.222),.056,.051,eaves);
    }
    const pivot=f.point(u,y,.245);
    beam(b,pivot,f.point(u+.335,y+.214,.245),.073,.074,basalt);
    beam(b,pivot,f.point(u-.137,y+.527,.245),.049,.048,basalt);
    if(j===1){
      board(c,f,u,1.437,.071,1.011);
      plaque(c,f,u,2.456,.132,'2',.673,.455);
    }
  }
  for(const [j,f] of main.entries()){
    const w=f.length;
    for(const h1 of [4.259,7.977])block(b,f,-.022,w+.022,h1,h1+.083,-.052,.069,tone(oak,1.26));
    if(j===1){
      for(let k=0;k<2;k++)rowLights(c,f,3.504,13.741,5.145+3.539*k,1.993,2.56,2.183,trim,j+k);
      plane(b,f,3.221,13.766,.714,3.966,.062,tile);
      for(const x of [5.838,7.984,9.805])light(c,f,x,1.674,1.049,1.529,2,2,trim,.069);
      medallion(f,11.918,2.194,.693,.219,trim);
      block(b,f,2.912,6.407,3.432,4.166,-.046,.155,tile);
      block(b,f,3.486,5.889,3.476,4.096,.13,.188,basalt);
      letters(c,f,4.691,3.798,.213,2.242,.312,'Робинзон','#f2e9d4','hand');
      letters(c,f,16.372,3.086,.115,4.689,.397,'РЫБОЛОВ   •   ТУРИСТ','#b2312e','sans','#5c3023');
      const y=.653;
      doorway(c,f,4.413,y,1.26,'#7b755c',false,.094,true);
      steps(c,f,4.413,y,2.518,.076,1.579,true);
      sideRamp(c,f,5.672,10.784,y,.339,1.582);
      for(const [x,y] of [[5.265,8.039],[7.728,8.036],[12.394,8.054],[5.931,6.219],[8.645,6.229],[11.231,6.198],[16.534,5.81]])unit(c,f,x,y);
      c.detail(n=>{
        for(const x of [5.927,8.645,11.228]){
          block(n,f,x-.038,x+.036,5.108,7.254,.076,.148,metal);
          beam(n,f.point(x,5.406,.146),f.point(x-.222,5.576,.156),.029,.034,zinc);
        }
        beam(n,f.point(4,3.743,.127),f.point(17.241,4.157,.089),.032,.036,shadow);
      });
      drain(c,f,w-.175,.222,h);
    }else{
      for(let k=j===0?1:0;k<3;k++){
        rowLights(c,f,1.236,w-(j===0?5.897:1.246),1.766+k*3.427,1.794,3.163,2.279,trim,j+k);
      }
      if(j===3)entry(c,f,w*.481,.413,1.182,2.196,'#756554');
      if(j===2)for(const v of [5.543,14.238,25.487])shaft(c,f,v,h,1.082,1.173,-5.256,'#ac7461');
    }
  }
  const entrance=middle[1],m=entrance.length/2;
  curtain(c,entrance,.055,entrance.length-.124,.542,3.672,9,2,.056,trim,'#6c6f68');
  plane(b,entrance,.104,entrance.length-.123,.384,1.646,.179,trim);
  doorway(c,entrance,m,.463,2.316,'#7a8172',false,.243,true);
  steps(c,entrance,m,.466,8.388,.136,2.158,true);
  block(b,entrance,-.161,entrance.length+.108,3.447,3.997,-.085,1.978,paint('#5d5449'));
  block(b,entrance,-.148,entrance.length+.099,3.956,4.048,.052,2.043,metal);
  c.detail(n=>{
    for(let x=.004;x<entrance.length;x+=.157)block(n,entrance,x,x+.048,3.533,3.965,1.968,2.024,paint('#8d7d69'));
    for(const x of [1.017,3.27,6.973,9.113])block(n,entrance,x-.348,x+.342,3.392,3.447,.394,.692,trim);
  });
  letters(c,entrance,m,3.745,2.065,4.143,.542,'ДОМ БЫТА','#efe9df');
  board(c,entrance,m+2.984,2.071,.243,.839);
  board(c,entrance,m-2.922,2.093,.246,.687);
  const d=single[1];
  for(const [j,f]of single.entries()){
    const w=f.length;
    block(b,f,-.113,w+.119,3.793,5.269,-.075,.377,oak);
    siding(c,f,3.808,5.195,1.62,tone(oak,.669),true,.401);
    if(j===1){
      for(const v of [1.862,9.755,16.619])light(c,f,v,1.243,1.378,1.917,2,1,trim);
      for(const v of [4.187,11.557,18.726])medallion(f,v,2.241,.772,.145,trim);
      for(const v of [6.751,13.33]){
        entry(c,f,v,.527,1.18,2.374,'#7d7667',.037,false,true,true);
        steps(c,f,v,.527,2.608,.092,1.344,true);
        board(c,f,v-.971,2.123,.063,.433);
      }
      plaque(c,f,6.742,4.443,.434,'РЕМОНТ',3.223,.736,'#f0eddf','#557592');
      plaque(c,f,13.344,3.409,.188,'АТЕЛЬЕ',2.751,.397,'#428452','#f5f0df');
    }else if(j!==2){
      rowLights(c,f,1.236,w-1.271,1.428,1.654,4.159,2.447,trim,j);
      if(j===3)gate(c,f,4.952,.126,3.26,2.881,'#7a7569',true,0,.181);
    }
  }
  // The old sign rail is visible above the single-storey wing.
  for(const y of [5.639,6.55])beam(b,d.point(1.621,y,-.106),d.point(19.564,y,-.106),.046,.059,zinc);
  for(let i=1.636;i<20.891;i+=3.547){
    beam(b,d.point(i,5.209,-.117),d.point(i,6.566,-.117),.049,.061,metal);
    beam(b,d.point(i,6.53,-.128),d.point(i,5.184,-1.696),.045,.047,metal);
  }
  pad(c,rect(p,32.306,44.399,19.829,34.688),'#a69c8c');
  for(const z of [20.545,30.442]){
    for(let i=0;i<9;i++){
      const a=p(34.532+i,z),g=c.at(a[0],a[2])-Y;
      block(b,d,z-.157,z+.143,g-.231,g+.516,.292+i,1.304+i,trim);
      block(b,d,z-.176,z+.161,g+.497,g+.562,.281+i,1.315+i,tone(tile,.93));
    }
  }
  flowerStrip(c,d,7.913,11.287,4.731,.878,14);
  flowerStrip(c,d,15.346,19.607,4.764,.83,16);
  flowerStrip(c,main[1],6.674,17.902,6.959,.899,5);
  flowerStrip(c,main[1],11.843,17.732,.527,.819,2);
  for(const [s,z]of [[3.172,7.633],[11.992,15.119],[33.635,36.635]])pad(c,rect(p,33.522,44.671,s,z),'#a29683');
}
function college(c,r){
  const Y=levels(c.at,r).base,{b}=c,p=axis(frames(r,Y)[0]);
  const main=rect(p,-.073,19.651,.022,47.517),annex=rect(p,36.437,51.118,16.6,71.437),bridge=rect(p,19.618,36.459,33.562,38.923);
  const concrete=paint('#cfbfa7');
  const A=solid(c,main,Y,8.809,concrete,'brick',.749);
  const B=solid(c,annex,Y,7.79,'#d1c8b5','brick',.844);
  const C=solid(c,bridge,Y,4.987,'#e2d9c6','plaster',.51);
  flat(c,bridge,Y,4.987,'#817b70',zinc);
  flat(c,main,Y,8.809,'#797873',metal);
  gable(c,annex,Y,7.79,2.421,'#716e67','#d7cebf',1);
  const f=A[3],w=f.length;
  plane(b,f,0,w,.679,3.688,.018,paint('#e8dfd1'));
  for(const u of [6.792,9.324]){
    entry(c,f,u,.895,2.333,2.457,'#724632',.084,false,false,true);
    for(const k of [-1,1]){
      const t=u+k*.603;
      plane(b,f,t-.225,t+.225,1.758,2.788,.265,paint('#afaaa2'));
      plane(b,f,t-.176,t+.176,1.812,2.737,.279,paint('#5f6c69'));
      displayPane(c,f,t-.16,t+.161,1.828,2.719,.224,Math.floor(t),'stair');
    }
  }
  steps(c,f,8.058,.895,6.448,0,2.289,true);
  block(b,f,-.345,14.011,3.547,3.911,-.02,3.587,trim);
  block(b,f,-.282,13.923,3.793,4.036,-.163,3.686,zinc);
  for(const x of [.478,4.224,11.874,13.456])block(b,f,x-.157,x+.157,.059,3.613,2.732,3.135,trim);
  block(b,f,-.068,6.073,3.879,8.971,-.266,.361,paint('#dcccb0'));
  c.detail(n=>{
    for(let i=0;i<16;i++)for(let k=0;k<16;k++){
      const x=.113+k*.371+(i%2)*.151,y=4.161+i*.291;
      plane(n,f,x-.091,x+.092,y,y+.098,.397,metal);
      plane(n,f,x-.091,x+.092,y-.022,y+.004,.41,trim);
    }
    for(let i=0;i<14;i++){
      const y=.873+i*.181;
      plane(n,f,.066,4.497,y,y+.024,.068,paint('#b8b29d'));
    }
  });
  curtain(c,f,6.207,15.061,4.384,7.941,8,3,.088,trim,'#5e5554');
  plaque(c,f,2.483,2.773,.121,'ЧИТ',1.372,.683,'#674639','#f7e9dc');
  board(c,f,3.593,1.831,.07,.767);
  for(const x of [2.486,8.13,12.875])block(b,f,x-.522,x+.514,3.482,3.574,1.143,1.536,white);
  apron(c,f,7.137,16.708,13.871,'#9c968a');
  for(let j=0;j<2;j++){
    const h=1.514+3.422*j;
    rowLights(c,f,15.425,w-.613,h,2.128,3.481,2.454,trim,2+j);
    rowLights(c,A[0],.731,A[0].length-.737,h,2.047,3.257,2.276,trim,j);
    rowLights(c,A[1],.692,32.712,h,2.044,3.293,2.267,trim,1+j);
    rowLights(c,A[2],1.192,18.941,h,1.862,3.615,2.243,trim,j);
    for(let k=0;k<4;k++){
      const q=B[k];
      if(k===3){
        for(const [l,v]of [[1.022,31.722],[39.01,q.length-1.087]])rowLights(c,q,l,v,h-.041,1.845,3.51,2.043,trim,k+j);
      }else rowLights(c,q,.947,q.length-.963,h-.037,1.849,3.496,2.223,trim,j+k);
    }
  }
  for(const [fs,H]of [[A,8.809],[B,7.79]]){
    for(const q of fs){
      cornice(c,q,H);
      for(const t of [.248,q.length-.231])drain(c,q,t,.323,H,zinc,.284);
    }
  }
  for(const j of [0,2])rowLights(c,C[j],.403,C[j].length-.406,1.376,2.024,2.299,1.713,trim,j);
  entry(c,B[3],36.658,.432,1.596,2.133,'#554a40',.091,true);
  entry(c,A[1],36.677,.364,1.574,2.113,'#5a564b',.068,true);
  for(const u of [5.214,14.377,27.648,43.331])shaft(c,A[1],u,8.827,1.217,1.079,-3.051,'#b19d7c');
}


function gasOffice(c,r){
  const {b}=c,Y=levels(c.at,r).base,p=axis(frames(r,Y)[9]);
  const a=rect(p,-3.553,22.486,36.22,50.644),g=rect(p,-11.571,.113,7.147,39.521),m=rect(p,0,13.662,-.015,36.197);
  const j=rect(p,22.414,25.201,36.286,42.47);
  const T=10.065;
  const pale=paint('#dbc79b'),steel=paint('#89949c');
  const face=solid(c,a,Y,T,pale,'plaster',.612,'#776a5a');
  gable(c,a,Y,T,2.608,steel,'#ebe8d9',0);
  const [back,side,f,end]=face;
  for(const wall of face){
    const w=wall.length;
    siding(c,wall,.673,T,.203,tone(pale,.806),false);
    if(wall===f){
      for(let y=1.44;y<9;y+=3.084)rowLights(c,f,.897,w-.87,y,1.478,3.657,1.978,trim);
      for(const x of [3.121,18.971])drain(c,f,x,.172,T);
    }else if(wall===end){
      for(const t of [4.416,7.491]){
        rowLights(c,end,.719,9.922,t,1.567,2.961,1.894,trim);
        light(c,end,12.613,t-.726,1.016,1.459,1,4);
      }
      rowLights(c,end,.562,6.749,1.412,1.629,2.247,1.41,trim);
      entry(c,end,w*.637,.489,1.68,2.238,'#6c322c',.064,true);
      block(b,end,7.31,11.341,2.937,3.107,-.125,1.962,red);
      for(const v of [7.42,11.251])beam(b,end.point(v,.05,1.778),end.point(v,2.988,1.778),.073,.078,red);
      plaque(c,end,5.72,9.653,.177,'ГАЗПРОМ',5.483,1.121,'#376487','#f6f3f1');
      apron(c,end,w*.657,5.44,6.474);
    }else if(wall===side){
      for(const y of [1.372,4.441,7.547])rowLights(c,side,7.131,13.891,y,1.527,3.01,1.976,trim,5);
    }else if(wall===back){
      for(const y of [4.588,7.536])rowLights(c,back,17.754,w-.517,y,1.675,3.156,1.713,trim,1);
    }
    if(wall===f||wall===back)c.detail(n=>{
      for(let x=.266;x<w-.176;x+=2.23)beam(n,wall.point(x,T,.178),wall.point(x,T+.504,.123),.044,.037,metal);
      beam(n,wall.point(.248,T+.491,.117),wall.point(w-.148,T+.491,.118),.04,.044,metal);
    });
  }
  const court=solid(c,g,Y,6.993,'#d9c7a0','plaster',.456);
  const inner=solid(c,m,Y,6.993,'#cfba89','plaster',.544);
  const box=solid(c,j,Y,3.836,'#e0d6b2','plaster',.489);
  flat(c,j,Y,3.836,steel);
  entry(c,box[0],1.45,.22,1.088,2.098,'#686053');
  for(const [ring,f]of [[g,court],[m,inner]]){
    flat(c,ring,Y,6.993,'#647451');
    for(const k of [0,1,3]){
      if(k===1 && g===ring)continue;
      const v=f[k];
      for(const y of [1.361,4.418])rowLights(c,v,.772,(k===3&&ring===m?7.038:v.length)-.642,y,1.535,3.487,2.091,trim,k);
    }
  }
}
function fireStation(c,r){
  const Y=levels(c.at,r).base,p=axis(frames(r,Y)[0]),b=c.b;
  const base=rect(p,0,61.56,0,14.772),tower=rect(p,16.307,38.631,14.663,34.944),wing=rect(p,38.462,61.568,14.673,34.882);
  const stone=paint('#c1baac'),work=paint('#a8a395'),gray=paint('#817469');
  const offices=solid(c,base,Y,7.553,stone,'stone',.576);
  const hall=solid(c,tower,Y,10.984,work,'stone',.92,'#8a7c6c');
  const ann=solid(c,wing,Y,6.942,stone,'stone',.69);
  gable(c,base,Y,7.553,1.798,'#786c60',stone,0);
  gable(c,tower,Y,10.984,.941,'#73736a',work,1);
  flat(c,wing,Y,6.942,'#877468');
  for(const [fs,h]of [[offices,7.553],[hall,10.984],[ann,6.942]]){
    for(const f of fs){
      const w=f.length;
      for(let t=1.067;t<h-.13;t+=1.423)plane(b,f,0,w,t,t+.056,.022,trim);
      for(let x=1.73;x<w;x+=1.803)plane(b,f,x,x+.059,1.061,h-.134,.035,trim);
      drain(c,f,.204,.188,h);
    }
  }
  for(const i of [0,1,3]){
    const f=offices[i];
    for(const y of [1.578,4.799])rowLights(c,f,.561,f.length-.631,y,1.702,3.459,2.131,trim,i,.041);
  }
  const f=hall[3],w=f.length;
  for(let k=0;k<3;k++){
    const x=w*(k+.5)/3;
    gate(c,f,x,.132,4.557,4.227,k===0?'#646c70':'#2b6896',false,k,.035);
    curtain(c,f,x-1.082,x+1.081,2.262,3.972,4,3,.162,zinc,'#414d50');
    for(const j of [-1,1]){
      const u=x+j*1.692;
      b.quad(f.point(u-.168,2.513,.154),f.point(u,2.257,.154),f.point(u+.168,2.513,.154),f.point(u,2.762,.154),trim);
    }
  }
  plaque(c,f,w/2,10.028,.135,'01   ПОЖАРНАЯ ОХРАНА   112',w-.882,1.173,'#546d8a','#f3ebdc');
  apron(c,f,w/2,w+.082,18.027,'#9c9589');
  const t=offices[2];
  rowLights(c,t,45.839,60.842,1.362,1.577,3.322,1.964,trim,3,.048);
  rowLights(c,t,45.839,60.842,4.741,1.656,3.322,1.964,trim,6,.047);
  entry(c,t,53.371,.362,1.239,2.174,'#6d5643',.164);
  entry(c,t,48.354,3.736,1.271,2.066,'#73695b',.122,false);
  for(const j of [1,2]){
    const f=ann[j],w=f.length;
    for(let i=0;i<6;i++){
      const x=w*(i+.5)/6;
      light(c,f,x,4.368,2.168,1.645,3,i,trim,.049);
      gate(c,f,x,1.161,2.172,1.612,'#e2dcd1',true,i,.038);
    }
  }
  for(const v of [6.744,14.326]){
    light(c,hall[2],v,7.592,1.863,1.526,3,2,trim,.056);
    light(c,hall[2],v,2.735,1.849,1.417,3,1,trim,.056);
  }
}
// The field on the opposite side of the little stand shares the graded
// surface used for walking. All the markings follow that surface too.
function field(c,outline){
  const g=frames(outline,0)[0],p=axis(g),h=g.length*.5;
  const w=Math.hypot(outline[3][0]-outline[0][0],outline[3][1]-outline[0][1])*.5;
  const spot=(x,z,y=.078)=>{
    const [u,,v]=p(h+x,w+z);
    return [u,c.at(u,v)+y,v];
  };
  const turf=['#53805a','#4d7b56'].map(paint);
  for(let i=0;i<16;i++){
    const a=-h+i*h/8;
    pad(c,rect(p,h+a,h+a+h/8,0,2*w),turf[i%2],.052);
  }
  const mark=(a,d,x,z)=>{
    const m=Math.ceil(Math.hypot(x-a,z-d)/1.7);
    let q=spot(a,d);
    for(let i=1;i<=m;i++){
      const v=spot(a+(x-a)*i/m,d+(z-d)*i/m);
      beam(c.paving,q,v,.142,.016,white);
      q=v;
    }
  };
  mark(0,-31,0,31);
  for(let i=0;i<52;i++){
    const q=i*Math.PI/26,t=(i+1)*Math.PI/26;
    mark(Math.cos(q)*9.15,Math.sin(q)*9.15,Math.cos(t)*9.15,Math.sin(t)*9.15);
  }
  for(const k of [-1,1]){
    const a=k*48;
    mark(-48,k*31,48,k*31);
    for(const [d,z] of [[0,31],[16.5,20.16],[5.5,9.16]]){
      const x=a-k*d;
      mark(x,-z,x,z);
      if(d)for(const v of [-z,z])mark(a,v,x,v);
    }
    for(const v of [-3.66,3.66]){
      beam(c.b,spot(a,v),spot(a,v,2.51),.127,.127,white);
      beam(c.b,spot(a,v,2.51),spot(a+k*1.71,v),.063,.063,metal);
    }
    beam(c.b,spot(a,-3.66,2.51),spot(a,3.66,2.51),.13,.13,white);
  }
}
function stand(c,r,pitch){
  field(c,pitch);
  const {b}=c,f=frames(r,0)[2],L=f.length,p=axis(f);
  const s=2.773;
  // The seating follows the bank in short, independent units.
  for(let i=0;i<10;i++){
    const a=i*L/10,d=(i+1)*L/10,m=(a+d)/2;
    const pt=f.point(m,0,-1.14),y=c.at(pt[0],pt[2]);
    for(let k=0;k<3;k++){
      const h=y+.17+.259*k,t=.276+k*.838;
      block(b,f,a,d,y-.658,h,-t-.807,-t,paint('#aaa89a'));
      if(i===4)continue;
      for(let n=0;n<5;n++){
        const u=a+(d-a)*(n+.5)/5;
        block(b,f,u-.126,u+.126,h,h+.234,-t-.458,-t-.366,metal);
        block(b,f,u-.219,u+.219,h+.228,h+.326,-t-.653,-t-.16,blue);
        block(b,f,u-.214,u+.214,h+.304,h+.726,-t-.634,-t-.538,blue);
      }
    }
    for(const k of [a,d]){
      beam(b,p(k,s,y+.43),p(k,s,y+1.798),.055,.054,metal);
    }
    beam(b,p(a,s,y+1.77),p(d,s,y+1.77),.052,.058,metal);
    if(i!==4)c.collision.insert([rect(p,a,d,.324,2.781)]);
  }
}
function forecourt(c,r){
  // Current imagery shows the open filling station drive at the old kiosk.
  // Keep the mapped island passable and carry its paving up to the asphalt.
  const [f]=frames(r,levels(c.at,r).base),p=axis(f);
  pad(c,rect(p,-1.258,17.552,-3.871,6.873),'#a19b8d');
  const a=p(5.622,8.511),[x,,z]=a,Y=c.at(x,z);
  shell(c.b,x,z,Y-.057,Y+2.879,.056,.056,zinc,8);
  const u=5.622,H=Y-f.point(u,0)[1]+2.616;
  for(let i=0;i<16;i++){
    const P=j=>f.point(u+.351*Math.cos(j*Math.PI/8),H+.351*Math.sin(j*Math.PI/8),-8.429);
    c.b.face(f.point(u,H,-8.429),P(i),P(i+1),red);
  }
  plane(c.b,f,u-.263,u+.263,H-.067,H+.067,-8.393,trim);
}


// The semicircular bay on Mira 16 is in the survey. No unobstructed view
// from the road. Retain its previous eave, with an estimated window rhythm.
function roundHall(c,r){
  const b=c.b,Y=levels(c.at,r).base,H=9.3;
  const fs=solid(c,r,Y,H,'#c6b6a0','plaster',.721,'#8a7968');
  flat(c,r,Y,H,'#96928c',metal,.14);
  for(const [j,f]of fs.entries()){
    const w=f.length,m=w/2;
    block(b,f,-.033,w+.028,4.632,4.868,-.083,.123,paint('#99816f'));
    if(j<=9){
      for(const y of [1.344,5.845]){
        if(j===4&&y<2)continue;
        light(c,f,m,y,w*.704,2.131,2,j,trim,.032,true);
      }
      block(b,f,-.066,.061,.673,H-.068,-.099,.117,trim);
      if(j===4){
        entry(c,f,m,.617,1.566,2.26,'#705947',.124,true,true);
        plaque(c,f,m,3.781,.079,'16',.765,.401);
        apron(c,f,m,5.332,4.743);
      }
    }else{
      for(const y of [1.527,5.643])rowLights(c,f,.771,w-.685,y,1.883,4.569,1.827,trim,j);
      if(j===12)entry(c,f,m,.413,1.418,2.174,'#696256');
      for(const x of [.273,w-.302])drain(c,f,x,.185,H);
    }
  }
  block(b,fs[12],13.448,23.641,H+.021,H+.164,-24.776,.107,zinc);
  for(const x of [8.721,18.729,29.837])shaft(c,fs[12],x,H+.146,1.153,.917,-4.107);
}
function pavilions(c,r){
  const b=c.b;
  // Мира, 9А. The two roofs step down towards the flower stall. The
  // pedestrian shelter is in the kink between them, not at the east tip.
  const rings=[[r[0],r[1],r[7],r[8],r[9],r[10]],[r[1],r[2],r[3],r[4],r[5],r[6],r[7]]];
  for(const [k,ring]of rings.entries()){
    const y=levels(c.at,ring).base,H=k?3.659:3.458;
    const walls=solid(c,ring,y,H,k?'#dddbcc':'#cecfc7','plaster',k?-.018:-.323,'#706d68');
    flat(c,ring,y,H,'#a19a8f',zinc,.175);
    for(const [j,f] of walls.entries()){
      const w=f.length;
      if((k===1&&j===6)||(k===0&&j===1))continue;
      block(b,f,-.139,w+.139,H-.117,H+.031,-.104,.314,paint('#7c756b'));
      siding(c,f,-.021,H-.118,.959,paint('#a8aaa5'),false);
      if(j===(k?1:0)){
        const bins=k?2:3,m=w/bins;
        block(b,f,-.043,w+.064,H-.369,H-.227,-.223,1.023,paint('#70665a'));
        block(b,f,-.061,w+.075,H-.278,H-.185,.122,1.061,zinc);
        for(let x=.264;x<w-.144;x+=2.188)beam(b,f.point(x,H-.621,.04),f.point(x,H-.371,.926),.061,.057,metal);
        for(let i=0;i<bins;i++){
          const x=(i+.5)*m,u=x+(i%2?-.816:1.418),base=landing(c,f,u,k?.062:-.344,.932);
          const left=x-m*.412,right=x+m*.412;
          const face=paint(k&&i?'#cf9079':i===2?'#999789':'#d5d0c5');
          plane(b,f,left-.205,right+.228,-.197,H-.391,.039,face);
          const s=u<x?u+.845:left,t=u<x?right:u-.853;
          curtain(c,f,s,t,base+.766,Math.min(H-.959,base+2.215),3,2,.064,metal,'#536365',i);
          entry(c,f,u,base,1.077,2.108,'#8d8d87',.121,false,true);
          board(c,f,u+.93,base+1.66,.071,.458);
          if(!k&&!i)plaque(c,f,x,2.827,.182,'ПРОДУКТЫ',4.406,.432,'#885344','#fff0d9');
          if(k&&i)letters(c,f,u,2.797,.16,3.014,.512,'ЦВЕТЫ','#c74566','round','#77344d');
          const post=u<x?right:left,[X,Y,Z]=f.point(post,0,.611);
          block(b,f,post-.059,post+.059,c.at(X,Z)-Y-.094,H-.287,.574,.689,metal);
        }
        apron(c,f,w*.5,w,1.173,'#aaa397');
      }else if(k&&j===0){
        block(b,f,-.036,w+.031,3.309,3.601,-.117,1.779,metal);
        block(b,f,-.071,w+.061,3.527,4.056,.073,1.861,paint('#ba9086'));
        block(b,f,.063,w-.047,-.127,3.305,-.029,.09,paint('#726d65'));
        for(const x of [.442,w-.442]){
          const [a,Y,z]=f.point(x,0,1.192),lo=c.at(a,z)-Y;
          beam(b,f.point(x,lo+.016,1.192),f.point(x,3.357,1.192),.094,.136,blue);
          beam(b,f.point(x,lo+.087,1.193),f.point(x+(x<1?.738:-.738),3.31,1.193),.299,.398,blue);
        }
        board(c,f,w-.902,1.872,.115,.827);
        for(const x of [1.37,w-1.37])block(b,f,x-.047,x+.047,-.272,.862,.163,.312,metal);
        for(let i=0;i<3;i++)block(b,f,1.181,w-1.181,.828,.9,.121+.127*i,.23+.127*i,paint('#876f54'));
        c.collision.insert([rect(axis(f),1.172,w-1.186,-.51,-.108)]);
        apron(c,f,w*.5,w+.064,2.018,'#aaa397');
      }else if(k&&j===2){
        block(b,f,.108,w-.087,.074,3.271,-.073,.111,paint('#d69784'));
        curtain(c,f,.132,w-.152,.722,2.096,3,2,.129,metal,'#4c5a5d',2);
        letters(c,f,w*.486,2.715,.206,3.723,.544,'Ц В Е Т Ы','#bb3f61','sans','#693244');
      }else if(k&&j===3){
        curtain(c,f,.125,w*.574,.727,2.096,4,2,.061,metal,'#4c5a5d',2);
        letters(c,f,w*.311,2.715,.165,3.661,.551,'Ц В Е Т Ы','#c3445f','sans','#713e3b');
      }else if(k&&j===4){
        entry(c,f,2.132,.041,.942,2.052,'#91aab0',.024,false);
        unit(c,f,w-2.129,2.352);
      }else if(w>6.873){
        gate(c,f,w*.328,.219,1.678,2.164,'#b2ada1',true);
        light(c,f,w*.719,1.792,1.533,.652,2,1);
      }
      if(w>4&&!(k&&j<4))drain(c,f,.138,.267,H);
    }
  }
}
function vlad(c,r){
  const {b}=c,Y=levels(c.at,r).base,H=6.247;
  const fs=solid(c,r,Y,H,'#d1c3a7','plaster',.411,'#76503f');
  const p=axis(fs[14]),q=rect(p,-2.791,7.731,.003,9.841),top=p(-2.688,4.82,9.279);
  gable(c,q,Y,H,3.039,'#716456','#a18160',0,4.773);
  for(const [k,f]of fs.entries()){
    const w=f.length;
    plane(b,f,0,w,.362,3.272,.018,paint('#795040'));
    block(b,f,0,w,3.141,3.389,-.107,.17,shadow);
    if(k>=4&&k<=11){
      b.face(f.point(0,H),f.point(w,H),top,paint('#805744'));
      light(c,f,w*.5,3.63,Math.min(1.173,w-.206),2.306,1,k,paint('#775038'),.056);
      if(k===7)entry(c,f,w*.538,.279,1.062,2.231,'#794f3c',.067,false,true);
      else plane(b,f,.149,w-.161,.846,2.584,.077,paint('#573f38'));
    }else if(k===1||k===14||k===0){
      rowLights(c,f,.367,w-.351,4.017,1.536,2.653,1.645,trim,k);
      if(k===14){
        curtain(c,f,.487,w-.671,.86,2.956,5,2,.047,trim,'#544b43');
        entry(c,f,w*.348,.231,1.268,2.118,'#52606c',.127,false,true);
        plaque(c,f,w/2,3.144,.183,'OZON',5.197,.766,'#236cca','#f6f5f3');
      }else if(k===0)entry(c,f,w*.666,.253,1.469,2.117,'#624c41');
      drain(c,f,w-.234,.244,H);
    }
  }
  const g=wallFrame(r[6],r[10],Y);
  plaque(c,g,g.length*.5,3.344,1.331,'ВЛАД',3.69,.566,'#675141','#f5d784');
}

