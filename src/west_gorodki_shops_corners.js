// Перекрёстки Победы на воздушной панораме Яндекса в сентябре 2025.
// https://yandex.ru/maps/?l=stv%2Csta&panorama%5Bpoint%5D=57.12169167%2C58.16881944&panorama%5Bdirection%5D=292%2C-20
// С востока видны скаты, торцы, примыкания и цвет отделки.
// Входы с противоположной стороны привязаны к существующим проходам.
// Раскладка незаметных с воздуха окон и дверей приблизительная.
import {col,skin,window as sash,label} from './ne_pol_houses.js';
import {houseFrame,shell,rect,panel,rod,door,roof,sheet,footing,row,
        downpipe,awning,flue,placard,chalk,pale,charcoal,
        iron,zinc} from './west_gorodki_shapes.js';

const red='#9a3440',brown='#43322f', dark='#3f4443';

function address(c,f,v,y,n){
  label(c,f,v,y,.082,n,n.length===1?.42:.527,.293,'#284e69');
}

function entrance(c,f,u,width=1.187,y=.218,paint=dark){
  door(c,f,u,y,width,2.134,paint,true);
  footing(c,f,u,y,width+.744,1.87,null,1.129);
  awning(c,f,u,y+2.43,width+.792,1.264,paint);
}

// Победы, 2. Большая сплошная красная кровля с севера. Более низкое
// крыло имеет небольшой сдвиг к востоку и ещё один скат в южном торце.
function doubleStore(c,b,z){
  const {faces,f,height:h,bottom}=z,L=f.length,P=f.point;
  const front=14.833;
  for(const [i,g]of faces.entries()){
    const top=[0,1,7].includes(i)?h:h-.407;
    skin(c.plaster,g,0,g.length,bottom,.293,0,'#716766');
    skin(c.metal,g,0,g.length,.293,top,0,b.wall,.825,1.811);
    if(i===6)skin(c.metal,g,front,L,top,h,0,b.wall,.825,1.811);
    if(i===6){
      panel(c.detail,g,front/2,front,top-.173,.137,.032,red);
      panel(c.detail,g,(L+front)/2,L-front,h-.173,.137,.032,red);
    }else panel(c.detail,g,g.length/2,g.length,top-.173,.137,.032,red);
  }
  // Скаты перпендикулярны стыку. Нижняя секция частично
  // уходит под верхнюю в месте смещения двух прямоугольников.
  roof(c,f,front-.223,L+.328,-14.124,.393,h,1.587,b.roof,'gable',true,pale,red);
  roof(c,f,1.389,front+.106,-16.577,.377,h-.407,1.672,'#8c4352','gable',true,pale,red);
  sheet(c,[P(-.298,h-.407,.337),P(-.298,h-.407,-12.966),
    P(1.822,h+.04,-12.966),P(1.822,h+.04,.337)],'#742737');
  for(const d of [0,-12.728])
    c.b.face(P(0,h-.41,d),P(1.733,h-.41,d),P(1.733,h-.021,d),col(pale));
  const u=17.474;
  entrance(c,f,u,1.714,.281,red);
  for(const [i,v]of [4.161,7.795,11.727,21.614,25.436,29.098,32.769].entries())
    sash(c,f,v,.963,2.416,1.792,102+i*8,{kind:'shop',sashes:3,trim:chalk});
  rect(c.detail,f,24.862,9.754,2.996,.492,.041,.165,red);
  address(c,f,L-.689,2.864,'2');
  row(c,faces[2],4,1.774,1.676,.846,191,{trim:pale},.331,12.6);
  door(c,faces[0],16.764,.189,1.98,2.237,'#24685d',false);
  awning(c,faces[0],16.764,2.643,2.312,1.005,'#286453');
  row(c,faces[7],4,1.613,1.368,1.167,128,{trim:pale});
  downpipe(c,f,L-.153,h,zinc);
  downpipe(c,f,2.372,h-.407,zinc);
  downpipe(c,faces[0],.186,h,zinc);
  downpipe(c,faces[2],faces[2].length-.166,h-.407,zinc);
}

// У поворота к остановке. Снимок показывает старую серую кровлю,
// пристроенный отсек и яркий оранжевый щит на торце со стороны Мира.
function orangeEnd(c,b,z){
  const {f,faces,height:h}=z;
  shell(c,z,b.wall,.295,'#5a5248',c.boards);
  roof(c,f,4.541,13.53,-13.549,.377,h,1.013,b.roof,'gable',true,b.wall,brown);
  roof(c,f,-.322,4.794,-12.224,.318,h,.835,'#786968','gable',true,b.wall,brown);
  roof(c,f,12.938,15.019,-8.348,.316,h,.408,'#624445','gable',true,b.wall,brown);
  entrance(c,f,7.365,1.059,.199,'#844733');
  for(const x of [3.044,11.89])
    sash(c,f,x,1.109,1.951,1.226,Math.round(27*x),{trim:pale,sashes:3,kind:'shop'});
  address(c,f,13.915,2.334,'8');
  const g=faces[3];
  skin(c.metal,g,.711,8.941,.397,2.64,.021,'#bc421e',.865,1.914);
  rect(c.detail,g,4.827,8.323,2.573,.106,.048,.156,'#753c2a');
  for(const x of [.721,3.436,6.197,8.935])panel(c.detail,g,x,.076,.424,2.188,.047,'#954529');
  door(c,g,10.332,.152,1.487,2.115,'#59332a',false);
  row(c,faces[0],2,1.497,1.176,.925,76,{trim:zinc});
}

// Отделение на Победы, 29. По контуру определяется выступ тамбура.
// Со стороны улицы Мира видны красный кирпич и белая полоса цоколя.
function office(c,b,z){
  const {f,faces,height:h}=z;
  const light='#e2ded7', paint='#70392b';
  shell(c,z,b.wall,.527,'#dfdcd3',c.brick);
  for(const g of faces)panel(c.detail,g,g.length/2,g.length,h-.196,.102,.025,paint);
  roof(c,f,-11.976,14.368,-15.011,-2.427,h,2.548,b.roof,'gable',true,b.wall,light);
  roof(c,f,-.376,4.125,-5.998,.384,h,1.078,b.roof,'gable',false,b.wall,light);
  for(const i of [0,4,6]){
    const g=faces[i];
    row(c,g,i===6?8:3,1.303,1.478,1.534,204+i*31,{trim:light,sashes:2},.533,g.length-.558);
    downpipe(c,g,.198,h,zinc);
  }
  row(c,faces[7],3,1.51,1.209,1.21,18,{trim:light});
  // Юго-восточный торец глухой с небольшим продухом на чердаке.
  panel(c.detail,faces[5],5.774,.43,h+.717,.421,.497,dark);
  const u=1.94;
  door(c,f,u,.442,1.197,2.271,'#45362f',false);
  footing(c,f,u,.441,2.142,2.379,charcoal,1.127);
  awning(c,f,u,3.011,2.628,1.446,zinc);
  placard(c,f,u-.967,1.923,.052,'#673634');
  label(c,f,u,3.407,.096,'ПОЛИЦИЯ',2.232,.513,'#29445f');
  address(c,faces[4],9.629,3.021,'29');
}

// Западная часть вытянутого крыла у почты ниже, с зелёной кровлей.
// На более высокой половине различимы две сплошные ленты остекления.
function rearWing(c,b,z){
  const {f,faces,height:h,bottom}=z;
  const w=17.539,L=f.length,light='#dedacf',base='#867468',bar='#716b65';
  for(const [i,g]of faces.entries()){
    const split=i===0?w:i===2?L-w:0;
    const sections=i%2?[[0,g.length,i===3]]:[[0,split,i===0],[split,g.length,i===2]];
    for(const [a,r,low]of sections){
      const cap=low?4.12:h;
      skin(c.plaster,g,a,r,bottom,.475,0,base);
      skin(c.brick,g,a,r,.475,cap,0,low?'#995343':b.wall);
      panel(c.b,g,(a+r)/2,r-a,cap-.184,.18,.025,light);
      if(low)continue;
      panel(c.detail,g,(a+r)/2,r-a,3.355,.166,.021,bar);
      const n=i%2?5:10,span=(r-a-1.18)/n;
      for(let k=0;k<n;k++){
        const u=a+.59+(k+.5)*span;
        for(const y of [1.293,4.441]){
          if(i===0&&Math.abs(u-23.499)<2.358&&y<2)continue;
          sash(c,g,u,y,span-.342,1.313,87+17*i+13*k,
            {trim:bar,sashes:3,kind:'hall'});
        }
      }
    }
  }
  const edge=f.point;
  rect(c.b,f,w,.137,3.84,h-3.84,-13.612,.024,light);
  rect(c.b,f,(L+w)*.5,L-w+.436,h-.099,.177,-13.829,.231,b.roof);
  sheet(c,[edge(-.217,4.119,.34),edge(w,4.119,.34),edge(w,4.449,-13.888),
    edge(-.217,4.449,-13.888)],'#426c62');
  row(c,faces[3],3,1.493,1.332,1.517,276,{trim:pale},.711,12.994);
  row(c,f,4,1.657,2.223,1.213,379,{trim:pale,sashes:3},.731,w-.402,[0]);
  door(c,f,2.487,.353,1.378,2.367,'#694636',false);
  footing(c,f,2.487,.352,1.851,1.91,null,1.166);
  entrance(c,f,23.499,1.592,.377,'#636566');
  for(const i of [0,2])for(const x of [.174,L-.185])downpipe(c,faces[i],x,
    ((i===0)===(x<w))?4.123:h,zinc);
  flue(c,f,8.44,-6.511,4.296,1.146,.492,'#9c614d');
}

function smallStore(c,b,z){
  const {height:h,f,faces}=z;
  const kiosk=b.id==='vg1460v940',square=b.id==='1028671657',plank=kiosk||square;
  const long=b.id==='1499894235',rear=faces[(b.front+1)%4].length;
  const u=f.length*.5;
  shell(c,z,b.wall,plank?.274:.434,square?chalk:'#7f7363',plank?c.boards:c.brick);
  roof(c,f,-.384,f.length+.386,-rear-.381,.411,h,
    kiosk?.751:long?1.96:1.619,b.roof,'gable',!kiosk,b.wall,plank?brown:pale);
  if(kiosk){
    sash(c,faces[2],3.745,1.066,2.161,.996,255,{sashes:2,trim:pale,kind:'shop'});
    awning(c,faces[2],3.744,2.286,2.965,.784,'#58413d');
    door(c,f,u,.133,1.014,2.066,brown,false);
    footing(c,f,u,.126,1.41,1.277,null,.725);
  }else{
    entrance(c,f,u,1.209,.261,square?'#724332':long?'#2d524b':'#8f6652');
    for(const i of [-1,1])
      sash(c,f,u+i*f.length*(long?.366:.291),1.132,long?1.739:1.882,1.413,
        102+71*i,{trim:chalk,sashes:3,kind:'shop'});
    if(long)for(const x of [5.242,11.961])sash(c,f,x,1.167,1.438,1.372,165,{trim:pale});
    if(square){
      panel(c.detail,faces[1],6.04,.966,1.932,.447,.024,'#d7d3bf');
      rect(c.fine,f,u-.933,.381,1.542,.352,.011,.085,'#6c302a');
      row(c,faces[2],3,1.561,1.269,1.047,338,{trim:pale});
    }else{
      row(c,faces[(b.front+2)%4],long?5:3,1.21,1.418,1.429,339,{trim:chalk});
      row(c,faces[(b.front+3)%4],2,1.357,1.469,1.274,381,{trim:pale});
      door(c,faces[(b.front+1)%4],rear*.655,.238,1.076,2.121,brown,false);
      awning(c,faces[(b.front+1)%4],rear*.655,2.729,2.533,1.618,b.roof);
    }
    for(const x of [.193,f.length-.221])downpipe(c,f,x,h,iron);
  }
  const number=b.address.split(', ').pop();
  address(c,f,.627,h-.543,number);
}


// Пересечение Мира и Пушкина. Двухэтажный дом виден с востока.
// Часть кровельных листов отсутствует как на вертикальной съёмке,
// так и на панораме. Нижняя тёмная плоскость лежит на чердачном
// перекрытии, поэтому в просветах между стропилами не видна земля.
function oldCorner(c,b,z){
  const {f,faces,height:h,bottom}=z,L=f.length,P=f.point;
  const edge='#76675c',brick='#9e6f50',dust='#cecbc0',dark='#302d2b';
  for(const [i,g]of faces.entries()){
    const side=i%2,n=side?3:8;
    skin(c.brick,g,0,g.length,bottom,h,0,brick);
    skin(c.plaster,g,0,g.length,3.285,h,.009,dust);
    panel(c.detail,g,g.length/2,g.length,3.176,.124,.023,'#b6a388');
    const w=(g.length-1.16)/n;
    for(let j=0;j<n;j++){
      const u=.58+w*(j+.5);
      // Обрывы штукатурки на нижнем этаже идут по рядам кладки.
      // Крупные пятна дробятся на сколы, а не на прямоугольники проёмов.
      const delta=(j*7+i*3)%11;
      const depth=.246+.116*delta;
      skin(c.plaster,g,u-w*.5,u+w*.5,3.245-depth*.47,3.255,.016,b.wall);
      for(let k=0;k<6;k++){
        const l=u-w*.5+w*k/6;
        const odd=(k*19+delta*7+j*3)%13;
        const y=3.229-depth*(.497+.07*odd);
        skin(c.plaster,g,l,l+w/6,y,3.246-depth*.47,.016,b.wall);
        if(odd%5===0)
          panel(c.fine,g,l+w*.077,w*.12,y-.267,.079,.022,'#b29e88');
      }
      if((j+i)%3===1){
        skin(c.brick,g,u-.534,u+.433,h-.215,h,.03,brick);
        skin(c.brick,g,u-.336,u+.191,h-.338,h-.215,.03,brick);
      }
      for(let k=0;k<2;k++){
        if(!i&&k===0&&(j===3||j===4))continue;
        const y=.993+k*2.781;
        const tint=(i+j+k)%4?'#2f3030':'#524c46';
        panel(c.detail,g,u,1.142,y-.025,1.518,.047,edge);
        panel(c.detail,g,u,.962,y+.057,1.352,.062,tint);
        rect(c.fine,g,u,1.153,y+1.478,.097,.038,.092,'#9b8875');
        if((i+j+k)%3===0)panel(c.fine,g,u,.062,y+.048,1.369,.077,'#847868');
        rect(c.detail,g,u,1.298,y-.078,.114,.038,.132,'#aea396');
        if((i+j+k)%4===1)
          rod(c.detail,g.point(u-.49,y+.193,.082),g.point(u+.51,y+.794,.08),.043,edge,.122);
      }
    }
  }
  const u=L*.5;
  door(c,f,u,.428,1.739,2.239,'#544538',false);
  footing(c,f,u,.429,2.495,1.995,null,1.106);
  rect(c.detail,f,u,2.877,2.753,.203,.017,.829,'#857b71');
  address(c,f,L-.574,2.464,'3');

  const top=h+2.116,cap=top-h,front=.339,back=-9.518,ridge=-4.59;
  const q=x=>P(x,top,ridge),R=4.168;
  rect(c.b,f,u,L-.038,h-.733,.124,-9.15,-.035,dark);
  sheet(c,[P(-.366,h,front),P(-.366,h,back),q(R)],'#6e6b64');
  sheet(c,[P(L+.356,h,back),P(L+.356,h,front),q(L-R)],'#595859');
  for(const [i,d]of [front,back].entries()){
    sheet(c,[P(-.366,h,d),P(R,h,d),q(R)],b.roof);
    sheet(c,[P(L-R,h,d),P(L+.356,h,d),q(L-R)],'#666460');
    const patch=(x,t)=>P(x,h+cap*t,d+(ridge-d)*t);
    for(let j=0;j<17;j++){
      const dx=(L-2*R)/17,l=R+dx*j,r=l+dx;
      const lost=i?(j>=10&&j<=15||j===3):j>=4&&j<=7;
      if(lost){
        rod(c.detail,patch(l,0),patch(l,.997),.098,edge,.148);
        if(j%3){
          const t=.56+(j%3)*.161;
          sheet(c,[patch(l,t),patch(r,t-.118),q(r),q(l)],'#575451');
        }
        if(j%2)rod(c.detail,patch(l,.397),patch(r,.214),.081,edge,.123);
      }else{
        const tint=[b.roof,'#5f5c58','#74716c','#716d68'][j%4];
        sheet(c,[P(l,h,d),P(r,h,d),q(r),q(l)],tint);
      }
    }
    rod(c.detail,P(-.356,h,d),P(L+.353,h,d),.101,edge,.143);
  }
  rod(c.detail,q(R),q(L-R),.169,edge);
  flue(c,f,7.281,-5.836,h+.816,1.501,.453,'#795744');
}

// Пушкина, 4. У старого шифера на центральной части крупные
// поперечные швы. Светлые листы на двух боковых пристройках новее.
function lowWing(c,b,z){
  const {f,faces,height:h,bottom}=z;
  const southern=b.id==='vg1546v1210',L=f.length;
  const gray='#6b6760',cedar='#846853',paleBlue='#a9b5ba';
  const sideWall=(g,l,r,y,old)=>{
    skin(c.plaster,g,l,r,bottom,.409,0,old?'#864d41':'#766656');
    skin(old?c.brick:c.boards,g,l,r,.409,y,0,old?b.wall:cedar);
    panel(c.detail,g,(l+r)/2,r-l,y-.119,.145,.021,old?'#a49d8e':'#676466');
  };
  if(southern){
    for(const g of faces)sideWall(g,0,g.length,h,false);
    rect(c.b,f,L*.5,L+.437,h-.112,.168,-9.68,.316,b.roof);
    for(let j=0;j<10;j++)
      rod(c.fine,f.point(j*.822,h+.083,.327),f.point(j*.822,h+.083,-9.668),.027,zinc);
    sheet(c,[f.point(-.142,h,-9.327),f.point(L+.169,h,-9.327),
      f.point(L+.169,h-.273,-15.055),f.point(-.142,h-.273,-15.055)],gray);
    door(c,f,L*.53,.152,2.134,2.263,'#725848',false);
    row(c,faces[2],3,1.028,1.187,.97,66,{trim:gray});
    return;
  }
  const split=17.719,low=2.839;
  sideWall(f,0,split,h,true);
  sideWall(f,split,L,low,false);
  sideWall(faces[3],0,20.78-split,low,false);
  sideWall(faces[3],20.78-split,faces[3].length,h,true);
  for(const i of [0,1,2])sideWall(faces[i],0,faces[i].length,low,false);
  sideWall(faces[4],0,faces[4].length,h,true);
  const P=f.point;
  roof(c,f,-.329,split+.313,-9.529,.322,h,1.767,b.roof,'gable',true,'#6f6059',gray);
  for(const d of [.312,-9.516])for(let j=1;j<5;j++){
    const v=d+(-4.604-d)*j/5;
    rod(c.fine,P(-.285,h+1.766*j/5,v),P(split+.298,h+1.766*j/5,v),.054,gray);
  }
  flue(c,f,13.432,-5.272,h+1.106,1.265,.564,'#64473b');
  rect(c.b,f,(split+L)*.5,L-split+.522,low-.105,.169,-9.608,.324,paleBlue);
  sheet(c,[P(20.557,low+.047,-9.41),P(L+.226,low+.047,-9.41),
    P(L+.226,low-.148,-15.227),P(20.557,low-.148,-15.227)],'#6c625c');
  for(const v of [1.852,4.361,6.892,12.04,14.329,16.718])
    sash(c,f,v,1.06,1.217,1.358,Math.round(v*61),{trim:pale,sashes:2});
  entrance(c,f,9.601,1.169,.345,'#6a5149');
  address(c,f,11.039,2.56,'4');
  const rear=faces[3];
  for(let i=0;i<6;i++)
    sash(c,rear,4.593+2.863*i,1.369,1.913,1.18,65+i,{trim:zinc,sashes:3});
  door(c,f,21.561,.181,2.235,2.173,'#665142',false);
  row(c,faces[0],3,1.371,1.547,.875,89,{trim:zinc},.822,9.011);
  row(c,faces[1],2,1.127,1.189,1.168,127,{trim:cedar});
}

// Магазин на Революции. К короткой стене идёт тропа от поворота,
// продольный вход с северного края обращён к площадке под навесом.
function revolution(c,b,z){
  const {f,faces,height:h}=z;
  shell(c,z,b.wall,.421,'#836b5b',c.brick);
  roof(c,f,-.426,f.length+.453,-15.738,.473,h,2.109,b.roof,'hip',false,b.wall,'#72333e');
  const g=faces[0];
  for(const x of [2.151,5.083,7.687,12.762])
    sash(c,g,x,1.112,1.787,1.387,Math.round(x*3),{sashes:2,trim:pale,kind:'shop'});
  door(c,g,9.868,.245,1.26,2.14,'#764236',true);
  footing(c,g,9.868,.246,1.964,1.947,null,1.067);
  const aw=11.079;
  sheet(c,[g.point(1.073,2.846,2.326),g.point(1.073,3.109,.073),
    g.point(aw+1.071,3.109,.073),g.point(aw+1.071,2.846,2.326)],'#d9d7c7');
  rod(c.detail,g.point(1.077,2.829,2.309),g.point(12.147,2.829,2.309),.08,iron,.115);
  for(const v of [1.127,6.645,12.096]){
    const p=g.point(v,0,2.306);
    rod(c.detail,[p[0],c.at(p[0],p[2])-.09,p[2]],g.point(v,2.842,2.306),.083,iron);
  }
  entrance(c,f,4.608,1.104,.211,'#754037');
  for(const v of [1.914,7.316])
    sash(c,f,v,1.089,1.946,1.397,Math.round(v*7),{trim:pale,sashes:3,kind:'shop'});
  address(c,f,.582,2.716,'11');
  for(const v of [.189,g.length-.201])downpipe(c,g,v,h,'#796d64');
  row(c,faces[2],4,1.731,1.217,.797,272,{trim:pale});
  row(c,faces[3],2,1.37,1.382,1.246,299,{trim:pale});
}


export function pobedyCorner(c,b){
  const z=houseFrame(c,b);
  const render={
    '1028671660':doubleStore,'1028671659':orangeEnd,'1028671655':office,
    'vg1366v1209':rearWing, 'vg1227v1259':schoolYard, 'vg1670v423':revolution,
    'vg1500v1170':oldCorner, 'vg1544v1195':lowWing, 'vg1546v1210':lowWing
  }[b.id]||smallStore;
  render(c,b,z);
}

// Напротив школы видна трёхчастная кровля с пониженным коньком
// в средней части. Вход повторяет ось подхода через двор.
function schoolYard(c,b,z){
  const {faces,f,height:h}=z;
  shell(c,z,b.wall,.453,'#776b5f',c.brick);
  roof(c,f,-.338,10.884,-9.56,.454,h,1.453,b.roof,'gable',false,'#825343',brown);
  roof(c,f,10.477,21.702,-9.533,.183,h,.932,'#65333e','gable',true,'#745344',brown);
  roof(c,f,21.311,f.length+.371,-9.578,.436,h,1.315,b.roof,'gable',false,'#845849',brown);
  entrance(c,f,14.114,1.349,.268,brown);
  for(const [i,v]of [1.91,5.206,8.583,11.717,16.639,19.703,23.264,26.401].entries())
    sash(c,f,v,1.093,1.561,1.597,326+i*11,{sashes:2,trim:chalk});
  for(const v of [.225,10.597,21.523,f.length-.227])
    downpipe(c,f,v,h,'#71504b');
  row(c,faces[2],8,1.143,1.561,1.536,293,{trim:pale});
  row(c,faces[3],2,1.196,1.306,1.368,312,{trim:pale});
  row(c,faces[1],2,1.196,1.306,1.368,321,{trim:pale});
}
