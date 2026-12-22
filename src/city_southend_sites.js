// Разные стадии стройки. Коробки открыты сверху, толщину кладки,
// перегородки и разрывы видно как с улицы, так и со стороны двора.
import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone} from './newtown_forms.js';
import {point, rel, apron} from './fox_base_forms.js';
import {edge, facet, stop, path, track, sheetRoof, boards, pallet, slab, topAt, siteStairs} from './city_southend_tools.js';

const rust=paint('#764c37');
function pins(c,f,u,z,y,h){
  c.detail(b=>{
    for(const q of [-.082,.082]){
      const p=f.point(u+q,y,z),end=f.point(u+q*.63,y+h+q,z+.019);
      beam(b,p,end,.027,.027,rust);
      beam(b,end,f.point(u+q*.63+.089,y+h+q,z-.104),.026,.026,rust);
    }
    beam(b,f.point(u-.095,y+.084,z),f.point(u+.095,y+.084,z),.021,.021,rust);
  });
}

// Ижевская. На снимках сохраняется незаполненное пятно внутри
// замкнутого фундамента. Оставляем исходную ленту, без пола над ней.
export function izhevsk(c,f){
  const w=f.length,d=10.91;
  const h=topAt(c,f,0,w,-d,0)+.64;
  const walls=[edge(f,0,w,0),facet(f,[w,-.45],[w,-d+.45]),edge(f,w,0,-d),facet(f,[0,-d+.45],[0,-.45])];
  const pad=[[-2.23,-8.42],[-1.01,-12.22],[3.43,-12.57],[w+.76,-11.81],
    [w+1.48,-8.12],[w+2.57,-3.32],[w+1.33,2.03],[w-.33,3.92],[1.66,4.66],
    [-1.78,3.89],[-2.36,.4]];
  apron(c,pad.map(q=>point(f,...q)),'#948470',.064);
  path(c,f,.5,w-.5,-d+.51,-.52,'#85785f',.082);
  for(const [i,a]of walls.entries()){
    const m=a.length,n=Math.ceil(m/2.06);
    block(c.b,a,0,m,-1.02,h-.18,-.45,0,paint('#979285'));
    block(c.b,a,0,m,h-.18,h,-.46,.011,paint('#c6c4b7'));
    if(i===0){
      stop(c,a,0,1.6,-.45,.01);
      stop(c,a,2.95,m,-.45,.01);
    }else stop(c,a,0,m,-.45,.01);
    for(let j=1;j<n;j++){
      let x=m*j/n;
      plane(c.b,a,x-.017,x+.015,-.61,h,.017,paint('#736e67'));
      if((j+i)%2===0)pins(c,a,x,-.22,h,.34+.072*(i%3));
    }
  }
  for(const x of [.22,w-.22])for(const z of [-.21,-d+.21])pins(c,f,x,z,h,.57);
  track(c,f,w+3.85,-6.31,17.76,3.5,1.1);
  path(c,f,-2.71,w+.39,3.27,9.65,'#ac9e86');
  for(let i=0;i<3;i++)pallet(c,f,.38+i*1.56,5.28,3+i%2);
  boards(c,f,4.26,8.08,5.47,.98,6);
  boards(c,f,-2.14,-2.05,2.79,1.33,4);
  // Два невысоких отвала у северного края площадки.
  for(const [u,d,r,h]of [[-2.34,4.72,1.64,.94],[-2.18,7.56,1.14,.63]]){
    const p=f.point(u,h+rel(c,f,u,d),d);
    const rim=i=>{
      const a=i*Math.PI/5,w=r*(.91+.11*Math.cos(4*a));
      const x=u+w*Math.cos(a),z=d+w*Math.sin(a)*1.08;
      return f.point(x,rel(c,f,x,z)-.075,z);
    };
    for(let i=0;i<10;i++)c.b.face(p,rim(i),rim(i+1),paint(['#bf9c69','#b99766','#c49c65'][i%3]));
    stop(c,f,u-r*.68,u+r*.68,d-r*.68,d+r*.68);
  }
  // Временный дощатый переход через ленту, с двумя пологими сходнями.
  const landing=edge(f,1.6,2.95,-.5);
  c.collision.flight(landing,0,1.35,.55,.15,h+.08,0,1);
  for(let j=0;j<6;j++){
    const x=1.71+j*.226;
    beam(c.b,f.point(x,h+.05,.05),f.point(x,h+.05,-.5),.206,.072,paint('#987650'));
  }
  for(const a of [edge(f,1.6,2.95,.05),edge(f,2.95,1.6,-.5)]){
    const y=rel(c,a,.675,1.78)+.109;
    for(let j=0;j<6;j++){
      const x=.11+j*.226;
      beam(c.b,a.point(x,y,1.78),a.point(x,h+.05,0),.206,.072,paint(j%2?'#886846':'#9d7c54'));
    }
    c.collision.flight(a,0,1.35,.089,.089,h+.067,(h+.05-y)/20,20);
  }
}

const wallTint=['#c6bfae','#aaa592','#867e6b'];
function facing(c,f,x1,x2,y1,y2,material,base,shade){
  if(x2-x1<.005||y2-y1<.005)return;
  const color=paint(wallTint[material]);
  block(c.b,f,x1,x2,y1,y2,-.345,0,tone(color,shade));
  plane(c.b,f,x2,x1,y1,y2,-.35,tone(color,material===2 ? .45:.72));
  c.detail(b=>{
    const ink=tone(color,.63),pitch=material===2 ? .19:.282;
    const first=Math.floor((y1-base)/pitch);
    for(let i=first;;i++){
      const y=base+i*pitch;
      if(y>=y2-.006)break;
      if(y>y1+.004)plane(b,f,x1,x2,y-.011,y+.006,.007,ink);
      const lo=Math.max(y,y1),hi=Math.min(y+pitch,y2);
      if(hi-lo<.006)continue;
      for(let x=.307+(i%2)*.33;x<x2-.011;x+=.674){
        if(x<x1+.011)continue;
        plane(b,f,x-.009,x+.009,lo,hi,.007,ink);
      }
    }
  });
}

// Проём сквозной. В регистр препятствий попадают простенки и низ окна.
// У неровного верха сохраняются торцы и неполные последние ряды.
function masonry(c,f,y,h,holes=[],material=0,broken=false){
  let a=0;
  const lintel=paint(material===2?'#685e50':'#999587');
  function pier(l,r){
    if(r<=l)return;
    const n=broken?Math.ceil((r-l)/.53):1;
    stop(c,f,l,r,-.345,0);
    for(let j=0;j<n;j++){
      const x1=l+j*(r-l)/n,x2=l+(j+1)*(r-l)/n;
      const x=(x1+x2)*.5;
      const damage=Math.sin(x*1.62+f.length)+.53*Math.cos(x*.66)+.2*Math.cos(8*x);
      const lost=broken ? .19*Math.max(0,Math.round((damage-.46)*3.25)):0;
      const high=y+h-lost;
      facing(c,f,x1,x2,y,high,material,y,.98+.027*((j+Math.floor(r))%3));
      if(!broken)block(c.b,f,x1,x2,high-.085,high+.024,-.352,.011,lintel);
    }
  }
  for(const [u,w,sill,head]of holes){
    const l=u-w*.5,r=u+w*.5;
    pier(a,l);
    if(sill>0){
      facing(c,f,l,r,y,y+sill,material,y,.97);
      stop(c,f,l,r,-.345,0);
    }
    if(!broken||head<h-.71){
      block(c.b,f,l-.108,r+.108,y+head,y+head+.184,-.35,.018,lintel);
      facing(c,f,l,r,y+head+.184,y+h,material,y,1);
    }
    a=r;
  }
  pier(a,f.length);
}

function outer(c,f,l,r,t,d,floor,h,openings,material,broken=false){
  const front=edge(f,l,r,d);
  const sides=[front,facet(f,[r,d-.346],[r,t+.346]),edge(f,r,l,t),facet(f,[l,t+.346],[l,d-.346])];
  for(const [i,side]of sides.entries()){
    masonry(c,side,floor,h,openings[i],material,broken);
    if(!broken)for(const u of [.28,side.length-.27])pins(c,side,u,-.178,floor+h+.02,.25);
  }
  return sides;
}
const win=(u,w=1.34)=>[u,w,.92,2.23];
const door=(u,w=1.16)=>[u,w,0,2.21];

// Рябиновая, 64. По позднему виду кладка занимает почти квадрат.
// С южной стороны в тени различимы два проёма, посередине продольная стена.
export function rowan(c,f){
  const l=3.37,r=14.32,t=-10.22,d=.44;
  const y=topAt(c,f,l,r,t,d)+.26;
  const h=3.06;
  slab(c,f,l,r,t,d,y,'#aba697');
  const [front]=outer(c,f,l,r,t,d,y,h,[
    [win(1.96),win(5.13,1.6),door(8.79,1.29)],
    [win(2.67,1.81),win(7.78,1.42)],
    [win(2.45),win(7.35,1.45)],[win(2.32,1.13),win(7.77)]
  ],0);
  masonry(c,edge(f,l+.346,r-.346,-5.93),y,h-.12,[door(6.98,1.27)],0);
  siteStairs(c,front,8.79,y,1.94);
  path(c,f,8.72,15.27,d,5.99,'#ae9e81');
  track(c,f,12.28,d+1.16,12.99,3.6,.41);
  for(let i=0;i<3;i++)pallet(c,f,1.26+i*1.47,3.26,i===1?3:5);
  boards(c,f,1.63,-7.58,2.94,1.04,6);
  // За домом ряды закрытых грядок, разделённые узкими проходами.
  for(let j=0;j<4;j++){
    const x=2.42+j*3.19,a=-21.22,b=-14.17;
    path(c,f,x-.95,x+.95,a,b,'#786549');
    for(const u of [x-.896,x+.896]){
      for(let i=0;i<3;i++){
        const d0=a+(b-a)*i/3,d1=d0+(b-a)/3;
        beam(c.b,f.point(u,rel(c,f,u,d0)+.174,d0),f.point(u,rel(c,f,u,d1)+.174,d1),.1,.18,paint('#92806a'));
      }
    }
    if(j!==1){
      const e=topAt(c,f,x-.83,x+.83,a,b)+.41;
      block(c.b,f,x-.84,x+.84,-1.82,e,a,b,paint('#aeb8ad'));
      sheetRoof(c,f,x-.84,x+.84,a,b,e,.32,'#d6dbcf','#b2b7a9',1.14);
      stop(c,f,x-.84,x+.84,a,b);
    }
  }
}

// Спортивная, 43. Светлая наружная кладка, ряды плит и проём
// под лестницу. Юго-западный угол отступает от линии стены.
export function sport43(c,f){
  const w=f.length,t=-10.81,y=topAt(c,f,0,w,t,0)+.27,h=2.94;
  const q=3.58;
  slab(c,f,q,w,t,0,y);
  slab(c,f,0,q,t,-1.87,y);
  const sides=[
    [edge(f,q,w,0),[door(2.5,1.25),win(5.61),win(8.69)]],
    [facet(f,[w,-.346],[w,t+.346]),[win(2.83),win(7.46)]],
    [edge(f,w,0,t),[win(2.35),win(6.16),win(10.85)]],
    [facet(f,[0,t+.346],[0,-2.216]),[win(2.82),win(6.97)]],
    [edge(f,0,q,-1.87),[win(1.68)]],
    [facet(f,[q+.345,-1.87],[q+.345,-.346]),[]]
  ];
  for(const [e,holes]of sides)masonry(c,e,y,h,holes,1);
  masonry(c,facet(f,[8.02,-.355],[8.02,t+.35]),y,h,[door(4.77)],1);
  masonry(c,facet(f,[2.96,-2.22],[2.96,t+.35]),y,h,[door(3.32)],1);
  siteStairs(c,sides[0][0],2.5,y,1.81);
  const z=y+h+.021;
  // Плиты опираются на поперечную стену. Видны швы, пустоты на торцах
  // и разрыв у улицы, соответствующий тёмному прямоугольнику на снимке.
  for(let i=0;i<9;i++){
    const d=-.054-i*1.177;
    for(const [l,r]of [[i<2?3.76:2.74,7.83],[7.87,w-.1]]){
      if(i<2&&l>7)continue;
      block(c.b,f,l,r,z,z+.19,d-1.153,d,paint(['#bcb7ac','#aca99f','#c5bfb5'][i%3]));
      c.detail(b=>{
        for(let n=0;n<6;n++){
          const pos=d-.1-.19*n;
          block(b,f,l-.007,l+.006,z+.048,z+.131,pos-.05,pos+.055,paint('#55504a'));
        }
      });
    }
  }
  for(const a of [sides[0][0],sides[4][0]])for(const u of [.21,a.length-.21])pins(c,a,u,-.2,z+.185,.6);
  path(c,f,-2.42,6.83,.21,8.54,'#ae9f81');
  track(c,f,1.4,4.25,13.8,4.1,.98);
  boards(c,f,.81,4.22,4.25,1.19,7);
  boards(c,f,.91,5.59,3.95,1.27,4);
  pallet(c,f,3.96,3.22,3);
  pallet(c,f,3.93,4.39,5);
  for(let i=0;i<3;i++){
    const u=.53+i*.43;
    beam(c.b,f.point(u,rel(c,f,u,.85)+.06,.85),f.point(u+.25,y+h-.057,-1.835),
      .22,.064,paint(i%2?'#8b6a4d':'#a28263'));
  }
}

function debris(c,f,x,d,r,n){
  const shades=['#5f5244','#998776','#65584d','#9c9b92','#7a6253'];
  const at=(u,z,h)=>f.point(u,rel(c,f,u,z)+h,z);
  for(let i=0;i<n;i++){
    const a=i*2.399,b=i%3===0 ? .38:.76;
    const t=r*Math.sqrt((i+.35)/n),u=x+t*Math.cos(a),z=d+t*Math.sin(a);
    const y=.13+(1-t/r)*.62;
    const end=at(u+b*Math.cos(a*.3),z+b*Math.sin(a*.3),y);
    beam(c.b,at(u,z,.06),end,.19+.023*(i%6),.1+.04*(i%4),paint(shades[i%5]));
    if(i%2===0)beam(c.b,at(u-.08,z,.14),at(u-.62,z-.21*Math.sin(i),.1),.19,.214,paint(shades[(i+3)%5]));
  }
  stop(c,f,x-r*.79,x+r*.79,d-r*.77,d+r*.77);
}

// Последнее состояние на Спортивной. На раннем снимке крыша цела.
// В новом кадре видны межкомнатные стены и разборка по двум сторонам.
// Высоты остатков и проёмы оцениваются по теням и плану.
export function openHouse(c,f){
  const w=f.length,t=-13.87,l=2.59;
  const y=topAt(c,f,l,w,t,0)+.23,h=3.15;
  slab(c,f,l,w,t,0,y,'#7e7465');
  const [front]=outer(c,f,l,w,t,0,y,h,[
    [win(1.83),door(4.1,1.3),win(7.81,1.63)],
    [win(2.33),win(6.15),win(10.6)],
    [win(1.82),win(5.48),win(8.02)],
    [win(3.03),win(9.32)]
  ],2,true);
  siteStairs(c,front,4.1,y,1.85);
  masonry(c,facet(f,[7.32,-.352],[7.32,t+.348]),y,2.73,[door(3.91),door(9.13)],2,true);
  masonry(c,edge(f,l+.35,7.01,-6.37),y,2.41,[door(2.29)],2,true);
  masonry(c,edge(f,7.324,w-.35,-2.81),y,2.66,[door(3.3)],2,true);
  // Сохранившиеся балки и тёмная полоса по отбивке старого перекрытия.
  const wood=paint('#55463a');
  for(const d of [-2.76,-8.99,-12.47]){
    const end=d===-12.47?2.22:2.71;
    beam(c.b,f.point(7.11,y+2.13,d),f.point(w-.19,y+end,d+.05),.155,.189,wood);
  }
  for(const d of [-4.79,-5.16,-5.54])beam(c.b,f.point(l+.23,y+2.55,d),f.point(7.18,y+2.16,d-.2),.16,.158,wood);
  c.detail(b=>{
    for(let i=0;i<17;i++){
      const u=.15+i*.59;
      if((u>1.1&&u<2.58)||(u>3.33&&u<4.84)||(u>6.85&&u<8.84))continue;
      for(let j=0;j<3;j++){
        if((i*17+j*3)%7>2)continue;
        const v=y+.57+j*.38+(i%3)*.19;
        plane(b,front,u,u+.31,v,v+.177,.011,paint(['#7e7768','#827b70','#776b60'][(j+i)%3]));
      }
    }
  });
  const top=y+2.18;
  block(c.b,f,0,l,-1.9,top,t+.62,-.05,paint('#8d8375'));
  stop(c,f,0,l,t+.62,-.05);
  const p=f.point;
  c.b.quad(p(-.15,top,t+.43),p(-.15,top,.11),p(l,top+.43,.11),p(l,top+.43,t+.43),paint('#aab1ad'));
  for(const z of [t+.62,-.05])c.b.face(p(0,top,z),p(l,top,z),p(l,top+.43,z),paint('#716557'));
  for(const z of [t+.43,.11])beam(c.b,p(-.15,top,z),p(l,top+.43,z),.09,.098,paint('#6f716a'));
  c.detail(b=>{
    for(let z=t+.71;z<0;z+=.77)beam(b,p(-.15,top,z),p(l,top+.43,z),.024,.029,paint('#6a726f'));
  });
  for(const [u,d,a,b]of [[4.49,-8.64,6.28,-6.54],[5.23,-8.7,4.4,-12.87],[10.1,-10.42,10.9,-5.45]]){
    beam(c.b,p(u,y+.118,d),p(a,y+.24,b),.21,.2,paint('#594c40'));
  }
  path(c,f,-.83,w+.58,.11,4.62,'#91836c');
  path(c,f,-.83,w+.58,t-4.45,t-.26,'#8b7e67');
  track(c,f,6.72,1.01,10.78,3.36,-.12);
  debris(c,f,2.13,2.44,1.79,23);
  debris(c,f,10.48,2.13,1.27,16);
  debris(c,f,5.45,-16.29,1.85,28);
  debris(c,f,10.63,-16.44,1.51,21);
  for(const x of [2.66,3.03,3.33,3.79]){
    beam(c.b,p(x,rel(c,f,x,2.68)+.1,2.68),p(x+.54,y+1.67,.19),.151,.098,paint('#896e55'));
  }
  for(let j=0;j<5;j++)path(c,f,-3.11,10.8,-29.33+j*1.77,-28.04+j*1.77,'#736246');
}
