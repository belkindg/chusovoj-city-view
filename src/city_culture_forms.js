// Детали участков в Лямино. u вдоль наружной стены, d от неё во двор.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, metal, shadow, glass, trim, tone, xz } from './newtown_forms.js';

export const ground=(c,f,u,d=0)=>c.at(...xz(f.point(u,0,d)))-f.point(0,0)[1];
export const position=(f,u,d)=>xz(f.point(u,0,d));
export const frame=(f,u,d,v,s)=>wallFrame(position(f,u,d),position(f,v,s),f.point(0,0)[1]);
export const rect=(f,l,r,a,b)=>[position(f,l,a),position(f,r,a),position(f,r,b),position(f,l,b)];
export const barrier=(c,f,l,r,a,b)=>c.collision.insert([rect(f,l,r,a,b)]);

// Follow the triangular ground mesh, including transitions near the street.
export function paving(c,f,l,r,a,b,col='#a79e8e',lift=.054,step=1.82) {
  const nx=Math.ceil(Math.abs(r-l)/step),nz=Math.ceil(Math.abs(b-a)/step);
  if(!nx||!nz)return;
  const fill=paint(col);
  let row;
  for(let j=0;j<=nz;j++){
    const d=a+(b-a)*j/nz,next=[];
    for(let i=0;i<=nx;i++){
      const u=l+(r-l)*i/nx;
      next.push(f.point(u,ground(c,f,u,d)+lift,d));
      if(i&&j)c.paving.quad(row[i-1],row[i],next[i],next[i-1],fill);
    }
    row=next;
  }
}

export function door(c,f,u,y,w,h,col,d=0,split=false){
  const l=u-w*.5,r=u+w*.5,t=y+h;
  block(c.b,f,l-.058,r+.058,y,t+.069,d-.013,d+.067,shadow);
  plane(c.b,f,l,r,y,t,d+.082,paint(col));
  if(split)plane(c.b,f,u-.014,u+.014,y,t,d+.094,tone(col,.5));
  c.detail(b=>{
    const p=split?u+.122:l+.146;
    block(b,f,p-.014,p+.014,y+.86,y+1.12,d+.105,d+.162,metal);
    for(const y0 of [y+.86,y+1.12])block(b,f,p-.016,p+.016,y0-.014,y0+.015,d+.08,d+.16,metal);
    block(b,f,l,r,y,y+.041,d+.074,d+.142,metal);
  });
}

export function flight(c,f,l,r,run,top,n=2,tread=.31,fill='#aaa296'){
  const end=run+(n-1)*tread;
  const low=Math.max(ground(c,f,l,end),ground(c,f,r,end),ground(c,f,(l+r)*.5,end));
  const drop=Math.max(.04,(top-low-.046)/n);
  for(let i=0;i<n;i++){
    const h=top-i*drop,d=run+tread*i;
    block(c.b,f,l,r,Math.min(h-.25,low-.32),h,i?d-tread:-.021,d,paint(fill));
    plane(c.b,f,l,r,h-.069,h,d+.008,tone(fill,.74));
  }
  c.collision.flight(f,l,r,run,tread,top,drop,n);
  return drop;
}

// Walkable sloping strip. The hidden treads follow the same slope as the deck.
export function ramp(c,f,l,r,top,run,fill='#b0aaa1'){
  const y=Math.max(ground(c,f,l,run),ground(c,f,r,run))+.072;
  const b=c.b,p=f.point;
  b.quad(p(l,top),p(r,top),p(r,y,run),p(l,y,run),paint(fill));
  for(const u of [l,r])b.quad(p(u,top),p(u,y,run),p(u,y-.43,run),p(u,top-1),tone(fill,.66));
  plane(b,f,l,r,y-.38,y,run,paint(fill));
  const steps=Math.ceil(run/.18);
  c.collision.flight(f,l,r,run/steps,run/steps,top,(top-y)/steps,steps);
  return y;
}

export function canopy(c,f,l,r,y,d,fall,col){
  const p=f.point,b=c.b,t=y-fall,k=paint(col),edge=tone(col,.72);
  b.quad(p(l,y),p(r,y),p(r,t,d),p(l,t,d),k);
  beam(b,p(l,t,d),p(r,t,d),.098,.13,edge);
  for(const u of [l,r])beam(b,p(u,y),p(u,t,d),.082,.093,edge);
  c.detail(n=>{
    for(let u=l+.185;u<r;u+=.204)beam(n,p(u,y),p(u,t,d),.027,.034,tone(k,.83));
  });
}

// Small roof vent with its own ridge and recessed opening.
export function dormer(c,f,u,eave,slope,inset,w,h,col){
  const p=f.point,b=c.b,d=-inset,y=eave+inset*slope-.025,top=y+h;
  const l=u-w/2,r=u+w/2,back=d-h/slope,apex=top+w*.25;
  plane(b,f,l,r,y,top,d,paint(col));
  plane(b,f,u-w*.214,u+w*.214,y+.066,top-.058,d+.027,shadow);
  plane(b,f,u-w*.18,u+w*.18,y+.092,top-.086,d+.046,glass[0]);
  b.face(p(l,top,d),p(r,top,d),p(u,apex,d),paint(col));
  for(const a of [l,r]){
    b.face(p(a,top,d),p(a,y,d),p(a,top,back),tone(col,.89));
    const tip=p(u,apex,d+.11),q=p(a,top,d+.11);
    b.quad(q,p(a,top,back),p(u,apex,back-w*.25/slope),tip,tone(col,1.08));
    beam(b,q,tip,.063,.089,tone(col,.71));
  }
  c.detail(n=>{
    plane(n,f,u-.021,u+.021,y+.05,top-.05,d+.058,trim);
    plane(n,f,u-w*.207,u+w*.207,top-h*.36,top-h*.36+.036,d+.061,trim);
  });
}

const leaf=paint('#597042'),shade=paint('#435a34');
const buds=['#c55457','#efad46','#e4decd','#bc6392','#da8058'].map(paint);
export function flower(b,f,u,y,d,scale=1,i=0){
  const p=f.point,top=y+.29*scale;
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2,l=u+.14*scale*Math.cos(a),q=d+.14*scale*Math.sin(a);
    const h=top+.051*scale*Math.sin(i+j),k=buds[(i+Math.floor(j/2))%buds.length];
    const center=p(l,h,q);
    b.face(p(u,y,d),center,p(u-.146*scale*Math.sin(a),top-.128*scale,d+.146*scale*Math.cos(a)),j%2?leaf:shade);
    b.face(center,p(l+.088*scale,h+.066*scale,q-.04*scale),p(l-.064*scale,h+.056*scale,q-.063*scale),k);
    b.face(center,p(l-.093*scale,h+.072*scale,q+.082*scale),p(l+.057*scale,h+.06*scale,q+.06*scale),k);
  }
}

export function bed(c,f,l,r,a,b,rows=2,curb=true){
  const p=f.point;
  paving(c,f,l,r,a,b,'#6e604b',.066,1.35);
  if(curb)for(const q of [a,b]){
    let prev=p(l,ground(c,f,l,q)+.094,q);
    for(let u=l;u<r;u+=1.55){
      const v=Math.min(u+1.55,r),next=p(v,ground(c,f,v,q)+.094,q);
      beam(c.b,prev,next,.089,.092,paint('#d5cfc1'));prev=next;
    }
  }
  c.detail(n=>{
    for(let j=0;j<rows;j++){
      const d=a+(j+.5)*(b-a)/rows;
      for(let k=0,u=l+.23+j*.13;u<r-.14;k++,u+=.47){
        const scale=.89+.18*Math.sin(k+j),v=d+.091*Math.sin(2*k);
        flower(n,f,u,ground(c,f,u,v)+.063,v,scale,Math.floor(k/4)+j);
      }
    }
  });
}

export function bench(c,f,u,d,w,colors=['#dbc8a2']){
  const y=ground(c,f,u,d),b=c.b;
  for(const a of [u-w*.38,u+w*.38]){
    block(b,f,a-.041,a+.041,y-.18,y+.47,d-.22,d+.214,metal);
    beam(b,f.point(a,y+.4,d-.19),f.point(a,y+.91,d-.28),.047,.043,metal);
  }
  for(let j=0;j<4;j++)block(b,f,u-w/2,u+w/2,y+.47,y+.53,d-.218+j*.122,d-.112+j*.122,paint(colors[j%colors.length]));
  for(let k=0;k<2;k++)block(b,f,u-w/2,u+w/2,y+.659+k*.14,y+.754+k*.14,d-.265-.023*k,d-.215-.023*k,paint(colors[0]));
  barrier(c,f,u-w/2,u+w/2,d-.24,d+.222);
}
