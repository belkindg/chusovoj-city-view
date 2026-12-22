// Naberezhnaya. A partly dismantled building, the neighbouring log house,
// and two individual houses with very different roof and entrance profiles.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { frames, gable, light, metal, paint, plaque, shaft, solid, surface, tone, trim } from './newtown_forms.js';
import { boards, contact, ground, path, pickets, place, rake, threshold } from './city_lyamhomes_parts.js';

export function remains(c,ring,Y){
  // The Google orthophoto shows open bays, timber and traces of partitions.
  // The continuous roof is visible on the older-looking Esri imagery only.
  const f=frames(ring,Y)[0];
  for(let j=0;j<6;j++){
    const d=-2.088-j*1.755;
    path(c,[place(f,.74,d),place(f,16.98+(j%3)*1.04,d)],1.78,j%2?'#a3977e':'#a59b83',.031);
  }
  const at=(u,d,y)=>f.point(u,ground(c,f,u,d)+y,d);
  const wall=(u,v,a,b,h,wide)=>{
    beam(c.b,at(u,v,h*.41),at(a,b,h*.41),wide,h,paint('#a79478'));
    if(h>.27)contact(c,f,Math.min(u,a)-.074,Math.max(u,a)+.074,Math.min(v,b)-.074,Math.max(v,b)+.074);
  };
  for(const [a,b,d,h]of [[.65,6.28,-1.16,.328],[10.4,17.6,-1.46,.33],[.68,7.71,-11.65,.19],[11.19,16.74,-11.53,.37],[1.44,5.81,-6.08,.23],[12,16.94,-5.42,.37]])wall(a,d,b,d,h,.294);
  for(const [x,d,r,h]of [[.797,-11.46,-6.77,.394],[.855,-5.63,-1.4,.248],[5.44,-11.4,-7.2,.161],[6.24,-5.61,-1.18,.381],[12.06,-10.25,-7.08,.274],[16.545,-5.217,-1.9,.39]])wall(x,d,x,r,h,.253);
  c.detail(n=>{
    const col=['#80654e','#ba9a78','#756351','#d2bca1','#a6927c'].map(paint);
    for(let j=0;j<74;j++){
      const u=1.27+(j*7.513)%15.657,d=-1.8-(j*4.981)%9.89;
      if(u>7.22&&u<10.19)continue;
      beam(n,at(u,d,.082),at(u+1.25*Math.sin(j),d+1.542*Math.cos(1.02*j),.13+.075*Math.cos(j)),.132,.144,col[j%5]);
    }
  });
}

export function logHouse(c,ring,Y){
  const fs=frames(ring,Y),f=fs[0],side=5.12,wall='#5c4131',roof='#7b473b',ochre='#bf945b';
  const body=[place(f,side,0),ring[1],ring[2],place(fs[2],fs[2].length-side,0)];
  const faces=solid(c,body,Y,3.565,wall,'b',.457,'#807566');
  gable(c,body,Y,3.565,2.076,roof,wall,0,4.22,.432);
  for(const [i,face]of faces.entries()){
    if(i===3)continue;
    const len=face.length;
    block(c.b,face,0,len,3.412,3.594,-.028,.148,paint('#432d22'));
    c.detail(n=>{
      for(let j=0;j<15;j++){
        const y=.481+j*.194;
        plane(n,face,0,len,y,y+.036,.013,paint('#30251b'));
        plane(n,face,0,len,y+.045,y+.085,.018,paint('#80614b'));
        for(const x of [0,len])block(n,face,x-.101,x+.096,y+.01,y+.179,-.046,.163,paint('#96745b'));
      }
    });
  }
  const front=(x,k)=>{
    const trimColor=paint(k>0&&k<5?'#74adbf':'#d7d6c3');
    plane(c.b,f,x-.684,x+.684,1.055,2.945,.029,trimColor);
    light(c,f,x,1.165,1.05,1.624,2,3+k,trim,.048,true);
    block(c.b,f,x-.73,x+.73,2.866,2.961,.023,.168,trimColor);
    block(c.b,f,x-.69,x+.69,1.028,1.117,.026,.158,trimColor);
  };
  [6.81,10.58,12.671,15.041,17.278,20.644,23.681].forEach(front);
  for(const i of [1,2]){
    const face=faces[i],n=i===1?3:6;
    for(let j=0;j<n;j++)light(c,face,(j+.5)*face.length/n,1.163,1.123,1.577,2,j,trim,.022,true);
  }
  for(const t of [.293,.711])shaft(c,faces[0],faces[0].length*t,4.95,.461,1.317,-4.292,'#955947');
  // The red lean-to and ochre side were visible on the 2025 panorama.
  block(c.b,f,0,side,-.411,2.509,-10.325,.001,paint(ochre));
  for(const d of [.043,-10.29]){
    const p=f.point;
    c.b.face(p(0,2.489,d),p(side,2.489,d),p(side,3.547,d),paint(ochre));
  }
  rake(c,fs[3],-.371,fs[3].length+.325,3.581,2.465,-side-.057,.422,'#985044');
  boards(c,f,.144,side,.224,2.483,ochre,.018,.141);
  light(c,f,3.536,1.196,1.946,1.047,3,1,trim,.021,true);
  threshold(c,f,1.135,.395,.98,'#76503d');
  path(c,[place(f,1.135,.743),place(f,1.2,4.37),place(f,2.498,7.104)],1.145);
  pickets(c,[place(f,3.328,1.536),place(f,4.452,3.154),place(f,22.574,3.142)],.854,'#695d4e');
}

function riverGate(c){
  const f=wallFrame([-4567.797,655.59],[-4548.24,664.282],0);
  const brick=paint('#ad5e46'),cement=paint('#a19b8d'),gray=paint('#778487'),mid=11.57;
  const y=(u)=>ground(c,f,u);
  const pier=x=>{
    const h=y(x);
    block(c.brick,f,x-.182,x+.182,h-.297,h+1.751,-.186,.212,brick);
    block(c.b,f,x-.223,x+.222,h+1.699,h+1.802,-.244,.253,cement);
    block(c.b,f,x-.126,x+.127,h+1.802,h+1.936,-.14,.163,brick);
  };
  for(const [a,b]of [[0,3.886],[3.886,7.158],[7.158,mid-1.076],[mid+1.076,16.567],[16.567,f.length]]){
    const gates=a===0||b===f.length;
    pier(a);
    const h=Math.max(y(a),y(b));
    block(c.b,f,a,b,Math.min(y(a),y(b))-.28,h+1.387,-.063,.081,gates?gray:cement);
    contact(c,f,a,b,-.07,.062);
    if(!gates)for(const dh of [.46,.92,1.369])plane(c.b,f,a,b,h+dh,h+dh+.022,.091,paint('#6b625b'));
  }
  pier(f.length);pier(mid-1.076);
  // Brick voussoirs around an open pedestrian arch, with a folded steel leaf.
  const base=y(mid)+1.693;
  const p=(t,r,d)=>f.point(mid+r*Math.cos(t),base+r*Math.sin(t),d);
  for(let j=0;j<19;j++){
    const a=Math.PI*j/19,b=Math.PI*(j+1)/19;
    const col=j%2?brick:paint('#a0503e');
    for(const d of [-.173,.185])c.b.quad(p(a,.884,d),p(a,1.244,d),p(b,1.244,d),p(b,.884,d),col);
    for(const r of [.884,1.244])c.b.quad(p(a,r,-.173),p(a,r,.185),p(b,r,.185),p(b,r,-.173),r===.884?paint('#7b493b'):cement);
    c.detail(n=>beam(n,p(a,.89,.192),p(a,1.22,.192),.016,.02,cement));
  }
  block(c.b,f,mid+.871,mid+.918,y(mid)+.081,y(mid)+1.593,-1.517,.017,gray);
  return place(f,mid,0);
}
function towerRoof(c,f){
  const ridge='#9d4f39',board=paint('#dbd6c9');
  const wings=[[0,3.316,2.116],[3.316,8.85,2.972],[8.85,12.243,2.072]];
  for(const [j,[a,b,h]]of wings.entries()){
    const low=8.103,u=(a+b)/2,p=f.point;
    for(const d of [0,-10.22])c.b.face(p(a,low,d),p(b,low,d),p(u,low+h,d),board);
    for(const x of [a,b]){
      c.b.quad(p(x,low,-10.511),p(x,low,.302),p(u,low+h,.302),p(u,low+h,-10.511),paint(ridge));
      beam(c.b,p(x,low,.291),p(u,low+h,.291),.132,.156,trim);
    }
    c.detail(n=>{
      for(let i=1;i<Math.floor(h/.16);i++){
        const y=i*.16,dx=(b-a)*y/h*.5;
        plane(n,f,a+dx,b-dx,low+y,low+y+.023,.009,paint('#b3aa98'));
      }
      for(let i=0;i<2;i++)for(let v=0;v<11;v++){
        const d=-v+.16;
        beam(n,p(i?a:b,low,d),p(u,low+h,d),.053,.039,paint('#6d3b35'));
      }
    });
    light(c,f,u,j===1?8.185:8.771,.563,j===1?1.469:.611,1,0,paint('#a3a097'));
  }
  const steel=paint('#494642');
  block(c.b,f,3.044,9.139,8.033,8.168,-.087,1.526,steel);
  for(const y of [8.239,8.819])block(c.b,f,3.044,9.14,y,y+.046,1.495,1.552,steel);
  c.detail(n=>{
    for(let j=0;j<=12;j++){
      const x=3.044+j*.504;
      block(n,f,x-.017,x+.016,8.167,8.886,1.494,1.538,steel);
      if(j<12){
        for(const s of [1,-1])beam(n,f.point(x,8.518+s*.277,1.531),f.point(x+.505,8.518-s*.277,1.531),.026,.02,steel);
      }
    }
  });
}

export function tower(c,ring,Y){
  const fs=solid(c,ring,Y,8.116,'#ada491','stone',1.869,'#8d8373');
  const f=fs[3],m=f.length/2;
  const sand=paint('#b8ae99'),concrete=paint('#9b9486');
  for(const [i,a]of fs.entries()){
    surface(c.brick,a,0,a.length,7.74,8.124,.02,'#995a43');
    for(const y of [1.38,2.433,4.12,4.845,5.462,7.232])plane(c.b,a,.021,a.length-.021,y,y+.05,.012,concrete);
    for(let x=1.148;x<a.length;x+=2.93)plane(c.b,a,x,x+.04,1.83,7.75,.015,concrete);
    if(i===1){
      for(const x of [1.81,a.length*.514,a.length-1.75]){
        for(const y of [2.751,5.644])light(c,a,x,y,1.238,1.418,2,i+2,trim,.027);
      }
    }else if(i===2||i===0){
      for(const x of [1.271,a.length-1.271]){
        light(c,a,x,5.662,1.018,1.375,2,i+2,trim,.028);
      }
    }
  }
  for(const x of [1.957,f.length-1.953])for(const y of [2.667,5.521])light(c,f,x,y,2.028,1.363,3,2,trim,.017);
  for(const x of [m-2.797,m+2.797]){
    block(c.stone,f,x-.154,x+.154,-1.541,7.843,1.344,1.702,sand);
    contact(c,f,x-.154,x+.154,1.344,1.702);
    for(const y of [1.772,4.994,7.641])block(c.b,f,x-.198,x+.198,y,y+.109,1.302,1.75,metal);
  }
  block(c.stone,f,m-2.792,m+2.792,4.943,7.983,-.01,1.522,sand);
  light(c,f,m,6.052,5.158,1.478,6,5,trim,1.534);
  threshold(c,f,m,1.956,1.254,'#634334',1.813,2.123,true);
  for(const side of [-1,1]){
    const x=m+side*1.924;
    block(c.brick,f,x-.711,x+.711,-1.439,2.782,.063,1.519,paint('#965c47'));
    contact(c,f,x-.711,x+.711,.063,1.519);
    block(c.b,f,x-.733,x+.733,2.785,2.871,.067,1.543,concrete);
  }
  const west=fs[2];
  const wood=paint('#745d4f');
  block(c.brick,west,.214,6.596,-.972,3.466,-.067,2.995,paint('#9f694f'));
  block(c.b,west,.214,6.596,3.462,4.021,-.067,2.995,wood);
  contact(c,west,.214,6.596,0,2.995);
  for(const x of [.214,6.596])c.b.face(west.point(x,4.013,2.996),west.point(x,4.013,0),west.point(x,4.783,0),wood);
  rake(c,west,.013,6.821,4.792,4.011,-.016,3.167,'#8c5c43');
  boards(c,west,.231,6.567,3.472,4.006,wood,3.007,.185);
  towerRoof(c,f);
  const gate=riverGate(c);
  path(c,[place(f,m,4.192),place(f,m,8.022),gate,place(f,m,14.281)],1.464,'#a6a296');
}

export function greenHouse(c,ring,Y){
  const green='#295149',rail=paint('#4d6b39');
  const fs=solid(c,ring,Y,5.883,green,'b',.269,'#827969');
  for(const a of fs){
    surface(c.plaster,a,0,a.length,.273,3.128,.015,'#dedcce');
    block(c.b,a,0,a.length,3.087,3.172,-.103,.095,paint('#544733'));
    boards(c,a,.01,a.length,3.175,5.871,green,.014,.159);
  }
  gable(c,ring,Y,5.883,.78,'#6f716d',green,0,0,.555);
  const f=fs[0],u=6.615;
  light(c,f,8.41,1.373,.79,1.436,1,0,trim,.022);
  block(c.b,f,u-.627,u+.621,3.201,5.379,.014,.096,paint('#5c4936'));
  plane(c.b,f,u-.549,u+.542,3.261,5.261,.117,paint('#89593e'));
  block(c.b,f,u-1.713,u+1.713,3.054,3.193,-.037,1.065,paint('#655345'));
  block(c.b,f,u-1.719,u+1.719,3.163,4.228,1.014,1.081,rail);
  for(const x of [u-1.68,u+1.68]){
    block(c.b,f,x-.048,x+.048,3.168,4.221,.029,1.049,rail);
    block(c.b,f,x-.056,x+.056,-.538,5.645,.909,1.013,paint('#8c6a4a'));
  }
  boards(c,f,u-1.68,u+1.68,3.201,4.22,rail,1.094,.139);
  rake(c,f,u-1.86,u+1.86,5.754,5.606,.036,1.269,'#5c655a');
  plaque(c,f,.88,2.804,.066,'16',.48,.353,'#dadacc','#4d5b5d');
  const side=fs[3];
  light(c,side,5.343,4.113,1.648,1.275,2,3,trim,0,true);
  light(c,side,3.078,1.227,1.177,1.474,2,1,trim,.033);
  threshold(c,side,7.141,.377,1.058,'#635442',.591);
  rake(c,side,6.169,8.28,2.922,2.647,-.031,1.194,'#8e8c85');
  path(c,[place(side,7.141,.631),place(f,-1.262,-1.749),place(f,-1.191,1.658),place(f,-1.172,5.72)],1.14);
  for(const i of [1,2])for(const y of [1.224,4.201]){
    for(const x of [2.14,fs[i].length-2.249])light(c,fs[i],x,y,1.285,1.293,2,i,trim,.016);
  }
}
