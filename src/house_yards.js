// The upper service lane and lower entrances follow different contours.
// u runs along the building, v points uphill. Both are in metres.
import * as THREE from 'three';
import {beam} from './plant.js';
import {pavement} from './east_yards.js';
import {worksMaterial} from './works.js';

function yard(x,z,c,s){
  const at=(u,v)=>[x+c*u+s*v,z+s*u-c*v];
  return {
    at,rect:(l,t,r,b)=>[at(l,t),at(r,t),at(r,b),at(l,b)],
    local:(a,b)=>[(a-x)*c+(b-z)*s,(a-x)*s-(b-z)*c]
  };
}
const four=yard(1828.1,6.5,.814,.581);
const upper=yard(2168.8,244.1,.808,.589);

export function keepYardTree(x,z){
  if(x>2150&&x<2218&&z>232&&z<295){
    const [u,v]=upper.local(x,z);
    if(u>-10&&u<50&&v>-20&&v<6)return false;
  }
  if(x>1824&&x<1880&&z>-15&&z<33){
    const [u,v]=four.local(x,z);
    if(u>-2&&u<40&&v>-1&&v<17)return false;
  }
  return true;
}

export function houseYards(ground,scene,Triangles){
  const batch=new Triangles(),at=ground.heightAt;
  const asphalt=new THREE.Color('#848584'),border=new THREE.Color('#acaaa1');
  const pink=new THREE.Color('#874832'),stone=new THREE.Color('#998675');
  // 15 August 2025, the level parking court at Elektrodepo 4 is set
  // below the street. Leave an opening at each end of the guard rail.
  pavement(batch,at,four.rect(-.12,-.09,36.8,12.38),asphalt,.048,false,.57);
  pavement(batch,at,four.rect(1.2,11.7,6.8,16.1),asphalt,.056,false,.57);
  pavement(batch,at,four.rect(31.1,11.7,36.8,16.0),asphalt,.056,false,.57);
  pavement(batch,at,four.rect(-.1,-.03,36.45,2.69),border,.078,true,.57);
  const edge=(u,offset,y)=>{
    const [x,z]=four.at(u,12.45+offset);
    return [x,at(x,z)+y,z];
  };
  for(let i=0;i<=13;i++){
    const u=7+i*1.84;
    beam(batch,edge(u,0,-.06),edge(u,0,.96),.055,.055,pink);
    if(!i)continue;
    const a=u-1.84;
    for(const y of [.43,.91])beam(batch,edge(a,0,y),edge(u,0,y),.038,.044,pink);
    beam(batch,edge(a,0,.07),edge(u,0,.07),.29,.22,stone);
  }
  // One-way-width branches, turning round the gable at 16. The NE branch
  // runs tight to the cutting. The SW branch serves the two entrance steps.
  pavement(batch,at,upper.rect(-2.9,.37,49.3,4.08),asphalt,.064,true,.37);
  pavement(batch,at,upper.rect(-2.9,-18.85,47.6,-14.4),asphalt,.063,false,.37);
  pavement(batch,at,upper.rect(-3.8,-17.04,-.73,1.9),asphalt,.069,false,.37);
  pavement(batch,at,upper.rect(-.6,-15.19,41.9,-13.32),border,.084,false,.37);
  pavement(batch,at,[upper.at(-11.4,-4.7),upper.at(-10.4,-7.6),upper.at(-1.6,-.1),upper.at(-2.9,4.08)],asphalt,.079,false,.37);
  pavement(batch,at,[upper.at(-11,-4.95),upper.at(-10.1,-8.4),upper.at(-2.9,-18.85),upper.at(.1,-14.4)],asphalt,.081,false,.37);
  pavement(batch,at,upper.rect(41.46,-17.71,47.7,2),asphalt,.076,false,.37);
  const mesh=batch.mesh(worksMaterial);
  mesh.name='Электродеповская · двор дома 4 и проезды у дома 16';
  scene.add(mesh);
}
