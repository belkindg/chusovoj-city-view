import {beam} from './plant.js';
import {plane} from './architecture.js';
import {solid,levels,light,entry,paint,tone,metal,trim,drain,zinc} from './newtown_forms.js';
import {point,rect,rel,occupy,slab,face,fence,mat,bush,patch,tree,roof,metalRoof,garage} from './city_roza_site.js';

// Two different houses appear in the same view down the track. The
// northwest corner of the rendered house has two recessed balcony fronts.
function rail(c,f,l,r,y,d){
  const ink=paint('#453831'),n=Math.ceil((r-l)/.774);
  for(const h of [.108,.913])slab(c,f,l,r,y+h,y+h+.046,d-.022,d+.022,ink);
  for(let i=0;i<=n;i++){
    const u=l+(r-l)*i/n;
    slab(c,f,u-.026,u+.026,y,y+.93,d-.025,d+.025,ink);
    if(i===n)continue;
    const step=(r-l)/n;
    c.detail(batch=>{
      const v=(x,t)=>f.point(u+x*step,y+t,d);
      for(const [a,b]of [[0,.5],[.5,1]]){
        beam(batch,v(a,.16),v(b,.864),.022,.02,ink);
        beam(batch,v(a,.864),v(b,.16),.022,.02,ink);
      }
    });
  }
}

function corner(c,g){
  const stucco='#74695e',iron=paint('#59443a');
  for(const [i,y]of [.953,3.999].entries()){
    slab(c,g,-.047,3.114,y-.226,y,.006,1.476,'#9f9482');
    face(c,g,.123,2.992,y+.03,y+2.784,.018,'#5b534d');
    slab(c,g,.696,1.713,y,y+2.22,.021,.07,'#49342b');
    face(c,g,.79,1.618,y+.83,y+2.128,.084,'#33464d');
    light(c,g,2.29,y+1.001,.899,1.194,1,i,iron,.024);
    rail(c,g,.039,3.017,y,1.439);
    for(const h of [.15,.935])slab(c,g,.018,.064,y+h,y+h+.05,0,1.46,iron);
    for(let d=.13;d<1.443;d+=.186)slab(c,g,.026,.049,y+.039,y+.963,d,d+.026,iron);
  }
  slab(c,g,-.073,.108,-.692,6.771,-.021,.181,stucco);
  slab(c,g,2.98,3.182,-.788,7.175,-.031,1.451,stucco);
  slab(c,g,.018,3.046,-.762,.784,.025,1.411,'#574f45');
  metalRoof(c,g.point(-.22,6.32,1.693),g.point(-.22,6.32,-.063),
    g.point(3.316,7.311,1.693),g.point(3.316,7.311,-.063),'#77776e');
  occupy(c,rect(g,0,3.187,.003,1.443));
}

// The side lane climbs southwest between the houses. Render the tire marks
// directly on the terrain, leaving both the street junction and the lane open.
function hillsideLane(c,g){
  const p=(u,d)=>point(g,u,d);
  const section=(a,b,x,z,wa,wb,depth,color)=>mat(c,[p(a-wa,b),p(a+wa,b),p(x+wb,z),p(x-wb,z)],color,depth,1.03);
  const line=[[15.04,11.21,2.56],[15.261,7.49,1.77],[15.19,1.07,1.771],[15.062,-6.81,1.783],
    [14.64,-13.13,1.691],[13.82,-19.02,1.634],[13.492,-24.317,1.62],[12.397,-33.325,1.713]];
  for(let j=1;j<line.length;j++){
    const [a,b,wa]=line[j-1],[u,d,wb]=line[j];
    section(a,b,u,d,wa,wb,.082,'#978665');
    for(const o of [-.821,.821])section(a+o,b,u+o,d,.292,.292,.112,'#b7a484');
  }
}

export function balconyHouse(c,ring){
  const Y=levels(c.at,ring).hi-.311;
  const fs=solid(c,ring,Y,6.371,'#95897a','plaster',.821,'#6f665b');
  const [g,south,back,north]=fs,p=(u,d)=>point(g,u,d);
  roof(c,g,back,6.371,3.656,'#9c9b93','#9b9181');
  corner(c,g);
  for(let floor=0;floor<2;floor++){
    const y=1.832+floor*3.032;
    for(const u of [5.668,9.427])light(c,g,u,y,1.737,1.258,2,floor+1,'#604c3f');
    for(const u of [3.29,8.67])light(c,north,u,y,1.487,1.331,2,1,'#604c3f');
    for(const u of [2.483,6.235,9.992])light(c,back,u,y,1.456,1.264,2,4,'#796151');
    light(c,south,8.336,y,1.637,1.302,2,1,'#6e594c');
  }
  entry(c,g,7.615,.786,1.045,2.158,'#554037',0,true,true);
  for(const u of [4.664,10.502])light(c,g,u,.102,.821,.427,1,0,'#67594e');
  for(const wall of [g,back])for(const u of [.153,wall.length-.157])
    slab(c,wall,u-.075,u+.075,.812,6.352,.004,.044,'#8b7e70');
  drain(c,south,.287,-.19,6.328,zinc);
  drain(c,north,.386,.31,6.333,zinc);
  hillsideLane(c,g);
  const edge=u=>p(u,9.076-.0412*u);
  for(const u of [-6.89,-4.46,-2.22,.12,2.244,4.664,6.717,8.534,10.586,12.223]){
    const d=9.079-.0412*u,y=rel(c,g,u,d);
    slab(c,g,u-.048,u+.048,y-.11,y+1.629,d-.047,d+.046,'#705342');
  }
  mat(c,[edge(6.826),edge(8.393),p(8.452,2.11),p(6.769,2.11)],'#917754',.073,.88);
  for(const [u,d,r,h]of [[-.836,5.034,1.53,5.09],[4.113,3.92,1.112,3.834],
    [10.632,3.74,1.967,5.2],[5.351,7.638,1.839,3.942],[-3.553,4.988,2.391,3.077],
    [.519,6.823,1.308,2.282],[11.437,7.19,1.731,3.247]])
    bush(c,p(u,d),r,h,'#52672d');
  for(const [u,d,w,h]of [[-1.137,3.05,1.617,7.43],[4.692,4.838,1.501,7.445],[9.878,5.842,2.422,7.85],[-3.77,1.344,2.432,7.924]])
    tree(c,p(u,d),w,h,'#647738');
  patch(c,g,-4.874,6.338,3.077,9.696,162,1.066,'#75843e','#d7be8b');
  patch(c,g,8.987,12.798,1.743,8.344,83,.937,'#778636');
}

function courses(c,f,lo,top){
  c.detail(batch=>{
    const col=paint('#aba190');
    for(let i=0,y=lo;y<top-.014;i++,y+=.164){
      const h=Math.min(y+.164,top);
      plane(batch,f,0,f.length,y,y+.009,.009,col);
      for(let u=i%2?.188:.376;u<f.length-.019;u+=.376)
        plane(batch,f,u,u+.009,y,h,.009,col);
    }
  });
}

// The central part of the front is now covered by climbing plants. Leave
// narrow breaks in the foliage around the windows and the stair canopy.
function creepers(c,g){
  const patch=(l,r,y,h)=>{
    const n=Math.ceil((r-l)/.64);
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,v=l+(r-l)*(i+1)/n;
      const start=y+.201*Math.cos(i*6.84),end=h-.168*Math.sin(i*4.27);
      face(c,g,x-.04,v+.042,start,end,.085,i%2?'#344f29':'#384c24');
      c.detail(batch=>{
        for(let j=0;j<13;j++){
          const u=x+(v-x)*(.5+.4*Math.sin(i*6.23+j*1.84)),mid=start+(end-start)*j/12;
          const p=(a,b,d)=>g.point(u+a,mid+b,d);
          const ink=tone('#45612b',.63+.139*((i+j)%5));
          batch.face(p(-.342,.143,.086),p(.316,.174,.087),p(-.026,-.275,.142),ink);
          batch.face(p(-.257,-.079,.087),p(.252,-.151,.087),p(.094,.259,.198),ink);
        }
      });
    }
  };
  patch(.041,5.723,3.714,5.188);
  patch(3.276,5.962,.416,3.988);
  patch(.018,.607,.829,4.449);
  patch(5.317,6.782,1.786,2.728);
}

export function brickHouse(c,ring){
  const Y=levels(c.at,ring).hi-.329,eave=5.45;
  const [g,south,back,north]=solid(c,ring,Y,eave,'#d2c8b4','plaster',1.768,'#5b5149');
  const p=(u,d)=>point(g,u,d);
  for(const wall of [g,south,back,north])courses(c,wall,1.767,eave);
  // White brick courses, red brick bands and narrow northern buttresses.
  for(const h of [1.805,2.948,3.209,4.206])face(c,g,.051,g.length-.052,h,h+.097,.021,'#ab7457');
  for(let x=.247;x<g.length-.199;x+=.52)face(c,g,x,x+.17,4.041,4.211,.026,'#ad765b');
  for(const u of [.154,3.877,7.878,north.length-.16]){
    slab(c,north,u-.132,u+.132,-.56,eave,.003,.139,'#cec4b1');
    slab(c,north,u-.132,u+.133,-.66,1.803,.016,.151,'#66584d');
  }
  roof(c,g,back,eave,3.579,'#874739','#776859',2.473,true);
  slab(c,g,-.16,g.length+.16,eave-.16,eave+.074,-.056,.27,'#604333');
  for(let u=.07;u<g.length-.074;u+=.153)face(c,g,u,u+.129,eave+.066,eave+.518,.036,'#786959');
  light(c,g,5.509,6.078,1.878,1.536,3,2,trim,.041,true);
  for(const dx of [-.84,.84])beam(c.b,g.point(5.51+dx,7.449,.163),g.point(5.51,6.825,.163),.039,.036,trim);
  light(c,g,8.938,2.943,2.107,1.472,3,5,trim,.026);
  light(c,g,6.271,2.943,1.376,1.459,2,6,trim,.029);
  for(const u of [1.457,3.301])light(c,g,u,3.943,.714,.593,2,0,'#b1b4a7',.02);
  for(const u of [2.22,6.841,9.638])light(c,back,u,2.848,1.461,1.409,2,3);
  for(const u of [3.17,8.72])light(c,south,u,2.751,1.587,1.531,2,4);
  garage(c,g,7.487,10.64,1.876,'#948b7b');
  entry(c,g,1.998,1.387,1.14,2.138,'#50352c',0,false,true);
  const left=.71,right=3.302,roofY=3.842;
  for(const x of [left,right]){
    const y=rel(c,g,x,1.967);
    slab(c,g,x-.114,x+.114,y-.16,roofY,1.946,2.128,'#583e32');
    slab(c,g,x-.168,x+.168,y-.19,.141,1.89,2.173,'#685447');
  }
  for(const u of [left-.259,right+.259])
    metalRoof(c,g.point(u,roofY,2.388),g.point(u,roofY,-.068),g.point(2.007,4.551,2.388),g.point(2.007,4.551,-.068),'#66382e');
  c.b.face(g.point(left-.213,roofY,2.344),g.point(right+.213,roofY,2.344),g.point(2.007,4.51,2.344),paint('#5b3a2c'));
  creepers(c,g);
  drain(c,south,10.712,.211,eave,metal);
  const dish=g.point(11.17,4.306,.312),edge=i=>g.point(11.17+.329*Math.sin(i*Math.PI/6),4.306+.349*Math.cos(i*Math.PI/6),.412);
  for(let j=0;j<12;j++)c.b.face(dish,edge(j),edge(j+1),tone('#a79e8b',.772+j*.019));
  beam(c.b,g.point(10.921,3.965,.048),dish,.083,.082,metal);
  beam(c.b,dish,g.point(11.12,4.196,.672),.046,.044,metal);

  const line=u=>p(u,8.319-.07093*u);
  fence(c,line(-1.164),line(1.092),1.994,'#744237','sheet');
  fence(c,line(2.887),line(7.956),1.98,'#754236','sheet');
  fence(c,line(7.956),[1742.1,1822.4],1.794,'#83745e');
  mat(c,[p(1.122,11.71),p(2.988,11.632),p(2.891,3.774),p(1.081,3.774)],'#b29e85',.079,1.02);
  mat(c,rect(g,7.236,10.792,.166,6.831),'#8d7760',.065,1.069);
  for(const [u,d,w,h]of [[4.052,4.198,1.089,1.734],[5.892,4.533,1.138,1.963],[.169,3.695,.893,1.323],
    [11.536,5.528,1.268,2.572],[15.799,6.491,1.317,2.877],[9.109,7.216,1.39,2.387]])
    bush(c,p(u,d),w,h,'#48612b');
  tree(c,p(8.371,8.104),2.148,7.768,'#5e7432');
  tree(c,p(14.01,6.599),2.191,7.974,'#74833e');
  tree(c,p(-.962,-9.732),1.626,8.963,'#516827');
  patch(c,g,-1.19,.041,-8.219,3.483,37,.658,'#6a7d37');
  patch(c,g,4.157,7.874,2.147,6.881,63,.996,'#5c7b35','#bd7382');
  patch(c,g,8.293,17.746,7.917,8.988,65,.664,'#6d8937');
}
