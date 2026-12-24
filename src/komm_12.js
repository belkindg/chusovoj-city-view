import { Color } from 'three';

// Коммунистическая, 12. Секции /6 → /2 перечислены по контуру от восточного
// торца к банку. В каждой стене u направлен влево при взгляде снаружи.
// По видам из сквера и у торца (май 2019), с Коммунистической
// (август 2025). Последние изменения видны у арки, на фасаде к остановке,
// у банка и над частью входов. За деревьями продолжаем соседний модуль.
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const length=(ring,i)=>{
  const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
  return Math.hypot(a-x,b-z);
};
const PVC='#f2f2ee',wood='#b7a994',oldWhite='#d6d3c6';
const floor=2.856,deck=3.80,sill=1.805;

function reset(f){
  f.windows=[];f.sills=[];f.widths=[];f.heights=[];f.apartmentBays=[];
  f.komm.lights=[];
  delete f.joints;
}

function windows(f,axes,y,w,h,frames){
  if(!axes.length)return;
  f.windows.push(axes);f.sills.push(y);f.widths.push(w);f.heights.push(h);
  f.komm.lights.push(frames);
}

// Разные оконные блоки: у деревянных рам есть отдельная форточка,
// у заменённых ПВХ чаще две неравные створки. Индексы вдоль u.
const panes={
  equal:{sashes:[1,1],frame:PVC},
  left:{sashes:[.68,1.32],frame:PVC},
  right:{sashes:[1.32,.68],frame:PVC},
  openL:{sashes:[.74,1.26],frame:'#ebeae5',ajar:0},
  openR:{sashes:[1.26,.74],frame:PVC,ajar:1},
  old:{sashes:[.8,1.2],frame:oldWhite,transom:true},
  worn:{sashes:[.93,1.07],frame:'#b7b1a2'},
  wide:{sashes:[1,1.09,1],frame:PVC},
  wideOld:{sashes:[.85,1.14,.85],frame:oldWhite,transom:true},
  landing:{sashes:[.72,1.64],frame:oldWhite},
  vent:{sashes:[.72,1.64],frame:'#eae9e4',ajar:0},
  hopper:{sashes:[1.64,.72],frame:PVC,ajar:1},
};
function light(pane){
  return {panes:pane.sashes.length,transom:false,ajar:-1,...pane};
}

function flatWindow(col,level){
  const {equal,left,right,openL,openR,old,worn}=panes;
  return light([equal,left,right,equal,right,old,left,equal,worn,right,equal,openL,
    left,equal,right,left,openR,equal,left][(col*7+level*4)%19]);
}

// Наблюдаемые типы заполнения балконов. Сплошные щиты держатся за
// стальную стойку, между соседними площадками один глухой экран.
const white={sashes:[1,1,1],frame:PVC,paint:'#e8e7e2',apron:'sheet'};
const rib={...white,sashes:[1,.97,1,1],paint:'#dddeda',apron:'ribbed'};
const vinyl={...white,sashes:[1,1,1,1],paint:'#f0efeb',apron:'siding'};
const old={sashes:[1,1,1,1,1,1],frame:wood,transom:true,apron:'sheet',paint:'#b9ad94'};
const ochre={...old,paint:'#a46a3b',apron:'ribbed'};
const yellow={...old,paint:'#b48644',frame:'#c6b9a9'};
const grey={...old,apron:'ribbed',paint:'#92979b',frame:oldWhite};
const cream={...old,frame:oldWhite,paint:'#d6d4c4'};
const slate={...white,sashes:[1.1,1,1,.9],apron:'ribbed',paint:'#737f85',frame:'#9a9b93'};
const red={...old,paint:'#9b4d3e',apron:'ribbed',frame:oldWhite};
const iron={panel:'solid',paint:'#b4b1a4',metalRail:true,railHeight:.908,apron:'sheet'};
const rust={...iron,paint:'#995544'};
const tan={...iron,paint:'#a96d40'};
const blue={...old,paint:'#adced1',frame:'#8e8270'};
const returnWhite={...vinyl,blind:[0,.745],sashes:[1,1,1]};
function balcony(f,at,w,y,style,extra={}){
  const sashes=style.sashes;
  f.apartmentBays.push({at,width:w,base:y,height:2.70,depth:.99,inset:0,
    access:true,panel:'glazed',glazing:'#54636a',transom:false,ajar:-1,railHeight:.973,
    header:.061,panes:sashes?.length||3,...style,...extra});
}

// В подъездных секциях /4 все пять пар сверены отдельно. Первая пара
// примыкает к секции с аркой, последняя — к магазину. Каждый список
// поднимается от второго этажа до пятого. Внутри пары сначала правый
// балкон на снимке (меньшее u), затем левый.
const porches={
  2:[
    [[white,vinyl,{...iron,paint:'#e0e1dd'},white],[rib,rib,cream,rib]],
    [[vinyl,{...iron,paint:'#d2d4cf'},white,ochre],[white,iron,{...white,drape:true},cream]],
    [[white,ochre,white,old],[rust,vinyl,tan,{...old,paint:'#aa9884'}]],
    [[rib,white,white,{...ochre,ajar:2}],
     [white,{...old,paint:'#bba577'},{...grey,paint:'#c5c6bf'},rib]],
    [[white,red,cream,{...old,paint:'#b5b998'}],
     [white,rib,tan,{...iron,paint:'#b4aa8e'}]]
  ],
  0:[
    [[cream,white,rib,ochre],[vinyl,rib,old,white]],
    [[old,iron,white,cream],[white,grey,vinyl,old]],
    [[white,red,rib,old],[{...ochre,frame:'#577f67'},{...red,frame:'#488270'},white,cream]]
  ],
  4:[
    [[white,old,grey,rib],[red,white,cream,old]],
    [[cream,slate,white,white],[old,white,tan,vinyl]],
    [[rib,white,old,ochre],[white,grey,cream,white]]
  ]
};

// На Коммунистической у /2 от уголка до первой стойки шесть
// оконных осей. Старый зелёный щит у поворота к 2025-му сменился белым.
// За детским садом между торцами меньше доступных точек съёмки.
const backs={
  4:[[6,[{...red,frame:wood},grey,slate,blue]],
     [13,[returnWhite,white,returnWhite,{...rib,ajar:1}]]],
  2:[[6,[white,old,cream,rib]],[13,[grey,vinyl,old,cream]],
     [16,[old,white,slate,white]],[23,[white,iron,cream,vinyl]]],
  0:[[6,[white,grey,white,old]],[13,[cream,white,old,iron]]]
};

function panelWall(f,n){
  f.foundation=f.komm.section===2?'#9fb796':'#cbcec0';
  f.belt={paint:f.foundation,trim:'#998e82',height:1.244};
  f.komm.panels=[];
  f.komm.vents=0;
  f.komm.rail=false;
  f.komm.grid12=n;
  f.joints={u:seq(n-1,i=>(i+1)/n),y:seq(5,i=>deck-.091+i*floor),
    color:'#d3ccc1',width:.059};
  // Трубы на концах секций отсутствуют. По стене со входами
  // проходит горизонтальная жёлтая газовая труба.
  f.downpipes=[];
}

// Номера панелей от начала грани. Снизу вверх: E — равные,
// L/R — узкая створка у меньшего/большего u, T — старая рама,
// A/B — открытая створка. В остальных окнах обычные квартирные блоки.
const windowStyle={E:panes.equal,L:panes.left,R:panes.right,T:panes.old,
  A:panes.openL,B:panes.openR,W:panes.worn};
const atEntrances={
  0:'ELELE',1:'REERL',3:'TRERL',6:'LELEE',8:'LERRT',11:'EREER',
  13:'RRELE',16:'LEERL',18:'ERELL',21:'ELRTE',23:'ERLET',
  26:'LALER',28:'EEERL',29:'-EELR'
};
const atStop={
  1:'EAEER',3:'REREL',5:'LEERL',7:'RELEE',8:'LREER',9:'EELTL',
  10:'LEERL',11:'RERLE',12:'EEERL',14:'REREL',15:'RREER',
  16:'LREET',17:'ERELR',18:'RLERE',19:'EELEE'
};
const byColumn=(survey,col,level,fallback)=>{
  const pane=windowStyle[survey[col]?.[level]];
  return pane?light(pane):flatWindow(fallback,level);
};

function entranceSide(f,wing,L){
  reset(f);
  const pairs=porches[wing],count=pairs.length+1,n=count*5,width=L/n;
  panelWall(f,n);
  const cell=i=>(i+.5)/n;
  const stairs=seq(count,i=>cell(5*i+2));
  if(wing!==0)for(const [index,x] of stairs.entries()){
    const paint=wing===2?['#b9bbbc','#bdc2cc','#bbc0c8','#b6bcc2','#bfc3c5','#b7b9b7'][index]:'#bbbcb8';
    f.komm.panels.push([x-.5/n,x+.5/n,3.394,15.43,paint,.007],
      [x-.5/n,x+.5/n,.529,3.394,wing===2?'#a8c1a6':'#c4c5b8',.006]);
  }
  f.komm.pipe=3.525;
  for(let level=0;level<5;level++){
    const y=sill+level*floor;
    const axes=[],lights=[],wide=[],wideLights=[];
    for(let i=0;i<n;i++){
      const q=i%5;
      if(q===2)continue; // лестницы
      if(wing===2&&i===n-1&&!level)continue; // «Пятачок»
      if((q===0&&i!==0)||(q===4&&i!==n-1)){
        if(!level){
          wide.push(cell(i));
          wideLights.push(light(i%4===0?panes.wideOld:panes.wide));
        }
        continue;
      }
      axes.push(cell(i));
      lights.push(wing===2?byColumn(atEntrances,i,level,i):flatWindow(i+wing,level));
    }
    windows(f,axes,y,1.429,1.453,lights);
    windows(f,wide,y,2.047,1.461,wideLights);
    if(!level)continue;
    // Узкое лестничное окно над козырьком ниже соседних квартирных.
    const landings=stairs.map((_,i)=>{
      const open=wing===2&&((i===1&&level<3)||(i===3&&level<3)||i===5&&level<4);
      return light(open?(i===1?panes.hopper:panes.vent):panes.landing);
    });
    windows(f,stairs,y-.788,1.765,.907,landings);
  }
  const half=Math.min(width-.064,3.046);
  for(const [i,pair] of pairs.entries())for(const [side,stack] of pair.entries()){
    const mid=(i+1)/count;
    stack.forEach((style,j)=>balcony(f,mid+(side?.5:-.5)*half/L,half,deck+j*floor,style,
      {mate:side?'left':'right'}));
  }
}

function gardenSide(f,wing){
  reset(f);
  const stacks=new Map(backs[wing]),n=wing===2?30:20;
  panelWall(f,n);
  for(let level=0;level<5;level++){
    const axes=[],lights=[],wide=[];
    for(let i=0;i<n;i++){
      const stack=stacks.get(i),x=(i+.5)/n;
      if(stack){
        if(level)balcony(f,x,2.944,deck+(level-1)*floor,stack[level-1]);
        else wide.push(x);
      }else{
        axes.push(x);
        lights.push(wing===4?byColumn(atStop,i,level,i):flatWindow(i+3*wing,level));
      }
    }
    windows(f,axes,sill+level*floor,1.433,1.468,lights);
    windows(f,wide,sill+level*floor,2.058,1.456,wide.map(()=>light(panes.wide)));
  }
}

function eastEnd(f,L){
  reset(f);panelWall(f,4);
  f.joints.u=[.5];
  f.joints.color='#a89e94';
  f.komm.tambour=.621;
  windows(f,[.683],deck+2*floor+.04,.735,2.104,[light({sashes:[1],frame:oldWhite})]);
  windows(f,[.195],1.749,.724,1.425,[light({sashes:[1],frame:PVC})]);
  const half=3.077;
  const pair=[[{...white,sashes:[1,1,1,1]},slate,white,cream],
    [yellow,{...grey,apron:'sheet'},iron,rib]];
  pair.forEach((stack,side)=>stack.forEach((style,j)=>{
    balcony(f,.5+(side?.5:-.5)*half/L,half,deck+j*floor,style,
      {mate:side?'left':'right',depth:1.066,access:!(side&&j===2)});
  }));
}

// На повороте наружные створки лоджии продолжаются за излом стены.
// У 12/3 вторая группа укорочена: под ней проезд и ряд обычных окон.
const cornerDecks={
  1:[{...rib,transom:true},iron,{...white,sashes:[1,1,1,1]},rust,cream],
  3:[rib,cream,white,rib,{...rib,lowGlass:.118,transom:true,frame:'#9b9a91'}]
};
const sideDecks={
  1:[[tan,{...white,drape:true},iron,cream,white],[ochre,cream,white,rust,grey]],
  3:[[rib,tan,{...white,lowGlass:.193},{...rib,lowGlass:.112,transom:true},cream],[{...iron,paint:'#c5b89c'},{...iron,paint:'#92969a'},{...grey,frame:'#817a6e'}]]
};
const passageTop=5.734;

function turnFront(f,L,wing,edge,reach){
  reset(f);
  const end=edge===4,post=wing===1&&end,arch=wing===3&&!end;
  const corner=end?'end':'start';
  // Координаты от оси сгиба.
  const at=m=>end?1-m/L:m/L;
  const w=arch?3.06:3.181;
  const stack=arch?10.70/L:(end?.293:.707);
  f.komm.turn12={stack,arch};
  f.komm.vents=1.399;
  const pale=post?'#e0e0d7':'#e1e3df';
  f.cladding=arch?[[0,.17,.42,1.075,pale],[.17,1,.42,1.075,'#4c7759'],
    [0,1,1.075,3.325,pale]]:[[0,1,.42,3.325,pale]];
  f.foundation=arch?'#8f9483':'#a29f95';
  // Простенок на внутренней стороне выступа остаётся непрерывным
  // на всех верхних этажах. Широкое окно обращено к угловой лоджии.
  for(let j=0;j<6;j++){
    const y=1.205+j*2.811;
    if(j){
      windows(f,[at(L*.34)],y,1.914,1.428,[light(j===4?panes.wideOld:panes.wide)]);
      windows(f,[at(L*.495)],y,1.177,1.438,[flatWindow(5+edge,j)]);
      if(!arch||j>=2)windows(f,[at(L*(arch?.909:.88))],y,arch?1.098:1.177,1.438,[flatWindow(3+edge,j)]);
    }else if(post){
      windows(f,[.14,.342,.705,.872],1.126,1.65,1.304,
        [panes.wide,panes.wideOld,panes.wide,panes.wide].map(light));
      f.signs=[[.661,3.774,'ПОЧТА РОССИИ',2.979,.379,'#456e9c','#f0f2ed',.127]];
    }else{
      if(arch)windows(f,[at(L*.34)],.986,1.524,1.822,[light(panes.wideOld)]);
      else windows(f,[at(L*.34),at(L*.495)],y,1.483,1.525,[light(panes.wide),light(panes.equal)]);
      if(!arch)windows(f,[at(.88*L),stack],y,1.346,1.516,
        [light(panes.equal),light(panes.old)]);
      if(!end||wing===3)windows(f,[at(w/2)],.935,2.176,1.887,[light(panes.wideOld)]);
    }
    if(!j)continue;
    const yDeck=3.346+(j-1)*2.811;
    balcony(f,at(w/2),w,yDeck,cornerDecks[wing][j-1],{corner,customCorner:true,
      cornerReach:reach,depth:.963,height:2.656,railHeight:1.011});
    if(arch&&j<3){
      if(j===2)windows(f,[stack],y,1.671,1.41,[light(panes.wide)]);
      continue;
    }
    const style=sideDecks[wing][end?0:1][j-(arch?3:1)];
    balcony(f,stack,arch?2.797:2.995,yDeck,style,{height:2.656,
      depth:arch?.68:.862,inset:arch?.573:.316,sidePaint:'#b3ab9f',
      sideWall:end?[0,.125]:[.125,0]});
  }
}

function turnRear(f,L,wing,edge){
  // У коротких дворовых стен оси задают двери и торцы прохода.
  // Сохраняем их положение и перевязываем заполнение с уровнями фасада.
  const arch=wing===3&&edge===1;
  const previous=f.windows.map((axes,i)=>[axes,f.widths[i],f.heights[i],f.sills[i]]);
  const stack=[...f.apartmentBays].sort((a,b)=>a.base-b.base);
  reset(f);
  for(const [axes,w,h,y] of previous){
    if(arch&&y<passageTop)continue;
    const s=arch&&y>6.6&&y<7.4?6.827:y;
    const row=axes.map((x,i)=>{
      if(h<1)return light(panes.landing);
      return w>1.57?light(panes.wide):flatWindow(Math.round(x*L)+i,Math.floor(s/2.81));
    });
    windows(f,axes,s,w,h,row);
  }
  const infill=wing===1?[white,old,grey,cream,vinyl]:[grey,rib,white,tan,old];
  for(const [j,b] of stack.entries()){
    balcony(f,b.at,b.width,b.base,infill[j],{depth:.92,height:2.637,inset:.091});
  }
}

function turn(wing,i){
  const {profile:p,outline:ring}=wing;
  p.aggregate='silicate';p.wall=i===3?'#e4e3dd':'#c1baaf';
  const faces=p.edgeFaces,a=ring[4],b=ring[5],c=ring[0];
  const L=length(ring,4),R=length(ring,5);
  const cos=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(L*R);
  const reach=.963*Math.sqrt((1-cos)/(1+cos));
  if(i===3&&faces[4].entries?.length){
    // На обеих панорамах магазин справа от арки, до поворота стены.
    const [entry]=faces[4].entries;
    faces[4].entries=[];
    faces[5].entries=[{...entry,at:.483,paint:'#514842',fascia:'#85867e'}];
  }
  for(const pass of wing.passages||[])pass.height=passageTop;
  for(const face of faces)for(const pass of face.passages||[])pass.height=passageTop;
  for(const j of [1,2])turnRear(faces[j],length(ring,j),i,j);
  turnFront(faces[4],L,i,4,reach);
  turnFront(faces[5],R,i,5,reach);
  if(i===3){
    // Стенки проезда слегка развёрнуты. Считаем фактический уклон,
    // иначе дальний край росписи исчезает за плоскостью простенка.
    const [[,inner],[,outer]]=wing.passages[0].ends;
    const dx=inner[0]-outer[0],dz=inner[1]-outer[1];
    const ux=(c[0]-b[0])/R,uz=(c[1]-b[1])/R;
    faces[5].komm.turn12.skew=(dx*ux+dz*uz)/(dz*ux-dx*uz);
  }
}

// 12/1. Охристый кирпич и красные парапеты. Вид от остановки,
// панорама 2025 г.: два крайних остекления почти заподлицо,
// среднее опирается на два выступающих пилона и делится на две части.
const burnt='#ad543c',sand='#dba46a',bankProjection=1.81;
function bank(wing){
  const {profile:p,outline:ring}=wing;
  const [yard,end,street]=p.edgeFaces;
  p.wall=sand;p.aggregate='silicate';
  end.belt.paint=burnt;
  Object.assign(end.komm.weave,{color:'#96432d',width:7.348,low:2.84,high:14.612});
  for(const [f,court] of [[street,false],[yard,true]]){
    const k=f.komm;
    const L=length(ring,court?0:2);
    reset(f);
    k.panels[0][4]=burnt;k.panels[1][4]=sand;
    for(const q of k.panels.slice(2))q[4]=court?'#b56249':'#984933';
    const axes=court?[.068,.159,.359,.641,.841,.932]:[.263,.35,.65,.737];
    for(let j=0;j<5;j++){
      const y=1.199+2.81*j;
      if(j||court){
        windows(f,axes,y,1.259,1.441,axes.map((u,i)=>{
          const side=(i+j*3)%4;
          if(!court&&j===2&&i===1)return light(panes.openL);
          return light(side===1?panes.old:side===3?panes.equal:panes.right);
        }));
      }else{
        const tall={sashes:[.82,1.02,.82],frame:PVC,transom:true};
        windows(f,axes,.857,1.771,1.893,axes.map(()=>light(tall)));
      }
      if(court&&j)windows(f,k.pilots,3.604+2.81*(j-1),.918,1.582,
        [light(panes.left),light(panes.right)]);
      if(!court&&!j)continue;
      for(const x of court?[.5]:[.115,.5,.885]){
        const centre=x===.5;
        const glazing=centre?[1,1,1,1,1,1,1,1]:[.96,1,1,1,1,1,1,.96];
        const style={paint:'#b7563e',apron:'sheet',frame:j===2?'#ece9dd':PVC,
          sashes:glazing,transom:!centre&&((x<.5&&j===4)||(x>.5&&j===3))};
        if(court)style.transom=j===4||j===1;
        else if(x<.5)style.transom=j===4||j===1?[1,2,3,4,5,6,7]:j===2?[7]:false;
        if(j===3&&centre)style.ajar=2;
        if(j===2&&x<.5)style.ajar=7;
        balcony(f,x,L*(centre?.173:.171),.719+j*2.81,style,{
          height:2.655,depth:court?.984:centre?bankProjection:.456,
          inset:centre?.227:.729,roomLights:true,brickApron:true,
          railHeight:.966,header:.051,sideWall:centre?.185:.157,
          sidePaint:centre?burnt:sand,split:centre
        });
      }
    }
  }
  street.signs=[[.5,3.989,'УРАЛСИБ  |  БАНК',4.992,.934,'#2c528a','#f1f1ea',bankProjection+.109],
    // Над первой витриной. У двери номер перекрывали пилястра и блок кондиционера.
    [.263,3.039,'КОММУНИСТИЧЕСКАЯ, 12/1',2.385,.346,'#35629a','#f0f2ed',.092]];
}

export function shape12(house){
  if(String(house.id)==='402596265')return bank(house.wings[0]);
  if(String(house.id)!=='230709241')return;
  for(const [i,wing] of house.wings.entries()){
    if(i===1||i===3){
      turn(wing,i);continue;
    }
    const {profile:p,outline:ring}=wing,faces=p.edgeFaces;
    p.wall=i===2?'#aea497':'#b6ac9f';p.aggregate='komStone';
    for(const e of wing.extras||[])if(e.at[1]>p.eave)e.at[1]+=15.60-p.eave;
    p.eave=15.60;
    const entrance=i===2?3:1;
    entranceSide(faces[entrance],i,length(ring,entrance));
    gardenSide(faces[4-entrance],i);
    if(i===0)eastEnd(faces[2],length(ring,2));
  }
}

// Расшивка видна над штукатуркой цоколя и на полях лестниц.
// В дальнем варианте остаются основные полосы и силуэт оголовков.
function panelDetails(f,face,model,simple){
  const L=f.length,k=face.komm,n=k.grid12,cap=model.eave+.14;
  const {sheet,box}=f.joinery;
  const front=!!face.entries?.length;
  if(n===4){
    if(!simple){
      const door=L*.683;
      sheet(door-.318,door+.318,deck+2*floor+.092,deck+2*floor+.901,-.004,'#dad8cb');
      box(L*.5-3.169,L*.5+3.169,15.043,15.166,-.022,1.178,'#665d54');
      box(L*.621-1.922,L*.621+1.922,3.265,3.352,-.012,1.332,'#674c48');
      sheet(L*.181,L*.207,.624,.764,.026,'#554f47');
    }
    return;
  }
  box(-.014,L+.014,cap-.155,cap+.018,-.041,.307,'#544f49');
  sheet(0,L,cap-.241,cap-.156,.029,'#8c8176');
  if(!simple){
    // Тонкий шов тёмной мастики на светлой заделке между панелями.
    for(const u of face.joints.u){
      const x=u*L;
      sheet(x-.012,x+.012,1.273,cap-.242,.021,'#9b9289');
    }
    for(const y of face.joints.y)sheet(0,L,y+.046,y+.064,.024,'#938a7f');
    if(k.section===4&&!front){
      const x=17.5*L/n;
      for(const level of [3,4])box(x-.739,x+.739,sill+level*floor-.237,sill+level*floor-.055,.003,.354,'#625e56');
      conditioner(f,L*.989,12.592);
    }
    for(let i=0;i<n;i++){
      if(i%5===2&&front)continue;
      const x=(i+.5)*L/n;
      sheet(x-.127,x+.127,cap-.367,cap-.245,.037,'#484238');
      if(i%3===1){
        sheet(x-.166,x+.166,.626,.832,.031,'#797a70');
        sheet(x-.132,x+.133,.649,.81,.038,'#403e38');
      }
    }
  }
  // Две шапки вытяжек над лестничным окном, ряд более широких
  // вентиляционных тумб отнесён к противоположной кромке кровли.
  for(let i=0;i<n/5;i++){
    for(const offset of front?[-1.34,1.34]:[.41]){
      const x=(i+.5)*L*5/n+offset,w=front?.389:.711;
      const back=front?-1.593:-2.017,top=cap+(front?1.023:1.17);
      box(x-w,x+w,cap-.202,top-.168,back,back+.882,'#a89f8e');
      box(x-w,x+w,top-.168,top-.101,back+.061,back+.854,'#57534d');
      box(x-w-.077,x+w+.077,top-.104,top,back-.076,back+.955,'#48433f');
      if(!simple)for(const q of [x-w,x+w-.058])
        box(q,q+.058,top-.179,top-.092,back,back+.878,'#706e64');
    }
  }
}

function conditioner(f,x,y){
  const {sheet,box}=f.joinery;
  box(x-.361,x+.361,y-.242,y+.242,.013,.331,'#dbd8cd');
  sheet(x-.265,x+.093,y-.179,y+.179,.336,'#82837c');
  for(const u of [-.209,-.14,-.073,-.005,.062])
    sheet(x+u,x+u+.015,y-.167,y+.167,.343,'#c6c3b8');
}

// Под аркой в 2025 году видны голубое поле и тёмные силуэты.
// Передана различимая с улицы часть, без догадки о закрытой части стены.
function archWall(f,edge,skew){
  const {b}=f.joinery;
  const p=(d,y,z)=>f.point(edge+skew*d+z,y,-d);
  const fill=(tone,z,...xy)=>{
    const a=p(xy[0],xy[1],z),c=new Color(tone);
    for(let i=4;i<xy.length;i+=2){
      b.face(a,p(xy[i-2],xy[i-1],z),p(xy[i],xy[i+1],z),c);
    }
  };
  const dark='#303e42';
  fill('#c1bdad',.028, .038,-.19, 5.14,-.19, 5.14,.513, .038,.513);
  fill('#849fa8',.027, .038,.513, 5.14,.513, 5.14,3.097, .038,3.097);
  fill('#8f9da0',.034, .08,1.038, 5.09,1.385, 5.09,.513, .08,.513);
  fill('#435055',.043, .084,.531, 1.697,.531, 1.323,1.055, .654,1.484, .084,1.513);
  fill(dark,.042, 1.387,.535, 1.728,.535, 1.765,1.416, 1.539,2.349, 1.342,1.319);
  fill('#50595a',.047, 1.532,.535, 1.632,.535, 1.687,1.443, 1.539,2.349);
  const figure=(x,s,tone)=>{
    const y=.516,q=(...xy)=>fill(tone,.054,...xy.map((v,i)=>(i%2?y:x)+v*s));
    q(-.256,0,.257,0,.223,.716,.095,.945,-.136,.945,-.273,.674);
    q(-.135,.951,.096,.951,.124,1.143,.031,1.261,-.082,1.228,-.145,1.098);
    q(-.369,.297,-.273,.282,-.085,.917,-.176,.894);
    q(.353,.378,.287,.278,.106,.931,.189,.869);
  };
  figure(2.308,1.077,dark);
  figure(3.033,.813,'#3b4a4f');
  fill('#765641',.062,2.916,.543,3.468,.515,3.614,.926,3.413,1.15,3.081,1.092);
}

function cornerDetails(f,face,simple){
  const L=f.length,k=face.komm;
  const {box,sheet}=f.joinery;
  const {arch,stack}=k.turn12;
  const x=stack*L+(k.i===4?1:-1)*(arch?1.462:1.544);
  // Глухой кирпичный торец у одного края лоджии.
  box(x-.071,x+.071,arch?passageTop:3.302,17.426,-.041,arch?.677:.831,'#b5ab9d');
  const cap=k.i===4?L:0;
  const reach=face.apartmentBays.find(b=>b.corner).cornerReach;
  const joint=cap+(k.i===4?1:-1)*reach;
  box(joint-.049,joint+.049,3.257,17.37,.919,1.013,'#c2beb3');
  if(simple)return;
  if(arch){
    const pass=face.passages[0];
    const l=pass.at*L-pass.width*.5;
    sheet(l,l+pass.width,passageTop+.17,passageTop+.256,.046,'#b0a99e');
    conditioner(f,L*.251,9.918);
    archWall(f,l,k.turn12.skew);
    // Низкий щит на козырьке, рядом небольшие таблички у входа.
    const u=face.entries[0].at*L;
    box(u-1.151,u+1.151,2.934,3.616,1.082,1.219,'#d4d1c6');
    sheet(u-1.069,u+1.069,3.022,3.546,1.226,'#aaa8a8');
    sheet(u+.817,u+1.056,3.03,3.541,1.23,'#827388');
    sheet(u+.849,u+1.314,1.69,2.012,.074,'#6d6268');
    sheet(u+.777,u+1.066,2.12,2.399,.072,'#587283');
    // На верхней створке сохранена тёмная металлическая решётка.
    const y=3.346+4*2.811;
    for(const h of [y+.281,y+.929])sheet(.034,3.036,h,h+.055,1.018,'#6e5749');
    for(let i=0;i<7;i++){
      const u=.082+i*.482;
      sheet(u,u+.035,y+.277,y+.946,1.019,'#685042');
    }
    box(stack*L-1.474,stack*L+1.474,17.239,17.354,-.067,.809,'#926242');
  }
  if(k.section===3&&k.i===4){
    conditioner(f,L*.171,4.039);conditioner(f,L*.169,11.952);
  }
  if(k.section===1&&k.i===4){
    const x=.705*L;
    for(let i=-4;i<=4;i++){
      const q=x+i*.179;
      sheet(q-.008,q+.008,1.127,2.419,.04,'#858a86');
    }
    sheet(x-.819,x+.819,1.741,1.759,.042,'#858a86');
  }
}

function bankDetails(f,face,simple){
  const L=f.length,k=face.komm,{box,sheet}=f.joinery;
  if(k.weave){
    box(0,L,14.587,14.685,-.023,.068,'#a7805f');
    return;
  }
  if(k.pilots){
    for(const t of k.pilots){
      const x=t*L;
      for(const s of [-1,1]){
        const u=x+s*1.321;
        box(u-.115,u+.115,3.285,15.356,-.027,.283,'#b45e46');
      }
    }
    return;
  }
  if(!k.crown)return;
  for(const s of [-1,1]){
    const u=L*.5+s*2.658;
    // Плоскость фасада идёт до торцов двух простенков. Между
    // ними стыкуются по четыре секции рам с каждой стороны.
    box(u-.18,u+.18,3.36,14.827,-.022,bankProjection+.069,'#a64d37');
    box(u-.199,u+.199,14.805,14.894,-.047,bankProjection+.121,'#706c62');
    // Обе опоры стоят у наружной кромки лоджии. За ними,
    // между стеной и d=1.624, идут пандусы двух соседних входов.
    box(u-.18,u+.18,-.614,3.372,bankProjection-.109,bankProjection+.063,'#a64d37');
    box(u-.208,u+.208,-.622,.316,bankProjection-.142,bankProjection+.094,'#a69984');
    if(simple)continue;
    const left=s>0?.596*L:.03*L,right=s>0?.97*L:.404*L;
    sheet(left,right,8.697,8.814,.029,'#c38e57');
    sheet(left,right,14.505,14.587,.026,'#c38e57');
  }
  if(simple)return;
  sheet(.177*L,.40*L,3.222,3.281,.087,'#c7a252');
  conditioner(f,.166*L,2.616);conditioner(f,.373*L,6.435);
  conditioner(f,.777*L,9.102);conditioner(f,.78*L,15.936);
}

export function detail12(f,face,model,holes,ground,simple){
  const k=face.komm;
  if(k.grid12)panelDetails(f,face,model,simple);
  if(k.turn12)cornerDetails(f,face,simple);
  if(k.num==='12А')bankDetails(f,face,simple);
}
