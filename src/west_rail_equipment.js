import { beam, shell } from './plant.js';
import { train } from './plant_shops.js';
import { railStop } from './plant_site.js';
import { wallText } from './plant_halls.js';
import { C, block, frame, mix, raised } from './west_rail_parts.js';

function railLevel(axis) {
  return {length:axis.length, point:(s,q,h=0)=>axis.point(s,q,.30+h)};
}

function turnout(batch,axis,s,d,side) {
  const P=(u,q,h)=>axis.point(s+d*u,q*side,h);
  for(const u of [.87,2.38])beam(batch,P(u,-1.34,.218),P(u,1.76,.218),.073,.058,C.steel);
  block(batch,P,1.45,1.689,.253,1.02,.474,.24,C.charcoal);
  block(batch,P,1.45,1.689,.391,1.067,.49,.072,C.zinc);
  for(const q of [-1,1]) {
    beam(batch,P(.1,q*.734,.256),P(5.7,q*.511,.256),.046,.077,C.oxide);
    beam(batch,P(.1,q*.734,.292),P(5.7,q*.511,.292),.071,.013,C.zinc);
  }
}

function signal(batch,details,axis,s,dir,q,kind,ground,walk) {
  const [x,y,z]=axis.point(s,q), base=ground(x,z);
  const [a,,b]=axis.point(s-1),[c,,d]=axis.point(s+1);
  const P=frame([x,y,z],[dir*(d-b),dir*(a-c)]);
  const low=kind==='low',home=kind==='home'||kind==='homeN',h=low?.68:4.58;
  walk.protect(P(0),1.18);
  shell(batch,x,z,base-.21,y+.28,.288,.224,C.concrete,9);
  shell(batch,x,z,y+.19,y+h+.344,.098,.067,C.zinc,8);
  const head=(u,count)=>{
    block(batch,P,0,-.057,u+.176*(count-1),.514,.273,.36*count+.062,C.shadow);
    for(let i=0;i<count;i++) {
      const place=(r,t)=>P(.124*Math.cos(r),t,u+.351*i+.124*Math.sin(r));
      const lens=i===0 ? (low?C.blue:C.red) : i===1?C.joint:C.green;
      for(let k=0;k<10;k++) {
        const a=k*Math.PI/5,b=a+Math.PI/5;
        batch.face(P(0,-.21,u+.351*i),place(a,-.21),place(b,-.21),lens);
        if(k<5)batch.quad(place(a,-.21),place(b,-.21),place(b,-.456),place(a,-.456),C.charcoal);
      }
    }
  };
  head(h,low?2:3);
  if(home)head(h-.855,2);
  if(low)return;
  details.add(P(0),close=>{
    const leg=base-y;
    for(const i of [-.151,.151])beam(close,P(i,.242,leg+.241),P(i,.242,h+.82),.032,.073,C.steel);
    for(let v=.39;v<h+.82;v+=.34)beam(close,P(-.151,.242,v),P(.151,.242,v),.035,.031,C.steel);
    for(const v of [1.1,2.76,4.1])beam(close,P(0,0,v),P(0,.224,v),.055,.056,C.steel);
    if(home) {
      block(close,P,0,-.114,2.917,.338,.108,.454,C.white);
      wallText(close,(s,y)=>P(-s,-.178,2.789+y),kind==='homeN'?'Н':'Ч',.038,C.black);
    }
  });
}

function tower(batch,details,ground,walk,[x,z]) {
  const y=ground(x,z);
  const P=frame([x,y,z],[.692,-.723]);
  const cap=19.27, r=h=>1.086-.553*(h/cap), side=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const corner=(i,h)=>P(side[i%4][0]*r(h),side[i%4][1]*r(h),h);
  walk.protect(P(0),2.81);
  for(let i=0;i<4;i++) {
    const [a,,b]=corner(i,0);
    shell(batch,a,b,ground(a,b)-.46,y+.31,.33,.31,C.concrete,8);
    beam(batch,corner(i,.21),corner(i,cap),.143,.143,C.steel);
    for(let j=0;j<8;j++) {
      const h=j*cap/8,k=(j+1)*cap/8;
      beam(batch,corner(i,h),corner(i+1,k),.061,.061,C.grey);
      beam(batch,corner(i,k),corner(i+1,h),.061,.061,C.grey);
      beam(batch,corner(i,k),corner(i+1,k),.087,.087,C.steel);
    }
  }
  block(batch,P,0,0,cap,3.55,3.56,.18,C.iron);
  for(let i=0;i<4;i++) {
    const point=(k,h)=>P(1.69*side[k%4][0],1.69*side[k%4][1],cap+h);
    for(const h of [.543,1.117])beam(batch,point(i,h),point(i+1,h),.047,.056,C.steel);
    for(const u of [0,.5])beam(batch,mix(point(i,0),point(i+1,0),u),
      mix(point(i,1.11),point(i+1,1.11),u),.063,.071,C.grey);
  }
  for(const d of [-1,1])for(const s of [-1.055,0,1.055]) {
    block(batch,P,s,1.44*d,cap+1.207,.085,.086,.584,C.grey);
    block(batch,P,s,1.44*d,cap+1.67,.755,.323,.522,C.iron);
    block(batch,P,s,1.61*d,cap+1.65,.674,.029,.421,C.lamp);
  }
  details.add(P(0,0,9),close=>{
    for(const s of [-.232,.232])beam(close,P(s,.23,.24),P(s,.23,cap),.047,.049,C.iron);
    for(let h=.46;h<cap;h+=.35)beam(close,P(-.23,.23,h),P(.23,.23,h),.04,.045,C.grey);
    block(close,P,0,.066,9.634,1.76,1.49,.102,C.steel);
  });
}

function weighbridge(batch,axis) {
  // OSM 1032872654 is a weighbridge at rail level, not a high-level crossing.
  const P=axis.point, L=axis.length;
  block(batch,P,L*.5,0,.081,L,4.09,.198,C.concrete);
  block(batch,P,L*.5,0,.215,L-.32,1.38,.099,C.iron);
  for(const side of [-1,1]) {
    block(batch,P,L*.5,1.323*side,.206,L-.32,.799,.083,C.steel);
    for(const h of [.708,1.226])beam(batch,P(.212,side*1.93,h),P(L-.212,side*1.93,h),.047,.044,C.grey);
    for(let i=0;i<=10;i++) {
      const s=.212+(L-.424)*i/10;
      beam(batch,P(s,side*1.93,.153),P(s,side*1.93,1.24),.059,.061,C.steel);
      beam(batch,P(s,side*.961,.253),P(s,side*1.71,.253),.046,.019,C.yellow);
    }
  }
}

function trestle(batch,axis,piers,walk,ground) {
  // Road and river share the large central opening. The contact network
  // rests on brackets attached to the deck, clear of both corridors below.
  const P=axis.point,L=axis.length;
  for(const side of [-1,1]) {
    for(const level of [-1.01,.034])beam(batch,P(.02,side*2.186,level),P(L-.02,side*2.186,level),.168,.128,C.steel);
    for(let s=.43;s<L-.21;s+=2.788) {
      beam(batch,P(s,side*2.184,-.994),P(s,side*2.184,.073),.092,.12,C.steel);
      beam(batch,P(s,0,-1.14),P(s,side*2.094,-1.14),.167,.191,C.iron);
    }
    beam(batch,P(.24,side*.391,.238),P(L-.24,side*.391,.238),.09,.12,C.oxide);
    for(const s of [piers[1],piers[2]])block(batch,P,s,side*1.528,-1.128,.963,.431,.306,C.shadow);
  }
  for(const s of [piers[1],piers[2]]) {
    // The pier is on the slope of the cut. Sink its footing below the entire
    // perimeter, including the downhill side facing the road and the stream.
    const [x,,z]=P(s), datum=ground(x,z);
    let low=datum;
    for(let i=0;i<12;i++) {
      const angle=i*Math.PI/6;
      low=Math.min(low,ground(x+1.35*Math.cos(angle),z+1.35*Math.sin(angle)));
    }
    shell(batch,x,z,low-.31,datum-.25,1.31,1.134,C.stone,10);
    const side=s<L/2?-1:1;
    const t=s<L/2?s*2/L:(L-s)*2/L,q=.19-.38*t,wire=7.1-4*t*(1-t)*Math.min(.94,L*.009);
    block(batch,P,s,2.381*side,-.13,1.75,1.33,.336,C.steel);
    beam(batch,P(s,side*2.821,-.21),P(s,side*1.79,-1.07),.222,.214,C.grey);
    const p=side*2.69;
    beam(batch,P(s,p,.01),P(s,p,7.76),.223,.242,C.grey);
    beam(batch,P(s,p,7.403),P(s,q,wire+.169),.091,.087,C.steel);
    beam(batch,P(s,p,5.907),P(s,q,wire+.169),.071,.071,C.steel);
    beam(batch,P(s,q,wire+.171),P(s,q,5.926),.037,.039,C.iron);
    for(let i=0;i<4;i++)beam(batch,P(s,q-.099,wire+.141-i*.087),P(s,q+.099,wire+.141-i*.087),.112,.057,C.oxide);
  }
  for(let s=1;s<L;s+=5)walk.protect(P(s),5.65);
}

function freight(batch,rail) {
  // Static groups on sidings, leaving the through routes and crossings open.
  const consists=[
    [293888291,674,'ggghggghgg'],
    [293888410,253,'ttttgghh'],
    [293888413,484,'mgggghg'],
    [293888346,507,'hhghgggtt'],
    [293888328,441,'gglll'],
  ];
  const types={g:'gondola',h:'hopper',t:'tank',m:'tem2',l:'timber'};
  for(const [id,s,set] of consists) {
    const vehicles=Array.from(set,c=>types[c]);
    train(batch,railLevel(rail.get(id)),{vehicles,cargo:'#4a4944'},s);
  }
}

export function trackFittings(batch,details,ground,walk,rail,data) {
  for(const [way,side] of data.buffers) {
    const line=railLevel(rail.get(way));
    const s=side===1?line.length-.562:.562;
    railStop(batch,line,s,-side);
    block(batch,line.point,s,0,1.078,.133,.383,.34,C.white);
    block(batch,line.point,s-side*.073,0,1.075,.056,.288,.268,C.red);
    walk.protect(line.point(s),1.722);
  }
  for(const [way,s,d,q] of data.motors) {
    const axis=rail.get(way);
    details.add(axis.point(s),close=>turnout(close,axis,s,d,q));
  }
  for(const [way,s,d,q,kind] of data.signals)
    signal(batch,details,rail.get(way),s,d,q,kind,ground,walk);
}

export function kalinoHardware(batch,details,ground,walk,rail,data,bridge) {
  trackFittings(batch,details,ground,walk,rail,data);
  for(const loc of data.lamps)tower(batch,details,ground,walk,loc);
  weighbridge(batch,rail.get(1032872654));
  trestle(batch,rail.get(121042549),bridge.piers,walk,ground);
  freight(batch,rail);
}
