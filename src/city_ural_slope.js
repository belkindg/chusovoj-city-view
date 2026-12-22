// Западные склоны. Разновременные уличные съёмки и вид сверху.
import {block,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,metal,levels,solid,surface,steps,light,drain,plaque} from './newtown_forms.js';
import {point,rel,rect,slab,face,occupy,mat,track,wallLamp,panelDoor,garage,pitched,infill,shed,boards,corrugated,bush} from './city_ural_site.js';

export function gertsenSlope(c,r){
  // The west facade was still behind timber staging in 2013. The upper
  // walls and east gable were visible from three directions in 2025.
  const Y=levels(c.at,r).hi-.29,wall='#dfcdb9',top=5.633;
  const fs=solid(c,r,Y,top,wall,'plaster',.366,'#995d48'),f=fs[3],L=f.length;
  pitched(c,f,fs[1],top,[[0,top],[L*.516,9.682],[L,top]],'#594542','#e2dfd5',
    {tile:true,front:.447,back:.481,right:.453,left:.453,barge:'#755748'});
  for(const w of fs){
    const n=w.length;
    slab(c,w,-.012,n+.012,top-.07,top+.008,-.014,.093,'#baaa92');
    for(const a of [0,n-.3])for(let k=0;k<13;k++){
      const y=.523+k*.381;
      face(c,w,a,a+.302,y,y+.183,.018,'#c4ac98');
    }
  }
  for(const u of [3.38,8.985])light(c,f,u,3.606,1.792,1.402,2,3,'#6b5648');
  light(c,f,10.704,.915,1.191,1.356,2,4);
  for(const i of [0,2]){
    const w=fs[i];
    for(const u of [2.615,6.724])light(c,w,u,1.145,1.375,1.303,2,4);
    light(c,w,4.905,3.66,1.433,1.313,2,3);
    drain(c,w,.168,.03,top,paint('#806356'));
  }
  for(const u of [2.017,5.613,9.713])for(const y of [1.053,3.625])
    light(c,fs[1],u,y,1.342,1.325,2,u|0);
  for(const u of [5.417,6.189])light(c,fs[1],u,7.146,.468,.828,1,0,'#deddd4');

  const wing=rect(f,.165,6.576,0,1.877);
  occupy(c,wing);
  const g=solid(c,wing,Y,2.421,'#d1cbbb','brick',.369,'#ac684e'),w=g[0];
  shed(c,f,-.022,6.801,3.247,2.437,-.071,2.147,'#896051');
  for(const i of [1,3]){
    const side=g[i];
    infill(c,side,2.421,[[0,i===1?2.523:3.202],[side.length,i===1?3.202:2.523]],'#cec9b9','brick');
  }
  for(let j=0;j<3;j++)light(c,w,.9+j*1.208,1.704,1.098,.562,2,j+2,'#7c9f9e');
  slab(c,w,.211,4.072,2.298,2.416,.027,.142,'#766855');
  drain(c,w,w.length-.12,-.021,2.474);
  const u=8.117;
  panelDoor(c,f,u,.047,1.079,2.154,.011,'#5b4431');
  steps(c,f,u,.047,1.461,0,.686);
  wallLamp(c,f,u+.861,1.989);
  shed(c,f,6.876,9.099,2.802,2.531,.028,1.271,'#725143');
  track(c,point(f,u,1.021),point(f,u,3.748),1.186,'#ac9f86',.079);
  boards(c,[1369.1,1969.3],point(f,6.946,3.041),1.481,'#786859');
  boards(c,point(f,9.383,2.891),point(f,13.18,2.269),1.465,'#7a6a59');
  bush(c,point(f,2.278,2.592),.483,.834,'#64763a');
}

function bracePole(c,f,u,d){
  const y=rel(c,f,u,d);
  const p=(v,t=0)=>f.point(u+t-.083*v,y+v,d+.043*v);
  const wood=paint('#695643');
  beam(c.b,p(-.29),p(7.77),.179,.192,wood);
  beam(c.b,f.point(u+1.402,rel(c,f,u+1.402,d)-.23,d),p(6.85),.167,.174,paint('#8a7868'));
  beam(c.b,p(3.782,-.231),p(3.782,.92),.113,.136,wood);
  c.detail(b=>{
    for(const v of [5.656,6.861,7.366]){
      beam(b,p(v,-.681),p(v,.716),.085,.091,wood);
      for(const sign of [1,-1])beam(b,p(v,sign*.531),p(v+.17,sign*.531),.097,.095,paint('#434443'));
    }
    for(const v of [2.927,6.43,6.71])
      beam(b,p(v-.038,-.149),p(v+.038,.153),.19,.083,metal);
  });
}

export function pobeda(c,r){
  // The west wall is stepped around the old planked section. The long
  // southern pitch covers the garage, the ridge is north of mid-span.
  const Y=levels(c.at,r).hi-.732,low=2.943,wall='#e3dfd1';
  const fs=solid(c,r,Y,low,wall,'plaster',.096,'#87847a');
  const east=fs[0],f=fs[2],north=fs[4],L=east.length;
  const ridge=8.652,peak=7.543,knee=5.697;
  const profile=[[0,knee],[peak,ridge],[L,low]];
  // The upper storey runs on one uninterrupted line over the stepped
  // lower wall. Close the two soffits separately rather than taking the
  // ground-floor notch right up through the gable.
  const corner=[1178.29,1990],rear=wallFrame(r[2],corner,Y);
  pitched(c,east,rear,low,profile,'#754944','#dbd3c3',
    {barge:'#85614c',front:.438,back:.218,closeRear:false,right:.087});
  const westPeak=rear.length*(1-peak/L);
  infill(c,rear,low,[[0,low],[westPeak,ridge],[rear.length,knee]],'#d4b896','board');
  const cap=wallFrame(corner,r[0],Y);
  surface(c.plaster,cap,0,cap.length,low,knee,0,wall);
  c.polygon(c.b,[[r[2],r[3],r[4],r[5],corner]],Y+low,paint('#a48665'));
  c.polygon(c.b,[[r[5],r[6],r[0],corner]],Y+low-.011,paint('#a48665'));
  slab(c,rear,.02,rear.length,low-.069,low+.048,-.086,.055,'#a5815f');
  c.detail(b=>{
    for(let i=1;i<16;i++){
      const u=i*.963,depth=.141*u;
      block(b,rear,u-.054,u+.054,low-.157,low-.03,-depth,.022,paint('#997354'));
    }
  });
  for(const i of [0,2,4]){
    const side=fs[i];
    slab(c,side,0,side.length,low-.078,low+.037,-.011,.101,'#c0a98a');
  }
  for(const [w,u]of [[f,10.468],[f,13.202],[north,2.822]])light(c,w,u,.638,1.451,1.494,2,3);
  for(const u of [10.448,13.202,19.955])light(c,rear,u,4.287,1.331,1.392,2,1);
  for(const [u,y]of [[4.571,4.346],[12.148,4.346],[5.019,1.229],[12.112,1.229]])
    light(c,east,u,y,2.07,1.229,3,3);
  garage(c,f,2.24,-.082,3.711,2.412,'#8d8a80');
  mat(c,rect(f,.127,4.318,.112,6.952),'#ad9c83',.073,1.069);
  panelDoor(c,north,5.133,-.29,.958,2.129,.012,'#bcb8a7');
  steps(c,north,5.133,-.29,1.223,0,.581);
  wallLamp(c,north,4.291,1.741);
  track(c,point(north,5.133,.785),point(north,5.133,7.895),1.069,'#b6a98e',.076);
  for(const u of [.235,fs[1].length-.235])drain(c,fs[1],u,.069,low,paint('#e0ddd0'));
  const green='#16784e';
  const bend=[1185.6,2021];
  corrugated(c,[1202.51,2017.65],bend,1.677,green);
  corrugated(c,bend,[1183.56,2012.87],1.677,green);
  corrugated(c,[1182.59,2008.97],[1178.49,1992.59],1.677,green);
  corrugated(c,[1177.91,1990.26],[1177.79,1989.77],1.677,green);
  for(const u of [.212,4.202]){
    const a=point(f,u,3.348+.019*u),b=point(f,u,1.434);
    corrugated(c,a,b,1.636,green);
  }
  bracePole(c,f,-4.767,4.145);
  bush(c,point(f,7.649,4.146),.544,1.369,'#647838');
  bush(c,point(f,7.225,4.101),.372,.863,'#708649');
}

function dish(c,f,u,y,d){
  const dark=paint('#555c5d');
  c.detail(b=>{
    const p=(x,h,v)=>f.point(u+x,y+h,d+v-.34*h);
    const edge=i=>p(.341*Math.cos(i*Math.PI/8),.365*Math.sin(i*Math.PI/8),.352);
    for(let i=0;i<16;i++)b.face(p(0,0,.249),edge(i),edge(i+1),paint('#b2b9b5'));
    beam(b,p(0,0,.244),p(0,-.546,0),.038,.045,dark);
    beam(b,p(0,-.296,.323),p(.112,-.132,.798),.031,.031,dark);
    beam(b,p(.112,-.132,.77),p(.112,-.099,.867),.078,.081,dark);
  });
}

export function metalSquare(c,r){
  const Y=levels(c.at,r).hi-.116,low=3.094,wall='#d2caba';
  const fs=solid(c,r,Y,low,wall,'brick',.518,'#a57c66'),f=fs[1],L=f.length;
  // The broken east slope on the July 2013 photograph now has a bright
  // continuous outline from above. The boarded gable and apron survive
  // in this reconstruction as seen at street level.
  pitched(c,f,fs[3],low,[[0,low],[1.037,5.555],[7.143,7.238],[L,low]],'#a1a6a4','#97806a',
    {front:.399,back:.357,left:.303,right:.335,mat:'board',barge:'#756252'});
  const beamLine=(u,v,y,d)=>f.point(u,y+v,d);
  face(c,f,6.014,L,.489,low,.014,'#ab7657');
  c.detail(b=>{
    for(let j=0;j<8;j++){
      const u=6.014+(L-6.014)*j/8,a=j%2?.401:0,r=j%2?0:.401;
      for(let k=0;k<19;k++){
        const y=.486+k*.129;
        const l=Math.min(low-.011,y+a),q=Math.min(low-.011,y+r);
        if(l>=low-.011&&q>=low-.011)continue;
        const e=u+(L-6.014)/8;
        b.quad(beamLine(u,0,l,.029),beamLine(e,0,q,.029),beamLine(e,0,Math.min(low,q+.118),.029),
          beamLine(u,0,Math.min(low,l+.118),.029),tone('#b88760',[1,.83,.945,.921][(k+j)%4]));
      }
    }
  });
  for(const u of [3.119,9.229]){
    const col=u>6?'#835a43':'#704934';
    face(c,f,u-.927,u+.927,.862,2.779,.043,col);
    light(c,f,u,.979,1.617,1.625,2,u|0,'#906648',.05,true);
    slab(c,f,u-.996,u+.996,2.702,2.802,.011,.163,'#6c4e3e');
  }
  shed(c,f,.171,L+.102,3.341,3.019,.04,.697,'#936d57');
  for(const [a,b]of [[.94,1.91],[2.627,4.373],[5.071,5.615],[7.123,7.684],[9.16,10.081]])
    shed(c,f,a,b,3.353,3.031,.04,.697,'#a5947d');
  const u=7.154;
  face(c,f,u-.409,u+.409,3.456,4.768,.04,'#302c29');
  light(c,f,u,4.779,2.514,.839,8,0,'#8a7157',.013,true);
  for(const x of [u-.386,u+.386])slab(c,f,x-.038,x+.038,3.411,4.855,.018,.116,'#7e6044');
  dish(c,f,u-.17,4.952,.075);
  plaque(c,f,.95,2.632,.087,'11',.403,.285,'#49737d');
  const w=fs[0];
  panelDoor(c,w,4.763,.255,1.081,2.131,.021,'#67503c');
  steps(c,w,4.763,.255,1.522,0,.781);
  shed(c,w,3.866,5.654,2.809,2.524,.018,1.055,'#7e6756');
  track(c,point(w,4.763,1.129),point(w,w.length+2.213,2.216),1.237,'#a18d70',.074);
  for(const u of [2.734,6.661])light(c,fs[2],u,1.078,1.329,1.281,2,2,'#846447',0,true);
  light(c,fs[3],5.47,1.121,1.329,1.277,2,0,'#86674a');
  slab(c,w,6.116,6.689,5.825,7.565,-6.776,-6.28,'#927562');
  slab(c,w,6.077,6.738,7.519,7.652,-6.809,-6.241,'#68594d');
  boards(c,[943.5,1640.8],point(f,.114,2.448),1.078,'#887559',.058,.163,.069);
  bush(c,point(f,9.697,1.629),.618,1.069,'#5a6e35');
  bush(c,point(f,10.926,1.581),.837,1.472,'#5a743c');
}

// Уральская, 18. На старой панораме провалена крыша. На более поздних
// снимках видны кусты и светлые обломки. Проход через середину свободный.
export function uralskayaRemains(c,r){
  const f=wallFrame(r[1],r[2],0),p=(u,d,h=0)=>f.point(u,rel(c,f,u,d)+h,d);
  const patch=rect(f,.36,6.95,-9.197,-.259);
  mat(c,patch,'#888669',.044,.974);
  for(const [a,b,d,h,n]of [[.16,.72,-7.552,-1.188,3],[.19,2.637,-.865,-.264,4],
    [4.289,6.784,-.931,-.323,2],[6.391,6.882,-8.896,-4.55,3],[1.813,6.882,-9.506,-8.877,2]]){
    const across=b-a>h-d;
    const start=across?[a,(d+h)/2]:[(a+b)/2,d],end=across?[b,(d+h)/2]:[(a+b)/2,h];
    const side=wallFrame(point(f,...start),point(f,...end),0),l=side.length;
    const bottom=Math.min(rel(c,side,0),rel(c,side,l))-.251,top=Math.max(rel(c,side,0),rel(c,side,l))+.137;
    slab(c,side,0,l,bottom,top,-.206,.206,'#888075');
    for(let i=0;i<n;i++){
      const y=top+.093+i*.174,u=i===n-1?.179:-.039;
      beam(c.b,side.point(u,y),side.point(l-u,y-(i===n-1?.08:0)),.204,.179,
        paint(['#674732','#574231','#735540','#624637'][i]));
    }
    occupy(c,rect(f,a,b,d,h));
  }
  const plank=paint('#77634c');
  for(const [a,d,b,q,y]of [[2.158,-.628,2.887,-3.851,.947],[.551,-4.421,2.181,-6.079,.713],
    [4.926,-8.955,4.277,-6.172,.612],[6.651,-7.943,4.741,-4.157,.889]]){
    beam(c.b,p(a,d,y),p(b,q,.141),.148,.136,plank);
  }
  for(let j=0;j<8;j++){
    const a=.497+j*.256,d=-1.225+.201*Math.sin(j);
    const height=.625-.17*j/8;
    c.b.quad(p(a,d,height),p(a+.241,d,height),p(a+.963,d-2.621,.107),p(a+.715,d-2.602,.119),
      paint(['#817265','#9a8c78','#796b59'][j%3]));
  }
  for(const [u,d,h]of [[.873,-.063,1.292],[1.699,-.092,1.132],[2.117,-2.394,.652],
    [6.69,-.713,1.938],[6.661,-2.373,1.385],[5.239,-4.566,.928],[.33,-4.741,1.392],
    [4.511,-8.033,2.206],[6.142,-8.837,2.596],[1.325,-8.636,1.095],[-.769,-2.63,1.561],
    [1.183,-5.844,1.362],[.667,-7.337,1.786],[2.213,-8.437,1.145],[4.98,-6.643,1.431],
    [2.374,1.403,.789],[4.665,1.798,.724],[6.393,1.138,1.636],[5.282,-2.619,.667]])
    bush(c,point(f,u,d),.483+.271*h,h,h>1.2?'#516831':'#697737');
  const fence=wallFrame([1193.5,1734.7],[1181.43,1746.05],0);
  for(const [l,r,drop]of [[0,4.84,.189],[7.769,fence.length,.846]]){
    const q=(u,h)=>fence.point(u,rel(c,fence,u)+h);
    const fall=u=>drop*(u-l)/(r-l);
    for(const y of [.27,.878])beam(c.b,q(l,y),q(r,y-drop),.071,.067,plank);
    for(let i=0;i<(r-l)/.179-1;i++){
      const u=l+i*.179;
      if(i%9===5)continue;
      const v=u+.129,t=.025*Math.sin(i*2.245)+fall(u)*.514,h=1.183-.913*fall(u)+.062*Math.sin(i*.9);
      c.b.quad(q(u,-.048),q(v,-.048),q(v+t,h),q(u+t,h),tone('#96826d',1-.053*(i%5)));
    }
    for(const u of [l,r])beam(c.b,q(u,-.195),q(u,1.184-fall(u)),.109,.094,plank);
  }
  c.detail(b=>{
    for(let j=0;j<33;j++){
      const a=(j%2?.956:4.643)+1.814*((j*17)%31)/31,d=-.679-7.726*((j*21)%37)/37;
      const q=p(a,d,.089),v=p(a+.26,d-.039,.137),r=p(a+.087,d+.209,.066);
      const ink=paint(['#baa890','#9a755e','#936751','#887d6f'][j%4]);
      b.face(q,v,r,ink);b.face(q,r,p(a,d,.013),tone(ink,.78));
      if(j%5===0)beam(b,q,p(a-.594,d+.683,.083),.093,.041,paint('#a19581'));
    }
    const scatter=j=>{const v=Math.sin(j*12.3687+83.172)*41653.42;return v-Math.floor(v)};
    for(let j=0;j<229;j++){
      const u=-.979+9.42*scatter(j),d=-9.716+12.57*scatter(j+517);
      if(u>2.648&&u<4.36&&d>-.531)continue;
      const h=.235+(j%7)*.075;
      const ink=paint(j%5?'#7b8141':'#9a8c56');
      b.face(p(u-.083,d,-.033),p(u+.098,d,.021),p(u+.083,d-.117,h),ink);
      b.face(p(u,d-.104,-.029),p(u,d+.12,.024),p(u-.112,d+.088,h*.94),ink);
    }
  });
}
