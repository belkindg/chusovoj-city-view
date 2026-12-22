// All wall dimensions are in metres. Positive depth points into the front yard.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, mix, xz, pad, rect, surface } from './newtown_forms.js';

export const plot=(f,l,r,a,b)=>rect((u,d)=>f.point(u,0,d),l,r,a,b);
export const grade=(c,f,u,d)=>{
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
};
export function faceAt(f,l,r,d){
  return wallFrame(xz(f.point(l,0,d)),xz(f.point(r,0,d)),f.point(0,0)[1]);
}
export function track(c,f,l,r,a,b,col='#aa9c84',lift=.061){
  pad(c,plot(f,l,r,a,b),col,lift);
}
export function occupied(c,f,l,r,a,b){
  const ring=plot(f,l,r,a,b);
  c.collision.insert([ring]);
  return ring;
}
export function siding(c,f,l,r,bottom,top,col,step=.19,vertical=false,depth=0){
  c.detail(b=>{
    const seam=tone(col,.66),light=tone(col,1.13);
    if(vertical){
      for(let u=l+step;u<r-.02;u+=step){
        plane(b,f,u-.011,u,bottom,top,depth+.008,seam);
        plane(b,f,u,u+.013,bottom,top,depth+.009,light);
      }
    }else{
      for(let y=bottom+step;y<top-.025;y+=step){
        plane(b,f,l,r,y-.014,y,depth+.008,seam);
        plane(b,f,l,r,y,y+.009,depth+.009,light);
      }
    }
  });
}

// Both ends of the profile use the measured corners, including the slight
// taper of the long walls. Each point gives width fraction, rise, and optionally
// the trim colour at a joint between the main roof and a lower side roof.
export function roof(c,front,rear,eave,profile,fill,boards,edge,overhang=.36,metal=true){
  const b=c.b,skin=paint(fill),rim=paint(edge),base=paint(boards);
  const first=profile[0],last=profile.at(-1);
  for(const [f,t] of [[front,false],[rear,true]]){
    const p=([u,h])=>f.point((t?1-u:u)*f.length,eave+h,0);
    for(let i=1;i<profile.length;i++){
      const a=profile[i-1],z=profile[i];
      if(a[1]===0)b.face(p(a),p(z),p([z[0],0]),base);
      else if(z[1]===0)b.face(p(a),p(z),p([a[0],0]),base);
      else b.quad(p(a),p(z),p([z[0],0]),p([a[0],0]),base);
    }
  }
  const sections=profile.map(([t,h],i)=>{
    const extension=!i?-overhang:i===profile.length-1?overhang:0;
    if(extension){
      const next=i?profile.at(-2):profile[1],end=i?last:first;
      h+=extension*(next[1]-end[1])/((next[0]-end[0])*front.length);
    }
    const a=front.point(t*front.length+extension,eave+h,overhang+.12);
    const z=rear.point((1-t)*rear.length-extension,eave+h,overhang);
    beam(b,a,z,.16,.15,i===0||i===profile.length-1?rim:tone(skin,1.08));
    return [a,z];
  });
  for(let i=1;i<sections.length;i++){
    const [p,r]=sections[i-1],[q,s]=sections[i];
    b.quad(p,q,s,r,skin);
    const fascia=profile[i][2]||rim;
    beam(b,p,q,.126,.18,fascia);beam(b,r,s,.109,.16,fascia);
    c.detail(n=>{
      const m=metal ? .69 : .29,k=Math.hypot(p[0]-r[0],p[2]-r[2]);
      const dark=tone(skin,.77),bright=tone(skin,1.2);
      for(let t=.16;t<k;t+=m){
        const a=mix(p,r,t/k),d=mix(q,s,t/k);
        if(metal)beam(n,a,d,.029,.035,bright);
        else beam(n,a,d,.035,.027,dark);
      }
    });
  }
}
export function visor(c,f,eave,rise,height,projection,col){
  // Crop the inner edge to the gable so that the hood fits under the rafters.
  const inset=height*f.length/(2*rise)+.045;
  const A=f.point(inset,eave+height,-.012),B=f.point(f.length-inset,eave+height,-.012);
  const C=f.point(f.length,eave-.019,projection),D=f.point(0,eave-.019,projection);
  c.b.quad(A,B,C,D,paint(col));
  beam(c.b,C,D,.095,.115,tone(col,.8));
  c.detail(b=>{
    const n=Math.ceil(f.length/.92);
    for(let j=1;j<n;j++)beam(b,mix(A,B,j/n),mix(D,C,j/n),.038,.038,tone(col,.73));
  });
}
export function flue(c,f,u,d,from,to,w=.25,col='#4d4439'){
  block(c.b,f,u-w/2,u+w/2,from,to,d-w,d,paint(col));
  block(c.b,f,u-w*.67,u+w*.67,to-.06,to+.04,d-w*1.17,d+w*.17,tone(col,.81));
}

// Low car sheds are independent solids with their own grade and footprint.
export function garage(c,f,l,r,back,front,height,wall,door,cap,w,material='stone'){
  const g=faceAt(f,l,r,front),u=(r-l)/2;
  const y=Math.max(grade(c,g,u-w/2,0),grade(c,g,u+w/2,0))+.075,t=y+height;
  occupied(c,f,l,r,front,back);
  block(c.b,f,l,r,y-.56,t,back,front,paint(wall));
  surface(c[material],g,0,g.length,y-.38,t,.008,wall);
  block(c.b,f,l-.105,r+.105,t-.02,t+.14,back-.1,front+.145,paint(cap));
  block(c.b,g,u-w/2-.075,u+w/2+.075,y-.12,t-.07,.018,.074,tone(door,.46));
  plane(c.b,g,u-w/2,u+w/2,y,t-.15,.086,paint(door));
  c.detail(n=>{
    const line=tone(door,.55);
    plane(n,g,u-.025,u+.025,y,t-.14,.102,line);
    for(const x of [u-w/2+.05,u+w/2-.05]){
      for(const h of [.38,height-.52])block(n,g,x-.055,x+.055,y+h,y+h+.18,.096,.144,line);
    }
    for(const x of [u-.12,u+.12])block(n,g,x-.016,x+.016,y+.92,y+1.13,.09,.175,line);
  });
}

// Fence boards follow local grade. Leave the actual gate clear between posts.
export function fence(c,f,l,r,d,h,fill,picket=false,endDepth=d){
  const b=c.b,k=paint(fill),dark=tone(fill,.62);
  const D=u=>d+(endDepth-d)*(u-l)/(r-l);
  const G=u=>grade(c,f,u,D(u));
  const p=(u,y,o=0)=>f.point(u,G(u)+y,D(u)+o);
  const count=Math.ceil((r-l)/2.62);
  for(let i=0;i<=count;i++){
    const a=l+(r-l)*i/count,z=l+(r-l)*(i+1)/count;
    beam(b,p(a,-.18),p(a,h+.058),.099,.099,dark);
    if(i===count)continue;
    if(!picket)b.quad(p(a,-.033),p(z,-.033),p(z,h),p(a,h),k);
  }
  for(const y of picket?[.36,h-.21]:[.076,h])beam(b,p(l,y,-.03),p(r,y,-.03),.065,.076,dark);
  if(picket){
    const n=Math.ceil((r-l)/.195);
    for(let i=0;i<n;i++){
      const u=l+(r-l)*(i+.5)/n;
      const t=h+.054*Math.sin(5*i),v=G(u),w=.054;
      plane(b,f,u-w,u+w,v+.08,v+t,D(u)+.019,tone(k,.87+.19*Math.cos(13*i)));
      b.face(f.point(u-w,v+t,D(u)+.019),f.point(u+w,v+t,D(u)+.019),f.point(u,v+t+.066,D(u)+.019),k);
    }
  }else c.detail(n=>{
    for(let u=l+.068;u<r-.03;u+=.148){
      plane(n,f,u-.017,u+.017,G(u)+.01,G(u)+h,D(u)+.012,tone(k,.79));
    }
  });
}
