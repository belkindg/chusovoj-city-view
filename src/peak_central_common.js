import { wallFrame, block, plane } from './architecture.js';
import { shell, disc, beam } from './plant.js';
import { wallText } from './plant_halls.js';
import { metal, paint, shadow, tone, trim, zinc } from './newtown_forms.js';
import { face, occupy, point, rect, rel, slab } from './city_south_site.js';
import { resident, bicycle, transport } from './peak_life_models.js';
import { axis } from './peak_central_site.js';

export function board(c,f,u,y,w,h,caption,base='#803934',ink='#f4ecc7',q=.16) {
  const unit=Math.min((w-.21)/(caption.length*6-1),(h-.16)/7);
  slab(c,f,u-w/2,u+w/2,y,y+h,q-.115,q,base);
  const edge=paint(ink);
  for(const a of [y+.022,y+h-.048])face(c,f,u-w/2+.037,u+w/2-.037,a,a+.026,q+.011,edge);
  wallText(c.b,(x,v)=>f.point(u-x,y+h/2-3.5*unit+v,q+.023),caption,unit,edge);
}

export function visitor(c,x,z,bearing,kind,seed,lift=.045) {
  const p=[x,c.at(x,z)+lift,z];
  c.detail(n=>resident(n,p,bearing,kind,seed));
}

export function pedals(c,x,z,bearing,seed){
  const f=axis(x,z,bearing);
  occupy(c,rect(f,-.186,.186,-.872,.872));
  c.detail(n=>bicycle(n,[x,c.at(x,z)+.061,z],bearing,seed));
}

export function truck(c,x,z,bearing,seed){
  const floor=(a,b)=>c.at(a,b)+.077;
  const ring=transport(c.b,[x,floor(x,z),z],bearing,'truck',seed,floor);
  occupy(c,ring);
}

// The sloping footpath remains visible in the breaks at each garden gate.
export function timberFence(c,points,color='#8e7d5e',h=1.13,posts=true) {
  for(let i=1;i<points.length;i++){
    const f=wallFrame(points[i-1],points[i],0),n=Math.ceil(f.length/2.48);
    occupy(c,rect(f,0,f.length,-.059,.059));
    for(let j=0;j<=n;j++){
      const a=j*f.length/n,b=(j+1)*f.length/n,y=rel(c,f,a);
      slab(c,f,a-.061,a+.061,y-.219,y+h+.135,-.063,.063,tone(color,.79));
      if(j===n)break;
      const v=rel(c,f,b),p=(s,k,d=0)=>f.point(a+(b-a)*s,y+(v-y)*s+k,d);
      for(const top of [.258,h-.163])beam(c.b,p(0,top),p(1,top),.047,.079,tone(color,.81));
      if(posts)c.detail(batch=>{
        const count=Math.floor((b-a)/.171);
        for(let k=0;k<count;k++){
          const t=(k+.49)/count,base=y+(v-y)*t,u=a+(b-a)*t;
          const height=base+h+.048*Math.sin(k*8+i),col=tone(color,.885+.042*((i+j+k)%6));
          plane(batch,f,u-.056,u+.056,base+.055,height-.037,.057,col);
          batch.face(f.point(u-.056,height-.037,.057),f.point(u+.056,height-.037,.057),
            f.point(u,height+.043,.057),col);
        }
      });
    }
  }
}

export function can(c,f,u,d,scale=1) {
  const [x,z]=point(f,u,d),b=c.at(x,z)+.078;
  const profile=[[0,.144],[.052,.155],[.43,.155],[.506,.106],[.557,.106],[.581,.122]];
  c.detail(n=>{
    for(let i=1;i<profile.length;i++){
      const [y,r]=profile[i-1],[v,t]=profile[i];
      shell(n,x,z,b+y*scale,b+v*scale,r*scale,t*scale,i===1?metal:trim,10);
    }
    disc(n,x,z,b+.581*scale,.124*scale,zinc,10);
    const p=(a,h,q)=>[x+(a||0)*scale,b+h*scale,z+(q||0)*scale];
    for(const s of [-1,1]){
      beam(n,p(.131*s,.42),p(.195*s,.416),.028,.031,metal);
      beam(n,p(.195*s,.42),p(.195*s,.351),.026,.026,metal);
    }
    beam(n,p(-.048,.625),p(.048,.625),.031,.038,metal);
    for(const s of [-1,1])beam(n,p(s*.041,.58),p(s*.041,.625),.021,.031,metal);
  });
}

export function crate(c,f,u,d,layers=1,fill=false) {
  const y=rel(c,f,u,d)+.075;
  for(let j=0;j<layers;j++){
    const h=y+j*.371;
    slab(c,f,u-.323,u+.323,h,h+.327,d-.222,d+.222,'#85684b');
    c.detail(n=>{
      const straw=paint('#cda06a'),tan=paint('#b88f58');
      for(const s of [-1,1]){
        const q=d+s*.227;
        for(let i=0;i<3;i++)block(n,f,u-.345,u+.345,h+i*.117,h+.092+i*.117,q-.013,q+.014,i===1?tan:straw);
        for(const v of [u-.284,u+.284])block(n,f,v-.032,v+.032,h,h+.362,q-.027,q+.024,straw);
        plane(n,f,u-.074,u+.074,h+.252,h+.297,q+.018*s,shadow);
      }
      if(fill&&j===layers-1)for(let a=0;a<5;a++)for(const p of [-1,1]){
        const [x,z]=point(f,u-.222+a*.109,d+p*.084),base=f.point(0,h)[1],tint=paint(a%2?'#3e5a4a':'#59422b');
        shell(n,x,z,base+.28,base+.381,.046,.046,tint,6);
        shell(n,x,z,base+.381,base+.44,.046,.019,tint,6);
        shell(n,x,z,base+.44,base+.517,.019,.019,tint,6);
        disc(n,x,z,base+.521,.022,zinc,6);
      }
    });
  }
}
