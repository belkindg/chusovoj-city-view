// Offsets for paved driveways at the surveyed entrances. Apply the same
// continuous shift to the centre line, both edges, junctions and kerbs.
// A, B delimit the straight portion, then dx, dz, full width radius and
// blending distance in metres. Keep adjacent parallel streets independent.
const offsets=[
  [428,2210,450,2204,.32,1.42,5,12], // Мира 1
  [351,2209,368,2221,.99,-1.56,4,9],
  [-486,1791,-484,1790,4.77,-1.36,3.1,8.4], // ends of the lanes at Коммунистическая 2
  [-501,1793,-499,1794,-.63,.55,3.3,6.8],
  [-585,2157,-585,2156,-.53,.19,4.1,9],
  [25,2627,66,2777,-1.28,.35,5,12], // yards along 50 лет ВЛКСМ
  [-182,2153,-83,2127,-.31,-1.17,5,10],
  [-188,2108,-126,2093,-.47,-1.94,5,14],
  [-210,2032,-163,2018,-.78,-2.58,6,14],
  [96,2060,98,2069,-.64,.14,4,9],
  [-180,1528,-175,1546,-1.19,.32,6.5,18],
  [2212,384,2228,365,-3.64,-2.81,4.6,9.2], // Матросова 53
  [1756,34,1768,20,1.4,1.05,4.2,10],
  [460,2288,469,2319,-1.85,.5,4.3,12], // Чайковского
  [520,2688,565,2645,1.57,1.66,5,16],
  [702,2748,720,2750,-.04,.63,4,10],
  [995,2371,1004,2407,-.98,.18,4,12],
  [1252,2838,1252,2845,.46,-.16,4,11],
  [1213,2709,1227,2705,-.19,-.74,5,13],
  [-285,1423,-264,1417,1.01,3.97,4.4,10.3], // between the cabin and the garage drive
  [100,1979,106,1993,1.11,-.26,4,12],
  [67,2239,81,2235,-.13,-.48,5,14],
  [497,1954,504,1975,2.62,-.84,4.4,11],
  [1595,2241,1607,2240,.07,1.08,4,10],
  [379,1440,381,1462,1.11,.11,4,10],
  [502,2239,515,2228,.91,.77,4,10],
  [1305,2081,1325,2079,-.09,.91,4,12],
  [1364,2105,1373,2116,.83,-.59,4,12]
];

// Keep the original road indices. Extra centre-line samples reproduce the
// taper on the minimap and in the terrain profile when a yard has two nodes.
export function fitDriveways(city){
  const zones=offsets.map(([x,z,b,d,dx,dz,r,t])=>{
    const u=b-x,v=d-z,l=u*u+v*v,w=r+t;
    return {x,z,u,v,l,dx,dz,r,t,west:Math.min(x,b)-w,east:Math.max(x,b)+w,
      north:Math.min(z,d)-w,south:Math.max(z,d)+w};
  });
  const move=(x,z)=>{
    let a=0,b=0;
    for(const q of zones){
      if(x<q.west||x>q.east||z<q.north||z>q.south)continue;
      const h=Math.min(1,Math.max(0,((x-q.x)*q.u+(z-q.z)*q.v)/q.l));
      const f=Math.max(0,Math.min(1,1-(Math.hypot(x-q.x-h*q.u,z-q.z-h*q.v)-q.r)/q.t));
      a+=q.dx*f*f*(3-2*f);b+=q.dz*f*f*(3-2*f);
    }
    return a||b?[x+a,z+b]:null;
  };
  for(const road of city.roads){
    if(road[0]==='rail'||road[3])continue;
    const a=road[5],out=[];
    let changed=false;
    for(let i=0;i<a.length;i+=2){
      const x=a[i],z=a[i+1],u=a[i+2],v=a[i+3];
      const s=move(x,z);
      if(s)changed=true;
      out.push(...(s||[x,z]));
      if(i+2>=a.length||!zones.some(q=>q.east>=Math.min(x,u)&&q.west<=Math.max(x,u)&&q.south>=Math.min(z,v)&&q.north<=Math.max(z,v)))continue;
      const n=Math.ceil(Math.hypot(x-u,z-v)/2.2);
      for(let j=1;j<n;j++){
        const m=x+(u-x)*j/n,p=z+(v-z)*j/n,t=move(m,p);
        if(t)changed=true;
        out.push(...(t||[m,p]));
      }
    }
    if(changed)road[5]=out;
  }
  for(const tile of city.paving||[]){
    const bytes=Buffer.from(tile[2],'base64');
    const data=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
    let changed=false;
    for(let i=0;i<data.length;i+=2){
      const p=move(data[i],data[i+1]);
      if(p){data.set(p,i);changed=true;}
    }
    if(changed)tile[2]=bytes.toString('base64');
  }
}
