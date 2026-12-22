import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drapePolygon} from './works.js';
import {addVehicle,vehicleFrame} from './vehicles.js';
import {paint,tone,metal,mix,trim,shadow,xz,atHeight} from './newtown_forms.js';

export const cobalt='#2c5888';
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const point=(f,u,d)=>xz(f.point(u,0,d));
export const rectangle=(f,l,r,b,d)=>[[l,d],[r,d],[r,b],[l,b]].map(([u,q])=>point(f,u,q));
// Keep the grain of gravel and bitumen continuous across the terrain triangles.
export function apron(c,r,color='#aaa392',lift=.098) {
  const uv=([x,,z])=>[x/5.7,z/5.7];
  const surface={face:(a,b,d,ink)=>c.stone.face(a,b,d,ink,[uv(a),uv(b),uv(d)])};
  drapePolygon(surface,c.at,r,paint(color),lift,7);
}
export const rel=(c,f,u,d=0)=>c.at(...point(f,u,d))-f.point(0,0)[1];
export const at=(c,p,h)=>atHeight(p,c.at(...p)+h);

export function line(c,a,b,w,color,lift=.14) {
  const f=wallFrame(a,b,0);
  const n=Math.ceil(f.length/3.5);
  const edge=(i,t)=>at(c,point(f,f.length*i/n,w*t),lift);
  for(let i=0;i<n;i++) c.paving.quad(edge(i,-.5),edge(i,.5),edge(i+1,.5),edge(i+1,-.5),paint(color));
}
export function car(c,x,z,angle,k){
  const level=c.at(x,z)+.123;
  const frame=vehicleFrame([x,level,z],angle);
  addVehicle(c.b,{add:(p,fn)=>c.detail(fn)},[x,level,z],angle,['vaz2109','vaz2107','niva'][k%3],
    {paint:paint(['#dedfd8','#898f91','#4a5262','#6f3840','#c7ccc8','#b0b1ae'][k%6])});
  c.collision.insert([[[2,.86],[2,-.86],[-2,-.86],[-2,.86]].map(q=>xz(frame(...q,0)))]);
}

// The gable is the first edge of each bay. Keep the measured slant of linked
// buildings rather than rotating the roof separately from the masonry.
export function pitched(c,r,Y,h,rise,roof,end,n=1,spacing=1.2) {
  const [a,b,d,e]=r,lo=Y+h,hi=lo+rise,B=c.b;
  const pitch=paint(roof),flash=tone(roof,.71);
  for(let j=0;j<n;j++) {
    const near=(t,y)=>atHeight(mix(a,b,(j+t)/n),y);
    const far=(t,y)=>atHeight(mix(e,d,(j+t)/n),y);
    for(const p of [near,far]){
      B.face(p(0,lo-.01),p(1,lo-.01),p(.5,hi),paint(end));
      for(const side of [0,1]) beam(B,p(side,lo),p(.5,hi),.136,.167,flash);
    }
    for(const side of [0,1]){
      const A=near(side,lo),C=far(side,lo),D=near(.5,hi),E=far(.5,hi);
      B.quad(A,C,E,D,side?tone(pitch,1.06):pitch);
      if(side===0||j===n-1) beam(B,A,C,.19,.17,flash);
      if(spacing>0)c.detail(g=>{
        const length=Math.hypot(C[0]-A[0],C[2]-A[2]);
        for(let s=spacing;s<length;s+=spacing)beam(g,mix(A,C,s/length),mix(D,E,s/length),.035,.044,flash);
      });
    }
    beam(B,near(.5,hi),far(.5,hi),.199,.159,tone(roof,1.16));
  }
}

export function ribs(c,f,h,color,d=0,low=.39,pitch=.32) {
  c.detail(g=>{
    const tint=tone(color,.73);
    for(let i=.12;i<f.length-.08;i+=pitch)plane(g,f,i,i+.044,low,h,d+.014,tint);
  });
}

// Thresholds are sampled at both jambs, including the high side of the yard.
export function bay(c,f,u,w,h,colour=cobalt,roller=false){
  const a=u-w/2,b=u+w/2;
  const y=Math.max(...[a,u,b].map(t=>rel(c,f,t,.14)))+.108,t=y+h;
  const ink=paint(colour);
  block(c.b,f,a-.136,b+.136,y-.16,t+.14,-.03,.092,tone(ink,.66));
  plane(c.b,f,a,b,y,t,.106,ink);
  if(!roller)plane(c.b,f,u-.027,u+.027,y,t,.12,shadow);
  block(c.b,f,a-.2,b+.2,t+.102,t+.215,.004,.348,tone(ink,1.28));
  c.detail(g=>{
    if(roller){
      for(let v=y+.26;v<t;v+=.30)plane(g,f,a,b,v,v+.035,.129,tone(ink,.65));
    }else{
      for(let x=a+.18;x<b;x+=.27)plane(g,f,x,x+.037,y,t,.114,tone(ink,.8));
      for(const x of [a+.01,b-.21])for(const k of [.21,.8])block(g,f,x,x+.2,y+h*k-.031,y+h*k+.031,.118,.17,metal);
      for(const x of [u-.15,u+.15])block(g,f,x-.028,x+.028,y+.81,y+1.12,.126,.213,trim);
    }
  });
}
export function cooler(c,f,u,y,d=0) {
  block(c.b,f,u-.45,u+.45,y,y+.65,d+.02,d+.43,paint('#dcd8c9'));
  c.detail(g=>{
    for(let j=0;j<8;j++)plane(g,f,u-.35,u+.14,y+.063+j*.071,y+.092+j*.071,d+.442,metal);
    for(const x of [u-.26,u+.26])block(g,f,x-.037,x+.037,y-.078,y,d,d+.45,metal);
  });
}

export function awning(c,f,a,b,h,out,color,spacing=5.6) {
  const p=f.point,n=Math.ceil((b-a)/spacing),post=paint('#767775');
  const rear=h+out*.103;
  c.b.quad(p(a,h,out),p(b,h,out),p(b,rear,-.02),p(a,rear,-.02),paint(color));
  block(c.b,f,a-.084,b+.084,h-.247,h+.031,out-.17,out+.048,tone(color,.83));
  for(let j=0;j<=n;j++){
    const u=a+.24+(b-a-.48)*j/n;
    block(c.b,f,u-.108,u+.108,rel(c,f,u,out-.38)-.165,h,out-.49,out-.25,post);
    c.collision.insert([rectangle(f,u-.105,u+.105,out-.49,out-.25)]);
    beam(c.b,p(u,h-.14,out),p(u,rear-.094,0),.14,.18,post);
    c.detail(g=>beam(g,p(u,h-.94,out-.36),p(u,h+.06,out-1.45),.067,.076,metal));
  }
  c.detail(g=>{
    for(let u=a+.21;u<b;u+=.82)beam(g,p(u,h,out),p(u,rear,0),.034,.04,tone(color,.65));
  });
}

// Yard stacks are aligned to the photographed apron or loading bay.
export function stack(c,f,u,d,w,n,oak=true) {
  const a=u-w/2,b=u+w/2,low=rel(c,f,u,d)+.112,h=n*.202;
  const faces=paint(oak?'#b38961':'#c9c7b5');
  block(c.b,f,a,b,low,low+h,d-1,d+1,faces);
  c.collision.insert([rectangle(f,a,b,d-1,d+1)]);
  c.detail(g=>{
    for(let i=0;i<n;i++){
      const v=low+i*.202;
      plane(g,f,a,b,v+.036,v+.145,d+1.014,tone(faces,oak ? .27 : .73));
      for(const x of [a,(a+b)/2-.05,b-.12]) plane(g,f,x,x+.12,v+.024,v+.153,d+1.028,tone(faces,.84));
    }
    for(let x=a+.15;x<b;x+=.26)block(g,f,x-.02,x+.025,low+h,low+h+.023,d-1,d+1,tone(faces,.73));
  });
}

