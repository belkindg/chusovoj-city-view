// Stations in metres, west (the Usva bridge) to east (Zavodskaya).
// Positive offsets face the mill. The mitres keep paths and railings joined.
const mix=(a,b,t)=>a+(b-a)*t;
const limit=t=>Math.max(0,Math.min(1,t));
const ease=(a,b,s)=>{const t=limit((s-a)/(b-a));return t*t*(3-2*t);};
const route=[];
export function southAxis(roads){
  if(route.length)return;
  const points=[];
  for(const [, ,name,,,flat] of roads){
    if(name!=='Южная улица')continue;
    for(let i=0;i<flat.length;i+=2)points.push([flat[i],flat[i+1]]);
  }
  points.sort((a,b)=>a[0]-b[0]);
  let s=0;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],length=Math.hypot(a-x,b-z);
    if(length<.1)continue;
    const u=(a-x)/length,v=(b-z)/length,prev=route.at(-1);
    const begin=prev?(prev.u*v-prev.v*u)/(1+prev.u*u+prev.v*v):0;
    if(prev)prev.end=-begin;
    route.push({x,z,u,v,length,s,begin,end:0});
    s+=length;
  }
}
export function southPoint(s,q=0){
  const p=route.find(e=>s<=e.s+e.length)??route.at(-1);
  const t=s-p.s,d=t+q*mix(p.begin,p.end,t/p.length);
  return [p.x+p.u*d-p.v*q,p.z+p.v*d+p.u*q];
}
export function southSplits(a,b){
  return [a,...route.map(p=>p.s).filter(s=>s>a+.001&&s<b-.001),b];
}
export function southStation(x,z){
  if(x< -900||x>449||z< -1150||z> -680)return;
  let best=Infinity,station,offset;
  for(const p of route){
    const a=x-p.x,b=z-p.z,q=b*p.u-a*p.v;
    if(q*q>=best||Math.abs(q)>77)continue;
    const len=p.length+q*(p.end-p.begin);
    if(len<.1)continue;
    const t=a*p.u+b*p.v-q*p.begin;
    const d=q*q+Math.max(-t,0,t-len)**2;
    if(t>=0&&t<=len)return [p.s+p.length*t/len,q];
    if(d<best){best=d;station=p.s+t*p.length/len;offset=q;}
  }
  if(best<3600)return [station,offset];
}

// Relative profile along the street from the panorama positions, tied to
// the bridge, the works tracks and existing eastern shop thresholds.
const crown=[[0,5.38],[34,6.67],[64,7.15],[100,7.23],[160,7.14],[219,7.08],
  [277,7.25],[320,7.48],[348,7.72],[395,8.23],[447,8.87],[484,8.97],[535,9.28],
  [591,9.59],[639,9.75],[685,10.33],[722,10.73],[766,10.58],[816,10.47],
  [880,10.59],[926,10.55],[968,10.2],[1008,9.86],[1044,10.06],[1096,10.65],
  [1135,11.04],[1178,11.38],[1205,11.31],[1244,10.30],[1286,9.37],[1346,9.18],[1383,9.21]];
function level(s) {
  const i=crown.findIndex(p=>p[0]>=s);
  if(i<=0)return crown[i===0?0:crown.length-1][1];
  const [a,l]=crown[i-1],[b,r]=crown[i],t=(s-a)/(b-a);
  const [c,h]=crown[Math.max(0,i-2)],[d,k]=crown[Math.min(crown.length-1,i+1)];
  return mix(l,r,t*t*(3-2*t))+(b-a)*t*(1-t)*((1-t)*(r-h)/(b-c)-t*(k-l)/(d-a));
}
function grade(s,q,y){
  if(s<=0||s>=1382.65)return y;
  const a=Math.abs(q),h=level(s);
  const tie=ease(1,32,s)*(1-ease(1356,1382,s));
  const road=h-.017*Math.min(a,4.2)-.008*Math.max(0,Math.min(a-4.2,4));
  // The row of shops sits very close to the verge. Retain the surveyed sills.
  const local=ease(910,981,s);
  const edge=mix(8.6,5.25,local);
  let target=road,weight=1-ease(edge,mix(16,8,local),a);
  if(q<0&&s<832){
    const bank=ease(65,116,s)*(1-ease(655,780,s));
    const cut=mix(14,49,bank);
    weight=1-ease(9.3,cut,a);
    const rise=Math.max(0,a-9.3);
    const slope=.21+.36*ease(104,378,s);
    target=road+rise*slope;
    if(a>9.3)target=mix(target,Math.max(road,Math.min(y,target)),ease(10,14,a));
    // Match the diverging carriageway towards Komsomolskaya.
    if(s>659&&s<774){
      const t=ease(659,690,s)*(1-ease(726,774,s));
      const width=Math.max(0,(s-685)*.332)+7;
      target=mix(target,road+.039*Math.max(0,a-7),t*(1-ease(width,width+6,a)));
      weight=Math.max(weight,t*(1-ease(width,width+8,a)));
    }
  }
  if(q>0&&s<770){
    // Bus bays and parallel service lane. The gate descends to the spur
    // only beyond the shoulder. Keep the last metres of ballast undisturbed.
    const parallel=ease(43,95,s)*(1-ease(319,351,s));
    const shoulder=mix(9.2,20.6,parallel);
    const apron=ease(366,402,s)*(1-ease(542,615,s));
    const near=mix(25.3,35.7,ease(375,419,s))+7*ease(429,462,s);
    const far=mix(28.2,42,ease(362,424,s))+12*ease(429,460,s);
    const reach=mix(25.5,far,apron);
    const back=mix(shoulder,near,apron);
    weight=mix(1-ease(back,reach,q),weight,ease(680,758,s));
    const lane=road-.018*Math.max(0,q-8.8);
    const gate=road-Math.min(Math.max(0,q-7.7),19)*.082;
    const works=mix(lane,gate,ease(298,339,s)*(1-ease(353,379,s)));
    const yard=mix(7.06,7.94,ease(428,456,s))+.68*ease(510,560,s);
    target=mix(works,mix(road,yard,ease(8.5,14.8,q)),apron);
    if(s>542)target=mix(target,road-.064*Math.max(0,q-8),ease(542,630,s));
    // The obsolete 18 m hump behind the sheds must also taper down
    // towards the ballast, leaving the spur itself at its existing level.
    if(q>24&&s>350&&s<610){
      const strip=ease(350,390,s)*(1-ease(546,610,s))*ease(24,30,q)*(1-ease(59,72,q));
      const cap=yard+.09+.12*Math.max(0,q-36)*ease(437,491,s);
      const value=mix(y,target,weight);
      return mix(y,mix(value,Math.min(value,cap),strip),tie);
    }
  }
  return mix(y,target,tie*weight);
}

// Use a shared 1.5 m grid for the roadway, buildings, lamp bases and terrain.
// Refine intersecting housing tiles in place so a second skin cannot show through.
export function southCut(city,heights,patches,gridHeight){
  southAxis(city.roads);
  if(!route.length)return;
  const {min:[ox,oz],step,size:[nx,nz]}=city.terrain,sub=12,h=step/sub;
  const cells=new Map();
  for(const p of patches) {
    const [l,t,r,b]=p.cells;
    if(ox+l*step>450||ox+r*step< -900||oz+t*step> -680||oz+b*step< -1150)continue;
    for(let j=t;j<b;j++)for(let i=l;i<r;i++)cells.set(j*nx+i,p);
  }
  const work=new Set();
  for(let i=Math.floor((-890-ox)/step);i<=(445-ox)/step;i++)for(let j=Math.floor((-1150-oz)/step);j<=(-684-oz)/step;j++){
    const x=ox+(i+.5)*step,z=oz+(j+.5)*step;
    const st=southStation(x,z);
    if(!st||st[0]<-22||st[0]>1405||Math.abs(st[1])>(st[0]<795?86:31))continue;
    const p=cells.get(j*nx+i);
    if(p&&!p.sub)continue;
    work.add(p??{id:'south-'+(j*nx+i),cells:[i,j,i+1,j+1],min:[x-step/2,z-step/2]});
  }
  for(const tile of work){
    const [l,t,r,b]=tile.cells,[x0,z0]=tile.min,w=(r-l)*sub+1,d=(b-t)*sub+1;
    const fine=new Float32Array(w*d);
    let hasChange=false;
    for(let j=0;j<d;j++)for(let i=0;i<w;i++){
      const x=x0+i*h,z=z0+j*h;
      const before=tile.heights?gridHeight(tile.heights,...tile.size,x0,z0,tile.step,.01,x,z):
        gridHeight(heights,nx,nz,ox,oz,step,.1,x,z);
      const st=southStation(x,z);
      const after=st?grade(...st,before):before;
      if(Math.abs(before-after)>.0001)hasChange=true;
      fine[j*w+i]=after*100;
    }
    if(!hasChange)continue;
    if(!tile.heights)patches.push(tile);
    Object.assign(tile,{heights:fine,size:[w,d],step:h,sub});
  }
}
