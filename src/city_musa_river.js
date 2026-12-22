import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe } from './plant.js';
import { entry, light, paint, plaque, solid, steps, tone } from './newtown_forms.js';
import { apron, cooler, point, rectangle, rel } from './fox_base_forms.js';
import { doors } from './old_rail_forms.js';
import { balcony, bench, boards, carved, diamond, fence, firewood, iron, lace, lawn,
  milk, obstacle, panel, path, roof, rosette } from './city_musa_forms.js';

function lanternGate(c,edge,x,w){
  const y=Math.max(...[x-w/2,x+w/2].map(u=>rel(c,edge,u))),H=y+2.18;
  const p=edge.point;
  for(const u of [x-w/2,x+w/2]){
    block(c.b,edge,u-.059,u+.059,rel(c,edge,u)-.22,H,-.063,.063,iron);
    const l=H-.52;
    beam(c.b,p(u,l,.05),p(u,l,.269),.047,.049,iron);
    for(const q of [-1,1]){
      c.b.quad(p(u-.081,l,.263+.073*q),p(u+.081,l,.263+.073*q),
        p(u+.142,l+.302,.263+.142*q),p(u-.142,l+.302,.263+.142*q),milk);
      beam(c.b,p(u+.082*q,l,.339),p(u+.142*q,l+.302,.411),.023,.023,iron);
    }
    block(c.b,edge,u-.17,u+.17,l+.29,l+.338,.09,.428,milk);
    c.b.face(p(u-.17,l+.336,.425),p(u+.17,l+.336,.425),p(u,l+.47,.271),iron);
  }
  const arc=(t,d)=>p(x+Math.cos(t)*w/2,H+.424*Math.sin(t),d);
  for(let i=0;i<12;i++){
    const a=Math.PI*i/12,b=Math.PI*(i+1)/12;
    c.b.quad(arc(a,-.328),arc(a,.256),arc(b,.256),arc(b,-.328),paint('#63625a'));
    beam(c.b,arc(a,.267),arc(b,.267),.056,.059,iron);
  }
  c.detail(b=>{
    beam(b,p(x-w*.5,H,0),p(x+w*.5,H,0),.054,.056,iron);
    for(let k=-2;k<=2;k++){
      const u=x+k*.196;
      diamond(b,edge,u,H+.107,.082,.119,.012,iron);
    }
  });
}

// Набережная, 104. Пристройка справа и веранда с боковым подъёмом
// находятся ниже основного конька. Уличный карниз прерван балконом.
export function carvedHouse(c,r,Y,f){
  const w=f.length,body='#b18453',end='#886347',rail='#904e2c',teal='#55a2b8',gold='#cb983a';
  const [,side,rear,west]=solid(c,r,Y,4.133,body,'b',.868,'#b5aaa0');
  const sky='#837364',dusk='#6d6259';
  const p=f.point;
  roof(c,side,w-5.87,4.133,3.258,sky,end,'#77685c',{over:.405,out:.433,back:.013,patches:true});
  // Второй скат опущен на западном конце. Угол закрывает старый сарай.
  const mid=wallFrame(point(f,5.92,0),point(f,5.92,-11.01),Y);
  roof(c,mid,5.92,4.141,2.921,dusk,'#696055','#716557',{over:.418,out:.082,patches:true});
  plane(c.b,f,0,5.87,.287,4.142,.012,paint('#706257'));
  plane(c.b,west,0,west.length,.3,4.1,.013,paint('#736657'));
  for(const g of [f,side,rear]){
    boards(c,g,0,g.length,.862,4.111,body,true,.139);
    block(c.b,g,-.033,g.length+.023,.345,1.086,-.01,.048,milk);
    boards(c,g,0,g.length,.354,1.088,milk,false,.162,.053);
  }
  boards(c,west,0,west.length,.38,4.059,'#665c52',true,.145,.015);
  for(const x of [12.304,15.723,19.118])carved(c,f,x,1.754,1.462,1.628,teal,gold);
  for(const x of [10.983,14.01,17.461,20.634])rosette(c,f,x,2.512,.798,'#60452f');
  carved(c,side,2.63,1.726,1.405,1.637,teal,gold);
  light(c,side,6.552,1.638,1.459,1.572,2,3,milk,0,true);
  for(const x of [2.321,5.614,9.087,13.892,17.446])light(c,rear,x,1.577,1.361,1.528,2,2,milk,0,true);
  for(const x of [7.29,11.3,16.711]){
    const sill=Math.max(...[x-.33,x+.33].map(u=>rel(c,rear,u,.127)))+.263;
    light(c,rear,x,Math.max(.636,sill),.66,.312,1,3,milk,.056);
  }
  const soffit=paint('#e1dec8');
  block(c.b,f,6.02,w,3.852,3.982,.12,.41,soffit);
  c.detail(b=>{
    for(let u=6.08;u<w;u+=.122)diamond(b,f,u,3.81,.055,.098,.382,soffit);
    for(let y=1.128;y<3.85;y+=.144)diamond(b,f,w-.044,y,.079,.091,.047,milk);
  });
  plaque(c,f,13.48,3.271,.098,'104',.525,.292,'#47423c');

  const u=15.704,l=u-1.593,t=u+1.593,wall=.461,front=1.898;
  const balconyWall=panel(f,l,t,wall);
  block(c.b,f,l,t,3.956,6.234,-3.747,wall,paint('#7e4e37'));
  roof(c,panel(f,l,t,front),6.782,6.227,1.103,sky,end,'#815038',
    {over:.285,out:.328,back:0,seams:.355});
  for(const x of [l+.069,t-.066]){
    block(c.b,f,x-.066,x+.067,4.045,6.222,front-.066,front+.063,paint('#995e40'));
    c.detail(b=>{for(let y=4.146;y<6.191;y+=.14)diamond(b,f,x,y,.066,.075,front+.076,gold);});
  }
  light(c,balconyWall,1.083,4.627,1.256,1.173,2,0,milk);
  light(c,balconyWall,2.311,4.082,.738,1.718,1,3,milk);
  balcony(c,f,l,t,4.273,wall,front,milk,'#914536','#aa3e32',.491);
  boards(c,f,l,t,3.813,4.265,'#aa3e32',true,.245,front+.083);
  c.detail(b=>{
    plane(b,f,l+.123,t-.123,6.034,6.133,front+.041,paint(teal));
    for(let i=-9;i<=9;i++){
      const x=u+i*.142;
      diamond(b,f,x,6.021,.082,.085+.162*Math.max(0,1-Math.abs(i)/3),front+.044,teal);
      diamond(b,f,x,6.048,.04,.062,front+.047,paint('#263f40'));
    }
  });
  block(c.b,f,10.478,10.957,4.896,7.575,-3.799,-3.274,paint('#c0b094'));
  block(c.b,f,10.413,11.022,7.556,7.719,-3.884,-3.203,iron);

  const veranda=rectangle(f,4.503,10.395,-.074,.721);
  const [v,sideView]=solid(c,veranda,Y,3.526,'#85462f','b',1.112,'#dfdfce');
  c.collision.insert([veranda]);
  carved(c,v,4.555,1.72,1.868,1.348,milk,'#8a563e',3);
  light(c,v,3.071,1.879,.623,1.236,1,0,milk);
  light(c,sideView,.382,1.824,.549,1.234,1,3,milk);
  const start=4.813,stop=7.529,d=2.013;
  const top=Math.max(1.079,rel(c,f,9.38,1.218)+.997);
  block(c.b,f,start,stop,top-.217,top,.718,d,paint(rail));
  plane(c.b,f,start,stop,rel(c,f,stop,d)-.382,top-.182,d,milk);
  plane(c.b,f,5.459,6.532,top,top+2.108,.765,milk);
  plane(c.b,f,5.554,6.436,top+.128,top+2.028,.784,paint('#454543'));
  obstacle(c,f,start,stop,d-.01,d+.024);
  obstacle(c,f,start-.024,start,.728,d);
  for(const x of [start,stop])block(c.b,f,x-.073,x+.073,rel(c,f,x,d)-.065,3.355,d-.088,d+.069,paint(rail));
  lace(c,f,start+.059,stop-.05,top,d,milk,rail,.946);
  const stairs=wallFrame(point(f,start,d),point(f,start,.721),Y);
  steps(c,stairs,.651,top,1.239,stop-start,.31);
  c.detail(b=>{
    const H=rel(c,f,9.443,d);
    for(const y of [.139,.968])beam(b,p(stop,top+y,d),p(9.443,H+y,d),.089,.076,paint(rail));
    for(let j=0;j<12;j++){
      const k=(j+.5)/12,x=stop+k*(9.443-stop),t=top+(H-top)*k;
      beam(b,p(x,t+.105,d),p(x,t+.972,d),.065,.066,milk);
      diamond(b,f,x,t+.562,.073,.177,d,milk);
    }
  });
  const over=paint('#907966');
  c.b.quad(p(4.259,3.331,2.368),p(10.617,3.331,2.368),p(10.617,3.831,-.025),p(4.259,3.831,-.025),over);
  block(c.b,f,4.265,10.614,3.242,3.339,2.239,2.413,paint(rail));
  c.detail(b=>{for(let x=4.32;x<10.614;x+=.136)diamond(b,f,x,3.237,.081,.082,2.438,milk);});

  const doorRing=rectangle(f,-.184,3.941,-.378,3.411);
  const garageY=Math.max(c.at(...doorRing[0]),c.at(...doorRing[1]));
  const [gar]=solid(c,doorRing,garageY,2.61,'#afa99e','b',.091,'#8f806e');
  c.collision.insert([doorRing]);
  roof(c,gar,3.832,2.61,.73,'#a58773','#bbb7af','#ada396',{out:.118,back:.08,over:.083});
  doors(c,gar,gar.length/2,3.652,2.208,'#847b6b');
  path(c,f,-.214,4.053,3.347,5.574,'#a79880');

  lawn(c,f,11.586,w-.062,.078,2.973,'#8d9d5e');
  const A=[-6371.836,-547.158],B=[-6353.814,-535.142],edge=wallFrame(A,B,Y);
  const x=10.934,W=1.45,q=(u,d=0)=>point(edge,u,d);
  fence(c,q(4.15),q(x-W/2),1.55,'iron',iron,{points:true});
  fence(c,q(x+W/2),B,1.55,'iron',iron,{points:true});
  fence(c,q(x-W/2),q(x-W*.62,-1.309),1.306,'iron',iron,{points:true});
  lanternGate(c,edge,x,W);
  path(c,edge,x-W*.49,x+W*.49,-2.37,2.52,'#b7ab91');
  path(c,f,9.218,10.844,.77,1.998,'#b9ac92');
  firewood(c,edge,12.583,21.192,1.096,1.239,.914,false);
}

// Полукруглые ступени. Ширина ступеней и высоты внешнего края считаются
// от реального рельефа, для ходьбы та же дуга разбита на поперечные полосы.
function arcSteps(c,f){
  const m=f.length*.5,N=4,R=1.702,run=.315,W=R+(N-1)*run;
  const depth=(j,x)=>.072+(1.099+j*run)*Math.sqrt(Math.max(0,1-(x/(R+j*run))**2));
  const outside=Math.max(...Array.from({length:17},(_,j)=>{
    const u=W*(j/8-1);
    return rel(c,f,m+u,depth(3,u));
  }));
  const top=outside+.685,step=.167,p=f.point;
  for(let j=0;j<N;j++){
    const w=R+j*run,y=top-j*step,stone=paint(['#b7b0a2','#a79e90','#ada698','#a19c94'][j]);
    const pt=(i,t)=>p(m+w*Math.cos(i*Math.PI/28),t,.071+(1.099+j*run)*Math.sin(i*Math.PI/28));
    const lightRim=tone(stone,1.18);
    c.detail(g=>{for(let i=0;i<28;i++)g.quad(pt(i,y),pt(i+1,y),pt(i+1,y-.041),pt(i,y-.041),lightRim);});
    for(let i=0;i<28;i++){
      const a=pt(i,y),b=pt(i+1,y);
      c.b.face(p(m,y,-.013),a,b,stone);
      c.b.quad(a,b,pt(i+1,y-.511),pt(i,y-.511),tone(stone,.72));
    }
  }
  for(let i=0;i<32;i++){
    const u=W*((i+.5)/16-1);
    const j=Math.max(0,Math.ceil((Math.abs(u)-R)/run));
    const landing=depth(j,u),tread=j<3?(depth(3,u)-landing)/(3-j):run;
    c.collision.flight(f,m+u-W/32,m+u+W/32,landing,tread,top-j*step,step,N-j);
  }
  return top;
}

function bentRail(c,f,y,d){
  const w=f.length;
  for(const h of [.055,.162,.883,1.013])
    beam(c.b,f.point(0,y+h,d),f.point(w,y+h,d),.044,h>1?.059:.033,iron);
  const n=Math.ceil(w/.174);
  c.detail(b=>{
    for(let j=0;j<=n;j++){
      const u=w*j/n;
      const knots=[[.048,0],[.389,.101],[.791,0],[1.021,0]];
      for(let i=1;i<knots.length;i++){
        const [a,t]=knots[i-1],[e,z]=knots[i];
        const q=(x,v,k)=>f.point(u+x,y+v,d+k);
        b.quad(q(-.014,a,t),q(.014,a,t),q(.014,e,z),q(-.014,e,z),iron);
      }
      diamond(b,f,u,y+.553,.039,.085,d+.066,iron);
    }
  });
}

function patioTable(c,f,x,y,d){
  block(c.b,f,x-.451,x+.451,y+.715,y+.778,d-.331,d+.327,milk);
  for(const i of [-1,1]){
    const u=x+i*.716;
    block(c.b,f,u-.251,u+.251,y+.442,y+.502,d-.251,d+.251,milk);
    block(c.b,f,u+i*.189-.028,u+i*.189+.028,y+.626,y+.966,d-.232,d+.225,milk);
    for(const k of [-1,1])for(const j of [-1,1]){
      const t=u+k*.201;
      beam(c.b,f.point(t,y,d+j*.188),f.point(t,y+(k===i?.869:.442),d+j*.188),.045,.053,milk);
    }
    for(const j of [-1,1])beam(c.b,f.point(x+i*.33,y,d+j*.23),f.point(x+i*.33,y+.73,d+j*.23),.052,.047,milk);
  }
}

// Двухэтажный светлый дом у Набережной. На общем плане номер дома
// отсутствует. Его выступающая лестница и лоджия видны со стороны реки.
export function loggia(c,r,Y,f){
  const wall='#edda9d',green='#306555',shade='#43605b',h=6.718;
  const [,end,back,west]=solid(c,r,Y,h,wall,'b',.186,'#aba495');
  roof(c,end,f.length,h,2.767,shade,wall,green,{over:.446,out:.483,back:.474,seams:.488,rear:[r[0],r[3]]});
  for(const g of [f,west,back,end])boards(c,g,0,g.length,.191,h,wall,false,.158);
  const m=f.length*.5,W=6.115,d=2.669,a=m-W*.5,b=m+W*.5;
  for(const g of [end,west]){
    light(c,g,g.length/2,7.178,.81,1.465,1,3,milk);
    cooler(c,g,3.613,4.621);
    cooler(c,g,6.056,1.985);
  }
  for(const g of [f,back]){
    const windows=g===f?[2.531,12.712]:[2.957,7.806,12.689];
    for(const x of windows)for(const v of [1.496,4.857])light(c,g,x,v,2.109,1.383,3,3,milk);
  }
  for(const v of [2.201,5.516])cooler(c,f,a-.542,v);
  const lower=rectangle(f,a,b,-.091,d),g=panel(f,a,b,d),M=W/2;
  c.collision.insert([lower]);
  const top=arcSteps(c,g),deck=3.658;
  const p=g.point;
  const l=.831,rgt=W-l;
  block(c.b,g,0,W,-.608,deck,-d,.006,paint(wall));
  block(c.b,g,0,W,deck-.276,deck,-d,.041,paint('#e1dccc'));
  for(const x of [l/2,W-l/2]){
    block(c.b,g,x-l/2,x+l/2,-.606,deck,-d-.015,.058,milk);
    block(c.b,g,x-l/2,x+l/2,deck,6.798,-.421,.058,milk);
    block(c.b,g,x-l/2,x+l/2,deck,6.798,-d-.012,-d+.234,milk);
    block(c.b,g,x-l/2,x+l/2,6.019,6.798,-d-.012,.058,milk);
    boards(c,g,x-l/2,x+l/2,.077,6.739,milk,false,.16,.057);
  }
  block(c.b,g,0,W,6.456,6.845,-d,.061,milk);
  const crown=(t,y)=>p(l+(rgt-l)*t,y,.074);
  for(let j=0;j<4;j++){
    const heights=[6.009,6.188,6.265,6.188,6.009];
    c.b.quad(crown(j/4,heights[j]),crown((j+1)/4,heights[j+1]),crown((j+1)/4,6.477),crown(j/4,6.477),milk);
  }
  roof(c,g,7.612,6.824,2.613,green,wall,'#23564c',{over:.499,out:.473,back:.065,seams:.516});
  c.detail(n=>{
    for(let v=6.979;v<9.412;v+=.156){
      const s=M*(v-6.824)/2.613;
      plane(n,g,s,W-s,v,v+.016,.023,tone(wall,.626));
    }
  });

  // Глухая стенка снизу, остекление с веерной фрамугой и центральной дверью.
  plane(c.b,g,l,rgt,top,deck-.265,.022,milk);
  plane(c.b,g,l+.028,rgt-.028,top,top+.77,.033,paint(wall));
  const transom=top+2.039;
  const x1=M-.49,x2=M+.49;
  for(const [u,v] of [[l+.038,x1-.052],[x2+.052,rgt-.038]]){
    light(c,g,(u+v)*.5,top+.761,v-u,1.318,2,3,milk,.03);
    boards(c,g,u,v,top,top+.718,wall,false,.148,.034);
  }
  block(c.b,g,x1,x2,top,transom+.1,.03,.091,milk);
  plane(c.b,g,x1+.067,x2-.067,top+.745,transom-.026,.11,paint('#637975'));
  block(c.b,g,x2-.114,x2-.062,top+.816,top+1.055,.092,.182,iron);
  block(c.b,g,l,rgt,transom,transom+.081,.029,.136,milk);
  const arch=(t)=>p(l+(rgt-l)*t,transom+.069+.584*4*t*(1-t),.087);
  for(let i=0;i<16;i++){
    const q=i/16,v=(i+1)/16;
    c.b.quad(p(l+(rgt-l)*q,transom+.046,.085),p(l+(rgt-l)*v,transom+.046,.085),arch(v),arch(q),paint('#697d79'));
    beam(c.b,arch(q),arch(v),.052,.055,milk);
  }
  for(const x of [x1,x2])beam(c.b,p(x,transom,.107),arch((x-l)/(rgt-l)),.073,.082,milk);
  block(c.b,g,1.476,1.985,top+.204,top+.674,.071,.231,paint('#858e8d'));
  block(c.b,g,1.434,2.029,top+.666,top+.714,.078,.269,iron);

  for(const x of [m-1.547,m+1.551]){
    block(c.b,f,x-.44,x+.44,deck,deck+2.207,.027,.112,milk);
    plane(c.b,f,x-.353,x+.356,deck+.152,deck+2.139,.127,paint('#3b5053'));
  }
  const front=panel(f,a+l,b-l,d-.13);
  bentRail(c,front,deck,.012);
  for(const x of [a+.032,b-.032]){
    const face=wallFrame(point(f,x,0),point(f,x,d),Y);
    bentRail(c,face,deck,x<m?.033:-.033);
  }
  c.detail(batch=>patioTable({...c,b:batch},f,m,deck,1.164));

  lawn(c,f,-2.275,16.811,.019,8.288,'#939b61');
  const A=[-6678.5,-728.5],B=[-6656.11,-718.506];
  const edge=wallFrame(A,B,Y),q=(u,v=0)=>point(edge,u,v),wood='#978373';
  fence(c,A,q(11.849),1.412,'pickets',wood,{pitch:.175});
  fence(c,q(13.142),q(19.748),1.412,'pickets',wood,{pitch:.175});
  fence(c,q(23.943),B,1.412,'pickets',wood);
  fence(c,q(13.142),q(13.299,-1.217),1.384,'pickets',wood);
  fence(c,q(19.749),q(19.912,-2.105),1.374,'pickets',wood);
  fence(c,q(23.941),q(23.839,-2.121),1.386,'pickets',wood);
  path(c,edge,19.634,24.013,-11.82,6.102);
  path(c,edge,11.825,13.208,-2.571,6.402);
  apron(c,[point(f,m-.927,4.518),point(f,m+1.042,4.518),q(13.235,-2.496),q(11.869,-2.496)],'#b5a185',.05);
  const swing=panel(f,17.541,19.633,-5.816);
  for(const x of [0,swing.length]){
    const tip=swing.point(x,2.494,0);
    for(const z of [-.858,.851])beam(c.b,swing.point(x,rel(c,swing,x,z)-.118,z),tip,.091,.13,paint('#b5884a'));
    for(const z of [-.199,.19])beam(c.b,swing.point(x*.78+.218,.751,z),swing.point(x*.78+.218,2.479,0),.019,.027,iron);
  }
  beam(c.b,swing.point(-.119,2.49,0),swing.point(swing.length+.123,2.49,0),.126,.153,paint('#ad7c44'));
  block(c.b,swing,.115,swing.length-.108,.706,.778,-.233,.231,paint('#c09552'));
  block(c.b,swing,.117,swing.length-.109,.76,1.201,-.25,-.188,paint('#c09552'));
  obstacle(c,swing,0,swing.length,-.797,.798);
}

// Беседка у проезда со срубленными углами и широкими проёмами. Ставим
// её по тёмной крыше на снимках сверху, а столярку берём с улицы.
function gazebo(c){
  const x=-6876.04,z=-751.162,Y=c.at(x,z);
  const f=wallFrame([x+2.062,z-2.341],[x+2.062,z+2.341],Y);
  const w=f.length,D=4.124,wood=paint('#a05d33'),b=c.b,p=f.point;
  const floor=Math.max(...rectangle(f,.029,w-.029,-D,0).map(q=>c.at(...q)))-Y+.137;
  block(b,f,-.09,w+.068,floor-.548,floor,-D-.082,.078,paint('#846046'));
  // Полоса пола перед столом и короткий порог внутри проёма.
  c.collision.flight(panel(f,0,w,-.968),1.329,w-1.404,1.044,.31,floor,.1,1);
  const rails=[[0,w],[0,0],[w,w]];
  for(const x of [0,w])for(const d of [-D,0]){
    block(b,f,x-.156,x+.156,floor-.238,2.324,d-.159,d+.159,wood);
    obstacle(c,f,x-.146,x+.146,d-.144,d+.144);
  }
  for(const [x1,x2] of rails){
    const a=p(x1,floor+.396,-D),q=p(x2,floor+.396,x1===x2?0:-D);
    beam(b,a,q,.184,.815,wood);
    if(x1===x2)obstacle(c,f,x1-.088,x1+.088,-D,0);
    else obstacle(c,f,0,w,-D-.089,-D+.089);
  }
  // Открытое место с востока напротив дорожки.
  for(const x of [0,w])block(b,f,x===0?-.083:w-1.374,x===0?1.31:w+.089,floor,.917,-.088,.089,wood);
  obstacle(c,f,0,1.305,-.086,.088);
  obstacle(c,f,w-1.378,w,-.086,.088);
  block(b,f,-.155,w+.152,2.183,2.384,-.122,.123,wood);
  block(b,f,-.155,w+.152,2.183,2.384,-D-.122,-D+.123,wood);
  c.detail(g=>{
    for(let j=0;j<12;j++){
      const v=floor+.081+j*.177;
      const fill=j%2?paint('#a86638'):paint('#b9794a');
      for(const x of [0,w]){
        for(const d of [0,-D]){
          const stop=x===0?.595:w-.595,away=d===0?-.597:-D+.59;
          pipe(g,[p(x===0?-.191:w+.191,v,d),p(stop,v,d)],.094,fill,7,true);
          pipe(g,[p(x,v+.086,d===0?.187:-D-.187),p(x,v+.086,away)],.094,fill,7,true);
        }
      }
    }
    for(const x of [.984,w-.969]){
      beam(g,p(x,2.31,.003),p(x,1.811,.012),.018,.021,iron);
      block(g,f,x-.145,x+.145,1.66,1.818,-.132,.137,paint('#9c492c'));
      for(let k=-2;k<=2;k++)diamond(g,f,x+.072*k,1.816+.063*(k%2),.083,.08,.144,k%2?'#9b5f96':'#748844');
    }
  });
  roof(c,wallFrame(point(f,w,0),point(f,w,-D),Y),w,2.327,.876,'#695346',wood,'#b3784a',
    {over:.262,out:.315,back:.32,seams:1.079});
  block(b,f,w/2-.45,w/2+.45,floor+.748,floor+.822,-D+.891,-.985,paint('#ca8951'));
  block(b,f,w/2-.16,w/2+.16,floor,floor+.765,-D+.954,-1.054,wood);
  obstacle(c,f,w/2-.45,w/2+.45,-D+.891,-.985);
  for(const x of [1.163,w-1.163]){
    block(b,f,x-.162,x+.162,floor+.397,floor+.488,-D+.75,-.821,paint('#c0854e'));
    for(const d of [-D+1.118,-1.151])block(b,f,x-.135,x+.135,floor,floor+.4,d-.118,d+.118,wood);
    obstacle(c,f,x-.168,x+.168,-D+.753,-.815);
  }
}

// Набережная, 131. Летом 2013 у решётки стоял жилой вагончик. На
// более поздних ортофото вдоль решётки газон, дом стоит в глубине.
// У дома видны два длинных ската, отделка и проёмы реконструированы.
export function riverside(c,r,Y,f){
  const timber='#ba8c64',trim='#ede2ca',tile='#685255';
  const [,east,back,west]=solid(c,r,Y,3.617,timber,'b',.507,'#8f8277');
  roof(c,east,f.length,3.617,2.447,tile,'#bb9166','#513f39',{over:.466,out:.51,back:.458,seams:.773,rear:[r[0],r[3]]});
  for(const g of [f,east,back,west]){
    boards(c,g,0,g.length,.51,3.62,timber,false,.217);
    for(const x of [0,g.length-.116])block(c.b,g,x,x+.126,.47,3.592,-.013,.081,paint('#685046'));
  }
  for(const x of [2.287,5.076,7.833,10.537])light(c,f,x,1.143,1.547,1.597,2,1,trim);
  for(const x of [2.184,6.418,10.538])light(c,back,x,1.169,1.376,1.421,2,2,trim);
  for(const x of [1.813,6.43])light(c,west,x,1.267,1.42,1.427,2,3,trim);
  for(const x of [1.641,6.857])light(c,east,x,1.231,1.37,1.442,2,1,trim);
  for(const g of [west,east])light(c,g,4.257,4.071,1.289,1.062,2,3,trim);
  entry(c,east,4.137,.529,1.166,2.18,'#714c38',0,false,true);
  const hood=panel(east,2.865,5.482,1.972);
  roof(c,hood,2.063,2.857,.725,tile,timber,'#694e41',{over:.137,out:.117,back:.055});
  for(const x of [3.014,5.339]){
    block(c.b,east,x-.077,x+.077,rel(c,east,x,1.736)-.106,2.872,1.642,1.832,paint('#906643'));
    obstacle(c,east,x-.072,x+.072,1.646,1.831);
  }
  // Проезд от дороги огибает беседку с северной и западной стороны.
  lawn(c,f,-6.681,31.751,-13.723,24.055,'#8a9957');
  const A=[-6866.867,-731.051],B=[-6866.7,-771.1],D=[-6908.79,-770.725];
  const edge=wallFrame(A,B,0),q=(x,d=0)=>point(edge,x,d);
  for(const [u,v] of [[0,5.346],[6.642,28.825],[33.87,edge.length]]){
    fence(c,q(u),q(v),1.278,'cross',iron,{posts:2.56,pitch:.166});
  }
  fence(c,B,D,1.237,'cross',iron,{posts:2.579,pitch:.175});
  fence(c,q(28.825),q(28.37,2.288),1.267,'cross',iron);
  fence(c,q(33.87),q(34.335,2.317),1.267,'cross',iron);
  fence(c,q(5.346),q(5.128,1.151),1.226,'cross',iron);
  apron(c,[q(29.227,-8.45),q(33.423,-10.238),q(33.423,13.573),q(29.227,12.002)],'#baa985',.052);
  apron(c,[q(29.227,12.005),q(33.423,13.568),q(30.995,16.918),q(28.347,14.109)],'#b5a481',.051);
  apron(c,[q(28.348,14.108),q(30.992,16.912),q(11.825,16.999),q(11.906,13.807)],'#ad9e7e',.054);
  path(c,east,3.374,4.928,.859,5.37,'#b8a988');
  apron(c,[q(5.554,-1.301),q(6.614,-1.323),q(11.916,13.809),q(10.42,14.111)],'#ad9e82',.044);
  // Линия прохода от проезда к срубу беседки и к северной стороне дома.
  apron(c,[q(7.142,3.589),q(7.437,4.746),q(19.671,5.903),q(20.688,4.693)],'#afa382',.059);
  apron(c,[q(19.643,5.461),q(20.671,4.691),q(20.721,7.371),q(19.661,7.378)],'#afa382',.058);
  path(c,f,9.816,11.138,1.895,7.37,'#baa785');
  path(c,f,2.235,10.132,6.479,7.416,'#bda984');
  path(c,f,10.533,15.118,.042,1.532,'#b2a07d');
  path(c,f,10.321,11.591,.474,3.221,'#b6a07d');
  gazebo(c);
  bench(c,f,2.451,4.635,6.091,'#af7541');
}
