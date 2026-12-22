import {Group} from 'three';

// Keep the low eight phase bits for park, shop and season, and the room IDs distinct.
export const epochMask = {historic:0x100000, modern:0x200000};
export function epochLayer(parent,source,era) {
  const scene=new Group();
  scene.name=era==='modern'?'Посёлки · прежний вид':'Посёлки · годы расцвета';
  scene.userData.phase=epochMask[era];
  scene.userData.era=era;
  scene.visible=era==='historic';
  parent.add(scene);
  const collision=Object.create(source);
  collision.insert=rings=>{
    // Reused outlines can be shared by both builders. Tag a wrapper, never the source data.
    const copy=Object.assign(rings.slice(),rings,{era});
    source.insert(copy);
  };
  if(source.flight)collision.flight=(f,l,r,landing,tread,top,drop,n)=>
    source.flight(f,l,r,landing,tread,top,drop,n,era);
  return {scene,collision};
}
export const modern=(scene,collision)=>epochLayer(scene,collision,'modern');

export function prepareEpochs(scene,collision) {
  const layers=[];
  scene.traverse(node=>{if(node.userData.era)layers.push(node);});
  const select=era=>{
    if(!Object.hasOwn(epochMask,era))return;
    for(const node of layers)node.visible=node.userData.era===era;
    collision.era=era;
  };
  select('historic');
  return select;
}

