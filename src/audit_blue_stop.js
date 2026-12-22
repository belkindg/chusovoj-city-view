import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, xz } from './newtown_forms.js';
import { drapePolygon } from './works.js';

// Кольцова. Side walls and roof edge triangulated on 15.08.2025.
// The long edge 0 runs south to north. Positive depth points toward the bus.
const blue=paint('#235499'),fold=paint('#193e73'),rail=paint('#3b4351');
const sheet=paint('#aaaeb0'),seat=paint('#395466'),rim=paint('#6581aa');
// The eastern edge of the widening follows the blue roof on the
// orthophoto. The western edge laps the asphalt of Koltsova. A short
// unsealed strip south of the stop joins the track to the garages.
const apron=[[2259.1,1568.4],[2260.7,1571.8],[2263.4,1575.0],
  [2272.7,1580.9],[2276.9,1583.5],[2277.1,1584.6],[2276.68,1588.95],
  [2274.3,1589.53],[2269.2,1589.26],[2264.4,1589.56],[2260.1,1590.41],
  [2255.46,1592.46],[2256.4,1586.1],[2258.4,1573.5]];
const footpath=[[2273.05,1589.15],[2275.27,1588.81],[2275.96,1591.94],
  [2276.16,1594.49],[2274.48,1594.09],[2274.12,1591.95]];
export function blueStop(c,s){
  const f=s.frames[s.front],w=f.length,p=f.point;
  const plan=(x,d)=>xz(p(x,0,d));
  const ground=(x,d)=>c.at(...plan(x,d))-s.y;
  const D=1.89,upper=2.31,back=2.19;
  const box=(a,b,l,r)=>[plan(a,l),plan(b,l),plan(b,r),plan(a,r)];
  const solid=(a,b,l,r)=>c.collision.insert([box(a,b,l,r)]);
  const y0=Math.min(ground(0,0),ground(w,0),ground(0,-D),ground(w,-D))-.11;
  // Open front, including both ends of the seat. The four collision
  // strips leave the front metre of the shelter clear across its width.
  for(const x of [.044,w-.044])solid(x-.049,x+.049,-D,.013);
  solid(.092,w-.092,-D,-D+.094);
  solid(.71,w-.71,-D+.15,-D+.61);
  drapePolygon(c.b,c.at,apron,paint('#787979'),.112,3.35);
  drapePolygon(c.b,c.at,footpath,paint('#948474'),.091,1.63);
  drapePolygon(c.b,c.at,box(-.19,w+.19,-D-.12,.63),paint('#97938b'),.136,.76);
  block(c.b,f,0,w,y0,back,-D,-D+.063,blue);
  plane(c.b,f,.054,w-.054,y0,back,-D+.071,sheet);
  for(const x of [0,w-.072]){
    block(c.b,f,x,x+.072,y0,back,-D,0,blue);
    const face=x?x-.006:x+.078;
    c.b.quad(p(face,y0,-D+.07),p(face,y0,-.04),p(face,back,-.04),p(face,back,-D+.07),sheet);
    for(const d of [-.034,-D+.078])
      block(c.b,f,x-.014,x+.087,y0,back+.076,d-.041,d+.041,rail);
  }
  // The front of the shallow folded canopy overhangs the open face.
  const path=[[-D-.12,back+.065],[-.54,upper+.057],[.01,upper+.055],[.29,upper-.053]];
  const a=-.112,b=w+.112;
  for(let j=1;j<path.length;j++){
    const [l,y]=path[j-1],[r,h]=path[j];
    c.b.quad(p(a,y,l),p(b,y,l),p(b,h,r),p(a,h,r),blue);
    c.b.quad(p(a,y-.06,l),p(b,y-.06,l),p(b,h-.06,r),p(a,h-.06,r),fold);
    for(const x of [a,b])c.b.quad(p(x,y,l),p(x,y-.068,l),p(x,h-.068,r),p(x,h,r),rim);
  }
  block(c.b,f,a,b,upper-.132,upper-.039,.268,.295,blue);
  block(c.b,f,.043,w-.043,back-.013,back+.054,-.104,.009,rail);
  // Flat steel bench on square legs. The paving and each leg follow
  // the grade independently. The seat itself is level.
  const h=ground(w/2,-D+.4)+.565;
  for(const x of [.833,w/2,w-.833]){
    block(c.b,f,x-.041,x+.041,ground(x,-D+.4)-.056,h,-D+.365,-D+.439,rail);
    block(c.b,f,x-.042,x+.042,h-.066,h,-D+.161,-D+.605,rail);
  }
  for(let j=0;j<4;j++){
    const d=-D+.152+.117*j;
    block(c.b,f,.71,w-.71,h,h+.056,d,d+.108,tone(seat,.92+.038*j));
  }
  c.detail(batch=>{
    for(const x of [.081,w-.081]){
      for(const y of [1.13,back-.023])
        beam(batch,p(x,y,-D+.062),p(x,y,-.036),.044,.048,rail);
      for(const d of [-1.28,-.66])
        beam(batch,p(x,y0,d),p(x,back+.043,d),.039,.043,rail);
      for(let j=1;j<17;j++){
        const d=-D+.11*j;
        const outer=x>.5*w?w+.006:-.006;
        beam(batch,p(outer,y0,d),p(outer,back-.014,d),.012,.016,fold);
      }
    }
    for(let i=1;i<5;i++){
      const x=w*i/5;
      block(batch,f,x-.021,x+.021,y0,back,-D+.066,-D+.104,rail);
    }
    for(const y of [1.13,back-.021])block(batch,f,.072,w-.072,y-.023,y+.023,-D+.076,-D+.121,rail);
    for(let x=.09;x<w;x+=.149){
      beam(batch,p(x,back+.07,-D-.112),p(x,upper+.062,-.54),.013,.016,fold);
      beam(batch,p(x,upper+.062,-.54),p(x,upper+.06,.01),.013,.016,fold);
    }
  });
}
