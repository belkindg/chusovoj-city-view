import town from './skalny_town.json';

// Локальные оси следуют конькам. u идёт вправо по главному фасаду,
// v от задней стены на улицу. Вся площадка живёт в тех же координатах.
export function site([x,z],[x1,z1]) {
  const len=Math.hypot(x1-x,z1-z), a=(x1-x)/len, b=(z1-z)/len;
  const p=(u,v)=>[x+a*u-b*v,z+b*u+a*v];
  const uv=([X,Z])=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b];
  const ring=points=>points.map(([u,v])=>p(u,v));
  const rect=(left,right,back,front)=>ring([[left,back],[right,back],[right,front],[left,front]]);
  return {x,z,a,b,p,uv,ring,rect};
}
export const club=site([9065,-7658],[9096,-7677]);
export const station=site([9574.18,-7821.18],[9590.04,-7825.73]);
export const church=site([8738.69,-7410.52],[8752.67,-7389.8]);
export const shop=site([9294.7,-7602.1],[9321,-7621.1]);
// Геометка из карточки ПермГАСПИ №194. Аллея перпендикулярна Смирнова.
export const memorial=site([9386.15,-7642.1],[9465.15,-7686.6]);
export const hallDoor=24.27, marketDoor=10.4;
const outlineClub=club.ring([[.4,4.6],[23.9,4.6],[23.9,4.1],[36.3,4.1],[36.3,24.6],
  [28.85,24.6],[28.85,26.65],[22.69,26.65],[22.69,24.76],[.4,24.76]]);
const outlineRail=station.ring([[.8,-1.05],[16.4,-1.05],[16.4,9.5],[8.65,9.5],[8.65,11.3],[.8,11.3]]);
const edited={
  club:{corners:outlineClub,floors:1,eave:3.84,height:10.24,
    confidence:'Контур и кровля по снимку, главный фасад и тамбур по фотографиям Ленина, 8.'},
  memorial:{corners:memorial.rect(-2.14,2.14,-1.45,1.41),name:'Памятник землякам, улица Смирнова',
    confidence:'По паспорту и фотографиям ПермГАСПИ, направление и размеры оценены.'},
  station:{corners:outlineRail},
  'smirnova-shop':{name:'Пятёрочка, Смирнова, 8',sign:'ПЯТЁРОЧКА'},
};
export const centerPlan=source=>edited[source.id]?{...source,...edited[source.id]}:source;
export const serviceKinds=new Set(['service','warehouse','shop','boiler']);

export const clearings=[
  club.rect(-.1,38.6,2.2,45),club.rect(19,31,41,53),
  station.rect(-.3,24.2,-5,21.8),church.rect(-3,28,-3,17),
  memorial.rect(-9.4,11.8,-6,19),shop.rect(-2.7,36,-2,33),
];
// Плоская карта домов формируется в skalny_town.js только для этажных зданий.
export const modernFootprints=[memorial.rect(-2.14,2.14,-1.45,1.41)];
export const footprints=[town.buildings.find(b=>b.id==='rail-water-tower').corners];
export function prepare(data) {
  // Перенос с парковочного места на край газона и в сторону от калитки.
  for(const lamp of data.streetLamps??[]){
    if(lamp[0]===9327.52 && lamp[1]===-7589.42) [lamp[0],lamp[1]]=shop.p(31.71,23.154);
    if(lamp[0]===8759.04 && lamp[1]===-7390.51) [lamp[0],lamp[1]]=church.p(27.94,-8.79);
  }
  // Раньше линия шла прямо через зал ожидания. Соединяем Новую с крыльцом,
  // верхнюю точку существующего спуска сохраняем для перехода на платформу.
  const path=data.roads.find(([kind,,,,,p])=>kind==='path'&&p[0]===9575.8&&p[1]===-7839);
  if(path) path[5]=[9575.8,-7839,...station.p(6.44,-3.36),...station.p(18.5,-3.36),
    ...station.p(18.5,11.6),9599.3,-7816.4,9602,-7806.4];
}
const clip=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
function terrace(frame,extent,falloff,height,spacing=1.5) {
  const [l,r,b,f]=extent, {x:x0,z:z0,a,b:d}=frame;
  const pts=frame.rect(l,r,b,f),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
  return {
    bounds:[Math.min(...xs)-falloff,Math.min(...zs)-falloff,Math.max(...xs)+falloff,Math.max(...zs)+falloff],
    spacing,
    gradeGround(x,z,y) {
      const u=(x-x0)*a+(z-z0)*d,v=(z-z0)*a-(x-x0)*d;
      const distance=Math.hypot(Math.max(0,l-u,u-r),Math.max(0,b-v,v-f));
      if(distance>=falloff)return;
      const weight=1-smooth(distance/falloff);
      return {weight,distance,y:y+(height(u,v)-y)*weight};
    }
  };
}

export function grades(ground,data) {
  greenGround(ground,data?.terrain);
  const pieces=[
    // Разноуровневый двор ДК, отмостка и спуск к Ленина.
    terrace(club,[-1.8,38.6,1.6,41.2],9.6,(u,v)=>178.97
      -Math.max(0,v-28)*.044+(u-20)*.028*clip((v-29)/10)),
    terrace(memorial,[-6.2,8,-3.8,9.1],6.3,(u,v)=>183.25-.017*Math.max(0,v-2)),
    terrace(station,[-.8,21.9,-3.4,14.2],7.5,(u,v)=>199.85-.048*Math.max(0,v-12)),
    terrace(church,[-2.5,25.9,-2.2,13.5],3.35,(u,v)=>179.34),
    terrace(shop,[-1.2,34.6,-1.45,24.6],7.3,(u,v)=>179.36-.048*Math.max(0,v-23)),
  ];
  for(const b of town.buildings){
    if(!serviceKinds.has(b.kind)||b.id==='smirnova-shop')continue;
    const F=site(...b.corners), points=b.corners.map(F.uv);
    const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
    const l=Math.min(...x),r=Math.max(...x),back=Math.min(...z),f=Math.max(...z);
    const level=ground.heightAt(...F.p((l+r)/2,(back+f)/2));
    // Соседние склады местами разделяет один метр. Уклон начинается за стеной.
    const pad=b.id.startsWith('e4-')?1.4:b.kind==='shop'?1.08:.75;
    pieces.push(terrace(F,[l-pad,r+pad,back-pad,f+pad],b.id.startsWith('e4-')?10:4.5,()=>level,1.8));
  }
  return pieces;
}

// Пятна газона встроены в сетку рельефа, без наложения плоских полигонов
// на ступени, дорожки и подошву зданий.
function greenGround(ground,terrain) {
  if(!terrain||!ground.colors)return;
  const sites=[
    [club,16,30,30,36],[church,14,4,24,29],
    [memorial,0,1,23,21],[shop,16,9,24,18],
    [station,4,11,34,28],[station,185,44,17,14],
  ];
  const layers=[{...terrain,colors:ground.colors},...ground.patches.filter(p=>!p.sub)];
  for(const [frame,u,v,rx,rz] of sites) {
    const [x,z]=frame.p(u,v),rad=Math.max(rx,rz);
    for(const layer of layers){
      const {min:[a,b],size:[w,h],step}=layer;
      const i0=Math.max(0,Math.ceil((x-rad-a)/step)),i1=Math.min(w-1,Math.floor((x+rad-a)/step));
      const j0=Math.max(0,Math.ceil((z-rad-b)/step)),j1=Math.min(h-1,Math.floor((z+rad-b)/step));
      if(i1<i0||j1<j0)continue;
      if(!layer.colors&&layer.color)layer.colors=Uint8Array.from(atob(layer.color),s=>s.charCodeAt(0));
      if(!layer.colors)continue;
      for(let j=j0;j<=j1;++j)for(let i=i0;i<=i1;++i){
        const X=a+i*step-x,Z=b+j*step-z;
        const d=Math.hypot((frame.a*X+frame.b*Z)/rx,(frame.a*Z-frame.b*X)/rz);
        if(d>=1)continue;
        const t=.933*smooth(clip((1-d)*2.915)),off=(j*w+i)*3,fill=layer.colors;
        const m=5.7*Math.cos(.38*X-.12*Z)+5.23*Math.sin(.16*X+.31*Z)+3.18*Math.sin(.539*X-.41*Z);
        for(let q=0;q<3;q++)fill[off+q]=Math.round((1-t)*fill[off+q]+t*((q===0?113:q===1?125:73)+m));
      }
    }
  }
}
