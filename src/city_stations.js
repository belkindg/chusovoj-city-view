// Пермь I — Чусовская, посты Шибаново и Лямино.
// Контуры, даты и ракурсы съёмок в .build/dec19-city/stations.
import { block, plane, wallFrame } from './architecture.js';
import { beam, shell, dome } from './plant.js';
import { wire } from './plant_power.js';
import { atHeight, clamp, drain, entry, gable, levels, light, metal, mix, pad, paint, shadow,
  shaft, solid, tone, trim, xz, zinc } from './newtown_forms.js';
import { band, bars, doors, floorAt, lean } from './old_rail_forms.js';

const buildings={
  '230485745':shibanovo, '230485751':compressor, '1031513645':lockup,
  '231916172':lyamino, '232842731':substation, '232842724':auxiliary
};
export const cityStationsIds=new Set(Object.keys(buildings));
export function cityStationsModel(c,key,ring){
  buildings[key](c,ring);
}

// Переход к островной платформе Лямино виден на обеих ортофотосъёмках.
// Три пересечения с путями 213, 214 и 234 рассчитаны по осям и высотам
// головок рельсов. Сам настил и пешеходную поверхность строит transport.js.
export function cityStationsPrepare(data){
  const ids=new Set(data.buildings.map(b=>String(b[3])));
  if(ids.has('231916172')&&data.transport?.crossings){
    data.trees?.push([-3764.5,1966.9,5.7,0,1],[-3753.65,1955.6,4.5,2,3]);
    data.roads.push(['path',1.42,'',false,false,[-3755.7,1935.9,-3752.7,1942,-3727.86,1966.16]]);
    for(const [x,y,z] of [[-3737.947,5.605,1956.349],[-3733.701,5.753,1960.479],[-3729.866,5.937,1964.207]]){
      data.transport.crossings.push({at:[x,y,z],road:[.717,.697],rail:[-.697,.717],
        width:1.42,motor:false,light:false,barrier:false,sign:false});
    }
  }
  if(ids.has('230485745')){
    shibanovoApproachTrees(data);
    data.trees?.push([-1154.6,1495.2,11.6,2,3],[-1151.3,1491.5,9.4,0,1],
      [-1150,1498.9,8.4,2,2],[-1158,1502.6,1.9,6,1],[-1192.54,1498.4,7.5,0,3],
      [-1198,1465.7,1.2,6,3],[-1171,1468,1.6,6,4],[-1162,1465,1.2,6,5],
      [-1174.3,1468.5,1.1,6,2],[-1175.1,1467.6,.8,6,1],[-1184.25,1466,.67,6,3]);
    // Конец настила в Шибаново выходит на площадку наверху лестницы.
    // Остановить автоматическое продление пологого настила вниз по маршу.
    const incline=data.roads.find(([type,,,,,xy])=>type==='path'&&xy[0]===-1179.5&&xy[1]===1467.7);
    if(incline&&incline[5].at(-2)===-1186.5)incline[5].splice(-2,2,-1186.21,1456.59);
  }
  if(ids.has('230485751')){
    data.trees?.push([-1252.9,1484.6,10.7,2,1],[-1256.1,1491,9.8,0,3],
      [-1252.1,1498.3,9.3,2,2],[-1257,1502.1,11.1,0,1],[-1254.3,1507.2,7.8,0,5],
      [-1214.6,1505,2.1,6,3],[-1216.1,1508.4,1.6,6,0],[-1222,1509.7,2.1,6,4]);
    // На северной и восточной сторонах компрессорной сетка с воротами.
    for(const fence of data.fences??[]){
      const p=fence[3];
      if(p[0]===-1247.6&&p[1]===1479.8&&p[2]===-1206.5){
        fence[2]=4;
        fence[3]=p.slice(6);
      }
    }
  }
}

// На Путевой между дорогой и путями видны низкая поросль и отдельные
// берёзы. В прежней посадке высокие ели закрывали лестницу и платформу.
export function shibanovoApproachTrees(data){
  if(!data.trees)return;
  data.trees=data.trees.filter(([x,z])=>!(x>-1318&&x<-1193&&z>1404&&z<northEdge(x)+.1));
  for(let i=0;i<39;i++){
    const x=-1316.4+2.76*i,z=northEdge(x)-4.8-2.16*Math.cos(i*1.34);
    if(Math.abs(x-northExit)<3.8)continue;
    data.trees.push([x,z,2.05+.58*Math.cos(5*i),6,i%5]);
    if(i%3!==1)data.trees.push([x+.97,z-3.18,1.77+.72*Math.sin(2*i),6,(i+2)%5]);
  }
  data.trees.push([-1308.3,1408.1,6.7,2,3],[-1294,1414.4,4.3,0,1],
    [-1288.8,1412.5,3.4,0,2],[-1251,1412.3,4.6,0,3],[-1237.3,1410.7,5.3,2,1],
    [-1215.3,1409.4,4.2,0,2],[-1206.2,1416.4,2.1,6,3],[-1201,1407.7,5.1,2,1],
    [-1198.8,1408.9,4.2,0,3],[-1196.6,1415,2.1,6,1]);
}

function ease(t){
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}
// Путь у Шибаново выше двора. На снимках 2013 и 2019 годов различимы
// бетонные ступени в откосе и пологая тропа справа. Сами пути не трогаем.
const slope=(x,z)=>z-1460.9-.045*(x+1182);
// Длинная внешняя кромка низкой платформы. Концевые отметки взяты
// с поверхности stationPlatform, между ними лежит прямая грань плиты.
const northEdge=x=>1428.192+(x+1206.424)*11.819/249.013;
const northLevel=x=>6.832-(x+1206.424)*.756/249.013;
const northExit=-1270.42;
export const cityStationsGrade=[{
  bounds:[-1324,1408,-1205,1430],spacing:1.5,
  gradeGround(x,z,y){
    const d=northEdge(x)-z;
    const weight=ease((x+1324)/12)*ease((-1205-x)/12)*ease((d+1.6)/1.6)*ease((12.6-d)/3.4);
    if(!weight)return;
    const target=northLevel(x)-.36-.205*Math.max(0,d);
    return {weight,distance:0,y:y+(target-y)*weight};
  }
},{
  bounds:[-1265,1453,-1118,1532],spacing:1.55,
  gradeGround(x,z,y){
    const s=slope(x,z);
    const weight=ease((x+1265)/21)*ease((-1118-x)/28)*ease((s+5.4)/4.5)*ease((1531-z)/21);
    if(weight<=0)return;
    const court=4.03-.0053*(x+1180)+.008*clamp(s-13,0,38);
    const brow=6.77+.0014*(x+1182);
    let target=brow+(court-brow)*clamp((s-.48)/6.29,0,1);
    // Срез грунта под маршем от поста. Сетка насыпи имеет шаг 3 м.
    const across=.946*(x+1181.8)-.325*(z-1461);
    const along=.325*(x+1181.8)+.946*(z-1461);
    const cut=ease((5.5-Math.abs(across))/2.6)*ease((along+1.5)/1.5);
    target-=cut*Math.max(0,target-Math.max(court,6.53-.302*along));
    return {weight,distance:0,y:y+(target-y)*weight};
  }
}];

const blue='#4996ba',lime='#e2e4df',burgundy='#98423c',pale='#d8d8cf';
const concrete=paint('#b2ad9c'),pipe=paint('#407f9f');
const pt=(f,u,d=0)=>xz(f.point(u,0,d));
function reserve(c,f,a,b,d,e){
  c.collision.insert([[pt(f,a,d),pt(f,b,d),pt(f,b,e),pt(f,a,e)]]);
}
function plot(c,ring,yOffset,color){
  const f=paint(color),q=ring.map(([x,z])=>[x,c.at(x,z)+yOffset,z]);
  c.paving.quad(...q,f);
}
function strip(c,points,w,color,lift=.072){
  // Перемычки на откосах и в узких дворах следуют отметкам грунта.
  for(let i=1;i<points.length;i++){
    const frame=wallFrame(points[i-1],points[i],0);
    const n=Math.ceil(frame.length/1.14);
    for(let k=0;k<n;k++){
      const a=frame.length*k/n,b=frame.length*(k+1)/n;
      plot(c,[pt(frame,a,-w/2),pt(frame,b,-w/2),pt(frame,b,w/2),pt(frame,a,w/2)],lift,color);
    }
  }
}
function grille(b,f,a,bottom,z,h,d,kind){
  const r=a+z,top=bottom+h,t=paint('#e3e0d1');
  const p=(u,y)=>f.point(u,y,d);
  const rod=(x,y,u,v)=>{
    const w=.009;
    b.quad(p(x-w,y),p(x+w,y),p(u+w,v),p(u-w,v),t);
  };
  if(kind==='fan'){
    // Пять окон с веерными решётками, лучи из правого нижнего угла.
    for(let j=0;j<=8;j++)rod(a,bottom,a+z*j/8,top);
    for(let j=1;j<=9;j++)rod(a,bottom,r,bottom+h*j/10);
  }else{
    for(let j=1;j<8;j++)rod(a+z*j/8,bottom,a+z*j/8,top);
    for(let j=0;j<4;j++){
      const u=a+z*j/4,v=u+z/8,w=u+z/4;
      for(const x of [u,w]){rod(x,bottom+.04,v,bottom+h*.56);rod(v,bottom+h*.56,x,top-.03);}
    }
    plane(b,f,a,r,bottom+h*.57,bottom+h*.57+.026,d+.006,t);
  }
}
function vent(c,f,u,h,w=.21){
  plane(c.b,f,u-w/2,u+w/2,h,h+.16,.024,paint('#817e73'));
  c.detail(b=>{
    for(let j=0;j<3;j++)plane(b,f,u-w/2+j*w/3,u-w/2+j*w/3+.023,h,h+.16,.038,trim);
  });
}
function shibanovo(c,r){
  const Y=levels(c.at,r).mean,h=5.27;
  const [front,end,back,west]=solid(c,r,Y,h,lime,'plaster',.58,blue);
  // Старые панорамы показывают низкий карниз, на обоих снимках сверху
  // красная крыша с невысоким коньком параллельно путям.
  gable(c,r,Y,h,1.39,burgundy,lime,0,0,.34);
  const ribs=[.62,1.97,3.32,4.67,6.23,7.79,9.35,10.91,12.47];
  for(const u of ribs)block(c.b,front,u-.126,u+.126,-.19,h-.39,-.022,.247,paint(blue));
  for(let i=0;i<8;i++){
    const a=ribs[i]+.145,b=ribs[i+1]-.145,mid=(a+b)/2;
    light(c,front,mid,1.09,b-a,3.04,i<3?2:1,i%2?1:6,'#deded2');
    plane(c.b,front,a,b,3.19,3.255,.112,trim);
    if(i>=3)plane(c.b,front,a,b,2.18,2.236,.112,trim);
    c.detail(n=>grille(n,front,a+.06,1.16,b-a-.12,2.91,.142,i<3?'diamond':'fan'));
  }
  for(let j=0;j<5;j++)light(c,front,13.41+1.071*j,3.01,1,1.07,2,2,'#deded2');
  block(c.b,front,12.81,18.38,2.915,2.987,0,.161,paint(blue));
  for(let j=0;j<10;j++)vent(c,front,1.076+j*1.84,h-.31);
  band(c,front,h,.25,'#d4d7ce',.124);
  // Канал под стеной и узкая полоса остекления на восточном торце.
  for(let i=0;i<3;i++){
    const u=5.84+1.78*i;
    light(c,end,u,2.39,1.705,1.20,2,3);
    c.detail(n=>grille(n,end,u-.79,2.47,1.58,1.05,.139,i?'diamond':'fan'));
  }
  block(c.b,end,5.32,5.69,.85,1.38,0,.27,paint('#42678a'));
  beam(c.b,end.point(5.49,-.36,.13),end.point(5.49,.91,.13),.062,.066,pipe);
  for(const f of [end,west])band(c,f,h,.21,'#d7dbd4',.093);
  entry(c,west,9.16,.21,1.19,2.24,'#487088',0,false);
  block(c.b,west,7.91,10.51,2.74,2.877,-.078,1.53,paint(blue));
  for(const u of [.38,7.71,10.69,west.length-.41])
    block(c.b,west,u-.122,u+.122,-.12,h-.47,0,.23,paint(blue));
  for(let i=0;i<3;i++)light(c,west,1.94+1.84*i,1.32,1.24,2.33,2,2,trim,0,true);
  for(let i=0;i<5;i++)light(c,back,2.19+3.52*i,2.53,1.89,1.33,2,4);
  drain(c,west,.17,.15,h,zinc);
  shaft(c,back,14.34,h+.63,.68,1.37,-4.96,'#a2917e');
  const mast=wallFrame([-1153.14,1487.9],[-1152.86,1487.9],c.at(-1153,1487.9));
  block(c.b,mast,0,.28,-.29,8.17,-.14,.14,concrete);
  reserve(c,mast,0,.28,-.14,.14);
  beam(c.b,mast.point(.14,7.11),mast.point(.14,7.84,1.34),.075,.075,zinc);
  block(c.b,mast,-.01,.29,7.73,7.88,1.24,1.9,trim);
  wire(c.b,mast.point(.14,7.91),end.point(.22,h-.28,.06),.44,.029);
  postCourt(c,r);
  embankment(c);
  putyevaya(c);
  // Восточные торцы платформ отстоят от поперечного перехода на восемь
  // метров. На северной дорожке обход опоры контактной сети со стороны леса.
  footway(c,[[-1206.56,1428.87],[-1204.62,1428.3],[-1202.48,1428.39],[-1198.34,1429.7]],6.795,1.105);
  footway(c,[[-1206.82,1435.33],[-1198.05,1435.73]],6.834,1.39);
}

// Отметки привязаны к интерполированным поверхностям из stationPlatform
// и крайним секциям настилов. Коллизия и видимая дорожка имеют общую рамку.
function footway(c,points,y,width){
  const half=width/2;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],length=Math.hypot(a-x,b-z);
    const dx=(a-x)/length,dz=(b-z)/length;
    const start=u=>[x-dx*.102-dz*u,z-dz*.102+dx*u];
    const f=wallFrame(start(-half),start(half),0),end=length+.201;
    const top=y+.003*(i%2);
    block(c.b,f,0,width,top-.68,top,0,end,paint('#948e7d'));
    c.collision.flight(f,0,width,end,end,top,0,1);
    c.detail(t=>{
      for(let d=.42;d<end-.1;d+=.42)
        t.quad(f.point(0,top+.004,d),f.point(width,top+.004,d),
          f.point(width,top+.004,d+.018),f.point(0,top+.004,d+.018),paint('#736b5e'));
    });
  }
}

// С Путевой к платформе идут два разных подхода. Прямой бетонный марш
// виден в мае 2019 года с трёх точек улицы. Тропа к настилу проходит восточнее.
function putyevaya(c){
  const bar=paint('#a2adb2'),cap=paint('#9e5249');
  const lip=x=>[x,northEdge(x)];
  const gate=1.23,landing=x=>[x,northEdge(x)+.08];
  const f=wallFrame(landing(northExit-gate),landing(northExit+gate),0);
  const w=f.length,n=30,tread=.354,L=n*tread,top=northLevel(northExit)+.008;
  const rise=(top-floorAt(c,f,w/2,L)-.054)/n;
  c.collision.flight(f,0,w,tread,tread,top,rise,n);
  for(let i=0;i<n;i++){
    const d=i*tread,y=top-i*rise;
    block(c.b,f,0,w,y-.94,y,d,d+tread,concrete);
    c.detail(b=>block(b,f,w/2-.014,w/2+.014,y-.005,y+.003,d,d+tread,metal));
  }
  for(const u of [.041,w-.041]){
    const p=(d,h)=>f.point(u,top+h-d*rise/tread,d);
    for(let i=0;i<=6;i++)beam(c.b,p(L*i/6,-.025),p(L*i/6,1.01),.062,.062,bar);
    beam(c.b,p(0,1.01),p(L,1.01),.071,.062,cap);
    beam(c.b,p(0,.21),p(L,.21),.048,.053,bar);
    c.detail(b=>{
      for(let i=1;i<60;i++)if(i%10)beam(b,p(L*i/60,.21),p(L*i/60,.99),.031,.032,bar);
    });
    reserve(c,f,u-.035,u+.035,0,L);
  }
  // Перила вдоль высокого откоса прерываются на ширину лестницы.
  for(const [a,b] of [[-1318.5,northExit-gate],[northExit+gate,-1207.15]]){
    const rail=wallFrame(lip(a),lip(b),0),bays=Math.ceil(rail.length/2.65);
    const p=(u,h)=>rail.point(u,northLevel(rail.point(u,0)[0])+h,0);
    for(let i=0;i<=bays;i++){
      const u=rail.length*i/bays;
      beam(c.b,p(u,-.08),p(u,1.04),.065,.065,bar);
    }
    for(const h of [.17,1.02])beam(c.b,p(0,h),p(rail.length,h),.066,.055,bar);
    c.detail(t=>{
      for(let i=1;i<12*bays;i++)if(i%12){
        const u=rail.length*i/(12*bays);
        t.quad(p(u-.017,.17),p(u+.017,.17),p(u+.017,1.02),p(u-.017,1.02),bar);
      }
    });
    reserve(c,rail,0,rail.length,-.035,.035);
  }
  // Короткая полоса плит у последних ступеней переходит в грунт.
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const a=.32+.61*j,b=a+.59,d=L+i*.61;
    plot(c,[pt(f,a,d),pt(f,b,d),pt(f,b,d+.59),pt(f,a,d+.59)],.066,'#aca89c');
  }
  const toe=pt(f,w/2,L+2.36);
  strip(c,[toe,[-1271.3,1406.5],[-1274.9,1398.15]],1.57,'#918370',.054);
  pad(c,[[-1272.66,1401.1],[-1275.92,1399],[-1276.54,1397.91],[-1271.1,1398.09]],
    '#887965',.048);
  strip(c,[[-1211.8,1402.95],[-1210.5,1406],[-1206.7,1410],[-1201.4,1416.7],
    [-1199.3,1420.9],[-1198.5,1426.4]],1.65,'#9f9179',.089);
  putyevayaTransformer(c);
}

// КТП на бетонных стойках у грунтового съезда. Положение по двум ракурсам.
function putyevayaTransformer(c){
  const f=wallFrame([-1228.93,1405.94],[-1226.01,1406.18],c.at(-1227.47,1406.06));
  const casing=paint('#858b90'),dark=paint('#53575b');
  for(const u of [.16,2.76])for(const v of [-.62,.62])
    block(c.b,f,u-.108,u+.108,-.3,1.51,v-.108,v+.108,concrete);
  block(c.b,f,-.11,3.03,1.41,1.56,-.87,.87,dark);
  block(c.b,f,.24,1.61,1.56,3.62,-.61,.61,casing);
  block(c.b,f,.18,1.67,3.62,3.71,-.69,.69,metal);
  block(c.b,f,1.77,2.68,1.56,2.55,-.5,.5,metal);
  beam(c.b,f.point(1.69,2.8,.49),f.point(2.79,2.8,.49),.38,.38,casing);
  for(const h of [1.78,2.95])beam(c.b,f.point(0,h,.84),f.point(2.94,h,.84),.032,.04,zinc);
  for(const u of [.04,1.66,2.89])beam(c.b,f.point(u,1.5,.84),f.point(u,2.98,.84),.036,.036,zinc);
  c.detail(b=>{
    for(const u of [.47,.93,1.39])for(let j=0;j<4;j++){
      const [x,y,z]=f.point(u,3.7+.074*j,.06);
      shell(b,x,z,y,y+.077,.082,.041,dark,6);
    }
    for(let i=0;i<6;i++)plane(b,f,.43,1.43,1.84+i*.056,1.865+i*.056,.615,dark);
    b.face(f.point(.72,3.12,.618),f.point(1.11,3.12,.618),f.point(.916,3.48,.618),paint('#e1bc46'));
    plane(b,f,.896,.93,3.18,3.35,.622,dark);
  });
  reserve(c,f,0,2.95,-.85,.86);
}

function postCourt(c,r){
  // Светлый асфальт перед постом, узкий выход к лестнице и расширение
  // трёхметрового подъезда со стороны восточного торца.
  pad(c,[[-1186.2,1478.2],[-1183.42,1471.52],[-1181.97,1470.77],[-1176.42,1471.18],
    [-1162.7,1474.74],[-1154.64,1478.55],[-1142.48,1483.99],[-1143.47,1486.86],
    [-1157.73,1482.89],[-1163.3,1482.61],[-1173.4,1482.78],
    [-1179.24,1486.25],[-1183.18,1486.01]],'#a7a6a0',.104);
  strip(c,[[-1178.92,1469.32],[-1178.21,1471.33]],1.72,'#999995',.077);
  // За столбом у восточной стены видны две колеи с травой посередине.
  for(const d of [-.76,.76]){
    const rut=[[-1145.5+d*.39,1485.1+d],[-1148.42+d*.61,1487.18+d*.78],
      [-1153.68+d*.75,1490.04+d*.64],[-1156.67+d,1493.37+d*.3],
      [-1157.86+d,1497.34+d*.28],[-1159.41+d*.82,1500.87+d*.53]];
    strip(c,rut,.46,'#847865',.053);
  }
  strip(c,[[-1181.79,1480.16],[-1190.1,1483.76],[-1206.41,1489.51]],3.24,'#afa490');
  pad(c,[[-1179.17,1484.48],[-1182.83,1484.26],[-1183.76,1499.34],r[3],r[0]],'#9d9d94',.056);
  for(const z of [1487.12,1492.3]){
    const a=[-1190.18,z],f=wallFrame(a,[-1183.21,z+.33],0);
    pad(c,[a,pt(f,f.length),pt(f,f.length,-4.15),pt(f,0,-4.15)],'#756451',.04);
    const p=(u,d,h)=>{
      const [x,b]=pt(f,u,d);
      return [x,c.at(x,b)+h,b];
    };
    for(const d of [0,-4.15])beam(c.b,p(0,d,.086),p(f.length,d,.086),.164,.195,trim);
    for(const u of [0,f.length])beam(c.b,p(u,0,.086),p(u,-4.15,.086),.16,.198,trim);
    c.detail(b=>{
      for(let j=1;j<15;j++)for(let k=1;k<=4;k++){
        const u=.463*j,d=-.88*k+.2*Math.cos(j),h=.13+.17*Math.abs(Math.sin(j+k*4.2));
        const tip=p(u,d,h);
        b.face(p(u-.25,d,.065),p(u+.17,d+.22,.075),tip,paint(j%2?'#63753e':'#79813f'));
        b.face(p(u-.11,d-.15,.066),p(u+.09,d+.26,.08),tip,paint('#617438'));
        if(k===1||j%3===0)b.face(tip,p(u+.1,d,h+.12),p(u-.1,d,h+.108),paint(j%4?'#bb6246':'#cec0a1'));
      }
    });
  }
  // Отдельная трёхдверная хозяйственная постройка за клумбами.
  // Границы на аэрофото отличны от сарая 1031513645 внутри ограды.
  const small=[[-1196.26,1490.68],[-1192.39,1490.85],[-1192.59,1495.74],[-1196.45,1495.58]];
  const low=[[-1197.92,1491.13],[-1196.28,1491.19],small[3],[-1198.1,1495.5]];
  const y=levels(c.at,small).mean;
  for(const [q,h,positions]of [[small,3.1,[.98,2.71]],[low,2.71,[.82]]]){
    c.collision.insert([q]);
    const [f]=solid(c,q,y,h,'#ddddda','brick',.13);
    lean(c,q,y,h,.25,0,'#858587',pale,.14);
    for(const pos of positions)entry(c,f,pos,.12,.83,2.02,'#7391a7',0,false);
    if(q===low)plane(c.b,f,.39,1.25,2.36,2.66,.042,metal);
  }
  const f=wallFrame([-1200.14,1490.75],[-1198.63,1490.84],y);
  block(c.b,f,0,1.45,-.16,.81,-.97,0,paint('#b5b9b3'));
  block(c.b,f,-.045,1.49,.81,.93,-1.03,.04,metal);
  reserve(c,f,0,1.45,-.97,0);
  strip(c,[[-1194.3,1491.08],[-1194.1,1485.1]],2.95,'#aca9a1');
}

function embankment(c){
  // Марш и поручень совпадают с пешеходной траекторией.
  const x=-1181.8,z=1461,dx=2.3,dz=6.7,L=Math.hypot(dx,dz),half=.916;
  const at=u=>[x-dz*u/L,z+dx*u/L];
  const f=wallFrame(at(-half),at(half),0),n=20,tread=.444;
  // Ровный марш от верхнего настила до двора. Прежняя привязка каждой
  // ступени к грунту давала переменную высоту и изгибала поручень.
  const top=6.707,rise=(top-floorAt(c,f,half,n*tread)-.043)/n;
  c.collision.flight(f,0,2*half,tread,tread,top,rise,n);
  for(let i=0;i<n;i++){
    const d=i*tread,h=top-rise*i;
    block(c.b,f,0,half*2,h-.73,h,d,d+tread,i%2?concrete:paint('#b8b4a9'));
  }
  const rail=(j,h)=>f.point(.075,top-rise*j+h,j*tread);
  for(let j=0;j<=n;j+=5)beam(c.b,rail(j,-.14),rail(j,.924),.048,.048,pipe);
  beam(c.b,rail(0,.91),rail(n,.91),.06,.06,pipe);
  strip(c,[[-1186.5,1456.3],[-1181.8,1461]],1.78,'#9c988a',.096);
  strip(c,[[-1181.74,1459.84],[-1177.5,1461.61],[-1171.64,1464.27],[-1168.51,1468.45],
    [-1163.9,1475.14]],1.14,'#ae9f8a',.09);
  for(const [x,z,r] of [[-1174.7,1466.74,.53],[-1171.78,1468.2,.72],[-1172.55,1468.4,.36]]){
    const y=c.at(x,z);
    shell(c.b,x,z,y-.39,y+.29*r,r,r*.87,paint('#a2a099'),6);
    shell(c.b,x,z,y+.29*r,y+.67*r,r*.87,.52*r,paint('#b9b5a8'),6);
    dome(c.b,x,z,y+.67*r,r*.52,.15*r,paint('#c1bfb4'),6);
  }

  const edge=(x,s,h=0)=>{
    const z=1460.9+.045*(x+1182)+s;
    return [x,c.at(x,z)+h,z];
  };
  // Щебень разных фракций на двух участках насыпи.
  for(const [a,b,col]of [[-1208.3,-1186.14,'#655e59'],[-1169.2,-1155.4,'#9a9687']]){
    const ink=paint(col),q=(u,s)=>edge(u,s,.072);
    const n=Math.ceil((b-a)/1.43);
    const row=(i,j)=>{
      const t=i/n,s=j*(.72+.092*Math.sin(t*9)+.06*Math.cos(t*21));
      return q(a+(b-a)*t+s*(t*.85-.45)+.29*Math.cos(j*1.46),.36+s);
    };
    for(let j=0;j<8;j++)for(let i=0;i<n;i++){
      c.paving.quad(row(i,j),row(i+1,j),row(i+1,j+1),row(i,j+1),tone(ink,.98+.04*Math.sin(i+j*7)));
    }
    c.detail(t=>{
      for(let i=0;i<82;i++){
        const u=a+Math.abs(Math.cos(i*135.27))*(b-a),s=.32+Math.abs(Math.sin(i*79.16))*6.53;
        t.face(q(u-.18,s),q(u+.15,s+.17),edge(u,s,.14),tone(ink,.79+.13*(i%5)));
      }
    });
  }
  // Надземная голубая труба прерывается у пешеходного перехода.
  for(const [a,b]of [[-1233,-1189.75],[-1182.44,-1140.15]]){
    const n=Math.ceil((b-a)/5.7);
    for(let j=0;j<=n;j++){
      const u=a+(b-a)*j/n,p=edge(u,-2.48,.31);
      beam(c.b,edge(u,-2.48,-.16),p,.07,.067,pipe);
      if(j)beam(c.b,edge(u-(b-a)/n,-2.48,.31),p,.108,.108,pipe);
    }
  }
  // Небольшой щитовой короб в створе тропы, отдельно от пассажирской платформы.
  const q=[[-1174.84,1455.87],[-1172.17,1455.99],[-1172.26,1457.94],[-1174.92,1457.82]];
  const y=levels(c.at,q).mean;
  const fs=solid(c,q,y,2.26,'#3e80a4','plaster',1.08,'#393732');
  c.collision.insert([q]);
  lean(c,q,y,2.26,.12,0,'#60656a','#407999',.132);
  c.detail(b=>{
    for(const s of fs)for(let i=.09;i<s.length;i+=.31){
      plane(b,s,i,i+.075,.035,1.08,.036,paint('#292b2d'));
      plane(b,s,i,i+.075,1.08,2.28,.036,paint('#2e668a'));
    }
  });
}

function compressor(c,r){
  const Y=levels(c.at,r).mean,wall='#edece7',roof='#3f6688',door='#456c95';
  const split=mix(r[0],r[1],.616),deep=mix(r[5],r[4],1.176);
  const end=mix(r[3],r[2],.195);
  const main=[r[0],split,deep,r[5]],wing=[split,r[1],r[2],end],corner=[r[3],r[4],deep,end];
  const [front,,rear,side]=solid(c,main,Y,4.41,wall,'plaster',.24,'#a49d89');
  // Будка пониженной секции и высокая машинная часть имеют раздельные скаты.
  solid(c,main,Y,4.9,roof,'plaster',0,roof,4.4);
  lean(c,main,Y,4.9,1.04,3,'#3e5871',roof,.253);
  doors(c,front,3.62,2.94,3.12,door,{ribbed:true});
  block(c.b,front,1.96,5.29,3.49,3.57,.03,.29,paint(roof));
  for(const u of [1.57,4.57,7.65,10.91])vent(c,side,u,3.26,.64);
  for(const u of [2.41,6.29])light(c,rear,u,2.38,1.81,1.39,3,0);
  c.detail(b=>{
    for(let u=.13;u<front.length;u+=.204){
      const y=5.935-1.04*u/front.length;
      plane(b,front,u,u+.028,4.425,y,.045,paint('#315276'));
    }
    for(let u=.1;u<side.length;u+=.23)plane(b,side,u,u+.024,4.445,5.926,.043,paint('#365676'));
    for(const u of [1.21,1.82])beam(b,front.point(u,.51,.28),front.point(u,6.31,.28),.034,.043,metal);
    for(let h=.59;h<6.3;h+=.295)beam(b,front.point(1.21,h,.28),front.point(1.82,h,.28),.036,.034,metal);
  });

  const [small,back]=solid(c,wing,Y,2.86,wall,'plaster',.23,'#a49d89');
  lean(c,wing,Y,2.86,.88,3,'#8d979c','#dedcd1',.18);
  solid(c,corner,Y,3.63,wall,'plaster',.23,'#a49d89');
  lean(c,corner,Y,3.63,.17,0,'#8d979c','#dedcd1',.06);
  entry(c,small,1.61,.13,1.35,2.13,'#577fa0',0,false);
  light(c,small,4.14,1.13,1.17,1.3,2,3,trim,0,true);
  for(const u of [3.07,7.62,11.93])light(c,back,u,1.27,1.53,1.13,2,0);
  pad(c,[r[0],r[1],[-1221.17,1501.67],[-1216.31,1496.17],[-1216.04,1487.93]],'#b6ac97',.07);
  strip(c,[[-1226.62,1491.14],[-1218.77,1492.36],[-1206.28,1489.54]],3.54,'#ab9f8b',.09);
  airReceivers(c);
  const a=[-1247.6,1479.8],b=[-1206.5,1481.9];
  wireFence(c,a,b);
  wireFence(c,b,[-1206.4,1487.18]);
  wireFence(c,[-1206.36,1491.84],[-1206.1,1513.4]);
  wireFence(c,[-1206.4,1487.18],[-1208.38,1487.33],1.96);
  wireFence(c,[-1206.36,1491.84],[-1204.66,1492.87],1.96);
}

function wireFence(c,a,b,h=1.89){
  const f=wallFrame(a,b,0),length=f.length,n=Math.ceil(length/2.85);
  const p=(i,v)=>f.point(i,floorAt(c,f,i)+v,0);
  for(let i=0;i<=n;i++){
    const u=i*length/n;
    beam(c.b,p(u,-.25),p(u,h+.073),.075,.075,zinc);
    if(i)for(const v of [.09,h])beam(c.b,p(u-length/n,v),p(u,v),.05,.054,zinc);
  }
  reserve(c,f,0,length,-.041,.041);
  c.detail(batch=>{
    for(let i=1;i<n*17;i++){
      const u=i*length/(n*17);
      batch.quad(p(u-.009,.084),p(u+.009,.084),p(u+.009,h),p(u-.009,h),zinc);
    }
    for(let i=0;i<n;i++)for(let j=1;j<=5;j++){
      const u=i*length/n,v=u+length/n,z=j*.312;
      batch.quad(p(u,z),p(v,z),p(v,z+.016),p(u,z+.016),zinc);
    }
  });
}
function airReceivers(c){
  // Баллоны и трубы перед оградой на обоих июльском и майском кадрах.
  const a=[-1223.94,1482.93],b=[-1217.82,1483.22],y=levels(c.at,[a,b]).hi;
  const f=wallFrame(a,b,y),p=f.point,tank=paint('#d1d2ce');
  block(c.b,f,-.07,f.length,-.47,.32,-3.6,.05,concrete);
  reserve(c,f,0,f.length,-3.55,0);
  for(const [u,d,h]of [[.98,-1.07,2.89],[2.39,-1.07,3.14],[3.95,-2.27,2.45],[5.23,-2.27,2.19]]){
    const [x,z]=pt(f,u,d),top=y+h;
    shell(c.b,x,z,y+.31,y+.67,.29,.34,metal,10);
    shell(c.b,x,z,y+.63,top,.42,.42,tank,12);
    dome(c.b,x,z,top,.42,.19,tank,12);
    beam(c.b,p(u,h+.14,d),p(u,h+.45,d),.065,.08,metal);
    beam(c.b,p(u,h-.4,d),p(u,h-.4,-.175),.083,.073,zinc);
    beam(c.b,p(u,h-.4,-.175),p(u,1.12,-.175),.091,.084,zinc);
    c.detail(t=>{
      for(const v of [.68,h-.19])shell(t,x,z,y+v,y+v+.053,.431,.431,metal,12);
    });
  }
  beam(c.b,p(.56,1.12,-.176),p(f.length+.38,1.12,-.176),.119,.124,pipe);
  const end=p(6.5,1.12,-.176),line=[-1217.29,c.at(-1217.29,1473.26)+.76,1473.26];
  beam(c.b,end,line,.118,.127,pipe);
  beam(c.b,line,[line[0],line[1]-1.08,line[2]],.14,.14,pipe);
}
function lockup(c,r){
  const Y=levels(c.at,r).mean,h=2.21;
  const [f,,back]=solid(c,r,Y,h,'#aba498','plaster',.09);
  gable(c,r,Y,h,.29,'#75736e','#acaaa1',1,0,.14);
  doors(c,f,1.3,1.75,1.91,'#a4a49c',{ribbed:true});
  band(c,back,h,.08,'#716967',.081);
}

function lyamino(c,r){
  // В Лямино видны габариты, конёк, труба, заезд с торца и переход.
  // Членение окон восстановлено приблизительно по соседнему посту.
  const y=levels(c.at,r).mean,h=5.54;
  const [end,front,rear,field]=solid(c,r,y,h,'#e0d8c5','brick',.61,'#856757');
  gable(c,r,y,h,1.96,'#a03e35','#ded8ce',1,0,.34);
  shaft(c,field,6.22,h+1.16,.8,1.64,-6.32,'#8f6457');
  for(const f of [front,field]){
    band(c,f,h,.25,'#d8d7c8');
    band(c,f,h-.27,.113,'#bdb6a5',.101);
  }
  for(let i=0;i<6;i++){
    const u=1.53+1.86*i;
    light(c,front,u,1.22,1.43,2.84,2,i%3,'#e6e1d6',0,true);
    block(c.b,front,u-.835,u+.835,1.096,1.214,0,.243,paint('#ac9882'));
    if(i<5)block(c.brick,front,u+.82,u+1.043,.63,h-.39,0,.12,paint('#dad2bb'));
  }
  for(let j=0;j<4;j++)light(c,front,12.73+1.52*j,2.69,1.23,1.36,2,1);
  for(let j=0;j<5;j++)light(c,field,1.73+j*3.86,2.63,1.83,1.33,3,3);
  for(const u of [2.04,4.48,6.91])bars(c,end,u,1.36,1.28,2.07,2,.18);
  for(const u of [2.95,5.04,7.12])light(c,rear,u,2.24,1.62,1.45,3,5);
  entry(c,end,10.35,.49,1.19,2.24,'#635447',0,true);
  plane(c.b,end,6.89,8.21,h+.18,h+1.02,.021,shadow);
  for(let i=0;i<6;i++)plane(c.b,end,6.92,8.17,h+.23+i*.13,h+.291+i*.13,.04,zinc);
  for(const i of [0,1])drain(c,front,i?front.length-.26:.22,.21,h,zinc);
  // У торца с подъездной дорогой отдельная разворотная площадка.
  pad(c,[r[0],[-3756.31,1930.88],[-3746.5,1936.1],[-3742.03,1943.56],
    [-3749.35,1949.32],r[1]],'#b5ab94',.063);
  strip(c,[pt(end,10.36,1.54),[-3752.12,1942.6]],1.72,'#a7a490');
  // Ступень между настилом у третьего рельсового пути и кромкой платформы.
  footway(c,[[-3728.466,1965.57],[-3728.672,1965.37]],6.0,1.43);
  for(const [u,d]of [[2.56,8.46],[12.91,8.99]]){
    const h=floorAt(c,end,u,d);
    block(c.b,end,u-.61,u+.61,h-.21,h+.26,d-.34,d+.32,concrete);
    block(c.b,end,u-.57,u+.57,h+.26,h+1.98,d-.27,d+.29,paint('#9b9f98'));
    block(c.b,end,u-.61,u+.61,h+1.97,h+2.04,d-.31,d+.33,metal);
    reserve(c,end,u-.57,u+.57,d-.27,d+.29);
  }
}

function substation(c,r){
  // Длинный корпус с уступом на северо-востоке. Конёк над отдельной
  // узкой частью на снимке ниже и не совпадает с коньком машинного зала.
  const split=mix(r[0],r[1],.239),wall='#d5c9af';
  const main=[split,r[1],r[2],r[3]],annex=[r[0],split,r[4],r[5]];
  const y=levels(c.at,main).mean,h=5.75;
  const [front,end,rear,tip]=solid(c,main,y,h,wall,'brick',.58,'#945d4a');
  gable(c,main,y,h,1.65,'#7a4038',wall,0,0,.22);
  band(c,front,h,.21,'#d9d6c6');
  for(let i=0;i<7;i++){
    const u=2.29+i*4.54;
    if(i===5)doors(c,front,u,3.14,3.46,'#575958',{wicket:true});
    else{
      light(c,front,u,2.74,2.23,1.82,3,i,'#c8c8bc',0,true);
      block(c.b,front,u-1.24,u+1.24,2.58,2.715,0,.24,concrete);
    }
    light(c,rear,u,2.27,2.34,2.02,3,i%4,'#d8d8ca',0,true);
    if(i!==6){
      for(const f of i?[front,rear]:[rear]){
        block(c.brick,f,u+2.04,u+2.46,.35,h-.07,-.02,.157,paint('#ccc0a7'));
      }
    }
  }
  entry(c,front,4.55,.46,1.1,2.12,'#66574c',0,true);
  for(const u of [2.09,5.6,8.91])light(c,end,u,2.04,1.58,2.11,2,4);
  light(c,tip,2.33,2.35,1.64,1.84,3,4);
  for(const f of [front,rear])drain(c,f,.24,.14,h,zinc);
  shaft(c,rear,5.43,h+.87,.49,1.46,-4.84,'#8c6450');
  const low=levels(c.at,annex).mean,top=4.12;
  const [small,,side]=solid(c,annex,low,top,'#dfd5bc','brick',.49,'#8e6253');
  gable(c,annex,low,top,1.06,'#7a3f39',wall);
  for(const u of [2.36,6.77])doors(c,small,u,2.68,2.93,'#756f60',{ribbed:true});
  for(const u of [1.78,4.67,7.45])light(c,side,u,2.08,1.61,1.37,3,2);
  const f=wallFrame(r[0],r[1],y);
  // Сохраняем существующий ввод ЛЭП и трансформатор из power_lines.js.
  switchyard(c,f);
}

function auxiliary(c,r){
  const y=levels(c.at,r).mean,h=3.65;
  const [long,end,side]=solid(c,r,y,h,'#cbb79d','brick',.32,'#875745');
  gable(c,r,y,h,.93,'#874841','#bfaf92',0,0,.19);
  for(const u of [1.61,4.31,7.06]){
    doors(c,long,u,1.97,2.54,'#6b7876',{ribbed:true});
    vent(c,side,u,2.74,1.12);
  }
  band(c,long,h,.145,'#ded5be');
  light(c,end,2.96,1.58,1.87,1.47,3,4);
  pad(c,[r[0],r[1],pt(long,long.length,1.9),pt(long,0,1.9)],'#a3a29b',.061);
}

function switchyard(c,f){
  const p=f.point,steel=paint('#697173'),ceramic=paint('#705144');
  pad(c,[pt(f,.1,0),pt(f,9.96,0),pt(f,10.83,4.34),pt(f,.07,4.35)],'#a9a498');
  pad(c,[pt(f,30.59,0),pt(f,38.53,0),pt(f,38.48,6.42),pt(f,30.2,6.56)],'#a9a599');
  strip(c,[pt(f,2.44,5.63),pt(f,39.23,5.56)],2.09,'#9c947c');
  strip(c,[pt(f,19.54,5.62),pt(f,19.53,9.06)],1.59,'#999487');
  const rack=(u,d,v,w,h)=>{
    const tips=[];
    const level=Math.max(floorAt(c,f,u,d),floorAt(c,f,v,w))+h;
    for(const [a,b]of [[u,d],[v,w]]){
      const y=floorAt(c,f,a,b);
      block(c.b,f,a-.54,a+.54,y-.21,y+.38,b-.56,b+.56,concrete);
      reserve(c,f,a-.49,a+.49,b-.52,b+.52);
      for(const side of [-.21,.21]){
        beam(c.b,p(a+side,y+.32,b),p(a+side,level,b),.095,.12,steel);
      }
      c.detail(t=>{
        for(let k=0;k<8;k++)beam(t,p(a+(k%2?.21:-.21),y+.37+(level-y-.37)*k/8,b),
          p(a+(k%2?-.21:.21),y+.37+(level-y-.37)*(k+1)/8,b),.039,.051,steel);
      });
    }
    for(const z of [level-.39,level])beam(c.b,p(u-.48,z,d),p(v+.48,z,w),.126,.13,steel);
    c.detail(t=>{
      const step=(v-u)/10;
      for(let i=0;i<10;i++)beam(t,p(u+step*i,level-(i%2?.39:0),d),
        p(u+step*(i+1),level-(i%2?0:.39),w),.047,.055,steel);
    });
    for(let k=0;k<3;k++){
      const a=u+(v-u)*(.18+.32*k),b=d+(w-d)*(.18+.32*k);
      tips.push([a,p(a,level-1.17,b)]);
      beam(c.b,p(a,level-.34,b),p(a,level-1.17,b),.099,.106,ceramic);
      c.detail(t=>{
        for(let i=0;i<5;i++)beam(t,p(a-.107,level-.53-i*.136,b),p(a+.107,level-.53-i*.136,b),.183,.045,ceramic);
      });
    }
    return tips;
  };
  // На спутниковом снимке видны два пролёта вдоль ограды и короткая
  // группа стоек у южного торца. Размеры изоляторов и шкафов приближённые.
  const left=rack(17.86,26.77,28.4,26.77,7.26);
  const right=rack(28.93,26.77,39.47,26.77,7.26);
  const near=rack(29.9,9.17,37.68,9.17,5.01);
  for(let i=0;i<3;i++)wire(c.b,right[i][1],near[i][1],.71,.048);
  for(const [u,tip]of [...left,...right]){
    const d=22.21,y=floorAt(c,f,u,d);
    block(c.b,f,u-.94,u+.94,y-.24,y+.18,d-.75,d+.75,concrete);
    block(c.b,f,u-.69,u+.69,y+.19,y+1.79,d-.42,d+.42,paint('#909792'));
    reserve(c,f,u-.91,u+.91,d-.73,d+.73);
    wire(c.b,tip,p(u,y+2.87,d),.27,.043);
    for(const a of [-.42,0,.42]){
      beam(c.b,p(u+a,y+1.73,d),p(u+a,y+2.87,d),.14,.14,ceramic);
      c.detail(b=>{
        for(let i=0;i<7;i++)beam(b,p(u+a-.13,y+1.93+i*.123,d),p(u+a+.13,y+1.93+i*.123,d),.226,.054,ceramic);
      });
    }
  }
}
