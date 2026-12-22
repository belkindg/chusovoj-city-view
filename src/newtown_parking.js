import { Color, MathUtils } from 'three';
import plan from './newtown_parking.json';
import { parkedCar } from './newtown_parking_cars.js';

// Street parking only. Bay limits use the local ortho and prepared street
// edges. 50 лет ВЛКСМ, Мира and the shops were cross-checked against the
// 2019 and 2025 panoramas. Мира 9 uses OSM 1385715951. Occupancy, vehicle
// types, concrete joints and partly worn markings are illustrative.
// Coordinates are metres east and south. Car headings run clockwise from north.
const { lerp } = MathUtils;
const asphalt = [0x777774,0x676867,0x928e84].map(v=>new Color(v));
const concrete = [0x9a9790,0x99968f,0x9b9891,0x98958e].map(v=>new Color(v));
const edge = new Color(0x63615c);
const stone = [0xbab9ae,0xb5b3a9,0xc1bfb5].map(v=>new Color(v));
const white = [0xdad8c9,0xc7c6b8].map(v=>new Color(v));
const lift = .075;
const distance = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mix = (a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const lower = ([x,y,z])=>[x,y-.13,z];

// Exact generated stems inside the new paving, leaving nearby street trees.
const cut = new Map(plan.clear);
export function keepParkingTree(x,z) {
  return cut.get(x)!==z;
}

function triangleHeight(x,z,a,b,c) {
  const ux=b[0]-a[0], uz=b[2]-a[2], vx=c[0]-a[0], vz=c[2]-a[2];
  const d=ux*vz-uz*vx;
  const u=((x-a[0])*vz-(z-a[2])*vx)/d;
  const v=((z-a[2])*ux-(x-a[0])*uz)/d;
  if (u>=-1e-7 && v>=-1e-7 && u+v<=1.0000001)
    return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
}

// Sample the grade along both sides of the apron. Hold on to the actual
// triangles of the parking part for tyre contacts on sloping/crowned ground.
function paving(c,[a,b,d,e],color,contacts) {
  const n=Math.ceil(Math.max(distance(a,b),distance(e,d)));
  const m=Math.ceil(Math.max(distance(a,e),distance(b,d)));
  const lip=(p,q)=>c.paving.quad(p,q,lower(q),lower(p),edge);
  let prev;
  for(let j=0;j<=m;j++) {
    const left=mix(a,e,j/m),right=mix(b,d,j/m);
    const row=[];
    for(let i=0;i<=n;i++) {
      const [x,z]=mix(left,right,i/n);
      row.push([x,c.at(x,z)+lift,z]);
      if(!i)continue;
      if(!j||j===m) lip(row[i-1],row[i]);
      if(!j)continue;
      const p=prev[i-1],q=prev[i],r=row[i],s=row[i-1];
      const finish=Array.isArray(color) ? color[(Math.floor(i/3)+2*Math.floor(j/2))%color.length] : color;
      c.paving.quad(p,q,r,s,finish);
      if(i===1)lip(p,s);
      if(i===n)lip(q,r);
      if(contacts)contacts.push({p,q,r,s,
        x0:Math.min(p[0],q[0],r[0],s[0]),x1:Math.max(p[0],q[0],r[0],s[0]),
        z0:Math.min(p[2],q[2],r[2],s[2]),z1:Math.max(p[2],q[2],r[2],s[2])});
    }
    prev=row;
  }
}

function edging(batch,height,[x,z,u,v],raised) {
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const n=Math.ceil(l/1.05),half=raised ? .077 : .049;
  function point(t,w) {
    const a=x+t*dx-w*dz,b=z+t*dz+w*dx;
    return [a,height(a,b)+(raised ? .103 : .012),b];
  }
  for(let i=0;i<n;i++) {
    const f=i*l/n,g=(i+1)*l/n-(raised ? .014 : 0);
    const p=point(f,-half),q=point(g,-half),r=point(g,half),s=point(f,half);
    const color=raised?stone[i%3]:white[i%5===2?1:0];
    batch.quad(p,q,r,s,color);
    if(!raised)continue;
    for(const [a,b] of [[p,q],[q,r],[r,s],[s,p]])
      batch.quad(a,b,lower(b),lower(a),color);
  }
}

export function newtownParking(cellAt) {
  for(const place of plan.places) {
    const c=cellAt(...place.bays[0][0]), ground=c.at, mesh=[];
    for(const [i,ring] of place.bays.entries())
      paving(c,ring,asphalt[place.tone],i===0?mesh:null);
    // At 50 лет ВЛКСМ 4 and 5, continue the forecourt on either side of
    // the existing raised walk, right up to the shop entrances.
    for(const ring of place.forecourt||[])paving(c,ring,concrete);
    const surface=(x,z)=>{
      for(const {p,q,r,s,x0,x1,z0,z1} of mesh) {
        if(x<x0||x>x1||z<z0||z>z1)continue;
        const y=triangleHeight(x,z,p,q,r)??triangleHeight(x,z,p,r,s);
        if(y!==undefined)return y;
      }
      return ground(x,z)+lift;
    };
    for(const line of place.curb)edging(c.paving,surface,line,true);
    for(const line of place.paint)edging(c.paving,surface,line,false);
    for(const car of place.cars)parkedCar(cellAt(car[0],car[1]),car,surface);
  }
}
