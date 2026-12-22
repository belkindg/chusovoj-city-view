// Layout measured along the palace axes. North side on Oktyabrskaya,
// south side on Shkolnaya. The gate opposite leads into the art school.
import * as THREE from 'three';
import { wallFrame,renderSign } from './architecture.js';
import { beam,disc,shell,dome,pipe } from './plant.js';
import { plan,point,fountain,chess } from './kdc_plan.js';
import { binoculars } from './kdc_monuments.js';

const C=v=>new THREE.Color(v),TAU=2*Math.PI;
const iron=C('#303a39'),zinc=C('#a3aca9'),shellac=C('#674b35'),stone=C('#b4ab9b'),pave=C('#a9a397');
const grass=C('#7e9256'),leaf=C('#4d7337'),hedge=C('#56723f'),soil=C('#604a39'),bush=C('#6c3642');
const white=C('#ede8da'),black=C('#393839'),shade=C('#7a7165'),grey=C('#a6a39a'),clay=C('#bc5143');
const flowers=['#f5e7c4','#e56d64','#ffd087','#ae3750','#fff8da'].map(C);
const angle=(i,n)=>TAU*i/n;
function globe({trim,at},s,q){
  const [x,z]=plan(s,q),y=at(s,q);
  shell(trim,x,z,y-.09,y+.55,.094,.082,iron,7);
  shell(trim,x,z,y+.52,y+3.25,.051,.035,iron,7);
  shell(trim,x,z,y+3.22,y+3.35,.073,.14,iron,8);
  shell(trim,x,z,y+3.35,y+3.53,.142,.198,white,9);
  shell(trim,x,z,y+3.53,y+3.65,.198,.143,white,9);
  shell(trim,x,z,y+3.65,y+3.72,.144,0,white,9);
}
function plantRow({trim,at},a,l,b,r,y,tone,n,flower=false){
  for(let i=0;i<n;i++){
    const f=(i+.5)/n,s=a+(b-a)*f,q=l+(r-l)*f;
    const [x,z]=plan(s+.064*Math.sin(5*i),q+.07*Math.cos(4*i)),h=at(s,q)+y;
    const R=(flower?.255:.33)*(1+.18*Math.cos(i*4.37)),top=h+.203+.056*Math.sin(i*2.5);
    shell(trim,x,z,h-.1,top,R*.56,R,tone,5);
    shell(trim,x,z,top,top+.088,R,.071,tone,5);
    if(flower){
      const a=x+.085*Math.sin(i*3),b=z+.091*Math.cos(i*7);
      shell(trim,a,b,top+.029,top+.124,.103,.069,flowers[(i*7)%5],5);
    }
  }
}
function boxwood({body,at},a,l,b,r,h=.88,w=1,tone=hedge){
  const count=Math.ceil(Math.hypot(b-a,r-l)/1.4);
  const p=(i,delta)=>{
    const s=a+(b-a)*i/count,q=l+(r-l)*i/count;
    return point(s,q,at(s,q)+delta);
  };
  for(let i=0;i<count;i++){
    const t=(i%3===2?.972:1);
    beam(body,p(i,h*.53),p(i+1,h*.53),w,h*.87,tone);
    beam(body,p(i,h*.98*t),p(i+1,h*.98*t),w*.84,.18,tone.clone().multiplyScalar(1.12*t));
  }
}
function flowerHook({trim,at},s,q){
  const y=at(s,q);
  const p=(a,h)=>point(s+a,q,y+h);
  beam(trim,p(0,0),p(0,2.49),.049,.049,iron);
  for(const k of [-1,1]){
    pipe(trim,[p(0,2.17),p(.29*k,2.49),p(.55*k,2.28)],.027,iron,5);
    const [x,z]=plan(s+.55*k,q);
    shell(trim,x,z,y+1.66,y+1.91,.147,.299,shellac,8);
    for(const t of [-.27,.27])beam(trim,p(.55*k,2.29),p(.55*k+t,1.87),.012,.012,iron);
    for(let i=0;i<10;i++){
      const t=angle(i,10),u=x+.224*Math.cos(t),v=z+.224*Math.sin(t);
      shell(trim,u,v,y+1.84,y+2,.09,.154,leaf,5);
      shell(trim,u,v,y+2,y+2.1,.153,.049,flowers[(i+k+1)%5],5);
    }
  }
}

function fountainCourt(env){
  const {body,trim,pad,at,bench,collision}=env;
  const [s,q]=fountain,[x,z]=plan(s,q),R=5.08,y=at(s,q)+.138;
  const bowl=C('#986f55'),lip=C('#c39e7b'),tile=C('#b79879'),aqua=C('#7bb5b9');
  pad(-63.6,-38.8,31.2,48.7,stone,.138);
  disc(body,x,z,y+.019,R+2.66,pave,64);
  shell(body,x,z,y-.15,y+.728,R,R,bowl,60);
  shell(body,x,z,y+.11,y+.677,R-.34,R-.34,tile,60);
  shell(body,x,z,y+.728,y+.728,R,R-.34,lip,60);
  shell(body,x,z,y+.683,y+.72,R+.044,R+.044,lip,60);
  disc(body,x,z,y+.581,R-.316,aqua,60);
  const radial=(i,n,r,h)=>[x+Math.cos(angle(i,n))*r,y+h,z+Math.sin(angle(i,n))*r];
  for(let j=0;j<60;j++)beam(trim,radial(j,60,R+.002,.035),radial(j,60,R+.002,.685),.018,.018,lip);
  const jet=C('#d5e9df'),spray=C('#aed9dc');
  // The fountain has a ring of small inward arching jets, with one
  // central vertical spray. Heights match the basin rim in the side view.
  for(let i=0;i<24;i++){
    const p=j=>radial(i,24,4.44-1.9*j/9,.579+.745*4*j/9*(1-j/9));
    for(let j=0;j<9;j++)beam(trim,p(j),p(j+1),.035,.027,(j+i)%5===0?spray:jet);
    const [a,,b]=p(9);
    disc(trim,a,b,y+.599,.128,jet,6);
  }
  shell(trim,x,z,y+.56,y+.82,.264,.16,bowl,10);
  for(let i=0;i<8;i++){
    const p=j=>radial(i,8,.063+.71*j*j/64,.776+(i%2?1.05:1.38)*4*j/8*(1-j/8)-.195*j/8);
    for(let j=0;j<8;j++)beam(trim,p(j),p(j+1),.044,.047,i%2?spray:jet);
  }
  collision.insert([Array.from({length:28},(_,j)=>[x+Math.cos(angle(j,28))*R,z+Math.sin(angle(j,28))*R])]);
  for(const u of [-56.9,-45.5])bench(u,47.2,249,.14);
  for(const u of [-60.9,-40.7])for(const v of [36,41.1])bench(u,v,u<s?339:159,.135);
  for(const u of [-65,-36,-29,-21.6])flowerHook(env,u,43.2);
  pad(-38,-20,40.9,45.1,soil,.15);
  for(let i=0;i<4;i++)plantRow(env,-37.6,41.4+i,-20.5,41.4+i,.14,leaf,38,true);
}

function chessCourt({body,trim,pad,at,collision}){
  const [s,q]=chess,[x,z]=plan(s,q),h=at(s,q)+.149;
  pad(-38,-13.8,-55.4,-25.2,pave,.117);
  disc(body,x,z,h,10.22,stone,64);
  const step=1.173;
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const a=s+(i-4)*step,b=q+(j-4)*step;
    body.quad(point(a,b,h+.017),point(a+step,b,h+.017),point(a+step,b+step,h+.017),
      point(a,b+step,h+.017),(i+j)%2?black:white);
  }
  // Curved bench sections stop short of all four radial approaches.
  const p=(t,r,y)=>point(s+r*Math.cos(t),q+r*Math.sin(t),h+y);
  for(let arm=0;arm<4;arm++){
    let start=arm*Math.PI/2+.19;
    const band=[];
    for(let j=0;j<12;j++){
      const end=start+(Math.PI/2-.38)/12;
      const xy=(t,r)=>{const [x,,z]=p(t,r,0);return [x,z];};
      band.push(xy(start,9.49));band.unshift(xy(start,9.99));
      if(j===11){band.push(xy(end,9.49));band.unshift(xy(end,9.99));}
      beam(body,p(start,9.74,.223),p(end,9.74,.223),.552,.456,white);
      for(const r of [9.57,9.75,9.93])beam(trim,p(start,r,.476),p(end,r,.476),.156,.056,shellac);
      start=end;
    }
    collision.insert([band]);
    const a=arm*Math.PI/2;
    const [xx,zz]=plan(s+11.18*Math.cos(a+.21),q+11.18*Math.sin(a+.21));
    shell(trim,xx,zz,h-.132,h+.68,.216,.25,iron,9);
  }
}

function playCourt({body,trim,pad,at,stop,bench}){
  // Charcoal rubber surface and compact orange climbing tower in the
  // western birch grove. The exact climbing equipment is approximate.
  pad(-87,-64,-52.5,-32.5,C('#515b60'),.155);
  const s=-76.5,q=-42.3,y=at(s,q)+.18;
  const p=(a,b,h)=>point(s+a,q+b,y+h);
  const orange=C('#d36d27'),dark=C('#424041'),tan=C('#b8976c');
  for(const a of [-.74,.74])for(const b of [-.72,.72])beam(body,p(a,b,-.23),p(a,b,2.75),.096,.096,dark);
  for(const b of [-.71,.71])beam(trim,p(-.7,b,2.45),p(.7,b,2.45),.076,.066,dark);
  beam(body,p(-.84,0,1.49),p(.84,0,1.49),1.54,.157,tan);
  for(const k of [-1,1]){
    beam(trim,p(k*.7,-.69,2.13),p(k*.7,.69,2.13),.104,.93,orange);
    beam(trim,p(k*.43,-.7,1.47),p(k*.43,-2.76,.12),.091,.16,orange);
    beam(trim,p(k*.58,.68,1.53),p(k*.58,2.22,.04),.069,.069,dark);
  }
  body.quad(p(-.43,-.67,1.52),p(.43,-.67,1.52),p(.43,-2.77,.13),p(-.43,-2.77,.13),zinc);
  for(let i=0;i<7;i++){
    const v=.84+.21*i,h=1.47-.206*i;
    beam(trim,p(-.58,v,h),p(.58,v,h),.19,.063,tan);
  }
  // Low circular balance frame visible beside the tower.
  for(let i=0;i<10;i++){
    const t=angle(i,10),t2=angle(i+1,10);
    const ring=(a,h)=>p(3.7+1.47*Math.cos(a),.25+1.47*Math.sin(a),h);
    beam(trim,ring(t,.06),ring(t,.65),.047,.047,dark);
    beam(trim,ring(t,.65),ring(t2,.65),.084,.086,orange);
  }
  stop(s-.76,s+.76,q-2.71,q+2.17);
  bench(-62.6,-43.2,159);
  bench(-62.6,-48.7,159);
  bench(-47,-52.7,69);
  bench(-43,-52.7,69);
}
function busStop({body,trim,at,pad,deck,scene,stop}){
  const s=-3.6,q=-65.9,h=at(s,q)+.17;
  const p=(a,b,y)=>point(s+a,q+b,h+y);
  pad(-15.9,3.6,-70.3,-60.5,pave,.168);
  // The 2025 open shelter replaced the old enclosed box. Axis along Oktyabrskaya.
  for(const a of [-3.2,-1.6,0,1.6,3.2]){
    for(const b of [-.86,.86])if(Math.abs(a)>3||b>0)
      beam(body,p(a,b,-.17),p(a,b,2.33),.067,.067,iron);
    const ribbon=i=>p(a,-1.16+.29*i,2.26+.289*Math.sin(i*Math.PI/8));
    for(let i=0;i<8;i++){
      beam(trim,ribbon(i),ribbon(i+1),.048,.061,iron);
      if(a<3.2){
        const t=([x,y,z])=>[x+1.49,y,z-.581];
        body.quad(ribbon(i),ribbon(i+1),t(ribbon(i+1)),t(ribbon(i)),C('#a48968'));
      }
    }
    if(a<3.2){
      beam(trim,p(a,.86,.16),p(a+1.6,.86,.16),.045,.039,iron);
      beam(trim,p(a,.86,.81),p(a+1.6,.86,.81),.045,.039,iron);
      for(let i=0;i<4;i++){
        const x=a+i*.4;
        beam(trim,p(x,.86,.18),p(x+.4,.86,.8),.024,.024,iron);
        beam(trim,p(x,.86,.8),p(x+.4,.86,.18),.024,.024,iron);
      }
    }
  }
  for(const b of [.19,.37,.55])beam(trim,p(-3.09,b,.47),p(3.09,b,.47),.153,.057,shellac);
  stop(s-3.13,s+3.13,q+.13,q+.94);
  const f=wallFrame(plan(s-3.18,q-1.19),plan(s+3.18,q-1.19),h);
  renderSign(scene,f,3.18,2.24,.028,'ДКМ',1.16,.302,'#165393','#fff9df','street');
  beam(body,p(-4.2,-1,-.18),p(-4.2,-1,3.34),.062,.062,zinc);
  deck(s-4.52,s-3.88,q-1.03,q-.975,h+2.42,h+3.37,C('#2662aa'));
  deck(s-4.47,s-3.93,q-1.056,q-1.028,h+2.75,h+3.29,white,trim);
  deck(s-4.4,s-4,q-1.073,q-1.047,h+2.84,h+3.17,iron,trim);
  deck(s-4.35,s-4.05,q-1.082,q-1.06,h+2.98,h+3.13,white,trim);
}

export function gardens(env){
  const {pad,lane}=env;
  // North and south walks wrap the semicircular porticoes. The service
  // entrance is open between the transformer station and the back wall.
  pad(-87,1,-32.9,-18.27,pave,.097);
  pad(-86,1,20.52,33.72,pave,.105);
  pad(-95.8,-79.5,-32.8,33.68,pave,.111);
  pad(-106,-85.2,-2.7,3.59,pave,.134);
  pad(-106,-90.8,-50.1,-2.5,pave,.092);
  pad(-97,-93,-62.4,43.4,pave,.12);
  pad(-97,14,-62.7,-57.8,pave,.134);
  pad(-100,-11,-66.8,-64.4,pave,.128);
  pad(-90,-11,-52,-48.7,pave,.105);
  pad(-89,-85,-50,-30,pave,.109);
  pad(-67.8,-62,-51.6,-32.62,pave,.122);
  pad(-49.6,-46.6,-59.6,-50.38,pave,.14);
  pad(-36,-33,-60.2,-51,pave,.119);
  pad(-14.6,-3,-58.2,-21,pave,.128);
  pad(-5,21,-59.6,-55.4,pave,.122);
  pad(-5,21,-34.5,-19.2,pave,.158);
  pad(-6.72,19,13.54,32.1,pave,.146);
  pad(-6.08,1.02,-19.5,-13.55,pave,.132);
  pad(-77.3,-37,22.68,25.24,grass,.144);
  pad(-18.06,-6,24.84,27.12,grass,.147);
  pad(-79,-39.5,20.89,22.19,soil,.152);
  pad(-77,-34.7,-20.3,-18.52,soil,.149);
  pad(-95,2.3,47.3,49.5,pave,.105);
  pad(-18.7,-14.9,32.5,48.7,pave,.122);
  pad(-81.4,-77.2,31,48,pave,.122);
  pad(-68,-65.5,31,48,pave,.118);
  pad(-94.5,-2.2,54.8,61.9,C('#898987'),.09);
  pad(-54.2,-49.2,48.7,55.2,pave,.124);
  // The stall markings and parked cars on Shkolnaya share the surveyed row in old_approaches.
  for(const [s,q,r]of [[-93,-53,-34],[-86,35,46.5],[-89,35,46.5],[-66,35.1,45.8],[-65.2,35,45.8]])
    boxwood(env,s,q,s,r,1.39,1.02);
  boxwood(env,-76,35,-68.6,35,1.42,1.15);
  boxwood(env,-76,46,-68.8,46,1.42,1.15);
  for(const [s,q,r]of [[-76.8,-19.4,-35.2],[-75.5,21.49,-40.3]])plantRow(env,s,q,r,q,.146,leaf,93,true);
  fountainCourt(env);
  chessCourt(env);
  playCourt(env);
  busStop(env);
  for(const q of [-58.5,49.3])for(const s of [-91,-76,-62,-43,-29,-17,-6,10])globe(env,s,q);
  for(const q of [-31.8,32.8])for(const s of [-84,-66,-42,-13,13])globe(env,s,q);
  for(const q of [-39,-20,16,34])globe(env,-96.6,q);
}

function rail({at,trim,collision},a,l,b,r,ornate=false){
  const count=Math.ceil(Math.hypot(b-a,r-l)/2.58);
  const P=(i,y)=>{
    const s=a+(b-a)*i/count,q=l+(r-l)*i/count;
    return point(s,q,at(s,q)+y);
  };
  const f=wallFrame(plan(a,l),plan(b,r),0);
  collision.insert([[[0,.052],[f.length,.052],[f.length,-.052],[0,-.052]].map(([u,d])=>{
    const [x,,z]=f.point(u,0,d);return [x,z];
  })]);
  for(let i=0;i<=count;i++){
    beam(trim,P(i,.01),P(i,1.23),.056,.056,zinc);
    if(i===count)break;
    if(ornate){
      const H=x=>1.23+.218*Math.sin(x*Math.PI);
      beam(trim,P(i,.247),P(i+1,.247),.024,.036,zinc);
      for(let j=0;j<9;j++){
        const v=j/9,w=(j+1)/9;
        beam(trim,P(i+v,H(v)),P(i+w,H(w)),.033,.036,zinc);
        if(j>0)beam(trim,P(i+v,.19),P(i+v,H(v)),.017,.019,zinc);
      }
    }else{
      for(const y of [.41,.98,1.209])beam(trim,P(i,y),P(i+1,y),.047,.046,zinc);
      for(const v of [.14,.86])beam(trim,P(i+v,.417),P(i+v,1.207),.042,.046,zinc);
    }
  }
}

function crosswalk(env,q){
  const {at,pad,body,trim}=env;
  const middle=32.41-.037*q;
  for(let j=-7;j<=7;j++){
    const from=middle+j*.512;
    pad(from-.195,from+.195,q-1.73,q+1.73,j%2?C('#f4c957'):white,.099);
  }
  for(const side of [-1,1]){
    const x=middle+side*5.04,z=q+side*2.32,h=at(x,z);
    const p=(s,v,y)=>point(x+s,z+v,h+y);
    beam(body,p(0,0,.029),p(0,0,3.41),.084,.082,zinc);
    // Yellow reflective frame, blue field, white crossing and pedestrian.
    const sign=(u,v,y)=>{
      const B=(a,b,f)=>p(u+a,v+side*f,y+b);
      const square=(w,off,tone)=>trim.quad(B(-w,-w,off),B(w,-w,off),B(w,w,off),B(-w,w,off),tone);
      square(.46,.05,C('#d9e945'));
      square(.375,.063,C('#20599c'));
      trim.face(B(0,.337,.076),B(-.328,-.24,.076),B(.328,-.24,.076),white);
      for(const [a,b,c,d]of [[-.066,.058,.042,-.066],[.042,-.066,.134,-.181],[.014,-.061,-.084,-.181],[-.077,.02,-.154,-.065],[-.041,.038,.086,-.024]]){
        beam(trim,B(a,b,.09),B(c,d,.09),.047,.039,black);
      }
      const [xx,yy,zz]=B(-.071,.127,.089);shell(trim,xx,zz,yy-.042,yy+.047,.042,.04,black,7);
    };
    sign(0,0,2.83);
    if(side<0){
      pipe(trim,[p(0,0,3.35),p(0,0,4.51),p(.61,0,5.27),p(1.38,0,5.47),p(4.22,0,5.47)],.063,zinc,6);
      sign(3.95,0,5.47);
    }
  }
}

function school(env){
  const {pad,at,lane,body,trim,deck}=env;
  // The panel around the main school walkway is a planted garden,
  // including four pines and the stone mosaic in the northern lawn.
  pad(43.37,59.73,-22.3,17.05,grass,.232);
  pad(44.1,60.1,-45.5,-20.6,grass,.11);
  // Идём по поверхности плит до первой ступени крыльца.
  for(const [a,b,h] of [[38.6,43.7,.176],[43.68,61.3,.247]]){
    pad(a,b,-3.45,.26,stone,h);
    env.path(a,b,-3.45,.26,(s,q)=>at(s,q)+h);
  }
  pad(41.1,60.38,-30.83,-27.87,pave,.156);
  lane(55,-29.5,61.94,-16.22,2.46,pave,.26);
  pad(60.27,62.34,-17.22,15.32,pave,.217);
  for(const [a,b]of [[-17.9,-4.28],[1.24,15.36]]){
    // Подстриженные кусты с просветами между кронами. К дорожке
    // обращены узкие цветочные полосы и светлая кромка газона.
    for(const u of [46.16,58.28]){
      plantRow(env,u,a,u,b,.313,bush,24);
      plantRow(env,u+.348,a+.18,u+.348,b-.12,.273,leaf,23);
    }
    for(const v of [a,b]){
      plantRow(env,46.15,v,58.21,v,.324,hedge,22);
      const k=v===a?1:-1;
      plantRow(env,46.32,v+.441*k,58.13,v+.441*k,.331,bush,23);
      plantRow(env,46.72,v+.943*k,57.81,v+.943*k,.25,leaf,28,true);
    }
    const edge=b<0?b+.81:a-.98;
    for(let i=0;i<8;i++){
      const s=43.68+i*2.077;
      beam(body,point(s,edge,at(s,edge)+.273),point(s+2.055,edge,at(s+2.055,edge)+.273),.103,.099,white);
    }
  }
  const s=55.22,q=-40.05;
  pad(s-3.07,s+3.07,q-3.03,q+3.03,white,.202);
  pad(s-3.2,s+3.2,q-3.16,q+3.16,iron,.173);
  const emblem=(a,b,offset)=>point(s+a,q+b,at(s+a,q+b)+.229+offset);
  for(let i=0;i<32;i++){
    const t=angle(i,32),v=angle(i+1,32);
    beam(trim,emblem(2.3*Math.cos(t),2.3*Math.sin(t),0),emblem(2.3*Math.cos(v),2.3*Math.sin(v),0),.215,.042,iron);
  }
  pipe(trim,[[1.6,.29],[1.08,-.44],[.27,-.52],[-.34,.53],[-1.13,.66],[-1.42,.07],
    [-1.05,-.62],[-.4,-.54],[-.22,.12],[-.74,.29],[-.85,-.04]].map(([a,b])=>emblem(a,b,.039)),.115,C('#b1892e'),6);
  beam(trim,emblem(-1.8,.25,.06),emblem(1.68,-.15,.06),.117,.07,iron);
  for(const [a,l,b,r]of [[43,-58,43,-31.1],[43,-27.9,42.54,-3.5],[42.53,.36,42.33,14.72],[43,-58,77,-58],[77,-58,78,-22]])
    rail(env,a,l,b,r,true);
  // Pink retaining wall and the short stair to the viewing platform at
  // the south end of the school fence. The yellow binoculars arrived in 2026.
  const pink=C('#db847f'),y=at(44.62,19.16)+.79;
  deck(40.68,44.7,14.82,23.3,y-1.61,y,grey);
  for(const [a,b,l,r]of [[40.61,40.84,14.74,23.36],[40.8,44.7,14.79,15.04],[40.8,44.7,23.12,23.33]]){
    deck(a,b,l,r,y-.22,y+1.01,pink);
    deck(a-.013,b+.013,l-.014,r+.014,y+1.01,y+1.065,clay,trim);
  }
  env.stop(40.61,40.84,14.74,23.36);
  env.stop(40.8,44.7,14.79,15.04);
  env.stop(40.8,44.7,23.12,23.33);
  env.path(40.8,44.69,15,23.12,y);
  const t=.329,count=4;
  for(let i=0;i<count;i++){
    deck(44.7+i*t,44.7+(i+1)*t,15.03,23.13,y-1.43,y-i*.161,stone);
    env.path(44.7+i*t,44.7+(i+1)*t,15.03,23.13,y-i*.161);
  }
  pad(45.94,62.34,16.69,23.4,pave,.216);
  env.path(44.7+count*t,62.34,16.69,23.4,(s,q)=>at(s,q)+.216);
  pad(53.66,62.34,15.02,16.72,pave,.211);
  binoculars(env,42.28,21.5,y);
  for(let s=44.7;s<63;s+=1.56){
    const b=Math.min(63,s+1.56),p=(a,h)=>point(a,23.16,at(a,23.16)+h);
    beam(body,p(s,.87),p(b,.87),.236,1.94,pink);
    beam(trim,p(s,1.87),p(b,1.87),.311,.082,clay);
    beam(trim,p(s,.147),p(b,.147),.248,.31,grey);
  }
  env.stop(44.7,63,23.05,23.3);
}
export function frontage(env){
  const {pad,lane,at,trim}=env;
  // Green island between the two gaps in front of the portico.
  pad(17.09,23.57,-14.4,9.91,grass,.266);
  for(const v of [17.02,23.64])lane(v,-14.51,v,10,.176,grey,.293);
  for(const v of [-14.43,9.94])lane(17.15,v,23.54,v,.164,grey,.294);
  for(const s of [17.63,22.97])boxwood(env,s,-13.96,s,9.51,.594,.68);
  for(const q of [-13.71,9.31])boxwood(env,17.7,q,22.9,q,.58,.63);
  for(let i=0;i<3;i++)plantRow(env,19.19+i,-12.6,19.19+i,8,.25,leaf,49,true);
  rail(env,23.7,-13.87,23.64,9.47);
  for(const q of [-18,13.57])for(let i=0;i<6;i++){
    const a=22.9,z=q+i*.995,[x,v]=plan(a,z);
    dome(trim,x,v,at(a,z)+.181,.219,.217,clay,8);
  }
  for(const [a,l,b,r]of [[26.85,-53,26.2,-33],[25.9,-26.16,25.68,-22.4],[38.68,-52.1,38.02,-33.1],
    [37.96,-26.38,37.09,16.48],[36.8,23.7,36.02,59.4],[24.45,24.23,23.3,53.36],
    [37,61,48.33,84.72],[48.86,85.49,53.4,92.94],[56.97,98.96,63.94,110.81]])
    rail(env,a,l,b,r);
  crosswalk(env,-29.49);crosswalk(env,20.14);
  const yard=C('#8c8a81');
  // Keep the entrance into the courtyard of 40A clear of the metalwork.
  pad(37.31,94.7,23.42,36.98,yard,.134);
  pad(77.5,98.54,16.8,46.7,yard,.157);
  lane(39.2,30.13,55,39.27,4.1,yard,.146);
  lane(67.6,36,76.64,54.8,4.27,yard,.128);
  lane(80.5,34.81,93.61,60.7,4.05,yard,.147);
  lane(83.26,28.76,82.16,-36.9,3.66,yard,.101);
  lane(81.66,-36.9,80.1,-59.2,3.28,yard,.117);
  lane(83.36,-6,94.54,-5.4,3.23,yard,.11);
  lane(40.8,36.6,41.25,60.7,2.54,pave,.144);
  lane(41.24,60.54,63.9,106.18,2.64,pave,.15);
  lane(54.5,92.99,70.61,92.36,3.45,pave,.16);
  lane(57.11,96.86,63.3,93.08,2.43,pave,.154);
  lane(67.75,85.45,73.15,99.67,2.23,pave,.177);
  for(const [s,q]of [[48.91,55.6],[57.31,86.8],[84.9,73.9],[92.17,93.56],[71.74,18.13]])globe(env,s,q);
  school(env);
}

