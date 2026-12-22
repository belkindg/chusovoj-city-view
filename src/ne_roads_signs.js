// Shared atlas of road signs. Text and pictograms are drawn locally, including
// the spelling on the pair of blue turn signs in the September 2013 panorama.
import * as THREE from 'three';
import { beam } from './plant.js';

const ink='#171d23', paper='#faf9f4', red='#bb1e27', blue='#164683';
const signs={
  east:[490,82],west:[490,82],dist:[360,130],pol:[378,86],vse:[491,86],
  left:[105,94],right:[105,94],bend:[354,85],bus:[92,142],walk:[117,117],
  peds:[122,107],rail:[122,107],slope:[122,107],yield:[122,107],length:[160,84],
  grade70:[111,111],grade50:[111,111],pass:[111,111],priority:[100,100],
  three:[65,172],two:[65,172],one:[65,172]
};
function artwork(c,key,w,h) {
  const block=(colour,x,y,r,b)=>{c.fillStyle=colour;c.fillRect(x,y,r,b);};
  function shape(colour,...points) {
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=colour;c.fill();
  }
  function dot(colour,x,y,r) {
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=colour;c.fill();
  }
  function path(colour,width,...points) {
    c.beginPath();c.moveTo(points[0],points[1]);c.lineCap='round';
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.strokeStyle=colour;c.lineWidth=width;c.stroke();
  }
  function text(str,x,y,size,colour,width,align='center') {
    c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px Arial';
    c.fillStyle=colour;c.fillText(str,x,y,width);
  }
  function arrow(x,y,scale) {
    c.save();c.translate(x,y);c.scale(scale,Math.abs(scale));
    shape(paper,-39,-8,4,-8,4,-25,40,0,4,25,4,8,-39,8);
    c.restore();
  }
  function person(y) {
    c.save();c.translate(0,y);
    dot(ink,57,44,5);
    path(ink,6,49,67,59,53,69,64);
    path(ink,7,62,68,59,54);
    path(ink,6,62,68,51,84);
    path(ink,6,62,68,66,76,74,83);
    c.restore();
  }
  if(key==='east'||key==='west'||key==='dist') {
    block(paper,0,0,w,h);block('#133c77',3,3,w-6,h-6);
    if(key==='dist') {
      for(const [i,t,k] of [[0,'ЧУСОВОЙ','14'],[1,'ПЕРМЬ','146'],[2,'СОЛИКАМСК','181']]) {
        text(t,11,25+i*40,34,paper,255,'left');text(k,w-10,25+i*40,34,paper,74,'right');
      }
    }else {
      const east=key==='east';
      text('ВСЕСВЯТСКИЙ  2',w/2+(east?-43:43),h/2+2,54,paper,w-115);
      arrow(east?w-53:53,h/2,east?1:-1);
    }
  }else if(key==='pol'||key==='vse') {
    block(paper,0,0,w,h);block(ink,4,4,w-8,h-8);block(paper,8,8,w-16,h-16);
    text(key==='pol'?'ПОЛОВИНКА':'ВСЕСВЯТСКАЯ',w/2,h/2+2,56,ink,w-36);
  }else if(key==='left'||key==='right'||key==='bend') {
    block(paper,0,0,w,h);block(red,3,3,w-6,h-6);
    const count=key==='bend'?4:1;
    for(let i=0;i<count;i++){
      c.save();c.translate(w*(i+.5)/count,0);c.scale(key==='right'?-1:1,1);
      shape(paper,-39,h/2,-6,2,34,2,2,h/2,34,h-2,-6,h-2);c.restore();
    }
  }else if(key==='walk') {
    block(paper,0,0,w,h);block(blue,3,3,w-6,h-6);
    shape(paper,9,105,58,11,108,105);
    person(2);
    for(let i=0;i<5;i++) {
      const x=24+i*15;shape(ink,x,91,x+8,91,x+12,99,x-4,99);
    }
  }else if(key==='bus') {
    block(paper,0,0,w,h);block(blue,3,3,w-6,h-6);block(paper,9,32,w-18,61);
    block(ink,16,49,60,26);
    for(let i=0;i<5;i++)block(paper,19+i*11,52,9,11);
    dot(ink,28,77,5);dot(ink,64,77,5);
  }else if(['rail','peds','slope'].includes(key)) {
    shape(paper,61,0,0,107,122,107);shape(red,61,3,2,105,120,105);shape(paper,61,23,20,95,102,95);
    if(key==='rail') {
      block(ink,37,70,43,11);block(ink,40,59,13,13);block(ink,63,61,8,12);
      block(ink,61,59,12,3);
      for (const x of [43,54,65,76])dot(ink,x,84,4);
      for (const [x,y,r] of [[65,52,4],[59,47,4],[54,44,3]])dot(ink,x,y,r);
    }else if(key==='slope') {
      shape(ink,33,73,91,91,28,91);
      c.save();c.translate(63,69);c.rotate(.30);text('6%',0,0,23,ink,43);c.restore();
    }else person(0);
  }else if(key==='yield') {
    shape(paper,0,0,122,0,61,107);shape(red,2,2,120,2,61,105);shape(paper,21,13,101,13,61,84);
  }else if(key==='length') {
    block(ink,0,0,w,h);block(paper,3,3,w-6,h-6);
    text('↑ 700м ↑',w/2,h*.52,38,ink,w-15);
  }else if(['three','two','one'].includes(key)){
    block(paper,0,0,w,h);
    const n={three:3,two:2,one:1}[key];
    for(let i=0;i<n;i++){
      const y=h*.5-10+(i-(n-1)/2)*47;
      shape(red,0,y+11,w,y-13,w,y+8,0,y+32);
    }
  }else if(key==='priority') {
    for(const [r,col] of [[49,ink],[46,paper],[35,'#e9ad33']])
      shape(col,50-r,50,50,50-r,50+r,50,50,50+r);
  }else {
    dot(paper,55,55,55);dot(red,55,55,53);dot(paper,55,55,43);
    if(key==='pass') {
      for(const [x,col] of [[22,red],[57,ink]]) {
        shape(col,x,53,x+5,42,x+26,42,x+31,53,x+31,68,x,68);
        shape(paper,x+5,53,x+8,46,x+23,46,x+26,53);
        block(col,x+3,66,5,6);block(col,x+23,66,5,6);
      }
    }else text(key.slice(-2),55,59,55,ink,74);
  }
}

const aluminum=new THREE.Color(0x898d8b),white=new THREE.Color(0xf5f4ef);
const pole=new THREE.Color(0xdadacf),black=new THREE.Color(0x292c2d);
export function signFactory(ground,tile,texture,collision) {
  const uv={};
  const map=texture((ctx,size)=>{
    let x=6,y=6,row=0;
    for(const [key,[w,h]] of Object.entries(signs)){
      if(x+w+6>size){y+=row+11;x=6;row=0;}
      if(y+h+6>size)throw Error('Road sign atlas overflow');
      ctx.save();ctx.translate(x,y);artwork(ctx,key,w,h);ctx.restore();
      const x0=x/size,x1=(x+w)/size,y0=1-y/size,y1=1-(y+h)/size;
      uv[key]=[[x0,y1],[x1,y1],[x1,y0],[x0,y0]];
      row=Math.max(row,h);x+=w+11;
    }
  },1024);
  const signsMat=new THREE.MeshLambertMaterial({vertexColors:true,map,side:THREE.DoubleSide,alphaTest:.55});

  return function put(road,s,offset,direction,panels) {
    const p=road.at(s);
    const x=p.x+offset*p.nx,z=p.z+offset*p.nz;
    const u=p.u*direction,v=p.v*direction;
    const base=ground.heightAt(x,z);
    const batch=tile.at(p),text=tile.at(p,signsMat);
    const pos=(a,y,b=0)=>[x-v*a-u*b,y,z+u*a-v*b];
    let width=0,top=0;
    for (const [key,h,w=.83,height=w*signs[key][1]/signs[key][0]] of panels) {
      width=Math.max(width,w);top=Math.max(top,h+height*.28);
      const mid=base+h;
      text.quad(pos(-w/2,mid-height/2,.077),pos(w/2,mid-height/2,.077),
        pos(w/2,mid+height/2,.077),pos(-w/2,mid+height/2,.077),white,uv[key]);
      if(key==='walk')
        text.quad(pos(w/2,mid-height/2,-.041),pos(-w/2,mid-height/2,-.041),
          pos(-w/2,mid+height/2,-.041),pos(w/2,mid+height/2,-.041),white,uv[key]);
      if(['grade70','grade50','pass','priority'].includes(key)) {
        const n=key==='priority'?4:20;
        const edge=i=>pos(Math.sin(i*Math.PI*2/n)*.494*w,mid+Math.cos(i*Math.PI*2/n)*.494*w,.044);
        for(let i=0;i<n;i++)batch.face(pos(0,mid,.044),edge(i),edge(i+1),aluminum);
      }else if(['rail','peds','slope','yield'].includes(key)) {
        const d=(key==='yield'?-1:1)*height/2;
        batch.face(pos(-w/2,mid-d,.044),pos(w/2,mid-d,.044),pos(0,mid+d,.044),aluminum);
      }else {
        beam(batch,pos(-w/2,mid,.048),pos(w/2,mid,.048),.042,height,aluminum);
        for(const dy of [-1,1])
          beam(batch,pos(-w*.43,mid+height*.28*dy,.008),pos(w*.43,mid+height*.28*dy,.008),.045,.029,aluminum);
      }
    }
    for(const a of width>1.65?[-width*.35,width*.35]:[0]) {
      const [xx,,zz]=pos(a,0), y=ground.heightAt(xx,zz);
      beam(batch,pos(a,y-.12),pos(a,base+top),.063,.063,pole);
      beam(batch,pos(a,y-.06),pos(a,y+.33),.069,.069,black);
      collision.insert([[[xx-.06,zz-.06],[xx+.06,zz-.06],[xx+.06,zz+.06],[xx-.06,zz+.06]]]);
    }
  };
}
