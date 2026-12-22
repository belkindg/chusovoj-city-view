import {clamp} from './newtown_forms.js';
import {nine,ten,metalShed} from './city_roza_shiba.js';
import {balconyHouse,brickHouse} from './city_roza_slope.js';

const models={
  '401708649':nine,
  '401319274':ten,
  '401708626':metalShed,
  '422903149':balconyHouse,
  '422903146':brickHouse,
};
export const cityRozaIds=new Set(Object.keys(models));
// Keep the original garage and both hillside houses solid. On Rozy
// Lyuksemburg 9 and 10 the surveyed footprints replace the old collision.
export const cityRozaOpen=new Set(['401708649','401319274']);
export function cityRozaModel(c,key,ring){
  models[key](c,ring);
}

const frontages=[
  [[-2050,1191.9],[-2063.7,1214.6]],
  [[-2035.4,1190.1],[-2042.1,1200.5]],
  [[-2048.4,1207.4],[-2054.8,1218.2]],
  [[-2054.8,1218.2],[-2039,1225.75]],
  [[1715.9,1774.7],[1742.1,1822.4]],
];
function replaceFrontages([style,height,tone,line]){
  let chain=line.slice(0,2);
  const result=[];
  const close=()=>{if(chain.length>=4)result.push([style,height,tone,chain]);};
  for(let i=2;i<line.length;i+=2){
    const x=line[i-2],z=line[i-1],dx=line[i]-x,dz=line[i+1]-z,L=Math.hypot(dx,dz);
    if(L<.001)continue;
    const side=([a,b])=>((a-x)*dz-(b-z)*dx)/L;
    const along=([a,b])=>((a-x)*dx+(b-z)*dz)/L;
    for(const [a,b]of frontages){
      if(Math.abs(side(a))>.045||Math.abs(side(b))>.045)continue;
      const l=clamp(Math.min(along(a),along(b)),0,L),r=clamp(Math.max(along(a),along(b)),0,L);
      if(r-l<.045)continue;
      if(l>.045)chain.push(x+dx*l/L,z+dz*l/L);
      close();
      chain=L-r>.045?[x+dx*r/L,z+dz*r/L]:[];
      break;
    }
    chain.push(line[i],line[i+1]);
  }
  close();
  return result;
}
export function cityRozaPrepare(data){
  data.fences=data.fences.flatMap(f=>{
    const p=f[3];
    for(let i=0;i<p.length;i+=2){
      const x=p[i],z=p[i+1];
      if(x>1715&&x<1744&&z>1773&&z<1824||x> -2066&&x< -2033&&z>1187&&z<1221)return replaceFrontages(f);
    }
    return [f];
  });
}

export function cityRozaKeepTree(x,z){
  if(x> -2036&&x< -2021&&z>1193&&z<1210)return false;
  if(x>1695&&x<1706&&z>1801&&z<1811)return false;
  return true;
}
