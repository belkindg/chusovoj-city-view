// Four flights on the mapped approaches to the bridge at Komarikhinskaya.
// Reference views from the tracks and the deck:
// https://railwayz.info/photolines/photo/116540
// https://yandex.ru/maps/11108/perm-krai/stops/station__lh_9607501/
import {beam} from './plant.js';
import {C,block,frame,raised,ribbon,length,walkSurfaces} from './west_rail_parts.js';

const handrail=C.red, post=C.bright;
const delta=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const panel=(P,s,r,lo,hi,side)=>[P(s,side,lo),P(r,side,lo),P(r,side,hi),P(s,side,hi)];

// The high metal screens are over the live wires only. Elsewhere one
// can look out between the pale uprights under the red wooden handrail.
function barrier(batch,details,P,side,start,end,h0,h1,screen=false) {
  if(end-start<.12)return;
  const at=(t,y=0)=>P(start+(end-start)*t,side,h0+(h1-h0)*t+y);
  const H=screen?2.03:1.115;
  const count=Math.ceil((end-start)/(screen?1.62:1.98));
  for(let i=0;i<=count;i++)
    beam(batch,at(i/count,-.114),at(i/count,H+.027),.062,.059,post);
  for(const h of [.098,.878])beam(batch,at(0,h),at(1,h),.042,.044,post);
  beam(batch,at(0,H),at(1,H),.093,.081,screen?C.zinc:handrail);
  if(screen)batch.quad(...panel(P,start,end,h0,h0+.88,side),C.zinc);
  details.add(at(.5),detail=>{
    if(screen)for(let i=0;i<count;i++) {
      const a=i/count,b=(i+1)/count;
      for(const [x,y]of [[a,b],[b,a]])
        beam(detail,at(x,.868),at(y,H),.016,.018,C.steel);
    }
    const bars=Math.ceil((end-start)/(screen?.093:.146));
    const low=screen?.88:.098;
    for(let i=1;i<bars;i++) {
      const a=(i-.092)/bars,b=(i+.092)/bars;
      detail.quad(at(a,low),at(b,low),at(b,H),at(a,H),screen?C.steel:post);
    }
    if(screen)for(let h=1.;h<2.;h+=.113)
      detail.quad(at(0,h),at(1,h),at(1,h+.014),at(0,h+.014),C.steel);
  });
}

function pier(batch,ground,P,s,width,top) {
  const [x,y,z]=P(s);
  const bottom=Math.min(top-.46,ground(x,z)-y-.42);
  block(batch,P,s,0,bottom+.14,1.53,width+.38,.45,C.stone);
  beam(batch,P(s,0,bottom),P(s,0,top-.16),.83,.91,C.concrete);
  block(batch,P,s,0,top-.22,1.26,width,.435,C.curb);
  for(const d of [-.31,.31])
    block(batch,P,s,width*d,top+.03,.74,.44,.126,C.iron);
}

function stairs(batch,details,walk,ground,row,top,station,branch,island=false) {
  const [foot,join]=row;
  const y=island?station+.5:ground(...foot)+.056;
  const P=frame([foot[0],y,foot[1]],delta(foot,join));
  const L=length(foot,join)-(branch?1.72:0);
  const rise=top-y;
  const width=branch?2.93:3.34,half=width/2;
  const flights=L>23.5?4:3,landing=flights===4?1.88:1.97;
  const n=Math.max(flights,Math.round(rise/.171));
  const tread=(L-landing*(flights-1))/n;
  const edge=(s,h)=>[P(s,-half,h),P(s,half,h)];
  const sections=[];
  let from=0;
  for(let i=0;i<flights;i++) {
    const to=Math.round(n*(i+1)/flights);
    const a=from*tread+i*landing,b=to*tread+i*landing;
    const h=from*rise/n,k=to*rise/n;
    sections.push([a,b,h,k]);
    if(i) {
      const t=a-landing;
      ribbon(batch,edge(t,h),edge(a,h),C.pavement,C.curb,.32);
      sections.push([t,a,h,h]);
      pier(batch,ground,P,(a+t)/2,width-.35,h-.53);
    }
    for(let j=from;j<to;j++) {
      const s=j*tread+i*landing,r=s+tread;
      const low=j*rise/n,high=(j+1)*rise/n;
      batch.quad(...edge(s,high),...edge(r,high).reverse(),j%5?C.pavement:C.old);
      batch.quad(...edge(s,low),...edge(s,high).reverse(),C.concrete);
      for(const q of [-half,half])batch.face(P(s,q,low),P(s,q,high),P(r,q,high),C.curb);
    }
    from=to;
  }
  for(const [a,b,h,k]of sections) {
    const A=edge(a,h),B=edge(b,k);
    batch.quad(raised(A[0],-.305),raised(B[0],-.305),raised(B[1],-.305),raised(A[1],-.305),C.concrete);
    for(const dir of [-1,1]) {
      const q=dir*half;
      batch.quad(P(a,q,h),P(a,q,h-.31),P(b,q,k-.31),P(b,q,k),C.curb);
      beam(batch,P(a,q*.66,h-.368),P(b,q*.66,k-.368),.23,.254,C.stone);
    }
    walk.deck(P(a,0,h),P(b,0,k),width,.054);
  }
  details.add(P(L*.5,0,rise*.5),close=>{
    for(const [a,b,h,k]of sections) {
      if(k!==h) {
        const count=Math.round((k-h)*n/rise);
        for(let j=0;j<count;j++) {
          const s=a+tread*j,level=h+rise*(j+1)/n;
          beam(close,P(s+.018,-half,level+.005),P(s+.018,half,level+.005),.047,.026,C.zinc);
        }
      }
    }
  });
  // Railings and the bridge are visible simultaneously from the village.
  // Keep their main members in the structural batch.
  for(const [a,b,h,k]of sections)for(const q of [-half+.052,half-.052])
    barrier(batch,details,P,q,a,b,h,k);
}

export function stationBridge(batch,details,ground,walking,data) {
  const [deck,south,north,platform,field]=data.bridge,walk=walkSurfaces(walking,true);
  const y=data.station+8.52,L=length(deck[0],deck.at(-1));
  const P=frame([deck[0][0],y,deck[0][1]],delta(deck[0],deck.at(-1)));
  const j=length(deck[0],deck[1]),k=length(deck[0],deck[2]);
  const half=1.72;
  ribbon(batch,[P(0,-half),P(0,half)],[P(L,-half),P(L,half)],C.pavement,C.curb,.345);
  block(batch,P,L/2,0,-.326,L,half*2-.04,.056,C.stone);
  for(const q of [-1.09,1.09]) {
    block(batch,P,L/2,q,-.47,L,.317,.452,C.curb);
    block(batch,P,L/2,q,-.69,L,.47,.089,C.concrete);
  }
  for(const s of [.11,j,k,L-.11])pier(batch,ground,P,s,3.02,-.794);
  for(let x=1.14;x<L;x+=3.15)block(batch,P,x,0,-.413,.187,2.6,.221,C.stone);
  for(const q of [-half,half]) {
    const gap=q<0?j:k;
    const breaks=[0,3.63,14.86,19.84,25.95,29.7,41.74,L,gap-1.52,gap+1.52].sort((a,b)=>a-b);
    for(let i=1;i<breaks.length;i++) {
      const s=breaks[i-1],r=breaks[i],m=(s+r)*.5;
      if(Math.abs(m-gap)<1.52)continue;
      const screen=(m>3.63&&m<14.86)||(m>19.84&&m<25.95)||(m>29.7&&m<41.74);
      barrier(batch,details,P,q,s,r,0,0,screen);
    }
  }
  walk.deck(P(0),P(L),2*half,.044);
  stairs(batch,details,walk,ground,south,y,data.station,false);
  stairs(batch,details,walk,ground,north,y,data.station,false);
  stairs(batch,details,walk,ground,platform,y,data.station,true,true);
  stairs(batch,details,walk,ground,field,y,data.station,true);
  return walk;
}
