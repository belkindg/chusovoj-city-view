// Лямино. Раскладки проёмов заданы с улицы слева направо.
// У wallFrame положительное направление идёт справа налево.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { gable, levels, light, paint, pad, rect, solid, tone } from './newtown_forms.js';

export const iron=paint('#4a4741'), chalk=paint('#eae5d3'), dark=paint('#33302b');
export const pos=(f,t)=>f.length*(1-t);
export const plot=(f,l,r,a,b)=>rect((u,d)=>f.point(u,0,d),l,r,a,b);
export const strip=(c,f,l,r,a,b,col='#ab9d85',lift=.049)=>pad(c,plot(f,l,r,a,b),col,lift);
export function shell(c,ring,top,color,finish='plaster',cap=.48,base='#847568'){
  const h=levels(c.at,ring);
  const y=Math.max(h.mean-.08,h.hi-.25);
  return {ring,y,top,color,fs:solid(c,ring,y,top,color,finish,cap,base)};
}

// A single ridge follows the long edge, including the shallow returns of the
// three recessed rear elevations. The notch itself stays open at ground level.
export function roof(c,s,col,rise,hip,flues=0,axis,plan=s.ring){
  const {y,top,color}=s,edges=plan.map((p,i)=>Math.hypot(p[0]-plan[(i+1)%4][0],p[1]-plan[(i+1)%4][1]));
  const side=axis??(edges[0]>edges[1]?0:1);
  gable(c,plan,y,top,rise,col,color,side,hip,.43);
  const a=plan[side],b=plan[(side+1)%4],e=plan[(side+3)%4],d=plan[(side+2)%4];
  const start=[(a[0]+e[0])*.5,(a[1]+e[1])*.5],end=[(b[0]+d[0])*.5,(b[1]+d[1])*.5];
  const t0=hip/edges[side],axisLength=edges[side];
  for(let j=0;j<flues;j++){
    const u=t0+(1-2*t0)*(j+.36)/(flues-.28);
    const x=start[0]+(end[0]-start[0])*u,z=start[1]+(end[1]-start[1])*u;
    const h=y+top+rise+.58+(j%3)*.13;
    const w=flues>1?.39:.29;
    beam(c.b,[x,h-1.54,z],[x,h,z],w,w,paint(j%3===1?'#b99a83':'#a39281'));
    beam(c.b,[x,h-.079,z],[x,h+.038,z],w+.12,w+.12,iron);
  }
  for(const f of s.fs){
    if(f.length<2)continue;
    block(c.b,f,-.04,f.length+.04,top-.15,top+.03,-.04,.106,tone(color,.76));
  }
  if(flues>2&&axisLength>22)c.detail(n=>{
    const x=start[0]*.57+end[0]*.43,z=start[1]*.57+end[1]*.43,h=y+top+rise;
    beam(n,[x,h-.15,z],[x,h+1.71,z],.028,.028,iron);
    for(let j=0;j<2;j++)beam(n,[x-.48,h+1.67-j*.21,z],[x+.48,h+1.67-j*.21,z],.027,.027,iron);
  });
}

// Front gables over the stair bays of No. 7 and the Musinskaya pair. Smaller
// dormers on the brick houses stand further back on the slope, with a louvre.
export function dormer(c,f,u,top,color,slope,wide=0){
  const a=wide||.99,front=wide?.553:-.92,back=wide?-5.15:-4.9;
  const e=top+(wide?-.118:1.13),h=e+(wide?1.94:.67),p=f.point;
  const timber=paint(color),slate=paint(slope);
  if(!wide)plane(c.b,f,u-a,u+a,top+.07,e,front,timber);
  c.b.face(p(u-a,e,front),p(u+a,e,front),p(u,h,front),timber);
  for(const s of [-1,1]){
    const edge=u+s*(a+.1);
    c.b.quad(p(u,h+.06,front+.17),p(edge,e,front+.17),p(edge,e,back),p(u,h+.06,back),slate);
    beam(c.b,p(u,h+.06,front+.17),p(edge,e,front+.17),.115,.137,tone(slate,.68));
    if(!wide)c.b.quad(p(u+s*a,top,front),p(u+s*a,e,front),p(u+s*a,e,back),p(u+s*a,top,back),timber);
  }
  const t=top+(wide?.5:.67);
  plane(c.b,f,u-.52,u+.52,t,t+.67,front+.03,dark);
  c.detail(b=>{
    for(let j=0;j<5;j++)plane(b,f,u-.5,u+.5,t+.02+j*.13,t+.081+j*.13,front+.05,paint('#686059'));
    block(b,f,u-.61,u+.61,t-.08,t,front,front+.18,tone(timber,.82));
  });
}

export function joinery(c,f,top,tint,pattern='board'){
  const color=paint(tint),end=pattern==='log';
  c.detail(b=>{
    if(pattern==='board'){
      for(let i=.13,j=0;i<f.length;i+=.213,j++){
        const shade=tone(color,[.87,1.13,.83,1.07,.94][j%5]);
        plane(b,f,i-.108,Math.min(f.length,i+.099),.35,top-.16,.012,shade);
      }
    }else{
      const pitch=end?.253:.171;
      for(let i=.36,j=0;i<top-.18;i+=pitch,j++){
        plane(b,f,0,f.length,i,i+pitch*.83,.012,tone(color,[1.11,.97,1.03,.92][j%4]));
        plane(b,f,0,f.length,i+pitch*.83,i+pitch,.014,tone(color,end?.53:.73));
        if(end)block(b,f,-.11,.116,i+.014,i+pitch-.014,-.13,.123,tone(color,.88));
      }
    }
    for(const u of [.061,f.length-.061])block(b,f,u-.058,u+.058,.33,top-.112,.02,.105,tone(color,1.31));
  });
}

export function pane(c,f,u,bottom,w,h,k,trim=chalk,sashes=2,arch=false){
  light(c,f,u,bottom,w,h,sashes,k,trim,0,arch);
}
export function carving(c,f,u,y,w,h,trim,accent){
  const a=u-w*.5-.1,r=u+w*.5+.1,col=paint(trim),ink=paint(accent),p=f.point;
  c.detail(b=>{
    for(const x of [a,r]){
      block(b,f,x-.063,x+.063,y-.18,y+h+.141,.028,.118,col);
      b.face(p(x-.072,y-.18,.116),p(x+.072,y-.18,.116),p(x,y-.276,.116),col);
    }
    block(b,f,a-.14,r+.14,y+h+.065,y+h+.205,.017,.162,col);
    block(b,f,a-.19,r+.19,y+h+.21,y+h+.284,.025,.218,ink);
    for(let i=0;i<7;i++){
      const x=a+(r-a)*i/6;
      b.face(p(x-.089,y+h+.28,.164),p(x+.089,y+h+.28,.164),p(x,y+h+(i===3?.455:.37),.164),col);
    }
    block(b,f,a-.074,r+.074,y-.157,y-.083,.032,.13,ink);
  });
}

export function rail(c,f,u,width,y,mode='open',tint='#695c4c'){
  const a=u-width/2,r=u+width/2,p=f.point,depth=1.06;
  const metal=paint(tint),slab=paint('#928778');
  block(c.b,f,a-.057,r+.057,y-.143,y,-.045,depth+.04,slab);
  for(const x of [a,r]){
    beam(c.b,p(x,y,.014),p(x,y-.015,depth),.05,.051,metal);
    beam(c.b,p(x,y-.57,.025),p(x,y-.135,depth-.15),.067,.08,iron);
    beam(c.b,p(x,y,depth),p(x,y+.99,depth),.065,.064,metal);
    beam(c.b,p(x,y+.99,.01),p(x,y+.99,depth),.057,.057,metal);
    if(mode!=='open')c.b.quad(p(x,y,0),p(x,y,depth),p(x,y+.94,depth),p(x,y+.94,0),tone(metal,.84));
  }
  if(mode!=='open')plane(c.b,f,a,r,y+.012,y+.93,depth,metal);
  block(c.b,f,a-.034,r+.034,y+.932,y+1.01,depth-.067,depth+.04,iron);
  if(mode==='glass'){
    block(c.b,f,a,r,y+.967,y+2.42,.02,depth-.045,paint('#526162'));
    block(c.b,f,a-.109,r+.109,y+2.39,y+2.5,-.04,depth+.14,paint('#71716a'));
  }
  c.detail(b=>{
    const n=Math.ceil(width/.152);
    for(let i=1;i<n;i++){
      const x=a+width*i/n;
      plane(b,f,x-.017,x+.017,y+.024,y+.951,depth+.017,mode==='open'?metal:tone(metal,.72));
    }
    if(mode==='open'){
      for(const x of [a,r])for(let j=1;j<7;j++)beam(b,p(x,y,.15*j),p(x,y+.966,.15*j),.033,.032,metal);
      block(b,f,a,r,y+.108,y+.147,depth-.044,depth+.016,metal);
    }
    if(mode==='glass'){
      const n=Math.max(3,Math.ceil(width/.72));
      for(let j=0;j<=n;j++){
        const x=a+j*width/n;
        block(b,f,x-.027,x+.027,y+.98,y+2.41,depth-.074,depth+.021,chalk);
      }
      plane(b,f,a,r,y+2.016,y+2.066,depth,chalk);
    }
  });
}

export function dish(c,f,u,y,size=.39){
  c.detail(b=>{
    const p=f.point,centre=p(u,y,.44);
    beam(b,p(u,y-.31,.03),centre,.072,.072,iron);
    const rim=t=>p(u+Math.cos(t)*size,y+Math.sin(t)*size,.48-Math.sin(t)*.13);
    for(let j=0;j<12;j++)b.face(centre,rim(j*Math.PI/6),rim((j+1)*Math.PI/6),chalk);
    beam(b,p(u,y-.3,.56),p(u,y-.14,.86),.029,.029,iron);
  });
}
