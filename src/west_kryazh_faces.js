// Уличные фасады Кряжа. По видам Центральной за май 2019 года.
// Окна задаются справа налево со стороны улицы: доля длины фасада,
// ширина и высота в метрах, число переплётов. У №21 и 23 два уровня
// с разной разбивкой окон. Изгородь и разрывы у ворот лежат в том же плане.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {col,window,skin,steps,hippedRoof} from './ne_pol_houses.js';

export const faces={
  Ц1:{wall:'#a46351',trim:'#e5e4d5',roof:'#8c8071',rise:2.74,
    panes:[[.188,.92,1.38],[.557,.93,1.4]]},
  Ц3:{wall:'#e9e3d3',roof:'#8c867a',rise:2.31,
    panes:[[.231,1.17,1.36],[.413,1.96,1.37,3],[.622,1.62,1.37,3],[.843,1.09,1.26]]},
  Ц4:{wall:'#766b60',roof:'#524d49',rise:1.76,height:2.48,panes:[[.66,.92,.72]]},
  Ц6:{wall:'#675f57',trim:'#9fb7bd',roof:'#543c36',rise:2.78,height:2.81,
    panes:[[.514,.673,1.161]]},
  Ц7:{wall:'#816452',trim:'#f0ede6',roof:'#347769',rise:3.49,height:2.97,
    panes:[[.218,1.01,1.4,1],[.455,1.02,1.4,1],[.697,1.06,1.4,1]]},
  Ц9:{wall:'#b2b2a1',trim:'#ebe7d8',roof:'#928979',rise:3.21,
    panes:[[.268,1.03,1.49],[.532,1.02,1.48],[.78,1.03,1.49]]},
  Ц11:{wall:'#aca798',trim:'#e3e4d4',roof:'#948978',rise:3.02,
    panes:[[.157,.86,1.37],[.424,.82,1.34],[.706,.83,1.36],[.872,.8,1.35]]},
  Ц12:{wall:'#837062',trim:'#96b8b3',roof:'#575856',rise:2.17,
    panes:[[.218,.98,1.28],[.411,.98,1.28],[.704,.98,1.28]]},
  Ц13:{wall:'#74604d',roof:'#9c623f',rise:2.36},
  Ц14:{wall:'#574439',trim:'#a9c1c0',roof:'#464849',rise:2.67,
    panes:[[.356,.87,1.12],[.716,.87,1.12]]},
  Ц15:{wall:'#785d49',trim:'#f0ede4',roof:'#918777',rise:2.45,height:2.6,
    panes:[[.078,1.09,1.31],[.265,2.16,1.38,3],[.515,2.19,1.39,3],[.802,1.67,1.4,2]]},
  Ц16:{wall:'#655448',roof:'#455644',rise:3.31,panes:[]},
  Ц18:{wall:'#705141',trim:'#9cafb9',roof:'#995647',rise:3.83,
    panes:[[.258,.91,1.43],[.667,.95,1.39]]},
  Ц19:{wall:'#bda582',trim:'#e2e1d8',roof:'#928472',rise:2.27,
    panes:[[.145,1.01,1.26],[.349,1.03,1.28],[.762,1.12,1.39]]},
  Ц21:{wall:'#934e42',trim:'#e1e6d7',roof:'#975849',rise:3.95,height:2.66,
    panes:[[.161,1.19,1.6],[.429,1.21,1.6],[.764,1.42,1.68]],
    lower:[[.646,1.22,1.43]]},
  Ц22:{wall:'#dca799',trim:'#ede5dd',roof:'#555454',rise:3.08,height:2.64,
    panes:[[.152,1.08,1.36],[.383,.86,.98],[.651,1.29,1.43]]},
  Ц23:{wall:'#678657',trim:'#e9e1cc',roof:'#acaeab',rise:2.73,height:2.57,
    panes:[[.267,1.18,1.51],[.656,1.27,1.54]],
    lower:[[.238,.79,1.06],[.559,1.06,1.17],[.773,1.03,1.17]]},
  // С поворота на Береговую виден тёмный торец, на Калинина — сруб
  // под серо-синей вальмой и высокие фронтоны деревянных домов напротив.
  // Внутри улиц рамы и шаг проёмов подобраны по ближайшим видимым
  // домам. Учтены ширина двора, место крыльца и примыкание сараев.
  Б1:{wall:'#66554a',trim:'#dedecf',roof:'#929690',rise:2.96,
    panes:[[.132,.99,1.29],[.264,1.05,1.31],[.483,.83,1.14],[.687,1.02,1.29],[.83,.99,1.29]]},
  Б2:{wall:'#946250',trim:'#d7dfd3',rise:2.49,panes:[[.18,1.01,1.36],[.386,1.06,1.36],[.757,1.42,1.31]]},
  Б4:{wall:'#869d83',trim:'#e3e5ca',rise:2.96,panes:[[.19,1.25,1.39],[.58,1.11,1.42],[.764,1.12,1.42]]},
  Б6:{wall:'#94a89f',roof:'#4d6278',rise:2.81,panes:[[.185,1.68,1.37,3],[.392,1.56,1.36,3],[.642,.86,1.17],[.81,1.1,1.3]]},
  Б7:{height:2.49,rise:2.56,panes:[[.341,.87,1.19],[.653,.91,1.19]]},
  Б8:{roof:'#494245',rise:2.38,panes:[[.223,1.23,1.37],[.467,1.32,1.37],[.744,.86,1.09]]},
  Б10:{wall:'#9d988d',roof:'#54656f',trim:'#abbfbb',rise:2.94,panes:[[.206,.93,1.21],[.576,1.29,1.24]]},
  Б11:{trim:'#9cb2ad',rise:2.74,panes:[[.258,1.1,1.33],[.478,1.08,1.33],[.735,1.05,1.34]]},
  Б12:{trim:'#9da7a1',rise:2.83,panes:[[.211,1.36,1.31],[.543,1.11,1.28],[.743,1.09,1.27]]},
  Б13:{rise:2.66,panes:[[.08,.84,1.11],[.223,1.43,1.34],[.584,1.61,1.35,3],[.81,1.38,1.34]]},
  Б15:{trim:'#bed3c4',rise:2.64,panes:[[.269,.93,1.38],[.624,.93,1.38]]},
  Б16:{wall:'#c2bba1',trim:'#7d978e',rise:2.86,
    panes:[[.135,1.07,1.28],[.249,1.04,1.28],[.493,.91,1.06],[.688,1.26,1.33],[.842,1.36,1.34]]},
  Б17:{height:2.53,trim:'#dddeca',panes:[[.147,.89,1.26],[.511,1.17,1.25],[.78,1.07,1.26]]},
  Б19:{height:2.68,rise:2.92,trim:'#b1c8bd',panes:[[.215,.94,1.31],[.408,.98,1.31],[.762,1.43,1.32]]},
  Б20:{roof:'#514047',rise:2.61,panes:[[.19,.9,1.21],[.47,1.28,1.38],[.787,1.12,1.32]]},
  Б21:{height:2.34,rise:1.48,panes:[[.445,.81,1.14]]},
  Б22:{trim:'#7f9693',roof:'#9ba7ae',rise:2.81,
    panes:[[.241,1.66,1.42,3],[.604,1.22,1.4],[.799,1.06,1.4]]},
  Б23:{trim:'#e1d9c7',roof:'#34383e',height:2.4,rise:2.18,panes:[[.264,.79,1.13],[.677,.83,1.13]]},
  Б24:{height:2.48,rise:2.33,panes:[[.702,1.22,1.23]]},
  К1:{wall:'#84705d',rise:2.75,panes:[[.118,.87,1.26],[.335,1.02,1.3],[.502,.99,1.31],[.806,1.27,1.29]]},
  К3:{wall:'#837367',trim:'#c1caba',rise:2.7,
    panes:[[.103,1.06,1.23],[.408,1.17,1.24],[.656,.91,1.13],[.81,1.23,1.26]]},
  К4:{wall:'#655247',trim:'#e3e0cd',roof:'#505c60',rise:3.25,height:2.57,
    panes:[[.15,.93,1.21],[.33,.98,1.23],[.641,.98,1.22],[.815,.97,1.22]]},
  К5:{wall:'#968c7b',trim:'#a7beb4',roof:'#807467',rise:2.73,
    panes:[[.119,.94,1.17],[.308,1.06,1.31],[.624,1.21,1.28],[.819,1.08,1.28]]},
  К7:{wall:'#81624f',trim:'#abc2b9',roof:'#655c59',rise:3.09,
    panes:[[.274,.92,1.32],[.432,1.04,1.29],[.648,1.12,1.23],[.81,1.03,1.29]]},
  К8:{wall:'#655f50',trim:'#c3d3bc',roof:'#45554e',rise:3.31,
    panes:[[.091,1.02,1.23],[.247,1.04,1.33],[.476,1.23,1.26],[.632,1.06,1.33]]},
  К9:{wall:'#786956',trim:'#b9cecd',roof:'#666463',rise:3.14,
    panes:[[.292,.98,1.21],[.478,1.06,1.29],[.618,.91,1.15],[.811,1.28,1.32]]},
  К12:{trim:'#81a3a8',rise:2.81,panes:[[.217,1.1,1.38],[.463,1.08,1.37],[.719,1.03,1.3]]},
  К14:{height:2.29,rise:1.39,panes:[[.548,.917,1.08]]},
  К16:{trim:'#dadccb',rise:2.72,panes:[[.149,.93,1.2],[.457,1.18,1.29],[.731,1.18,1.31]]},
  К20:{rise:2.36,panes:[[.62,1.1,1.21],[.826,.83,1.17]]},
  К22:{trim:'#e7d8c3',height:2.56,panes:[[.218,.886,1.24],[.443,.917,1.27],[.78,.92,1.25]]},
  К24:{wall:'#d6ccb2',rise:2.22,panes:[[.282,1.18,1.28],[.678,1.26,1.28]]},
  К26:{wall:'#afa995',rise:2.87,panes:[[.148,1.11,1.28],[.293,1.09,1.28],[.662,1.04,1.23],[.832,1.08,1.27]]},
  К28:{trim:'#dae2ca',rise:2.75,panes:[[.239,1.51,1.24,3],[.646,1.38,1.24]]},
  Л1:{wall:'#999180',trim:'#b8c8ba',rise:2.67,panes:[[.316,.88,1.22],[.659,1.06,1.26],[.809,1.13,1.27]]},
  Л2:{trim:'#b8bfaa',height:2.6,rise:2.76,
    panes:[[.092,.91,1.22],[.209,1.03,1.29],[.481,.97,1.29],[.651,.98,1.28]]},
  Л3:{wall:'#86735e',trim:'#cfdecf',rise:2.48,
    panes:[[.113,.91,1.18],[.318,1.14,1.31],[.509,1.16,1.31],[.788,1.39,1.26]]}
};

const ash=col('#8e8174'),dark=col('#473e36'),ivory=col('#e6e3d8'),zinc=col('#92918a');
const green=col('#4e7461'),blue=col('#74969d'),bark=col('#6d5844');
const flat=([x,,z])=>[x,z];

// Вертикальная доска и диагональная обшивка. Разворачиваем волокно
// на самой грани, чтобы цвет и рисунок совпали в обеих версиях карты.
export function planks(c,f,l,r,y,t,d,fill,bias=0){
  const uv=(u,v)=>[v/2.61,(u+bias*v)/2.39];
  c.boards.quad(f.point(l,y,d),f.point(r,y,d),f.point(r,t,d),f.point(l,t,d),col(fill),
    [uv(l,y),uv(r,y),uv(r,t),uv(l,t)]);
}

export function streetWall(c,f,tag,level,top,L){
  const skirt=level-.06;
  if(tag==='Ц1'){
    // Семь полей с чередованием наклона. Слева обшивка обрывается на венцах.
    const split=L*.72;
    for(let i=0;i<7;i++){
      const l=split*i/7,r=split*(i+1)/7;
      planks(c,f,l,r,skirt,top-.08,.013,i%2?'#965c50':'#a26958',i%2?1:-1);
      plane(c.fine,f,l,l+.024,skirt,top-.08,.028,bark);
    }
    skin(c.log,f,split,L,skirt,top-.08,.022,col('#6d5749'),2.53,2.49);
    for(const u of [split,L-.13]){
      for(let h=level;h<top-.16;h+=.208)plane(c.fine,f,u-.037,u+.195,h,h+.136,.093,ash);
    }
    plane(c.detail,f,.03,split,skirt,level+.19,.035,ash);
  }
  if(['Ц9','Ц11','Ц14','Ц19','К5','Л1','Б10'].includes(tag)){
    const cladding=faces[tag].wall??'#a39e91';
    const band=tag==='Ц19'?L*.539:L;
    planks(c,f,0,band,skirt,top-.04,.012,cladding);
    if(band<L)planks(c,f,band,L,skirt,top-.04,.013,'#a6927c');
    const pale=col(cladding).clone().multiplyScalar(1.1),shaded=col(cladding).clone().multiplyScalar(.69);
    for(let u=.05,i=1;u<L-.06;u+=.151,i++){
      const v=.6+.32*Math.sin(i*2.51);
      plane(c.fine,f,u,u+.05*v,skirt+.056,top-.11,.022,i%4===1?pale:shaded);
    }
    if(tag==='Ц9'||tag==='Ц11'){
      plane(c.detail,f,.03,L-.03,top-.26,top-.057,.067,green);
      for(const x of [.08,.11,L-.18,L-.13])plane(c.fine,f,x,x+.061,skirt,top-.22,.082,ivory);
    }
    if(tag==='Ц9'){
      planks(c,f,.02,L-.02,-.17,level+.48,.031,'#8e8878');
      plane(c.detail,f,.02,L-.02,level+.41,level+.52,.074,ash);
    }
    if(tag==='Ц14'){
      plane(c.detail,f,.03,L-.03,skirt,level+.276,.057,col('#ca9e54'));
      plane(c.detail,f,.03,L-.03,-.19,level-.05,.051,col('#79453a'));
    }
  }
  if(['К3','К8','К9','Л2','Л3','Б1','Б16','Б22'].includes(tag)){
    // Длинные дома. Место соединения срубов или граница поздней обшивки.
    const split=L*({К3:.545,К8:.68,К9:.561,Л2:.361,Л3:.595,Б1:.385,Б16:.42,Б22:.464})[tag];
    const trim=col(faces[tag].trim||'#c6ceba');
    const darkSide=tag==='Б1'||tag==='К8'||tag==='Л2';
    const b=darkSide?split:L;
    planks(c,f,darkSide?0:split,b,skirt,top-.071,.013,
      ({К3:'#9e8f79',К8:'#87715c',К9:'#796558',Л2:'#927d68',Л3:'#ab967e',Б1:'#675544',Б16:'#b4ac99',Б22:'#cfd3cc'})[tag]);
    plane(c.detail,f,split-.061,split+.061,skirt,top-.096,.044,tag==='Б1'?dark:ash);
    if(tag==='К8'||tag==='К9'||tag==='Б16'||tag==='Б22'){
      plane(c.detail,f,.03,L-.03,top-.179,top-.071,.082,trim);
      plane(c.fine,f,.03,L-.03,top-.244,top-.191,.081,tag==='Б22'?ivory:green);
    }
    if(tag==='Л2'||tag==='Б1'){
      for(let h=level;h<top-.245;h+=.231)
        plane(c.fine,f,split-.11,split+.097,h,h+.171,.118,h%1>.51?ash:bark);
    }
  }
  if(tag==='К5'){
    plane(c.detail,f,.04,L-.034,top-.241,top-.064,.089,ash);
    for(const x of [L*.43,L*.755])plane(c.fine,f,x,x+.067,skirt,top-.186,.033,bark);
  }
  if(tag==='Ц7'){
    for(const u of [.06,L-.62])planks(c,f,u,u+.56,level,top-.23,.079,'#8b715e',u<1?.89:-.89);
    plane(c.detail,f,-.15,L+.15,top-.23,top-.065,.081,col('#594432'));
    // Тарелка на углу крайнего бревна.
    const p=(u,h,d)=>f.point(.07+u,top-.72+h,d);
    const dot=t=>p(.274*Math.sin(t),.3*Math.cos(t),.26+.09*Math.sin(t));
    for(let i=0;i<12;i++)c.fine.face(p(0,0,.214),dot(i*Math.PI/6),dot((i+1)*Math.PI/6),zinc);
    beam(c.fine,p(0,-.24,.11),p(-.06,-.06,.54),.024,.024,dark);
  }
  if(tag==='Ц15'){
    // В правой половине длинного дома брёвна закрыты медовой вагонкой.
    planks(c,f,0,L*.393,skirt,top-.08,.022,'#b49a6b');
    for(const u of [.041,L*.395,L*.64,L-.18])plane(c.detail,f,u,u+.14,skirt,top-.11,.075,dark);
  }
}

export function surrounds(c,f,tag,u,y,w,h,d,j,upper){
  const l=u-w*.5,r=u+w*.5,t=y+h;
  if(['Ц1','Ц9','Ц11','Ц14','Ц18','Ц19','Ц23'].includes(tag)){
    const accent=tag==='Ц14'||tag==='Ц18'?blue:tag==='Ц9'?col('#659793'):tag==='Ц11'?col('#bbc6b5'):ivory;
    for(const x of [l-.16,r+.069])plane(c.fine,f,x,x+.084,y-.11,t+.106,d,accent);
    plane(c.detail,f,l-.17,r+.15,t+.061,t+.153,d,accent);
    plane(c.fine,f,l-.19,r+.18,t+.147,t+.193,d+.021,zinc);
    plane(c.fine,f,l,r,y+h*.722,y+h*.722+.05,d,ivory);
    if(tag==='Ц14'||tag==='Ц18'){
      plane(c.fine,f,l,r,y+h*.394,y+h*.394+.03,d,blue);
      if(tag==='Ц18'&&j===0){
        for(const s of [-1,1])beam(c.fine,f.point(u-w*.59,y+h*(.5-.54*s),d+.03),
          f.point(u+w*.59,y+h*(.5+.54*s),d+.03),.099,.036,ash);
      }
    }
  }
  if(['Б1','Б11','Б15','Б19','Б23','К1','К3','К4','К5','К7','К8','К9','К12','Л2','Л3'].includes(tag)){
    // Низкая фрамуга и обрезанные по карнизу наличники старых окон.
    const surround=col(faces[tag].trim??'#e5dfcd');
    plane(c.fine,f,l,r,t-.355,t-.318,d,surround);
    for(const x of [l-.163,r+.082])plane(c.fine,f,x,x+.081,y-.138,t+.104,d,surround);
    if(tag==='К5'||tag==='К12'||tag==='Б11'||tag==='Б19'){
      plane(c.detail,f,l-.162,r+.151,t+.101,t+.176,d,ash);
      plane(c.fine,f,l-.176,r+.176,t+.172,t+.21,d+.03,surround);
    }
  }
  if(tag==='Ц7'||tag==='Ц3'||tag==='Ц21'&&upper||tag==='Ц23'){
    // Белые створки на тёмной стене заметны издалека.
    for(const x of [l-.105,r+.012])plane(c.detail,f,x,x+.088,y-.051,t+.057,d,ivory);
    for(const z of [y-.087,t+.026])plane(c.detail,f,l-.107,r+.109,z,z+.063,d,ivory);
    if(tag==='Ц7'){
      // Короткие светлые складки занавесок. Середина стекла остаётся открытой.
      for(const x of [l+.013,r-.181]){
        for(let k=0;k<4;k++)plane(c.fine,f,x+.041*k,x+.041*k+.034,y+.036,t-.078,d-.024,k%2?zinc:ivory);
      }
    }
  }
  if(tag==='Ц21'&&upper){
    // Крашеная зелёная обвязка, белые створки, светлая насечка.
    for(const x of [l-.204,r+.073]){
      plane(c.detail,f,x,x+.131,y-.17,t+.178,d,green);
      for(let k=0;k<12;k++){
        const q=y-.064+k*(h+.14)/12;
        c.fine.face(f.point(x+.017,q,d+.017),f.point(x+.107,q,d+.017),f.point(x+.061,q+.074,d+.017),ivory);
      }
    }
    for(const q of [y-.16,t+.061])plane(c.fine,f,l-.187,r+.19,q,q+.087,d+.017,green);
    if(j===1)plane(c.fine,f,u,r,y+.76,y+.806,d,ivory);
  }
  if(tag==='Ц23'&&upper){
    plane(c.detail,f,l-.18,r+.18,t+.089,t+.215,d+.023,bark);
    for(const x of [l-.12,u-.019,r+.04])plane(c.fine,f,x,x+.076,t+.107,t+.185,d+.03,ivory);
  }
}


export function gable(c,f,tag,top,rise,paint,trim,side){
  const w=f.length,u=w*.5,d=.311;
  const g=(x,h,b=d)=>f.point(x,top+h,b);
  const wall=tag==='Ц23'?col('#ced1c2'):['Ц14','Ц16','Ц18','Ц21','К8','Б1'].includes(tag)?dark:paint;
  c.boards.face(g(-.28,0),g(w+.28,0),g(u,rise-.009),wall,[[0,0],[0,w/2.51],[rise/2.64,w/5.02]]);
  const bar=tag==='Ц23'?ivory:tag==='Ц14'||tag==='Ц18'?dark:ash;
  for(const t of [-.302,w+.302])beam(c.detail,g(t,0,.341),g(u,rise+.043,.341),.089,.096,bar);
  plane(c.detail,f,-.29,w+.29,top-.104,top+.047,.336,wall);
  if((tag==='Ц14'||tag==='Ц18'||tag==='Ц16')&&side===0){
    c.slate.quad(g(-.18,.28,0),g(w+.18,.28,0),g(w+.18,-.19,.72),g(-.18,-.19,.72),
      col('#615953'),[[0,0],[w/2.67,0],[w/2.67,.22],[0,.22]]);
    if(tag==='Ц18'){
      plane(c.detail,f,u-.56,u+.49,top+.27,top+1.58,.371,dark);
      for(let i=0;i<6;i++)plane(c.fine,f,u-.52+i*.176,u-.365+i*.176,top+.29,
        top+1.55-.088*(i%3),.381,i%3?ash:bark);
    }
    return;
  }
  if(tag==='Ц23'||tag==='Ц22'||tag==='Б1'&&side===1)return;
  if(tag==='К8'&&side===1){
    plane(c.detail,f,u-.158,u+.166,top+.771,top+1.08,d+.021,col('#2b2927'));
    return;
  }
  if(tag==='Ц21'){
    plane(c.detail,f,u-.705,u+.716,top+.053,top+2.097,.35,ash);
    planks(c,f,u-.62,u+.62,top+.1,top+1.99,.365,'#476258');
    plane(c.detail,f,u-.814,u+.814,top+.06,top+.163,.378,bark);
    return;
  }
  if(rise<1.38||tag==='Ц1')return;
  // Единственное окно чердака. Иногда вместо стекла стоят планки продуха.
  const slats=tag==='Ц11'||tag==='Б20'||tag==='К5'||tag==='Л2';
  const h=rise*.355;
  plane(c.detail,f,u-.364,u+.364,top+.221,top+.27+h,d+.046,trim);
  plane(c.detail,f,u-.292,u+.292,top+.296,top+.199+h,d+.056,dark);
  if(slats){
    for(let j=0;j<5;j++)plane(c.fine,f,u-.287,u+.287,top+.312+h*j*.17,top+.322+h*(j*.17+.07),d+.071,ash);
  }else plane(c.fine,f,u-.023,u+.022,top+.273,top+.223+h,d+.075,trim);
}

// У Центральной, 22 и Калинина, 8 две части дома под разными коньками.
export function doubleRoof(c,tag,y,top,rise,roof,wall,f,D){
  const high=tag==='Ц22',low=high?1.74:2.39;
  const span=f.length*(high?.483:.68),part=(l,r)=>[flat(f.point(l,0)),flat(f.point(r,0)),flat(f.point(r,0,-D)),flat(f.point(l,0,-D))];
  const run=[f.nx,f.nz,'along'];
  hippedRoof(c,c.polygon,part(0,span),y+top,rise,roof,'gable',wall,run,{edgeFaces:true});
  hippedRoof(c,c.polygon,part(span,f.length),y+top,low,high?col('#747376'):col('#526558'),'gable',wall,run,{edgeFaces:true});
  if(high)beam(c.detail,f.point(span+.25,top,-D*.27),f.point(span+.25,top+2.61,-D*.27),.127,.127,zinc);
}

export function projecting(c,f,tag,u,level,cap){
  const white=tag==='Ц23',red=tag==='Ц21',d=white?.079:1.086;
  const coat=red?col('#994f40'):white?ivory:col('#dfac9c');
  const door=red?col('#813b2e'):white?ivory:col('#ad4939');
  const w=red?1.78:1.56,t=level+(white?1.87:2.12);
  steps(c,f,u,level,w,cap,{landing:white?.66:1.28,tread:.265,
    deck:white?'#92908a':'#805e49',edge:white?'#bcb9ac':'#a78364'});
  if(!white){
    const l=red?.21:f.length*.459,r=red?f.length*.423:f.length-.115;
    const fill=red?c.brick:c.boards,top=t+.144;
    skin(fill,f,l,u-.57,-.227,top,d,coat);
    skin(fill,f,u+.57,r,-.227,top,d,coat);
    for(const x of [l,r]){
      fill.quad(f.point(x,-.211),f.point(x,-.211,d),f.point(x,top,d),f.point(x,top),coat,[[0,0],[.47,0],[.47,1],[0,1]]);
      plane(c.fine,f,x-.035,x+.037,-.187,top,d+.024,ivory);
    }
    for(const [a,b]of [[l,u-w*.5],[u+w*.5,r]]){
      if(b-a<.12)continue;
      c.collision.insert([[flat(f.point(a,0)),flat(f.point(b,0)),flat(f.point(b,0,d)),flat(f.point(a,0,d))]]);
    }
    c.slate.quad(f.point(l-.21,top+.275),f.point(r+.21,top+.275),f.point(r+.21,top,d+.328),
      f.point(l-.21,top,d+.328),red?dark:col('#9f5550'),[[0,0],[(r-l)/2.4,0],[(r-l)/2.4,.42],[0,.42]]);
    plane(c.detail,f,l-.21,r+.21,top-.091,top,d+.328,red?col('#d6b77b'):col('#8c4640'));
    if(red){
      // Маленькое треугольное окно тамбура и металлическая лестница у стены.
      const x=u+.98;
      for(const [s,b,color]of [[.249,.036,ivory],[.183,.054,dark]])
        c.detail.face(f.point(x-s,level+1.42-s,d+b),f.point(x+s,level+1.42-s,d+b),f.point(x,level+1.42+s,d+b),color);
      const rung=(x,h)=>f.point(r+.127+x,h,.68-.137*h);
      for(const x of [0,.41])beam(c.fine,rung(x,.024),rung(x,3.35),.045,.055,zinc);
      for(let i=0;i<11;i++)beam(c.fine,rung(0,.175+i*.292),rung(.41,.175+i*.292),.031,.034,zinc);
    }
  }
  plane(c.detail,f,u-.577,u+.577,level-.024,t+.103,d+.014,white?ash:ivory);
  plane(c.detail,f,u-.493,u+.493,level+.013,t,d+.028,door);
  for(const h of [.113,.83,1.91])plane(c.fine,f,u-.438,u+.438,level+h,level+h+.033,d+.037,white?ivory:bark);
  block(c.fine,f,u-.412,u-.372,level+.797,level+1.04,d+.056,d+.117,dark);
}

// Центральная, 16. Тамбур выдаётся на улицу и стыкуется со скатом
// над въездом справа. Проход по настилу заканчивается именно у калитки.
export function veranda16(c,f,u,level,cap){
  const l=-.572,r=f.length-.065,d=1.36,t=level+2.441;
  const fill=col('#706258'),upright=col('#70524a'),door=col('#61534b');
  steps(c,f,u,level,1.49,cap,{landing:1.49,tread:.257,deck:'#80705f',edge:'#a2957e'});
  for(const [a,b]of [[l,u-.567],[u+.567,r]]){
    const left=a===l;
    planks(c,f,a,b,-.235,t,d,left?fill:upright);
    for(const h of [.17,.948,1.95,t-.16])plane(c.detail,f,a,b,h,h+.11,d+.022,ash);
    const x=left?l:r;
    c.boards.quad(f.point(x,-.235),f.point(x,-.235,d),f.point(x,t,d),f.point(x,t),
      fill,[[0,0],[.63,0],[.63,1],[0,1]]);
    const lim=left?u-.747:u+.747;
    c.collision.insert([[flat(f.point(x,0)),flat(f.point(x,0,d)),flat(f.point(lim,0,d)),flat(f.point(lim,0))]]);
  }
  const a=u-.503,b=u+.503;
  planks(c,f,a,b,level,t-.195,d+.042,door);
  for(const x of [l,a-.105,b,r-.104])plane(c.detail,f,x,x+.106,-.132,t,d+.071,bark);
  for(const h of [level+.22,level+1.44,level+1.89])plane(c.detail,f,a,b,h,h+.101,d+.076,ash);
  block(c.fine,f,a+.064,a+.117,level+.822,level+1.03,d+.097,d+.164,dark);
  window(c,f,(r+b)*.5,1.067,r-b-.394,.785,278,{trim:ash,sashes:3,depth:d+.054});
  c.slate.quad(f.point(l-.126,t+.225,-.483),f.point(r+.2,t+.225,-.483),f.point(r+.2,t,d+.306),
    f.point(l-.126,t,d+.306),col('#605849'),[[0,0],[3,0],[3,1],[0,1]]);
  plane(c.detail,f,l-.126,r+.2,t-.122,t,d+.306,dark);
  plane(c.detail,f,u-.971,u-.63,1.29,1.51,d+.097,col('#47687a'));
}

export function porchGlass(c,f,level){
  const d=.782,t=level+2.42,r=2.47;
  skin(c.boards,f,-.082,r,level-.44,t,d,col('#d8d2c4'));
  for(const x of [-.082,r]){
    c.boards.quad(f.point(x,level-.43),f.point(x,level-.43,d),f.point(x,t,d),f.point(x,t),
      ivory,[[0,0],[.36,0],[.36,1.24],[0,1.24]]);
  }
  c.slate.quad(f.point(-.19,t+.18,-.097),f.point(r+.18,t+.18,-.097),f.point(r+.18,t,d+.146),
    f.point(-.19,t,d+.146),ash,[[0,0],[.82,0],[.82,.39],[0,.39]]);
  window(c,f,1.24,level+.77,2.05,1.27,39,{trim:ivory,depth:d+.01,sashes:4});
  c.collision.insert([[flat(f.point(0,0)),flat(f.point(r,0)),flat(f.point(r,0,d)),flat(f.point(0,0,d))]]);
}
