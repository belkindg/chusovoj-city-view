// Юности, 12 и 8. Локальные оси идут вдоль северной стены учебного корпуса
// и восточной стены типографии. Увеличение d направлено из здания наружу.
import * as THREE from 'three';
import { block, plane, wallFrame, concreteFinish } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { worksMaterial, drapePolygon } from './works.js';
import { paint, tone, xz, mix, clamp, levels, frames, surface, drain, steps, gable, flat, metal, zinc, trim, shadow } from './newtown_forms.js';
import { newtownMaterial, newtownPane, faceTile, streetSlot, numberSlot } from './newtown_faces.js';
import { entry, board, displayPane, light } from './newtown_shops.js';
import { roadFinishes, yardFinish } from './newtown_streets_surface.js';
import { gate } from './newtown_garages.js';
import { barrier } from './newtown_northyards_tools.js';
import { bush } from './city_roza_site.js';
import layout from './newtown_yunosti.json';

const sites = Object.fromEntries(layout.civic.map(row => [row.id, row]));
const press = sites['223508532'], academy = sites['pu9-a'];
// Полосы берёз на ортофото и панорамах I07, J03, G01, YA01. Отдельные
// стволы внутри полосы расставлены приближённо, за пределами проходов.
export const collegeTrees=[
  [234.2,1823.8,10.4,2,0],[239.8,1823.9,8.9,2,2],[249.6,1818.97,7.4,2,3],
  [241.3,1713.2,11.4,2,1],[242.9,1719.2,12.1,2,3],[241.7,1724.1,8.3,2,4],
  [242.9,1730,10.1,2,0],[240.8,1736.1,9.8,4,1],[242.5,1743,11.4,2,2],
  [242.2,1749.6,10.4,2,1],[245.1,1759,11.8,2,5],[247.2,1768,12.4,2,1],
  [248.1,1775.3,10.7,2,2],[250.7,1784.6,10.8,4,3],[252.5,1791.5,9.7,2,0],
  [254.2,1796.8,9.3,2,3],[254.5,1803,7.8,2,1],[261.9,1811.5,5.4,2,3],
  [327.1,1707.5,8.3,2,2],[333,1720.7,11.1,4,4],[336.1,1730.9,9.7,2,5],
  [337.5,1740,8.7,2,0],[336.3,1751.3,9.8,4,1],[341.8,1763.8,10.4,2,2],
  [344.2,1774.2,8.8,2,1],[345.6,1787.2,12,2,1],[341.7,1796.4,9.6,2,4],
  [343.9,1804.3,9.7,2,3],[348.3,1811.7,8.2,4,5],[345.2,1831.5,9.4,2,2],
  [346.6,1842.1,8.8,2,1],[353.3,1853.7,9.5,4,3],[354.4,1861.1,8.1,2,4],
  [274.5,1900.3,6.8,2,2],[283.5,1897.1,9.8,2,1],[288.7,1895.2,10.1,2,0],
  [294.2,1893.7,10.6,4,3],[300.1,1892.4,8.5,2,4],[306.4,1891.1,9.6,2,1],
  [312.3,1889.9,11.8,4,4],[318.7,1888.2,10.2,2,5],[322.7,1887,8.6,2,1],
  [329.4,1884.6,11.5,2,1],[334.1,1883.7,9.6,4,2],[344.4,1881.1,8.5,2,5],
  [353.9,1879.4,9.4,2,3],[339.4,1902.03,10.1,2,4],[350.8,1906.8,9.3,2,1],
  [357.1,1900.1,11.1,4,0],[333.1,1918.1,7.3,2,4],[319.6,1896.2,8.6,4,0]
];

const smooth = t => (t = clamp(t,0,1), t*t*(3-2*t));

// На сетке высот бровка проходила поперёк поля и поднимала южный угол
// типографии над первым рядом окон. Связываем обе поверхности с отметками
// существующих зданий, оставляя плавный откос до соседних участков и проездов.
function terrace(f, bounds, shape) {
  const [ox,,oz] = f.point(0,0);
  return {bounds, spacing:1, gradeGround(x,z,y) {
    const u = f.nx*(z-oz) - f.nz*(x-ox), d = f.nx*(x-ox) + f.nz*(z-oz);
    const [weight,target] = shape(u,d);
    if(weight>0) return {weight,distance:0,y:y+(target-y)*weight};
  }};
}
export function collegeGrades(ground) {
  const field = wallFrame(academy.outline[0],academy.outline[1],0);
  const print = wallFrame(press.outline[1],press.outline[2],0);
  const north = ground.heightAt(...xz(field.point(28,0,0)));
  const datum = ground.heightAt(...xz(print.point(24,0,-10)));
  const pitch = ground.heightAt(...xz(field.point(43,0,66)));
  return [
    // Беговые дорожки на верхней террасе и поле на нижней. Не продолжаем
    // плоскость дотуда, где кончается двор Юности, 14.
    terrace(field,[226,1685,356,1817],(u,d) => {
      const [x,z]=rel(field,u,d);
      const cover=smooth((x-229)/21)*smooth((356-x)/23)*smooth((z-1693)/7)*smooth((d+1)/3)*smooth((105-d)/10);
      const track=north+.003*(u-28)-.013*Math.max(0,d);
      const grass=pitch+.009*(u-43)-.011*(d-66);
      const weight=smooth((d-8)/28);
      return [cover,track+(grass-track)*weight];
    }),
    terrace(print,[315,1900,380,1981],(u,d) => [
      smooth((u+10)/8)*smooth((print.length+7-u)/5)*smooth((d+29)/7)*smooth((12-d)/5),
      datum+.13+.011*(u-24)+.021*(d+10)+(.07*Math.max(0,d)+.031*Math.max(0,d-3))*smooth((u-13)/20)
    ])
  ];
}


// Текстуры кладки, окон и покрытий совпадают с соседними домами. Мелкие
// переплёты и накладки идут в обычные ближние ячейки, без отдельного шейдера.
const white=paint('#eeeee6'), dark=paint('#414543'), green=paint('#24635a'), rust=paint('#714932');
const delta=(c,f,u,d=0)=>{const [x,y,z]=f.point(u,0,d);return c.at(x,z)-y;};
const rel=(f,u,d)=>xz(f.point(u,0,d));
const pad=(c,ring,tint='#a69f93',lift=.073,kind='asphalt')=>drapePolygon(c[kind],c.at,ring,paint(tint),lift,2.5);

// Разбиваем длинные узкие полосы только по длине. Обе кромки следуют земле,
// в том числе у бровки беговой дорожки и у горловины проезда.
function strip(c,f,u0,u1,d0,d1,tint,lift=.071,kind='asphalt') {
  const n=Math.ceil(Math.abs(u1-u0)/1.45),m=Math.ceil(Math.abs(d1-d0)/2.05);
  const xyz=(i,j)=>{
    const [x,z]=rel(f,u0+(u1-u0)*i/n,d0+(d1-d0)*j/m);
    return [x,c.at(x,z)+lift,z];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    c[kind].quad(xyz(i,j),xyz(i+1,j),xyz(i+1,j+1),xyz(i,j+1),paint(tint));
}
function walk(c,p,q,w,fill='#aaa799',lift=.083,kind='asphalt') {
  const f=wallFrame(p,q,0);
  strip(c,f,-.12,f.length+.12,-w/2,w/2,fill,lift,kind);
}
function porch(c,f,u,deck,width,depth,run) {
  steps(c,f,u,deck,width,depth,run,true);
  for(const side of [-1,1]){
    const x=u+side*(width/2-.06),pt=(y,d)=>f.point(x,deck+y,d+depth);
    beam(c.b,pt(-.016,.2),pt(.902,.2),.047,.047,metal);
    for(const y of [.461,.9])beam(c.b,pt(y,.2),pt(y,run),.048,.054,metal);
  }
}
function address(c,f,x,y,num,d=.17) {
  const length=1.11+.164*num.length;
  block(c.b,f,x-length/2,x+length/2,y-.155,y+.155,d-.056,d,paint('#2d4960'));
  faceTile(c.panes,f,x+length/2-1.053,x+length/2-.017,y-.13,y+.13,d+.011,streetSlot(7));
  for(let i=0;i<num.length;i++){
    const u=x-length/2+.021+.164*(num.length-1-i);
    faceTile(c.panes,f,u,u+.164,y-.113,y+.113,d+.012,numberSlot(num[i]));
  }
}
function walls(c,item) {
  const {outline,wall,eave,roof,plinth}=item;
  const {base,lo}=levels(c.at,outline), faces=frames(outline,base);
  c.collision.insert([outline]);
  for(const f of faces){
    const cap=item.plinthHeight??.32;
    surface(c.stone,f,0,f.length,lo-base-.44,cap,.003,plinth);
    surface(c.brick,f,0,f.length,cap,eave,0,wall);
    plane(c.b,f,0,f.length,eave-.18,eave,.019,tone(wall,.64));
    strip(c,f,-.17,f.length+.17,-.035,.91,'#b0aa9e',.088);
  }
  if(roof.form==='gable'){
    gable(c,outline,base,eave,roof.rise,roof.color,item.gable??wall,item===sites['pu9-b']?1:0,0,roof.overhang);
  }else{
    flat(c,outline,base,eave,roof.color,wall,roof.parapet??.16);
    for(const f of faces){
      const y=eave+(roof.parapet??.16);
      block(c.b,f,-.092,f.length+.092,y-.048,y+.022,-.242,.159,zinc);
    }
  }
  return faces;
}

// Переплёт учебных классов. Узкая створка сбоку от большого стекла,
// фрамуга только над широким пролётом (GSV I07, E2).
function schoolLight(c,f,u,y,w,h,seed) {
  const l=u-w/2,r=u+w/2,t=y+h,m=l+.29*w,a=t-.24*h;
  const frame=seed%19===3?paint('#c7c4b7'):white;
  plane(c.b,f,l-.044,r+.044,y-.05,t+.045,.024,shadow);
  plane(c.b,f,l,r,y,t,.035,frame);
  newtownPane(c.panes,f,l+.078,m-.03,y+.07,t-.07,.053,seed,'stair');
  newtownPane(c.panes,f,m+.034,r-.078,y+.07,a-.027,.053,seed+7,'hall');
  newtownPane(c.panes,f,m+.034,r-.078,a+.028,t-.07,.053,seed+1,'stair');
  c.detail(b=>{
    block(b,f,l-.07,r+.07,y-.08,y+.012,.012,.202,zinc);
    plane(b,f,l-.11,r+.11,t+.046,t+.163,.026,paint('#b9b3a7'));
    block(b,f,m-.029,m+.029,y+.035,t-.035,.046,.085,frame);
    block(b,f,m+.021,r-.041,a-.028,a+.028,.044,.078,frame);
  });
}
function curtain(c,f,l,r,y,t,n,rows,seed,frame=white,d=.054) {
  plane(c.b,f,l-.08,r+.08,y-.08,t+.08,d-.036,shadow);
  plane(c.b,f,l,r,y,t,d,frame);
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const x=l+(r-l)*i/n,z=y+(t-y)*j/rows;
    displayPane(c,f,x+.044,x+(r-l)/n-.044,z+.047,z+(t-y)/rows-.047,d-.012,seed+5*i+j,'hall');
  }
  c.detail(b=>{
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n;
      block(b,f,x-.035,x+.035,y,t,d-.021,d+.107,frame);
    }
    for(let i=0;i<=rows;i++){
      const v=y+(t-y)*i/rows;
      block(b,f,l,r,v-.037,v+.037,d-.018,d+.099,frame);
    }
    block(b,f,l-.06,r+.06,y-.11,y-.04,d,d+.18,zinc);
  });
}

// Рельеф на торце. Контур и ступенчатая перевязка по I07-h120 и E1.
// Нижний край за ветвями виден частично, очертание хвоста приблизительное.
function dove(c,f) {
  const centre=f.length*.498;
  const contour=[[-2.8,10.95],[-2.42,11.2],[-1.91,11.2],[-1.55,10.9],[-1.55,9.36],[-1.31,9.12],
    [-.99,9.12],[-.99,10.76],[1.68,12.32],[1.9,12.14],[1.9,11.51],[1.69,11.51],
    [1.69,10.7],[1.4,10.7],[1.4,9.95],[1.09,9.95],[1.09,9.17],[.77,9.17],
    [.77,8.43],[.45,8.43],[.45,7.33],[.91,7.33],[2.7,8.53],[2.7,5.56],
    [.18,5.56],[-.92,6.05],[-2.27,8.46],[-2.27,10.73],[-2.8,10.73],[-2.8,10.95]];
  const strokes=[contour,[[1.69,11.51],[1.21,11.51]],[[1.4,10.7],[.73,10.7]],
    [[1.09,9.95],[.26,9.95]],[[.77,9.17],[-.12,9.17]],[[.45,8.43],[-.57,8.43]]];
  let index=0;
  const cells=new Set();
  for(const row of strokes)for(let i=1;i<row.length;i++){
    const a=row[i-1],v=row[i],n=Math.ceil(Math.max(Math.abs(v[0]-a[0])/.21,Math.abs(v[1]-a[1])/.155));
    for(let j=0;j<=n;j++){
      const p=mix(a,v,j/n),k=Math.round(p[0]/.21),m=Math.round(p[1]/.155),key=k+100*m;
      if(cells.has(key))continue;
      cells.add(key);
      const x=centre-k*.21,y=m*.155;
      block(c.b,f,x-.104,x+.104,y-.076,y+.076,-.01,.114,tone('#ad6146',.93+.035*(index++%5)));
    }
  }
  block(c.b,f,centre+1.92,centre+2.03,10.92,11.03,0,.081,rust);
}
function classrooms(c,item) {
  const fs=walls(c,item),{eave,roof}=item;
  for(const i of [0,2]){
    const f=fs[i],spacing=(f.length-2.01)/17;
    for(let k=0;k<4;k++)for(let j=0;j<17;j++){
      const u=1.005+spacing*(j+.5);
      if(i===2&&u>14.6&&u<22.7&&k<2)continue;
      if(i===2&&!k&&j===10){
        entry(c,f,u,.283,1.763,2.153,'#62756b',.068,true,true);
        walk(c,[290.8,1817.522],rel(f,u,.43),2.343,'#b0a396',.099);
      }else schoolLight(c,f,u,1.17+k*3.25,1.85,1.72,97*i+17*k+j);
    }
    for(const x of [.66,f.length-.67])drain(c,f,x,delta(c,f,x),eave);
    block(c.b,f,0,f.length,eave-.161,eave-.014,-.075,.359,tone(roof.color,.66));
  }
  for(const f of [fs[1],fs[3]]){
    const u=f.length/2;
    surface(c.brick,f,0,f.length,eave-.54,eave,.021,item.gable);
    for(let i=0;i<23;i++)plane(c.b,f,i*f.length/23+.08,(i+1)*f.length/23-.13,eave-.39,eave-.2,.032,paint('#d3c4af'));
    light(c,f,u,eave+.22,.83,.87,2,1,white,.06);
  }
  for(let k=0;k<4;k++)for(let i=0;i<3;i++)schoolLight(c,fs[1],3.43+i*3.68,1.17+k*3.25,1.77,1.72,3*k+i);
  dove(c,fs[3]);
}

// Галерея А–Б и одноэтажный выход из мастерских во двор (I01-h000).
function links(c) {
  const bridge=walls(c,sites['pu9-d']);
  for(const f of [bridge[1],bridge[3]]){
    for(let k=0;k<2;k++)curtain(c,f,.18,f.length-.18,.72+k*3.12,3.42+k*3.12,11,2,k*11,paint('#e1e7db'));
    for(const y of [.48,3.49,6.66])block(c.b,f,-.055,f.length+.055,y,y+.153,-.026,.179,paint('#79958a'));
  }
  const f=walls(c,sites['pu9-link'])[2];
  const roof=paint('#315f55'),u=1.90;
  curtain(c,f,3.57,f.length-.42,.94,3.49,5,2,33);
  block(c.b,f,-.09,f.length+.09,3.81,4.26,-.05,.596,roof);
  block(c.b,f,.061,3.925,3.545,3.815,.18,2.328,roof);
  const deck=entry(c,f,u,.681,2.017,2.42,'#62776f',.091,false,true,true);
  porch(c,f,u,deck,2.716,.04,1.254);
  for(const x of [.337,3.499]){
    block(c.stone,f,x-.115,x+.115,-.18,.797,.047,2.163,paint('#acaca6'));
    block(c.b,f,x-.065,x+.065,.741,3.69,1.972,2.092,white);
  }
  walk(c,rel(f,u,2.27),rel(f,u,5.15),3.61,'#a59885',.098);
}

// Восточная сторона с залом. Пять витражей над низкими окнами и второй
// ряд у входа читаются как два яруса, разделённых кирпичной перемычкой.
function hallFacade(c,f,eave) {
  const end=f.length-1.47, pitch=5.55;
  for(let k=0;k<7;k++){
    const u=end-pitch*(k+.5);
    curtain(c,f,u-2.31,u+2.31,3.63,6.77,6,3,k*3);
    curtain(c,f,u-2.29,u+2.29,.81,2.657,5,1,k*7,paint('#d5d6ca'));
    block(c.b,f,u-2.375,u+2.375,3.01,3.123,-.015,.114,tone('#b9b09b',.84));
    block(c.b,f,u-2.375,u+2.375,7.24,7.365,-.015,.114,tone('#b9b09b',.84));
    for(const x of k?[u-pitch/2]:[u+pitch/2,u-pitch/2]){
      surface(c.brick,f,x-.256,x+.256,.227,eave,.166,'#c7c0b1');
      for(const side of [-1,1]){
        const a=x+side*.256; c.brick.quad(f.point(a,.227),f.point(a,eave),f.point(a,eave,.166),f.point(a,.227,.166),paint('#b4ab9e'));
      }
    }
  }
  const mint=paint('#9bbca9'),teal=paint('#336959');
  const door=5.03;
  surface(c.stone,f,.17,9.48,.143,3.54,.047,mint);
  for(const x of [1.81,8.23])light(c,f,x,1.07,1.54,1.65,2,13,white,.086,true);
  curtain(c,f,1.31,8.92,4.12,6.89,7,2,51);
  const deck=entry(c,f,door,.385,2.454,2.486,'#658077',.089,false,true,true);
  porch(c,f,door,deck,4.39,.02,1.883);
  block(c.b,f,-.237,9.72,3.414,3.65,-.067,3.107,teal);
  block(c.b,f,-.29,9.764,3.34,3.556,3.012,3.192,green);
  for(const x of [.301,9.214]){
    block(c.b,f,x-.11,x+.11,delta(c,f,x,2.86)-.075,3.55,2.746,2.964,mint);
    block(c.b,f,x-.175,x+.175,-.097,.477,2.68,3.038,tone(mint,.68));
  }
  address(c,f,door,3.115,'12',.205);
  board(c,f,3.2,1.67,.056,.86);
  c.detail(b=>{
    for(let j=0;j<=13;j++)block(b,f,.197+j*.684,.225+j*.684,3.357,3.446,.069,3.077,zinc);
    for(const x of [1.175,8.206])block(b,f,x-.302,x+.302,3.296,3.409,1.315,1.62,white);
  });
  strip(c,f,-.6,10.47,-.04,8.71,'#aaa194',.112);
  for(const h of [.43,.86])beam(c.b,f.point(.25,eave+h,-.18),f.point(f.length-.22,eave+h,-.18),.034,.03,metal);
  for(let x=.25;x<f.length;x+=2.22)beam(c.b,f.point(x,eave,-.18),f.point(x,eave+.86,-.18),.038,.036,metal);
}

// Дверь у южного угла, жёлоб и два подпольных люка во дворе (E2, I01).
function backDoor(c,f) {
  const u=1.56,grade=delta(c,f,u,.55);
  const steel=paint('#686867'),stripe=paint('#e1d9c0');
  entry(c,f,u,grade+.155,1.358,2.127,'#666966',.044,false);
  for(const side of [-1,1]){
    const s=u+side*.966;
    plane(c.b,f,s-.186,s+.186,grade+1.084,grade+2.075,.026,stripe);
    for(let k=0;k<4;k++){
      const y=grade+1.089+k*.183;
      c.b.quad(f.point(s-.18,y+.201,.041),f.point(s+.18,y,.041),
        f.point(s+.18,y+.087,.041),f.point(s-.18,y+.288,.041),dark);
    }
  }
  const roof=(x,d)=>f.point(x,grade+2.992-.32*d,d);
  c.b.quad(roof(.304,0),roof(2.92,0),roof(2.92,1.148),roof(.304,1.148),rust);
  beam(c.b,roof(.304,1.148),roof(2.92,1.148),.078,.124,rust);
  for(const x of [.354,2.87])beam(c.b,roof(x,1.148),f.point(x,grade+2.152,.03),.046,.049,metal);
  for(const [s,h,tint] of [[5.68,1.02,'#814a32'],[8.43,.421,'#91918b']]){
    const y=delta(c,f,s,1.14),P=(v,d)=>f.point(s+v,y+h*(1-d/1.97)+.094,d);
    block(c.stone,f,s-1.178,s+1.178,y-.152,y+.178,-.015,2.028,paint('#8a8379'));
    for(const j of [-1,1])c.b.face(P(j*1.134,.054),P(j*1.134,1.97),f.point(s+j*1.134,y+.087,.054),steel);
    c.b.quad(P(-1.152,0),P(1.152,0),P(1.152,1.99),P(-1.152,1.99),paint(tint));
    for(const j of [-1,0,1])beam(c.b,P(1.147*j,0),P(1.147*j,1.97),.062,.065,tone(tint,.71));
  }
  // Стойка с синим вытяжным двигателем за окном.
  const fan=paint('#41637e'),x=10.25;
  block(c.b,f,x-.348,x+.351,2.573,2.636,.018,.815,metal);
  block(c.b,f,x-.279,x+.278,2.636,3.109,.254,.745,fan);
  block(c.b,f,x-.177,x+.177,3.109,3.416,-.02,.498,steel);
  for(const j of [-1,1])beam(c.b,f.point(x+j*.294,2.57,.758),f.point(x+j*.294,2.195,.038),.042,.045,metal);
  for(let k=0;k<6;k++)plane(c.b,f,x-.18,x+.18,2.72+k*.049,2.737+k*.049,.751,shadow);
}
function greenRoof(c,f,item) {
  const {eave,roof}=item,slope=roof.rise/10.61;
  block(c.b,f,-.23,f.length+.23,eave-.664,eave,-.042,.178,green);
  for(const [u,d] of [[19.69,2.37],[22.12,5.57]]){
    const h=eave+slope*d+.031,t=h+.984;
    const frame={...f,point:(s,y,v=0)=>f.point(s,y,v-d)};
    plane(c.b,frame,u-1.054,u+1.054,h-.168,t,.046,metal);
    light(c,frame,u,h,.98,.83,2,5,white,.071);
    for(const j of [-1,1]){
      const x=u+j*1.054;
      c.b.face(f.point(x,t,-d),f.point(x,t+.26,-d-2.92),f.point(x,h-.16,-d),green);
    }
    c.b.quad(f.point(u-1.18,t,-d+.255),f.point(u+1.18,t,-d+.255),
      f.point(u+1.18,t+.26,-d-2.92),f.point(u-1.18,t+.26,-d-2.92),tone(green,1.21));
  }
  for(const [u,d] of [[1.6,7.2],[11.1,3.33],[16.9,5.65],[39.3,8.19]]){
    const [x,y,z]=f.point(u,eave+d*slope,-d);
    shell(c.b,x,z,y-.312,y+1.117,.138,.137,metal,8);
    shell(c.b,x,z,y+1.115,y+1.19,.209,.207,zinc,8);
    disc(c.b,x,z,y+1.191,.207,zinc,8);
  }
  for(const x of [4.06,27.705,46.2])drain(c,f,x,delta(c,f,x),eave-.29);
}
function gym(c,item) {
  const [north,east,south,west]=walls(c,item);
  hallFacade(c,east,item.eave);
  greenRoof(c,west,item);
  backDoor(c,west);
  // Северную часть западного фасада закрывает примыкающий переход.
  for(let k=0;k<2;k++)for(let j=k?0:1;j<16;j++){
    const u=1.66+3.106*j;
    if(k===0&&u>28.6&&u<37.7)continue;
    schoolLight(c,west,u,1.242+k*3.6,1.833,1.756,k*16+j);
  }
  for(const f of [north,south]){
    for(const u of [6.79,10.52,14.22])schoolLight(c,f,u,1.327,1.825,1.69,2);
    for(const u of [5.57,15.45])plane(c.b,f,u-.28,u+.28,item.eave+.37,item.eave+1.58,.03,dark);
    light(c,f,f.length/2,item.eave+2.167,1.056,1.427,2,1,metal,.066);
  }
  strip(c,west,-.73,27.231,-.043,3.57,'#8f8980',.106);
  walk(c,rel(west,1.52,1.28),[318.1,1882.85],2.6,'#999387',.118);
}

// Мастерские. На G02-yun12h хорошо различаются пять высоких пролётов
// и три верхних окна-ленты, под каждым из которых два узких окна.
function workshop(c,item) {
  const [back,,f,end]=walls(c,item);
  const {eave,roof}=item;
  for(const wall of [back,f,end]){
    const count=wall===end?4:10;
    for(let i=0;i<count;i++){
      const a=i*wall.length/count,b=(i+1)*wall.length/count;
      for(let k=0;k<3;k++){
        const y=4.184+k*.864;
        surface(c.stone,wall,a+.02,b-.02,y,y+.839,.022,
          tone('#a89885',.92+.054*((i+2*k)%4)),1.27,1.15);
      }
    }
    for(const u of [2.75,wall.length-3.12])drain(c,wall,u,.31,eave);
  }
  for(let i=0;i<3;i++){
    const u=7.79+6.86*i;
    curtain(c,f,u-2.672,u+2.672,3.036,4.235,4,1,77+i,paint('#d5d1c3'));
    for(const s of [-1,1])light(c,f,u+s*1.766,.73,1.256,1.748,1,4*i,white,.018,true);
  }
  for(let k=0;k<5;k++){
    const u=28.075+6.08*k;
    curtain(c,f,u-2.507,u+2.507,.516,4.52,4,3,19*k,paint('#e2dfd5'));
  }
  for(let k=0;k<6;k++)curtain(c,back,2.4+8.371*k,6.91+8.371*k,2.97,4.78,4,2,96+k,zinc);
  for(const x of [4.1,10.4,16.8])curtain(c,end,x-2.28,x+2.28,2.84,4.83,4,2,33,zinc);
  entry(c,end,22.624,.186,2.935,2.782,'#815745',.033,false);
  const pipe=paint('#939390');
  for(const f0 of [end,f]){
    const u=f0===end?7.36:3.445,h=f0===end?1.07:1.85;
    block(c.b,f0,u-.129,u+.129,h,eave-.34,.088,.384,pipe);
    block(c.b,f0,u-.17,u+.17,eave-.622,eave-.311,-.19,.41,pipe);
    for(let i=h+.4;i<eave-.35;i+=1.513)block(c.b,f0,u-.172,u+.172,i,i+.057,.01,.407,metal);
  }
  // Низкие слуховые окна в скате и коньковая планка.
  for(const u of [32.72,54.93]){
    const y=eave+roof.rise*.288,d=3.78,w=1.177;
    const mid=f.point(u,y+.846,-d);
    c.b.face(f.point(u-w,y-.094,-d),f.point(u+w,y-.094,-d),mid,metal);
    for(const j of [-1,1])c.b.quad(mid,f.point(u+j*w,y-.054,-d),f.point(u+j*w,y+.551,-d-5.17),
      f.point(u,y+.939,-d-5.17),paint(roof.color));
    for(let i=0;i<3;i++)plane(c.b,f,u-.625+i*.153,u+.625-i*.153,y+.054+.143*i,y+.125+.143*i,-d+.031,shadow);
  }
  // Узкая насыпь из песка и щебня перед мастерской (I01-h300, G02).
  const start=rel(f,25.6,6.6),stop=rel(f,45.3,6.2),fg=wallFrame(start,stop,0);
  c.collision.insert([[[2,-1.57],[18,-1.57],[18,1.57],[2,1.57]].map(([u,d])=>rel(fg,u,d))]);
  const top=(x,d,h)=>{const [u,v]=rel(fg,x,d);return [u,c.at(u,v)+h,v];};
  for(let i=0;i<18;i++){
    const edge=k=>top(k*1.1,.13*Math.sin(k*2),.31+Math.sin(Math.PI*k/18)*1.53+.084*Math.cos(k*7));
    for(const s of [-1,1]){
      const toe=k=>top(k*1.1,s*(.31+2.229*Math.sin(Math.PI*k/18)),.047);
      c.sand.quad(toe(i),toe(i+1),edge(i+1),edge(i),tone(i>8?'#998678':'#bfaa88',.88+.084*(i%4)));
    }
  }
}

// Типография. Полосы окон, цветные вставки и понижение со стороны проезда
// по панорамам YA01, YT1, G02-yun8 и ортофото. Детали погрузки и заднего
// фасада условные. Из надписей на входе оставлен достоверный адрес.
function printingHouse(c,item) {
  const [north,east,south,west]=walls(c,item);
  const blue=paint('#36669e'),base=paint('#a0afba'),sand=paint('#dac59d');
  const {eave}=item;
  const u=east.length*.815;
  for(const f of [east,north]){
    const bays=Math.ceil(f.length/1.16);
    for(let i=0;i<bays;i++){
      const x=i*f.length/bays,b=(i+1)*f.length/bays;
      const upper=f===east?3.93:7.42;
      plane(c.b,f,x+.009,b-.009,.412,upper,.038,tone(base,.95+.03*((i*7)%4)));
      plane(c.b,f,x,x+.018,.412,upper,.031,metal);
    }
    block(c.b,f,-.026,f.length+.026,3.874,4.024,-.01,.213,zinc);
    block(c.b,f,0,f.length,.336,.455,-.03,.094,metal);
  }
  for(const [f,count] of [[north,4],[east,13],[south,5],[west,11]]){
    const step=(f.length-2.29)/count;
    for(let j=0;j<count;j++){
      const x=1.145+(j+.5)*step;
      if(f===east&&x>u-3.89&&x<u+4.83)continue;
      for(let k=0;k<2;k++){
        if(!k&&(f===north||f===west&&Math.abs(x-38.342)<3.09))continue;
        const d=f===north||f===east&&!k ? .048 : .007,y=1.108+3.671*k;
        const w=f===east?2.247:1.82;
        light(c,f,x,y,w,1.714,f===east?3:2,11*j+5*k,white,d,true);
        if(f===west&&k===0&&delta(c,f,x)<-.236){
          plane(c.b,f,x-.402,x+.402,-.063,.238,.03,dark);
          for(let a=0;a<4;a++)plane(c.b,f,x-.388,x+.388,-.029+a*.057,a*.057,.051,metal);
        }
      }
    }
    for(const x of [.541,f.length-.563])drain(c,f,x,delta(c,f,x),eave+.059);
  }
  block(c.b,east,u-2.611,u+2.332,.281,8.696,-.014,.202,sand);
  block(c.b,east,u+2.318,u+3.615,.087,8.723,-.02,.254,blue);
  for(let i=1;i<10;i++)plane(c.b,east,u-2.609,u+2.324,.278+i*.834,.295+i*.834,.214,tone(sand,.72));
  curtain(c,east,u-1.694,u+1.587,4.081,6.813,4,2,19,white,.241);
  const deck=entry(c,east,u,delta(c,east,u,2.48)+.428,1.957,2.272,'#365477',.232,false,true,true);
  porch(c,east,u,deck,3.573,.087,1.87);
  for(const x of [u-2.244,u+1.953]){
    block(c.b,east,x-.08,x+.08,delta(c,east,x,1.811)-.092,3.598,1.724,1.887,blue);
    block(c.b,east,x-.108,x+.108,.052,3.51,.142,.473,blue);
  }
  block(c.b,east,u-2.683,u+2.506,3.475,3.603,.085,2.563,white);
  block(c.b,east,u-2.702,u+2.525,3.592,3.81,.066,2.597,blue);
  address(c,east,u+2.966,2.553,'8',.339);
  board(c,east,u+1.536,1.735,.247);
  strip(c,east,u-3.117,u+3.273,.17,4.498,'#a8a494',.11);
  walk(c,rel(east,u,4.13),[374.18,1953.5],2.961,'#a4a294',.102);
  walk(c,rel(east,u,4.14),rel(east,1.5,4.13),1.896,'#aea997',.105);
  walk(c,rel(east,1.5,4.13),[365.4,1923.9],1.875,'#aca697',.105);
  // Плитная площадка к уже нанесённой стоянке 224479963.
  const v=38.342;
  strip(c,west,v-3.881,v+3.34,-.027,4.985,'#9b9488',.108);
  walk(c,rel(west,v,4.572),[325.61,1933.94],3.15,'#a59a87',.109,'sand');
  entry(c,west,v,delta(c,west,v,1)+.287,3.683,3.103,'#706a5b',.063,false);
  block(c.b,west,v-2.493,v+2.487,3.565,3.786,-.014,2.148,metal);
  for(const j of [-1,1])beam(c.b,west.point(v+j*2.21,2.958,.02),west.point(v+j*2.21,3.594,2.037),.073,.071,zinc);
  for(const [s,d] of [[5.81,7.68],[20.228,14.3],[34.26,3.24]]){
    block(c.stone,east,s-.625,s+.625,eave-.075,eave+1.142,-d-1.019,-d,paint('#bbb3a3'));
    block(c.b,east,s-.716,s+.716,eave+1.135,eave+1.214,-d-1.122,-d+.104,zinc);
    plane(c.b,east,s-.43,s+.43,eave+.721,eave+.991,.019-d,shadow);
  }
  // Складская зона к северу от парковки (вид от будки на G01).
  const lot=wallFrame([298.2,1911.7],[327.7,1904.2],0);
  strip(c,lot,.018,lot.length,-14.1,-.011,'#9c9283',.069,'sand');
  for(const [x,d,cols,rows] of [[5,-2.6,5,2],[13.41,-2.6,7,2],[23.81,-8.4,3,1],[8.25,-9.2,3,1]]){
    const centre=d-.529*(rows-1);
    barrier(c,rel(lot,x-.6,centre),rel(lot,x+(cols-1)*1.34+.6,centre),1.058*(rows-1)+.92);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=x+1.34*i,v=d-1.058*j,y=delta(c,lot,u,v)+.087;
      const h=(i+2*j)%3===1 ? .833 : 1.33;
      block(c.b,lot,u-.6,u+.6,y-.11,y+.098,v-.46,v+.46,paint('#8b714c'));
      block(c.stone,lot,u-.575,u+.575,y+.1,y+h,v-.42,v+.42,tone('#bcb3a0',.76+.068*((i+3*j)%5)));
      for(const sign of [-1,1])block(c.b,lot,u+sign*.34-.022,u+sign*.34+.022,y+.073,y+h+.011,v-.43,v+.43,zinc);
    }
  }
}

// Стадион. Воротам на I07-h000 соответствует вытоптанная ось на Google,
// а не полоса гимнастических снарядов непосредственно у учебного корпуса.
function goal(c,f,u,side) {
  const span=3.36,top=c.at(...rel(f,u,0))+2.29;
  const p=(v,d,y)=>f.point(u+d*side,y,v),whitewash=paint('#e9e8df');
  for(const sign of [-1,1]){
    const v=sign*span;
    const shoe=d=>p(v,d,c.at(...rel(f,u+side*d,v))+.096);
    beam(c.b,shoe(0),p(v,0,top),.111,.109,whitewash);
    beam(c.b,shoe(1.71),p(v,.561,top-.059),.078,.077,zinc);
    beam(c.b,p(v,.561,top-.059),p(v,0,top),.078,.077,whitewash);
    beam(c.b,shoe(0),shoe(1.71),.088,.079,zinc);
  }
  beam(c.b,p(-span,0,top),p(span,0,top),.123,.109,whitewash);
  strip(c,f,u-.899,u+.895,-3.06,3.06,'#ab9969',.116,'sand');
}
function hurdles(c,f) {
  const [u0,u1,d0,d1]=layout.stadium.bars, pipe=paint('#70a6a4');
  strip(c,f,u0-.61,u1+.81,d0-.54,d1+.32,'#b1a07e',.103,'sand');
  const bent=(a,b,w=.049)=>beam(c.b,a,b,w,w,pipe);
  for(let k=0;k<=3;k++){
    const d=d0+(d1-d0)*k/3;
    barrier(c,rel(f,u0,d),rel(f,u1,d),.076);
  }
  // Сетка из низких П-образных рам с поперечинами.
  for(let j=0;j<=7;j++){
    const u=u0+(u1-u0)*j/7;
    for(let k=0;k<=3;k++){
      const d=d0+(d1-d0)*k/3, y=delta(c,f,u,d)+1.102;
      bent(f.point(u,y-1.08,d),f.point(u,y-.086,d));
      if(k===0||k===3)bent(f.point(u,y-.086,d),f.point(u,y,d+(k===0?.093:-.093)));
      if(k<3){const q=d+(d1-d0)/3;bent(f.point(u,y,d+(k===0?.093:0)),f.point(u,delta(c,f,u,q)+1.102,q-(k===2?.093:0)));}
      if(j<7){
        const t=u+(u1-u0)/7;
        bent(f.point(u,y-.035,d),f.point(t,delta(c,f,t,d)+1.067,d));
      }
    }
  }
  // Стенка с дощатым щитом и лесенкой за низкой рамой.
  const s=23.238,base=delta(c,f,s,11.5);
  barrier(c,rel(f,s,10.251),rel(f,s,13.037));
  for(let j=0;j<9;j++)block(c.b,f,s-.049,s+.055,base+.19+.17*j,base+.352+.17*j,10.31,12.98,tone('#7f7259',.8+.096*(j%4)));
  for(const d of [10.255,13.028]){
    bent(f.point(s,base+.049,d),f.point(s,base+1.85,d),.093);
    bent(f.point(s-1.09,delta(c,f,s-1.09,d)+.073,d),f.point(s,base+1.649,d),.068);
    for(let k=0;k<5;k++){
      const u=s+2.2*k;
      bent(f.point(u,delta(c,f,u,d)+.056,d),f.point(u,base+1.85,d),.077);
      if(k>0)bent(f.point(u-2.2,base+1.85,d),f.point(u,base+1.85,d),.067);
    }
  }
  for(let k=0;k<=20;k++)bent(f.point(s+.44*k,base+1.85,10.255),f.point(s+.44*k,base+1.85,13.028),.055);
  for(let k=0;k<6;k++)bent(f.point(s+8.8,base+.304+k*.258,10.25),f.point(s+8.8,base+.304+k*.258,13.03));
}
function stadium(c) {
  const f=wallFrame(academy.outline[0],academy.outline[1],0);
  const {track,field,goals}=layout.stadium,[start,stop,inner,outer]=track;
  strip(c,f,start,stop,inner,outer,'#767267',.083);
  for(let k=0;k<=3;k++){
    const d=inner+.243+k*(outer-inner-.486)/3;
    for(let i=0;i<31;i++){
      const u=start+.234+i*(stop-start-.468)/31;
      if((19*i+5*k)%26===4)continue;
      strip(c,f,u,u+(stop-start-.468)/31-(i%3===1?.092:0),d-.036,d+.036,
        (i+3*k)%5?'#d1cdbd':'#a7a18f',.107);
    }
  }
  for(const x of [start+1.01,stop-1.02,1.558])strip(c,f,x,x+.091,inner+.231,outer-.231,'#bab8a8',.112);
  walk(c,rel(f,-6,7.932),rel(f,61.1,7.932),.497,'#9d8f6c',.069,'sand');
  hurdles(c,f);
  const fill=paint('#839254');
  drapePolygon(c.sand,c.at,field,fill,.063,4);
  const axis=wallFrame(...goals,0);
  const {length}=axis;
  strip(c,axis,-.875,length+1.12,-3.37,3.28,'#999153',.084,'sand');
  strip(c,axis,.04,length-.05,-.685,.716,'#a19765',.101,'sand');
  goal(c,axis,0,-1);
  goal(c,axis,length,1);
  for(let i=0;i<field.length;i++)walk(c,field[i],field[(i+1)%field.length],2.738,'#9a9080',.132,'sand');
  walk(c,[251.588,1756.7],[260.23,1803.4],2.048,'#a2967f',.089,'sand');
  walk(c,[260.23,1803.4],[267.31,1823.812],1.615,'#9f917e',.084,'sand');
  walk(c,[267.31,1823.812],[236.25,1832.57],1.434,'#ae9e81',.078,'sand');
  walk(c,[267.31,1823.812],[290.8,1817.522],1.316,'#ae9e81',.073,'sand');
  walk(c,[328.5,1746.3],[337.19,1777.19],2.08,'#a2967b',.091,'sand');
  walk(c,[337.19,1777.19],[327.9,1791.29],2.624,'#a99c81',.083,'sand');
  walk(c,[327.9,1791.29],[334.014,1822.746],2.122,'#aba295',.076);
  walk(c,[327.9,1791.29],rel(f,stop-.058,outer-1.539),2.341,'#978e78',.094,'sand');
  pad(c,[[320.299,1793.4],[329.32,1789.84],[335.69,1808.8],[317.1,1815.318],[314.987,1807.701],[324.54,1804.62]],'#a99f8d',.074);
}

// Лёгкое ограждение с разрывами у обоих въездов. Стойки и оба пояса
// заканчиваются до кромки проезда. Ряд у поля на бетонных столбиках.
function rail(c,p,q,concrete=false) {
  barrier(c,p,q,.094);
  const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2.72),ink=paint('#405749');
  const pt=(i,h)=>{const [x,z]=mix(p,q,i/n);return [x,c.at(x,z)+h,z];};
  for(let i=0;i<=n;i++){
    const w=concrete ? .132 : .064;
    beam(c.b,pt(i,-.115),pt(i,concrete?1.24:.893),w,w,concrete?paint('#c9c4b5'):ink);
    if(i===n)continue;
    for(const h of concrete?[.153,.548,.945]:[.217,.804])beam(c.b,pt(i,h),pt(i+1,h),.043,.039,ink);
  }
}
// Изогнутый кронштейн и бетонный столб у дорожки (J03, I01, I08).
function lamp(c,x,z,dir) {
  const y=c.at(x,z),p=(s,h)=>[x+s*Math.cos(dir),y+h,z+s*Math.sin(dir)];
  shell(c.b,x,z,y-.191,y+5.875,.143,.092,paint('#8a8175'),7);
  beam(c.b,p(0,5.54),p(0,6.41),.072,.071,metal);
  for(let i=0;i<8;i++){
    const arc=k=>p(1.765*(1-Math.cos(k*Math.PI/16)),6.384+1.689*Math.sin(k*Math.PI/16));
    beam(c.b,arc(i),arc(i+1),.062,.06,metal);
  }
  beam(c.b,p(1.692,8.054),p(2.34,8.071),.254,.14,metal);
  beam(c.b,p(1.785,7.983),p(2.268,7.993),.206,.116,trim);
  for(const h of [5.17,5.626])shell(c.b,x,z,y+h,y+h+.096,.119,.118,metal,7);
  return p(0,5.59);
}
function wire(c,a,b) {
  const p=t=>{const u=mix(a,b,t);u[1]-=t*(1-t)*1.93;return u;};
  for(let i=0;i<12;i++)beam(c.b,p(i/12),p((i+1)/12),.021,.019,shadow);
}
function transformer(c) {
  const ring=[[280.26,1901.28],[283.71,1900.36],[284.88,1904.76],[281.44,1905.68]];
  const {base}=levels(c.at,ring),fs=frames(ring,base),blue=paint('#1d3655');
  c.collision.insert([ring]);
  for(const [i,f] of fs.entries()){
    surface(c.brick,f,0,f.length,-.6,3.38,0,'#c6c1b4');
    const mid=f.length/2;
    if(i===1||i===3)entry(c,f,mid,delta(c,f,mid,.41)+.143,1.928,2.055,'#243b58',.012,false);
    const u=i===2?3.154:mid;
    plane(c.b,f,u-.876,u+.876,2.425,3.129,.031,blue);
    c.detail(b=>{for(let j=0;j<7;j++)block(b,f,u-.862,u+.862,2.441+j*.096,2.484+j*.096,.034,.086,tone(blue,1.4));});
    block(c.b,f,-.255,f.length+.255,3.383,3.582,-.12,.355,metal);
  }
  flat(c,ring,base,3.402,'#666762',dark,.143);
  pad(c,[[278.35,1901.09],[282.9,1896.91],[285.03,1906.83],[279.37,1908.711]],'#9e947e',.077,'sand');
  walk(c,[280.4,1900.62],[278.91,1893.28],2.55,'#9c907e',.083,'sand');
  rail(c,[285.43,1905.83],[293.67,1921.87],true);
}
// Фототочки I08-h060/120. Два ржавых плоских бокса у берёз
// и охристые двускатные гаражи по другую сторону прохода.
function workshopLane(c) {
  const f=wallFrame([236.25,1832.57],[267.31,1823.812],0);
  for(const [x,d,front,body,roof] of [
    [-6.98,2.11,0,'#904d32'],[-.96,2.11,2,'#9c6941'],
    [7.19,-5.31,0,'#b5894f','#805341'],[8.16,-8.83,2,'#b38b48','#905345']
  ]){
    const ring=[[x,d],[x,d+3.38],[x+5.91,d+3.38],[x+5.91,d]].map(t=>rel(f,...t));
    c.collision.insert([ring]);
    const base=c.at(...mix(ring[front],ring[front+1],.5)),fs=frames(ring,base);
    for(const side of fs){
      const n=side.length>4?4:3;
      for(let i=0;i<n;i++)surface(c.stone,side,i*side.length/n,(i+1)*side.length/n,-.517,2.367,0,tone(body,.94+.042*(i%3)));
      for(let i=1;i<n;i++){
        const u=i*side.length/n;
        plane(c.b,side,u-.015,u+.015,-.358,2.37,.026,tone(body,.687));
      }
      plane(c.b,side,0,side.length,1.38,1.404,.021,tone(body,.736));
    }
    const face=fs[front];
    gate(c,face,face.length/2,.078,2.811,2.082,paint(body),false,2);
    if(roof)gable(c,ring,base,2.347,.747,roof,body,1,0,.146);
    else flat(c,ring,base,2.362,'#847663','#605447',.081);
    strip(c,face,.019,face.length-.016,.038,1.483,'#95856e',.063,'sand');
  }
  for(const [x,d] of [[5.288,-1.884],[10.72,2.063],[12.57,2.786],[20.748,1.877],[-3.04,6.86]]){
    bush(c,rel(f,x,d),1.17,1.362+.447*Math.cos(x*2),'#627743');
  }
}
function grounds(c) {
  pad(c,layout.gravel,'#918479',.083,'sand');
  walk(c,[246.26,1898.1],[236.21,1863.385],2.867,'#958b75',.091,'sand');
  walk(c,[236.21,1863.385],[230.303,1841.27],2.843,'#9c927d',.089,'sand');
  walk(c,[230.303,1841.27],[238.024,1832.097],2.61,'#a6987f',.086,'sand');
  const [,f,s]=frames(sites['pu9-b'].outline,0);
  walk(c,rel(f,10.215,7.818),rel(f,48.855,8.235),1.464,'#ac9f8c',.094,'sand');
  walk(c,rel(f,48.855,8.235),[350.71,1874.19],1.705,'#a99a84',.095,'sand');
  rail(c,rel(s,-6.91,2.146),rel(s,20.04,2.146));
  rail(c,rel(s,-9.65,2.146),rel(s,-13.11,2.146));
  rail(c,rel(f,13.07,10.65),rel(f,49.74,10.65));
  rail(c,[246.0,1716.42],[245.7,1750.18],true);
  rail(c,[245.7,1750.18],[256.92,1804.1],true);
  const lights=[lamp(c,321.495,1879.17,1.2),lamp(c,...rel(f,44.33,6.778),-.309),
    lamp(c,...rel(f,19.98,6.98),-.309),lamp(c,335.354,1813.561,1.345),lamp(c,261.286,1824.128,-1.695),lamp(c,269.494,1891.718,.136),lamp(c,...rel(s,-4.59,2.392),-.17)];
  for(const [i,j] of [[0,6],[6,1],[1,2],[2,3]])wire(c,lights[i],lights[j]);
  for(let k=0;k<11;k++)bush(c,rel(f,12.046+k*3.289,11.895+.518*Math.sin(k)),1.29+.197*(k%4),1.628+.324*(k%5),'#62783d');
  for(const x of [1.836,3.52,10.931,13.06,16.421])bush(c,rel(s,x,1.495),.97,1.103+.861*Math.cos(x)**2,'#62763d');
  for(const [x,z,r,h] of [[262.37,1816.372,1.859,3.194],[263.795,1812.885,1.28,2.571],[272.53,1824.84,1.46,2.007],
    [343.651,1907.688,2.174,2.441],[348.536,1905.166,1.89,2.062],[354.82,1900.05,2.14,2.486],
    [283.982,1895.17,1.42,2.527],[289,1894.278,1.99,2.245],[303.91,1891.732,1.964,1.89],
    [360.272,1910.16,1.886,2.432],[352.364,1881.33,2.193,2.081]])bush(c,[x,z],r,h,'#5e793d');
  transformer(c);
  workshopLane(c);
}

export function collegeMesh(group,at,{Triangles,polygon,collision,details,texture}) {
  const signs=new THREE.Group();
  signs.name='Юности · стекло входов';
  group.add(signs);
  const c={at,collision,polygon,signs,detail:draw=>details.add([306,0,1842],draw)};
  const {street,loose}=texture?roadFinishes(texture):{};
  const materials={b:worksMaterial,brick:concreteFinish(false,true),stone:concreteFinish(true),panes:newtownMaterial(),
    asphalt:street??worksMaterial,sand:loose??worksMaterial};
  for(const key in materials)c[key]=new Triangles();
  c.paving=c.asphalt;
  classrooms(c,academy);
  gym(c,sites['pu9-b']);
  workshop(c,sites['pu9-c']);
  links(c);
  printingHouse(c,press);
  stadium(c);
  grounds(c);
  for(const [key,mat] of Object.entries(materials)){
    if(!c[key].position.length)continue;
    yardFinish(c[key],key);
    const mesh=c[key].mesh(mat);
    mesh.name='Юности, 8 и 12 · '+key;
    mesh.castShadow=['b','brick','stone'].includes(key);
    group.add(mesh);
  }
}
