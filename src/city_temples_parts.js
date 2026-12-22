// Timber churches in Chusovoy. Distances are in metres, measured along the
// longitudinal axis. East is toward the altar, the porch faces west.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint as C,tone,frames,solid,xz,levels,rect} from './newtown_forms.js';

export const cream=C('#f1ede1'),snow=C('#eef1e9'),blue=C('#87badb'),deep=C('#38555b'),
  green=C('#529479'),pine=C('#396e60'),edge=C('#475657'),sash=C('#9b623a'),
  timber=C('#d58d4f'),log=C('#ba743e'),dark=C('#794430'),red=C('#a9413c'),
  wine=C('#78303a'),gold=C('#d7a443'),bronze=C('#87592a'),brass=C('#c79245'),
  cobble=C('#726f64'),brick=C('#a05839'),glass=C('#405256');
const PI=Math.PI;

// X follows the mapped long walls. The vertical reference stays horizontal
// across the whole building, including the altar.
export function site(c,r,origin,dir){
  const [X,Z]=origin,n=Math.hypot(...dir),u=dir[0]/n,v=dir[1]/n;
  const y=levels(c.at,r).base;
  const P=(x,z,h=0)=>[X+u*x-v*z,y+h,Z+v*x+u*z];
  const flat=(x,z)=>xz(P(x,z));
  const h=(x,z)=>c.at(...flat(x,z))-y;
  const F=(a,b,l,r)=>wallFrame(flat(a,b),flat(l,r),y);
  const face=F(0,0,1,0);
  const box=(a,b,l,r,j,k,color,batch=c.b)=>block(batch,face,a,b,j,k,-r,-l,color);
  const stop=(a,b,l,r)=>c.collision.insert([rect(P,a,b,l,r)]);
  return {c,y,P,flat,F,box,h,stop};
}

export function panels(site,outline,top,bottom,color,base=cobble,mode='clapboard'){
  const {c,y}=site;
  const walls=solid(c,outline,y,top,color,'plaster',bottom,base);
  for(const f of walls){
    // Horizontal board cut lines, corner boards, and the rounded ends of
    // the logs on the two smaller buildings.
    const logs=mode==='logs',white=mode==='clapboard',pitch=logs?.255:.177;
    if(white||mode==='planks'){
      const trim=white?blue:log;
      block(c.b,f,-.045,.141,bottom-.056,top,.005,.08,trim);
      block(c.b,f,f.length-.14,f.length+.04,bottom-.056,top,.005,.08,trim);
    }
    block(c.b,f,-.025,f.length+.025,bottom-.07,bottom+.036,-.015,.092,tone(base,1.21));
    c.detail(n=>{
      const shade=tone(color,logs?.9:white?.84:.77),pale=tone(color,1.09);
      for(let h=bottom+pitch;h<top-.036;h+=pitch){
        if(logs){
          const pt=(s,dy,d)=>f.point(s,h+dy,d);
          n.quad(pt(-.166,-pitch,.005),pt(f.length+.166,-pitch,.005),pt(f.length+.166,-pitch*.48,.076),pt(-.166,-pitch*.48,.076),shade);
          n.quad(pt(-.166,-pitch*.48,.076),pt(f.length+.166,-pitch*.48,.076),pt(f.length+.166,0,.005),pt(-.166,0,.005),pale);
          for(const k of [-.166,f.length+.166]){
            const end=(i)=>pt(k,-pitch*.5+.124*Math.sin(i*PI/4),-.037+.118*Math.cos(i*PI/4));
            for(let i=0;i<8;i++)n.face(pt(k,-pitch*.5,-.037),end(i),end(i+1),timber);
          }
        }else plane(n,f,0,f.length,h-.012,h+.004,.008,shade);
      }
    });
  }
  return walls;
}

export function house(s,a,b,l,r,top,bottom,color,base,mode){
  return panels(s,rect(s.P,a,b,l,r),top,bottom,color,base,mode);
}

// Standing seams continue through the changes of pitch. Profile vertices
// are pairs of transverse offset and height, ordered across the ridge.
export function tent(s,a,b,profile,color,front,over=.36,bar=.17){
  const {c,P}=s,L=a-over,R=b+over;
  const shade=tone(color,.78);
  for(let i=1;i<profile.length;i++){
    const [l,h]=profile[i-1],[r,g]=profile[i];
    c.b.quad(P(L,l,h),P(R,l,h),P(R,r,g),P(L,r,g),color);
    for(const x of [L,R])beam(c.b,P(x,l,h),P(x,r,g),.135,bar,shade);
    for(const x of [a,b]){
      const base=profile[0][1]-.02;
      if(h>base)c.b.face(P(x,l,h),P(x,r,g),P(x,l,base),front);
      if(g>base)c.b.face(P(x,r,g),P(x,r,base),P(x,l,base),front);
      if(g>h+.12||h>g+.12)c.detail(n=>{
        for(let y=base+.18;y<Math.max(h,g)-.08;y+=.18){
          const z=l+(r-l)*(y-h)/(g-h);
          const far=h>g?l:r,start=Math.min(Math.max(l,z),r),q=x+(x===a?-.01:.01);
          if(Math.abs(far-start)>.03)beam(n,P(q,start,y),P(q,far,y),.012,.013,tone(front,.78));
        }
      });
    }
    beam(c.b,P(L,l,h),P(R,l,h),.09,bar*.65,shade);
    c.detail(n=>{
      const seam=tone(color,1.09);
      for(let x=L+.44;x<R-.09;x+=.54)beam(n,P(x,l,h+.013),P(x,r,g+.013),.031,.044,seam);
    });
  }
  const [r,h]=profile[profile.length-1];
  beam(c.b,P(L,r,h),P(R,r,h),.09,bar*.65,shade);
}

export function taper(s,a,b,l,r,j,k,y,h,color){
  const {P,c}=s;
  const ring=(A,B,L,R,Y)=>[P(A,L,Y),P(B,L,Y),P(B,R,Y),P(A,R,Y)];
  const low=ring(a,b,l,r,y),high=ring(a+j,b-j,l+k,r-k,h);
  for(let i=0;i<4;i++){
    const m=(i+1)%4;
    if(j*2===b-a&&i%2===0||k*2===r-l&&i%2===1)c.b.face(low[i],low[m],high[i],color);
    else c.b.quad(low[i],low[m],high[m],high[i],color);
    beam(c.b,low[i],low[m],.114,.132,tone(color,.82));
    beam(c.b,low[i],high[i],.061,.061,tone(color,1.13));
  }
}

export function cross(batch,point,scale=1,color=gold,w=.072){
  for(const [a,y,b,h]of [[0,0,0,1.94],[-.49,1.19,.49,1.19],[-.27,1.59,.27,1.59],[-.262,.41,.262,.74]]){
    beam(batch,point(a*scale,y*scale),point(b*scale,h*scale),w*scale,w*scale,color);
  }
}

// Raised seam between the dome sheets and a turned base below the cross.
// The blue and gilded domes have different profiles, especially at the neck.
export function onion(c,[x,y,z],radius,top,blueDome=false,orient=[0,1]){
  const col=blueDome?C('#4b90ad'):gold;
  const profile=blueDome?
    [[0,.53],[.107,.61],[.33,.865],[.63,1],[.99,.94],[1.27,.705],[1.52,.35],[1.79,.119]]:
    [[0,.48],[.15,.56],[.332,.818],[.666,1],[.91,.964],[1.15,.805],[1.421,.462],[1.761,.165],[1.859,.098]];
  const ring=(i,k)=>{
    const [h,r]=profile[i],t=k*PI/8;
    return [x+radius*r*Math.cos(t),y+radius*h,z+radius*r*Math.sin(t)];
  };
  shell(c.b,x,z,y-.16,y+.09,radius*.58,radius*.58,bronze,12);
  for(let i=1;i<profile.length;i++){
    for(let k=0;k<16;k++){
      const shade=[0,.62,.68,.87,1.19,1.4,1.2,1.08,.89][i]*(k%4===2?1.24:1);
      c.b.quad(ring(i-1,k),ring(i-1,k+1),ring(i,k+1),ring(i,k),tone(col,shade));
    }
  }
  const base=y+profile[profile.length-1][0]*radius;
  shell(c.b,x,z,base-.021,base+.138,radius*.132,radius*.1,bronze,9);
  shell(c.b,x,z,base+.128,base+.239,radius*.1,radius*.154,gold,9);
  shell(c.b,x,z,base+.239,base+.329,radius*.154,radius*.053,gold,9);
  const point=(u,h)=>[x+orient[0]*u,base+.28+h,z+orient[1]*u];
  cross(c.b,point,top,bronze,.1);
  cross(c.b,(u,h)=>{const [a,b,d]=point(u,h);return [a-orient[1]*.046,b,d+orient[0]*.046];},top,gold,.062);
}

export function bell(b,[x,y,z],r){
  const rings=[[0,.15],[.17,.23],[.23,.52],[.32,.61],[.72,.69],[1.014,.79],[1.16,1],[1.28,1]];
  for(let i=1;i<rings.length;i++){
    const [a,l]=rings[i-1],[h,k]=rings[i];
    shell(b,x,z,y-r*a,y-r*h,r*l,r*k,i%3===1?brass:bronze,10);
  }
  shell(b,x,z,y-1.27*r,y-1.355*r,r,r*.83,brass,10);
  shell(b,x,z,y-.19*r,y-1.42*r,r*.063,r*.071,edge,6);
  shell(b,x,z,y-1.396*r,y-1.6*r,r*.166,r*.094,bronze,8);
}

// Polygonal carved oak window surrounds and the matching attic lights.
export function carved(c,f,u,sill,width,height,door=false,depth=.091){
  const h=height*(door?.101:.249),w=width*.226,top=sill+height;
  const polygon=(a,v,d,col)=>{
    const l=u-width/2-a,r=u+width/2+a,y=sill-a;
    plane(c.b,f,l,r,y,top-h+v,d,col);
    c.b.quad(f.point(l,top-h+v,d),f.point(r,top-h+v,d),f.point(r-w,top+v,d),f.point(l+w,top+v,d),col);
  };
  polygon(.161,.16,depth,dark);
  polygon(.094,.098,depth+.036,door?sash:log);
  polygon(0,0,depth+.06,door?C('#85472d'):glass);
  const r=width/2;
  if(door){
    const c0=C('#64351f');
    for(const k of [-1,1])for(const t of [.28,.74]){
      const x=u+k*width*.221,y=sill+height*t;
      plane(c.b,f,x-width*.167,x+width*.167,y-height*.164,y+height*.164,depth+.072,c0);
      plane(c.b,f,x-width*.14,x+width*.14,y-height*.143,y+height*.143,depth+.081,sash);
    }
    block(c.b,f,u-.028,u+.028,sill,top,depth+.064,depth+.09,dark);
    block(c.b,f,u+.085,u+.138,sill+.893,sill+1.129,depth+.091,depth+.187,gold);
    return;
  }
  const t=depth+.09,frame=C('#cb965e');
  plane(c.b,f,u-.033,u+.033,sill,top,t,frame);
  plane(c.b,f,u-r,u+r,top-h-.06,top-h+.018,t,frame);
  c.detail(n=>{
    block(n,f,u-r-.134,u+r+.134,sill-.12,sill-.024,t-.05,t+.082,sash);
    if(height>1.61)plane(n,f,u-r,u+r,sill+.61,sill+.651,t+.018,sash);
  });
}

// Circular fanlight over the Russian timber arch.
export function fan(b,f,u,y,r,rise,d,col){
  const p=t=>f.point(u+r*Math.cos(t),y+rise*Math.sin(t),d);
  for(let i=0;i<16;i++)b.face(f.point(u,y,d),p(PI*i/16),p(PI*(i+1)/16),col);
}
export function tracery(c,f,u,y,r,rise,d,shade){
  const A=f.point(u,y,d);
  for(let i=1;i<12;i++){
    const t=i*PI/12;
    beam(c.b,A,f.point(u+r*Math.cos(t),y+rise*Math.sin(t),d),.034,.042,shade);
  }
  fan(c.b,f,u,y,r*.2,rise*.2,d+.012,shade);
  fan(c.b,f,u,y,r*.151,rise*.151,d+.024,deep);
}

// A log-built porch has a raised ogee along its ridge. Build the two
// curved sheets as a swept cross-section, leaving the carved end exposed.
export function ogee(c,f,u,base,radius,back,front,color=red,face=timber){
  const section=[[1.26,0],[.69,.418],[.765,.662],[.742,.87],[.596,1.069],[.219,1.279],[0,1.493]];
  const pt=(a,y,d)=>f.point(u+a*radius,base+y*radius,d);
  for(const k of [-1,1])for(let i=1;i<section.length;i++){
    const [a,g]=section[i-1],[b,h]=section[i];
    c.b.quad(pt(a*k,g,back),pt(b*k,h,back),pt(b*k,h,front),pt(a*k,g,front),color);
    for(const d of [front-.026,back+.02]){
      c.b.quad(pt(a*k,g,d),pt(b*k,h,d),pt(0,h,d),pt(0,g,d),face);
    }
    beam(c.b,pt(a*k,g,front),pt(b*k,h,front),.101,.111,face===timber?log:wine);
  }
  if(face!==timber)return;
  c.detail(n=>{
    for(let i=1;i<section.length;i++){
      const [a,g]=section[i-1],[b,h]=section[i];
      for(let v=g+.046;v<h;v+=.11){
        const r=a+(b-a)*(v-g)/(h-g);
        beam(n,pt(-r,v,front-.012),pt(r,v,front-.012),.016,.018,sash);
      }
    }
  });
}

export function flight(c,f,u,top,w,run=.83,col=C('#89786c'),rail=false){
  const {b}=c,l=u-w/2,r=u+w/2,H=f.point(0,0)[1];
  const at=d=>c.at(...xz(f.point(u,0,d)))-H;
  const count=Math.max(1,Math.round((top-at(run))/.164)),tread=.314;
  const end=run+(count-1)*tread,drop=(top-at(end)-.032)/count;
  for(let i=0;i<count;i++){
    const start=i?run+(i-1)*tread:-.02,d=run+i*tread;
    block(b,f,l,r,Math.min(-.67,at(d)-.34),top-drop*i,start,d,i%2?tone(col,.94):col);
    block(b,f,l-.03,r+.03,top-drop*i-.042,top-drop*i,d-.021,d+.029,tone(col,1.18));
  }
  c.collision.flight(f,l,r,run,tread,top,drop,count);
  if(!rail)return;
  for(const sign of [-1,1]){
    const x=u+sign*w*.49;
    const p=(i,h)=>f.point(x,top-i*drop+h,run+i*tread);
    const rail=C('#6eaaa2');
    beam(b,f.point(x,top+.89),p(0,.89),.058,.067,rail);
    beam(b,f.point(x,top-.05),f.point(x,top+.89),.06,.06,rail);
    for(const h of [.19,.89])beam(b,p(0,h),p(count-1,h),.063,.067,rail);
    for(let i=0;i<count;i+=2){
      beam(b,p(i,-.05),p(i,.891),.048,.048,rail);
      for(const q of [.16,.84]){
        const j=Math.min(count-1,i+2);
        beam(b,p(i,q),p(j,1-q),.031,.031,rail);
      }
    }
    beam(b,p(count-1,-.06),p(count-1,.89),.053,.053,rail);
    const base=at(end)-.11;
    for(const x0 of [x+sign*.047,x+sign*.2]){
      const A=t=>f.point(x0,base,t);
      b.quad(A(0),A(run),f.point(x0,top,run),f.point(x0,top),brick);
      b.quad(A(run),A(end),f.point(x0,top-(count-1)*drop,end),f.point(x0,top,run),brick);
    }
    beam(b,f.point(x+sign*.124,top),f.point(x+sign*.124,top,run),.166,.063,brick);
    beam(b,f.point(x+sign*.124,top,run),f.point(x+sign*.124,top-(count-1)*drop,end),.166,.063,brick);
  }
}
