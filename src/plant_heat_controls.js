// A guided view is optional. It uses the very same clock, geometry and
// moving ladles as a walk through the factory. No separate video assets.
import {duplex as U,axes,period,clamp,ladleRun,smooth,mix} from './plant_melt_plan.js';
import {visits,visitView} from './plant_bay_views.js';
import {metalPlaces} from './plant_process.js';

const F=axes(-115.5,-158,62,11.924),A=axes(86.821,-268.864,60,12.061);
const rad=Math.PI/180;
const mainRoute=[
 [0,'ДП-2 бис · выпуск чугуна',4],
 [18,'Чугуновоз и шлаковая чаша',5],
 [32,'Отправление чугуновоза',5],
 [53,'По заводским путям',8],
 [97,'Въезд в дуплекс-цех',8],
 [110,'Взвешивание чугуна',8],
 [117,'Съём ковша · 50 т',8],
 [132,'Миксер · 450 т',8],
 [146,'Из миксера в ковш · 22 т',8],
 [162,'Заливка конвертера',9],
 [183,'Нижняя воздушная продувка',0],
 [203,'Слив полупродукта',0],
 [222,'Ковш с полупродуктом',10],
 [232,'Ванадиевый шлак',0],
 [243,'Передача полупродукта',10],
 [255,'Завалка лома · соседняя печь',1],
 [270,'Заливочный кран',11],
 [289,'Полупродукт в мартен',11],
 [310,'Подготовка составов',3],
 [338,'Позже · выпуск стали',2],
 [366,'Подача под краны',2],
 [381,'Два ковша по 130 т',2],
 [395,'Сифонная разливка',12],
 [439,'Наполнение изложниц',12],
 [474,'Окончание разливки',12]
];
const bayRoute=visits.map(v=>[v.at,v.label,v]);
function point(fr,s,q,u,v,h,pitch,fov=61){
  const [x,z]=fr.world(s,q);
  return {x,z,y:fr.y+h,heading:fr.az*rad+Math.atan2(v-q,u-s),pitch:pitch*rad,fov};
}
function watch(t,melt){
  const camera=(...args)=>point(U,...args);
  if(t<18)return t<8?point(F,-13.31,14.85,1.36,6.3,5.1,-12,64):point(F,-2.11,5.14,7.13,7.38,1.71,-3);
  if(t<32)return point(F,-9.81,-6.78,-5.95,-3.2,-2.15,-11,62);
  if(t<47)return point(F,-36.41,-6.86,-13.9-9.7*smooth(t,38,48),-3.202,-3.59,2,58);
  if(t<54.33)return point(F,-76.7,6.9,-37-22*smooth(t,47,54.33),-3.2,-.265,-10,59);
  if(t<97&&melt.through){
    const {line,start,length}=melt.through.path;
    const d=start+length*ladleRun(t)+4.91;
    const [u,,v]=line.point(d);
    const [x,y,z]=line.point(d-9.1,24.56);
    return {x,z,y:y+25.21,heading:Math.atan2(u-x,z-v),pitch:-41*rad,fov:58};
  }
  if(t<110)return camera(84.91,-10.71,116.5-14.98*smooth(t,97,113),-4.25,4.1,2,56);
  if(t<117)return camera(108.63,-8.04,103.84,-5.78,2.26,-2,56);
  if(t<132)return camera(94.07,-9.96,104,-2.1,10.85,-19+13*smooth(t,118,129));
  if(t<146)return camera(94.93,-7.73,104,1.61,11.24,-5,57);
  if(t<153)return camera(96.04,11.37,101.5,5.51,6.14,-20);
  if(t<162)return camera(90.9,4.68,101.5-22.7*smooth(t,152,162),8.69,4.1,-13-11*Math.exp(-((t-156.7)**2)/4),67);
  if(t<183)return camera(68.93,6.85,78.8,11.49,2.32,30,65);
  if(t<203)return camera(64.72,22.94,81.4,14.73,3.6,17);
  if(t<222)return camera(90.64,24.87,78.8,18.3,4.95,5);
  if(t<232){
    const s=78.8-39.48*smooth(t,222,242);
    return camera(s+4.65,26.29,s,20.25,4.67,-16,65);
  }
  if(t<243)return camera(81.75,2.55,78.82,11.15,5.79,-14,73);
  if(t<255)return camera(31.91,23.71,39.32,14,5.34,-12,66);
  if(t<270)return camera(-26.13,-4.7,-16.66,1.92,11.19,-11,65);
  if(t<279)return camera(45.39,5.33,39.26,-2.76,2.46,28);
  if(t<289)return camera(31.23,-9.79,37.68-23.62*smooth(t,278,290),-2.75,9.24,6.6,64);
  if(t<310)return camera(20.74,-3.45,13.55,2.33,7.58,9);
  if(t<324)return camera(-15.42,41.73,14.12,37.94,6.31,-3);
  if(t<338)return camera(-59,75,-46,59,6.81,-8,68);
  if(t<353)return camera(2.25,25.74,14.35,15.1,9.13,-12);
  if(t<366)return camera(4.81,20.56,10.43,16.36,5.36,-3);
  if(t<381)return camera(1.74,24.73,13.03,20.91,4.56,-2+9*smooth(t,377,381));
  if(t<389)return camera(-4.61,17.85,10.43-6.11*smooth(t,383,389),20.42+2.68*smooth(t,383,389),5.13,9,67);
  if(t<395)return camera(-9.19,17.61,3.31-6*smooth(t,389,395),24.46,7.81,-2,76);
  if(t<474){
    const step=clamp(Math.floor((t-395)/10),0,7);
    const delta=step<7?smooth(t-395-step*10,7.39,9.86):0;
    const s=6.7625+(step+delta)*2.825;
    if(t<416||t>=439&&t<458)return camera(s-4.33,22.58,s,26.125,5.39,-15);
    return camera(s-9.79,21.05,s,26.11,3.79,5,60);
  }
  return camera(-31.14,20.98,1.49,27.31,8.2,-6,67);
}
const duration=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
export function heatPanel(world,go,begin){
  const {melt}=world,c=melt.controls;
  let sequence=mainRoute;
  const chapter=t=>Math.max(0,sequence.findLastIndex(([at])=>at<=t));
  const intro=document.createElement('button');
  intro.id='heat-intro';intro.type='button';
  intro.innerHTML='<span>ЧМЗ · от домны до разливки</span><b aria-hidden="true">▶</b>';
  const side=document.createElement('button');
  side.id='bay-intro';side.type='button';
  side.innerHTML='<span>ЧМЗ · внутри корпусов</span><b aria-hidden="true">▶</b>';
  document.querySelector('#start').after(intro,side);
  const panel=document.createElement('section');
  panel.id='melt-tool';panel.hidden=true;panel.setAttribute('aria-label','Производство на ЧМЗ');
  panel.innerHTML=`<div class="heat-bar">
   <button data-h="play" title="Пауза или пуск (P)"></button>
   <button data-h="prev" title="Предыдущая операция ([)" aria-label="Предыдущая операция">‹</button>
   <select aria-label="Операция"></select>
   <button data-h="next" title="Следующая операция (])" aria-label="Следующая операция">›</button>
   <button data-h="speed" title="Темп показа">1×</button>
   <button data-h="tour" title="Следовать за процессом или идти самому (V)"></button>
   <button data-h="hide" title="Свернуть" aria-label="Свернуть">−</button>
  </div><div class="heat-lower"><button data-h="route" title="Сменить маршрут показа"></button><input aria-label="Время показа" type="range" value="0" min="0" step=".05" max="`+period+`"><small class="heat-time"></small></div>
  <small class="heat-note">Реконструкция · время сжато · показаны операции разных плавок</small>
  <button data-h="open" title="Развернуть управление">ЧМЗ · ход плавки</button>`;
  document.body.append(panel);
  const button=k=>panel.querySelector('[data-h="'+k+'"]');
  const select=panel.querySelector('select'),slider=panel.querySelector('input'),time=panel.querySelector('.heat-time');
  function setRoute(bays){
    const next=bays?bayRoute:mainRoute;
    if(sequence===next&&select.options.length)return;
    sequence=next;select.replaceChildren();
    sequence.forEach(([t,name],i)=>select.add(new Option(name,i)));
    button('open').textContent=bays?'ЧМЗ · корпуса':'ЧМЗ · ход плавки';
    button('route').textContent=bays?'К плавке':'К корпусам';
    panel.classList.toggle('bays',bays);
  }
  setRoute(false);
  const fov=f=>{
    if(Math.abs(world.camera.fov-f)<.01)return;
    world.camera.fov=f;world.camera.updateProjectionMatrix();
  };
  function mode(v){
    if(!!v===!!c.tour)return;
    if(v)begin();
    c.tour=!!v;
    document.body.classList.toggle('heat-tour',c.tour);
    if(c.tour){
      if(document.pointerLockElement)document.exitPointerLock();
    }else fov(64);
  }
  function arrive(i,t,pause=false){
    if(!c.tour)go({...(sequence===bayRoute?sequence[i][2]:metalPlaces[sequence[i][2]]),heat:undefined});
    melt.setTime(t,pause);
  }
  function choose(i){
    i=clamp(i,0,sequence.length-1);
    if(!c.tour)mode(true);
    arrive(i,sequence[i][0]+.01,c.paused&&c.t<period);
  }
  function launch(t=0,pause=false,speed=3,bays=sequence===bayRoute){
    mode(true);setRoute(bays);c.speed=speed;panel.classList.remove('heat-mini');
    melt.setTime(t,pause); 
  }
  function toggle(){
    if(c.tour){
      mode(false);arrive(chapter(c.t),c.t,c.paused);
    }else launch(c.t>=period?0:c.t,c.paused&&c.t<period,c.speed);
  }
  function action(k){
    if(k==='play'){
      if(c.t>=period)melt.setTime(0);else c.paused=!c.paused;
    }else if(k==='speed')c.speed=({1:2,2:3,3:5,5:1})[c.speed]||1;
    else if(k==='next'||k==='prev')choose(chapter(c.t)+(k==='next'?1:-1));
    else if(k==='tour')toggle();
    else if(k==='route')launch(0,false,3,sequence!==bayRoute);
    else if(k==='hide'||k==='open')panel.classList.toggle('heat-mini',k==='hide');
  }
  intro.addEventListener('click',()=>launch(0,false,3,false));
  side.addEventListener('click',()=>launch(0,false,3,true));
  panel.addEventListener('click',e=>{if(e.target.dataset.h){action(e.target.dataset.h);e.target.blur()}});
  panel.addEventListener('keydown',e=>e.stopPropagation());
  select.addEventListener('change',()=>{choose(+select.value);select.blur()});
  slider.addEventListener('input',()=>melt.setTime(+slider.value,true));
  slider.addEventListener('change',()=>slider.blur());
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||panel.hidden)return;
    const op={KeyP:'play',BracketRight:'next',BracketLeft:'prev',KeyV:'tour'}[e.code];
    if(op){e.preventDefault();action(op)}
    else if(c.tour&&(e.code==='Escape'||['KeyA','KeyW','KeyD','KeyS','KeyF','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)))toggle();
  });
  let lastText,prev='';
  function hud(){
    panel.hidden=!c.enabled||!(c.near||c.tour);
    if(panel.hidden)return;
    const i=chapter(c.t);
    const id=[c.tour,c.waiting,c.paused,c.speed,c.t>=period,i,sequence===bayRoute,c.bayHint].join('/');
    if(prev!==id){
      prev=id;select.value=i;
      const title=c.t>=period?'Повторить':c.paused?'Продолжить':'Пауза';
      button('play').textContent=c.t>=period?'↻':c.paused?'▶':'Ⅱ';
      button('play').setAttribute('aria-label',title);
      button('speed').textContent=c.speed+'×';
      button('tour').textContent=c.tour?'Идти':'Показ';
      button('prev').disabled=i===0;
      button('next').disabled=i===sequence.length-1;
      panel.querySelector('.heat-note').textContent=c.waiting?'Путь занят · освободите проезд':c.tour&&sequence===bayRoute?visits[i].subtitle:c.tour?
        'Реконструкция · время сжато · показаны операции разных плавок':c.bayHint||'V — показ с камерой   ·   P — пауза   ·   [  ] — смена операции';
    }
    if(document.activeElement!==slider)slider.value=c.t;
    const stamp=duration(c.t);
    if(stamp!==lastText){time.textContent=stamp;lastText=stamp}
  }
  function pose(){
    if(!c.tour)return false;
    const p=sequence===bayRoute?visitView(chapter(c.t),c.t,point):watch(c.t,melt);fov(p.fov);
    world.camera.position.set(p.x,p.y,p.z);
    world.camera.rotation.set(p.pitch,-p.heading,0,'YXZ');
    return true;
  }
  return {hud,pose,launch,cancel:bays=>{mode(false);setRoute(!!bays)},get active(){return c.tour}};
}
