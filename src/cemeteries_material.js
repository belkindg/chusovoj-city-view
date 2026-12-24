import * as T from 'three';
import {roadFinishes} from './newtown_streets_surface.js';

export const colour=hex=>new T.Color(hex);
export const paintSet=hexes=>hexes.trim().split(/\s+/).map(hex=>colour('#'+hex));
export const unit=colour('#ffffff');

// Four columns of 256 × 128 cells. A cut-out is cheap enough to keep the
// scrollwork in the middle distance, including in the native renderer.
function ironwork(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d');
  let seed=867;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const arc=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()};
  const fill=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
  function twig(x,y,a,r){
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
    g.lineWidth=3;g.strokeStyle='#a4a28f';
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(6,-34,-6,-62);g.stroke();
    for(let i=0;i<8;i++){
      const dir=i%2===0?1:-1,Y=-8-i*6,X=Y< -48?-2:2;
      g.fillStyle=i%2?'#95958a':'#bebfb4';
      g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+7*dir,Y-10,X+18*dir,Y-11);
      g.quadraticCurveTo(X+10*dir,Y+1,X,Y);g.fill();
    }
    g.restore();
  }
  for(let id=0;id<32;id++){
    g.save();g.translate((id%4)*256,Math.floor(id/4)*128);
    g.beginPath();g.rect(3,3,250,122);g.clip();
    g.lineWidth=3.7;g.strokeStyle='#e1e3de';g.fillStyle='#edf0ed';
    if(id===15){
      g.fillStyle='#fcf7da';g.textAlign='center';g.textBaseline='middle';g.font='bold 39px Arial, sans-serif';
      g.fillText('1941 – 1945',128,66,227);
    }else if(id<15){
      // Infill panels. Posts meet the soil at both ends, even on sloping rows.
      const style=id%8,top=id>7?33:25,bottom=id>7?100:96;
      const n=[7,5,5,8,5,8,4,7][style],w=240/n;
      g.fillRect(3,8,8,121);g.fillRect(245,8,8,121);
      g.fillRect(6,top,244,5);g.fillRect(6,bottom,244,5);
      if(style===4||style===6||style===2)g.fillRect(6,top-12,244,4);
      for(let i=0;i<n;i++){
        g.lineWidth=3.3;
        const x=i*w+8,c=x+w/2;
        if(style!==3&&style!==7)line(x,top,x,bottom);
        if(style===0||style===7){
          line(c,top+5,x,bottom);line(c,top+5,x+w,bottom);
          if(style===0)arc(c,top+18,9);
        }else if(style===1||style===2){
          const y=(top+bottom)/2;
          line(x,y,c,top+1);line(c,top+1,x+w,y);line(x,y,c,bottom);
          line(c,bottom,x+w,y);if(style===2)arc(c,y,9);
        }else if(style===3||style===5){
          line(c,top-7,c,bottom);if(style===5)arc(x,top+17,7);
          if(style===3)g.fillRect(c-3,top-11,6,6);
        }else if(style===4){
          arc(c,top+25,19);line(c,top+42,c,bottom);
        }else if(style===6){
          arc(c-13,top+23,12);arc(c+13,top+23,12);
          line(c,top,c,bottom);line(x,bottom,c,top+24);line(x+w,bottom,c,top+24);
        }
      }
      if(id>7){
        g.beginPath();g.moveTo(7,top);g.quadraticCurveTo(128,-14,249,top);g.stroke();
        for(let i=0;i<=8;i++)line(8+i*30,top,8+i*30,top-21*Math.sin(Math.PI*i/8));
      }
    }else if(id===16){
      g.lineWidth=1.7;
      for(let x=-156;x<402;x+=16){line(x,5,x+105,125);line(x,5,x-105,125)}
      g.fillRect(3,6,250,4);g.fillRect(3,115,250,4);
    }else if(id===17||id===18){
      for(let i=0;i<16;i++){
        const x=4+i*15.6,y=id===18?12+rnd()*14:7;
        g.fillStyle='hsl(38,8%,'+(74+rnd()*22)+'%)';
        g.fillRect(x,y,12,108-y+10);g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y-6);g.lineTo(x+12,y);g.fill();
      }
      g.fillRect(3,32,250,5);g.fillRect(3,89,250,5);
    }else if(id===19){
      g.fillRect(3,6,250,118);
      g.fillStyle='#bec2c3';for(let x=12;x<251;x+=12)g.fillRect(x,6,3,118);
    }else if(id<24){
      // Fine gravel, an inset rim and living plants. Each cell is also used
      // as a tinted earthen or stone bed. No personal inscriptions or images.
      g.fillStyle=['#8f846b','#88765f','#817767','#89866a'][id-20];
      g.fillRect(0,0,256,128);
      for(let j=0;j<1300;j++)fill(256*rnd(),128*rnd(),.4+1.7*rnd(),rnd()<.5?'#514c3b4e':'#d6cda543');
      g.lineWidth=7;
      g.strokeStyle=['#b6b8af','#848c8a','#6a726c','#978873'][id-20];
      if(id!==23)g.strokeRect(6,6,244,116);
      if(id!==22)for(let j=0;j<28;j++){
        const x=20+216*rnd(),y=18+89*rnd();
        fill(x,y,5+rnd()*4,'#525f37');fill(x-2,y-2,5,'#79884a');
        if(j%2)fill(x,y,2+rnd()*2,['#e9d797','#b73d49','#d88e73','#e6ddcb'][j%4]);
      }
    }else if(id<28){
      // Polished face and a carved leaf sprig. This rectangle is rotated on the stele.
      g.fillStyle='#ebeae7';g.fillRect(0,0,256,128);
      for(let j=0;j<1200;j++)fill(256*rnd(),128*rnd(),2*rnd(),rnd()<.5?'#16191d1b':'#fffffe4b');
      if(id!==27){g.lineWidth=2;g.strokeStyle='#a7aaa5';g.strokeRect(12,10,232,108)}
      g.translate(256,0);g.rotate(Math.PI/2);
      if(id===24||id===27)twig(33,215,-.29,1.02);
      if(id===25)twig(96,215,.32,1.02);
      if(id===26)twig(64,124,.17,1.26);
      if(id===27){
        g.strokeStyle='#b9b9b8';g.lineWidth=3;
        g.beginPath();g.moveTo(85,218);g.bezierCurveTo(87,155,123,111,86,56);g.stroke();
        for(let n=0;n<5;n++){
          const angle=n*Math.PI*.4;
          g.beginPath();g.ellipse(86+13*Math.sin(angle),58+13*Math.cos(angle),6,11,-angle,0,Math.PI*2);
          g.stroke();
        }
      }
    }else{
      const petals=['#b94a48','#bd798a','#e5d6b7','#d49c50'];
      for(let j=0;j<29;j++){
        const x=34+190*rnd(),y=24+61*rnd();
        g.lineWidth=4;g.strokeStyle='#485c3a';line(123+52*(rnd()-.5),128,x,y);
        fill(x-8,y+8,11,'#647542');fill(x+9,y+7,9,'#4f6335');
        if(j%3===1)continue;
        const c=petals[j%6===0?(id+2)%4:id%4];
        for(let i=0;i<6;i++)fill(x+7*Math.cos(i*1.047),y+7*Math.sin(i*1.047),5.8,c);
        fill(x,y,3.7,'#c6a848');
      }
    }
    g.restore();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

const uv=Array.from({length:32},(_,i)=>{
  const u=((i%4)*256+4)/1024,v=1-(Math.floor(i/4)*128+4)/1024;
  return [[u,v-120/1024],[u+248/1024,v-120/1024],[u+248/1024,v],[u,v]];
});
const sideways=uv.map(([a,b,c,d])=>[d,a,b,c]);
export function pattern(b,id,a,c,d,e,ink=unit,turn=false){
  b.quad(a,c,d,e,ink,(turn?sideways:uv)[id]);
}
export function materials(texture){
  const tint={side:T.DoubleSide,vertexColors:true};
  const m=new T.MeshLambertMaterial(tint),map=ironwork();
  const road=texture?roadFinishes(texture):{loose:m,street:m};
  return {b:m,print:new T.MeshLambertMaterial({...tint,map,alphaTest:.42}),street:road.street,loose:road.loose};
}
