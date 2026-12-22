// Два разных сруба. На Береговой торцы венцов окрашены в вишнёвый,
// на Метростроевской верх рубленый с белыми торцами, низ силикатный.
import {wallFrame,plane,block} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {paint,tone,solid,levels,light,entry,drain,steps,glass,trim,metal,zinc} from './newtown_forms.js';
import {point,rect,along,segment,path,land,post,round,white,iron,logs,turned,pitched,sheetRoof,awning,grille,dish,ac,curl} from './city_bereg_forms.js';
import {masonry49,pickets} from './city_bereg_fences.js';

const cherry=paint('#8d323d'),bronze=paint('#743340'),gold=paint('#cc8436'),honey=paint('#ad6d36');
const nut=paint('#945733'),bark=paint('#a36944'),darkRoof=paint('#663736');
function row(c,v,l,r,d,base,height,col,baluster,step=.18){
  for(const y of [base,base+height])block(c.b,v,l,r,y-.065,y+.051,d-.05,d+.057,paint(col));
  const n=Math.round((r-l)/step);
  for(let i=1;i<n;i++)turned(c,v,l+(r-l)*i/n,d,base,height,baluster);
}
function logLight(c,v,x,y,w,h,n,seed=2){
  block(c.b,v,x-w*.5-.089,x+w*.5+.089,y-.077,y+h+.105,.094,.179,nut);
  light(c,v,x,y,w,h,n,seed,honey,.144);
  block(c.b,v,x-w*.5-.124,x+w*.5+.124,y-.105,y-.052,.078,.326,bronze);
}
function timberPorch(c,f,side){
  // Крытый боковой вход ведёт от калитки к боковой стене дома.
  const end=-9.533,front=-2.41,base=.617,deck=along(f,.28,3.111,end);
  block(c.b,f,.281,3.163,-.743,base,end,front,paint('#8d684f'));
  c.collision.flight(deck,0,deck.length,front-end,.28,base,.156,4);
  for(let j=1;j<4;j++){
    const h=base-.156*j;
    block(c.b,f,.285,3.102,-.275,h,front+.28*(j-1),front+.28*j,paint('#a7927b'));
  }
  const u=side.length-3.249;
  block(c.b,side,u-.727,u+.727,base,base+2.221,.089,.181,bronze);
  plane(c.b,side,u-.581,u+.581,base+.152,base+2.092,.201,paint('#783c2f'));
  plane(c.b,side,u-.458,u+.458,base+.835,base+1.991,.218,glass[0]);
  for(const d of [-2.522,-4.812,-6.729,-9.341])post(c,f,.396,d,base,5.269,.125,bronze);
  for(const d of [-2.378,-4.833,-6.714,-9.36]){
    block(c.b,f,.156,.664,4.944,5.123,d-.211,d+.212,bronze);
    block(c.b,f,.226,.571,.548,.979,d-.179,d+.177,cherry);
  }
  const left=segment(f,[.396,end],[.396,front]);
  row(c,left,.025,2.402,0,base+.067,.846,cherry,gold);
  row(c,left,4.942,left.length-.126,0,base+.067,.846,cherry,gold);
  block(c.b,f,.329,.5,base,4.974,-6.655,-4.844,bronze);
  for(let j=0;j<3;j++)plane(c.b,left,2.924,4.634,base+.197+1.341*j,base+1.399+1.341*j,.086,glass[j%2?5:3]);
  const p=(x,d)=>f.point(x,5.149+.232*x,d);
  sheetRoof(c,p(-.14,-1.787),p(-.14,-9.835),p(3.456,-1.787),p(3.456,-9.835),cherry,bronze,.22);
  block(c.b,f,.253,.546,4.972,5.184,-9.742,-1.883,bronze);
  for(let d=-2.203;d>=-9.685;d-=.733)
    beam(c.b,f.point(-.142,5.006,d),f.point(3.424,5.819,d),.141,.161,honey);
  for(const d of [-1.787,-9.835])beam(c.b,p(-.14,d),p(3.456,d),.137,.184,bronze);
  pitched(c,along(f,.028,3.116,-1.421),2.616,3.218,.638,cherry,bronze,honey,.113,.217);
  block(c.b,f,.015,3.18,3.109,3.19,-4.141,-1.492,honey);
  for(const x of [.236,2.904]){
    post(c,f,x,-2.354,base,3.164,.068,bronze);
    block(c.b,f,x-.079,x+.077,3.026,3.163,-3.893,-1.408,bronze);
  }
  for(const d of [-2.39,-8.979]){
    const x=-.196;
    block(c.b,f,x-.059,x+.059,-.183,5.178,d-.057,d+.06,cherry);
    beam(c.b,f.point(x,.11,d),f.point(-.461,-.022,d),.108,.108,cherry);
  }
}
export function beregovaya49(c,r){
  const Y=levels(c.at,r).hi;
  const f=wallFrame(r[2],r[3],Y),front=-1.475,depth=10.436;
  const cabin=[point(f,3.128,front),point(f,15.663,front),r[0],point(f,3.133,-11.891)];
  c.collision.insert([cabin]);
  const [face,left,rear,right]=solid(c,cabin,Y,6.575,honey,'plaster',.567,'#796358');
  const w=face.length;
  logs(c,face,.562,6.575,gold,[.11,3.603,6.327,w-.127],bronze,2.74,.263);
  logs(c,left,.56,6.575,gold,[.102,5.518,left.length-.139],bronze,0,.263);
  logs(c,right,.56,6.575,gold,[.114,4.412,right.length-.115],bronze,0,.263);
  logs(c,rear,.56,6.575,gold,[.132,rear.length-.126],bronze,2.74,.263);
  pitched(c,face,depth,6.575,2.746,cherry,bronze,honey,.623,.249);
  // На скошенной к улице стороне две трёхчастные рамы, малая рама
  // лестничного пролёта и две узкие над калиткой.
  for(const y of [2.086,4.999]){
    logLight(c,face,9.421,y,3.36,1.339,3,y>3?4:1);
    logLight(c,face,2.085,y,.947,1.339,1,2);
  }
  logLight(c,face,4.951,3.508,.876,1.471,1,3);
  dish(c,face,6.19,7.647,.465,.429);
  dish(c,face,6.13,8.567,.413,.368);
  logLight(c,left,2.245,2.237,1.904,1.414,2);
  ac(c,left,1.064,5.834);ac(c,left,9.175,5.841);
  for(const x of [.881,1.845,2.938,4.056,6.482,7.523,8.563,9.632])round(c.b,left,x,4.387,.179,.136,bronze);
  drain(c,left,.17,-.048,6.449,cherry,.271);
  block(c.b,face,3.716,4.189,7.358,9.065,-2.516,-2.019,bronze);
  block(c.b,face,3.637,4.278,9.053,9.175,-2.596,-1.934,cherry);
  for(const x of [2.636,8.997]){
    logLight(c,rear,x,1.327,2.138,1.448,2,4);
    logLight(c,rear,x,4.737,2.203,1.562,2,2);
  }
  // Балкон под свесом со стороны реки.
  block(c.b,rear,.311,rear.length-.281,3.695,3.928,-.097,1.624,honey);
  for(const x of [.473,4.118,8.335,rear.length-.431])post(c,rear,x,1.524,-1.43,6.088,.137,bronze);
  row(c,rear,.41,rear.length-.42,1.534,3.978,.907,honey,gold,.235);
  sheetRoof(c,rear.point(.04,5.971,1.877),rear.point(rear.length,5.971,1.877),
    rear.point(.04,6.568,.061),rear.point(rear.length,6.568,.061),'#bd8a40',honey);
  timberPorch(c,f,right);
  masonry49(c,f);
  path(c,f,[[-14.69,.188],[-14.682,1.249],[-4.134,1.262],[-4.013,2.205],[1.954,2.233],[2.046,1.217],[21.757,1.209],[21.934,.221]],'#b7b0a4');
  path(c,f,[[-4.18,.291],[-4.157,-10.676],[-.131,-10.669],[-.037,-2.441],[2.974,-2.434],[3.117,.238]],'#938e86');
}
function pentagonal(c,v){
  const m=v.length*.5;
  const p=(x,y,d=.199)=>v.point(m+x,y,d);
  const outline=[[-1.131,4.176],[1.131,4.176],[1.131,5.384],[0,6.083],[-1.131,5.384]];
  c.b.quad(p(-1.131,4.176),p(1.131,4.176),p(1.131,5.384),p(-1.131,5.384),glass[0]);
  c.b.face(p(-1.131,5.384),p(1.131,5.384),p(0,6.083),glass[3]);
  const frame=paint('#9b4938');
  for(let i=0;i<5;i++)beam(c.b,p(...outline[i]),p(...outline[(i+1)%5]),.137,.137,frame);
  for(const x of [-.386,.386])beam(c.b,p(x,4.183,.221),p(x,5.383,.221),.076,.081,frame);
  beam(c.b,p(-1.131,5.384,.219),p(1.131,5.384,.219),.071,.087,frame);
}
function well(c,f){
  // Колодец с воротом на травяной полосе перед оградой.
  const v=along(f,1.232,3.072,15.562),w=v.length,base=land(c,v,w*.5,-.816);
  const wood=paint('#ab794c');
  for(let i=0;i<5;i++){
    const y=base-.053+.168*i;
    for(const d of [-1.47,-.05])block(c.b,v,0,w,y,y+.159,d-.093,d+.096,wood);
    for(const x of [.121,w-.121])block(c.b,v,x-.095,x+.095,y,y+.152,-1.612,.129,wood);
  }
  block(c.b,v,-.061,w+.061,base+.787,base+.884,-1.628,.149,nut);
  block(c.b,v,.13,w-.13,base+.88,base+.891,-1.323,-.124,shadowColor);
  for(const x of [.19,w-.19])post(c,v,x,-.766,base+.782,base+2.108,.078,honey);
  const axis=v.length*.5;
  beam(c.b,v.point(.089,base+1.39,-.766),v.point(w-.095,base+1.39,-.766),.223,.216,honey);
  beam(c.b,v.point(w-.105,base+1.39,-.766),v.point(w+.213,base+1.39,-.766),.049,.049,iron);
  beam(c.b,v.point(w+.21,base+1.39,-.766),v.point(w+.21,base+1.169,-.766),.046,.047,iron);
  beam(c.b,v.point(axis,base+1.399,-.663),v.point(axis,base+.876,-.671),.026,.026,iron);
  const side=segment(v,[w+.037,.034],[w+.037,-1.559]);
  pitched(c,side,w+.111,base+1.771,.575,'#b7a997','#caad82',honey,.184,.136);
  c.collision.insert([rect(v,0,w,-1.518,.047)]);
}
const shadowColor=paint('#40352e');
function garage(c,v){
  // На снимке верх проёма открыт, внизу тёмные и выгоревшие доски.
  const ring=rect(v,17.825,22.235,-7.719,0);
  const y=levels(c.at,ring).mean;
  const walls=solid(c,ring,y,3.155,'#e4d5b5','brick',.188,'#998777');
  c.collision.insert([ring]);
  c.polygon(c.b,[ring],y+3.161,paint('#816957'));
  for(const s of walls)block(c.b,s,-.039,s.length+.039,3.137,3.235,-.148,.04,paint('#af9070'));
  const f=walls[0];
  block(c.b,f,.712,3.71,.029,2.24,-.026,.048,shadowColor);
  plane(c.b,f,.769,3.639,.039,2.183,.061,paint('#261f1a'));
  c.detail(n=>{
    const planks=['#877f72','#a28163','#5e574b','#a89985','#5f5045','#867360'].map(paint);
    for(let j=0;j<16;j++){
      const x=.817+j*.179,y=1.757+.072*Math.sin(j*8.147);
      beam(n,f.point(x,.032,.116),f.point(x+.079,y,.164),.156,.042,planks[j%6]);
    }
    for(let j=0;j<11;j++){
      const x=2.134+.39*Math.sin(6.851*j),d=.455+.46*Math.cos(3.01*j),h=.069+.04*j;
      beam(n,f.point(x-.522,h,1.32-d),f.point(x+.68,h+.057,.614+d),.126,.043,planks[j%6]);
    }
  });
  path(c,v,[[17.833,-.012],[22.22,-.012],[22.24,1.347],[20.432,2.005],[17.838,1.77]],'#a89881');
}
function garden(c,f){
  const v=segment(f,[-4.822,12.664],[15.061,10.916]);
  const h=1.886,wood=paint('#c59962');
  garage(c,v);
  {
    const a=0,b=13.572;
    pickets(c,v,a,b,h,wood,.178,true);
    const y=land(c,v,(a+b)*.5);
    block(c.b,v,a,b,y-.066,y+.353,-.078,.079,paint('#634336'));
    block(c.b,v,a,b,y+h-.038,y+h+.031,-.076,.088,darkRoof);
    for(let x=a;x<b;x+=2.613)block(c.b,v,x-.052,x+.054,y-.066,y+h+.067,-.06,.065,bronze);
    c.detail(n=>{
      for(let x=a+.182;x<b-.166;x+=.685){
        curl(n,v,x,y+h+.161,.064,.164,Math.PI,bronze);
        beam(n,v.point(x+.166,y+h),v.point(x+.166,y+h+.369),.024,.022,bronze);
      }
    });
  }
  // Створки открыты, как на снимке с переулка. Проход и заезд остаются свободны.
  for(const [a,b] of [[[13.572,0],[13.139,1.924]],[[17.698,0],[17.49,-1.957]]]){
    const leaf=segment(v,a,b),y=land(c,leaf,0);
    block(c.b,leaf,0,leaf.length,y+.128,y+h,-.045,.045,wood);
    for(const t of [y+.13,y+h])block(c.b,leaf,0,leaf.length,t-.049,t+.049,-.076,.077,bronze);
    for(const x of [0,leaf.length])block(c.b,leaf,x-.066,x+.067,y+.031,y+h+.116,-.078,.083,bronze);
    c.detail(n=>{
      for(let i=1;i<12;i++){
        const x=leaf.length*i/12;
        for(const d of [-.058,.058])plane(n,leaf,x-.008,x+.009,y+.163,y+h-.041,d,paint('#906947'));
      }
      for(const x of [.316,.979,1.627]){
        curl(n,leaf,x,y+h+.163,.047,.148,Math.PI,bronze);
        beam(n,leaf.point(x+.142,y+h),leaf.point(x+.142,y+h+.324),.024,.028,bronze);
      }
    });
    c.collision.insert([rect(leaf,0,leaf.length,-.058,.058)]);
  }
  path(c,f,[[8.674,16.421],[7.392,10.561],[5.427,1.293],[6.818,-.144],[8.957,-2.119],[11.704,-3.149],[12.938,11.31],[13.258,14.969]],'#a49a88');
  const lawn=rect(f,.026,6.196,1.358,8.324);
  path(c,f,[[.022,1.358],[5.482,1.358],[6.459,6.079],[5.286,8.352],[.026,8.324]],'#829359',.029);
  drapeLawn(c,lawn);
  well(c,f);
}
function drapeLawn(c,r){
  const height=levels(c.at,r).mean;
  const v=wallFrame(r[0],r[1],height);
  c.detail(n=>{
    for(let j=0;j<65;j++){
      const u=.271+(j*1.684)%5.756,d=j<29?-.328-.643*Math.cos(17*j)**2:-5.61-.516*Math.cos(7*j)**2;
      const y=land(c,v,u,d),color=paint(['#d49341','#f7dbb2','#c55048','#d5c66e'][j%4]);
      const p=v.point(u,y+.25,d);
      beam(n,v.point(u,y-.068,d),p,.019,.021,paint('#60753c'));
      n.face(v.point(u-.022,y,d),v.point(u+.041,y+.132,d-.039),v.point(u+.127,y+.185,d-.017),paint('#728348'));
      round(n,v,u,y+.246,d,.065,color,6);
    }
  });
}
export function metrostroevskaya20(c,r){
  const Y=levels(c.at,r).hi,f=wallFrame(r[2],r[3],Y),w=f.length,depth=16.243;
  const poly=[point(f,2.037),point(f,6.736),point(f,w,-1.851),r[0],r[1],point(f,0,-1.824)];
  const lower=solid(c,poly,Y,3.239,'#e0d0ac','brick',.421,'#6f5042');
  c.collision.insert([poly]);
  c.polygon(c.b,[poly],Y+3.241,darkRoof);
  const upper=rect(f,.039,w-.026,-depth,-2.566);
  const fronts=solid(c,upper,Y,6.221,honey,'plaster',3.171,honey,3.171);
  for(const [i,v] of fronts.entries()){
    logs(c,v,3.175,6.221,bark,[.149,v.length-.148],white,i%2?0:2.988,.246);
    if(i%2)for(const x of [3.221,8.117,11.268])logLight(c,v,x,4.238,1.603,1.312,2);
  }
  pitched(c,fronts[0],depth-2.566,6.221,2.997,darkRoof,'#55312c',bark,.389,.245);
  const bay=rect(f,2.352,6.404,-2.586,-.208);
  const face=solid(c,bay,Y,6.28,honey,'plaster',3.232,honey,3.232);
  for(const i of [0,1,3])logs(c,face[i],3.236,6.281,bark,[.081,face[i].length-.084],white,i%2?0:1.876,.241);
  pitched(c,face[0],2.38,6.281,1.876,darkRoof,'#603c2f',bark,.33,.201);
  pentagonal(c,face[0]);
  // Низкий фартук кровли идёт по граням кирпичного цоколя.
  for(const v of [lower[0],lower[1],lower[5]])
    sheetRoof(c,v.point(-.318,3.145,.263),v.point(v.length+.318,3.145,.263),
      v.point(-.346,3.496,-1.068),v.point(v.length+.346,3.496,-1.068),darkRoof,nut,.212);
  dish(c,fronts[0],7.465,4.938,.412,.33);
  for(const i of [0,5]){
    const v=lower[i],width=i===0?2.027:1.187,x=v.length*.5;
    light(c,v,x,.982,width,1.592,i===0?3:2,2,'#805034');
    grille(c,v,x,.925,width+.066,1.708,.148,'#593925');
    if(!i){
      block(c.b,v,x-1.073,x+1.072,.804,.967,.046,.346,paint('#72583d'));
      c.detail(n=>{
        for(const side of [-.89,.89])
          beam(n,v.point(x+side,.456,.025),v.point(x+side,.83,.351),.049,.042,iron);
        for(let j=0;j<19;j++){
          const t=x-.936+.104*j,h=1.05+.071*Math.cos(j*19);
          beam(n,v.point(t,.933,.243),v.point(t,h,.287),.039,.052,paint('#678043'));
          round(n,v,t,h,.29,.055,j%3?'#ede0be':'#bf5a69',6);
        }
      });
    }
  }
  const door=lower[1],mid=door.length*.5;
  entry(c,door,mid,.286,1.236,2.194,'#71402c',.012,false,true);
  awning(c,door,mid,2.56,2.098,.449,1.24,'#90563b');
  for(const i of [2,4]){
    for(const x of [3.136,7.314,11.274]){
      light(c,lower[i],x,1.049,1.282,1.463,2,3,nut);
      grille(c,lower[i],x,1.011,1.372,1.511,.162,bronze);
    }
  }
  for(const x of [2.34,6.187])light(c,lower[3],x,1.038,1.406,1.48,2,3,nut);
  // Небольшое мансардное окно на восточном скате.
  const g=fronts[0];
  const roofPoint=(u,d)=>g.point(u,6.256+u*2.997/(g.length*.5),d);
  c.b.quad(roofPoint(2.12,-2.62),roofPoint(2.12,-3.658),roofPoint(3.323,-3.658),roofPoint(3.323,-2.62),glass[0]);
  garden(c,f);
}

