// Первые длинные бараки, двухквартирные дома и двухэтажки.
// У школы и интерната две линии классных окон с более высоким переплётом.
// Цвет отделки и внутреннее деление на секции реконструированы.
import { renderSign } from './architecture.js';
import { timberHouse } from './skalny_homes_timber.js';
import { block,beam,plane,paint,tone,trim,sides,dark,white,zinc,oldWood,shadow,
  frames,baseAt,steps,window,leaf,surface,sample } from './skalny_homes_forms.js';

const tints=['#c69a68','#a77c56','#b08e67','#c49c70','#966643','#866342','#836b52','#a58358','#92735c'];
const roofs=['#807970','#7b7569','#938877','#706f6b','#926448','#8c8677'];
const trimBoards=['#c2dbc9','#f0dcaa','#ebebdd','#e4d2b3','#8fbcba','#cee3db'];
const painted=['#567d71','#51817d','#3d6c78','#995741','#8e654b','#4a6c63'];
const institution={
  school:['ШКОЛА','#d7b679','#78382b','#38655d'],
  dorm:['ИНТЕРНАТ','#a38262','#71675c','#205a61'],
  nursery:['ДЕТСКИЙ САД','#e0c790','#947266','#27716e'],
  creche:['ЯСЛИ','#9fb699','#7b665b','#485f81'],
};

export function lodging(c,h,k){
  const [,,length,depth]=h.plan;
  const {kind,corners}=h;
  if(kind==='house'||kind==='shed'){
    const small=kind==='shed';
    const wallColor=sample(tints,k);
    const eave=small?2.33:2.957+(k%9)*.039;
    const roof={type:'gable',color:sample(roofs,k>>>3),rise:small?.889:depth*(.17+.013*(k%5))};
    timberHouse(c,{kind:small?'shed':'izba',wallColor,eave,roof,corners},[0,length/2+h.doors[0],2.374],k);
    return;
  }

  const {Y,lo}=baseAt(c,corners),walls=frames(corners,Y);
  const school=kind==='school',dorm=kind==='dorm',brick=kind==='brick',hut=kind==='duplex',barrack=kind==='barrack';
  const social=institution[kind],double=kind==='pair'||brick||school||dorm;
  const high=school?3.54:social?3.143:brick?3.15:double?2.986:barrack?2.841:2.771;
  const plinth=brick?.542:social?.513:.364;
  const eave=plinth+high*(double?2:1)+.113;
  const top=depth*(barrack?.181:brick?.194:social?.228:.197+.009*(k%4));
  const color=paint(social?social[1]:brick?k%2?'#ba7850':'#ac694b':
      barrack?sample(['#847157','#976f4b','#8c6550'],k):
      double?sample(['#af855c','#b29f75','#a27652','#89a08d','#b3926d','#bc9e6a','#a98b62'],k>>>3):sample(tints,k));
  const cap=paint(social?social[2]:brick?'#7d766a':sample(roofs,k>>>6));
  const accent=paint(social?social[3]:sample(painted,k>>>8));
  const casing=social?trim:brick?white:paint(sample(trimBoards,k>>>5));
  const band=brick||school?white:barrack?tone(color,.779):tone(casing,.84);
  const doors=h.doors.map(v=>length*.5+v);
  const hipped=!!social||brick||double&&k%3>0;

  for(const [i,f]of walls.entries()){
    const L=f.length;
    plane(c.b,f,0,L,lo-Y-.278,plinth+.034,0,paint(brick?'#947967':'#77695a'));
    if(brick)surface(c.brick,f,0,L,plinth,eave,0,color,3.69,1.88);
    else surface((hut&&k%2||barrack)?c.log:c.boards,f,0,L,plinth,eave,0,color,6.17,barrack?3.66:2.52);
    plane(c.b,f,0,L,plinth-.041,plinth+.064,.029,tone(color,.758));
    if(double){
      const middle=plinth+high;
      plane(c.b,f,0,L,middle-.116,middle+.044,.045,band);
      plane(c.b,f,0,L,middle+.049,middle+.102,.076,tone(band,.8));
    }
    for(const x of [0,L-(school?.309:.184)]){
      plane(c.b,f,x,x+(school?.309:.184),plinth,eave-.184,.058,band);
    }
    block(c.b,f,-.06,L+.06,eave-.196,eave-.087,0,.149,band);
    plane(c.b,f,-.021,L+.021,eave-.087,eave+.01,.184,tone(band,.717));
    const front=i===0,ends=i%2;
    if(front&&school){
      for(const x of [L/2-2.27,L/2+2.27]) {
        block(c.b,f,x-.136,x+.136,plinth,eave-.126,0,.159,band);
        for(const y of [plinth,plinth+high,eave-.308])block(c.b,f,x-.191,x+.191,y,y+.15,.02,.22,casing);
      }
    }
    // Между двумя соседними крыльцами сохраняем одинаковый шаг окон.
    const breaks=front?[.063,...doors.slice().sort((a,b)=>a-b),L-.063]:[0,L];
    const gap=school?1.73:brick?1.142:barrack?1.037:1.119;
    for(let j=1;j<breaks.length;j++){
      const l=breaks[j-1]+(j>1?gap:.435),r=breaks[j]-(j<breaks.length-1?gap:.435);
      const target=ends?(social?3.552:4.386):school?2.904:brick?3.136:barrack?2.116:2.536;
      const n=Math.max(1,Math.round((r-l)/target));
      for(let m=0;m<n;m++){
        const x=l+(r-l)*(m+.5)/n, w=Math.min((r-l)/n-.593,school?1.863:social?1.534:
          ends?1.082:brick?1.494:barrack?1.008:hut?1.033:1.208);
        if(w<.614)continue;
        if(ends&&(hut||barrack)&&i===1&&m===0&&k%2)continue;
        for(let t=0;t<(double?2:1);t++){
          const level=plinth+t*high, height=school?2.085:social?1.78:brick?1.576:barrack?1.269:1.381;
          const start=level+(school?.803:hut?.796:.738);
          const id=k+17*j+131*m+7*i+29*t;
          window(c,f,x,start,w,height,id,casing,true);
          if(!brick&&(front||school||i===2&&hut&&k%2)){
            const head=start+height+.113;
            plane(c.b,f,x-w*.5-.131,x+w*.5+.131,head,head+.082,.097,accent);
            if(hut&&!ends&&m%2===0){
              for(const b of sides){
                const p=x+b*(w/2+.257);
                surface(c.boards,f,p-.17,p+.17,start-.032,head-.059,.032,accent,3.23,2.465);
                for(const y of [start+.18,head-.286])plane(c.b,f,p-.172,p+.172,y,y+.046,.052,tone(accent,.67));
              }
            }
          }
        }
      }
    }
    if(front){
      const first=h.doors.reduce((j,v,i)=>Math.abs(v)<Math.abs(h.doors[j])?i:j,0);
      for(const [j,u]of doors.entries()){
        if(double)window(c,f,u,plinth+high+(social?.74:.37),school?1.613:1.14,school?1.884:1.541,k+17*j,casing,true,'stair');
        porch(c,f,u,k+j,accent,casing,cap,!!social&&j===first?social[0]:null,brick||!!social,barrack);
      }
    }
    if(double&&!barrack){
      const x=L-.431,p=f.point;
      beam(c.b,p(x,plinth+.021,.18),p(x,eave-.114,.18),.124,.116,zinc);
      beam(c.b,p(x,plinth+.131,.18),p(x,plinth-.093,.427),.121,.121,zinc);
    }
  }
  roof(c,walls,length,depth,eave,top,cap,color,hipped,school);
}

function porch(c,f,u,k,accent,trimColor,roof,label,large,barrack){
  const p=f.point,wide=!!label,w=wide?3.314:large?2.223:barrack?1.833:1.667;
  const margin=w*.5-.121;
  const {top,end,n,landing}=steps(c,f,u,w,wide?3.17:2.37,wide?.62:large?.54:.396,
    wide||large?paint('#8f8173'):oldWood,wide?1.324:1.062);
  const cap=top+(wide?2.466:2.219),d=landing+.217;
  leaf(c,f,u,top,wide?1.61:1.021,wide?2.252:2.066,accent,trimColor,large||k%3===0);
  if(wide)plane(c.b,f,u-.033,u+.033,top+.031,top+2.21,.119,tone(accent,.691));
  for(const s of sides){
    const x=u+s*margin;
    block(c.b,f,x-.06,x+.061,top,cap,landing-.15,landing-.022,trimColor);
    block(c.b,f,x-.089,x+.089,top-.011,top+.233,landing-.181,landing+.018,accent);
    beam(c.b,p(x,cap-.431,landing-.084),p(x-s*.364,cap-.027,landing-.084),.068,.072,trimColor);
    beam(c.b,p(x,cap-.434,landing-.084),p(x,cap-.027,.662),.071,.074,trimColor);
    if(!barrack||k%2===0){
      beam(c.b,p(x,top+.832,.071),p(x,top+.832,landing),.067,.091,accent);
      for(let j=1;j<5;j++){
        const y=landing*j/5;
        beam(c.b,p(x,top-.012,y),p(x,top+.8,y),.033,.052,trimColor);
      }
      if(n>1){
        const y=top-.169*(n-1);
        beam(c.b,p(x,y-.058,end-.048),p(x,y+.812,end-.048),.081,.082,accent);
        beam(c.b,p(x,top+.828,landing-.086),p(x,y+.814,end),.075,.083,accent);
      }
    }
  }
  const left=u-w/2-.122,right=u+w/2+.122,rise=wide?.671:.434;
  c.b.face(p(left,cap,d),p(right,cap,d),p(u,cap+rise,d),accent);
  for(const x of [left-.098,right+.098]){
    c.b.quad(p(x,cap,.049),p(x,cap,d+.104),p(u,cap+rise+.068,d+.104),p(u,cap+rise+.068,.049),roof);
    beam(c.b,p(x,cap-.023,d+.109),p(u,cap+rise+.04,d+.109),.086,.122,trimColor);
  }
  plane(c.b,f,left,right,cap-.113,cap,d+.013,trimColor);
  if(wide){
    block(c.b,f,u-1.26,u+1.26,cap-.211,cap+.172,d+.037,d+.141,dark);
    if(typeof document!=='undefined')renderSign(c.group,f,u,cap-.021,d+.156,label,2.499,.368,'#952e24','#f2e2bf','street');
  }
}

function roof(c,walls,L,D,eave,rise,fill,wall,hip,school){
  const [front]=walls;
  const h=eave+rise,cut=hip?D*.421:-.283;
  const p=(x,z,y)=>front.point(x,y,-z);
  const left=p(cut,D*.5,h),right=p(L-cut,D*.5,h);
  const distance=Math.hypot(D/2+.389,rise),mid=D*.5;
  for(const z of [-.398,D+.398]){
    const l=p(-.32,z,eave),r=p(L+.32,z,eave);
    c.slate.quad(l,r,right,left,fill,[[0,0],[L/4,0],[(L-cut)/4,distance/3],[cut/4,distance/3]]);
    beam(c.b,l,r,.144,.152,tone(fill,.86));
  }
  for(const [x,tip,side]of [[-.32,left,3],[L+.32,right,1]]){
    const a=p(x,-.398,eave),b=p(x,D+.398,eave),f=walls[side];
    beam(c.b,a,tip,.128,.132,hip?zinc:white);
    beam(c.b,b,tip,.128,.132,hip?zinc:white);
    if(hip)c.slate.face(a,b,tip,fill,[[0,0],[D/4.1,0],[mid/4.1,distance/3]]);
    else{
      c.boards.face(f.point(0,eave),f.point(D,eave),f.point(mid,h),wall,[[0,0],[D/5.77,0],[mid/5.77,rise/2.62]]);
      plane(c.b,f,mid-.45,mid+.45,eave+.176,eave+.972,.019,white);
      plane(c.b,f,mid-.38,mid+.38,eave+.238,eave+.894,.044,shadow);
      for(let i=0;i<5;i++)plane(c.b,f,mid-.39,mid+.39,eave+.267+i*.134,eave+.315+i*.134,.058,oldWood);
    }
  }
  beam(c.b,left,right,.139,.151,zinc);
  const count=Math.max(1,Math.round(L/10.7));
  for(let j=0;j<count;j++){
    const x=L/2+(j-(count-1)/2)*(L-2*Math.max(cut,3.47))/count;
    const d=-mid+(j%2?1.154:-1.064);
    block(c.b,front,x-.193,x+.192,h-1.18,h+.437,d-.193,d+.19,school?white:paint('#986348'));
    block(c.b,front,x-.241,x+.24,h+.417,h+.528,d-.237,d+.231,dark);
  }
}

