// OSM 232831530 and 232831531. Their playing surfaces and the small
// transformer building have no corresponding buildings in the base scene.
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, tone, zinc, metal, shadow, frames, pad } from './newtown_forms.js';
import { grade, strip } from './old_inner_forms.js';
import { steel, rust, chalk, obstacle } from './city_flats_facades.js';

const basketball=[[-5207.939,1018.556],[-5213.272,1028.369],[-5194.921,1038.305],[-5189.588,1028.492]];
const hockey=[[-5185.699,982.444],[-5172.64,989.874],[-5171.748,992.748],[-5189.319,1023.535],
  [-5192.586,1023.769],[-5205.235,1016.573],[-5206.244,1013.9],[-5188.667,983.124]];
const green=paint('#367f63'), wire=paint('#477963'), ivory=paint('#dad8cf'), rail=paint('#78817b');

function chainLink(c,f,l,r,t,braces){
  const n=Math.ceil((r-l)/2.284);
  const p=(x,h,d=0)=>f.point(x,grade(c,f,x,d)+h,d);
  obstacle(c,f,l,r,-.076,.076);
  for(let i=0;i<=n;i++){
    const x=l+(r-l)*i/n;
    beam(c.b,p(x,-.134),p(x,t+.074),.07,.067,green);
    if(i===n)continue;
    const v=l+(r-l)*(i+1)/n;
    for(const h of [.086,t])beam(c.b,p(x,h),p(v,h),.062,.068,green);
    if(braces&&i%2===1)beam(c.b,p(x,t-.238),p(x,-.129,.757),.057,.058,green);
  }
  c.detail(b=>{
    // Diagonal wire strips clipped to the top and side rails. Each family
    // of wires is one quad thick to keep the court transparent from afar.
    const a=grade(c,f,l),z=grade(c,f,r),at=x=>a+(z-a)*(x-l)/(r-l);
    const q=(x,y,d)=>f.point(x,at(x)+y,d);
    for(const dir of [1,-1])for(let i=l-t;i<r;i+=.126){
      const x=Math.max(i,l),v=Math.min(i+t,r);
      if(v-x<.045)continue;
      const y=k=>dir===1?k-i:t-k+i;
      const d=dir*.012;
      b.quad(q(x,y(x)-.009,d),q(v,y(v)-.009,d),q(v,y(v)+.009,d),q(x,y(x)+.009,d),wire);
    }
  });
}
function basket(c,f){
  const x=f.length*.5,y=grade(c,f,x,-1.484),red=paint('#9e3e2f');
  const p=(dx,h,d)=>f.point(x+dx,y+h,d);
  beam(c.b,p(0,-.169,.32),p(0,3.397,.32),.123,.126,rust);
  beam(c.b,p(0,3.394,.32),p(0,3.643,.037),.125,.122,rust);
  beam(c.b,p(0,3.643,.037),p(0,3.643,-1.092),.122,.122,rust);
  block(c.b,f,x-.865,x+.865,y+2.888,y+4.037,-1.18,-1.068,ivory);
  c.detail(b=>{
    const line=(a,v,h,t)=>plane(b,f,x+a,x+v,y+h,y+t,-1.195,red);
    for(const k of [-.31,.31])line(k-.023,k+.023,3.063,3.587);
    for(const h of [3.063,3.542])line(-.319,.319,h,h+.045);
    const hoop=i=>p(.239*Math.cos(i*Math.PI/8),3.048,-1.512+.239*Math.sin(i*Math.PI/8));
    for(let j=0;j<16;j++)beam(b,hoop(j),hoop(j+1),.027,.026,red);
    beam(b,p(0,3.039,-1.174),p(0,3.039,-1.303),.086,.049,red);
  });
}
function lamp(c,f,x){
  const t=grade(c,f,x,.584);
  const p=(u,v,d)=>f.point(x+u,t+v,d);
  beam(c.b,p(0,-.266,.584),p(0,6.973,.584),.121,.135,tone(zinc,.79));
  beam(c.b,p(0,6.708,.584),p(0,7.383,-.166),.089,.078,steel);
  const q=(d,k)=>p(k,7.17+.277*d,-.336+.367*d);
  c.b.quad(q(0,-.156),q(0,.156),q(1,.156),q(1,-.156),chalk);
  for(const a of [-.157,.157])beam(c.b,q(0,a),q(1,a),.061,.053,steel);
}
function boards(c,f,l,r,high){
  const n=Math.ceil((r-l)/2.403),t=high?2.313:1.137;
  obstacle(c,f,l,r,-.087,.113);
  const point=(x,y,d=0)=>f.point(x,grade(c,f,x)+y,d);
  for(let j=0;j<n;j++){
    const a=l+(r-l)*j/n,v=l+(r-l)*(j+1)/n,p=(u,h,d)=>point(u?v:a,h,d);
    for(const d of [-.05,.05])c.b.quad(p(0,-.114,d),p(1,-.114,d),p(1,t,d),p(0,t,d),tone(ivory,.974+.02*(j%3)));
    for(const h of high?[.154,1.123,t]:[.144,1.115])beam(c.b,p(0,h,0),p(1,h,0),.152,.07,rail);
    beam(c.b,p(0,-.083,.077),p(0,t+.06,.077),.087,.096,rail);
    if(high)c.detail(b=>{
      for(let k=1;k<16;k++){
        const x=a+k*(v-a)/16;
        b.quad(point(x-.012,1.212,.068),point(x+.012,1.212,.068),
          point(x+.012,t,.068),point(x-.012,t,.068),tone(ivory,.745));
      }
    });
  }
}

function collectionPoint(c){
  // Green screen and open metal bins at the corner of No 3.
  const f=wallFrame([-5172.58,1044.767],[-5179.239,1044.021],0);
  const n=f.length;
  pad(c,strip(f,-.134,n+.146,-.069,2.943),'#a39682',.06);
  chainLink(c,f,0,n,1.967,false);
  for(const x of [0,n]){
    const m=strip(f,x,x+.031,0,1.788);
    chainLink(c,wallFrame(m[0],m[3],0),0,1.788,1.967,false);
  }
  obstacle(c,f,0,n,0,1.885);
  for(let j=0;j<4;j++){
    const u=1.214+j*1.347,y=grade(c,f,u,.916)+.112;
    const colour=j===3?paint('#744732'):paint('#578172');
    block(c.b,f,u-.47,u+.471,y,y+.889,.49,1.43,colour);
    block(c.b,f,u-.506,u+.51,y+.734,y+.938,.446,1.461,j===1?colour:rust);
    plane(c.b,f,u-.441,u+.437,y+.377,y+.764,1.447,tone(colour,.791));
    const q=(x,d)=>f.point(u+x,y+.949,d);
    c.b.quad(q(-.45,.508),q(.45,.508),q(.45,1.396),q(-.45,1.396),shadow);
  }
}
export function courts(cellAt){
  const c=cellAt(-5191,1010);
  pad(c,basketball,'#3f5856',.077);
  const fence=frames(basketball,0);
  for(const [i,f] of fence.entries()){
    const L=f.length;
    if(i===1){
      chainLink(c,f,0,L*.39,2.137,true);
      chainLink(c,f,L*.39+1.506,L,2.137,true);
    }else chainLink(c,f,0,L,2.137,i%2===1);
    if(i%2===0)basket(c,f);
    pad(c,strip(f,.045,L-.045,-.04,.462),'#b8b4a4',.065);
  }
  // Keep all eight survey vertices. Short chamfers mark the tangent points
  // of the rounded corners visible on the aerial view of the ice rink.
  const perimeter=[];
  const ring=frames(hockey,0);
  for(const [i,f] of ring.entries()){
    const a=hockey[i];
    perimeter.push(a);
    if(i%2===1){
      const v=hockey[(i+1)%8],previous=ring[i-1],next=ring[(i+1)%8];
      const dx=v[0]-a[0],dz=v[1]-a[1],tx=-previous.nz,tz=previous.nx;
      const d=(dx*next.nx+dz*next.nz)/(tx*next.nx+tz*next.nz);
      const mid=[a[0]+tx*d,a[1]+tz*d];
      let last=a;
      for(let k=1;k<=4;k++){
        const t=k/4;
        const p=a.map((n,j)=>(1-t)**2*n+2*t*(1-t)*mid[j]+t*t*v[j]);
        if(k<4)perimeter.push(p);
        const arc=wallFrame(last,p,0);
        boards(c,arc,0,arc.length,true);
        last=p;
      }
      continue;
    }
    const L=f.length;
    if(i===2) {
      const g=L*.626;
      boards(c,f,0,g,false);
      boards(c,f,g+1.833,L,false);
      pad(c,strip(f,g,g+1.833,-.04,3.909),'#a79c87',.049);
    }else boards(c,f,0,L,i%4===0);
    if(i===2||i===6)for(const k of [.141,.827])lamp(c,f,L*k);
  }
  pad(c,perimeter,'#a49a85',.063);
  verge(c,fence[1],.112,5.381,1.758,1.712,.58);
  verge(c,fence[3],2.285,18.874,.961,.754,.243);
  verge(c,ring[6],1.836,30.71,1.622,2.497,.514);
  collectionPoint(cellAt(-5174,1044));
  // Worn paths from Molodyozhnaya past the sports grounds and the substation.
  for(const [a,v,w] of [
    [[-5207.675,1044.2],[-5202.785,1034.122],1.173],
    [[-5179.821,1014.75],[-5176.621,1015.892],1.271],
    [[-5150.705,1001.366],[-5147.629,1001.903],.987],
    [[-5187.4,1051.96],[-5185.687,1034.6],1.04],
    [[-5185.687,1034.6],[-5173.184,1008.407],1.112],
    [[-5173.184,1008.407],[-5160.897,980.23],1.125],
    [[-5160.897,980.23],[-5152.604,956.96],1.138],
    [[-5150.705,1001.366],[-5144.142,986.49],1.043],
    [[-5144.142,986.49],[-5137.415,966.8],1.309],
    [[-5144.142,986.49],[-5127.27,994.197],1.568]
  ]){
    const f=wallFrame(a,v,0);
    pad(c,strip(f,-.133,f.length+.122,-w/2,w/2),'#ab9e85',.052);
  }
}

// Patches of long grass along the field and unpaved verges, in local metres.
export function verge(c,f,l,r,d,spread,height){
  c.detail(b=>{
    const colours=['#70804a','#807d45','#8c8c4d','#6d7445','#606f43'].map(paint);
    for(let i=0;i<(r-l)*4.4;i++){
      const x=l+i*.226,v=d+spread*.433*Math.sin(i*13.338);
      const h=height*(.632+.362*Math.sin(i*1.975)),g=grade(c,f,x,v);
      for(let k=0;k<4;k++){
        const t=.184*Math.sin(i*3.61+k*1.019);
        const p=(u,d,y)=>f.point(x+u,g+y,v+d);
        b.face(p(-.135+t,t,-.075),p(.089+t,-t,-.058),p(t*1.5,t*.79,h*(1-.068*k)),colours[(i+k)%5]);
      }
    }
  });
}
export function dryingLines(c,f){
  const axes=[12.44,17.153,21.7];
  c.detail(b=>{
    const p=(x,d,h)=>f.point(x,grade(c,f,x,d)+h,d);
    let prev;
    for(const x of axes){
      const d=20.934,fill=paint('#728383');
      beam(b,p(x,d,-.127),p(x,d,1.823),.066,.071,fill);
      beam(b,p(x,d-1.052,1.82),p(x,d+1.052,1.82),.055,.057,fill);
      for(const k of [-1,1])beam(b,p(x,d,1.143),p(x,d+k*.711,1.811),.039,.043,fill);
      if(prev!==undefined)for(const k of [-1,0,1]){
        const q=(v,t)=>p(v,d+k*.942,t);
        beam(b,q(prev,1.823),q((x+prev)/2,1.697),.014,.013,steel);
        beam(b,q((x+prev)/2,1.697),q(x,1.823),.014,.013,steel);
      }
      prev=x;
    }
  });
}
const petal=['#d7a039','#d97629','#eee6d3','#a34c49','#d8bf57','#a77076'].map(paint);
export function flowers(c,f,u,d,w,v,seed,tyres=false){
  const p=strip(f,u-w/2,u+w/2,d-v/2,d+v/2);
  pad(c,p,'#665b3b',.073);
  c.detail(b=>{
    if(tyres){
      const n=Math.max(1,Math.floor(w/.594));
      for(let i=0;i<n;i++){
        const x0=u+w*((i+.5)/n-.5);
        const [x,,z]=f.point(x0,0,d),y=c.at(x,z)+.074;
        shell(b,x,z,y-.038,y+.138,.309,.338,i%2?paint('#b05848'):ivory,10);
        disc(b,x,z,y+.141,.331,paint('#60573c'),10);
      }
    }else for(let i=0;i<4;i++){
      const [a,r]=[p[i],p[(i+1)%4]],q=([x,z])=>[x,c.at(x,z)+.134,z];
      beam(b,q(a),q(r),.104,.123,paint('#958c79'));
    }
    const n=Math.ceil(w*10.5);
    for(let i=0;i<n;i++){
      const x=u+(.42*Math.sin((i+seed)*4.363))*w,D=d+.344*Math.sin(i*5.846+seed)*v;
      const g=grade(c,f,x,D)+(tyres?.169:.076),h=.225+.147*Math.sin(i*2.736+seed*.552);
      for(const s of [-1,1]){
        const q=(a,t,e)=>f.point(x+s*a,g+t*h,D+e);
        b.face(q(.16,.073,-.071),q(.079,1.11,.053),q(-.106,.068,.065),paint(i%3?'#677543':'#52663b'));
        b.face(q(.08,1.137,.051),q(.024,1.026,.025),q(.138,.996,.017),petal[(i+seed)%6]);
      }
    }
  });
}

// This part of Lyamino in the input has almost no street trees. Use the
// ordinary seasonal crowns for the birch groups visible in the panoramas.
export function plantings(data){
  const entries=[
    // At the four entrances to Pervomayskaya 16, along its north side.
    [-5171.3,919.677,7.6],[-5169.45,921.687,3.1],[-5166.91,920.311,11.7],
    [-5152.572,929.017,8.74],[-5149.657,930.819,4.11],[-5134.672,938.133,9.732],[-5131.771,939.93,8.67],
    // First and second blocks on Molodyozhnaya, including the wooded strip.
    [-5318.835,978.68,9.024],[-5322.725,983.653,9.116],[-5316.7,989.317,2.13],
    [-5308.544,985.812,11.34],[-5306.1,988.537,7.965],[-5302.633,994.842,3.424],
    [-5294.59,995.626,2.12],[-5291.35,991.255,8.86],[-5288.017,995.367,4.728],
    [-5281.691,1002.8,2.743],[-5280.729,1006.203,10.168],[-5277.355,1004.377,9.724],
    [-5267.286,1011.964,7.072],[-5262.71,1012.69,9.61],[-5258.771,1014.603,4.54],
    [-5310.399,993.135,2.528],[-5303.928,991.444,1.935],[-5293.783,1002.071,2.348],
    [-5291.624,1003.882,1.864],[-5283.812,1006.53,2.461],[-5274.396,1009.336,1.921],
    [-5264.607,1017.534,1.96],[-5258.157,1018.627,1.628],[-5256.921,1016.274,1.341],
    [-5253.528,1010.149,8.583],[-5253.664,1014.164,4.89],
    [-5236.326,1016.87,1.742],[-5237.923,1018.28,2.721],[-5226.937,1022.932,4.32],
    [-5219.642,1011.55,11.217],[-5218.7,1007.286,4.013],[-5210.737,994.247,12.872],
    [-5210.428,990.667,2.381],[-5198.734,976.538,10.755],[-5193.571,965.601,3.132],
    // Tall birches against the back of the dormitory and the edge of the rink.
    [-5171.898,1033.479,9.668],[-5174.75,1038.403,13.74],[-5178.784,1035.865,4.1],
    [-5166.476,1015.814,14.003],[-5163.01,1007.098,8.441],[-5158.952,1003.415,12.082],
    [-5155.217,999.601,11.775],[-5150.072,997.378,13.727],[-5146.365,994.965,4.057],
    [-5176.38,1008.113,6.073],[-5175.32,1004.201,8.085],[-5171.014,996.41,9.272],
    [-5196.282,1043.679,2.168],[-5181.429,1044.094,4.82],[-5193.443,1044.97,2.736],
    [-5142.15,1050.591,9.793],[-5139.621,1045.368,1.521],[-5130.96,1027.132,1.313],
    [-5113.992,1042.332,1.412],[-5125.74,1062.24,1.487],
    // Pervomayskaya 14 and the wooded half of the block at No 4.
    [-5202.9,838.54,1.85],[-5206.72,852.825,9.13],[-5206.96,854.95,2.183],
    [-5211.288,868.38,2.072],[-5214.89,881.237,10.66],[-5215.573,884.457,2.335],
    [-5219.277,897.875,7.75],[-5218.616,895.828,3.158],[-5213.337,921.967,3.287],
    [-5186.262,857.342,11.167],[-5188.078,864.605,7.047],[-5196.012,892.275,2.92],
    [-5062.151,598.209,1.661],[-5061.448,584.537,2.732],[-5064.938,590.317,7.413],
    [-5059.494,578.627,6.332],[-5062.955,560.972,7.254]
  ];
  const local=data.trees.filter(([x,z])=>x< -5030&&x> -5340&&z>541&&z<1079);
  for(const [i,[x,z,h]] of entries.entries()){
    if(local.some(([a,b])=>Math.abs(a-x)<2&&Math.abs(b-z)<2))continue;
    data.trees.push([x,z,h,h<2.95?6:h<6?5:i%5?2:0,(i*5)%6]);
  }
}
