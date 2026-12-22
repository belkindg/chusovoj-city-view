import {accessFor} from './plant_access.js';
import { metalPlaces } from './plant_process.js';
// Chusovoy, late 2007. Process equipment is reconstructed from the works
// descriptions and interior photos. Locations within individual bays are estimates.
import { Color, MeshBasicMaterial, DoubleSide } from 'three';
import { beam, shell, disc, railing } from './plant.js';
import { stairFlight } from './plant_bf.js';

function bay(id,title,x,z,heading,l,w,h,view,ds=0,dq=0) {
  const a=heading*Math.PI/180, u=Math.sin(a), v=-Math.cos(a);
  x+=ds*u-dq*v; z+=ds*v+dq*u;
  const point=(s,q,y)=>[x+u*s-v*q,y,z+v*s+u*q];
  const local=(X,Z)=>[(X-x)*u+(Z-z)*v,(Z-z)*u-(X-x)*v];
  const [s,q,S,Q,pitch]=view, [X,,Z]=point(s,q,0);
  const place={title:'ЧМЗ · '+title,subtitle:'Внутри цеха · реконструкция',x:X,z:Z,exact:true,
    heading:(heading+Math.atan2(Q-q,S-s)*180/Math.PI+360)%360,pitch,workshop:true};
  return {id,title,x,z,l,w,h,point,local,place};
}
// Half lengths and widths, measured along the corresponding hall axes.
const halls=[
  bay('ingots','Стан 800 · вероятный приём слитков',-66.7,-8.3,61.302,48.9,12.87,11.42,[-44.46,-8.95,-24,-3.85,10]),
  bay('mill550','Прокатный стан 550',-284.193,268.384,60.6,69,14.7,12.7,[-41,7,-16,-2,5],-28,17),
  bay('mill370','Прокатный стан 370',-271.775,179.788,60.6,99,8.1,15,[-49,4.7,-28,-1,5],0,19),
  bay('spring','Цех автомобильных рессор',-92.106,308.977,60.2,124.6,26.6,15,[-66,-3.2,-39,-10,5],-9.25),
  bay('arc','Ферросплавные печи',-462.522,-701.401,152,29.4,14.8,24,[-19,10,-1,-2,17]),
  bay('chem','Химический участок',-337.035,-710.732,330.4,42,8.3,17,[-35,6.5,-20,-3,11]),
  bay('sinter','Агломерационное отделение',-441.1,-622.2,151.3,50.5,13.8,13.6,[-45,5,-27,-4,11]),
  bay('oxygen','Кислородная станция КА-5',-1135.62,-6.61,103.1,30,7.62,13.9,[-27,5.62,-7,-2,8]),
];
// Keep models whose old siting conflicts with dated evidence available
// for inspection, but exclude them from map picking and city physics.
const separate=new Set(['mill550','arc','sinter']);
export const workshopPlaces=metalPlaces.concat(halls.map(h=>{
  if(separate.has(h.id)) {
    h.place.studio=h.id;
    h.place.subtitle='Отдельный макет · здание не установлено';
  } else if(h.id==='ingots') {
    h.place.subtitle='Вариант для северного пролёта № 279 · положение оборудования условное';
  } else if(h.id==='spring') {
    h.place.subtitle='Главный корпус · термообработка и сборка, расположение оборудования условное';
  } else if(h.id==='mill370') {
    h.place.subtitle='Стан 370 · две печи и семь клетей. Расстановка условная';
  } else if(h.id==='chem') {
    h.place.subtitle='Предполагаемое расположение · реконструкция';
  }
  return h.place;
}));

const paint=new Map();
function C(code) {
  if(!paint.has(code))paint.set(code,new Color(code));
  return paint.get(code);
}
const frame=0x484440, coal=0x272728, iron=0x63594e, rust=0x85482e, worn=0x948779,
  rail=0xb1a18c, bronze=0xcd853b, ochre=0xe3a644, sage=0x567267, green=0x37534f,
  cream=0xe5dac0, zinc=0x889397, brick=0x965438, hot=0xff7819, white=0xffec8a;
const tau=2*Math.PI;
const shift=(p,y)=>[p[0],p[1]+y,p[2]];

// Build one bay only on first entry. Baked work lights keep the number of
// draw calls independent of the number of luminaires, rollers and ingots.
function workshop(h,Triangles) {
  const {l:L,w:W,h:H,id,point,base}=h;
  const b=new Triangles(), P=(s,q,y)=>point(s,q,base+y);
  const line=(a,d,w,t,c)=>beam(b,P(...a),P(...d),w,t,C(c));
  const box=(s,q,y,l,w,t,c)=>line([s-l/2,q,y+t/2],[s+l/2,q,y+t/2],w,t,c);
  const face=(a,d,e,f,c)=>b.quad(P(...a),P(...d),P(...e),P(...f),C(c));
  const rod=(s,q,y,r,t,c,rt=r,n=16,cap=true)=>{
    const [x,j,z]=P(s,q,y);
    shell(b,x,z,j,j+t,r,rt,C(c),n);
    if(cap)disc(b,x,z,j+t,rt,C(c),n);
  };
  function drum(s,q,y,r,len,c,long=false,n=12) {
    const pt=(d,i)=>[s+(long?d:r*Math.cos(tau*i/n)),q+(long?r*Math.cos(tau*i/n):d),y+r*Math.sin(tau*i/n)];
    const a=-len/2,d=len/2;
    for(let i=0;i<n;i++) {
      face(pt(a,i),pt(d,i),pt(d,i+1),pt(a,i+1),c);
      for(const t of [a,d])b.face(P(...pt(t,i)),P(...pt(t,i+1)),P(s+(long?t:0),q+(long?0:t),y),C(c));
    }
  }
  const fence=(a,d,c=ochre)=>railing(b,[P(...a),P(...d)],C(c));
  
  const block=(s,q,l,w)=>h.obstacles.push([s,q,l/2+.24,w/2+.24]);
  function plinth(s,q,l,w,y=.28) {
    box(s,q,0.015,l+.43,w+.43,.016,0x504841);
    box(s,q,.028,l,w,y,worn);
    box(s,q,y,l-.1,w-.1,.08,frame);
    block(s,q,l,w);
  }
  const glows=[];
  function lamp(s,q,y,r,intensity=1){glows.push([s,q,y,r,intensity]);}
  function sign(s,q,y,num,side=1) {
    box(s,q,y,1.44,.09,1.06,ochre);
    const glyphs=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg'];
    for(const seg of glyphs[num]){
      const a='abcdefg'.indexOf(seg),wide=[0,3,6].includes(a);
      box(s+side*(wide?0:a<3?.221:-.221),q+side*.058,y+[.87,.53,.18,.11,.18,.53,.49][a],
        wide?.5:.085,.052,wide?.09:.38,coal);
    }
  }
  function wheels(s,q,y,r,c) {
    drum(s,q,y,r,.31,c);
    drum(s,q,y,r*.79,.33,frame);
    drum(s,q,y,r*.33,.42,worn);
    for(let i=0;i<8;i++) {
      const a=tau*i/8;
      line([s,q,y],[s+r*.88*Math.sin(a),q,y+r*.88*Math.cos(a)],.36,.105,c);
    }
  }
  function track(q,a=-L+.25,d=L-.25) {
    box((a+d)/2,q,.012,d-a,2.34,.07,0x443f38);
    for(let s=a+.34;s<d;s+=.86)box(s,q,.083,.2,2.16,.065,iron);
    for(const k of [-.76,.76])box((a+d)/2,q+k,.122,d-a,.115,.088,zinc);
  }
  function stairs(s,q,y) {
    stairFlight(b,P(s-y*1.23,q,.04),P(s,q,y),1.13,C(frame));
  }
  function ladle(s,q,y,r=1.34,full=false) {
    rod(s,q,y,r*.77,r*1.4,rust,r,18,false);
    for(const f of [.22,.94,1.39])rod(s,q,y+f*r,r*(.81+.165*f),r*.085,iron,undefined,18,false);
    rod(s,q,y+r*1.23,r*.94,.17,full?white:coal);
    if(full)lamp(s,q,y+1.5*r,6);
    drum(s,q,y+r*.93,r*.14,r*2.55,frame);
    for(const k of [-1,1]) box(s,q+k*r*.91,y+r*.5,.72,.19,r*.83,iron);
  }
  function wagon(s,q,length=6) {
    box(s,q,.66,length,2.8,.34,frame);
    box(s,q,1,length+.14,2.96,.13,rust);
    for(const k of [-1,1])for(const v of [-.75,.75])drum(s+k*(length/2-.94),q+v,.55,.37,.21,coal);
    block(s,q,length,2.85);
  }
  function crane(s,q,w,y,grab=0,drop=3.6) {
    for(const k of [-1,1]) {
      box(s+k*.98,q,y,.54,2*w,1.21,bronze);
      for(const h of [0,1.16])box(s+k*.98,q,y+h,.74,2*w,.13,iron);
      for(let j=-w+1;j<w;j+=2.3)box(s+k*.98,q+j,y,.61,.09,1.2,rust);
      fence([s+k*1.25,q-w+.45,y+1.3],[s+k*1.25,q+w-.45,y+1.3]);
    }
    box(s,grab,y+1.32,3.09,2.41,.54,frame);
    drum(s,grab,y+2.15,.52,1.85,sage);
    for(const k of [-1,1])for(const t of [-1,1])line([s+k*.52,grab+t*.75,y+1.32],[s+k*.26,grab+t*.56,y-drop],.052,.054,coal);
    box(s,grab,y-drop-.38,.78,1.54,.85,bronze);
    drum(s,grab,y-drop,.48,1.64,frame);
    const cab=q+w-1.96;
    box(s,cab,y-2.2,2.48,1.72,1.05,bronze);
    box(s,cab,y-1.15,2.33,1.62,1.33,0x47575a);
    for(const a of [-1.1,0,1.1])box(s+a,cab,y-1.18,.092,1.76,1.34,bronze);
    for(const [a,j,d,e] of [[0,-.2,0,-1],[0,-1,.45,-1.24],[.45,-1.24,.66,-.88]])
      line([s+a,grab,y-drop+j],[s+d,grab,y-drop+e],.17,.18,iron);
  }

  // Floor plates, built-up columns, transverse roof trusses and crane rails.
  const roof=H-.82,runway=H-Math.min(6.2,Math.max(5.25,H*.34));
  const n=id==='ingots'?16:Math.ceil(2*L/8.4),pitch=2*L/n;
  const spans=W>18?2:1;
  const hotShop=['ingots','arc','mill370','mill550'].includes(id);
  const skin=hotShop?0x766758:0x909993;
  box(0,0,-.25,L*2,W*2,.25,0x706860);
  for(const k of [-1,1]) {
    const q=k*(W-.09);
    box(0,q,0,2*L,.16,H,skin);
    box(0,k*(W-.2),0,2*L,.09,2.86,hotShop?iron:sage);
    box(k*(L-.07),0,0,.13,2*W,H,skin);
    const doorQ=id==='ingots'?-9:0;
    box(k*(L-.18),doorQ,0,.11,5.52,5.63,green);
    for(let j=-2.5;j<2.7;j+=.5)box(k*(L-.26),doorQ+j,0,.09,.08,5.65,frame);
    for(const off of [-1,1])box(k*(L-.22),doorQ+off*2.88,0,.44,.35,6.1,frame);
    box(k*(L-.22),doorQ,5.7,.49,6.1,.44,frame);
    for(const y of [3.2,H*.55,roof-.31]) box(0,q-k*.15,y,2*L,.19,.26,frame);
    if(id==="ingots"&&k===1)continue;
    for(let j=0;j<n;j++) {
      const s=-L+pitch*(j+.5),y=Math.max(3.64,runway-3.78);
      for(let i=0;i<8;i++) {
        const t=s+(i-3.5)*(pitch-.99)/8;
        box(t,q-k*.102,y,(pitch-1.32)/8,.045,2.99,[0xb4c5c2,0x7e9999,0xc4d1cb,0x99aba9][(j*3+i*5)%4]);
      }
      for(const h of [0,1,2,3])box(s,q-k*.16,y+h,pitch-.75,.11,.085,frame);
    }
  }
  if(id==='ingots'){
    for(const k of [-1,1]){
      face([-L,k*W,roof+.3],[L,k*W,roof+.3],[L,k*3,roof+1.92],[-L,k*3,roof+1.92],frame);
      box(0,k*3,roof+1.9,L*2,.06,1.04,0x554d43);
      box(0,k*2.93,roof+2.38,L*2-10,.08,.38,0xe0dace);
      for(let i=0;i<n;i++){
        const x=-L+pitch*(i+.5);
        line([x,k*(W-.12),roof+.15],[x,k*3,roof+1.93],.15,.15,iron);
        box(x,k*2.86,roof+1.9,.16,.18,1.04,iron);
      }
    }
    box(0,0,roof+2.87,2*L,6.08,.19,iron);
  }else box(0,0,roof+.28,2*L,W*2,.21,frame);
  for(let j=0;j<=n;j++) {
    const s=(j-n/2)*(pitch-.86/n);
    for(let i=0;i<=spans;i++){
      const q=(W-.51)*(2*i/spans-1);
      box(s,q,0,.59,.51,roof,frame);
      for(const k of [-1,1])box(s+k*.29,q,0,.09,.76,roof,iron);
      box(s,q,0,.91,.95,1.35,worn);
      box(s,q,runway-.94,.78,1.91,.64,frame);
      block(s,q,.85,.91);
    }
    for(const y of [roof-1.32,roof+.1])box(s,0,y,.23,2*W-.37,.22,iron);
    const bays=Math.ceil(W/.98);
    for(let t=0;t<bays;t++)line([s,W*(t*2/bays-1),roof-(t%2?1.29:0)],[s,W*((t+1)*2/bays-1),roof-(t%2?0:1.29)],.12,.14,worn);
    for(const k of [-1,1]) {
      const q=k*W*.54;
      rod(s,q,roof-1.98,.41,.49,iron,.12,10,false);
      rod(s,q,roof-2,.34,.048,0xfff3c9);
    }
  }
  for(let i=0;i<spans;i++){
    const q=W*((2*i+1)/spans-1),half=W/spans-1.09;
    for(const k of [-1,1]) {
      box(0,q+k*half,runway-.63,2*L,.46,.62,frame);
      box(0,q+k*half,runway-.11,2*L,.53,.17,rail);
      box(0,q+k*half*.69,.022,2*L-.9,.088,.018,0xd5ad63);
    }
  }

  function hopper(s,q,y,w,t,c) {
    const pt=(a,d,k)=>[s+a*w*(k?.5:.1),q+d*w*(k?.5:.1),y+(k?t:0)];
    for(const k of [-1,1]) {
      face(pt(k,-1,0),pt(k,1,0),pt(k,1,1),pt(k,-1,1),c);
      face(pt(-1,k,0),pt(1,k,0),pt(1,k,1),pt(-1,k,1),c);
    }
    box(s,q,y+t,w,w,t*.47,c);
    box(s,q,y+t*1.47,w*.93,w*.93,.04,coal);
    for(const a of [-1,1])for(const d of [-1,1])box(s+a*(w/2-.12),q+d*(w/2-.12),0,.19,.19,y+t,frame);
    block(s,q,w,w);
  }
  function stripes(s,q,y,length) {
    box(s,q,y,length,.09,.72,ochre);
    for(let i=-length/2+.36;i<length/2-.08;i+=.69)
      face([s+i-.35,q+.049,y],[s+i-.04,q+.049,y],[s+i+.26,q+.049,y+.72],[s+i-.05,q+.049,y+.72],coal);
  }
  function motor(s,q,y,r,len) {
    drum(s,q,y,r,len,sage);
    for(let j=0;j<7;j++)drum(s,q+len*(j/8-.38),y,r*1.05,.073,green);
    drum(s,q,y,r*.33,len+1.1,zinc);
  }
  function platform(s,q,y,l,w) {
    box(s,q,y-.31,l,w,.31,iron);
    for(const k of [-1,1]){
      const v=q+k*(w/2-.19);
      box(s,v,y-.72,l,.35,.45,frame);
      for(let t=-l/2+.42;t<l/2;t+=4.6) {
        box(s+t,v,0,.31,.34,y-.68,iron);
        line([s+t,v,y-2.2],[s+t+1.14,v,y-.7],.21,.21,frame);
      }
    }
    block(s,q,l,w);
  }
  if(id==='ingots'){
    // Working hypothesis for the receiving bay, not the roll stands.
    // Mmet 50456 frames 1, 2, 5–7 and Macos 560575 frames 24–26.
    track(-9,-L+.15,L-.25);
    crane(-18,0,W-1.1,runway,-3,2.32);
    const magnet=runway-3.6;
    for(const j of [-1,1])line([-17.69,-3,magnet+.33],[-18,-3+j*.61,magnet-.52],.056,.056,coal);
    rod(-18,-3,magnet-.74,.86,.25,frame,.69);
    rod(-18,-3,magnet-.78,.87,.055,iron);
    for(let j=1;j<n;j+=3){
      const s=(j-n/2)*(pitch-.86/n);
      box(s,-W+1.07,2.81,.23,.29,.96,coal);
      for(const h of [3.06,3.51])drum(s-.12,-W+1.07,h,.097,.093,h<3.1?0xff4330:green,true,10);
    }
    // Tapered steel ingots on bearers, with the casting stub on the large end.
    function ingot(s,q,y,forward,tone){
      const corner=(side,a,d)=>[s+a*(side===1?.258:.222),q+side*1.51*forward,y+d*(side===1?.246:.21)];
      for(const j of [-1,1]){
        face(corner(-1,j,-1),corner(1,j,-1),corner(1,j,1),corner(-1,j,1),tone);
        face(corner(-1,-1,j),corner(-1,1,j),corner(1,1,j),corner(1,-1,j),j>0?0x81776a:coal);
        face(corner(j,-1,-1),corner(j,1,-1),corner(j,1,1),corner(j,-1,1),tone);
      }
      drum(s,q+1.57*forward,y,.092,.16,frame,false,8);
    }
    for(const [i,s] of [-34,-26,-10,1,11,22,32,41].entries()){
      const q=-3.48+(i%3)*.46;
      const rows=[1,2,3,4,3,2,3,2][i];
      block(s,q,5.4,3.5);
      for(const k of [-1,1])box(s,q+k*.99,.018,5.74,.22,.18,iron);
      for(let j=0;j<rows;j++)for(let a=0;a<9-j;a++){
        ingot(s+.62*(a-4+j*.5),q+.06*((a+j)%3),.45+j*.5,(a+j)%2?1:-1,
          [0x565250,0x746255,0x625b54,0x795c4c][(i+a+j)%4]);
      }
    }
    // Only the receiving side of the furnaces is visible in the photo series.
    for(const s of [-29,-13,4,20,36]){
      plinth(s,7.33,6.98,5.72,.43);
      box(s,11.4,.1,7.65,2.19,4.76,brick);
      block(s,11.4,7.7,2.2);
      box(s,10.24,.71,4.27,.25,1.61,coal);
      for(const k of [-1,1]){
        box(s+k*2.42,7.91,.51,.41,4.87,1.28,frame);
        box(s+k*3.13,10.1,.36,.28,.33,4.24,iron);
        drum(s+k*2,8.75,3.84,.43,3.65,iron);
        rod(s+k*2,7,1.3,.45,2.61,frame);
      }
      box(s,10.02,2.33,4.78,.55,.47,iron);
      for(let j=0;j<6;j++) drum(s,6.35+j*.69,1.07,.28,4.28,worn,true);
      box(s,5.39,.88,4.85,.57,.93,frame);
      motor(s,4.95,1.93,.49,2.25);
      for(let j=0;j<4;j++)box(s-1.38+j*.93,8.19,1.36,.43,3.54,.42,iron);
      lamp(s,8,3.6,6,.35);
    }
  }
  function furnace(s,q,y,len,w) {
    plinth(s,q,len+.3,w+.27);
    box(s,q,y,len,w,3.39,brick);
    box(s,q,y+3.37,len+.31,w+.26,.44,frame);
    for(const side of [-1,1]){
      const x=s+side*len/2;
      box(x,q,y+.71,.28,w*.73,1.28,coal);
      box(x+side*.15,q,y+.89,.061,w*.67,.77,hot);
      box(x+side*.19,q,y+.96,.06,w*.54,.42,white);
      box(x+side*.18,q,y+1.71,.34,w*.82,1.45,iron);
      lamp(x,q,y+1.42,5,1.6);
    }
    for(let x=s-len/2+.45;x<s+len/2;x+=1.6)box(x,q,y,.18,w+.35,3.56,iron);
    rod(s,q-1.5,y+3.75,.76,H-y-4.28,iron);
  }
  function table(a,d,q,w=2.1) {
    box((a+d)/2,q,0,d-a,w+.52,.07,coal);
    for(const k of [-1,1]){
      box((a+d)/2,q+k*w/2,.72,d-a,.25,.49,green);
      for(let s=a+.29;s<d;s+=3.6)box(s,q+k*w/2,.06,.32,.41,.79,frame);
    }
    for(let s=a+.32;s<d-.17;s+=.71)drum(s,q,1.16,.181,w-.13,worn,false,8);
    block((a+d)/2,q,d-a,w+.26);
  }
  function stand(s,q,k,label) {
    plinth(s,q,3.61*k,4.91*k);
    for(const side of [-1,1]){
      const v=q+side*1.82*k;
      for(const a of [-1,1]) {
        box(s+a*1.21*k,v,.31,.6*k,.88*k,4.74*k,sage);
        box(s+a*1.21*k,v,.42,.86*k,1.09*k,.52,green);
      }
      box(s,v,4.43*k,3.21*k,1.17*k,.94*k,green);
      box(s,v,2.58*k,1.84*k,.82*k,1.85*k,sage);
      rod(s,v,5.3*k,.28,.84,iron);
      for(const h of [1.08,1.72,2.37])drum(s,v,h,.46*k,1.12*k,frame);
    }
    for(const h of [1.064,1.73,2.41])drum(s,q,h,.299,3*k,zinc);
    box(s,q,5.63*k,1.18,3.65*k,.59,frame);
    millDrive(s,q-3.48*k,k);
    stripes(s,q+2.4*k,3.4*k,2.52*k);sign(s,q+2.52*k,4.34*k,label);
  }
  function millDrive(s,q,k) {
    motor(s,q,1.83,.78*k,2.04*k);
    wheels(s,q+.91*k,1.83,1.29*k,iron);
    block(s,q,3,2.65*k);
  }
  if(id==='mill370'||id==='mill550'){
    const large=id==='mill550',q=large?-2.42:-.36;
    const stations=large?[-30,-16,1,18]:[-42,-20,-12,-4,4,23,39];
    const start=large?-54:-77,end=large?49:74;
    // ChMZ production description, 2006. The bay axes have no known origin.
    if(large)furnace(start-6,q,.33,12,5.42);
    else {
      for(const side of [-1,1]){
        const axis=q+side*3.06;
        furnace(-83,axis,.33,12,4.85);
        table(-97,-89.3,axis);
        table(-76.7,-70,axis);
      }
      // Illustrative transfer to the single roughing stand.
      for(let s=-69.6;s<-63;s+=.76)box(s,q,.98,.36,8.1,.34,frame);
      block(-66.5,q,7,8.1);
    }
    let a=large?start:-63;
    for(const [i,s] of stations.entries()){
      table(a,s-1.62,q);stand(s,q,large?1.22:.91,i+1);a=s+1.62;
    }
    table(a,end,q);
    for(let x=large?start:-63;x<end-2;x+=22.5) {
      const d=Math.min(end,x+15);
      for(const j of [-1,0,1]){
        box((x+d)/2,q+j*.34,1.364,d-x,.19,large?.16:.074,j===0?white:hot);
      }
      lamp((x+d)/2,q,1.58,7,.83);
    }
    const wide=large?9.6:4.3;
    for(let s=end-15;s<end+11;s+=1.29)box(s,q+wide*.5+1.33,.58,.19,wide,.48,frame);
    for(let v=0;v<wide-.21;v+=.28)box(end-2,q+1.46+v,1.08,23,.19,.11,v<1?rust:zinc);
    block(end-2,q+1.33+wide/2,25,wide);
    crane(large?8:16,0,W-1.09,runway,3,2.6);
    if(large)for(const s of [-49,-22,13,39]){
      for(let j=0;j<5;j++)for(let t=0;t<4;t++)box(s,10.44+j*.33,.02+t*.24,14,.31,.22,t%2?iron:frame);
      block(s,11,14,2);
    }
  }
  if(id==='spring') {
    // Blank preparation, forming, heat treatment, assembly and storage.
    table(-118,-67,-9);
    for(let j=0;j<8;j++) {
      const s=-113+6*j;
      box(s,-9,1.38,4.8,.61,.09,zinc);
    }
    for(const s of [-97,-75,-45,-32,-19,10]){
      const q=-9;
      plinth(s,q,4.24,4.38);
      for(const side of [-1,1])box(s+side*1.57,q,.34,.48,2.13,4.94,sage);
      box(s,q,4.4,3.96,2.85,1.53,green);
      rod(s,q,2.7,.44,3.76,zinc);
      box(s,q,2.36,2.65,1.73,.38,frame);
      box(s,q,.37,3.35,2.1,1.07,green);
      stripes(s,q+1.46,4.4,3.57);
      box(s,q,1.46,3.5,.47,.09,s>-60&&s<0?hot:iron);
      box(s+2.14,q+1.84,.04,.69,.46,1.48,sage);
      for(let k=0;k<3;k++)drum(s+1.94+.21*k,q+2.09,1.22,.068,.12,[0xbc372a,ochre,green][k]);
    }
    furnace(-58,-9,.33,10,5.9);
    table(-52.96,-47.3,-9);
    box(-50,-9,1.37,4.9,.48,.11,white);
    lamp(-50,-9,1.49,5.34);
    for(const s of [-37,-25,-12,0]){
      box(s,-9,.12,5.6,3.4,1.21,green);
      box(s,-9,1.35,5.28,3.13,.07,0x363734);
      block(s,-9,5.6,3.5);
      for(const k of [-1,1])box(s,-9+k*1.68,1.35,5.73,.07,.16,rail);
    }
    for(const s of [-96,-78,-60,-42,-24,-6,12,30,48,66,84,102,118]){
      const q=10;
      box(s,q,.08,8.2,2.5,.76,sage);
      block(s,q,8.4,2.9);
      for(let j=-1;j<=1;j++){
        for(let t=0;t<7;t++){
          const span=3.61-.36*t;
          const leaf=i=>[s+i*span,q+j*.71,.91+t*.104+.76*i*i];
          for(let i=-4;i<4;i++)line(leaf(i/4),leaf((i+1)/4),.39,.094,t%2?0x24292d:0x364147);
        }
        for(const k of [-1,1]) {
          drum(s+k*3.61,q+j*.71,1.77,.18,.4,iron);
          drum(s+k*3.61,q+j*.71,1.77,.099,.42,coal);
          box(s+k*1.31,q+j*.71,.95,.16,.47,.92,iron);
        }
      }
      for(const k of [-1,1])box(s+k*3.9,q,.77,.13,2.45,1.33,bronze);
    }
    for(let x=32;x<120;x+=12){
      box(x,-11,.05,8.1,4.51,3.36,green);
      for(let i=0;i<7;i++)box(x-3.6+i*1.15,-8.71,.16,.1,.18,3.12,sage);
      rod(x,-12,3.4,.44,10,iron);
      block(x,-11,8.2,4.6);
    }
    crane(-24,-W/2,W/2-1.09,runway,-10,2.5);
    crane(15,W/2,W/2-1.09,runway,9,5);
  }
  if(id==='arc'){
    track(5.2);
    for(const s of [-2.38,12.82]){
      // Detached exhibit. No geographic attribution for either furnace.
      const q=-.54;
      plinth(s,q,8.9,7.86,.54);
      rod(s,q,.58,2.61,1.54,frame,3.47);
      rod(s,q,2.12,3.47,2.56,rust,3.47);
      for(let i=0;i<3;i++)rod(s,q,2.24+i*1.04,3.57,.19,iron);
      rod(s,q,4.68,3.62,.92,iron,2.76);
      for(let i=0;i<3;i++) {
        const x=s+1.47*Math.cos(tau*i/3),v=q+1.47*Math.sin(tau*i/3);
        rod(x,v,5.32,.42,9.69,coal);
        rod(x,v,10.95+i*1.13,.65,.74,bronze);
        line([x,v,11.24+i*1.13],[x,q-5.95,11.24+i*1.13],.71,.59,sage);
        box(x,q-5.95,.46,.74,.76,14.8,green);
      }
      for(const k of [-1,1]) {
        box(s+k*4.22,q,.5,.56,3.36,5.86,green);
        drum(s+k*4.11,q,3.14,.69,1.55,frame,true);
      }
      rod(s,q,15.43,4.45,2.96,iron,1.45);
      rod(s,q,18.39,1.45,H-18.39,frame);
      line([s,q+3.25,2.83],[s,5.2,2.57],.8,.39,iron);
      if(s<0){
        line([s,q+3.34,3.04],[s,5.2,2.78],.33,.08,white);
        rod(s,5.2,2.22,.08,.55,hot);
        lamp(s,4,3.2,6.8,1.32);
      }
      wagon(s,5.2);ladle(s,5.2,1.15,.8,s<0);
    }
    crane(6,0,W-1.09,runway,5.1,6.2);
    for(let j=0;j<5;j++) hopper(-23+j*4.08,-10.53,3.2,3.6,4.3,j%2?green:iron);
  }
  if(id==='sinter') {
    for(let i=0;i<8;i++){
      const s=-44+5.1*i;
      hopper(s,-4,3.6,4.7,2.91,i%2?green:iron);
      box(s,-4,3.19,1.15,1.1,.55,frame);
      drum(s,-4,2.79,.52,2.16,bronze);
    }
    // The grab travels above the store, with the hoppers below its rails.
    for(const s of [-32,-13]){
      crane(s,0,W-1.09,runway,5.12,3.61);
      for(const k of [-1,1]) {
        line([s+.56*k,5.12,runway-4.43],[s+1.21*k,5.12,runway-5.89],.18,.16,iron);
        line([s+1.24*k,5.12,runway-5.89],[s+.19*k,5.12,runway-6.57],1.41,.31,rust);
      }
    }
    const belt=(a,d)=>{line(a,d,1.85,.24,coal);for(const k of [-1,1])line([a[0],a[1]+k,a[2]],[d[0],d[1]+k,d[2]],.15,.45,iron);};
    belt([-47,-4,2.03],[-5,-4,2.03]);belt([-5,-4,2.03],[4,-4,4.56]);
    for(let s=-46;s<1;s+=3.13)for(const q of [-5,-3])box(s,q,0,.15,.15,2.05,iron);
    block(-21,-4,53,2);
    drum(8,-4,4.47,2.05,9,green,true,24);
    for(const s of [5,11]) {
      drum(s,-4,4.47,2.23,.48,iron,true);
      plinth(s,-4,1.2,4.5,2.44);
    }
    belt([12,-4,3.6],[20,-4,6.1]);
    hopper(21,-4,4.45,3.6,3,iron);
    plinth(33,-4,22,4.3,.24);
    for(let x=24;x<44;x+=1.6){
      box(x,-4,3.3,1.49,2.48,.62,iron);
      box(x,-4,3.94,1.44,2.14,.095,x<31?hot:rust);
      for(const k of [-1,1])box(x,-4+k*1.31,.27,.16,.19,3.46,frame);
    }
    box(27.3,-4,5.45,6.3,3.6,1.96,brick);
    for(let s=25;s<45;s+=4)rod(s,-4,1.16,1,1.85,frame,1.48);
    lamp(28,-4,4.33,6);
  }
  if(id==='chem') {
    for(let j=0;j<6;j++){
      const s=-36+j*7.1;
      plinth(s,-3.64,5.84,5.86);
      rod(s,-3.64,.34,2.51,5.18,sage,2.51,24);
      for(const y of [.68,2.18,4.99])rod(s,-3.64,y,2.57,.16,green,2.57,24);
      box(s,-3.64,5.54,1.18,5.34,.29,frame);
      rod(s,-3.64,5.83,.51,1.18,green);
      rod(s,-1.34,2,.19,5.25,iron);
    }
    platform(-16.6,.21,5.15,45,1.9);
    // The stair has its own bay alongside the gallery. Leave a real
    // opening in the handrail at the return, beyond the top tread.
    b.routes=h.paths;
    b.routes.rect(P,-39.1,5.9,-.74,1.16,5.15);
    b.routes.rect(P,-32,-30.54,1.16,2.98,5.15);
    box(-31.27,2.07,4.92,1.46,1.82,.23,iron);
    for(const x of [-31.91,-30.63]){
      line([x,1.03,3.36],[x,2.84,4.82],.151,.157,frame);
      box(x,2,4.78,.14,1.94,.16,frame);
    }
    fence([-39.06,-.67,5.15],[5.85,-.67,5.15]);
    for(const [a,d]of [[-39.06,-32],[-30.54,5.85]])fence([a,1.08,5.15],[d,1.08,5.15]);
    for(const x of [-39.06,5.85])fence([x,-.67,5.15],[x,1.08,5.15]);
    fence([-32,1.08,5.15],[-32,1.78,5.15]);
    fence([-30.54,1.08,5.15],[-30.54,2.94,5.15]);
    fence([-32,2.94,5.15],[-30.54,2.94,5.15]);
    stairs(-32,2.35,5.15);
    b.routes=null;
    drum(-16.5,-1.34,7.26,.21,44,iron,true);
    for(const s of [13,26]){
      plinth(s,-1.5,10,3.1);
      for(const k of [-1,1])box(s,-1.5+k*1.4,1.63,10,.21,.27,green);
      for(let j=0;j<27;j++)box(s-4.1+.28*j,-1.5,.78,.21,2.8,2.55,j%3?sage:worn);
      for(const k of [-1,1])box(s+4.73*k,-1.5,.36,.48,3.2,3.36,green);
      drum(s+3.96,-1.5,2,.36,1.17,zinc,true);
    }
    crane(11,0,W-1.09,runway,-1.5,4.5);
  }
  if(id==='oxygen'){
    for(const s of [-18,-6,6,18]){
      plinth(s,-2,8.4,7,.68);
      motor(s,-4,2.57,1.74,3.48);
      for(let i=0;i<3;i++){
        const x=s-2.4+2.4*i;
        box(x,.24,.78,2.24,3.25,1.66,green);
        rod(x,0,2.29,.91,2.31-i*.3,sage);
        rod(x,0,4.6-i*.3,1,.29,green);
        line([x,0,4.83-i*.3],[x,-7,6.68],.35,.34,zinc);
      }
      wheels(s,2.03,2.37,1.54,green);
      box(s-3.3,2.62,.16,1.28,.63,1.93,sage);
      for(const k of [-1,0,1])drum(s-3.3+k*.36,2.96,1.74,.157,.1,cream);
    }
    drum(0,-7,6.68,.62,2*L-.8,zinc,true);
    for(const s of [-26,-12,0,12,26])box(s,-7,0,.25,.26,6.18,green);
    crane(3,0,W-1.09,runway,4.39,3.42);
  }

  // Service lines along the aisles, powered cabinets and bay numbering.
  for(const side of [-1,1]){
    const edge=side*(W-1.19);
    for(const [y,r,c] of [[3.2,.14,iron],[3.65,.099,rust],[4.02,.13,zinc]])
      drum(0,edge,y,r,2*L-.38,c,true);
    for(let j=1;j<n;j++){
      const x=(j-n/2)*(pitch-.86/n);
      box(x,edge,2.84,.12,.16,1.47,frame);
      box(x,edge+side*.46,2.84,.14,1.16,.14,frame);
      if(j%3===1){
        box(x,edge,0,.74,.12,.97,ochre);
        for(const y of [.2,.58])box(x,edge-side*.08,y,.76,.06,.16,coal);
      }
    }
  }
  function cabinet(s,q,side) {
    block(s,q,2.8,.86);
    box(s,q,.02,2.68,.8,2.16,sage);
    box(s,q,2.18,2.79,.89,.12,frame);
    for(let i=-1;i<=1;i++) {
      const x=s+.87*i,v=q+side*.427;
      box(x,v,.18,.83,.071,1.92,green);
      box(x,v+side*.046,1.35,.7,.05,.54,iron);
      for(const k of [-1,0,1])drum(x+k*.195,v+side*.09,1.48,.058,.064,[0xdb552b,cream,0x73ad7c][k+1],false,8);
      for(let j=0;j<4;j++)box(x,v+side*.04,.34+j*.077,.56,.035,.042,frame);
      box(x,v+side*.1,2.28,.061,.06,.98,iron);
    }
  }
  if(id!=='ingots')for(let j=1;j<n;j+=4)cabinet((j+.5)*pitch-L,W-1.09,-1);
  if(id==='arc'){
    const x=L-5.7,q=W-2.05;
    block(x,q,6.28,3.8);
    box(x,q,0,6.13,3.63,2.21,green);
    box(x,q,2.21,6,3.51,1.68,0x759090);
    for(let j=-3;j<=3;j++)box(x+j,q,2.21,.09,3.62,1.73,frame);
    box(x,q,3.9,6.37,3.97,.19,iron);
    stripes(x,q-1.86,.28,5.75);
  }
  // Individually shaded paving slabs, with a softer contact strip at the
  // edges of the foundations. This mesh is only present inside the hall.
  const nS=Math.ceil(2*L/1.11),nQ=Math.ceil(2*W/1.11);
  const ds=2*L/nS,dq=2*W/nQ;
  for(let i=0;i<nS;i++)for(let j=0;j<nQ;j++) {
    const s=-L+ds*(i+.5),q=-W+dq*(j+.5);
    let gap=W-Math.abs(q);
    for(const [x,z,sx,sz] of h.obstacles) {
      const d=Math.max(Math.abs(s-x)-sx,Math.abs(q-z)-sz);
      if(d<gap)gap=d;
    }
    const skylight=.5+.5*Math.cos(tau*(s+L-q*.22)/pitch);
    const value=(.68+.12*Math.sin(i*17+j*31)+.085*Math.cos(i*71-j*38)+.35*skylight)*(.54+.46*Math.min(1,Math.max(gap,0)/1.78));
    const paint=C(hotShop?0x9c8a78:0x969084).clone().multiplyScalar(value);
    const x=(ds-.021)/2,z=(dq-.021)/2;
    b.quad(P(s-x,q-z,.011),P(s+x,q-z,.011),P(s+x,q+z,.011),P(s-x,q+z,.011),paint);
  }

  // Local shading on the merged triangles. Daylight falls from the glazing,
  // orange light is confined to the hot stock, ladles and furnace openings.
  const mat=new MeshBasicMaterial({vertexColors:true,side:DoubleSide});
  const mesh=b.mesh(mat);
  const {position:a,normal:norm,color}=mesh.geometry.attributes;
  for(let i=0;i<a.count;i++){
    const [s,q]=h.local(a.getX(i),a.getZ(i)), y=a.getY(i)-base;
    const f=norm.getY(i),r=color.getX(i),g=color.getY(i),bl=color.getZ(i);
    let value=.455+.42*Math.abs(f)+.136*norm.getX(i)+.145*norm.getZ(i);
    value*=.85+.12*Math.cos((s+L)*tau/pitch)+.065*Math.sin(q*2);
    if(y<.11)value*=.78;
    let fire=0;
    for(const [x,z,t,reach,intensity] of glows){
      const d=((x-s)**2+(z-q)**2+(t-y)**2)/(reach*reach);
      if(d<1)fire+=(1-d)**2*intensity;
    }
    if(r>.97 || bl>.48&&g>.44&&r<.62)value=1.2;
    color.setXYZ(i,r*value+fire*.37,g*value+fire*.085,bl*value+fire*.009);
  }
  mesh.name='ЧМЗ · '+id;
  mesh.receiveShadow=false;
  return mesh;
}

export function createWorkshops(scene,ground,Triangles) {
  const areas=halls.map(h=>{
    let base=-Infinity;
    for(let j=-h.l;j<h.l+4;j+=4)for(let k=-h.w;k<h.w+4;k+=4) {
      const [x,,z]=h.point(Math.min(j,h.l),Math.min(k,h.w),0);
      base=Math.max(base,ground.heightAt(x,z));
    }
    return {...h,base:base+.11,obstacles:[],paths:h.id==='chem'?accessFor(scene):null};
  });
  let studio;
  function locate(x,z,margin=0) {
    for(const h of areas){
      if(studio ? h.id!==studio : separate.has(h.id))continue;
      if(Math.abs(x-h.x)>h.l+h.w+margin||Math.abs(z-h.z)>h.l+h.w+margin)continue;
      const [s,q]=h.local(x,z);
      if(Math.abs(s)<=h.l+margin&&Math.abs(q)<=h.w+margin)return h;
    }
  }
  let active;
  return {
    select(id) { studio=separate.has(id)?id:null; },
    update(x,z,y) {
      let h=locate(x,z,.26);
      if(h&&y>h.base+h.h+.5)h=null;
      if(active===h)return studio && active?.mesh;
      if(active?.mesh)active.mesh.visible=false;
      active=h;
      if(!h)return;
      if(!h.mesh) {
        h.mesh=workshop(h,Triangles);
        if(!separate.has(h.id))scene.add(h.mesh);
      }
      h.mesh.visible=true;
      return studio && h.mesh;
    },
    heightAt(x,z,feet) {
      const h=locate(x,z);
      return h?.paths?.contact(x,z,feet)??h?.base;
    },
    passable(x,z,feet) {
      const h=locate(x,z);
      if(!h)return studio?false:undefined;
      const step=h.paths?.contact(x,z,feet,true);
      if(step!==undefined)return step;
      if(feet!=null&&h.paths&&feet>h.base+.37)return false;
      const [s,q]=h.local(x,z);
      return Math.abs(s)<h.l-.62 && Math.abs(q)<h.w-.62 &&
        !h.obstacles.some(([u,v,a,d])=>Math.abs(s-u)<a&&Math.abs(q-v)<d);
    }
  };
}
