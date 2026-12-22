// Пристройки к № 14 и № 16 не симметричны. Впереди широкое торговое
// крыло, справа от него в глубине — короткая часть. Вывески и входы
// размещены по снимкам панорам 2019 года 85d3_58-LgLcgf9r_AqaMA,
// I9IGolt46LcmpFYwWjxxLw и 3GW6bBhw8mghB1HGO5qpVw.
import { T, canvas, noise, material, steel, concrete, generator, pi } from './kosm10/kit.js';
import { aircon, windowSkin } from './kosm10/house.js';
import { steelDoor } from './kosm10/lower.js';

const dark='#403c3b', light='#ece5d3', blue='#1b3d7b', yellow='#dcba4b', red='#7d332f';
function board(p,x,y,z,w,h,draw,back){
  const height=Math.max(64,Math.round(1024*h/w));
  const surface=canvas(1024,height,(c,W,H)=>{
    c.fillStyle=back;c.fillRect(0,0,W,H);
    c.save();c.scale(W/1024,H/100);
    c.textAlign='center';c.textBaseline='middle';
    const text=(s,x,y,width,size,colour,weight='bold')=>{
      c.font=weight+' '+size+'px Arial';
      c.save();c.translate(x,y);c.scale(width/c.measureText(s).width,1);
      c.fillStyle=colour;c.fillText(s,0,0);c.restore();
    };
    draw(c,text);
    c.restore();
    noise(c,W,H,10);
  });
  p.box(x,y,z-.044,w+.024,h+.028,.079,dark,steel);
  p.panel(x,y,z,w,h,material(surface));
}

function palmira(p,w){
  board(p,0,3.54,1.121,w,1.337,(c,text)=>{
    for(let n=0;n<1024;n+=54){
      c.fillStyle='#281b143b';c.fillRect(n,0,1.22,100);
      c.fillStyle='#fffaf023';c.fillRect(n+1,0,1.55,100);
    }
    c.fillStyle='#af8d46';c.fillRect(0,0,59,100);
    text('СТО',29,49,55,32,'#efe3ab');
    const words=['ВАЗ ПАЗ УАЗ','Москвич','КамАЗ','ЗИЛ, УРАЛ','МАСЛА','ШИНЫ, ДИСКИ'];
    words.forEach((line,i)=>text(line,532,12+i*14.92,105,12.6,i<4?'#8a3428':'#322120'));
    c.fillStyle='#e4ded0';c.strokeStyle='#8d774e';c.lineWidth=1.86;
    c.beginPath();c.ellipse(711,50,114,41,0,0,2*pi);c.fill();c.stroke();
    c.strokeStyle='#963634';c.lineWidth=2.8;c.beginPath();
    c.moveTo(633,38);c.lineTo(650,33);c.bezierCurveTo(681,9,722,7,759,31);
    c.lineTo(787,37);c.stroke();
    text('ПАЛЬМИРА',710,46,177,26,'#17161b','italic bold');
    text('ПЛЮС',762,63,50,11.5,'#952e35');
    text('ТОРГОВАЯ СЕТЬ',709,75,116,9,'#251c1d');
    c.fillStyle='#323440';c.beginPath();c.ellipse(869,65,21,30,0,0,2*pi);c.fill();
    c.fillStyle='#c1c0ba';c.beginPath();c.ellipse(869,65,14,20,0,0,2*pi);c.fill();
    for(let i=0;i<5;i++){
      c.fillStyle='#373947';c.beginPath();
      c.ellipse(869+9*Math.sin(i*2*pi/5),65+12*Math.cos(i*2*pi/5),2,3,0,0,2*pi);c.fill();
    }
    for(const [i,line] of ['ЗАПЧАСТИ','ДЛЯ','ИНОМАРОК'].entries())text(line,959,24+i*24,114,16,'#873625');
    for(let n=0;n<1024;n+=10){
      c.fillStyle='#4e310943';c.fillRect(n,0,.98,8+(n*29)%18);
    }
  },yellow);
  board(p,-4.713,3.515,1.216,5.625,.657,(c,text)=>{
    c.fillStyle='#234086';c.fillRect(0,0,180,100);
    c.strokeStyle='#dfddd6';c.lineWidth=4;c.beginPath();
    c.ellipse(86,51,72,28,0,0,2*pi);c.stroke();
    text('Л',86,50,75,53,'#f4f6f7','italic');
    text('LADA',375,54,342,76,'#234588');
    text('Деталь',781,53,439,71,'#336b99','normal');
  },'#b6b7ad');
}

function energy(p,w){
  p.box(0,3.668,1.657,w+.095,1.026,.157,blue,steel);
  const n=Math.ceil(w/.099);
  for(let i=0;i<n;i++)p.box((i+.5)*w/n-w/2,3.668,1.742,.016,.996,.031,'#284278',steel);
  board(p,-4.272,3.62,1.806,6.21,1.045,(c,text)=>{
    for(const [n,r] of [[16,33.5],[10,24.3]])for(let j=0;j<n;j++){
      c.fillStyle='#efd452';c.beginPath();
      c.ellipse(128+r*2*pi*.93*Math.sin(j*2*pi/n)/2,44+r*Math.cos(j*2*pi/n),9,3.6,0,0,2*pi);c.fill();
    }
    text('ПЕРМЭНЕРГОСБЫТ',601,45,668,35,'#ecebe2');
    c.fillStyle='#f2c936';c.fillRect(0,85,1024,15);
    text('ЧУСОВСКОЕ ОТДЕЛЕНИЕ',510,93,303,9,'#45341b');
  },'#18276b');
}

function door(p,x,h,power) {
  const q=p.child(x,h,0),w=power?2.312:1.952,half=w/2;
  const frame=power?'#848582':'#77332f';
  q.box(0,1.093,.064,w+.151,2.229,.168,'#302f2d');
  q.box(0,1.056,.164,w+.051,2.107,.06,frame,steel);
  for(const s of [-1,1]){
    q.box(s*half,1.076,.213,.078,2.184,.078,frame,steel);
    q.box(0,s===1?2.101:.043,.212,w+.081,.089,.09,frame,steel);
  }
  if(power){
    for(const s of [-1,0,1])q.panel(s*w/3,1.341,.203,w/3-.092,1.369,windowSkin(3));
    for(const d of [-1,1]){
      q.box(d*w/6,1.087,.21,.072,2.085,.088,frame,steel);
      q.box(d*w/3,.339,.218,w/3-.133,.471,.033,'#777b7c',steel);
    }
    for(let i=0;i<8;i++)q.box(-.257+.074*i,1.277,.228,.029,1.419,.041,'#bbbfba');
    q.label('РЕЖИМ РАБОТЫ',-w/3,1.613,.244,.577,.302,'#2a4c6f',light);
  }else{
    q.box(0,1.055,.206,.073,2.08,.108,'#4e2924',steel);
    q.panel(.489,1.298,.205,.812,1.224,windowSkin(4));
    q.label('ОТКРЫТО',-.438,1.296,.22,.46,.234,'#e6c545','#413620');
    q.label('ГАЗ   ДЕТАЛИ МАШИН',0,2.349,.214,2.526,.336,'#272b2f','#ded8d0');
  }
  const a=power?w/6+.12:.103;
  for(const y of [.881,1.244])q.bar([a,y,.202],[a,y,.365],.018,'#959595');
  q.bar([a,.881,.365],[a,1.244,.365],.023,'#beb8ad');
}

// У лопаток на фасаде «Пермэнергосбыта» наклонная нижняя кромка.
// Одна геометрия для пяти параллельных железобетонных рёбер.
function fins(group,p){
  const path=[[0,-.67],[.392,-.67],[.392,1.07],[1.467,2.263],[1.467,3.051],[0,3.051]];
  const g=new T.ExtrudeGeometry(new T.Shape(path.map(v=>new T.Vector2(...v))),{depth:.202,bevelEnabled:false});
  g.rotateY(-pi/2);g.translate(.101,0,0);
  const positions=[-8.119,-.806,2.347,5.324,8.474];
  const mesh=new T.InstancedMesh(g,concrete,positions.length);
  const o=p.at(0,0,0),matrix=new T.Matrix4().makeBasis(
    p.at(1,0,0).sub(o),p.at(0,1,0).sub(o),p.at(0,0,1).sub(o));
  for(const [i,u]of positions.entries()){
    mesh.setMatrixAt(i,matrix.setPosition(p.at(u,0,0)));
    mesh.setColorAt(i,new T.Color('#ebe2ce'));
  }
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.name='Юности, 16 · Пермэнергосбыт';
  group.add(mesh);
}

function front(group,p,w,power,base,ground,flight,landing){
  const x=power?-4.273:-4.802,h=power?.328:.223,shade=power?1.709:1.076;
  p.box(0,3.603,shade/2,w,1.153,shade,'#b7b1a1',concrete);
  p.box(0,4.173,shade*.5,w+.123,.068,shade+.123,power?blue:red,steel);
  if(power){
    energy(p,w);
    fins(group,p);
    for(const u of [-.282,.601,3.491])aircon(p,u,2.143,.276);
    p.box(x,2.994,.861,5.609,.124,1.693,'#d6d4c8',concrete);
    for(const u of [-1,1])p.box(x+u*1.022,2.894,.774,.229,.114,.251,'#ebede5');
    landing(p.child(x,0,0),base,ground,flight,3.541,h,1.748,true);
  }else{
    palmira(p,w);
    p.box(0,1.504,.045,w-.021,2.965,.093,'#cecfc9',steel);
    for(let i=0;i<151;i++)p.box(w*((i+.5)/151-.5),1.517,.097,.017,2.948,.022,'#b5b5ae',steel);
    for(const u of [-9.03,-.702,2.825,5.978,8.889]){
      p.box(u,1.43,.53,.128,3.002,1.065,'#bfbeb6',steel);
      p.box(u,1.434,1.08,.042,2.874,.041,'#723533',steel);
    }
    p.label('G-Energy',-1.925,2.367,.131,2.175,.991,'#25292e','#968d70');
    p.label('АВТОМАСЛА',1.108,2.357,.122,2.813,.964,'#26292e','#d2ccc2');
    p.label('АВТОЗАПЧАСТИ',7.356,2.412,.122,2.365,.89,'#2c3132','#d9d6ca');
    landing(p.child(x,0,0),base,ground,flight,3.188,h,1.532);
  }
  door(p,x,h,power);
  for(const s of [-1,1])p.box(s*(w*.5-.059),1.613,shade*.5,.111,3.222,shade,'#dcd5c7');
}

function annex(p,w,power,base,ground,flight,landing) {
  if(power){
    const x=-w/2+1.82;
    p.box(x,1.519,.025,1.868,1.01,.095,light);
    p.panel(x,1.519,.079,1.713,.884,windowSkin(3));
    p.box(x,1.515,.162,.083,.91,.222,light);
    p.box(x,.948,.151,1.942,.087,.29,light);
    board(p,1.83,2.177,.127,5.224,2.388,(c,text)=>{
      c.fillStyle='#da7e37';c.fillRect(26,8,972,75);
      c.fillStyle='#f6f4ec';c.fillRect(762,11,209,68);
      c.fillStyle='#f7f4e2';c.fillRect(41,23,355,18);c.fillRect(163,46,295,18);
      text('ПОЛЕЗНАЯ',219,32,317,14,'#354363');
      text('ПОКУПКА',314,55,272,14,'#354363');
      c.fillStyle='#bd4a37';c.fillRect(758,12,214,6);
      c.fillStyle='#6c6a67';
      for(let n=0;n<7;n++)c.fillRect(783,23+n*6,n%3?155:101,2);
      c.fillStyle='#f1e6d5';c.fillRect(97,86,621,4);
      c.fillStyle='#262a34';c.translate(568,44);c.rotate(.14);
      c.fillRect(-83,-21,182,36);c.fillRect(-106,15,218,5);
      c.fillStyle='#404854';c.fillRect(-69,-19,147,30);
    },'#2f4477');
    p.label('ЮНОСТИ   16',w/2-.673,2.045,.111,1.214,.232,blue);
  }else{
    const x=-1.363,h=.766;
    landing(p.child(x,0,0),base,ground,flight,1.818,h,1.061,true);
    steelDoor(p,x,h,'#824036',false,1.136);
    for(const u of [-.883,.883]){
      p.box(x+u,1.912,1.121,.043,2.61,.043,dark,steel);
      p.bar([x+u,3.23,.092],[x+u,3.218,1.162],.029,dark);
    }
    p.box(x,3.203,.62,1.97,.057,1.323,'#aca295',steel,0,.071);
    p.label('АВТОЗАПЧАСТИ',2.059,2.518,.119,4.112,.968,'#dcc751','#30554b');
  }
}

export function shop(m,t,ground,flight,landing){
  const power=t.key==='230729786',r=t.outline,base=t.base;
  const [X,Z]=r[0],shape=new T.Shape(r.map(([x,z])=>new T.Vector2(x-X,Z-z)));
  const h=t.profile.eave;
  const floor=Math.min(t.foundation,-1.08),fill=power?'#eee6d9':'#d8ceb9';
  const slab=(bottom,top,colour)=>{
    const g=new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});
    g.rotateX(-pi/2);
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:colour}));
    mesh.position.set(X,base+bottom,Z);
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=t.address;m.group.add(mesh);
  };
  slab(floor,.239,'#7f766d');
  slab(.239,h-.18,fill);
  slab(h-.18,h-.045,'#7e776e');
  const rng=generator(power?1616:1414);
  for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[a,b]=r[(i+1)%r.length];
    const dx=a-x,dz=b-z,w=Math.hypot(dx,dz);
    const p=m.world.child((x+a)*.5,base,(z+b)*.5,Math.atan2(dz,-dx));
    p.box(0,h-.105,.019,w+.038,.245,.174,power?blue:'#725348',steel);
    p.box(0,h+.025,.028,w+.062,.04,.223,power?'#4a6387':'#996455',steel);
    if(i===1)annex(p,w,power,base,ground,flight,landing);
    if(i===3)front(m.group,p,w,power,base,ground,flight,landing);
    if(i!==3){
      for(let j=1;j<w/2;j++)p.box(j*2-w/2,2.107,.003,.032,3.729,.012,power?'#d9d1c6':'#c4bbac');
      if(w>6)p.box(0,2.821,.026,w,.038,.052,'#a5a191');
    }
    if(i===7||i===0){
      for(const d of [-1,1]){
        const x=d*(w/2-.538);
        p.solid('rod',x,2.11,.117,.086,3.94,.086,'#857c69',steel);
        for(const y of [.38,1.779,3.63])p.box(x,y,.106,.195,.052,.221,'#66635c',steel);
        p.bar([x,.212,.117],[x,.106,.369],.078,'#93897b');
      }
    }
    if(i===4){
      p.box(-w/2+2.273,1.614,.043,1.894,1.842,.127,'#adaba3');
      p.panel(-w/2+2.273,1.615,.107,1.681,1.632,windowSkin(3));
      for(let n=-3;n<=3;n++)p.box(-w/2+2.273+n*.219,1.615,.153,.028,1.654,.042,dark,steel);
      p.box(-w/2+2.273,1.618,.165,1.667,.028,.028,dark,steel);
    }
    if(i===0)for(let j=1;j<16;j++){
      const depth=1.106*j;
      p.box(-.01*j,h-.038,-depth,w-.114,.029,.048,rng()>.48?'#8a8477':'#68625b');
    }
  }
}
