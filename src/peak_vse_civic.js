// Общественные здания у станции, Логовой и Спорта. Для зданий,
// обозначенных на карте без назначения, выбраны типичные функции.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { faceTile,notices } from './newtown_faces.js';
import { resident,bicycle } from './peak_life_models.js';
import { baseWalls } from './ne_vse_houses.js';
import { axes, wall, paints, skin, label, patch, strip, roof, stack, pane, doorway, stoop, bench, post,
  stone, green, blue, dark, iron, tar, timber, pale, zinc, cream } from './ne_vse_geometry.js';
import stock from './ne_vse_map.json';
import { shelter } from './peak_vse_stop.js';
import { reading,news } from './peak_vse_reading.js';

const [cypress,mint,straw,fir,clay,creamWood,oxblood,lake,brick,oak,cocoa,gravel,ivory,ochre,white]=paints(
  '#608178 #9dac9b #d9c593 #387466 #ae5e44 #e3d6ad #984634 #547887 #be735a #a47c55 #776047 #c6b394 #e9dfc0 #dbb85f #ece7d5');
const publicTypes={
  store:['С Е Л Ь П О',straw,clay,4.24,2.535,2.35],
  shop:['ПРОДУКТЫ',mint,iron,4.07,2.168,2.04],
  tea:['Ч А Й Н А Я',creamWood,cypress,4.188,1.891,2.105],
  school:['Ш К О Л А',mint,fir,4.31,1.63,1.94],
  bath:['Б А Н Я',oak,tar,3.77,1.04,1.07],
  office:['КОНТОРА',straw,clay,3.966,1.24,1.48]
};

// The recoloured early sign fits exactly inside the retained post office plaque.
export function postalSign(region){
  const {box}=stock.buildings.find(s=>s.kind==='club');
  const b=region.cell(...box),f=wall(box,2,b.at(...box));
  label(b,f,f.length-6.31,2.521,.153,'П О Ч Т А',2.28,.333,'#324579','#f3f2ea');
}
function sceneAt(b,f,a){
  const loc=(u,d,h=0)=>{
    const [x,,z]=f.point(u,0,d);
    return [x,b.at(x,z)+h,z];
  };
  const pos=(u,d)=>{const [x,,z]=loc(u,d);return [x,z];};
  return {
    loc,pos,
    person:(u,d,t,style,k,h=0)=>resident(b.fine,loc(u,d,h),a+t,style,k),
    cycle:(u,d,t,k)=>bicycle(b.fine,loc(u,d),a+t,k),
    seat:(u,d,t,fill)=>bench(b,...pos(u,d),a+t,fill),
    patch:(u,d,w,h,fill,lift)=>patch(b.soil,b.at,[...pos(u,d),w,h,a],fill,lift,1.14),
    path:(pts,w,fill,lift)=>strip(b.soil,b.at,pts.map(p=>pos(...p)),w,fill,lift,1.21)
  };
}
function fascia(b,f,u,y,d,w,text,fill=oxblood){
  block(b.solid,f,u-w/2-.079,u+w/2+.079,y-.364,y+.364,d-.104,d,ivory);
  label(b,f,u,y,d+.016,text,w,.578,fill===oxblood?'#91352c':'#2f6459','#ffedbc');
}
function pediment(b,f,u,p,width,fill,accent,sign,school){
  const a=u-width/2,c=u+width/2,d=school?1.667:1.149;
  const H=p+2.625,hi=H+(school?1.826:1.34),z=d+.44;
  const q=f.point;
  doorway(b,f,u,p,1.46,accent,'double');
  stoop(b,f,u,p,width,d,accent,'bare');
  block(b.solid,f,a-.23,c+.23,H-.115,H,-.026,z,ivory);
  for(const sign of [-1,1]){
    const x=u+sign*(width/2-.113),v=u+sign*(width/2+.193);
    block(b.solid,f,x-.084,x+.084,p,H-.114,d-.235,d-.062,accent);
    for(const h of [p,p+.194,H-.278])block(b.fine,f,x-.124,x+.124,h,h+.125,d-.278,d-.019,cream);
    beam(b.fine,q(x,H-.686,d-.159),q(x-.46*sign,H-.133,d-.159),.074,.091,ivory);
    const X=u+sign*(width/2+.282);
    b.solid.quad(q(X,H,z+.09),q(u,hi,z+.09),q(u,hi,0),q(X,H,0),accent);
    b.solid.quad(q(v,H,z),q(u,hi,z),q(u,hi,0),q(v,H,0),fill);
    beam(b.solid,q(X,H,z+.094),q(u,hi,z+.094),.112,.109,ivory);
  }
  b.solid.face(q(a-.248,H,z),q(c+.248,H,z),q(u,hi,z),fill);
  fascia(b,f,u,H+.281,z+.108,school?2.83:2.473,sign,school?oxblood:fir);
  if(school){
    // Red five-pointed star high in the gable.
    const at=(a,r)=>q(u+Math.sin(a)*r,H+1.133+Math.cos(a)*r,z+.113);
    for(let i=0;i<10;i++)b.solid.face(at(i*Math.PI/5,i%2?.109:.253),at((i+1)*Math.PI/5,i%2?.253:.109),at(0,0),oxblood);
    for(const x of [a+.207,c-.207]){
      beam(b.fine,q(x,p+.99,d),q(x,.996,d+.8),.054,.054,fir);
      beam(b.fine,q(x,p,d),q(x,p+.99,d),.054,.054,fir);
      beam(b.fine,q(x,.155,d+.8),q(x,.996,d+.8),.054,.054,fir);
    }
  }
}
function thoroughfare(b,s,ring){
  const {kind,box,key,doors:[u]}=s;
  const [text,fill,accent,e,w,h]=publicTypes[kind];
  const [X,Z,L,D,a]=box,y=b.at(X,Z),sch=kind==='school',bath=kind==='bath',office=kind==='office';
  const trading=['store','tea','shop'].includes(kind),p=sch?.52:.38;
  const fs=baseWalls(b,s,ring,y,e,p,fill,b.board,true),f=fs[0];
  const skinTone=accent===tar?cream:accent;
  for(const [n,g] of fs.entries()){
    const len=g.length;
    for(const x of [0,len-.205]){
      plane(b.solid,g,x,x+.205,p,e-.08,.036,skinTone);
      plane(b.fine,g,x+.049,x+.156,p+.253,e-.32,.048,cream);
    }
    plane(b.solid,g,0,len,e-.385,e-.122,.043,ivory);
    plane(b.fine,g,0,len,e-.24,e-.192,.052,skinTone);
    if(!n)continue;
    const m=n%2===0?Math.round(L/2.66):sch?3:2;
    for(let i=0;i<m;i++){
      const t=(i+.5)*len/m;
      const rearDoor=n===2&&i===1;
      if(rearDoor){
        doorway(b,g,t,p,1.056,skinTone,'panel');
        stoop(b,g,t,p,1.71,.733,skinTone,'bare');
      }else pane(b,g,t,bath?1.684:1.194,bath?.898:1.261,bath?.811:1.589,key+i*7+n,ivory,sch?'hall':'room','school');
    }
  }
  const gap=sch?2.211:trading?2.073:1.672;
  for(const [a,c] of [[.40,u-gap],[u+gap,L-.40]]){
    const N=sch?4:trading?2:Math.round((c-a)/2.62);
    for(let i=0;i<N;i++){
      const m=a+(c-a)*(i+.5)/N,width=Math.min(w,(c-a)/N-.37);
      const sill=trading?.752:bath?1.591:sch?1.108:1.234;
      pane(b,f,m,sill,width,h,key+i+(m>u?8:0),cream,sch?'hall':trading?'shop':'room',office||bath?'carved':'school');
      for(const side of [-1,1]){
        const X=m+side*(width/2+.108);
        plane(b.fine,f,X-.054,X+.054,sill-.14,sill+h+.125,.066,skinTone);
      }
      if(trading||sch){
        const k=width/2+.197;
        block(b.solid,f,m-k,m+k,sill+h+.109,sill+h+.241,.022,.185,skinTone);
        block(b.solid,f,m-k,m+k,sill-.173,sill-.071,.075,.251,ivory);
        if(trading){
          block(b.solid,f,m-k+.078,m+k-.078,sill-.271,sill-.163,.14,.338,skinTone);
          const colors=[oxblood,cypress,ochre,ivory];
          for(let j=0;j<8;j++){
            const u=m+width*((j+.5)/8-.5);
            plane(b.fine,f,u-.076,u+.076,sill-.161,sill+.044+.093*(j%2),.287,colors[(j+i)%4]);
          }
        }
      }
    }
  }
  if(sch||kind==='store')pediment(b,f,u,p,sch?3.54:3.01,fill,accent,text,sch);
  else{
    doorway(b,f,u,p,1.365,accent,trading?'double':'panel');
    stoop(b,f,u,p,2.47,1.09,skinTone,'post');
    fascia(b,f,u,p+2.996,.217,trading?3.466:2.536,text,bath||office?fir:oxblood);
    const t=u+1.59;
    block(b.fine,f,t-.289,t+.289,1.371,1.98,.036,.102,timber);
    faceTile(b.join,f,t-.249,t+.249,1.419,1.943,.118,notices);
  }
  const rise=sch?2.93:bath?2.213:2.538;
  roof(b,box,y+e,rise,accent,{over:.497,trim:ivory,gable:fill,hip:sch?3.451:trading?2.92:0,drain:-e+.27});
  for(const pos of (sch||trading?[-.311,.348]:[.241])){
    stack(b,box,L*pos,.677,y+e+rise-.894,bath?3.091:1.58,bath?.902:.551,bath?brick:ivory);
  }
  return sceneAt(b,f,a);
}
function produce(b,base,a,index){
  const [x,y,z]=base,f=wall([x,z,.926,.644,a],0,y);
  const tone=[oak,timber,cocoa],fruit=[oxblood,green,ochre,clay];
  const n=index%2+1;
  for(let i=0;i<n;i++){
    const h=i*.376;
    block(b.solid,f,.014,.913,h,h+.344,-.64,-.034,cocoa);
    for(let j=0;j<3;j++)block(b.fine,f,0,.926,h+.131*j,h+.131*j+.108,-.657,.032,tone[(j+index)%3]);
    for(let j=0;j<5;j++){
      const u=.116+.17*j;
      for(let k=0;k<3;k++){
        block(b.fine,f,u-.058,u+.058,h+.334,h+.446+.023*((j+k)%2),-.18-k*.172,-.05-k*.172,fruit[(index+k)%4]);
      }
    }
  }
}
function trade(b,s,q){
  const a=s.box[4],shop=s.kind==='shop',tea=s.kind==='tea';
  const u=s.doors[0],L=s.box[2];
  q.path([[1.025,2.33],[u,2.313],[L-1.03,2.32]],1.579,gravel,.061);
  q.seat(L-2.13,1.039,0,tea?fir:blue);
  if(tea){
    q.person(L-2.13,1.149,-3,'sit',4,.039);
    q.person(L-2.76,2.164,159,'man',6,.061);
    q.cycle(3.371,1.082,-89,4);
    return;
  }
  for(let i=0;i<(shop?2:4);i++)produce(b,q.loc(1.73+i*1.056,.924),a+7,i);
  q.person(u+1.681,2.41,24,'shopper',2,.061);
  if(shop)return;
  q.person(u+2.692,2.839,-107,'woman',3,.061);
  q.cycle(6.318,1.167,-89,2);
  q.person(3.31,4.361,-18,'man',1);
}
function schoolyard(b,q){
  // Narrow timber gym frames beside the western schoolyard.
  q.patch(5.832,7.43,8.63,6.15,gravel,.047);
  q.path([[1.24,3.164],[13.1,3.181],[24.22,3.147]],1.391,gravel,.06);
  for(let i=0;i<4;i++){
    const h=1.188+i*.337;
    const a=q.loc(2.955+i*1.644,6.804,.046);
    post(b.solid,a[0],a[2],a[1]-.133,a[1]+h,.105,fir,true);
    if(!i)continue;
    const c=q.loc(2.955+(i-1)*1.644,6.804,.046);
    beam(b.solid,[c[0],c[1]+h-.397,c[2]],[a[0],a[1]+h-.397,a[2]],.048,.049,ivory);
  }
  for(const d of [8.792,9.417]){
    const a=q.loc(4.135,d,.045),c=q.loc(6.146,d,.045);
    for(const p of [a,c])post(b.solid,p[0],p[2],p[1]-.143,p[1]+1.153,.084,oxblood);
    beam(b.solid,[a[0],a[1]+1.161,a[2]],[c[0],c[1]+1.161,c[2]],.066,.072,timber);
  }
  q.person(8.346,7.215,-117,'schoolboy',4,.047);
  q.person(10.038,3.371,-81,'schoolgirl',3,.06);
  q.person(10.744,2.988,-52,'schoolboy',2,.06);
  q.seat(19.43,1.552,0,cypress);
  q.cycle(22.836,1.067,-87,6);
}

function workshop(b,s,ring){
  const [x,z,L,D,a]=s.box,y=b.at(x,z);
  const fs=baseWalls(b,s,ring,y,4.947,.237,oak,b.board);
  for(const [n,f] of fs.entries()){
    const w=f.length;
    for(let x=.123;x<w;x+=w/5)plane(b.solid,f,x-.065,x+.065,.193,4.798,.052,cocoa);
    if(n){
      const m=n===2?6:3;
      for(let i=0;i<m;i++)pane(b,f,w*(i+.5)/m,2.19,2.145,1.645,s.key+i+2*n,cream,'hall','school');
      continue;
    }
    for(const u of s.doors){
      block(b.solid,f,u-1.982,u+1.982,-.153,3.982,.009,.183,cocoa);
      skin(b.board,f,u-1.832,u+1.832,.086,3.838,.212,cypress,2.219);
      for(const sign of [-1,1]){
        block(b.solid,f,u+sign*1.697-.065,u+sign*1.697+.065,.09,3.879,.192,.252,fir);
        beam(b.solid,f.point(u+sign*1.723,.382,.249),f.point(u+sign*.086,3.48,.249),.117,.087,fir);
      }
      block(b.solid,f,u-.058,u+.058,.058,3.774,.212,.257,tar);
      for(const y of [.322,3.54])block(b.solid,f,u-1.887,u+1.887,y-.055,y+.055,.186,.294,fir);
    }
    for(const u of [1.921,10.774,18.886])pane(b,f,u,1.621,1.956,1.668,s.key,cream,'hall','school');
    fascia(b,f,10.732,3.958,.175,3.973,'СТРОЙДВОР');
  }
  roof(b,s.box,y+4.947,1.727,zinc,{trim:tar,gable:oak,over:.48,drains:[]});
  stack(b,s.box,-6.36,-.73,y+5.823,2.883,.487,brick);
  const q=sceneAt(b,fs[0],a);
  q.patch(L/2,3.355,L-.451,6.891,gravel,.055);
  // Forms, loose rods and stacks of concrete foundation pieces. The yard
  // appears in an oral history of the electrification of this line.
  for(const [u,d,n] of [[2.135,1.89,3],[2.437,4.986,2],[10.317,2.59,2],[18.994,2.253,1]]){
    const [X,Y,Z]=q.loc(u,d,.055),f=wall([X,Z,2.783,1.99,a],0,Y);
    for(const x of [.249,2.336])block(b.solid,f,x,x+.143,-.15,.157,-2,0,timber);
    for(let j=0;j<n;j++){
      const h=j*.416+.147;
      for(let i=0;i<3;i++){
        const z=-i*.673-.075;
        block(b.stone,f,.095,2.719,h,h+.39,z-.581,z,pale);
        block(b.stone,f,.003,.362,h-.022,h+.42,z-.628,z+.054,stone);
        for(const a of [.293,2.47])beam(b.fine,f.point(a,h+.193,z+.01),f.point(a,h+.306,z+.01),.042,.036,iron);
      }
    }
  }
  const [X,Y,Z]=q.loc(10.725,5.444,.055),f=wall([X,Z,2.899,1.238,a],0,Y);
  for(let i=0;i<3;i++){
    const h=i*.165;
    block(b.solid,f,0,2.899,h,h+.097,-1.23,-1.102,timber);
    block(b.solid,f,0,2.899,h,h+.097,-.198,-.044,timber);
    block(b.solid,f,.025,.106,h,h+.097,-1.225,-.05,cocoa);
    block(b.solid,f,2.832,2.913,h,h+.097,-1.225,-.05,cocoa);
  }
  for(let j=0;j<6;j++)block(b.fine,f,.074,2.694,.106,.159,-1.06+j*.126,-1.02+j*.126,iron);
  q.person(8.196,4.508,-73,'man',0,.055);
}

export function civic(b,s,ring){
  if(s.kind==='stop')shelter(b,s);
  else if(s.kind==='library')reading(b,s);
  else if(s.kind==='kiosk')news(b,s,ring);
  else if(s.kind==='work')workshop(b,s,ring);
  else if(publicTypes[s.kind]){
    const q=thoroughfare(b,s,ring);
    if(s.kind==='school')schoolyard(b,q);
    else if(s.kind==='bath'){
      q.seat(3.041,1.235,0,fir);
      q.cycle(12.927,1.084,82,4);
    }else if(s.kind==='office'){
      q.seat(11.313,1.085,0,lake);
      q.cycle(14.687,1.145,-83,5);
    }else trade(b,s,q);
  }else return false;
  return true;
}
