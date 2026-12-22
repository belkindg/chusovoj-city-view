// Чкалова, 19. The west and east slopes terminate at different rear walls.
// Keep the high loading bay, secondary sheds and office gable separate.
import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,metal,trim,light,plaque,shaft,frames} from './newtown_forms.js';
import {walls,grade,point,datum,door,bay,apron,vent,gutters,felt} from './old_inner_forms.js';
import {car,pitched,apron as gravel} from './fox_base_forms.js';
import {plot,condenser,stair,disc} from './city_indigo_detail.js';

const blue='#346596', siding='#e7dcc9', aqua='#90d1cd', coal='#555f61';
const H=3.94, ridge=14.43, peak=7.73;

function roof(c,f){
  const p=(u,v,y)=>f.point(u,y,-v);
  const slopes=[
    [-.33,-.31,30.544,'#919da4'],
    [30.691,-.31,17.931,'#a5aeba'],
    [30.691,17.931,23.184,'#5683b2']
  ];
  for(const [u,l,r,col]of slopes){
    const e=v=>p(u,v,H-.026),q=v=>p(ridge,v,peak);
    c.b.quad(e(l),e(r),q(r),q(l),paint(col));
    beam(c.b,e(l),e(r),.155,.165,paint(blue));
    for(const t of [l,r])beam(c.b,e(t),q(t),.112,.16,paint(blue));
    c.detail(b=>{
      const seam=tone(col,.72);
      for(let t=l+.67;t<r;t+=.99)beam(b,e(t),q(t),.034,.038,seam);
    });
  }
  beam(c.b,p(ridge,-.412,peak),p(ridge,30.583,peak),.192,.137,paint(blue));
  c.b.face(p(0,0,H-.022),p(f.length,0,H-.022),p(ridge,0,peak),paint(siding));
  c.b.face(p(0,30.31,H-.022),p(ridge,30.31,H-.022),p(ridge,30.31,peak),paint(blue));
  // Ridge return and upper end over the taller white loading dock.
  c.b.quad(p(ridge,22.913,H),p(ridge,30.31,H),p(ridge,30.31,peak),p(ridge,22.913,peak),paint(blue));
  c.b.face(p(30.41,22.91,H-.02),p(ridge,22.91,H-.02),p(ridge,22.91,peak),paint(blue));
  c.detail(b=>{
    for(let y=H+.098;y<peak-.2;y+=.187){
      const t=(y-H)/(peak-H);
      plane(b,f,ridge*t,ridge*t+f.length*(1-t),y-.021,y,.016,paint('#c8bfaa'));
    }
  });
  for(const v of [8.95,11.17])shaft(c,f,ridge-.142,peak-.285,.589,.75,-v,'#8f9089');
  shaft(c,f,8.105,5.83,.589,1.278,-22.826,'#b9a084');
}

function shopDoor(c,f,Y){
  const r=plot(f,.35,4.65,-1.978,.01);
  c.collision.insert([r]);
  const [front,side,,end]=walls(c,r,Y,3.217,[aqua,aqua,null,'#a0d4ce'],'plaster',coal,.528);
  pitched(c,r,Y,3.217,.902,blue,siding);
  plaque(c,front,2.157,3.441,.109,'МАГАЗИН',2.373,.484,siding,'#9d3037');
  door(c,front,2.195,'#737c78',1.485,false,false,.122);
  light(c,side,.956,1.294,.669,1.182,1,4);
  light(c,end,1.02,1.294,.67,1.182,1,5);
  beam(c.b,front.point(2.196,2.678),front.point(2.196,2.678,.248),.063,.075,metal);
  block(c.b,front,1.986,2.403,2.579,2.684,.18,.356,trim);
  gutters(c,side,[.23],3.199);
}

function street(c,f,Y){
  shopDoor(c,f,Y);
  const at=(u,y,d=0)=>f.point(u,y,d);
  block(c.b,f,5.41,24.1,3.717,4.151,.02,.287,paint('#80c6c5'));
  block(c.b,f,5.34,24.15,4.134,4.211,.012,.347,paint('#d1d4cb'));
  for(const u of [5.63,11.82,18.046,23.89]){
    const g=grade(c,f,u);
    block(c.b,f,u-.193,u+.193,g-.09,3.746,-.042,.259,paint('#a1d2cf'));
    block(c.b,f,u-.201,u+.201,g-.15,g+.506,.089,.269,paint(coal));
  }
  door(c,f,6.896,'#677578',1.078,false,false,.126);
  for(const u of [8.55,10.044,21.064,22.565]){
    light(c,f,u,.896,.851,1.547,1,2,trim,0,true);
    c.detail(b=>{
      for(const dir of [-1,1])for(const y of [.951,1.653])
        beam(b,at(u-dir*.369,y,.117),at(u+dir*.369,y+.638,.117),.021,.023,metal);
    });
  }
  bay(c,f,14.133,3.802,3.243,'#7a8583',1);
  door(c,f,16.773,'#778587',1.012,false,false,.136);
  door(c,f,27.499,'#727a76',1.329,false,false,.132);
  for(const [u,n,y]of [[6.58,2,2.844],[8.1,1,2.953],[16.322,2,2.891],[18.19,2,2.908],
      [19.974,2,2.863],[22.136,2,2.946],[25.032,1,2.967],[26.453,1,3.072],[28.12,1,2.902]])
    condenser(c,f,u,y,.102,n);
  plaque(c,f,14.072,4.709,.129,'МАГАЗИН РЕЧНИК',5.133,.778,'#294575');
  for(const [u,l]of [[10.146,1.303],[12.835,1.324],[14.324,1.327],[15.817,1.308]]){
    light(c,f,u,5.253,l,1.189,2,3,'#e0dfd3',.017,false);
  }
  // A solid door at loft height, reached from the exterior steel staircase.
  block(c.b,f,18.101,19.314,4.244,6.425,.028,.121,metal);
  plane(c.b,f,18.175,19.237,4.292,6.369,.153,paint('#485256'));
  stair(c,f,24.028,19.442,4.234,1.063,.631,1.728);
  for(const y of [5.433,6.328])condenser(c,f,17.26,y);
  for(const [u,y,w,h]of [[5.34,4.36,1.043,.447],[21.53,4.6,.768,.675],[14.526,6.912,.558,.314]])
    vent(c,f,u,y,w,h,'#c2b69d');
  gutters(c,f,[.221,30.172],H);
}

function westFace(c,f){
  const L=f.length;
  for(const j of [6.873,9.505,12.231,18.842,22.493,26.23])
    light(c,f,L-j,1.946,1.431,.562,2,j|0);
  door(c,f,L-15.064,'#7f8b86',1.125,false,false,.126);
  block(c.b,f,.02,L-.02,3.37,3.493,-.01,.174,paint('#ddd9cc'));
  block(c.b,f,.021,L-.021,3.905,3.983,-.04,.277,paint(blue));
  // Poster on the side wall. The printed picture is only indicated by colours.
  const a=L-5.854,b=L-.569;
  block(c.b,f,a,b,.923,3.13,.018,.078,paint('#87735a'));
  plane(c.b,f,a+.077,b-.077,1,3.053,.092,paint('#dfc9a2'));
  plane(c.b,f,b-1.157,b-.117,1.046,3.012,.108,paint('#759353'));
  disc(c.b,f,b-.613,2.237,.117,.688,.528,'#ddd1a2');
  disc(c.b,f,b-.613,2.223,.131,.544,.382,'#8a9965');
  for(let i=0;i<8;i++){
    const x=a+.525+.385*i,h=1.793+.339*Math.sin(i*1.48);
    disc(c.b,f,x,h,.111+.002*i,.849,.524,i%3?'#996347':'#ba885d',9);
    c.b.face(f.point(x-.386,h+.088,.135),f.point(x+.31,h-.081,.135),f.point(x+.121,h+.044,.135),paint('#dab586'));
  }
  gutters(c,f,[.378,L-.224],H);
}

export function base(c,r){
  const Y=datum(c,r);
  const f=frames(r,Y)[0],width=f.length;
  const [front,east,south,west]=walls(c,plot(f,0,width,0,30.31),Y,H,
    [aqua,'#93c2ba','#dedbd0','#e8e6dc'],'plaster',coal,.52);
  roof(c,front);
  street(c,front,Y);
  westFace(c,west);
  vent(c,east,4.076,2.478);
  const [,,rear,loading]=walls(c,plot(f,14.2,30.483,22.966,37.82),Y,5.824,'#dbd8cc','plaster','#928b7d',.503);
  felt(c,plot(f,14.2,30.483,22.966,37.82),Y,5.824,'#999992');
  bay(c,loading,3.436,5.118,4.482,'#989c95',1);
  gutters(c,loading,[.28],5.805);
  for(const u of [2.714,7.038,11.376])light(c,rear,u,3.112,2.063,1.542,3,0,'#cccabf',0,true);
  const back=width;
  door(c,south,back-6.025,'#79817d',1.013,false,false,.143);
  door(c,south,back-13.165,'#858e89',1.057,false,false,.136);
  light(c,south,back-11.268,1.139,.884,1.17,1,2);
  light(c,south,back-11.473,5.104,1.502,1.1,2,4,'#acbac5');
  vent(c,south,back-8.614,4.721,.751,.697);
  for(const [a,b,l,t,h]of [[30.4,35.93,11.041,37.891,4.331],[35.89,40.404,21.906,28.129,3.627]]){
    const ring=plot(f,a,b,l,t);
    const [near,outer,far]=walls(c,ring,Y,h,['#d3cdbc','#c9c1ad','#c3baa6',null]);
    felt(c,ring,Y,h,'#918f81');
    vent(c,far,1.639,h-1.086);
    if(a>34){
      door(c,near,1.795,'#6b7673');
      light(c,outer,2.725,1.778,1.664,.772,2,2);
    }else{
      for(const u of [3.009,6.606,19.781,23.016])light(c,outer,u,2.314,1.682,.926,2,0);
      gutters(c,outer,[.225,26.427],h);
    }
  }
  gravel(c,plot(f,-.108,width+1.52,-13.832,.04),'#b7af9c',.091);
  gravel(c,plot(f,4.971,23.975,-7.571,-.045),'#a69f92',.103);
  apron(c,west,-1.223,west.length+.263,2.745,'#a59e90',.084);
  apron(c,south,back-14.288,back+8.492,7.315,'#ada08a',.081);
  // Delivery apron across the shallow verge, away from the through carriageway.
  apron(c,south,back-6.86,back+8.568,11.09,'#a99d86',.092,7.26);
  car(c,...point(f,8.632,4.36),179,2);
  car(c,...point(f,20.483,6.386),173,5);
}
