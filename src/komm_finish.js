// The tiled and pebbled wings have quite different finishes. One repeat is
// four metres measured along each wall, including the oblique returns.
import * as THREE from 'three';

export function kommFinish(name) {
  const n=512, pixels=new Uint8Array(n*n*4);
  let state=931;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const noise=Float32Array.from({length:n*n},rnd);
  function field(x,y,sx,sy=sx){
    const a=Math.floor(x/sx),b=Math.floor(y/sy),u=x/sx-a,v=y/sy-b;
    const val=(i,j)=>noise[i%(n/sx)+(j%(n/sy))*n];
    return (1-v)*((1-u)*val(a,b)+u*val(a+1,b))+v*((1-u)*val(a,b+1)+u*val(a+1,b+1))-.5;
  }
  const tile=name==='komTile';
  const toByte=t=>Math.min(255,Math.max(0,Math.round(t)));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=x+n*y, g=noise[i]-.5;
    const damp=field(x,y,64)+field(x,y,8,128)*.6;
    let value,tint;
    if(tile){
      // Individual replacement tiles, mortar of uneven width and patches
      // spreading across both sides of a joint, as on the 2/3 courtyard.
      const index=(x>>6)+8*(y>>6),chip=noise[1291+index];
      const grit=field(x,y,4), patch=field(x,y,16)+grit*.65;
      const a=x%64,b=y%64,edge=Math.min(a,b,64-a,64-b);
      const grout=1.22+Math.max(0,patch+.044)*5+g*.95;
      value=231+g*22+grit*19+damp*21+(chip-.5)*24;
      tint=(noise[2111+index]-.5)*13+damp*4;
      if(edge<grout)value=121+g*43+damp*45+patch*32;
      else if(edge<grout+1.2)value+=a<5||b>59?17:-36;
      else if(edge<9)value-=Math.max(0,patch)*(9-edge)*8;
    }else{
      // Dark exposed chips, pale binder and narrow runoff streaks.
      const chip=field(x,y,2),pit=field(x,y,4);
      value=219+g*60+chip*64+pit*43+damp*28;
      if(chip+g*.47<-.31)value-=57;
      if(chip-g*.28>.25)value+=26;
      tint=chip*25+pit*12+damp*8;
    }
    pixels[i*4]=toByte(value+tint);
    pixels[i*4+1]=toByte(value);
    pixels[i*4+2]=toByte(value-tint);
    pixels[i*4+3]=255;
  }
  const map=new THREE.DataTexture(pixels,n,n);
  map.userData.masonry=name;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map});
}
