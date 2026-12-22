// Палисадники, огороды и задворки. Все прямые участки ограды уже
// укорочены в местах проходов и проездов. Входы остаются свободными.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paints, axes, wall, post, strip, patch, skin, bench, tar, green, pale, cream, dark } from './ne_vse_geometry.js';
const [ash,rough,grey,sage,umber,bark,lemon,snow]=paints(
  '#978475 #907253 #807567 #78907a #7f6551 #665440 #ded0a0 #d9d5c5');
const fencePalette=paints('#837664 #625e55 #926e4e #6b6a59 #7d6c55 #877762');
const colour=paints('#9a8060 #5c8285 #607f74 #759089 #967455 #729481 #8b7653 #596f79 #938370');
const foliage=paints('#6c803f #618346 #608148 #8d9c57 #7b8d41 #5e793a #82924e #788f52');
const leaves=paints('#879b46 #72904c #5a743d #689050 #78984e #8da752 #5b7242');
const soil=paints('#896342 #947457 #805842 #917254 #897054');
const petals=paints('#c24d4a #d4a63e #d9d1b8 #bd6564 #ca9052 #e2b13e #de7653');
const linen=paints('#ded8c5 #e7dfce #92a5ab #d5c1af #c3cbbf #d5cccc #6c7b8a #9c897c');

function gate(b,f,kind,key,h,fill){
  const n=f.length,base=u=>{const [x,,z]=f.point(u,0);return b.at(x,z);};
  const [lo,hi]=[base(0),base(n)],small=kind==='gate';
  const cover=small&&key%4!==0;
  const y=Math.max(lo,hi)+(cover?2.13:h+.158);
  for(const [u,t] of [[0,lo],[n,hi]]){
    const [x,,z]=f.point(u,0);
    post(b.solid,x,z,t-.138,y,.134,fill,true);
    post(b.fine,x,z,y-.113,y-.034,.174,cream,true);
  }
  if(cover){
    block(b.solid,f,-.28,n+.28,y-.042,y+.067,-.191,.191,fill);
    const p=f.point;
    for(const v of [-.25,.25])b.solid.quad(p(-.33,y+.047,v),p(n+.33,y+.047,v),p(n+.33,y+.186,0),p(-.33,y+.186,0),rough);
    // A narrow mailbox hangs next to the wicket.
    block(b.fine,f,n-.004,n+.242,y-.927,y-.612,.068,.159,green);
    plane(b.fine,f,n+.018,n+.22,y-.675,y-.648,.164,dark);
  }
  // The leaves swing into the garden. The shortest forecourts use
  // an open two-post portal instead of a leaf reaching into the porch.
  if(!small||!cover)return;
  const u=key%2?0:n,v=key%2?.092:-.092;
  const p=(w,t)=>f.point(u+v*w,(u?hi:lo)+t,-w);
  for(const t of [.26,h-.19])b.fine.quad(p(.06,t),p(.91,t),p(.91,t+.077),p(.06,t+.077),rough);
  for(let j=0;j<6;j++){
    const w=.082+j*.148;
    b.solid.quad(p(w,.12),p(w+.109,.12),p(w+.109,h),p(w,h),fill);
  }
}

function fence(b,[kind,key,[a,c]]){
  const f=wallFrame(a,c,0),p=f.point,
    picket=kind==='rail',face=picket||kind==='plank',
    n=f.length,count=Math.max(1,Math.ceil(n/(face?2.64:3.39)));
  const h=(face?.93:kind==='open'?.88:1.245)+.043*(key%4);
  const painted=colour[(key*7+3)%colour.length],wood=fencePalette[key%fencePalette.length];
  if(kind==='gate'||kind==='cart'){gate(b,f,kind,key,1.14,painted);return;}
  const rails=picket||kind==='open'||kind==='side'&&key%4===2;
  let prev;
  for(let i=0;i<=count;i++){
    const u=n*i/count,[x,,z]=p(u,0),y=b.at(x,z);
    post(b.solid,x,z,y-.13,y+h+.073,face?.104:.116,face?painted:wood,face);
    if(prev){
      const d=prev.u,low=prev.y;
      const band=(a,c,z,fill)=>b.solid.quad(p(d,low+a,z),p(u,y+a,z),p(u,y+c,z),p(d,low+c,z),fill);
      if(rails){
        for(const t of [h*.273,h*.759])band(t,t+.085,-.023,wood);
        if(picket){
          const m=Math.max(1,Math.round((u-d)/.179));
          for(let j=0;j<m;j++){
            const k=(j+.5)/m,s=d+(u-d)*k,Y=low+(y-low)*k;
            const v=Y+h-.038+((j+key)%5)*.006;
            b.solid.quad(p(s-.062,Y+.08,.033),p(s+.062,Y+.08,.033),p(s+.062,v,.033),p(s-.062,v,.033),painted);
            b.fine.face(p(s-.062,v,.033),p(s+.062,v,.033),p(s,v+.061,.033),painted);
          }
        }
      }else{
        const fill=face?painted:wood;
        b.board.quad(p(d,low+.052),p(u,y+.052),p(u,y+h),p(d,low+h),fill,
          [[d/2.18,0],[u/2.18,0],[u/2.18,h/2.18],[d/2.18,h/2.18]]);
        if(face)band(h-.026,h+.008,.04,rough);
      }
    }
    prev={y,u};
  }
}

// A low polygonal crown shared by shrubs, fruit trees and garden flowers.
function crown(batch,x,y,z,r,h,c,k,sides=6){
  const a=[x-r*.09,y+h,z],B=[x,y-h*.78,z];
  const make=i=>{
    const v=i*2*Math.PI/sides+k*.543,m=r*(.9+.058*((k+i)%4));
    return [x+m*Math.sin(v),y-.038*h+.075*h*((i+k)%3),z+m*Math.cos(v)];
  };
  let q=make(sides-1);
  for(let i=0;i<sides;i++){
    const p=make(i);
    batch.face(q,p,a,c);
    batch.face(p,q,B,c);
    q=p;
  }
}
function roundCrown(batch,x,y,z,r,h,fill,k){
  const apex=[x-.115*r,y+h,z+.086*r],base=[x+.04*r,y-h*.871,z];
  const q=(i,t)=>{
    const a=(i+.12*t)*Math.PI/3+(k*.441);
    const R=r*(.908+.055*((k+i)%4)-t*.16);
    return [x+Math.sin(a)*R,y+h*(t*.863-.40+.034*((k+3*i)%5)),z+Math.cos(a)*R];
  };
  let a=q(5,0),b=q(5,1);
  for(let i=0;i<6;i++){
    const c=q(i,0),d=q(i,1);
    batch.face(c,a,base,fill);
    batch.quad(a,c,d,b,fill);
    batch.face(b,d,apex,fill);
    a=c;b=d;
  }
}
const canopy=paints('#657e3e #63763e #8c9a4c #8d9c55 #9caa59 #68833d #586f42 #667746 #72833d #8b9650');
function grove(b,[x,z,h,k]){
  const y=b.at(x,z),birch=k%4===0,slim=k%5<=1;
  const r=(slim?.174:birch?.223:.275)*h;
  post(b.solid,x,z,y-.188,y+h*.677,.13+h*.012,birch?snow:bark);
  const t=slim?.411:.353;
  roundCrown(b.solid,x,y+h*(1.0-t),z,r,h*t,canopy[k%10],k);
  if(k%3===1){
    const d=k*.583;
    crown(b.solid,x+.648*r*Math.sin(d),y+h*.497,z+.648*r*Math.cos(d),r*.61,h*.23,canopy[(k+3)%10],k+1,5);
  }
}
function orchard(b,[x,z,h,k]){
  const y=b.at(x,z);
  if(h<2){
    roundCrown(b.solid,x,y+h*.425,z,h*.553,h*.62,foliage[k%8],k);
    crown(b.solid,x+.37*h,y+h*.282,z+.15*h,h*.399,h*.411,foliage[(k+1)%8],k+1);
    return;
  }
  post(b.solid,x,z,y-.134,y+h*.64,.136,bark);
  const r=h*.315;
  crown(b.solid,x,y+h*.698,z,r,h*.313,foliage[k%8],k,7);
  for(let i=0;i<3;i++){
    const u=k+i*2.094;
    const X=x+r*.638*Math.sin(u),Z=z+r*.638*Math.cos(u);
    crown(b.solid,X,y+h*(.508+.05*i),Z,r*.686,h*.272,foliage[(k+3*i)%8],k+i);
  }
}

function plot(b,[box,key]){
  const {l,w,xy}=axes(box),n=Math.max(2,Math.round(l/.857));
  patch(b.soil,b.at,box,soil[key%5],.057,3.25);
  const m=Math.ceil((w-.64)/2.96);
  for(let j=0;j<n;j++){
    const u=(j+.5)*l/n-l/2,fill=leaves[(key+Math.floor(j/2))%7],
      width=.289*(l/n),h=.138+((j+key)%3)*.026;
    let prev;
    for(let i=0;i<=m;i++){
      const v=(i/m-.5)*(w-.64);
      const point=(s,t)=>{const [x,z]=xy(u+s,v);return[x,b.at(x,z)+t,z];};
      const a=point(-width,.07),c=point(width,.07),t=point(0,h);
      if(prev){
        b.solid.quad(prev[0],a,t,prev[2],fill);
        b.solid.quad(prev[2],t,c,prev[1],fill);
      }
      prev=[a,c,t];
    }
  }
}
function flowers(b,box,k){
  const {l,xy}=axes(box);
  patch(b.soil,b.at,box,soil[k%5],.055,1.6);
  const n=Math.max(2,Math.round(l/.45));
  for(let i=0;i<n;i++){
    const [x,z]=xy(l*((i+.5)/n-.5),i%2?.13:-.113),h=.213+.049*((i+k*3)%5);
    const y=b.at(x,z);
    crown(b.fine,x,y+h*.456,z,.249,h*.63,leaves[(k+i*4)%7],k,4);
    crown(b.fine,x,y+h,z,.106,.087,petals[(Math.floor(i/2)+k)%7],k,4);
  }
}
function logpile(b,box,key){
  const [x,z,L,D]=box,y=b.at(x,z);
  const f=wall(box,0,y);
  block(b.solid,f,0,L,-.16,.857,-D,0,bark);
  for(let i=0;i<5;i++){
    const h=.063+i*.165;
    plane(b.solid,f,0,L,h,h+.145,.016,i%2?rough:umber);
    for(let j=0;j<15;j++){
      const u=L*(j+.5)/15,w=.077+.006*((j+i)%4),s=h+.083;
      b.fine.quad(f.point(u-w,s,.031),f.point(u,s+.07,.031),f.point(u+w,s,.031),f.point(u,s-.074,.031),j%3?lemon:ash);
    }
  }
  block(b.solid,f,-.1,L+.1,.854,.914,-D-.076,.061,key%3===0?grey:rough);
}
function laundry(b,box,k){
  const L=box[2],f=wall(box,0,0);
  const t=u=>{const [a,,c]=f.point(u,0);return b.at(a,c);};
  const a=t(0),c=t(L),p=(u,h,d=0)=>f.point(u,h+2.046+(c-a)*u/L+a,d);
  for(const u of [0,L])beam(b.solid,p(u,-2.348),p(u,.234),.096,.096,bark);
  beam(b.fine,p(0,0),p(L,0),.018,.017,tar);
  for(let i=0;i<6;i++){
    const u=.232+i*1.071,w=.927-(i%2)*.236,h=.774+.43*((i+k)%2);
    const [A,B,C,D]=[p(u,0),p(u+w,0),p(u+w,-h,.103),p(u,-h,.086)];
    const v=linen[(i+3*k)%linen.length];
    b.solid.quad(A,B,C,D,v);
    b.fine.quad(p(u,-h+.182,.102),p(u+w,-h+.182,.112),p(u+w,-h+.118,.121),p(u,-h+.118,.106),i%2?sage:pale);
    for(const j of [u+.048,u+w-.048])beam(b.fine,p(j,-.049,.042),p(j,.04,-.033),.023,.025,rough);
  }
}
export function homesteads(plan,region){
  for(const q of plan.fences)fence(region.cell(...q[2][0]),q);
  for(const q of plan.plots)plot(region.cell(...q[0]),q);
  for(const r of plan.trees)orchard(region.cell(...r),r);
  for(const r of plan.groves)grove(region.cell(...r),r);
  for(const [k,q,key] of plan.props){
    const b=region.cell(...q);
    if(k==='flowers')flowers(b,q,key);
    if(k==='woodpile')logpile(b,q,key);
    if(k==='bench')bench(b,q[0],q[1],q[4],sage);
    if(k==='line')laundry(b,q,key);
  }
}
