// Lyamino. Individual frontages from July 2013, May 2019 and August 2025
// panoramas. The original rings fix the bearings and ground elevation.
import { timberBlock, stuccoPair } from './city_lyamhomes_flats.js';
import { matrosova } from './city_lyamhomes_matrosova.js';
import { kirpichnaya, klubnaya, komsomol } from './city_lyamhomes_cottages.js';
import { remains, logHouse, tower, greenHouse } from './city_lyamhomes_river.js';

const houses={
  '232831499':(c,r,y)=>timberBlock(c,r,y,false),
  '232831487':(c,r,y)=>timberBlock(c,r,y,true),
  '232831496':(c,r,y)=>stuccoPair(c,r,y,false),
  '232831497':(c,r,y)=>stuccoPair(c,r,y,true),
  '428499847':remains,
  '428499849':logHouse,
  '428743454':matrosova,
  '428466339':kirpichnaya,
  '428969869':klubnaya,
  '428980645':komsomol,
  '428578363':tower,
  '428578424':greenHouse
};
export const cityLyamhomesIds=new Set(Object.keys(houses));
export const cityLyamhomesOpen=new Set(['428499847']);

export function cityLyamhomesModel(c,key,ring){
  const h=ring.map(p=>c.at(...p));
  houses[key](c,ring,(Math.min(...h)+Math.max(...h))*.5);
}

// Replace only the relevant ends of the long plot boundaries. The shared
// street pass can still cut openings for houses on the adjoining lots.
export function cityLyamhomesPrepare(data){
  data.fences=data.fences.flatMap(row=>{
    const [kind,h,v,p]=row;
    const split=(...parts)=>parts.map(points=>[kind,h,v,points]);
    if(p[0]===-4247.5&&p[1]===1413.2&&p[2]===-4242.1){
      return split(p.slice(0,4),p.slice(4));
    }
    if(p[0]===-4601.6&&p[1]===1208.8&&p[2]===-4619.4){
      return split([...p.slice(0,2),-4606.734,1206.204],p.slice(2));
    }
    if(p[0]===-4982.2&&p[1]===602.9&&p[4]===-4926){
      return split([...p.slice(0,6),-4914.675,627.618],[-4910.742,629.048,...p.slice(6)]);
    }
    if(p[0]===-4600.6&&p[1]===641.1&&p[2]===-4569.8){
      return split([...p.slice(0,4),-4567.797,655.59],[-4548.24,664.282,...p.slice(4)]);
    }
    if(p[0]===-4033.9&&p[1]===1024.6&&p[2]===-3988){
      return [
        [1,h,5,[...p.slice(0,2),-4028.224,1028.458]],
        [1,h,5,[-4026.744,1029.464,-4015.978,1036.777]],
        [kind,h,v,[-4015.978,1036.777,...p.slice(2)]]
      ];
    }
    return [row];
  });
  data.trees.push(
    [-4310.02,1128.35,6.67,4,3],[-4317.29,1140.25,6.03,4,2],[-4313.9,1134.95,.87,6,2],
    [-4562.68,665.38,3.36,4,1],[-4557.36,665.61,3.68,4,4],[-4555.74,665.97,1.36,6,3],
    [-5220.93,767.27,2.16,6,3],[-5225.35,784.4,1.84,6,1],[-5233.22,786.34,7.31,2,2],
    [-5211.79,728.6,1.45,6,0],[-5216.13,745.04,2.1,6,3],[-5214.51,717.25,7.37,2,1],
    [-5138.69,441.01,2.43,6,4],[-5152.07,426,1.26,6,0],[-5154.38,434.49,1.15,6,1],
    [-5035.45,1038.25,3.72,5,1],[-5048.58,1057.25,2.94,5,2],[-5051.93,1063.05,1.49,6,1],
    [-5063.65,997.28,2.42,5,1],[-5084.2,986.74,1.91,6,0],[-5093.49,983.36,1.86,6,1]
  );
}
export function cityLyamhomesKeepTree(x,z){
  // The tall generated tree went through the outer bay at the south end.
  if(x>-5058&&x<-5055&&z>1065.81&&z<1068)return false;
  if(x===-5035.8&&z===1034.5)return false;
  if(x===-4020.7&&z===1032.1)return false;
  return true;
}
