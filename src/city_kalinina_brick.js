import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint, light, entry, metal, plaque, shadow} from './newtown_forms.js';
import {point, bay} from './fox_base_forms.js';
import {facet, path, track, boards, fence, body, lean, wood, posts, chevron, framed, flue} from './city_kalinina_parts.js';

// Кирпичная, 14. Высокий щипец над домом, за ним зелёная крыша
// поперечной дворовой части. Въезды к двум гаражам под разными углами.
export function brickStreet(c,f){
  const green='#2a6661',wooden='#714835',oak='#65422e';
  const m=body(c,f,4.53,11.14,-10.33,-.05,2.95,wooden,.53);
  m.roof(3.07,green,oak,false,.356,.36);
  for(const face of [m.front,m.right,m.left])posts(c,face,m.floor,m.cap,'#523d2d');
  const q=m.front;
  wood(c,m.left,m.floor,m.cap,wooden);
  chevron(c,q,m.floor+.08,m.cap-.27,[0,.75,1.8,3.28,4.57,5.79,q.length],wooden);
  for(const u of [1.92,4.31]){
    framed(c,q,u,m.floor+.77,1.14,1.42,'#e3e2d5',1,false);
    framed(c,m.left,u*1.48,m.floor+.84,1.02,1.33,'#d3d5cd',2,true);
  }
  framed(c,q,q.length*.5,m.cap+.91,.86,1.06,'#c9dbd3',2,false);
  c.detail(g=>{
    for(let u=.34;u<q.length-.18;u+=.144){
      const h=m.cap+3.06*Math.min(u,q.length-u)/(q.length*.5);
      plane(g,q,u-.009,u+.011,m.cap+.011,h,.015,paint('#4e3021'));
    }
    const y=m.cap+.19,p=q.point;
    g.quad(p(-.023,y+.11,.01),p(q.length+.023,y+.11,.01),p(q.length+.023,y-.13,.58),p(-.023,y-.13,.58),paint('#337863'));
    beam(g,p(-.03,y-.13,.58),p(q.length+.03,y-.13,.58),.056,.058,paint('#33554c'));
    for(let i=.11;i<q.length;i+=.148)beam(g,p(i,y+.11,.02),p(i,y-.13,.58),.023,.026,paint('#2b695c'));
    // Тарелка между окнами, кабель проходит по низу обшивки.
    const u=3.06,h=m.floor+2.16,ink=paint('#d6d7c9');
    const disc=t=>p(u+.28*Math.cos(t*Math.PI/9),h+.293*Math.sin(t*Math.PI/9),.34+.047*Math.sin(t*Math.PI/9));
    for(let i=0;i<18;i++)g.face(p(u,h,.21),disc(i),disc(i+1),ink);
    beam(g,p(u,h-.29,.27),p(u,h,.61),.035,.036,metal);
    beam(g,p(u,h,.61),p(u,h,.53),.064,.06,ink);
    const v=t=>p(u-.5*t+.19*Math.sin(t*6.28),h-1.93*t,.066);
    for(let i=0;i<12;i++)beam(g,v(i/12),v((i+1)/12),.017,.016,paint('#493d37'));
  });
  plaque(c,m.right,m.right.length-.34,m.floor+2.03,.133,'14',.32,.31);
  const west=body(c,f,-2.28,4.53,-10.33,-3.86,2.88,'#654835',.39);
  west.roof(2.27,green,oak,true,.36,.21);
  flue(c,f,2.46,-6.76,west.cap+1.77,west.cap+2.59);
  wood(c,west.front,west.floor,west.cap,oak);
  entry(c,west.front,5.46,west.floor+.035,.99,2.11,'#315374',0,false);
  light(c,west.front,2.04,west.floor+1.63,2.14,.44,4,2,'#a9b5ac');
  const annex=lean(c,f,-7.52,-2.28,-16.65,-3.87,1.97,1.41,'#725842','#6c5341','right');
  wood(c,annex.front,annex.floor,annex.cap,'#725842');
  for(let i=0;i<3;i++)light(c,m.rear,1.24+2.01*i,m.floor+.81,1.13,1.33,2,i);
  // Оба металлических гаража стоят на обочине перед оградой.
  const silver=body(c,f,-4.21,-.48,4.16,10.87,2.68,'#c3c1ae',.13);
  silver.roof(.46,'#888b8a','#a4aba7',false,.79,.122);
  for(const face of [silver.right,silver.left])wood(c,face,silver.floor,silver.cap,'#bcb9a8',.92);
  const near=silver.front,t=silver.cap,e=silver.floor,white=paint('#d5d2c3');
  plane(c.b,near,.058,1.02,e+.08,t-.94,.038,paint('#cecabb'));
  plane(c.b,near,.065,1.022,t-.94,t,.039,paint('#989e99'));
  block(c.b,near,.87,.948,e+.64,e+.722,.054,.127,shadow);
  for(const x of [1.017,2.29,3.56])block(c.b,near,x-.034,x+.032,e-.012,t-.049,.049,.114,white);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const l=1.07+i*1.269,r=l+1.164,b=e+.067+j*.841,h=b+.783;
    const p=(u,y)=>near.point(u,y,.064);
    const ink=paint(['#979c99','#9da39f','#a8aba3'][j]);
    c.b.quad(p(l,b+.09),p(r,b+.09),p(r,h-.09),p(l,h-.09),ink);
    c.b.quad(p(l+.085,b),p(r-.085,b),p(r,b+.09),p(l,b+.09),ink);
    c.b.quad(p(l,h-.09),p(r,h-.09),p(r-.085,h),p(l+.085,h),ink);
    for(const y of [b-.03,h+.022])block(c.b,near,l-.04,r+.04,y-.025,y+.025,.064,.084,white);
  }
  const angled=facet(f,[5.23,9.96],[6.32,6.78]);
  const old=body(c,angled,0,angled.length,-5.55,0,2.14,'#bbb9ab',.11);
  old.roof(.42,'#a7a295','#b7b6ae',false,.81,.12);
  for(const face of [old.right,old.left])wood(c,face,old.floor,old.cap,'#a39f8f',.83);
  bay(c,old.front,old.front.length*.5,2.82,1.98,'#a6a597');
  track(c,f,-2.39,10.82,14.05,3.41,.32);
  path(c,f,6.89,10.57,6.8,12.86,'#9a8e76');
  // Оставлен проход от калитки к синей двери за торцом дома.
  const p=u=>[u,4.627-.015*u];
  fence(c,f,p(-8.08),p(-4.22),1.5,'#795a4b');
  fence(c,f,p(-.47),p(6.91),1.51,'#6b6051');
  fence(c,f,p(8.32),p(12.82),1.32,'#7d806b');
  path(c,f,7.09,8.17,.94,6.71,'#ae9e7e');
  path(c,f,2.68,7.77,.77,1.83,'#a0947d');
  path(c,f,2.64,3.71,-3.86,1.39,'#a79b82');
  // За тёмным щитом штабель колотых дров.
  boards(c,f,-6.33,1.09,2.14,1.23,9);
  boards(c,f,-5.9,2.77,2.48,1.16,5);
}
