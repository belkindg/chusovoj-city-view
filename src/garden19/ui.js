import {atlas,roofPose,roofCentre,following} from './atlas.js';
import {views,pose} from './views.js';
import {local,bearing,base} from './plan.js';
import {scheme} from './scheme.js';
import album from './album.json';
const sections=[
 ['Крыльцо и первый этаж','home flowers woodgutter sidewall porch lock veranda desk entrance bathdoor wash heater buckets steam living wardrobe bed stair fire pantry meter'],
 ['Лестница и второй этаж','ascent landing loft rail nest underroof attic armchair atticdoor lowdoor eaves chimney open balcony-wall glassview storeview bedview'],
 ['От аллеи к дому','air parking lane gate hedge garden slate compost ditch water lid spout drain hatch well tap tank'],
 ['Огород и теплицы','fork rows faceberries border valve flowerbed door tomato cluster sidelight poly archdoor cucumber greens'],
 ['Двор и кладовка','nearyard court shed shedentry wc wood tools shelf'],
 ['Соседние участки','eastview nextdoor cistern farview leftview woodpile laneview'],
 ['Сад ЧМЗ-1','downlane westrow across roofs alleys']
];
const more={
 'roof-0':['V07'],'roof-2':['V07'],'roof-3':['V07'],'roof-5':['V42','95'],'roof-6':['95'],'roof-28':['V48'],'roof-29':['V48','V49'],'roof-46':['V42','144'],'roof-50':['V42'],
 'roof-51':['V47','147','V46'],'roof-52':['146','145','147'],'roof-53':['146','145'],'roof-54':['146'],
 'roof-66':['V47'],'roof-67':['V47'],'roof-68':['V46','V47'],'roof-70':['V46'],'roof-84':['V47'],
 'roof-85':['V47','V46'],'roof-86':['V46','V47'],'roof-88':['V46','V47'],
 'roof-120':['145','146','V18'],'roof-121':['V07','V17'],'roof-122':['144','95'],'roof-123':['145','V44'],
 'roof-124':['V44','V47'],'roof-125':['V11','V13'],'roof-126':['144','95'],'roof-127':['144'],'roof-128':['V47'],'roof-129':['V46','V47'],'roof-130':['144','V42'],'roof-131':['V07'],'roof-132':['V42'],
 spout:['V12','153','152'],lid:['165','V12'],drain:['165','153','152'],parking:['154','V35','V36'],downlane:['V37','V36','V39'],westrow:['V43','V35','V41'],across:['V39','V49','V50'],roofs:['147','V46','V45'],alleys:['V35','V42','V45','V48'],
 home:['98','166','112','94','101'],woodgutter:['97'],desk:['132'],lane:['V35'],laneview:['V35'],leftview:['95','V43','V42','V25','V40'],woodpile:['95','V42'],
 eastview:['145','V17','V15','V10','V33','V48'],nextdoor:['V02','V05','V07'],cistern:['V13','V15','V11','V14','V20'],nearyard:['152','V13'],
 farview:['V21','V45','V46','V47','147','V19','V24'],ditch:['V17','V33'],flowers:['164','96'],gate:['155','101','149'],garden:['150','155','110'],
 fork:['98','111','V31','V32'],cluster:['117','118'],greens:['95','148'],sidelight:['104','V22','V23'],door:['122','107','V22'],archdoor:['95','V27'],flowerbed:['122','162','121'],valve:['121','122'],faceberries:['119','164','V26'],hedge:['V35','V37','V39'],compost:['V30','111'],slate:['149','154'],
 court:['108','V18','114'],shed:['157','V18','V19' ],
 stair:['137'],fire:['129'],heater:['135','132'],armchair:['139','140'],atticdoor:['139','138'],underroof:['140','129'],entrance:['132'],bed:['128','129'],wash:['134','133'],glassview:['145','144','143','V16'],storeview:['146','147','V18'],tomato:['117','116','118'],
 wc:['158'],shedentry:['108','158'],tools:['159','160'],wood:['159'],poly:['95','V27'],hatch:['152','153'],well:['V12','153'],water:['165','152','153','151','V13'],tap:['151'],attic:['138','140'],open:['141'],rows:['144','145','V28','V23'],border:['119'],
 air:['V12','V29','V38','147'],loft:['129'],eaves:['134','135'],chimney:['141','135'],ascent:['140','169'],landing:['140','139','169'],rail:['140']
};
const sourceName=k=>k==='169'?'Видео · 15 августа 2015 · 00∶51':k.startsWith('V')?'Видеокадр '+k.slice(1):'Снимок № '+k;
const idx=k=>views.findIndex(x=>x[0]===k);
const order=sections.flatMap(([,keys])=>keys.split(' ').map(idx));
const $=name=>document.getElementById('g19-'+name);
const icon=(d,w=20)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const arrow=icon('M15 5 8 12l7 7');
const photo=icon('M4 6h4l2-2h4l2 2h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0');
const close=icon('M6 6l12 12 M6 18 18 6',17);
function plan(){
 const titles=Object.fromEntries(views.map(([key,title])=>[key,title]));
 return '<svg viewBox="-13.99 -19.61 23.04 41.42" role="group" aria-label="План участка. Выберите постройку или грядку">'+scheme(titles)+
 '<g pointer-events="none" id="g19-marker"><circle r=".953" fill="#fefff6"/><path d="M0-1.29.75.8 0 .42-.75.8Z" fill="#b33c1e" stroke="#fff9ed" stroke-width=".1"/></g></svg>';
}
export function plotDrawer({visit,stop,player,nav}){
 const node=document.createElement('div');
 node.id='g19';node.hidden=true;
 node.innerHTML='<nav class="glass" aria-label="Прогулка по участку">'+
 '<button id="g19-back" title="Предыдущее место" aria-label="Предыдущее место">'+arrow+'</button>'+
 '<button id="g19-places" aria-haspopup="dialog"><span><small>Участок № 19 · Выбрать место</small><b></b></span>'+icon('M6 14l6-6 6 6',16)+'</button>'+
 '<button id="g19-next" title="Следующее место" aria-label="Следующее место">'+arrow+'</button>'+
 '<button id="g19-photo" title="Сравнить с оригиналом · O" aria-pressed="false">'+photo+'Фото</button></nav>'+
 '<button type="button" id="g19-bench" aria-pressed="false" hidden></button>'+
 '<figure id="g19-card" hidden><div><img id="g19-image" alt=""/><button id="g19-hide" aria-label="Закрыть снимок">'+close+'</button></div>'+
 '<figcaption><span id="g19-name"></span><button id="g19-more">Ещё фото</button></figcaption></figure>';
 const dialog=document.createElement('dialog');dialog.id='g19-list';dialog.setAttribute('aria-labelledby','g19-title');
 dialog.innerHTML='<header><section><small>Чусовой · ЧМЗ-1</small><h2 id="g19-title">Участок № 19</h2></section><button id="g19-area" aria-controls="g19-atlas" aria-expanded="false">'+icon('M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6-14v17',16)+'<span>Схема ЧМЗ-1</span></button><button type="button" id="g19-switch" aria-expanded="false" aria-controls="g19-scheme">План</button><button aria-label="Закрыть" id="g19-close">'+close+'</button></header>'+
 '<div id="g19-atlas" hidden></div><div class="g19-layout"><aside id="g19-scheme"><span>Выберите место на плане</span>'+plan()+'</aside><div class="g19-columns"></div></div>'+
 '<footer>Идите стрелками или W A S D. Двери открываются при приближении. Для обзора перетаскивайте мышью. <b>O</b> покажет фото, <b>H</b> скроет кнопки.</footer>';
 document.body.append(node,dialog);
 const grid=dialog.querySelector('.g19-columns');
 let current=0,roof=null,visible=false,imageIds=[],index=0;
 const picks=[];
 const relocate=i=>{
  if(dialog.open)dialog.close();
  stop();visit(pose(i));
 };
 const switcher=$('switch'),area=$('area'),chart=$('atlas');
 function visitRoof(i){
  const place=roofPose('roof-'+i);
  if(!place)return;
  if(dialog.open)dialog.close();
  stop();visit(place)
 }
 let zoomLevel=0;
 function panTo(px,pz){
  const pan=chart.querySelector('.g19-pan');
  pan.scrollLeft=Math.max(0,px*pan.scrollWidth-pan.clientWidth*.5);
  pan.scrollTop=Math.max(0,pz*pan.scrollHeight-pan.clientHeight*.5)
 }
 function zoom(step){
  const pan=chart.querySelector('.g19-pan'),map=pan.querySelector('svg');
  const x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth,z=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight;
  const [a,b]=map.getAttribute('viewBox').split(' ').slice(-2).map(Number);
  if(!zoomLevel){
   const box=pan.getBoundingClientRect();
   pan.style.height=box.height+'px';pan.dataset.width=String(Math.min(map.clientWidth,map.clientHeight*a/b))
  }
  zoomLevel=Math.max(0,Math.min(3,zoomLevel+step));
  if(zoomLevel){
   map.style.width=(Number(pan.dataset.width)*1.76**zoomLevel)+'px';
   map.style.maxHeight='none'
  }else{
   pan.style.height='';map.style.width='';map.style.maxHeight=''
  }
  for(const button of chart.querySelectorAll('[data-scale]'))button.disabled=+button.dataset.scale<0?!zoomLevel:zoomLevel===3;
  panTo(x,z)
 }
 function showArea(on){
  dialog.classList.toggle('with-area',on);
  area.setAttribute('aria-expanded',String(on));
  area.querySelector('span').textContent=on?'Участок № 19':'Схема ЧМЗ-1';
  $('title').textContent=on?'Сад ЧМЗ-1':'Участок № 19';
  dialog.querySelector('header small').textContent=on?'Чусовой · Аллеи':'Чусовой · ЧМЗ-1';
  chart.hidden=!on;
  if(on){
   if(!chart.childElementCount){
    chart.innerHTML=atlas();
    for(const b of chart.querySelectorAll('[data-scale]'))b.onclick=()=>zoom(+b.dataset.scale);
    for(const el of chart.querySelectorAll('[data-roof],[data-jump]')){
     el.onclick=()=>el.dataset.roof!==undefined?visitRoof(el.dataset.roof):relocate(idx(el.dataset.jump));
     if(el.namespaceURI.includes('svg'))el.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}
     }
    }
   }
   const [x,z]=local(player.x,player.z);
   $('dot').setAttribute('transform','translate('+x+' '+z+') rotate('+(player.heading*180/Math.PI+bearing)+')');
   chart.querySelector('.selected')?.classList.remove('selected');
   if(roof)chart.querySelector('[data-roof="'+roof.roof+'"]')?.classList.add('selected');
   requestAnimationFrame(()=>{
    const centre=roof?roofCentre(roof.roof):[x,z];
    panTo((centre[0]+209)/308,(centre[1]+194)/271)
   })
  }
  dialog.scrollTop=0
 }
 area.onclick=()=>showArea(chart.hidden);
 function switchMap(show){
  dialog.classList.toggle('with-map',show);
  switcher.textContent=show?'Список':'План';
  switcher.setAttribute('aria-expanded',String(show));
  dialog.scrollTop=0
 }
 switcher.onclick=()=>switchMap(!dialog.classList.contains('with-map'));
 for(const p of dialog.querySelectorAll('[data-place]')){
  p.onclick=()=>relocate(idx(p.dataset.place));
  p.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();p.onclick()}
  }
 }
 for(const [title,keys]of sections){
  const group=document.createElement('section'),label=document.createElement('h3');
  label.textContent=title;group.append(label);
  for(const k of keys.split(' ')){
   const j=idx(k),v=views[j];if(!v)continue;
   const btn=document.createElement('button');btn.type='button';
   btn.textContent=v[1];btn.dataset.key=k;
   btn.onclick=()=>relocate(j);group.append(btn);picks[j]=btn
  }
  grid.append(group)
 }
 function source(){
  let id=imageIds[index];
  const img=$('image');
  if(id){
   img.alt=(roof?.title??views[current][1])+' · '+sourceName(id);img.src=album[id];
   $('name').textContent=sourceName(id);
   $('more').hidden=imageIds.length<=1;
   $('more').textContent='Ещё '+(index+1)+' / '+imageIds.length+' →';
  }
 }
 function compare(on=$('card').hidden){
  if(!imageIds.length)on=false;
  $('card').hidden=!on;
  $('photo').setAttribute('aria-pressed',on?'true':'false');
  document.body.classList.toggle('g19-comparing',on);
  if(on)source();
 }
 function select(key){
  roof=roofPose(key);
  current=roof?-1:Math.max(0,idx(key));
  const [k,title,id]=roof?[key,roof.title,null]:views[current];
  $('places').querySelector('small').textContent=roof?'ЧМЗ-1 · '+roof.count:'Участок № 19 · Выбрать место';
  $('places').querySelector('b').textContent=title;
  for(let [i,btn] of picks.entries())if(btn)btn.setAttribute('aria-current',String(i===current));
  imageIds=[...new Set([id,...(more[k]||[])])].filter(t=>album[t]);index=0;
  $('photo').disabled=!imageIds.length;
  if(!imageIds.length)compare(false);
  else if(!$('card').hidden)source();
  document.body.classList.remove('g19-clean');
 }
 const bench=$('bench');
 bench.onclick=()=>nav.well?.available?nav.well.start():nav.runoff?.available?nav.runoff.toggle():nav.polok?.toggle();
 function active(on){
  if(on&&nav.polok){
   const [x,z]=local(player.x,player.z);
   const well=nav.well;
   if(well?.available){
    const text=well.busy?'Набираем воду…':well.filled?'Ведро с водой на столе':'Набрать воды · P';
    if(bench.textContent!==text)bench.textContent=text;
    bench.hidden=false;bench.disabled=well.busy||well.filled;
    bench.setAttribute('aria-pressed',String(well.busy));
   }else if(nav.runoff?.available){
    const text=nav.runoff.open?'Закрыть кран · P':'Открыть кран · P';
    if(bench.textContent!==text)bench.textContent=text;
    bench.disabled=false;bench.hidden=false;
    bench.setAttribute('aria-pressed',String(nav.runoff.open))
   }else{
   bench.hidden=!(x<-1.944&&x>-3.704&&z> -2.18&&z<.631&&player.y-base<2.93);
   if(!bench.hidden){
    const {lower,clear}=nav.polok;
    const text=lower?'Поднять полок · P':clear?'Опустить полок · P':'Отойдите от полка к двери';
    if(bench.textContent!==text){
     bench.textContent=text;bench.disabled=!lower&&!clear;
     bench.setAttribute('aria-pressed',String(lower))
    }
   }
   }
  }
  if(visible===on)return;
  visible=on;node.hidden=!on;
  document.body.classList.toggle('g19-on',on);
  if(!on){
   compare(false);
   document.body.classList.remove('g19-clean');
   if(dialog.open)dialog.close()
  }
 }
 function open(){
  stop();
  if(document.pointerLockElement)document.exitPointerLock();
  const [x,z]=local(player.x,player.z);
  $('marker').setAttribute('transform','translate('+x+' '+z+') rotate('+(player.heading*180/Math.PI+bearing)+')');
  switchMap(false);
  showArea(!!roof||views[current][0]==='alleys');
  dialog.showModal();
  dialog.scrollTop=0
 }
 function shift(n){if(roof)return visitRoof(following(roof.roof,n));relocate(order[(order.indexOf(current)+order.length+n)%order.length])}
 $('back').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);$('places').onclick=open;
 $('photo').onclick=()=>compare();$('hide').onclick=()=>compare(false);
 $('more').onclick=()=>{index=(index+1)%imageIds.length;source()};
 $('image').onclick=()=>$('card').classList.toggle('big');
 $('close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 const go=document.createElement('button');
 go.id='g19-start';go.type='button';
 go.innerHTML='<span>ЧМЗ-1 · участок № 19</span>'+icon('M3 12 12 4 21 12 M6 10v10h12V10 M10 20v-6h4v6');
 go.onclick=()=>relocate(0);
 document.getElementById('start').after(go);
 select('home');
 function key(event){
  if(!visible||document.querySelector('#map-dialog[open],#help-dialog[open]'))return false;
  if(dialog.open){if(event.code==='KeyG')dialog.close();return true}
  if(event.repeat)return false;
  switch(event.code){
   case 'KeyO':compare();break;
   case 'KeyP':if(bench.hidden)return false;bench.click();break;
   case 'KeyG':open();break;
   case 'KeyH':document.body.classList.toggle('g19-clean');break;
   case 'BracketLeft':shift(-1);break;
   case 'BracketRight':shift(1);break;
   case 'Escape':if($('card').hidden)return false;compare(false);break;
   default:return false
  }
  event.preventDefault();return true
 }
 return {select,key,active,get open(){return dialog.open},get visible(){return visible},get offset(){return visible&&!$('card').hidden&&!document.body.classList.contains('g19-clean')&&innerWidth>730?Math.min(innerWidth*.35,421):0}};
}
