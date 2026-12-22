// Юности — Льва Толстого. The Chusovaya bridge, its south approach and
// the railway bridge used to be three unrelated height solutions. Heights
// are relative to the city datum. Station is centre-line Z (south positive).
// Tie elevations come from 42760193, 229835326 and the graded city street.
// Intermediate vertical curves are a reconstruction, not survey levels.
const knots=[
  [833.8,277.6,14.15,0], [866,280.50,13.53,-.032],
  [944,287.51,10.47,-.022], [963,289.21,10.25,0],
  [992.36,291.84,10.87,.038],[1027.86,294.275,12.59,.055],
  [1238,300.33,24.89,.059],[1265.60,301.127,26.125,0],
  [1321.295,302.224,26.125,0],[1379.8,303.3,29.98,.083],
  [1424.3,306.4,33.39,.079]
];
export const clamp=t=>Math.max(0,Math.min(1,t));
export function smooth(t){t=clamp(t);return t*t*(3-2*t);}
export const mix=(a,b,t)=>a+(b-a)*t;
const windowAt=(z,a,b,c,d)=>smooth((z-a)/(b-a))*smooth((d-z)/(d-c));
function segment(z){
  let i=0;
  while(i+2<knots.length && z>knots[i+1][0])i++;
  return i;
}
export function roadX(z){
  const i=segment(z),a=knots[i],b=knots[i+1];
  return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]));
}
export function roadHeight(z){
  const i=segment(z),[u,,a,m]=knots[i],[v,,b,n]=knots[i+1],d=v-u,t=clamp((z-u)/d);
  return mix(a,b,smooth(t))+d*t*(1-t)*(m*(1-t)-n*t);
}
// Cross section normal. Match the end cap of each existing bridge.
function slope(z){
  return .10964-.01990*smooth((z-833.8)/13)-.0211*smooth((z-981)/23)
    -.03982*smooth((z-1013)/31)-.00912*smooth((z-1248)/17);
}
export function planPoint(z,q){
  const k=slope(z),d=q/Math.hypot(1,k);
  return [roadX(z)+d,z-k*d];
}
export function station(x,z){
  const d=x-roadX(z),k=slope(z);
  return [z+d*k/(1+k*k),d/Math.hypot(1,k)];
}
export function width(z,sign){
  const main=5.25-.69*smooth((z-898)/65)-.51*smooth((z-1075)/63);
  if(sign<0)return main+2.34*windowAt(z,836,846,859,871);
  return main+2.21*windowAt(z,869,880,890,906)+2.93*windowAt(z,1032,1047,1071,1105);
}
export function pavement(z,sign){
  const u=2.95-1.20*smooth((z-834)/27);
  if(sign>0)return u+.48*windowAt(z,1005,1020,1063,1105);
  // The west pavement gives way to the turning lane and its crash barrier.
  return u*(1-smooth((z-865)/22)) + 1.77*smooth((z-1011)/19);
}
export function camber(z,q){
  const t=smooth((z-834)/42),a=Math.abs(q);
  return -t*(.0105*Math.min(a,3.72)+.020*Math.max(0,a-3.72));
}
export function asphalt(z,q=0,h=0){
  const [x,v]=planPoint(z,q);
  return [x,roadHeight(z)+camber(z,q)+h,v];
}
// Zaozyornaya goes round the low ground inside the bend. Smooth the bend
// before deriving its shoulders, so the barrier follows the actual curve.
export const turn=[
  [187.65,907.2,4.88],[193.1,930.6,4.68],[196.9,946.3,4.57],
  [200.1,956.6,4.88],[204.4,965.4,5.25],[210.7,973.45,5.82],
  [218.8,981.9,6.49],[228.1,988.0,7.17],[237.6,991.88,7.82],
  [248.4,994.15,8.46],[260.5,994.83,9.19],[271.88,994.07,9.86],
  [282.55,993.02,10.53],[291.84,992.36,10.87]
];
export function nearest(path,x,z){
  let best=Infinity,side=0,y=0,along=0,j=0;
  for(let i=1;i<path.length;i++){
    const [a,b,h]=path[i-1],[c,d,k]=path[i],dx=c-a,dz=d-b,l=Math.hypot(dx,dz);
    const s=clamp(((x-a)*dx+(z-b)*dz)/(l*l));
    const dist=Math.hypot(x-a-s*dx,z-b-s*dz);
    if(dist<best){best=dist;side=((z-b)*dx-(x-a)*dz)/l;y=mix(h,k,s);along=j+s*l;}
    j+=l;
  }
  return {dist:best,side,y,along};
}
export const onApproach=(x,z)=>z>764&&z<1429&&x>125&&x<380;
const bell=(x,a,b)=>1-smooth((x-a)/(b-a));
function grade(x,z,base){
  // Leave the road under Gastello, the tracks and Sovetskaya entirely below
  // the corresponding deck. Only the cone at each abutment receives fill.
  const [s,q]=station(x,z);
  const sign=q<0?-1:1;
  const run=width(s,sign)+pavement(s,sign);
  let h=base,t=0;
  if(s>832.85 && s<1392 && (s<1266.54 || s>1320.22)){
    const ramp=roadHeight(s)+camber(s,Math.min(9,Math.abs(q)))-.105;
    const d=Math.abs(q)-run;
    const span=Math.max(3,Math.min(13,2.8+1.48*Math.abs(ramp-base)));
    const w=bell(d,.55,span)*smooth((s-832.85)/1.12)*bell(s,1374,1392);
    if(w>0){
      const y=ramp-Math.min(Math.max(0,ramp-base),Math.max(0,d-.58)*.575);
      t=w; h=mix(base,y,t);
    }
  }
  if(x>=176 && x<=294 && z>906 && z<1020){
    const a=nearest(turn,x,z),f=bell(a.dist,5,13)*smooth(a.along/23)*bell(x,282,287);
    if(f>0){
      const target=a.y-.13-.47*Math.max(0,a.dist-4.9);
      const yp=mix(base,Math.max(base-.5,target),f);
      h=mix(yp,h,smooth((q+10)/5.5)*t);
      t=Math.max(t,f);
    }
    // Widen the entry apron in both directions with no kerb across the turn.
    const mouth=bell(Math.abs(z-992.4),8,28)*smooth((q+25)/18)*bell(q,-4,0);
    if(mouth>0){
      h=mix(h,roadHeight(s)-.175-.042*Math.max(0,-q-5),mouth);
      t=Math.max(t,mouth);
    }
  }
  // Cut a narrow bed under the west stair above Zaozyornaya. The steep
  // crossfall used to break through the middle treads after triangulation.
  if(x>277&&x<290&&z>1026&&z<1037){
    const a=nearest([[288.27,1028.48,12.64],[279.4,1035.1,7.34]],x,z);
    const f=bell(a.dist,1.03,2.32)*smooth(a.along/.95)*bell(a.along,9.15,10.9);
    if(f>0&&h>a.y-.36){ h=mix(h,a.y-.36,f);t=Math.max(t,f); }
  }
  if(t>0)return {y:h,weight:t,distance:0};
}
export const yunostiGrades=[
  {bounds:[250,831,326,1267],spacing:1,gradeGround:grade},
  {bounds:[274,1319,327,1393],spacing:.85,gradeGround:grade},
  {bounds:[176,905,295,1021],spacing:1,gradeGround:grade}
];
// Gaps in the existing planting at the lower fork and alongside the fill.
// Keep the sight line to the pointer and the steps clear.
export const approachPlants=[
  [159.1,849,7.7,2],[201,836.4,9.2,2],[221.3,825,8.3,0],
  [235.6,810.6,10.4,2],[247.1,806,5.7,0],[248.8,822.2,6.7,2],
  [227,845.8,6.5,2],[230,843.9,8.2,2],[232,841.6,5.2,0],
  [196.7,909.3,6.7,2],[224.9,900.8,7.5,2],
  [204.8,927.2,6.9,0],[210,937,8.6,2],[254,974.7,8.2,0],[258,972,9.7,2],
  [269,950.1,10,2],[308,928.7,7.5,0],[300.8,918.5,8.6,2],
  [311.5,1008.2,9.7,2],[276.6,1074.6,8.1,2],[279,1114,8.4,0],
  [313.7,1142.6,9.1,2],[314,1192.4,8.1,2],[314.5,1235,8.7,0]
].map((a,i)=>[...a,i%6]);
for(const [x,z,u,v,n]of [[160,850,198,839,16],[209,833,247,806,23],
  [203,906,202,916,8],
  [170,878,178.8,909,15],[254,962,266,935,11],[251,984.8,277,967,16],
  [270,866,277,924,17],[300.8,898,306,972,31],[307.8,981,309.8,1012,13],
  [281,1044,285,1190,48],[308,1118,313.7,1234,38]]){
  for(let i=0;i<n;i++){
    const t=i/n;
    approachPlants.push([mix(x,u,t)+Math.sin(i*14.1)*1.26,mix(z,v,t)+Math.cos(i*7.13)*.96,
      1.65+.65*Math.cos(i*4.7+x),6,i%6]);
  }
}
export function keepRouteTree(x,z){
  if(z<759||z>1400||x<133||x>377)return true;
  const [s,q]=station(x,z),sign=q<0?-1:1;
  if(s>830 && Math.abs(q)<width(s,sign)+pavement(s,sign)+1.02)return false;
  if(s>834&&s<873&&Math.abs(q)<11.5)return false;
  if(s>1021 && s<1075 && q>0&&q<12.8)return false;
  if(s>940&&s<1019&&q<0&&q> -12)return false;
  if(z>905&&z<1010&&x<290&&nearest(turn,x,z).dist<5.9)return false;
  // The forecourt and the lawn beyond the red gables are open in both
  // street surveys. The older automatic hedges hid the whole junction.
  if(z>843&&z<906&&x>173&&x<221)return false;
  if(x>201&&x<262&&z>836-.748*(x-219)&&z<859&&!(x>224&&x<235&&z>840.4))return false;
  if(z>789&&z<841&&x>235&&x<266&&z>814-.75*(x-244))return false;
  if(z>855&&z<860&&x>252.5&&x<305.2)return false;
  if(z>1023&&z<1037&&(x<291&&x>277&&Math.abs(z-1035.1+.746*(x-279.4))<1.84
    ||x>298&&x<315&&Math.abs(z-1025.5+.21*(x-313.5))<1.43))return false;
  if(z>1102&&z<1109&&x>302&&x<317&&Math.abs(z-1106.76-.24*(x-315.14))<1.44)return false;
  if(x>=158&&x<203&&z>839&&z<855&&Math.abs(z-847.6+.42*(x-169.6))<3.05)return false;
  return true;
}
