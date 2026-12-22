// Bolotnaya 5 and Engelsa 15. Fascia boards, cut-out trim and the arch
// openings are separate parts, visible in the same views as the source photos.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, solid, frames, levels, light, entry, plaque, xz, mix } from './newtown_forms.js';
import { milk, shade, iron, occupy, frame, ground, pave, boards, logEnds, endBoards, roof, chimney, topTrim, sash, strip, spiral, fence, bed } from './city_oaks_parts.js';

const silver=paint('#dbdcd2'),sage=paint('#9ab9a0'),grey=paint('#8b9690');
function lacedWindow(c,f,u,y){
  const b=c.b,L=u-.535,R=u+.535,T=y+1.668;
  block(b,f,L-.136,R+.136,y-.118,T+.188,.044,.094,grey);
  light(c,f,u,y,1.079,1.668,2,0,silver,.08,true);
  block(b,f,L-.156,R+.156,T+.08,T+.147,.062,.209,silver);
  for(const x of [L-.064,R+.064])block(b,f,x-.047,x+.045,T-.511,T+.156,.103,.186,silver);
  c.detail(n=>{
    // Pierced head, three raised centres and the white grille over the glass.
    for(let k=-5;k<=5;k++){
      const x=u+k*.115,t=T+.163+.114*(1-Math.abs(k)/5);
      const w=.055,h=k%2 ? .073 : .094;
      for(const dir of [-1,1])for(const j of [-1,1])
        strip(n,f,x,t+dir*h,x+j*w,t,.192,.029,silver);
      if(!(k%2))n.face(f.point(x-.029,t+h-.011,.199),f.point(x+.029,t+h-.011,.199),f.point(x,t+h+.066,.199),silver);
      if(Math.abs(k)<5)strip(n,f,x,T+.134,x,t-h,.186,.026,silver);
    }
    for(const x of [u-.238,u+.238]){
      for(const a of [-1,1]){
        strip(n,f,x-.161*a,y+.094,x+.161*a,y+1.073,.187,.018,grey);
        strip(n,f,x-.13*a,y+1.232,x+.13*a,y+1.526,.185,.019,grey);
        spiral(n,f,x+.083*a,y+.523,.19,.083*a,.14,grey);
      }
    }
    for(const x of [L-.056,R+.056])for(let i=0;i<4;i++)
      n.quad(f.point(x-.042,T-.109*i,.196),f.point(x,T+.052-.109*i,.196),f.point(x+.042,T-.109*i,.196),f.point(x,T-.052-.109*i,.196),grey);
    for(let i=0;i<6;i++){
      const x=u-.489+i*.195;
      n.face(f.point(x-.096,y-.081,.172),f.point(x+.096,y-.081,.172),f.point(x,y-.169,.172),silver);
    }
  });
}
function logWing(c,f,Y){
  const [front,,,door]=solid(c,occupy(c,f,-4.491,.043,-.801,-7.936),Y,3.358,'#594238','plaster',.421,'#716354');
  boards(c,front,2.106,front.length,.444,3.303,'#654e44','logs',.228);
  lacedWindow(c,front,3.371,1.129);
  plane(c.b,front,0,2.139,.282,3.37,.021,sage);
  plane(c.b,door,0,door.length,.396,3.344,.021,sage);
  boards(c,front,0,2.139,.317,3.311,sage,'vertical',.154,.028);
  boards(c,door,0,door.length,.396,3.344,sage,'vertical',.154,.029);
  light(c,front,1.082,1.914,1.686,.842,2,2,milk,.075);
  c.detail(b=>{
    for(const u of [.673,1.488])for(const s of [-1,1])for(const t of [-1,1])
      strip(b,front,u,2.312+.312*s,u+.331*t,2.312,.188,.046,milk);
  });
  entry(c,door,5.86,.426,1.079,2.207,'#76917e',.027,false);
  const p=(x,d)=>f.point(x,3.939+.127*x,d);
  c.b.quad(p(-4.841,-.44),p(.014,-.44),p(.014,-8.267),p(-4.841,-8.267),paint('#666258'));
  beam(c.b,p(-4.841,-.447),p(.014,-.447),.123,.153,iron);
  for(const d of [-.809,-7.934])c.b.face(p(0,d),p(-4.512,d),f.point(0,3.358,d),paint('#513d31'));
}
function bench(c,f){
  const x=2.278,d=1.271,y=ground(c,f,x,d);
  for(const u of [x-.753,x+.753]){
    block(c.b,f,u-.058,u+.057,y-.098,y+.469,d-.152,d+.161,grey);
    beam(c.b,f.point(u,y+.139,d-.146),f.point(u,y+.963,d-.303),.071,.065,grey);
  }
  block(c.b,f,x-.985,x+.984,y+.422,y+.513,d-.211,d+.231,paint('#7c6858'));
  block(c.b,f,x-.984,x+.979,y+.746,y+.919,d-.312,d-.256,paint('#85766b'));
  block(c.b,f,x-1.129,x+1.131,y+.679,y+.783,d+.329,d+.786,paint('#655347'));
  for(const u of [x-.817,x+.817])block(c.b,f,u-.071,u+.072,y-.089,y+.683,d+.436,d+.651,paint('#6a5546'));
}
function woodpile(c,f){
  const l=-9.015,r=-5.947,a=5.631,d=10.767,y=ground(c,f,r,d);
  occupy(c,f,l,r,d,a);
  block(c.b,f,l,r,y-.396,y+1.802,a,d-.062,paint('#654d37'));
  for(const u of [l,r])block(c.b,f,u-.074,u+.074,y-.241,y+2.194,a,d+.018,paint('#6e5848'));
  const p=(x,z)=>f.point(x,y+2.186+.068*(x-r),z);
  c.b.quad(p(l-.246,d+.191),p(r+.26,d+.191),p(r+.26,a-.143),p(l-.246,a-.143),paint('#8b7261'));
  c.detail(b=>{
    for(let i=0;i<11;i++)for(let j=0;j<17;j++){
      const u=l+.109+j*.172+.059*(i%2),v=y+.094+i*.153+.024*Math.sin(j*47+i);
      const t=q=>f.point(u+.085*Math.cos(q*Math.PI/3),v+.079*Math.sin(q*Math.PI/3),d-.043+.014*Math.sin(i));
      const col=tone('#b09772',.842+.281*Math.cos(11*i+7*j));
      b.quad(t(1),t(2),t(4),t(5),col);
      b.face(t(0),t(1),t(5),col);b.face(t(2),t(3),t(4),col);
    }
  });
}
export function carvedHouse(c,ring){
  const Y=levels(c.at,ring).mean-.121,eave=4.497,rise=3.806,timber='#54433e';
  const [left,g,right,f]=solid(c,ring,Y,eave,timber,'plaster',.337,'#857765');
  for(const w of [left,g,right,f]){
    boards(c,w,0,w.length,.341,eave-.154,timber,'logs',.243);
    block(c.b,w,-.097,w.length+.08,eave-.257,eave-.048,.012,.096,paint('#453125'));
    for(const x of [.162,w.length-.162]){
      logEnds(c,w,x,.339,eave-.196,.077,.243,'#bbb7af',.134);
      block(c.b,w,x-.124,x+.124,.063,eave-.181,.021,.119,paint('#817368'));
    }
  }
  for(const w of [f,g])endBoards(c,w,eave,rise,'#77553f');
  roof(c,f,g,eave,[[0,0],[.5,rise],[1,0]],'#3c769b','#433933',.335,.507,.34,.294);
  chimney(c,f,2.326,-4.637,5.81,8.247,.448,'#8f5f44');
  topTrim(c,f,eave+.403,.372,.827,'#206c94');
  for(const t of [.219,.49,.764])lacedWindow(c,f,t*f.length,1.921);
  const m=f.length*.5;
  block(c.b,f,m-.291,m+.289,6.626,7.361,.011,.057,paint('#49382e'));
  plane(c.b,f,m-.211,m+.211,6.694,7.29,.065,paint('#75553c'));
  boards(c,f,m-.211,m+.211,6.694,7.288,'#70513d','horizontal',.109,.065);
  for(const t of [.315,.674])light(c,g,g.length*t,1.625,1.062,1.445,2,2,milk,.06,true);
  logWing(c,f,Y);bench(c,f);woodpile(c,f);
  // Low, partly missing rails at the side of the old orchard.
  const rails=wallFrame(xz(f.point(10.826,0,8.941)),xz(f.point(9.731,0,-4.972)),Y);
  for(const x of [0,2.53,5.14,8.06,10.13,rails.length]){
    const y=ground(c,rails,x);
    beam(c.b,rails.point(x,y-.132),rails.point(x+.092,y+1.051),.097,.105,paint('#715c46'));
  }
  for(const [a,b] of [[.031,5.154],[8.082,rails.length]]){
    for(const h of [.235,.823])beam(c.b,rails.point(a,ground(c,rails,a)+h),rails.point(b,ground(c,rails,b)+h-.152),.117,.09,paint('#75644c'));
  }
  fence(c,f,-4.241,11.621,10.784,11.5037,1.192,'#867864');
  fence(c,f,-12.436,-9.071,10.4044,10.767,1.237,'#8c8071');
  const gate=wallFrame(xz(f.point(-4.252,0,10.748)),xz(f.point(-4.539,0,9.211)),Y);
  const y=ground(c,gate,0);
  for(const h of [.176,1.133])block(c.b,gate,0,gate.length,y+h,y+h+.048,-.026,.026,paint('#285e89'));
  c.detail(b=>{
    for(let i=0;i<6;i++){
      const x=.088+i*.274;
      strip(b,gate,x,y+.18,x,y+1.148,0,.017,'#285e89');
      spiral(b,gate,x,y+.72,.012,.127,.193,'#285e89');
    }
  });
  pave(c,f,-5.681,-4.652,-2.831,12.213,'#93825f');
}
function hip(c,f,g,eave){
  const b=c.b,slate=paint('#a89d89'),cap=paint('#7e4d35');
  const a=f.point(-.411,eave-.12,.393),z=f.point(f.length+.437,eave-.12,.393);
  const q=g.point(g.length+.414,eave-.12,.33),r=g.point(-.401,eave-.12,.33);
  const peak=f.point(f.length/2,eave+2.83,-3.84),end=g.point(g.length/2,eave+2.83,.33);
  b.face(a,z,peak,slate);b.quad(a,q,end,peak,slate);b.quad(z,r,end,peak,slate);
  for(const p of [a,z])beam(b,p,peak,.164,.129,cap);
  beam(b,peak,end,.189,.131,cap);
  c.detail(n=>{
    const dark=paint('#827867');
    for(const [u,v] of [[a,q],[z,r]]){
      for(let i=1;i<53;i++){
        const t=i/53;
        beam(n,mix(u,v,t),mix(peak,end,Math.max(0,(t-.312)/.688)),.026,.027,dark);
      }
    }
    for(let i=1;i<=39;i++)beam(n,mix(a,z,i/40),peak,.023,.024,dark);
  });
  chimney(c,f,2.932,-4.246,eave+1.137,eave+3.523,.194,'#605146');
}
function arches(c,w){
  const trim=paint('#587452'),ochre=paint('#b68235');
  const shade=frame(w,.417,5.673,1.934),base=2.016,top=2.951;
  const p=shade.point;
  // Two true curved openings leave the steps and passage clear underneath.
  for(const x of [1.332,3.145,5.131]){
    block(c.b,shade,x-.09,x+.091,-.197,top,-.093,.09,x===1.332?ochre:trim);
    occupy(c,shade,x-.092,x+.092,-.092,.092);
  }
  for(const [a,b] of [[1.386,3.096],[3.195,5.077]]){
    const arc=t=>p(a+(b-a)*(.5-.5*Math.cos(t*Math.PI)),base+.699*Math.sin(t*Math.PI),.091);
    for(let i=0;i<18;i++){
      const t=i/18,s=(i+1)/18,x=a+(b-a)*(.5-.5*Math.cos(t*Math.PI)),z=a+(b-a)*(.5-.5*Math.cos(s*Math.PI));
      c.b.quad(arc(t),arc(s),p(z,top,.091),p(x,top,.091),trim);
    }
    c.b.face(p(a-.028,base,.096),p(a+.103,base,.096),p(a-.039,base-.324,.096),trim);
  }
  for(let i=0;i<5;i++){
    const x=.067+i*.234;
    strip(c.b,shade,x,1.913,x+.25,2.783,.039,.048,sage);
    strip(c.b,shade,x,2.783,x+.25,1.913,.045,.048,sage);
  }
  block(c.b,shade,.012,1.286,-.118,1.915,-.035,.041,trim);
  block(c.b,shade,.006,1.344,2.757,top,-.051,.056,trim);
  const A=w.point(.217,3.598,-.073),B=w.point(5.868,3.598,-.073);
  const C=w.point(5.868,2.986,2.153),D=w.point(.217,2.986,2.153);
  c.b.quad(A,B,C,D,paint('#855b42'));
  beam(c.b,C,D,.139,.11,trim);
  for(const x of [.418,5.623])c.b.face(w.point(x,2.963,1.964),w.point(x,2.963,.013),w.point(x,3.614,.013),trim);
  entry(c,w,4.564,.447,1.043,2.103,'#80513c',0,false);
  pave(c,w,3.667,5.483,0,3.194,'#a69980');
  pave(c,w,4.157,w.length+2.618,2.136,3.333,'#a5977e');
}
function rearTimber(c,f,Y){
  const [front,side,rear,face]=solid(c,occupy(c,f,-2.324,7.827,-12.814,-18.714),Y,2.893,'#726052','plaster',.362,'#796851');
  for(const w of [front,rear,face]){
    boards(c,w,0,w.length,.386,2.785,'#766151','logs',.239);
    for(const x of [.097,w.length-.114])logEnds(c,w,x,.36,2.733,.041,.237,'#c2b9a8');
  }
  for(const w of [front,rear])endBoards(c,w,2.891,2.539,'#675647','horizontal');
  roof(c,front,rear,2.891,[[0,0],[.5,2.539],[1,0]],'#776052','#564839',.343,.408,.29,.238);
  plane(c.b,face,2.321,face.length,.281,2.813,.091,paint('#768462'));
  sash(c,face,4.674,1.417,.961,.944,'#739593',2,true,.097);
  block(c.b,face,2.292,3.327,.327,2.428,.102,.177,paint('#77503d'));
}
export function archPorch(c,ring){
  const Y=levels(c.at,ring).mean,eave=4.043,pink='#a45f55',green=paint('#327348');
  const [north,g,w,f]=solid(c,ring,Y,eave,pink,'plaster',.428,'#805549');
  for(const wall of [north,g,w,f]){
    boards(c,wall,0,wall.length,.437,eave-.471,pink,'vertical',.132);
    block(c.b,wall,-.06,wall.length+.06,eave-.626,eave-.102,.017,.221,green);
    block(c.b,wall,-.108,wall.length+.108,eave-.204,eave-.06,.01,.347,tone(green,.841));
    block(c.b,wall,0,wall.length,1.032,1.081,.013,.068,paint('#733f35'));
  }
  for(const t of [.236,.495,.746])sash(c,f,f.length*t,1.394,1.027,1.626,'#63929c',2,true);
  for(const t of [.491,.831])sash(c,w,w.length*t,1.419,1.018,1.601,'#71a5ac',2,true);
  for(const t of [.211,.65])sash(c,north,north.length*t,1.278,1.024,1.548,'#669195',2,true);
  plaque(c,w,w.length-.498,3.236,.087,'Энгельса 15',.873,.21,'#568497');
  endBoards(c,g,eave,2.83,'#866246','vertical');
  hip(c,f,g,eave);arches(c,w);rearTimber(c,f,Y);
  fence(c,f,.012,f.length+.179,2.051,2.269,1.364,'#847866');
  fence(c,f,f.length+.182,f.length+.226,2.269,.026,1.341,'#887b68');
  fence(c,f,-3.84,-3.397,.064,2.013,1.416,'#847565');
  fence(c,f,-3.84,-3.733,.064,-10.131,1.182,'#7b7166');
  fence(c,f,-3.733,-3.64,-10.131,-12.397,1.231,'#7a7769');
  fence(c,f,-3.64,-2.318,-12.397,-12.827,1.328,'#7d7768');
  bed(c,f,-4.977,-3.918,-4.82,-1.084,41);
  for(const x of [-3.374,-1.441]){
    block(c.b,f,x-.082,x+.084,-.523,1.787,1.866,2.113,iron);
    occupy(c,f,x-.09,x+.09,1.851,2.113);
  }
  block(c.b,f,-3.527,-1.276,1.73,1.85,1.674,2.356,paint('#76624f'));
  block(c.b,f,-1.389,-.016,-.257,1.568,1.914,2.056,paint('#865541'));
  bed(c,f,6.678,9.751,.067,1.693,33);
}
