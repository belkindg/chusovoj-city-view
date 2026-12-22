// Local measurements are in metres. The positive normal of a façade points
// towards the road. On the photograph u increases from right to left.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {frames,mix,paint,solid,tone} from './newtown_forms.js';
import {apron,grade,point,strip} from './old_inner_forms.js';
import {lean,doors} from './old_rail_forms.js';

export const P=paint, white=P('#eeeade'), charcoal=P('#39312d'), wood=P('#75513b');
export function front(c,ring,index) {
  const heights=ring.map(p=>c.at(...p)),high=Math.max(...heights);
  return frames(ring,Math.max(high-.28,(high+Math.min(...heights))/2))[index];
}
export const base=f=>f.point(0,0)[1];
export const frame=(f,a,b)=>wallFrame(point(f,...a),point(f,...b),base(f));
export function barrier(c,f,l=0,r=f.length,d=0,w=.115){
  c.collision.insert([strip(f,l,r,d+w/2,d-w/2)]);
}
// Each drawn part gets its own solid. The source polygons include a number
// of covered, walkable yards, and on Sosnovaya an entire driveway.
export function part(c,f,l,r,face,back,h,skin,opts={}){
  const {band=.32,plinth='#887c70',mat='plaster',pitch}=opts;
  const ring=strip(f,l,r,face,back),Y=base(f);
  const sides=solid(c,ring,Y,h,skin,mat,band,plinth);
  c.collision.insert([ring]);
  if(pitch)lean(c,ring,Y,h,pitch[0],pitch[1],pitch[2],skin,pitch[3]??.21);
  return sides;
}
export function post(c,f,u,d,h,col=wood,w=.155){
  const r=w/2;
  block(c.b,f,u-r,u+r,grade(c,f,u,d)-.19,h,d-r,d+r,P(col));
  barrier(c,f,u-r,u+r,d,w);
}
export function stack(c,f,u,d,y,h,r=.095){
  const p=(v,t=0)=>f.point(u,v,d+t);
  pipe(c.b,[p(y),p(h)],r,P('#69665f'),8,true);
  pipe(c.b,[p(h-.13),p(h-.034)],r*1.43,charcoal,8,true);
}
export function stroke(batch,f,a,b,w,d,col){
  const dx=b[0]-a[0],dy=b[1]-a[1],s=w*.5/Math.hypot(dx,dy);
  const p=(t,k)=>f.point(t[0]+dy*s*k,t[1]-dx*s*k,d);
  batch.quad(p(a,1),p(b,1),p(b,-1),p(a,-1),P(col));
}
export function fan(c,f,u,y,r,trim,glass='#263b3b',bars=true){
  const arc=i=>[u+r*Math.cos(Math.PI*i/14),y+r*Math.sin(Math.PI*i/14)];
  for(let i=0;i<14;i++){
    c.b.face(f.point(u,y,.078),f.point(...arc(i),.078),f.point(...arc(i+1),.078),P(glass));
    stroke(c.b,f,arc(i),arc(i+1),.065,.109,trim);
  }
  if(bars)for(let k of [3.5,7,10.5])stroke(c.b,f,[u,y],arc(k),.04,.112,trim);
  block(c.b,f,u-r-.063,u+r+.063,y-.05,y+.021,.03,.15,P(trim));
}
export function boards(c,f,l,r,y,top,col,step=.171,depth=.018,stop=top){
  const n=Math.ceil((r-l)/step),t=i=>l+(r-l)*i/n,h=i=>top+(stop-top)*i/n;
  const fills=[.93,1,.85,1.06,.97,.87].map(a=>tone(col,a));
  c.detail(b=>{
    for(let i=0;i<n;i++){
      b.quad(f.point(t(i),y,depth),f.point(t(i+1)-.012,y,depth),
        f.point(t(i+1)-.012,h(i+1),depth),f.point(t(i),h(i),depth),fills[(i*5+Math.floor(i/7))%6]);
      plane(b,f,t(i+1)-.012,t(i+1),y,h(i+1),depth,tone(col,.59));
    }
  });
}
// Sloping boards meet on the vertical joint down the centre of the gable.
export function chevron(c,f,l,r,y,rise,col){
  const m=(r+l)/2,n=Math.ceil((r-l)/.27);
  c.detail(b=>{
    for(let j of [-1,1]){
      const outside=j<0?l:r;
      for(let i=1;i<n;i++){
        const t=i/n,s=t<.5?[outside+(m-outside)*2*t,y]:[m,y+rise*(2*t-1)];
        stroke(b,f,s,[outside+(m-outside)*t,y+t*rise],.022,.026,tone(col,i%5?.64:.49));
      }
    }
    plane(b,f,m-.03,m+.03,y,y+rise,.034,tone(col,.68));
  });
}
// The end frame determines both the width and orientation of the roof.
// On an open canopy only the sheets and fascias are built.
export function saddle(c,f,length,eave,rise,roof,end,opts={}){
  const {over=.31,rake=.28,edge=tone(roof,.73),pitch=.225,split}=opts;
  const m=f.length/2,low=eave-over*rise/m+.03,top=eave+rise+.03;
  for(const d of [0,-length]){
    if(end)c.b.face(f.point(0,eave-.015,d),f.point(m*2,eave-.015,d),f.point(m,top,d),P(end));
    const s=d===0?rake:d-rake;
    for(const u of [-over,f.length+over])beam(c.b,f.point(u,low,s),f.point(m,top,s),.13,.136,P(edge));
  }
  const A=f.point(m,top,rake),B=f.point(m,top,-length-rake);
  beam(c.b,A,B,.124,.138,tone(roof,1.07));
  for(const u of [-over,f.length+over]){
    const a=f.point(u,low,rake),b=f.point(u,low,-length-rake);
    const n=Math.ceil((length+2*rake)/pitch);
    const q=(s,t=0)=>mix(mix(a,b,s),mix(A,B,s),t);
    c.b.quad(a,b,B,A,P(roof));
    beam(c.b,a,b,.145,.15,P(edge));
    const lifted=([x,y,z],h=.018)=>[x,y+h,z];
    if(split)for(const [x,y,fill] of split)
      c.b.quad(...[q(x),q(y),q(y,1),q(x,1)].map(p=>lifted(p,.009)),P(fill));
    c.detail(batch=>{
      const dark=tone(roof,.73),light=tone(roof,1.16),w=.028/(length+2*rake);
      for(let i=1;i<n;i++){
        const t=i/n;
        batch.quad(...[q(t),q(t+w),q(t+w,1),q(t,1)].map(p=>lifted(p)),i%4?dark:light);
      }
    });
  }
}
export function pickets(c,f,h,col,step=.17,w=.106,teeth=true){
  const n=Math.ceil(f.length/step),paints=[1,.87,1.06,.94,.81].map(t=>tone(col,t));
  const y=x=>grade(c,f,x,.016);
  for(let j=0;j<n;j++){
    const x=f.length*(j+.5)/n,l=x-w/2,r=x+w/2,low=y(x),top=low+h+.026*Math.sin(j*3.6);
    plane(c.b,f,l,r,low+.043,top,.041,paints[(j+Math.floor(j/4))%5]);
    if(teeth)c.b.face(f.point(l,top,.041),f.point(r,top,.041),f.point(x,top+.079,.041),paints[(j+Math.floor(j/4))%5]);
  }
  const bays=Math.ceil(f.length/2.64);
  for(let i=0;i<=bays;i++){
    const a=i*f.length/bays,b=a-f.length/bays;
    block(c.b,f,a-.05,a+.05,y(a)-.17,y(a)+h+.03,-.09,.02,P(col));
    if(i)for(const d of [.26,h-.21])
      beam(c.b,f.point(a,y(a)+d),f.point(b,y(b)+d),.064,.097,tone(col,.78));
  }
  barrier(c,f);
}
export function gate(c,f,u,w,h,fill,run,wicket=false){
  const top=doors(c,f,u,w,h,fill,{wicket});
  if(run)apron(c,f,u-w/2-.12,u+w/2+.12,run,'#a69983');
  return top;
}
export function sheet(c,f,h,fill,parts=1){
  for(let i=0;i<parts;i++){
    const a=f.length*i/parts,b=f.length*(i+1)/parts;
    const low=Math.max(grade(c,f,a),grade(c,f,b),grade(c,f,(a+b)/2))+.04;
    block(c.b,f,a+.008,b-.008,low,low+h,-.05,.05,P(fill));
    boards(c,f,a+.008,b-.008,low,low+h,fill,.122,.058);
    for(const t of [a+.029,b-.029])plane(c.b,f,t-.023,t+.023,low,low+h,.07,tone(fill,.54));
  }
  barrier(c,f);
}

