// The same tree records feed the skyline, the street and the native viewer.
// A near WebGL cell replaces its old crowns with at most eight instanced meshes.
// The trunk, its branch forks and the leaf sprays all use the same cutout atlas.
import * as T from 'three';
import { streetTreeAt } from './newtown_area.js';
import { inYard } from './kosm10/plot.js';
import { origin as garden } from './garden19/plan.js';

const tau=Math.PI*2;
const sequence=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const templates=[];
let material;

// Quadrants in UV order: broad leaves, fine shoots, needles and bark.
// Sprays have the petiole at the bottom centre, even on hanging branches.
function branchAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),rand=sequence(371);
  ctx.translate(0,512);ctx.scale(1,-1);
  ctx.lineCap='round';
  function twig(a,b,x,y,r) {
    ctx.strokeStyle='#968062';ctx.lineWidth=r;
    ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke();
  }
  for(let pattern=0;pattern<3;pattern++){
    const needle=pattern===2, count=needle?23:16;
    ctx.save();
    ctx.translate((pattern%2)*256,(pattern>>1)*256);
    ctx.beginPath();ctx.rect(2,2,252,252);ctx.clip();
    twig(128,0,128,233,4.2);
    for(let j=0;j<count;j++){
      const t=(j+rand()*.65)/count,side=j%2?1:-1;
      const x=128,y=8+178*t;
      const dx=side*116*(1-t*t)*(.63+rand()*.33),dy=(needle?41:56)+22*rand();
      twig(x,y,x+dx,y+dy,2.65);
      for(let i=0;i<10;i++){
        const u=.09+.094*i, a=x+u*dx,b=y+u*dy;
        const da=side*(4+rand()*(needle?14:19)),db=(i%2?1:-1)*(9+16*rand());
        twig(a,b,a+da,b+db,1.65);
        for(let l=0;l<(needle?15:11);l++){
          const q=rand(), spread=needle?11:18;
          const px=a+da*q+(rand()-.5)*spread,py=b+db*q+(rand()-.5)*spread;
          const angle=(side<0?2.68:.46)+(rand()-.5)*(needle?1.36:2.79);
          const length=(needle?8.6:pattern?4.94:6.48)*(.62+rand()*.71);
          const v=Math.min(255,(125+py*.2+rand()*107)|0);
          ctx.fillStyle='rgb('+(v-(needle?13:4))+','+v+','+(needle?v:v-24)+')';
          ctx.beginPath();ctx.ellipse(px,py,length,needle?1.53:length*.62,angle,0,tau);ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  ctx.fillStyle='#f7f3ee';ctx.fillRect(256,256,256,256);
  // Dark transverse scars on birches. Other species use the ridged strip.
  for(let i=0;i<2030;i++){
    const v=162+Math.floor(rand()*91);
    ctx.fillStyle='rgb('+v+','+v+','+v+')';
    ctx.fillRect(385+127*rand(),256+256*rand(),.6+rand()*1.7,6+37*rand());
  }
  for(let i=0;i<520;i++){
    ctx.fillStyle=i%3?'#c1bfb9':'#2c2724';
    ctx.fillRect(256+107*rand(),256+256*rand(),3+Math.pow(rand(),2)*33,1.4+rand()*3.1);
  }
  const map=new T.CanvasTexture(canvas);
  map.name='Новый город · листья, хвоя и кора';
  map.anisotropy=2;
  // The transparent map canvas must stay opaque where a leaf covers it.
  // Alpha-to-coverage exposes pale pinholes over the page behind that canvas.
  const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.397});
  m.onBeforeCompile=shader=>{
    // Apply per-tree tint to the canopy only.
    // Both sides of a spray share a radial normal from the crown centre.
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\nif(uv.x>.5 && uv.y>.5) vColor.rgb=color;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nif(vMapUv.x<.5 || vMapUv.y<.5){ normal*=faceDirection; diffuseColor.rgb/=mix(.29,1.,diffuseColor.a); }');
  };
  return m;
}

// Normalised dimensions follow the native species profiles. Fewer branch
// planes than in the desktop version keep the busy, shadowed cells affordable.
function treeModel(kind,bark){
  const shrub=kind===6, spruce=kind===1,pine=kind===3,needle=spruce||pine;
  const birch=kind===2,poplar=kind===4,willow=kind===7;
  // crown radius, branch base, trunk radius, fork count, leaf spray width
  const [radius,low,trunk,count,size]=[
    [.31,.274,.0124,19,.304],[.225,.119,.0124,46,.18],
    [.241,.27,.0084,23,.239],[.235,.668,.0124,19,.178],
    [.139,.21,.0105,19,.198],[.31,.206,.017,16,.321],
    [.468,.005,.018,12,.455],[.397,.252,.019,20,.326],
  ][kind];
  const random=sequence(51295+1409*kind);
  const pos=[],normal=[],color=[],uv=[],idx=[];
  const wood=new T.Color(bark);
  const up=new T.Vector3(0,1,0),back=new T.Vector3(0,0,1);
  function limb(a,b,r,q,n){
    const axis=b.clone().sub(a).normalize(),x=axis.clone().cross(back).normalize(),z=axis.clone().cross(x);
    const off=pos.length/3;
    for(let i=0;i<=n;i++){
      const angle=tau*i/n;
      const v=x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle));
      for(const end of [0,1]){
        const p=(end?b:a).clone().addScaledVector(v,end?q:r);
        pos.push(p.x,p.y,p.z);normal.push(v.x,v.y,v.z);
        const shade=1-.29*p.y;
        color.push(wood.r*shade,wood.g*shade,wood.b*shade);
        const along=birch ? .5+.21*Math.cos(10*a.y)+(end-.5)*.51 : p.y;
        uv.push((birch?.511:.758)+.225*i/n,.513+.47*along);
      }
      if(i<n){
        const j=off+2*i;
        idx.push(j,j+2,j+1,j+1,j+2,j+3);
      }
    }
  }
  function spray(a,b,width,angle,out,pattern){
    const axis=b.clone().sub(a).normalize();
    const edge=axis.clone().cross(Math.abs(axis.y)>.89?back:up).normalize()
      .applyAxisAngle(axis,angle).multiplyScalar(width*.5);
    const start=pos.length/3,base=.83+.23*random();
    for(let k=0;k<4;k++){
      const tip=k>>1, side=k&1;
      const p=(tip?b:a).clone().addScaledVector(edge,side?1:-1);
      pos.push(p.x,p.y,p.z);
      normal.push(out.x,out.y+(tip?.22:-.22),out.z);
      const shade=base*(.65+.71*p.y)*(tip?1.2:.88);
      color.push(shade,shade,shade);
      uv.push(.5*(pattern&1)+.004+side*.492,.5*(pattern>>1)+.004+tip*.492);
    }
    idx.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  const bend=shrub?.01:needle?.008:birch?.034:.026;
  const stem=t=>new T.Vector3((Math.sin(t*7)*.58+.14*t)*t*bend,t,Math.sin(t*6+2.8)*t*bend);
  const thick=t=>trunk*(1-.93*t+.31*Math.max(0,1-t*12));
  let prev=-.02;
  for(const t of shrub?[.57,.92]:[.12,.34,.55,.76,.951]){
    limb(stem(prev),stem(t),thick(prev),thick(t),shrub?3:prev<low?6:4);
    prev=t;
  }
  for(let j=0;j<count;j++){
    const t=(j+random()*.82)/count,az=j*2.399964+random()*.56;
    const base=low+(.93-low)*t;
    const spread=radius*(spruce?1-.97*t:Math.sqrt(Math.max(.045,1-(t*1.77-.718)**2)));
    const ray=new T.Vector3(Math.cos(az),0,Math.sin(az));
    const side=new T.Vector3(-ray.z,0,ray.x);
    const root=stem(base), reach=spread*(.66+.22*random());
    const rise=Math.min(.974-base,needle?-.016+random()*.057:shrub?.203:poplar?.173:.106+.102*random());
    const joint=root.clone().addScaledVector(ray,reach*.43).addScaledVector(up,rise*.56);
    const tip=root.clone().addScaledVector(ray,reach).addScaledVector(up,rise)
      .addScaledVector(side,(random()-.5)*radius*.224);
    const fork=!shrub&&!needle&&t<.48;
    if(fork)limb(root,joint,thick(base)*.58,thick(base)*.19,3);
    const start=shrub?stem(base*.49):fork?joint:root;
    const sizeHere=size*(.94+.27*random())*(1-(spruce?.74:.22)*t);
    const out=ray.clone().multiplyScalar(.74).addScaledVector(up,.33+(t-.55)*1.21).normalize();
    const end=tip.clone().addScaledVector(ray,sizeHere*.24);
    end.y+=sizeHere*(needle?-.16:willow?-.48:.16);
    if(needle)end.y+=(spruce?.065:.086)*t*t*t;
    const rotation=random()*.74-.37;
    spray(start,end,sizeHere,rotation,out,needle?2:0);
    spray(start,end,sizeHere*.96,rotation+Math.PI/2,out,needle?2:1);
    if(!spruce){
      // The outer fronds hang from each fork on birches and willows.
      const drop=willow||birch&&j%3===0;
      const mid=tip.clone().addScaledVector(ray,sizeHere*.05);
      const drift=ray.clone().multiplyScalar(sizeHere*(.2+.25*random()))
        .addScaledVector(side,sizeHere*(random()-.5)*.49);
      const from=mid.clone().addScaledVector(up,(drop?.27:-.37)*sizeHere).addScaledVector(drift,-.39);
      const to=mid.clone().addScaledVector(up,(drop?-.79:.56)*sizeHere).addScaledVector(drift,.77);
      spray(from,to,sizeHere,az+rotation,out,needle?2:drop?1:0);
      spray(from,to,sizeHere,az+rotation+1.57,out,needle?2:1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeBoundingSphere();
  return g;
}

export function newtownFoliage(data,ground,group,palette,trunks,closeForest=false){
  if(typeof document==='undefined'||globalThis.bakeMode||document.body?.classList?.contains('software'))return data;
  const kinds=[],keep=[];
  for(const tree of data){
    const [x,z,,kind]=tree;
    if((!closeForest&&!streetTreeAt(x,z))||inYard(x,z)||(x-garden[0])**2+(z-garden[1])**2<=156**2){
      keep.push(tree);
    }else{
      (kinds[Number(kind)]??=[]).push(tree);
    }
  }
  if(!kinds.length)return data;
  material??=branchAtlas();
  const matrix=new T.Matrix4(),scale=new T.Vector3(),tint=new T.Color();
  for(const [kind,rows] of kinds.entries()){
    if(!rows)continue;
    const shape=templates[kind]??=treeModel(kind,trunks[kind]);
    const mesh=new T.InstancedMesh(shape,material,rows.length);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name=(closeForest?'Лес · кроны ':'Новый город · зелень ')+kind;
    for(let i=0;i<rows.length;i++){
      const [x,z,h,,v]=rows[i];
      const unit=x*.5463+z*.61277,seed=unit-Math.floor(unit);
      const width=h*(.884+.215*(4.3*seed%1)),depth=h*(.915+.173*(7.3*seed%1));
      matrix.makeRotationY(tau*seed).scale(scale.set(width,h,depth)).setPosition(x,ground.heightAt(x,z),z);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,tint.setHex(palette[kind][v%6]).multiplyScalar(.88+.21*seed));
    }
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  return keep;
}
