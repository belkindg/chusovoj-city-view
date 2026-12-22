import {T,ground,pi,clamp,place} from './kit.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createBlock,light} from './model.js';
import {rendererPass} from './occlusion.js';
import {views,issues} from './views.js';
const el=id=>document.getElementById(id), canvas=el('scene');
const photos=JSON.parse(el('ref').textContent);
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const camera=new T.PerspectiveCamera(46,1,.075,1100);
const scene=new T.Scene();light(scene);
const group=createBlock();scene.add(group);
const draw=rendererPass(renderer,scene,camera);
const controls=new OrbitControls(camera,canvas);
let lockRender=false;
controls.maxDistance=180;controls.minDistance=.35;controls.maxPolarAngle=pi*.83;
const heading=()=>{const a=camera.getWorldDirection(new T.Vector3());return Math.atan2(a.x,-a.z)};
let active=0,refIndex=0,mode='orbit',annotating=false,pointMode=false,rot=0,pitch=0;
let ptr=null,anim=0,last=0,flashTimer=0,hitSpot=null;
let currentFov=46,matching=false,changed=false;
const keys=new Set();
function message(s) {
  el('toast').textContent=s;el('toast').hidden=false;
  clearTimeout(flashTimer);flashTimer=setTimeout(()=>el('toast').hidden=true,3400);
}
function render(){
  if(lockRender||mode==='photoMode')return;
  draw(!!ptr||!!keys.size);
  el('needle').style.transformOrigin='50% 21.5px';
  el('needle').style.transform='rotate('+(-heading())+'rad)';
  const marker=el('pin');
  marker.hidden=true;
  if(!hitSpot||!annotating)return;
  const p=new T.Vector3(...hitSpot).project(camera);
  if(Math.abs(p.x)>1||Math.abs(p.y)>1||Math.abs(p.z)>1)return;
  marker.style.left=(p.x+1)*50+'%';marker.style.top=(1-p.y)*50+'%';marker.hidden=false;
}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  camera.aspect=w/h;
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
  camera.fov=clamp(2*Math.atan(Math.tan(currentFov*pi/360)*Math.max(1,1.07/camera.aspect))*180/pi,14,95);
  camera.updateProjectionMatrix();render();
}
function rememberCamera(){
  const target=mode==='walk'?camera.getWorldDirection(new T.Vector3()).multiplyScalar(7).add(camera.position):controls.target;
  return [...camera.position.toArray(),...target.toArray(),currentFov].map(n=>Math.round(n*1000)/1000);
}
function setView(v) {
  const [x,y,z,X,Y,Z,fov=46]=v;
  controls.target.set(X,Y,Z);camera.position.set(x,y,z);currentFov=fov;
  controls.update();resize();
}
function source() {return photos[views[active][2][refIndex]]}
function showRef(n){
  const count=views[active][2].length;refIndex=(count+n)%count;
  const pic=source();
  el('shot').src=el('refImage').src=pic.src;
  el('num').textContent=(refIndex+1)+' / '+count;
  el('date').textContent=pic.provider+' · '+pic.date;
  el('link').href=pic.url;
  el('link').textContent=pic.aerial?'Карта ↗':'Панорама ↗';
  el('srcTitle').textContent=pic.aerial?'Спутниковый снимок':'Панорама';
  el('match').textContent=pic.aerial?'Смотреть вертикально сверху':'К точке съёмки в 3D';
  el('coverTxt').textContent=el('photoInfo').textContent=views[active][0]+' · '+el('date').textContent;
  if(matching&&mode!=='photoMode')match();
}
function switchMode(next){
  if(pointMode)markMode(false);
  if(next==='photoMode'&&annotating)toggleReview(false);
  if(mode==='walk'&&next!=='walk')controls.target.copy(camera.getWorldDirection(new T.Vector3()).multiplyScalar(8).add(camera.position));
  mode=next;keys.clear();ptr=null;
  controls.enabled=next==='orbit'||next==='plan';
  el('cover').hidden=mode!=='photoMode';
  for(const n of ['orbit','walk','photoMode','plan'])el(n).setAttribute('aria-pressed',String(n===next));
  el('hint').textContent=mode==='walk'?'WASD или ЦФЫВ · Вращайте мышью · Дважды нажмите на дорожку':'Вращайте мышью · Колесо приближает · Правая кнопка сдвигает';
  if(next==='walk'){
    rot=heading();pitch=0;
    const pos=camera.position;
    if(pos.y-ground(pos.x,pos.z)>12||blocked(pos.x,pos.z)){
      pos.set(-253,0,1572.56);rot=.535;
    }
    currentFov=64;walkTurn();
  }else if(controls.enabled)controls.update();
  resize();
}
function selectView(n){
  lockRender=true;
  active=(n+views.length)%views.length;matching=false;
  const [name,v,imgs,description]=views[active];
  el('view').value=String(active);
  el('caption').textContent=description;
  el('pager').textContent='Ракурс '+String(active+1).padStart(2,'0')+' из '+views.length;
  pointMode=false;hitSpot=null;canvas.style.cursor='';
  showRef(0);switchMode(active===18?'plan':'orbit');
  setView(v);lockRender=false;fillFeedback();
  try{history.replaceState(null,'','#v'+(active+1))}catch{}
  el('aside').scrollTop=0;
}
function match(){
  if(source().aerial){
    switchMode('plan');matching=false;
    setView([-234,active===18?136:85,1540.2,-234,20,1540,54]);return;
  }
  const {at:[x,z],heading:angle,pitch:angleUp,fov}=source();
  const r=angle*pi/180,dy=angleUp*pi/180,y=ground(x,z)+2.57;
  const vFov=Math.atan(Math.tan(fov*pi/360)/Math.min(1.6,camera.aspect))*360/pi;
  switchMode('orbit');matching=true;
  setView([x,y,z,x+Math.sin(r)*36,y+Math.tan(dy)*36,z-Math.cos(r)*36,vFov]);
  message('Точка панорамы · для сопоставления нажмите «Снимок»');
}
function zoom(k){
  if(mode==='walk'){currentFov=clamp(currentFov*k,29,76);resize();return}
  const d=camera.position.clone().sub(controls.target).multiplyScalar(k);
  camera.position.copy(controls.target).add(d);controls.update();
}
function ray(e){
  const b=canvas.getBoundingClientRect(),r=new T.Raycaster();
  r.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera);
  return r.intersectObjects(group.children,false).find(o=>o.object.name!=='Зелень двора'||pointMode);
}
function blocked(x,z){
  if(Math.abs(x+234)>108||Math.abs(z-1547)>105)return true;
  for(const p of Object.values(place.blocks)){
    let inside=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      if((p[i][1]>z)!==(p[j][1]>z) && x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;
    }
    if(inside)return true;
  }
  return false;
}
function walkTurn(){
  const p=camera.position;
  p.y=ground(p.x,p.z)+1.68;
  camera.lookAt(p.x+Math.sin(rot),p.y+Math.tan(pitch),p.z-Math.cos(rot));render();
}
function step(t){
  const d=Math.min(.08,(t-last)/1000)*(keys.has('ShiftLeft')?7:3.3);
  last=t;
  const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),s=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  if(mode!=='walk'||!keys.size){anim=0;return}
  const p=camera.position,dx=d*(s*Math.cos(rot)+f*Math.sin(rot)),dz=d*(s*Math.sin(rot)-f*Math.cos(rot));
  if(!blocked(p.x+dx,p.z))p.x+=dx;
  if(!blocked(p.x,p.z+dz))p.z+=dz;
  walkTurn();anim=requestAnimationFrame(step);
}
window.addEventListener('keydown',e=>{
  if(/textarea|input|select/i.test(e.target.tagName)||document.querySelector('dialog[open]'))return;
  if(e.code==='ArrowRight'||e.code==='ArrowLeft')selectView(active+(e.code==='ArrowRight'?1:-1));
  if(e.code==='KeyR')selectView(active);
  if(e.code==='Escape'){switchMode('orbit');markMode(false)}
  if(mode==='walk'&&['KeyW','KeyS','KeyA','KeyD','ShiftLeft'].includes(e.code)){
    keys.add(e.code);if(!anim){last=performance.now();anim=requestAnimationFrame(step)}
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();ptr=null});
canvas.addEventListener('pointerdown',e=>{
  ptr=[e.clientX,e.clientY];changed=false;
  if(mode==='walk')canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(!ptr||!e.buttons)return;
  const dx=e.clientX-ptr[0],dy=e.clientY-ptr[1];
  if(Math.abs(dx)+Math.abs(dy)>4)changed=true;
  if(mode!=='walk'||pointMode)return;
  rot+=dx*.0042;pitch=clamp(pitch-dy*.0042,-1.26,1.35);
  ptr=[e.clientX,e.clientY];walkTurn();
});
canvas.addEventListener('pointerup',e=>{
  ptr=null;
  if(!pointMode||changed)return;
  const hit=ray(e);if(!hit)return;
  hitSpot=hit.point.toArray().map(k=>+k.toFixed(3));
  markMode(false);writeFeedback(true);render();message('Точка отмечена');
});
canvas.addEventListener('dblclick',e=>{
  if(pointMode)return;
  const hit=ray(e);if(!hit)return;
  if(mode==='walk'){
    const {x,z}=hit.point;
    if(!blocked(x,z)){camera.position.set(x,0,z);walkTurn()}return;
  }
  controls.target.copy(hit.point);zoom(.56);
});
controls.addEventListener('change',()=>{if(controls.enabled)render()});
controls.addEventListener('start',()=>matching=false);
for(const [i,v]of views.entries())el('view').add(new Option(v[0],i));
for(const [text,n]of [['Общий вид',0],['Подъезды',1],['Лоджии',4],['Аптека',8],['Двор',10],['Крыша',13],['Остановка',15],['Под навесом',19],['Рамы',21],['Карусель',23],['На крыше',27]]){
  const b=document.createElement('button');b.textContent=text;b.onclick=()=>selectView(n);el('switches').append(b);
}
el('next').onclick=()=>selectView(active+1);el('prev').onclick=()=>selectView(active-1);
el('view').onchange=()=>selectView(+el('view').value);el('reset').onclick=()=>selectView(active);
el('menu').onclick=()=>el('main').classList.toggle('wide');
el('plus').onclick=()=>zoom(.78);el('minus').onclick=()=>zoom(1.29);
el('orbit').onclick=()=>switchMode('orbit');el('plan').onclick=()=>selectView(18);
el('walk').onclick=()=>switchMode('walk');
el('photoMode').onclick=()=>switchMode(mode==='photoMode'?'orbit':'photoMode');
el('match').onclick=match;
el('sourceNext').onclick=()=>showRef(refIndex+1);el('sourcePrev').onclick=()=>showRef(refIndex-1);
el('viewer').onclick=()=>{el('large').src=source().src;el('photo').showModal()};
el('close').onclick=()=>el('photo').close();el('help').onclick=()=>el('shortcuts').showModal();el('ok').onclick=()=>el('shortcuts').close();

const storageKey='chusovoy-kosm10-v1';
let responses={};
try{responses=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
const boxes=issues.map(label=>{
  const wrap=document.createElement('label'),box=document.createElement('input');
  box.type='checkbox';box.onchange=()=>writeFeedback();
  wrap.append(box,document.createTextNode(label));el('items').append(wrap);
  return box;
});
function markMode(flag){
  pointMode=flag;canvas.style.cursor=flag?'crosshair':'';
  controls.enabled=!flag&&(mode==='orbit'||mode==='plan');
  el('point').textContent=flag?'Отменить выбор':hitSpot?'Перенести точку':'Указать точку';
  el('removePoint').hidden=!hitSpot;
}
function updateCount(){
  const count=Object.keys(responses).length;
  el('badge').hidden=!count;el('badge').textContent=count;
  el('count').textContent='С пометками · '+count+' из '+views.length;
  el('clear').disabled=!responses[active];el('save').disabled=!count;
}
function writeFeedback(replaceView=false){
  const selected=issues.filter((_,i)=>boxes[i].checked),comment=el('note').value;
  if(!selected.length&&!comment.trim()&&!hitSpot)delete responses[active];
  else responses[active]={view:active+1,title:views[active][0],issues:selected,comment,point:hitSpot,
    camera:replaceView||!responses[active]?rememberCamera():responses[active].camera,
    reference:source().url};
  updateCount();
  try{localStorage.setItem(storageKey,JSON.stringify(responses))}catch{
    message('Браузер не сохранил пометки. Скачайте их до закрытия страницы.');
  }
}
function fillFeedback(){
  const saved=responses[active];
  boxes.forEach((box,i)=>box.checked=!!saved?.issues.includes(issues[i]));
  el('note').value=saved?.comment||'';
  hitSpot=saved?.point||null;
  markMode(false);updateCount();render();
}
function toggleReview(show){
  if(show&&mode==='photoMode')switchMode('orbit');
  annotating=show;
  el('base').hidden=show;el('review').hidden=!show;
  el('call').firstChild.textContent=show?'К фото':'Замечания';
  el('main').classList.remove('wide');el('aside').scrollTop=0;
  fillFeedback();
}
el('call').onclick=()=>toggleReview(!annotating);el('back').onclick=()=>toggleReview(false);
el('note').oninput=()=>writeFeedback();
el('point').onclick=()=>{markMode(!pointMode);if(pointMode)message('Нажмите на деталь в макете')};
el('removePoint').onclick=()=>{hitSpot=null;markMode(false);writeFeedback(true);render()};
el('clear').onclick=()=>{delete responses[active];fillFeedback();writeFeedback()};
el('save').onclick=()=>{
  const data={address:'Чусовой, Космонавтов, 10',version:2,buildings:['224479937','224479954'],
    savedAt:new Date().toISOString(),reviews:Object.values(responses)};
  const file=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));
  const link=document.createElement('a');link.href=file;link.download='Замечания — Космонавтов 10.json';
  link.click();setTimeout(()=>URL.revokeObjectURL(file),10000);
};
function fromHash(){
  const number=Number(location.hash.slice(2));
  selectView(Number.isInteger(number)&&number>0&&number<=views.length?number-1:0);
}
window.addEventListener('hashchange',fromHash);
new ResizeObserver(resize).observe(canvas);
fromHash();el('status').hidden=true;


function comparePhoto(){
  el('csrc').textContent=el('date').textContent;
  el('cnum').textContent=el('num').textContent;
  el('cphoto').src=source().src;
}
el('pair').onclick=()=>{
  if(mode==='photoMode')switchMode('orbit');
  keys.clear();ptr=null;draw();
  el('cmodel').src=canvas.toDataURL('image/jpeg',.96);
  el('ctitle').textContent=views[active][0];
  comparePhoto();el('compare').showModal();
};
el('cclose').onclick=()=>el('compare').close();
for(const [i,id] of [[-1,'cprev'],[1,'cnext']])el(id).onclick=()=>{
  matching=false;showRef(refIndex+i);comparePhoto();
};
