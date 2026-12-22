// Первый учебный двор и ясли у прудов. Место старой школы с интернатом
// дано по воспоминаниям учеников о шахте за оградой и ходьбе в столовую.
// Игры, ограды, окраска и дворовый инвентарь подобраны для 1960-х годов.
import { shell } from './plant.js';
import { resident,bicycle } from './peak_life_models.js';
import { tree } from './city_roza_site.js';
import { block,beam,g,xz,wallFrame,seat,strip,len,mix,paint,tone,sides,white,dark,zinc,metal } from './skalny_homes_forms.js';
import { bush,fence,gate } from './peak_homes_yards.js';

const red=paint('#b44737'),blue=paint('#3a7290'),leaf=paint('#417b61'),butter=paint('#e3b651');
const wood=paint('#b18a58'),sand=paint('#d7bb82');

function boundary(c,corners,gaps,school){
  const H=school?1.26:1.121;
  const color=school?paint('#76a093'):paint('#92b392');
  for(const [i,a]of corners.entries()){
    const b=corners[(i+1)%corners.length],L=len(a,b),here=(u)=>mix(a,b,u/L);
    let t=0;
    for(const [x,z,w]of gaps[i]||[]){
      const m=len(a,[x,z]),p=here(m-w/2),q=here(m+w/2);
      fence(c,here(t),p,H,21,true,color);
      gate(c,p,q,H,21,true);
      if(w>3){
        const u=g(c.at,p,2.712),v=g(c.at,q,2.712);
        for(const e of [p,q])beam(c.b,g(c.at,e,1.238),g(c.at,e,2.692),.131,.132,white);
        for(const h of [2.382,2.698])beam(c.b,g(c.at,p,h),g(c.at,q,h),.128,.131,leaf);
        for(let j=1;j<13;j++){
          const s=mix(u,v,j/13);beam(c.b,[s[0],s[1]-.297,s[2]],s,.038,.041,white);
        }
      }
      t=m+w/2;
    }
    fence(c,here(t),b,H,21,true,color);
  }
}

function person(c,x,z,angle,kind,k,lift=.087){
  resident(c.b,g(c.at,[x,z],lift),angle,kind,k);
}
function unit(c,x,z,heading=0,h=0){
  const a=heading*Math.PI/180;
  const f=wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],c.at(x,z)+h);
  const p=f.point,pt=(u,d)=>xz(p(u,0,d));
  const lower=(u,d,y=-.118)=>g(c.at,pt(u,d),y);
  const stop=(l,r,t,b)=>c.collision.insert([[pt(l,t),pt(r,t),pt(r,b),pt(l,b)]]);
  return {f,p,pt,lower,stop};
}
function flowerbed(c,x,z,L,a,k){
  const {pt,lower}=unit(c,x,z,a);
  strip(c,pt(-L/2,0),pt(L/2,0),1.205,'#7d5940',.079,.783);
  for(const v of sides){
    for(let i=0;i<4;i++)beam(c.b,lower(L*(i/4-.5),v*.563,.102),lower(L*((i+1)/4-.5),v*.563,.102),.123,.124,white);
    beam(c.b,lower(L*v/2,-.564,.096),lower(L*v/2,.564,.096),.107,.122,white);
  }
  for(let i=0;i<Math.round(L/.416);i++)bush(c,pt(-L/2+.278+i*.406,i%2?.139:-.147),.447+(i%4)*.042,k+i,true);
}

function volleyball(c){
  const {p,pt,lower,stop}=unit(c,9463.8,-7534.5,-3);
  strip(c,pt(-10.354,0),pt(10.354,0),11.942,'#ad875c',.072,.96);
  strip(c,pt(-9.394,0),pt(9.394,0),9.761,'#c7a573',.093,1);
  for(const d of [-4.5,4.5])strip(c,pt(-9,d),pt(9,d),.081,white,.119,.876);
  for(const u of [-9,-3,0,3,9])strip(c,pt(u,-4.5),pt(u,4.5),.081,white,.119,.88);
  for(const a of sides){
    beam(c.b,lower(0,5.149*a),p(0,2.635,5.149*a),.112,.112,blue);
    beam(c.b,lower(0,5.149*a),lower(0,5.149*a,.688),.126,.128,white);
  }
  stop(-.049,.049,-5.227,5.226);
  const tip=(d,y=0)=>p(0,2.271-.141*(1-(d/5.15)**2)-y,d);
  const cord=(a,b,w,col)=>beam(c.b,a,b,w,w,col);
  for(let j=0;j<8;j++){
    const l=10.298*(j/8-.5),r=l+1.28725;
    cord(tip(l),tip(r),.051,white);
    for(let i=1;i<6;i++)cord(tip(l,.18*i),tip(r,.18*i),.011,dark);
  }
  for(let i=1;i<56;i++)cord(tip(i*.184-5.15),tip(i*.184-5.15,.91),.012,dark);
  person(c,9458,-7534.8,76,'schoolboy',12,.11);
  person(c,9467.62,-7536.94,253,'schoolgirl',22,.11);
  person(c,9471.03,-7532.08,278,'schoolboy',6,.11);
}

function school(c){
  volleyball(c);
  // Флагшток и две клумбы со стороны крыльца.
  const a=[9442.381,-7548.38],[x,y,z]=g(c.at,a);
  shell(c.b,x,z,y-.143,y+.268,.33,.263,white,9);
  beam(c.b,[x,y+.081,z],[x,y+7.266,z],.076,.078,zinc);
  const flag=(u,v)=>[x+u,y+7.05-v+.07*Math.sin(u*3),z+.27*Math.sin(u*5.6)];
  for(let j=0;j<11;j++){
    const l=j*.177,r=l+.177;
    c.b.quad(flag(l,0),flag(r,0),flag(r,.889),flag(l,.889),tone(red,.774+j%4*.103));
  }
  flowerbed(c,9451.58,-7555.29,7.326,-3,6);
  flowerbed(c,9466.386,-7556.29,7.88,-3,7);
  flowerbed(c,9463.245,-7546.88,8.67,-3,1);
  for(const x of [9453,9460,9467]){
    const f=unit(c,x,-7543.137,-3).f;
    seat(c,f,0,0,1+(x%4));
  }
  for(const x of [9484.77,9499.194])seat(c,unit(c,x,-7530.876,176).f,0,0,3);
  // Перекладины разной высоты и низкие брусья.
  const {p,pt,lower}=unit(c,9488,-7518.35,-3);
  strip(c,pt(-5.78,0),pt(6.5,0),4.432,'#ae956d',.075,1.17);
  for(let i=0;i<4;i++){
    const t=-4.7+i*1.646,h=i===3?2.392:1.641+i*.38;
    beam(c.b,lower(t,0),p(t,h,0),.092,.084,blue);
    if(i<3)beam(c.b,p(t,h-.049,0),p(t+1.646,h-.049,0),.051,.051,zinc);
  }
  for(const v of sides){
    const d=.34*v;
    for(const t of [2.175,4.215])beam(c.b,lower(t,d),p(t,1.269,d),.094,.097,leaf);
    beam(c.b,p(1.932,1.255,d),p(4.463,1.255,d),.063,.063,wood);
  }
  bicycle(c.b,g(c.at,[9440.947,-7555.264]),121,4);
  bicycle(c.b,g(c.at,[9441.542,-7555.691]),125,1);
  person(c,9457.233,-7553.342,180,'schoolgirl',13);
  person(c,9457.515,-7551.16,353,'schoolboy',3);
  person(c,9445.761,-7547.45,58,'woman',4);
  person(c,9435.821,-7563.044,185,'schoolboy',7);
  person(c,9478.024,-7530.525,197,'schoolgirl',16);
  person(c,9493.52,-7528.267,278,'schoolboy',5);
  person(c,9492.478,-7527.757,63,'schoolgirl',4);
  for(const [i,[tx,tz,h]]of [
    [9430.71,-7555.431,7.336],[9430.61,-7572.376,6.391],[9443.21,-7577.544,7.633],
    [9457.81,-7578.425,6.225],[9470.27,-7578.051,7.814],[9487.852,-7577.391,5.743],
    [9488.547,-7562.282,6.856],[9496.134,-7553.691,8.569],[9502.863,-7554.116,6.815],
    [9446.491,-7539.051,7.256],[9457.413,-7515.878,7.041],[9465.427,-7512.429,8.649],
    [9478.23,-7513.852,7.046],[9501.763,-7520.443,8.217],[9509.521,-7516.405,6.173],
  ].entries())tree(c,[tx,tz],h*.252,h,i%3?'#668648':'#708b41');
}

function sandbox(c,x,z){
  const {pt,lower,stop}=unit(c,x,z,-6);
  strip(c,pt(-1.546,0),pt(1.546,0),2.753,sand,.147,.567);
  const y=c.at(x,z);
  for(const s of sides){
    beam(c.b,lower(-1.536,1.327*s,.164),lower(1.536,1.327*s,.164),.138,.318,red);
    beam(c.b,lower(1.478*s,-1.339,.164),lower(1.478*s,1.339,.164),.152,.325,blue);
    beam(c.b,lower(-1.532,1.321*s,.324),lower(1.532,1.321*s,.324),.257,.058,butter);
  }
  beam(c.b,[x,y,z],[x,y+2.466,z],.127,.127,white);
  const q=t=>[x+1.632*Math.cos(t),y+1.946,z+1.632*Math.sin(t)];
  for(let j=0;j<8;j++){
    const a=q(j*Math.PI/4),b=q((j+1)*Math.PI/4);
    c.b.face(a,b,[x,y+2.866,z],j%2?red:butter);
    beam(c.b,a,b,.058,.087,white);
  }
  stop(-1.58,1.58,-1.389,1.389);
}
function swing(c,x,z){
  const {p,lower,pt,f}=unit(c,x,z,-6);
  strip(c,pt(-2.182,0),pt(2.182,0),3.71,'#bc9e71',.063,1.07);
  beam(c.b,p(-1.83,2.385,0),p(1.83,2.385,0),.113,.11,blue);
  for(const s of sides){
    for(const a of sides){
      beam(c.b,lower(a*1.756,s*.763),p(a*1.723,2.385,0),.092,.099,red);
      const u=a*.736+s*.283;
      beam(c.b,p(u,2.366,0),p(u,.541,.026),.024,.029,metal);
      beam(c.b,p(u,1.186,0),p(u,.541,-.158),.021,.022,metal);
    }
    block(c.b,f,s*.736-.313,s*.736+.313,.491,.559,-.17,.192,butter);
  }
}
function slide(c,x,z){
  const {p,lower,pt,f,stop}=unit(c,x,z,-6);
  strip(c,pt(-2.724,0),pt(2.74,0),2.79,'#bc9c6d',.076,1.08);
  block(c.b,f,-1.067,.098,1.063,1.146,-.383,.382,butter);
  const end=lower(2.133,0,.214)[1]-p(0,0,0)[1];
  for(const s of sides){
    for(const a of [-.994,.014]){
      beam(c.b,lower(a,s*.34),p(a,1.724,s*.34),.064,.062,red);
    }
    beam(c.b,lower(-1.916,s*.34),p(-.974,1.078,s*.34),.069,.069,blue);
    beam(c.b,p(-1.906,.65,s*.34),p(-.947,1.719,s*.34),.048,.047,red);
    beam(c.b,p(-1.916,.11,s*.34),p(-1.906,.65,s*.34),.063,.062,red);
    beam(c.b,p(-.995,1.716,s*.34),p(.028,1.716,s*.34),.068,.065,leaf);
    beam(c.b,p(.044,1.196,s*.338),p(2.132,end+.063,s*.334),.057,.161,red);
  }
  for(let j=1;j<6;j++){
    const t=j/6,a=-1.916+.927*t;
    block(c.b,f,a-.083,a+.078,t*1.103-.062,t*1.103,-.336,.336,butter);
  }
  c.b.quad(p(.034,1.146,-.343),p(.034,1.146,.343),p(2.141,end,.343),p(2.141,end,-.343),zinc);
  block(c.b,f,2.112,2.482,end-.057,end,-.337,.337,zinc);
  stop(-1.948,2.468,-.409,.41);
}
function shelter(c,x,z){
  const {p,f,pt,lower,stop}=unit(c,x,z,-6);
  strip(c,pt(-2.761,0),pt(2.761,0),3.62,'#c2a37e',.065,.84);
  for(const side of sides){
    for(const x of [-2.482,0,2.482])beam(c.b,lower(x,side*1.519),p(x,2.284,side*1.519),.131,.124,leaf);
    c.b.quad(p(-2.81,2.195,side*1.821),p(2.81,2.195,side*1.821),p(2.81,2.712,0),p(-2.81,2.712,0),red);
    beam(c.b,p(-2.82,2.209,side*1.817),p(2.82,2.209,side*1.817),.098,.114,white);
  }
  block(c.b,f,-2.481,2.482,.354,.462,-1.54,-1.069,butter);
  block(c.b,f,-2.482,2.48,.58,1.042,-1.546,-1.492,blue);
  for(let i=0;i<21;i++){
    const s=-2.431+i*.231;
    c.b.quad(lower(s,-1.538),lower(s+.199,-1.538),p(s+.199,1.086,-1.538),p(s,1.086,-1.538),i%2?blue:white);
  }
  stop(-2.526,2.532,-1.61,-1.027);
}

function garden(c){
  sandbox(c,9426.28,-7259.82);
  swing(c,9426.18,-7253.06);
  slide(c,9427.72,-7248.95);
  shelter(c,9440.86,-7264.92);
  flowerbed(c,9425.174,-7286.21,4.024,-7,3);
  flowerbed(c,9438.81,-7287.856,5.61,-7,2);
  for(const [x,z,a]of [[9429.163,-7269.713,173],[9422.292,-7255.491,84],[9450.051,-7247.746,172]])seat(c,unit(c,x,z,a).f,0,0,1);
  for(const [j,[x,z,h]]of [
    [9449.78,-7286.371,5.3],[9454.36,-7273.19,6.391],[9459.583,-7255.587,6.482],
    [9420.751,-7266.673,5.143],[9430.457,-7241.239,5.813],[9457.12,-7242.582,5.226],
  ].entries())tree(c,[x,z],h*.233,h,j%2?'#72934f':'#5e8143');
  for(let j=0;j<13;j++)bush(c,[9432.46-j*.065,-7264.878+j*1.354],.887+(j%4)*.126,j,true);
  person(c,9429.57,-7258.006,289,'woman',18,.016);
  person(c,9428.893,-7259.572,121,'schoolgirl',20,.014);
  person(c,9443.272,-7269.766,273,'schoolboy',13);
}

export function campuses(cell,[schoolyard,nursery]){
  const a=cell(9458,-7561);
  boundary(a,schoolyard,{0:[[9435,-7581,2.239]],2:[[9511.85,-7549.89,2.071]],5:[[9428,-7545,3.787]]},true);
  school(a);
  const b=cell(9424,-7261);
  boundary(b,nursery,{0:[[9420.75,-7287.97,2.247],[9430.74,-7289.10,3.547],[9446.25,-7290.86,2.281]],3:[[9417.74,-7239.60,2.216]]},false);
  garden(b);
}
