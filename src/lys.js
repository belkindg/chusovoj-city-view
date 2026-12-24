// Лысьвенская, квартал между дворами на северном спуске и угловым № 82.
// Схема осей и типы балконов — панорамы Google (май 2019) и Яндекса
// (август 2025). Координаты идут от начала ребра, на фотографии справа
// налево. Там, где мешают кроны, повторяется секция того же дома.
import { lysvaDetail, market } from './lys_trim.js';
import { fitYard, annex, serviceApproach } from './lys_yards.js';
import blocks from './newtown_blocks.json';
import { northProfiles } from './lys_profiles.js';

const ash='#e8e7e1',tin='#a5a5a0',wood='#856c59';
const brickStep=2.79;
const addresses={
  Л72:  {court:3,wall:'#b6a693',roof:'#655d56',rise:2.62},
  Л74:  {court:1,wall:'#bfaa9d',roof:'#a34849',rise:2.88},
  Л76:  {court:3,wall:'#bbaa92',roof:'#69645d',rise:2.62},
  Л76А: {court:3,wall:'#cf9280',roof:'#71655e',rise:.19},
  Л78:  {court:1,wall:'#bfae99',roof:'#716c62',rise:2.57},
  Л80:  {court:3,wall:'#cbbfa6',roof:'#934c4c',rise:2.64},
  Л82:  {court:6,wall:'#b7ae9e',roof:'#6f6962',rise:.20}
};

// Снизу вверх, по одному символу на этаж. Балконы соседей различаются
// не только цветом обшивки, но также рамами и наличием открытых перил.
const enclosure={
  W:['glazed','#eeeae4',ash,'siding'],
  G:['glazed','#b1b3ac','#d7d9d2','sheet'],
  S:['glazed','#d1cbbf','#ada495','slab'],
  T:['glazed','#9b8878',wood,'sheet'],
  D:['glazed','#665044','#5e4b40','picket'],
  B:['glazed','#7797b2',ash,'ribbed'],
  a:['solid','#6993a8',tin,'ribbed'],
  g:['solid','#879788',tin,'slab'],
  s:['solid','#aeaba1',tin,'sheet'],
  t:['solid','#896553',tin,'picket'],
  r:['rail','#626460',tin,'picket'],
  w:['solid','#e0ddd2',tin,'slab']
};
function stack(face,at,width,floors,opts={}){
  const {step}=face.survey;
  for(const [j,code] of [...floors].entries()){
    if(code==='-')continue;
    const [panel,paint,frame,apron]=enclosure[code];
    const glass=panel==='glazed',old=code==='T'||code==='D';
    const tint=['#576c75','#656967','#506064','#65757a','#434d4f'][(Math.round(at*356)+j)%5];
    face.apartmentBays.push({at,width,base:face.plinth+step*j+.035,height:step-.035,
      depth:.96,access:true,panel,paint,frame,glazing:tint,railHeight:.85,apron,
      metalRail:!glass,transom:old,frameWidth:old?.046:.061,
      sashes:width>3.6?null:old?[.6,.6,.6,.6,.6]:[.73,.82,.82,.73],
      panes:Math.round(width/.73),cover:j===floors.length-1&&glass?'awning':null,...opts});
  }
}
function lights(face,axes,sill,width=1.31,height=1.41,stair=false){
  if(!axes.length)return;
  face.windows.push(axes);face.sills.push(sill);face.heights.push(height);face.widths.push(width);
  face.survey.lights.push(axes.map((at,i)=>{
    const w=Array.isArray(width)?width[i]:width;
    const seed=Math.round(193*at+11*sill+face.survey.seed);
    if(stair)return {panes:1,frame:seed%2?ash:'#d0cab8',transom:true,ajar:-1};
    const old=seed%7===0;
    const sashes=w<1.2?[.50,.50]:w>1.65?[.63,.73,.63]:seed%2?[.74,.57]:[.57,.74];
    return {sashes,frame:old?'#bdae95':seed%3?ash:'#dcd7cd',transom:old&&height>1.1};
  }));
}
function door(face,at,bottom,paint,extra={}){
  face.entries.push({at,bottom,width:1.13,height:2.07,paint,steps:true,...extra});
}
function plate(face,at,y,num){
  face.signs.push([at,y,'Лысьвенская, '+num,2.21,.37,'#25537a','#faf6ed',.095]);
}

// В силикатных домах лестница занимает ось между окнами квартир,
// а четыре дворовые колонны балконов стоят между лестницами.
const sections={
  Л72: [['-WTW','-GrG','-SWT','-WWG'],['-BWW','-WDW','-TWW','-SGW','-WGW','-aWT','-GGW','-SWT']],
  Л74: [['-TgW','-aGW','-TgG','-WWG'],['-WGS','-TWG','-GrT','-aWW','-WTG','-GGW','-WWT','-WgW']],
  Л76: [['-WSW','-gsT','-TGG','-GWW'],['-BGW','-TsG','-WWB','-GrG','-gWT','-WGT','-GsW','-GGG']],
  Л78: [['-GrW','-GWW','-WWT','-WGa'],['-GrG','-WST','-TgW','-GWs','-SGT','-TWW','-WGW','-WWG']],
  Л80: [['-TGGg','-SWWT','-BWrW','-GWWW'],['-WWSG','-GBWT','-gWTS','-WGTW','-TWaG','-aTWW','-DDSt','--Wra']]
};
const axis=n=>(n-.5)/24;
function brickFace(face,profile,L){
  const {key,court}=face.survey;
  const wide=[1,5,8,12,13,17,20,24];
  const stair=[3,10,15,22];
  const cols=court?[5,8,17,20]:[2,5,8,11,14,17,20,23];
  const panels=sections[key][court?0:1];
  for(const [j,n] of cols.entries()){
    const start=face.apartmentBays.length;
    stack(face,axis(n),court?2.94:3.01,panels[j]);
    if(key==='Л80'&&!court&&n===23){
      // Угловой балкон над «Дорожным» начинается на третьем этаже.
      face.apartmentBays[start+2].cover='canopy';
    }
  }
  for(let j=0;j<profile.rows;j++){
    const axes=[],width=[];
    for(let n=1;n<=24;n++){
      if(court&&stair.includes(n))continue;
      const column=cols.indexOf(n);
      if(column>=0&&panels[column][j]!=='-')continue;
      if(!court&&!j&&(key==='Л72'&&n<=7||key==='Л80'&&n>=21))continue;
      axes.push(axis(n));width.push(wide.includes(n)&&!(key==='Л80'&&!court&&n===24)?2.03:1.31);
    }
    lights(face,axes,face.plinth+.765+j*brickStep,width);
  }
  if(court){
    const axes=stair.map(axis);
    axes.forEach((u,i)=>door(face,u,key==='Л74'&&!i?.17:.24,
      ['#54413a','#604a3c','#53423c','#625348'][i]));
    for(let j=0;j<profile.rows-1;j++)lights(face,axes,3.068+j*brickStep,1.265,2.066,true);
    face.survey.cellars=key==='Л74'?[.25,.75]:key==='Л78'?[.25]:[];

  }else{
    if(key==='Л72')redShop(face,L);
    if(key==='Л80')dorozhny(face,L);
  }
  face.downpipes=[.007,.25,.75,.993];
  face.pipe='#a5a29a';
  // Разрывы подвала и маленькие слуховые окна в плоскости ската.
  face.dormers=[.24,.73].map(at=>({at,width:1.25,height:.72,depth:2.15,kind:'gable',seat6:true}));
}

function dorozhny(face,L){
  // 57.82378,58.26515, Яндекс 15.08.2025. Низкий вход справа от
  // двух окон, подоконный камень, рольставни и узкий синий короб.
  face.survey.hasAddress=true;
  const right=1-10.74/L;
  face.survey.wash=[[right,1,.29,3.18,'#da9d94']];
  face.survey.shop={lo:right,hi:1,at:.855,windows:[1-2.44/L,1-5.79/L]};
  lights(face,face.survey.shop.windows,1.032,1.685,1.468);
  door(face,.855,.184,'#503735',{width:1.13,shop:true});
  face.signs.push([1-4.29/L,3.677,'Дорожный',4.12,.891,'#222351','#feeee5',.211]);
}
function redShop(face,L){
  // Яндекс, 57.82345,58.26787. Дверь слева от трёх окон, вывеска
  // над средним. Розовая часть слева отличается от красной облицовки.
  face.survey.hasAddress=true;
  face.survey.wash=[[0,.229,.072,3.23,'#954c39'],[.229,.405,.15,3.2,'#d69181']];
  lights(face,[4.61,7.44,10.28,16.3,18.97].map(x=>x/L),1.017,[1.86,1.84,1.87,1.64,1.72],1.48);
  door(face,13.05/L,.15,'#8a4540',{width:1.34,shop:true,canopy:'flat'});
  face.signs.push([7.71/L,2.959,'Красное&Белое',4.98,.726,'#a1352b','#fffcf0',.147]);
}

function panelFace(face,profile,L){
  const {court}=face.survey;
  // 76А. Три сдвоенных выступа на общих плитах на дворовой стороне,
  // в том числе глухая вертикальная перегородка между соседями.
  const sets=court?['-aWWW','-TWWW','-WGWW','-TTtr','-GWWW','-SWWT']:
    ['-WGSW','-GsTS','-GWWT','-STWG','-GTGS','-WGTW','-GWWT','-WTGr'];
  const cols=court?[.264,.50,.736].flatMap(t=>[t-1.617/L,t+1.617/L]):[2,5,8,11,14,17,20,23].map(axis);
  cols.forEach((u,j)=>stack(face,u,court?3.234:3.1,sets[j],{depth:1.048}));
  const stair=[.12,.376,.624,.88];
  const normal=court?[.029,.076,.161,.196,.337,.425,.575,.663,.804,.839,.924,.971]:
    Array.from({length:24},(_,j)=>axis(j+1)).filter(x=>!cols.includes(x));
  for(let j=0;j<profile.rows;j++){
    const axes=j?normal:[...normal,...cols].sort((a,b)=>a-b);
    const wide=axes.map(t=>t<.055||t>.945||!court&&[.23,.48,.73].some(q=>Math.abs(q-t)<.01)||cols.includes(t)?2.01:1.28);
    lights(face,axes,face.plinth+.77+j*brickStep,wide);
  }
  if(court){
    stair.forEach(u=>door(face,u,.21,'#53413c'));
    for(let j=0;j<profile.rows-1;j++)lights(face,stair,3.104+j*brickStep,1.265,2.168,true);
  }
}


// № 82. Два длинных пролёта с красным кирпичным рисунком на улице и
// парные глубокие лоджии со стороны двора. На коротких сторонах длины
// берутся в метрах для совпадения плит на обоих поворотах.
const recessed={depth:.319,inset:1.02,sideWall:.138,sidePaint:'#afa796',
  railHeight:.911,cover:null,header:.136};

function corner(face,L){
  const {edge}=face.survey;
  if(edge===0)face.survey.hasAddress=true;
  const normal=[],narrow=[],half=[],porches=[];
  function rooms(...axes){normal.push(...axes);}
  const balcony=(u,width,levels,options)=>stack(face,u/L,width,levels,options);
  function wrap(which,width,codes,tangent){
    const depth=.576;
    balcony(which==='start'?width/2:L-width/2,width,codes,{
      corner:which,customCorner:true,cornerReach:tangent*depth,depth,railHeight:.918,
      sideWall:.116,sidePaint:'#b4a894',cover:null,sashes:null,panes:Math.round(width/.68)});
  }
  if(edge===0){
    // По панораме 57.82493,58.26463. В двух местах балконы начинаются
    // лишь на втором этаже, под ними обычные трёхстворчатые окна.
    balcony(3.15,5.59,'WWGWW',recessed);
    balcony(9.86,3.65,'-gSWG');
    balcony(20.38,3.65,'-WTtG');
    balcony(27.28,5.76,'WWWWG',recessed);
    balcony(33.27,5.76,'GWWWW',recessed);
    balcony(40.08,3.65,'-DssW');
    balcony(50.69,3.65,'-STGB');
    balcony(57.65,5.66,'-GWWW',recessed);
    rooms([6.94,1.02],[23.34,1.04],[37.31,1.04],[53.54,1.04],[63.1,1.74],[66.77,1.39],[69.07,1.30]);
    face.survey.lattice=[15.14,45.39];
    for(const u of face.survey.lattice)rooms([u-1.75,1.435],[u+1.75,1.435]);
    lights(face,[9.86,20.38,40.08,50.69].map(x=>x/L),1.266,1.974);
    door(face,56.33/L,.172,'#434c4d',{shop:true,width:1.32,height:2.18});
    wrap('end',3.32,'SGSWW',.623);
  }else if(edge===1){
    wrap('start',4.76,'SGSWW',.623);
    rooms([6.45,1.39],[8.83,1.38]);
    wrap('end',6.28,'SwWGW',.358);
  }else if(edge===2){
    wrap('start',3.24,'SwWGW',.358);
    rooms([5.53,2.04],[8.39,1.23],[21.54,1.29]);
    balcony(12.4,5.88,'WwWWG',recessed);
    balcony(18.04,3.42,'WGgSW');
  }else if(edge===3||edge===7){
    // Крупный глухой торец. Квадраты привязаны к кладке, поэтому
    // на них не накладывается рельеф металлической обшивки магазина.
    face.survey.endPattern=true;
  }else if(edge===4){
    balcony(1.73,2.91,'WSWGT',recessed);
    rooms([5.03,2.02],[14.16,1.33]);
    half.push(8.28,16.88);
    porches.push(11.23);narrow.push(11.23);
  }else if(edge===5){
    rooms([2.27,2.1]);
    porches.push(2.27);
  }else{
    // Во дворе четыре входа. Два средних тяготеют к стыку секций.
    for(const s of [1,-1]){
      const x=v=>s>0?v:L-v;
      rooms([x(1.63),1.34],[x(10.96),1.999],[x(21.49),2.024],[x(30.9),1.32]);
      half.push(x(7.94),x(24.48));narrow.push(x(4.74),x(27.77));
      porches.push(x(4.74),x(27.77));
      balcony(x(14.64),2.88,s>0?'WSBWW':'WWWWG',recessed);
      balcony(x(17.73),2.88,s>0?'WWWWG':'WSTGS',recessed);
    }
    face.downpipes=[.499];
  }
  for(let j=0;j<5;j++){
    const y=face.plinth+j*2.83;
    if(edge!==5||j)lights(face,normal.map(([u])=>u/L),y+.772,normal.map(([,width])=>width));
    if(j)lights(face,narrow.map(u=>u/L),y+.717,1.143,1.494);
    lights(face,half.map(u=>u/L),y+1.056,1.013,.784);
  }
  for(const u of porches.sort((a,b)=>a-b)){
    door(face,u/L,.249,'#553931',{width:1.15,run:1.109});
  }
}

function endFace(face,profile){
  const {key,edge}=face.survey;
  for(let j=0;j<profile.rows;j++){
    if(key==='Л80'&&edge===2&&!j)continue;
    lights(face,key==='Л80'&&edge===0&&!j?[.715]:[.277,.715],face.plinth+.765+j*brickStep,1.3);
  }
  if(key==='Л80'&&edge===0)door(face,.293,.193,'#8f908c',{shop:true,width:1.3});
  if(key==='Л80'&&edge===2)face.survey.wash=[[0,.186,.29,3.18,'#db9e96']];
}

function facade(profile,num,i,previous,L){
  const key='Л'+num,court=i===addresses[key].court||key==='Л82'&&[4,5].includes(i);
  const step=key==='Л82'?2.83:brickStep;
  const face={windows:[],sills:[],widths:[],heights:[],entries:[],apartmentBays:[],
    signs:[],surveyWindows:true,photoPanes:true,trimMode:'plain',plinth:previous.plinth,
    bands:previous.bands,foundation:key==='Л76А'?'#cfc4b4':key==='Л82'?'#c7c2b9':'#a59b8d',
    survey:{key,court,edge:i,step,seed:parseInt(num,10)+i*11,lights:[],ownTrim:true,detail:lysvaDetail}};
  if(key==='Л82')corner(face,L);
  else if(i%2===0)endFace(face,profile);
  else if(key==='Л76А')panelFace(face,profile,L);
  else brickFace(face,profile,L);
  if(key==='Л76А'){
    const n=L>40?24:5;
    face.joints={u:Array.from({length:n-1},(_,i)=>(i+1)/n),
      y:Array.from({length:5},(_,i)=>face.plinth+(i+1)*step),
      width:.058,color:'#98675a'};
  }
  if(key==='Л82'){
    if(i===3||i===7)plate(face,.844,3.52,num);
  }else if(i%2===0){
    plate(face,.845,3.7,num);
  }
  return face;
}

export function refineLysva(houses){
  northProfiles(blocks);
  // Три небольших корпуса между универсамом и «Юбилейной».
  // Яндекс, 15.08.2025, вид от кармана остановки на запад.
  Object.assign(blocks['230740698'],{wall:'#aaa99d',accent:'#38588c',door:.174,label:'МОЛОКО • ХЛЕБ'});
  Object.assign(blocks['230740765'],{wall:'#d8d6cb',accent:'#87726b'});
  Object.assign(blocks['230740776'],{wall:'#cec8bd',roof:'#884536'});
  for(const house of houses){
    const wing=house.wings[0],key=wing?.east;
    if(key==='Л72А'){
      const old=wing.profile.edgeFaces[0];
      market(wing);
      fitYard(wing,0,old,wing.profile.edgeFaces[0]);
      house.panorama={source:'Яндекс',date:'2025-08-15',
        url:'https://yandex.ru/maps/?l=stv&panorama%5Bpoint%5D=57.822379%2C58.268083&panorama%5Bdirection%5D=150.24%2C8&panorama%5Bspan%5D=103%2C55'};
      continue;
    }
    const item=addresses[key];
    if(!item)continue;
    const {profile,outline}=wing;
    Object.assign(profile,{wall:item.wall,roof:item.roof,roofRise:item.rise});
    if(profile.roofForm==='hip'){
      profile.flueHeight=.84;profile.flueWidth=.76;profile.flueColor='#b6aa9a';
    }
    const old=profile.edgeFaces;
    profile.edgeFaces=old.map((previous,i)=>{
      const [x,z]=outline[i],[xx,zz]=outline[(i+1)%outline.length];
      const L=Math.hypot(xx-x,zz-z);
      const face=facade(profile,key.slice(1),i,previous,L);
      if(face.survey.court||key==='Л72'&&i===1)fitYard(wing,i,previous,face);
      if(key==='Л80'&&i===2)annex(wing,i,face);
      if(key==='Л80'&&i===0||key==='Л82'&&i===0)serviceApproach(wing,i,face);
      return face;
    });
    house.basis='Контур OpenStreetMap. Панорамы Google 2019 и Яндекса 2025. Закрытые листвой окна и балконы восстановлены по соседним секциям.';
  }
}
