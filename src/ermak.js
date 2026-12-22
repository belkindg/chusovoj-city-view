import * as THREE from 'three';
import { visitor } from './ermak_visitors.js';
import layout from './ermak_layout.json';
import { worksMaterial } from './works.js';
import { wallFrame, block, plane, renderSign, windowAt, doorAt } from './architecture.js';
import { frame } from './lyamino.js';
import { beam, pipe, shell, disc, railing } from './plant.js';

// Layout from the two park plans photographed on Sivkova, checked against
// the paths and platforms visible from above. Ride dimensions are estimated.
const c=hex=>new THREE.Color(hex);
const red=c('#d2302d'),yellow=c('#ffc12d'),blue=c('#1766af'),teal=c('#21988c'),sky=c('#4daad0');
const dark=c('#33434a'),white=c('#efece0'),aluminium=c('#abaea8'),green=c('#4f9954'),bronze=c('#8c6b44');
const wood=c('#ab784f'),cream=c('#efd6a2'),canvas=c('#e8d7aa'),ink=c('#18353c'),water=80.6;
const tau=2*Math.PI;
const xz=([x,,z])=>[x,z];
const add=([x,y,z],h)=>[x,y+h,z];
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rectangle=(p,l,r,f,b)=>[p(l,f,0),p(r,f,0),p(r,b,0),p(l,b,0)].map(xz);
const outer=(o,i,y)=>wallFrame(o[i],o[(i+1)%o.length],y);
const label=(g,f,x,y,d,t,w,h,bg,fg='#fffbea')=>renderSign(g,f,x,y,d,t,w,h,bg,fg,'street');
const ground=(at,[x,,z],h=0)=>[x,at(x,z)+h,z];
function spin(x,z,r,n=24){
  return Array.from({length:n},(_,i)=>[x+Math.cos(i*tau/n)*r,z+Math.sin(i*tau/n)*r]);
}
export const parkPlaces=[
  {title:'Аттракционы «Ермака»',subtitle:'ПКиО · «Ветерок» и «Сказка»',x:918,z:3382,heading:91,pitch:5},
  {title:'Лодочки и карусели',subtitle:'ПКиО · детская площадка',x:892.9,z:3392.1,heading:304,pitch:5,fov:46},
  {title:'Малая сцена',subtitle:'ПКиО «Ермак» · танцплощадка',x:968,z:3445,heading:105,pitch:3},
  {title:'Лодочная станция',subtitle:'ПКиО «Ермак» · Мельничный пруд',x:940,z:3486,heading:311,pitch:2},
  {title:'Причал',subtitle:'ПКиО «Ермак» · катамараны и лодки',x:948.7,z:3489.8,heading:251,pitch:-8},
  {title:'Мост через пруд',subtitle:'ПКиО «Ермак» · прогулка вдоль берега',x:934,z:3732,heading:82,pitch:0}
].map(p=>({...p,park:'today'}));
export function rideLabels(site){
  return [...site.parkFeatures.roundabouts.map(({kind,at,radius})=>[kind,...at,radius,5]),
    ['Солнышко',...layout.sun.at,3.55,6.22],['Школьные лодочки',...layout.school.at,4.75,5.83],
    ['Вращающиеся качели',...layout.cages.at,5.97,3.64],['Детские лодочки',...layout.junior.at,4.1,4.4]].map(([name,x,z,r,top],i)=>({
      id:'ermak-ride-'+i,name:'«'+name+'»',kind:'hall',park:'today',top,shape:{poly:spin(x,z,r)},
      facts:['Парк культуры и отдыха «Ермак»',site.address.split(' · ')[0]],basis:'Вид аттракциона по фотографиям парка. Размещение и размеры приблизительные.'
    }));
}

// Walkable extent and visible planks share exactly the same local axes.
function deck(o,a,length,width,from,to=from){
  const p=frame(o,a,0),t=a*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t);
  const u=(x,z)=>(x-o[0])*sn-(z-o[1])*cs;
  const v=(x,z)=>(x-o[0])*cs+(z-o[1])*sn;
  const y=s=>from+(to-from)*s/length;
  return {length,width,lift:0,contains:(x,z)=>Math.abs(u(x,z)-length/2)<=length/2+.012&&Math.abs(v(x,z))<=width/2+.012,
    heightAt:(x,z)=>y(u(x,z)),point:(s,q,h=0)=>p(s,q,y(s)+h)};
}
const quay=deck([915.15,3474.15],90,26.6,15.4,81.57);
const ramp=deck([939.52,3481.85],180,7,3.48,81.57,81.06);
const pier=deck([929.7,3489.95],90,20.38,2.2,81.06);
const yoga=deck([852.16,3625.86],32,26.2,11.25,81.64);
export const parkDecks=[quay,ramp,pier,yoga];
export { carousel, boatSwings, sunRide, ticketOffice, seat, deck, boards, spin, enclosure };
function boards(b,{point:p,length:l,width:w}){
  const n=Math.ceil(l/.228),r=w/2;
  for(let i=0;i<n;i++){
    const s=l*i/n,t=l*(i+1)/n;
    b.quad(p(s,-r),p(t,-r),p(t,r),p(s,r),wood.clone().multiplyScalar(.88+(i*13%9)/27));
  }
  for(const q of [-r,r]){
    beam(b,p(0,q,-.137),p(l,q,-.137),.11,.262,bronze);
    const n=Math.ceil(l/3);
    for(let i=0;i<=n;i++){
      const a=p(l*i/n,q*.97,-.13);
      beam(b,[a[0],79.3,a[2]],a,.149,.148,dark);
    }
  }
  for(const s of [0,l])beam(b,p(s,-r,-.135),p(s,r,-.135),.109,.27,wood);
}

function seat(b,p,s,q,h,tone,w=.78){
  beam(b,p(s-w/2,q,h),p(s+w/2,q,h),.49,.09,tone);
  beam(b,p(s-w/2,q-.22,h+.225),p(s+w/2,q-.22,h+.225),.058,.425,tone);
  for(const side of [s-w*.46,s+w*.46]){
    beam(b,p(side,q+.19,h),p(side,q+.19,h+.27),.037,.041,dark);
    beam(b,p(side,q+.21,h+.27),p(side,q-.24,h+.27),.039,.042,tone);
  }
}
function enclosure(b,at,o,r){
  const n=20;
  for(let i=1;i<n;i++){
    const a=frame(o,18*i,0),p=ground(at,a(r,0,0),.1),q=ground(at,frame(o,18*i+18,0)(r,0,0),.1);
    const paint=[yellow,red,teal,blue][i%4];
    for(const y of [.08,.92])beam(b,add(p,y),add(q,y),.039,.039,paint);
    for(let j=0;j<=6;j++){
      const t=blend(p,q,j/6);
      beam(b,add(t,j?.079:-.14),add(t,.925),j?.019:.043,j?.019:.044,paint);
    }
  }
}
function carousel(b,at,collision,{at:o,kind,radius:r,pad,occupied=false}){
  const [x,z]=o,y=at(x,z);
  const wind=kind==='Ветерок', bell=kind==='Колокольчик',cap=kind==='Грибок',boat=kind==='Юнга';
  enclosure(b,at,o,pad??r+.86);
  collision.insert([spin(x,z,pad??r+.13)]);
  shell(b,x,z,y-.36,y+.34,r,r,aluminium,36);
  disc(b,x,z,y+.343,r,wind?c('#b0977b'):cap?green:sky,36);
  shell(b,x,z,y+.245,y+.342,r+.012,r+.012,blue,36);
  if(wind){
    // Tubular star on the deck, twelve pairs of chains and a fabric valance.
    const stem=4.01,k=r*.89;
    shell(b,x,z,y+.32,y+stem,.091,.068,red,12);
    for(let i=0;i<12;i++){
      const p=frame(o,i*30,y),q=frame(o,(i+1)*30,y);
      const tone=i%2?yellow:red;
      b.face(p(0,0,stem),p(r*.91,0,3.42),q(r*.91,0,3.42),tone);
      const atHem=(t,h)=>blend(p(.91*r,0,h),q(.91*r,0,h),t);
      for(let j=0;j<8;j++){
        const edge=k=>atHem(k/8,3.346-.084*Math.abs(Math.sin(k*Math.PI/4)));
        b.quad(atHem(j/8,3.43),atHem((j+1)/8,3.43),edge(j+1),edge(j),red);
      }
      beam(b,p(k+.223,0,3.4),p(0,0,2.42),.057,.051,red);
      beam(b,p(k,-.321,3.39),p(k,.321,3.39),.055,.05,dark);
      if(i%3===0){
        beam(b,p(r*.591,0,.4),p(0,0,1.55),.085,.071,red);
        beam(b,p(r*.535,-.38,.414),p(r*.535,.38,.414),.1,.102,dark);
      }
      if(i%2===0)beam(b,p(0,0,.41),p(k,0,.41),.098,.076,dark);
      for(const u of [-.284,.284])for(const d of [-1,1])
        beam(b,p(k,u,3.412),p(k+d*.188,u,.839),.016,.018,aluminium);
      const chair=[red,green,yellow][i%3];
      seat(b,(u,v,h)=>p(k+u,-v,h),0,0,.831,chair,.579);
      beam(b,p(k-.28,-.194,1.055),p(k+.28,-.194,1.055),.029,.035,red);
      if(occupied&&i%3===1)visitor(b,(f,t,h)=>p(k+t,-f,.88+h),1.193+i*.007,i+5,'ride');
    }
    return;
  }
  if(bell){
    shell(b,x,z,y+.334,y+1.792,1.072,.611,green,12);
    disc(b,x,z,y+1.793,.613,teal,12);
    for(let i=0;i<8;i++){
      const p=frame(o,i*45,y),k=r*.795;
      const tone=[yellow,red,sky,yellow][i%4];
      for(const side of [-1,1]){
        const arch=[];
        for(let j=0;j<=9;j++){
          const t=j/9;
          arch.push(p(.38+(k-.38)*t,side*.163*(1-t),1.62+1.728*t+2.61*t*(1-t)));
        }
        pipe(b,arch,.046,teal,7);
      }
      pipe(b,[p(k,0,3.38),p(k,0,3.03),p(k-.35,0,2.484),p(k-.498,0,1.52),p(k-.33,0,.958)],.057,tone,8);
      // Scalloped umbrella above a two-place bench, open below the feet.
      const roof=(j,r,h)=>p(k+r*Math.cos(j*tau/32),r*Math.sin(j*tau/32),h);
      const rim=j=>roof(j,.846-.043*Math.cos(j*tau/4),2.794+.049*Math.cos(j*tau/4));
      for(let j=0;j<32;j++){
        b.quad(rim(j),roof(j,.462,3.01),roof(j+1,.462,3.01),rim(j+1),blue);
        b.face(roof(j,.462,3.01),p(k,0,3.077),roof(j+1,.462,3.01),blue);
      }
      for(const [q1,h1,q2,h2] of [[-.341,1,-.259,.956],[-.259,.956,.173,.958],[.173,.958,.26,1.049],[.26,1.049,.338,1.33]]){
        for(const s of [-1,1])beam(b,p(k+.24*s,q1,h1),p(k+.24*s,q2,h2),.491,.066,tone);
      }
      for(const s of [-1,1]){
        pipe(b,[p(k+s*.51,.14,1.23),p(k+s*.51,-.313,1.321),p(k+s*.51,-.447,1.058)],.029,cream,7);
      }
      beam(b,p(k-.515,-.327,1.316),p(k+.515,-.327,1.316),.043,.041,cream);
      if(occupied&&i%3!==1)visitor(b,(f,t,h)=>p(k+t+.12,-f,1.004+h),1.119+i*.026,3+i,'ride');
    }
    return;
  }
  if(cap){
    const capR=r,edge=3.13,topH=4.825;
    shell(b,x,z,y+.32,y+1.02,1.081,.731,green,20);
    shell(b,x,z,y+.981,y+edge,.731,.485,cream,20);
    disc(b,x,z,y+edge-.025,capR,cream,40);
    // Quarter-ellipse profile and round inlaid spots following its surface.
    const capPoint=(a,t,rise=0)=>[x+(capR*Math.cos(t)+rise)*Math.sin(a),y+edge+(topH-edge)*Math.sin(t)+rise,z-(capR*Math.cos(t)+rise)*Math.cos(a)];
    for(let i=0;i<40;i++){
      const a=i*tau/40,t=(i+1)*tau/40;
      b.quad(capPoint(a,0),capPoint(t,0),capPoint(t,0).map((v,j)=>j===1?v-.114:v),capPoint(a,0).map((v,j)=>j===1?v-.114:v),red);
      for(let j=0;j<9;j++){
        const m=tau*j/36,n=tau*(j+1)/36;
        b.quad(capPoint(a,m),capPoint(a,n),capPoint(t,n),capPoint(t,m),red);
      }
      if(i%2===0){
        const h=i%4?.32:.834,s=i%4?.067:.125;
        const spot=j=>capPoint(a+s*Math.cos(j*tau/16),h+s*1.678*Math.sin(j*tau/16),.046);
        for(let j=0;j<16;j++)b.face(capPoint(a,h,.052),spot(j),spot(j+1),white);
      }
    }
    for(let i=0;i<12;i++){
      const p=frame(o,i*30,y),u=r*.781;
      for(const k of [-1,1]){
        pipe(b,[p(u+.111,k*.331,edge),p(u-.115,k*.332,.861)],.024,blue,6);
        beam(b,p(u+.19,k*.337,edge),p(u-.13,k*.337,edge),.07,.073,teal);
      }
      seat(b,(a,d,h)=>p(u-.121+d,a,h),0,0,.836,green,.678);
      beam(b,p(u+.129,-.32,1.101),p(u+.129,.32,1.101),.039,.031,green);
      if(occupied&&i%2===0)visitor(b,(s,q,h)=>p(u-.123+s,q,.89+h),1.057+i*.026,5+i,'ride');
    }
    return;
  }
  const n=boat?7:8;
  shell(b,x,z,y+.31,y+(boat?2.73:3.89),.78,.64,boat?sky:red,18);
  for(let i=0;i<n;i++){
    const p=frame(o,i*360/n,y),q=frame(o,(i+1)*360/n,y),paint=[yellow,sky,red,green][i%4];
    const k=r*.675;
    b.face(p(0,0,boat?3.52:4.78),p(boat?1.32:2.5,0,boat?2.73:3.86),q(boat?1.32:2.5,0,boat?2.73:3.86),i%2?red:cream);
    beam(b,p(.33,0,.57),p(k,0,.57),.185,.24,dark);
    beam(b,p(k,-.89,.68),p(k,.88,.68),1.12,.327,boat?sky:paint);
    seat(b,p,k,-.11,.92,boat?cream:paint,.85);
    if(boat){
      for(const s of [-1,1])beam(b,p(k+s*.531,-.94,1),p(k+s*.531,.96,1),.094,.52,sky);
      beam(b,p(k,.82,.71),p(k,1.37,1.18),1.05,.172,sky);
      beam(b,p(k,.52,.9),p(k,.52,1.92),.82,.33,blue);
      beam(b,p(k,.54,1.97),p(k,.54,2.23),.57,.18,white);
    }else{
      beam(b,p(k,.26,1.05),p(k,.82,1),1.065,.4,paint);
      for(const u of [-.57,.57])for(const v of [-.57,.57])
        pipe(b,[p(k+u-.081,v,.58),p(k+u+.081,v,.58)],.233,dark,10,true);
    }
  }
}


// The frames have different spans. The single bench in each pendulum faces
// the other one. On the revolving swings the passenger stands inside a cage.
function boatSwings(b,at,collision,ride,parent=null,T=null){
  const occupied=Boolean(parent),swings=[];
  const {at:o,angle,count:n,spacing,pivot,depth}=ride;
  const cage=ride===layout.cages,small=ride===layout.junior;
  const w=n*spacing/2,p=frame(o,angle,at(...o)),v=depth/2,deck=cage?.24:small?.38:.62;
  const footing=cage?1.61:small?1.59:2.13;
  const pipeAt=(a,d,r,color)=>pipe(b,[p(...a),p(...d)],r,color,8,true);
  collision.insert([rectangle(p,-w-.27,w+.27,-v,v)]);
  beam(b,p(-w-.26,0,deck-.157),p(w+.26,0,deck-.157),depth,.28,bronze);
  const planks=Math.ceil(depth/.177);
  for(let i=0;i<planks;i++){
    const q=depth*((i+.5)/planks-.5);
    beam(b,p(-w-.29,q,deck),p(w+.29,q,deck),depth/planks-.006,.054,wood.clone().multiplyScalar(.96+i%4*.055));
  }
  for(const end of [-w,-w/2,0,w/2,w])for(const j of [-1,0,1]){
    const a=p(end,v*j*.82,deck-.06);
    beam(b,ground(at,a,-.38),a,.24,.29,dark);
  }
  pipeAt([-w-.23,0,pivot],[w+.23,0,pivot],cage?.089:.126,red);
  for(let i=0;i<=n;i++){
    const u=-w+i*spacing;
    for(const sign of [-1,1]){
      const s=sign*footing;
      if(cage){
        for(const t of [-.069,.069])beam(b,p(u+t,s,deck+.035),p(u+t,0,pivot),.038,.058,blue);
        for(let j=0;j<9;j++){
          const leg=k=>p(u+(k%2?.068:-.068),s*(1-k/9),deck+(pivot-deck)*k/9);
          beam(b,leg(j),leg(j+1),.026,.024,teal);
        }
      }else pipeAt([u,s,deck],[u,0,pivot],.071,blue);
      beam(b,p(u-.16,s,deck+.04),p(u+.16,s,deck+.04),.22,.061,aluminium);
    }
    for(const k of [.27,.55,.8])beam(b,p(u,-footing*(1-k),deck+(pivot-deck)*k),p(u,footing*(1-k),deck+(pivot-deck)*k),.057,k===.55&&cage?.18:.058,k===.55&&cage?yellow:blue);
    if(i===n)break;
    const u0=u+spacing/2,coat=[yellow,red,green,sky][i%4];
    const phi=(cage?[0,10,-12,5,21,-7][i]:small?[3,-13,0,9][i]:[-17,0,24,-6][i])*Math.PI/180;
    const car=occupied?new T():b;
    const q=occupied?(x,z,h)=>[x,h-pivot,z]:(x,z,h)=>
      p(u0+x,z*Math.cos(phi)+(pivot-h)*Math.sin(phi),pivot+z*Math.sin(phi)+(h-pivot)*Math.cos(phi));
    const floor=deck+(cage?.22:small?.2:.325),r=cage?.525:small?.42:.49,len=cage?.865:small?.84:1.13;
    // Rotations about the overhead shaft, so the pendulum and boat stay rigid.
    for(const t of [-1,1]){
      const j=r*t;
      pipeAt([u0+j-.088,0,pivot],[u0+j+.088,0,pivot],.153,aluminium);
      if(cage){
        beam(car,q(j,0,pivot),q(j,0,floor+1.85),.1,.087,bronze);
        for(const k of [-len,len]){
          beam(car,q(j,0,floor+1.95),q(j,k,floor+1.73),.051,.052,teal);
          beam(car,q(j,k,floor),q(j,k,floor+1.73),.049,.051,teal);
        }
        for(const h of [.08,.91,1.42,1.71])beam(car,q(j,-len,floor+h),q(j,len,floor+h),.042,.049,teal);
        for(let k=-7;k<=7;k++){
          const z=k*len/8;
          beam(car,q(j,z,floor+.09),q(j,z,floor+.92),.018,.018,aluminium);
        }
        for(const h of [.22,.8,1.27,1.72])beam(car,q(-r,t*len,floor+h),q(r,t*len,floor+h),.054,.062,teal);
      }else{
        for(const k of [-1,1])beam(car,q(j,0,pivot-.003),q(j,k*len*.79,floor+.08),.038,.042,coat);
        const profile=[[-1.12,.86],[-.98,.475],[-.78,.39],[.78,.39],[.98,.475],[1.12,.86],[1.01,.3],[.76,0],[-.76,0],[-1.01,.3]];
        const pt=([s,h])=>q(j,len*s,floor+h*(small?.8:1));
        for(let k=0;k<profile.length;k++)car.face(q(j,0,floor+.212),pt(profile[k]),pt(profile[(k+1)%profile.length]),coat);
        for(const side of [-1,1]){
          beam(car,q(j,.47*side*len,floor+.33),q(j,.47*side*len,floor+.76),.039,.046,cream);
          beam(car,q(j,.47*side*len,floor+.76),q(j,.996*side*len,floor+.578),.055,.061,cream);
        }
      }
      beam(car,q(-r,t*len*.72,floor+.31),q(r,t*len*.72,floor+.31),.29,.075,wood);
      beam(car,q(-r,t*len*.924,floor+.22),q(r,t*len*.924,floor+.558),.073,.095,coat);
    }
    beam(car,q(0,-len*.84,floor),q(0,len*.84,floor),r*2,.108,cage?teal:coat);
    if(occupied&&(i!==0||!small)){
      if(cage){
        visitor(car,(f,w,h)=>q(w,f,floor+.06+h),1.48+i*.058,i+3,'bar');
      }else for(const t of [-1,1]){
        visitor(car,(f,w,h)=>q(t*w,t*(len*.697-f),floor+.362+h),small?1.119+i*.062:1.412+i*.078,i*3+t+4,'ride');
      }
    }
    if(occupied){
      const mesh=car.mesh(worksMaterial);
      mesh.name=cage?'Вращающиеся качели':small?'Детские лодочки':'Школьные лодочки';
      mesh.castShadow=true;
      mesh.position.set(...p(u0,0,pivot));
      mesh.rotation.order='YXZ';
      mesh.rotation.y=(90-angle)*tau/360;
      parent.add(mesh);
      // Seat and passenger follow the same rigid suspension. Limit the
      // excursion so the bow stays inside its deck even on the long rack.
      const amplitude=small&&i===0?0:(cage?.37:small?.295:.479)*(.76+.08*(i%4));
      const length=pivot-floor-(cage?.64:.36);
      const speed=Math.sqrt(9.81/length)*(1-amplitude**2/16);
      swings.push(t=>mesh.rotation.x=-amplitude*Math.sin(speed*t+i*2.23+phi));
    }
  }
  for(const s of [-1,1]){
    const z=(v-.12)*s;
    for(const h of [.17,1])beam(b,p(-w,z,deck+h),p(w,z,deck+h),.044,.051,red);
    const bars=Math.floor(w*10.8);
    for(let j=0;j<=bars;j++){
      const u=-w+2*w*j/bars;
      beam(b,p(u,z,deck+.06),p(u,z,deck+1),.024,.026,cage?teal:yellow);
    }
    // The two decks face a narrow gap. Access is from the outer ends.
    if(!cage && (small?s<0:s>0)){
      for(const h of [.16,.58,1])beam(b,p(s*(w+.185),-v+.12,deck+h),p(s*(w+.185),v-.12,deck+h),.051,.04,red);
      for(let j=-3;j<=3;j++)beam(b,p(s*(w+.185),j*(v-.12)/3,deck),p(s*(w+.185),j*(v-.12)/3,deck+1),.054,.052,blue);
      continue;
    }
    const steps=Math.ceil(deck/.15);
    for(let j=0;j<steps;j++){
      const x=s*(w+.42+j*.27);
      beam(b,p(x,-.81,deck*(1-(j+.5)/steps)),p(x,.81,deck*(1-(j+.5)/steps)),.285,.125,wood);
    }
  }
  if(occupied)return time=>swings.forEach(move=>move(time));
}

function sunRide(b,at,collision,parent,T){
  const {at:o,angle,hub:H,radius:r,count:n,width,depth}=layout.sun;
  const p=frame(o,angle,at(...o));
  collision.insert([rectangle(p,-width/2,width/2,-depth/2,depth/2)]);
  enclosure(b,at,o,4.07);
  beam(b,p(-3.3,0,.02),p(3.3,0,.02),2.81,.291,bronze);
  for(const q of [-.865,.865]){
    for(const s of [-1.34,1.34]){
      beam(b,p(s,q,.12),p(0,q,H),.144,.16,blue);
      beam(b,p(s,q-.16,.22),p(s,q+.16,.22),.33,.14,aluminium);
    }
    beam(b,p(-1.23,q,.46),p(1.23,q,.46),.105,.09,blue);
  }
  for(let j=0;j<2;j++)beam(b,p(-1.07,-1.51-.28*j,.15-.105*j),p(1.07,-1.51-.28*j,.15-.105*j),.29,.14,wood);
  pipe(b,[p(0,-1.004,H),p(0,1.004,H)],.186,red,16,true);
  for(const side of [-1,1]){
    const f=(x,y,d)=>p(x*side,side*d,H+y);
    pipe(b,[f(0,0,.98),f(0,0,1.064)],.429,yellow,28,true);
    for(let i=0;i<14;i++){
      const a=i*tau/14;
      const tip=(a,r)=>f(Math.cos(a)*r,Math.sin(a)*r,1.041);
      b.face(tip(a-.183,.411),tip(a+.183,.411),tip(a,.58),yellow);
    }
    for(const s of [-1,1]){
      pipe(b,[f(.15*s,.062,1.061),f(.15*s,.062,1.083)],.05,dark,12,true);
      pipe(b,[f(.069*s,.145,1.08),f(.17*s,.176,1.08),f(.226*s,.153,1.08)],.016,dark,6);
    }
    pipe(b,[-2,-1,0,1,2].map(i=>f(.109*i,.03*i*i-.19,1.081)),.024,red,6);
  }
  const moving=Boolean(parent),arms=moving?new T():b;
  const point=moving?(x,z,y)=>[x,y,z]:(x,z,y)=>p(x,z,H+y);
  const cars=[],out=moving?new THREE.Group():null;
  if(moving){
    out.name='Солнышко · шесть подвесных кабинок';
    out.position.set(...p(0,0,H));out.rotation.y=(90-angle)*tau/360;parent.add(out);
  }
  const show=batch=>{const m=batch.mesh(worksMaterial);m.castShadow=true;out.add(m);return m;};
  for(let i=0;i<n;i++){
    const a=i*tau/n,s=r*Math.sin(a),h=r*Math.cos(a),tone=[red,teal,yellow,sky][i%4];
    for(const t of [-1,1])beam(arms,point(0,t*.672,0),point(s,t*.672,h),.135,.14,i%2?red:yellow);
    pipe(arms,[point(s,-.726,h),point(s,.726,h)],.059,aluminium,8,true);
    const car=moving?new T():b,q=moving?(x,z,y)=>[x,y,z]:(x,z,y)=>point(x+s,z,y+h);
    beam(car,q(-.632,0,-.825),q(.632,0,-.825),1.067,.132,tone);
    for(const side of [-1,1]){
      const t=.511*side;
      beam(car,q(-.64,t,-.674),q(.64,t,-.674),.08,.31,tone);
      beam(car,q(.536*side,0,-.66),q(.64*side,0,-.25),1.013,.08,tone);
      beam(car,q(.585*side,0,-.592),q(.275*side,0,-.592),.91,.075,wood);
      for(const k of [-1,1])beam(car,q(.081*k,t,0),q(.46*k,t,-.659),.052,.055,cream);
      beam(car,q(-.483,t,-.381),q(.483,t,-.381),.034,.041,cream);
    }
    if(moving){
      if(i!==2)visitor(car,(f,w,h)=>q(-.426+f,w,-.55+h),1.08+.06*(i%3),i+3,'ride');
      cars.push(show(car));
    }
  }
  if(!moving)return;
  const rotor=show(arms);
  return t=>{
    const a=t*.216;rotor.rotation.z=a;
    cars.forEach((m,i)=>{const phi=i*tau/n-a;m.position.set(r*Math.sin(phi),r*Math.cos(phi),0);});
  };
}

function summerStage(b,group,at,collision,site){
  const o=site.buildings.find(q=>q.id==='229884006').outline;
  collision.insert([o]);
  const f=outer(o,3,88.44),w=f.length,p=f.point;
  const box=(s,t,h,k,l,r,color)=>block(b,f,s,t,h,k,l,r,color);
  box(0,w,-1.15,.74,-7.9,.7,bronze);
  box(0,w,.74,.86,-7.9,.74,wood);
  for(let i=0;i<4;i++)box(2.6,w-2.6,.03,.215*(i+1),.69,.72+.36*(4-i),wood);
  box(0,w,.85,4.62,-7.89,-7.68,dark);
  box(.48,w-.48,1.01,4.5,-7.68,-7.58,c('#405d6a'));
  for(const x of [.05,w-.27]){
    box(x,x+.23,.86,4.66,-7.89,-.54,cream);
    for(let z=-7.8;z<=-.5;z+=.29)box(x-.068,x+.29,.87,4.56,z,z+.083,wood);
  }
  const center=w/2;
  const profile=u=>4.59+1.64*(1-Math.abs((u-center)/(center+.61)));
  for(const x of [-.61,w+.61]){
    b.quad(p(x,4.59,1.38),p(center,6.23,1.38),p(center,6.23,-8.32),p(x,4.59,-8.32),canvas);
    for(const z of [-8.3,-4.05,1.33])beam(b,p(x,4.57,z),p(center,6.2,z),.16,.19,cream);
    b.face(p(x,4.56,-7.83),p(center,6.2,-7.83),p(center,4.56,-7.83),canvas);
  }
  for(let x=0;x<w;x+=.23)box(x,x+.125,4.56,profile(x),.4,.53,wood);
  box(-.12,w+.12,4.44,4.64,.3,.64,bronze);
  for(const u of [.36,w-.36]){
    for(const q of [-.12,.16])beam(b,p(u,.85,q),p(u,4.57,q),.115,.11,bronze);
    for(let i=0;i<7;i++)beam(b,p(u,.85+i*.51,-.12),p(u,1.36+i*.51,.16),.06,.06,wood);
    for(const h of [.88,1.64]){
      box(u-.35,u+.35,h,h+.73,.16,.793,dark);
      pipe(b,[p(u,h+.365,.8),p(u,h+.365,.84)],.221,ink,14,true);
    }
  }
  for(let i=0;i<8;i++){
    const u=1+i*(w-2)/7;
    pipe(b,[p(u,4.5,.18),p(u,4.17,.43)],.108,dark,9,true);
    pipe(b,[p(u,4.161,.437),p(u,4.138,.463)],.087,[red,yellow,teal,blue][i%4],9,true);
  }
  label(group,f,w/2,2.95,-7.548,'ПАРК  «ЕРМАК»',6.1,1.12,'#395965');
  for(const r of [11.8,13.24]){
    const ring=spin(975.52,3445.8,r,64).map(([x,z])=>[x,at(x,z)+.09,z]);
    ring.forEach((a,i)=>beam(b,a,ring[(i+1)%ring.length],.122,.026,cream));
  }
}


function boatHouse(b,g,o,collision){
  const y=81.57,w=o[1][0]-o[0][0];
  collision.insert([o]);
  const faces=o.map((_,i)=>outer(o,i,y));
  faces.forEach((f,i)=>{
    const n=i%2?4:10,k=f.length/n;
    block(b,f,-.025,f.length+.025,-.18,3.02,-.19,0,wood);
    block(b,f,-.12,f.length+.12,2.88,3.08,-.08,.143,cream);
    block(b,f,-.12,f.length+.12,.008,.156,-.08,.143,bronze);
    for(let j=0;j<n;j++){
      const u=(j+.5)*k;
      if((i===0&&j===7)||(i===1&&j===2)||(i===2&&j===5)){
        doorAt(b,f,u,.09,k-.24,2.57,.11,white,ink);
        plane(b,f,u-k*.31,u+k*.31,.52,2.41,.174,c('#536e79'));
        block(b,f,u-.031,u+.031,.22,2.55,.17,.215,white);
        continue;
      }
      if(i===0&&j<4||i===3&&j>1){
        for(let t=0;t<10;t++)plane(b,f,j*k,j*k+k,.187+.27*t,.206+.27*t,.015,bronze);
        if(i===0&&j===2)windowAt(b,f,u,.87,k-.13,1.47,.055,white,ink);
        continue;
      }
      windowAt(b,f,u,.167,k-.165,2.55,.073,white,[c('#5c7885'),c('#456570'),c('#587178')][j%3],{panes:1,clearTop:true});
      block(b,f,u-k*.44,u+k*.44,2.27,2.32,.075,.131,white);
      block(b,f,u-k*.44,u+k*.44,.81,.849,.075,.131,white);
    }
  });
  const p=faces[0].point;
  for(const d of [-8.03,.53]){
    b.quad(p(-.49,3.06,d),p(w+.49,3.06,d),p(w+.49,4.37,-3.75),p(-.49,4.37,-3.75),c('#c6b88e'));
    for(let s=-.45;s<=w+.45;s+=.58)beam(b,p(s,3.06,d),p(s,4.37,-3.75),.042,.043,canvas);
    beam(b,p(-.49,3.07,d),p(w+.49,3.07,d),.114,.135,white);
  }
  for(const u of [0,w]){
    b.face(p(u,3.033,0),p(u,4.37,-3.75),p(u,3.033,-7.5),wood);
    for(const d of [-8.03,.53])beam(b,p(u,3.08,d),p(u,4.37,-3.75),.14,.17,cream);
  }
  for(const i of [0,2]){
    const f=faces[i],u=i?w*.47:w*.26;
    block(b,f,u-3.77,u+3.77,2.77,3.46,.21,.48,bronze);
    label(g,f,u,3.11,.5,'ЛОДОЧНАЯ  СТАНЦИЯ',7.46,.644,'#22706b');
  }
  const q=quay.point;
  for(const [s,t,v] of [[0,22.56,7.6],[26.23,26.6,7.6],[0,2.39,-7.6]])railing(b,[q(s,v),q(t,v)],bronze);
  for(const s of [.09,26.51])railing(b,[q(s,-6.72),q(s,7.6)],bronze);
  for(const v of [-1.69,1.69])railing(b,[ramp.point(0,v),ramp.point(7,v)],bronze);
  for(const [u,v] of [[4.7,4.22],[11.3,4.22],[17.64,4.22]]){
    const [x,Y,z]=q(u,v);
    shell(b,x,z,Y,Y+.79,.094,.082,bronze,7);
    disc(b,x,z,Y+.79,.75,cream,16);
    for(const d of [-1.13,1.13])seat(b,(a,e,h)=>q(u+a,v+e*Math.sign(d),h),0,-Math.abs(d),.43,white);
    beam(b,q(u,v,0),q(u,v,2.95),.072,.07,white);
    for(let i=0;i<12;i++){
      const p=a=>q(u+1.75*Math.cos(a),v+1.75*Math.sin(a),2.27);
      b.face(p(i*tau/12),p((i+1)*tau/12),q(u,v,2.96),i%2?cream:c('#a07159'));
    }
    for(const s of [-.38,.38])for(const t of [-1.13,1.13])beam(b,q(u+s,v+t,0),q(u+s,v+t,.46),.059,.052,white);
  }
}

function vessel(b,o,angle,tone,pedals){
  const p=frame(o,angle,water);
  const hull=(q,w)=>{
    const profiles=[[-1.56,.06,.316],[-1.19,.93,.29],[.66,1,.25],[1.28,.69,.38],[1.68,.05,.54]];
    const edge=([s,r,h],sgn,t)=>p(s,q+sgn*w*r*(t?1:.69),t?h:-.1);
    for(let i=1;i<profiles.length;i++){
      const a=profiles[i-1],z=profiles[i];
      for(const sign of [-1,1]){
        b.quad(edge(a,sign,0),edge(z,sign,0),edge(z,sign,1),edge(a,sign,1),pedals?white:tone);
        beam(b,edge(a,sign,1),edge(z,sign,1),.082,.085,pedals?tone:white);
      }
      b.quad(edge(a,-1,1),edge(a,1,1),edge(z,1,1),edge(z,-1,1),pedals?tone:aluminium);
    }
  };
  if(pedals){
    for(const q of [-.68,.68])hull(q,.278);
    beam(b,p(-1.15,0,.32),p(.94,0,.32),1.64,.13,white);
    for(const u of [-.439,.439]){
      seat(b,(s,q,h)=>p(q,s,h),u,-.43,.51,tone,.77);
      beam(b,p(.1,u,.5),p(.65,u,.43),.62,.212,tone);
      beam(b,p(-.48,u,.46),p(-.77,u,.95),.746,.183,tone);
    }
    pipe(b,[p(.08,0,.49),p(-.09,0,.85)],.034,dark,6);
    beam(b,p(-.09,-.225,.86),p(-.09,.225,.86),.052,.054,dark);
  }else{
    hull(0,.685);
    for(const s of [-.87,.04,.84])beam(b,p(s,-.536,.38),p(s,.536,.38),.29,.073,wood);
    for(const q of [-.42,.42])beam(b,p(-1.2,q,.44),p(1.03,q,.44),.067,.06,bronze);
  }
}


function ticketOffice(b,g,at,collision){
  const o=[892.92,3367.25],p=frame(o,14,at(...o)),ring=rectangle(p,-2.1,2.1,-1.48,1.48);
  collision.insert([ring]);
  ring.forEach((_,i)=>{
    const f=outer(ring,i,p(0,0,0)[1]);
    block(b,f,0,f.length,-.44,2.91,-.12,0,wood);
    for(let j=0;j<13;j++)block(b,f,-.03,f.length+.03,.14+j*.211,.18+j*.211,0,.023,bronze);
    if(i===2){
      for(const u of [1.19,3.01])windowAt(b,f,u,.92,1.53,1.18,.064,white,ink);
      block(b,f,.22,4.03,.87,.947,.03,.37,cream);
      label(g,f,2.1,2.51,.073,'КАССА',3.22,.584,'#a3292e');
    }
    if(i===1)doorAt(b,f,1.47,.18,.91,2.21,.044,cream,dark);
  });
  for(const q of [-1.96,1.96]){
    b.quad(p(-2.43,q,2.88),p(2.43,q,2.88),p(2.43,0,3.65),p(-2.43,0,3.65),c('#933d34'));
    beam(b,p(-2.43,q,2.88),p(2.43,q,2.88),.11,.122,cream);
  }
  for(const x of [-2.1,2.1])b.face(p(x,-1.5,2.88),p(x,1.5,2.88),p(x,0,3.65),cream);
}
function guide(b,g,at,o,angle,titles){
  const p=frame(o,angle,at(...o));
  beam(b,p(0,0,0),p(0,0,3.22),.094,.09,dark);
  titles.forEach(([t,s],i)=>{
    const f=wallFrame(xz(p(s*.36-1.02,0,0)),xz(p(s*.36+1.02,0,0)),at(...o));
    const y=2.95-i*.405;
    block(b,f,0,2.04,y-.174,y+.174,.055,.14,i%2?teal:blue);
    label(g,f,1.02,y,.15,(s===1?'← ':'')+t+(s===-1?' →':''),2.04,.341,i%2?'#247c7c':'#29558e');
  });
}
export function ermak(b,detail,g,at,collision,site,furniture){
  for(const {at:o,angle} of site.parkGates){
    const p=frame(o,angle,0);
    for(const [a,z] of [[-2.2,2.2],[-15.76,-4.13],[4.13,15.76]])collision.insert([rectangle(p,a,z,-.14,.14)]);
  }
  for(const ride of site.parkFeatures.roundabouts)carousel(b,at,collision,ride);
  for(const rack of [layout.school,layout.junior,layout.cages])boatSwings(b,at,collision,rack);
  sunRide(b,at,collision);
  ticketOffice(b,g,at,collision);
  guide(b,g,at,[908,3359],90,[['Аттракционы',-1],['Пруд',-1],['Сцена',1]]);
  guide(b,g,at,[919.4,3380.1],11,[['Сцена',1],['Выход',-1]]);
  guide(b,g,at,[912.3,3463.4],275,[['Лодочная',-1],['Мост',1]]);
  summerStage(b,g,at,collision,site);
  for(const d of parkDecks)boards(b,d);
  boatHouse(b,g,site.buildings.find(q=>q.id==='park-boat').outline,collision);
  for(const side of [-5.49,5.49])railing(b,[yoga.point(15.6,side),yoga.point(26.12,side)],bronze);
  railing(b,[yoga.point(26.12,-5.49),yoga.point(26.12,5.49)],bronze);
  for(const [i,x] of [931,932.92,934.79,936.57,939.19,941.54,943.86,946.15,948.55].entries()){
    vessel(b,[x,3492.89],180+i%3*3,[sky,teal,green,blue,yellow,red,blue,red,red][i],i>=4);
    beam(b,[x,81.32,3491.38],[x,81.16,3490.77],.03,.03,dark);
  }
  vessel(b,[896,3525],255,sky,false);
  vessel(b,[961,3524],46,red,true);
  for(const [x,z,angle] of [[945,3385,0],[922,3376,9],[882.5,3370.6,91],[860,3384.8,92],[857,3411,167],[896,3429,15],
    [982,3432,120],[985,3433,120],[965,3435,45],[962,3438,45],[961,3450,338],[967,3459,306],[947,3465,92]]){
    furniture(b,at,['plaza-bench',x,z,angle]);
  }
  detail.add([931,81,3487],batch=>{
    // Narrow reed beds along the actual shoreline, leaving the jetty clear.
    const shore=site.pond.outline;
    shore.forEach((a,i)=>{
      const t=shore[(i+1)%shore.length];
      if((a[0]<953&&a[1]<3490)||(a[1]>3593&&a[1]<3630&&a[0]<895)||i%3===0)return;
      for(let j=0;j<64;j++){
        const [x,z]=blend(a,t,.14+.58*(j*23%67)/67);
        const X=x+Math.sin(11*j)*.79,Z=z+Math.cos(14*j)*.73;
        if(at(X,Z)>81.04)continue;
        const h=.33+.72*((j*17+i)%57)/57;
        beam(batch,[X,water-.42,Z],[X+.132*Math.cos(j),water+h,Z+.15*Math.sin(j)],.035,.041,j%3?c('#778340'):c('#a09b50'));
      }
    });
  });
}

