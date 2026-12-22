// Попова, Крупской, две школы на Ленина, Переездная и Лямино.
// Привязка к контурам OpenStreetMap и ортофото. Фотографии ворот, ступеней,
// козырьков и залов из карточек 25010, 24997, 18667, 24547, 25011 и 24963
// Карты доступности Пермского края. Размеры скрытых элементов оценочные.
import { Color } from 'three';
import { block, plane } from './architecture.js';
import { frame } from './lyamino.js';
import { beam, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { drapePolygon } from './works.js';
import sites from './municipal.json';

const C=hex=>new Color(hex);
const granite=C('#999487'), zinc=C('#a4aaa5'), ivory=C('#e6e1d4'), yellow=C('#e4be44');
const iron=C('#3b4345'), cream=C('#ece6d7'), night=C('#263744'), green=C('#356050');
const red=C('#914039'), blue=C('#326498'), white=C('#efeee8'), dark=C('#3c3839');
const pi=Math.PI, sides=[-1,1];
const xz=([x,,z])=>[x,z];
const atPoint=(at,p)=>at(p[0],p[2]);
const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);

// Одна локальная система координат на каждый участок, вдоль его фасада.
// Для стадиона общая отметка с малым водоотводным уклоном. Контуры
// овала, прямой дорожки и смежных площадок сходятся без ступенек.
export function oldGrades(){
  const patches=[];
  for(const {oldCampus:s} of sites){
    if(!s)continue;
    const p=frame(s.origin,s.angle+90,0);
    for(const [u,v,w,h,rotation,y0,reach,mode]of s.terraces){
      const [x0,,z0]=p(u,v,0),a=(s.angle+rotation)*pi/180;
      const dx=Math.cos(a),dz=Math.sin(a);
      const mx=(Math.abs(dx)*w+Math.abs(dz)*h)/2+reach;
      const mz=(Math.abs(dx)*h+Math.abs(dz)*w)/2+reach;
      const angle=s.angle*pi/180,ex=Math.cos(angle),ez=Math.sin(angle);
      patches.push({bounds:[x0-mx,z0-mz,x0+mx,z0+mz],spacing:mode==='stair'?1:2,
        gradeGround(x,z,y){
          const tx=x-x0,tz=z-z0;
          const line=dx*tx+dz*tz,across=dx*tz-dz*tx;
          const d=Math.hypot(Math.max(0,Math.abs(line)-w/2),Math.max(0,Math.abs(across)-h/2));
          if(d>=reach)return;
          let level=y0;
          if(mode==='stadium')level+=.0053*((z-s.origin[1])*ex-(x-s.origin[0])*ez);
          if(mode==='stair')level-=.83*smooth((-line-u-27.43)/1.95);
          const weight=smooth(1-d/reach);
          return {distance:d,weight,y:y+(level-y)*weight};
        }});
    }
  }
  return patches;
}

function plaque(b,p,u,y,d,w,h,paint,caption,ink=ivory){
  plane(b,p,u-w/2,u+w/2,y-h/2,y+h/2,d,paint);
  const size=Math.min(.111*h,w*.91/(caption.length*6-1));
  lettering(b,p,u,y-3.5*size,d+.015,caption,size,ink);
}
function doorFlag(b,p,x,h){
  const a=p.point(x,h,.12),z=p.point(x,h+1.163,1.178);
  beam(b,a,z,.035,.035,iron);
  for(const [k,t]of [red,blue,white].entries()){
    const at=(u,y)=>p.point(x+.087*u,h+1.164-.222*u+.198*y,1.175+.791*u);
    b.quad(at(0,k-3),at(1,k-3),at(1,k-2),at(0,k-2),t);
  }
}
function boxAt(p,u,d=0){
  return {point:(x,y,z=0)=>p.point(u+x,y,z+d)};
}
function rotSide(p,u,d,side=1){
  return {point:(x,y,z=0)=>p.point(u+z*side,y,d-x*side)};
}
function blockRing(c,p,a,b,v,w){
  const point=(x,z)=>xz(p.point(x,0,z));
  c.collision.insert([[point(a,v),point(b,v),point(b,w),point(a,w)]]);
}
const toe=(c,p,x,z)=>atPoint(c.at,p.point(x,0,z))-p.point(0,0,0)[1];

// Геометрия и слой высот получают одну и ту же длину площадки, ширину
// и отметки ступеней. Верх совпадает с дверью, низ — с грунтом у носка.
function porch(c,p,h,count,width,run,tread=.339,warning=false,widen=0,paint=granite){
  const foot=run+(count-1)*tread,half=width/2;
  const bed=toe(c,p,0,foot);
  const rise=(h-bed)/count;
  const bottom=Math.min(bed,toe(c,p,half,foot),toe(c,p,-half,foot))-.375;
  c.collision.flight?.(p,-half,half,run,tread,h,rise,count);
  for(let j=0;j<count;j++){
    const x=half+j*widen,y=h-j*rise,z=run+j*tread;
    block(c.fixed,p,-x,x,bottom,y,j?z-tread:0,z,paint);
    block(c.fixed,p,-x-.015,x+.015,y-.037,y+.007,z-.054,z+.017,
      warning&&(j===0||j===count-1)?yellow:ivory);
  }
  return {foot,rise};
}
function post(b,p,x,d,lo,hi,r,col){
  const [X,,Z]=p.point(x,0,d),origin=p.point(0,0,0)[1];
  shell(b,X,Z,origin+lo,origin+hi,r,r,col,12);
}
function highRamp(c,p,h,offset,depth,length,width,long){
  const b=c.fixed,a=rotSide(p,offset,depth),f=a.point;
  const end=toe(c,a,0,length)+.077;
  const surface=d=>h+(end-h)*d/length,half=width/2;
  const count=Math.ceil(length/.22);
  c.collision.flight?.(a,-half,half,length/count,length/count,h,(h-end)/count,count);
  b.quad(f(-half,h,0),f(half,h,0),f(half,end,length),f(-half,end,length),long?iron:granite);
  for(const dir of sides){
    const x=dir*half;
    for(const y of [.011,.461,.871])beam(b,f(x,h+y,0),f(x,end+y,length),.039,.04,zinc);
    beam(b,f(x,h-.054,0),f(x,end-.054,length),.119,.081,iron);
    const n=Math.ceil(length/1.24);
    for(let i=0;i<=n;i++){
      const z=length*i/n;
      beam(b,f(x,surface(z)+.88,z),f(x,toe(c,a,x,z)-.027,z),.044,.046,zinc);
    }
  }
  if(long)c.detail.add(f(0,h,0),d=>{
    for(let z=.04;z<length;z+=.089)
      beam(d,f(-half,surface(z)+.009,z),f(half,surface(z)+.009,z),.019,.024,C('#9e8274'));
  });
}
function leaf(c,p,e,h){
  const half=e.width/2,t=h+e.height;
  c.detail.add(p.point(0,h,0),b=>{
    const transom=['soyuz','arch'].includes(e.schoolDoor),high=t-(transom?.39:0);
    if(transom){
      plane(b,p,-half+.034,half-.034,high,t-.033,.096,C('#667780'));
      block(b,p,-.029,.029,high,t,.102,.127,zinc);
      block(b,p,-half,half,high-.057,high,.083,.14,iron);
    }
    const seam=e.width>1.45?0:-.176;
    block(b,p,seam-.012,seam+.012,h,high,.079,.102,dark);
    for(const y of [.94,1.141])beam(b,p.point(seam+.117,h+y,.102),p.point(seam+.117,h+y,.196),.024,.024,zinc);
    beam(b,p.point(seam+.117,h+.94,.196),p.point(seam+.117,h+1.141,.196),.022,.025,zinc);
    for(const z of sides)for(const y of [.16,1.012,1.87])block(b,p,z*half-.026,z*half+.026,h+y,h+y+.117,.091,.137,iron);
    if(e.schoolDoor){
      const x=-half+.237;
      plane(b,p,x-.128,x+.128,h+1.419,h+1.586,.104,ivory);
      for(let j=0;j<4;j++)plane(b,p,x-.09,x+.096,h+1.474+j*.026,h+1.48+j*.026,.112,iron);
      block(b,p,half+.111,half+.23,h+1.131,h+1.302,.043,.178,iron);
      block(b,p,half+.149,half+.193,h+1.185,h+1.232,.181,.19,yellow);
    }
  });
}

function pushkin(c,p,h){
  const b=c.fixed;
  porch(c,p,h,1,2.13,1.131);
  block(b,p,-9.46,9.327,3.211,3.325,-.061,1.115,C('#864233'));
  block(b,p,-9.446,9.361,3.129,3.278,1.091,1.177,C('#73423b'));
  for(let x=-8.98;x<9.131;x+=2.641)beam(b,p.point(x,2.735,.077),p.point(x,3.153,1.038),.057,.057,iron);
  doorFlag(b,p,.672,3.782);
  plaque(b,p,-1.29,2.43,.146,.732,.531,blue,'СОЮЗ');
  plaque(b,p,-2.056,2.384,.137,.645,.433,night,'ШКОЛА');
  plaque(b,p,1.397,2.313,.115,.574,.584,ivory,'ПУШКИН',dark);
  block(b,p,-.182,.211,2.942,3.04,.068,.33,cream);
  // Разлиновка площадки под козырьком. Три линии оставляют дверь свободной.
  for(const u of [-4.37,0,4.37])for(const d of sides){
    const at=(v,z)=>{
      const r=p.point(v,0,z);
      r[1]=atPoint(c.at,r)+.114;return r;
    };
    beam(b,at(u,3.153),at(u+d*.393,4.111),.068,.026,ivory);
  }
}
function soyuz(c,p,h){
  const b=c.fixed;
  porch(c,p,h,2,3.721,1.154,.356,true);
  for(const d of sides)block(b,p,1.074*d-.089,1.074*d+.089,h,3.416,-.024,.186,C('#b5d7c9'));
  for(let j=0;j<4;j++){
    const half=1.137+.123*j,step=3.024+j*.103;
    block(b,p,-half,half,step,step+.108,-.015,.33+.079*j,cream);
  }
  block(b,p,-1.609,1.609,3.453,3.519,0,.799,iron);
  plaque(b,p,0,3.126,.574,2.611,.276,C('#a74f50'),'ДОБРО ПОЖАЛОВАТЬ',cream);
  plaque(b,p,1.456,2.292,.124,.636,.444,blue,'СОЮЗ');
  plaque(b,p,-1.89,3.023,.123,.813,.384,C('#e1c568'),'ВНИМАНИЕ',iron);
  doorFlag(b,p,1.527,2.804);
}
function columns(c,p,h){
  const b=c.fixed;
  const {foot}=porch(c,p,h,6,4.019,3.287,.367,true,.265,C('#9e9587'));
  for(const d of sides){
    const x=d*3.518;
    block(b,p,x-.128,x+.128,-.174,h+.361,.006,foot,C('#d5bdaf'));
    for(const z of [1.038,5.066]){
      post(b,p,x,z,-.195,4.568,.163,ivory);
      post(b,p,x,z,4.272,4.559,.225,C('#dad3c7'));
      blockRing(c,p,x-.167,x+.167,z-.157,z+.157);
    }
    block(b,p,x-.201,x+.201,4.343,4.682,-.014,5.291,C('#d3cec1'));
    block(b,p,1.446*d-.228,1.446*d+.228,h,4.47,.026,1.371,C('#d4a78b'));
    for(const y of [1.689,2.74,3.826])block(b,p,1.446*d-.237,1.446*d+.237,y,y+.018,.673,1.378,C('#bc8a71'));
    for(const z of [.718,2.791,4.791]){
      beam(b,p.point(x,4.442,z),p.point(d*6.013,4.499,z),.224,.177,C('#c9c1af'));
      beam(b,p.point(d*6.23,4.632,z),p.point(d*5.369,4.367,z),.128,.127,ivory);
    }
  }
  block(b,p,-1.711,1.711,3.511,4.568,.011,1.351,C('#dfb487'));
  block(b,p,-6.37,6.37,4.606,4.875,-.165,5.484,C('#d5cbb5'));
  block(b,p,-6.385,6.385,4.806,4.933,.045,5.513,C('#8e8474'));
  plaque(b,p,0,4.747,5.54,6.018,.357,C('#e2d8bd'),'75 СТРАНИЦ В 85-ЛЕТНЕЙ ИСТОРИИ ЧУСОВОГО',C('#a34c41'));
}
function teenager(c,p,h){
  const b=c.fixed;
  porch(c,p,h,1,5.151,1.87,.35,false,0,C('#a6a08d'));
  highRamp(c,p,h,2.5755,.817,1.606,1.117,false);
  const step=boxAt(p,0,9.114),top=toe(c,step,0,.252)+.102;
  const {foot}=porch(c,step,top,5,3.25,2.68,.38,true);
  for(const d of sides){
    const x=d*1.76;
    block(b,step,x-.111,x+.111,-1.431,top+.225,.165,foot+.097,C('#918e87'));
    block(b,step,x-.128,x+.128,top+.208,top+.269,.13,foot+.129,C('#c4bdad'));
    beam(b,step.point(x,top+.977,.756),step.point(x,top+.977,foot-.073),.046,.038,green);
    for(const z of [.755,2.285,foot-.075])beam(b,step.point(x,top+.194,z),step.point(x,top+1.013,z),.051,.051,green);
  }
  for(const d of sides){
    block(b,p,d*1.507-.17,d*1.507+.17,h,3.634,-.02,.209,ivory);
    for(const y of [.581,2.62,2.83,3.401])block(b,p,d*1.508-.191,d*1.508+.191,y,y+.091,-.012,.238,C('#d8cfb3'));
  }
  plaque(b,p,0,2.857,.163,.711,.436,C('#764335'),'ШКОЛА 14');
  plaque(b,p,1.173,3.311,.146,.698,.388,C('#ded193'),'ВНИМАНИЕ',iron);
  wallText(b,(x,y)=>p.point(-x,6.409+y,.139),'ПОДРОСТОК',.0734,red);
  doorFlag(b,p,-1.101,2.98);
}
function dormitory(c,p,h){
  const b=c.fixed;
  porch(c,p,h,4,4.473,2.23,.35,true);
  highRamp(c,p,h,2.2365,1.075,7.973,1.031,true);
  const draw=(u,v)=>p.point(u,3.86-.158*u*u,v);
  for(let j=0;j<12;j++){
    const a=-1.882+j*.314,z=a+.315;
    b.quad(draw(a,.001),draw(z,.001),draw(z,2.597),draw(a,2.597),C('#483f43'));
    beam(b,draw(a,2.568),draw(z,2.568),.094,.075,iron);
    if(!(j%3))beam(b,draw(a,2.582),draw(a,.052),.046,.051,iron);
  }
  beam(b,p.point(-1.889,3.203,2.58),p.point(1.889,3.203,2.58),.067,.067,iron);
  for(const d of sides){
    const x=d*1.713;
    post(b,p,x,2.343,h,3.446,.047,iron);
    beam(b,p.point(x,3.218,2.5),p.point(x,3.218,.081),.064,.071,iron);
    for(let k=0;k<3;k++){
      const a=.53*k*d,z=a+.53*d;
      beam(b,p.point(a,3.2,2.573),draw(z,2.574),.026,.028,zinc);
      beam(b,p.point(a,3.2,2.573),draw(a,2.574),.023,.026,iron);
    }
  }
  for(let z=.39;z<2.185;z+=.399)
    beam(b,p.point(-2.22,h+.005,z),p.point(2.22,h+.005,z),.01,.014,C('#75665a'));
  doorFlag(b,p,.07,4.02);
  plaque(b,p,-1.526,2.701,.169,.625,.532,C('#b87845'),'ИНТЕРНАТ');
}
function lyamino(c,p,h,side){
  const b=c.fixed,paint=side?C('#33799e'):C('#a13c2c');
  const {foot}=porch(c,p,h,3,4.092,2.194,.329,true,0,C('#53504e'));
  if(!side){
    block(b,p,-1.027,1.027,h,h+2.512,.004,.038,ivory);
    plane(b,p,-.786,.786,h+1.814,h+2.221,.114,C('#8d382b'));
    block(b,p,-.806,.806,h+1.781,h+1.824,.091,.153,C('#6a2f2c'));
  }
  for(const d of sides){
    const x=d*2.123;
    block(b,p,x-.137,x+.137,-.17,h,.012,foot,C('#89817c'));
    block(b,p,x-.134,x+.134,h-.012,h+.013,.019,foot,C('#504b48'));
  }
  block(b,p,-1.982,1.982,3.162,3.352,-.128,2.23,ivory);
  block(b,p,-2.031,2.031,3.348,3.459,-.13,2.273,zinc);
  for(const d of sides){
    post(b,p,1.333*d,1.894,h,3.208,.166,paint);
    post(b,p,1.333*d,1.894,3.077,3.199,.24,ivory);
    post(b,p,1.333*d,1.894,h,h+.111,.193,paint);
    blockRing(c,p,1.333*d-.179,1.333*d+.179,1.715,2.072);
  }
  const u=1.822;
  beam(b,p.point(u,3.448,2.189),p.point(u,.532,2.169),.102,.118,zinc);
  beam(b,p.point(u,.532,2.169),p.point(u,.095,2.966),.153,.098,zinc);
  block(b,p,-.256,.251,3.108,3.194,1.063,1.372,cream);
  if(side){
    doorFlag(b,p,-.98,3.669);
    plaque(b,p,-1.322,2.115,.221,.764,.466,blue,'ШКОЛА');
  }
}

// Наружные лестницы на фотографиях внутреннего двора Переездной, 14.
function escape(c,p,h,dir){
  const b=c.fixed,pt=p.point;
  const q=rotSide(p,dir*.891,.906,dir),f=q.point;
  const w=1.343,run=4.84,n=20;
  const low=toe(c,q,0,run)+.028,rise=(h-low)/n;
  const rust=C('#8e4635');
  c.collision.flight?.(p,-.963,.963,1.64,.251,h,0,1);
  c.collision.flight?.(q,-w/2,w/2,run/n,run/n,h,rise,n);
  block(b,p,-.966,.966,h-.184,h,.009,1.64,rust);
  beam(b,pt(-.941,h+1.06,1.57),pt(.933,h+1.06,1.57),.038,.048,rust);
  for(const d of sides){
    const x=d*(w/2-.03);
    beam(b,pt(.819*d,h+.98,1.57),pt(.819*d,toe(c,p,.819*d,1.57)-.139,1.57),.098,.103,rust);
    for(const y of [-.134,.482,1.038])
      beam(b,f(x,h+y,.05),f(x,low+y,run),.052,y>0?.049:.205,rust);
    for(let k=0;k<n;k+=3){
      const z=run*k/n,y=h-k*rise;
      beam(b,f(x,y-.061,z),f(x,y+1.048,z),.034,.038,rust);
    }
  }
  for(let i=0;i<n;i++)block(b,q,-w/2,w/2,h-rise*i-.051,h-rise*i,run*i/n,run*(i+1)/n,rust);
}
function entrances(c,b,model){
  for(const e of b.entries){
    const wall=model.walls[e.edge],p=boxAt(wall,wall.length*e.at);
    const h=toe(c,p,0,.35)+(e.steps?e.steps*.16:e.threshold);
    const half=e.width/2;
    plane(c.fixed,p,-half,half,h,h+e.height,.061,C(e.solid));
    leaf(c,p,e,h);
    switch(e.schoolDoor){
      case 'pushkin':pushkin(c,p,h);break;
      case 'soyuz':soyuz(c,p,h);break;
      case 'columns':columns(c,p,h);break;
      case 'teen':teenager(c,p,h);break;
      case 'arch':dormitory(c,p,h);break;
      case 'lyamino-red':lyamino(c,p,h,false);break;
      case 'lyamino-blue':lyamino(c,p,h,true);break;
      default:
        porch(c,p,h,e.steps||1,e.width+.725,1.042);
        if(b.id!=='school75'){
          block(c.fixed,p,-half-.28,half+.28,h+e.height+.152,h+e.height+.229,-.019,.895,C('#695851'));
          for(const d of sides){
            const x=d*(half+.135);
            beam(c.fixed,p.point(x,h+e.height-.303,.067),p.point(x,h+e.height+.158,.788),.036,.042,iron);
          }
        }
    }
  }
}
function lettering(b,p,u,y,z,text,size,ink){
  const baseline=(s,v)=>p.point(u-s,y+v,z);
  wallText(b,baseline,text,size,ink);
  // Дополнение городского шрифта для надписей «Союз» и «75».
  const extra={'Ю':[18,21,21,29,21,21,18],'7':[31,1,2,2,4,4,4],'8':[14,17,17,14,17,17,14]};
  for(const [j,ch] of Array.from(text).entries()){
    const rows=extra[ch];if(!rows)continue;
    const left=(6*j-(text.length*6-1)/2)*size;
    for(let r=0;r<7;r++)for(let k=0;k<5;k++)if(rows[r]&(16>>k)){
      const x=left+size*k,h=(6-r)*size;
      b.quad(baseline(x,h),baseline(x+size,h),baseline(x+size,h+size),baseline(x,h+size),ink);
    }
  }
}
function gableTitles(b,w){
  const u=w.length*.5;
  plane(b,w,u-.372,u+.372,10.626,11.399,.213,dark);
  for(let k=0;k<6;k++)block(b,w,u-.387,u+.384,10.675+k*.121,10.718+k*.121,.215,.256,C('#6c5c48'));
  block(b,w,u-3.892,u+2.261,3.008,3.158,.02,.432,C('#786f61'));
  for(const d of [-3.73,2.143])beam(b,w.point(u+d,.365,.318),w.point(u+d,3.04,.318),.099,.115,C('#817661'));
  lettering(b,w,u+2.267,4.004,.193,'КВАНТОРИУМ',.085,white);
  lettering(b,w,u-4.764,4.453,.213,'ШКОЛА',.092,white);
  lettering(b,w,u-4.791,3.683,.213,'СОЮЗ',.09,white);
  for(const x of [u-3.131,u+5.405])block(b,w,x-.311,x+.311,4.002,4.648,.076,.194,x<u?red:blue);
}
function schoolWalls(c,b,model){
  const q=c.site.oldCampus,i=q.number,B=c.fixed,h=b.eave;
  const hall=b.id!==c.site.id;
  for(const [k,p]of model.walls.entries()){
    const n=p.length;
    if(n<2.44)continue;
    const w=b.facades[k].windows;
    if(i===21){
      for(let y=.541;y<h-.122;y+=.231)
        plane(B,p,.001,n-.001,y,y+.023,.026,C('#85363b'));
      for(const u of [.063,n-.063])block(B,p,u-.062,u+.062,.387,h,-.025,.085,C('#763334'));
    }
    if(i===18&&!hall){
      block(B,p,-.032,n+.032,h-.365,h-.064,.043,.566,cream);
      const count=Math.round(n/.78);
      for(let j=0;j<count;j++){
        const u=n*(j+.5)/count;
        block(B,p,u-.065,u+.065,h-.487,h-.281,.056,.554,ivory);
      }
      if(k===3)for(let j=0;j<=7;j++){
        const u=.082+(n-.164)*j/7;
        block(B,p,u-.084,u+.084,.492,h-.276,.009,.136,C('#b5dccc'));
        block(B,p,u-.153,u+.153,h-.757,h-.458,.067,.221,ivory);
      }
    }
    if(i===20&&k===4){
      for(const j of [0,3,6,8,11,13,16,19]){
        const u=.172+(n-.344)*j/19;
        block(B,p,u-.164,u+.164,.446,h-.187,-.024,.186,C('#f2efe3'));
        for(const y of [.479,3.369,6.864])block(B,p,u-.24,u+.24,y,y+.143,.066,.25,C('#e3d7c0'));
      }
    }
    if(hall&&i!==18&&n>10.5&&w.length){
      for(let j=1;j<w.length;j++){
        const x=(w[j][0]+w[j-1][0])*n/2;
        block(B,p,x-.144,x+.144,.376,h-.094,.018,.204,C('#baa88a'));
      }
    }
    if(i===19&&!hall&&k===1)gableTitles(B,p);
    if(i===21&&(k===0||k===6))escape(c,boxAt(p,n*.468),3.636,k===0?-1:1);
    if(n>8.112){
      for(let j=0;j<Math.ceil(n/24);j++){
        const x=n*(j+.031)/Math.ceil(n/24);
        const xx=w.some(([u,,width])=>Math.abs(u*n-x)<width/2+.082)?n-.253:x;
        if(Math.abs(xx-.5*n)<1.01)continue;
        beam(B,p.point(xx,.434,.242),p.point(xx,h-.178,.242),.107,.12,zinc);
        beam(B,p.point(xx,.445,.242),p.point(xx,.265,.51),.103,.119,zinc);
        for(let y=.669;y<h-.438;y+=2.864)block(B,p,xx-.102,xx+.102,y,y+.052,.09,.318,iron);
      }
    }
    c.detail.add(p.point(n/2,1),near=>{
      for(const [q,y,width,height,kind]of w){
        if(kind==='door')continue;
        const u=q*n,a=u-width/2,r=u+width/2;
        block(near,p,a-.101,r+.101,y-.078,y-.031,.057,.182,zinc);
        if(kind==='triple'){
          const bar=y+height*.708;
          block(near,p,a,r,bar-.018,bar+.031,.086,.124,i===19&&y>7?C('#604d39'):ivory);
          if(i===19&&y>7)for(const x of [a-.027,a+width*.333,a+width*.666,r+.027])
            block(near,p,x-.043,x+.043,y-.045,y+height+.074,.103,.132,C('#5a4535'));
        }
      }
      if((i===17||i===19||i===23)&&!hall&&n>9){
        const count=Math.floor(n/.694);
        for(let j=0;j<count;j++){
          const u=n*(j+.517)/count;
          block(near,p,u-.103,u+.103,h-.376,h-.169,.038,.167,i===17?ivory:C('#977d64'));
        }
      }
    });
  }
}


// Координаты от центра участка. Вдоль ограды и разметки используем
// действующую отметку грунта, чтобы основания не повисали над откосом.
function area(c,x,z,angle=0){
  const s=c.site.oldCampus,p=frame(s.origin,s.angle+90,0);
  const f=frame(xz(p(x,z,0)),s.angle+90+angle,0);
  function ground(u,v,h=0){
    const pt=f(u,v,0);
    pt[1]=atPoint(c.at,pt)+h;
    return pt;
  }
  return ground;
}
function solidEdge(c,a,b,w=.093){
  const x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z);
  if(len<.015)return;
  const u=z/len*w/2,v=-x/len*w/2;
  c.collision.insert([[[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]]]);
}
function pier(c,p,x,h,color,wide){
  const b=c.fixed,r=wide?.261:.196;
  const stem=(y,v,w,tone)=>beam(b,p(x-r,0,y),p(x+r,0,y),w,v,tone);
  stem(h/2-.073,h+.195,r*2,color);
  stem(h+.061,.112,r*2+.099,zinc);
  stem(.087,.176,r*2+.088,granite);
  solidEdge(c,xz(p(x-r,0)),xz(p(x+r,0)),r*2);
}
function gate(c,[x,z,angle,w,h,kind]){
  const p=area(c,x,z,angle),b=c.fixed;
  const paint=kind==='red'?C('#b06a4d'):kind==='post'?C('#d0b790'):cream;
  const grille=['white','green'].includes(kind)?green:kind==='diag'?ivory:iron;
  for(const s of sides){
    const edge=s*w/2,len=Math.min(2.91,w/2-.091);
    if(kind==='red'||kind==='white'||kind==='post')pier(c,p,edge,h,paint,true);
    else beam(b,p(edge,0,-.17),p(edge,0,h+.097),.154,.151,grille);
    const direction=(kind==='post'||kind==='green'||kind==='red')?-1:kind==='oval'||x>0?1:-1;
    const q=(u,y)=>p(edge-s*.362*u,direction*u*.932,y);
    for(const y of [.171,h-.072])beam(b,q(0,y),q(len,y),.066,.058,grille);
    beam(b,q(len,.171),q(len,h-.072),.068,.071,grille);
    beam(b,q(0,.192),q(len,h-.085),.042,.042,grille);
    for(let j=.153;j<len-.036;j+=.163)beam(b,q(j,.191),q(j,h-.084),.021,.022,grille);
    solidEdge(c,xz(q(.026,0)),xz(q(len,0)));
  }
}
function loops(c,points){
  const b=c.fixed;
  for(let k=1;k<points.length;k++){
    const [x,z]=points[k-1],[u,v]=points[k],len=Math.hypot(x-u,z-v);
    const q=frame([x,z],Math.atan2(u-x,z-v)*180/pi,0);
    const at=(s,h)=>{
      const p=q(s,0,0);p[1]=c.at(p[0],p[2])+h;return p;
    };
    const spans=Math.ceil(len/2.579);
    for(let j=0;j<spans;j++){
      const a=len*j/spans,bx=len*(j+1)/spans;
      beam(b,at(a,.109),at(bx,.109),.317,.336,granite);
      for(const y of [.314,.898,1.27])beam(b,at(a,y),at(bx,y),.045,.049,zinc);
      beam(b,at(a,.021),at(a,1.373),.111,.119,zinc);
      c.detail.add(at(a,.627),near=>{
        const n=5,span=(bx-a)/n;
        const arc=(k,t,y,r)=>at(a+(k+.5+.5*Math.cos(t))*span,y+r*Math.sin(t));
        for(let k=0;k<n;k++)for(let t=0;t<12;t++){
          const t0=t*pi/6,t1=(t+1)*pi/6;
          beam(near,arc(k,t0,.604,.279),arc(k,t1,.604,.279),.021,.021,zinc);
          beam(near,arc(k,t0,1.084,.158),arc(k,t1,1.084,.158),.018,.017,zinc);
        }
      });
    }
    beam(b,at(len,.021),at(len,1.37),.106,.115,zinc);
  }
}
function perimeter(c){
  const meta=c.site.oldCampus;
  for(const line of [...c.site.fences,...(meta.decorative??[])]){
    for(let j=1;j<line.points.length;j++)solidEdge(c,line.points[j-1],line.points[j]);
  }
  for(const {points}of meta.decorative??[])loops(c,points);
  for(const g of meta.gates)gate(c,g);
  for(const [x,z,h]of meta.pillars??[]){
    const red=meta.number===21;
    pier(c,area(c,x,z),0,h,red?C('#ad6749'):meta.number===19?C('#c9b28d'):ivory,red);
  }
}

function preschoolYard(c){
  // Рёбра и кольца старого игрового снаряда у интерната, видны на фото
  // «Территория 1» и «Территория 2». Высота и длина пролёта оценочные.
  const b=c.fixed,p=area(c,30.8,13.57,90);
  const ink=[C('#247258'),C('#305c96'),C('#b33a40')];
  for(const d of sides){
    for(const x of [-1.46,1.46]){
      beam(b,p(x,d*.66,-.2),p(x,d*.66,1.89),.063,.063,ink[0]);
      for(let j=1;j<7;j++)beam(b,p(x,-.63,j*.243),p(x,.63,j*.243),.042,.044,ink[1]);
    }
    beam(b,p(-1.47,d*.657,1.47),p(1.47,d*.657,1.47),.048,.049,ink[0]);
  }
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.409;
    const r=k=>p(x,.593*Math.cos(k*pi/8),1.56+.593*Math.sin(k*pi/8));
    for(let k=0;k<16;k++)beam(b,r(k),r(k+1),.029,.03,ink[j%2]);
  }
  for(const s of sides){
    const at=(u,v,h)=>p(s*5.027+u,v,h);
    beam(b,at(0,0,-.136),at(0,0,2.753),.078,.076,ink[1]);
    beam(b,at(0,0,2.69),at(.583,0,2.69),.074,.068,ink[1]);
    const rim=t=>at(.823+.244*Math.cos(t),.244*Math.sin(t),2.681);
    for(let j=0;j<12;j++)beam(b,rim(j*pi/6),rim((j+1)*pi/6),.043,.043,ink[2]);
  }
  for(let j=0;j<2;j++){
    const x=6.2+j*.657;
    b.face(p(x,-.883,.19),p(x,.883,.19),p(x,0,1.321),ink[2]);
    if(!j)for(let d of sides)b.quad(p(x,.883*d,.19),p(x+.659,.883*d,.19),p(x+.659,0,1.321),p(x,0,1.321),red);
  }
}
function schoolFrontage(c){
  const {number}=c.site.oldCampus,b=c.fixed;
  if(number===19){
    // Светлая тумба со знаком у торца, по кадрам 2013 и 2025 годов.
    const p=area(c,-.849,-51.102);
    const box=(r,y,h,col)=>beam(b,p(-r,0,y),p(r,0,y),2*r,h,col);
    box(.966,.134,.227,granite);box(.644,.309,.24,cream);
    beam(b,p(0,0,.222),p(0,0,4.069),.441,.441,ivory);
    box(.794,4.609,1.471,ivory);
    for(const d of sides){
      const [x,y,z]=p(0,d*.825,4.627);
      const a=p(.326,d*.825,4.627);
      const q=t=>[x+(a[0]-x)*Math.cos(t),y+.332*Math.sin(t),z+(a[2]-z)*Math.cos(t)];
      for(let j=0;j<16;j++)b.face([x,y,z],q(j*pi/8),q((j+1)*pi/8),red);
    }
    solidEdge(c,xz(p(-.724,0)),xz(p(.724,0)),1.445);
  }
  if(number===21)preschoolYard(c);
  if(number!==23)return;
  const p=area(c,-19.751,.22),base=p(0,0,.115);
  const box=(r,d,y,h,tone)=>beam(b,p(-r,0,y),p(r,0,y),d,h,tone);
  box(1.256,2.293,.227,.223,C('#878284'));
  box(.997,1.851,.403,.164,C('#ad8779'));
  box(.61,1.098,1.425,1.954,C('#995645'));
  box(.72,1.294,2.39,.108,C('#875143'));
  // Силуэт бюста на постаменте из вида от стадиона.
  const bronze=C('#4b4840'),patina=C('#5b5549'),coat=C('#3c403c');
  const ex=p(1,0),ez=p(0,1);
  const pt=(x,z,y)=>[base[0]+(ex[0]-base[0])*x+(ez[0]-base[0])*z,base[1]+y,
                     base[2]+(ex[2]-base[2])*x+(ez[2]-base[2])*z];
  const band=([h,a,d,u=0],j)=>pt(u+a*Math.cos(j*pi/8),d*Math.sin(j*pi/8),h);
  const form=(tone,...rings)=>{
    for(let k=1;k<rings.length;k++)for(let j=0;j<16;j++)
      b.quad(band(rings[k-1],j),band(rings[k-1],j+1),band(rings[k],j+1),band(rings[k],j),tone);
  };
  form(coat,[2.287,.284,.418],[2.481,.332,.531],[2.606,.32,.523],[2.702,.293,.377],[2.797,.192,.214]);
  form(bronze,[2.735,.157,.179,.014],[2.863,.14,.152,.027],[2.888,.172,.131,-.032],
    [2.986,.222,.181,-.029],[3.148,.222,.195,-.012],[3.248,.211,.189,-.018]);
  form(coat,[3.182,.245,.214,-.01],[3.239,.246,.221,-.01],[3.285,.291,.243,-.048],
    [3.341,.268,.221,-.049],[3.359,.068,.067,-.038],[3.362,.002,.002]);
  for(const d of sides){
    b.face(pt(-.241,0,3.154),pt(-.225,d*.066,3.016),pt(-.306,0,3.015),bronze);
    b.face(pt(-.372,0,3.156),pt(-.118,.202*d,3.223),pt(-.171,0,3.235),coat);
    b.face(pt(-.185,0,2.575),pt(-.297,.267*d,2.718),pt(-.166,.156*d,2.799),patina);
  }
  for(const y of [1.435,1.521,1.61])
    beam(b,pt(-.687,-.184,y),pt(-.687,.184,y),.014,.017,C('#b89567'));
  beam(b,p(-.655,-.297,1.539),p(-.655,.297,1.539),.051,.656,C('#694235'));
  solidEdge(c,xz(p(-.973,0)),xz(p(.973,0)),1.942);
  // В кадре со стадиона видны три поперечных ряда низкого кустарника.
  const hedge=area(c,0,0),leaves=[C('#933d38'),C('#803e35'),C('#a64231'),C('#8b372d')];
  function shrub(x,z,j){
    const [X,Y,Z]=hedge(x,z);
    const cap=Y+.715+.132*Math.sin(j*1.725);
    const leaf=leaves[j%4],edge=leaves[(j+1)%4];
    const top=[X+.145*Math.cos(j),cap+.047,Z+.16*Math.sin(j)];
    const low=[],mid=[],upper=[];
    for(let k=0;k<6;k++){
      const a=k*pi/3+.714*j,dx=Math.sin(a),dz=Math.cos(a);
      low.push([X+.216*dx,Y-.011,Z+.221*dz]);
      upper.push([X+.293*dx,cap+.084*Math.sin(3*k+j),Z+.288*dz]);
      mid.push([X+(.42+.037*Math.sin(j))*dx,cap-.334+.118*Math.sin(2*k+j),Z+.433*dz]);
    }
    for(let k=0;k<6;k++){
      const i=(k+1)%6;
      b.quad(low[k],low[i],mid[i],mid[k],leaf);
      b.quad(mid[k],mid[i],upper[i],upper[k],k%3?leaf:edge);
      b.face(upper[k],upper[i],top,k%2?edge:leaf);
    }
  }
  for(const d of sides){
    for(let i=0;i<24;i++){
      const z=d*(2.876+i*.373);
      if(Math.abs(Math.abs(z)-8.69)>.32)shrub(-20.026+.094*Math.cos(i),z,i*3);
    }
    for(const v of [8.69,19.23]){
      const z=d*v;
      for(let i=0;i<39;i++){
        const u=-30.73+i*.426;
        shrub(u,z+.137*Math.sin(i*3),i);
      }
    }
  }
}


function strip(c,p,path,width,h,paint){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z);
    if(len<.006)continue;
    const dx=(v-z)*width/(2*len),dz=(x-u)*width/(2*len);
    const point=(j,d)=>p(x+(u-x)*j+dx*d,z+(v-z)*j+dz*d,h);
    const n=Math.ceil(len/3.1);
    for(let j=0;j<n;j++)c.paving.quad(point(j/n,1),point(j/n,-1),point((j+1)/n,-1),point((j+1)/n,1),paint);
  }
}
const arc=(x,z,r,from=-pi,to=pi,count=36)=>Array.from({length:count+1},(_,i)=>{
  const a=from+(to-from)*i/count;
  return [x+r*Math.cos(a),z+r*Math.sin(a)];
});
function terrainBox(c,p,left,right,near,far,colour,h=.118){
  const ring=[[left,near],[right,near],[right,far],[left,far]].map(([x,z])=>xz(p(x,z)));
  drapePolygon(c.paving,c.at,ring,colour,h,6.032);
}
function basket(c,p,x,d){
  const b=c.fixed,at=(a,z,h)=>p(x+a*d,z,h);
  beam(b,at(.74,0,.024),at(.74,0,3.388),.097,.097,green);
  beam(b,at(.74,0,3.381),at(-.928,0,3.381),.112,.105,green);
  beam(b,at(.74,0,2.64),at(-.522,0,3.376),.068,.069,green);
  beam(b,at(-.914,-.899,3.538),at(-.914,.899,3.538),.061,1.05,ivory);
  for(const a of sides){
    beam(b,at(-.965,.304*a,3.196),at(-.965,.304*a,3.613),.03,.029,red);
    const h=3.403+a*.218;
    beam(b,at(-.965,-.304,h),at(-.965,.304,h),.039,.029,red);
  }
  const rim=k=>at(-1.305+.227*Math.sin(k*pi/9),.227*Math.cos(k*pi/9),3.176);
  for(let j=0;j<18;j++)beam(b,rim(j),rim(j+1),.035,.033,red);
  beam(b,at(-.961,0,3.176),at(-1.106,0,3.176),.105,.054,red);
}
function net(c,p,x,d,big){
  const b=c.fixed,width=big?4.961:3.321,h=big?2.145:2.089;
  const reach=big?1.669:1.19;
  const at=(s,v,y)=>p(x+d*s,v,y);
  for(const dir of sides){
    const z=dir*width/2;
    beam(b,at(0,z,.09),at(0,z,h),.104,.104,ivory);
    beam(b,at(0,z,h),at(reach,z,.16),.051,.05,zinc);
    beam(b,at(0,z,.161),at(reach,z,.161),.051,.054,zinc);
  }
  beam(b,at(0,-width/2,h),at(0,width/2,h),.107,.107,ivory);
  beam(b,at(reach,-width/2,.16),at(reach,width/2,.16),.047,.047,zinc);
  c.detail.add(at(0,0,.4),near=>{
    for(let i=1;i<11;i++){
      const q=i/11,t=reach*q,y=h-(h-.15)*q;
      near.quad(at(t,-width/2,y),at(t,width/2,y),at(t+.009,width/2,y-.013),at(t+.009,-width/2,y-.013),ivory);
    }
    for(let z=.145-width/2;z<width/2;z+=.175)
      near.quad(at(0,z,h),at(0,z+.012,h),at(reach,z+.012,.16),at(reach,z,.16),ivory);
  });
}
function meshPanel(c,p,a,b,h,close=false){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/2.743);
  const frame=(s,y)=>p(a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,y);
  const post=(u)=>beam(c.fixed,frame(u,-.069),frame(u,h+.136),.072,.074,green);
  post(0);
  for(let i=0;i<n;i++){
    const start=i/n,end=(i+1)/n;
    post(end);
    for(const y of [.218,h])beam(c.fixed,frame(start,y),frame(end,y),.061,.045,green);
  }
  c.detail.add(frame(.5,1.5),b=>{
    const count=n*13;
    for(let j=1;j<count;j++){
      const t=j/count,k=.066/count;
      if(j%13===0)continue;
      b.quad(frame(t,.197),frame(t+k,.197),frame(t+k,h),frame(t,h),green);
    }
    for(let z=.424;z<h-.049;z+=.238)b.quad(frame(0,z),frame(1,z),frame(1,z+.013),frame(0,z+.013),green);
  });
  if(close)solidEdge(c,xz(frame(0,0)),xz(frame(1,0)));
}
function runningTrack(c,soccer){
  const redRubber=C('#a25d5a'),line=C('#efdfc4');
  const oval=r=>[...arc(22.54,0,r,-pi/2,pi/2,30),...arc(-22.54,0,r,pi/2,1.5*pi,30),[22.54,-r]];
  const p=soccer;
  const inner=oval(18.318);
  drapePolygon(c.paving,c.at,inner.slice(0,-1).map(([x,z])=>xz(p(x,z))),C('#4d755e'),.111,7.64);
  strip(c,p,oval(20.138),3.699,.127,redRubber);
  for(let j=0;j<=3;j++)strip(c,p,oval(18.34+1.202*j),.083,.149,line);
  const straight=area(c,-52.73,-25.3,80.15);
  terrainBox(c,straight,-63.2,63.2,-2.412,2.412,redRubber,.137);
  for(let i=-2;i<=2;i++)strip(c,straight,[[-63.2,i*1.185],[63.2,i*1.185]],.072,.163,line);
  for(const y of [-61.4,-58.43,40.67,46.63,60.12])
    strip(c,straight,[[y,-2.389],[y,2.389]],.066,.164,line);
  // Светопрозрачный забор между дорожкой и школьным проездом.
  const side=area(c,-48.4,-24.1,80.15);
  for(const [from,to]of [[-59,-26],[-23,-5],[-2,18],[21,59]])meshPanel(c,side,[from,0],[to,0],2.7,true);
}
function exercise(c,p,w){
  const b=c.fixed;
  for(const d of sides){
    for(let j=-2;j<=2;j++){
      const x=j*3.58,v=1.956*d,top=1.482+(j+2)*.231;
      for(const s of sides)beam(b,p(x+s*.778,v,.062),p(x+s*.778,v,top),.081,.079,green);
      if(j===-1||j===2)for(let k=.321;k<top;k+=.325)
        beam(b,p(x-.761,v,k),p(x+.761,v,k),.045,.047,ivory);
      beam(b,p(x-.797,v,top),p(x+.797,v,top),.051,.051,red);
    }
  }
  for(const d of sides){
    for(let j=-2;j<=2;j++){
      const x=4.51*j;
      beam(b,p(x,d*w/2,.04),p(x,d*w/2,2.974),.086,.091,green);
    }
  }
}
function sports(c,[kind,x,z,l,w,yaw,tone]){
  const p=area(c,x,z,yaw);
  const big=kind==='stadium',paint=C(tone),L=l/2,W=w/2;
  if(big)runningTrack(c,p);
  terrainBox(c,p,-L,L,-W,W,paint,big?.122:.117);
  if(kind==='workout'){exercise(c,p,w);return;}
  const a=big?L-.11:L-1.539,b=big?W-.111:W-1.167;
  const mark=(path,colour=ivory,width=.093)=>strip(c,p,path,width,.156,colour);
  mark([[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]]);
  mark([[0,-b],[0,b]]);
  mark(arc(0,0,big?5.543:2.37));
  for(const d of sides){
    if(kind==='basket'){
      const end=d*(a-4.982);
      mark([[d*a,-2.216],[end,-2.216],[end,2.216],[d*a,2.216]]);
      mark(arc(end,0,1.781));
      mark(arc(d*(a-.94),0,6.061,d===1?pi/2:-pi/2,d===1?1.5*pi:pi/2,27));
      basket(c,p,d*a,d);
    }else{
      const lo=big?8.615:5.218,boxEnd=d*(a-(big?8.31:5.16));
      mark([[d*a,-lo],[boxEnd,-lo],[boxEnd,lo],[d*a,lo]]);
      if(big)mark([[a*d,-4.254],[d*(a-2.79),-4.254],[d*(a-2.79),4.254],[a*d,4.254]]);
      net(c,p,a*d,d,big);
    }
    if(!big){
      meshPanel(c,p,[d*L,-W],[d*L,W],3.16,true);
      const k=d*W;
      meshPanel(c,p,[-L,k],[-1.587,k],2.353,true);
      meshPanel(c,p,[1.587,k],[L,k],2.353,true);
    }
  }
}
export function oldSchools({site,fixed,paving,detail,at,ground,models,collision,polygon}){
  if(!site.oldCampus)return;
  const c={site,fixed,paving,detail,at,collision};
  for(const [k,b]of site.buildings.entries()){
    entrances(c,b,models[k]);
    schoolWalls(c,b,models[k]);
  }
  perimeter(c);
  for(const f of site.oldCampus.fields)sports(c,f);
  schoolFrontage(c);
}

