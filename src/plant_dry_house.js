// Dneproenergostal, Dust & Gas Cleaning 2008, figs. 1 and 2, table 1.
// Operator diagram: 16 sections, eight hoppers, rotary feeders 30–37,
// screws 38,39,40 and four DN-26s. Storey levels are fitted to the facade.
import * as THREE from 'three';
import shops from './plant_shops.json';
import {tools,group,iron,steel,rail,slab,ochre,signal,copper,oil,green,dark,pale,zinc,light,glass,cool,tau} from './plant_metal_art.js';
import {post,lamp,sign,panel} from './plant_bay_room.js';
import {hopper,motor,cabinet,dial,tap} from './plant_bay_parts.js';
import {smooth,mix} from './plant_melt_plan.js';
const fans=shops.duplex.filter.flues,body=0x819490,machine=0x408386,blue=0x506e7b;
const cells=[-12.72,-6.24,.24,6.72];
const zero=.12,drive=8.24,dust=14.18,bags=20.55,top=31.65;
const qRow=3.284;
function subfloor(ctx){
  const {K,stop}=ctx,{box,bar,rod,tube,girder,drum}=K;
  box(0,0,zero-.22,33.19,14.29,.22,0x978b74);
  for(const k of [-1,1]){
    for(let i=0;i<=4;i++){
      const x=-15.94+i*6.48;
      post(ctx,x,k*4.976,i===0&&k>0?drive:zero,i===4?dust:i===0?bags:34.3,.275,blue);
      if(i===0)post(ctx,x+.72,k*4.57,bags,34.3,.246,blue);
      if(i===4)post(ctx,x-.644,k*4.59,bags,34.3,.246,blue);
      if(i<4){
        for(const h of [drive,dust,bags,top]){
          const end=h===dust&&k>0&&i===3?8.058:x+6.48;
          girder([x,k*4.976,h-.3],[end,k*4.976,h-.3],.278,.389,blue);
          if(end< x+6.48){
            girder([end,4.976,h-.3],[end,6.93,h-.3],.206,.309,blue);
            girder([end,6.93,h-.3],[x+6.48,6.93,h-.3],.206,.309,blue);
          }
        }
        for(const h of [6.74,13.92,29.21,33.53])lamp(K,x+3.24,k*(h>15?5.77:1.14),k<0&&i===1&&h===29.21?30.58:h,.279);
      }
    }
    for(let i=0;i<3;i++){
      const y=4.92+i*.483;
      drum([-16,k*6.68,y],[16.27,k*6.68,y],.117-i*.022,i===0?0x6a7f7f:steel,9);
      for(let j=-15;j<17;j+=4.77){
        drum([j,k*6.68,y],[j+.093,k*6.68,y],.148,rail,9);
        if(i===0)bar([j,k*6.29,4.67],[j,k*7.025,4.67],.063,.096,iron);
      }
    }
    for(let i=0;i<4;i++) {
      const x=cells[i];
      for(const u of [-1,1])bar([x,k*4.976,5.36],[x+2.97*u,k*4.976,7.736],.126,.227,steel);
    }
  }
  for(const x of [-15.94,-9.46,-2.98,3.5,9.98]){
    for(const h of [drive,dust,top])girder([x,-4.98,h-.468],[x,4.98,h-.468],.264,.471,iron);
    K.truss([x,-6.85,33.72],[x,6.85,33.72],.716,10,steel,.073);
  }
  for(const x of fans){
    // Independent machine foundations, open bearing galleries underneath.
    for(const q of [-.391,3.97]){
      box(x,q,zero,1.46,1.175,.56,slab);
      box(x,q,.65,1.094,.901,6.66,0x998d7c);
      box(x,q,7.11,1.53,1.42,.76,slab);
      stop(x,q,1.47,1.16,zero,7.89);
      for(let i=0;i<10;i++)box(x,q+.463,.874+i*.089,1.09,.026,.091,i%2?ochre:dark);
    }
    girder([x,-1.17,7.386],[x,4.741,7.386],1.185,1.21,slab);
    for(const d of [-1,1]){
      const u=x+d*.73;
      tube([[u,2.85,8.33],[u,2.85,6.39],[u,2.53,6.06],[u,-1.28,6.06],[u,-1.68,5.64],[u,-1.68,1.21]],.053,d<0?copper:steel,8);
    }
    box(x,-1.75,zero,1.982,.71,.293,iron);
    box(x,-1.75,zero+.301,1.788,.694,.898,green);
    box(x,-1.75,1.238,1.939,.811,.086,rail);
    stop(x,-1.75,2,.81);
    motor(K,x-.21,-1.747,1.641,.251,.68);
    K.drum([x+.107,-1.747,1.65],[x+.71,-1.747,1.65],.121,rail,12);
    K.rod(x+.57,-1.74,1.31,.173,.51,iron);
    dial(K,x+.641,-1.413,1.713,.164);
  }
  // Air receivers and the small-bore regeneration supply up the end wall.
  for(const x of [-14.92,-13.01,-11.1]){
    const q=-5.75;
    rod(x,q,zero,.628,.34,iron);rod(x,q,.46,.449,.33,steel,.713);
    rod(x,q,.79,.713,3.11,blue);rod(x,q,3.896,.713,.38,blue,.287);
    for(const y of [1.02,3.53])rod(x,q,y,.748,.081,rail);
    tube([[x,q,4.21],[x,q,4.98],[x,q+.27,5.28],[x,q+.823,5.28]],.103,rail,9);
    dial(K,x,q+.807,1.98,.206);
    stop(x,q,1.48,1.491,zero,4.51);
  }
  tube([[-11.1,-4.928,5.28],[-15.66,-4.928,5.28],[-15.373,-4.96,5.86],[-15.373,-4.96,32.21],[-15.75,-4.96,32.68],[8.82,-4.96,32.68]],.137,0x6d959e,10);
  for(let i=0;i<6;i++)cabinet(K,-8.658+i*1.32,-6.477,zero,1.29,2.26,i%2?green:blue);
  stop(-5.36,-6.46,7.976,.77);
  sign(ctx,'ВОЗДУХ',-12.97,-5.014,2.858,1.21);
  sign(ctx,'ДЫМОСОСЫ  1 — 4',-5.533,-6.741,2.94,3.571);
  for(const q of [-4.43,-3.13,1.05,2.571])box(-3.501,q,zero+.003,24.619,.065,.01,0xcb9c4e);
  // Shared storage upstream of the dust discharge. The ports face the service road.
  box(12.05,2.02,8.681,3.52,3.62,3.389,body);
  for(let i=0;i<5;i++)box(12.05,2.02,8.68+i*.838,3.68,3.78,.096,blue);
  hopper(K,12.05,2.02,4.93,8.687,.84,.84,3.54,3.64,steel);
  box(12.05,2.02,4.249,.791,.761,.751,green);
  for(const x of [10.39,13.71])for(const q of [.34,3.71])post(ctx,x,q,zero,9.93,.254);
  box(12.05,2.02,.123,2.44,2.145,.285,slab);
  rod(12.05,2.02,.398,1.025,2.954,blue);
  rod(12.05,2.02,3.343,1.043,.384,steel,.547);
  rod(12.05,2.02,3.652,.48,.649,dark);
  for(let i=0;i<6;i++)rod(12.05,2.02,3.756+i*.089,.494,.047,steel);
  stop(12.05,2.02,2.449,2.153,zero,4.866);
  stop(12.05,2.02,3.626,3.765,5.041,7.09);
  sign(ctx,'СБОР ПЫЛИ',12.05,3.066,2.057,1.573);
}
function exhaust(ctx){
  const {T,root,m,K,stop,actors}=ctx,{tube,box,drum,bar}=K;
  // The elbow passing over the short eastern wing returns from the clean plenum.
  tube([[14.2,0,18.135],[14.2,0,13.66],[14.2,-.47,12.37],[14.2,-1.68,11.19],[14.2,-3.181,10.296],[13.54,-4.374,10.296],[12.491,-4.795,10.296],[-8.227,-4.795,10.296]],1.635,body,22);
  drum([14.2,0,17.965],[14.2,0,18.163],2.093,rail,24);
  drum([-8.19,-4.795,10.296],[-15.043,-4.795,10.296],1.042,body,20);
  stop(-.898,-4.8,28.612,3.395,8.271,3.776);
  stop(14.13,-1.509,3.56,6.38,8.23,10.14);
  for(let i=-2;i<=5;i++){
    const x=2.38*i-.35;
    drum([x,-4.795,10.296],[x+.127,-4.795,10.296],1.713,steel,22);
    box(x,-4.8,8.24,.31,2.157,.964,iron);
  }
  for(const [i,flue]of fans.entries()){
    const d=i===1?-1:1,x=flue+(i===0?-.345:i===1?.313:0),q=2.006,y=10.293;
    const intake=x-1.947*d;
    tube([[intake,-4.768,y],[intake,.678,y],[intake+.29*d,1.554,y],[intake+.982*d,q,y],[x,q,y]],.914,0x929a92,18);
    for(const p of [-2.876,-2.26,-1.79,.02,.519])drum([intake,p,y],[intake,p+.091,y],.986,steel,19);
    box(intake,-1.073,drive,.44,.32,2.093,iron);
    stop(intake,-.063,1.874,4.918,drive,3.363);
    box(x,q,drive,1.81,3.161,.384,slab);
    box(x,q,drive+.325,1.624,2.926,.241,blue);
    // Scroll cross section grows with angle toward the discharge on the front wall.
    const rotor=group(root,'ДН-26 · рабочее колесо '+(i+1),x,q,y);
    const R=tools(T,rotor,m);
    R.drum([-.36,0,0],[.34,0,0],.348,rail,16);
    for(let n=0;n<12;n++){
      const a=tau*n/12;
      const pt=(s,angle,r)=>[s,r*Math.sin(angle),r*Math.cos(angle)];
      R.face(pt(-.404,a,.343),pt(.404,a,.343),pt(.404,a+.283,1.291),pt(-.404,a+.283,1.291),n%2?0xb7b997:0x9c8d6f);
    }
    R.drum([-.474*d,0,0],[-.39*d,0,0],1.301,dark,26);
    R.drum([.32*d,0,0],[1.124*d,0,0],.197,rail,12);
    R.box(.852*d,0,-.247,.158,.104,.484,signal);
    R.finish('Вал и лопатки');
    actors.push(t=>{rotor.rotation.x=t*7.3+i});
    const p=(t,l,r)=>[x+l,q-r*Math.sin(t*tau),y+r*Math.cos(t*tau)];
    for(let j=0;j<28;j++){
      const a=j/28,b=(j+1)/28,ri=1.383+.568*a,rj=1.383+.568*b;
      K.face(p(a,-.683,ri),p(a,.683,ri),p(b,.683,rj),p(b,-.683,rj),j%3?blue:0x536e78);
      for(const k of [-1,1]){
        const w=k*.689;
        const inner=k===d?.197:.918;
        if(i!==3||k!==1)K.face(p(a,w,inner),p(b,w,inner),p(b,w,rj),p(a,w,ri),machine);
        else if(j%3===0)bar(p(a,w,.22),p(a,w,ri),.046,.055,rail);
        if(j%4===0)bar(p(a,w,inner),p(a,w,ri),.074,.052,steel);
        bar(p(a,w,ri),p(b,w,rj),.058,.061,steel);
      }
    }
    // One guarded open side is a model cutaway for viewing the wheel.
    if(i===3)for(const r of [.58,1.12,1.342])drum([x+.685,q,y],[x+.725,q,y],r,iron,18,false);
    const mx=x+d*1.627;
    box(mx,q,drive,1.245,1.813,1.246,slab);
    box(mx,q,drive+1.233,1.274,1.77,.143,steel);
    motor(K,mx,q,y,.537,1.026,0x48706a);
    tube([[mx,q+.492,y],[mx,q+.806,y],[mx,q+1.059,y-.326],[mx,q+1.059,drive]],.067,oil,7);
    stop(x+.686*d,q,3.129,3.731,drive,4.972);
    tube([[x,q,11.849],[flue,3.937,11.85],[flue,6.97,11.85]],1.269,0x989e90,18);
    for(const p of [4.256,5.649,6.217])drum([flue,p,11.85],[flue,p+.121,11.85],1.331,steel,21);
    box(x,3.685,9.329,1.417,.102,.575,0x466366);
    sign(ctx,'ДН-26   № '+(i+1),x,3.746,9.63,1.4,0,'#294c4e','#f0e4bc',.433);
    for(const k of [-1,1])bar([x+k*.64,3.657,8.263],[x+k*.64,3.657,9.67],.092,.092,blue);
    stop(x,3.69,1.47,.176,drive,1.714);
  }
  sign(ctx,'ЧИСТЫЙ ГАЗ',2.87,-3.131,10.229,2.35,0,'#345957');
}

// Through a service cutaway the helical flights move toward the receiving screw.
function screw(ctx,x,q,h,len,cross,number){
  const {K,root,T,m,actors}=ctx;
  const shell=group(root,'Транспортёр № '+number,x,q,h);
  if(cross)shell.rotation.y=-Math.PI/2;
  const U=tools(T,shell,m);
  const spindle=group(shell,'Шнек'),B=tools(T,spindle,m);
  const a=-len/2,b=len/2;
  U.box(0,0,-.307,len,.598,.107,blue);
  for(const k of [-1,1]){
    U.box(0,k*.305,-.279,len,.073,k>0?.276:.593,blue);
    U.box(0,k*.312,.292,len,.105,.053,steel);
    U.box(k*(b-.064),0,-.24,.128,.588,.544,iron);
  }
  if(!cross)U.box(-8.404-x,0,.287,1.52,.63,.149,blue);
  for(let j=a;j<b-.33;j+=1.243){
    U.box(j,.348,-.26,.071,.081,.61,rail);
    if(j<a+3||j>b-3||cross)U.box(j+.5,0,.28,1,.59,.06,body);
  }
  motor(U,a-.58,0,0,.235,.761);
  U.drum([a-.398,0,0],[a+.04,0,0],.124,rail,10);
  U.finish();
  B.drum([a,0,0],[b,0,0],.061,rail,9);
  const n=Math.round(len/.34)*8;
  const p=(i,r)=>[mix(a,b,i/n),Math.sin(tau*i/8)*r,Math.cos(tau*i/8)*r];
  for(let j=0;j<n;j++)B.face(p(j,.057),p(j,.251),p(j+1,.251),p(j+1,.057),j%8?0xb7afa0:steel);
  B.finish('Винтовая поверхность');
  actors.push(t=>{spindle.rotation.x=t*(cross?4.31:3.83)});
}
function collection(ctx){
  const {K,root,T,m,stop,actors}=ctx,{box,drum,bar}=K;
  screw(ctx,11.644,0,13.913,7.67,true,40);
  box(11.644,2.935,12.02,.798,.862,1.646,blue);
  box(12.05,2.02,11.96,3.65,3.77,.132,steel);
  for(let j=0;j<2;j++){
    const v=j?1:-1,q=qRow*v;
    screw(ctx,-1.139,q,14.99,26.245,false,38+j);
    box(11.668,q,14.129,.59,.61,.728,steel);
    for(let i=0;i<4;i++){
      const n=i+j*4,x=cells[i];
      // Each collector serves two sections with separate pulse distribution.
      hopper(K,x,q,16.468,20.812,.84,.831,5.99,3.197,i%2?0x8b9c97:0x9a9e90);
      for(const k of [-1,1]){
        bar([x+.179*k,q+v*.446,16.584],[x+1.59*k,q+v*1.629,20.837],.074,.102,steel);
        box(x,q,16.38+k*.06,1.013,.971,.084,iron);
      }
      box(x,q,15.292,.705,.707,1.174,blue);
      drum([x-.54,q,15.848],[x+.484,q,15.848],.497,machine,14);
      drum([x+.481,q,15.848],[x+.652,q,15.848],.191,rail,10);
      motor(K,x+1.071,q,15.848,.258,.892,blue);
      box(x+1.023,q,15.401,1.327,.749,.129,iron);
      const axle=group(root,'Шлюзовой питатель '+(n+30),x-.583,q,15.848);
      const R=tools(T,axle,m);
      R.drum([-.11,0,0],[.039,0,0],.287,dark,14);
      R.box(-.118,0,-.24,.048,.085,.489,ochre);
      R.finish();actors.push(t=>{axle.rotation.x=t*1.67+i});
      for(const d of [-.9,.9]){
        box(x+d,q,dust,.118,.55,.601,steel);
        box(x+d,q,14.628,.18,.724,.113,iron);
      }
      const ht=18.284;
      box(x,q-1.036*v,ht,1.856,.18,.759,blue);
      sign(ctx,'Б '+(n+1)+'   /   '+(n+30),x,q-1.138*v,ht+.372,1.64,j?180:0,'#33545b','#f6edc5',.479);
    }
    stop(-1.712,q,27.156,.753,14.663,.762);
    for(const x of cells)stop(x,q,1.7,1.285,dust+.9,1.969);
    if(!j)sign(ctx,'ШНЕК 38',-3.2,q+.408,14.934,1.522,0,'#ac6729','#fff7de',.315);
    else sign(ctx,'ШНЕК 39',-3.2,q-.391,14.934,1.526,180,'#ac6729','#fff7de',.315);
  }
}
// Cells are shown in section on the service side. Repeat the sleeve bank as
// instances, including tube sheet, cage ties and compressed-air lances.
function filtration(ctx){
  const {K,T,m,root,actors,stop}=ctx,{box,bar,drum,tube,rod}=K;
  const template=group(root,'Ряды рукавов');
  const B=tools(T,template,m);
  for(let col=0;col<10;col++)for(let r=0;r<7;r++){
    const x=(col-4.5)*.27,q=(r-3)*.379;
    B.rod(x,q,21.361,.105,7.343,(r+col*3)%5?0xbab39e:0xaaa38b,.105,7,false);
    B.rod(x,q,21.274,.111,.138,steel,.113,7);
    B.rod(x,q,28.489,.122,.255,rail,.129,7,false);
    if(r===0||r===6)for(let i=0;i<3;i++)B.rod(x,q,22.41+i*2.024,.109,.034,0x988e76,.109,7,false);
  }
  const shape=B.finish();root.remove(template);
  const rows=new THREE.InstancedMesh(shape.geometry,m,16);rows.name='ФРИР · шестнадцать секций';
  root.add(rows);
  // Dirty gases enter at the actual end of the west elbow. Clean channels
  // run above the tube sheets and return to the existing east drop.
  drum([-16.439,0,27],[-14.48,0,27],2.307,steel,20);
  drum([-14.6,0,27],[-14.38,0,27],2.392,rail,20);
  for(const side of [-1,1]){
    const q=qRow*side;
    box(-2.97,q,28.69,25.832,3.24,1.611,body);
    box(-2.97,q,28.607,25.832,3.39,.156,blue);
    tube([[6.82,q,29.495],[7.83,q*.886,29.375],[8.846,q*.46,28.334],[9.368,0,27.11],[10.355,0,27.11]],1.181,rail,18);
    if(side>0)tube([[8.75,-4.96,32.68],[9.584,-4,32.68],[9.584,4.52,32.68],[8.73,4.933,32.68],[-15.788,4.933,32.68]],.119,0x789fa6,9);
    for(let i=0;i<4;i++){
      const x=cells[i],n=i+(side>0?4:0);
      // Branches off the tapering central distribution main.
      if(side<0){
        const y=26.52,r=1.86-i*.322;
        drum([x-3.296,0,y],[x+3.255,0,y],r,0x98795f,20);
        for(const k of [-2.24,1.98])drum([x+k,0,y],[x+k+.142,0,y],r+.079,iron,20);
        stop(x,0,6.4,2*r,23.8,5.25);
      }
      for(const k of [-1,1]){
        const a=x+1.528*k,id=2*n+(k===1?1:0);
        rows.setMatrixAt(id,new THREE.Matrix4().makeTranslation(a,0,q));
        box(a,q,20.729,2.991,3.26,.337,steel);
        box(a,q,21.052,2.996,3.281,.265,body);
        box(a,q-side*1.574,21.278,2.939,.109,7.357,blue);
        box(a+1.467,q,21.187,.082,3.21,7.57,steel);
        if(k===-1)box(a-1.473,q,21.187,.069,3.185,7.467,iron);
        tube([[a,0,26.52],[a,q*.278,25.91],[a,q*.355,24.251],[a,q*.533,23.838]],.598,steel,11);
        const closed=id===1||id===4||id===8||id===13;
        const edge=q+side*1.625;
        if(closed)box(a,edge,21.132,2.914,.085,7.479,body);
        for(let j=0;j<5;j++)box(a,edge,21.257+j*1.805,2.965,.103,j===0?.185:.08,blue);
        for(const p of [-1,1])bar([a+1.425*p,edge,20.808],[a+1.425*p,edge,28.753],.123,.143,blue);
        stop(a,q,3,3.236,20.57,9.92);
        // Paired section hatches and pulse pipes visible from the clean gallery.
        box(a,q,top,2.669,2.099,.153,iron);
        for(let j=-2;j<=2;j++){
          box(a+j*.516,q,top+.158,.482,1.94,.083,0x849b99);
          drum([a+j*.516,q-1.043,top+.354],[a+j*.516,q+1.043,top+.354],.049,rail,7);
        }
        const r=q+side*1.325;
        drum([a-1.33,r,32.443],[a+1.33,r,32.443],.232,machine,13);
        for(const j of [-1,0,1])tube([[a+j*.826,r,32.485],[a+j*.826,r-side*.269,32.475],[a+j*.826,q+side*.954,32.13],[a+j*.826,q+side*.954,30.136]],.067,steel,7);
        drum([a,r,32.443],[a,side*4.96,32.67],.114,iron,9);
        box(a,q+side*1.72,22.372,.951,.106,.481,0x355353);
        sign(ctx,'С '+(id+1),a,q+side*1.79,22.611,.87,side<0?180:0,'#334b4d','#ffebc1',.416);
        // Air valve plunger; the moving indicator follows the same index as the panel.
        const trigger=group(root,'Клапан секции '+(id+1),a,r,32.61);
        const U=tools(T,trigger,m);
        U.rod(0,0,0,.084,.23,signal);U.rod(0,0,.223,.116,.051,0xdd8149);U.finish();
        actors.push(t=>{trigger.position.y=32.61+Math.max(0,1-Math.abs(t%32-id*2-.61)*2.4)*.178});
        stop(a,q+side*.29,2.712,2.96,top,.98);
      }
    }
  }
}
function panelRoom(ctx){
  const {K,actors,stop}=ctx,{box,bar,drum}=K;
  // An operator desk, with only the plant states that exist on the model.
  const x=5.785,q=-6.252;
  box(x,q,zero,4.151,1.17,.887,green);box(x,q,1.001,4.271,1.236,.112,pale);
  box(x,q-.098,1.114,2.467,.782,1.613,dark);
  box(x,q+.302,1.171,2.311,.066,1.487,glass);
  stop(x,q,4.31,1.284);
  for(const k of [-1,1]){
    const s=x+1.618*k;
    cabinet(K,x+2.705*k,q-.281,zero,1.08,2.496,steel);
    stop(x+2.705*k,q-.281,1.09,.761);
    box(s,q,1.108,.713,.881,.456,steel);
    dial(K,s,q+.485,1.349,.194,k*.73+1.5);
    for(let i=0;i<4;i++)drum([s+(i-1.5)*.13,q+.607,1.1],[s+(i-1.5)*.13,q+.607,1.148],.046,i===3?signal:dark,8);
  }
  const cv=document.createElement('canvas');cv.width=720;cv.height=464;
  const g=cv.getContext('2d'),map=panel(ctx,cv,x,q+.342,1.911,2.186,1.409,0);
  let last;
  actors.push(t=>{
    const first=t>=115&&t<156,second=t>=183&&t<202,active=Math.floor(t/2)%16;
    const state=active*3+(first?1:second?2:0);
    if(state===last)return;last=state;
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const text=(x,y,text,size=19,c='#eff9f9')=>{g.font='bold '+size+'px Arial';g.fillStyle=c;g.fillText(text,x,y)};
    rect(0,0,720,464,'#152d37');rect(0,0,720,67,'#294551');
    text(20,39,'ЧМЗ    /    ГАЗООЧИСТКА    ·    ФРИР-12000',28);
    text(20,99,first||second?'ПРОДУВКА   ·   КОНВЕРТЕР '+(first?'1':'2'):'МЕЖДУ ПРОДУВКАМИ',23,'#9ceaae');
    text(20,139,first||second?'Камин и фонари отделений':'Фонари миксера и конвертерного пролёта',20);
    for(let i=0;i<8;i++){
      const a=21+(i%4)*130,b=167+Math.floor(i/4)*88;
      rect(a,b,116,61,'#526e73');
      for(let j=0;j<2;j++){
        const n=i*2+j;
        rect(a+5+j*56,b+5,49,28,n===active?'#ffbd50':'#77d393');
        text(a+19+j*56,b+26,String(n+1),19,'#152d37');
      }
      text(a+12,b+53,'Бункер '+(i+1),17);
    }
    text(554,190,'Импульс',19);text(554,225,'С '+(active+1),28,'#ffbf5a');
    text(554,287,'Питатели',19);text(554,318,'30 — 37',22,'#9de3b2');
    rect(20,349,680,3,'#6b8584');text(22,389,'Шнеки  38  +  39    →    40     /     Сбор пыли',22);
    text(22,436,'ДН-26       1      ●        2      ●        3      ●        4      ●',22,'#9de3b2');map.needsUpdate=true;
  });
}
export function dryHouse(ctx){
  const {deck,step,K}=ctx;
  // Internal ribs follow the sheet skin. Daylight bands are at the heights
  // of the three rows of narrow openings visible between the four stacks.
  for(const k of [-1,1]){
    for(let x=-16.19;x<16.50;x+=2.202){
      const h=x>10.52?18.23:34.14;
      K.box(x,k*6.93,zero,.118,.129,h-.12,0x7f8984);
      for(let y=2.28;y<h;y+=2.676)K.box(x+.99,k*6.993,y,2.058,.066,.082,steel);
    }
    for(const x of cells){
      for(const y of [2.27,6.417,9.192,13.156,15.338,18.567,22.72,27.6,32.64])
        K.box(x,k*6.987,y,5.932,.067,.078,steel);
      for(const j of [-1,1])K.bar([x-2.751,k*6.902,16.11+j*1.428],[x+2.751,k*6.902,16.11-j*1.428],.069,.093,steel);
    }
  }
  for(let x=-14.7;x<9.6;x+=4.45)for(const [y,h]of [[3,.57],[19.8,1.25],[32.66,.95]]){
    K.box(x,6.902,y-.035,1.169,.108,h+.082,iron);
    K.box(x,6.839,y,1.053,.038,h,cool);
    K.box(x,6.81,y,.043,.044,h,steel);
  }
  subfloor(ctx);exhaust(ctx);collection(ctx);filtration(ctx);panelRoom(ctx);
  deck(drive,-16.49,-7,16.48,7,0x918c7e,[[10.245,.13,13.869,3.916]]);
  deck(dust,-16.49,-7,10.702,7,0x8e897b);
  deck(dust,10.702,4.01,16.45,7);
  deck(bags,-16.49,-6.989,10.46,6.989,0x938e82,cells.flatMap(x=>[-1,1].map(k=>[x-3.013,qRow*k-1.67,x+3.013,qRow*k+1.67])));
  deck(26.14,-4.71,-7,-2.278,-5.148);
  deck(top,-16.46,-7,10.55,7,0x928e83);
  // Crossover above each closed section of the screw trough. The two rows
  // can be serviced without stepping on a moving flight or through a hopper.
  for(const k of [-1,1]){
    const x=-8.404;
    deck(15.688,x-.54,k*qRow-.728,x+.54,k*qRow+.728,iron);
    step([x,k*5.921,dust],[x,k*(qRow+.72),15.688],1.079);
    step([x,k*.583,dust],[x,k*(qRow-.72),15.688],1.079);
    for(const d of [-1,1]){
      K.fence([x+d*.54,k*qRow-.723,15.688],[x+d*.54,k*qRow+.723,15.688]);
      for(const s of [-1,1])K.box(x+d*.54,k*qRow+s*.601,dust,.077,.077,1.47,iron);
    }
  }
  step([-14.355,6.06,zero],[.772,6.06,drive],1.383);
  step([8.64,-.965,drive],[8.64,5.405,dust],1.247);
  step([7.28,6.016,dust],[-4.556,6.016,bags],1.38);
  step([7.671,-6.039,bags],[-2.378,-6.039,26.14],1.39);
  step([-4.565,-6.039,26.14],[-14.574,-6.039,top],1.39);
  for(const [a,b,y]of [[-14.355,.719,drive],[7.28,-4.485,bags],[-4.525,-14.574,top]]){
    const q=y===top?-5.28:5.28;K.fence([a,q,y],[b,q,y]);
  }
  K.fence([7.964,-.98,dust],[7.964,2.814,dust]);
  K.fence([9.294,-.98,dust],[9.294,2.814,dust]);
  K.fence([10.534,-6.971,dust],[10.534,3.981,dust]);
  K.fence([10.611,4.059,dust],[16.42,4.059,dust]);
  K.fence([-4.548,-5.262,26.14],[-2.309,-5.262,26.14]);
  for(const k of [-1,1])K.fence([10.123,.08+k*1.979+1.964,drive],[14.11,.08+k*1.979+1.964,drive]);
  for(const [h,name]of [[2.98,'ДЫМОСОСЫ ↑'],[10.69,'ПЫЛЬ  ·  ФРИР ↑'],[16.56,'РУКАВНЫЙ ФИЛЬТР ↑'],[22.85,'РЕГЕНЕРАЦИЯ ↑']]){
    const side=h>21?-1:1;
    sign(ctx,name,h<5?-13.79:8.28,side*6.99,h,2.77,side>0?180:0);
  }
}