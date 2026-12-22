import * as THREE from 'three';

const white=new THREE.Color(0xffffff);
const red='#bd3229',blue='#185897',paper='#f5f4e9',black='#1e2324';

function pictogram(c,name){
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
  const circle=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();};
  const shape=(f,...points)=>{
    c.fillStyle=f;c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fill();
  };
  const text=(word,y,font,size,f)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;
    c.font='bold '+font+'px Arial';c.fillText(word,50,y,size);
  };
  if(name==='priority') {
    for(const [r,f] of [[49,black],[47,paper],[38,'#f3bb21']])
      shape(f,[50,50-r],[50+r,50],[50,50+r],[50-r,50]);
  }else if(name==='bus'){
    rect(1,1,98,98,paper);rect(4,3,92,94,blue);rect(11,9,78,52,paper);
    rect(18,23,64,22,black);rect(28,18,45,8,black);
    for(let x=0;x<5;x++)rect(21+x*12,25,9,9,paper);
    for(const x of [30,68])circle(x,45,6,black);
  }else if(name==='pedestrian'){
    rect(0,0,100,100,'#dfe33d');rect(8,8,84,84,paper);rect(11,11,78,78,blue);
    shape(paper,[50,15],[85,81],[15,81]);
    for(let i=0;i<4;i++)rect(25+13*i,72,9,4,black);
    circle(48,36,4.5,black);
    shape(black,[49,40],[57,44],[60,54],[56,56],[53,48],[51,53],[57,61],[63,67],[59,71],[48,59],[41,70],[36,69],[43,55],[45,48],[37,54],[35,51]);
  }else if(name==='stop'){
    for(const [r,f] of [[49,paper],[46,red]]){
      const v=Array.from({length:8},(_,i)=>Math.PI*(i+.5)/4);
      shape(f,...v.map(t=>[50+r*Math.sin(t),50+r*Math.cos(t)]));
    }
    text('STOP',52,27,79,paper);
  }else if(name==='turn'){
    rect(0,0,100,100,paper);rect(1,3,98,94,red);
    for(const x of [3,34,65])shape(paper,[x,3],[x+15,3],[x+30,50],[x+15,97],[x,97],[x+15,50]);
  }else if(name==='arrow'||name==='lanes'){
    rect(0,0,100,100,paper);rect(4,4,92,92,blue);
    for(const x of name==='arrow'?[50]:[29,70]){
      rect(x-5,29,10,55,paper);
      if(x===70)shape(paper,[65,46],[65,32],[77,22],[76,12],[94,27],[77,42],[77,34]);
      else shape(paper,[x,12],[x-17,34],[x+17,34]);
    }
  }else if(name==='warning'){
    shape(red,[50,4],[98,92],[2,92]);shape(paper,[50,20],[84,84],[16,84]);
    rect(47,43,6,23,black);circle(50,74,3.5,black);
  }else if(name==='island'){
    circle(50,50,49,paper);circle(50,50,46,blue);
    shape(paper,[25,19],[75,69],[74,43],[84,52],[85,83],[52,83],[42,73],[65,73],[17,26]);
  }else{
    circle(50,50,49,paper);circle(50,50,47,red);
    if(name==='closed')rect(15,42,70,16,paper);
    else{circle(50,50,37,paper);text(name,52,47,60,black);}
  }
}

export function southSigns(scene,Triangles) {
  const page=document.createElement('canvas'),cache=new Map(),labels=new Triangles();
  page.width=2048;page.height=1024;
  const c=page.getContext('2d');
  function draw(f,u,y,d,w,h,text,paperColor,ink=black){
    const key=[text,paperColor,ink].join('|');
    if(!cache.has(key)){
      const i=cache.size,x=(i%4)*512,z=Math.floor(i/4)*128;
      if(z>=page.height)throw Error('Нет места на листе знаков Южной');
      c.save();c.translate(x+4,z+2);
      if(paperColor){
        c.fillStyle=paperColor;c.fillRect(0,0,504,124);
        c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center';
        const lines=text.split('|');
        const font=lines.length===1?95:52;
        c.font='bold '+font+'px Arial';
        const scale=Math.min(474/Math.max(...lines.map(str=>c.measureText(str).width)),504*h/(124*w));
        c.scale(scale,1);
        lines.forEach((str,i)=>c.fillText(str,252/scale,lines.length===1?66:35+i*58));
      }else{
        c.scale(5.04,1.24);pictogram(c,text);
      }
      c.restore();
      const l=(x+5)/2048,r=(x+507)/2048,lo=1-(z+125)/1024,hi=1-(z+3)/1024;
      cache.set(key,[[l,lo],[r,lo],[r,hi],[l,hi]]);
    }
    labels.quad(f.point(u+w/2,y,d),f.point(u-w/2,y,d),f.point(u-w/2,y+h,d),f.point(u+w/2,y+h,d),white,cache.get(key));
  }
  return {draw,finish(){
    const map=new THREE.CanvasTexture(page);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    const mesh=labels.mesh(new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.48}));
    mesh.receiveShadow=true;scene.add(mesh);
  }};
}
