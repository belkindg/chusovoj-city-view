import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, trim, metal, glass, pad, solid, surface, entry, steps, light, gable, flat, drain, shaft } from './newtown_forms.js';
import { centre as p } from './city_clinic_plan.js';
import { blue, snow, pitch, pale, gate, aircon, flag, canopy, pole, baseOf, walk, roofVent } from './city_clinic_forms.js';

// Заводская, 63. The white profiled skin and blue band are from Yandex
// 1417855981_645404168_23_1755785646. The untrimmed facade on Street View
// ItJKSmUc8j-zq5uxH9k-lA gives the window rhythm behind today's rowans.
const siding='#e2e6e5',band='#3d638c',grey='#756f68',fascia=paint('#a6b5bb');
const yard='#a29f94';
function cladding(c,f,top,color){
  surface(c.b,f,0,f.length,top-.79,top,.018,color);
  c.detail(b=>{
    for(let u=.28;u<f.length;u+=.26){
      plane(b,f,u,u+.017,.48,top-.79,.022,paint('#bac4c4'));
      plane(b,f,u,u+.017,top-.79,top,.026,tone(color,.8));
    }
    for(const y of [.49,3.46,4.13])plane(b,f,0,f.length,y,y+.027,.017,paint('#b2babe'));
  });
}

function tower(c,Y,x){
  const r=p.rect(x-2.27,.64,x+2.27,17.86);
  const f=solid(c,r,Y,9.62,'#3d608b','plaster',.37,grey);
  // Plates at either end of the two transverse lift housings.
  for(const i of [0,2]){
    const w=f[i],l=w.length;
    for(const q of [.17,l-.17])block(c.b,w,q-.17,q+.17,.32,10.12,-.19,.09,blue);
    for(const q of [l*.38,l*.64])plane(c.b,w,q-.095,q+.095,8.89,9.08,.04,pitch);
    if(i===2){
      light(c,w,l/2,4.32,1.62,1.94,2,4);
      entry(c,w,l/2,.46,1.26,2.18,blue,0,true,true);
    }
    block(c.b,w,.03,l-.03,9.36,9.52,.01,.052,blue);
  }
  flat(c,r,Y,9.62,'#676c6f',pitch,.07);
  for(const i of [1,3]){
    const w=f[i];
    c.detail(b=>{
      for(let j=.15;j<w.length;j+=1.84)plane(b,w,j,j+.036,7.06,9.59,.039,blue);
      for(const y of [7.56,8.51])plane(b,w,0,w.length,y,y+.028,.04,pitch);
    });
  }
  const h=x>40?2.04:.91;
  beam(c.b,f[0].point(1.04,9.62,-.65),f[0].point(1.04,9.62+h,-.65),.105,.105,metal);
  roofVent(c,f[0],3.44,9.65,-11.2);
  c.collision.insert([p.rect(x-2.27,15.67,x+2.27,17.87)]);
}

function mainDoor(c,f){
  const u=40.15,Y=.47;
  // Recessed timber doors, stone landing and two thin white posts. Keep
  // the steps on the apron in front of the main north/south drive.
  block(c.b,f,u-2.44,u+2.49,.38,3.1,.01,.21,snow);
  plane(c.b,f,u-1.49,u+1.48,Y,2.91,.223,metal);
  for(const x of [u-.708,u+.708]){
    plane(c.b,f,x-.662,x+.662,Y+.035,2.86,.24,trim);
    plane(c.b,f,x-.529,x+.529,Y+.61,2.67,.263,glass[2]);
    plane(c.b,f,x-.026,x+.026,Y+.61,2.67,.269,trim);
    block(c.b,f,x-.46,x+.46,Y+.97,Y+1.01,.271,.296,pitch);
  }
  steps(c,f,u,Y,5.2,.11,1.56,true);
  canopy(c,f,u,7.86,-.11,3.16,2.24);
  block(c.b,f,u-.37,u+.37,3.175,3.71,2.529,2.58,paint('#b29a5c'));
  flag(c,f,u+.14,3.85,2.1,.87);
  plane(c.b,f,u+1.74,u+2.26,1.41,1.95,.232,paint('#778596'));
  for(const x of [u-2.78,u+2.85])block(c.b,f,x-.19,x+.19,2.56,2.71,.1,.31,trim);
}

export function centreBlock(c,ring){
  const Y=2.6,eave=6.92;
  const walls=solid(c,ring,Y,eave,siding,'plaster',.46,grey);
  const front=walls[0],back=walls[2];
  for(const f of walls){
    cladding(c,f,eave,band);
    block(c.b,f,0,f.length,eave-.037,eave+.06,-.08,.29,fascia);
  }
  gable(c,ring,Y,eave+.077,.57,'#51575d',siding,0,0,.38);
  const columns=Array.from({length:25},(_,i)=>1.91+i*3.19);
  for(const [i,u] of columns.entries()){
    const slot=i===14||i===15;
    const narrow=i===10;
    light(c,front,u,slot?5.93:4.68,slot?1.14:narrow?1.19:2.21,slot?.45:1.67,
      slot?1:narrow?2:3,i*5+4,snow);
    if(slot)c.detail(b=>plane(b,front,u-.53,u+.53,6,6.34,.111,pitch));
    else if(i%5===1||i%5===4){
      // A few sun shutters are closed, as on the August view.
      plane(c.b,front,u-.99,u-.406,4.79,6.25,.12,pale);
      plane(c.b,front,u+.404,u+.991,4.79,6.25,.12,pale);
    }
    if(i!==12&&!slot&&i!==1&&i!==23)
      light(c,front,u,1.22,i===11||narrow?1.18:2.2,1.69,i===11||narrow?2:3,i+1,snow);
    if(slot&&i===14)light(c,front,u+.45,1.22,1.06,1.69,2,i+3,snow);
    const x=80.4-u;
    if(Math.abs(u-12.12)<3.12||Math.abs(u-66.03)<3.6)continue;
    light(c,back,x,4.69,2.14,1.64,3,i+6);
    if(u<50||u>66)light(c,back,x,1.26,2.11,1.66,3,i+2);
  }
  for(const u of [5.1,75.3]){
    entry(c,front,u,.44,1.83,2.27,blue,0,false,true);
    canopy(c,front,u,5.27,-.1,3.05,1.89);
  }
  for(const x of [5.68,8.73])for(const y of [1.27,4.68])light(c,walls[1],x,y,.93,1.66,2,2);
  for(const u of [.44,21.78,30.66,49.18,58,79.92]){
    drain(c,front,u,.14,eave,snow);
    if(u<47||u>66)drain(c,back,80.4-u,.11,eave,snow);
  }
  for(const x of [8.42,29.47,48.15,62.21,77.32])roofVent(c,front,x,7.21,-4.6);
  aircon(c,front,49.89,2.37);
  aircon(c,back,49.6,2.64);
  mainDoor(c,front);
  for(const x of [12.12,66.03])tower(c,Y,x);
  const canopyRing=p.rect(50.34,15.69,63.43,22.13);
  const annex=solid(c,canopyRing,Y,3.36,'#b7c6d0','plaster',.54,grey);
  gable(c,canopyRing,Y,3.4,.67,'#22588e',siding,0,.85,.19);
  for(const x of [2.21,4.96,7.72])light(c,annex[2],x,1.2,1.84,1.53,3,6);
  entry(c,annex[2],10.88,.651,1.56,2.22,blue,0,true,true);
  entry(c,annex[3],2.91,.641,1.33,2.28,blue,0,true,true);
  c.collision.insert([canopyRing]);
}

// Service buildings seen over the eastern concrete fence on Street View.
// The courtyard gates, sills and rear windows are inferred from the roofs.
export function serviceBlock(c,ring,kind){
  const lower=kind==='south',small=kind==='east';
  const Y=baseOf(c,ring),h=lower?4.29:small?3.78:4.04,l=lower?33.5:small?17.8:28.8;
  const f=solid(c,ring,Y,h,small?'#d1c5b0':'#d7d2c1','brick',.4,'#756f67');
  flat(c,ring,Y,h,'#646c71',metal,.12);
  for(const w of f){
    if(lower)block(c.b,w,0,w.length,h-.79,h-.26,.01,.085,blue);
    block(c.b,w,0,w.length,h-.22,h-.038,-.062,.183,pale);
  }
  if(small){
    for(const u of [2.53,6.7,10.87])gate(c,f[2],u,3.54,2.81,'#6e8185');
    entry(c,f[2],15.2,.25,1.13,2.11,'#40607f');
    for(const u of [4.51,8.66,12.81])light(c,f[0],u,1.66,1.58,1.13,2,4);
    return;
  }
  if(lower){
    for(let i=0;i<8;i++){
      const u=2.12+i*4.17;
      if(i===0||i===3)gate(c,f[0],u,3.23,2.96,'#526d87');
      else if(i===6)entry(c,f[0],u,.36,1.42,2.31,blue);
      else light(c,f[0],u,1.26,2.03,1.55,3,i);
    }
    entry(c,f[3],5.21,.37,1.33,2.28,blue);
  }else{
    for(let i=0;i<7;i++){
      const u=2.06+i*4.11;
      if(i===2||i===6)entry(c,f[0],u,.39,1.45,2.18,'#5c7684');
      else light(c,f[0],u,1.29,2.04,1.64,3,i);
    }
    for(const [u,v]of [[1.64,2.21],[4.78,1.71],[11.35,2.15]])light(c,f[3],u,1.58,v,1.26,3,3);
    for(const q of [3.61,4.26]){
      beam(c.b,f[1].point(q,-.17,.35),f[1].point(q,5.84,.35),.31,.31,metal);
      block(c.b,f[1],q-.214,q+.214,5.65,5.79,.11,.591,pitch);
    }
  }
  for(let i=0;i<7;i++)light(c,f[2],(i+.5)*l/7,1.47,1.76,1.44,3,i+1);
  for(const w of [f[0],f[2]])for(const u of [.45,l-.4])drain(c,w,u,.1,h);
  for(let i=0;i<4;i++)roofVent(c,f[0],3.2+i*6.81,h,-(2.4+(i%2)*7));
  shaft(c,f[0],l-2.1,h,1.05,.82,-6.4,'#c6bfb2');
}

export function serviceYard(c){
  const outbuilding=p.rect(126.7,6.23,144.5,14.13);
  serviceBlock(c,outbuilding,'east');
  c.collision.insert([outbuilding]);
  const store=p.rect(87.4,57.03,98.44,63.71),Y=baseOf(c,store);
  const faces=solid(c,store,Y,2.77,'#a59885','stone',.25,'#6c675f');
  gable(c,store,Y,2.8,.37,'#6c7577','#9f907f',0,0,.17);
  for(const x of [2.84,8.16])gate(c,faces[0],x,3.89,2.32,'#586564');
  c.collision.insert([store]);
  // Paved pockets stop at the edge of the existing OSM service lane.
  pad(c,p.rect(121,14.14,144.8,21.81),yard,.063);
  pad(c,p.rect(104.26,23.96,137.64,28.49),yard,.071);
  pad(c,p.rect(86.85,50.94,99.4,56.98),yard,.064);
  walk(c,[p(85,38),p(93,47.1),p(102.4,51.1),p(107.2,55.41)],1.88,'#c3bba9');
  walk(c,[p(100.18,51.2),p(100.18,78.7)],1.88,'#c3bba9');
  pad(c,p.rect(102,56.77,140.4,61.81),yard,.071);
  walk(c,[p(140.4,23),p(140.4,47),p(141.7,57.84),p(141.7,81)],3.84,yard);
  walk(c,[p(85,82),p(141.7,82)],4.2,yard);
  walk(c,[p(109,44.59),p(135,44.59)],1.2,'#c5beac');
  pad(c,p.rect(101.49,29.77,106.55,42.87),yard,.071);
  for(const [u,v,a]of [[103,25,0],[117,17,0],[117,56,1.85],[143,66,3.6]])pole(c,p(u,v),a);
}
