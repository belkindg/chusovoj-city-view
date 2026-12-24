// A single opaque atlas shared by the apartment blocks, loggias and street
// windows. Its canvas is also the source of the native viewer's mip chain.
import * as THREE from 'three';

const size=1024, white=new THREE.Color(0xffffff);
const kinds={room:[0,15], entry:[15,1], loggia:[16,8], stair:[24,4], shop:[28,7], hall:[35,5]};
const highlights=[1,.93,.98,.79,.87,.94,.96,.85].map(v=>new THREE.Color(v,v,v));
const glassSlot=i=>[i%10*102,Math.floor(i/10)*192,102,192];
export const streetNames=['Мира','Космонавтов','50 лет ВЛКСМ','Сивкова','Чайковского','Лысьвенская','Коммунистическая','Юности'];
export const panelSlot=i=>[i%3*256,768+Math.floor(i/3)*80,256,80];
export const streetSlot=i=>[i%4*192,928+Math.floor(i/4)*48,192,48];
const digits='0123456789АБВГ/к';
export const numberSlot=c=>[768+digits.indexOf(c)%8*32,960+Math.floor(digits.indexOf(c)/8)*32,32,32];
export const callBox=[768,768,46,87], condenser=[814,768,116,87], notices=[768,855,162,105], ironDoor=[930,768,94,192];

// The outside viewer sees the wall's increasing u axis from right to left.
export function faceTile(batch,frame,a,b,y,t,d,[x,z,w,h],color=white,flip=false,pad=3){
  let l=(x+pad)/size, r=(x+w-pad)/size;
  if(flip)[l,r]=[r,l];
  const low=1-(z+h-pad)/size, high=1-(z+pad)/size;
  const p=frame.point;
  batch.quad(p(a,y,d),p(b,y,d),p(b,t,d),p(a,t,d),color,[[r,low],[l,low],[l,high],[r,high]]);
}

export function newtownPane(batch,frame,a,b,y,t,d,seed,kind='room',tint){
  const [start,count]=kinds[kind];
  const key=Math.imul((seed|0)^0xf359,0x45d9f3b)>>>0;
  faceTile(batch,frame,a,b,y,t,d,glassSlot(start+(key>>>8)%count),tint??highlights[(key>>>3)&7],!!(key&1));
}

let shared;
export function newtownMaterial(){
  if(shared)return shared;
  // Some geometry checks run in Node without a browser or a rendering context.
  const finish=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  finish.name='newtown-joinery';
  if(typeof document==='undefined')return finish;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#77756c';ctx.fillRect(0,0,size,size);
  for(const [kind,[start,n]] of Object.entries(kinds)){
    for(let i=0;i<n;i++){
      const [x,y,w,h]=glassSlot(start+i);
      ctx.save();ctx.translate(x,y);
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
      paneImage(ctx,kind,i,w,h);
      ctx.restore();
    }
  }
  trimImages(ctx);
  finish.map=new THREE.CanvasTexture(canvas);
  finish.map.name='Новый город · переплёты и отделка';
  finish.map.colorSpace=THREE.SRGBColorSpace;
  finish.map.anisotropy=4;
  shared=finish;
  return shared;
}

function painter(ctx,key){
  const rnd=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
  function rect(col,x,y,w,h){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
  function wash(h,stops){
    const grad=ctx.createLinearGradient(0,0,0,h);
    for(const [v,c] of stops)grad.addColorStop(v,c);
    return grad;
  }
  return {rnd,rect,wash};
}

// Cold sky at the head of each pane, the darker facing buildings and trees
// near the sill. Behind this reflection are cloth, shelves or stair landings.
function paneImage(ctx,kind,i,w,h){
  const {rnd,rect,wash}=painter(ctx,1151*i+kind.length*619);
  const shop=kind==='shop', loggia=kind==='loggia';
  rect(wash(h,[[0,'#372f29'],[.64,'#27282b'],[1,'#5b5751']]),0,0,w,h);
  const shade=['#d0c6b5','#a3aaa8','#cbbea0','#bcc3ca','#a38f77','#899998'][i%6];
  if(kind==='room'){
    // Alternating translucent folds bow toward the tie; the side walls on a
    // closed blind stay dark. These are material variants, not photo cutouts.
    if(i===5||i===13){
      const end=i===5?102:177;
      rect('#bdbbb3',0,0,w,end);
      for(let y=4;y<end;y+=5)rect('#504538b0',0,y,w,1.45);
      rect('#6a6055',0,end,w,4);
      for(const x of [19,78])rect('#57504c59',x,0,1.3,end);
    }else if(i%4!==0){
      const bulk=i%4===1?1:i%4===2?.65:.33, span=bulk*w+6;
      for(let x=0;x<span;x+=1.6){
        const phase=x*.44+Math.sin(.085*x+2*i)*1.21;
        const strength=.44+Math.sin(phase)*.17+Math.cos(phase*2)*.055;
        ctx.strokeStyle=shade;ctx.globalAlpha=strength;
        ctx.beginPath();ctx.moveTo(x,0);ctx.quadraticCurveTo(x*(bulk===1?1:.67),105,x-1,h);
        ctx.lineWidth=2.6;ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    if(i===1||i===6||i===8||i===14){
      const cx=24+rnd()*45;
      rect(i%2?'#77503b':'#aea393',cx-12,159,24,28);
      rect('#47312b',cx-14,157,28,5);
      for(let j=0;j<21;j++){
        const x=cx+rnd()*48-24, y=111+rnd()*43;
        ctx.strokeStyle='#274132';ctx.beginPath();ctx.moveTo(cx,158);ctx.lineTo(x,y);ctx.lineWidth=2;ctx.stroke();
        ctx.fillStyle=j%2?'#384c32':'#567040';ctx.beginPath();ctx.ellipse(x,y,6,11,rnd()*4,0,7);ctx.fill();
      }
    }
  }else if(loggia){
    rect('#938e84',-14,43,w+26,h-28);
    const edge=i%3*21-22;
    rect('#3f494d',edge,48,75,153);rect('#b2a99b',edge+35,48,4,147);
    rect('#615d55',0,33,w,9);
    if(i%2===0){
      rect('#564437',i%4*17,113,58,92);
      rect('#796251',i%4*17,115,50,92);
      for(let j=0;j<4;j++)rect(j%3?'#364438':'#937765',i%4*17+3+j*11,98+rnd()*4,9,15);
    }else{
      rect('#473932',0,67,w,1.6);
      if(i===5||i===7){
        rect('#b5b8c2',31,65,60,98);rect('#795e54',10,65,13,63);
        for(let u=35;u<89;u+=7)rect('#333d4c21',u,66,2,96);
      }
    }
  }else if(shop){
    rect('#878076',0,0,w,43);rect('#bdbaaf',0,44,w,3);
    for(let x=9;x<99;x+=45)rect('#f1edd3',x,24,32,4.5);
    for(let k=0;k<4;k++){
      const y=87+k*29;
      for(let x=0;x<w;x+=5+rnd()*7){
        const colors=['#c29975','#997152','#ba5e46','#e9d598','#9a9171','#56776c','#7a9ba1','#d9b6a0'];
        const v=7+rnd()*14;
        rect(colors[Math.floor(rnd()*8)],x,y-v,4+rnd()*5,v);
        rect('#f4ecd8',x,y-v*.67,4,2.8);
      }
      rect('#25292a',0,y,w,5);rect('#bdb6a4',0,y,w,2);
    }
    if(i===1||i===4||i===6){
      const paint=i===1?'#ae5e42':i===6?'#bda665':'#53797d';
      rect(paint,18,44,62,74);rect('#dfd9c8',24,51,40,8);rect('#e4dcc9',24,66,48,2);
      rect('#a4967e',27,80,26,26);
    }
    if(i===2)rect('#867e70',0,20,w,h-20);
  }else if(kind==='entry'){
    rect('#544e41',0,0,w,28);rect('#c1bbab',8,18,45,3);
    rect('#686864',18,37,6,h);rect('#686864',22,37,w,5);
    rect('#262829',24,42,w,h);rect('#5f6464',0,168,w,19);
    rect('#c5c6bb',31,88,25,37);
    for(let j=0;j<6;j++)rect('#666358',35,92+j*4,15,1.3);
    rect('#877e56',1,135,w-2,5);
  }else if(kind==='hall'){
    rect('#8c8f8a',0,0,w,47);rect('#eceadb',18,24,67,4);
    rect('#363d3a',11,101,49,41);rect('#5f564b',0,147,w,26);
    if(i<3){
      const end=[92,153,60][i];
      rect('#d0cec3',0,0,w,end);
      for(let y=4;y<end;y+=5)rect('#44372be0',0,y,w,2.2);
      rect('#777460',0,end,w,4);
      for(const x of [20,82])rect('#76685d59',x,0,1,end);
    }else if(i===3){
      for(let x=3;x<53;x+=7)rect('#d2d6cd90',x,0,6,h);
    }
    ctx.fillStyle='#f2f7ff2b';ctx.beginPath();ctx.moveTo(0,51);ctx.lineTo(w,4);
    ctx.lineTo(w,27);ctx.lineTo(0,84);ctx.fill();
  }else{
    rect('#9e988d',0,0,w,101);rect('#465c5a',0,101,w,98);
    ctx.beginPath();ctx.moveTo(0,160);ctx.lineTo(w,87);ctx.lineWidth=8;ctx.strokeStyle='#3d403a';ctx.stroke();
    for(let x=12;x<100;x+=22)rect('#343c34',x,159-.712*x,2,61);
  }

  ctx.globalAlpha=shop?.47:loggia?.62:.45;
  rect(wash(h,[[0,'#b5c8d3'],[.4,'#819faa'],[.8,'#455f69'],[1,'#46635c']]),0,0,w,h);
  const skyline=59+rnd()*69;
  ctx.globalAlpha=.11;
  for(let j=0;j<5;j++){
    const left=j*32-24;
    rect('#c0ad91',left,skyline-7*j,34,h);
    for(let y=skyline-7*j+6;y<h;y+=22)rect('#34302a',left+9,y,15,11);
  }
  ctx.globalAlpha=.12;
  for(let j=0;j<34;j++){
    const x=rnd()*w,y=skyline+24*Math.sin(x*.033)+rnd()*54;
    ctx.fillStyle=j%2?'#273522':'#758266';ctx.beginPath();ctx.arc(x,y,rnd()*12+7,0,7);ctx.fill();
  }
  ctx.globalAlpha=1;
  rect(wash(h,[[0,'#0f1419ad'],[.15,'#172b3819'],[.8,'#102b3600'],[1,'#100e0d5b']]),0,0,w,h);
  for(const x of [0,w-7])rect('#20273159',x,0,7,h);
  rect('#e0ebf044',8,10,1,h-20);
}

function trimImages(ctx){
  const {rect,rnd,wash}=painter(ctx,2715);
  function tile([x,y,w,h],draw){
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    draw(w,h);ctx.restore();
  }
  // Painted steel, horizontal siding, old sheet metal and fibre cement.
  for(let i=0;i<6;i++)tile(panelSlot(i),(w,h)=>{
    rect(i===2?'#eae7e0':'#faf9f8',0,0,w,h);
    for(let j=0;j<250;j++){
      rect(j%2?'#40373010':'#49463d08',rnd()*w,0,rnd()*4,rnd()*h);
    }
    const across=i===1,spacing=[9,11,52,16,84,6][i];
    for(let d=4;d<=(across?h:w);d+=spacing){
      rect(i===2||i===4?'#34261870':'#25271e3a',across?0:d,across?d:0,across?w:1.1,across?1.8:h);
      rect('#ffffff88',across?0:d+1.16,across?d+2:0,across?w:1.4,across?1.1:h);
      if(i===0||i===3)rect('#4443461c',d+.8,0,2,h);
      if(i===2||i===4)for(const y of [10,70])rect('#635d4d',d+4,y,1.5,1.5);
    }
    if(i===2||i===4)for(let j=0;j<50;j++){
      rect('#74381820',rnd()*w,60+rnd()*15,rnd()*13,8+rnd()*10);
    }
    rect(wash(h,[[0,'#3b312c91'],[.16,'#342f2414'],[.74,'#27292a00'],[1,'#4a372e40']]),0,0,w,h);
  });
  tile(ironDoor,(w,h)=>{
    rect('#f4f4f4',0,0,w,h);
    for(let i=0;i<550;i++)rect('#4c423312',rnd()*w,rnd()*h,1+rnd()*4,1+rnd()*17);
    for(let i=0;i<2;i++){
      const y=14+i*86;
      rect('#bab9b7',12,y,70,76);rect('#fff',14,y+2,66,70);
      rect('#dededd',16,y+4,62,67);
    }
    rect(wash(h,[[0,'#160e085e'],[.29,'#31252406'],[.79,'#00000000'],[1,'#0a070443']]),0,0,w,h);
  });
  tile(condenser,(w,h)=>{
    rect('#dddad3',0,0,w,h);rect('#84827c',76,4,1,h);
    ctx.fillStyle='#525550';ctx.beginPath();ctx.arc(39,43,31,0,7);ctx.fill();
    for(let x=9;x<=69;x+=4)rect('#d0cec9',x,11,1,64);
    for(let y=11;y<75;y+=4)rect('#dad7cb',8,y,63,1);
    rect('#788f9a',83,14,18,5);
  });
  tile(callBox,(w,h)=>{
    rect('#777771',0,0,w,h);rect('#b4b3ad',5,6,36,75);
    for(let i=0;i<4;i++)rect('#252d2f',13,11+i*2,20,1);
    rect('#24251d',11,22,24,8);rect('#8e9c82',19,24,9,3);
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)rect('#3f4443',12+8*i,35+7*j,6,5);
    ctx.fillStyle='#444442';ctx.beginPath();ctx.arc(23,70,6,0,7);ctx.fill();
  });
  tile(notices,(w,h)=>{
    rect('#b7ac92',0,0,w,h);rect('#857b69',6,7,w-12,h-13);
    for(let j=0;j<9;j++){
      const u=11+(j%5)*28+rnd()*9,v=8+(j>4?43:0)+rnd()*9;
      rect(['#f1eedc','#cdc5a1','#d6dbde','#dbdbd6'][j%4],u,v,25,36);
      rect('#696867',u+2,v+3,17,2.6);
      for(let k=0;k<6;k++)rect('#59514899',u+2,v+9+3*k,14+rnd()*6,1);
    }
  });
  ctx.textAlign='center';ctx.textBaseline='middle';
  streetNames.forEach((name,i)=>tile(streetSlot(i),(w,h)=>{
    rect('#285279',0,0,w,h);ctx.fillStyle='#f5f4e9';
    ctx.font='bold 23px Segoe UI, sans-serif';ctx.fillText(name,w/2,h/2-1,w-16);
  }));
  [...digits].forEach(c=>tile(numberSlot(c),(w,h)=>{
    rect('#285279',0,0,w,h);ctx.fillStyle='#fbfbf1';
    ctx.font='bold 24px Segoe UI, sans-serif';ctx.fillText(c,16,15,23);
  }));
}
