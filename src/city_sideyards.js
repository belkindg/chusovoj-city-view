import {clamp} from './newtown_forms.js';
import {domennaya,uralskaya,koltsova} from './city_sideyards_hill.js';
import {metrostroyevskaya} from './city_sideyards_cottage.js';
import {mirny,balashova} from './city_sideyards_yards.js';

const plots={
  '420135173':domennaya,
  '421615611':uralskaya,
  '416500685':koltsova,
  '414574298':metrostroyevskaya,
  '419905626':mirny,
  '419829530':balashova,
};
export const citySideyardsIds=new Set(Object.keys(plots));
// All six former rectangles have changed. Each model now supplies its own
// footprints, including the open passages beside the building or fence.
export const citySideyardsOpen=new Set(citySideyardsIds);
export function citySideyardsModel(c,key,ring){
  plots[key](c,ring);
}

const frontages=[
  [[1274.5,1676.15],[1291.7,1660.4]],[[1291.7,1660.4],[1294.8,1659.1]],
  [[2286.08,1437.89],[2291.48,1404.75]],
  [[2913.88,1396.93],[2883.15,1384.8]],
  [[1829.25,1185.37],[1833.25,1167.51]],
  [[1763.39,1318.44],[1735.2,1311.2]],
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
export function citySideyardsPrepare(data){
  data.fences=data.fences.flatMap(f=>{
    const p=f[3];
    for(let i=0;i<p.length;i+=2){
      const x=p[i],z=p[i+1];
      if(x>1210&&x<2950&&z>1080&&z<1740)return replaceFrontages(f);
    }
    return [f];
  });
}

export function citySideyardsKeepTree(x,z){
  if(x>1677&&x<1683&&z>1721&&z<1727)return false;
  if(x>1279&&x<1285&&z>1667&&z<1674)return false;
  if(x>2299&&x<2314&&z>1415&&z<1424)return false;
  if(x>2908&&x<2914&&z>1390&&z<1395)return false;
  if(x>1826&&x<1832&&z>1176&&z<1181||x>1848&&x<1858&&z>1176&&z<1186)return false;
  if(x>1742&&x<1763&&z>1301&&z<1313)return false;
  return true;
}
