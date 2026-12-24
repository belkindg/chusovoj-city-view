// One deterministic six-metre sample can produce at most one trunk. This
// keeps forest structure identical between WebGL and the Direct3D bake
// without a separate file of millions of XYZ triples.
import western from './west_survey.json';
import {forestGrid, loadSurvey} from './woodland.js';

let rgba;
const side=28;
const closure=Float32Array.from([0,.69,.66,.64,.62,.58,.68,.045,0,0,0,0,0,.46,0,0,0,0,.29,0,0,0,.57,.17,.72,.64,.65,.017,0,0,0,0]);
const species=[.09,.37,.65,.9];
export async function seedWest(cells){
  rgba=await loadSurvey();
  const {width,height,x,z,step}=western;
  for(let j=0;j<height;j+=side)for(let i=0;i<width;i+=side){
    cells.push([x+(i+13.5)*step,z+(j+13.5)*step,':w:'+String(j*width+i)]);
  }
}

export function westernTrees(encoded){
  const {width,height,x,z,step}=western;
  const start=Number(encoded.slice(3)),i0=start%width,j0=Math.floor(start/width);
  // Seed in the original survey frame so that adding columns to the west
  // never moves established stands or opens new gaps in hedgerows.
  const shift=Math.round((-49714.65-x)/step);
  const trees=[],ix=Math.min(i0+side,width),jz=Math.min(j0+side,height);
  for(let j=j0;j<jz;j++)for(let i=i0;i<ix;i++){
    const a=4*(j*forestGrid.width+i),red=rgba[a],green=rgba[a+1],meta=rgba[a+2];
    const k=red&31,cover=green&15,p=closure[k];
    if(!p)continue;
    let seed=(Math.imul(i-shift,0x85ebca77)^Math.imul(j,0xc2b2ae3d))>>>0;
    seed=Math.imul(seed^(seed>>>16),0x21f0aaad);
    seed=Math.imul(seed^(seed>>>15),0x735a2d97);
    seed^=seed>>>15;
    const roll=(seed>>>8)/16777216;
    if(roll>=p*(.10+cover*.09)*(meta&64?.32:1))continue;
    const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216;
    const plantation=(red&128)!==0;
    const dx=(rng()-.5)*(plantation?.84:4),dz=(rng()-.5)*(plantation?1.6:4);
    const small=k===7||k===18||k===27||!!(meta&64);
    const h0=(green>>4)*2;
    let h=(Math.max(.9,h0)+rng()*1.75-.5)*(.82+.3*rng());
    if(small)h=Math.min(h,k===7?2.1:5.8);
    if(k===13||k===23)h=Math.min(5,h);
    const leaf=species[(red>>5)&3];
    const kind=h<1.94?6:k===22&&rng()<.34?7:rng()<leaf?(rng()<.53?2:0):(rng()<(k===24?.38:.68)?1:3);
    trees.push([x+i*step+dx,z+j*step+dz,Math.round(Math.max(.54,h)*10)/10,kind,Math.floor(rng()*6)]);
  }
  return trees;
}
