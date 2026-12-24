// Одинаковые точки сравнения в каталоге настольной карты и в браузере.
import { westAlbum } from './west_guide.js';
import { cityAlbum } from './city_views.js';
import valley from './arkhipovka.json';
import {paths as boulevard} from './komm_boulevard.js';
import {stationPaths} from './stantsionnaya.js';
import {cemeteryPlaces, cemeteryPlans} from './cemeteries.js';

export const riverAlbum='Чусовой — Станционная и Архиповка.html';
const stop=(key,title,subtitle,x,z,lift,heading,pitch,fov,aliases='')=>{
  const part=/^Коммунистическая, (\d+)\/(\d+)/.exec(title);
  if(part){
    const [,n,k]=part;
    aliases+=' Коммунистической '+n+' корпус '+k+' корп '+k+' к'+k;
  }
  return {riverView:key,title,subtitle,x,z,heading,pitch,fov,aliases,...(lift>0?{fly:lift}:{walk:true})};
};
const cemeteryViews=['ce_old','ce_square','ce_edge','ce_entry','ce_lyam','ce_skal','ce_court'];
export const riverPlaces=[
  stop('through2','Гора Станционная','Из Нового города через Чусовую',412,1100,58,58,-1,20.5,
    'станционная гора через реку из нового города через Чусовую'),
  stop('op414','Станционная с Юности','Просвет между деревьями над частными домами',336.8,1549.73,2.85,57.1,.9,17.4),
  stop('op242','Станционная с моста','Железнодорожные фермы и гребень',268.4,696.5,2.85,69.6,1.85,21),
  stop('openriver','Станционная · вид с уступа','Обратно на Новый город',2576.85,315.5,0,210,-7,55,
    'смотровая площадка Вышим гора Выш-гора скалы'),
  stop('rockplate','Станционная · тропа','Развилка у просеки и восточный уступ',2614,315.5,0,209,-6,55,
    'гора Вышим верхняя тропа скалы Архиповки ЛЭП'),
  stop('stream','Архиповка','Долина ручья и жилая застройка',3036,545,60,21,-19,59,'посёлок микрорайон Архиповка'),
  stop('oldterm','Архиповка · конечная','У разворотного кольца на Матросова',2906,628,0,83,3,56,'остановка автобуса'),
  stop('river2','Архиповка · мостики','Дорожки между домами и берег ручья',3034,617,8,-21,-13,60),
  stop('north','Архиповка · северная улица','У леса в верхней части долины',2939,-853,0,172,-2,68),
  stop('barrack','Архиповские Бараки','Вдоль Седова над излучиной реки',4751,3168,128,47,-29,58,
    'Архиповка бараки улица Седова'),
  stop('sedove','Седова · у огородов','Восточная часть Архиповских Бараков',5333,3286,0,112,1,63,'архиповские бараки'),
  stop('atbank','Седова · к реке','Грунтовая дорога и тропа вниз к берегу',5120,3126,0,-64,0,57,'архиповские бараки'),
  ...cemeteryPlaces.map((place,i)=>({...place,riverView:cemeteryViews[i]})),
  stop('a12a','Коммунистическая','Лоджии и кирпичный узор на торце дома № 12',-366,2301,4,53,3,50,
    'Коммунистическая улица Новый город'),
  stop('gate','Аллея Молодёжи','Бульвар на Коммунистической · южная арка',-395.815,2245.883,2.16,-17.5,6.8,56,
    'Коммунистическая берёзовая аллея'),
  stop('play1','Аллея Молодёжи · площадки','Качели и детский городок',-508.497,1961.89,3.8,15,-9,58,'Коммунистическая'),
  stop('b2t','Коммунистическая, 2/1','Девятиэтажка со стороны аллеи',-493.1,1905.86,3.1,54.3,24,67,'башня лоджии'),
  stop('komm_khMural3','Коммунистическая, 2/1 · мурал','Роспись «Сквозь миры» на торце дома',-502,1955,2.5,31,8,31,
    'портрет мурал Сквозь миры'),
  stop('komm_kh2shop','Коммунистическая, 2/2','Вход в «Монетку» со стороны аллеи',-511,1852,3,69,6,39,'Монетка'),
  stop('kd12','Коммунистическая, 2/3','Продольное крыльцо у арки',-476.688,1793.53,2.19,-82.12,3,61,
    'вход подъезд синие перила'),
  stop('b2l','Коммунистическая, 2/4','Фасад с парными лоджиями вдоль улицы',-523.5,1757.09,3.9,107,8.6,38,'балконы'),
  stop('b2n','Коммунистическая, 2/6','Вход в ЕКЦ и лоджии над ним',-398.08,1714.88,2.8,6.5,13.5,57,'расчётный центр'),
  stop('kd7','Коммунистическая, 2/5','Подъезд сбоку от проезда',-445.57,1720.79,2.25,-22.28,5,62,'вход подъезд арка'),
  stop('a3s','Коммунистическая, 3А','Красные квадраты на светлой кладке',-616,1855,3,250,12,47),
  stop('kh6','Коммунистическая, 6/1','Граница двух секций со стороны улицы',-454,2101,5,78,5,37),
  stop('b6r','Коммунистическая, 6/2','Окна и балконы со стороны двора',-380.8,2028.2,3.71,251.7,13.02,47),
  stop('kd50','Коммунистическая, 6/3','Вход со стороны стоматологии',-438.076,1962.996,2.3,99.18,4,62,
    'проезд арка лестница'),
  stop('b6m','Коммунистическая, 6/4','Подъезды и балконы во дворе',-419,1886.8,2.55,118,16,43),
  stop('libc55','Коммунистическая, 6/5','Угловые лоджии, арка и библиотека Чехова',-392,1851.2,2.9,136.4,17,62),
  stop('chekhov','Библиотека им. А. П. Чехова','Коммунистическая, 6/5 · Вход в филиал № 1',-389.42,1866.07,0,151,-2,41,
    'Чеховка библиотека Чехова городская библиотека имени Антона Павловича Чехова 1'),
  stop('b6q','Коммунистическая, 6/6','Северный двор за библиотекой',-366.075,1840.5,2.65,147,15.51,51),
  stop('komm_kh8a','Коммунистическая, 8','Со стороны двора',-332,1878,3,160,11,66,'лоджии подъезды'),
  stop('bknd','Коммунистическая, 12','У банка и лестницы с пандусом',-355.42,2272,1.97,59.4,2,54,
    'Уралсиб банк пристройка'),
  stop('a12a','Коммунистическая, 12/1','Кирпичный торец над банком',-366,2301,4,53,3,50),
  stop('b12e','Коммунистическая, 12/2','Одинарные балконы со стороны остановки',-383.5,2221,5.4,66,9,42),
  stop('b12g','Коммунистическая, 12/3','Балконы над аркой и угловые лоджии',-377,2157,2.59,145,22,64),
  stop('b12d','Коммунистическая, 12/4','Парные балконы со стороны двора',-376.68,2089.58,2.58,112.4,7.8,34.64),
  stop('b12t','Коммунистическая, 12/6','Две колонки балконов на торце',-226.81,2044.52,2.57,242.9,19.53,48.5),
  stop('kd71','Коммунистическая, 12/5','Почта и вход в магазин со двора',-335.32,2072.603,2.72,111.81,5,64,
    'почта подъезд'),
  stop('lion3','Коммунистическая, 12А','Магазин «Лион» у остановки',-422.3,2260.5,2.7,91,1,54,
    'Лион магазин'),
  stop('komm_kh15s','Коммунистическая, 15','Кирпичный орнамент у южного торца',-456,2290,4,335,6,41),
  stop('shoproad','СОК «Чусовой»','Остановка у магазинов на Коммунистической',-436.84,2242.44,2.71,83,-2.5,62,
    'автобус СОК Чусовой'),
];

// Each wing has a separate card and its own viewing direction. At 6/1 and
// 6/2 both sections share one footprint. The bank at 12/1 is a separate
// wing from the shop on the other side of the avenue (12А).
const wings={
  '230732700':['b2n','kd7','b2l','kd12','komm_kh2shop'],
  '230732699':['b6q','chekhov','b6m','kd50','b6r'],
  '230709241':['b12t','kd71','b12d','b12g','b12e'],
  '402596265':['bknd']
};
const pano={
  b2n:'UiVoV9EW2HUyy98JmgC3zw&heading=6&pitch=16.47&fov=85',
  kd7:'374HdWmBbzBKoTLtTFVEfw&heading=302.2&pitch=17.9&fov=107',
  b2l:'bo_bWCcR-VssMqvr9Ier2g&heading=264.9&pitch=11&fov=86',
  kd12:'3Wtp1Q77NuOL-YDxfbpdMQ&heading=260.8&pitch=31.6&fov=107',
  b6q:'IVU0ONw8avd5phqtBT7EJw&heading=161.87&pitch=15.51&fov=80',
  chekhov:'YVktf1fyCSlQwurvxcuu2w&heading=135.65&pitch=17.65&fov=82',
  b6m:'w2DNXGC3LDjJyYJ0Nl-XTw&heading=114.94&pitch=9.27&fov=50',
  kd50:'PaNDeRKwBzFMw7MtAFgaqA&heading=114.9&pitch=9.8&fov=107',
  b12t:'y4m-8kHKP4-Q5iH19g7iKQ&heading=242.4&pitch=18.5&fov=76',
  kd71:'qUT586nQmbzTO-jWM8OCvQ&heading=283.4&pitch=3.5&fov=107',
  b12d:'8S9nUCQdP-HAzdjo9zaUGw&heading=112.4&pitch=7.8&fov=58',
  b12g:'57.800208%2C58.272667&panorama%5Bdirection%5D=82.7%2C5.5&panorama%5Bspan%5D=24%2C19',
  b12e:'57.800554%2C58.272118&panorama%5Bdirection%5D=73.17%2C5.5&panorama%5Bspan%5D=34%2C19'
};
export function wingCard(house,wing){
  const section=wing.profile.edgeFaces?.[0]?.komm?.section;
  const riverView=wings[house.id]?.[section];
  if(!riverView)return;
  const number=riverView==='bknd'?'12/1':riverView==='b6r'?'6/1 и 6/2':house.address.split(', ')[1]+'/'+(6-section);
  const card={riverView,addressLabel:'Коммунистическая, '+number,
    floors:(wing.rows===5?'5 этажей':'6 этажей')+(wing.passages?.length?' · арка во двор':'')};
  if(riverView==='b12g'||riverView==='b12e')card.panorama={source:'Яндекс',date:'август 2025',
    url:'https://yandex.ru/maps/?l=stv&panorama%5Bpoint%5D='+pano[riverView]};
  else if(pano[riverView])card.panorama={source:'Google',date:riverView==='kd50'?'июль 2013':'май 2019',
    url:'https://www.google.com/maps/@?api=1&map_action=pano&pano='+pano[riverView]};
  if(riverView==='chekhov'){
    card.use='Библиотека им. А. П. Чехова · 1-й этаж';
    card.source='https://chuslib.ru/o-biblioteke/biblioteki-filialy/filial-1-biblioteka-imeni-a-p-chekhova';
  }
  return card;
}

export function riverPlan(features,path,streams) {
  const grounds=new Path2D(),sections=new Path2D(),alleys=new Path2D(),gates=new Path2D();
  for(const site of cemeteryPlans){
    path(grounds,site.ring,true);
    for(const [,,,sector]of site.sectors)path(sections,sector,true);
    for(const [w,,pts]of site.paths)path(w>=2.4?features.path:alleys,pts);
    for(const [x,z,tx,tz,w]of site.gates){
      gates.moveTo(x-w*tx,z-w*tz);gates.lineTo(x+w*tx,z+w*tz);
    }
  }
  let move=true;
  for(const [x,z,,,,,covered]of valley.stream) {
    if(covered){move=true;continue}
    if(move)streams.moveTo(x,z);
    else streams.lineTo(x,z);
    move=false;
  }
  for(const [w,k,pts]of valley.roads)path(k==='e'?alleys:w>3.5?features.street:features.path,pts);
  for(const [,pts]of stationPaths)path(alleys,pts.flat());
  for(const [w,pts]of boulevard)path(w>3?features.path:alleys,pts.flat());
  return (ctx,zoom)=>{
    ctx.fillStyle='#b4c4a3';ctx.fill(grounds);
    ctx.lineWidth=Math.max(.85,.67/zoom);
    ctx.strokeStyle='#799477';ctx.stroke(grounds);
    if(zoom>=.087){ctx.fillStyle='#97ad91';ctx.fill(sections);}
    if(zoom>=.16){
      ctx.strokeStyle='#f7efda';ctx.lineWidth=Math.max(1.05,.74/zoom);ctx.stroke(alleys);
      ctx.strokeStyle='#476854';ctx.lineWidth=Math.max(1.36,1.85/zoom);ctx.stroke(gates);
    }
  };
}


// Keep the loaded city alive during comparison. A standalone copy of the
// album still navigates via its own relative file link.
export function riverComparison(link, visit) {
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button ||
       ![riverAlbum,cityAlbum,westAlbum].some(book=>link.getAttribute('href')?.startsWith(book+'#')))return;
    event.preventDefault();
    const panel=document.createElement('dialog');
    const back=document.createElement('button'), frame=document.createElement('iframe');
    panel.className='river-comparison';
    const west=link.getAttribute('href').startsWith(westAlbum);
    panel.setAttribute('aria-label',west?'Поездка на запад':'Виды до и после');
    back.type='button';
    back.textContent='← К поиску на карте';
    back.onclick=()=>panel.close();
    frame.title=west?'Поездка на запад':link.getAttribute('href').startsWith(cityAlbum)?'Восемь прогулок · до и после':'Станционная и Архиповка · до и после';
    frame.sandbox='allow-scripts allow-popups allow-popups-to-escape-sandbox';
    frame.src=link.href;
    function jump({source,data}){
      if(source!==frame.contentWindow||!panel.open)return;
      const view=data?.riverView;
      if(!Array.isArray(view)||view.length!==6||!view.every(Number.isFinite))return;
      panel.close();
      visit(view);
    }
    panel.addEventListener('close',()=>{
      window.removeEventListener('message',jump);
      panel.remove();
    },{once:true});
    panel.append(back,frame);
    document.body.append(panel);
    window.addEventListener('message',jump);
    panel.showModal();
  });
}
