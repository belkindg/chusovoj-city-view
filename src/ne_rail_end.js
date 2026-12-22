// Между внутренними гранями головок 1.52 м, как на действующих
// путях в transport.js. Для шахтного хода ширина колеи оценочная.
import { Color } from 'three';
import { beam } from './plant.js';

const paint = v => new Color(v);
const gravel=paint('#958a79'), gravelOld=paint('#837865'), shoulder=paint('#796f5c');
const wood=[paint('#594637'),paint('#685343'),paint('#625043')];
const concrete=[paint('#a09989'),paint('#a79e8e'),paint('#a49c87')];
const steel=paint('#65544c'), rust=paint('#774f38'), crown=paint('#b7b5ac'), worn=paint('#938273');
const white=paint('#e4ddcb'), stop=paint('#972f22'), tiePlate=paint('#54463d');
export const gauge = .801;
export function line3(points){
  const chain=[0], legs=[];
  for(let i=1;i<points.length;i++){
    const [x,y,z]=points[i-1], [a,b,c]=points[i];
    const d=Math.hypot(a-x,c-z);
    if(d<.002) continue;
    legs.push({x,y,z,u:(a-x)/d,v:(c-z)/d,slope:(b-y)/d});
    chain.push(chain.at(-1)+d);
  }
  function point(s,q=0,h=0){
    let lo=0,hi=legs.length;
    while(hi-lo>1){
      const k=(lo+hi)>>1;
      if(chain[k]<=s)lo=k;else hi=k;
    }
    const {x,y,z,u,v,slope}=legs[lo],a=s-chain[lo];
    return [x+a*u-q*v,y+slope*a+h,z+a*v+q*u];
  }
  return {point,chain,length:chain.at(-1)};
}
export function buffer(batch,axis){
  const {length:L,point:p}=axis;
  const t=L-.61;
  for(const q of [-gauge,gauge]){
    beam(batch,p(t-1.17,q,.293),p(t,q,1.19),.105,.133,rust);
    beam(batch,p(t+.52,q,.293),p(t,q,1.19),.105,.133,rust);
    beam(batch,p(t-1.26,q,.335),p(t+.51,q,.335),.134,.12,steel);
  }
  beam(batch,p(t,-1.24,1.245),p(t,1.24,1.245),.206,.293,white);
  for(const q of [-1.04,-.52,0,.52,1.04]){
    beam(batch,p(t-.109,q-.07,1.119),p(t-.109,q+.07,1.37),.15,.019,stop);
  }
  beam(batch,p(t,-1.08,.425),p(t,1.08,.425),.118,.214,rust);
  beam(batch,p(t,0,1.331),p(t,0,1.912),.044,.044,steel);
  beam(batch,p(t,-.148,1.853),p(t,.148,1.853),.055,.30,white);
  beam(batch,p(t-.031,-.122,1.853),p(t-.031,.122,1.853),.012,.244,stop);
}
const down=(p,h)=>[p[0],p[1]-h,p[2]];
const railShape=[[-.072,.181],[-.072,.209],[-.019,.219],[-.019,.265],[-.041,.274],
                 [-.041,.300],[.041,.300],[.041,.274],[.019,.265],[.019,.219],[.072,.209],[.072,.181]];
// Профиль включает отметку основания балласта, верх головки на 30 см выше.
// Пересечения переездов, стрелок и стыки полигонов не добавляют новых шпал.
export function railBed(batch,ground,axis,config={}){
  const {point:p,length:L,chain}=axis;
  const {old=false,bare=false,main=false,detailed=true,voids=[],offset=0,
    hideBed=()=>false,hideTies=()=>false,span=()=>false,ballast=batch}=config;
  const shade=old?rust:steel, cap=old?worn:crown, ties=main?concrete:wood;
  const bedHeight=.155+offset, lip=bare?1.08:1.39, rim=bare?1.83:2.17;
  const row=s=>{
    const l=p(s,-rim), r=p(s,rim);
    if(span(s)){
      l[1]+=.034;r[1]+=.034;
    }else if(ground){
      l[1]=Math.min(l[1]-.045,ground.heightAt(l[0],l[2])-.035);
      r[1]=Math.min(r[1]-.045,ground.heightAt(r[0],r[2])-.035);
    }
    return [l,p(s,-lip,bedHeight),p(s,lip,bedHeight),r];
  };
  const bedPaint=old?gravelOld:gravel;
  const u=[-rim,-lip,lip,rim].map(x=>x/3.5);
  const lipPaint=[shoulder,bedPaint,shoulder];
  const shape=detailed?railShape:[[-.055,.184],[-.041,.30],[.041,.30],[.055,.184]];
  const rail=(s,q)=>shape.map(([a,h])=>p(s,q+a,h+offset));
  const intervals=[0];
  for(let i=1;i<chain.length;i++){
    const a=chain[i-1], b=chain[i], n=Math.ceil((b-a)/12);
    for(let j=1;j<=n;j++)intervals.push(a+(b-a)*j/n);
  }
  let last=row(0), left=rail(0,-gauge),right=rail(0,gauge);
  for(let i=1;i<intervals.length;i++){
    const s=intervals[i], mid=.5*(intervals[i-1]+s);
    const cur=row(s), a=rail(s,-gauge),b=rail(s,gauge);
    if(!hideBed(mid)){
      for(let k=1;k<4;k++){
        const from=intervals[i-1]/3.5,to=s/3.5;
        ballast.quad(last[k-1],last[k],cur[k],cur[k-1],lipPaint[k-1],
          [[u[k-1],from],[u[k],from],[u[k],to],[u[k-1],to]]);
      }
    }
    if(!bare){
      for(let j=1;j<shape.length;j++){
        const tint=j===shape.length/2?cap:shade;
        batch.quad(left[j-1],left[j],a[j],a[j-1],tint);
        batch.quad(right[j-1],right[j],b[j],b[j-1],tint);
      }
    }
    last=cur; left=a; right=b;
  }
  if(bare)return;
  const pitch=main ? .63 : .695;
  for(let k=0,s=.32;s<L-.17;k++,s+=pitch){
    if(voids.some(([a,b])=>s>=a&&s<=b)||hideTies(s))continue;
    const tint=ties[(k+(k>>3))%3],h=.194+offset;
    const a=p(s-.118,-1.313,h),b=p(s-.118,1.313,h),c=p(s+.118,1.313,h),d=p(s+.118,-1.313,h);
    batch.quad(a,b,c,d,tint);
    if(detailed){
      batch.quad(down(a,.05),down(b,.05),b,a,tint);
      batch.quad(d,c,down(c,.05),down(d,.05),tint);
      for(const q of [-gauge,gauge]){
        batch.quad(p(s-.104,q-.128,h+.009),p(s-.104,q+.128,h+.009),
                   p(s+.104,q+.128,h+.009),p(s+.104,q-.128,h+.009),tiePlate);
      }
    }
  }
}
export function deadEnd(batch,ground,xyz){
  const path=line3(xyz);
  railBed(batch,ground,path,{old:true});
  buffer(batch,path);
}
