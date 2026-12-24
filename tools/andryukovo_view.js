import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {andryukovo,survey as h} from '../src/andryukovo_house.js';
const el=id=>document.getElementById(id);
const vec=(...p)=>new T.Vector3(...p);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,220);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
el('stage').append(renderer.domElement);
let seed=90217;
function rnd(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
function woodTexture(){
  const cv=document.createElement('canvas'),w=cv.width=1024,n=cv.height=512;
  const g=cv.getContext('2d'),img=g.createImageData(w,n),px=img.data;
  const noise=Float32Array.from({length:256*512},()=>rnd()-.5);
  function sample(x,y){
    const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v;
    const at=(p,q)=>noise[(p&255)+(q&511)*256];
    return (at(u,v)*(1-a)+at(u+1,v)*a)*(1-b)+(at(u,v+1)*(1-a)+at(u+1,v+1)*a)*b;
  }
  const knots=Array.from({length:14},()=>[rnd()*w,rnd()*n,5+rnd()*10]);
  for(let j=0;j<n;j++)for(let i=0;i<w;i++){
    let y=j+sample(i/128,j/64)*4+1.41*Math.sin(2*Math.PI*i/w);
    let stain=0;
    for(const [x,z,r]of knots){
      const dx=(i-x)*.47,dy=j-z;if(Math.abs(dx)>r*3||Math.abs(dy)>r*2.6)continue;
      const t=Math.hypot(dx,dy)/r;
      y-=dy*Math.exp(-t*t)*.69;
      stain+=Math.max(0,1-t/1.64)*(Math.sin(12*t)*24+(t<.46?-42:0));
    }
    const vein=sample(i/64,y*.51);
    let q=228+sample(i/128,y/13)*32+sample(i/32,y/3)*26+sample(i/8,y)*18+
      vein*25+stain+(rnd()-.5)*18-21*Math.pow(Math.abs(Math.sin(y*.69+vein*2+sample(i/128,y/16)*5)),14);
    let k=4*(j*w+i);
    px[k]=q+3;px[k+1]=q;px[k+2]=q-3;px[k+3]=255;
  }
  g.putImageData(img,0,0);
  for(let i=0;i<700;i++){
    const x=rnd()*w,y=rnd()*n,L=rnd()*123;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+L*.65,y+rnd()*1.4,x+L,y+rnd()*1.5);
    g.lineWidth=.34+rnd()*.68;g.strokeStyle=rnd()<.67?'#30181244':'#fff8dd77';g.stroke();
  }
  const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
const wood=woodTexture(),all=new T.Group(),display=new T.Group();
all.name='Андрюково • Дом у развилки';scene.add(all,display);
const materials={
  wood:new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.009,roughness:.88}),
  glass:new T.MeshStandardMaterial({roughness:.2,metalness:.12,emissive:0x13202a}),
  plaster:new T.MeshStandardMaterial({roughness:.83}),
  iron:new T.MeshStandardMaterial({roughness:.71,metalness:.08})
};
for(const k in materials)Object.assign(materials[k],{name:k,side:T.DoubleSide,vertexColors:true});
// Sample real wood from the unoccluded areas of the SW photograph. The
// grain belongs to individual surfaces and follows the local slope / plank.
const photo=new T.TextureLoader().load(el('swphoto').src,()=>redraw());
photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=12;
const texKinds=['vertical','barn','horizontal','roof'];
for(const k of texKinds)materials[k]=new T.MeshStandardMaterial({name:k,map:photo,vertexColors:true,roughness:.93,side:T.DoubleSide});
function sourceUV(s,a,b,c,uv,t){
  const dx=Math.abs(a[0]-b[0])+Math.abs(a[0]-c[0]),dz=Math.abs(a[2]-b[2])+Math.abs(a[2]-c[2]);
  const xa=dx>dz?0:2,u=([x,y,z])=>xa===0?x:-z;
  const at=([x,y])=>[x/3669,1-y/2752];
  if(s==='roof'){
    const samples=[[2127,579,2113,765],[2480,610,2548,755],[1836,556,1741,763],[2093,552,2077,792],[2266,589,2272,777],[2349,569,2398,778],[2540,636,2600,777],[2007,561,1988,766],[2232,598,2241,766]];
    const [x,y,v,w]=samples[Math.min(8,Math.floor(uv[0][0]))];
    return [uv.map(([p,q])=>at([v+(x-v)*q+(p%1-.5)*41,w+(y-w)*q])),t];
  }
  const [A,B,C]=[a,b,c].map(u),key=Math.round(Math.min(A,B,C)*130);
  const k=Math.abs(key*31+17),wood=[ [1322,1123,1296,1434],[1229,1104,1201,1304],[1828,1078,1813,1348],[1887,1091,1872,1355],[2819,1038,2835,1515],[2864,1093,2880,1524],[2909,1057,2927,1528],[764,1120,729,1370],[834,1105,790,1402],[707,1136,685,1393],[1372,1122,1352,1360],[1397,1097,1382,1356] ];
  if(s==='horizontal'){
    const lo=Math.min(a[1],b[1],c[1]),hi=Math.max(a[1],b[1],c[1]);
    // Keep individual courses horizontal. Their visible faces follow the
    // long axis of the boards, even where they end at window openings.
    const hue=[.74,.49,.61,.48,.67,.4,.71,.57,.48][Math.floor(lo*19)%9];
    return [uv,new T.Color('#75584b').multiplyScalar(hue)];
  }
  const [x,y,v,w]=wood[k%(wood.length)],mn=Math.min(A,B,C),mx=Math.max(A,B,C);
  const fac=s==='barn'?.88:1.24;
  return [[a,b,c].map(p=>{
    const l=(u(p)-mn)/Math.max(.012,mx-mn)-.5,dy=T.MathUtils.clamp((s==='barn'?p[1]/3.19:(p[1]-2.43)/2.38),0,1);
    return at([v+(x-v)*dy+l*35,w+(y-w)*dy]);
  }),new T.Color(fac,fac*1.13,fac*1.18)];
}

materials.horizontal.map=wood;
materials.horizontal.bumpMap=wood;materials.horizontal.bumpScale=.016;
// Pane-by-pane variation in the reflected light and the folds of the net curtains.
function windowTexture(){
  const cv=document.createElement('canvas');cv.width=512;cv.height=768;
  const g=cv.getContext('2d');
  const grad=g.createLinearGradient(0,0,40,768);
  grad.addColorStop(0,'#8a99ab');grad.addColorStop(.31,'#69778a');grad.addColorStop(.6,'#455268');grad.addColorStop(1,'#65716b');
  g.fillStyle=grad;g.fillRect(0,0,512,768);
  for(let x=0;x<512;x++) {
    g.fillStyle='rgba(228,223,202,'+(.12+.09*Math.sin(x*.108)+.07*Math.sin(x*.053))+')';
    g.fillRect(x,0,1,768);
  }
  for(let i=0;i<4800;i++){g.fillStyle=rnd()<.5?'#1f292c15':'#c4bec025';g.fillRect(rnd()*512,rnd()*768,rnd()*5,rnd()*5)}
  for(const x of [0,485]){g.fillStyle='#26293142';g.fillRect(x,0,27,768)}
  for(const x of [36,122,326]){g.fillStyle='#fffce32e';g.fillRect(x,0,2,754)}
  g.fillStyle='#f4f4e414';g.beginPath();g.moveTo(0,0);g.lineTo(362,0);g.lineTo(82,768);g.lineTo(0,768);g.fill();
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex;
}
materials.glass.map=windowTexture();materials.glass.roughness=.48;
const layers=new Map();
function buildModel(){
  const buckets=new Map();
  andryukovo((name,s,a,b,c,t,uv)=>{
    if(s==='glass'){
      const front=Math.abs(a[2])<.5;
      const row=a[1]>2.4?2.704:.248;
      const axes=row<1?h.front.slice(2):front?h.front:h.side;
      const us=([x,y,z])=>front?x:-z;
      const center=axes.reduce((v,x)=>Math.abs(x-us(a))<Math.abs(v-us(a))?x:v);
      uv=[a,b,c].map(pt=>[.5+(us(pt)-center)/.83,(pt[1]-row)/1.33]);
      t=new T.Color().setScalar(row<1?.35:[.64,.49,.72,.87][axes.indexOf(center)]);
    }
    if(texKinds.includes(s))[uv,t]=sourceUV(s,a,b,c,uv,t);
    const key=name+':'+s;
    if(!buckets.has(key))buckets.set(key,{name,s,p:[],colors:[],uv:[]});
    const v=buckets.get(key);
    for(const [j,pt]of [a,b,c].entries()){
      const [x,y,z]=pt;
      const eave=s==='horizontal'&&y>2.23?.67:s==='vertical'?(1-.55*Math.max(0,Math.min(1,(y-4.05)*2))):1;
      const shadow=s==='glass'?1-.17*Math.cos(y*1.5):eave*(.78+.22*Math.min(1,Math.max(.06,y/.54)));
      v.p.push(...pt);v.colors.push(t.r*shadow,t.g*shadow,t.b*shadow);v.uv.push(...(uv?.[j]??[0,0]));
    }
  });
  for(const {name,s,p,colors,uv}of buckets.values()){
    const g=new T.BufferGeometry();
    for(const [key,array,n]of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,n));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,materials[s]);mesh.castShadow=mesh.receiveShadow=true;mesh.name=name+' · '+s;
    if(!layers.has(name)){const layer=new T.Group();layer.name=name;layers.set(name,layer);all.add(layer)}
    layers.get(name).add(mesh);
  }
}
buildModel();
function plinth(){
  const soil=el('grass');soil.width=1536;soil.height=864;
  const g=soil.getContext('2d');g.fillStyle='#a8a772';g.fillRect(0,0,1536,864);
  const point=(x,z)=>[(x+13)*1536/25,(z+10.43)*864/14];
  function wash(x,z,r,col){
    const [a,b]=point(x,z),grad=g.createRadialGradient(a,b,0,a,b,r*62);
    grad.addColorStop(0,col);grad.addColorStop(1,'#80804000');
    g.fillStyle=grad;g.fillRect(a-r*63,b-r*63,r*126,r*126);
  }
  for(let i=0;i<530;i++)wash(rnd()*25-13,rnd()*14-10.43,.34+rnd()*1.8,['#58643670','#d1bf8677','#80884288'][i%3]);
  for(let i=0;i<36;i++){
    const t=i/35;wash(.87+t*t*1.04,t*3.67,.67+rnd()*.26,'#d0b48b88');
    wash(-6.29+t*.67,t*4.2-.46,1.43,'#bd9e76aa');
  }
  for(let i=0;i<128000;i++){
    g.fillStyle=['#3b391e24','#faedbd36','#7b6d4539','#ffffcc30'][i%4];
    g.fillRect(rnd()*1536,rnd()*864,.8+rnd()*3,.65+rnd()*2.2);
  }
  g.shadowColor='#34230dd0';g.shadowBlur=28;g.fillStyle='#4b492d';
  for(const [x,z,w,d]of [[0,-h.depth+.01,h.width,h.depth-.01],[-10.84,-7.11,10.84,6.65]]){
    const [a,b]=point(x,z);g.fillRect(a,b,w*1536/25,d*864/14);
  }
  const map=new T.CanvasTexture(soil);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const ground=new T.Mesh(new T.PlaneGeometry(25,14),new T.MeshStandardMaterial({map,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.set(-.5,.014,-3.43);ground.receiveShadow=true;display.add(ground);
  const board=(x,y,z,w,h,d,k)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:k,roughness:.9}));
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;display.add(m);return m;
  };
  board(-.5,-.129,-3.43,25,.277,14,0x786247);
  board(-.5,-.309,-3.43,25.015,.092,14.015,0x44392d);
  board(-.5,-.428,-3.43,24.69,.16,13.69,0x523e2b);
  const pos=[],col=[];
  function blade(x,z,l,r,a,k,tilt){
    const c=Math.cos(a),s=Math.sin(a),v=new T.Color(k);
    pos.push(x-c*r,.012,z-s*r,x+c*r,.012,z+s*r,x+s*tilt,l,z-c*tilt);
    for(let m of [.45,.68,1.33])col.push(v.r*m,v.g*m,v.b*m);
  }
  for(let i=0;i<2600;i++){
    const x=rnd()*24.8-12.91,z=rnd()*13.82-10.34;
    if(z<.19&&z>-h.depth-.25&&x>-11&&x<9.75)continue;
    if(z>0&&(Math.abs(x-.87-(z/3.67)**2)<.77||Math.abs(x+6.29-z*.16)<1.27))continue;
    const height=(.044+.143*rnd())*(z<.57?1.85:.95);
    for(let j=0;j<10;j++)blade(x+rnd()*.1,z+rnd()*.1,height*(1+rnd()*.86),.012+rnd()*.013,rnd()*6.28,[0x66723c,0x97a14e,0xafa355,0x77763b,0x879348][i%5],height*rnd());
  }
  const bg=new T.BufferGeometry();
  bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setAttribute('color',new T.Float32BufferAttribute(col,3));
  bg.computeVertexNormals();
  const grass=new T.Mesh(bg,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));grass.receiveShadow=true;display.add(grass);
  // The pointed pales in the family print leave a gap for the front path.
  for(const [a,b]of [[-3.86,.04],[2.51,8.97]]){
    for(const y of [.33,.79])board((a+b)/2,y,2.18,b-a,.083,.072,0x60452f);
    for(let i=0;i<=Math.ceil((b-a)/2.3);i++){
      const x=a+(b-a)*i/Math.ceil((b-a)/2.3);
      board(x,.562,2.145,.132,1.11,.144,0x725438);
    }
    for(let x=a+.109;x<b-.06;x+=.142){
      const y=.967+rnd()*.071;
      board(x,y/2,2.246,.082,y-.089,.047,[0x866848,0x9c7951,0x75543d,0x977150][Math.floor(rnd()*4)]).rotation.z=(rnd()-.5)*.042;
    }
  }
}
plinth();
const sky=new T.HemisphereLight(0xfffaf0,0xdedbcf,1.97);scene.add(sky);
const sun=new T.DirectionalLight(0xffedce,2.26);
sun.position.set(12,18,13);sun.target.position.set(-.46,1.1,-3.35);scene.add(sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:13,bottom:-12,near:.5,far:58});
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.012;sun.shadow.radius=2;
const bounce=new T.DirectionalLight(0xd9edff,.78);bounce.position.set(-7,8,-10);scene.add(bounce);
const ctrl=new OrbitControls(camera,renderer.domElement);
ctrl.minDistance=1.6;ctrl.maxDistance=82;ctrl.maxPolarAngle=Math.PI*.508;ctrl.zoomToCursor=true;
ctrl.enableDamping=true;ctrl.dampingFactor=.128;ctrl.rotateSpeed=.68;ctrl.screenSpacePanning=true;
const views={
 home:[[.48,2.61,-3.24],[.47,.159,1],29.53,15.35,32],
 sw:[[4.88,3.75,-.37],[.19,-.095,1],14.2,10.04,41],
 se:[[9,3.81,-h.depth/2],[1,-.142,0],13,9.96,41],
 end:[[-1.82,2.04,-3.87],[-1,.291,.723],30.67,18.88,34],
 upper:[[3.17,3.42,-h.depth/2+.21],[0,1,.197],15.05,12.03,27],
 lower:[[-.39,1.48,-h.depth/2+.18],[0,1,.204],23.61,11.18,28],
 porch:[[h.door,1.49,.317],[-.596,-.006,1],2.75,3.35,31],
 detail:[[1.927,3.3,.075],[.412,.095,1],4.39,3.81,36],
};
const notes={
 home:['Дом у развилки','Три ската. Фронтон обращён к сараю.'],
 sw:['Юго-запад · 216°','Вход с улицы и первая фотография 2017 года.'],
 se:['Юго-восток · 126°','Торец со стороны развилки и вторая фотография.'],
 end:['Со стороны сарая','Фронтон над пониженной кровлей сарая.'],
 upper:['Верхний этаж','Из сеней налево в сарай, направо к печи.'],
 lower:['Первый этаж','От входа налево в чулан, направо в небольшую комнату.'],
 porch:['Крыльцо','Двустворчатая дверь и фигурные опоры козырька.'],
 detail:['Наличники и козырёк','Завитки, точёные детали и резной край над входом.']
};
const labels={
 upper:[['Сени',2.56,3.31,-5.25],['Печь и полати',5.35,4.41,-h.depth+1],['≈ 15 м²',7.956,2.85,-6.01],['≈ 20 м²',7.11,2.85,-2.03],['≈ 12 м²',3.146,2.95,-1.91],['Туалет',.915,3.71,-h.depth+.759],['В сарай',-1.328,3.35,-5.375]],
 lower:[['Вход',1.05,.48,.85],['Чулан',-.682,1.344,-1.719],['≈ 10 м²',4.024,.673,-1.38],['Лестница',.874,2.032,-3.89],['Возможно, хлев',-8.58,1.65,-5.237],['Сарай',-5.527,1.012,-2.144],['Планировка неизвестна',5.987,1.11,-5.55]]};
let mode='home',pins=[],dirty=3;
const shapeList=[];
layers.get('Крыша дома').traverse(o=>{
  if(!o.isMesh)return;
  const pos=o.geometry.attributes.position;
  shapeList.push([pos,pos.array.slice()]);
});
function roofState(){
  const sag=el('sag').checked;
  for(const [pos,org]of shapeList){
    for(let j=0;j<pos.count;j++){
      const x=org[3*j],y=org[3*j+1];
      const u=Math.max(0,1-(x+.285)/5.16);
      const dy=u*(.067+.49*Math.min(1,Math.max(0,(y-h.eaves)/(h.ridge-h.eaves))));
      pos.setY(j,y-(sag?dy:0));
    }
    pos.needsUpdate=true;
  }
  el('roofLabel').textContent=sag?'Крыша в 2017 году':'Прямой конёк';
  redraw();
}
el('sag').onchange=roofState;
function redraw(){dirty=4}
ctrl.addEventListener('change',redraw);
function fit(v){
  const [target,direction,w,height,fov]=views[v],ratio=camera.aspect;
  const go=vec(...target),dir=vec(...direction).normalize();
  camera.fov=fov;
  const distance=(.5/Math.tan(fov*Math.PI/360))*Math.max(height,w/ratio)*(innerWidth<710?1.067:1.037);
  camera.position.copy(dir.multiplyScalar(distance)).add(go);
  ctrl.target.copy(go);
  ctrl.enableDamping=false;ctrl.update();ctrl.enableDamping=true;
  camera.updateProjectionMatrix();redraw();
}
function change(v){
  mode=v;
  const cut=v==='upper'||v==='lower';
  document.body.dataset.view=v;
  el('notes').textContent=notes[v][1];el('caption').textContent=notes[v][0];
  el('switch').hidden=cut||v==='detail'||v==='porch';el('baseBtn').hidden=cut;el('labelsBtn').hidden=!cut;
  document.querySelectorAll('[data-cam]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cam===v));
  for(const [name,node]of layers)node.visible=!(cut&&name.startsWith('Крыша'))&&!(v==='lower'&&['Верхний этаж','Верхний пол','Печь и полати'].includes(name));
  el('base').checked=['home','end'].includes(mode);
  display.visible=el('base').checked;
  el('pins').replaceChildren();
  pins=(labels[v]||[]).map(([label,x,y,z])=>{
    const e=document.createElement('span');e.textContent=label;el('pins').append(e);return [e,vec(x,y,z)];
  });
  fit(v);
}
const angleForCompass=()=>ctrl.getAzimuthalAngle()*180/Math.PI-36;
function render(){
  camera.updateMatrixWorld();
  el('arrow').style.transform='rotate('+angleForCompass()+'deg)';
  for(const [e,p]of pins){
    const q=p.clone().project(camera);
    e.hidden=q.z>=1||!el('labels').checked;
    e.style.left=50*(1+q.x)+'%';e.style.top=50*(1-q.y)+'%';
  }
  renderer.render(scene,camera);
}
function loop(){
  requestAnimationFrame(loop);
  ctrl.update();
  if(dirty>0){dirty--;render()}
}
function resize(){
  const {clientWidth:w,clientHeight:t}=el('stage');
  renderer.setSize(w,t);camera.aspect=w/t;fit(mode);
}
el('base').onchange=()=>{display.visible=el('base').checked;redraw()};
el('labels').onchange=redraw;
el('reset').onclick=()=>fit(mode);
el('more').onclick=()=>{ctrl.dollyIn(.78);ctrl.update();redraw()};
el('less').onclick=()=>{ctrl.dollyOut(.78);ctrl.update();redraw()};
document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>change(b.dataset.cam));
// The two poses were fitted to the window trim, eaves and chimney. Compare
// only visible features. The foreground hides the lower wall in both shots.
el('supportSource').src=el('oldPhoto').src;
function comparisons(){
  if(el('cmp0').width===1600)return;
  const original=[...layers].map(([k,l])=>[k,l.visible]),plot=display.visible;
  const prior=el('sag').checked,oldSize=renderer.getSize(new T.Vector2()),pixel=renderer.getPixelRatio();
  el('sag').checked=true;roofState();
  display.visible=false;
  for(const node of layers.values())node.visible=true;
  renderer.setPixelRatio(1);renderer.setSize(1600,1200,false);
  const cam=new T.PerspectiveCamera(2*Math.atan(.375/.811)*180/Math.PI,4/3,.05,150);
  for(const [i,[x,y,z,t,a,o]] of [[7.054,2.463,10.678,.067,.189,.004],[h.width+7.791,2.26,-2.847,.136,Math.PI/2-.038,.014]].entries()){
    cam.position.set(x,y,z);cam.rotation.set(t,a,o,'YXZ');
    renderer.render(scene,cam);
    const c=el('cmp'+i);c.width=1600;c.height=1200;
    c.getContext('2d').drawImage(renderer.domElement,0,0);
  }
  // Approximate the archive viewpoint. The print shows the exposed right
  // support, while the near one is obscured by the people in front.
  const support=el('supportModel'),focus=vec(h.door+.289,2.269,.44);
  cam.fov=16.65;cam.updateProjectionMatrix();
  cam.position.copy(focus).addScaledVector(vec(-.941,-.064,1).normalize(),5.27);
  cam.up.set(0,1,0);cam.lookAt(focus);
  renderer.render(scene,cam);
  support.width=1600;support.height=1200;
  support.getContext('2d').drawImage(renderer.domElement,0,0);
  renderer.setPixelRatio(pixel);renderer.setSize(oldSize.x,oldSize.y);
  el('sag').checked=prior;roofState();
  for(const [key,vis]of original)layers.get(key).visible=vis;
  display.visible=plot;render();
}
el('sources').onclick=()=>{
  comparisons();
  const dialog=el('sourcesDialog');dialog.showModal();
  dialog.scrollTop=mode==='porch'?el('supportPair').offsetTop-18:0;
};
el('facts').onclick=()=>el('factsDialog').showModal();
for(const s of document.querySelectorAll('.wipe'))s.oninput=()=>s.previousElementSibling.style.setProperty('--amount',s.value+'%');
for(const btn of document.querySelectorAll('[data-exit]'))btn.onclick=()=>btn.closest('dialog').close();
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const v=Object.keys(views)[+e.key-1];if(v)change(v);if(e.key==='0')fit(mode)});
el('save').onclick=async()=>{
  const link=document.createElement('a');
  const data=await new GLTFExporter().parseAsync(all,{binary:true,onlyVisible:false,maxTextureSize:4096});
  link.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
  link.download='Андрюково — дом и сарай.glb';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
resize();change('home');loop();
window.inspection={change,render,renderer,all,camera,ctrl,fit};
