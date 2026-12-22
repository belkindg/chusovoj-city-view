import { block,plane,wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { worksAxis as M,depotAxis as D } from './mechanical_ground.js';
import { mix,paint,tone,solid,frames,levels,gable,flat,entry,light,metal,trim,shadow } from './newtown_forms.js';
import { fill,word,poly,printPanel,sign,enamel,guard,barrier,drainpipe } from './old_street_art.js';
import { body,boxRing,cap,sheet,sill,paneRows,rolling,openBay,splitGate,door,bow,blower,leafFence,bone,warm,brown,yellow,dark,oxide } from './mechanical_walls.js';

function advert(c,f,u,y,w,h,title,auto=false,ink='#373333',second=''){
  const b=c.b;
  block(b,f,u-w/2-.048,u+w/2+.048,y-.035,y+h+.035,.03,.075,paint('#615c4f'));
  printPanel(c,f,u-w/2,u+w/2,y,y+h,.097,452,244,(g,W,H)=>{
    fill(g,auto?'#66675f':'#838474',W,H);
    const flat=ink==='#b64927';
    g.fillStyle=flat?'#b05837':'#afada0';g.fillRect(9,6,W-18,H-16);
    g.fillStyle=ink;g.fillRect(9,6,W-18,49);
    word(g,title,226,34,418,34,'#e2dbca');
    // Small painted illustrations of the advertised products.
    if(auto){
      for(const [x,y]of [[361,165],[303,145]]){
        g.save();g.translate(x,y);g.rotate(.32);
        for(const [r,col]of [[53,'#373838'],[47,'#2c2f2e'],[33,'#777e77'],[23,'#3e4644']]){
          g.beginPath();g.ellipse(0,0,r*.74,r,0,0,2*Math.PI);g.fillStyle=col;g.fill();
        }g.restore();
      }
      poly(g,'#485053',[[144,154],[173,138],[190,114],[249,114],[276,138],[303,159],[303,186],[143,186]]);
      poly(g,'#98a1a0',[[189,138],[202,118],[240,118],[256,138]]);
      for(const x of [179,274]){
        g.fillStyle='#2f3430';g.beginPath();g.arc(x,181,17,0,2*Math.PI);g.fill();
      }
      g.fillStyle='#4c524b';
      for(let i=0;i<8;i++)g.fillRect(26,92+i*14,86+(i*13)%29,4);
      word(g,second,152,73,248,18,'#443e32');
    }else{
      const n=flat?6:3;
      for(let i=0;i<n;i++){
        const dx=411/n;
        g.fillStyle=flat?'#d0c8ac':i%2?'#71746e':'#999786';
        g.fillRect(22+i*dx,74,dx-5,135);
        const x=18+(i+.5)*dx,y=160;
        g.save();g.translate(x,y);g.scale(2.76/n,.83);g.rotate(-.38+.15*i);
        poly(g,i%2?'#9d3726':'#365b59',[[-46,-40],[22,-40],[21,-6],[5,-6],[4,31],[-17,31],[-8,-6],[-46,-6]]);
        g.fillStyle='#414740';g.fillRect(21,-36,17,22);g.fillRect(38,-29,17,6);g.fillRect(-19,26,32,11);
        g.restore();
      }
      if(second)word(g,second,226,64,404,18,'#ece9dc');
    }
  });
}
function board(c,f,u,y,d,width,height,text,ink='#ac3022',bg='#dcb037',font='bold',family='Arial'){
  // Raised letters on a painted siding fascia.
  printPanel(c,f,u-width/2,u+width/2,y,y+height,d,Math.min(900,Math.round(width*95/height)),96,(g,w,h)=>{
    fill(g,bg,w,h);
    for(let j=3;j<h;j+=19){g.fillStyle='#493d301b';g.fillRect(0,j,w,2);}
    word(g,text,w/2+3,54,w-14,h*.89,'#583422',font,family);
    word(g,text,w/2,49,w-14,h*.89,ink,font,family);
  });
}
function partsShop(c,r){
  const o=body(c,r,4.55,yellow,'plaster',.139),{f,y,h}=o,b=c.b;
  const top=paint('#694139');
  for(const face of o.sides){
    sheet(c,face,.143,4.32,yellow);
    block(b,face,-.106,face.length+.118,4.142,4.684,-.034,.21,top);
  }
  cap(c,o,top,brown,.19);
  const capAt=(t,b)=>f.point(t,4.158+1.081*b,.379-.327*b);
  b.quad(capAt(0,0),capAt(f.length,0),capAt(f.length,1),capAt(0,1),top);
  b.quad(capAt(0,1),capAt(f.length,1),f.point(f.length,h,-2.04),f.point(0,h,-2.04),tone(top,.76));
  c.detail(q=>{
    for(let i=0;i<=f.length;i+=.234)beam(q,capAt(i,0),capAt(i,1),.033,.045,tone(top,.698));
    for(let i=1;i<4;i++)beam(q,capAt(0,i*.25),capAt(f.length,i*.25),.025,.051,tone(top,.96));
  });
  rolling(c,f,2.635,4.14,3.1,'#bbb9af');
  sign(c,f,2.614,1.233,.247,'ВЪЕЗД НЕ ЗАГОРАЖИВАТЬ',2.38,.229,'#dad7c8','#983e34');
  advert(c,f,7.644,.482,4.687,2.887,'АВТОСЕРВИС',true,'#4d463d','ХОДОВАЯ ЧАСТЬ');
  door(c,f,11.78,'#e1ded1',1.63);
  bow(c,f,11.78,2.5,3.4,1.39,'#644135',true);
  sign(c,f,11.781,3.707,.224,'АВТОЗАПЧАСТИ',4.554,.649,'#f2edda','#204795');
  advert(c,f,15.867,.401,4.059,2.962,'АВТОМАГАЗИН',true,'#4e463d','ЗАПЧАСТИ');
  openBay(c,f,20.567,3.957,3.28,bone,.24);
  board(c,f,20.533,3.536,.139,4.353,.571,'АВТОМОЙКА');
  paneRows(c,o.sides[3],[1.68],5,1.839,1.25);
  for(let i=1;i<=3;i++)splitGate(c,o.sides[2],i*5.66,4.166,3.2,'#6f5c50',.118,i===2);
}

function hotelFront(c,r){
  const col=paint('#e2b533'),b=c.b;
  const {f,y,h,sides}=body(c,r,7.81,col,'plaster',.136,'#745f45');
  gable(c,r,y,h,2.303,'#aca99c',col,0,3.48,.322);
  for(const a of sides){
    sheet(c,a,.15,h-.091,col);
    block(b,a,-.04,.069,.023,h,.018,.105,warm);
  }
  const end=sides[1];
  paneRows(c,end,[.92,5.119],4,1.75,1.553,bone);
  paneRows(c,sides[2],[1,5.13],9,1.72,1.536);
  // Three regularly spaced pairs of windows below the projecting gable,
  // the taller stairwell light and the two separate entrance canopies.
  for(const [j,u]of [2.36,6.89,11.13,15.31,19.38,23.45,27.28,30.86].entries()){
    sill(c,f,u,j===0?3.972:4.99,1.921,j===0?2.496:1.787,2,j+1,bone,!j);
    if(j===0||j===6)continue;
    sill(c,f,u,.892,1.931,1.736,2,j%2?3:6,bone);
    if(j<4){
      const vase=paint('#944c31'),leaf=paint('#3b6a39');
      block(b,f,u-.557,u+.594,.722,.948,.139,.416,vase);
      c.detail(q=>{
        for(let n=-4;n<=4;n++){
          const x=u+.113*n,top=1.061+.099*Math.cos(n*4.48+j);
          beam(q,f.point(x,.876,.348),f.point(x+.067,top,.296),.112,.112,leaf);
          beam(q,f.point(x,top-.031,.379),f.point(x+.074,top+.058,.352),.11,.112,paint(n%3?'#ac2424':'#eedec7'));
        }
      });
    }
  }
  door(c,f,2.514,'#ddd9d0',1.28);bow(c,f,2.51,2.55,3.66,1.486,'#654338',true);
  sign(c,f,2.53,2.634,1.576,'МЫ ОТКРЫЛИСЬ',3.282,.478,'#514942','#efe7d5');
  door(c,f,27.36,'#ded9ce',1.42);bow(c,f,27.35,2.56,3.67,1.42,'#763a28',true);
  sign(c,f,27.302,2.615,1.485,'ВХОД',1.35,.278,'#714630','#f3ead3');
  enamel(c,f,31.02,3.61,'МЕХАНИЧЕСКАЯ','11');
  for(const [j,t]of ['КРОВЛЯ','ПРОФИЛЬ','САЙДИНГ'].entries())sign(c,f,31.67,2.72-.52*j,.132,t,1.57,.31,'#254586');
  const u=11.14,w=4.457;
  const A=f.point(u-w,h-.168,.533),B=f.point(u+w,h-.168,.533),T=f.point(u,h+3.65,.533),S=f.point(u,h+1.785,-5.44);
  for(const a of [A,B]){
    b.face(a,S,T,paint('#939388'));
    beam(b,a,T,.145,.167,bone);
    beam(b,a,f.point(a===A?u-w:u+w,h-.168,-.016),.156,.187,warm);
  }
  printPanel(c,f,u-w,u+w,h-.27,h+3.618,.51,524,238,(g,W,H)=>{
    fill(g,'#d6a932',W,H);
    for(let j=0;j<H;j+=8){g.fillStyle='#b99b36';g.fillRect(0,j,W,1);}
    g.fillStyle='#513827';g.fillRect(164,165,198,23);
    const s='БАТТЛ';
    for(let i=0;i<5;i++){
      word(g,s[i],178+i*42,144,51,62,'#35251d','900','Georgia');
      word(g,s[i],178+i*42,144,45,46,i===2?'#b32d20':'#f7e1b4','900','Georgia');
    }
    word(g,'О Т Е Л Ь',262,177,162,16,'#f0dfba');
  },[h-.162,u,h-.162]);
  board(c,f,u,3.068,.21,11.287,.879,'М Е С Т О   ☕   С И Л Ы','#912d22','#dab036','bold','Georgia');
  board(c,f,23.357,3.13,.208,10.089,.827,'ПРОФНАСТИЛ','#bb2a1e','#dbb334','900');
  blower(c,f,13.037,6.24);
  drainpipe(c,f,17.15,2.158,7.78,'#8d8975',.31);
  for(const u of [4.814,17.07,25.52])block(b,f,u-.028,u+.035,3.85,6.97,.028,.089,paint('#9c7943'));
  block(b,f,4.82,25.55,6.955,6.999,.042,.111,paint('#8b6b47'));
  const col0=paint('#875328');
  for(let i=0;i<33;i++){
    const a=16.227+.125*i;
    block(b,f,a,a+.109,-.061,.755+.179*Math.sin(.112*i),.753,.825,col0);
  }
}
function portal(c){
  const a=M(397.08,-1.12),d=M(397.08,14.65);
  const y=Math.max(c.at(...a),c.at(...d)),r=wallFrame(a,d,y),w=r.length,b=c.b;
  const f=wallFrame(d,a,y);
  for(const u of [0,w]){
    block(b,r,u-.816,u+.816,-.563,.314,-.736,.736,yellow);
    block(b,r,u-.671,u+.671,.309,6.375,-.61,.61,yellow);
    block(b,r,u-.782,u+.782,6.247,6.366,-.712,.713,warm);
    for(const ff of [f,r]){
      sign(c,ff,u,4.042,.648,'МЕСТО\u00a0СИЛЫ',1.282,1.834,'#672f24');
      for(let i=0;i<8;i++){
        const x=u-.563+i*.144;
        block(b,ff,x,x+.114,.622,2.114,.608,.67,paint(['#6a2433','#693520','#c08234','#eac941','#519527','#366452','#2e6d81','#344f81'][i]));
      }
    }
    const at=(v,d)=>{const [x,,z]=r.point(u+v,0,d);return [x,z]};
    c.collision.insert([[at(-.82,-.73),at(.82,-.73),at(.82,.73),at(-.82,.73)]]);
  }
  for(const t of [-.48,.48]){
    for(const y of [5.602,6.604])beam(b,r.point(0,y,t),r.point(w,y,t),.112,.114,metal);
    for(let i=0;i<15;i++)beam(b,r.point(w*i/15,i%2?5.602:6.603,t),r.point(w*(i+1)/15,i%2?6.6:5.602,t),.07,.07,metal);
  }
  for(const face of [f,r]){
    sign(c,face,w/2,6.135,.624,'П Р О Ф Н А С Т И Л',w-.971,1.112,'#ece9d9','#285479');
    for(const u of [0,w])sign(c,face,u,6.135,.759,u?'⬅':'➜',1.861,1.112,'#285479');
  }
}
export function hotel(c,[low,annex,main]){
  partsShop(c,low);
  hotelFront(c,main);
  const o=body(c,annex,4.37,'#d4a64a');
  gable(c,annex,o.y,o.h,1.389,'#a8a6a0','#ceae65',1,0);
  for(const a of [1,3]){
    paneRows(c,o.sides[a],[1.601],9,2.19,1.47,warm);
    for(const t of [.88,o.sides[a].length-.89])drainpipe(c,o.sides[a],t,.498,o.h);
  }
  splitGate(c,o.sides[2],5.26,4.85,3.37,'#706761',.12,true);
  portal(c);
}

export function tools(c,[main,small,side]){
  const base=body(c,main,6.93,'#dbb537'),{h,y,sides}=base,b=c.b;
  cap(c,base,'#6b5853',brown);
  const f=sides[3];
  sheet(c,f,.29,h,'#dbb537',0,f.length,.91);
  for(const t of [0,1,2]){
    sheet(c,sides[t],.29,h,'#d1af35',.05,sides[t].length-.05,.5);
    block(b,sides[t],0,sides[t].length,.078,.46,-.037,.067,paint('#a07e34'));
  }
  block(b,f,-.12,f.length+.068,h-.023,h+.224,.034,.214,brown);
  rolling(c,f,32.04,3.95,4.057,'#c6c3b7');
  door(c,f,33.17,'#c3beb4',.909,false,.203,.22);
  sign(c,f,32.094,4.88,.248,'СЕРВИС',4.212,.55,'#96232a');
  for(const [i,t]of ['САДОВАЯ ТЕХНИКА','ИНСТРУМЕНТ','ЭЛЕКТРОИНСТРУМЕНТ','КРЕПЁЖ'].entries()){
    const u=9.174+5.775*i;
    advert(c,f,u,.94,5.64,4.55,t,false,i===2?'#b64927':i===0?'#444a43':'#5a5751');
    if(i<2)board(c,f,u,5.687,.193,3.964,.817,i?'Makita':'STIHL','#cb3c25','#d9b43a','bold italic');
  }
  board(c,f,3.052,4.508,.265,5.568,.998,'МК ЭЛЕКТРО','#25703a','#ddb737','900');
  sign(c,f,3.013,4.36,.238,'МАГАЗИН ЭЛЕКТРОМАТЕРИАЛОВ',4.55,.302,'#2d4025');
  block(b,f,1.73,4.25,3.655,4.012,.141,.234,dark);
  const a=body(c,small,3.357,'#dcb437','plaster',.084,'#8b7541',y);
  cap(c,a,'#af8050',brown);
  door(c,a.f,2.207,'#dddccd',1.374);
  sign(c,a.f,3.436,1.655,.097,'ВХОД',.536,.294,'#f6efe2','#802b1d');
  const t=body(c,side,3.73,'#d7ab35','plaster',.168,'#88603f',y);
  cap(c,t,'#b7914c',brown);
  paneRows(c,sides[1],[1.921],7,2.369,1.47);
  paneRows(c,t.sides[1],[1.445],3,1.669,1.44);
  for(const u of [.28,f.length-.205])drainpipe(c,f,u,.506,h);
}
export function wash(c,[r]){
  const o=body(c,r,4.447,'#e8bb35'),{f,h}=o,b=c.b;
  cap(c,o,'#7d5954',brown);
  for(let i=0;i<4;i++){
    const a=o.sides[i];
    sheet(c,a,.211,h,'#ddaf3e');
    block(b,a,-.18,a.length+.16,h-.157,h+.523,-.119,.256,brown);
  }
  block(b,f,-.77,f.length+.77,h-.036,h+.729,-.147,.371,brown);
  openBay(c,f,7.66,3.878,3.08,bone,.38);
  for(const u of [3.747,11.59]){
    block(b,f,u-1.362,u+1.336,1.091,3.483,.062,.139,tone(bone,.842));
    sheet(c,f,1.095,3.436,bone,u-1.334,u+1.333,.14,true,.156);
  }
  board(c,f,7.628,3.51,.214,6.184,.713,'АВТОМОЙКА','#303139','#dab23b');
  sign(c,f,4.708,1.682,.213,'АВТОМОЙКА',1.723,.269,'#f3ebdc','#242429');
  drainpipe(c,f,.185,.401,h);
  rolling(c,o.sides[4],5.381,4.181,3.426);
  const side=o.sides[6];
  if(side.length>26){
    rolling(c,side,7.76,3.81,3.152,'#a5987e');
    paneRows(c,side,[1.76],4,2.174,1.167,bone,11,side.length);
  }
}
