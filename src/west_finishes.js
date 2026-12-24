// Only the rural exterior uses these repeatable linear-colour tiles.  The
// native exporter stores each once, even as the browser loads adjacent yards.
import * as THREE from 'three';

function surface(name,n,draw){
  let state=17594172;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const pixels=new Uint8ClampedArray(4*n*n);
  function at(x,y,value,iron=0){
    const offset=4*(y*n+x);
    pixels[offset]=255*value;
    pixels[offset+1]=255*(value-.21*iron);
    pixels[offset+2]=255*(value-.33*iron);
    pixels[offset+3]=255;
  }
  draw(n,random,at);
  const texture=new THREE.DataTexture(new Uint8Array(pixels.buffer),n,n);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.userData.masonry='west-'+name;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:texture});
}

const tau=2*Math.PI;
function planks(logs){
  return (n,random,at)=>{
    const courses=logs?12:16;
    const woods=Array.from({length:courses},(_,i)=>({
      shade:1-random()*(logs?.23:.14),knot:(i*197+34)%n,dy:random()*.54+.24,
      radius:10+random()*13,split:random()*.52+.26,phase:tau*random()
    }));
    const streaks=Array.from({length:n},()=>random()*.061);
    for(let y=0;y<n;y++){
      const row=y/n*courses,p=row%1,a=woods[Math.floor(row)];
      const shade=logs?.62+.40*Math.sin(.22+p*2.69):.86+.14*p;
      for(let x=0;x<n;x++){
        const angle=x*tau/n;
        const edge=p+.012*Math.sin(5*angle+a.phase)+.004*Math.cos(25*angle+a.phase);
        let v=a.shade*shade-(edge<.047||edge>.989?logs?.38:.32:edge<.080?.085:0);
        const dx=(x-a.knot+n*1.5)%n-n*.5,dy=(p-a.dy)*n/courses;
        const d=Math.hypot(dx*.65,dy);
        const flow=y+1.82*Math.sin(2*angle+a.phase)+.9*Math.cos(5*angle+row*.2)
          +dy*6/(d+1)*Math.exp(-d/a.radius);
        v-=streaks[(Math.round(flow)+n)%n]+.032*Math.cos(2.5*flow)+random()*.073;
        if(d<11)v-=Math.max(0,(11-d)/11)*(.32+.18*Math.cos(2.8*d));
        if(Math.abs(p-a.split-.016*Math.sin(4*angle))<.015&&Math.abs(dx)>n*.29)v*=.75;
        at(x,y,v);
      }
    }
  };
}

function roofing(n,random,at){
  // Corrugations run from ridge to gutter. Sheet joints, nail heads and
  // water stains occur on the overlap of two adjacent courses.
  const tones=Array.from({length:12},()=>random()*.094);
  const streaks=Array.from({length:n},()=>random()*.044);
  for(let x=0;x<n;x++){
    const u=x/n,flute=u*24,light=.865+.124*Math.cos(flute*tau-.4);
    for(let y=0;y<n;y++){
      const row=y*3/n,ix=Math.floor(u*4),iz=Math.floor(row),t=row%1;
      const shade=tones[4*iz+ix];
      const seam=u*4%1<.024||t<.018;
      const fastener=Math.abs(Math.sin(flute*tau/3))<.12&&Math.abs(t-.065)<.014;
      let value=light-shade-streaks[x]-random()*.061;
      if(seam)value*=.68;
      else if(fastener)value*=.42;
      else if(t>.98||u*4%1>.975)value+=.065;
      at(x,y,value,t<.2?(1-5*t)*shade*3.5:0);
    }
  }
}

let common;
export function exteriorFinishes(){
  return common??=( {
    log:surface('pine',512,planks(true)),
    boards:surface('shiplap',512,planks(false)),
    slate:surface('sheets',512,roofing)
  } );
}
