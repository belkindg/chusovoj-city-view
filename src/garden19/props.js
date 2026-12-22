import {PI,TAU,add,mul,sub,tint,unit,cross} from './forms.js';

export function angleIron(g,a,b,w,c,t=.005,turn=0){
 const u=unit(sub(b,a)),s=unit(cross(u,Math.abs(u[1])>.97?[0,0,1]:[0,1,0])),r=cross(s,u);
 const x=add(mul(s,Math.cos(turn)),mul(r,Math.sin(turn))),y=cross(x,u);
 for(const [A,B]of [[x,y],[y,x]]){
  const v=mul(A,w),depth=mul(B,t),E=add(a,v),F=add(b,v);
  g.q(a,b,F,E,c,'iron');g.q(add(a,depth),add(b,depth),add(F,depth),add(E,depth),c,'iron');
  g.q(E,F,add(F,depth),add(E,depth),tint(c,1.17),'iron')
 }
}
export function pail(g,x,y,z,R=.144,H=.286,color=0xe1dfcb,down=false,material='painted',arch=true){
 const {cyl,loop,line,pole}=g;
 const tube=(l,r,a,b,c,shell=false)=>cyl(x,down?y+H-b:y+a,z,down?r:l,b-a,c,down?36:18,down?l:r,material,!shell);
 const t=R*.77;
 tube(t,R,0,H,color,true);
 tube(t,t,.002,.009,tint(color,.92));
 tube(t*.985,t*1.02,.009,.023,tint(color,.78),true);
 tube(R*1.038,R*1.041,H-.023,H-.009,color,true);
 tube(R*1.055,R*1.042,H-.009,H,tint(color,1.09),true);
 if(!down)tube(R*.983,t*.96,H-.029,H-.027,tint(color,.67),true);
 let Y=down?y+.046:y+H-.046;
 for(let s of [-1,1])pole([x+s*R*.943,Y,z],[x+s*R*1.076,Y,z],.014,0x646358,7);
 let pts=[];
 for(let i=0;i<=12;i++){
  let a=PI*i/12,r=1.082*R;
  pts.push([x+r*Math.cos(a),Y+r*Math.sin(a)*(arch?.91:down?.55:-.69),z+r*Math.sin(a)*(arch?.36:.87)])
 }
 line(pts,.003,0x787774,5);
 pole(pts[5],pts[7],R*.064,0xddd5b7,7)
}
export function jar(g,x,y,z,r,h,col,cap=0xcbc7a9,mat='painted',neck=.73){
 const {cyl}=g;
 cyl(x,y,z,r*.913,h*.055,col,11,r,mat);
 cyl(x,y+h*.054,z,r,h*.691,col,11,r,mat);
 cyl(x,y+h*.74,z,r,h*.156,col,11,r*neck,mat);
 cyl(x,y+h*.88,z,r*neck,h*.086,col,11,r*neck,mat);
 cyl(x,y+h*.95,z,r*(neck+.076),h*.067,cap,12,r*(neck+.071),'painted');
}
export function legs(g,x,y,z,w,d,h,col=0x795039,s=.043){
 const {box}=g;
 for(let side of [-1,1]){
  for(let e of [-1,1])box(x+(w/2-s*.97)*side,y,z+(d/2-s*.97)*e,s,h,s,col,'plank');
  box(x+(w/2-s*.97)*side,y+h-.093,z,s*.46,.082,d-s*2,col,'plank');
  box(x,y+h-.093,z+(d/2-s*.97)*side,w-s*2,.082,s*.46,col,'plank')
 }
}
export function table(g,x,y,z,w,d,h,col=0x78432a,cloth=false){
 legs(g,x,y,z,w,d,h-.037,col);
 g.box(x,y+h-.038,z,w,.041,d,tint(col,1.12),'plank');
 if(cloth){
  const {q}=g,l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,Y=y+h+.006;
  q([l,Y,b],[r,Y,b],[r,Y,a],[l,Y,a],0xfff8eb,'check',[0,0,w,0,w,d,0,d]);
  // One continuous hem. The corners hang lower and fold diagonally,
  // with the green check carried from the top to each hanging edge.
  for(const side of [-1,1])for(const along of [0,1]){
   const span=along?d:w,n=Math.ceil(span*37);
   const point=(i,t)=>{
    const u=i/n,v=(u-.5)*span;
    const edge=Math.pow(Math.abs(2*u-1),5);
    const wave=Math.sin(v*31+side*3.11)+.45*Math.sin(65*v-1.2*t);
    const spread=t*(.015+.012*wave*(1-edge)+edge*.045);
    const corner=t*(.060*(2*u-1)*edge);
    const y=Y-t*(.124+edge*.064+.008*(1-edge)*wave);
    return along?[x+side*(w/2+spread),y,z+v+corner]:[x+v+corner,y,z+side*(d/2+spread)];
   };
   const coords=(i,t)=>along?[side>0?w+.14*t:-.14*t,d-i*d/n]:[i*w/n,side>0?-.14*t:d+.14*t];
   for(let i=0;i<n;i++)for(let j=0;j<5;j++){
    const t=j/5,T=(j+1)/5;
    q(point(i,t),point(i+1,t),point(i+1,T),point(i,T),0xfff8eb,'check',
      [...coords(i,t),...coords(i+1,t),...coords(i+1,T),...coords(i,T)]);
    if(!j)g.pole(point(i,1),point(i+1,1),.0017,0xcad0b4,5);
   }
  }
 }
}
export function cup(g,x,y,z,c=0xe9e8d7,w=.042){
 g.cyl(x,y,z,w*.85,w*2.02,c,13,w,'painted',false);
 g.cyl(x,y+w*1.78,z,w*.956,.002,0x603e26,13);
 g.loop(x+w,y+w*1.05,z,w*.542,.005,c,'z',11,1.25);
 g.cyl(x,y+w*1.983,z,w*1.025,.004,0xc7925f,13,w*1.035,'painted',false)
}
// Upholstered edges, with a narrow stitched piping around the upper curve.
export function cushion(g,x,y,z,w,d,h,c,m='felt',radius=.065,lean=0){
 let last=null;
 const a=w*.5,b=d*.5,H=Math.min(h*.26,.052),r=Math.min(a*.79,b*.79,radius);
 const levels=[[0,.48],[H*.32,.15],[H,0],[h-H,0],[h-.24*H,.16],[h,.61]];
 for(let j=0;j<levels.length;j++){
  const [v,k]=levels[j],ring=[],ss=v/h,dx=ss*lean;
  const R=(1-k)*r;
  for(let q=0;q<4;q++)for(let i=0;i<=3;i++){
   const t=(q+i/3)*PI*.5,u=(q===0||q===3?a-r:r-a)+Math.cos(t)*R,vv=(q<2?b-r:r-b)+Math.sin(t)*R;
   ring.push([x+dx+u,y+v,z+vv]);
  }
  for(let i=0;i<ring.length;i++){
   const t=(i+1)%ring.length,A=ring[i],B=ring[t];
   if(last){
    const u=Math.hypot(B[0]-A[0],B[2]-A[2]),v0=levels[j-1][0];
    g.q(last[i],A,B,last[t],tint(c,[1,.67,.844,.98,1.03,1.02][j]),m,[0,v0,0,v,u,v,u,v0])
   }
   if(!j||j===5){
    const center=[x+dx,y+v,z],uv=p=>[p[0]-x,p[2]-z];
    g.tri(center,B,A,c,m,[...uv(center),...uv(B),...uv(A)])
   }
  }
  if(j===4)g.line([...ring,ring[0]],.0042,tint(c,.811),4);
  last=ring;
 }
}
export function frameArt(g,x,y,z,w,h,s=1){
 g.box(x,y,z,.041,h,w,0x543521,'plank');
 g.box(x+.022*s,y+.014,z,.011,h-.028,w-.028,0xba8b4f,'painted');
 const P=(u,v,d=0)=>[x+s*(.029+d),y+.03+v*(h-.06),z+(u-.5)*(w-.06)];
 // Видимая часть зимнего пейзажа над диваном, фото 130.
 g.q(P(0,0),P(1,0),P(1,1),P(0,1),0xfcf8ed,'winter',[0,0,1,0,1,1,0,1]);
 for(let h of [0,1])g.pole(P(h,0),P(h,1),.003,0xeece95,7)
}
