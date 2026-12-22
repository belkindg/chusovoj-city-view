import {beam,pipe} from './plant.js';
import {plane} from './architecture.js';
import {frames,solid,levels,light,entry,paint,tone,metal,trim,shadow} from './newtown_forms.js';
import {point,rect,rel,occupy,slab,face,fence,mat,parked,bush,patch,tree,tunnel,stock,roof,metalRoof,weatherboards,garage} from './city_roza_site.js';

// East of Rozy Lyuksemburg. The old outlines at the road run through
// the present outbuildings. In 2013 the white house already stood behind them.
function redHouse(c,f){
  const box=rect(f,8.94,20.46,-16.27,-7.73),Y=levels(c.at,box).hi-.049;
  const [road,north,rear,g]=solid(c,box,Y,3.353,'#e7d8b9','plaster',.43,'#917f70');
  occupy(c,box);
  roof(c,g,north,3.353,3.978,'#ba393b','#ddcdb2',2.687,false,true);
  for(const a of [g,north,road,rear]){
    weatherboards(c,a,.43,3.34,'#e5cfb0',.147);
    for(const x of [.036,a.length-.036])slab(c,a,x-.078,x+.078,.377,3.38,-.04,.047,'#ede6d4');
  }
  for(const a of [g,north]){
    for(const [i,u]of [2.054,6.395].entries())light(c,a,u,1.089,1.65,1.51,3,i,trim,.026);
    for(const [i,u]of [2.882,5.643].entries())light(c,a,u,4.127,1.423,1.406,3,3+i,trim,.025);
    c.detail(batch=>{
      for(let y=3.422;y<7.27;y+=.144){
        const k=y<6.04?(y-3.353)/2.687*.232:.232+(y-6.04)*.268/1.291;
        plane(batch,a,a.length*k,a.length*(1-k),y,y+.013,.009,paint('#b6a184'));
      }
    });
    slab(c,a,0,a.length,3.111,3.189,.018,.087,'#ebddc6');
  }
  light(c,road,1.475,1.089,1.23,1.466,2,2,trim,.026);
  light(c,road,8.468,1.172,1.39,1.406,2,3,trim,.026);
  for(const u of [2.287,5.482,9.57])light(c,rear,u,1.021,1.46,1.51,2,2,trim,.024);
  entry(c,road,3.473,.376,1.066,2.121,'#624d40',0,false);
  const chimney=height=>road.point(7.17,height,-4.13);
  pipe(c.b,[chimney(6.672),chimney(7.93)],.13,metal,8,true);
  pipe(c.b,[chimney(7.931),chimney(8.052)],.217,metal,8,true);
}

function blockGarage(c,f){
  const box=rect(f,13.42,20.72,-6.686,-.58),Y=levels(c.at,box).hi;
  const [a,b,r,g]=solid(c,box,Y,2.856,'#afa690','plaster',.138);
  occupy(c,box);
  const w=g.length;
  for(const wall of [a,b,r,g]){
    c.detail(batch=>{
      const joint=paint('#827867');
      for(let j=0,y=.138;y<2.843;j++,y+=.248){
        plane(batch,wall,0,wall.length,y,y+.013,.008,joint);
        for(let u=j%2?.3:.6;u<wall.length-.018;u+=.6)plane(batch,wall,u,u+.014,y,Math.min(y+.25,2.85),.009,joint);
      }
    });
  }
  for(const wall of [b,g]){
    const low=wall===g?0:w;
    c.b.face(wall.point(0,2.839),wall.point(w,2.839),wall.point(w-low,4.128),paint('#c68f59'));
    c.detail(batch=>{
      for(let u=.146;u<w-.035;u+=.153)plane(batch,wall,u,u+.018,2.857,2.857+Math.abs(u-low)*1.267/w,.014,paint('#87603f'));
    });
  }
  face(c,a,0,a.length,2.832,4.127,0,'#b77e4e');
  for(let u=.09;u<a.length;u+=.163)face(c,a,u,u+.017,2.855,4.112,.016,'#704d38');
  metalRoof(c,a.point(-.23,4.236,.38),a.point(a.length+.269,4.236,.38),
    a.point(-.23,2.847,-w-.24),a.point(a.length+.269,2.847,-w-.24),'#833c3e');
  garage(c,a,.482,4.846,2.488,'#674440',true);
  entry(c,a,5.968,.191,.984,2.069,'#66473e',0,false);
  slab(c,g,2.925,3.185,2.764,2.889,.022,.151,'#47413c');
  face(c,g,2.951,3.15,2.796,2.875,.156,'#f8ebc5');
  c.detail(batch=>{
    for(const u of [w-.42,w-.64])beam(batch,g.point(u,.47,.037),g.point(u,2.88,.037),.027,.034,metal);
  });
}

// The lattice panel and the falling red roof are both visible above the
// corner fence from the transverse street. Leave the car pull-off free.
function timberStore(c,f){
  const box=rect(f,-8.51,.67,-13.09,-6.398),Y=levels(c.at,box).hi;
  const [a,b,r,g]=solid(c,box,Y,2.289,'#d3ae7c','plaster',.198);
  occupy(c,box);
  for(const wall of [g,b])weatherboards(c,wall,.21,2.274,'#c89c6e');
  face(c,a,0,a.length,2.287,2.916,0,'#d1ad7d');
  for(const wall of [g,b]){
    const high=wall===g?g.length:0;
    c.b.face(wall.point(0,2.286),wall.point(wall.length,2.286),wall.point(high,2.923),paint('#cba471'));
  }
  metalRoof(c,a.point(-.34,2.977,.417),a.point(a.length+.34,2.977,.417),
    a.point(-.34,2.322,-g.length-.44),a.point(a.length+.34,2.322,-g.length-.44),'#864046');
  garage(c,a,.661,4.113,2.187,'#956346');
  face(c,a,5.24,8.661,.471,2.397,.035,'#594638');
  for(let j=-8;j<=14;j++)for(const s of [0,1]){
    const y=j*.307,l=Math.max(0,-y+.471),r=Math.min(3.42,2.397-y);
    if(r<=l)continue;
    const p=u=>a.point(5.24+(s?3.42-u:u),y+u,.078);
    beam(c.b,p(l),p(r),.069,.068,paint('#e3c99b'));
  }
  for(const u of [.1,3.166,g.length-.096])slab(c,g,u-.069,u+.069,.151,2.241,.012,.057,'#a78560');
}

export function nine(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[4],p=(u,d)=>point(f,u,d);
  redHouse(c,f);
  blockGarage(c,f);
  timberStore(c,f);
  mat(c,[p(-7.63,1.96),p(12.13,1.66),p(12.16,-7.36),p(-7.81,-6.13)],'#887d6a',.064);
  mat(c,rect(f,11.9,20.88,-.577,1.6),'#aca08d',.071);
  for(const [l,r]of [[1.17,2.02],[2.81,3.59]])mat(c,rect(f,l,r,-13.85,-3.18),'#a7967c',.083);
  parked(c,p(10.827,-3.113),118.9,'#bdc6c3','niva',.011);
  const red='#893e33';
  fence(c,[-2048.4,1207.4],[-2054.8,1218.2],1.826,red,'sheet');
  fence(c,[-2054.8,1218.2],[-2039,1225.75],1.811,red,'sheet');
  tree(c,p(-10.035,-9.986),3.579,8.874,'#76813c');
  fence(c,p(-.246,.081),p(5.73,.048),1.771,'#654238','tight');
  fence(c,p(7.147,.013),p(12.01,-.12),1.746,'#49614a','gate');
  fence(c,p(12.01,-.12),p(13.42,-.58),1.773,'#6d4735','wood');
  fence(c,p(20.72,-.58),[-2035.4,1190.1],1.716,red,'sheet');
  tunnel(c,rect(f,-8.28,-5.26,-22.711,-15.598));
  bush(c,p(12.167,-.878),.633,1.467,'#60702e');
  bush(c,p(-9.685,-8.166),1.213,2.18,'#60743b');
  patch(c,f,-11.38,-8.89,-15,-5.87,52,.632,'#6b7f3a','#bf7a56');
  patch(c,f,2.16,8.14,-15.15,-7.73,78,.788,'#577132','#e7d4a0');
  const kiosk=rect(f,-11.822,-9.12,-4.239,-.29),y=levels(c.at,kiosk).hi;
  const fs=solid(c,kiosk,y,2.04,'#b18050','plaster',.178);
  occupy(c,kiosk);
  const g=fs[0];
  metalRoof(c,g.point(-.13,2.063,.128),g.point(g.length+.13,2.063,.128),
    g.point(-.13,2.111,-4.09),g.point(g.length+.13,2.111,-4.09),'#817269');
  entry(c,fs[1],1.611,.114,.857,1.793,'#89633e',0,false);
}

// Across the street an older low plank workshop sits before the varnished
// log house. Its two barred street windows are visible from both directions.
export function ten(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[0],p=(u,d)=>point(f,u,d);
  const shop=rect(f,.122,9.541,-5.785,-.187),Y=levels(c.at,shop).hi;
  const [a,b,r,g]=solid(c,shop,Y,2.605,'#908575','plaster',.128,'#675345');
  occupy(c,shop);
  for(const wall of [a,b,r,g])weatherboards(c,wall,.128,2.589,'#836c5c',.132);
  for(const u of [3.315,5.67]){
    light(c,a,u,1.18,1.256,.811,1,0,'#b49f82',.038);
    for(let j=-2;j<=2;j++)slab(c,a,u+.193*j-.019,u+.193*j+.019,1.163,2.016,.133,.167,'#a49e91');
  }
  // Lapped, weathered boards with two barred lights facing the lane.
  c.detail(batch=>{
    for(let j=0;j<18;j++){
      const y=.137+j*.133;
      for(const [l,r]of y>.99&&y<2.03?[[0,2.592],[4.052,4.934],[6.402,a.length]]:[[0,a.length]]){
        const edge=(x,h,d)=>a.point(x,h,d);
        const tint=tone('#938877',.823+.082*((j*7)%5));
        batch.quad(edge(l,y,.058),edge(r,y,.058),edge(r,y+.129,.017),edge(l,y+.129,.017),tint);
      }
    }
  });
  face(c,a,0,a.length,2.574,2.729,.021,'#4c4031');
  for(let x=.176;x<a.length;x+=.76)slab(c,a,x-.06,x+.06,2.559,2.734,-.057,.33,'#806448');
  metalRoof(c,a.point(-.29,2.786,.437),a.point(a.length+.314,2.786,.437),
    a.point(-.29,2.627,-g.length-.24),a.point(a.length+.314,2.627,-g.length-.24),'#978974');
  garage(c,b,.44,3.371,2.106,'#956035');
  entry(c,b,4.587,.168,.929,2.048,'#805732',0,false);
  mat(c,rect(f,9.584,13.497,-5.676,2.927),'#9d8870',.062);
  const home=rect(f,14.323,21.462,-12.224,-2.247),B=levels(c.at,home).hi;
  const walls=solid(c,home,B,2.964,'#a45f30','plaster',.356,'#6c5a4e');
  occupy(c,home);
  for(const wall of walls){
    weatherboards(c,wall,.35,2.965,'#743d23',.218);
    for(const u of [.163,wall.length-.173])for(let i=0;i<12;i++){
      const y=.351+i*.216;
      slab(c,wall,u-.096,u+.096,y+.03,y+.204,-.071,.127,i%2?'#8d4f2c':'#b07642');
    }
  }
  const front=walls[0];
  roof(c,front,walls[2],2.967,2.773,'#603626','#6e3f26',0,true);
  light(c,front,3.607,3.615,.92,.988,1,3,'#e1d7c6',.034);
  light(c,front,2.197,1.041,1.268,1.409,2,2,'#cfbea0',.029);
  entry(c,front,5.089,.321,1.048,2.124,'#5e4232',0,false);
  for(const u of [2.435,7.151])light(c,walls[1],u,1.116,1.283,1.353,2,2,'#ae865d',.026);
  light(c,walls[3],5.522,1.023,1.171,1.391,2,4,'#b89977',.029);
  for(const u of [1.64,4.761])light(c,walls[2],u,1.103,1.048,1.229,2,4,'#bc946e',.029);
  slab(c,front,3.375,3.771,5.049,6.285,-5.883,-5.462,'#804c3b');
  slab(c,front,3.289,3.886,6.284,6.379,-5.954,-5.398,metal);
  mat(c,rect(f,18.639,20.285,-2.213,2.568),'#aa8f64',.077);
  const line=u=>p(u,.211-.02*u);
  fence(c,[-2044.9,1183],p(.122,-.187),1.626,'#8f806d');
  fence(c,p(9.541,-.187),line(10.54),1.823,'#a29990','sheet');
  fence(c,line(11.963),line(18.74),1.838,'#744839','sheet');
  fence(c,line(20.127),[-2063.7,1214.6],1.926,'#aaaba2','sheet');
  const shed=rect(f,25.949,31.116,-11.367,-4.183),C=levels(c.at,shed).hi;
  const fs=solid(c,shed,C,2.411,'#714432','plaster',.229);
  occupy(c,shed);
  roof(c,fs[0],fs[2],2.411,2.172,'#724439','#9a6b45',0,true);
  light(c,fs[0],2.554,3.207,.68,.673,1,3,'#8d7a57',.017);
  entry(c,fs[0],1.536,.163,.983,1.929,'#77543b',0,false);
  weatherboards(c,fs[0],.24,2.4,'#6a422d',.21);
  for(const [u,d,w,h]of [[.823,-6.978,1.468,2.963],[7.795,-7.466,1.638,3.336],[24.388,-1.814,1.101,2.01],[33.316,-2.594,1.411,2.47]])
    bush(c,p(u,d),w,h,'#596d30');
  tree(c,p(33.663,-7.414),2.911,8.49);
  patch(c,f,.332,9.26,.186,1.282,46,.81,'#728241');
  patch(c,f,14.145,18.144,-1.911,-.607,31,.73,'#677636','#d3a96e');
}

export function metalShed(c,ring){
  const Y=levels(c.at,ring).hi,[back,left,side,front]=solid(c,ring,Y,2.362,'#c5b788','plaster',.123,'#635946');
  roof(c,front,left,2.362,.564,'#a79c77','#c5ba90');
  // Three leaf steel door with a narrow central panel and two vertical seams.
  const l=.095,r=front.length-.095;
  const base=Math.max(...[l,1.59,r].map(x=>rel(c,front,x,.162)))+.108;
  slab(c,front,l-.057,r+.057,base-.38,base,-.065,.219,'#85796c');
  slab(c,front,l-.049,r+.049,base,base+2.213,-.02,.056,shadow);
  for(const [i,u]of [l,1.123,2.147].entries()){
    const v=[1.091,2.115,r][i];
    face(c,front,u,v,base,base+2.147,.066,tone('#c5b98e',[.933,.999,.952][i]));
    if(i===2)continue;
    for(const h of [.43,1.73])slab(c,front,v-.059,v+.084,base+h,base+h+.063,.059,.122,'#706550');
  }
  slab(c,front,.997,1.059,base+.941,base+1.119,.067,.142,metal);
  for(const wall of [side,back])for(let x=.018;x<wall.length;x+=1.408)
    slab(c,wall,x-.022,x+.022,.083,2.355,.018,.053,'#968965');
  mat(c,rect(front,-.176,front.length+.156,.055,3.994),'#a38d6c',.057);
  stock(c,front,4.348,9.439,1,.93,6,'#9a7c55');
  slab(c,front,4.184,9.609,.689,.727,.416,1.593,'#895f47');
  patch(c,front,4.177,9.964,1.715,2.956,31,.47,'#697537');
}
