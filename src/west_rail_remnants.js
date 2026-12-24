// The former Uralneft branch is a trace in the grass. Contemporary accounts
// describe sleepers by the church. No continuous operational rails, catenary
// or station buildings are assumed here. https://railwayz.info/photolines/line/1653
import {beam} from './plant.js';
import {track} from './plant_shops.js';
import {C,block,frame,ribbon,walkSurfaces} from './west_rail_parts.js';

function sleepers(batch,details,line,start,count,offset,iron) {
  // Embed each end separately in the present-day ground. Some sleepers have
  // lost one end entirely, others sit askew in groups between stretches of turf.
  const point=line.point, step=.715;
  for(let i=0;i<count;i++) {
    const f=i+offset;
    if(f%7===0||f%13===3)continue;
    const s=start+i*step,h=-.028+.021*Math.sin(.97*f);
    const a=point(s-.12*Math.sin(f*.66),f%9?-1.28:-.52,h);
    const b=point(s+.087*Math.cos(f*.87),f%11?1.27:.29,h);
    beam(batch,a,b,.23,.157,f%3?C.charcoal:C.brown);
  }
  if(!iron)return;
  details.add(point(start+count*.35),near=>{
    for(let i=1;i<count-2;i++) {
      const a=start+step*i,q=iron*.761;
      beam(near,point(a,q,.062),point(a+step,q,.062),.107,.079,C.oxide);
    }
  });
}

export function disusedLine(batch,details,ground,walking,data) {
  const walk=walkSurfaces(walking);
  const trace=points=>track(points,ground,(_,x,z)=>ground(x,z));
  for(const t of data.traces) {
    if(t.kind!=='disused')continue;
    const line=trace(t.points);
    // Leave open breaks for both paths through the former station, for the
    // roads across the forest embankment and at the end of the live spur.
    const groups=t.way===52987621?
      [[263,14,1,0],[304,17,0,-1],[325,22,3,0],[347,10,2,0],[371,19,1,0],
       [408,12,5,1],[448,15,0,0],[732,9,4,0],[2873,11,1,0],[2915,12,2,0],
       [6007,7,3,0],[6041,9,1,0],[10337,14,3,0]]:
      t.way===1106736436?[[237,11,1,0],[270,21,4,0],[301,14,2,0],[333,12,0,0]]:
      [[1,31,1,1],[28,14,2,-1],[56,11,5,0],[131,10,2,0]];
    for(const group of groups)sleepers(batch,details,line,...group);
  }
  const line=trace(data.south.oldPlatform.p);
  // A low, interrupted platform edge with cracked and partly buried slabs.
  for(const [a,b]of [[6,21],[23,40],[45,59],[60,78],[83,88],[101,106]]) {
    const n=Math.round((b-a)/1.88);
    for(let i=0;i<n;i++) {
      const s=a+i*(b-a)/n,t=a+(i+1)*(b-a)/n-.042;
      const h=.070+.042*Math.sin(s*.85),width=1.906+.275*Math.sin(.53*s);
      const edge=x=>[line.point(x,0,h),line.point(x,width,.042)];
      ribbon(batch,edge(s),edge(t),i%3?C.old:C.gravel,C.stone,.164);
      beam(batch,line.point(s,0,h),line.point(t,0,h),.17,.056,i%5?C.stone:C.concrete);
      walk.deck(line.point(s,width*.5,h),line.point(t,width*.5,h),width,.025);
    }
  }
  return walk;
}

// Short pipe through the eastern embankment, OSM 1106759248. The visible
// stream ends at the two mouths. Its bed is 1.70 m below the track grade.
export function drainPipe(batch,ground,pipe) {
  const [a,b]=pipe.p,h=pipe.level-1.70;
  for(const [p,v]of [[a,b],[b,a]]) {
    const P=frame([p[0],h,p[1]],[v[0]-p[0],v[1]-p[1]]);
    const ring=(i,r,s)=>P(s,Math.cos(i*Math.PI/9)*r,.565+Math.sin(i*Math.PI/9)*r);
    for(let i=0;i<18;i++) {
      const quad=(r0,s0,r1,s1)=>[ring(i,r0,s0),ring(i+1,r0,s0),ring(i+1,r1,s1),ring(i,r1,s1)];
      batch.quad(...quad(.565,-.22,.764,-.22),C.curb);
      batch.quad(...quad(.764,-.22,.764,1.91),C.concrete);
      batch.quad(...quad(.565,-.22,.565,.69),C.shade);
      batch.face(ring(i,.565,.69),ring(i+1,.565,.69),P(.69,0,.565),C.black);
    }
    block(batch,P,.39,0,-.101,1.94,2.63,.278,C.concrete);
    for(const sign of [-1,1]) {
      const [x,,z]=P(-1.62,sign*1.93);
      const lo=Math.min(-.25,ground(x,z)-h-.18);
      const A=P(.96,sign*.863,1.394),B=P(-1.62,sign*1.93,.51);
      const D=P(.96,sign*.863,lo),E=P(-1.62,sign*1.93,lo);
      batch.quad(A,B,E,D,C.stone);
      beam(batch,A,B,.251,.184,C.curb);
      beam(batch,B,E,.24,.227,C.concrete);
    }
  }
}
