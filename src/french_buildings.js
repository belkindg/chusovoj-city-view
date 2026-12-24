// Французская у Челюскинцев. У обоих павильонов адреса по Максима Горького.
// Контуры остаются в общем реестре зданий, включая их препятствия для ходьбы.
import { block, plane, wallFrame } from './architecture.js';
import { solid, light, entry, flat, paint, tone, metal, trim, mix, xz } from './newtown_forms.js';
import { beam, pipe } from './plant.js';
import { sign, printPanel, word, fill, poly, drainpipe, barrier } from './old_street_art.js';

const dark=paint('#3a4144'), rust=paint('#715345'), iron=paint('#777f7c');
const white=paint('#ece8dc'), blue=paint('#244382'), fascia=paint('#984c42');
const level=(c,ring)=>Math.max(...ring.map(p=>c.at(...p)))+.012;

// Уличное крыло с датой «1973». Три вертикальные полосы стальных переплётов,
// белое окно над дверью и низкая пристройка с отдельной кровлей.
function tallPane(c,f,x,w,k){
  const b=c.b,l=x-w/2,r=x+w/2;
  block(b,f,l-.053,r+.053,1.29,5.52,-.03,.042,dark);
  const colors=['#50595c','#454e53','#424545','#585652','#666359','#545455'];
  for(let row=0;row<5;row++){
    const y=1.33+.829*row;
    plane(b,f,l+.031,r-.031,y,y+.79,.05,paint(colors[(k+row*5)%colors.length]));
    if(row===2)block(b,f,l-.063,r+.063,y-.081,y+.04,.035,.122,rust);
  }
  for(const u of [l,l+w*.47,r])block(b,f,u-.025,u+.025,1.27,5.54,.048,.078,rust);
  c.detail(n=>{
    for(let i=0;i<5;i++){
      const y=1.32+i*.831;
      for(const u of [.236,.74])plane(n,f,l+u*w-.017,l+u*w+.017,y,y+.81,.086,dark);
      plane(n,f,l,r,y-.018,y+.015,.093,rust);
      if(i<2)plane(n,f,l+.04,r-.06,y+.07,y+.132,.097,iron);
    }
    block(n,f,l-.077,r+.081,1.22,1.29,.068,.21,iron);
  });
}
function shopWing(c,ring){
  const b=c.b,Y=level(c,ring),mid=mix(ring[5],ring[0],.704);
  const main=[mid,ring[2],ring[3],ring[4],ring[5]];
  const wall=solid(c,main,Y,7.54,'#d5c5a6','brick',1.19,'#d4cfbf');
  flat(c,main,Y,7.5,'#716f65','#64594f',.12);
  const f=wall[4],L=f.length,d=L*.666;
  for(const s of [.204,.445,.847])tallPane(c,f,L*s,s>.6?1.31:1.54,Math.round(s*6));
  light(c,f,d,4.11,1.34,1.39,2,3,white,.074,true);
  entry(c,f,d,.324,1.07,2.31,'#526069',.02,false);
  block(b,f,d-1.02,d+1.08,2.88,3.02,.14,1.36,iron);
  for(const x of [d-.96,d+.98]){
    beam(b,f.point(x,3.26,.13),f.point(x,2.965,1.31),.055,.054,rust);
    beam(b,f.point(x,2.32,.12),f.point(x,2.895,1.14),.058,.058,iron);
  }
  for(const e of wall)block(b,e,-.014,e.length+.014,1.176,1.248,.0,.09,white);
  block(b,f,1.31,L-1.1,5.553,5.685,0,.105,white);
  printPanel(c,f,L*.448,L*.63,5.78,6.56,.034,236,78,(g,w,h)=>{
    fill(g,'#cbb99a',w,h);
    word(g,'1973',w/2,41,w-9,78,'#914d38','900','Georgia');
    for(let y=5;y<h;y+=8){
      g.fillStyle='rgba(116,103,84,.46)';g.fillRect(0,y,w,1.4);
      for(let i=(y%16)*1.75;i<w;i+=43)g.fillRect(i,y,1.2,8);
    }
  });
  // Вентиляционный дефлектор с видимым снизу раструбом.
  const p=(h)=>f.point(L*.372,h,-2.92);
  pipe(b,[p(7.43),p(8.7)],.351,rust,12,true);
  pipe(b,[p(8.42),p(9.51)],.813,paint('#50483e'),16,true);
  pipe(b,[p(9.43),p(9.57)],.886,dark,16,true);
  const side=wall[3];
  tallPane(c,side,5.29,1.65,2);
  entry(c,side,9.55,.175,1.76,2.37,'#a7a79e',.03,false);
  block(b,side,8.28,10.84,2.66,2.82,.03,.68,white);
  block(b,side,8.39,10.96,4.5,5.78,.001,.043,paint('#914a3c'));
  block(b,side,8.24,11.1,5.77,5.95,.012,.11,iron);
  sign(c,side,11.53,4.23,.071,'17',.42,.435,'#244778','#ffeeda',true);
  drainpipe(c,f,1.08,.28,7.52,'#755445',.177);
  c.detail(n=>{
    // Малый блок, подвесы и кабель под верхним рядом рам.
    block(n,f,L*.839-.263,L*.839+.278,4.92,5.376,.084,.53,trim);
    plane(n,f,L*.839-.208,L*.839+.21,4.977,5.32,.54,metal);
    for(let i=0;i<5;i++)plane(n,f,L*.839-.22,L*.839+.24,5+i*.062,5.019+i*.062,.552,white);
    for(const x of [1.31,L-1.1])beam(n,f.point(x,3.35,.21),f.point(x,7.46,.21),.059,.06,rust);
    for(const y of [3.35,7.29])beam(n,f.point(1.31,y,.217),f.point(L-1.1,y,.217),.054,.055,rust);
    for(let u=0;u<5;u++)plane(n,side,8.4,10.94,4.58+u*.244,4.609+u*.244,.069,rust);
    for(let u=.4;u<side.length-.3;u+=.71)plane(n,side,u,u+.021,.19,1.16,.022,tone(white,.67));
  });
  const shed=[mid,ring[0],ring[1],ring[2]];
  const [e]=solid(c,shed,Y,3.69,'#e4dfcc','brick',.46,'#aea798');
  const roof=paint('#6e706d');
  for(const [i,j]of [[0,1],[3,2]]){
    const p=(a,h)=>[shed[a][0],Y+h,shed[a][1]];
    b.face(p(i,3.67),p(j,3.67),p(i,5.42),paint('#9d9f96'));
    beam(b,p(i,5.42),p(j,3.76),.14,.126,rust);
  }
  b.quad(...shed.map(([x,z],i)=>[x,Y+(i===0||i===3?5.42:3.76),z]),roof);
  for(const x of [.54,2.38]){
    block(b,e,x,x+1.76,.17,3.12,.012,.13,x>1?metal:iron);
    block(b,e,x-.041,x+.027,.175,3.12,.11,.163,rust);
  }
  block(b,e,.5,4.17,3.09,3.25,.05,.212,white);
  for(const e of [wall[0],wall[2]])if(e.length>9.5)
    for(let u=2;u<e.length-1;u+=4.06)light(c,e,u,3.27,1.67,2.22,3,2,metal,.036,true);
}

// Синий «Дилижанс». Первый ряд витрин обращён к остановке.
function kiosk(c,ring){
  const b=c.b,Y=level(c,ring),all=solid(c,ring,Y,3.68,'#264a91','plaster',.32,'#756f63');
  flat(c,ring,Y,3.7,'#8f786b','#b2aaa0',.14);
  const f=all[0],L=f.length,u=.393*L;
  for(const i of [0,1,5]){
    const e=all[i],p=e.point,w=e.length;
    const pt=(x,t)=>p(x,3.26+t*1.02,.43-.33*t);
    b.quad(pt(-.17,0),pt(w+.17,0),pt(w+.17,1),pt(-.17,1),fascia);
    block(b,e,-.17,w+.17,3.184,3.26,.021,.475,tone(fascia,.63));
    block(b,e,-.204,w+.204,4.253,4.354,-.19,.164,iron);
    plane(b,e,0,w,3.647,4.282,-.13,tone(fascia,.7));
    c.detail(n=>{
      for(let s=0;s<w;s+=.253)beam(n,pt(s,0),pt(s,1),.027,.033,tone(fascia,.73));
      for(let s=.25;s<w;s+=.324)plane(n,e,s,s+.017,.37,3.17,.01,tone(blue,.67));
    });
  }
  block(b,f,.46,6.16,.861,2.87,.024,.138,white);
  for(let i=0;i<4;i++){
    const q=.62+i*1.351;
    light(c,f,q+.641,1.062,1.313,1.569,1,1+i,white,.077,false);
    c.detail(n=>{
      for(let j=0;j<3;j++)plane(n,f,q+.104,q+1.18,1.39+j*.397,1.421+j*.397,.226,tone(white,.65));
      plane(n,f,q+.065,q+.086,1.11,2.5,.188,iron);
    });
  }
  light(c,f,10.31,.97,1.65,1.89,1,1,white,.09,false);
  entry(c,f,u,.19,1.85,2.67,'#e6e5df',.045,false,true);
  for(const q of [u-1,u+1])block(b,f,q-.069,q+.069,.21,2.99,.079,.257,white);
  plane(b,f,u-.88,u+.88,.531,1.04,.236,white);
  block(b,f,u-1.24,u+1.23,2.98,3.104,.118,.814,white);
  for(const x of [6.34,16.91]){
    beam(b,f.point(x,3.44,.073),f.point(x,5.77,.064),.105,.089,metal);
    beam(b,f.point(x,5.55,.03),f.point(x,3.86,-1.39),.057,.058,metal);
  }
  block(b,f,5.31,17.6,4.4,5.79,-.075,.161,dark);
  printPanel(c,f,5.327,17.58,4.422,5.766,.174,792,92,(g,w,h)=>{
    fill(g,'#203667',w,h);
    word(g,'ПРОДУКТЫ',101,51,171,29,'#f9eadb');
    word(g,'ПРОДУКТЫ',689,51,167,29,'#f9eadb');
    for(const [size,color]of [[63,'#f7ecda'],[57,'#df5639']])
      word(g,'Дилижанс',395,49,396,size,color,'italic 900');
  });
  sign(c,f,1.05,3.021,.155,'24 ЧАСА',1.39,.294,'#263a66');
  drainpipe(c,f,L-.13,.32,3.48,'#918f83',.27);
  drainpipe(c,f,.093,.22,3.48,'#a5a28e',.263);
  const back=all[4];
  entry(c,back,back.length*.26,.28,1.09,2.3,'#53565a',.016,true);
  for(let x=.8;x<back.length-.6;x+=2.39)if(Math.abs(x-back.length*.26)>1.35)
    light(c,back,x,1.973,1.21,.65,2,3,iron);
}
export function frenchBuilding(c,key,ring){
  if(key==='230568326')shopWing(c,ring);
  else kiosk(c,ring);
}

// Справа от мастерской, у тротуара в сторону Трудовой.
export function serviceBox(c){
  const x=640.8,z=126.3,a=-37*Math.PI/180;
  const f=wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],c.at(x,z));
  const ring=[[-3.77,2.225],[3.77,2.225],[3.77,-2.225],[-3.77,-2.225]].map(([u,v])=>xz(f.point(u,0,v)));
  const [e]=solid(c,ring,c.at(x,z),3.26,'#bcbeb6','plaster',.24,'#76776e');
  flat(c,ring,c.at(x,z),3.25,'#677269','#267162',.064);
  block(c.b,e,-.26,e.length+.26,3.15,3.31,-.16,.33,paint('#34655b'));
  for(const u of [1.86,5.47]){
    block(c.b,e,u-1.28,u+1.28,.15,2.96,.013,.118,paint('#22816e'));
    for(const d of [-1.2,0,1.2])block(c.b,e,u+d-.033,u+d+.033,.15,2.97,.11,.18,dark);
    block(c.b,e,u-.18,u+.18,1.12,1.31,.122,.22,metal);
  }
  c.collision.insert([ring]);
}


// Обе посадочные площадки и маршрутные таблички уже есть в bus_sites.
// Пассажир может пройти от каждой точки посадки вдоль всего края.
export function stationCanopy(c,red){
  const [x,z,a,w,depth,h]=red?[591.35,133.76,147,4.04,1.36,2.69]:[601.79,177.8,-27.16,5.69,2.24,2.91];
  const ca=Math.cos(a*Math.PI/180),sa=Math.sin(a*Math.PI/180);
  const f=wallFrame([x,z],[x+ca,z+sa],c.at(x,z)+.104),p=f.point,b=c.b;
  const rail=red?paint('#9d2b2a'):paint('#434946'),glass=red?paint('#949795'):paint('#65665d');
  const l=-w/2,r=w/2,k=-depth/2,t=depth/2,contact=(u,v)=>xz(p(u,0,v));
  for(const s of [l,r]){
    for(const d of [k,t]){
      const [X,Z]=contact(s,d);
      beam(b,[X,c.at(X,Z)-.106,Z],p(s,h,d),.08,.09,rail);
    }
    if(red&&s===l)continue;
    block(b,f,s-.054,s+.054,.268,h-.12,k,t,glass);
    for(let i=0;i<=3;++i)beam(b,p(s,.273+i*.744,k-.02),p(s,.273+i*.744,t+.044),.145,.07,rail);
    barrier(c,contact(s,k),contact(s,t));
  }
  block(b,f,l,r,.243,h-.119,k-.005,k+.033,glass);
  for(let i=0;i<4;i++)block(b,f,l,r,.23+.75*i,.286+.75*i,k-.047,k+.082,rail);
  for(let i=1;i<4;i++)block(b,f,l+w*i/4-.04,l+w*i/4+.038,.212,h-.01,k-.029,k+.108,rail);
  block(b,f,l-.102,r+.112,h-.139,h+.055,k-.099,t+.188,red?white:iron);
  block(b,f,l-.09,r+.09,h-.374,h+.031,t-.026,t+.26,red?white:dark);
  if(red){
    block(b,f,r-.109,r+.29,-.066,h+.031,t-.275,t+.252,trim);
    printPanel(c,f,l-.07,r+.248,h-.351,h+.017,t+.276,568,54,(g,W,H)=>{
      fill(g,'#e2e0d8',W,H);
      word(g,'А',31,29,51,48,'#c11022','900');
      for(const [u,color]of [[94,'#ca2931'],[109,'#5a5651']])
        poly(g,color,[[u,0],[u+14,0],[u+4,54],[u-10,54]]);
      word(g,'ДИЛИЖАНС',300,30,296,36,'#403c3e');
    });
    block(b,f,l-.071,l+.29,.32,.67,t-.312,t+.063,iron);
    block(b,f,l-.021,l+.24,.668,.696,t-.28,t+.04,dark);
  }else{
    for(let i=0;i<4;i++){
      const u=.17+i*.586-w*.26;
      printPanel(c,f,u,u+.485,1.22,1.95,k+.14,72,94,(g,W,H)=>{
        fill(g,['#adab8d','#9f9376','#c9c2a8','#d9baa2'][i],W,H);
        for(let j=0;j<7;j++){g.fillStyle=j? '#6e746c':'#444841';g.fillRect(8,7+j*10,j%3===0?51:42, j?2:5);}
      });
    }
  }
  const s=w*.328;
  for(const u of [-s,s])block(b,f,u-.06,u+.056,-.14,.388,k+.18,k+.516,rail);
  for(let i=0;i<3;i++)block(b,f,-s-.17,s+.17,.361,.44,k+.12+i*.146,k+.247+i*.146,paint(red?'#79513e':'#483f34'));
  barrier(c,contact(l,k),contact(r,k));
  barrier(c,contact(-s,k+.37),contact(s,k+.37),.226);
}
