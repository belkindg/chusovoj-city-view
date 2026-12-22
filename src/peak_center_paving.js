import * as THREE from 'three';

// Покрытие идёт строго по тем же треугольникам дорожного полотна.
// Отметки мостовых, бордюры и выборка высоты пешехода остаются общими.
const streets=new Set(['улица Ленина','улица Смирнова','улица Пушкина','Горняцкая улица']);
function read(s) {
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0));
  return new Float32Array(bytes.buffer,0,Math.floor(bytes.length/4));
}
export function prepare(data) {
  // Фонарь попадал в оконный проём у магазина на Горняцкой.
  // С обеих сторон улицы сохраняется свободная полоса для пешеходов.
  for(const p of data.streetLamps??[]){
    if(p[0]===9387.92&&p[1]===-7581.57){p[0]=9391.62;p[1]=-7578.53;}
  }
  // Индексируем только ближние плитки ещё при упаковке сцены.
  // Положение первого треугольника отстоит от края не более чем на шаг плитки.
  data.skalnySetts=[];
  for(const [i,[kind,,encoded]] of (data.paving||[]).entries()){
    if(kind!=='asphalt'||!encoded)continue;
    const [x,z]=read(encoded.slice(0,12));
    if(x>8340&&x<9760&&z>-7960&&z<-6890)data.skalnySetts.push(i);
  }
}
function drawStone(ctx,size) {
  let key=74621;
  const next=()=>((key=Math.imul(1664525,key)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#625d54';ctx.fillRect(0,0,size,size);
  const w=size/16,h=size/24;
  for(let i=0;i<24;i++){
    const offset=i%2?w*.5:0;
    const ends=Array.from({length:17},(_,j)=>j*w+(j%16?next()*.33-.16:0)*w);
    for(let j=0;j<16;j++) {
      const shade=Math.round(121+next()*40),tint=Math.round(10*next()-3);
      const left=ends[j]+offset+.89,right=ends[j+1]+offset-.87;
      const y=i*h+.85,z=(i+1)*h-.82,e=1.36+next()*2.36;
      for(const a of j===15&&offset?[0,-size]:[0]){
        ctx.fillStyle='rgb('+(shade+tint)+','+shade+','+(shade-tint-3)+')';
        ctx.beginPath();
        ctx.moveTo(a+left+e,y);ctx.lineTo(a+right-e,y+.39);
        ctx.lineTo(a+right,y+e);ctx.lineTo(a+right-.36,z-e);ctx.lineTo(a+right-e,z);
        ctx.lineTo(a+left+e,z);ctx.lineTo(a+left,z-e*.86);ctx.lineTo(a+left+.29,y+e);
        ctx.closePath();ctx.fill();
        ctx.lineWidth=1.39;
        ctx.strokeStyle='rgba(235,217,177,.38)';
        ctx.beginPath();ctx.moveTo(a+left+1,z-e);ctx.lineTo(a+left+1,y+e);
        ctx.lineTo(a+left+e,y+1);ctx.lineTo(a+right-e,y+1);ctx.stroke();
        ctx.strokeStyle='rgba(37,35,32,.36)';
        ctx.beginPath();ctx.moveTo(a+left+e,z-.48);ctx.lineTo(a+right-e,z-.48);
        ctx.lineTo(a+right-.89,z-e);ctx.lineTo(a+right-.89,y+e);ctx.stroke();
      }
    }
  }
  const pixels=ctx.getImageData(0,0,size,size),v=pixels.data;
  for(let i=0;i<v.length;i+=4){
    const value=34*(next()-.5);
    for(let j=0;j<3;j++)v[i+j]+=value;
  }
  ctx.putImageData(pixels,0,0);
}
export function stones(ground,scene,{data,Triangles,texture}) {
  if(!data?.skalnySetts?.length)return;
  const axes=[];
  for(const [kind,w,name,,,p]of data.roads) {
    if(kind!=='street'||!streets.has(name)||p[0]<8550||p[0]>9530||p[1]<-7750||p[1]>-7100)continue;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i]-x,b=p[i+1]-z;
      if(a*a+b*b<1)continue;
      axes.push({x,z,a,b,L:a*a+b*b,limit:w*.5+.21,along:Math.abs(a)>Math.abs(b)});
    }
  }
  const batch=new Triangles(),tint=new THREE.Color('#dbd5cf');
  function fill(P,Q,R,along,refine) {
    // В пределах террас повторяем порядок дробления граней в street-features.
    if(refine){
      const points=[P,Q,R];
      let edge=-1,d=1.75**2;
      for(let i=0;i<3;i++){
        const A=points[i],B=points[(i+1)%3];
        const n=(A[0]-B[0])**2+(A[2]-B[2])**2;
        if(n>d){d=n;edge=i;}
      }
      if(edge!==-1){
        const A=points[edge],B=points[(edge+1)%3],C=points[(edge+2)%3];
        const x=(A[0]+B[0])*.5,z=(A[2]+B[2])*.5;
        const mid=[x,ground.heightAt(x,z)+.074,z];
        fill(A,mid,C,along,true);fill(mid,B,C,along,true);return;
      }
    }
    const uv=([x,,z])=>{
      const u=((x-9301.4)*.836-(z+7564.3)*.549)/3.68;
      const v=((x-9301.4)*.549+(z+7564.3)*.836)/3.68;
      return along?[v,u]:[u,v];
    };
    batch.face(P,Q,R,tint,[uv(P),uv(Q),uv(R)]);
  }
  for(const k of data.skalnySetts){
    const tile=data.paving[k];
    if(!tile?.[2]||tile[0]!=='asphalt')continue;
    const a=read(tile[2]);
    for(let i=0;i<a.length;i+=6) {
      const x=(a[i]+a[i+2]+a[i+4])/3,z=(a[i+1]+a[i+3]+a[i+5])/3;
      if(x<8600||x>9520||z< -7717||z> -7140)continue;
      let nearest=null,dist=Infinity;
      for(const axis of axes) {
        const X=x-axis.x,Z=z-axis.z;
        const t=Math.max(0,Math.min(1,(X*axis.a+Z*axis.b)/axis.L));
        const d=(X-axis.a*t)**2+(Z-axis.b*t)**2;
        if(d<dist&&d<axis.limit**2){nearest=axis;dist=d;}
      }
      if(!nearest)continue;
      const point=j=>[a[j],ground.heightAt(a[j],a[j+1])+.074,a[j+1]];
      const P=point(i),Q=point(i+2),R=point(i+4);
      const reverse=(Q[0]-P[0])*(R[2]-P[2])>(R[0]-P[0])*(Q[2]-P[2]);
      fill(P,reverse?R:Q,reverse?Q:R,nearest.along,ground.onTerrace?.(P[0],P[2]));
    }
  }
  if(!batch.position.length)return;
  const map=texture(drawStone,512);
  const mesh=batch.mesh(new THREE.MeshLambertMaterial({vertexColors:true,map,side:THREE.DoubleSide}));
  mesh.name='Скальный · брусчатка центральных улиц';
  scene.add(mesh);
}
