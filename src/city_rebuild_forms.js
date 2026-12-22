// Local details of the surveyed plots. A positive depth points towards the road.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,surface,light,trim,metal} from './newtown_forms.js';
import {rectangle} from './fox_base_forms.js';
import {floorAt} from './old_rail_forms.js';

export const aged=paint('#735a44'), spruce=paint('#dbb07b'), iron=paint('#4b4540');
export const chalk=paint('#e3dfcf'), concrete=paint('#b8b4a7');
export const front=(r,i,y)=>wallFrame(r[i],r[(i+1)%r.length],y);
export const footprint=(c,f,l,r,back,out)=>c.collision.insert([rectangle(f,l,r,back,out)]);
export const grade=(c,f)=>(x,y,d=0)=>f.point(x,floorAt(c,f,x,d)+y,d);

// Visible joints of aerated concrete are much larger than the brick bond.
// A return behind the facade also leaves real openings in unfinished walls.
export function masonry(c,f,l,r,y,t,colour=chalk,depth=.27){
  block(c.b,f,l,r,y,t,-depth,-.006,tone(colour,.77));
  surface(c.brick,f,l,r,y,t,0,colour,4.96,6.24);
}

export function boards(c,f,low,top,col,step=.18,l=0,r=f.length){
  const k=paint(col);
  plane(c.b,f,l,r,low,top,.006,k);
  c.detail(b=>{
    for(let i=0,y=low;y<top;i++,y+=step){
      const h=Math.min(y+step,top),ink=tone(k,.96+.119*Math.sin(i*3.72));
      plane(b,f,l,r,y,h,.014,ink);
      plane(b,f,l,r,h-.015,h,.022,tone(ink,.61));
    }
  });
}

// Diagonal clapboard in alternating strips. Clip the slant at the sill
// and eaves so it also works on the short remnants at the corner.
export function herring(c,f,l,r,y,t,col,n){
  const w=(r-l)/n;
  plane(c.b,f,l,r,y,t,.004,paint(col));
  c.detail(b=>{
    for(let j=0;j<n;j++){
      const q=(u,v)=>f.point(l+w*j+(j%2?w-u:u),v,.014);
      for(let i=0,h=y-.62*w;h<t;i++,h+=.178){
        const a=Math.max(0,(y-h-.161)/.62),z=Math.min(w,(t-h)/.62);
        if(a+.002>=z)continue;
        const at=(u,v)=>q(u,Math.max(y,Math.min(t,h+.62*u+v)));
        const cuts=[a,(y-h)/.62,(t-h-.161)/.62,z].filter(u=>u>=a&&u<=z);
        const ink=tone(col,.859+.146*Math.sin(7.15*i+j));
        for(let k=1;k<cuts.length;k++){
          const u=cuts[k-1],v=cuts[k];
          if(v>u+.001)b.quad(at(u,0),at(v,0),at(v,.161),at(u,.161),ink);
        }
      }
      plane(b,f,l+w*j,l+w*j+.034,y,t,.019,tone(col,.61));
    }
  });
}
export function casing(c,f,x,y,w,h,ink,seed=0){
  const k=paint(ink),a=x-w/2,r=x+w/2,t=y+h;
  for(const p of [a-.116,r])block(c.b,f,p,p+.119,y-.113,t+.134,.012,.124,k);
  for(const v of [y-.118,t])block(c.b,f,a-.164,r+.164,v,v+.12,.03,.143,k);
  light(c,f,x,y,w,h,2,seed,trim,.049,true);
  c.detail(b=>block(b,f,a-.19,r+.19,t+.107,t+.155,.068,.214,tone(k,1.22)));
}

export function dish(c,f,x,h,r){
  const p=f.point;
  const edge=i=>p(x+r*Math.cos(i*Math.PI/8),h+r*Math.sin(i*Math.PI/8),.408-.068*Math.sin(i*Math.PI/8));
  beam(c.b,p(x,h-.173,.01),p(x,h,.384),.045,.045,metal);
  for(let i=0;i<16;i++)c.b.face(p(x,h,.364),edge(i),edge(i+1),trim);
  c.detail(b=>{
    beam(b,edge(12),p(x,h-.053,.766),.025,.025,metal);
    beam(b,p(x,h-.053,.743),p(x,h-.037,.85),.089,.084,iron);
  });
}

// Fence runs follow the ground. Cut out only the photographed street span
// of the old polyline in Prepare. Its returns still belong to the next yard.
export function sheet(c,a,z,height,col,step=2.58){
  const f=wallFrame(a,z,0),p=grade(c,f),n=Math.ceil(f.length/step),k=paint(col);
  footprint(c,f,0,f.length,-.048,.047);
  for(let i=0;i<=n;i++){
    const x=i*f.length/n,l=(i-1)*f.length/n;
    beam(c.b,p(x,-.092),p(x,height+.05),.085,.089,tone(k,.59));
    if(!i)continue;
    c.b.quad(p(l,.045),p(x,.045),p(x,height),p(l,height),i%2?k:tone(k,.945));
    beam(c.b,p(l,height),p(x,height),.047,.053,tone(k,.82));
  }
  c.detail(b=>{
    for(let x=.074;x<f.length-.058;x+=.143){
      b.quad(p(x,.054,.019),p(x+.032,.054,.019),p(x+.032,height,.019),p(x,height,.019),tone(k,.69));
      b.quad(p(x+.031,.054,.019),p(x+.047,.054,.015),p(x+.047,height,.015),p(x+.031,height,.019),tone(k,1.19));
    }
  });
  return f;
}
export function pales(c,a,z,h,col,broken=false){
  const f=wallFrame(a,z,0),p=grade(c,f),n=Math.ceil(f.length/2.43),k=paint(col);
  const post=tone(k,.73),spacing=broken?.205:.177;
  footprint(c,f,0,f.length,-.066,.076);
  for(let i=0;i<=n;i++){
    const x=i*f.length/n,l=(i-1)*f.length/n;
    beam(c.b,p(x,-.16),p(x,h-.03),.094,.091,post);
    if(i)for(const y of [.22,h*.78])beam(c.b,p(l,y),p(x,y),.057,.078,post);
  }
  for(let j=0,l=.01;l<f.length-.084;j++,l+=spacing){
    if(broken&&Math.sin(3.59*j)<-.78)continue;
    const r=l+.119,shift=(broken?.195:.011)*Math.sin(j*.482);
    const y=h-.044+(broken?.179:.017)*Math.sin(j*3.18),fill=tone(k,.91+.179*Math.sin(j*1.84));
    c.b.quad(p(l,.047,.051),p(r,.047,.051),p(r+shift,y,.051),p(l+shift,y,.051),fill);
    if(!broken)c.b.quad(p(l,y,.051),p(r,y,.051),p(r-.032,y+.04,.051),p(l+.032,y+.04,.051),fill);
  }
  return f;
}

// Weeds between the slats, aggregate and rough sward along the shoulders.
export function weeds(c,f,x1,x2,d,span,height,count){
  c.detail(b=>{
    const leaf=['#697137','#879049','#576236','#9a874d','#8a8547'].map(paint);
    for(let j=0;j<count;j++){
      const x=x1+(x2-x1)*(j+.5)/count,v=d+span*.5*Math.sin(j*7.3+x1);
      const h=height*(.712+.272*Math.sin(j*5.43+d)),y=floorAt(c,f,x,v);
      for(let k=0;k<6;k++){
        const t=2.414*k+2*j,dx=Math.sin(t),dz=Math.cos(t),w=.027+.012*Math.cos(4*t);
        const q=(s,l,vh)=>f.point(x+dx*s-dz*l,y+vh,v+dz*s+dx*l);
        const u=h*(.864+.192*Math.sin(k*7.46)),ink=leaf[(j+k)%5];
        const a=q(-w,.115,.57*u),r=q(w,.115,.57*u);
        b.quad(q(-w,.054,-.046),q(w,.054,-.046),r,a,ink);
        b.face(a,r,q(.02,.174+.115*Math.cos(j+k),u),ink);
        if(k===1&&j%3===1)b.face(q(-.027,.11,.93*u),q(.023,.14,.938*u),q(.018,.183,1.087*u),leaf[3]);
      }
    }
  });
}
export function heap(c,f,x,d,rx,rz,h,col){
  const p=grade(c,f),n=13,peak=p(x+.13*rx,h,d-.08*rz);
  function edge(i,t){
    const angle=i*2*Math.PI/n,dist=t*(1+.124*Math.sin(i*4.83+x));
    return p(x+rx*Math.sin(angle)*dist,t===1?.062:h*(.48+.15*Math.cos(i*2.81)),d+rz*Math.cos(angle)*dist);
  }
  for(let j=0;j<n;j++){
    const k=(j+1)%n,a=edge(j,1),r=edge(k,1),s=edge(j,.58),t=edge(k,.58);
    const ink=tone(col,.95+.082*Math.sin(j*4.1));
    const tri=(...v)=>c.stone.face(...v,ink,v.map(([u,,d])=>[u/2.8,d/2.8]));
    tri(a,r,t);tri(t,s,a);tri(s,t,peak);
  }
  if(h>.47)footprint(c,f,x-rx*.57,x+rx*.57,d-rz*.54,d+rz*.54);
}
