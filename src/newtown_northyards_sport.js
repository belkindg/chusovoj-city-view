import {beam} from './plant.js';
import {paint} from './newtown_forms.js';
import {axes,barrier,fixture} from './newtown_northyards_tools.js';

const chalk=paint('#e8ebdd'), steel=paint('#596863'), frame=paint('#29744d');
const screen=paint('#266741'), coping=paint('#aaa79c'), foundation=paint('#8f8b80');

// «Сфера детства» № 1 (57), сентябрь 2021, с. 24. Фото площадки 29В
// https://ombudsman.perm.ru/library/_res/fs/139file.pdf#page=14
// Щит с выносом над полем. Нижняя часть опоры за лицевой линией.
function basket(cell,x,z,angle,base) {
  const b=cell.b, {stick,leg}=fixture(b,cell.at,x,z,angle,base);
  leg(0,0,3.98,.124,steel);
  stick([-.055,0,3.47],[1.2,0,3.47],.12,.10,steel);
  stick([0,0,2.8],[.83,0,3.46],.065,.065,steel);
  stick([1.2,-.9,3.52],[1.2,.9,3.52],.064,1.05,'#ebebdd');
  cell.detail(batch=>{
    const {point,stick,face}=fixture(batch,cell.at,x,z,angle,base);
    for(const side of [-1,1]){
      stick([.16,0,3.48],[1.16,.69*side,3.93],.039,.04,steel);
      stick([1.16,.69*side,3.06],[1.16,.69*side,3.98],.036,.038,steel);
      face([1.237,side*.29,3.15],[1.237,side*.25,3.15],[1.237,side*.25,3.59],[1.237,side*.29,3.59],'#824135');
    }
    for(const h of [3.14,3.57])face([1.237,-.29,h],[1.237,.29,h],[1.237,.29,h+.04],[1.237,-.29,h+.04],'#824135');
    const rim=(i,r,h)=>point(1.605+r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8),h);
    for(let i=0;i<16;i++){
      beam(batch,rim(i,.225,3.05),rim(i+1,.225,3.05),.023,.023,paint('#af5835'));
      if(i%2===0)for(const delta of [-1,1])
        beam(batch,rim(i,.213,3.03),rim(i+delta,.148,2.69),.009,.009,chalk);
    }
    stick([1.22,0,3.05],[1.4,0,3.05],.14,.039,'#b9583b');
  });
}

// Плоская сварная сетка с прогибами на рёбрах жёсткости. На дальнем
// виде остаются стойки и верхняя обвязка, свет сквозь секции сохраняется.
function meshRun(cell,a,b,top) {
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/2.62);
  const here=(u,h)=>{
    const x=a[0]+u/len*(b[0]-a[0]), z=a[1]+u/len*(b[1]-a[1]);
    return [x,top(x,z)+h,z];
  };
  barrier(cell,a,b);
  const count=Math.floor(len/.132);
  for(let i=0;i<=n;i++){
    const u=len*i/n;
    beam(cell.b,here(u,0),here(u,3.82),.082,.082,frame);
  }
  for(const h of [.19,1.92,3.70])beam(cell.b,here(0,h),here(len,h),.041,.047,frame);
  cell.detail(batch=>{
    for(let i=1;i<count;i++){
      const s=len*i/count;
      batch.quad(here(s-.005,.19),here(s+.005,.19),here(s+.005,3.7),here(s-.005,3.7),screen);
    }
    for(let j=1;j<15;j++){
      const h=.19+j*.234;
      batch.quad(here(0,h),here(len,h),here(len,h+.012),here(0,h+.012),screen);
    }
  });
}

function markings(b,p) {
  const line=(x,z,X,Z,w=.058)=>{
    const k=w*.5/Math.hypot(x-X,z-Z),u=(Z-z)*k,v=(x-X)*k;
    b.quad(p(x+u,z+v),p(X+u,Z+v),p(X-u,Z-v),p(x-u,z-v),chalk);
  };
  function arc(u,r,start,stop) {
    const n=Math.ceil((stop-start)*r*3.4);
    const point=(i,d)=>{const t=start+i*(stop-start)/n;return p(u+(r+d)*Math.cos(t),(r+d)*Math.sin(t))};
    for(let i=0;i<n;i++)b.quad(point(i,-.03),point(i,.03),point(i+1,.03),point(i+1,-.03),chalk);
  }
  arc(0,1.48,0,2*Math.PI);
  line(0,-4.6,0,4.6);
  for(const s of [-1,1]){
    const angle=s===-1?0:Math.PI;
    line(-12.65,s*4.6,12.65,s*4.6);
    line(s*12.65,-4.6,s*12.65,4.6);
    line(s*8.11,-1.56,s*8.11,1.56);
    for(const q of [-1,1])line(s*12.65,q*1.56,s*8.11,q*1.56);
    arc(s*8.11,1.56,angle-Math.PI*.5,angle+Math.PI*.5);
    const span=Math.asin(4.59/5.34);
    arc(s*12.23,5.34,angle-span,angle+span);
    for(const u of [3.08,9.08])line(s*u,-4.21,s*u,4.21,.037);
    line(-9.08,s*4.21,9.08,s*4.21,.037);
  }
}

export function sportsCourt(cellAt,court,level) {
  const [x,z,a]=court, cell=cellAt(x,z), pos=axes(x,z,a);
  const top=(x1,z1)=>level((x1-x)*Math.cos(a*Math.PI/180)+(z1-z)*Math.sin(a*Math.PI/180))+.105;
  function p(u,v,h=0){
    const [xx,zz]=pos(u,v+.37);
    return [xx,level(u)+.105+h,zz];
  }
  const corner=(u,v)=>pos(u,v+.37);
  const l=14.12,w=5.39,b=cell.rubber;
  b.quad(p(-l,-w),p(-l,w),p(l,w),p(l,-w),paint('#51745c'));
  markings(b,(s,q)=>p(s,q,.011));
  // Вертикальная грань плиты закрывает откос. Входы оставлены у торцов,
  // где перепад между покрытием и дорожкой минимален.
  function curb(a,b) {
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.63);
    const toe=([x,y,z])=>[x,Math.min(y,cell.at(x,z))-.15,z];
    let q=p(...a);
    for(let i=1;i<=n;i++){
      const r=p(a[0]+i*(b[0]-a[0])/n,a[1]+i*(b[1]-a[1])/n);
      cell.b.quad(q,r,toe(r),toe(q),foundation);
      q=r;
    }
  }
  for(const side of [-1,1]){
    const u=side*l,v=side*w;
    curb([-l,v],[l,v]);curb([u,-w],[u,w]);
    beam(cell.b,p(-l,v,.052),p(l,v,.052),.16,.128,coping);
    meshRun(cell,corner(-l,v),corner(l,v),top);
    for(const [a,b] of [[-w,-4.36],[-2.4,w]]){
      beam(cell.b,p(u,a,.052),p(u,b,.052),.16,.128,coping);
      meshRun(cell,corner(u,a),corner(u,b),top);
    }
    basket(cell,...corner(side*13.69,0),side<0?a:a+180,level(side*12.09)+.105);
  }
}

// Более ранняя дворовая площадка у общежития № 17. По снимку читаются
// прямоугольник с вытоптанной серединой и подход с юга. Стойки условны.
export function openPitch(cellAt) {
  const x=63.2,z=2051.5,a=79.5,cell=cellAt(x,z),pos=axes(x,z,a);
  const t=(s,v,h=.11)=>{const [u,w]=pos(s,v);return [u,cell.at(u,w)+h,w]};
  const point=(i,r)=>t(Math.cos(i*Math.PI/10)*4.6*r,Math.sin(i*Math.PI/10)*2.45*r,.114);
  for(let i=0;i<20;i++)cell.sand.face(t(0,0,.122),point(i,.94+.08*Math.sin(i*3)),point(i+1,.94+.08*Math.sin(((i+1)%20)*3)),paint('#ac9d85'));
  for(const side of [-1,1]){
    const s=side*10.45;
    for(const v of [-1.65,1.65]){
      beam(cell.b,t(s,v,-.01),t(s,v,2.06),.087,.087,chalk);
      beam(cell.b,t(s+side*.94,v,.046),t(s,v,2.06),.057,.057,steel);
      beam(cell.b,t(s+side*.94,v,.046),t(s,v,.046),.064,.064,steel);
    }
    beam(cell.b,t(s,-1.69,2.06),t(s,1.69,2.06),.087,.087,chalk);
    beam(cell.b,t(s+side*.94,-1.65),t(s+side*.94,1.65),.065,.064,steel);
  }
}
