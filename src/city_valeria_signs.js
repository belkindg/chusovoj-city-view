// Lettering, painted product panels and yard murals drawn in place.
// Soft colours and individual silhouettes follow the street photographs.
import * as THREE from 'three';

function panel(c,f,name,u,y,d,w,h,n,m,draw,cutout=false){
  const canvas=document.createElement('canvas');
  canvas.width=n;canvas.height=m;
  const g=canvas.getContext('2d');
  draw(g);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshLambertMaterial({map,alphaTest:cutout ? .46 : 0}));
  mesh.name=name;
  mesh.position.set(...f.point(u,y,d));
  mesh.rotation.y=Math.atan2(f.nx,f.nz);
  c.signs.add(mesh);
}
function oval(g,x,y,a,b,col,angle=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2);g.fill();
}
function gradient(g,h,a,b){
  const ramp=g.createLinearGradient(0,0,0,h);
  ramp.addColorStop(0,a);ramp.addColorStop(1,b);
  g.fillStyle=ramp;g.fillRect(0,0,g.canvas.width,g.canvas.height);
}
function word(g,s,font,color,x,y,width){
  g.fillStyle=color;g.font=font;g.textAlign='center';g.fillText(s,x,y,width);
}
function line(g,points,tint,width){
  g.beginPath();g.lineCap='round';g.lineJoin='round';g.strokeStyle=tint;g.lineWidth=width;
  for(const [x,y] of points)g.lineTo(x,y);
  g.stroke();
}

export function smakSign(c,f,u,y,d){
  panel(c,f,'Смак · вывеска по панорамам 2013 и 2019 годов',u,y,d,1.75,1.094,640,400,g=>{
    gradient(g,258,'#eddf9e','#fff9ee');
    g.strokeStyle='#a18f73';g.lineWidth=8;g.strokeRect(4,4,632,392);
    for(const x of [481,531,591]){
      const y=x===531?118:89;
      line(g,[[x,y],[553,33],[577,41]],'#757743',6);
      oval(g,x,y,32,30,'#bc333d');oval(g,x-9,y-8,9,6,'#f9dfb9');
    }
    oval(g,553,34,42,11,'#678340',-.23);
    word(g,'ПРОДУКТЫ','bold 95px Georgia,serif','#36623b',383,222,462);
    word(g,'ЕЖЕДНЕВНО','bold 40px Georgia,serif','#a53333',318,289,482);
    word(g,'с 8 до 23','bold 86px Georgia,serif','#ae2837',321,373,546);
    g.save();g.translate(174,147);g.rotate(-.205);
    word(g,'Смак','italic bold 116px "Monotype Corsiva",Georgia,serif','#ba2032',4,9,326);
    g.restore();
  });
}

export function valeriaName(c,f,u,y,d){
  panel(c,f,'Валерия · Заводская, 9А',u,y,d,2.81,.934,768,256,g=>{
    gradient(g,225,'#65b0d4','#d9eef0');
    const s='Валерия';
    g.font='900 154px "Segoe UI",Arial,sans-serif';g.textAlign='center';
    g.strokeStyle='#fcf4f0';g.lineWidth=12;g.lineJoin='round';
    g.strokeText(s,384,168,726);
    g.fillStyle='#d45a9f';g.fillText(s,384,168,726);
    for(const [x,y,r] of [[143,218,28],[551,228,25],[103,193,13],[526,201,14]]){
      oval(g,x,y,r,r*.92,'#515976');oval(g,x-4,y-2,r*.71,r*.63,'#ebe6ca');
    }
  });
}
function bottle(g,x,y,t){
  g.save();g.translate(x,y);g.rotate(t);
  g.fillStyle='#fcf8eb';g.fillRect(-12,-63,24,61);g.fillRect(-5,-80,10,20);
  g.fillStyle='#45678f';g.fillRect(-7,-82,14,5);g.fillRect(-12,-48,24,27);
  oval(g,0,-35,7,5,'#a8ccdc');
  g.restore();
}
export function valeriaPrint(c,f){
  // The long summer banner has a sky-blue background, bubbles, a red
  // notice and a low strip of groceries, partly hidden by the shop windows.
  panel(c,f,'Валерия · роспись витрин',f.length/2,1.475,.015,f.length,2.59,1024,224,g=>{
    gradient(g,170,'#0f7daa','#d3e6ed');
    for(const [x,y,r]of [[52,43,21],[68,107,29],[205,46,31],[317,127,43],[430,28,34],[535,113,26],[613,44,28],[845,120,34],[922,28,21],[996,92,25]]){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle='#dfedf4a6';g.lineWidth=3;g.stroke();
      oval(g,x-r*.47,y-r*.68,r*.25,r*.082,'#fbfff7',-.43);
    }
    g.fillStyle='#b04d64';g.fillRect(705,0,132,118);
    word(g,'МЯСО','bold 19px Georgia,serif','#ffdeba',771,31,118);
    for(let i=0;i<4;i++){
      const w=[80,53,98,73][i];g.fillStyle='#d99895';g.fillRect(771-w/2,48+i*13,w,4);
    }
    g.fillStyle='#4f7278';g.fillRect(0,205,1024,19);
    for(const [x,y,a]of [[604,170,-.32],[633,187,.16],[857,164,-.29],[936,153,.12],[989,176,.33]]){
      g.save();g.translate(x,y);g.rotate(a);
      g.fillStyle='#36608d';g.fillRect(-26,-56,52,98);
      g.fillStyle='#f0f3d8';g.fillRect(-25,-45,50,73);
      oval(g,0,-13,16,21,'#6e9ca6');g.restore();
    }
    for(const x of [43,498,691,869,907,949,998])bottle(g,x,219,.21*Math.sin(x));
    const colors=['#78804b','#7a4e7a','#bf6777','#d9b66a','#527c73','#bb704f'];
    for(let j=0;j<92;j++){
      const x=11+(j*107)%815,y=181+27*Math.cos(j*1.64);
      oval(g,x,y,11+j%6,11,colors[j%6],j);
      oval(g,x-4,y-4,3.7,2.2,'#e8d7bf',-.44);
    }
    g.fillStyle='#8e4350';g.fillRect(0,218,1024,6);
  });
}

// Small independent illustrations for the weathered white gable at no. 13.
export function wallPaint(c,f){
  panel(c,f,'Заводская, 13 · рисунки на торце',f.length/2,1.56,.019,f.length,1.83,1024,208,g=>{
    const dark='#534951',cream='#eeece0';
    function eyes(x,y,gap,s){
      for(const i of [-1,1]){
        oval(g,x+i*gap,y,s,s*1.25,cream);
        oval(g,x+i*gap+2,y+1,s*.36,s*.54,dark);
      }
    }
    // Rabbit holding a flower.
    line(g,[[74,151],[47,111],[35,104]],'#4b7b68',4);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      oval(g,34+13*Math.cos(a),100+13*Math.sin(a),11,6,'#b15d70',a);
    }
    oval(g,34,100,7,7,'#dbad57');
    oval(g,100,151,26,34,'#8d90a2');
    for(let i of [-1,1]){
      oval(g,100+i*15,47,11,34,'#7f9aa6',i*.29);
      oval(g,100+i*15,48,6,26,'#dbb5ae',i*.29);
      oval(g,101+i*19,182,16,7,'#71879c',i*.18);
    }
    oval(g,100,93,32,32,'#95b4b9');
    eyes(99,88,9,7);
    oval(g,99,106,8,5,'#985b67');
    line(g,[[82,133],[66,141],[59,125]],'#7a9399',9);
    // Low pink hedgehog with an angular fan of spines.
    for(let j=0;j<8;j++){
      const t=Math.PI+j*Math.PI/7;
      line(g,[[533,138],[533+32*Math.cos(t-.21),138+44*Math.sin(t-.21)],
        [533+24*Math.cos(t+.21),138+26*Math.sin(t+.21)]],'#74485b',6);
    }
    oval(g,536,143,30,20,'#bf7387');
    oval(g,563,144,19,10,'#cd9995');
    oval(g,579,141,4,4,dark);oval(g,552,136,4,4,dark);
    for(const x of [524,548])oval(g,x,165,11,5,'#815569');
    // Bird in flight between the two window frames.
    line(g,[[599,112],[613,84],[628,111],[651,80],[657,121]],'#873d43',11);
    oval(g,631,129,29,18,'#a45046',-.21);
    oval(g,652,112,17,16,'#9b4243');oval(g,659,109,5,5,cream);
    line(g,[[666,114],[679,118]],'#c59749',6);
    // Blue owl with a ball by the right-hand corner.
    for(const i of [-1,1]){
      line(g,[[926+i*23,91],[926+i*29,72],[926+i*12,91]],'#34465f',9);
      oval(g,926+i*36,129,11,26,'#34465f',-.47*i);
      line(g,[[926+i*17,148],[926+i*17,171],[926+i*23,173]],dark,5);
    }
    oval(g,926,121,34,43,'#304560');oval(g,926,134,24,23,'#4e91a7');
    eyes(926,105,12,9);oval(g,926,119,6,5,'#d3a345');
    oval(g,865,158,15,15,'#536178');oval(g,865,158,12,12,cream);oval(g,866,158,6,6,dark);
  },true);
}
