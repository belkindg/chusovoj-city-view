// Фрунзе и Электродеповская, 25. Размеры вдоль фасада и наружу от стены.
// На обоих участках дом стоит выше проезжей части. Верхняя бровка,
// ступени и путь камеры используют одну и ту же поверхность.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { lettering } from './old_materials.js';
import { paint, tone, surface, clamp, xz } from './newtown_forms.js';

const frunze=wallFrame([980.9,-602.7],[972,-609.6],0);
const depo=wallFrame([2111.1,182.6],[2094.9,170.2],0);
const point=(f,u,d)=>xz(f.point(u,0,d));
const outline=(f,xy)=>xy.map(([u,d])=>point(f,u,d));

// Only the footways on the banks. Keep the carriageways and their edges.
export const oldSlopeWalkMasks=[
  outline(frunze,[[-5,6.9],[-5,11.9],[14.9,10.9],[14.9,5.8]]),
  outline(depo,[[-5,-.7],[-5,5.98],[11.85,3.03],[11.85,-.7]]),
  outline(depo,[[11.85,-.7],[11.85,3.03],[27,3.91],[27,-.7]])
];

function ease(t) {
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}
const projection=(f,a,b)=>{
  const [x,,z]=f.point(0,0);
  return [(x-a)*f.nz+(b-z)*f.nx,(a-x)*f.nx+(b-z)*f.nz];
};
const landing=33.455,topD=4.59,topU=-.13;
const incline=.356,run=Math.sqrt(1-incline*incline);
function gardenHeight(u,d,y) {
  const rim=ease((u+6.1)/3.1)*ease((17.1-u)/4.3)*ease((d+18.4)/3.57);
  if(!rim||d>11.27)return y;
  const down=(d-topD)*run+clamp((u-topU)*incline,-.61,1.139);
  const bank=33.699-.375*ease((d-1.085)/2.672)-.535*clamp(down-.25,0,5.34);
  const weight=rim*ease((11.27-d)/2.12);
  return y+(bank-y)*weight;
}

function roadGap(x,z) {
  // Both legs of Электродеповская meet in front of this building.
  const a=x-2097.8,b=z-180.5;
  const dist=(u,v)=>{
    const t=clamp((a*u+b*v)/(u*u+v*v),0,1);
    return Math.hypot(a-t*u,b-t*v);
  };
  return Math.min(dist(45.9,52.1),dist(-112.9,-75.6));
}
function depotHeight(u,d,x,z,y) {
  const rim=ease((u+5.25)/4.12)*ease((26.1-u)/3.39)*ease((d+22.7)/3.5);
  if(!rim||d>6.33)return y;
  const gap=roadGap(x,z)-4.06;
  const weight=rim*ease(gap/Math.max(.65,gap+Math.max(d,0)-.712));
  return y+(44.794-y)*weight;
}

// Refine the existing 3 m plot grid locally. Each sample outside the two
// yards stays on its original triangle, including along shared tile edges.
export function oldSlopeGround(patches) {
  for(const p of patches){
    if(!p.sub||p.step!==3)continue;
    const [x0,z0]=p.min,[w,h]=p.size,old=p.heights;
    const x1=x0+3*(w-1),z1=z0+3*(h-1);
    const house=x0<996&&x1>960&&z0< -588&&z1> -629;
    const depot=x0<2129&&x1>2086&&z0<191&&z1>150;
    if(!house&&!depot)continue;
    const n=4,s=3/n,W=(w-1)*n+1,H=(h-1)*n+1;
    const heights=new Float32Array(W*H);
    let changed=false;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const a=Math.min(w-2,Math.floor(i/n)),b=Math.min(h-2,Math.floor(j/n)),k=a+b*w;
      const v=i/n-a,t=j/n-b;
      const y=(t+v<=1?old[k]*(1-v-t)+old[k+1]*v+old[k+w]*t:
        old[k+1+w]*(t+v-1)+old[k+1]*(1-t)+old[k+w]*(1-v))*.01;
      const x=x0+i*s,z=z0+j*s,[u,d]=projection(house?frunze:depo,x,z);
      const g=house?gardenHeight(u,d,y):depotHeight(u,d,x,z,y);
      heights[i+j*W]=g*100;
      if(Math.abs(g-y)>.001)changed=true;
    }
    if(changed){
      p.size=[W,H];p.heights=heights;p.step=s;p.sub*=n;
    }
  }
}


export function oldSlope(c,s) {
  if(s.id===1361)frunzeHouse(c,s);
  else if(s.id===2784)depotHouse(c,s);
  else return;
  return false; // The gate and the two banks replace the automatic front garden.
}

const wood=paint('#795b43'),darkWood=paint('#493d31'),green=paint('#25614d');
const steel=paint('#525a54'),white=paint('#ece5cf'),silver=paint('#a9b4a9');
const alongGround=(c,f,u,d,lift=0)=>{
  const [x,z]=point(f,u,d);
  return [x,c.at(x,z)+lift,z];
};
function barrier(c,f,l,r,d,b) {
  c.collision.insert([outline(f,[[l,d],[r,d],[r,b],[l,b]])]);
}
function seedSequence(seed) {
  return ()=>{seed=seed*16807%2147483647;return seed/2147483647};
}

function stairway(c,st) {
  // The flight turns a little to the left as it runs downhill. Keep the
  // leading edge of each board on the exact plane used for walking.
  const n=17,depth=.54,tread=.324,fall=.172,half=.737;
  const base=depth+(n-1)*tread;
  const stepY=i=>landing-i*fall;
  const stepD=i=>depth+i*tread;
  c.collision.flight(st,-half,half,depth,tread,landing,fall,n);
  for(let i=0;i<n;i++) {
    const y=stepY(i),a=i?stepD(i-1):-.063,d=stepD(i);
    block(c.b,st,-half,half,y-.081,y,a,d,tone('#8d7763',.91+.075*Math.cos(i*1.627)));
    block(c.b,st,-half+.017,half-.017,y-.335,y-.067,d-.096,d-.045,tone('#705944',.82+.124*Math.sin(i*.85)));
    c.detail(b=>{
      const mid=(a+d)/2;
      block(b,st,-half,half,y-.01,y+.004,mid-.007,mid+.006,darkWood);
      plane(b,st,-half,half,y-.036,y-.01,d+.005,paint('#9a8874'));
      const start=-half+.096+.479*(1+Math.cos(i*35.71));
      plane(b,st,start,start+.398,y-.073,y-.046,d+.005,tone('#988472',.81+.32*Math.sin(i)));
      for(const side of [-1,1]){
        const x=side*.618;
        for(const t of [a+.071,d-.065])block(b,st,x-.011,x+.011,y-.012,y+.006,t,t+.02,steel);
      }
    });
  }
  const rail=paint('#668d75'),hand=paint('#dce9d4');
  for(const side of [-1,1]){
    const x=.737*side;
    const p=(j,y)=>st.point(x,stepY(j)+y,stepD(j));
    beam(c.b,p(0,-.189),p(n-1,-.172),.084,.203,darkWood);
    for(const j of [0,5,10,n-1]){
      beam(c.b,p(j,-.319),p(j,.833),.062,.062,rail);
      beam(c.b,p(j,.743),p(j,.873),.066,.066,hand);
    }
    beam(c.b,p(0,.861),p(n-1,.861),.068,.059,hand);
    beam(c.b,p(0,.811),p(n-1,.811),.053,.045,rail);
    beam(c.b,p(0,.858),st.point(x,landing+.858,.084),.069,.061,hand);
    barrier(c,st,x-.03,x+.03,.011,base+.013);
  }
}

function corrugatedGate(c,st){
  const face=paint('#1b5848'),edge=paint('#284730');
  const top=landing+1.81;
  function sheet(f,l,r,h) {
    block(c.b,f,l,r,h,top,-.036,.036,green);
    c.detail(b=>{
      for(let u=l+.062;u<r-.032;u+=.113){
        for(const d of [-1,1]){
          const pos=(v,y,t)=>f.point(u+v,y,t*d);
          b.quad(pos(-.041,h,.036),pos(-.016,h,.059),pos(-.016,top,.059),pos(-.041,top,.036),face);
          b.quad(pos(-.016,h,.059),pos(.019,h,.059),pos(.019,top,.059),pos(-.016,top,.059),tone(green,1.32));
          b.quad(pos(.019,h,.059),pos(.042,h,.036),pos(.042,top,.036),pos(.019,top,.059),edge);
        }
      }
    });
  }
  for(const side of [-1,1]){
    const l=side===1?.63:-1.915,r=side===1?1.915:-.63;
    sheet(st,l,r,landing-.029);
    for(const u of [l,r])block(c.b,st,u-.042,u+.042,landing-.425,top+.028,-.058,.049,edge);
    barrier(c,st,l,r,-.064,.067);
  }
  // A passable wicket, swung into the garden. The visible green metalwork,
  // latch and the small white slot are taken from the street photograph.
  const leaf=wallFrame(point(st,-.605,-.044),point(st,-.406,-1.226),0);
  sheet(leaf,0,leaf.length,landing+.028);
  for(const y of [landing+.117,top-.124])block(c.b,leaf,0,leaf.length,y,y+.037,-.044,.077,edge);
  barrier(c,leaf,0,leaf.length,-.042,.041);
  block(c.b,st,1.041,1.303,landing+1.062,landing+1.155,.042,.081,white);
  plane(c.b,st,1.077,1.267,landing+1.088,landing+1.131,.092,darkWood);
  beam(c.b,st.point(.612,landing+.933,.109),st.point(.735,landing+1.052,.112),.032,.038,silver);
}

function fence(c,a,b,baseHeight) {
  const frame=wallFrame(a,b,0),L=frame.length;
  const at=u=>alongGround(c,frame,u,0)[1];
  const posts=Math.max(1,Math.round(L/2.2));
  for(let j=0;j<posts;j++) {
    const x=L*j/posts,q=L*(j+1)/posts;
    for(const h of [.285,.726])beam(c.b,frame.point(x,at(x)+h,-.048),frame.point(q,at(q)+h,-.048),.067,.088,darkWood);
  }
  for(let j=0;j<=posts;j++){
    const u=L*j/posts;
    block(c.b,frame,u-.064,u+.064,at(u)-.114,at(u)+baseHeight+.042,-.083,.067,darkWood);
  }
  const count=Math.round(L/.164);
  for(let j=0;j<count;j++) {
    const u=(j+.5)*L/count,y=at(u),h=y+baseHeight+.025*Math.sin(j*6.1)+.012*Math.sin(2*j);
    const col=tone('#867967',.896+.142*Math.sin(14.08*j));
    block(c.b,frame,u-.054,u+.054,y+.064,h-.044,-.008,.034,col);
    c.b.face(frame.point(u-.054,h-.044,.034),frame.point(u,h,.034),frame.point(u+.054,h-.044,.034),col);
  }
  barrier(c,frame,0,L,-.056,.05);
}

function frunzeFinish(c,s,f) {
  const w=f.length,p=f.point,t=s.top,b=s.cap;
  const stain=paint('#863e32'),trim=paint('#694132');
  c.boards.quad(p(0,b,.012),p(w,b,.012),p(w,t,.012),p(0,t,.012),stain,
    [[0,0],[0,w/2.45],[1.23,w/2.45],[1.23,0]]);
  for(const x of [.004,w-.186])block(c.b,f,x,x+.182,b-.073,t,-.01,.063,trim);
  plane(c.b,f,0,w,b-.21,b-.008,.021,paint('#e3dccc'));
  block(c.b,f,-.028,w+.039,t-.137,t+.107,.004,.183,trim);
  c.b.quad(p(-.16,t+.081,.034),p(w+.16,t+.081,.034),p(w+.16,t-.009,.411),p(-.16,t-.009,.411),paint('#736756'));
  block(c.b,f,-.16,w+.16,t-.08,t-.006,.349,.411,darkWood);
  const mid=w/2;
  c.boards.face(p(.237,t+.139,.012),p(mid,t+2.711,.012),p(w-.237,t+.139,.012),
    paint('#694332'),[[0,0],[1,3.2],[0,6.4]]);
  c.detail(n=>{
    for(let u=.12;u<w;u+=.125)beam(n,p(u,t+.087,.025),p(u,t-.003,.414),.013,.018,wood);
    for(let j=0;j<4;j++){
      const mid=.48+(j+.5)*(w-.96)/4;
      const a=mid-.493,r=mid+.493;
      for(const x of [a-.065,r+.065])plane(n,f,x-.017,x+.017,1.016,2.504,.149,paint('#65a1b2'));
    }
  });
}

function frunzeHouse(c,s) {
  const f=s.frames[s.front];
  frunzeFinish(c,s,f);
  const st=wallFrame(point(f,topU,topD),point(f,topU+run,topD-incline),0);
  stairway(c,st);
  corrugatedGate(c,st);
  const a=point(f,13.86,3.735),z=point(f,-4.22,4.89);
  fence(c,point(st,1.915,0),a,.938);
  fence(c,point(st,-1.915,0),z,1.161);
  fence(c,a,point(f,13.81,-2.48),1.127);
  fence(c,z,point(f,-4.139,-2.57),1.136);
  frunzeGarden(c,f,st);
}

const shades=['#5d7433','#576c35','#849547','#728841','#586e3e','#516b36','#425f29'].map(paint);
function tuft(b,root,h,r,tint,rand) {
  const [x,y,z]=root;
  const crown=[x+r*.097,y+h,z-r*.117];
  const band=(width,v,turn)=>Array.from({length:7},(_,j)=>{
    const a=(j+turn)*Math.PI*2/7,t=r*width*(.89+.23*rand());
    return [x+Math.cos(a)*t,y+h*(v+.09*rand()),z+Math.sin(a)*t];
  });
  const a=band(.69,-.08,0),m=band(1,.361,.31),q=band(.683,.767,-.087);
  for(let j=0;j<7;j++){
    const k=(j+1)%7;
    b.face(a[j],[x,y-r*.41,z],a[k],tone(tint,.67));
    b.quad(a[j],a[k],m[k],m[j],tone(tint,.79+.099*rand()));
    b.quad(m[j],m[k],q[k],q[j],tone(tint,.92+.14*rand()));
    b.face(q[j],q[k],crown,tone(tint,1.041+.174*rand()));
  }
}
function weeds(b,c,f,u,d,h,rand) {
  const [x,y,z]=alongGround(c,f,u,d,-.04);
  for(let j=0;j<6;j++){
    const a=rand()*6.283,t=h*(.45+.73*rand());
    const dx=Math.sin(a),dz=Math.cos(a);
    const p=[x+dx*.079,y,z+dz*.079];
    b.face(p,[x+dx*.168-dz*.041,y+t*.39,z+dz*.168+dx*.041],
      [x+dx*t*.55,y+t,z+dz*t*.55],shades[Math.floor(rand()*shades.length)]);
  }
}
function footpath(c,f,path,width) {
  const fill=paint('#ac9578');
  for(let j=1;j<path.length;j++) {
    const a=point(f,...path[j-1]),b=point(f,...path[j]);
    const k=wallFrame(a,b,0),N=Math.ceil(k.length/.207);
    const pos=(i,v)=>alongGround(c,k,k.length*i/N,(width+.021*Math.sin(i*11))*v,.041);
    for(let i=0;i<N;i++)c.b.quad(pos(i,-.5),pos(i,.5),pos(i+1,.5),pos(i+1,-.5),fill);
  }
}
function frunzeGarden(c,f,st) {
  footpath(c,st,[[-.11,5.72],[-.106,6.35],[.287,7.53],[.854,8.123]],.275);
  footpath(c,st,[[.187,5.72],[.538,6.671],[1.276,7.769],[1.965,7.89]],.196);
  footpath(c,f,[[topU,topD],[-.641,2.845],[-1.889,2.586],[-2.034,-2.484],[-1.04,-2.484]],.616);
  c.detail(b=>{
    const rand=seedSequence(9317);
    for(let j=0;j<730;j++){
      const u=rand()*18.8-4.51,d=4.88+rand()*6.86;
      const lateral=(u-topU)*run-(d-topD)*incline;
      if(Math.abs(lateral)<.918||d>9.47-.091*u)continue;
      weeds(b,c,f,u,d,.111+rand()*.43,rand);
    }
    for(let j=0;j<193;j++){
      const u=rand()*17.926-4.307,d=5.05+rand()*4.947;
      const a=(u-topU)*run-(d-topD)*incline;
      if(Math.abs(a)<1.26||d>9.18-.097*u)continue;
      const w=Math.min(Math.abs(a)-.83,.391+rand()*.452);
      const h=(1.024+rand()*.503)*w;
      tuft(b,alongGround(c,f,u,d,-.162),h,w,shades[j%7],rand);
    }
    for(const [u,d,h,r] of [[-2.659,5.88,2.097,1.089],[-2.091,7.56,1.743,1.083],
      [-1.157,8.32,1.447,.94],[12.19,4.38,3.869,2.048],[11.19,6.782,2.832,1.532],[9.386,6.5,1.52,1.421]]){
      for(let i=0;i<5;i++){
        const a=u+.43*Math.cos(i*4),v=d+.416*Math.sin(i*4);
        const root=alongGround(c,f,a,v,-.157);
        const clear=Math.abs((a-topU)*run-(v-topD)*incline)-.901;
        tuft(b,root,h*(.81+rand()*.26),Math.min(clear,r*(.725+rand()*.247)),shades[(i+3)%7],rand);
      }
    }
    for(let j=0;j<4;j++){
      const d=9.46+j*.13;
      beam(b,alongGround(c,f,7.31+j*.077,d,.125),alongGround(c,f,9.383-j*.198,d,.134),.119,.108,tone(wood,.71+j*.063));
    }
  });
}

function parabolicDish(b,f,u,y,d,r) {
  const enamel=paint('#d9d9cf'),bracket=paint('#726e65');
  const p=(a,h,l)=>f.point(u+a,y+h+.33*l,d+l-.33*h);
  const edge=i=>{
    const angle=i*Math.PI/9;
    return p(r*Math.cos(angle),r*Math.sin(angle),r*.153);
  };
  for(let i=0;i<18;i++){
    b.face(p(0,0,0),edge(i),edge(i+1),enamel);
    beam(b,edge(i),edge(i+1),.015,.018,silver);
  }
  beam(b,p(0,-.11,-.058),f.point(u,y-.183,.023),.044,.065,bracket);
  beam(b,p(0,-r,.041),p(0,-r*.49,r*.83),.017,.02,bracket);
  beam(b,p(0,-r*.49,r*.76),p(0,-r*.49,r*.939),.046,.058,steel);
}
function depotFinish(c,s,f) {
  const h=s.top,w=f.length;
  const red=paint('#ad6246'),mortar=paint('#915a49'),taupe=paint('#adaba4');
  for(const wall of [f,s.frames[4],s.frames[6]]) {
    const width=wall.length;
    surface(c.brick,wall,0,width,.043,s.cap+.02,.023,red,2.4,1.71);
    surface(c.brick,wall,0,width,h-.338,h+.028,.057,mortar,2.536,1.46);
    for(let j=0;j<4;j++){
      const y=h-.281+.081*j;
      block(c.b,wall,-.027,width+.027,y,y+.059,.054,.108+j*.018,red);
    }
  }
  const step=(w-.96)/6;
  const corner=paint('#98928b');
  c.detail((b,labels)=>{
    for(let i=0;i<7;i++){
      const u=.48+i*step;
      plane(b,f,u-.021,u+.021,s.cap,h-.312,.047,paint('#77746c'));
      if(i%2===0)plane(b,f,u-.178,u+.147,s.cap,h-.336,.012,corner);
    }
    for(let j=0;j<6;j++){
      const center=.48+(j+.5)*step;
      for(const x of [center-.536,center+.536]){
        plane(b,f,x-.019,x+.019,s.cap,1.143,.043,taupe);
        plane(b,f,x-.023,x+.023,1.248,2.548,.115,white);
      }
      plane(b,f,center-.617,center+.617,2.67,h-.365,.026,paint('#b8b3a6'));
    }
    block(b,f,.128,1.482,2.041,2.296,.046,.131,white);
    lettering(labels,f,'ЭЛЕКТРОДЕПОВСКАЯ 25',.805,2.166,.145,1.293,.198,'#505a51');
    const y=h-.374,ochre=paint('#c3a04b');
    const pipe=[f.point(w-.07,y,.163),f.point(-.129,y,.163),f.point(-.302,y-.055,.163),
      f.point(-.434,y-.177,.165),f.point(-.497,y-.329,.165),f.point(-.497,y-.638,.165),
      f.point(-.617,y-.751,.165),f.point(-.813,y-.793,.165),f.point(-.877,y-.793,-2.593),
      f.point(-.833,y-.793,-2.713),f.point(-.706,y-.793,-2.774),f.point(.018,y-.793,-2.774)];
    for(let j=1;j<pipe.length;j++)beam(b,pipe[j-1],pipe[j],.05,.05,ochre);
    const post=alongGround(c,f,-.877,-.558,-.188);
    const bracket=f.point(-.877,y-.756,-.558);
    beam(b,post,bracket,.068,.068,paint('#79513c'));
    beam(b,f.point(.028,y-.843,-2.775),f.point(-.113,y-.843,-2.775),.148,.13,steel);
    for(let u=.649;u<w;u+=3.582)beam(b,f.point(u,y,.032),f.point(u,y,.168),.034,.069,steel);
    parabolicDish(b,f,.268,2.714,.364,.294);
    parabolicDish(b,s.frames[4],s.frames[4].length-.693,2.639,.422,.343);
    const mast=f.point(8.876,h+1.192,-1.319);
    beam(b,f.point(8.876,h+.171,-1.319),mast,.053,.06,steel);
    const dishFrame=wallFrame(point(f,8.876,-1.319),point(f,9.876,-1.319),s.y);
    parabolicDish(b,dishFrame,0,h+1.29,.177,.442);
    for(const u of [5.96,12.52]){
      const d=u>9?-3.05:-2.276;
      beam(b,f.point(u,h+.09,d),f.point(u,h+1.691,d),.119,.119,silver);
      block(b,f,u-.101,u+.101,h+1.668,h+1.733,d-.108,d+.101,steel);
    }
  });
}

function sleeperWall(c,f) {
  // Three short terraces of horizontal planks propped with steel stakes.
  for(const [l,r,d] of [[1.961,4.976,2.266],[4.978,7.343,2.09],[7.342,10.12,1.896]]){
    const top=Math.min(.215,alongGround(c,f,(l+r)/2,d,.773)[1]-f.point(0,0)[1]);
    for(let k=0;k<6;k++){
      const y=top-k*.161;
      block(c.b,f,l-.024,r+.024,y-.145,y,d-.053,d+.04,tone('#7b6247',.884+.157*Math.cos(k*3.16+l)));
    }
    for(const x of [l+.082,r-.067]){
      const pg=alongGround(c,f,x,d,-.264),pt=f.point(x,top+.124,d+.085);
      beam(c.b,pg,pt,.084,.068,paint('#52402e'));
    }
  }
}
function clay(c,f) {
  const ground=(u,d)=>alongGround(c,f,u,d,.039);
  const rand=seedSequence(5548);
  const gravel=paint('#776452');
  // Thin broken scree above the roadside. Follow the bank instead of cutting
  // straight through it from the foot of the slope to the sill.
  c.detail(b=>{
    const pos=(i,j)=>{
      const u=9.098+i*.206,d=.571+j*.203+.214*Math.sin(.243*i)+.131*Math.cos(.63*i);
      return ground(u,d);
    };
    for(let i=0;i<55;i++){
      const start=Math.floor(rand()*3);
      const stop=Math.floor(10.4+rand()*3+.7*Math.sin(i*.61));
      for(let j=start;j<stop;j++)
        b.quad(pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1),tone(gravel,.9+rand()*.184));
    }
    for(let j=0;j<406;j++){
      const u=8.438+12.17*rand(),d=.571+2.608*rand();
      const size=.021+rand()**3*.115;
      const [x,y,z]=ground(u,d);
      const a=[x-size,y-.071,z-size],q=[x+size,y-.03,z-size];
      const v=[x,y-.066,z+size],p=[x,y+size,z];
      const tint=tone('#8e7967',.688+.624*rand());
      b.face(a,q,p,tint);b.face(q,v,p,tint);b.face(v,a,p,tint);
    }
  });
}

function sapling(b,c,f,u,d,h,rand) {
  const [x,y,z]=alongGround(c,f,u,d,-.19);
  const bark=paint('#665948');
  const p=(a,v,m)=>[x+a,y+h*v,z+m];
  const bough=p(.073,.66,-.074);
  beam(b,p(0,0,0),bough,.057,.059,bark);
  beam(b,bough,p(-.062,.95,-.014),.032,.031,bark);
  for(let j=0;j<8;j++){
    const cut=.296+.516*rand(),dx=(rand()-.5)*1.57,dz=(rand()-.5)*.972;
    const tip=p(dx,Math.min(cut+.191,1),dz),joint=p(dx*.62,cut+.09,dz*.653);
    const trunk=cut<.66?p(.073*cut/.66,cut,-.074*cut/.66):p(.073-.135*(cut-.66)/.29,cut,-.074+.06*(cut-.66)/.29);
    beam(b,trunk,joint,.028,.025,bark);
    beam(b,joint,tip,.016,.017,bark);
    tuft(b,[tip[0],tip[1]-.238,tip[2]],.342+.198*rand(),.178+.112*rand(),shades[j%6],rand);
    tuft(b,[joint[0],joint[1]-.115,joint[2]],.257,.211,shades[(j+2)%6],rand);
    beam(b,tip,[tip[0]+dx*.12,tip[1]+.242,tip[2]+dz*.084],.011,.01,bark);
  }
}
function depotHouse(c,s) {
  const f=s.frames[s.front];
  // At the end of the surfaced walk the last slab falls to the dirt verge.
  const apron=(i,j)=>{
    const t=i/6,u=-5.018+1.069*t;
    return alongGround(c,f,u,1.816+.509*j-.157*t,.173-.137*t);
  };
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)
    c.b.quad(apron(i,j),apron(i,j+1),apron(i+1,j+1),apron(i+1,j),paint('#aba598'));
  depotFinish(c,s,f);
  sleeperWall(c,f);
  clay(c,f);
  c.detail(b=>{
    const rand=seedSequence(4521);
    for(const [u,d,h] of [[2.7,1.476,3.07],[6.29,1.563,3.618],[8.19,1.031,4.187],
      [9.09,1.415,3.308],[10.13,1.387,4.229],[11.2,1.223,3.727],[14.4,1.21,2.871],[19.157,1.236,4.402]]){
      sapling(b,c,f,u,d,h,rand);
    }
    for(let i=0;i<465;i++){
      const u=rand()*23.125-1.167;
      const d=.361+rand()*(u<7?3.496:2.532);
      weeds(b,c,f,u,d,.12+rand()*.274,rand);
    }
    for(let i=0;i<140;i++){
      const u=rand()*23.1-1.129,d=.351+rand()*(u<7?3.48:2.706);
      const r=(.197+rand()*.627)*(u>10?.43:1);
      tuft(b,alongGround(c,f,u,d,-.074),r*1.167,r,shades[i%7],rand);
    }
  });
}
