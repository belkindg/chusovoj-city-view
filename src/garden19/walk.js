import {H,soffit,ceilingOverStair} from './house-plan.mjs';
import {city,local,base,origin,C,S,buildings,beds,limits,contains,channel,rim,upstairs as U,floor as F,flight as L,mezzanine as M} from './plan.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const nearby=(X,Z,r=32)=>Math.abs(X-origin[0])<r&&Math.abs(Z-origin[1])<r;
export function navigation(){
 const attic=(x,z)=>x> -2.68&&x<2.612&&z> -2.393&&z<2.339;
 const stairwell=(x,z)=>x>=L.head&&x<L.foot&&z>L.outer&&z<L.inner;
 const rects=[],shapes=Object.entries(beds).map(([id,p])=>({id,p,box:limits(p)}));
 function rect(l,t,r,b,level=0,buffer=.135){
  const bounds=[l-buffer,t-buffer,r+buffer,b+buffer,level];
  rects.push(bounds);return bounds;
 }
 function box(x,z,w,d,level,buffer){rect(x-w/2,z-d/2,x+w/2,z+d/2,level,buffer)}
 function wall(axis,k,a,b,d=.09,level=0,buffer=.144){
  if(axis==='x')rect(a,k-d/2,b,k+d/2,level,buffer);else rect(k-d/2,a,k+d/2,b,level,buffer)
 }
 function ground(x,z,feet){
  if(x>=-3.85&&x<=3.85&&z>=-2.39&&z<=3.88){
   if(z<2.34){
    if(stairwell(x,z))return F+(U-F)*clamp((L.foot-x)/(L.foot-L.head),0,1);
    if(feet>U-.42&&attic(x,z))return U;
    return F;
   }
   const p=x-H.west,e=H.entry,run=e.deck+2*e.tread;
   if(p<e.deck&&z<e.rim+.04)return F;
   if(p<run&&z>=e.low-.053&&z<=e.split+.05)
    return e.base+clamp((run-p)/(run-e.deck),0,1)*(F-e.base);
  }
  if(x>=2.94&&x<=6.857&&z>=-18.46&&z<=-15.793)return .158;
  if(z< -10.901&&z> -13.50&&x>=-6.682&&x<1.76)return .477;
  if(z< -11.721&&z> -12.664&&x>=1.76&&x<2.369)return .037+clamp((2.365-x)/.605,0,1)*.44;
  if(x> -12.14&&x< -9.22&&z>5.95&&z<10.1)return .113;
  if(x>3.752&&x<5.01&&z> -14.83&&z<16.49)return .053;
  if(x>=H.west+.139&&x<=4.484&&z>=2.408&&z<=3.583)return .048;
  return .025;
 }
 function available(x,z,y){
  const foot=ground(x,z,y),stair=stairwell(x,z);
  if(y!=null&&Math.abs(foot-y)>.383)return false;
  if(stair&&(z<L.outer+.108||z>L.inner-.081))return false;
  const level=foot>U-.38?1:0;
  if(level&&!attic(x,z))return false;
  if(level&&x>=L.head-.008&&z>M.edge&&z<=L.outer)return false;
  for(const [a,b,c,d,l]of rects){
   if(x>a&&x<c&&z>b&&z<d&&(l===level||l===2))return false
  }
  if(level)return true;
  if(z<17.92&&contains(rim,x,z)!==contains(channel,x,z))return false;
  for(const {box:[a,b,c,d],p}of shapes){
   if(x>=a&&x<=c&&z>=b&&z<=d&&contains(p,x,z))return false;
  }
  return true;
 }
 function test(X,Z,feet){
  if(!nearby(X,Z,274))return;
  const [x,z]=local(X,Z);if(x< -26.8||x>26.3||z< -28||z>20.50){
   if(x> -204&&x<94&&z> -189&&z<65&&rects.some(([a,b,c,d,l])=>x>a&&x<c&&z>b&&z<d&&l!==1))return false;
   return;
  }
  return available(x,z,feet==null?undefined:feet-base);
 }
 function at(X,Z,feet){
  if(!nearby(X,Z,38))return;
  const [x,z]=local(X,Z);if(x< -19||x>19||z< -22||z>19.6)return;
  return base+ground(x,z,feet==null?undefined:feet-base);
 }
 // Work in local axes for natural sliding in the narrow greenhouse door and on stairs.
 function advance(player,dx,dz,metres,eye,level){
  let [x,z]=local(player.x,player.z),feet=(level??player.y-eye)-base;
  let u=dx*C-dz*S,v=dx*S+dz*C;
  if((x>L.head-.088&&x<L.foot+.24&&z>L.outer+.111&&z<L.inner-.078&&Math.abs(u)>.88)){
   if(Math.abs(v)<.31){u=Math.sign(u);v=0}
   metres*=.67;
  }
  let left=metres;
  while(left>.00001){
   const step=Math.min(.056,left);left-=step;
   const i=u*step,j=v*step;
   if(available(x+i,z+j,feet)){x+=i;z+=j}
   else if(Math.abs(i)>.00001&&available(x+i,z,feet))x+=i;
   else if(Math.abs(j)>.00001&&available(x,z+j,feet))z+=j;
   else break;
   feet=ground(x,z,feet);
  }
  [player.x,player.z]=city(x,z);
  return at(player.x,player.z,feet+base);
 }
 function inside(X,Z){if(!nearby(X,Z,35))return false;const [x,z]=local(X,Z);return x> -19&&x<19&&z>=-22&&z<=19.54}
 function maxEye(X,Z,feet){
  if(!nearby(X,Z,7))return 10;
  const [x,z]=local(X,Z),y=feet-base;
  if(y<U-.116&&!stairwell(x,z))return 10;
  if(x< H.landing.balLeft+.282&&z< H.landing.back+.062||x< H.west){
   const door=clamp(1.579-1.3*(Math.abs(x)+H.landing.balLeft+.35),1.176,1.57);
   return clamp(Math.min(door,soffit(x)-y-.184),.69,1.57);
  }
  if(x>=H.east-.052){
   const reach=clamp(Math.abs(z-M.wall)-.148,0,.389);
   const door=1.323+reach*.91;
   return clamp(Math.min(z<M.edge?door:1.57,ceilingOverStair(x)-y-.198),.685,1.57);
  }
  return 10;
 }
 return {rect,box,wall,rects,ground,available,test,at,inside,advance,maxEye};
}
export function updateDoors(list,x,y,z,t){
 let changed=false;
 for(const obj of list){
  if(obj.update){changed=obj.update(x,y,z,t)||changed;continue}
  const a=obj.axis==='x'?x:z,b=obj.axis==='x'?z:x;
  const dist=Math.hypot((obj.center-a)*1.17,b-obj.k,(y-1.53-obj.y)*1.26);
  const near=obj.near??1.46,far=near+.51;
  if(obj.approach&&obj.amount===0&&b>obj.k+.23&&Math.abs(a-obj.center)>obj.approach)continue;
  let goal=obj.manual?Number(obj.open):dist<near?1:dist>far?(obj.open?1:0):obj.amount;
  if(!obj.manual&&dist>near&&dist<far&&obj.amount>.04)goal=1;
  if(Math.abs(goal-obj.amount)<.0005)continue;
  obj.amount+=clamp(goal-obj.amount,-t*1.75,t*2.9);
  if(obj.pivot.userData.lock)obj.pivot.userData.lock.visible=obj.amount<.015;
  obj.pivot.rotation[obj.hatch?'z':'y']=obj.angle*obj.amount*obj.amount*(3-2*obj.amount);
  changed=true;
 }
 return changed;
}

