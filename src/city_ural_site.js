import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {paint,tone,mix,xz,atHeight,metal,shadow,surface} from './newtown_forms.js';

export const point=(f,u,d=0)=>xz(f.point(u,0,d));
export const rel=(c,f,u,d=0)=>c.at(...point(f,u,d))-f.point(0,0)[1];
export const rect=(f,a,b,back,d)=>[point(f,a,d),point(f,b,d),point(f,b,back),point(f,a,back)];
export const slab=(c,f,a,b,y,h,back,d,col)=>block(c.b,f,a,b,y,h,back,d,paint(col));
export const face=(c,f,a,b,y,h,d,col)=>plane(c.b,f,a,b,y,h,d,paint(col));
export const occupy=(c,ring)=>c.collision.insert([ring]);
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Both margins of a driveway and wheel tracks follow the walking surface.
export function mat(c,[a,b,d,e],color,lift=.085,step=2.65){
  const n=Math.ceil(Math.max(dist(a,b),dist(e,d))/step),m=Math.ceil(Math.max(dist(a,e),dist(b,d))/step);
  const ink=paint(color),uv=([x,,z])=>[x/5.5,z/5.5];
  const row=j=>Array.from({length:n+1},(_,i)=>{
    const p=mix(mix(a,e,j/m),mix(b,d,j/m),i/n);
    return atHeight(p,c.at(...p)+lift);
  });
  let last=row(0);
  for(let j=1;j<=m;j++){
    const next=row(j);
    for(let i=0;i<n;i++){
      const q=[last[i],last[i+1],next[i+1],next[i]];
      c.stone.quad(...q,ink,q.map(uv));
    }
    last=next;
  }
}

export function track(c,a,b,width,color,lift=.087){
  const f=wallFrame(a,b,0);
  mat(c,rect(f,0,f.length,-width/2,width/2),color,lift,1.94);
}

export function parked(c,p,angle,body,model='vaz2109',lift=.105){
  const wheels=model==='niva'?[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]]:
    [[-1.24,.83,.296,.19],[1.2,.83,.296,.19]];
  const frame=groundedVehicleFrame(p,angle,1,(x,z)=>c.at(x,z)+lift,wheels);
  const options={paint:paint(body)};
  drawVehicle(c.b,model,frame,options);
  c.detail(b=>drawVehicle(b,model,frame,options,true));
  occupy(c,[[2,.86],[2,-.86],[-2,-.86],[-2,.86]].map(([u,d])=>xz(frame(u,d,0))));
}

export function wallLamp(c,f,u,y,d=.04){
  c.detail(b=>{
    beam(b,f.point(u,y,d),f.point(u,y+.23,d+.48),.062,.069,metal);
    block(b,f,u-.16,u+.16,y+.197,y+.296,d+.32,d+.67,metal);
    block(b,f,u-.14,u+.14,y+.161,y+.199,d+.34,d+.65,paint('#f4eac4'));
  });
}

export function panelDoor(c,f,u,y,width,h,d,color,light=false){
  const a=u-width/2,r=u+width/2,t=y+h,p=paint(color);
  slab(c,f,a-.07,r+.07,y,t+.072,d-.027,d+.065,shadow);
  face(c,f,a,r,y,t,d+.079,p);
  const leaves=width>1.34?2:1,step=width/leaves;
  for(let i=0;i<leaves;i++){
    const l=a+i*step,q=l+step,x=i===0?q-.102:l+.102;
    face(c,f,l+.065,q-.065,y+.061,t-.067,d+.091,tone(p,.841));
    if(light)face(c,f,l+.093,q-.093,y+.93,t-.101,d+.11,'#44555b');
    c.detail(b=>{
      if(i===1)plane(b,f,l-.017,l+.017,y,t,d+.107,metal);
      block(b,f,x-.017,x+.017,y+.85,y+1.14,d+.122,d+.173,metal);
      for(const dy of [.84,1.14])block(b,f,x-.029,x+.029,y+dy,y+dy+.028,d+.073,d+.157,metal);
    });
  }
}

// Masonry is drawn in courses here. Insulation, blocks, and clay bricks have
// different dimensions. Keep mortar and the occasional darker unit local.
export function courses(c,f,a,r,y,top,d,col,w=.56,h=.235){
  c.detail(b=>{
    const joint=tone(col,.56);
    let row=0;
    for(let h0=y;h0<top-.015;h0+=h,row++){
      const h1=Math.min(h0+h,top);
      plane(b,f,a,r,h0,h0+.012,d,joint);
      for(let u=a+(row%2?.5:1)*w,k=0;u<r-.012;u+=w,k++){
        plane(b,f,u,u+.013,h0,h1,d,joint);
        if((k+row*3)%7===2&&u+w<r)
          plane(b,f,u+.016,u+w-.003,h0+.016,h1-.003,d+.002,tone(col,.83));
      }
    }
  });
}

export function garage(c,f,u,y,width,h,color,roll=false){
  const p=paint(color),l=u-width/2,r=u+width/2,t=y+h;
  slab(c,f,l-.091,r+.091,y,t+.106,-.012,.088,shadow);
  face(c,f,l,r,y,t,.101,p);
  slab(c,f,l-.077,r+.077,y-.53,y+.017,-.016,.21,'#877e72');
  if(roll)slab(c,f,l-.09,r+.09,t,t+.227,.05,.3,tone(p,.8));
  else face(c,f,u-.022,u+.022,y,t,.124,'#211f1f');
  c.detail(b=>{
    const ink=tone(p,.59);
    if(roll){
      for(let j=y+.108;j<t;j+=.108)plane(b,f,l,r,j-.017,j,.12,ink);
    }else{
      for(let j=l+.133;j<r-.02;j+=.171)plane(b,f,j,j+.019,y,t,.113,ink);
      for(const x of [l,r])for(const v of [y+.38,t-.42])
        block(b,f,x-.049,x+.049,v,v+.21,.075,.176,metal);
      for(const x of [u-.085,u+.085])block(b,f,x-.016,x+.016,y+.87,y+1.13,.114,.184,metal);
    }
  });
}

// Profiles are given on the outside face from right to left. The opposite
// face runs the other way, even on a slightly tapered cadastral footprint.
export function infill(c,f,low,points,col,mat='plaster',d=0){
  for(let i=1;i<points.length;i++){
    const [a,y]=points[i-1],[r,t]=points[i];
    if(Math.max(y,t)<=low+.001)continue;
    const uv=[[a,low],[r,low],[r,t],[a,y]].map(([u,v])=>[u/2.08,v/1.92]);
    c[mat==='board'?'plaster':mat].quad(f.point(a,low,d),f.point(r,low,d),f.point(r,t,d),f.point(a,y,d),paint(col),uv);
    if(mat==='board')c.detail(b=>{
      const n=Math.ceil((r-a)/.185);
      for(let j=1;j<n;j++){
        const u=a+(r-a)*j/n,top=y+(t-y)*j/n;
        if(top<=low+.035)continue;
        plane(b,f,u-.009,u+.009,low,top-.012,d+.014,tone(col,.46));
        if(j%5===2&&top>low+.15)plane(b,f,u+.013,Math.min(u+.16,r),low,top-.124,d+.012,tone(col,.82));
      }
    });
  }
}

export function pitched(c,f,rear,low,profile,color,end,opts={}){
  const {front=.38,back=.33,left=.35,right=.35,depth=0,mat='plaster',barge='#574335',closeRear=true,tile=false}=opts;
  const L=f.length,W=rear.length;
  const opposite=profile.map(([u,y])=>[W*(1-u/L),y]).reverse();
  infill(c,f,low,profile,end,mat,depth);
  if(closeRear)infill(c,rear,low,opposite,end,mat);
  const edge=profile.map(([u,y],i)=>{
    const outset=i===0?-right:i===profile.length-1?left:0;
    const h=y+.055-Math.abs(outset)*.32;
    return [f.point(u+outset,h,front),rear.point(W*(1-u/L)-outset,h,back)];
  });
  for(let i=1;i<edge.length;i++){
    const [a,b]=edge[i-1],[p,q]=edge[i],ink=paint(color);
    c.b.quad(a,b,q,p,ink);
    for(const [u,v]of [[a,p],[b,q]])beam(c.b,u,v,.118,.158,paint(barge));
    if(i===1)beam(c.b,a,b,.122,.158,tone(barge,.86));
    beam(c.b,p,q,.145,i===edge.length-1?.158:.11,tone(ink,i===edge.length-1?.76:1.21));
    c.detail(batch=>{
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.69);
      for(let j=1;j<n;j++){
        const t=j/n;
        const r=mix(a,b,t),s=mix(p,q,t),z=mix(p,q,t+.053/n),v=mix(a,b,t+.053/n);
        r[1]+=.036;s[1]+=.036;v[1]+=.018;z[1]+=.018;
        batch.quad(r,s,z,v,tone(ink,.68));
      }
      if(tile){
        const count=Math.ceil(Math.hypot(a[0]-p[0],a[1]-p[1],a[2]-p[2])/.34);
        for(let j=1;j<count;j++){
          const t=j/count,r=mix(a,p,t),s=mix(b,q,t),u=mix(a,p,t+.086/count),v=mix(b,q,t+.086/count);
          r[1]+=.017;s[1]+=.017;u[1]+=.023;v[1]+=.023;
          batch.quad(r,s,v,u,tone(ink,.79));
        }
      }
    });
  }
}

export function shed(c,f,l,r,y0,y1,d0,d1,col){
  const a=f.point(l,y0,d0),b=f.point(r,y0,d0),q=f.point(r,y1,d1),p=f.point(l,y1,d1),ink=paint(col);
  c.b.quad(a,b,q,p,ink);
  for(const [u,v]of [[a,p],[p,q],[q,b]])beam(c.b,u,v,.096,.126,tone(ink,.71));
  c.detail(batch=>{
    for(let u=l+.32;u<r;u+=.58)
      batch.quad(f.point(u,y0+.018,d0),f.point(u,y1+.018,d1),f.point(u+.041,y1,d1),f.point(u+.041,y0,d0),tone(ink,.7));
  });
}

export function boards(c,a,b,h,color,base=.08,step=.187,gap=.033){
  const f=wallFrame(a,b,0),L=f.length;
  const count=Math.ceil(L/step),unit=L/count,ink=paint(color);
  const g=u=>rel(c,f,u),A=g(0),B=g(L);
  if(base>.125){
    const n=Math.ceil(L/2.15);
    for(let i=0;i<n;i++){
      const l=L*i/n,r=L*(i+1)/n;
      slab(c,f,l,r,Math.min(g(l),g(r))-.23,Math.max(g(l),g(r))+base,-.085,.085,'#989284');
    }
  }
  for(const y of [.18,h-.14])beam(c.b,f.point(0,A+base+y,-.043),f.point(L,B+base+y,-.043),.077,.085,tone(ink,.62));
  for(let i=0;i<count;i++){
    const l=i*unit,r=l+unit-gap,u=(l+r)/2,y=g(u)+base;
    const top=y+h+(i%3===0?.022:0),col=tone(ink,[1,.89,1.03,.82,.97][i%5]);
    face(c,f,l,r,y,top,0,col);
    c.b.face(f.point(l,top),f.point(r,top),f.point(u,top+.047),col);
  }
  for(let i=0;i<=Math.ceil(L/2.7);i++){
    const u=Math.min(i*2.7,L),y=g(u);
    slab(c,f,u-.049,u+.049,y-.12,y+base+h-.088,-.143,-.045,tone(ink,.7));
  }
}

// A thin plate sits in the same vertical plane as the mapped fence. Broken
// runs, open pedestrian gates and vehicle entrances are kept as real gaps.
export function corrugated(c,a,b,h,col){
  const f=wallFrame(a,b,0),n=Math.ceil(f.length/2.51),ink=paint(col);
  for(let j=0;j<n;j++){
    const l=f.length*j/n,r=f.length*(j+1)/n;
    const y=rel(c,f,l),t=rel(c,f,r);
    const p=(u,v,d=0)=>f.point(u,y+v+(t-y)*(u-l)/(r-l),d);
    c.b.quad(p(l,.05),p(r,.05),p(r,h),p(l,h),ink);
    beam(c.b,p(l,h),p(r,h),.062,.06,tone(ink,.69));
    for(const u of j===0?[l,r]:[r])
      beam(c.b,p(u,-.13,-.053),p(u,h+.039,-.053),.084,.084,metal);
    c.detail(batch=>{
      for(let u=l+.042;u<r-.044;u+=.163)
        for(const d of [.023,-.023])batch.quad(p(u,.05,d),p(u+.044,.05,d),p(u+.044,h,d),p(u,h,d),tone(ink,.64));
    });
  }
}

export function bush(c,[x,z],w,h,col){
  const y=c.at(x,z);
  for(let j=0;j<3;j++){
    const a=j*2.094,dx=Math.cos(a)*w*.31,dz=Math.sin(a)*w*.31;
    const X=x+dx,Z=z+dz,H=h*(.99-.14*j),bottom=[X,y-.09,Z],cap=[X-dx*.3,y+H,Z];
    const p=i=>[X+Math.cos(i*1.257)*w*.69,y+H*.52,Z+Math.sin(i*1.257)*w*.69];
    for(let k=0;k<5;k++){
      c.b.face(bottom,p(k),p(k+1),tone(col,.66+.033*k));
      c.b.face(p(k),p(k+1),cap,tone(col,1+.083*k-.093*j));
    }
  }
}
