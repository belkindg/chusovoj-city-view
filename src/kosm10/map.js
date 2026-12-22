import * as T from 'three';
import {architectureRenderer} from '../architecture.js';
import {boundary,datum,floor,houseId,shops} from './plot.js';
import {yardRoads,yardWalks,tracks,pads} from './paths.js';

// Геометрия покрытия повторяет узлы и диагонали городского рельефа.
// Подъём 8 мм отделяет текстуру от травы, оставляя видимыми стыки плит.
function paving(terrain,ground){
  const step=1.5, span=180;
  const start=i=>terrain.min[i]+terrain.step*Math.floor((Math.min(...boundary.map(p=>p[i]))-terrain.min[i])/terrain.step);
  const x=start(0),z=start(1);
  const gx=x+span/2,gz=z+span/2;
  const plane=new T.PlaneGeometry(span,span,span/step,span/step);
  plane.rotateX(-Math.PI/2);plane.translate(gx,0,gz);
  const p=plane.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,ground.heightAt(p.getX(i),p.getZ(i))-datum+.008);
  plane.computeVertexNormals();
  function clip(c,N){
    c.save();c.scale(N/span,N/span);c.translate(-x,-z);
    c.beginPath();for(const [a,b] of boundary)c.lineTo(a,b);
    c.closePath();c.clip();
    c.resetTransform();
  }
  // Плавно открываем городской газон вдоль границ. Дорожки и площадки
  // рисуются после растушёвки и доходят до стыка с городским мощением.
  function fadeGrass(c){
    c.save();c.globalCompositeOperation='destination-out';
    for(let i=0;i<boundary.length;i++){
      const [a,b]=boundary[i],[u,v]=boundary[(i+1)%boundary.length];
      const width=i<3?4:12,len=Math.hypot(u-a,v-b);
      const grad=c.createLinearGradient(a,b,a+(b-v)*width/len,b+(u-a)*width/len);
      grad.addColorStop(0,'#000');grad.addColorStop(1,'#0000');
      c.fillStyle=grad;c.fillRect(x,z,span,span);
    }
    c.restore();
  }
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=320;
  const c=canvas.getContext('2d');
  clip(c,canvas.width);
  c.scale(canvas.width/span,canvas.height/span);c.translate(-x,-z);
  c.fillStyle='#6d8147';c.fillRect(x,z,span,span);
  fadeGrass(c);
  c.lineJoin=c.lineCap='round';
  function paint(points,tint,width){
    c.beginPath();for(const [u,v] of points)c.lineTo(u,v);
    if(width){c.lineWidth=width;c.strokeStyle=tint;c.stroke()}
    else{c.closePath();c.fillStyle=tint;c.fill()}
  }
  for(const pad of pads)paint(pad,'#a79e90');
  for(const [path,w] of [...tracks,...yardWalks])paint(path,'#b2a48b',w);
  for(const [path,w] of yardRoads)paint(path,'#938d82',w);
  c.restore();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const material={transparent:true,depthWrite:false,alphaTest:.02,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:0};
  const mesh=new T.Mesh(plane,new T.MeshLambertMaterial({map,...material}));
  mesh.renderOrder=-1;
  mesh.receiveShadow=true;mesh.position.y=datum;
  return {gx,gz,span,plane,clip,fadeGrass,material,mesh};
}

export function kosm10District(scene,data,ground,helpers,shadowMap){
  const far=new T.Group();
  far.name='Космонавтов, 10 · издали';
  const surface=paving(data.terrain,ground);
  far.add(surface.mesh);
  const distant=architectureRenderer(far,helpers,true);
  scene.add(far);
  const models=import('./city.js').then(api=>{
    scene.add(api.buildShops());
    shadowMap.needsUpdate=true;
    return api;
  });
  let near,ready,show=false;
  // Both a first visit and an offline city export need the same detailed
  // courtyard. Do not mark it ready until its meshes have joined the scene.
  function prepare(){
    return ready??=models.then(({buildDistrict})=>{
      near=buildDistrict(surface);
      scene.add(near);
      near.visible=show;
      far.visible=!show;
      if(show)shadowMap.needsUpdate=true;
      return near;
    });
  }
  return {
    far,shops,houseId,prepare,
    add(outline,profile,terrain,placement){
      distant.add(outline,profile,terrain,{...placement,base:datum+floor,foundation:-1.32});
    },
    finish:distant.finish,
    update(x,z,y){
      const distance=Math.hypot(x+235,z-1555,Math.max(0,y-datum-35));
      show=distance<(show?255:214);
      if(!ready && distance<310)prepare();
      if(near){near.visible=show;far.visible=!show}
    }
  };
}
