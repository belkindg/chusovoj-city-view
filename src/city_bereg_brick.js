import {block,plane,wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint,tone,solid,levels,light,entry,drain,surface,glass,trim,shadow,zinc,metal} from './newtown_forms.js';
import {point,rect,along,segment,land,path,white,iron,post,number,awning,sheetRoof,hip,sheets,grille} from './city_bereg_forms.js';
import {brick110,enclosure19} from './city_bereg_fences.js';

const ochre=paint('#c07959'),claret=paint('#873736'),ruby=paint('#ad5048'),brickRoof=paint('#75443e');
const copper=paint('#774137'),lead=paint('#797873');
function arch(c,f,x,y,w,h,color,d=.036){
  const r=w*.5,left=x-r,right=x+r,sill=y+h-r,casing=paint(color);
  plane(c.b,f,left-.083,right+.083,y-.105,sill,d,tone(casing,.79));
  plane(c.b,f,left,right,y,sill,d+.022,casing);
  plane(c.b,f,left+.065,right-.065,y+.061,sill,d+.045,glass[0]);
  const p=(i,a,q)=>f.point(x+a*Math.cos(i*Math.PI/16),sill+a*Math.sin(i*Math.PI/16),q);
  for(let j=0;j<16;j++){
    c.b.face(f.point(x,sill,d+.044),p(j,r-.065,d+.044),p(j+1,r-.065,d+.044),glass[1]);
    c.b.quad(p(j,r-.065,d+.048),p(j+1,r-.065,d+.048),p(j+1,r,d+.049),p(j,r,d+.049),casing);
    c.b.quad(p(j,r+.014,d),p(j+1,r+.014,d),p(j+1,r+.129,d),p(j,r+.129,d),j%2?ruby:claret);
  }
  block(c.b,f,left,right,sill-.034,sill+.035,d+.041,d+.098,casing);
  plane(c.b,f,x-.031,x+.031,y,sill,d+.062,casing);
  c.detail(n=>{
    for(const i of [4,8,12])beam(n,f.point(x,sill,d+.071),p(i,r-.042,d+.071),.031,.036,casing);
  });
}
function teeth(c,f,y,color,pitch=.252,depth=.082){
  const a=.125,b=f.length-.125,col=paint(color);
  block(c.b,f,a,b,y-.097,y+.127,-.022,depth,tone(col,.826));
  for(const t of [y-.136,y+.082])block(c.b,f,0,f.length,t,t+.067,-.019,depth+.046,col);
  c.detail(n=>{
    const num=Math.floor((b-a)/pitch);
    for(let j=0;j<num;j++){
      const x=a+(j+.5)*(b-a)/num;
      block(n,f,x-.063,x+.063,y-.071,y+.077,depth-.009,depth+.043,tone(col,1.087));
    }
  });
}
function framed(c,f,x,y,w,h,panes,tint,d=.014){
  const a=x-w*.5,b=x+w*.5;
  light(c,f,x,y,w,h,panes,3,white,d);
  block(c.b,f,a-.153,b+.15,y+h+.084,y+h+.165,d-.023,d+.092,paint(tint));
  c.detail(n=>{
    for(const p of [a-.117,b+.12]){
      for(let j=0;j<6;j++){
        const lo=y+j*h/6;
        block(n,f,p-.053,p+.053,lo,lo+h*.088,d-.016,d+.055,paint(tint));
      }
    }
    for(let j=0;j<8;j++){
      const u=x+(j-3.5)*w*.064;
      plane(n,f,u-.017,u+.024,y+h+.103,y+h+.158,d+.107,tone(tint,.44));
    }
  });
}
function louver(c,f,u,y){
  const brown=paint('#94593a');
  c.b.face(f.point(u-.582,y,.042),f.point(u+.582,y,.042),f.point(u,y+.462,.042),shadow);
  for(let j=0;j<4;j++){
    const w=.614-j*.156;
    block(c.b,f,u-w,u+w,y+.105*j,y+.105*j+.036,.038,.092,brown);
  }
}
function mansard(c,f){
  const w=f.length;
  const shape=[[0,4.358],[w*.26,7.982],[w*.5,8.955],[w*.74,7.982],[w,4.358]];
  for(const depth of [.007,-14.906]){
    const p=([u,y])=>f.point(u,y,depth),uv=([u,y])=>[u/2.08,y/1.92];
    for(let j=1;j<shape.length-1;j++){
      const pts=[shape[0],shape[j],shape[j+1]];
      c.brick.face(...pts.map(p),ochre,pts.map(uv));
    }
  }
  const roof=[[-.445,4.085],...shape.slice(1,-1),[w+.445,4.085]];
  for(let j=0;j<4;j++){
    const a=roof[j],b=roof[j+1];
    const p=(q,d)=>f.point(q[0],q[1]+.058,d);
    sheetRoof(c,p(a,.483),p(a,-15.329),p(b,.483),p(b,-15.329),brickRoof,'#543c36',.318);
    for(const d of [.483,-15.329])beam(c.b,p(a,d),p(b,d),.124,.145,copper);
  }
}
function bay110(c,f,Y){
  // Пять отдельных граней образуют эркер. Окна и ряд выступающих кирпичей
  // привязаны к местным осям каждой грани, центральная занята входом.
  const u=10.58;
  const pts=[[-2.504,-.118],[-2.27,1.376],[-1.288,2.478],[1.292,2.478],[2.27,1.376],[2.504,-.118]];
  const ring=pts.map(([x,t])=>point(f,x+u,t));
  const v=solid(c,ring,Y,6.843,ochre,'brick',.257,'#8e7162');
  c.collision.insert([ring]);
  const tip=f.point(u,8.517,-.117),end=([x,t])=>f.point(u+x*1.122,6.818,t*1.116);
  for(let j=0;j<5;j++){
    const s=v[j],x=s.length/2,w=j===2?1.803:.939;
    light(c,s,x,4.425,w,1.541,j===2?2:1,j+1,white);
    if(j!==2)light(c,s,x,.911,.916,1.64,1,2,white,0,true);
    else{
      plane(c.b,s,x-.022,x+w*.5,5.217,5.277,.098,white);
      block(c.b,s,x-.127,x+.123,6.206,6.314,.024,.132,paint('#d7ba8e'));
      entry(c,s,x,.278,1.406,2.188,'#603c37',.012,false);
      awning(c,s,x,2.588,2.276,.577,1.317,'#8a3940');
    }
    teeth(c,s,3.29,'#b66c4a');
    const A=end(pts[j]),B=end(pts[j+1]);
    c.b.face(A,B,tip,brickRoof);
    beam(c.b,A,B,.098,.104,iron);
    beam(c.b,A,tip,.073,.065,copper);
  }
  c.b.face(end(pts[5]),end(pts[0]),tip,brickRoof);
}
export function beregovaya110(c,r){
  const Y=levels(c.at,r).lo;
  const [f,left,rear,right]=solid(c,r,Y,4.369,ochre,'brick',.321,'#916958');
  mansard(c,f);
  for(const face of [f,right,left,rear])teeth(c,face,3.29,'#b66c4a');
  for(const x of [4.748,15.568]){
    framed(c,f,x,4.471,2.114,1.355,3,'#a9513d');
    plane(c.b,f,x-.385,x+.386,5.354,5.4,.12,white);
    louver(c,f,x,6.774);
  }
  light(c,f,4.275,1.122,2.302,1.422,3,2,white);
  plane(c.b,f,3.873,4.677,1.911,1.962,.121,white);
  number(c,f,1.703,3.784,.104,'Береговая 110');
  bay110(c,f,Y);
  const u=16.566;
  block(c.b,f,u-1.581,u+1.581,.019,2.473,-.038,.045,paint('#5e3e32'));
  plane(c.b,f,u-1.486,u+1.486,.053,2.362,.061,paint('#483936'));
  sheets(c,along(f,u-1.495,u+1.492),.088,2.358,'#483936',.071,.177,true);
  block(c.b,f,u-1.697,u+1.697,2.445,2.572,-.037,.129,copper);
  post(c,f,7.242,.182,3.182,8.864,.064,zinc);
  for(const y of [3.394,5.187,7.863])block(c.b,f,7.18,7.31,y,y+.068,-.032,.217,iron);
  // На фасаде вдоль проезда только отвод, шкаф и пояс кладки.
  block(c.b,right,11.724,12.417,.943,1.924,-.027,.116,trim);
  plane(c.b,right,11.916,12.132,1.611,1.796,.126,metal);
  block(c.b,right,8.27,8.395,.066,2.328,-.012,.155,zinc);
  beam(c.b,right.point(8.342,2.324,.137),right.point(8.34,2.324,.355),.139,.143,metal);
  for(const v of [right,left]){
    for(const x of [.232,v.length-.239])
      for(let y=.412;y<4.018;y+=.491)block(c.b,v,x-.217,x+.218,y,y+.246,-.045,.058,tone(ochre,.875));
  }
  // Фундаментные блоки на стороне соседнего деревянного дома видны в 2013.
  for(let j=0;j<3;j++)for(let t=0;t<7;t++){
    const x=.337+1.997*t+.243*(j%2),y=.45+.592*j;
    surface(c.stone,left,x,x+1.816,y,y+.568,.039,(t+j)%3?'#aaa092':'#8c857a');
  }
  for(const x of [3.963,8.52,15.327]){
    light(c,rear,x,1.86,1.553,1.31,2,5);
    light(c,rear,x,4.591,1.473,1.294,2,4);
  }
  path(c,f,[[8.641,2.107],[12.212,2.104],[12.342,.02],[18.843,.019],[18.786,9.631],[14.732,9.669],[14.42,6.979],[11.346,6.779],[11.139,9.725],[9.793,9.738]],'#8d8981');
  brick110(c,f);
}
function dormer(c,v,x){
  const low=7.791,top=9.563;
  const p=(a,h,d=.182)=>v.point(x+a,h,d);
  const face=[[-.847,low],[.847,low],[.542,top],[-.542,top]];
  c.b.quad(...face.map(a=>p(...a)),trim);
  c.b.quad(p(-.694,low+.116,.194),p(.694,low+.116,.194),p(.438,top-.129,.194),p(-.438,top-.129,.194),glass[0]);
  for(const sign of [-1,1]){
    c.b.quad(p(.842*sign,low),p(.541*sign,top),p(.541*sign,top,-2.723),p(.842*sign,low,-.219),lead);
    beam(c.b,p(.832*sign,low),p(.541*sign,top),.092,.101,white);
  }
  c.b.quad(p(-.579,top),p(.579,top),p(.579,top,-2.696),p(-.579,top,-2.696),lead);
  beam(c.b,p(-.482,9.013,.22),p(.482,9.013,.22),.074,.077,white);
}
function balcony(c,v,u){
  const w=3.336,y=4.421;
  block(c.b,v,u-w/2,u+w/2,y-.163,y,-.029,.931,trim);
  const p=(i,h)=>v.point(u-w/2+w*i/16,y+h,.811+.227*Math.sin(Math.PI*h));
  for(const h of [.079,.588,1.022])beam(c.b,p(0,h),p(16,h),.046,.052,white);
  for(let j=0;j<=16;j++){
    for(let k=0;k<5;k++)beam(c.b,p(j,k*.202),p(j,(k+1)*.202),.027,.031,white);
  }
  for(const x of [u-w*.5,u+w*.5]){
    for(const h of [.073,1.014])beam(c.b,v.point(x,y+h),v.point(x,y+h,.837),.05,.05,white);
    for(let k=1;k<6;k++)beam(c.b,v.point(x,y,.141*k),v.point(x,y+1.019,.141*k),.03,.029,white);
  }
  block(c.b,v,u+.336,u+1.357,y,y+2.116,-.026,.103,trim);
  plane(c.b,v,u+.412,u+1.297,y+.101,y+2.017,.118,glass[2]);
  grille(c,v,u+.813,y,1.012,2.066,.147,white);
  light(c,v,u-.611,y+.393,1.37,1.543,2,2,copper);
}
function sideTower(c,v,Y){
  const x=6.457;
  const ring=rect(v,x-1.872,x+1.869,-2.495,.356);
  const walls=solid(c,ring,Y,9.387,ruby,'brick',3.706,ruby,3.618);
  c.collision.insert([ring]);
  const s=walls[0];
  framed(c,s,s.length*.5,4.718,1.212,1.864,1,claret);
  arch(c,s,s.length*.5,7.637,.837,1.324,'#6c3834');
  for(const side of walls)teeth(c,side,9.064,claret,.198);
  hip(c,s,2.862,9.401,.655,1.617,.941,'#653a33','#693c34',.252);
}
function lodge(c,front,inner){
  const w=front.length;
  // Оба яруса лоджии утоплены внутрь контура, стена первого этажа
  // имеет три арочных проёма за тремя несущими столбами.
  const floor=.565,landing=2.933;
  surface(c.brick,inner,.012,w-.011,floor,7.803,.011,tone(ruby,.693));
  for(const y of [3.655,7.027])
    surface(c.brick,inner,.012,w-.011,y,y+.359,.02,tone(ruby,.547));
  for(let i=0;i<3;i++){
    const y=floor-.184*i,to=landing+i*.334;
    const start=i?landing+(i-1)*.334:0,a=i>0?4.666:.031,b=i>0?w-4.666:w-.012;
    block(c.b,inner,a,b,-.357,y,start,to,paint(i?'#a17a6c':'#987568'));
    block(c.b,inner,a,b,y-.029,y+.008,to-.047,to+.015,paint('#bc9b86'));
  }
  c.collision.flight(inner,.019,4.665,landing,.334,floor,.184,1);
  c.collision.flight(inner,4.665,w-4.661,landing,.334,floor,.184,3);
  c.collision.flight(inner,w-4.661,w-.016,landing,.334,floor,.184,1);
  for(const x of [3.196,w*.5,w-3.291]){
    const centre=x===w*.5;
    arch(c,inner,x,centre?floor:1.109,centre?1.715:1.664,centre?2.649:2.224,'#e6dcd2');
    if(centre){
      block(c.b,inner,x-.774,x+.774,floor,floor+1.821,.079,.136,paint('#533a34'));
      plane(c.b,inner,x-.433,x+.43,floor+.692,floor+1.718,.15,glass[0]);
    }else grille(c,inner,x,1.095,1.642,1.401,.139,iron);
    framed(c,inner,x,4.854,centre?.893:1.694,1.824,centre?1:2,claret);
  }
  for(const x of [.447,w*.5,w-.447]){
    block(c.b,front,x-.356,x+.356,floor,4.191,-.683,.029,ruby);
    surface(c.brick,front,x-.351,x+.351,floor,4.19,.042,ruby);
    block(c.b,front,x-.428,x+.428,3.847,4.075,-.716,.105,claret);
    c.collision.insert([rect(front,x-.357,x+.357,-.683,.034)]);
  }
  block(c.b,front,0,w,4.012,4.227,-2.628,.034,claret);
  block(c.b,front,0,w,4.215,5.498,-.202,.051,ruby);
  surface(c.brick,front,0,w,4.139,5.499,.065,ruby);
  block(c.b,front,-.032,w+.037,5.477,5.54,-.219,.092,tone(ruby,1.032));
  for(const x of [.442,w*.343,w*.657,w-.442]){
    block(c.b,front,x-.332,x+.332,4.026,7.586,-.591,.123,ruby);
    plane(c.b,front,x-.112,x+.112,4.383,7.344,.134,claret);
    for(const u of [x-.265,x+.265])block(c.b,front,u-.083,u+.083,4.264,7.493,.083,.207,tone(ruby,1.136));
    for(let j=0;j<3;j++){
      const width=.373+j*.043;
      block(c.b,front,x-width,x+width,7.325+.079*j,7.408+.079*j,-.652,.245,claret);
    }
  }
  block(c.b,front,-.012,w+.012,7.416,7.802,-2.645,.104,ruby);
  teeth(c,front,7.575,claret,.212,.176);
}
export function metrostroevskaya19(c,r){
  const Y=c.at(...r[3]),front=wallFrame(r[3],r[0],Y),w=front.length;
  const ring=[point(front,0,-2.638),point(front,w,-2.638),r[1],r[2]];
  const [inner,east,back,west]=solid(c,ring,Y,7.804,ruby,'brick',.397,'#75473d');
  c.collision.insert([ring]);
  lodge(c,front,inner);
  hip(c,front,19.789,7.854,2.852,3.183,3.974,'#96989a','#4d4542',.551);
  const right=segment(front,[0,-19.773],[0,0]),left=segment(front,[w,0],[w,-19.773]);
  for(const x of [4.123,10.929])dormer(c,front,x);
  for(const x of [5.626,13.793])dormer(c,left,x);
  dormer(c,right,14.469);
  for(const side of [west,east,back]){
    teeth(c,side,4.061,claret);
    teeth(c,side,7.273,claret,.207);
    drain(c,side,.221,.397,7.86,zinc,.182);
  }
  for(const x of [2.143,6.114,10.288,14.514]){
    framed(c,east,x,4.938,1.301,1.69,1,claret);
    arch(c,east,x,1.193,1.329,1.957,'#7f413a');
  }
  for(const x of [2.21,6.474,10.195,14.019]){
    arch(c,west,x,1.047,1.478,2.177,'#874336');
    if(x<3||x===10.195)framed(c,west,x,4.926,1.324,1.563,1,claret);
  }
  balcony(c,west,14.17);
  sideTower(c,west,Y);
  for(const x of [2.957,7.425,12.152]){
    framed(c,back,x,1.164,1.339,1.88,2,claret);
    framed(c,back,x,4.962,1.436,1.64,2,claret);
  }
  for(const x of [.157,w-.146])drain(c,front,x,.256,7.883,zinc,.221);
  for(const [u,d] of [[2.606,-10.312],[4.87,-13.367]]){
    block(c.b,front,u-.278,u+.278,9.213,11.535,d-.281,d+.281,ruby);
    block(c.b,front,u-.351,u+.351,11.533,11.673,d-.364,d+.364,claret);
  }
  path(c,front,[[4.739,.224],[10.247,.271],[13.513,2.459],[23.614,2.318],[23.602,6.452],[9.361,6.468],[4.758,3.457]],'#a99384');
  path(c,front,[[23.421,5.788],[23.435,-4.264],[27.106,-5.639],[28.738,8.741],[23.575,9.221]],'#988979');
  enclosure19(c,front);
  for(const x of [1.967,13.824]){
    const y=land(c,front,x,6.216);
    post(c,front,x,6.216,y-.069,y+3.049,.062,iron);
    const [u,v,d]=front.point(x,y+3.044,6.216);
    for(let j=-4;j<4;j++){
      const r=i=>.213*Math.sqrt(1-(i/4)**2);
      const lo=v+.213*j/4;
      shell(c.b,u,d,lo,lo+.213/4,r(j),r(j+1),white,10);
    }
  }
}

