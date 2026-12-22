// Всесвятская. Локальные оси вдоль конька и поперёк него, метры.
import * as THREE from 'three';
import { block, plane, wallFrame, concreteFinish, renderSign } from './architecture.js';
import { newtownMaterial, newtownPane, faceTile, ironDoor, notices } from './newtown_faces.js';
import { worksMaterial } from './works.js';
import { beam } from './plant.js';

const palette=new Map();
export function paint(value) {
  if (!palette.has(value)) palette.set(value,new THREE.Color(value));
  return palette.get(value);
}
export const plaster=paint('#e0ddcc'), pale=paint('#d0cabb'), stone=paint('#958d81'),
  dark=paint('#3d3e37'), tar=paint('#5b564c'), cream=paint('#eee8d9'), green=paint('#407565'),
  timber=paint('#8f6b49'), zinc=paint('#979d9a'), iron=paint('#505755'), blue=paint('#436782');
export const roofTones=Object.fromEntries(Object.entries({
  steel:'#94a4ac', zinc:'#bbc3c2', lead:'#818b90', slate:'#9ba2a2', green:'#426e56', pine:'#3b7159',
  marine:'#29739d', blue:'#395f96', cobalt:'#345790', ink:'#3c536f', plum:'#705859',
  red:'#b64437', rust:'#a8573e', brick:'#914137',
}).map(([key,s])=>[key,paint(s)]));
export const paints=s=>s.split(' ').map(paint);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const fade=x=>clamp(x)**2*(3-2*clamp(x));
export const radians=a=>a*Math.PI/180;
export function axes([x,z,l,w,angle]) {
  const v=radians(angle), c=Math.cos(v), s=Math.sin(v);
  return {
    l,w,c,s,
    xy:(u,d)=>[x+c*u-s*d,z+s*u+c*d],
    point:(u,d,y)=>[x+c*u-s*d,y,z+s*u+c*d],
    uv:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
  };
}
export function corners(box) {
  const {l,w,xy}=axes(box);
  return [xy(-l/2,-w/2),xy(l/2,-w/2),xy(l/2,w/2),xy(-l/2,w/2)];
}
export function wall(box,side,y) {
  const a=corners(box);
  return wallFrame(a[side],a[(side+1)%4],y);
}
export function covered(at,box) {
  const e=corners(box),y=at(box[0],box[1]);
  return {low:Math.min(y,...e.map(p=>at(...p))),high:Math.max(y,...e.map(p=>at(...p))),y};
}
// A small repeating greyscale surface. Texture colour is multiplied by the
// individual timber, metal or soil tone in the triangle stream.
function finish(kind) {
  const w=128, data=new Uint8Array(w*w*4);
  let key=359431;
  const rnd=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
  const grains=Float32Array.from({length:2048},rnd);
  for(let j=0;j<w;j++) for(let i=0;i<w;i++){
    const g=grains[(j>>3)*16+(i>>3)];
    let v=238+10*g-23*rnd();
    if(kind==='board') {
      const k=i%8;
      v+=12*grains[i>>3]-27*grains[(i>>3)*48+(j>>5)]-25*grains[i]-.8*Math.sin(13*j);
      if(k===0)v*=.5;
      if(k===1)v+=12;
      if((j===11||j===115)&&k===4)v*=.4;
    }else if(kind==='sheet'){
      const t=i%8;
      v*=t===0?.62:t===1?.82:t===6?1.08:.98;
      if(j%64===0)v*=.65;
    }else{
      v-=42*rnd()+9*grains[(j>>4)*8+(i>>4)];
      if(rnd()<.014)v*=.56;
    }
    const b=clamp(Math.round(v),0,255),k=(j*w+i)*4;
    data[k]=data[k+1]=data[k+2]=b; data[k+3]=255;
  }
  const map=new THREE.DataTexture(data,w,w);
  map.name='Всесвятская · '+kind;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map});
}

// Keep roofs, the glazing and building volume visible together. Only small
// freestanding fittings are culled early. DirectX reads all cells at export.
export function district(scene,Triangles,ground) {
  const mats={solid:worksMaterial,fine:worksMaterial,join:newtownMaterial(),board:finish('board'),
    sheet:finish('sheet'),soil:finish('gravel'),stone:concreteFinish(true),brick:concreteFinish(false,true)};
  const bins=new Map(), at=(x,z)=>ground.heightAt(x,z);
  function cell(x,z){
    const i=Math.floor(x/235),j=Math.floor(z/235),k=i*4096+j;
    if(!bins.has(k)){
      const group=new THREE.Group();
      group.name='Всесвятская '+i+'/'+j;
      const b={at,group};
      for(const name of Object.keys(mats))b[name]=new Triangles();
      bins.set(k,b);
    }
    return bins.get(k);
  }
  function finishCells(){
    const byDistance=[];
    for(const b of bins.values()){
      for(const [key,mat] of Object.entries(mats)){
        if(!b[key].position.length)continue;
        const m=b[key].mesh(mat);
        m.name='Всесвятская · '+key;
        m.castShadow=!['soil','join','fine'].includes(key);
        b.group.add(m);
        if(key==='fine'){
          m.geometry.computeBoundingSphere();
          const {center,radius}=m.geometry.boundingSphere;
          byDistance.push([m,center.x,center.z,(radius+210)**2]);
        }
      }
      scene.add(b.group);
    }
    bins.clear();
    return (x,z)=>{for(const [m,a,b,r] of byDistance)m.visible=(a-x)**2+(b-z)**2<r;};
  }
  return {cell,finishCells,at};
}
export function label(b,f,u,y,d,txt,w,h,bg='#23486b',fg='#f9f6e9'){
  if(typeof document!=='undefined')renderSign(b.group,f,u,y,d,txt,w,h,bg,fg,'street');
}
export function skin(batch,f,a,b,y,t,d,fill,scale=2.1,across=false){
  const p=f.point;
  const uv=(u,h)=>across?[h/scale,u/scale]:[u/scale,h/scale];
  batch.quad(p(a,y,d),p(b,y,d),p(b,t,d),p(a,t,d),fill,[uv(a,y),uv(b,y),uv(b,t),uv(a,t)]);
}
// Slim posts viewed from the street need the sides but no buried bottom.
export function post(batch,x,z,y,t,w,fill,cap=false){
  const k=w/2, corners=[[x-k,z-k],[x+k,z-k],[x+k,z+k],[x-k,z+k]];
  for(let i=0;i<4;i++){
    const [a,b]=corners[i],[c,d]=corners[(i+1)%4];
    batch.quad([a,y,b],[c,y,d],[c,t,d],[a,t,b],fill);
  }
  if(cap)batch.quad([x-k,t,z-k],[x-k,t,z+k],[x+k,t,z+k],[x+k,t,z-k],fill);
}
export function plumb(batch,p,w,h,fill){
  post(batch,p[0],p[2],p[1],p[1]+h,w,fill,true);
}
// Timber casing and mullions are outside the shared atlas so that the colour
// and number of lights can differ from opening to opening.
export function pane(b,f,u,y,w,h,key,trim=cream,kind='room',mode='',d=0){
  const x=u-w/2,X=u+w/2,T=y+h;
  const margin=mode==='carved'?.115:.076;
  plane(b.solid,f,x-margin,X+margin,y-margin,T+margin,d+.025,trim);
  const n=w>2.35?3:w>1.03?2:1;
  for(let i=0;i<n;i++){
    const a=x+i*w/n;
    newtownPane(b.join,f,a+.023,a+w/n-.023,y,T,d+.042,key+i,kind);
    if(i)plane(b.solid,f,a-.039,a+.039,y,T,d+.055,trim);
  }
  if(kind!=='loggia'&&h>1.08){
    const bar=y+h*(mode==='school'?.69:.739);
    plane(b.fine,f,x,mode==='school'?X:x+w/n,bar-.024,bar+.024,d+.061,trim);
  }
  if(mode!=='light'){
    const depth=d+(mode==='carved'?.18:.135);
    const p=f.point;
    b.fine.quad(p(x-.1,y-.048,d),p(X+.1,y-.048,d),p(X+.1,y-.073,depth),p(x-.1,y-.073,depth),pale);
    plane(b.fine,f,x-.1,X+.1,y-.115,y-.068,depth,pale);
  }
  if(mode==='carved'){
    const p=f.point;
    block(b.fine,f,x-.2,X+.2,T+.025,T+.135,d+.02,d+.16,trim);
    b.fine.face(p(x-.16,T+.135,d+.10),p(X+.16,T+.135,d+.10),p(u,T+.31,d+.10),trim);
    for(const side of [x-.057,X+.057]){
      plane(b.fine,f,side-.052,side+.052,y-.23,T+.12,d+.081,trim);
      b.fine.face(p(side-.052,y-.23,d+.081),p(side+.052,y-.23,d+.081),p(side,y-.33,d+.081),trim);
    }
  }
}
export function doorway(b,f,u,base,w,tone=green,kind='stair'){
  const a=u-w/2,c=u+w/2,y=base;
  plane(b.solid,f,a-.09,c+.09,y-.02,y+2.17,.038,tar);
  if(kind==='stair')faceTile(b.join,f,a,c,y,y+2.09,.06,ironDoor);
  else{
    plane(b.solid,f,a,c,y,y+2.09,.062,tone);
    if(kind==='porch'||kind==='double'){
      plane(b.fine,f,u-.015,u+.015,y,y+2.09,.074,dark);
      if(kind==='double')for(const q of [a,u])newtownPane(b.join,f,q+.085,q+w/2-.085,y+.92,y+1.91,.083,139,'entry');
    }else{
      block(b.fine,f,a+.115,c-.115,y+.16,y+.89,.061,.086,tone);
      newtownPane(b.join,f,a+.12,c-.12,y+1.06,y+1.93,.083,59,'entry');
    }
  }
  block(b.fine,f,a+.095,a+.128,y+.92,y+1.21,.08,.156,iron);
}
// Platform height derives from its street edge. Cap stair length for houses
// close to the carriageway. A solid underside prevents floating steps.
export function stoop(b,f,u,base=.36,w=1.78,depth=.84,roof=blue,style='flat'){
  const p=f.point,foot=p(u,0,depth+.62);
  const bottom=b.at(foot[0],foot[2])-foot[1]+.045;
  const n=clamp(Math.round((base-bottom)/.158),1,4);
  const run=Math.min(.285,(1.91-depth)/n);
  const a=u-w/2,c=u+w/2;
  block(b.solid,f,a,c,Math.min(-.28,bottom-.18),base,-.025,depth,stone);
  for(let j=1;j<n;j++){
    const h=base+(bottom-base)*j/n;
    block(b.solid,f,a+.035,c-.035,bottom-.21,h,depth+(j-1)*run-.015,depth+j*run,pale);
  }
  if(style==='bare')return;
  const hi=base+2.33;
  const cover=depth+.43;
  block(b.solid,f,a-.17,c+.17,hi,hi+.126,-.055,cover,roof);
  for(const x of [a+.085,c-.085]){
    if(style==='post'){
      plumb(b.solid,p(x,base,depth-.1),.087,hi-base,roof);
    }else beam(b.fine,p(x,hi-.56,.025),p(x,hi,cover-.12),.044,.055,iron);
    if(n>=3){
      const e=depth+(n-1)*run-.13;
      beam(b.fine,p(x,base+.85,.02),p(x,base+.85,depth-.08),.055,.055,iron);
      beam(b.fine,p(x,base+.85,depth-.08),p(x,bottom+.94,e),.055,.055,iron);
      beam(b.fine,p(x,bottom+.055,e),p(x,bottom+.94,e),.054,.05,iron);
    }
  }
  if(style==='flat'&&f.length>18){
    block(b.fine,f,c+.16,c+1.01,base+1.05,base+1.75,.01,.12,timber);
    faceTile(b.join,f,c+.2,c+.97,base+1.09,base+1.7,.13,notices);
  }
}


export function roof(b,box,y,rise,fill,opts={}){
  const {l,w,point:q}=axes(box), e=opts.over??.38;
  const L=l/2+e,W=w/2+e, hip=clamp(opts.hip??0,0,L-.08), apex=L-hip;
  const top=y+rise, lip=y-.08;
  const c=opts.trim??tar, front=opts.gable??c;
  const tl=q(-L,-W,lip),tr=q(L,-W,lip),br=q(L,W,lip),bl=q(-L,W,lip);
  const left=q(-apex,0,top), right=q(apex,0,top);
  const u=L/2.2,v=apex/2.2,d=Math.hypot(W,rise)/2.2;
  b.sheet.quad(tl,tr,right,left,fill,[[-u,0],[u,0],[v,d],[-v,d]]);
  b.sheet.quad(br,bl,left,right,fill,[[u,0],[-u,0],[-v,d],[v,d]]);
  for(const s of [-1,1]){
    const A=q(L*s,-W,lip),B=q(L*s,W,lip),C=q(apex*s,0,top);
    if(hip>.01){
      b.sheet.face(A,B,C,fill,[[-W/2.2,0],[W/2.2,0],[0,Math.hypot(hip,rise)/2.2]]);
      if(!opts.small)for(const p of [A,B])beam(b.fine,p,C,.077,.087,fill);
    }else{
      const t=l/2*s;
      b.board.face(q(t,-w/2,y-.14),q(t,w/2,y-.14),q(t,0,top),front,
        [[-w/4,0],[w/4,0],[0,rise/2]]);
      for(const p of [A,B])b.solid.quad(p,C,[C[0],C[1]-.14,C[2]],[p[0],lip-.14,p[2]],c);
      if(rise>1.35&&!opts.small){
        const f=wall(box,s>0?1:3,y), mid=f.length/2;
        for(const n of (opts.vents===2?[-1.92,1.92]:[0])){
          const t=mid+n;
          plane(b.solid,f,t-.35,t+.35,.21,.94,.035,c);
          plane(b.solid,f,t-.27,t+.27,.24,.86,.043,dark);
          for(let k=0;k<6;k++)plane(b.fine,f,t-.26,t+.26,.27+k*.1,.302+k*.1,.057,stone);
        }
      }
    }
    const ds=s*W;
    b.solid.quad(q(-L,ds,lip),q(L,ds,lip),q(L,ds,lip-.133),q(-L,ds,lip-.133),c);
    if(!opts.small){
      b.solid.quad(q(-L,ds,lip-.133),q(L,ds,lip-.133),q(L,s*w/2,lip-.133),q(-L,s*w/2,lip-.133),c);
      const f=wall(box,s===1?2:0,y);
      for(const x of (opts.drains??(l>40?[.41,l*.5,l-.41]:[s===1?.44:l-.44]))){
        const p=f.point;
        beam(b.fine,p(x,-.16,e),p(x,-.46,.128),.092,.086,zinc);
        beam(b.fine,p(x,-.46,.128),p(x,opts.drain??-2.3,.128),.095,.094,zinc);
      }
    }
  }
  if(!opts.small)beam(b.solid,left,right,.133,.112,fill);
}
export function stack(b,box,u,d,foot,h,w=.66,fill=stone){
  const {xy}=axes(box), [x,z]=xy(u,d);
  const f=wall([x,z,w,w,box[4]],0,foot);
  block(b.solid,f,0,w,0,h,-w,0,fill);
  block(b.solid,f,-.09,w+.09,h-.24,h-.11,-w-.09,.09,tar);
  block(b.fine,f,.07,w-.07,h,h+.04,-w+.07,-.07,dark);
}

// Mitered ribbon with local crossfall. All samples of adjacent bands share
// the same vertices, including the sloped approaches at level crossings.
export function strip(batch,at,line,width,fill,lift=.10,step=2.7,offset=0,skirt=false) {
  if(line.length<2)return;
  const sides=[];
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,c]=line[i], d=Math.hypot(a-x,c-z)||1;
    sides.push([(z-c)/d,(a-x)/d]);
  }
  const norm=line.map((_,i)=>{
    const [x,z]=sides[Math.max(0,i-1)], [a,c]=sides[Math.min(i,sides.length-1)];
    const k=1/Math.max(.78,1+x*a+z*c);
    return [(a+x)*k,(c+z)*k];
  });
  let start=null,s0=0;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,c]=line[i],dist=Math.hypot(a-x,c-z);
    if(dist<.015)continue;
    const [u,v]=norm[i-1], [U,V]=norm[i], n=Math.ceil(dist/step);
    for(let j=start?1:0;j<=n;j++){
      const t=j/n, rx=x+(a-x)*t, rz=z+(c-z)*t;
      const vertex=(w)=>{
        const A=rx+(offset+w)*(u+(U-u)*t), B=rz+(offset+w)*(v+(V-v)*t);
        const y=at(A,B);
        return [A,typeof lift==='number'?y+lift:lift(A,B,y),B];
      };
      const r=vertex(-width/2), l=vertex(width/2), s=s0+dist*t;
      if(start){
        const [R,L,S]=start;
        batch.quad(R,r,l,L,fill,[[S/4,0],[s/4,0],[s/4,width/4],[S/4,width/4]]);
        if(skirt){
          const bottom=p=>[p[0],at(p[0],p[2])-.09,p[2]];
          for(const [p,q] of [[R,r],[l,L]])batch.quad(p,q,bottom(q),bottom(p),fill);
        }
      }
      start=[r,l,s];
    }
    s0+=dist;
  }
}
export function patch(batch,at,box,fill,lift=.04,step=3) {
  const {l,w,xy}=axes(box), n=Math.ceil(w/step);
  for(let k=0;k<n;k++){
    const d=((k+.5)/n-.5)*w;
    strip(batch,at,[xy(-l/2,d),xy(l/2,d)],w/n,fill,lift,step);
  }
}
export function bench(b,x,z,a,tone=timber){
  const y=b.at(x,z), f=wall([x,z,1.88,.04,a],0,y);
  for(const u of [.17,1.71]){
    block(b.fine,f,u-.045,u+.045,-.09,.465,-.18,.18,iron);
    block(b.fine,f,u-.043,u+.043,.395,.91,-.24,-.18,iron);
  }
  for(let i=0;i<3;i++)block(b.fine,f,0,1.88,.446,.505,-.22+i*.164,-.078+i*.164,tone);
  for(let i=0;i<2;i++)block(b.fine,f,0,1.88,.60+i*.165,.742+i*.165,-.183,-.13,tone);
}

