// The journal За рулём, March and June 1964, shows the amber warning
// triangles, narrow lettering and pointed blue direction plates used here.
import * as THREE from 'three';
import {sketch,tint} from './peak_life_mesh.js';

const layouts={
  skal:[386,89,'СКАЛЬНЫЙ'], pol:[410,89,'ПОЛОВИНКА'],
  vse:[465,89,'ВСЕСВЯТСКАЯ'], central:[465,89,'ЦЕНТРАЛЬНЫЙ'],
  skalR:[416,89,'СКАЛЬНЫЙ',1],skalL:[416,89,'СКАЛЬНЫЙ',-1],
  centralR:[488,89,'ЦЕНТРАЛЬНЫЙ',1],station:[332,89,'СТАНЦИЯ',1],
  rail:[166,147],give:[166,147],bus:[146,169,'А'],board:[282,192]
};
const ivory='#f8f5dc', blue='#396890';
function outline(ctx,w,h,pts,fill) {
  ctx.fillStyle=fill;ctx.beginPath();
  for(const [x,y] of pts)ctx.lineTo(x*w,y*h);
  ctx.closePath();ctx.fill();
}
function letters(ctx,text,x,y,w,h,ink) {
  ctx.save();ctx.translate(x,y);ctx.fillStyle=ink;
  ctx.font='bold 80px Arial, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const word=Array.from(text),gap=13,advance=word.map(c=>ctx.measureText(c).width+gap);
  const len=advance.reduce((x,y)=>x+y,0)-gap;
  ctx.scale(w/len,h/57);
  let dx=-len/2;
  for(let i=0;i<word.length;i++) {
    ctx.fillText(word[i],dx+(advance[i]-gap)*.5,4);
    dx+=advance[i];
  }
  ctx.restore();
}
function paint(ctx,key,w,h,text,arrow=0) {
  if(key==='board') {
    ctx.fillStyle='#e5d6af';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#9a3924';ctx.fillRect(0,0,w,35);
    letters(ctx,'АВТОБУСЫ',w/2,18,170,20,ivory);
    letters(ctx,'В ГОРОД',70,59,101,18,'#303630');
    letters(ctx,'ИЗ ГОРОДА',w-69,59,109,18,'#303630');
    // Rows of entries in the two columns, without inventing a timetable.
    for(let i=0;i<6;i++)for(let j=0;j<2;j++) {
      const x=14+j*140,y=78+i*18;
      ctx.fillStyle='#8e826b';ctx.fillRect(x,y-2,114,1);
      ctx.fillStyle='#69584a';
      for(let c=0;c<8;c++)ctx.fillRect(x+14*c,y+3,5+(c*i+j)%6,4+(c+i*2)%3);
    }
    return;
  }
  if(key==='rail'||key==='give') {
    const turn=key==='give'?1:0;
    for(const [k,c]of [[0,'#b43923'],[.105,'#ffe58b']]) {
      const points=[[.5,k*1.72],[1-k,1-k*.69],[k,1-k*.69]];
      outline(ctx,w,h,points.map(([x,y])=>[x,turn?1-y:y]),c);
    }
    if(key==='rail') {
      const coal='#292825';ctx.fillStyle=coal;
      ctx.fillRect(47,106,71,5);ctx.fillRect(55,91,52,15);
      ctx.fillRect(86,78,16,21);ctx.fillRect(83,76,20,4);
      ctx.fillRect(61,79,5,20);ctx.fillRect(59,77,9,5);
      ctx.fillRect(73,85,7,8);
      for(const [x,y,r]of [[55,115,4],[69,115,6],[85,115,6],[101,115,6],
        [65,72,3],[69,66,4],[75,62,4],[82,60,4],[88,61,4]]) {
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle='#ffe58b';ctx.fillRect(90,83,8,7);
    }
    return;
  }
  const bus=key==='bus';
  const edge=(dx,dy)=>{
    const shape=arrow?[[dx,dy],[.84,dy],[1-dx,.5],[.84,1-dy],[dx,1-dy]]:
      [[dx,dy],[1-dx,dy],[1-dx,1-dy],[dx,1-dy]];
    return shape.map(([x,y])=>[arrow===-1?1-x:x,y]);
  };
  outline(ctx,w,h,edge(0,0),ivory);
  outline(ctx,w,h,edge(6/w,6/h),blue);
  letters(ctx,text,w*(.5-.067*arrow),h*.495,w*(bus?.60:arrow?.74:.86),h*(bus?.67:.53),ivory);
}

export function signs(ctx) {
  const uv={};
  const map=ctx.texture((c,size)=>{
    let i=8,j=8,row=0;
    for(const [key,[w,h,text,d]]of Object.entries(layouts)) {
      if(i+w+8>size){j+=row+11;i=8;row=0;}
      if(j+h+8>size)throw Error('Roadside atlas overflow');
      c.save();c.translate(i,j);paint(c,key,w,h,text,d);c.restore();
      const l=i/size,r=(i+w)/size,t=1-j/size,b=1-(j+h)/size;
      uv[key]=[[l,b],[r,b],[r,t],[l,t]];
      row=Math.max(row,h);i+=w+11;
    }
  },1024);
  const mat=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest:.55});
  function plate(key,at,heading,width,post=true) {
    const [x,y,z]=at,[w,h,,dir]=layouts[key];
    const height=width*h/w,r=width/2,a=height/2;
    const {p,box,loft}=sketch(ctx.tile(x,z),at,heading);
    const quad=ctx.tile(x,z,mat);
    quad.quad(p(-.052,-r,-a),p(-.052,r,-a),p(-.052,r,a),p(-.052,-r,a),tint(0xfffdf8),uv[key]);
    const tri=key==='rail'||key==='give';
    const top=key==='give'?-a:a;
    const points=tri?[[-r,-top],[r,-top],[0,top]]:
      dir?[[-r*dir,-a],[r*.68*dir,-a],[r*dir,0],[r*.68*dir,a],[-r*dir,a]]:
        [[-r,-a],[r,-a],[r,a],[-r,a]];
    loft([-.041,-.013].map(t=>points.map(([l,h])=>[t,l,h])),'#767770');
    if(!post)return;
    if(width>1.3)for(const h of [-a*.60,a*.60])box(-.012,.042,-r*.76,r*.76,h-.026,h+.026,'#615e50');
    for(const q of width>1.3?[-r*.65,r*.65]:[0]) {
      const s=width>1.3?.102:.038;
      const [xx,,zz]=p(s,q),low=ctx.height(xx,zz)-y,th=width>1.3?.061:.049;
      box(s-th,s+th,q-th,q+th,low-.21,a*(tri?-.10:.72),'#e0dbc4');
      box(s-th-.002,s+th+.002,q-th-.002,q+th+.002,low-.14,low+.36,'#383835');
      ctx.block(xx,zz,th+.018);
    }
  }
  return plate;
}
