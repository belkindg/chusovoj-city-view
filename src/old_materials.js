import * as THREE from 'three';
import { concreteFinish } from './architecture.js';
import { worksMaterial } from './works.js';
import { paint, tone } from './newtown_forms.js';

// Dimensions in metres. A repeat spans 12 log courses, 16 siding boards
// or 5 folded steel panels. Weathering follows the grain of the wood.
function relief(mode) {
  const n=256, data=new Uint8Array(n*n*4);
  let seed=301;
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rows=mode==='log'?12:mode==='boards'?16:mode==='metal'?5:22;
  const lines=Array.from({length:rows},()=>.91+noise()*.085);
  const streak=Array.from({length:n},()=>noise()*.045);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const t=(mode==='metal'||mode==='slate'?x:y)*rows/n, fr=t%1;
    let v=lines[Math.floor(t)]-noise()*.046;
    if(mode==='log'){
      v*=.73+.28*Math.sin(.32+Math.PI*fr)-.19*(fr>.944||fr<.035);
    }else if(mode==='boards'){
      v*=fr<.08?.67:.95+.05*fr;
    }else if(mode==='metal'){
      v*=fr<.026?.59:fr<.053?1.16:1;
    }else v*=.94+.095*Math.cos(2*Math.PI*fr);
    if(mode==='boards'||mode==='log'){
      v-=streak[(y+Math.round(Math.sin(x*.044+y*.019)))&255];
      v+=.016*Math.sin(y*.7+Math.cos(x*.049));
    }
    const p=Math.min(255,Math.round(v*268));
    data.set([p,p,p,255],4*(y*n+x));
  }
  const map=new THREE.DataTexture(data,n,n);
  // Keep the same cladding, corrugations and slate in the native texture pack.
  map.userData.masonry='timber-'+mode;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map});
}
const sheet='0123456789АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ -/.«»';
function letters(){
  if(typeof document==='undefined')return worksMaterial;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 48px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#fff';
  for(let i=0;i<sheet.length;i++)ctx.fillText(sheet[i],32+(i%8)*64,34+Math.floor(i/8)*64,52);
  const map=new THREE.CanvasTexture(canvas);
  map.anisotropy=4;
  return new THREE.MeshBasicMaterial({map,vertexColors:true,alphaTest:.3,side:THREE.DoubleSide});
}
export function lettering(batch,f,s,u,y,d,w,h,col='#fffbed'){
  if(!s||!batch)return;
  s=s.toUpperCase();
  const step=w/s.length;
  for(let i=0;i<s.length;i++){
    const k=sheet.indexOf(s[i]);
    if(k<0||s[i]===' ')continue;
    // Wall u runs left as seen from the street. Read both the inscription
    // and each glyph in the opposite direction on this outward face.
    const x=u+w*.5-(i+1)*step, a=k%8/8,b=1-Math.floor(k/8)/8;
    batch.quad(f.point(x-step*.15,y-h/2,d),f.point(x+step*1.15,y-h/2,d),
      f.point(x+step*1.15,y+h/2,d),f.point(x-step*.15,y+h/2,d),paint(col),
      [[a+.125,b-.125],[a,b-.125],[a,b],[a+.125,b]]);
  }
}
export function finishes() {
  return {b:worksMaterial,log:relief('log'),boards:relief('boards'),brick:concreteFinish(false,true),
    plaster:concreteFinish(false),metal:relief('metal'),slate:relief('slate'),letters:letters()};
}
const walls={l:['#735342','#694938','#6b5242','#624637','#695648'],o:['#ae794c','#be8851','#bb8f61','#c59455'],
  t:['#92816b','#8d7866','#8e8274','#776b5e'],b:['#a2573f','#b16043','#9b604f'],k:['#c5b498','#c6bda7','#cdc0aa'],
  c:['#928b80','#a49a8d','#aba495'],m:['#748282','#827f76','#878f8e'],w:['#e5e2cf','#d7d4bf','#e3ded0'],
  y:['#d9b978','#dfc28a','#cca36a','#e1bb75'],r:['#b26347','#a24f39','#a96146','#ae5a3a'],
  g:['#6c9466','#62956a','#849d68','#8da676'],a:['#75a6b8','#78a0b2','#86acbb'],u:['#3e6381','#386893','#386396'],
  p:['#d2988a','#c28f84','#d3a99c'],v:['#59a095','#569787','#7fb4a0']};
const roofing={d:['#454649','#504d49','#47474a'],s:['#888780','#80817f','#797775','#898984'],z:['#acb3b3','#adb2af','#9caaa9'],
  b:['#496896','#395977','#395a91'],g:['#366d5e','#3d6750','#458370'],r:['#993e34','#8a4136','#994236','#a94c3b'],o:['#77584a','#794d3d','#805041']};
const surround={w:'#eee7d4',t:'#977956',b:'#5297b5',v:'#41988c',g:'#498662',y:'#f0d98b',r:'#ae4939'};
export function wallColor(code,id){
  const palette=walls[code]||walls.t;
  return tone(palette[id%palette.length],.96+.018*(id%6));
}
export function colours(code,id){
  const arr=roofing[code[3]]||roofing.s;
  const house=wallColor(code[1],id), roof=paint(arr[id%arr.length]),trim=paint(surround[code[5]]||surround.w);
  const cover=code[1];
  const material=cover==='l'||cover==='o'&&id%4===2?'log':'bk'.includes(cover)?'brick':cover==='m'?'metal':
    cover==='c'||'BPW'.includes(code[0])&&'wyprg'.includes(cover)?'plaster':'boards';
  return {house,roof,trim,material};
}
