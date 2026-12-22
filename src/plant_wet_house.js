// Possible second-stage wet cleaning at #281. The tower centres, sleeves,
// transverse collector and existing Dorr launder fix the connection points.
// Vessel type, internal levels and buried water lines are interpretations.
import site from './plant_site.json';
import {tools,group,iron,rail,steel,slab,copper,green,glass,pale,light,ochre,dark,zinc,signal,oil,cool,tau} from './plant_metal_art.js';
import {lamp,post,sign} from './plant_bay_room.js';
import {cabinet,dial,tap,motor,hopper} from './plant_bay_parts.js';
const low=.19,cat=6.49,teal=0x4e7976,water=0x537f93,alum=0x9c9f93;
function shell(ctx){
  const {K,deck,step,stop}=ctx,{box,bar,tube,girder,truss,fence}=K;
  for(const [s,q,a,b] of ctx.f.rooms)box((s+a)/2,(q+b)/2,-.38,a-s,b-q,low+.38,0x938675);
  for(let i=0;i<7;i++){
    const x=-18.982+i*6.322;
    for(const k of [-1,1]){
      const q=k*6.673;
      post(ctx,x,q,low,13.904,.277,teal);
      bar([x,q,10.816],[x,q-k*1.923,12.986],.142,.177,green);
      if(i<6)lamp(K,x+3.161,k*3.519,13.416,.608);
    }
    truss([x,-6.901,12.912],[x,6.901,12.912],1.177,12,0x625c53,.101);
  }
  for(let j=-2;j<=2;j++)girder([-18.98,j*3.264,14.088],[18.98,j*3.264,14.088],.171,.276,steel);
  for(const q of [-6.879,6.879])for(let j=0;j<4;j++)K.drum([-19.21,q,2.848+j*.237],[19.21,q,2.848+j*.237],j===1?.081:.051,j===2?copper:steel,9);
  deck(cat,-18.93,4.147,17.484,6.954);
  step([16.164,5.615,low],[4.93,5.615,cat],1.44);
  fence([4.953,4.824,cat],[16.013,4.824,cat]);
  for(const u of [4.26,6.684]){
    fence([-18.607,u,cat],[17.261,u,cat],ochre);
    stop(-.656,u,35.87,.091,cat,1.063);
    girder([-18.85,u,cat-.351],[17.433,u,cat-.351],.157,.371,iron);
  }
  for(const x of [-18.736,17.319]){
    fence([x,4.285,cat],[x,6.698,cat]);
    stop(x,5.513,.068,2.396,cat,1.15);
  }
  for(let x=-16.882;x<17.468;x+=5.65){
    const rest=x<5;
    if(rest)bar([x,6.898,cat-2.753],[x,4.695,cat-.257],.114,.166,green);
    const p=rest?6.721:4.657;
    girder([x,4.171,cat-.21],[x,p,cat-.21],.165,.248,iron);
    if(!rest){
      box(x,4.192,low,.177,.19,cat-.264,green);
      stop(x,4.192,.177,.19,low,cat-.111);
    }
    if(rest)lamp(K,x,5.191,cat-.343,.282);
  }
  for(const x of [-14.64,3.223])for(let j=0;j<3;j++){
    const y=1+j*.719;
    bar([x,6.326,y],[x,6.961,y],.123,.077,steel);
  }
  for(const k of [-1,1])box(-.317,.369+k*.736,.202,36.341,.068,.01,0xdbb766);
  for(const [x,q,h]of [[24.435,2.51,7.903],[31.45,.37,5.495],[34.658,2.578,5.042],
      [36.873,3.481,4.367],[25.851,-8.781,6.075],[25.845,-15.483,6.073],[18.04,-16.478,4.939]]){
    lamp(K,x,q,h,.352);box(x,q,h-.072,2.55,.149,.084,steel);
  }
}
// A converging spray throat and a diffuser end in the tangential separator
// inlet. Cleaned gas and water have different headers.
function lines(ctx){
  const {f,K,ground,stop}=ctx,{bar,drum,box,tube,rod,torus}=K;
  const [left,right]=site.midTowers.axes;
  const y0=ground.heightAt(...left)-f.y;
  const [s0,v0]=f.local(...left),[s1,v1]=f.local(...right);
  const d=Math.hypot(s1-s0,v1-v0),co=(s1-s0)/d,si=(v1-v0)/d;
  const p=(s,q,h)=>[s0+co*s-si*q,v0+si*s+co*q,y0+h];
  const [a,u,j]=p(-8.1,11.32,11.7),[b,r,n]=p(-6.44,11.32,11.7);
  ctx.connections={drops:[],large:[a,u,j],small:[b,r,n]};
  tube([[a,u,j+.03],[a,u,10.463],[a+.374,u,9.928],[a+1.13,u,9.431],[.091,u,9.431]],1.021,alum,20);
  tube([[b,r,n+.047],[b,r,11.184],[b+.462,r,10.918],[b+1.12,r,11.087],[4.316,r,11.087],[5.37,r+.45,10.283],[5.61,-4.011,9.537],[5.61,-2.101,8.49],[5.61,-2.101,4.67],[26.836,-2.101,4.67]],.435,water,16);
  for(const u0 of [0,d]){
    const [x,q,roof]=p(u0,19.8,13.4);
    ctx.connections.drops.push([x,q,roof]);
    rod(x,q,11.816,1.02,roof+.07-11.816,alum,1.02,22);
    rod(x,q,8.971,.538,2.857,0x8f9087,1.02,21);
    rod(x,q,8.113,.538,.861,steel,.538,17);
    rod(x,q,4.322,1.095,3.808,alum,.543,22);
    for(const [h,t]of [[13.33,1.07],[12.39,1.069],[11.792,1.064],[10.311,.838],[8.922,.623],[8.13,.61],[6.623,.813],[5.7,.971],[4.337,1.146]]){
      rod(x,q,h-.064,t,.143,steel,t,20);
    }
    // Lateral offset leaves an open service aisle between the two sets.
    const z=-2.654;
    tube([[x,q,4.466],[x,q,3.861],[x+.327,q-.333,3.266],[x+.866,q-1.074,2.874],[x+1.131,z,2.874]],.893,alum,18);
    for(const yy of [-.733,.368,1.124])drum([x+1.13,yy,2.874],[x+1.13,yy+.114,2.874],.969,steel,16);
    for(const k of [-1,1]){
      const w=x+k*1.29;
      box(w,q,low,.963,1.214,.411,slab);
      box(w,q,.58,.307,.438,4.332,green);
      bar([w,q,2.574],[x+k*.786,q,4.31],.127,.167,pale);
      stop(w,q,.662,1.18,low,4.711);
    }
    box(x,q,4.311,3.324,.475,.234,teal);
    stop(x,q,2.262,2.198,2.995,10.932);
    stop(x+.828,.242,1.731,3.614,1.981,2.384);
    // Inlet spray ring and external standpipe from the smaller roof sleeve.
    torus(x,q,11.911,1.234,.168,water,18);
    for(let j=0;j<8;j++){
      const t=tau*j/8;
      drum([x+.984*Math.cos(t),q+.984*Math.sin(t),11.879],[x+1.282*Math.cos(t),q+1.282*Math.sin(t),11.919],.065,zinc,7);
    }
    tube([[x+2.694,r,11.087],[x+2.694,r+1.452,11.218],[x+2.694,q-.524,11.815],[x+2.109,q,11.911],[x+1.236,q,11.911]],.151,water,10);
    // Entrained droplets drain out of a tapered bottom and a sealed leg.
    rod(x,z,1.158,.464,1.337,teal,1.811,21);
    rod(x,z,2.464,1.811,5.193,0x78928c,1.811,22);
    rod(x,z,7.638,1.811,1.171,teal,.871,19);
    for(const h of [2.517,3.848,6.526,7.523])rod(x,z,h,1.889,.137,iron,1.889,22);
    for(const k of [-1,1])for(const sign of [-1,1]){
      const l=x+k*1.117,v=z+sign*1.131;
      box(l,v,low,.684,.712,.411,slab);
      box(l,v,.569,.293,.339,2.093,green);
    }
    stop(x,z,3.693,3.861,low,8.689);
    const link=x+.32;
    tube([[x,z,8.624],[x,z,9.534],[x,z-.721,10.085],[x,z-1.824,10.123],[link,u,9.444]],.862,steel,18);
    tube([[x,z,1.301],[x,z,.728],[x,-5.351,.728]],.304,0x89624a,13);
    drum([x,z+1.684,4.79],[x,z+2.118,4.79],.532,iron,17);
    drum([x,z+2.081,4.79],[x,z+2.14,4.79],.466,green,17);
    for(let i=0;i<10;i++){
      const t=tau*i/10,s=x+.43*Math.cos(t),h=4.79+.43*Math.sin(t);
      drum([s,z+2.11,h],[s,z+2.187,h],.037,rail,6);
    }
    sign(ctx,'К '+(u0?2:1),x,z+1.89,5.797,.932);
    sign(ctx,'В '+(u0?2:1),x,q+1.046,5.13,1.129);
    dial(K,x-.59,z+1.946,3.383,.227);
  }
  drum([-13.258,-5.352,.728],[.378,-5.352,.728],.31,0x89624a,12);
  stop(-6.405,-5.352,13.987,.66,low,.843);
  for(const x of [-12.041,-7.241,-3.131]){
    box(x,-5.357,low,.452,.911,.34,slab);
    drum([x,-5.352,.728],[x+.098,-5.352,.728],.384,steel,12);
    drum([x,u,9.431],[x+.137,u,9.431],1.087,iron,19);
  }
}

function pump(ctx,x,q,dir,c,spin=true){
  const {K,m,T,root,stop,actors}=ctx,{box,drum,rod,tube}=K;
  box(x,q,low,4.32,1.312,.431,slab);
  box(x,q,low+.417,4.117,1.163,.186,iron);
  const a=x-dir*1.08,b=x+dir*1.231,h=1.486;
  motor(K,a,q,h,.525,1.551,c);
  box(b,q,.764,.891,.748,.464,green);
  drum([b-.499,q,h],[b+.487,q,h],.68,c,16);
  drum([b-.322,q,h],[b+.321,q,h],.72,rail,13);
  for(const k of [-1,1])drum([b+.393*k,q,h],[b+.527*k,q,h],.537,green,14);
  const wheel=group(root,'Муфта насоса',x+.226*dir,q,h);
  const B=tools(T,wheel,m);B.drum([-.627,0,0],[.63,0,0],.136,rail,11);
  for(const k of [-1,1])B.drum([k*.033,0,0],[k*.224,0,0],.277,steel,13);
  B.box(0,0,-.295,.427,.109,.593,signal);
  B.finish('Полумуфты');
  if(spin)actors.push(t=>{wheel.rotation.x=t*8.37});
  for(const k of [-1,1])box(x+.32*dir,q+k*.406,.787,.598,.055,1.323,iron);
  box(x+.32*dir,q,2.094,.599,.832,.064,ochre);
  tube([[b,q,1.92],[b,q,2.476],[b,q+.292,2.76],[b,q+.543,2.76]],.039,rail,7);
  dial(K,b,q+.553,2.76,.17,spin?2.514:-.32);
  stop(x,q,4.386,1.373,low,2.73);
  return b;
}
function waterCircuit(ctx,plant){
  const {K,stop,ground,f}=ctx,{box,tube,rod,bar,drum}=K;
  // Match clarifier() in plant.js. The eastern tank already has a submerged
  // feed centre and an outlet elbow in the yard. Cross the lane underground.
  const tank=plant.tanks.find(r=>r.id==='f5_thickener2');
  const [cx,cq]=f.local(tank.x,tank.z);
  const b=(tank.outlet||180)*Math.PI/180,d=tank.diameter/2+3;
  const ox=tank.x+d*Math.sin(b),oz=tank.z-d*Math.cos(b);
  const [u,v]=f.local(ox,oz);
  const well=ground.heightAt(ox,oz)-f.y-.4;
  ctx.connections.basin={id:tank.id,x:cx,q:cq,u,v,well};
  const p=pump(ctx,-13.923,-3.398,-1,0x668478);
  tube([[-12.871,-5.354,.731],[p,-5.354,.731],[p-.811,-4.913,.976],[p-.825,-3.398,1.485],[p-.284,-3.398,1.485]],.276,0x94745c,12);
  tube([[p,-3.398,1.986],[p,-3.398,2.938],[p,-3.033,3.275],[p,6.187,3.275],[p,6.603,2.796],[p,6.603,-1.872],[cx,cq,-1.872],[cx,cq,.782]],.187,0x977159,12);
  for(const q of [-1.234,1.565,4.733,6.015]){
    drum([p,q,3.275],[p,q+.079,3.275],.248,steel,10);
    bar([p,q,3.498],[p,q,6.11],.054,.058,iron);
  }
  // Clear-water return and two full pump sets in the side room.
  tube([[u,v,well+.02],[u,v,-2.429],[27.957,7.958,-2.429],[27.957,-18.652,-2.429],[27.957,-18.652,.97],[27.957,-6.346,.97]],.284,water,13);
  for(const [i,q]of [-7.61,-12.619,-17.432].entries()){
    const w=pump(ctx,25.868,q,1,i===2?0x687678:teal,i!==2);
    tube([[w+.28,q,1.474],[w+.918,q,1.474],[27.957,q,.975]],.233,alum,12);
    tube([[w,q,2.051],[w,q,3.8],[w-.324,q,4.142],[24.052,q,4.142]],.227,water,13);
    tap(K,25.248,q,4.14,.174);
    sign(ctx,'Н '+(i+1),25.693,q+.667,.525,1.142,0,'#284947','#f7ecd2',.296);
  }
  tube([[24.052,-17.432,4.142],[24.052,-2.681,4.142],[24.471,-2.096,4.67]],.31,water,13);
  stop(27.956,-12.481,.646,12.522,low,1.291);
  for(const q of [-8.67,-13.333,-17.46,-4.181])bar([24.041,q,4.144],[24.041,q,6.339],.053,.062,steel);
  for(const s of [-13.95,27.957]){
    const q=8.426,h=ground.heightAt(...f.world(s,q))-f.y;
    rod(s,q,h-.133,.71,.207,slab,.682,13);rod(s,q,h+.072,.477,.061,iron,.477,13);
    for(let j=-2;j<=2;j++)box(s,q+j*.127,h+.132,.721,.038,.021,steel);
  }
  // Pressure vessel and valve manifold between pumps and the two gas lines.
  for(const x of [9.889,14.427]){
    const q=-3.926;
    rod(x,q,low,1.53,.482,slab);
    rod(x,q,.648,1.322,.569,iron,.953);
    rod(x,q,1.217,.981,.642,teal,1.331);
    rod(x,q,1.859,1.331,5.788,0x64908d);
    rod(x,q,7.644,1.331,.689,teal,.658);
    rod(x,q,8.302,.659,.172,rail,.557);
    for(let j=0;j<4;j++)rod(x,q,2.118+j*1.785,1.376,.104,steel);
    tube([[x,q,8.431],[x,q,8.677],[x,q+.682,9.075],[x,-2.546,8.783],[x,-2.101,8.15],[x,-2.101,4.644]],.205,water,10);
    tube([[x,q,1.26],[x,q-1.569,1.26],[x,-5.928,1.07],[x,-5.928,-2.426],[x,7.96,-2.426]],.193,water,11);
    dial(K,x,q+1.396,2.929,.258);
    stop(x,q,3.217,3.877,low,8.486);
  }
  tube([[9.889,7.96,-2.426],[27.957,7.96,-2.426]],.202,water,11);
  tap(K,7.524,-2.101,4.668,.367);
  tap(K,16.915,-2.101,4.668,.367);
  sign(ctx,'ОБОРОТНАЯ ВОДА',13.248,-1.648,4.71,3.315);
}
function service(ctx){
  const {K,stop}=ctx,{box,rod,tube,drum,bar}=K;
  // A small monorail can service the pumps and the removable valves.
  K.girder([25.87,-19.86,5.614],[25.87,-3.663,5.614],.293,.372,steel);
  box(25.87,-9.99,5.069,.634,.894,.497,ochre);
  for(const k of [-1,1])drum([25.87+k*.171,-9.99,5.127],[25.87+k*.171,-9.99,3.111],.021,dark,6);
  K.tube([[25.87,-9.99,3.218],[25.87,-9.99,2.973],[25.87,-9.817,2.805],[25.87,-9.681,2.917]],.052,steel,7);
  for(let j=0;j<5;j++){
    const s=15.013+1.37*j;
    cabinet(K,s,-18.347,low,1.334,2.406,j%2?green:teal);
    const v= -18.39+.099*j;
    tube([[s,-18.391,2.59],[s,v,3.477],[22.479+.088*j,v,3.477],[22.479+.088*j,-4.191,3.477],
      [22.479+.088*j,-3.848,2.982],[22.479+.088*j,-3.848,2.154]],.037,dark,6);
  }
  stop(17.742,-18.379,6.936,.83,low,2.561);
  box(23.003,-3.967,.19,1.091,.672,2.073,teal);stop(23.003,-3.967,1.131,.692,low,2.093);
  // The conduit follows the side of the room. Terminate the feed in each pump's junction box.
  for(const q of [-7.61,-12.619,-17.432])tube([[22.61,q,3.477],[23.818,q,3.477],[24.16,q,3.007],[24.16,q,1.53],[24.33,q,1.48]],.063,oil,7);
  for(const q of [-15.91,-10.26,-6.11])bar([22.27,q,3.361],[23.039,q,3.361],.087,.068,steel);
  for(const x of [21.813,27.432,31.827]){
    const q=5.93;
    box(x,q,low,3.319,1.49,.361,slab);
    for(const k of [-1,1]){
      const s=x+k*.833;
      rod(s,q,.554,.592,.097,rail,.606,12);
      rod(s,q,.642,.458,1.121,teal,.473,13);
      rod(s,q,1.738,.552,.117,steel,.544,14);
      rod(s,q,1.856,.273,.337,iron,.23,11);
      K.torus(s,q,2.236,.397,.051,copper,12);
      for(const d of [-1,1])K.bar([s,q,2.21],[s+d*.401,q,2.21],.046,.048,green);
      tube([[s,q,.64],[s,q,-.883],[s,4.051,-2.422],[27.957,4.051,-2.422]],.155,water,8);
    }
    stop(x,q,3.39,1.613,low,2.277);
  }
  for(const x of [30.609,31.947,33.287,34.627]){
    cabinet(K,x,-2.692,low,1.29,2.283,teal);stop(x,-2.692,1.343,.746,low,2.466);
  }
  for(const q of [1.097,5.846]){
    box(37.077,q,low,2.371,1.19,.914,green);
    box(37.077,q,1.094,2.455,1.226,.148,slab);
    for(let k=-1;k<2;k++)rod(37.1+.647*k,q,1.24,.239,.438,rail,.236,10,false);
    stop(37.074,q,2.493,1.274,low,1.71);
  }
  for(let i=0;i<4;i++){
    const x=6.851+i*2.987;
    cabinet(K,x+.09,-6.415,low,1.08,2.239,0x587576);
    stop(x,-6.42,1.113,.786,low,2.332);
  }
  sign(ctx,'НАСОСЫ',25.675,-3.427,4.576,2.26);
}
export function wetHouse(ctx,plant){shell(ctx);lines(ctx);waterCircuit(ctx,plant);service(ctx);}