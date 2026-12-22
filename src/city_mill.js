import { flatHouse, remnant } from './city_mill_flats.js';
import { cottage, compound, pair, timberBlock } from './city_mill_timber.js';
import { bath, garageYard, millYards } from './city_mill_yards.js';

// Лямино. Indices refer to individual elevations in city_mill_*.
// 0–18 Заводская (including the baths and the corner of Набережная),
// 19–21 Набережная, 22–25 Чкалова and Мусинская, 26–33 cottages to
// the west of the crossroads, 34–35 on the dirt part of Мусинская.
const ids=[
  '427271921','427271923','427271925','427271927','427271928',
  '427281273','427281274','427281276','427281278','427281281',
  '427281285','427281287','427281289','427281291','427281292',
  '427281294','427281296','427281297','427281299',
  '428578514','428578515','428578516',
  '428766772','428766778','428766779','428766781',
  '429915716','429915743','429915748','429915749',
  '430078949','430085592','430085593','430085594',
  '430205759','430205760'
];
export const cityMillIds=new Set(ids);
export const cityMillOpen=new Set([ids[6],ids[19]]);
export function cityMillModel(c,key,ring){
  const j=ids.indexOf(key);
  if(j===13)bath(c,ring);
  else if(j===19)garageYard(c,ring);
  else if(j===35)remnant(c,ring);
  else if(j===22||j===23)pair(c,j,ring);
  else if([0,7,24,25].includes(j))timberBlock(c,j,ring);
  else if([20,21,26,29].includes(j))cottage(c,j,ring);
  else if(j>=27&&j<=33)compound(c,j,ring);
  else if(j>=0)flatHouse(c,j,ring);
}
export function cityMillExtras(cellAt){millYards(cellAt);}

// Replace only the street panels singled out on the panoramas, preserving
// the adjoining boundaries even when another block shares the same polyline.
export function cityMillPrepare(data){
  data.fences=data.fences.flatMap(fence=>{
    const [kind,height,tint,coords]=fence;
    if(coords[0]>-6000||coords[0]<-7050||coords[1]<-520||coords[1]>100)return [fence];
    const pieces=[],part=(pts,k=kind,h=height,t=tint)=>{if(pts.length>3)pieces.push([k,h,t,pts]);};
    for(let i=0;i+3<coords.length;i+=2){
      const x=coords[i],z=coords[i+1],u=coords[i+2],v=coords[i+3];
      if(x===-6869.5&&z===-304&&u===-6899.5&&v===-317.5){
        part(coords.slice(0,i+2));
        part([-6883.933,-310.487,...coords.slice(i+2)]);
        return pieces;
      }
      if(x===-6529.1&&z===-178.1&&u===-6561.9&&v===-188){
        part([...coords.slice(0,i+2),-6540.12,-181.427]);
        part([-6560.72,-187.64,...coords.slice(i+2)]);
        return pieces;
      }
      if(x===-6151.7&&z===-191.1&&u===-6048.1&&v===-196.1){
        part([...coords.slice(0,i+2),-6065.01,-195.28]);
        part(coords.slice(i+2),3,1.27,0);
        return pieces;
      }
      if(x===-6866.7&&z===-214.1&&u===-6859.8&&v===-234.5){
        part([...coords.slice(0,i-2),-6851.7,-202.38]);part(coords.slice(i+2));
        return pieces;
      }
    }
    if(coords[0]===-6065.1&&coords[1]===-290.5)return [[3,1.266,2,coords]];
    return [fence];
  });
  const birches=[
    [-6451,-146.3,9.4],[-6441.8,-146.15,10.5],[-6433,-145.9,10.3],
    [-6447,-159.4,10.5],[-6433,-159.5,11.8],[-6421.2,-158.1,10.1],
    [-6390.6,-158.1,11.7],[-6385.2,-147.7,10.6],[-6374.7,-147.64,11.8],[-6367.1,-158.8,10.3],
    [-6317.8,-147.02,10.6],[-6314.1,-148.3,9.49],[-6296.9,-160.37,10.34],
    [-6291,-147.61,9.6],[-6266.5,-147.38,11.7],[-6236.9,-148.56,10.31],
    [-6175.9,-147.41,11.9],[-6183.6,-148.64,10.35],[-6075.1,-154.31,9.93],
    [-6051.42,-166.49,10.46],[-6015.8,-172.68,11.03],[-6004.7,-157.43,8.09],
    [-5971.37,-165.12,9.85],[-5939.39,-165.82,10.2],[-6302.5,-232.7,8.43],[-6302.39,-220.15,10.7]
  ];
  const shrubs=[
    [-6302.99,-280.7,1.6],[-6302.18,-274.1,2.62],[-6302.06,-269.24,1.32],
    [-6230.09,-145.24,1.66],[-6179.63,-145.17,1.33],[-6140.46,-164,1.09],[-6108.04,-164.28,1.14],
    [-6009.04,-154.63,1.44],[-6003.34,-154.45,1.17],[-6373.37,17.59,1.31],[-6373.18,25.73,1.69],
    [-6860.4,-211.4,2.932],[-6863.2,-215.91,1.16],[-6626,-204.42,1.66],[-6621.27,-202.19,2.033],
    [-6869.74,-301.74,1.47],[-6873.03,-303.07,1.774],[-6875.15,-303.44,1.47]
  ];
  data.trees.push(...birches.map((p,i)=>[...p,2,i%6]),...shrubs.map((p,i)=>[...p,6,i%6]),
    [-6614.02,-201.25,8.672,1,4],[-6303.52,-278.27,9.82,0,2],[-6302.71,-267.48,9.94,2,5]);
}
