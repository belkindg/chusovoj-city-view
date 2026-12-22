// Памятник землякам на Смирнова. Общий вид и оборот — ПермГАСПИ, карточка № 194.
import { block, renderSign } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, solid, mix, tone } from './newtown_forms.js';
import { memorial } from './skalny_center_plan.js';
import { border, context, wreath } from './skalny_center_finish.js';

const stone=paint('#d1cec5'),gold=paint('#ac8545'),granite=paint('#383737'),red=paint('#943e39');
const chain=paint('#3c3938'),brick=paint('#aa5e4c'),rust=paint('#884739');
const grove=[
  [-3.55,4.52,11.9,2],[-3.26,-.6,12.7,2],[-6.04,-3.01,13.6,0],[-8.01,2.56,12.8,2],
  [-8.78,6.19,11.4,2],[-10.84,-2.71,11.1,2],[2.74,-2.7,12.6,2],[4.9,-4.38,10.8,2],
  [6.81,1.18,11.92,2],[6.87,5.85,11.24,2],[9.12,2.42,13.7,2],[11.56,-.78,12.64,2],
];
export const trees=grove.map(([u,v,h,k],i)=>[...memorial.p(u,v),h,k,(3*i+1)%7]);

function plate(c,f) {
  // Одно полотно на все строки. Имена не подменяем придуманным списком.
  if(typeof document==='undefined')return;
  const plaque=renderSign(c.group,f,0,2.375,.241,'',1.413,4.032,'#cfcbc1','#987640');
  const cv=plaque.material.map.image;
  cv.width=480; cv.height=1356;
  const g=cv.getContext('2d'),w=cv.width,h=cv.height;
  g.fillStyle='#d3d0c9';
  g.fillRect(0,0,w,h);
  g.translate(0,300);
  let seed=194;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<2900;i++) {
    g.fillStyle=i%2?'#a99d8744':'#f2e9dc77';
    g.fillRect(rnd()*w,rnd()*900-300,1+rnd()*2,1+rnd()*1.6);
  }
  g.textAlign='center';
  g.textBaseline='middle';
  g.font='bold 47px Segoe UI, sans-serif';
  for(const [i,s] of ['НИКТО','НЕ','ЗАБЫТ','НИЧТО','НЕ','ЗАБЫТО','1941–1945'].entries()){
    g.fillStyle='#68513a';
    g.fillText(s,241,56+74*i,359);
    g.fillStyle='#bf9959';
    g.fillText(s,237,52+74*i,359);
  }
  g.fillStyle='#262627';
  g.fillRect(0,535,w,h-535);
  g.fillStyle='#47423c';
  for(let j=0;j<46;j++)g.fillRect(Math.floor(rnd()*w),535,1+rnd()*3,h-535);
  g.fillStyle='#bea979';
  for(const x of [13,242]){
    for(let j=0;j<59;j++){
      const y=548+j*8.3, end=x+59+Math.floor(rnd()*58);
      for(let u=x;u<end;u+=4+rnd()*3)g.fillRect(u,y,2.1+rnd()*2,3.2+rnd()*1.6);
      for(const t of [143,179])for(let k=0;k<4;k++)g.fillRect(x+t+k*5.3,y,2.7,4);
    }
  }
  plaque.material.map.needsUpdate=true;
}
function star(c,f) {
  const p=(i,r,d)=>f.point(-Math.sin(i)*r,3.867+Math.cos(i)*r,d);
  const tau=2*Math.PI;
  for(let j=0;j<29;j++){
    const t=j*tau/29;
    c.b.face(p(t-.21,.081,.247),p(t,.222,.259),p(t+.22,.081,.247),j%2?gold:paint('#978263'));
  }
  for(const [d,r,col]of [[.27,.227,gold],[.281,.206,red]])for(let j=0;j<5;j++){
    const t=tau*j/5;
    c.b.quad(p(0,0,d),p(t-.632,.51*r,d),p(t,r,d),p(t+.632,.51*r,d),col);
  }
  for(const [r,d,col]of [[.103,.294,gold],[.088,.304,stone],[.064,.314,red],[.023,.317,gold]])
    wreath(c,f,0,3.867,d,r,14,col);
}
function flowers(c,f) {
  const leaf=paint('#4e6941');
  for(let j=0;j<11;j++){
    const x=-.23+.21*Math.sin(j*4.2),d=.61+.14*Math.cos(j*3);
    beam(c.b,f.point(-.05,.39,.976),f.point(x,.415,d),.012,.012,leaf);
    const [X,Y,Z]=f.point(x,.454+.027*Math.cos(j*2),d);
    shell(c.b,X,Z,Y-.067,Y,.027,.067,leaf,5);
    disc(c.b,X,Z,Y,.057,paint(['#a13238','#d59680','#d6c5d2','#f3f0db'][j%4]),7);
  }
}
function chainLine(c,points) {
  const top=.458;
  for(let i=0;i<points.length;i++){
    const [x,y,z]=c.g(...points[i]);
    shell(c.b,x,z,y-.086,y+top,.058,.06,chain,8);
    disc(c.b,x,z,y+top,.06,chain,8);
    if(i===0)continue;
    const A=points[i-1],B=points[i],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);
    const pt=t=>c.g(...mix(A,B,t),top-.03-.26*4*t*(1-t));
    const links=Math.ceil(len/.127);
    c.detail(b=>{
      for(let j=0;j<links;j++){
        const t=j/links,s=(j+1)/links,a=pt(t),v=pt(s);
        if(j%2===0) {
          for(const y of [-.016,.016])
            beam(b,[a[0],a[1]+y,a[2]],[v[0],v[1]+y,v[2]],.021,.017,chain);
        } else beam(b,a,v,.046,.028,chain);
      }
    });
  }
}
function garden(c) {
  // Подход, площадка и тротуар в одном уровне. Внутренние бордюры низкие,
  // цепи заканчиваются по сторонам прохода.
  c.pad(-3.15,6.18,-1.73,2.21,'#968f81',.047,1.34);
  c.pad(-1.155,1.155,2.19,8.84,'#a69e8d',.053,.95);
  c.pad(-18.9,18.2,8.78,10.72,'#aaa292',.045,1.52);
  c.pad(-1.15,1.15,10.69,16.44,'#9b8f80',.043,1.05);
  for(const s of [-1,1])border(c,[[s*1.193,2.27],[s*1.193,8.72]],.106,.092,'#bcb4a4',.067);
  c.detail(b=>{
    const pavement=paint('#aca493');
    for(let i=0;i<41;i++) {
      const v=2.238+i*.157;
      for(let j=0;j<8;j++){
        const l=Math.max(-1.135,-1.135+j*.327-(i%2)*.162);
        const r=Math.min(1.135,-1.15+(j+1)*.327-(i%2)*.162);
        if(r-l<.04)continue;
        b.quad(c.g(l,v,.064),c.g(r,v,.064),c.g(r,v+.142,.064),c.g(l,v+.142,.064),
          tone(pavement,[.9,.96,1.03,1.06,.98][(i*31+j*13)%5]));
      }
    }
  });
  chainLine(c,[[-1.56,7.52],[-3.57,7.52],[-5.81,7.52],[-5.81,5.07],[-5.81,2.63],
    [-5.81,.23],[-5.81,-2.41],[-3.02,-2.41],[-.25,-2.41],[2.51,-2.41],
    [4.54,-2.41],[6.36,-2.41],[6.36,.1],[6.36,2.54],[6.36,5.13],[6.36,7.52],[3.96,7.52],[1.56,7.52]]);
}
export function remembrance(ctx) {
  const c=context(ctx,memorial,ctx.at(...memorial.p(0,0))),f=c.frame(0,0,-1,0);
  garden(c);
  birches(c);
  solid(c,c.rect(-2.14,2.14,-1.45,1.41),c.Y,.316,brick,'brick',-.073,brick);
  for(let j=0;j<6;j++)for(let k=0;k<4;k++){
    const x=-2.14+j*.714,z=-1.45+k*.714;
    block(c.b,f,x+.003,x+.708,.303,.369,z,z+.707,tone(granite,1+((j+k*2)%4)*.062));
  }
  block(c.b,f,-.98,.98,.15,.244,1.391,1.685,granite);
  block(c.b,f,-.717,.717,.36,4.411,-.21,.202,stone);
  block(c.b,f,-.726,.726,.364,1.928,-.218,.227,granite);
  plate(c,f);
  star(c,f);
  flowers(c,f);
  // Три кирпичные стенки справа образуют отдельный объём, открытый с тыла.
  const side=solid(c,c.rect(2.932,5.876,-1.362,1.36),c.Y,.187,brick,'brick',-.08,rust);
  block(c.b,side[2],-.04,side[2].length+.04,.163,.212,-2.76,.03,rust);
  for(const rect of [[2.962,3.21,-1.2,1.023],[5.58,5.832,-1.2,1.023],[3.204,5.58,.767,1.023]]){
    solid(c,c.rect(...rect),c.Y,1.417,brick,'brick',.211,rust,.18);
    ctx.polygon(c.b,[c.rect(...rect)],c.Y+1.418,rust);
  }
  ctx.collision.insert([c.rect(2.932,5.876,-1.362,1.36)]);
}

function birches(c) {
  // Кроны отрисовывает сезонный слой. Здесь лишь нижняя часть берёсты
  // с тёмными поперечными отметинами и корневой шейкой у самой дорожки.
  c.detail(n=>{
    for(const [i,[u,v,height,kind]]of grove.entries()){
      if(kind!==2)continue;
      const [x,y,z]=c.g(u,v),bark=paint('#ddd8ca'),brown=paint('#50463d');
      const rad=h=>height*.01528-h*.0082;
      const pt=(theta,h,raise=0)=>[x+(rad(h)+raise)*Math.cos(theta),y+h,z+(rad(h)+raise)*Math.sin(theta)];
      shell(n,x,z,y-.132,y+.382,rad(0)*1.34,rad(.382),tone(bark,.47),9);
      shell(n,x,z,y+.374,y+4.24,rad(.374),rad(4.24),bark,9);
      for(let j=0;j<65;j++){
        const t=2.39996*j+.19*i,h=.379+3.72*((17*j+41*i)%79)/79;
        const r=.119+.27*(1+Math.sin(i*13+j*17)),a=.016+.044*(1+Math.cos(i*.42+j*1.62));
        n.quad(pt(t-r,h+.013,.008),pt(t-.129,h-a,.008),pt(t+r,h,.008),pt(t+.143,h+a*.46,.008),
          j%3?brown:paint('#898074'));
      }
      for(let j=0;j<5;j++){
        const a=1.257*j+.31*i;
        n.face(pt(a-.32,.027,.027),pt(a,.32,.027),pt(a,.029,.202),brown);
      }
      for(let j=0;j<23;j++){
        const a=.79*i+2.387*j,r=.35+1.78*(1+Math.cos(i+j*2.91))*.5;
        const a0=u+r*Math.cos(a),a1=v+r*Math.sin(a);
        n.face(c.g(a0,a1,.019),c.g(a0+.078,a1+.018,.024),c.g(a0+.099,a1-.051,.019),
          paint(j%2?'#99925e':'#a88b58'));
      }
    }
  });
}
