// East of the centre. The outline starts at the surveyed OSM corner. Edge
// numbers identify the stair side, including the short blocks turned across
// the row. Adjacent houses often have their entrances facing one another.
import { refineTchaikovsky } from './tchaikovsky.js';
import { yunostiShop } from './newtown_yunosti_turn_shop.js';
import addresses from './east_addresses.json';

// Entrances, courtyard edge, wall, roof, ridge rise, construction, storeys.
// The 68–72 m slabs on Чайковского have four stairwells. At 8, 16 and
// 22 they face the opposite way to the next row (house entrance maps).
const rows = {
  Ч4:  [4,3,'c0af96','695f57',1.97],
  Ч4А: [4,1,'bdad9c','706963',1.94],
  Ч4Б: [4,3,'c8bba6','597164',2.12],
  Ч6:  [4,3,'d1a488','8e4840',2.24,'block'],
  Ч6А: [4,1,'b7aa9e','777269',2.07,'end'],
  Ч6Б: [4,3,'cc966d','755d51',1.87,'panel'],
  Ч8:  [4,1,'bdab96','a74238',2.05],
  Ч8А: [2,3,'bbaa97','99483e',1.93],
  Ч10: [4,3,'c5b49c','746b5d',2.14],
  Ч10А:[2,3,'c4b2a1','635f57',1.83],
  Ч12: [4,3,'b69b84','7e6b5d',1.85],
  Ч12А:[2,3,'c0b5a1','766b58',1.9],
  Ч14: [4,3,'bfae95','655c53',1.96],
  Ч14А:[2,3,'bba89a','695c56',1.94],
  Ч16: [4,1,'ccbaa7','74675e',1.89],
  Ч16А:[4,1,'cbb396','a34235',2.11,'block'],
  Ч18: [2,2,'bfac94','786958',1.89],
  Ч20: [4,3,'c3ad96','725e54',1.88],
  Ч20А:[4,3,'c5866b','755449',1.96,'panel'],
  Ч22: [4,1,'bfae95','63574b',2.12],
  Ч22А:[4,1,'c89175','7f6b5d',1.88,'block'],
  Ч24: [2,2,'bfad98','685b50',1.82],
  Ч26: [4,3,'e0a34b','7c7061',2.16,'panel'],
  Ч26А:[4,3,'c4b4a1','776860',1.95,'block'],
  Ч28: [2,2,'b8a997','695849',2.11],
  Л72: [4,3,'bdad9b','64574a',2.26,'brick',4],
  Л74: [4,1,'c6afa0','79625a',2.15,'brick',4],
  Л76: [4,3,'bfac92','6b6256',2.22,'brick',4],
  Л76А:[4,3,'cd8c72','77675b',.19,'block'],
  Л78: [4,1,'c9b9a3','736758',2.12,'brick',4],
  Л80: [4,3,'cebea6','665c52',2.11],
  Л82: [6,6,'b9ab97','6a655b',.20,'corner'],
};

// Ground-floor shop windows, door, fascia and sign in wall coordinates.
// u increases in the direction of the footprint, right to left from outside.
const shops = {
  Ч4:[[.03,.31,'ВОСТОК','#383c40','#f3d999','#595350'],[.36,.67,'Практическая магия','#eee3db','#82464a','#efebe4'],
      [.72,.98,'Цветочный дворик','#683742','#fee2dd','#dad1c1']],
  Ч6:[[.05,.35,'','#a85844','#fff','#eddbbe'],[.53,.86,'КЛИЕНТ','#943d35','#fff','#deddcd']],
  Ч8:[[.012,.55,'Пятёрочка','#b9282d','#fff','#dedbd2'],[.60,.78,'OZON','#2356dd','#fff','#dad8d1']],
  Ч14:[[.015,.59,'ЧИЖИК','#ffda27','#231e17','#e1ddce'],[.59,.98,'УРАЛ','#a03734','#fff','#dfddce']],
  Ч18:[[.68,1,'ДЕНТИС','#274894','#fff','#9b5f4c']],
  Ч20:[[.08,.42,'ПОЧТА РОССИИ','#285f99','#fff','#dcdedb'],[.77,.98,'OZON','#2354c5','#fff','#d4ccbe']],
  Ч22:[[.26,.43,'КАРТА МИРА','#438595','#fff','#ebe3d2'],
        [.65,.985,'КОЛОС','#508054','#fff','#dfdbd0']],
  Ч24:[[0,.29,'АПТЕКА   ПЛАНЕТА ЗДОРОВЬЯ','#eceadd','#507633','#eeece3'],[.31,.57,'Аптека ПЛЮС','#575b59','#fff','#e5ded3'],[.63,.91,'ВИЗИТ','#486355','#fff','#dfdcd4']],
  Ч28:[[.18,.5,'ЦЕНТРОФИНАНС','#ebdb46','#415345','#e8e0ca'],[.51,.995,'АПТЕКА   ЗДОРОВЬЕ','#11745a','#fff','#efeee2']],
  Л72:[[.01,.30,'Красное&Белое','#b41e29','#fff','#e7d6b8']],
  Л80:[[.826,1,'Дорожный','#323764','#fff','#e2bab1']]
};

// At 22 the two signs on the north return point in opposite directions.
// The short cafe frontage shares the east wall with the four stairwells.
const cafe22=[[.013,.096,'АРТ-КАФЕ','#3a614c','#fff','#d8d3c2']];
const white='#e8e4db';
function wall(plinth) {
  return {windows:[],widths:[],heights:[],sills:[],plinth,foundation:'#91887d',trimMode:'plain',
    photoPanes:true,surveyWindows:true,entries:[],apartmentBays:[],bands:[],signs:[]};
}
function windows(f,axes,sill,w=1.34,h=1.44){
  if(!axes.length)return;
  f.windows.push(axes);
  f.sills.push(sill);
  f.widths.push(w);
  f.heights.push(h);
}
const shopDoor=(u,width=1.5,bottom=.43)=>({at:u,bottom,height:2.15,width,canopy:'flat',steps:true,paint:'#4b6062'});
function storefront(f,shops,length){
  for(const [l,r,name,paint,ink,fill] of shops){
    const span=length*(r-l),u=(l+r)/2;
    (f.cladding??=[]).push([l,r,f.plinth,3.29,fill]);
    const n=Math.max(2,Math.round(span/3.45)),door=shops===cafe22?1:n>3?Math.floor(n*.42):0;
    const axis=i=>l+(i+.5)*(r-l)/n;
    const show=[];
    for(let i=0;i<n;i++)if(i!==door)show.push(axis(i));
    windows(f,show,1.04,Math.min(span/n-.43,3.07),1.5);
    const leaf=shopDoor(axis(door),Math.min(1.68,span/n-.55),.5);
    if(name==='Аптека ПЛЮС'||name==='ВИЗИТ')leaf.canopy='hip';
    if(shops===cafe22)leaf.shop=true;
    f.entries.push(leaf);
    if(name)f.signs.push([u,3.06,name,Math.min(span-.14,Math.max(5,name.length*.54)),.75,paint,ink]);
  }
}
function balconies(f,axes,rows,step,random,w,opts={}){
  const panels=opts.tints||[white,'#dcd8ce','#a4a096','#849687','#a5907a','#ece9e1','#cdc9be','#aab8b7'];
  for(const x of axes)for(let floor=opts.start??1;floor<rows;floor++){
    const glass=random()<(opts.rate??.69);
    const rail=!glass&&random()<.33;
    const paint=panels[Math.floor(random()*panels.length)];
    const flat=opts.recess;
    const top=floor===rows-1;
    f.apartmentBays.push({at:x,width:w,base:f.plinth+step*floor+.035,height:step-.035,
      depth:flat?.28:1.00,inset:flat?1.04:0,access:true,panel:glass?'glazed':rail?'rail':'solid',
      paint:glass&&random()<.47?white:paint,frame:random()<.75?'#eeeae2':'#907867',
      panes:Math.max(3,Math.round(w/.72)),railHeight:flat?.95:.84,metalRail:!glass,
      cover:top&&!flat?(glass?'awning':'open'):undefined,
      glazing:['#546568','#627273','#485858','#5d6a68'][Math.floor(random()*4)]});
  }
}
function stairs(f,axes,storeys,step){
  for(const u of axes)f.entries.push({at:u,bottom:.33,width:1.14,height:2.07,paint:'#574037',canopy:'flat',steps:true});
  for(let i=0;i<storeys-1;i++)windows(f,axes,2.99+i*step,1.13,1.92);
  f.servicePipe=2.78;
}
function address(key,elevation,which){
  const [id,outline,year,url,date]=addresses[key];
  const street=key[0]==='Ч'?'Чайковского':'Лысьвенская';
  const number=key.slice(1);
  const facts=which || [elevation.rows+' эт.',elevation.roofForm==='flat'?'плоская кровля':'вальмовая кровля'].join(' · ');
  return {id,keys:[id],address:street+', '+number,facts,panorama:{url,date,source:url.includes('google')?'Google':'Яндекс'},
    basis:'Контур OpenStreetMap. Этажность и открытые фасады по панорамам, скрытые деревьями участки по соседним секциям.',
    wings:[{key:id,outline,profile:elevation,extras:[],rows:elevation.rows,year}]};
}
function longFace(f,key,side,street,n,length,p,kind,rng){
  const courtyard=!street,step=2.79, shop=street?shops[key]:key==='Ч22'?cafe22:null;
  const combine=list=>Array.from({length:n},(_,i)=>list.map(u=>(i+u)/n)).flat();
  const pattern=kind==='panel'||kind==='end';
  const brick=kind==='brick'||kind==='end';
  const tight=length/n<15;
  const centreSteps=pattern&&courtyard&&key[0]==='Ч'&&n===4;
  const bayAxes=combine(centreSteps?[.228]:pattern?[.5]:courtyard?[.115,.885]:[.275,.725]);
  const stepAxes=combine(pattern&&!centreSteps?[.26]:[.5]);
  const inner=centreSteps?[.078,.729,.917]:courtyard?pattern?[.078,.748,.918]:[.31,.69]:pattern?[.08,.272,.728,.92]:[.086,.5,.914];
  const axes=combine(inner);
  const wide=combine(tight?[.5]:[.086,.914]);
  for(let i=0;i<p.rows;i++){
    const all=i?axes:[...axes,...bayAxes].sort((a,b)=>a-b);
    const xs=all.filter(u=>i||!shop?.some(([l,r])=>l-.86/length<u&&u<r+.86/length));
    const y=f.plinth+.77+i*step;
    const bigger=x=>wide.some(u=>Math.abs(u-x)<.002)||(!i&&bayAxes.includes(x));
    windows(f,xs.filter(x=>!bigger(x)),y,1.34);
    windows(f,xs.filter(bigger),y,1.98);
  }
  if(courtyard)stairs(f,stepAxes,p.rows,step);
  const w=pattern?3.34:Math.min(3.14,length/n*(courtyard?.207:.217));
  balconies(f,bayAxes,p.rows,step,rng,w,{rate:key==='Ч12А'?.82:.705,tints:key==='Ч12А'?['#396991','#688e7d','#b8bfb4',white]:null});
  if(shop) storefront(f,shop,length);
  f.downpipes=[.008,...Array.from({length:n-1},(_,j)=>(j+1)/n).filter((u,j)=>j%2===0),.992];
  if(!brick){
    const count=n*(pattern?4:5);
    f.joints={u:Array.from({length:count-1},(_,i)=>(i+1)/count),y:Array.from({length:p.rows-1},(_,i)=>f.plinth+(i+1)*step),color:key==='Л76А'?'#bc826c':'#b5a493'};
    if(key==='Ч6')f.zones=[[.315,.68,'#ded4c9']];
    if(key==='Ч20А'||key==='Ч22А')f.joints.color='#a86551';
    if(key==='Ч26') f.zones=[[.2,.4,'#eed6a6'],[.6,.8,'#e5cb93']];
  }
  if(p.roofRise>.25)f.dormers=(length>45?[.26,.73]:[.5]).map(at=>({at,width:1.23,height:.74,depth:2.2,kind:'gable',seat6:true}));
  if(key==='Л76А')windows(f,Array.from({length:36},(_,i)=>(i+.5)/36),p.eave-.52,.46,.23);
  if(street&&['Ч24','Ч28'].includes(key))f.signs.push([.5,p.eave-.54,key==='Ч24'?'1964':'1966',2.1,.65,p.wall,'#864c34']);
}
function endFace(f,key,i,length,p,kind,rng){
  const special=['end','panel'].includes(kind);
  const axes=special?[.68]:['Ч12','Ч10А'].includes(key)?[.26,.715]:[.291,.709];
  for(let j=0;j<p.rows;j++) windows(f,j||!special?axes:[.377,.68],f.plinth+.77+j*2.79,1.32);
  if(special)balconies(f,[.38],p.rows,2.79,rng,Math.min(3.81,length*.32),{rate:.82});
  if(['Ч10','Ч12','Ч10А','Ч12А'].includes(key)){
    f.cladding=[];
    for(const h of [4.38,9.96])for(let j=0;j<3;j++){
      const l=i===0?.375:.04;
      f.cladding.push([l,l+.27,h+j*.35,h+j*.35+.175,'#9c6046']);
    }
  }
  if(kind==='block'||kind==='panel') f.joints={u:[.2,.4,.6,.8],y:Array.from({length:p.rows-1},(_,i)=>f.plinth+(i+1)*2.79)};
  if(i===0&&key==='Ч22'){
    f.awnings=[[.015,.985,'#386450',1.12]];
    f.signs.push([.145,3.95,'КОЛОС →',3.44,.67,'#293767',white],
                 [.145,3.23,'← АРТ-КАФЕ',3.44,.67,'#293767',white]);
  }
  if(i===0&&key==='Ч8')f.signs.push([.48,3.26,'Пятёрочка',5.1,.86,'#b82a26',white]);
}


// No. 82. The two street returns, the 45 degree corner and the recessed
// courtyard balconies do not follow the 1960s layout across the street.
function cornerFace(f,i,length,p,rng){
  const step=2.83;
  if(i===7||i===3){
    const y0=1.76,dx=.124,dz=1.47;
    f.cladding=[];
    const pattern=['1110111','1111010','0110010','0100001','0101001','1000011','0000010','1001011','1110111'];
    pattern.forEach((line,j)=>[...line].forEach((v,k)=>{
      if(v!=='1')return;
      const l=.065+k*dx,y=y0+(8-j)*dz;
      for(const [a,b,c,d] of [[0,dx,0,.19],[0,dx,dz-.20,dz],[0,.016,.19,dz-.20],[dx-.016,dx,.19,dz-.20]])
        f.cladding.push([l+a,l+b,y+c,y+d,'#a36343']);
    }));
    return;
  }
  // The inner chamfer has its own porch, beside the short return.
  if(i===5){stairs(f,[.50],5,step);return;}
  const front=i===0, yard=i===6;
  const bays=front?[.083,.19,.331,.442,.557,.669,.814,.917]:yard?[.173,.477,.78]:
    i===1?[.24,.73]:i===2?[.22,.49,.78]:[];
  const axes=front?[.239,.28,.714,.755]:yard?[.043,.092,.258,.306,.352,.397,.564,.61,.656,.702,.864,.92,.964]:
    i===1?[.49]:i===2?[.072,.36,.631,.927]:[.09,.29,.48,.646,.887];
  const entries=yard?[.092,.397,.702,.92]:i===4?[.48]:[];
  for(let k=0;k<5;k++){
    const s=f.plinth+.76+k*step;
    windows(f,axes.filter(a=>!entries.includes(a)),s,1.39,1.46);
    if(front){
      for(const c of [.26,.734]){
        (f.cladding??=[]).push([c-.05,c+.05,s-.29,s-.05,'#985b3d'],[c-.05,c+.05,s+1.52,s+1.73,'#985b3d']);
        for(const x of [c-.046,c,c+.046])f.cladding.push([x-.0022,x+.0022,s-.05,s+1.52,'#985b3d']);
      }
    }
  }
  if(entries.length)stairs(f,entries,5,step);
  for(const [j,u] of bays.entries()){
    const recess=!front||[0,3,4,7].includes(j);
    balconies(f,[u],5,step,rng,front?(recess?5.8:3.72):yard?6.42:4.45,{start:0,recess,rate:.88,tints:[white,'#eae9e4','#c3c8c2','#c3b6a5']});
  }
  f.downpipes=[.012,.985];
}
function residential(key,[sections,entry,paint,cap,rise,construction='brick',storeys=5]){
  const [id,outline]=addresses[key];
  let state=Number(id);
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const flat=rise<=.25, corner=construction==='corner',plinth=corner?.53:.68;
  const p={shape:'catalog',form:'plain',rows:storeys,wall:'#'+paint,roof:'#'+cap,stone:'#d4cbbd',
    roofForm:flat?'flat':'hip',roofRise:rise,roofEdge:flat,streetSigns:true,
    aggregate:['brick','end','corner'].includes(construction)?'silicate':'coarse',
    eave:plinth+(corner?2.83:2.79)*storeys+(flat?.88:.4),edgeFaces:[],
    flueDepth:flat?3.4:5.04,flueColor:'#c9bba4',flueWidth:.84,flueHeight:.64,chimneys:flat?0:sections+2};
  const front=corner?0:(entry+2)%4;
  for(const [i,a] of outline.entries()){
    const b=outline[(i+1)%outline.length], dx=b[0]-a[0],dz=b[1]-a[1];
    const length=Math.hypot(dx,dz);
    if(i===front)p.bearing=Math.atan2(dz,dx)*180/Math.PI;
    const f=wall(plinth);
    f.bands.push([p.eave-.18,.145,.215,flat?'#aaa498':'#847b70']);
    if(corner)cornerFace(f,i,length,p,rng);
    else if(i===front||i===entry)longFace(f,key,i,i===front,sections,length,p,construction,rng);
    else endFace(f,key,i,length,p,construction,rng);
    if(length>=11&&(i===front||length<16&&i!==entry)){
      const short=length<16;
      f.signs.push([short?.86:.037,short?4.29:3.96,key.slice(1),.76,.49,'#25527c','#f5f0df']);
    }
    const outlets=i===front?shops[key]:key==='Ч22'&&i===entry?cafe22:null;
    if(outlets){
      f.awnings=outlets.map(([a,b,txt,paint,ink,fill])=>
        [a,b,key==='Ч24'&&a===0?'#84352e':key==='Ч14'?'#b53b35':paint,txt==='АПТЕКА   ПЛАНЕТА ЗДОРОВЬЯ'?1.96:1.12]);
    }
    p.edgeFaces.push(f);
  }
  const item=address(key,p);
  const wing=item.wings[0];
  // This flag is also used by the path and vegetation passes.
  wing.east=key;
  if(flat){
    const a=outline[front],b=outline[(front+1)%outline.length],ang=p.bearing*Math.PI/180;
    for(let j=0;j<8;j++){
      const v=(j+.5)/8,depth=j%2?4.5:7.75;
      const x=a[0]+(b[0]-a[0])*v-depth*Math.sin(ang),z=a[1]+(b[1]-a[1])*v+depth*Math.cos(ang);
      for(const [w,h,y,color] of [[1.24,.79,.38,'#b3a188'],[1.43,.09,.809,'#706a60']]){
        wing.extras.push({at:[x,p.eave+rise+y,z],rotation:-p.bearing,size:[w,h,w*.67],color});
      }
    }
  }
  return item;
}

export const eastHouses=Object.entries(rows).map(([key,def])=>residential(key,def));

// Edges in the same order as the address outlines. Keep the narrow service
// wings and the cut-in porch of the bathhouse, even on the far mesh.
const amenities = {
  Ч2:['Магнит',2,8.15,'#c99372',[0,2,7]],
  Ч16В:['Хозяйственный корпус',1,4.53,'#ae9e89',[0,2]],
  Ч17Б:['Магазины и пункт выдачи',2,9.05,'#bfc0bc',[5,0]],
  Ч20Б:['Павильон у стадиона',1,3.23,'#e5e1d4',[1,2]],
  Ч21:['Банно-прачечный комбинат',2,9.52,'#c9b89b',[6,7]],
  Ч22В:['Павильон',1,3.36,'#e6e2d7',[4,5]],
  Ч23:['Аринин двор',2,8.65,'#b3b4ad',[6,7]],
  Л72А:['Монетка',2,7.25,'#e8d59b',[0,3]],
  Р0782:['Подстанция',1,7.62,'#b2bfcc',[2,3]],
  Р0743:['Павильон у перекрёстка',1,3.06,'#abafaa',[1]],
  Р0706:['Гаражи',1,3.56,'#c2b9a5',[0]],
  Р0777:['Мастерские',1,5.62,'#a8745b',[0,3]],
  Р0772:['Корпус у торгового двора',1,4.93,'#588a87',[4,3]]
};
function service(key,[name,count,eave,paint,fronts]){
  const [,outline]=addresses[key];
  const bath=key==='Ч21',shed=key==='Ч16В'||key==='Р0706'||key==='Р0777';
  const rise=key==='Л72А'?2.03:key==='Ч22В'?1.32:.18;
  const p={rows:count,eave,wall:paint,stone:'#d7d2c3',roof:'#656961',roofForm:rise>.25?'gable':'flat',
    roofRise:rise,roofEdge:rise<.25,shape:'catalog',form:'plain',aggregate:shed?'silicate':'fine',
    chimneys:0,streetSigns:true,edgeFaces:[]};
  for(const [i,a] of outline.entries()){
    const b=outline[(i+1)%outline.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),main=fronts.includes(i);
    if(i===fronts[0])p.bearing=Math.atan2(dz,dx)*180/Math.PI;
    const f=wall(.31);
    p.edgeFaces.push(f);
    const n=Math.max(1,Math.round(l/3.88)),axes=Array.from({length:n},(_,j)=>(j+.5)/n);
    const label=(u,y,txt,w,h,bg,fg=white)=>f.signs.push([u,y,txt,Math.min(w,l*.96),h,bg,fg]);
    const band=(y,h,fill,reach=.13)=>f.bands.push([y,h,reach,fill]);
    if(key==='Ч17Б'){
      band(7,2.05,'#bb382a');band(3.49,1.53,'#bf3829');
      f.joints={u:axes,y:[3.46,5.04,6.98]};
    }
    if(key==='Ч23')band(7.75,.89,'#c63323');
    if(key==='Ч2'){
      f.cladding=[[0,1,.31,3.95,'#e4e4dc']];
      if(main)band(3.55,1.0,'#b63127',.082);
    }
    if(key==='Л72А'){
      f.cladding=[[0,1,.31,3.18,white]];
      band(.35,.6,'#61953e');band(2.99,1.21,'#e2732c',.076);
    }
    if(key==='Р0782'){
      band(6.45,.43,'#3c6292');
      if(i===2) label(.54,6.67,'ПЕРМЭНЕРГО',5.85,.54,'#285385');
    }
    if(bath) f.joints={u:Array.from({length:n*3-1},(_,k)=>(k+1)/(n*3)),y:[1.74,3.01,4.28,5.55,6.82,8.09],color:'#b0a68e'};
    if(l<4.2)continue;
    if(shed){
      if(main)for(const u of axes)f.entries.push({at:u,width:Math.min(3.27,l/n-.44),height:2.86,bottom:.12,steps:false,paint:'#536169'});
      else if(l>10)windows(f,axes,2.35,1.59,.53);
      continue;
    }
    if(main){
      let at=axes[Math.floor((n-1)/2)];
      if(n<2)at=.65;
      const door={...shopDoor(at,Math.min(2.33,l/n-.51),.46),canopy:count===1?'hip':'flat'};
      if(key==='Р0782')Object.assign(door,{bottom:.17,height:4.13,width:Math.min(3.6,l/n-.41),steps:false,paint:'#516886'});
      f.entries.push(door);
      if(bath){
        f.zones=axes.map(x=>[x-1.22/l,x+1.22/l,'#e4e0cf']);
        windows(f,axes.filter(u=>u!==at),1.04,1.77,1.88);
        windows(f,axes,4.89,1.85,2.05);
        if(i===6)label(at,3.81,'БАНЯ',4.91,.84,'#826956');
      }else if(key!=='Р0782'){
        if(n>1)windows(f,axes.filter(u=>u!==at),count===2?.69:1.09,Math.min(3.13,l/n-.47),count===2?2.39:1.21);
        if(count===2&&key!=='Л72А')windows(f,axes,key==='Ч17Б'?5.47:4.95,
          key==='Ч17Б'?1.66:Math.min(3.24,l/n-.47),key==='Ч17Б'?.88:1.79);
      }
      if(key==='Ч17Б'){
        if(i===5) label(.55,6.25,'ЭЛЕКТРОНИКА   •   БЫТОВАЯ ТЕХНИКА',19,1.75,'#e5e4df','#b03429');
        if(i===0){label(.22,4.23,'СДЭК',5.18,1.17,'#f2f2e8','#247746');label(.59,4.23,'САНТЕХНИКА',8.15,.97,'#b92e25');}
      }
      if(key==='Ч2'&&i!==7)label(.56,4.01,'МАГНИТ',7.29,.98,'#bb2924');
      if(key==='Ч23'&&i===6){
        label(.32,3.8,'Пятёрочка',10.38,1.12,'#318042');
        label(.76,3.78,'АРИНИН ДВОР',10,1.0,'#af3028');
      }
      if(key==='Л72А')label(.47,3.57,'монетка',9.95,1.21,'#e87422');
    }else if(key!=='Р0782'&&l>7){
      if(count===2)windows(f,axes.filter((x,j)=>j%2===0),5.07,1.43,key==='Ч17Б'?.9:1.63);
      if(key!=='Ч17Б')windows(f,axes,1.24,1.43,1.42);
    }
    if(l>8)f.downpipes=[.02,.98];
  }
  if(key==='Ч17Б')yunostiShop(p,outline);
  const item=address(key,p,count+' эт. · '+name);
  item.wings[0].east=key;
  item.basis='Контур и положение на улице по OpenStreetMap. Детали видимых сторон по панорамам, дворовые фасады восстановлены приближённо.';
  if(key.startsWith('Р')){
    item.address='Чайковского · '+name.toLowerCase();
    item.facts=count+' эт.';
  }
  return item;
}
eastHouses.push(...Object.entries(amenities).map(([k,v])=>service(k,v)));
refineTchaikovsky(eastHouses);
