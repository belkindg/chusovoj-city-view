import {beregovaya42,beregovaya99,volzhskaya25} from './city_riverside_brick.js';
import {kirova,koshcheeva,volzhskayaTwo,shibanovskaya} from './city_riverside_timber.js';

const addresses={
  '412635522':beregovaya42,
  '402787267':beregovaya99,
  '416502926':kirova,
  '419826608':koshcheeva,
  '400910218':volzhskayaTwo,
  '401711678':volzhskaya25,
  '400910203':shibanovskaya
};
export const cityRiversideIds=new Set(Object.keys(addresses));
// The mapped Kirova polygon wraps around a small entrance court.
export const cityRiversideOpen=new Set(['416502926']);
export function cityRiversideModel(c,key,ring){
  addresses[key](c,ring);
}

// Replace only the stretches modelled in front of these plots. The neighbours
// on Koshcheeva and Shibanovskaya share much longer source lines.
const cuts=[
  [2050.8,945.7,2057.1,914.3],
  [2057.1,914.3,2093.3,923.9],
  [3350.8,1386.8,3362.1,1379.4],
  [2060.1,1267.4,2018.2,1257.8,[2033.272,1261.253]],
  [-1658.7,1103.4,-1642.1,1105.1],
  [-1444.9,1335.7,-1416.7,1336.2,null,[-1425.545,1336.043]]
];
export function cityRiversidePrepare(data){
  // A shrub by the low window on Shibanovskaya and the birch at the outer
  // edge of Volzhskaya 2 are visible in the August 2025 panoramas.
  for(const tree of data.trees){
    if(tree[0]===-1436.3&&tree[1]===1339.2){tree[2]=2.24;tree[3]=6;}
    if(tree[0]===-866.5&&tree[1]===1333.7){tree[0]=-874.27;tree[1]=1335.51;}
  }
  data.trees.push([-860.76,1333.74,6.14,5,1],[2025.93,1259.55,1.18,6,0],[2029.1,1260.41,1.22,6,3]);
  data.fences=data.fences.flatMap(item=>{
    const [kind,h,v,p]=item;
    let start=0,first=[],parts=[];
    for(let i=0;i<p.length-2;i+=2){
      const cut=cuts.find(s=>p[i]===s[0]&&p[i+1]===s[1]&&p[i+2]===s[2]&&p[i+3]===s[3]);
      if(!cut)continue;
      const line=first.concat(p.slice(start,i+2),cut[4]||[]);
      if(line.length>=4)parts.push([kind,h,v,line]);
      first=cut[5]||[];
      start=i+2;
    }
    if(start===0)return [item];
    const line=first.concat(p.slice(start));
    if(line.length>=4)parts.push([kind,h,v,line]);
    return parts;
  });
}
