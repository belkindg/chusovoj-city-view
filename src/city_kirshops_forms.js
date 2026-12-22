// Торговые точки старого города. Начало координаты u справа от зрителя.
// Физические размеры в метрах, высота относительно основания стены.
import {block,plane,renderSign} from './architecture.js';
import {beam} from './plant.js';
import {drapePolygon} from './works.js';
import {paint,tone,xz,glass,zinc,trim,metal,shadow} from './newtown_forms.js';

export const linen=paint('#f3f1e8'), graphite=paint('#414646');
export const point=(f,u,d)=>xz(f.point(u,0,d));
export const contour=(f,p)=>p.map(([u,d])=>point(f,u,d));
export const rect=(f,a,b,back,front)=>contour(f,[[a,front],[b,front],[b,back],[a,back]]);
export function ground(c,f,u,d=0){
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}
export function apron(c,f,points,color='#aaa299',height=.063){
  drapePolygon(c.paving,c.at,contour(f,points),paint(color),height,1.48);
}
export function ribs(c,f,a,b,bottom,top,d,tint,step=.16,horizontal=false){
  c.detail(n=>{
    const lo=tone(tint,.72),hi=tone(tint,1.1);
    if(horizontal){
      for(let y=bottom+step;y<top-.012;y+=step){
        plane(n,f,a,b,y-.018,y,d,lo);
        plane(n,f,a,b,y,y+.008,d,hi);
      }
    }else{
      for(let u=a+step;u<b-.01;u+=step){
        plane(n,f,u-.024,u,bottom,top,d,lo);
        plane(n,f,u,u+.009,bottom,top,d,hi);
      }
    }
  });
}
// Вывески с объёмным контуром и нестандартной раскладкой букв.
// Рисуем на текстуре конкретной плоскости, без сетевых ресурсов.
export function board(c,f,u,y,d,w,h,width,height,draw){
  if(typeof document==='undefined')return;
  const face=renderSign(c.signs,f,u,y,d,'',w,h,'transparent','#fff',true);
  if(!face)return;
  const map=face.material.map,cv=map.image;
  cv.width=width;cv.height=height;
  const ctx=cv.getContext('2d');
  draw(ctx);
  face.material.alphaTest=.12;
  map.needsUpdate=true;
}
export function label(c,f,u,y,d,text,w,h,bg='#2b506f',ink='#fffef3'){
  block(c.b,f,u-w/2,u+w/2,y-h/2,y+h/2,d-.044,d,paint(bg));
  if(typeof document!=='undefined')renderSign(c.signs,f,u,y,d+.014,text,w,h,bg,ink,'street');
}
export function roundel(b,f,u,y,d,r,col,count=16){
  const p=i=>f.point(u+r*Math.cos(i*2*Math.PI/count),y+r*Math.sin(i*2*Math.PI/count),d);
  for(let i=0;i<count;i++)b.face(f.point(u,y,d),p(i),p(i+1),paint(col));
}
export function ac(c,f,u,y,d=.042){
  block(c.b,f,u-.45,u+.45,y-.34,y+.34,d,d+.36,paint('#ddd9c9'));
  c.detail(n=>{
    roundel(n,f,u+.091,y,d+.373,.278,'#5c6261');
    roundel(n,f,u+.091,y,d+.384,.073,trim);
    for(let i=-3;i<=3;i++){
      const half=Math.sqrt(.261**2-(i*.065)**2);
      plane(n,f,u+.091-half,u+.091+half,y+i*.065-.009,y+i*.065+.009,d+.393,zinc);
    }
    plane(n,f,u-.391,u-.252,y+.115,y+.17,d+.378,metal);
    for(const x of [u-.333,u+.333])block(n,f,x-.032,x+.032,y-.402,y-.339,d-.05,d+.407,graphite);
    const p=f.point(u-.32,y-.386,d+.16),q=f.point(u-.32,y-.645,d+.16);
    beam(n,p,q,.051,.047,graphite);
    beam(n,q,f.point(u-.13,y-.69,d-.015),.052,.051,graphite);
  });
}
export function lamp(c,f,u,y,d=.04){
  c.detail(n=>{
    block(n,f,u-.123,u+.123,y-.1,y+.1,d-.038,d+.092,graphite);
    roundel(n,f,u,y,d+.102,.089,'#e8e4ca',10);
    block(n,f,u-.145,u+.145,y+.075,y+.109,d-.019,d+.153,metal);
  });
}
export function bin(c,f,u,d,y,col=graphite){
  block(c.b,f,u-.164,u+.164,y+.14,y+.695,d-.17,d+.17,paint(col));
  plane(c.b,f,u-.129,u+.129,y+.646,y+.692,d+.181,shadow);
  c.detail(n=>{
    for(const x of [u-.192,u+.192])block(n,f,x-.022,x+.022,y-.018,y+.606,d-.026,d+.026,graphite);
    block(n,f,u-.21,u+.21,y,y+.045,d-.192,d+.18,metal);
    block(n,f,u-.18,u+.18,y+.678,y+.712,d-.183,d+.18,zinc);
    block(n,f,u-.145,u+.145,y+.712,y+.716,d-.151,d+.148,shadow);
  });
}
// Сама дверь без автоматической лестницы. Высоты и вынос площадок задаются
// отдельно для утопленного входа, тамбуров и проёмов на склонах.
export function door(c,f,u,y,w,h,col,d=0,glazed=false,double=false,frame=linen){
  const a=u-w/2,b=u+w/2,t=y+h,border=paint(frame),leaf=paint(col);
  block(c.b,f,a-.069,b+.069,y,t+.076,d-.024,d+.056,shadow);
  plane(c.b,f,a-.049,b+.049,y,t+.057,d+.071,border);
  plane(c.b,f,a,b,y+.019,t,d+.084,leaf);
  const k=double?2:1;
  for(let i=0;i<k;i++){
    const l=a+i*w/k,r=l+w/k;
    if(glazed){
      plane(c.b,f,l+.067,r-.067,y+.57,t-.082,d+.103,glass[(i+3)%glass.length]);
      plane(c.b,f,l+.094,l+.125,y+.67,t-.137,d+.111,glass[4]);
    }
    c.detail(n=>{
      if(!glazed){
        plane(n,f,l+.087,r-.087,y+.188,y+.221,d+.099,tone(leaf,.85));
        for(const v of [l+.095,r-.095])plane(n,f,v-.012,v+.012,y+.24,t-.086,d+.098,tone(leaf,1.13));
      }
      const x=double?(i?l+.108:r-.108):l+.108;
      block(n,f,x-.019,x+.019,y+.91,y+1.19,d+.13,d+.194,graphite);
      for(const v of [y+.92,y+1.158])block(n,f,x-.022,x+.022,v,v+.031,d+.082,d+.165,graphite);
    });
  }
  if(double)plane(c.b,f,u-.016,u+.016,y+.024,t,d+.107,shadow);
}
// Широкая площадка и центральный сход могут иметь разную ширину.
// Для каждой ступени используется та же отметка, что и при ходьбе.
export function stair(c,f,a,b,top,run,tread,n,drop,col='#989489',edge='#c4bcae'){
  const fill=paint(col),lip=paint(edge),end=run+tread*(n-1);
  const y0=Math.min(...[a,b].flatMap(u=>[ground(c,f,u),ground(c,f,u,end)]))-.28;
  for(let i=0;i<n;i++){
    const y=top-i*drop,start=i?run+(i-1)*tread:-.025,stop=run+i*tread;
    block(c.b,f,a,b,Math.min(y0,y-.17),y,start,stop,fill);
    block(c.b,f,a-.008,b+.008,y-.037,y+.006,stop-.08,stop+.012,lip);
  }
  c.collision.flight(f,a,b,run,tread,top,drop,n);
}
export function guard(c,f,u,d,rise,end,fall,color=metal,height=.88){
  const p=(t,v)=>f.point(u,rise+(fall-rise)*t+v,d+t*(end-d));
  for(const v of [0,1])beam(c.b,p(v,-.077),p(v,height),.049,.049,paint(color));
  beam(c.b,p(0,height),p(1,height),.057,.057,paint(color));
  c.detail(n=>beam(n,p(0,height*.53),p(1,height*.53),.036,.036,paint(color)));
}
export function shutter(c,f,u,y,w,h,d=.071,col=linen){
  const a=u-w*.5,b=u+w*.5;
  block(c.b,f,a-.045,b+.045,y-.05,y+h+.045,d-.08,d,metal);
  plane(c.b,f,a,b,y,y+h,d+.014,paint(col));
  block(c.b,f,a-.062,b+.062,y+h-.125,y+h+.065,d-.03,d+.088,paint(col));
  ribs(c,f,a,b,y,y+h-.122,d+.03,col,.085,true);
}
export function leaf(c,f,u,y,w,h,d=.115){
  const a=u-w*.5,b=u+w*.5;
  block(c.b,f,a,b,y,y+h,d-.061,d,zinc);
  plane(c.b,f,a+.036,b-.036,y+.047,y+h-.048,d+.012,linen);
  c.detail(n=>{
    for(const v of [y+.16,y+h-.198])block(n,f,b-.045,b+.009,v,v+.074,d,d+.037,metal);
    plane(n,f,a+.052,a+.099,y+.45,y+.62,d+.025,graphite);
  });
}

