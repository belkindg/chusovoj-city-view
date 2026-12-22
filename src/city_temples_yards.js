// Surveyed outer fences remain on their OSM lines, with real gaps for
// pedestrians and vehicles. Ground and lamps follow the local slope.
import {wallFrame,block} from './architecture.js';
import {beam,shell,disc,dome} from './plant.js';
import {paint as C,pad,xz,rect} from './newtown_forms.js';
import {site,cross,bell,taper,onion,snow,pine,blue,edge,cream,gold,brick,cobble} from './city_temples_parts.js';

const paleBlue=C('#b9ced1'),metal=C('#403d37'),galvanized=C('#929da1'),creamBrick=C('#e4bd8b'),
   curb=C('#ded9c7'),stone=C('#aba190'),slate=C('#8b8c86'),soil=C('#6c5843'),
   emerald=C('#5e813b'),thyme=C('#7e984a'),picket=C('#d9e7ec'),red=C('#b25942'),
   flowers=['#cc4642','#f5e2b0','#f7a32b','#ec6c61','#c889a8'].map(C);
const add=([x,y,z],h)=>[x,y+h,z];
function line(c,a,b,w,col,y=.104){
  const f=wallFrame(a,b,0),l=f.length;
  pad(c,[f.point(0,0,-w/2),f.point(l,0,-w/2),f.point(l,0,w/2),f.point(0,0,w/2)].map(xz),col,y);
}
function fence(c,a,b,mode){
  const f=wallFrame(a,b,0),l=f.length,iron=mode==='iron';
  const width=iron?.137:.081;
  c.collision.insert([[f.point(0,0,width),f.point(l,0,width),f.point(l,0,-width),f.point(0,0,-width)].map(xz)]);
  const p=(x,h,d=0)=>{
    const [u,,v]=f.point(x,0,d);
    return [u,c.at(u,v)+h,v];
  };
  const N=Math.max(1,Math.round(l/(iron?4.18:2.71)));
  for(let i=0;i<N;i++){
    const lo=l*i/N,hi=l*(i+1)/N;
    if(iron){
      beam(c.b,p(lo,.118),p(hi,.118),.296,.476,brick);
      beam(c.b,p(lo,.363),p(hi,.363),.337,.058,curb);
      for(const h of [.492,1.621])beam(c.b,p(lo,h),p(hi,h),.063,.061,metal);
    }else for(const h of [.387,1.128])beam(c.b,p(lo,h),p(hi,h),.067,.096,picket);
    const n=Math.round((hi-lo)/(iron?.207:.194));
    for(let j=0;j<n;j++){
      const x=lo+(hi-lo)*(j+.5)/n;
      const strip=(u,h)=>p(x+u,h);
      if(iron){
        c.b.quad(strip(-.018,.412),strip(.018,.412),strip(.018,1.744),strip(-.018,1.744),metal);
        if(j%4===1)c.detail(q=>{
          const diamond=(u,y)=>strip(u,y+.886);
          for(const s of [-1,1])for(const k of [-1,1])beam(q,diamond(0,s*.216),diamond(k*.181,0),.023,.031,metal);
        });
      }else{
        const b0=strip(-.055,1.466),b1=strip(.055,1.466);
        c.b.quad(strip(-.055,.056),strip(.055,.056),b1,b0,j%2? snow:picket);
        c.b.face(b0,b1,strip(0,1.574),picket);
      }
    }
    if(!iron)beam(c.b,p(lo,-.096),p(lo,1.57),.106,.107,blue);
  }
  if(iron)for(let i=0;i<=N;i++)pier(c,xz(p(l*i/N,0)),i%3===0);
}
function pier(c,[x,z],light=false,tall=1.749){
  const f=wallFrame([x,z],[x+1,z],c.at(x,z)),w=.226;
  block(c.brick,f,-w,w,-.258,tall,-w,w,brick);
  for(const h of [.265,.431,1.317,1.44])block(c.b,f,-w-.006,w+.006,h,h+.067,-w-.006,w+.006,creamBrick);
  block(c.b,f,-w-.052,w+.052,tall-.03,tall+.049,-w-.052,w+.052,galvanized);
  const p=f.point(0,tall+(light?.191:.319),0);
  const corner=i=>f.point((i===0||i===3?1:-1)*.286,tall+.03,i<2?-.286:.286);
  for(let i=0;i<4;i++)c.b.face(corner(i),corner((i+1)%4),p,galvanized);
  if(light){
    shell(c.b,x,z,p[1]-.035,p[1]+.116,.058,.137,snow,8);
    dome(c.b,x,z,p[1]+.116,.137,.139,snow,8);
  }
}
function archGate(c,a,b,iron){
  const f=wallFrame(a,b,Math.max(c.at(...a),c.at(...b))),mid=f.length/2;
  for(const u of [0,f.length]){
    const w=iron?.224:.063,tone=iron?brick:snow;
    block(c.b,f,u-w,u+w,-.42,2.214,-w,w,tone);
    const [x,y,z]=f.point(u,2.291);
    shell(c.b,x,z,y-.1,y+.05,.079,.097,iron?galvanized:gold,8);
    dome(c.b,x,z,y+.063,iron?.131:.096,.149,iron?snow:gold,9);
  }
  const arch=(t,d)=>f.point(mid-mid*Math.cos(t),2.021+Math.sin(t)*.493+(iron?0:.186*Math.pow(Math.sin(t),19)),d);
  for(let i=0;i<18;i++){
    const t=i*Math.PI/18,v=t+Math.PI/18;
    beam(c.b,arch(t,0),arch(v,0),iron?.425:.123,iron?.236:.129,iron?brick:snow);
    if(iron)beam(c.b,add(arch(t,0),.131),add(arch(v,0),.131),.482,.061,galvanized);
  }
  if(!iron){
    cross(c.b,(a,h)=>f.point(mid+a,2.721+h),.316,gold,.144);
    // One slender diagonal lattice leaf, turned open away from the walk.
    const g=(i,h)=>f.point(.083*i,.04+h,-1.021*i);
    for(let i=0;i<2;i++)beam(c.b,g(i,0),g(i,1.997),.059,.06,edge);
    for(const h of [0,1,1.992])beam(c.b,g(0,h),g(1,h),.059,.06,edge);
    c.detail(n=>{
      for(let y=0;y<1.98;y+=.5)for(let x=0;x<.991;x+=.25){
        beam(n,g(x,y),g(x+.25,y+.5),.018,.019,edge);
        beam(n,g(x+.25,y),g(x,y+.5),.018,.019,edge);
      }
    });
  }
}
function flowersAlong(c,a,b,width,raised=false){
  const f=wallFrame(a,b,0),length=f.length;
  const pos=(s,v,h)=>{
    const [x,,z]=f.point(s,0,v);
    return [x,c.at(x,z)+h,z];
  };
  line(c,a,b,width,soil,.126);
  if(raised)for(const k of [-1,1]){
    const count=Math.ceil(length/1.74);
    for(let i=0;i<count;i++){
      const p=(j,h)=>pos(length*j/count,k*width/2,h);
      beam(c.b,p(i,.257),p(i+1,.257),.224,.539,brick);
      beam(c.b,p(i,.537),p(i+1,.537),.272,.083,C('#efd166'));
      if(i%2===0){
        beam(c.b,p(i+.5,.157),p(i+.5,.416),.237,.135,creamBrick);
        beam(c.b,p(i+.37,.293),p(i+.63,.293),.24,.083,creamBrick);
      }
    }
  }
  c.detail(n=>{
    const v=Math.floor(length/.373);
    for(let i=0;i<v;i++){
      const [x,y,z]=pos((i+.5)*length/v,Math.sin(2.37*i)*width*.237,raised?.467:.134);
      const h=.196+.099*(.5+.5*Math.sin(i*1.72));
      shell(n,x,z,y-.077,y+h,.211,.229,i%3?emerald:thyme,5);
      shell(n,x,z,y+h,y+h+.066,.227,.047,emerald,5);
      for(let i1=0;i1<2;i1++){
        const color=flowers[(i+i1*2)%flowers.length];
        shell(n,x+i1*.178-.08,z+.091*Math.sin(i*1.31),y+h+.055,y+h+.173,.087,.043,color,5);
      }
    }
  });
}

function gateLeaf(c,a,b){
  const f=wallFrame(a,b,c.at(...a)),l=f.length;
  const P=(x,h)=>f.point(x,h+.441*Math.pow(x/l,1.278));
  for(const x of [0,l])beam(c.b,f.point(x,.15),P(x,1.864),.064,.065,metal);
  for(const h of [.136,.44])beam(c.b,f.point(0,h),f.point(l,h),.057,.061,metal);
  for(let i=0;i<12;i++){
    const u=l*i/12;
    beam(c.b,P(u,1.658),P(u+l/12,1.658),.047,.044,metal);
    beam(c.b,f.point(u,.228),P(u,1.849),.032,.033,metal);
  }
  cross(c.b,(u,y)=>f.point(l/2+u,.643+y),.549,metal);
  c.collision.insert([[f.point(0,0,-.05),f.point(l,0,-.05),f.point(l,0,.05),f.point(0,0,.05)].map(xz)]);
}

function gardenCross(c,x,z,small=false){
  const y=c.at(x,z)+.164;
  const f=wallFrame([x,z],[x-.441,z-.897],y);
  if(small){
    shell(c.b,x,z,y-.249,y+.083,.781,.738,cobble,10);
    disc(c.b,x,z,y+.087,.737,curb,10);
    cross(c.b,(u,h)=>f.point(u,h+.076),.963,metal,.113);
  }else{
    for(const [w,a,h]of [[1.058,-.367,.18],[.916,.18,.31],[.751,.31,.763]])block(c.stone,f,-w,w,a,h,-w*.66,w*.66,curb);
    const m=(u,h,d)=>f.point(u,h+.72,d);
    for(const [j,col]of [[0,cobble],[.03,cream]])cross(c.b,(u,h)=>m(u,h,j),1.543,col,.143-j);
    for(const [d,col]of [[.137,metal],[.158,edge]]){
      const p=t=>m(.202*Math.cos(t),1.812+.264*Math.sin(t),d);
      for(let i=0;i<14;i++)c.b.face(m(0,1.812,d),p(i*Math.PI/7),p((i+1)*Math.PI/7),col);
    }
  }
  const r=small?.727:1.019;
  c.collision.insert([[[x-r,z-r*.65],[x+r,z-r*.65],[x+r,z+r*.65],[x-r,z+r*.65]]]);
}

export function saviourYard(c){
  // The north gate is centred on the path off Preobrazhenskaya. The brick
  // ramparts enclose the small planted courtyards, not the public road.
  const iron=(a,b)=>fence(c,a,b,'iron');
  const gateA=[239.19,3510.294],gateB=[245.114,3508.579];
  iron([211.8,3517],gateA);
  iron(gateB,[254.1,3505.7]);iron([254.1,3505.7],[269.487,3553.963]);
  iron([270.2,3556.8],[285.2,3597.6]);iron([285.2,3597.6],[237.1,3595.8]);
  iron([237.1,3595.8],[211.8,3517]);
  archGate(c,[269.487,3553.963],[270.2,3556.8],true);
  gateLeaf(c,[239.31,3510.368],[240.42,3513.043]);
  gateLeaf(c,[244.97,3508.776],[245.019,3511.633]);
  // Parking recess opposite the main gate and the opening in the fence.
  pad(c,[[224.55,3506.95],[222.66,3499.59],[245.65,3493.63],[247.927,3500.293],[241.4,3503.373]],slate,.099);
  line(c,[222.66,3499.59],[245.65,3493.63],.228,curb,.161);
  for(const p of [[224.55,3506.95],[247.93,3500.293]])line(c,p,[p[0]-1.914,p[1]-7.294],.202,curb,.145);
  pad(c,[[235.13,3507.853],[240.621,3505.88],[245.979,3504.38],[246.347,3510.522],[249.089,3522.813],[238.281,3526.681],[240.17,3520.609]],slate,.107);
  line(c,[242.276,3506.86],[242.316,3537.19],2.35,stone,.131);
  // A broad paved loop leaves six separate islands at the sides.
  pad(c,[[231.104,3528.7],[239.253,3525.39],[249.55,3522.603],[260.294,3527.854],[264.129,3539.719],
    [264.561,3548.503],[255.708,3550.631],[246.185,3551.68],[239.32,3546.337],[230.537,3545.69],
    [221.772,3542.895],[221.362,3535.556],[229.221,3535.066]],stone,.112);
  for(const [a,b]of [[[229.22,3535.06],[231.10,3528.7]],[[249.551,3522.601],[260.294,3527.854]],
    [[246.18,3551.68],[255.708,3550.631]],[[255.708,3550.631],[264.561,3548.503]]])line(c,a,b,.213,curb,.159);
  line(c,[241.358,3545.669],[264.074,3579.556],3.028,stone,.118);
  line(c,[264.25,3579.57],[264.45,3581.98],3.377,stone,.126);
  line(c,[248.433,3555.616],[239.142,3567.9],2.406,stone,.111);
  line(c,[239.142,3567.5],[239.104,3579.631],2.647,stone,.121);
  line(c,[246.083,3551.03],[269.84,3555.341],1.693,stone,.11);
  line(c,[269.84,3555.341],[273.66,3555.234],1.585,stone,.121);
  pad(c,[[256.241,3579.834],[266.518,3578.952],[270.756,3579.184],[271.553,3585.82],[256.56,3586.019]],stone,.125);
  pad(c,[[233.72,3575.339],[244.128,3575.617],[244.608,3581.553],[233.378,3581.555]],slate,.119);
  flowersAlong(c,[233.417,3521.4],[224.407,3526.259],1.079,true);
  flowersAlong(c,[229.133,3532.45],[231.04,3527.636],.888,true);
  flowersAlong(c,[260.083,3579.536],[262.706,3579.664],.727,true);
  flowersAlong(c,[265.824,3579.615],[269.223,3579.895],.744,true);
  gardenCross(c,258.581,3559.298,true);
}

// Detached belfry in the Sadovaya fence line. Triangulated from the three
// adjacent July 2013 panoramas on Popova. The current posts are white.
function belfry(s){
  const {P,c,h,box,stop}=s;
  const y=h(-9.021,19.847),x=-9.021,z=19.847;
  const p=(u,v,w)=>P(x+u,z+v,y+w),a=1.477;
  box(x-a-.166,x+a+.166,z-a-.166,z+a+.166,y+2.076,y+2.252,edge);
  for(const u of [-a,a])for(const v of [-a,a]){
    beam(c.b,p(u,v,-.386),p(u,v,6.511),.157,.151,picket);
    beam(c.b,p(u,v,1.138),p(u*.361,v,2.157),.109,.112,paleBlue);
    stop(x+u-.126,x+u+.126,z+v-.126,z+v+.126);
  }
  for(const rot of [0,1])for(const sign of [-1,1]){
    const F=(u,w)=>rot?p(u,a*sign,w):p(a*sign,u,w);
    for(const t of [2.341,3.412])beam(c.b,F(-a,t),F(a,t),.064,.078,snow);
    for(let i=0;i<12;i++){
      const arc=t=>F(t,4.612+.484*Math.pow(1-Math.abs(t/a),1.63)+.205*Math.pow(1-Math.abs(t/a),11));
      const m=a*(i/6-1),n=m+a/6;
      c.b.quad(arc(m),arc(n),F(n,6.302),F(m,6.302),snow);
      beam(c.b,F(m,2.277),F(m,3.43),.035,.039,picket);
      c.detail(b=>{
        beam(b,F(m,2.779),F(m+a/12,3.104),.021,.024,paleBlue);
        beam(b,F(n,2.779),F(m+a/12,3.104),.021,.024,paleBlue);
      });
    }
  }
  taper(s,x-1.837,x+1.837,z-1.837,z+1.837,1.837,1.837,y+6.214,y+8.217,pine);
  onion(c,p(0,0,8.134),.358,.467,true,[.428,.904]);
  beam(c.b,p(-a,0,5.381),p(a,0,5.381),.135,.111,edge);
  for(let j=-1;j<=1;j++){
    const k=4.982+.113*Math.abs(j);
    beam(c.b,p(j*.778,0,5.373),p(j*.778,0,k),.057,.058,metal);
    bell(c.b,p(j*.778,0,k),j?.322:.467);
  }
  for(const u of [-.471,.471])beam(c.b,p(u,-a-1.069,.083),p(u,-a,2.225),.067,.102,cobble);
  for(let i=0;i<8;i++)beam(c.b,p(-.46,-a-.135*i,2.12-.245*i),p(.46,-a-.135*i,2.12-.245*i),.172,.064,cobble);
  stop(x-.49,x+.49,z-a-1.086,z-a);
}

export function sadGarden(c,r){
  const s=site(c,r,[-2055.05,665.4],[26.6,-12.6]),{P,flat,box,stop}=s;
  const paintFence=(a,b)=>fence(c,a,b,'wood');
  const g0=flat(-12.873,-1.393),g1=flat(-12.791,.78);
  const left=flat(-13.103,-10.159),right=flat(-12.944,-5.687);
  paintFence([-2074.2,656.1],left);
  paintFence(right,g0);paintFence(g1,[-2060.5,682.7]);
  paintFence([-2060.5,682.7],[-2046.9,705.45]);
  paintFence([-2074.2,656.1],[-2073.6,648.1]);paintFence([-2073.6,648.1],[-2048.2,636.6]);
  paintFence([-2048.2,636.6],[-2032.6,628.2]);
  archGate(c,g1,g0,false);
  const path=(a,b,w=1.46,col=stone,y=.111)=>line(c,flat(...a),flat(...b),w,col,y);
  // The narrow lane across the inside corner of Sadovaya and Popova
  // meets both gates. Both public roads stay in their original positions.
  line(c,[-2080.966,655.816],[-2058.708,696.804],3.54,slate,.072);
  pad(c,[[-2081.046,657.243],[-2078.421,656.764],[-2073.511,664.715],
    [-2072.168,670.204],[-2084.416,665.977]],slate,.071);
  path([-29.89,-7.95],[1.312,-7.94],3.657,slate,.091);
  path([-11.587,-7.966],[-9.871,2.701],3.268,slate,.101);
  path([-16.984,-.394],[-3.799,-.312],2.062,stone,.12);
  path([-6.428,2.384],[-6.126,7.862],1.581);
  path([-6.127,7.617],[28.317,7.82],1.815);
  path([-6.959,7.671],[-6.452,18.572],1.362);
  path([-.387,-8.931],[28.189,-9.339],1.844,slate,.083);
  pad(c,rect(P,-9.144,-.312,-4.537,3.616),stone,.108);
  for(const u of [-8.71,-8.11,-7.51,-6.91,-6.31,-5.71,-5.11,-4.51])
    path([u,-4.287],[u,3.558],.014,curb,.131);
  for(let i=0;i<12;i++)path([-8.991,-3.947+i*.608],[-4.178,-3.947+i*.608],.015,curb,.133);
  flowersAlong(c,flat(-10.965,-5.13),flat(-10.618,-2.127),1.154);
  flowersAlong(c,flat(-10.873,-4.772),flat(-7.018,-4.935),.929);
  flowersAlong(c,flat(-7.392,4.645),flat(-7.167,6.427),.764);
  flowersAlong(c,flat(-6.871,8.902),flat(-2.402,8.949),1.062);
  flowersAlong(c,flat(-11.845,1.557),flat(-11.752,6.844),1.029);
  flowersAlong(c,flat(-8.557,3.902),flat(-7.823,6.332),1.237);
  flowersAlong(c,flat(.315,9.17),flat(7.07,9.148),1.334);
  flowersAlong(c,flat(8.029,8.977),flat(16.419,8.983),1.272);
  flowersAlong(c,flat(-5.04,4.119),flat(-1.194,4.078),.835);
  const [x,z]=flat(-8.763,4.661);
  gardenCross(c,x,z);
  // Two matching upright thujas frame the garden cross.
  for(const k of [-1,1]){
    const [a,v]=flat(-8.734,4.68+k*1.341),y=c.at(a,v);
    shell(c.b,a,v,y-.128,y+1.129,.467,.81,emerald,10);
    shell(c.b,a,v,y+1.129,y+2.485,.81,.641,C('#4f7335'),10);
    shell(c.b,a,v,y+2.485,y+3.901,.641,.096,emerald,10);
  }
  belfry(s);
  // Blue board shed behind the detached bell tower.
  const y=s.h(-.119,25.927);
  box(-1.778,1.29,24.615,27.273,y-.599,y+2.122,blue);
  c.b.quad(P(-1.931,24.401,y+2.42),P(1.471,24.401,y+2.42),P(1.471,27.515,y+2.117),P(-1.931,27.515,y+2.117),metal);
  for(const x of [-1.781,1.291])c.b.quad(P(x,24.606,y+2.404),P(x,24.606,y+2.099),P(x,27.311,y+2.099),P(x,27.311,y+2.139),blue);
  box(-1.778,1.291,24.594,24.748,y+2.083,y+2.401,blue);
  box(-1.809,-1.781,25.277,26.573,y+.552,y+1.815,edge);
  box(-1.824,-1.806,25.314,26.526,y+.61,y+1.762,paleBlue);
  box(-.934,.05,24.524,24.622,y+.076,y+1.992,paleBlue);
  stop(-1.778,1.29,24.615,27.273);
}
