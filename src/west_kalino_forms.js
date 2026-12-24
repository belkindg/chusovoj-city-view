// Local fittings for the station, the school and the two timber chapels.
// u grows from right to left as seen from outside. v points into the house.
import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';
import {col,faceAt,foundation,skin,steps,hippedRoof} from './ne_pol_houses.js';

export const white=col('#f4f1e6'), steel=col('#575c5c'), zinc=col('#929995'), glass=col('#536774');
export const xz=a=>[a[0],a[2]];
export function grid(f){
  const a=(u,v)=>xz(f.point(u,0,-v));
  return {a,rect:(u,v,w,h)=>[a(u,v),a(u+w,v),a(u+w,v+h),a(u,v+h)]};
}
export function site(x,z,y,deg){
  const t=deg*Math.PI/180;
  return wallFrame([x,z],[x+Math.cos(t),z+Math.sin(t)],y);
}
export function base(c,p,Y,height,wall,material=c.plaster,plinth=.46,paint='#797771'){
  const {bottom}=foundation(c.at,p,Y);
  return p.map((_,i)=>{
    const f=faceAt(p,i,Y),w=f.length;
    plane(c.b,f,0,w,bottom,plinth,0,col(paint));
    skin(material,f,0,w,plinth,height,0,wall);
    plane(c.detail,f,0,w,plinth-.05,plinth+.015,.025,zinc);
    return f;
  });
}
export function cover(c,p,y,rise,paint,mode='hip',wall=white){
  hippedRoof(c,c.polygon,p,y,rise,col(paint),mode,col(wall),null,{edgeFaces:true});
}
export function trim(c,f,y,paint=white,depth=.18){
  block(c.detail,f,-.04,f.length+.04,y-.18,y,-.02,depth,col(paint));
  block(c.detail,f,-.08,f.length+.08,y-.11,y+.02,depth-.02,depth+.086,col(paint));
}
export function drain(c,f,u,y,depth=.18,paint=steel){
  const p=f.point;
  beam(c.detail,p(u,.4,depth),p(u,y-.43,depth),.094,.094,paint);
  for(const [a,b,d]of [[.4,.24,.46],[y-.43,y-.09,.32]])
    beam(c.detail,p(u,a,depth),p(u,b,d),.091,.091,paint);
  for(let h=1;h<y-.75;h+=2.74)
    block(c.fine,f,u-.07,u+.07,h,h+.06,.01,depth+.072,zinc);
}
export function canopy(c,f,u,h,w,d,paint=steel){
  const l=u-w/2,r=u+w/2;
  c.detail.quad(f.point(l,h+.19),f.point(r,h+.19),f.point(r,h,d),f.point(l,h,d),paint);
  block(c.detail,f,l,r,h-.085,h,d-.065,d,paint);
  for(const a of [l+.16,r-.16])beam(c.detail,f.point(a,h-.55,.04),f.point(a,h,d-.06),.05,.062,paint);
}
export function entry(c,f,u,w,h,top,run,options={}){
  const l=u-w/2,r=u+w/2,t=h+top,trim=col(options.trim||white),paint=col(options.paint||'#4f5351');
  block(c.detail,f,l-.13,r+.13,top-.04,t+.13,-.02,.135,trim);
  plane(c.detail,f,l,r,top,t,.15,paint);
  const leaves=options.leaves??(w>1.35?2:1);
  for(let i=0;i<leaves;i++){
    const a=l+w*i/leaves,b=l+w*(i+1)/leaves;
    plane(c.fine,f,a+.08,b-.08,top+.14,top+.86,.16,col(options.lower||'#636461'));
    plane(c.fine,f,a+.085,b-.085,top+1.09,t-.12,.163,options.glazed===false?paint:glass);
    const handle=i? a+.084:b-.095;
    block(c.fine,f,handle-.022,handle+.022,top+.86,top+1.15,.158,.242,zinc);
  }
  if(leaves>1)plane(c.detail,f,u-.028,u+.028,top,t,.174,steel);
  if(run>0&&c.collision?.flight)
    steps(c,f,u,top,options.width||w+.9,run,{landing:options.landing||1.14,
      edge:options.edge,deck:options.deck,rails:options.rails});
  if(options.shade)canopy(c,f,u,t+.37,w+.94,Math.min(1.7,run+.22),col(options.shade));
}
export function gable(c,f,u,y,w,rise,out,inside,face,roof,bar=white){
  const p=f.point;
  c.b.face(p(u-w/2,y,out),p(u+w/2,y,out),p(u,y+rise,out),col(face));
  for(const k of [-1,1]){
    const l=u+(w/2+.19)*k;
    c.b.quad(p(l,y,out+.22),p(u,y+rise+.16,out+.22),
      p(u,y+rise+.16,-inside),p(l,y,-inside),col(roof));
    beam(c.detail,p(l,y-.025,out+.215),p(u,y+rise+.144,out+.215),.12,.16,col(bar));
    beam(c.detail,p(l,y,out+.205),p(l,y,-inside),.09,.12,col(bar));
  }
}
export function roundel(batch,f,u,y,d,r,paint,n=14){
  const p=i=>f.point(u+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r,d);
  for(let i=0;i<n;i++)batch.face(f.point(u,y,d),p(i),p(i+1),paint);
}
