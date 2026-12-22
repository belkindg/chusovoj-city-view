// Street scenes in the prosperous years of the four settlements. The choices
// of people, poses and cars are illustrative, not records of particular trips.
import * as THREE from 'three';
import {basis} from './peak_life_mesh.js';
import {bicycle,resident,transport,contacts} from './peak_life_models.js';

// Bearings are clockwise from north. The last column is the paving rise.
// The two station platforms instead have a fixed deck datum and local axes
// shared with skalny_pit_station and ne_station.
const platform=(kind,s,q,bearing,seed,shelter=false)=>[
  kind,9630.997+s*.94655544+q*.32254115,-7783.504-s*.32254115+q*.94655544,
  bearing,seed,{deck:shelter?196.751:196.736}];
const railway=(kind,u,t,bearing,seed)=>[
  kind,14921.82477+u*.98617461+t*.16570950,-7636.15498-u*.16570950+t*.98617461,
  bearing,seed,{deck:242.30}];
const scenes=[
  ['Скальный · перед сеансом',[
    ['woman',9094.70,-7636.33,45,0,.065],
    ['man',9095.67,-7637.97,174,3,.065],
    ['woman',9096.57,-7637.02,272,6,.065],
    ['schoolboy',9096.57,-7636.09,312,4,.065],
    ['rider',9100.556,-7637.17,236,1,.065],
    ['man',9102.409,-7639.678,348,7,.065],
    ['car',9114.322,-7646.17,148.5,1,.065],
  ]],
  ['Скальный · смена у панно',[
    ['miner',9736.35,-7683.39,112,6,.043],
    ['miner',9737.91,-7683.23,226,3,.043],
    ['miner',9737.24,-7681.94,356,0,.043],
    ['miner',9731.8,-7681.6,79,5,.052],
    ['miner',9730.69,-7682.31,88,2,.054],
    ['miner',9744.95,-7681.28,271,4,0],
  ]],
  ['Скальный · у павильона',[
    platform('sit',-6.47,-7.965,161,5,true),
    platform('read',-2.86,-7.965,161,1,true),
    platform('dame',-5.96,-5.84,28,3),
    platform('passenger',-4.62,-5.18,245,4),
    platform('rail',-2.68,-4.86,132,2),
    platform('sit',1.29,-7.746,161,2),
    platform('woman',2.23,-6.77,311,6),
    platform('passenger',-13.3,-5.92,76,8),
  ]],
  ['Половинка · у школьного крыльца',[
    ['schoolgirl',12426.28,-5371.88,47,3,.071],
    ['schoolboy',12427.9,-5372.18,281,0,.071],
    ['schoolboy',12425.83,-5373.09,122,6,.071],
    ['woman',12427.39,-5373.62,199,9,.071],
    ['schoolgirl',12434.8,-5376.1,153,7,.071],
    ['schoolboy',12433.8,-5376.2,157,1,.071],
    ['schoolgirl',12434.52,-5371.52,345,2,.071],
  ]],
  ['Половинка · разнос газет',[
    ['bicycle',12582.34,-5337.81,275,2,.055],
    ['postwoman',12582.93,-5338.57,114,1,.055],
    ['man',12584.12,-5338.05,302,3,.055],
    ['passenger',12593.24,-5337.41,211,4,.09],
    ['shopper',12594.93,-5339.26,254,2,.055],
    ['woman',12587.62,-5334.45,271,7,.055],
  ]],
  ['Всесвятская · автобус на улице Спорта',[
    ['bus',15255.94,-6518.4,183,0,.131],
    ['shopper',15253.88,-6517.54,81,5,.109],
    ['schoolboy',15252.89,-6517.21,58,6,.109],
    ['woman',15252.15,-6517.53,114,0,.109],
    ['man',15251.57,-6519.14,108,2,.109],
    ['passenger',15253.62,-6520.83,93,6,.109],
    ['dame',15252.17,-6521.45,126,7,.109],
  ]],
  ['Всесвятская · пассажиры у вокзала',[
    railway('rail',-2.93,-14.97,61,3),
    railway('dame',-5.82,-18.06,105,0),
    railway('schoolboy',-5.43,-17.11,48,2),
    railway('man',-5.74,-15.92,5,1),
    railway('passenger',-2.93,-23.86,172,5),
    railway('woman',-5.41,-8.76,143,6),
    railway('passenger',-5.36,-7.39,13,9),
  ]],
  ['Всесвятская · домой из школы',[
    ['schoolgirl',15142.7,-6755.1,40,0,.055],
    ['schoolboy',15143.69,-6755.94,229,3,.055],
    ['bicycle',15143.76,-6757.35,259,4,.055],
    // The gravel ribbon spans the last bend in the school terrace. These
    // are its measured offsets over the ground in service way 289938480.
    ['woman',15139.18,-6756.18,164,5,.183],
    ['schoolboy',15140.27,-6757.15,161,1,.137],
  ]],
  ['Центральный · во дворе у поперечного проезда',[
    ['car',15416.4,-2855.7,162,0,.056],
    ['truck',15424.1,-2857.8,342,1,.056],
    ['porter',15426.18,-2854.42,117,1,.056],
    ['man',15427.16,-2855.94,238,3,.056],
    ['man',15423.55,-2853.4,11,0,.056],
    ['shopper',15413.5,-2854.16,156,4,.056],
    ['woman',15414.46,-2854.45,167,7,.056],
  ]],
];

// The two wheel contact points define the inclination of the cycle, including
// pedals, saddle and rider. The ground is never flattened to fit a figure.
function cycleFrame(p,floor) {
  function tyre(u) {
    const [x,,z]=p(u,0);
    return floor(x,z);
  }
  const rear=tyre(-.517),grade=(tyre(.587)-rear)/1.104;
  return (s,q,h=0)=>{
    const [x,,z]=p(s-h*grade,q);
    return [x,rear+(s+.517)*grade+h,z];
  };
}
function obstacle(p,kind) {
  const bike=kind==='rider'||kind==='bicycle',seat=kind==='sit'||kind==='read';
  const sack=kind==='passenger'||kind==='dame'||kind==='shopper';
  const long=bike?.893:seat?.562:kind==='porter'?.755:.2;
  const back=bike?-.86:-.176,w=bike?.167:kind==='porter'?.281:.211;
  const right=sack?.353:w;
  return [[back,-w],[long,-w],[long,right],[back,right]].map(([s,q])=>{
    const [x,,z]=p(s,q);return [x,z];
  });
}

export function build(ground,scene,{Triangles,collision,texture}) {
  const paint=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const groups=[];
  for(const [label,group]of scenes) {
    const b=new Triangles(),shade=contacts(Triangles,texture);
    for(const [kind,x,z,bearing,id,paving]of group){
      const level=(a,c)=>typeof paving==='number'?ground.heightAt(a,c)+paving:paving.deck;
      const at=[x,level(x,z),z],p=basis(at,bearing);
      let ring;
      if(kind==='car'||kind==='truck'||kind==='bus') {
        ring=transport(b,at,bearing,kind,id,level,kind==='bus',shade);
      }else{
        if(kind==='bicycle')bicycle(b,cycleFrame(p,level),bearing,id,shade);
        else resident(b,kind==='rider'?cycleFrame(p,level):at,bearing,kind,id,shade);
        ring=obstacle(p,kind);
      }
      collision.insert([ring]);
    }
    const mesh=b.mesh(paint);
    mesh.name=label;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    scene.add(mesh);
    const foot=shade.mesh();
    if(foot)scene.add(foot);
    groups.push([mesh,foot,group[0][1],group[0][2]]);
  }
  return (x,z)=>{
    for(const [mesh,foot,cx,cz]of groups) {
      const d=(x-cx)**2+(z-cz)**2;
      mesh.visible=d<440**2;
      if(foot)foot.visible=d<156**2;
    }
  };
}

export const places=[
  {title:'Смена у панно',subtitle:'Скальный · шахтный двор и мотоциклы',
    x:9733.32,z:-7679.41,heading:48,pitch:-1,fov:46,walk:true,
    aliases:'шахтёры горняки шахта Скальная каски лампы баня'},
  {title:'Перед киносеансом',subtitle:'Скальный · у клуба на Ленина',
    x:9105.292,z:-7634.935,heading:307,pitch:0,fov:45,walk:true,
    aliases:'скальный велосипед велосипедист кино кинотеатр клуб'},
  {title:'В ожидании поезда',subtitle:'Скальный · у павильона на платформе',
    x:9619.5,z:-7784.007,heading:56,pitch:-3,fov:45,walk:true,
    aliases:'Скальный станция пассажиры чемодан навес газета'},
  {title:'Ребята с ранцами',subtitle:'Половинка · школьный двор на Кирова',
    x:12430.18,z:-5368.97,heading:328,pitch:-2.4,fov:51,walk:true,
    aliases:'половинка школа школьники пионеры ученики'},
  {title:'Автобус на Спорта',subtitle:'Всесвятская · пассажиры у остановки',
    x:15249.1,z:-6509.7,heading:38,pitch:-1.6,fov:41,walk:true,
    aliases:'Всесвятская автобусная остановка ПАЗ-652 авоська'},
  {title:'Грузовик во дворе',subtitle:'Центральный · поперечный проезд',
    x:15428.35,z:-2863.75,heading:215,pitch:-1,fov:47,walk:true,
    aliases:'центральный Волга ГАЗ-21 ГАЗ-51А машины ящики разгрузка'},
];
