// Frontages follow the measured slope even where the street rises across a gate.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone } from './newtown_forms.js';
import { point, rel } from './fox_base_forms.js';
import { base, on, charcoal, iron, snow } from './city_valeria_forms.js';

export function panel(c,f,a,b,h,col,wicket=false){
  const g=wallFrame(point(f,...a),point(f,...b),base(f)),L=g.length;
  const p=(u,v,d=0)=>on(c,g,u,d,v);
  const count=Math.ceil(L/2.44);
  for(let i=0;i<=count;i++){
    const u=i*L/count,prev=u-L/count;
    beam(c.b,p(u,-.09,-.056),p(u,h+.026,-.056),.074,.071,iron);
    if(!i)continue;
    c.b.quad(p(prev,.025),p(u,.025),p(u,h),p(prev,h),paint(col));
    beam(c.b,p(prev,h),p(u,h),.072,.034,tone(col,.74));
  }
  if(wicket){
    const y=rel(c,g,L*.18,.02);
    block(c.b,g,.093,.201,y+.846,y+.893,.022,.096,snow);
    c.detail(n=>{
      for(const v of [.31,h-.32])block(n,g,L-.122,L+.042,v+y,v+y+.072,.021,.071,charcoal);
    });
  }
  c.detail(n=>{
    for(let u=.022;u<L-.064;u+=.117){
      const y=rel(c,g,u,0);
      plane(n,g,u,u+.034,y+.062,y+h-.012,.017,tone(col,.64));
      plane(n,g,u+.034,u+.054,y+.062,y+h-.012,.018,tone(col,1.28));
    }
  });
}
export function stack(c,f,u,d,eave,top,w,col){
  block(c.b,f,u-w,u+w,eave,top,d-w,d+w,paint(col));
  block(c.b,f,u-w-.057,u+w+.057,top,top+.094,d-w-.054,d+w+.054,tone(col,.71));
  block(c.b,f,u-w+.061,u+w-.061,top+.094,top+.111,d-w+.063,d+w-.063,charcoal);
}

// Individually cut vertical boards on the triangular street ends.
export function fronton(c,g,eave,rise,col,pitch=.17){
  const half=g.length/2;
  c.detail(n=>{
    const top=u=>eave+rise*(1-Math.abs(u-half)/half);
    for(let u=.015,i=0;u<g.length-.05;u+=pitch,i++){
      const q=Math.min(g.length-.012,u+pitch-.014);
      n.quad(g.point(u,eave,.011),g.point(q,eave,.011),g.point(q,top(q),.011),g.point(u,top(u),.011),
        tone(col,.87+.16*Math.cos(i*8.31)));
    }
  });
}

