// Геометрия отдельных зданий Городков. Направление u идёт по Мира
// на северо-восток. Положительная глубина у wallFrame — наружу.
import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';
import {col,faceAt,foundation,skin,steps,window as sash} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';

const angle=37.75*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
export const uv=(u,v)=>[-41089+(u-1000)*co+(v-1150)*si,
                         13941.5-(u-1000)*si+(v-1150)*co];
export const mid=p=>p[0].map((_,i)=>p.reduce((z,d)=>z+d[i],0)/p.length);
export const xz=p=>[p[0],p[2]];
export const lift=(p,h)=>[p[0],p[1]+h,p[2]];
export const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
export const at=(c,q,y=0)=>[q[0],c.at(...q)+y,q[1]];
export const on=(c,f,u,d,y=0)=>at(c,xz(f.point(u,0,d)),y);
export const onUV=(c,u,v,h=0)=>at(c,uv(u,v),h);
export const rect=(b,f,u,w,y,h,lo,hi,color)=>
  block(b,f,u-w*.5,u+w*.5,y,y+h,lo,hi,col(color));
export const rod=(b,p,q,r,color,h=r)=>beam(b,p,q,r,h,col(color));
export const panel=(b,f,u,w,y,h,d,color)=>plane(b,f,u-w*.5,u+w*.5,y,y+h,d,col(color));
export const frame=(y,a,b)=>wallFrame(uv(...a),uv(...b),y);
export const local=(f,u,d,w=1)=>wallFrame(xz(f.point(u,0,d)),xz(f.point(u+w,0,d)),f.point(0,0)[1]);
export const chalk='#edece3', zinc='#9d9f9d', charcoal='#474f50', black='#252b31',
  iron='#63676a', burgundy='#882e37', red='#bd3139', brass='#d4a33f',
  pale='#ddd6c4', corn='#e1cb90', pine='#49705d';

export function houseFrame(c,b,anchor=mid(b.p)) {
  const p=b.p,Y=c.at(...anchor),faces=p.map((_,i)=>faceAt(p,i,Y));
  return {p,Y,faces,f:faces[b.front??0],height:b.height,...foundation(c.at,p,Y)};
}

// The local slope is sampled under both shoes of a post or a flight.
export function support(batch,c,f,u,d,height,width,color){
  rod(batch,on(c,f,u,d,-.15),f.point(u,height,d),width,color);
}
export function footing(c,f,u,y,w=2.54,depth=3.36,rail=charcoal,landing=1.15,deck='#99968d'){
  return steps(c,f,u,y,w,depth,{rails:rail,landing,deck,edge:'#c2bcaf',tread:.321});
}

export function cladding(c,f,bottom,cap,height,wall,plinth=iron,material=c.brick,
                         l=0,r=f.length,offset=0) {
  skin(c.plaster,f,l,r,bottom,cap,offset,plinth,2.03,1.95);
  skin(material,f,l,r,cap,height,offset,wall,2.27,1.97);
  plane(c.detail,f,l,r,cap-.062,cap+.014,offset+.021,col('#aba89c'));
  plane(c.b,f,l,r,height-.157,height+.052,offset+.022,col(pale));
}
export function shell(c,layout,wall,cap=.51,plinth=iron,material=c.brick) {
  for(const f of layout.faces)
    cladding(c,f,layout.bottom,cap,layout.height,wall,plinth,material);
}
export function row(c,f,n,y,w,h,seed,opt={},l=0,r=f.length,skip=[]) {
  const interval=(r-l)/n;
  for(let i=0;i<n;i++)if(!skip.includes(i))
    sash(c,f,l+interval*(i+.5),y,Math.min(w,interval-.37),h,seed+17*i,opt);
}

export function door(c,f,u,y,w=1.74,h=2.23,color=charcoal,glass=true,depth=0) {
  const frame=glass?chalk:'#b9b6ae';
  rect(c.detail,f,u,w+.22,y-.03,h+.16,depth-.016,depth+.071,frame);
  const n=w>1.39?2:1;
  for(let i=0;i<n;i++){
    const v=u-w*.5+w*(i+.5)/n;
    const gap=w/n-.021;
    panel(c.detail,f,v,gap,y,h,depth+.083,color);
    if(glass)newtownPane(c.glass,f,v-gap*.5+.104,v+gap*.5-.104,
      y+.69,y+h-.135,depth+.102,22*i+11,'entry');
    const a=v+(i===0?1:-1)*(gap*.5-.12);
    rect(c.fine,f,a,.041,y+.86,.35,depth+.098,depth+.17,'#bab8a6');
    if(!glass)panel(c.fine,f,v,gap*.75,y+.133,.059,depth+.097,'#656662');
  }
  rect(c.fine,f,u,w+.03,y-.046,.053,depth+.065,depth+.256,iron);
}

export function awning(c,f,u,y,width,depth,color,sag=.15) {
  const P=f.point,l=u-width/2,r=u+width/2;
  const a=P(l,y+sag,-.01),b=P(r,y+sag,-.01),d=P(r,y,depth),e=P(l,y,depth);
  c.b.quad(a,b,d,e,col(color));
  for(const [p,q]of [[a,e],[e,d],[d,b]])rod(c.detail,p,q,.086,color,.12);
  for(const x of [l+.19,r-.19])rod(c.fine,P(x,y-.74,.02),P(x,y,depth-.16),.052,charcoal);
}

export function roundAwning(c,f,u,y,w,d,rise,paint=charcoal){
  const P=f.point;
  const peak=(i,depth)=>P(u+i*w*.5,y+rise*(1-i*i),depth);
  for(let j=0;j<14;j++){
    const a=j/7-1,b=(j+1)/7-1;
    c.detail.quad(peak(a,0),peak(b,0),peak(b,d),peak(a,d),col(paint));
    rod(c.detail,peak(a,d),peak(b,d),.048,black,.083);
    if(!(j%3))rod(c.fine,peak(a,d),peak(a,0),.042,black);
  }
  for(const x of [-1,1]){
    rod(c.detail,peak(x,0),peak(x,d),.08,black);
    rod(c.detail,peak(x,d),P(u+x*w*.5,y-.92,.04),.048,black);
  }
}

// Texture ribs follow the roof slope. Ends can be pitched independently
// from the ridge direction, including a triangular end above a porch.
export function sheet(c,points,color,s=2.05) {
  const [a,b]=points;
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  const tex=points.map(p=>[((p[0]-a[0])*dx+(p[2]-a[2])*dz)/l/s,
    Math.hypot((p[0]-a[0])*dz/l-(p[2]-a[2])*dx/l,p[1]-a[1])/s]);
  if(points.length===4)c.slate.quad(...points,col(color),tex);
  else c.slate.face(...points,col(color),tex);
}
export function roof(c,f,l,r,back,front,top,rise,paint,style='hip',
                     lengthwise=r-l>=front-back,gable=pale,fascia=paint){
  const p=f.point;
  const a=p(l,top,front),b=p(r,top,front),d=p(r,top,back),e=p(l,top,back);
  const mx=(l+r)/2,mz=(front+back)/2;
  const h=style==='hip'?.46*Math.min(r-l,front-back):0;
  const left=lengthwise?p(l+h,top+rise,mz):p(mx,top+rise,front-h);
  const right=lengthwise?p(r-h,top+rise,mz):p(mx,top+rise,back+h);
  function end(q,v,t){
    if(h)sheet(c,[q,v,t],paint);
    else{
      c.b.face(q,v,t,col(gable));
      rod(c.detail,q,t,.13,fascia);
      rod(c.detail,t,v,.13,fascia);
    }
  }
  if(lengthwise){
    sheet(c,[a,b,right,left],paint);
    sheet(c,[d,e,left,right],paint);
    end(b,d,right);
    end(e,a,left);
  }else{
    sheet(c,[b,d,right,left],paint);
    sheet(c,[e,a,left,right],paint);
    end(a,b,left);
    end(d,e,right);
  }
  for(const [q,v]of [[a,b],[b,d],[d,e],[e,a]]){
    c.b.quad(q,v,lift(v,-.145),lift(q,-.145),col(fascia));
    rod(c.detail,lift(q,-.151),lift(v,-.151),.061,pale);
  }
  rod(c.detail,left,right,.134,paint);
  return [left,right];
}
export function roofUV(c,Y,[x,y,r,b],height,rise,tint,style='hip',overhang=.39){
  const f=frame(Y,[x,y],[r,y]);
  roof(c,f,-overhang,r-x+overhang,y-b-overhang,overhang,height,rise,tint,style);
}
export function flue(c,f,u,d,bottom,h,r=.63,material='#92534a'){
  rect(c.b,f,u,r,bottom,h,d-r/2,d+r/2,material);
  rect(c.detail,f,u,r+.136,bottom+h-.07,.141,d-r/2-.069,d+r/2+.069,iron);
  rect(c.fine,f,u,r+.08,bottom+h+.067,.065,d-r/2-.039,d+r/2+.039,black);
}
export function downpipe(c,f,u,y,paint=zinc){
  const a=f.point(u,y,.34),b=f.point(u,y-.41,.117);
  const d=on(c,f,u,.12,.39);
  rod(c.detail,a,b,.103,paint);
  rod(c.detail,b,d,.103,paint);
  rod(c.detail,d,on(c,f,u,.36,.21),.103,paint);
  for(let j=1.61;j<y-.4;j+=2.3)
    rect(c.fine,f,u,.176,j,.048,.04,.19,iron);
}
export function placard(c,f,u,y,d=.04,tint=burgundy){
  rect(c.fine,f,u,.526,y,.375,d,d+.038,tint);
  for(let j=0;j<4;j++)panel(c.fine,f,u,.407-(j%3)*.06,y+.052+.06*j,.019,d+.042,pale);
  panel(c.fine,f,u,.11,y+.303,.039,d+.049,brass);
}
