import * as THREE from 'three';
import {liazGeometry,doors,axles} from './liaz_model.mjs';
import plates from './bus_boards.json';

// Share the static geometry, lettering and paint between all city lines.
export function coaches(scene,sim) {
  const atlas=new THREE.TextureLoader().load(plates);
  atlas.flipY=false;atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=4;
  const painted=new THREE.MeshLambertMaterial({vertexColors:true,map:atlas,side:THREE.DoubleSide});
  const glass=new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,
    opacity:.144,shininess:66,specular:0x838d93,depthWrite:false});
  glass.forceSinglePass=true;
  const shade=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,opacity:.34,depthWrite:false});
  shade.forceSinglePass=true;
  const lamps=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const boards=new Map();
  const sign=new THREE.MeshBasicMaterial({map:atlas,side:THREE.DoubleSide});
  function placard(row){
    if(!boards.has(row)){
      const g=parts[3].clone(),uv=g.getAttribute('uv');
      for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)+row*56/2048);
      boards.set(row,g);
    }
    return boards.get(row);
  }
  const lookup=Float32Array.from({length:256},(_,i)=>THREE.ColorManagement.toWorkingColorSpace(new THREE.Color(i/255,0,0),THREE.SRGBColorSpace).r);
  const parts=liazGeometry().map(o=>{
    const b=new THREE.BufferGeometry();
    b.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    b.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
    b.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));
    b.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(o.c,c=>lookup[c]),3));
    b.computeBoundingSphere();return b;
  });
  const group=new THREE.Group();group.name='Городские автобусы · ЛиАЗ-677';scene.add(group);
  function make(){
    const frame=new THREE.Group();
    group.add(frame);
    const pieces=parts.map((g,i)=>{
      const clear=i===2||(i>=16&&i<24);
      const mesh=new THREE.Mesh(g,clear?glass:i===24?shade:i===26?lamps:painted);
      mesh.receiveShadow=!clear&&i!==24;mesh.renderOrder=clear?3:i===24?1:0;
      frame.add(mesh);return mesh;
    });
    return {frame,pieces};
  }
  const pool=[];
  return player=>{
    let j=0;
    for(const b of sim.buses){
      if(!b.visible)continue;
      const d=Math.hypot(b.x-player.x,b.z-player.z,b.y-player.y);
      if(d>1050)continue;
      if(!pool[j])pool[j]=make();
      const {frame,pieces}=pool[j++];
      frame.visible=true;
      frame.position.set(b.x,b.y,b.z);
      frame.rotation.set(b.pitch,-b.yaw,0,'YXZ');
      const detail=d<141;
      pieces[25].visible=!detail;
      for(let i=0;i<25;i++)pieces[i].visible=detail;
      pieces[26].visible=detail&&b.brake;
      if(!detail)continue;
      pieces[1].visible=d<77;
      pieces[3].material=sign;pieces[3].geometry=placard(b.row);
      for(let i=0;i<4;i++){
        const wheel=pieces[4+i];
        wheel.position.set(i%2?1.069:-1.069,.496,axles[i>>1]);
        wheel.rotation.x=-b.distance/.497;
      }
      const theta=b.door*1.484;
      for(let i=0;i<8;i++){
        const z=doors[i>>2],id=i%4,h=id<2?1:-1;
        for(const m of [pieces[8+i],pieces[16+i]]){
          m.position.set(1.219-.164*Math.sin(theta),0,z-h*(.656-(id===0||id===3?.164:.492)*Math.cos(theta)));
          m.rotation.y=-(id%2?-1:1)*theta;
        }
      }
    }
    for(;j<pool.length;++j)pool[j].frame.visible=false;
  };
}

