import * as THREE from 'three';
import plan from './takman.json';
import { corners } from './takman_site.js';
import { wallFrame, block, plane } from './architecture.js';
import { beam, pipe, shell } from './plant.js';
import { groundedVehicleFrame, drawVehicle } from './vehicles.js';
import { lodges, lodgeSites } from './takman_lodges.js';
import { skiArea, mountSites } from './takman_ski.js';

const C=t=>new THREE.Color(t);
const lead=C('#3d504e'),white=C('#fffcea'),oak=C('#895337'),ice=C('#9cb6c4');
const shades=['#207955','#246197','#bc3333','#212e36','#1876ae','#923a57'];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
export function mountainLabel(x,z) {
  if(x<-2630||z<-7600||x>-959||z>-6350)return '';
  let nearest=Infinity, name='';
  for(const p of plan.slopes)for(let k=1;k<p.points.length;k++){
    const a=p.points[k-1],b=p.points[k],u=b[0]-a[0],v=b[1]-a[1];
    const f=THREE.MathUtils.clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);
    const d=dist([x,z],lerp(a,b,f));
    if(d<p.width*.5+4&&d<nearest){nearest=d;name=p.number+' · '+p.name;}
  }
  return name?'Такман · '+name:'Такман';
}

export function resortMap(ctx,zoom) {
  const line=points=>{
    ctx.beginPath();
    for(const [x,z] of points)ctx.lineTo(x,z);
  };
  ctx.save();
  for(const [w,p] of plan.roads){
    line(p);ctx.lineWidth=Math.max(w,1.1/zoom);ctx.strokeStyle='#fffbed';ctx.stroke();
  }
  ctx.fillStyle='#8fb9c0';line(plan.pond);ctx.fill();
  for(const q of plan.houses){ctx.fillStyle='#975745';line(corners(q));ctx.fill();}
  for(const p of plan.slopes){
    line(p.points);ctx.strokeStyle='#fffff3ce';ctx.lineWidth=Math.max(2/zoom,p.width);ctx.stroke();
    ctx.strokeStyle=shades[p.level];ctx.lineWidth=Math.max(1.1/zoom,p.width*.17);ctx.stroke();
  }
  ctx.strokeStyle=ctx.fillStyle='#493e35';
  for(const p of plan.lifts){
    line(p.line);ctx.lineWidth=1.4/zoom;ctx.stroke();
    const [a,b]=p.line;
    for(const s of p.supports){
      const [x,z]=lerp(a,b,s/dist(a,b));
      ctx.beginPath();ctx.arc(x,z,2/zoom,0,Math.PI*2);ctx.fill();
    }
  }
  if(zoom>.35)for(const p of plan.slopes) {
    const [x,z]=p.points[Math.floor(p.points.length*.4)];
    ctx.fillStyle=shades[p.level];ctx.beginPath();ctx.arc(x,z,9/zoom,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+11/zoom+'px Arial';ctx.fillText(p.number,x,z);
  }
  ctx.restore();
}

// Baked sign atlas shared by the lodges, the terminals and all trail markers.
function signAtlas(root,Triangles) {
  const sheet=document.createElement('canvas'),batch=new Triangles(),lookup=new Map();
  sheet.width=sheet.height=2048;
  const ctx=sheet.getContext('2d'),N=512,M=256;
  function write(f,u,y,depth,w,h,text,paper='#194c50',ink='#fff9e9') {
    const key=[text,paper,ink,w/h].join('|');
    if(!lookup.has(key)){
      const i=lookup.size, x=(i%4)*N,v=Math.floor(i/4)*M;
      if(v>=sheet.height)throw Error('Слишком много указателей Такмана');
      ctx.save();ctx.translate(x,v);
      ctx.fillStyle=paper;ctx.fillRect(0,0,N,M);ctx.fillStyle=ink;
      ctx.textAlign='center';ctx.textBaseline='middle';
      const lines=text.split('|');
      for(let row=0;row<lines.length;row++) {
        const weight=lines.length===1?1:row===0?.59:.36;
        ctx.font='900 '+Math.round(M*weight*.82)+'px Arial';
        const ratio=Math.min(N*.89/ctx.measureText(lines[row]).width,N*h/(w*M));
        ctx.save();ctx.scale(ratio,1);
        ctx.fillText(lines[row],N/(2*ratio),M*(lines.length===1?.54:row===0?.35:.79));ctx.restore();
      }
      ctx.restore();lookup.set(key,[x,v]);
    }
    const [x,v]=lookup.get(key),l=(x+3)/2048,r=(x+N-3)/2048,lo=1-(v+M-3)/2048,hi=1-(v+3)/2048;
    const a=u-w/2,b=u+w/2;
    batch.quad(f.point(b,y,depth),f.point(a,y,depth),f.point(a,y+h,depth),f.point(b,y+h,depth),white,
      [[l,lo],[r,lo],[r,hi],[l,hi]]);
  }
  return {write,finish(){
    const map=new THREE.CanvasTexture(sheet);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    root.add(batch.mesh(new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide})));
  }};
}

// Sample both across and along a strip, so the road and its shoulders follow
// the same triangles as the walking surface even on the bends below the lift.
function ribbon(batch,at,points,w,tone,dy=.07) {
  const edges=points.map(([x,z],i)=>{
    const p=points[i-1],q=points[i+1];
    const a=p?[(p[1]-z)/dist(p,[x,z]),(x-p[0])/dist(p,[x,z])]:null;
    const b=q?[(z-q[1])/dist(q,[x,z]),(q[0]-x)/dist(q,[x,z])]:null;
    const [u,v]=a&&b?[(a[0]+b[0])*.5,(a[1]+b[1])*.5]:a||b;
    const scale=w*.5/Math.max(.6,u*u+v*v);
    return [[x+scale*u,z+scale*v],[x-scale*u,z-scale*v]];
  });
  const cols=Math.ceil(w/1.2);
  let prev;
  for(let i=1;i<edges.length;i++) {
    const n=Math.ceil(dist(points[i-1],points[i])/1.2);
    for(let j=i===1?0:1;j<=n;j++){
      const a=lerp(edges[i-1][0],edges[i][0],j/n),b=lerp(edges[i-1][1],edges[i][1],j/n);
      const row=[];
      for(let c=0;c<=cols;c++){
        const [x,z]=lerp(a,b,c/cols);
        row.push([x,at(x,z)+dy,z]);
        if(c&&prev)batch.quad(prev[c-1],row[c-1],row[c],prev[c],tone);
      }
      prev=row;
    }
  }
}
function forecourt({at,b,trim,paving,polygon,summer,winter,write}) {
  const tones={access:C('#807f76'),forest:C('#b09a79'),court:C('#a49a8a'),walk:C('#c2b597')};
  for(const [w,p,kind] of plan.roads)ribbon(paving,at,p,w,tones[kind],kind==='access'?.112:kind==='walk'?.06:.09);
  for(const q of plan.pads.slice(0,4)){
    const [a,b,c,d]=corners(q);
    ribbon(paving,at,[lerp(a,d,.5),lerp(b,c,.5)],q[4],C(q[5]==='parking'?'#948f84':'#b4aa96'),.045);
  }
  polygon(summer,[plan.pond],12.45,C('#4e827f'));
  polygon(winter,[plan.pond],12.45,ice);
  const paints=['#d5d0bf','#344350','#9b352a','#dcdacf','#555b59','#31506e','#7d8d92','#f0e6cc'];
  for(const [k,[x,z,heading]] of plan.cars.entries()){
    const model=['niva','vaz2107','vaz2109','niva','vaz2109'][k%5];
    const frame=groundedVehicleFrame([x,z],heading,1,(x,z)=>at(x,z)+.045,[[-1.24,.83,.299,.19],[1.20,.83,.299,.19]]);
    const opts={paint:paints[(k*5)%paints.length]};
    drawVehicle(b,model,frame,opts);
    drawVehicle(trim,model,frame,opts,true);
    if(k%3===1){
      const rack=model==='niva'?1.67:1.47;
      for(const s of [-.64,.3])beam(trim,frame(s,-.75,rack),frame(s,.75,rack),.074,.09,lead);
      for(const t of [-.18,.18]){
        const base=rack+.08;
        beam(trim,frame(-1.07,t,base),frame(.86,t,base),.13,.067,C('#d68d35'));
      }
    }
  }
  const flags=[[-2031,-6844],[-2029,-6841],[-2027,-6838],[-2039,-6857],[-2018,-6755],[-2020,-6732]];
  for(const [i,[x,z]]of flags.entries()){
    const y=at(x,z),tone=C(['#ac3e33','#166668','#e69832'][i%3]);
    shell(b,x,z,y-.12,y+6.4,.075,.045,lead,7);
    const f=wallFrame([x,z],[x+1.32,z+.31],y);
    plane(b,f,0,f.length,3.2,6.35,0,tone);
    plane(b,f,0,f.length,5.6,5.74,.006,white);
    b.face(f.point(.18,4.16,.018),f.point(.68,5.31,.018),f.point(1.18,4.16,.018),white);
  }
  for(const [x,z,a] of [[-2033,-6690,95],[-2020,-6717,95],[-2019,-6756,83],[-2044,-6803,74],[-2051,-6853,69],[-2015,-6842,125]]){
    const y=at(x,z),t=a*Math.PI/180;
    const end=[x+1.85*Math.sin(t),y+6.55,z-1.85*Math.cos(t)];
    shell(b,x,z,y-.2,y+6.38,.13,.067,lead,7);
    beam(b,[x,y+6.25,z],end,.1,.12,lead);
    beam(b,end,[end[0]+Math.sin(t)*.72,end[1],end[2]-Math.cos(t)*.72],.32,.19,white);
  }
  const entrance=wallFrame([-2032.5,-6700],[-2038,-6699.4],at(-2035,-6699.7));
  for(const q of [.31,5.1])block(b,entrance,q-.13,q+.13,-.45,3.15,-.13,.13,oak);
  block(b,entrance,0,5.4,.87,3.14,-.17,.15,oak);
  write(entrance,2.7,1,.16,5.14,2,'ТАКМАН|ГОРНОЛЫЖНЫЙ КУРОРТ');
}

export function createTakman(scene,ground,Triangles,polygon,collision,season) {
  const root=new THREE.Group();root.name='Гора Такман';scene.add(root);
  lodgeSites(plan,collision);mountSites(plan,collision);
  collision.insert([plan.pond]);
  for(const [x,z,a] of plan.cars)collision.insert([corners([x,z,a-90,4,1.69])]);
  let winter=true,move,show;
  const material=()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  function build(){
    const atlas=signAtlas(root,Triangles);
    const site={at:ground.heightAt,root,Triangles,polygon,write:atlas.write,shades};
    const names=['b','roof','trim','summer','winter','paving'];
    for(const name of names)site[name]=new Triangles();
    lodges(site,plan);
    forecourt(site);
    move=skiArea(site,plan);
    atlas.finish();
    const parts={};
    for(const name of names){
      const m=parts[name]=site[name].mesh(material());
      m.castShadow=['b','roof','trim'].includes(name);
      root.add(m);
    }
    show=(x,z)=>{
      parts.trim.visible=Math.hypot(x+1980,z+6910)<1330;
      parts.summer.visible=!winter;
      parts.winter.visible=winter;
      for(const k of ['roof','paving']){
        const m=parts[k].material;
        if(m.vertexColors===winter){
          m.vertexColors=!winter;
          m.color.set(!winter?0xffffff:k==='roof'?0xe2ebf2:0xbac2c6);
          m.needsUpdate=true;
        }
      }
    };
  }
  return {
    get winter(){return winter;},
    setWinter(value){winter=value;},
    update(x,z,time){
      const r=Math.hypot(x+1770,z+7040);
      season.snow.value=winter?1-THREE.MathUtils.smoothstep(r,1380,2450):0;
      root.visible=r<2950;
      if(!root.visible)return;
      if(!move)build();
      show(x,z);move(x,z,time,winter);
    }
  };
}
