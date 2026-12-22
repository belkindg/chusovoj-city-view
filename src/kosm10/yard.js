import {pi,ground,place,random,pick,concrete,wood,steel,shade,clear} from './kit.js';
const dark='#3b3d3f',iron='#605f57',green='#536c56',rust='#8e593d',blue='#315478',sand='#dcc78a';
function bench(m,x,z,a){
  const p=m.stand(x,z,a);
  for(const d of [-.781,.781]){
    p.box(d,.18,0,.154,.54,.413,'#837b6d',concrete);
    p.box(d,.413,0,.151,.085,.531,dark,steel);
  }
  for(let i=-1;i<=1;i++)p.box(0,.496,i*.162,2.05,.083,.142,i?'#997456':'#937358',wood);
}
function court(m) {
  const a=-247.79,b=-231.54,z=1575.27,Z=1570.23,ang=Math.atan2(z-Z,b-a);
  for (const [x,h,rot]of [[a,z,ang+pi/2],[b,Z,ang-pi/2]]){
    const p=m.stand(x,h,rot),{box,bar}=p;
    bar([0,-.39,0],[0,3.4,0],.062,'#54745a');
    bar([0,-.14,0],[0,.51,0],.078,'#695949');
    for(let j=0;j<6;j++)bar([0,.52+j*.155,0],[0,.557+j*.155,0],.065,j%2?green:'#716648');
    m.shadeAt(x,h,rot,.52,.47,.68);
    box(0,3.27,.69,1.78,1.18,.09,'#859374',wood);
    box(0,3.27,.741,1.719,1.134,.021,'#8c9978',wood);
    for(let u=-4;u<=4;u++){
      box(u*.189,3.263,.638,.174,1.158,.031,u%3?'#768461':'#657f60',wood);
      for(let yy of [2.804,3.694])box(u*.189,yy,.611,.023,.019,.032,rust);
    }
    for(const d of [-1,1]){
      box(d*.845,3.25,.619,.048,1.16,.056,green);
      bar([0,2.53,0],[d*.704,3.73,.609],.042,green);
      bar([0,3.35,0],[d*.657,3.42,.616],.038,green);
      box(d*.261,3.178,.757,.038,.4,.009,'#b0ac8e');
    }
    for(const y of [3.38,2.991])box(0,y,.754,.56,.039,.013,'#b0ac8e');
    for(const y of [2.78,3.74])box(0,y,.61,1.74,.059,.067,green);
    if(x===a) {
      box(0,3.02,.843,.17,.082,.32,rust,steel);
      p.solid('ring',0,3.052,1.101,.223,.223,.144,rust,steel,0,pi/2);
    }
    for(let i=0;i<13;i++)box((random()-.5)*1.56,2.84+random()*.92,.755,.06,.038,.004,'#898a69');
  }
  // Во дворе у разветвления — невысокая карусель, рама песочницы, остатки старого ограждения.
  const turn=m.stand(-245.51,1561.16,.39);
  m.shadeAt(-245.51,1561.16,.39,1.78,1.44,.57);
  turn.solid('round',0,.051,0,.43,.113,.43,'#8a8777',concrete);
  turn.solid('round',0,.257,0,.082,.538,.082,'#6f6555',steel);
  turn.solid('round',0,.417,0,.168,.236,.168,'#47716a',steel);
  const rot=turn.child(0,.439,0,.151,.058,.19);
  const yellow='#c19b40',jade='#488276';
  for(let k=0;k<4;k++){
    const n=rot.child(0,0,0,pi*k/2);
    n.bar([0,-.057,0],[0,-.199,1.13],.051,jade);
    n.bar([0,.049,0],[0,.583,.77],.025,yellow);
    n.bar([0,-.138,.476],[0,.457,.476],.024,jade);
    for(const d of [-1,1]){
      n.bar([0,-.133,.529],[d*.352,-.124,1.104],.03,jade);
      n.bar([d*.32,-.134,1.042],[d*.32,.446,1.042],.025,yellow);
      n.bar([d*.32,.446,1.042],[d*.19,.502,.648],.023,yellow);
      n.bar([d*.19,.502,.648],[d*.166,-.122,.626],.02,jade);
      n.box(0,-.077,.852+d*.103,.721,.057,.194,k===0?'#436874':'#995f39',wood);
      n.bar([d*.32,.45,1.042],[0,.502,1.087],.024,yellow);
    }
    n.bar([-.192,.502,.646],[.19,.502,.646],.023,'#b7a04a');
    n.box(0,.307,1.061,.621,.195,.054,k%2?'#748d82':'#886437',wood,0,.161);
    for(let j=0;j<7;j++){
      const spot=t=>[1.131*Math.sin(t),-.197,1.131*Math.cos(t)];
      n.bar(spot(j*pi/14),spot((j+1)*pi/14),.024,k===0?rust:yellow);
    }
  }
  const pit=m.stand(-238.76,1560.21,.273);
  pit.box(0,.021,0,3.16,.113,2.65,'#bc9d6d',concrete);
  for(const d of [-1,1]){
    pit.box(0,.093,d*1.341,3.18,.194,.087,rust,wood);
    pit.box(d*1.57,.093,0,.085,.194,2.69,green,wood);
    pit.box(0,.202,d*1.34,3.32,.053,.2,'#c3b493',wood);
    pit.box(d*1.55,.202,0,.203,.052,2.47,'#bba589',wood);
  }
  pit.solid('ball',-.34,.082,.27,.75,.207,.55,'#c2a375',concrete);
  pit.solid('cone',.662,.245,.97,.11,.237,.11,'#327a8c');
  pit.solid('round',.662,.373,.97,.134,.031,.134,'#255e73');
  for(let j=0;j<26;j++){
    const t=j*pi*.37;
    pit.solid('stone',.93*Math.cos(t),.063,.76*Math.sin(t),.106,.058,.119,j%2?'#c4aa75':'#d3ba88',concrete);
  }
  for(const u of [-.36,.36]){
    pit.bar([u,.083,-1.57],[u,.658,-1.57],.035,'#409282');
    pit.bar([u,.653,-1.57],[u,.386,-1.93],.031,'#427364');
  }
  pit.bar([-.36,.673,-1.57],[.36,.673,-1.57],.036,'#378775');
  pit.box(0,.393,-1.89,.719,.061,.264,'#8a5e3a',wood);
  for(const [x,z,r]of [[-231.52,1574.38,.46],[-268.82,1570.7,.4],[-232.95,1555.22,.29]]){
    m.stand(x,z,.22).solid('tire',0,-.08,0,r,r,r,'#414644');
  }
  for(let i=0;i<18;i++){
    const x=-252+random()*21,z=1551+random()*18;
    if(Math.hypot(x+247.4,z-1561)<1.42 || Math.hypot(x+239,z-1559)<2.12)continue;
    m.stand(x,z).solid('stone',0,.071,0,.18+random()*.18,.15,.236,'#aa9c88',concrete,random()*pi);
  }
  const small=m.stand(-282.11,1603.1,.23);
  for(const d of [-.6,.6])for(const q of [-.6,.6]) small.box(d,1.13,q,.082,2.34,.083,rust);
  small.box(0,1.48,0,1.26,.107,1.26,'#a67945');
  small.box(0,2.44,0,1.46,.2,1.46,'#9d4640');
  for(const d of [-1,1])small.bar([d*.35,1.5,.61],[d*.35,.18,3.1],.048,'#9a4540');
  small.box(0,.85,1.83,.719,.083,2.8,'#a6a797',steel,0,.499);
  for(let i=0;i<5;i++)small.box(0,1.384-i*.282,-.74-i*.2,.76,.1,.226,'#6c8d6d');
  for (const d of [-1,1])for(const t of [-1,1])small.bar([3.59+d*.75,0,t*1.65],[3.59,2.48,t*1.65],.067,green);
  small.bar([3.59,2.48,-1.65],[3.59,2.48,1.65],.08,green);
  for (const q of [-.74,.74]){
    for(const d of [-1,1])small.bar([3.59,2.48,q+.3*d],[3.59,.55,q+.3*d],.019,dark);
    small.box(3.59,.54,q,.46,.082,.685,'#c6914e');
  }
  for(const a of [[-268.94,1570.14,-1.27],[-190.41,1580.12,-1.21],[-274.71,1604.84,1.89]])bench(m,...a);
}
function lighting(m,local) {
  // Кривые консоли у перекрёстка и старая деревянная опора с растяжками во дворе.
  const street=[[-337,1525.5],[-284.27,1507.41],[-234.81,1477.65],[-213.92,1485.43],[-196.8,1491.91],[-186.96,1526.53],[-179.24,1551.53],[-175.75,1566.28],[-163.15,1611.8]];
  const back=[[-271,1553.52],[-247.26,1552.42],[-245.51,1575.72],[-235.21,1593.74],[-199,1589]];
  function poles(points,small){
    const roots=[];
    points.forEach(([x,z],i)=>{
      const p=m.stand(x,z,small?.3: i<4?-1.26+(i===2?pi:0):1.86);
      if(small&&i===2){
        for(const side of [-1,1]){
          p.box(side*.148,1.059,.0,.175,2.567,.231,'#858174',concrete);
          for(let n=0;n<3;n++)p.box(side*.148,.44+n*.726,0,.202,.052,.248,'#4c4136',steel);
        }
        for(let k=0;k<4;k++)p.wire([-.206,1.055+.112*k,.11],[.182,1.055+.112*k,.125],.055,.024,'#423733');
      }
      const h=small?6.2:i===6?9.13:8.56;
      p.solid('cone',0,h*.47,0,.196,h*1.12,.196,small?'#716054':'#89867f',small?wood:concrete);
      p.solid('round',0,.512,0,.175,1.39,.175,small?'#797269':'#b1aba2',concrete);
      for(const y of [1.09,3.25,h-.87,h-.35])p.solid('round',0,y,0,.173-.06*y/h,.066,.173-.06*y/h,dark,steel);
      for(const v of [-1,1])p.solid('round',v*.4,h-.26,0,.06,.158,.06,dark);
      p.box(0,h-.39,0,1.19,.081,.077,dark,steel);
      p.box(0,2.08,.138,.216,.34,.128,'#b6b0a0',steel);
      p.bar([.13,.13,0],[.131,h-.45,0],.011,dark);
      let a=[0,h-1,0];
      for(let j=1;j<=6;j++){
        const t=j*pi/12,b=[0,h-1+1.24*Math.sin(t),.978*(1-Math.cos(t))];p.bar(a,b,.042,iron);a=b;
      }
      p.bar(a,[0,h+.24,1.63],.04,iron);
      p.box(0,h+.24,1.82,.343,.142,.793,'#646765',steel);
      p.box(0,h+.16,1.82,.304,.033,.749,'#eae3bd');
      roots.push([x,ground(x,z)+h-.3,z]);
    });
    for(let i=1;i<roots.length;i++){
      for(const k of [-.38,.38]){
        const ends=roots.slice(i-1,i+1).map(([x,y,z])=>[x+k,y,z]);
        if(!small&&i===2)continue;
        m.world.wire(...ends,Math.min(.88,.012*Math.hypot(ends[1][0]-ends[0][0],ends[1][2]-ends[0][2])),.017);
      }
    }
  }
  // На магистралях остаются городские опоры с их исходными координатами.
  if(!local)poles(street,false);
  poles(back,true);
  const p=m.stand(-226.11,1501.39,.222);
  p.box(0,2.3,0,.245,4.6,.242,'#737776',steel);
  for(const a of [0,pi]){
    const v=p.child(0,4.7,0,a);
    v.box(0,0,0,5.93,2.91,.26,iron,steel);
    v.label('ОФИСМАГ|ВСЁ ДЛЯ ШКОЛЫ',0,0,.138,5.81,2.78,'#f6e9c5','#a3312a');
  }
}
function stop(m) {
  const p=m.stand(-178.03,1563.89,1.846);
  p.box(0,.042,0,6.12,.244,2.91,'#85827b',concrete);
  p.box(0,1.38,-1.017,4.78,2.36,.089,'#1a3c74',steel);
  for(const d of [-1,1]){
    p.box(d*2.359,1.349,-.159,.062,2.389,1.84,'#1f4b86',steel);
    for(let i=-4;i<=4;i++)p.box(2.396*d,1.36,i*.19-.13,.067,2.36,.054,'#1b427f');
    p.box(d*2.29,1.402,.8,.086,2.51,.073,blue);
    p.box(d*1.117,1.565,-.917,1.932,1.394,.071,'#d9d8cd');
    p.label(d<0?'РАСПИСАНИЕ':'ЧУСОВОЙ',d*1.117,2.02,-.875,1.73,.238);
    for(let j=0;j<9;j++)p.box(d*1.117,1.802-j*.091,-.872,1.23+random()*.45,.023,.02,'#718392');
    for(const y of [0,.12,.24])p.box(d*1.072,.603,y-.753,1.97,.079,.114,'#ae8357',wood);
    for(const x of [d*.341,d*1.828])p.box(x,.367,-.695,.079,.52,.08,blue);
  }
  p.box(0,2.619,-.035,5.276,.14,2.421,'#1a3767',steel,0,-.081);
  for(let i=-16;i<=16;i++)p.box(i*.157,2.714,-.03,.072,.056,2.422,'#385788',steel,0,-.081);
  p.bar([-3.15,0,.51],[-3.15,3.19,.51],.049,iron);
  const q=p.child(-3.15,2.987,.51,pi/2);
  q.box(0,0,0,.701,.961,.059,'#245597');
  q.box(0,.081,.035,.589,.618,.032,'#f4f3ec');
  q.box(0,.074,.062,.472,.245,.028,dark);
  for(let i=-1;i<=1;i++)q.box(i*.135,.127,.08,.108,.083,.016,'#d7e5e6');
  for(const x of [-.147,.147])q.solid('round',x,-.06,.09,.046,.042,.046,dark,steel,0,pi/2);
  p.box(2.86,.504,.29,.41,.7,.45,blue);p.box(2.86,.856,.29,.39,.04,.43,dark);
}
export function yard(model,local=false){
  model.tag('Площадки и мебель');court(model);
  model.tag('Фонари и провода');lighting(model,local);
  model.tag('Остановка у магазина');stop(model);
}