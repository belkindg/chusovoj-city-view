import {survey,adjacent,distantGlass,nearGlass,outline,facets,avenueZ,strips} from './survey.js';
import plots from './plots.json' with {type:'json'};
import {lot,buildings,parking,limits,base,bearing,city} from './plan.js';

const rows=survey.concat(adjacent);
const lanes=['У первой аллеи','У второй аллеи','У третьей аллеи','У дальнего проезда'];
const caption={0:"Бирюзовая дача",2:"Белый дом у грядок",5:"Зелёная дача",6:"Дом с синей крышей",28:"За аллеей",29:"Мятная дача",46:"Бордовая мансарда",50:"Сарай с воротами",51:"Сруб за кладовкой",52:"Голубой дом",53:"Ломаная крыша",66:"Мятный фронтон",68:"Оранжевая дача",70:"Синяя дача",84:"Белый дом с красной крышей",85:"Высокая мансарда",86:"Зелёный фронтон",88:"Синяя крыша",120:"За канавой",121:"Соседская веранда",122:"Серая дача",123:"За кладовкой",124:"Синий фронтон",125:"Соседский навес",126:"Красная постройка",127:"Тёмный фронтон",130:"За теплицей",132:"Белая стена за парником"};
const closest=([x,z])=>lanes.reduce((k,_,i)=>Math.abs(z-avenueZ(k,x))>Math.abs(z-avenueZ(i,x))?i:k,0);
// Обход по обеим сторонам проезда. Порядок просмотра не связан с номерами участков.
const order=rows.map((r,i)=>{
 const line=closest(r),side=r[1]<avenueZ(line,r[0])?1:-1;
 return {i,d:line*1000+side*(260+r[0])}
}).sort((a,b)=>a.d-b.d).map(r=>r.i);
export const following=(i,n)=>order[(order.indexOf(i)+n+order.length)%order.length];
const degrees=180/Math.PI;
export const roofCentre=i=>rows[i]?.slice(0,2);
export function roofPose(key){
 if(!/^roof-\d+$/.test(key))return null;
 const i=Number(key.slice(5)),row=rows[i];
 if(!row)return null;
 const [,,,,front=0,,,,tilt=0]=row;
 const [a0,b0,a1,b1]=limits(outline(row)),x=(a0+a1)/2,z=(b0+b1)/2;
 const maxSide=Math.max(a1-a0,b1-b0),top=row[10]?.[1]??(row[7]===5?2.76:5.18);
 // У больших мансард и глубоких веранд сохраняем в кадре и конёк, и цоколь.
 const sideView=({0:-1,2:1,5:1,6:1,29:-1,50:1,51:-1,52:-1,53:-1})[i];
 const offset=({0:-108,6:-62,132:110,50:4,68:6,84:-21,85:-8,46:38,88:-35})[i]??(sideView<0?-62:sideView===1?26:0);
 const a=(90*front+tilt+offset)/degrees;
 const dist=4.184+.883*maxSide+.494*top;
 const portrait=typeof window==='undefined'?1:Math.min(1,window.innerWidth/window.innerHeight);
 const side=dist*.402,forward=dist*.916;
 let dx=Math.cos(a)*side+Math.sin(a)*forward,dz=Math.cos(a)*forward-Math.sin(a)*side;
 if(x+dx< -202||x+dx>92)dx=-dx;
 if(z+dz< -187||z+dz>63)dz=-dz;
 const [X,Z]=city(x+dx,z+dz),eye=4.41+.407*maxSide+.592*top+(i===132?1.95:0);
 return {key,roof:i,title:caption[i]||lanes[closest(row)],count:(order.indexOf(i)+1)+' / '+rows.length,
   garden:true,exact:true,aerial:true,x:X,z:Z,terrain:city(x,z),eye,level:base+eye-1.57,
   heading:Math.atan2(-dx,dz)*degrees-bearing,pitch:Math.atan2(top*.328-eye,dist)*degrees,fov:Math.min(78,46/Math.pow(portrait,.61))}
}
const polygon=(verts,style)=>'<polygon points="'+verts.map(p=>p.map(v=>+v.toFixed(2)).join(',')).join(' ')+'" '+style+'/>';
const hex=c=>'#'+c.toString(16).padStart(6,'0');
export function atlas(){
 let map='<svg viewBox="-209 -194 308 271" role="group" aria-label="Выбор постройки на схеме садов ЧМЗ-1">';
 map+='<rect x="-209" y="-194" width="308" height="271" fill="#dee6ce"/>';
 for(const i of [0,1,2,3]){
  const z=x=>avenueZ(i,x),b=strips[i];
  for(const side of (i===3?[1]:[-1,1])){
   const depth=i===0&&side===1?43:i===3?30:33;
   for(let j=1;j<b.length;j++){
    const l=b[j-1],r=b[j];
    const pts=[[l,2.5],[r,2.5],[r,depth],[l,depth]].map(([x,y])=>[x,z(x)+y*side]);
    map+=polygon(pts,'fill="'+['#c3d4ac','#d2deba','#c5d6b8','#d4dcba'][(j+side+i+1)%4]+'" stroke="#e3ead0" stroke-width=".46"')
   }
  }
  map+='<path d="M-203 '+z(-203)+'L92 '+z(92)+'" stroke="#fcf1d5" stroke-width="4.64"/>';
 }
 // Дворы с балконных фотографий и полосы на дальнем плане.
 const bands=['','',''];
 const pair=(u,v)=>u.toFixed(2)+' '+v.toFixed(2);
 for(const [x,z,len,w,t,k] of [...plots.rows,...plots.near]){
  const a=Math.cos(t)*len*.466,b=Math.sin(t)*len*.466;
  bands[k]+='M'+pair(x-a,z-b)+'L'+pair(x+a,z+b)
 }
 map+='<g fill="none" stroke-width=".79" opacity=".8" pointer-events="none">';
 for(let i=0;i<3;i++)map+='<path d="'+bands[i]+'" stroke="'+['#c2b694','#a6be89','#9ab381'][i]+'"/>';
 map+='</g><g fill="#90ab79" pointer-events="none" opacity=".71">';
 for(const [x,z,h,w] of plots.trees)map+='<circle cx="'+x+'" cy="'+z+'" r="'+(w*.788).toFixed(2)+'"/>';
 map+='</g>';
 for(const x of [-201,91])map+='<path d="M'+x+' -186 V65" stroke="#fcf1d5" stroke-width="4.7"/>';
 map+='<g fill="#e4f1eb" stroke="#73978f" stroke-width=".41">';
 for(const r of [...nearGlass,...distantGlass])map+=polygon(outline(r),'');
 map+=polygon(buildings.long,'')+polygon(buildings.arch,'')+'</g>';
 map+='<g data-jump="air" role="button" tabindex="0" aria-label="Участок № 19 с высоты">'+
  polygon(lot,'fill="#f8ce7b" fill-opacity=".68" stroke="#a3371a" stroke-width="1.09"')+
  polygon(parking,'fill="#fbf3db"')+polygon(buildings.house,'fill="#a53718"')+
  polygon(buildings.store,'fill="#704f3c"')+
  '<text x="-2.8" y="13" font-size="8" font-weight="bold" text-anchor="middle" fill="#853116">19</text></g>';
 for(const [i,r] of rows.entries()){
  const [x,z,w,d,,,roof]=r;
  const name=(caption[i]||lanes[closest(r)])+' · '+(order.indexOf(i)+1)+' из '+rows.length;
  const {ridge,sun,extras}=facets(r);
  map+='<g data-roof="'+i+'" tabindex="0" role="button" aria-label="'+name+'"><title>'+name+'</title>'+
       '<circle cx="'+x+'" cy="'+z+'" r="'+Math.max(3.12,Math.min(w,d)*.54)+'" fill="transparent"/>'+
       polygon(outline(r),'fill="'+hex(roof)+'" stroke="#413933" stroke-width=".42"');
  if(sun.length)map+=polygon(sun,'class="plane" fill="#fffbec" fill-opacity=".32"')+
    '<polyline points="'+ridge.map(a=>a.map(n=>n.toFixed(2)).join(',')).join(' ')+'" fill="none" stroke="#463c36" stroke-width=".26" opacity=".76" pointer-events="none"/>';
  for(const piece of extras)map+=polygon(piece.p,'class="plane" fill="'+hex(piece.color)+'" stroke="#514637" stroke-width=".27"');
  map+='</g>'
 }
 map+='<g id="g19-dot" pointer-events="none"><circle r="4.8" fill="#fffefa" stroke="#315443" stroke-width=".6"/><path d="M0-4.12 2.8 2.64 0 1.36 -2.8 2.64Z" fill="#9a321a"/></g>'+
 '<g fill="#3c5840" font-size="4.8" pointer-events="none"><path d="M-195 69v2h50v-2" fill="none" stroke="#3c5840" stroke-width=".68"/><text x="-142" y="72.3">50 м</text><text x="87" y="72.3" text-anchor="end">В сторону гаражей</text></g></svg>';
 return '<div class="g19-sheet"><div class="g19-pan">'+map+'</div></div><section><div class="g19-scale"><button aria-label="Уменьшить схему" data-scale="-1" disabled>−</button><button aria-label="Увеличить схему" data-scale="1">+</button></div><h3>Аллеи сада</h3><p>Выберите крышу, чтобы рассмотреть дом с воздуха. Стрелки внизу ведут к соседним домам.</p>'+
 '<div class="g19-key"><span>Участок № 19</span><span>Соседние постройки</span><span>Теплицы</span></div>'+
 '<p>Кнопка «Фото» открывает доступные кадры из архива. Дальние фасады, высоты и межи приблизительны.</p>'+
 '<div class="g19-jumps"><button data-jump="roofs">За второй аллеей</button><button data-jump="alleys">С высоты</button><button data-jump="parking">К стоянке</button><button data-jump="home">К дому на участке</button></div></section>'
}
