import {block,plane,wallFrame} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {paint,tone,solid,levels,light,entry,glass,trim,zinc,metal,shadow} from './newtown_forms.js';
import {point,rect,along,segment,path,land,white,iron,logs,sheets,turned,pitched,sheetRoof,hip,chimney,awning,number} from './city_bereg_forms.js';
import {barrier,pickets} from './city_bereg_fences.js';

const blue=paint('#4784ac'),cedar=paint('#a77951'),moss=paint('#5b6944');
const purple=paint('#73443d'),slate=paint('#837c74'),pale=paint('#d9d7bc');
function plankWindow(c,f,u){
  block(c.b,f,u-.549,u+.549,.946,2.819,-.023,.055,blue);
  light(c,f,u,1.071,.911,1.586,2,3,white,.048,true);
  block(c.b,f,u-.612,u+.612,2.75,2.863,.049,.154,blue);
  block(c.b,f,u-.609,u+.609,.904,1.017,.041,.193,blue);
  plane(c.b,f,u-.417,u+.417,1.363,1.421,.153,white);
}
function balcony(c,f){
  const u=f.length*.5,w=2.35;
  const face=along(f,u-w*.5,u+w*.5,1.531);
  block(c.b,f,u-w*.5-.09,u+w*.5+.09,3.453,3.674,-.163,1.647,paint('#947459'));
  for(const x of [0,w]){
    block(c.b,face,x-.087,x+.087,3.638,5.703,-.083,.093,cedar);
    const side=segment(face,[x,-1.59],[x,-.077]);
    for(let j=1;j<10;j++)turned(c,side,side.length*j/10,0,3.75,.816,pale);
    for(const y of [3.732,4.614])block(c.b,side,0,side.length,y-.046,y+.055,-.053,.054,cedar);
  }
  for(let j=1;j<=14;j++)turned(c,face,w*j/15,0,3.735,.878,pale);
  for(const y of [3.707,4.627,5.624])block(c.b,face,-.123,w+.123,y-.065,y+.068,-.084,.092,paint('#825b42'));
  block(c.b,f,u-.683,u+.688,3.673,5.573,.015,.072,paint('#644536'));
  plane(c.b,f,u-.539,u+.529,3.838,5.498,.091,shadow);
  pitched(c,face,1.63,5.769,.861,slate,'#454938',moss,.178,.117);
  c.detail(n=>{
    for(let x=.136;x<w-.09;x+=.15){
      const h=6.61-Math.abs(x-w*.5)*.73;
      if(h>5.787)plane(n,face,x-.024,x,5.779,h,.029,tone(moss,.629));
    }
  });
}
function planks(c,f){
  const w=f.length;
  // Косая обшивка меняет направление по обе стороны от среднего шва.
  c.detail(n=>{
    const edge=paint('#8a6041');
    for(let k=0;k<6;k++){
      const a=w*k/6,b=w*(k+1)/6,dir=k%2?1:-1;
      for(let h=.522;h<4.2;h+=.16){
        const low=Math.max(.536,h-.931),high=Math.min(3.304,h);
        if(high<=low)continue;
        const p=y=>f.point((dir>0?a:b)+dir*(b-a)*(y+.931-h)/.931,y,.016);
        beam(n,p(low),p(high),.013,.013,edge);
      }
    }
  });
  for(const x of [.088,w-.097]){
    block(c.b,f,x-.113,x+.113,.469,3.32,-.031,.081,blue);
    for(const y of [1.299,2.584]){
      const a=f.point(x,y-.49,.102),b=f.point(x,y+.49,.102);
      c.b.quad(a,f.point(x+.06,y,.102),b,f.point(x-.06,y,.102),white);
    }
  }
}
function lean(c,f,D,a,b,lo,hi){
  const p=(u,d)=>f.point(u,hi+(lo-hi)*(u-a)/(b-a),d);
  const A=a-.069,B=b+.228;
  for(const d of [0,-D])c.b.face(f.point(a,lo,d),p(a,d),p(b,d),cedar);
  c.b.quad(f.point(a,lo,0),f.point(a,lo,-D),p(a,-D),p(a,0),cedar);
  sheetRoof(c,p(B,.323),p(B,-D-.229),p(A,.323),p(A,-D-.229),slate,'#5c493d',.183);
  beam(c.b,p(A,.323),p(B,.323),.122,.141,paint('#635343'));
}
function fence66(c,f){
  const fence=segment(f,[-5.432,7.601],[17.692,9.002]);
  const timber=paint('#898075'),centre=16.482;
  pickets(c,fence,0,centre-.548,1.491,timber,.169);
  pickets(c,fence,centre+.551,fence.length,1.493,timber,.167);
  const gate=segment(fence,[centre+.581,0],[centre+.846,-1.058]);
  pickets(c,gate,0,gate.length,1.424,timber,.142);
  const at=land(c,gate,0);
  beam(c.b,gate.point(.067,at+.303,-.09),gate.point(.97,at+1.176,-.09),.05,.084,paint('#6a6059'));
  for(const x of [centre-.562,centre+.562]){
    const y=land(c,fence,x);
    block(c.b,fence,x-.049,x+.051,y-.157,y+1.63,-.078,.074,paint('#786e62'));
  }
  const x=centre-.841,y=land(c,fence,x);
  block(c.b,fence,x-.142,x+.149,y+.72,y+1.052,-.02,.151,zinc);
  block(c.b,fence,x-.166,x+.167,y+1.046,y+1.091,.081,.168,metal);
  plane(c.b,fence,x-.102,x+.101,y+.938,y+.958,.163,iron);
  // Пучки репейника по внешней стороне штакетника. У калитки трава вытоптана.
  c.detail(n=>{
    const tones=['#6e833e','#7b8a4b','#928558','#898e4a'].map(paint);
    for(let j=0;j<119;j++){
      const u=.261+(j*.1873)%22.99;
      if(Math.abs(u-centre)<.794)continue;
      const d=.169+.581*Math.cos(7.136*j)**2,lo=land(c,fence,u,d)-.034;
      for(let i=0;i<4;i++){
        const ang=i*1.44+2.36*j,s=Math.sin(ang),q=Math.cos(ang);
        const p=(w,h,a)=>fence.point(u+w*s+q*a,lo+h,d+w*q-s*a);
        const h=.29+.426*Math.sin(1.34*j)**2;
        n.face(p(.006,0,0),p(.14,h*.57,.071),p(.212,h,0),tones[(j+i)%4]);
        n.face(p(.006,0,0),p(.134,h*.57,-.073),p(.212,h,0),tones[(j+i)%4]);
      }
    }
  });
  path(c,f,[[10.393,.493],[11.51,.461],[11.67,10.851],[10.373,10.811]],'#998b72');
  for(let j=0;j<26;j++){
    const d=1.281+j*.311;
    const p=u=>f.point(u,land(c,f,u,d)+.092,d);
    beam(c.b,p(10.622),p(11.39),.201,.04,paint(j%2?'#b9aba1':'#a79485'));
  }
  // Низкая поленница под обрезками волнистого шифера слева от калитки.
  const pile=segment(f,[16.22,.114],[16.108,8.724]);
  const hp=land(c,pile,pile.length*.5)+1.208;
  block(c.b,pile,.043,pile.length,-.937,hp,-.317,.474,paint('#7b5b42'));
  sheetRoof(c,pile.point(-.13, hp+.061,.658),pile.point(pile.length+.154,hp+.061,.658),
    pile.point(-.13,hp+.179,-.429),pile.point(pile.length+.154,hp+.179,-.429),'#746666','#685552',.127);
  c.collision.insert([rect(pile,0,pile.length,-.309,.482)]);
  c.detail(n=>{
    for(let i=0;i<7;i++){
      const y=hp-.153*i;
      plane(n,pile,.05,pile.length-.04,y-.048,y-.023,.49,tone(cedar,.724));
    }
  });
}
export function beregovaya66(c,r){
  const Y=c.at(...r[0]),f=wallFrame(r[0],r[1],Y),D=9.691;
  const hall=rect(f,.019,6.855,-D,0);
  const [main,,,right]=solid(c,hall,Y,3.481,cedar,'plaster',.491,'#785849');
  planks(c,main);
  pitched(c,main,D,3.472,3.122,slate,'#4d5344',moss,.241,.128);
  c.detail(n=>{
    for(let u=.092;u<main.length;u+=.143){
      const high=6.576-Math.abs(main.length/2-u)*.908;
      if(high>3.491)plane(n,main,u-.028,u,3.489,high,.026,paint('#454833'));
    }
  });
  for(const x of [1.336,3.417,5.448])plankWindow(c,main,x);
  block(c.b,f,-.033,6.935,3.183,3.338,-.058,.119,blue);
  block(c.b,f,-.113,6.984,3.377,3.517,-.059,.233,purple);
  balcony(c,main);
  chimney(c,main,5.219,-4.651,4.654,6.152,'#545049',.092);
  for(const x of [2.135,5.123,7.785])light(c,right,x,1.067,1.036,1.537,2,1,trim,0,true);
  const porch=solid(c,rect(f,6.838,9.789,-D,-.116),Y,2.815,'#b18b65','plaster',.493,'#715342');
  sheets(c,porch[0],.521,2.81,'#94714b',.013,.168);
  light(c,porch[0],1.515,1.046,2.47,1.301,6,3,trim,.016,true);
  lean(c,f,D,6.819,9.824,2.821,3.531);
  const shed=solid(c,rect(f,9.789,f.length,-D,-.268),Y,2.648,'#937456','plaster',.273,'#78604a');
  for(const v of [shed[0],shed[1]])sheets(c,v,.274,2.639,'#967254',.018,.281);
  lean(c,f,D,9.796,f.length,2.648,3.152);
  for(let j=0;j<4;j++)light(c,shed[0],1.128+j*1.16,2.209,1.094,.436,3,j,'#7899b2',.017);
  entry(c,shed[0],1.201,.214,1.08,1.816,'#835141',.023,false);
  number(c,porch[0],2.822,2.546,.085,'66',.364);
  for(const x of [1.773,4.863])light(c,wallFrame(hall[2],hall[3],Y),x,1.363,1.079,1.455,2,3,blue);
  fence66(c,f);
}
function corrugated(c,f,x0,x1,D,y0,y1,col){
  const lower=solid(c,rect(f,x0,x1,-D,2.564),f.point(0,0)[1],y0,col,'plaster',.105,'#746356');
  for(const side of [lower[0],lower[1],lower[2],lower[3]])sheets(c,side,.105,y0,col,.021,.131);
  const at=(u,d)=>f.point(u,y0+(y1-y0)*(u-x0)/(x1-x0),d);
  for(const d of [2.566,-D]){
    c.b.face(at(x0,d),at(x1,d),f.point(x1,y0,d),paint(col));
    c.detail(n=>{
      for(let u=x0+.041;u<x1;u+=.135)
        plane(n,f,u-.018,u,y0,at(u,0)[1]-f.point(0,0)[1],d+.026,tone(col,.729));
    });
  }
  sheetRoof(c,at(x0-.127,2.802),at(x0-.127,-D-.212),at(x1+.104,2.802),at(x1+.104,-D-.212),'#71564a','#514238',.235);
}
function front4(c,face){
  // На 2019 виден резной зелёный тес. В августе 2025 и кровля,
  // и наружная обшивка уже заменены, сохранено положение проёмов.
  logs(c,face,.313,5.431,'#9d5934',[],null,0,.174);
  block(c.b,face,.03,.128,.241,5.514,.021,.137,paint('#603e30'));
  block(c.b,face,face.length-.128,face.length-.021,.227,5.495,.016,.146,paint('#603e30'));
  block(c.b,face,-.079,face.length+.078,5.174,5.487,.056,.162,paint('#563b2d'));
}
function garden4(c,f){
  const v=segment(f,[8.281,3.956],[24.153,3.946]),green=paint('#265d48');
  const fill=wall=>{
    const h=wall.length;
    for(let i=0;i<h;i+=2.32){
      const end=Math.min(h,i+2.32),y=land(c,wall,i);
      block(c.b,wall,i,end,y-.139,y+1.697,-.036,.031,green);
      block(c.b,wall,i-.029,i+.029,y-.15,y+1.773,-.084,.035,iron);
    }
    sheets(c,wall,0,1.698,green,.043,.124);
    barrier(c,wall,0,h,.074);
  };
  fill(v);
  fill(segment(f,[8.281,2.543],[8.281,3.961]));
  fill(segment(f,[0,3.96],[0,2.558]));
  const x=10.088,d=4.56,y=land(c,f,x,d);
  for(const a of [x-.651,x+.651]){
    block(c.b,f,a-.044,a+.047,y-.078,y+.471,d-.175,d+.138,iron);
    block(c.b,f,a-.037,a+.047,y+.368,y+.884,d-.234,d-.176,iron);
  }
  for(let i=0;i<3;i++)block(c.b,f,x-.926,x+.926,y+.447,y+.501,d-.196+.139*i,d-.078+.139*i,paint('#6c9762'));
  block(c.b,f,x-.947,x+.947,y+.684,y+.861,d-.221,d-.156,paint('#729764'));
  const [X,A,Z]=f.point(12.12,land(c,f,12.12,4.705),4.705);
  shell(c.b,X,Z,A,A+.212,.433,.457,iron,16);
  disc(c.b,X,Z,A+.214,.447,paint('#69573b'),16);
  c.detail(n=>{
    for(let j=0;j<18;j++){
      const p=(a,h)=>f.point(12.12+a*Math.cos(j*2.399),A-f.point(0,0)[1]+h,4.705+a*Math.sin(j*2.399));
      n.face(p(.116,.191),p(.202,.39),p(.36,.573+.163*Math.sin(j*5.284)),paint(j%2?'#697537':'#658539'));
    }
    // Деревянный столик между двумя воротами.
    block(n,f,2.893,3.69,.623,.687,2.806,3.126,paint('#be8f58'));
    for(const u of [2.977,3.571])for(const d of [2.858,3.078])
      block(n,f,u-.028,u+.028,-.054,.63,d-.029,d+.03,paint('#835d45'));
  });
  path(c,f,[[.156,2.316],[8.251,2.366],[8.242,7.033],[6.771,8.723],[3.215,8.748],[.324,6.937]],'#978971');
  c.detail(n=>{
    for(let j=0;j<17;j++){
      const d=2.763+j*.224;
      for(let i=0;i<15;i++){
        const u=1.283+i*.421+.144*(j%2);
        const p=(a,b)=>f.point(u+a,land(c,f,u+a,d+b)+.072,d+b);
        n.quad(p(0,0),p(.398,0),p(.398,.203),p(0,.203),paint(['#a78363','#b39975','#ae9266','#9e8366'][(j*5+i*i+3*i)%4]));
      }
    }
  });
  // Водопропускной лоток и решётка у въезда.
  for(let i=0;i<8;i++){
    const u=3.396+i*.433,d=7.17,h=land(c,f,u,d);
    block(c.b,f,u,u+.413,h+.039,h+.103,d-.578,d+.579,paint('#b4a795'));
  }
  for(let j=0;j<10;j++){
    const d=6.536+j*.125;
    beam(c.b,f.point(6.876,land(c,f,6.876,d)+.09,d),f.point(7.508,land(c,f,7.508,d)+.09,d),.051,.037,iron);
  }
  const mark=land(c,f,2.493,7.248);
  for(const [h,H,col] of [[-.08,.532,white],[.532,.825,iron],[.825,1.06,white]])
    block(c.b,f,2.437,2.56,mark+h,mark+H,7.188,7.297,col);
}
export function mirny4(c,r){
  const Y=levels(c.at,r).mean,f=wallFrame(r[0],r[1],Y);
  const west=[point(f,8.488),r[1],r[2],point(f,8.488,-9.024)];
  const walls=solid(c,west,Y,5.469,'#985734','plaster',.311,'#5d3829');
  walls.forEach(v=>front4(c,v));
  hip(c,walls[0],9.028,5.474,2.476,walls[0].length*.446,3.637,'#554948','#4d372d',.446);
  for(const [x,y] of [[3.535,.857],[6.333,.818],[3.498,3.425]])light(c,walls[0],x,y,.859,1.427,1,3,white,.138);
  for(const [x,y,w] of [[1.929,.826,.877],[6.477,.837,1.298],[1.942,3.422,.859],[4.097,3.422,.912],[6.489,3.422,.884]])
    light(c,walls[1],x,y,w,1.389,1,1,white,.138);
  for(const x of [1.881,5.646])for(const y of [.858,3.487])
    light(c,walls[2],x,y,.893,1.386,1,5,white,.131);
  const porch=rect(f,7.971,10.589,-.169,2.564),side=solid(c,porch,Y,4.492,'#a76640','plaster',.26,'#5e4231');
  for(const s of [side[0],side[1]])logs(c,s,.262,4.493,'#a46640',[],null,0,.171);
  pitched(c,side[0],2.696,4.528,.556,'#76513d','#49352f','#95603d',.261,.214);
  light(c,side[0],.842,2.925,.854,1.334,1,2,white,.133);
  const split=3.248;
  corrugated(c,f,0,split,9,2.29,3.097,'#235a45');
  corrugated(c,f,split,8.496,9,3.097,4.269,'#ad683b');
  const front=along(f,0,10.472,2.568);
  entry(c,front,7.739,.153,.878,1.931,'#443932',.055,false);
  awning(c,front,7.673,2.216,1.192,.255,.634,'#be763d');
  number(c,front,7.182,3.152,.104,'Мирный пер. 4',1.079);
  for(const [x,w,h,tint] of [[5.356,3.39,2.074,'#63504c'],[1.645,2.149,1.781,'#308075']]){
    block(c.b,front,x-w/2-.066,x+w/2+.066,.049,h+.077,.016,.099,iron);
    plane(c.b,front,x-w/2,x+w/2,.088,h,.113,paint(tint));
    plane(c.b,front,x-.019,x+.019,.088,h,.128,iron);
    for(const sign of [-1,1])for(const v of [.473,h-.282]){
      const a=x+sign*(w*.5-.038);
      block(c.b,front,a-.072,a+.072,v,v+.107,.116,.162,iron);
    }
  }
  chimney(c,f,10.934,-2.71,6.432,8.365,'#815643',.18);
  chimney(c,f,5.758,-1.258,3.47,5.735,'#5c4840',.096);
  chimney(c,f,1.753,-4.248,2.677,4.466,'#5d5248',.128);
  c.collision.insert([west]);
  c.collision.insert([rect(f,0,8.496,-9,2.564)]);
  c.collision.insert([porch]);
  garden4(c,f);
}

