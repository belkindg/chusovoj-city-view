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
export const floorAt=q=>17.38+.79*limit((-q-6.32)/26.87);
export const squareSection={
  bounds:[1818,98,2114,351],spacing:1.25,
  gradeGround(x,z,y){
    const [s,q]=local(x,z);
    // The outer edge of the paved terrace must fall back to the surveyed
    // railway bed before a 3 m ground triangle reaches either running rail.
    // West of the hall a short spur ends closer to the square.
    const shoulderQ=10.15+6.36*ease((s+89)/9);
    if(s<=-105||s>=183||q<=-62||q>=shoulderQ)return;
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
      base=Math.min(base,cap-.31);
    }
    return {distance:0,weight,y:y+(base-y)*weight};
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
  spot('Чусовская · перрон','Железнодорожный вокзал со стороны путей',-18.7,24.2,107,11,53),
  spot('Вокзал с Матросова','Остановка и лестница на площадь',-.5,-42.1,216,0,45),
  spot('Переход к вокзалу','Выход с верхней улицы',24.94,-46.53,216,4,52),
  spot('Привокзальная площадь','Вид с западного въезда',-40,-13.4,151,6,54),
  spot('Матросова, 24','Службы железной дороги рядом с вокзалом',82,-4.75,99,9,53)
];
export const stationNotes=[
  ['station-hall','Вокзал Чусовская',-28.68,48.1,-1,16.5,15.5,'Привокзальная, 1. Часы на башенке над залом, зелёная кровля, арочные окна и два фасада с разными надписями.'],
  ['gallery','Крытый переход',21.52,28.4,-39.5,-1.4,9.87,'С улицы Матросова можно войти в галерею. Внизу проходит Привокзальная улица.'],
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
      if(s<21.68||s>28.33||q< -39.62||q> -1.41)return false;
      return q< -33 || (Number.isFinite(feet)?feet>floorAt(q)-2.19:q< -26.2);
    },
    heightAt:(x,z)=>floorAt(local(x,z)[1])
  };
  const stairs={
    lift:0,
    contains(x,z){
      if(x<1940||x>1961||z<196||z>220)return false;
      const [s,q]=local(x,z);
      if(q< -39.64||q> -24.93)return false;
      return q< -32.53?Math.abs(s+.55)<=1.67: q< -30.51?s>=-5.82&&s<=5.49:
        Math.abs(s+4.39)<1.49||Math.abs(s-4.06)<1.49;
    },
    heightAt(x,z){
      const q=local(x,z)[1];
      if(q< -32.53)return halfLanding+(stairTop-halfLanding)*limit((-q-32.53)/7.01);
      return halfLanding+(stairLow-halfLanding)*limit((q+30.51)/5.5);
    }
  };
  return {paths:[deck,stairs],allowed(x,z,feet){
    if(x<1942||z<205||x>1989||z>256||!Number.isFinite(feet))return true;
    const [s,q]=local(x,z);
    if(s<19.71||s>30.11||q< -39.62||q> -1.49)return true;
    if(q<=-33.01){
      return s<20.33||s>29.53||s>23.21&&s<26.78;
    }
    if(feet<=floorAt(q)-2.19)return true;
    return s>22.12&&s<27.82;
  }};
}

