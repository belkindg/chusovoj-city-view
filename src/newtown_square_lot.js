// Мира, 17. Два существующих ряда автомобилей. У площади ось ряда
// попадала на проезд, западнее центра машины стояли поперёк склона.
// Сохраняем состав, шаг и занятые места. Разметку кладём на высоту
// покрытия у магазина, не на уровень заводских стоянок.
import {groundedVehicleFrame, drawVehicle, vehicleFrame} from './vehicles.js';
import {mix,paint} from './newtown_forms.js';

const lift=.085;
const sedans=[[-1.24,.83,.299,.19],[1.20,.83,.299,.19]];
const niva=[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]];
const asphalt=paint('#6c6e6c'),chalk=paint('#dddacb');
const move=5,angle=15*Math.PI/180;
const front=([x,z])=>[x-move*Math.sin(angle),z-move*Math.cos(angle)];

// Each of the long strips follows the grade across its width as well as
// along the kerb. Wide triangles on the original slope cut through grass.
function strip(c,a,b,d,e,step){
  const across=Math.max(1,Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(d[0]-e[0],d[1]-e[1]))/step));
  const along=Math.max(1,Math.ceil(Math.max(Math.hypot(a[0]-d[0],a[1]-d[1]),Math.hypot(b[0]-e[0],b[1]-e[1]))/step));
  function row(i){
    const left=mix(a,d,i/along),right=mix(b,e,i/along),q=[];
    for(let j=0;j<=across;j++){
      const [x,z]=mix(left,right,j/across);
      q.push([x,c.at(x,z)+lift,z]);
    }
    return q;
  }
  let prev=row(0);
  for(let i=1;i<=along;i++){
    const next=row(i);
    for(let j=0;j<across;j++)c.paving.quad(prev[j],next[j],next[j+1],prev[j+1],asphalt);
    prev=next;
  }
}

function mark(c,place){
  const [x,z]=front(place.at),P=vehicleFrame([x,0,z],place.angle);
  function p(u,v){
    const [x,,z]=P(u,v,0);
    return [x,c.at(x,z)+lift+.017,z];
  }
  const u0=-place.count*place.spacing/2,v0=-place.depth/2;
  for(let i=0;i<=place.count;i++){
    const u=u0+i*place.spacing;
    for(let j=0;j<6;j++){
      const v=v0+j*place.depth/6,w=v+place.depth/6;
      c.paving.quad(p(u-.045,v),p(u-.045,w),p(u+.045,w),p(u+.045,v),chalk);
    }
    if(i<place.count)c.paving.quad(p(u,v0),p(u,v0+.09),p(u+place.spacing,v0+.09),p(u+place.spacing,v0),chalk);
  }
}

export function saturnLot(cellAt,site){
  const c=cellAt(-246,2431);
  const [a,b,g]=site.paving.map(o=>o.outline);
  // The plaza, parking lot and narrow driveway now have separate edges.
  const inner=[a[0],a[26],a[25],a[23],a[6]];
  const edge=inner.map(([x])=>mix(a[1],a[2],(x-a[0][0])/(a[6][0]-a[0][0])));
  for(let i=0;i<edge.length-1;i++)strip(c,edge[i],edge[i+1],inner[i],inner[i+1],1.2);
  const bend=mix(a[6],a[5],.19);
  strip(c,a[2],a[3],a[6],bend,1.63);
  strip(c,a[3],a[4],bend,a[5],1.73);
  const split=mix(b[6],b[5],.133);
  strip(c,b[1],b[2],b[6],split,1.26);
  strip(c,b[2],b[3],split,b[5],1.26);
  strip(c,g[3],g[8],g[1],g[0],1.48);
  mark(c,site.parking[0]);

  const [x0,z0]=b[3],dx=b[5][0]-x0,dz=b[5][1]-z0;
  const len=Math.hypot(dx,dz),sx=dx/len,sz=dz/len;
  for(const [x,z,heading,model,color]of site.vehicles){
    const west=heading===72;
    const d=(x-x0)*sx+(z-z0)*sz;
    const pos=west?[x0+sx*d-2.94*sz,z0+sz*d+2.94*sx]:front([x,z]);
    const az=west?Math.atan2(sz,sx)*180/Math.PI:heading;
    const car=cellAt(...pos);
    const frame=groundedVehicleFrame(pos,az,1,(x,z)=>car.at(x,z)+lift,model==='niva'?niva:sedans);
    drawVehicle(car.b,model,frame,{paint:color});
    car.detail(n=>drawVehicle(n,model,frame,{paint:color},true));
  }
}
