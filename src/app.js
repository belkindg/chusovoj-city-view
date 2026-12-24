import { westAlbum, westViews } from './west_guide.js';
import { cityAlbum, cityViews } from './city_views.js';
import { riverPlan, riverPlaces, riverAlbum, riverComparison, wingCard } from './river_guide.js';
import { stationViews } from './station_plan.js';
import { survey,adjacent,distantGlass,nearGlass,outline as gardenOutline } from './garden19/survey.js';
import { roofPose } from './garden19/atlas.js';
import { plotDrawer } from './garden19/ui.js';
import { views as gardenViews, pose as gardenPose, firstPlace } from './garden19/views.js';
import { base as plotBase, local as gardenLocal, city as plotToCity, buildings as plotBuildings, lot as boundary19, beds as gardenBeds, pathAxis as path19, origin as plotCentre, upstairs as upperFloor } from './garden19/plan.js';
import { walkStarts } from './plant_process.js';
import { walkDistance, climbMotion } from './plant_access.js';
import { heatPanel } from './plant_heat_controls.js';
import { createWorld } from './world.js';
import { busUI } from './bus_ui.js';
import valleyPlan from './nw_plan.json';
import { resortMap, mountainLabel } from './takman.js';
import { riverFlightFloor, blueRoof } from './mostovaya.js';
import { yardRoads } from './kosm10/paths.js';
import { houseId as kosm10Id } from './kosm10/plot.js';
import { createPlantLabels } from './plant_labels.js';
import { workshopPlaces } from './plant_inside.js';
import plantPlaces from './plant_places.json';
import { stationPlaces } from './chusovskaya.js';
import { addEducationPlaces } from './education_places.js';
import { municipalPlaces, municipalPond } from './municipal.js';
import { reviewedBuildingIds, reviewedHouses } from './reviewed_houses.js';
import { eastPlaces, siteKeys } from './east_sites.js';
import newTownCards from './newtown_cards.json';
import newTownGuide from './newtown_guide.json';
import { districtWalk } from './newtown_walk.js';
import reliefGuide from './relief_guide.json';
import oldGuide from './old_guide.json';
import yardMap from './old_plan.json';
import yardViews from './old_views.json';
import oldTown from './old_town_places.json';
import cityGuide from './city_guide.json';
import entranceViews from './entrance_views.json';
import { metalPlots } from './kosm_garages.js';
import { powerLines } from './power_lines.js';

const $ = id => document.getElementById(id);
const data = JSON.parse($('city-data').textContent);
$('city-data').remove();
data.places.push(...workshopPlaces, ...plantPlaces, ...(data.transport?.places ?? []), ...stationPlaces, ...municipalPlaces);
data.places.push({title:'Космонавтов, 10',subtitle:'Двор, оба подъезда и аптека',x:-264.7,z:1588.6,heading:33,pitch:10.5});
data.places.push(...walkStarts,firstPlace);
const saturn=data.places.find(place=>place.title==='Торговый центр «Сатурн»');
if(saturn)Object.assign(saturn,{pitch:16,fov:54,album:'mall'});
data.places.push(...districtWalk,...eastPlaces,...newTownGuide.points,...reliefGuide.points);
data.places.push(...[
  {title:'Такман',pair:'air',subtitle:'Горнолыжный курорт · вид на трассы и базу',x:-2328,z:-6860,heading:75,pitch:-2,fov:44,fly:88},
  {title:'Такман · главный корпус',pair:'base',subtitle:'Кафе и прокат у подножия',x:-2061,z:-6875,heading:88,pitch:5,fov:44,fly:8},
  {title:'Такман · центральный подъёмник',pair:'side',subtitle:'Нижняя станция у учебного склона',x:-2031,z:-6813,heading:67,pitch:10,fov:48},
  {title:'Такман · западный подъёмник',pair:'lift',subtitle:'Бугель и старт подъёма на хребет',x:-2229,z:-6976,heading:67,pitch:10,fov:55},
  {title:'Такман · вершина',pair:'peak',subtitle:'Вид вниз вдоль бугелей',x:-1322,z:-7210,heading:244,pitch:-9,fov:47,fly:10},
  {title:'Такман · сноупарк',pair:'park',subtitle:'Трамплины и фигуры на склоне',x:-1882,z:-6922,heading:46,pitch:7,fov:43,fly:9},
  {title:'Такман · въезд',pair:'parking',subtitle:'Гостиницы и нижняя парковка',x:-2027,z:-6681,heading:349,pitch:1,fov:52}
].map(place=>({...place,takman:true})));
data.places.push(
  {title:'Южная · остановка РМЗ',pair:'west',subtitle:'Павильоны и переход у бокового проезда',x:-690,z:-996,heading:101,pitch:0,fov:50,walk:true},
  {title:'Южная · заводской тупик',pair:'south',subtitle:'Вдоль заводских путей к проходной ЧМЗ',x:-580.2,z:-971.5,heading:83,pitch:-3,fov:49,fly:2.3},
  {title:'Южная · заводской въезд',pair:'gate',subtitle:'Боковой проезд, ворота и настил переезда',x:-519,z:-1002,heading:112,pitch:0,fov:51,fly:3.2},
  {title:'Южная · эстакада',pair:'trestle',subtitle:'Трубопровод и складские корпуса на Южной, 10К',x:-473,z:-1005.6,heading:78,pitch:3,fov:50,walk:true},
  {title:'Южная · ЖБК-5',pair:'factory',subtitle:'Синие козырьки и остановка у Коммунальной',x:-68,z:-1073,heading:129,pitch:3,fov:50,fly:2.4},
  {title:'Южная · Сальто',pair:'shop',subtitle:'Магазин у перекрёстка с Коммунальной',x:114,z:-1038,heading:87,pitch:2,fov:48,walk:true},
  {title:'Южная · арочные склады',pair:'arches',subtitle:'Склады и мебельный магазин возле АЗС',x:296,z:-886,heading:180,pitch:1,fov:51,fly:2.7},
  {title:'Мостовая · под железнодорожным мостом',pair:'rail',subtitle:'Вдоль береговой ветки у Чусовой',x:832.5,z:395.9,heading:259.5,pitch:4,fov:51,walk:true},
  {title:'Береговая · проезд под мостом',pair:'bank',subtitle:'Пролёт железной дороги со стороны Нового города',x:824,z:656.3,heading:82.4,pitch:3,fov:53,walk:true},
  {title:'Железнодорожный мост через Чусовую',pair:'deckstart',subtitle:'Северный устой со стороны Мостовой',x:801.1,z:378,heading:170,pitch:1,fov:50,walk:true}
);
data.places.push(
  {title:'ЛЭП у моста через Чусовую',pair:'wire',subtitle:'110 кВ · над путями у берега',x:51,z:481,heading:118,pitch:6,fov:40,fly:8.1},
  {title:'ЛЭП на склоне',pair:'slope',subtitle:'110 кВ · решётчатая опора у дороги',x:2581.72,z:644.61,heading:320.3,pitch:13,fov:51},
  {title:'ЛЭП в Новом городе',pair:'newtown',subtitle:'35 кВ · у мечети и парка',x:1033.15,z:3092.46,heading:185.8,pitch:8,fov:48},
  {title:'ЛЭП в Лямино',pair:'westline',subtitle:'110 кВ · переход через улицу',x:-5268.98,z:422.09,heading:33.9,pitch:11,fov:51},
  {title:'ЛЭП у Калино',pair:'corridor',subtitle:'220 кВ · подход к подстанции',x:-6418,z:2378,heading:255,pitch:-9,fov:39,fly:58},
  {title:'ЛЭП на просеке',pair:'k500',subtitle:'500 кВ · раздельные опоры у Калино',x:-6793,z:1786,heading:330,pitch:8,fov:42,fly:38}
);
for (const v of stationViews){
  const place=data.places.find(p=>p.title===v.title);
  if(place)Object.assign(place,v);
  else data.places.push(v);
}
const tchaikovsky=data.places.find(place=>place.title==='Улица Чайковского');
if(tchaikovsky)Object.assign(tchaikovsky,{subtitle:'Дом 8 и соседние пятиэтажки',x:551,z:2500,heading:272,pitch:6,fov:45});
const hospital=data.places.find(p=>p.title==='Городская больница');
if(hospital)Object.assign(hospital,{aliases:'Горбольница Чусовская районная больница Некрасова 1',oldView:'hospital',pitch:6,fov:62,walk:true});
const railPlatform=data.places.find(p=>p.title==='Архиповка'&&p.subtitle==='Железнодорожная платформа');
if(railPlatform)railPlatform.title='Платформа Архиповка';
data.places.push(...oldGuide.points,...cityGuide.points,...riverPlaces);
const inspectedViews=cityViews(data.places);
addEducationPlaces(data.places,cityGuide.addresses);
data.places.push(...(data.peakPlaces??[]),...(data.nePlaces??[]),...(data.valleyPlaces??[]),...(data.forestPlaces??[]));
westViews(data.places,inspectedViews);
if (municipalPond) data.water[municipalPond.index] = [municipalPond.outline.flat()];
const canvas = $('world');
// Automated runs (headless Chrome under Playwright) only emulate pointer lock: a real lock in a hidden
// headless window clips the user's system cursor to that window on Windows.
if (navigator.webdriver) {
  let lockedElement = null;
  const setLock = element => {
    lockedElement = element;
    document.dispatchEvent(new Event('pointerlockchange'));
  };
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => lockedElement });
  canvas.requestPointerLock = () => {
    setLock(canvas);
    return Promise.resolve();
  };
  document.exitPointerLock = () => {
    if (lockedElement) setLock(null);
  };
  document.addEventListener('keydown', event => {
    if (event.code === 'Escape' && lockedElement) setLock(null);
  });
}
const welcome = $('welcome');
const start = $('start');
const mapDialog = $('map-dialog');
const helpDialog = $('help-dialog');
const buildings = Object.entries(data.architecture).filter(([id, model]) => model.byPhoto && !reviewedBuildingIds.has(id));
function indexStreetCards(){
 for (const [,,rings,key] of data.buildings.concat(cityGuide.additional)) {
  const card=newTownCards[key]||oldGuide.cards[key]||cityGuide.cards[key];
  if(!card)continue;
  const outline=[];
  for(let i=0;i<rings[0].length;i+=2)outline.push([rings[0][i],rings[0][i+1]]);
  const center=[0,1].map(j=>outline.reduce((sum,a)=>sum+a[j],0)/outline.length);
  const radius=120+Math.max(...outline.map(([x,z])=>Math.hypot(x-center[0],z-center[1])));
  buildings.push([String(key),{...card,outline,center,range2:radius*radius}]);
 }
}
for (const house of reviewedHouses) {
  for (const wing of house.wings) {
    const center = [0,1].map(axis => wing.outline.reduce((sum,p) => sum+p[axis],0)/wing.outline.length);
    buildings.push([house.id,{
      center,outline:wing.outline,addressLabel:house.id==='402596265'?'Коммунистическая, 12 · у банка':house.address,floors:house.facts,year:wing.year,
      use:data.architecture[wing.key]?.use || '',observed:true,panorama:house.panorama,reviewId:wing.east?null:house.id, oldTown:house.oldTown, supplement:house.supplement,gallery:house.gallery,basis:house.basis,
      ...wingCard(house,wing),
    }]);
  }
}
for(const {key,center,outline,name,facts,panorama} of oldTown.sites){
  buildings.push([key,{center,outline,addressLabel:name,floors:facts,observed:true,panorama,oldTown:true}]);
}
const touch = matchMedia('(pointer: coarse)').matches;
const keys = new Set();
const radians = Math.PI / 180;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const miniScales = [0.22, 0.34, 0.53, 0.83, 1.3, 2.05];
const scaleDistances = [10000, 5000, 2000, 1000, 500, 250, 200, 100, 50, 25, 20, 10, 5];
const movementKeys = {
  KeyW: 'KeyW', KeyS: 'KeyS', KeyA: 'KeyA', KeyD: 'KeyD',
  ArrowUp: 'LookUp', ArrowDown: 'LookDown', ArrowLeft: 'LookLeft', ArrowRight: 'LookRight',
  ShiftLeft: 'Shift', ShiftRight: 'Shift',
  // flight only (F): up / down
  Space: 'Up', KeyE: 'Up', PageUp: 'Up', KeyC: 'Down', KeyQ: 'Down', PageDown: 'Down',
};

function updateScaleBar(element, { zoom, width }) {
  const desiredWidth = Math.min(112, width * 0.45);
  const distance = scaleDistances.find(meters => meters * zoom <= desiredWidth) ?? scaleDistances.at(-1);
  const label = distance >= 1000 ? `${distance / 1000} км` : `${distance} м`;
  if (element.firstElementChild.textContent !== label) element.firstElementChild.textContent = label;
  element.lastElementChild.style.width = `${(distance * zoom).toFixed(2)}px`;
}

import {forestInspector} from './woodland.js';
function makeMap(data) {
  const terrain = document.createElement('canvas');
  [terrain.width, terrain.height] = data.west.surface.size;
  const colors = data.west.surface.colors;
  const terrainContext = terrain.getContext('2d');
  const pixels = terrainContext.createImageData(terrain.width, terrain.height);
  for (let i = 0; i < terrain.width * terrain.height; i++) {
    const light = 0.43;
    pixels.data.set([
      141 + colors[i * 3] * light,
      145 + colors[i * 3 + 1] * light,
      128 + colors[i * 3 + 2] * light, 255,
    ], i * 4);
  }
  terrainContext.putImageData(pixels, 0, 0);
  const features = {
    water: new Path2D(), buildings: new Path2D(), studied: new Path2D(), rail: new Path2D(), path: new Path2D(),
    street: new Path2D(), avenue: new Path2D(), bridge: new Path2D(),
  };
  function path(target, coords, close) {
    target.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) target.lineTo(coords[i], coords[i + 1]);
    if (close) target.closePath();
  }
  const yardLayers=yardMap.map(rows=>{
    const shape=new Path2D();
    for(const line of rows)path(shape,line,true);
    return shape;
  });
  const periods={};
  for(const [era,layer] of Object.entries(data.neEpochs??{})){
    const paths=periods[era]={houses:new Path2D(),ponds:new Path2D()};
    for(const ring of layer.ponds??[])if(ring.length)path(paths.ponds,ring,true);
    for(const ring of layer.footprints)if(ring.length)path(paths.houses,ring,true);
    for(const [kind,,,bridge,,coords] of layer.roads){
      const type=bridge&&kind!=='rail'?'bridge':kind;
      if(coords.length)path(paths[type]??=new Path2D(),coords);
    }
  }
  const fields=valleyPlan.fields.map(([color,p])=>{
    const shape=new Path2D();path(shape,p.flat(),true);
    return [shape,'rgb('+color.join(',')+')'];
  });
  const gardens=new Path2D(),gates=new Path2D(),entries=new Path2D();
  for(const p of valleyPlan.plots)path(gardens,p.flat(),true);
  for(const [,p] of valleyPlan.fences)path(gates,p.flat());
  for(const [,p] of valleyPlan.paths)path(entries,p.flat());
  const sivkova=new Path2D();
  if(data.sivkovaRoad)path(sivkova,data.sivkovaRoad,true);
  const streams=new Path2D();
  for(const line of data.neStreams??[])path(streams,line);
  const renderRiverPlan=riverPlan(features,path,streams);
  const perimeter = new Path2D();
  if(data.walkOutline)path(perimeter,data.walkOutline,true);
  const border = new Path2D(), plots = new Path2D(), walkway = new Path2D();
  const lines=new Path2D(),pylons=new Path2D();
  for(const [a,b] of powerLines.links){
    const [x,z]=powerLines.nodes[a],[u,v]=powerLines.nodes[b];
    lines.moveTo(x,z);lines.lineTo(u,v);
  }
  for(const [x,z,,kind]of powerLines.nodes)if(kind!=='portal'&&kind!=='yard')pylons.rect(x-2.2,z-2.2,4.4,4.4);
  const onMap=ring=>ring.flatMap(p=>plotToCity(...p));
  path(border,onMap(boundary19),true);path(walkway,onMap(path19));
  for(const ring of Object.values(gardenBeds))path(plots,onMap(ring),true);
  for(const ring of Object.values(plotBuildings))path(features.studied,onMap(ring),true);
  for(const house of [...survey,...adjacent,...distantGlass,...nearGlass])path(features.buildings,onMap(gardenOutline(house)),true);
  for (const rings of data.water) {
    for (const ring of rings) path(features.water, ring, true);
  }
  for(const ring of data.neFootprints??[])path(features.studied,ring,true);
  for (const [, , rings, id] of data.buildings.concat(cityGuide.additional)) {
    if (reviewedBuildingIds.has(String(id))) continue;
    for (const ring of rings) path(data.architecture[id]?.byPhoto || siteKeys[id] || oldGuide.cards[id]?.panorama || cityGuide.cards[id]?.panorama ? features.studied : features.buildings, ring, true);
  }
  for(const {ring} of metalPlots)path(features.buildings,ring.flat(),true);
  for(const {outline} of oldTown.sites)path(features.studied,outline.flat(),true);
  path(features.buildings,blueRoof.flat(),true);
  for (const house of reviewedHouses) {
    for (const wing of house.wings) path(features.studied,wing.outline.flat(),true);
  }
  for (const [kind, , , bridge, , coords] of data.roads.concat(data.neMapRoads??[])) {
    if(!coords.length)continue;
    if(kind==='street' && coords[0]===-264.5 && coords[1]===1583.4 && coords[2]===-250.4)continue;
    path(features[bridge && kind !== 'rail' ? 'bridge' : kind], coords, false);
  }
  for(const [points] of yardRoads.slice(2,8))path(features.street,points.flat(),false);

  const [left, top, right, bottom] = data.bounds;
  const pins = data.places.map((place,i)=>({place,i})).filter(({place})=>!place.studio);
  const offsets=[[13,-13],[-13,-13],[13,13],[-13,13],[0,-28],[28,0],[0,28],[-28,0],
    [27,-27],[-27,-27],[27,27],[-27,27]];
  // localZoom: minimap around the player; otherwise overview, optionally zoomed/panned by view {scale, cx, cz}
  function draw(target, player, localZoom, view) {
    const width = target.clientWidth;
    const height = target.clientHeight;
    if (!width || !height) return null;
    const density = Math.min(2, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (target.width !== pixelWidth || target.height !== pixelHeight) {
      target.width = pixelWidth;
      target.height = pixelHeight;
    }
    const ctx = target.getContext('2d');
    const overview = localZoom === undefined;
    const fit = Math.min((width - 48) / (right - left), (height - 34) / (bottom - top));
    const zoom = localZoom ?? fit * (view?.scale ?? 1);
    const centerX = overview ? (view?.cx ?? (left + right) / 2) : player.x;
    const centerZ = overview ? (view?.cz ?? (top + bottom) / 2) : player.z;
    const tx = width / 2 - centerX * zoom;
    const ty = height / 2 - centerZ * zoom;
    const px = x => x * zoom + tx;
    const py = z => z * zoom + ty;
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    ctx.fillStyle = '#e4e3d1';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.transform(zoom, 0, 0, zoom, tx, ty);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.drawImage(terrain, ...data.west.min.map(v=>v-data.terrain.step/2), terrain.width * data.terrain.step, terrain.height * data.terrain.step);
    const forestMode=overview&&view.inspect&&!player.studio;
    if(!forestMode&&px(-3200)>0&&px(-9000)<width&&py(-1400)>0&&py(-7500)<height){
      ctx.save();
      ctx.globalAlpha=.118;
      for(const [p,c] of fields){ctx.fillStyle=c;ctx.fill(p);}
      if(zoom>=.24){
        ctx.globalAlpha=.38;ctx.fillStyle='#7d9054';ctx.fill(gardens);
        ctx.lineWidth=Math.max(1.12,.55/zoom);ctx.strokeStyle='#fdf9eb';ctx.stroke(entries);
        ctx.globalAlpha=zoom>=.42?.52:.27;ctx.lineWidth=Math.max(.32,.52/zoom);
        ctx.strokeStyle='#8f795c';ctx.stroke(gates);
      }
      ctx.restore();
    }
    renderRiverPlan(ctx,zoom);
    ctx.fillStyle = '#88b4b6';
    ctx.fill(features.water, 'evenodd');
    const era=view?.era??player.era??'historic',layer=periods[era];
    if(layer)ctx.fill(layer.ponds,'evenodd');
    ctx.strokeStyle='#75a4ad';ctx.lineWidth=Math.max(1.6,.85/zoom);ctx.stroke(streams);
    ctx.fillStyle = '#b6ac97';
    ctx.fill(features.buildings, 'evenodd');
    if(zoom>=.16&&px(-1450)<width&&px(3300)>0&&py(-3400)<height&&py(1150)>0){
      ctx.fill(yardLayers[2],'evenodd');
      ctx.fillStyle='#f2ead6';ctx.fill(yardLayers[0],'evenodd');
      if(zoom>=.25){ctx.fillStyle='#faf5e8';ctx.fill(yardLayers[1],'evenodd');}
    }
    if(zoom >= .27) {
      ctx.fillStyle='#e4e4c7';ctx.fill(border);
      ctx.strokeStyle='#54745c';ctx.lineWidth=.8/zoom;ctx.stroke(border);
      ctx.fillStyle='#8fa06c';ctx.fill(plots);ctx.strokeStyle='#a99b88';ctx.lineWidth=.86;ctx.stroke(walkway)
    }
    ctx.fillStyle = '#9f5c4f';
    ctx.fill(features.studied, 'evenodd');
    if(layer)ctx.fill(layer.houses,'evenodd');
    if(zoom>=.16){ctx.fillStyle='#f8f5e9';ctx.fill(sivkova);}
    if(px(-2670)<width && px(-925)>0 && py(-7470)<height && py(-6390)>0)resortMap(ctx,zoom);
    for (const [kind, tone, thickness] of [
      ['rail', '#b0a397', 0.8], ['path', '#f4eddb', 0.8], ['street', '#f8f5e9', 1.15],
      ['avenue', '#b8a78d', 2.4], ['avenue', '#fffcf1', 1.55], ['bridge', '#fff7df', 1.4],
    ]) {
      ctx.strokeStyle = tone;
      ctx.lineWidth = thickness / zoom;
      ctx.stroke(features[kind]);
      if(layer?.[kind])ctx.stroke(layer[kind]);
    }
    if(zoom>=.16){
      ctx.strokeStyle='#5e536c99';ctx.lineWidth=.83/zoom;ctx.stroke(lines);
      ctx.fillStyle='#605866';ctx.fill(pylons);
    }
    // Never project present-day roads or historic building silhouettes over
    // a dated satellite scene. Keep the map as the urban survey background.
    if(forestMode)view.inspect(ctx,zoom);
    if (overview) {
      ctx.strokeStyle = '#6d8071';
      ctx.lineWidth = 1.2 / zoom;
      ctx.setLineDash([5 / zoom, 4 / zoom]);
      if(data.walkOutline)ctx.stroke(perimeter);
      else ctx.strokeRect(left, top, right - left, bottom - top);
    }
    ctx.restore();
    const markers = [];
    const group=overview && !forestMode && (view.settlements||view.forest||view.west) && view.matches && zoom<.15;
    const valley=overview && !forestMode && zoom<.34 && zoom>=.071 && (!view.matches||view.valley)
      && px(-3400)>0 && px(-8100)<width && py(-1680)>0 && py(-9010)<height;
    if (group||valley) {
      // At district scale a named pin is easier to pick than a pile of street numbers.
      ctx.save();
      ctx.font='600 12px "Segoe UI",sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      const bar=$('settlement-walk').parentElement;
      const floor=bar.offsetTop+bar.offsetHeight+14;
      const anchors=(view.matches??pins).filter(r=>r.place.areaPin&&(group||r.place.valley));
      for(const {place,i} of anchors){
        const ax=px(place.x),ay=py(place.z);
        if(ax<0||ax>width||ay<0||ay>height)continue;
        const half=Math.ceil(ctx.measureText(place.areaPin).width/2)+10;
        // Villages along the Usolka can be only a few pixels apart.
        // Keep the marker at its real coordinates and move the label.
        let best=null;
        for(const dy of [-22,22,-50,50,-78,78,-106,106,-134,134]){
          const y=clamp(ay+dy,floor,height-15);
          for(let k=0;k<=(view.west?14:0);k++){
            const x=clamp(ax+Math.ceil(k/2)*(k%2?-24:24),half+6,width-half-6);
            const cost=(x-ax)**2+(y-ay)**2;
            if((best&&cost>=best.cost)||(x-half<121&&y>height-44)||(x+half>width-50&&y<81))continue;
            if(markers.some(m=>m.half&&Math.abs(x-m.x)<half+m.half+5&&Math.abs(y-m.y)<26)||
               anchors.some(({place:p})=>Math.abs(x-px(p.x))<half+5&&Math.abs(y-py(p.z))<16))continue;
            best={x,y,half,cost};
          }
        }
        if(best||view.west)markers.push({x:ax,y:ay,half:0,...best,ax,ay,place,i});
      }
      for(const {x,y,ax,ay} of markers){
        ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(x,y);
        ctx.lineWidth=1.5;ctx.strokeStyle='#254a41';ctx.stroke();
        ctx.beginPath();ctx.arc(ax,ay,4.6,0,2*Math.PI);
        ctx.fillStyle='#22594d';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff9ea';ctx.stroke();
      }
      for(const {x,y,half,place} of markers){
        if(!half)continue;
        ctx.beginPath();ctx.roundRect(x-half,y-11,half*2,22,7);
        ctx.fillStyle='#fffcf1';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#628575';ctx.stroke();
        ctx.fillStyle='#183e36';ctx.fillText(place.areaPin,x,y+.3);
      }
      ctx.restore();
    }
    if (overview&&!group&&!forestMode) {
      const numbers=[];
      // Keep the number close to its actual position. More labels become
      // visible as the user zooms in or narrows the search.
      const coarse=!view.matches && zoom<.16;
      for(const {place,i} of view.matches ?? pins) {
        if(place.era&&place.era!==era || valley&&place.valley)continue;
        const ax = px(place.x);
        const ay = py(place.z);
        if(!(ax>=0 && ay>=0 && ax<=width && ay<=height))continue;
        if(coarse && markers.some(m=>Math.hypot(m.ax-ax,m.ay-ay)<28))continue;
        const free=([dx,dy])=>{
          const x=ax+dx,y=ay+dy;
          if(x<12||y<12||x>width-12||y>height-12)return false;
          if((x>width-52&&y<73)||(x<120&&y>height-52))return false;
          if(!player.studio && Math.hypot(x-px(player.x),y-py(player.z))<22)return false;
          return !markers.some(m=>m.half?Math.abs(x-m.x)<m.half+14&&Math.abs(y-m.y)<25:Math.hypot(x-m.x,y-m.y)<24);
        };
        const spot=(view.matches?.length<=20&&offsets.find(([dx,dy])=>free([dx,dy])&&
          !view.matches.some(({place:p})=>Math.hypot(ax+dx-px(p.x),ay+dy-py(p.z))<12)))||offsets.find(free);
        if(!spot)continue;
        const x=ax+spot[0], y=ay+spot[1];
        const marker={ x, y, ax, ay, place, i };markers.push(marker);numbers.push(marker);
      }
      for(const {x,y,ax,ay} of numbers){
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(x, y);
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#49685a';
        ctx.stroke();
      }
      for(const {x,y,i} of numbers){
        ctx.fillStyle = '#285646';
        ctx.strokeStyle = '#fffaf0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffaf0';
        ctx.font = i>=999?'600 8px Segoe UI, sans-serif':i>=99?'600 10px Segoe UI, sans-serif':'600 11px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(i + 1, x, y + 0.5);
      }
    }
    ctx.save();
    if(!player.studio&&!forestMode)player.transit?.plan(ctx,px,py,zoom,width,height);
    if (player.studio) ctx.globalAlpha = 0;
    ctx.translate(px(player.x), py(player.z));
    ctx.rotate(player.heading);
    ctx.fillStyle = '#225744';
    ctx.strokeStyle = '#fffdf2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(7, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 7);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
    return { width, height, zoom, fit, x: screen => (screen - tx) / zoom, z: screen => (screen - ty) / zoom, markers };
  }
  return draw;
}

async function run() {
  const status = start.querySelector('span');
  const world = await createWorld(canvas, data, async (label, progress) => {
    status.textContent = label + '…';
    start.style.setProperty('--loaded', progress + '%');
    // Give Chrome an opportunity to paint and handle input between build stages.
    await new Promise(resolve => setTimeout(resolve, 20));
  });
  // Include relocated outlines and the houses built after the street survey.
  indexStreetCards();
  const plantLabels = createPlantLabels(world, $('plant-tooltip'));
  const drawMap = makeMap(data);
  const mini = $('minimap');
  const big = $('bigmap');
  const zoomIn = $('mini-zoom-in');
  const zoomOut = $('mini-zoom-out');
  const player = { x: 0, z: 0, y: 0, heading: 0, pitch: 0, get era(){return world.eastEra;} };
  const [left, top, right, bottom] = data.bounds;
  let walking = false;
  let activePlace;
  let lastModel;
  let mapCoordinates;
  let drag;
  let miniLevel = 2;
  // flight (F): free camera above the ground, no building collisions; landing glides to the nearest walkable point
  let flying = false;
  let landing = null;     // {x, z} while gliding down after the flight
  let climbTo = null;     // takeoff: rise to this height unless the user steers up or down
  let notice = null;      // {text, until}: a short message in the location badge
  const flight = { floor: 1.2, ceiling: 1500, takeoff: 30 };
  // the flight may leave the walk area: up to 500 m short of the terrain edge (the ground stays under the camera) (user 08.12.2026: the whole visible area)
  const terrainEnd = (axis) => data.terrain.min[axis] + data.terrain.step * (data.terrain.size[axis] - 1);
  const sky = [data.terrain.min[0] + 500, data.terrain.min[1] + 500, terrainEnd(0) - 500, terrainEnd(1) - 500];
  const inSky = (x, z) => [clamp(x, Math.min(left, sky[0]), Math.max(right, sky[2])),
    clamp(z, Math.min(top, sky[1]), Math.max(bottom, sky[3]))];

  let miniView;
  const bigView = { scale: 1, cx: (left + right) / 2, cz: (top + bottom) / 2 };

  function updateMiniMap() {
    if (player.studio) return;
    miniView = drawMap(mini, player, miniScales[miniLevel]);
    if (miniView) updateScaleBar($('mini-scale'), miniView);
  }

  function zoomMiniMap(delta) {
    miniLevel = clamp(miniLevel + delta, 0, miniScales.length - 1);
    zoomIn.disabled = miniLevel === miniScales.length - 1;
    zoomOut.disabled = miniLevel === 0;
    updateMiniMap();
  }
  zoomIn.addEventListener('click', () => zoomMiniMap(1));
  zoomOut.addEventListener('click', () => zoomMiniMap(-1));
  let lastWheel = -Infinity;
  $('mini-viewport').addEventListener('wheel', event => {
    if (!event.deltaY || event.ctrlKey) return;
    event.preventDefault();
    if (event.timeStamp - lastWheel < 100) return;
    lastWheel = event.timeStamp;
    zoomMiniMap(event.deltaY < 0 ? 1 : -1);
  }, { passive: false });

  const flightGround=()=>world.heightAt(player.x,player.z,riverFlightFloor(player.x,player.z,player.y));
  const eraButton=$('east-era');
  const inEast=()=>!player.studio&&player.x>=7700&&player.x<17900&&player.z< -1400;
  eraButton.addEventListener('click',switchEast);
  const seasonButton=$('mountain-season');
  seasonButton.addEventListener('click',()=>{
    world.takman.setWinter(!world.takman.winter);
    showLocation();
  });
  function showLocation() {
    eraButton.hidden=!inEast();
    if(!eraButton.hidden){
      const old=world.eastEra==='historic';
      eraButton.firstElementChild.textContent=old?'1960–70-е':'Прежний вид';
      eraButton.title=old?'Вернуть прежний вид посёлков (T)':'Показать посёлки в годы расцвета (T)';
    }
    seasonButton.hidden=!!player.studio || Math.hypot(player.x+1770,player.z+7040)>1350;
    if(!seasonButton.hidden){
      seasonButton.textContent=world.takman.winter?'Лето':'Зима';
      seasonButton.title=world.takman.winter?'Показать Такман летом':'Показать Такман зимой';
    }
    if (player.studio) {
      $('street').textContent = activePlace.title + ' · отдельный макет';
      $('street').title = 'Место установки не установлено. M — вернуться на карту';
      $('altitude').hidden = true;
      return;
    }
    const nearPlace = activePlace && Math.hypot(player.x - activePlace.x, player.z - activePlace.z) < 86;
    const road = mountainLabel(player.x,player.z) || world.nearestStreet(player.x, player.z);
    const [lon, lat, lonM, latM] = data.origin;
    const message = notice && performance.now() < notice.until ? notice.text : '';
    $('street').textContent = message || (nearPlace ? activePlace.title : road || 'Чусовой');
    $('street').title = `${(lat - player.z / latM).toFixed(6)}, ${(lon + player.x / lonM).toFixed(6)}`;
    const altitude = $('altitude');
    altitude.hidden = !flying;
    if (flying) altitude.textContent = `${Math.round(player.y - flightGround())} м над землёй`;
  }

  function showBuilding() {
    let model;
    let modelId;
    let score = Infinity;
    const forwardX = Math.sin(player.heading);
    const forwardZ = -Math.cos(player.heading);
    for (const [id, candidate] of buildings) {
      if(candidate.range2 && (candidate.center[0]-player.x)**2+(candidate.center[1]-player.z)**2>candidate.range2) continue;
      // A long wall can fill the view even when the centre of the house is far off-screen.
      if (candidate.outline) {
        const ring=candidate.outline;
        for (let i=0;i<ring.length;i++) {
          const [x,z]=ring[i], [x1,z1]=ring[(i+1)%ring.length];
          const ax=x-player.x, az=z-player.z, ex=x1-x, ez=z1-z;
          const det=forwardX*ez-forwardZ*ex;
          if (Math.abs(det)<1e-8) continue;
          const t=(ax*forwardZ-az*forwardX)/det;
          const distance=(ax*ez-az*ex)/det;
          if (t>=0 && t<=1 && distance>0 && distance<Math.min(score,120)) {
            score=distance; model=candidate; modelId=id;
          }
        }
      }
      const dx = candidate.center[0] - player.x;
      const dz = candidate.center[1] - player.z;
      const distance = Math.hypot(dx, dz);
      const facing = (dx * forwardX + dz * forwardZ) / Math.max(1, distance);
      if (distance > 120 || facing < 0.893) continue;
      const rank = distance + 310 * (1 - facing);
      if (rank < score) {
        model = candidate;
        modelId = id;
        score = rank;
      }
    }
    if (!walking) return;
    $('building-card').hidden = !model;
    if (!model || model === lastModel) return;
    lastModel = model;
    $('building-address').textContent = model.addressLabel || `Ленина, ${model.address}`;
    $('building-use').textContent = model.use;
    $('building-floors').textContent = model.floors;
    $('building-style').textContent = [model.style, model.year].filter(Boolean).join(' · ');
    $('building-basis').textContent = model.basis || (model.series
      ? `Типовая серия ${model.series} · фасад по проекту серии`
      : model.observed
      ? [model.panorama ? 'Фасад сверён по панораме' : 'Фасад сверён по фото',
        model.panorama?.date || model.referenceDate].filter(Boolean).join(' · ')
      : 'Форма и детали по снимкам');
    const inAtlas = data.atlas && model.photoIds?.length;
    const link = $('building-source');
    link.hidden = !model.reviewId && !inAtlas && !model.photo && (!model.source || Boolean(model.panorama));
    link.textContent = model.reviewId ? 'Макет и снимки ↗' : inAtlas ? 'Снимки в атласе ↗' : model.photo ? 'Фотографии ↗' :
      model.source?.startsWith('https://www.openstreetmap.org/way/') ? 'Контур в OpenStreetMap ↗' : 'Сведения о здании ↗';
    link.href = model.reviewId===kosm10Id ? 'Космонавтов, 10 — дом и двор.html'
      : model.reviewId ? `${model.gallery || (model.supplement ? 'Старый город — дополнение' : model.oldTown ? 'Дома Старого города' : 'Макеты домов Чусового')}.html#${model.reviewId}`
      : inAtlas ? `Фотоархив/Атлас.html?building=${modelId}` : model.photo || model.source || '#';
    const panoramaLink = $('building-panorama');
    panoramaLink.hidden = !model.panorama;
    panoramaLink.textContent = model.panorama ? `Панорама · ${model.panorama.source} ↗` : '';
    if (model.panorama) panoramaLink.href = model.panorama.url;
    else panoramaLink.removeAttribute('href');
    if (model.secondView) {
      link.hidden=false;
      link.textContent='Панорама · '+model.secondView.source+' ↗';
      link.href=model.secondView.url;
    }
    if(model.riverView==='chekhov'){
      link.textContent='Библиотека им. Чехова ↗';
      link.href=model.source;
    }
    const comparison=$('building-change'),relief=reliefGuide.comparisons[modelId];
    const surveyed=model.riverView||(String(modelId)==='230732719'?'b2t':'');
    if(surveyed){
      comparison.hidden=false;
      comparison.href=riverAlbum+'#'+surveyed;
      return;
    }
    const old=oldGuide.comparisons[modelId],city=cityGuide.comparisons[modelId];
    const view=city||old||relief||newTownGuide.comparisons[modelId];
    comparison.hidden=!view;
    if(view)comparison.href=(city?'Чусовой — районы и улицы':old?'Старый город — улицы и дворы':relief?'Дома и гаражи Чусового':'Новый город — здания')+'.html#'+view;
    if(String(model.reviewId)==='332896106')link.hidden=true;
  }

  function findGround(x, z, forward) {
    x = clamp(x, left + 1, right - 1);
    z = clamp(z, top + 1, bottom - 1);
    if (world.passable(x, z)) return [x, z];
    for (const radius of [0.5, 1.5, 3.5, 7, 14, 25, 45, 72, 110, 160, 230, 320]) {   // far rings: landing on wide halls / water
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8+(forward===undefined?0:Math.PI-forward);
        const px = x + radius * Math.sin(a);
        const pz = z + radius * Math.cos(a);
        if (world.passable(px, pz) && (forward===undefined ||
            world.passable(px+2*Math.sin(forward),pz-2*Math.cos(forward)))) return [px, pz];
      }
    }
    return null;
  }

  let eyeLift = 1.7;   // #view may raise the eye (photos taken from roofs, user/plant work 08.12.2026)
  let heat,stepLevel,climbing,drawer,transit;
  let gardenOffsetX=0,gardenOffsetZ=0,photoOffset=0,gardenFov=0,gardenSpan=.64;
  const gardenLens=()=>Math.max(gardenFov,Math.min(98,2*Math.atan(gardenSpan*innerHeight/innerWidth)/radians));
  const nav19=world.garden.nav;
  function visitGarden(place){
    keys.clear();
    if(mapDialog.open)mapDialog.close();
    if(helpDialog.open)helpDialog.close();
    placePlayer(place,true);
    if(!walking)startWalking();
    try {history.replaceState(null,'','#garden='+place.key)}catch{}
  }
  function switchEast(){
    if(!inEast())return;
    const old=world.eastEra, next=old==='historic'?'modern':'historic';
    const lift=player.y-flightGround();
    world.selectEast(next);
    // A restored building can occupy the spot where we stood in the other period.
    const spot=flying?[player.x,player.z]:findGround(player.x,player.z,player.heading);
    if(!spot){
      world.selectEast(old);
      say('Выйдите на улицу для смены времени');
      return;
    }
    [player.x,player.z]=spot;
    landing=climbTo=null;
    stepLevel=climbing=undefined;
    player.y=world.heightAt(...spot)+(flying?Math.max(1.2,lift):eyeLift);
    activePlace=null;
    if(location.hash.includes('era=')){
      const params=new URLSearchParams(location.hash.slice(1));
      params.set('era',next);
      try{history.replaceState(null,'','#'+params)}catch{}
    }
    updateMiniMap();
    showBuilding();
    say(next==='historic'?'Посёлки · годы расцвета':'Посёлки · прежний вид');
  }
  function placePlayer(place, named = false) {
    if(!place.busStop && transit?.on())transit.reset();
    heat?.cancel(place.bay);stepLevel=climbing=undefined;
    gardenOffsetX=gardenOffsetZ=0;gardenFov=0;
    if(place.garden){
      world.garden.build();
      if(place.terrain){
        const dy=world.heightAt(...place.terrain)-plotBase;
        place={...place,level:place.level+dy,eye:place.eye+dy};
      }
      nav19.polok?.reset();
      if(flying)flightMode(false);
    }else if(drawer?.visible){
      drawer.active(false);
      if(new URLSearchParams(location.hash.slice(1)).has('garden'))try {history.replaceState(null,'',location.pathname)}catch{}
    }
    if (named || !place.exact && !flying) {
      eyeLift = place.viewLift??1.7;
      world.camera.fov = place.fov ?? 64;
      world.camera.updateProjectionMatrix();
    }
    // in flight a map click keeps the height above the ground and does not need walkable ground
    if ((place.workshop || place.walk || place.takman&&!place.fly) && flying) flightMode(false);
    world.selectWorkshop(place.studio);
    if(place.park)world.selectPark(place.common&&world.parkMatches('1990')?'1990':place.park);
    const airborne = (flying||place.fly) && !place.exact;
    const altitude = player.y - flightGround();
    const priorEra=world.eastEra;
    if(place.era)world.selectEast(place.era);
    const ground = place.exact ? [place.x, place.z]
      : airborne ? inSky(place.x, place.z)
        : findGround(place.x, place.z);
    if (!ground) {
      if(place.era)world.selectEast(priorEra);
      world.selectWorkshop(player.studio);
      return false;
    }
    if(place.heat!==undefined)world.melt.setTime(place.heat);
    if(place.shop)world.selectStore(place.shop);
    player.studio = place.studio;
    $('mini-viewport').hidden = Boolean(player.studio);
    $('toggle-flight').disabled = Boolean(player.studio);
    plantLabels.clear();
    landing = null;
    climbTo = null;
    [player.x, player.z] = ground;
    player.y = world.heightAt(player.x, player.z) + (airborne ? altitude : eyeLift);
    if(place.level!==undefined&&!airborne)player.y=place.level+eyeLift;
    player.heading = (place.heading ?? player.heading / radians) * radians;
    if (!airborne) player.pitch = (place.pitch ?? -2.5) * radians;
    if(place.fly){
      player.pitch=(place.pitch??0)*radians;
      player.y=world.heightAt(player.x,player.z)+place.fly;
      flightMode(true);
    }
    if(place.garden){
      drawer?.select(place.key);
      stepLevel=world.heightAt(place.x,place.z,plotBase+(place.top?upperFloor:0));
      eyeLift=place.eye+plotBase-stepLevel;
      player.y=plotBase+place.eye;
      // На узкоугольных кадрах облёта сохраняем видимую ширину оригинала 720 × 576.
      gardenSpan=place.frameRatio?place.frameRatio*Math.tan(place.fov*radians*.5):.64;
      gardenFov=place.fov;world.camera.fov=gardenLens();
      world.camera.updateProjectionMatrix();
      gardenOffsetX=place.offsetX??0;gardenOffsetZ=place.offsetZ??0;
      if(place.aerial){
        eyeLift=1.57;
        flightMode(true);
      }
    }
    notice = null;
    activePlace = named ? place : null;
    showLocation();
    showBuilding();
    updateMiniMap();
    return true;
  }

  function startWalking(lock = false) {
    walking = true;
    document.body.classList.add('walking');
    welcome.hidden = true;
    $('walk-status').hidden = false;
    $('touch-move').hidden = !touch;
    updateMiniMap();
    showBuilding();
    if (lock && !touch && document.pointerLockElement !== canvas && canvas.requestPointerLock) {
      try {
        const pending = canvas.requestPointerLock();
        pending?.catch(() => {});
      } catch {
        // Mouse dragging also works if this browser denies pointer lock.
      }
    }
  }

  function say(text) {
    notice = { text, until: performance.now() + 2600 };
    showLocation();
  }

  function setFlying(on) {
    if (player.studio || on === flying) return;
    gardenOffsetX=gardenOffsetZ=0;
    if(drawer?.visible)eyeLift=1.57;
    if (on) {
      landing = null;
      const ground = world.heightAt(player.x, player.z);
      climbTo = player.y - ground < flight.takeoff ? ground + flight.takeoff : null;
    } else {
      const target = findGround(player.x, player.z);
      if (!target) {
        say('Внизу негде встать — подлетите ближе к улице');
        return;
      }
      landing = { x: target[0], z: target[1] };
      climbTo = null;
    }
    flightMode(on);
  }

  function flightMode(on) {
    flying = on;stepLevel=climbing=undefined;
    document.body.classList.toggle('flying', on);
    $('toggle-flight').setAttribute('aria-pressed', String(on));
    $('toggle-flight').firstChild.textContent = on ? 'Сесть ' : 'Полёт ';
    showLocation();
  }

  function openDialog(dialog) {
    keys.clear();
    plantLabels.clear();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    dialog.showModal();
    if (dialog === mapDialog) updateMap();
  }

  function updateMap() {
    mapCoordinates = drawMap(big, player, undefined, bigView);
    if (mapCoordinates) updateScaleBar($('overview-scale'), mapCoordinates);
    woodland.read();
  }

  const woodland=forestInspector($,big,bigView,()=>mapCoordinates,updateMap,(x,z)=>{
    const dz=z+86<=bottom?86:-86;
    if(placePlayer({x,z:z+dz,fly:108,pitch:-47,heading:dz>0?0:180,fov:53},true)){
      mapDialog.close();startWalking();
    }
  },data.origin);

  transit=busUI(world,player,openDialog,(x,z,heading)=>{
    // Stop positions were checked against the actual walking surfaces.
    if(flying)flightMode(false);
    eyeLift=1.7;
    placePlayer({x,z,heading,pitch:-3,walk:true,busStop:true,exact:true},false);
    if(!walking)startWalking();
    keys.clear();
  },()=>{keys.clear();plantLabels.clear()},()=>walking&&!player.studio&&!flying&&!climbing&&!landing&&!drawer?.open&&!heat?.active);
  Object.defineProperty(player,'transit',{value:transit});
  placePlayer(data.places[0], true);
  heat=heatPanel(world,p=>placePlayer(p,true),()=>{
    stepLevel=climbing=undefined;
    if(player.studio||flying)placePlayer(workshopPlaces[4],true);
    if(!walking)startWalking();
    plantLabels.clear();
  });
  drawer=plotDrawer({visit:visitGarden,player,nav:nav19,stop:()=>keys.clear()});
  // #view=x,z,heading,pitch,fov[,lift] opens the walk at an exact viewpoint (used to compare with panoramas);
  // lift = eye height above the ground, for photos taken from roofs (the point is then used as is).
  const applyView = () => {
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('era'))world.selectEast(params.get('era'));
    if(params.has('season'))world.takman.setWinter(params.get('season')!=='summer');
    if(['semya','lenta','2025'].includes(params.get('shop')))world.selectStore(params.get('shop'));
    if(params.has('park'))world.selectPark(params.get('park'));
    // The offline atlas can reuse the same browser tab for different trips.
    // Clear the previous overlay before switching to that stop or viewpoint.
    if(params.has('forest')||params.has('bus')||params.has('district')){
      if(helpDialog.open)helpDialog.close();
      if(transit.open)$('bus-dialog').close();
      if(!params.has('forest')&&mapDialog.open)mapDialog.close();
    }
    if(params.has('forest')){
      const id=Number(params.get('forest'));
      if(!mapDialog.open)openDialog(mapDialog);
      woodland.visit(id);
      return;
    }
    if(params.has('bus')){
      const service=transit.sim.lines.find(s=>s.number===Number(params.get('bus')));
      const stop=service?.stages[Number(params.get('stop')??0)];
      if(stop){if(transit.on())transit.reset();transit.arrive(stop);return}
    }
    if(params.has('garden')){
      const key=params.get('garden');
      const i=Math.max(0,gardenViews.findIndex(v=>v[0]===key));
      visitGarden(roofPose(key)??gardenPose(i));return;
    }
    if(params.get('tour')==='1'||(params.get('bays')==='1'&&!params.has('view'))){
      heat.launch(+params.get('t')||0,params.get('pause')==='1',+[1,2,3,5].find(v=>v===+params.get('speed'))||3,params.get('bays')==='1');
      return;
    }
    const view = params.get('view');
    if (!view) return;
    const [x, z, heading, pitch, fov, lift] = view.split(',').map(Number);
    // Elevated settlement album views must also land at normal eye height.
    const album=(params.has('district')||params.has('era')&&x>=7700&&x<17900&&z< -1400)&&Number.isFinite(lift);
    const aerial=album&&lift>3;
    if (Number.isFinite(lift)) eyeLift=aerial?1.7:lift;
    const id = new URLSearchParams(location.hash.slice(1)).get('exhibit');
    const model = id && workshopPlaces.find(p => p.studio===id);
    if (placePlayer({ ...model, x, z, heading, ...(album?{fly:aerial?lift:0,walk:!aerial}:{}), bay:params.get('bays')==='1',exact: Number.isFinite(lift) }, Boolean(model))) {
      if (model && Number.isFinite(lift)) {
        eyeLift = lift;
        player.y = world.heightAt(x,z)+lift;
      }
      if(params.has('level')&&Number.isFinite(+params.get('level')))player.y=+params.get('level')+eyeLift;
      if(params.has('t'))world.melt.setTime(+params.get('t'),params.get('pause')==='1');
      if((params.get('inside')==='1'||params.has('district'))&&!walking)startWalking();
      if (Number.isFinite(pitch)) player.pitch = pitch * radians;
      if (fov) {
        world.camera.fov = fov;
        world.camera.updateProjectionMatrix();
      }
    }
  };
  applyView();
  // a new #view= on the open page moves the camera without a reload (photo matching renders many views in a row)
  addEventListener('hashchange', applyView);
  if (data.atlas) {
    $('welcome-meta').textContent = `Карточки зданий · ${new Set(buildings.map(([id]) => id)).size} адресов и объектов`;
    $('model-basis').textContent = 'У проработанных зданий есть ссылки на фотографии и панорамы в карточке.';
  } else {
    $('open-atlas').hidden = true;
  }

  const search=$('place-search'),directory=[];
  const walkLinks=$('district-views'),districtHref=walkLinks.getAttribute('href'),districtText=walkLinks.textContent;
  for(const trigger of [walkLinks,$('building-change')])riverComparison(trigger,view=>{
    const hash='#view='+view.join(',')+'&district=1&inside=1';
    if(location.hash===hash)applyView();
    else location.hash=hash;
  });
  const yunostiTitle=$('yunosti-walk').textContent;
  for(const id of ['gorodki-walk','west-walk','forest-walk','peak-walk','settlement-walk','old-walk','district-walk','yunosti-walk','school-walk','preschool-walk'])$(id).addEventListener('click',()=>{
    const title=$(id).dataset.query||$(id).textContent;
    search.value=words(search.value)===words(title)?'':title;
    search.dispatchEvent(new Event('input'));
    search.focus();
    search.select();
  });
  const stationTitles=new Set(stationViews.map(place=>place.title));
  const words=s=>s.toLowerCase().replaceAll('ё','е').replace(/лысьвенск(ой|ая|ую)/g,'лысьвенская')
    .replace(/(\d)a\b/g,'$1а').replace(/(\d[а-я]?)\s*[-/]\s*(?=\d)/g,'$1/')
    .replace(/[^а-яa-z0-9/]+/g,' ').trim();
  const visit=spot=>{
    if (placePlayer(spot, true)) {
      mapDialog.close();
      startWalking();
    }
  };
  function placeButton(place,i){
    const button = document.createElement('button');
    button.className = 'place-button';
    button.type = 'button';
    const number = document.createElement('span');
    number.className = 'place-id';
    number.textContent = i + 1;
    const caption = document.createElement('span');
    const name = document.createElement('b');
    const note = document.createElement('small');
    name.textContent = place.title;
    note.textContent = place.subtitle;
    caption.append(name, note);
    button.append(number, caption);
    button.addEventListener('click', () => visit(place));
    return button;
  }
  for (const [i, place] of data.places.entries()) {
    const button=placeButton(place,i);
    if(place.garden){button.dataset.garden='19';$('places').prepend(button)}
    else $('places').append(button);
    const aliases=place.title.startsWith('ЛЭП')?'высоковольтные линии электропередачи опоры провода':
      place.takman?'такман лыжи горнолыжный курорт склоны горы снег сноуборд':
      place.park?'пкио парк культуры ермак '+(place.park==='today'?'2023 современный':place.park==='1990'?'90 1990':'ссср 80 1980'):
      stationTitles.has(place.title)?'жд ж д железнодорожный вокзал станция чусовская':
      place.shop?'пятёрочка':/шахты|Погрузка угля/.test(place.title)?'шахта скальная':'';
    const related=place.periods?'ссср 1980 1990 2023 современный':place.title==='Колесо обозрения'?'чертово колесо':place.title==='Карусель с лошадками'?'тройки':place.title==='Вращающиеся качели'?'русские качели':'';
    const record={button,place,i,comparison:place.comparison,relief:place.relief,pair:place.pair,title:words(place.title),text:words([place.title,place.subtitle,aliases,related,place.aliases].join(' '))};
    if(place.garden)directory.unshift(record);
    else directory.push(record);
    if(place.shop||place.periods){
      const variants=record.variants=document.createElement('div');
      variants.className='place-variants';
      variants.setAttribute('role','group');
      variants.setAttribute('aria-label',place.periods?'Время прогулки по ПКиО':'Вывеска магазина на 50 лет ВЛКСМ, 2В/1');
      const options=place.periods?[['1980','Конец 1980-х'],['1990','1990-е'],['today','После благоустройства 2023 г.']]:
        [['semya','Семья'],['lenta','Лента'],['2025','Пятёрочка · 2025']];
      for(const [value,label] of options){
        const btn=document.createElement('button');
        btn.type='button';btn.textContent=label;
        btn.addEventListener('click',()=>visit({...place,[place.periods?'park':'shop']:value,
          ...(place.periods&&value==='today'?{x:909,heading:181,pitch:5,fov:46}:{})}));
        variants.append(btn);
      }
      if(place.periods){
        const plan=document.createElement('a');
        plan.id='park-plan';
        plan.href='ПКиО — план аттракционов.html';
        plan.target='_blank';
        plan.rel='noopener';
        plan.textContent='План и размеры аттракционов ↗';
        plan.addEventListener('click',()=>{plan.hash=world.parkMatches('1990')?'1990':'1980';});
        variants.append(plan);
      }
      button.after(variants);
    }
  }
  // Keep address results out of the default map and the keyboard tab order.
  // Create just the buttons needed for the current street or house number.
  const addresses=inspectedViews.concat(oldGuide.addresses,cityGuide.addresses,entranceViews,oldTown.places,yardViews).map((place,j)=>({
    place,i:data.places.length+j,title:words(place.title),text:words([place.title,place.aliases].join(' '))
  }));
  let beforeSearch,listed=[];
  search.addEventListener('input',()=>{
    const placeQuery=words(search.value)
      .replace(/^(?:в ч |вч |верхне чусовские )?городки(?= |$)/,'верхнечусовские городки')
      .replace(/^голубята (?:ул |улица )?береговая(?= |$)/,'андрюково береговая');
    const query=placeQuery.split(' ').filter(w=>w&&!['ул','улица','дом','д'].includes(w));
    const key=query.join(' ');
    const category=key==='школы'||key==='детсады';
    const settlements=key==='прежний вид'||key==='поселки чусового';
    const peak=key==='расцвет'||key==='расцвет поселков'||key==='поселки';
    const woods=key==='леса и скалы';
    const around=key==='окрестности городков';
    const west=around||key==='запад'||key==='деревни запада';
    const oldWalk=key==='старый город пешком';
    const oldFirst=key==='дкж'?'dk':key==='механическая'||key==='ленина механическая'||key==='механическая ленина'?'lenA':
      key==='дворы старого города'?'oYard':'';
    const entrances=key==='подъезды';
    const matches=text=>woods ? text.includes(key) : peak ? text.includes('расцвет поселков') : settlements ? text.includes('поселки чусового') : category ? text.includes(key+' чусового') : query.every(w=>/^(?:\d+[а-я]?(?:\/\d+[а-я]?)?|дк|ик)$/.test(w)
      ? text.split(' ').some(part=>part===w||part.startsWith(w+'/')) : text.includes(w));
    const hit=[],other=[];
    for(const item of listed)item.button.remove();
    listed=[];
    for(const record of directory){
      const {title,text,button,variants}=record;
      button.hidden=west?!(record.place.areaPin&&record.place.surveyView?.startsWith('west_')&&
        (!around||text.includes(key))):entrances||oldWalk||!matches(text);
      if(variants)variants.hidden=button.hidden;
      if(!button.hidden)(matches(title)?hit:other).push(record);
    }
    if(!west&&key.length>=2&&/[а-я]/.test(key))for(const item of addresses){
      if(item.place.village){
        if(item.title.startsWith('архив ')&&!query.includes('архив'))continue;
        const area=words(item.place.village);
        if(key===area||!(' '+key+' ').includes(' '+area+' '))continue;
      }
      if(oldWalk&&!item.place.streetAlbum&&!item.place.yardAlbum)continue;
      if(entrances ? !item.place.entryAlbum||!item.title.startsWith('подъезд') : !matches(item.text))continue;
      item.button??=placeButton(item.place,item.i);
      listed.push(item);
      (matches(item.title)||(oldFirst&&oldFirst===item.place.streetAlbum)?hit:other).push(item);
    }
    // Enter, keyboard focus and the visible order must agree.
    if(key){
      const rank=r=>r.place.surveyView&&(r.title===key||
        (['жд вокзал','ж д вокзал','вокзал','железнодорожный вокзал'].includes(key)&&r.place.surveyView==='vksq')||
        (['снт','садовые участки','сады'].includes(key)&&r.place.surveyView==='gRyab')||
        (key==='карьеры'&&r.place.surveyView==='qka')||
        (key==='космонавтов'&&r.place.surveyView==='kos4')||
        (key==='чайковского'&&r.place.surveyView==='tch8n')||
        (key==='лысьвенская'&&r.place.surveyView==='lys80'))?7:/^(?:чехов|чехова|чеховка|библиотека|библиотека чехова)$/.test(key)&&r.place.riverView==='chekhov'?8:
        oldFirst&&oldFirst===r.place.streetAlbum?7:
        (key==='100'&&r.place.forest==='hundred')||
        (['станционная','гора станционная','станционная гора'].includes(key)&&r.place.riverView==='through2')||
        (key==='архиповка'&&r.place.riverView==='stream')?6:r.title===key?(r.place.era==='historic'?4:3):(' '+key+' ').includes(' '+r.title+' ')?2:query.every(w=>r.text.split(' ').includes(w))?1:0;
      const byRelevance=(a,b)=>rank(b)-rank(a);
      hit.sort(byRelevance);
      other.sort(byRelevance);
    }
    for(const {button,variants} of hit.concat(other)){
      $('places').append(button);
      if(variants)$('places').append(variants);
    }
    const chapter=/ча[ий]ков/.test(key)?'tchaik':/лысьв/.test(key)?'lysva':/мечет|сэс|сивкова/.test(key)?'sivkova':
      /сбер|семья|лент|влксм|пятероч/.test(key)?'bank':/вокзал|чусовская|жд|матросова|перрон/.test(key)?'station':
      /шахт|скальн|угля/.test(key)?'mine':'park';
    $('compare-place').hash=chapter;
    const districtOnly=key===words(districtWalk[0].title);
    $('old-walk').setAttribute('aria-pressed',String(oldWalk));
    $('district-walk').setAttribute('aria-pressed',String(districtOnly));
    const yunostiOnly=key===words(yunostiTitle);
    $('yunosti-walk').setAttribute('aria-pressed',String(yunostiOnly));
    $('school-walk').setAttribute('aria-pressed',String(key==='школы'));
    $('preschool-walk').setAttribute('aria-pressed',String(key==='детсады'));
    $('settlement-walk').setAttribute('aria-pressed',String(settlements));
    $('peak-walk').setAttribute('aria-pressed',String(peak));
    $('forest-walk').setAttribute('aria-pressed',String(woods));
    bigView.forest=woods;
    $('west-walk').setAttribute('aria-pressed',String(west&&!around));
    $('gorodki-walk').setAttribute('aria-pressed',String(around));
    bigView.west=west;
    const first=key&&(hit[0]||other[0])?.place;
    const firstCampus=first?.campus;
    // Several original views of Skalny predate the settlement directory.
    const firstRegion=first?.chapter||(!firstCampus&&!first?.forest&&!first?.canopy&&!first?.riverView&&first?.x>7850&&
      (/подстанция/i.test(first.title)?'power':/шахт|погрузка угля/i.test(first.title)?'pit':'center'));
    bigView.settlements=settlements||peak;
    bigView.era=peak?'historic':settlements?'modern':first?.era;
    const useYunosti=yunostiOnly||query.some(s=>['юности','экойл','экоил'].includes(s));
    bigView.valley=key==='долина усьвы'||key==='северо запад'||key==='северозапад';
    const valleyShot=first?.valley,forestShot=first?.forest,entryShot=first?.entryAlbum;
    const village=key&&!useYunosti&&(first?.five||
      (/кам[ -]?г[эе]с/.test(key)?'kam':/чунжи+но/.test(key)?'chun':/шибаново/.test(key)?'shiban':
       /совхозны[ий]/.test(key)?'sov':/^(?:поселок |пос )?металлургов$/.test(key)?'metal':
       key==='пять поселков'?'five':''));
    const cityShot=first?.surveyView;
    const riverShot=first?.riverView||(key.includes('коммунистическ')&&first&&!entryShot?'a12a':'');
    search.parentElement.classList.toggle('district-only',Boolean(cityShot||riverShot||districtOnly||yunostiOnly||category||firstCampus||settlements||firstRegion||village||valleyShot||forestShot||entryShot||first?.canopy||first?.streetAlbum||first?.yardAlbum));
    walkLinks.href=useYunosti?'Юности — от моста до Лысьвенской.html':districtHref;
    walkLinks.textContent=useYunosti?'Юности до и после ↗':districtText;
    if(cityShot?.startsWith('west_')){
      walkLinks.href=westAlbum+'#'+cityShot.slice(5);
      walkLinks.textContent='Поездка на запад ↗';
    }else if(cityShot){
      walkLinks.href=cityAlbum+'#'+cityShot;
      walkLinks.textContent='Виды до и после ↗';
    }else if(riverShot){
      walkLinks.href=riverAlbum+'#'+riverShot;
      walkLinks.textContent='Виды до и после ↗';
    }else if(first?.canopy){
      walkLinks.href='Чусовой — лесной атлас и прогулки.html#forest';
      walkLinks.textContent='Как устроен лес ↗';
    }else if(first?.streetAlbum){
      walkLinks.href='Чусовой — Механическая и дворы.html#'+first.streetAlbum;
      walkLinks.textContent='Старый город до и после ↗';
    }else if(first?.yardAlbum){
      walkLinks.href='Чусовой — лесной атлас и прогулки.html#'+first.yardAlbum;
      walkLinks.textContent='Дворы до и после ↗';
    }else if(entryShot){
      const page=key==='вышки'?'roofs':key==='подъезды'?'homes':entryShot;
      walkLinks.href='Чусовой — подъезды и вышки.html#'+page;
      walkLinks.textContent='Подъезды и вышки ↗';
    }else if(peak||first?.era==='historic'){
      walkLinks.href='Чусовой — посёлки в годы расцвета.html'+(peak?'':'#'+firstRegion);
      walkLinks.textContent='Сравнить эпохи ↗';
    }else if(settlements||firstRegion){
      walkLinks.href='Чусовой — Скальный, Половинка, Всесвятская и Центральный.html'+(settlements?'':'#'+firstRegion);
      walkLinks.textContent='Альбом посёлков ↗';
    }else if(category||firstCampus){
      walkLinks.href='Чусовой — школы и детские сады.html#'+(category?(key==='школы'?'schools':'gardens'):firstCampus);
      walkLinks.textContent='Школы и сады до и после ↗';
    }else if(forestShot){
      walkLinks.href='Чусовой — леса и скалы.html'+(woods?'':'#'+forestShot);
      walkLinks.textContent='Леса и скалы до и после ↗';
    }else if(valleyShot){
      walkLinks.href='Чусовой — долина Усьвы.html#'+valleyShot;
      walkLinks.textContent='Долина Усьвы до и после ↗';
    }else if(village){
      walkLinks.href='Чусовой — пять посёлков.html#'+(first?.comparisonShot||village);
      walkLinks.textContent='Пять посёлков до и после ↗';
    }else if(!useYunosti)walkLinks.hash=(key&&hit.concat(other).find(r=>r.place.album)?.place.album)||'';
    $('newtown-views').hash=(key&&hit.concat(other).find(r=>r.comparison)?.comparison)||'park';
    $('relief-views').hash=(key&&hit.concat(other).find(r=>r.relief)?.relief)||'screen';
    $('route-views').hash=(key&&hit.concat(other).find(r=>r.pair)?.pair)||'rail';
    $('old-views').hash=(key&&hit.concat(other).find(r=>r.place.oldView)?.place.oldView)||'fountain';
    $('city-views').hash=(key&&hit.concat(other).find(r=>r.place.cityView)?.place.cityView)||'area-1';
    $('place-empty').hidden=hit.length+other.length!==0;
    $('places').scrollTop=0;
    if(key && mapCoordinates){
      const {width,height,fit}=mapCoordinates;
      if(!beforeSearch)beforeSearch={cx:bigView.cx,cz:bigView.cz,scale:bigView.scale};
      bigView.matches=hit.concat(other).filter(({place:p})=>!p.studio&&Number.isFinite(p.x)&&Number.isFinite(p.z));
      if(bigView.matches.length){
        const xs=bigView.matches.map(r=>r.place.x),zs=bigView.matches.map(r=>r.place.z);
        if(around){xs.push(-53500,-26700);zs.push(3000,23900)}
        else if(west){xs.push(-54100,-4400);zs.push(-7200,24100)}
        const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);
        bigView.cx=(a+b)/2;
        bigView.cz=(c+d)/2;
        bigView.scale=clamp(Math.min((width-110)/Math.max(380,b-a),(height-120)/Math.max(280,d-c))/fit,1,160);
      }
    }else if(beforeSearch){
      Object.assign(bigView,beforeSearch);
      beforeSearch=bigView.matches=undefined;
    }
    if(mapDialog.open)updateMap();
  });
  search.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.key==='Enter'&&!event.isComposing){
      // При закрытии диалога фокус возвращается кнопке «Выбрать место».
      // Повторная активация той же клавишей сразу открывала карту.
      event.preventDefault();
      $('places').querySelector('.place-button:not([hidden])')?.click();
    }
  });

  // Big map: wheel zooms at the cursor, drag pans, a click without dragging moves the walker there.
  const clampView = () => {
    bigView.cx = clamp(bigView.cx, left, right);
    bigView.cz = clamp(bigView.cz, top, bottom);
  };
  big.addEventListener('wheel', event => {
    if (!mapCoordinates || !event.deltaY) return;
    event.preventDefault();
    const rect = big.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const wx = mapCoordinates.x(sx);
    const wz = mapCoordinates.z(sy);
    bigView.scale = clamp(bigView.scale * (event.deltaY < 0 ? 1.3 : 1 / 1.3), 1, 160);
    const zoom = mapCoordinates.fit * bigView.scale;
    bigView.cx = wx - (sx - mapCoordinates.width / 2) / zoom;
    bigView.cz = wz - (sy - mapCoordinates.height / 2) / zoom;
    if (bigView.scale === 1) {
      bigView.cx = (left + right) / 2;
      bigView.cz = (top + bottom) / 2;
    }
    clampView();
    updateMap();
    if(woodland.active)woodland.aim(event,false);
  }, { passive: false });
  let pan = null;
  big.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    pan = { x: event.clientX, y: event.clientY, cx: bigView.cx, cz: bigView.cz, moved: false };
    big.setPointerCapture(event.pointerId);
  });
  big.addEventListener('pointermove', event => {
    if(!pan&&woodland.active)woodland.aim(event,false);
    if (!pan || !mapCoordinates) return;
    const dx = event.clientX - pan.x;
    const dy = event.clientY - pan.y;
    if (!pan.moved && Math.hypot(dx, dy) < 5) return;
    pan.moved = true;
    big.style.cursor = 'grabbing';
    bigView.cx = pan.cx - dx / mapCoordinates.zoom;
    bigView.cz = pan.cz - dy / mapCoordinates.zoom;
    clampView();
    updateMap();
  });
  big.addEventListener('pointerup', () => {
    big.style.cursor = '';
    setTimeout(() => { pan = null; }, 0);   // let the click handler see whether this was a drag
  });
  big.addEventListener('click', event => {
    if (!mapCoordinates || pan?.moved) return;
    if(woodland.active){woodland.aim(event,true);return;}
    const rect = big.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const marker = mapCoordinates.markers.find(({x,y,ax,ay,half})=>half
      ? (Math.abs(x-px)<=half&&Math.abs(y-py)<=11)||Math.hypot(ax-px,ay-py)<=7
      : Math.hypot(x-px,y-py)<=11);
    const x = mapCoordinates.x(px);
    const z = mapCoordinates.z(py);
    if (!marker && (x < left || x > right || z < top || z > bottom)) return;
    if (placePlayer(marker?.place || {x,z,era:x>7700&&z< -1400?bigView.era:undefined}, Boolean(marker))) {
      mapDialog.close();
      startWalking();
    }
  });
  // Minimap: a click moves the walker to that point (the big map opens from «Открыть карту»).
  $('minimap-surface').addEventListener('click', event => {
    if (!miniView) return;
    const rect = mini.getBoundingClientRect();
    const x = miniView.x(event.clientX - rect.left);
    const z = miniView.z(event.clientY - rect.top);
    if (x < left || x > right || z < top || z > bottom) return;
    if (placePlayer({ x, z })) startWalking();
  });
  for (const id of ['open-map', 'choose-place', 'minimap-button']) {
    $(id).addEventListener('click', () => openDialog(mapDialog));
  }
  $('open-help').addEventListener('click', () => openDialog(helpDialog));
  $('toggle-flight').addEventListener('click', event => {
    event.currentTarget.blur();   // Space must steer the flight, not press this button again
    setFlying(!flying);
    if (!walking) startWalking();
  });
  for (const dialog of [mapDialog, helpDialog]) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  start.addEventListener('click', () => startWalking(true));
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    if (locked) plantLabels.clear();
    else plantLabels.hide();
    $('reticle').hidden = !locked;
    $('look-hint').textContent = locked ? 'Стрелки — обзор · Esc — курсор' : 'Обзор мышью или стрелками';
    if (!locked) keys.clear();
  });

  function turn(yaw, pitch) {
    player.heading += yaw;
    player.pitch = clamp(player.pitch + pitch, -1.44, 1.44);
  }
  function look(dx, dy) {
    turn(dx * 0.00245, -dy * 0.00245);
  }

  // A quick tap can fall entirely between frames. Give it a small, fixed step.
  function pressLook(code) {
    if (heat.active || drawer.open || mapDialog.open || helpDialog.open) return;
    if (!walking) startWalking();
    turn(((code === 'LookRight') - (code === 'LookLeft')) * 2 * radians,
         ((code === 'LookUp') - (code === 'LookDown')) * 1.5 * radians);
  }
  for (const button of $('view-buttons').querySelectorAll('button')) {
    const code = button.dataset.look;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pressLook(code);
      keys.add(code);
    });
    button.addEventListener('lostpointercapture', () => keys.delete(code));
    button.addEventListener('click', event => {
      if (event.detail === 0) pressLook(code);
    });
  }

  document.addEventListener('mousemove', event => {
    if (document.pointerLockElement === canvas) look(event.movementX, event.movementY);
  });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || document.pointerLockElement === canvas) return;
    plantLabels.clear();
    canvas.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, distance: 0 };
  });
  canvas.addEventListener('pointermove', event => {
    if (document.pointerLockElement === canvas) return;
    if (!drag) {
      if (event.pointerType !== 'touch') plantLabels.point(event.clientX, event.clientY);
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.distance += Math.hypot(dx, dy);
    drag.x = event.clientX;
    drag.y = event.clientY;
    look(dx, dy);
  });
  canvas.addEventListener('pointerleave', () => {
    if (document.pointerLockElement !== canvas) plantLabels.clear();
  });
  canvas.addEventListener('pointerup', () => {
    if (!drag) return;
    const click = drag.distance < 5;
    drag = null;
    if (click) startWalking(true);
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if(!mapDialog.open&&!helpDialog.open&&!heat.active&&!drawer?.open){
      if(transit.key(event)){event.preventDefault();return}
      if(transit.open)return;
    }
    if (drawer?.key(event)) return;
    if(mapDialog.open&&woodland.active&&woodland.key(event)){event.preventDefault();return}
    if(mapDialog.open&&event.code==='KeyL'&&!event.repeat&&event.target!==search){
      event.preventDefault();woodland.toggle();return;
    }
    if (event.code === 'KeyM' && !helpDialog.open && !event.repeat) {
      event.preventDefault();
      if (mapDialog.open) mapDialog.close();
      else openDialog(mapDialog);
      return;
    }
    if(event.code==='KeyT'&&!mapDialog.open&&!helpDialog.open&&inEast()){
      event.preventDefault();
      if(!event.repeat)switchEast();
      return;
    }
    if (event.code === 'KeyF' && !mapDialog.open && !helpDialog.open) {
      event.preventDefault();
      if (!event.repeat) {
        setFlying(!flying);
        if (!walking) startWalking();
      }
      return;
    }
    const code = movementKeys[event.code];
    if (!code || mapDialog.open || helpDialog.open) return;
    if ((code === 'Up' || code === 'Down') && !flying) {
      if(!event.repeat&&(event.code==='KeyE'||event.code==='KeyQ'))grabRungs(code);
      return;
    }
    event.preventDefault();
    if (code.startsWith('Look')) {
      if (event.repeat || drawer.open || heat.active) return;
      pressLook(code);
    }
    keys.add(code);
    if (!walking && code !== 'Shift') startWalking();
  });
  window.addEventListener('keyup', event => keys.delete(movementKeys[event.code]));
  window.addEventListener('blur', () => {
    keys.clear();
    plantLabels.clear();
  });
  for (const button of $('touch-move').querySelectorAll('button')) {
    const code = button.dataset.move;
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      if(!flying&&(code==='Up'||code==='Down'))grabRungs(code);
      else keys.add(code);
    });
    button.addEventListener('lostpointercapture', () => keys.delete(code));
  }

  function grabRungs(code){
    if(!walking||climbing||flying||landing||heat.active||player.studio)return;
    const h=stepLevel??player.y-eyeLift;
    const route=world.melt.routes.climbAt(player.x,player.z,h,code==='Up'?1:-1);
    if(!route)return;
    climbing=climbMotion(route,[player.x,h,player.z]);
    eyeLift=1.7;
  }
  function move(dt) {
    if(climbing){
      const {point,done}=climbing(dt*(keys.has('Shift')?3.25:1.55));
      [player.x,stepLevel,player.z]=point;
      if(done)climbing=undefined;
      return;
    }
    const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
    const strafe = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
    if (!forward && !strafe) return;
    if(eyeLift!==1.7&&world.melt.controls.near){
      player.y=player.y-eyeLift+1.7;eyeLift=1.7;
    }
    const delta = dt * (keys.has('Shift') ? 13.5 : 4.1);
    const s = Math.sin(player.heading);
    const c = Math.cos(player.heading);
    const s1=Math.hypot(forward,strafe);
    if(nav19.inside(player.x,player.z)){
      const dx=(s*forward+c*strafe)/s1,dz=(-c*forward+s*strafe)/s1;
      const feet=stepLevel??world.heightAt(player.x,player.z,player.y-eyeLift);
      stepLevel=nav19.advance(player,dx,dz,dt*(keys.has('Shift')?3.18:1.617),eyeLift,feet);
      eyeLift+=(1.57-eyeLift)*(1-Math.exp(-dt*5));
      const fade=Math.max(0,1-dt*9.1);gardenOffsetX*=fade;gardenOffsetZ*=fade;
      return;
    }
    stepLevel=walkDistance(world,player,(s*forward+c*strafe)/s1,(-c*forward+s*strafe)/s1,
      delta,eyeLift,stepLevel);
  }

  // Flight: W/S along the view (pitch included), A/D sideways, Up/Down vertical; faster the higher you are.
  function fly(dt) {
    const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
    const strafe = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
    const rise = Number(keys.has('Up')) - Number(keys.has('Down'));
    if (rise) climbTo = null;
    if (!forward && !strafe && !rise) return;
    const clearance = player.y - flightGround();
    const speed = (keys.has('Shift') ? 4 : 1) * (drawer.visible && clearance < 55 ? 4.1 : 14) * clamp(1 + clearance / 80, 1, 8);
    const delta = dt * speed / Math.hypot(forward, strafe, rise);
    const s = Math.sin(player.heading);
    const c = Math.cos(player.heading);
    const level = Math.cos(player.pitch);
    [player.x, player.z] = inSky(player.x + (s * level * forward + c * strafe) * delta,
      player.z + (-c * level * forward + s * strafe) * delta);
    player.y += (Math.sin(player.pitch) * forward + 0.7 * rise) * delta;
  }

  function updateHeight(dt) {
    const ground = climbing?stepLevel:flying||landing?flightGround():world.heightAt(player.x,player.z,stepLevel??(player.y-eyeLift));
    if (flying) {
      if (climbTo !== null) {
        player.y += (climbTo - player.y) * (1 - Math.exp(-dt * 2.5));
        if (Math.abs(climbTo - player.y) < 0.3) climbTo = null;
      }
      player.y = clamp(player.y, ground + flight.floor, ground + flight.ceiling);
    } else if (landing) {
      // glide down onto the walkable point found under / next to the flight position
      const k = 1 - Math.exp(-dt * 2.6);
      player.x += (landing.x - player.x) * k;
      player.z += (landing.z - player.z) * k;
      const target = ground + eyeLift;
      player.y += (target - player.y) * k;
      player.pitch += (clamp(player.pitch, -12 * radians, 12 * radians) - player.pitch) * k;   // look ahead again
      if (Math.hypot(landing.x - player.x, landing.z - player.z) < 0.05 && Math.abs(target - player.y) < 0.3) {
        [player.x, player.z] = [landing.x, landing.z];
        landing = null;
      }
    } else {
      // Only the garden house has low ceilings. A #view taken from a roof
      // or above the mine must retain its specified height outside the plot.
      const desiredHeight = ground + (nav19.inside(player.x,player.z)
        ? Math.min(eyeLift,nav19.maxEye(player.x,player.z,ground)) : eyeLift);
      player.y += (desiredHeight - player.y) * (1 - Math.exp(-dt * 18));
      if(stepLevel!=null)player.y=clamp(player.y,desiredHeight-.105,desiredHeight+.105);
    }
    // high above the town a 0.14 m near plane wastes depth precision: ground overlays would flicker
    const near = flying ? clamp((player.y - ground) * 0.03, 0.14, 4) : nav19.inside(player.x,player.z)?.044:0.14;
    if (Math.abs(near - world.camera.near) > world.camera.near * 0.1 || (near === 0.14 && world.camera.near !== 0.14)) {
      world.camera.near = near;
      world.camera.updateProjectionMatrix();
    }
  }

  function resize() {
    if(gardenFov&&drawer.visible)world.camera.fov=gardenLens();
    if(photoOffset){photoOffset=0;world.camera.clearViewOffset()}
    world.resize();
    plantLabels.clear();
    updateMiniMap();
    if (mapDialog.open) updateMap();
  }

  world.resize();
  window.addEventListener('resize', resize);
  let lastTime = performance.now();
  let lastHud = 0;
  function frame(now) {
    try {
      drawFrame(now);
      if (start.disabled) {
        status.textContent = 'Начать прогулку';
        start.disabled = false;
        document.body.classList.remove('loading');
      }
      requestAnimationFrame(frame);
    } catch (error) {
      showFailure(error);
    }
  }
  function drawFrame(now) {
    const dt = clamp((now - lastTime) / 1000, 0, 0.085);
    lastTime = now;
    const free=!heat.active&&!mapDialog.open&&!helpDialog.open&&!drawer.open&&!transit.open;
    if (free) {
      const yaw = Number(keys.has('LookRight')) - Number(keys.has('LookLeft'));
      const pitch = Number(keys.has('LookUp')) - Number(keys.has('LookDown'));
      if (yaw || pitch) turn(yaw * 86 * radians * dt, pitch * 60 * radians * dt);
      if (!landing&&!transit.on()) (flying ? fly : move)(dt);
    }
    if(!transit.on())updateHeight(dt);
    else if(world.camera.near!==.055){world.camera.near=.055;world.camera.updateProjectionMatrix()}
    transit.frame(free?dt:0,keys.has('Shift'));
    const [plotX,plotZ]=gardenLocal(player.x,player.z);
    const inGardens=plotX>=-204&&plotX<=94&&plotZ>=-189&&plotZ<=65;
    const close = !transit.on() && !player.studio && !heat.active && walking && (
      Math.hypot(player.x-plotCentre[0],player.z-plotCentre[1],(player.y-plotBase)*.48)<36 ||
      (inGardens||activePlace?.key==='alleys'&&Math.abs(plotX)<125&&plotZ<89&&plotZ>65)&&player.y<plotBase+148);
    drawer.active(close);
    if(!close)gardenOffsetX=gardenOffsetZ=0;
    world.camera.position.set(player.x+gardenOffsetX, player.y, player.z+gardenOffsetZ);
    if(photoOffset!==drawer.offset){
      photoOffset=drawer.offset;
      if(photoOffset)world.camera.setViewOffset(innerWidth,innerHeight,photoOffset/2,0,innerWidth,innerHeight);
      else world.camera.clearViewOffset();
    }
    world.camera.rotation.set(player.pitch, -player.heading, 0, 'YXZ');
    world.melt.controls.enabled=walking&&!mapDialog.open&&!helpDialog.open&&!document.hidden&&!player.studio;
    heat.pose();
    world.draw(now * 0.001);
    if(document.body.classList.contains('g19-loading')){
      if(!close||!world.garden.ready) document.body.classList.remove('g19-loading');
      else world.garden.ready.then(()=>requestAnimationFrame(()=>document.body.classList.remove('g19-loading')));
    }
    if(touch)document.body.classList.toggle('ladder-ready',!flying&&!climbing&&!!world.melt.controls.bayHint?.startsWith('Скобы'));
    heat.hud();
    if (walking && !transit.on() && !transit.open && !heat.active && !player.studio && !drag && !mapDialog.open && !helpDialog.open) {
      plantLabels.update(now, document.pointerLockElement === canvas);
    }
    if (now - lastHud > 180) {
      if (!mapDialog.open) updateMiniMap();
      showLocation();
      showBuilding();
      lastHud = now;
    }
  }
  requestAnimationFrame(frame);
}

function showFailure(error) {
  console.error(error);
  if (document.pointerLockElement) document.exitPointerLock();
  document.body.classList.remove('g19-loading', 'walking', 'loading', 'g19-on');
  welcome.hidden = false;
  $('walk-status').hidden = true;
  const note = welcome.querySelector('p');
  note.textContent = 'Не удалось загрузить город. ' + String(error?.message || error).slice(0, 160);
  note.classList.add('error');
  const retry = start.cloneNode(true);
  retry.disabled = false;
  retry.querySelector('span').textContent = 'Повторить запуск';
  retry.addEventListener('click', () => location.reload());
  start.replaceWith(retry);
}

run().catch(showFailure);
