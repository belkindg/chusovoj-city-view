// Station coordinates in metres. s runs along the station towards Matrosova 24,
// q runs towards the railway, with the main doorway at the origin.
const A=Math.atan2(14.47,19.65),sn=Math.cos(A),cs=-Math.sin(A);
export const azimuth=90+A*180/Math.PI;
export const plan=(s,q)=>[1933.17+s*sn+q*cs,234.14-s*cs+q*sn];
export const local=(x,z)=>[(x-1933.17)*sn-(z-234.14)*cs,(x-1933.17)*cs+(z-234.14)*sn];
const limit=t=>Math.max(0,Math.min(1,t));
const ease=t=>(t=limit(t),t*t*(3-2*t));
export const roadQ=s=>-43.69+(s<0?s*(-.011):s*.01665);
export const squareHeight=12.33;
export const platformTop=12.058;
// Координаты настила для перехода с боковой платформы на островную.
// Середина попадает на точку профиля пути 1304933439 у западного торца.
export const crossingS=-34.652,crossingQ=21.763;
export const trackAt=s=>11.047+(s-crossingS)*(s<crossingS?.01514:.01301);
export const boardingProfile=[[-218,11.59],[-186,11.55],[-163,11.32],[-131,10.78],
  [-107,10.43],[-99,10.46],[-82,10.851],[-66,11.144],[-50,11.446],[-34.652,11.616],
  [-19,11.817],[-10.67,11.928],[-2.671,platformTop],[26,platformTop],[48,11.948],
  [78,11.653],[97,11.553],[118,11.55],[141,11.69],[167,11.89],[171,11.95]];
export function platformLevel(s,q){
  const prof=boardingProfile;
  let i=1;
  while(i<prof.length-1&&s>prof[i][0])i++;
  const [a,h]=prof[i-1],[b,k]=prof[i];
  // Береговая кромка подходит к дверям на прежней высоте, а наружная
  // кромка следует продольному профилю рельсов. На островке обе низкие.
  const rail=h+(k-h)*limit((s-a)/(b-a));
  const step=ease((s+91)/32)*ease((168-s)/22);
  const terrace=rail+(platformTop-rail)*step*(1-ease((q-15.63)/5.74));
  const dip=ease((4.5-Math.abs(s-crossingS))/3.32)*ease((q-15.5)/4.14)*(1-ease((q-23.56)/2.31));
  return terrace+(trackAt(s)+.298-terrace)*dip;
}
// Геометрия ступеней и высота шага используют одни и те же отметки.
// У площади марш идёт поперёк фасада, у путей спуски направлены вдоль него.
export const entrance=squareHeight+.22, apron=squareHeight+.197;
export const frontDoor=entrance+.591, rearDoor=platformTop+.519;
export const frontStep=(frontDoor-apron)/4,rearStep=(rearDoor-platformTop)/3;
export const rampLevel=s=>frontDoor+(apron-frontDoor)*limit((-s-5.48)/9.97);
export function stationEntryHeight(s,q){
  if(q>=16.82&&q<=18.374&&Math.abs(s)<2.54){
    return rearDoor-rearStep*Math.max(0,1+Math.floor((Math.abs(s)-1.86)/.34));
  }
  if(s>=-15.45&&s< -5.48&&q>=-2.34&&q<=-.54)return rampLevel(s);
  if(q<=0&&q> -3.36&&Math.abs(s)<=5.48){
    return frontDoor-frontStep*Math.max(0,1+Math.floor((-q-2.34)/.34));
  }
  const surface=stationPaverLevel(s,q);
  if(surface!==undefined)return surface;
  if(s>=-47&&s<=56&&q>=-24.92&&q<=0)
    return squareHeight+.101+Math.min(0,s+18)*.009+3.304*ease((s-52)/44);
}
export function stationPaverLevel(s,q){
  if(s>=-28.73&&s<=16&&q>=-5.54&&q<=3.59)return apron+Math.min(0,s+18)*.009;
  if(s>=-38.8&&s<=-28.73&&q>=-5.54&&q<=11.33){
    const outer=apron+(s+18)*.009;
    return outer+(platformTop-outer)*ease((q-2.79)/8.21);
  }
  if(s>=48.11&&s<=53&&q>=-3.42&&q<=13.01){
    return apron+(platformTop-apron)*ease((q-2.79)/9.94);
  }
  if(s>16&&s<48.11&&q>=-3.42&&q<=-1.46)return apron;
}
// С западной стороны у перрона заканчивается тупиковый путь 230167156.
// Его профиль выше первого пути местами на метр. Для края балластной
// призмы используем те же опорные точки, что и у рельсов.
export const sidingProfile=[
  [-225,13.84,11.53],[-219.383,13.604,11.686],[-211.426,13.269,11.908],
  [-202.941,12.911,12.094],[-195.512,12.628,12.29],[-187.553,12.323,12.346],
  [-179.591,12.227,12.39],[-173.433,12.17,12.446],[-163.664,12.154,12.375],
  [-156.192,12.141,12.166],[-131.81,12.203,11.489],[-123.846,12.222,11.343],
  [-115.882,12.243,11.233],[-107.919,12.263,11.159],[-99.955,12.284,11.138],
  [-91.991,12.304,11.143]
];
export function sidingEdge(s){
  let i=1;
  while(i<sidingProfile.length-1&&s>sidingProfile[i][0])i++;
  const [a,q,h]=sidingProfile[i-1],[d,k,y]=sidingProfile[i],t=limit((s-a)/(d-a));
  const center=q+(k-q)*t;
  return {center,face:Math.max(center+2.187,13.852-(s+85.004)*.01276),top:h+(y-h)*t+.028};
}
export function keepStreetLight([x,z]){
  if(x<1880||x>2002||z<166||z>267)return true;
  const [s,q]=local(x,z);
  return s< -47||s>53||q< -21||q> -4;
}
export const stationMasks=[
  // The original uphill path and its kerbs ran through both stair flights.
  [plan(-6.65,-39.1),plan(6.6,-39.1),plan(6.6,-24.17),plan(-6.65,-24.17)],
  [plan(-47.825,-21.6),plan(54,-21.6),plan(54,1.5),plan(-47.825,1.5)]
];
export const upper=s=>17.87+.0084*s;
export const stairTop=18.03,halfLanding=15.21,stairLow=12.52;
export const stairEntry=q=>stairTop-.092*limit((-q-39.52)/.79);
export const floorAt=q=>17.38+.79*limit((-q-6.32)/26.87);
// Стенки верхнего тротуара видны и от остановки, и снизу, с площади.
// Промежуток между ними занимает павильон входа в галерею.
export const upperWalks=[
  [[1.14,-35.67],[7.41,-34.38],[7.49,-35.67],[14.62,-35.67],[14.7,-33.56],[20.43,-33.56]],
  [[29.45,-33.56],[33.41,-33.56],[33.48,-35.58],[37.11,-35.58],[37.21,-37.48],[39.6,-38.23]]
];
export const upperWalkLevel=s=>s<20.43?stairTop+.14*limit((s-1.14)/19.29):18.17+.119*limit((s-29.45)/10.15);
function onUpperWalk(s,q){
  if(q<roadQ(s)+3.531)return false;
  for(const edge of upperWalks){
    for(let i=1;i<edge.length;i++){
      const [a,b]=edge[i-1],[c,d]=edge[i];
      if(s>=a&&s<=c)return q<=b+(d-b)*(s-a)/(c-a);
    }
  }
  return false;
}
export const squareSection={
  bounds:[1736,98,2114,354],spacing:1.25,
  gradeGround(x,z,y){
    const [s,q]=local(x,z);
    // The outer edge of the paved terrace must fall back to the surveyed
    // railway bed before a 3 m ground triangle reaches either running rail.
    // West of the hall a short spur ends closer to the square.
    const shoulderQ=10.15+6.36*ease((s+89)/9);
    if(s<=-225||s>=183||q<=-62||q>=20.27)return;
    // В существующей сетке с шагом 3 м диагональ ячейки пересекает
    // линию откоса. Делаем выемку под перроном и основанием тупика.
    if(s< -70&&q>6.3){
      const back=s< -87?13.801-(s+85.004)*.01276:11.944;
      const weight=ease((s+225)/5.6)*ease((-s-70)/6.13)*ease((q-back+4.971)/2.519)*ease((20.27-q)/2.22);
      const ceiling=platformLevel(s,q)-.414;
      if(weight>0&&y>ceiling)return {distance:0,weight,y:y+(ceiling-y)*weight};
    }
    if(s<=-105)return;
    // Не дать треугольникам склона между тыльной стеной и путями
    // выступать между плитками перрона даже у торцов здания.
    const edge=platformLevel(s,q)-.222;
    const cut=ease((q-10.32)/3.53)*ease((20.27-q)/2.6)*ease((s+105)/14)*ease((176-s)/8);
    if(q>=shoulderQ)return cut&&y>edge?{distance:0,weight:cut,y:y+(edge-y)*cut}:undefined;
    const weight=ease((s+105)/21)*ease((183-s)/13)*ease((q+62)/14)*ease((shoulderQ-q)/3.37);
    const sq=squareHeight+Math.min(0,s+18)*.009+3.304*ease((s-52)/44)+.087*ease((s-107)/29);
    const level=upper(s),t=limit((-q-25.35)/13.58);
    let base=sq+(level-sq)*t;
    // East of the station the terrace retreats behind the service garages.
    // The previous transition ran diagonally through their foundations.
    const shoulder=3.27-6.8*ease((s-130)/19);
    base+=(platformTop-.305-base)*ease((q-shoulder)/7.27);
    if(s>-6.8&&s<6.5&&q>-40&&q<-25.3){
      const cap=q<-32.53?halfLanding+(stairTop-halfLanding)*limit((-q-32.53)/7.01):halfLanding+(stairLow-halfLanding)*limit((q+30.51)/5.5);
      base=Math.min(base,cap-.31+.124*ease((-q-37.09)/1.14));
      if(q> -31.42&&s> -3.223&&s<2.911)
        base=Math.min(base,12.328+.621*ease((-q-25.11)/4.49));
    }
    const top=y+(base-y)*weight;
    return {distance:0,weight:Math.max(weight,cut),y:top+Math.min(0,edge-top)*cut};
  }
};

export const passengerIds=new Set(['229820625','229820625-exit-1','229820624','229820621','229819412','229820620','1030856718']);
const spot=(title,subtitle,s,q,heading,pitch,fov)=>{
  const [x,z]=plan(s,q);
  return {title,subtitle,x:+x.toFixed(2),z:+z.toFixed(2),heading,pitch,fov};
};
export const stationViews=[
  spot('Вокзал Чусовская','Привокзальная, 1 · со стороны площади',2.4,-22.6,222,9,53),
  spot('Привокзальная улица','Под крытым переходом',49,-12.6,313,6,53),
  spot('Чусовская · перрон','Вокзал и часы с островной платформы',-12.3,24.58,97.1,12,62),
  spot('Вокзал с Матросова','Вид с верхнего марша лестницы',-.551,-38.31,215.5,.5,47),
  spot('Переход к вокзалу','Выход с верхней улицы',24.94,-46.53,216,4,52),
  spot('Привокзальная площадь','Вид с западного въезда',-40,-13.4,151,6,54),
  spot('Матросова, 24','Службы железной дороги рядом с вокзалом',82,-4.75,99,9,53)
];
export const stationNotes=[
  ['station-hall','Вокзал Чусовская',-28.68,48.1,-1,16.5,15.5,'Привокзальная, 1. На площади видна башенка с часами, над входом с перрона — надпись «Чусовская» и часы на кронштейне.'],
  ['gallery','Крытый переход',21.52,28.4,-39.5,-1.4,9.87,'С улицы Матросова можно войти в галерею. Внизу проходит Привокзальная улица, наверху путь ведёт к дверям зала ожидания.'],
  ['station-office','Железнодорожные службы',86.5,143.6,-28.7,-14.1,10.2,'Матросова, 24. Трёхэтажный корпус вдоль привокзального проезда.'],
  ['station-north','Привокзальная площадь',-43,55,-26.1,-1.3,1.6,'К площади с улицы Матросова спускается двухмаршевая лестница с двумя нижними выходами.']
].map(([id,name,l,r,f,b,top,note])=>({id,name,kind:id==='station-north'?'yard':'hall',top,bottom:id==='gallery'?3.87:0,
  shape:{poly:[plan(l,f),plan(r,f),plan(r,b),plan(l,b)]},facts:[note],basis:'Контуры OpenStreetMap, фотографии с перрона и панорамы с улиц Матросова и Привокзальной. Уровни и детали восстановлены по видимым пропорциям.'}));

// The underpass and gallery use the same plan position at different heights.
// Keep the lower street available when the walker's feet are on the square.
export function levelAccess(){
  const deck={
    lift:0,feetAware:true,
    contains(x,z,feet){
      if(x<1943||z<206||x>1988||z>254)return false;
      const [s,q]=local(x,z);
      if(q<roadQ(s)+3.532||q> -1.41)return false;
      if(q< -33.32)return s>=20.43&&s<=29.45;
      if(s<21.68||s>28.33)return false;
      return q< -33 || (Number.isFinite(feet)?feet>floorAt(q)-2.19:q< -26.2);
    },
    heightAt:(x,z)=>floorAt(local(x,z)[1])
  };
  const stairs={
    lift:0,
    contains(x,z){
      if(x<1940||x>1961||z<196||z>220)return false;
      const [s,q]=local(x,z);
      if(q< -40.31||q> -24.93)return false;
      return q< -32.53?Math.abs(s+.55)<=1.67: q< -30.51?s>=-5.82&&s<=5.49:
        Math.abs(s+4.39)<1.49||Math.abs(s-4.06)<1.49;
    },
    heightAt(x,z){
      const q=local(x,z)[1];
      if(q< -39.52)return stairEntry(q);
      if(q< -32.53)return halfLanding+(stairTop-halfLanding)*limit((-q-32.53)/7.01);
      return halfLanding+(stairLow-halfLanding)*limit((q+30.51)/5.5);
    }
  };
  const upperPath={
    lift:0,
    contains:(x,z)=>x>=1953&&x<=1990&&z>=202&&z<=232&&onUpperWalk(...local(x,z)),
    heightAt:(x,z)=>upperWalkLevel(local(x,z)[0])
  };
  const entrancePaths={
    lift:0,
    contains(x,z){
      return x>=1894&&x<=1994&&z>=185&&z<=277&&stationEntryHeight(...local(x,z))!==undefined;
    },
    heightAt:(x,z)=>stationEntryHeight(...local(x,z))
  };
  return {paths:[deck,stairs,upperPath,entrancePaths],allowed(x,z,feet){
    if(x<1942||z<205||x>1989||z>256||!Number.isFinite(feet))return true;
    const [s,q]=local(x,z);
    if(s<19.71||s>30.11||q< -39.62||q> -1.49)return true;
    if(q< -38.963)return true;
    if(q< -38.078)return s<20.083||s>29.789||s>23.438&&s<26.439;
    if(q< -33.717)return s<20.083||s>29.789||s>20.775&&s<29.103;
    if(feet<=floorAt(q)-2.19)return true;
    return s>22.12&&s<27.82&&q< -1.943;
  }};
}

