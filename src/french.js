// От спуска с моста до Трудовой. Геометрия улицы сопоставлена с планом,
// маршрутами автобусов и панорамами 15 августа 2025 года у заводской проходной.
// https://yandex.ru/maps/?l=stv&panorama%5Bpoint%5D=57.815791%2C58.290303&panorama%5Bdirection%5D=105%2C0
// https://yandex.ru/maps/?l=stv&panorama%5Bpoint%5D=57.818178%2C58.291016&panorama%5Bdirection%5D=257%2C2
import plan from './french_plan.json';
import { carpet } from './old_courtyards.js';
import { curb } from './mechanical.js';
import { motor } from './newtown_southyards_ground.js';
import { roadSign } from './mechanical_equipment.js';
import { pipe, beam } from './plant.js';
import { wallFrame, block } from './architecture.js';
import { paint, mix, xz, metal } from './newtown_forms.js';
import { printPanel, flushPrints, guard, barrier, fill, poly } from './old_street_art.js';
import { serviceBox, stationCanopy } from './french_buildings.js';
import { millWall } from './french_wall.js';
import { salto } from './french_shop.js';

const stripe=hex=>['b',.091,hex,false,true,1.07];
const style={
  car:['asphalt',.064,'#707170',false,false,2.13],
  access:['asphalt',.062,'#868379',false,false,1.95],
  walk:['asphalt',.122,'#99998f',true,false,1.61],
  pad:['asphalt',.112,'#b4afa2',true,false,1.41],
  foot:['asphalt',.128,'#aba89f',true,false,1.54],
  entry:['asphalt',.068,'#a09c91',false,false,1.82],
  apron:['asphalt',.062,'#918b80',false,false,1.96],
  lot:['asphalt',.067,'#858681',false,false,2.07],
  silt:['sand',.053,'#9c9484',false,false,2.12],
  stone:['sand',.05,'#a49781',false,false,2.17],
  patch:['asphalt',.079,'#565a59',false,true,1.11],
  stripe:stripe('#ebe9de'),warn:stripe('#efc958'),mark:stripe('#e3e1d7'),
  line:stripe('#deded2'),old:stripe('#bdbbaa')
};
const zinc=paint('#9b9e98'),shadow=paint('#545859'),silver=paint('#c6c7c0'),chalk=paint('#e2e0d4');
const coat=paint('#2f4657'),iron=paint('#56534e'),rust=paint('#785445');

// Низкий отбойник идёт вдоль заводских плит. Он прерывается возле опор
// путепровода и до кармана остановки. На самом мосту есть собственные перила.
function highwayRail(c,path,striped=false){
  for(let j=1;j<path.length;j++){
    const a=path[j-1],d=path[j],len=Math.hypot(a[0]-d[0],a[1]-d[1]);
    const n=Math.max(1,Math.round(len/(striped?2.03:3.58)));
    let prev;
    for(let i=0;i<=n;i++){
      const [x,z]=mix(a,d,i/n),p=y=>[x,c.at(x,z)+y,z];
      if(i||j===1)beam(c.b,p(-.126),p(.78),.136,.14,shadow);
      if(prev){
        const color=striped?(i%2?chalk:shadow):zinc;
        beam(c.b,prev(.572),p(.572),.125,.212,color);
        beam(c.b,prev(.766),p(.766),.138,.126,striped?color:silver);
        if(!striped)beam(c.b,prev(.474),p(.474),.164,.067,silver);
      }
      prev=p;
    }
    barrier(c,a,d,.092);
  }
}

// Над стоянкой проходят две трубы разного диаметра. Обе опоры за пределами
// дороги и тротуара, нижний пояс проходит выше автобуса и опор освещения.
function pipes(c){
  const origin=[435.55,220.29],slope=[455.84,257.67];
  const Y=Math.max(c.at(441,231),c.at(444,240),c.at(450,250))+.22;
  const b=c.b,{point:p,length:L}=wallFrame(origin,slope,Y);
  for(const u of [0,L]){
    const a=p(u,-.43),x=a[0],z=a[2],bottom=c.at(x,z)-Y;
    block(b,{point:p},u-.98,u+.98,bottom-.32,bottom+.41,-.98,.98,paint('#939085'));
    c.collision.insert([[[-.95,-.95],[.95,-.95],[.95,.95],[-.95,.95]].map(([i,j])=>xz(p(u+i,0,j)))]);
    for(const i of [-.71,.71])for(const j of [-.71,.71]){
      beam(b,p(u+i,bottom+.18,j),p(u+i*.73,11.04,j*.73),.114,.124,iron);
    }
    for(let i=0;i<6;i++){
      const a=bottom+(10.82-bottom)*i/6,h=bottom+(10.82-bottom)*(i+1)/6;
      const w=.71-.032*i;
      for(const k of [-1,1]){
        const d=k*w,q=k*(w-.032);
        beam(b,p(u+w,a,d),p(u-w,a,d),.079,.076,rust);
        beam(b,p(u+d,a,w),p(u+d,a,-w),.079,.076,rust);
        beam(b,p(u+d,a,d),p(u-q,h,q),.053,.055,iron);
        beam(b,p(u+d,a,d),p(u+q,h,-q),.053,.055,iron);
      }
    }
    for(const y of [7.72,9.93])beam(b,p(u,y,-1.32),p(u,y,1.28),.23,.197,rust);
  }
  for(const [h,d,color,rad]of [[7.94,-.77,rust,.137],[10.14,.78,iron,.122]]){
    const at=(u,y=h)=>p(u,y,d);
    pipe(b,[at(-1.04),at(L+1.04)],rad,color,9,true);
    for(const [u,k]of [[-1.04,-1],[L+1.04,1]]){
      pipe(b,[at(u,h),at(u+.24*k,h-.1),at(u+.34*k,h-.38),at(u+.34*k,h-.65)],rad,color,9);
      pipe(b,[at(u+.34*k,h-.65),at(u+.34*k,-1.1)],rad,color,9,true);
    }
    for(const u of [0,L*.29,L*.67,L])pipe(b,[at(u-.09),at(u+.09)],rad+.039,metal,8);
    beam(b,p(0,10.93,0),at(L*.34,h+.072),.027,.027,iron);
    beam(b,p(L,10.93,0),at(L*.67,h+.072),.027,.027,iron);
  }
  c.detail(n=>{
    for(const u of [0,L]){
      for(let j=0;j<22;j++)beam(n,p(u-.41,j*.44+.59,-.726),p(u+.41,j*.44+.59,-.726),.04,.037,rust);
      for(const s of [-.395,.395])beam(n,p(u+s,.365,-.74),p(u+s,10.06,-.74),.052,.049,iron);
    }
    for(const u of [4.2,12.56,24.81,34.2]){
      beam(n,p(u,7.68,-1.03),p(u,7.68,1.02),.061,.068,shadow);
      for(const d of [-1,1])beam(n,p(u,7.68,d),p(u,10.28,d),.038,.038,shadow);
    }
  });
}

function promenade(c,x,z){
  const b=c.b,y=c.at(x,z),p=h=>[x,y+h,z],black=paint('#373e3c');
  beam(b,p(-.29),p(.148),.24,.25,iron);
  beam(b,p(.11),p(.69),.14,.144,black);
  beam(b,p(.68),p(3.23),.076,.077,black);
  for(const [h,r]of [[.6,.182],[2.79,.112],[3.03,.163],[3.51,.431],[3.8,.099]])
    beam(b,p(h),p(h+.061),r,r,black);
  for(let i=0;i<4;i++){
    const point=(k,r,h)=>[x+r*Math.cos(k*Math.PI/2+.55),y+h,z+r*Math.sin(k*Math.PI/2+.55)];
    const a=point(i,.13,3.105),v=point(i+1,.13,3.105),t=point(i,.242,3.53),w=point(i+1,.242,3.53);
    b.quad(a,v,w,t,paint('#d2cfb6'));
    b.face(t,w,p(3.84),black);
    beam(b,a,t,.024,.027,black);
  }
}

function roadFurniture(site){
  highwayRail(site(430,230),[[366.32,263.74],[549.88,162.96],[572.94,148.26]]);
  highwayRail(site(347,283),[[341.04,277.96],[349.87,273.39],[357.95,268.68]]);
  highwayRail(site(602,124),[[574.96,142.46],[578.74,140.46],[588.97,134.79]],true);
  highwayRail(site(608,123),[[593.4,132.04],[597.14,130.05],[602.16,126.86],[607.6,122.87],[612.86,119.58],[620.47,114.29],[629.2,107.75]],true);
  for(const [kind,x,z,a]of [
    ['cross',606.21,125.81,-33],['cross',618.89,141.36,146],
    ['cross',603.06,167.22,-133],['cross',616.69,156.68,49],
    ['priority',635.66,124.84,134],['give',608.74,172.95,47]
  ])roadSign(site(x,z),[kind,x,z,a]);
  const c=site(619,148),path=[[623.84,164.69],[620.64,158.21],[618.69,152.25],[618.96,147.84],[620.45,144.11],[625.28,137.18]];
  const fence=run=>{
    guard(c,run,1.07,'#30495e',.063,2.25,[.11,.94,1],true);
    c.detail(n=>{
      for(let j=1;j<run.length;j++){
        const [a,d]=[run[j-1],run[j]];
        const count=Math.round(Math.hypot(a[0]-d[0],a[1]-d[1])/.144);
        for(let k=1;k<count;k++){
          const [x,z]=mix(a,d,k/count),y=c.at(x,z);
          beam(n,[x,y+.19,z],[x,y+1.07,z],.023,.022,coat);
        }
      }
    });
  };
  fence(path);
  fence([[629.24,132.37],[634.49,126.2],[645.51,115.75]]);
  // Низкие жёлтые полусферы у торца «Дилижанса».
  for(let i=0;i<4;i++){
    const x=577.77+i*.917,z=190.89+i*1.68,y=c.at(x,z);
    const col=paint('#dba239');
    for(let j=0;j<10;j++){
      const p=(i,w,h)=>[x+w*Math.cos(i*Math.PI/5),y+h,z+w*Math.sin(i*Math.PI/5)];
      c.b.quad(p(j,.296,.026),p(j+1,.296,.026),p(j+1,.191,.249),p(j,.191,.249),col);
      c.b.face(p(j,.191,.249),p(j+1,.191,.249),[x,y+.31,z],col);
    }
  }
}


function marker(c,x,z,a,kind){
  const b=c.b,t=a*Math.PI/180;
  const f=wallFrame([x,z],[x-Math.sin(t),z+Math.cos(t)],c.at(x,z)),p=f.point;
  if(kind==='bend'){
    block(b,f,-.466,.467,1.52,2.41,.055,.119,iron);
    for(const y of [1.66,2.28])beam(b,p(0,y,.07),[x-.414,p(0,y)[1],z-.57],.055,.055,metal);
    printPanel(c,f,-.451,.451,1.545,2.38,.138,126,114,(g,w,h)=>{
      fill(g,'#ede65c',w,h);
      g.fillStyle='#fff9e1';g.fillRect(11,10,104,94);
      const arrow=[[12,11],[61,11],[114,57],[61,103],[12,103],[65,57]];
      poly(g,'#b51f1d',a<0?arrow.map(([u,v])=>[126-u,v]):arrow);
    });
    return;
  }
  block(b,f,-.041,.041,-.163,2.76,-.042,.042,zinc);
  if(kind==='island'){
    block(b,f,-.246,.246,.222,1.886,.053,.1,chalk);
    printPanel(c,f,-.224,.224,.24,1.855,.117,68,256,(g,w,h)=>{
      fill(g,'#fff8e6',w,h);
      for(let i=-1;i<4;i++)poly(g,'#c63128',[[0,i*74],[68,i*74+63],[68,i*74+103],[0,i*74+40]]);
    });
    const disc=(radius,d,color)=>{
      for(let i=0;i<24;i++){
        const v=i=>p(radius*Math.cos(i*Math.PI/12),2.328+radius*Math.sin(i*Math.PI/12),d);
        b.face(p(0,2.328,d),v(i),v(i+1),color);
      }
    };
    disc(.431,.08,chalk);disc(.4,.089,paint('#23589e'));
    beam(b,p(.224,2.529,.106),p(-.175,2.124,.106),.081,.061,chalk);
    beam(b,p(.048,2.124,.106),p(-.199,2.124,.106),.06,.06,chalk);
    beam(b,p(-.184,2.094,.106),p(-.184,2.339,.106),.07,.057,chalk);
  }else{
    block(b,f,-.512,.512,1.932,2.74,.053,.104,iron);
    printPanel(c,f,-.491,.491,1.95,2.72,.117,176,136,(g,w,h)=>{
      fill(g,'#eceeea',w,h);
      g.fillStyle='#265498';g.fillRect(4,4,w-8,h-8);
      for(let x of [46,127]){
        g.fillStyle='#fff';g.fillRect(x-6,35,12,85);
        if(x===46)poly(g,'#fff',[[19,44],[46,17],[73,44],[57,44],[46,34],[35,44]]);
        else poly(g,'#fff',[[121,43],[146,24],[136,12],[164,13],[164,48],[154,34],[132,55]]);
      }
    });
  }
}
export function frenchStreet(site){
  for(const tile of plan.tiles)carpet(site(tile[1],tile[2]),tile,style);
  for(const [kind,...path]of plan.curbs)curb(site(...path[0]),path,.163,kind==='r'?.115:.153);
  for(const car of plan.cars)motor(site(car[0],car[1]),car);
  for(const [x,z]of plan.lights)promenade(site(x,z),x,z);
  for(const [x,z,a,kind]of [
    [296.09,307.28,92,'bend'],[311.8,295.65,108,'bend'],[325.33,286.84,115,'bend'],
    [303.14,301.89,-12,'bend'],[343.21,276.74,-13,'bend'],
    [526.95,189.23,153,'island'],[571.19,172.94,-33,'island'],[517.75,201.67,150,'lanes']
  ])marker(site(x,z),x,z,a,kind);
  pipes(site(445,237));
  roadFurniture(site);
  stationCanopy(site(591,134),true);
  stationCanopy(site(602,178),false);
  serviceBox(site(640,126));
  salto(site(396,273));
  millWall(site(532,132));
  flushPrints();
}
