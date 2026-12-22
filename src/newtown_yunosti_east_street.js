// Street furniture at the two separate garage entrances.
import * as THREE from 'three';
import {wallFrame,block,plane} from './architecture.js';
import {beam,shell} from './plant.js';
import {wire} from './plant_power.js';
import {parkedCar} from './newtown_parking_cars.js';
import {paint,metal,zinc,xz} from './newtown_forms.js';
import {strip,grade} from './newtown_yunosti_east_parts.js';

// Colour layout and the tomato cluster from the 2025 panel. Leave out
// phone numbers, addresses, advertisements and illegible lettering.
function poster(c,f,y) {
  if(typeof document==='undefined')return;
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const g=cv.getContext('2d');
  const leaf=(x,z,a,s)=>{
    g.save();g.translate(x,z);g.rotate(a);g.scale(s,s);
    g.fillStyle='#687e48';g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(18,-14,38,-13,54,0);g.bezierCurveTo(38,14,18,13,0,0);g.fill();
    g.strokeStyle='#adc17a';g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.lineTo(49,0);g.stroke();g.restore();
  };
  g.fillStyle='#e6e2cd';g.fillRect(0,0,512,256);
  g.fillStyle='#344931';g.fillRect(0,0,306,195);
  for(let i=0;i<34;i++)leaf(31+((i*37)%201),14+((i*67)%156),Math.sin(i*4)*3,.55+(i%7)*.118);
  g.strokeStyle='#748346';g.lineWidth=5;
  g.beginPath();g.moveTo(78,-2);g.bezierCurveTo(106,52,80,142,201,186);g.stroke();
  for(const [x,v,r] of [[84,43,34],[151,82,33],[65,111,31],[128,144,31],[211,156,26]]){
    const red=g.createRadialGradient(x-r*.41,v-r*.42,1,x,v,r);
    red.addColorStop(0,'#ffad66');red.addColorStop(.35,'#dd5234');red.addColorStop(1,'#892d24');
    g.fillStyle=red;g.beginPath();g.arc(x,v,r,0,2*Math.PI);g.fill();
    for(const t of [-.57,.29,1.8,2.74])leaf(x-3,v-r*.64,t,.35);
  }
  g.fillStyle='#ca6135';g.fillRect(306,0,206,256);
  g.fillStyle='#f5e9c8';g.fillRect(319,14,85,51);
  for(let i=0;i<7;i++)leaf(355,40,i*.87,.35);
  g.strokeStyle='#edd2a9';g.lineWidth=2.1;
  g.beginPath();g.moveTo(324,218);g.lineTo(324,154);g.quadraticCurveTo(411,55,493,154);
  g.lineTo(493,218);g.closePath();g.stroke();
  for(let i=0;i<5;i++){
    const x=337+i*33;
    g.beginPath();g.moveTo(x,214);g.lineTo(x,170);g.stroke();
    leaf(x,184,-.67,.36);leaf(x,204,-2.52,.38);
  }
  // Long poster borders remain legible after mipmapping.
  for(const [x,k] of [[0,79],[87,64],[159,73],[240,65]]){
    g.fillStyle='#b44c36';g.fillRect(x,214,k,5);
    g.fillStyle='#536b40';g.fillRect(x,229,k,4);
  }
  const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(4.79,2.392),new THREE.MeshLambertMaterial({map}));
  mesh.name='Юности · щит за остановкой';mesh.position.set(...f.point(0,y,.154));
  mesh.rotation.y=Math.atan2(f.nx,f.nz);c.signs.add(mesh);
}

function board(c,x,z,az,twin) {
  const a=az*Math.PI/180,y=c.at(x,z),f=wallFrame([x,z],[x-Math.cos(a),z+Math.sin(a)],y);
  const w=twin?2.452:3.006,h=twin?1.466:2.326,t=h+w;
  const posts=twin?[-1.47,1.47]:[0], b=c.b;
  for(const u of posts){
    const low=grade(c,f,u),d=twin ? .063 : .145,width=twin ? .256 : .783;
    block(b,f,u-width,u+width,low-.417,low+.135,-width*.95,width*.95,paint('#999181'));
    block(b,f,u-1.6*d,u+1.6*d,low+.136,low+.18,-1.6*d,1.6*d,metal);
    block(b,f,u-d,u+d,low+.18,h+.043,-d,d,zinc);
    if(!twin)for(const s of [-1,1])beam(b,f.point(u,s*.05+1.36),f.point(u+s*1.234,h-.113),.09,.121,metal);
    c.collision.insert([[[u-d,-d],[u+d,-d],[u+d,d],[u-d,d]].map(([v,g])=>xz(f.point(v,0,g)))]);
  }
  block(b,f,-w,w,h,t,-.153,.113,metal);
  plane(b,f,-w+.049,w-.049,h+.049,t-.049,-.167,paint(twin?'#a7a598':'#828580'));
  for(let k=-2;k<=2;k++)block(b,f,w*k*.32-.026,w*k*.32+.026,h,t,-.192,-.132,zinc);
  for(const l of [h+.225,t-.228])block(b,f,-w,w,l-.038,l+.038,-.213,-.149,zinc);
  if(twin)poster(c,f,(h+t)/2);
  else{
    plane(b,f,-w+.073,w-.073,h+.073,t-.073,.141,paint('#5c7186'));
    plane(b,f,-w+.073,w-.073,h+.073,h+.418,.156,paint('#ad4434'));
  }
}

// Timber posts at the ends of the rows and a braced post along the bend.
// This low-voltage run stays inside the cooperative.
function utilityLines(c) {
  const poles=[[459.04,1883.92],[448.49,1890.32],[479.44,1924.52]], b=c.b;
  let prev;
  for(const [x,z] of poles){
    const y=c.at(x,z),wood=paint('#594739');
    shell(b,x,z,y-.241,y+6.452,.119,.089,wood,8);
    if(x>470)beam(b,[x,y+.335,z],[x-.731,y+6.321,z-.669],.12,.12,wood);
    for(let j=0;j<3;j++){
      const a=[x,y+6.247-j*.267,z];
      beam(b,a,[x+.216,a[1],z],.055,.055,metal);
      a[0]+=.2;
      if(prev)wire(b,[prev[0]+.2,prev[1]-j*.267,prev[2]],a,x>470 ? .732 : .28,.027);
    }
    prev=[x,y+6.247,z];
  }
}

export function eastStreet(c,trees) {
  utilityLines(c);
  board(c,428.75,1848.29,151,false);
  board(c,460.08,1958.43,290,true);
  // Descent from the south end of the shelter to the cobbled lane.
  strip(c,[
    [[451.167,1956.869],[451.59,1958.692]],
    [[461.042,1952.283],[461.895,1953.624]],
    [[482.22,1937.986],[483.19,1939.241]]
  ],'#b1aca0',.094);
  // Two parked vehicles inside the yard. Occupied stalls are estimates,
  // with enough room on either side for the service road and the doors.
  for(const spec of [[509.18,1955.77,348,'vaz2109','#774034'],[510.68,1961.47,167,'compact','#d6d4c7']]){
    parkedCar(c,spec,(x,z)=>c.at(x,z)+.056);
  }
  const white=paint('#dad7c9');
  for(const [x,z,h,kind] of trees)if(h>3){
    const y=c.at(x,z), r=(kind===2 ? .0112 : .0153)*h;
    shell(c.b,x,z,y-.12,y+.893,r*1.039,r,white,8);
  }
}
