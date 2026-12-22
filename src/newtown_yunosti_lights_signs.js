// The plate artwork is drawn here, including a separate zinc reverse side
// for the triangular, diamond and round plates. One atlas for the whole road.
import * as THREE from 'three';
import {beam} from './plant.js';
import {paint} from './newtown_forms.js';
import {turn,ground,steel,iron} from './newtown_stops_kit.js';

const white=paint('#ffffff'), zinc=paint('#9ba095');
const blue='#12468b',red='#bc3027',dark='#192627',paper='#fbfaf0',lime='#d3e12d';

function draw(g,k){
  const box=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h);};
  const dot=(x,y,r,t)=>{g.fillStyle=t;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  const shape=(t,...p)=>{
    g.fillStyle=t;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill();
  };
  const type=(text,x,y,size,w,t)=>{
    g.font='bold '+size+'px Arial';g.textBaseline='middle';g.textAlign='center';
    g.fillStyle=t;g.fillText(text,x,y,w);
  };
  if(k==='perm'){
    box(0,0,320,100,paper);box(3,3,314,94,blue);
    type('ПЕРМЬ',65,29,40,111,paper);type('СОЛИКАМСК',132,71,40,245,paper);
    shape(paper,279,10,305,47,289,47,289,86,271,86,271,47,254,47);
    return;
  }
  if(k==='bus'){
    box(0,0,100,100,paper);box(3,2,94,96,blue);box(9,7,82,54,paper);
    box(16,24,68,22,dark);box(27,20,39,7,dark);
    for(let x=20;x<80;x+=12.5)box(x,26,9,10,paper);
    for(const x of [29,70])dot(x,46,5,dark);
  }else if(k==='walk'||k==='backWalk'){
    if(k==='backWalk'){g.translate(100,0);g.scale(-1,1);}
    box(0,0,100,100,lime);box(9,9,82,82,paper);box(11,11,78,78,blue);
    shape(paper,50,17,84,81,16,81);dot(51,38,4.6,dark);
    shape(dark,47,44,43,54,32,58,34,61,43,58,46,56,44,62,38,70,43,71,51,61,59,71,66,70,56,58,54,51,61,54,62,50,53,44);
    for(let i=0;i<5;i++)box(24+i*11,73,8,4,dark);
  }else if(k==='priority'){
    shape(paper,50,0,100,50,50,100,0,50);shape('#e7a923',50,10,90,50,50,90,10,50);
  }else if(k==='direction'){
    box(0,0,100,100,dark);box(2,2,96,96,paper);
    shape(dark,3,6,6,3,97,90,94,94);
    shape(dark,3,80,48,47,51,51,6,84);
    shape(dark,42,98,42,47,86,5,97,16,58,54,58,98);
  }else if(k==='hazard'){
    box(0,0,100,100,paper);
    box(20,10,60,31,dark);box(22,12,56,27,'#ed7c24');
    dot(50,70,21,blue);box(47,65,6,21,paper);shape(paper,50,53,59,68,41,68);
  }else if(k==='curve'){
    shape(paper,50,4,100,93,0,93);shape(red,50,6,98,91,2,91);shape(paper,50,22,84,83,16,83);
    shape(dark,57,76,57,64,41,51,41,43,46,43,46,48,65,61,65,76);
  }else if(k==='warn'){
    box(0,0,100,100,lime);type('ВНИМАНИЕ!',50,37,33,92,dark);
    box(56,56,36,26,dark);dot(73,69,11,paper);dot(73,69,6,dark);
  }else if(k==='40'||k==='passing'){
    dot(50,50,50,paper);dot(50,50,48,red);dot(50,50,40,paper);
    if(k==='40')type('40',50,53,59,71,dark);
    else for(const [dx,t]of [[17,red],[52,dark]]){
      box(dx,49,31,12,t);shape(t,dx+2,49,dx+7,39,dx+24,39,dx+29,49);
      shape(paper,dx+6,48,dx+9,42,dx+22,42,dx+25,48);
      for(const x of [5,26]){dot(dx+x,54,2,paper);box(dx+x-2,60,5,5,t);}
    }
  }
}

export function roadPlates(c){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const g=canvas.getContext('2d'),map=new Map(),tex=new c.Triangles();
  let slot=0;
  function uv(k){
    if(map.has(k))return map.get(k);
    const long=k==='perm',x=long?0:slot%4*128,y=long?384:Math.floor(slot/4)*128;
    if(!long && slot++>=12)throw Error('Юности · слишком много знаков');
    const w=long?408:128;
    g.save();g.translate(x+4,y+4);g.scale((w-8)/(long?320:100),1.2);draw(g,k);g.restore();
    const a=(x+4)/512,b=(x+w-4)/512,v=1-(y+124)/512,t=1-(y+4)/512;
    map.set(k,[[a,v],[b,v],[b,t],[a,t]]);
    return map.get(k);
  }
  function plate(f,s,q,side,key,y,w=.72,h=w,dual=false,offset=.069){
    const a=turn(f,s,q,side,ground(c,f,s,q)),p=a.point;
    function quad(depth,col,id){
      tex.quad(p(w/2,y-h/2,depth),p(-w/2,y-h/2,depth),p(-w/2,y+h/2,depth),p(w/2,y+h/2,depth),col,uv(id));
    }
    quad(offset,white,key);
    if(dual){
      const reverse=turn(f,s,q,-side,ground(c,f,s,q)).point;
      tex.quad(reverse(w/2,y-h/2,offset),reverse(-w/2,y-h/2,offset),reverse(-w/2,y+h/2,offset),reverse(w/2,y+h/2,offset),white,uv(key==='walk'?'backWalk':key));
    }
    const backing=(key==='40'||key==='passing')?'round':key==='priority'?'diamond':key==='curve'?'curve':'plate';
    if(backing==='plate')beam(c.b,p(-w*.494,y,offset-.023),p(w*.494,y,offset-.023),.035,h*.987,zinc);
    else{
      const points=backing==='round'?Array.from({length:20},(_,i)=>[w*.496*Math.cos(i*Math.PI/10),h*.496*Math.sin(i*Math.PI/10)]):
        backing==='diamond'?[[0,-h*.492],[w*.492,0],[0,h*.492],[-w*.492,0]]:
        [[0,.443*h],[.488*w,-.422*h],[-.488*w,-.422*h]];
      for(let i=0;i<points.length;i++){
        const u=points[i],v=points[(i+1)%points.length],depth=offset-.018;
        c.b.face(p(0,y,depth),p(u[0],y+u[1],depth),p(v[0],y+v[1],depth),zinc);
      }
    }
    // Back clamps are welded to the narrow steel post.
    for(const dy of [-.203,.203]){
      const h0=y+dy*h;
      beam(c.b,p(-.233*w,h0,offset-.046),p(.233*w,h0,offset-.046),.024,.031,steel);
      if(offset>.1)beam(c.b,p(0,h0,.081),p(0,h0,offset-.044),.04,.049,iron);
    }
    return a;
  }
  function stake(f,s,q,h){
    const p=turn(f,s,q,1,ground(c,f,s,q)).point;
    beam(c.b,p(0,-.165),p(0,h),.063,.063,steel);
    beam(c.b,p(0,-.085),p(0,.222),.116,.114,iron);
  }
  return {plate,stake,finish(){
    const atlas=new THREE.CanvasTexture(canvas);
    atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=4;
    const m=tex.mesh(new THREE.MeshLambertMaterial({map:atlas,vertexColors:true,side:THREE.DoubleSide,alphaTest:.45}));
    m.name='Юности · знаки и указатели';c.scene.add(m);
  }};
}
