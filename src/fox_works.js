// Лисьи Гнёзда и Углежжение. Контуры заданы исходными вершинами OSM.
// Разновременные съёмки различаются. Состояние кровель и открытых
// площадок взято с ортофото, видимые детали фасадов с улицы.
import {block,plane,renderSign,wallFrame} from './architecture.js';
import {beam,disc,pipe,shell} from './plant.js';
import {drapePolygon} from './works.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
export {default as foxWorksTrees} from './fox_works_trees.json';
import {drain,entry,flat,frames,gable,levels,light,metal,mix,paint,shadow,solid,steps,surface,tone,xz,zinc} from './newtown_forms.js';

const models={
  '231552028': workshop, '231552018': shed, '231552021': leanTo,
  '231552023': ironStore, '231552027': sawmill, '336519982': dairyGate,
  '229836588': blueHall, '230985293': dismantled, '230985292': grilleShop,
  '230985295': strippedHall, '231026255': loading, '231026245': timberWorks,
  '231026248': longStore, '231026257': curvedHangar, '231026265': trailers,
  '231026260': salvage, '231026268': ventHall,
};
export const foxWorksIds=new Set(Object.keys(models));
// На бывших площадках и в пролётах регистрируем лишь сохранившиеся
// объёмы, без препятствия по всему прежнему периметру.
export const foxWorksOpenIds=new Set(['230985293','230985295','231026265','231026260']);
export function foxWorksModel(c,key,r){
  models[key](c,r,levels(c.at,r).mean);
}

const oxide=paint('#714c3b'), iron=paint('#535251'), concrete=paint('#9b998c');
const box=(b,f,l,r,y,t,q,d,col)=>block(b,f,l,r,y,t,q,d,paint(col));
const strip=(b,f,l,r,y,t,d,col)=>plane(b,f,l,r,y,t,d,paint(col));
const point=(f,s,d=0)=>xz(f.point(s,0,d));
const rect=(f,l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]].map(([s,d])=>point(f,s,d));
const height=(c,f,s,d=0)=>c.at(...point(f,s,d))-f.point(0,0,0)[1];
const cut=(c,r)=>c.collision.insert([r]);
const ground=(c,r,col='#a39b88',y=.046)=>drapePolygon(c.paving,c.at,r,paint(col),y,8);
function brace(b,f,s,y,d,t,h,q,size,col){
  beam(b,f.point(s,y,d),f.point(t,h,q),size,size,paint(col));
}
// The parking rows follow the yard edges. Each car rests on its own
// contact plane so the slope does not swallow its downhill pair of wheels.
function parked(c,x,z,course,model,col,lift=.015){
  const offroad=model==='niva';
  const axles=offroad?[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]]:[[-1.24,.83,.299,.19],[1.2,.83,.299,.19]];
  const p=groundedVehicleFrame([x,z],course,1,(a,b)=>c.at(a,b)+lift,axles);
  drawVehicle(c.b,model,p,{paint:col});
  c.detail(b=>drawVehicle(b,model,p,{paint:col},true));
  const end=offroad?1.89:2.12;
  cut(c,[[-end,-.83],[end,-.83],[end,.83],[-end,.83]].map(([s,q])=>xz(p(s,q,0))));
}
function baseOf(c,f,s,w,d=.12){
  return Math.max(...[-.5,0,.5].map(i=>height(c,f,s+w*i,d)));
}

// Ribs, overlaps and patches are in the detail batch. Large changes of
// material or colour and the shape of a roof remain visible at distance.
function sheet(c,f,y,t,col,l=0,r=f.length,d=.036,pitch=.44){
  strip(c.b,f,l,r,y,t,d,col);
  const seam=tone(col,.70),shine=tone(col,1.22);
  c.detail(b=>{
    for(let s=l+.13;s<r-.04;s+=pitch){
      strip(b,f,s,s+.027,y,t,d+.022,seam);
      strip(b,f,s+.028,s+.044,y,t,d+.022,shine);
    }
  });
}
function loadingDoor(c,f,s,w,h,col,slide=false){
  const left=s-w/2,right=s+w/2;
  const y=baseOf(c,f,s,w)+.072,top=y+h;
  box(c.b,f,left-.13,right+.13,y-.48,top+.13,.025,.17,shadow);
  strip(c.b,f,left,right,y,top,.181,col);
  const trim=tone(col,.63);
  if(!slide)strip(c.b,f,s-.03,s+.03,y,top,.196,trim);
  else box(c.b,f,left-.39,right+.39,top+.12,top+.24,.065,.28,metal);
  ground(c,rect(f,left-.31,right+.31,.09,2.13),'#948f84',.085);
  c.detail(b=>{
    for(let p=left+.18;p<right;p+=.24)strip(b,f,p,p+.022,y+.035,top-.04,.2,trim);
    for(const p of [left+.06,right-.07])for(const v of [.19,.79])
      box(b,f,p-.11,p+.11,y+h*v,y+h*v+.105,.195,.257,iron);
    for(const p of [s-.16,s+.16])box(b,f,p-.023,p+.023,y+1,y+1.38,.20,.289,zinc);
    if(!slide)for(const p of [left+.04,right-.04])
      brace(b,f,p,y+.12,.218,s,top-.13,.218,.055,trim);
  });
}
function lintels(c,f,y,h,sections,col='#8b877e'){
  for(let i=0;i<=sections;i++){
    const u=f.length*i/sections;
    box(c.b,f,u-.102,u+.102,y,h,-.035,.115,col);
  }
}
function windows(c,f,l,r,n,y,h,w,k=0){
  for(let i=0;i<n;i++)light(c,f,l+(r-l)*(i+.5)/n,y,w,h,4,i+k,'#b8bbb3',.058,true);
}
function closedBox(c,r,Y,h,col,mat='brick'){
  // Keep the foundation short. On a fall the bottom courses follow grade.
  const fs=frames(r,Y);
  for(const f of fs){
    const n=Math.ceil(f.length/3.7);
    for(let i=0;i<n;i++){
      const l=i*f.length/n,v=(i+1)*f.length/n;
      const low=Math.min(height(c,f,l),height(c,f,v),height(c,f,(l+v)/2));
      const cap=low+.37;
      surface(c.stone,f,l,v,low-.5,cap,0,'#827d73');
      surface(c[mat],f,l,v,cap,h,0,col);
    }
  }
  return fs;
}
function roofLine(c,f,a,b,depth,y,rise,col){
  // Two pitches of a sheet roof in the coordinate system of its eave.
  const side=(s,q)=>f.point(s,y+rise*(1-Math.abs(2*q/depth-1)),-q);
  for(let j=0;j<2;j++){
    const q=j*depth/2,t=(j+1)*depth/2;
    c.b.quad(side(a,q),side(a,t),side(b,t),side(b,q),paint(col));
    c.detail(n=>{
      for(let s=a+.22;s<b;s+=.89)beam(n,side(s,q),side(s,t),.053,.044,tone(col,.76));
    });
  }
  for(const s of [a,b])c.b.face(side(s,0),side(s,depth),side(s,depth/2),tone(col,.85));
  for(const q of [0,depth/2,depth])beam(c.b,side(a,q),side(b,q),.16,.20,tone(col,.7));
}
function stack(c,p,q,depth,h,logs=false){
  const f=wallFrame(p,q,0),L=f.length;
  const base=Math.max(...[0,L].map(s=>Math.max(height(c,f,s),height(c,f,s,depth))))+.08;
  const beamCol=logs?'#927251':'#bb9869';
  for(const s of [.55,L-.55])box(c.b,f,s-.13,s+.13,Math.min(c.at(...point(f,s)),c.at(...point(f,s,depth)))-.28,base,-.08,depth+.08,'#675643');
  box(c.b,f,0,L,base,base+h,0,depth,beamCol);
  cut(c,rect(f,0,L,0,depth));
  c.detail(b=>{
    if(logs){
      for(let v=.16;v<h;v+=.32)for(let d=.16;d<depth;d+=.32){
        const delta=.11*Math.cos(v*6+d*7);
        pipe(b,[f.point(-.095+delta,base+v,d),f.point(L+.12+delta,base+v,d)],.146,paint('#ae875d'),6,true);
      }
    }
    for(let y=base+.12;y<base+h;y+=logs?.31:.143)
      for(const d of [-.012,depth+.012])strip(b,f,0,L,y,y+.024,d,'#625442');
    if(!logs)for(const s of [.68,L-.68])box(b,f,s-.045,s+.045,base,base+h+.018,-.02,depth+.02,'#5a5048');
  });
}

// Крупской. Проходная стоит севернее оси въезда. Комплекс за ней уже
// отрисован в municipal.js. Створки здесь разведены внутрь двора.
function dairyGate(c,r,Y){
  const h=3.04,wood='#855535',roof='#89513d';
  const walls=solid(c,r,Y,h,wood,'plaster',.28,'#cfcab6');
  for(const f of walls)sheet(c,f,.28,h,wood,0,f.length,.036,.155);
  gable(c,r,Y,h,2.85,roof,'#7a4d34',1,0,.26);
  const front=walls[3];
  c.detail(b=>{
    for(const i of [0,2]){
      const f=walls[i],w=f.length;
      for(let s=.15;s<w;s+=.15){
        const top=h+2.85*(1-Math.abs(2*s/w-1));
        strip(b,f,s,s+.018,h,top,.032,'#533923');
      }
    }
    for(const e of [0,front.length])box(b,front,e-.044,e+.044,.18,h,-.075,.13,iron);
    const p=front.point;
    for(const offset of [1.04,2.08])beam(b,p(0,h+offset,-offset*1.127),p(front.length,h+offset,-offset*1.127),.04,.06,oxide);
  });
  for(const [u,w,isShop] of [[1.15,1.06,false],[4.1,1.13,true]]){
    const base=baseOf(c,front,u,w)+.50,t=base+2.19;
    box(c.b,front,u-w/2-.072,u+w/2+.072,base-.175,t+.067,.04,.156,shadow);
    // One leaf swung to the right; a deep dark doorway remains visible.
    if(isShop){
      const face=wallFrame(point(front,u-w/2-w,.19),point(front,u-w/2,.16),Y);
      box(c.b,face,0,w,base,t,-.026,.045,'#8f8982');
      box(c.b,front,u-.42,u+.42,base+.48,base+.62,.172,.248,'#a53c2d');
      strip(c.b,front,u-.42,u+.42,base+.08,base+.48,.16,'#6d5540');
    }else strip(c.b,front,u-w/2,u+w/2,base,t,.181,'#888785');
    steps(c,front,u,base,w+.23,.055,.43);
    if(isShop){
      const s=u+w/2+.09;
      const a=front.point(s,base+.81,.43),b=front.point(s,base+.43,1.28);
      beam(c.b,a,b,.052,.05,zinc);
      beam(c.b,b,front.point(s,height(c,front,s,1.28),1.28),.043,.043,iron);
    }else{
      box(c.b,front,u-.29,u+.29,t-.44,t-.245,.19,.22,'#345087');
      box(c.b,front,u+.316,u+.36,base+.96,base+1.18,.191,.29,metal);
    }
  }
  box(c.b,front,5.29,7.1,2.29,2.83,.085,.167,'#665547');
  renderSign(c.signs,front,6.195,2.56,.18,'ПРОДУКТЫ',1.78,.51,'#e4bb58','#a63123','street');
  const right=[-2337.41,-1649.88],left=[-2337.19,-1656.26];
  const arch=wallFrame(right,left,Math.max(c.at(...right),c.at(...left)));
  const w=arch.length,g='#28724f',edge='#245940',leaf='#388669',panel='#648475';
  const crown=s=>5.48+.39*(1-(2*s/w-1)**2);
  for(const s of [0,w]){
    box(c.b,arch,s-.136,s+.136,height(c,arch,s)-.32,5.57,-.15,.158,g);
    const cap=rect(arch,s-.19,s+.19,-.193,.193);
    for(let i=0;i<4;i++)c.b.face([cap[i][0],arch.point(0,5.57)[1],cap[i][1]],
      [cap[(i+1)%4][0],arch.point(0,5.57)[1],cap[(i+1)%4][1]],arch.point(s,5.745,0),paint(edge));
    cut(c,rect(arch,s-.14,s+.14,-.15,.158));
    const a=point(arch,s+(s?-.165:.165),-.04);
    const b=point(arch,s+(s?-1.02:1.02),-3.0);
    const door=wallFrame(a,b,Math.max(c.at(...a),c.at(...b))+.04);
    const n=door.length;
    box(c.b,door,0,n,0,2.46,-.042,.042,leaf);
    for(const y of [.07,2.40])box(c.b,door,0,n,y-.037,y+.037,-.072,.072,g);
    for(const v of [.055,n-.055])box(c.b,door,v-.038,v+.038,0,2.46,-.077,.077,g);
    for(const y of [.28,2.13])box(c.b,door,-.14,.08,y,y+.107,-.085,.085,metal);
    brace(c.b,door,.09,.12,-.068,n-.09,2.37,-.068,.055,edge);
    cut(c,rect(door,0,n,-.047,.047));
  }
  for(let i=0;i<18;i++){
    const l=w*i/18,r=w*(i+1)/18;
    for(const d of [-.067,.067])
      c.b.quad(arch.point(l,5.02,d),arch.point(r,5.02,d),arch.point(r,crown(r),d),arch.point(l,crown(l),d),paint(panel));
    beam(c.b,arch.point(l,crown(l),0),arch.point(r,crown(r),0),.184,.075,paint(edge));
  }
  box(c.b,arch,0,w,4.96,5.045,-.10,.10,edge);
  renderSign(c.signs,arch,w/2,5.603,.086,'Ч У С О В С К О Й',3.01,.354,panel,'#fffbe7','street');
  renderSign(c.signs,arch,w/2,5.245,.086,'М О Л О Ч Н Ы Й   З А В О Д',4.85,.369,panel,'#fffbe7','street');
  for(const [a,b,col] of [[left,r[3],'#5a453b'],[right,[-2337.9,-1648.7],'#355c91'],[r[0],[-2335.63,-1670.07],'#355c91']]){
    const f=wallFrame(a,b,c.at(...a));
    sheet(c,f,-.35,1.76,col,0,f.length,.02,.176);
    box(c.b,f,0,f.length,1.73,1.79,-.06,.055,metal);
  }
}

// Молодёжная, 6Б. Шесть больших проёмов и одно малое окно
// на восточной стене, узкий вход в северной секции.
function grilleShop(c,r,Y){
  const h=4.39,walls=solid(c,r,Y,h,'#b1a58c','brick',.27);
  flat(c,r,Y,h,'#5d5d5a','#635f53',.089);
  const f=walls[0];
  for(const wall of walls)strip(c.b,wall,0,wall.length,h-.58,h-.512,.024,'#807361');
  surface(c.brick,f,0,5.97,.26,h+.044,.068,'#c4b49a');
  box(c.b,f,-.055,6.04,h-.041,h+.19,-.16,.181,'#776d5c');
  entry(c,f,4.14,.27,1.07,2.21,'#514535',.076,false,false);
  for(let i=0;i<6;i++){
    const u=7.5+i*3.038;
    light(c,f,u,1.77,2.736,1.35,4,i+2,'#979486',.037,true);
    c.detail(b=>{
      for(let k=0;k<12;k++){
        const x=u-1.32+(k+.5)*.22;
        strip(b,f,x-.015,x+.015,1.795,3.085,.161,'#434740');
      }
      for(const v of [2.07,2.71])strip(b,f,u-1.35,u+1.35,v,v+.037,.164,'#595851');
    });
  }
  light(c,f,24.72,1.89,.57,.59,1,0,'#d7d4c8');
  for(const s of [6.02,12.08,18.16,24.2,30.11])box(c.b,f,s-.048,s+.048,.27,h,-.015,.074,'#938779');
  for(const [s,y,t] of [[25.8,2.21,6.9],[26.36,2.88,6.32]]){
    pipe(c.b,[f.point(s,y,.065),f.point(s,y,.29),f.point(s,y+.44,.34),f.point(s,t,.34)],.107,zinc,8);
    box(c.b,f,s-.151,s+.151,t-.14,t,-.01,.501,metal);
  }
  brace(c.b,f,26.72,1.32,.18,26.72,2.52,.18,.09,'#bd934b');
  brace(c.b,f,26.72,2.52,.18,f.length,2.52,.18,.09,'#bd934b');
  windows(c,walls[4],3,24,6,1.72,1.36,2.4);
  loadingDoor(c,walls[3],3.88,3.49,3.1,'#626159');
  for(let s=0;s<2;s++)drain(c,walls[4],s?26.4:1,.2,h);
  ground(c,rect(f,-1.55,f.length+1,.1,10.51),'#968f7c');
  parked(c,-2034.3,-1754.5,92,'vaz2109','#4a5963',.055);
  parked(c,-2034.48,-1751.11,90,'niva','#afaea9',.055);
  // Палеты с блоками у северного угла.
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const s=-1.9-i*1.47,d=1.05+j*1.34,y=height(c,f,s,d);
    box(c.b,f,s-.55,s+.54,y-.17,y+.099,d-.53,d+.53,oxide);
    for(let k=0;k<4+j;k++)box(c.b,f,s-.5,s+.5,y+.1+k*.186,y+.27+k*.186,d-.48,d+.48,i?'#cab498':'#cbbfaa');
  }
}

// Молодёжная, 6А. В июле 2013 здесь стоял открытый двухъярусный
// каркас. На всех трёх ортофото сохранились белое пятно разбора
// и отдельные прямоугольные фрагменты южнее бывшего цеха.
function dismantled(c,r,Y){
  const f=wallFrame(r[0],r[1],Y);
  ground(c,[r[0],r[1],r[2],r[3],r[4],[-2150,-1728],[-2194,-1730],r[5]],'#b0a999');
  ground(c,[[-2185,-1731],[-2136,-1730],[-2137,-1709],[-2147,-1711],[-2149,-1687],[-2181,-1689]],'#a79d89');
  for(const [x,z,w,d] of [[-2182,-1729,31,14],[-2149,-1727,9,19],[-2181,-1709,34,16]]){
    ground(c,[[x,z],[x+w,z+.42],[x+w-.34,z+d],[x+.6,z+d+.18]],'#bfb8a8',.107);
  }
  const chips=['#b9b4a9','#a7a297','#cec9ba','#9b998d','#b7ae9f','#868277'].map(paint);
  let seed=456;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function fragment(b,s,d,w,t,h){
    const [x,z]=point(f,s,-d),a=rand()*Math.PI;
    const g=wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],c.at(x,z));
    const p=(u,v,y)=>g.point(u*w,y,v*t);
    const low=[p(-.65,-.5,-.12),p(.4,-.57,-.12),p(.57,.46,-.12),p(-.49,.49,-.12)];
    const top=[p(-.45,-.35,h*.84),p(.29,-.42,h),p(.37,.24,h*.74),p(-.39,.34,h*.64)];
    const col=chips[Math.floor(rand()*chips.length)];
    b.quad(...top,col);
    for(let j=0;j<4;j++)b.quad(low[j],low[(j+1)%4],top[(j+1)%4],top[j],col);
  }
  for(let i=0;i<78;i++)fragment(c.b,1+rand()*76,1+rand()*21,1.8+rand()*1.86,1+rand(),.15+rand()*.31);
  for(const s of [0,1,4,9,10,12]){
    const u=1.38+s*6.06,q=-2.06,y=height(c,f,u,q);
    box(c.b,f,u-.52,u+.52,y-.28,y+.24,q-.54,q+.54,'#a29e94');
    box(c.b,f,u-.21,u+.22,y+.2,y+.36,q-.23,q+.26,'#b6b2a3');
  }
  c.detail(b=>{
    // Reproducible broken concrete, kept low across the former bays.
    for(let i=0;i<440;i++)fragment(b,rand()*78,rand()*23,.26+rand()*1.2,.26+rand()*.58,.14+rand()*.29);
    for(let j=0;j<19;j++)fragment(b,26+rand()*34,26+rand()*35,.55+rand()*.76,.44,.18);
  });
}

// The former main span is roofless on the sharper orthophoto. The strip
// next to the north wall, the short red roof and end bay remain intact.
function strippedHall(c,r,Y){
  const f=wallFrame(r[1],r[6],Y);
  const start=10.62,end=59.18,L=f.length,D=18.65;
  const wings=[
    [r[0],r[1],r[2],point(f,start,-D)],
    [point(f,end,0),r[6],r[7],point(f,end,-D)],
    [r[2],r[3],r[4],r[5]],
  ];
  const west=closedBox(c,wings[0],Y,5.43,'#b49882');
  flat(c,wings[0],Y,5.43,'#534f4a','#686056');
  loadingDoor(c,west[1],2.79,3.29,3.64,'#383c3a');
  box(c.b,west[1],-.04,10.65,4.04,4.44,-.06,.073,'#a19381');
  windows(c,west[0],2,16.4,3,2.02,1.8,3.68);
  const east=closedBox(c,wings[1],Y,5.84,'#c3b7a1');
  gable(c,wings[1],Y,5.84,.97,'#ac4942','#a99983',1,0,.16);
  loadingDoor(c,east[2],5.6,4.67,4.17,'#8b493e');
  windows(c,east[2],9,18.3,2,2.16,1.76,3.19);
  const back=closedBox(c,wings[2],Y,6.14,'#c2b7a0');
  roofLine(c,back[1],-.13,back[1].length+.14,7.34,6.15,.51,'#80574b');
  box(c.b,back[1],26.2,31.82,6.53,6.72,-4.52,-2.73,'#a19b8c');
  for(const s of [32,23,15.7,10.6])light(c,back[1],s,3.04,2.13,1.19,3,1,'#736e61');
  windows(c,back[3],5,44,6,2.22,1.79,3.69);
  for(const s of [3.01,47.34])loadingDoor(c,back[3],s,3.79,3.76,'#65584a');
  for(const wing of wings)cut(c,wing);
  ground(c,rect(f,start,end,0,-D),'#a69d8d');
  ground(c,[[-2070,-1733],[-2034,-1734],[-2034,-1688],[-2068,-1688]],'#9c9588');
  for(const [x,z,a,model,col]of [
    [-2058,-1722,183,'vaz2109','#63615f'],[-2055,-1722,179,'vaz2107','#d8d2c9'],
    [-2052,-1722,179,'vaz2107','#4e6474'],[-2046,-1722,2,'niva','#5c6357'],
    [-2043,-1722,358,'vaz2109','#bcbab3'],[-2058,-1699,1,'niva','#806052'],
    [-2055,-1699,1,'vaz2107','#c9c7b8'],[-2049,-1699,1,'vaz2109','#5f5957'],
    [-2046,-1699,3,'vaz2107','#41484a'],[-2043,-1699,182,'vaz2107','#a69178']
  ])parked(c,x,z,a,model,col,.056);
  const post='#a79e8b',truss='#9b988c';
  const girder=(b,u,d,y,v,q,h,w=.155,col=truss)=>brace(b,f,u,y,-d,v,h,-q,w,col);
  const pitch=d=>5.84+.99*(1-Math.abs(d*2/D-1));
  for(let i=0;i<=8;i++){
    const s=start+(end-start)*i/8;
    for(const d of [.28,D-.28]){
      const low=height(c,f,s,-d);
      box(c.b,f,s-.235,s+.235,low-.26,5.82,-d-.225,-d+.225,post);
      box(c.b,f,s-.34,s+.34,low-.2,low+.49,-d-.36,-d+.36,'#847e72');
      cut(c,rect(f,s-.34,s+.34,-d-.36,-d+.36));
    }
    girder(c.b,s,0,5.47,s,D,5.47,.24,'#817f77');
    for(let k=0;k<8;k++){
      const a=k*D/8,b=(k+1)*D/8;
      girder(c.b,s,a,pitch(a),s,b,pitch(b),.192,post);
      girder(c.b,s,a,k%2?pitch(a):5.47,s,b,k%2?5.47:pitch(b),.118);
    }
  }
  for(const q of [0,D/2,D])girder(c.b,start,q,pitch(q),end,q,pitch(q),.19,'#847f70');
  // Irregular gaps in the secondary steel rafters and strips of remaining sheeting.
  for(let i=1;i<40;i++){
    if(i%5===0||i===11||i===19)continue;
    const s=start+(end-start)*i/40;
    girder(c.b,s,0,pitch(0),s,D/2,pitch(D/2),.098);
    if(i>18||i%3)girder(c.b,s,D/2,pitch(D/2),s,D,pitch(D),.095);
  }
  for(const [a,b,d,t] of [[start,18,0,4.27],[18,21,0,3.5],[start,16,11.54,D],[51,56.8,0,2.73]]){
    c.b.quad(f.point(a,pitch(d)+.105,-d),f.point(b,pitch(d)+.105,-d),
      f.point(b,pitch(t)+.105,-t),f.point(a,pitch(t)+.105,-t),paint('#b6afa1'));
  }
  for(let i=0;i<5;i++){
    const u=start+4.23+i*7.29;
    const y=height(c,f,u,-14.8);
    box(c.b,f,u-2.11,u+1.24,y-.089,y+.242,-15.67,-14.41,concrete);
    girder(c.b,u-1.1,15,y+.22,u+1.18,14.95,y+.37,.097,oxide);
  }
}

// Лесной двор над Клубной. Разные по высоте пролёты, открытая
// площадка перед пилорамой и общий стык старых хранилищ.
function workshop(c,r,Y){
  const body=[r[4],r[1],r[2],r[3]],annex=[r[5],r[6],r[7],r[0]];
  const w=closedBox(c,body,Y,5.37,'#b4ad9b'),a=closedBox(c,annex,Y,4.49,'#ad7959');
  flat(c,body,Y,5.37,'#504d4c','#615951');
  flat(c,annex,Y,4.49,'#755a4c','#655d56');
  for(const f of [w[0],w[2]])sheet(c,f,4.16,5.42,'#686b69');
  loadingDoor(c,w[1],6.92,4.88,3.81,'#66635b');
  loadingDoor(c,w[2],35.51,4.28,3.57,'#554f4b');
  windows(c,w[2],6.17,30.8,5,1.81,1.73,3.24);
  lintels(c,w[2],.08,4.27,7);
  windows(c,w[0],2,22,4,2,1.61,3.24);
  entry(c,w[2],3.27,.21,1.11,2.19,'#6b483d');
  light(c,a[1],2.37,1.38,1.88,1.41,3,0,zinc);
  entry(c,a[1],6.83,.29,1.14,2.16,'#605d56');
  for(const u of [1,41.97])drain(c,w[2],u,.1,5.34);
  ground(c,rect(w[2],.25,42.94,.055,5.74),'#928976');
}
function shed(c,r,Y){
  const fs=closedBox(c,r,Y,4.27,'#b7ad98');
  flat(c,r,Y,4.27,'#545457','#54544e');
  sheet(c,fs[0],3.16,4.29,'#6b7377');
  for(const p of [3.28,9.49])loadingDoor(c,fs[3],p,4.1,3.22,'#5d5852');
  windows(c,fs[0],6,22.56,4,1.62,1.31,2.52);
  entry(c,fs[0],3.59,.24,1.12,2.13,'#754c40');
  sheet(c,fs[1],.37,4.29,'#87867f');
  loadingDoor(c,fs[1],6.33,3.84,3.23,'#726553');
  drain(c,fs[0],.8,.1,4.25);
}
function leanTo(c,r,Y){
  const a=[r[0],r[2],r[3],r[4]];
  const fs=solid(c,a,Y,3.49,'#918e82','plaster',.24);
  const f=fs[0],w=fs[1].length;
  for(let i=1;i<4;i++)sheet(c,fs[i],.24,3.52,'#858577');
  // Keep the rear portion low where the pitched adjoining wall meets it.
  c.b.quad(f.point(-.1,3.97,.03),f.point(f.length+.1,3.97,.03),
    f.point(f.length+.1,3.41,-w-.15),f.point(-.1,3.41,-w-.15),paint('#9c9990'));
  strip(c.b,f,0,f.length,3.45,3.98,.015,'#838073');
  for(const s of [0,f.length])c.b.face(f.point(s,3.48),f.point(s,3.98),f.point(s,3.48,-w),zinc);
  box(c.b,fs[2],-.12,fs[2].length+.12,3.37,3.56,-.04,.18,metal);
  loadingDoor(c,fs[1],5.59,3.94,2.93,'#605952');
  for(const s of [5.8,17.2,27.15])loadingDoor(c,fs[2],s,4.42,2.87,'#656860',true);
}
function ironStore(c,r,Y){
  const a=[r[0],r[1],r[2],r[4]],w=solid(c,a,Y,5.22,'#6d655a','plaster',.24);
  flat(c,a,Y,5.22,'#775549','#63483d');
  const colors=['#685046','#686a65','#777267','#705345','#685b51','#76766c','#575e5e'];
  for(const i of [0,1,2,3]){
    const f=w[i],n=Math.round(f.length/1.43);
    for(let k=0;k<n;k++){
      const l=f.length*k/n,r=f.length*(k+1)/n;
      const split=2.74+.13*Math.cos(1.9*k);
      const shade=colors[(i*5+k)%colors.length];
      sheet(c,f,.24,split,shade,l,r,.035,.26);
      sheet(c,f,split,5.22,colors[(i+3*k)%colors.length],l,r,.055,.26);
      box(c.b,f,l,l+.042,.23,5.24,.045,.108,oxide);
    }
  }
  for(const u of [9.6,32.15])loadingDoor(c,w[0],u,5.24,3.81,'#66584e',true);
  box(c.b,w[3],4.94,6.31,.07,2.89,.076,.139,shadow);
  strip(c.b,w[3],5.09,6.17,.09,2.66,.156,'#764c39');
  for(const s of [2,19.3,45.7])box(c.b,w[0],s-.064,s+.067,.16,5.2,.07,.2,'#515250');
  c.detail(b=>{
    for(let i=0;i<24;i++){
      const a=2.1+(i*2.78)%44;
      box(b,w[0],a,a+.51+(i%4)*.22,5.23,5.245,-12+(3*i)%9,-11.19+(3*i)%9,i%3?'#825c4c':'#9d7868');
    }
  });
  for(let i=0;i<2;i++)stack(c,point(w[0],40+i*.28,1.2+i*2.34),point(w[0],46.1,1.2+i*2.34),1.79,1.21-i*.27);
}
function sawmill(c,r,Y){
  const corner=mix(r[2],r[3],.876);
  const a=[r[0],r[1],r[2],corner],porch=[r[5],corner,r[3],r[4]];
  const w=closedBox(c,a,Y,6.67,'#a39e92','plaster'),f=w[0],front=w[2];
  const p=closedBox(c,porch,Y,3.57,'#a46b50');
  flat(c,porch,Y,3.57,'#6c6c63','#6d6863');
  loadingDoor(c,p[1],3.52,2.8,2.89,'#514a40');
  entry(c,p[2],3.58,.19,1,2.08,'#45443f');
  light(c,p[2],6.65,1.46,1.2,1.1,2,1,'#a99f88');
  roofLine(c,f,-.26,29.87,23.5,6.71,.74,'#9faeba');
  roofLine(c,f,29.87,49.87,23.5,6.71,.74,'#dbdcd3');
  for(let i=0;i<w.length;i++){
    const a=w[i];
    sheet(c,a,4.94,6.79,'#6e8089');
    for(const y of [1.41,2.63,3.84,4.93])strip(c.b,a,0,a.length,y,y+.061,.043,'#776f65');
    if(i===0||i===2)lintels(c,a,0,4.97,8,'#817768');
  }
  windows(c,w[3],2.55,13.59,3,2.29,1.49,2.72);
  windows(c,f,1.9,22.79,4,2.07,1.76,3.33);
  for(const s of [27.78,40.58])loadingDoor(c,f,s,4.73,4.09,'#6b706a');
  for(const s of [15.73,33.85])loadingDoor(c,front,s,4.94,4.07,'#655f52');
  windows(c,front,19,30.83,2,2.2,1.66,3.79);
  entry(c,front,6.4,.27,1.24,2.19,'#644232');
  loadingDoor(c,w[1],11.69,5.24,4.13,'#685849');
  const s=39.47,d=2.65;
  const [x,z]=point(front,s,d);
  for(const u of [s-1.45,s+1.45])for(const v of [d-.99,d+.99]){
    brace(c.b,front,u,height(c,front,u,v)-.19,v,u,4.14,v,.16,iron);
    brace(c.b,front,u,4.14,d-1.28,u,4.14,d+1.28,.19,iron);
  }
  for(const v of [d-.99,d+.99])brace(c.b,front,s-1.54,4.14,v,s+1.54,4.14,v,.22,iron);
  shell(c.b,x,z,Y+2.24,Y+4.29,.24,.97,iron,12);
  shell(c.b,x,z,Y+4.29,Y+6.14,.97,.97,iron,12);
  shell(c.b,x,z,Y+6.14,Y+6.38,.97,.295,oxide,12);
  pipe(c.b,[front.point(s,6.22,d),front.point(s,6.88,d),front.point(s,7.12,d-.41),front.point(s,7.12,-1.59)],.253,iron,9);
  brace(c.b,front,s,4.74,d-.76,s+2.09,2.12,.15,.53,iron);
  ground(c,rect(front,.3,front.length+1,.14,5.75),'#a79474');
  for(const [u,v,l,h] of [[.79,1.4,5.47,1.21],[19.85,1.04,6.81,1.68],[21.26,3.28,6.61,1.31],[42.26,1.21,6.33,1.38]])
    stack(c,point(front,u,v),point(front,u+l,v),1.68,h);
  for(let i=0;i<3;i++)stack(c,point(w[3],10.13,1.51+i*2.69),point(w[3],16.73,1.51+i*2.69),1.97,1.27+.24*i,true);
  // Hinged barrier beside the sloping access from Clubnaya, out of the roadway.
  for(const [x,z] of [[-2906.3,-986.1],[-2917.08,-975.32]]){
    const y=c.at(x,z);
    shell(c.b,x,z,y-.33,y+2.54,.132,.125,oxide,8);
  }
  const g=wallFrame([-2917.08,-975.32],[-2912.38,-970.19],c.at(-2917.08,-975.32));
  cut(c,rect(g,-.13,g.length,.09,-.09));
  for(const h of [.04,.71])brace(c.b,g,0,h,0,g.length,height(c,g,g.length)+h,0,.073,oxide);
  for(let i=0;i<8;i++){
    const u=i*g.length/7,y=height(c,g,u);
    brace(c.b,g,u,y,0,u,y+.71,0,.054,iron);
  }
  brace(c.b,g,0,2.23,0,g.length,height(c,g,g.length)+.71,0,.045,oxide);
}

// Углежжение. Профиль ангара составлен из рядов пологих гнутых
// металлических листов, видимых с северо-западного подъезда.
function curvedHangar(c,r,Y){
  const f=wallFrame(r[0],r[1],Y),w=f.length,L=30.8,rows=14,cols=14;
  const pt=(s,d)=>f.point(s,.76+6.66*(1-(s*2/w-1)**2),-d);
  const palette=['#8c5c4b','#815647','#92654e','#744f45','#765040','#80513d','#895741'].map(paint);
  for(let i=0;i<rows;i++){
    const u=i*w/rows,v=(i+1)*w/rows;
    for(let j=0;j<cols;j++){
      const a=j*L/cols,b=(j+1)*L/cols;
      const col=i===12&&j===1?paint('#beb6a4'):palette[(i*7+j*3+i*j*5+i)%palette.length];
      c.b.quad(pt(u,a),pt(v,a),pt(v,b),pt(u,b),col);
      if(j===0||j===cols-1)beam(c.b,pt(u,j?L:0),pt(v,j?L:0),.13,.13,oxide);
    }
    beam(c.b,pt(u,0),pt(u,L),.047,.055,paint('#593f33'));
    for(const d of [0,L]){
      c.b.quad(f.point(u,-.55,-d),f.point(v,-.55,-d),pt(v,d),pt(u,d),paint(i%3?'#6c6156':'#74695b'));
    }
    c.detail(b=>{
      for(let j=1;j<cols;j++)beam(b,pt(u,L*j/cols),pt(v,L*j/cols),.043,.04,paint('#644537'));
    });
  }
  const fs=frames(r,Y);
  for(const i of [1,3])surface(c.stone,fs[i],0,L,-.64,.79,0,'#6f6758');
  for(const i of [0,2]){
    loadingDoor(c,fs[i],w/2,5.61,4.09,'#62564b');
    light(c,fs[i],w/2,4.94,2.86,.81,5,0,'#80725d');
  }
  ground(c,rect(fs[1],-3.5,L+7.72,.1,11.85),'#a49378');
  for(let j=0;j<4;j++)stack(c,[-1728.17,-1927.9+j*2.59],[-1720.7,-1927.9+j*2.59],1.93,1.46-j*.13,true);
  for(let j=0;j<3;j++)stack(c,[-1727.21+j*2.98,-1967.16],[-1727.21+j*2.98,-1975.09],2.33,1.63);
}
function timberWorks(c,r,Y){
  const fs=solid(c,r,Y,4.87,'#acaba0','plaster',.41,'#787063');
  gable(c,r,Y,4.87,1.46,'#b6bbb9','#924438',1,0,.23);
  for(const [i,f] of fs.entries()){
    sheet(c,f,.46,2.31,'#93948e');
    sheet(c,f,2.31,4.87,'#9e473a');
    box(c.b,f,-.09,f.length+.09,2.23,2.39,-.05,.097,'#b9afa0');
    if(i%2)lintels(c,f,.23,4.85,9,'#726355');
  }
  for(const i of [0,2])loadingDoor(c,fs[i],7.5,5.36,3.89,'#64584b');
  for(const s of [12.5,32.5])loadingDoor(c,fs[3],s,4.77,3.79,'#6b5a50');
  windows(c,fs[3],16.27,29.29,3,2.84,1.29,3.05);
  for(const s of [1,43.54])drain(c,fs[3],s,.24,4.85);
  ground(c,rect(fs[3],-22,49.06,.07,9.31),'#a0937b');
  for(let j=0;j<4;j++)stack(c,[-1695.89,-1913.2+j*2.77],[-1687.76,-1913.2+j*2.77],2.23,1.27+j*.19,true);
  for(const s of [2.07,17.5,35.47])stack(c,point(fs[3],s,1.2),point(fs[3],s+6.04,1.2),1.87,1.24);
}
function longStore(c,r,Y){
  const walls=solid(c,r,Y,5.41,'#b3a993','brick',.32);
  const f=walls[1],split=40.86;
  const seam=rect(f,0,split,0,-15.74);
  flat(c,seam,Y,5.41,'#504d4b','#675f54',.17);
  roofLine(c,f,split,f.length+.21,15.78,5.48,1.12,'#a7b0b1');
  for(const i of [1,3]){
    const face=walls[i];
    lintels(c,face,.01,5.42,17,'#8c8477');
    box(c.b,face,0,face.length,4.51,4.81,-.04,.083,'#968e80');
    sheet(c,face,4.81,5.5,'#797e7c',i===1?split:0,i===1?face.length:f.length-split);
  }
  for(const j of [0,2,3,5,7,9,10,13,15,16])loadingDoor(c,f,(j+.5)*f.length/17,4.13,3.76,j%3?'#636960':'#705f4c');
  for(const j of [1,4,6,8,11,12,14])light(c,f,(j+.5)*f.length/17,2.31,3.39,1.64,5,j,'#96998c',.1,true);
  for(const i of [0,2])loadingDoor(c,walls[i],7.69,4.53,3.74,'#62665f');
  windows(c,walls[3],5.58,88.94,15,2.55,1.39,3.35);
  for(const s of [1,39.56,64.7,93.3])drain(c,f,s,.24,5.41);
  ground(c,rect(f,-2.18,f.length+3,.1,4.23),'#a29785');
}
function ventHall(c,r,Y){
  const w=solid(c,r,Y,7.68,'#b3ada2','plaster',.39,'#8a8174');
  flat(c,r,Y,7.68,'#494744','#5b5553',.22);
  const f=w[1];
  for(const [i,l] of w.entries()){
    if(l.length<10)continue;
    lintels(c,l,.12,7.68,Math.round(l.length/6.06),'#908b81');
    for(let y=1.21;y<7.64;y+=1.29)strip(c.b,l,0,l.length,y,y+.044,.02,'#827c70');
    if(i===1||i===3)windows(c,l,.12,l.length-.12,Math.round(l.length/6.06),4.57,1.97,4.28);
  }
  for(const i of [0,2]){
    for(const s of [8.44,22.67])loadingDoor(c,w[i],s,5.41,4.64,'#65564d',true);
    windows(c,w[i],.24,w[i].length-.24,5,5.41,1.46,4.34);
  }
  for(const s of [8.77,27.31,46.91])loadingDoor(c,w[3],s,4.71,4.03,'#5c5d58');
  loadingDoor(c,w[5],11.1,5.19,4.44,'#5c5346',true);
  for(const s of [1.28,19.8,38.23,54.16])drain(c,w[3],s,.28,7.68);
  for(const s of [6.16,14.92,26.75,37.48,48.76,59.34,72.3,81.14]){
    const [x,z]=point(f,s,-15.47);
    box(c.b,f,s-1.19,s+1.19,7.67,7.94,-16.57,-14.37,'#55514c');
    shell(c.b,x,z,Y+7.92,Y+9.31,.81,.81,metal,12);
    shell(c.b,x,z,Y+9.2,Y+9.42,1.062,1.062,shadow,12);
    shell(c.b,x,z,Y+9.42,Y+9.66,1.065,.11,iron,12);
    disc(c.b,x,z,Y+9.66,.11,iron,12);
  }
  c.detail(b=>{
    for(let y=-1.1;y>-30;y-=1.17){
      const inset=y<-27?35.8:0;
      brace(b,f,1+inset,7.699,y,f.length-1,7.699,y,.033,'#363735');
    }
  });
  parked(c,-1617.45,-1944,266,'vaz2107','#7c6d64');
  parked(c,-1617.9,-1947.6,89,'niva','#d6d4c7');
  const lane=[[-1596,-1996],[-1595,-1904],[-1592,-1890],[-1606,-1891],[-1609,-1921],[-1609,-1994]];
  ground(c,lane,'#a49e91');
}
function loading(c,r,Y){
  const w=solid(c,r,Y,5.15,'#b5aa92','plaster',.4);
  flat(c,r,Y,5.15,'#979692','#736956',.081);
  for(const i of [0,2]){
    const f=w[i];
    sheet(c,f,3.99,5.21,'#82857f');
    lintels(c,f,.03,5.14,5);
    for(const s of [3.21,16.06,28.83])loadingDoor(c,f,s,4.41,3.62,'#675f4c');
    for(const s of [9.61,22.44])light(c,f,s,2.42,3.55,1.14,5,2,'#b3b0a0',.094,true);
  }
  for(const i of [1,3])loadingDoor(c,w[i],6.28,4.53,3.7,'#615c53');
  for(let a=1.45;a<31;a+=2.92)box(c.b,w[0],a,a+.084,5.152,5.23,-12.64,-.1,'#77776f');
  ground(c,rect(w[2],-8,39,.05,14),'#aa9e85');
  parked(c,-1633.38,-1732.8,67,'niva','#5e6255');
  parked(c,-1634.81,-1735.99,63,'vaz2109','#bbbab4');
}
function blueHall(c,r,Y){
  const w=closedBox(c,r,Y,5.39,'#acaba2','plaster');
  const front=w[4],trunk=wallFrame(r[0],point(w[0],33.12),Y);
  flat(c,r,Y,5.39,'#908e83','#79776e',.12);
  box(c.b,trunk,13.26,32.88,5.39,5.48,-25.97,-.19,'#b7b7a9');
  for(let s=.6;s<32;s+=2.51)box(c.b,trunk,s,s+.072,5.41,5.514,-25.84,-.22,'#837f75');
  // Distinct blue ridge directly adjoining the north side.
  const annex=rect(trunk,.22,31.76,.03,9.85);
  const a=closedBox(c,annex,Y,7.66,'#a1a4a0');
  gable(c,annex,Y,7.66,1.68,'#345988','#506c8f',0,0,.185);
  cut(c,annex);
  windows(c,a[2],1,30.51,6,4.24,1.88,3.91);
  sheet(c,a[0],6.19,7.68,'#456b8d');
  windows(c,a[0],1.23,30.24,5,5.63,1.13,3.94);
  for(const i of [1,3])loadingDoor(c,a[i],4.98,4.41,4.46,'#40546b');
  for(const s of [6.09,17.53,27.68])loadingDoor(c,front,s,4.85,4.03,'#646560');
  for(const [s,t]of [[2.08,2.34],[11.98,3.34],[22.67,2.84]])light(c,front,s,2.39,t,1.29,3,3,'#a5a69e');
  entry(c,w[1],3.24,.46,1.28,2.22,'#485b67');
  windows(c,w[3],.88,16.74,3,2.38,1.49,3.64);
  windows(c,w[5],.95,25.04,4,2.41,1.58,3.32);
  ground(c,rect(front,-6.23,35.31,.07,10.55),'#938a7a');
}

// Площадки хранения, у которых часть нанесённых на карту стен снята.
function trailers(c,r,Y){
  const f=wallFrame(r[0],r[1],Y),g=rect(f,0,13.4,0,-12.86);
  const w=solid(c,g,Y,3.86,'#aaa492','brick',.27);
  flat(c,g,Y,3.86,'#55524b','#575149',.1);
  cut(c,g);
  loadingDoor(c,w[0],5.28,3.9,3.08,'#59584c');
  light(c,w[0],10.53,1.76,2.68,1.22,4,0,'#9d998a',0,true);
  for(const s of [3.24,9.28])light(c,w[1],s,1.61,2.97,1.28,4,1,'#a19f96',0,true);
  ground(c,rect(f,-2.59,14.37,-13,-40.49),'#a39c8b');
  for(const [d,col] of [[16,'#924f39'],[20.6,'#d2d0c5'],[25,'#49586b'],[34,'#84705a']]){
    const a=point(f,.08,-d),b=point(f,12.46,-d-.13);
    const t=wallFrame(a,b,Math.max(c.at(...a),c.at(...b)));
    box(c.b,t,0,12.29,.94,3.49,-1.23,1.23,col);
    box(c.b,t,.31,12.18,.69,.943,-.99,.99,iron);
    for(const s of [1.14,2.21,3.28,9.91]){
      const level=height(c,t,s)+.483;
      pipe(c.b,[t.point(s,level,-1.01),t.point(s,level,1.01)],.105,iron,6);
      for(const side of [-1,1]){
        pipe(c.b,[t.point(s,level,side*.72),t.point(s,level,side*1.13)],.51,shadow,11,true);
        pipe(c.b,[t.point(s,level,side*1.12),t.point(s,level,side*1.15)],.26,metal,9,true);
      }
    }
    const doors=wallFrame(point(t,12.29,1.23),point(t,12.29,-1.23),t.point(0,0)[1]);
    for(const u of [.08,.71,1.21,1.77,2.37])box(c.b,doors,u-.023,u+.023,.94,3.48,-.008,.065,u===1.21?shadow:zinc);
    for(const y of [.96,3.46])box(c.b,doors,0,2.46,y-.033,y+.033,-.006,.081,zinc);
    for(const u of [.25,2.2])box(c.b,doors,u-.155,u+.155,.72,.86,0,.084,'#982c21');
    cut(c,rect(t,0,12.29,-1.23,1.23));
    c.detail(b=>{
      for(let i=0;i<12;i+=.49)for(const q of [-1.25,1.25])strip(b,t,i,i+.037,1.06,3.42,q,tone(col,.68));
      for(const s of [0,12.29])for(const d of [-1.23,1.23])brace(b,t,s,.92,d,s,3.49,d,.092,zinc);
    });
  }
}
function salvage(c,r,Y){
  const f=wallFrame(r[0],r[1],Y);
  ground(c,[[-1647,-2040],r[1],[-1627,-2014],[-1625,-1997],[-1633,-1994],[-1637,-2007],r[3]],'#a79b85');
  for(let i=0;i<3;i++){
    const a=point(f,2.54+i*1.47,-3.47),b=point(f,2.36+i*1.45,-14.39);
    const g=wallFrame(a,b,Math.max(c.at(...a),c.at(...b)));
    for(const s of [1.11,9.73])box(c.b,g,s-.12,s+.12,height(c,g,s)-.16,.23,-.71,.71,'#766754');
    for(const y of [.61,1.4])pipe(c.b,[g.point(0,y),g.point(g.length,y)],.414,oxide,10,true);
    cut(c,rect(g,0,g.length,-.54,.54));
  }
  for(const [u,d,n] of [[1.41,17.5,4],[2.71,24.11,3],[15.58,22.66,2],[15.67,8.48,5]]){
    const y=height(c,f,u,-d);
    for(let i=0;i<n;i++)box(c.b,f,u-1.16+i*.042,u+1.18,y-.29+i*.33,y+.24+i*.33,-d-1.51,-d+1.55,i%2?'#979082':'#adab9e');
    cut(c,rect(f,u-1.17,u+1.19,-d-1.51,-d+1.55));
  }
}
