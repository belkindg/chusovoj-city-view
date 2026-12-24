// Гора Станционная. Граница посадок и каменистого склона читается с моста.
// На открытом плече у линии электропередачи — два выхода к краю уступа.
import hill from './stantsionnaya.json';
import {fragment,generator,outcrops} from './forest_rocks.js';
import {trace,ribbon} from './ne_pol_ground.js';
import {col} from './ne_pol_houses.js';

export const stationPaths=hill.trails;
export function stationSlope(ground,scene,context,cell) {
  const rand=generator(9823744);
  const gravel=col('#ac987d'),chalk=col('#c8b69b'),dust=col('#a69071');
  const tussocks=['#627d39','#84934e','#647836','#849548','#667d44','#899047'].map(col);
  const heads=['#aca86e','#939453','#b2a261'].map(col);
  function herbs(c,x,z,h){
    const y=c.at(x,z)-.028;
    for(let j=0;j<7;j++){
      const t=2.40*j+rand(),a=Math.sin(t),b=Math.cos(t),r=.047+.09*rand();
      const length=h*(.65+rand()*.52),wide=.035+.031*rand(),out=r+length*(.31+.36*rand());
      const p=[x+a*r-b*wide,y,z+b*r+a*wide],q=[x+a*r+b*wide,y,z+b*r-a*wide];
      const peak=[x+a*out,y+length,z+b*out];
      c.fine.face(p,q,peak,tussocks[Math.floor(rand()*6)]);
      if(rand()<.21){
        c.fine.face([peak[0]-b*.029,peak[1]-.085,peak[2]+a*.029],
          [peak[0]+b*.029,peak[1]-.085,peak[2]-a*.029],
          [peak[0]+a*.036,peak[1]+.052,peak[2]+b*.036],heads[j%3]);
      }
    }
  }

  for(const [w,points] of hill.trails){
    const c=cell(...points[0]),r=w*.5,rows=trace(points,.66);
    ribbon(c.loose,c.at,rows,[-r,-r*.41,0,r*.41,r],.041,w<.9?dust:gravel);
    for(const side of [-1,1]){
      for(let i=1;i<rows.length;i++){
        const {x,z,nx,nz}=rows[i],q=side*(r+.26+rand()**2*2.91);
        const X=x+nx*q,Z=z+nz*q;
        if(rand()<.71)herbs(cell(X,Z),X,Z,.16+rand()*.22);
        if(rand()<.25){
          const s=.039+.12*rand();
          fragment(c.fine,X,Z,c.at(X,Z)-s*.17,s,s*.68,s*.83,rand()*6,rand,.22);
        }
        if(rand()<.093)ribbon(c.fine,c.at,[rows[i-1],rows[i]],[side*r*.58-.035,side*r*.58+.035],.057,chalk);
      }
    }
  }
  for(const [x,z,w] of hill.scatter){
    const c=cell(x,z),y=c.at(x,z);
    const t=Math.atan2(c.at(x,z-.7)-c.at(x,z+.7),c.at(x-.7,z)-c.at(x+.7,z));
    fragment(w>1.02?c.b:c.detail,x,z,y-w*.14,w,w*(.48+.47*rand()),w*(.41+rand()*.49),t+.75*(rand()-.5),rand,.125);
    if(rand()<.55)herbs(c,x-w*.47,z+w,.15+rand()*.3);
  }
  return outcrops(ground,scene,context,hill.stone,true);
}
