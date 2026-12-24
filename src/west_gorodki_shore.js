// От Солнечной к Чусовой. Цвета кровель, взаимное положение площадок и
// размеры слипов промерены по виду сверху. Сечение балок и отделка условны.
import {shell as drum,disc} from './plant.js';
import {wallFrame} from './architecture.js';
import {col,window as sash} from './ne_pol_houses.js';
import {uv,xz,mid,onUV,on,frame,lift,mix,houseFrame,shell,rod,rect,panel,
        awning,row,door,footing,downpipe,flue,sheet,iron,zinc,black,pale,
        chalk,charcoal} from './west_gorodki_shapes.js';
import {shutter} from './west_gorodki_trade.js';

const rust='#82543d',oxide='#7a3929',bark='#694d3b',cut='#d3b481';

export function works(c,b){
  const z=houseFrame(c,b),{f,faces,height}=z;
  const w=faces[0].length,len=f.length;
  shell(c,z,b.wall,.788,'#817a71',c.brick);
  const roofPaint='#b9543e',dark='#8b4237';
  for(const [j,g]of faces.entries()){
    const m=g.length/2;
    rect(c.b,g,m,g.length+.129,5.811,.218,.031,.208,'#dbcab3');
    if(j%2){
      for(let i=0;i<11;i++)
        rect(c.detail,g,.21+i*(g.length-.42)/10,.387,.71,5.18,.008,.217,'#ab9c83');
      for(const u of [1.144,30.116,60.064])downpipe(c,g,u,height,'#794733');
      for(let i=0;i<10;i++){
        if(j===1&&[1,5,8].includes(i)||j===3&&i===0)continue;
        const x=(i+.5)*g.length/10;
        sash(c,g,x,2.86,3.24,2.149,13+i*3+j*18,{trim:'#a6aba0',kind:'hall',sashes:4});
        panel(c.fine,g,x,3.238,3.89,.069,.097,'#90938b');
      }
    }else{
      row(c,g,4,3.268,2.468,1.586,612+19*j,{trim:zinc,sashes:3},.36,g.length-.36,j?[1,2]:[]);
    }
  }
  for(const [u,width,h]of [[9.11,3.74,4.61],[33.587,4.148,4.953],[51.895,3.658,4.237]])
    shutter(c,f,u,width,h,.145,'#66736d');
  shutter(c,faces[2],9.036,4.95,4.224,.169,'#734e40');
  door(c,f,55.835,.231,1.166,2.137,'#574d46',false);
  footing(c,f,55.835,.232,1.563,1.353,null,.895);
  awning(c,f,55.835,2.564,1.924,1.247,dark);
  // Заметная с высоты граница старого покрытия проходит поперёк конька.
  const P=f.point,t=height+.012;
  const low=(u,d)=>P(u,t,d),high=u=>P(u,t+1.642,-w*.5);
  const eave=[.411,-w-.38];
  for(const [i,d]of eave.entries()){
    const break0=17.61,break1=54.876;
    for(const [a,q,paint]of [[-.396,break0,roofPaint],
            [break0,break1,i?'#978c83':'#777478'],[break1,len+.425,roofPaint]]){
      sheet(c,[low(a,d),low(q,d),high(q),high(a)],paint);
      rod(c.detail,low(a,d),low(q,d),.147,dark,.169);
    }
    if(i===1){
      const a=break0+.022,q=break1-.005;
      sheet(c,[lift(low(a,d),.054),lift(low(q,d),.054),
          lift(mix(low(q,d),high(q),.498),.054),
          lift(mix(low(a,d),high(a),.498),.054)],roofPaint);
    }
  }
  for(const u of [-.396,len+.425]){
    c.b.face(low(u,eave[0]),low(u,eave[1]),high(u),col('#d8c4a9'));
    for(const d of eave)rod(c.detail,low(u,d),high(u),.152,dark);
  }
  rod(c.b,high(-.395),high(len+.425),.185,dark);
  for(const u of [19.61,26.74,40.335,51.547])
    flue(c,f,u,-4.554,6.637,1.136,.529,'#8b7565');
}

// Водонапорная башня западнее промплощадки на Пушкина.
// На воздушной панораме от 15.09.2025 видны единый цилиндр из
// красного кирпича, тёмные проёмы и низкий парапет вокруг плоского верха.
export function tower(c,b){
  const [x,z]=mid(b.p),Y=c.at(x,z);
  const h=b.height,r=2.235,n=30,step=Math.PI*2/n;
  const point=(a,y,r0=r)=>[x+Math.sin(a)*r0,Y+y,z+Math.cos(a)*r0];
  const rim=(q,base,top,lo,hi,paint)=>drum(q,x,z,Y+base,Y+top,lo,hi,col(paint),n);
  rim(c.b,-.394,.38,2.263,2.263,'#806652');
  for(let j=0;j<n;j++){
    const a=j*step,t=a+step;
    const u=j*6/n,v=(j+1)*6/n;
    c.brick.quad(point(a,.327),point(t,.327),point(t,h-.103),point(a,h-.103),
      col('#a25b44'),[[u,0],[v,0],[v,h/2.12],[u,h/2.12]]);
  }
  for(const y of [.38,h-1.217,h-.483])
    rim(c.detail,y-.045,y+.029,r+.017,r+.017,'#884e3b');
  rim(c.b,h-.19,h+.048,r+.026,r+.026,'#754739');
  disc(c.b,x,z,Y+h+.036,r,col('#898177'),n);
  // По окружности сохранившийся кирпичный бортик, отверстия на перекрытии.
  for(let i=0;i<n;i++){
    const a=i*step,t=a+step;
    c.detail.quad(point(a,h+.063,r+.028),point(t,h+.063,r+.028),
      point(t,h+.063,r-.126),point(a,h+.063,r-.126),col('#a77b65'));
  }
  for(const [dx,dz,r0]of [[.74,.345,.414],[-.39,-.64,.256]]){
    drum(c.detail,x+dx,z+dz,Y+h+.036,Y+h+.096,r0,r0,col('#554c43'),12);
    disc(c.detail,x+dx,z+dz,Y+h+.103,r0-.031,col('#363735'),12);
  }
  function opening(a,y,w,high){
    const span=w/(2*r);
    const k=Math.max(2,Math.ceil(w/.214));
    for(let i=0;i<k;i++){
      const p=a-span+2*span*i/k,q=p+2*span/k;
      const surface=(base,top,d,paint)=>c.detail.quad(point(p,base,r+d),point(q,base,r+d),
        point(q,top,r+d),point(p,top,r+d),col(paint));
      surface(y,y+high,.042,'#3f3028');
      surface(y-.05,y+.017,.066,'#a88468');
      surface(y+high-.014,y+high+.046,.051,'#613a2c');
    }
    for(const p of [a-span,a+span])rod(c.fine,point(p,y,r+.049),point(p,y+high,r+.049),.046,'#784333');
  }
  opening(2.949,.02,.863,1.946);
  opening(2.972,4.367,.472,1.026);
  opening(3.05,9.277,.417,.874);
  opening(1.752,12.861,.515,.817);
  opening(-.514,7.61,.375,.718);
}

// У слипов изменяется продольный уклон. Каждая пара направляющих
// опирается на поперечную балку на своей отметке, по измеренному берегу.
export function slip(c,b){
  const {f,faces}=houseFrame(c,b),w=f.length,d=faces[1].length;
  const n=Math.ceil(d/2.28),blue=b.id==='vg2040v745';
  const metal=b.id==='vg2030v749'?'#7e6556':'#867469';
  const ground=(x,q)=>on(c,f,x,-q);
  const deck=(x,q,h=0)=>{
    const p=ground(x,q);
    p[1]=Math.max(ground(0,q)[1],ground(w,q)[1])+.783+h;
    return p;
  };
  for(let i=0;i<n;i++){
    const a=i*d/n,e=(i+1)*d/n;
    const color=i%3?'#8d7d6c':'#816f5e';
    c.b.quad(deck(0,a),deck(w,a),deck(w,e),deck(0,e),col(color));
    for(const u of [0,w]){
      const p=deck(u,a),q=deck(u,e);
      c.b.quad(p,q,lift(q,-.594),lift(p,-.594),col(metal));
      c.detail.quad(lift(p,-.516),lift(q,-.516),lift(q,-.697),lift(p,-.697),col(oxide));
      rod(c.detail,deck(u,a,.084),deck(u,e,.084),.163,rust,.211);
      rod(c.detail,deck(u,a,-.126),lift(ground(u,a),-.23),.265,oxide,.239);
    }
    for(const u of [1.51,w-1.51]){
      rod(c.detail,deck(u,a,.115),deck(u,e,.115),.175,iron,.151);
      const x=u<w*.5?u+.118:u-.118;
      c.fine.quad(deck(x,a,.014),deck(x,e,.014),deck(x+.074,e,.014),deck(x+.074,a,.014),col(black));
    }
    for(const q of [a,(a+e)/2])
      rod(c.detail,deck(.097,q,.026),deck(w-.097,q,.026),.149,i%3?bark:rust,.074);
  }
  for(const q of [0,d]){
    c.b.quad(deck(0,q),deck(w,q),deck(w,q,-.611),deck(0,q,-.611),col(metal));
    rod(c.detail,deck(0,q,.141),deck(w,q,.141),.124,charcoal);
    for(const u of [.22,w-.22]){
      rod(c.detail,deck(u,q,.061),deck(u,q,.658),.16,oxide);
      rod(c.detail,deck(u-.33,q,.634),deck(u+.33,q,.634),.113,iron);
    }
  }
  if(blue){
    // Голубое покрытие над нижним участком средней дорожки.
    const i=d-10.39,j=d-.775,l=w-4.76,r=w+.27,k=.5*(l+r);
    const h=deck(l,i,2.462)[1];
    const peak=(x,q)=>{const p=deck(x,q);p[1]=h+(x===k?.478:0);return p;};
    for(const x of [l,r]){
      sheet(c,[peak(x,i),peak(x,j),peak(k,j),peak(k,i)],x===l?'#467ec3':'#325c9b');
      rod(c.detail,peak(x,i),peak(x,j),.153,'#b2c0c5');
      for(const q of [i,(i+j)*.5,j])
        rod(c.detail,deck(x,q),peak(x,q),.118,iron);
    }
    for(const q of [i,j]){
      c.b.face(peak(l,q),peak(r,q),peak(k,q),col('#89aabe'));
      rod(c.detail,peak(l,q),peak(r,q),.144,'#99a8b3');
    }
    rod(c.detail,peak(k,i),peak(k,j),.112,'#3764a3');
  }
}

// Открытая баржа у края мыса. Обмер по спутнику с небольшим переносом
// поперёк течения, чтобы судно оказалось у уреза заданного уровня воды.
function barge(c){
  const Y=-9.6,f=frame(Y,[1953,910],[1954,910]);
  const P=f.point;
  const b=c.b,q=c.detail;
  const brown='#653d32',old='#895844',deck='#a17b57';
  const hull=[[-3.62,-16.25],[-2.67,-18.1],[2.67,-18.1],[3.62,-16.25],
              [3.62,15.89],[3.44,17.96],[-3.44,17.96],[-3.62,15.89]];
  for(let i=0;i<hull.length;i++){
    const [x,d]=hull[i],[z,e]=hull[(i+1)%hull.length];
    const a=P(x,1.062,d),v=P(z,1.062,e);
    const t=P(x*.94,-.558,d*.929),u=P(z*.94,-.558,e*.929);
    b.quad(a,v,u,t,col(i%2?brown:old));
    b.face(a,v,P(0,1.062),col(deck));
    rod(q,a,v,.117,'#6e4433',.194);
    const p=mix(a,t,.546),r=mix(v,u,.546);
    rod(q,p,r,.062,'#2e3738',.184);
  }
  rect(q,f,0,6.238,1.064,.099,-14.963,13.382,'#957654');
  for(const side of [-1,1]){
    const u=side*3.171;
    rect(b,f,u,.118,1.083,.748,-15.334,13.748,old);
    rect(q,f,u,.229,1.785,.081,-15.364,13.779,brown);
    for(let i=0;i<19;i++){
      const d=-15.145+i*1.595;
      rod(q,P(u,1.843,d),P(u+side*.258,1.127,d),.081,rust,.133);
    }
    for(const d of [-16.24,14.661,16.76]){
      rect(q,f,u*.862,.297,1.08,.379,d-.15,d+.15,iron);
      rect(q,f,u*.862,.461,1.419,.084,d-.2,d+.2,charcoal);
    }
  }
  for(let j=-14;j<14;j+=2.7)rect(c.fine,f,0,6.21,1.163,.018,j,j+.068,bark);
  rect(b,f,0,6.422,1.083,.659,13.658,13.822,brown);
  rect(b,f,0,6.373,1.083,.388,-15.43,-15.295,old);
  rect(q,f,-1.865,1.225,1.111,.846,14.89,16.395,oxide);
  rect(q,f,-1.865,1.375,1.925,.119,14.81,16.471,'#bb9d75');
  for(const u of [-2.734,.037,2.634])rod(q,P(u,1.125,17.716),P(u,2.095,17.719),.084,iron);
  for(const h of [1.69,2.07])rod(q,P(-2.75,h,17.707),P(2.656,h,17.7),.057,iron);
  for(const [d,x,z]of [[-16.24,1966.4,927.7],[16.76,1967.15,896.65]]){
    const a=P(2.735,1.371,d),end=onUV(c,x,z,.688);
    rod(q,lift(end,-1.219),end,.242,brown);
    const sag=t=>lift(mix(a,end,t),-1.538*t*(1-t));
    for(let i=0;i<4;i++)rod(c.fine,sag(i/4),sag((i+1)/4),.043,'#6a5740');
  }
}


// Поленницы тянутся вдоль дороги. Отдельные шестиметровые брёвна на
// гребнях и деревянные спилы обращены поперёк полосы складирования.
function stack(c,p){
  const q=mid(p),u=wallFrame(p[0],p[1],c.at(...q));
  const width=u.length;
  const len=Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]);
  const count=Math.max(1,Math.round(len/9.69));
  const timber=['#9c8870','#85715d','#b1a28f','#b1a48f','#887462','#ad9072'];
  for(let i=0;i<count;i++){
    const a=-i*len/count-.16,b=-(i+1)*len/count+.24;
    const level=on(c,u,width*.5,(a+b)*.5)[1];
    const top=level+1.419+.68*Math.sin(a*.764)**2-c.at(...q);
    const lower=Math.min(...[a,b].flatMap(d=>[0,width].map(x=>on(c,u,x,d)[1])))-c.at(...q)-.15;
    rect(c.b,u,width*.5,width-.235,lower,top-lower,b,a,'#947c62');
    for(const x of [.108,width-.108]){
      const one=x<1?-1:1;
      for(let j=0;j<3;j++){
        const t=top-.094-j*.388;
        const d=x+one*(.034+.005*j);
        c.detail.quad(u.point(d,t,a),u.point(d,t,b),u.point(d,t-.306,b),
                      u.point(d,t-.306,a),col(j===1?'#c4a67f':'#b49872'));
      }
    }
    const n=Math.max(1,Math.floor((a-b)/.544));
    for(let k=0;k<n;k++){
      const y=top-.036+.104*Math.cos((k+3*i)*.853)**2,d=a-(a-b)*(k+.5)/n;
      const x=-.094+.216*Math.sin(1.64*k+i),z=width+.072+.177*Math.cos(k*.833);
      const r=.17+.073*Math.cos(k*.917-i)**2;
      const pt=(x,s)=>u.point(x,y+r*Math.sin(s*Math.PI/3),d+r*Math.cos(s*Math.PI/3));
      for(let j=0;j<3;j++)
        c.detail.quad(pt(x,j),pt(x,j+1),pt(z,j+1),pt(z,j),col(timber[(i+2*k+j)%timber.length]));
      for(const edge of [x,z]){
        c.fine.quad(pt(edge,0),pt(edge,1),pt(edge,2),pt(edge,3),col(cut));
        c.fine.quad(pt(edge,3),pt(edge,4),pt(edge,5),pt(edge,0),col('#b68f68'));
      }
    }
  }
}

export function riverside(cell,plan){
  barge(cell(...uv(1953,910)));
  for(const p of plan.solids??[]){
    if(p.length===4)stack(cell(...mid(p)),p);
  }
}


// На кадре 2016 года зелень местами проходит через открытые основания.
// Короткие участки венцов повторяют рельеф и не накрывают середину.
export function footings(c,b){
  const {faces}=houseFrame(c,b);
  const joints=[b.wall,'#897255','#a78e6b','#907757'];
  for(const [i,f]of faces.entries()){
    const n=f.length>4?3:2;
    for(let k=0;k<n;k++){
      const x=k*f.length/n,q=(k+1)*f.length/n;
      const h=b.height-.086+.032*Math.sin(k+i*11);
      const a=on(c,f,x,-.164),z=on(c,f,q,-.164);
      rod(c.detail,lift(a,h*.5-.127),lift(z,h*.5-.127),.356,
          joints[(i+k)%4],h+.245);
      rod(c.detail,lift(a,h+.022),lift(z,h+.022),.328,'#b49d79',.101);
    }
  }
}
