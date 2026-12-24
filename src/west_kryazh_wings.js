// Надворные постройки Кряжа. Виды Центральной показывают несколько
// открытых въездов под общим с домом скатом и закрытые, глухие ворота.
// Здесь проёмы открытых навесов утоплены за лицевую раму.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {col,faceAt,foundation,hippedRoof,skin,window} from './ne_pol_houses.js';
import {planks} from './west_kryazh_faces.js';

const edge=col('#594839'),beamEnd=col('#896d56'),shade=col('#3f3631');
const pale=col('#d2cbbc'),iron=col('#5e6564'),ash=col('#938a7e');
const boards=col('#8b7360');
const flat=([x,,z])=>[x,z];
// Высота карниза, подъём конька, ориентация, стены, кровля, смещение ворот.
const shapes={
  arch:[2.63,2.26,'l','#745642','#8e8476',.267],
  barn3:[2.44,1.24,'g','#8f8071','#928170',.48],
  blue:[2.31,.45,'s','#776451','#8e5b47',.5],
  round:[1.89,.86,'o','#754639','#7f4641',.5],
  gate:[2.4,2.11,'l','#908171','#8b7369',.57],
  iron:[2.28,.66,'s','#544236','#73695f',.802],
  rust:[2.34,1.14,'g','#7b4132','#844636',.5],
  lean:[1.87,.91,'x','#71665a','#81776d',.715],
  yard:[2.45,2.03,'l','#987558','#62554b',.5],
  lean19:[1.71,.69,'s','#726351','#81786c',0],
  wing22:[2.61,1.71,'l','#976644','#75665e',.47],
  yard23:[2.61,2.25,'l','#e1d8c6','#974c37',0],
  gate23:[2.38,.69,'s','#6e6251','#665951',.696],
  garage22:[2.03,1.16,'g','#854535','#8c4339',.5],
  shed7:[1.86,1.07,'s','#745443','#777b80',.41],
  green8:[2.38,.58,'s','#685d4c','#5d756f',.69],
  garden:[2.35,1.58,'l','#83705f',null,0]
};

function folding(c,f,u,width,h,kind){
  const blue=kind==='blue',steel=kind==='iron',rust=kind==='rust';
  const trim=blue?iron:steel||rust?col('#632f24'):edge;
  const finish=blue?col('#386a99'):steel||rust?col('#903f32'):kind==='yard'?col('#b88865'):kind==='garage22'?col('#84463e'):kind==='round'?col('#68433e'):ash;
  const a=u-width/2,b=u+width/2;
  plane(c.detail,f,a-.12,b+.12,-.139,h+.083,.054,trim);
  for(const [l,r]of [[a,u-.025],[u+.025,b]]){
    if(blue)skin(c.slate,f,l,r,-.076,h,.081,finish);
    else if(steel||rust)plane(c.detail,f,l,r,-.076,h,.081,finish);
    else planks(c,f,l,r,-.076,h,.081,finish);
    for(const y of [.263,h-.21])plane(c.fine,f,l,r,y,y+.06,.105,trim);
    const x=l===a?r-.079:l+.049;
    plane(c.fine,f,x-.014,x+.026,.948,1.164,.117,iron);
    if(!blue&&!steel&&!rust){
      c.detail.quad(f.point(l,.317,.106),f.point(l,.412,.106),
        f.point(r,h-.185,.106),f.point(r,h-.279,.106),edge);
    }
  }
  if(kind==='barn3'){
    for(let i=0;i<5;i++){
      const y=h-.19-i*.19;
      plane(c.fine,f,a+.01,u-.04,y,y+.12,.124,i%2?beamEnd:ash);
      plane(c.fine,f,u+.042,b-.02,y,y+.133,.124,i%2?ash:beamEnd);
    }
  }
}

function recess(c,f,kind,lo,w,h,u,span,D,wall){
  const l=u-span/2,r=u+span/2,d=Math.min(2.9,D-.7);
  if(kind==='gate23'){
    const x=flat(f.point(l-.2,0)),z=flat(f.point(.09,0));
    for(let v=.061;v<l-.031;v+=.182)
      planks(c,f,v,v+.097,lo,h,.013,'#766e64');
    plane(c.detail,f,0,l,.33,.411,.055,edge);
    plane(c.detail,f,0,l,h-.32,h-.24,.054,edge);
    // На деревянных рейках навеса закреплены четыре светлых колпака.
    for(let i=0;i<4;i++){
      const v=.53+(l-1)*i/3;
      const rim=k=>f.point(v+.197*Math.sin(k*Math.PI/5),1.746+.197*Math.cos(k*Math.PI/5),.102);
      for(let j=0;j<10;j++)c.detail.face(f.point(v,1.746,.173),rim(j),rim(j+1),i===3?ash:pale);
    }
    c.collision.insert([[z,x,flat(f.point(l-.2,0,-D)),flat(f.point(.09,0,-D))]]);
  }else{
    planks(c,f,0,l,lo,h,0,wall);
    c.collision.insert([[flat(f.point(0,0)),flat(f.point(l,0)),flat(f.point(l,0,-D)),flat(f.point(0,0,-D))]]);
  }
  planks(c,f,r,w,lo,h,0,wall);
  c.collision.insert([[flat(f.point(r,0)),flat(f.point(w,0)),flat(f.point(w,0,-D)),flat(f.point(r,0,-D))]]);
  skin(c.boards,f,l,r,lo,h,-d,shade);
  c.collision.insert([[flat(f.point(l,0,-d)),flat(f.point(r,0,-d)),flat(f.point(r,0,-D)),flat(f.point(l,0,-D))]]);
  for(const x of [l,r]){
    c.boards.quad(f.point(x,lo),f.point(x,h),f.point(x,h,-d),f.point(x,lo,-d),
      shade,[[0,0],[0,1],[1,1],[1,0]]);
    beam(c.detail,f.point(x,-.27,.049),f.point(x,h,.049),.184,.171,edge);
  }
  beam(c.detail,f.point(l-.48,h-.093,.051),f.point(r+.131,h-.093,.051),.164,.173,beamEnd);
  c.detail.quad(f.point(l,h,0),f.point(r,h,0),f.point(r,h,-d),f.point(l,h,-d),shade);
  c.detail.quad(f.point(l,.061,0),f.point(r,.061,0),f.point(r,.061,-d),f.point(l,.061,-d),col('#79654e'));
  for(const side of [-1,1]){
    const x=u+side*span*.246;
    planks(c,f,x-.65,x+.65,.089,1.972,-d+.012,'#534438');
    plane(c.detail,f,x-.664,x+.665,1.8,1.87,-d+.047,edge);
  }
}

export function localWing(c,kind,p,cap,id){
  const [height,rise,mode,tone,metal,gate]=shapes[kind];
  const y=c.at((p[0][0]+p[2][0])*.5,(p[0][1]+p[2][1])*.5);
  const {bottom,hi}=foundation(c.at,p,y),f=faceAt(p,0,y);
  const w=f.length,D=faceAt(p,1,y).length,h=height+Math.max(.057,hi);
  const open=kind==='gate23'||kind==='arch'||kind==='gate';
  const wall=col(tone),roof=col(metal||cap);
  for(let k=0;k<4;k++){
    const a=faceAt(p,k,y),L=a.length;
    if(!k&&open){
      recess(c,f,kind,bottom,w,h,w*gate,kind==='gate'?3.24:3.49,D,wall);
    }else{
      if(kind==='yard23'||kind==='garden')skin(kind==='garden'?c.log:c.boards,a,0,L,bottom,h,0,wall);
      else planks(c,a,0,L,bottom,h,0,wall);
    }
    plane(c.detail,a,0,L,h-.143,h-.042,.03,kind==='gate23'?pale:edge);
    if((mode==='g'&&k%2===0)||(mode==='l'&&k%2)){
      const p=(x,dh)=>a.point(x,h+dh,.31);
      c.boards.face(p(-.27,0),p(L+.27,0),p(L/2,rise-.03),wall,[[0,0],[0,L/2.5],[rise/2.54,L/5]]);
      for(const u of [-.286,L+.286])beam(c.detail,p(u,-.03),p(L/2,rise+.031),.087,.087,ash);
    }
  }
  if(mode==='o'){
    // Полуцилиндр с открытым торцом виден через высокий штакетник №4.
    for(let j=0;j<12;j++){
      const v=(i,d)=>f.point(w*.5*(1-Math.cos(i*Math.PI/12)),h+rise*Math.sin(i*Math.PI/12),d);
      c.slate.quad(v(j,.11),v(j+1,.11),v(j+1,-D-.09),v(j,-D-.09),roof,
        [[j/6,0],[(j+1)/6,0],[(j+1)/6,D*.4],[j/6,D*.4]]);
      for(const d of [.08,-D-.03])c.b.face(f.point(w/2,h,d),v(j,d),v(j+1,d),d>0?ash:wall);
    }
  }else if(mode==='s'||mode==='x'){
    hippedRoof(c,c.polygon,p,y+h,rise,roof,'shed',wall,null,{highSide:mode==='x'?1:2});
  }else hippedRoof(c,c.polygon,p,y+h,rise,roof,'gable',wall,[f.nx,f.nz,mode==='g'?'across':'along'],{edgeFaces:true});
  if(!open&&gate){
    const width=kind==='shed7'?1.59:kind==='green8'?1.12:kind==='lean'?2.69:kind==='iron'?3.57:kind==='round'?2.98:kind==='blue'?4.44:3.09;
    folding(c,f,w*gate,width,kind==='lean'?h+.298:Math.min(2.287,h-.236),kind);
  }
  if(kind==='green8'){
    // На Калинина у края зелёного ската есть тёмный навес на двух стойках.
    const roof=col('#68796d');
    for(const x of [.109,w*.476,w-.112])beam(c.detail,f.point(x,-.12,.78),f.point(x,h-.066,.78),.11,.116,beamEnd);
    c.slate.quad(f.point(-.211,h+.176,-.41),f.point(w+.211,h+.176,-.41),
      f.point(w+.211,h-.19,1.17),f.point(-.211,h-.19,1.17),roof,[[0,0],[2,0],[2,.7],[0,.7]]);
    window(c,f,w*.263,1.03,1.35,.823,id,{sashes:3,trim:ash});
  }else if(kind==='shed7'){
    // Под общей низкой кромкой видны стойки, доски и наклонный лист шифера.
    planks(c,f,0,w*.225,-.17,h,.16,'#5a7166');
    const x=w*.65;
    c.slate.quad(f.point(x-.33,-.1,.438),f.point(x+.88,-.1,.438),f.point(x+.72,1.58,.068),
      f.point(x-.54,1.58,.068),iron,[[0,0],[.78,0],[.78,.64],[0,.64]]);
    for(let i=0;i<4;i++){
      const a=w*(.78+i*.044);
      beam(c.detail,f.point(a,-.12,.645),f.point(a-.32,h+.38,.12),.118,.216,i%2?edge:beamEnd);
    }
  }else if(kind==='lean'){
    for(const y of [.34,.92,h-.12])plane(c.fine,f,.024,w*.452,y,y+.079,.081,ash);
    beam(c.detail,f.point(-.17,h,.244),f.point(w+.58,h+rise+.055,.244),.117,.093,edge);
  }else if(kind==='iron'){
    for(let j=0;j<35;j++){
      const a=.09+j*.21;
      plane(c.fine,f,a,a+.03,.021,h-.026,.057,shade);
    }
    // Пачка досок и отдельная калитка в левой створке.
    const x=w*gate+.266;
    for(const u of [x,x+1.113])plane(c.fine,f,u,u+.049,.025,h-.32,.132,edge);
    plane(c.fine,f,x,x+1.157,h-.365,h-.312,.137,edge);
    for(let i=0;i<4;i++)block(c.detail,f,.854+i*.064,6.72-i*.164,i*.071-.08,i*.071-.019,.031,.341,beamEnd);
  }else if(kind==='gate'){
    const u=w*.179;
    planks(c,f,u-.44,u+.44,-.08,1.93,.071,'#5c624d');
    plane(c.detail,f,u-.31,u+.31,1.24,1.72,.096,iron);
    block(c.detail,f,u-.72,u+.72,-.166,.209,.03,.68,col('#95765c'));
    c.slate.quad(f.point(u-.9,2.28),f.point(u+.9,2.28),
      f.point(u+.9,2.06,.84),f.point(u-.9,2.06,.84),ash,[[0,0],[1,0],[1,.25],[0,.25]]);
  }else if(kind==='garden'){
    const u=w*.775,d=w>.91*D;
    const trim=id%2?col('#a5b9ae'):pale;
    for(const t of d?[.213,.466]:[.334]){
      const x=t*w;
      window(c,f,x,.832,1.14,1.049,id+Math.round(19*t),{trim,carved:true});
    }
    plane(c.detail,f,u-.564,u+.564,-.14,2.074,.052,trim);
    planks(c,f,u-.464,u+.464,-.15,1.979,.088,'#735843');
    plane(c.fine,f,u-.34,u+.34,1.332,1.81,.109,shade);
    block(c.detail,f,u-.731,u+.731,-.17,.124,.022,.43,beamEnd);
    for(const i of [1,3]){
      const a=faceAt(p,i,y);
      window(c,a,D*.491,.883,1.02,.94,id+i,{trim});
    }
  }
  if(!open)c.collision.insert([p]);
}

export const customWing=kind=>Object.hasOwn(shapes,kind);
