import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, light, entry, metal, plaque} from './newtown_forms.js';
import {point, rel, line} from './fox_base_forms.js';
import {path, track, fence, body, lean, wood, posts, chevron, joints, framed, flue, pole} from './city_kalinina_parts.js';

// Пушкина, 20. Сохранены два разноцветных ската дворовой пристройки,
// низкие сени справа и узкий дальний сарай на оси прежнего контура.
export function pushkin(c,f){
  const wall='#5c4234',gray='#5d5956';
  const old=body(c,f,3.69,15.73,-10.06,-1.92,2.98,wall,.41);
  old.roof(3.06,gray,'#674737',true,.293,.35);
  for(const ax of [old.front,old.left,old.right]){
    if(ax===old.front)chevron(c,ax,old.floor+.16,old.cap-.22,[0,1.81,3.22,4.79,6.15,7.54,9.08,10.57,ax.length],wall);
    else wood(c,ax,old.floor,old.cap,wall,.165);
    posts(c,ax,old.floor,old.cap,'#4d372f');
  }
  for(const x of [7.53,10.59])framed(c,old.front,x,old.floor+.81,1.04,1.48,'#aac1c4');
  for(const x of [2.41,5.38])framed(c,old.left,x,old.floor+.89,1.12,1.32,'#b0c1be');
  plaque(c,old.front,6.07,old.cap-.36,.17,'20',.29,.31,'#c3b9a6','#372d26');
  const y=old.cap;
  const ridge=old.left.length*.5;
  framed(c,old.left,ridge,y+.83,.89,1.09,'#634e43');
  for(const face of [old.left,old.right]){
    for(let j=0;j<3;j++){
      const x=.34+.83*j;
      block(c.b,face,x,face.length-x,y+.16+.62*j,y+.225+.62*j,.02,.097,paint('#604934'));
    }
  }
  const post=old.left.point;
  beam(c.b,post(ridge,y-.74,.29),post(ridge,y+5.42,.29),.048,.047,metal);
  for(const [u,h]of [[.79,4.61],[.47,4.93]])beam(c.b,post(ridge-u,y+h,.29),post(ridge+u,y+h,.29),.034,.035,metal);
  flue(c,f,9.64,-6.37,y+2.21,y+3.27,gray);
  flue(c,f,9.99,-6.37,y+2.21,y+3.33,gray);
  beam(c.b,post(.28,y-.085,.27),post(7.94,y-.085,.27),.088,.105,paint('#3e3330'));
  // Спуск водостока огибает угол сруба.
  const q=old.front.point;
  beam(c.b,q(11.55,y-.26,.27),q(11.06,y-.73,.27),.079,.096,paint('#a09d91'));
  beam(c.b,q(11.06,y-.73,.27),q(11.06,old.floor-.15,.27),.08,.088,paint('#a09d91'));
  const shed=lean(c,f,.09,3.69,-10.81,-.06,1.99,.93,'#726357','#66544c','right');
  wood(c,shed.front,shed.floor,shed.cap,'#796758');
  const porch=lean(c,f,3.69,6.95,-1.92,-.06,2.21,.34,'#625244','#63534b');
  wood(c,porch.front,porch.floor,porch.cap,'#625244');
  const rear=lean(c,f,3.08,7.31,-16.57,-10.82,1.94,.36,'#866b54','#815444');
  entry(c,rear.left,3.28,rear.floor+.05,.95,1.69,'#684d34',0,false);
  entry(c,old.front,5.11,old.floor+.019,1.01,2.04,'#69503e',0,false);
  line(c,point(f,8.82,1.34),point(f,8.82,-1.68),1.23,'#968567',.092);
  track(c,f,8.78,1.09,9.64,2.1,.04);
  for(const u of [1.61,4.81])light(c,old.rear,u,old.floor+.93,1.12,1.26,2,1);
  // Полуобшитая двухэтажная коробка занимает отдельный участок между
  // старыми домами. Левый торец её крыши не касается сараев № 20.
  newBuilding(c,f);
  const a=x=>[x,.996+.021*x];
  const b=x=>[x,.99+.016*x];
  fence(c,f,a(-2.25),a(8.11),1.56,'#755443');
  fence(c,f,a(9.47),a(24.42),1.56,'#755443');
  fence(c,f,a(9.51),[9.71,-.12],1.52,'#795649');
  fence(c,f,b(-16.14),b(-14.97),1.75,'#807161');
  fence(c,f,b(-11.72),b(-3.86),1.75,'#807161');
  fence(c,f,b(-2.62),b(-2.27),1.75,'#807161');
  for(const i of [-14.96,-11.77]){
    const u=i< -14?-15.11:-11.58;
    fence(c,f,b(i),[u,-.91],1.72,'#826f5f');
  }
  const y0=pole(c,f,-.91,2.23,6.56,'#88664e');
  for(const d of [0,.24]){
    const wire=t=>f.point(-.91+t*10.31,y0-.57-d-t*2.61-2.6*t*(1-t),2.23-4.19*t);
    for(let i=0;i<6;i++)beam(c.b,wire(i/6),wire((i+1)/6),.018,.02,paint('#353636'));
  }
}

// Новое строение видно на соседней панораме августа 2025 года. Справа
// над въездом ещё нет наружной отделки. На табличке в углу читается «Пушкина 34».
function newBuilding(c,f){
  const l=-15.23,r=-5.11,t=-19.74,d=-5.09,wall='#b1aea2',osb='#976649';
  const a=body(c,f,l,r,t,d,5.67,wall,.56);
  const low=a.floor,hi=a.cap,fac=a.front;
  for(const side of [a.left,a.right,fac,a.rear])joints(c,side,low,hi,'#857e74',.238,.64);
  // Конёк сдвинут к оштукатуриваемой части, над проездом карниз ниже.
  const mid=-9.01,p=f.point,ink=paint('#79403d'),join=hi+3.12;
  for(const q of [t,d]){
    c.b.face(p(l,hi,q),p(mid,join,q),p(r,hi,q),paint(osb));
  }
  for(const x of [l-.33,r+.33]){
    const z=hi-(x<mid ? .19:.26);
    c.b.quad(p(x,z,t-.31),p(x,z,d+.31),p(mid,join,d+.31),p(mid,join,t-.31),ink);
    for(const q of [d+.31,t-.31])beam(c.b,p(x,z,q),p(mid,join,q),.102,.142,tone(ink,.78));
    beam(c.b,p(x,z,t-.31),p(x,z,d+.31),.119,.134,tone(ink,.7));
    c.detail(g=>{
      for(let q=t;q<d;q+=.77)beam(g,p(x,z,q),p(mid,join,q),.028,.036,tone(ink,.72));
    });
  }
  beam(c.b,p(mid,join,t-.31),p(mid,join,d+.31),.106,.108,ink);
  plane(c.b,fac,0,3.57,low+2.65,hi,.025,paint(osb));
  plane(c.b,a.right,0,a.right.length,low+2.65,hi,.023,paint(osb));
  for(const u of [1.18,2.37,3.55])plane(c.b,fac,u-.015,u+.015,low+2.67,hi,.032,tone(osb,.68));
  for(const x of [5.32,8.18])light(c,fac,x,low+3.68,1.39,1.38,2,1);
  light(c,fac,6.73,low+.88,1.97,1.51,3,3);
  plaque(c,fac,9.14,low+2.88,.075,'Пушкина 34',1.11,.293,'#22365b');
  for(const x of [3.23,9.08,12.01]){
    light(c,a.left,x,low+.95,1.73,1.47,3,4);
    light(c,a.left,x,low+3.66,1.35,1.42,2,4);
  }
  for(const x of [1.91,4.42,8.01])light(c,a.rear,x,low+3.69,1.39,1.31,2,5);
  entry(c,a.left,6.21,low+.027,1.13,2.14,'#684b42');
  const bottom=rel(c,fac,1.97)+.113;
  block(c.b,fac,.59,3.29,bottom-.16,low+2.12,-.02,.05,paint('#777162'));
  plane(c.b,fac,.73,3.15,bottom,low+1.96,.068,paint('#302d28'));
  plane(c.b,fac,1.77,2.14,low+1.13,low+1.47,.08,paint('#ae895a'));
  // Дорожка к боковому входу и раздельный въезд к тёмному проёму.
  track(c,f,-13.33,d,8.22,3.13,-.21);
  path(c,f,-3.96,-2.84,-11.75,8.26,'#b2a581');
  path(c,f,-5.23,-3.77,-12.13,-10.47,'#ae9b79');
}
