// The railway workshops on Bazhova and the narrow strip between Grebeshok
// and the river. Use the existing tracks, perimeter fences and road beds.
import {block,plane,wallFrame,renderSign} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint,mix,xz,levels,solid,light,entry,gable,flat,trim,metal,shadow,zinc,pad,drain} from './newtown_forms.js';
import {lean,band,bars,doors,steel,blue,red,floorAt,portal,steelFlight,sheets} from './old_rail_forms.js';

const brick='#ded5c5',limestone='#ece9df',soot='#55453e';
const point=(f,s,d)=>xz(f.point(s,0,d));

function depotGate(c){
  const right=[1285.07,58.14],left=[1279.45,54.17],Y=c.at(1282.4,56.4);
  const f=wallFrame(right,left,Y),L=f.length,p=f.point;
  const pale=paint('#6396b2');
  pad(c,[[1281.35,51.76],[1287.03,55.58],right,[1290.3,61.8],[1286.8,66.4],
    [1278.1,63.53],[1272.5,59.1],[1274,55.2],left],'#938e84',.032);
  for(const s of [0,L]){
    for(const u of [s-.155,s+.155])block(c.b,f,u-.05,u+.05,-.21,5.62,-.125,.09,blue);
    for(let y=.22;y<5.55;y+=.37)block(c.b,f,s-.18,s+.18,y,y+.047,-.038,.035,pale);
    beam(c.b,p(s,.06,-.8),p(s,2.5,-.1),.055,.063,blue);
  }
  for(const h of [5.54,5.97])block(c.b,f,-.32,L+.32,h,h+.067,-.08,.08,blue);
  for(let i=0;i<=7;i++)beam(c.b,p(-.29+i*(L+.58)/7,5.55),p(-.29+i*(L+.58)/7,5.99),.05,.045,pale);
  for(let i=0;i<12;i++)beam(c.b,p(.28+i*(L-.56)/11,6.02),p(.28+i*(L-.56)/11,6.49),.026,.029,metal);
  renderSign(c.signs,f,L*.5,6.57,.021,'В А Г О Н Н О Е   Д Е П О',L*.97,.65,'rgba(0,0,0,0)','#b34c35','street');
  // The two leaves fold inwards, clear of the asphalt through the portal.
  for(const side of [0,1]){
    const a=side?point(f,L-1.30,-2.92):point(f,.23,0);
    const b=side?point(f,L-.23,0):point(f,1.30,-2.92);
    const g=wallFrame(a,b,Y),len=g.length;
    for(const s of [0,len])block(c.b,g,s-.047,s+.047,.08,2.46,-.04,.04,pale);
    for(const h of [.117,1.77,2.42])block(c.b,g,0,len,h,h+.07,-.04,.04,blue);
    for(let s=.105;s<len;s+=.16)plane(c.b,g,s,s+.041,.14,2.427,.009,pale);
    if(side){
      block(c.b,g,.09,len-.09,1.13,1.68,-.029,.065,trim);
      renderSign(c.signs,g,len*.5,1.405,.078,'ВРК',1.28,.47,'#214574','#fff','street');
    }else{
      block(c.b,g,.08,len-.08,1.09,1.68,-.029,.065,paint('#234b86'));
      for(const [y,s] of [[1.52,'ВАГОННОЕ РЕМОНТНОЕ ДЕПО'],[1.26,'ЧУСОВСКАЯ']])
        renderSign(c.signs,g,len*.5,y,.083,s,len-.23,.274,'#234b86','#fff','street');
    }
  }
  for(let j=0;j<18;j++){
    const point=(t,r,d)=>p(Math.sin(t*Math.PI/9)*r,2.83+Math.cos(t*Math.PI/9)*r,d);
    for(const [r,q,col] of [[.29,.126,red],[.242,.134,trim]])
      c.b.face(p(0,2.83,q),point(j,r,q),point(j+1,r,q),col);
  }
  renderSign(c.signs,f,0,2.83,.151,'15',.35,.36,'rgba(0,0,0,0)','#1c2224','street');

  // The gatehouse already belongs to chusovskaya.js. Only fit the canopy
  // and openings on its blank 5.6 m street wall.
  const a=wallFrame([1290.2,61.8],[1285.6,58.6],c.at(1289.5,58));
  plane(c.brick,a,0,a.length,.06,2.77,.023,paint('#dbc3a6'));
  plane(c.b,a,0,a.length,.12,.56,.028,paint('#955e53'));
  light(c,a,1.73,.93,1.97,1.25,2,2,'#6b6760',.04);
  entry(c,a,3.88,.16,1.07,2.12,'#7e6251',.025,false);
  block(c.b,a,-.15,5.76,2.43,3.36,-.26,.96,paint('#d5d1c9'));
  c.detail(b=>{
    for(let j=0;j<8;j++)plane(b,a,-.13,5.74,2.48+j*.113,2.5+j*.113,.965,zinc);
    for(let i=0;i<2;i++){
      const s=.76+i*.99;
      for(const t of [0,1])beam(b,a.point(s+.95*t,1.01,.19),a.point(s+.95*(1-t),2.11,.19),.02,.02,metal);
    }
  });
}
function yardFence(c){
  const f=wallFrame([1279.45,54.17],[1250.35,32.24],0),L=f.length;
  for(let i=0;i<14;i++){
    const a=i*L/14,b=(i+1)*L/14,y=floorAt(c,f,(a+b)*.5);
    block(c.b,f,a,b,y-.24,y+2.02,-.103,.039,paint('#adaba0'));
    block(c.b,f,a-.054,a+.054,y-.26,y+2.09,-.133,.118,paint('#a09b92'));
    block(c.b,f,a,b,y+1.93,y+2.03,-.19,.118,paint('#a39e98'));
    c.detail(v=>{
      for(let u=a+.29;u<b;u+=.51)for(let h=.37;h<1.88;h+=.51){
        const p=f.point(u,y+h,.101);
        for(let k=0;k<4;k++){
          const q=j=>f.point(u+.24*Math.sin(j*Math.PI/2),y+h+.24*Math.cos(j*Math.PI/2),.043);
          v.face(p,q(k),q(k+1),paint(k%2?'#aeaa9f':'#b9b6ac'));
        }
      }
    });
  }
  // The open inspection lane inside the western entrance.
  const a=wallFrame([1243.85,27.42],[1249.60,31.72],0),p=a.point,H=floorAt(c,a,3)+4.25;
  for(const s of [.24,a.length-.24]){
    for(const d of [1.73,7.46,13.02])beam(c.b,p(s,floorAt(c,a,s,d)-.126,d),p(s,H,d),.115,.114,red);
    beam(c.b,p(s,H,1.5),p(s,H,13.25),.143,.207,metal);
  }
  c.b.quad(p(0,H+.13,1.36),p(a.length,H+.13,1.36),p(a.length,H+.13,13.56),p(0,H+.13,13.56),steel);
  const w=wallFrame([1255.3,31.7],[1251.3,28.66],0),base=floorAt(c,w,2);
  const r=[[1255.3,31.7],[1251.3,28.66],[1254.14,24.89],[1258.14,27.92]];
  solid(c,r,base,2.81,brick,'brick',.18);
  gable(c,r,base,2.81,1.22,'#934d3e','#c4bbaa',0,2.19,.22);
}
export function wagonYard(c,r){
  const Y=levels(c.at,r).mean-.09;
  const [a,b,d,e,g,h,i,j,k]=r;
  const head=[a,b,g,j,k],wing=[j,g,h,i],bay=[b,d,e,g];
  const fs=solid(c,r,Y,4.45,brick,'brick',.35,'#907e70');
  solid(c,head,Y,5.25,brick,'brick',0,brick,4.45);
  flat(c,head,Y,5.25,'#575556','#585353',.148);
  lean(c,wing,Y,4.45,1.08,1,'#796c66','#a8a6a1');
  flat(c,bay,Y,4.45,'#77797c','#66666a',.143);
  band(c,fs[4],4.51,.093,'#a8a9a8',.44);
  for(let j=0;j<4;j++)doors(c,fs[4],(j+.5)*fs[4].length/4,3.48,3.4,'#904338');
  for(let j=0;j<7;j++)doors(c,fs[3],(j+.5)*fs[3].length/7,3.68,3.33,j%2?'#904239':'#88403b');
  for(let j=0;j<5;j++)light(c,fs[1],5.63+j*8.84,2.27,2.36,1.05,3,j);
  for(let j=0;j<3;j++)block(c.b,fs[8],3.5+5*j,3.79+5*j,5.2,5.95,-6.36,-6.08,metal);
  pad(c,[[1243.2,21.39],g,e,[1281.5,54.32],[1253.82,33.71]],'#a19a8d');
  depotGate(c);
  yardFence(c);
}

function railDoors(c,r,Y){
  // Rail no. 132 ends exactly at the split in the west wall. Its approach
  // stands above the road-side court. Keep both levels at this end.
  const f=wallFrame(r[3],r[0],Y),u=Math.hypot(r[4][0]-r[3][0],r[4][1]-r[3][1]);
  doors(c,f,u,4.06,4.39,'#6e7877',{y:7.54-Y,ribbed:true});
  for(const s of [1.94,4.72]){
    light(c,f,s,1.86,1.18,1.37,2,0);light(c,f,s,4.57,1.18,1.61,2,1);
  }
}
function supplyOffice(c,r){
  const Y=5.75,eave=7.18,q=r.slice(0,4);
  const [track,end,f]=solid(c,q,Y,eave,limestone,'brick',.27,'#8a8780');
  gable(c,q,Y,eave,2.16,'#9ba0a2','#776d60',0,0,.34);
  for(const frame of [track,f])band(c,frame,eave-.03,.138,'#d4cdc0',.16);
  // The courtyard facade has a continuous run of narrow upstairs windows.
  for(let i=0;i<21;i++){
    const u=1.85+3.13*i;
    light(c,f,u,4.58,1.15,1.81,2,i,trim,0,false);
    if(i===1||i===12)entry(c,f,u,.165,1.43,2.45,'#65756f',0,true);
    else if(i<14||i%2===0)light(c,f,u,1.00,1.34,1.55,2,i+1);
    if(i>2)light(c,track,u,4.56,1.18,1.81,2,i+2);
    if(i>3&&i%2===1)light(c,track,u,1.17,1.37,1.51,2,i);
  }
  for(const u of [1.86,5.88,8.10,13.04])light(c,end,u,1.01,1.39,1.66,2,Math.round(u));
  light(c,end,1.84,4.61,1.28,1.52,2,0);
  const u=6.86;
  plane(c.b,end,u-.55,u+.55,3.79,6.04,.042,trim);
  plane(c.b,end,u-.43,u+.43,3.81,5.92,.06,paint('#515b5e'));
  steelFlight(c,end,u,3.84,1,1.26,1.53,'#37434a');
  drain(c,f,12.76,.14,eave);drain(c,f,53.15,.16,eave);
  c.detail(b=>{
    for(let j=.22;j<end.length;j+=.18){
      const h=2.16*Math.min(j,end.length-j)/(end.length/2);
      plane(b,end,j,j+.028,eave,eave+h,.048,paint('#5c5246'));
    }
    for(const h of [2.88,2.97])plane(b,end,.48,end.length-.37,h,h+.035,.045,steel);
    beam(b,end.point(7.17,7.28,.082),end.point(7.17,9.64,.082),.044,.044,steel);
  });
  railDoors(c,r,Y);
  const l=[2519.9,738.3],t=[2523.2,732.5];
  portal(c,t,l,4.48,['ЧУСОВСКАЯ  ДИСТАНЦИЯ','ЭЛЕКТРОСНАБЖЕНИЯ'],'#606969','#932f3b');
  sheets(c,[l,[2517.9,741.8],[2498.8,736.4]],2.15,true);
  sheets(c,[[2526.65,726.5],t,[2521.62,731.83]],2.15);
  pad(c,[r[3],r[2],[2517.66,724.34],[2525.54,728.45],t,l,[2517.9,741.8],[2498.5,736.3],[2502.2,729.7],
    [2487.7,721.7],[2472.2,717.86],[2466.1,714.3],[2459.5,710.5],[2461,707.7],
    [2441.7,696.1],[2414.1,666.8],[2417.75,666.91]],'#a79f91',.069);
}
export function energyYard(c,r,key){
  if(key==='229820619'){supplyOffice(c,r);return;}
  if(key==='230729780'){
    // Low second wing. The two parts of its lean-to roof follow the bend
    // in the courtyard, with a shorter span over the end service bay.
    const Y=5.27,split=mix(r[1],r[0],.775);
    const fs=solid(c,r,Y,4.03,limestone,'brick',.31,'#915547');
    lean(c,[r[1],r[2],r[3],split],Y,4.03,.67,1,'#78806e','#d5d1bd',.17);
    lean(c,[split,r[4],r[5],r[0]],Y,4.03,.43,1,'#7c836e','#d5d1bd',.16);
    for(const u of [3.09,8.68,18.89])doors(c,fs[2],u,3.72,3.36,'#8e4f46');
    entry(c,fs[2],13.78,.12,1.12,2.17,'#7f584f',0,false);
    doors(c,fs[4],3.65,3.69,3.33,'#935345');
    for(const s of [3,9.6,16.2,22.8,29.4])light(c,fs[0],s,2.33,1.15,.83,2,3);
    return;
  }
  if(key==='229820616'){
    const Y=levels(c.at,r).base;
    const fs=solid(c,r,Y,4.09,'#ede8dc','plaster',.53,'#91483e');
    lean(c,r,Y,4.09,1.16,1,'#817b73','#dfddcf');
    doors(c,fs[2],3.29,4.34,3.68,'#95534a');
    entry(c,fs[1],2.46,.17,1.03,2.09,'#773938',0,false);
    light(c,fs[1],6.35,1.53,.87,.84,2,2);
  }else{
    const Y=5.27;
    const fs=solid(c,r,Y,4.59,'#e8e2d5','brick',.4,'#916455');
    lean(c,r,Y,4.59,.64,1,'#7c806d','#d6d0c0');
    for(let j=0;j<6;j++)doors(c,fs[1],(j+.5)*fs[1].length/6,3.74,3.56,j===4?'#905449':'#8d5044');
    for(const s of [4,13,22,31,38])light(c,fs[3],s,2.35,1.24,.84,2,s);
  }
}


function riversideStore(c,r){
  const Y=levels(c.at,r).mean,h=3.71;
  const [f,east,bank,west]=solid(c,r,Y,h,'#d4cbb9','plaster',.38,'#9b9385');
  gable(c,r,Y,h,2.19,'#adb1b0','#d3c9b5',0,0,.32);
  // East entrance with a narrow timber ramp, no concrete flight at the lane.
  const u=east.length*.573;
  block(c.b,east,u-.83,u+.83,.49,2.96,-.025,.07,paint('#e0d4c2'));
  plane(c.b,east,u-.69,u+.69,.57,2.83,.094,paint('#71503d'));
  light(c,east,u,2.47,1.29,.42,4,0,'#685246',.115);
  plane(c.b,east,u-.38,u+.38,3.68,5.19,.038,paint('#76665a'));
  const run=2.36,ground=floorAt(c,east,u,run);
  for(let j=0;j<6;j++){
    const k=u-.63+j*.21;
    beam(c.b,east.point(k,.567,.08),east.point(k,ground+.041,run),.202,.084,paint(j%2?'#90735a':'#856f59'));
  }
  c.collision.flight(east,u-.734,u+.734,.18,.218,.61,(.6-ground)/10,11);
  for(let i=0;i<9;i++){
    const s=2.77+3.46*i;
    if(i<3){
      plane(c.b,f,s-.64,s+.64,1.02,2.86,.033,shadow);
      for(let j=0;j<5;j++)plane(c.b,f,s-.59+j*.236,s-.37+j*.236,1.08,2.62,.046,paint(j%2?'#77685a':'#6b5c50'));
      for(const v of [1.32,2.44])plane(c.b,f,s-.64,s+.64,v,v+.093,.06,sootColor);
    }else if(i===4)bars(c,f,s,1.01,1.47,1.76,2,.42);
    else light(c,f,s,.98,1.42,1.76,2,4,trim,0,true);
    if(i%2===0)light(c,bank,s,1.11,1.23,1.65,2,i);
  }
  light(c,west,west.length*.56,1.02,1.44,1.61,2,2,trim,0,true);
  // Small dormer over the mixed run of replacement and boarded windows.
  const a=17.64;
  block(c.b,f,a-.83,a+.83,h+.28,h+1.49,-4.22,-1.97,paint('#806c53'));
  block(c.b,f,a-.98,a+.98,h+1.46,h+1.57,-4.61,-1.76,steel);
  light(c,f,a,h+.65,.76,.69,2,0,'#b6c3bf',-1.97);
  c.detail(b=>{
    const patches=[[1.12,.36,.72,.58],[4.85,1.28,.38,.23],[11.41,.42,.55,.49],
      [12.14,1.96,.24,.43],[17.74,.78,.33,.25],[20,.76,.33,.32],[23.42,.34,.83,.68]];
    for(const [x,y,w,d] of patches){
      b.face(f.point(x,y,.014),f.point(x+w,y,.014),f.point(x+w*.52,y+d,.014),paint('#b9aa92'));
      b.face(f.point(x+w*.23,y+.21,.015),f.point(x+w*1.22,y+.16,.015),f.point(x+w*.9,y+d,.015),paint('#c4b49d'));
    }
  });
}
const sootColor=paint(soot);

function workshops(c,r,key){
  const Y=levels(c.at,r).base;
  if(key==='230729753'){
    const fs=solid(c,r,Y,6.48,brick,'brick',.18,'#ad9d8c');
    gable(c,r,Y,6.48,2.57,'#6b6260','#735644',0,0,.22);
    const f=fs[2],g=fs[3];
    for(const s of [1.61,4.55,7.84,14.81,17.79])light(c,f,s,4.23,1.46,1.72,2,1);
    light(c,f,10.73,3.35,1.17,2.41,1,4);
    for(let j=0;j<6;j++)for(const y of [1.12,4.19])light(c,fs[0],1.7+3.38*j,y,1.45,1.61,2,j);
    plane(c.b,g,g.length/2-.42,g.length/2+.42,7.56,8.11,.028,shadow);
    for(let v=7.61;v<8.1;v+=.125)plane(c.b,g,g.length/2-.41,g.length/2+.41,v,v+.045,.05,steel);
    return;
  }
  if(key==='230729776'){
    const frame=[r[0],r[1],r[3],r[4]];
    const fs=solid(c,frame,Y,4.39,brick,'brick',.16,'#aa9c8c');
    flat(c,frame,Y,4.39,'#625e58','#756255',.16);
    const f=fs[2];
    band(c,f,4.28,.076,'#9b7763',.11);
    for(const g of [fs[1],fs[3]]){
      block(c.b,g,-.015,g.length+.02,4.38,4.98,-.32,.053,paint('#c1af98'));
      band(c,g,4.99,.088,'#76665c',.12);
    }
    // Continuous blank wall along the lane. The shuttered opening at its
    // western end and the vehicle bays face opposite sides.
    plane(c.plaster,f,f.length-5.9,f.length-.87,.63,3.15,.012,paint('#b4ab9a'));
    for(let j=0;j<8;j++)doors(c,fs[0],(j+.5)*fs[0].length/8,3.62,3.33,'#875349');
    return;
  }
  if(key==='230729746'){
    const fs=solid(c,r,Y,3.35,brick,'brick',.28,'#85493c');
    lean(c,r,Y,3.35,.55,1,'#974639','#2c5c89');
    const f=fs[2];
    for(const u of [2.78,6.58]){
      bars(c,f,u,.93,1.49,1.49);
      block(c.b,f,u-1,u+1,2.47,2.59,.01,.102,trim);
    }
    band(c,fs[1],3.81,.09,'#285b87',.42);
    beam(c.b,f.point(.2,.11,.22),f.point(f.length-.18,.16,.22),.115,.126,zinc);
    // The faded lettering above the open gates reads "ЧУСОВСКОЙ УЧАСТОК НГЧ-1".
    portal(c,[2678.26,764.22],[2671.46,762.62],4.31,['ЧУСОВСКОЙ  УЧАСТОК','НГЧ-1'],'#548a8b','#877958');
    pad(c,[[2670.69,759.84],[2671.46,762.62],[2671.6,763.8],[2678.56,765.47],
      [2678.26,764.22],[2677.96,761.03],[2676.4,754.66],[2670.49,752.77]],'#938d80',.038);
    sheets(c,[[2671.46,762.62],[2670.69,759.84]],2.43);
    sheets(c,[[2678.26,764.22],[2677.96,761.03]],2.43);
    return;
  }
  if(key==='230729765'){
    const fs=solid(c,r,Y,3.65,brick,'brick',.22,'#9e8675');
    flat(c,r,Y,3.65,'#625f5b','#73655a',.12);
    for(const s of [2.56,6.85]){
      light(c,fs[3],s,1.15,1.51,1.5,2,2);
      block(c.b,fs[3],s-.97,s+.97,2.72,2.85,.012,.085,trim);
    }
    entry(c,fs[0],3.22,.158,1.11,2.05,'#7e4d43',0,false);
    block(c.b,fs[3],3.96,4.72,3.65,4.13,-2.24,-1.67,sootColor);
    return;
  }
  const fs=solid(c,r,Y,6.29,brick,'brick',.38,'#8e7663'),f=fs[2];
  gable(c,r,Y,6.29,2.03,'#3861a5',brick,0,0,.27);
  for(let j=0;j<8;j++){
    const s=1.99+2.96*j;
    light(c,f,s,4.02,1.41,1.48,2,j);
    if(j===3)for(const dx of [-.57,.57])light(c,f,s+dx,1.75,.59,.71,1,j);
    else if(j!==4)light(c,f,s,1.05,1.43,1.5,2,j+1);
    for(const y of [1.06,4.02])light(c,fs[0],s,y,1.46,1.5,2,j);
  }
  for(const g of [fs[1],fs[3]])for(const s of [2.73,6.69,10.57,14.43])
    for(const y of [1.08,4.06])light(c,g,s,y,1.42,1.5,2,1);
  const u=13.82;
  entry(c,f,u,.23,1.27,2.2,'#77584b',0,false);
  block(c.b,f,u-1.56,u+1.56,2.61,2.99,-.09,1.43,paint('#893d38'));
  for(const j of [4.51,15.16])block(c.b,fs[0],j,j+.51,7.01,8.76,-6.39,-5.95,paint('#855143'));
  drain(c,f,.75,.12,6.29);
  sheets(c,[[2678.26,764.22],[2681.24,764.82],[2698.56,769.03],[2725.26,765.47],[2752.16,760.70],[2784.57,755.36],[2796.36,751.40],[2793.24,748.59]],2.53,true);
}

function sixBays(c,r){
  const Y=levels(c.at,r.slice(0,2)).mean;
  const [a,b,d,e,g,h,i,j]=r,M=mix(a,b,.445),T=mix(a,b,.87);
  const low=[a,M,i,j],high=[M,T,e,g,h,i],tower=[T,b,d,e];
  const fs=solid(c,r,Y,4.44,brick,'brick',.42,'#99544a');
  flat(c,low,Y,4.44,'#6f6966','#746760',.116);
  solid(c,high,Y,6.49,brick,'brick',0,brick,4.44);
  flat(c,high,Y,6.49,'#535456','#645d54',.127);
  solid(c,tower,Y,6.92,brick,'brick',0,brick,4.44);
  flat(c,tower,Y,6.92,'#b5bbbd','#929594',.147);
  const f=fs[0];
  // Looking south, the taller bays and the narrow stair bay are on the left.
  for(let j=0;j<3;j++){
    doors(c,f,3.37+5.96*j,3.54,3.36,'#873e38',{ribbed:true});
    doors(c,f,21.32+5.82*j,4.09,4.22,'#874138',{ribbed:true,topLight:1.04,wicket:j===1});
  }
  for(const [s,t,h] of [[0,18.39,3.08],[18.39,41.52,3.55]]){
    plane(c.brick,f,s,t,h,h+.084,.023,paint('#ae6a51'));
  }
  for(const g of [fs[1],fs[7]])plane(c.brick,g,0,g.length,3.08,3.172,.023,paint('#ae6a51'));
  const u=37.43;
  for(const h of [floorAt(c,f,u,.13)+.115,3.29]){
    plane(c.b,f,u-.57,u+.57,h,h+2.26,.032,shadow);
    plane(c.b,f,u-.487,u+.487,h,h+2.19,.051,paint('#833e35'));
    block(c.b,f,u-.715,u+.715,h+2.276,h+2.37,.01,.107,trim);
  }
  steelFlight(c,f,u,3.29,1,1.13,1.69,'#7c5147');
  pad(c,[[2699.36,775.98],[2745.14,769.96],[2746.1,777.43],[2700,783.35],[2695.71,787.18],[2694.4,777.25]],'#a49f93',.061);
}

function extractor(c,f){
  // The small rusted casing, pipe and flue are visible above the sheet fence.
  // Bearings from two opposing panoramas place the centre at ~2784,749.
  const u=9.0,q=1.86;
  const Y=floorAt(c,f,u,q),p=(a,v,d)=>f.point(u+a,Y+v,q+d);
  const shellTone=paint('#894e34'),edges=paint('#5e3625');
  const r=[[-1.26,-1.07],[1.26,-1.07],[1.26,1.07],[-1.26,1.07]];
  const corner=(j,h,s=1)=>p(r[j%4][0]*s,h,r[j%4][1]*s);
  c.collision.insert([r.map(([s,d])=>xz(p(s,0,d)))]);
  for(let j=0;j<4;j++){
    beam(c.b,corner(j,-.43),corner(j,6.46),.085,.086,edges);
    c.b.quad(corner(j,1.56),corner(j+1,1.56),corner(j+1,6.46),corner(j,6.46),shellTone);
    c.b.quad(corner(j,6.46),corner(j+1,6.46),corner(j+1,8.02,.184),corner(j,8.02,.184),shellTone);
    for(const h of [1.56,3.19,4.85,6.46])beam(c.b,corner(j,h),corner(j+1,h),.061,.072,edges);
    beam(c.b,corner(j,6.46),corner(j+1,3.19),.06,.067,edges);
    beam(c.b,corner(j,3.19),corner(j+1,6.46),.052,.057,edges);
    beam(c.b,corner(j,6.46),corner(j,8.02,.184),.059,.044,edges);
  }
  const [x,y,z]=p(0,8,0);
  shell(c.b,x,z,y,y+1.92,.267,.246,steel,12);
  shell(c.b,x,z,y+1.91,y+2.03,.31,.31,shadow,12);
  beam(c.b,p(1.05,6.18,-.19),p(8.28,3.52,-4.16),.52,.51,paint('#784432'));
  c.detail(b=>{
    for(const s of [-.172,.172])beam(b,p(s,.39,1.21),p(s,6.8,1.21),.032,.033,metal);
    for(let h=.61;h<6.81;h+=.31)beam(b,p(-.17,h,1.21),p(.17,h,1.21),.026,.026,metal);
  });
}
function riverPlant(c,r){
  const Y=levels(c.at,r).mean,t=4.23;
  const a=mix(r[5],r[4],.675),main=[r[0],r[1],a,r[5]],annex=[r[2],r[3],r[4],a];
  const fs=solid(c,r,Y,t,'#98a296','brick',.4,'#77736c');
  gable(c,main,Y,t,1.81,'#87564c','#829290',0,0,.18);
  solid(c,annex,Y,t+.41,'#b9c0b6','brick',0,brick,t);
  gable(c,annex,Y,t+.41,1.83,'#6b7e91','#9eb4ae',0,0,.19);
  for(const s of [3.5,9.5,15.5,21.5,26])light(c,fs[0],s,1.86,1.98,1.41,3,3);
  for(const s of [17.23,23.38,29.85,36.36])light(c,fs[4],s,2.24,2.41,1.31,3,3);
  doors(c,fs[3],12.22,3.34,3.19,'#596d68');
  extractor(c,fs[4]);
}
export function riverYard(c,r,key){
  switch(key){
    case '230729749':return riversideStore(c,r);
    case '230729784':return sixBays(c,r);
    case '290453836':return riverPlant(c,r);
    default:return workshops(c,r,key);
  }
}

