import quarryRoutes from './quarry_routes.json';
import {clamp,mix,tone} from './newtown_forms.js';

// A straight edge may cut into a bank even when its two corners are flush.
// Bisect that edge on both adjoining faces, without tessellating flat yards.
export function gravelQuad(c,a,b,d,e,ink,lift){
  const face=(p,q,r,depth)=>{
    if(depth<7){
      let worst=.024,edge;
      for(let i=0;i<3;i++){
        const x=(p[0]+q[0])/2,z=(p[2]+q[2])/2,y=c.at(x,z)+lift;
        const delta=Math.abs(y-(p[1]+q[1])/2);
        if(delta>worst){
          worst=delta;
          edge=[p,q,r,[x,y,z]];
        }
        const t=p;p=q;q=r;r=t;
      }
      if(edge){
        const [u,v,w,m]=edge;
        face(u,m,w,depth+1);face(m,v,w,depth+1);
        return;
      }
    }
    c.sand.face(p,q,r,ink);
  };
  face(a,b,d,0);face(a,d,e,0);
}

// Keep the centreline shared with the animated trucks and the DSK receiver.
// The pale compacted strip is narrower than the hard shoulders used for
// passing. The outer BelAZ tyre runs 2.64 + 1.79 + .33 m from the centre.
export function haulRoad(cellAt){
  const points=quarryRoutes.kamges.haul.points;
  const normals=points.slice(1).map(([x,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][1],d=Math.hypot(dx,dz);
    return [dz/d,-dx/d];
  });
  const joins=points.map(([x,z],i)=>{
    const a=normals[i-1]??normals[0],b=normals[i]??a;
    const den=1+a[0]*b[0]+a[1]*b[1];
    return [x,z,(a[0]+b[0])/den,(a[1]+b[1])/den];
  });
  let length=0,prev;
  for(let i=1;i<joins.length;i++){
    const a=joins[i-1],b=joins[i],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const c=cellAt((a[0]+b[0])/2,(a[1]+b[1])/2);
    const n=Math.ceil(d/2.55);
    for(let j=i===1?0:1;j<=n;j++){
      const [x,z,nx,nz]=mix(a,b,j/n),s=length+d*j/n;
      const pit=clamp((z-2280)/260,0,1),apron=clamp((x-3115)/45,0,1)*clamp((1810-z)/35,0,1);
      const flare=Math.max(pit,apron);
      const w=5.24+1.56*flare+.15*Math.sin(s*.29);
      const core=3.22+1.26*flare+.16*Math.cos(s*.19);
      const row=[-w,-core,-1.1,1.1,core,w].map(off=>{
        const X=x+nx*off,Z=z+nz*off;
        return [X,c.at(X,Z)+.096,Z];
      });
      if(prev){
        const dry=.99+.035*Math.sin(s*.65);
        const verge=tone('#a89b85',dry),lane=tone('#bfb9aa',dry),centre=tone('#b9b29f',dry);
        for(let k=0;k<5;k++){
          gravelQuad(c,prev[k],prev[k+1],row[k+1],row[k],k===2?centre:k%2?lane:verge,.096);
        }
      }
      prev=row;
    }
    length+=d;
  }
}
