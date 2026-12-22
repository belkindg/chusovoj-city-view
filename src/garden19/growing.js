import {add,sub,mix,unit,mul,up,cross,norm,PI,TAU,tint,blend} from './forms.js';
import {foldedLeaf,corolla} from './botany.js';
export const uv=[.003,.002,.997,.002,.997,.998,.003,.998];
export const direction=(a,d,h)=>[d*Math.cos(a),h,d*Math.sin(a)];
export function shoot(g,A,B,w,c,m='leaf',roll=0,curl=0){
 const d=unit(sub(B,A)),a=unit(cross(d,Math.abs(d[1])>.985?[1,0,0]:up)),b=cross(d,a);
 const V=mul(add(mul(a,Math.cos(roll)),mul(b,Math.sin(roll))),w*.5);
 const base=add(A,V),Q=sub(A,V),tip=add(B,V),U=sub(B,V);
 if(curl===0)g.q(Q,base,tip,U,c,m,uv,null,[.605,.605,1,1]);
 else{
  const M=add(mix(A,B,.56),[0,curl,0]),r=add(M,V),s=sub(M,V);
  g.q(Q,base,r,s,c,m,[0,0,1,0,1,.56,0,.56],null,[.61,.59,.91,.94]);
  g.q(s,r,tip,U,c,m,[0,.56,1,.56,1,1,0,1],null,[.94,.91,1,1]);
 }
}
export function head(g,P,D,c,tex='bloom',k=3){
 const a=g.rand(0,TAU),h=D*.53;
 for(let i=0;i<k;i++){
  const t=a+PI*i/(k-1||1);
  const u=direction(t,h,0),v=i===0?direction(t+PI*.5,h*.91,h*g.rand(-.54,.65)):direction(t+PI*.5,h*.185,h*.92);
  g.q(sub(sub(P,u),v),sub(add(P,u),v),add(add(P,u),v),add(sub(P,u),v),tint(c,1-i*.036),tex,uv)
 }
}
function tomato(g,x,z,i,s){
 const {rand:r,pole,oval,line}=g,H=r(1.116,1.593),F=.562,X=x+r(-.059,.064),Z=z+r(-.074,.074),T=F+H;
 const points=[];
 // Tie the top of each shoot towards the centre wire under the glass.
 const underGlass=pt=>{
  pt[0]=Math.max(-6.529,Math.min(1.571,pt[0]));
  pt[2]=Math.max(-13.344,Math.min(-11.055,pt[2]));
  pt[1]=Math.min(pt[1],2.576-.644*Math.abs(pt[2]+12.195));
  return pt;
 };
 for(let j=0;j<16;j++){
  let u=j/15;
  const P=underGlass([X+.05*Math.sin(i+j*.51),F+H*u,Z+.048*Math.cos(i*.5+j*.63)-s*.147*u*u*u]);
  if(j)pole(points[j-1],P,.0095-.005*u,0x65833a,5,.009-.005*u,'plain',false);
  points.push(P)
 }
 const base=[X+.039,F-.028,Z+s*.015],top=[X+.031+r(-.054,.04),F+r(.669,1.009),Z+s*.024];
 g.stick(base,top,.03,.026,blend(0x7D6042,0xd7b88c,r()),'plank',r(-.31,.31));
 line([[X+.041,F,Z],points[4],points[10],[x,2.188,z]],.0033,0xeee5d0,5);
 for(let k of [3,6]){
  const A=points[k],B=mix(base,top,Math.min(.989,(A[1]-base[1])/(top[1]-base[1])));
  line([add(A,[0,.002,z<Z?-.012:.012]),add(B,[.021,.012,.007]),add(B,[.018,.002,-.023]),A],.0035,k===3?0xe2d6ae:0xbeaa84,4);
 }
 if(i%3===2)g.loop(x,2.183,z,.017,.0031,0xeee9cd,'x',12);
 for(let j=2;j<16;j++){
  let a=j*2.397+i*s+.06,H=.251+.084*Math.cos(i+j),A=points[j],B=underGlass(add(A,direction(a,H,(j>12?.115:.084)*r(.2,1.61))));
  const c=blend(0x326425,0x70a13d,r());
  pole(A,B,.0044,0x779e49,4,.0019,'plain',false);
  for(let k=0;k<6;k++){
   const l=mix(A,B,.23+k*.14),h=.131*r(.81,1.37);
   const v=underGlass(add(l,direction(a+(k%2?1:-1)*r(.73,1.086),h,r(-.092,.053))));
   shoot(g,l,v,h*.633,tint(c,r(.767,1.176)),'tomLeaf',r(-1.04,1.057),.028)
  }
  foldedLeaf(g,B,underGlass(add(B,direction(a,.149,-.067))),.094,tint(c,1.171),'tomLeaf',r(-.559,.617),.022,.018,2,underGlass);
  if(j>11&&j%2===1)head(g,B,.032,0xffcd30,'bloom',2);
  if(j%4===1&&j<14){
   const angle=-s*PI*.5+s*r(-1.21,1.244);
   const branch=add(A,direction(angle,r(.093,.167),-.044));
   pole(A,branch,.0043,0x648333,5,.0034,'plain',false);
   const elongated=(s<0?i%3===1:i%4===2);
   let n=Math.floor(r(4,elongated?10:7)),last=branch;
   for(let k=0;k<n;k++){
    const e=k*2.397+angle,d=r(.028,.043)*(1-.036*k);
    const kn=add(branch,direction(angle,.011*k,-.025*k));
    if(k)pole(last,kn,.0027,0x5e7c26,4,.00197,'plain',false);
    last=kn;
    const p=add(kn,direction(e,.046-.003*k,-.027)),H=d*(elongated?1.48:.936);
    pole(kn,p,.0029,0x6d8826,4,.0024,'plain',false);
    const C=r()<.071&&j<=6?blend(0xdd6727,0xcaa633,r()):blend(0x6f982e,0xbcc953,r());
    const R=elongated?d*.857:d;
    oval(p[0],p[1]-H*.866,p[2],R,H,R,tint(C,k<3?1.027:.96),'fruitSkin',9,5);
    if(elongated)oval(p[0],p[1]-H*1.701,p[2],R*.476,H*.264,R*.476,C,'fruitSkin',6,3);
    for(let t=0;t<5;t++){
     const phi=t*TAU/5+e,u=add(p,direction(phi,R*.738,-H*.136));
     g.tri(add(u,direction(phi,R*.243,.002)),add(p,direction(phi+1.51,.005,.007)),add(p,direction(phi-1.51,.005,.006)),0x52712b);
    }
   }
  }
 }
}
// Огуречная плеть ложится по внутренней стороне дуги, с учётом прогиба между торцами.
function insideHoop(p){
 p[0]=Math.max(-12.055,Math.min(-9.305,p[0]));
 p[2]=Math.max(6.027,Math.min(10.014,p[2]));
 const arch=1.42-.084*Math.sin((p[2]-5.96)*PI/4.12);
 p[1]=Math.min(p[1],.676+arch*Math.sqrt(1-((p[0]+10.68)/1.46)**2));
 return p
}
export const cucumberZ=(i,s)=>6.267+i*.483+(s>0&&i===0?.176:0);
export const hoopLine=1.835;
function cucumber(g,x,z){
 const {rand:r,pole,line}=g,X=x+r(-.087,.091),Z=z+r(-.045,.043),h=r(1.39,1.718),y=.222;
 const P=i=>insideHoop([X+.055*Math.sin(i),y+i*h/13,Z+.062*Math.cos(i*.69)]);
 line([[x,y,z],P(5),[x,hoopLine,z]],.0028,0xcdceb5,5);
 for(let i=1;i<14;i++){
  const a=i*2.41+x,P0=P(i),Q=insideHoop(add(P0,direction(a,r(.108,.21),r(.016,.159))));
  pole(P(i-1),P0,.007,0x6f9637,5,.006,'plain',false);pole(P0,Q,.005,0x608b33,4);
  let w=r(.163,.287);
  const V=add(Q,direction(a,w*.87,r(-.161,.009)));
  insideHoop(V);
  foldedLeaf(g,Q,V,w*1.213,blend(0x326224,0x80aa41,r()),'squash',r(-.712,.735),.044,.047,3,insideHoop);
  if(i%3===2&&i<12){
   const base=mix(P0,Q,.456),D=add(base,[.022,-r(.113,.206),-.006]);
   const p=u=>add(mix(base,D,u),[.009*Math.sin(PI*u),0,.024*Math.sin(PI*u)]);
   for(let j=0;j<5;j++){
    const R=t=>.007+.017*Math.sin(Math.PI*t)**.547;
    pole(p(j/5),p((j+1)/5),R(j/5),tint(0x326a25,.82+.123*j),9,R((j+1)/5),'felt',false);
    for(let k=0;k<4;k++)g.oval(...add(p(j/5),direction(k*1.7,R(j/5),.001)),.002,.004,.002,0x90ad4a,'plain',4,2)
   }
   corolla(g,D,.026,0xeab834,'phlox',a,1.986);
  }
  if(i>5){
   const tend=[];
   for(let j=0;j<15;j++)tend.push(insideHoop(add(P0,direction(i+TAU*j/6,.016,.005*j))));
   line(tend,.0016,0xadc647,3)
  }
  if(i>4&&i%2)corolla(g,mix(P0,Q,.61),.052,0xffd434,'phlox',a,1.227)
 }
}
export function vines(g){
 for(let s of [-1,1]){
  const z=-12.195+s*.77;
  g.line([[-6.603,2.181,z],[1.705,2.181,z]],.004,0x929582,4);
  for(let i=0;i<15;i++)tomato(g,-6.266+i*.521,z,i,s);
  const x=-10.68+s*.755;
  g.line([[x,hoopLine,5.988],[x,hoopLine,10.018]],.004,0x9e9b8b,5);
  for(let i=0;i<8;i++)cucumber(g,x,cucumberZ(i,s))
 }
 g.flush('Помидоры и огурцы')
}
