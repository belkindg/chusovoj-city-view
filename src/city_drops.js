// Street distribution below the transmission lines. The panorama fixes the
// bearing of a support. Span length, clearance, bracing and sag are estimates.
import points from './city_service.json';
import { beam } from './plant.js';
import { paint } from './newtown_forms.js';

const metal=paint('#45484a'),ceramic=paint('#c3caba'),wire=paint('#343938');
const concrete=paint('#989389'),wood=paint('#705b45'),shoe=paint('#68655e');
const porcelain=[[-.59,0],[.59,0],[-.19,-.46],[.19,-.46]];

export function distribution(c,id,posts=points[id]){
  if(!posts)return;
  const {b,at}=c;
  for(const [x,z,dx,dz,h,features,foot,tails] of posts){
    const y=at(x,z),body=features&1?wood:concrete;
    const pt=(r,v)=>[x+dx*r,y+v,z+dz*r];
    beam(b,pt(0,-.14),pt(0,h+.04),.192,.188,body);
    beam(b,pt(0,-.18),pt(0,1.26),.24,.234,shoe);
    if(foot)beam(b,[foot[0],at(...foot)-.13,foot[1]],pt(0,h-1.22),.154,.165,body);
    beam(b,pt(-.75,h-.14),pt(.75,h-.14),.085,.07,metal);
    beam(b,pt(-.34,h-.6),pt(.34,h-.6),.07,.068,metal);
    if(features&2){
      beam(b,pt(0,h-1.73),pt(-1.13,h-1.12),.077,.075,metal);
      beam(b,pt(-.94,h-1.16),pt(-1.64,h-1.04),.319,.145,ceramic);
    }
    c.detail(batch=>{
      for(const [r,v]of porcelain){
        beam(batch,pt(r,h+v-.13),pt(r,h+v+.045),.084,.084,ceramic);
        beam(batch,pt(r,h+v-.03),pt(r,h+v+.015),.135,.135,metal);
      }
      for(const height of [1.1,1.96,h-1.29])beam(batch,pt(0,height),pt(0,height+.061),.232,.226,metal);
    });
    for(const [tx,tz,ex,ez,ht] of tails){
      const len=Math.hypot(tx-x,tz-z),end=at(tx,tz)+ht;
      const count=Math.max(5,Math.ceil(len/5));
      let drop=Math.min(1.24,len*.021);
      for(let i=1;i<count;i++){
        const a=i/count;
        const clearance=(1-a)*(y+h)+a*end-at(x+a*(tx-x),z+a*(tz-z));
        drop=Math.min(drop,Math.max(0,(clearance-5.6)/(4*a*(1-a))));
      }
      for(const [r,v] of porcelain){
        const start=pt(r,h+v);
        const far=[tx+ex*r,end+v,tz+ez*r];
        let prev=start;
        for(let i=1;i<=count;i++){
          const t=i/count;
          const next=start.map((p,j)=>p+(far[j]-p)*t-(j===1?4*t*(1-t)*drop:0));
          beam(b,prev,next,.026,.026,wire);
          prev=next;
        }
      }
    }
  }
}
