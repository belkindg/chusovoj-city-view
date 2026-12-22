import {block,plane,renderSign,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,trim,metal,frames,mix,light,entry,gable,levels,solid,surface,drain} from './newtown_forms.js';
import {doors,floorAt,lean} from './old_rail_forms.js';
import {point,rectangle,apron,line} from './fox_base_forms.js';
import {aged,spruce,iron,chalk,concrete,front,grade,footprint,masonry,boards,casing,dish,sheet,pales,weeds,heap} from './city_rebuild_forms.js';

// Both upper thresholds open on timber landings, not on the ground.
function landingDoor(c,f,u,w,y,h,col){
  const l=u-w/2,r=u+w/2;
  block(c.b,f,l-.091,r+.091,y-.086,y+h+.079,-.076,.074,iron);
  plane(c.b,f,l,r,y,y+h,.086,paint(col));
  block(c.b,f,l+.104,l+.236,y+.97,y+1.015,.084,.166,trim);
  c.detail(b=>{
    for(let x=l+.17;x<r;x+=.17)plane(b,f,x,x+.013,y+.018,y+h,.095,tone(col,.73));
  });
}

// Пушкина, 15. The timber gable seen in July 2013 has been replaced
// by two unequal foundation bays. The inside is open to the grass.
export function pushkin(c,r){
  const f=front(r,4,levels(c.at,r).mean),p=f.point;
  const strip=(l,a,b,d,h=.438)=>{
    block(c.stone,f,l,a,-.43,h,b,d,paint('#d4d0c1'));
    block(c.b,f,l-.009,a+.009,h-.045,h+.005,b-.009,d+.009,paint('#d5d4c8'));
    footprint(c,f,l,a,b,d);
  };
  strip(3.42,13.12,-15.98,-15.61);
  strip(3.42,3.78,-15.61,-6.94);
  strip(3.42,6.75,-6.94,-6.56);
  strip(6.75,7.1,-15.61,-5.03);
  strip(12.74,13.12,-15.61,-5.03);
  strip(6.75,13.12,-5.03,-4.64);
  strip(8.81,9.09,-15.61,-8.05,.392);
  c.detail(b=>{
    for(const x of [3.63,6.94,12.91])for(let z=-15;z<-7;z+=2.11)
      beam(b,p(x,.427,z),p(x,.55,z),.029,.032,iron);
  });
  const a=[-4566,1091.9],z=[-4583.24,1080.704];
  const first=mix(a,z,.295),last=mix(a,z,.523),wicket=mix(a,z,.794);
  sheet(c,a,first,1.69,'#943f2d');
  const gate=sheet(c,first,last,1.76,'#cfbda0',2.39);
  sheet(c,last,wicket,1.69,'#873b2b');
  sheet(c,wicket,z,1.73,'#7e372a');
  const g=grade(c,gate);
  for(const x of [0,gate.length])beam(c.b,g(x,-.13,.067),g(x,1.91,.067),.156,.166,iron);
  c.detail(b=>{
    for(let x=0;x<gate.length;x+=gate.length/2)beam(b,g(x,.181,-.072),g(x+gate.length/2,1.61,-.072),.055,.059,metal);
  });
  apron(c,rectangle(gate,.11,gate.length-.1,-1.25,2.15),'#b1a08a',.047);
  heap(c,f,2.21,-1.86,1.88,1.49,.78,'#d3c7ae');
  weeds(c,f,-5.82,13.7,2.37,1.33,.79,55);
  weeds(c,f,3.1,12.7,-4,1.1,.47,48);
  weeds(c,f,4.23,12.27,-10.22,8,.38,54);
}

// Заозёрная, 3. The large later slab is east of the previous log house.
// Its shallow side return and four high strips are visible from above.
export function zaozernaya(c){
  const corner=[216.89,944.41],east=[237.88,935.52],depth=19.31;
  const top=wallFrame(corner,east,0),w=top.length;
  const base=rectangle(top,0,w,-depth,0);
  const Y=levels(c.at,base).hi+.307,f=wallFrame(corner,east,Y);
  apron(c,[[199.02,938.94],[205.7,935.21],[225.64,934.38],[241.73,934.29],[247.38,947.45],
    [248.27,954.2],[237.51,958.99],[227.25,964.55],[215.55,972.1],[208.61,962.65],[202.49,955.18]],'#b4a591',.087);
  function slab(l,r,b,d){
    block(c.stone,f,l,r,-1.13,0,b,d,paint('#d7cfc0'));
    const edge=wallFrame(point(f,r,b),point(f,l,b),Y);
    c.collision.flight(edge,0,r-l,d-b,.31,0,0,1);
  }
  slab(0,w,-depth,0);slab(w,w+3.54,-6.02,-1.31);
  const kerb=(l,r,b,d)=>{
    block(c.b,f,l,r,0,.108,b,d,paint('#a05038'));
    block(c.b,f,l-.022,r+.022,.108,.166,b-.022,d+.022,paint('#46433b'));
  };
  function curbRing(l,r,b,d){
    kerb(l,r,b,b+.18);kerb(l,r,d-.18,d);
    kerb(l,l+.18,b+.18,d-.18);kerb(r-.18,r,b+.18,d-.18);
  }
  curbRing(.83,8.65,-5.58,-.67);
  curbRing(.83,6.34,-18.64,-12.83);
  curbRing(8.51,14.41,-18.64,-14.32);
  curbRing(16.31,w-.57,-18.64,-.67);
  curbRing(w+.06,w+2.93,-5.56,-1.86);
  for(const [l,r,b,d]of [[1.03,6.13,-18.43,-13.04],[8.72,14.2,-18.43,-14.53]])
    block(c.plaster,f,l,r,.002,.012,b,d,paint('#b59389'));
  c.detail(b=>{
    const p=f.point,k=paint('#8e8478');
    for(let x=1.86;x<w;x+=2.26){
      plane(b,f,x,x+.023,-.42,-.008,.009,k);
      plane(b,f,x,x+.023,-.42,-.008,-depth-.009,k);
      b.quad(p(x,.008,0),p(x+.023,.008,0),p(x+.023,.008,-depth),p(x,.008,-depth),tone(k,1.47));
    }
    for(let d=-2.44;d>-depth;d-=2.38)b.quad(p(0,.006,d),p(w,.006,d),p(w,.006,d+.021),p(0,.006,d+.021),tone(k,1.41));
  });
  const bars=[[[204.55,939.8],[204.97,941.69]],[[207.69,948.66],[208.11,950.87]],
    [[209.84,957.03],[210.86,958.86]],[[214.1,964.72],[215.65,966.47]]];
  for(const [a,z]of bars){
    const e=wallFrame(a,z,levels(c.at,[a,z]).mean);
    block(c.stone,e,0,e.length,-.27,.544,-.23,.23,paint('#bab19f'));
    footprint(c,e,0,e.length,-.23,.23);
  }
  heap(c,f,-.59,-8.92,1.55,3.48,1.52,'#c38a53');
  heap(c,f,13.8,1.52,2.52,1.47,1.09,'#d2a167');
  weeds(c,f,-1.33,-.18,-9,3.6,1.24,19);
  sheet(c,[204.64,935.91],[232.5,934.18],1.17,'#c3c1b3');
  sheet(c,[232.5,934.18],[241.17,934.11],1.24,'#b8b6ae');
  sheet(c,[204.58,935.91],[201.24,936.81],1.99,'#803c2e');
}

// Калинина, 44. The corner with a green casing is still made of logs.
// The fresh rafters stop short of the flat deck over the new blockwork.
export function kalinina44(c,r){
  const y=levels(c.at,r).mean,f=front(r,5,y),p=f.point;
  const old=rectangle(f,-7.84,.18,-7.25,.48);
  const walls=solid(c,old,y,3.12,'#73553f','plaster',.62,'#787069');
  c.collision.insert([old]);
  for(const wall of walls)boards(c,wall,.62,3.12,'#664e3d',.229);
  casing(c,walls[0],2.47,1.053,1.18,1.48,'#618274');
  casing(c,walls[0],6.1,1.053,1.16,1.48,'#678777',3);
  casing(c,walls[3],3.31,1.06,1.21,1.46,'#668473',4);
  c.detail(b=>{
    for(let j=0;j<11;j++){
      const h=.739+.226*j;
      pipe(b,[p(-8.02,h,.448),p(.31,h,.448)],.102,tone(aged,.73+.14*Math.sin(j*4)),7,true);
    }
  });
  const extension=rectangle(f,.18,7.41,-7.25,-1.75);
  const [back,east,rear]=frames(extension,y);
  c.collision.insert([extension]);
  for(const wall of [back,east,rear])block(c.stone,wall,0,wall.length,-.46,.55,-.285,0,concrete);
  masonry(c,back,0,back.length,.55,3.04);
  masonry(c,rear,0,rear.length,.55,3.04);
  for(const [a,z]of [[0,1.82],[2.88,east.length]])masonry(c,east,a,z,.55,3.04);
  masonry(c,east,1.82,2.88,.55,1.01);
  masonry(c,east,1.82,2.88,2.59,3.04);
  block(c.b,east,1.82,2.88,2.54,2.65,-.29,.05,aged);
  // Shadow on the inside face opposite the unfinished window.
  for(const wall of [back,rear])plane(c.b,wall,.28,wall.length-.28,.157,3.025,-.29,paint('#625a4d'));
  plane(c.b,walls[1],2.27,7.61,.17,3.021,.066,paint('#40362c'));
  landingDoor(c,back,1.11,.58,.987,2.01,'#45382f');
  block(c.b,f,-7.84,7.41,3.048,3.21,-7.26,-1.74,paint('#b09065'));
  block(c.b,f,-7.84,.18,3.07,3.21,-1.74,.47,aged);
  block(c.b,f,.17,7.41,-.36,.46,-1.75,1.01,paint('#ad8661'));
  c.collision.flight(back,0,back.length,2.76,.286,.46,0,1);
  const drop=(.46-floorAt(c,f,4.21,1.57))/3;
  for(let i=1;i<=2;i++)block(c.b,f,3.48,4.97,-.26,.46-drop*i,1.01+(i-1)*.286,1.01+i*.286,aged);
  c.collision.flight(back,3.3,4.79,2.76,.286,.46,drop,3);
  c.detail(b=>{
    for(let x=.22;x<7.33;x+=.193)b.quad(p(x,.465,1),p(x+.017,.465,1),p(x+.017,.465,-1.71),p(x,.465,-1.71),aged);
  });
  for(const x of [.17,3.33,7.31]){
    beam(c.b,p(x,.32,.89),p(x,3.22,.89),.165,.164,spruce);
    beam(c.b,p(x,2.38,.89),p(x,3.11,.1),.087,.112,spruce);
    footprint(c,f,x-.084,x+.084,.81,.97);
  }
  for(const d of [-7.26,.9])beam(c.b,p(-8.1,3.22,d),p(7.56,3.22,d),.185,.215,spruce);
  for(const x of [-7.78,-6.47,-5.16,-3.85,-2.54,-1.23,.08,1.39,2.71,3.96,5.25,6.45,7.38])
    beam(c.b,p(x,3.239,-7.48),p(x,3.239,1.07),.135,.187,spruce);
  const tip=x=>p(x,6.525,-3.16);
  beam(c.b,tip(-8.09),tip(1.54),.154,.178,spruce);
  for(let j=0;j<8;j++){
    const x=1.39-j*1.31,k=tone(spruce,1-.044*(j%3));
    for(const d of [-7.81,1.49])beam(c.b,p(x,3.037,d),tip(x),.12,.18,k);
    if(j%2===0||j===7){
      beam(c.b,p(x,3.21,-3.16),tip(x),.115,.137,k);
      for(const s of [-1,1])beam(c.b,p(x,3.32,-3.16),p(x,4.81,-3.16+s*2.01),.084,.107,k);
    }
  }
  // Loose ladder at the open corner.
  const rung=(x,t)=>p(x,.1+t*3.47,1.79-.97*t);
  for(const x of [5.76,6.25])beam(c.b,rung(x,0),rung(x,1),.048,.065,aged);
  for(let j=1;j<13;j++)beam(c.b,rung(5.76,j/13),rung(6.25,j/13),.045,.049,aged);
  footprint(c,f,5.74,6.28,1.61,1.83);
  const shed=rectangle(f,5.03,8.44,-15.52,-9.13);
  const Y=levels(c.at,shed).mean,side=solid(c,shed,Y,2.07,'#836755','plaster',.21);
  gable(c,shed,Y,2.07,.91,'#5c5047',aged,1);
  c.collision.insert([shed]);
  entry(c,side[0],1.43,.21,.93,1.66,'#574334',0,false);
  const a=point(f,-14.3,4.05),z=point(f,15.91,4.05);
  pales(c,[-3981.3,1583.122],a,1.57,'#9f533b');
  pales(c,a,point(f,3.54,4.05),1.64,'#a95539');
  const wicket=sheet(c,point(f,3.54,4.05),point(f,4.89,4.05),1.69,'#8c4733');
  pales(c,point(f,4.89,4.05),z,1.64,'#ad5c3e');
  pales(c,z,[-3961.2,1559.26],1.62,'#98523a');
  const y0=floorAt(c,wicket,.28);
  block(c.b,wicket,.16,.51,y0+.75,y0+1.1,.046,.17,paint('#c2b398'));
  apron(c,rectangle(f,3.48,4.98,1.05,7.4),'#b3a28e',.05);
  weeds(c,f,-13.49,3.45,4.28,.54,.46,52);
}

// Пионерская, 4. The number and street are on the small enamel plaque.
// A low blue-green roof is still visible behind the new single-pitch garage.
export function pionerskaya(c,r){
  const Y=levels(c.at,r).hi,f=front(r,1,Y),p=f.point;
  const garage=rectangle(f,-.33,5.68,-7.36,.88),h=3.49;
  const walls=frames(garage,Y),w=walls[0].length;
  c.collision.insert([garage]);
  for(const wall of walls){
    block(c.stone,wall,0,wall.length,-.59,.321,-.28,0,concrete);
    surface(c.brick,wall,0,wall.length,.263,.462,.008,'#a65f46',2.22,1.83);
    masonry(c,wall,0,wall.length,.46,h,'#ecebde');
    block(c.b,wall,0,wall.length,h,h+.107,-.27,.015,aged);
  }
  doors(c,walls[0],w*.539,3.07,2.69,'#574b40',{y:.109});
  c.detail(b=>{
    for(let j=0;j<41;j++){
      const u=1.77+.071*j,shade=.85+.16*Math.cos(j*4.63);
      plane(b,walls[0],u,u+.073,.147,2.78,.098,tone('#584e45',shade));
      if(j%3===0)plane(b,walls[0],u,u+.063,.147,.39+.21*Math.sin(j),.104,tone('#6b4431',shade));
    }
  });
  const roof=(x,d)=>p(x,3.631+.197*(x+.33),d);
  for(const u of [-.22,5.55]){
    for(let j=0;j<6;j++){
      const d=.755-j*1.577;
      beam(c.b,p(u,3.54,d),roof(u,d),.12,.147,aged);
    }
    beam(c.b,roof(u,.953),roof(u,-7.56),.13,.176,aged);
  }
  for(let j=0;j<9;j++){
    const d=.947-j*1.06;
    beam(c.b,roof(-.78,d),roof(6.04,d),.102,.16,spruce);
  }
  for(let j=0;j<=15;j++){
    const x=-.77+j*.454,q=d=>{const [a,y,z]=roof(x,d);return [a,y+.105,z];};
    beam(c.b,q(1.28),q(-7.77),.107,.058,paint('#bb936a'));
  }
  const home=rectangle(f,1.62,10.21,-15.33,-9.06),base=levels(c.at,home).mean;
  const cabin=solid(c,home,base,2.74,'#7f6045','plaster',.479,'#756b5e');
  for(const wall of cabin)boards(c,wall,.478,2.74,'#70513a',.195);
  c.collision.insert([home]);
  gable(c,home,base,2.74,1.35,'#426666','#70513e');
  casing(c,cabin[0],2.71,1.12,1.086,1.21,'#819480');
  casing(c,cabin[1],2.4,1.12,1.086,1.21,'#799282');
  entry(c,cabin[0],6.36,.48,1.06,1.93,'#57463b',0,false);
  const red=rectangle(f,-1.89,1.77,-29.72,-16.52),low=levels(c.at,red).mean;
  const sheds=solid(c,red,low,2.22,'#824b36','plaster',.23);
  c.collision.insert([red]);
  gable(c,red,low,2.22,.77,'#803c38','#8f503b',1);
  doors(c,sheds[0],1.86,2.56,1.78,'#734638');
  const brown='#602f29',a=point(f,-.34,.88),b=point(f,5.68,.88);
  sheet(c,[-4741.5,731.1],a,1.79,brown);
  const left=[-4759.6,746.5],q=mix(b,left,.18),s=mix(b,left,.292);
  sheet(c,b,q,1.77,brown);
  const wicket=sheet(c,q,s,1.79,'#572e27');
  sheet(c,s,left,1.77,brown);
  const x=wicket.length*.52,y=floorAt(c,wicket,x)+1.437;
  block(c.b,wicket,x-.45,x+.45,y-.107,y+.109,.037,.084,chalk);
  block(c.b,wicket,x-.112,x+.112,y+.1,y+.236,.037,.085,chalk);
  if(c.signs){
    renderSign(c.signs,wicket,x,y,.092,'ПИОНЕРСКАЯ',.884,.196,'#dfd8b9','#332d24','street');
    renderSign(c.signs,wicket,x,y+.163,.094,'4',.208,.141,'#dfd8b9','#332d24','street');
  }
  block(c.b,wicket,x+.207,x+.476,y-.59,y-.231,.03,.17,metal);
  plane(c.b,wicket,x+.225,x+.459,y-.29,y-.262,.172,iron);
  apron(c,rectangle(f,-.51,6.1,.876,9.51),'#a09682',.083);
  line(c,point(wicket,x,0),point(f,8.4,9.19),.91,'#aaa597',.088);
  heap(c,f,5.45,2.66,1.58,1.98,1.13,'#aa9276');
  heap(c,f,-.08,3.84,.65,1.42,.396,'#c0bdb3');
  c.detail(batch=>{
    const ground=grade(c,f);
    for(let j=0;j<28;j++){
      const u=.52*Math.sin(j*2.41)-.15,d=3.78+.93*Math.cos(j*.714);
      const h=.12+.248*Math.max(0,1-Math.hypot((u+.08)/.65,(d-3.84)/1.42));
      beam(batch,ground(u,h,d),ground(u+.171,h+.021,d+.125),.172,.164,tone(concrete,.91+.12*Math.sin(j*1.7)));
    }
  });
  weeds(c,f,9.2,14.9,3.03,1.07,.49,33);
}

function net(c,a,b){
  const f=wallFrame(a,b,0),p=grade(c,f),poles=Math.ceil(f.length/2.37),dark=paint('#3c5343');
  footprint(c,f,0,f.length,-.033,.033);
  for(let i=0;i<=poles;i++){
    const x=f.length*i/poles;
    beam(c.b,p(x,-.077),p(x,1.65),.06,.069,dark);
    if(!i)continue;
    for(const y of [.183,1.47])beam(c.b,p(x-f.length/poles,y),p(x,y),.028,.026,dark);
  }
  c.detail(g=>{
    for(let x=.105;x<f.length;x+=.124)g.quad(p(x,.18),p(x+.012,.18),p(x+.012,1.47),p(x,1.47),dark);
    for(let i=0;i<poles;i++){
      const l=i*f.length/poles,r=(i+1)*f.length/poles;
      for(let y=.29;y<1.46;y+=.172)g.quad(p(l,y),p(r,y),p(r,y+.011),p(l,y+.011),dark);
    }
  });
}
function greenhouse(c,f){
  const r=rectangle(f,-12.67,-9.87,-20.4,-14.31),Y=levels(c.at,r).mean;
  const g=front(r,0,Y),L=6.09,p=g.point;
  c.collision.insert([r]);
  const pt=(i,d)=>p(1.4+1.4*Math.cos(i*Math.PI/12),.594+1.4*Math.sin(i*Math.PI/12),d);
  for(let i=0;i<12;i++){
    c.b.quad(pt(i,0),pt(i+1,0),pt(i+1,-L),pt(i,-L),tone('#c9d1bf',.9+.11*Math.sin(i*.2618)));
    for(const d of [0,-L])c.b.face(pt(i,d),pt(i+1,d),p(1.4,.592,d),paint('#abb9a4'));
  }
  for(const wall of frames(r,Y))plane(c.b,wall,0,wall.length,-.41,.6,0,paint('#a2af96'));
  c.detail(b=>{
    for(let j=0;j<=6;j++){
      const d=-j*L/6;
      for(let i=0;i<12;i++)beam(b,pt(i,d),pt(i+1,d),.037,.043,trim);
    }
    for(const x of [.89,1.91])beam(b,p(x,-.09,.031),p(x,1.86,.031),.053,.049,trim);
    beam(b,p(.89,1.86,.031),p(1.91,1.86,.031),.054,.054,trim);
  });
}

// Side flight parallel to the extension. The transverse fall towards
// КамГЭС is measured at the street end of the last tread.
function westPorch(c,f,wall,Y){
  const p=f.point,low=12.31,high=13.72,y=1.94,begin=-2.87,end=-.824;
  landingDoor(c,wall,1.82,1.056,y+.05,2.14,'#73533f');
  block(c.b,f,low,high,y-.145,y,begin,end,aged);
  const stair=wallFrame(point(f,low,begin),point(f,high,begin),Y);
  const span=end-begin,step=.239,n=14,last=end+step*(n-1);
  const foot=Math.max(floorAt(c,f,low,last),floorAt(c,f,high,last));
  const rise=(y-foot)/n;
  for(let i=1;i<n;i++){
    const d=end+i*step,t=y-rise*i;
    block(c.b,f,low,high,t-.086,t,d-step-.012,d,aged);
  }
  c.collision.flight(stair,0,high-low,span,step,y,rise,n);
  // A short landing takes up the 21 cm crossfall at the last tread.
  const ramp=wallFrame(point(f,low,last),point(f,high,last),Y),reach=3.19-last;
  const edge=x=>ramp.point(x,floorAt(c,ramp,x,reach)+.083,reach);
  const cap=foot+.052,q=ramp.point;
  c.stone.quad(q(0,cap),q(ramp.length,cap),edge(ramp.length),edge(0),concrete);
  for(const x of [0,ramp.length]){
    const e=edge(x);
    c.stone.quad(q(x,cap),e,[e[0],e[1]-.29,e[2]],q(x,cap-.395),concrete);
  }
  for(let j=0;j<5;j++){
    const l=ramp.length*j/5,r=ramp.length*(j+1)/5;
    const drop=cap-floorAt(c,ramp,(l+r)/2,reach)-.083;
    c.collision.flight(ramp,l,r,0,reach/7,cap,drop/7,8);
  }
  for(const x of [low+.074,high-.074]){
    beam(c.b,p(x,y-.149,end-.108),p(x,foot-.036,last-.044),.129,.159,aged);
    beam(c.b,p(x,-.59,end),p(x,y+.879,end),.112,.106,tone(aged,.77));
    beam(c.b,p(x,floorAt(c,f,x,last)-.135,last),p(x,foot+rise+.879,last),.107,.113,tone(aged,.77));
    beam(c.b,p(x,y+.886,end),p(x,foot+rise+.886,last),.084,.085,aged);
  }
  beam(c.b,p(high-.074,-.52,begin),p(high-.074,y+.86,begin),.115,.106,aged);
  for(const h of [y+.432,y+.856])beam(c.b,p(high-.074,h,begin),p(high-.074,h,end),.098,.082,aged);
  const cover=(x,d)=>p(x,4.46-.21*(x-low),d);
  c.b.quad(cover(low,begin-.21),cover(high+.25,begin-.21),cover(high+.25,end+.18),cover(low,end+.18),paint('#824039'));
  for(const d of [begin,end])beam(c.b,p(low,3.52,d),cover(high-.07,d),.082,.087,metal);
}

// КамГЭС, 6. The second tier of the new front wall hides the lower
// part of the old timber gable. The old dish is still above its roof.
export function kamges(c,r){
  const Y=levels(c.at,r).mean,f=front(r,2,Y),p=f.point;
  const home=rectangle(f,3.23,11.93,-21.36,-3.25);
  const walls=solid(c,home,Y,5.25,'#d6d3be','plaster',1.87,'#998e7d');
  const tile='#93403c',wood='#624e42';
  gable(c,home,Y,5.25,2.49,tile,wood,1,0,.34);
  c.collision.insert([home]);
  dish(c,walls[0],4.35,6.91,.309);
  c.detail(b=>{
    for(let i=0;i<42;i++){
      const x=.14+i*.201,h=7.69-2.49*Math.abs(x/4.35-1);
      if(h>5.25)plane(b,walls[0],x,x+.023,5.25,h,.016,iron);
    }
    // The horizontal break between courses of metal tile remains visible
    // from the higher side street.
    for(const x of [2.9,12.26])for(let j=1;j<14;j++){
      const q=(t,d)=>p(x+(7.58-x)*t,5.218+2.54*t,d);
      b.quad(q(j/14,-2.99),q(j/14,-21.51),q(j/14+.008,-21.51),q(j/14+.008,-2.99),paint('#73302e'));
    }
  });
  for(const i of [1,3]){
    const wall=walls[i];
    for(const u of [3.25,7.54,12.48,15.93])light(c,wall,u,2.82,1.48,1.62,2,i+u,trim,0,false);
    drain(c,wall,.218,.17,5.26);
  }
  const rear=rectangle(f,3.23,11.93,-25.3,-21.36);
  const cross=solid(c,rear,Y,5.03,'#cfcfba','plaster',1.76,'#9b9282');
  c.collision.insert([rear]);
  gable(c,rear,Y,5.03,1.41,tile,wood);
  light(c,cross[2],2.03,2.96,1.48,1.54,2,3);
  light(c,cross[2],6.58,2.96,1.48,1.54,2,4);
  const add=rectangle(f,2.79,12.29,-3.25,.07);
  const [face,west,,east]=frames(add,Y);
  for(const wall of [face,west,east]){
    block(c.stone,wall,0,wall.length,-.57,.34,-.297,.006,concrete);
    masonry(c,wall,0,wall.length,.325,5.34,'#dad9cf');
  }
  c.collision.insert([add]);
  lean(c,add,Y,5.388,.503,2,tile,wood,.265);
  for(const x of [3.72,5.11])light(c,face,x,.706,.966,1.15,1,3,trim);
  const centre=4.42;
  light(c,face,centre,2.706,2.85,2.14,3,1,trim);
  for(const x of [centre-1.368,centre+.486])plane(c.b,face,x,x+.883,3.717,3.76,.11,trim);
  westPorch(c,f,west,Y);
  const store=rectangle(f,-3.47,2.79,-5.87,-1.51);
  const out=solid(c,store,Y,2.11,'#826959','plaster',.307,'#857264');
  c.collision.insert([store]);
  for(const wall of out)boards(c,wall,.31,2.11,'#7c6554',.164);
  entry(c,out[0],4.87,.268,1.07,1.68,'#5e4a39',0,false);
  lean(c,store,Y,2.14,.587,2,'#994941','#765e4b');
  pipe(c.b,[p(-1.6,1.88,-3.55),p(-1.6,4.166,-3.55)],.095,iron,9,true);
  pipe(c.b,[p(-1.6,4.11,-3.55),p(-1.6,4.207,-3.55)],.131,iron,9,true);
  greenhouse(c,f);
  for(let j=0;j<5;j++){
    const d=-8.1-j*1.25;
    apron(c,rectangle(f,-15.74,-5.36,d-.84,d),'#776047',.048);
    weeds(c,f,-15.74,-5.36,d-.46,.53,.32,39);
  }
  net(c,point(f,17.28,3.21),point(f,15.24,-23.32));
  net(c,point(f,17.28,3.21),point(f,13.97,3.1));
  net(c,point(f,11.94,2.83),point(f,-17.33,-4.32));
  net(c,point(f,-17.33,-4.32),point(f,-17.33,-19.91));
  apron(c,[point(f,13.36,3.04),point(f,13.88,-2.52),point(f,12.38,-2.55),point(f,12.06,3.02)],'#999082',.07);
  weeds(c,f,1.13,11.69,.56,.712,1.046,85);
  weeds(c,f,-9.21,1.54,-1.87,1.24,.928,48);
}
