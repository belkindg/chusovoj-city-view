import {block,plane} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,metal,trim,zinc,frames,light,surface,entry} from './newtown_forms.js';
import {walls,datum,grade,point,bay,apron,gutters,vent,door,felt} from './old_inner_forms.js';
import {apron as gravel,car} from './fox_base_forms.js';
import {close,plot,railing,gardenFence,delivery} from './city_indigo_detail.js';

function drum(c,f,u,d){
  const y=grade(c,f,u,d)+.083,p=h=>f.point(u,y+h,d);
  pipe(c.b,[p(0),p(.879)],.289,paint('#305580'),12,true);
  for(const h of [.074,.328,.62,.836])pipe(c.b,[p(h),p(h+.026)],.301,paint('#677e8b'),12);
  close(c,f,u-.275,u+.275,d-.271,d+.272);
}

export function garages(c,r){
  const Y=datum(c,r),f=frames(r,Y)[0];
  const front=plot(f,0,17.149,0,6.299);
  const [street]=walls(c,front,Y,2.845,'#e4dcc8','plaster','#a59886',.209);
  c.collision.insert([front]);
  felt(c,front,Y,2.845,'#77756d','#736c61');
  block(c.b,street,-.146,12.659,2.441,2.863,-.044,.17,paint('#bcb4a6'));
  for(const [u,w,col]of [[4.373,3.048,'#984335'],[9.027,2.975,'#9a3726'],[14.815,2.808,'#85553b']]){
    if(u>12)surface(c.plaster,street,12.663,17.15,-.517,2.795,.024,'#b2987c');
    bay(c,street,u,w,2.368,col,1);
    for(const x of [u-w*.459,u+w*.459])for(const h of [.374,1.822])
      block(c.b,street,x-.038,x+.038,h-.062,h+.061,.064,.161,metal);
  }
  drum(c,street,6.78,.55);
  // Only the east row is roofed. The surveyed outline also contains the lane.
  const row=plot(f,7.093,14.677,6.292,39.249),n=9;
  c.collision.insert([row]);
  const segment=plot(f,14.67,17.169,6.296,10.916);
  c.collision.insert([segment]);
  walls(c,segment,Y,2.634,[null,'#c0b499','#c0b499',null]);
  felt(c,segment,Y,2.634,'#696963');
  const inks=['#85655a','#69534d','#928171','#5d645c','#98714d','#4e5450','#675247','#8d6d58','#847964'];
  for(let i=0;i<n;i++){
    const a=6.292+i*32.957/n,b=6.292+(i+1)*32.957/n;
    const h=[3.502,3.46,3.47,3.42,3.312,3.332,3.331,3.162,3.264][i];
    const box=plot(f,7.093,14.677,a,b);
    const color=i<4?'#e6decd':i%3===1?'#c3b39a':'#d3c6ad';
    const [,rear,,face]=walls(c,box,Y,h,[i===0?null:color,color,color,color],'plaster','#8d806b',.269);
    const x=face.length*.5;
    bay(c,face,x,2.816,i<4?2.634:2.412,inks[i],1);
    felt(c,box,Y,h,['#716d66','#766f62','#696562','#646466','#85837c'][i%5]);
    apron(c,face,.227,face.length-.229,1.921,'#afa28a',.079);
    if(i%3===1)vent(c,rear,x,2.385,.636,.333,'#938779');
  }
  const at=(u,v)=>point(f,u,-v);
  const track=(p,col,t=.065)=>gravel(c,p.map(([u,v])=>at(u,v)),col,t);
  track([[-2.72,-11.65],[.538,-12.97],[.038,-.1],[-.12,5.512],[7.328,6.2],[7.143,39.16],[.656,39.345],
      [.031,16.324],[-2.678,5.82]],'#b19f82');
  track([[-2.044,-2.157],[1.869,-5.226],[5.637,-2.078],[16.963,-7.769],[17.126,.023],
      [-1.853,0]],'#ae9c80',.074);
  track([[1.582,-13.488],[4.085,-14.501],[15.538,-6.701],[13.615,-4.693]],'#bba88b',.07);
  for(const s of [1.535,3.432]){
    track([[s-.519,8.017],[s+.16,8.315],[s+1.182,28.357],[s+.717,36.835],[s+.058,36.768],[s+.493,27.847]],'#9b8a70',.083);
  }
  delivery(c,f,2.736,-28.51,false,.085);
}

const terracotta='#bd684d',green='#327254',ridge='#456752',side='#c8bcae',rail='#434c47';
const H=3.729,top=8.393,breakH=6.465,D=11.918;

function steepRoof(c,f,west,east){
  const L=f.length;
  const p=(u,v,y)=>f.point(u,y,-v);
  for(const [v,h,x,y]of [[-.438,H-.065,3.896,breakH],[3.896,breakH,D/2,top],
      [D+.438,H-.065,D-3.896,breakH],[D-3.896,breakH,D/2,top]]){
    const a=p(-.378,v,h),b=p(L+.426,v,h),d=p(L+.426,x,y),e=p(-.378,x,y);
    c.b.quad(a,b,d,e,paint(h<4?green:'#397855'));
    beam(c.b,a,b,.133,.103,paint(ridge));
    for(const u of [-.378,L+.426])beam(c.b,p(u,v,h),p(u,x,y),.135,.185,trim);
    c.detail(batch=>{
      for(let u=-.279;u<L+.38;u+=.353)beam(batch,p(u,v,h),p(u,x,y),.022,.018,paint('#255f44'));
    });
  }
  beam(c.b,p(-.436,D/2,top),p(L+.466,D/2,top),.196,.169,paint(ridge));
  for(const [end,col]of [[west,terracotta],[east,'#82a78c']]){
    const dy=v=>v<3.896?H+(breakH-H)*v/3.896:breakH+(top-breakH)*(v-3.896)/(D/2-3.896);
    const ink=paint(col);
    const mesh=end===west?c.brick:c.b;
    const pp=u=>end.point(u,dy(u<=D/2?u:D-u),.004);
    const uv=u=>[u/2.08,dy(u<=D/2?u:D-u)/1.92];
    mesh.quad(pp(0),pp(3.896),pp(D-3.896),pp(D),ink,[0,3.896,D-3.896,D].map(uv));
    mesh.face(pp(3.896),pp(D/2),pp(D-3.896),ink,[3.896,D/2,D-3.896].map(uv));
    if(end===east)c.detail(b=>{
      for(let y=H+.121;y<top-.06;y+=.173){
        const v=y<breakH?(y-H)*3.896/(breakH-H):3.896+(D/2-3.896)*(y-breakH)/(top-breakH);
        plane(b,end,v,D-v,y,y+.023,.021,paint('#61816a'));
      }
    });
  }
  const ch=15.273;
  beam(c.b,p(ch,D/2,top-.121),p(ch,D/2,top+.892),.047,.052,metal);
  beam(c.b,p(ch-.489,D/2,top+.603),p(ch+.384,D/2,top+.603),.037,.041,zinc);
  block(c.b,f,7.437,7.892,7.832,8.74,-6.775,-6.23,paint('#746d61'));
  block(c.b,f,7.314,8.015,8.741,8.846,-6.864,-6.139,metal);
}

function dormer(c,f,Y){
  const m=11.673,a=m-1.497,b=m+1.497;
  const r=plot(f,a,b,-2.132,.01);
  const [entryWall]=walls(c,r,Y,3.813,[terracotta,terracotta,null,terracotta],'brick','#817465',.383);
  c.collision.insert([r]);
  door(c,entryWall,1.51,'#75473a',1.143,false,false,.162);
  block(c.b,f,a-.018,b+.018,3.73,3.898,.026,2.235,paint('#7f6956'));
  railing(c,f,a+.021,b-.021,2.184,3.888,1.146,rail,.312);
  for(const u of [a+.026,b-.026])for(const y of [4.083,4.574,5.013])
    beam(c.b,f.point(u,y,.582),f.point(u,y,2.184),.051,.058,paint(rail));

  const p=(u,y,d)=>f.point(u,y,d);
  surface(c.brick,f,m-1.104,m+1.104,3.826,6.363,.578,terracotta);
  block(c.b,f,m-.466,m+.466,3.861,6.112,.526,.676,paint('#ebdeca'));
  plane(c.b,f,m-.412,m+.412,3.963,6.046,.698,paint('#d1cab6'));
  plane(c.b,f,m-.376,m+.376,5.222,5.932,.717,paint('#7c8887'));
  plane(c.b,f,m-.386,m+.386,4.762,4.834,.719,trim);
  for(const s of [-1,1]){
    const u=m+s*1.103,edge=m+s*1.441;
    c.b.quad(p(u,3.842,.575),p(u,6.298,.575),p(u,6.298,-3.991),p(u,3.842,-.066),paint(green));
    c.b.quad(p(m,7.113,.972),p(edge,6.281,.972),p(edge,6.281,-3.923),p(m,7.113,-4.72),paint(green));
    beam(c.b,p(m,7.113,.987),p(edge,6.281,.987),.129,.14,paint(ridge));
    beam(c.b,p(edge,6.281,.977),p(edge,6.281,-3.992),.117,.151,paint(ridge));
  }
  c.b.face(p(m-1.406,6.241,.665),p(m+1.406,6.241,.665),p(m,7.071,.665),paint('#467b57'));
  beam(c.b,p(m,7.112,1.008),p(m,7.112,-4.712),.158,.124,paint(ridge));
}

function balcony(c,f,Y){
  const platform=3.432,a=1.082,b=10.866,d=2.276;
  block(c.b,f,a,b,platform-.139,platform,-.012,d,paint('#777d71'));
  for(let i=0;i<5;i++){
    const u=a+.044+i*(b-a-.088)/4;
    beam(c.b,f.point(u,grade(c,f,u,d)-.217,d),f.point(u,platform,d),.102,.102,paint(rail));
    beam(c.b,f.point(u,platform-.16,.01),f.point(u,platform-.16,d),.103,.115,paint(rail));
    close(c,f,u-.071,u+.071,d-.075,d+.075);
  }
  railing(c,f,a,b,d,platform,1.184,rail,.343);
  for(const x of [a,b])for(const h of [.098,1.184])
    beam(c.b,f.point(x,platform+h),f.point(x,platform+h,d),.06,.055,paint(rail));
  // Side entrance has a raised stair down toward the water.
  entry(c,f,5.288,1.027,1.326,2.06,'#764f3f',.047,false,false);
  for(const u of [2.561,8.383])light(c,f,u,1.444,1.476,1.268,2,3,trim,.054,true);
  for(const u of [4.196,5.394,6.592,7.79])light(c,f,u,4.126,1.109,1.602,1,3,'#767567',.023,true);
  const shed=plot(f,.698,3.437,-3.431,-.892);
  const [doorWall]=walls(c,shed,Y,1.087,'#a7b99e','plaster','#5e6e5b',.235);
  c.collision.insert([shed]);
  felt(c,shed,Y,1.087,'#85837a');
  const low=grade(c,doorWall,1.354)+.091;
  block(c.b,doorWall,.942,1.766,low,1.019,.017,.096,paint('#ad8458'));
  apron(c,f,3.478,8.773,8.92,'#aaa18e',.077);
}

function frontFence(c,f){
  const x=(u)=>point(f,u,4.634-.0326*u);
  gardenFence(c,x(-15.912),x(10.697),1.665,'#407156',.226);
  c.detail(b=>{
    const gradeAt=u=>grade(c,f,u,4.634-.0326*u);
    const ink=paint('#478066');
    for(let j=0;j<64;j++){
      const l=-15.912+j*.411,r=l+.376;
      const left=gradeAt(l),right=gradeAt(r);
      const p=(u,y)=>f.point(u,left+(right-left)*(u-l)/(r-l)+y,4.634-.0326*u);
      for(let i=0;i<4;i++){
        const y=.171+.347*i;
        const segment=(a,t)=>b.quad(p(a,y),p(a+.018,y),p(t+.018,y+.347),p(t,y+.347),ink);
        segment(l,r);
        segment(r,l);
      }
    }
  });
  gardenFence(c,x(10.697),x(11.159),1.811,rail,.119);
  gardenFence(c,x(12.853),x(20.876),1.797,rail,.142);
  gardenFence(c,x(25.718),x(41.748),1.796,rail,.152);
  for(const u of [11.153,12.859,20.901,25.726]){
    const d=4.634-.0326*u,g=grade(c,f,u,d);
    block(c.b,f,u-.072,u+.072,g-.131,g+1.953,d-.073,d+.073,paint(rail));
  }
  const stone='#a79b85';
  // The walk and drive both connect to openings in the fence.
  apron(c,f,10.986,13.168,6.943,stone,.068,2.056);
  apron(c,f,18.103,29.175,6.548,'#a49681',.071,-17.217);
  apron(c,f,-9.439,-.03,6.456,'#aaa089',.086,-2.422);
  gravel(c,plot(f,-6.498,5.176,-7.809,-4.646),'#bbb19d',.093);
  car(c,...point(f,.113,6.118),245,0);
  apron(c,f,-.328,18.323,1.092,'#ac9d89',.063);
}

export function river(c,r){
  const f=frames(r,0)[0],Y=grade(c,f,f.length*.497);
  const main=plot(f,0,f.length,0,D);
  const [front,west,back,east]=walls(c,main,Y,H,terracotta,'brick','#a08872',.862);
  for(const f of [front,back])block(c.b,f,-.039,f.length+.041,H-.146,H+.224,-.162,.175,paint('#a38670'));
  steepRoof(c,front,west,east);
  for(const [wall,w]of [[front,4.537],[east,D],[back,4.537]]){
    const a=wall===back?back.length-w:0;
    plane(c.b,wall,a,a+w,.85,H,.032,paint(side));
    c.detail(batch=>{
      for(let y=.924;y<H-.033;y+=.17)plane(batch,wall,a,a+w,y,y+.023,.044,paint('#968e83'));
    });
  }
  for(const u of [1.371,3.13])light(c,front,u,1.635,1.119,1.223,2,4,trim,.049,true);
  for(const u of [5.644,7.339,9.047,14.246,16.258])light(c,front,u,1.658,.848,1.453,1,0,'#dfd4bf',0,false);
  dormer(c,front,Y);
  gutters(c,front,[4.666,13.644,17.701],H);
  for(const u of [2.553,8.999])light(c,west,u,1.294,.848,1.453,1,1);
  for(const u of [4.173,7.28])light(c,west,u,4.45,.993,1.441,1,5,trim,.033);
  light(c,west,D*.5,6.937,.507,.495,1,0,trim,.014);
  balcony(c,east,Y);
  for(const u of [11.399,13.24,15.519,16.898])light(c,back,u,1.439,1.014,1.404,1,4,trim,.054);
  const wing=plot(f,8.049,18.086,11.865,16.983);
  const [,end,rear,sideWall]=walls(c,wing,Y,3.066,[null,'#c7b8a0','#c8b9a1','#bfad96'],'brick','#797465',.473);
  felt(c,wing,Y,3.078,'#969084','#9d988d');
  for(const u of [1.093,2.651,4.239])light(c,end,u,.886,1.143,1.289,2,3,trim,0,true);
  for(const u of [2.116,4.631,7.887])light(c,rear,u,.75,1.135,1.198,2,4);
  door(c,sideWall,1.664,'#735d4b',1.151,true,false,.194);
  apron(c,sideWall,-.182,sideWall.length+.064,3.443,'#a59980',.085);
  frontFence(c,front);
}
