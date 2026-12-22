import { paint, tone, solid, gable, light, entry, frames, pad, atHeight, mix, xz, drain } from './newtown_forms.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';

const iron=paint('#525352'),old='#77614b',wood='#bd8556',tan='#d3a577',pale='#ded8bf';
function path(c,route,width,col='#aa9676'){
  for(let i=1;i<route.length;i++){
    const f=wallFrame(route[i-1],route[i],0);
    const P=(u,s)=>xz(f.point(u,0,s*width/2));
    const n=Math.ceil(f.length/1.55);
    for(let j=0;j<n;j++){
      const u=j*f.length/n,v=(j+1)*f.length/n;
      pad(c,[P(u,-1),P(u,1),P(v,1),P(v,-1)],col,.064);
    }
  }
}
function fence(c,a,b,h,col,slats=false){
  const f=wallFrame(a,b,0),P=f.point,L=f.length,n=Math.ceil(L/2.65);
  const q=(u,v=0)=>xz(P(u,0,v)),H=u=>c.at(...q(u)),base=paint(col);
  for(let j=0;j<=n;j++){
    const l=L*j/n,r=l+L/n,h1=H(l);
    block(c.b,f,l-.066,l+.066,h1-.23,h1+h+.11,-.063,.063,slats?tone(col,.6):iron);
    if(j===n)break;
    const h2=H(r);
    if(!slats){
      c.b.quad(P(l,h1+.056),P(r,h2+.056),P(r,h2+h),P(l,h1+h),base);
      beam(c.b,P(l,h1+h),P(r,h2+h),.084,.057,tone(col,.73));
      c.detail(n=>{
        for(let u=l+.132;u<r-.07;u+=.149){
          const v=h1+(h2-h1)*(u-l)/(r-l);
          plane(n,f,u-.021,u+.021,v+.059,v+h-.011,.018,tone(col,.69));
        }
      });
    }else{
      for(const y of [.26,h-.25])beam(c.b,P(l,h1+y),P(r,h2+y),.055,.081,tone(col,.66));
      const m=Math.ceil((r-l)/.175);
      for(let i=0;i<m;i++){
        const u=l+(i+.5)*(r-l)/m,y=h1+(h2-h1)*(u-l)/(r-l);
        plane(c.b,f,u-.057,u+.057,y+.071,y+h+.04*Math.sin(i*2.3),.047,tone(col,[.88,.91,1.08,1][i%4]));
      }
    }
  }
  c.collision.insert([[q(0,-.085),q(0,.085),q(L,.085),q(L,-.085)]]);
}
function shutter(c,f,u,w,h,col,window=false){
  const l=u-w/2,r=u+w/2,b=c.b,t=.097;
  block(b,f,l-.071,r+.071,-.07,h+.091,-.027,.155,paint('#4c3d32'));
  plane(b,f,l,r,t,h,.168,paint(col));
  c.detail(n=>{
    for(let x=l+.142;x<r;x+=.142)plane(n,f,x-.008,x+.008,t,h,.179,tone(col,.66));
    for(const x of [l,u,r])block(n,f,x-.024,x+.024,t,h,.16,.201,tone(col,.57));
    for(const y of [.323,h-.29])for(const a of [u-.067,u+.067])block(n,f,a-.066,a+.066,y,y+.088,.185,.238,iron);
  });
  if(window)light(c,f,u-.257,h*.66,.57,.88,1,4,'#796151',.191);
}
function planks(c,all,y,t,col,round=false){
  for(const f of all){
    const count=Math.ceil((t-y)/(round?.239:.186));
    for(let i=0;i<count;i++){
      const a=y+i*(t-y)/count,b=a+(t-y)/count-.01;
      const color=tone(col,[.97,.914,.854,1.07,.938][i%5]);
      const w=round?.136:.004;
      plane(c.b,f,-w,f.length+w,a,b,.027,color);
      if(round)c.detail(n=>{
        for(const [lo,hi,v,q] of [[a,a+.056,.027,.099],[a+.056,b-.051,.099,.099],[b-.051,b,.099,.027]]){
          n.quad(f.point(-w,lo,v),f.point(f.length+w,lo,v),f.point(f.length+w,hi,q),f.point(-w,hi,q),color);
        }
        for(const u of [-w,f.length+w])plane(n,f,u-.091,u+.091,a,b,.117,paint('#c2a27b'));
      });
    }
  }
}
function small(c,R,y,e,h,wall,cover,side=1){
  const a=solid(c,R,y,e,'#65503f','plaster',.273,'#88776b');
  planks(c,a,.273,e,wall);
  gable(c,R,y,e,h,cover,wall,side,0,.233);
  c.collision.insert([R]);
  return a;
}
function lean(c,R,y,front,rear,col,over=.24,clad){
  const [a,b,d,e]=R,P=(u,v)=>atHeight(mix(mix(a,b,u),mix(e,d,u),v),y+front+(rear-front)*v);
  const u=over/Math.hypot(a[0]-b[0],a[1]-b[1]),v=over/Math.hypot(e[0]-a[0],e[1]-a[1]);
  const L=P(-u,-v),M=P(1+u,-v),A=P(1+u,1+v),B=P(-u,1+v);
  c.b.quad(L,M,A,B,paint(col));
  if(clad){
    const low=front-.13;
    const bottom=[a,b,d,e].map(k=>atHeight(k,y+low));
    const top=[P(0,0),P(1,0),P(1,1),P(0,1)];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      c.b.quad(top[i],top[j],bottom[j],bottom[i],paint(clad));
    }
  }
  for(const [q,t] of [[L,M],[M,A],[A,B],[B,L]])beam(c.b,q,t,.111,.136,tone(col,.76));
  c.detail(n=>{
    for(let x=.021;x<1;x+=.043)beam(n,P(x,-v),P(x,1+v),.035,.041,tone(col,.65));
  });
}
function stack(c,p,u,v,len){
  for(let j=0;j<7;j++){
    const m=Math.ceil(len/.223)-Math.max(0,j-4);
    for(let i=0;i<m;i++){
      const [x,z]=p(u,v+i*.218),q=c.at(x,z)+.098+j*.18;
      const a=.41+.047*Math.sin(j*4+i*7),b=.394+.066*Math.sin(j*3+i*11);
      const A=atHeight(p(u-a,v+i*.218),q),B=atHeight(p(u+b,v+i*.218),q);
      beam(c.b,A,B,.199,.169,paint('#745340'));
      const end=paint(['#b38758','#c89a70','#ac774d','#ccac80'][(i+j*3)%4]);
      beam(c.b,mix(A,B,-.024),mix(A,B,.034),.184,.156,end);
      beam(c.b,mix(B,A,-.017),mix(B,A,.031),.184,.156,end);
    }
  }
  c.collision.insert([p.rect(u-.43,v-.1,u+.43,v+len)]);
}
function garden(c,p,u,v,n,len){
  for(let j=0;j<n;j++){
    const a=u+j*.92;
    path(c,[p(a,v),p(a,v+len)],.703,'#716245');
    c.detail(b=>{
      for(let i=.16;i<len;i+=.46){
        const x=a+.09*Math.sin(i*12+j),y=c.at(...p(x,v+i));
        const at=(u,z,h)=>atHeight(p(x+u,v+i+z),y+h);
        b.face(at(-.18,0,.077),at(0,-.054,.32),at(.18,0,.077),paint('#697d43'));
        b.face(at(0,.17,.071),at(.089,0,.27),at(0,-.17,.071),paint('#798541'));
      }
    });
  }
}

// Метростроевская, 130. От старого голубого дома на виде 2025 года
// остался ориентир — соседняя высокая блочная стена. Впереди синий
// профлист, за ним постройка из светлого бруса с трубой.
export function metro130(c,{ring,p,w,d,y,edge}){
  const cedar='#c49e76',brown='#7e4736',blue='#304b96';
  const A=solid(c,ring,y,2.74,'#765842','plaster',.29,'#796b5d');
  planks(c,A,.29,2.74,cedar);
  gable(c,ring,y,2.74,.97,brown,wood,0,0,.339);
  const [f,left,back,right]=A;
  entry(c,f,1.54,.33,1.03,1.98,'#75503d',0,false);
  light(c,f,5.32,1.36,1.14,.96,2,3,'#835534');
  light(c,right,2.12,1.34,.92,.95,1);
  for(const u of [1.86,5.79])light(c,back,u,1.31,1.05,1.04);
  for(const a of A)for(const u of [.061,a.length-.061])block(c.b,a,u-.06,u+.06,.29,2.73,-.061,.076,paint(tan));
  block(c.b,f,4.98,5.18,3.27,4.92,-3.11,-2.91,paint('#5b4034'));
  block(c.b,f,4.93,5.23,4.89,5.02,-3.17,-2.84,iron);
  const R=p.rect(2.27,-14.44,8.84,-9.11);
  const [g]=solid(c,R,7.31,2.33,blue,'plaster',.14,'#6f6458');
  lean(c,R,7.31,2.41,2.69,blue,.262,blue);
  c.collision.insert([R]);
  shutter(c,g,3.26,4.21,2.22,'#344c8c');
  c.detail(n=>{
    for(let u=.11;u<g.length;u+=.162)if(u<1.04||u>5.49)plane(n,g,u,u+.043,.146,2.31,.03,paint('#253c76'));
  });
  fence(c,edge(0),edge(.081),2.04,blue);
  fence(c,edge(.252),edge(.392),2.04,blue);
  fence(c,edge(.883),edge(1),2.04,blue);
  fence(c,p(9.65,-3.7),p(9.48,6.77),1.72,'#997754',true);
  path(c,[p(.37,-16.1),p(.36,-14.25),p(1.54,-1)],1.19);
  path(c,[p(5.53,-16.24),p(5.53,-14.51)],4.19,'#948979');
  garden(c,p,2.03,8.36,5,3.75);
}

// Шибановская, 19. Искривлённые скаты и рваный конёк видны за
// зелёной оградой. Ближнюю постройку не объединяем с целой дальней.
export function shiban19(c,{ring,p,w,d,y,edge}){
  const A=solid(c,ring,y,2.11,'#4e4036','plaster',.23,'#6c5b49');
  planks(c,A,.23,2.11,'#746250',true);
  const [f,left,back,right]=A;
  for(const u of [1.31,3.23,5.07]){
    plane(c.b,f,u-.46,u+.46,.722,1.82,.148,paint('#302a24'));
    for(const x of [u-.51,u+.51])block(c.b,f,x-.045,x+.045,.676,1.88,.1,.22,paint('#9d8d72'));
    beam(c.b,f.point(u-.55,1.13,.232),f.point(u+.55,1.67,.232),.101,.23,paint('#82705b'));
  }
  plane(c.b,left,1.52,2.61,.25,2.104,.17,paint('#392f28'));
  for(const a of [left,right,back])plane(c.b,a,4.21,5.31,.79,1.83,.19,paint('#342f29'));
  const P=(u,v,t)=>atHeight(p(u,v),y+t),R=q=>P(w*.52+.39*Math.sin(.67*q),q,3.17-.62*Math.sin(q*.53)+.13*Math.cos(4*q));
  const e=(u,v)=>P(u,v,2.072+.18*Math.cos(v*.87+u*.42));
  const tim=paint('#584634');
  for(const v of [0,d])c.b.face(P(0,v,2.07),R(v),P(w,v,2.07),paint('#635343'));
  c.polygon(c.b,[ring],y+2.092,paint('#423630'));
  for(let i=0;i<13;i++){
    const v=-.19+i*(d+.38)/13,b=v+(d+.38)/13;
    beam(c.b,R(v),R(b),.119,.123,tim);
    for(const u of [-.26,w+.31]){
      const a=e(u,v),t=e(u,b);
      beam(c.b,a,R(v),.101,.098,tim);
      beam(c.b,a,t,.103,.12,tim);
      for(const k of [.33,.65])beam(c.b,mix(a,R(v),k),mix(t,R(b),k),.06,.065,tim);
      if((u<0&&i>2&&i<6)||(u>0&&i===1))continue;
      c.b.quad(a,t,R(b),R(v),paint(['#645749','#5a524b','#74675a','#665e55'][i%4]));
    }
  }
  const [a]=small(c,p.rect(9,15.8,14.27,21.25),4.392,2.44,1.29,'#a77a52','#3d6264');
  entry(c,a,1.28,.25,.9,1.91,'#674531',0,false);
  light(c,a,3.92,1.16,1.07,.97);
  fence(c,edge(0),edge(.716),1.94,'#206f63');
  fence(c,edge(.796),edge(1),1.94,'#206f63');
  path(c,[p(8.69,-8.95),p(8.69,-4.5)],1.13);
  garden(c,p,-5.94,1.03,4,10.48);
  meadow(c,p,-2.15,-4.14,9.52,-.42,118);
  meadow(c,p,6.51,1.45,11.77,14.53,148);
}

// Шибановская, 14. На боковом кадре различимы обе крыши. Перед
// маленьким домиком теперь стоит широкий сруб с воротами.
export function shiban14(c,{ring,p,w,d,y,edge}){
  const wall='#c48d5e',dark='#7f4829',roof='#9c9d96';
  const A=solid(c,ring,y,3.51,'#966440','plaster',.216,'#7c6955');
  planks(c,A,.216,3.51,wall);
  const [f,left,back,right]=A;
  gable(c,ring,y,3.51,3.57,roof,'#a77146',1,0,.433);
  for(const u of [4.97,6.85]){
    light(c,f,u,.93,1.04,1.45,2,2,dark,0,true);
    for(const s of [-.63,.63])block(c.b,f,u+s-.073,u+s+.073,.84,2.59,.019,.166,paint('#935330'));
    block(c.b,f,u-.72,u+.72,2.42,2.55,.04,.176,paint(dark));
  }
  for(const a of [left,right]){
    for(const u of [2.51,5.17])light(c,a,u,1.02,1.08,1.43,2,3,dark,0,true);
    for(const u of [.12,a.length-.12])block(c.b,a,u-.111,u+.111,.23,3.47,.01,.083,paint('#b27a50'));
  }
  shutter(c,f,2.08,3.03,2.46,'#8d562e',true);
  light(c,f,w/2,4.58,2.72,1.06,5,5,'#6c412b',0,true);
  entry(c,left,7.21,.32,1.05,2.07,dark,0,true);
  light(c,back,2.32,1.14,1.29,1.34);
  lean(c,p.rect(-.29,-.91,w+.29,.012),y,3.012,3.49,roof,.033);
  block(c.b,left,5.84,5.98,6.31,7.72,-3.71,-3.57,iron);
  const [a,,r]=small(c,p.rect(4.91,11.33,8.97,17.44),4.682,2.46,2.69,'#ac814f','#8b9d9c');
  for(const b of [a,r]){
    light(c,b,2.03,1.02,1.22,.98,2,2,'#a25d36',0,true);
    light(c,b,2.03,3.02,.88,.935,3,1,creamWood,0,true);
  }
  for(const u of [0,4.06])beam(c.b,a.point(u,2.41,.26),a.point(2.03,5.15,.26),.119,.194,paint('#377c68'));
  stack(c,p,-3.31,-10.05,7.37);
  fence(c,edge(0),edge(.254),1.27,'#938677',true);
  fence(c,edge(.453),edge(1),1.27,'#938677',true);
  path(c,[p(1.97,-18.02),p(1.98,-.08)],3.26,'#91816d');
  path(c,[p(3.57,-10.71),p(10.06,-3.54),p(10.01,7.24),p(8.75,7.24)],1.08,'#ad997a');
  garden(c,p,11.58,1.47,3,10.77);
  meadow(c,p,-2.47,-12.11,-.62,-.57,48);
}
const creamWood='#d2c1a0';

// Калинина, 22. Старый второй ярус разобран, поверх стен временное
// покрытие на открытых стойках. Оконные проёмы оставлены сквозными.
export function kalinin22(c,{ring,p,w,d,y,edge}){
  const [f,left,back,right]=frames(ring,y),log='#72513a',fade='#8d725b';
  const P=(u,v,t)=>atHeight(p(u,v),y+t);
  const post=paint('#9e7953');
  c.polygon(c.b,[ring],y+.354,paint('#4d3d2e'));
  const walls=[ [f,[1.78,4.28,7.66,10.14]],[left,[2.12,5.17]],[back,[3.08,8.63]],[right,[2.01,4.6]] ];
  for(const [a,windows] of walls){
    const n=a.length;
    block(c.stone,a,-.065,n+.065,-.61,.48,-.23,.061,paint('#827262'));
    for(let i=0;i<13;i++){
      const t=.456+i*.211,colour=tone(log,[.79,1,1.16,.93][i%4]);
      const cut=i>=3&&i<10;
      const gaps=cut?windows.flatMap(u=>[u-.61,u+.61]):[];
      const edges=[-.104,...gaps,n+.104];
      for(let j=0;j<edges.length;j+=2)block(c.b,a,edges[j],edges[j+1],t,t+.205,-.198,.099,colour);
    }
    for(const u of windows){
      for(const t of [-.654,.654])block(c.b,a,u+t-.052,u+t+.052,1.033,2.653,-.181,.155,paint(fade));
      block(c.b,a,u-.717,u+.718,1.012,1.104,-.16,.196,post);
      block(c.b,a,u-.716,u+.718,2.553,2.632,-.18,.164,post);
    }
  }
  const wallTop=3.23,front=4.79,end=3.83;
  for(const v of [0,d]){
    const high=v?end:front;
    for(let i=0;i<=10;i++)beam(c.b,P(w*i/10,v,wallTop-.12),P(w*i/10,v,high),.119,.135,post);
    for(const k of [wallTop,high-.22])beam(c.b,P(-.141,v,k),P(w+.14,v,k),.171,.144,post);
  }
  for(let i=0;i<=10;i++){
    const u=w*i/10;
    beam(c.b,P(u,-.57,front-.012),P(u,d+.46,end-.17),.121,.146,paint('#6e533e'));
  }
  lean(c,ring,y,front,end,'#645744',.54);
  for(const u of [0,w])for(let j=1;j<5;j++)beam(c.b,P(u,d*j/5,3.063),P(u,d*j/5,front+(end-front)*j/5),.1,.1,post);
  block(c.b,f,6.01,6.26,.351,3.37,-.296,.175,paint('#594333'));
  // Остатки выцветшей обшивки между открытыми окнами.
  for(const [l,r] of [[6.38,6.93],[8.43,9.41],[10.93,12.18]]){
    for(let v=.603;v<3.036;v+=.227)plane(c.b,f,l,r,v,v+.211,.127,paint(v<1.7?'#986050':'#875144'));
  }
  for(const u of [1.58,8.22])beam(c.b,P(u,1.87,.37),P(u+.02,1.87,3.18),.183,.173,paint('#4f392c'));
  beam(c.b,P(8.37,1.9,1),P(10.59,.21,3.23),.097,.087,paint('#725037'));
  meadow(c,p,3.89,-3.59,10.68,-.46,87);
  // Оставшаяся красная пристройка с зелёной рамой.
  const side=p.rect(w,.09,w+3.86,d-.3);
  const [a]=solid(c,side,y,2.44,'#aa5e48','plaster',.293,'#76644f');
  c.collision.insert([side]);
  light(c,a,2.5,1.33,1.02,.726,1,3,'#4e875f');
  entry(c,a,.853,.297,.885,1.83,'#884532',0,false);
  const ul=P(w,-.12,3.06),ur=P(w+4.12,-.12,2.45),bl=P(w,d,3.06),br=P(w+4.12,d,2.45);
  c.b.quad(ul,ur,br,bl,paint('#887c6c'));
  c.b.face(P(w,.08,2.41),P(w+3.87,.08,2.41),P(w,.08,3.048),paint('#a66148'));
  c.b.face(P(w,d-.3,2.41),P(w+3.87,d-.3,2.41),P(w,d-.3,3.049),paint('#965545'));
  for(let j=1;j<=11;j++)beam(c.b,mix(ul,ur,j/12),mix(bl,br,j/12),.043,.041,iron);
  // Небольшой дощатый щитовой сарай в палисаднике и сруб в глубине.
  const R=p.rect(.46,-3.5,3.78,-1.06);
  const [b]=solid(c,R,3.515,1.91,'#9d8f73','plaster',.14,'#6b5a4f');
  c.collision.insert([R]);lean(c,R,3.515,1.94,2.14,'#a29887',.134,'#98867a');
  for(let u=.062;u<b.length;u+=.138)plane(c.b,b,u-.018,u+.018,.18,1.9,.021,paint('#786750'));
  const S=p.rect(3.36,14.74,6.78,18.72);
  const [s]=small(c,S,c.at(...p(5.07,16.71))+.054,2.29,1.21,'#786650','#775042');
  entry(c,s,1.71,.291,1.35,1.73,'#534638',0,false);
  fence(c,p(-3.47,-4.22),p(10.96,-4.22),1.39,'#958568',true);
  fence(c,p(13.02,-4.22),p(17.92,-4.22),1.37,'#958568',true);
  fence(c,p(-3.47,-4.22),p(-3.47,12.07),1.31,'#8a785f',true);
  path(c,[p(11.87,-8.45),p(11.87,-2.61),p(13.11,-1.31)],1.18);
  block(c.b,f,11.54,11.71,3.13,5.19,-.78,-.61,iron);
  const bark=paint('#5f5141');
  for(const [u,v,t]of [[9.2,-2.46,8.31],[16.4,-2.13,6.83]]){
    const a=P(u-.11,v,t*.61);
    beam(c.b,P(u,v,-.31),a,.34,.36,bark);
    beam(c.b,a,P(u+.23,v+.13,t),.224,.2,bark);
    for(const k of [-1,1]){
      const fork=P(u+k*.85,v-k*.5,t*.82),tip=P(u+k*1.31,v-k*.76,t+.52);
      beam(c.b,a,fork,.126,.139,bark);
      beam(c.b,fork,tip,.083,.071,bark);
      for(const m of [-1,1]){
        const end=P(u+k*(1.47+m*.97),v-k*.91+m*.44,t-.59+.54*m);
        beam(c.b,fork,end,.042,.049,bark);
        beam(c.b,mix(fork,end,.73),P(u+k*(1.64+m*1.22),v-k*1.2+m*.64,t+.3*m),.028,.033,bark);
      }
    }
  }
}

export function metro100(c,{ring,p,w,d,y,edge}){
  const A=solid(c,ring,y,2.55,'#533c29','plaster',.388,'#857965');
  const [f,left,back,right]=A;
  planks(c,A,.387,2.53,'#99623e',true);
  gable(c,ring,y,2.55,1.71,'#818889','#76503b',0,0,.38);
  // У дальней избы одно окно в короткой обшитой части, справа глухие венцы.
  block(c.b,f,4.71,7.23,.372,2.49,.08,.174,paint('#a35d32'));
  for(let k=.53;k<2.47;k+=.17)plane(c.b,f,4.71,7.23,k,k+.018,.19,paint('#78452e'));
  light(c,f,5.91,1.096,1.3,1.14,2,4,pale,.184,true);
  block(c.b,f,5.55,6.28,.82,1,.155,.214,paint('#50769a'));
  entry(c,left,2.47,.393,.89,1.84,'#62422c',.129,false);
  light(c,back,4.76,1.137,.94,.91,1,2,pale,.137);
  for(const u of [4.76,w-.031])block(c.b,f,u-.066,u+.066,.37,2.45,.153,.23,paint('#b88353'));
  block(c.b,f,2.29,2.47,3.51,5.21,-2.03,-1.85,iron);
  const R=p.rect(13.07,-9.87,16.88,.03);
  const [g,l,,r]=solid(c,R,6.93,2.46,'#86493a','plaster',.11,'#655143');
  gable(c,R,6.93,2.46,.87,'#784437','#804435',1,0,.154);
  c.collision.insert([R]);shutter(c,g,1.905,3.21,2.26,'#7d4035');
  for(const a of [l,r])for(const u of [.174,3.43,6.69,9.72])block(c.b,a,u-.047,u+.047,.11,2.46,.016,.071,paint('#583931'));
  fence(c,edge(0),edge(.685),1.21,'#938470',true);
  fence(c,edge(.839),edge(.845),1.23,'#8f765c',true);
  path(c,[p(10.68,-15.99),p(10.72,-8.53),p(8.77,2.47),p(7.6,2.47)],1.16);
  path(c,[p(14.91,-15.99),p(14.91,-9.87)],3.22,'#99896e');
  const skiff=p.rect(11.5,-9.9,12.54,-4.52),F=wallFrame(skiff[0],skiff[3],6.969);
  const sides=[F.point(.04,.28,0),F.point(.04,.28,.99),F.point(4.36,.44,.99),F.point(5.21,.53,.5),F.point(4.36,.44,0)];
  for(let j=0;j<5;j++){
    const a=sides[j],b=sides[(j+1)%5];
    c.b.quad(a,b,atHeight(xz(b),6.955),atHeight(xz(a),6.955),paint('#49746b'));
    beam(c.b,a,b,.052,.062,paint('#846d54'));
  }
  garden(c,p,-5.6,1.55,4,8.98);
  meadow(c,p,-5.88,-11.43,7.89,-1.51,244);
  meadow(c,p,-6.55,2.37,-.29,7.24,74);
}

export function seva11(c,{p,ring,w,d,y,edge}){
  const A=solid(c,ring,y,3.66,'#a85e49','plaster',.61,'#687369');
  const [f,left,back,right]=A;planks(c,A,.61,3.64,'#ce7964');
  gable(c,ring,y,3.66,2.97,'#427c9c','#d79b7f',0,0,.349);
  for(const a of A){
    for(const u of [.051,a.length-.051])block(c.b,a,u-.084,u+.084,.592,3.66,-.015,.105,paint('#bd695a'));
    block(c.b,a,-.027,a.length+.027,.547,.642,-.022,.133,paint('#6e4b44'));
  }
  for(const u of [2.11,5.15,8.14])light(c,f,u,1.49,1.27,1.52,2,Math.round(u),'#f1e1cc',.031);
  for(const a of [right,left]){
    for(const u of [2.03,4.68,7.48])light(c,a,u,1.48,1.073,1.49,2,Math.round(u),'#eadcc7',.034);
    light(c,a,5.11,4.27,.998,.93,2,1,pale);
  }
  for(const u of [2.48,7.86])light(c,back,u,1.46,1.18,1.49);
  entry(c,back,5.06,.641,1.029,2.09,'#796150',0,true);
  for(const a of [f,back])drain(c,a,.145,.24,3.72,iron);
  block(c.b,f,3.3,3.66,5.83,7.07,-5.43,-4.99,iron);
  const store=[[1566.74,1931.92],[1556.56,1932.47],[1556.3,1928.09],[1566.48,1927.54]];
  const [a,,b]=small(c,store,100.82,2.39,1.91,'#776455','#9b8e74',0);
  entry(c,a,7.79,.32,1.34,1.87,'#574436',0,false);
  light(c,b,3.68,1.23,1.26,.91);
  for(let k=.12;k<a.length;k+=.19)if(k<6.94||k>8.62)plane(c.b,a,k-.024,k+.025,.34,2.37,.053,paint('#604e3e'));
  const gate='#367356';
  fence(c,edge(0),edge(.056),1.61,gate);
  fence(c,edge(.145),edge(1),1.61,gate);
  path(c,[p(-5.13,-7),p(-5.06,-1.42),p(-2.17,1.18),p(-2.17,8.35),p(.49,11.29),p(5.21,11.29)],1.12);
  garden(c,p,12.2,.51,5,9.8);
  meadow(c,p,-1.14,-1.92,8.56,-.43,51);
}

// На заросших участках видны отдельные пучки травы над дерниной.
function meadow(c,p,u0,v0,u1,v1,count){
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const u=u0+(u1-u0)*((i*.7548777)%1),v=v0+(v1-v0)*((i*.5698403)%1);
      const [x,z]=p(u,v),h=c.at(x,z),colour=paint(['#778046','#89834c','#676f3c','#848549'][i%4]);
      for(let k=0;k<5;k++){
        const a=1.2317*k+i*.341,s=.26+.119*Math.sin((k+1)*i),dx=.245*Math.cos(a),dz=.245*Math.sin(a);
        n.face([x+dz*.49,h+.015,z-dx*.49],[x-dz*.49,h+.014,z+dx*.49],[x+dx,h+s,z+dz],colour);
      }
    }
  });
}
