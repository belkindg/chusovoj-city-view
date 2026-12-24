// Лысьвенская выше Юбилейной. Панорамы Яндекса от 15.08.2025.
// На грейдере и у двухэтажек покрытие и ширина уже заданы в слое дорог.
import { distribution } from './city_drops.js';
import { beam } from './plant.js';
import { entry, levels, light, paint, plaque, surface } from './newtown_forms.js';
import { airUnit, dish } from './newtown_flats_joinery.js';
import { block, wallFrame } from './architecture.js';
import { grade, barrier, rail, paving, roadFrame } from './newtown_stops_kit.js';

// Два ряда от поворота у первых домов, западный продолжается у № 8.
// Южный отрезок начинается после последней пары фонарей. Сторона улицы,
// переходы через проезды и типы опор взяты со снимков. Шаг и высоты
// приближённые. Последняя запись без типа — уже существующая опора.
const feeders=[
  [[518.24,1296.53,1],[537.85,1328.13,0],[552.08,1356.13,0],
    [571.25,1386.37,0],[586.77,1420.09]],
  [[530.99,1298.24,1],[548.14,1326.67,0],[560.85,1351.67,0],
    [577.07,1378.32,1,[578.84,1377.4]],[593.17,1411.3,1]],
  [[823.65,2322.08,0],[832.48,2355.09,0],[841.47,2390.03,0],
    [849.55,2422.03,0],[857.73,2459.32,0],[866.06,2492.32,0],
    [873.89,2523.32,2],[882.98,2559.32,0],[891.72,2594.11,0],
    [898.41,2626.11,0]]
];

function feed(cellAt,chain){
  const tops=chain.map(([x,z,kind],i)=>{
    if(kind==null)return [x,z,-.9437,.3308,7.95];
    const [u,v]=chain[Math.max(0,i-1)],[a,b]=chain[Math.min(i+1,chain.length-1)];
    const L=Math.hypot(a-u,b-v);
    return [x,z,(v-b)/L,(a-u)/L,kind&1?7.65:8.07];
  });
  for(const [i,[x,z,kind,brace]] of chain.entries()){
    if(kind==null)continue;
    const c=cellAt(x,z),tails=tops[i+1]?[tops[i+1]]:[];
    distribution(c,null,[[...tops[i],kind,brace,tails]]);
  }
}

function fence(cellAt,a,b,blue){
  const c=cellAt(...a),f=wallFrame(a,b,0),L=f.length;
  const slats=paint(blue?'#428d7a':'#77695c'),post=paint(blue?'#d7ddca':'#5e554a');
  const n=Math.ceil(L/2.43),h=blue?1.18:1.07;
  barrier(c,f,0,L,-.042,.042);
  for(let i=0;i<=n;i++){
    const u=i*L/n,v=(i+1)*L/n;
    beam(c.b,grade(c,f,u,0,-.115),grade(c,f,u,0,h+.08),.078,.072,post);
    if(i===n)break;
    for(const y of [.28,h-.14])beam(c.b,grade(c,f,u,0,y),grade(c,f,v,0,y),.057,.063,post);
  }
  c.detail(q=>{
    const count=Math.ceil(L/.142);
    for(let i=0;i<count;i++){
      const s=(i+.5)*L/count;
      const top=h-(blue?0:.012*(i%5));
      beam(q,grade(c,f,s,-.044,.065),grade(c,f,s,-.044,top),.096,.096,slats);
    }
  });
}

function schoolWalk(cellAt){
  // «Созвездие», № 81. Разрыв у ворот и выход на тропу через дорогу.
  // Ограждение идёт между кромкой асфальта и оградой самого детсада.
  const c=cellAt(877.11,2514),f=roadFrame(877.11,2514,75.83);
  rail(c,f,-16,-4.23,3.56,.79,.16);
  rail(c,f,4.12,24.74,3.56,.79,.16);
  rail(c,f,-29,-3.27,-3.77,.79,.16);
  rail(c,f,3.52,15.66,-3.77,.79,.16);
  paving(c,f,-1.46,1.46,-6.55,-2.92,paint('#a39882'),.061);
}

// Магазин занимает южную часть первого этажа с улицы. У прежнего
// типового фасада дверь и вывеска были посередине со стороны двора.
function breadShop(c){
  const outline=[[809.4,2201.3],[822.5,2197.7],[832,2232.4],[819,2236]];
  const f=wallFrame(outline[3],outline[0],levels(c.at,outline).base);
  const pink=paint('#d3b3aa'),white=paint('#ded9cb');
  const d=.273,x=8.09;
  block(c.b,f,.12,11.84,.57,3.245,.006,d-.012,pink);
  surface(c.brick,f,.12,11.84,.57,3.245,d,pink);
  for(const [u,w,n]of [[1.85,1.38,2],[4.76,1.96,3],[10.55,1.18,2]]){
    light(c,f,u,1.19,w,1.295,n,0,white,d);
    block(c.b,f,u-w/2-.08,u+w/2+.08,2.51,2.707,d,d+.125,white);
  }
  entry(c,f,x,.638,1.18,2.135,'#744736',d+.034,true,true);
  airUnit(c,f,3.14,2.32,d);
  dish(c,f,8.85,3.61,.018);
  block(c.b,f,.414,3.102,3.474,4.155,.009,.118,paint('#73a8be'));
  plaque(c,f,1.758,3.813,.134,'Хлебный',2.47,.542,'#eee8d9','#8b4235');
  paving(c,f,x-1.29,x+1.29,.22,5.911,paint('#a19480'),.074);
}

export function lysvaStreet(cellAt){
  for(const chain of feeders)feed(cellAt,chain);
  breadShop(cellAt(816.85,2228.2));
  schoolWalk(cellAt);
  // Секции не пересекают поперечные подходы со стороны тротуара.
  fence(cellAt,[848.77,2374.26],[849.52,2377.58],false);
  fence(cellAt,[850.26,2380.28],[853.61,2393.82],false);
  fence(cellAt,[855.01,2409.76],[856.03,2413.77],true);
  fence(cellAt,[856.68,2416.38],[859.98,2429.32],true);
  fence(cellAt,[867.67,2443.54],[868.8,2448.03],false);
  fence(cellAt,[869.45,2450.54],[872.58,2463.33],false);
}
