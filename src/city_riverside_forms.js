// Frames run along the original map edge. Positive depth points into the garden
// or the street. In the street photographs increasing u goes from right to left.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {clamp,frames,mix,paint,shadow,solid,surface,tone} from './newtown_forms.js';
import {grade,point,strip} from './old_inner_forms.js';
import {lean} from './old_rail_forms.js';

export const P=paint, white=P('#f3eee2'), bark=P('#654535'), coal=P('#383331');
export const datum=(c,r)=>{
  const hs=r.map(a=>c.at(...a));
  return Math.max(Math.max(...hs)-.2,hs.reduce((a,b)=>a+b,0)/hs.length);
};
export const chain=(f,ps)=>ps.map(([u,d])=>point(f,u,d));
export const frame=(f,a,b)=>wallFrame(point(f,...a),point(f,...b),f.point(0,0)[1]);
export function barrier(c,f,a,b,d=0,w=.12){
  c.collision.insert([strip(f,a,b,d-w/2,d+w/2)]);
}
export function stroke(b,f,a,t,w,fill,d){
  const dx=t[0]-a[0],dy=t[1]-a[1],s=.5*w/Math.hypot(dx,dy);
  const pt=([x,y],v)=>f.point(x+dy*s*v,y-dx*s*v,d);
  b.quad(pt(a,1),pt(t,1),pt(t,-1),pt(a,-1),P(fill));
}
export function trace(b,f,pts,w,fill,d){
  for(let i=1;i<pts.length;i++)stroke(b,f,pts[i-1],pts[i],w,fill,d);
}
export function disc(b,f,x,y,r,fill,d,n=12){
  const p=i=>f.point(x+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r,d);
  for(let i=0;i<n;i++)b.face(f.point(x,y,d),p(i),p(i+1),P(fill));
}
export function fan(c,f,u,y,r,brick=false){
  const pos=(i,r)=>[u+r*Math.cos(Math.PI*i/16),y+r*Math.sin(Math.PI*i/16)];
  const rim=P(brick?'#e0bd82':'#ede3cf');
  for(let i=0;i<16;i++){
    c.b.face(f.point(u,y,.085),f.point(...pos(i,r),.085),f.point(...pos(i+1,r),.085),P('#435863'));
    stroke(c.b,f,pos(i,r),pos(i+1,r),.068,white,.097);
    if(brick)c.b.quad(...[pos(i,r+.049),pos(i,r+.295),pos(i+.93,r+.295),pos(i+.93,r+.049)].map(p=>f.point(...p,.078)),rim);
  }
  for(const k of [4,8,12])stroke(c.b,f,[u,y],pos(k,r),.033,white,.107);
  block(c.b,f,u-r-.071,u+r+.071,y-.054,y+.026,.048,.16,white);
}
export function wallTriangle(c,f,h,rise,color,mat='b'){
  const w=f.length;
  c[mat].face(f.point(0,h-.003),f.point(w,h-.003),f.point(w/2,h+rise),P(color),
    [[0,(h-.003)/1.92],[w/2.08,(h-.003)/1.92],[w/4.16,(h+rise)/1.92]]);
}
// Gable ends perpendicular to the ridge. The eaves extend along the slope,
// so that the roof closes on both end triangles, including skewed footprints.
export function roof(c,r,Y,h,rise,fill,wall,opts={}){
  const {over=.38,edge=fill,mat='b',pitch=.54,tiled=false}=opts;
  const [a,b,back]=frames(r,Y),ends=[a,back],tips=[],eaves=[];
  for(const f of ends){
    wallTriangle(c,f,h,rise,wall,mat);
    const w=f.length,lower=h-2*over*rise/w+.038,tip=f.point(w/2,h+rise+.038,over);
    const pair=[f.point(-over,lower,over),f.point(w+over,lower,over)];
    for(const p of pair)beam(c.b,p,tip,.115,.167,P(edge));
    tips.push(tip);eaves.push(pair);
  }
  for(let j=0;j<2;j++){
    const A=eaves[0][j],B=eaves[1][1-j],[C,D]=tips;
    c.b.quad(A,B,D,C,P(fill));
    beam(c.b,A,B,.12,.143,tone(edge,.83));
    c.detail(n=>{
      const count=Math.ceil(b.length/pitch);
      const line=t=>mix(A,B,t),cap=t=>mix(C,D,t);
      const lift=([x,y,z])=>[x,y+.018,z];
      // Flat strips in the roof plane keep sheet joints light on the GPU.
      for(let i=1;i<count;i++){
        const k=i/count,p=.014/count/pitch;
        n.quad(...[line(k-p),line(k+p),cap(k+p),cap(k-p)].map(lift),tone(fill,i%3?.79:1.15));
      }
      if(tiled)for(let v=.046;v<1;v+=.064){
        n.quad(...[mix(A,C,v),mix(B,D,v),mix(B,D,v+.006),mix(A,C,v+.006)].map(lift),tone(fill,.79));
      }
    });
  }
  beam(c.b,...tips,.15,.13,tone(fill,1.17));
}
export function cabin(c,r,Y,h,col,band=.45,base='#8e8070'){
  return solid(c,r,Y,h,col,'plaster',band,base);
}
export function shed(c,r,Y,h,rise,edge,fill,wall,{over=.17,collision=false,mat='plaster'}={}){
  if(collision)c.collision.insert([r]);
  const sides=solid(c,r,Y,h,wall,mat,.21,'#83796c');
  lean(c,r,Y,h,rise,edge,fill,wall,over);
  return sides;
}
export function weatherboards(c,f,y,top,fill,rise=0,step=.173){
  const w=f.length;
  c.detail(b=>{
    for(let h=y,i=0;h<top+rise-.052;h+=step,i++){
      const l=h>top?(h-top+.043)/rise*w/2:0;
      plane(b,f,l,w-l,h,h+.024,.021,tone(fill,i%3?.65:.56));
      plane(b,f,l,w-l,h+.025,h+.043,.019,tone(fill,1.16));
    }
  });
}
export function flue(c,f,u,d,y,h,r=.102,col='#656562'){
  const p=(t,k=0)=>f.point(u,t,d+k);
  pipe(c.b,[p(y),p(h)],r,P(col),8,true);
  pipe(c.b,[p(h-.12),p(h-.035)],r*1.38,coal,8,true);
}
export function paling(c,f,h,color,curve=0,sp=.168,w=.124){
  const n=Math.max(3,Math.ceil(f.length/sp)),step=f.length/n;
  const colors=[1,.83,1.07,.97,.89].map(s=>tone(color,s));
  const y=(u,t=0)=>grade(c,f,u,.02)+t;
  const edge=t=>curve?-.5*curve*(1+Math.cos(2*Math.PI*t*Math.max(1,Math.round(f.length/2.2)))):.039*Math.sin(t*56);
  const q=P(color);
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=t*f.length,a=x-w/2,z=x+w/2;
    const base=y(x,.045),top=y(x,h+edge(t)),col=colors[(i*7+Math.floor(i/6))%5];
    plane(c.b,f,a,z,base,top-.05,.054,col);
    if(curve)c.b.face(f.point(a,top-.05,.054),f.point(z,top-.05,.054),f.point(x,top,.054),col);
  }
  const bays=Math.ceil(f.length/2.75);
  for(let i=0;i<=bays;i++){
    const u=i*f.length/bays,v=u-f.length/bays,y0=y(u);
    block(c.b,f,u-.054,u+.054,y0-.095,y0+h-curve-.088,-.084,.024,q);
    if(i)for(const t of [.32,h-curve-.28])beam(c.b,f.point(v,y(v,t),-.023),f.point(u,y0+t,-.023),.073,.098,tone(color,.72));
  }
  barrier(c,f,0,f.length);
}
export function panel(c,f,h,fill,parts=1){
  const col=P(fill),dark=tone(fill,.53);
  for(let i=0;i<parts;i++){
    const a=f.length*i/parts,b=f.length*(i+1)/parts;
    const low=Math.max(grade(c,f,a),grade(c,f,b),grade(c,f,(a+b)/2))+.042;
    block(c.b,f,a+.018,b-.018,low,low+h,-.057,.043,col);
    c.detail(n=>{
      for(let t=a+.102;t<b-.019;t+=.131)plane(n,f,t,t+.019,low+.016,low+h-.021,.055,tone(col,.74));
      for(const t of [a+.046,b-.046])plane(n,f,t-.021,t+.021,low,low+h,.078,dark);
    });
  }
}
export function gateRoad(c,f,u,w,h,color,len,apron='#b0a591',roll=false){
  const l=u-w/2,r=u+w/2;
  const y=Math.max(...[l,u,r].map(t=>grade(c,f,t,.14)))+.086,top=y+h;
  block(c.b,f,l-.116,r+.116,y-.25,top+.119,-.05,.083,shadow);
  block(c.b,f,l,r,y,top,.073,.112,P(color));
  if(roll)block(c.b,f,l-.08,r+.08,top-.031,top+.238,.115,.28,tone(color,1.23));
  else plane(c.b,f,u-.02,u+.02,y,top,.14,coal);
  c.detail(b=>{
    if(roll)for(let t=y+.14;t<top;t+=.16)plane(b,f,l,r,t,t+.018,.135,tone(color,.69));
    else for(const a of [l,r])for(const t of [y+.4,top-.4])
      block(b,f,a-.046,a+.046,t-.074,t+.074,.12,.19,coal);
    block(b,f,u-.16,u+.04,y+.86,y+.933,.116,.21,coal);
  });
  const p=(u,d)=>{
    const [x,base,z]=f.point(u,0,d);
    const ground=c.at(x,z)+.061;
    return [x,ground+clamp(1-(d-.093)/1.39,0,1)*(y+base-ground),z];
  };
  for(let d=.086;d<len;d+=.63){
    const a=Math.min(d+.63,len);
    for(const x of [l-.15,u]){
      const stop=x===u?r+.15:u;
      c.paving.quad(p(x,d),p(stop,d),p(stop,a),p(x,a),P(apron));
    }
  }
}
export function barrel(c,f,u,d,len,w){
  const r=w/2,m=chain(f,[[u-r,d],[u+r,d],[u+r,d-len],[u-r,d-len]]);
  const base=datum(c,m),v=wallFrame(m[0],m[1],base);
  const p=(n,z)=>v.point(r-r*Math.cos(n*Math.PI/10),.67+r*Math.sin(n*Math.PI/10),z);
  for(let j=0;j<10;j++){
    const a=p(j,0),b=p(j+1,0),q=p(j+1,-len),t=p(j,-len);
    c.b.quad(a,b,q,t,tone('#bac5bf',1-.13*Math.cos(j*1.41)));
    for(const s of [0,-len])c.b.face(p(j,s),p(j+1,s),v.point(r,.63,s),P('#a2afa8'));
  }
  for(const a of frames(m,base))surface(c.plaster,a,0,a.length,-.6,.68,0,'#adb4a8');
  c.detail(n=>{
    for(let s=0;s<=len;s+=len/5)for(let j=0;j<10;j++)
      beam(n,p(j,-s),p(j+1,-s),.038,.042,white);
    for(const s of [0,-len]){
      const side=s===0?.02:-.02;
      for(const x of [r-.45,r+.45])beam(n,v.point(x,0,s+side),v.point(x,1.67,s+side),.037,.055,white);
      beam(n,v.point(r-.45,1.67,s+side),v.point(r+.45,1.67,s+side),.037,.055,white);
    }
  });
  c.collision.insert([m]);
}
