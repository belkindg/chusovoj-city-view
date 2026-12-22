import * as THREE from 'three';
import samples from './swatches.json';
import {plantskins} from './botany.js';
import {random,PI,TAU} from './forms.js';
const two=THREE.DoubleSide;
function canvas(size,paint){
 const a=document.createElement('canvas');a.width=a.height=size;
 const c=a.getContext('2d');paint(c,size);
 const t=new THREE.CanvasTexture(a);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=6;t.colorSpace=THREE.SRGBColorSpace;return t;
}
const draw=(g,pts,tone,w=1,fill=false)=>{
 g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);
 if(fill){g.closePath();g.fillStyle=tone;g.fill()}else{g.strokeStyle=tone;g.lineWidth=w;g.stroke()}
};
function grain(g,n,rand,center,amount){
 const a=g.createImageData(n,n),p=a.data;
 for(let i=0;i<p.length;i+=4){
  const v=center+rand(-amount,amount);p[i]=p[i+1]=p[i+2]=v;p[i+3]=255;
 }
 g.putImageData(a,0,0);
}
function twig(g,n,r,style){
 g.save();g.lineCap='round';
 function leaf(x,y,len,w,ang,t){
  g.save();g.translate(x,y);g.rotate(ang);g.scale(w,len);
  const grad=g.createLinearGradient(-.54,-.28,.52,-.77);
  grad.addColorStop(0,'#999995');grad.addColorStop(.47,'#deded1');grad.addColorStop(.51,'#aeafa4');grad.addColorStop(1,'white');
  g.globalAlpha=t;g.beginPath();
  g.moveTo(0,0);g.bezierCurveTo(-.46,-.08,-.8,-.52,0,-1);
  g.bezierCurveTo(.61,-.53,.63,-.14,0,0);g.fillStyle=grad;g.fill();
  draw(g,[[0,-.015],[0,-.91]],'#f4f1c5',.019);
  for(let i=1;i<=5;i++){
   const k=i*.13;draw(g,[[-.33*Math.sin(.12+PI*k),-k-.18],[0,-k],[.34*Math.sin(.18+PI*k),-k-.18]],'#eeeecb7a',.011);
  }
  g.restore()
 }
 if(style==='heart'){
  const c=(u,v)=>[u*n,v*n],grad=g.createLinearGradient(0,0,n,n);grad.addColorStop(0,'#fff');grad.addColorStop(.47,'#a5aa95');grad.addColorStop(1,'#eaeadd');
  g.beginPath();g.moveTo(...c(.5,.778));
  for(let s of [-1,1]){
   let R=(u,v)=>c(.5+s*u,v);
   g.moveTo(...R(0,.778));g.bezierCurveTo(...R(.22,1.099),...R(.504,.783),...R(.407,.596));
   for(let [a,b]of [[.49,.384],[.29,.378],[.26,.173],[.148,.209],[0,.021]])g.lineTo(...R(a,b));
   g.closePath();g.fillStyle=grad;g.fill();
   for(let [a,b]of [[.319,.79],[.478,.402],[.26,.181],[0,.023]])draw(g,[R(0,.778),R(a,b)],'#f9ebbc77',1.5)
  }
  g.restore();return
 }
 if(style==='single'){leaf(.5*n,.995*n,.991*n,.95*n,.01,1);g.restore();return}
 if(style==='grass'){
  for(let i=0;i<38;i++){
   const x=r(.03,.97)*n,y=n,l=r(.18,.99)*n,w=r(1.6,4.1),u=r(-.21,.21)*n;
   const k=r(148,255)|0;draw(g,[[x-w,y],[x+u*.28-w,y-l*.62],[x+u,y-l],[x+u*.28+w*.22,y-l*.62],[x+w,y]],'rgb('+k+','+k+','+k+')',1,true)
  }
  g.restore();return;
 }
 function branch(x,y,len,a,level){
  const to=(u,t)=>[x+Math.sin(a)*len*t+u*Math.cos(a),y-Math.cos(a)*len*t+u*Math.sin(a)];
  draw(g,[[x,y],to(-len*.018,.48),to(0,1)],'#847044',level?2.6:1.45);
  for(let i=0;i<(level?7:6);i++){
   const f=.135+i*(level?.115:.132),p=to(-len*.013,f),s=(i%2?1:-1);
   if(level)branch(...p,len*r(.25,.47)*(1.19-.53*f),a+s*r(.75,1.26),0);
   else{
    const l=n*r(.116,.21);leaf(...p,l,l*r(.47,.83),a+s*r(.6,1.32),r(.91,1));
   }
  }
  leaf(...to(0,.93),n*.15,n*.095,a,1)
 }
 branch(.5*n,.98*n,.816*n,.025,1);g.restore();
}
function blossom(g,n,r,marigold){
 for(let k=0;k<(marigold?1:49);k++){
  const a=k*2.4,d=Math.sqrt(k)*.061*n;
  const x=n*.5+Math.cos(a)*d,y=n*.5+Math.sin(a)*d;
  const R=marigold?.47*n:r(.067,.11)*n;
  for(let j=0;j<(marigold?4:1);j++){
   const count=marigold?15-j*2:4;
   for(let i=0;i<count;i++){
    const theta=TAU*i/count+j*.31+a,sc=R*(1-.215*j),v=marigold?r(190,255)|0:r(202,255)|0;
    g.save();g.translate(x,y);g.rotate(theta);g.beginPath();
    g.ellipse(0,sc*.53,sc*(marigold?.27:.54),sc*r(.41,.55),0,0,TAU);
    g.fillStyle='rgb('+v+','+v+','+Math.floor(.89*v)+')';g.fill();
    g.strokeStyle='#897c504d';g.lineWidth=.8;g.stroke();g.restore();
   }
  }
  g.fillStyle=marigold?'#f5c442':'#a89c69';g.beginPath();g.arc(x,y,R*.16,0,TAU);g.fill()
 }
}
export function finishes(){
 const r=random(19089),m={};
 function paint(key,map,opts={}){
  m[key]=new THREE.MeshLambertMaterial({vertexColors:true,side:two,map:map||null,...opts});
 }
 function basic(key,map,opts={}){
  m[key]=new THREE.MeshBasicMaterial({vertexColors:true,side:two,map:map||null,...opts})
 }
 paint('plain');
 // Мелкая укатанная отсыпка. В тени остаются видны светлые камешки.
 paint('dust',canvas(768,(g,n)=>{
  const r=random(294166);grain(g,n,r,217,24);
  for(let j=0;j<19734;j++){
   const x=r(0,n),y=r(0,n),size=j<689?r(1.41,4.277):r(.39,1.59);
   const v=r(96,255)|0;
   g.fillStyle='rgba('+v+','+(v-3)+','+(v-9)+','+r(.247,.753)+')';
   g.beginPath();g.ellipse(x,y,size,size*r(.383,.914),r(-1.431,1.413),0,TAU);g.fill();
   if(j<689)draw(g,[[x-size,y+size*.39],[x+.76*size,y+size*.79]],'#53483639',1)
  }
  for(let i=0;i<830;i++){
   let x=r(-90,n),y=r(0,n),l=r(7,96);
   draw(g,[[x,y],[x+.57*l,y+r(-2.71,2.41)],[x+l,y+r(-3,3)]],i%3?'#ffffff18':'#65534217',r(.781,2.142))
  }
 }));
 m.fruitSkin=new THREE.MeshPhongMaterial({vertexColors:true,side:two,shininess:37,specular:0x878666});
 m.darkbottle=new THREE.MeshPhongMaterial({vertexColors:true,side:two,shininess:89,specular:0xcadae0});
 m.enamel=new THREE.MeshPhongMaterial({vertexColors:true,side:two,shininess:23,specular:0x555249,emissive:0x282723});
 paint('plank',canvas(512,(g,n)=>{
  grain(g,n,r,245,13);
  for(let i=0;i<2100;i++){
   const x=r(-154,n),w=r(30,223),y=r(0,n),l=r(.35,1.8);
   const depth=Math.sin(.042*y)*1.62+r(-.6,.6);
   draw(g,[[x,y],[x+.4*w,y+depth],[x+w,y+.8*depth]],r()<.8?'#75513224':'#fff7da85',l)
  }
  for(let j=0;j<14;j++){
   let x=r(0,n),y=r(0,n),s=r(2,6);
   for(let i=1;i<7;i++){
    g.beginPath();g.ellipse(x,y,s*i*2.3,.56*s*i,r(-.04,.04),0,TAU);g.strokeStyle='#6749363b';g.lineWidth=r(.6,1.2);g.stroke();
   }
   g.fillStyle='#67453099';g.beginPath();g.ellipse(x,y,s*1.7,s*.75,0,0,TAU);g.fill()
  }
 }));m.plank.map.repeat.set(.52,1.15);
 // Сосновая шпунтовка в доме. Волокна огибают сучки, паз и торцы
 // выкладываются независимо для каждой короткой планки.
 const pine=canvas(1024,(g,n)=>{
  const R=random(140138);
  grain(g,n,R,244,10);
  const knots=[];
  for(let j=0;j<28;j++){
   const x=R(24,n-28),y=R(24,n-24),b=R(2,11.2);
   knots.push([x,y,b])
  }
  for(let i=-8;i<n+8;i++){
   const pts=[],h=i+R(-.37,.37);
   const f=Math.cos(i*.072);
   const near=knots.filter(k=>Math.abs(k[1]-h)<4*k[2]);
   for(let x=0;x<=n;x+=6){
    let y=h+1.65*Math.sin(.012*x+.035*i)+.63*Math.sin(.023*x+i*.09);
    for(const [kx,ky,b] of near){
     const d=(x-kx)/(5.6*b),v=(h-ky)/b;
     y+=Math.sign(v)*b*1.38*Math.exp(-d*d-v*v*.27)
    }
    pts.push([x,y])
   }
   draw(g,pts,i%3?'rgba(137,72,28,'+R(.028,.138)+')':'#fff8dc77',R(.32,1.16));
   if(f>.9)draw(g,pts,'#80412219',.7)
  }
  for(const [x,y,r] of knots){
   const a=R(-.32,.32);
   g.save();g.translate(x,y);g.rotate(a);g.scale(R(.94,1.58),1);
   let grad=g.createRadialGradient(0,0,0,1,.4,r*1.91);
   grad.addColorStop(0,'#431d09ed');grad.addColorStop(.3,'#55220fd2');
   grad.addColorStop(.57,'#782e0d97');grad.addColorStop(.76,'#aa60273c');grad.addColorStop(1,'#d3995900');
   g.fillStyle=grad;g.fillRect(-3*r,-3*r,6*r,6*r);
   for(let j=0;j<7;j++){
    const b=r*(1.089+j*.168);
    g.beginPath();g.ellipse(0,0,b*(1+j*.162),b,0,0,TAU);
    g.strokeStyle=j%2?'#a5582f57':'#a054231c';g.lineWidth=R(.34,1.14);g.stroke()
   }
   if(r>6)draw(g,[[r,-r*.3],[-r,.2],[-r*R(1,3),1.57]],'#43231199',.72);
   g.restore()
  }
 });
 pine.repeat.set(.689,1.288);
 m.oiled=new THREE.MeshPhongMaterial({map:pine,vertexColors:true,side:two,specular:0x4d3820,shininess:26});
 for(const [name,tone,size] of [['dirt',192,1.4],['gravel',214,1.45],['lawn',203,2.15],['felt',230,.88],['iron',222,1.33]]){
  paint(name,canvas(384,(g,n)=>{
   grain(g,n,r,tone,name==='felt'?28:46);
   for(let i=0;i<12500;i++){
    let x=r(0,n),y=r(0,n),l=r(.36,2.8),v=r(95,255)|0;
    const col='rgba('+v+','+(v-6)+','+(v-17)+','+r(.15,.69)+')';
    if(name==='lawn')draw(g,[[x,y],[x+r(-6,6),y-r(1,7)]],col,l*.61);
    else if(name==='gravel'||name==='dirt'){
     g.beginPath();g.ellipse(x,y,l*1.65,l,r(-PI,PI),0,TAU);g.fillStyle=col;g.fill();
     if(l>2.2)draw(g,[[x-l,y+l],[x,y+l*1.3],[x+l*.6,y+l]],'#2a190d44',.84)
    }else if(name==='iron'&&i<600)draw(g,[[x,y],[x+r(-3,3),y+r(.7,26)]],'#765a4940',.65);
    else if(name==='felt'&&i%2===0)draw(g,[[x,y],[x+.38,y+2.68]],'#53341e30',.48)
   }
  }));m[name].map.repeat.setScalar(1/size);
 }
 // Старое листовое железо на односкатной крыше кладовки. Матовая краска, следы воды по уклону.
 paint('storeRoof',canvas(512,(g,n)=>{
  const R=random(43808);
  grain(g,n,R,223,13);
  for(let i=0;i<670;i++){
   const x=R(-15,n+15),y=R(-31,n+26),d=R(2,21);
   g.beginPath();g.ellipse(x,y,d,d*R(.74,3.66),R(-.39,.36),0,TAU);
   g.fillStyle=i%3?'#fffbe618':'#633e2b11';g.fill();
  }
  for(let j=0;j<187;j++){
   const x=R(1,n),y=R(0,n+13),w=R(.32,1.715);
   draw(g,[[x,y],[x+R(-.91,.57),y-31],[x+R(-1.2,1.41),y-R(42,198)]],j%5?'#552a142a':'#fffdf72b',w);
   if(j%2)continue;
   for(let k=0;k<24;k++){
    const u=x+R(-4,4),v=y+R(-7,6),r=R(.21,1.54);
    g.fillStyle=k%3?'#85493682':'#b17b54a6';
    g.fillRect(u,v,r,r*R(.9,2.31));
   }
  }
 }));
 // Шероховатый шифер. Длинные потёки следуют впадинам на скате.
 paint('slate',canvas(512,(g,n)=>{
  const roll=random(98166);
  grain(g,n,roll,216,24);
  for(let i=0;i<4300;i++){
   const x=roll(-12,n+12),y=roll(-36,n+25),w=roll(.5,9),h=w*roll(1.2,6);
   g.fillStyle=i%3===0?'#f4eac311':'#342d2710';
   g.beginPath();g.ellipse(x,y,w,h,roll(-.09,.09),0,TAU);g.fill();
  }
  for(let i=0;i<260;i++){
   const x=roll(0,n),y=roll(0,n);
   draw(g,[[x,y-16],[x+.4,y+16],[x-1,y+roll(50,230)]],i%2?'#422a2118':'#fbfff826',roll(.6,3.3));
  }
 }));m.slate.map.repeat.set(.89,.656);
 paint('check',canvas(512,(g,n)=>{
  const cloth=random(130136);
  grain(g,n,cloth,239,11);g.save();g.scale(2,2);
  for(let i=0;i<4;i++){
   let x=i*64;
   g.fillStyle='#2d9a6155';g.fillRect(0,x,n,31);g.fillRect(x,0,31,n);
   for(let j of [0,30,34]){draw(g,[[0,x+j],[n,x+j]],'#277752a8',1.3);draw(g,[[x+j,0],[x+j,n]],'#277752a8',1.3)}
   for(let k=0;k<4;k++)if((i+k)%2){
    const u=x+48,v=64*k+48;
    for(let j=0;j<8;j++){
     const a=j*TAU/8+.18;
     g.fillStyle=j%2?'#405d35':'#63834a';
     g.beginPath();g.ellipse(u+7*Math.cos(a),v+6.4*Math.sin(a),4.7,1.97,a,0,TAU);g.fill()
    }
    for(let j=0;j<14;j++){
     const a=j*2.397,d=5.4-j*.37;
     g.fillStyle=['#8d2724','#ba4338','#e99e83','#e16c58','#9c2221'][j%5];
     g.beginPath();g.ellipse(u+d*Math.cos(a),v+d*Math.sin(a),2.3,3.12,a,0,TAU);g.fill();
    }
   }
  }
  g.restore();
 }));m.check.map.repeat.setScalar(2.45);
 paint('dots',canvas(256,(g,n)=>{
  grain(g,n,r,236,8);
  for(let y=0;y<n;y+=16)for(let x=(y%32?4:12);x<n;x+=16){
   draw(g,[[x-2,y+7],[x,y+4],[x+2,y+7],[x,y+10]],'#956d5d96',1,true);
   draw(g,[[x-3,y+9],[x,y+11],[x+3,y+9]],'#bda995',.8)
  }
 }));m.dots.map.repeat.setScalar(1.12);
 const twill=canvas(256,(g,n)=>{
  const rr=random(139);
  grain(g,n,rr,243,9);
  for(let i=0;i<n;i+=4){
   draw(g,[[i,0],[n,n-i]],'#916a4772',1.35);
   draw(g,[[0,i],[n-i,n]],'#916a4772',1.35);
   draw(g,[[i,n],[i,0]],'#f8f2ec8a',1.1)
  }
 });
 twill.repeat.setScalar(5.2);
 paint('twill',twill);
 m.leather=new THREE.MeshPhongMaterial({vertexColors:true,side:two,map:m.felt.map,shininess:21,specular:0x756454});
 m.veneerTop=new THREE.MeshPhongMaterial({vertexColors:true,side:two,map:m.plank.map,shininess:37,specular:0x7e563d});
 paint('poly',canvas(128,(g,n)=>{
  grain(g,n,r,235,10);
  for(let i=0;i<n;i+=8){draw(g,[[i,0],[i,n]],'#9ab4ab',1);draw(g,[[i+2,0],[i+2,n]],'#ffffff',1.1)}
 }),{transparent:true,opacity:.47,depthWrite:false,forceSinglePass:true});m.poly.userData.order=4;
 const scales={
  slag:[.75,.47],ash:[.69,.605],sunbelt:[1,1],rimwood:[1.21,.176],silverwood:[1.12,.179],
  footplank:[.723,.183],oldfilm:[1,1],openwood:[.182,1.429],backplank:[1.056,1.692],
  barnfloor:[.27,1.221],greenbarrel:[.182,.237],foldedsteel:[.412,.996],creosote:[1.245,.211],fieldgrass:[.6,.626],
  workbench:[.72,.388],roughwood:[.247,1.526],hessian:[.241,.143],whitebag:[.44,.44],boardfibre:[.292,.822],belt:[1,1],facade:[1,1],flaked:[1,1],ochre:[1,1],entrance:[1,1],porchwood:[.79,.126],tankpaint:[.35,.935],oldPipe:[.118,.444],coalTop:[.32,.29],plaster:[.348,.394],armcloth:[.413,.395],veneer:[.46,1.79],roseLace:[.183,.704],carpetCore:[1,1],sunwood:[1,1],wornback:[1,1],wornred:[1,1],lowwood:[2.85,.99],storewood:[1.85,1.05],rust:[3.2,1.7],rugred:[1,1],rugedge:[1,1],winter:[1,1],rugflower:[1.37,1.15],rugentry:[.7,.53],wallrose:[.36,.65],wallcream:[.239,.543],stripe:[.65,.54],sofa:[.45,.29],attic:[1.28,1.01],soil:[1.36,.84],path:[.51,.88]};
 const loads=[];
 for(const [name,uri]of Object.entries(samples)){
  let end;loads.push(new Promise(resolve=>{end=resolve}));
  const tex=new THREE.TextureLoader().load(uri,()=>end(),undefined,()=>end());
  tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;
  tex.anisotropy=8;
  let [w,d]=scales[name];tex.repeat.set(1/w,1/d);
  paint(name,tex);
  // Correct the shaded areas of the photographed interiors for daylight in the scene.
  const power={workbench:1.91,roughwood:1.37,hessian:1.26,whitebag:1.07,slag:1.26,ash:1.28,sunbelt:1.03,rimwood:2.18,silverwood:1.72,footplank:1.97,oldfilm:1.09,backplank:2.35,barnfloor:1.8,greenbarrel:1.16,foldedsteel:1.45,creosote:2.43,fieldgrass:1.67,wornback:1.14,sunwood:1.95,wornred:1.83,boardfibre:1.423,belt:1.18,facade:1.73,flaked:1.52,ochre:1.51,entrance:1.98,porchwood:1.59,tankpaint:1.06,oldPipe:2.62,coalTop:2.44,plaster:3.78,armcloth:2.95,veneer:2.38,carpetCore:2.23,roseLace:1.32,wallcream:2.45,wallrose:1.23,rugred:2.05,rugedge:2.24,winter:4.76,rugentry:1.83,rugflower:2.26,stripe:2.1,sofa:1.85,storewood:1.42,attic:1.3,soil:1.42}[name];
  if(power){
   tex.userData.swatch={name,power};
   m[name].onBeforeCompile=shader=>{
    const extra=name==='sunwood'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.887,.511,.109),.34);':name==='plaster'?'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.32,.53,.15))),diffuseColor.rgb,.26)+vec3(.114,.107,.086);':name==='boardfibre'?'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33,.5,.17))),diffuseColor.rgb,.82);':name==='wallcream'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.914,.901,.843),.199);':'';
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=clamp(diffuseColor.rgb*'+power.toFixed(2)+',vec3(0.),vec3(1.));'+extra);
   };
   m[name].customProgramCacheKey=()=>name;
   if(name==='wallcream')m[name].emissive.setHex(0x59534c);
  }
 }
 const surface=canvas(512,(g,n)=>{
  grain(g,n,r,246,9);
  for(let i=0;i<1850;i++){
   const x=r(0,n),y=r(0,n);
   draw(g,[[x,y],[x+r(1,18),y+r(-1,1)]],i%3===0?'#60312818':'#ffefd932',r(.33,1.12))
  }
 });
 surface.repeat.setScalar(.69);
 m.floorpaint=new THREE.MeshPhongMaterial({map:surface,vertexColors:true,side:two,specular:0x403128,shininess:36});
 paint('meterface',canvas(256,(g,n)=>{
  g.fillStyle='#d6c9ac';g.fillRect(0,0,n,n);
  g.textAlign='center';g.fillStyle='#302920';g.font='bold 17px Arial';
  g.fillText('кВт·ч',128,42);
  g.fillStyle='#241e17';g.fillRect(42,58,172,48);
  for(let i=0;i<6;i++){
   g.fillStyle=i===5?'#943220':'#171614';g.fillRect(45+28*i,62,24,39);
   g.fillStyle='#e0d7be';g.font='28px monospace';g.fillText('0',56+28*i,92)
  }
  g.fillStyle='#3e352b';g.fillRect(31,132,194,24);
  g.fillStyle='#a3967d';g.fillRect(34,139,188,9);
  g.fillStyle='#51261b';g.fillRect(144,139,15,9);
  g.fillStyle='#383129';g.font='16px Arial';g.fillText('220 В    50 Гц',128,199);
 }));
 const num=canvas(192,(g,n)=>{
  g.fillStyle='#edebe0';g.fillRect(0,0,n,n);
  g.strokeStyle='#5d605d';g.lineWidth=6;g.strokeRect(6,6,n-12,n-12);
  g.fillStyle='#282828';g.font='bold 151px Arial';g.textAlign='center';g.fillText('19',96,148)
 });
 paint('number',num);
 for(const [key,mode]of [['twig','tree'],['heart','heart'],['leaf','single'],['blades','grass'],['gardenia','bunch'],['bloom','singleflower']]){
  const tex=canvas(key==='twig'?256:128,(g,n)=>{
   if(key==='gardenia'||key==='bloom')blossom(g,n,r,key==='bloom');else twig(g,n,r,mode)
  });
  paint(key,tex,{alphaTest:.43,alphaToCoverage:true,shadowSide:two});
  m[key].onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(normal * .64 + (viewMatrix * vec4(0.,.68,0.,0.)).xyz);')
  }
 }
 plantskins(canvas,paint,m);
 for(const [key,opacity] of [['shade',.63],['soft',.34]]){
  basic(key,canvas(128,(g,n)=>{
   let grad=g.createRadialGradient(64,64,0,64,64,64);
   for(const [t,c]of [[0,'#fff'],[.32,'#ffffffb4'],[.68,'#ffffff44'],[1,'#ffffff00']])grad.addColorStop(t,c);
   g.fillStyle=grad;g.fillRect(0,0,n,n)
  }),{transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  m[key].userData.order=1;
 }
 const transparent=(name,opacity,roughness=.4)=>{
  m[name]=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x827b71,shininess:95-roughness*70,side:two,transparent:true,opacity,depthWrite:false,forceSinglePass:true});
  m[name].userData.order=4;
 };
 transparent('houseGlass',.295);
 transparent('bathGlass',.769);
 m.bathGlass.emissive.setHex(0xb3bcbf);
 transparent('oldglass',.563,.32);
 m.oldglass.emissive.setHex(0x393c37);
 transparent('glass',.229);transparent('film',.496);transparent('haze',.22);
 for(let name of ['film','glass','poly']){
  m[name].onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
    'float grazing = pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.);',
    'outgoingLight = mix(outgoingLight,vec3(.76,.83,.9), .13+.49*grazing);',
    'diffuseColor.a += .37*grazing;',
    '#include <opaque_fragment>'].join('\n'));
  }
 }
 // В сотовом поликарбонате свет рассеивается. По № 95 и 148
 // через него читаются прежде всего силуэты, две линии прогонов и рёбра.
 const cells=canvas(256,(g,n)=>{
  const next=random(589);grain(g,n,next,244,6);
  for(let x=0;x<n;x+=4){
   draw(g,[[x,0],[x,n]],'#9eb1ad',.64);
   draw(g,[[x+1,0],[x+1,n]],'#f5f9f5',.56)
  }
 });
 paint('hoop',cells,{transparent:true,opacity:.786,depthWrite:false,forceSinglePass:true});
 m.hoop.userData.order=5;
 m.hoop.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 placeHoop;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nplaceHoop=position;');
  shader.fragmentShader='varying vec3 placeHoop;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
   'float a=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);',
   'vec3 nor=inverseTransformDirection(normal,viewMatrix);',
   'float dirt=1.-smoothstep(.15,1.37,placeHoop.y);',
   'float line=.5+.5*cos(8.96*placeHoop.z+1.188*placeHoop.y);',
   'vec3 milk=mix(vec3(.68,.762,.778),vec3(.613,.547,.361),dirt*.57);',
   'outgoingLight=mix(outgoingLight,milk,.306+.12*a+.08*line+.106*nor.y);',
   'outgoingLight*=.90+.14*max(nor.y,0.)-.147*dirt;',
   'diffuseColor.a=clamp(.731+.087*line+.12*a+.074*max(nor.y,0.),.66,.965);',
   '#include <opaque_fragment>'
  ].join('\n'));
 }
 // The side wall is soft polyethylene stretched over separate timber frames.
 // Glass offcuts above it reflect differently depending on which side is seen.
 for(const name of ['canopy','sheet']){
  const film=name==='sheet';
  transparent(name,film?.77:.285,film?.74:.12);
  const mat=m[name];
  if(film)mat.map=m.oldfilm.map;
  mat.userData.order=film?4:5;
  mat.customProgramCacheKey=()=>name;
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 paneUV;\nvarying vec3 paneP;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npaneUV=uv;paneP=position;');
   shader.fragmentShader='varying vec2 paneUV;\nvarying vec3 paneP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 N=inverseTransformDirection(normal,viewMatrix);',
    'vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
    'float a=1.-abs(dot(normal,normalize(vViewPosition)));',
    'vec2 uv=paneUV; vec3 p=paneP;',
    film?[
     'float f = cos(4.37*p.x+5.3*p.y);',
     'float wrinkle = .57*sin(uv.x*12.+uv.y*13.+15.7*p.x+8.*f)+.43*cos(p.x*43.1-24.*p.y+3.*sin(p.y*17.6-p.x*6.));',
     'float bow = sin(uv.x*3.14159)*sin(uv.y*3.14159);',
     'float shine = pow(max(0.,wrinkle),9.)*bow;',
     'outgoingLight=mix(outgoingLight*1.46,vec3(.68,.719,.772),(.144+.31*a+.115*shine));',
     'outgoingLight*=.872+.114*bow+.092*R.y+.039*wrinkle;',
     'diffuseColor.a=clamp(.766+.187*a+.054*shine+.025*wrinkle,.0,.984);'
    ].join('\n'):[
     'float variation=clamp((vColor.r-.41)*2.56,0.,1.);',
     'float clouds=sin(6.4*R.x+3.1*R.z+3.*R.y)+.6*cos(11.*R.y+8.*R.z)+.39*sin(31.*R.x+17.*R.z);',
     'float glint=smoothstep(.45,.89,dot(R,normalize(vec3(-.77,.866,-.351))));',
     'float dust=sin(43.*p.x+62.*p.z)*sin(171.*p.z-81.*p.x)+.41*cos(34.*p.x+61.*p.z);',
     'float sky=clamp(.225+.44*R.y+.225*clouds+.19*variation+.33*glint,.05,.94);',
     'vec3 reflected=mix(vec3(.35,.487,.567),vec3(.981,.983,.95),sky);',
     'float outFace=smoothstep(-.1,.2,N.y);',
     'outgoingLight=mix(outgoingLight,reflected, (.24+.125*variation+.24*a+.18*glint)*outFace);',
     'diffuseColor.a=clamp(.145+(.134+.271*variation+.095*glint+.052*dust)*outFace+.451*a*a,.136,.87);'
    ].join('\n'),
    '#include <opaque_fragment>'
   ].join('\n'));
  };
 }
 const zinc=canvas(384,(g,n)=>{
  grain(g,n,r,224,17);
  for(let j=0;j<1150;j++){
   const x=r(0,n),y=r(0,n),l=r(.2,1.5);
   draw(g,[[x,y],[x+r(-5,8),y+r(-1,3)]],j%3?'#fffce926':'#39363417',l);
  }
 });
 zinc.repeat.set(1.73,1.93);
 m.zinc=new THREE.MeshPhongMaterial({map:zinc,vertexColors:true,side:two,shininess:16,specular:0x7d8184});
 // Тонкая оцинковка на колодце. Разводы и царапины проходят вдоль
 // уклона листа. Отдельный генератор сохраняет рисунок остальных материалов.
 const metal=canvas(768,(g,n)=>{
  const R=random(713918);
  grain(g,n,R,213,21);
  for(let i=0;i<2264;i++){
   const x=R(0,n),y=R(0,n),rad=R(1.65,65),v=R(0,1);
   const shade=g.createRadialGradient(x,y,.01,x,y,rad);
   const base=v<.12?'120,87,43':v<.451?'74,84,83':'249,248,239';
   shade.addColorStop(0,'rgba('+base+','+R(.041,.256)+')');shade.addColorStop(1,'rgba('+base+',0)');
   g.fillStyle=shade;g.fillRect(x-rad,y-rad,rad*2,rad*2)
  }
  for(let i=0;i<3600;i++){
   const x=R(0,n),y=R(0,n),w=R(.5,2.9),l=i<170?R(42,209):R(1.7,23.5);
   draw(g,[[x,y],[x+l*.47,y+R(-1.3,1.42)],[x+l,y+R(-3.7,3.7)]],i%5===0?'#6b56442a':i%3?'#fefefc2a':'#37484f22',w)
  }
 });
 m.tinSheet=new THREE.MeshPhongMaterial({vertexColors:true,side:two,map:metal,shininess:11,specular:0x59656d});
 m.painted=new THREE.MeshPhongMaterial({vertexColors:true,side:two,specular:0x2e2d2b,shininess:32});
 basic('light');basic('stain',null,{transparent:true,opacity:.23,depthWrite:false});
 m.stain.userData.order=1;
 const lace=canvas(256,(g,n)=>{
  g.fillStyle='#fffaf5a9';g.fillRect(0,0,n,n);
  for(let i=0;i<n;i+=5)draw(g,[[i,0],[i,n]],'#fffdfd79',.78);
  for(let i=0;i<=n;i+=64)for(let j=0;j<=n;j+=64){
   for(let k=0;k<8;k++){let a=k*PI*.25;g.beginPath();g.ellipse(i+Math.cos(a)*11,j+Math.sin(a)*11,8,3.6,a,0,TAU);g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
   draw(g,[[i,j+19],[i+13,j+32],[i+32,j+32],[i+32,j+13],[i+19,j]],'#fff',1.2)
  }
 });
 lace.repeat.setScalar(2.4);
 paint('lace',lace,{transparent:true,depthWrite:false,opacity:.78,forceSinglePass:true});m.lace.userData.order=6;
 paint('houseLace',lace,{transparent:true,opacity:.91,depthWrite:false,forceSinglePass:true});
 m.houseLace.userData.order=6;
 paint('upperLace',lace,{transparent:true,depthWrite:false,opacity:.92,forceSinglePass:true});
 m.upperLace.emissive.setHex(0x252b2c);m.upperLace.userData.order=7;
 m.roseLace.emissive.setHex(0x594820);
 Object.defineProperty(m,'ready',{value:Promise.all(loads)});return m;
}

