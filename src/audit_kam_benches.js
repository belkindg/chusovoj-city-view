// Склон над Шаляпина со стороны КамГЭС. Панорамы 15 августа 2025 года.
import { block, wallFrame } from './architecture.js';
import { paint, xz } from './newtown_forms.js';

const benches=[[2282.2,1613.5],[2377.8,1706.4],[2422,1747.7]];
const boards=['#784435','#854a38','#734034','#774333'].map(paint);
const steel=paint('#393a38');

export function kamgesBenches(cellAt){
  const half=.825,delta=half*Math.SQRT1_2;
  for(const [x,z] of benches){
    const c=cellAt(x,z),y=c.at(x,z);
    // Лицевая сторона смотрит на проезд. Спинка выше по склону.
    const f=wallFrame([x-delta,z-delta],[x+delta,z+delta],y);
    const point=(u,d)=>xz(f.point(u,0,d));
    c.collision.insert([[point(0,-.23),point(2*half,-.23),point(2*half,.26),point(0,.26)]]);
    for(const u of [.089,1.561]){
      // Продольный уклон до 14 %. Каждая опора заглублена отдельно.
      const foot=c.at(...point(u,0))-y;
      block(c.b,f,u-.038,u+.038,foot-.115,.393,-.051,.051,steel);
      block(c.b,f,u-.031,u+.031,.375,.424,-.219,.249,steel);
      block(c.b,f,u-.026,u+.026,.392,.916,.207,.254,steel);
    }
    for(let i=0;i<4;i++){
      const d=-.23+.107*i;
      block(c.b,f,0,2*half,.424,.468,d,d+.098,boards[i]);
    }
    for(let i=0;i<3;i++){
      const h=.565+.118*i;
      block(c.b,f,0,2*half,h,h+.104,.167,.207,boards[2-i]);
    }
  }
}
