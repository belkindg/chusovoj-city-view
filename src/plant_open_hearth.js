// Both 270 t open hearths share a raised charge gallery. The photo sets
// show shuttered charging doors, black hollow chests, four-sided bracing,
// reclaimed brick piers, banks of water pipes and a continuous rear apron.
import {duplex,clamp,mix,ramp,smooth,taps,floor} from './plant_melt_plan.js';
import {hearthDeck as H} from './plant_melt_halls.js';
import {tools,group,boxBlock,jet,shower,bloom,iron,rail,steel,mill,rust,zinc,slab,pale,green,dark,oil,coke,brick,ochre,signal,copper,glass,light,white,molten,fire,slag,tau} from './plant_metal_art.js';
import {pot,bridge,suspension} from './plant_metal_lifting.js';

const stage=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const stroke=t=>stage(t,251,258,267,274);
const inCharge=t=>stage(t,248,251,275,278);
const inPour=t=>stage(t,273,277,319,323);
const Q=4.51,doorPitch=4.23;
const blast=(x,period)=>.49+.31*Math.sin(x/period)+.2*Math.sin(x*2.31/period);
function opening(ctx,x,number,j){
  const {K,T,root,m,blocks,actors}=ctx;
  const {box,bar,drum,tube,face,rod}=K;
  const y=H+1.037,h=2.143,w=2.817;
  const closed=group(root,'Заслонка завалочного окна',x,Q-.179,y);
  const B=tools(T,closed,m);
  B.box(0,0,0,w+.096,.309,h+.135,0x564239);
  B.box(0,-.17,.107,w-.24,.095,h-.216,0x73604b);
  for(let i=-3;i<=3;i++){
    const s=.403*i;
    B.box(s,-.248,.115,.071,.13,h-.04,steel);
    B.drum([s,-.32,.249],[s,-.362,.249],.061,dark,6);
    B.drum([s,-.32,h-.189],[s,-.362,h-.189],.061,dark,6);
  }
  for(const z of [.14,h-.12])B.box(0,-.27,z,w+.059,.21,.142,iron);
  B.box(0,-.326,h*.34,.58,.139,.61,oil);
  B.drum([0,-.402,h*.34+.301],[0,-.471,h*.34+.301],.223,rust,14);
  B.drum([0,-.474,h*.34+.301],[0,-.503,h*.34+.301],.139,number===1?molten:coke,12);
  B.finish('Подвесная заслонка');
  // The incandescent recess is behind the clear opening. Shutters and
  // the moving charging spoon never occupy the same aperture.
  box(x,Q+2.611,y-.05,w+.27,.231,h+.18,number===1?fire:0xcc4921);
  for(let n=0;n<7;n++){
    box(x+(n-3)*.415,Q+2.468,y-.048,.464,.112,.63+.29*Math.sin(n*2+x)+.551,n%2?white:molten);
  }
  box(x,Q+1.43,y-.31,w+.63,3.71,.31,slab);
  box(x,Q+1.56,y+.001,w-.17,2.01,.023,fire);
  box(x,Q+1.45,y+h,w+.61,3.14,.368,slab);
  for(const side of [-1,1]){
    const s=x+side*(w*.5+.162);
    box(s,Q+1.46,y-.26,.328,3.02,h+.361,brick);
    box(s+side*.278,Q+.71,H,.588,1.84,4.47,0x684538);
    box(s,Q-.274,H,.222,.251,5.49,iron);
    box(s+side*.206,Q-.48,H,.155,.232,6.411,steel);
    box(s,Q-.477,H+.17,.324,.38,.43,oil);
    tube([[s-side*.14,Q-.4,y+.18],[s-side*.14,Q-.4,y+h-.56],
      [s-side*.19,Q-.399,y+h-.12],[x+side*1.01,Q-.399,y+h+.176],
      [x+side*.124,Q-.4,y+h+.176]],.091,rust,8);
    tube([[s+side*.177,Q-.648,H+.54],[s+side*.177,Q-.648,H+4.97],
      [s+side*.177,Q-.73,H+5.19],[s+side*.177,Q-1.156,H+5.58]],.046,zinc,7);
    drum([x+side*.98-.102,Q-.33,H+5.696],[x+side*.98+.102,Q-.33,H+5.696],.281,iron,12);
  }
  box(x,Q-.09,H+.827,w+.34,.774,.19,iron);
  box(x,Q-.21,H+.048,w+.59,.481,.821,0x493932);
  const ropes=group(root,'Тяги заслонки',x,Q-.546,y+h+.1);
  const R=tools(T,ropes,m);
  for(const s of [-.98,.98])R.rod(s,0,0,.029,1,dark,.029,6);
  R.finish('Тросы');
  const e=group(root,'Жар под заслонкой',x,Q-.213,y+.028);
  const hot=tools(T,e,m);
  hot.box(0,0,0,w-.21,.019,.246,white);
  for(let n=0;n<9;n++){
    const s=(n-4)*.289;
    hot.rod(s,0,.191,.269,.218+.445*blast(n,.626),n%2?fire:molten,.027,7);
  }
  hot.finish('Кромка проёма');
  // Slag deposits under the charge face, with a clear path for the trough.
  if(j!==0||!number){
    for(let n=0;n<22;n++){
      const s=x+1.79*Math.sin(n*43.29+x),r=.267+.12*Math.sin(1.98*n);
      rod(s,Q-.42-.57*blast(x+n,.38),H+.012,r,.27+.273*blast(n*x,.8),n%2?slab:0x5d4c3d,r*.431,5);
    }
  }
  const glow=bloom(root,'Свет из печи',[[x,Q-.56,y+.23,3.87],[x,Q-.72,y+.45,1.61]],0xff931c);
  const spark= j===0?shower(root,'Окно мартена',44,.63):null;
  actors.push(t=>{
    const open=j===0?(number?inPour(t):inCharge(t)):0;
    const gap=(.074+.175*Math.sin(3.46*x)**2)*(number?1:1-.6*smooth(t,274,276));
    const dy=mix(gap,2.09,open);
    closed.position.y=y+dy;
    ropes.position.y=y+h+dy;ropes.scale.y=Math.max(.02,H+5.69-ropes.position.y);
    const v=.712+.12*Math.sin(t*7.1+x)+.168*Math.sin(t*20.46-x);
    e.scale.y=gap*(2.1+v)*(1-open*.66);
    glow((.121+gap*1.874+open*.493)*v);
    if(spark)spark(t,[x,Q-.41,y+.14],open*.82);
  });
}
function hearth(ctx,x,i) {
  const {K,root,blocks,T,m,actors}=ctx;
  const {box,bar,drum,rod,tube,fence,girder,truss,face,stair}=K;
  const w=22.39, y=H+4.48;
  // Tall arched refractory shell. The underfloor gallery and the rail
  // route at q=4.85 remain open below the Siemens chambers.
  box(x,8.98,H,w,6.73,1.04,slab);
  box(x,9.76,H+.92,w,5.12,3.67,0x704837);
  box(x,8.49,H+3.458,w,7.93,1.011,brick);
  boxBlock(blocks,x,8.42,w+.29,8.77,H,7.73);
  const roof=(s,q,k)=>[s,q,H+4.459+k+.893*Math.cos((q-8.507)*.392)];
  for(let j=0;j<12;j++){
    const q0=4.51+8*j/12,q1=q0+.66667;
    face(roof(x-w/2,q0,.41),roof(x+w/2,q0,.41),roof(x+w/2,q1,.41),roof(x-w/2,q1,.41),j%2?slab:brick);
    for(const k of [-1,1]){
      const s=x+k*w/2;
      face(roof(s,q0,.449),roof(s,q1,.449),[s,q1,y-.073],[s,q0,y-.073],slab);
    }
  }
  for(let k=-5;k<=5;k++){
    const s=x+2.087*k;
    for(let j=0;j<8;j++)bar(roof(s,4.51+j,.517),roof(s,5.51+j,.517),.138,.19,steel);
  }
  for(let k=-2;k<=2;k++)opening(ctx,x+k*doorPitch,i,k);
  for(const k of [-1,1]){
    const e=x+k*(w/2+.07);
    box(e,8.41,H,1.38,8.08,5.226,0x735441);
    for(const v of [5.28,7.06,9.83,11.68]){
      box(e+k*.697,v,H,.215,.295,6.63,steel);
      drum([e+k*.704,v,H+1.75],[e+k*1.344,v,H+1.75],.33,iron,12);
      drum([e+k*1.213,v,H+1.75],[e+k*1.371,v,H+1.75],.23,copper,12);
    }
    for(const q of [6.3,10.38]){
      box(e+k*.21,q,H+3.93,1.128,2.25,3.36,slab);
      tube([[e+k*.568,q,H+5.55],[e+k*1.36,q,H+5.55],[e+k*1.71,q,H+5.02],
        [e+k*1.71,q,H+.43],[e+k*1.33,q,H-.37]],.4,iron,13);
      for(const h of [H+.37,H+1.822,H+3.87])rod(e+k*1.71,q,h,.47,.14,steel,.469,13,false);
    }
    boxBlock(blocks,e+k*.739,8.13,2.58,8.35,H,6.3);
    bar([e,3.55,H+.19],[e,3.55,H+7.87],.32,.348,green);
    bar([e,3.55,H+6.12],[e,5.33,H+8.25],.24,.223,steel);
  }
  for(const q of [3.11,12.77]){
    const k=q<8?-1:1;
    const h=H+5.24;
    girder([x-11.93,q,h],[x+11.93,q,h],.319,.544,steel);
    box(x,q,h+.292,23.84,1.69,.182,green);
    fence([x-11.8,q+k*.753,h+.474],[x+11.8,q+k*.753,h+.474],rail);
    for(let j=0;j<11;j++){
      const s=x-10.694+j*2.134;
      bar([s,q-k*.772,h-1.67],[s,q+k*.634,h+.183],.122,.193,steel);
      box(s,q-k*.56,h-.39,.16,.144,3.58,iron);
      for(const v of [0,1,2,3])drum([s-.77,q-k*.422,h+1.245+.235*v],[s-.68,q-k*.422,h+1.245+.235*v],.13,dark,8);
    }
    for(let j=0;j<6;j++){
      const b=h+1.24+.238*j,d=q-k*.42;
      drum([x-11.83,d,b],[x+11.83,d,b],j===5?.16:.072,j===1?copper:j===5?steel:rail,9);
      for(const sign of [-1,1])tube([[x+11.82*sign,d,b],[x+12.02*sign,d,b],[x+12.26*sign,d,b-.184],[x+12.26*sign,d,H+1.023]],.069,iron,7);
    }
  }
  for(const q of [4.16,12.49]){
    for(const z of [4.09,4.63])drum([x-11.79,q,H+z],[x+11.79,q,H+z],z===4.09?.148:.107,z===4.09?iron:steel,10);
    for(let k=0;k<11;k++){
      const s=x+(k-5)*2.086;
      box(s,q,H+3.88,.207,.477,1.06,dark);
    }
  }
  const glow=bloom(root,'Разогретая огнеупорная кладка',
    [-2,-1,0,1,2].map(j=>[x+j*doorPitch,Q-.44,H+1.31,4.45]),0xff831f);
  actors.push(t=>{
    const v=.625+.057*Math.sin(x+t*7.18);
    glow(v);
    m.userData.spots[4+i].set(x,H+1.76,Q-.89,10.86+(i?inPour(t):inCharge(t))*2.43);
  });
}


function mould(K,x,q,y,full=true){
  const {box,bar}=K;
  box(x,q,y,1.026,2.232,.113,iron);
  for(const k of [-1,1]){
    box(x+.489*k,q,y+.105,.117,2.194,.547,steel);
    box(x,q+k*1.043,y+.105,.91,.144,.52,iron);
    box(x+k*.513,q,y+.614,.15,2.233,.095,zinc);
    for(let j=0;j<5;j++)box(x+k*.553,q+.433*(j-2),y+.066,.082,.099,.601,iron);
  }
  box(x,q-1.187,y+.074,.396,.26,.46,dark);
  if(full){
    for(let j=0;j<11;j++){
      const v=.5*Math.sin(j*32.6),s=(j%3-1)*.186;
      bar([x-s,q+v-.289,y+.216],[x+s,q+v+.317,y+.61+.23*Math.sin(j*1.11)],.172,.121,j%4?rust:rail);
    }
  }
}
// Last motion is a half turn of the charging spoon inside the open furnace.
// The machine stays behind the face. The tray is never translated through it.
function chargeRig(ctx,x,parked){
  const {K,T,root,m,blocks,actors}=ctx;
  const rig=bridge(T,root,m,'Завалочная машина · 5 т',-11.69,11.86,16.62,x,ochre,-1);
  const v=parked?-4.29:-2.56;
  rig.trolley.position.z=v;
  const g=group(rig.trolley,'Подвес завалочной машины',0,0,H-16.62);
  const B=tools(T,g,m);
  B.rod(0,0,7.92,1.48,1.03,iron,1.53,20);
  B.rod(0,0,4.17,.657,4.08,ochre,1.293,20);
  for(const h of [4.286,5.18,6.71,7.77,8.9]){
    const r=.752+.134*(h-4.28);
    B.rod(0,0,h,r,.157,steel,r+.016,18,false);
  }
  for(const d of [-1,1])B.bar([d*.69,-.47,8.86],[d*1.08,-.47,12.53],.224,.23,iron);
  B.rod(0,0,3.89,.784,.41,dark,.89,16);
  B.rod(0,0,2.52,.619,1.45,rail,.614,18);
  B.box(0,0,.607,2.02,2.68,2.37,green);
  B.box(0,0,2.917,2.3,2.89,.168,steel);
  B.box(0,0,.488,2.22,3.01,.185,dark);
  B.drum([0,-2.017,1.69],[0,-1.28,1.69],.687,iron,16);
  B.drum([0,.021,1.69],[0,1.596,1.69],.686,steel,14);
  B.drum([0,1.46,1.69],[0,1.741,1.69],.494,oil,14);
  for(const j of [-1,1]){
    const s=j*1.051;
    B.box(s,0,.745,.079,2.64,.561,signal);
    for(let k=0;k<5;k++)B.bar([s,-1.262+.52*k,.745],[s,-.941+.52*k,1.301],.125,.205,oil);
    B.box(s,-.021,1.38,.101,2.289,1.195,steel);
    for(let k=0;k<8;k++)B.box(s+j*.056,-.817+.235*k,1.501,.076,.093,.841,oil);
    B.drum([s,-.22,2.181],[s*1.063,-.22,2.181],.313,green,12);
  }
  const e=-1.712;
  B.box(e,-.287,.378,1.521,2.012,.991,green);
  B.box(e,-.287,1.34,1.458,1.982,1.278,glass);
  B.box(e,-.287,2.611,1.646,2.21,.151,green);
  for(const j of [-1,1]){
    B.box(e,-.29+j*1.021,.695,1.493,.083,.547,signal);
    for(let n=0;n<3;n++)B.bar([e-.709+n*.503,-.29+j*1.082,.684],[e-.426+n*.503,-.29+j*1.082,1.251],.042,.178,oil);
    for(const k of [-1,1])B.box(e+.7*k,-.29+j*.981,1.33,.105,.146,1.33,steel);
  }
  B.finish('Подвес, поворотная колонна, кабина и привод');
  const boom=group(g,'Хобот',0,1.586,1.69);
  const R=tools(T,boom,m);
  R.drum([0,0,0],[0,1,0],.222,green,12);R.finish('Подача мульды');
  const crate=group(g,'Поворот мульды',0,0,1.69);
  const M=tools(T,crate,m);
  mould(M,0,0,-.304,false);
  M.finish('Мульда в захвате');
  const scrap=group(crate,'Лом в мульде');
  const L=tools(T,scrap,m);
  for(let k=0;k<16;k++){
    const s=.391*Math.sin(k*1.89),q=.651*Math.cos(k*2.54);
    L.bar([s*.71,q,.034],[s,q+.17,.253+.19*Math.cos(k*1.43)],.147,.126,k%3?rust:iron);
  }
  L.finish('Обрезки и лом');
  const loc=parked?3.01:3.027;
  boxBlock(blocks,x-.707,v,3.55,3.32,H,4.1);
  boxBlock(blocks,x,1.08,1.18,5.103,H+.912,1.39);
  actors.push(t=>{
    const reach=loc+(parked?0:5.232*stroke(t));
    const tilt=parked?0:3.03*stage(t,258.5,262,263,266);
    boom.scale.z=reach-2.73;crate.position.z=reach;crate.rotation.z=tilt;
    scrap.visible=parked||t<262.66;
    scrap.position.y=.688*stage(t,261.89,262.71,263.72,266);
  });
  if(!parked)ctx.charge={rig,crate,boom};
}
function stocks(ctx) {
  const {K,blocks}=ctx;
  const {box,bar,rod,drum,tube,fence,girder}=K;
  for(const x of [-24.16,-10.7,4.38,20.92]){
    const q=-9.483;
    for(const d of [-1,1]){
      girder([x-4.13,q+d*.51,H+.759],[x+4.13,q+d*.51,H+.759],.276,.363,steel);
      for(const a of [-3.646,-1.2,1.2,3.646])box(x+a,q+d*.51,H,.259,.245,.646,iron);
    }
    for(let j=0;j<6;j++)mould(K,x+(j-2.5)*1.304,q,H+.956,!((j+x|0)%4===0));
    boxBlock(blocks,x,q,8.51,2.82,H,1.946);
  }
  // A loaded scrap wagon on the line entering from the west. The in-plant
  // rack is served from the open lift pocket beyond the end of the gallery.
  for(let j=0;j<3;j++){
    const x=-43.44+11.04*j,q=4.85,y=floor(x,q)+.044;
    for(const d of [-1,1]){
      box(x,q+d*1.345,y+.724,10.68,.148,.43,green);
      for(const k of [-1,1]){
        const s=x+k*3.447,v=q+d*.76;
        drum([s,v-.118,y+.46],[s,v+.118,y+.46],.46,iron,14);
        drum([s,v-.137,y+.46],[s,v+.137,y+.46],.31,rail,10);
      }
      box(x+d*5.24,q,y+.836,.83,.334,.283,oil);
    }
    box(x,q,y+.939,10.57,2.77,.336,steel);
    for(let n=0;n<8;n++)mould(K,x+(n-3.5)*1.295,q,y+1.287,true);
    boxBlock(blocks,x,q,10.831,2.824,y,2.43);
  }
  const x=-43.38;
  for(let j=0;j<4;j++){
    const q=-1.85+j*1.236;
    const k=j%2;
    box(x,q,-.741,8.22,1.15,1.987,k?iron:green);
    box(x,q,1.21,8.341,1.087,.27,steel);
    for(let n=0;n<21;n++)rod(x-3.914+n*.39,q,1.45,.279,.411+.211*Math.sin(j*13+n*14),k?slab:coke,.173,6);
    boxBlock(blocks,x,q,8.32,1.22);
  }
  // Under the apron on the furnace side of the track there are separate
  // slag launders, slag bowls and roll-out dust chambers.
  for (const s of taps) {
    for (const k of [-1,1]){
      const x=s+k*5.94,q=9.94,y=floor(x,q);
      for(const d of [-1,1]){
        const v=q+d*.852;
        girder([x-3.65,v,y+.097],[x+3.65,v,y+.097],.119,.207,rail);
        for(const u of [-1.232,1.232])drum([x+u,v-.109,y+.479],[x+u,v+.109,y+.479],.359,iron,11);
      }
      box(x,q,y+.728,4.3,2.62,.295,steel);
      rod(x,q,y+1.026,.88,1.734,iron,1.648,18,false);
      rod(x,q,y+1.179,.786,1.583,slab,1.536,18,false);
      K.torus(x,q,y+2.776,1.6,.134,green,18);
      K.disk(x,q,y+1.191,.79,coke);
      for(const v of [y+3.39,H-1.34])box(x,q,v,1.18,.89,.18,dark);
      rod(x,q,y+3.423,.411,H-3.346-y,slab,.817,10);
      boxBlock(blocks,x,q,4.39,3.38,y,4.02);
    }
  }
}


// At each head the hot galleries enter Siemens chambers under the platform.
// The buried flue from the pair rises outside the charge gallery, at the
// existing duct to the stack. It does not run through the charging crane.
function regeneration(ctx,x,i){
  const {K,blocks,ground,plant}=ctx;
  const {box,rod,drum,tube,girder,bar}=K;
  const chimney=plant.chimneys.find(e=>e.id==='duplex_stack'+(i+1));
  const [s,q]=duplex.local(chimney.x,chimney.z);
  const base=ground.heightAt(duplex.x,duplex.z)-duplex.y;
  const h=11.9+base;
  for(const j of [-1,1]){
    const a=x+j*10.31;
    const y=floor(a,-2.35);
    box(a,-2.51,y,5.282,8.258,4.95-y,0x684739);
    for(let k=0;k<10;k++){
      const z=-6.22+k*.82;
      box(a,z,4.91,5.398,.719,.301,slab);
    }
    for(const k of [-1,1]){
      const b=a+k*2.672;
      for(let n=0;n<5;n++){
        const v=-5.89+1.72*n;
        box(b,v,y,.164,.167,5.21-y,green);
        box(b+k*.051,v,1.219,.21,1.184,1.434,iron);
        drum([b,v,2.836],[b+.243*k,v,2.836],.313,oil,10);
        drum([b+.199*k,v,2.836],[b+.314*k,v,2.836],.197,rust,10);
      }
    }
    for(const v of [1.19,3.34,4.682])box(a,-6.694,v,5.36,.259,.206,steel);
    boxBlock(blocks,a,-2.51,5.73,8.82,y,5.02-y);
    // Two-channel rising passages and flue access; wall at q=-13 m.
    box(a,-7.962,y,3.06,2.546,2.745,slab);
    boxBlock(blocks,a,-7.962,3.12,2.546,y,2.84);
    for(const k of [-1,1]){
      const r=a+k*.82;
      box(r,-9.37,y,1.376,.33,3.14,dark);
      bar([r,-9.79,.2],[r,-9.31,2.91],.799,.199,iron);
      tube([[r,-9.513,2.94],[r,-9.51,3.76],[r,-10.192,4.11],[r,-11.18,4.11]],.086,steel,8);
    }
    // Gallery is below the visible walking surface past the dampers.
    box(a,-10.88,-3.256,2.181,7.54,2.157,brick);
    bar([a,-14.3,-2.13],[s,-14.3,-2.13],2.22,2.233,brick);
  }
  // Existing boiler house and chimney are in the outdoor model.
  box(s,-15.44,-2.96,2.31,3.95,4.71,brick);
  box(s,-16.5,1.59,3.521,3.55,.69,slab);
  rod(s,-16.5,2.173,1.582,h-2.174,iron,1.582,20);
  for(const y of [2.808,4.82,6.76,8.906,h-.18])rod(s,-16.5,y,1.685,.177,steel,1.689,20,false);
  for(const k of [-1,1])box(s+k*1.816,-16.5,base,.291,1.453,9.36,green);
  box(s,-16.5,h-1.94,4.096,3.517,.298,iron);
  const a=s+4.07;
  box(a,-15.924,-.86,3.53,3.83,1.679,slab);
  drum([a,-17.152,2.34],[a,-15.42,2.34],1.63,green,22);
  drum([a,-15.43,2.34],[a,-14.79,2.34],.852,steel,14);
  tube([[a+.045,-16.44,3.819],[a+.045,-16.44,5.15],[a-.917,-16.44,5.995],[s+1.21,-16.44,5.995]],.548,steel,12);
  ctx.stacks??=[];ctx.stacks.push([s,-16.5,h]);
}
export function hearthShop(ctx){
  for(const [i,s] of taps.entries()){
    hearth(ctx,s,i);regeneration(ctx,s,i);
  }
  chargeRig(ctx,taps[0],false);
  chargeRig(ctx,-38.72,true);
  stocks(ctx);
}
