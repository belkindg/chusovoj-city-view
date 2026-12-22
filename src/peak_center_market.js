import { block, plane } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { solid, flat, gable, entry, drain, surface, metal, paint, tone, trim, shadow } from './newtown_forms.js';
import { context, pane, wreath, bed, bench, border, padShape } from './skalny_center_finish.js';
import { bush } from './city_roza_site.js';
import { bicycle, resident, transport } from './peak_life_models.js';
import { market, press, stores, depot } from './peak_center_plan.js';
import { building, badge, box, stop, slab, ivory, oak, iron, red, heading, crates, cornice, lamppost } from './peak_center_detail.js';

const green=paint('#356863'),aqua=paint('#7dada4'),bread=paint('#d59342'),steel=paint('#999d97');
const palette=['#c55e3e','#e2bf61','#7a9d77','#d5dfde','#a76d47','#7187a1','#a54735','#e5c493'];
const goods=i=>paint(palette[Math.abs(i)%palette.length]);
function flasks(c,u,v,h,type=0) {
  for(let i=0;i<4;i++){
    const [x,z]=c.p(u+i*.176,v),y=c.Y+h,k=(i+type)%4;
    const body=type===0?ivory:goods(k);
    shell(c.b,x,z,y,y+.246,.073,.073,body,6);
    shell(c.b,x,z,y+.246,y+.319,.073,.033,body,6);
    shell(c.b,x,z,y+.319,y+.37,.033,.033,body,6);
    shell(c.b,x,z,y+.37,y+.39,.048,.048,metal,6);
    disc(c.b,x,z,y+.39,.047,steel,6);
  }
}
function receiver(c,f,u,h,d) {
  const b=c.b;
  block(b,f,u-.382,u+.382,h,h+.461,d-.219,d,oak);
  plane(b,f,u-.332,u+.332,h+.049,h+.398,d+.014,paint('#d6b789'));
  for(let j=0;j<6;j++)plane(b,f,u-.317,u+.284,h+.192+j*.031,h+.203+j*.031,d+.029,paint('#765445'));
  plane(b,f,u-.267,u+.221,h+.093,h+.157,d+.031,shadow);
  for(const s of [-1,1])wreath(c,f,u+.29*s,h+.122,d+.044,.041,8,'#f4dbac');
}
function scale(c,u,v,h) {
  const f=c.frame(u+.553,v,u-.553,v),b=c.b;
  block(b,f,.183,.917,h,h+.132,-.159,.17,green);
  block(b,f,.254,.855,h+.125,h+.193,-.119,.116,steel);
  for(const a of [.28,.821])block(b,f,a-.134,a+.134,h+.194,h+.234,-.128,.12,trim);
  block(b,f,.429,.676,h+.221,h+.423,-.113,.049,aqua);
  wreath(c,f,.552,h+.499,.05,.225,22,'#3d5956');
  wreath(c,f,.552,h+.499,.056,.192,22,'#f9e9c9');
  beam(b,f.point(.55,h+.436,.067),f.point(.494,h+.648,.067),.016,.018,red);
  for(let i=0;i<11;i++){
    const t=i*Math.PI/10,x=.552+.145*Math.cos(t),y=h+.499+.145*Math.sin(t);
    plane(b,f,x-.008,x+.008,y-.017,y+.015,.073,iron);
  }
}
function till(c,u,v,h) {
  const f=c.frame(u+.362,v,u-.362,v),b=c.b;
  block(b,f,.015,.702,h,h+.189,-.31,.238,metal);
  block(b,f,.049,.679,h+.176,h+.368,-.269,.197,paint('#b0b7a1'));
  block(b,f,.088,.64,h+.352,h+.617,-.197,.12,green);
  block(b,f,.135,.593,h+.472,h+.582,.101,.132,iron);
  c.letter(f,.364,h+.527,.147,'0  0  0  0',.409,.082,'#293836','#f4d797');
  for(let j=0;j<6;j++)block(b,f,.075+j*.101,.126+j*.101,h+.332,h+.38,.176,.24,ivory);
}

function wallStock(c,l,r,kind) {
  const f=c.frame(r,5.53,l,5.53),n=f.length;
  const b=c.b;
  block(b,f,0,n,.321,2.867,-.422,-.17,oak);
  plane(b,f,.057,n-.056,.492,2.792,-.151,paint('#d6c193'));
  for(const a of [0,n/3,2*n/3,n])block(b,f,a-.036,a+.036,.272,2.874,-.431,.389,oak);
  block(b,f,-.022,n+.022,.246,.969,-.393,.383,paint('#95714f'));
  for(let j=0;j<4;j++){
    const h=1.002+j*.596;
    block(b,f,0,n,h-.052,h,-.211,.41,paint('#e8c388'));
    if(j===3)break;
    if(kind===0&&j===0){
      for(let k=0;k<4;k++)flasks(c,l+.289+k*.974,5.624,h+.016);
      continue;
    }
    const count=kind===2?5:kind===3?4:14;
    for(let i=0;i<count;i++){
      const w=(n-.23)/count,x=.12+w*(i+.5),col=goods(j*3+i+kind);
      if(kind===3&&j===0){receiver(c,f,x,h+.009,.314);continue;}
      if(kind===2) {
        for(let k=0;k<3;k++){
          const y=h+.014+k*.137;
          block(b,f,x-w*.439,x+w*.44,y,y+.121,-.068,.315,goods(i+k+j));
          plane(b,f,x-.046,x+.045,y,y+.125,.334,ivory);
        }
      } else {
        const top=h+.31+.092*Math.sin(i*4.1+j);
        block(b,f,x-w*.428,x+w*.428,h,top,-.047,.252,col);
        plane(b,f,x-w*.35,x+w*.359,h+.112,h+.154,.274,ivory);
      }
    }
  }
  badge(c,f,n/2,3.151,.182,['МОЛОКО','БАКАЛЕЯ','ТКАНИ','РАДИОТОВАРЫ'][kind],
    kind===3?3.084:2.342,.416,'#3e6762');
}
function counters(c) {
  for(const [l,r,k]of [[1.852,7.877,0],[7.973,13.589,1],[18.852,24.474,2],[24.571,30.597,3]]) {
    const f=c.frame(r,8.591,l,8.591),n=f.length;
    wallStock(c,l+.236,r-.228,k);
    block(c.b,f,0,n,.146,.828,-.846,.021,oak);
    for(let i=0;i<6;i++){
      const a=i*n/6;
      plane(c.b,f,a+.036,a+n/6-.036,.243,.733,.043,paint('#c29561'));
    }
    block(c.b,f,-.037,n+.037,.809,.887,-.879,.074,ivory);
    for(let j=0;j<=3;j++)block(c.b,f,j*n/3-.032,j*n/3+.03,.863,1.251,.021,.092,metal);
    block(c.b,f,-.029,n+.029,1.227,1.279,.006,.098,steel);
    if(k===0||k===1){
      scale(c,l+1.014,8.106,.893);
      if(k===0){
        for(let i=0;i<3;i++)flasks(c,l+2.347+1.021*i,8.276,.896,1);
      }else{
        for(let i=0;i<3;i++)crates(c,l+2.186+1.087*i,8.121,.936,.568,.904,1,i%2+1);
      }
    }
    if(k===2) {
      for(let j=0;j<5;j++){
        const x=l+.586+j*.915;
        for(let i=0;i<3;i++)
          box(c,x-.371,x+.371,8.006,8.476,.9+.101*i,.992+.101*i,goods(j+i));
      }
    }
    if(k===3) {
      for(const x of [.948,2.26,3.526])receiver(c,f,x,.895,-.17);
      till(c,l+1.027,8.097,.889);
    }
    resident(c.b,c.xyz(l+(k===0?1.64:k===3?1.74:2.886),6.917,.143),heading(c,k%2?8:-12),k===3?'man':'woman',11+3*k);
  }
  box(c,14.984,17.451,7.783,8.741,.14,1.181,'#886243');
  box(c,14.92,17.535,7.747,8.831,1.163,1.244,'#d4b58f');
  till(c,16.89,8.264,1.259);
  resident(c.b,c.xyz(15.857,7.025,.143),heading(c,-3),'woman',25);
  const back=c.frame(17.632,5.417,14.837,5.417);
  badge(c,back,1.392,2.929,.106,'КАССА',2.164,.484);
  plane(c.b,back,.411,2.387,1.138,2.473,.08,paint('#7ea39a'));
  for(const a of [.626,1.151,1.678]){
    plane(c.b,back,a,a+.433,1.393,2.133,.105,ivory);
    for(let i=0;i<6;i++)plane(c.b,back,a+.047,a+.35,1.515+i*.086,1.537+i*.086,.123,iron);
  }
  resident(c.b,c.xyz(11.044,9.613,.143),heading(c,183),'shopper',3);
  resident(c.b,c.xyz(23.593,9.819,.143),heading(c,207),'woman',67);
}
function showcases(c) {
  const b=c.b,p=c.xyz;
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const u=16.225+side*(3.391+i*3.499);
      const l=u-1.543,r=u+1.543;
      const f=c.frame(r,15.46,l,15.46);
      box(c,l-.085,r+.085,14.337,15.457,.135,.81,'#e5c795');
      box(c,l-.103,r+.107,14.312,15.541,.788,.856,'#faf0d6');
      for(const x of [l,u,r]){
        box(c,x-.055,x+.055,15.296,15.543,.803,3.424,'#f3e9d2');
      }
      for(const y of [.836,2.879,3.377])box(c,l-.051,r+.051,15.33,15.55,y,y+.09,trim);
      plane(b,f,.015,3.064,2.948,3.369,.041,paint('#536c68'));
      // Деревянные витрины за переплётом видны и из зала.
      if(side===1&&i%2===0){
        for(const x of [.754,2.29])receiver(c,f,x,.876,-.252);
        box(c,u-.836,u+.836,14.446,14.835,.873,1.401,oak);
        receiver(c,f,1.54,1.405,-.601);
      }else if(side===1) {
        for(let j=0;j<6;j++){
          const x=l+.285+j*.485,t=1.428+(j%3)*.236;
          beam(b,p(x,15.043,.896),p(x+.101,14.623,t),.333,.249,goods(i+j));
          beam(b,p(x+.079,14.704,t-.131),p(x+.101,14.623,t),.339,.256,trim);
        }
      }else if(i<2) {
        for(let j=0;j<6;j++){
          const x=l+.292+j*.497;
          for(let k=0;k<Math.min(j+1,6-j);k++)
            box(c,x-.201,x+.201,14.781,15.162,.861+k*.315,1.153+k*.315,goods(i+k+j));
        }
      }else{
        for(let j=0;j<3;j++)crates(c,u-.935+.935*j,14.855,.85,.55,.863,1,(i+j)%2+1);
      }
      for(const x of [.787,2.331]){
        const q=x+.534;
        b.quad(f.point(x-.598,1.925,.037),f.point(x-.558,1.925,.037),
          f.point(q,2.756,.037),f.point(q-.04,2.756,.037),paint('#bebea9'));
      }
    }
  }
}
function storeShell(c) {
  const {w,d,ring}=market,b=c.b;
  const back=c.frame(0,0,w,0),left=c.frame(0,d,0,0),right=c.frame(w,0,w,d);
  for(const f of [back,left,right]){
    block(b,f,0,f.length,-.732,4.387,-.224,0,paint('#ebd6ac'));
    surface(c.brick,f,0,f.length,.486,4.384,.022,'#dbceae');
    surface(c.stone,f,0,f.length,-.69,.491,.026,'#796c5a');
    for(let j=0;j<(f===back?8:4);j++){
      const u=1.994+j*3.987;
      if(f===back&&(j===1||j===5)){
        entry(c,f,u,.377,2.717,2.518,'#6c503c',.024);
        continue;
      }
      pane(c,f,u,1.768,2.147,1.427,3,j+16,'hall',ivory,.04);
    }
    for(const x of [.381,f.length-.381])drain(c,f,x,.093,4.38,metal,.24);
  }
  flat(c,ring,c.Y,4.374,'#625e53',green,.221);
  box(c,0,w,4.568,4.849,.072,4.423,'#eadaba');
  for(const x of [.24,w-.24]){
    const side=x<2?c.frame(x,4.845,x,15.208):c.frame(x,15.208,x,4.845);
    block(b,side,0,side.length,.173,1.322,-.024,.03,aqua);
    block(b,side,0,side.length,1.302,1.362,-.027,.071,green);
    for(const u of [1.994,5.981,9.968]){
      const center=x<2?d-u-4.845:15.208-(u+3.987);
      pane(c,side,center,1.768,2.105,1.407,3,17,'hall',ivory,.02);
      block(b,side,center-1.168,center+1.168,3.241,3.344,.023,.199,oak);
    }
  }
  box(c,.181,w-.18,4.824,4.932,.12,1.311,aqua);
  for(const x of [2.931,10.42,22.731,30.006]) {
    box(c,x-.618,x+.618,6.65,7.921,4.33,5.144,'#bc956d');
    box(c,x-.696,x+.696,6.531,8.026,5.109,5.211,metal);
  }
  box(c,0,w,15.189,d,3.416,4.405,green);
  box(c,-.169,w+.169,15.046,16.105,3.416,3.513,ivory);
  box(c,-.116,w+.116,15.116,15.894,4.34,4.489,green);
  for(const [l,r] of [[0,15.015],[17.435,w]]) {
    box(c,l,r,15.119,d,-.683,.715,'#bd7755');
    for(let i=0;i<5;i++){
      const u=l+.524+i*3.494;
      box(c,u-.191,u+.191,14.919,15.669,.111,3.444,'#ebdebf');
    }
  }
  for(const x of [15.015,17.435]){
    box(c,x-.132,x+.132,15.116,15.687,-.469,3.448,green);
    const a=x===15.015?-1:1,f=c.frame(x,15.542,x+.29*a,16.659);
    block(b,f,0,f.length,.167,2.725,-.055,.051,green);
    for(const k of [1,-1]) {
      plane(b,f,.085,f.length-.085,.57,2.584,k*.068,paint('#5a7069'));
      block(b,f,.891,.934,.952,1.364,k*.071,k*.161,ivory);
    }
  }
  box(c,14.924,17.523,15.163,15.621,2.689,3.446,aqua);
  box(c,14.748,17.639,15.312,16.081,-.321,.143,'#8f826c');
  const front=c.frame(w,d,0,d);
  badge(c,front,16.225,4.117,1.141,'М А Г А З И Н',8.625,1.019,'#963c2c','#f9e8c0','Georgia');
  block(b,front,11.673,20.777,3.459,3.608,-.229,1.427,green);
  for(const [u,s] of [[25.891,'ПРОДУКТЫ'],[6.563,'ПРОМТОВАРЫ']])
    c.letter(front,u,3.942,.107,s,7.387,.69,'#356863','#faf2cf');
  // Глубина прилавков и витрин входит в барьеры. Средний проход открыт
  // от улицы до кассы, у прилавков можно повернуть к обоим отделам.
  stop(c,0,w,0,8.574);
  stop(c,14.875,17.598,8.55,8.81);
  stop(c,0,.234,8.53,d);
  stop(c,w-.234,w,8.53,d);
  stop(c,.05,14.934,14.29,15.589);
  stop(c,17.531,w-.057,14.29,15.589);
  stop(c,14.663,15.121,15.581,16.645);
  stop(c,17.331,17.786,15.581,16.645);
  c.collision.flight?.(c.frame(w,4.888,0,4.888),0,w,d-4.888,.272,.143,.151,1);
  slab(c,.125,w-.125,4.847,15.42,.143,'#d4c2a5');
  for(let i=0;i<44;i++)for(let j=0;j<14;j++){
    if((i+j)%2)continue;
    const x=.179+i*.7294,z=4.878+j*.739;
    slab(c,x,x+.721,z,z+.73,.15,'#9a9681');
  }
  slab(c,.125,w-.125,4.808,15.374,4.219,'#f3e9d1');
  for(const x of [3.546,8.573,13.647,18.928,24.013,29.015]){
    for(const v of [7.152,11.874]){
      box(c,x-1.228,x+1.228,v-.254,v+.254,3.971,4.222,metal);
      for(const k of [-1,1])box(c,x-1.144,x+1.144,v+.132*k-.062,v+.132*k+.062,3.919,3.983,trim);
    }
  }
}
function tradingHall(ctx) {
  const c=context(ctx,market.axis,ctx.at(...market.axis.p(16.225,12.8)));
  storeShell(c);
  counters(c);
  showcases(c);
  c.pad(-.41,33.09,-6.718,-.031,'#ac9c87',.057,1.586);
  padShape(c,[[-12.985,-7.48],[-.399,-6.722],[-.399,-1.239],[-12.966,-1.649]],'#ab9e89',.053,1.087);
  c.pad(-.397,15.627,-22.32,-6.706,'#b1a58e',.059,1.411);
  for(let i=0;i<7;i++)bush(c,c.p(28.676,-9.517-i*2.831),.846,1.362,'#61763d');
  for(const u of [1.091,2.195,9.085,10.181])crates(c,u,-1.468,.958,.678,c.g(u,-1.468,.069)[1]-c.Y,3);
  const truck=transport(c.b,c.g(14.752,-4.025,.057),heading(c,-90),'truck',2,(x,z)=>c.at(x,z)+.057);
  c.collision.insert([truck]);
}

function newsstand(ctx) {
  const c=building(ctx,press),b=c.b,{w,d,ring}=press;
  const fs=solid(c,ring,c.Y,2.732,aqua,'stone',.233,'#635849');
  flat(c,c.rect(-.27,4.27,-.22,d+.399),c.Y,2.827,'#665b50',green,.173);
  const paper=['#cd5035','#38545d','#508389','#dcc470','#e2dcbd','#71909d','#d1854f'];
  for(const [idx,f]of fs.entries()) {
    if(idx===0){
      entry(c,f,2,.168,1.051,2.024,'#3d625e',0,false);
      continue;
    }
    block(b,f,0,f.length,.917,2.446,-.029,.089,iron);
    for(const y of [.905,1.423,1.912,2.389])block(b,f,0,f.length,y,y+.052,.106,.157,ivory);
    for(const x of [.026,f.length-.026])block(b,f,x-.043,x+.046,.195,2.81,.09,.159,ivory);
    for(let j=0;j<3;j++) {
      const count=idx===2?11:8;
      for(let i=0;i<count;i++){
        const u=(i+.5)*f.length/count,y=1+j*.483;
        if(idx===2&&i>=4&&i<=6&&j<2)continue;
        const col=paint(paper[(j*3+i+idx)%7]);
        plane(b,f,u-.147,u+.145,y,y+.389,.124,col);
        plane(b,f,u-.126,u+.122,y+.286,y+.353,.138,ivory);
        plane(b,f,u-.125,u+.082,y+.026,y+.064,.14,trim);
        plane(b,f,u-.117,u+.071,y+.117,y+.244,.14,tone(col,.47));
      }
    }
    for(let i=0;i<11;i++){
      const x=i*f.length/11;
      plane(b,f,x+.04,x+.059,.248,.874,.034,green);
    }
    block(b,f,-.078,f.length+.078,2.513,2.836,.018,.16,green);
  }
  block(b,fs[2],1.414,2.586,.971,1.964,.125,.184,green);
  plane(b,fs[2],1.499,2.502,1.067,1.872,.195,shadow);
  block(b,fs[2],1.304,2.696,.971,1.074,.14,.531,oak);
  badge(c,fs[2],2,2.704,.532,'СОЮЗПЕЧАТЬ',3.616,.488,'#24515b');
}
function stalls(c) {
  const b=c.b,p=c.xyz;
  const u=2.343,v=22.863;
  for(const x of [u,u+3.386,u+6.772]){
    for(const z of [v-2.056,v+.061]){
      box(c,x-.064,x+.064,z-.064,z+.064,-.214,2.647,oak);
      beam(b,p(x,z,2.06),p(x,z+(z<v?.62:-.62),2.784),.087,.065,oak);
    }
  }
  for(let i=0;i<22;i++){
    const x=u-.266+i*.331,col=i%2?paint('#e9e2bb'):paint('#5c846a');
    for(const edge of [v+.351,v-2.349]){
      b.quad(p(x,edge,2.612),p(x+.332,edge,2.612),p(x+.332,v-.986,3.021),p(x,v-.986,3.021),col);
      b.quad(p(x,edge,2.615),p(x+.331,edge,2.615),p(x+.331,edge,2.414),p(x,edge,2.414),col);
      b.face(p(x,edge,2.418),p(x+.332,edge,2.418),p(x+.166,edge,2.317),col);
    }
  }
  box(c,u-.052,u+6.841,v-.71,v+.027,.069,.904,'#9d7041');
  box(c,u-.147,u+6.941,v-.822,v+.096,.883,.973,'#ebc38c');
  for(let j=0;j<6;j++){
    if(j===3)continue;
    crates(c,u+.618+j*1.091,v-.38,.935,.619,.977,1,j%2+1);
  }
  scale(c,u+3.86,v-.374,.974);
  for(const [j,x]of [u+.936,u+4.013].entries()) {
    const f=c.frame(x+.752,v+.084,x-.752,v+.084);
    badge(c,f,.752,.64,.053,j?'ОВОЩИ':'ЯБЛОКИ',1.322,.277,'#ecd9b4','#7c3927');
  }
  stop(c,u-.105,u+6.878,v-.815,v+.119);
  resident(b,c.g(u+2.044,v-1.386,.082),heading(c,-13),'woman',38);
  resident(b,c.g(u+2.627,v+1.215,.082),heading(c,183),'shopper',14);
  resident(b,c.g(u+3.466,v+1.476,.081),heading(c,196),'schoolgirl',11);
  const x=22.234,z=23.044;
  box(c,x-.876,x+.861,z-.44,z+.438,.342,1.149,'#c2e3db');
  box(c,x-.917,x+.903,z-.482,z+.479,1.127,1.189,trim);
  for(const edge of [x-.816,x+.816]) {
    beam(b,p(edge,z-.417,.078),p(edge,z-.417,2.365),.054,.055,green);
    beam(b,p(edge,z-.418,1.93),p(edge,z+.332,2.311),.052,.049,green);
  }
  box(c,x-1.005,x+1.005,z-.617,z+.683,2.313,2.406,'#3f8787');
  const cart=c.frame(x+.892,z+.443,x-.892,z+.443);
  badge(c,cart,.892,.825,.081,'МОРОЖЕНОЕ',1.566,.302,'#366d74');
  for(const a of [.304,1.501]){
    wreath(c,cart,a,.347,.113,.25,14,'#313633');
    wreath(c,cart,a,.347,.121,.18,14,'#eee6d1');
    wreath(c,cart,a,.347,.131,.064,9,'#396e68');
  }
  stop(c,x-.939,x+.916,z-.457,z+.568);
  resident(b,c.g(x,z-.891,.081),heading(c,17),'woman',8);
  resident(b,c.g(x-.275,z+1.163,.077),heading(c,172),'schoolboy',47);
}
function square(ctx) {
  const c=context(ctx,market.axis,ctx.at(...market.axis.p(15,20)));
  c.pad(-.97,33.229,15.368,29.976,'#bca988',.077,1.264);
  padShape(c,[[11.559,29.724],[20.625,29.724],[22.834,32.154],[9.567,31.856]],'#af9982',.086,1.072);
  padShape(c,[[-.864,22.746],[-.864,28.46],[-13.606,31.708],[-13.422,27.972]],'#b7a07f',.061,1.08);
  stalls(c);
  for(const u of [3.329,9.341,24.376,30.066]){
    bed(c,u,28.659,3.127,1.191,'#e7d9b6',['#cf503b','#e7aa37','#f1e8b7']);
    stop(c,u-1.527,u+1.527,28.097,29.241);
    bench(c,u,27.217,2.386,true);
    stop(c,u-1.22,u+1.22,26.934,27.452);
  }
  for(const u of [.726,11.672,21.956,32.623])lamppost(c,u,29.237,3.844);
  for(const [l,r] of [[-.718,11.447],[20.775,33.082]])border(c,[[l,29.87],[r,29.87]],.112,.094,'#d5c5a3',.115);
  for(const u of [11.91,12.67,13.419])bicycle(c.b,c.g(u,20.121,.081),heading(c,194),Math.round(3*u));
  for(const u of [11.458,13.892])beam(c.b,c.xyz(u,20.842,.029),c.xyz(u,20.842,.913),.059,.06,iron);
  for(const y of [.288,.791])beam(c.b,c.xyz(11.402,20.842,y),c.xyz(13.951,20.842,y),.062,.062,iron);
  stop(c,11.424,13.922,19.185,21.095);
  for(let j=0;j<5;j++)bush(c,c.p(34.492,15.873+j*3.287),1.165,1.525,'#64783e');
  resident(c.b,c.g(29.113,24.695,.082),heading(c,177),'man',29);
  resident(c.b,c.g(24.792,27.195,.043),heading(c,177),'sit',25);
  resident(c.b,c.g(17.975,24.627,.079),heading(c,-15),'shopper',11);
  resident(c.b,c.g(19.079,24.033,.076),heading(c,24),'woman',7);
}

function smallStore(ctx,plot,idx) {
  const c=building(ctx,plot),{w,d,ring,wall,dye,roof,label,apron}=plot;
  const eave=[3.978,3.839,4.325,3.74][idx],color=paint(dye),old=idx===3;
  const [back,right,front,left]=solid(c,ring,c.Y,eave,wall,old?'stone':'brick',.486,'#796755');
  gable(c,ring,c.Y,eave,old?2.331:idx===2?2.729:1.953,roof,wall,0,idx===1?0:2.577,.343);
  for(const f of [back,left,front,right]){
    cornice(c,f,eave,idx===1?'#9b765b':ivory);
    if(old)for(let h=.565;h<eave-.295;h+=.189)plane(c.b,f,0,f.length,h,h+.018,.016,tone(wall,.592));
    for(const x of [.146,f.length-.146]){
      block(c.b,f,x-.12,x+.12,.326,eave-.133,-.057,.116,color);
      if(f===front||f===back)drain(c,f,x,.123,eave,metal,.23);
    }
    if(f===front)continue;
    const n=Math.floor(f.length/3.046);
    for(let j=0;j<n;j++){
      const x=f.length*(j+.5)/n;
      if(f===back&&j===1){
        entry(c,f,x,.382,1.579,2.156,'#70493a');
        continue;
      }
      pane(c,f,x,1.379,1.432,1.399,2,j+idx,'hall',trim,.034);
    }
  }
  const count=idx===1?1:idx===0?2:3;
  for(const side of [-1,1])for(let j=0;j<count;j++){
    const W=(w/2-2.11)/count,x=w*.5+side*(1.594+W*(j+.5)),width=W*.796;
    const l=x-width/2,r=x+width/2;
    pane(c,front,x,.928,width,1.838,3,j+24,'hall',ivory,.063,.697);
    block(c.b,front,l-.097,r+.097,.814,.936,.067,.332,ivory);
    block(c.b,front,l-.168,r+.162,2.837,2.985,.042,.393,color);
    if(idx===0&&j===1) {
      receiver(c,front,x,1,.315);
    }else {
      for(let k=0;k<4;k++){
        const u=l+(k+.5)*width/4;
        block(c.b,front,u-.089,u+.089,.941,1.236+.109*Math.cos(7*k+idx),.145,.28,goods(k+idx+j));
      }
    }
    for(const u of [l-.061,r+.064])block(c.b,front,u-.066,u+.066,.871,2.905,.021,.199,color);
  }
  const mid=w*.5;
  entry(c,front,mid,.331,1.736,2.296,dye,0,false,true);
  block(c.b,front,mid-1.531,mid+1.531,2.865,3.016,-.06,1.359,color);
  for(const x of [mid-.951,mid+.951])block(c.b,front,x-.069,x+.069,2.955,idx===2?3.848:3.469,1.16,1.254,color);
  badge(c,front,mid,idx===2?3.614:3.299,1.34,label,idx===2?6.217:4.098,idx===2?.697:.562,dye);
  for(const x of [mid-1.388,mid+1.388]){
    block(c.b,front,x-.067,x+.067,-.527,2.914,1.074,1.209,color);
    stop(c,x-.074,x+.074,d+1.013,d+1.224);
    beam(c.b,front.point(x,2.39,1.14),front.point(x,2.882,.546),.082,.076,color);
  }
  c.pad(.379,w-.379,d-.079,d+apron,'#b0a18b',.078,1.061);
  if(idx===1) {
    for(let j=0;j<3;j++){
      const y=c.g(-.951,8.337+j,.026)[1]-c.Y;
      crates(c,-.951,8.337+j,.856,.735,y,2);
    }
  }else{
    bench(c,2.72,d+1.72,2.133);
    stop(c,1.59,3.858,d+1.483,d+1.982);
    if(idx===2)resident(c.b,c.g(2.216,d+1.699,.054),heading(c),'sit',2);
  }
  if(idx===0){
    padShape(c,[[7.359,14.112],[9.013,14.112],[6.224,17.367],[4.566,17.367]],'#b1a184',.072,1.31);
  }
}
export function commerce(ctx) {
  tradingHall(ctx);
  supply(ctx);
  newsstand(ctx);
  square(ctx);
  stores.forEach((p,i)=>smallStore(ctx,p,i));
}

function supply(ctx) {
  const c=building(ctx,depot),{ring,w,d}=depot,b=c.b;
  const [back,right,front,left]=solid(c,ring,c.Y,3.528,'#a18661','stone',.682,'#685744');
  for(const f of [back,left,front,right]){
    for(let x=.164;x<f.length;x+=.253)plane(b,f,x-.017,x+.024,.686,3.505,.029,paint('#776242'));
    for(const y of [.705,2.648,3.387])block(b,f,-.016,f.length+.051,y,y+.091,-.046,.069,oak);
    for(const x of [.169,f.length-.169])block(b,f,x-.142,x+.145,.593,3.53,-.021,.151,oak);
  }
  for(const x of [2.471,6.348,10.217]){
    pane(c,back,x,2.078,1.495,.955,2,11,'hall',ivory,.107,0);
    block(b,front,x-1.272,x+1.27,.691,3.035,-.049,.111,paint('#485646'));
    for(let j=0;j<3;j++)block(b,front,x-1.256,x+1.268,.887+j*.946,.974+j*.946,.114,.176,iron);
    block(b,front,x-.033,x+.033,.736,3.007,.127,.201,iron);
    for(const s of [-1,1])
      beam(b,front.point(x+1.159*s,.968,.149),front.point(x+s*.057,1.873,.149),.068,.083,iron);
  }
  gable(c,ring,c.Y,3.577,1.718,'#785d49','#a0845c',0,0,.28);
  box(c,.176,w-.161,d-.002,d+1.926,-.737,.765,'#6d5a49');
  box(c,.14,w-.128,d-.03,d+1.944,.751,.838,'#b59265');
  for(const u of [.487,4.481,8.252,12.089])
    box(c,u-.073,u+.073,d+1.642,d+1.797,.794,3.158,oak);
  b.quad(c.xyz(-.126,d,3.484),c.xyz(w+.161,d,3.484),c.xyz(w+.161,d+2.211,3.102),c.xyz(-.126,d+2.211,3.102),metal);
  box(c,-.124,w+.169,d+2.122,d+2.27,3.042,3.181,iron);
  stop(c,.129,w-.11,d,d+1.945);
  for(const u of [1.257,2.296,7.421,9.712,10.813])crates(c,u,d+1.115,.926,.716,.847,u<3?3:2);
}
