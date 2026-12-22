import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,solid,levels,gable,light,entry,surface,drain,metal,zinc,trim,shadow} from './newtown_forms.js';
import {point,rect,ground,apron,door,ribs,ac,label,stair,guard,shutter,linen} from './city_kirshops_forms.js';

// Победы, 33А и смежный блок за ним. Разные уклоны, две крыши крестом.
// Между ними нет прохода и нет окон на соприкасающихся стенах.
const brick=paint('#b35a41'),tile=paint('#a0765f'),blue=paint('#3378b5'),siding=paint('#e1d9c9');
function plinth(c,f,l,r,bottom,top,d=.012){
  plane(c.b,f,l,r,bottom,top,d,tile);
  c.detail(n=>{
    const grout=paint('#bf9781');
    let row=0;
    for(let y=top;y>bottom;y-=.207){
      plane(n,f,l,r,y-.01,y,d+.012,grout);
      for(let x=l+.031*(row%2)+.187*(row%2);x<r-.02;x+=.397)
        plane(n,f,x,x+.012,Math.max(y-.206,bottom),y,d+.01,grout);
      row++;
    }
  });
}
function chimney(c,f,u,y,d,color){
  block(c.b,f,u-.311,u+.311,y-.318,y+1.278,d-.265,d+.316,paint(color));
  block(c.b,f,u-.354,u+.352,y+1.279,y+1.382,d-.294,d+.354,metal);
  block(c.b,f,u-.26,u+.26,y+1.381,y+1.493,d-.207,d+.232,blue);
}
function border(c,f,a,b,Y){
  const v=wallFrame(point(f,...a),point(f,...b),Y);
  const n=Math.ceil(v.length/2.206);
  for(let j=0;j<n;j++){
    const l=v.length*j/n,r=v.length*(j+1)/n-.039;
    const y=Math.max(ground(c,v,l),ground(c,v,r))+.341;
    block(c.b,v,l,r,y-.646,y,-.152,.152,paint(j%2?'#a39e91':'#b3ac9e'));
  }
}
function loadingGate(c,Y){
  const v=wallFrame([1062.1,1481],[1064.23,1474.08],Y),w=v.length;
  const y=u=>ground(c,v,u);
  const p=(x,h,d=0)=>v.point(x,y(x)+h,d);
  const timber=paint('#857566');
  for(const u of [0,w*.54,w])block(c.b,v,u-.079,u+.079,y(u)-.113,y(u)+1.893,-.074,.074,timber);
  for(const t of [.148,1.748])beam(c.b,p(0,t),p(w,t),.117,.119,timber);
  for(const s of [0,1])beam(c.b,p(0,.192+1.535*s,.052),p(w,1.724-1.535*s,.052),.088,.133,timber);
  c.collision.insert([rect(v,0,w,-.071,.071)]);
}
function porch(c,f,Y){
  const a=2.498,b=5.944,u=(a+b)*.5,depth=1.871,top=1.222;
  const r=rect(f,a,b,-.024,depth),walls=solid(c,r,Y,3.691,brick,'brick',top,tile);
  c.collision.insert([r]);
  const v=walls[0],m=v.length*.5;
  // В 2025 обе створки закрыты, на боковой стенке тамбура осталась
  // маленькая закладка вместо стекла. Козырёк длиннее самого тамбура.
  door(c,v,m,top,1.798,2.337,'#dedcd1',0,false,true,'#b7aa95');
  block(c.b,walls[1],.387,1.238,2.655,3.125,-.011,.048,trim);
  plane(c.b,walls[1],.443,1.18,2.694,3.09,.063,paint('#ad7f5b'));
  const canopy=rect(f,a-.243,b+.238,-.03,3.147);
  gable(c,canopy,Y,3.678,1.183,blue,linen,1,0,.184);
  block(c.b,f,a-.264,b+.261,3.609,3.68,-.029,3.207,trim);
  const run=1.619,tread=.343,end=run+tread*6,fall=.16;
  stair(c,v,.206,v.length-.206,top,run,tread,7,fall,'#996f5d','#b6907d');
  for(const x of [.105,v.length-.112]){
    block(c.b,v,x-.136,x+.136,-.786,top+.019,-.023,end+.048,tile);
    c.collision.insert([rect(v,x-.122,x+.122,0,end+.039)]);
    guard(c,v,x,.064,top+.017,run-.054,top+.017,'#706357',.817);
    const out=x<.5?-1:1;
    const side=wallFrame(point(v,x+out*.139,out>0?end:0),point(v,x+out*.139,out>0?0:end),Y);
    plinth(c,side,0,side.length,-.725,top+.009);
    c.detail(n=>{
      for(let i=1;i<7;i++){
        const y=top-fall*i,d=run+tread*(i-1);
        const l=x<.5?x+.137:x-.388;
        block(n,v,l,l+.248,y,y+.011,d,d+tread,paint('#c4af99'));
      }
    });
  }
  apron(c,f,[[2.311,5.34],[6.34,5.34],[11.769,6.16],[14.79,6.056],[15.892,10.58],
    [7.064,13.828],[-1.778,8.372],[-3.41,5.003],[-.939,5.243]],'#aca08c');
  for(const [p,q] of [
    [[-.919,4.858],[2.107,5.776]],[[-.509,.357],[-.869,4.733]],
    [[6.461,5.788],[14.881,5.885]],[[14.799,5.838],[14.769,.54]]
  ])border(c,f,p,q,Y);
}
function sidePorch(c,f){
  const u=7.469,sill=.934;
  door(c,f,u,sill,.998,2.062,'#8c9290');
  stair(c,f,u-.69,u+.69,sill,.836,.31,8,.163,'#888178','#b2a68e');
  guard(c,f,u-.634,.787,sill,2.979,sill-7*.163,'#8f8980');
  for(const x of [1.434,3.868,5.963]){
    if(x<2)light(c,f,x,1.725,.988,.446,2,1,linen,.019);
    else light(c,f,x,1.888,.961,1.269,1,4,linen,.019);
  }
  // Возвратная тара во дворе у ворот.
  c.detail(n=>{
    for(let j=0;j<4;j++){
      const x=9.8+.642*j,d=.74,y=ground(c,f,x,d);
      for(let k=0;k<(j%3)+1;k++){
        const low=y+.244*k,col=paint(['#486981','#63715a','#786348'][j%3]);
        block(n,f,x,x+.569,low,low+.233,d,d+.366,col);
        for(let i=0;i<4;i++)plane(n,f,x+i*.131+.042,x+i*.131+.131,low+.081,low+.179,d+.376,shadow);
      }
    }
  });
}
export function continent(c,r){
  const raw=wallFrame(r[1],r[3],0);
  const Y=ground(c,raw,4.221,5.568);
  const shape=[r[0],r[1],r[3],r[4]],sides=solid(c,shape,Y,4.529,brick,'brick',1.319,tile);
  const [yard,f,street]=sides,w=f.length;
  gable(c,shape,Y,4.519,2.735,blue,brick,0,0,.427);
  c.brick.face(f.point(0,4.515,.009),f.point(w,4.515,.009),f.point(w*.5,7.247,.009),brick,
    [[0,4.515/1.92],[w/2.08,4.515/1.92],[w/4.16,7.247/1.92]]);
  plinth(c,f,0,w,-1.287,1.328);
  for(const [i,x] of [1.784,7.909,10.283].entries()){
    light(c,f,x,2.38,1.499,1.033,2,i,linen);
    block(c.b,f,x-.894,x+.894,3.445,3.519,-.031,.064,tone(brick,.835));
  }
  light(c,f,w*.482,5.124,2.186,1.023,3,4,linen,.014);
  ac(c,f,4.338,5.781);
  label(c,f,9.707,3.987,.093,'КОНТИНЕНТ',3.159,.528,'#668899','#f1dfae');
  label(c,f,11.868,3.801,.081,'ул. Победы  33А',.896,.237,'#ede4d9','#594d4a');
  for(const v of [street,yard]){
    const l=v===yard?8.119:0;
    plane(c.b,v,0,v.length,1.212,4.519,.014,siding);
    ribs(c,v,0,v.length,1.213,4.518,.027,siding,.145,true);
    plinth(c,v,0,v.length,-1.882,1.255,.038);
    if(v===yard)plinth(c,v,l,v.length,1.246,2.241,.045);
    block(c.b,v,0,.086,1.21,4.477,-.013,.076,linen);
    block(c.b,v,-.295,v.length+.315,4.403,4.523,.313,.513,trim);
  }
  for(const x of [2.166,5.342,8.684])light(c,street,x,3.453,1.571,.411,2,3,trim,.029);
  chimney(c,yard,6.658,5.762,-3.438,'#934c3a');
  porch(c,f,Y);
  sidePorch(c,yard);
  loadingGate(c,Y);
}
function brickWing(c,f,Y){
  const wing=rect(f,.093,9.544,-.092,2.468);
  const walls=solid(c,wing,Y,2.849,'#a8563d','brick',-.176,'#847969');
  c.collision.insert([wing]);
  const v=walls[0];
  for(const x of [4.68,8.118])light(c,v,x,1.881,x>7?.836:1.413,.489,2,2,trim);
  shutter(c,walls[3],1.135,-.284,1.871,2.36,.068,'#b1b3ad');
  const p=(u,d)=>f.point(u,3.235-.134*d,d);
  const roof=paint('#6e6057');
  c.b.quad(p(-.087,.031),p(9.762,.031),p(9.762,2.747),p(-.087,2.747),roof);
  for(const x of [.093,9.544])
    c.b.face(f.point(x,2.832,.02),p(x,.02),p(x,2.472),brick);
  beam(c.b,p(-.087,2.746),p(9.762,2.746),.095,.112,roof);
  c.detail(n=>{
    for(let x=.126;x<9.63;x+=.61)beam(n,p(x,.056),p(x,2.744),.046,.059,metal);
  });
}
function concreteFence(c,f,Y){
  // Бетонные секции с кирпичными столбами идут вдоль обочины Победы.
  const side=(a,b)=>{
    const v=wallFrame(point(f,...a),point(f,...b),Y),n=Math.max(1,Math.round(v.length/3.674));
    for(let j=0;j<n;j++){
      const x=v.length*j/n,t=v.length*(j+1)/n;
      const y=Math.max(ground(c,v,x),ground(c,v,t));
      block(c.b,v,x,t,y-.639,y+1.954,-.079,.079,paint(j===n-1?'#85827a':'#9f9b8f'));
      block(c.b,v,x-.145,x+.145,y-.648,y+2.074,-.141,.141,paint('#a75740'));
      surface(c.brick,v,x-.14,x+.14,y-.581,y+2.076,.15,'#ad6047');
      block(c.b,v,x-.178,x+.178,y+2.062,y+2.132,-.178,.178,paint('#6c6259'));
    }
    c.collision.insert([rect(v,0,v.length,-.099,.099)]);
  };
  side([-14.466,.063],[-13.827,3.467]);
  side([-13.827,3.467],[11.722,3.521]);
  side([11.722,3.521],[11.6,-.428]);
}
function receiving(c,v){
  const u=3.328,sill=ground(c,v,u,1.154)+.146;
  shutter(c,v,u,sill,2.917,2.453,.112,'#a5aaa8');
  stair(c,v,u-1.51,u+1.511,sill,.814,.296,1,.16);
  const p=(x,d)=>v.point(x,sill+2.931-.274*d,d);
  const a=u-1.728,b=u+1.724;
  c.b.quad(p(a,.011),p(a,1.266),p(b,1.266),p(b,.011),paint('#36776b'));
  beam(c.b,p(a,1.262),p(b,1.262),.104,.087,trim);
  c.detail(n=>{
    for(const x of [a+.156,b-.156])beam(n,v.point(x,sill+2.341,.028),p(x,1.161),.054,.05,metal);
  });
  block(c.b,v,6.149,9.987,-.782,2.319,-.022,.04,paint('#b6997e'));
  light(c,v,8.149,1.048,1.377,.744,2,1,linen,.042);
  apron(c,v,[[1.838,-.084],[8.583,-.013],[9.635,4.316],[1.492,5.107]],'#9c9588');
}
export function backWing(c,r){
  const Y=levels(c.at,r).hi;
  const walls=solid(c,r,Y,6.887,'#99988d','plaster',.437,'#928c7c'),[street,north,yard]=walls;
  gable(c,r,Y,6.886,2.071,blue,'#938f83',1,0,.335);
  for(const v of [street,north,yard]){
    surface(c.brick,v,0,v.length,.249,6.878,.012,'#99988e',3.664,5.61);
    for(const y of [3.341,6.585])surface(c.brick,v,0,v.length,y,y+.167,.037,'#ac6350');
    if(v!==north){
      const w=v.length;
      c.brick.face(v.point(0,6.879,.014),v.point(w,6.879,.014),v.point(w*.5,8.946,.014),paint('#99988e'),
        [[0,6.879/5.61],[w/3.664,6.879/5.61],[w/7.328,8.946/5.61]]);
      shutter(c,v,v.length*.5,7.121,.453,.866,.079,'#4b4741');
    }
  }
  for(const [v,coords] of [[yard,[[2.925,1.438],[8.329,1.365]]],[street,[[2.481,1.554],[6.037,1.572],[9.039,.455]]],
    [north,[[3.747,1.324],[9.657,1.324]]]]){
    for(const [x,w] of coords){
      light(c,v,x,4.317,w,1.33,w<.7?1:2,4,trim,.026);
      block(c.b,v,x-w*.5-.127,x+w*.5+.127,5.703,5.804,-.047,.099,paint('#654f44'));
    }
    drain(c,v,.135,-.416,6.941,trim);
  }
  for(const u of [3.699,8.154])light(c,north,u,1.143,1.46,.715,2,2,trim,.017);
  brickWing(c,street,Y);
  concreteFence(c,street,Y);
  receiving(c,yard);
  chimney(c,north,8.417,7.819,-6.288,'#275899');
  // Наклонная спутниковая тарелка над односкатной пристройкой.
  const center=street.point(4.843,3.818,.497);
  const p=t=>street.point(4.843+.316*Math.cos(t),3.818+.344*Math.sin(t),.621-.138*Math.sin(t));
  for(let i=0;i<14;i++)c.b.face(center,p(i*Math.PI/7),p((i+1)*Math.PI/7),paint('#cad0ce'));
  beam(c.b,street.point(4.78,3.294,.081),center,.055,.053,metal);
  beam(c.b,center,street.point(4.796,3.745,.966),.03,.033,zinc);
}

