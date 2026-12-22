// Шибаново. The five surveyed outlines keep the vertex order of the map.
// Frontage views are from 2013, 2019 and August 2025. Roof junctions follow
// the aerial image. Doors hidden on the back side have no shop lettering.
import * as THREE from 'three';
import { block, plane, wallFrame, renderSign } from './architecture.js';
import { beam, shell, dome } from './plant.js';
import { drapePolygon } from './works.js';
import { southSigns } from './yuzhnaya_signs.js';
import { solid, levels, light, steps, gable, flat, surface, paint, tone, mix, xz, clamp,
  shadow, metal, trim, glass, zinc } from './newtown_forms.js';

export const cityShibanIds=new Set(['231471324','232832339','232949549','401510176','400910217']);

const grey=paint('#8e8b82'),ink=paint('#37383a'),steel=paint('#666e70'),chalk=paint('#e8e5d8');
const board=paint('#8e684b'),asphalt=paint('#898981'),earth=paint('#a7997e');
const xy=(f,u,d=0)=>xz(f.point(u,0,d));
function localAt(c,f,u,d=0){
  const [a,h,b]=f.point(u,0,d);
  return c.at(a,b)-h;
}
function patch(c,f,uv,color=earth,h=.058){
  drapePolygon(c.paving,c.at,uv.map(([u,d])=>xy(f,u,d)),paint(color),h,1.54);
}
function obstacle(c,f,l,r,s,t){
  c.collision.insert([[[l,s],[r,s],[r,t],[l,t]].map(([u,d])=>xy(f,u,d))]);
}
function trimDoor(c,f,u,base,w,h,color,d=0){
  const l=u-w/2,r=u+w/2,top=base+h;
  block(c.b,f,l-.072,r+.072,base-.03,top+.083,d-.017,d+.061,ink);
  plane(c.b,f,l,r,base,top,d+.076,paint(color));
  c.detail(n=>{
    const a=r-.126;
    block(n,f,a-.014,a+.014,base+.86,base+1.1,d+.085,d+.154,steel);
    plane(n,f,l+.058,r-.058,base+.08,base+.154,d+.084,tone(color,.77));
    for(const y of [base+.33,top-.33])block(n,f,l-.013,l+.026,y-.025,y+.096,d+.062,d+.113,ink);
  });
}
function pipe(c,f,u,d,low,high,r,color){
  const [x,y,z]=f.point(u,0,d);
  shell(c.b,x,z,y+low,y+high,r,r,paint(color),8);
}
function ribbing(c,f,l,r,s,t,d,col,step=.204){
  c.detail(n=>{
    const shade=tone(col,.77),edge=tone(col,1.07);
    for(let u=l+.1;u<r;u+=step){
      plane(n,f,u-.01,u+.017,s,t,d,shade);
      plane(n,f,u+.017,u+.041,s,t,d,edge);
    }
  });
}
function steppedApron(c,f,l,r,top,depth,bottom){
  const low=bottom??Math.min(localAt(c,f,l,depth),localAt(c,f,r,depth))-.21;
  block(c.b,f,l,r,Math.min(top-.13,low),top,-.015,depth,grey);
  c.collision.flight?.(f,l,r,depth,.3,top,.15,1);
}
function label(c,f,u,y,d,text,w,h,bg,ink){
  renderSign(c.signs,f,u,y,d,text,w,h,bg,ink,'street');
}
function cap(c,f,l,r,z0,z1,y0,y1,col){
  const p=f.point;
  c.b.quad(p(l,y0,z0),p(r,y0,z0),p(r,y1,z1),p(l,y1,z1),paint(col));
  beam(c.b,p(l,y1,z1),p(r,y1,z1),.094,.123,tone(col,.79));
  c.detail(n=>{
    for(let u=l+.18;u<r;u+=.54)beam(n,p(u,y0,z0),p(u,y1,z1),.021,.037,tone(col,.81));
  });
}

// Розы Люксембург, 4. The former school has two deep wings and a hip
// above each end. The post office entrance is in the long eastern wall.
function schoolRoof(c,f,eave){
  const b=c.b,p=f.point,rose=paint('#984f41'),slate=paint('#8e8982'),wood=paint('#745442');
  const lo=eave-.035,hi=eave+2.52;
  const a=p(-.54,lo,.49),b0=p(31.12,lo,.49),d=p(31.12,lo,-25.42),e=p(19.53,lo,-25.42);
  const g=p(19.53,lo,-14.89),h=p(11.31,lo,-14.89),i=p(11.31,lo,-25.6),j=p(-.54,lo,-25.6);
  const q=p(5.39,hi,-7.08),r=p(25.25,hi,-7.08),s=p(25.25,hi,-20.51),t=p(5.39,hi,-20.64);
  const left=p(11.35,lo,.49),right=p(19.59,lo,.49),saddle=p(15.47,eave+2.135,-5.98);
  b.quad(a,left,saddle,q,rose);
  b.face(q,saddle,r,rose);
  b.quad(right,b0,r,saddle,rose);
  for(const [u,v]of [[a,left],[right,b0]])beam(b,u,v,.13,.159,wood);
  for(const v of [left,right])beam(b,v,saddle,.118,.116,tone(rose,.89));
  for(const [u,v,w,x,col]of [[b0,d,s,r,rose],[e,g,r,s,slate],[g,h,q,r,slate],[h,i,t,q,slate],[j,a,q,t,slate]]){
    b.quad(u,v,w,x,col);
    beam(b,u,v,.13,.159,wood);
    c.detail(n=>{
      const len=Math.hypot(u[0]-v[0],u[2]-v[2]);
      for(let k=.26;k<len;k+=.65){
        const a=mix(u,v,k/len);
        const diff=Math.hypot(w[0]-x[0],w[2]-x[2]);
        const mid=mix(x,w,clamp(.5+(k-.5*len)/diff,0,1));
        beam(n,a,mid,.033,.034,tone(col,.83));
      }
    });
  }
  for(const [u,v,w,col]of [[d,e,s,rose],[i,j,t,slate]]){
    b.face(u,v,w,col);beam(b,u,v,.13,.159,wood);
  }
  for(const [u,v,col]of [[q,r,rose],[r,s,rose],[t,q,slate],[a,q,rose],[b0,r,rose],[h,q,slate],
    [g,r,slate],[d,s,rose],[e,s,rose],[i,t,slate],[j,t,slate]])beam(b,u,v,.137,.13,tone(col,1.2));
  // Cross-gable over the old front doors.
  const u=15.47,w=3.91;
  b.face(p(u-w,eave,.086),p(u+w,eave,.086),p(u,eave+2.08,.086),paint('#e1d6c3'));
  for(const side of [-1,1]){
    const k=u+side*(w+.21);
    b.face(p(k,lo,.68),p(u,eave+2.135,.68),p(u,eave+2.135,-5.98),rose);
    b.face(p(k,lo,.68),p(k,lo,.39),p(u,eave+2.135,-5.98),rose);
    beam(b,p(k,lo,.7),p(u,eave+2.152,.7),.133,.164,wood);
    beam(b,p(k,lo-.081,.119),p(u,eave+1.989,.119),.17,.147,trim);
  }
  beam(b,p(u,eave+2.16,.7),p(u,eave+2.16,-6.02),.134,.136,rose);
}
function postOffice(c,ring){
  const b=c.b,y=levels(c.at,ring).mean,top=4.94;
  const rose=paint('#cf9d89'),lime=paint('#e4d8c9'),frame=paint('#70402e');
  const walls=solid(c,ring,y,top,'#e0cbbb','plaster',.431,'#847467');
  const [north,f,front,west]=walls,p=f.point;
  for(const [i,wall]of walls.entries()){
    const col=i===2?lime:i===1?rose:paint('#d7b7a2');
    surface(c.plaster,wall,0,wall.length,.435,top,.012,col);
    if(i===1)surface(c.plaster,wall,0,wall.length,.458,2.92,.022,'#dec2b0');
    block(b,wall,-.03,wall.length+.03,.411,.503,-.023,.066,tone(col,.87));
  }
  schoolRoof(c,front,top);
  // Faded limewash and a newer patch by the postal doorway.
  surface(c.plaster,f,14.62,21.43,.502,3.28,.029,'#e4d7ca');
  c.detail(n=>{
    for(let i=0;i<34;i++){
      const u=(i*7.14+.76)%24.3,base=.572+(i%3)*1.25+.25*Math.sin(i*51);
      const a=p(u,base,.034),v=.165+.104*Math.cos(i*24);
      n.quad(a,p(u+.339,base-v*.31,.034),p(u+.43,base+v*.32,.034),
        p(u+.132,base+v,.034),paint(i%2?'#cdb4a4':'#e2d2bf'));
    }
    for(let u=.34;u<f.length;u+=.737)block(n,f,u-.061,u+.061,top-.168,top-.069,-.06,.452,frame);
  });
  function window(wall,u,grille=false){
    light(c,wall,u,1.337,1.421,2.488,2,Math.round(u*2),frame,.027,true);
    if(grille)c.detail(n=>{
      for(let j=-5;j<=5;j++){
        const p=wall.point;
        beam(n,p(u+j*.106,1.43,.148),p(u+j*.103,2.46,.148),.016,.016,steel);
        beam(n,p(u+j*.103,2.46,.148),p(u+j*.038,2.88,.148),.017,.017,steel);
      }
    });
  }
  for(const [i,u]of [5.75,8.39,11.06,13.79].entries())window(f,u,i===3);
  for(const u of [1.99,4.53,7.16,9.9,20.89,23.5,26.22,28.82])window(front,u,u<2.5||u>28);
  for(const u of [3.41,7.82])window(north,u);
  for(const u of [3.99,7.13,10.44,14.8,18.0,21.38])window(west,u);
  for(const u of [2.75,5.416,8.12])window(walls[4],u);
  for(const k of [5,6,7])for(const u of [2.61,6.32])window(walls[k],u);
  const door=17.06,doorTop=.825;
  trimDoor(c,f,door,doorTop,1.256,2.47,'#707680');
  label(c,f,door,3.675,.09,'ПОЧТА   РОССИИ',1.242,.193,'#21457a','#faf8ed');
  label(c,f,23.87,3.187,.038,'Р.Люксембург 4',2.06,.355,'#d1a08c','#6a2923');
  block(b,f,20.14,20.88,1.085,1.539,.037,.361,paint('#234275'));
  block(b,f,20.11,20.91,1.506,1.568,.046,.397,paint('#374966'));
  plane(b,f,20.258,20.766,1.407,1.447,.367,ink);
  plane(b,f,17.993,18.456,2.74,3.236,.046,paint('#245ba0'));
  c.detail(n=>{
    for(let i=0;i<5;i++)plane(n,f,18.056,18.383,3.136-.06*i,3.151-.06*i,.059,trim);
    block(n,f,16.976,17.139,3.385,3.515,.06,.297,ink);
    block(n,f,16.997,17.12,3.35,3.385,.08,.268,trim);
  });
  // The postal steps descend parallel to the façade towards the playing field.
  const landing=18.911,depth=1.487;
  steppedApron(c,f,15.93,landing,doorTop,depth);
  const side=wallFrame(xy(f,landing,depth),xy(f,landing,0),y);
  const low=localAt(c,f,landing+1.23,.8)+.041,delta=(doorTop-low)/5;
  for(let k=1;k<=4;k++)block(b,f,landing+(k-1)*.327,landing+k*.327,low-.344,doorTop-k*delta,.092,depth,grey);
  c.collision.flight?.(side,0,depth,0,.327,doorTop,delta,5);
  const railU=16.026,railing=paint('#70453b');
  for(let k=0;k<=13;k++){
    const u=railU+k*.312,v=Math.max(u-landing,0),h=doorTop-Math.min(v/.327,4.6)*delta;
    beam(b,p(u,h-.15,depth-.067),p(u,h+.946,depth-.067),.029,.026,railing);
  }
  beam(b,p(railU,doorTop+.95,depth-.067),p(landing,doorTop+.95,depth-.067),.057,.049,railing);
  beam(b,p(landing,doorTop+.95,depth-.067),p(20.178,doorTop+.95-delta*3.87,depth-.067),.05,.05,railing);
  beam(b,p(railU,doorTop+.95,.1),p(railU,doorTop+.95,depth-.067),.05,.05,railing);
  patch(c,f,[[-2,2.09],[4.32,1.85],[13.9,2.12],[19.8,1.882],[22,.13],[24.16,.34],[21.7,2.48],
    [27.079,2.429],[28.871,1.324],[29.745,2.707],[27.728,4.659],[25.138,5.477],[20.452,3.13],[9.721,3.39],[3.187,2.929],[-2.3,3.82]],'#a29783');
  patch(c,f,[[20.31,3.04],[23.59,3.64],[26.09,4.31],[27.49,7.594],[23.908,7.42],[22.19,4.355]],'#a19680',.049);
  patch(c,f,[[-2.217,2.351],[.481,2.211],[.472,4.992],[2.474,6.208],[-.973,6.039],[-1.804,4.927]],'#a19680',.045);
  // Weathered dormer facing the street, set into the east roof slope.
  const maroon=paint('#793e34');
  block(b,f,16.29,17.97,top+.33,top+1.687,-3.71,-1.342,maroon);
  plane(b,f,16.553,17.707,top+.89,top+1.461,-1.328,ink);
  for(let i=0;i<5;i++)plane(b,f,16.588,17.674,top+.932+i*.104,top+.983+i*.104,-1.319,board);
  cap(c,f,16.12,18.134,-3.93,-1.131,top+1.872,top+1.706,maroon);
  // Only the faded fan-shaped device is legible in the 2013 street view.
  c.detail(n=>{
    const p=front.point,ochre=paint('#9c7056');
    for(let j=0;j<11;j++){
      const a=Math.PI*j/10;
      const q=(t,r)=>p(15.47+r*Math.cos(t),4.7+.894*r*Math.sin(t),.137);
      n.face(q(a-.139,.607),q(a+.139,.607),q(a,.962),ochre);
      n.face(q(a,0),q(a,.52),q(a+.322,.52),tone(ochre,j%2?.98:.81));
    }
    block(n,front,14.03,16.91,4.476,4.532,.026,.189,frame);
    block(n,front,15.38,15.57,4.083,4.26,.072,.227,grey);
  });
  // Pale double door and sphere finials on the old south porch.
  trimDoor(c,front,15.47,.616,2.24,2.87,'#c0bdb5');
  plane(b,front,15.436,15.504,.63,3.47,.084,grey);
  block(b,front,13.97,16.98,3.52,3.733,.028,.231,lime);
  steppedApron(c,front,12.762,18.14,.616,2.46);
  const z=localAt(c,front,15.47,3.36)+.027,drop=(.616-z)/4;
  for(let i=1;i<=3;i++)block(b,front,13.306,17.641,z-.271,.616-i*drop,2.46+(i-1)*.315,2.46+i*.315,grey);
  c.collision.flight?.(front,13.306,17.641,2.46,.315,.616,drop,4);
  for(const u of [13.021,17.9]){
    block(b,front,u-.218,u+.218,.61,.837,1.97,2.43,lime);
    const [a,h,z]=front.point(u,1.1,2.2);
    dome(b,a,z,h,.305,.292,lime,10);dome(b,a,z,h,.305,-.292,lime,10);
  }
  patch(c,front,[[-2.91,3.54],[9.01,3.12],[13.698,3.442],[20.426,3.208],[27.293,3.51],[27.32,5.307],[13.515,4.636],[-2.33,5.024]],'#a39880');
}

// The front of 2Б in August 2025. The older full-width farm banner has gone.
// A separate low west wing reaches further towards the street.
function bench(c,f,u,w,d,col,back=false){
  const t=localAt(c,f,u,d)+.54;
  for(const x of [u-w/2+.18,u+w/2-.18]){
    block(c.b,f,x-.059,x+.059,localAt(c,f,x,d)-.09,t-.035,d-.16,d+.16,steel);
    if(back)block(c.b,f,x-.026,x+.026,t-.09,t+.387,d-.207,d-.167,ink);
  }
  for(let j=0;j<3;j++)block(c.b,f,u-w/2,u+w/2,t-.048,t,d-.193+.133*j,d-.071+.133*j,col);
  if(back)for(const y of [.153,.291])block(c.b,f,u-w/2,u+w/2,t+y,t+y+.111,d-.17,d-.12,col);
}
function bed(c,f,u,v,s,t){
  patch(c,f,[[u,s],[v,s],[v,t],[u,t]],'#65553b',.095);
  const herbs=['#4d652c','#73863c','#596d2a','#65752e','#8e9143'].map(paint);
  const buds=['#a45750','#d5ad4a','#c49b6a','#c77e8a'].map(paint);
  const blooms=[];
  for(let i=0;u+i*.252<v;i++){
    const x=u+i*.252,d=s+(.23+.5*((i*17%13)/13))*(t-s),y=localAt(c,f,x,d)+.081;
    const p=f.point(x,y+.197+.114*Math.sin(i*5.08),d);
    for(const m of [-1,1])c.b.face(f.point(x-.23,y,d-.27*m),f.point(x+.23,y,d+.27*m),p,herbs[(i+m+2)%5]);
    if(i%3)blooms.push([p,i]);
  }
  c.detail(n=>{
    for(const [p,i]of blooms){
      const [a,y,z]=p,h=.139+.058*Math.sin(i);
      beam(n,p,[a,y+h,z],.014,.016,herbs[3]);
      shell(n,a,z,y+h-.04,y+h+.041,.039,.062,buds[i%4],5);
    }
  });
}
function farm(c,ring){
  const b=c.b,y=levels(c.at,ring).mean,top=3.8;
  const white=paint('#dbdfd9'),blue=paint('#173d83'),slate=paint('#878781');
  const seam=mix(ring[11],ring[0],.182);
  const main=[...ring.slice(0,5),seam],west=[...ring.slice(4),seam];
  const [end,f,recess,back]=solid(c,main,y,top,white,'plaster',.2,'#948674');
  const shed=solid(c,west,y,2.836,'#887768','plaster',.34,'#756760');
  flat(c,main,y,top,'#a5aca9',zinc,.067);
  flat(c,west,y,2.836,'#735345','#614e42',.035);
  for(const wall of [f,recess,back]){
    const l=wall.length;
    plane(b,wall,0,l,-.31,.946,.01,blue);
    ribbing(c,wall,0,l,-.239,.944,.021,blue,.143);
    ribbing(c,wall,0,l,.947,top-.15,.021,white,.143);
    block(b,wall,-.02,l+.02,top-.158,top+.047,-.024,.166,white);
  }
  surface(c.plaster,end,0,end.length,.22,1.774,.022,'#bfad91');
  surface(c.plaster,end,0,end.length,1.774,top-.06,.022,'#758779');
  ribbing(c,end,0,end.length,1.774,top-.1,.035,'#708474',.127);
  trimDoor(c,end,8.61,localAt(c,end,8.61)+.136,1.56,2.15,'#bdb6a6',.03);
  for(const [u,w]of [[3.204,1.587],[13.54,1.393],[18.37,1.075]]){
    const v=Math.max(localAt(c,f,u,.12),localAt(c,f,u,.79))+.136;
    trimDoor(c,f,u,v,w,2.148,u>17?'#222427':'#343739',.046);
    if(w>1.2)plane(b,f,u-.018,u+.018,v,v+2.135,.138,ink);
    steppedApron(c,f,u-w*.59,u+w*.59,v,.79);
    if(u>17)block(b,f,u-.59,u-.45,v,v+2.138,.11,.54,steel);
    // Shibanovskaya 2B. The Ozon point is just inside the eastern door.
    // Keep the dark door and flower beds visible in the earlier panorama.
    if(u<4){
      const sign=Math.max(2.953,v+2.792);
      block(b,f,u-1.183,u+1.183,sign-.402,sign+.402,.044,.169,paint('#204978'));
      label(c,f,u,sign,.179,'OZON',2.333,.769,'#075fda','#ffffff');
      c.detail(n=>{
        for(const a of [u-.123,u+.123]){
          for(const y of [v+.743,v+1.355])block(n,f,a-.022,a+.022,y,y+.031,.124,.235,steel);
          block(n,f,a-.022,a+.022,v+.743,v+1.386,.217,.253,chalk);
        }
        block(n,f,u-.212,u+.212,v+2.249,v+2.332,.064,.193,steel);
        plane(n,f,u-.183,u+.183,v+2.263,v+2.315,.199,chalk);
      });
    }
  }
  for(const u of [10.81,16.31])light(c,f,u,1.555,1.232,.633,2,3,blue,.037);
  for(const [u,l,t,col]of [[12.036,.49,1.741,'#994428'],[4.98,.351,1.531,'#233d6d']]){
    block(b,f,u-l/2,u+l/2,t-.25,t+.25,.03,.082,paint(col));
    c.detail(n=>{
      for(let j=0;j<5;j++)plane(n,f,u-.11,u+.11,t+.11-.044*j,t+.118-.044*j,.09,chalk);
    });
  }
  // Outdoor unit and its rain screen.
  block(b,f,11.705,12.683,2.835,3.478,.054,.459,white);
  cap(c,f,11.61,12.806,.028,.717,3.604,3.541,zinc);
  c.detail(n=>{
    for(let m=0;m<14;m++)plane(n,f,11.978,12.59,2.894+.036*m,2.916+.036*m,.478,steel);
    block(n,f,11.714,11.762,2.218,3.074,.052,.194,metal);
    block(n,f,11.724,12.052,2.217,2.259,.043,.137,metal);
    for(let u=.41;u<19.98;u+=.719)beam(n,f.point(u,top+.036,-13.107),f.point(u,top+.036,-.152),.037,.032,zinc);
    for(let u=20.39;u<25.32;u+=.719)beam(n,f.point(u,top+.036,-13.07),f.point(u,top+.036,-5.439),.037,.032,zinc);
  });
  // Facing the little yard, a storeroom with sliding doors and open bays.
  const wing=shed[0],oak=paint('#845c3e');
  for(const k of [0,1,2])ribbing(c,shed[k],0,shed[k].length,.1,2.736,.032,'#716858',.21);
  for(const [x,col]of [[2.097,ink],[6.31,shadow],[10.577,paint('#635448')],[14.031,paint('#524a42')]]){
    block(b,wing,x-1.624,x+1.624,-.198,2.453,.012,.089,col);
    if(x<8){
      for(let i=0;i<3;i++)block(b,wing,x-1.604,x+1.604,.17+i*.656,.232+i*.656,.088,.34,oak);
    }else ribbing(c,wing,x-1.617,x+1.617,.04,2.429,.096,col,.189);
    block(b,wing,x-1.71,x-1.626,-.199,2.612,.029,.237,oak);
  }
  cap(c,wing,-.157,16.294,-.15,.604,2.899,2.656,slate);
  surface(c.plaster,shed[1],0,shed[1].length,-.323,2.632,.037,'#b8a27e');
  for(let i=1;i<4;i++)plane(b,shed[1],0,shed[1].length,.69*i,.69*i+.031,.051,slate);
  patch(c,f,[[-.39,.012],[19.92,.012],[19.942,-5.14],[25.521,-5.163],[25.52,10.939],[29.96,11.112],[30.81,13.92],[18.57,13.97],[1.14,6.965],[-.632,5.848]],'#928d81',.046);
  patch(c,f,[[.01,.021],[20,.021],[20.014,3.63],[16.047,4.197],[9.014,3.967],[1.1,3.954],[-.127,2.923]],'#ada697',.074);
  bed(c,f,4.32,12.116,1.428,2.726);
  bed(c,f,14.521,17.829,.847,2.648);
  bench(c,f,16.086,1.34,3.071,board);
  patch(c,end,[[.03,.035],[end.length,.033],[end.length,3.984],[8.93,6.87],[1.41,6.43],[.719,4.932]],'#a49378',.045);
}

// Энгельса, 10. The low red-brick store faces the gravel street.
// Both ends of the corner banner were replaced between 2019 and 2025.
function istok(c,ring){
  const y=levels(c.at,ring).mean,top=3.76,b=c.b,red=paint('#a14230');
  const walls=solid(c,ring,y,top,'#b44a3b','brick',.075,'#968f81');
  const [f,end,,service]=walls,p=f.point,ochre=paint('#d8be51');
  flat(c,ring,y,top,'#929190','#9c9b94',.052);
  for(const wall of walls){
    surface(c.brick,wall,0,wall.length,3.201,top,.028,'#ebe6db');
    block(b,wall,-.052,wall.length+.052,3.144,3.231,-.028,.079,trim);
    block(b,wall,-.051,wall.length+.051,3.107,3.144,-.031,.051,paint('#94b4af'));
  }
  c.detail(n=>{
    for(let u=.221;u<f.length-.115;u+=.271)beam(n,p(u,top+.017,-.14),p(u,top+.017,-8.19),.041,.044,zinc);
  });
  // The 2025 banner wraps the corner. Draw the two printed faces on one
  // sheet, including the narrow upper line and the fruit on opposite ends.
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=360;
  const ctx=sheet.getContext('2d'),banner=new c.b.constructor();
  function face(wall,l,r,side){
    const y=side?180:0;
    block(b,wall,l,r,2.555,3.949,.019,.19,paint('#f0dbaf'));
    ctx.save();
    ctx.translate(0,y);
    const wash=ctx.createLinearGradient(0,0,64,178);
    wash.addColorStop(0,'#f6ebd0');wash.addColorStop(.63,'#fae7a8');wash.addColorStop(1,'#efc781');
    ctx.fillStyle=wash;
    ctx.fillRect(0,0,1024,180);
    ctx.textAlign='center';
    ctx.fillStyle='#963b2f';
    const mid=side?429:594;
    ctx.font='bold 37px Georgia';
    ctx.fillText('магазин Исток',mid,51);
    ctx.font='900 105px Arial';
    ctx.lineWidth=8;ctx.strokeStyle='#fff8e4';ctx.lineJoin='round';
    ctx.strokeText('ПРОДУКТЫ',mid,145,763);
    ctx.fillStyle='#b93322';
    ctx.fillText('ПРОДУКТЫ',mid,145,763);
    if(side){ctx.translate(1024,0);ctx.scale(-1,1);}
    for(const [x,h,r,light,dark]of [[49,69,63,'#fff1b4','#d37434'],[111,98,57,'#f3db78','#947127'],
      [154,121,40,'#f4d69c','#d14025'],[56,139,57,'#ffe7a9','#a83b27'],[104,141,31,'#d9ce74','#628243']]){
      const g=ctx.createRadialGradient(x-17,h-16,4,x,h,r);
      g.addColorStop(0,light);g.addColorStop(1,dark);
      ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,h,r,r*.85,-.35,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#74824a';ctx.beginPath();ctx.ellipse(x+15,h-r*.8,23,7,-.36,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    const a=1-(y+176)/360,t=1-(y+4)/360;
    banner.quad(wall.point(r,2.576,.202),wall.point(l,2.576,.202),wall.point(l,3.926,.202),wall.point(r,3.926,.202),
      paint('#ffffff'),[[.004,a],[.996,a],[.996,t],[.004,t]]);
  }
  face(end,-.207,8.51,false);
  face(f,16.923,23.061,true);
  const map=new THREE.CanvasTexture(sheet);
  map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
  c.signs.add(banner.mesh(new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide})));

  const diamond=(u,h,r)=>{
    c.detail(n=>{
      for(const k of [1,-1])for(const sign of [1,-1])
        beam(n,p(u+r*k,h,.186),p(u,h+r*sign,.186),.024,.026,tone(red,.67));
    });
  };
  function shutter(u,side){
    light(c,f,u,.908,.856,1.271,1,0,trim,.014);
    block(b,f,u-.498,u+.498,.815,.913,-.021,.141,trim);
    const v=u+side*.904;
    block(b,f,v-.459,v+.459,.819,2.255,.029,.093,tone(red,.482));
    block(b,f,v-.409,v+.409,.866,2.236,.054,.164,tone(red,1.31));
    diamond(v,1.552,.19);
  }
  shutter(19.69,1);shutter(13.958,-1);
  for(const [u,w]of [[16.731,.974],[9.275,.965],[3.39,.994]]){
    const v=Math.max(localAt(c,f,u,.07),localAt(c,f,u,.53))+.118;
    steppedApron(c,f,u-.614,u+.614,v,.474);
    trimDoor(c,f,u,v,w,2.126,u>16?'#c8c7ba':u<4?'#ac5141':'#493932');
    if(u>4){
      block(b,f,u-w*1.566,u-w*.501,v,v+2.174,.026,.102,tone(red,.54));
      block(b,f,u-w*1.522,u-w*.542,v,v+2.125,.074,.189,tone(red,1.238));
      if(u>16){
        plane(b,f,u-1.38,u-.735,v+.83,v+1.93,.204,paint('#d1d4ca'));
        plane(b,f,u-.352,u+.355,v+.963,v+1.847,.109,glass[2]);
      }else c.detail(n=>{
        for(let i=-2;i<=2;i++)beam(n,p(u+i*.153,v+.05,.141),p(u+i*.153,v+2.096,.141),.022,.022,zinc);
        for(let i=0;i<4;i++)beam(n,p(u-.426,v+.37+i*.461,.141),p(u+.426,v+.37+i*.461,.141),.025,.025,zinc);
      });
    }
  }
  for(const [u,h]of [[11.716,1.199],[1.368,1.213]]){
    block(b,f,u-.358,u+.358,h-.257,h+.263,.02,.111,red);
    diamond(u,h,.145);
  }
  // The small service pipe follows the wall and drops into a railed box.
  const t=localAt(c,f,5.84,.483),bar=paint('#c1b45b');
  beam(b,p(.642,2.515,.164),p(5.84,2.515,.164),.042,.049,ochre);
  beam(b,p(5.84,2.515,.164),p(5.84,t+.33,.164),.042,.049,ochre);
  block(b,f,5.64,5.99,t-.104,t+1.02,.118,.387,zinc);
  for(const a of [5.402,6.261]){
    for(const d of [.168,.79])beam(b,p(a,t-.069,d),p(a,t+1.196,d),.052,.047,bar);
    for(const h of [.521,1.18])beam(b,p(a,t+h,.143),p(a,t+h,.817),.039,.043,bar);
  }
  for(const h of [.521,1.18])beam(b,p(5.402,t+h,.79),p(6.261,t+h,.79),.045,.044,bar);
  obstacle(c,f,5.367,6.3,.073,.818);
  for(const [m,h]of [[5.335,4.296],[5.955,4.99]]){
    pipe(c,service,m,.276,2.107,h,.102,zinc);
    pipe(c,service,m,.276,h,h+.067,.132,red);
    block(b,service,m-.099,m+.099,2.129,2.3,.016,.28,zinc);
  }
  for(const u of [11.015,14.654]){
    block(b,f,u-.524,u+.524,top,top+.621,-1.464,-1.023,chalk);
    c.detail(n=>{
      for(let i=0;i<7;i++)plane(n,f,u-.446,u+.21,top+.08+i*.067,top+.114+i*.067,-1.012,steel);
      for(let j=0;j<=6;j++){
        const q=k=>p(u,top-.042+.47*Math.sin(Math.PI*k/7),-.501+.642*Math.cos(Math.PI*k/7));
        beam(n,q(j),q(j+1),.035,.035,ink);
      }
      beam(n,p(u,top,.141),p(u,1.91,.141),.035,.035,ink);
    });
  }
  block(b,end,.481,1.771,1.276,2.034,.037,.053,paint('#baa18d'));
  c.detail(n=>{
    for(let j=0;j<7;j++){
      const m=.512+(j*5%7)*.136,h=1.309+.337*(j%2);
      plane(n,end,m,m+.252,h,h+.272,.061+.003*j,j%2?chalk:zinc);
    }
  });
  patch(c,end,[[-2.697,2.829],[7.821,2.249],[8.57,5.71],[5.821,7.461],
    [2.849,7.516],[.59,7.388],[-.767,7.99],[-2.93,8.241]],'#a39581',.048);
  patch(c,f,[[-2.61,-.491],[.01,.023],[22.779,.016],[22.874,-8.415],[26.168,-8.472],
    [27.152,-6.552],[28.117,-3.29],[28.047,3.048],[21.464,2.702],[-2.781,1.222]],'#a89a83',.043);
}

// Болотная, 16. The tall turquoise gable and white boarding can be seen
// above the garden from two directions. The side door is reconstructed.
function bathHouse(c,ring){
  const y=levels(c.at,ring).mean,eave=2.114,rise=4.483,b=c.b;
  const cream=paint('#d5cbb9'),teal=paint('#346e8b'),wood=paint('#835e45');
  const walls=solid(c,ring,y,eave,cream,'plaster',.36,'#695c50');
  const [f,side,end,rear]=walls;
  gable(c,ring,y,eave,rise,teal,cream,1,0,.387);
  for(const wall of walls){
    const gableEnd=wall===f||wall===end;
    c.detail(n=>{
      for(let h=.468;h<eave+(gableEnd?rise:0);h+=.16){
        const a=wall.length*.5*Math.max(0,h+.016-eave)/rise;
        plane(n,wall,a,wall.length-a,h,h+.015,.015,tone(cream,.67));
      }
    });
    block(b,wall,-.043,.101,.33,eave,-.084,.093,trim);
  }
  light(c,f,3.137,.958,1.227,1.295,2,1,trim,.023,true);
  light(c,f,3.137,3.741,.751,1.346,2,5,trim,.023,true);
  light(c,end,3.156,3.948,.631,.833,1,2,wood,.023);
  light(c,rear,4.986,1.089,.802,.623,1,1,wood,.027);
  // The porch and the split logs lie under the long eave.
  const sill=Math.max(localAt(c,side,1.461),localAt(c,side,1.461,.867))+.286;
  trimDoor(c,side,1.461,sill,.854,1.829,'#805737',.021);
  ribbing(c,side,1.069,1.856,sill+.025,sill+1.809,.105,wood,.109);
  steps(c,side,1.461,sill,1.296,0,.73);
  patch(c,side,[[.646,1.089],[2.149,1.112],[1.297,2.035],[-2.565,2.364],[-3.834,1.824],[-3.16,.849],[-.393,1.037]],'#9e8d72');
  const h=localAt(c,side,4.674,.444)+.106;
  block(b,side,3.44,5.889,h-.115,h+.69,.057,.625,wood);
  cap(c,side,3.313,6.02,.004,.818,h+1.03,h+.885,steel);
  obstacle(c,side,3.44,5.89,.056,.649);
  c.detail(n=>{
    for(let i=0;i<16;i++)for(let k=0;k<5;k++){
      const u=3.525+.147*i+.04*(k%2),v=h+.093+.151*k,w=.633+.066*Math.sin(i*k+.23);
      const a=side.point(u,v,w);
      for(let j=0;j<5;j++){
        const q=t=>side.point(u+.082*Math.cos(t*1.257),v+.084*Math.sin(t*1.257),w);
        n.face(a,q(j),q(j+1),paint((i*5+k)%2?'#c28c5a':'#d0a06c'));
      }
    }
  });
  pipe(c,side,5.719,-1.785,eave+1.536,eave+rise+.249,.106,steel);
  pipe(c,side,5.719,-1.785,eave+rise+.234,eave+rise+.339,.147,ink);
}

// Путевая, 1А. Two storeys on the north side and the roof stacks are
// visible over the garages. The southern entrances are screened by trees.
function putevaya(c,ring){
  const b=c.b,y=levels(c.at,ring).mean,eave=6.735;
  const silver=paint('#85877d'),brick=paint('#824f3c'),sand=paint('#d6cebc');
  const walls=solid(c,ring,y,eave,'#d9d1bd','plaster',.76,'#8a7a6b');
  const [east,f,west,north]=walls;
  gable(c,ring,y,eave,2.29,silver,paint('#8b7762'),1,4.863,.441);
  for(const wall of walls){
    const w=wall.length;
    block(b,wall,-.129,w+.128,eave-.23,eave-.041,-.156,.233,tone(sand,.861));
    block(b,wall,-.04,w+.034,.731,.846,-.04,.103,sand);
    for(const u of [.252,w-.245])block(b,wall,u-.187,u+.187,.823,eave-.228,-.053,.059,sand);
    c.detail(n=>{
      for(let u=.478;u<w;u+=.676)block(n,wall,u-.04,u+.042,eave-.207,eave-.073,.177,.36,board);
      for(let i=0;i<11;i++){
        const a=.91+(i*4.68)%(w-2.17);
        plane(n,wall,a,a+.495,.36+.017*i,.456+.017*i,.014,paint('#776d5e'));
      }
    });
  }
  function windows(wall,xs){
    for(const [i,u]of xs.entries())for(let k=0;k<2;k++){
      const faded=(i+k*3)%5===1;
      light(c,wall,u,1.294+3.05*k,1.251,1.574,2,i*3+k,faded?'#987861':trim,.021,true);
      block(b,wall,u-.742,u+.742,2.997+3.05*k,3.083+3.05*k,-.006,.11,sand);
    }
  }
  windows(north,[1.883,4.214,6.46,8.766,11.52,15.876,18.307,20.83,23.279,25.668]);
  windows(f,[1.915,4.141,9.309,11.84,15.827,18.226,23.541,25.788]);
  for(const wall of [east,west])windows(wall,[2.348,9.814]);
  // The two rows are staggered on the aerial photograph.
  for(const [d,xs]of [[-7.227,[6.656,10.547,13.454,16.042,19.057,22.631]],[-4.086,[5.533,9.37,12.795,21.053]]]){
    for(const u of xs){
      const h=d<-6?9.601:9.209;
      block(b,f,u-.262,u+.262,7.383,h,d-.292,d+.288,brick);
      surface(c.brick,f,u-.257,u+.257,7.5,h,d+.292,'#895442');
      block(b,f,u-.338,u+.338,h-.023,h+.121,d-.369,d+.372,tone(brick,.81));
      block(b,f,u-.226,u+.226,h+.113,h+.146,d-.232,d+.231,shadow);
    }
  }
  for(const u of [6.742,20.817]){
    const sill=Math.max(localAt(c,f,u,.941)+.491,.487);
    trimDoor(c,f,u,sill,1.273,2.171,'#485953');
    plane(b,f,u+.179,u+.234,sill,sill+2.171,.091,shadow);
    light(c,f,u,3.676,1.028,1.581,2,5,trim,.022,true);
    cap(c,f,u-1.226,u+1.226,.046,1.647,3.094,2.826,steel);
    steps(c,f,u,sill,2.163,0,1.323,true);
    for(const a of [-1,1])beam(b,f.point(u+a*.927,2.304,.092),f.point(u+a*.927,2.85,1.403),.059,.059,metal);
    const reach=10.446-.149*u;
    patch(c,f,[[u-1.08,1.251],[u+1.083,1.256],[u+.744,4.191],[u+1.43,reach],[u-.537,reach+.293],[u-.908,4.14]],'#a18c72',.048);
  }
  patch(c,f,[[-.21,2.546],[27.438,2.438],[27.684,3.445],[23.24,3.621],[9.287,3.889],[1.495,3.589]],'#a49679');
  for(const wall of [north,f])for(const u of [.763,13.756,26.925]){
    pipe(c,wall,u,.223,.35,eave-.02,.063,zinc);
    beam(b,wall.point(u,.444,.221),wall.point(u,.213,.489),.12,.115,zinc);
  }
}
export function cityShibanModel(c,key,ring){
  if(key==='231471324')postOffice(c,ring);
  else if(key==='232832339')farm(c,ring);
  else if(key==='232949549')istok(c,ring);
  else if(key==='401510176')bathHouse(c,ring);
  else if(key==='400910217')putevaya(c,ring);
}

// Street furniture. Local s follows the mapped centreline, q is positive on
// the right in the direction of travel. Only the approach to Энгельса has
// raised sidewalks in the 2025 panoramas. Further east the verge is unpaved.
function road(x,z,X,Z,start=0){
  const d=Math.hypot(X-x,Z-z),tx=(X-x)/d,tz=(Z-z)/d;
  return (s,q=0)=>[x+tx*(s-start)-tz*q,z+tz*(s-start)+tx*q];
}
const west=road(-2261.2,1099.3,-2163.4,1160.1,1502.166);
const entry=road(-2154.8,1165.4,-2062.6,1221);
const east=road(-1447.2,1327.2,-1383.1,1328.1,739.361);
const volga=road(-1312.2,1283.7,-1207.9,1318.4,19.857);
function onGrade(c,[x,z],lift=0){return [x,c.at(x,z)+lift,z];}
function route(c,axis,s,q,h=0){
  const p=axis(s,q);
  return wallFrame(p,axis(s+Math.sign(q),q),c.at(...p)+h);
}
// Eastbound and westbound bus bays taper separately. Lower the curb at
// pedestrian openings rather than carrying the railing across the crossing.
function pavement(c,axis,side,profile,inner){
  const b=c.paving,edge=paint('#bcb6a7'),dark=paint('#676b69');
  const pt=(s,d,h)=>onGrade(c,axis(s,d*side),h);
  for(let i=1;i<profile.length;i++){
    const [s,a,w,h=.164]=profile[i-1],[end,r,v,H=.164]=profile[i];
    const n=Math.ceil((end-s)/1.33);
    for(let j=0;j<n;j++){
      const strip=j=>{
        const k=j/n;
        return [s+k*(end-s),a+(r-a)*k,w+(v-w)*k,h+(H-h)*k];
      };
      const [m,d,e,l]=strip(j),[M,D,E,L]=strip(j+1);
      const u=pt(m,d,l),U=pt(M,D,L),t=pt(m,e,l),T=pt(M,E,L);
      b.quad(u,U,T,t,asphalt);
      b.quad(t,T,pt(M,E,-.051),pt(m,e,-.051),grey);
      b.quad(u,U,pt(M,D,-.047),pt(m,d,-.047),edge);
      b.quad(pt(m,d,l+.008),pt(M,D,L+.008),pt(M,D+.139,L+.008),pt(m,d+.139,l+.008),edge);
      if(d>inner+.026||D>inner+.026)
        b.quad(pt(m,inner-.021,.055),pt(M,inner-.021,.055),pt(M,D,.055),pt(m,d,.055),dark);
      if(i===1&&j===0)b.quad(t,u,pt(m,d,-.055),pt(m,e,-.055),grey);
      if(i===profile.length-1&&j===n-1)b.quad(U,T,pt(M,E,-.055),pt(M,D,-.055),grey);
    }
  }
}
function xRail(c,axis,side,points){
  const top=paint('#b8b8ae'),b=c.b;
  for(let n=1;n<points.length;n++){
    const [s,q]=points[n-1],[S,Q]=points[n];
    const k=Math.max(1,Math.round(Math.hypot(S-s,Q-q)/2.43));
    const at=(j,h)=>onGrade(c,axis(s+(S-s)*j/k,(q+(Q-q)*j/k)*side),h);
    for(let i=0;i<k;i++){
      if(n===1&&!i)beam(b,at(i,-.12),at(i,1.116),.074,.076,top);
      beam(b,at(i+1,-.12),at(i+1,1.116),.074,.076,top);
      for(const h of [.216,.917,1.068])beam(b,at(i,h),at(i+1,h),.038,.036,top);
      c.detail(m=>{
        for(const j of [0,.5]){
          beam(m,at(i+j,.227),at(i+j+.5,.914),.024,.023,top);
          beam(m,at(i+j,.914),at(i+j+.5,.227),.024,.023,top);
        }
        beam(m,at(i+.5,.208),at(i+.5,1.069),.025,.03,top);
      });
    }
    const f=wallFrame(xz(at(0,0)),xz(at(k,0)),0);
    obstacle(c,f,0,f.length,-.032,.032);
  }
}
function crashBarrier(c,axis,side,points){
  const b=c.b;
  for(let i=1;i<points.length;i++){
    const [s,q]=points[i-1],[S,Q]=points[i],k=Math.ceil((S-s)/3.31);
    const at=(j,h,d=0)=>onGrade(c,axis(s+(S-s)*j/k,side*(q+(Q-q)*j/k+d)),h);
    for(let j=0;j<k;j++){
      beam(b,at(j,-.08,.052),at(j,.693,.052),.105,.122,steel);
      const h=i===1&&j===0?.243:.641,H=i===points.length-1&&j+1===k?.243:.641;
      beam(b,at(j,h),at(j+1,H),.094,.246,zinc);
      beam(b,at(j,h,-.056),at(j+1,H,-.056),.05,.059,steel);
    }
    const f=wallFrame(xz(at(0,0)),xz(at(k,0)),0);
    obstacle(c,f,0,f.length,-.071,.073);
  }
}
function crossing(c,axis,s,width){
  const b=c.paving,cols=[paint('#d9cfae'),paint('#d4ad50')];
  const pt=(t,q)=>onGrade(c,axis(s+t,q),.089);
  for(let i=0;i<14;i++){
    const q=width*(i/7-1),d=q+width*.122;
    for(let k=-2;k<2;k++)b.quad(pt(k,q),pt(k+1,q),pt(k+1,d),pt(k,d),cols[i%2]);
  }
}
function splitLine(c,axis,a,end,step,run){
  const white=paint('#cfcab8');
  for(let i=a;i<end;i+=step){
    const stop=Math.min(i+run,end);
    for(let j=i;j<stop;j+=1.45){
      const l=Math.min(j+1.45,stop);
      const p=(s,q)=>onGrade(c,axis(s,q),.079);
      c.paving.quad(p(j,-.049),p(j,.049),p(l,.049),p(l,-.049),white);
    }
  }
}
function backAndFront(c,atlas,axis,s,q,name,priority=false){
  const p=axis(s,q),side=Math.sign(q),y=c.at(...p);
  const f=wallFrame(p,axis(s,q-side),y),bus=name==='bus',w=bus?.64:.859,h=bus?.954:w;
  const t=bus?2.36:2.149;
  pipe(c,f,0,0,-.139,priority?3.44:t+h*.81,.042,steel);
  obstacle(c,f,-.044,.044,-.044,.044);
  block(c.b,f,-w/2,w/2,t,t+h,-.054,.054,zinc);
  atlas.draw(f,0,t,.065,w,h,name);
  const opposite=wallFrame(p,axis(s,q+side),y);
  atlas.draw(opposite,0,t,.067,w,h,name);
  if(priority)atlas.draw(f,0,t+h+.04,.049,.848,.848,'priority');
}
function westStreet(c,atlas){
  pavement(c,west,-1,[[1512,3.5,3.89,.077],[1528.4,6.872,9.423],[1530.5,6.91,11.662],
    [1540.9,6.91,11.59],[1542.9,6.91,9.323],[1547.8,6.91,9.117],[1566,3.5,5.703],
    [1595.56,3.5,5.704],[1596.71,3.5,5.74,.08],[1601.4,3.5,5.76,.08],[1602.56,3.5,5.73],
    [1618,3.5,5.75],[1620.1,3.71,6.032],[1622,4.43,6.664],[1623.27,5.906,7.79,.088]],3.5);
  pavement(c,west,1,[[1549.53,3.5,3.872,.083],[1563.4,6.694,9.089],[1566.8,6.694,11.96],
    [1575.7,6.694,11.96],[1577.66,6.694,9.01],[1580,6.694,8.81],[1593.07,3.5,5.682],
    [1595.45,3.5,5.682],[1596.71,3.5,5.68,.08],[1601.4,3.5,5.681,.08],[1602.56,3.5,5.687],
    [1619,3.5,5.695],[1621.674,4.417,6.304],[1623.44,5.736,7.282,.085]],3.5);
  pavement(c,entry,-1,[[3.258,4.109,4.572,.091],[5.58,3.019,4.393],[43,3.008,4.453],
    [52.89,3.015,4.381],[56.71,3.012,4.054,.059]],3.006);
  pavement(c,entry,1,[[3.993,4.957,6.462,.083],[7.761,3.011,5.241],[44.077,3.01,5.083],[51.208,3.01,4.738,.068]],3.006);
  xRail(c,west,-1,[[1544.29,9.49],[1547.91,9.334],[1566.21,5.879],[1595.16,5.874]]);
  xRail(c,west,1,[[1576.16,10.963],[1577.83,9.214],[1580.06,9.054],[1593.14,5.91],[1595.32,5.913]]);
  xRail(c,west,1,[[1602.76,3.761],[1618.23,3.743]]);
  crashBarrier(c,west,1,[[1511.44,4.057],[1550.92,4.073],[1561,6.955]]);
  crossing(c,west,1599.07,3.356);
  splitLine(c,west,1508,1596.64,90,90);
  splitLine(c,west,1601.45,1619.92,5.91,3.13);
  splitLine(c,entry,7.53,17.66,105,105);
  splitLine(c,entry,25.66,97.68,105,105);
  for(const [s,q]of [[1596.35,5.321],[1601.75,-5.283]])backAndFront(c,atlas,west,s,q,'pedestrian',q>0);
  for(const [s,q]of [[1542.45,-9.78],[1565.6,8.849]])backAndFront(c,atlas,west,s,q,'bus');
}
// A single generated tree would grow straight out of the dropped sidewalk.
export function cityShibanKeepTree(x,z){return Math.abs(x+2173.3)>.16||Math.abs(z-1146.7)>.16;}



// Faded centre stripe beyond Розы Люксембург. Leave gaps at side roads.
function laneMarkings(cellAt){
  for(const [x,z,X,Z,a,gapLeft,gapRight]of [
    [-2062.6,1221,-1985.7,1259.4,107.667,5.493,0],
    [-1985.7,1259.4,-1906.9,1290,193.622,0,3.56],
    [-1906.9,1290,-1766.1,1302.3,278.154,3.34,4.524],
    [-1766.1,1302.3,-1447.2,1327.2,419.491,4.774,4.47],
    [-1383.1,1328.1,-1369.2,1322.5,803.468,0,2.79],
    [-1363.4,1320.1,-1332,1282.2,824.73,1.288,1.14]
  ]){
    const axis=road(x,z,X,Z,a),end=a+Math.hypot(X-x,Z-z)-gapRight;
    const c=cellAt((x+X)/2,(z+Z)/2);
    splitLine(c,axis,a+gapLeft,end,350,350);
    if(x===-1766.1)splitLine(c,(s,d)=>axis(s,d-.251),667,717,7.41,4.633);
  }
}

// The translucent shelters replaced the old blue shelter on the junction.
// Collision covers the panels and seats. The boarding side stays open.
function arched(c,s,q,windows,roof){
  const f=route(c,west,s,q,.164),p=f.point,b=c.b;
  const w=2.151,iron=paint('#44362e'),brass=paint('#9d6333'),glass=paint('#bccece');
  const rear=-.807,front=.86;
  function post(x,d){
    const low=localAt(c,f,x,d)-.083;
    block(b,f,x-.037,x+.037,low,2.318,d-.035,d+.035,iron);
    block(b,f,x-.074,x+.074,low,.119,d-.074,d+.074,steel);
  }
  const arc=(u,j)=>p(u,2.314+.413*Math.sin(j*Math.PI/10),-1.046+j*.214);
  for(let j=0;j<10;j++){
    roof.quad(arc(-w-.141,j),arc(w+.141,j),arc(w+.141,j+1),arc(-w-.141,j+1),brass);
    for(const u of [-w,0,w])beam(b,arc(u,j),arc(u,j+1),.055,.061,iron);
  }
  for(const d of [rear,front])beam(b,p(-w-.1,2.322,d),p(w+.1,2.322,d),.066,.087,iron);
  function panel(a,v){
    const pp=(u,y)=>p(a[0]+(v[0]-a[0])*u,y,a[1]+(v[1]-a[1])*u);
    windows.quad(pp(0,.136),pp(1,.136),pp(1,2.273),pp(0,2.273),glass);
    for(const h of [.092,.551,2.249])beam(b,pp(0,h),pp(1,h),.044,.042,iron);
    const rings=Math.round(Math.hypot(a[0]-v[0],a[1]-v[1])/.405);
    c.detail(n=>{
      for(let i=0;i<rings;i++){
        const ring=j=>pp((i+.5+.453*Math.sin(j*Math.PI/5))/rings,.318+.195*Math.cos(j*Math.PI/5));
        for(let j=0;j<10;j++)beam(n,ring(j),ring(j+1),.02,.023,iron);
      }
      const scroll=j=>pp(j/10,1.981+.235*Math.sin(j*Math.PI/10));
      for(let j=0;j<10;j++)beam(n,scroll(j),scroll(j+1),.028,.026,iron);
    });
  }
  for(let j=0;j<=3;j++){
    const a=-w+2*w*j/3;
    post(a,rear);
    if(j)panel([a-2*w/3,rear],[a,rear]);
  }
  for(const u of [-w,w]){
    post(u,front);
    panel([u,rear],[u,front]);
    obstacle(c,f,u-.044,u+.044,rear,front);
  }
  obstacle(c,f,-w,w,rear-.032,rear+.04);
  bench(c,f,0,2.567,-.391,board,true);
  obstacle(c,f,-1.283,1.283,-.642,-.161);
  block(b,f,1.133,1.703,1.641,2.07,rear+.034,rear+.088,tone(chalk,.81));
  c.detail(n=>{
    for(let i=0;i<6;i++)plane(n,f,1.179,1.65,1.692+i*.051,1.708+i*.051,rear+.096,steel);
  });
}
function westShelters(c){
  const windows=new c.b.constructor(),roof=new c.b.constructor();
  arched(c,1535.613,-10.109,windows,roof);
  arched(c,1571.93,10.327,windows,roof);
  for(const [batch,opacity]of [[windows,.184],[roof,.809]]){
    const material=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide});
    c.signs.add(batch.mesh(material));
  }
}
// Older sheet-metal shelter opposite Шибановская, 2Б.
function eastShelter(c){
  const origin=[-1375.749,1336.971],f=wallFrame(origin,[-1374.749,1337.057],c.at(...origin)+.134);
  const b=c.b,w=2.432,blue=paint('#245997'),slate=paint('#727d7d');
  const pad=[[-2.907,-1.375],[2.889,-1.375],[2.861,1.313],[-2.895,1.24]];
  patch(c,f,pad,grey,.134);
  for(let i=0;i<4;i++){
    const a=xy(f,...pad[i]),b=xy(f,...pad[(i+1)%4]);
    const q=(t,h)=>onGrade(c,mix(a,b,t),h);
    for(let j=0;j<4;j++)c.paving.quad(q(j/4,-.05),q((j+1)/4,-.05),q((j+1)/4,.134),q(j/4,.134),steel);
  }
  const apron=[[-1399.314,1330.831],[-1383.361,1331.023],[-1370.527,1325.911],[-1367.221,1333.295],
    [-1369.991,1335.948],[-1378.628,1336.262],[-1387.146,1334.491],[-1397.877,1332.351]];
  drapePolygon(c.paving,c.at,apron,paint('#9d9484'),.059,1.38);
  block(b,f,-w-.117,w+.117,2.339,2.443,-1.253,1.292,blue);
  block(b,f,-w,w,-.08,2.339,-1.092,-1.014,blue);
  plane(b,f,-w,w,-.062,2.336,-.99,slate);
  ribbing(c,f,-w,w,.011,2.339,-.977,slate,.136);
  for(const x of [-w,0,w])block(b,f,x-.038,x+.038,-.12,2.343,-1.017,-.921,steel);
  obstacle(c,f,-w,w,-1.096,-.905);
  for(const x of [-w,w]){
    block(b,f,x-.055,x+.055,-.087,2.349,-1.116,.426,blue);
    const d=x-Math.sign(x)*.061;
    b.quad(f.point(d,-.07,-1.038),f.point(d,-.07,.399),f.point(d,2.33,.399),f.point(d,2.33,-1.038),slate);
    for(const q of [.434,.812,1.138])block(b,f,x-.047,x+.047,-.141,2.35,q-.034,q+.034,blue);
    obstacle(c,f,x-.059,x+.059,-1.112,1.176);
  }
  bench(c,f,0,3.592,-.543,paint('#584634'));
  obstacle(c,f,-1.796,1.796,-.73,-.331);
  block(b,f,1.877,2.132,.059,.682,.411,.734,paint('#ad4727'));
  block(b,f,1.904,2.11,.682,.694,.437,.715,ink);
  c.detail(n=>{
    for(let i=0;i<11;i++){
      const u=-1.66+(i*11%15)*.217,h=1.251+(i%3)*.212;
      plane(n,f,u,u+.159,h,h+.187,-.947,i%2?chalk:zinc);
    }
    plane(n,f,.169,.837,1.476,1.841,-.924,paint('#e5b84e'));
    for(let j=0;j<4;j++)plane(n,f,.21,.792,1.543+.065*j,1.558+.065*j,-.907,ink);
  });
}
function eastStreet(c,atlas){
  eastShelter(c);
  crossing(c,east,790.31,2.934);
  splitLine(c,east,746,787.88,64,64);
  splitLine(c,east,792.44,803.42,32,32);
  backAndFront(c,atlas,east,788.038,4.265,'pedestrian');
  backAndFront(c,atlas,east,792.601,-4.246,'pedestrian');
  // At the top, a left bend marker stands on concrete counterweights.
  const centre=[-1333.746,1274.663],f=wallFrame(centre,[-1333.948,1275.64],c.at(...centre));
  for(const u of [-.934,.934]){
    block(c.b,f,u-.627,u+.625,localAt(c,f,u)-.25,.368,-.411,.399,grey);
    obstacle(c,f,u-.629,u+.627,-.412,.403);
    pipe(c,f,u,0,.359,2.631,.05,zinc);
  }
  block(c.b,f,-1.458,1.458,1.851,2.581,-.066,.048,steel);
  atlas.draw(f,0,1.852,.057,-2.913,.729,'turn');
  crashBarrier(c,volga,-1,[[22,3.993],[46.81,3.766],[79.81,3.86],[115.409,4.207]]);
}

// Each run gives the number of wires and its poles [x, z, direction towards road, style].
const rows=[
  // new lamps, north approach
  [1,[
    [-2243.92,1101.49,211.87,'r'],[-2211.46,1120.31,211.87,'r'],[-2187.1,1138.14,211.86,'r'],
    [-2163.72,1152.61,211.87,'r'],
  ]],
  // new lamps, south approach
  [1,[
    [-2215.64,1139.72,31.87,'r'],[-2186.46,1153.41,31.87,'r'],[-2163.54,1167.72,31.64,'r'],
  ]],
  // Шибановская, north edge
  [2,[
    [-2147.18,1165.17,211.09,'c'],[-2112.54,1185.95,211.09,'c'],[-2079.68,1205.81,211.1,'c'],
    [-2043.67,1225.03,206.53,'t'],[-2011.02,1241.34,206.53,'c'],[-1984.03,1254.82,205.0,'t'],
    [-1951.19,1268.54,201.22,'t'],[-1915.36,1281.51,201.22,'t'],[-1880.09,1287.47,184.99,'t'],
    [-1843.97,1290.63,184.99,'c'],[-1806.12,1293.94,184.99,'t'],[-1772.04,1296.91,184.99,'t'],
    [-1735.61,1299.82,184.46,'t'],[-1698.22,1302.73,184.46,'t'],[-1660.23,1305.7,184.47,'t'],
    [-1621.75,1308.71,184.47,'c'],[-1584.41,1311.62,184.46,'t'],[-1548.93,1314.39,184.46,'t'],
    [-1514.08,1317.11,184.47,'t'],[-1475.72,1320.11,184.46,'c'],[-1439.19,1322.46,180.8,'t'],
    [-1401.2,1323.08,180.8,'tt'],
  ]],
  // Шибановская, south edge
  [4,[
    [-2148.68,1176.2,31.09,'cl'],[-2115.75,1195.26,31.1,'cl'],[-2085.43,1212.5,31.09,'t'],
    [-2057.11,1229.06,26.53,'cl'],[-2026.78,1244.31,26.54,'c'],[-1992.57,1261.39,26.54,'t'],
    [-1958.47,1275.18,21.22,'tl'],[-1924.12,1288.51,21.23,'t'],[-1891.05,1296.25,4.99,'t'],
    [-1854.25,1299.13,5.0,'tl'],[-1820.18,1302.1,5.0,'t'],[-1782.83,1305.71,5.0,'c'],
    [-1744.51,1308.85,4.47,'tl'],[-1710.56,1311.5,4.46,'t'],[-1675.94,1314.2,4.47,'c'],
    [-1639.65,1317.04,4.46,'tl'],[-1604.56,1319.78,4.47,'c'],[-1570.33,1322.45,4.46,'t'],
    [-1534.55,1324.9,4.48,'tl'],[-1504.7,1326.7,4.47,'t'],[-1463.74,1330.17,4.47,'t'],
    [-1427.43,1332.33,0.8,'tl'],[-1392.89,1332.88,0.81,'tlb'],[-1358.56,1322.66,309.63,'tl'],
  ]],
  // Розы Люксембург
  [2,[
    [-2137.7,1327.76,32.6,'tb'],[-2111.0,1290.78,121.58,'t'],[-2093.38,1264.76,121.46,'tl'],
    [-2075.14,1234.56,121.46,'t'],
  ]],
  // Волжская, bend
  [4,[
    [-1311.45,1289.73,18.4,'t'],[-1274.52,1302.02,18.39,'t'],[-1235.35,1314.49,18.4,'t'],
  ]],
];

// r = taller lighting standard, c = concrete, t = timber, l = short lamp.
// A double timber pole has a crossarm near 2Б. A sloping brace anchors the
// end of the shorter run at the post office.
function support(cellAt,atlas,[x,z,heading,type],count){
  const c=cellAt(x,z),b=c.b,y=c.at(x,z),a=heading*Math.PI/180;
  const f=wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],y),p=f.point;
  const tall=type==='r',h=tall?8.632:7.687,wood=type[0]==='t';
  const base=paint('#bab5a7'),timber=paint(Math.round(x+z)%2?'#71604e':'#705949');
  if(wood){
    shell(b,x,z,y-.245,y+h,.123,.079,timber,8);
    block(b,f,-.093,.093,-.11,1.37,.099,.246,base);
    for(const H of [.337,1.181])block(b,f,-.113,.113,H,H+.046,-.123,.256,steel);
  }else{
    beam(b,p(0,-.17),p(0,h),.189,.207,base);
    block(b,f,-.102,.102,-.122,1.135,-.114,.117,trim);
  }
  obstacle(c,f,-.119,.119,-.117,wood?.251:.115);
  if(type==='tb'){
    beam(b,p(0,localAt(c,f,0,-2.103)-.197,-2.103),p(0,6.503,-.061),.173,.194,timber);
    obstacle(c,f,-.108,.108,-2.16,-1.269);
  }
  if(type==='tt'){
    const [s,t]=xy(f,1.34);
    shell(b,s,t,y-.377,y+h-.69,.123,.091,timber,8);
    obstacle(c,f,1.212,1.478,-.127,.127);
    beam(b,p(0,h-1.045,-.927),p(0,h-1.045,1.004),.107,.096,ink);
    beam(b,p(0,h-1.649),p(0,h-1.042,.727),.067,.071,steel);
    for(let j=-3;j<=3;j++)block(b,f,-.033,.037,h-1,h-.902,.275*j-.032,.275*j+.032,chalk);
  }
  if(type==='tlb'){
    const bus=wallFrame([x,z],[x,z-1],y);
    block(b,bus,-.34,.34,2.094,2.984,-.032,.134,steel);
    atlas.draw(bus,0,2.096,.142,.679,.887,'bus');
  }
  if(tall||type.includes('l')){
    const baseH=tall?h-.123:h-1.864,arm=tall?2.516:1.31,rise=tall?1.048:.484;
    const elbow=p(0,baseH+rise*.6,arm*.216),tip=p(0,baseH+rise,arm);
    beam(b,p(0,baseH-.122,.076),elbow,.059,.06,steel);
    beam(b,elbow,tip,.063,.061,steel);
    const shade=mix(elbow,tip,.727),end=p(0,baseH+rise+.047,arm+.153);
    beam(b,shade,end,.22,.127,steel);
    beam(b,[shade[0],shade[1]-.079,shade[2]],[end[0],end[1]-.079,end[2]],.201,.062,chalk);
  }
  const contacts=[];
  for(let i=0;i<count;i++){
    const u=i%2?.218:-.218,H=h-.279-.384*i;
    beam(b,p(0,H-.108),p(0,H-.108,u),.05,.045,steel);
    beam(b,p(0,H-.131,u),p(0,H,u),.073,.083,ink);
    contacts.push(p(0,H,u));
  }
  return contacts;
}
function wire(cellAt,a,b){
  const c=cellAt(a[0],a[2]);
  const span=Math.hypot(a[0]-b[0],a[2]-b[2]),sag=Math.min(.871,span*.0179);
  let prev=a;
  for(let i=1;i<=6;i++){
    const k=i/6,next=mix(a,b,k);
    next[1]-=4*sag*k*(1-k);
    beam(c.b,prev,next,.024,.026,ink);
    prev=next;
  }
}
function streetWires(cellAt,atlas){
  const runs=rows.map(([count,poles])=>{
    const supports=poles.map(p=>support(cellAt,atlas,p,count));
    for(let j=1;j<supports.length;j++)
      for(let i=0;i<count;i++)wire(cellAt,supports[j-1][i],supports[j][i]);
    return supports;
  });
  for(const [a,i,b,j]of [[0,1,1,0],[0,3,1,2],[0,3,2,0],[1,2,3,0],[2,0,3,0],[2,3,3,3],
    [2,8,3,8],[2,13,3,13],[2,18,3,18],[2,21,3,22],[3,3,4,3]])
    wire(cellAt,runs[a][i][0],runs[b][j][0]);
}
export function cityShibanExtras(cellAt){
  const low=cellAt(-2205,1137),high=cellAt(-1376,1337);
  const atlas=southSigns(low.signs,low.b.constructor);
  westStreet(low,atlas);
  westShelters(low);
  eastStreet(high,atlas);
  laneMarkings(cellAt);
  streetWires(cellAt,atlas);
  atlas.finish();
}

// Low scrub beside the drainage ditch, the screen of bushes behind Исток,
// and the birch by the old blue shelter, as seen from the carriageway.
export function cityShibanPrepare(data){
  let j=0;
  const plant=([x,z],h,kind=6)=>data.trees.push([x,z,h,kind,(j++)%6]);
  for(const [start,n,q,height,step]of [
    [1512,11,-12.97,1.13,1.61],[1541.4,17,-13.364,1.474,1.211],
    [1559,22,-10.481,1.37,1.497],[1576.3,21,-8.043,1.353,1.354],
    [1599.1,10,-11.318,2.641,1.186],[1606.42,8,-15.87,2.771,1.047],
    [1510,27,7.973,1.219,1.477],[1536.6,17,12.208,2.019,1.478],
    [1551.75,13,14.832,1.347,1.31],[1582.7,19,11.681,1.021,1.444]
  ])for(let i=0;i<n;i++){
    const u=start+i*step;
    plant(west(u,q+.607*Math.sin(u*5.043)),height*(.894+.254*Math.sin(i*2.38)),i%7===2?5:6);
  }
  plant(west(1608.34,-19.647),9.72,2);
  plant(west(1599.88,-13.18),5.743,0);
  plant(west(1546.532,-17.452),5.883,1);
  plant(west(1552.461,14.237),5.27,0);
  plant([-1376.09,1339.57],11.15,2);
  for(let i=0;i<6;i++)plant([-1386.73+1.163*i,1337.606+.056*i],1.62+.439*Math.sin(i));
  for(const [x,z,h]of [[-1224.9,1897.31,5.4],[-1230.1,1900.39,8.3],[-1208.9,1899.77,4.2],[-1225.8,1913.76,4.96]])
    plant([x,z],h,2);
  for(let i=0;i<7;i++)plant([-1219.84+.918*i,1899.54+.482*Math.sin(i)],1.19+.482*Math.cos(i));
}
