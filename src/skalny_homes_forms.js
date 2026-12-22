// Общие поверхности домов и дворов Скального. Для досок, венцов и волнистых
// кровель достаточно повторяемого рельефа в цвете. Грани оставлены у откосов,
// капельников, козырьков и тех деталей, которые влияют на силуэт.
import * as THREE from 'three';
import { block, concreteFinish, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { newtownPane, newtownMaterial } from './newtown_faces.js';
import { frames, clamp, paint, surface, xz, mix, tone, trim, shadow, metal, zinc } from './newtown_forms.js';

export { block, plane, wallFrame, beam, frames, clamp, paint, surface, xz, mix, tone, trim, shadow, metal, zinc };
export const stone=paint('#938b7e'),oldWood=paint('#7e624b'),asphalt=paint('#787972'),roadDust=paint('#aca088');
export const white=paint('#e3decb'),dark=paint('#494740'),sides=[-1,1];
export const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export const dist=(a,b)=>Math.hypot(b[0]-a[0],b[2]-a[2]);
export function seed(id){
  let k=240517;
  for(let i=0;i<id.length;i++) k=Math.imul(k^id.charCodeAt(i),16777619);
  return k>>>0;
}
export const sample=(a,k)=>a[(k>>>0)%a.length];
export const dotAt=(c,f,u,d)=>c.at(...xz(f.point(u,0,d)))-f.point(0,0)[1];
export const g=(at,[x,z],h=0)=>[x,at(x,z)+h,z];

function finish(kind){
  const wood=kind!=='волны',log=kind==='бревно',aged=kind==='обшивка';
  const W=512,H=256, mapData=new Uint8Array(W*H*4);
  let k=31;
  const random=()=>(k=Math.imul(1664525,k)+1013904223>>>0)/4294967296;
  const rows=Array.from({length:16},()=>[random(),random(),random(),random()]);
  const patina=Float32Array.from({length:32*32},random);
  for(let v=0;v<H;v++)for(let u=0;u<W;u++){
    const du=u/W,dv=v/H, t=Math.PI*2;
    const [tint,warp,knot,rich]=rows[v>>4];
    const p=(v%16+.5)/16, grain=random()-.5;
    const mottle=patina[(v>>3)*32+(u>>4)]-.5;
    const offset=((du-knot+.5)%1)*35;
    let intensity;
    if(wood){
      const ring=offset*offset+(p-.42)*(p-.42)*7;
      const fig=p*6.5+warp+Math.sin((du*3+warp)*t)*.22+1.3/(1+ring);
      const light=log?.85+.14*Math.sin(t*(p*.81-.032)):.91;
      intensity=light+.10*grain+.067*mottle+.11*(tint-.5)
        +.046*Math.sin(fig*t)+.029*Math.sin(fig*t*2.52+Math.sin(du*13*t))-.19*Math.exp(-ring*5);
      if(aged){
        // Потемневшие доски с выгоревшей верхней кромкой, трещинами и следами побелки.
        const variation=Math.sin(t*(du*2+warp))*.056+Math.cos(t*(du+fig*.037))*.034;
        const crack=Math.abs((p-.13-.511*rich)+.014*Math.cos(du*t*7));
        intensity=.81+.427*(tint-.5)+.175*grain+.111*mottle+variation
          +.049*Math.sin(fig*t)+.059*Math.sin(fig*t*2.522)-.236*Math.exp(-ring*4.71);
        if(p<.12&&p>.031)intensity+=.118;
        if(crack<.039&&Math.cos(du*t*2.0+warp*14)>.076)intensity*=.54;
      }
      if(p<.069||p>.96)intensity*=log||aged?.45:.57;
      if(!log&&p>.86&&p<.949)intensity+=.047;
      if(Math.abs(u-Math.round(rich*510))<1&&tint>.73)intensity*=.55;
    }else{
      const wave=t*du*32;
      intensity=.854+.117*Math.cos(wave)+.032*Math.sin(2*wave)+.075*grain+.076*mottle;
      if(u%128<2||v%128<2)intensity*=.66;
      if((u+4)%128<3||(v+4)%128<3)intensity+=.045;
    }
    const l=Math.round(Math.max(0,Math.min(1,intensity))*255),i=(v*W+u)*4;
    mapData[i]=mapData[i+1]=mapData[i+2]=l;mapData[i+3]=255;
  }
  const map=new THREE.DataTexture(mapData,W,H);
  map.userData.masonry='skalny-'+kind;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide});
}

// mesh переносит компоненты в Float32BufferAttribute. После этого
// начальные JS-массивы не должны жить до первого визита во все кварталы
// вместе с функциями, которые дорисовывают наличники вблизи.
export function finishBatch(batch,material){
  const mesh=batch.mesh(material);
  for(const key of ['position','colors','uv']){
    if(Array.isArray(batch[key]))batch[key].length=0;
  }
  return mesh;
}

export function finishes(group,Triangles) {
  const mats={panes:newtownMaterial(),boards:finish('доска'),aged:finish('обшивка'),log:finish('бревно'),
    slate:finish('волны'),brick:concreteFinish(false,true),panel:concreteFinish(true)};
  const districts=new Map();
  return {
    get(id) {
      const key=id.startsWith('A')?'A':id[0];
      if(!districts.has(key)) districts.set(key,Object.fromEntries(Object.keys(mats).map(m=>[m,new Triangles()])));
      return districts.get(key);
    },
    flush(){
      for(const [key,d] of districts)for(const [name,m]of Object.entries(mats)){
        if(!d[name].position.length)continue;
        const mesh=finishBatch(d[name],m);
        mesh.castShadow=name!=='panes';
        mesh.name='Скальный · '+key+' · '+name;
        group.add(mesh);
      }
      districts.clear();
    }
  };
}

// Короткие сегменты по обе стороны от оси дают устойчивую ширину
// отмостки и поднимаются вместе с землёй на границах террас.
export function strip(c,p,q,w,col,rise=.084,step=1.86){
  const l=len(p,q);
  if(l<.03)return;
  const dx=(q[0]-p[0])/l, dz=(q[1]-p[1])/l;
  const along=Math.ceil(l/step), across=Math.max(1,Math.ceil(w/(step*1.27)));
  const point=(i,j)=>{
    const t=i/along,d=w*(j/across-.5),x=p[0]+dx*l*t+dz*d,z=p[1]+dz*l*t-dx*d;
    return [x,c.at(x,z)+rise,z];
  };
  col=paint(col);
  for(let i=0;i<along;i++)for(let j=0;j<across;j++)
    c.b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col);
}
export function walk(c,points,w,paint,rise,step) {
  for(let k=1;k<points.length;k++)strip(c,points[k-1],points[k],w,paint,rise,step);
}
export function vertical(c,f,l,r,y,t,d,col,metallic=false){
  const mat=metallic?c.slate:c.boards, span=metallic?4.1:2.39;
  mat.quad(f.point(l,y,d),f.point(r,y,d),f.point(r,t,d),f.point(l,t,d),paint(col),
    metallic?[[l/span,0],[r/span,0],[r/span,t/3.1],[l/span,t/3.1]]:
      [[0,l/span],[0,r/span],[t/3.65,r/span],[t/3.65,l/span]]);
}
export function baseAt(c,ring){
  const levels=[];
  for(const [k,a]of ring.entries()){
    const b=ring[(k+1)%ring.length],n=Math.ceil(len(a,b)/2);
    for(let i=0;i<n;i++)levels.push(c.at(...mix(a,b,i/n)));
  }
  const hi=Math.max(...levels),lo=Math.min(...levels);
  const avg=levels.reduce((s,v)=>s+v,0)/levels.length;
  return {Y:Math.max(hi-.26,avg),hi,lo};
}

// Ступени и площадка совпадают с картой высот для пешего хода.
export function steps(c,f,x,w,limit,nominal=.38,fill=stone,reach=.91) {
  const b=c.b,p=f.point;
  const hL=x-w/2,hR=x+w/2;
  const landing=Math.min(reach,limit),tread=.295;
  const cap=1+Math.max(0,Math.floor((limit-landing)/tread));
  let n=1,foot,top,end,drop;
  for(let i=0;i<3;i++){
    end=landing+tread*(n-1);
    foot=dotAt(c,f,x,end)+.065;
    top=clamp(nominal,foot+.095,foot+cap*.187);
    n=clamp(Math.ceil((top-foot)/.18),1,cap);drop=(top-foot)/n;
  }
  end=landing+tread*(n-1);
  const bottom=Math.min(dotAt(c,f,hL,end),dotAt(c,f,hR,end),foot,dotAt(c,f,x,.1))-.18;
  c.collision.flight(f,hL,hR,landing,tread,top,drop,n);
  for(let i=0;i<n;i++){
    const a=i?landing+(i-1)*tread:-.018,d=landing+i*tread,high=top-drop*i;
    b.quad(p(hL,high,a),p(hR,high,a),p(hR,high,d),p(hL,high,d),fill);
    plane(b,f,hL,hR,i===n-1?bottom:high-drop,high,d,tone(fill,.83));
    for(const u of [hL,hR])b.quad(p(u,bottom,a),p(u,bottom,d),p(u,high,d),p(u,high,a),fill);
  }
  return {top,end,n,landing,drop};
}

export function window(c,f,u,y,w,h,k,edging=trim,wood=false,kind='room',detail=true) {
  const l=u-w/2,r=u+w/2,t=y+h,p=f.point;
  // Сначала тёмная четверть, затем наличник и вставка из общего атласа.
  plane(c.b,f,l-.072,r+.072,y-.057,t+.087,.014,shadow);
  plane(c.b,f,l-.051,r+.051,y-.038,t+.065,.035,edging);
  newtownPane(c.panes,f,l+.018,r-.018,y+.024,t-.019,.051,k,kind);
  if(!detail)return;
  c.details.add(p(u,y),near=>{
    const div=w>1.75?3:2;
    for(let j=1;j<div;j++){
      const x=l+j*w/div;
      plane(near,f,x-.022,x+.021,y+.007,t,.068,edging);
    }
    if(wood||kind==='stair')plane(near,f,l,r,t-h*.293-.024,t-h*.293+.023,.069,edging);
    const ledge=wood?edging:zinc;
    near.quad(p(l-.113,y+.009,.038),p(r+.113,y+.009,.038),p(r+.113,y-.034,.177),p(l-.113,y-.034,.177),ledge);
    plane(near,f,l-.113,r+.113,y-.077,y-.034,.172,ledge);
    if(wood) {
      plane(near,f,l-.137,r+.137,t+.034,t+.121,.076,edging);
      if((k%4)===0)near.face(p(l-.113,t+.107,.076),p(r+.113,t+.107,.076),p(u,t+.227,.076),edging);
    }
  });
}

export function leaf(c,f,u,top,w,h,col,trimColor,glazed=false){
  const l=u-w/2,r=u+w/2,t=top+h;
  plane(c.b,f,l-.094,r+.094,top,t+.095,.032,trimColor);
  plane(c.b,f,l,r,top,t,.058,shadow);
  plane(c.b,f,l+.026,r-.026,top+.015,t-.03,.078,col);
  if(glazed)newtownPane(c.panes,f,l+.154,r-.154,t-.86,t-.11,.093,Math.round(u*321),'entry');
  c.details.add(f.point(u,top),near=>{
    if(!glazed)for(let i=1;i<5;i++){
      const x=l+w*i/5;
      plane(near,f,x,x+.014,top+.014,t-.029,.094,tone(col,.54));
    }
    plane(near,f,l+.084,l+.147,top+.849,top+1.136,.109,trimColor);
    plane(near,f,l+.12,l+.164,top+.917,top+1.075,.133,metal);
  });
}
export function seat(c,f,x,d,k=1){
  const p=(a,y,z)=>{const [u,,v]=f.point(a,0,z);return [u,c.at(u,v)+y,v]};
  const level=Math.max(p(x-.74,0,d)[1],p(x+.74,0,d)[1]);
  const board=sample(['#937455','#8b5c42','#437269','#497488'],k);
  c.details.add(p(x,0,d),near=>{
    const f2={point:(u,y,q)=>{const [a,,z]=f.point(x+u,y,d+q);return [a,level+y,z]}};
    for(const s of sides){
      const a=.737*s;
      beam(near,p(x+a,-.058,d),f2.point(a,.469,0),.084,.085,dark);
      beam(near,f2.point(a,.356,-.201),f2.point(a,1,-.326),.046,.047,metal);
    }
    for(let j=0;j<3;j++)block(near,f2,-.938,.938,.432,.495,-.219+j*.154,-.079+j*.154,paint(board));
    for(let j=0;j<2;j++)block(near,f2,-.938,.938,.687+j*.169,.824+j*.169,-.32,-.26,paint(board));
  });
}

