import town from './skalny_town.json';
import { site, club, church, shop, centerPlan } from './skalny_center_plan.js';

// Местные оси повторяют линии старых кварталов. Для угловых домов
// разворачиваем главный фасад к проходящей мимо улице, сохраняя контур.
const existing=id=>town.buildings.find(b=>b.id===id);
const plot=(axis,w,d)=>({axis,w,d,ring:axis.rect(0,w,0,d)});
function original(id,w,d,reverse=false) {
  const s=site(...existing(id).corners);
  return plot(reverse?site(s.p(w,d),s.p(0,d)):s,w,d);
}
export const culture=centerPlan(existing('club')).corners;
export const dispensary=plot(site(club.p(-53,-12.4),club.p(-20,-12.4)),33,12.4);
export const library=plot(site(club.p(-44,15.4),club.p(-14,15.4)),30,12.2);
// Здание ВГСЧ узнаётся по смещённым относительно друг друга объёмам
// дежурной части и боксов. Положение в квартале Ленина оценочное.
export const rescue=plot(site(church.p(3.95,17.3),church.p(3.95,-7.1)),24.4,16.6);
rescue.ring=rescue.axis.ring([[0,0],[10.4,0],[10.4,1.36],[24.4,1.36],[24.4,16.6],[10.4,16.6],[10.4,15.1],[0,15.1]]);
export const market=plot(shop,32.45,15.46);
export const press=plot(site(shop.p(27,20.6),shop.p(31,20.6)),4,2.84);
// Небольшая дворовая кровля у западной границы торгового двора.
export const depot=plot(site(shop.p(-8.417,-8.662),shop.p(-8.417,-21.332)),12.67,7.21);
export const bakery=original('d3-13',18,12,true);
// Длина по кровле 17,4 м. После вычета свесов и двух рядов стен
// остаётся около 146 м² по внутреннему обмеру мастерской.
const roof=original('smirnova-3a',17.4,10.5,true).axis;
export const workshop=plot(site(roof.p(.44,.36),roof.p(16.96,.36)),16.52,9.78);
export const canteen=original('smirnova-7',16.04,23.62,true);
canteen.ring=canteen.axis.ring([[0,5.6],[4.8,5.6],[4.8,0],[19.86,0],[19.86,8.7],[16.04,8.7],[16.04,23.62],[0,23.62]]);
export const stores=[
  {...original('d3-10',16,10,true),label:'ПРОМТОВАРЫ',wall:'#c9b393',roof:'#68737a',dye:'#436376',apron:4.6},
  {...original('d3-18',12,12,true),label:'ХОЗТОВАРЫ',wall:'#d9d5c3',roof:'#76443a',dye:'#80533c',apron:2.58},
  {...original('d2-47',25,12),label:'ГАСТРОНОМ',wall:'#ddc29e',roof:'#885243',dye:'#963d35',apron:3.56},
  {...original('b1-05',21,8,true),label:'ПРОДУКТЫ',wall:'#af8e6a',roof:'#616563',dye:'#436d5f',apron:3.95}
];
const plots=[dispensary,library,rescue,market,press,bakery,workshop,canteen,...stores,depot];
export const footprints=[culture,...plots.map(p=>p.ring)];
export const clearings=[
  shop.rect(-9.82,28.7,-22.447,-1.805),
  club.rect(-56,-15,-15,4.5),club.rect(-48,-12,12,34.6),
  rescue.axis.rect(-1,26,-1,21.5),bakery.axis.rect(-4,22,-1,20),
  workshop.axis.rect(-1,19,-2,15),canteen.axis.rect(-1,18,0,30),
  ...stores.map(({axis,w,d,apron})=>axis.rect(-.95,w+.95,-.65,d+apron))
];

// Общий грунт. Две бывшие площадки между клубом и поперечной улицей.
// В сторону соседних дворов отметка восстанавливается до линии заборов.
function terrace({axis,w,d},height,margin) {
  const {a,b,x:X,z:Z}=axis;
  const ring=axis.rect(-1,w+1,-1,d+2),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  const bounds=[Math.min(...xs)-margin,Math.min(...zs)-margin,Math.max(...xs)+margin,Math.max(...zs)+margin];
  return {spacing:1.55,bounds,gradeGround(x,z,y) {
    const u=(x-X)*a+(z-Z)*b,v=(z-Z)*a-(x-X)*b;
    const distance=Math.hypot(Math.max(0,-1-u,u-w-1),Math.max(0,-1-v,v-d-2));
    if(distance>=margin)return;
    const t=distance/margin,weight=1-t*t*(3-2*t);
    return {distance,weight,y:y+(height-y)*weight};
  }};
}
export function grades() {
  return [terrace(dispensary,175.13,6.7),terrace(library,174.83,6.15)];
}
