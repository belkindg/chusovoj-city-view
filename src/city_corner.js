import {molodezhnaya,molodezhnayaAnnex,metrostroevskaya11,metrostroevskaya13} from './city_corner_courts.js';
import {riversideHouse,atticHouse} from './city_corner_volzhskaya.js';
import {sosnovaya7,sosnovaya5,sevenWoodStore,fiveGarage} from './city_corner_sosnovaya.js';

const models={
  '425915071':molodezhnaya,
  '425915072':molodezhnayaAnnex,
  '418248224':metrostroevskaya11,
  '418248225':metrostroevskaya13,
  '400910198':riversideHouse,
  '400910195':atticHouse,
  '401510201':sosnovaya7,
  '401510197':sosnovaya5,
  '401510147':sevenWoodStore,
  '401510155':fiveGarage
};
export const cityCornerIds=new Set(Object.keys(models));
// The four groups include covered entries, yards and passages in their
// outlines. Use the actual wall and post footprints in the walk controller.
export const cityCornerOpen=new Set(cityCornerIds);
export function cityCornerModel(c,key,ring){
  models[key](c,ring);
}

export function cityCornerPrepare(data){
  // This short line used to cross the timber store and green garage. Its
  // replacement follows the gate with the curved roof at Volzhskaya 17A.
  data.fences=data.fences.filter(([,,,p])=>!(p.length===6&&p[0]===-1393.6&&p[1]===1256.7&&p[4]===-1381.2&&p[5]===1257.8));
  data.trees.push(
    [1065.56,1024.77,4.39,5,1], // Rowan behind the green fence
    [-930.59,1754.14,8.42,2,1],[-928.94,1752.99,6.43,5,0], // Edge of No. 5
    [-1381.14,1259.39,1.89,6,3],[-1380.3,1258.78,1.61,6,1],
    [-1382.10,1259.74,1.76,6,2],[-1376.94,1260.67,1.69,6,4]
  );
}

