// Bare concrete steps, grassed verges and the field track under the south
// postern, as seen when the hill panorama is turned through 180 degrees.
// Use the alignment of OSM 93770222. At the bend concrete gives way to earth.
import {beam,shell,disc} from './plant.js';
import {block} from './architecture.js';
import {col} from './ne_pol_houses.js';
import {grid,volume,metal,oak} from './west_nikif_shapes.js';

const edge=col('#959791'),face=col('#aeb5b3'),joint=col('#92938b'),sawn=col('#6e553b');
const shades=['#c8ced0','#d0d3d3','#ccd2d2','#cdd1ce','#c9d1d2'].map(col);

function paving(c){
  const x=-39254.3,z=10535,dx=.3,dz=33;
  const s=grid(c,x,z,-Math.atan2(dx,dz)*180/Math.PI,c.at(x,z));
  const {p,level}=s;
  const width=.412;
  // The original concrete strip is narrower than the worn path. It
  // wanders a little along the packed margin and straightens at the gate.
  const offset=t=>t<2.16?0:t<23?-.153*(t-2.16)/20.84:
    t<25.61?-.153+.132*(t-23)/2.61:-.021;
  const center=t=>level(offset(t),t);
  const top=t=>Math.max(center(t),level(offset(t)+width,t),level(offset(t)-width,t))+.121;
  const run=(a,b,plain=false)=>{
    const length=b-a;
    const n=Math.ceil(length/1.52);
    const point=(x,t)=>p(x+offset(t),t,center(t)*.56+level(x+offset(t),t)*.44+.124);
    for(let j=0;j<n;j++){
      const start=a+j*length/n,end=a+(j+1)*length/n;
      const w=width+Math.sin(start*12.46)*.021,sw=width+Math.sin(end*12.46)*.021;
      const m=Math.max(1,Math.ceil((end-start)/.493));
      for(let k=0;k<m;k++){
        const t=start+(end-start)*k/m,v=start+(end-start)*(k+1)/m;
        const l=w*(1-k/m)+sw*k/m,r=w*(1-(k+1)/m)+sw*(k+1)/m;
        const fill=shades[(j*3+2)%shades.length];
        c.b.quad(point(-l,t),point(l,t),point(r,v),point(-r,v),fill);
        for(const sign of [-1,1]){
          c.detail.quad(point(sign*l,t),point(sign*r,v),
            p(sign*r+offset(v),v,center(v)-.192),p(sign*l+offset(t),t,center(t)-.192),edge);
        }
      }
      const l=point(-sw,end),r=point(sw,end);
      if((j+1<n||!plain)&&j%4!==1)beam(c.fine,l,r,.009,.011,joint);
      if(j%3===0){
        const fract=(u,t)=>{
          const q=point(u,start+length/n*t);
          q[1]+=.009;return q;
        };
        const sign=j%2?-1:1;
        const flake=[fract(sign*w,.47),fract(sign*w*.731,.413),fract(sign*w*.61,.445),fract(sign*w*.51,.432-j*.0032)];
        for(let i=1;i<flake.length;i++)beam(c.fine,flake[i-1],flake[i],.009,.01,joint);
      }
    }
  };
  function steps(a,b,n){
    const tread=(b-a)/n;
    for(let j=0;j<n;j++){
      const t=a+j*tread,hi=top(t),w=width+.015*Math.cos(j*7.81);
      const frame=s.line(w+offset(t),t,-w+offset(t),t);
      // Follow each surveyed elevation instead of levelling the whole grade.
      block(c.b,frame,0,2*w,hi-.34,hi-.045,-.005,tread,face);
      block(c.detail,frame,-.012,2*w+.012,hi-.046,hi,-.008,tread+.006,shades[j%5]);
      c.collision.flight(frame,-.01,2*w+.01,tread,tread,hi,0,1);
      if(j%3!==0){
        const q=frame.point(.18+((j*7)%11)*.06,hi+.004,tread-.007);
        const r=frame.point(.224+((j*7)%11)*.06,hi+.004,tread-.054);
        beam(c.fine,q,r,.008,.011,joint);
      }
    }
  }
  // The wider landing through the arch is a short flight itself, with a
  // horizontal tread over the narrow concrete strip. Register that level
  // in the same world frame used by the walker's feet.
  const landing=s.line(1.038,-.825,-1.038,-.825);
  const h=top(-.825);
  block(c.b,landing,0,landing.length,h-.629,h-.053,0,1.866,face);
  block(c.b,landing,-.014,landing.length+.014,h-.054,h,0,1.88,shades[1]);
  c.collision.flight(landing,0,landing.length,1.88,1.88,h,0,1);
  steps(1.043,2.163,2);
  run(2.163,25.61,true);
  steps(25.61,30.717,11);
  run(30.717,32.762,false);
}

function bench(c,x,z,a,w,dye){
  const s=grid(c,x,z,a,c.at(x,z));
  const {p,q}=s;
  c.collision.insert([[q(-w/2,-.246),q(w/2,-.246),q(w/2,.208),q(-w/2,.208)]]);
  for(const u of [-w*.356,w*.356]){
    for(const v of [-.15,.15]){
      const y=s.level(u,v);
      beam(c.detail,p(u,v,y-.165),p(u,v,.437),.062,.067,metal);
    }
    beam(c.detail,p(u,-.141,.332),p(u,-.251,.898),.055,.053,metal);
    beam(c.detail,p(u,-.205,.404),p(u,.217,.404),.064,.061,metal);
  }
  for(let j=0;j<3;j++){
    const l=-.19+j*.143;
    volume(s,[-w/2,w/2,l,l+.126],.414,.473,j===2?sawn:dye,c.detail);
  }
  for(let j=0;j<2;j++){
    const l=-.252+j*.026;
    volume(s,[-w/2,w/2,l,l+.049],.781-j*.135,.897-j*.135,j===1?oak:dye,c.detail);
  }
  for(const u of [-w*.35,w*.35]){
    for(const y of [.712,.827]){
      const [a,b]=s.q(u,-.197);
      shell(c.fine,a,b,s.y+y,s.y+y+.028,.019,.019,metal,5);
    }
  }
}

const stems=['#9a944e','#a49b60','#7b823d','#97a059','#bdac69','#928d48'].map(col);
const petals=['#eee3c0','#dee3bf','#f2d96e','#db97bb','#d7c174'].map(col);

// Grassy slope between the cemetery bushes and the bend. Broad clumps carry
// the silhouette. Two dozen umbellifers break the top of the bank.
function verge(c){
  let state=141006;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  function tuft(x,z,h,heads){
    const y=c.at(x,z),base=Math.min(y-.074,y-.129*h);
    const count=6+Math.floor(random()*5);
    for(let j=0;j<count;j++){
      const a=random()*Math.PI*2,co=Math.cos(a),si=Math.sin(a);
      const u=x+co*h*.102,v=z+si*h*.102;
      const reach=(.124+.281*random())*h,H=h*(.43+.54*random());
      const tone=stems[(random()*stems.length)|0],b=.011+h*.018;
      const tip=[u+co*reach,y+H,v+si*reach];
      c.fine.face([u-si*b,base,v+co*b],[u+si*b,base,v-co*b],tip,tone);
      if(heads&&j===0){
        const stem=[u+co*reach*1.25,y+H+.263*h,v+si*reach*1.25];
        beam(c.fine,[u,y,v],stem,.016,.017,tone);
        const petal=petals[(random()*petals.length)|0];
        for(let k=0;k<5;k++){
          const t=6.2831853*k/5;
          const end=[stem[0]+.074*Math.cos(t),stem[1]+.038,stem[2]+.074*Math.sin(t)];
          c.fine.face(stem,[end[0]-.018,end[1]+.028,end[2]],end,tone);
          disc(c.fine,end[0],end[2],end[1]+.017,.037,petal,5);
        }
      }
    }
  }
  for(const [a,b,d,e,h,n]of [
    [347.34,557.82,349.89,566.07,.644,93],
    [348.49,558.12,353.49,562.52,.736,72],
    [347.52,564.27,349.17,567.61,.584,34],
    [351.14,563.28,355.24,566.19,.857,61],
    [340.25,557.08,343.92,567.21,.952,79],
    [337.98,555.23,342.09,558.87,1.32,78],
    [339.93,555.03,342.38,556.92,.832,43],
    [344.12,562.35,344.82,566.81,.734,25],
    [352.48,565.91,359.79,567.29,.797,46],
    [354.31,567.4,355.61,571.5,.584,31],
    [355.54,568.32,360.78,572.1,.79,35],
    [360.11,572.73,365.88,578.46,.84,43],
    [344.1,570.63,348.17,576.96,.784,27],
    [336.78,565.71,344.0,569.64,.892,31],
    [331.75,557.99,339.77,561.43,1.13,178],
    [336.35,560.41,340.61,566.33,.987,126],
    [350.05,555.03,354.74,560.93,1.022,83],
    [339.78,553.97,343.61,555.17,.42,29],
    [340.27,550.79,344.08,554.92,.267,39],
    [342.18,546.62,343.74,551.22,.385,27],
    [349.21,545.12,350.31,553.37,.368,27],
    [347.66,551.48,349.07,556.91,.29,23],
    [347.49,562.87,348.92,565.97,.41,44],
    [349.32,565.63,352.08,567.74,.485,28],
    [353.82,570.14,356.97,573.72,.62,33],
    [340.59,561.36,343.41,567.32,.86,38],
    [342.33,566.86,345.13,568.97,.73,39]
  ]){
    for(let j=0;j<n;j++)tuft(-39600+a+(d-a)*random(),10000+b+(e-b)*random(),h*(.67+.48*random()),j%14===3);
  }
}

// Narrow shoots breaking the outline of the larger, instanced crowns.
// In the photos a young willow crosses the lower courses of the white
// return wall. The poplar has green suckers down to the height of the seat.
function shoots(c,x,z,stems,paint){
  const y=c.at(x,z),tau=Math.PI*2;
  const bark=col('#5e553c');
  const leaf=paint.map(col);
  let i=0;
  function branch(a,b,n,reach,rad){
    beam(c.fine,a,b,rad,rad,bark);
    for(let j=0;j<n;j++){
      const t=(j+.51)/n;
      const turn=j*2.32+i*.62,si=Math.sin(turn),co=Math.cos(turn);
      const len=reach*(.75+.248*Math.sin(i*3.67+j*1.64));
      const l=tau*.278*Math.sin(j*91.74+i*.153);
      const high=tau*.089+l*.234;
      const p=a.map((v,j)=>v+t*(b[j]-v));
      const q=[p[0]+co*len*.478,p[1]+len*.326,p[2]+si*len*.478];
      const r=[p[0]+co*len,p[1]+len*Math.sin(high),p[2]+si*len];
      for(let k=0;k<2;k++){
        const side=k===0?-1:1,w=side*len*.179;
        const u=[q[0]+si*w,q[1]+.18*w,q[2]-co*w];
        const dye=leaf[(i*5+j*11+k)%leaf.length];
        c.fine.face(p,u,q,dye);c.fine.face(q,u,r,dye);
      }
      i++;
    }
  }
  for(const [a,b,h,r,n]of stems){
    const start=[x,y+r,z],tip=[x+a,y+h,z+b];
    const step=(t,u)=>[x+a*t+u*b,y+r+(h-r)*t,z+b*t-u*a];
    beam(c.fine,start,step(.52,-.071),.033,.034,bark);
    branch(step(.52,-.071),tip,26,.186,.019);
    for(let j=0;j<n;j++){
      const t=.318+j*.62/n;
      const angle=j*2.4+i*.391;
      const w=Math.min((h-r)*.33,.47)*(.83+.27*Math.cos(3.54*j));
      const begin=step(t,-.062);
      const q=[begin[0]+w*Math.cos(angle),begin[1]+w*.78,begin[2]+w*Math.sin(angle)];
      branch(begin,q,9,.178,.011);
    }
  }
}

export function southHill(c){
  paving(c);
  bench(c,-39248.02,10568.53,23.41,1.811,col('#55462e'));
  bench(c,-39242.19,10574.85,27.47,1.867,col('#8b6344'));
  // A small painted litter bin stands against the lower bench.
  const x=-39241.12,z=10575.14,y=c.at(x,z);
  shell(c.detail,x,z,y-.111,y+.59,.16,.204,col('#42848b'),9);
  shell(c.detail,x,z,y+.59,y+.624,.217,.216,metal,9);
  disc(c.detail,x,z,y+.605,.186,col('#313332'),9);
  verge(c);
  shoots(c,-39261.02,10555.67,[
    [.068,-.069,3.708,-.17,12],[-.309,.178,3.196,-.13,11],[.339,-.212,2.97,-.13,10]
  ],['#697530','#4b722f','#739242','#879b52']);
  shoots(c,-39248.66,10568.95,[
    [-.39,.63,2.64,.33,10],[.49,.672,2.27,.44,9],[.669,-.533,2.398,.67,9],
    [-.66,-.31,2.18,.458,8]
  ],['#515c2b','#52652b','#495b31','#688142']);
}
