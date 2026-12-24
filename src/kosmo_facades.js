import { Color } from 'three';
import { house12 } from './kosmo_12.js';
import { houseThree } from './kosmo_3.js';
import { houseSeven } from './kosmo_7.js';
import { houseFive } from './kosmo_5.js';

// Космонавтов, Новый город. Восстановлены по уличным панорамам Google
// 2013/2019 и Яндекса от 15.08.2025. В интерактивную модель попадает
// только геометрия. Отдельные дом № 10 и двор остаются на своей схеме.

// Оба корпуса каждой пары. Грани 1 и 3. В каждой паре сначала левая
// лоджия с улицы, затем правая. Обход снизу вверх, «-» закрыто деревом
// либо соседним корпусом. В таких местах оставляем прежнее заполнение.
// O — открытая, W — ПВХ, T — столярка, G — металлические переплёты,
// R — решётка, B — синяя обшивка, A — старый алюминий, Y — дерево
// и белый парапет, D — тёмное дерево, F — белая рама, старый парапет.
const towerDecks={
  '224365064':{1:['-OYOGOBOW','-WOWGWWWT'],3:['GWWOOOWOW','WOGOOOOYY']},
  '224479952':{1:['WTOOGWGWW','WTOGOWWWG'],3:['-GOYOWOGG','-WWGWGOWW']},
  '224479936':{1:['ROTOGWWWW','WWTTOOWOW'],3:['----OWWWO','TOOWWWWOW']},
  '224479946':{1:['TOOOWOOWO','WWTGWOOTT'],3:['---O-GWTG','---ODGOWG']},
  '224479938':{1:['WGTWOOOBG','WOTTWWOO-'],3:['WGOOWTWOW','TTTOGWWWT']},
  '224479948':{1:['WOWTOOOOW','WWTGWOGOW'],3:['-WOOWTWWW','GOOWOFOOO']}
};
const white='#e0e0db', zinc='#97988e', brown='#795844', slate='#54544e', post='#574032';
const lengthOf=(ring,i)=>{
  const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
  return Math.hypot(a-x,b-z);
};

function finishDeck(bay,code,paint,panes=6){
  if(!code||code==='-')return;
  const wood='TYD'.includes(code),old=wood||code==='G'||code==='A';
  const frame=wood?(code==='D'?'#63422f':brown):code==='G'?'#696a68':code==='A'?zinc:white;
  const facing='WY'.includes(code)?white:code==='B'?'#5890a3':code==='A'?'#a9acad':paint;
  Object.assign(bay,{
    panel:code==='O'?'solid':'glazed',paint:facing,frame,panes:panes+(wood?3:old?2:0),
    transom:old,frameWidth:old?.043:.066,grille:code==='R',
    railHeight:code==='O'?.812:.871,metalRail:code==='O',header:old?.114:.101,
    apron:code==='W'||code==='Y'?'siding':code==='O'?'slab':'sheet'
  });
}

// Угловой магазин № 4 занимает первые две оси и низ блока лоджий.
// Одна и та же линия восточной стены используется для обхода и объёма.
const shopEnd=12.89,shopDepth=.908,shopDoor=4.33;
function shopFootprint(wing){
  const [,a,b]=wing.outline,L=lengthOf(wing.outline,1);
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const corner=(s,d)=>[a[0]+dx*s+dz*d,a[1]+dz*s-dx*d];
  wing.collision=[wing.outline,[corner(0,0),corner(0,shopDepth),
    corner(shopEnd,shopDepth),corner(shopEnd,0)]];
}
function shopFour(f,i,ground,simple){
  const {sheet,box}=f.joinery,L=f.length;
  const butter='#e1b939', wine='#854028', slat='#bea035', coal='#413630';
  const d=shopDepth;
  if(i===0){
    const a=L-6.11;
    box(a,L,-1.18,3.39,-.018,.065,butter);
    box(a-.067,L+.04,3.384,3.492,-.078,.143,slate);
    for(const x of [a,L-.037])box(x-.046,x+.046,-1,3.393,.054,.105,wine);
    sheet(a,L-.084,.461,1.645,.068,'#d1ba85');
    if(!simple){
      for(let y=.032;y<3.32;y+=.164)sheet(a,L,y,y+.017,.071,slat);
      box(L-.204,L+.029,3.399,26.751,.084,.281,'#b5b6ae');
      box(L-.751,L+.032,3.37,3.565,.122,.283,'#969890');
      box(L-.776,L-.627,3.162,3.487,.127,.34,'#878a7f');
    }
    return;
  }
  const right=7.35;
  box(.006,right,-1.18,3.372,-.08,d,butter);
  box(.004,shopEnd,3.349,3.415,-.089,d+.073,slate);
  box(right,shopEnd,0,3.351,-.021,d,butter);
  box(right,shopEnd,-1.155,.718,-.037,d+.009,'#706b60');
  box(right,shopEnd,.675,.805,d-.01,d+.062,wine);
  box(.002,.077,-1.005,3.355,d-.036,d+.052,wine);
  sheet(right+.09,shopEnd-.15,1.361,3.196,d+.023,'#505b5c');
  sheet(shopDoor-.746,shopDoor+.746,.676,2.966,d+.029,coal);
  box(2.829,right+.154,2.861,3.348,d-.06,d+1.642,wine);
  if(simple)return;
  const y=.718;
  for(let v=.015;v<3.35;v+=.177){
    sheet(.086,shopDoor-.83,v,v+.016,d+.015,slat);
    sheet(shopDoor+.832,right,v,v+.016,d+.015,slat);
    if(v>.818&&v<1.33)sheet(right,shopEnd-.024,v,v+.016,d+.013,slat);
  }
  for(const x of [.112,2.49,shopEnd-.046])box(x-.045,x+.045,.052,3.366,d+.02,d+.081,wine);
  for(const x of [shopDoor-.76,shopDoor+.735])box(x-.061,x+.061,y,2.897,d,d+.086,post);
  sheet(shopDoor+.612,shopDoor+.659,y+.784,y+1.072,d+.087,zinc);
  sheet(3.734,shopDoor+.307,y+.231,2.692,d+.052,'#573e37');
  const span=shopEnd-.167-right-.118;
  for(let col=0;col<=6;col++){
    const x=right+.109+span*col/6;
    box(x-.041,x+.041,1.37,3.21,d+.018,d+.078,white);
  }
  for(const t of [1.355,3.15])box(right+.068,shopEnd-.127,t,t+.082,d+.013,d+.09,white);
  // Нижнюю ступень и концы стоек сажаем на конкретный склон.
  const extent=d+1.363;
  for(const x of [2.934,right-.06]){
    const [a,h,b]=f.point(x,0,extent);
    box(x-.039,x+.039,Math.min(.601,ground.heightAt(a,b)-h-.142),2.904,extent-.04,extent+.04,post);
  }
  const [a,base,b]=f.point(shopDoor,0,extent+.919);
  const steps=Math.max(1,Math.round((base+y-ground.heightAt(a,b))/.171));
  const iron=new Color(post);
  const rise=Math.max(.083,(base+y-ground.heightAt(a,b))/steps);
  for(let j=0;j<steps;j++){
    const t=y-j*rise,dep=extent+j*.274;
    box(shopDoor-.998,shopDoor+.998,t-rise-.11,t,j?dep-.018:d,dep+.282,'#908574');
    for(const x of [shopDoor-.944,shopDoor+.944]){
      box(x-.022,x+.022,t-.057,t+.874,dep+.041,dep+.094,post);
      for(const h of [.441,.851]){
        if(j===0)box(x-.024,x+.024,t+h,t+h+.046,d,dep+.084,post);
        else for(const side of [-.021,.021]){
          const p=(s,k)=>f.point(x+side,t+h+k,dep+s);
          f.joinery.b.quad(p(-.215,rise),p(-.215,rise+.053),p(.071,.053),p(.071,0),iron);
        }
      }
    }
  }
}

function towerDetails(f,face,model,holes,ground,simple){
  const L=f.length,{sheet,box}=f.joinery,{side:i,shop}=face.survey;
  const joint='#d5cfc1',edge='#77756d',attic=model.eave-.826;
  sheet(0,L,model.eave-.129,model.eave,.021,slate);
  if(shop)shopFour(f,i,ground,simple);
  if(simple){
    for(const y of face.joints.y)sheet(0,L,y,y+.037,.012,joint);
    return;
  }
  // Короткие вертикальные швы ряда перемычек сдвинуты на полблока.
  // Простенки между окнами, перемычки и угловые блоки имеют разную длину.
  const bay=face.apartmentBays?.[0],windowed=i===0||i===2;
  const axes=i===0?[.105,.284,.498,.707,.895]:[.13,.326,.496,.688,.875];
  const seams=windowed?axes.map(t=>t*L):[1.376,L-1.319];
  const heads=windowed?[.054,.22,.397,.595,.786,.948].map(t=>t*L):[.693,L-.687];
  for(let j=0;j<9;j++){
    const y=.606+2.829*j,top=y+2.239;
    for(const x of seams){
      // Ось шва под окном заканчивается у отлива.
      if(windowed&&j===0&&((shop&&x>L-6.16)||(i===2&&Math.abs(x-L*.496)<.12)))continue;
      if(i===2&&(Math.abs(x-L*.496)<.12||j===0&&Math.abs(x-L*.688)<.12))continue;
      sheet(x-.021,x+.021,y,windowed?y+.716:top,.014,joint);
    }
    for(const x of heads)sheet(x-.025,x+.025,top,y+2.832,.014,joint);
    // С двух сторон каждого оконного проёма виден стык плит.
    if(!bay)for(const t of axes){
      if(j===0&&shop&&t>.6)continue;
      if(i===2&&(t===.496||j===0&&t===.688))continue;
      for(const x of [L*t-.659,L*t+.659])sheet(x-.018,x+.018,y,top,.016,joint);
    }
  }
  const vents=face.windows.at(-1).length;
  for(let j=1;j<vents;j++){
    const x=L*j/vents;
    sheet(x-.026,x+.026,attic,model.eave-.126,.013,joint);
  }
  if((i===1||i===3)&&!shop){
    const x=i===1?.266:L-.253;
    box(x-.072,x+.072,.457,model.eave-.153,.033,.142,'#bcbab1');
    for(let y=4.059;y<model.eave-.209;y+=5.658)box(x-.094,x+.094,y,y+.069,.009,.164,edge);
  }
  if(i===2){
    // У внешней двери подъезда узкая боковая служебная дверь, на
    // подшивке козырька две опоры. Не меняем точку входа во двор.
    const x=face.entries[0].at*L;
    const u=.688*L,y=face.entries[0].bottom;
    const [dx,h,dz]=f.point(u,0,.103),sill=ground.heightAt(dx,dz)-h;
    box(u-.599,u+.599,sill-.102,2.762,.005,.061,'#53534b');
    sheet(u-.566,u+.566,2.041,2.723,.067,'#556060');
    sheet(u-.062,u+.062,2.047,2.634,.073,zinc);
    box(u-.583,u+.583,sill,2.016,.068,.089,face.survey.service);
    sheet(u-.41,u-.373,1.049,1.183,.096,zinc);
    for(const v of [x-.921,x+.921]){
      const [a,h,b]=f.point(v,0,1.018),base=ground.heightAt(a,b)-h;
      box(v-.046,v+.046,base-.091,y+2.358,.968,1.068,post);
    }
  }
}

function tower(wing,n,j){
  const profile=wing.profile;
  const shopCorner=n==='4'&&j===0;
  if(shopCorner)shopFootprint(wing);
  profile.wall={'4':'#92897d','6':'#928678','8':'#998a7a'}[n];
  for(const [i,face] of profile.edgeFaces.entries()){
    const shop=shopCorner&&i<2;
    face.foundation=n==='4'?'#c8c5bb':'#98948a';
    const lights=face.windows.map((row,k)=>row.map((t,col)=>{
      if(row.length===1)return {panes:1,frame:'#b5b5ae',transom:true};
      const prior=(col*41+k*17+i*3+Number(n)+j)%13;
      return {sashes:prior%2?[1.1,1]:[1,1.1],transom:prior===4,
        frame:prior<2?'#847466':prior===4?'#b8b4a9':'#e3e1da'};
    }));
    face.survey={detail:towerDetails,lights,shop,side:i,hasAddress:true,
      service:n==='6'&&j===1?'#753f35':'#363833'};
    face.joints={u:[],width:.059,color:'#d7d2c6',y:[.603,...Array.from({length:9},(_,k)=>[2.844+2.829*k,3.435+2.829*k]).flat()]};
    if(i===0||i===2){
      if(shop)face.windows[0]=face.windows[0].filter(t=>t<.6);
      if(i===2){
        face.windows[0]=face.windows[0].filter(t=>Math.abs(t-.688)>.03);
        for(const [k,row] of face.windows.entries())if(row.length===1){
          face.widths[k]=1.09;face.heights[k]=2.043;face.sills[k]-=.926;
        }
        face.servicePipe=3.111;
        face.entries[0].paint=n==='8'?'#695045':post;
      }
      continue;
    }
    if((i===1)===(j===(n==='4'?1:0))){
      // На щипце у дворового угла. На стене подъезда будет пересечение
      // с фрамугой служебной двери и жёлтым стояком.
      const u=i===1?.883:.093;
      face.signs=[[u,2.395,'Космонавтов, '+n,1.739,.292,'#2c5277','#f4f3ed',.084]];
    }
    const rows=towerDecks[wing.key][i];
    if(shop)face.apartmentBays=face.apartmentBays.filter(bay=>bay.base>1);
    for(const bay of face.apartmentBays){
      const level=Math.round((bay.base-.705)/2.829),left=bay.at>.5;
      const code=rows[left?0:1][level];
      const old=n==='4'?'#b1afa4':n==='6'?(j?'#927561':'#ab806c'):'#b87258';
      finishDeck(bay,code,old);
      if(n==='4'&&code==='G')bay.paint='#babcb9';
      if(n==='4'&&code==='O')bay.paint='#c2c2b9';
      if(n==='8'&&j===1&&level===0&&i===1)bay.grille=true;
      if(i===3&&j===0&&n==='8'&&level===0)bay.grille=true;
      if(level===8)bay.cover='canopy';
    }
  }
}

// Девятиэтажки у кафе и у магазина «Пятёрочка» стоят торцами к улице.
// У каждой четыре лоджии по 5,7–5,9 м с фасада и две со двора.
// На торцах квадратная светлая облицовка, тёмные щели между пилонами
// и ряд вентиляционных решёток в крайних панелях.
const courts={
  '9':['-WWWGAWW','-WYAGAWA','-WYGWOAW','-AWWWWAW'],
  '11':['-WWWGOTO','-YWWWAWA','-YWTOWWW','-WWWGOWY']
};
function tileBlades(f,face,m,holes,ground,simple){
  const {box,sheet}=f.joinery,L=f.length,C=m.eave;
  const {front,end,street,n}=face.survey;
  const panel=n==='9'?'#cecdc5':'#c4c4bc',border='#89877f',cap='#77736a';
  if(end){
    const column=street?.912:.088;
    const a=L*column;
    const sign=street?1:-1;
    box(a-.113,a+.113,.569,C+.027,.019,.188,panel);
    for(let j=0;j<9;j++){
      const y=.671+2.8*j;
      sheet(a-.119,a+.119,y+.063,y+2.744,.197,'#6a6961');
      sheet(a-.119,a+.119,y+2.703,y+2.768,.203,border);
    }
    if(street){
      const x=Math.round((n==='9'?.175:.274)*L*2)/2;
      sheet(x,x+.499,8.503,8.996,.049,'#6e7069');
      if(!simple)for(let j=0;j<6;j++)sheet(x+.019,x+.481,8.537+j*.076,8.571+j*.076,.058,'#484b43');
    }
    if(simple)return;
    for(let j=0;j<9;j++){
      const y=.958+2.8*j;
      const x=a+sign*.128;
      sheet(x-.109,x+.109,y,y+1.519,.208,slate);
    }
    return;
  }
  // Выносные грани проходят перед остеклением. Две тонкие лопатки
  // заметно возвышаются над верхним рядом лоджий.
  const marks=front?[.007,.205,.401,.599,.795,.993]:[.007,.196,.804,.993];
  for(const t of marks){
    const x=t*L,raised=t>.16&&t<.84;
    const eave=C+(raised?.229:.058);
    const d=raised?.968:.819;
    box(x-.176,x+.176,.485,eave,-.007,d,panel);
    box(x-.191,x+.191,eave,eave+.047,-.057,d+.034,cap);
    if(!simple)for(let k=1;k<Math.round(C*2);k++){
      const y=.502*k;
      sheet(x-.174,x+.174,y,y+.019,d+.006,k%6?'#a4a39b':border);
    }
  }
  for(const bay of face.apartmentBays){
    if(bay.base>4)continue;
    const x=L*bay.at, l=x-bay.width*.5,r=x+bay.width*.5;
    const offset=bay.depth;
    box(l,r,C-.578,C,-.032,offset-.027,panel);
    box(l,r,C-.628,C-.569,-.071,offset+.028,cap);
    box(l,r,3.187,3.371,-.039,offset+.016,panel);
    if(simple)continue;
    for(const s of [.26,.495,.74]){
      sheet(x+bay.width*(s-.5)-.02,x+bay.width*(s-.5)+.02,C-.557,C-.046,offset-.011,'#adaaa0');
    }
    for(const a of [l+.054,r-.051])box(a-.042,a+.042,.597,3.194,-.006,.191,panel);
  }
  if(!front){
    const x=face.entries[0].at*L;
    if(!simple)for(const s of [-1,1])box(x+1.17*s-.101,x+1.17*s+.101,.006,3.153,.002,.232,'#a09784');
    box(x-1.32,x+1.32,2.907,3.146,.024,1.378,'#b4afa2');
    box(x-1.361,x+1.361,3.126,3.218,.017,1.435,cap);
  }else if(simple){
    box(.4*L,.6*L,C,C+.672,-.293,.078,panel);
  }
}
function tiledTower(wing,n){
  const profile=wing.profile,main=n==='9'?0:1;
  profile.aggregate='komTile';
  profile.wall=n==='9'?'#e2e2dd':'#dbdad4';
  for(const [i,f] of profile.edgeFaces.entries()){
    const end=i%2!==main%2,front=i===main;
    f.survey={detail:tileBlades,front,end,n,street:i===(main+3)%4};
    f.foundation='#8e8476';
    f.joints={width:.034,color:'#918e83',
      u:end?[.083,.291,.5,.708,.917]:front?[.205,.4,.5,.6,.795]:[.192,.3,.4,.6,.7,.808],
      y:Array.from({length:9},(_,k)=>3.327+2.8*k)};
    delete f.cladding;
    delete f.zones;
    if(end)continue;
    if(front){
      // На первом этаже под лоджиями остаются окна. Раньше два
      // маленьких окна занимали всё 31-метровое основание фасада.
      f.windows[0]=[.107,.303,.46,.54,.697,.893];
      f.widths[0]=[2.05,2.05,1.33,1.33,2.05,2.05];
    }
    f.survey.lights=f.windows.map((row,j)=>row.map((t,k)=>{
      if(row.length===1&&t===.5)return {sashes:[.74,1],transom:true,frame:'#aaa79b'};
      const triple=front?!j&&Math.abs(t-.5)>.13:j===1||j===2;
      return {sashes:triple?[.7,.74,.7]:[.59,.69],transom:false,frame:(j*5+k)%11===6?'#836b56':white};
    }));
    for(const bay of f.apartmentBays){
      const row=Math.round((bay.base-3.52)/2.8);
      if(front){
        const col=bay.at>.8?0:bay.at>.5?1:bay.at>.2?2:3;
        finishDeck(bay,courts[n][col][row],n==='9'?'#c8c6bf':'#bcb8ac',7);
      }
      bay.depth=.638;
      bay.sideWall=.126;
      bay.sidePaint=n==='9'?'#cdccc5':'#c3c1b9';
      bay.apron=bay.panel==='glazed'&&bay.paint===white?'siding':'slab';
      if(row===7)bay.cover='canopy';
    }
  }
}

export function shapeKosmo(house){
  if(!house.address.startsWith('Космонавтов, '))return;
  const n=house.address.slice('Космонавтов, '.length);
  if(['4','6','8'].includes(n))house.wings.forEach((wing,j)=>tower(wing,n,j));
  if(n==='9'||n==='11')tiledTower(house.wings[0],n);
  if(n==='12')house12(house.wings[0],finishDeck);
  if(n==='5')houseFive(house.wings[0],finishDeck);
  if(n==='3'||n==='3А')houseThree(house.wings[0],n);
  if(n==='7'||n==='7А')houseSeven(house.wings[0],n,finishDeck);
}
