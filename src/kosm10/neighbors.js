import {T,random,pick,shade,place,pi,ground,concrete,wood,steel,clear} from './kit.js';
const dark='#37393b',roof='#797774',wall='#beb299',wine='#813632',glass='#314953',white='#e4e2d7';
import {shops} from './plot.js';
function opening(p,x,y,w,h,shade='#435966',div=2){
  p.box(x,y,.046,w+.166,h+.135,.109,white);
  p.box(x,y,.117,w,h,.05,shade,clear);
  for(let i=1;i<div;i++)p.box(x-w*.5+w*i/div,y,.174,.059,h,.071,white);
  p.box(x,y-h*.5-.055,.15,w+.16,.093,.308,'#c9c7b9');
}
function triangle(m,p,points,c){
  const geo=new T.BufferGeometry().setFromPoints(points.map(a=>p.at(...a)));
  geo.computeVertexNormals();
  const face=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));
  face.castShadow=true;face.receiveShadow=true;face.name='Фронтон';m.group.add(face);
}
function gable(m,p,width,depth,eave,rise,wall){
  const t=Math.atan2(rise,width/2),len=Math.hypot(rise,width/2);
  for(const d of [-1,1]){
    triangle(m,p,[[-width*.5,eave,d*depth*.5],[0,eave+rise,d*depth*.5],[width*.5,eave,d*depth*.5]],wall);
    const a=p.child(d*width*.25+.123*d,eave+rise/2-.246*rise/width,0,0,0,-d*t);
    a.box(0,0,0,len+.48,.19,depth+.91,wine,steel);
    for(let i=0;i<depth/.286+2;i++)a.box(0,.105,i*.286-depth/2-.2,len+.48,.051,.043,'#9f4e46',steel);
    for(let i=-1;i<=1;i+=2)a.box(0,-.013,i*(depth*.5+.449),len+.51,.26,.097,'#72302d',steel);
  }
  p.box(0,rise+eave+.105,0,.192,.17,depth+1.09,'#6c3430',steel);
}
function redHouse(m){
  const p=m.stand(...shops['224365074'].slice(0,3));
  const stucco='#c69e70';
  p.box(0,1.955,0,16.361,6.03,9.598,stucco,wood);
  p.box(0,-.05,0,16.416,1.51,9.68,'#8b7f70',concrete);
  gable(m,p.child(0,0,0,pi/2),9.598,16.37,4.963,2.436,stucco);
  const face=p.child(0,0,4.816);
  gable(m,face.child(-.23,0,-.33),6.23,4.65,4.97,4.56,stucco);
  const outer=face.child(-.23,0,2.002);
  face.box(-.23,2.046,.817,5.85,5.864,2.32,stucco,wood);
  opening(face,-5.968,2.689,1.93,1.22,'#244866',1);
  for(const d of [-1,1]){
    const a=p.child(d*8.19,0,0,d*pi/2);
    opening(a,.535,2.35,2.24,1.46,'#254b64');
    opening(a,-.033,5.208,4.528,1.49,'#788d96',4);
    a.box(-1.84,3.67,.276,.842,.574,.43,'#c7c5bb',steel);
    a.solid('round',-1.933,3.67,.497,.214,.023,.214,'#878983',steel,0,pi/2);
    a.wire([-1.55,3.87,.32],[.32,4.39,.11],.72,.024,dark);
  }
  for(const d of [-1,1]){
    const a=outer.child(d*1.475,0,-.032,-.129*d);
    opening(a,0,2.324,1.68,2.81,'#294650',2);
    opening(a,0,4.75,1.68,1.61,'#536874',2);
    a.box(0,2.31,.176,1.74,.06,.061,white);
    triangle(m,outer,[[d*.625,5.611,.079],[d*.625,8.112,.079],[d*2.318,5.611,.079]],'#455565');
    outer.bar([d*1.51,5.61,.126],[d*1.51,6.745,.126],.037,white);
  }
  outer.box(0,3.84,.25,1.378,8.04,.674,stucco,wood);
  outer.box(0,4.632,.62,.759,6.52,.089,'#383638');
  for (const [i,s]of Array.from('МЕМОРИУС').entries()) outer.label(s,0,6.53-i*.648,.671,.57,.633,'#373539','#efeae4');
  outer.box(0,7.391,.69,.413,.599,.069,white);
  outer.box(1.536,2.04,.163,1.12,2.13,.128,'#f1efea');
  outer.box(1.536,2.17,.243,.94,1.741,.054,'#43535a');
  outer.box(1.533,2.08,.304,.069,1.874,.061,white);
  face.label('ПУНКТ ПРИЁМА ЗАКАЗОВ|НА РИТУАЛЬНЫЕ УСЛУГИ| |ПАМЯТНИКИ|ограды · гранит · мрамор',5.477,2.74,.083,5.021,3.377,'#c1c8c6','#354858');
  outer.box(1.526,.236,.63,2.14,1.504,1.29,'#8e7765',concrete);
  for(let i=0;i<6;i++)outer.box(1.526,.464-i*.085,1.41+i*.307,2.13,.983-i*.165,.32,'#b59b84',concrete);
  for(const d of [-1,1]){
    const x=1.526+d*1.012;
    for(let y of [1.21,1.868]){
      outer.bar([x,y,.34],[x,y,1.32],.032,wine);
      outer.bar([x,y,1.32],[x,y-.879,2.975],.038,wine);
    }
    for(let i=0;i<6;i++)outer.bar([x,.99-i*.17,1.31+.315*i],[x,1.9-.172*i,1.31+.315*i],.023,wine);
    for(let i=0;i<3;i++)outer.solid('ring',x,1.375-.261*i,1.646+.508*i,.182,.205,.19,wine,steel,pi/2);
  }
  p.box(-4.221,6.95,-1.22,.431,1.429,.496,dark,concrete);
}
function housing(m,x,z,turn,w,l,levels,kind){
  const p=m.stand(x,z,turn),h=levels*2.88+1.3;
  const bricks=kind==='brick';
  p.box(0,h/2-1.56,0,w,h+3.12,l,bricks?'#beaf91':kind==='rose'?'#c6ab9f':'#bbb3a3',concrete);
  p.box(0,-.84,0,w+.149,3.03,l+.131,'#958f86',concrete);
  p.box(0,h,0,w+.48,.244,l+.5,roof,steel);
  for(let n=Math.max(1,Math.round(w/12)),i=0;i<n;i++)p.box(w*((i+.5)/n-.5),h+.482,0,2.09,1.203,.824,'#93928b');
  for(const d of [-1,1]){
    const a=p.child(0,0,d*l/2,d<0?pi:0),end=p.child(d*w/2,0,0,d*pi/2);
    a.box(0,h-.527,.035,w,.559,.083,bricks?'#b3997e':kind==='rose'?'#a95847':'#978f7f');
    for(let f=0;f<levels;f++){
      const n=Math.floor(w/3.13);
      a.box(0,f*2.88+.67,.021,w,.058,.049,white);
      for(let k=0;k<n;k++){
        const X=((k+.5)/n-.5)*w,Y=2.11+2.88*f;
        if (f===0&&bricks)continue;
        opening(a,X,Y,1.49,1.47,pick(['#5d7077','#777f83','#49585d','#35444a']));
        if(f!==0&&k%5===1){
          const color=pick(['#9b8165','#c0b5a5','#c6c8c3','#ac6754','#975441']);
          a.box(X,Y-.77,.69,3.06,1.081,1.22,color,concrete);
          if(random()>.3){
            a.box(X,Y+.546,.67,3.001,1.53,1.162,'#616f72',clear);
            for(let v=-2;v<3;v++)a.box(X+v*.7,Y+.55,1.282,.047,1.58,.056,white);
          }
        }
      }
      end.box(0,.683+f*2.88,.064,l,.065,.127,white);
      if(bricks || kind!=='rose')for(const q of [-1.624,1.624])opening(end,q,2.14+2.88*f,1.433,1.417);
    }
  }
  if(bricks){
    const a=p.child(0,0,l*.5);
    a.box(0,1.3,.19,w,4.35,.27,'#8d593c',concrete);
    for(let i=-4;i<=4;i++)opening(a,i*3.42,1.891,1.77,1.85);
    a.box(0,3.61,.29,w+.031,.222,.451,'#754a37');
  }
}
function market(m,local){
  if(!local){
    const p=m.stand(...shops['223371959'].slice(0,3));
    p.box(0,2.164,0,29.45,8.45,16.29,'#c9c8bf',wood);
    p.box(0,6.42,0,29.97,.21,16.4,'#847f78');
    for(let i=0;i<5;i++)p.box(-9.11+4.2*i,6.67,-3.3+1.79*(i%2),.67,.41,.82,'#717578');
    for(const [a,w]of [[p.child(0,0,-8.16,pi),29.45],[p.child(14.728,0,0,pi/2),16.29]]){
      a.box(0,2.49,.094,w,3.97,.203,'#395265',clear);
      for(let i=0;i<w/1.471;i++)a.box(i*1.471-w/2,2.454,.208,.062,4,.128,'#8096a1');
      for(const h of [1.87,3.586,4.464])a.box(0,h,.228,w,.074,.122,'#b2b5b4');
      if(w>20)continue;
      a.label('OZON',-w*.343,5.398,.251,2.851,.85,'#513959');
      a.label('МАГНИТ | КОСМЕТИК',w*.314,5.416,.251,3.722,1.07,'#e2e3db','#923251');
      a.label('У Н И В Е Р С А М',0,3.99,.24,6.1,.63,'#314756');
      a.box(0,3.273,1.02,7.35,.997,1.82,'#a54a23',steel);
      a.label('Берег',0,3.264,1.941,3.119,.937,'#f3e5bb','#79321a');
      a.label('8 – 23',2.99,3.264,1.941,1.259,.73,'#f6ecc2','#9d4028');
      for(const d of [-1,1]){
        a.bar([d*3.302,-.019,1.804],[d*3.302,3.05,1.804],.067,'#898c87');
        const doors=a.child(d*.566,0,.274);
        opening(doors,0,1.658,1.014,2.019,glass,1);
        doors.box(-d*.358,1.633,.203,.043,.591,.081,white,steel);
        doors.box(0,.784,.161,1.011,.242,.03,white);
        doors.box(0,1.918,.173,.288,.194,.017,'#e0e0ca');
      }
      for(let j=0;j<4;j++)a.box(0,.219-j*.087,1.22+j*.32,7.83,.74-j*.149,2.231,'#ada897',concrete);
    }
  }
  const shop=m.stand(...shops['1386031960'].slice(0,3));
  shop.box(0,.73,0,6.79,4.51,4.83,'#d0c5b2',concrete);
  shop.box(0,3.008,0,7.02,.811,5.09,'#194481',steel);
  const a=shop.child(0,0,2.419);
  opening(a,0,1.36,5.84,2.22,glass,5);
  for(const d of [-1,1])a.box(d*1.84,1.938,.211,1.989,1.24,.128,'#d8d7cd',steel);
  a.label('ПРОСТО ХЛЕБ',0,3.009,.135,5.55,.681,'#194481');
  if(local)return;
  const pharmacy=m.stand(-169.2,1530.4,.226);
  pharmacy.box(0,1.18,0,7.966,4.84,14.52,'#af724c',wood);
  pharmacy.box(0,3.612,0,8.22,.315,14.741,'#64463b');
  const q=pharmacy.child(-4,0,0,-pi/2);
  for(const x of [-5.56,-3.16,-.78,1.411])opening(q,x,1.911,1.37,1.815);
  q.box(4.61,1.496,.453,2.437,2.86,.924,dark);
  q.box(4.61,2.993,.873,3.03,.296,2.27,white);
  q.box(4.61,3.83,1.17,1.13,.38,.19,'#43764d');q.box(4.61,3.83,1.17,.38,1.13,.19,'#43764d');
}
export function neighbors(m,local=false){
  m.tag('Здание с красной крышей');redHouse(m);
  if(local){m.tag('Хлебный киоск');market(m,true);return}
  m.tag('50 лет ВЛКСМ');
  housing(m,-152.917,1542.62,-1.348,34.69,18.997,4,'brick');
  housing(m,-87.42,1497.84,.237,132.05,16.77,5,'rose');
  housing(m,-165.47,1703.31,1.83,131.07,14.66,5,'grey');
  market(m);
  m.tag('Фон улицы');
  housing(m,-353.4,1595.65,.346,16.03,17.32,9,'grey');
  housing(m,-374.3,1584.77,.346,16.03,17.32,9,'grey');
}