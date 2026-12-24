// One small atlas for road plates, shelter name strips and the graphics painted
// on the 2025 canopies. No map-service imagery is embedded in the scene.
import * as THREE from 'three';
import {paint} from './newtown_forms.js';
import {steel,iron,grade,ground,turn} from './newtown_stops_kit.js';
import {beam} from './plant.js';

const yellow='#e0e341',paper='#f7f5ea',black='#20232a',blue='#1958a7',red='#cd372b';
function artwork(c,k){
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
  const path=(t,...p)=>{
    c.fillStyle=t;c.beginPath();
    for(let i=0;i<p.length;i+=2){if(i)c.lineTo(p[i],p[i+1]);else c.moveTo(p[i],p[i+1]);}
    c.closePath();c.fill();
  };
  const circle=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
  function word(s,x,y,size,ink,width=88){
    c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
    c.fillText(s,x,y,width);
  }
  function walking(x,y,s,col,reverse=false){
    c.save();c.translate(x,y);c.scale(reverse?-s:s,s);
    circle(0,-16,4.5,col);
    path(col,-2,-11,9,-5,13,5,9,6,6,-1,4,3,9,11,16,17,12,21,0,9,-7,20,-12,19,-5,5,-2,-3,-13,4,-15,1);
    c.restore();
  }
  if(k==='roundBack')circle(50,50,49,'#707976');
  else if(k==='curveBack')path('#707976',50,2,99,95,1,95);
  else if(k==='bend'){
    path(red,50,2,99,95,1,95);path(paper,50,17,87,87,13,87);
    c.lineWidth=9;c.strokeStyle=black;c.beginPath();c.moveTo(43,78);c.lineTo(43,70);
    c.bezierCurveTo(43,61,59,63,59,52);c.lineTo(59,44);c.stroke();
  }else if(k==='passing'){
    circle(50,50,50,paper);circle(50,50,48,red);circle(50,50,40,paper);
    for(const [x,t]of [[20,red],[53,black]]){
      rect(x,45,27,15,t);rect(x+4,37,19,9,t);
      for(const u of [3,18])rect(x+u,59,6,5,t);
      rect(x+6,39,15,6,paper);
    }
  }
  else if(k==='diamondBack')path('#707976',50,0,100,50,50,100,0,50);
  else if(k==='triangleBack')path('#707976',1,5,99,5,50,98);
  else if(k==='cross'||k==='reverse'){
    rect(0,0,100,100,yellow);rect(9,9,82,82,paper);rect(12,12,76,76,blue);
    path(paper,50,17,84,81,16,81);
    for(let i=0;i<5;i++)rect(25+i*10.7,72,7.8,4,black);
    walking(50,53,.87,black,k==='reverse');
  }else if(k==='bus'){
    rect(0,0,100,100,paper);rect(3,2,94,96,blue);rect(9,7,82,53,paper);
    rect(17,23,66,22,black);rect(28,19,43,6,black);
    for(let i=0;i<5;i++)rect(20+i*12.5,25,10,10,paper);
    for(const x of [30,69])circle(x,45,5,black);
  }else if(k==='children'){
    rect(0,0,100,100,yellow);
    path(red,50,7,96,90,4,90);path(paper,50,21,84,83,16,83);
    walking(47,55,.83,black,true);walking(60,64,.58,black,true);
  }else if(k==='arrow'||k==='P'){
    rect(0,0,100,100,paper);rect(3,3,94,94,blue);
    if(k==='P')word('P',50,54,82,paper);
    else path(paper,50,11,82,44,64,44,64,86,36,86,36,44,18,44);
  }else if(k==='yield'){
    path(paper,1,5,99,5,50,98);path(red,4,7,96,7,50,95);path(paper,17,15,83,15,50,79);
  }else if(k==='priority'){
    path(paper,50,0,100,50,50,100,0,50);path('#f4b824',50,11,89,50,50,89,11,50);
  }else if(k==='give'){
    rect(0,0,100,100,paper);rect(4,4,92,92,blue);
    path(paper,57,11,79,37,64,37,64,90,50,90,50,37,36,37);
    path(red,30,51,43,35,33,35,33,8,26,8,26,35,16,35);
  }else if(k==='20'||k==='40'){
    circle(50,50,50,paper);circle(50,50,48,red);circle(50,50,40,paper);word(k,50,54,55,black,70);
  }else if(k==='hump'){
    rect(0,0,100,100,paper);rect(3,3,94,94,blue);
    path(paper,50,9,92,89,8,89);path(black,21,78,32,78,38,67,48,59,56,59,66,66,70,78,78,78,78,82,21,82);
  }else if(k==='go'||k==='wait'){
    rect(0,0,100,100,'#1a2726');circle(50,50,42,'#19201d');
    if(k==='go')walking(49,51,1.41,'#94f8b6',true);
    else{
      circle(50,29,8,'#ff6353');
      for(const x of [42,52])rect(x,63,6,17,'#ff6353');
      rect(42,39,16,26,'#ff6353');rect(37,40,26,18,'#ff6353');
    }
  }else if(k==='poster'){
    rect(0,0,100,100,'#e9e6dc');
    path('#e7a521',7,82,60,97,88,73,63,68);path('#aa3332',34,85,62,81,74,92,59,95);
    path('#2394c7',15,54,51,42,88,53,88,83,54,68,30,65);
    path('#dabb30',17,36,60,43,35,47);path('#c13730',18,28,46,23,41,37);
    word('Чусовой',47,57,12,'#b42a2c',76);word('это сила!',52,69,9,'#9a2e27',65);
  }else if(k==='town'){
    // New illustration in the colours of the mural at Ветеран. Avoid
    // reproducing transient commercial or campaign posters.
    rect(0,0,100,100,'#8ab8d6');
    circle(73,23,13,'#f6df99');
    path('#426c84',0,40,18,19,27,34,43,30,66,49,85,28,100,45,100,90,0,90);
    path('#284f52',0,70,31,33,34,54,48,48,60,57,80,42,100,48,100,95,0,95);
    path('#dde6e5',0,80,17,71,55,69,74,64,100,73,100,100,0,100);
    path('#4e92b7',0,83,31,75,63,80,72,70,100,76,100,100,0,100);
    path('#e7c264',0,46,100,40,100,56,0,64);
    word('ЧУСОВОЙ',50,52,14,'#ae3d2a',86);
  }else if(k==='entry'){
    circle(50,50,49,paper);circle(50,50,47,red);rect(16,41,68,18,paper);
  }else if(k==='notice'||k==='notice2'){
    rect(0,0,100,100,'#888d88');
    const shades=['#e2cf76','#e1d8c7','#dedbd2','#d0be90','#eae6d9','#c9c2b4'];
    for(let i=0;i<12;i++){
      const x=3+(i%3)*31.8,y=3+Math.floor(i/3)*23.5,j=(i+(k==='notice'?0:4))%6;
      rect(x,y,29,22,shades[j]);rect(x+2,y+2,25,4,j%2?black:'#af3b2a');
      for(let n=0;n<5;n++)rect(x+3,y+8+2.5*n,17+(n+i)%6,.8,'#545053');
    }
  }else{
    const strip=k.startsWith('name:'),school=k.startsWith('Школа');
    rect(0,0,100,100,strip?'#d2512a':paper);
    word(strip?k.slice(5):k,50,54,strip?59:school?53:71,school?'#24624b':black,88);
  }
}
export function streetBoards(c){
  const page=document.createElement('canvas'),ctx=page.getContext('2d');
  const Triangles=c.b.constructor,plates=new Triangles(),cache=new Map(),white=paint('#ffffff');
  const w=1024;
  page.width=page.height=w;
  let square=0,strip=0;
  function texture(k){
    if(cache.has(k))return cache.get(k);
    // A long name on a 15 cm fascia needs considerably more horizontal
    // texels than a square crossing sign. Allow the lettering its own rows.
    const long=k.startsWith('name:')||k.startsWith('Школа')||k==='ЮБИЛЕЙНАЯ';
    // Four rows of paired nameplates fit below the six rows of road signs.
    const i=long?strip++:square++,sx=long?512:128,sy=long?64:128;
    const x=i%(w/sx)*sx,y=(long?768:0)+Math.floor(i*sx/w)*sy;
    if(y+sy>(long?w:768))throw Error('Новый город. Слишком много указателей на листе');
    ctx.save();ctx.translate(x+3,y+3);ctx.scale((sx-6)/100,(sy-6)/100);artwork(ctx,k);ctx.restore();
    const a=(x+4)/w,b=(x+sx-4)/w,l=1-(y+sy-4)/w,t=1-(y+4)/w,uv=[[a,l],[b,l],[b,t],[a,t]];
    cache.set(k,uv);
    return uv;
  }
  const sign=(f,u,h,d,k,w,hgt)=>{
    const v=u-w/2,r=u+w/2,y=h-hgt/2,t=h+hgt/2;
    plates.quad(f.point(r,y,d),f.point(v,y,d),f.point(v,t,d),f.point(r,t,d),white,texture(k));
  };
  return {sign,finish(){
    const map=new THREE.CanvasTexture(page);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    const mesh=plates.mesh(new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.5}));
    mesh.name='Новый город · дорожные знаки и таблички павильонов';
    c.signs.add(mesh);
  }};
}

export function post(c,f,u,d,s,sign,k,w=.84,h=.84,at=2.73){
  const y=ground(c,f,u,d),a=turn(f,u,d,s,y);
  beam(c.b,grade(c,f,u,d,-.12),a.point(0,at+.04),.063,.067,steel);
  beam(c.b,a.point(0,.075),a.point(0,.24),.116,.114,iron);
  plate(c,a,0,at,sign,k,w,h);
  if(k==='bus')plate(c,turn(f,u,d,-s,y),0,at,sign,k,w,h);
  return a;
}
export function plate(c,a,u,y,sign,k,w=.84,h=.84){
  // The rear is zinc. Only round and triangular plates have a cut-out outline.
  if(!['priority','yield','20','40','entry','bend','passing'].includes(k)){
    beam(c.b,a.point(u-w/2,y,.058),a.point(u+w/2,y,.058),.038,h,steel);
  }else{
    const shape=k==='bend'?'curveBack':k==='priority'?'diamondBack':k==='yield'?'triangleBack':'roundBack';
    sign(a,u,y,.062,shape,w,h);
    beam(c.b,a.point(u,y,0),a.point(u,y,.056),.045,.046,steel);
  }
  sign(a,u,y,.084,k,w,h);
}
