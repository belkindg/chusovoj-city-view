import * as THREE from 'three';
import { beam, pipe, disc, shell, railing } from './plant.js';
import { worksMaterial, road, drapePolygon } from './works.js';
import { frame } from './lyamino.js';
import { wallFrame, renderSign, block, windowAt, doorAt } from './architecture.js';
import { carousel, boatSwings, sunRide, seat, ticketOffice, spin, enclosure, boards, deck } from './ermak.js';
import { visitor, byTheRides } from './ermak_visitors.js';
import layout from './ermak_layout.json';
import parkPhotos from './ermak_photos.json';

// Схемы на Сивкова and the 2008–2022 aerials fix the surviving pads.
// History photos 39 (west row), 11 (troikas), 21 (drum) and 28 (pond)
// constrain the lost wheel. See .build/dec18-park/camera.py for the fit.
const blendPoint=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const col=hex=>new THREE.Color(hex);
const red=col('#c33d2e'),coral=col('#de6246'),blue=col('#237593'),sky=col('#65b2c4'),gold=col('#eeb136');
const green=col('#368169'),cream=col('#fbeabb'),white=col('#eeecdb'),iron=col('#465559'),black=col('#2e3334');
const silver=col('#a9aba3'),wood=col('#a06b3e'),chestnut=col('#76432a'),straw=col('#c7985a'),grey=col('#999884');
const palette=[red,sky,gold,green,coral,blue],tau=2*Math.PI;
const pt=([x,,z])=>[x,z];
const lift=([x,y,z],h)=>[x,y+h,z];
const below=(at,[x,,z],h=0)=>[x,at(x,z)+h,z];
const base=(o,angle,at)=>frame(o,angle,at(...o));
const ring=(p,l,r,f,b)=>[p(l,f,0),p(r,f,0),p(r,b,0),p(l,b,0)].map(pt);
const tint=(color,i)=>color.clone().multiplyScalar(.79+(i*13%9)*.05);
const link=(b,a,d,r,tone)=>pipe(b,[a,d],r,tone,10,true);
const front=(p,x,q,l)=>wallFrame(pt(p(x-l/2,q,0)),pt(p(x+l/2,q,0)),p(0,0,0)[1]);
const sign=(g,f,s,y,d,text,w,h,bg='#a53929',ink='#fff3ca')=>renderSign(g,f,s,y,d,text,w,h,bg,ink,'street');
const {wheel:{at:wheel},surprise:{at:surprise},flower:{at:flower},troika:{at:horses},track:{at:track}}=layout;
const town=[851,3622.6];
const basis='Снимки ПКиО «Ермак», две схемы у входа и виды парка сверху. Размеры и места показаны приблизительно.';
export const classicPlaces=[
 ['Колесо обозрения','У входа с Сивкова',898.5,3346.6,129,16,49],
 ['Сюрприз','Наклонный барабан у танцплощадки',954.6,3446.4,326,15,38],
 ['Автодром','Электрические машинки под навесом',912,3381,121,3,50],
 ['Солнышко','Детское колесо по пути к пруду',867,3426.2,19,8,41],
 ['Ромашка','Карусель с подвесными кабинами',801,3387.3,296,6,42],
 ['Карусель с лошадками','Тройки и деревянные повозки',821.3,3384.8,304,0,43],
 ['Ветерок','Цепочная карусель под полосатым тентом',895,3405.7,79,3,43],
 ['Грибок','За каруселью с тройками',819.5,3388.7,187,5,47],
 ['Детские машинки','Маленькие автомобили с рулями',840.5,3374.4,224,-6,35],
 ['Лодочки и качели','Школьные и детские лодочки',889.5,3395.6,328,4.6,44],
 ['Вращающиеся качели','Шесть решётчатых кабин',885.9,3408.8,301,1,45],
 ['Городок за прудом','Каменные стены и бревенчатые башни',859.8,3638,326,7,52],
 ['Вид на колесо из городка','От башни через пруд',850.7,3623.3,21,4,40],
 ['Лодочная станция на пруду','Катамараны «Янтарь» и лодки',881,3479,119,-7,52],
 ['Танцплощадка','Открытая эстрада',965,3443,108,4,52],
 ['Вихрь','Большая цепочная карусель',801,3387.3,296,9,44,'1990'],
 ['Колокольчик','Кабинки под синими зонтиками',851,3385.6,56,2,45,'1990']
].map(([title,subtitle,x,z,heading,pitch,fov,park])=>{
 const common=!park&&title!=='Ромашка';
 const time=common?'1980-е и 1990-е':park==='1990'?'1990-е':'конец 1980-х';
 return {title,subtitle:subtitle+' · ПКиО · '+time,x,z,heading,pitch,park:park||'1980',common,fov};
});

const quay=deck([894.4,3465.3],180,12.7,3.64,81.57,81.14);
const landing=deck([880.1,3479.54],90,23,3.08,81.14);
export const oldDecks=[quay,landing];

const archiveLabels=[
 ['Колесо обозрения',wheel,12.43,27.54,'Установлено в 1976 году. По снимкам с высоты и от городка за прудом колесо стояло недалеко от входа. Ось привязана приближённо. Высота и диаметр взяты по серийному образцу.'],
 ['Сюрприз',surprise,layout.surprise.pad,9.86,'Установлен в 1983 году. На схеме парка площадка отмечена рядом с танцплощадкой. Диаметр барабана в модели около 11 м.'],
 ['Автодром',track,13.3,6.1,'Манеж с бамперными электромобилями появился к юбилею города в 1983 году. Предполагаемое место у гаража.'],
 ['Ромашка',flower,7.86,6.53,'Аттракцион открыли в 1983 году. Внешний вид восстановлен по образцу из другого парка. Место на дальней площадке предположительное.','1980'],
 ['Вихрь',flower,9.45,9.8,'Парк приобрёл «Вихрь» в 1990-е годы. Конструкция по аналогии с ейской каруселью. Место предположительное.','1990'],
 ['Колокольчик',layout.bell.at,4.81,3.71,'Карусель появилась в 1990-е годы. На обеих схемах стоит с западной стороны от лодочек.','1990'],
 ['Солнышко',layout.sun.at,3.45,6.2,'Детское колесо с улыбающимся солнцем на оси. На старой схеме парка указано под номером 22, между качелями и прудом.'],
 ['Карусель с лошадками',horses,6.25,2.34,'На снимках 1981 года видны тройки с деревянными повозками. Место оценено по виду на большое колесо за лошадками.'],
 ['Грибок',layout.cap.at,5.4,4.68,'Широкая круглая крыша хорошо видна на снимках с высоты. Карусель появилась в 1983 году.'],
 ['Ветерок',layout.wind.at,4.52,3.96,'В парке с 1983 года. Лёгкие подвесные сиденья на цепочках. Место в этот период предположительное.'],
 ['Школьные лодочки',layout.school.at,4.9,5.84,'Более высокие качели для школьников. На схеме парка по соседству стоят детские лодочки и «Колокольчик».'],
 ['Вращающиеся качели',layout.cages.at,6.17,3.75,'На отдельной площадке за лодочками. В решётчатых кабинах можно было качаться стоя.'],
 ['Детские машинки',layout.cars.at,3.66,2.28,'Открытая карусель с маленькими автомобилями. Размер машинок оценён по фотографии с детьми. Место предположительное.'],
 ['Каменно-деревянный городок',town,17,7.8,'Городок на другом берегу начали строить в 1984 году. На архивных снимках видны каменная стена, дозорные башни и домик с балконом.'],
 ['Лодочная станция',[892,3476.8],10,2.3,'У деревянного настила пришвартованы лодки и водные велосипеды «Янтарь».'],
 ['Эстрада и танцплощадка',[995.6,3453],5.4,6,'Танцевальная площадка появилась в середине 1970-х. Здесь выступали вокально-инструментальные ансамбли.'],
 ['Детские лодочки',layout.junior.at,4.15,4.4,'Невысокие качели со стороны главной аллеи, рядом со школьными лодочками.']
];
function pickShape(at,r){
 const rect=[layout.track,layout.wheel,layout.school,layout.junior,layout.cages,layout.sun].find(ride=>ride.at===at);
 if(!rect)return {circle:[...at,r]};
 const a=rect===layout.wheel?r:(rect.width??rect.count*rect.spacing)*.5,b=rect===layout.wheel?2.63:rect.depth*.5;
 return {poly:ring(frame(at,rect.angle,0),-a,a,-b,b)};
}
export const classicLabels=archiveLabels.map(([name,at,r,top,note,park='past'],i)=>{
 const photo=parkPhotos[name.endsWith('лодочки')?'Лодочки':name];
 return {id:'ermak-archive-'+i,name,kind:'hall',park,top,shape:pickShape(at,r),facts:['Чусовской ПКиО',note],
   photo,basis:photo?'Фото из истории ПКиО «Ермак» · parkermak.ru. Размеры ориентировочные.':basis};
});


function addGroup(parent,name){
 const g=new THREE.Group();g.name=name;parent.add(g);return g;
}
function show(b,g){
 const m=b.mesh(worksMaterial);m.castShadow=true;g.add(m);return m;
}
function roundBase(b,at,o,r,tone,h=.28){
 const [x,z]=o,y=at(...o);
 shell(b,x,z,y-1.06,y+h,r,r,tint(tone,1),40);
 disc(b,x,z,y+h,r,tone,40);
}
function kiosk(b,g,at,barriers,o,angle,name,bg='#a23125'){
 const p=base(o,angle,at),shape=ring(p,-1.32,1.32,-1.1,1.1);
 barriers.insert([shape]);
 for(let i=0;i<4;i++){
   const f=wallFrame(shape[i],shape[(i+1)%4],p(0,0,0)[1]),w=f.length;
   block(b,f,0,w,-.47,2.75,-.121,0,cream);
   block(b,f,0,w,-.34,.66,0,.026,sky);
   block(b,f,-.19,w+.19,2.74,2.89,-.04,.24,blue);
   if(i===2)doorAt(b,f,1.31,.1,.9,2.14,.043,blue,iron);
   else windowAt(b,f,w/2,.99,w-.54,1.24,.058,white,iron,{panes:2});
 }
 beam(b,p(-1.5,0,2.83),p(1.5,0,2.83),2.54,.14,blue);
 beam(b,p(-1.07,-1.24,.94),p(1.07,-1.24,.94),.35,.074,wood);
 sign(g,front(p,0,-1.1,2.64),1.32,2.516,.073,name,2.52,.456,bg);
}

// Twenty equally spaced suspension points fit the archive side view. Use
// the standard 24.5 m double rim as a scale reference for the open wheel.
function ferris(b,g,at,barriers,T){
 const {at:wheel,angle,hub:h,radius:r,count:n,width,depth}=layout.wheel;
 const y=at(...wheel),p=frame(wheel,angle,y),step=1.27;
 const drum=addGroup(g,'Колесо обозрения · обод и кабинки');
 drum.position.set(...p(0,0,h));drum.rotation.y=(90-angle)*tau/360;
 const hoop=new T(),cars=[],per=tau/n;
 const point=(a,r,q)=>[Math.cos(a)*r,Math.sin(a)*r,q];
 const support=col('#537d75'),rim=col('#c8d7cf'),strut=col('#609597');
 for(const side of [-1,1]){
   for(const d of [-1,1]){
     const root=p(d*5.54,side*3.99,.08);
     beam(b,below(at,root,-.32),lift(root,.45),1.16,1.15,grey);
     const leg=(t,i)=>p(d*5.54*(1-t)+.223*i,side*(3.99-2.52*t),.46+(h-.46)*t);
     for(const i of [-1,1])beam(b,leg(0,i),leg(1,i),.13,.14,support);
     for(let i=0;i<22;i++){
       const k=i%2?1:-1;
       beam(b,leg(i/22,k),leg((i+1)/22,-k),.062,.055,green);
     }
   }
   for(const height of [2.1,5.1,8.7,11.9]){
     const u=(height-.46)/(h-.46),s=5.54*(1-u),q=side*(3.99-2.52*u);
     beam(b,p(-s,q,height),p(s,q,height),.121,.123,support);
   }
   for(let i=0;i<n;i++){
     const a=i*per,t=a+per,q=1.25*side;
     // Slim lattice rim, one primary spoke on each side and crossed stays.
     for(const d of [r,r-.36])beam(hoop,point(a,d,q),point(t,d,q),.085,.092,rim);
     for(let j=0;j<6;j++){
       const m=k=>blendPoint(point(a,r-(k%2)*.36,q),point(t,r-(k%2)*.36,q),k/6);
       beam(hoop,m(j),m(j+1),.036,.036,strut);
     }
     beam(hoop,point(a,r,q),point(a,.57,q*.86),.089,.092,strut);
     beam(hoop,point(a,r-.36,q),point(a+per,.63,-q*.86),.029,.029,iron);
     beam(hoop,point(a,r*.52,q),point(t,r*.52,q),.052,.053,strut);
     beam(hoop,point(a+.5*per,(r-.33)*Math.cos(per*.5),q),point(a,r*.52,q),.023,.024,strut);
     beam(hoop,point(a,r-.39,q),point(t,r-.39,-q),.038,.039,rim);
   }
 }
 link(b,p(0,-1.89,h),p(0,1.89,h),.429,tealMetal);
 for(const v of [-1,1]){
   link(b,p(0,v*1.18,h),p(0,v*1.66,h),.731,support);
   link(b,p(0,v*1.67,h),p(0,v*1.83,h),.512,coral);
   link(b,p(0,v*1.83,h),p(0,v*1.92,h),.32,gold);
 }
 for(let i=0;i<n;i++){
   const a=i*per;
   link(hoop,point(a,r,-1.36),point(a,r,1.36),.071,iron);
   const c=new T(),tone=[red,sky,gold,green,coral][i%5];
   // Thin, shallow round roof, two opposing benches and an open gap
   // between the floor and the waist rail. Ground clearance at bottom .78.
   shell(c,0,0,-1.87,-1.74,.774,.899,tone,20);
   disc(c,0,0,-1.866,.78,iron,20);disc(c,0,0,-1.735,.898,wood,20);
   shell(c,0,0,-1.78,-1.632,.893,.91,tone,20);
   shell(c,0,0,.064,.153,1.058,1.054,tone,24);
   shell(c,0,0,.15,.354,1.054,.184,tone,24);
   disc(c,0,0,.063,1.058,cream,24);disc(c,0,0,.357,.19,cream,14);
   const rail=(a,h,rad=.891)=>[Math.cos(a)*rad,h,Math.sin(a)*rad];
   for(let j=0;j<16;j++){
     const a=j*tau/16,d=(j+1)*tau/16;
     beam(c,rail(a,-.857),rail(d,-.857),.037,.041,cream);
     beam(c,rail(a,-1.62),rail(a,-.855),.029,.03,tone);
     if(Math.abs(Math.cos((a+d)/2))>.65)c.quad(rail(a,-1.64),rail(d,-1.64),rail(d,-1.123),rail(a,-1.123),tone);
   }
   for(const k of [-1,1]){
     beam(c,[k*.515,-1.327,-.543],[k*.515,-1.327,.543],.328,.092,wood);
     beam(c,[k*.74,-1.353,-.502],[k*.74,-1.353,.502],.066,.592,tone);
     beam(c,[0,-1.777,k*.893],[0,.068,k*.893],.062,.063,cream);
     for(const j of [-1,1])beam(c,[0,-.051,k*.889],[j*.624,-.854,k*.63],.028,.032,tone);
   }
   if(i%4!==0)visitor(c,(s,q,h)=>[-.501+s,-1.273+h,q-.217],1.56+i%4*.061,i,'ride');
   if(i%3===1)visitor(c,(s,q,h)=>[.501-s,-1.273+h,.227-q],1.39,i+4,'ride');
   cars.push(show(c,drum));
 }
 const wheelMesh=show(hoop,drum);
 barriers.insert([ring(p,-width/2,width/2,-depth/2,depth/2)]);
 beam(b,p(-7.68,0,.24),p(7.68,0,.24),6.39,.86,support);
 for(let k=-38;k<=38;k++)beam(b,p(k*.197,-3.25,.699),p(k*.197,3.25,.699),.193,.079,straw);
 for(const q of [-3.184,3.184]){
   for(const v of [-1,1])railing(b,[p(v*1.305,q,.741),p(v*7.58,q,.741)],support);
   for(let i=0;i<5;i++)beam(b,p(-1.282,q*(1+i*.093),.663-i*.138),p(1.282,q*(1+i*.093),.663-i*.138),.32,.145,grey);
   for(const s of [-1.25,1.25])railing(b,[p(s,q,.731),p(s,q*1.448,.03)],support);
 }
 for(const s of [-7.55,7.55])railing(b,[p(s,-3.17,.744),p(s,3.17,.744)],support);
 for(const q of [-step,step])for(const s of [-4,4]){
   link(b,p(s,q-.183,2.89),p(s,q+.183,2.89),.409,iron);
   link(b,p(s,q-.219,2.89),p(s,q+.219,2.89),.216,red);
   beam(b,p(s,.97*q,.688),p(s,q,2.81),.386,.45,tealMetal);
 }
 const f=front(p,0,-4.95,5.6);
 for(const s of [-2.61,2.61])beam(b,p(s,-4.95,-.27),p(s,-4.95,2.89),.083,.09,support);
 block(b,f,0,5.6,2.35,2.89,-.074,.074,support);
 sign(g,f,2.8,2.625,.092,'КОЛЕСО ОБОЗРЕНИЯ',5.57,.522,'#226665');
 kiosk(b,g,at,barriers,pt(p(-9.92,-3.2,0)),angle,'БИЛЕТЫ');
 return t=>{
   const a=t*tau/310;
   wheelMesh.rotation.z=a;
   cars.forEach((m,i)=>m.position.set(...point(a+per*i,r,0)));
 };
}


// The original photographs show a ring with standing passenger positions,
// an open truss beneath the floor and a hydraulic ram under the high side.
function centrifuge(b,g,at,barriers,T){
 const {at:o,angle,radius:r,pad,count:n}=layout.surprise;
 const y=at(...o),p=frame(o,angle,y),slope=.68,h=1.21+Math.sin(slope)*r;
 const pivot=addGroup(g,'Сюрприз · подъёмная рама');
 pivot.position.set(...p(0,0,h));pivot.rotation.y=(90-angle)*tau/360;
 const tip=addGroup(pivot,'Барабан');tip.rotation.z=-slope;
 const cage=new T(),powder=col('#b2d6cc'),wine=col('#873e30');
 roundBase(b,at,o,pad,grey,.096);barriers.insert([spin(...o,pad)]);
 for(const q of [-.934,.934]){
   for(const s of [-2.21,2.29]){
     beam(b,p(s,q,.18),p(0,q,h-.45),.291,.272,tealMetal);
     beam(b,p(s-.6,q,.067),p(s+.6,q,.067),.61,.362,iron);
   }
   beam(b,p(-2.52,q,.36),p(2.51,q,.36),.347,.26,tealMetal);
   const ram=p(-2.15,q,3.39);
   link(b,p(-1.51,q,.35),ram,.22,green);
   link(b,ram,p(-2.73,q,h+1.37),.141,silver);
   beam(b,p(-2.93,q,h+1.52),p(2.3,q,h-2.64),.238,.263,tealMetal);
 }
 link(b,p(0,-1.29,h-.59),p(0,1.29,h-.59),.38,red);
 shell(cage,0,0,-.68,.31,.669,.51,green,24);
 disc(cage,0,0,.314,.513,cream,24);
 shell(cage,0,0,.29,.98,.245,.11,coral,16);
 const point=(a,r,h)=>[r*Math.cos(a),h,r*Math.sin(a)];
 for(let i=0;i<n;i++){
   const a=i*tau/n,t=(i+1)*tau/n,m=(a+t)/2;
   const edge=(R,v,w,paint)=>beam(cage,point(a,R,v),point(t,R,v),w,w,paint);
   if(i%3===0){
     for(const v of [0,-.325])beam(cage,point(a,.29,v),point(a,r-.16,v),.076,.074,tealMetal);
     for(let j=0;j<10;j++)beam(cage,point(a,.41+j*.485,j%2?-.325:0),point(a,.895+j*.485,j%2?0:-.325),.037,.042,powder);
     beam(cage,point(a,.64,-.58),point(a+.5*tau/12,r-1.1,-.11),.05,.048,tealMetal);
   }
   edge(r,-.075,.129,tealMetal);edge(r-1.04,-.102,.093,tealMetal);
   edge(r,.82,.038,powder);edge(r,1.77,.047,cream);
   edge(r-1.01,.93,.037,cream);edge(r-1.01,.217,.031,powder);
   cage.quad(point(a,r-1.04,.016),point(t,r-1.04,.016),point(t,r,.016),point(a,r,.016),i%2?silver:grey);
   for(const d of [r,r-1.01])beam(cage,point(a,d,.023),point(a,d,d===r?1.804:.942),.041,.04,tealMetal);
   for(let j=1;j<5;j++)beam(cage,point(a+(t-a)*j/5,r-1.01,.17),point(a+(t-a)*j/5,r-1.01,.918),.015,.015,powder);
   const seat=(u,v,offset=0)=>[Math.cos(m)*(r-.087+offset)-Math.sin(m)*u,v,Math.sin(m)*(r-.087+offset)+Math.cos(m)*u];
   // Rolled half-cylinder back, front pad, two visible handrails with
   // arched tops. Gaps between them are open as in the 1990 photo.
   if(i%3!==1)visitor(cage,(s,q,h)=>seat(q,.026+h,-.163-s),1.58+(i*17%21)*.01,i+4,'bar');
   const arc=(j,side=0)=>{
     const a=j*tau/20;
     return seat(.282*Math.cos(a),1.136+.283*Math.sin(a)+.336*Math.max(-1,Math.min(1,5*Math.sin(a))),side);
   };
   for(let j=0;j<20;j++){
     const a=arc(j),d=arc(j+1);
     cage.face(seat(0,1.135,-.043),a,d,i%2?wine:tealMetal);
     cage.face(seat(0,1.135,.132),a,d,i%3?cream:powder);
   }
   for(const k of [-1,1]){
     const u=k*.309;
     beam(cage,seat(u,.116),seat(u,1.56),.032,.031,cream);
     beam(cage,seat(u,.839),seat(u,.839,-.287),.038,.042,powder);
   }
   pipe(cage,[-3,-2,-1,0,1,2,3].map(j=>seat(.306*Math.sin(j*.518),1.56+.31*Math.cos(j*.518))),.019,cream,6);
 }
 const rotating=show(cage,tip);
 enclosure(b,at,o,pad);
 const landing=5.52;
 for(let i=0;i<7;i++)beam(b,p(landing+.311*i,-1.02,1.152-.158*i),p(landing+.311*i,1.02,1.152-.158*i),.319,.138,wood);
 for(const q of [-1,1])railing(b,[p(landing,q,1.216),p(7.53,q,.155)],cream);
 kiosk(b,g,at,barriers,pt(p(9.03,2.43,0)),158,'СЮРПРИЗ');
 return t=>{rotating.rotation.y=t*.49;};
}


const tealMetal=col('#426c6b');

function auto(b,p,tone,electric=true){
 // Different silhouettes in the park photos. Wide rubber skirt and a pair
 // of twin headlights on the electric car, exposed wheels on the children's ride.
 const k=electric?1:.7;
 const plate=(u,w,l,h,t=.053)=>[[u,-w,l],[u,w,l],[u,w,h-t],[u,w-t,h],[u,t-w,h],[u,-w,h-t]];
 function coachwork(rows,paint){
   const sections=rows.map(a=>plate(...a).map(q=>p(...q)));
   for(let i=0;i<sections.length-1;i++){
     const a=sections[i],d=sections[i+1];
     for(let j=0;j<6;j++)b.quad(a[j],a[(j+1)%6],d[(j+1)%6],d[j],paint);
   }
   for(const face of [sections[0],sections.at(-1)])for(let j=1;j<5;j++)b.face(face[0],face[j],face[j+1],paint);
 }
 const lamp=(s,q,h,r,coat)=>link(b,p(s,q,h),p(s+.028,q,h),k*r,coat);
 const bar=(a,d,r,t)=>beam(b,p(...a),p(...d),k*r,k*r,t);
 const tire=electric?black:iron;
 coachwork([[-.89,.376,.193,.457],[-.74,.509,.165,.476],[.577,.509,.165,.47],[.9,.398,.194,.455]],tone);
 coachwork([[-.891,.373,.386,.545],[-.652,.505,.415,.709],[-.49,.495,.418,.705]],tone);
 coachwork([[.313,.493,.427,.718],[.528,.498,.413,.704],[.903,.407,.39,.593,.078]],tone);
 for(const d of [-1,1]){
   const q=d*.474;
   beam(b,p(-.668,q,.515),p(.567,q,.529),.079*k,.184*k,tone);
   bar([-.68,d*.515,.554],[.58,d*.515,.554],.024,cream);
   bar([.58,d*.515,.554],[.88,d*.415,.505],.021,silver);
   if(electric){
     for(const t of [.215,.345]){
       lamp(.901,t*d,.503,.074,iron);
       lamp(.923,t*d,.503,.057,cream);
     }
     bar([.372,d*.332,.733],[.873,d*.274,.616],.025,cream);
     bar([-.712,d*.422,.371],[-.842,d*.353,.492],.039,red);
   }else{
     lamp(.892,.337*d,.521,.098,silver);
     lamp(.919,.337*d,.522,.076,cream);
     for(const s of [-.584,.573]){
       const hub=(q,t,color)=>link(b,p(s,d*(q-.062),.247),p(s,d*q,.247),t*k,color);
       hub(.561,.209,tire);hub(.58,.13,silver);hub(.595,.068,cream);
     }
   }
 }
 beam(b,p(.911,-.142,.467),p(.911,.142,.467),.014*k,.16*k,iron);
 for(const h of [.406,.465,.523])bar([.927,-.146,h],[.927,.146,h],.014,silver);
 if(electric){
   const outline=[[-.992,0],[-.963,-.31],[-.802,-.5],[-.551,-.57],[.58,-.57],[.845,-.484],[.976,-.289],[1.01,0]];
   outline.push(...outline.slice(1,-1).reverse().map(([s,q])=>[s,-q]));
   outline.forEach(([u,v],i)=>{
     const [s,q]=outline[(i+1)%outline.length];
     beam(b,p(u,v,.206),p(s,q,.206),.17,.261,black);
     beam(b,p(u,v,.337),p(s,q,.337),.138,.033,iron);
     beam(b,p(u,v,.111),p(s,q,.111),.18,.048,iron);
     if(u>.86)bar([u,v,.368],[s,q,.368],.044,silver);
   });
   beam(b,p(-.761,0,.604),p(-1.09,0,3.97),.046,.045,iron);
   beam(b,p(-1.19,0,3.97),p(-.893,0,3.97),.108,.047,silver);
 }else{
   for(const s of [-.959,.952])beam(b,p(s,-.502,.327),p(s,.502,.327),k*.089,k*.104,silver);
   for(const j of [-.4,.4])bar([.518,j,.697],[.386,j,.902],.034,silver);
   bar([.383,-.4,.902],[.383,.4,.902],.038,silver);
 }
 beam(b,p(-.235,-.427,.484),p(-.235,.427,.484),.474*k,.092*k,tire);
 beam(b,p(-.47,-.42,.678),p(-.47,.42,.678),.078*k,.397*k,tire);
 bar([.348,-.18,.43],[.166,-.18,.853],.05,iron);
 const rim=a=>p(.165+.091*Math.cos(a),-.18+.172*Math.sin(a),.853-.141*Math.cos(a));
 bar([.165,-.35,.853],[.165,-.01,.853],.024,silver);
 for(let i=0;i<12;i++)beam(b,rim(i*tau/12),rim((i+1)*tau/12),k*.029,k*.031,cream);
}

function autodrome(b,g,at,barriers){
 const y=at(...track)+.44,p=frame(track,layout.track.angle,y);
 const body=ring(p,-13.36,13.36,-7.59,7.59);
 barriers.insert([body]);
 beam(b,p(-13.33,0,-.476),p(13.33,0,-.476),15.34,1.01,grey);
 for(let i=0;i<27;i++)beam(b,p(-13.24+i*.981,0,.064),p(-12.27+i*.981,0,.064),15.02,.08,tint(silver,i));
 for(const side of [-1,1]){
   for(let k=-3;k<=3;k++){
     const s=k*4.38,q=7.48*side;
     beam(b,p(s,q,-.82),p(s,q,4.34),.14,.143,tealMetal);
     for(const d of [-1,1])beam(b,p(s,q,3.13),p(s+d*.82,q,4.26),.085,.089,tealMetal);
     beam(b,p(s,0,5.47),p(s,q,4.31),.129,.13,cream);
   }
   beam(b,p(-13.25,side*7.45,.243),p(13.25,side*7.45,.243),.385,.358,black);
   beam(b,p(13.16*side,-7.47,.23),p(13.16*side,7.47,.23),.322,.356,black);
   b.quad(p(-13.85,0,5.56),p(13.85,0,5.56),p(13.85,8.04*side,4.32),p(-13.85,8.04*side,4.32),cream);
   for(let i=0;i<30;i++){
     const s=i*.92-13.8,q=8*side;
     b.quad(p(s,q,4.35),p(s+.92,q,4.35),p(s+.92,q,3.89),p(s,q,3.89),i%2?red:cream);
     if(side===1)beam(b,p(s,-7.47,4.07),p(s,7.47,4.07),.019,.021,iron);
   }
   if(side===1)for(let k=-12;k<=12;k++)beam(b,p(-13.14,k*.609,4.093),p(13.14,k*.609,4.093),.018,.019,iron);
   const f=front(p,0,-8.02*side,27.6);
   if(side===1)sign(g,f,13.8,4.57,.054,'А В Т О Д Р О М',9.23,1.06,'#9f3324');
   for(const q of [-7.46,7.46]){
     beam(b,p(13.2*side,0,4.14),p(13.2*side,q,4.14),.13,.129,tealMetal);
     b.face(p(13.32*side,q,4.21),p(13.32*side,0,5.54),p(13.32*side,0,4.21),sky);
   }
   for(let i=0;i<17;i++){
     beam(b,p(13.25*side,-7.2+i*.9,.19),p(13.25*side,-7.2+i*.9,1.195),.052,.046,green);
   }
   beam(b,p(13.25*side,-7.2,1.195),p(13.25*side,7.2,1.195),.066,.071,tealMetal);
 }
 for(const [i,[u,v,a]] of [[-10,-5.14,84],[-7,-5.21,98],[-3.88,-4.94,95],[2,-4.24,54],[6.46,-3.26,150],[10.14,-5.25,135],
    [-9,1.52,16],[-5,3.97,-97],[.41,2.82,235],[5,2,53],[9.53,3.61,249]].entries()){
   const car=frame(pt(p(u,v,0)),a,y+.103);
   auto(b,car,palette[(i*5)%6]);
   if(i!==5&&i!==10)visitor(b,(s,q,h)=>car(s-.216,q-.143,h+.536),i%2?1.74:1.53,i+5,'drive');
 }
 for(const side of [-1,1]){
   beam(b,p(-13.1,side*7.94,.063),p(13.1,side*7.94,.063),.93,.15,wood);
   for(const s of [-1,1])railing(b,[p(1.6*s,side*8.34,.13),p(13.2*s,side*8.34,.13)],green);
   for(let j=0;j<4;j++)beam(b,p(-1.51,side*(8.45+j*.32),.07-.138*j),p(1.51,side*(8.45+j*.32),.07-.138*j),.35,.18,wood);
 }
}


function pony(b,p,x,z,tone){
 const hair=tone===chestnut?black:chestnut;
 // Polygon sections run from hindquarters to the neck and muzzle.
 function body(sections,paint){
   const v=([s,h,w,d],a)=>p(x+s,z+w*Math.cos(a),h+d*Math.sin(a));
   for(let j=1;j<sections.length;j++)for(let i=0;i<8;i++){
     const u=sections[j-1],t=sections[j],a=i*tau/8,k=(i+1)*tau/8;
     b.quad(v(u,a),v(t,a),v(t,k),v(u,k),paint);
   }
 }
 body([[-.81,1.09,0,0],[-.69,1.11,.22,.233],[-.31,1.08,.27,.265],[.21,1.075,.262,.284],[.44,1.14,.226,.241],[.52,1.17,0,0]],tone);
 body([[.07,1.21,.14,.117],[.31,1.37,.198,.235],[.45,1.627,.155,.198],[.59,1.728,.138,.153],[.836,1.593,.119,.129],[.93,1.567,0,0]],tone);
 for(const side of [-1,1]){
   const h=side*.168;
   for(const s of [-.57,.338]){
     const k=s<0?s-.018*side:s+.109*side;
     beam(b,p(x+s,z+h,1.07),p(x+k,z+h,.686),.129,.133,tone);
     beam(b,p(x+k,z+h,.686),p(x+s+.233*side,z+h,.302),.086,.081,tone);
     beam(b,p(x+s+.23*side,z+h,.31),p(x+s+.233*side+.098,z+h,.248),.111,.119,black);
   }
   const q=z+side*.098;
   b.face(p(x+.424,q,1.81),p(x+.419,q,2.012),p(x+.566,q,1.816),hair);
   beam(b,p(x+.593,z+.145*side,1.715),p(x+.636,z+.145*side,1.723),.036,.049,black);
   beam(b,p(x+.56,z+.144*side,1.804),p(x+.698,z+.144*side,1.533),.019,.042,red);
   beam(b,p(x+.698,z+.144*side,1.533),p(x-.52,z+.273*side,1.264),.023,.022,red);
 }
 beam(b,p(x+.401,z,1.826),p(x-.046,z,1.324),.148,.13,hair);
 beam(b,p(x-.668,z,1.231),p(x-.979,z,.665),.096,.157,hair);
 beam(b,p(x-.39,z,1.339),p(x-.045,z,1.326),.454,.081,red);
}
function troikas(b,g,at,barriers,T){
 const [x,z]=horses,y=at(x,z),r=5.835;
 roundBase(b,at,horses,r,wood,.138);
 barriers.insert([spin(x,z,6.37)]);enclosure(b,at,horses,layout.troika.pad);
 const carousel=new T();
 shell(carousel,0,0,.151,1.03,2.41,1.08,cream,12);
 for(let j=0;j<5;j++){
   const r=2.399-.277*j;
   shell(carousel,0,0,.2+j*.169,.258+j*.169,r+.028,r-.05,j%2?straw:gold,12);
 }
 disc(carousel,0,0,1.036,1.096,straw,12);
 for(let j=0;j<76;j++){
   const q=frame([0,0],j*360/76,0);
   beam(carousel,q(1.86,0,.201),q(r-.04,0,.201),.017,.018,chestnut);
 }
 disc(carousel,0,0,.19,r,straw,36);
 for(let i=0;i<4;i++){
   const p=frame([0,0],i*90,0),u=4.246,tone=palette[i],k=(s,q,h)=>p(u+q*.846,-s*.871,.027+h*.855);
   for(let j=-1;j<=1;j++)pony(carousel,k,1.106,j*.736,[cream,chestnut,grey][(i+j+4)%3]);
   for(const q of [-1.04,1.04])beam(carousel,k(-1.91,q,.39),k(-.104,q,.39),.105,.128,tone);
   for(const q of [-.935,.935]){
     beam(carousel,k(-1.56,q,.21),k(-1.56,q,1.23),.086,.076,wood);
     beam(carousel,k(-1.72,q,.623),k(-.252,q,.648),.143,.538,tone);
     beam(carousel,k(-.51,q,.74),k(.77,q,.854),.061,.067,wood);
   }
   beam(carousel,k(-1.579,0,.838),k(-1.68,0,1.462),1.97,.188,cream);
   beam(carousel,k(-1.53,0,.407),k(-.65,0,.407),1.85,.22,wood);
   seat(carousel,(s,q,h)=>k(q,s,h),0,-1.26,.72,tone,1.67);
   if(i!==1)visitor(carousel,(f,q,h)=>p(u+q,.988-f,.682+h),1.247+i*.029,i+2,'ride');
   for(let j=0;j<5;j++)beam(carousel,k(-1.625-j*.018,-.96,.768+j*.14),k(-1.625-j*.018,.96,.768+j*.14),.073,.107,j===4?gold:cream);
   for(let j=-1;j<=1;j++)beam(carousel,k(-.48,j*.739,.816),k(.67,j*.739,1.197),.025,.031,chestnut);
   beam(carousel,k(-.392,-.89,.855),k(-.392,.89,.855),.08,.119,gold);
 }
 const turn=show(carousel,g);
 turn.position.set(x,y,z);
 return t=>turn.rotation.y=t*.142;
}

function oldCars(b,g,at,barriers,T){
 const {at:o,pad}=layout.cars,[x,z]=o,y=at(x,z),r=3.14;
 roundBase(b,at,o,r,wood,.168);
 enclosure(b,at,o,pad);barriers.insert([spin(...o,pad-.13)]);
 const cars=new T();
 shell(cars,0,0,.201,1.88,.31,.163,red,12);
 shell(cars,0,0,1.88,2.22,.72,.051,gold,18);
 for(let i=0;i<8;i++){
   const p=frame([0,0],i*45,0),tone=palette[i%6];
   const k=(s,q,h)=>p(2.363+q*.69,-s*.702,.154+h*.731);
   beam(cars,p(.25,0,.287),p(2.33,0,.287),.092,.081,iron);
   auto(cars,k,tone,false);
   if(i%3!==2)visitor(cars,(s,q,h)=>p(2.24+q,.157-s,.544+h),1.079+i%4*.053,3*i+2,'drive');
   beam(cars,p(.73,0,.27),p(.73,0,1.84),.037,.036,sky);
 }
 const m=show(cars,g);m.position.set(x,y,z);
 return t=>m.rotation.y=.26*t;
}

function daisy(b,g,at,barriers,T){
 const {radius:R,count:N,pad}=layout.flower['1980'];
 const o=flower,y=at(...o),H=3.256,tilt=.337,armH=.893;
 roundBase(b,at,o,7.48,grey,.121);
 barriers.insert([spin(...o,pad-.09)]);enclosure(b,at,o,pad);
 shell(b,...o,y+.12,y+.67,1.18,.96,blue,20);
 shell(b,...o,y+.65,y+2.7,.93,.547,sky,20);
 shell(b,...o,y+2.57,y+3.35,.49,.62,white,18);
 for(const s of [-1,1]){
   link(b,[o[0]-.69,y+.39,o[1]+.428*s],[o[0]+1.34,y+2.85,o[1]+.428*s],.112,blue);
 }
 const rotor=addGroup(g,'Ромашка · наклонная ось');
 rotor.position.set(o[0],y+H,o[1]);rotor.rotation.z=-tilt;
 const arms=new T(),cars=[];
 shell(arms,0,0,-.32,.54,.796,.649,red,24);
 disc(arms,0,0,.549,.661,gold,24);
 for(let i=0;i<N;i++){
   const p=frame([0,0],i*360/N,0),q=frame([0,0],(i+1)*360/N,0),tone=palette[i%6];
   const end=p(R,0,armH);
   for(const j of [-.16,.16]){
     beam(arms,p(.612,j,.346),end,.068,.062,cream);
     beam(arms,p(.693,j,-.115),end,.062,.06,white);
   }
   for(let k=0;k<12;k++){
     const side=j=>blendPoint(p(.63,0,j%2?.346:-.115),end,j/12);
     beam(arms,side(k),side(k+1),.028,.03,cream);
   }
   beam(arms,p(3.44,0,.682),q(3.44,0,.682),.06,.058,white);
   beam(arms,end,q(R,0,armH),.075,.069,cream);
   for(let j=0;j<8;j++){
     const hoop=k=>{const a=(i+k/8)*tau/N;return [Math.sin(a)*R,armH+.319*Math.sin(k*Math.PI/8),-Math.cos(a)*R];};
     beam(arms,hoop(j),hoop(j+1),.046,.047,white);
   }
   const suspension=addGroup(g,'Ромашка · подвес'),car=new T();
   const local=(u,v,h)=>[u,h,v];
   shell(car,0,0,.032,.189,.879,.171,tone,20);
   disc(car,0,0,.032,.875,cream,20);
   for(const u of [-.692,.692]){
     pipe(car,[[u,-1.36,0],[u,-.589,-.21],[u,-.066,-.147],[u,0,0]],.041,cream,8);
     beam(car,[u,-1.394,-.257],[u,-1.394,.28],.088,.37,tone);
   }
   seat(car,local,0,0,-1.324,tone,1.35);
   beam(car,[-.68,-1.519,0],[.68,-1.519,0],.592,.304,tone);
   beam(car,[-.677,-1.032,.263],[.677,-1.032,.263],.031,.041,cream);
   if(i%3!==0)visitor(car,(f,q,h)=>[q,-1.274+h,f],i%2?1.636:1.427,i+3,'ride');
   const seatMesh=show(car,suspension);seatMesh.rotation.x=-.283;
   cars.push(suspension);
 }
 const m=show(arms,rotor);
 kiosk(b,g,at,barriers,[794.1,3374.6],22,'РОМАШКА');
 // The cabins hang from the moving tips, independent of the tilt of the hub.
 return t=>{
   const a=t*.386;m.rotation.y=a;
   cars.forEach((item,i)=>{
     const q=i*tau/N-a,dx=R*Math.sin(q),dz=-R*Math.cos(q);
     const xx=dx*Math.cos(tilt)+armH*Math.sin(tilt),dy=armH*Math.cos(tilt)-dx*Math.sin(tilt);
     item.position.set(o[0]+xx,y+H+dy,o[1]+dz);item.rotation.y=Math.atan2(xx,dz);
   });
 };
}

function whirlwind(b,g,at,barriers,T){
 const {radius:r,count:n,pad}=layout.flower['1990'];
 const [x,z]=flower,y=at(x,z);
 roundBase(b,at,flower,9.4,grey,.123);
 barriers.insert([spin(x,z,pad-.2)]);enclosure(b,at,flower,pad);
 shell(b,x,z,y+.113,y+6.75,.987,.421,green,20);
 shell(b,x,z,y+.122,y+1.61,1.229,.714,cream,18);
 for(const h of [2.42,2.89,5.8,6.357])shell(b,x,z,y+h,y+h+.146,h<4?.857:.565,h<4?.856:.569,red,20);
 const drum=new T(),speed=.84,length=5.44;
 // Steady conical pendulum, actual chain length remains fixed.
 let phi=.43;
 for(let k=0;k<9;k++)phi=Math.atan(speed**2*(r+length*Math.sin(phi))/9.81);
 const k=r+length*Math.sin(phi),h=6.78,seatY=h-length*Math.cos(phi);
 for(let i=0;i<n;i++){
   const p=frame([0,0],i*360/n,0),q=frame([0,0],(i+1)*360/n,0),tone=i%2?blue:cream;
   drum.face(p(0,0,9.38),p(r,0,h+.545),q(r,0,h+.545),tone);
   drum.quad(p(r,0,h+.545),q(r,0,h+.545),q(r,0,h+.092),p(r,0,h+.092),i%2?red:cream);
   beam(drum,p(0,0,6.43),p(r,0,h+.076),.071,.084,green);
   beam(drum,p(0,0,9.171),p(r,0,h+.321),.067,.069,cream);
   beam(drum,p(r,0,h+.061),q(r,0,h+.061),.074,.08,green);
   for(const u of [-.279,.279])for(const d of [-1,1])beam(drum,p(r,u,h+.077),p(k+d*.181,u,seatY),.022,.022,iron);
   seat(drum,(u,v,h)=>p(k+v,-u,h),0,0,seatY,palette[i%6],.565);
   if(i%3!==0)visitor(drum,(s,q,v)=>p(k+s,q,seatY+.052+v),1.47+.066*(i%4),i+4,'ride');
   beam(drum,p(k+.236,-.286,seatY+.243),p(k+.236,.286,seatY+.243),.035,.036,cream);
 }
 shell(drum,0,0,9.31,9.74,.262,.027,gold,10);
 const m=show(drum,g);m.position.set(x,y,z);
 kiosk(b,g,at,barriers,[795.1,3374.4],21,'ВИХРЬ','#176471');
 return t=>{m.rotation.y=t*speed;};
}


// Low rubble wall, timber lookout towers and a steep A-frame playhouse
// with a log base. Photographs of the opposite shore, 1987 and 1990.
function woodenTown(b,at,barriers){
 const y=at(...town),axis=frame(town,75,y);
 const post=(p,s,q,h0,h1,r,tone)=>{
   const [x,y,z]=p(s,q,0);shell(b,x,z,y+h0,y+h1,r,r,tone,8);
 };
 const tower=(o,height,w)=>{
   const p=base(o,75,at),r=w*.5,h=height-1.93;
   barriers.insert([ring(p,-r,r,-r,r)]);
   for(let j=0;j<6;j++){
     const m=r*(1.12-.042*j);
     beam(b,p(-m,0,.236*j-.066),p(m,0,.236*j-.066),m*2,.259,tint(grey,j));
   }
   for(const a of [-r*.77,r*.77])for(const q of [-r*.77,r*.77])post(p,a,q,1.11,h,.098,chestnut);
   beam(b,p(-r,0,1.32),p(r,0,1.32),2*r,.22,wood);
   for(const u of [-1,1]){
     const m=r*1.34;
     for(const side of [false,true]){
       const f=(s,q,h)=>side?p(q,s,h):p(s,q,h);
       for(const Y of [1.5,2.14,h-.08])beam(b,f(-r,r*u*.81,Y),f(r,r*u*.81,Y),.139,.107,chestnut);
       for(let i=-5;i<=5;i++)beam(b,f(r*i/6,r*u*.815,1.42),f(r*i/6,r*u*.815,2.07),.087,.099,wood);
       const apex=f(0,0,height-.29);
       b.face(f(-m,u*m,h-.14),f(m,u*m,h-.14),apex,side?straw:wood);
       for(let j=-6;j<=6;j++)beam(b,f(m*j/6,u*m,h-.14),apex,.034,.045,bronzeWood);
     }
   }
   post(p,0,0,height-.31,height+.48,.052,wood);
   if(height>5.51){
     const cap=frame(o,75,p(0,0,height-.06)[1]);
     for(const s of [-.41,.41])for(const q of [-.41,.41])post(cap,s,q,-.89,1.02,.061,chestnut);
     for(const s of [-.66,.66]){
       b.face(cap(s,-.66,1),cap(s,.66,1),cap(0,0,2.39),chestnut);
       b.face(cap(-.66,s,1),cap(.66,s,1),cap(0,0,2.39),wood);
     }
   }
   for(const s of [-.416,.416])beam(b,p(s,r+.912,0),p(s,r,1.47),.096,.103,wood);
   for(let i=0;i<6;i++)beam(b,p(-.48,r+.864-.143*i,.116+i*.235),p(.48,r+.864-.143*i,.116+i*.235),.133,.097,straw);
 };
 const a=pt(axis(-5.65,-4.88,0)),d=pt(axis(5.42,-4.88,0));
 tower(a,4.93,2.21);tower(d,5.67,2.52);
 barriers.insert([ring(axis,-5,5,-5.42,-4.31)]);
 for(let j=0;j<6;j++)for(let i=0;i<15;i++){
   const x=-4.99+i*.658+(j%2)*.24,q=-4.88,dy=.244*j;
   const m=axis(x,q,0),fill=tint(i%5===0?straw:grey,13*i+7*j);
   const h=at(...pt(m))-y+dy-.02;
   beam(b,axis(x-.317,q,h),axis(x+.317,q,h+.038*Math.sin(i*16+j)),1.043+.11*Math.cos(j+i*11),.25,fill);
 }
 beam(b,axis(-5,-4.89,1.39),axis(5,-4.89,1.39),1.22,.084,wood);
 const home=[852.1,3626.6],p=base(home,270,at);
 barriers.insert([ring(p,-2.31,2.31,-2.6,2.6)]);
 for(const side of [-1,1]){
   const face=side*2.27;
   for(let i=0;i<10;i++){
     const h=.22*i+.035;
     link(b,p(face,-2.67,h),p(face,2.67,h),.123,tint(wood,i));
     link(b,p(.581*side,-2.242,h),p(side*2.55,-2.242,h),.125,tint(wood,i+3));
     if(side===1)link(b,p(-2.52,2.22,h),p(2.52,2.22,h),.13,wood);
   }
   b.quad(p(face*1.159,-2.86,1.58),p(face*1.159,2.58,1.58),p(0,2.58,7.23),p(0,-2.86,7.23),grey);
   for(let j=-16;j<15;j++)beam(b,p(face*1.16,j*.178,1.59),p(0,j*.178,7.239),.047,.052,silver);
   for(const q of [-2.86,2.58]){
     beam(b,p(face*1.167,q,1.55),p(0,q,7.29),.157,.16,straw);
     for(let i=0;i<25;i++)beam(b,p(face*1.147*(1-i/25),q,1.55+i*.227),p(face*1.147*(1-i/25)+side*.056,q,1.354+i*.227),.078,.082,cream);
   }
 }
 const f=front(p,0,-1.37,4.52);
 block(b,f,0,4.52,.01,2.12,-.176,0,chestnut);
 doorAt(b,f,2.26,.06,1.23,1.87,.035,wood,black);
 beam(b,p(-2.27,-.12,2.21),p(2.27,-.12,2.21),5.32,.22,wood);
 b.face(p(-2.07,-.76,2.29),p(2.07,-.76,2.29),p(0,-.76,7.14),wood);
 const up=front(p,0,-.78,3.8);
 windowAt(b,up,1.9,2.51,1.68,1.77,.053,chestnut,black);
 for(const h of [2.41,3.32])beam(b,p(-1.9,-2.575,h),p(1.9,-2.575,h),.147,.121,chestnut);
 for(let j=-7;j<=7;j++){
   const u=j*.23;
   for(const [lo,hi,r] of [[2.34,2.69,.208],[2.68,2.91,.124],[2.9,3.32,.208]])
     beam(b,p(u,-2.58,lo),p(u,-2.58,hi),r,.112,wood);
 }
 for(const s of [-1.92,1.92])post(p,s,-2.52,.21,3.61,.11,chestnut);
 for(let i=0;i<15;i++){
   const x=-11+i*.76,q=2.54+Math.sin(i*.62)*.892;
   post(axis,x,q,-.24,.25+.06*(i%6),.238,wood);
   const [X,Y,Z]=axis(x,q,.25+.06*(i%6));disc(b,X,Z,Y,.238,straw,10);
 }
 // suspended seats and timber hurdles in front of the gate
 const play=base([841,3623.3],138,at);
 for(const s of [-2.4,2.4])for(const q of [-1.1,1.1])beam(b,play(s,q,-.12),play(s,0,2.91),.169,.163,wood);
 beam(b,play(-2.6,0,2.9),play(2.6,0,2.9),.21,.22,chestnut);
 for(const u of [-1.04,1.04]){
   for(const s of [-.378,.378])beam(b,play(u+s,0,2.82),play(u+s,0,.55),.029,.029,iron);
   beam(b,play(u-.43,0,.55),play(u+.43,0,.55),.352,.103,straw);
 }
}
const bronzeWood=col('#855938');


function launches(b,nineties,at){
 for(const d of oldDecks)boards(b,d);
 // The park records the welded railings as part of the 1990s dock repairs.
 for(const q of [-1.76,1.76])railing(nineties,[quay.point(0,q),quay.point(12.68,q)],green);
 for(const [a,k] of [[0,12.4],[16.19,22.9]])railing(nineties,[landing.point(a,-1.43),landing.point(k,-1.43)],green);
 for(let i=0;i<8;i++){
   const p=frame([881.62+i*2.74,3482.96],177+7*(i%2),80.6),tone=palette[(i+3)%6];
   const boat=(q,w,paint)=>{
     for(const v of [-w,w]){
       b.quad(p(-1.41,q+v,.292),p(.98,q+v,.243),p(.95,q+v*.68,-.16),p(-1.41,q+v*.71,-.16),paint);
       b.quad(p(.98,q+v,.243),p(1.84,q,.446),p(1.59,q,-.14),p(.95,q+v*.68,-.16),paint);
       beam(b,p(-1.45,q+v,.3),p(.98,q+v,.251),.059,.062,cream);
       beam(b,p(.98,q+v,.251),p(1.84,q,.446),.059,.061,cream);
     }
     b.quad(p(-1.41,q-w,.292),p(-1.41,q+w,.292),p(-1.41,q+w,-.12),p(-1.41,q-w,-.12),paint);
     if(i<5){
       b.quad(p(-1.41,q-w,.292),p(.98,q-w,.243),p(.98,q+w,.243),p(-1.41,q+w,.292),paint);
       b.face(p(.98,q-w,.243),p(1.84,q,.446),p(.98,q+w,.243),paint);
     }
   };
   if(i<5){
     for(const q of [-.781,.781])boat(q,.24,tone);
     for(const s of [-.86,-.1,.49])beam(b,p(s,-.8,.302),p(s,.8,.302),.1,.14,iron);
     for(const q of [-.424,.424]){
       seat(b,(u,v,h)=>p(v,q+u,h),0,-.62,.614,tone,.803);
       for(const d of [-.29,.29]){
         beam(b,p(-.625,q+d,.601),p(-.634,q+d,.311),.053,.053,iron);
         beam(b,p(.66,q+d,.307),p(.66,q+d,.979),.05,.053,white);
       }
       beam(b,p(.66,q-.29,.979),p(.66,q+.29,.979),.046,.048,white);
       link(b,p(.05,q-.18,.402),p(.05,q+.18,.402),.185,tone);
       for(const d of [-.23,.23])beam(b,p(-.122,q+d,.44),p(.147,q+d,.39),.102,.066,black);
     }
   }else{
     boat(0,.741,tone);
     for(const s of [-1.06,-.21,.73])beam(b,p(s,-.652,.236),p(s,.652,.236),.281,.071,wood);
     for(const v of [-.54,.54])beam(b,p(-1.31,v,.337),p(1.17,v,.328),.063,.067,straw);
   }
   beam(b,p(-1.34,0,.306),p(-2.251,0,.541),.025,.029,iron);
 }
}
function esplanade(b,g,at,barriers){
 const p=base([909.12,3344.28],87,at);
 for(const side of [-1,1]){
   for(const u of [3.31,5.79]){
     beam(b,p(u*side,0,-.32),p(u*side,0,4.67),.29,.391,white);
     for(const y of [.16,.65,3.91,4.49])beam(b,p(u*side,-.28,y),p(u*side,.28,y),.561,.14,sky);
   }
   barriers.insert([ring(p,5.7*side,23*side,-.18,.18)]);
   for(let i=0;i<83;i++){
     const u=(5.8+.208*i)*side,h=at(...pt(p(u,0,0)))-p(0,0,0)[1];
     beam(b,p(u,0,h+.12),p(u,0,h+1.6),.109,.115,(i%8===0)?white:green);
   }
   for(let i=0;i<6;i++){
     const u=(5.8+i*2.884)*side,t=u+side*2.884;
     for(const h of [.356,1.349])beam(b,below(at,p(u,-.063,0),h),below(at,p(t,-.063,0),h),.103,.105,green);
   }
 }
 beam(b,p(-6.06,0,4.21),p(6.06,0,4.21),.547,.651,blue);
 beam(b,p(-6.26,0,4.62),p(6.26,0,4.62),.86,.14,white);
 sign(g,front(p,0,0,12.16),6.08,4.217,.299,'ПАРК КУЛЬТУРЫ И ОТДЫХА',11.86,.639,'#18688c');
 for(let i=-6;i<=6;i++){
   const u=i*.936;
   beam(b,p(u,0,4.63),p(u,0,5.99),.043,.05,silver);
   b.face(p(u,0,5.98),p(u+.871,.098,5.617),p(u,0,5.23),palette[(i+6)%6]);
 }
 const stage=base([996,3453],13,at);
 barriers.insert([ring(stage,-5.2,5.2,-3.6,3.6)]);
 beam(b,stage(-5.3,0,.04),stage(5.3,0,.04),7.43,1.26,wood);
 for(let i=-24;i<=24;i++)beam(b,stage(.211*i,3.06,.61),stage(.211*i,3.06,4.23),.192,.16,tint(straw,i+24));
 for(const s of [-5,5]){
   for(const q of [-3,0,3])beam(b,stage(s,q,.69),stage(s,q,4.16),.146,.156,white);
   b.quad(stage(s*1.1,-3.98,4.19),stage(s*1.1,3.73,4.19),stage(0,3.73,5.81),stage(0,-3.98,5.81),blue);
   beam(b,stage(s*1.1,-3.98,4.19),stage(0,-3.98,5.81),.179,.183,cream);
   b.face(stage(s*1.1,3.23,4.14),stage(0,3.23,5.78),stage(0,3.23,4.14),wood);
   for(const h of [1.1,1.943])beam(b,stage(s*.873,-3.3,h),stage(s*.873,-2.74,h),.834,.831,black);
 }
 for(let j=0;j<4;j++)beam(b,stage(-2.3,-3.72-.32*j,.59-.159*j),stage(2.3,-3.72-.32*j,.59-.159*j),.35,.182,wood);
 const center=[975.52,3445.8],y=88.44;
 roundBase(b,()=>y,center,13.67,wood,.076);
 for(let i=-66;i<=66;i++){
   const s=i*.204,w=Math.sqrt(13.53**2-s*s);
   beam(b,[center[0]-w,y+.102,center[1]+s],[center[0]+w,y+.102,center[1]+s],.199,.047,tint(straw,i+66));
 }
 const rail=spin(...center,13.449,58);
 for(let i=0;i<58;i++){
   if(i<2||i>51||i>=28&&i<31||i===13||i===14||i===40||i===41)continue;
   const point=k=>[rail[k][0],y+.127,rail[k][1]];
   railing(b,[point(i),point(i+1)],green);
   if(i%5===0){
     const [x,Y,z]=point(i);
     beam(b,[x,Y,z],[x,Y+3.48,z],.091,.093,white);
     shell(b,x,z,Y+3.36,Y+3.73,.257,.12,cream,10);
     shell(b,x,z,Y+3.726,Y+3.87,.313,.011,green,12);
   }
 }
}


function logOffice(b,g,at,barriers,o,angle,w,d,name){
 const p=base(o,angle,at);
 barriers.insert([ring(p,-w,w,-d,d)]);
 beam(b,p(-w,0,1.11),p(w,0,1.11),d*2,3.476,chestnut);
 for(const side of [-1,1]){
   for(let i=0;i<15;i++){
     const h=-.16+i*.212;
     link(b,p(-w-.19,d*side,h),p(w+.19,d*side,h),.113,tint(wood,i));
     link(b,p(w*side,-d-.19,h),p(w*side,d+.19,h),.113,tint(wood,i));
   }
   b.quad(p(-w-.49,(d+.58)*side,2.81),p(w+.49,(d+.58)*side,2.81),p(w+.49,0,4.126),p(-w-.49,0,4.126),grey);
   b.face(p(w*side,-d,2.81),p(w*side,d,2.81),p(w*side,0,4.11),wood);
   const f=front(p,0,-d,w*2);
   for(const offset of [2.58,5.1])if(offset<w-.85)windowAt(b,f,w+side*offset,.854,1.66,1.61,.149,cream,iron);
   beam(b,p(-w-.48,(d+.58)*side,2.8),p(w+.48,(d+.58)*side,2.8),.15,.14,straw);
 }
 const f=front(p,0,-d,w*2);
 if(w<3){
   windowAt(b,f,w,.974,1.78,1.143,.143,cream,iron,{panes:2});
   block(b,f,w-1.1,w+1.1,.88,.97,.066,.51,straw);
   doorAt(b,front((s,q,h)=>p(-q,s,h),0,-w,d*2),d,.081,.94,2.11,.14,straw,iron);
 }else doorAt(b,f,w,.083,1.43,2.202,.14,straw,iron);
 // The two log buildings are seen from both the street and the park.
 // The return elevations and the back rooms are a reconstruction.
 if(w>7){
   const back=front((s,q,h)=>p(-s,-q,h),0,-d,w*2);
   const paint=angle===90?col('#326963'):col('#5f5845');
   for(const side of [-1,1]){
     const end=front((s,q,h)=>p(-side*q,side*s,h),0,-w,d*2);
     for(const offset of [2.6,5.24]){
       const u=w+side*offset;
       windowAt(b,back,u,.91,1.47,1.42,.15,cream,iron,{panes:2,sashes:offset>3?2:4});
       block(b,back,u-.97,u+.97,2.42,2.56,.104,.31,paint);
       block(b,back,u-.9,u+.9,.71,.795,.077,.32,cream);
     }
     for(const u of [d-1.42,d+1.42]){
       windowAt(b,end,u,1.05,1.23,1.28,.15,cream,iron);
       block(b,end,u-.8,u+.8,2.4,2.51,.107,.3,paint);
     }
     block(b,end,d-.53,d+.53,2.96,3.5,.02,.13,cream);
     for(let j=0;j<5;j++)block(b,end,d-.43,d+.43,3.03+j*.083,3.081+j*.083,.132,.142,iron);
     beam(b,p(-w-.53,side*(d+.58),2.819),p(w+.53,side*(d+.58),2.819),.16,.155,paint);
     for(const a of [-1,1]){
       beam(b,p(a*(w+.49),side*(d+.61),2.812),p(a*(w+.49),0,4.145),.12,.159,cream);
       const u=a*(w-.36);
       pipe(b,[p(u,side*(d+.58),2.83),p(u,side*(d+.21),2.51),p(u,side*(d+.21),.33),p(u,side*(d+.5),.18)],.065,silver,7);
     }
     for(let u=-w+.22;u<w+.33;u+=.82)beam(b,p(u,side*(d+.57),2.827),p(u,0,4.146),.038,.045,iron);
     block(b,side<0?f:back,0,w*2,-.55,.17,.05,.14,iron);
   }
   beam(b,p(-w-.54,0,4.13),p(w+.54,0,4.13),.21,.15,silver);
   doorAt(b,back,w,.176,1.14,2.062,.16,cream,paint);
   block(b,back,w-.99,w+.99,2.34,2.44,.093,1.17,paint);
   for(const a of [-1,1])beam(b,back.point(w+.82*a,1.83,.16),back.point(w+.82*a,2.35,1.05),.07,.07,chestnut);
   block(b,back,w-.87,w+.87,-.42,.16,.11,.85,grey);
   block(b,back,w-1,w+1,-.43,.024,.85,1.16,iron);
 }
 sign(g,f,w,2.576,.164,name,3.17,.522,'#993022');
}

// Old photographs show low kerbs around the flowers. The petal pattern
// and colours for the redesigned 1990s beds are an interpretation.
function entranceBeds(b,at,centres,pattern){
 const leaves=col('#567335'),soil=col('#654532');
 for(const [x,z,r] of centres){
   const y=at(x,z)+.211;
   shell(b,x,z,y-.68,y,r,r,cream,28);
   disc(b,x,z,y+.003,r,soil,28);
   for(let row=0;row<4;row++){
     const count=1+row*9;
     for(let j=0;j<count;j++){
       const a=(j+.5*row)*tau/count,dx=x+row*.26*r*Math.cos(a),dz=z+row*.26*r*Math.sin(a);
       const top=y+.174+.035*Math.sin(3*j+row),colour=pattern?[gold,cream,red,coral][row]:[red,gold][row%2];
       shell(b,dx,dz,y,top,.116*r,.075*r,leaves,5);
       for(let k=0;k<3;k++){
         const u=dx+.067*Math.cos(a+k*2.1)*r,v=dz+.067*Math.sin(a+k*2.1)*r;
         shell(b,u,v,top-.065,top+.031,.021,.047*r,colour,5);
         disc(b,u,v,top+.031,.047*r,colour,5);
       }
     }
   }
 }
}

export function historicPark(parent,at,site,barriers,T,furniture){
 const past=addGroup(parent,'Чусовской ПКиО · историческая реконструкция');
 const eighties=addGroup(past,'Конец 1980-х'),nineties=addGroup(past,'1990-е');
 const b=new T(),paved=new T(),a=new T(),d=new T(),walls=barriers('past');
 const pavement=col('#b49f80'),gravel=col('#a89f8a');
 for(const i of [0,4,5,6,7,8,9,10,11,25]){
   const path=site.paths[i];
   if(path)road(paved,at,path,i===0?grey:gravel,2.35);
 }
 for(const path of site.archivePaths)road(paved,at,path,pavement,1.7);
 for(const points of [[[858.9,3360],[858.9,3368]],[[883.4,3359],[883.36,3370.7]],[[882.91,3351.24],[882.14,3348.4],[887.4,3345.91]]])
   road(paved,at,{points,width:1.67},gravel,1.5);
 drapePolygon(paved,at,[[899,3328],[920,3328],[916.2,3344],[902.8,3344]],gravel,.072,1.7);
 drapePolygon(paved,at,[[895,3344],[926,3344],[934,3357],[916,3361],[905,3370],[894,3358]],grey,.088,1.7);
 for(const [ride,kind] of [[layout.cap,'Грибок'],[layout.wind,'Ветерок']])carousel(b,at,walls,{...ride,kind,occupied:true});
 carousel(d,at,barriers('1990'),{...layout.bell,occupied:true,kind:'Колокольчик'});
 const swings=[layout.school,layout.junior,layout.cages].map(rack=>boatSwings(b,at,walls,rack,past,T));
 const sunMotion=sunRide(b,at,walls,past,T);
 ticketOffice(b,past,at,walls);
 logOffice(b,past,at,walls,[858.9,3355.51],90,8.21,4.29,'ДИРЕКЦИЯ');
 logOffice(b,past,at,walls,[883.4,3355.4],270,7.2,3.64,'ПАВИЛЬОН');
 logOffice(b,past,at,walls,[850.5,3396.8],188.5,2.305,2.015,'БИЛЕТЫ');
 logOffice(b,past,at,walls,[952.4,3395],178,5.91,3.14,'ГАРАЖ');
 kiosk(b,past,at,walls,[886.6,3462],87,'ПРОКАТ');
 esplanade(b,past,at,walls);
 woodenTown(b,at,walls);
 launches(b,d,at);
 entranceBeds(b,at,[[898.4,3356.8,1.36],[916.7,3355.2,1.36],[898.5,3390,1.253]],false);
 entranceBeds(d,at,[[901.42,3350.8,1.48],[915.72,3349.98,1.48],[832.31,3372.7,1.07],[853.78,3375,1.08]],true);
 autodrome(b,past,at,walls);
 const animations=[sunMotion,...swings,ferris(b,past,at,walls,T),centrifuge(b,past,at,walls,T),
   troikas(b,past,at,walls,T),oldCars(b,past,at,walls,T)];
 const flowerMotion=daisy(a,eighties,at,barriers('1980'),T);
 const chainMotion=whirlwind(d,nineties,at,barriers('1990'),T);
 for(const [x,z,heading] of [[913,3359,122],[932,3357,89],[882,3366,95],[863.4,3384.76,95],[899,3394,29],[857,3424,165],
     [836,3389.8,89],[810,3368.4,97],[801.5,3375,176],[918,3423,6],[960,3434,15],[963,3454,16],[909,3464,90],
     [875,3463,87],[858,3607,73],[844,3612,62],[829,3628,19],[831,3402,0],[900.2,3400.3,25]]){
   furniture(b,at,['plaza-bench',x,z,heading]);
 }
 for(const [x,z] of [[905,3365],[894,3387.5],[827,3385],[842,3403],[858,3427],[858,3457],[873,3467],
    [889,3437],[923,3418],[960,3435],[959,3454],[962,3466],[903,3466],[859,3520],[839,3614],[877,3628]]){
   const y=at(x,z);
   shell(b,x,z,y-.14,y+3.465,.094,.064,iron,7);
   shell(b,x,z,y+3.46,y+3.78,.087,.312,cream,10);
   shell(b,x,z,y+3.78,y+3.94,.314,.031,iron,10);
 }
 byTheRides(b,at);
 show(paved,past);show(b,past);show(a,eighties);show(d,nineties);
 const move=t=>{
   animations.forEach(m=>m(t));
   if(eighties.visible)flowerMotion(t);
   if(nineties.visible)chainMotion(t);
 };
 move(0);
 return {move,select:visible=>{
   past.visible=visible('past');eighties.visible=visible('1980');nineties.visible=visible('1990');
 }};
}

