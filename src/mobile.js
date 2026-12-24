// Городские антенны. Координаты в метрах в системе сцены. У крыш указана
// отметка самой кровли в модели до установки оборудования. Высоты оценены
// по силуэтам на перекрёстных панорамах 2025 г. и по теням на ортофото.
// Публичные отметки связи использованы для поиска места. Несколько отметок
// у одного основания не означают, что там стоит несколько вышек.
import * as THREE from 'three';
import { beam, disc, shell } from './plant.js';
import { block, wallFrame } from './architecture.js';

const roofs = [
  // С севера на юг вдоль кровли гостиницы.
  {site:'50 лет ВЛКСМ, 27 · север',x:-110.58,z:1684.49,y:59.97,h:10.7,frame:true,base:.74,tip:.48,rows:3,angle:13,dishes:2},
  {site:'50 лет ВЛКСМ, 27 · середина',x:-106.83,z:1697.16,y:59.97,h:9.8,rows:2,angle:42,dishes:2,pair:true},
  {site:'50 лет ВЛКСМ, 27 · юг',x:-98.77,z:1726.25,y:59.97,h:5.25,angle:23,dishes:1,red:true},
  // Общая АТС, на плоской кровле между надстройками.
  {site:'Мира, 11',x:-25.19,z:2338.07,y:81.30,h:18.7,frame:true,base:.91,tip:.49,angle:29,rows:2,pair:true,dishes:3},
  {site:'Мира, 17 · за вывеской',x:-234.3,z:2475.1,y:80.20,h:6.75,braces:2.25,angle:14},
  {site:'Мира, 17 · запад',x:-249.72,z:2485.97,y:80.20,h:6.25,braces:2.18,angle:47,pair:true,dishes:1},
  {site:'Кирова, 20',x:1205.25,z:811.7,y:11.76,h:11.55,braces:2.56,angle:17,ladder:true},
  {site:'Лысьвенская · восточные боксы',x:1221,z:2951,y:108.95,h:7.5,braces:1.71,angle:4,red:true},
  {site:'Лысьвенская · у торца',x:1235,z:2945,y:108.71,h:10.15,braces:1.85,angle:37,pair:true,dishes:1},
  {site:'Крытый рынок',x:441,z:-505,y:14.36,h:11.85,braces:1.7,angle:10,rows:2,dishes:1},
  {site:'Ленина, 45 · Дворец культуры',x:-74,z:-1394,y:60.46,h:12.52,frame:true,base:.68,tip:.45,angle:22,rows:2,red:true,dishes:2},
  {site:'Ленина, 50',x:-42.4,z:-1642.2,y:50.66,h:12.42,braces:1.8,angle:50,rows:2},
];

import { westMasts, westRoofs, westCabinet } from './west_lines.js';
const towers = [
  ...westMasts,
  // Опоры с различимыми на панорамах или снимках сверху основаниями.
  {site:'Механическая',x:947.75,z:-88.9,h:27.7,angle:12,red:true,basket:true,pair:true,dishes:2},
  {site:'За мастерскими у парка',x:788.31,z:3314.82,h:25.4,angle:8,frame:true,base:.82,tip:.48,basket:true,pair:true,dishes:2},
  {site:'У западной кромки парка',x:730.6,z:3351.7,h:24.4,angle:36,red:true,basket:true,dishes:1},
  {site:'Молодёжная',x:-2068.45,z:-1790.3,h:25.8,angle:23,basket:true,dishes:2},
  {site:'Центральная · Лисьи Гнёзда',x:-2161.4,z:-2484.7,h:27.4,angle:41,red:true,pair:true,dishes:2},
  {site:'Кощеева',x:2578.4,z:1383.55,h:29,angle:46,frame:true,base:1.17,tip:.43,rows:2,dishes:2},
  {site:'Клубная · Лямино',x:-4606.9,z:1155.7,h:29.7,angle:32,red:true,basket:true,pair:true,dishes:2},
  // Ориентировочная реконструкция по площадкам и открытым отметкам.
  // Для них высота, окраска и тип оголовка известны лишь приблизительно.
  {site:'Космонавтов · у гаражей',x:-819.7,z:2001.8,h:29.3,angle:35,red:true,basket:true,pair:true,dishes:1},
  {site:'Сивкова · у дворового проезда',x:325.9,z:2970.4,h:23.25,angle:21,basket:true,dishes:1},
  {site:'Южная · за цехом',x:-340.6,z:-993.2,h:26.1,angle:56,red:true,pair:true,dishes:1},
  {site:'Матросова · у путей',x:1939.3,z:157.8,h:24.9,angle:9,basket:true,red:true,dishes:2},
  {site:'Вильвенская',x:-2245.6,z:-1763.6,h:28.8,angle:68,basket:true,pair:true,dishes:1},
  {site:'КамГЭС',x:2891.6,z:1951,h:32.5,angle:27,frame:true,base:1.89,tip:.63,red:true,rows:2,dishes:2},
  {site:'У Трудовой',x:-6046,z:-2303,h:29.4,angle:31,red:true,basket:true,dishes:2},
];

const steel=new THREE.Color('#858e92'), shadow=new THREE.Color('#535d62');
const dip=new THREE.Color('#b2b9b7'), frost=new THREE.Color('#e4e5df');
const white=new THREE.Color('#d5d4c9'), red=new THREE.Color('#a54238');
const panel=new THREE.Color('#e7e5d9'), stone=new THREE.Color('#9c9b93');
const lamp=new THREE.Color('#e0462c'), rubber=new THREE.Color('#323d42');
const tau=Math.PI*2,third=tau/3;

// A tree can belong to either the normal or the outer vegetation pass. Cull
// only trees at the foot of a pole, before either level of detail is prepared.
export function clearMastFeet(cells) {
  for (const [cx,cz,trees] of cells.values()) {
    for (const s of towers) {
      if(Math.abs(cx-s.x)>90 || Math.abs(cz-s.z)>90)continue;
      for(let n=trees.length-1;n>=0;n--){
        const [x,z,h]=trees[n];
        const clearance=(s.base||.62)+Math.min(3.15,.21*h+.31);
        if((x-s.x)**2+(z-s.z)**2<clearance*clearance)trees.splice(n,1);
      }
    }
  }
}

function local(c,a) {
  const dx=Math.cos(a), dz=Math.sin(a);
  return (r,y,t=0)=>[c.x+dx*r-dz*t,c.y+y,c.z+dz*r+dx*t];
}
function bar(b,p,q,w,color,h=w){beam(b,p,q,w,h,color);}
function hoop(b,c,h,r,w,tone,n=10) {
  let a=local(c,0)(r,h);
  for(let i=1;i<=n;i++){
    const q=local(c,i*tau/n)(r,h);
    bar(b,a,q,w,tone);a=q;
  }
}
function pipe(b,c,h0,h1,r0,r1,col,n=10) {
  shell(b,c.x,c.z,c.y+h0,c.y+h1,r0,r1,col,n);
}
function foot(c) {
  const {s,b,d,x,z,y}=c;
  if(s.y!=null) {
    const w=s.frame?s.base+.25:.52;
    const f=wallFrame([x,z],[x+1,z],y);
    block(b,f,-w,w,-.58,.19,-w,w,stone);
    block(d,f,-w-.04,w+.04,.19,.25,-w-.04,w+.04,shadow);
    return;
  }
  const r=(s.frame?s.base:.69)+.42;
  const floor=Array.from({length:12},(_,i)=>[x+r*Math.cos(i*tau/12),z+r*Math.sin(i*tau/12)]);
  const low=Math.min(...floor.map(([u,v])=>c.at(u,v)),y);
  const top=Math.max(...floor.map(([u,v])=>c.at(u,v)),y)+.24;
  c.collision.insert([floor]);
  shell(b,x,z,low-.33,top,r,r-.035,stone,12);
  disc(b,x,z,top,r-.035,stone,12);
  c.y=top;
  if(!s.frame){
    pipe(b,c,0,.22,.72,.72,shadow,12);
    disc(b,x,z,top+.22,.72,steel,12);
    for(let i=0;i<8;i++){
      const p=local(c,tau*i/8);
      bar(d,p(.607,.18),p(.607,.314),.083,dip);
      bar(d,p(.425,.54),p(.62,.22),.062,shadow,.11);
    }
  }
}


function ladder(c,pass) {
  const {d,s}=c, h=s.h-(s.basket?2.4:1.72);
  for(const u of [-.205,.205]){
    bar(d,pass(.38,u),pass(h,u),.042,shadow);
    for(let level=.62;level<h;level+=2.43){
      const a=pass(level,u);
      bar(d,a,[c.x,c.y+level,c.z],.035,steel);
    }
  }
  for(let t=.52;t<h;t+=.36)bar(d,pass(t,-.2),pass(t,.2),.032,dip);
}
function truss(c) {
  const {s,b,d,a}=c, H=s.h-.31;
  const count=Math.ceil(H/(s.base>1?2.12:1.48));
  const radius=h=>s.base+(s.tip-s.base)*h/H;
  const point=(i,t)=>local(c,a+i*third)(radius(t),t);
  const width=s.h>24?.118:.086;
  for(let i=0;i<3;i++){
    const p=local(c,a+i*third);
    const toe=point(i,.165);
    shell(b,toe[0],toe[2],c.y+.02,c.y+.33,.17,.17,shadow,6);
    disc(b,toe[0],toe[2],c.y+.33,.17,steel,6);
    // Continuous vertical chords. The cross bracing is intentionally lighter.
    for(let j=0;j<3;j++){
      const col=s.red?(j===1?white:red):steel;
      bar(b,point(i,H*j/3+.07),point(i,H*(j+1)/3+.07),width,col);
    }
    for(let j=0;j<count;j++){
      const h=H*j/count, k=H*(j+1)/count;
      const q=h/H, col=s.red?(q>.33&&q<.66?white:red):dip;
      bar(b,point(i,k),point(i+1,k),.067,col);
      bar(b,point(i,h+.09),point(i+1,k),.057,col);
      bar(b,point(i+1,h+.09),point(i,k),.055,col);
    }
    bar(d,p(s.base-.21,.3),p(s.tip-.14,H),.035,rubber,.062);
  }
  const core=Math.max(.26,H-(s.rows||1)*2.48-(s.dishes||0)-.5);
  pipe(b,c,core,H+.18,.105,.094,shadow,7);
  for(let i=0;i<3;i++)bar(b,point(i,core),local(c,0)(0,core+.08),.069,steel);
  ladder(c,(t,u)=>local(c,a-third/2)(radius(t)*.5+.135,t,u));
}
function pole(c) {
  const {b,d,a,s}=c, H=s.h, roof=s.y!=null;
  const low=roof?(H>9?.19:.145):.48, top=roof?.082:.211;
  const r=t=>low+(top-low)*t/H;
  const sections=roof?2:3;
  for(let i=0;i<sections;i++){
    const lo=i*H/sections,hi=(i+1)*H/sections;
    const col=s.red?(i===1&&!roof?white:red):(i%2?dip:steel);
    pipe(b,c,lo,hi,r(lo),r(hi),col,10);
    pipe(b,c,lo+.12,lo+.218,r(lo)+.054,r(lo)+.054,shadow,10);
  }
  disc(b,c.x,c.z,c.y+H,top,dip,10);
  const back=local(c,a+Math.PI);
  for(const t of [-.045,.045])
    bar(d,back(r(.15)+.025,.15,t),back(top+.027,H-.25,t),.036,rubber);
  if(!roof || s.ladder)ladder(c,(t,u)=>back(r(t)+.15,t,u));
  if(!roof){
    const q=a-Math.PI*.5, dx=-Math.sin(q), dz=Math.cos(q);
    const f=wallFrame([c.x,c.z],[c.x+dx,c.z+dz],c.y);
    for(const t of [.93,1.72]){
      pipe(d,c,t,t+.079,r(t)+.025,r(t)+.025,shadow);
      block(d,f,-.28,.28,t,t+.09,.36,.577,steel);
    }
    block(b,f,-.32,.32,.83,1.96,.526,.9,dip);
    block(d,f,-.293,.293,.87,1.93,.901,.934,white);
    block(d,f,.201,.24,1.28,1.45,.934,.98,shadow);
    for(const t of [.97,1.042,1.114])block(d,f,-.211,.1,t,t+.032,.934,.945,steel);
    bar(d,f.point(.12,.89,.63),f.point(.12,.2,.6),.065,rubber);
  }
  if(s.braces){
    for(let i=0;i<3;i++){
      const p=local(c,a+third*i), r=s.braces, point=p(r,0);
      shell(b,point[0],point[2],c.y-.49,c.y+.21,.24,.24,stone,6);
      disc(b,point[0],point[2],c.y+.21,.24,steel,6);
      bar(b,p(r,.18),p(.07,H*.67),.082,steel);
      bar(d,p(r,.18),p(.11,.18),.059,shadow);
      if(H>8)bar(d,p(r*.49,H*.35),p(.1,H*.35),.051,steel);
    }
  }
}

// Площадка с выносным ограждением под панелями. Центр оставлен под ствол.
function basket(c) {
  const {b,d,a,s}=c, h=s.h-2.59, r=s.frame?1.51:1.33;
  const color=s.red?red:shadow;
  const p=(i,R,H)=>local(c,a+i*tau/12)(R,H);
  for(let i=0;i<12;i++){
    b.quad(p(i,.18,h),p(i,r,h),p(i+1,r,h),p(i+1,.18,h),steel);
    bar(b,p(i,r,h),p(i+1,r,h),.1,color,.145);
    if(!(i%2)){
      bar(b,p(i,.1,h-1.13),p(i,r,h),.094,color);
      bar(d,p(i,r,h),p(i,r,h+1.09),.05,color);
    }
  }
  for(const t of [.56,1.06])hoop(d,c,h+t,r,.047,dip,12);
}
function dish(c,angle,h,radius,reach) {
  const {b,d}=c,p=local(c,angle);
  const at=(s,a,r)=>p(s,h+r*Math.sin(a),r*Math.cos(a));
  bar(b,p(0,h-.2),p(reach,h),.105,shadow);
  bar(d,p(.09,h-.68),p(reach-.08,h),.054,steel);
  for(let i=0;i<12;i++){
    const a=tau*i/12,q=tau*(i+1)/12;
    const l=at(reach,a,radius),r=at(reach,q,radius);
    const u=at(reach+.185,a,radius),v=at(reach+.185,q,radius);
    b.quad(l,r,v,u,steel);
    b.face(l,r,p(reach-.11,h),dip);
    b.face(at(reach+.191,a,radius*.94),at(reach+.191,q,radius*.94),p(reach+.197,h),frost);
    b.quad(u,v,at(reach+.191,q,radius*.94),at(reach+.191,a,radius*.94),white);
  }
}
function sector(c,angle,y,r,wide,count,paint=steel) {
  const {b,d}=c,p=local(c,angle), span=count===2?.47:.208;
  const len=wide?2.06:1.66;
  // The mounting rail, offset shoes, back of each panel and its pale front
  // are separate pieces. Only the close pass includes the feeder loops.
  for(const dh of [-.57,.57]){
    bar(b,p(.03,y+dh-.16),p(r,y+dh),.081,paint);
    bar(b,p(r,y+dh,-span),p(r,y+dh,span),.075,paint);
  }
  for(let i=0;i<count;i++){
    const u=count===2?(i-.5)*.556:0;
    bar(b,p(r,y-len*.57,u),p(r,y+len*.57,u),.077,shadow);
    const dx=-Math.sin(angle),dz=Math.cos(angle), base=p(r,y,u);
    const f=wallFrame([base[0],base[2]],[base[0]+dx,base[2]+dz],base[1]);
    const width=wide?.207:.165;
    block(b,f,-width,width,-len/2,len/2,.12,.305,i===0?panel:white);
    block(d,f,-width+.03,width-.03,-len/2+.027,len/2-.027,.307,.326,frost);
    block(d,f,-.135,.135,-.3,.27,-.234,-.083,dip);
    for(const dh of [-.57,.57])bar(d,p(r-.075,y+dh,u),p(r+.15,y+dh,u),.105,steel,.085);
    const low=y-len*.5;
    const lead=p(r+.17,low-.14,u);
    bar(d,p(r+.17,low+.04,u),lead,.03,rubber);
    bar(d,lead,p(r-.1,low-.27,u),.03,rubber);
    bar(d,p(r-.1,low-.27,u),p(.15,low-.24),.035,rubber);
  }
}
function head(c) {
  const {s,b,d,a}=c,H=s.h,base=s.basket?1.34:s.frame?s.tip+.49:(s.pair?.81:.57);
  if(s.basket)basket(c);
  const n=s.rows||1;
  for(let i=0;i<n;i++){
    const h=H-1.14-i*2.48;
    for(let j=0;j<3;j++){
      sector(c,a+j*third+i*.32,h+(j-1)*.099,base+(s.frame?.05*i:0),i===0,
             s.pair&&i===0?2:1,s.red&&i===0?red:steel);
    }
  }
  for(let i=0;i<(s.dishes||0);i++){
    const y=H-(s.basket?3.89:2.54*n+.28)-i*.94;
    dish(c,a+third*(i+.54),y,i%2?.278:.382,s.frame?1.125:.755);
  }
  const p=local(c,a);
  bar(b,p(0,H-.46),p(0,H+.86),.057,shadow);
  pipe(d,c,H+.28,H+.43,.098,.082,lamp,8);
  if(s.frame){
    const dark=s.red?red:shadow;
    for(let i=0;i<3;i++)bar(b,local(c,a+third*i)(s.tip,H-.24),p(0,H-.08),.08,dark);
  }
}


// Навесные антенны на существующей решётчатой опоре телецентра. Её ствол
// уже построен в earthworks.js. Высота подвески здесь ориентировочная.
function broadcast(c) {
  const r=(8.5-2*.91)/2;
  for(let i=0;i<4;i++){
    const a=i*tau/4,p=local(c,a);
    for(const side of [-1,1])bar(c.b,p(r,25.1,side*r),p(r+.44,25.1,0),.092,steel);
    bar(c.b,p(r+.44,25.1),p(r+.44,28.53),.114,shadow);
    const [x,,z]=p(r+.44,0);
    sector({...c,x,z},a,26.93,.53,true,2);
  }
}
const relay={site:'Телецентр',x:1691.4,z:-3612.7};

// Keep the load-bearing geometry independent of the nearby detail switch.
// A site is small enough that the browser can cull it with a single sphere.
export function mobileMesh(ground,scene,Triangles,collision) {
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const details=[];
  for(const s of [...roofs,...towers,...westRoofs(ground),relay]){
    const {x,z,site}=s, at=ground.heightAt;
    const b=new Triangles(), d=new Triangles();
    const c={s,b,d,at,collision,x,z,y:s.y??at(x,z),a:(s.angle??0)*Math.PI/180};
    if(s===relay)broadcast(c);
    else{
      foot(c);
      westCabinet(c);
      if(s.frame)truss(c);else pole(c);
      head(c);
    }
    const main=b.mesh(material);
    main.name='Связь · '+site;
    main.castShadow=true;
    main.userData.mast=true;
    scene.add(main);
    const near=d.mesh(material);
    near.name='Детали антенн · '+site;
    details.push({x,z,near});
    scene.add(near);
  }
  return (x,z)=>{
    for(const t of details)t.near.visible=(t.x-x)**2+(t.z-z)**2<285*285;
  };
}

