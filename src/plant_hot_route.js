// A possible through movement, not a claim about the dispatcher's route.
// Use the actual tap station and the junctions already present on the map.
// No fictitious straight link to the end of siding 652.
import * as THREE from 'three';
import {train,track,underframe} from './plant_shops.js';
import site from './plant_site.json';
import {duplex,axes,mixerS,hotTrack,ladleRun,ramp,rawLevel,filled,smooth,clamp,mix} from './plant_melt_plan.js';
import {tools,group,frame,shopMaterial,col,freeJet,shower,iron,dark,oil,rail,rust,steel,zinc,slab,pale,signal,white,light,ochre,tau} from './plant_metal_art.js';
import {liftingPot,bridge,suspension,tipHoist} from './plant_metal_lifting.js';

const up=new THREE.Vector3(0,1,0),along=new THREE.Vector3(),across=new THREE.Vector3(),normal=new THREE.Vector3(),matrix=new THREE.Matrix4();
export function rollingPose(o,line,s,b){
  const a=line.point(s-b),p=line.point(s+b);
  along.set(p[0]-a[0],p[1]-a[1],p[2]-a[2]).normalize();
  across.crossVectors(along,up).normalize();normal.crossVectors(across,along);
  o.quaternion.setFromRotationMatrix(matrix.makeBasis(along,normal,across));
  o.position.set((p[0]+a[0])/2,(p[1]+a[1])/2,(p[2]+a[2])/2);
}
export function hotRoute(plant,ground){
  const at=(x,z)=>ground.heightAt(x,z);
  const rail=id=>site.tracks.find(r=>r.id===id).points;
  const iron=rail('dp2-iron'),slag=rail('shop-blast'),branch=rail('T10-t16-0-0'),east=rail('T10-t17-0-0');
  const lead=(points,p,q)=>{
    const ln=track(points,at),s=ln.project(p).s,t=ln.project(q).s;
    if(s>=t)throw Error('Нарушен порядок стрелок на чугуновозном пути');
    return points.filter(pt=>{const u=ln.project(pt).s;return u>s+.001&&u<t-.001}).reverse();
  };
  const pts=[...iron.slice().reverse(),...lead(slag,branch.at(-1),iron[0]),branch.at(-1),
    ...lead(branch,east.at(-1),branch.at(-1)),...east.slice().reverse(),
    duplex.world(mixerS,hotTrack),duplex.world(66,hotTrack)];
  const line=track(pts,at);
  const h=plant.halls.find(x=>x.id==='bf2_casthouse');
  const f=axes(h.x,h.z,h.angle);
  const start=line.project(f.world(h.ironHold,-h.width*.195)).s;
  const end=line.project(duplex.world(mixerS,hotTrack)).s;
  const length=end-start, stations=pts.map(p=>line.project(p).s-start);
  return {line,start,end,length,stations,pts};
}
export function carriage(T,parent,m,name,loco,kind='tgmBlue'){
  const length=loco?12.65:10.1,base=length*.31;
  const root=group(parent,name);
  const B=tools(T,root,m);
  if(loco){
    const straight=track([[-16,0],[16,0]],()=>0,()=>0);
    train(B.b,straight,{vehicles:[kind]},16,'body');
    B.box(-6.1,0,1.5,.181,2.68,.177,signal);
    for(const v of [-1,1]){
      B.drum([6.32,v*.91,1.24],[6.405,v*.91,1.24],.118,light);
      B.drum([-6.32,v*.91,1.24],[-6.405,v*.91,1.24],.10,0xed4d1a);
    }
  }else{
    underframe(B.b,(s,q,y)=>[s,y,q],length,2,col(rust),false);
    for(const k of [-1,1]){
      // Tend the ladle at the collar without blocking the lifting stirrups.
      B.box(k*1.575,0,1.354,.386,2.26,.24,steel);
      B.box(k*2.28,0,1.385,.31,1.27,.54,dark);
      for(const d of [-1,1]){
        B.bar([k*3.61,d*.81,1.384],[k*2.28,d*.5,1.923],.164,.157,steel);
        B.box(k*3.28,d*1.328,.99,.9,.044,.228,signal);
        B.box(k*3.28,d*1.37,1.038,.72,.025,.119,oil);
      }
      B.box(0,k*1.303,1.365,2.83,.17,.24,rust);
      B.drum([k*3.17,0,1.4],[k*3.17,0,1.56],.317,steel);
    }
  }
  B.finish(name);
  const trucks=[];
  for(const k of [-1,1]){
    const truck=group(parent,name+' · тележка');
    const C=tools(T,truck,m);
    for(const q of [-.97,.97]){
      C.box(0,q,.48,2.27,.13,.24,dark);
      for(const a of [-.69,.69])C.drum([a,q-.129,.46],[a,q+.129,.46],.165,iron,10);
    }
    C.finish('Рама тележки');
    const pairs=group(truck,'Колёсные пары');
    const A=tools(T,pairs,m);
    for(const a of [-.69,.69]){
      A.drum([a,-.984,.46],[a,.984,.46],.11,dark,8);
      for(const q of [-.76,.76]){
        A.drum([a,q-.096,.46],[a,q+.096,.46],.46,rail,18);
        A.drum([a,q-.118,.46],[a,q+.118,.46],.407,oil,18);
      }
    }
    A.finish('Бандажи');
    trucks.push({k,truck});
  }
  return {root,length,base,trucks,
    update(line,s){
      rollingPose(root,line,s,base);
      for(const {k,truck} of trucks)rollingPose(truck,line,s+k*base,.69);
    },
    intersects(x,z,y,extra=0) {
      const v=root.position;if(y-v.y> (loco?4.5:3.58)||y+1.7<v.y)return false;
      const e=root.matrix.elements,dx=x-v.x,dz=z-v.z;
      return Math.abs(dx*e[0]+dz*e[2])<length*.5+.36+extra &&
        Math.abs(dx*e[8]+dz*e[10])<(loco?1.94:2.02)+extra;
    }
  };
}
export const locoAhead=(10.1+12.65)/2+.58;
// The same vehicle remains on the rails through the entire cycle. Only
// its vessel can be lifted. The hook assembly hangs from the shop crane.
export function hotMetal(T,scene,path,delay){
  const {line,length,start}=path;
  const earth=group(scene,'ДП-2-бис — дуплекс-цех');
  const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  const loco=carriage(T,earth,m,'Маневровый тепловоз ТГМ',true);
  const car=carriage(T,earth,m,'Чугуновозная тележка',false);
  const house=frame(earth,'Подача чугуна в миксер',duplex);
  const material=shopMaterial(house);
  const vessel=liftingPot(T,house,material,'Чугуновозный ковш · 50 т',1.69,1.93);
  const crank=bridge(T,house,material,'Заливочный кран',-11.98,5.62,15.48,mixerS,ochre,-1);
  const hang=suspension(T,crank,material,1.94,2.21);
  const tail=tipHoist(T,crank.trolley,crank.y,material,vessel,1.69,1.93);
  const stream=freeJet(house,'В миксер',.133);
  const splash=shower(house,'Всплески у приёмной горловины',55,.57);
  const pivotHeight=1.43+1.93*.63;
  function set(t){
    const fraction=ladleRun(t),station=start+length*fraction;
    loco.update(line,station+locoAhead);car.update(line,station);
    car.root.updateMatrix();loco.root.updateMatrix();
    const p=car.root.position;
    const [x,q]=duplex.local(p.x,p.z);
    const lift=smooth(t,120,128)-smooth(t,164,174);
    const traverse=smooth(t,128,135)-smooth(t,156,163);
    const tilt=vessel.pour(t,rawLevel(t,delay),133.4,135.96,147.6,149,156);
    const pin=mix(p.y-duplex.y+pivotHeight,11.14,lift);
    const centre=mix(q,.59,traverse);
    vessel.o.position.set(x,pin,centre);
    // Car axis runs west at the stop. The pot has two identical trunnions.
    const e=car.root.matrix.elements;
    vessel.o.rotation.order='YXZ';
    vessel.o.rotation.y=Math.atan2(e[2],-e[0])-house.rotation.y;
    vessel.o.rotation.z=-Math.asin(clamp(e[1],-1,1));
    const grip=smooth(t,114.91,120)-smooth(t,174,180);
    hang(mixerS,mix(hotTrack,.59,traverse),mix(9.76,pin,grip));
    tail(pin,tilt,smooth(t,130.2,133.4)-smooth(t,156,159.22));
    const flowing=smooth(t,135.96,137)*(1-smooth(t,146,147.6));
    const lip=[x,centre+1.56*Math.cos(tilt)+.706*Math.sin(tilt),pin+.706*Math.cos(tilt)-1.56*Math.sin(tilt)];
    stream(lip,[mixerS,1.67,8.88],flowing,t);
    splash(t,[mixerS,1.67,9.17],flowing);
    material.userData.spots[0].set(mixerS,9.33,1.67,flowing*7);
    material.userData.clock.value=t;
  }
  return {earth,loco,car,vessel,path,set,crank,
    hit(x,z,y){return car.intersects(x,z,y)||loco.intersects(x,z,y)}};
}


// No.1 has its own exit at the other end of the works. Follow the surveyed
// switch into the yard, stopping short of the main line. A destination
// across the works would be conjecture, so this is only a departure.
export function firstTrain(T,scene,ground,c,delay){
  const at=(x,z)=>ground.heightAt(x,z),rail=id=>site.tracks.find(e=>e.id===id).points;
  const iron=rail(c.h.spurs.iron),slag=rail(c.h.spurs.slag),through=track(slag,at);
  const toe=through.project(iron[0]).s;
  const points=[...iron.slice().reverse(),...slag.filter(x=>through.project(x).s<toe-.03).reverse()];
  const line=track(points,at),fr=axes(c.h.x,c.h.z,c.h.angle);
  const start=line.project(fr.world(c.pour,c.ironRoad)).s;
  const length=line.length-start-locoAhead-16;
  const root=group(scene,'Подача на восточную горловину ДП-1');
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const car=carriage(T,root,m,'Чугуновоз ДП-1',false),loco=carriage(T,root,m,'Маневровый ДП-1',true);
  const vessel=liftingPot(T,car.root,m,'Ковш ДП-1',1.69,1.93);
  vessel.o.position.y=1.43+1.93*.63;
  return {earth:root,loco,car,vessel,line,start,length,set(t){
    const s=start+length*(ramp(t,0,1)*smooth(t,39,112));
    loco.update(line,s+locoAhead);car.update(line,s);
    for(const o of [car.root,loco.root])o.updateMatrix();
    vessel.fill(.045+.85*filled(t,delay));
  },hit(x,z,y){return car.intersects(x,z,y)||loco.intersects(x,z,y)}}
}