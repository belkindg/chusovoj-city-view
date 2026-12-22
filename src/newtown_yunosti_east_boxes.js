// Контуры кооператива повторяют четыре исходных многоугольника OSM.
// Номера граней во внутренних фрагментах взяты из newtown_blocks.json.
// Высота каждой створки отсчитывается от её въезда на склоне.
import {plane,block,wallFrame} from './architecture.js';
import {paint,metal,zinc,mix,frames,levels} from './newtown_forms.js';
import {gate} from './newtown_garages.js';
import {ribs,strip,grade} from './newtown_yunosti_east_parts.js';

const walls=['#bcaa8a','#b19f88','#cdbeaa','#d2c7af','#a87f68','#b8ab94'];
const doors=['#767d7b','#847169','#63534d','#78756a','#484b4b','#735447','#a29888','#868990'];
const roof=['#605e5c','#6c6760','#716a62','#74706c','#635d58','#858281'];
// From the pale green group behind the shop towards the brick corner at #3.
const front=['#aeb3a0','#58554a','#aa9c88','#74473b','#302e2a','#9c9c9a','#bcb8b3','#9a9189','#73554a','#726052','#59534c'];

function piece(c,ring,sides,seed,finish={}) {
  const {hi,lo}=levels(c.at,ring), b=c.b;
  const h=hi+2.879+(seed%4)*.061;
  const cap=paint(roof[seed%roof.length]);
  c.polygon(b,[ring],h,cap);
  for(const [i,f] of frames(ring,0).entries()){
    const w=f.length;
    if(!sides[i]){
      // Shared wall. The upper strip steps from roof to roof.
      plane(b,f,0,w,lo-.17,h,-.01,paint('#867961'));
      continue;
    }
    const fill=finish.wall||walls[seed%walls.length];
    const G=grade(c,f,w*.5), base=G+.268;
    const [x,y,z]=f.point(0,base), [u,,v]=f.point(w,base);
    const edge=wallFrame([x,z],[u,v],y);
    const H=h-base;
    for(const [a,bottom,top,col] of [[c.stone,lo-.485,base,'#736c61'],[c.brick,base,h,fill]]){
      a.quad(f.point(0,bottom),f.point(w,bottom),f.point(w,top),f.point(0,top),paint(col),
        [[0,bottom*.5],[w*.5,bottom*.5],[w*.5,top*.5],[0,top*.5]]);
    }
    const green=sides[i]===3;
    if(green){
      block(b,edge,0,w,-.263,H,.014,.113,paint('#35795c'));
      ribs(c,edge,0,w,-.231,H-.062,.133,'#295e46',.165);
    }
    block(b,f,-.037,w+.037,h-.142,h+.055,-.068,.166,green?paint('#285743'):cap);
    if(sides[i]===2&&w>2.481){
      const count=Math.max(1,Math.round(w/(finish.pitch||4.319))),pitch=w/count;
      for(let k=0;k<count;k++){
        const center=(k+.5)*pitch, sill=grade(c,f,center,.135);
        const col=finish.gate||doors[(seed+i+k*3)%doors.length];
        const height=Math.min(2.512,h-sill-.398);
        gate(c,f,center,sill+.049,Math.min(3.202,pitch-.527),height,paint(col),false,k+seed);
        if(seed%4===0)ribs(c,f,center-1.192,center+1.192,sill+.235,sill+.914,.101,'#524d45',.166);
        if(pitch>3.6){
          plane(b,f,center-1.474,center-1.115,h-.407,h-.313,.072,zinc);
          plane(b,f,center+1.113,center+1.471,h-.407,h-.313,.072,zinc);
        }
      }
    }else if(w>3.873&&!green){
      plane(b,f,.616,1.118,h-.609,h-.388,.054,metal);
      plane(b,f,w-.492,w-.413,G+.245,h-.11,.058,zinc);
    }
    if(seed%3===1&&w>3.6){
      block(b,f,.536,.729,h-.174,h+.445,-.778,-.541,metal);
      block(b,f,.488,.783,h+.411,h+.49,-.832,-.474,zinc);
    }
    if(finish.stains&&w>2.7){
      const stain=paint('#b3aea4');
      for(let t=.09;t<w-.094;t+=1.02){
        const top=h-.162-(.116+.039*Math.sin(5*t));
        plane(b,f,t,t+.052,top-.211,top,.024,stain);
      }
    }
  }
}

function row(c,ring,frontEdge,count,seed,colors,twin=false,green=false) {
  const [a,b,d,e]=ring.slice(frontEdge).concat(ring.slice(0,frontEdge));
  for(let j=0;j<count;j++){
    const u=j/count, v=(j+1)/count;
    const section=[mix(a,b,u),mix(a,b,v),mix(e,d,v),mix(e,d,u)];
    const sides=[2,j===count-1?1:0,twin?2:1,j===0?(green?3:1):0];
    const wall=colors&&j===0?'#d6dab1':null;
    piece(c,section,sides,seed+j,{gate:colors?.[j],wall});
  }
}

export function garageGroup(c,id,r,spec) {
  if(id==='230729760'){
    row(c,r,1,14,8,null,true,true);
    return;
  }
  for(const [i,p] of spec.parts.entries()){
    const seed=Number(id)%11+3*i;
    if(!p.chunks){
      const diagonal=id==='230729740'&&i===2;
      const count=diagonal?11:Math.round(frames(p.ring,0)[p.front].length/4.21);
      row(c,p.ring,p.front,count,seed,diagonal?front:null,!!p.twin);
      continue;
    }
    for(const [j,[ring,sides]] of p.chunks.entries()){
      const west=id==='230729782'&&i===0;
      const mint=id==='230729740'&&i===0;
      const palette=west?{wall:'#d5d1c6',gate:j?'#c7c1b6':'#a4a4a1',stains:true}:
        mint?{wall:'#d5d8b5',gate:j===1?'#898e85':'#b0aea3',stains:true}:{};
      const edges=sides.map((side,k)=>{
        const a=ring[k],b=ring[(k+1)%ring.length];
        // The strip on the wooded bank has no road behind it.
        if(side===2&&id==='230729744'&&i<=1&&b[1]-a[1]>4)return 1;
        return side;
      });
      piece(c,ring,edges,seed+j,palette);
    }
  }
}

export function garageYard(c) {
  // Earthen drive to the first row. The mouth meets the road 4.04 m
  // from its centre. Two separate strips preserve the grassy corner.
  strip(c,[
    [[421.073,1851.55],[422.873,1858.332]],
    [[426.42,1849.757],[427.629,1857.342]],
    [[431.46,1849.73],[433.16,1867.91]],
    [[442.11,1849.76],[444.85,1875.89]],
    [[448.87,1852.43],[453.87,1878.54]]
  ],'#a99a80',.047,true);
  strip(c,[
    [[439.39,1838.68],[445.79,1836.27]],
    [[442.19,1852.62],[449.27,1853.07]],
    [[443.79,1861.01],[451.18,1856.72]]
  ],'#b6a58b',.053,true);
  strip(c,[
    [[449.04,1852.77],[450.74,1861.88]],
    [[464.21,1848.83],[465.82,1855.37]],
    [[505.51,1838.04],[507.46,1845.44]]
  ],'#a79a87',.043,true);
  strip(c,[
    [[453.02,1861.44],[466.57,1857.54]],
    [[454.13,1865.49],[455.92,1864.77]],
    [[443.94,1875.42],[459.77,1883.97]],
    [[446.73,1889.64],[462.95,1892.46]],
    [[450.17,1903.56],[467.63,1912.31]],
    [[458.7,1912.09],[474.67,1919.89]],
    [[492.82,1944.25],[499.82,1944.25]]
  ],'#9c907d',.04,true);
  strip(c,[
    [[458.26,1884.21],[463.03,1891.93]],
    [[473.97,1880.11],[474.91,1889.36]],
    [[486.87,1877.22],[487.79,1891.97]]
  ],'#ad9d83',.059,true);
  strip(c,[
    [[471.49,1871.87],[473.62,1880.53]],
    [[486.37,1868.11],[486.48,1883.2]],
    [[511.45,1862.43],[511.47,1877.11]]
  ],'#ad9c83',.043,true);
  strip(c,[
    [[474.19,1884.42],[486.02,1883.01]],
    [[476.79,1902.61],[490.78,1903.43]],
    [[500.55,1926.27],[506.34,1929.41]],
    [[501.38,1935.41],[510.59,1933.78]],
    [[501.87,1946.73],[512.63,1945.96]]
  ],'#a1927c',.041,true);
  strip(c,[
    [[429.124,1885.608],[435.178,1908.389]],
    [[438.55,1883.047],[441.62,1908.44]],
    [[446.39,1887.93],[449.98,1906.64]]
  ],'#a6a092',.068);
  // Weathered patches remain flush with the adjoining concrete.
  for(const points of [
    [[431.16,1890.45],[432,1889.95],[434.7,1891.23],[433.21,1891.53]],
    [[437.42,1901.66],[439.53,1902.31],[441.67,1903.29],[438.68,1903.12]],
    [[435.63,1897.41],[436.37,1897.12],[437.03,1897.67],[436.65,1897.92]]
  ])strip(c,[[points[0],points[1]],[points[3],points[2]]],'#948f86',.082);
  // Short road-side ends of concrete slabs stacked near the first garages.
  for(const [a,b,n] of [[[446.3,1853.6],[450.71,1852.45],2],[[451.88,1864.28],[453.44,1870.63],3]]){
    const f=wallFrame(a,b,Math.min(c.at(...a),c.at(...b)));
    for(let i=0;i<n;i++)block(c.b,f,i*.055,f.length-i*.023,i*.17-.102,i*.17+.054,-.451,.432,paint(i%2?'#989184':'#b4ac9f'));
  }
}
