// Коммунистическая. Вкладываем уточнения в обмерные профили до деления
// корпусов по рельефу. Ось u возрастает ВЛЕВО, если смотреть с улицы.
// Координаты ниже локальны для стен и сохраняются после переноса секции.
const houses={
  230723033:'1',230732700:'2',224479934:'3А',224479940:'3Б',224479945:'3В',
  230732699:'6',224365076:'8',224329020:'9',230709241:'12',402596265:'12А',
  224884408:'13',222843322:'15'
};
const red='#a55943',straw='#d5ac78';
const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i));
const unique=values=>[...new Set(values)].sort((a,b)=>a-b);

function windows(f,y,axes,width,height=1.394){
  f.windows.push(axes);
  f.widths.push(width);
  f.heights.push(height);
  f.sills.push(y);
}
function clearWindows(f){
  for(const k of ['windows','widths','heights','sills','apartmentBays'])f[k]=[];
}
function loggia(f,u,w,y,h,depth,inset,paint='#c1beb1',panes=6){
  f.apartmentBays.push({at:u,width:w,base:y,height:h,depth,inset,access:true,
    panel:'glazed',frame:'#e5e4dd',glazing:'#47535a',paint,panes,railHeight:.872,
    header:.132,roomLights:w>4});
}

// Один столб, снизу вверх. Необследованные этажи сохраняют старое заполнение.
// W — ПВХ, T — деревянная рама, O — открытый, R — решётка, B/G/H — окраска.
function decks(f,columns){
  const stacks=unique(f.apartmentBays.map(b=>b.at));
  stacks.forEach((u,i)=>{
    const stack=f.apartmentBays.filter(b=>b.at===u).sort((a,b)=>a.base-b.base);
    stack.forEach((b,k)=>{
      const c=columns[i]?.[k];
      if(!c||c==='-')return;
      const wood=c==='T',bare=c==='O'||c==='R';
      const tones={W:'#e6e5e1',H:'#afb4b3',T:'#a39885',B:'#568a99',G:'#6c9274',Q:'#97775d',O:'#92938c',R:'#554f44'};
      b.paint=tones[c]||b.paint;
      b.frame=wood?'#856c53':c==='H'?'#918f89':'#e4e6e5';
      b.panel=c==='R'?'rail':bare?'solid':'glazed';
      b.glazing=wood?'#424b4e':c==='H'?'#516065':'#4a565e';
      b.panes=Math.max(3,Math.round(b.width/(wood?.55:c==='H'?.64:.84)));
      b.metalRail=c==='O';
      b.transom=wood||c==='H';
      b.railHeight=bare?.765:.852;
      b.header=.133;
      if(!bare&&b.cover==='open')delete b.cover;
    });
  });
}

function service(f,h=2.937) {
  f.komm.pipe=h;
}

// № 1. С юго-востока видны четыре утопленные лоджии, выступающие
// торцевые пилоны и облицованный квадратами светлый простенок.
function one(p){
  Object.assign(p,{aggregate:'ceramic',wall:'#cecac0',roof:'#565754'});
  const [front,south,back,north]=p.edgeFaces;
  for(const f of p.edgeFaces){
    f.foundation='#85837e';
    delete f.joints;
  }
  for(const f of [south,north]) {
    delete f.cladding;
    f.endWall=[.38,'#bfb7a9','#63615c'];
  }
  front.paint='#dfdacf';
  delete front.zones;
  front.parapets=[[.399,.601,.806,'#dedacd']];
  front.komm.piers=[0,.205,.399,.601,.795,1];
  front.komm.shop='one';
  for(const b of front.apartmentBays){
    b.depth=.505;
    b.inset=.903;
    b.width=5.716;
    b.height=2.645;
    b.header=.165;
  }
  decks(front,['HHTWWHHH','HWHHTHTT','THTWTHHH','WHWWHHTT']);
  // Задняя ось лестницы остаётся на стороне двора.
  back.zones=[[.425,.575,'#d7d4c7']];
  back.komm.piers=[0,.2,.8,1];
  decks(back,['WTHHHTWW','HWTWOTWH']);
  service(back,3.043);
}

// Северные три параллельных корпуса. Состав наружных стен различается.
// У первого корпусa со стороны Коммунистической видна кирпичная плетёнка.
function threes(p,n){
  const brick=n==='3А',panel=n==='3Б';
  Object.assign(p,{wall:brick?'#c1b39b':panel?'#bdb9ac':'#bbb7a9',
    roof:'#625f58',aggregate:brick?'silicate':panel?'coarse':'fine'});
  for(const [i,f] of p.edgeFaces.entries()){
    const long=i%2!==0;
    f.foundation=brick?'#988a74':'#96958e';
    if(!brick){
      delete f.siding;
      const N=long?(panel?30:24):4;
      f.joints={u:repeat(N-1,k=>(k+1)/N),
        y:[.68,3.46,6.32,9.18,12.04,14.90].flatMap(y=>panel?[y]:[y,y+1.44]),
        color:panel?'#d6d4c8':'#9c998b',width:panel?.058:.039};
    }
    if(!long) {
      f.endWall=[.22,p.wall,'#5b5c56'];
      if(i===2&&brick){
        f.komm.weave={color:'#98523f',low:2.62,high:13.51,width:5.52,repeats:3};
        f.komm.cornerPilaster=true;
      }
      continue;
    }
    f.komm.vents=brick?3.82:4.40;
    if(i===1)service(f,3.312);
    if(panel)decks(f,i===1?
      ['THWO','WHTW','TWWO','GHWW','WWTW','HRWO','TWWT','OWWW']:
      ['OHTT','WOTW','HTWW','WTWW','GWWT','WHTH','HBWW','WHWW','HTWO','WHTH']);
    if(n==='3В')decks(f,i===1?['HWWT','BTWO','WOTW','TWWW','WHHT','BTOW','WTHH','TTWW']:
      ['WHHT','BTWH','HWOH','HTOT','OWWT','WOTW','WHWW','TBTG','TWOW','HWTT']);
  }
}

export function applyKommHouses(house){
  const num=houses[house.id];
  if(!num)return;
  house.wings.forEach((wing,section)=>{
    const p=wing.profile;
    const lengths=wing.outline.map(([x,z],i)=>{
      const [a,b]=wing.outline[(i+1)%wing.outline.length];
      return Math.hypot(a-x,b-z);
    });
    p.edgeFaces.forEach((f,i)=>{f.komm={num,section,i};});
    if(num==='1')one(p);
    if(num==='8')eight(p);
    if(num==='9')nine(p);
    if(num==='13')thirteen(p,lengths);
    if(num==='15')fifteen(wing,lengths);
    if(['2','6','12'].includes(num))bentBlock(p,section,lengths,num);
    if(num==='12А')twelveA(wing,lengths);
    if(num[0]==='3')threes(p,num);
    if(num==='12А'||num==='6'&&section===4)alignCrown(wing,lengths);
  });
}

// 12А и южная секция № 6. На западной стороне три красных ризалита,
// во дворе два узких окна лестниц и одна лоджия между ними. На 6/1
// отсекаем только участок новой кладки, сохраняя оси соседнего 6/2.
function brickSection(f,L,a,b,court,twelve){
  const u=x=>a+x*(b-a),w=(b-a)*L;
  const active=t=>a<=t&&t<=b;
  f.windows=f.windows.map(row=>row.filter(x=>!active(x)));
  f.apartmentBays=f.apartmentBays.filter(x=>!active(x.at));
  if(f.joints) f.joints.u=f.joints.u.filter(x=>!active(x));
  f.downpipes=(f.downpipes||[]).filter(x=>!active(x));
  const stairs=twelve?[.26,.74]:[.81125,.93625];
  const stripes=[[a,b,.5,3.36,red],[a,b,3.36,15.15,straw]];
  const bays=court?[.5]:[.115,.5,.885];
  if(court){
    f.komm.pilots=stairs;
    for(const t of stairs)stripes.push([t-1.41/L,t+1.41/L,3.36,15.15,red,.029]);
    const room=[.065,.166,.353,.647,.834,.935].map(u);
    for(let j=0;j<5;j++){
      windows(f,1.26+2.81*j,room,1.34,1.438);
      if(j)windows(f,3.71+2.81*(j-1),stairs,1.002,1.591);
    }
    service(f,3.295);
  } else {
    f.komm.crown={a,b};
    f.komm.shop=twelve?'bank':'corner';
    for(const x of bays){
      const d=x===.5?.086:.073;
      stripes.push([u(x-d),u(x+d),.5,3.357,twelve?'#864432':'#934932',.026]);
    }
    const middle=[.263,.354,.646,.737].map(u);
    for(let j=0;j<5;j++)windows(f,1.26+2.81*j,middle,1.34,1.438);
    if(twelve){
      f.signs=[[u(.5),3.282,'УРАЛСИБ  |  БАНК',5.03,.616,'#36598e','#f1f0eb']];
    }
  }
  f.komm.panels=stripes;
  for(const pos of bays){
    const wide=w*(pos===.5?.19:.174);
    const depth=pos===.5?1.027:.476;
    for(let j=court?0:1;j<=4;j++){
      loggia(f,u(pos),wide,.72+j*2.81,2.664,depth,.48,j===4?'#af6249':red,7);
      f.apartmentBays.at(-1).brickApron=true;
    }
  }
}

function alignCrown(wing,lengths){
  const ring=wing.outline,faces=wing.profile.edgeFaces;
  const front=faces.findIndex(f=>f.komm.crown),court=faces.findIndex(f=>f.komm.pilots);
  const [x,z]=ring[front],[a,b]=ring[(front+1)%ring.length];
  const [l,h]=ring[court],[r,t]=ring[court+1];
  const dx=(a-x)/lengths[front],dz=(b-z)/lengths[front];
  const crown=faces[front].komm.crown;
  // Выступы дворового фасада ориентированы по лестницам, а его
  // плоскость образует с уличным небольшой угол.
  crown.piers=faces[court].komm.pilots.map(u=>{
    const p=l+u*(r-l)-x,q=h+u*(t-h)-z;
    return [p*dx+q*dz,q*dx-p*dz];
  });
  crown.depth=(crown.piers[0][1]+crown.piers[1][1])/2;
}

function twelveA(wing,l){
  const p=wing.profile;
  Object.assign(p,{aggregate:'silicate',wall:'#dbac73',roofForm:'flat',roofRise:.14,
    eave:15.24,roof:'#415e55',rows:6});
  wing.extras=[];
  const [court,south,street,north]=p.edgeFaces;
  for(const f of p.edgeFaces){
    clearWindows(f);
    for(const key of ['cladding','zones','parapets','downpipes'])delete f[key];
    f.foundation='#95857a';
    f.plinth=.50;
  }
  south.komm.weave={color:'#974c35',low:3.018,high:14.397,width:7.92,repeats:3};
  south.belt={paint:red,trim:'#9e6850',height:3.36};
  brickSection(court,l[0],0,1,true,true);
  brickSection(street,l[2],0,1,false,true);
}

// Перелом тёмного конька 12А на ортофото проходит севернее адресного
// контура. Делим общий объём по этому шву, сохраняя обе наружные грани.
function shiftSeam(list){
  const lower=list.find(h=>h.id==='230709241').wings[4].outline;
  const upper=list.find(h=>h.id==='402596265').wings[0].outline;
  const cut=(a,b)=>a.map((v,i)=>v+(b[i]-v)*.1182);
  const east=cut(lower[2],lower[1]),west=cut(lower[3],lower[0]);
  lower[2]=upper[0]=east;
  lower[3]=upper[3]=west;
}

export function refineKommHouses(list){
  shiftSeam(list);
  for(const house of list)applyKommHouses(house);
}

function bentBlock(p,wi,L,n){
  const [,a,end,b]=p.edgeFaces,angled=wi===1||wi===3;
  if(n==='2'){
    p.aggregate='ceramic';p.wall=angled?'#e0ddd3':'#e4e2d6';
  }else{
    p.aggregate=n==='6'&&wi===4?'silicate':'coarse';
    p.wall=n==='6'?(angled?'#c7bdac':'#c4bdad'):(angled?'#c0b2a1':'#c6bfaf');
  }
  p.roof='#53514e';
  for(const [i,f]of p.edgeFaces.entries()){
    if(!f.windows.length)continue;
    if(n==='2'){
      delete f.joints;
      f.foundation='#a3a09a';
      if(!angled){
        f.trimMode='plain';f.bands=[[p.eave-.34,.211,.013,'#c5bdad']];
      }
    }else if(f.joints){
      f.joints.color='#d5cfc1';f.joints.width=.055;
      f.foundation='#9e978d';
      if(n==='6'&&wi===4)f.siding='brick';
    }
    f.komm.vents=3.144;
    if(!angled&&f.entries?.length)service(f,3.065);
    if(angled)f.komm.portal=true;
  }
  bodyColour(p,n,wi,L);
  if(n==='12')postalOffice(wi,p.edgeFaces);
  if(n==='6'&&wi===4){
    sixWest(b);
    // Фасады из красного и соломенного кирпича подходят к серому 6/2.
    brickSection(a,L[1],.735,1,true,false);
    brickSection(b,L[3],0,.265,false,false);
    end.siding='brick';end.paint=straw;
    end.belt={height:3.36,paint:red,trim:'#a06445'};
    clearWindows(end);delete end.joints;
    end.komm.weave={color:'#9d5136',low:3.35,high:14.193,width:7.957,repeats:3};
  }
  if(n==='12'&&wi===4)clearWindows(end);
}

// Две разные серии. У № 2 узкие балконы фланкируют пару лоджий,
// у № 13 пара лоджий, наоборот, приходится на стык секций. На торцах
// и со стороны дворов окна и лестницы идут по собственным осям.
function pairs(f,L,count,brick,colours){
  clearWindows(f);
  const span=L/count,rooms=[],wide=[],bottom=[];
  for(let i=0;i<count;i++){
    const u=x=>(i+x)/count;
    const bays=brick?[.105,.336,.664,.895]:[.181,.401,.599,.819];
    const pitch=brick?2.86:2.856;
    if(brick){
      rooms.push(u(.236),u(.764));
      wide.push(u(.447),u(.553));
    }else{
      rooms.push(u(.065),u(.278),u(.722),u(.935));
    }
    bays.forEach((t,j)=>{
      const large=brick?j===0||j===3:j===1||j===2;
      const width=span*(large?.177:.126);
      if(!(brick&&i===0&&j===0&&f.komm.i===0))bottom.push(u(t));
      for(let level=0;level<4;level++){
        loggia(f,u(t),width,(brick?3.58:3.426)+level*pitch,brick?2.685:2.667,
          large?.23:1.054,large?.972:0,brick?'#b0a99d':'#d2d0c6',large?7:5);
      }
    });
  }
  for(let i=0;i<5;i++){
    const y=(brick?1.34:1.19)+i*(brick?2.86:2.856);
    windows(f,y,rooms,brick?1.05:1.22);
    if(wide.length)windows(f,y,wide,1.66);
    if(!i)windows(f,y,bottom,1.85);
  }
  decks(f,colours);
}

function thirteen(p,L){
  p.wall='#b4a793';p.aggregate='silicate';p.roof='#575852';
  const cols=[
    ['HHOW','WHWH','BHBT','BWTG','OHHH','TOWW','HWHW','WTTW','QHWW','HTHO','TTWH','TWHH'],
    ['HTWH','TWOH','WTWT','OWTH','WHWH','TWOW','HWWT','WTTW','OWTW','HHOW','WWHH','WOTW'],
    ['OTWH','WHTH','HTWH','WRWW','BWHW','OHWT','TTWT','HWOH','WTHT','THHH','WWHW','OHWW']
  ];
  p.edgeFaces.forEach((f,i)=>{
    f.foundation='#81786c';
    if(i<=2){
      pairs(f,L[i],3,true,cols[i]);
      f.komm.vents=3.728;
      f.komm.rail=true;
      f.komm.dividers=[1/3,2/3];
      if(!i)f.komm.shop='thirteen';
    }
    if(i>=4&&i<=6)service(f,3.18);
    if(i===7||i===3){
      f.endWall=[.23,'#b1a593','#595954'];
      f.komm.cornerPilaster=true;
    }
  });
}

function eight(p){
  p.wall='#d6beac';p.aggregate='fine';
  p.edgeFaces.forEach((f,i)=>{
    f.foundation='#b6a098';
    f.paint=['#d3bfaf','#d8c7b6','#d9c6ae','#cdb1a0'][i];
    f.joints={u:repeat(i%2?4:19,j=>(j+1)/(i%2?5:20)),
      y:[.694,3.53,6.33,9.13,11.93,14.73],color:'#e7dccb',width:.059};
    if(i%2)return;
    f.komm.vents=3.50;
    f.komm.rail=true;
    if(!i){
      // Высокие фрамуги над козырьками, немного ниже квартирных окон.
      f.sills.forEach((y,j)=>{
        if(f.heights[j]>.96)return;
        f.sills[j]=y+.67;f.heights[j]=1.76;f.widths[j]=1.145;
      });
      f.komm.panels=[.125,.375,.625,.875].map(t=>[t-.021,t+.021,.74,14.74,'#c9b2a0',.008]);
      f.komm.panels.push([.124,.937,.74,3.51,'#ceab93',.007]);
      service(f,3.064);
    }
    for(const b of f.apartmentBays)b.depth=.94;
    decks(f,!i?['OHGT','WWHG','WHWH','HWWO','OTWW','HHWT','WWWH','WWHH']:
      ['HOWT','THWW','THWH','WWHH','OHTW','TWHH','WWHT','THWO']);
  });
}

function nine(p){
  p.wall='#b3a99b';p.aggregate='coarse';p.roof='#605b55';
  const [north,front,south,back]=p.edgeFaces;
  for(const [i,f] of p.edgeFaces.entries()){
    f.foundation='#bda599';
    f.joints={color:'#dedbd0',width:.087,
      u:repeat(i%2?29:5,j=>(j+1)/(i%2?30:6)),y:repeat(11,j=>.552+j*2.80)};
    if(i%2)f.komm.vents=2.56;
    f.bands=[[28.11,.061,.019,'#d3cfc4'],[28.30,.062,.044,'#827968']];
  }
  service(back,3.094);
  back.komm.stairs=true;
  decks(north,['HWHHOTWTH']);
  decks(south,['WTWHTHHWW']);
  // По улице — крайние одиночные и две тройные группы, за ними
  // глухие лестничные клетки и по два ряда высоких окон со двора.
  clearWindows(front);
  const stacks=[.065,.267,.333,.399,.601,.667,.733,.935];
  const axes=[.021,.108,.15,.19,.226,.441,.486,.514,.559,.774,.81,.85,.892,.979];
  for(let i=0;i<10;i++){
    windows(front,1.34+i*2.8,axes,1.25,1.44);
    if(i)for(const u of stacks)loggia(front,u,4.69,.72+i*2.8,2.63,.959,0);
    else windows(front,1.34,stacks,1.86);
  }
  decks(front,['WHHWWOHHH','OTHWQWHTW','THWHWWHHT','HHWTQHTOT',
    'WWTHHHTWT','WTHHTTWWH','THOHWWHTH','WQTHHWHWT']);
  front.komm.awnings=stacks;
}

function fifteen(wing,L){
  const p=wing.profile;
  p.wall='#9e503c';p.aggregate='silicate';p.roof='#406153';p.roofRise=2.17;
  const [,front,south,back]=p.edgeFaces;
  south.komm.weave={color:'#dec69d',low:2.57,high:14.52,width:7.2,repeats:3};
  south.belt={height:1.765,paint:'#dfd3c0',trim:'#c2a48b'};
  for(const f of [front,back]){
    const court=f===back;
    clearWindows(f);
    delete f.parapets;
    f.foundation='#82776d';
    f.komm.rail=true;
    f.komm.aprons=true;
    f.komm.dormers=[.41,.59];
    f.komm.vents=5.26;
    service(f,3.253);
    for(let j=0;j<5;j++){
      const y=1.34+j*2.86;
      windows(f,y,court?[.039,.201,.301,.472,.528,.699,.799,.961]:
        [.039,.221,.291,.472,.528,.709,.779,.961],1.292);
      if(court&&j)windows(f,y-.51,[.25,.75],1.055,1.624);
      for(const u of [.131,.383,.617,.869]){
        if(!j&&!court&&u===.869)continue;
        loggia(f,u,6.12,.72+2.86*j,2.687,.687,.622,'#d8b874',7);
      }
    }
    for(const [i,b] of f.apartmentBays.entries()){
      b.panes=7+(i%9===1?1:0);b.railHeight=.973;
      b.frame=([0,8,13].includes(i))?'#9b8e78':'#d9d9d1';
    }
    f.bands=repeat(4,j=>[3.435+j*2.86,.082,.036,'#90533e']);
  }
  front.komm.shop='fifteen';
  front.komm.firewalls={depth:(L[0]+L[2])*.5,at:[.29,.71]};
  for(const box of wing.extras)box.color='#9c543c';
}

// Единый цоколь под узлом почты и магазина. На снимке между дверьми
// есть окно. Новое окно на обратной стене ниже средней лоджии.
function postalOffice(wi,f){
  if(wi===1){
    const front=f[4],yard=f[2];
    front.cladding=[[0,1,.42,3.365,'#dde0cf']];
    for(const [i,y] of front.sills.entries())if(y<3.34)front.windows[i]=[];
    windows(front,1.21,[.138,.344,.754,.911],1.442,1.21);
    windows(yard,1.33,[.58],1.09);
    windows(yard,1.33,[.8021],1.57);
    front.signs=[[.553,2.719,'ПОЧТА РОССИИ',3.26,.474,'#3f6291','#f0f2ed']];
    front.foundation='#a3a49b';
  }else if(wi===2){
    const west=f[3];
    for(const [i,y] of west.sills.entries())if(y<3.15)west.windows[i]=west.windows[i].filter(x=>x<.96);
    west.cladding=[[.935,1,.52,3.426,'#dbc6ae']];
    west.signs.push([.982,3.389,'Пятачок',2.946,.487,'#eee9de','#a93342']);
  }else if(wi===0){
    // С восточного торца — один стояк лоджий, под ним низкий тамбур.
    const end=f[2];
    clearWindows(end);
    for(let j=0;j<5;j++){
      windows(end,1.19+j*2.856,[.29],1.37,1.38);
      if(j)loggia(end,.643,3.41,.57+j*2.856,2.649,1.038,.176);
    }
    decks(end,['HHTW']);
    end.komm.tambour=.643;
  }
}

// Вид 6/2 с улицы. В промежутках между парными балконами — длинные
// простенки с двумя рядами окон комнат, по три секции до вставки.
function sixWest(f){
  clearWindows(f);
  const w=(1-.265)/3;
  const rooms=[],bottom=[];
  for(let i=0;i<3;i++){
    const at=x=>.265+w*(i+x);
    rooms.push(...[.052,.152,.252,.446,.554,.748,.848,.948].map(at));
    for(const t of [.347,.653]){
      bottom.push(at(t));
      for(let j=0;j<4;j++)loggia(f,at(t),3.15,3.426+2.856*j,2.652,1.012,0);
    }
  }
  for(let i=0;i<5;i++)windows(f,1.19+i*2.856,rooms,1.388);
  windows(f,1.19,bottom,1.948);
  decks(f,['THWW','WTOW','HOOW','WHWW','TWOH','HTWH']);
  f.komm.awnings=bottom;
}

function bodyColour(p,num,wi,L){
  const [,a,,b]=p.edgeFaces;
  if(wi%2)return;
  for(const f of [a,b]){
    if(num==='2'){
      if(f===b){
        const col=wi===4?
          ['WBHW','TWHW','GWTW','WBTW','HBWW','HWWO','WHWO','HWWH']:
          ['WTWH','WHHO','THWT','OTWW','WHWW','TTWH','BHTW','WOTW','HHWW','THWH','GWWH','WOHT'];
        pairs(f,L[3],wi===0?3:2,false,col);
      }else decks(f,['WWHG','THWW','THWO','WTHH','WWHW','HGWW','TOWH','THWW','WWHW','WHOT','TWWH','WTHW']);
      f.komm.rail=true;
    }else{
      const columns=wi===0?['HHWW','TWWW','THWW','WOHT','HHWO','TTWW','HTWO','WHHO']:
        wi===2?['HTWW','WOTT','HTWG','TWHO','OWWW','HTHH','TWWO','OOHT','HWWO','OWWT','TWHH','HWWT']:
        ['HWHH','OHWT','TWOH','WWTH','OOWW','WHHT','HWTH','THWW','OWWT','WOHG','TWHO','HTWW','TWWH','TOWH','HHWW','WHHT'];
      decks(f,f===b?columns:columns.slice().reverse());
      if(f===a&&wi===4&&num==='6')f.komm.vents=0;
      f.komm.rail=true;
    }
  }
}
