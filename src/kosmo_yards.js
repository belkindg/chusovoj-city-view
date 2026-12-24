import {doorAxes12} from './kosmo_12.js';
import {wallFrame,block} from './architecture.js';
import {paint} from './newtown_forms.js';
import {frontAxes3} from './kosmo_3.js';

// Координаты от стены в сторону двора. Угол проезда и отступ от дома
// привязаны к двум концам линии street 3,5 м (Космонавтов, 12) и
// street 3,8 м (Космонавтов, 7). Магистраль остаётся за откосом.
function system(x,z,c,s){
  return {
    point:(u,d)=>[x+c*u+s*d,z+s*u-c*d],
    local:(a,b)=>[(a-x)*c+(b-z)*s,(a-x)*s-(b-z)*c]
  };
}
const twelve=system(-153.5003,1505.0997,.97168170,-.23629360);
const seven=system(-863.9,1839.2,.39823521,-.91728334);
const four=system(-435.7001,1599.1998,.33851629,.94096053);
const lane12=u=>26.91-.0872*u;
const westStep={u:12.827,inner:29.271,outer:34.681,width:1.818,count:15};
const lane7=u=>15.337-.1464*u;
const fade=a=>a<=0?1:a>=1?0:1-a*a*(3-2*a);

function bank(axis,extent,profile){
  const [a,b,h]=extent,pts=[axis.point(a,0),axis.point(b,0),axis.point(a,h),axis.point(b,h)];
  const xs=pts.map(v=>v[0]),zs=pts.map(v=>v[1]);
  return {
    bounds:[Math.min(...xs)-1,Math.min(...zs)-1,Math.max(...xs)+1,Math.max(...zs)+1],
    spacing:1,
    gradeGround(x,z,y){
      const [u,d]=axis.local(x,z);
      if(u<a||u>b||d<.13||d>h)return;
      const [value,falloff]=profile(u,d);
      const weight=fade(Math.max((1.66-d)/1.53,falloff));
      if(!weight)return;
      return {distance:0,weight,y:y+(value-y)*weight};
    }
  };
}
export const kosmoGrades=[
  // На № 12 парковка у двери остаётся на террасе, перепад переносится
  // на газон за проездом. Восточный въезд плавно уходит к своему углу.
  bank(twelve,[1,141,37],(u,d)=>[
    35.948-.031*d-.0021*u,
    Math.max((11.2-u)/10.2,(u-112)/29,(d-lane12(Math.max(14.7,u))-2.13)/9.18)
  ]),
  // Отсечь наклон поперёк витрин № 7, оставить скат к водоотводу.
  bank(seven,[-5,53,23],(u,d)=>[
    19.552+.0034*u+.023*Math.max(0,u-33)-.037*d,
    Math.max((7-u)/12,(u-39)/14,(d-Math.min(14.25,lane7(u)+1.92))/7.48)
  ])
];

function paving(data,axis){
  // Для трапеций поперёк уклона порядок точек тот же, что у прочих
  // дворов. Соседние покрытия встречаются кромками.
  function strip(kind,sections){
    const xy=[],ix=[];
    for(const [k,[a,b]] of sections.entries()){
      xy.push(...axis.point(...a),...axis.point(...b));
      if(k){
        const j=2*k;
        ix.push(j-2,j-1,j+1,j-2,j+1,j);
      }
    }
    data.patches.push([kind,xy,ix]);
  }
  const quad=(kind,l,r,lo,hi)=>strip(kind,[
    [[l,lo],[r,lo]],[[l,hi],[r,hi]]
  ]);
  const group=(kind,u,d,angle,index)=>data.groups.push([kind,...axis.point(u,d),angle,index]);
  return {strip,quad,group};
}
function twelveCourt(data){
  const {strip,quad,group}=paving(data,twelve);
  // Сход у западного конца тротуара, Яндекс от 57.805566,58.279181.
  const {u,width,inner,outer}=westStep;
  strip('walk',[[[19.971,24.432],[20.113,26.064]],[[17.987,24.756],[18.873,26.264]],
    [[u-width/2,28.124],[u+width/2,28.124]],[[u-width/2,inner],[u+width/2,inner]]]);
  quad('landing',u-width/2,u+width/2,outer,35.073);
  // Прежняя одиночная линия выводила к глухому месту левее витрины.
  data.patches=data.patches.filter(([k,p])=>!(k==='path'&&p[0]===-149.17&&p[1]===1482.83));
  data.rim=data.rim.filter(p=>!(p[0]===-142.06&&p[1]===1476.36));
  const mouths=[20.24,25.23,51.58,59.72,74.6,88.54,101.21,117.84];
  for(const [i,x] of doorAxes12.entries()){
    const u=mouths[i],edge=lane12(u);
    quad('landing',x-1.293,x+1.293,.012,2.693);
    strip('walk',[[x,2.693],[x,6.2],[u,i===2?13.24:edge-5.6],[u,edge-1.715]]
      .map(([a,d])=>[[a-.799,d],[a+.799,d]]));
    if(i===0||i===3||i===5||i===7){
      quad('pad',x-5.021,x-1.523,1.095,2.555);
      group('bench',x-3.177,1.622,-13.67,i%4);
    }
  }
  // Карманы в пределах стоянки, читаемой на ортофото. Разрывы точно
  // напротив пешеходных подходов. Постоянных мест конкретных машин
  // на снимке нет, оставляем несколько ячеек свободными.
  for(const [l,r,spots]of [[62,72.3,[64.2,69.2]],[77.3,85.8,[79.2,83.966]],
    [91,99.3,[92.86,97.741]],[104.7,114.8,[106.32,110.009,113.323]],
    [120.8,128.6,[122.55,126.1]]]){
    strip('bay',[[[l,lane12(l)-7.31],[r,lane12(r)-7.31]],[[l,lane12(l)-1.717],[r,lane12(r)-1.717]]]);
    data.rows.push(['edge',twelve.point(l,lane12(l)-7.31),twelve.point(r,lane12(r)-7.31),1]);
    for(const u of spots)group('car',u,lane12(u)-4.57,u%3<1?77.4:-102.9,Math.round(u*2)%12);
  }
  group('car',40.31,18.71,79.821,2);
  group('car',47.73,17.97,-98.121,7);
  group('frame',67.68,9.376,-13.67,2);
  // Кусты у самой кромки прежней схемы теперь стоят у въездов.
  // Смещаем их в газон и оставляем открытым проход от двери.
  for(const tree of data.trees){
    const [u,d]=twelve.local(tree[0],tree[1]);
    if(u<18||u>123||d<11.62||d>17.3||tree[3]!==6)continue;
    const a=doorAxes12.some(x=>Math.abs(u-x)<2.4)?u-4.06:u;
    [tree[0],tree[1]]=twelve.point(a,4.127);
  }
}
function shops(data){
  const {strip,quad,group}=paving(data,seven);
  quad('walk',.094,44.48,.019,2.896);
  strip('bay',[[[.094,2.896],[14.61,2.896]],[[.094,11.221],[14.61,lane7(14.61)-1.828]]]);
  strip('bay',[[[14.61,2.896],[44.48,2.896]],[[14.61,lane7(14.61)-1.828],[44.48,lane7(44.48)-1.828]]]);
  for(const [u,d,a,k] of [[4.41,6.34,24.64,6],[12.68,6.87,20.11,0],[27.63,6.267,22.14,9],[35.114,5.659,204.33,4]])
    group('car',u,d,a,k);
  // У низкой жёлтой пристройки № 4 асфальт под площадкой крыльца и
  // узкая тропа по свободному от деревьев участку к улице.
  const front=paving(data,four);
  front.quad('landing',2.679,6.011,.905,3.968);
  front.strip('path',[[[3.686,3.968],[4.974,3.968]],[[3.686,5.288],[4.974,5.288]],
    [[-2.892,6.712],[-2.786,8.083]],[[-20.004,7.076],[-20.009,8.486]],
    [[-30.418,7.769],[-30.418,9.099]],[[-35.467,7.834],[-35.467,9.272]]]);
}
export function kosmoSteps(cellAt){
  // Горизонтальные плиты разной высоты подгоняем к фактическому
  // откосу. Верх обеих площадок поднят на 89 мм, как у yardGround.
  const {u,width,inner,outer,count}=westStep;
  const cell=cellAt(...twelve.point(u,inner));
  const point=(x,d)=>twelve.point(u-width/2+x,d);
  const run=(outer-inner)/count,span=width;
  for(let k=0;k<count;k++){
    const d=inner+k*run,frame=wallFrame(point(0,d),point(span,d),0);
    const y=Math.max(...[0,width/2,width].flatMap(x=>
      [d,d+run].map(h=>cell.at(...point(x,h)))))+.089;
    block(cell.b,frame,0,span,y-.292,y,0,run,paint(k%3?'#a8a397':'#a09e95'));
    block(cell.b,frame,0,span,y-.038,y+.001,run-.039,run+.004,paint('#c4c0b4'));
    cell.collision?.flight?.(frame,0,span,run,.27,y,0,1);
  }
}
function newBlocks(data){
  const faces=[system(-1000.4,2092,.379935346,-.925013045),system(-960.2,2108.3,.379935346,-.925013045)];
  // У дома № 3 прежние 4 подхода заходили в простенки между окнами.
  // Оставляем боковые цветники, лавку и дорогу между двумя домами.
  data.patches=data.patches.filter(([type,p])=>{
    if(!['landing','walk','path','apron'].includes(type))return true;
    const [x,d]=faces[0].local(p[0],p[1]);
    if(x<4||x>89||d<-.084||d>12.11)return true;
    return type==='path'&&Math.abs(p[0]+974.78)>.084;
  });
  data.rim=data.rim.filter(p=>!(p[0]===-974.62&&p[1]===2015.92));
  for(const [j,frame]of faces.entries()){
    const {quad}=paving(data,frame);
    const [a,b]=frontAxes3.map(t=>t*92.64734);
    for(const u of [a,b]){
      quad('landing',u-1.28,u+1.28,.017,3.035);
      quad('walk',u-.878,u+.878,3.035,j?7.28+.008*u:12.196-.0487*u);
      if(j)quad('pad',u+1.28,u+3.851,1.145,2.694);
    }
    for(const [l,r]of [[1.231,a-1.28],[a+1.28,b-1.28],[b+1.28,91.42]])
      quad('apron',l,r,.009,.747);
  }
}
export function alignKosmoYards(data){
  newBlocks(data);
  twelveCourt(data);
  shops(data);
}
