import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { entry, light, mix, paint, plaque, solid, tone } from './newtown_forms.js';
import { apron, point, rectangle, rel } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { balcony, bench, boards, carved, chevrons, diamond, fence, firewood,
  iron, lawn, milk, obstacle, panel, path, roof, rosette } from './city_musa_forms.js';

function gableBoards(c,f,h,rise,color,bent=false){
  const W=f.length*.5;
  c.detail(b=>{
    for(let u=.1;u<f.length;u+=.159){
      const q=Math.min(u,f.length-u)/W;
      const t=bent?(q<.38?.535*q/.38:.535+.465*(q-.38)/.62):q;
      plane(b,f,u,u+.015,h,h+t*rise,.015,tone(color,.66));
    }
  });
}

function dish(c,f,u,v,d){
  const p=(a,r)=>f.point(u+r*Math.cos(a),v+r*Math.sin(a),d+.18+r*.7);
  const center=f.point(u,v,d+.18);
  for(let j=0;j<16;j++)c.b.face(center,p(j*Math.PI/8,.313),p((j+1)*Math.PI/8,.313),milk);
  beam(c.b,f.point(u,v,d),center,.054,.054,iron);
  beam(c.b,p(-Math.PI/2,.313),f.point(u,v-.126,d+.565),.032,.032,iron);
}

// Мусинская, 41. Ломаный скат над домом, пониженная боковая часть.
// Гаражи с обеих сторон палисадника имеют собственные контуры на карте.
export function musinskaya(c,r,Y,f){
  const hull=r.slice(0,4),side=[r[6],r[0],r[4],r[5]];
  const wood='#9e5440',top='#cb9160',blue='#47738c',slate='#845451';
  const [,east,back,west]=solid(c,hull,Y,3.62,wood,'b',.53,'#a49d8e');
  roof(c,f,13.02,3.62,4.17,slate,top,'#714343',{bent:true,over:.225,out:1.14,back:.43,seams:.59,rear:[r[3],r[2]]});
  // Обшивка под выступом крыши и карниз с белой каймой.
  gableBoards(c,f,3.62,4.17,top,true);
  const w=f.length,m=w*.5;
  for(const u of [.057,w-.057])block(c.b,f,u-.056,u+.056,.39,3.6,.018,.091,paint('#6b4640'));
  chevrons(c,f,[0,1.53,4.51,7.39,w],.538,3.59,wood);
  for(const u of [2.92,6.12])carved(c,f,u,1.2,1.44,1.56,milk,blue);
  for(const u of [4.55,7.71])rosette(c,f,u,2.04,.72,blue);
  rosette(c,f,1.846,2.068,.409,blue);
  // Вход у внутреннего угла гаража выходит на узкую дорожку.
  entry(c,f,.995,.55,.92,2.06,'#9a4e38',.021,false);
  block(c.b,f,.342,1.655,2.76,2.862,-.04,.69,paint('#6d6860'));
  c.detail(b=>{
    for(const x of [.465,1.525])for(let y=.67;y<2.6;y+=.138)diamond(b,f,x,y,.072,.074,.169,milk);
  });
  balcony(c,f,.34,w-.34,3.63,.004,.915,milk,milk,'#817869',.165);
  carved(c,f,m,4.15,2.41,1.52,milk,blue,3);
  plane(c.b,f,m-1.09,m-.438,3.638,4.22,.15,milk);
  plane(c.b,f,m-.997,m-.527,3.725,4.17,.159,paint('#66716d'));
  for(const u of [1.58,3.53,5.35,7.09]){
    beam(c.b,f.point(u,3.464,.827),f.point(u,3.127,.031),.119,.159,milk);
    rosette(c,f,u,3.236,.391,blue);
  }
  block(c.b,f,1.986,6.605,6.126,6.182,.009,.066,paint('#947761'));
  light(c,f,m,6.82,.41,.4,1,0,paint('#81513d'));
  plaque(c,f,m,6.574,.106,'41',.449,.243);
  for(const [face,xs]of [[east,[2.03,5.39,9.48]],[back,[2.41,6.78]],[west,[2.39]]]){
    boards(c,face,0,face.length,.542,3.62,wood,true,.19);
    for(const x of xs)light(c,face,x,1.236,1.32,1.443,2,3,milk,0,true);
  }
  const [, ,rear,outer]=solid(c,side,Y,2.748,'#8f4c3e','b',.38);
  lean(c,side,Y,2.748,.638,1,'#7a6b65','#8f4c3e',.123);
  light(c,rear,2.1,1.19,1.21,1.234,2,1,milk);
  light(c,outer,2.19,1.27,1.47,1.16,2,3,milk);
  // Палисадник с сеткой тянется между двумя гаражами по направлению улицы.
  const a=point(f,.13,11.904),b=point(f,14.487,9.667),e=wallFrame(a,b,Y);
  fence(c,point(e,1.455,0),b,1.09,'chain','#504938');
  fence(c,point(e,1.455,0),point(e,1.82,-1.29),1.08,'chain','#504938');
  bench(c,e,2.232,4.131,.414,'#b6cabd');
  apron(c,[point(f,.377,1.091),point(f,1.62,1.091),point(e,1.379,2.344),point(e,.152,2.344)],'#ae9a79',.043);
  lawn(c,f,1.664,13.786,.122,9.54,'#85935a');
  const treeBed=rectangle(f,2.112,8.952,1.54,3.672);
  apron(c,treeBed,'#746545',.026);
  c.detail(b=>{
    const colors=['#ba5359','#d298a2','#f4ca8e','#aa5668'].map(paint);
    for(let j=0;j<42;j++){
      const u=2.306+(j%14)*.487+.123*Math.cos(j),d=1.73+(j%3)*.774;
      const y=rel(c,f,u,d),t=y+.482+.315*Math.cos(j*.78);
      beam(b,f.point(u,y,d),f.point(u+.07,t,d),.022,.022,paint('#526735'));
      diamond(b,f,u+.069,t,.078,.068,d,colors[j%4]);
      diamond(b,f,u-.007,t-.171,.096,.062,d,paint('#759243'));
    }
  });
}

// Школьная, 51. Флигели примыкают к разным местам длинного сруба.
// Под синим фронтоном расположен низкий застеклённый парник.
function coldFrame(c,f,l,r){
  const A=.11,D=1.396;
  const low=Math.min(...[l,r].map(x=>rel(c,f,x,D)))-.081;
  const gl=paint('#879e9e'),slat=paint('#cec9b4');
  block(c.b,f,l,r,low,.654,A,D,gl);
  const p=(x,d)=>f.point(x,1.019-(d-A)*.267,d);
  c.b.quad(p(l,A),p(l,D),p(r,D),p(r,A),paint('#b7c5c3'));
  for(const x of [l,r])c.b.face(p(x,A),p(x,D),f.point(x,.65,A),gl);
  c.detail(b=>{
    for(let i=0;i<=8;i++){
      const u=l+(r-l)*i/8;
      beam(b,p(u,A),p(u,D),.043,.061,slat);
      beam(b,p(u,D),f.point(u,low,D),.059,.044,slat);
    }
    for(const d of [A,D])beam(b,p(l,d),p(r,d),.062,.054,slat);
  });
  obstacle(c,f,l,r,A,D);
}

export function school(c,r,Y,f){
  const [a,b,l,L,R,t,h,e]=r,front=f.length,M=front/2;
  // Короткое правое крыло глубже левого. У задней стены разделяем
  // исходную грань по осям обоих боковых фасадов.
  const leftEnd=mix(R,t,3.86/15.46),rightEnd=mix(R,t,1-3.01/15.46);
  const body=[a,b,leftEnd,rightEnd],west=[l,L,R,leftEnd],east=[h,e,rightEnd,t];
  const board='#864238',sky='#2383ae',green='#278550',trim='#add277';
  const [,side,rear,end]=solid(c,body,Y,3.686,board,'b',.672,'#d8d6c3');
  roof(c,f,17.653,3.686,3.111,green,sky,trim,{over:.53,out:.054,seams:.41,rear:[rightEnd,leftEnd]});
  gableBoards(c,f,3.686,3.111,sky);
  chevrons(c,f,[0,2.111,4.208,6.319,front],.673,3.675,board);
  for(const g of [side,end])chevrons(c,g,[0,3.75,7.53,11.29,14.68,g.length],.677,3.626,board);
  for(const g of [f,side,end]){
    block(c.b,g,-.054,g.length+.04,3.188,3.427,-.105,.174,paint('#598d51'));
    for(const x of [.132,g.length-.132]){
      block(c.b,g,x-.088,x+.088,.536,3.22,.011,.078,paint('#5c3733'));
      for(const t of [-.088,.088])beam(c.b,g.point(x+t,.515,.083),g.point(x+t,3.25,.083),.036,.04,paint('#84bbca'));
    }
  }
  for(const [g,windows] of [[f,[2.017,4.19,6.351]],[side,[2.24,5.586,8.691]],
      [end,[10.293,13.634]],[rear,[1.81,5.90]]]){
    for(const u of windows){
      const w=.996;
      light(c,g,u,1.275,w,1.601,1,3,milk);
      block(c.b,g,u-w*.5-.18,u+w*.5+.18,2.863,2.994,.035,.183,milk);
      for(const x of [u-w*.5-.028,u+w*.5+.028])plane(c.b,g,x-.067,x+.066,1.219,2.866,.086,milk);
      plane(c.b,g,u-w*.5,u+w*.5,2.417,2.482,.089,milk);
    }
  }
  const eastFaces=solid(c,east,Y,2.794,'#82503c','b',.446);
  lean(c,east,Y,2.794,.619,1,'#357460','#874e3b',.15);
  const westFaces=solid(c,west,Y,2.813,'#9d684b','b',.403);
  lean(c,west,Y,2.813,.523,3,'#937164','#9d684b',.151);
  entry(c,eastFaces[0],1.481,.542,1.041,2.015,'#406781',.012,true);
  light(c,westFaces[0],1.51,1.14,1.43,1.25,2,3,milk);
  const p=f.point;
  // Отдельный небольшой конёк накрывает балкон над козырьком.
  const blue=paint('#65accc'),lBlue=paint('#88c6dd');
  const l0=M-1.16,r0=M+1.163;
  c.b.quad(p(-.034,3.676,.947),p(front+.04,3.676,.947),p(front+.04,4.014,-.015),p(-.034,4.014,-.015),lBlue);
  beam(c.b,p(-.042,3.672,.949),p(front+.042,3.672,.949),.086,.096,lBlue);
  plane(c.b,f,l0,r0,3.847,5.621,.031,paint('#275f79'));
  light(c,f,M+.294,4.188,1.132,1.366,2,0,lBlue,.037);
  plane(c.b,f,M-1.026,M-.386,3.879,5.604,.062,paint('#934c3e'));
  balcony(c,f,l0,r0,3.954,.024,1.095,blue,lBlue,blue,.236);
  for(const x of [l0,r0]){
    block(c.b,f,x-.065,x+.065,3.916,5.97,1.04,1.17,blue);
    c.b.quad(p(x,5.918,.018),p(x,5.918,1.148),p(x,5.711,1.148),p(x,5.711,.018),blue);
  }
  const recess=panel(f,l0,r0,1.124);
  roof(c,recess,1.116,5.951,.971,green,sky,trim,{over:.217,out:.208,back:0,seams:.45});
  for(const g of [M-1.11,M+1.11])beam(c.b,p(g,5.911,1.142),p(M,6.887,1.142),.081,.093,paint('#6ca8c0'));
  const antenna=paint('#504d45');
  beam(c.b,p(M,4.456,1.249),p(M,8.935,1.436),.051,.048,antenna);
  c.detail(batch=>{
    const t=(x,y)=>p(M+x,y,1.425);
    for(const i of [-1,1])beam(batch,t(.238*i,8.766),t(.238*i,9.17),.023,.025,antenna);
    for(const v of [8.766,9.17])beam(batch,t(-.238,v),t(.238,v),.023,.025,antenna);
    for(let u=.12;u<front;u+=.111)beam(batch,p(u,3.676,.945),p(u,4.014,-.015),.019,.028,blue);
  });
  block(c.b,f,5.625,6.167,4.91,6.69,-8.003,-7.41,milk);
  block(c.b,f,5.56,6.224,6.653,6.824,-8.063,-7.348,iron);
  plaque(c,f,.311,2.957,.121,'51',.418,.225);
  coldFrame(c,f,1.064,7.89);

  lawn(c,f,.017,14.175,.051,4.317,'#94a366');
  lawn(c,f,-4.317,-.091,-9.461,4.292,'#939957');
  const A=[-6808.109,-365.174],B=[-6826.586,-366.814];
  const edge=wallFrame(A,B,Y),g='#6ba688',q=(x,d=0)=>point(edge,x,d);
  fence(c,A,q(1.07),1.237,'pickets',g,{points:true});
  fence(c,q(2.258),B,1.237,'pickets',g,{points:true});
  fence(c,q(1.07),q(.651,-1.134),1.215,'pickets',g,{points:true});
  path(c,f,-3.302,-2.112,-8.864,6.464,'#aca189');
  apron(c,[point(f,-3.292,-8.735),point(f,-1.06,-8.735),point(f,-1.06,-7.464),point(f,-3.292,-7.464)],'#ab9d83',.058);
  bench(c,edge,2.479,4.538,.352,g,false);
  firewood(c,edge,4.774,12.695,1.555,1.304,1.434);
}

// Фрунзе, 18. На панораме августа 2025 г. у дома уже общий серый скат
// над старой жёлтой обшивкой и новой, ещё светлой торцевой пристройкой.
export function frunze(c,r,Y,f){
  const yellow='#dba631',wood='#d7b177',cap='#454c53';
  const w=f.length;
  const [,,back,east]=solid(c,r,Y,3.481,yellow,'b',.444,'#908d7e');
  const extension=rectangle(f,w-.025,w+3.46,-7.85,0);
  const [facade,side,rear]=solid(c,extension,Y,3.451,wood,'b',.36,'#989183');
  c.collision.insert([extension]);
  const gable=wallFrame(point(f,w+3.46,0),point(f,w+3.46,-7.85),Y);
  roof(c,gable,w+3.46,3.481,2.798,cap,wood,'#655844',{over:.519,out:.514,seams:.728,tiles:true,backFace:yellow});
  for(const g of [f,east,back])boards(c,g,0,g.length,.45,3.48,yellow,true,.133);
  for(const g of [facade,side,rear])boards(c,g,0,g.length,.366,3.479,wood,true,1.209);
  for(const x of [2.333,8.489])light(c,f,x,1.263,1.517,1.351,2,3,milk);
  light(c,east,3.902,3.872,2.132,1.075,3,0,milk,.052);
  light(c,east,3.131,1.244,1.351,1.341,2,0,milk);
  for(const u of [3.412,7.77])light(c,back,u,1.29,1.324,1.24,2,2,milk);
  for(const u of [.083,w-.084])block(c.b,f,u-.064,u+.064,.35,3.419,-.012,.071,paint('#49634f'));
  dish(c,f,1.066,2.586,.013);
  block(c.b,side,-.022,side.length+.055,3.067,3.191,.003,.093,milk);
  for(const u of [2.24,5.672]){
    block(c.b,side,u-.404,u+.404,3.365,4.741,.023,.081,paint('#e5d1a2'));
    beam(c.b,side.point(u-.4,3.415,.091),side.point(u-.4,4.72,.091),.027,.031,iron);
  }
  entry(c,side,2.414,.286,.943,2.091,'#633e2d',0,false);
  // На августовском кадре у торца ещё стоит лестница к люку чердака.
  const base=rel(c,side,5.718,1.061);
  const pole=(u,t)=>side.point(u,base+(3.838-base)*t,1.065-.913*t);
  for(const x of [5.447,5.984])beam(c.b,pole(x,0),pole(x,1),.047,.068,paint('#885f38'));
  for(let i=1;i<=12;i++)beam(c.b,pole(5.448,i/13),pole(5.971,i/13),.041,.044,paint('#835531'));
  obstacle(c,side,5.424,6.012,.16,1.087);
  lawn(c,f,-2.51,11.944,.059,3.817,'#879252');
  const A=[-6470,170.8],B=[-6492.382,182.792],D=[-6473.454,159.397];
  const edge=wallFrame(A,B,Y),q=(x,d=0)=>point(edge,x,d),tin='#393638';
  // Небольшие кусты закрывают нижнюю часть южной стены. Высокие
  // секции сдвижных ворот доходят до новой торцевой стены.
  fence(c,A,q(14.06),1.30,'tin',tin,{pitch:.187});
  fence(c,A,D,1.615,'tin',tin,{pitch:.174});
  fence(c,q(14.06),q(19.364),1.878,'tin',tin,{pitch:.159});
  fence(c,q(23.813),B,1.878,'tin',tin,{pitch:.159});
  fence(c,q(14.869,-.149),q(19.341,-.149),1.802,'tin','#423e3e',{pitch:.162});
  path(c,edge,19.214,23.887,-10.79,2.056,'#a89e8d');
  path(c,side,1.717,3.156,.296,2.513,'#b5a794');
}
