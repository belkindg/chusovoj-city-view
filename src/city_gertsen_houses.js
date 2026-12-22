// Dimensions follow each road-facing edge. Positive depth runs to the street.
// The 2025 photographs also show the rear sheds which stood clear of the
// original footprints, and the new common roof at Gertsena 13.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, frames, solid, levels, light, entry, plaque, flat, drain, mix, surface } from './newtown_forms.js';
import { milk, iron, occupy, ground, boards, roof, endBoards, pave, bed, fence, sash, chimney, doubleDoor } from './city_oaks_parts.js';

const white='#e7e2d6';
function box(c,f,l,r,a,d,h,col,material='plaster',socle=.293,base='#827568'){
  return solid(c,occupy(c,f,l,r,a,d),f.point(0,0)[1],h,col,material,socle,base);
}
function gabled(c,w,eave,rise,timber,cover,pattern='vertical',step=.31){
  const [f,,g]=w;
  for(const side of [f,g])endBoards(c,side,eave,rise,timber,pattern);
  roof(c,f,g,eave,[[0,0],[.5,rise],[1,0]],cover,'#57493c',.298,.376,.31,step);
}
function counter(c,f,u,x,y,h){
  const p=f.point,pipe=paint('#544338');
  block(c.b,f,u-.124,u+.121,y-.18,y+.18,.034,.194,paint('#c18d23'));
  plane(c.b,f,u-.067,u+.068,y-.087,y+.067,.204,paint('#42352a'));
  for(const a of [u-.071,u+.079])beam(c.b,p(a,y+.18,.121),p(a,h,.121),.038,.037,pipe);
  beam(c.b,p(u-.086,h,.121),p(x,h,.121),.043,.039,pipe);
  beam(c.b,p(x,h,.121),p(x,h+.398,.121),.041,.042,pipe);
}
function corners(c,f,l,r,y,h){
  c.detail(b=>{
    for(const u of [l,r])for(let t=y;t<h-.11;t+=.267){
      block(b,f,u-.156,u+.156,t,Math.min(t+.238,h),.026,.087,paint('#d6cfc0'));
    }
  });
}
function lean(c,f,l,r,a,d,y0,y1,col){
  const point=(x,z)=>f.point(x,y0+(y1-y0)*(x-l)/(r-l),z);
  const A=point(l,a),B=point(r,a),C=point(r,d),D=point(l,d);
  c.b.quad(A,B,C,D,paint(col));
  beam(c.b,A,B,.117,.092,iron);
  beam(c.b,A,D,.114,.094,iron);
  c.detail(b=>{
    for(let z=a-.219;z>d;z-=.251)beam(b,point(l,z),point(r,z),.027,.034,tone(col,.78));
  });
}
function arch(c,f,u,y){
  const col=paint('#612f25'),p=(i,d)=>f.point(u+1.094*(i/7-1),y+.36*(1-((i-7)/7)**2),d);
  for(let i=0;i<14;i++){
    c.b.quad(p(i,.06),p(i+1,.06),p(i+1,1.347),p(i,1.347),paint('#733f30'));
    beam(c.b,p(i,1.35),p(i+1,1.35),.076,.067,col);
  }
  for(const i of [0,14]){
    beam(c.b,p(i,.026),p(i,1.39),.073,.094,col);
    beam(c.b,p(i,1.332),f.point(u+(i?1.094:-1.094),y-.58,.058),.045,.04,col);
  }
}
// Gravel at the garage and a low, tarpaulin-covered pile by the wide gable.
function mound(c,f,x,z,rx,rz,height,color){
  const n=13,centre=f.point(x,ground(c,f,x,z)+height,z);
  const pt=(i,t)=>{
    const a=i*2*Math.PI/n,s=t*(.93+.118*Math.cos(5*a)),u=x+rx*s*Math.cos(a),d=z+rz*s*Math.sin(a);
    return f.point(u,ground(c,f,u,d)+height*(1-t*t+.061*Math.cos(4*a))-.049,d);
  };
  for(let i=0;i<n;i++){
    c.b.face(centre,pt(i,.585),pt(i+1,.585),tone(color,1.08+.08*Math.cos(i*4)));
    c.b.quad(pt(i,.585),pt(i+1,.585),pt(i+1,1.047),pt(i,1.047),tone(color,.853+.086*Math.cos(i*17)));
  }
}
function mail(c,f,u,d,y,h,col){
  block(c.b,f,u-.169,u+.164,y+h-.527,y+h-.197,d-.078,d+.065,paint(col));
  plane(c.b,f,u-.11,u+.11,y+h-.306,y+h-.283,d+.071,iron);
}
function pickets(c,f,l,r,a,z,h,col){
  const n=Math.ceil((r-l)/.187),dark=tone(col,.72);
  const p=(x,y,q=0)=>{
    const d=a+(z-a)*(x-l)/(r-l);
    return f.point(x,ground(c,f,x,d)+y,d+q);
  };
  for(const y of [.315,h-.296])for(let j=0;j<8;j++)
    beam(c.b,p(l+(r-l)*j/8,y,-.039),p(l+(r-l)*(j+1)/8,y,-.039),.05,.073,dark);
  for(let j=0;j<n;j++){
    const x=l+(j+.5)*(r-l)/n,v=h+.018*Math.sin(43*j);
    c.b.quad(p(x-.074,.039),p(x+.074,.039),p(x+.074,v),p(x-.074,v),tone(col,.938+.11*Math.sin(17*j)));
  }
}

// Gertsena 3. The white garage with the burgundy gates stands at the fence.
// The single-window gable and the small kitchen window are well behind it.
export function numberThree(c,ring){
  const Y=levels(c.at,ring).mean;
  const f=frames(ring,Y)[3],e=3.758;
  const main=box(c,f,8.736,14.547,-6.694,-14.429,e,white);
  const [front,side,rear]=main;
  gabled(c,main,e,2.155,'#376d81','#615a50','diagonal',.217);
  corners(c,front,.17,front.length-.17,.334,e);
  sash(c,front,2.882,1.222,1.132,1.487,'#a4907f',2,true);
  for(const u of [1.475,5.59])light(c,side,u,1.214,1.171,1.45,2,2,milk);
  light(c,rear,3.449,1.323,1.32,1.412,2,2,milk);
  const m=front.length*.5;
  block(c.b,front,m-.347,m+.344,4.327,4.792,.013,.048,paint('#55493b'));
  c.b.face(front.point(m-.348,4.79,.044),front.point(m+.344,4.79,.044),front.point(m,4.993,.044),iron);
  for(const x of [m-.223,m+.033])for(let j=0;j<4;j++)
    plane(c.b,front,x,x+.19,4.376+.088*j,4.416+.088*j,.052,paint('#272d29'));
  const [annex]=box(c,f,5.326,8.752,-6.528,-14.429,2.841,'#dbded2');
  for(const z of [-6.528,-14.429])c.b.face(f.point(5.326,2.841,z),f.point(8.754,2.841,z),f.point(8.754,3.731,z),paint('#d7d9cd'));
  lean(c,f,5.072,8.779,-6.217,-14.794,2.785,3.751,'#6a5650');
  light(c,annex,1.881,1.276,.869,.976,2,3,'#d3dbd2',.026,true);
  plaque(c,annex,1.773,2.685,.081,'Герцена, 3',1.25,.251,'#2d4778');
  counter(c,annex,2.758,3.221,1.894,2.348);
  chimney(c,f,6.163,-8.392,2.924,4.306,.507,'#c5bcb1');
  for(const x of [6.04,6.293])chimney(c,f,x,-8.587,4.287,4.936,.111,'#544d45');
  const [garage,wall]=box(c,f,-.029,5.344,.027,-14.412,2.952,'#bd8b60','brick',.204);
  surface(c.plaster,garage,0,garage.length,.182,2.945,.009,'#d7d6ca');
  light(c,wall,1.616,1.395,1.273,.938,3,2,'#c7bc9f',.028);
  doubleDoor(c,garage,1.731,2.897,2.369,'#623335');
  const t=ground(c,garage,4.254)+.113;
  entry(c,garage,4.254,t,1.009,2.051,'#542c30',.013,false);
  plane(c.b,garage,3.934,4.57,t+2.199,t+2.561,.063,paint('#3b3a35'));
  block(c.b,garage,3.569,4.911,t+2.122,t+2.176,.027,.312,iron);
  lean(c,f,-.266,5.699,.383,-14.763,2.949,3.125,'#73453d');
  for(const z of [0,-14.415])c.b.face(f.point(.039,2.932,z),f.point(5.34,2.932,z),f.point(5.34,3.126,z),paint('#c6c0b1'));
  pave(c,f,.094,3.373,.033,5.453,'#a89577');
  pave(c,f,3.741,4.849,.044,5.392,'#ab9784');
  pickets(c,f,5.32,13.807,.013,-.045,1.51,'#723633');
  pickets(c,f,13.807,22.45,-.045,-.043,1.485,'#7b3935');
  bed(c,f,7.696,11.641,-4.094,-.781,59);
  mound(c,f,6.921,1.786,1.368,1.21,.729,'#a69078');
  c.detail(b=>{
    for(let i=0;i<77;i++){
      const t=(i%18)/18,a=i*2.146,x=6.92+1.32*t*Math.cos(a),d=1.786+1.128*t*Math.sin(a);
      const y=ground(c,f,x,d)+.732*(1-t*t)-.077;
      b.face(f.point(x-.052,y,d),f.point(x+.058,y,d),f.point(x+.004,y+.091,d+.034),paint(i%2?'#b8a185':'#69553e'));
    }
  });
}

// Gertsena 7. The white-brick garage farther uphill carries number 5.
// The low extension on number 7 has a sliding metal leaf and a white door.
export function numberSeven(c,ring){
  const Y=levels(c.at,ring).mean,f=frames(ring,Y)[3],e=3.514;
  const main=box(c,f,6.117,13.095,.005,-8.985,e,'#dfdbd3');
  const [front,side,rear]=main;
  gabled(c,main,e,2.56,'#5e493f','#857e6e','diagonal',.204);
  corners(c,front,.169,front.length-.169,.318,e);
  sash(c,front,3.509,1.317,1.138,1.498,'#c4bbad',2,true);
  light(c,side,2.817,1.299,1.085,1.485,2,2,milk);
  light(c,rear,4.167,1.348,1.234,1.411,2,2,milk);
  chimney(c,f,10.432,-5.214,5.064,6.088,.19,'#6e645a');
  const [annex,,back,end]=box(c,f,0,6.131,-.119,-8.99,2.564,'#7d6655','plaster',.191);
  for(const w of [annex,back,end])boards(c,w,0,w.length,.191,2.562,'#736250','vertical',.168);
  const timber=paint('#745d49');
  for(const z of [-.119,-8.99]){
    c.b.face(f.point(0,2.553,z),f.point(6.129,2.553,z),f.point(6.129,3.487,z),timber);
  }
  lean(c,f,-.384,6.15,.216,-9.265,2.509,3.509,'#756d61');
  entry(c,annex,2.067,ground(c,annex,2.067)+.178,.901,1.912,'#ccc7b7',.043,false);
  light(c,annex,2.067,2.289,.943,.356,1,0,'#7e7970',.054);
  block(c.b,annex,2.784,5.992,.041,2.834,.024,.115,paint('#c4c2b2'));
  boards(c,annex,2.804,5.958,.042,2.823,'#acae9e','vertical',.121,.112);
  plane(c.b,annex,4.378,4.432,.084,2.807,.136,iron);
  block(c.b,annex,2.631,6.031,2.809,2.895,.038,.247,paint('#cbcdc3'));
  counter(c,annex,3.24,3.871,1.593,2.197);
  pickets(c,f,-2.86,1.342,2.48,3.121,1.473,'#95846d');
  pickets(c,f,2.86,3.98,3.346,3.52,1.47,'#998b74');
  pickets(c,f,3.98,17.46,3.52,3.738,1.469,'#988973');
  pave(c,f,1.49,2.657,-.111,6.581,'#92816b');
  bed(c,f,4.77,8.477,.543,2.746,51);
}


// The white end of Gertsena 13 survives within the wider boarded facade.
export function numberThirteen(c,ring){
  const Y=levels(c.at,ring).mean-.124,f=frames(ring,Y)[3];
  const e=4.384,rise=3.94;
  const [front,left,back,right]=box(c,f,.026,17.94,0,-8.828,e,'#ab8a64','plaster',.445);
  const L=front.length,m=L*.446,j=L*.394;
  const timber=paint('#b59166');
  for(const [w,a,b]of [[front,m,.824*L],[back,L-m,.176*L]]){
    const x=w===front?L:0;
    c.b.face(w.point(L-x,e),w.point(a,e+rise),w.point(a,e),timber);
    c.b.quad(w.point(a,e),w.point(a,e+rise),w.point(b,e+1.123),w.point(b,e),timber);
    c.b.face(w.point(b,e),w.point(b,e+1.123),w.point(x,e),timber);
    c.detail(batch=>{
      for(let t=1.218;t<L;t+=1.218){
        const u=w===front?t:L-t;
        const h=e+(u<m?rise*u/m:u<.824*L?rise+(1.123-rise)*(u-m)/(.824*L-m):1.123*(L-u)/(.176*L));
        plane(batch,w,t-.012,t,.461,h,.011,paint('#7b6752'));
      }
      for(let y=1.6;y<e;y+=1.194)plane(batch,w,.015,L-.012,y,y+.014,.014,paint('#947350'));
    });
  }
  roof(c,front,back,e,[[0,0],[.446,rise],[.824,1.123],[1,0]],'#653931','#4c352d',.235,.483,.263,.273);
  c.detail(b=>{
    const edge=x=>e+(x<m?x*rise/m:x<L*.824?rise+(1.123-rise)*(x-m)/(.824*L-m):1.123*(L-x)/(.176*L));
    for(let x=.124;x<L;x+=.575)beam(b,front.point(x,edge(x)-.081,-.011),front.point(x,edge(x)-.081,.47),.088,.133,paint('#634934'));
  });
  surface(c.plaster,front,.019,j,.353,4.274,.027,'#ddd9cd');
  corners(c,front,.241,j-.183,.422,4.264);
  sash(c,front,3.824,1.521,1.524,1.513,'#9d896f',2,false,.045);
  counter(c,front,j+.602,j+4.51,1.386,2.715);
  light(c,front,m,5.559,2.016,1.409,3,2,milk,.032);
  light(c,back,back.length-m,5.54,1.943,1.338,3,2,milk);
  light(c,right,3.144,1.435,1.397,1.481,2,2,milk);
  for(const t of [.21,.644])light(c,back,t*L,1.478,1.479,1.407,2,2,milk);
  entry(c,right,right.length-1.985,ground(c,right,right.length-1.985)+.428,.985,2.081,'#603b2c');
  drain(c,front,L-.087,.113,e,paint('#5b4539'));
  pickets(c,f,-3.637,13.67,6.873,6.342,1.762,'#9a7e54');
  pickets(c,f,14.932,17.78,6.304,6.217,1.767,'#a0805a');
  mail(c,f,13.18,6.388,ground(c,f,13.18,6.388),1.778,'#c3b798');
  pave(c,f,13.739,14.868,1.141,11.843,'#a39379');
  pave(c,f,-1.889,13.739,1.139,2.326,'#96876e');
  pave(c,f,-1.944,-.675,-2.673,1.139,'#93846e');
  bed(c,f,8.287,12.549,2.669,5.295,83);
  mound(c,f,4.185,7.751,1.721,.885,.496,'#a29b81');
}

// Lunacharskogo 32. The two upper windows already existed on the 2013
// photographs. By 2025 the masonry and garage door frames were rendered.
export function greenRoof(c,ring){
  const Y=levels(c.at,ring).mean+.033,base=frames(ring,Y)[0],e=5.875,rise=2.24;
  const [front,left,back,right]=box(c,base,-9.658,7.789,-2.074,-13.561,e,'#dbdad0','plaster',.262);
  const L=front.length;
  for(const [w,a]of [[front,.559],[back,.441]]){
    c.b.face(w.point(0,e),w.point(L*a,e+rise),w.point(L,e),paint('#d7d5ca'));
    block(c.b,w,0,L,3.013,3.089,.011,.048,paint('#cdccc2'));
  }
  roof(c,front,back,e,[[0,0],[.559,rise],[1,0]],'#346d59','#365646',.452,.493,.402,.337);
  chimney(c,front,10.616,-7.964,7.118,8.452,.73,'#9b6b4f');
  light(c,front,5.388,4.021,3.31,1.56,3,2,milk);
  light(c,front,13.345,4.03,1.013,1.555,1,2,milk);
  light(c,front,3.12,1.136,1.064,1.434,2,0,milk);
  light(c,front,7.787,1.127,1.113,1.408,2,2,milk);
  const sill=ground(c,front,11.189)+.132;
  entry(c,front,11.189,sill,1.087,2.136,'#514d47',0,false);
  doubleDoor(c,front,14.9,3.278,2.486,'#374a43');
  plaque(c,front,11.279,2.785,.106,'Луначарского 32',1.122,.214,'#337848');
  drain(c,front,.142,.036,e,paint('#b6b4ab'));
  for(const [wall,x,h] of [[right,2.941,1.263],[left,3.457,1.117],[back,5.126,1.181],[back,11.696,1.136],[back,5.111,4.013],[back,11.677,4.046]])
    light(c,wall,x,h,1.538,1.427,2,2,milk);
  pave(c,base,.796,7.536,-2.078,10.579,'#a39579');
  fence(c,base,-18.45,.254,2.84,3.233,1.471,'#458063');
  for(let x=-18.33;x<.241;x+=.358){
    const d=2.84+.02132*(x+18.45),y=ground(c,base,x,d);
    plane(c.b,base,x-.062,x+.061,y+.052,y+1.453,d+.014,paint('#e0ddcc'));
  }
  fence(c,base,.254,.288,3.233,-2.061,1.425,'#608570');
  fence(c,base,7.997,9.432,3.404,3.434,1.592,'#477157');
  fence(c,base,7.982,8.02,-2.02,3.41,1.757,'#b2b9af','sheet');
  bed(c,base,-5.367,-1.011,-.772,1.869,58);
}

// Lunacharskogo 34. The sign on the wicket, missing from the original map,
// resolves this corner lot. The long slope covers the low peach-coloured wing.
export function newCottage(c,ring){
  const Y=levels(c.at,ring).mean,f=frames(ring,Y)[0],e=6.108;
  const l=6.664,r=13.207,cap=3.359;
  const [front,,back]=box(c,f,0,l,0,-12.99,e,'#b4ab98','brick',.291);
  const [small,end,smallBack]=box(c,f,l,r,-1.523,-12.99,cap,'#d5ad88');
  const ridge=4.456,peak=8.184;
  const height=x=>peak-(x<ridge?(ridge-x)*(peak-e)/ridge:(x-ridge)*(peak-cap)/(r-ridge));
  const amber=paint('#b48860');
  for(const [z,q]of [[0,-1.523],[-12.99,-12.99]]){
    const p=x=>f.point(x,height(x),z);
    c.b.face(p(0),p(ridge),f.point(ridge,e,z),amber);
    c.b.quad(p(ridge),p(l),f.point(l,e,z),f.point(ridge,e,z),amber);
    c.b.face(f.point(l,cap,q),f.point(r,cap,q),f.point(l,height(l),q),amber);
    c.detail(b=>{
      for(let x=.077;x<r;x+=.138){
        const y=x<l?e:cap,d=x<l?z:q;
        if(height(x)>y)plane(b,f,x-.014,x,y,height(x),d+(z<0?-.013:.013),paint('#735339'));
      }
    });
  }
  block(c.b,f,l-.044,l,cap,height(l),-12.991,.003,paint('#b6a893'));
  const top=x=>[f.point(x,height(x),.489),f.point(x,height(x),-13.345)];
  for(const x of [-.416,r+.407]){
    const [A,B]=top(x),[C,D]=top(ridge);
    c.b.quad(A,B,D,C,paint('#983847'));
    beam(c.b,A,C,.141,.167,paint('#673b31'));beam(c.b,B,D,.154,.172,iron);
    beam(c.b,A,B,.147,.144,paint('#6f3d30'));
    c.detail(b=>{
      for(let t=.052;t<1;t+=.019)beam(b,mix(A,B,t),mix(C,D,t),.052,.05,paint('#732939'));
    });
  }
  beam(c.b,...top(ridge),.179,.134,paint('#833139'));
  // Regular grey concrete blocks and pale lintels remain exposed on the street.
  c.detail(b=>{
    const grout=paint('#796f61');
    for(let n=0;n<19;n++){
      const y=.278+n*.306;
      plane(b,front,0,l,y,y+.02,.011,grout);
      for(let x=.362*(1+n%2);x<l;x+=.724)plane(b,front,x-.021,x,y,y+.31,.01,grout);
    }
  });
  for(const [x,w,panes]of [[2.237,1.965,3],[5.309,1.214,2]]){
    light(c,front,x,4.142,w,1.277,panes,2,milk,.025);
    block(c.b,front,x-w*.5-.249,x+w*.5+.248,5.464,5.608,.016,.082,paint('#d7b68d'));
  }
  doubleDoor(c,front,2.184,2.918,2.503,'#45332c');
  boards(c,front,.738,3.604,.146,2.492,'#47342e','horizontal',.223,.074);
  entry(c,front,5.235,ground(c,front,5.235)+.278,1.069,2.187,'#443b35',0,false);
  arch(c,front,5.235,2.684);
  for(const x of [1.923,4.407])light(c,small,x,1.176,.994,1.385,1,1,milk);
  for(const w of [end,smallBack,back])for(const t of [.261,.686])light(c,w,t*w.length,1.22,1.177,1.346,2,2,milk);
  light(c,back,3.312,4.113,1.942,1.366,3,2,milk);
  const [shed]=box(c,f,-4.491,0,-.482,-8.661,2.598,'#b9b7a9');
  lean(c,f,-4.726,.022,-.167,-8.976,2.652,2.934,'#685952');
  c.b.face(f.point(-4.476,2.571,-.48),f.point(0,2.571,-.48),f.point(0,2.944,-.48),paint('#c9c6b5'));
  boards(c,shed,.028,4.472,.214,2.594,'#aca99d','vertical',.135);
  const wine='#743336';
  fence(c,f,-5.27,.316,3.892,4.165,1.937,wine,'sheet');
  fence(c,f,.316,4.591,4.165,4.374,1.911,'#79373a','sheet');
  fence(c,f,5.932,12.03,4.44,4.74,1.935,wine,'sheet');
  fence(c,f,12.03,20.91,4.74,2.11,1.948,wine,'sheet');
  fence(c,f,20.91,23.27,2.11,-3.83,1.949,wine,'sheet');
  const gy=ground(c,f,7.075,4.508);
  plaque(c,f,7.075,gy+1.823,4.676,'ул. Луначарского 34',1.814,.32,'#293652');
  const header=Math.max(gy,ground(c,f,4.551,4.334))+2.093;
  for(const x of [4.542,5.956]){
    const d=4.127+x*.049;
    block(c.b,f,x-.047,x+.047,ground(c,f,x,d)-.068,header,d-.053,d+.054,paint('#795341'));
  }
  beam(c.b,f.point(4.475,header,4.349),f.point(6.02,header,4.425),.09,.079,paint('#bdac96'));
  fence(c,f,5.952,6.161,4.427,3.219,1.881,wine,'sheet');
  block(c.b,f,5.953,6.036,gy+.976,gy+1.035,3.344,3.516,iron);
  pave(c,f,4.658,5.848,0,10.611,'#a4927b');
  pave(c,f,.554,3.928,0,4.294,'#9a8a78');
}


// The 2013 blue gable at number 30 is absent in both 2025 approach views.
// The points for the yellow shed and the low timber gable come from the
// intersections of the two camera bearings. The foreground is left open.
export function formerHouse(c,ring){
  const f=frames(ring,levels(c.at,ring).mean)[0];
  const brown='#51342d';
  fence(c,f,-7.79,-7.17,-27.84,11,1.83,brown,'sheet');
  for(const [a,b,h] of [[-7.17,-1.786,1.723],[-1.786,2.873,1.898],[2.873,6.852,2.029],[6.852,10.02,2.124]]){
    fence(c,f,a,b,11-(a+7.17)*.01396,11-(b+7.17)*.01396,h,brown,'sheet');
  }
  fence(c,f,10.02,10.43,10.76,7.16,1.928,brown,'sheet');
  fence(c,f,10.43,14.41,7.16,7.16,1.891,brown,'sheet');
  fence(c,f,15.869,21.65,7.16,7.16,1.821,brown,'sheet');
  const shed=occupy(c,f,13.108,18.799,-2.591,-5.237),sy=levels(c.at,shed).hi-.09;
  const metal=solid(c,shed,sy,2.611,'#cda437','plaster',.221,'#786046');
  for(const w of metal)boards(c,w,0,w.length,.219,2.601,'#c39d24','vertical',.123);
  flat(c,shed,sy,2.611,'#ddd1ae','#ddd6ba',.077);
  entry(c,metal[0],2.094,.33,.978,1.952,'#997c29',.045,false);
  const house=box(c,f,12.24,18.956,-16.654,-23.527,2.441,'#8c6b49');
  gabled(c,house,2.441,1.903,'#b28146','#554841','vertical',.22);
  for(const w of house)boards(c,w,0,w.length,.279,2.421,'#916c46','horizontal',.221);
  entry(c,house[0],4.368,.286,1.262,1.944,'#6f5234',0,false);
  // Uneven tufts at the roadside, without a new foundation on the old outline.
  c.detail(b=>{
    for(let i=0;i<498;i++){
      const u=-6.892+((i*641)%601)/601*20.862,d=-9.155+((i*137)%653)/653*22.296;
      const y=ground(c,f,u,d),h=.138+.379*((i*31)%89)/89;
      const col=paint(['#968f54','#767949','#a49864','#647038'][i%4]);
      for(let j=0;j<4;j++){
        const a=(i*2.082+j*1.581),x=u+.072*Math.cos(a),z=d+.092*Math.sin(a);
        b.face(f.point(x-.038,y-.049,z-.064),f.point(x+.051,y-.045,z+.049),
          f.point(x+.123*Math.cos(a),y+h*(.79+.211*Math.cos(j)),z+.151*Math.sin(a)),col);
      }
    }
  });
}

