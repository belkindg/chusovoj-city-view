// Sample one exact period of each mechanism, using the same pivots and
// suspended cabins as the HTML scene. Only matrices are stored, not rendered frames.
import * as THREE from 'three';
export async function motion(e,write,doors){
  const past=e.scene.getObjectByName('Чусовской ПКиО · историческая реконструкция');
  if(!past)throw Error('Missing historical park');
  const items=[];
  past.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry,attr=g.attributes.position;
    const first=g.drawRange.start,n=Math.min(g.drawRange.count,(g.index||attr).count-first);
    if(!n)return;
    const p=new THREE.Vector3().fromBufferAttribute(attr,g.index?g.index.getX(first):first).applyMatrix4(m.matrixWorld);
    items.push({m,n,p,base:m.matrixWorld.clone().invert(),original:m.matrixWorld.clone()});
  });
  function move(t){e.movePark(t);past.updateWorldMatrix(true,true);}
  move(.872);
  for(const v of items)v.start=v.m.matrixWorld.clone();
  move(1.272);
  const moving=items.filter(({m,start})=>!m.matrixWorld.equals(start));
  const cycles=[310,...[.216,.49,.142,.26,.386,.84].map(x=>Math.PI*2/x)];
  for(const v of moving)v.period=v.m.userData.cycle;
  for(const period of cycles){
    move(.872+period);
    for(const v of moving){
      if(v.period)continue;
      const matrix=v.m.matrixWorld.elements;
      if(matrix.every((x,i)=>Math.abs(x-v.start.elements[i])<1e-7))v.period=period;
    }
  }
  const steps=192;
  console.log('motion',moving.length,items.length);
  const out=[moving.length,steps];
  for(const v of moving)if(!v.period)throw Error('Unknown moving mesh '+v.m.name+' / '+v.m.parent.name);
  for(const period of new Set(moving.map(v=>v.period))){
    const bodies=moving.filter(v=>v.period===period);
    for(const b of bodies)b.rows=[];
    for(let j=0;j<steps;j++){
      move(period*j/steps);
      for(const v of bodies){
        const a=v.m.matrixWorld.clone().multiply(v.base).elements;
        for(let i=0;i<3;i++)v.rows.push(a[i],a[i+4],a[i+8],a[i+12]);
      }
    }
    for(const v of bodies){
      out.push(v.n/3,v.p.x,v.p.y,v.p.z,v.period,...v.rows);
    }
    console.log('Cycle',period,bodies.length);
  }
  const {puffs,WIND_X,WIND_Z,WIND_SPEED}=window.citySteam;
  out.push(puffs.length,WIND_X,WIND_Z,WIND_SPEED);
  for(const puff of puffs){
    const p=puff.plume,s=p.style;
    out.push(p.x,p.y,p.z,p.width,p.strength,s.color,s.opacity,s.life,s.lift,s.rise,s.spread,
      puff.phase,puff.swirl,puff.scale,puff.variation,puff.roll,...(p.pulse||[0,0,0]));
  }
  out.push(doors.length,...doors.flat());
  if(!out.every(Number.isFinite))throw Error('Invalid movement');
  await write('motion',new Float32Array(out));
  console.log(moving.length,'animated parts',puffs.length,'puffs');
}
