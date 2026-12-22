// A common clock and pedestrian levels for the running late-2007 CHMZ model.
import {accessFor} from './plant_access.js';
import {castYards,axes,duplex as U,clamp,period,RUN_SPEED,floor,inDuplex,shopBoundary,meltWalls,apronHeight} from './plant_melt_plan.js';
import {hotRoute,hotMetal,firstTrain} from './plant_hot_route.js';
import {castFloor} from './plant_cast_floor.js';
import {duplexShop} from './plant_duplex_inside.js';
import {hearthDeck,levelAt} from './plant_melt_halls.js';
import {visits,bayHint} from './plant_bay_views.js';
import {sideShops} from './plant_bays.js';
import {hits} from './plant_metal_art.js';

const F=axes(-115.5,-158,62), A=axes(86.821,-268.864,60);
const place=(title,frame,s,q,S,Q,pitch,t,level,subtitle='Внутри цеха · реконструкция')=>{
  const [x,z]=frame.world(s,q);
  return {title:'ЧМЗ · '+title,x,z,pitch,subtitle,heading:(frame.az+Math.atan2(Q-q,S-s)*180/Math.PI+360)%360,
    exact:true,workshop:true,heat:t,level};
};
const H=U.y+hearthDeck;
export const metalPlaces=[
  place('Конвертерное отделение',U,57.1,24.88,78.81,14.75,18,183),
  place('Мартеновское отделение',U,-31.45,-5.81,-16.6,4.7,10,261,H),
  place('Разливочный пролёт',U,25.64,22.7,13.55,15.71,10,346),
  place('Подготовка составов',U,-32.42,53.37,-3.13,58.78,4,427),
  place('ДП-2 бис · лётка и желоба',F,-2.11,5.14,7.19,7.38,-3,7,11.924),
  place('ДП-2 бис · чугуновоз',F,-11.27,-6.42,-5.95,-3.2,14,18),
  place('ДП-1 · литейный двор',A,-7.13,1.61,-15.42,-1.91,-4,8,12.061),
  place('ДП-1 · ковши под выпуском',A,23.05,.31,15.96,-3.9,8,18),
  place('Миксерный пролёт',U,89.5,-8.68,104,.92,22,128),
  place('Заливка конвертера',U,68.93,6.85,78.8,11.49,31,160),
  place('Передача полупродукта',U,31.72,16.93,40,15,9,237),
  place('Заливка в мартен',U,29.4,-6,13.55,3.7,11,289,H),
  place('Сифонная разливка',U,-8.46,22.38,.64,26.16,13,408),
  ...visits
];
// Append after the existing map stops so old map and tour numbers stay stable.
export const walkStarts=[
  ['ДП-2 бис · лестничная башня','19 маршей · выходы к печи',-87.79,-171.7,6.0859,180],
  ['ДП-1 · лестничная башня','12 маршей · выходы к печи',73.8963,-252.2871,6.63,180],
  ['ДП-2 бис · лестница у скипов','Нижняя площадка наклонного моста',-128.6612,-196.1363,5.7,152],
  ['ДП-2 бис · воздухонагреватели','Скобы · E вверх, Q вниз',-74.248,-168.916,6.054,-91,false,23],
  ['Дуплекс-цех · лестница миксера','Подъём на рабочую площадку',-394.6135,-4.8913,6.557,241.8],
  ['Газоочистка · лестница','От дымососов к фильтрам',-393.1032,-80.0626,6.42,74.3,true],
  ['Красный корпус · лестница','Подъём на верхнюю галерею',-573.5909,-22.548,6.6278,65.8,true],
  ['Два пролёта · лестница','Подъём от ворот',-98.1906,-90.699,6.243,241.64,true]
].map(([title,subtitle,x,z,level,heading,bay,pitch=14])=>({title:'ЧМЗ · '+title,subtitle,x,z,level,heading,bay,
  pitch,heat:8,workshop:true,exact:true}));
export function makeSteelworks(scene,ground,T,plant) {
  const yards=[...castYards.values()];
  const aprons=meltWalls.flatMap(e=>e.portals);
  const delay=c=>.11+c.channels.slice(0,-1).reduce((n,w)=>n+w.points.slice(1).reduce((v,b,i)=>{
    const a=w.points[i];return v+Math.hypot(a[0]-b[0],a[2]-b[2]);
  },0),0)/RUN_SPEED;
  const first=yards.find(c=>!c.openSkip),second=yards.find(c=>c.openSkip);
  const controls={t:9,speed:1,paused:false,enabled:false,near:false,waiting:false,period};
  let last,dirty=true,steel,through,east;
  const routes=accessFor(scene);
  const houses=new Map(), bays=sideShops(T,scene,ground,plant);
  const needShop=()=>steel??=duplexShop(T,scene,ground,plant);
  function needHouse(c){
    if(!houses.has(c.id))houses.set(c.id,castFloor(T,scene,c,ground));
    return houses.get(c.id);
  }
  function vehicle(x,z,y){return !!(through?.hit(x,z,y)||east?.hit(x,z,y))}
  function walk(x,z,feet,test){
    if(!yards.length)return;
    if(test&&(vehicle(x,z,feet??ground.heightAt(x,z))||bays.moving(x,z,feet??ground.heightAt(x,z))))return false;
    const elevated=routes.contact(x,z,feet,test);
    if(elevated!==undefined)return elevated;
    const side=bays.walk(x,z,feet,test);
    if(side!==undefined)return side;
    for(const c of yards){
      if(Math.abs(c.h.x-x)>58||Math.abs(c.h.z-z)>58)continue;
      const room=needHouse(c),[s,q]=room.axis.local(x,z);
      const ret=test?room.pass(s,q,feet):room.height(s,q,feet);
      if(ret!==undefined)return ret;
    }
    if(Math.abs(x-U.x)>161||Math.abs(z-U.z)>156)return;
    const [s,q]=U.local(x,z);
    const y=feet===undefined?undefined:feet-U.y;
    if(test&&shopBoundary(s,q,y??floor(s,q)))return false;
    if(test&&steel?.moving(s,q,y??floor(s,q)))return false;
    if(y===undefined||y<1.04)for(const gate of aprons){
      const h=apronHeight(gate,s,q,ground);
      if(h!==undefined)return test?true:h+U.y;
    }
    if(!inDuplex(s,q))return;
    const room=needShop();
    const h=levelAt(s,q),lo=floor(s,q);
    const onDeck=h!==undefined&&y!==undefined&&Math.abs(y-h)<.86;
    const base=onDeck?h:lo;
    if(!test)return U.y+base;
    if(y!==undefined&&y>lo+.82&&!onDeck)return false;
    if((h??9)<hearthDeck-.05&&!onDeck)return false;
    if(hits(room.blocks,s,q,base))return false;
    return true;
  }
  function setTime(t,pause=false){
    if(!Number.isFinite(t))return;
    controls.t=clamp(t,0,period);controls.paused=pause;controls.waiting=false;dirty=true;
  }
  function setOne(o,t,active){
    if(!o)return;
    const obj=o.root??o.earth;obj.visible=active;
    if(active&&o.shownAt!==t){o.set(t);o.shownAt=t}
  }
  function draw(time,x,z,y){
    const elapsed=last===undefined?0:clamp(time-last,0,.19);
    last=time;
    if(!yards.length)return;
    const steelDist=(U.x-x)**2+(U.z-z)**2;
    const eastDist=(A.x-x)**2+(A.z-z)**2;
    const westDist=(F.x-x)**2+(F.z-z)**2;
    const distance=Math.min(eastDist,westDist,steelDist);
    const [s,q]=U.local(x,z);
    const beside=bays.prepare(x,z);
    controls.bayHint=controls.tour?'':routes.hint(x,z,y-1.7)??(y<60&&beside?bayHint(x,z):'');
    controls.near=(beside||westDist<110**2||eastDist<92**2||s>-80&&s<143&&q>-37&&q<95||
      s>110&&s<426&&Math.abs(q)<67)&&y<85;
    if(steelDist<296**2)needShop();
    for(const c of yards)if((c.h.x-x)**2+(c.h.z-z)**2<206**2)needHouse(c);
    if(distance<562**2&&!through)through=hotMetal(T,scene,hotRoute(plant,ground),delay(second));
    if(eastDist<444**2&&!east)east=firstTrain(T,scene,ground,first,delay(first));
    const old=controls.t;
    const advancing=controls.enabled&&(controls.near||controls.tour)&&!controls.paused&&!dirty;
    let t=advancing?Math.min(period,old+elapsed*controls.speed):old;
    const apply=t=>{
      bays.draw(t);
      setOne(through,t,distance<562**2);
      setOne(east,t,eastDist<444**2);
      setOne(steel,t,steelDist<296**2);
      for(const h of houses.values())setOne(h,t,(x-h.axis.x)**2+(z-h.axis.z)**2<206**2);
    };
    apply(t);
    controls.waiting=false;
    if(!controls.tour&&advancing&&t>old&&(vehicle(x,z,y-1.7)||bays.moving(x,z,y-1.7)||steel?.root.visible&&steel.moving(s,q,y-1.7-U.y))){
      // A pedestrian can stop a shunt. Never push them through a vehicle.
      apply(old);t=old;controls.waiting=true;
    }
    controls.t=t;dirty=false;
    if(t>=period)controls.paused=true;
  }
  return {routes,bays,draw,controls,setTime,passable:(x,z,y)=>walk(x,z,y,true),heightAt:(x,z,y)=>walk(x,z,y,false),
    get through(){return through},get east(){return east},get rooms(){return houses},get steel(){return steel}};
}
