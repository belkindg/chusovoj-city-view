// Six-metre forest survey. The PNG holds indexed observations, never satellite
// pixels. The large RGBA view is created on demand only, outside the frame loop.
import survey from './woodland_index.json';
import localGround from './local_ground.json';
import key from './woodland_key.json';
import shots from './woodland_scenes.json';
import blocks from './woodland_stands.json';
import notes from './woodland_notes.json';

const palettes=[key.cover,key.closure,key.canopy,key.history];
const packed=hex=>(0xff000000|parseInt(hex.slice(0,2),16)|(parseInt(hex.slice(2,4),16)<<8)|(parseInt(hex.slice(4,6),16)<<16))>>>0;
const paint=palettes.map(list=>Uint32Array.from(list,packed));
import western from './west_survey.json';
import borderEdits from './west_border.json';
import newPlots from './west_planting.json';
import westScenes from './west_scenes.json';
export const forestGrid={width:survey.width+western.width,height:western.height,x:western.x,z:western.z,step:survey.step};
const {width,height,x:x0,z:z0,step}=forestGrid;
const wood=[1,2,3,4,5,6,22,24,25,26];
const timber=new Uint8Array(32),fixed=new Uint8Array(32);
for(const k of wood)timber[k]=1;
for(const k of [15,16,17,19,20,21,28,29,30])fixed[k]=1;
function color(mode,r,g,b){
  const c=r&31,yr=b&31;
  if(!c)return 0;
  if(mode===0||fixed[c])return paint[0][c];
  if(mode===1)return paint[1][g&15];
  if(mode===2)return paint[2][g>>4];
  const i=yr?(yr<10?4:yr<17?5:yr<22?6:7):b&64?8:r&128?2:b&32?3:timber[c]?1:0;
  return paint[3][i];
}

let load,rgba;
async function copySheet(out,tile,left) {
  const image=new Image();
  image.src=tile.map;
  await image.decode();
  if(image.naturalWidth!==tile.width||image.naturalHeight!==tile.height)throw Error('Размер лесной съёмки');
  const canvas=document.createElement('canvas');
  canvas.width=tile.width;canvas.height=192;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  for(let j=0;j<tile.height;j+=canvas.height){
    const h=Math.min(tile.height-j,canvas.height);
    ctx.drawImage(image,0,j,tile.width,h,0,0,tile.width,h);
    const raw=ctx.getImageData(0,0,tile.width,h).data;
    for(let k=0;k<h;k++)out.set(raw.subarray(k*tile.width*4,(k+1)*tile.width*4),((j+k)*width+left)*4);
  }
  canvas.width=canvas.height=0;
}
export function loadSurvey(){
  if(!load)load=(async()=>{
    const out=new Uint8Array(width*height*4);
    await copySheet(out,western,0);
    await copySheet(out,survey,western.width);
    for(const [start,count,kind] of localGround.runs.concat(borderEdits.runs,newPlots.runs)){
      for(let k=start;k<start+count;k++){
        const i=4*(Math.floor(k/survey.width)*width+western.width+k%survey.width);
        out[i]=kind;out[i+1]=out[i+2]=0;
      }
    }
    rgba=out;
    return rgba;
  })();
  return load;
}
// The id raster retains holes and narrow boundaries that disappear at overview scale.
let ids,loadingIds;
function loadIds(){
  const {width,height}=survey;
  if(!loadingIds)loadingIds=new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>{
      try{
        if(image.naturalWidth!==width||image.naturalHeight!==height)throw Error('Размер карты массивов');
        const canvas=document.createElement('canvas');
        canvas.width=width;canvas.height=height;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(image,0,0);
        const data=new Uint8Array(width*height);
        for(let y=0;y<height;y+=192){
          const pixels=ctx.getImageData(0,y,width,Math.min(height-y,192)).data;
          for(let i=0,k=y*width;i<pixels.length;i+=4)data[k++]=pixels[i];
        }
        canvas.width=canvas.height=0;
        for(const {id,center:[i,j]} of blocks.stands){
          if(data[j*width+i]!==id)throw Error('Указатель лесного массива '+id);
        }
        ids=data;resolve();
      }catch(e){reject(e)}
    };
    image.onerror=()=>reject(Error('Не удалось прочитать карту массивов'));
    image.src=blocks.map;
  });
  return loadingIds;
}
export function vegetation(x,z){
  if(!rgba)return 0;
  const i=Math.round((x-x0)/step),j=Math.round((z-z0)/step);
  return i<0||j<0||i>=width||j>=height?0:((rgba[(j*width+i)*4]&31)|((rgba[(j*width+i)*4+2]&31)<<5));
}

function profile(x,z){
  const i=Math.round((x-x0)/step),j=Math.round((z-z0)/step);
  if(!rgba||i<0||j<0||i>=width||j>=height)return null;
  const k=(j*width+i)*4,r=rgba[k],g=rgba[k+1],b=rgba[k+2],c=r&31;
  const h=2*(g>>4),closure=(g&15)*10;
  const kind=!timber[c]?'':key.mixtures[(r>>5)&3];
  const summary=[];
  if(c&&!fixed[c])summary.push('Кроны ≈ '+closure+' %'+(h||timber[c]?'   ·   '+(h===30?'≥ 30 м':h?'≈ '+h+' м':'ниже 1 м'):''));
  if(b&31)summary.push('Потеря полога в '+(2000+(b&31))+' г.');
  else if(b&64)summary.push('Возможное изменение в 2026 г.');
  if((r&128)&&c!==24&&c!==26)summary.push('Вероятны посадки');
  if(b&32)summary.push('Полосы разной высоты');
  // A local sample describes the surrounding stand as well as the selected
  // pixel. Exclude urban and water pixels from terrestrial area statistics.
  let n=0,canopy=0,lost=0,planted=0;
  const radius=100, range=Math.floor(radius/step);
  for(let v=-range;v<=range;v++){
    if(j+v<0||j+v>=height)continue;
    const reach=Math.floor(Math.sqrt((radius/step)**2-v*v));
    for(let u=-reach;u<=reach;u++){
      if(i+u<0||i+u>=width)continue;
      const idx=k+(v*width+u)*4,m=rgba[idx]&31;
      if(!m||m===20||m===30)continue;
      n++;canopy+=rgba[idx+1]&15;
      if(rgba[idx+2]&31)lost++;
      if(rgba[idx]&128)planted++;
    }
  }
  const local=[];
  if(n>=90){
    local.push('Кроны над '+Math.round(canopy*10/n)+' % суши');
    const area=q=>('≈ '+(q*Math.PI/877).toFixed(2)).replace('.',',')+' га';
    if(lost)local.push('Потеря с 2001 г. · '+area(lost));
    if(planted)local.push('Посадки* · '+area(planted));
  }else local.push('Мало данных о суше');
  return {name:key.names[c],kind,summary:summary.join('\n'),local:local.join('\n')};
}
export function forestInspector($,big,view,mapData,redraw,travel,origin){
  const dialog=$('map-dialog'),button=$('forest-inspect'),modes=$('forest-modes'),info=$('forest-info');
  const legend=$('forest-key'),state=$('forest-status'),cursor=$('forest-cursor'),circle=$('forest-radius');
  const title=$('map-title'),standard=title.textContent,desc=title.nextElementSibling,help=desc.textContent;
  const map=document.createElement('canvas');
  let mode=-1,current=-1,point,locked=false,last,seq=0;
  let photo=-1,lastPhoto=3,compare=false,split=.5,scene=null;
  const unit=$('forest-unit'),essay=$('forest-essay'),count=blocks.stands.length;
  const ha=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:1});
  let selected=0,outline=null,priorView=null;
  function standId(){
    const {width,height,x:x0}=survey;
    if(!point||!ids)return 0;
    const i=Math.round((point.x-x0)/step),j=Math.round((point.z-z0)/step);
    return i<0||j<0||i>=width||j>=height?0:ids[j*width+i];
  }
  function clearStand(restore=false){
    selected=0;outline=null;essay.hidden=true;last=undefined;
    if(restore&&priorView)Object.assign(view,priorView);
    priorView=null;unit.setAttribute('aria-pressed','false');
  }
  function showStand(id,keepPoint=false){
    const x0=survey.x;
    const s=blocks.stands[id-1],t=mapData();
    if(!s||!t||mode<0)return;
    if(!priorView)priorView={cx:view.cx,cz:view.cz,scale:view.scale};
    if(!keepPoint)point={x:x0+step*s.center[0],z:z0+step*s.center[1]};
    selected=id;locked=true;last=undefined;
    const [left,top,w,h]=s.box;
    view.cx=x0+step*(left+(w-1)/2);
    view.cz=z0+step*(top+(h-1)/2);
    view.scale=Math.min(160,Math.max(1,Math.min((t.width-55)/(w*step),(t.height-135)/(h*step))/t.fit));
    outline=new Path2D();
    for(const ring of s.rings){
      outline.moveTo(x0+ring[0]*step,z0+ring[1]*step);
      for(let i=2;i<ring.length;i+=2)outline.lineTo(x0+ring[i]*step,z0+ring[i+1]*step);
      outline.closePath();
    }
    unit.setAttribute('aria-pressed','true');
    $('forest-stats').textContent='№ '+s.id+'  ·  '+ha(s.ha)+' га  ·  кроны '+s.closure+' %\nМедиана высоты '+s.median+' м';
    $('forest-note').textContent=notes[id-1];
    $('forest-atlas').href=$('forest-method').href.split('#')[0]+'#forest='+id;
    essay.hidden=false;info.scrollTop=0;
    redraw();
  }
  function turn(delta){
    const k=standId();
    if(!delta&&selected){clearStand(true);redraw();return}
    showStand(k?(k-1+delta+count)%count+1:delta<0?count:1,!delta&&k>0);
  }
  $('forest-prev').onclick=()=>turn(-1);
  $('forest-next').onclick=()=>turn(1);
  unit.onclick=()=>turn(0);
  const scenes=$('forest-scenes'),divider=$('forest-divider'),stamp=$('forest-stamp');
  function sceneButton(label,action){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.addEventListener('click',action);scenes.appendChild(b);
    return b;
  }
  const dateButtons=shots.map(({date},n)=>sceneButton(date,()=>chooseDate(n)));
  const comparison=sceneButton('Сравнить ↔',toggleComparison);
  function chooseDate(n){
    lastPhoto=n;photo=photo===n&&!compare?-1:n;
    showReference();
  }
  function toggleComparison(){
    compare=!compare;
    photo=compare?lastPhoto:-1;
    showReference();
  }
  function setSplit(v){
    split=Math.min(.97,Math.max(.03,v));
    divider.style.left=(100*split)+'%';
    divider.setAttribute('aria-valuenow',String(Math.round(split*100)));
  }
  function showReference(){
    dateButtons.forEach((el,i)=>el.setAttribute('aria-pressed',String(photo===i)));
    modesUI.forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i&&(photo<0||compare))));
    comparison.setAttribute('aria-pressed',String(compare));
    divider.hidden=!compare;stamp.hidden=photo<0;setSplit(split);
    if(photo<0){scene=null;redraw();return}
    const ref=shots[photo];
    const caption='Sentinel-2 · '+ref.date+(ref.red?' · снег, красный канал':' · видимые каналы')+' · 10 м';
    const ready=()=>{stamp.textContent=caption+(compare?'   ◂   ▸   '+key.modes[mode]:' · сведения справа относятся к модели');redraw()};
    if(scene?.dataId===photo&&scene.complete&&scene.naturalWidth){ready();return}
    stamp.textContent='Открываю снимок…';
    const image=new Image();
    image.dataId=photo;
    image.onload=()=>{if(scene===image)ready()};
    image.onerror=()=>{if(scene===image)stamp.textContent='Снимок не прочитан'};
    scene=image;
    const west=image.west=new Image();
    west.onload=()=>{if(scene===image)redraw()};
    west.onerror=image.onerror;
    west.src=westScenes[photo].image;
    image.src=ref.image;
  }
  function slide(e){
    const r=big.getBoundingClientRect();setSplit((e.clientX-r.left)/r.width);redraw();
  }
  divider.onpointerdown=e=>{divider.setPointerCapture(e.pointerId);slide(e)};
  divider.onpointermove=e=>{if(divider.hasPointerCapture(e.pointerId))slide(e)};
  function surveyKey(e){
    if(!e.repeat){
      if(e.code==='Space'){toggleComparison();return true}
      if(/^Digit[1-4]$/.test(e.code)){select(Number(e.code[5])-1);return true}
      if(/^Digit[5-8]$/.test(e.code)){chooseDate(Number(e.code[5])-5);return true}
    }
    if(compare&&e.target===divider&&['ArrowLeft','ArrowRight'].includes(e.code)){
      setSplit(split+(e.code==='ArrowLeft'?-.025:.025));redraw();return true;
    }
    if(['ArrowLeft','ArrowRight'].includes(e.code)){
      if(!e.repeat)turn(e.code==='ArrowLeft'?-1:1);
      return true;
    }
    return false;
  }
  const modesUI=key.modes.map((label,n)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;
    b.addEventListener('click',()=>select(n));
    modes.appendChild(b);
    return b;
  });
  function render(){
    if(current===mode||mode<0||!rgba)return;
    const ctx=map.getContext('2d');
    if(map.width!==width){map.width=width;map.height=height}
    const buffer=ctx.createImageData(width,height),out=new Uint32Array(buffer.data.buffer);
    for(let i=0,j=0;i<out.length;i++,j+=4)out[i]=color(mode,rgba[j],rgba[j+1],rgba[j+2]);
    ctx.putImageData(buffer,0,0);
    current=mode;
  }
  function draw(ctx,zoom){
    if(mode<0||current!==mode)return;
    ctx.save();
    ctx.imageSmoothingEnabled=zoom*step<4;
    ctx.globalAlpha=.91;
    ctx.drawImage(map,x0-step/2,z0-step/2,width*step,height*step);
    if(photo>=0&&scene?.complete&&scene.naturalWidth){
      if(compare){
        const transform=ctx.getTransform();
        ctx.resetTransform();ctx.beginPath();ctx.rect(0,0,ctx.canvas.width*split,ctx.canvas.height);
        ctx.clip();ctx.setTransform(transform);
      }
      ctx.imageSmoothingEnabled=true;ctx.globalAlpha=1;
      ctx.drawImage(scene,survey.x-step/2,z0-step/2,survey.width*step,survey.height*step);
      if(scene.west.complete&&scene.west.naturalWidth)
        ctx.drawImage(scene.west,x0-step/2,z0-step/2,western.width*step,western.height*step);
    }
    ctx.restore();
    if(outline){
      ctx.save();ctx.lineJoin='round';
      ctx.strokeStyle='#192b21';ctx.lineWidth=3.6/zoom;ctx.stroke(outline);
      ctx.strokeStyle='#ffd46d';ctx.lineWidth=1.8/zoom;ctx.stroke(outline);
      ctx.restore();
    }
  }
  function read(){
    const t=mapData();
    if(mode<0||!t||!point)return;
    const {x,z}=point;
    const sx=(x-t.x(0))*t.zoom,sy=(z-t.z(0))*t.zoom;
    const visible=sx>=0&&sy>=0&&sx<=t.width&&sy<=t.height;
    cursor.hidden=!visible;circle.hidden=!visible||t.zoom<.095;
    if(visible){
      cursor.style.left=circle.style.left=sx+'px';
      cursor.style.top=circle.style.top=sy+'px';
      circle.style.width=circle.style.height=200*t.zoom+'px';
    }
    const value=x+','+z+','+locked+','+selected+','+Boolean(ids);
    if(value===last)return;
    const p=profile(x,z);
    if(!p)return;
    last=value;
    const k=standId();
    unit.textContent=selected?'Убрать контур № '+selected:k?'Массив '+k+' · '+ha(blocks.stands[k-1].ha)+' га':'Массивы · '+count;
    const lon=(origin[0]+x/origin[2]).toFixed(5),lat=(origin[1]-z/origin[3]).toFixed(5);
    $('forest-name').textContent=p.name;
    $('forest-type').textContent=p.kind;
    $('forest-facts').textContent=p.summary;
    $('forest-local').textContent=p.local;
    $('forest-coords').textContent=lat+'° N   '+lon+'° E';
    $('forest-ya').href='https://yandex.ru/maps/?ll='+lon+'%2C'+lat+'&z=16&l=sat';
    $('forest-go').href='https://www.google.com/maps/@'+lat+','+lon+',1170m/data=!3m1!1e3?hl=ru';
    state.textContent=locked?'Выбрано · снять отметку':'Щёлкните, чтобы закрепить';
    state.disabled=!locked;
    $('forest-fly').disabled=false;
    cursor.classList.toggle('picked',locked);
  }
  function aim(e,lock){
    const t=mapData();
    if(mode<0||!t||(!lock&&locked))return;
    const box=big.getBoundingClientRect();
    const x=t.x(e.clientX-box.left),z=t.z(e.clientY-box.top);
    if(x<x0||z<z0||x>x0+(width-1)*step||z>z0+(height-1)*step)return;
    locked=lock;
    point={x,z};
    if(lock&&selected&&selected!==standId()){clearStand();redraw()}
    read();
  }
  function select(m){
    const was=mode>=0,on=m>=0;
    mode=m;const job=++seq;
    view.inspect=on?draw:null;
    dialog.classList.toggle('woodland',on);
    modes.hidden=scenes.hidden=info.hidden=!on;button.setAttribute('aria-pressed',String(on));
    button.textContent=on?'К местам · L':'Лес · L';
    title.textContent=on?'Леса Чусового':standard;
    desc.textContent=on?'Наведите курсор на участок. Щелчок закрепит точку, колесо изменит масштаб.':help;
    if(!on){
      scene=null;photo=-1;compare=false;
      cursor.hidden=circle.hidden=stamp.hidden=divider.hidden=true;
      current=-1;map.width=map.height=0;
      redraw();return;
    }
    if(!compare)photo=-1;
    showReference();
    legend.replaceChildren();
    for(const [i,label] of key.legends[m]){
      const line=document.createElement('span');
      line.style.setProperty('--sample','#'+palettes[m][i]);
      line.textContent=label;
      legend.appendChild(line);
    }
    $('forest-meaning').textContent=key.explain[m];
    if(!was){
      if(!point){point={x:view.cx,z:view.cz};locked=false;}
      last=undefined;
      state.textContent='Загружаю лесной слой…';state.disabled=true;
      redraw();
    }
    return Promise.all([loadSurvey(),loadIds()]).then(()=>{
      if(job!==seq)return;
      render();redraw();read();return true;
    }).catch(err=>{console.error(err);state.textContent='Лесной слой недоступен';});
  }
  const toggle=()=>select(mode<0?0:-1);
  button.addEventListener('click',toggle);
  state.addEventListener('click',()=>{locked=false;clearStand();redraw()});
  async function visit(id){
    if(await select(0))showStand(Number.isInteger(id)&&id>0&&id<=count?id:1);
  }
  $('forest-fly').addEventListener('click',()=>{if(point)travel(point.x,point.z)});
  return {toggle,read,aim,visit,key:surveyKey,get active(){return mode>=0}};
}

