import {wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,levels,frames,plaque} from './newtown_forms.js';
import {point,rel,rect,mat,slab,occupy,fence,stock,bush,crown,patch,parked} from './city_sideyards_site.js';

function spoil(c,f,u,d,r,h,color){
  const [x,z]=point(f,u,d),y=c.at(x,z);
  const p=(i,t=1)=>{
    const a=i*Math.PI/6,dx=r*t*Math.cos(a),dz=r*t*Math.sin(a)*.81;
    return [x+dx,t===1?c.at(x+dx,z+dz)-.065:y+h*(.79+.055*Math.cos(a*5)),z+dz];
  };
  for(let i=0;i<12;i++){
    c.b.quad(p(i),p(i+1),p(i+1,.37),p(i,.37),tone(color,.84+.081*(i%4)));
    c.b.face(p(i,.37),p(i+1,.37),[x+.097,y+h,z-.14],tone(color,1.16));
  }
  occupy(c,rect(f,u-r*.61,u+r*.61,d-r*.49,d+r*.49));
}

// Доменная, 22. In 2013 there was a small green house. The 2025
// panoramas on both streets show a continuous view across the cleared plot.
export function domennaya(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[1],p=(u,d)=>point(f,u,d);
  const gate='#373831',rail=(a,b)=>fence(c,a,b,1.64,gate,'tube');
  const left=p(15.46,.73),post=p(12.46,.96),end=p(8.05,1.3);
  rail(left,p(13.74,.86));
  rail(post,end);
  const g=wallFrame(post,end,0);
  beam(c.b,g.point(0,rel(c,g,0)+.91),g.point(g.length,rel(c,g,g.length)+.91),.049,.049,paint(gate));
  const corner=p(-3.58,2.26),bend=p(-8.19,-1.58);
  rail(end,corner);rail(corner,bend);rail(bend,p(-8.91,-22.3));
  rail(left,p(15.26,-19.15));
  mat(c,[p(8.02,1.92),p(12.6,1.64),p(12.46,.82),p(7.99,1.17)],'#afa99d',.099);
  mat(c,[p(6.29,6.98),p(14.1,6.39),p(14.29,-1.1),p(7.2,-.48)],'#b69a70',.057,.77);
  mat(c,[p(7.9,-.39),p(13.22,-1.03),p(12.14,-8.37),p(6.89,-8.07)],'#937855',.074,.65);
  mat(c,[p(-5.26,.037),p(5.32,-.34),p(9.31,-6.15),p(-7.06,-8.13)],'#84813f',.051,1.08);
  mat(c,[p(-5.93,-8.57),p(4.13,-4.23),p(8.99,-11.14),p(-2.79,-11.03)],'#858343',.053,1.25);
  spoil(c,f,.37,-13.7,2.46,1.38,'#bc8952');
  spoil(c,f,-3.84,-14.3,2.24,1.56,'#988367');
  stock(c,f,9.9,14.26,-12.5,1.53,7,'#886a4d');
  for(const [u,d,r,h]of [[-3.67,3.18,1.1,1.67],[-8.06,-7.3,.76,1.27],[14,-8.6,1.25,1.58],[11,-17,1.95,2.65]])
    bush(c,p(u,d),r,h,'#617631');
  patch(c,f,-7.94,6.82,-9.95,.66,163,.671,'#758238');
  patch(c,f,-4.32,6.21,1.47,4.09,101,.823,'#887839','#cfc596');
  patch(c,f,-9.42,-7.97,-18.3,-1.3,58,.93,'#707534');
  patch(c,f,2.41,9.64,-16.84,-10.65,48,.46,'#7a8138');
}

// Уральская, 19. Recessed bare earth behind the braced double gate.
// Retain the rising bank and the tracks of the old garden behind the cut.
export function uralskaya(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[3],p=(u,d)=>point(f,u,d);
  const q=u=>p(u,4.838-.01245*u),wire='#444441';
  fence(c,q(-5),q(1.23),1.83,'#59473c','sheet');
  fence(c,q(1.23),q(8.18),1.77,wire,'wire');
  fence(c,q(9.47),q(10.68),1.77,'#777265','wood');
  fence(c,q(10.68),q(12.24),1.77,wire,'wire');
  fence(c,q(12.24),q(16.65),1.77,wire,'gate');
  fence(c,q(16.65),[1291.7,1660.4],1.77,wire,'wire');
  fence(c,[1291.7,1660.4],[1294.8,1659.1],1.77,wire,'wire');
  const wicket=wallFrame(q(9.47),q(10.68),c.at(...q(10.12)));
  for(const u of [.022,wicket.length-.022])slab(c,wicket,u-.042,u+.042,-.079,2.22,-.057,.055,wire);
  slab(c,wicket,0,wicket.length,2.056,2.16,-.046,.048,wire);
  plaque(c,wicket,wicket.length/2,2.069,.059,'Уральская, 19',.95,.226,'#33435f');
  mat(c,[p(1.19,3.74),p(18.9,1.21),p(18.64,-11.05),p(-1.23,-11.64)],'#846b50',.083,1.49);
  mat(c,[p(3.73,3.12),p(14.89,1.56),p(16.87,-5.73),p(2.61,-8.87)],'#917659',.099,1.36);
  mat(c,[p(7.7,8.26),p(9.28,8.26),p(9.6,1.7),p(8.27,1.63)],'#a38760',.114);
  for(const [l,r,d]of [[-3.1,2.17,-10.9],[2.17,7.62,-11.34],[7.62,14.52,-11.67],[14.52,18,-11.34]]){
    const edge=(u,h)=>f.point(u,rel(c,f,u,d)+h,d);
    const back=u=>f.point(u,rel(c,f,u,d-2.94)+.01,d-2.94);
    c.b.quad(edge(l,-.28),edge(r,-.28),edge(r,.56),edge(l,.56),paint('#68513b'));
    c.b.quad(edge(l,.56),edge(r,.56),back(r),back(l),paint('#667633'));
    occupy(c,rect(f,l,r,d-.29,d+.041));
  }
  stock(c,f,10.37,15.74,-15.29,1.49,5,'#816447');
  stock(c,f,-4.61,-.32,6.04,1.77,7,'#ad865f');
  parked(c,p(14.08,7.82),47,'#e7e8e4','niva',.012);
  for(const [u,d,r,h]of [[-2.6,3,2.73,3.92],[.56,2,1.81,3.2],[6,-17,2.75,4.62],
    [19.76,3.48,1.37,2.56],[20.42,5.18,1.22,1.55],[1.8,-14.78,1.94,2.47]])
    bush(c,p(u,d),r,h,'#556a2b');
  patch(c,f,-4.37,1.74,-10.53,2.35,69,.66,'#75823a');
  patch(c,f,1.27,7.94,2.94,6.51,74,.61,'#747e3f');
  patch(c,f,13.59,18.79,.76,4.49,58,.53,'#617735');
  patch(c,f,1.99,18.25,-14.57,-11.04,55,.79,'#6e792c');
}

// Кольцова, 9. The double track crosses the south end of the former house.
// Collision follows the surviving timber, not the former outside dimensions.
export function koltsova(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[3],p=(u,d)=>point(f,u,d);
  const track=[[2285.19,1423.82],[2292.7,1422.75],[2298.15,1421.85],[2304.28,1419.72],[2315.64,1414.17]];
  for(let i=1;i<track.length;i++){
    const road=wallFrame(track[i-1],track[i],0);
    const r=road.length+.1;
    mat(c,rect(road,-.12,r,-1.96,1.96),'#aa926c',.071);
    for(const d of [-.88,.88])mat(c,rect(road,-.18,r,d-.29,d+.29),'#c4ab81',.099);
  }
  const log=(a,b,w,n=0)=>{
    const ink=paint(['#5e5043','#68584a','#56493e','#786859','#66594a'][n%5]);
    pipe(c.b,[f.point(...a),f.point(...b)],w,ink,7,true);
  };
  for(let i=0;i<7;i++){
    const y=.082+i*.194;
    log([2.52+.23*Math.sin(i),y,.21],[8.31,y+.012*i,.22+.058*Math.cos(i)],.111,i);
    if(i<5)log([2.77,y+.103,.48],[2.64,.72*y-.041,-5.57-.28*i],.11,i+1);
    log([8.04,y+.045,.5],[8.13+.013*i,y*.73,-6.98+.18*Math.cos(i)],.12,i+2);
  }
  for(let j=0;j<11;j++){
    const u=8.38+j*.235;
    beam(c.b,f.point(u,-.13,.19-.07*Math.cos(j)),f.point(u+.19,1.32-.12*Math.sin(j),.36),.209,.117,tone('#655746',.68+.15*(j%4)));
  }
  log([7.92,1.53,.45],[11.23,1.34,.62],.119,2);
  log([10.77,1.29,.51],[9.79,1.68,-5.89],.138,4);
  log([11.7,.12,.95],[9.67,1.52,-2.07],.11,0);
  for(let j=0;j<10;j++){
    const x=3.51+.66*j;
    log([x,.12+.2*Math.sin(j)**2,-5.77],[x+1.14,.91-.21*Math.cos(j),-1.3],.093,j);
  }
  occupy(c,rect(f,2.43,11.01,-6.93,.42));
  for(const [u,d,r,h]of [[5.88,1.11,1.1,2.33],[7.61,1.02,1.31,2],[3.39,-.93,.64,1.69],
    [10.24,-3.47,1.72,2.52],[11.79,-2.14,.99,1.45],[8.35,-5,1.61,2.1]])
    bush(c,p(u,d),r,h,'#54652f');
  const stem=(u,y,d)=>f.point(5.7+u,y,1.29+d);
  pipe(c.b,[stem(0,0,0),stem(-.076,2,.04),stem(-.078,4.4,.18),stem(-.29,5.7,.13)],.042,paint('#b8a58a'),6);
  for(let i=0;i<14;i++){
    const a=i*2.41,k=(15-i)/15,u=.85*k*Math.cos(a),d=.85*k*Math.sin(a),y=2.47+.232*i;
    beam(c.b,stem(-.08,y-.29,.12),stem(u,y,d),.032,.033,paint('#6d604b'));
    const size=.16+.31*k;
    crown(c,stem(u,y-.21,d),size,.53+.16*k,i%2?'#586c32':'#78863e',a);
  }
  crown(c,stem(-.22,5.38,.13),.194,.41,'#6b7d35',.7);
  mat(c,[p(1.95,2.42),p(11.17,2.77),p(12.46,-6.17),p(2.24,-4.96)],'#706d36',.051);
  for(const [l,r,a,b,n]of [[1.72,11.71,.3,2.93,123],[2.29,11.42,-6,.01,82],[-8.31,-5.19,-6.23,1.24,31],[6.22,12.09,-10.13,-6.06,38]])
    patch(c,f,l,r,a,b,n,1.44,'#777532','#b76c78');
  const rail=u=>p(u,-.261+(u+18)*.067);
  for(let i=0;i<4;i++){
    const a=rail(-18+i*3.13),b=rail(-14.87+i*3.13);
    const post=(p,h)=>[p[0],c.at(...p)+h,p[1]];
    beam(c.b,post(a,-.15),post(a,i%2?1.86:1.49),.122,.122,paint('#796d5f'));
    beam(c.b,post(a,.67),post(b,.74),.089,.141,paint('#9a9081'));
  }
  const last=rail(-5.48);
  slab(c,f,-5.54,-5.42,rel(c,f,-5.48,.57)-.16,rel(c,f,-5.48,.57)+1.54,.516,.648,'#7c6f61');
  const a=rail(-18),line=wallFrame(a,last,0);
  occupy(c,rect(line,0,line.length,-.084,.084));
}
