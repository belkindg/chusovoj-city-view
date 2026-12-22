// Two separate parish complexes. The four smaller footprints have their
// own doors, levels and collisions, and must not be drawn as extra chapels.
import {saviour,shop,school,outbuilding} from './city_temples_saviour.js';
import {nativity,sadHouse} from './city_temples_nativity.js';
import {saviourYard,sadGarden} from './city_temples_yards.js';

export const cityTemplesIds=new Set(['229811442','229830663','229814038','229814039','1030429842','229830629']);
// Use the recessed walls, entrance passage and steps rather than the
// exterior envelope of the porch roofs for these walkable footprints.
export const cityTemplesOpen=new Set(['229811442','229830663','229814038','229814039']);

export function cityTemplesModel(c,key,ring){
  switch(key){
    case '229811442': saviour(c,ring);saviourYard(c);break;
    case '229830663': nativity(c,ring);sadGarden(c,ring);break;
    case '229814038': shop(c,ring);break;
    case '229814039': school(c,ring);break;
    case '1030429842': outbuilding(c,ring);break;
    case '229830629': sadHouse(c,ring);break;
  }
}

export function cityTemplesPrepare(data){
  // Keep the rest of the long Sadovaya fence beyond the bell tower and
  // at the northern neighbour. Restore the pickets and both open gates.
  const fences=[];
  for(const f of data.fences){
    const [kind,h,v,p]=f;
    if(p[0]===247.6&&p[1]===3507.9||p[0]===270.2&&p[1]===3556.8)continue;
    if(p[0]===-2009.7&&p[1]===743.3&&p[8]===-2067.9){
      fences.push([kind,h,v,[...p.slice(0,6),-2046.9,705.45]],[kind,h,v,p.slice(16)]);
    }else fences.push(f);
  }
  data.fences=fences;
  // Preserve the existing forest to the west of the parish. Inside the
  // grounds clear only the trees planted by the generator on the walks.
  const clear=new Set(['242.3,3546.3','242.2,3546.6','237.2,3539.3','-2051.2,652.5','-2053.4,690.6','246.1,3556.2']);
  data.trees=data.trees.filter(([x,z])=>!(x>208&&x<286&&z>3500&&z<3598||x> -2080&&x< -2010&&z>622&&z<706)||!clear.has(x+','+z));
  const trees=[
    [218.9,3522.6,4.3,0],[223,3523.8,2.7,5],[225.5,3518.8,2.1,5],
    [213.7,3529.9,15.3,1],[215.6,3537.7,18.2,1],[217.1,3541.3,19.4,1],
    [212.3,3547.5,17.2,3],[215.9,3551.1,17.63,1],[220.8,3551.6,16.8,2],
    [218.1,3559.7,18.6,1],[219.4,3565.6,17.1,2],[225.1,3564.9,13.6,1],
    [228.6,3576.6,12.3,2],[233.1,3570.1,15.5,1],[230.7,3583.5,16.1,1],
    [216.8,3535.8,14.7,1],[220.3,3546.4,17.3,1],[224,3550.8,19,1],
    [221.9,3557.8,15.2,1],[227.8,3557.7,16.5,1],[232.6,3561,10.6,1],
    [228,3569.4,16.6,1],[223.4,3570.9,16.1,1],[239.8,3561.3,6.1,3],
    [232.8,3548.9,4.1,1],[234.8,3549.7,3.37,1],[228.6,3550.3,7.7,1],
    [252.2,3516.3,2.5,5],[252.9,3521.7,1.7,5],[263.9,3534.6,1.8,5],
    [265.4,3542.4,2.37,5],[266.8,3546.6,2.51,5],[271.5,3565.8,2.8,5],
    [268.2,3562.3,3.1,5],[272.7,3573.6,2.13,5],[252.1,3571.23,1.85,5],
    [244.3,3571.9,2.6,1],[248.3,3576.3,2.6,1],[250.1,3586.1,3.2,1],
    [-2062.6,642.8,10.7,2],[-2054.7,640.4,8.4,2],[-2058.8,650.8,3.7,5],
    [-2049.22,638.6,9.26,2],[-2046.86,640.62,5.8,5],[-2034.5,635.6,4.8,0],
    [-2033.82,637.2,3.4,5],[-2026.81,635.11,6.2,0],
    [-2067.846,666.047,1.35,6],[-2067.429,666.812,1.17,6],[-2066.98,667.596,1.44,6],
    [-2066.72,668.402,1.13,6],[-2065.081,672.122,1.4,6],[-2065.01,672.89,1.2,6],
    [-2064.04,674.41,1.333,6],[-2063.51,675.32,1.84,6],
    [-2052.99,688.5,2.52,5],[-2044.55,691.9,2.9,0],[-2050.8,689,2.75,5],
    [-2025.6,641.6,10.1,0],[-2022.4,649.4,12.9,3],[-2022.1,656.2,6.1,0],
    [-2062.3,676.9,1.6,6],[-2061.6,678.6,1.2,6],[-2060.4,680.2,1.4,6],
    [-2059.3,681.7,1.65,6],[-2057.4,682.7,1.55,6],[-2049.9,680,3.4,5],
    [-2040.9,690.2,7.47,2],[-2042.2,694.8,8.01,2],[-2037.6,695.3,9.9,2],
    [-2035.4,690.8,3.483,0],[-2036.3,674.5,2.83,1],[-2027.3,672.1,3.21,1],
  ];
  data.trees.push(...trees.map((p,j)=>[...p,j%6]));
}
