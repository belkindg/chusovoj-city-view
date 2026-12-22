import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {paint,tone,mix,xz,atHeight,metal,shadow,levels,frames} from './newtown_forms.js';

export const point=(f,u,d=0)=>xz(f.point(u,0,d));
export const rel=(c,f,u,d=0)=>c.at(...point(f,u,d))-f.point(0,0)[1];
export const rect=(f,a,b,back,d)=>[point(f,a,d),point(f,b,d),point(f,b,back),point(f,a,back)];
export const slab=(c,f,a,b,y,h,back,d,col)=>block(c.b,f,a,b,y,h,back,d,paint(col));
export const face=(c,f,a,b,y,h,d,col)=>plane(c.b,f,a,b,y,h,d,paint(col));
export const occupy=(c,ring)=>c.collision.insert([ring]);

// A thin strip at the foot of a fence keeps the gates walkable independently
// of the original municipal fence polyline, often shared by several parcels.
function barrier(c,f,thickness){
  occupy(c,rect(f,.007,f.length-.007,-thickness,thickness));
}

export function fence(c,a,b,h,col,type='wood'){
  const f=wallFrame(a,b,0),L=f.length,ink=paint(col),g=u=>rel(c,f,u);
  const steel=type==='wire'||type==='tube'||type==='gate',tin=type==='sheet';
  const segments=type==='gate'?2:Math.max(1,Math.round(L/2.47));
  barrier(c,f,.051);
  for(let i=0;i<segments;i++){
    const l=L*i/segments,r=L*(i+1)/segments,y=g(l),t=g(r);
    const p=(u,v,d=0)=>f.point(u,y+v+(t-y)*(u-l)/(r-l),d);
    const draw=(u,v,d,w,size,fill)=>beam(c.b,p(u,v),p(d,w),size,size,fill);
    for(const u of i?[r]:[l,r]){
      const width=steel?.075:.098;
      draw(u,-.14,u,h+(steel?.052:-.052),width,steel?ink:metal);
      if(steel&&type!=='gate')slab(c,f,u-.094,u+.094,g(u)-.16,g(u)+.069,-.092,.092,'#aaa398');
    }
    if(steel){
      for(const v of type==='gate'?[.12,h*.54,h]:[.135,h])draw(l,v,r,v,.054,ink);
      if(type==='gate')draw(i?l:r,h,i?r:l,.12,.042,ink);
      if(type==='wire')c.detail(batch=>{
        const n=Math.ceil((r-l)/.215),m=Math.ceil(h/.225);
        for(let j=1;j<n;j++){
          const u=l+(r-l)*j/n;
          batch.quad(p(u,.143),p(u+.009,.143),p(u+.009,h),p(u,h),ink);
        }
        for(let j=1;j<m;j++){
          const v=.14+(h-.14)*j/m;
          batch.quad(p(l,v),p(r,v),p(r,v+.009),p(l,v+.009),ink);
        }
      });
    }else if(tin){
      c.b.quad(p(l,.048),p(r,.048),p(r,h),p(l,h),ink);
      draw(l,h,r,h,.058,tone(ink,.8));
      c.detail(batch=>{
        for(let u=l+.023;u<r-.05;u+=.158)
          for(const d of [.018,-.018])batch.quad(p(u,.049,d),p(u+.033,.049,d),p(u+.033,h,d),p(u,h,d),tone(ink,.53));
      });
    }else{
      for(const v of [.37,h-.31])beam(c.b,p(l,v,-.037),p(r,v,-.037),.071,.114,tone(ink,.61));
      const n=Math.ceil((r-l)/(type==='tight'?.164:.187));
      for(let j=0;j<n;j++){
        const u=l+(r-l)*j/n,v=l+(r-l)*(j+1)/n-(type==='tight'?.013:.073);
        const tint=tone(ink,[.87,.78,1.14,1,.91,1.06][(j+i)%6]);
        const top=h+.039*Math.sin(j*41+i*14),lean=.019*Math.sin(i*17-j);
        c.b.quad(p(u,.069,.025),p(v,.069,.025),p(v+lean,top,.025),p(u+lean,top,.025),tint);
      }
    }
  }
}

export function mat(c,[a,b,d,e],color,lift=.067,step=1.95){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/step);
  const m=Math.ceil(Math.hypot(a[0]-e[0],a[1]-e[1])/step);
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

export function parked(c,p,angle,body,model='niva',lift=.06){
  const l=2.05,w=.91;
  const wheels=[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]];
  const frame=groundedVehicleFrame(p,angle,[1.06,1.033,1],(x,z)=>c.at(x,z)+lift,wheels);
  const options={paint:paint(body)};
  drawVehicle(c.b,model,frame,options);
  c.detail(b=>drawVehicle(b,model,frame,options,true));
  occupy(c,[[l,w],[l,-w],[-l,-w],[-l,w]].map(([u,d])=>xz(frame(u,d,0))));
}

// Larger shrubs split into overlapping clumps.
export function crown(c,[x,y,z],w,h,col,seed=0){
  const large=w>.38,N=large?7:5;
  const ring=(i,ry,r,phase)=>{
    const a=2*Math.PI*i/N+phase+seed,k=w*r*(1+.13*Math.sin(i*13.14+seed));
    return [x+k*Math.cos(a),y+h*(ry+.063*Math.cos(i*4.86+seed)),z+k*Math.sin(a)];
  };
  const bottom=[x,y-.08,z],top=[x+w*.15,y+h,z-w*.19];
  const lo=i=>ring(i,.191,.75,0),mid=i=>ring(i,.622,1,.192),hi=i=>ring(i,.834,.615,.077);
  for(let i=0;i<N;i++){
    const j=(i+1)%N;
    c.b.face(bottom,lo(i),lo(j),tone(col,.48));
    c.b.quad(lo(i),lo(j),mid(j),mid(i),tone(col,.61+.036*(i%5)));
    if(large){
      c.b.quad(mid(i),mid(j),hi(j),hi(i),tone(col,.85+.065*(i%4)));
      c.b.face(hi(i),hi(j),top,tone(col,1.13+.09*(i%3)));
    }else c.b.face(mid(i),mid(j),top,tone(col,1+.071*i));
  }
}

export function bush(c,[x,z],w,h,col){
  const y=c.at(x,z);
  if(w<.4){crown(c,[x,y+.037,z],w,h,col,x+z);return;}
  crown(c,[x,y-.05,z],w*.768,h,col,x);
  for(let i=0;i<4;i++){
    const a=i*1.61+z,H=h*(.62+.149*Math.sin(a*3.78));
    const q=x+w*.53*Math.cos(a),r=z+w*.53*Math.sin(a);
    crown(c,[q,c.at(q,r)-.036,r],w*.547,H,tone(col,.93+.076*(i%3)),a);
  }
}

// A low mix of flowers and leaves, with sparse seed heads on untended lots.
export function patch(c,f,l,r,a,b,n,height,col,flower){
  c.detail(batch=>{
    for(let j=0;j<n;j++){
      const u=l+(r-l)*((.783943*j+.1365)%1),d=a+(b-a)*((.613135*j+.5412)%1);
      const base=rel(c,f,u,d),h=height*(.46+.54*Math.sin(7.41*j)**2),w=.063+h*.135;
      const leaf=tone(col,.73+.18*(j%5));
      const p=(x,y,z)=>f.point(u+x,base+h*y,d+z);
      for(let i=0;i<4;i++){
        const x=w*Math.cos(1.81*i+j),z=w*Math.sin(1.81*i+j);
        batch.face(p(-x*.32,-.08,z*.15),p(x*.41,-.08,z*.51),p(x,.99-.12*i,z),leaf);
      }
      if(flower&&j%3===1){
        const tip=tone(flower,.76+.14*(j%4));
        batch.face(p(-.044,.88,0),p(.05,.89,0),p(.038,1.09,0),tip);
        batch.face(p(0,.89,-.041),p(0,.89,.047),p(.031,1.09,0),tip);
      }
    }
  });
}

export function stock(c,f,l,r,d,width,h,wood,cover=false){
  const y=u=>rel(c,f,u,d)+.114;
  for(const u of [l+.24,r-.24])
    slab(c,f,u-.082,u+.082,y(u)-.49,y(u)-.035,d-width*.54,d+width*.54,'#64523d');
  const board=(u,v,h,w,z,col)=>beam(c.b,f.point(u,y(l)+h,z),f.point(v,y(r)+h,z),w,.085,paint(col));
  for(let i=0;i<h;i++){
    const off=.16*Math.sin(i*5.63),z=.064*Math.cos(i*3.4);
    board(l+off,r+off*.64,i*.096,width,d+z,tone(wood,.76+.081*(i%5)));
  }
  if(cover)board(l-.12,r+.12,h*.096,width+.27,d,'#bcb9ad');
  occupy(c,rect(f,l,r,d-width*.5,d+width*.5));
}

// Hoops, a light ridge and an opaque centre door. The lower skirts reach the
// low corners on sloping ground without tilting the arch.
export function tunnel(c,ring){
  const {hi,lo}=levels(c.at,ring),[f,,,side]=frames(ring,hi),w=f.length,d=side.length;
  const cloth='#c3c8ad',rim=paint('#888d84');
  const profile=[[0,lo-hi-.14],[0,.98],[.054*w,1.42],[.143*w,1.71],[.29*w,1.92],[.5*w,2.01],
    [.71*w,1.92],[.857*w,1.71],[.946*w,1.42],[w,.98],[w,lo-hi-.14]];
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[r,t]=profile[i];
    const p=v=>f.point(a,h,v),q=v=>f.point(r,t,v);
    c.b.quad(p(0),q(0),q(-d),p(-d),tone(cloth,[.93,.97,1.04,1.11,1.15,1.06,.98,.93,.87,.81][i-1]));
    for(const v of [0,-d]){
      c.b.face(p(v),q(v),f.point(w*.5,.68,v),paint('#b7bba1'));
      beam(c.b,p(v),q(v),.052,.052,rim);
    }
    c.detail(batch=>{
      const n=Math.ceil(d/1.06);
      for(let j=1;j<n;j++)beam(batch,p(-j*d/n),q(-j*d/n),.031,.031,rim);
    });
  }
  for(const v of [0,-d])c.b.face(f.point(0,lo-hi-.14,v),f.point(w,lo-hi-.14,v),f.point(w*.5,.68,v),paint('#a9ae97'));
  face(c,f,w*.5-.456,w*.5+.456,.024,1.79,.022,shadow);
  face(c,f,w*.5-.413,w*.5+.413,.064,1.747,.031,'#a4afa3');
  for(const y of [.165,.922,1.52])face(c,f,w*.5-.42,w*.5+.42,y,y+.028,.042,rim);
  occupy(c,ring);
}

// Galvanised metal pans between two sloping edges. Transverse beads are
// added only on the red pressed-tile roof on Rozy Lyuksemburg.
export function metalRoof(c,a,b,p,q,col,tile=false){
  const ink=paint(col);
  c.b.quad(a,b,q,p,ink);
  for(const [l,r]of [[a,p],[b,q],[a,b],[p,q]])beam(c.b,l,r,.089,.124,tone(ink,.76));
  c.detail(batch=>{
    function rib(x,y,z,w,r,k){
      const n=Math.ceil(Math.hypot(...x.map((v,i)=>v-y[i]))/r);
      for(let j=1;j<n;j++){
        const up=t=>{t[1]+=.032;return t;};
        batch.quad(up(mix(x,y,j/n)),up(mix(z,w,j/n)),mix(z,w,(j+k)/n),mix(x,y,(j+k)/n),tone(ink,.65));
      }
    }
    rib(a,b,p,q,tile?.24:.185,.165);
    if(tile)rib(a,p,b,q,.36,.13);
  });
}


export function roof(c,g,r,eave,rise,col,end,bend=0,vertical=false,tile=false){
  const h=eave+rise;
  const parts=bend?[[0,eave],[.232,eave+bend],[.5,h],[.768,eave+bend],[1,eave]]:[[0,eave],[.5,h],[1,eave]];
  for(let i=1;i<parts.length;i++){
    const [a,y]=parts[i-1],[b,t]=parts[i],shift=a===0?-.33:0,right=b===1?.33:0;
    for(const f of [g,r]){
      const u=a*f.length,v=b*f.length;
      c.b.quad(f.point(u,eave),f.point(v,eave),f.point(v,t),f.point(u,y),paint(end));
      if(vertical)c.detail(batch=>{
        const n=Math.ceil((v-u)/.154);
        for(let j=1;j<n;j++){
          const x=u+(v-u)*(j/n),top=y+(t-y)*(j/n);
          if(top>eave+.041)plane(batch,f,x,x+.012,eave,top-.021,.019,tone(end,.55));
        }
      });
    }
    const p=(x,y,q)=>[g.point(x*g.length+q,y+.04-Math.abs(q)*.52,.413),
      r.point((1-x)*r.length-q,y+.04-Math.abs(q)*.52,.381)];
    metalRoof(c,...p(a,y,shift),...p(b,t,right),col,tile);
  }
}

export function weatherboards(c,f,y,h,col,step=.167,d=.01){
  c.detail(batch=>{
    for(let v=y+step;v<h;v+=step)plane(batch,f,0,f.length,v,v+.014,d,tone(col,.56));
  });
}

const doorSill=(c,f,l,r)=>Math.max(...[l,(l+r)*.5,r].map(u=>rel(c,f,u,.168)))+.108;
export function garage(c,f,l,r,height,col,slats=false){
  const low=doorSill(c,f,l,r);
  const t=low+height;
  slab(c,f,l-.088,r+.088,low-.42,low,-.052,.219,'#85796c');
  slab(c,f,l-.072,r+.072,low,t+.087,-.05,.067,shadow);
  face(c,f,l,r,low,t,.085,col);
  if(slats){
    slab(c,f,l-.06,r+.06,t,t+.147,.061,.172,tone(col,.72));
    c.detail(batch=>{
      for(let y=low+.156;y<t;y+=.158)plane(batch,f,l,r,y,y+.015,.107,tone(col,.47));
    });
  }else{
    const mid=(l+r)*.5;
    face(c,f,mid-.022,mid+.022,low,t,.115,metal);
    c.detail(batch=>{
      for(const u of [l+.05,r-.05])for(const v of [.4,height-.4])
        block(batch,f,u-.046,u+.046,low+v,low+v+.095,.09,.17,metal);
      block(batch,f,mid-.148,mid+.136,low+1,low+1.08,.111,.177,metal);
    });
  }
}

export function tree(c,p,r,h,color='#5a7435'){
  const [x,z]=p,y=c.at(x,z),a=[x,y-.18,z],b=[x+.12,y+h*.76,z-.22];
  beam(c.b,a,b,.168,.167,paint('#81705e'));
  for(let i=0;i<5;i++){
    const s=i*2.43,dx=Math.cos(s)*r*.44,dz=Math.sin(s)*r*.44;
    const q=[x+dx,y+h*(.27+.056*i),z+dz];
    beam(c.b,[x,y+h*.3,z],[q[0],q[1]+.89,q[2]],.076,.073,paint('#715a41'));
    crown(c,q,r*.695,h*.495,tone(color,.81+.09*i),i);
  }
}

