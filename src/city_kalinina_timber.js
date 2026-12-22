import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint, light, entry, metal, plaque} from './newtown_forms.js';
import {point, rel, bay, line} from './fox_base_forms.js';
import {edge, facet, path, stop, topAt, track, boards, fence, body, lean, wood, posts, chevron, joints, framed, flue} from './city_kalinina_parts.js';

// Калинина, 49. Четвёртое окно попадает в низкий прируб. Над левым
// торцом небольшой выступ с окошком на чердаке.
export function planks(c,f){
  const roof='#81503e',frame='#d1c3a4',wooden='#74503b';
  const m=body(c,f,7.58,16.61,-8.86,-.56,2.81,wooden,.49);
  const y=m.floor,top=m.cap;
  steppedRoof(c,f,m.cap,roof);
  for(const w of [m.front,m.left,m.right,m.rear])posts(c,w,y,top,'#503931');
  const f1=m.front;
  chevron(c,f1,y+.25,top-.14,[0,1.46,2.92,4.37,5.81,7.35,9.02],wooden);
  for(const x of [1.37,4.42,7.38])framed(c,f1,x,y+.8,1.03,1.5,frame,1,true);
  for(const x of [.08,2.93,8.96]){
    block(c.b,f1,x-.161,x+.161,y-.07,top-.165,-.06,.21,paint('#796252'));
    c.detail(g=>{
      for(let v=y+.04;v<top-.18;v+=.193)plane(g,f1,x-.164,x+.166,v,v+.035,.225,paint('#4f4034'));
    });
  }
  for(const a of [m.left,m.rear]){
    wood(c,a,y,top,wooden);
    for(const x of [1.47,4.23])framed(c,a,x,y+.87,.95,1.3,'#c69773',1,false);
  }
  entry(c,m.left,6.89,y+.016,1.04,2.05,'#5b3c2b',0,false);
  const ext=lean(c,f,5.27,7.58,-8.65,-.56,2.98,.48,'#6f5745','#7d5546','right');
  for(let h=.26;h<2.94;h+=.182)plane(c.b,ext.front,0,2.31,ext.floor+h,ext.floor+h+.018,.014,paint('#544237'));
  framed(c,ext.front,1.12,y+.78,1.02,1.46,'#d8c6a0',1,true);
  flue(c,f,6.88,-7.22,ext.cap,top+1.96,'#c3c6bd');
  plaque(c,m.front,.69,top-.42,.215,'Калинина 49',1.12,.235);
  // Гараж глубже сруба. Высокие тёмные створки занимают почти весь передний простенок.
  const garage=body(c,f,-1.92,4.17,-8.92,2.01,3.03,'#bcb6a4',.13);
  const ink=paint('#785444'),fg=garage.front;
  for(const s of [fg,garage.left,garage.right])joints(c,s,garage.floor,garage.cap,'#94907f',.286,.625);
  const q=f.point,h=garage.cap;
  c.b.face(q(-1.92,h,2.01),q(4.17,h,2.01),q(4.17,h+1.13,2.01),ink);
  c.b.face(q(-1.92,h,-8.92),q(4.17,h,-8.92),q(4.17,h+1.13,-8.92),ink);
  block(c.b,f,4.12,4.17,h,h+1.13,-8.92,2.01,paint('#8b6c51'));
  const a=(u,d)=>f.point(u,h+(u+1.92)*1.13/6.09,d);
  c.b.quad(a(-2.26,2.3),a(4.38,2.3),a(4.38,-9.11),a(-2.26,-9.11),paint('#948d84'));
  beam(c.b,a(-2.26,2.3),a(4.38,2.3),.104,.133,paint('#594535'));
  c.detail(g=>{
    for(let u=-1.6;u<4.15;u+=.2)beam(g,f.point(u,h,2.018),a(u,2.018),.018,.024,paint('#513b2c'));
    for(let v=h+.13;v<h+1.13;v+=.176)plane(g,garage.left,0,garage.left.length,v,v+.027,.016,paint('#594437'));
    for(let d=-8.57;d<2.1;d+=.74)beam(g,a(-2.26,d),a(4.38,d),.035,.032,metal);
  });
  bay(c,fg,3.18,3.68,2.73,'#64382f');
  track(c,f,1.29,2.05,17.96,4.64,1.83);
  path(c,f,4.42,5.14,-3.71,6.17,'#a89e87');
  for(const [x,d,w,n]of [[10.12,3.86,6.13,12],[14.61,1.63,4.53,8],[12.06,5.17,6.06,6],[10.34,6.54,5.7,4]])boards(c,f,x,d,w,1.13,n);
  fence(c,f,[-2.61,3.62],[-1.96,2.11],1.22,'#7b6a5a');
  fence(c,f,[5.61,3.14],[16.71,2.51],1.22,'#826e5b');
  fence(c,f,[18.36,2.41],[20.35,2.29],1.27,'#806952');
  path(c,f,16.99,18.22,-7.66,4.24,'#a29676');
  path(c,f,16.53,18.26,-8.15,-6.72,'#a29676');
  line(c,point(f,17.61,3.65),point(f,15.48,16.94),1.15,'#a3946c',.074);
  // Связки кирпича и гравий на широком травяном откосе.
  for(const x of [18.92,20.14]){
    const q=topAt(c,f,x-.55,x+.55,4.42,5.43);
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const u=x-.54+.362*i;
      block(c.b,f,u,u+.35,q+j*.14,q+j*.14+.132,4.43,5.43,paint((j+i)%2?'#985434':'#a96847'));
    }
    stop(c,f,x-.55,x+.55,4.42,5.43);
  }
  const tip=(i)=>{
    const u=10.37+1.7*Math.cos(i*Math.PI/7),d=9.12+1.42*Math.sin(i*Math.PI/7);
    return f.point(u,rel(c,f,u,d)-.046,d);
  };
  for(let i=0;i<14;i++)c.b.face(tip(i),tip(i+1),f.point(10.45,rel(c,f,10.45,9.22)+.88,9.22),paint(i%2?'#ab9070':'#ad9477'));
  stop(c,f,9.19,11.57,8.13,10.04);
  warning(c,f);
}

// Три знака на обочине и два жёлтых ограничительных столбика.
// Размеры подобраны по снимку вдоль улицы в сторону дома № 47.
function warning(c,f){
  const u=-2.1,z=12.54,y=rel(c,f,u,z),post=paint('#626764'),red=paint('#ad3021'),white=paint('#ece8d6');
  const signs=facet(f,[u,z-.53],[u,z+.53]);
  beam(c.b,f.point(u,y-.11,z),f.point(u,y+3.82,z),.064,.066,post);
  stop(c,f,u-.069,u+.069,z-.069,z+.069);
  const q=(x,h,d)=>signs.point(.53-x,y+h,d);
  for(const h of [2.16,2.95]){
    for(const [r,d,ink]of [[.378,-.026,post],[.378,.038,red],[.306,.046,white]]){
      const rim=i=>q(r*Math.sin(i*Math.PI/12),h+r*Math.cos(i*Math.PI/12),d);
      for(let i=0;i<24;i++)c.b.face(q(0,h,d),rim(i),rim(i+1),ink);
    }
  }
  for(const [a,d,ink] of [[.46,-.027,post],[.46,.038,red],[.34,.05,white]])c.b.face(q(-a,3.37+(.46-a)*.6,d),q(a,3.37+(.46-a)*.6,d),q(0,3.63+1.12*a,d),ink);
  c.detail(g=>{
    const black=paint('#24251f');
    const curve=(points,thick)=>{
      for(let i=1;i<points.length;i++)beam(g,q(...points[i-1],.062),q(...points[i],.062),thick,thick,black);
    };
    curve([[-.066,2.015],[-.066,2.305],[-.198,2.101],[-.014,2.101]],.035);
    curve([[.085,2.013],[.042,2.055],[.042,2.259],[.085,2.304],[.15,2.304],[.191,2.259],[.191,2.055],[.15,2.013],[.085,2.013]],.033);
    curve([[.096,3.52],[.096,3.659],[.047,3.695],[-.056,3.621],[-.106,3.665],[-.106,3.818]],.057);
    for(const s of [-1,1]){
      const x=.128*s,ink=s>0?black:red;
      plane(g,signs,.53-x-.097,.53-x+.097,y+2.884,y+2.985,.063,ink);
      plane(g,signs,.53-x-.067,.53-x+.067,y+2.983,y+3.046,.064,ink);
      for(const t of [-.06,.06])plane(g,signs,.53-x+t-.02,.53-x+t+.02,y+2.85,y+2.9,.066,ink);
    }
  });
  for(const [x,d]of [[-2.44,9.49],[5.87,11.06]]){
    const h0=rel(c,f,x,d),p=h=>f.point(x,h0+h,d);
    beam(c.b,p(-.09),p(.86),.081,.074,paint('#efbf34'));
    beam(c.b,p(.49),p(.56),.085,.079,paint('#9d382e'));
    stop(c,f,x-.051,x+.051,d-.051,d+.051);
  }
}
// Ниша под коньком. Передний скат прерывается над чердачным окном.
// По низу окна идёт продолжение кровли к самому карнизу.
function steppedRoof(c,f,h,roof){
  const p=f.point,high=h+2.94,r=-4.71,lip=-.13,cut=-1.56,bar=-3.49;
  const z=d=>high-Math.abs(d-r)*2.94/4.15;
  const a=(u,d)=>p(u,z(d),d),s=paint(roof),dark=paint('#5b392e');
  const panel=(u,v,b,t,ink)=>{
    c.b.quad(a(u,b),a(v,b),a(v,t),a(u,t),ink);
    c.detail(g=>{
      for(let x=7.46;x<v-.14;x+=.938)if(x>u+.04)beam(g,a(x,b),a(x,t),.027,.032,dark);
    });
  };
  panel(7.15,17.04,-9.29,r,paint('#734131'));
  panel(7.15,14.97,r,lip,s);
  panel(14.97,17.04,r,bar,s);
  panel(14.97,17.04,cut,lip,s);
  for(const d of [-9.29,r,lip])beam(c.b,a(7.15,d),a(17.04,d),.125,.108,dark);
  for(const u of [7.58,16.61])c.b.face(p(u,h,-8.86),p(u,high,r),p(u,h,-.56),paint('#70503a'));
  for(const x of [7.15,17.04])beam(c.b,a(x,-9.29),a(x,r),.09,.14,dark);
  beam(c.b,a(7.15,r),a(7.15,lip),.09,.14,dark);
  beam(c.b,a(17.04,r),a(17.04,bar),.09,.14,dark);
  beam(c.b,a(17.04,cut),a(17.04,lip),.09,.14,dark);
  block(c.b,f,14.97,16.66,h,z(bar),bar,cut,paint('#966f4e'));
  beam(c.b,a(14.97,bar),a(17.04,bar),.12,.14,dark);
  beam(c.b,a(14.97,cut),a(17.04,cut),.09,.108,dark);
  const side=facet(f,[16.66,cut],[16.66,bar]),q=edge(f,14.97,16.66,cut);
  light(c,q,.87,z(cut)+.37,1.16,.73,3,2,'#c8af86');
  light(c,side,.84,z(cut)+.52,1.13,.61,3,3,'#c2a77d');
  for(let v=z(cut)+.07;v<z(bar);v+=.172){
    plane(c.b,q,0,q.length,v,v+.018,.01,dark);
    plane(c.b,side,0,side.length,v,v+.018,.009,dark);
  }
}
