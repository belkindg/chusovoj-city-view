// Уличные стороны по панорамам июля 2013 г. Высота, материалы, цоколь
// и фактические отметки входов берутся из общей модели дома и рельефа.
import { block, plane } from './architecture.js';
import { paint, tone, surface } from './newtown_forms.js';
import { light } from './old_windows.js';
import { entrance } from './old_entries.js';

const stone=paint('#a7a294'),iron=paint('#4a4d4c'),dark=paint('#37362f');
const lime=paint('#e2dfd4'),brick=paint('#a06147');
const blue=paint('#315c87'),wine=paint('#933b33');

function opening(c,s,f,x,y,w,h,index,depth=0){
  light(c,s,f,x,y,w,h,index,true,false,depth);
}

// Совхозная, 6. Две светлые лестничные клетки, между ними по два
// трёхстворчатых окна в ряду. Козырёк есть только у западного входа.
function twoEntries(c,s,f){
  const L=f.length;
  for(const [j,t] of [.087,.204,.438,.556,.80,.913].entries()){
    const width=(j===1||j===4)?1.23:2.23;
    for(let row=0;row<2;row++)opening(c,s,f,L*t,1.33+row*s.pitch,width,1.45,j+row*6);
  }
  for(const east of [true,false]){
    const u=east?s.doorU:L*.324;
    const left=u-2.07,right=u+2.07;
    if(!east)entrance(c,{...s,doorU:u},f);
    plane(c.plaster,f,left,right,s.cap,s.top,.014,lime);
    const glass=east?paint('#4c565c'):paint('#384e56');
    block(c.b,f,left-.07,right+.07,s.top-.16,s.top-.048,.02,.42,tone(s.roof,.85));
    plane(c.b,f,u-1.32,u+1.32,3.07,s.top-.43,.033,stone);
    plane(c.b,f,u-1.21,u+1.21,3.16,s.top-.53,.052,glass);
    c.detail(b=>{
      const col=east?lime:iron;
      for(const x of [u-.43,u+.43])plane(b,f,x-.036,x+.036,3.17,4.78,.079,col);
      for(const h of [4.66,5.18])plane(b,f,u-1.21,u+1.21,h,h+.063,.085,col);
      for(const x of [left,right])plane(b,f,x-.06,x+.06,s.cap,s.top-.08,.026,stone);
      if(east)return;
      [lime,blue,wine].forEach((t,j)=>{
        const x=u-1.23+j*.82;
        b.quad(f.point(x,2.96,.055),f.point(x+.82,2.96,.055),
          f.point(x+.82,2.62,1.19),f.point(x,2.62,1.19),t);
        plane(b,f,x,x+.82,2.54,2.65,1.19,t);
      });
    });
  }
}

// 2-я Кордонская, 7. Две пары окон на торце и плоское покрытие.
// Вход находится за углом. Вентканалы выступают из кладки парапета.
function silicate(c,s,f,front){
  const L=f.length,band=tone(s.house,.81);
  for(const y of [s.pitch,s.top-.13]){
    block(c.b,f,0,L,y-.075,y+.08,-.03,.093,band);
  }
  if(!front)return false;
  for(const [j,t] of [.295,.668].entries()){
    const x=t*L;
    for(let row=0;row<2;row++){
      const y=1.04+row*s.pitch;
      opening(c,s,f,x,y,1.69,1.55,2*j+row);
      block(c.b,f,x-1.12,x+1.12,y+1.66,y+1.85,.012,.084,band);
    }
    for(const a of [x-1.08,x+1.08])plane(c.b,f,a-.037,a+.037,s.cap,s.top-.18,.032,band);
  }
  block(c.brick,f,L*.39,L*.65,s.top-.08,s.top+1.16,-7.21,-4.29,band);
  block(c.b,f,L*.375,L*.665,s.top+1.14,s.top+1.25,-7.33,-4.16,iron);
  plane(c.b,f,L*.46,L*.56,s.top+.28,s.top+.84,-4.24,dark);
  for(const [x,z] of [[.85,-.84],[L-.95,-1.06],[.91,-8.68],[L-1.04,-8.74]]){
    block(c.brick,f,x-.24,x+.24,s.top-.07,s.top+1.02,z-.27,z+.27,s.house);
    block(c.b,f,x-.29,x+.29,s.top+1.02,s.top+1.12,z-.32,z+.32,iron);
  }
  return true;
}

// 2-я Кордонская. Верхний сруб опирается на нижний блочный этаж.
// Над гаражом вдоль торца устроена открытая веранда.
function logUpper(c,s,f,i){
  const L=f.length;
  if(s.role==='G'&&i===s.front){
    const rail=paint('#785037'),pale=paint('#b49b79');
    const depth=Math.min(2.91,L-.2);
    block(c.b,f,0,L,3.04,3.21,-depth,.017,rail);
    block(c.b,f,0,L,3.21,3.97,-.15,.021,rail);
    block(c.b,f,0,L,5.73,5.86,-depth,.27,s.roof);
    for(const x of [.07,L*.5,L-.07])block(c.b,f,x-.059,x+.059,3.88,5.77,-.11,.01,pale);
    block(c.b,f,-.03,L+.03,3.96,4.04,-.19,.052,pale);
    return false;
  }
  if(s.role)return false;
  plane(c.b,f,0,L,s.pitch-.13,s.pitch+.03,.024,stone);
  if(i!==s.front)return false;
  for(const y of [s.cap+.33,1.64,2.64])plane(c.b,f,0,L,y,y+.035,.025,tone(s.house,.77));
  // The right-hand opening on the street is next to the entrance.
  for(const [j,t] of [.206,.465,.746].entries()){
    const x=t*L;
    if(Math.abs(x-s.doorU)>1.65)opening(c,s,f,x,1.02,1.18,1.28,j,.045);
    opening(c,s,f,x,4.1,1.21,1.52,j+3,.026);
  }
  return true;
}

// Ольховая, 6. Светлая кладка с высокой аркой из контрастного кирпича.
function archGable(c,s,f){
  const x=f.length*.477,r=1.19,h=s.top+.355,accent=paint('#815039');
  const edge=(a,q)=>f.point(x+q*Math.cos(a),h+q*Math.sin(a),.084);
  for(const sign of [-1,1]){
    const a=x+sign*r;
    plane(c.brick,f,a-.125,a+.125,s.cap,h,.083,accent);
  }
  for(let i=0;i<18;i++){
    const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
    c.brick.quad(edge(a,r-.126),edge(b,r-.126),edge(b,r+.126),edge(a,r+.126),accent);
  }
  for(const [j,t]of [.171,.477,.788].entries()){
    const u=f.length*t;
    opening(c,s,f,u,1.28,j===1?.86:1.51,1.91,j);
    opening(c,s,f,u,4.37,.83,1.33,j+3);
    if(j!==1)plane(c.b,f,u-.54,u+.54,.47,.79,.039,dark);
  }
  for(let j=0;j<10;j++)c.b.face(f.point(x,h,.078),edge(j*Math.PI/10,.52),edge((j+1)*Math.PI/10,.52),iron);
  plane(c.b,f,x-.54,x+.54,h-.038,h+.041,.091,s.trim);
  plane(c.b,f,x-.027,x+.027,h,h+.53,.094,s.trim);
  block(c.b,f,0,f.length,.36,.42,.013,.085,accent);
  plane(c.b,f,0,f.length,s.pitch+.716,s.pitch+.794,.062,accent);
}

// Совхозная, 8. Над входом четыре высоких пролёта остекления,
// обрамлённых светлым кирпичом. Снизу только одно узкое окно.
function glazedFloor(c,s,f){
  const L=f.length;
  const pale=paint('#dcc597'),blueGlass=[paint('#3d6174'),paint('#365871'),paint('#476f86')];
  plane(c.brick,f,.49,L-.49,s.top-.65,s.top-.25,.036,pale);
  for(let j=0;j<4;j++){
    const x=L*(.145+.235*j),r=L*.091;
    plane(c.brick,f,x-r-.1,x+r+.1,3.13,3.52,.038,pale);
    plane(c.b,f,x-r,x+r,3.51,s.top-.68,.049,s.trim);
    for(let k=0;k<3;k++){
      const a=x-r+k*r*2/3;
      plane(c.b,f,a+.044,a+r*2/3-.044,3.56,s.top-.724,.075,blueGlass[(j+k)%3]);
    }
    plane(c.b,f,x-r,x+r,4.31,4.393,.096,s.trim);
  }
  const u=L*.396;
  plane(c.brick,f,u-.74,u+.74,.883,2.78,.027,pale);
  opening(c,s,f,u,1.08,.948,1.46,6,.047);
  plane(c.b,f,L*.647,L*.953,s.cap,2.982,.024,tone(s.house,.468));
  block(c.b,f,L*.643,L*.677,s.cap,3.036,.027,.38,s.house);
  block(c.b,f,L*.644,L*.955,2.954,3.132,.027,.38,tone(s.house,.8));
}

// На крутом продольном скате красной крыши окно начинается у свеса.
// Задние кромки откосов уходят под лист, козырёк идёт в один скат.
function streetDormer(c,s,f,threshold){
  const mid=f.length*.46,l=mid-1.01,r=mid+1.01,h=s.top;
  plane(c.b,f,l,r,h+.11,h+1.46,-.081,s.house);
  plane(c.b,f,l+.29,r-.29,h+.42,h+1.24,-.067,s.trim);
  plane(c.b,f,l+.38,r-.38,h+.5,h+1.16,-.052,paint('#46555a'));
  plane(c.b,f,mid-.035,mid+.035,h+.5,h+1.17,-.039,s.trim);
  for(const x of [l,r])c.b.quad(f.point(x,h+.14,-.081),f.point(x,h+1.46,-.081),
    f.point(x,h+1.63,-1.57),f.point(x,h+.14,-1.57),tone(s.house,.81));
  c.b.quad(f.point(l-.07,h+1.47,.016),f.point(r+.07,h+1.47,.016),
    f.point(r+.07,h+1.64,-1.57),f.point(l-.07,h+1.64,-1.57),s.roof);
  plane(c.b,f,s.doorU-.49,s.doorU+.49,threshold,threshold+2.091,.127,paint('#73323c'));
  block(c.b,f,s.doorU-.36,s.doorU-.31,threshold+.94,threshold+1.13,.132,.184,lime);
}

function doubleGate(c,f,u,w,h,fill,base=.065){
  const l=u-w/2,r=u+w/2;
  plane(c.b,f,l-.078,r+.078,base-.06,h+.085,.036,iron);
  plane(c.b,f,l,r,base,h,.055,fill);
  plane(c.b,f,u-.024,u+.024,base,h,.077,iron);
  c.detail(b=>{
    const rib=tone(fill,.79);
    for(let x=l+.093;x<r;x+=.166)plane(b,f,x,x+.018,base,h,.068,rib);
    for(const x of [l,r])for(const y of [.47,h-.56])block(b,f,x-.038,x+.038,y,y+.28,.068,.116,iron);
    block(b,f,u+.063,u+.097,1.12,1.31,.067,.173,iron);
  });
}

export function sovFacade(c,s,f,i,threshold){
  const front=i===s.front;
  switch(s.id){
    case 3250:
    case 3256:
      if(!s.role&&front)surface(c.boards,f,f.length*.5,f.length-.123,s.cap,s.top,.008,
        s.id===3256?paint('#d6c4b5'):paint('#cbc4b8'),3.41,2.53);
      return false;
    case 3251:
      if(front)doubleGate(c,f,f.length*.5,3.12,2.34,paint('#d1d3d6'));
      return true;
    case 3299:return silicate(c,s,f,front);
    case 3313:
      if(s.role){
        surface(c.boards,f,0,f.length,s.cap,s.top,.009,i===4?tone(s.house,.7):paint('#6d5a4e'));
        c.detail(b=>{
          for(let x=.28;x<f.length;x+=.35)plane(b,f,x-.019,x+.019,s.cap,s.top,.015,dark);
        });
        return false;
      }
      for(let j=0;j<12;j++){
        plane(c.b,f,f.length*j/12,f.length*(j+1)/12,s.top-.405,s.top-.045,.049,j%2?wine:lime);
      }
      if(front)opening(c,s,f,f.length*.5,4.025,2.01,1.25,1);
      return true;
    case 3321:return logUpper(c,s,f,i);
    case 3386:
      if(!front)return false;
      twoEntries(c,s,f);
      return true;
    case 3389:
    case 3393:
      if(s.role||!front)return false;
      for(const t of [0,f.length-.39])plane(c.b,f,t,t+.39,s.cap,s.top,.011,lime);
      for(const [j,t]of [.307,.708].entries()){
        const x=f.length*t;
        plane(c.b,f,x-1.36,x+1.36,.831,2.628,.022,lime);
        opening(c,s,f,x,1.01,2.26,1.47,j,.031);
      }
      return true;
    case 3392:
      if(s.role==='G')s.leanRise=3.48;
      if(!front||s.role)return false;
      archGable(c,s,f);
      return true;
    case 3395:
      if(!front)return false;
      for(const [j,t] of [.394,.717].entries()){
        const x=t*f.length;
        for(const [r,y] of [1.08,4.21].entries()){
          const w=r?1.23:1.94;
          opening(c,s,f,x,y,w,r?1.29:1.55,2*j+r);
          plane(c.brick,f,x-w*.64,x+w*.64,y+(r?1.43:1.69),y+(r?1.59:1.85),.043,tone(s.house,.73));
        }
      }
      return true;
    case 3397:
      for(const [y,h]of [[3.045,.24],[5.703,.81]]){
        surface(c.brick,f,0,f.length,y,y+h,.012,brick);
      }
      if(front)plane(c.brick,f,f.length*.476,f.length*.516,3.12,5.81,.049,brick);
      return false;
    case 3403:
      if(!front)return false;
      if(s.role==='G'){
        doubleGate(c,f,f.length*.362,3.75,2.28,paint('#d8ad35'));
        opening(c,s,f,f.length*.786,1.01,.98,1.35,6);
      }else if(!s.role){
        for(const [j,t] of [.141,.251,.55,.66].entries())opening(c,s,f,t*f.length,1.52,1.28,.98,j);
      }
      return true;
    case 3414:
      if(!front)return false;
      glazedFloor(c,s,f);
      return true;
    case 3418:
      if(!front)return false;
      streetDormer(c,s,f,threshold);
      for(const [j,t]of [.105,.218,.332,.483].entries()){
        opening(c,s,f,t*f.length,j===3?1.78:1.01,1.14,j===3?.57:1.38,j);
      }
      return true;
    default:return false;
  }
}
