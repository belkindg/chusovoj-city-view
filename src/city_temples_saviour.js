// Преображенская, 1. Compare the August 2025 street view from the east
// with the parish's close views of the west stair, shop and Sunday school.
import {block,plane} from './architecture.js';
import {beam,disc,shell} from './plant.js';
import {paint as C,plaque,light,steps} from './newtown_forms.js';
import {site,house,panels,carved,ogee,taper,tent,flight,bell,onion,cross,
  brick,bronze,cobble,cream,gold,edge,timber,log,sash,dark,red,wine} from './city_temples_parts.js';

const PI=Math.PI,boards=C('#e5a75d'),roof=C('#ad403e'),spruce=C('#46796b'),stove=C('#9b9790');
function bells(s){
  const {P,box,c}=s,b=c.b;
  // Eight wooden panels, then a genuinely open octagonal belfry over
  // the entrance. Its conical tent is the higher of the two main crosses.
  const x=-.83,low=4.01,rail=6.98,eave=9.44,top=14.69;
  const p=(i,y,r=1.79)=>P(x+r*Math.cos(PI*(i+.5)/4),r*Math.sin(PI*(i+.5)/4),y);
  box(-2.43,1.11,-1.608,1.608,3.82,4.13,roof);
  for(let j=0;j<8;j++){
    const Q=(h,r)=>p(j,h,r),R=(h,r)=>p(j+1,h,r);
    b.quad(Q(low),R(low),R(rail),Q(rail),j%2?timber:log);
    beam(b,Q(low),Q(rail),.137,.137,sash);
    beam(b,Q(rail),Q(eave),.159,.159,cream);
    for(const h of [low+.05,5.82,rail-.036,eave])beam(b,Q(h),R(h),.13,.14,h>=rail?dark:sash);
    b.face(Q(eave,2.113),R(eave,2.113),P(x,0,top+.54),j%2?red:roof);
    beam(b,Q(eave,2.113),R(eave,2.113),.132,.124,wine);
    beam(b,Q(eave,2.113),P(x,0,top+.54),.052,.059,C('#dca69a'));
    c.detail(n=>{
      for(let y=low+.159;y<rail-.12;y+=.173)beam(n,Q(y),R(y),.023,.022,sash);
    });
  }
  const [X,Y,Z]=P(x,0);
  disc(b,X,Z,Y+rail,1.666,dark,8);
  for(const z of [-.62,.62])beam(b,P(x-1.591,z,9.08),P(x+1.59,z,9.08),.134,.195,dark);
  beam(b,P(x,-1.598,9.025),P(x,1.598,9.025),.166,.195,dark);
  // Eleven bells, including the large central bell.
  bell(b,P(x,0,8.967),.679);
  for(const sign of [-1,1])for(let i=-2;i<=2;i++){
    const y=8.558+.147*Math.abs(i);
    beam(b,P(x+i*.51,sign*.625,9.056),P(x+i*.51,sign*.832,y),.031,.031,bronze);
    bell(b,P(x+i*.51,sign*.832,y),[.141,.174,.224,.165,.13][i+2]);
  }
  shell(b,X,Z,Y+top-.28,Y+top+.39,.24,.185,wine,8);
  onion(c,P(x,0,top+.384),.362,.605);
}

function altar(s){
  const {c,P,flat}=s;
  const corners=[[9.96,-3.78],[12.085,-3.78],[14.4,-1.88],[14.4,2],[12.087,4],[9.96,4]];
  const outline=corners.map(t=>flat(...t));
  const bays=panels(s,outline,3.72,.812,boards,cobble,'planks');
  c.collision.insert([outline]);
  for(const k of [1,3])carved(c,bays[k],bays[k].length/2,1.449,.874,1.804);
  // Small icon case on the flat eastern facet.
  const f=bays[2],u=f.length/2;
  block(c.b,f,u-.24,u+.24,1.78,2.72,.015,.056,cream);
  plane(c.b,f,u-.184,u+.184,1.84,2.658,.068,brick);
  cross(c.b,(a,y)=>f.point(u+a,1.94+y,.083),.328,gold);
  const Q=(a,z,h)=>P(a,z+.09,h),e=3.654,h=7.69;
  const l=Q(9.35,0,h),r=Q(12.97,0,h);
  for(const k of [-1,1]){
    const a=Q(9.42,k*4.431,e),b=Q(12.17,k*4.431,e),d=Q(14.919,k*1.97,e),g=Q(12.97,k*1.572,5.1);
    c.b.quad(a,b,r,l,roof);c.b.face(b,d,r,red);
    c.b.face(d,r,g,red);
    beam(c.b,b,r,.091,.126,wine);beam(c.b,d,r,.091,.126,wine);
    beam(c.b,a,b,.116,.138,wine);beam(c.b,b,d,.112,.131,wine);
  }
  c.b.quad(Q(14.92,-1.97,e),Q(14.92,1.97,e),Q(12.97,1.572,5.1),Q(12.97,-1.572,5.1),red);
  c.b.face(Q(12.97,-1.57,5.1),Q(12.97,1.57,5.1),r,boards);
  beam(c.b,Q(14.92,-1.97,e),Q(14.92,1.97,e),.119,.125,wine);
  beam(c.b,l,r,.09,.112,red);
  for(const k of [-1,1])beam(c.b,Q(12.984,k*1.572,5.06),r,.112,.116,wine);
  const [x,y,z]=P(11.8,.09,7.48);
  shell(c.b,x,z,y,y+.39,.45,.31,wine,8);
  onion(c,P(11.8,.09,7.848),.474,.614);
  cross(c.b,(a,h)=>P(10.156,.09+a,7.834+h),.955,dark);
}

function services(s){
  // The low brick service lean-to is visible to the left of the south wall.
  const {c,P,box,stop}=s;
  const wall=house(s,-1.06,4.01,4.56,6.96,2.47,.164,brick,cobble,'brick');
  box(-1.23,4.18,4.36,7.11,2.425,2.591,stove);
  for(const u of [1.38,3.68]){
    const f=wall[3],g=wall[2];
    plane(c.b,g,u-.43,u+.43,.239,2.112,.025,cream);
    block(c.b,g,u+.24,u+.29,1,1.167,.015,.095,edge);
    if(u===1.38)light(c,f,1.21,1.022,.85,.98,2,1,cream);
  }
  const [x,y,z]=P(.03,6.12,2.568);
  shell(c.b,x,z,y,y+2.14,.159,.159,stove,9);
  shell(c.b,x,z,y+2.113,y+2.264,.24,.225,edge,9);
  stop(-1.06,4.01,4.56,6.96);
  // Low side return by the stairs, capped with two small red hatches.
  box(-3.81,-.1,-3.14,-2,-.58,.894,cobble);
  for(const k of [0,.73]){
    const p=(x,h)=>P(x-k,-2.574,h);
    beam(c.b,p(-.634,1.35),p(-1.194,.935),.87,.106,red);
  }
  stop(-3.81,-.1,-3.14,-2);
}

export function saviour(c,r){
  const s=site(c,r,[245.751,3541.2],[10,.14]),{P,box}=s;
  const nave=house(s,4.09,10.094,-5.688,5.62,3.84,.807,boards,cobble,'planks');
  const refectory=house(s,-.021,4.188,-4.458,4.387,3.77,.857,timber,cobble,'planks');
  const porch=house(s,-2.108,.228,-1.974,2.072,3.914,1.116,timber,cobble,'planks');
  for(const i of [0,2]){
    carved(c,nave[i],3.01,1.42,1.742,1.91);
    carved(c,refectory[i],2.163,1.467,1.365,1.828);
    carved(c,porch[i],1.06,1.455,.679,1.635);
    const j=i===0?-1:1;
    for(const x of [4.05,10.115])beam(c.b,P(x,j*5.62,.774),P(x,j*5.62,3.94),.19,.19,sash);
  }
  carved(c,nave[3],.61,1.526,.668,1.744);
  plaque(c,nave[0],5.125,2.624,.091,'Преображенская, 1',1.298,.297,'#3e65a1');
  tent(s,3.99,10.11,[[-6.216,3.782],[-4.02,6.53],[0,12.16],[4.02,6.53],[6.216,3.782]],roof,boards,.424,.175);
  // Set the upper gable behind the open bell stage. The short sloping
  // returns only cover the shoulders where the roof meets the tower.
  tent(s,.899,4.185,[[-4.927,3.65],[-2.784,6.284],[0,9.98],[2.784,6.284],[4.927,3.65]],red,timber,.22,.138);
  for(const k of [-1,1]){
    const a=P(-.344,k*4.883,3.667),b=P(.898,k*4.883,3.667);
    const d=P(.891,k*2.08,5.224),e=P(-.342,k*2.08,4.16);
    c.b.quad(a,b,d,e,red);
    c.b.quad(e,d,P(.896,k*2.08,3.64),P(-.342,k*2.08,3.64),timber);
    c.b.face(a,e,P(-.342,k*2.08,3.661),timber);
    beam(c.b,a,e,.145,.156,wine);beam(c.b,a,b,.104,.126,wine);
  }
  box(-.027,.913,-2.087,2.087,3.81,4.163,roof);
  box(-2.38,.21,-2.225,2.281,3.842,4.04,wine);
  // Crossed keel gables beneath the gold central onion.
  const ridge=s.F(7.12,0,8.12,0);
  const ridge2=s.F(7.12,0,7.12,1);
  for(const f of [ridge,ridge2])ogee(c,f,0,11.561,1.104,-1.038,1.038,wine,wine);
  onion(c,P(7.12,0,13.168),.756,.985);
  altar(s);
  bells(s);
  const f=porch[3],u=f.length/2;
  carved(c,f,u,1.23,1.715,2.058,true);
  flight(c,f,u,1.23,2.66,.593,spruce,true);
  block(c.b,f,u-.117,u+.117,3.54,3.749,.103,.237,cream);
  services(s);
  s.stop(4.09,10.094,-5.688,5.62);
  s.stop(-.021,4.188,-4.458,4.387);
  s.stop(-2.108,.228,-1.974,2.072);
}

export function shop(c,r){
  const s=site(c,r,[233.1,3514.5],[6.7,2.7]),{box,P,stop}=s;
  const main=house(s,0,5.749,.04,6.425,2.919,.254,timber,brick,'logs');
  const porch=house(s,5.671,7.218,1.947,4.529,2.87,.217,timber,brick,'logs');
  for(const j of [0,2])carved(c,main[j],2.808,.934,1.315,1.464);
  carved(c,main[3],3.221,.941,1.014,1.414);
  const door=porch[1],mid=door.length/2;
  const threshold=Math.max(.297,s.h(7.619,3.239)+.191);
  carved(c,door,mid,threshold,1.088,2.388-threshold,true,.168);
  flight(c,door,mid,threshold,1.505,.621,cobble);
  taper(s,-.485,6.209,-.477,6.917,1.981,2.29,2.84,3.691,red);
  taper(s,1.496,4.228,1.813,4.627,.337,.39,3.691,5.183,roof);
  box(1.91,3.811,2.29,4.19,5.04,6.226,boards);
  taper(s,1.706,4.027,2.117,4.37,.229,.226,6.134,6.284,wine);
  taper(s,1.935,3.798,2.343,4.144,.379,.39,6.284,6.851,red);
  box(2.29,3.442,2.72,3.767,6.823,6.872,red);
  cross(c.b,(a,h)=>P(2.858,3.253+a,6.84+h),.47,gold);
  ogee(c,door,mid,2.672,1.352,-3.032,.558);
  plaque(c,door,mid,2.556,.14,'ЦЕРКОВНАЯ ЛАВКА',1.253,.19,'#82252c','#e8ce85');
  // The gate-side brackets step out over successive log courses.
  c.detail(b=>{
    for(const [x,z]of [[0,.04],[5.7,.04],[0,6.425],[5.7,6.425],[7.21,1.947],[7.21,4.529]]){
      const k=z<3?-1:1;
      for(let j=0;j<6;j++)beam(b,P(x,z+k*.029,1.44+j*.249),P(x,z+k*(.237+.013*j*j),1.44+j*.249),.203,.218,boards);
    }
  });
  stop(0,5.748,0,6.46);stop(5.73,7.217,1.947,4.53);
}

export function school(c,r){
  const s=site(c,r,[257.9,3581],[13.4,.6]),{P,box}=s;
  const hall=house(s,0,13.41,1.339,9.958,3.187,.482,log,cobble,'logs');
  const attic=house(s,3.224,9.849,1.278,9.866,5.322,.489,timber,cobble,'logs');
  const porch=house(s,5.113,7.785,0,1.578,3.307,.474,log,cobble,'logs');
  const wing=house(s,-2.539,.095,2.444,9.936,2.773,.458,brick,cobble,'brick');
  const rot={c,P:(z,x,h)=>P(x,z,h)};
  // Side roofs return into the upper wall instead of crossing its lights.
  for(const [a,b]of [[-.616,3.279],[14.029,9.782]]){
    const p=(t,v)=>P(a+(b-a)*t,v,3.082+1.061*t);
    c.b.quad(p(0,.81),p(1,.81),p(1,10.356),p(0,10.356),red);
    beam(c.b,p(0,.81),p(0,10.356),.13,.139,wine);
    for(const v of [.81,10.356])beam(c.b,p(0,v),p(1,v),.129,.164,wine);
    for(const v of [1.34,9.95])c.b.face(p(0,v),p(1,v),P(b,v,3.081),log);
    c.detail(n=>{
      for(let v=1.17;v<10.33;v+=.524)beam(n,p(0,v),p(1,v),.021,.04,roof);
    });
  }
  tent(rot,1.213,9.914,[[2.545,5.135],[6.539,6.846],[10.517,5.135]],roof,timber,.754,.184);
  const A=P(-2.8,2.365,2.811),B=P(.592,2.365,3.231),D=P(-2.8,10.183,2.811);
  c.b.quad(A,B,P(.592,10.183,3.231),D,red);
  for(const v of [2.444,9.936])c.b.quad(P(-2.539,v,2.754),P(0,v,2.754),P(0,v,3.165),P(-2.539,v,2.839),brick);
  for(const v of [2.365,10.183])beam(c.b,P(-2.8,v,2.811),P(.592,v,3.231),.114,.124,wine);
  beam(c.b,A,D,.102,.162,wine);
  for(const u of [2.12,11.242])carved(c,hall[0],u,.91,1.687,1.913);
  for(const j of [0,2])for(const u of [1.663,4.973])carved(c,attic[j],u,4.201,1.044,.974);
  for(const j of [1,3])for(const u of [2.21,6.294])carved(c,hall[j],u,1.03,1.533,1.694);
  // West brick service return and south windows are partly screened.
  for(const u of [2.36,6.117,10.47])carved(c,hall[2],u,1.033,1.428,1.639);
  for(const u of [2.1,5.59])light(c,wing[3],u,1.14,1.033,1.226,2,1,cream);
  box(-2.429,-.779,2.389,2.49,.547,2.425,sash);
  block(c.b,wing[0],.213,1.702,.581,2.344,.068,.097,dark);
  block(c.b,wing[0],1.457,1.523,1.194,1.501,.089,.17,cream);
  steps(c,wing[0],.941,.568,1.714,0,.611);
  const f=porch[0],mid=f.length/2;
  carved(c,f,mid,.66,1.091,2.246,true,.187);
  carved(c,porch[1],.721,1.36,.575,1.095);
  ogee(c,f,mid,2.967,1.214,-1.813,.673);
  flight(c,f,mid,.661,1.539,.446,dark);
  box(6.32,6.567,-.184,.023,3.001,3.141,cream);
  s.stop(0,13.41,1.212,9.958);
  s.stop(5.113,7.785,0,1.578);
  s.stop(-2.539,.095,2.444,9.936);
}

export function outbuilding(c,r){
  const s=site(c,r,[235.006,3578.474],[7.779,-.075]);
  const walls=house(s,0,7.801,0,7.932,3.004,.527,timber,cobble,'planks');
  tent(s,-.078,7.941,[[-.273,2.996],[3.959,4.33],[8.246,2.996]],red,timber,.255);
  const f=walls[0];
  for(const u of [2.276,5.584]){
    block(c.b,f,u-1.341,u+1.341,.04,2.555,0,.114,sash);
    for(const k of [-1,1])plane(c.b,f,u+.618*k-.597,u+.618*k+.597,.15,2.441,.147,dark);
    c.detail(b=>{
      for(let j=0;j<10;j++)plane(b,f,u-1.24,u+1.24,.26+.216*j,.285+.216*j,.165,log);
    });
    steps(c,f,u,.183,2.53,0,.55);
  }
  for(const j of [1,3])for(const u of [2.107,5.806])light(c,walls[j],u,1.331,.977,.947,2,j,cream);
}
