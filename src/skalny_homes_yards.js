// В полосах между домами и огородами калитки оставлены открытыми.
// Крепления, подводка к домам и инвентарь расположены ориентировочно.
import { renderSign } from './architecture.js';
import { block,beam,plane,paint,tone,dark,metal,zinc,oldWood,white,roadDust,sample,seed,
  mix,xz,wallFrame,len,g,strip,walk,frames,clamp,sides } from './skalny_homes_forms.js';
import plan from './skalny_homes.json';

const pales=['#996b4c','#806a52','#898377','#876949','#827057','#716057','#8f7b66','#716f58','#597a69','#778581','#8e6b57'];
const steelPaint=['#6a7565','#935f49','#607985','#766663','#6d5650','#728682'];
const mailColors=['#38657b','#4d8373','#884432','#43676c','#608293'];
const beds=['#786248','#617643','#847357','#64523e','#758150','#74563c','#566337','#698150'];
const earth=paint('#816e55'),glass=paint('#b2bfac'),iron=paint('#4a4942');
const lin=(a,b,k)=>a+(b-a)*k;

function barrier(c,a,b) {
  const d=.054/len(a,b),dx=(b[1]-a[1])*d,dz=(a[0]-b[0])*d;
  c.collision.insert([[[a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz],[b[0]-dx,b[1]-dz],[a[0]-dx,a[1]-dz]]]);
}
function post(c,p,h,col,w=.087,cap=false) {
  const [x,y,z]=g(c.at,p);
  if(cap){
    beam(c.b,[x,y-.157,z],[x,y+h,z],w,w,col);
    beam(c.b,[x,y+h-.012,z],[x,y+h+.029,z],w+.061,w+.061,tone(col,.68));
  }else{
    // Два перпендикулярных ребра на промежуточной стойке.
    for(const [a,b] of [[.5*w,0],[0,.5*w]])c.b.quad([x-a,y-.147,z-b],[x+a,y-.147,z+b],
      [x+a,y+h,z+b],[x-a,y+h,z-b],col);
  }
}
function fenceRun(c,a,b,h,k,front=false,gatePost=false){
  const l=len(a,b);
  if(l<.12)return;
  barrier(c,a,b);
  const spaced=front&&k%5<=1, sheet=front&&k%6===4, col=paint(sample(sheet?steelPaint:pales,k));
  const n=Math.max(1,Math.round(l/(front?2.72:3.68))),step=l/n;
  const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;
  const p=(x,y,d=0)=>{
    const X=a[0]+x*u+v*d,Z=a[1]+x*v-u*d;
    return [X,c.at(X,Z)+y,Z];
  };
  const fill=tone(col,.731);
  for(let i=0;i<n;i++){
    const lo=step*i,hi=step*(i+1),H=h+(i%4===1?.016:-.009);
    const left=p(lo,.023),right=p(hi,.023),tip=p(lo,H),end=p(hi,H);
    if(i>0||!gatePost)post(c,xz(left),h+.084,fill,front?.151:.134);
    if(spaced) {
      for(const t of [.232,H-.262])c.b.quad(p(lo,t,-.036),p(hi,t,-.036),p(hi,t+.084,-.036),p(lo,t+.084,-.036),fill);
      c.details.add(left,nr=>{
        const count=Math.max(1,Math.round(step/.172));
        for(let j=0;j<count;j++){
          const s=lo+step*(j+.134)/count,r=lo+step*(j+.812)/count;
          const y=H-.058+.019*Math.sin(j*.686);
          nr.quad(p(s,.055),p(r,.055),p(r,y),p(s,y),col);
          nr.face(p(s,y),p(r,y),p((s+r)*.5,y+.077),col);
        }
      });
    }else{
      const tone0=i%5===1?tone(col,.892):col;
      const r=sheet?4.06:2.667;
      (sheet?c.slate:c.boards).quad(left,right,end,tip,tone0,sheet?
        [[lo/r,0],[hi/r,0],[hi/r,H/3],[lo/r,H/3]]:[[0,lo/r],[0,hi/r],[H/4,hi/r],[H/4,lo/r]]);
      if(front){
        c.b.quad(p(lo,H,.045),p(hi,H,.045),p(hi,H,-.056),p(lo,H,-.056),fill);
        c.b.quad(p(lo,H,.032),p(hi,H,.032),p(hi,H-.056,.032),p(lo,H-.056,.032),fill);
      }
    }
  }
}
function letterbox(c,a,b,h,k) {
  const f=wallFrame(a,b,c.at(...a)), x=-.012, cap=Math.min(1.157,h+.046),low=cap-.34;
  const col=paint(sample(mailColors,k>>>2));
  c.details.add(f.point(x,low),near=>{
    block(near,f,x-.198,x+.198,low,cap,.053,.178,col);
    block(near,f,x-.224,x+.224,cap-.023,cap+.021,.039,.215,tone(col,.696));
    plane(near,f,x-.149,x+.149,cap-.103,cap-.068,.187,iron);
    if(k%3===0)plane(near,f,x-.081,x+.091,low+.097,low+.154,.192,white);
  });
}

// Створка открывается внутрь вдоль ограды. Ось прохода и линия движения
// совпадают с разрывом в коллизиях.
function wicket(c,a,b,h,k,depth){
  const span=len(a,b),dir=wallFrame(a,b,c.at(...a)),w=Math.min(span*.914,1.17,depth*.49);
  const paint0=paint(sample(pales,k>>>1));
  for(const pos of [a,b])post(c,pos,h+.187,dark,.147,true);
  letterbox(c,a,b,h,k);
  if(w<.595||k%4===1)return;
  const fx=wallFrame(a,xz(dir.point(.077,0,-w)),c.at(...a));
  c.details.add(fx.point(0,h),near=>{
    for(let j=0;j<7;j++){
      const x=.02+w*j/7;
      plane(near,fx,x,x+w*.116,.131,h-.038,0,paint0);
    }
    for(const y of [.211,h-.163])plane(near,fx,.01,w,y,y+.089,.017,oldWood);
    beam(near,fx.point(.045,.291,.038),fx.point(w-.04,h-.165,.038),.056,.079,oldWood);
  });
}
function greenhouse(c,a,b,width){
  const l=len(a,b),f=wallFrame(a,b,0),r=width*.5;
  const level=Math.max(c.at(...a),c.at(...b));
  const p=(x,y,d)=>{const [a,,b]=f.point(x,y,d);return [a,level+y,b]};
  const arch=[[-r,.35],[-r,1.08],[-r*.77,1.589],[-r*.34,1.856],[0,1.916],[r*.34,1.856],[r*.77,1.589],[r,1.08],[r,.35]];
  const low=(x,d)=>g(c.at,xz(p(x,0,d)),-.19);
  for(const s of sides){
    const d=s*r;
    c.b.quad(low(0,d),low(l,d),p(l,.351,d),p(0,.351,d),oldWood);
  }
  for(let i=1;i<arch.length;i++){
    const [d,y]=arch[i-1],[q,t]=arch[i];
    c.b.quad(p(0,y,d),p(l,y,d),p(l,t,q),p(0,t,q),i%3?tone(glass,1.072):glass);
    for(const x of [0,l])c.b.face(p(x,y,d),p(x,t,q),p(x,.35,0),glass);
  }
  for(const x of [0,l]){
    c.b.quad(low(x,-r),low(x,r),p(x,.351,r),p(x,.351,-r),oldWood);
    const s=x===0?-.008:l+.008;
    c.b.quad(p(s,.206,-.394),p(s,.206,.394),p(s,1.627,.394),p(s,1.627,-.394),tone(glass,.794));
  }
  c.details.add(p(l/2,1,0),near=>{
    const n=Math.ceil(l/1.32);
    for(let j=0;j<=n;j++){
      const x=j*l/n;
      for(let i=1;i<arch.length;i++){
        const [d,y]=arch[i-1],[q,t]=arch[i];
        const a=p(x,y+.017,d*1.011), b=p(x,t+.017,q*1.011);
        const shift=t=>[t[0]+.037*f.nz,t[1],t[2]-.037*f.nx];
        near.quad(a,b,shift(b),shift(a),zinc);
      }
    }
  });
  c.collision.insert([[xz(p(0,0,-r)),xz(p(l,0,-r)),xz(p(l,0,r)),xz(p(0,0,r))]]);
}
function garden(c,[a,b,d,e],k){
  const W=len(a,b),D=len(a,e),enclosed=k%6===2&&W>7&&D>6.7;
  const pt=(i,j)=>mix(mix(a,b,i),mix(e,d,i),j);
  const count=Math.max(1,Math.floor((W-(enclosed?3.63:0))/1.446));
  const p0=enclosed?3.63/W:0;
  if(enclosed) greenhouse(c,pt(1.61/W,.51/D),pt(1.61/W,Math.min(6.1/D,.9)),2.735);
  for(let i=0;i<count;i++){
    const s=p0+(i+.5)*(1-p0)/count, w=(1-p0)*W/count;
    const l=.18+.271*(i%3), end=D-.164-.26*(i%2);
    const j=(k+i*29)>>>0;
    if(i===count-1&&k%5===0)continue;
    strip(c,pt(s,l/D),pt(s,end/D),w*.816,sample(beds,j),.074,2.63);
    if(j%4===0)for(const v of [-.16,.16]){
      const x=s+v*w/W;
      strip(c,pt(x,l/D),pt(x,end/D),.178,'#5b6e35',.139,2.47);
    }
  }
}
function woodStore(c,a,b,k) {
  const l=len(a,b);if(l<4.21)return;
  const u=.46*l,f=wallFrame(a,b,c.at(...mix(a,b,.46))),w=1.12;
  const pile=tone(oldWood,.7);
  block(c.b,f,u-w,u+w,-.237,1.06,-.912,-.263,pile);
  c.b.quad(f.point(u-1.262,1.34,-.121),f.point(u+1.262,1.34,-.121),
    f.point(u+1.262,1.141,-1.074),f.point(u-1.262,1.141,-1.074),zinc);
  c.details.add(f.point(u,0,-.7),near=>{
    for(const side of sides)beam(near,f.point(u+side*1.145,-.168,-.308),f.point(u+side*1.145,1.313,-.308),.082,.082,oldWood);
    for(let j=0;j<5;j++)for(let i=0;i<11;i++){
      const t=u-w+.105+.192*i+(j%2)*.068,h=.113+.191*j;
      const col=paint(sample(['#c79863','#b8864b','#be8d56','#ca9e5f'],k+i+j*13));
      const p=(s,r)=>f.point(t+s,h+r,-.933);
      near.quad(p(-.077,-.079),p(.078,-.069),p(.095,.06),p(-.06,.084),col);
    }
  });
}

export function property(c,b,record,k){
  const entry=plan.entries[b.id];
  if(!record) {
    for(const path of plan.wings[b.id]||[])for(let i=1;i<path.length;i++)fenceRun(c,path[i-1],path[i],1.16,k,i===1);
    return;
  }
  const {corners,fence,garden:bed,drive}=record;
  const h=1.071+(k%9)*.058;
  for(let i=1;i<fence.length;i++){
    const street=i===1||i===fence.length-1;
    fenceRun(c,fence[i-1],fence[i],street?h:Math.max(1.16,h-.064),k,street,i===1);
  }
  const [n,u]=entry,f=frames(b.corners,0)[n],gate=mix(fence[0],fence.at(-1),.5);
  const patio=xz(f.point(u,0,.126)),dep=len(patio,gate);
  wicket(c,fence.at(-1),fence[0],h,k,dep);
  const path=[patio,mix(patio,gate,.425),gate];
  if(drive)path.push(drive);
  walk(c,path,k%4===0?1.203:1.039,roadDust,.099,1.038);
  if(k%6===3&&dep>3.71) {
    const n=Math.min(11,Math.round(dep/.61));
    for(let i=2;i<n;i++)strip(c,mix(patio,gate,(i+.015)/n),mix(patio,gate,(i+.91)/n),.933,'#b5ada0',.138,1.18);
  }
  if(bed)garden(c,bed,k);
  if(k%6===1&&bed&&len(corners[2],corners[3])>8.23)woodStore(c,corners[2],corners[3],k);
}

function support(c,a,b,e,index,name){
  const [x,z]=a,base=c.at(x,z),h=6.97+((index*23)%7)*.117,dir=wallFrame(b,e,base),dx=dir.nx,dz=dir.nz;
  const p=(d,y,q=0)=>[x+dx*d+dz*q,base+y,z+dz*d-dx*q];
  const wood=paint(index%6?'#715a48':'#88857a');
  beam(c.b,p(0,-.164),p(0,h),.167,.176,wood);
  if(index%3===0)beam(c.b,p(.123,-.163),p(0,1.975),.163,.181,stoneBase);
  beam(c.b,p(-.748,h-.242),p(.748,h-.242),.117,.118,dark);
  const tops=[-.617,0,.617].map(d=>p(d,h-.067));
  c.details.add(p(0,h),near=>{
    for(const d of [-.617,0,.617]){
      beam(near,p(d,h-.239),p(d,h-.099),.067,.064,metal);
      beam(near,p(d,h-.127),p(d,h-.033),.111,.111,white);
    }
    if(index%4===3){
      beam(near,p(.012,5.112),p(1.101,5.913),.048,.047,metal);
      beam(near,p(.817,5.757),p(1.368,5.807),.223,.123,zinc);
      beam(near,p(.965,5.702),p(1.365,5.737),.191,.114,white);
    }
  });
  if(name&&typeof document!=='undefined'){
    const text=name.replace('улица ','ул. ').replace(' улица',' ул.');
    const w=clamp(.128*text.length+.12,1.254,2.367);
    const f=wallFrame(xz(p(-w*.5,0,0)),xz(p(w*.5,0,0)),base);
    block(c.b,f,-.038,w+.038,2.289,2.651,-.14,.14,metal);
    renderSign(c.group,f,w*.5,2.47,.157,text,w,.32,'#2f5867','#fff5d6','street');
    const r=wallFrame(xz(p(w*.5,0,0)),xz(p(-w*.5,0,0)),base);
    renderSign(c.group,r,w*.5,2.47,.157,text,w,.32,'#2f5867','#fff5d6','street');
  }
  return tops;
}
const stoneBase=paint('#858379');
function strand(c,a,b){
  const span=Math.hypot(a[0]-b[0],a[2]-b[2]), sag=Math.min(1.02,span*.023);
  const at=t=>[lin(a[0],b[0],t),lin(a[1],b[1],t)-4*t*(1-t)*sag,lin(a[2],b[2],t)];
  let p=a;
  const q=([x,y,z])=>[x,y+.026,z],r=([x,y,z])=>[x+.019,y,z+.019];
  for(let i=1;i<=7;i++){
    const t=at(i/7);
    c.b.quad(p,t,q(t),q(p),iron);
    c.b.quad(p,t,r(t),r(p),iron);
    p=t;
  }
}
export function streetRows(ctx,batchFor){
  const region=([x,z])=>batchFor('Улицы '+Math.floor((x-8500)/512)+' · '+Math.floor((z+8800)/512));
  for(const [title,points]of plan.power){
    const c={...ctx,b:region(points[0])};let previous;
    for(let i=0;i<points.length;i++){
      const tops=support(c,points[i],points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)],i,i?'':title);
      if(previous)for(let k=0;k<3;k++)strand(c,previous[k],tops[k]);
      previous=tops;
    }
  }
  for(const row of plan.verges){
    const c={...ctx,b:region(row[0])};
    walk(c,row,.914,'#91866c',.061,2.616);
  }
}
