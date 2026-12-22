import {PI,TAU,add,sub,mul,mix,cross,unit,norm,tint,blend,up,random,forms} from './forms.js';
import * as THREE from 'three';

// Plane "x" runs along x at a specified z. Plane "z" runs along z at a specified x.
export const plane=(axis,fixed,offset=0)=>(u,y,v=0)=>axis==='x'?[u,y,fixed+v+offset]:[fixed+v+offset,y,u];
export function strip(g,axis,k,u,y,w,h,d,color,m='plank'){
 if(axis==='x')g.box(u,y,k,w,h,d,color,m);
 else g.box(k,y,u,d,h,w,color,m);
}
export function panel(g,axis,k,a,y,b,h,c,m='plank',s=1,t=1){
 if(b-a<.0002||h-y<.0002)return;
 const p=plane(axis,k);
 g.q(p(a,y),p(b,y),p(b,h),p(a,h),c,m,[a*s,y*t,b*s,y*t,b*s,h*t,a*s,h*t]);
}
export function splitWall(l,r,b,t,gaps,fn){
 const xx=[l,r];
 for(const [a,c]of gaps){if(a>l&&a<r)xx.push(a);if(c>l&&c<r)xx.push(c)}
 xx.sort((a,b)=>a-b);
 for(let i=1;i<xx.length;i++){
  const a=xx[i-1],c=xx[i],m=(a+c)/2;if(c-a<.0001)continue;
  const slots=gaps.filter(o=>o[0]<m&&m<o[1]).sort((a,b)=>a[2]-b[2]);
  let y=b;
  for(const [,,k,h]of slots){
   if(k>y)fn(a,c,y,Math.min(t,k));
   y=Math.max(y,h);
  }
  if(y<t)fn(a,c,y,t);
 }
}
export function frame(g,axis,k,u1,u2,y,h,thick,d,c,base=true,m='plank'){
 const sl=(a,b,len,height)=>strip(g,axis,k,a,b,len,height,d,c,m);
 const mid=(u1+u2)/2;
 for(const a of [u1,u2])sl(a,y,thick,h-y);
 for(const b of base?[y,h]:[h])sl(mid,b-thick*.5,u2-u1+thick,thick);
}
export function insideWall(g,nav,axis,k,l,r,b,t,gaps,one,two,d=.1){
 splitWall(l,r,b,t,gaps,(x1,x2,y1,y2)=>{
  if(y2<=y1)return;
  strip(g,axis,k,(x1+x2)*.5,y1,x2-x1,y2-y1,d,0x91603d);
  for(const [side,layer]of [[-1,one],[1,two]]){
   if(layer)panel(g,axis,k+side*(d/2+.002),x1,y1,x2,y2,layer[0],layer[1]);
  }
  if(y1<b+.18&&y2>b+.22)nav?.wall(axis,k,x1,x2,d,b>2.9?1:0);
 });
 for(const [a,b,y,h]of gaps){
  for(const dir of [-1,1])frame(g,axis,k+dir*(d*.5+.012),a-.03,b+.03,y,h,.069,.028,0xb97942,false)
 }
}
// Diagonal tongue-and-groove in a convex face. Clipping uses the actual
// opening so neither chevrons nor their recessed seams cross the glazing.
export function boards(g,p,poly,a,step,col,delta=.003,wear=.06,facade=0,mat='plank'){
 const c=Math.cos(a),s=Math.sin(a),r=g.rand;
 let pr=poly.map(([x,y])=>[x*c+y*s,-x*s+y*c]);
 const u=Math.min(...pr.map(q=>q[1])),v=Math.max(...pr.map(q=>q[1]));
 function trim(face,k,sign){
  const out=[];
  for(let i=0;i<face.length;i++){
   const A=face[i],B=face[(i+1)%face.length],h1=sign*(A[1]-k),h2=sign*(B[1]-k);
   if(h1>=0)out.push(A);
   if(h1*h2<0)out.push([A[0]+(B[0]-A[0])*h1/(h1-h2),k]);
  }
  return out;
 }
 const q=([x,y],z)=>p(c*x-s*y,s*x+c*y,z);
 for(let k=Math.floor(u/step)*step;k<v;k+=step){
  const ring=trim(trim(pr,k,1),k+step,-1);
  if(ring.length<3)continue;
  const row=Math.round(k/step),seed=r(0,5);
  const tone=col;
  const wood=tint(tone,r(1-wear,1+wear));
  for(let i=1;i<ring.length-1;i++){
   const f=[ring[0],ring[i],ring[i+1]];
   g.tri(...f.map(x=>q(x,0)),wood,mat,f.flatMap(z=>[z[0]+seed,z[1]]));
  }
  if(facade){
   // Торцевые пропилы ложатся между кромками доски. У окна и
   // выреза под балкон обрезаем их по обеим границам полосы.
   const xs=ring.map(q=>q[0]),pitch=.437;
   for(let x=pitch*(Math.floor(Math.min(...xs)/pitch)+(row%2===0?.5:0));x<Math.max(...xs);x+=pitch){
    const ys=[];
    for(let j=0;j<ring.length;j++){
     const a=ring[j],b=ring[(j+1)%ring.length];
     if((a[0]>x)!==(b[0]>x))ys.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
    }
    if(ys.length!==2)continue;
    const l=Math.min(...ys)+.002,h=Math.max(...ys)-.002,z=facade*.0016;
    if(h-l<.008)continue;
    g.q(q([x-.0019,l],z),q([x+.0015,l],z),q([x+.0015,h],z),q([x-.0019,h],z),tint(wood,.744));
    g.q(q([x+.0015,l],z),q([x+.003,l],z),q([x+.003,h],z),q([x+.0015,h],z),tint(wood,1.127))
   }
  }
  for(let i=0;i<ring.length;i++){
   const A=ring[i],B=ring[(i+1)%ring.length];
   if(Math.abs(A[1]-k)<1e-6&&Math.abs(B[1]-k)<1e-6)g.stick(q(A,0),q(B,0),delta,delta,tint(col,.47),'plain')
  }
 }
}
// Saw-cut diamonds with real openings in the wood. Span also works on the diagonal stair.
export function cutRail(g,A,B,H,count,color,small=true){
 const u=unit(sub(B,A)),v=up,L=norm(sub(B,A)),w=L/count;
 const p=(x,y)=>add(A,add(mul(u,x),mul(v,y)));
 for(let j=0;j<count;j++){
  const part=(f,t)=>p(w*(j+f),H*t);
  const c=tint(color,g.rand(.94,1.04));
  const levels=small?[[0,.02],[.17,.28],[.31,.06],[.55,.39],[.77,.04],[.879,.19],[1,.015]]:[[0,.015],[.36,.38],[.7,.01],[.82,.22],[.98,.015]];
  for(const s of [-1,1])for(let i=1;i<levels.length;i++){
   const [y1,f1]=levels[i-1],[y2,f2]=levels[i];
   const a=part(.5+s*.505,y1),b=part(.5+s*f1,y1),d=part(.5+s*.505,y2),e=part(.5+s*f2,y2);
   g.q(a,b,e,d,c,'plank');
   g.stick(b,e,.017,.008,tint(c,.68),'plank');
  }
  g.stick(part(.003,0),part(.003,1),.012,.012,tint(c,.67),'plain');
 }
 for(const y of [0,H])g.stick(p(-.022,y),p(L+.022,y),.087,.047,tint(color,.78),'plank')
}
export function scrolls(g,p,u,y,w,h,col,nx,ny,wire=.009){
 const W=w/nx,H=h/ny;
 for(let i=0;i<=nx;i++){
  for(let j=0;j<=ny;j++){
   const x=u+i*W,z=y+j*H;
   if(i<nx&&j<ny){
    g.pole(p(x,z),p(x+W,z+H),wire,col,5);
    g.pole(p(x+W,z),p(x,z+H),wire,col,5);
    g.pole(p(x,z+H*.5),p(x+W,z+H*.5),wire*.63,col,5)
   }
   for(let a of [-1,1])for(let b of [-1,1]){
    if((a<0&&i===0)||(a>0&&i===nx)||(b<0&&j===0)||(b>0&&j===ny))continue;
    const pts=[],size=Math.min(W,H)*.123;
    for(let k=0;k<=13;k++){
     const t=k/13*PI*1.78,r=size*(1-.46*k/13);
     pts.push(p(x+a*(size-r*Math.cos(t)),z+b*(size+r*Math.sin(t))));
    }
    g.line(pts,wire*.71,col,5);
   }
  }
 }
}
export function curtains(g,axis,k,a,b,y,t,style='houseLace',s=1){
 const p=plane(axis,k),w=b-a,folds=Math.round(w/.118),n=folds*8;
 const point=(u,v,dy=0)=>{
  const phase=TAU*(u*folds+.135*Math.sin(17*u)+.071*Math.sin(21*u+2*v));
  const ripple=(.014+.015*v)*Math.sin(phase)+.008*Math.sin(phase*2+.63);
  return p(a+w*u+.015*(1-v)*Math.sin(u*12.27),y+(t-y)*v+dy+
   (1-v)*(.027*Math.cos(PI*u*4.4)-.014*Math.cos(PI*u*17)),s*(ripple+.021*Math.sin(u*27+v)-.024*(1-v)))
 };
 for(let i=0;i<n;i++){
  const a=i/n,b=a+1/n,fold=.887+.108*Math.cos(TAU*(a*folds+.137*Math.sin(17*a)));
  const c=tint(0xf8fbff,fold);
  for(let j=0;j<6;j++){
   const l=j/6,h=l+1/6;
   g.q(point(a,l),point(b,l),point(b,h),point(a,h),c,style,[a*w,l*(t-y),b*w,l*(t-y),b*w,h*(t-y),a*w,h*(t-y)]);
  }
  const scallop=u=>-.026-.012*Math.cos(TAU*folds*u*2);
  g.q(point(a,0),point(b,0),point(b,0,scallop(b)),point(a,0,scallop(a)),0xe8e4d6,style,[a*w,0,b*w,0,b*w,.043,a*w,.043]);
  if(i%8===4)g.loop(...point(a,1,.009),.016,.0028,0xd9cfb2,axis,9,1.2)
 }
}
export function windowFrame(g,axis,k,x,y,w,h,side,type='sun',curtain=true){
 const a=x-w/2,b=x+w/2,t=y+h;
 const outer=k+.08*side,inner=k-.071*side,p=plane(axis,outer+.012*side);
 const c=0xfffdf6,z=0xfffdf8;
 const bal=type==='balcony',rear=type==='sun'&&side<0;
 frame(g,axis,k,a,b,y,t,.069,.166,bal?0xfdfdfb:0x805133,true);
 frame(g,axis,outer,a-.039,b+.039,y-.040,t+.04,.079,.044,bal?0xf5f4ea:rear&&x>1?0x98826c:0x79503b,true);
 frame(g,axis,k,a+.044,b-.044,y+.046,t-.046,.048,.108,c,true);
 if(type!=='bath'){
  frame(g,axis,outer+side*.008,a+.013,b-.013,y+.015,t-.015,.053,.026,c,true,'painted');
  if(rear){
   const v=plane(axis,outer+side*.024);
   for(let t0=0;t0<42;t0++){
    const xx=a+g.rand(-.01,w),L=g.rand(.012,.047),yy=t+g.rand(.013,.068);
    g.q(v(xx,yy),v(xx+L,yy+.002),v(xx+L,yy+.005),v(xx+.007,yy+.004),t0%3?0xd6bd93:0x7b553d)
   }
  }
 }
 frame(g,axis,inner,a-.008,b+.008,y-.008,t+.008,.078,.04,0xd99e70,true);
 panel(g,axis,k-.01,a+.024,y+.03,b-.024,t-.032,0xbacdd2,type==='bath'?'bathGlass':'houseGlass');
 const bar=(u,v,W,H)=>strip(g,axis,k+.009*side,u,v,W,H,.093,c,'plain');
 if(type==='vent'){return}
 if(type==='bath'){
  const q=plane(axis,inner-side*.024);
  g.stick(q(a+.029,y+h*.419),q(x+.047,y+h*.516),.011,.017,0x7a786f,'iron');
  g.pole(q(a+.051,y+h*.433),q(a+.051,y+h*.433,-side*.019),.009,0x47443b,8);
  return
 }
 const cols=type==='top'||type==='balcony'?2:3;
 for(let i=1;i<cols;i++)bar(a+w*i/cols,y,.054,h);
 if(type==='porch'){
  bar(x,y+h*.652,w,.044);
  bar(x,y+h*.651,.035,h*.349);
  scrolls(g,p,a+.055,y+.054,w-.11,h-.105,z,4,3,.007);
 }else if(type==='sun'){
  if(!rear||x<1)bar(a+w/6,y+h*.73,w/3,.043);
  const radius=Math.min(w,h)*.102;
  const center=y+h*.49;
  const pts=[];for(let i=0;i<=26;i++)pts.push(p(x+radius*Math.cos(i*TAU/26),center+radius*Math.sin(i*TAU/26)));
  g.line(pts,.013,c,6);
  for(let j=0;j<12;j++){
   const th=TAU*j/12,co=Math.cos(th),si=Math.sin(th);
   const l=Math.min((w*.5-.055)/Math.abs(co),(h*.5-.043)/Math.abs(si));
   g.pole(p(x+co*radius,center+si*radius),p(x+l*co,center+si*l),.009,z,5)
  }
 }
 const recess=type==='balcony'||type==='top'?.082:curtain?.109:.165;
 strip(g,axis,inner-side*(recess/2-.016),x,y-.036,w+.135,.035,recess,0xb27f58);
 if(type==='top')scrolls(g,p,a+.046,y+.057,w-.092,h-.115,0xebe5d9,3,2,.006);
 if(curtain){
  const L=inner-side*.132;
  const drop=type==='porch'?.087:(axis==='z'?.211:x>1?.271:.345);
  curtains(g,axis,L,a-.099,b+.099,y-drop,t+.095,'houseLace',side);
  strip(g,axis,L,x,t+.108,w+.32,.025,.027,0xc2b4a6,'iron');
  for(const z of [a-.126,b+.126])g.pole(plane(axis,L)(z,t+.108),plane(axis,inner)(z,t+.108),.01,0x87735a,8);
 }
}
export function hingeDoor(g,moving,nav,{axis,k,hinge,dir=1,w,h=1.98,y=.54,open=1,paint=0xa46639,inner=paint,kind='pine',name='Дверь',start=0,manual=false,near=1.46}){
 const pivot=new THREE.Group(),p=plane(axis,k);
 pivot.position.set(...p(hinge,y));pivot.name=name;g.target.add(pivot);
 const leaf=forms(pivot,g.materials,130+moving.length),m=dir*w*.5;
 const stripD=(fixed,u,v,a,b,d,color,mat)=>strip(leaf,axis,fixed,u,v,a,b,d,color,mat);
 const glazed=kind==='glazed',metal=kind==='iron',flush=metal||kind==='smooth';
 const ll=Math.min(0,w*dir),rr=Math.max(0,w*dir),handle=(w-.068)*dir,d=plane(axis,0);
 if(glazed){
  const h0=.812;
  stripD(0,m,0,w,h0,.041,paint,'painted');
  for(const a of [ll+.032,rr-.032])stripD(0,a,h0,.064,h-h0,.042,paint,'painted');
  stripD(0,m,h-.075,w,.075,.042,paint,'painted');
  panel(leaf,axis,0,ll+.054,h0,rr-.054,h-.059,0xe0e5d9,'glass');
  frame(leaf,axis,0,ll+.061,rr-.061,h0,h-.068,.018,.05,paint,true,'painted');
  stripD(0,m,h0-.039,w,.042,.049,tint(paint,.97),'painted');
  for(let sign of [-1,1]){
   const st=sign*.032;
   stripD(st,dir*(w-.045),h0-.032,.086,.045,.013,0x67a7aa,'painted');
   leaf.pole(d(handle,h0-.011,st),d(handle,h0-.011,sign*.069),.015,0x95886d,13);
   leaf.pole(d(handle,h0-.011,sign*.063),d(handle,h0-.011,sign*.092),.026,0xb2ae98,17,.031,'iron');
   leaf.loop(...d(handle,h0-.011,sign*.093),.027,.003,0x6d6c64,axis==='z'?'x':'z',21);
  }
 }else if(flush){
  // Гладкое окрашенное полотно. Со стороны зеркала на скобе видна зелёная петля.
  stripD(0,m,.003,w,h-.004,.037,inner,'painted');
  for(let sign of [-1,1]){
   const c=sign<0?inner:paint;
   stripD(sign*.0195,m,.005,w-.002,h-.008,.004,c,'painted');
   if(metal){
    const u=handle;
    if(sign>0){
     const dark=0x493332,bolt=0x422b21;
      leaf.q(d(ll+.003,.008,.022),d(rr-.003,.008,.022),d(rr-.003,h-.007,.022),d(ll+.003,h-.007,.022),0xfdfdfd,'entrance',[1,0,0,0,0,1,1,1]);
      stripD(.023,m,.852,w,.007,.004,dark,'iron');
      for(const a of [ll+.007,rr-.007])stripD(.025,a,0,.012,h,.012,dark,'iron');
      for(const v of [.21,1.691]){
       stripD(.028,dir*.033,v,.062,.097,.016,0x794c3c,'iron');
       leaf.pole(d(0,v-.014,.042),d(0,v+.117,.042),.012,bolt,10);
      }
      // Две части накладки встречаются у косяка. При подходе снимается замок.
      const lip=dir*(w-.009),end=dir*(w-.428),high=1.128;
      stripD(.032,(end+lip)/2,high,Math.abs(lip-end),.047,.016,0x794c3c,'iron');
      strip(g,axis,k+.034,hinge+lip+dir*.146,y+high,.289,.048,.016,0x704837,'iron');
      for(const a of [end+.023*dir,lip-dir*.083,lip-dir*.026])
       leaf.pole(d(a,high+.022,.038),d(a,high+.022,.048),.007,bolt,9);
      for(const a of [.034,.26])g.pole(p(hinge+lip+dir*a,y+high+.021,.041),p(hinge+lip+dir*a,y+high+.021,.048),.006,bolt,8);
      stripD(.033,u,high-.137,.064,.151,.018,0x51372e,'iron');
      leaf.pole(d(u,high-.07,.041),d(u,high-.07,.105),.015,0x887f75,13);
      leaf.oval(...d(u,high-.07,.112),.029,.029,.029,0xd2ccc0,'painted',15,8);
      leaf.loop(...d(u,high-.07,.123),.025,.0036,0xb2a78e,axis==='z'?'x':'z',17);
      for(const a of [lip-dir*.006,lip-dir*.042])stripD(.062,a,high-.079,.011,.092,.057,bolt,'iron');
      const lock=new THREE.Group(),pad=forms(lock,g.materials,148),s=lip-dir*.026;
      lock.name='Навесной замок';pivot.add(lock);
      strip(pad,axis,.077,s,high-.204,.102,.074,.06,0x2f3033,'iron');
      strip(pad,axis,.077,s,high-.208,.106,.008,.067,0x171513,'iron');
      pad.pole(d(s,high-.168,.105),d(s,high-.168,.11),.009,0x171515,9);
      pad.line([d(s-.029,high-.132,.077),d(s-.029,high-.063,.077),d(s-.021,high-.049,.077),d(s,high-.043,.077),d(s+.021,high-.049,.077),d(s+.029,high-.063,.077),d(s+.029,high-.132,.077)],.006,0x968779,8,'iron');
      pad.flush('Дужка и корпус');pivot.userData.lock=lock;lock.visible=start===0;
     }else{
     stripD(-.044,dir*.117,1.669,.195,.034,.014,0xc9cac3,'painted');
     stripD(-.054,handle,.903,.069,.091,.056,0x543b29,'iron');
     stripD(-.052,handle,1.087,.034,.122,.03,0x865125,'plank');
    }
   }else{
    const at=sign*.069;
    for(let y of [.805,.925]){
     leaf.pole(d(handle,y,sign*.02),d(handle,y,sign*.032),.022,0x68685e,15);
     leaf.pole(d(handle,y,sign*.031),d(handle,y,at),.0079,0xa7977b,9)
    }
    leaf.pole(d(handle,.805,at),d(handle,.925,at),.009,0x80725b,12);
    if(sign<0)for(let i=0;i<4;i++){
     const z=.795+i*.007;
     leaf.line([d(handle,z,at-.005),d(w*dir+.007,z+.012,-.058),d(w*dir+.004,z+.017,-.027)],.0048,[0x3a7443,0x386537,0x476847,0x2d532d][i],6,'felt')
    }
   }
  }
 }else if(kind==='wash'||kind==='loft'||kind==='chevron'){
  const bat=kind==='wash',a=kind==='chevron';
  if(kind==='loft'){
   // Та же координатная сетка шпунтовки, что и на простенках за коробкой.
   // Вращаем обшивку вместе с полотном, сохраняя швы при закрытой двери.
   stripD(0,m,.001,w-.002,h-.001,.038,inner,'plank');
   for(const s of [-1,1]){
    const side=(u,v,off=0)=>d(u-hinge,v-y,s*.021+off);
    const x0=hinge+ll,x1=hinge+rr;
    boards(leaf,side,[[x0,y],[x1,y],[x1,y+h],[x0,y+h]],s*.777,.095,s>0?paint:inner,.0035,.083,0,'oiled');
   }
   for(let b of [.19,h-.228])stripD(-.032,m,b,w-.014,.047,.021,tint(inner,.896),'plank')
  }else if(!a){
   const n=6;
   for(let j=0;j<n;j++)stripD(0,ll+w*(j+.5)/n,0,w/n-.0019,h,.043,tint(paint,leaf.rand(.931,1.074)),'oiled');
   for(let sign of [-1,1]){
    if(bat&&sign<0)continue;
    for(const y of bat?[.234,h-.377]:[.19,h-.251])stripD(sign*.028,m,y,w,.038,.018,tint(paint,.824),'plank')
   }
  }else{
   for(let s of [-1,1]){
    const e=m+s*w/2;
    for(let sign of [-1,1])boards(leaf,plane(axis,sign*.018),[[m,0],[e,0],[e,h],[m,h]],-s*.794,.091,sign>0?paint:inner,.0028);
   }
   for(let u of [ll+.014,rr-.014])stripD(0,u,0,.031,h,.043,tint(paint,.906))
  }
  for(let sign of [-1,1]){
   if(a&&sign>0)continue;
   const c=bat?0x96765b:0x4e4030;
   leaf.pole(d(handle,.958,.021*sign),d(handle,.958,.082*sign),.012,c,10);
   leaf.pole(d(handle,.958,.08*sign),d(handle-dir*.071,.958,.08*sign),.0095,c,9)
  }
  if(bat){
   for(let i=0;i<6;i++){
    const P=(u,v)=>d(handle+u*.092*v+.023,.95-v*(.178+.025*Math.sin(i)),-.01+.09+.023*Math.sin(u*PI*2.73)*v);
    const a=i/6-.5,b=a+1/6;
    leaf.q(P(a,.06),P(b,.06),P(b,1),P(a,1),tint(0x887d9e,.86+.034*i),'felt')
   }
  }
 }else{
  stripD(0,m,0,w,h,.041,inner);
  for(const sign of [-1,1]){
   const tone=sign<0?inner:paint,parts=kind==='store'?7:5;
   for(let i=0;i<parts;i++)stripD(sign*.023,dir*w*(i+.5)/parts,.012,w/parts-.003,h-.023,.012,tint(tone,leaf.rand(.928,1.045)),'plank');
   for(const z of [.034,h-.112,kind==='store'?.38:h*.71])stripD(sign*.033,m,z,w-.018,.084,.017,tint(tone,.82));
   if(kind==='store'){
    const D=sign*.031;
    for(let j=0;j<6;j++){
     const u=w*j/6,V=w*(j+1)/6-.003;
     leaf.q(d(u,.014,D),d(V,.014,D),d(V,h-.016,D),d(u,h-.016,D),tint(0xe6c599,leaf.rand(.85,1.125)),'openwood',
       [j*.154,0,j*.154+.155,0,j*.154+.155,1.975,j*.154,1.975])
    }
    if(sign===1)continue;
    leaf.stick(d(dir*.08,.44,sign*.035),d(dir*(w-.08),h-.098,sign*.035),.021,.073,tint(tone,.79));
    leaf.stick(d(dir*(w-.085),.44,sign*.04),d(dir*.085,h-.098,sign*.04),.023,.064,tint(tone,1.204));
   }
   const u=(w-.103)*dir;
   leaf.pole(d(u,.97,sign*.028),d(u,.97,sign*.102),.016,0x624636);
   leaf.pole(d(u,.97,sign*.107),d(u-dir*.115,.97,sign*.107),.016,0x624636)
  }
 }
 for(let y of [.176,h-.248])leaf.pole(d(0,y,.017*open),d(0,y+.075,.017*open),.0076,0x66503b,8);
 leaf.flush(name);
 const angle=open*dir*(axis==='x'?-1:1)*PI*(kind==='store'?.435:kind==='glazed'&&axis==='z'?.396:.506);
 pivot.rotation.y=angle*start;
 // The bath opens out across the route to the room. Reserve a shoulder's
 // clearance from each jamb before triggering that leaf from the veranda.
 const approach=kind==='wash'?w*.5-.14:0;
 moving.push({pivot,angle,amount:start,k,axis,y,center:m+hinge,name,manual,near,open:start===1,approach});
}
export function corrugated(g,origin,end,run,n,amp,col,opts={}){
 const {q,rand:r}=g,span=sub(end,origin),dir=unit(run);
 let normal=unit(cross(span,run));if(normal[1]<0)normal=mul(normal,-1);
 const l=norm(span),w=norm(run),seg=opts.seg||8,N=seg*n,rows=opts.rows||Math.max(1,Math.round(l/1.55)),h=opts.lap??.018;
 for(let j=0;j<rows;j++){
  const start=j/rows-(j?h/l:0),last=(j+1)/rows;
  const shade=tint(col,r(.94,1.04));
  const p=(u,k)=>add(add(origin,add(mul(span,u),mul(run,k/N))),mul(normal,amp*Math.cos(k*TAU/seg)+(u-start)*.006*rows));
  for(let k=0;k<N;k++){
   const t=TAU*k/seg,sl=amp*n*TAU/w;
   const normalAt=a=>unit(add(normal,mul(dir,sl*Math.sin(a))));
   const n0=normalAt(t),n1=normalAt(t+TAU/seg);
   const a=p(start,k),b=p(last,k),c=p(last,k+1),d=p(start,k+1);
   let color=tint(shade,.958+.07*Math.sin((k-k%seg)*.8+j));
   if(k%seg===0&&k%(seg*7)===0)color=tint(color,.76);
   const vert=mul(normal,-.024);
   let u0=w*k/N,u1=w*(k+1)/N;
   const sided=cross(span,run)[1]>=0?1:-1;
   const na=mul(n0,sided),nb=mul(n1,sided);
   q(a,b,c,d,color,opts.mat||'iron',[u0,l*start,u0,l*last,u1,l*last,u1,l*start],[na,na,nb,nb]);
   q(b,add(b,vert),add(c,vert),c,tint(color,.51),'plain');
   if(opts.mat==='slate'){
    if(k===0||k===N-1){
     const l=k===0?a:d,t=k===0?b:c;
     q(l,t,add(t,vert),add(l,vert),tint(color,.66),'slate')
    }
    if(j>0&&k%(seg*4)===0){
     const pin=p(start+.048/l,k);
     g.pole(pin,add(pin,mul(normal,.006)),.013,0x837970,9,.013,'iron');
     g.pole(add(pin,mul(normal,.006)),add(pin,mul(normal,.013)),.007,0xb2a08a,8)
    }
   }
   if(opts.nails!==false&&k%(seg*4)===0)g.cyl(b[0],b[1]-.001,b[2],.016,.012,0x635e55,6);
  }
 }
}

