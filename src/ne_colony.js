// Всесвятская · ИК-10. Контур и силуэты из OpenStreetMap, вид с Дорожной.
// Вся огороженная площадь остаётся единым препятствием для прогулки.
import * as THREE from 'three';
import {wallFrame, block, plane} from './architecture.js';
import {axes, corners, fade, district, pane, roof, strip, bench, post, skin,
  paint, paints, cream, iron, stone, zinc, pale, tar, dark} from './ne_vse_geometry.js';
import {baseWalls} from './ne_vse_houses.js';
import {gradeBuilding} from './ne_vse_layout.js';
import lot from './ne_colony.json';

const {front,blocks}=lot;
const box=front.box, {l,w,xy,uv}=axes(box);
const entrance=-2, angle=box[4];
const porch=[...xy(entrance,w/2+1.34),7.66,2.84,angle];
const benches=[-15.5,6.75].map(u=>[...xy(u,w/2+1.6),1.9,.46,angle+180]);
const exterior=[...lot.ring].reverse();
const shapes=blocks.map(b=>b.ring||corners(b.box));
export const modernFootprints=[front.ring,corners(porch),...shapes];
export const places=[{
  era:'modern',title:'Всесвятская · ИК-10',subtitle:'Исправительная колония № 10 · вид с Дорожной',
  x:15356.96,z:-6157.42,heading:60.5,pitch:5,fov:64,walk:true,
  aliases:'Всесвятская колония колонии ИК-10 ИК 10 ИК10 исправительная колония № 10 Десятка ГУФСИН Дорожная улица',
}];
export const trees=[
  [-39,16,2.25],[-35,13,1.72],[-33,11.6,1.2],[-20,10.1,1.17],[-18.85,10.2,.94],
  [-10.6,9.38,.91],[-9.5,9.41,1.15],[10.5,9.7,1.21],[11.6,9.8,1.04],
  [17.3,10.5,1.18],[19.1,10.65,1.75],[24.5,13.4,1.17],[26.2,13.6,1.85],
].map(([u,d,h],i)=>[...xy(u,d),h,6,i%6]);

// У крыльца ровная площадка. На подходе грунт плавно спускается к Дорожной.
// Дальние корпуса получают свои отметки, общий уклон посёлка сохраняется.
export function grades(ground){
  const y=ground.heightAt(...xy(entrance,w/2));
  const apron={
    bounds:[15342,-6206,15420,-6129],spacing:1.6,
    gradeGround(x,z,natural){
      const [u,d]=uv(x,z);
      const dy=Math.max(0,d-w/2-4.65), dx=Math.max(0,Math.abs(u)-l/2-1);
      const r=Math.hypot(dx/9,Math.max(0,-d-w/2-1.5)/9,dy/12);
      if(r>=1)return;
      const weight=fade(1-r);
      return {y:natural+(y-.032*dy-natural)*weight,distance:r*9,weight};
    }
  };
  return [apron,...blocks.map(s=>gradeBuilding(ground,{...s,kind:'hall'}))];
}

const panels=paints('#c2bdad #bbb7ab #c5c2b9 #bebdb3 #b9b6a8 #c2c0b2');
const joints=paint('#9e9c91'), toe=paint('#817e72'), ledge=paint('#aea99b');
// Высота ряда панелей ступенчато меняется вместе с рельефом.
// Короткие участки вдоль уличного корпуса заменены его торцами и фасадом.
function enclosure(region){
  const inset=front.ring;
  for(let i=0;i<exterior.length;i++){
    const a=exterior[i],c=exterior[(i+1)%exterior.length];
    const abuts=p=>inset.some(q=>q[0]===p[0]&&q[1]===p[1]);
    if(abuts(a)&&abuts(c))continue;
    const f=wallFrame(a,c,0),p=f.point,n=Math.ceil(f.length/3.7);
    let y0=region.at(...a),previous=y0+3.23;
    for(let j=0;j<n;j++){
      const s=j*f.length/n,t=(j+1)*f.length/n;
      const [x,,z]=p(s,0),[X,,Z]=p(t,0),b=region.cell(x,z);
      const Y=region.at(X,Z),h=region.at((x+X)/2,(z+Z)/2);
      const y=Math.round(5*h)/5,top=y+3.22,base=Math.min(Y,y0,h)-.46;
      const tint=panels[(i*13+j*7+Math.floor(j/6))%panels.length];
      skin(b.stone,f,s,t,base,top,-.11,joints,2.72);
      skin(b.stone,f,s,t,base,top,.11,tint,2.72);
      plane(b.solid,f,s,t,base,y+.29,.12,toe);
      plane(b.solid,f,s,t,top-.205,top-.118,.12,joints);
      block(b.solid,f,s,t,top-.13,top,-.16,.16,ledge);
      post(b.solid,x,z,base,Math.max(previous,top)+.044,.34,joints,true);
      if(j===n-1)post(b.solid,X,Z,base,top+.044,.34,joints,true);
      y0=Y;previous=top;
    }
  }
}

const walls=paints('#c3bda9 #c5c2b6 #c7bba5 #c5bcaf #babcb3');
const tops=paints('#9fa9ac #8c9597 #77878f #87a2a9 #91aebc');
const panes=paints('#5b686a #546166 #4f5c61 #5a6561');
function skyline(region,s,r){
  const [x,z,length,width]=s.box,b=region.cell(x,z),Y=b.at(x,z);
  const small=length<18, rows=small?1:width>12&&width<16&&z>-6200?3:2;
  const tint=walls[s.id%walls.length], cover=tops[s.id%tops.length];
  const h=small?3.52:width>21?8.32:rows*2.87+.57;
  const frames=baseWalls(b,s,r,Y,h,.34,tint,b.stone,false,false);
  for(const f of frames){
    const n=Math.floor(f.length/(width>21?6.32:4.11));
    if(n<2||small)continue;
    plane(b.solid,f,0,f.length,h-.22,h,.016,tar);
    for(let i=0;i<n;i++){
      const a=(i+.5)*f.length/n,d=width>21?1.49:.89;
      for(let k=0;k<rows;k++){
        const v=width>21?1.52+3.43*k:1.27+2.84*k;
        plane(b.solid,f,a-d,a+d,v,v+1.34,.032,panes[(i+k+s.id)%4]);
        plane(b.solid,f,a-.04,a+.04,v,v+1.34,.047,pale);
      }
    }
  }
  if(!s.ring)roof(b,s.box,Y+h,small?.68:1.52,cover,{small:true,gable:tint,over:.27});
  else{
    const pos=r.map(([a,c])=>[a,Y+h,c]);
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(...p)),[])){
      b.solid.face(pos[i],pos[j],pos[k],cover);
    }
  }
}

const plaster=paint('#ebe9df'), chalk=paint('#f5f2e7'), pearl=paint('#d7d6c9'), edge=paint('#8b877a');
const russet=paint('#b06046'), seam=paint('#874535');
const gold=paint('#b69352'), green=paint('#23874e'), shadow=paint('#1b6342'), trim=paint('#459a63');

// Цвет двери, рисунок филёнок и пропорции вывески по фотографии учреждения.
// Одна текстура таблички применяется в браузере и попадает в выгрузку для DirectX.
function plaque(b,f,u){
  const y=2.86;
  block(b.solid,f,u-.55,u+.55,y-.38,y+.38,.036,.105,gold);
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=512;
  const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,160,520);
  bg.addColorStop(0,'#ae8841');bg.addColorStop(.6,'#caab68');bg.addColorStop(1,'#bc9956');
  ctx.fillStyle=bg;ctx.fillRect(0,0,768,512);
  ctx.fillStyle='#e7dbb3';ctx.beginPath();
  ctx.moveTo(352,22);ctx.lineTo(416,22);ctx.lineTo(416,72);
  ctx.quadraticCurveTo(416,90,384,101);ctx.quadraticCurveTo(352,90,352,72);ctx.fill();
  ctx.fillStyle='#3b2d28';ctx.textAlign='center';
  for(const [line,v,size] of [
    ['ФЕДЕРАЛЬНАЯ СЛУЖБА',134,32],['ИСПОЛНЕНИЯ НАКАЗАНИЙ',168,32],
    ['ГУФСИН  РОССИИ',260,76],['по Пермскому краю',328,65],
    ['Федеральное казённое учреждение',425,33],['ИСПРАВИТЕЛЬНАЯ КОЛОНИЯ № 10',464,34],
  ]){
    ctx.font='bold '+size+'px Georgia, serif';ctx.fillText(line,384,v,693);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.name='Всесвятская · табличка ИК-10';
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.074,.735),new THREE.MeshLambertMaterial({map}));
  sign.name=map.name;sign.position.set(...f.point(u,y,.117));
  sign.rotation.y=Math.atan2(f.nx,f.nz);
  b.group.add(sign);
}

function door(b,f,collision){
  const u=f.length/2;
  block(b.solid,f,u-.561,u+.561,.244,2.418,.033,.11,shadow);
  block(b.solid,f,u-.49,u+.49,.29,2.36,.106,.138,green);
  const panel=(y,h)=>{
    // Приподнятые кромки двух филёнок.
    const shape=[[-.351,.12],[-.27,.07],[-.22,.03],[0,0],[.22,.03],[.27,.07],[.351,.12],
      [.351,.86],[.24,.91],[.16,.98],[0,1],[-.16,.98],[-.24,.91],[-.351,.86]];
    const q=(i,k,d)=>f.point(u+shape[i][0]*k,y+h*(.5+(shape[i][1]-.5)*k),d);
    for(let i=0;i<shape.length;i++){
      const j=(i+1)%shape.length;
      b.fine.quad(q(i,1,.14),q(j,1,.14),q(j,.9,.156),q(i,.9,.156),i<6?shadow:trim);
      b.fine.face(q(i,.9,.156),q(j,.9,.156),f.point(u,y+h*.5,.156),green);
    }
  };
  panel(.399,.816);panel(1.4,.83);
  block(b.fine,f,u+.35,u+.394,1.229,1.295,.14,.233,dark);
  block(b.fine,f,u+.208,u+.394,1.255,1.295,.218,.254,dark);
  block(b.solid,f,u-1.77,u+1.77,-.48,.163,-.07,1.10,stone);
  block(b.solid,f,u-1.66,u+1.66,.143,.294,-.07,.776,pale);
  plane(b.solid,f,u-.61,u+.61,.257,.304,.16,iron);
  if(collision.flight)collision.flight(f,u-1.66,u+1.66,.776,.324,.294,.131,2);
  plaque(b,f,u);
}

function frontage(b,collision){
  const y=b.at(...xy(entrance,w/2)),eaves=6.99;
  const frames=baseWalls(b,front,corners(box),y,eaves,.47,pearl,b.brick);
  for(const [i,f] of frames.entries()){
    const side=i===1||i===3, L=f.length;
    const n=side?4:13;
    plane(b.solid,f,0,L,3.416,3.526,.021,plaster);
    block(b.solid,f,-.041,L+.041,eaves-.38,eaves-.23,-.035,.137,cream);
    for(const a of [0,L-.48]){
      block(b.solid,f,a,a+.48,.466,eaves-.39,-.018,.078,plaster);
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*L/n;
      for(let k=0;k<2;k++){
        if(i===2&&k===0&&Math.abs(u-(L*.5-entrance))<4.96)continue;
        pane(b,f,u,1.221+3.081*k,side?1.39:1.62,1.526,26*j+7*k+2*i,chalk,'hall','school');
      }
    }
  }
  roof(b,box,y+eaves,2.51,russet,{over:.47,trim:seam,gable:plaster,drain:-6.71,drains:[.62,4*l/13,9*l/13,l-.62]});
  const gate=baseWalls(b,front,corners(porch),y,3.542,.269,plaster,b.stone);
  const f=gate[2],L=f.length;
  for(const u of [1.33,L-1.33])pane(b,f,u,1.18,1.236,1.394,Math.round(71*u),chalk,'hall');
  for(const [i,q] of gate.entries()){
    if(i===0)continue;
    block(b.solid,q,-.08,q.length+.08,3.331,3.432,-.048,.10,cream);
    block(b.solid,q,-.24,q.length+.24,3.452,3.604,-.25,.242,zinc);
  }
  block(b.solid,f,0,L,3.536,3.625,-porch[3],0,zinc);
  door(b,f,collision);
}

const gravel=paint('#b9ac91'),stoneDust=paint('#aaa28c'),edgeGrass=paint('#968c72');
const path=[xy(entrance,11.38),xy(entrance,25.64)];
export const modernMapRoads=[['path',2,'',false,false,path.flat()]];
function apron(b){
  const {at}=b;
  // Асимметричное расширение грунтовой дороги по видимой кромке щебня.
  // Сетка не даёт широкой площадке срезать склон.
  const bands=[[-31,24,25],[-27,18,26],[-24,12,26],[-21,9,26],[-17,8.59,26],
    [-10,8.36,26],[-4,8.27,26],[3,8.5,26],[6,12,26],[8,16,26],[12,24,26]];
  let last;
  for(let i=1;i<bands.length;i++){
    const [a,d,D]=bands[i-1],[c,h,H]=bands[i],count=Math.ceil((c-a)/.83);
    for(let j=i===1?0:1;j<=count;j++){
      const k=j/count,u=a+(c-a)*k,s=d+(h-d)*k,t=D+(H-D)*k;
      const row=[];
      for(let n=0;n<=22;n++){
        const v=s+(t-s)*n/22,[x,z]=xy(u,v);
        row.push([x,at(x,z)+.073,z]);
        if(n&&last){
          const q=[last[n-1],row[n-1],row[n],last[n]];
          b.soil.quad(...q,n<=2?edgeGrass:n<=4?stoneDust:gravel,q.map(p=>[p[0]/3.4,p[2]/3.4]));
        }
      }
      last=row;
    }
  }
  strip(b.soil,at,[xy(-21.5,8.02),xy(21.48,8.02)],.82,pale,.093,1.15);
  strip(b.soil,at,path,2.29,edge,.094,1.14);
  strip(b.soil,at,path,2.17,pale,.108,1.14);
  for(let i=0;i<10;i++){
    const d=11.92+i*1.424;
    strip(b.fine,at,[xy(entrance-1.08,d),xy(entrance+1.08,d)],.025,edge,.118,.68);
  }
  for(const [x,z,,,a] of benches)bench(b,x,z,a,paint('#7c6753'));
}

export function build(ground,scene,{Triangles,collision,modern}){
  // Ограждение меняет материал, а граница для пешеходов общая для обеих эпох.
  collision.insert([exterior]);
  const now=modern?.(scene,collision)??{scene,collision};
  const region=district(now.scene,Triangles,ground);
  const b=region.cell(box[0],box[1]);
  for(const q of [porch,...benches])now.collision.insert([corners(q)]);
  for(const [i,s] of blocks.entries())skyline(region,s,shapes[i]);
  enclosure(region);
  frontage(b,now.collision);
  apron(b);
  return region.finishCells();
}
