import { beam } from './plant.js';
import { block, plane } from './architecture.js';
import { paint, tone } from './newtown_forms.js';
import { diamond } from './old_windows.js';
import { foxMural } from './fox_mural.js';
const trim=paint('#f7efdf'),grey=paint('#aaaca6'),dark=paint('#404242');
export function localFeatures(c,s){
  if(s.id===1068)foxMural(c,s);
  const f=s.frames[s.front],w=f.length;
  if(s.has('dish')&&s.id!==508)c.detail(b=>{
    const u=.85*w,h=s.floors===2?3.65:2.69;
    beam(b,f.point(u,h-.16,.02),f.point(u,h,.57),.057,.056,dark);
    for(let j=0;j<10;j++){
      const p=t=>f.point(u+.327*Math.cos(t),h+.327*Math.sin(t),.52-.087*Math.sin(t));
      b.face(f.point(u,h,.46),p(j*Math.PI/5),p((j+1)*Math.PI/5),grey);
    }
    beam(b,f.point(u,h-.32,.565),f.point(u,h-.073,.847),.034,.037,dark);
  });
  if(s.has('base'))c.detail(b=>{
    for(const wall of s.frames){
      for(let j=0;j<wall.length-1.43;j+=1.4){
        const y=s.top+.1+.165*Math.cos(j*4.3);
        block(b,wall,j,j+1.36,-.34,y,-.21,.053,j%3<1?grey:tone(grey,.64));
      }
    }
  });
}
