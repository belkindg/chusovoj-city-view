// Local u follows the surveyed wall. Positive v points into the lot.
import { block, plane, wallFrame } from './architecture.js';
import { beam, shell } from './plant.js';
import { frames, levels, mix, paint, tone, xz } from './newtown_forms.js';

export function site(c,r,side){
  const y=levels(c.at,r).base, f=frames(r,y)[side];
  const P=(u,v,h=0)=>f.point(u,h,-v);
  const pt=(u,v)=>xz(P(u,v));
  const box=(l,r,a,b)=>[pt(l,a),pt(r,a),pt(r,b),pt(l,b)];
  const line=(a,b)=>wallFrame(pt(...a),pt(...b),y);
  const land=(u,v)=>c.at(...pt(u,v))-y;
  return {y,f,P,pt,box,line,land};
}

export function bound(c,f,a=0,b=f.length,d=-.12,e=.12){
  if(b-a>.01)c.collision.insert([[[a,d],[b,d],[b,e],[a,e]].map(([u,v])=>xz(f.point(u,0,v)))]);
}

export function fence(c,s,A,B,h=1.28,col='#8b8171',fill=.63){
  const f=s.line(A,B),L=f.length;
  const foot=u=>c.at(...xz(f.point(u,0)))-s.y;
  const n=Math.max(2,Math.round(L/(.117/fill))),step=L/n;
  const wood=paint(col),dark=tone(wood,.65);
  bound(c,f,0,L,-.065,.065);
  const spans=Math.ceil(L/2.65);
  for(let j=0;j<=spans;j++){
    const u=L*j/spans,y=foot(u);
    block(c.b,f,u-.057,u+.057,y-.14,y+h+.045,-.11,.005,dark);
    if(j)for(const v of [.24,h-.245]){
      const a=u-L/spans;
      beam(c.b,f.point(a,foot(a)+v,-.05),f.point(u,y+v,-.05),.066,.077,dark);
    }
  }
  for(let i=0;i<n;i++){
    const u=(i+.5)*step,y=foot(u),l=u-step*fill*.5,r=u+step*fill*.5;
    const top=y+h+Math.sin(i*9.99)*.041+Math.cos(i*1.6)*.018;
    const color=tone(wood,.876+.136*Math.sin(i*1.791)+.108*Math.cos(i*3.44));
    plane(c.b,f,l,r,y+.016,top,.021,color);
    c.b.face(f.point(l,top,.021),f.point(r,top,.021),f.point(u,top+.057,.021),color);
  }
}

export function gate(c,s,A,B,h,col){
  const f=s.line(A,B),L=f.length;
  const low=Math.min(s.land(...A),s.land(...B))-.07,top=Math.max(s.land(...A),s.land(...B))+h;
  bound(c,f,0,L,-.08,.08);
  const steel=paint(col);
  block(c.b,f,0,L,low,top,-.045,.025,steel);
  for(const x of [0,L/2,L])block(c.b,f,x-.054,x+.054,low-.08,top+.065,-.078,.067,tone(steel,.79));
  c.detail(n=>{
    for(let u=.094;u<L;u+=.123)plane(n,f,u,u+.025,low,top,.035,tone(steel,.83));
    for(const h of [top-.081,low+.19])block(n,f,.02,L-.02,h,h+.05,-.082,-.054,tone(steel,1.46));
    block(n,f,L/2-.27,L/2-.079,top-1.05,top-.86,.029,.087,paint('#90938d'));
  });
}

// The strokes stop behind the window trim. Corners are continued past
// the notches to give a distinct outline to the ends of the log courses.
export function timber(c,f,lo,hi,col,logs=false){
  const L=f.length;
  c.detail(n=>{
    if(logs){
      const count=Math.max(1,Math.round((hi-lo)/.225)),step=(hi-lo)/count;
      for(let j=0;j<count;j++){
        const y=lo+j*step;
        plane(n,f,0,L,y,y+step*.88,.011,tone(col,.98+.108*Math.sin(3.71*j)));
        plane(n,f,0,L,y+step*.79,y+step*.89,.014,tone(col,1.29));
        plane(n,f,0,L,y+step*.9,y+step,.013,tone(col,.43));
        for(const x of [.063,L-.063]){
          const end=j%2?.146:.24;
          block(n,f,x-.094,x+.094,y,y+step*.94,-.073,end,tone(col,.93));
          plane(n,f,x-.077,x+.077,y+.012,y+step*.89,end+.006,tone(col,1.39));
        }
      }
    }else{
      const count=Math.ceil(L/.185);
      for(let j=0;j<count;j++){
        const a=j*L/count;
        plane(n,f,a,a+.96*L/count,lo,hi,.012,tone(col,.935+.098*Math.sin(j*1.37)));
      }
      for(const u of [0,L-.094])plane(n,f,u,u+.094,lo,hi,.022,tone(col,.75));
    }
  });
}

export function pitch(c,lo1,lo2,hi1,hi2,col){
  const roof=paint(col),rim=tone(roof,.73);
  c.b.quad(lo1,lo2,hi2,hi1,roof);
  for(const [a,b]of [[lo1,lo2],[lo1,hi1],[lo2,hi2],[hi1,hi2]])beam(c.b,a,b,.098,.119,rim);
  c.detail(n=>{
    const count=Math.max(2,Math.round(Math.hypot(...lo1.map((t,i)=>t-lo2[i]))/.38));
    for(let i=1;i<count;i++)beam(n,mix(lo1,lo2,i/count),mix(hi1,hi2,i/count),.027,.037,tone(roof,1.16));
  });
}

// Small service poles and their drooping cable are visible in both
// the older and the later street views of Beregovaya and Naberezhnaya.
export function feeder(c,s,u,v,height){
  const [x,z]=s.pt(u,v),base=c.at(x,z),y=base+height;
  shell(c.b,x,z,base-.23,y,.124,.088,paint('#928371'),8);
  const top=s.P(u,v,y-s.y-.31);
  beam(c.b,s.P(u-.073,v-.39,y-s.y-.32),s.P(u+.073,v+.39,y-s.y-.32),.068,.076,paint('#695949'));
  for(const d of [-.27,0,.27]){
    const [a,,b]=s.P(u,v+d);
    shell(c.b,a,b,y-.3,y-.18,.06,.06,paint('#403d39'),7);
  }
  return top;
}
export function wire(c,A,B,sag=.43){
  const color=paint('#423f38');
  c.detail(n=>{
    let a=A;
    for(let i=1;i<=9;i++){
      const t=i/9,b=mix(A,B,t);
      b[1]-=4*sag*t*(1-t);
      beam(n,a,b,.023,.024,color);
      a=b;
    }
  });
}

// Tall herbs along the footings. No extra collision or level platform.
export function grass(c,s,a,b,count=32,spread=.66,height=.49){
  const f=s.line(a,b),colors=['#758244','#757543','#879455','#afa16a','#5c7035'].map(paint);
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const [x,,z]=f.point(((.618034*i+.086)%1)*f.length,0,Math.sin(4.12*i)*spread);
      const y=c.at(x,z)-.034,h=height*(.69+.36*Math.sin(i*.933));
      for(let j=0;j<5;j++){
        const t=i+j*1.257,dx=Math.cos(t),dz=Math.sin(t),r=h*(.22+.08*j);
        n.face([x-dz*.053,y,z+dx*.053],[x+dz*.053,y,z-dx*.053],
          [x+r*dx,y+h*(1-j*.049),z+r*dz],colors[(i+j)%5]);
      }
    }
  });
}
