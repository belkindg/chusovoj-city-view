// Empty plots verified against the dated panoramas and aerial views listed
// on their cards. Do not let a historical building outline seal off a yard.
import { block, wallFrame } from './architecture.js';
import { beam, shell } from './plant.js';
import { mix, pad, paint, tone } from './newtown_forms.js';
import { herbs, track, yard } from './city_grass_yard.js';
import { nabGarden, schoolYard } from './city_grass_gardens.js';

// Corner pair in the same order as the street side of each old footprint.
const sites={
  '232948650':[2,meadow,[-2415,2749.3],[-2404.9,2725]],
  '232948620':[0,slab,[-5460.4,243.5],[-5437,258.6]],
  '428578359':[0,nabGarden,[-3807.8,1224.8],[-3792.9,1239.9]],
  '429930285':[1,schoolYard,[-6287.7,-344],[-6302.3,-344.7]],
  '400868859':[0,nevsky, [456.9,1214],[460.1,1227.5]]
};
export const cityGrassIds=new Set(Object.keys(sites));
export const cityGrassOpen=new Set(cityGrassIds);
export function cityGrassModel(c,key,r){
  const [side,model]=sites[key],s=yard(c,r,side);
  model(c,s);
  if(key==='428578359'){
    feeder(c,s,-13.21,-6.36);
    wires(c,s,[-13.21,-6.36,7.94],[20.78,-5.21,7.83]);
  }
}

export function cityGrassPrepare(data){
  // Only split the two sections facing the new gates. The returns, and
  // the lines across the adjacent houses, keep their original endpoints.
  const ends=[];
  for(const [style,h,palette,p]of data.fences){
    if(p.length<8)continue;
    const cut=p[4]===-3785.7&&p[5]===1241.5&&p[6]===-3833&&p[7]===1190.5?[-3804.451,1221.285]:
      p[4]===-6288.7&&p[5]===-335.3&&p[6]===-6324.8&&p[7]===-340.4?[-6306.816,-337.859]:null;
    if(cut)ends.push([style,h,palette,[...cut,...p.splice(6)]]);
  }
  data.fences.push(...ends);
  function plant(key,vegetation){
    const [,,a,b]=sites[key],f=wallFrame(a,b,0);
    for(const [u,v,h,type=6,variant=1]of vegetation){
      const [x,,z]=f.point(u,0,-v);
      data.trees.push([x,z,h,type,variant]);
    }
  }
  plant('232948650',[
    [32.52,8.1,1.68],[32.83,10.56,2.17,6,2],[31.77,13.21,1.16],[32.26,15.28,1.4,6,4],
    [32.87,3.23,3.47,5,3],[-12.72,22.29,2.64],[-11.96,24.56,1.81,6,2]
  ]);
  plant('232948620',[
    [-1.48,-6.47,6.47,2,2],[.35,-6.17,4.18,5,2],[1.62,-7.52,2.01],[3.74,-7.99,2.72,6,3],
    [4.89,-7.53,4.52,5,1],[5.4,-4.24,7.2,2,4],[11.87,-6.09,4.31,5,2],[11.36,-8.21,2.8,6,3],
    [13.23,-6.94,7.2,2,1],[13.8,-8.86,3.07,5,4],[16.26,-7.23,5.75,5,2],[16.92,-9.26,2.42],
    [18.21,-7.29,3.24,5,1],[19.47,-9.34,2.01,6,3],[20.89,-7.99,5.39,5,2],[22.52,-8.56,2.15],
    [23.02,-4.56,4.53,5,3],[25.39,-5.62,2.61],[26.26,-2.73,6.57,2,4],[24.57,.93,3.19,5,1],
    [24.83,4.86,2.81],[25.08,7.76,4.32,5,2],[25.99,11.24,2.12,6,3],[21.12,15.84,3.6,5,1],
    [-1.23,1.4,2.76,6,1],[-2.34,5.49,7.74,2,2],[-.89,7.39,2.13],[.78,10.04,1.66,6,2],
    [2.47,10.76,4.49,5,3],[5.1,11.56,2.31],[9.26,10.45,2.4,6,4],[13.97,11.08,4.21,5,1],
    [-4.25,14.11,10.17,2,2],[-1.12,15.64,9.15,0,2],[2.07,16.13,12.6,2,1],[3.48,12.73,6.16,5,4],
    [7.42,15.43,9.48,0,4],[10.91,13.48,7.84,5,1],[14.35,14.5,11.12,2,3],[16.53,17.72,9.84,0,1],
    [20.98,17.08,8.76,5,2],[23.3,16.09,12.67,2,1],[27.78,14.82,7.83,5,3],[31.61,13.73,11.81,2,3],
    [31.93,17.71,8.78,5,1],[34.05,11.38,7.75,0,3],[36.41,6.83,8.54,2,2],
    [.7,-1.92,2.87],[2.03,-2.49,5.25,5,3],[5.51,-1.52,2.82],[7.27,-2.31,1.95,6,2],
    [11.43,-2.41,2.46,6,2],[14.67,-2.29,3.74,5,3],[18.38,-1.45,2.94,6,1],[20.46,-3.14,2.16,6,2],
    [1.22,-5.67,2.25],[3.98,-5.27,2.51,6,2],[5.54,-5.81,2.07,6,1],[6.73,-5.66,1.4,6,3],
    [11.12,-5.5,2.09],[12.54,-6.1,1.82,6,3],[14.31,-6.37,3.04,6,4],[16.37,-5.67,1.89,6,2],
    [17.91,-6.88,2.64],[19.73,-6.75,2.03,6,2],[21.69,-6.74,2.57],[22.89,-5.64,1.6,6,3],
    [-7.11,9.17,5.73,5,1],[-8.14,5.62,8.63,2,2],[-6.26,3.45,6.81,5,2]
  ]);
  plant('428578359',[
    [12.91,-4.97,8.05,2,1],[11.88,-4.92,4.81,5,4],[13.86,-4.91,3.8,5,1],
    [13.42,-5.49,1.6],[11.49,-5.26,1.19,6,3],[14.58,-5.03,1.12,6,1],
    [2.17,2.31,1.1,6,4],[3.28,2.23,.92],[23.16,4.12,1.56],[24.48,5.86,1.1,6,4]
  ]);
  plant('429930285',[
    [2.13,2.68,1.37],[3.31,3.66,1.1,6,4],[8.69,4.45,.93],[13.76,6.18,1.43],
    [14.91,6.71,1.8,6,3],[7.55,20.45,1.43],[6.71,21.29,1.81,6,3],[1.44,22.88,1.3]
  ]);
  plant('400868859',[
    [8.91,-5.64,4.18,5,2],[7.74,-6.68,2.2],[9.76,-7.13,2.37,6,4],[11.24,-5.46,5.43,5,1],
    [12.63,-6.82,2.29],[14.17,-3.97,4.87,5,2],[.07,-4.09,2.09],[-1.46,-5.14,5.89,2,3],
    [-3.4,-5.72,2.27,6,1],[-3.14,2.74,5.94,5,3],[.49,7.95,2.67,6,2],[4.36,8.12,4.81,5,1],
    [8.63,8.21,3.93,5,1],[8.68,6.27,2.06],[13.06,4.88,4.59,5,4],[14.71,3.87,2.67]
  ]);
}

function local(key,x,z){
  const [,,a,b]=sites[key],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  return [((x-a[0])*dx+(z-a[1])*dz)/l,((z-a[1])*dx-(x-a[0])*dz)/l];
}
export function cityGrassKeepTree(x,z){
  if(x>-2448&&x< -2368&&z>2697&&z<2780){
    const [u,v]=local('232948650',x,z);
    return !(u> -8&&u<31&&v> -15&&v<20);
  }
  if(x> -5478&&x< -5422&&z>220&&z<286){
    const [u,v]=local('232948620',x,z);
    const footway=v+.088*u;
    return !(u>-.11&&u<21.67&&v>.23&&v<9.55||u>21.18&&u<24.09&&v> -1.1&&v<4.11||
      u> -4&&u<31&&footway> -8.85&&footway< -6.64||
      u>20.46&&u<23.23&&v> -6.88&&v< -.13||u>22.04&&u<25.91&&v> -8.83&&v<=-6.03);
  }
  if(x> -3845&&x< -3776&&z>1207&&z<1271){
    const [u,v]=local('428578359',x,z);
    return !(u>7.75&&u<11.17&&v> -5.95&&v<29.16||u>.25&&u<9.1&&v>4.14&&v<29.16);
  }
  if(x> -6314&&x< -6281&&z> -373&&z< -326){
    const [u,v]=local('429930285',x,z);
    return !(u>.15&&u<9.17&&v>9.34&&v<22.84||u>12.63&&u<16.13&&v> -9.11&&v<3.3);
  }
  if(x>428&&x<480&&z>1196&&z<1245){
    const [u,v]=local('400868859',x,z);
    return !(u>1.93&&u<6.97&&v> -9.4&&v<6.86||u>6.91&&u<11.47&&v> -2.81&&v<4.3);
  }
  return true;
}

function feeder(c,s,u,v){
  const [x,y,z]=s.P(u,v);
  shell(c.b,x,z,y-.19,y+8.21,.124,.092,paint('#806b54'),8);
  c.collision.insert([s.box(u-.12,u+.12,v-.12,v+.12)]);
  beam(c.b,s.P(u,v,-.12),s.P(u,v,1.27),.291,.26,paint('#aca99b'));
  for(const h of [7.83,8.14]){
    beam(c.b,s.P(u,v-.44,h),s.P(u,v+.44,h),.066,.063,paint('#514c43'));
    for(const d of [-.3,.3])beam(c.b,s.P(u,v+d,h),s.P(u,v+d,h+.13),.085,.081,paint('#3b3b33'));
  }
}
function wires(c,s,a,b){
  c.detail(n=>{
    for(const [d,y]of [[-.31,0],[.31,0],[-.31,.32],[.31,.32]]){
      const end=([u,v,h])=>s.P(u,v+d,h+y);
      const A=end(a),B=end(b);
      let p=A;
      for(let i=1;i<=9;i++){
        const t=i/9,q=mix(A,B,t);
        q[1]-=1.88*t*(1-t);
        beam(n,p,q,.022,.021,paint('#383935'));p=q;
      }
    }
  });
}

function meadow(c,s){
  // Roof frame visible in 2013. By June 2021 the verge continued all
  // the way into the field, without a wall, hedgerow or house platform.
  feeder(c,s,-1.49,-16.95);
  feeder(c,s,27.31,-22.45);
  wires(c,s,[-1.49,-16.95,7.94],[27.31,-22.45,7.94]);
  for(let i=0;i<23;i++){
    const u=-6.4+i*1.56,t=Math.sin(i*8.7);
    const a=-9.42+4.82*t,b=14.96+5.2*Math.cos(i*1.93);
    for(let j=0;j<3;j++){
      const v=a+(b-a)*((i*.73+j*.33)%1),r=1.19+.89*Math.cos(i*4.5+j*8.7);
      const edge=Array.from({length:11},(_,k)=>{
        const q=k*2*Math.PI/11,d=r*(.87+.27*Math.sin(i*4.71+k*19.21));
        return [u+.77*d*Math.cos(q),v+1.33*d*Math.sin(q)];
      });
      s.fill(edge,tone('#99916d',.89+.051*Math.sin(i*j+.66*j)),.022+.004*j);
      herbs(c,s,[u-.51*r,v-.92*r],[u+.48*r,v+1.4*r],16,.53*r,.26+.075*t);
    }
  }
  herbs(c,s,[-8.69,-13.23],[12.79,-16.96],104,1.16,.48);
  herbs(c,s,[12.72,-16.77],[30.32,-21.23],83,.91,.45);
  herbs(c,s,[29.85,-8.74],[31.46,17.29],87,1.08,.51);
}

function slab(c,s){
  // Low, patchy light surface behind a screen of saplings. The white
  // return on the east side survives beyond the old south elevation.
  const outline=[[.3,.41],[20.79,.76],[21.21,4.32],[21.08,7.67],[23.29,10.73],
    [23.01,13.49],[18.2,13.18],[16.36,9.15],[1.87,9.19],[.19,7.23]];
  s.fill(outline,'#bdb8a9',.067);
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const a=.46+2.92*i,b=.9+2.64*j;
    if(i===0&&j===2)continue;
    pad(c,s.box(a,a+2.87,b,b+2.58),tone('#dad6c8',.91+.064*Math.cos(i*11.83+j*7.27)),.083);
  }
  for(let i=0;i<38;i++){
    const u=.94+19.18*(i*.618034%1),v=1.41+6.99*(i*.373558%1);
    const edge=Array.from({length:9},(_,j)=>{
      const q=j*2*Math.PI/9,d=(.37+.26*Math.cos(i*5.7))*(.87+.26*Math.sin(i*4.71+j*12.53));
      return [u+d*Math.cos(q),v+.69*d*Math.sin(q)];
    });
    s.fill(edge,tone('#beb8a8',.91+.13*Math.sin(i*5.12)),.089);
  }
  for(const [u,v,r]of [[.52,.84,1.2],[1.23,6.46,.71],[4.1,5.1,.69],[8.18,8.46,.82],[14.78,2.6,.67],
    [20.3,4.36,1.1],[18.79,11.22,.76],[22.47,12.11,1.31],[2.04,2.72,.48],[15.21,5.49,.48]]){
    s.fill([[u-r,v],[u+.25*r,v-.71*r],[u+r,v],[u+.77*r,v+.36*r],[u-r*.6,v+r*.59]],'#99957d',.098);
    herbs(c,s,[u-.49*r,v],[u+.61*r,v+.06],8,.23,.26);
  }
  // The first stretch of this track, the lamp with the sign and the
  // Poliklinika crossing are part of the existing city_culture_stop model.
  track(c,s,[[25.51,-8.62],[23.42,-7.26],[21.81,-5.65],[21.86,-2.11],[22.14,-.31],[20.68,2.36]],1.24,'#9d9177');
  herbs(c,s,[-1.16,-9.91],[6.37,-10.56],48,.58,.49);
  herbs(c,s,[10.58,-10.93],[23.78,-12.21],85,.51,.48);
  herbs(c,s,[.23,-5.82],[19.73,-7.41],103,.53,.63);
  herbs(c,s,[1.06,.1],[20.63,.41],58,.43,.38);
  herbs(c,s,[22.51,4.38],[24.84,12.35],54,.71,.51);
  herbs(c,s,[2.86,9.41],[16.78,9.46],68,.53,.43);
}

function nevsky(c,s){
  const {P}=s,wood=paint('#796d5e'),ash=paint('#38302c');
  const boards=(a,b)=>{
    const n=Math.ceil(s.line(a,b).length/.186);
    s.stop(a,b);
    for(const h of [.29,1.04])beam(c.b,P(...a,h),P(...b,h),.069,.082,tone(wood,.71));
    for(let i=0;i<n;i++){
      const [u,v]=mix(a,b,(i+.5)/n);
      const top=1.33+.12*Math.sin(i*5.73)-.14*Math.sin(i*1.41);
      const lean=.14*Math.cos(i*.47)+.11;
      const col=tone(wood,.78+.22*Math.cos(7.53*i));
      const f=s.line(a,b),x=f.length*(i+.5)/n,y=s.at(u,v);
      const q=(w,h,d)=>f.point(x+w,y+h,d);
      c.b.quad(q(-.062,.034,0),q(.062,.034,0),q(.062,top,lean),q(-.062,top,lean),col);
      if(i%13===0)beam(c.b,q(-.096,-.14,0),q(-.097,1.47,lean),.095,.088,tone(wood,.55));
    }
  };
  boards([-7.22,-7.87],[-2.6,-7.17]);boards([-2.6,-7.17],[3.57,-6.21]);
  boards([5.22,-6.03],[9.82,-5.21]);boards([5.22,-6.03],[5.63,-4.73]);
  beam(c.b,P(5.22,-6.03,.41),P(5.63,-4.73,1.01),.054,.071,wood);
  // The light lintel just behind the wicket is distinct on the May 2019
  // panorama. The remains of the burnt log walls lie far lower behind it.
  for(const u of [5.97,8.18]){
    beam(c.b,P(u,-3.58,-.16),P(u,-3.58,2.32),.279,.27,paint('#b4a797'));
    s.stop([u-.126,-3.58],[u+.126,-3.58],.139);
  }
  beam(c.b,P(5.78,-3.58,2.27),P(8.37,-3.58,2.27),.28,.29,paint('#c5bbab'));
  beam(c.b,P(5.68,-3.58,2.48),P(8.49,-3.58,2.48),.57,.13,wood);
  s.fill([[-.19,.13],[7.57,-.21],[9.18,2.16],[8.84,6.68],[.42,6.39]],'#554b38',.041);
  const timber=(a,b,n)=>{
    const A=P(...a),B=P(...b);
    s.stop(a,b,.135);
    for(let i=0;i<n;i++){
      const g=mix(A,B,i>n*.63?(i%3)*.077:0),h=mix(A,B,i>n*.7?.71+.17*Math.sin(4.21*i):1);
      const lift=.105+.185*i;
      g[1]+=lift;h[1]+=lift;
      beam(c.b,g,h,.21,.2,tone(ash,.69+.29*Math.cos(i*4.11)));
    }
  };
  timber([.15,.12],[3.48,.16],4);timber([.21,.15],[.1,5.61],7);
  timber([.19,5.75],[7.84,6.07],6);timber([7.73,5.91],[7.55,3.25],10);
  timber([5.57,.27],[7.51,.37],5);
  for(const [a,b]of [[[.38,1.22,1.18],[3.61,4.6,.15]],[[.96,5.68,1.02],[2.77,.81,.19]],
    [[6.3,5.88,1.01],[4.11,2.43,.16]],[[7.69,4.68,1.48],[4.82,.46,.61]],
    [[7.67,3.52,1.94],[7.71,6.04,1.87]],[[5.61,.37,.94],[7.71,3.66,1.9]]]){
    beam(c.b,P(...a),P(...b),.184,.197,ash);
  }
  for(const [u,v,h]of [[7.59,3.53,1.94],[7.71,5.98,1.86],[.34,1.27,1.23]]){
    beam(c.b,P(u,v,-.09),P(u,v,h),.193,.201,tone(ash,.82));
  }
  c.collision.insert([s.box(.27,7.74,.55,5.87)]);
  for(let i=0;i<27;i++){
    const x=.42+(i*.618%1)*6.47,z=.63+(i*.3752%1)*4.9;
    const y=s.at(x,z);
    block(c.b,s.f,x-.15,x+.57,y-.075,y+.19+.17*Math.abs(Math.sin(i)), -z-.54,-z,
      paint(['#67554a','#3d342d','#4b4135','#816554'][i%4]));
  }
  herbs(c,s,[1.14,4.1],[5.94,1.66],28,.79,.37);
  herbs(c,s,[3.74,4.16],[6.23,5.37],24,.5,.42);
  track(c,s,[[3.87,-10.21],[4.36,-6.44],[4.41,-3.85],[4.02,-1.49]],.72,'#897952');
  herbs(c,s,[-5.8,-7.36],[3.49,-6.1],46,.72,.49);
  herbs(c,s,[5.81,-5.93],[10.57,-4.91],26,.4,.42);
  herbs(c,s,[-.32,-.51],[3.61,-.34],36,.62,.56);
  herbs(c,s,[6.04,-.23],[8.13,.43],31,.36,.43);
  herbs(c,s,[8.1,2.36],[8.41,7.11],36,.63,.57);
}
