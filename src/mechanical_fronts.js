import { block,plane,wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { worksAxis as M,depotAxis as D } from './mechanical_ground.js';
import { mix,paint,tone,solid,frames,levels,gable,flat,entry,light,metal,trim,shadow } from './newtown_forms.js';
import { fill,word,poly,printPanel,sign,enamel,guard,barrier,drainpipe } from './old_street_art.js';
import { body,boxRing,cap,sheet,sill,paneRows,rolling,openBay,splitGate,door,bow,blower,leafFence,bone,warm,brown,yellow,dark,oxide } from './mechanical_walls.js';
import houses from './old_houses.json';
import { siteNames } from './mechanical_sites.js';
import { hotel,tools,wash } from './mechanical_hotel.js';
import { metalStore,aston,garage,clinic } from './mechanical_depot.js';
import { motorOil,archFirst,archStore,tyres,workshop,workshopEnd,dining } from './mechanical_works.js';

function paintStore(c,[r]){
  const o=body(c,r,4.622,'#e4ddd0','plaster',.437);
  cap(c,o,'#afaaa1','#816245');
  const f=o.sides[3];
  for(const [i,u]of [3.83,8.72,14.342].entries())rolling(c,f,u,3.826,3.042,i===1?'#a3967e':'#e3ddd0',.121);
  door(c,f,17.4,'#855540',1.089);
  for(const a of [o.sides[2],o.sides[4]]){
    splitGate(c,a,5.658,4.193,3.35,'#5e4e44',.12,true);
    sill(c,a,12.984,1.886,2.238,1.245,3,2);
  }
}
function paintBooth(c,[r]){
  const o=body(c,r,3.328,'#e8e4d7','plaster',.32);
  cap(c,o,'#aaa596',metal);
  for(const [j,f]of o.sides.entries()){
    block(c.b,f,-.093,f.length+.074,2.962,3.405,-.125,.19,tone(bone,.81));
    if(j===1){
      door(c,f,2.553,'#dad8c8',1.16);
      enamel(c,f,1.163,2.694,'МЕХАНИЧЕСКАЯ','6/2');
    }else paneRows(c,f,[1.194],3,1.548,.973,bone);
  }
}
function autoRepair(c,[r]){
  const o=body(c,r,7.323,'#dcded8','plaster',.246);
  const b=c.b,f=o.sides[4];
  cap(c,o,'#999c9d',bone);
  for(const a of o.sides){
    sheet(c,a,.34,o.h,'#dcded8',.02,a.length-.033,.313,false);
    block(b,a,-.059,a.length+.057,o.h-.188,o.h+.063,-.075,.11,metal);
  }
  const end=o.sides[5];
  paneRows(c,end,[1.122,4.676],4,1.346,1.672,bone,.421,end.length-.348);
  b.face(end.point(0,7.318,.036),end.point(end.length,7.318,.036),end.point(end.length,10.344,.036),bone);
  block(b,f,-.13,f.length+.07,7.17,10.289,-.06,.049,bone);
  b.quad(f.point(0,10.32,.119),f.point(f.length+.147,10.32,.119),f.point(f.length+.147,7.253,-13.749),f.point(0,7.253,-8.242),zinc);
  sign(c,f,16.768,6.38,.097,'А В Т О С Е Р В И С',21.96,2.027,'#dadfda','#236aa4');
  for(const [i,u]of [4.94,11.88,18.67,25.91].entries()){
    rolling(c,f,u,4.407,4.241,'#8c969d',.078,true);
    sign(c,f,u,4.735,.226,['РЕМОНТ','СЕРВИС','ДИАГНОСТИКА','ШИНОМОНТАЖ'][i],4.615,.58,'#285881');
  }
  bow(c,f,30.529,3.262,3.558,2.061,'#718b9c',true);
  door(c,f,30.52,'#526574',1.46,true);
  paneRows(c,o.sides[0],[1.124,4.762],6,1.573,1.538);
  enamel(c,end,end.length-1.552,3.441,'МЕХАНИЧЕСКАЯ','9');
  leafFence(c,[M(313.764,13.382),M(320.733,13.121),M(328.79,13.543),M(329.782,18.796)],1.74,'#336084');
  leafFence(c,[M(259.1,12.459),M(302.148,12.754)],1.739,'#466880');
  leafFence(c,[M(259.1,12.459),M(260.41,26.124)],1.74,'#3d6681');
}
function brickBays(c,r){
  const o=body(c,r,5.013,'#c6b298','brick',.158,'#857662');
  cap(c,o,'#8e8880',warm);
  const f=o.sides[2];
  for(const u of [6.28,13.78,21.78]){
    const [x,y,z]=f.point(u,0,.09);
    rolling(c,f,u,4.446,3.248,'#bfb5a7',c.at(x,z)-y+.079);
    for(const side of [-1,1])block(c.b,f,u+side*2.415-.159,u+side*2.415+.159,-.055,4.247,.011,.194,warm);
  }
  door(c,f,1.455,'#614234',1.189,false);
  sign(c,f,3.043,3.791,.147,'БОКСЫ',1.35,.349,'#334476');
  for(const a of [o.f,o.sides[1]])paneRows(c,a,[2.2],3,2.16,1.158,metal);
  c.collision.insert([r]);
}
function brightBays(c,r,main){
  const b=c.b,col=paint('#d7d8d4'),red=paint('#d23327');
  const o=body(c,r,main?5.526:6.917,col,'plaster',.218,'#898984');
  const {h,sides}=o,f=sides[2];
  cap(c,o,'#989690',red);
  for(const a of sides){
    block(b,a,-.088,a.length+.074,h-1.036,h+.187,-.094,.12,red);
    sheet(c,a,.244,h-1.052,col,.043,a.length-.025,.713,true);
  }
  if(main){
    for(const [i,x]of [3.495,9.68,22.127,28.284,34.019].entries()){
      const w=i<2?4.912:4.215;
      for(const t of [x-w*.5,x+w*.5])block(b,f,t-.098,t+.098,.002,3.725,.016,.197,red);
      block(b,f,x-w*.5-.189,x+w*.5+.189,3.585,3.725,.016,.212,red);
      if(i===0||i===1||i===3)openBay(c,f,x,w,3.417,red,.131);
      else rolling(c,f,x,w,3.464,'#ce3a2e',.112,true);
    }
    door(c,f,18.46,'#ca302a',1.284,false);
    light(c,f,14.819,1.141,1.238,1.884,2,1,red,.082);
    sign(c,f,f.length*.49,h-.418,.175,'АВТОМОЙКА       ПОБЕДА       САМООБСЛУЖИВАНИЯ',32.593,1.061,'#da3223');
    for(const t of [3.63,10.66,17.95,24.85,32.99])splitGate(c,o.f,t,4.176,3.54,'#b2493a');
  }else{
    rolling(c,f,4.549,5.037,4.769,'#bf332b',.112);
    sign(c,f,4.626,h-.441,.203,'ColorService',6.886,1.077,'#e1691e','#4c2021');
    sign(c,f,11.697,h-1.516,.144,'АВТОМАСТЕРСКАЯ',7.211,.723,'#cd3020');
    openBay(c,f,11.816,4.696,3.48,red,.088);
    paneRows(c,sides[1],[3.81],4,2.626,1.278,red);
    for(const u of [5.5,10.46])splitGate(c,o.f,u,3.965,3.879,'#92493d');
  }
  c.collision.insert([r]);
}
const zinc=paint('#acafa8');
const renderers={motorOil,archFirst,archStore,tyres,workshop,workshopEnd,dining,hotel,tools,wash,metalStore,aston,garage,clinic,paintBooth,paintStore,autoRepair};
export function mechanicalFronts(site){
  for(const {id,wings}of houses){
    const tag=siteNames[id];
    if(!tag||tag==='dkzh')continue;
    const rings=wings.map(w=>w.outline);
    renderers[tag](site(...rings[0][0]),rings);
  }
  steelYard(site(...M(158,17)));
  redPylon(site(...M(332,-4.77)));
  brickBays(site(...M(70,-14)),boxRing(M,58,-23.5,84.8,-10.72));
  brightBays(site(...M(256,-18)),boxRing(M,247,-27.8,263,-11.52),false);
  brightBays(site(...M(282,-18)),boxRing(M,266,-27.8,303,-11.52),true);
}


// Бетонная ограда вдоль тротуара у въезда на металлобазу.
function steelYard(c){
  const b=c.b,col=paint('#8a8371'),dark=paint('#665f51');
  const loc=(u,w,h)=>{const [x,z]=M(u,w);return [x,c.at(x,z)+h,z]};
  const j=11.93;
  for(let i=0;i<14;i++){
    const a=170.74+i*2.534,d=a+2.534;
    const frame=wallFrame(M(d,j),M(a,j),loc((a+d)/2,j,0)[1]);
    block(b,frame,-.019,2.56,-.36,1.984,-.19,.09,tone(col,i%3?.95:1.04));
    block(b,frame,-.044,.127,-.358,2.146,-.23,.152,dark);
    block(b,frame,-.063,2.629,1.97,2.077,-.257,.172,tone(col,1.057));
    c.detail(q=>{
      for(let k=.214;k<2.427;k+=.327)plane(q,frame,k,k+.034,.171,1.842,.109,dark);
    });
  }
  barrier(c,M(170.74,j),M(206.22,j),.18);
  const board=wallFrame(M(180.87,j),M(170.743,j),loc(175,j,0)[1]);
  sign(c,board,5.24,2.366,.201,'МЕТАЛЛОБАЗА',8.845,1.164,'#f2cd47','#422e22');
  const hut=boxRing(M,134.64,18.632,141.684,26.012);
  const o=body(c,hut,3.388,'#d8d6c3','plaster',.436,'#687272');
  cap(c,o,'#a6a09a','#485f72',.128);
  const f=o.f;
  light(c,f,1.45,1.34,1.754,1.197,2,1,'#6097b3');
  door(c,f,3.169,'#95a9ac',1.007,true);
  light(c,f,5.274,1.076,2.051,1.422,2,0,'#6a91a4');
  sign(c,f,3.36,2.951,.121,'МЕТАЛЛОПРОКАТ',5.28,.539,'#355b8a');
  paneRows(c,o.sides[1],[1.03],3,1.645,1.329);
  c.collision.insert([hut]);
  // West boundary and posts beside the two independent gates.
  const edge=wallFrame(M(141.539,23.07),M(141.64,28.41),loc(141.66,23.07,0)[1]);
  block(b,edge,0,edge.length,-.647,2.06,-.1,.049,paint('#57594f'));
  for(const t of [143.33,169.663]){
    const [x,z]=M(t,20.38);
    block(b,wallFrame([x,z],M(t+1,20.38),c.at(x,z)),0,.289,-.278,2.906,-.147,.147,oxide);
  }
}
function redPylon(c){
  const f=wallFrame(M(332.57,-4.777),M(330.476,-4.77),c.at(...M(331.46,-4.778)));
  const b=c.b,w=f.length;
  block(b,f,0,w,-.34,6.847,-.253,.226,bone);
  for(const a of [f,wallFrame(M(330.476,-5.033),M(332.57,-5.032),c.at(...M(331.46,-4.778)))]){
    sign(c,a,w/2,6.216,.266,'ЛУКОЙЛ',w,1.116,'#bf1c2d');
    for(const [i,t]of ['АИ-100','АИ-95','АИ-92','ДТ'].entries()){
      const h=4.694-.596*i;
      sign(c,a,w/2,h,.263,t,1.874,.412,'#3b3f43','#e5e5db');
    }
    block(b,a,-.056,w+.044,2.297,2.482,.145,.286,paint('#c51b28'));
  }
  barrier(c,M(332.57,-4.89),M(330.476,-4.9),.245);
}
