import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, mix, xz, levels, solid, frames, shadow, trim, light, plaque, entry } from './newtown_forms.js';
import { uAt, strip, grade, place, pickets, passage, site, weeds, lumber } from './city_westwood_yard.js';

export const mayaBoundary=[[-4398.8,2839.7497],[-4374.6,2833.1],[-4363.8,2826],[-4373.7,2794.3]];
const boards=['#74604d','#655445','#7a6a57','#66594b','#76624e'].map(paint);
const oak=paint('#5c493e'),rain=paint('#43413b');
function spall(c,f,u,y,w,h,col){
  const q=(a,b)=>f.point(u+w*a,y+h*b,.018);
  const rim=[[0,.32],[.09,.11],[.3,.14],[.38,0],[.63,.09],[.89,.065],[1,.28],[.93,.49],
    [.98,.89],[.7,.97],[.62,.91],[.38,1],[.13,.87],[.01,.57]];
  for(let i=0;i<rim.length;i++)c.b.face(q(.5,.44),q(...rim[i]),q(...rim[(i+1)%rim.length]),paint(col));
}

function boarded(c,f,u,w,y,h,planks,shade=0){
  const l=u-w/2,r=l+w;
  plane(c.b,f,l-.063,r+.063,y-.047,y+h+.054,.037,shadow);
  const clr=paint(['#ac8c70','#a78769','#b09983'][shade%3]);
  if(planks) {
    for(let i=0;i<8;i++){
      const yy=y+i*h/8;
      plane(c.b,f,l,r,yy,yy+h/8-.023,.062,boards[(i+shade)%5]);
    }
  }else{
    plane(c.b,f,l,r,y,y+h,.062,clr);
    if(shade===0){
      plane(c.b,f,l,l+w*.36,y,y+h,.081,tone(clr,1.12));
      plane(c.b,f,l,l+w*.36,y,y+.41,.09,boards[3]);
    }
  }
  c.detail(b=>{
    for(const x of [l-.05,r+.05])plane(b,f,x-.043,x+.043,y,y+h,.088,tone(clr,.5));
    for(const x of [l+.078,r-.078])for(const v of [.094,h-.093])
      plane(b,f,x-.016,x+.016,y+v-.017,y+v+.017,.104,rain);
    if(!planks)for(const x of [l+.23,r-.35]){
      const ym=y+h*.54+Math.sin(8*x)*.36;
      b.face(f.point(x,ym,.086),f.point(x+.056,ym,.086),f.point(x+.014,ym-.21,.086),tone(clr,.83));
    }
  });
}

// Along the ridge, t=0 is the end at the viewer's left. The galvanized
// patch and the white flue belong to opposite halves of Gorkogo 1.
function houseRoof(c,F,i,eave,rise,red){
  const f=F[i],g=F[(i+2)%4],b=c.b,deep=red?'#9b383a':'#794c3b';
  const A=u=>f.point(u*f.length,eave,0),B=u=>g.point((1-u)*g.length,eave,0);
  const end=(u,v)=>mix(A(u),B(u),v);
  const roof=(t,v,dy=0)=>{
    const p=end(1-t,v);
    p[1]+=rise*(1-Math.abs(2*v-1))+dy;
    return p;
  };
  for(const t of [0,1]){
    const left=roof(t,0),right=roof(t,1),ridge=roof(t,.5);
    b.face(left,right,ridge,oak);
    const side=F[(i+(t?3:1))%4],m=side.length/2;
    const w=red&&t===0?1.94:.78;
    plane(b,side,m-w/2,m+w/2,eave+.071,eave+rise*.53,.031,paint('#231f1c'));
    beam(b,side.point(m,eave,.071),side.point(m,eave+rise-.03,.071),.101,.083,oak);
    c.detail(n=>{
      for(let u=.16;u<side.length-.12;u+=.194){
        const q=rise*(1-Math.abs(2*u/side.length-1));
        plane(n,side,u-.074,u+.067,eave,eave+q-.05,.017,boards[Math.floor(u*8)%5]);
      }
    });
  }
  for(const side of [0,1]){
    const e=side?1.038:-.038;
    const step=red?1:12;
    for(let j=0;j<step;j++){
      const l=j/step-(j===0?.019:0),r=(j+1)/step+(j===step-1?.019:0);
      const color=red?paint(deep):paint(['#997d61','#a28564','#987953','#997858','#947253','#8d694c',
        '#835341','#88523b','#754636','#7e4635','#764a3f','#714234'][j]);
      b.quad(roof(l,e),roof(r,e),roof(r,.5),roof(l,.5),color);
    }
    beam(b,roof(-.019,e),roof(1.019,e),.103,.144,paint(deep));
    for(const t of [-.019,1.019])beam(b,roof(t,e),roof(t,.5),.113,.127,paint(red?'#ad4c43':'#654d40'));
    c.detail(n=>{
      const strips=red?77:93;
      for(let j=1;j<strips;j++){
        const t=j/strips;
        const fill=j%4===0?tone(deep,.74):tone(deep,red?1.1:1.35);
        beam(n,roof(t,e,.011),roof(t,.5,.011),.02,.028,fill);
      }
      if(!red)for(const v of [.127,.316])beam(n,roof(0,side?1-v:v,.028),roof(1,side?1-v:v,.028),.047,.034,paint('#664637'));
    });
  }
  beam(b,roof(-.02,.5),roof(1.02,.5),.177,.121,tone(deep,1.23));
  if(red)return;
  b.quad(roof(.196,.19,.071),roof(.263,.19,.071),roof(.263,.37,.071),roof(.196,.37,.071),paint('#b1b1a9'));
  const u=uAt(f,.786),d=-3.54,y=eave+rise*.776;
  block(c.stone,f,u-.29,u+.29,y-.53,y+.98,d-.71,d,paint('#cec9bd'));
  block(b,f,u-.345,u+.345,y+.91,y+1.06,d-.758,d+.071,paint('#88847d'));
  plane(b,f,u-.209,u+.209,y+.672,y+.825,d+.021,shadow);
}

function leanTo(c,f,l,r,d,high,low,col,roof){
  const ring=strip(f,l,r,0,d);
  c.collision.insert([ring]);
  const p=f.point,b=c.b;
  const bottom=Math.min(...ring.map(pt=>c.at(...pt)))-p(0,0)[1]-.42;
  block(b,f,l,r,bottom,low,-.013,d,paint(col));
  for(const x of [l,r])b.face(p(x,low,d),p(x,low,0),p(x,high,0),paint(col));
  const e=(u,t)=>p(u,high+(low-high)*t,d*t);
  b.quad(e(l-.119,0),e(r+.119,0),e(r+.119,1.045),e(l-.119,1.045),paint(roof));
  beam(b,e(l-.119,1.045),e(r+.119,1.045),.087,.094,tone(roof,.71));
  c.detail(n=>{
    for(let x=l+.27;x<r;x+=.26)beam(n,e(x,0),e(x,1.045),.022,.036,tone(roof,.72));
  });
}

// Timber addition at the north end. The little cross gable is picked out
// by its triangular shadow on the replacement red roof in the overhead view.
function northWing(c,f,Y){
  const q=strip(f,f.length-8.72,f.length-.067,0,6.18);
  const ring=[q[1],q[2],q[3],q[0]];
  const F=solid(c,ring,Y,2.73,'#ad8052','b',.263,'#796957');
  c.collision.insert([ring]);
  const g=F[0],w=g.length,m=w/2,b=c.b,p=g.point;
  const edge=(u,v)=>p(u,2.71+1.43*(1-Math.abs((u-m)/m)),v);
  b.face(edge(0,0),edge(w,0),edge(m,0),paint('#c39869'));
  b.face(edge(0,-8.653),edge(w,-8.653),edge(m,-8.653),paint('#987451'));
  for(const u of [-.177,w+.119]){
    b.quad(edge(u,.22),edge(m,.22),edge(m,-8.91),edge(u,-8.91),paint('#a53c3c'));
    beam(b,edge(u,.22),edge(m,.22),.099,.107,paint('#dac6a8'));
  }
  beam(b,edge(m,.24),edge(m,-8.93),.154,.096,paint('#773535'));
  const doorY=Math.max(grade(c,g,.59,.32),grade(c,g,2.31,.32))+.114;
  entry(c,g,1.294,doorY,1.31,1.86,'#975b32',0,false);
  boarded(c,g,w*.693,1.32,.823,1.28,true);
  c.detail(n=>{
    for(let x=.17;x<w;x+=.153)plane(n,g,x,x+.018,2.73,edge(x,0)[1]-Y,.017,oak);
    for(let y=.37;y<2.73;y+=.164)plane(n,g,0,w,y,y+.018,.011,oak);
  });
}

function maya(c,ring){
  const {base}=levels(c.at,ring),eave=3.411;
  const F=solid(c,ring,base,eave,'#dedbcf','plaster',.352,'#8d8372');
  const f=F[1],end=F[2],back=F[3],b=c.b;
  houseRoof(c,F,1,eave,2.86,true);
  for(const [i,t] of [.078,.224,.376].entries())boarded(c,f,uAt(f,t),1.154,.939,1.69,true,i);
  for(const [i,t] of [.549,.727].entries())light(c,f,uAt(f,t),.939,1.311,1.69,2,3+i,trim);
  spall(c,f,.167,.32,2.713,2.687,'#b7a697');
  spall(c,f,13.776,1.872,1.371,1.127,'#cac2b0');
  spall(c,f,15.369,.511,1.344,.309,'#b8ae9e');
  plaque(c,f,.34,2.874,.064,'2',.363,.434,'#e7e2d4','#334956');
  northWing(c,F[0],base);
  // The boarded gable end visible from Gorkogo has a low masonry porch.
  leanTo(c,end,.071,end.length-.42,1.97,3.17,2.51,'#c7b59f','#a9a59b');
  const front=frames(strip(end,.071,end.length-.42,0,1.97),base)[0];
  for(const x of [1.267,3.452,6.126])boarded(c,front,x,.934,.671,1.493,true,2);
  spall(c,front,1.661,1.12,1.403,1.294,'#8b7964');
  spall(c,front,4.58,.96,.83,1.192,'#998670');
  const sill=Math.max(grade(c,front,7.212,.11),grade(c,front,8.566,.11))+.074;
  plane(b,front,7.299,8.37,sill,sill+1.876,.051,paint('#865332'));
  for(const x of [7.34,7.59,7.85,8.119,8.31])plane(b,front,x,x+.019,sill,sill+1.876,.075,oak);
  for(const t of [.124,.34])light(c,back,uAt(back,t),1.07,1.241,1.523,2,2,trim);
  for(const t of [.649,.83])boarded(c,back,uAt(back,t),1.22,.982,1.61,true);
  entry(c,back,uAt(back,.495),.198,1.053,1.96,'#775340',0,false);
  const [endPost,z,d,a]=mayaBoundary;
  const p=mix(a,d,.118),q=mix(a,d,.253);
  pickets(c,a,p,1.41,'pine');pickets(c,p,q,1.41,'pine',{gate:true});
  pickets(c,q,d,1.41,'pine',{wear:.213});pickets(c,d,z,1.37,'pine',{wear:.18});
  pickets(c,z,endPost,1.369,'pine',{wear:.26});
  passage(c,mix(p,q,.5),xz(f.point(-4.87,0,1.23)),1.28);
  passage(c,mix(p,q,.5),[-4367,2799.61],1.55);
  weeds(c,site(-4366.26,2813.36,72.8,18.2,1.57),112,true);
  weeds(c,site(-4372.99,2824.27,71,6.17,2.23),71,true);
  lumber(c,site(-4384.32,2829.68,-17,3.69,1.21),6);
}

function gorkogo(c,ring){
  const {base}=levels(c.at,ring),eave=3.558;
  const F=solid(c,ring,base,eave,'#dfdbce','plaster',.413,'#8b8378');
  const [east,rear,west,f]=F,b=c.b;
  houseRoof(c,F,3,eave,2.608,false);
  for(const [i,t] of [.108,.253,.414].entries())boarded(c,f,uAt(f,t),1.279,.969,1.74,false,i);
  for(const [i,t] of [.581,.738,.903].entries()){
    const u=uAt(f,t);
    light(c,f,u,.963,1.324,1.726,2,i+1,trim);
    if(i!==1)plane(b,f,u-.49,u-.086,1.15,2.536,.077,paint(i?'#a7a195':'#916c63'));
  }
  for(const [x,y,w,h] of [[16.31,.506,1.443,.487],[11.33,2.683,.806,.318],[9.18,2.011,.818,.741],
    [6.38,2.817,.713,.331],[13.21,2.876,.322,.147],[2.764,1.564,.472,.216]])
    spall(c,f,x,y,w,h,'#bfae9c');
  block(b,f,-.06,f.length+.06,3.23,3.347,-.013,.117,paint('#c8c2b5'));
  plaque(c,f,f.length-.583,2.878,.084,'1',.374,.469,'#e0ded4','#486077');
  plaque(c,f,1.408,3.049,.137,'ул. ГОРЬКОГО 1',1.349,.235,'#d5ccaf','#373734');
  block(b,f,f.length-.768,f.length-.395,2.432,2.57,.025,.071,paint('#5e332b'));
  // Recessed entrance and the rough timber annex on the vacant half.
  leanTo(c,east,2.854,east.length-.13,3.195,3.237,2.372,'#7d6752','#855547');
  const g=frames(strip(east,2.854,east.length-.13,0,3.195),base);
  entry(c,east,1.435,.117,.954,1.977,'#594a40',0,false);
  c.detail(n=>{
    for(let y=.32;y<2.352;y+=.203){
      plane(n,g[0],0,g[0].length,y,y+.027,.019,oak);
      plane(n,g[3],0,g[3].length,y,y+.027,.019,oak);
    }
  });
  // The red gabled porch is built against the west wall, short of the lane.
  const extra=strip(west,.71,west.length+1.52,0,4.453);
  const A=solid(c,extra,base,2.725,'#b65e41','brick',.306,'#806e60'),face=A[1];
  c.collision.insert([extra]);
  houseRoof(c,A,0,2.725,1.233,true);
  entry(c,face,.934,.122,1.037,1.963,'#694436',0,false);
  light(c,face,3.087,.885,.833,1.291,1,3,'#898776');
  for(const t of [.16,.358,.639,.792])light(c,rear,uAt(rear,t),1.04,1.26,1.628,2,Math.round(10*t),t<.5?'#735445':trim);
  entry(c,rear,uAt(rear,.48),.189,1.13,1.967,'#695444',0,false);
  const point=(u,d)=>xz(f.point(u,0,d));
  const fence=(u,v,h,color,opt)=>pickets(c,point(u,5.318),point(v,5.318),h,color,opt);
  const grey={top:'slash',wear:.972};
  const old=fence(5.319,17.973,1.521,'old',grey);
  fence(17.973,19.187,1.52,'old',{...grey,gate:true,wear:.3});
  fence(19.187,21.793,1.523,'old',grey);
  fence(-4.857,-3.254,1.49,'red',{top:'slash'});
  fence(-3.254,-.159,1.486,'red',{gate:true,top:'slash'});
  fence(-.159,5.319,1.493,'red',{top:'slash',wear:.225});
  pickets(c,point(21.793,5.318),point(21.793,-4.3),1.42,'old',grey);
  pickets(c,point(-4.857,5.318),point(-4.857,-4.398),1.46,'red',{top:'slash'});
  const top=grade(c,old,11.71)+1.084;
  block(b,old,11.553,11.856,top-.161,top+.164,.055,.196,paint('#39485b'));
  plane(b,old,11.571,11.837,top+.087,top+.119,.207,shadow);
  plane(b,old,11.638,11.789,top-.068,top+.038,.207,paint('#948e7d'));
  const m=point(3.36,5.685),pole=place(c,m,7.37);
  beam(b,place(c,m,-.169),pole,.172,.179,paint('#8b877d'));
  beam(b,pole,f.point(2.12,3.385,.216),.026,.026,shadow);
  block(b,f,3.116,3.598,grade(c,f,3.36,5.685)+.321,grade(c,f,3.36,5.685)+1.522,5.767,5.952,paint('#b5ad9b'));
  passage(c,point(-1.608,7.167),point(-1.608,2.531),1.283);
  passage(c,point(18.56,7.185),point(18.56,.854),1.12);
  weeds(c,strip(f,5.714,17.897,2.336,4.907),196);
  weeds(c,strip(f,7.589,16.97,5.497,6.884),83,true);
}

export function streetHomes(c,key,ring){
  if(key==='232948556')maya(c,ring);
  else gorkogo(c,ring);
}