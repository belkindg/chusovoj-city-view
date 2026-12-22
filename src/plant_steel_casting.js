// 4 x 11 two-axle trolleys, each with two eight-place bottom-pouring stools.
// Only the empty formation on the south line moves through the existing gate.
// Dispatch of ingots to the 800 mill is not inferred from these sidings.
import * as THREE from 'three';
import {taps,mix,smooth,ramp,moveRamp,floor,railLevel,duplex} from './plant_melt_plan.js';
import {castingLane,lowerLane,hearthDeck} from './plant_melt_halls.js';
import {pot,liftingPot,bridge,suspension} from './plant_metal_lifting.js';
import {track} from './plant_shops.js';
import {carriage,rollingPose} from './plant_hot_route.js';
import site from './plant_site.json';
import {tools,group,boxBlock,bloom,shower,jet,freeJet,iron,rail,zinc,steel,slab,mill,green,glass,rust,dark,oil,ochre,signal,copper,coke,brick,pale,light,molten,white,fire,tau} from './plant_metal_art.js';

const pitch=5.65,stool=pitch/4,base=5.35,spacing=3.113,spoutQ=16.41;
const startLevel=.656,r=2.024,h=3.64;
const circ=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const stoolX=i=>base+(i-10.5)*pitch/2;
const bottom=1.187,top=bottom+1.646;
const trumpet=top+.364;
const grid=[];
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)grid.push([i*.845,j*.872]);
function trolley(B){
  const {box,bar,rod,drum,face}=B;
  // Wheel flanges sit inside the gauge, two independent axles per car.
  box(0,0,.726,5.34,2.327,.243,iron);
  for(const k of [-1,1]){
    box(0,k*1.188,.471,5.382,.19,.379,green);
    box(k*2.687,0,.558,.348,.182,.156,oil);
    const x=1.742*k;
    drum([x,-1.18,.37],[x,1.18,.37],.124,dark,9);
    for(const j of [-1,1]){
      const q=j*.76;
      drum([x,q-.098,.37],[x,q+.098,.37],.37,steel,13);
      drum([x,q-.128,.37],[x,q+.128,.37],.293,dark,12);
      box(x,j*1.18,.253,.471,.299,.47,iron);
      drum([x,j*1.27,.37],[x,j*1.396,.37],.151,rail,8);
    }
  }
  for(const j of [-1,1]){
    const x=j*stool;
    box(x,0,.94,2.728,2.661,.249,0x574940);
    for(const k of [-1,1])box(x,k*1.324,.99,2.748,.128,.195,steel);
    rod(x,0,1.184,.162,1.7,pale,.161,12);
    rod(x,0,2.881,.162,.311,slab,.35,12,false);
    rod(x,0,2.967,.109,.227,coke,.298,12,false);
    for(const sign of [-1,1])bar([x,.208*sign,2.44],[x,.209*sign,3.09],.069,.084,dark);
    for(const [s,q] of grid){
      const u=x+s;
      // Cast iron case, open hot top and inner taper. One template is
      // instanced for all 44 trolleys, not 704 separate scene objects.
      const side=(k,y,r)=>[u+r*(k===0||k===3?-1:1),q+(k<2?-1:1)*r*1.047,y];
      const ring=(low,high,r1,r2,c)=>{
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          face(side(i,low,r1),side(j,low,r1),side(j,high,r2),side(i,high,r2),c);
        }
      };
      const shade=((q+s)*8|0)%2===0?0x474541:0x5b5147;
      ring(bottom,top,.307,.357,shade);
      ring(bottom+.056,top+.016,.189,.247,coke);
      ring(top,top+.015,.359,.247,rail);
      ring(top-.163,top-.068,.369,.371,iron);
      ring(top+.017,top+.217,.338,.325,slab);
      ring(top+.017,top+.22,.25,.248,0x533b2e);
      ring(top+.218,top+.22,.325,.248,0x998771);
      ring(bottom+.133,bottom+.197,.332,.332,iron);
      box(u,q,top-.594,.798,.135,.141,steel);
    }
  }
}
function trains(ctx){
  const {root,T,m,ground,blocks,actors,solids}=ctx;
  const stock=new THREE.Group(),b=tools(T,stock,m);
  trolley(b);
  const model=b.finish('Изложницы');
  const wagons=new THREE.InstancedMesh(model.geometry,m,44);
  wagons.name='4 состава · 44 тележки · 704 изложницы';
  wagons.frustumCulled=false;root.add(wagons);
  const positions=[];
  const sw=site.tracks.find(e=>e.id==='T14-t11-1-0').points.map(p=>duplex.local(...p));
  for(let x=-44;x<51;x+=2.6)sw.push([x,lowerLane(x)]);
  sw.push([51.364,lowerLane(51.364)]);
  const south=track(sw,null,(_,x,q)=>x>=-45.963?railLevel(x,q):ground.heightAt(...duplex.world(x,q))+.30-duplex.y);
  const lead=south.project([-7,lowerLane(-7)]).s;
  const engine=carriage(T,root,m,'Подача состава из восьмиместных поддонов',true,'tgm');
  const poses=Array.from({length:44},()=>new THREE.Object3D());
  const matrix=new THREE.Matrix4();
  let lastTravel;
  for(let j=0;j<3;j++){
    for(let i=0;i<11;i++){
      const s=[base,12.38,4.1][j]+pitch*(i-5),q=[castingLane(s),37.59,58.365][j];
      const y=railLevel(s,q);
      const a=poses[j*11+i];
      a.rotation.y=j===0?Math.atan(.0095):0;
      a.rotation.z=s<35?(j===2?.00372:.00894):0;
      a.position.set(s,y,q);a.updateMatrix();
      wagons.setMatrixAt(j*11+i,a.matrix);
      boxBlock(blocks,s,q,5.60,2.809,y,3.271);
      positions.push([s,q,y]);
    }
  }
  actors.push(t=>{
    const travel=lead-85*(1-moveRamp(t,317,383));
    if(travel===lastTravel)return;
    lastTravel=travel;
    for(let i=0;i<11;i++){
      const a=poses[33+i];
      rollingPose(a,south,travel+pitch*(i-5),1.742);a.updateMatrix();
      wagons.setMatrixAt(33+i,a.matrix);
    }
    engine.update(south,travel+pitch*5.5+6.325+.42);
    engine.root.updateMatrix();
    wagons.instanceMatrix.needsUpdate=true;
  });
  solids.push((s,q,y)=>{
    if(y>4.43||q<21)return false;
    if(engine.intersects(s,q,y))return true;
    for(let k=33;k<44;k++){
      const a=poses[k],dx=s-a.position.x,dz=q-a.position.z,e=a.matrix.elements;
      if(Math.abs(dx*e[0]+dz*e[2])<3.15&&Math.abs(dx*e[8]+dz*e[10])<1.698)return true;
    }
    return false;
  });
  ctx.stock={wagons,lead,south,poses,engine,positions};
}
// Aprons, refractories, water pipes, a dual steel runner, ladle stands.
function tapBack(ctx,x,i){
  const {K,T,m,blocks,root,actors}=ctx;
  const {box,bar,rod,drum,tube,fence,girder,face,stair}=K;
  const H=hearthDeck;
  const fork=[x,13.94,7.069],hole=[x,12.144,7.528];
  const back=[x,12.44,7.422];
  for(const s of [-1,1]){
    const a=x+6.97*s;
    box(a,13.39,H-.31,8.427,2.11,.337,green);
    box(a,14.39,H-.63,8.503,.198,.664,iron);
    fence([a-4.11,14.31,H+.03],[a+4.11,14.31,H+.03],ochre);
    box(a,12.469,H,8.67,.314,4.757,0x565143);
    for(let j=0;j<6;j++){
      const b=a+(j-2.5)*1.429;
      box(b,12.718,H,.17,.424,4.91,steel);
      tube([[b,12.78,H+1.063],[b,12.89,H+3.68],[b,13.036,H+3.896],[b+.418,13.13,H+4.124]],
        .082,j%2?rail:iron,7);
      drum([b,12.794,H+2.14],[b,13.116,H+2.14],.207,iron,10);
      box(b,12.884,H+.396,.833,.246,.858,dark);
      bar([b,12.29,3.869],[b,14.25,H-.426],.132,.279,steel);
    }
    // Short access bays and cooling lines beneath the rear gallery.
    // Keep the two central runners and both ladle stands clear.
    const sole=floor(a,11.78);
    box(a,11.78,sole,8.351,.73,4.424-sole,0x624f40);
    box(a,12.079,sole,8.423,.342,.55,0x676258);
    for(let n=-2;n<=2;n++){
      const p=a+n*1.587;
      box(p-.786,12.193,.33,.157,.277,4.812,iron);
      box(p,12.19,.872,1.26,.174,1.952,dark);
      box(p,12.289,1.084,1.087,.133,1.598,n%2?0x575349:0x554c40);
      for(const j of [-1,1]){
        box(p+.389*j,12.373,1.116,.086,.098,1.49,steel);
        box(p,12.357,1.844+.429*j,.983,.107,.076,iron);
      }
      if(!(n%2)){
        tube([[p-.622,12.424,.45],[p-.622,12.424,3.44],[p-.333,12.4,3.86],[p-.333,12.4,4.361]],.072,rail,7);
        drum([p-.622,12.38,1.579],[p-.622,12.545,1.579],.151,iron,8);
      }
    }
    for(let j=0;j<3;j++){
      const y=3.287+j*.31;
      drum([a-4.19,12.424,y],[a+4.19,12.424,y],j===2?.134:.074,j===1?rail:steel,8);
      for(const k of [-3.37,2.28])drum([a+k,12.424,y],[a+k+.108,12.424,y],j===2?.187:.115,iron,8);
    }
    for(const k of [-3.17,0,3.17]){
      bar([a+k,12.19,2.729],[a+k,14.057,5.379],.146,.237,green);
      box(a+k,12.353,2.671,.42,.308,.469,steel);
    }
    box(a,12.22,4.361,8.294,.521,.451,green);
    boxBlock(blocks,a,11.78,8.471,.83,-.7,5.632);
    for(const q of [12.09,13.78]){
      const b=x+9.26*s;
      box(b,q,floor(b,q),.392,.423,H-floor(b,q)-.24,green);
      boxBlock(blocks,b,q,.533,.616,floor(b,q),H);
    }
    const d=x+spacing*s;
    const lip=[d,16.169,5.861];
    const start=[x,14.023,7.108];
    // Generous clear underside for moving the filled ladles out from
    // below the fixed spouts before lowering a crane traverse.
    for(const k of [-1,1]){
      const from=[x+k*.428,12.204,7.42],to=[x+k*.428,13.94,7.081];
      if(s===1)bar(from,to,.177,.464,steel);
      bar([x+k*.364,14.019-k*s*.246,7.081],[d+k*.324,16.119-k*s*.246,5.974],.214,.402,iron);
      bar([x+k*.34,14.012-k*s*.214,7.202],[d+k*.299,16.123-k*s*.214,6.116],.114,.208,slab);
      const v=d+k*.993;
      bar([v,14.41,H-.38],[d+.319*k,15.86,5.719],.128,.192,steel);
    }
    bar([x,13.89,6.967],lip,.94,.204,slab);
    bar([x,13.967,7.036],[d,16.17,5.986],.63,.129,coke);
    if(i===1){
      const glint=jet(root,'Рукав выпуска стали',.246,fire);
      actors.push(t=>glint(start,[d,16.17,6.068],circ(t,339.3,341,363.32,365.44)));
    }
  }
  for(let j=0;j<4;j++){
    const y=H+3.32+j*.232;
    drum([x-11.06,13.17,y],[x+11.06,13.17,y],j===3?.162:.088,j===2?copper:rail,8);
  }
  for(const a of [-2.671,2.671]){
    box(x+a,12.903,H,.318,.405,4.963,green);
    bar([x+a,12.949,H+1.27],[x+.33*a,13.49,H+3.113],.164,.208,steel);
  }
  drum([x,12.233,7.463],[x,12.664,7.463],.672,iron,20);
  drum([x,12.642,7.463],[x,12.793,7.463],.426,coke,17);
  bar([x,12.697,7.214],[x,13.98,6.939],1.04,.214,slab);
  if(i===1){
    const send=jet(root,'Выпуск из сталевыпускного отверстия',.227,white);
    const flash=bloom(root,'Жар стали',[[x,12.977,7.58,6],[x,14.119,7.24,4.78]],0xffa34d);
    const spark=shower(root,'Выпуск мартена',67,.72);
    actors.push(t=>{
      const rate=circ(t,339,340.717,363.09,365.06);
      send([x,12.789,7.463],[x,14.117,7.142],rate);
      flash(.944*rate);spark(t,[x,13.667,7.285],rate);
      if(t>332)m.userData.spots[5].set(x,7.126,14.659,rate*11.361);
    });
  }
}


function stoolRun(ctx,side){
  // The funnels feed a central trumpet and eight moulds in parallel.
  const {T,root,m}=ctx;
  const shape=tools(T,new THREE.Group(),m);
  for(const [s,q] of grid)shape.box(s,q,0,.452,.468,.039,white);
  const mesh=new THREE.InstancedMesh(shape.finish().geometry,m,8);
  mesh.name='Восемь сифонов · '+(side>0?'правая':'левая')+' группа';
  mesh.frustumCulled=false;root.add(mesh);
  const pos=new THREE.Object3D();
  const seats=[];
  for(let i=0;i<8;i++){
    const x=stoolX((side<0?3:11)+i),q=castingLane(x),y=railLevel(x,q);
    seats.push([x,q,y]);
  }
  return {seats,set(t){
    for(let i=0;i<8;i++){
      const [s,q,y]=seats[i],k=smooth(t,395+i*10+.48,395+i*10+7.117);
      pos.position.set(s,y+bottom+.085+1.626*k,q);
      pos.scale.set(.78+.194*k,k>.001?1:0,.78+.188*k);
      if(k<=.001)pos.scale.setScalar(0);
      pos.rotation.y=Math.atan(.0095);
      pos.updateMatrix();mesh.setMatrixAt(i,pos.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  }};
}
function receiving(ctx,x,active,k){
  const {T,root,m,K,actors,blocks,solids}=ctx;
  const s=x+k*spacing,low=floor(s,spoutQ);
  const y=low+startLevel, pin0=y+h*.63;
  const {box,bar,drum,rod,girder}=K;
  const stand=group(root,'Сталевоз',s,spoutQ,low);
  const B=tools(T,stand,m);
  // Recess in the saddle for the bottom nozzle.
  for(const j of [-1,1]){
    const u=s+j*1.622;
    const L=active?22.97:18.79;
    girder([u,14.065,low+.04],[u,L,low+.04],.144,.131,rail);
    B.box(j*1.462,0,.419,1.33,3.981,.231,green);
    B.box(j*2.041,0,.529,.291,2.16,1.261,0xa29a86);
    B.box(j*2.048,0,.214,.399,3.634,.459,0xb4aa92);
    for(const d of [-1,1]){
      B.box(j*.567,d*1.512,.418,1.324,.815,.239,green);
      B.drum([j*1.496,d*1.382,.331],[j*1.756,d*1.382,.331],.231,iron,10);
      B.bar([j*2.049,d*1.681,.627],[j*2.049,d*.91,1.639],.334,.319,0xafa58e);
    }
    B.box(j*1.679,0,1.751,.561,.61,.178,slab);
    B.box(0,j*2.036,.298,4.196,.136,.388,steel);
    for(let n=0;n<6;n++)B.box(-1.65+n*.655,j*2.119,.347,.336,.044,.179,ochre);
  }
  B.finish('Опорная тележка с выемкой под затвор');
  const bowl=liftingPot(T,root,m,'Сталеразливочный ковш 130 т',r,h,'steel');
  // The large chalk figures remain on each vessel as it moves.
  const number=active?(k===1?'7':'6'):(k===1?'5':'3');
  const stencil=tools(T,bowl.o,m);
  const strokes={
    3:[[0,0],[1,0],[1,.5],[.15,.5],[1,.5],[1,1],[0,1]],
    5:[[1,1],[0,1],[0,.5],[1,.5],[1,0],[0,0]],
    6:[[1,1],[.23,1],[0,.71],[0,0],[1,0],[1,.5],[0,.5]],
    7:[[0,1],[1,1],[.24,0]]
  }[number];
  for(const sign of [-1,1]){
    const pt=([x,v])=>{
      const f=.571+.137*v;
      const X=.34*(x-.5)*sign;
      const R=r*(.784+.216*.72)+.057;
      return [X,sign*Math.sqrt(R*R-X*X),h*(f-.63)];
    };
    for(let j=1;j<strokes.length;j++)stencil.bar(pt(strokes[j-1]),pt(strokes[j]),.061,.064,0xddd3b7);
  }
  stencil.finish('Номер ковша '+number);
  bowl.o.position.set(s,pin0,spoutQ);
  solids.push((x,v,z)=>z<2.4&&Math.abs(x-s)<2.56&&Math.abs(v-stand.position.z)<2.419);
  if(!active){bowl.fill(.01);return}
  const receiver=freeJet(root,'Сталь в ковш 130 т',.146,white);
  const splashes=shower(root,'Раскалённые капли над сталью',93,.893);
  const glint=bloom(root,'Сияние над ковшом',[[s,spoutQ,4.898,5.53],[s,spoutQ,3.421,6.09]],0xffa14a);
  const crane=bridge(T,root,m,'Разливочный кран',14.32,29.63,16.17,s,k>0?green:0x9b713b,-1);
  const hook=suspension(T,crane,m,r+.252,2.534);
  const discharge=freeJet(root,'В центровую',.082,white);
  const spray=shower(root,'Наполнение центровой',42,.427);
  const runner=stoolRun(ctx,k);
  const q1=20.328;
  const halo=group(root,'Отсвет от центровой');
  const shine=bloom(halo,'Разливка в сифон',[[0,0,.023,2.05]],0xff9417);
  const bank=k>0?1:0;
  const obj={bowl,stand,crane,runner};
  ctx.ladles??=[];ctx.ladles.push(obj);
  actors.push(t=>{
    const v=circ(t,339.73,341.46,363.811,365.924);
    const t0=Math.floor((t-395)/10);
    const N=Math.max(0,Math.min(7,t0)),d=t-(395+N*10);
    const adv=N===7?0:smooth(d,7.39,9.86);
    const seat=runner.seats[N],next=runner.seats[Math.min(7,N+1)];
    const target=seat.map((p,i)=>mix(p,next[i],adv));
    const dischargeRate=circ(d,.16,.853,6.741,7.277);
    const amount=.889*smooth(t,340,365.896);
    const amountOut=(N+smooth(d,.18,7.2))/8;
    const volume=.014+amount*(1-amountOut);
    const toBridge=smooth(t,366.81,372.44),toSeat=smooth(t,383.21,394.91);
    const present=mix(spoutQ,q1,toBridge);
    stand.position.z=present;
    const rise=smooth(t,376.74,383.16),raise=smooth(t,473.3,483);
    const pin=mix(pin0,8.501,rise)-1.493*smooth(t,392.23,395)+1.52*raise;
    const q=mix(present,target[1],toSeat);
    const X=mix(s,target[0],toSeat);
    const receiving=[s,spoutQ,y+.115+3.5*volume];
    const end=[target[0],target[1],target[2]+trumpet-.114];
    receiver([s,16.17,6.092],receiving,v,t);
    glint(v);splashes(t,receiving,v);
    bowl.o.position.set(X,pin,q);bowl.fill(volume);
    // The cables approach from the clear side, then the ladle is lifted
    // above the adjacent moulds before any traverse or bridge travel.
    hook(X,mix(q1,q,smooth(t,372.5,376.68)),mix(9.89,pin,smooth(t,372.5,376.68)));
    const tip=[X,q,pin-h*.63-.179];
    discharge(tip,end,dischargeRate,t);
    spray(t,end,dischargeRate);
    halo.position.set(end[0],end[2],end[1]);shine(dischargeRate);
    if(t>=333){
      const p=v>.001?receiving:end;
      m.userData.spots[bank].set(p[0],p[2]+.422,p[1],v*8.4+dischargeRate*4.8);
    }
    runner.set(t);
    obj.rate=dischargeRate;obj.tip=tip;obj.end=end;obj.amount=volume;
  });
}
// Inspection platforms, storage for reusable top rings, lifting beams and
// gang mould tongs. The two preparation bays are kept clear of rail traffic.
function prep(ctx){
  const {K,T,root,blocks,m}=ctx;
  const {box,bar,tube,drum,rod,girder,fence,stair}=K;
  for(const [j,x] of [[0,7.64],[1,-9.52]]){
    const y=15.18,v=j?55.731:43.047;
    const crane=bridge(T,root,m,'Разборка и подготовка составов',j?51.96:32.53,j?71.04:50.76,y,x,green,j?1:-1);
    crane.trolley.position.z=v;
    for(const k of [-1,1]){
      bar([x+k*.72,v,y+1.9],[x+k*1.341,v,6.7],.041,.041,oil);
      box(x+k*1.34,v,6.43,.206,.46,.598,steel);
    }
    box(x,v,5.971,4.63,1.06,.48,green);
    for(const k of [-1,0,1]){
      const s=x+k*1.542;
      for(const d of [-1,1]){
        bar([s,v+d*.342,6.03],[s,v+d*.567,4.28],.125,.143,steel);
        bar([s,v+d*.567,4.28],[s,v+d*.21,3.926],.16,.117,iron);
      }
    }
  }
  for(const [n,q] of [[8,47.24],[5,68.225]]){
    for(let j=0;j<n;j++){
      const x=j*7.667-19.34,y=floor(x,q);
      box(x,q,y,5.847,3.58,.342,slab);
      for(const k of [-1,1]){
        box(x+k*2.77,q,y+.324,.124,3.548,1.77,steel);
        box(x+k*2.788,q,y+2.086,.181,3.637,.101,ochre);
      }
      boxBlock(blocks,x,q,5.9,3.58,y,2.1);
      for(let i=0;i<6;i++){
        const s=x+(i%3-1)*1.692,v=q+(i<3?-1:1)*.79;
        for(let d=0;d<=((i+3*j)%3)+1;d++){
          const h=y+.34+.342*d;
          rod(s,v,h,.61,.331,d%2?0x51483f:iron,.674,8,false);
          rod(s,v,h+.287,.691,.046,steel,.691,8,false);
        }
      }
    }
  }
  // Worker terrace running alongside the casting row.
  for(const [a,b] of [[-21,-6.21],[2.11,17.22],[21.71,36.93]]){
    const x=(a+b)*.5,y=1.14;
    box(x,29.55,y,b-a,1.514,.173,steel);
    fence([a,28.89,y+.18],[b,28.89,y+.18],ochre);
    for(let s=a+.291;s<b;s+=3.09)box(s,29.57,floor(s,29.57),.317,1.231,y-floor(s,29.57),green);
    ctx.terrace(a,b,29.55,y+.173,1.514);
    fence([a,30.225,y+.18],[b,30.225,y+.18],ochre);
    fence([a,28.89,y+.18],[a,30.225,y+.18],ochre);
    stair([b+2.32,29.5,floor(b+2.32,29.5)],[b,29.5,y+.17],1.04);
    boxBlock(blocks,x+.94,29.55,b-a+1.88,1.55);
  }
}
export function castingShop(ctx){
  trains(ctx);
  taps.forEach((x,i)=>{
    tapBack(ctx,x,i);for(const side of [-1,1])receiving(ctx,x,i===1,side);
  });
  prep(ctx);
}
