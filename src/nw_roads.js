import {block,wallFrame,plane} from './architecture.js';
import {beam} from './plant.js';
import {lettering} from './old_materials.js';
import {roads} from './ne_pol_site.js';
import {trace,ribbon,dist,clamp} from './ne_pol_ground.js';
import {col} from './ne_pol_houses.js';
import {waiting} from './nw_station.js';
import plan from './nw_plan.json';

const pallid=col('#eeeada'),steel=col('#989f99'),blue=col('#1b548f'),dark=col('#353e42'),
  white=col('#edece2'),ochre=col('#dbbe59'),gravel=col('#a49c82'),grey=col('#797d7a'),
  pavement=col('#66696a');
function plate(c,p,dir,text,w) {
  const [x,z]=p,[u,v]=dir, f=wallFrame([x-u*w*.5,z-v*w*.5],[x+u*w*.5,z+v*w*.5],c.at(x,z));
  for(const s of [w*.19,w*.81]){
    const [a,,b]=f.point(s,0);
    beam(c.detail,[a,c.at(a,b)-.18,b],f.point(s,2.27),.079,.079,steel);
  }
  block(c.b,f,0,w,1.85,2.58,-.04,.06,white);
  plane(c.detail,f,.04,w-.04,1.894,2.536,.07,blue);
  lettering(c.letters,f,text,w/2,2.215,.078,w-.25,.362);
}
function crossingSign(c,[x,z],dx,dz,bus=false) {
  const f=wallFrame([x-.5*dx,z-.5*dz],[x+.5*dx,z+.5*dz],c.at(x,z));
  const b=c.detail,w=bus?.32:.4;
  block(b,f,.458,.542,-.28,2.77,-.046,.04,steel);
  block(b,f,.5-w,.5+w,2.06,2.90,.038,.079,blue);
  if(bus){
    plane(b,f,.248,.752,2.19,2.82,.081,pallid);
    plane(c.fine,f,.3,.7,2.36,2.61,.092,dark);
    for(let j=0;j<4;j++)plane(c.fine,f,.325+.09*j,.393+.09*j,2.47,2.58,.104,pallid);
    for(const v of [.38,.62])plane(c.fine,f,v-.042,v+.042,2.32,2.4,.097,dark);
  }else{
    block(b,f,.031,.969,1.99,2.979,.018,.032,ochre);
    b.face(f.point(.152,2.149,.083),f.point(.502,2.82,.083),f.point(.846,2.149,.083),pallid);
    for(let j=-1;j<=1;j++)plane(c.fine,f,.46+j*.136,.55+j*.136,2.178,2.216,.088,dark);
    for(const [x,y,a,g] of [[.44,2.245,.521,2.42],[.623,2.245,.521,2.42],[.521,2.42,.47,2.566],[.37,2.436,.494,2.515],[.586,2.363,.493,2.516]])
      beam(c.fine,f.point(x,y,.102),f.point(a,g,.102),.03,.031,dark);
    plane(c.fine,f,.42,.495,2.58,2.65,.102,dark);
  }
}
function laybys(cell) {
  const ref=[-6215.77,-3460.3],dx=.91463614,dz=.40427803;
  const point=(s,v)=>[ref[0]+s*dx+v*dz,ref[1]+s*dz-v*dx];
  const c=cell(...ref);
  for(const v of [-1,1]) {
    const u=v>0?-15.735:23.705;
    const p=(s,g)=>point(u+s*v,(12.18+g)*v);
    waiting(c,[p(-2.38,-1.07),p(-2.38,1.07),p(2.38,1.07),p(2.38,-1.07)],'САЛАМАТОВО');
    // The lay-by tapers into the shoulder at both ends. The walk to the crossing stays off the lane.
    const offset=g=>[p(-22,-8.94),p(-7.85,g),p(8.5,g),p(21,-8.94)];
    const curb=offset(-4.8);
    const along=(row,w,lift,colour,batch=c.street)=>ribbon(batch,c.at,trace(row,1.2),[-w/2,0,w/2],lift,colour);
    for(let j=0;j<4;j++)along(offset(-7.84+j*.85),1.27,.103+j*.004,grey);
    along(curb,.31,.168,col('#b7b7aa'),c.b);
    along([p(-7,-2.85),p(7,-2.85)],3.58,.126,col('#acaa9f'));
    along([point(0,v*3.54),point(0,v*6.12),p(6,-3.7)],1.47,.157,col('#aba897'));
    crossingSign(c,point(2.32*v,5.77*v),-dz*v,dx*v);
    crossingSign(c,p(3.3,-3.48),-dz*v,dx*v,true);
    const y=c.at(...p(4.9,-1.72));
    block(c.detail,wallFrame(p(4.6,-1.72),p(5.2,-1.72),y),.05,.55,.087,.946,-.23,.23,blue);
    const lamp=point(6.1*v,v*6.96),arm=point(6.1*v,v*3.38);
    const h=c.at(...lamp)+8.9;
    beam(c.detail,[lamp[0],h-9.13,lamp[1]],[lamp[0],h,lamp[1]],.145,.145,steel);
    beam(c.detail,[lamp[0],h-.32,lamp[1]],[arm[0],h+.36,arm[1]],.071,.095,steel);
    beam(c.detail,[arm[0],h+.36,arm[1]],[arm[0]-.71*dz*v,h+.38,arm[1]+.71*dx*v],.34,.13,white);
  }
  for(let j=-4;j<=4;j++){
    const u=j*.885;
    ribbon(c.street,c.at,trace([point(u,-3.45),point(u,3.45)],.75),[-.221,.221],.208,j%2?white:ochre);
  }
}

export function ruralRoads(cell) {
  const [,width,,p]=plan.roads.find(r=>r[2]==='h');
  const c=cell(...p[0]),s=trace(p,1.37),L=s.at(-1).s,w=width*.5;
  const entries=[[-7823,-4071],[-7282,-3870],[-6092,-3406],[-5534,-3159]];
  const cross=[-6215.77,-3460.3];
  const joint=(r)=>entries.some(q=>Math.hypot(r.x-q[0],r.z-q[1])<9);
  const verge=s.map(r=>{
    const taper=1+clamp((r.s-L+85)/85)*(4.75/w-1);
    return {...r,nx:r.nx*taper,nz:r.nz*taper};
  });
  for(const sign of [-1,1])ribbon(c.loose,c.at,verge,[(w-.3)*sign,(w+.43)*sign,(w+1.26)*sign],.082,gravel);
  ribbon(c.street,c.at,verge,[-w,-2.4,-1.18,0,1.18,2.4,w],.141,pavement);
  const mark=(a,b,offset,half,paint)=>{
    ribbon(c.street,c.at,[a,b],[offset-half,offset+half],.188,paint);
  };
  let post=35;
  for(let j=1;j<s.length;j++){
    const a=verge[j-1],b=verge[j],p=[b.x,b.z],mts=dist(p,cross);
    if(!joint(b)&&mts>39)for(const sign of [-1,1])mark(a,b,sign*(w-.19),.062,pallid);
    if(mts>4.75&&(mts<72||b.s%12.6<3.55||joint(b)))mark(a,b,0,.068,pallid);
    if(b.s>post){
      post+=49;
      if(mts<58||joint(b)||L-b.s<21)continue;
      const c=cell(...p);
      for(const side of [-1,1]){
        const q=side*(w+1.15),x=b.x+b.nx*q,z=b.z+b.nz*q,Y=c.at(x,z);
        const f=wallFrame([x,z],[x+b.nx*.142,z+b.nz*.142],Y);
        block(c.detail,f,0,.146,-.15,.882,-.047,.047,pallid);
        block(c.detail,f,-.002,.148,.526,.77,-.052,.052,dark);
        plane(c.fine,f,.017,.13,.59,.72,.059,col('#b9392f'));
      }
    }
  }
  laybys(cell);
  roads(c,{roads:plan.roads.filter(r=>r[2]!=='h'),paths:plan.paths});
  for(const [index,s,text,w,reverse] of [[22,78,'ЗАОЗЕРЬЕ',3.4,false],[22,845,'ЗАОЗЕРЬЕ',3.4,true],
    [24,56,'ЕРМАКОВКА',3.69,true],[24,842,'ЕРМАКОВКА',3.69,false],
    [8,801,'САЛАМАТОВО',4.1,false],[0,135,'САЛАМАТОВО',4.1,true]]){
    const route=trace(plan.roads[index][3]),pt=route.find(t=>t.s>=s),r=reverse?-1:1;
    if(!pt)continue;
    const pos=[pt.x+pt.nx*r*(3.65+w/2),pt.z+pt.nz*r*(3.65+w/2)];
    plate(cell(...pos),pos,[-pt.nx*r,-pt.nz*r],text,w);
  }
}

