// Нечётная сторона Юности между насосной станцией и выездом к АЗС.
// Контуры OSM, проезды по ортофото. Фасады со стороны улицы по Google
// (май 2019) и Яндексу (август 2025). Скрытые деревьями детали оценочные.
import {yunostiStation} from './newtown_yunosti_east_station.js';
import {partsShop} from './newtown_yunosti_east_shop.js';
import {yunostiOffice} from './newtown_yunosti_east_office.js';
import {garageGroup,garageYard} from './newtown_yunosti_east_boxes.js';
import {strip} from './newtown_yunosti_east_parts.js';
import {eastStreet} from './newtown_yunosti_east_street.js';

export const yunostiGarageLane=[430.5,1906.5,441.5,1906.7,456.8,1910.4,466.6,1919.4,
  479.7,1932.3,492.8,1944.3,500,1949.7,507.9,1978.8];
// The frontage has a row of trimmed trees with whitewashed trunks.
export const yunostiEastTrees=[
  [463.75,1963.64,8.9,0,3],[465.28,1969.32,8.2,2,5],[466.73,1974.6,9.1,0,1],
  [468.31,1980.55,8.91,0,4],[469.73,1985.94,8.58,2,1],[471.32,1991.83,8.48,0,5],
  [481.67,1986.83,11.2,2,3],[478.62,1974.39,2.2,6,4],
  [476.75,1959.51,2.32,6,0],[457.61,1943.18,8.8,2,5],[457.17,1944.63,5.81,0,3],
  [452.21,1926.15,10.13,0,4],[451.25,1922.47,9.56,0,1],[449.54,1916.87,10.24,2,1],
  [404.65,1764.1,10.92,0,3],[409.99,1757.27,12.04,2,4],[411.37,1768.49,11.46,0,4],
  [408.52,1778.65,12.18,0,2],[411.3,1788.48,11.61,0,2],[416.62,1796.71,12.84,2,5],
  [416.24,1804.3,10.87,0,0],[423.38,1827.5,10.72,0,4],[432.41,1839.34,10.13,2,4]
];
export const yunostiEastClearings=[
  [[430,1885],[460,1884],[467,1905],[435,1908]],
  [[426,1849],[442,1847],[451,1863],[451,1877],[432,1866]],
  [[487,1944],[503,1940],[513,1972],[501,1974]]
];

const rows=new Set(['230729760','230729782','230729740','230729744']);
export function yunostiEastModel(c,key,r,spec){
  if(key==='230729755')yunostiOffice(c,r,spec);
  else if(rows.has(key))garageGroup(c,key,r,spec);
  else return false;
  return true;
}

function garageLane(c) {
  // The bend clears the garage roofs and the entrance steps on the east.
  // Use the same centreline for the walking routes, asphalt and gravel edges.
  const p=yunostiGarageLane,points=[];
  const dir=i=>{
    const x=p[i+2]-p[i],z=p[i+3]-p[i+1],l=Math.hypot(x,z);
    return [x/l,z/l];
  };
  for(let i=0;i<p.length;i+=2){
    const [ax,az]=dir(Math.max(0,i-2)),[bx,bz]=dir(Math.min(i,p.length-4));
    const q=1+ax*bx+az*bz,dx=(az+bz)/q,dz=-(ax+bx)/q;
    const pt=d=>{
      let x=p[i]+d*dx,z=p[i+1]+d*dz;
      // Follow the oblique road edge across the full width of the mouth.
      if(!i)x=430.5+4.04*Math.hypot(1,.265)+.265*(z-1906.5);
      return [x,z];
    };
    points.push(pt);
  }
  // The south shoulder flares out to meet the cut end of the walk.
  for(const s of [-1,1]){
    const edge=points.map((pt,i)=>[pt(s*2.726),pt(s<0&&i<2?-3.456:s*3.063)]);
    strip(c,edge,'#ab9d87',.076,true);
  }
  strip(c,points.map(pt=>[pt(-2.75),pt(2.75)]),'#918980',.086);
}

export function yunostiEastExtras(site){
  yunostiStation(site(449,1708));
  const court=site(462,1898);
  partsShop(court);
  garageYard(court);
  garageLane(court);
  eastStreet(court,yunostiEastTrees);
}
