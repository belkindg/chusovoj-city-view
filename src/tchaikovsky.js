// Each index is in the original OSM winding from east_addresses.
// Edges and walkable stair positions remain in the local survey frame.
import {houseDetails, fitSashes, housingTrim} from './tchaik_houses.js';
import {shops, trimShop} from './tchaik_shops.js';

import {places} from './tchaik_places.js';

export function refineTchaikovsky(houses){
  for(const house of houses){
    const wing=house.wings[0];
    const {east:key,outline,profile}=wing;
    if(!key?.startsWith('Ч'))continue;
    if(profile.rows<4){places(house);continue;}
    for(const [i,face] of profile.edgeFaces.entries()){
      const [x,z]=outline[i],[x2,z2]=outline[(i+1)%outline.length];
      houseDetails(key,profile,i,face,Math.hypot(x2-x,z2-z));
      shops(key,i,face);
      fitSashes(face,Number(wing.key));
      face.survey.detail=(frame,wall,model,holes,ground,simple)=>{
        housingTrim(key,i,frame,wall,model,holes,simple);
        trimShop(key,i,frame,simple);
      };
    }
  }
}
