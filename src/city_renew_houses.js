import { paint, tone, solid, gable, light, entry, shaft, drain, plaque, xz, mix, atHeight } from './newtown_forms.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { path, fence, garage, logs, casing, outbuilding, bath, beds } from './city_renew_details.js';

const cream='#ebe3d0',ash='#81756a',clay='#a54c3b';
const trim=paint(cream);
function windows(c,f,list,y,w=1.4,h=1.42,n=2,col=cream){
  for(const u of list)light(c,f,u,y,w,h,n,Math.round(u*6),col);
}
function vent(c,f,u,y,w,wall){
  plane(c.b,f,u-w/2-.06,u+w/2+.06,y-.066,y+.52,.085,paint(wall));
  plane(c.b,f,u-w/2,u+w/2,y,y+.453,.094,paint('#342f28'));
  c.detail(n=>{
    for(let k=0;k<4;k++)plane(n,f,u-w/2,u+w/2,y+.05+k*.105,y+.097+k*.105,.11,tone(wall,.83));
  });
}

// Поворот у Ляминского переулка. В 2013 году на месте стояла
// повреждённая белая кладка, теперь на западной части видна тёмная крыша.
export function bend(c,{p,ring,w,d,y,h}){
  const wall='#d4c7b2',roof='#66443b';
  const [f,left,back,right]=solid(c,ring,y,3.29,wall,'brick',.55,'#915b46');
  gable(c,ring,y,3.29,h-3.29,roof,'#a78662');
  windows(c,f,[1.64,4.28,8.87],1.27,1.17,1.35);
  windows(c,right,[1.29,4.8],1.28,1.08,1.33);
  windows(c,back,[3.02,8.05],1.33,1.19,1.29);
  light(c,left,2.24,1.37,1.2,1.27);
  entry(c,right,2.98,.43,.97,2.06,'#654839',0,true);
  for(const a of [left,right])vent(c,a,d/2,3.72,.69,'#7d5940');
  for(const a of [f,back])drain(c,a,.18,.34,3.29);
  shaft(c,f,6.94,4.39,.55,1.41,-2.58,'#986449');
  const shed=p.rect(-5.74,7.8,.15,11.76);
  const [b]=outbuilding(c,shed,c.at(...p(-2.8,9.77))+.13,2.37,.82,'#937051','#6b5a4c');
  entry(c,b,1.46,.23,1.58,1.86,'#574539',0,false);
  light(c,b,4.61,1.24,.91,.75,2,0,'#cbc2b4');
  const rear=[[-2065.25,459.69],[-2073.85,456.69],[-2072.8,453.57],[-2064.2,456.57]];
  c.collision.insert([shed]);c.collision.insert([rear]);
  const [store]=outbuilding(c,rear,.089,2.24,.68,'#816450','#61524a');
  entry(c,store,2.55,.24,1.44,1.78,'#50473e',0,false);
  light(c,store,6.22,1.15,1.18,.68,2,1,'#cab795');
  const pine='#be956a';
  fence(c,[-2089.6,477.56],[-2068.24,473.63],1.69,pine);
  fence(c,[-2068.24,473.63],[-2064.42,472.28],1.69,pine);
  fence(c,[-2059.47,472.62],[-2057,473],1.69,pine);
  path(c,[xz(right.point(2.98,0,.2)),[-2063.59,469.51],[-2062.4,472.4],[-2061.65,472.84]],1.16);
  beds(c,p,11.88,-4.3,4,7.32);
}

// Калинина, 8. Отдельные уровни въезда и входа, открытые на панораме
// три проёма в правой части и ряд окошек полуподвала.
export function kalinina(c,{p,ring,w,d,y,h}){
  const bone='#dfcfb6',cocoa='#594443',roof='#584240';
  const [f,left,back,right]=solid(c,ring,y,7.23,bone,'brick',1.39,'#a38f79');
  gable(c,ring,y,7.23,h-7.23,roof,cream,0,4.18,.41);
  const nose=p.rect(.46,-.94,9.22,.25);
  const [main]=solid(c,nose,y,7.16,'#e6dbc7','brick',1.41,'#947f69');
  gable(c,nose,y,7.16,.68,roof,cream,0,1.51,.24);
  windows(c,main,[1.55,4.4,7.24],.57,1.38,.56,2,cocoa);
  for(const a of [f,left,back,right,main]){
    const u=a.length;
    if(a!==f)block(c.b,a,-.044,u+.044,1.34,1.45,-.03,.132,paint('#c1b098'));
    block(c.b,a,-.069,u+.069,4.26,4.41,-.014,.104,trim);
    block(c.b,a,-.07,u+.07,7.09,7.24,-.03,.168,trim);
    for(const v of [.15,u-.15])block(c.b,a,v-.127,v+.127,1.44,7.12,-.02,.078,paint('#c5aa89'));
    drain(c,a,.093,.21,7.27,paint(cocoa),.202);
  }
  for(const sill of [2.16,5.04]){
    windows(c,main,[1.55,4.4,7.24],sill,1.79,1.56,3);
    windows(c,right,[2.48,5.71,9.04],sill,1.52,1.51);
    windows(c,back,[2.2,5.66,10.14,13.67],sill,1.6,1.52);
  }
  windows(c,left,[3.28,8.92],4.99,1.43,1.46);
  windows(c,left,[6.11,9.36],2.12,1.45,1.5);
  windows(c,right,[3.34,7.17],.62,1.15,.51,2,cocoa);
  windows(c,back,[4.47,11.84],.57,1.41,.52,2,cocoa);
  windows(c,f,[10.62,13.81],5.01,1.53,1.51);
  entry(c,f,10.68,1.46,1.17,2.23,cocoa,0,true,true);
  garage(c,f,13.89,3.37,2.78,'#69524b');
  plaque(c,f,9.73,3.29,.13,'8',.33,.31);
  shaft(c,back,5.1,8.14,.9,1.84,-5.1);
  const line=-6.68,gate='#794d42';
  fence(c,p(-4.44,line),p(9.5,line),1.72,gate,'siding');
  fence(c,p(11.75,line),p(11.92,line),1.72,gate,'siding');
  fence(c,p(15.9,line),p(18,line),1.72,gate,'siding');
  fence(c,p(-4.44,line),p(-4.44,10.51),1.68,gate,'siding');
  path(c,[p(10.68,-.4),p(10.68,-9.28)],1.71,'#b5ac9c',.076);
  path(c,[p(13.89,-.01),p(13.89,-9.29)],3.81,'#b1a694',.067);
  path(c,[p(.25,-1.36),p(9.5,-1.36)],.73,'#beb6a4');
  beds(c,p,1.15,-5.48,6,2.76);
}

export function kirova46(c,{p,ring,w,d,y,h}){
  const [f,left,back,right]=solid(c,ring,y,3.37,'#635043','plaster',.67,'#a59a88');
  logs(c,[f,left,right],.67,3.34,'#978170','#ceb68f');
  gable(c,ring,y,3.37,h-3.37,'#803936','#725b47',0,0,.345);
  // В июле 2013 волнистые листы перекладывали. На снимке сверху
  // скат со стороны дороги уже непрерывен.
  for(const u of [1.8,5.16,8.61])casing(c,f,u,1.21,1.21,1.79,'#ebe6d7');
  entry(c,left,2.18,.64,1,2.03,'#5b4536',.16);
  casing(c,right,3.13,1.28,1.12,1.59,'#dcd7c6');
  casing(c,left,5.49,1.43,1.01,1.39,'#dad0bc');
  for(const a of [left,right]){
    vent(c,a,d/2,4.08,.64,'#80654e');
    c.detail(n=>{
      for(let v=.12;v<d;v+=.168){
        const hi=3.36+2.41*(1-Math.abs(2*v/d-1));
        if(hi>3.4)plane(n,a,v-.012,v+.012,3.379,hi,.021,paint('#554536'));
      }
    });
  }
  block(c.b,f,-.22,w+.22,3.15,3.29,.02,.195,paint('#65422f'));
  shaft(c,back,3.13,4.91,.49,1.54,-2.97);
  const shell=p.rect(.37,d,9.22,d+3.45);
  const [,,r]=outbuilding(c,shell,44.75,2.17,.58,'#a89d85','#b0b4af');
  light(c,r,r.length*.34,1.06,1.26,.81,2);
  for(const u of [1.79,5.82])vent(c,back,u,2.79,.727,ash);
  fence(c,p(10.3,1.19),p(11.09,1.19),1.47,'#80684e','picket');
  fence(c,p(14,1.19),p(15.37,2.84),1.47,'#80684e','picket');
  path(c,[p(10.51,2.18),p(12.4,2.18),p(12.38,-1.11)],1.28);
  beds(c,p,.62,-2.42,3,1.92);
}

// На месте старого сруба видны две отдельные красные кровли.
// Главная длиннее прежнего корпуса и сдвинута к западной границе.
export function kirova175(c,{p,ring,w,d,y,h}){
  const wall='#d6ab78',roof='#af3f37';
  const [f,left,back,right]=solid(c,ring,y,3.46,wall,'plaster',.52,'#8e7c69');
  gable(c,ring,y,3.46,h-3.46,roof,wall,1,0,.41);
  for(const a of [f,left,back,right]){
    for(const u of [.065,a.length-.065])block(c.b,a,u-.07,u+.07,.48,3.5,-.026,.067,trim);
    c.detail(n=>{for(let k=.58;k<3.42;k+=.168)plane(n,a,.13,a.length-.13,k,k+.019,.014,tone(wall,.65));});
  }
  for(const a of [f,back]){
    windows(c,a,[1.93,5.39],1.17,1.46,1.58);
    light(c,a,w/2,3.95,1.27,1.2);
    block(c.b,a,-.26,w+.26,3.34,3.48,-.045,.169,trim);
  }
  windows(c,left,[1.68,8.13,10.56],1.21,1.38,1.43);
  windows(c,right,[2.28,5.97,9.83],1.23,1.33,1.47);
  entry(c,left,4.77,.57,1.06,2.13,'#703d34',0,true);
  for(const a of [left,right])drain(c,a,.16,.18,3.48);
  shaft(c,left,9.25,5.29,.65,1.57,-2.7);
  const bathP=(u,v)=>p(10.03+u,16.02+v);
  bath(c,[bathP(-2.82,-2.65),bathP(2.82,-2.65),bathP(2.82,3.56),bathP(-2.82,3.56)],'#ae7753','#894033');
  fence(c,p(-4.68,-3.06),p(8.43,-3.06),1.42,'#956a52','picket');
  fence(c,p(12.06,-3.06),p(14.01,-3.06),1.42,'#956a52','picket');
  fence(c,p(-4.68,-3.06),p(-4.68,16.17),1.49,'#81634c');
  fence(c,p(14.01,-3.06),[3327.81,1481.18],1.42,'#956a52','picket');
  path(c,[p(10.25,-5.69),p(10.25,10.73)],3.03);
  path(c,[p(7.9,4.77),p(9.03,4.77)],1.21,'#a4987c',.072);
  path(c,[p(9.76,10.73),p(8.24,12.96)],1.02);
  beds(c,p,.58,13.33,3,6.3);
}

export function sadovaya(c,{p,ring,w,d,y,h}){
  const wall='#dfc7a2',roof='#b6523d';
  const [f,left,back,right]=solid(c,ring,y,3.83,wall,'brick',.85,'#958979');
  gable(c,ring,y,3.83,h-3.83,roof,wall,1,0,.38);
  windows(c,f,[2.23,6.07],1.81,1.55,1.4);
  windows(c,f,[4.15],.35,.76,.35,1,'#79685a');
  windows(c,f,[12.68],1.65,1.25,1.44);
  windows(c,right,[2.09,5.14,8.16],1.59,1.41,1.38);
  windows(c,left,[1.83,4.52],1.57,1.33,1.36);
  windows(c,back,[5.87,8.62,12.18],1.62,1.49,1.43);
  for(const a of [f,back]){
    block(c.b,a,-.15,w+.15,3.67,3.81,-.02,.176,trim);
    light(c,a,w*.5,4.35,1.32,1.17,2,2);
    for(const u of [.16,w-.16])drain(c,a,u,.18,3.77,paint('#716151'));
  }
  entry(c,f,9.63,.89,1.02,2.16,'#764539',0,true,true);
  shaft(c,left,5.37,5.83,.66,1.46,-5.43);
  const [a]=outbuilding(c,p.rect(11.13,d,16.44,d+3.8),4.27,2.68,1.28,'#c38962',clay);
  light(c,a,a.length-.92,1.19,.92,1.05);
  const A=[-4143.8,1596.8],B=[-4150.2,1616.3],post='#97846a';
  fence(c,A,mix(A,B,.49),1.29,post,'picket');
  fence(c,mix(A,B,.785),B,1.27,post,'rails');
  path(c,[p(9.63,-.58),p(9.63,-8.38),p(11.04,-10.91),p(11.15,-15.14)],1.46);
  for(const x of [12.4,13.95]){
    path(c,[p(x,-15.15),p(x,-10.25),p(x+.36,-6.93)],.76,'#b2a895',.067);
  }
  beds(c,p,1.85,-8.23,4,6.56);
}

// Кирова, 111. В 2019 видны стропила, в августе 2025 — завершённая
// мансарда. Скаты переломлены, слуховое окно стоит над дверью.
function gambrel(c,{p,w,d,y,h},wall,roof){
  const e=3.09,m=5.72,k=.72,t=d/2,Z=(u,v,a)=>atHeight(p(u,v),y+a);
  const brown=paint(roof),dark=tone(roof,.75);
  const u0=3.25,u1=6.67,peak=(u0+u1)/2;
  function slope(l,r,q,v,a,b){
    const L=Z(l,q,a),R=Z(r,q,a),S=Z(r,v,b),T=Z(l,v,b);
    c.b.quad(L,R,S,T,brown);
    for(const [s,f] of [[L,R],[L,T],[R,S]])beam(c.b,s,f,.084,.098,dark);
    c.detail(n=>{
      for(let u=l+.39;u<r-.08;u+=.48)beam(n,Z(u,q,a),Z(u,v,b),.032,.041,tone(roof,1.18));
      const count=Math.ceil(Math.hypot(v-q,b-a)/.359);
      for(let i=1;i<count;i++)beam(n,mix(L,T,i/count),mix(R,S,i/count),.019,.04,tone(roof,.59));
    });
  }
  for(const u of [0,w]){
    c.b.quad(Z(u,-.36,e-.03),Z(u,d+.36,e-.03),Z(u,d-k,m),Z(u,k,m),paint(wall));
    c.b.face(Z(u,k,m),Z(u,d-k,m),Z(u,t,h),paint(wall));
    for(const [v,q] of [[-.38,k],[d+.38,d-k]]){
      beam(c.b,Z(u,v,e-.05),Z(u,q,m),.116,.106,dark);
      beam(c.b,Z(u,q,m),Z(u,t,h),.116,.106,dark);
    }
  }
  for(const [l,r]of [[-.31,u0],[u1,w+.31]])slope(l,r,-.43,k,e,m);
  slope(-.31,w+.31,d+.43,d-k,e,m);
  for(const q of [k,d-k])slope(-.31,w+.31,q,t,m,h);
  beam(c.b,Z(-.34,t,h),Z(w+.34,t,h),.157,.143,dark);
  const a=-.51;
  c.b.quad(Z(u0,a,e-.02),Z(u1,a,e-.02),Z(u1,a,m),Z(u0,a,m),paint(wall));
  c.b.face(Z(u0,a,m),Z(u1,a,m),Z(peak,a,h),paint(wall));
  for(const u of [u0,u1]){
    c.b.quad(Z(u,a,e-.01),Z(u,k,e-.01),Z(u,k,m),Z(u,a,m),paint(wall));
    const o=u<peak?u-.155:u+.155;
    c.b.quad(Z(o,a-.24,m-.066),Z(peak,a-.24,h+.084),Z(peak,t,h+.084),Z(o,k,m-.066),brown);
    beam(c.b,Z(o,a-.24,m-.066),Z(peak,a-.24,h+.084),.103,.132,dark);
  }
  beam(c.b,Z(peak,a-.26,h+.08),Z(peak,t,h+.08),.131,.107,dark);
  const front=wallFrame(p(0,a),p(w,a),y);
  light(c,front,peak,3.97,1.2,1.39,2,2,'#4c3933');
  slope(-.33,w+.33,-1.33,.021,2.841,3.189);
  for(const x of [.17,w-.16]){
    beam(c.b,Z(x,-1.18,-.078),Z(x,-1.18,2.88),.091,.091,dark);
    const pipe=paint('#bcb8a9');
    beam(c.b,Z(x,.017,2.24),Z(x,-.74,2.49),.116,.116,pipe);
    beam(c.b,Z(x,-.74,2.48),Z(x,-.74,5.21),.132,.132,pipe);
    beam(c.b,Z(x,-.74,5.2),Z(x,-.74,5.28),.208,.205,dark);
    beam(c.b,Z(x,-.74,2.95),Z(x,-.74,3.1),.166,.17,dark);
    for(const k of [3.79,4.97])beam(c.b,Z(x,-.74,k),Z(x,.54,k),.044,.044,dark);
  }
}
export function kirova111(c,l){
  const {p,w,d,y,ring}=l,stone='#d1b591',roof='#4e3739',dark='#543e36';
  const [f,left,back,right]=solid(c,ring,y,3.145,stone,'brick',.382,'#775341');
  gambrel(c,l,stone,roof);
  for(const u of [1.45,3.33])light(c,f,u,1.77,1.01,.68,2,2,dark);
  for(const a of [f,back]){
    for(const u of [.05,w-.05])block(c.b,a,u-.059,u+.059,.36,3.095,-.014,.08,paint(dark));
  }
  entry(c,f,4.98,.39,1.04,2.25,'#412e27',0,false);
  garage(c,f,9.47,3.49,2.41,'#5b473e');
  plaque(c,f,5.99,2.36,.11,'Кирова 111',.727,.2,'#314369');
  for(const a of [left,right]){
    light(c,a,4.56,4.06,1.28,1.42,2,1,dark);
    windows(c,a,[3.62,6.46],1.14,1.32,1.38,2,dark);
  }
  windows(c,back,[1.4,10.86],1.19,1.35,1.35,2,dark);
  drain(c,right,.187,.28,3.17,paint(dark));
  shaft(c,back,7.17,5.89,.42,1.54,-4.41,'#725345');
  const annex=p.rect(3.36,d,10.1,d+12.8);
  const [,a,r]=outbuilding(c,annex,6.8,2.62,1.26,'#a58262',roof,1);
  windows(c,a,[2.27,5.51],1.16,1.06,.91,2,cream);
  entry(c,r,1.54,.31,1.44,1.94,dark,0,false);
  const walnut='#62463b',A=[2616.5,1188.8],B=[2648.6,1198.5];
  fence(c,A,p(.075,-.88),1.21,walnut,'wire');
  fence(c,p(.075,-.88),p(3.86,-.88),1.21,walnut,'wire');
  fence(c,p(11.69,-.88),p(17.75,-.88),1.38,walnut,'picket');
  fence(c,p(17.75,-.88),B,1.28,'#76644f','picket');
  path(c,[p(9.47,-.05),p(9.47,-5.73)],3.71,'#9e967f');
  path(c,[p(4.98,-.44),p(4.98,-2.25),p(5.91,-5.59)],1.03,'#ae9b7f');
  beds(c,p,15.32,3.65,5,8.32);
  greenhouse(c,p,y,17.81,13.63,8.1);
}

// На панораме 2025 за зелёной крышей соседнего дома видны
// разлом фронтона и открытые стропила. На старом снимке читается № 110.
function brokenRoof(c,{p,w,d,y}){
  const r=w*.5,b=c.b,Z=(u,v,h)=>atHeight(p(u,v),y+h);
  const ridge=v=>5.11-.85*Math.exp(-((v-3.75)**2)/6.37);
  const eave=(v,s)=>2.97-(s>0?.41:.11)*Math.exp(-((v-4.91)**2)/6.6);
  const roof=['#76665a','#70655c','#847469','#7d7469'],rafters=paint('#554538');
  for(const v of [0,d]){
    const gable=paint('#877464');
    b.face(Z(0,v,2.93),Z(r,v,ridge(v)),Z(v? w:r+.95,v,v?2.93:3.06),gable);
    if(!v)b.face(Z(r+.95,v,3.06),Z(w,v,2.77),Z(w-.63,v,3.17),gable);
    for(let u=.1;u<w-.1;u+=.202){
      if(v===0&&u>r+.94)continue;
      const hi=2.93+(ridge(v)-3.02)*(1-Math.abs(u/r-1));
      if(hi>2.96)beam(b,Z(u,v,2.936),Z(u,v,hi),.019,.021,rafters);
    }
  }
  const n=13;
  for(let i=0;i<n;i++){
    const v=-.25+i*(d+.56)/n,q=v+(d+.56)/n,A=Z(r,v,ridge(v)),B=Z(r,q,ridge(q));
    beam(b,A,B,.151,.14,rafters);
    for(const s of [-1,1]){
      const u=s<0?-.29:w+.29;
      const a=Z(u,v,eave(v,s)),t=Z(u,q,eave(q,s));
      if(i!==3||s<0)beam(b,a,A,.108,.114,rafters);
      beam(b,a,t,.095,.127,rafters);
      for(const f of [.18,.44,.72])beam(b,mix(a,A,f),mix(t,B,f),.069,.092,rafters);
      const open=s>0?(i===0||i>1&&i<8):i===2||i===4;
      if(open)continue;
      b.quad(a,t,B,A,paint(roof[(i+(s===1?1:0))%4]));
      c.detail(batch=>{
        for(const f of [.171,.36,.55,.74,.93])beam(batch,mix(a,t,f),mix(A,B,f),.03,.033,paint('#938577'));
      });
    }
  }
}
export function metrostroy(c,l){
  const {p,ring,w,d,y}=l,b=c.b;
  const [f,left,back,right]=solid(c,ring,y,2.96,'#644431','plaster',.41,'#7d6656');
  logs(c,[f,right,left],.4,2.97,'#885945','#bfaf91');
  c.polygon(b,[ring],y+2.949,paint('#4f4035'));
  const teal='#a3b5ac';
  for(const u of [1.16,3.26,5.46]){
    casing(c,f,u,.946,.94,1.49,teal);
    c.detail(n=>{
      const worn=paint('#7a8e82');
      block(n,f,u-.65,u+.65,2.577,2.653,.154,.287,worn);
      for(let j=-3;j<=3;j++)n.face(f.point(u+j*.15-.068,2.564,.265),f.point(u+j*.15+.068,2.564,.265),f.point(u+j*.15,2.486,.265),worn);
      for(const x of [u-.533,u+.533])block(n,f,x-.045,x+.045,.858,1.067,.184,.252,worn);
    });
  }
  // Глухая нижняя филёнка у правого окна видна с обеих сторон улицы.
  plane(b,f,.77,1.55,1.021,1.554,.25,paint('#bbb8aa'));
  plane(b,f,2.84,3.69,1.41,1.44,.241,paint(teal));
  for(const u of [2.02,4.89,7.95])casing(c,right,u,.967,.94,1.44,'#b5c3b9');
  casing(c,left,1.82,.974,.85,1.37,teal);
  for(const u of [.042,w-.042])for(let j=0;j<11;j++)block(b,f,u-.146,u+.146,.43+j*.23,.617+j*.23,.033,.179,paint('#e0d5bb'));
  block(b,f,-.2,w+.2,2.76,2.94,.066,.32,paint('#4d5047'));
  brokenRoof(c,l);
  shaft(c,left,7.44,4.43,.39,1.13,-2.74,'#967566');
  plaque(c,f,6.19,2.29,.264,'110',.478,.234,'#354e4b','#d7d7c4');
  const side=p.rect(w,4.29,12.15,d);
  const [a]=outbuilding(c,side,7.07,2.29,.68,'#8f5f47','#6e5a4f');
  entry(c,a,2.22,.26,.97,1.89,'#584433',0,false);
  light(c,a,4.66,1.45,.78,.47,2,0,'#acb3a4');
  const rear=p.rect(3.8,d,10.32,d+4.22);
  const [,,rearWall]=outbuilding(c,rear,7.03,2.44,.95,'#725643','#6a635a');
  light(c,rearWall,3.37,1.13,1.14,.85);
  const A=[2608.8,1287.8],B=[2625.8,1293.37];
  fence(c,A,mix(A,B,.147),1.24,'#615c4d','wire');
  fence(c,mix(A,B,.247),B,1.22,'#625949','wire');
  const near=(u,v,h)=>atHeight(p(u,v),y+h);
  for(const u of [w+.38,11.86])beam(b,near(u,1.76,-.07),near(u,1.76,2.05),.134,.134,paint('#655345'));
  b.quad(near(w,1.52,2.06),near(12.12,1.52,2.06),near(12.12,4.45,2.49),near(w,4.45,2.49),paint('#715744'));
  beam(b,near(w,1.52,2.06),near(12.12,1.52,2.06),.128,.136,paint('#655345'));
  // Кустарник с дороги почти закрывает фасад.
  c.detail(batch=>{
    for(let i=0;i<100;i++){
      const u=-2.67+9.1*((i*.381966)%1),v=-5.4+3.67*((i*.64319)%1);
      const clr=paint(['#71803d','#7b863f','#697744'][i%3]);
      for(let j=0;j<4;j++){
        const a=Math.sin(i*1.8+j*1.514),b=Math.cos(i*1.8+j*1.514);
        batch.face(near(u-.063*b,v+.06*a,.036),near(u+.063*b,v-.06*a,.032),near(u+.22*a,v+.22*b,.46+.174*b),clr);
      }
    }
  });
  woodpile(c,near);
}

function woodpile(c,pt){
  // Поленница под наклонным навесом, слева от сеней.
  const bark=paint('#695140');
  const face=['#a88258','#b89a72','#ae8f6b'].map(paint);
  for(let j=0;j<7;j++){
    const n=9-Math.max(0,j-3);
    for(let k=0;k<n;k++){
      const u=10.91+(k-(n-1)*.5)*.184,h=.177+j*.168,v=1.92+.047*((k+2*j)%4);
      beam(c.b,pt(u,v,h),pt(u,3.55,h),.181,.176,bark);
      beam(c.b,pt(u,v-.017,h),pt(u,v+.01,h),.164,.155,face[(k+j*2)%3]);
    }
  }
  c.collision.insert([[[10.03,1.91],[11.8,1.91],[11.8,3.55],[10.03,3.55]].map(([u,v])=>xz(pt(u,v,0)))]);
}

function greenhouse(c,p,y,u,v,d){
  const glass=paint('#b9c6ba'),metal=paint('#737c73');
  const point=(i,k)=>{
    const angle=i*Math.PI/8;
    return atHeight(p(u-1.36*Math.cos(angle),v+k),y+.57+1.48*Math.sin(angle));
  };
  for(let i=0;i<8;i++)c.b.quad(point(i,0),point(i+1,0),point(i+1,d),point(i,d),glass);
  for(const t of [0,d]){
    for(let i=0;i<8;i++)c.b.face(point(i,t),point(i+1,t),atHeight(p(u,v+t),y+.57),glass);
    const f=wallFrame(p(u-1.36,v+t),p(u+1.36,v+t),y);
    plane(c.b,f,0,2.72,-.12,.57,0,glass);
    const s=t?-.05:.05;
    for(const q of [.86,1.86])beam(c.b,f.point(q,.12,s),f.point(q,1.79,s),.058,.058,metal);
    beam(c.b,f.point(.86,1.79,s),f.point(1.86,1.79,s),.058,.058,metal);
  }
  for(const i of [0,8]){
    const A=point(i,0),B=point(i,d);
    c.b.quad(A,B,atHeight(xz(B),y-.1),atHeight(xz(A),y-.1),glass);
    beam(c.b,A,B,.055,.05,metal);
  }
  c.detail(batch=>{
    for(let k=0;k<=6;k++)for(let i=0;i<8;i++)beam(batch,point(i,d*k/6),point(i+1,d*k/6),.05,.05,metal);
  });
  c.collision.insert([p.rect(u-1.36,v,u+1.36,v+d)]);
}
