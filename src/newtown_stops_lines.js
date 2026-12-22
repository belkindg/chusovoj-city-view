// Pair only surveyed runs along a single verge. Reading the final light
// records is important on Сивкова, where the carriageway was widened.
import {beam} from './plant.js';
import {block} from './architecture.js';
import {paint} from './newtown_forms.js';
import {roadFrame,located,iron,steel,light} from './newtown_stops_kit.js';

const cable=paint('#333935'),lens=paint('#eeedd9');
const key=([x,z])=>Math.round(x*100)+','+Math.round(z*100);

function attachment(cellAt,[x,z,angle],style){
  const c=cellAt(x,z),b=c.b;
  const h=c.at(x,z)+.075;
  const f=located(roadFrame(x,z,-angle*180/Math.PI),0,0,h),p=f.point;
  if(style==='double'){
    const arm=[[0,5.54],[-.419,5.909],[-.906,6.113],[-1.4,6.102]];
    for(let i=1;i<arm.length;i++)beam(b,p(...arm[i-1]),p(...arm[i]),.084,.084,steel);
    block(b,f,-1.709,-1.222,6.051,6.155,-.11,.11,steel);
    block(b,f,-1.669,-1.26,6.026,6.056,-.09,.09,lens);
    beam(b,p(0,.311),p(0,.925),.235,.234,light);
  }
  const ends=style==='single'?[.172]:[-.205,.205];
  beam(b,p(ends.length===1?-.04:-.267,5.284),p(.267,5.284),.075,.067,steel);
  return ends.map(u=>{
    beam(b,p(u,5.298),p(u,5.443),.076,.074,iron);
    beam(b,p(u,5.344),p(u,5.374),.1,.096,light);
    return p(u,5.414);
  });
}
function span(c,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const dist=Math.hypot(dx,dz),n=Math.ceil(dist/7);
  // Short spans above sloping driveways need less sag than the long,
  // uninterrupted verge on Коммунистическая.
  let sag=Math.min(.797,dist*.0126);
  const point=(t,s)=>[a[0]+dx*t,a[1]+dy*t-4*s*t*(1-t),a[2]+dz*t];
  for(let i=1;i<2*n;i++){
    const t=i/(2*n),[x,y,z]=point(t,0);
    sag=Math.min(sag,(y-c.at(x,z)-4.66)/(4*t*(1-t)));
  }
  let last=a;
  for(let i=1;i<=n;i++){
    const here=point(i/n,Math.max(.046,sag));
    beam(c.b,last,here,.024,.024,cable);
    last=here;
  }
}
export function streetWires(cellAt,lamps,lines){
  const matches=new Map();
  for(const lamp of lamps)if(lamp[3]==='pole')matches.set(key(lamp),lamp);
  for(const [kind,...row]of lines){
    const posts=row.map(p=>matches.get(key(p))),tips=[];
    for(let i=1;i<posts.length;i++){
      if(!posts[i-1]||!posts[i])continue;
      const a=tips[i-1]??=attachment(cellAt,posts[i-1],kind);
      const b=tips[i]??=attachment(cellAt,posts[i],kind);
      const c=cellAt(posts[i][0],posts[i][1]);
      for(let j=0;j<a.length;j++)span(c,a[j],b[j]);
    }
  }
}
