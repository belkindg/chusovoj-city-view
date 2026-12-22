// Советская у железной дороги, тупик Глинки и двойной гараж
// на Бессемеровской. У каждого въезда свой уровень и своё покрытие.
import {plane,block,renderSign} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {paint,tone,trim,metal,zinc,solid,light,entry} from './newtown_forms.js';
import {Y,segment,rect,land,stop,lane,slope,gable,lean,boards,corrugated,vent,fence,box,white,dark,silver} from './city_pairs_forms.js';

const cobalt=paint('#396ab4'),ink=paint('#315183'),burgundy=paint('#903e42'),wood=paint('#835332');
export function soviet(c,r,f){
  // Виден с путепровода. Ярко-синяя кровля и меньший скат обращены
  // к западу, красный гараж на другом конце квартала отсюда не виден.
  const w=f.length;
  const [rear,right,front,west]=solid(c,r,Y(f),3.349,'#954239','plaster',.527,'#857164');
  gable(c,f,11.623,3.351,2.497,cobalt,ink,'#30517d',.393,.26);
  for(const v of [rear,right,front,west])boards(c,v,.532,3.35,'#93423b',.024,.147);
  for(const v of [right,rear]){
    for(const x of [1.774,4.837])light(c,v,x,1.174,1.193,1.44,2,2,trim,.026,true);
  }
  for(const x of [1.289,4.372])light(c,west,x,1.122,1.195,1.591,2,1,trim,.026,true);
  for(const x of [1.825,5.443])light(c,f,x,1.189,1.236,1.437,2,2,white,.029,true);
  light(c,f,w/2,3.845,.776,.979,1,2,white,.032);
  for(const u of [.075,w-.075])block(c.b,f,u-.077,u+.077,.47,3.343,-.134,.121,white);
  const bay=rect(f,w-.05,w+2.376,-11.357,-6.036);
  const faces=solid(c,bay,Y(f),2.426,'#984937','plaster',.526,'#7d6d61');
  c.collision.insert([bay]);
  lean(c,faces[0],5.324,2.426,-.72,cobalt,burgundy,ink,.247);
  boards(c,faces[1],.521,2.418,'#924438');
  entry(c,faces[0],1.126,.221,1.113,1.913,'#78413b',.026,false);
  light(c,faces[1],2.289,.971,2.328,1.19,4,6,white,.022,true);
  vent(c,f,4.921,-8.942,4.646,6.222,'#5a5553',.106);
  const v=segment(f,[-3.467,9.887],[14.233,8.388]);
  fence(c,v,0,10.994,1.478,'#867667','picket');
  fence(c,v,12.302,v.length,1.473,'#807263','picket');
  const wicket=segment(v,[12.302,0],[12.448,-1.246]);
  fence(c,wicket,0,wicket.length,1.396,'#816954','pale');
  box(c,v,10.719,land(c,v,10.719)+.92,ink);
  lane(c,f,[[7.645,10.976],[7.461,7.464],[7.872,2.472],[7.856,-6.045],[9.169,-6.066],[9.313,1.576],[8.806,8.611],[8.798,10.85]]);
}
function address13(c,f){
  const x=4.356,y=4.038,d=.128;
  const p=(a,b,q=d)=>f.point(x+a,y+b,q);
  block(c.b,f,x-.596,x+.569,y-.162,y+.162,.069,d-.016,trim);
  c.b.face(p(.556,-.162),p(.828,0),p(.556,.162),trim);
  c.b.face(p(.534,-.142,d+.006),p(.785,0,d+.006),p(.534,.142,d+.006),ink);
  plane(c.b,f,x-.575,x+.557,y-.144,y+.144,d,ink);
  if(typeof document!=='undefined'){
    renderSign(c.signs,f,x+.135,y+.091,d+.013,'улица',.336,.093,'#315183','#f4f0e3','street');
    renderSign(c.signs,f,x+.142,y-.047,d+.013,'Глинки',.777,.189,'#315183','#f4f0e3','street');
    renderSign(c.signs,f,x-.424,y,d+.013,'13',.263,.264,'#315183','#f4f0e3','street');
  }
  plane(c.b,f,x-.279,x-.257,y-.144,y+.144,d+.022,trim);
}
function lattice(c,f){
  const v=segment(f,[7.188,.104],[9.625,6.144]),length=v.length;
  const h=(t,a)=>v.point(t,land(c,v,t)+a);
  const col=paint('#377482');
  for(const y of [.155,.959])beam(c.b,h(0,y),h(length,y),.043,.048,col);
  for(const x of [0,1.497,3.152,4.821,length])beam(c.b,h(x,-.123),h(x,1.03),.053,.056,col);
  c.detail(n=>{
    for(let t=-.8;t<length;t+=.151){
      const x=Math.max(t,0),z=Math.min(t+.8,length);
      for(const [y,d] of [[.154,1],[.954,-1]])
        beam(n,h(x,y+d*(x-t)),h(z,y+d*(z-t)),.022,.022,col);
    }
  });
  stop(c,v,0,length,-.061,.07);
  const lo=land(c,v,1.533,.539),walnut=paint('#73543c');
  for(const x of [.789,1.936]){
    block(c.b,v,x-.057,x+.057,lo-.283,lo+.362,.224,.554,metal);
    block(c.b,v,x-.028,x+.028,lo+.308,lo+.759,.19,.27,metal);
  }
  for(const d of [.241,.4])block(c.b,v,.677,2.072,lo+.354,lo+.394,d,d+.143,walnut);
  for(const y of [.46,.631])block(c.b,v,.695,2.074,lo+y,lo+y+.121,.231,.286,walnut);
  const q=land(c,f,6.796,.621);
  block(c.b,f,6.458,7.12,q-.144,q+.431,.143,.779,walnut);
  plane(c.b,f,6.467,7.126,q+.111,q+.137,.79,dark);
  c.b.quad(f.point(6.515,q+.434,.198),f.point(7.066,q+.434,.198),
    f.point(7.066,q+.434,.729),f.point(6.515,q+.434,.729),dark);
  stop(c,v,.117,2.028,0,.55);
}
export function glinka(c,r,f){
  // Синяя стрелка ведёт к дому 13. Она закреплена именно на гараже.
  const base=3.927,w=f.length;
  const sides=solid(c,r,Y(f),base,burgundy,'plaster',.179,'#70584a');
  lean(c,f,7.628,base,-1.54,'#666861',burgundy,wood,.214);
  for(const v of sides)corrugated(c,v,0,v.length,.171,base,burgundy,.022,.152);
  const a=1.561,b=5.478,y=3.733;
  block(c.b,f,a-.113,b+.105,-.116,y+.068,.028,.094,wood);
  corrugated(c,f,a,b,.047,y,'#b3babe',.112,.083);
  plane(c.b,f,(a+b)/2-.019,(a+b)/2+.018,.035,y,.151,tone(silver,.684));
  for(const x of [a+.061,b-.049]){
    for(const t of [.637,2.796,3.453])block(c.b,f,x-.037,x+.037,t,t+.154,.142,.201,metal);
  }
  for(const x of [.023,w-.018])block(c.b,f,x-.057,x+.057,-.114,base,.021,.123,wood);
  block(c.b,f,2.775,3.715,3.835,4.474,.048,.087,paint('#797f90'));
  block(c.b,f,.081,7.189,3.754,3.838,.041,.166,wood);
  const p=(x,d,y=0)=>f.point(x,base+1.54*(1-x/w)+y,d);
  for(const d of [.18,-7.565])beam(c.b,p(-.221,d,-.102),p(w+.177,d,-.102),.14,.169,wood);
  c.detail(n=>{
    for(let x=.109;x<w;x+=.45){
      const t=base+1.54*(1-x/w);
      beam(n,p(x,-.457,-.055),p(x,.317,-.055),.119,.109,wood);
      if(t>base+.051)plane(n,f,x-.018,x+.011,base,t-.029,.042,tone(burgundy,.646));
    }
    block(n,f,5.242,5.435,3.898,4.062,.092,.179,zinc);
    plane(n,f,5.268,5.401,3.92,4.031,.184,white);
    const q=(u,h,offset=0)=>f.point(u,h,.116+(1.519-h)*.423+offset);
    n.quad(q(.159,-.049),q(1.43,-.049),q(1.43,1.519),q(.159,1.519),paint('#968f8a'));
    beam(n,q(.267,1.412,.016),q(.767,.758,.016),.017,.021,metal);
    beam(n,q(.767,.758,.016),q(1.389,.682,.016),.017,.021,metal);
  });
  // Предупреждающая табличка и почтовый ящик на левом простенке.
  address13(c,f);
  box(c,f,6.241,1.219,'#415a77',.241);
  block(c.b,f,6.786,7.156,1.184,1.447,.057,.109,trim);
  plane(c.b,f,6.797,7.142,1.192,1.434,.119,paint('#92463a'));
  plane(c.b,f,7.047,7.143,1.201,1.354,.128,metal);
  if(typeof document!=='undefined')renderSign(c.signs,f,6.967,1.399,.132,'ВНИМАНИЕ',.345,.069,'#92463a','#f3f0d9','street');
  for(const t of [1.231,1.268,1.309])plane(c.b,f,6.833,7.004,t,t+.014,.139,trim);
  lattice(c,f);
  const u=.543,d=1.154,[X,A,Z]=f.point(u,land(c,f,u,d),d);
  stop(c,f,.135,1.402,0,1.467);
  shell(c.b,X,Z,A-.04,A+.23,.378,.397,dark,16);
  disc(c.b,X,Z,A+.234,.39,metal,16);
  disc(c.b,X,Z,A+.236,.223,paint('#363736'),16);
  lane(c,f,[[1.362,.026],[5.702,.013],[5.773,2.672],[4.71,4.881],[3.689,6.252],[.224,4.595],[.368,3.074]],'#817c73');
}
const rust=paint('#804735');
function garageRoof(c,f){
  const w=f.length,m=1.788,h=2.489,rise=.921,D=9.681;
  const y=x=>h+rise*(x<m?x/m:(w-x)/(w-m));
  const p=(x,d,t=0)=>f.point(x,y(x)+t,d);
  for(const d of [0,-D]){
    c.b.face(p(0,d),p(w,d),p(m,d),paint('#675444'));
    c.b.face(p(0,d+.033),f.point(2*m,h,d+.033),p(m,d+.033),silver);
  }
  beam(c.b,f.point(2*m,h,.051),p(m,.051),.062,.064,dark);
  block(c.b,f,m-.027,m+.027,h,h+rise-.028,.03,.067,silver);
  c.detail(n=>{
    for(let j=1;j<=10;j++){
      const a=j*.153+.042;
      plane(n,f,a,2*m-a,h+j*.079,h+j*.079+.021,.044,zinc);
    }
    for(let x=m+.039;x<w-.081;x+=.125){
      const top=y(x)-.025,lo=h+Math.max(0,rise*(2*m-x)/m);
      if(top>lo)plane(n,f,x-.019,x,lo,top,.026,paint('#43362d'));
    }
  });
  for(const [x,q] of [[-.263,m],[w+.336,m]]){
    const a=p(x,.375),b=p(x,-D-.277),u=p(q,.375),v=p(q,-D-.277);
    slope(c,a,b,u,v,rust,.139,dark);
    for(const d of [.375,-D-.277])beam(c.b,p(x,d),p(q,d),.108,.113,dark);
  }
  // Листы на правом скате заменялись по частям. Три задних почти белые.
  const front=.357,tail=-D-.258;
  for(let j=0;j<11;j++){
    const a=front+(tail-front)*j/11,b=front+(tail-front)*(j+1)/11;
    const color=['#804635','#754538','#9a7868','#743e31','#a49384','#7e4d40','#7b4a38','#8c6355','#c0c2bc','#c1c4bc','#cbcdc6'][j];
    slope(c,p(-.262,a,.037),p(-.262,b,.037),p(m,a,.037),p(m,b,.037),color,.134);
  }
  beam(c.b,p(m,.458,.037),p(m,-D-.338,.037),.173,.103,metal);
  vent(c,f,4.754,-7.713,2.687,4.235,'#473f36',.089);
}
function woodpile(c,f){
  const a=-8.239,b=-3.034,h=1.671;
  stop(c,f,-1.66,-.046,a,b);
  block(c.b,f,-1.666,-.018,-.531,h,a,b,paint('#846551'));
  const end=segment(f,[-1.676,a],[-1.676,b]);
  c.detail(n=>{
    const chips=['#a88a65','#a27e5d','#836246','#86674e','#967359'].map(paint);
    const t=(u,y)=>end.point(u,y,.018);
    for(let i=0;i<19;i++){
      const y=-.38+i*.103;
      for(let j=0,x=0;x<end.length-.025;j++){
        const phase=i*3.603+j*7.157;
        const split=x+.238+.091*Math.cos(phase),r=split>end.length-.05?end.length:split;
        const s=.013*Math.sin(phase*2.67);
        const color=chips[Math.floor(2.5+2.49*Math.sin(phase*2.19))];
        n.quad(t(x+.006,y),t(r-.006,y+.003),t(r-.019,y+.094-s),t(x+.025,y+.089+s),color);
        x=r;
      }
    }
    for(let i=0;i<17;i++){
      const y=-.137+i*.103,s=.012*Math.sin(i*2.839);
      plane(n,f,-1.653+s,-.044,y,y+.084+s,b+.013,chips[(i*7)%5]);
    }
  });
  for(const d of [a+.058,(a+b)*.5,b-.067])block(c.b,f,-1.786,-1.694,-.633,h+.144,d-.056,d+.054,dark);
  const p=(x,d)=>f.point(x,h+.481+.202*x,d);
  for(let j=0;j<4;j++){
    const q=a-.204+(b-a+.407)*j/4,t=q+(b-a+.407)/4;
    slope(c,p(-1.98,q),p(-1.98,t),p(.048,q),p(.048,t),j===0||j===2?'#9c9b92':'#754536',.127,dark);
  }
}
export function bessemer(c,r,f){
  const [rear,right,front,left]=solid(c,r,Y(f),2.493,'#a5a397','plaster',.136,'#797263');
  garageRoof(c,f);
  const w=f.length;
  corrugated(c,f,.066,3.511,.057,2.324,silver,.078,.096);
  block(c.b,f,3.607,w-.11,.019,2.31,.013,.092,paint('#a1a5a1'));
  for(const x of [.046,1.779,3.543,3.633,5.731,w-.092]){
    block(c.b,f,x-.021,x+.025,.039,2.345,.058,.122,metal);
    if(x!==5.731&&x!==1.779)for(const y of [.401,1.893])
      block(c.b,f,x-.056,x+.061,y,y+.128,.123,.149,dark);
  }
  for(const x of [1.78,5.725]){
    block(c.b,f,x-.104,x+.127,.845,.926,.101,.178,metal);
    block(c.b,f,x-.053,x+.052,.767,.889,.176,.224,zinc);
  }
  for(const u of [1.36,2.73,4.101,5.487,6.858,8.225])
    block(c.b,left,u-.018,u+.024,-.343,2.491,-.021,.029,zinc);
  const b=land(c,left,7.812,.207)+.09;
  entry(c,left,7.81,b,.928,2.02,'#80442e',.027,false);
  light(c,left,6.192,b+1.031,.512,.563,1,0,'#386f5c',.074);
  boards(c,right,.126,2.481,'#99988c',.019,.154);
  woodpile(c,f);
  const line=segment(f,[-6.034,.939],[12.517,.619]);
  fence(c,line,0,5.955,1.294,'#817767','picket');
  fence(c,line,14.124,15.197,1.255,'#897c68');
  fence(c,line,16.444,line.length,1.306,'#857966','picket');
  box(c,line,16.726,land(c,line,16.726)+1.055,white,.191);
  const pass=segment(line,[16.434,0],[16.762,-1.124]);
  fence(c,pass,0,pass.length,1.258,'#796856');
  lane(c,f,[[.044,.018],[8.02,.017],[8.316,3.185],[-.184,3.326]],'#9f9783');
  lane(c,f,[[9.101,3.191],[10.339,3.083],[10.317,-8.545],[8.828,-8.525],[8.756,-6.947],[9.057,-6.609]],'#968a71');
}
