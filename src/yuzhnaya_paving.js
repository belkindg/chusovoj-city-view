import { southPoint as pt, southSplits } from './yuzhnaya_ground.js';

// Only the generated kerbs and walks are replaced. Side streets and the
// original asphalt remain continuous through every entrance.
export function southWalkMasks(){
  const rings=[];
  const cuts=southSplits(80,1379.74);
  for(let i=1;i<cuts.length;i++){
    for(const side of [-1,1]){
      const a=cuts[i-1],b=cuts[i],q=9.25*side;
      const ring=[pt(a,0),pt(b,0),pt(b,q),pt(a,q)];
      rings.push(side<0?ring.reverse():ring);
    }
  }
  return rings;
}

const mix=(a,b,t)=>a+t*(b-a);
export const stops=[
  [146,-1,'РМЗ',128,161],[204,1,'РМЗ',191,218],
  [846,1,'УЛ. КОММУНАЛЬНАЯ',835,855],[903,-1,'УЛ. КОММУНАЛЬНАЯ',892,915]
];
export const zebras=[174.7,865.5];
const yard=[[-497.66,-966.78,-490.06,-967.34],[-495.41,-961.91,-488.06,-963.46],
  [-487.62,-952.01,-479.41,-957.84],[-479.76,-939.45,-464.88,-950.54],
  [-468.76,-923.24,-448.23,-936.38],[-457.9,-901.51,-433.1,-917.21]];
export const southYard=yard.map(p=>p.slice(0,2)).concat(yard.map(p=>p.slice(2)).reverse());

export function southPaving(){
  const tiles=new Map();
  function add(kind,h,a,b,c,d){
    const key=kind+':'+h+':'+Math.floor(a[0]/310);
    if(!tiles.has(key))tiles.set(key,[kind,h,[]]);
    tiles.get(key)[2].push(...a,...b,...c,...a,...c,...d);
  }
  function strip(kind,h,knots){
    for(let i=1;i<knots.length;i++){
      const [a,u,v]=knots[i-1],[b,w,k]=knots[i];
      const cuts=southSplits(a,b);
      const p=(s,f)=>pt(s,mix(mix(u,v,f),mix(w,k,f),(s-a)/(b-a)));
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-v),Math.abs(w-k))/2.8));
      for(let j=1;j<cuts.length;j++){
        const c=cuts[j-1],d=cuts[j];
        const m=Math.ceil((d-c)/3.5);
        for(let l=0;l<m;l++)for(let r=0;r<n;r++){
          const x=mix(c,d,l/m),z=mix(c,d,(l+1)/m);
          add(kind,h,p(x,r/n),p(z,r/n),p(z,(r+1)/n),p(x,(r+1)/n));
        }
      }
    }
  }
  const bar=(kind,h,a,b,u,v)=>strip(kind,h,[[a,u,v],[b,u,v]]);
  const edge=(a,b,u,v)=>bar('paint',.085,a,b,u,v);
  const apron=(a,b,q,l,r,flair=3)=>{
    strip('gravel',.047,[[a-flair,q,q],[a,q,l],[b,q,r],[b+flair,q,q]]);
  };

  // Continuous stone shoulders and white edges between the lay-bys.
  for(const side of [-1,1]){
    const shoulder=(a,b,w=1.52)=>bar('gravel',.032,a,b,side*4.02,side*(4.05+w));
    const line=(a,b)=>edge(a,b,side*3.82,side*3.94);
    for(const [a,b] of side<0?[[81,113],[175,675],[744,878],[929,946],[971,1133],[1185,1202],[1224,1246],[1269,1365]]:
      [[81,178],[233,276],[357,549],[574,675],[713,821],[868,880],[897,976],[992,1204],[1218,1365]]) {
      shoulder(a,b);line(a,b);
    }
    for(const [a,b] of side<0?[[81,120],[177,340],[353,395],[397,655],[773,876]]:
      [[81,176],[232,287],[636,679],[717,785],[899,970],[992,1090],[1197,1214],[1260,1327]]){
      strip('trail',.038,[[a,side*5.1,side*5.5],[a+5,side*5,side*6.35],
        [b-4,side*4.95,side*6.23],[b,side*4.8,side*5.4]]);
    }
  }
  for(const [s,side,,start,end] of stops){
    const shape=[[start-12,4.07],[start,7.03],[end,7.03],[end+12,4.07]];
    const band=(a,b)=>shape.map(([u,q])=>[u,side*(q+a),side*(q+b)]);
    strip('asphalt',.054,shape.map(([u,q])=>[u,side*4.035,side*q]));
    strip('curb',.211,band(0,.15));
    strip('walk',.168,band(.15,2.95));
    bar('walk',.166,s-3.65,s+3.65,side*9.96,side*10.8);
    for(let d=start-7;d<end+7;d+=2.5)edge(d,d+1.14,side*3.83,side*3.96);
    for(let t=start+1,j=0;t<end-1;t+=2.7,j++){
      const u=side*(j%2?4.95:6.54),v=side*(j%2?6.54:4.95);
      strip('yellow',.084,[[t,u,u+.127],[Math.min(t+2.7,end-.3),v,v+.127]]);
    }
    for(let x=s-2.2;x<s+2.2;x+=.15)bar('yellow',.184,x,x+.087,side*7.34,side*7.79);
  }
  for(const s of zebras){
    for(let i=0;i<14;i++){
      const q=-3.85+.55*i;
      bar(i%2?'yellow':'paint',.091,s-1.95,s+1.95,q,q+.505);
    }
    for(const side of [-1,1]) {
      bar('walk',.108,s-2.1,s+2.1,4.05*side,6.6*side);
      edge(s-2.08,s+2.08,side*3.8,side*3.94);
    }
  }

  // Parallel access along the northern works fence and the northern rail gate.
  const service=[[59,10.4],[68,12.8],[93,14.5],[147,16.7],[197,20.35],[218,19.7],[258,15.54],[301,15.56],[325,15.72],[343,16.8]];
  const span=(w)=>service.map(([s,q])=>[s,q-w,q+w]);
  strip('gravel',.044,span(2.87));strip('yard',.068,span(2.08));
  bar('pavers',.075,172.95,176.42,6.47,16.81);
  strip('gravel',.042,[[264,4,4],[302,4,9.3],[326,4,11.5],[330,4,14.2],[351,4,15.2],[361,4,6.1]]);
  strip('yard',.063,[[270,4,4],[302,4,7.6],[326,4,9.7],[336,4,17.6],[349,4,18.2],[355,4,8.6],[361,4,4]]);
  for(let s=275;s<=338;s+=4)edge(s,s+2,3.82,3.96);
  // The leveled apron tapers to a clear opening between the gate piers.
  strip('yard',.086,[[334,13.6,15.7],[340,9.1,27.3],[348,9.15,27.3],[353,10,12.7]]);
  for(let i=1;i<yard.length;i++){
    const a=yard[i-1],b=yard[i];
    add('yard',.119,a.slice(0,2),a.slice(2),b.slice(2),b.slice(0,2));
  }
  // Raised pavement by the storage sheds. Lowered ends at each vehicle access.
  for(const [a,b] of [[352.6,556.4],[569.8,637.2]]){
    bar('curb',.19,a,b,4.05,4.23);
    bar('walk',.158,a,b,4.22,6.24);
    for(const s of [a-2.8,b]){
      bar('walk',.111,s,s+2.8,4.11,6.2);
    }
  }
  apron(559.7,565.9,4.02,16.2,16.5,4);
  apron(643,659,4.02,6.03,6.04,5);
  apron(791,830,4.02,22.3,19.6,5);
  apron(883,897,4.03,15.6,15.2,3.5);
  apron(940,955,-4.03,-14,-13,5);
  apron(979,992,4.02,14,14,3);
  apron(986,1015,-4.02,-9.2,-10.1,5);
  apron(1027,1043,-4,-8.8,-8.8,4);
  apron(1048,1060,-4.02,-10.7,-10.7,4);
  apron(1063,1099,-4.02,-9.64,-8.49,3);
  apron(1106,1140,-4.02,-9.91,-9.78,4);
  apron(1104.5,1174,4.02,12.14,11.82,6);
  strip('walk',.091,[[1114.9,12.06,14.47],[1134.75,11.87,14.85],[1139.5,11.84,13.76],[1169.3,11.78,12.82]]);
  apron(1183,1204,4.02,14.16,14.94,5);
  apron(1222,1260,4.02,22,19.43,7);
  // The filling station entrance turns in diagonally. Keep the stone
  // shoulder below the existing access road, including the bend.
  strip('gravel',.026,[[1216.9,-23,-23],[1218.5,-11.2,-27],[1220.5,-4.04,-30.3],
    [1266,-4.04,-27.1],[1271,-4.04,-4.04]]);
  apron(1267,1285,4.02,27,25,4);
  strip('yard',.065,[[1257,20.39,42],[1268,17.1,53],[1288.4,20.22,52],[1316,22.76,49],[1330,17.28,42],[1337,19.8,38]]);
  apron(1323,1367,4.02,16.8,16.8,4);
  bar('walk',.096,1334,1364,16.74,19.04);
  apron(1325,1369,-4,-12.92,-12.92,4);
  bar('walk',.081,1344,1371.2,-12.85,-15.98);
  strip('gravel',.026,[[1177.8,-4.02,-5.09],[1204,-4.02,-5.09],[1209,-4.02,-5.92],
    [1212,-4.02,-7.45],[1213.95,-4.02,-10.61],[1215.3,-4.02,-10.66]]);
  // Taper the edges through the eastern shop row. No kerbs across its gates.
  for(const [a,b] of [[986,1015],[1049,1099],[1106,1140],[1218,1266],[1328,1366]])
    for(let s=a;s<b-1;s+=2.8)edge(s,s+1.24,-3.92,-3.8);
  for(let s=1121;s<1165;s+=3.35){
    if(s>1127&&s<1137)continue;
    bar('paint',.078,s,s+.085,7.01,11.79);
  }
  return Array.from(tiles.values(),([kind,h,points])=>[kind,h,new Float32Array(points)]);
}
