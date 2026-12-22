// Рисунок плитки и обоймы светильников на площади перед «Сатурном».
// Положение приборов, газонов, полос и контур мощения из municipal.json.
import * as T from 'three';
import {drapePolygon} from './works.js';
import {beam,shell,disc} from './plant.js';
import {paint} from './newtown_forms.js';

function paving() {
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  if(typeof document==='undefined'){m.color.set('#c3b98f');return m;}
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=256;
  const g=sheet.getContext('2d');
  g.fillStyle='#938c76';
  g.fillRect(0,0,256,256);
  for(let i=0;i<16;i++)for(let j=0;j<=8;j++){
    const x=j*32-16*(i%2),y=i*16;
    const k=7*Math.sin(357*i+241*(j%8)) | 0;
    g.fillStyle='#d4cdac';
    g.fillRect(x+.53,y+.54,31.37,15.27);
    g.fillStyle='rgb('+(191+k)+','+(179+k)+','+(146+k)+')';
    g.fillRect(x+1,y+1,30.84,14.8);
  }
  const img=g.getImageData(0,0,256,256);
  let r=37;
  for(let i=0;i<img.data.length;i+=4) {
    r=(r*16807)%2147483647;
    const k=r%17-8;
    for(let j=0;j<3;j++)img.data[i+j]+=k;
  }
  g.putImageData(img,0,0);
  m.map=new T.CanvasTexture(sheet);
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping;
  m.map.colorSpace=T.SRGBColorSpace;
  m.map.anisotropy=4;
  return m;
}

function lamp(c,x,z){
  const b=c.b,y=c.at(x,z),steel=paint('#636c6c'),zinc=paint('#888e89'),light=paint('#efebce');
  shell(b,x,z,y,y+.34,.162,.145,steel,10);
  shell(b,x,z,y+.34,y+6.78,.096,.054,zinc,10);
  shell(b,x,z,y+5.02,y+5.21,.516,.438,steel,18);
  disc(b,x,z,y+5.21,.438,zinc,18);
  disc(b,x,z,y+5.02,.511,light,18);
  for(const s of [-1,1]){
    const p=(u,h)=>[x+s*u*.968,y+h,z-s*u*.251];
    beam(b,p(0,5.36),p(.784,5.36),.05,.05,steel);
    beam(b,p(.03,5.10),p(.657,5.36),.025,.026,steel);
    beam(b,p(.687,5.27),p(.884,5.27),.145,.103,steel);
    beam(b,p(.698,5.215),p(.873,5.215),.132,.023,light);
    beam(b,p(0,6.65),p(.361,6.74),.035,.036,zinc);
    beam(b,p(.264,6.79),p(.449,6.74),.123,.122,steel);
  }
  c.detail(n=>{
    const pt=(i,h)=>[x+.489*Math.cos(i*Math.PI/6),y+h,z+.489*Math.sin(i*Math.PI/6)];
    for(let i=0;i<12;i++){
      beam(n,pt(i,3.58),pt(i,5.07),.019,.019,zinc);
      beam(n,pt(i,3.58),pt(i+1,3.58),.027,.025,steel);
    }
    for(let i=0;i<3;i++)beam(n,[x,y+3.58,z],pt(i*4,3.58),.025,.023,zinc);
  });
}

export function plaza(cellAt,site,saturn){
  const c=cellAt(-257,2377);
  const b=new c.paving.constructor();
  for(const {outline,tone,lift} of site.paving)if(tone==='plaza-tile'){
    // Stop at the north edge of the asphalt. The two old contours
    // overlapped for the full length of the parking row.
    const a=saturn.paving[0].outline;
    const paved=[outline[0],[-203.318,2420.61],a[2],a[1],...outline.slice(17)];
    drapePolygon(b,c.at,paved,paint('#ffffff'),lift??.074,5.2);
  }
  // Anchor the texture axes on the mall frontage to keep UV small in the desktop mesh.
  for(let i=0,u=0;i<b.position.length;i+=3,u+=2){
    const x=b.position[i]+257,z=b.position[i+2]-2377;
    b.uv[u]=(.968*x-.251*z)/2.96;
    b.uv[u+1]=(.251*x+.968*z)/2.96;
  }
  const mesh=b.mesh(paving());
  mesh.name='Площадь · плитка';
  c.signs.add(mesh);
  for(const [item,x,z]of site.furniture)if(item==='lamp')lamp(cellAt(x,z),x,z);
}
