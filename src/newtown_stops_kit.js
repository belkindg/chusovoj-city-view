// Local street frames. In front of a shelter the carriageway is at positive depth.
// Sign boards and platforms use the final, graded map surface throughout.
import {wallFrame} from './architecture.js';
import {paint,xz,tone} from './newtown_forms.js';
import {beam} from './plant.js';

export const steel=paint('#657074'),iron=paint('#384446'),light=paint('#d2d3ca'),dark=paint('#272b2a');
export const wood=paint('#98714b'),oldWood=paint('#77624c');
export const slab=paint('#a29e91'),edge=paint('#c2bcae'),grey=paint('#84847b');
export const roadFrame=(x,z,angle)=>{
  const h=angle*Math.PI/180;
  return wallFrame([x,z],[x+Math.cos(h),z+Math.sin(h)],0);
};
export const xy=(f,u,d)=>xz(f.point(u,0,d));
export const ground=(c,f,u,d)=>c.at(...xy(f,u,d));
export const located=(f,u,d,y=0)=>wallFrame(xy(f,u,d),xy(f,u+1,d),y);
export const turn=(f,u,d,s,y=0)=>wallFrame(xy(f,u,d),xy(f,u,d-s),y);
export const reverse=(f,u,d,y=0)=>wallFrame(xy(f,u,d),xy(f,u-1,d),y);
export function barrier(c,f,l,r,back,front){
  c.collision.insert([[[l,back],[l,front],[r,front],[r,back]].map(([x,d])=>xy(f,x,d))]);
}
export function grade(c,f,u,d,h=0){
  const [x,z]=xy(f,u,d);
  return [x,c.at(x,z)+h,z];
}

// The small upper faces follow the triangulated relief, including the bend
// between an entrance apron and the shoulder. The return faces close the lip.
export function paving(c,f,l,r,a,b,col,lift,raised=false,step=1.2){
  const edge=typeof b==='function'?b:()=>b;
  const offset=typeof lift==='function'?lift:()=>lift;
  const m=Math.ceil((r-l)/step),n=Math.ceil((Math.max(edge(l),edge(r),edge((l+r)/2))-a)/step),t=c.paving;
  const skirt=(p,q)=>{
    const foot=([x,,z])=>[x,c.at(x,z)-.08,z];
    t.quad(p,foot(p),foot(q),q,grey);
  };
  const tones=raised?[col,tone(col,.968),tone(col,1.022)]:[col];
  let prev;
  for(let i=0;i<=m;i++){
    const u=l+(r-l)*i/m,front=edge(u);
    const row=Array.from({length:n+1},(_,k)=>{
      const d=a+(front-a)*k/n;
      return grade(c,f,u,d,offset(u,d));
    });
    if(i)for(let k=1;k<=n;k++){
      const tint=tones[(Math.floor((i-1)/2)+Math.floor((k-1)/2)*2)%tones.length];
      t.quad(prev[k-1],row[k-1],row[k],prev[k],tint);
      if(!raised)continue;
      if(i===1)skirt(prev[k],prev[k-1]);
      if(i===m)skirt(row[k-1],row[k]);
      if(k===1)skirt(prev[0],row[0]);
      if(k===n)skirt(row[n],prev[n]);
    }
    prev=row;
  }
}

export function rail(c,f,l,r,d,h=.95,off=.16){
  const b=c.b,n=Math.ceil((r-l)/2.03);
  barrier(c,f,l,r,d-.028,d+.028);
  for(let i=0;i<=n;i++){
    const u=l+i*(r-l)/n;
    const foot=grade(c,f,u,d,-.06),head=grade(c,f,u,d,off+h);
    beam(b,foot,head,.046,.046,steel);
    if(i)for(const y of [off+.32,off+h-.03]){
      beam(b,grade(c,f,u-(r-l)/n,d,y),grade(c,f,u,d,y),.048,.055,light);
    }
  }
}

export function bin(c,f,u,d){
  const y=ground(c,f,u,d)-f.point(0,0)[1],b=c.b;
  for(const e of [-.19,.19])beam(b,f.point(u+e,y+.11,d),f.point(u+e,y+.91,d),.039,.039,iron);
  const p=(x,h,q)=>f.point(x+u,y+h,d+q);
  const square=([x,h,v],t)=>p(x*t,h,v*t);
  const tips=[[-1,.47,-1],[1,.47,-1],[1,.47,1],[-1,.47,1]];
  for(let i=0;i<4;i++){
    const [x,,z]=tips[i],[a,,r]=tips[(i+1)%4];
    b.quad(p(x*.138,.31,z*.138),p(a*.138,.31,r*.138),p(a*.171,.86,r*.171),p(x*.171,.86,z*.171),iron);
    beam(b,p(x*.171,.86,z*.171),p(a*.171,.86,r*.171),.02,.031,steel);
  }
  b.quad(...tips.map(([x,,v])=>square([x,.823,v],.165)),dark);
  barrier(c,f,u-.208,u+.208,d-.16,d+.16);
}
