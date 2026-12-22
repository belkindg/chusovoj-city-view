import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { wall, paints, skin, strip, label, pale, tar, cream, stone, timber } from './ne_vse_geometry.js';

// Остановочный павильон у Спорта. По фото из Всесвятской воспроизведены
// решётки, синие стойки и две буквы «А» над чеканным фризом.
// Привязка к старому проезду и присутствие в этот период условны.
const [cobalt,teal,ochre,copper,rose,wine,rust,roof,concrete,asphalt,wind]=paints(
  '#35547e #30928d #caba87 #b7795d #db9784 #9a544d #c48270 #7d8a86 #bdb4a6 #787974 #415467');
function trim(b,f,w){
  const h=2.965,n=37;
  for(let i=0;i<n;i++){
    const a=(w+.74)*i/n-.37,c=a+(w+.74)/n;
    const A=f.point(a,h,.249),B=f.point(c,h,.249),C=f.point(c,h+.216,.249),D=f.point(a,h+.216,.249);
    const T=f.point((a+c)/2,h+.108,.309);
    b.solid.face(A,B,T,wine);
    b.solid.face(B,C,T,rust);
    b.solid.face(C,D,T,rose);
    b.solid.face(D,A,T,copper);
  }
  block(b.fine,f,.2,w-.2,h+.282,h+.323,.103,.158,ochre);
  for(let i=0;i<9;i++){
    const u=.35+(w-.7)*i/8;
    block(b.fine,f,u-.012,u+.012,h+.205,h+.284,.121,.148,ochre);
  }
  for(const [x,s] of [[.33,1],[w-.33,-1]]){
    const p=(u,y)=>f.point(x+s*u,y+h+.308,.132);
    for(const [a,y,c,t] of [
      [-.26,.04,-.09,.562],[.27,.04,-.09,.562],[-.32,.562,.056,.562],
      [-.259,.245,.261,.245],[-.35,.032,-.169,.032],[.18,.032,.373,.032]
    ])beam(b.solid,p(a,y),p(c,t),.059,.068,ochre);
  }
}
function railing(b,f,a,c,z){
  const B=(x,y,s,t,d,fill)=>block(b.fine,f,x,s,y,t,z-d/2,z+d/2,fill);
  for(const h of [.28,.75])B(a,h,c,h+.054,.055,teal);
  for(const x of [a,c-.051])B(x,.14,x+.051,.789,.051,teal);
  const n=Math.round((c-a)/.4);
  for(let i=0;i<n;i++){
    const m=a+(c-a)*(i+.5)/n;
    for(const x of [m-.085,m+.085])B(x,.452,x+.014,.652,.017,ochre);
    for(const h of [.451,.639])B(m-.085,h,m+.098,h+.014,.017,ochre);
    B(m-.006,.33,m+.008,.444,.018,ochre);
    B(m-.006,.65,m+.008,.762,.018,ochre);
  }
}
export function shelter(b,{box}){
  const [x,z,W,D]=box, y=b.at(x,z),f=wall(box,0,y),B=(...args)=>block(b.solid,f,...args);
  // The bay leaves a continuous waiting area west of the through lane.
  strip(b.soil,b.at,[[15258.63,-6531],[15256.17,-6525.57],[15256.02,-6511.12],[15258.4,-6506.8]],3.69,asphalt,.131,1.06);
  for(let i=0;i<6;i++){
    const u=15249.935+4.57*(i+.5)/6;
    strip(b.soil,b.at,[[u,-6523.13],[u,-6512.92]],4.57/6,concrete,.109,.73);
  }
  B(-.08,W+.08,-.43,.165,-D,.038,teal);
  B(-.09,W+.09,.151,.194,-D-.01,.044,stone);
  skin(b.board,f,-.08,W+.08,-.195,.156,.045,teal,2.37);
  for(const t of [.55,W-.55]){
    B(t-.043,t+.043,.18,2.91,-2.94,-2.84,cobalt);
    B(t-.043,t+.043,.18,2.91,-.87,-.76,cobalt);
    B(t-.046,t+.046,2.77,2.9,-2.94,-.76,cobalt);
    B(t-.032,t+.032,.86,2.66,-2.86,-.85,wind);
    for(const u of [-1.16,-1.59,-2.02,-2.45]){
      B(t-.053,t+.053,.86,2.678,u-.016,u+.016,cobalt);
    }
    for(const h of [.81,2.63])B(t-.061,t+.061,h,h+.063,-2.89,-.82,cobalt);
  }
  for(const u of [2.45,4.35]){
    B(u-.043,u+.043,.18,2.89,-2.94,-2.85,cobalt);
    B(u-.042,u+.042,.18,2.87,-.87,-.77,cobalt);
  }
  skin(b.sheet,f,.55,W-.55,.41,2.822,-2.917,wind,2.35);
  for(const h of [.67,1.1,2.55])B(.55,W-.55,h,h+.064,-2.91,-2.82,cobalt);
  for(const u of [1,2.23,3.69,5.47]){
    B(u-.047,u+.047,.16,.65,-2.66,-2.29,cobalt);
    B(u-.047,u+.047,.16,1.03,-2.695,-2.614,cobalt);
  }
  for(const z of [-2.67,-2.52,-2.37])B(.76,W-.75,.61,.653,z,z+.134,timber);
  for(const h of [.804,.943])B(.76,W-.75,h,h+.12,-2.61,-2.564,timber);
  for(const [a,c]of [[.55,2.45],[4.35,W-.55]]){
    for(const h of [.8,2.61])B(a,c,h,h+.057,-.875,-.76,cobalt);
    for(let u=a+.24;u<c;u+=.284)B(u,u+.02,.22,.806,-.855,-.808,cobalt);
  }
  for(let i=0;i<14;i++){
    const u=-(.31)+(W+.62)*i/13;
    B(u-.021,u+.021,2.822,2.932,-D-.04,.21,roof);
  }
  B(-.375,W+.375,2.932,3.142,-D-.16,.246,roof);
  B(-.37,W+.37,2.912,2.945,-D-.12,.248,pale);
  trim(b,f,W);
  railing(b,f,.03,2.409,-.043);
  railing(b,f,4.39,W-.03,-.043);
  B(.63,1.345,1.3,2.25,-.783,-.697,cream);
  label(b,f,.99,2.103,-.68,'АВТОБУС',.664,.197,'#1c466a');
  for(let i=0;i<7;i++)plane(b.fine,f,.69,1.28,1.394+i*.084,1.407+i*.084,-.69,tar);
}
