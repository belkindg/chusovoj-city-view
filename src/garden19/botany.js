// Листья в ближнем плане. Черешок в середине нижней кромки,
// прожилки, вырезы и зубцы следуют форме своего листа.
import {random,PI,TAU,sub,add,mul,tint,mix,cross,unit,up,blend} from './forms.js';
const s=Math.sin,c=Math.cos;
const px=(g,k)=>g.fillStyle='rgb('+k+','+k+','+Math.round(k*.95)+')';
function trace(g,pts,style,width=1,fill=false){
 g.beginPath();g.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
 if(fill){g.closePath();g.fillStyle=style;g.fill()}
 else {g.lineWidth=width;g.strokeStyle=style;g.stroke()}
}
function lamina(g,n,r,key){
 const pumpkin=key==='squash',currant=key==='currant',tomato=key==='tomLeaf',cabbage=key==='cole',hosta=key==='funkia',beet=key==='beetleaf',berry=key==='victoria';
 const base=pumpkin||currant?.766:hosta?.868:.985;
 const tooth=berry?19:currant?29:tomato?12:7,amount=berry?.108:pumpkin?.087:currant?.105:tomato?.187:beet?.072:cabbage?.041:.022;
 function pt(t,k=1,smooth=false){
  const a=t/PI,f=tooth*a%1,tip=f>.75?(1-f)*4:f/.75;
  const scallop=amount*(tip-.4)+.014*s(24*t+1);
  let x=s(t),y=c(t);
  if(pumpkin||currant){
   const v=1+.19*Math.cos(5*t)+.037*Math.cos(9*t)+(smooth?0:scallop);
   x*=v*.811;y*=v*.8;
   return [n*(.5+.505*x),n*(.465-.469*y-.125*Math.pow(Math.max(0,-c(t)),7))];
  }
  if(tomato)x*=.78+.16*s(7*t)+.093*c(13*t)+.087*s(16*t);
  if(berry)x*=.897+.105*c(t);
  if(cabbage)x*=.937+.103*c(t)+.025*s(14*t);
  if(hosta)x*=1-.24*y;
  if(beet)x*=.923+.15*c(t)+.033*s(7*t);
  x*=.944+(smooth?0:scallop);
  return [n*(.5+.49*x+.009*s(y*4)),n*(.497-.471*y-(hosta?.106*Math.pow(Math.max(0,-y),7):0)+(smooth?0:.153*scallop))];
 }
 const outline=[];
 for(let sign of [-1,1]){
  for(let i=0;i<=216;i++){
   const t=(sign<0?i/216:1-i/216)*PI;
   let [x,y]=pt(t);outline.push([n*.5+sign*(x-n*.5)*(sign<0?.99:.957),y])
  }
 }
 const grad=g.createLinearGradient(2,n*.28,n*.986,n*.67);
 for(const [v,col]of [[0,hosta?'#ffffcc':'#acb294'],[.08,hosta?'#f2f0a5':'#d7dcca'],[.32,'#efefdc'],[.49,'#d7d9bf'],[.511,'#a3a997'],[.74,'#cbd3b9'],[.915,hosta?'#e6e9b2':'#e2e9dd'],[1,'#fafbec']])grad.addColorStop(v,col);
 g.save();trace(g,outline,grad,1,true);g.clip();
 const stem=[n*.5,n*base],vein=beet?'#bf4a48cf':'#ffffd6bb';
 for(let dir of [-1,1])for(let j=0;j<10;j++){
  let t=.226+j*.277,spread=pt(t,1,true),x=n*.5+dir*(spread[0]-n*.5),y=spread[1];
  let A=[n*.5,n*Math.min(base,.146+j*.085)],B=[x,y];
  if(pumpkin||currant||hosta)A=stem;
  const M=[(A[0]*1.67+x)/2.67,(A[1]*.807+y)/1.807];
  g.beginPath();g.moveTo(...A);g.quadraticCurveTo(...M,x,y);
  g.lineWidth=hosta?1.42:(pumpkin||currant?1.91:cabbage?2.74:1.44);g.strokeStyle=vein;g.stroke();
  for(let k=1;k<8;k++){
   let u=.111*k,X=(1-u)**2*A[0]+2*(1-u)*u*M[0]+u*u*x,Y=(1-u)**2*A[1]+2*(1-u)*u*M[1]+u*u*y;
   for(let sign of [-1,1]){
    let v=t+sign*.224,l=pt(v,1,true);
    trace(g,[[X,Y],[.627*X+.373*(n*.5+dir*(l[0]-.5*n)),.627*Y+.373*l[1]]],beet?'#e38b8477':'#ffffd454',.82)
   }
  }
 }
 for(let i=0;i<2600;i++){
  let x=r(0,n),y=r(0,n),w=r(.2,2.1);
  g.fillStyle=i%3?'#f4ffda26':'#27371928';g.beginPath();g.ellipse(x,y,w*.72,w*1.41,r(-3,3),0,TAU);g.fill()
 }
 if(cabbage||pumpkin)for(let j=0;j<38;j++){
  let a=r(0,TAU),q=r(.052,.333)*n,X=n/2+s(a)*q,Y=n/2+c(a)*q;
  g.fillStyle=pumpkin?'#fafbee43':'#f2f6fd45';g.beginPath();g.ellipse(X,Y,r(1,7),r(4,15),a,0,TAU);g.fill()
 }
 g.restore();
 trace(g,[[n*.501,n],[n*.5,n*(pumpkin||currant?.75:.65)],[n*.5,.14*n]],vein,beet?4.5:2.34);
 trace(g,[[n*.5,n],[n*.501,n*base]],'#afb693',4.6)
}
function fineLeaf(g,n,r,isSilver){
 function frond(x,y,len,t,w,depth){
  let a=x+s(t)*len,b=y-c(t)*len;
  trace(g,[[x,y],[a,b]],'#b2b794',w);
  if(depth){
   const count=depth===2?9:7;
   for(let j=0;j<count;j++){
    const k=.16+.78*j/count,spread=len*(depth===2?.47:.265)*Math.pow(1-k,.59);
    for(let dir of [-1,1]){
     const z=k+(dir===1?.029:0);
     frond(x+z*(a-x),y+z*(b-y),spread*r(.8,1.15),t+dir*r(.83,1.31),w*.53,depth-1);
    }
   }
  }else{
   g.save();g.translate(a,b);g.rotate(t);px(g,r(152,249)|0);
   g.beginPath();g.ellipse(0,0,w*(isSilver?2.86:1.42),len*.905,0,0,TAU);g.fill();g.restore();
  }
 }
 frond(n*.5,n,n*.889,.018,isSilver?11:4.9,isSilver?1:2);
}
function floret(g,n,r,key){
 // Цветки анютиных глазок, бархатцев и флоксов с несколькими ярусами лепестков.
 const dahlia=key==='dahlia',hydra=key==='hydra',pansy=key==='viola',phlox=key==='phlox'||hydra,blue=key==='lobelia',aster=key==='star',peony=key==='peony';
 const count=pansy||phlox||blue?1:dahlia?7:peony?5:aster?3:4;
 g.translate(n/2,n/2);g.scale(n/256,n/256);
 for(let i=0;i<count;i++){
  let N=hydra?4:pansy||phlox||blue?5:dahlia?Math.round(24-i*1.742):peony?13:aster?32:19;
  let long=117*(1-i/(count+.61)),thin=dahlia?.194+i*.016:hydra?.773:pansy?.82:phlox?.645:blue?.5:aster?.111:peony?.362:.255;
  for(let j=0;j<N;j++){
   g.save();g.rotate(j*TAU/N+i*.331+r(-.066,.066));
   const len=long*r(.884,1.033)*(blue&&j<2?.69:1),w=len*thin;
   const v=g.createLinearGradient(0,-len,0,0);
   v.addColorStop(0,'#fffef1');v.addColorStop(.21,'#eee8dd');v.addColorStop(.595,pansy?'#534856':hydra?'#e2e9bd':'#cfc2b5');v.addColorStop(1,pansy?'#23202a':hydra?'#888a58':'#624638');
   g.fillStyle=v;
   g.beginPath();g.moveTo(0,0);
   if(dahlia){
    g.bezierCurveTo(-w*.735,-len*.194,-w*.791,-len*.642,.106*w,-len);
    g.bezierCurveTo(w*.891,-len*.716,w*.624,-len*.29,0,0);
   }else{
   g.bezierCurveTo(-w*.76,-len*.277,-w*1.15,-len*1.031,-w*.33,-len*.986);
   g.bezierCurveTo(-w*.13,-len*.959,w*.12,-len*.866,w*.34,-len*.987);
   g.bezierCurveTo(w*1.13,-len*1.002,w*.64,-len*.296,0,0);
   }
   g.fill();
   for(let d=-2;d<=2;d++)trace(g,[[0,0],[w*.108*d,-len*.426],[w*.192*d,-len*.91]],'#fff7ce4d',1.185);
   g.restore();
  }
 }
 const size=aster?24:blue?23:phlox?14:peony?12:15;
 g.fillStyle=blue||phlox?'#fdfbf0':'#cca34d';g.beginPath();g.arc(0,0,size,0,TAU);g.fill();
 for(let j=0;j<28;j++){
  const t=j*2.4,w=r(.5,size);
  g.fillStyle=j%2?'#fffedf':'#845542';g.beginPath();g.arc(w*c(t),w*s(t),r(.78,1.714),0,TAU);g.fill()
 }
}
export function plantskins(canvas,paint,m){
 const R=random(864);
 for(const key of ['squash','currant','tomLeaf','cole','funkia','beetleaf','victoria','plume','silver','viola','phlox','lobelia','star','peony','tagetes','hydra','dahlia']){
  const seed=R(0,1e7)|0,rand=random(seed);
  const tex=canvas(256,(g,n)=>{
   if(key==='plume'||key==='silver')fineLeaf(g,n,rand,key==='silver');
   else if(['viola','phlox','lobelia','star','peony','tagetes','hydra','dahlia'].includes(key))floret(g,n,rand,key);
   else lamina(g,n,rand,key)
  });
  paint(key,tex,{alphaTest:.395,alphaToCoverage:true});
  m[key].onBeforeCompile=m.leaf.onBeforeCompile;
 }
}


// Широкая пластинка с изогнутой средней жилкой. По длине она
// приподнята у стебля и к концу опускается под собственным весом.
export function foldedLeaf(g,A,B,w,col,mat,angle,rise,cup,n=4,limit){
 const u=unit(sub(B,A)),z=unit(cross(u,Math.abs(u[1])<.99?up:[1,0,0])),v=cross(z,u);
 const D=mul(add(mul(z,c(angle)),mul(v,s(angle))),w*.5),K=unit(cross(D,u));
 let last;
 for(let j=0;j<=n;j++){
  const t=j/n,W=s(PI*t),p=add(mix(A,B,t),[0,W*rise,0]);
  const row=[-1,0,1].map(a=>add(add(p,mul(D,a)),mul(K,cup*(.6+.4*W)*a*a+.009*a*s(15*t))));
  if(limit)row.forEach(limit);
  if(j)for(let i=0;i<2;i++){
   const a=i*.5,b=a+.5,L=(j-1)/n;
   g.q(last[i],last[i+1],row[i+1],row[i],tint(col,i?1:.923),mat,[a,L,b,L,b,t,a,t],null,[.57+.46*L,.53+.46*L,.57+.46*t,.56+.46*t])
  }
  last=row;
 }
}
export function corolla(g,P,D,col,mat,angle=0,lean=.4){
 const u=[c(angle),0,s(angle)],v=[-s(angle)*c(lean),s(lean),c(angle)*c(lean)];
 const normal=[s(angle)*s(lean),c(lean),-c(angle)*s(lean)],o=add(P,mul(normal,-.19*D));
 const corner=(x,y)=>add(P,add(mul(u,x*D*.5),mul(v,y*D*.5)));
 const a=corner(-1,-1),b=corner(1,-1),p=corner(1,1),d=corner(-1,1);
 g.tri(a,b,o,col,mat,[0,0,1,0,.5,.5]);
 g.tri(b,p,o,tint(col,.962),mat,[1,0,1,1,.5,.5]);
 g.tri(p,d,o,col,mat,[1,1,0,1,.5,.5]);
 g.tri(d,a,o,tint(col,.923),mat,[0,1,0,0,.5,.5]);
}
export function phlox(g,x,y,z,h,n=14,tone=0xfffaf2){
 const {rand:r,pole}=g;
 for(let i=0;i<n;i++){
  const a=i*2.39,k=r(.06,.392),height=h*(1.11-k*.83)*r(.79,1.079);
  const A=[x+r(-.052,.041),y,z+r(-.052,.045)],B=add(A,[k*c(a),height,k*s(a)]);
  pole(A,B,.0057,0x5c7824,4,.0024,'plain',false);
  for(let j=1;j<9;j++){
   let p=mix(A,B,j*.101),w=r(.078,.156),a0=a+j*1.45;
   for(let side of [-1,1]){
    const O=add(p,[w*c(a0)*side,r(-.046,.061),w*s(a0)*side]);
    foldedLeaf(g,p,O,w*.465,blend(0x476927,0x9ead38,r()),'leaf',r(-.63,.63),.041,.006,2)
   }
  }
  for(let j=0;j<28;j++){
   let theta=2.39*j+a,rho=(j+.15)/28,L=(.079-.041*rho)*r(.81,1.22);
   let C=add(B,[L*c(theta),rho*.154-.046,L*s(theta)]);
   corolla(g,C,r(.037,.068),tint(j%8?tone:0xfcdcec,r(.79,1.13)),'phlox',theta+1.57,r(.28,1.57))
  }
 }
}
export function lowBlue(g,x,y,z,w){
 const r=g.rand;
 for(let i=0;i<44;i++){
  let t=i*2.4,d=w*r(.11,.575),h=(w*.65-d*.689)*r(.66,.898);
  const A=[x,y,z],B=[x+c(t)*d,y+h,z+s(t)*d];
  foldedLeaf(g,A,B,r(.065,.127),blend(0x1b4528,0x447638,r()),'twig',r(-2.33,1.34),.046,.009,2);
  for(let j=0;j<4;j++){
   let p=add(B,[.047*c(j*1.57+t),r(-.037,.041),.047*s(j*1.57+t)]);
   corolla(g,p,r(.022,.052),blend(0x352399,0x7f9bef,r()),'lobelia',t+j*.52,r(0,1.496))
  }
 }
}

