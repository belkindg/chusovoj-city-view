import * as THREE from 'three';

// Текстуры одинаковы в версии для Chrome и при экспорте в Direct3D.
// У тёмной кромки асфальта и на бортах шаг рисунка задан в метрах.
const shared=new WeakMap();
export function roadFinishes(texture) {
  if(shared.has(texture))return shared.get(texture);
  let seed=61171;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const make=(size,draw)=>new THREE.MeshLambertMaterial({
    vertexColors:true,side:THREE.DoubleSide,map:texture(draw,size)
  });
  // Periodic aggregate. Several scales of fine crushed stone and coarser, faded binder.
  function grit(ctx,size,tone,strength) {
    const pixels=ctx.createImageData(size,size),rgb=pixels.data;
    for(let i=0;i<rgb.length;i+=4){
      const v=tone+(rnd()+rnd()-1)*strength-(rnd()<.019?rnd()*56:0);
      rgb[i]=rgb[i+1]=rgb[i+2]=v;rgb[i+3]=255;
    }
    for(const [cells,contrast] of [[4,18],[16,15],[64,12],[128,10]]) {
      const grid=Float32Array.from({length:cells*cells},()=>(rnd()-.5)*contrast);
      const step=size/cells;
      for(let j=0;j<size;j++){
        const b=(j/step)|0,q=j/step-b,n=b*cells,m=((b+1)%cells)*cells;
        for(let i=0;i<size;i++){
          const a=(i/step)|0,p=i/step-a,u=(a+1)%cells;
          const d=(1-q)*((1-p)*grid[n+a]+p*grid[n+u])+q*((1-p)*grid[m+a]+p*grid[m+u]);
          const k=4*(i+size*j);
          rgb[k]+=d;rgb[k+1]+=d;rgb[k+2]+=d;
        }
      }
    }
    ctx.putImageData(pixels,0,0);
  }
  function fracture(ctx,x,y,angle,length,scale,branch) {
    const n=Math.max(3,Math.floor(length/5));
    const pts=[[x,y]];
    let d=angle;
    for(let i=1;i<=n;i++) {
      d+=.78*(rnd()-.5)+(angle-d)*.17;
      const a=d+(rnd()-.5)*.74,step=(.48+rnd())*length/n;
      x+=Math.cos(a)*step; y+=Math.sin(a)*step;
      pts.push([x,y]);
    }
    ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
    ctx.strokeStyle='rgba(64,56,38,.12)';ctx.lineWidth=3.3*scale;ctx.stroke();
    ctx.strokeStyle='rgba(37,31,20,.28)';ctx.lineWidth=.97*scale;ctx.stroke();
    if(branch)for(let i=1;i<n;i+=7){
      const a=d+(rnd()<.5?1:-1)*(.4+rnd()*.82);
      fracture(ctx,...pts[i],a,15+rnd()*30,.56*scale,false);
    }
  }
  // Asphalt matrix and the lighter, looser aggregate on the path network.
  const street=make(1024,(ctx,size)=>{
    grit(ctx,size,216,52);
    for(let i=0;i<16;i++){
      const x=132+rnd()*760,y=139+rnd()*736;
      fracture(ctx,x,y,rnd()*Math.PI*2,34+rnd()*95,.5+rnd()*.94,i%3===0);
    }
    for(let i=0;i<2200;i++){
      const x=rnd()*size,y=rnd()*size;
      ctx.fillStyle=i%4?'#2f291e38':'#fffbdca8';
      ctx.fillRect(x,y,.7+rnd()*2.2,.8+rnd()*1.2);
    }
  });
  const kerb=make(512,(ctx,size)=>{
    grit(ctx,size,223,35);
    // Four metre-long blocks. Bottom darkening, eroded chamfer and a narrow vertical joint.
    const ramp=ctx.createLinearGradient(0,0,0,size);
    ramp.addColorStop(0,'#554e4138');ramp.addColorStop(.26,'#ebebd900');
    ramp.addColorStop(.49,'#fffef39f');ramp.addColorStop(.53,'#453f3722');
    ramp.addColorStop(.60,'#534d4428');ramp.addColorStop(1,'#352e24a6');
    ctx.fillStyle=ramp;ctx.fillRect(0,0,size,size);
    for(let b=0;b<4;b++){
      const x=b*128+15;
      ctx.fillStyle=['#7b736e19','#f9ecbd11','#4e484112','#fffef902'][b];
      ctx.fillRect(x,0,128,size);
      ctx.fillStyle='#4a484444';ctx.fillRect(x-2,0,4,size);
      ctx.fillStyle='#3b373486';ctx.fillRect(x,0,1.75,size);
      ctx.fillStyle='#ffffe066';ctx.fillRect(x+2,0,1,size);
      for(let j=0;j<13;j++){
        ctx.fillStyle='#49403337';ctx.fillRect(x-4*rnd(),rnd()*size,1+rnd()*5,1+rnd()*12);
      }
    }
    for(let i=0;i<490;i++){
      ctx.fillStyle='#695f483f';ctx.fillRect(rnd()*size,rnd()*size,.5+rnd()*2,1+rnd()*7);
    }
  });
  // Loose gravel and unsurfaced paths have no asphalt cracks. The specks
  // here are roughly 1–5 cm across at the walking scale.
  const loose=make(512,(ctx,size)=>{
    grit(ctx,size,211,72);
    for(let i=0;i<9300;i++){
      const x=rnd()*size,y=rnd()*size,w=1+3.9*rnd(),h=w*(.45+.40*rnd());
      ctx.fillStyle='#4e413448';ctx.fillRect(x+.3,y+.6,w,h);
      ctx.fillStyle=i%3?'#fff2d679':'#5945305a';ctx.fillRect(x,y,w,h);
    }
  });
  // Crumb rubber on play and sports areas. The specks keep the same
  // physical scale whether the court has two triangles or several thousand.
  const rubber=make(512,(ctx,size)=>{
    grit(ctx,size,221,65);
    for(let i=0;i<21500;i++){
      const a=rnd(),x=rnd()*size,y=rnd()*size;
      ctx.fillStyle=a<.48?'#3e403886':a<.83?'#e3e4d5a7':'#92725c86';
      ctx.fillRect(x,y,.65+1.4*rnd(),.52+.99*rnd());
    }
  });
  const result={street,kerb,loose,rubber};
  shared.set(texture,result);
  return result;
}

// Common world-space UVs are continuous across courtyard boundaries.
// Offset cycling stays in the exporter for half-precision Direct3D vertices.
const surfacing={asphalt:[.116,1.31],sand:[.199,1.36],rubber:[.267,1.26]};
export function yardFinish(batch,kind){
  const spec=surfacing[kind];
  if(!spec)return;
  const [scale,brightness]=spec,{position:p,colors:c,uv}=batch;
  for(let i=0,j=0;i<p.length;i+=3){
    uv[j++]=p[i]*scale;
    uv[j++]=p[i+2]*scale;
    // Keep the original colours in daylight after applying the aggregate.
    for(let k=0;k<3;k++)c[i+k]=Math.min(1,c[i+k]*brightness);
  }
}
