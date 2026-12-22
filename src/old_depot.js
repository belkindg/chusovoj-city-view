// Углежжение, хозяйственные дворы. Вершины, стороны и отметки приходят
// из measureHouse. Спутниковые слои дают очертания и покрытие, число
// окон и размещение проёмов со стороны проезда оценены по масштабу.
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { drain, light, mix, paint, surface, tone, xz } from './newtown_forms.js';

const sites=new Map([
  [1, endShop], [2, pairedShed], [3, metalBox], [21, steppedShop],
  [544, formerPad], [548, twoSlopes], [549, serviceBay], [551, formerPad],
  [650, riverOffice], [651, coveredLane],
]);
export const isOldDepot=id=>sites.has(id);
export function oldDepot(c,s){
  const model=sites.get(s.id);
  if(!model)return false;
  model(c,s);
  return true;
}

const steel=paint('#535d5e'), edge=paint('#474d4d'), dark=paint('#363a37');
const zinc=paint('#a6a99f'), cement=paint('#a7a090'), pale=paint('#d1cbb7');
const p=(f,u,d=0)=>xz(f.point(u,0,d));
const rect=(f,l,r,a,b)=>[p(f,l,a),p(f,r,a),p(f,r,b),p(f,l,b)];
const grade=(c,f,u,d=0)=>c.at(...p(f,u,d))-f.point(0,0)[1];
function apron(c,pts,col,lift=.056,step=2.5){
  const uv=([x,,z])=>[x/3.65,z/3.65];
  drapePolygon({face(a,b,d,color){
    c.plaster.face(a,b,d,color,[uv(a),uv(b),uv(d)]);
  }},c.at,pts,paint(col),lift,step);
}
const band=(c,f,l,r,a,b,d,col)=>plane(c.b,f,l,r,a,b,d,paint(col));

// Keep solid walls down to the measured minimum. Thresholds are set
// independently for each doorway on the local outside surface.
function panels(c,s,h,col,material='plaster'){
  for(const f of s.frames){
    surface(c.plaster,f,0,f.length,s.floor,.345,0,'#847f72');
    surface(c[material],f,0,f.length,.345,h,0,col,material==='metal'?1.37:2.18,2.1);
    band(c,f,0,f.length,.32,.385,.017,'#716e62');
    block(c.b,f,-.041,f.length+.041,h-.106,h+.048,-.09,.116,edge);
    if(material==='metal')for(const u of [.052,f.length-.052])
      block(c.b,f,u-.051,u+.051,.33,h,.006,.086,steel);
  }
}
function doorway(c,f,u,col,hood=true){
  const w=1.04,l=u-w/2,r=u+w/2,d=.82;
  const corners=[l-.215,u,r+.215];
  const floor=Math.max(...corners.flatMap(x=>[.02,.41,d].map(q=>grade(c,f,x,q))))+.154;
  const top=floor+2.12;
  block(c.b,f,l-.089,r+.089,floor-.08,top+.079,.01,.107,dark);
  band(c,f,l,r,floor,top,.12,col);
  block(c.b,f,l-.21,r+.21,floor-.59,floor,-.04,d,cement);
  c.collision.flight(f,l-.21,r+.21,d,.287,floor,.15,1);
  if(hood)block(c.b,f,l-.31,r+.31,top+.163,top+.27,-.01,1.02,tone(col,1.15));
  c.detail(b=>{
    if(hood)for(const x of [l-.14,r+.14])
      beam(b,f.point(x,top-.15,.06),f.point(x,top+.163,.86),.042,.041,steel);
    block(b,f,l+.114,l+.165,floor+.88,floor+1.19,.13,.209,zinc);
    for(const y of [.23,.36])plane(b,f,l+.16,r-.16,floor+y,floor+y+.049,.133,edge);
  });
}
function bay(c,f,u,w,h,col,run=3.35){
  const l=u-w/2,r=u+w/2;
  const low=Math.max(...[l,u,r].map(v=>grade(c,f,v,.11)))+.09;
  const high=low+h;
  block(c.b,f,l-.11,r+.11,low-.24,high+.145,.011,.103,dark);
  band(c,f,l,r,low,high,.119,col);
  block(c.b,f,u-.035,u+.035,low,high,.119,.154,edge);
  block(c.b,f,l-.16,r+.16,high+.143,high+.239,-.017,.33,steel);
  apron(c,rect(f,l-.13,r+.13,.09,run),'#958f82',.072);
  c.detail(b=>{
    for(let x=l+.18;x<r;x+=.21)plane(b,f,x,x+.018,low+.05,high-.05,.127,tone(col,.73));
    for(const [x,side] of [[l,1],[r,-1]]){
      for(const y of [low+.37,high-.36])block(b,f,x-.1,x+.1,y,y+.084,.132,.179,steel);
      beam(b,f.point(x+.077*side,low+.14,.15),f.point(u-.08*side,high-.14,.15),.048,.057,tone(col,.81));
    }
    for(const x of [u-.147,u+.147])block(b,f,x-.022,x+.022,low+.89,low+1.18,.135,.192,zinc);
  });
}
function grille(c,f,u,y,w,h){
  band(c,f,u-w/2-.08,u+w/2+.08,y-.065,y+h+.065,.03,steel);
  band(c,f,u-w/2,u+w/2,y,y+h,.051,'#3d4444');
  c.detail(b=>{
    for(let j=y+.065;j<y+h;j+=.117)block(b,f,u-w/2,u+w/2,j,j+.037,.064,.148,zinc);
  });
}
function cover(c,r,Y,h,rise,side,front,back,fill){
  const [a,b,d,e]=[0,1,2,3].map(i=>r[(side+i)%4]);
  const v=([x,z],height)=>[x,Y+height,z];
  const A=v(mix(a,e,.5),h+rise),B=v(mix(b,d,.5),h+rise);
  for(const [u,w,col]of [[a,b,front],[e,d,back]]){
    const l=v(u,h),r=v(w,h),length=Math.hypot(w[0]-u[0],w[1]-u[1]);
    c.b.quad(l,r,B,A,paint(col));
    beam(c.b,l,r,.162,.14,tone(col,.69));
    c.detail(t=>{
      for(let j=.43;j<length;j+=.82){
        const k=j/length;
        beam(t,mix(l,r,k),mix(A,B,k),.034,.046,tone(col,.76));
      }
    });
  }
  for(const [u,w,peak]of [[a,e,A],[b,d,B]]){
    c.b.face(v(u,h),v(w,h),peak,paint(fill));
    for(const t of [u,w])beam(c.b,v(t,h),peak,.125,.123,steel);
  }
  beam(c.b,A,B,.179,.128,tone(front,1.12));
}
function flatTop(c,s,h,col){
  const a=s.ring.map(([x,z])=>[x,s.y+h,z]);
  c.b.quad(...a,paint(col));
  for(const f of s.frames)block(c.b,f,-.061,f.length+.061,h-.025,h+.165,-.194,.092,steel);
}
function vent(c,s,f,u,d,h,r,rise){
  const [x,z]=p(f,u,-d),y=s.y+h;
  block(c.b,f,u-r-.12,u+r+.12,h-.08,h+.173,-d-r-.12,-d+r+.12,steel);
  shell(c.b,x,z,y+.15,y+rise,r,r,zinc,12);
  shell(c.b,x,z,y+rise-.127,y+rise,r*1.07,r*1.07,edge,12);
  shell(c.b,x,z,y+rise,y+rise+.154,r*1.34,r*.49,pale,12);
  disc(c.b,x,z,y+rise+.154,r*.49,pale,12);
}

// Small service buildings along the west side of the works. The second
// roof changes from dull sheet metal to a short blue section at the north.
function endShop(c,s){
  const [n,e,a,w]=s.frames,h=4.26;
  panels(c,s,h,'#b19c81','brick');
  flatTop(c,s,h,'#808582');
  // Unpaved turning area seen between the end bay and the north end
  // of the shed. Its west edge follows the edge of the storage stacks.
  apron(c,[[-1110.7,-1641.8],[-1101.3,-1640.9],[-1094.1,-1642.5],[-1089.7,-1647.1],
    [-1082.2,-1642.6],[-1078.2,-1635.8],[-1082.4,-1629.6],[-1083.7,-1622.5],
    [-1088.3,-1611.4],[-1094.7,-1599.3],[-1097.3,-1597.6],[-1099.8,-1599.6],
    [-1096.8,-1610.9],[-1099.1,-1621.2],[-1104.1,-1631.3],[-1109.8,-1635.9]],
    '#999184',.043,8);
  block(c.b,w,7.45,7.56,h+.008,h+.072,-a.length,0,zinc);
  bay(c,a,4.35,3.72,3.28,'#526968');
  doorway(c,w,2.06,'#495f63');
  for(const u of [5.86,9.14,12.42])light(c,w,u,1.61,2.13,1.55,3,Math.floor(u),pale,0,true);
  for(const u of [3.2,8.12,13.1])light(c,e,u,2.13,2.39,.99,3,3,zinc);
  for(const u of [2.68,6.15])grille(c,n,u,2.31,1.36,.78);
  for(const f of [w,e])drain(c,f,.36,.11,h+.12);
}
function pairedShed(c,s){
  const [n,e,a,w]=s.frames,h=3.75;
  panels(c,s,h,'#98978c','metal');
  const l=mix(s.ring[0],s.ring[3],.355),r=mix(s.ring[1],s.ring[2],.355);
  cover(c,[l,r,s.ring[2],s.ring[3]],s.y,h,.48,3,'#7d807b','#94968a','#8d8e84');
  cover(c,[s.ring[0],s.ring[1],r,l],s.y,h,.48,3,'#426a8b','#60839c','#668199');
  for(const [f,u] of [[w,w.length*.645],[e,e.length*.355]])
    block(c.b,f,u-.08,u+.08,.34,h,.002,.097,steel);
  bay(c,w,3.66,3.66,2.96,'#705f53');
  light(c,w,7.16,1.72,1.59,1.29,3,2,pale);
  doorway(c,w,11.14,'#415566');
  light(c,n,4.1,1.64,2.64,1.11,4,4,pale);
  grille(c,a,6.43,2.18,1.25,.64);
  grille(c,e,6.86,2.34,1.84,.63);
}
function metalBox(c,s){
  const [n,e,a,w]=s.frames,h=3.26;
  panels(c,s,h,'#7d8584','metal');
  cover(c,s.ring,s.y,h,.37,3,'#555e5f','#71766f','#878b87');
  apron(c,[p(e,.21,0),p(e,1.44,5.78),p(e,6.71,6.44),p(e,9.1,3.47),p(e,e.length,0)],
    '#90897a',.044,5);
  bay(c,e,4.6,3.21,2.56,'#596662',2.9);
  grille(c,a,2.25,2.01,1.42,.62);
  light(c,n,5.03,1.75,1.7,.83,2,1,zinc);
  grille(c,w,4.35,2.07,1.24,.56);
}

// The small L-shaped building has a higher dark northern annex and a
// light pitched roof across the wider part. End of the annex lands on
// wall 0 at the same distance from the corner as the short return.
function steppedShop(c,s){
  const [a,b,d,e,k,l]=s.ring,[east,south,west,inner,side,north]=s.frames;
  const h=3.81,top=4.54,q=mix(a,b,side.length/east.length),wing=[a,q,k,l];
  panels(c,s,h,'#c0b69e');
  const sides=wing.map((v,i)=>wallFrame(v,wing[(i+1)%4],s.y));
  for(const f of sides)surface(c.metal,f,0,f.length,h,top,0,'#93948a',1.2);
  flatTop(c,{ring:wing,y:s.y,frames:sides},top,'#606365');
  cover(c,[q,b,d,e],s.y,h,.61,1,'#b6b9b3','#92978e','#b8b09c');
  vent(c,s,north,7.02,2.51,top,.55,1.24);
  bay(c,west,3.45,3.46,2.93,'#63716b',3.1);
  doorway(c,south,2.12,'#5b6063');
  for(const u of [5.35,8.51,11.56])light(c,south,u,1.32,1.82,1.58,3,Math.floor(u),pale,0,true);
  light(c,east,8.19,1.66,2.43,1.39,3,2,pale);
  grille(c,north,4.32,2.36,2.24,.73);
  grille(c,side,2.14,2.14,1.54,.74);
  drain(c,inner,1.18,.11,h+.02);
}

function twoSlopes(c,s){
  const [n,e,a,w]=s.frames,h=4.29;
  panels(c,s,h,'#b4937c','brick');
  cover(c,s.ring,s.y,h,1.08,0,'#635956','#b4b4a7','#afa38d');
  bay(c,e,5.56,4.07,3.42,'#6d726b',3.74);
  doorway(c,n,12.15,'#546265');
  for(const u of [2.11,5.51,8.94])light(c,n,u,1.83,2.33,1.52,3,2+Math.floor(u),pale,0,true);
  for(const u of [3.78,11.18])light(c,a,u,2.36,3.32,1.06,4,4,zinc);
  grille(c,w,5.49,2.67,2.31,.92);
  for(const f of [a,n])for(const u of [.33,f.length-.33])drain(c,f,u,.15,h);
}

function serviceBay(c,s){
  const [n,e,a,w]=s.frames,h=4.78;
  panels(c,s,h,'#bab39f');
  flatTop(c,s,h,'#535756');
  for(const f of [n,e,a,w])for(const u of [.27,f.length-.27])
    block(c.b,f,u-.13,u+.13,.32,h-.12,.007,.122,cement);
  for(const u of [4.11,10.23])vent(c,s,n,u,3.85,h,.52,.86);
  for(const u of [3.19,8.35])bay(c,a,u,3.72,3.52,'#556669',4.03);
  doorway(c,a,12.54,'#515a58');
  for(const f of [e,w])for(const u of [2.53,6,9.47])
    light(c,f,u,2.14,2.16,1.74,3,f===e?2:5,zinc,0,true);
  for(const u of [4.21,10.24])grille(c,n,u,2.35,1.92,.82);
  drain(c,e,.79,.23,h+.13);
  drain(c,w,w.length-.79,.23,h+.13);
}


// The two clearings disagree with older imagery. Only the interrupted
// ground finish remains. The southern edge of 551 is in the road verge.
function formerPad(c,s){
  if(s.id===551){
    const f=s.frames[7];
    apron(c,[p(f,.18,-.24),p(f,5.72,-.31),p(f,5.96,-5.93),p(f,8.71,-6.08),
      p(f,8.39,-8.4),p(f,-2.45,-8.37),p(f,-2.72,-6.03),p(f,.22,-5.83)],'#948c7b');
    apron(c,rect(f,-2.26,1.57,-8.15,-6.46),'#a29c8d',.074);
    apron(c,rect(f,1.91,5.19,-5.71,-2.35),'#9b9689',.075);
    return;
  }
  const f=s.frames[0];
  apron(c,[p(f,.17,-.28),p(f,7.04,-.65),p(f,9.32,-.3),p(f,12.85,-.58),
    p(f,12.29,-6.39),p(f,9.32,-10.21),p(f,7.75,-9.36),p(f,4.26,-10.97),
    p(f,1.08,-10.63),p(f,.66,-6.73),p(f,1.5,-5.03)],'#888274');
  for(const [x,z,l,d]of [[1.1,.79,4.7,.45],[6.36,.84,3.7,.47],[11.61,1.14,.52,3.47],
    [2.2,5.61,3.21,1.71],[5.51,5.63,3.18,1.56],[2.19,7.42,3.21,1.72]])
    apron(c,rect(f,x,x+l,-z-d,-z),'#a39a88',.087);
}

function riverOffice(c,s){
  const [n,e,a,w]=s.frames,h=3.82;
  panels(c,s,h,'#ac957f','brick');
  flatTop(c,s,h,'#545c5d');
  block(c.b,e,6.43,6.51,h+.009,h+.061,-n.length,0,steel);
  // The forecourt ends short of the service road on the east side.
  // Split it into strips to follow the narrow embankment by the river.
  const bounds=[[-2164,-1306,-1295],[-2159.8,-1306,-1292.6],[-2154,-1305.5,-1292.2],
    [-2148,-1304.9,-1292.3],[-2143,-1307.6,-1292.4],[-2138,-1306.7,-1293.8]];
  for(let j=1;j<bounds.length;j++){
    const [a,x,z]=bounds[j-1], [b,r,t]=bounds[j];
    for(let i=0;i<4;i++){
      const p=(u,v,k)=>u+(v-u)*k/4;
      apron(c,[[p(x,z,i),a],[p(x,z,i+1),a],[p(r,t,i+1),b],[p(r,t,i),b]],'#a19787',.057,1.27);
    }
  }
  apron(c,[p(n,.33,.09),p(n,.35,2.14),p(n,5.6,2.79),[-1306,-2162.29],[-1306,-2159.8]],
    '#a59d8b',.055,1.32);
  doorway(c,n,1.47,'#526064');
  light(c,n,4.99,1.34,2.43,1.69,3,5,pale,0,true);
  for(const u of [2.15,5.86,9.57])light(c,e,u,1.34,2.23,1.69,3,Math.floor(u),pale,0,true);
  for(const u of [2.4,5.55])light(c,a,u,1.71,1.86,1.29,3,3,pale);
  grille(c,w,3.38,2.16,1.64,.69);
  light(c,w,9.05,1.39,1.72,1.44,2,4,pale);
  drain(c,w,.47,.12,h+.13);
  drain(c,e,.42,.17,h+.13);
}

// Roadside canopy. The existing sloping apron carries both visible wheel
// tracks. The roof is level, each foot is set into its own ground sample.
// A walker can pass between or beside the supports.
function coveredLane(c,s){
  const f=s.frames[1],width=s.frames[0].length,length=f.length,h=5.08;
  const post=paint('#5d696b'),roof='#bec4bd';
  cover(c,s.ring,s.y,h,.55,1,roof,'#b2bdbb','#989f9c');
  for(const d of [.42,width-.42])
    block(c.b,f,0,length,h-.36,h+.023,-d-.088,-d+.088,steel);
  for(let i=0;i<5;i++){
    const u=.44+(length-.88)*i/4;
    block(c.b,f,u-.1,u+.1,h-.293,h-.05,-width+.2,-.2,steel);
    for(const d of [.42,width-.42]){
      const low=grade(c,f,u,-d);
      block(c.b,f,u-.29,u+.29,low-.51,low+.39,-d-.29,-d+.29,cement);
      c.collision.insert([rect(f,u-.29,u+.29,-d-.29,-d+.29)]);
      block(c.b,f,u-.173,u+.173,low+.39,low+.48,-d-.173,-d+.173,edge);
      block(c.b,f,u-.106,u+.106,low+.48,h-.29,-d-.119,-d+.119,post);
      beam(c.b,f.point(u,h-1.24,-d),f.point(u,h-.237,-d+(d<width/2?-1:1)*1.26),.135,.157,steel);
      c.detail(b=>{
        for(const side of [-1,1])if(u+side>0&&u+side<length)
          beam(b,f.point(u,h-1.13,-d),f.point(u+side,h-.28,-d),.089,.127,post);
      });
    }
  }
  // Split the two narrow strips along the road instead of subdividing
  // a single long polygon at the resolution of the cross slope.
  for(const d of [width/2-1.04,width/2+1.04]){
    for(let v=-6.41;v<length+23.71;v+=.81){
      const a=v,b=Math.min(v+.81,length+23.71);
      apron(c,rect(f,a,b,-d-.31,-d+.31),'#bfb7a6',.079,1.07);
    }
  }
}
