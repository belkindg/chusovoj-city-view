// Магазины на Победы и почтовое отделение на Мира. Привязаны к исходным
// контурам. Для цветовых полей и скатов использована также панорама 2025 г.
import {marketFront} from './west_gorodki_shops.js';
export {pickup,sber,mfc,dorozhnik} from './west_gorodki_shops.js';
export {pobedyCorner} from './west_gorodki_shops_corners.js';
import {col,window as sash,label} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';
import {lettering} from './old_materials.js';
import {parkedCar} from './newtown_parking_cars.js';
import {houseFrame,shell,uv,rect,panel,rod,door,row,roof,sheet,footing,downpipe,
        awning,roundAwning,flue,placard,iron,zinc,pale,black,chalk,charcoal} from './west_gorodki_shapes.js';

const sapphire='#15519c',sienna='#945b42';

function vitrine(c,f,u,w,y,h,n,k,color=chalk){
  panel(c.detail,f,u,w+.23,y-.11,h+.245,.04,color);
  const a=u-w/2,b=u+w/2,t=y+h,hg=y+h*.7;
  for(let i=0;i<n;i++){
    const x=a+i*w/n,dx=w/n;
    newtownPane(c.glass,f,x+.028,x+dx-.028,y,t,.063,k+7*i,'shop');
    if(i)panel(c.detail,f,x,.056,y,h,.084,color);
  }
  panel(c.fine,f,u,w,hg,.052,.078,color);
  rect(c.fine,f,u,w+.275,y-.1,.092,.042,.24,zinc);
  for(const x of [a-.064,b+.064])rect(c.detail,f,x,.084,y-.043,h+.125,.052,.121,color);
}

export function shutter(c,f,u,w,h,y=0,color=iron){
  panel(c.b,f,u,w+.23,y-.11,h+.22,.045,black);
  panel(c.detail,f,u,w,y,h,.064,color);
  for(const x of [u-w/2-.04,u+w/2+.04])
    rect(c.detail,f,x,.105,y,h+.1,.065,.16,charcoal);
  rect(c.detail,f,u,w+.28,y+h,.245,.061,.287,iron);
  for(let i=.48;i<h-.13;i+=.43)panel(c.fine,f,u,w,y+i,.035,.078,charcoal);
  panel(c.fine,f,u,.49,y+.94,.095,.096,black);
}

export function market(c,b){
  const z=houseFrame(c,b),{f,faces,height}=z,len=f.length;
  marketFront(c,b,z);
  // Белый торец с непрерывной лентой остекления над цоколем.
  const side=faces[2];
  for(let j=0;j<8;j++)
    sash(c,side,2.135+2.249*j,2.461,2.073,.793,113+j,{trim:chalk,sashes:3,kind:'shop'});
  door(c,faces[0],5.9,.182,1.123,2.198,charcoal,false);
  awning(c,faces[0],5.9,2.548,1.696,1.087,iron);
  shutter(c,faces[3],10.32,3.822,3.396,.74,'#93989a');
  rect(c.detail,faces[3],10.32,5.445,-.77,1.49,.011,1.628,'#877c6e');
  awning(c,faces[3],10.32,4.316,6.34,2.107,charcoal);
  for(const x of [2.2,4.35,26.2,28.36,30.52])
    sash(c,faces[3],x,2.747,1.44,1.065,Math.round(x*53),{trim:zinc,sashes:1});
  door(c,faces[2],20.19,.24,1.47,2.273,iron,false);
  footing(c,faces[2],20.19,.242,1.92,1.344,null,.814);
  roof(c,f,-.35,len+.34,-26.527,.49,height,.785,b.roof,'gable',true,'#d8dad6',zinc);
  flue(c,f,33.615,-20.241,6.429,1.943,.389,'#545960');
}


// «Ермак», Победы, 25. Высота и четыре ската по снимкам разных лет.
export function ermak(c,b){
  const z=houseFrame(c,b),{f,faces,height}=z;
  shell(c,z,b.wall,.578,'#8d7466',c.brick);
  for(const [j,g]of faces.entries()){
    const m=g.length/2;
    rect(c.detail,g,m,g.length+.096,3.67,.142,.013,.143,sienna);
    panel(c.fine,g,m,g.length,3.555,.068,.049,pale);
    rect(c.detail,g,m,g.length+.242,6.839,.227,.019,.187,'#b38a67');
    if(j!==2)
      row(c,g,j%2?9:6,4.58,1.586,1.643,121+j*17,{trim:'#efe2ce',sashes:2},.672,g.length-.672);
    else sash(c,g,6.59,4.416,1.204,1.685,341,{trim:sienna,sashes:2});
    if(j===3)row(c,g,9,1.689,1.356,1.624,517,{trim:pale},1,g.length-1,[1,2,7]);
    if(j===0)row(c,g,6,1.366,1.734,1.804,252+29*j,
      {trim:pale,kind:'shop'},1,g.length-1,[4,5]);
    if(j===2)row(c,g,6,1.493,1.53,1.506,269,{trim:pale},1,g.length-1,[0,1,4,5]);
    for(const x of [.289,g.length-.289]){
      rect(c.b,g,x,.526,.58,6.268,.007,.063,sienna);
      for(let y=.718;y<6.84;y+=.438)
        panel(c.fine,g,x,.531,y,.061,.069,'#d4a983');
      if(j%2)downpipe(c,g,x,height,'#673c37');
    }
  }
  for(const [u,w]of [[4.21,4.789],[10.22,4.804],[15.231,3.061],[25.741,5.611]])
    vitrine(c,f,u,w,.936,2.243,w>4?3:2,Math.round(u*10),'#e8dccb');
  const x=19.447;
  door(c,f,x,.555,2.228,2.411,'#6c3c38',true);
  footing(c,f,x,.554,3.111,2.971,'#624b3d',1.466);
  roundAwning(c,f,x,3.177,4.159,1.83,.422,'#854238');
  // На всём первом этаже красный пояс. «Ермак» виден на щипце.
  const ruby='#b12836',center=f.length*.5;
  rect(c.b,f,center,f.length+.182,3.384,.962,.171,.345,ruby);
  panel(c.detail,f,center,f.length,3.371,.066,.353,'#702a35');
  lettering(c.letters,f,'МАГНИТ',x+.112,3.882,.369,4.867,.741,chalk);
  lettering(c.letters,f,'АПТЕКА',6.463,3.877,.371,3.283,.626,chalk);
  rect(c.detail,f,4.105,.868,3.342,.932,.367,.434,'#418663');
  panel(c.detail,f,4.105,.661,3.711,.211,.449,chalk);
  panel(c.detail,f,4.105,.211,3.485,.661,.45,chalk);
  // Объёмный знак на отдельной стойке у южного угла площадки.
  const sign=faces[2],sx=1.05;
  rect(c.detail,sign,sx,1.459,-.536,.814,1.835,2.745,'#989187');
  rect(c.detail,sign,sx,.941,.239,2.037,2.064,2.497,ruby);
  lettering(c.letters,sign,'М',sx,1.532,2.507,.793,1.15,chalk);
  placard(c,f,x-1.674,1.477,.143,'#713225');
  label(c,f,29.374,2.633,.106,'25',.677,.37,'#254e71');
  door(c,faces[3],23.916,.46,1.195,2.24,sienna,false);
  footing(c,faces[3],23.916,.463,1.72,2.04,null,.942);
  shutter(c,faces[3],6.219,3.445,2.467,.758,'#8e837a');
  awning(c,faces[3],6.22,3.409,4.09,1.218,iron);
  door(c,faces[2],5.865,.49,1.158,2.311,sienna,false);
  awning(c,faces[2],5.865,2.99,1.78,1.24,'#673934');
  footing(c,faces[2],5.865,.491,1.725,1.942,null,.965);
  roof(c,f,-.521,f.length+.533,-22.016,.546,height,3.664,b.roof,'hip',true,pale,'#543931');
  roof(c,f,center-9.992,center+9.992,-10.357,.669,height,3.201,b.roof,'gable',false,
    '#aa8980','#61434a');
  lettering(c.letters,f,'ЕРМАК',center,8.206,.707,8.518,1.373,chalk);
  flue(c,f,19.76,-10.704,10.107,1.378,.598,'#978473');
}


// Мира, 9. Два этажа, парные белые рамы, старое листовое покрытие
// с красноватой южной частью. Виды из помещений — rutorgi.com/lot/6216042.
export function post(c,b){
  const z=houseFrame(c,b),{faces,f,height}=z;
  shell(c,z,b.wall,.611,'#83796f',c.plaster);
  for(const [j,g]of faces.entries()){
    const n=j%2?7:5, left=.416, right=g.length-.416;
    row(c,g,n,4.526,1.528,1.672,812+j*47,{trim:chalk,sashes:2},left,right);
    row(c,g,n,1.408,1.582,1.67,213+j*17,{trim:pale,sashes:2},left,right,
      j===0?[2]:j===1?[3]:j===3?[1]:[]);
    rect(c.detail,g,g.length*.5,g.length+.23,6.493,.196,.024,.172,'#e0d6c1');
    panel(c.detail,g,g.length*.5,g.length,3.56,.13,.02,'#bcaa8d');
    for(const x of [.192,g.length-.192]){
      rect(c.detail,g,x,.355,.611,5.913,.009,.082,'#ddd0af');
      if(j%2)downpipe(c,g,x+.09,height,'#86786d');
    }
  }
  const x=8.909;
  door(c,f,x,.57,1.79,2.305,sapphire,true);
  footing(c,f,x,.568,2.811,3.215,'#6e6f70',1.46);
  awning(c,f,x,3.063,3.73,1.558,sapphire);
  label(c,f,x,3.761,.095,'ПОЧТА РОССИИ',7.491,.792,sapphire);
  label(c,f,x-1.625,2.241,.081,'618220',1.123,.32,sapphire);
  placard(c,f,x+1.411,1.677,.048,sapphire);
  // Ящик на простенке, щель под металлическим козырьком.
  const a=x+5.076;
  rect(c.detail,f,a,.591,1.109,.745,.034,.273,sapphire);
  rect(c.fine,f,a,.669,1.846,.079,.026,.35,'#23477d');
  panel(c.fine,f,a,.428,1.715,.053,.278,black);
  panel(c.fine,f,a,.363,1.37,.126,.278,chalk);
  label(c,f,1.003,2.81,.063,'9',.524,.334,'#366388');
  for(const [g,u]of [[faces[1],12.396],[faces[3],5.407]]){
    door(c,g,u,.541,1.19,2.22,'#755d46',false);
    footing(c,g,u,.543,1.816,2.452,'#827a67',.947);
    awning(c,g,u,2.913,1.96,1.151,iron);
  }
  // Белые щипцы и перелом на ржавой восточной стороне видны
  // на панораме 2025 года. Ряды жести имеют разную степень коррозии.
  const lf=-.59,r=f.length+.498,front=.469,back=-24.832;
  const d=(lf+r)/2,rise=3.621,P=f.point;
  const peak=v=>P(d,height+rise,v);
  for(const side of [lf,r]){
    const right=side===r;
    for(let i=0;i<26;i++){
      const a=front+(back-front)*i/26,v=front+(back-front)*(i+1)/26;
      const tone=right&&i>=12?(i===22?'#918583':i%4?'#805446':'#9b796b'):
        (i%4===1?'#89878b':'#adb1b4');
      const lower=P(side,height,a);
      sheet(c,[lower,P(side,height,v),peak(v),peak(a)],tone);
      rod(c.fine,lower,peak(a),.033,i%3?'#797877':'#898788');
    }
    rod(c.b,P(side,height,front),P(side,height,back),.138,zinc,.168);
  }
  for(const v of [front,back]){
    const a=P(lf,height,v),b=P(r,height,v);
    c.b.face(a,b,peak(v),col('#dbdcd6'));
    rod(c.detail,a,b,.164,chalk,.179);
    for(const q of [a,b])rod(c.detail,q,peak(v),.201,pale);
  }
  rod(c.b,peak(front),peak(back),.159,'#9f9f9b');
  const g=faces[1],m=12.396;
  roof(c,g,m-1.461,m+1.462,-8.323,-2.504,8.679,1.07,'#8a7c72','gable',false,pale,zinc);
  const p=g.point;
  for(const v of [m-1.361,m+1.365])
    c.detail.face(p(v,8.698,-2.509),p(v,7.747,-2.509),p(v,8.698,-4.84),col('#8f7767'));
  rect(c.detail,g,m,2.76,7.822,.893,-2.609,-2.527,'#756960');
  panel(c.detail,g,m,1.222,8.119,.756,-2.473,charcoal);
  for(let k=0;k<7;k++)panel(c.fine,g,m,1.237,8.157+k*.103,.026,-2.449,zinc);
  flue(c,f,7.491,-6.387,9.316,1.23,.475,'#776c61');
}

// Стоянки видны у въездного магазина, на Победы и в кармане за 39А.
// Типы машин приблизительны, взяты из уже имеющегося местного набора.
const parking=[
  [1427.2,851.9,149,'sedan','#715449'],
  [1427.4,946.8,324,'van','#eee5d4'],
  [1427.6,955.3,49,'vaz2107','#493f3b'],
  [1472.4,942.1,46,'compact','#363d3e'],
  [1346.7,187.2,13,'compact','#79564b'],
  [1351.0,196.5,193,'vaz2109','#d7d5c7'],
  [1353.4,203.6,192,'sedan','#636b6c'],
  [1356.4,208.1,14,'compact','#d6d7cb'],
  [1391.9,213.8,11,'niva','#6c7a79'],
  [644.3,1178.1,51,'sedan','#c0c2b1']
];
export function forecourts(cell){
  for(const [u,v,...model]of parking){
    const xy=uv(u,v),c=cell(...xy);
    parkedCar({b:c.detail,detail:draw=>draw(c.fine),collision:c.collision},
      [...xy,...model],(x,z)=>c.at(x,z)+.05);
  }
}
