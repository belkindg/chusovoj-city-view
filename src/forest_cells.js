// The wooded outskirts are stored in 168 m cells. Decode only when a cell enters view.
// Six bytes: two signed centimetre offsets, decimetres of height, species and tint.
import { westernTrees } from './west_forest.js';
export function readTrees(cx,cz,s) {
  if(s.startsWith(':w:'))return westernTrees(s);
  const horizon=s[0]==='^';
  if(!horizon&&s[0]!==':')return JSON.parse(s);
  const bytes=atob(s.slice(1));
  if(bytes.length%6)throw Error('Повреждена ячейка леса');
  const delta=i=>(bytes.charCodeAt(i)<<16|bytes.charCodeAt(i+1)<<24)>>16;
  const points=new Array(bytes.length/6);
  for(let i=0,j=0;i<bytes.length;i+=6) {
    const species=bytes.charCodeAt(i+5);
    if(horizon)points[j++]=[cx+bytes.charCodeAt(i)-84,cz+bytes.charCodeAt(i+1)-84,bytes.charCodeAt(i+4)/10,species>>3,species&7,delta(i+2)/10];
    else points[j++]=[cx+delta(i)/100,cz+delta(i+2)/100,bytes.charCodeAt(i+4)/10,species>>3,species&7];
  }
  return points;
}

// Match the local instances in desktop/regrowth.hpp. The 4-bit occupancy mask
// already excludes existing trunks and corridors. Do not displace crowns into
// adjacent cells when a near or distant version is created.
export function lowCrowns(x,z,encoded,keep){
  const out=[],b=atob(encoded);
  for(let j=0;j<b.length;j+=3){
    const code=b.charCodeAt(j)+256*b.charCodeAt(j+1);
    const i=code&31,k=(code>>5)&31,leaf=.11+.26*(code>>14);
    const height=b.charCodeAt(j+2)*.1;
    for(let q=0;q<4;q++){
      if(!(code&(1<<(10+q))))continue;
      let state=(Math.imul(z.index+k,2682152011)+Math.imul(x.index+i,871388033)+q*19349663)>>>0;
      state=Math.imul(state^(state>>>15),2246822519);state^=state>>>13;
      const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)/16777216;
      if(rng()>=keep)continue;
      const east=x.origin+i*6+((q&1)?1.5:-1.5)+(rng()-.5)*1.27;
      const south=z.origin+k*6+((q&2)?1.5:-1.5)+(rng()-.5)*1.27;
      const kind=rng()<leaf?(rng()<.32?2:0):(rng()<.65?1:3);
      out.push([east,south,.34+height*(.84+.287*rng()),kind,Math.floor(6*rng())]);
    }
  }
  return out;
}
