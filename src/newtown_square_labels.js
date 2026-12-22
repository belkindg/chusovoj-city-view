// The retail signs share one canvas. No photographs or external fonts are
// needed at runtime. The names and colours follow the MPR elevation and the
// August 2025 walk around the cafe. Tenants changed between those two dates.
import * as T from 'three';
import { glaze } from './kosm10/glazing.js';
import { faceTile } from './newtown_faces.js';

let printed;
function lettering() {
  if(printed)return printed;
  const slots={}, finish=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.36});
  const page=typeof document==='undefined'?null:document.createElement('canvas');
  finish.name='Мира · вывески площади';
  if(page)page.width=page.height=1024;
  const g=page?.getContext('2d');
  let x=0,y=0;
  function add(name,w,back,draw){
    if(x+w>1024){x=0;y+=80;}
    if(y>944)throw Error('Нет места для вывески '+name);
    slots[name]=[x,y,w,80];
    if(g){
      g.save();g.translate(x,y);
      g.beginPath();g.rect(0,0,w,80);g.clip();
      if(back){g.fillStyle=back;g.fillRect(0,0,w,80);}
      draw(w);g.restore();
    }
    x+=w;
  }
  function text(s,c,a,b,x,y,h,font='800',family='Arial'){
    g.fillStyle=c;
    g.font=font+' '+h+'px '+family;
    g.textAlign='center';g.textBaseline='middle';
    g.fillText(s,x??(a+b)*.5,y,b-a);
  }
  const white='#fffdf4';
  function simple(key,label,w,back,ink=white,sz=59,font='800'){
    add(key,w,back,()=>text(label,ink,7,w-7,null,43,sz,font));
  }
  function oval(a,b,rx,ry,col){
    g.fillStyle=col;g.beginPath();g.ellipse(a,b,rx,ry,0,0,Math.PI*2);g.fill();
  }
  add('saturn',512,null,()=>{
    oval(56,40,37,33,'#154e95');g.strokeStyle='#f0ede3';g.lineWidth=2;
    g.beginPath();g.ellipse(56,40,53,15,-.52,0,Math.PI*2);g.stroke();
    text('САТУРН',white,18,90,55,40,15,'italic 800');
    text('С А Т У Р Н','#103d76',109,506,null,44,86,'italic 900','Arial Black');
  });
  add('mpr',512,'#b3303e',()=>{
    text('МПР',white,20,117,null,46,42);
    text('ТОВАРЫ',white,124,228,null,34,19);
    text('ДЛЯ ДОМА',white,124,228,null,57,19);
    g.fillStyle='#2f2732';g.fillRect(249,57,270,24);
    text('ЕРМАК','#191f31',250,378,null,39,29,'italic 900');
    text('ЦЕНТР',white,387,504,null,22,16);
    text('ИНСТРУМЕНТА',white,387,504,null,44,17);
    text('РУЧНОЙ    •    ЭЛЕКТРО    •    БЕНЗО',white,313,500,null,67,10);
  });
  add('rbt',512,'#171d2c',()=>{
    text('RBT.ru','#e0a683',16,219,null,44,53,'italic 800');
    text('БЫТОВАЯ',white,248,387,null,30,21);text('ТЕХНИКА',white,248,387,null,55,21);
    g.fillStyle='#d09977';g.beginPath();g.moveTo(411,0);g.lineTo(392,80);g.lineTo(512,80);g.lineTo(512,0);g.fill();
    text('3',white,430,488,null,31,40);text('этаж',white,410,498,null,60,24);
  });
  add('jeans',512,'#1f5387',()=>{
    text('GLORIA JEANS',white,11,222,null,35,37,'italic 700','Georgia');
    oval(247,35,27,25,'#cb789f');text('GJ',white,223,271,null,37,28,'italic 700');
    text('Gee Jay',white,285,497,null,36,39,'500');
    text('www.gloria-jeans.ru','#c1d2e0',95,404,null,69,15);
  });
  add('dns',512,'#dc833f',()=>{
    text('DNS',white,20,153,null,32,44,'800');
    text('ЦИФРОВАЯ ТЕХНИКА',white,13,164,null,61,13);
    g.strokeStyle=white;g.lineWidth=1.5;
    for(const [u,v,w,h]of [[193,23,44,25],[258,20,18,36],[301,17,23,39],[345,26,29,27]])g.strokeRect(u,v,w,h);
    g.fillStyle='#fff5e8';g.fillRect(405,0,108,80);
    text('3','#d8874d',420,496,null,33,37);text('этаж','#d8874d',420,496,null,62,20);
  });
  simple('dnsRoof','DNS',256,null,'#fa7c23',80,'900');
  simple('grocery','⑤ Пятёрочка',256,null,'#bc3c37',51);
  simple('tele','TELE2',256,'#161720');
  simple('mts','● МТС',256,'#bb2134');
  simple('megafon','◉ МЕГАФОН',256,'#174530');
  simple('gold','585 ◇ ЗОЛОТОЙ',256,'#532232','#fbe0bc');
  simple('print','Палитра',256,'#efde7b','#236a43',54,'italic 800');
  simple('pharmacy','АПТЕКА',256,'#234566');
  add('dodo',512,null,()=>{
    oval(41,40,31,31,'#eb6827');oval(41,37,15,17,white);oval(52,39,12,6,'#cf7a3b');oval(42,31,3,3,'#352421');
    text('ДОДО ПИЦЦА','#b44023',78,504,null,46,69);
    text('ДОДО ПИЦЦА',white,76,502,null,42,69);
  });
  simple('territory','ТерриТория',256,null,'#f7e8d6',56);
  simple('pizza','ПИЦЦЕРИЯ',256,null,'#f4e2d6',54);
  simple('coffee','64° COFFEE',256,null,'#584731',59);
  simple('gift','ПОДАРКИ    СУВЕНИРЫ',256,null,white,46,'600');
  simple('way','➜',128,null,white,78);
  simple('fifth','⑤ Пятёрочка',256,'#494744',white,49);
  add('number13',384,null,()=>{
    text('ШКОЛА № 13','#f1e3c4',10,376,null,46,73);
    text('ШКОЛА № 13','#bc2726',7,372,null,42,73);
  });
  add('poster13',256,'#eee6da',()=>{
    for(let i=0;i<10;i++){
      const x=22+(i%5)*53,y=i<5?19:65;
      const c=['#9c4345','#6791a2','#ae7560','#7e785f','#727980'][i%5];
      oval(x,y,8,5,c);
      for(let j=0;j<5;j++)oval(x+j*4-8,y-4-4*Math.sin(j*.73),1.5,3.7,c);
    }
    text('ТЕРРОРИЗМУ НЕТ!','#473936',46,210,null,41,18);
  });
  add('fence5',192,null,()=>{
    g.strokeStyle='#7b363d';g.lineWidth=1.5;
    for(let i=0;i<16;i++){
      const x=i*12;
      g.beginPath();g.moveTo(x+.5,0);g.lineTo(x+.5,80);g.stroke();
      for(const h of [15,65]){
        g.beginPath();g.arc(x+6,h,5.8,0,2*Math.PI);g.stroke();
      }
    }
    for(const h of [8,22,58,72]){
      g.beginPath();g.moveTo(0,h);g.lineTo(192,h);g.stroke();
    }
  });
  simple('street13','УЛ. ЛЫСЬВЕНСКАЯ 99',256,'#244f94',white,53);
  simple('school1','ШКОЛА № 1',256,'#476474');
  simple('school5','ШКОЛА № 5',256,'#7c3732');
  simple('school13','ШКОЛА № 13',256,'#695849');
  simple('gymnasium','ГИМНАЗИЯ',256,'#44596a');
  simple('boarding-new','ШКОЛА-ИНТЕРНАТ',256,'#455b62');
  add('sports',512,null,()=>{
    text('СОК «Чусовской»','#15324f',9,506,null,46,69);
    text('СОК «Чусовской»','#4096ce',6,504,null,42,69);
  });
  simple('gto','ГТО',128,'#903e39','#ece8df',52);
  simple('address','ул. Мира, 17',256,'#244f94');
  for(let i=0;i<2;i++){
    add('food'+i,128,i?'#f9dda9':'#6a8f41',w=>{
      oval(66,40,51,30,'#dfa347');oval(66,40,47,27,'#f5cf68');
      for(let j=0;j<19;j++)oval(63+Math.cos(2.4*j)*(13+21*(j%4)/3),39+Math.sin(2.4*j)*(13+9*(j%4)/3),5,5,j%4?'#bb4636':'#768743');
    });
  }
  if(page){
    finish.map=new T.CanvasTexture(page);
    finish.map.colorSpace=T.SRGBColorSpace;
    finish.map.anisotropy=4;
  }
  printed={slots,finish};return printed;
}

// Keep one draw for labels and one for the reflected glass per building.
// Positions use the wall's exterior normal. Reading direction is decreasing u.
export function shopDisplay(c){
  const b=new c.b.constructor(),lights=[];
  const {slots,finish}=lettering();
  function print(f,key,a,r,y,t,d,panels=1){
    if(panels===1)return faceTile(b,f,a,r,y,t,d,slots[key]);
    const [x,z,w,h]=slots[key],size=(w-6)/panels;
    for(let i=0;i<panels;i++){
      const u=a+(r-a)*i/panels;
      faceTile(b,f,u,u+(r-a)/panels,y,t,d,[x+3+size*(panels-1-i),z+3,size,h-6],undefined,false,0);
    }
  }
  function glass(f,a,r,y,t,d,color){
    lights.push([f.point((a+r)*.5,(y+t)*.5,d),Math.atan2(f.nx,f.nz),r-a,t-y,color]);
  }
  function finishShop(){
    if(b.position.length)c.signs.add(b.mesh(finish));
    if(!lights.length)return;
    const g=new T.InstancedMesh(new T.PlaneGeometry(1,1),glaze,lights.length);
    const obj=new T.Object3D();
    lights.forEach(([p,ang,w,h,hex],i)=>{
      obj.position.set(...p);obj.rotation.y=ang;obj.scale.set(w,h,1);obj.updateMatrix();
      g.setMatrixAt(i,obj.matrix);g.setColorAt(i,new T.Color(hex));
    });
    g.name='Новый город · стекло торговых залов';
    c.signs.add(g);
  }
  return {print,glass,finishShop};
}
