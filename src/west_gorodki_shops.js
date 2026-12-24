// Уличные стороны привязаны к фотографиям, положение задних окон
// и раскладка закрытых деревьями скатов восстановлены приблизительно.
// На фасадах +u идёт влево от наблюдателя.
import {wallFrame} from './architecture.js';
import {col,skin,window as sash,label} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {newtownPane} from './newtown_faces.js';
import {houseFrame,shell,rect,panel,rod,door,row,roof,sheet,footing,
        downpipe,awning,flue,placard,xz,on,lift,chalk,pale,charcoal,
        black,iron,zinc} from './west_gorodki_shapes.js';

const steel='#7e8689', white='#f3f5f4', cherry='#ab1833',sill='#c2c6c8';

// В общем атласе букв есть кириллица и цифры. Латинские надписи
// и контурные знаки набраны плоскими штрихами без новых текстур.
function line(batch,f,u,y,d,points,t,color){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1], [xx,zz]=points[i], dx=xx-x,dz=zz-z;
    const k=t*.5/Math.hypot(dx,dz);
    const P=(a,b,h)=>f.point(u-a+dz*k*h,y+b+dx*k*h,d);
    batch.quad(P(x,z,1),P(xx,zz,1),P(xx,zz,-1),P(x,z,-1),col(color));
  }
}
function mark(c,f,text,u,y,d,w,h,ink){
  const paths={
    W:['0920466089'], I:['4049'], L:['090080'], D:['00095987825000'],
    B:['000959876404','0464826000'], E:['89090080','0474'],
    R:['00096987836404','4480'], S:['891907051474826000'],
    O:['200207296987826020'], Z:['09890080'], N:['00098089']
  };
  const widths=Array.from(text,s=>s==='I'?.38:s==='W'?1.21:1);
  const step=w/widths.reduce((a,b)=>a+b,0);
  let edge=u+w*.5;
  for(let j=0;j<text.length;j++){
    const advance=widths[j]*step,X=edge-advance/2;
    edge-=advance;
    for(const path of paths[text[j]]){
      const xy=[];
      for(let i=0;i<path.length;i+=2)
        xy.push([(+path[i]-4)*advance*.091,(+path[i+1]-4.5)*h/9]);
      line(c.detail,f,X,y,d,xy,h*.155,Array.isArray(ink)?ink[j]:ink);
    }
  }
}
function disc(c,f,u,y,d,r,paint){
  const p=i=>f.point(u+r*Math.sin(i*Math.PI/10),y+r*Math.cos(i*Math.PI/10),d);
  for(let i=0;i<20;i++)c.detail.face(f.point(u,y,d),p(i),p(i+1),col(paint));
}

// Тонкий белый профиль. Для верхних окон магазинов нет фрамуги.
function glass(c,f,u,w,y,h,n,seed,transom=0){
  const l=u-w/2,a=w/n;
  panel(c.detail,f,u,w+.16,y-.08,h+.16,.036,white);
  for(let i=0;i<n;i++){
    const v=l+a*i;
    newtownPane(c.glass,f,v+.028,v+a-.028,y,y+h,.071,seed+i*31,'shop');
  }
  if(transom)panel(c.detail,f,u,w,y+transom,.061,.091,white);
  rect(c.fine,f,u,w+.241,y-.116,.097,.05,.182,sill);
  for(const x of [l-.038,l+w+.038])
    rect(c.detail,f,x,.07,y-.056,h+.113,.06,.124,white);
}

function bin(c,f,u,d){
  const y=on(c,f,u,d)[1]-f.point(0,0)[1];
  for(const x of [u-.199,u+.199])rect(c.fine,f,x,.031,y-.067,.849,d-.023,d+.023,charcoal);
  rect(c.detail,f,u,.342,y+.255,.561,d-.142,d+.142,'#323b41');
  rect(c.fine,f,u,.372,y+.792,.047,d-.155,d+.155,zinc);
  rect(c.fine,f,u,.314,y+.839,.006,d-.124,d+.124,black);
}

// Победы, 21. https://yandex.ru/maps/org/180929443388/
// Между белыми секциями серый профлист. На фото одна дверь под двумя
// вывесками, два яруса остекления справа и высокая надпись «Цветы» слева.
export function marketFront(c,b,z){
  const {faces,f,height,bottom}=z, light='#e3e4e8', dark='#44494e';
  for(const [i,g]of faces.entries()){
    const l=g.length;
    const sections=i===1?[[0,3.49,light],[3.49,23.8,b.wall],[23.8,l,light]]:[[0,l,light]];
    for(const [a,r,paint]of sections){
      const plinth=paint===light?.391:.142;
      skin(c.brick,g,a,r,bottom,plinth,0,dark,1.92,1.21);
      skin(c.metal,g,a,r,plinth,height,0,paint,.584,2.3);
      panel(c.detail,g,(a+r)/2,r-a,plinth,.034,.006,charcoal);
    }
    rect(c.b,g,l*.5,l+.17,height-.163,.189,.007,.148,dark);
    for(const u of [.092,l-.092]){
      panel(c.detail,g,u,.181,.315,height-.39,.014,sill);
      if(i%2)downpipe(c,g,u,height,steel);
    }
  }
  for(const u of [3.485,23.798])
    panel(c.detail,f,u,.062,.118,height-.189,.017,sill);
  for(const [i,x]of [9.19,11.61,19.78,22.32,24.91].entries())
    glass(c,f,x,i<2?2.147:2.303,2.382,.846,3,161+i*7);
  glass(c,f,6.736,2.051,.954,2.274,3,208,1.61);

  // Площадка автостоянки поднимается от стены. У коротких площадок
  // разные глубины, чтобы дальний край оставался над гравием.
  const u=15.32, main=.226;
  door(c,f,u,main,1.258,2.106,'#a9aaae',true);
  newtownPane(c.glass,f,u-.609,u+.322,main+.096,main+2.071,.123,75,'entry');
  newtownPane(c.glass,f,u+.382,u+.624,main+.096,main+2.071,.123,98,'entry');
  panel(c.detail,f,u+.35,.06,main+.02,2.052,.135,sill);
  rect(c.fine,f,u-.448,.042,main+.842,.449,.129,.189,sill);
  footing(c,f,u,main,1.913,.723,null,.723,'#6f7276');
  for(const x of [u-.696,u+.696])
    rect(c.detail,f,x,.12,3.143,.117,.021,.121,white);
  label(c,f,u-1.036,1.397,.062,'8-23',.403,.206,charcoal);
  label(c,f,u-1.036,1.913,.062,'ОЗОН',.591,.298,'#2937a0');
  bin(c,f,u-1.71,.347);
  bin(c,f,u+1.824,.323);
  const x=u+2.593,y=4.819;
  disc(c,f,x,y,.051,.581,white);
  disc(c,f,x,y,.066,.514,cherry);
  lettering(c.letters,f,'5',x,y,.089,.778,1.322,white);
  c.detail.face(f.point(x+.102,y+.393,.11),f.point(x-.36,y+.509,.11),
    f.point(x-.134,y+.302,.11),col('#23814e'));
  lettering(c.letters,f,'ПЯТЁРОЧКА',u-.27,y-.05,.129,4.44,.871,'#be1e2e');
  mark(c,f,'OZON',u-3.65,y-.128,.117,1.879,.311,white);

  const flower=31.12, sillY=.222;
  door(c,f,flower,sillY,1.842,2.17,'#692f30',false);
  newtownPane(c.glass,f,flower-.844,flower-.047,sillY+.116,sillY+2.072,.118,304,'entry');
  footing(c,f,flower,sillY,2.36,.981,null,.981);
  label(c,f,flower,2.902,.091,'ПРОМТОВАРЫ',2.127,.692,'#c38489');
  for(let j=0;j<5;j++)
    lettering(c.letters,f,'ЦВЕТЫ'[j],33.133,4.749-.551*j,.101,.512,.763,'#9f1c30');
  door(c,f,26.994,.192,1.083,2.093,dark,false);
  footing(c,f,26.994,.192,1.33,.38,null,.38);
  door(c,f,4.433,.414,1.124,2.102,'#292934',false);
  footing(c,f,4.433,.414,1.516,.768,null,.768);
  rect(c.detail,f,4.433,1.382,2.706,.362,.031,.123,'#34262a');
  for(let k=0;k<12;k++)
    panel(c.fine,f,4.433+(k-5.5)*.093,.057,2.823,k%5?.107:.17,.133,'#dfb257');
  for(const x of [26.056,27.836,29.466,32.407])placard(c,f,x,1.943,.034,'#a23e40');
  // Узкий служебный вход у торца попал на воздушную панораму 2025 года.
  door(c,f,36.856,.218,1.134,2.105,dark,false);
  awning(c,f,36.856,2.651,1.824,.711,steel);
  footing(c,f,36.856,.218,1.476,.388,null,.388);
  label(c,f,38.287,2.554,.071,'21',.73,.428,'#325d77');
}

// Покатый решётчатый настил вдоль торца входной площадки. Начало и
// конец прохода регистрируются тем же способом, что ступени крыльца.
function sideRamp(c,f,u,d,w,run,y){
  const a=xz(f.point(u,0,d+w)), b=xz(f.point(u,0,d));
  const g=wallFrame(a,b,f.point(0,0)[1]), t=on(c,g,w/2,run,.032)[1]-g.point(0,0)[1];
  const P=(x,v,h=0)=>g.point(x,y+(t-y)*v/run+h,v);
  c.detail.quad(P(0,0),P(w,0),P(w,run),P(0,run),col('#535759'));
  for(let j=0;j<23;j++){
    const q=run*j/23;
    c.fine.quad(P(0,q,.008),P(w,q,.008),P(w,q+.037,.008),P(0,q+.037,.008),col(zinc));
  }
  for(const x of [.049,w-.049]){
    rod(c.detail,P(x,0,-.029),P(x,run,-.029),.073,steel,.096);
    for(const v of [.03,run/2,run-.06])
      rod(c.fine,on(c,g,x,v,-.066),P(x,v,.875),.047,steel);
    for(const h of [.564,.88]){
      rod(c.detail,P(x,0,h),P(x,run,h),.051,'#a6abaf');
      rod(c.detail,P(x,0,h),P(x,-.41,h),.051,'#a6abaf');
      rod(c.fine,P(x,run,h),P(x,run+.073,h-.147),.051,steel);
    }
  }
  c.collision.flight(g,0,w,run/14,run/14,y,(y-t)/14,14);
}

// Две белые рамы с тонкими фигурными решётками на красной кладке.
function bankWindow(c,f,u,seed){
  sash(c,f,u,1.19,1.279,1.577,seed,{sashes:2,trim:white});
  rect(c.detail,f,u,1.697,2.854,.115,.024,.115,'#813926');
  for(let i=0;i<6;i++){
    const x=u+(i-2.5)*.212;
    panel(c.fine,f,x,.017,1.205,1.539,.098,steel);
    if(i===5)continue;
    for(let j=0;j<5;j++)line(c.fine,f,x,1.309+j*.291,.098,
      [[0,0],[.045,.1],[.161,.1],[.212,0]],.015,steel);
  }
}

// Ф. Энгельса, 3. https://yandex.ru/maps/org/86278212739/
// Ось вынесенного кирпичного тамбура и его ширина берутся из контура.
export function sber(c,b){
  const z=houseFrame(c,b),{f,faces,height:h}=z,u=f.length/2;
  shell(c,z,b.wall,.233,'#744835',c.brick);
  for(const g of faces){
    panel(c.detail,g,g.length/2,g.length,h-.218,.084,.016,'#7d3625');
    panel(c.detail,g,g.length/2,g.length,.243,.119,.017,'#84402e');
  }
  bankWindow(c,faces[9],1.509,34);
  bankWindow(c,faces[5],7.62,58);
  for(const v of [1.772,4.482])bankWindow(c,faces[5],v,Math.round(v*10));
  row(c,faces[0],3,1.247,1.38,1.494,98,{trim:white},.54,10.3);
  row(c,faces[1],6,1.239,1.35,1.473,76,{trim:pale},.73,17.817,[4]);
  row(c,faces[4],2,1.289,1.37,1.411,178,{trim:pale});
  door(c,faces[1],13.556,.259,1.084,2.176,'#714532',false);
  footing(c,faces[1],13.556,.262,1.383,1.217,null,.81);
  awning(c,faces[1],13.556,2.649,1.631,1.032,iron);
  roof(c,f,-9.832,7.012,-15.639,-2.341,h,3.137,b.roof,'gable',true,'#724b36',steel);
  // Низкая пристройка на южной стороне двора.
  sheet(c,[f.point(-12.26,h+.079,-9.59),f.point(-12.26,h+.079,-15.471),
    f.point(-9.47,h+.52,-15.471),f.point(-9.47,h+.52,-9.59)],steel);
  rect(c.b,f,-10.731,2.516,h,.22,-15.18,-10.01,'#704a36');
  for(const g of [faces[5],faces[9]])downpipe(c,g,g===faces[5]?.221:g.length-.212,h,steel);
  // Водостоки по бокам тамбура у основного карниза.
  for(const g of [faces[5],faces[9]])
    downpipe(c,g,g===faces[5]?g.length-.256:.208,h,steel);

  const shade='#694732',peak=1.792,lo=-.292,hi=f.length+.292;
  roof(c,f,lo,hi,-6.649,.453,h,peak,'#858b8c','gable',false,shade,charcoal);
  const P=f.point;
  // Доски во фронтоне потемнели под коньком. Их кромки вертикальны.
  for(let j=0;j<23;j++){
    const xy=k=>lo+(hi-lo)*k/23,l=xy(j),r=xy(j+1);
    const top=v=>h+peak*(1-Math.abs(v-u)/(u-lo))-.045;
    const paint=['#86573c','#774934','#76503a','#84563e'][j%4];
    c.detail.quad(P(l,h,.468),P(r-.011,h,.468),P(r-.011,top(r-.011),.468),
      P(l,top(l),.468),col(paint));
  }
  const y=.237;
  rect(c.detail,f,u,1.283,y-.016,2.344,-.016,.082,'#393839');
  rect(c.detail,f,u,1.181,y,2.28,.064,.132,'#606a76');
  panel(c.fine,f,u,.285,1.533,.371,.151,white);
  for(let j=0;j<4;j++)panel(c.fine,f,u,.191,1.781-.043*j,.009,.16,zinc);
  disc(c,f,u+.482,1.278,.173,.042,'#d79624');
  disc(c,f,u,2.993,.084,.126,white);
  footing(c,f,u,y,2.899,2.527,null,1.512,'#595858');
  sideRamp(c,f,u+1.456,.183,1.302,3.073,y);
  bin(c,f,.371,.193);
  const green='#00735f';
  rect(c.detail,f,u,1.868,3.409,.403,.469,.548,white);
  lettering(c.letters,f,'СБЕР',u-.129,3.611,.561,.942,.303,green);
  const ring=[];
  for(let i=0;i<=16;i++){
    const a=Math.PI*(.317+i*.102);
    ring.push([.127*Math.cos(a),.127*Math.sin(a)]);
  }
  line(c.detail,f,u+.482,3.611,.563,ring,.025,green);
  line(c.detail,f,u+.482,3.611,.563,[[-.076,.034],[-.026,-.014],[.115,.093]],.027,green);
  rect(c.fine,f,u-.99,.523,1.491,.485,.052,.088,'#86b348');
  label(c,f,u-.99,1.777,.093,'СБЕР',.522,.169,'#309a68');
  placard(c,f,u+.946,1.532,.055,'#8c4838');
  for(let j=0;j<3;j++)
    panel(c.fine,f,u+.778+j*.187,.154,1.346,.144,.083,j===2?'#e6b62a':'#b0d1dc');
}


// МФЦ, Победы, 9. Со стороны улицы видны светлый
// силикатный кирпич, жёлтый верх фронтона и низкая ограда перед окнами.
// https://core-pht-proxy.maps.yandex.ru/v1/photos/download?photo_id=4RAt8TdoLcUr8AWvCpSC0A&image_size=XXL
export function mfc(c,b){
  const z=houseFrame(c,b),{faces,f,height:h}=z,L=f.length;
  const siding='#947548',wine='#852939',paint='#343c40';
  shell(c,z,b.wall,.412,'#817f7e',c.brick);
  for(const g of faces){
    panel(c.detail,g,g.length/2,g.length,h-.258,.126,.019,'#a85840');
    rect(c.detail,g,g.length/2,g.length+.095,h-.143,.163,.012,.122,'#aaaa9c');
  }
  roof(c,f,-.458,L+.472,-14.289,.511,h,2.846,b.roof,'gable',true,siding,wine);
  // Обратный тамбур входит в план отдельным выступом.
  roof(c,f,13.091,16.746,-16.823,-10.831,h,1.015,b.roof,'gable',false,siding,wine);
  door(c,faces[4],1.62,.41,1.11,2.101,'#604d40',false);
  footing(c,faces[4],1.62,.408,1.614,1.824,null,1.107);
  row(c,faces[2],3,1.376,1.463,1.578,84,{trim:chalk});
  row(c,faces[6],5,1.359,1.512,1.665,816,{trim:chalk});
  row(c,faces[7],4,1.355,1.491,1.68,155,{trim:chalk},1.18,12.92);
  for(const i of [1,7]){
    const g=faces[i],m=g.length/2;
    const P=(u,y)=>g.point(u,h+y,.491);
    const top=u=>2.844*(1-Math.abs(u-m)/(m+.412))-.126;
    for(let j=0;j<64;j++){
      const u=g.length*j/64,w=g.length/64-.019;
      const tint=['#7b6854','#968067','#8e7352','#8f7e60','#857353'][j%5];
      c.detail.quad(P(u,.002),P(u+w,.002),P(u+w,top(u+w)),P(u,top(u)),col(tint));
    }
    rect(c.detail,g,m,.732,h+1.239,.619,.487,.571,charcoal);
    for(let j=0;j<6;j++)panel(c.fine,g,m,.673,h+1.278+j*.088,.03,.586,'#71645d');
  }
  flue(c,f,17.49,-7.31,h+2.53,.621,.414,'#766356');
  for(const i of [0,2,6])for(const x of [.3,faces[i].length-.297])
    downpipe(c,faces[i],x,h,'#76635b');

  // Отдельный узкий вход с торца и тёмная табличка под окном чердака.
  const g=faces[1],side=6.203;
  door(c,g,side,.452,.994,2.184,'#614434',false);
  for(let j=0;j<7;j++)panel(c.fine,g,side-.432+.143*j,.017,.531,2.017,.092,'#48362a');
  rect(c.detail,g,side,1.474,2.745,.114,.045,.302,'#afa38f');
  footing(c,g,side,.451,1.387,1.663,null,.787);
  placard(c,g,3.599,2.025,.048,'#212f33');
  for(const x of [8.519,10.431,12.34])
    sash(c,g,x,1.33,1.209,1.567,Math.round(77*x),{trim:chalk,civic:true});

  // Четыре окна по одну сторону крыльца и четыре по другую.
  const u=12.207;
  for(const [i,v]of [1.876,4.439,7.056,9.639,14.895,17.407,20.123,22.838].entries())
    sash(c,f,v,1.409,1.564,1.634,172+77*i,{trim:white,civic:true,sashes:2});
  door(c,f,u,.575,1.297,2.277,'#693633',false);
  footing(c,f,u,.576,2.359,2.597,paint,1.474);
  roof(c,f,u-1.36,u+1.36,-1.205,1.638,3.086,.652,b.roof,'gable',false,wine,wine);
  for(const x of [u-1.135,u+1.135]){
    rod(c.detail,f.point(x,.567,1.409),f.point(x,3.149,1.409),.066,paint);
    rod(c.fine,f.point(x,2.35,.124),f.point(x,3.127,1.365),.037,paint);
  }
  placard(c,f,u+1.168,1.843,.061,'#6d2925');
  label(c,f,u-1.201,2.362,.054,'МФЦ',.629,.314,'#812e2a');
  label(c,f,L-.688,2.461,.058,'9',.356,.241,'#37495d');

  // Небольшая наклонная стойка и флаг над крыльцом.
  const mast=f.point(u-.804,4.947,.977);
  rod(c.detail,f.point(u-.804,3.157,.187),mast,.041,zinc);
  for(const [i,tint]of [white,'#265394','#b52a35'].entries()){
    const p=(x,y)=>f.point(u-.804-x,4.941-y-.168*x,.977-.44*y+.186*x);
    c.detail.quad(p(0,i*.184),p(.927,i*.184),p(.927,(i+1)*.184),p(0,(i+1)*.184),col(tint));
  }
  // Ограда перед окнами с проходом только к крыльцу.
  for(const [l,r]of [[.48,u-1.428],[u+1.435,L-.468]]){
    const n=Math.ceil((r-l)/.186);
    for(let j=0;j<=n;j++){
      const x=l+(r-l)*j/n,a=on(c,f,x,2.446,-.045);
      rod(c.fine,a,lift(a,j%11?1.021:1.173),j%11?.023:.049,paint);
    }
    for(const y of [.134,.758,.886])
      rod(c.detail,on(c,f,l,2.446,y),on(c,f,r,2.446,y),.038,paint);
  }
  // Доска объявлений справа от лестницы.
  const a=u-2.342;
  for(const v of [a-.712,a+.712])
    rod(c.detail,on(c,f,v,2.249,-.058),f.point(v,2.403,2.249),.047,paint);
  rect(c.detail,f,a,1.712,1.321,1.019,2.205,2.312,'#57493d');
  for(const [i,y]of [1.568,1.643,1.546,1.594].entries())
    panel(c.fine,f,a-.602+i*.387,.275,y,.443,2.324,i%2?'#c2d1d5':pale);
  bin(c,f,u-3.771,2.781);
}


// Победы, 2Г. https://yandex.ru/maps/org/238193710245/
// Ширина на снимке площадки включает боковой пролёт за синими воротами.
// Уличный торец занимает только часть этой ширины. Остальное — навес.
export function pickup(c,b){
  const z=houseFrame(c,b),{f,faces,height:h,bottom}=z;
  const gable=11.019,center=gable*.5,L=f.length,u=5.24,P=f.point;
  const wine='#741d2c',blue='#144c98',eaves='#dae1e4',hBay=3.145;
  for(const [i,g]of faces.entries()){
    const cap=i===3?hBay:h;
    skin(c.plaster,g,0,g.length,bottom,.095,0,'#847665');
    const lower=i%2===0?hBay:cap;
    skin(c.metal,g,0,g.length,.095,lower,0,b.wall,.819,1.857);
    if(i%2===0){
      skin(c.metal,g,i===2?0:L-gable,i===2?gable:L,hBay,h,0,b.wall,.819,1.857);
    }
    for(const x of [.071,g.length-.071])panel(c.detail,g,x,.117,.092,lower-.1,.018,eaves);
  }
  // Двускатная часть и пристроенное слева продолжение ската.
  roof(c,f,-.433,gable+.38,-39.661,.766,h,2.742,b.roof,'gable',false,b.wall,white);
  const span=5.917;
  c.metal.face(P(center-span,h,.778),P(center+span,h,.778),P(center,h+2.729,.778),
    col(b.wall),[[0,0],[14.33,0],[7.165,2.73]]);
  for(const x of [center-span,center+span]){
    rod(c.detail,P(x,h,.809),P(center,h+2.729,.809),.103,eaves,.243);
    rod(c.fine,P(x,h+.143,.817),P(center,h+2.873,.817),.049,charcoal);
  }
  sheet(c,[P(-.232,h-.009,1.091),P(gable+.233,h-.009,1.091),
    P(gable-.281,h+.291,.795),P(.281,h+.291,.795)],'#921a26',1.947);
  rect(c.detail,f,center,gable+.43,h-.136,.122,.766,1.117,eaves);
  const brim=L+.262;
  sheet(c,[P(brim,hBay,.468),P(brim,hBay,-39.61),
    P(gable-.115,h-.134,-39.61),P(gable-.115,h-.134,.468)],b.roof);
  for(const d of [0,-39.2]){
    // Низкий торец складского пролёта по уклону крыши.
    c.b.face(P(gable,hBay,d),P(brim,hBay,d),P(gable,h-.134,d),col(b.wall));
  }
  rod(c.b,P(gable-.102,h-.179,.461),P(brim,hBay-.048,.461),.158,eaves,.197);
  skin(c.metal,f,gable,L,bottom,2.569,.074,blue,.735,1.802);
  panel(c.detail,f,(L+gable)/2,L-gable,2.533,.091,.11,'#184072');
  for(const x of [gable+.042,L-.088,(L+gable)/2])
    rect(c.detail,f,x,.091,.016,2.574,.089,.176,'#385779');
  // Линия входа, два окна по три стекла, короб рольставни над каждым.
  for(const [x,w]of [[2.552,2.059],[8.021,2.127]]){
    glass(c,f,x,w,1.196,1.314,3,Math.round(131*x));
    rect(c.detail,f,x,w+.261,2.563,.179,.013,.173,eaves);
    for(const v of [x-w*.5-.056,x+w*.5+.053])
      rect(c.fine,f,v,.082,1.136,1.433,.056,.151,'#d0d6d7');
  }
  rect(c.detail,f,u,1.169,.043,2.219,.021,.078,'#a0977a');
  rect(c.detail,f,u,1.049,.072,2.102,.081,.145,wine);
  rect(c.fine,f,u-.443,.041,1.125,.079,.147,.191,zinc);
  footing(c,f,u,.086,1.54,1.391,null,.752);
  roof(c,f,u-.923,u+.921,-.042,1.147,2.493,.658,wine,'gable',false,white,'#9c9490');
  label(c,f,10.336,2.967,.071,'ПОБЕДЫ 2Г',.823,.233,'#294878');
  mark(c,f,'WILDBERRIES',7.917,3.177,.123,3.218,.312,
    ['#ef2976','#f22570','#ed226e','#e32780','#db2383','#cb2386',
     '#b72491','#a52b93','#953094','#8c3298','#7538a3']);
  rect(c.detail,f,u-.958,.393,1.536,.456,.036,.093,'#bd2b83');
  panel(c.fine,f,u-.958,.378,1.536,.052,.106,white);
  mark(c,f,'WB',u-.958,1.794,.113,.299,.147,white);
  // Контур ёлочки на фронтоне, хорошо заметный со стороны перекрёстка.
  for(const [i,r]of [.37,.537,.667].entries()){
    const a=5.519-i*.426;
    line(c.detail,f,center,a,.825,[[0,0],[-r,-.419],[0,-.345],[r,-.419],[0,0]],.021,'#716d52');
  }
  line(c.detail,f,center,4.32,.827,[[-.043,0],[-.043,-.217],[.043,-.217],[.043,0]],.021,iron);
  // Вход с автостоянки остаётся напротив прежней дорожки.
  const side=faces[3];
  door(c,side,19.82,.133,1.362,2.159,'#584e49',true);
  footing(c,side,19.82,.135,1.79,1.485,null,1.049);
  awning(c,side,19.82,2.617,3.449,1.164,wine);
  row(c,side,7,1.176,1.917,1.28,386,{trim:white,sashes:3},.494,38.683,[3]);
  row(c,faces[1],7,1.778,1.547,.912,58,{trim:white,sashes:2},1.005,38.206);
  door(c,faces[0],10.835,.131,1.731,2.24,charcoal,false);
  for(const g of [faces[1],side])for(const x of [.196,g.length-.195])
    downpipe(c,g,x,g===side?hBay:h,steel);
}

// Энгельса, 42. Щипец входа из тёмной доски, над ним рамка
// снегозадержателя. Стена вдоль Куйбышева глухая до сарая.
export function dorozhnik(c,b){
  const z=houseFrame(c,b),{faces,f,height:h,p,Y,bottom}=z;
  const facade=wallFrame(p[2],p[7],Y),width=facade.length;
  const dark='#452821',slate='#707f83',warehouse='#6f4d3c';
  for(const [i,g]of faces.entries()){
    const front=i>=3&&i<=5,cap=front?2.678:h;
    skin(c.plaster,g,0,g.length,bottom,.268,0,'#c0b29d');
    // Вертикальные доски. На юго-западной стене по снимку нет проёмов.
    c.boards.quad(g.point(0,.268),g.point(g.length,.268),
      g.point(g.length,cap),g.point(0,cap),col(front?dark:b.wall),
      [[0,0],[0,g.length/2.438],[2,g.length/2.438],[2,0]]);
    if(front)continue;
    panel(c.detail,g,g.length/2,g.length,.978,.057,.019,white);
    panel(c.b,g,g.length/2,g.length,.28,.69,.015,dark);
    for(const x of [.093,g.length-.093])
      rect(c.detail,g,x,.167,.275,cap-.305,.022,.092,dark);
  }
  const u=f.length/2;
  roof(c,f,-.224,f.length+.224,-2.283,.334,2.679,.783,slate,'gable',false,dark,slate);
  door(c,f,u,.092,1.081,2.173,'#737579',false);
  panel(c.fine,f,u,.368,1.965,.116,.098,'#356455');
  footing(c,f,u,.099,1.389,1.221,null,.694);
  const blue='#294679';
  label(c,facade,2.912,3.032,.052,'ДОРОЖНИК',2.142,.481,blue);
  label(c,facade,.772,2.911,.094,'ЭНГЕЛЬСА 42',1.067,.26,blue);
  const x=3.453;
  sash(c,facade,x,1.998,1.213,.576,55,{trim:white,sashes:2});
  for(let k=0;k<9;k++)panel(c.fine,facade,x+(k-4)*.142,.017,2.023,.516,.1,steel);
  panel(c.fine,facade,x,1.225,2.263,.017,.101,zinc);
  sash(c,faces[5],1.219,1.726,.927,.316,156,{trim:white,sashes:1});
  placard(c,facade,9.646,2.651,.105,'#896259');

  // Корпус разделён поперёк. На аэрофото хорошо различим
  // жестяной скат заднего склада за бордовой вальмовой крышей.
  roof(c,facade,-.483,width+.503,-11.851,.469,h,1.968,b.roof,'hip',false,dark,white);
  roof(c,facade,-.309,width+.323,-15.438,-11.415,h,.853,'#7c7771','gable',true,warehouse,dark);
  for(const [i,l,r]of [[2,0,4.863],[6,0,3.042],[1,3.644,15.203],[7,0,11.538]]){
    const g=faces[i];
    rect(c.detail,g,(l+r)/2,r-l+.041,h-.211,.236,.016,.322,white);
    panel(c.fine,g,(l+r)/2,r-l,h-.265,.061,.061,sill);
  }
  for(const [i,l,r]of [[1,0,3.621],[7,11.561,15.197]]){
    const g=faces[i];
    skin(c.metal,g,l,r,.261,h,.101,warehouse,.732,1.327);
    panel(c.detail,g,(l+r)/2,r-l,.968,.054,.116,pale);
    rect(c.detail,g,(l+r)*.5,1.718,.191,2.456,.107,.165,'#634533');
    for(const sign of [-1,1])
      rect(c.fine,g,(l+r)*.5+.132*sign,.047,1.026,.247,.166,.207,zinc);
  }
  const P=facade.point;
  for(const y of [h+.537,h+.705])
    rod(c.detail,P(1.124,y,-.548),P(9.091,y,-.548),.029,charcoal);
  for(const v of [1.184,2.857,4.564,6.26,7.974,9.043]){
    rod(c.detail,P(v,h+.238,-.405),P(v,h+.784,-.548),.032,charcoal);
    rod(c.fine,P(v,h+.784,-.548),P(v,h+.423,-.893),.037,charcoal);
  }
  // Бетонный бордюр полосы земли сбоку, глухая стена над ним.
  const edge=faces[7];
  for(let j=0;j<8;j++){
    const t=.511+.953*j,y=on(c,edge,t,.726,.163)[1]-Y;
    rect(c.detail,edge,t,.949,y-.372,.382,.096,.857,'#b5a695');
    rect(c.detail,edge,t,.9,y,.048,.165,.786,'#715740');
  }
}
