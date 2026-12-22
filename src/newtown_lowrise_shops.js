// Surveyed utility and retail buildings in the housing blocks. Fronts use
// edge numbers of the original city footprints.
import { block, plane, hippedRoof } from './architecture.js';
import { beam } from './plant.js';
import { gate } from './newtown_garages.js';
import { solid, levels, paint, trim, zinc, metal, shadow, gable,
         entry, plaque, drain, flat } from './newtown_forms.js';

const lion='402003093',pearl='318785352';
const enamel=paint('#d3d4cd'),copper=paint('#803d36');
// Individual red letters on a blue support, as seen from Chaikovskogo.
// Screen coordinates increase to the right. The front edge runs the
// opposite way and the round plate with the hours is on the viewer's right.
function lionLetters(c,f,u,h){
  const point=(x,y)=>f.point(u+1.699-x,h+.187+y,.436);
  const col=paint('#a7282b'),b=c.b;
  function stroke(x,y,r,t,d=.123){
    const len=Math.hypot(r-x,t-y),w=(t-y)*d/(2*len),v=(x-r)*d/(2*len);
    b.quad(point(x-w,y-v),point(r-w,t-v),point(r+w,t+v),point(x+w,y+v),col);
  }
  for(const [x,y,r,t]of [[.022,.05,.138,.05],[.138,.05,.262,.73],[.208,.73,.693,.73],[.647,.73,.647,0],
    [.926,0,.926,.788],[.926,.06,1.477,.703],[1.477,0,1.477,.788],
    [2.673,0,2.673,.788],[3.231,0,3.231,.788],[2.673,.405,3.231,.405]])stroke(x,y,r,t);
  for(const x of [.647,.926,1.477,2.673,3.231])for(const y of [.038,.747])stroke(x-.117,y,x+.125,y,.075);
  for(let i=0;i<18;i++){
    const p=(j,r)=>point(2.075+Math.cos(j*Math.PI/9)*r,.399+Math.sin(j*Math.PI/9)*r*1.153);
    b.quad(p(i,.354),p(i+1,.354),p(i+1,.225),p(i,.225),col);
  }
}
function shop(c,r,key){
  const hip=key===lion,side=hip?3:2,h=hip?3.53:3.072;
  const {base}=levels(c.at,r),all=solid(c,r,base,h,hip?'#c2c1b6':'#dbd7cb',hip?'brick':'plaster',.33,'#7d7871');
  const fill=paint(hip?'#ad8c80':'#a09d92');
  if(hip)hippedRoof(c.b,c.polygon,r,base+h,1.81,fill,'hip',trim,null,{edgeFaces:true});
  else gable(c,r,base,h,.84,fill,trim,1,0,.38);
  for(const [i,f]of all.entries()){
    const w=f.length,hero=i===side;
    if(!hip){
      // Narrow vertical siding below the horizontal band under the eaves.
      c.detail(b=>{
        for(let t=.083;t<w-.03;t+=.161)plane(b,f,t,t+.023,.35,h-.23,.02,zinc);
      });
      block(c.b,f,-.18,w+.18,h-.28,h+.04,-.11,.33,trim);
      if(i===3)entry(c,f,w*.71,.32,.98,2.08,'#47866b',.041,false);
      if(!hero)continue;
      const x=w*.54;
      entry(c,f,x,.28,1.76,2.09,'#5b9979',.03,false);
      plane(c.b,f,x-.838,x-.064,.318,2.309,.203,shadow);
      plane(c.b,f,x+.23,x+.65,1.434,1.781,.211,trim);
      block(c.b,f,x-2.289,x+2.289,2.764,3.796,.26,.559,paint('#b6495c'));
      plaque(c,f,x,3.126,.589,'Жемчужина',4.54,.701,'#b6495c','#fff4e1');
      plaque(c,f,x,3.619,.589,'М А Г А З И Н',4.54,.271,'#b6495c','#174c62');
      // Two lamps on the upper fascia, a separate wall-mounted poster.
      for(const u of [x-1.49,x+1.58]){
        beam(c.b,f.point(u,3.739,.172),f.point(u,3.913,.863),.039,.046,metal);
        block(c.b,f,u-.174,u+.174,3.844,3.963,.759,.988,zinc);
        plane(c.b,f,u-.128,u+.128,3.866,3.935,1.004,trim);
      }
      block(c.b,f,x+1.56,x+3.6,.45,2.58,.032,.078,paint('#c59850'));
      plane(c.b,f,x+1.63,x+3.54,1.76,2.34,.099,copper);
      plaque(c,f,x+2.585,2.041,.141,'Аксессуары',1.863,.352,'#9c383d','#f4e7c0');
      for(let j=0;j<4;j++)plane(c.b,f,x+1.72+j*.457,x+2.08+j*.457,.58,1.48,.102,j%2?enamel:zinc);
      continue;
    }
    block(c.b,f,-.18,w+.18,h-.065,h+.059,-.07,.277,metal);
    if(!hero){
      if(i===2)entry(c,f,w*.67,.318,1.12,2.16,'#8c9392',.01,false);
      if(i===1)drain(c,f,.24,.13,h);
      continue;
    }
    // Лион. Yandex 15.08.2025, 402003093-ya2. Five roller blinds, the
    // entrance is offset toward the service driveway.
    const x=w*.595,y=2.747;
    entry(c,f,x,.268,1.37,2.179,'#b2aca0',.043,false,true);
    const tip=f.point(x,y+.709,.095),out=f.point(x,y+.683,.582);
    for(const d of [-1,1]){
      const a=f.point(x+d*1.356,y,.061),end=f.point(x+d*1.356,y,1.441);
      c.b.quad(a,end,out,tip,enamel);
      beam(c.b,a,end,.103,.135,metal);
      beam(c.b,a,tip,.079,.09,enamel);
      beam(c.b,f.point(x+d*.87,y-.568,.112),f.point(x+d*.633,y+.01,.846),.042,.05,metal);
    }
    const corner=s=>f.point(x+s*1.356,y,1.441);
    c.b.face(corner(-1),corner(1),out,trim);
    beam(c.b,corner(-1),corner(1),.079,.086,metal);
    for(const v of [.432,.557]){
      block(c.b,f,w*v-.081,w*v+.081,h+.318,h+2.088,-5.124,-4.944,metal);
      block(c.b,f,w*v-.102,w*v+.102,h+2.078,h+2.159,-5.146,-4.926,zinc);
    }
    // Keep the fascia clear of the pitched roof and spell out the hours
    // on a separate round sign at its right-hand end.
    const u=w*.376;
    for(const a of [u-1.71,u+1.71])block(c.b,f,a-.04,a+.04,h-.31,h+.61,.279,.368,metal);
    block(c.b,f,u-3.09,u+2.011,h+.031,h+.195,.201,.488,paint('#344b7c'));
    lionLetters(c,f,u,h);
    const d=u-2.46;
    for(let i=0;i<20;i++){
      const p=(v,r,k)=>f.point(d+r*Math.cos(v*Math.PI/10),h+.54+r*Math.sin(v*Math.PI/10),k);
      c.b.face(p(i,0,.432),p(i,.59,.432),p(i+1,.59,.432),paint('#454c7b'));
      c.b.face(p(i,0,.465),p(i,.525,.465),p(i+1,.525,.465),trim);
    }
    plaque(c,f,d,h+.54,.512,'10-23',.837,.365,'#eee8d9','#ae2030');
    for(const t of [.116,.286,.458,.735,.889]){
      const a=t*w;plane(c.b,f,a-.795,a+.795,.482,2.791,.027,metal);
      plane(c.b,f,a-.741,a+.741,.543,2.749,.046,enamel);
      block(c.b,f,a-.834,a+.834,2.738,2.92,.008,.225,trim);
      c.detail(b=>{for(let n=1;n<24;n++)plane(b,f,a-.739,a+.739,.542+n*.088,.556+n*.088,.071,paint('#aaaead'));});
    }
  }
}

function hatch(c,f,x,w,colour,height=2.37) {
  const [a,y,z]=f.point(x,0,.105);
  gate(c,f,x,c.at(a,z)-y+.044,w,height,colour,false,0);
}

const utilities=new Set(['230729762','318785346','402359793','229884008','402807794']);
export function localBuilding(c,r,s,key){
  if(key===lion||key===pearl){shop(c,r,key);return true;}
  if(!utilities.has(key))return false;
  const {base}=levels(c.at,r),pink=key==='230729762',garage=key==='402807794';
  const h=garage?3.053:pink?3.644:4.633;
  const all=solid(c,r,base,h,garage?'#74a79c':pink?'#e4c7bd':s.wall,garage||pink?'plaster':'brick',.429,pink?'#9c635f':'#7e766a');
  if(pink)hippedRoof(c.b,c.polygon,r,base+h,2.33,paint('#833f45'),'hip',trim);
  else flat(c,r,base,h,garage?'#777671':'#6c6561',metal,.103);
  for(const [i,f]of all.entries()){
    const l=f.length;
    if(s.blocked?.includes(i))continue;
    if(garage){
      // The short turquoise garage wing is a separate way between houses.
      if(i===0){
        hatch(c,f,l*.373,3.15,'#464e51');
        entry(c,f,l*.638,.158,1.03,2.258,'#764b3c',.031,false);
        for(let p=.21;p<l-.14;p+=.504)block(c.b,f,p,p+.057,2.594,h,.03,.143,paint('#aa9d88'));
        for(const u of [l*.184,l*.72])block(c.b,f,u,u+.097,.429,h,.026,.125,paint('#bfa988'));
      }
      continue;
    }
    if(pink){
      block(c.b,f,-.09,l+.09,h-.179,h+.083,-.03,.328,copper);
      if(i===1||i===3)entry(c,f,l*(i===1?.67:.33),.259,1.2,2.09,'#944842',.018,false);
      continue;
    }
    if(key==='318785346'){
      if(i===0)for(const u of [l*.27,l*.674]){
        plane(c.b,f,u-.913,u+.913,.228,2.33,.046,metal);
        plane(c.b,f,u-.826,u+.826,.307,2.248,.089,u>l/2?copper:zinc);
        block(c.b,f,u-.999,u+.999,2.302,2.489,.033,.144,paint('#afa38d'));
      }
      if(i===1){hatch(c,f,l*.312,3.03,'#944f36',2.77);hatch(c,f,l*.671,3.062,'#af8c54',2.77);}
    }else if(key==='229884008'){
      if(i===0)for(const x of [l*.31,l*.69]){
        plane(c.b,f,x-1.144,x+1.144,.001,1.359,.047,metal);
        plane(c.b,f,x-1.081,x+1.081,.035,1.307,.061,paint('#384c73'));
        plane(c.b,f,x-.019,x+.019,.04,1.307,.079,shadow);
      }
      for(let t=.866;t<h;t+=.759)plane(c.b,f,0,l,t,t+.025,.021,zinc);
    }else{
      // Brickwork and projecting cornice in both 2019 shots of 402359793.
      block(c.b,f,-.18,l+.18,h-.09,h+.143,-.07,.173,copper);
      plane(c.b,f,0,l,h-.603,h-.561,.034,trim);
      c.detail(b=>{for(let x=.19;x<l-.267;x+=.41)plane(b,f,x,x+.217,h-.483,h-.233,.044,paint('#773e30'));});
      if(i===3)entry(c,f,l*.636,.281,1.063,2.016,'#794633',.052,true);
      if(i===0)hatch(c,f,l*.328,2.76,'#8a6256');
    }
    if(i===2||i===3)drain(c,f,.277,.146,h);
  }
  return true;
}
