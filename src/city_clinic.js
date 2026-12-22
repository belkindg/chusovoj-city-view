// Western Lyamino. Keep the IDs of the four superseded outlines in the
// inventory. Their replacement ground and ruins are part of the site models.
import { centre, works, removed, fitSites, gradeSites } from './city_clinic_plan.js';
import { centreBlock, serviceBlock, serviceYard } from './city_clinic_centre.js';
import { clinicYard } from './city_clinic_yard.js';
import { worksBlock, worksYard } from './city_clinic_works.js';
import { cottage, replacement, bathHouse } from './city_clinic_houses.js';

export const cityClinicIds=new Set([
  '290464029','290464022','290464024','429915750',
  '1275924886','290464015','290464016','290464040',
  '430088952','430085584',...removed,
]);

export function cityClinicModel(c,key,ring){
  switch(key){
    case '290464029': return centreBlock(c,ring);
    case '290464022': return serviceBlock(c,ring,'middle');
    case '290464024': return serviceBlock(c,ring,'south');
    case '429915750': return replacement(c,ring);
    case '430088952': return cottage(c,ring);
    case '430085584': return bathHouse(c,ring);
    case '1275924886':
    case '290464015':
    case '290464016':
    case '290464040': return worksBlock(c,key,ring);
  }
}

export function cityClinicExtras(cellAt){
  const court=cellAt(...centre(50,15));
  clinicYard(court);
  serviceYard(court);
  worksYard(cellAt(...works(20,60)));
}

export function cityClinicPrepare(data){fitSites(data);}
export function cityClinicGround(city,heights,patches,gridHeight){gradeSites(city,heights,patches,gridHeight);}
