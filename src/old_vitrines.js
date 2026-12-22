import { block, plane, wallFrame } from './architecture.js';
import { paint, tone, surface } from './newtown_forms.js';
import { beam } from './plant.js';
import { lettering } from './old_materials.js';
import { roof } from './old_roofs.js';

export const isOldShop=id=>storefronts.has(id);
const white=paint('#f1ede4'), ivory=paint('#dddcd3'), zinc=paint('#999c98'), black=paint('#292c2e');
const metal=paint('#4c5355'), rust=paint('#885342'), dark=paint('#41332f'), oak=paint('#885337');
const amber=paint('#e4b628'), red=paint('#a32a32'), cobalt=paint('#204887'), wine=paint('#74223d');
const grey=paint('#858680'),blueGlass=paint('#465e67');
const ground=(c,f,x,d)=>{
  const [u,y,z]=f.point(x,0,d);
  return c.at(u,z)-y;
};
const post=(b,f,x,bottom,top,d,size,color)=>beam(b,f.point(x,bottom,d),f.point(x,top,d),size,size,color);
function disc(b,f,x,y,d,w,h,color,n=18){
  const p=i=>f.point(x+Math.cos(i*2*Math.PI/n)*w/2,y+Math.sin(i*2*Math.PI/n)*h/2,d);
  for(let j=0;j<n;j++)b.face(f.point(x,y,d),p(j),p(j+1),color);
}
function trim(b,f,x,y,w,h,col,d=.17,e=.065){
  const l=x-w/2,r=x+w/2;
  for(const a of [l-e,r])block(b,f,a,a+e,y-e,y+h+e,d-.095,d,col);
  for(const t of [y-e,y+h])block(b,f,l,r,t,t+e,d-.094,d,col);
}
function notice(b,f,x,y,w,h,d,bg,col=metal){
  plane(b,f,x-w/2,x+w/2,y-h/2,y+h/2,d,bg);
  for(let i=0;i<5;i++){
    const t=y+h*(.3-.148*i);
    plane(b,f,x-w*.4,x+w*(i===3?.18:.41),t,t+h*(i===0?.065:.032),d+.008,col);
  }
}
function door(c,f,x,y,w,col,kind='solid'){
  const l=x-w/2,r=x+w/2,h=2.09;
  plane(c.b,f,l-.09,r+.09,y,y+h+.1,.107,black);
  plane(c.b,f,l,r,y,y+h,.134,col);
  c.detail(b=>{
    trim(b,f,x,y,w,h,tone(col,.76),.19,.054);
    block(b,f,l,r,y,y+.044,.138,.208,zinc);
    if(kind==='glass'||kind==='poster'){
      plane(b,f,l+.079,r-.08,y+.63,y+h-.092,.151,blueGlass);
      plane(b,f,l+.097,x-.051,y+.66,y+h-.113,.16,paint('#363d3b'));
      plane(b,f,x-.033,x+.027,y+.603,y+h-.08,.169,col);
      if(kind==='poster'){
        plane(b,f,l+.03,x-.018,y+.072,y+2.038,.174,amber);
        for(let j=0;j<4;j++){
          const u=l+w*.245,ty=y+.33+j*.46;
          notice(b,f,u,ty,w*.37,.32,.185,j===1?ivory:red,j===1?rust:white);
        }
      }
    }else if(kind==='double'){
      plane(b,f,l+w*.33,l+w*.33+.018,y+.018,y+h,.151,grey);
      notice(b,f,l+w*.181,y+1.51,.3,.354,.17,ivory);
    }
    const lock=kind==='double'?l+w*.397:r-.136;
    block(b,f,lock-.039,lock+.032,y+.835,y+1.084,.135,.164,metal);
    block(b,f,lock-.019,lock+.019,y+.902,y+1.063,.165,.235,zinc);
    block(b,f,lock-.12,lock+.015,y+.993,y+1.025,.216,.246,zinc);
    for(const t of [.32,1.69])block(b,f,l-.036,l+.012,y+t,y+t+.114,.158,.205,grey);
  });
}
function pane(c,f,x,y,w,h,cut=.5,fill=blueGlass,bars=false){
  const l=x-w/2,r=x+w/2,t=y+h;
  plane(c.b,f,l-.115,r+.115,y-.1,t+.1,.106,metal);
  plane(c.b,f,l,r,y,t,.12,fill);
  trim(c.b,f,x,y,w,h,white,.168);
  c.detail(b=>{
    if(cut)plane(b,f,l+w*cut-.028,l+w*cut+.028,y,t,.157,ivory);
    block(b,f,l-.102,r+.102,y-.092,y-.043,.086,.23,ivory);
    if(!bars)return;
    const p=(u,v)=>f.point(x+w*u,y+v*h,.216);
    for(const a of [-.42,.42,-.2,.2])beam(b,p(a,0),p(a,1),.021,.027,white);
    for(const a of [.126,.49,.84])for(const s of [-1,1])beam(b,p(.5*s,a),p(.2*s,a),.022,.025,white);
    for(const s of [-1,1]){
      beam(b,p(0,.29),p(.2*s,.49),.019,.023,white);
      beam(b,p(.2*s,.49),p(0,.71),.019,.023,white);
    }
    beam(b,p(0,.71),p(0,1),.021,.025,white);
    beam(b,p(0,0),p(0,.29),.021,.025,white);
  });
}
function shutter(c,f,x,y,w,h){
  const l=x-w/2,r=x+w/2;
  plane(c.b,f,l,r,y,y+h,.129,paint('#c6c8c6'));
  trim(c.b,f,x,y,w,h,ivory,.206,.08);
  block(c.b,f,l-.1,r+.1,y+h-.061,y+h+.093,.084,.269,ivory);
  c.detail(b=>{
    for(let t=y+.063;t<y+h-.09;t+=.06)plane(b,f,l,r,t,t+.013,.149,zinc);
    block(b,f,l-.13,r+.13,y-.082,y-.015,.104,.254,white);
  });
}
function airUnit(b,f,x,y,back){
  const d=back+.349;
  block(b,f,x-.4,x+.4,y,y+.621,back,d,ivory);
  plane(b,f,x-.33,x+.16,y+.057,y+.564,d+.008,metal);
  disc(b,f,x-.085,y+.307,d+.018,.452,.452,black);
  for(let j=0;j<12;j++){
    const a=y+.078+j*.041;
    plane(b,f,x-.33,x+.16,a,a+.015,d+.029,zinc);
  }
  plane(b,f,x+.204,x+.342,y+.432,y+.487,d+.016,blueGlass);
  for(const t of [-.301,.301])block(b,f,x+t-.036,x+t+.036,y-.054,y,back-.05,d-.045,metal);
}

// Barrel vault on two bent steel ribs. The outer truss is visible from below.
function awning(c,f,x,y,width,depth,rise,col,steel){
  const n=14,l=x-width/2,r=x+width/2;
  const p=(i,d,h=0)=>f.point(l+width*i/n,y+rise*(1-(2*i/n-1)**2)+h,d);
  for(let i=0;i<n;i++)c.b.quad(p(i,.045),p(i+1,.045),p(i+1,depth),p(i,depth),col);
  c.detail(b=>{
    for(let i=0;i<n;i++){
      for(const d of [.113,depth-.027])beam(b,p(i,d),p(i+1,d),.051,.054,steel);
      beam(b,p(i,depth,-.096),p(i+1,depth,-.096),.025,.029,steel);
      beam(b,p(i,depth,i%2?-.096:0),p(i+1,depth,i%2?0:-.096),.021,.023,steel);
      if(i%2===0)beam(b,p(i,.079),p(i,depth),.028,.037,steel);
    }
    for(const a of [l+.036,r-.036]){
      const q=(d,h)=>f.point(a,y+h,d);
      beam(b,q(.084,0),q(depth,0),.061,.063,steel);
      beam(b,q(.111,-.72),q(.111,0),.052,.052,steel);
      for(let j=0;j<5;j++){
        const v=k=>q(.114+(depth-.23)*k/5,-.69*(1-Math.sqrt(k/5)));
        beam(b,v(j),v(j+1),.037,.041,steel);
      }
      beam(b,q(.116,-.177),q(depth*.34,-.105),.027,.033,steel);
    }
    block(b,f,x-.11,x+.11,y+.015,y+.132,.098,.271,ivory);
  });
}
function flatCanopy(c,f,x,y,w,d,col,steel){
  const l=x-w/2,r=x+w/2;
  block(c.b,f,l,r,y,y+.07,.057,d,col);
  c.detail(b=>{
    for(const u of [l+.082,r-.082]){
      for(const a of [.26,d-.095])post(b,f,u,ground(c,f,u,a)-.081,y,a,.071,steel);
      block(b,f,u-.042,u+.042,y-.091,y,.055,d,steel);
    }
    for(let a=l+.053;a<r;a+=.122)block(b,f,a-.013,a+.013,y+.066,y+.091,.064,d,col);
    block(b,f,l-.015,r+.015,y-.052,y+.074,d-.042,d+.028,tone(col,.72));
    block(b,f,l+.06,r-.06,y-.081,y-.052,d-.076,d+.014,steel);
  });
}
function bin(c,f,u,d,color){
  const h=ground(c,f,u,d);
  c.detail(b=>{
    for(const a of [-.241,.241])post(b,f,u+a,h-.049,h+.58,d,.033,color);
    block(b,f,u-.212,u+.212,h+.162,h+.603,d-.171,d+.179,color);
    block(b,f,u-.234,u+.234,h+.581,h+.629,d-.19,d+.19,color);
    plane(b,f,u-.167,u+.167,h+.464,h+.565,d+.182,black);
    block(b,f,u-.181,u+.181,h+.627,h+.636,d-.142,d+.142,black);
  });
}
function grille(c,f,l,r,d,ornament){
  const col=ornament?dark:rust,n=Math.ceil((r-l)/(ornament?1.61:2.08)),height=ornament?.53:.67;
  const pt=(u,y)=>f.point(u,ground(c,f,u,d)+y,d);
  c.detail(b=>{
    for(let j=0;j<=n;j++){
      const a=l+(r-l)*j/n,t=l+(r-l)*(j+1)/n;
      beam(b,pt(a,-.052),pt(a,height+.043),.058,.058,col);
      if(j===n)break;
      beam(b,pt(a,height),pt(t,height),.055,.053,col);
      if(!ornament)continue;
      beam(b,pt(a,.061),pt(t,.061),.032,.031,col);
      for(const u of [a,t])for(const h of [.069,height])beam(b,pt(u,h),pt((a+t)/2,.24),.025,.023,col);
      const m=(a+t)/2;
      for(let k=0;k<8;k++){
        const p=k=>pt(m+Math.cos(k*Math.PI/4)*.12,.267+.13*Math.sin(k*Math.PI/4));
        beam(b,p(k),p(k+1),.02,.022,col);
      }
    }
  });
}


// Трактовая, 16. The footprint includes the projecting vestibule (edges
// 0–2). Its ridge and eaves sit below the flat roof of the main store.
function trakt(c,s,f,i,y){
  const {top}=s,w=f.length;
  const lining=paint('#d8d9d1'),flash=paint('#b8bcba'),eave=2.83;
  const low=i<=2?eave:top;
  surface(c.metal,f,0,w,i<=2?s.floor:.062,low,.017,lining,1.16,2.3);
  if(i<=2){
    plane(c.b,f,0,w,s.floor,.09,.028,grey);
    if(i===1){
      const m=w/2,peak=eave+.516,p=f.point;
      door(c,f,s.doorU,y,1.47,ivory,'poster');
      c.b.face(p(0,eave,.022),p(m,peak,.022),p(w,eave,.022),lining);
      for(const edge of [-.103,w+.103]){
        c.b.quad(p(m,peak,.218),p(edge,eave,.218),p(edge,eave,-2.31),p(m,peak,-2.31),flash);
        beam(c.b,p(m,peak,.215),p(edge,eave,.215),.052,.078,zinc);
      }
      c.detail(b=>{
        for(let a=.116;a<w;a+=.12){
          const h=peak-.53*Math.abs(a/m-1);
          if(h>eave)plane(b,f,a,a+.009,eave,h,.05,zinc);
        }
        notice(b,f,s.doorU+1.052,2.048,.284,.401,.06,white);
      });
    }
    return;
  }
  if(i===3||i===4||i===9){
    surface(c.boards,f,0,w,top-.89,top+.112,.102,ivory,2.21,1.55);
    block(c.b,f,0,w,top-.917,top-.877,.01,.118,zinc);
  }
  if(i===3){
    shutter(c,f,w*.66,1.019,1.041,1.47);
    bin(c,f,.412,.39,metal);
    c.detail((b,letters)=>{
      const x=w-.808;
      block(b,f,x-.663,x+.663,2.56,2.856,.052,.142,paint('#23476a'));
      lettering(letters,f,'ТРАКТОВАЯ 16',x,2.702,.164,1.194,.286);
      const a=w*.73;
      beam(b,f.point(a,4.083,.107),f.point(a,4.171,.498),.04,.038,metal);
      block(b,f,a-.147,a+.147,4.103,4.267,.403,.521,metal);
      plane(b,f,a-.119,a+.119,4.128,4.245,.531,white);
      const p=t=>f.point(a*(1-t),4.16-.163*Math.sin(t*Math.PI),.143);
      for(let j=0;j<7;j++)beam(b,p(j/7),p((j+1)/7),.022,.021,dark);
    });
  }
  if(i===4){
    const u=.572*w;
    door(c,f,u,Math.max(.108,ground(c,f,u,.11)+.073),1.17,ivory,'glass');
    awning(c,f,u,2.438,1.85,1.16,.361,dark,rust);
    // The service yard is closed off at the outside corner, clear of the
    // customer's path to the gabled entrance on edge 1.
    const gate=paint('#723733'),p=(d,a)=>f.point(.108,ground(c,f,.108,d)+a,d);
    for(const d of [.103,2.02,3.935])beam(c.b,p(d,-.064),p(d,1.726),.073,.081,dark);
    for(const d of [.103,2.02]){
      c.metal.quad(p(d,.052),p(d+1.915,.052),p(d+1.915,1.594),p(d,1.594),gate,[[0,0],[1.81,0],[1.81,1],[0,1]]);
      beam(c.b,p(d,1.601),p(d+1.915,1.601),.062,.058,gate);
    }
  }
  if(i===7||i===8)door(c,f,w*.43,ground(c,f,w*.43,.13)+.116,1.01,i===7?rust:grey);
}

function cream(c,s,f,i,y){
  const u=s.doorU,w=f.length;
  surface(c.boards,f,0,w,s.cap,s.top,.052,paint('#ddc7a8'),2.87,2.19);
  for(const x of [.13,w-.13])block(c.b,f,x-.053,x+.053,s.cap,s.top,.048,.11,ivory);
  block(c.b,f,0,w,s.top-.151,s.top-.031,.043,.142,ivory);
  if(i!==s.front)return;
  door(c,f,u,y,1.014,paint('#777771'));
  for(const [x,size] of [[1.78,.912],[3.138,.916],[8.45,.797],[10.92,.851],[13.53,.832]])
    pane(c,f,x,1.031,size,1.284,.5,blueGlass,true);
  flatCanopy(c,f,u,y+2.341,2.63,2.55,ivory,zinc);
  bin(c,f,u+1.605,2.432,paint('#31597b'));
  c.detail(b=>{
    const x=.703;
    block(b,f,x-.469,x+.469,2.392,2.63,.081,.123,paint('#2b537a'));
    // The inscription on this small blue plate is obscured in the source.
    for(let j=0;j<2;j++)plane(b,f,x-.381,x+.368,2.455+.082*j,2.477+.082*j,.139,ivory);
    const l=u+1.146;
    for(const t of [.164,.961])beam(b,f.point(l,y+t,.089),f.point(l,y+t,2.45),.044,.057,t<.5?metal:oak);
    for(let j=0;j<=6;j++){
      const a=.102+j*.383;
      post(b,f,l,y+.167,y+.961,a,.026,metal);
      if(j<6)for(const sign of [-1,1]){
        const p=k=>f.point(l,y+.574+.328*sign*Math.sin(k*Math.PI/6),a+.19+.142*Math.cos(k*Math.PI/6));
        for(let k=0;k<6;k++)beam(b,p(k),p(k+1),.019,.02,metal);
      }
    }
  });
  // Short blue sheet-metal return towards the neighbouring timber shed.
  const start=-3.67;
  const p=(x,h)=>f.point(x,ground(c,f,x,-.085)+h,-.085);
  c.metal.quad(p(start,.01),p(0,.01),p(0,1.813),p(start,1.813),cobalt,[[0,0],[2.51,0],[2.51,1],[0,1]]);
  for(const x of [start,start/2,0])beam(c.b,p(x,-.073),p(x,1.897),.071,.069,metal);
}
function zeta(c,s,f,i,y){
  const w=f.length,u=s.doorU,plinth=paint('#928d7f');
  surface(c.plaster,f,0,w,s.floor,.313,.057,plinth);
  surface(c.metal,f,0,w,.313,s.top,.059,cobalt,1.042,2.42);
  for(const x of [.048,w-.048])block(c.b,f,x-.061,x+.061,.313,s.top,.034,.117,cobalt);
  if(i===2)pane(c,f,w*.492,1.062,1.84,1.33,.5);
  if(i!==s.front)return;
  door(c,f,u,y,.906,paint('#858980'));
  pane(c,f,3.799,1.211,1.036,1.324);
  pane(c,f,5.705,2.043,.984,.488,0);
  pane(c,f,8.282,1.528,.604,.915);
  block(c.b,f,0,w,s.top-.126,s.top+.015,.064,.313,oak);
  c.detail((b,letters)=>{
    block(b,f,.063,.667,2.119,2.57,.106,.172,paint('#e2cca0'));
    lettering(letters,f,'ООО «ЗЕТА',.365,2.438,.195,.546,.16,'#271f18');
    lettering(letters,f,'УРАЛ»',.365,2.246,.195,.484,.177,'#271f18');
    const h=s.top-.267;
    for(let x=.212;x<w;x+=1.946)beam(b,f.point(x,h,.059),f.point(x,h,.271),.043,.042,metal);
    beam(b,f.point(.143,h,.248),f.point(w,h,.248),.072,.073,amber);
    const upper=s.top+1.061;
    post(b,f,.15,h,upper,.248,.073,amber);
    beam(b,f.point(.15,upper,.248),f.point(-.784,upper,.248),.073,.075,amber);
    beam(b,f.point(-.784,upper,.248),f.point(-.784,upper,-1.08),.073,.075,amber);
    post(b,f,-.784,ground(c,f,-.784,-1.08)-.105,upper,-1.08,.071,amber);
    for(const t of [-.642,-.182]){
      post(b,f,t,ground(c,f,t,.101)-.1,upper+.056,.101,.082,rust);
      beam(b,f.point(t,upper,.106),f.point(t,upper,.263),.045,.05,metal);
    }
    for(const t of [.436,1.075,1.712,2.352,upper-.034])
      beam(b,f.point(-.642,t,.101),f.point(-.182,t,.101),.042,.05,metal);
    for(let j=0;j<12;j++){
      const p=t=>f.point(.188+(w-.188)*t,h-.132*Math.abs(Math.sin(t*Math.PI*3)),.214);
      beam(b,p(j/12),p((j+1)/12),.016,.018,dark);
    }
  });
}

function fifth(c,s,f,i,y){
  const w=f.length,u=s.doorU;
  const enamel=paint('#982f35'),casing=paint('#802225');
  surface(c.boards,f,0,w,.221,s.top,.057,enamel,2.8,2.93);
  for(const x of [.1,w-.1])block(c.b,f,x-.106,x+.106,.133,s.top,.034,.145,casing);
  block(c.b,f,-.092,w+.092,s.top-.012,s.top+.159,.014,.204,casing);
  if(i!==s.front)return;
  door(c,f,u,y,1.417,white,'double');
  const spring=y+2.216;
  awning(c,f,u,spring,2.744,1.551,.419,paint('#9e5550'),rust);
  const h=1.157,base=y+.995;
  for(const side of [-1,1]){
    const x=u+side*3.319,span=2.94;
    pane(c,f,x,base,span,h,side===1?.74:.26,paint(side===1?'#57726b':'#6e6354'));
    c.detail(b=>{
      const a=x-.314*side;
      plane(b,f,a-.851,a+.845,base+.026,base+h-.046,.136,paint(side===1?'#386349':'#967050'));
      for(let j=0;j<4;j++){
        const u=a-.436+j*.291,sz=.307+.045*(j%3);
        if(side===1){
          disc(b,f,u,base+.678,.142+j*.002,sz,sz,paint('#83a185'),12);
          disc(b,f,u,base+.678,.143+j*.002,sz-.061,sz-.061,paint('#416750'),12);
        }else{
          const col=[ivory,rust,amber,grey][j];
          plane(b,f,u-.081,u+.081,base+.259,base+.368+sz,.148,col);
          plane(b,f,u-.043,u+.043,base+.331+sz,base+.446+sz,.15,col);
          plane(b,f,u-.071,u+.071,base+.376,base+.451,.153,wine);
        }
      }
      if(side===1)plane(b,f,a-.708,a+.507,base+.314,base+.388,.152,paint('#88a288'));
      plane(b,f,a-.819,a+.791,base+.063,base+.143,.149,ivory);
      for(const k of [-1,1])plane(b,f,x+k*1.493-.019,x+k*1.493+.019,base,base+h,.176,white);
    });
  }
  grille(c,f,.256,u-1.58,1.327,false);
  grille(c,f,u+1.58,w-.25,1.327,false);
  const cy=s.top-.446;
  block(c.b,f,.35,w-.35,cy-.486,cy+.468,.079,.158,ivory);
  block(c.b,f,.454,w-.454,cy-.507,cy+.341,.149,.206,wine);
  c.detail((b,letters)=>{
    const purple=['#6b2232','#832741','#922947','#a33454','#932b49','#77243c','#62172b'].map(paint);
    for(let j=0;j<7;j++)plane(b,f,.459,w-.459,cy-.502+j*.119,cy-.382+j*.119,.219,purple[j]);
    lettering(letters,f,'МАГАЗИН',u+3.783,cy-.064,.239,2.943,.468);
    lettering(letters,f,'ПРОДУКТЫ',u-3.767,cy-.064,.239,3.095,.462);
    disc(b,f,u,cy+.05,.242,1.189,.952,paint('#c1979e'));
    disc(b,f,u,cy+.05,.248,1.066,.913,wine);
    lettering(letters,f,'5',u,cy+.134,.271,.739,1.013,'#df8b9b');
    lettering(letters,f,'ПЯТЫЙ',u,cy-.204,.314,2.943,.593);
  });
}


// Свердлова. A stove-red back wall and a cream sheet-metal shopfront share
// the same hip roof. The freestanding upper sign is set back on its slope.
function provisions(c,s,f,i,y){
  const {top,doorU:u}=s,w=f.length,cap=top-.812;
  const siding=paint('#e2d7b8'),brown=paint('#563833');
  const left=i===3?0:i===1?w-4.31:0;
  const right=i===3?4.31:w;
  if(i!==s.front){
    surface(c.metal,f,0,w,.07,top,.028,paint('#94332b'),1.52,2.57);
    if(i===3)door(c,f,5.273,ground(c,f,5.273,.14)+.098,1.073,dark);
    if(i!==1&&i!==3)return;
  }
  surface(c.metal,f,left,right,.07,cap,.062,siding,1.32,2.26);
  surface(c.boards,f,left,right,cap,top+.119,.126,brown,2.45,1.93);
  block(c.b,f,left,right,cap-.076,cap+.031,.062,.223,dark);
  block(c.b,f,left,right,top+.078,top+.179,.006,.204,dark);
  if(i!==s.front)return;
  door(c,f,u,y,1.294,ivory,'glass');
  for(const x of [u-.801,u+.801])block(c.b,f,x-.086,x+.086,y,2.665,.072,.242,brown);
  awning(c,f,u,y+2.219,2.481,1.69,.506,paint('#785139'),dark);
  for(const x of [u-1.032,u+1.032])post(c.b,f,x,ground(c,f,x,1.48)-.065,y+2.34,1.48,.061,brown);
  const cy=cap+.451;
  const ridgeX=8.034,ridgeY=top+2.674,setback=-5.16;
  block(c.b,f,ridgeX-2.68,ridgeX+2.68,ridgeY-.325,ridgeY+.325,setback-.115,setback,dark);
  for(const x of [ridgeX-2.48,ridgeX-.86,ridgeX+.846,ridgeX+2.475]){
    post(c.b,f,x,top+1.109,ridgeY-.299,setback-.073,.056,metal);
    beam(c.b,f.point(x,top+1.534,setback-1.021),f.point(x,ridgeY+.212,setback-.095),.058,.051,metal);
  }
  c.detail((b,letters)=>{
    for(const x of [1.052,u,13.951]){
      const txt=x===u?'МАГАЗИН':'ПРОДУКТЫ',span=x===u?1.963:1.793;
      block(b,f,x-span/2,x+span/2,cy-.175,cy+.201,.128,.187,red);
      lettering(letters,f,txt,x,cy+.016,.208,span-.047,.497);
    }
    lettering(letters,f,'ПРОВИАНТЪ',5.819,cy-.048,.201,5.746,.958,'#341f1d');
    lettering(letters,f,'ПРОВИАНТЪ',5.852,cy,.249,5.701,.926,'#dc8274');
    for(const x of [u+.657,6.297]){
      block(b,f,x-.454,x+.454,top+.108,top+.205,-.277,.081,metal);
      airUnit(b,f,x,top+.213,-.317);
    }
    const panel=ridgeX-.779;
    plane(b,f,panel-1.813,panel+1.813,ridgeY-.272,ridgeY+.267,setback+.019,white);
    lettering(letters,f,'ТАБАКЕРКА',panel,ridgeY,setback+.036,3.381,.659,'#342b29');
    disc(b,f,ridgeX+1.96,ridgeY-.057,setback+.028,.717,.428,ivory);
    disc(b,f,ridgeX+1.96,ridgeY-.057,setback+.035,.392,.272,brown);
    block(b,f,ridgeX+1.474,ridgeX+2.677,ridgeY+.112,ridgeY+.477,setback-.129,setback+.044,dark);
    lettering(letters,f,'ПИВО',ridgeX+2.064,ridgeY+.294,setback+.069,1.138,.476,'#fed63d');
    notice(b,f,u-.794,y+1.33,.157,.487,.254,ivory,red);
    notice(b,f,u-.794,y+.72,.157,.484,.254,ivory,red);
  });
}

function mechanic(c,s,f,i,y){
  const {top,doorU:u}=s,w=f.length,band=1.244;
  surface(c.metal,f,0,w,s.floor,band,.056,paint('#a62028'),1.332,2.94);
  surface(c.metal,f,0,w,band,top,.056,paint('#e7b521'),1.332,2.94);
  block(c.b,f,0,w,top-.036,top+.121,.013,.132,paint('#b48a2c'));
  if(i!==s.front)return;
  door(c,f,u,y,1.349,paint('#322b2b'));
  for(const x of [w-1.533,u-4.292])pane(c,f,x,1.531,.626,.471,0);
  const h=y+2.421,span=3.45;
  flatCanopy(c,f,u,h,span,1.781,amber,black);
  c.detail(b=>{
    // Four bare uprights and the bent sheet remaining above the canopy.
    for(let j=0;j<4;j++)post(b,f,u-span*.457+j*span*.305,h+.062,top+.102,.18,.038,metal);
    const p=(x,a,d)=>f.point(u+x,h+.086+a,d);
    b.quad(p(-1.547,.238,.481),p(-1.521,.266,1.78),p(-.161,.049,1.623),p(-.394,.08,.452),zinc);
    b.quad(p(.59,.211,.998),p(.624,.114,1.731),p(-.161,.049,1.623),p(-.394,.08,.452),ivory);
    notice(b,f,u+3.661,1.847,1.663,.822,.104,white);
    block(b,f,u-.243,u+.243,h-.193,h-.091,.072,.204,metal);
    plane(b,f,u-.164,u+.164,h-.157,h-.101,.214,ivory);
  });
}

function groceries(c,s,f,i,y){
  const {top,doorU:u}=s,w=f.length;
  const cap=top-.667,base=paint('#a49688'),maroon=paint('#6c3430');
  surface(c.brick,f,0,w,.06,top,.073,base,2.688,3.459);
  surface(c.metal,f,0,w,cap,top+.129,.125,maroon,1.283,1.462);
  if(i!==s.front)return;
  door(c,f,u,y,1.046,paint('#392e29'));
  awning(c,f,u,y+2.247,2.445,1.643,.541,black,metal);
  shutter(c,f,5.226,.843,1.71,1.538);
  bin(c,f,u+1.091,.471,dark);
  grille(c,f,.472,u-1.173,.786,true);
  grille(c,f,u+1.309,w-.224,.786,true);
  const cy=cap+.433,cream=paint('#dfddd4');
  block(c.b,f,-.374,w+.392,cy-.491,cy+.474,.14,.322,cream);
  c.detail((b,letters)=>{
    for(const x of [u-1.321,u+1.344])airUnit(b,f,x,cap-.752,.105);
    notice(b,f,u+1.017,y+1.585,.379,.691,.171,red,ivory);
    notice(b,f,u+.223,y+1.39,.222,.193,.172,white);
    const center=w*.528;
    lettering(letters,f,'ПРОДУКТЫ',center-.041,cy-.047,.356,6.344,1.151,'#5b352f');
    lettering(letters,f,'ПРОДУКТЫ',center,cy,.395,6.33,1.136,'#ad2122');
    for(const sign of [-1,1]){
      const x=sign>0?w+.388:-.367,t=sign>0?2.776:2.169;
      const a=(v,h,d)=>f.point(x-sign*v,cy+h,d);
      b.quad(a(0,-.473,.334),a(0,.469,.334),a(t*.617,.469,.334),a(t,-.473,.334),paint('#d0b7aa'));
      // The two photo panels are represented by the outlines of bottles
      // and fruit. No third-party imagery is embedded in the model.
      if(sign>0)for(let j=0;j<6;j++){
        const l=x-.291-j*.274,h=cy+.306-.096*(j%3);
        const col=[red,ivory,rust,wine,white,amber][j];
        plane(b,f,l-.105,l+.105,cy-.413,h-.123,.353,col);
        plane(b,f,l-.047,l+.047,h-.131,h+.021,.354,col);
        plane(b,f,l-.084,l+.084,cy-.246,cy-.141,.36,j%2?red:ivory);
      }
      else for(let j=0;j<8;j++){
        const a=x+.213+(j%4)*.344,d=cy-.232+.359*Math.floor(j/4);
        disc(b,f,a,d,.349+.001*j,.396,.346,[red,amber,wine,rust][(j*3)%4],9);
        disc(b,f,a+.059,d+.15,.37,.132,.063,paint('#4d6d40'),6);
      }
    }
    for(const x of [.68,5.043,9.325]){
      beam(b,f.point(x,top+.095,.051),f.point(x,top+.521,.511),.042,.04,metal);
      block(b,f,x-.139,x+.139,top+.417,top+.531,.391,.636,metal);
    }
    block(b,f,.186,1.338,cap-.405,cap-.203,.079,.175,red);
    lettering(letters,f,'РЕВОЛЮЦИОННАЯ 68Б',.765,cap-.304,.192,1.093,.166);
  });
}

const storefronts=new Map([[131,trakt],[251,cream],[464,zeta],[605,fifth],
  [1095,provisions],[1240,mechanic],[2014,groceries]]);
export function shopLights(c,s,f,i,threshold){
  const draw=storefronts.get(s.id);
  if(!draw)return false;
  draw(c,s,f,i,threshold);
  return true;
}
export function oldVitrines(c,s){
  if(s.id!==131)return;
  const ring=[s.ring[0],...s.ring.slice(3)];
  const f=wallFrame(ring[0],ring[1],s.y);
  const frames=[f,...s.frames.slice(3)];
  surface(c.metal,f,0,f.length,2.79,s.top,0,ivory,1.16,2.3);
  surface(c.boards,f,0,f.length,s.top-.89,s.top+.112,.105,ivory,2.21,1.55);
  roof(c,{...s,ring,frames,front:1});
}

