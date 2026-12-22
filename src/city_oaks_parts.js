// Geometry shared by the seven surveyed lots. u follows the measured wall,
// depth is positive towards the observer. Heights are relative to each house.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, xz, mix, pad, rect, light } from './newtown_forms.js';

export const milk=paint('#f0ebdd'),shade=paint('#373636'),rust=paint('#784c3e'),iron=paint('#513a32');
export const plot=(f,l,r,a,b)=>rect((u,d)=>f.point(u,0,d),l,r,a,b);
export function occupy(c,f,l,r,a,b){
  const points=plot(f,l,r,a,b);
  c.collision.insert([points]);
  return points;
}
export function frame(f,l,r,d){
  return wallFrame(xz(f.point(l,0,d)),xz(f.point(r,0,d)),f.point(0,0)[1]);
}
export function ground(c,f,u,d=0){
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}
export function pave(c,f,l,r,a,b,col='#b0a38e',lift=.059){
  pad(c,plot(f,l,r,a,b),col,lift);
}
export function strip(b,f,a,y,u,v,d,w,col){
  const t=Math.atan2(v-y,u-a),du=Math.sin(t)*w/2,dv=-Math.cos(t)*w/2;
  b.quad(f.point(a+du,y+dv,d),f.point(a-du,y-dv,d),f.point(u-du,v-dv,d),f.point(u+du,v+dv,d),paint(col));
}
export function spiral(b,f,u,y,d,sx,sy,col){
  const p=i=>[u+sx*(1-i/18)*Math.cos(i*.461),y+sy*(1-i/18)*Math.sin(i*.461)];
  for(let i=0;i<17;i++)strip(b,f,...p(i),...p(i+1),d,.018,col);
}
export function boards(c,f,l,r,low,high,col,style='vertical',step=.164,d=0){
  const dark=tone(col,.67),bright=tone(col,1.16);
  c.detail(b=>{
    if(style==='logs'){
      const n=Math.ceil((high-low)/step),h=(high-low)/n;
      for(let i=0;i<n;i++){
        const y=low+h*(i+.5);
        const p=(x,j)=>f.point(x,y+h*.5*Math.sin(j*Math.PI/4),d+.004+.055*Math.cos(j*Math.PI/4));
        for(let j=-2;j<2;j++)
          b.quad(p(l,j),p(r,j),p(r,j+1),p(l,j+1),tone(col,[.68,.9,1.05,1.21][j+2]*(.967+.072*Math.cos(i*13))));
      }
    }else if(style==='horizontal'){
      for(let y=low+step;y<high-.02;y+=step){
        plane(b,f,l,r,y-.012,y,d+.007,dark);
        plane(b,f,l,r,y,y+.011,d+.008,bright);
      }
    }else if(style==='vertical'){
      for(let x=l+step;x<r-.02;x+=step){
        plane(b,f,x-.01,x,low,high,d+.009,dark);
        plane(b,f,x,x+.011,low,high,d+.008,bright);
      }
    }else{
      const count=Math.max(1,Math.round((r-l)/1.14)),dx=(r-l)/count;
      for(let i=0;i<count;i++){
        const pos=i%2?1:-1,a=l+(i+(pos<0?1:0))*dx;
        plane(b,f,l+i*dx,l+(i+1)*dx,low,high,d+.007,tone(col,i%2 ? .919 : 1.07));
        for(let t=low-dx;t<high;t+=step){
          const x=Math.max(0,low-t),z=Math.min(dx,high-t);
          strip(b,f,a+x*pos,t+x,a+z*pos,t+z,d+.015,.014,dark);
        }
      }
    }
  });
}

// Exposed log ends on the return walls and wooden balcony supports.
export function logEnds(c,f,x,lo,hi,d,step,col,radius=.094){
  const n=Math.ceil((hi-lo)/step),h=(hi-lo)/n;
  c.detail(b=>{
    for(let i=0;i<n;i++){
      const y=lo+h*(i+.5),front=d+.133+.029*(i%2);
      const p=(j,v)=>f.point(x+radius*Math.cos(j*Math.PI/4),y+h*.494*Math.sin(j*Math.PI/4),v);
      for(let j=0;j<8;j++){
        b.face(f.point(x,y,front),p(j,front),p(j+1,front),tone(col,.88+.08*Math.sin(23*i)));
        b.quad(p(j,d-.045),p(j+1,d-.045),p(j+1,front),p(j,front),tone(col,.71));
      }
    }
  });
}
export function endBoards(c,f,eave,rise,col,pattern='diagonal',d=0){
  const m=f.length/2;
  c.b.face(f.point(0,eave,d),f.point(m,eave+rise,d),f.point(2*m,eave,d),paint(col));
  c.detail(b=>{
    const dark=tone(col,.65),pale=tone(col,1.27);
    if(pattern==='vertical'){
      for(let x=.159;x<f.length;x+=.159)plane(b,f,x-.018,x,eave,eave+rise*(1-Math.abs(x-m)/m),d+.012,dark);
    }else if(pattern==='horizontal'){
      for(let y=.19;y<rise;y+=.19)plane(b,f,m*y/rise,f.length-m*y/rise,eave+y-.018,eave+y,d+.013,dark);
    }else{
      for(let h=-m+.162;h<rise;h+=.217){
        const a=Math.max(-h,0),z=(rise-h)/(1+rise/m);
        for(const s of [-1,1]){
          const p=(x,y)=>f.point(m+s*x,eave+h+x+y,d+.014);
          b.quad(p(a,0),p(z,0),p(z,.019),p(a,.019),dark);
          b.quad(p(a,.019),p(z,.019),p(z,.033),p(a,.033),pale);
        }
      }
    }
  });
}

// Pitched and broken roofs share an eave line. Each end is independent, so
// balconies and open porches can be completely recessed beneath the rafters.
export function roof(c,f,g,eave,profile,fill,fascia,over=.31,front=.4,rear=.31,pitch=.54){
  const k=paint(fill),edge=paint(fascia),n=profile.length;
  const lines=profile.map(([a,h],i)=>{
    const x=i===0?-over:i===n-1?over:0;
    if(x){
      const [u,v]=profile[i===0?1:n-2];
      h+=x*(v-h)/(u-a)/f.length;
    }
    const A=f.point(f.length*a+x,eave+h,front),B=g.point(g.length*(1-a)-x,eave+h,rear);
    beam(c.b,A,B,.151,.134,i&&i<n-1?tone(k,1.13):edge);
    return [A,B];
  });
  for(let i=1;i<n;i++){
    const [a,b]=lines[i-1],[z,r]=lines[i];
    c.b.quad(a,z,r,b,k);
    beam(c.b,a,z,.114,.174,edge);beam(c.b,b,r,.112,.149,edge);
    c.detail(batch=>{
      const len=Math.hypot(a[0]-b[0],a[2]-b[2]),seam=tone(k,pitch<.39 ? .74 : 1.15);
      for(let t=.14;t<len;t+=pitch)beam(batch,mix(a,b,t/len),mix(z,r,t/len),.037,.034,seam);
    });
  }
}
export function chimney(c,f,u,d,low,high,w=.24,col='#57463d'){
  block(c.b,f,u-w/2,u+w/2,low,high,d-w,d,paint(col));
  block(c.b,f,u-w*.649,u+w*.649,high-.07,high+.035,d-w*1.16,d+.16*w,tone(col,.72));
}
export function topTrim(c,f,y,drop,over,col){
  const a=f.point(.43,y),p=f.point(f.length-.43,y);
  const q=f.point(f.length,y-drop,over),t=f.point(0,y-drop,over);
  c.b.quad(a,p,q,t,paint(col));
  beam(c.b,t,q,.083,.095,tone(col,.77));
}
export function sash(c,f,u,base,w,h,trim,panes=2,transom=true,d=0){
  block(c.b,f,u-.5*w-.124,u+.5*w+.124,base-.121,base+h+.157,d+.006,d+.065,paint(trim));
  light(c,f,u,base,w,h,panes,2,milk,d+.046,transom);
}
export function satellite(c,f,u,y,d){
  const v=paint('#cfcdc4');
  const p=t=>f.point(u+.31*Math.cos(t),y+.386*Math.sin(t),d+.19+.081*Math.sin(t));
  for(let i=0;i<16;i++)c.b.face(f.point(u,y,d+.13),p(i*Math.PI/8),p((i+1)*Math.PI/8),v);
  c.detail(b=>{
    beam(b,f.point(u,y-.21,d),f.point(u,y-.31,d+.188),.034,.054,iron);
    beam(b,f.point(u,y-.31,d+.188),f.point(u,y-.1,d+.461),.027,.025,iron);
    block(b,f,u-.037,u+.037,y-.125,y-.045,d+.419,d+.494,shade);
  });
}
export function bed(c,f,l,r,a,z,count){
  pave(c,f,l,r,a,z,'#71543a',.068);
  c.detail(b=>{
    const leaf=paint('#557132'),cols=['#e79a3b','#dd6451','#e8e5c6','#bd5f83','#d78d36'].map(paint);
    for(let i=0;i<count;i++){
      const x=l+(r-l)*((i*151)%277)/277,d=a+(z-a)*((i*79)%233)/233;
      const y=ground(c,f,x,d)+.042,h=.188+.318*((i*53)%127)/127;
      b.face(f.point(x-.12,y,d-.064),f.point(x+.112,y,d+.073),f.point(x,y+h,d),leaf);
      b.face(f.point(x,y,d+.161),f.point(x,y,d-.139),f.point(x-.112,y+h*.9,d+.036),leaf);
      const p=j=>f.point(x+.092*Math.cos(j*Math.PI*.5),y+h+.052*(j%2),d+.092*Math.sin(j*Math.PI*.5));
      b.quad(p(0),p(1),p(2),p(3),cols[i%5]);
    }
  });
}

export function fence(c,f,l,r,a,z,h,col,kind='picket'){
  if(Math.abs(z-a)>Math.abs(r-l)){
    const side=wallFrame(xz(f.point(l,0,a)),xz(f.point(r,0,z)),f.point(0,0)[1]);
    return fence(c,side,0,side.length,0,0,h,col,kind);
  }
  const b=c.b,p=paint(col),dark=tone(p,.61),count=Math.ceil((r-l)/2.26);
  const dep=x=>a+(z-a)*(x-l)/(r-l);
  const pt=(x,y,d=0)=>f.point(x,ground(c,f,x,dep(x))+y,dep(x)+d);
  for(let i=0;i<=count;i++){
    const x=l+i*(r-l)/count,u=l+(i+1)*(r-l)/count;
    beam(b,pt(x,-.16),pt(x,h+.053),.094,.098,dark);
    if(i===count)continue;
    if(kind==='sheet')b.quad(pt(x,-.029),pt(u,-.029),pt(u,h),pt(x,h),p);
    for(const y of kind==='picket'?[.29,h-.265]:[.053,h])beam(b,pt(x,y,-.027),pt(u,y,-.027),.06,.065,dark);
  }
  if(kind==='picket'){
    const n=Math.ceil((r-l)/.18);
    for(let i=0;i<n;i++){
      const x=l+(i+.5)*(r-l)/n,y=h+.035*Math.sin(i*11);
      b.quad(pt(x-.061,.061),pt(x+.061,.061),pt(x+.061,y),pt(x-.061,y),tone(p,.881+.155*Math.sin(i*23)));
      b.face(pt(x-.061,y),pt(x+.061,y),pt(x+.019,y+.079),p);
    }
  }else c.detail(n=>{
    if(kind==='mesh'){
      for(const dir of [-1,1])for(let x=l-h;x<r;x+=.137){
        const u=Math.max(x,l),v=Math.min(r,x+h);
        const y=t=>dir>0?t-x:h+x-t;
        n.quad(pt(u,y(u)),pt(v,y(v)),pt(v,y(v)+.01),pt(u,y(u)+.01),dark);
      }
    }else for(let x=l+.1;x<r-.055;x+=.15)
      n.quad(pt(x-.013,.01,.01),pt(x+.013,.01,.01),pt(x+.013,h,.01),pt(x-.013,h,.01),dark);
  });
}
export function doubleDoor(c,f,u,w,h,fill,vents=false){
  const a=u-w/2,z=u+w/2,g=Math.max(ground(c,f,a),ground(c,f,z))+.067,col=paint(fill);
  block(c.b,f,a-.068,z+.068,g-.22,g+h+.082,.002,.054,tone(col,.35));
  plane(c.b,f,a,z,g,g+h,.066,col);
  plane(c.b,f,u-.014,u+.014,g,g+h,.084,tone(col,.46));
  c.detail(b=>{
    for(const x of [a+.029,z-.029])for(const y of [g+.31,g+h-.315])block(b,f,x-.05,x+.05,y-.067,y+.067,.07,.115,iron);
    if(vents){
      for(let x=a+.1;x<z-.11;x+=.204)for(let y=g+.18;y<g+.681;y+=.057)
        plane(b,f,x,x+.117,y,y+.021,.093,tone(col,.67));
    }
  });
}
