// Коммунистическая, 12А. Paths split behind the amber shelter. The grass
// triangle next to the northern shop separates a footpath from the lay-by.
import {drapePolygon} from './works.js';
import {ribbon,trace} from './ne_pol_ground.js';
import {paint} from './newtown_forms.js';
import {parkedCar} from './newtown_parking_cars.js';
import {beam} from './plant.js';

export function shopForecourt(c){
  const b=c.paving,at=c.at,apron=.074;
  const asphalt=paint('#84817a'),grit=paint('#948f80'),foot=paint('#b2ac9d');
  const pad=(p,t,h)=>drapePolygon(b,at,p,t,h,1.82);
  const path=(p,w,h=.116,col=foot)=>{
    const strips=Math.ceil(w/1.08);
    ribbon(b,at,trace(p,1.06),Array.from({length:strips+1},(_,i)=>w*(i/strips-.5)),h,col);
  };
  function kerb(points){
    const pos=(x,z)=>[x,at(x,z)+.121,z];
    const segments=trace(points,1.79);
    let last;
    for(const {x,z}of segments){
      const next=pos(x,z);
      if(last)beam(b,last,next,.145,.155,paint('#b0ad9f'));
      last=next;
    }
  }

  // Separate the two parking aprons from the rear service lane. Match the
  // existing paths at the bank, in the yard and on both sides of the block.
  pad([[-401.69,2231.4],[-379.95,2224.08],[-365.34,2267.35],
    [-369.44,2270.56],[-370.08,2282.56],[-372.6,2289.2],[-386.91,2294.4],
    [-393.22,2275.42],[-398.55,2251.21],[-407.76,2253.5]],asphalt,.067);
  pad([[-413.3,2246.22],[-397.11,2240.41],[-390.06,2267.43],
    [-377.39,2293.73],[-401.75,2301.68],[-406.55,2271.34]],grit,.051);
  path([[-387.49,2271.16],[-369.79,2270.93],[-366.72,2269.48]],3,.104);
  path([[-420.33,2238.96],[-413.29,2242.36],[-401.42,2238.57],[-393.82,2235.72]],2.46,.123);
  path([[-423.06,2231.47],[-419.5,2225.23]],2.69,.128);
  path([[-430.59,2251.51],[-419.88,2247.91],[-399.47,2241.46],[-395.48,2240.82]],4.07,.088,grit);
  path([[-422.38,2239.04],[-419.88,2247.91]],2.75,.106);
  kerb([[-428.7,2241.89],[-425.15,2242.37],[-420.81,2240.86]]);
  kerb([[-418.54,2239.03],[-413.56,2241.06],[-405.43,2238.62]]);
  kerb([[-379.92,2224.12],[-366.2,2264.41]]);
  kerb([[-374.09,2288.63],[-371.41,2284.74],[-370.21,2273.16]]);

  // Open vehicle access, without the former continuous street kerb.
  pad([[-425.86,2267.35],[-422.06,2264.51],[-411.53,2261.37],
    [-409.41,2267.69],[-405.82,2266.66],[-397.31,2294.17],
    [-395.19,2299.81],[-414.88,2300.11]],asphalt,apron);
  pad([[-411.97,2254.48],[-408.61,2253.8],[-404.99,2271.87],
    [-407.75,2272.92],[-409.72,2267.19]],grit,.056);
  path([[-430.35,2252.59],[-426.7,2263.11],[-425.03,2266.98]],1.8,.112,grit);
  path([[-425.37,2266.56],[-411.22,2262.21],[-409.18,2268.82],[-404.46,2283.62],
    [-401.48,2294.15],[-399.89,2299.58]],1.65,.102);
  kerb([[-429.44,2253.41],[-425.98,2264.67],[-425.32,2265.53],[-412.05,2261.44]]);
  kerb([[-411.04,2254.68],[-409.14,2260.42]]);
  kerb([[-400.26,2297.63],[-396.03,2296.19],[-386.51,2293.25]]);

  const surface=(x,z)=>at(x,z)+apron;
  parkedCar(c,[-415.19,2272.89,74,'crossover','#753832'],surface);
  parkedCar(c,[-410.82,2287.45,61,'sedan','#343d45'],surface);
}
