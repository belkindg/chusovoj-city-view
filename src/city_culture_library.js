// Космонавтов, 7. Аптечное окно со стороны улицы, детская площадка
// Ляминской библиотеки со стороны двора пятиэтажного дома.
import * as THREE from 'three';
import { block, plane, renderSign } from './architecture.js';
import { beam } from './plant.js';
import { paint, frames, surface, light, trim, metal, plaque, flat, tone, glass } from './newtown_forms.js';
import { barrier, bench, door, flight, frame, flower, ground, paving, position } from './city_culture_forms.js';

const cream=paint('#f6f3ea'),green=paint('#286043'),burgundy=paint('#662f33');
const steel=paint('#565658'),charcoal=paint('#272526');
const Y=4.68,entrance=9.79;
export function branchLibrary(c,ring){
  const fs=frames(ring,Y),[closed,side,f,g,e]=fs,b=c.b;
  const mint='#d5ebe2',tan='#dfcaae';
  surface(c.stone,closed,0,closed.length,-.31,3.55,0,'#b9ada0');
  surface(c.brick,side,0,side.length,-.31,3.55,0,tan);
  surface(c.brick,f,0,4.026,-.47,3.55,0,tan);
  surface(c.plaster,f,4.026,f.length,-.47,3.55,0,mint);
  surface(c.plaster,g,0,g.length,-.31,4.14,0,mint);
  surface(c.stone,e,16.95,e.length,-.31,3.55,0,'#bfb4a3');
  surface(c.plaster,e,0,16.95,-.31,4.14,0,mint);
  surface(c.stone,e,0,e.length,.159,.534,.022,'#a19481');
  // The shallow brown metal addition stops at the pharmacy fascia.
  const upper=[position(f,6.48,0),ring[3],ring[4],position(e,16.96,0)];
  flat(c,[ring[0],ring[1],ring[2],upper[0],upper[3]],Y,3.51,'#939390','#abb3ad',.065);
  flat(c,upper,Y,4.34,'#939fa5','#725653',.068);
  for(const [j,s] of frames(upper,Y).entries()){
    const k=j===2?'#2f5759':'#87594f';
    surface(c.plaster,s,0,s.length,j===2?4.08:3.226,4.34,.008,k);
    c.detail(n=>{
      for(let u=.09;u<s.length;u+=.122)plane(n,s,u,u+.034,j===2?4.097:3.297,4.337,.048,tone(k,.78));
    });
  }
  for(const s of [g,e])block(b,s,-.096,s===e?16.986:s.length+.036,4.091,4.414,-.061,.145,paint('#365856'));
  block(b,f,0,.587,-.071,3.58,0,.37,paint(tan));
  block(b,f,6.413,f.length+.065,2.443,3.306,-.023,.226,paint('#a3a4a1'));
  for(const h of [2.493,2.747,3.016,3.261])block(b,f,6.43,f.length+.076,h,h+.058,.22,.266,paint('#767b78'));
  for(const u of [6.551,10.68,15.85,20.101])block(b,f,u-.033,u+.033,2.461,3.328,.235,.319,metal);
  for(const [u,w,n]of [[2.01,2.164,3],[7.872,2.536,3],[15.654,5.61,6]]){
    light(c,f,u,1.148,w,1.262,n,n===3?2:1,cream);
    windowBars(c,f,u,1.167,w,1.23,n,u>4);
  }
  door(c,f,4.732,.144,1.36,2.228,'#807368',0,true);
  door(c,f,10.459,.183,.966,2.186,'#337545');
  flight(c,f,3.905,5.577,.756,.14,1);
  flight(c,f,9.845,11.083,.555,.173,1);
  paving(c,f,3.15,20.261,0,8.48,'#aa9e87');
  paving(c,f,1.33,3.15,1.574,8.51,'#a49a85');
  pharmacySign(c,f);
  // The old south wall of the extension abuts the residential block.
  for(const u of [1.721,4.583]){
    const p=side.point;
    beam(b,p(u,2.634,.024),p(u+.234,2.91,.388),.084,.09,metal);
    c.detail(n=>{
      for(let j=0;j<14;j++){
        const q=t=>p(u+.237+.297*Math.cos(t*.449),2.91+.32*Math.sin(t*.449),.368+.094*Math.cos(t*.449));
        n.face(q(j),q(j+1),p(u+.237,2.91,.501),cream);
      }
    });
  }
  for(const u of [3.31,7.33,11.32])light(c,g,u,1.414,2.11,1.792,2,3,cream,.013,true);
  libraryCourt(c,e);
}

function windowBars(c,f,u,h,w,t,panes,fan){
  c.detail(b=>{
    const groups=panes===6?2:1;
    for(let j=0;j<groups;j++){
      const l=u-w/2+j*w/groups+.046,r=l+w/groups-.092,y=h+.048,z=h+t-.048;
      if(fan){
        const q=(a,k)=>f.point(a,k,.131);
        for(const s of [l,r])for(let m=1;m<6;m++)beam(b,q(s,y),q(s===l?s+m*(r-l)/10:s-m*(r-l)/10,z),.013,.014,trim);
      }else{
        for(let i=0;i<9;i++){
          const a=l+(r-l)*(i+.5)/9;
          const p=(x,k)=>f.point(a+x,k,.128);
          for(const sign of [-1,1]){
            beam(b,p(.083*sign,y),p(-.083*sign,(z+y)/2),.014,.014,trim);
            beam(b,p(-.083*sign,(z+y)/2),p(.083*sign,z),.014,.014,trim);
          }
        }
      }
    }
  });
}

function pharmacySign(c,f){
  const b=c.b,red=paint('#cb4b49'),k='#429454';
  block(b,f,.587,6.468,2.439,3.416,.017,.329,cream);
  plane(b,f,.607,6.445,2.718,3.359,.342,paint(k));
  renderSign(c.signs,f,3.143,3.041,.354,'АПТЕКА',2.593,.615,k,'#ffffff','street');
  renderSign(c.signs,f,3.101,2.576,.351,'ПЕРМФАРМАЦИЯ',2.792,.236,'#f6f3ea','#7b3f42','street');
  const u=4.667;
  for(const [w,h,d,k]of [[.626,.447,.36,cream],[.447,.63,.36,cream],[.499,.191,.386,red],[.191,.491,.39,red]]){
    plane(b,f,u-w/2,u+w/2,3.031-h*.5,3.031+h*.5,d,k);
  }
}

function libraryCourt(c,f){
  const b=c.b,y=.666,u=entrance;
  paving(c,f,-.27,19.793,.513,11.192,'#baa98e',.055);
  paving(c,f,6.65,16.277,11.192,13.958,'#ae9f8b',.051);
  for(const [a,w]of [[1.809,2.41],[5.061,2.43],[7.282,1.263],[12.168,2.413],[15.911,1.283],[17.976,1.239]]){
    light(c,f,a,1.521,w,1.766,w>2?2:1,Math.floor(a),cream,.025);
    const l=a-w*.5+.068,r=a+w*.5-.068;
    plane(b,f,w>2?a:l,r,2.703,2.768,.145,cream);
    if(a>15)windowBars(c,f,a,1.548,w,1.731,1,false);
  }
  block(b,f,.012,19.663,.08,y,-.046,.759,paint('#aba294'));
  c.collision.flight(f,.012,19.663,.759,.3,y,0,1);
  const s=frame(f,u-.805,.759,u+.804,.759);
  const h=ground(c,s,.805,.419)+.136;
  block(b,s,0,s.length,.125,h,0,.414,paint('#b7a895'));
  c.collision.flight(s,0,s.length,.414,.3,h,0,1);
  door(c,f,u,y,1.099,2.165,'#4d3b31');
  paintedDoor(c,f,u,y);
  archedHood(c,f,u,3.063);
  plaque(c,f,8.34,2.442,.103,'БИБЛИОТЕКА',.653,.267,'#923d42');
  streetShelf(c,f,14.393);
  for(const j of [-1,1])block(b,f,8.228+j*.18-.02,8.228+j*.18+.02,y,y+.634,.551,.593,charcoal);
  block(b,f,8.032,8.429,y+.169,y+.622,.34,.651,charcoal);
  const colors=['#418957','#dd9044','#488cab','#bc5d54'];
  bench(c,f,16.7,1.291,1.971,colors);
  bench(c,frame(f,17.938,4.367,17.938,1.497),1.436,0,2.607,colors);
  readingSign(c,f,12.884,4.866);
  for(const a of [10.891,15.181])flowerStand(c,f,a,4.884);
  alphabet(c,f);
  bicycle(c,f,7.042);
  // Asphalt wraps around the north end of the attached building.
  paving(c,f,-3.27,-.274,-14.9,6.205,'#af9f8a',.048);
  paving(c,f,-.279,.049,-14.901,.523,'#af9f8a',.048);
}

function streetShelf(c,f,u){
  const b=c.b,p=f.point,k=paint('#235032');
  block(b,f,u-.484,u+.484,1.539,2.146,.01,.401,k);
  for(const j of [-1,0,1]){
    const a=u+j*.304;
    for(const y of [1.607,1.863])plane(b,f,a-.122,a+.122,y,y+.206,.414,glass[0]);
  }
  b.face(p(u-.581,2.147,.419),p(u+.581,2.147,.419),p(u,2.467,.419),k);
  for(const q of [-1,1]){
    const a=u+q*.595;
    b.quad(p(a,2.142,.488),p(a,2.142),p(u,2.492),p(u,2.492,.488),green);
    beam(b,p(u+.415*q,1.357),p(u+.415*q,1.547,.344),.026,.036,metal);
  }
  renderSign(c.signs,f,u,2.263,.442,'УЛИЧНАЯ',.429,.106,'#235032','#faf4e7','street');
  renderSign(c.signs,f,u,2.153,.442,'БИБЛИОТЕКА',.675,.115,'#235032','#faf4e7','street');
}

function archedHood(c,f,u,y){
  const p=(i,d)=>f.point(u+Math.cos(i*Math.PI/15)*.898,y+.488*Math.sin(i*Math.PI/15),d);
  for(let i=0;i<15;i++){
    c.b.quad(p(i,0),p(i,1.167),p(i+1,1.167),p(i+1,0),charcoal);
    beam(c.b,p(i,1.167),p(i+1,1.167),.053,.034,charcoal);
  }
  c.detail(n=>{
    for(const q of [0,15]){
      const a=u+(q?.898:-.898);
      beam(n,f.point(a,y-.927,.046),f.point(a,y,1.108),.037,.028,charcoal);
      for(const k of [.294,.739]){
        const point=j=>f.point(a,y-.139+.102*Math.sin(j),k+.111*Math.cos(j));
        for(let j=0;j<10;j++)beam(n,point(j*.628),point(j*.628+.628),.021,.022,charcoal);
      }
    }
    block(n,f,u-.064,u+.064,y-.128,y,-.015,.154,metal);
  });
}

// The small entrance painting and court markings are drawn locally. The
// street photographs remain outside the game and supply proportions only.
function drawing(c,f,u,y,d,width,height,w,h,draw,horizontal=false){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const geometry=new THREE.PlaneGeometry(width,height,horizontal?6:1,horizontal?5:1);
  if(horizontal){
    const p=geometry.attributes.position;
    for(let j=0;j<p.count;j++)p.setZ(j,ground(c,f,u-p.getX(j),d-p.getY(j))+.073-y);
  }
  const mesh=new THREE.Mesh(geometry,
    new THREE.MeshLambertMaterial({map,transparent:true,alphaTest:.22,side:THREE.DoubleSide}));
  mesh.position.set(...f.point(u,y,d));
  mesh.rotation.y=Math.atan2(f.nx,f.nz);
  if(horizontal)mesh.rotateX(-Math.PI/2);
  c.signs.add(mesh);
}
function paintedDoor(c,f,u,y){
  drawing(c,f,u,y+1.083,.098,1.089,2.147,192,384,g=>{
    const disc=(x,y,r,k)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=k;g.fill();};
    g.fillStyle='#362521';g.fillRect(0,0,192,384);
    const colors=['#9b394c','#49834d','#c6914e','#47789a','#894a7c'];
    for(let j=0;j<14;j++){
      const v=18+j*24,l=17+8*Math.sin(j*1.8);
      g.fillStyle=colors[j%5];g.fillRect(l,v,144,19);
      g.fillStyle='#e6dcc0';g.fillRect(89,v+3,72,13);
      g.fillStyle='#473229';g.fillRect(l+11,v+2,4,15);g.fillRect(l+16,v+2,3,15);
    }
    for(const [x,z,k] of [[119,56,'#a53a40'],[90,264,'#553731']]){
      disc(x,z,32,k);disc(x,z+8,23,'#c78d62');
      for(const a of [-8,8])disc(x+a,z+5,3,'#352a27');
      g.fillStyle='#cc494c';g.fillRect(x-5,z+15,10,3);
      g.fillStyle='#dfdfc7';g.fillRect(x-36,z+36,72,18);
      disc(x-29,z+38,7,'#c78d62');disc(x+29,z+38,7,'#c78d62');
    }
    g.fillStyle='#e5d9ba';g.fillRect(23,341,140,27);
  });
}

function readingSign(c,f,u,d){
  const b=c.b,y=ground(c,f,u,d)+.081;
  block(b,f,u-.643,u+.649,y-.139,y+.19,d-.247,d+.249,cream);
  barrier(c,f,u-1.39,u+.709,d-.23,d+.24);
  // Local positive u points to the left of an onlooker.
  for(const [angle,len,title] of [[Math.PI/4,2.035,'Ч И Т А Т Ь'],[-Math.PI/4,.714,'Я']]){
    const flip=title==='Я',a=Math.cos(angle),s=Math.sin(angle);
    const panel={point:(x,h,q)=>f.point(u+x*a+h*s,y+.419-x*s+h*a,d+q)};
    const l=flip?-.235:-len,r=flip?len:.241;
    block(b,panel,l,r,-.229,.229,-.081,.081,cream);
    const mid=(flip?1:-1)*(len/2+.026),q=panel.point(mid,0,.097);
    const mesh=renderSign(c.signs,f,u,q[1]-Y,d+.102,title,flip?.391:len-.087,.443,'#f6f3ea','#292422',flip?true:'street');
    mesh.position.set(...q);mesh.rotateZ(Math.PI/4);
  }
  const heart=paint('#cf2635');
  const q=t=>{
    const a=t*Math.PI/14;
    return f.point(u+.145+.026*16*Math.sin(a)**3,y+1.264+.026*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),d+.119);
  };
  for(let i=0;i<28;i++)b.face(q(i),q(i+1),f.point(u+.145,y+1.264,d+.119),heart);
}

function flowerStand(c,f,u,d){
  const y=ground(c,f,u,d)+.055,b=c.b,p=f.point;
  block(b,f,u-.36,u+.36,y-.057,y+.106,d-.318,d+.319,cream);
  block(b,f,u-.315,u+.315,y+.088,y+.127,d-.276,d+.276,paint('#6d5c42'));
  block(b,f,u-.06,u+.06,y+.11,y+2.019,d-.06,d+.06,cream);
  barrier(c,f,u-.371,u+.371,d-.32,d+.32);
  for(const [j,h] of [[-1,.865],[1,1.022],[-1,1.55],[1,1.679],[0,2.065]]){
    const a=u+j*.487;
    if(j)beam(b,p(u,y+h-.062,d),p(a,y+h-.059,d),.033,.034,cream);
    for(let i=0;i<8;i++){
      const q=(k,r,v)=>p(a+r*Math.cos(k*.7854),y+h+v,d+r*Math.sin(k*.7854));
      b.quad(q(i,.094,-.06),q(i+1,.094,-.06),q(i+1,.142,.094),q(i,.142,.094),j?burgundy:cream);
    }
    c.detail(n=>flower(n,f,a,y+h+.036,d,j?.621:1.122,Math.round(h*4)));
  }
  c.detail(n=>flower(n,f,u,y+.131,d,1.21,3));
}

function alphabet(c,f){
  const y=ground(c,f,13.2,2.827)+.131;
  drawing(c,f,13.27,y,2.827,2.78,2.54,336,300,g=>{
    const letters='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
    const inks=['#688e59','#af6249','#bb8b45','#a74e63'];
    g.strokeStyle='#4793a5';g.lineWidth=3;
    g.textAlign='center';g.textBaseline='middle';g.font='bold 39px Segoe UI';
    for(let j=0;j<30;j++){
      const x=j%6*56,z=Math.floor(j/6)*60;
      g.strokeRect(x,z,56,60);
      g.fillStyle=inks[(j*3)%4];g.fillText(letters[j],x+28,z+31);
    }
  },true);
  for(let i=0;i<12;i++){
    const d=1.542+i*.353;
    for(let j=0;j<2;j++){
      const a=entrance-.301-j*.452+(i%2)*.148;
      const p=(u,q)=>f.point(u,ground(c,f,u,q)+.071,q);
      c.paving.quad(p(a-.045,d),p(a+.068,d),p(a+.091,d+.169),p(a-.081,d+.169),j?paint('#ad6060'):paint('#567a9c'));
    }
  }
}

function bicycle(c,f,u){
  const y=ground(c,f,u,1.41)+.073,p=(a,h,q=1.412)=>f.point(u+a,y+h,q);
  const blue=paint('#3779a6');
  barrier(c,f,u-.852,u+.852,1.267,1.568);
  c.detail(b=>{
    for(const x of [-.534,.534]){
      const q=j=>p(x+.329*Math.cos(j*Math.PI/9),.334+.329*Math.sin(j*Math.PI/9));
      for(let j=0;j<18;j++){
        beam(b,q(j),q(j+1),.045,.041,charcoal);
        if(j%2===0)beam(b,q(j),p(x,.334),.009,.009,metal);
      }
    }
    for(const [a,h,l,t]of [[-.534,.334,0,.327],[0,.327,.198,.829],[.198,.829,.534,.334],[.534,.334,0,.327],[-.354,.795,.198,.799],[-.534,.334,-.258,.979],[.198,.824,.224,.915]]){
      beam(b,p(a,h),p(l,t),.043,.047,steel);
    }
    beam(b,p(-.264,.989,1.165),p(-.264,.989,1.621),.029,.029,charcoal);
    block(b,f,u+.112,u+.339,y+.88,y+.964,1.33,1.51,blue);
  });
}
