import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, mix, light, trim, metal, shadow, entry, gable, flat, solid, levels } from './newtown_forms.js';
import { sign, printPanel, fill, word, poly, guard, barrier } from './old_street_art.js';

export const bone=paint('#e7e2d8'),warm=paint('#d0c4ac'),brown=paint('#734838');
export const yellow=paint('#e4b936'),dark=paint('#313435'),oxide=paint('#7e3d2d');
export function boxRing(p,u,v,s,t){return [p(u,v),p(s,v),p(s,t),p(u,t)];}
export function body(c,r,h,col,mat='plaster',plinth=.24,base='#706456',y){
  y??=levels(c.at,r).base;
  const sides=solid(c,r,y,h,col,mat,plinth,base);
  return {y,r,sides,h,f:sides[0]};
}
export function cap(c,o,roof='#86847a',wall=metal,h=.18){
  flat(c,o.r,o.y,o.h,roof,wall,h);
}
export function sill(c,f,u,lo,w,h,panes=2,t=0,clr=bone,cross=false){
  light(c,f,u,lo,w,h,panes,t,clr,.058,cross);
  if(w<1.41)return;
  if(t%6===0||t%6===4){
    const a=u-w*.5+.097;
    plane(c.b,f,a,a+w*(t%6?.133:.257),lo+.102,lo+h-.101,.136,paint(t%6?'#807872':'#afa694'));
  }else if(t%7===0)plane(c.b,f,u-w*.5+.077,u+w*.5-.077,lo+h*.61,lo+h-.118,.135,paint('#b8b5ae'));
}
// Corrugated, painted sheet. Add narrow regular folds just in front
// of the cladding and stay behind the trim and recessed panels.
export function sheet(c,f,lo,hi,col,l=0,r=f.length,step=.186,horizontal=true,d=.014){
  c.detail(b=>{
    const tint=tone(col,.784);
    if(horizontal)for(let t=lo;t<hi;t+=step)plane(b,f,l,r,t,t+.024,d,tint);
    else for(let t=l;t<r;t+=step)plane(b,f,t,t+.021,lo,hi,d,tint);
  });
}
export function paneRows(c,f,rows,n,w=1.48,h=1.57,fill=bone,a=0,r=f.length,cross=false){
  const span=(r-a)/n;
  for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
    const u=a+(i+.5)*span;
    sill(c,f,u,rows[j],Math.min(w,span-.33),h,w>2.28?3:2,i+j*n,fill,cross);
  }
}
export function door(c,f,u,col,w=1.17,glazed=true,base=.148,d=.052){
  entry(c,f,u,base,w,2.175,col,d,false,glazed);
}
export function bow(c,f,u,y,w,depth,roof='#583b34',columns=false){
  const B=c.b,col=paint(roof);
  const q=(i,d,v=0)=>f.point(u+i*w/18,y+(.33+.013*w)*(1-i*i/81)+v,d);
  for(let i=-9;i<9;i++){
    B.quad(q(i,.025),q(i,depth),q(i+1,depth),q(i+1,.025),col);
    beam(B,q(i,depth),q(i+1,depth),.071,.092,tone(col,.741));
    if(i%3===0)beam(B,q(i,.034),q(i,depth),.054,.054,tone(col,1.3));
  }
  for(const side of [-9,9]){
    if(columns){
      const [x,,z]=q(side,depth-.13);
      beam(B,[x,c.at(x,z)-.056,z],q(side,depth-.13),.104,.104,tone(col,.87));
    }else beam(B,q(side,.037,-.361),q(side,depth-.13),.056,.067,tone(col,.75));
  }
}
export function rolling(c,f,u,w,h,clr='#d1ccc3',bottom=.1,lit=false){
  const l=u-w/2,r=u+w/2,t=bottom+h,b=c.b,clad=paint(clr);
  block(b,f,l-.128,r+.128,bottom-.18,t+.162,.026,.152,tone(clad,.641));
  plane(b,f,l,r,bottom,t,.159,clad);
  if(lit)for(let a=l+.23;a<r-.63;a+=.716){
    plane(b,f,a-.053,a+.65,t-.893,t-.351,.188,bone);
    plane(b,f,a,a+.594,t-.842,t-.412,.205,shadow);
  }
  sheet(c,f,bottom,t,clr,l,r,.241,true,.169);
  for(const a of [l,r])block(b,f,a-.071,a+.071,bottom-.03,t+.06,.142,.225,bone);
  block(b,f,l-.19,r+.19,t,t+.198,.068,.267,tone(clad,1.08));
  const foot=(s,p)=>{const [x,,z]=f.point(s,0,p);return [x,c.at(x,z)+.074,z]};
  b.quad(f.point(l,bottom+.014,.192),f.point(r,bottom+.014,.192),foot(r,.722),foot(l,.722),tone(clad,.697));
  c.detail(m=>{
    block(m,f,l,r,bottom,bottom+.087,.169,.219,metal);
    block(m,f,l+.148,l+.31,bottom+.261,bottom+.323,.177,.297,metal);
  });
}

// Three-dimensional steel door reveal and dark workshop interior.
// A set-back rear plane remains behind the entrance collision line.
export function openBay(c,f,u,w,h,clr=bone,apron=.54){
  const b=c.b,l=u-w/2,r=u+w/2,d=.142+apron,Y=.104;
  block(b,f,l-.19,l+.11,-.282,h+.186,.007,d,clr);
  block(b,f,r-.11,r+.19,-.282,h+.186,.007,d,clr);
  block(b,f,l,r,h,h+.186,.028,d,clr);
  block(b,f,l+.111,r-.111,h-.406,h,.08,d-.132,tone(clr,.87));
  printPanel(c,f,l+.067,r-.067,-.063,h-.304,.094,256,236,(g,W,H)=>{
    fill(g,'#272420',W,H);
    for(const t of [0,1]){
      const x=t?256:0,y=t?194:64,a=t?163:93;
      poly(g,t?'#43413d':'#515049',[[x,0],[a,93],[a,153],[x,H]]);
      g.fillStyle='#77746b';g.fillRect(y,89,4,72);
      g.fillStyle='#dddbce';g.fillRect(y-18,84,34,2);
    }
    poly(g,'#373836',[[0,236],[93,153],[163,153],[256,236]]);
    poly(g,'#4e4d49',[[0,236],[52,202],[204,202],[256,236]]);
    for(let i=0;i<4;i++){
      g.fillStyle='#4f504e';g.fillRect(98+16*i,105,13,17);
      g.fillStyle='#262522';g.fillRect(104+16*i,105,2,17);
    }
    g.fillStyle='#eee6d4';g.fillRect(21,28,61,4);g.fillRect(174,28,61,4);
  });
  for(const v of [l+.13,r-.13])beam(b,f.point(v,.05,d-.058),f.point(v,h,d-.058),.047,.049,metal);
  block(b,f,l-.254,r+.254,h+.167,h+.245,.031,d+.124,bone);
  block(b,f,l+.08,r-.08,-.128,Y,.096,d+.143,paint('#827e73'));
}
export function splitGate(c,f,u,w,h,clr,bottom=.099,inset=false){
  const b=c.b,clad=paint(clr),rim=tone(clad,.69),l=u-w/2,t=bottom+h;
  block(b,f,l-.093,l+w+.093,bottom-.132,t+.099,.018,.137,shadow);
  for(let j=0;j<2;j++){
    const a=l+j*w*.5+.022,e=l+(j+1)*w*.5-.022;
    block(b,f,a,e,bottom,t,.111,.158,clad);
    sheet(c,f,bottom,t,clr,a,e,.135,false,.169);
    for(const y of [bottom+.146,bottom+.57*h,t-.145])
      block(b,f,a,e,y-.031,y+.031,.154,.214,rim);
    if(j&&inset){
      block(b,f,a+.14,a+1.17,bottom+.082,bottom+2.178,.16,.239,rim);
      plane(b,f,a+.192,a+1.109,bottom+.137,bottom+2.116,.243,tone(clad,.953));
      block(b,f,a+.28,a+.485,bottom+1,bottom+1.037,.228,.335,metal);
    }
    for(const y of [bottom+.33,t-.334]){
      const u0=j?e:a;
      block(b,f,u0-.05,u0+.05,y-.12,y+.12,.149,.25,rim);
    }
  }
  block(b,f,u-.239,u+.227,bottom+1.071,bottom+1.144,.169,.261,rim);
}
export function blower(c,f,u,y){
  const b=c.b;
  block(b,f,u-.426,u+.426,y-.259,y+.259,.096,.417,tone(bone,.76));
  block(b,f,u-.371,u+.366,y-.217,y+.24,.419,.445,bone);
  block(b,f,u-.346,u+.148,y-.195,y+.205,.445,.46,metal);
  c.detail(m=>{
    for(let l=-.176;l<.2;l+=.041)plane(m,f,u-.347,u+.149,y+l,y+l+.011,.477,bone);
    for(const x of [u-.272,u+.272])block(m,f,x-.031,x+.031,y-.305,y-.251,.026,.49,metal);
    plane(m,f,u+.202,u+.346,y+.108,y+.176,.456,paint('#304760'));
  });
}
export function leafFence(c,path,h=1.44,col='#4f585c',base=false){
  const b=c.b,color=paint(col),lt=tone(color,1.15);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],d=path[i],L=Math.hypot(d[0]-a[0],d[1]-a[1]),n=Math.ceil(L/2.697);
    if(!n)continue;
    const at=(t,y)=>{const [x,z]=mix(a,d,t);return [x,c.at(x,z)+y,z]};
    for(let k=0;k<=n;k++){
      const t=k/n,prev=(k-1)/n;
      if(i===1||k)beam(b,at(t,-.13),at(t,h+.13),.09,.079,lt);
      if(!k)continue;
      if(base)beam(b,at(prev,.109),at(t,.109),.248,.336,paint('#a8a193'));
      for(const s of [.248,h-.163])beam(b,at(prev,s),at(t,s),.061,.062,color);
      const bars=Math.max(2,Math.ceil(L/n/.164));
      for(let j=1;j<bars;j++){
        const s=(k-1+j/bars)/n;
        beam(b,at(s,.132),at(s,h-.027-.128*Math.sin(j*Math.PI/bars)),.029,.029,color);
      }
    }
    barrier(c,a,d);
  }
}
