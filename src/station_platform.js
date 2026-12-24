// Перроны станции Чусовская. Оба контура взяты из транспортного слоя.
// Продольная жёлтая полоса на островке, боковой борт и поперечный
// настил у западного торца видны на фотографиях со стороны первого пути.
// https://yandex.ru/maps/org/zheleznodorozhny_vokzal/234287958620/gallery/
import * as THREE from 'three';
import { beam } from './plant.js';
import { boardingProfile, crossingS, crossingQ, local, plan, platformLevel, stationEntryHeight, sidingProfile, sidingEdge, trackAt } from './station_plan.js';
import { finishStationBatch, tileUV } from './station_finish.js';

const edge=new THREE.Color('#494e56'),trim=new THREE.Color('#e9e3d7');
const ochre=new THREE.Color('#efc65a'),brick=new THREE.Color('#f7f5ee');
const rubber=new THREE.Color('#454749'),plate=new THREE.Color('#888780');
const at=(s,q,y)=>{const [x,z]=plan(s,q);return [x,y,z];};

function pedestrianBoards(b){
  // Плиты по обе стороны головок рельсов. Желоба для реборд открыты.
  const l=crossingS-1.154,r=crossingS+1.154;
  for(const [a,d] of [[-2.085,-.859],[-.673,-.012],[.012,.673],[.859,1.884]]){
    const m=(a+d)*.5+crossingQ;
    for(let i=0;i<4;i++){
      const x=l+(r-l)*i/4,k=x+(r-l)/4-.012;
      beam(b,at(x,m,trackAt(x)+.234),at(k,m,trackAt(k)+.234),d-a,.118,i%2?plate:rubber);
    }
    for(const x of [l+.031,r-.031])
      beam(b,at(x,m-(d-a)*.5,trackAt(x)+.296),at(x,m+(d-a)*.5,trackAt(x)+.296),.074,.009,ochre);
  }
}

// На дальнем конце боковая платформа идёт между двумя путями
// с разными отметками. Верхний путь сохраняет свою балластную призму,
// видимый перепад замыкается вертикальной подпорной стенкой.
function sidingBank(b,ground){
  const concrete=new THREE.Color('#868380'),gravel=new THREE.Color('#867964');
  const cuts=sidingProfile.map(([s])=>s);
  const end=cuts.at(-1);
  for(let s=cuts[0]+2;s<end;s+=2)cuts.push(s);
  cuts.sort((a,b)=>a-b);
  function section(s){
    const {center,face,top}=sidingEdge(s),back=center-2.161;
    const foot=(q,h)=>at(s,q,Math.min(h,ground(...plan(s,q))-.158));
    return [foot(back-.671,top-.234),at(s,back,top),at(s,face,top),foot(face,top-.157)];
  }
  let a=section(cuts[0]);
  b.quad(...a,concrete);
  for(let i=1;i<cuts.length;i++){
    const d=section(cuts[i]);
    for(let j=0;j<3;j++)b.quad(a[j],d[j],d[j+1],a[j+1],j===2?concrete:gravel);
    beam(b,a[2],d[2],.112,.059,plate);
    a=d;
  }
  b.quad(...a,concrete);
}

export function chusovskayaPlatform(b,spec,ground,scene,Triangles){
  const sides=[],cuts=[],pave=new Triangles();
  const {edge:ring}=spec,island=spec.along[0]>0;
  for(let i=0;i<ring.length;i+=2){
    const [s,q]=local(ring[i],ring[i+1]);
    const [t,d]=local(ring[(i+2)%ring.length],ring[(i+3)%ring.length]);
    cuts.push(s);
    if(Math.abs(s-t)>.0001)sides.push({l:Math.min(s,t),r:Math.max(s,t),q:x=>q+(d-q)*(x-s)/(t-s)});
  }
  const begin=Math.min(...cuts),end=Math.max(...cuts);
  for(let x=begin+4;x<end;x+=4)cuts.push(x);
  for(const [s]of boardingProfile)if(s>begin&&s<end)cuts.push(s);
  for(const i of [-4.5,-3.43,-2.3,-1.18,0,1.18,2.3,3.43,4.5])cuts.push(crossingS+i);
  cuts.sort((a,b)=>a-b);
  const deck=(s,q)=>at(s,q,platformLevel(s,q));
  function border(s,q,x,k){
    const foot=(s,q)=>at(s,q,Math.min(platformLevel(s,q)-.182,ground(...plan(s,q))-.138));
    const upper=deck(s,q),next=deck(x,k);
    b.quad(upper,next,foot(x,k),foot(s,q),edge);
    beam(b,upper,next,.083,.018,trim);
  }
  // Все рёбра пересекаются с каждой полосой. Ступени у торцов корпусов
  // остаются точно на своих местах, длинная диагональ больше не срезает
  // понижение платформы вдоль путей.
  for(let i=0;i<ring.length;i+=2){
    const [s,q]=local(ring[i],ring[i+1]);
    const [t,d]=local(ring[(i+2)%ring.length],ring[(i+3)%ring.length]);
    if(Math.abs(t-s)<.0001)border(s,q,t,d);
  }
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i],m=(l+r)/2;
    if(r-l<.00005)continue;
    const hits=sides.filter(v=>m>v.l&&m<v.r).sort((a,d)=>a.q(m)-d.q(m));
    for(let k=0;k+1<hits.length;k+=2){
      const a=hits[k].q,d=hits[k+1].q;
      const strip=(t,v,tone)=>{
        const ps=[[l,t(l)],[r,t(r)],[r,v(r)],[l,v(l)]];
        // Крайняя полоса у излома контура может сходиться в треугольник.
        if(Math.abs(ps[0][1]-ps[3][1])<.0001)ps.pop();
        if(Math.abs(ps[1][1]-ps[2][1])<.0001)ps.splice(2,1);
        const vertices=ps.map(([x,z])=>deck(x,z)),uv=ps.map(([x,z])=>tileUV(x,z));
        if(vertices.length===3)pave.face(...vertices,tone,uv);
        if(vertices.length===4)pave.quad(...vertices,tone,uv);
      };

      const makeEdge=(fn,sign)=>{
        const t=x=>fn(x)+sign*.471;
        const trackSide=island||sign===-1&&fn(m)>18.25;
        if(trackSide)border(l,fn(l),r,fn(r));
        else{
          // С тыльной стороны плиты нет бордюра между стеной и настилом.
          const low=x=>at(x,fn(x),ground(...plan(x,fn(x)))-.3);
          b.quad(deck(l,fn(l)),deck(r,fn(r)),low(r),low(l),edge);
        }
        if(!trackSide||island&&sign===-1||Math.abs(m-crossingS)<1.18||r-l<.18)return;
        const pos=x=>at(x,t(x),platformLevel(x,t(x))+.009);
        beam(b,pos(l),pos(r),.105,.01,ochre);
      };
      if(island){
        const mid=x=>(a(x)+d(x))*.5;
        strip(a,mid,brick);strip(mid,d,brick);
      }else{
        const steps=Math.max(1,Math.ceil((d(m)-a(m))/1.34));
        const q=j=>x=>a(x)+(d(x)-a(x))*j/steps;
        for(let j=0;j<steps;j++)strip(q(j),q(j+1),brick);
      }
      makeEdge(a,1);makeEdge(d,-1);
    }
  }
  if(!island){
    pedestrianBoards(b);
    sidingBank(b,ground);
  }
  finishStationBatch(scene,pave,'pavers');
  const bank=(s,q)=>{
    if(island||s<sidingProfile[0][0]||s>sidingProfile.at(-1)[0])return;
    const {center,face,top}=sidingEdge(s);
    if(q>=center-2.161&&q<=face)return top;
  };
  const contains=(x,z)=>{
    if(x<1742||x>2067||z<110||z>359)return false;
    const [s,q]=local(x,z);
    if(bank(s,q)!==undefined)return true;
    if(!island&&Math.abs(s-crossingS)<1.154&&q>=crossingQ-2.086&&q<=crossingQ+1.885)return true;
    if(s<begin||s>end||q<10||q>26)return false;
    let inside=false;
    for(const line of sides)if(s>=line.l&&s<line.r&&q<line.q(s))inside=!inside;
    return inside;
  };
  return {contains,lift:0,heightAt:(x,z)=>{
    const [s,q]=local(x,z);
    return bank(s,q)??stationEntryHeight(s,q)??platformLevel(s,q);
  }};
}
