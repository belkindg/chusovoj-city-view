import * as THREE from 'three';
import {origin,angle,base,local} from './plan.js';
import {forms} from './forms.js';
import {daylight} from './daylight.js';
import {finishes} from './materials.js';
import {navigation,updateDoors} from './walk.js';
import {furnish} from './rooms.js';
import {yard} from './yard.js';
import {greenhouses} from './greenhouses.js';
import {shed} from './shed.js';
import {planting} from './planting.js';
import {orchard,skylineTrees} from './orchard.js';
import {neighbours} from './neighbours.js';
import {district} from './district.js';
import {gardenGround} from './ground.js';
import {buildHouse} from './house.js';
export function makePlot19(scene,heightAt,trees=[]){
 const root=new THREE.Group(),nav=navigation(),moving=[];
 root.position.set(origin[0],base,origin[1]);root.rotation.y=angle;root.name='ЧМЗ-1, участок 19';root.visible=false;
 scene.add(root);
 let made=false,clock,materials;
 function build(){
  if(made)return;
  made=true;materials=finishes();daylight(materials);
  function put(fn,seed){
   let g=forms(root,materials,seed);fn(g,nav,moving);g.flush(fn.name)
  }
  if(heightAt)put((g,nav)=>district(g,nav,heightAt),240);
  if(heightAt&&trees.length)put(g=>skylineTrees(g,trees,heightAt),517);
  put(gardenGround,19);put(neighbours,284);put(orchard,374);put(planting,547);put(shed,108);put(greenhouses,107);put(yard,521);put(buildHouse,28);put(furnish,701);
 }
 function update(X,Y,Z,time){
  let d=Math.hypot(X-origin[0],Z-origin[1],(Y-base)*.297),changed=false;
  if(d<360&&!made){build();changed=true}
  const visible=made&&d<365;
  if(root.visible!==visible){root.visible=visible;changed=true}
  if(!visible)return changed;
  const [x,z]=local(X,Z),t=clock==null?1:Math.max(0,Math.min(.25,time-clock));clock=time;
  return updateDoors(moving,x,Y-base,z,t)||changed;
 }
 return {nav,root,moving,build,update,get ready(){return materials?.ready}};
}
