// Дороги, подходы, уличный свет и общие водоразборные точки.
import { block } from './architecture.js';
import { beam } from './plant.js';
import { wall, paints, roof, post, strip, skin, dark, timber, zinc, iron, cream, green, tar } from './ne_vse_geometry.js';
import { homesteads } from './peak_vse_yards.js';
const [dirt,stone,verge,ruts,path,track,soil,board,oiled]=paints(
  '#c6b38d #bda87e #b3a078 #cdb88e #c2ae89 #998f69 #987e59 #998363 #8b7252');
const [glass,shade,mast,cap,blue,water,wood]=paints('#e2deb9 #566456 #866846 #eae7d9 #498784 #596c69 #af8c66');

function road(b,[width,kind,p],idx){
  const faint=kind==='track',turn=idx%4;
  const lift=.094+.009*turn;
  const fill=faint?track:turn%2===0?dirt:stone;
  // The shoulders and wheel marks follow the same bends as the carriageway.
  if(width<2)return strip(b.soil,b.at,p,width,path,.076,1.36);
  const band=faint?.364:.332,dist=faint?.66:.77;
  const outer=width/2-dist-band/2;
  for(const s of [-1,1]){
    // Abutting bands share every elevation sample. A texture laid over
    // a separate, wider strip would break up on a cross-slope.
    strip(b.soil,b.at,p,.288,verge,lift,1.71,s*(width/2+.144));
    strip(b.soil,b.at,p,outer,fill,lift,1.71,s*(width/2-outer/2));
    strip(b.soil,b.at,p,band,faint?path:ruts,lift,1.71,s*dist);
  }
  strip(b.soil,b.at,p,2*dist-band,fill,lift,1.71);
}
function walk(b,[w,k,p],i){
  if(k==='foot'){
    strip(b.soil,b.at,p,w,w>1.2?dirt:path,.077,1.48);
    return;
  }
  // Closely spaced transverse boards, with a narrow riser on the exposed ends.
  strip(b.soil,b.at,p,w-.05,soil,.061,1.1);
  for(let j=1;j<p.length;j++){
    const [x,z]=p[j-1],[X,Z]=p[j];
    const d=Math.hypot(X-x,Z-z),n=Math.max(1,Math.round(d/.22));
    const q=(t,u)=>{
      const a=x+(X-x)*t+(z-Z)*u/d,c=z+(Z-z)*t+(X-x)*u/d;
      return [a,b.at(a,c)+.121,c];
    };
    for(let k=0;k<n;k++){
      const a=(k+.027)/n,c=(k+.973)/n,v=w/2;
      const A=q(a,-v),B=q(c,-v),C=q(c,v),D=q(a,v);
      b.fine.quad(A,B,C,D,(i+k)%3===0?oiled:board);
      for(const [a,c] of [[A,B],[C,D]]){
        b.fine.quad(a,c,[c[0],c[1]-.105,c[2]],[a[0],a[1]-.105,a[2]],tar);
      }
    }
  }
}
function line(batch,a,c,w,sag,n,fill){
  let q=a;
  for(let j=1;j<=n;j++){
    const t=j/n;
    const p=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-4*sag*t*(1-t),a[2]+(c[2]-a[2])*t];
    const len=Math.hypot(c[0]-a[0],c[2]-a[2])||1;
    const dx=(a[2]-c[2])/len*w,dz=(c[0]-a[0])/len*w;
    batch.quad(q,p,[p[0],p[1]+w,p[2]],[q[0],q[1]+w,q[2]],fill);
    batch.quad(q,p,[p[0]+dx,p[1],p[2]+dz],[q[0]+dx,q[1],q[2]+dz],fill);
    q=p;
  }
}
function overhead(region,chain){
  let last;
  for(const [x,z,angle,light] of chain){
    const b=region.cell(x,z),y=b.at(x,z);
    const f=wall([x,z,.16,.16,angle],0,y), q=(d,h)=>f.point(.08,h,d-.08);
    post(b.solid,x,z,y-.23,y+6.74,.167,mast,true);
    post(b.solid,x,z,y-.23,y+.836,.189,tar);
    block(b.solid,f,.142,.227,6.1,6.23,-.903,.743,mast);
    const ends=[];
    for(const [d,h] of [[-.71,6.23],[0,6.74],[.71,6.23]]){
      const a=q(d,h);
      post(b.fine,a[0],a[2],y+h,y+h+.187,.047,iron);
      post(b.fine,a[0],a[2],y+h+.088,y+h+.184,.104,cap,true);
      const t=q(d,h+.134);
      if(last)line(b.fine,last[ends.length],t,.019,.53,5,dark);
      ends.push(t);
    }
    last=ends;
    if(!light)continue;
    beam(b.solid,q(0,5.35),q(1.11,5.57),.058,.063,iron);
    beam(b.fine,q(0,4.89),q(.89,5.522),.039,.039,iron);
    beam(b.fine,q(1.11,5.59),q(1.11,5.277),.076,.078,iron);
    const [X,,Z]=q(1.11,0),Y=y+5.33;
    for(let i=0;i<8;i++){
      const p=(k,r,h)=>[X+r*Math.cos(k*Math.PI/4),Y+h,Z+r*Math.sin(k*Math.PI/4)];
      b.solid.quad(p(i,.085,.086),p(i+1,.085,.086),p(i+1,.248,-.083),p(i,.248,-.083),shade);
      b.fine.face(p(i,.21,-.082),p(i+1,.21,-.082),p(0,0,-.159),glass);
    }
  }
}
function waterpoint(b,[kind,[x,z,a]]){
  const y=b.at(x,z),well=kind==='well',w=well?1.35:.67;
  const f=wall([x,z,w,w,a],0,y),m=w/2,q=(u,h,d=0)=>f.point(m+u,h,d-m);
  const B=(u,v,lo,hi,p,r,col)=>block(b.solid,f,m+u,m+v,lo,hi,p-m,r-m,col);
  if(!well){
    B(-.34,.34,-.27,.118,-.33,.56,tar);
    B(-.27,.27,.118,.13,.15,.54,iron);
    for(let i=-3;i<=3;i++){
      B(i*.071-.019,i*.071+.019,.129,.14,.18,.51,dark);
    }
    B(-.116,.116,.101,.27,-.116,.116,blue);
    B(-.084,.084,.227,1.09,-.084,.084,blue);
    B(-.117,.117,1.07,1.245,-.12,.125,green);
    B(-.047,.047,.944,1.044,.072,.347,iron);
    B(-.042,.042,.864,.958,.262,.347,iron);
    beam(b.solid,q(0,1.25),q(.046,1.473,.113),.054,.054,iron);
    beam(b.solid,q(.046,1.473,.113),q(.046,1.473,.413),.058,.066,dark);
    return;
  }
  B(-m,m,-.28,.72,-m,m,timber);
  for(let i=0;i<4;i++)skin(b.board,wall([x,z,w,w,a],i,y),0,w,-.11,.714,.02,wood,2.77,true);
  for(const sign of [-1,1]){
    const s=m*sign;
    B(s-.092,s+.092,-.132,2.32,-.092,.092,green);
    B(-.77,.77,.71,.81,s-.107,s+.107,wood);
    B(s-.093,s+.093,.71,.81,-m,m,wood);
  }
  B(-.57,.57,.724,.741,-.573,.573,dark);
  B(-.547,.553,.744,.746,-.53,.531,water);
  B(-.555,.555,.747,.807,-.55,-.04,timber);
  roof(b,[x,z,1.743,1.35,a],y+2.17,.59,green,{over:.144,small:true,trim:cream,gable:wood});
  for(const s of [-1,1])beam(b.solid,q(s*.675,2.065),q(s*.675,2.47),.16,.17,green);
  beam(b.solid,q(-.77,1.426),q(1.026,1.426),.048,.048,iron);
  beam(b.solid,q(-.541,1.426),q(.541,1.426),.19,.187,timber);
  beam(b.fine,q(.033,1.426,.082),q(.033,.755,.082),.018,.02,tar);
  beam(b.fine,q(.945,1.426),q(.945,1.105,.102),.042,.04,iron);
  beam(b.fine,q(.923,1.105,.102),q(1.21,1.105,.102),.057,.058,tar);
  for(let i=-3;i<=3;i++)beam(b.fine,q(i*.048,1.32),q(i*.048,1.521),.023,.203,tar);
  // Galvanised pail with a wire handle on the front ledge.
  B(-.533,-.28,.808,1.096,.52,.784,zinc);
  B(-.544,-.273,1.08,1.105,.505,.797,iron);
  B(-.522,-.294,1.105,1.107,.527,.776,dark);
  for(const u of [-.53,-.282])beam(b.fine,q(u,1.04,.643),q(-.406,1.236,.643),.013,.013,iron);
}

export function outdoor(plan,region){
  for(const [i,r] of plan.streets.entries())road(region.cell(...r[2][0]),r,i);
  for(const [i,r] of plan.paths.entries())walk(region.cell(...r[2][0]),r,i);
  for(const span of plan.poles)overhead(region,span);
  for(const q of plan.utilities)waterpoint(region.cell(...q[1]),q);
  homesteads(plan,region);
}
