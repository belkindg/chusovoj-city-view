import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, trim, metal, shadow, light, steps } from './newtown_forms.js';

// Positions in the survey are fractions from the left of each photographed wall.
export const uAt=(f,t)=>f.length*(1-t);
export const ground=(c,f,u,d=0)=>{
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
};
export const patch=(c,f,u,y,w,h,color,d=.017)=>{
  // Irregular outlines left by replacement plaster under the eaves and sills.
  const p=(x,v)=>f.point(u+x*w,y+h*v,d),fill=paint(color);
  const corners=[[0,.1],[.14,0],[.36,.03],[.6,0],[.71,.08],[.98,.02],
    [.96,.55],[1,.77],[.87,.98],[.48,.94],[.34,1],[.03,.92],[.08,.6]];
  for(let i=0;i<corners.length;i++)c.b.face(p(.51,.49),p(...corners[i]),p(...corners[(i+1)%corners.length]),fill);
};

// Negative widths mark the original dark wooden frames. The small square
// openings between the kitchens have much higher sills and just one pane.
export function bay(c,f,t,width,y,h=1.5,lintel=false,depth=0){
  const u=uAt(f,t),w=Math.abs(width),small=w<.85;
  const casing=width<0?(small?'#695041':'#775442'):trim;
  const n=small?1:w>=1.67?3:2;
  light(c,f,u,small?y+h-.81:y,w,small?.81:h,n,Math.round(u*4+y*13),casing,depth,width<0||w>=1.9);
  if(lintel)plane(c.b,f,u-w/2-.17,u+w/2+.17,y+h+.021,y+h+.19,depth+.049,trim);
}
export function row(c,f,xx,widths,y,h,lintel=false){
  xx.forEach((x,i)=>{if(widths[i])bay(c,f,x,widths[i],y,h,lintel);});
}

export function hood(c,f,u,y,w,d=0,style='slate'){
  // Shallow curved roll over the doors on Mira. Other buildings have flat
  // corrugated sheets on two projecting elbows.
  const b=c.b,arc=style==='red'||style==='zinc',l=arc?10:1;
  const roof=style==='red'?'#a53737':style==='zinc'?'#767878':style==='wood'?'#665649':'#b5b2a8';
  const reach=style==='wood'?1.2:arc?1.68:1.35;
  function edge(t,z){
    const h=arc?.38*Math.sin(Math.PI*t):.27*(1-z);
    return f.point(u+(t-.5)*w,y+h,d+z*reach);
  }
  for(let i=0;i<l;i++){
    const k=i/l,j=(i+1)/l;
    b.quad(edge(k,0),edge(j,0),edge(j,1),edge(k,1),paint(roof));
    beam(b,edge(k,1),edge(j,1),.048,.064,tone(roof,.76));
  }
  c.detail(n=>{
    const supports=paint(style==='red'?'#812c28':'#524338');
    for(const t of [.075,.925]){
      const x=u+(t-.5)*w;
      beam(n,f.point(x,y-.7,d+.04),edge(t,.88),.05,.055,supports);
      beam(n,edge(t,0),edge(t,1),.075,.074,supports);
    }
    if(!arc)for(let i=.1;i<w;i+=.126)beam(n,edge(i/w,0),edge(i/w,1),.019,.023,tone(roof,.77));
  });
}

export function door(c,f,t,color,style='slate',width=1.18,d=0,run=.72,lift=.14){
  const u=uAt(f,t),l=u-width/2,r=u+width/2;
  let y=-Infinity;
  for(const x of [l-.25,u,r+.25])for(const z of [.05,run])y=Math.max(y,ground(c,f,x,d+z));
  y+=lift;
  const top=y+2.06;
  block(c.b,f,l-.094,r+.094,y-.08,top+.114,d-.032,d+.075,shadow);
  plane(c.b,f,l,r,y+.03,top,d+.098,paint(color));
  steps(c,f,u,y,width+.43,d,run,lift>.45);
  if(style)hood(c,f,u,top+.12,style==='slate'?2.81:2.02,d,style);
  c.detail(b=>{
    const center=width>1.28?u-.04:r-.19;
    if(width>1.28)plane(b,f,u-.016,u+.016,y,top,d+.114,tone(color,.57));
    block(b,f,center-.03,center+.03,y+.81,y+1.07,d+.099,d+.16,metal);
    plane(b,f,r-.39,r-.13,y+.22,y+.278,d+.12,tone(color,.57));
  });
  return y;
}

export function balcony(c,f,t,y,w,green=false){
  const u=uAt(f,t),l=u-w/2,r=u+w/2;
  const steel=paint(green?'#35695b':'#5a483e'),p=f.point;
  block(c.b,f,l,r,y-.16,y,.01,1.01,paint('#80786b'));
  for(const h of [y+.08,y+.93])beam(c.b,p(l,h,.956),p(r,h,.956),.051,.047,steel);
  for(const x of [l+.05,r-.05]){
    beam(c.b,p(x,y,.96),p(x,y+.95,.96),.056,.058,steel);
    beam(c.b,p(x,y+.93,.03),p(x,y+.93,.96),.045,.049,steel);
    beam(c.b,p(x,y-.68,.01),p(x,y-.15,.88),.086,.11,steel);
  }
  c.detail(b=>{
    for(let x=l+.24;x<r-.08;x+=.194)beam(b,p(x,y,.956),p(x,y+.91,.956),.025,.025,steel);
    for(const x of [l+.05,r-.05])for(let i=1;i<5;i++)beam(b,p(x,y,.19*i),p(x,y+.93,.19*i),.026,.026,steel);
  });
}

export function dish(c,f,u,y,r=.32,depth=.4,tilt=.16){
  c.detail(b=>{
    const anchor=f.point(u,y-.19,depth-.38);
    const point=(a,q,z)=>f.point(u+r*q*Math.cos(a),y+r*q*Math.sin(a),depth+z-r*q*tilt*Math.sin(a));
    const mid=point(0,0,0),arm=point(0,0,.84*r);
    const fill=paint('#dbd8cb');
    beam(b,anchor,mid,.066,.065,metal);
    for(let i=0;i<13;i++){
      const a=i*Math.PI*2/13,g=(i+1)*Math.PI*2/13;
      b.face(mid,point(a,1,r*.19),point(g,1,r*.19),fill);
    }
    beam(b,point(-1.48,1,r*.17),arm,.03,.03,metal);
    beam(b,arm,point(0,0,r*.94),.072,.072,shadow);
  });
}

export function stack(c,f,t,eave,rise,width,inset=2.7,hip=0,col='#c8c2ac',w=.64,extra=1.12,thick=.57){
  const u=uAt(f,t);
  const slope=Math.min((inset+.31)/(width/2+.31),hip?(Math.min(u,f.length-u)+.31)/(hip+.31):1);
  const base=eave+rise*slope,top=base+extra;
  const l=u-w/2,r=u+w/2,near=-inset+thick/2,back=near-thick;
  block(c.b,f,l,r,base-.72,top,back,near,paint(col));
  block(c.b,f,l-.04,r+.04,top-.09,top+.03,back-.04,near+.04,tone(col,.61));
  c.detail(b=>{
    block(b,f,l+.065,r-.065,top+.03,top+.051,back+.05,near-.05,shadow);
    for(let y=base+.12;y<top-.1;y+=.16)plane(b,f,l,r,y,y+.014,near+.016,tone(col,.76));
  });
}

export function dormer(c,f,t,eave,rise,width,color,w=2.48,front=1.7){
  const u=uAt(f,t),slope=(rise+.055)/(width*.5+.3),low=eave+slope*(front+.3)-.15;
  const p=(x,y,d)=>f.point(u+x,low+y,-front-d);
  const peak=w*.29,run=peak/slope;
  const left=p(-w/2,0,0),right=p(w/2,0,0),ridge=p(0,peak,0),back=p(0,peak,run);
  c.b.face(left,right,ridge,shadow);
  for(const tip of [left,right]){
    c.b.face(tip,ridge,back,paint(color));
    beam(c.b,tip,ridge,.084,.081,tone(color,1.32));
  }
  c.detail(b=>{
    for(let j=1;j<5;j++){
      const a=w*(.46-j*.074);
      beam(b,p(-a,j*peak/6,-.03),p(a,j*peak/6,-.03),.055,.062,paint('#786151'));
    }
  });
}