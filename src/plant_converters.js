// Duplex works. The three 22 t bottom-blown converters share the 450 t
// mixer. One unit is being relined. Positions within the hall are inferred.
import {duplex,converters,floor,clamp,mix,smooth,ramp,hotTrack,mixerS,taps} from './plant_melt_plan.js';
import {tools,group,boxBlock,jet,freeJet,shower,bloom,iron,rail,steel,mill,rust,zinc,slab,pale,green,dark,oil,coke,brick,ochre,signal,copper,glass,light,white,molten,fire,slag,tau} from './plant_metal_art.js';
import {bath} from './plant_melt_surface.js';
import {liftingPot,pot,bridge,suspension,tipHoist} from './plant_metal_lifting.js';
import shopData from './plant_shops.json';

const convQ=14.75,convY=7.43,feedQ=8.69,refinedQ=20.25,second=converters[1];
const r22=1.276,h22=1.536,pin22=1.026+h22*.63;
const stage=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const lip=(x,q,pin,tilt,r,h)=>[x,q+r*.912*Math.cos(tilt)+h*.37*Math.sin(tilt),
   pin+h*.37*Math.cos(tilt)-r*.912*Math.sin(tilt)];
const mark=(K,x,q,y,l,w,h,n)=>{
  K.box(x,q,y,l,w,h,signal);
  const pitch=(l-.29)/n;
  for(let j=0;j<n;j++)K.bar([x-l/2+pitch*(j+.25),q+w*.53,y],[x-l/2+pitch*(j+.25)+.245,q+w*.53,y+h],.035,.154,oil);
};
function stand(ctx,x,q,w,d,h,colour=steel) {
  const {K,blocks}=ctx;
  const f=floor(x,q);
  K.box(x,q,f,w+.31,d+.34,.54,slab);
  K.box(x,q,f+.53,w+.12,d+.17,.12,oil);
  K.box(x,q,f+.65,w,d,h-f-.65,colour);
  for(const k of [-1,1])for(const e of [-1,1]){
    K.box(x+k*w*.47,q+e*d*.47,.75,.14,.14,h-.77,iron);
    K.rod(x+k*(w*.5+.074),q+e*d*.486,.65,.065,.145,zinc,.062,6);
  }
  K.box(x,q,h-.15,w+.15,d+.14,.22,iron);
  boxBlock(blocks,x,q,w+.34,d+.36,f,h-f);
}
// Receiving end. Leave a real opening in the top sector of the barrel.
// Segmented saddles, roller beds and banding sit outside the refractory wall.
// Weighing is listed by the works before charging the mixer. The
// platform and a dial beside the weigh cabin are a siting hypothesis.
// Movement only, without an unverified value for the tare of the car.
function weighDial(ctx) {
  const {K,blocks,T,actors,m,root}=ctx;
  const {box,bar,drum,tube}=K;
  const x=104.493,v=-7.961,H=1.966;
  box(x-.04,v,-.041,.684,1.069,.18,slab);
  box(x-.04,v,.118,.419,.577,1.359,green);
  box(x-.041,v,1.386,.527,1.035,.117,steel);
  boxBlock(blocks,x-.04,v,.745,1.049,-.05,2.68);
  tube([[x,v,.418],[x,-7.206,.418],[x,-6.786,.178],[x,-6.463,.178],[x,-6.463,-.06]],.041,iron,7);
  tube([[x-.138,v,1.24],[x-.39,v,1.24],[x-.59,v-.21,.672],[x-.59,-8.99,.672]],.053,iron,7);
  drum([x-.279,v,H],[x+.18,v,H],.574,green,32);
  drum([x+.181,v,H],[x+.234,v,H],.546,rail,32);
  drum([x+.233,v,H],[x+.252,v,H],.489,0xd5cca8,32);
  for(let i=0;i<=40;i++){
    const a=(i-20)*.108;
    const p=r=>[x+.262,v+r*Math.sin(a),H+r*Math.cos(a)];
    bar(p(.457),p(i%5?.414:.349),.016,i%5?.014:.039,dark);
  }
  const hand=group(root,'Показание весов',x+.292,v,H);
  const N=tools(T,hand,m);
  N.box(0,0,-.104,.027,.033,.527,0x922c1a);
  N.drum([-.024,0,0],[.049,0,0],.057,oil,10);
  N.finish('Стрелка');
  actors.push(t=>{
    const cart=stage(t,108.89,112.06,181.93,185.11);
    const pot=stage(t,109.17,112.13,120.03,120.66)+stage(t,173.25,174,181.91,184.93);
    const metal=stage(t,109.24,112.21,120.03,120.66);
    const settle=t>=112.21&&t<116?.096*Math.exp(-2.03*(t-112.21))*Math.sin((t-112.21)*9.77):0;
    hand.rotation.x=2.16-.542*cart-.778*pot-2.508*metal-settle;
  });
}
function mixer(ctx) {
  weighDial(ctx);
  const {K,blocks,actors,m,root}=ctx;
  const {drum,tube,box,bar,face,rod,disk,fence,girder,stair}=K;
  const x=mixerS,q=1.67,y=5.58,R=3.03,a=x-5.27,b=x+5.27;
  const p=(s,k,d=0)=>[s,q+Math.sin(k)*(R+d),y+Math.cos(k)*(R+d)];
  for(let j=0;j<40;j++){
    const alpha=tau*j/40,beta=tau*(j+1)/40;
    const spans=j<3||j>36?[[a,x-1.34],[x+1.34,b]]:[[a,b]];
    for(const [u,v] of spans){
      face(p(u,alpha),p(v,alpha),p(v,beta),p(u,beta),j%3?0x6a5846:0x766453);
      if(j%3===0)bar(p(u,alpha,.045),p(v,alpha,.045),.068,.084,iron);
    }
  }
  for(const k of [-1,1]){
    const e=x+k*5.24;
    drum([e,q,y],[e+k*.14,q,y],R+.025,iron,32);
    drum([e+k*.13,q,y],[e+k*.29,q,y],R-.26,slab,32);
    for(let i=0;i<24;i++){
      const v=tau*i/24;
      drum(p(e+k*.152,v,-.094),p(e+k*.24,v,-.094),.067,zinc,6);
    }
    for(const d of [1.57,3.45,4.95]){
      const s=x+k*d;drum([s-.122,q,y],[s+.122,q,y],R+.147,d===3.45?rail:dark,34,false);
    }
    const s=x+k*3.45;
    for(const j of [-1,1]){
      stand(ctx,s,q+j*1.863,1.01,1.46,2.35,green);
      drum([s-.62,q+j*1.862,2.42],[s+.62,q+j*1.862,2.42],.511,steel,16);
      drum([s-.71,q+j*1.862,2.42],[s+.71,q+j*1.862,2.42],.231,rail,12);
    }
    drum([e+.2*k,q,y],[e+1.26*k,q,y],.83,iron,16);
    tube([[e+k*1.14,q,y],[e+k*1.42,q,y],[e+k*1.96,q+.22,y-.38],[e+k*1.96,3.43,.49]],.207,copper,10);
    if(k===1)for(let j=0;j<3;j++)drum([a,q-2.768,y+1.17+j*.276],[b,q-2.768,y+1.17+j*.276],.062,j?copper:steel);
  }
  for(let j=0;j<32;j++) {
    const p=(i,r,y)=>[x+Math.cos(tau*i/32)*r,q+Math.sin(tau*i/32)*r,y];
    face(p(j,1.1,8.21),p(j+1,1.1,8.21),p(j+1,1.69,9.17),p(j,1.69,9.17),j%4?iron:steel);
    face(p(j,1,8.21),p(j+1,1,8.21),p(j+1,1.53,9.172),p(j,1.53,9.172),slab);
    face(p(j,1.696,9.17),p(j+1,1.696,9.17),p(j+1,1.524,9.174),p(j,1.524,9.174),pale);
  }
  disk(x,q,8.23,1.07,fire);
  // Side outlet with a lined trough. The nozzle ends above the smaller car.
  const out=101.5;
  const V=(u,d,y)=>[out+u,d,y];
  for(const k of [-1,1]){
    bar(V(k*.49,4.07,4.94),V(k*.49,8.12,4.23),.25,.68,iron);
    bar(V(k*.37,4.07,5.17),V(k*.37,8.12,4.46),.124,.25,slab);
    bar(V(k*.44,4.38,2.96),V(k*.44,7.06,4.11),.136,.19,steel);
  }
  bar(V(0,4.01,4.59),V(0,8.12,3.88),1.14,.24,iron);
  bar(V(0,4.04,4.78),V(0,8.12,4.089),.76,.15,coke);
  const path=jet(root,'Миксер · сливной жёлоб',.206,molten);
  const stream=freeJet(root,'Из миксера в 22-тонный ковш',.116,white);
  const sparks=shower(root,'Заливка чугуна',42,.56);
  const warm=bloom(root,'Слив из миксера',[[out,8.25,3.6,3.2],[x,q,9.27,2.83]]);
  boxBlock(blocks,x,q,10.84,5.79,-.5,9.65);
  box(104.63,5.59,3.24,4.38,1.81,.24,steel);
  for(const s of [102.61,106.61]){
    stand(ctx,s,5.81,.39,.47,3.28);
    if(s<104)fence([s,4.93,3.48],[s,6.39,3.48],ochre);
  }
  fence([102.61,6.39,3.48],[106.61,6.39,3.48],ochre);
  fence([102.61,4.83,3.48],[106.61,4.83,3.48],ochre);
  ctx.terrace(102.44,106.82,5.59,3.48,1.81);
  stair([112.62,5.6,floor(112.62,5.6)],[106.82,5.6,3.48],1.13);
  boxBlock(blocks,109.48,5.6,5.54,1.19);
  // Rail scale flush with the track, with a recessed inspection trench.
  for(const k of [-1,1]){
    box(x,hotTrack+k*1.324,-.058,10.6,.71,.069,steel);
    for(let i=0;i<=12;i++)box(x-5.06+i*.843,hotTrack+k*1.324,.01,.063,.62,.024,oil);
    box(x+5.44*k,hotTrack,-.041,.125,3.6,.041,ochre);
  }
  box(101.6,-10.52,-.04,6.1,3.12,1.16,green);
  box(101.6,-10.52,1.11,6.03,3.06,1.48,glass);
  for(const k of [-1,1])for(let i=0;i<7;i++)box(98.62+.996*i,-10.52+k*1.548,1.1,.086,.115,1.5,rail);
  box(101.6,-10.52,2.59,6.42,3.51,.242,slab);
  boxBlock(blocks,101.6,-10.52,6.2,3.23);
  actors.push(t=>{
    const input=stage(t,135.96,137,146,147.6);
    const rate=stage(t,140,142,150,151);
    path(V(0,4.5,4.86),V(0,8.12,4.201),rate);
    stream(V(0,8.12,4.201),V(0,feedQ,1.15+1.31*smooth(t,140,151)),rate,t);
    sparks(t,V(0,feedQ,1.15+1.31*smooth(t,140,151)),rate,t);
    warm(Math.max(input,rate)*.84);
    m.userData.spots[0].set(x,9.31,q,input*7.24);
    m.userData.spots[1].set(out,3.4,feedQ,rate*5.4);
  });
}


// The rotation is about the hollow horizontal trunnions. Air enters from
// the stationary side through the axle and rotates with the wind box.
function converter(ctx,x,index){
  const {K,blocks,T,root,m,actors}=ctx;
  const {box,bar,rod,drum,tube,face,fence,stair}=K;
  const q=convQ,y=convY,spare=index===2;
  const o=group(root,spare?'Конвертер без днища · ремонт':'Бессемеровский конвертер · 22 т',x,q,y);
  const B=tools(T,o,m);
  const profile=[[-2.84,1.31],[-2.38,1.81],[-1.67,2.115],[.809,2.18],[1.29,2.044],[2.51,1.35],[3.08,1.09],[3.66,1.056]];
  for(let j=1;j<profile.length;j++){
    const [h,r]=profile[j-1],[v,b]=profile[j];
    B.rod(0,0,h,r,v-h,j===3?0x67493a:0x66594d,b,24,false);
    B.rod(0,0,h,r-.18,v-h,j<6?coke:slab,b-.18,24,false);
  }
  for(const [h,r,d] of [[-2.84,1.46,.23],[-1.74,2.17,.114],[-.54,2.25,.19],
       [.12,2.33,.32],[.72,2.26,.136],[1.29,2.12,.118],[3.48,1.18,.195]]){
    B.rod(0,0,h,r,d,h===.12?green:iron,r,24,false);
  }
  for(let j=0;j<24;j++){
    const at=(j,r,h)=>[r*Math.cos(tau*j/24),r*Math.sin(tau*j/24),h];
    B.face(at(j,1.18,3.67),at(j+1,1.18,3.67),at(j+1,.88,3.67),at(j,.88,3.67),j%4?slab:pale);
    if(j%2===1)B.bar(at(j,2.17,-1.692),at(j,2.23,.753),.078,.09,steel);
    B.drum(at(j,2.36,.28),at(j,2.404,.28),.063,rail,6);
  }
  if(!spare){
    B.rod(0,0,-3.24,1.38,.41,iron,1.39,22);
    B.rod(0,0,-3.37,1.196,.14,oil,1.396,22);
    B.disk(0,0,-2.822,1.137,coke,24);
    B.tube([[-2.59,0,.04],[-2.54,0,-2.52],[-2.1,0,-3.18],[-1.24,0,-3.18]],.184,steel,11);
    for(let j=0;j<10;j++)B.rod(1.21*Math.cos(j*tau/10),1.21*Math.sin(j*tau/10),-3.34,.106,.11,rail,.093,6);
  }
  for(const k of [-1,1]){
    const s=x+k*3.347;
    stand(ctx,s,q,1.06,2.98,6.85,0x4a4a41);
    box(s,q,6.85,1.38,1.82,1.052,green);
    B.drum([k*1.96,0,0],[k*3.9,0,0],.453,rail,14);
    drum([s-.552,q,y],[s+.552,q,y],.721,steel,18);
    for(const j of [-1,1]){
      bar([s,q+j*2.5,.64],[s,q+j*1.21,6.33],.324,.371,steel);
      box(s,q+j*2.22,0,1.24,1.32,.748,slab);
      boxBlock(blocks,s,q+j*2.19,1.27,1.44);
    }
    box(s,q,5.29,2.18,5.34,.184,steel);
    fence([s+k*.977,q-2.65,5.47],[s+k*.977,q+2.65,5.47],ochre);
    for(let j=0;j<7;j++)box(s,q-2.62,5.48+j*.263,1.86,.076,.087,iron);
    for(const a of [-.93,.93])box(s+a,q-2.62,5.49,.073,.077,1.68,zinc);
  }
  // Gear ring, motor and a bottom-air line. No oxygen lance at the mouth.
  B.drum([3.71,0,0],[4.35,0,0],1.416,dark,28);
  B.drum([4.32,0,0],[4.41,0,0],1.205,green,26);
  for(let j=0;j<22;j++){
    const p=r=>[4.119,r*Math.cos(tau*j/22),r*Math.sin(tau*j/22)];
    B.bar(p(1.328),p(1.55),.426,.163,iron);
    if(j%2)B.drum([4.405,p(.87)[1],p(.87)[2]],[4.52,p(.87)[1],p(.87)[2]],.101,steel,7);
  }
  B.finish('Корпус, горловина, венец и воздушная коробка');
  drum([x+3.91,q+1.712,y-.742],[x+5.35,q+1.712,y-.742],.481,mill,14);
  box(x+4.83,q+1.712,5.43,1.49,1.42,.866,green);
  box(x+4.84,q+1.712,0,.59,.86,5.4,steel);
  boxBlock(blocks,x+4.84,q+1.712,.7,1);
  tube([[x-3.91,q,y],[x-4.815,q,y],[x-5.28,q,6.91],[x-5.28,q,3.76],[x-5.28,q+.6,3.21],[x-5.28,17.94,3.21]],.226,iron,12);
  for(const z of [4.5,4.76,6.54])rod(x-5.28,q,z,.319,.105,steel,.319,11,false);
  boxBlock(blocks,x,q,5.41,6.55,-.07,9.3);
  if(spare){
    stand(ctx,x,q,2.96,2.99,2.58,green);
    return;
  }
  const charge=bath(o,profile.map(([h,r])=>[h,r-.18]));
  const spray=shower(root,'Факел продувки',108,1.32);
  const flame=group(root,'Свечение над горловиной',x,q,y+3.39);
  const V=tools(T,flame,m);
  for(let j=0;j<8;j++){
    const a=j/8*tau;
    V.rod(Math.sin(a)*.381,Math.cos(a)*.381,0,.419,1.12+.38*(j%3),j%3?fire:white,.045,8);
  }
  V.finish('Выходящий газ');
  const glow=bloom(root,'Устье',[[x,q,11.486,4.95],[x,q,12.893,5.31]],0xff912e);
  actors.push(t=>{
    // The small residual bath is tipped into the slag bowl only after
    // the metal ladle has cleared the other side of the converter.
    if(index){
      ctx.ironTilt=charge.tip(t,3.24,.38,202,208.24,218,219,225);
      ctx.slagTilt=-charge.tip(t,.38,.009,225,232.92,240.83,241,249);
      const tilt=-.943*stage(t,151,162,178,183)+ctx.ironTilt+ctx.slagTilt;
      const remaining=2.86*stage(t,173.46,178.83,208.24,218)+.38*stage(t,173.46,178.83,232.92,240.83);
      charge.metal.material.color.setHex(t<219?0xffc24a:slag);
      charge.set(remaining,tilt);
    }else charge.set(3.24,0,-2.243);
    const blow=index?stage(t,183,186,199,202):stage(t,115,120,153,156);
    flame.visible=blow>.01;flame.scale.y=blow*(1.21+.23*Math.sin(t*23)+.178*Math.sin(t*12));
    flame.rotation.y=.82*t;
    spray(t,[x,q,11.39],blow);glow(blow);
    if(!index)m.userData.spots[2].set(x,11.17,q,blow*9.1);
    else if(t>182&&t<203)m.userData.spots[3].set(x,11.17,q,blow*9.1);
  });
}


// Branches are snapped to the real endpoints of the outdoor cleaner, rather
// than ending at arbitrary locations on the roof. Duct assignments inferred.
function gas(ctx){
  const {ground,K,blocks}=ctx;
  const {rod,box,face,drum,tube,bar,girder,fence}=K;
  const G=ground.heightAt(duplex.x,duplex.z)-duplex.y;
  const ports=shopData.duplex.roofBranches.map(path=>{
    const [x,q,y]=path.at(-1);return [x-53,q-13,y+G];
  });
  const collar=(s,q,y,r)=>rod(s,q,y,r+.108,.152,steel,r+.108,20,false);
  converters.forEach((x,i)=>{
    const q=convQ,start=12.97, end=16.47, k=[1,3,4][i];
    const f=(j,r,y)=>[x+r*Math.cos(j*tau/24),q+r*Math.sin(j*tau/24),y];
    for(let j=0;j<24;j++){
      const p=(r,y)=>f(j,r,y),d=(r,y)=>f(j+1,r,y);
      face(p(3.08,start),d(3.08,start),d(1.426,end),p(1.426,end),j%4?iron:steel);
      face(p(2.87,start),d(2.87,start),d(1.22,end),p(1.22,end),dark);
      face(p(2.87,start),d(2.87,start),d(3.08,start),p(3.08,start),steel);
      if(j%2===0)bar(p(3.1,start),p(1.45,end),.127,.143,dark);
    }
    collar(x,q,start,3.01);collar(x,q,14.6,2.32);collar(x,q,16.38,1.37);
    const [s,v,h]=ports[k];
    const path=[[x,q,end],[x,q,17.64],[x+.38*(s-x),q+.38*(v-q),19.603],[s,v,22.83],[s,v,h]];
    tube(path,1.427,0x544c44,18,false);
    collar(s,v,23,1.43);collar(s,v,h-.196,1.43);
    for(const sign of [-1,1]){
      const a=x+sign*3.35;
      box(a,q+1.06,7.92,.416,.513,9.39,steel);
      bar([a,q+1.06,10.08],[a,q-1.397,13.63],.228,.206,dark);
      bar([a,q-2.4,13.67],[a,q+2.4,13.67],.268,.273,iron);
      bar([a,q+1.06,17.13],[x+sign*1.2,q,17.13],.226,.194,steel);
    }
    girder([x-3.48,q+2.17,13.67],[x+3.48,q+2.17,13.67],.35,.414,steel);
  });
  // Hood over the transfer side and a secondary bleeder just above the
  // spouts. Neither of these may block the cross-bay ladle path.
  for(const [i,s,q,y,r] of [[0,50.21,17.38,12.64,1.41],[2,77.46,20.48,13.14,1.85]]){
    const [a,v,h]=ports[i];
    rod(s,q,y,r+1.28,2.46,iron,r,20,false);
    collar(s,q,y,r+1.25);
    tube([[s,q,y+2.44],[s,q,y+3.15],[a,v,y+5.76],[a,v,h]],r,steel,16,false);
    collar(a,v,h-.21,r);
    for(const k of [-1,1])bar([s+k*(r+.97),q,y+.3],[s+k*(r+.97),q,18.17],.097,.115,dark);
  }
  drum([56.44,17.94,3.21],[116.23,17.94,3.21],.403,iron,16);
  for(let x=57.5;x<=115.68;x+=5.3){
    drum([x-.064,17.94,3.21],[x+.064,17.94,3.21],.455,steel,16);
    box(x,17.94,0,.156,.164,2.85,steel);
    boxBlock(blocks,x,17.94,.173,.184);
  }
  // Header turns out at the end of the bay toward the blowing plant.
  tube([[116.23,17.94,3.21],[117.41,17.94,3.21],[117.79,17.94,4.38],[117.79,17.94,10.8],[117.79,17.25,11.43],[117.79,5.26,11.43]],.403,iron,16);
  ctx.ports=ports;
}
function transferCar(ctx,x,q,name) {
  const {T,root,m,solids}=ctx;
  const o=group(root,name,x,q,0);
  const k=tools(T,o,m);
  k.box(0,0,.58,4.34,2.18,.417,green);
  k.box(0,0,.961,4.63,2.56,.061,steel);
  for(const j of [-1,1]){
    mark(k,0,1.203*j,.576,4.31,.186,.276,11);
    k.box(1.467*j,0,.985,.26,1.68,.284,dark);
    for(const a of [-1,1])k.bar([j*2.13,a*.71,1.01],[j*1.47,a*.71,1.54],.154,.18,iron);
  }
  for(const s of [-1.52,1.52]){
    for(const j of [-1,1]){
      const q=j*.76;
      k.drum([s,q-.119,.361],[s,q+.119,.361],.361,iron,13);
      k.drum([s,q-.144,.361],[s,q+.144,.361],.275,rail,12);
    }
    k.drum([s,-1.1,.361],[s,1.1,.361],.125,steel,8);
  }
  k.finish('Передаточная тележка');
  solids.push((s,q,y)=>y<2.81&&Math.abs(s-o.position.x)<2.63&&Math.abs(q-o.position.z)<1.75);
  return o;
}
function feed(ctx) {
  const {T,root,m,actors,K}=ctx;
  const x=second, at=101.5;
  const car=transferCar(ctx,at,feedQ,'Чугун из миксера');
  const bowl=liftingPot(T,root,m,'Заливочный ковш · 22 т',r22,h22);
  // A short independent hoist below the extraction trunks. Its hook gear is
  // at the trunnions, never in the middle of the metal.
  const y=15.26;
  for(const a of [-1,1]){
    const s=x+a*2.78;
    stand(ctx,s,6.12,.368,.38,y,iron);
    K.girder([s,6.13,y],[s,13.83,y],.346,.393,steel);
    K.bar([s,6.13,y-2.31],[s,8.11,y-.14],.188,.203,steel);
    K.bar([s,13.83,y],[s+a*.58,15.81,y],.194,.221,iron);
  }
  const rig=group(root,'Подъём ковша у второго конвертера',x,0,y);
  const C=tools(T,rig,m);
  C.box(0,9.4,.09,5.9,2.1,.58,ochre);
  C.drum([-1.4,9.34,1],[1.4,9.34,1],.366,steel,14);
  C.finish('Тельфер');
  const trolley=group(rig,'Канаты');
  const hang=suspension(T,{o:rig,trolley,y},m,r22+.29,2.02);
  const tail=tipHoist(T,trolley,y,m,bowl,r22,h22,true);
  const stream=freeJet(root,'Заливка ванадиевого чугуна',.126,white);
  const spray=shower(root,'Искры над наклонённой горловиной',68,.816);
  const glow=bloom(root,'Заливка в конвертер',[[x,11.64,9.89,4.35]],0xff8d23);
  actors.push(t=>{
    const position=mix(at,x,stage(t,152,162,195,205));
    const lift=stage(t,164,171,186,193),travel=stage(t,170,173,183,185);
    const v=mix(feedQ,10.34,travel),pin=mix(pin22,11.64,lift);
    const flow=stage(t,173.46,174.51,177.93,178.83);
    const level=.013+.886*stage(t,140,151,173.46,178.83);
    car.position.x=position;bowl.o.position.set(position,pin,v);
    const tilt=bowl.pour(t,level,172,173.46,178.83,179.25,182);
    hang(x,v,mix(9.76,pin,stage(t,161,164,193,195)));
    tail(pin,tilt,stage(t,169.28,172,182.07,184.97));
    const ang=-.943*stage(t,151,162,178,183);
    const pt=[x,convQ+Math.sin(ang)*3.51,convY+Math.cos(ang)*3.51];
    stream(lip(x,v,pin,tilt,r22,h22),pt,flow,t);
    spray(t,pt,flow,t);glow(flow);
    if(t<=182)m.userData.spots[3].set(x,pt[2],pt[1],7.9*flow);
  });
  ctx.feed={car,bowl};
}


// The transverse trolley carries a short piece of actual rail, flush at both
// ends. The east crane can take the ladle only after the ferry has stopped.
function ferry(ctx) {
  const {T,root,m,K,actors,solids}=ctx;
  const s=39.32,q=-2.76;
  const ferry=group(root,'Поперечная передача',s,refinedQ,-.02);
  const B=tools(T,ferry,m);
  for(const j of [-1,1]){
    const x=s+1.988*j;
    K.bar([x,q-2.15,-.024],[x,refinedQ+2.33,-.024],.166,.084,rail);
    K.bar([s+3.56*j,q-2.15,-.016],[s+3.56*j,refinedQ+2.33,-.016],.101,.032,signal);
    for(let k=0;k<24;k++)K.box(x,q-1.68+k*1.12,-.042,.62,.162,.029,steel);
    B.box(0,.76*j,-.09,7.24,.114,.11,rail);
    for(const d of [-1,1])B.drum([d*1.988-.11,1.55*j,-.196],[d*1.988+.11,1.55*j,-.196],.217,rail,10);
    B.box(0,2.01*j,-.039,7.2,.296,.246,rust);
  }
  B.box(0,0,-.331,7.24,4.13,.293,steel);
  B.finish('Платформа с рельсами');
  solids.push((x,v,y)=>y<.67&&Math.abs(x-s)<3.77&&Math.abs(v-ferry.position.z)<2.42);
  actors.push(t=>{ferry.position.z=mix(refinedQ,q,stage(t,246,262,332,347))});
  return ferry;
}
function refined(ctx){
  const {T,root,m,K,actors}=ctx;
  const car=transferCar(ctx,second,refinedQ,'Передача полупродукта');
  const platform=ferry(ctx),x0=platform.position.x;
  const S=taps[1],Q=-2.76;
  const bowl=liftingPot(T,root,m,'Полупродукт · в мартен',r22,h22);
  const crane=bridge(T,root,m,'Заливка в мартен',-11.69,11.86,16.62,x0,green,-1);
  const hang=suspension(T,crane,m,r22+.24,2.07,green);
  const tail=tipHoist(T,crane.trolley,crane.y,m,bowl,r22,h22);
  const stream=freeJet(root,'Из конвертера в ковш',.139,white);
  const pour=freeJet(root,'Слив в заливочный жёлоб',.128,white);
  const sparks=shower(root,'Слив полупродукта',76,.69);
  const trough=jet(root,'В завалочное окно мартена',.206,molten);
  const warm=bloom(root,'Полупродукт',[[second,19.89,3.5,4.85]],0xff8f35);
  const hot=bloom(root,'Заливочное окно',[[S,2.2,8.15,4.07],[S,4.75,7.54,5.3]],0xff8928);
  const o=group(root,'Убираемый заливочный жёлоб',S,0,0);
  const B=tools(T,o,m);
  for(const j of [-1,1]){
    const x=j*.455;
    B.bar([x,2.17,8.31],[x,5.51,7.6],.239,.449,iron);
    B.bar([j*.337,2.17,8.31],[j*.337,5.51,7.6],.118,.316,slab);
    B.bar([x,2.43,7.94],[x,2.43,6.31],.129,.153,steel);
    B.bar([x,3.62,7.72],[x,2.43,6.49],.111,.132,steel);
    B.drum([x-.118,2.43,6.198],[x+.118,2.43,6.198],.314,dark);
  }
  B.bar([0,2.21,8.012],[0,5.52,7.315],1.14,.216,steel);
  B.bar([0,2.21,8.16],[0,5.52,7.46],.754,.117,slab);
  B.finish('Жёлоб с огнеупорной футеровкой');
  actors.push(t=>{
    const a=ctx.ironTilt,rate=stage(t,208.24,210,216,218);
    const start=[second,convQ+3.66*Math.sin(a)+.96*Math.cos(a),convY+3.66*Math.cos(a)-.96*Math.sin(a)];
    const w=stage(t,208.24,218,295.14,303.27);
    const target=[second,refinedQ,1.142+1.269*w];
    stream(start,target,rate,t);warm(rate);
    if(t>=203&&t<=241)m.userData.spots[3].set(second,3.91,19.16,8.44*rate);
    const s=mix(second,x0,stage(t,222,242,349,368)),q=platform.position.z;
    car.position.set(s,0,q);
    const x=mix(s,S,stage(t,277,290,311,321));
    const v=mix(q,.25,stage(t,290,293,307,310));
    const pin=mix(pin22,10.94,stage(t,266,276,322,329));
    const tilt=bowl.pour(t,.012+.881*w,293,295.14,303.27,304,307);
    const feeding=stage(t,295.14,296.65,302.1,303.27);
    bowl.o.position.set(x,pin,v);
    hang(mix(x0,x,stage(t,261,266,329,331)),mix(Q,v,stage(t,261,266,329,331)),mix(9.7,pin,stage(t,262,266,329,332)));
    tail(pin,tilt,stage(t,290,293,307,309.87));
    o.position.z=-2.147*(1-stage(t,278,285,311,318));
    pour(lip(x,v,pin,tilt,r22,h22),[S,2.49,8.209],feeding,t);
    trough([S,2.49,8.231],[S,5.53,7.527],feeding);
    sparks(t,t<240?target:[S,2.49,8.292],Math.max(feeding,rate));hot(feeding);
    if(t>241)m.userData.spots[3].set(S,8.34,3.52,7.61*feeding);
  });
  ctx.refined={car,bowl,crane,platform};
}


function bottomShop(ctx){
  const {T,K,blocks,m,root,actors}=ctx;
  const {box,bar,rod,drum,fence,girder}=K;
  // Removable wind boxes, perforated refractory disks and individual tuyères.
  for(let i=0;i<4;i++){
    const x=98+i*5.3,q=26.27;
    box(x,q,-.027,3.74,3.85,.309,slab);
    rod(x,q,.28,1.53,1.08,i===2?rust:green,1.58,24);
    rod(x,q,1.36,1.65,.124,iron,1.65,24);
    rod(x,q,1.48,1.46,.141,slab,1.46,20);
    for(let j=0;j<12;j++){
      const a=tau*j/12,u=Math.cos(a),v=Math.sin(a);
      rod(x+1.56*u,q+1.56*v,1.476,.066,.088,zinc,.066,5);
      rod(x+.96*u,q+.96*v,1.607,.125,i===3?.465:.035,dark,.125,8,false);
      K.disk(x+.96*u,q+.96*v,1.626,.112,coke,8);
    }
    boxBlock(blocks,x,q,3.71,3.8);
  }
  for(let j=0;j<3;j++){
    const x=110.79+j*2.1;
    box(x,10,.028,1.69,5.81,.341,iron);
    for(let n=0;n<5;n++){
      const q=7.84+n*1.08;
      drum([x-.72,q,.92],[x+.72,q,.92],.512,n===2?slab:0x6a5d50,12);
      drum([x-.74,q,.92],[x-.71,q,.92],.325,dark,12);
    }
    boxBlock(blocks,x,10,1.76,5.84);
  }
  const crane=bridge(T,root,m,'Кран смены днищ',6.23,29.65,20.88,108.6,green);
  suspension(T,crane,m,1.34,2.15)(108.6,26.27,5.36);
  for(let i=0;i<3;i++){
    const x=67+i*7.67,q=42.33;
    stand(ctx,x,q,3.61,2.85,1.08,green);
    rod(x,q,1.146,1.457,.526,slab,1.277,18);
    for(let j=0;j<13;j++){
      const k=tau*j/13;
      rod(x+1.052*Math.cos(k),q+1.052*Math.sin(k),1.67,.085,.34,rail,.085,6);
    }
    for(const d of [-1,1])box(x+d*1.943,q,-.016,.34,.413,4.322,steel);
    girder([x-2.11,q,4.36],[x+2.11,q,4.36],.26,.426,green);
    rod(x,q,2.812,.349,1.37,rail,.35,12);
    rod(x,q,2.521,.891,.327,iron,.899,14);
  }
  for(let j=0;j<5;j++){
    const x=60.132+j*5.165,q=33.491;
    box(x,q,0,3.3,2.12,.236,steel);
    for(let k=0;k<5;k++){
      for(let i=0;i<3;i++)box(x-1.074+i*1.08,q,.24+k*.299,1.045,2.02,.282,k%2===0?slab:pale);
    }
    boxBlock(blocks,x,q,3.31,2.17);
  }
  const lane=transferCar(ctx,63.22,feedQ,'Передаточная тележка шлаковой чаши');
  const cup=tools(T,lane,m);
  cup.rod(0,0,1.03,.842,1.38,iron,1.59,22,false);
  cup.rod(0,0,1.16,.778,1.247,slab,1.429,22,false);
  cup.disk(0,0,1.18,.776,coke);
  cup.torus(0,0,2.412,1.518,.165,22);
  for(const k of [-1,1])cup.drum([k*1.18,0,1.93],[k*1.82,0,1.93],.204,steel,12);
  cup.finish('Чаша для ванадиевого шлака');
  const surface=tools(T,lane,m);
  surface.disk(0,0,0,1.24,slag,18);
  const top=surface.finish('Ванадиевый шлак');
  const flow=freeJet(root,'Слив шлака с противоположной стороны',.098,slag);
  const sp=shower(root,'Шлак',29,.52);
  actors.push(t=>{
    const k=stage(t,208,225,246,264);
    lane.position.x=mix(63.22,second,k);
    const a=ctx.slagTilt;
    const pt=[second,convQ+3.66*Math.sin(a)-.96*Math.cos(a),convY+3.66*Math.cos(a)+.96*Math.sin(a)];
    const amount=stage(t,232.92,234.12,239.17,240.83);
    const H=smooth(t,232.92,240.83);
    top.visible=H>.01;
    top.scale.setScalar(.62+.34*H);top.position.y=1.207+.786*H;
    flow(pt,[second,feedQ,top.position.y],amount,t);
    sp(t,[second,feedQ,top.position.y],amount,t);
  });
}
export function convertShop(ctx){
  mixer(ctx);
  converters.forEach((x,i)=>converter(ctx,x,i));
  gas(ctx);feed(ctx);refined(ctx);bottomShop(ctx);
}
