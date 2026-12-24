import * as THREE from 'three';

// Чусовская. Метровая развёртка мелких материалов сохраняется при выгрузке
// в настольную карту. Один образец повторно используется у обоих перронов.
const samples=new Map();
export function stationFinish(kind){
  if(samples.has(kind))return samples.get(kind);
  const tile=document.createElement('canvas');
  const n=512;
  tile.width=tile.height=n;
  const ctx=tile.getContext('2d');
  const box=(x,y,w,h,c)=>{
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  };
  let seed=229820625;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tone=(base,k)=>'rgb('+base.map(v=>Math.round(Math.min(255,v*k))).join(',')+')';
  if(kind==='pavers'||kind==='brick'){
    const brick=kind==='brick';
    const stones=[[190,161,145],[191,170,151],[187,158,134],[181,136,121],[169,126,110],[185,148,126]];
    const rows=brick?32:16;
    const h=512/rows,columns=16;
    box(0,0,n,n,brick?'#a6a199':'#675d56');
    for(let i=0;i<rows;i++){
      const pitch=n/columns;
      for(let j=0;j<columns;j++){
        const x=j*pitch-(i%2)*pitch*.5,y=i*h;
        const c=brick?[246,244,239]:stones[Math.floor(rnd()*stones.length)];
        const shade=tone(c,brick?.923+rnd()*.099:.91+rnd()*.17);
        for(const a of x<0?[x,x+n]:[x]){
          box(a+.76,y+.86,pitch-1.5,h-1.5,shade);
          box(a+1,y+1,pitch-2,1,brick?'#fff3':'#fff5');
          box(a+1,y+h-1.76,pitch-1.5,1,'#18120940');
          if(!brick)box(a+1,y+1.5,1,h-2.5,'#fff3');
        }
      }
    }
  }else if(kind==='asphalt'){
    box(0,0,n,n,'#cdcbc6');
    for(let i=0;i<178;i++){
      const x=rnd()*n,y=rnd()*n,r=rnd()*77+4;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,i%2?'#ffffff22':'#27252716');g.addColorStop(1,'#91807200');
      box(x-r,y-r,r*2,r*2,g);
    }
    for(let i=0;i<19000;i++){
      box(rnd()*n,rnd()*n,rnd()*1.6,.42+rnd()*1.6,i%2?'#fff7':'#20202170');
    }
  }else if(kind==='clock'){
    box(0,0,n,n,'#f2f1eb');
    ctx.translate(256,256);
    ctx.lineWidth=3;ctx.strokeStyle='#262838';ctx.fillStyle='#222438';
    for(const r of [154,226,246]){
      ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke();
    }
    for(let i=0;i<60;i++){
      box(-1.6,-243,3.2,i%5===0?17:11,'#292937');
      ctx.rotate(Math.PI/30);
    }
    ctx.font='bold 62px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(const text of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
      ctx.fillText(text,0,-189,72);ctx.rotate(Math.PI/6);
    }
    for(const [turn,w,h] of [[-1,17,118],[1.07,8,188]]){
      ctx.save();ctx.rotate(turn);box(-w*.5,-h,w,h+32,'#161521');ctx.restore();
    }
    ctx.beginPath();ctx.arc(0,0,14,0,2*Math.PI);ctx.fill();
  }else if(kind==='shingle'){
    box(0,0,n,n,'#444746');
    for(let row=-1;row<16;row++)for(let col=-1;col<=16;col++){
      const x=col*32+(row%2)*16,y=row*32;
      ctx.fillStyle=tone([217,222,220],.71+rnd()*.277);
      ctx.beginPath();ctx.moveTo(x-15,y);ctx.lineTo(x+15,y);
      ctx.lineTo(x+15,y+31);ctx.lineTo(x,y+47);ctx.lineTo(x-15,y+31);
      ctx.closePath();ctx.fill();ctx.strokeStyle='#393b3d';ctx.stroke();
    }
  }else if(kind==='roof'){
    for(let k=0;k<16;k++){
      const g=ctx.createLinearGradient(k*32,0,k*32+32,0);
      for(const [p,c] of [[0,'#616567'],[.15,'#c2cdcb'],[.34,'#ffffff'],[.42,'#899291'],[.96,'#c8cdcc'],[1,'#656769']])g.addColorStop(p,c);
      box(k*32,0,32,n,g);
    }
    for(let i=0;i<n;i+=64){
      box(0,i,n,3,'#1119');box(0,i+3,n,2,'#fff7');
    }
  }else{
    box(0,0,n,n,'#eeeae1');
    for(let i=0;i<17;i++){
      ctx.beginPath();
      const v=rnd()*n;
      for(let j=0;j<=32;j++)ctx.lineTo(j*16,v+(j-16)*3+Math.sin(j*.71+i)*6+rnd()*12);
      ctx.strokeStyle=i%2?'#63616416':'#857f7914';ctx.lineWidth=rnd()*6+.89;ctx.stroke();
    }
    for(let k=0;k<n;k+=128){
      box(0,k,n,2,'#6e696354');box(k,0,2,n,'#6e696354');
    }
  }
  const im=ctx.getImageData(0,0,n,n);
  for(let k=0;k<im.data.length;k+=4){
    const a=(rnd()-.5)*(kind==='pavers'?32:20);
    for(let i=0;i<3;i++)im.data[k+i]+=a;
  }
  ctx.putImageData(im,0,0);
  const map=new THREE.CanvasTexture(tile);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map,vertexColors:true});
  samples.set(kind,mat);
  return mat;
}

export function finishStationBatch(group,batch,kind){
  if(!batch.position.length)return;
  const part=batch.mesh(stationFinish(kind));
  part.name='Чусовская · '+kind;
  part.castShadow=kind!=='pavers'&&kind!=='asphalt';
  group.add(part);
}

export const brickUV=(l,r,lo,hi)=>[[l/4.16,lo/2.464],[r/4.16,lo/2.464],[r/4.16,hi/2.464],[l/4.16,hi/2.464]];
export const tileUV=(s,q)=>[s/3.2,q/1.6];
