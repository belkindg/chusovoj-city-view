// Мелкие детали квартала за «Юностью». Основания ворот и площадки
// запрашивают поверхность после локальных срезок, включая края по ширине.
import {block, plane} from './architecture.js';
import {paint, mix, trim, zinc, shadow} from './newtown_forms.js';
import {newtownPane} from './newtown_faces.js';

export function grade(c,f,u,d=0) {
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}

// Cross-sections from left to right. Keep the triangulation short even on
// trapezoidal yards with a very long edge parallel to the row of garages.
export function strip(c,rows,fill,lift=.049,loose=false) {
  const batch=loose?c.sand:c.asphalt, color=paint(fill);
  const point=([x,z])=>[x,c.at(x,z)+lift,z];
  const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const n=Math.ceil(Math.max(...rows.map(([a,b])=>dist(a,b)))/1.8);
  let prev;
  for(let k=1;k<rows.length;k++){
    const [a,b]=rows[k-1], [d,e]=rows[k];
    const steps=Math.ceil(Math.max(dist(a,d),dist(b,e))/1.8);
    for(let i=prev?1:0;i<=steps;i++){
      const l=mix(a,d,i/steps), r=mix(b,e,i/steps);
      const row=Array.from({length:n+1},(_,j)=>point(mix(l,r,j/n)));
      if(prev)for(let j=0;j<n;j++)batch.quad(prev[j],prev[j+1],row[j+1],row[j],color);
      prev=row;
    }
  }
}

export function windowBay(c,f,u,bottom,w,h,n,seed,kind='hall',d=0,rail=.71) {
  const b=c.b, l=u-w/2, r=u+w/2, t=bottom+h;
  plane(b,f,l-.105,r+.105,bottom-.092,t+.105,d+.027,paint('#6a655e'));
  block(b,f,l-.046,r+.046,bottom-.032,t+.043,d+.004,d+.093,trim);
  const pitch=w/n;
  for(let j=0;j<n;j++){
    const x=l+j*pitch;
    newtownPane(c.panes,f,x+.042,x+pitch-.042,bottom+.047,t-.047,d+.106,seed+j,kind);
  }
  c.detail(m=>{
    if(rail){
      const y=bottom+rail*h;
      block(m,f,l,r,y-.035,y+.04,d+.08,d+.134,trim);
    }
    for(let j=1;j<n;j++){
      const x=l+j*pitch;
      block(m,f,x-.046,x+.046,bottom,t,d+.087,d+.136,trim);
    }
    block(m,f,l-.141,r+.141,bottom-.083,bottom,d+.004,d+.269,zinc);
    plane(m,f,l-.1,r+.1,t+.063,t+.137,d+.046,shadow);
  });
}

export function ribs(c,f,a,b,y,t,d,fill,pitch=.18) {
  const col=paint(fill);
  c.detail(m=>{
    for(let x=a+.042;x<b-.03;x+=pitch)plane(m,f,x,x+.023,y,t,d,col);
  });
}
