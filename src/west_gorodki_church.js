// Солнечная, 1Б. Богоявленский храм.
// https://sobory.ru/article/?object=60680
// Западный притвор, восьмигранная колокольня, четверик и полукруглая
// апсида привязаны к контуру 1028671687. Высоты по пропорциям фотографий.
import {wallFrame,plane} from './architecture.js';
import {shell as frustum,disc,dome} from './plant.js';
import {col,skin,window as sash} from './ne_pol_houses.js';
import {houseFrame,xz,local,lift,on,cladding,rect,panel,door,rod,footing,
        downpipe,brass,chalk,iron,charcoal,black} from './west_gorodki_shapes.js';

const TAU=2*Math.PI;
const plaster='#e6e6dd',white='#f1f0e5',stone='#beb8aa',step='#bab6a9';
const copper='#1f554e',ridge='#34665d',soot='#4c5957',gilt='#cba54c';

function cornice(c,f,y,w=.145,depth=.17){
  rect(c.detail,f,f.length/2,f.length+.051,y,w,-.014,depth,white);
  panel(c.detail,f,f.length/2,f.length+.052,y-.049,.055,depth-.036,stone);
}

function arch(c,f,u,y,r,h,d,trim,glaze){
  const P=f.point;
  function p(a,radius=r,dz=0){
    return P(u+radius*Math.cos(a),y+h+radius*Math.sin(a),d+dz);
  }
  if(glaze){
    panel(c.detail,f,u,2*r,y,h,d,glaze);
    for(let i=0;i<12;i++)
      c.detail.face(P(u,y+h,d),p(i*Math.PI/12),p((i+1)*Math.PI/12),col(glaze));
  }
  for(let i=0;i<14;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
    c.detail.quad(p(a,r,.019),p(b,r,.019),p(b,r+.125,.019),p(a,r+.125,.019),col(trim));
    rod(c.fine,p(a,r+.096,.019),p(b,r+.096,.019),.041,stone);
  }
  for(const s of [-1,1])
    rect(c.detail,f,u+s*(r+.061),.126,y-.055,h+.065,d-.09,d+.057,trim);
}
function archedWindow(c,f,u,y,r=.45,h=1.65) {
  arch(c,f,u,y,r,h,.038,white,'#475963');
  rect(c.detail,f,u,2*r+.446,y-.111,.116,.017,.241,white);
  const P=f.point;
  for(const x of [u-r*.35,u+r*.35])
    rod(c.fine,P(x,y,.057),P(x,y+h+r*.875,.057),.036,white);
  for(const j of [.36,.72,1])
    panel(c.detail,f,u,2*r,y+j*h-.021,.042,.058,white);
  rod(c.fine,P(u,y+h,.064),P(u,y+h+r,.064),.041,white);
}
function little(c,f,u,y,seed) {
  sash(c,f,u,y,.69,.968,seed,{kind:'room',trim:white,sashes:2});
  rect(c.detail,f,u,1.18,y+1.11,.093,.057,.183,white);
  const P=f.point;
  c.detail.face(P(u-.512,y+1.21,.092),P(u+.512,y+1.21,.092),P(u,y+1.37,.092),col(white));
}
function cross(c,f,u,d,y,h,color){
  const P=f.point;
  const w=.047*h;
  rod(c.b,P(u,y,d),P(u,y+h,d),w,color);
  rod(c.b,P(u-.284*h,y+.669*h,d),P(u+.284*h,y+.669*h,d),w,color);
  rod(c.detail,P(u-.151*h,y+.856*h,d),P(u+.151*h,y+.856*h,d),w*.74,color);
  rod(c.detail,P(u-.161*h,y+.218*h,d),P(u+.161*h,y+.34*h,d),w*.68,color);
}

function head(c,f,d,y,r,h){
  const center=f.point(0,y,d),[x,Y,z]=center;
  // Curved metal panels and the eight raised seams of the dome.
  const profile=[[0,1],[.24,.964],[.491,.87],[.73,.69],[.891,.448],[1,.19]];
  const point=(a,j,dr=0)=>f.point((r+dr)*profile[j][1]*Math.sin(a),
      y+profile[j][0]*h,d+(r+dr)*profile[j][1]*Math.cos(a));
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32;
    for(let j=1;j<profile.length;j++){
      c.b.quad(point(a,j-1),point(b,j-1),point(b,j),point(a,j),
               col((i+1)%4===0?'#265e55':copper));
      if(i%2===0)rod(c.detail,point(a,j-1,.022),point(a,j,.022),.047,ridge);
    }
  }
  disc(c.b,x,z,Y+h,.191*r,col(copper),24);
}
function onion(c,f,d,base){
  const [x,y,z]=f.point(0,base,d);
  const bands=[[.0,.68],[.17,.68],[.23,.597],[.75,.575],[.824,.68],[.94,.614]];
  for(let i=1;i<bands.length;i++){
    const [a,r]=bands[i-1],[b,s]=bands[i];
    frustum(c.b,x,z,y+a,y+b,r,s,col(i%2?white:stone),16);
  }
  const profile=[[.94,.495],[1.18,.697],[1.39,.778],[1.67,.744],
                 [1.91,.59],[2.14,.348],[2.32,.165],[2.67,.084]];
  for(let i=1;i<profile.length;i++){
    const [a,r]=profile[i-1],[b,s]=profile[i];
    frustum(c.b,x,z,y+a,y+b,r,s,col(i%2?'#c79335':'#ddaf47'),24);
  }
  frustum(c.detail,x,z,y+2.66,y+2.91,.148,.118,col('#e1c073'),16);
  cross(c,f,0,d,base+2.78,2.24,brass);
}

function bellStage(c,f){
  const d=-2.827,F=f.point;
  const edges=Array.from({length:8},(_,i)=>F(2.91*Math.sin((i-.5)*TAU/8),
                                             0,d+2.91*Math.cos((i-.5)*TAU/8)));
  const [x,Y,z]=F(0,0,d);
  for(let i=0;i<8;i++){
    const g=wallFrame(xz(edges[i]),xz(edges[(i+1)%8]),Y),W=g.length,u=W/2,P=g.point;
    const w=W*.517,y=11.67,top=15.07;
    for(const s of [-1,1]){
      const v=u+s*(W+w)*.25;
      rect(c.b,g,v,(W-w)/2+.06,y,top-y,-.326,.085,plaster);
      rect(c.detail,g,v,.414,y-.018,.27,-.222,.147,white);
      rect(c.detail,g,v,.39,top-.79,.23,-.208,.167,white);
      rect(c.detail,g,v,.268,y+.267,2.145,-.034,.179,white);
    }
    rect(c.b,g,u,W+.014,14.908,.346,-.414,.095,plaster);
    const centerY=14.146;
    const rim=(a,d)=>P(u+w*.5*Math.cos(a),centerY+w*.5*Math.sin(a),d);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      const A=rim(a,.096),B=rim(b,.096);
      c.b.quad(A,B,lift(B,Y+14.922-B[1]),lift(A,Y+14.922-A[1]),col(plaster));
      c.detail.quad(A,B,rim(b,-.29),rim(a,-.29),col(stone));
    }
    arch(c,g,u,11.733,w/2,centerY-11.733,.127,white);
    for(const a of [-.396,.397])
      rod(c.detail,P(u+a,11.67,.019),P(u+a,12.484,.019),.037,soot);
    rod(c.detail,P(u-w/2,12.48,.023),P(u+w/2,12.48,.023),.04,soot);
    cornice(c,g,15.209,.147,.239);
    cornice(c,g,11.618,.141,.222);
    const p=F(0,15.366,d);
    c.b.face(p,P(-.21,15.366,.286),P(W+.21,15.366,.286),col(copper));
    c.b.face(F(0,11.706,d),P(-.16,11.706,.144),P(W+.16,11.706,.144),col(soot));
  }
  // Open arches reveal the bell and a short transverse beam.
  rod(c.detail,F(-2.68,14.3,d),F(2.68,14.3,d),.177,'#6a5440',.28);
  frustum(c.detail,x,z,Y+13.126,Y+14.15,.497,.287,col('#67583c'),16);
  frustum(c.detail,x,z,Y+12.82,Y+13.126,.783,.497,col('#726347'),16);
  frustum(c.detail,x,z,Y+12.75,Y+12.82,.81,.792,col('#987d49'),16);
  rod(c.detail,F(0,12.54,d),F(0,13.4,d),.088,soot);
  head(c,f,d,15.36,2.709,1.383);
  frustum(c.b,x,z,Y+16.64,Y+16.98,.288,.118,col(gilt),16);
  dome(c.b,x,z,Y+16.97,.289,.36,col('#d6b467'),16);
  frustum(c.b,x,z,Y+17.246,Y+19.674,.21,.051,col(gilt),16);
  cross(c,f,0,d,19.52,1.88,gilt);
}

function nave(c,z,f){
  const P=f.point,d=-14.12,base=7.072;
  const corners=[[-4.47,-9.72],[4.47,-9.72],[4.47,-18.52],[-4.47,-18.52]];
  for(let i=0;i<4;i++){
    const [a,b]=corners[i],[q,r]=corners[(i+1)%4];
    const g=wallFrame(xz(P(a,base,b)),xz(P(q,base,r)),z.Y);
    skin(c.plaster,g,0,g.length,base,10.407,0,plaster);
    cornice(c,g,10.244,.22,.245);
    cornice(c,g,10.041,.073,.132);
    for(const u of [.325,g.length-.325])
      rect(c.detail,g,u,.43,base,.1+10.041-base,.024,.132,plaster);
    for(const x of [g.length*.281,g.length*.716])
      little(c,g,x,8.225,51+i*17+x);
    c.b.face(P(0,10.499,d),g.point(-.383,10.499,.382),
             g.point(g.length+.383,10.499,.382),col(copper));
    rod(c.b,g.point(-.394,10.515,.384),g.point(g.length+.394,10.515,.384),
        .159,copper,.118);
  }
  head(c,f,d,10.515,4.488,2.16);
  onion(c,f,d,12.635);
}

export function church(c,b) {
  const z=houseFrame(c,b),{bottom,faces}=z;
  const f=local(z.f,z.f.length/2,0),P=f.point;
  const foot=Math.max(.87,z.hi+.193);
  // The east altar end has narrow facets. The corners of the west tower
  // form the two short returns in the surveyed footprint.
  for(let i=0;i<faces.length;i++){
    const g=faces[i],w=g.length;
    const tower=i>=9&&i<=11,side=i===0||i===7,altar=i>=1&&i<=6;
    const top=tower?11.64:altar?5.877:7.77;
    cladding(c,g,bottom,.483,top,plaster,stone,c.plaster);
    cornice(c,g,4.34,.098,.135);
    cornice(c,g,top-.196,.213,.244);
    cornice(c,g,top-.347,.069,.148);
    if(side){
      for(const u of [.29,w*.322,w*.757,w-.29])
        rect(c.detail,g,u,.443,.473,top-.592,.014,.133,white);
      for(const u of [w*.194,w*.474,w*.804])
        archedWindow(c,g,u,1.42,.497,1.786);
      for(const u of [w*.102,w*.275,w*.579,w*.826])
        little(c,g,u,5.34,u+34*i);
      downpipe(c,g,w-.079,top,soot);
      downpipe(c,g,.087,top,soot);
    }else if(altar){
      if(i===1||i===3||i===5)archedWindow(c,g,w*.5,1.54,.349,1.53);
      const e=g.point(-.153,top+.059,.293),a=g.point(w+.153,top+.059,.293);
      c.b.face(e,a,P(0,7.18,-18.19),col(copper));
      rod(c.detail,e,a,.121,soot);
      rod(c.detail,e,P(0,7.18,-18.19),.074,ridge);
    }else if(tower){
      for(const u of [.29,w-.29])rect(c.detail,g,u,.441,.465,10.973,.018,.125,white);
      if(i!==10){
        archedWindow(c,g,w*.5,1.46,.447,1.646);
        little(c,g,w*.5,5.27,47*i);
      }
      cornice(c,g,11.117,.104,.243);
    }
  }
  // Low roofs meet the taller central drum and the base of the bell tower.
  const roofEdge=(u,d)=>P(u,7.773,d);
  for(const s of [-1,1]){
    c.b.quad(roofEdge(5.211*s,-3.23),roofEdge(5.211*s,-21.04),
             P(0,8.777,-20.92),P(0,8.777,-3.229),col(copper));
    rod(c.b,roofEdge(5.237*s,-3.144),roofEdge(5.237*s,-21.035),.143,copper);
  }
  c.b.face(roofEdge(-5.218,-21.028),roofEdge(5.218,-21.028),P(0,8.784,-21.03),col(plaster));
  rect(c.b,f,0,5.69,7.13,4.51,-5.698,-3.49,plaster);
  rect(c.detail,f,0,6.04,11.448,.176,-5.92,.106,white);
  rect(c.b,f,0,6.27,11.628,.085,-5.953,.199,copper);
  door(c,f,0,foot,1.991,2.263,'#433b35',false,.069);
  arch(c,f,0,foot,1.134,2.211,.084,white);
  rect(c.detail,f,0,2.16,foot+2.312,.107,.064,.128,stone);
  const d=footing(c,f,0,foot,3.93,4.29,'#494a44',1.312,step);
  for(const s of [-1,1]){
    const x=s*2.022;
    const t=P(x,foot+.241,d.landing),q=on(c,f,x,d.run,.203);
    rod(c.b,t,q,.251,white,.519);
    rect(c.b,f,x,.263,-.15,foot+.638,.029,d.landing,white);
  }
  archedWindow(c,f,0,5.57,.496,.961);
  panel(c.fine,f,0,.808,5.712,1.092,.088,'#696049');
  for(let i=0;i<14;i++){
    const sample=t=>P(.236*Math.cos(t),6.41+.242*Math.sin(t),.098);
    c.fine.face(P(0,6.41,.098),sample(TAU*i/14),sample(TAU*(i+1)/14),col('#a08c51'));
  }
  little(c,f,0,8.677,863);
  rect(c.fine,f,0,.15,3.645,.223,.033,.139,soot);
  nave(c,z,f);
  bellStage(c,f);
}
