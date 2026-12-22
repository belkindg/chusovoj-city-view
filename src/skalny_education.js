// Скальный, улица Гагарина. Два участка в своих осях от северо-западных
// углов. Геометрия фасадов по паспортам 24959 и 24964, кровли и дворы по
// мозаикам Esri и Google. Цветники, инвентарь групп и отметки оценены.
import { block, concreteFinish, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { frames, paint, surface, tone, xz, clamp } from './newtown_forms.js';
import { newtownMaterial, newtownPane } from './newtown_faces.js';
import { playStructure, sandpit, veranda } from './education_play.js';
import town from './skalny_town.json';

const pi=Math.PI, sides=[-1,1];
const trim=paint('#eeeae0'),clay=paint('#9b6046'),steel=paint('#555e5d'),coal=paint('#383c3c');
const zinc=paint('#a6a7a2'),stone=paint('#b7b3a9'),dark=paint('#696660'),white=paint('#f2eddc');
const blue=paint('#4788b5'),yellow=paint('#e2b744'),red=paint('#b6423b'),green=paint('#46815c');
const cream=paint('#e4dcc2'),pine=paint('#55734b'),soil=paint('#624f3f'),track=paint('#ad805b');
const darkBlue=paint('#294564'),planks=paint('#a06c49'),grey=paint('#85857c'),asphalt=paint('#807e74');
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));

function parcel(id,Y){
  const spec=town.buildings.find(b=>b.id===id);
  const [[x,z],[u,v]]=spec.corners,L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L;
  return {spec,Y,course:Math.atan2(dx,-dz)*180/pi,
    pos:(s,t)=>[x+s*dx-t*dz,z+s*dz+t*dx],
    local:(a,b)=>[(a-x)*dx+(b-z)*dz,(b-z)*dx-(a-x)*dz],
    pos3:(s,t,h=0)=>[x+s*dx-t*dz,Y+h,z+s*dz+t*dx]};
}
const school=parcel('school',205.44),nursery=parcel('nursery',218.34);
const courtLevel=201.32;
const courtZ=79.7,arcL=6.4,arcR=40.55;
const stadiumR=(u,v)=>Math.hypot(u-clamp(u,arcL,arcR),v-courtZ);
function terrace(lot,bounds,shape){
  return {bounds,gradeGround(x,z,y){
    const [u,v]=lot.local(x,z),value=shape(u,v,y);
    if(!value)return;
    const [weight,height]=value;
    if(weight>0)return {weight,y:y+(height-y)*weight,distance:-1.4};
  }};
}

export function skalnyEducationGrades(){
  return [
    terrace(school,[8919,-8218,9040,-8059],(u,v)=>{
      // Подошва школы на верхней полке, овальное кольцо и поле на нижней.
      // Склон между ними остаётся под рядами берёз и подходом от школы.
      const radius=stadiumR(u,v);
      if(radius<26){
        const d=Math.max(0,radius-17.45);
        return [smooth(1-d/8.55),courtLevel-.014*d];
      }
      const fade=Math.min((u+18)/9,(70-u)/9,(v+23.1)/15,(45-v)/12.8);
      if(fade>0)return [smooth(fade),school.Y+.056*Math.max(-v-2,0)-.027*Math.max(v-29,0)];
    }),
    terrace(nursery,[8926,-8458,9011,-8380],(u,v,y)=>{
      const w=smooth(Math.min((u+11.6)/7.4,(54-u)/8,(v+9)/6.4,(50-v)/22));
      if(w===0)return;
      // За отмосткой начинается откос, посередине лестница к площадкам.
      const lip=smooth((v-17.12)/3.08);
      const lower=nursery.Y-1.144-.013*Math.max(0,v-20)+.023*clamp(u-18,-12,17);
      const yard=clamp(y,lower-.27,lower+.24);
      const rise=lower+(yard-lower)*smooth((v-22)/8);
      return [w,nursery.Y+(rise-nursery.Y)*lip];
    })
  ];
}

// Дорожки поперёк склонов состоят из полос, опирающихся на тот же рельеф,
// по которому движется посетитель. Координаты по длине и поперёк участка.
function paths(c,a,b,w,col=asphalt,h=.1,edge=null,step=1.26){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,n=Math.hypot(dx,dz);
  const rows=Math.ceil(n/step),cols=Math.ceil(w/step);
  function point(i,j,add){
    const s=x+dx*i/rows-dz*j/n,t=z+dz*i/rows+dx*j/n;
    return c.g(s,t,h+add);
  }
  for(let i=0;i<rows;i++){
    for(let j=0;j<cols;j++){
      const l=w*(j/cols-.5),r=l+w/cols;
      c.b.quad(point(i,l,0),point(i,r,0),point(i+1,r,0),point(i+1,l,0),col);
    }
    if(edge)for(const side of sides){
      const q=side*w/2;
      beam(c.b,point(i,q,.016),point(i+1,q,.016),.113,.084,edge);
    }
  }
}
function path(c,pts,w,col,h,edge=null,step){
  for(let i=1;i<pts.length;i++)paths(c,pts[i-1],pts[i],w,col,h,edge,step);
}
function zone(c,s,t,r,d,col,h=.099,step){
  paths(c,[s,(t+d)/2],[r,(t+d)/2],d-t,col,h,null,step);
}
function ring(c,a,b,w=.16){
  const u=b[0]-a[0],v=b[1]-a[1],q=.5*w/Math.hypot(u,v);
  c.collision.insert([[1,-1].map(s=>c.pos(a[0]+v*q*s,a[1]-u*q*s))
    .concat([-1,1].map(s=>c.pos(b[0]+v*q*s,b[1]-u*q*s)))]);
}
function fence(c,pts,H,paint,gate=false,barrier=true){
  for(let k=1;k<pts.length;k++){
    const a=pts[k-1],b=pts[k],u=b[0]-a[0],v=b[1]-a[1];
    const L=Math.hypot(u,v),n=Math.max(1,Math.round(L/2.45)),P=(j,y)=>c.g(a[0]+u*j,b[1]-v*(1-j),y);
    if(barrier)ring(c,a,b,.094);
    for(let i=0;i<=n;i++){
      const t=i/n,r=(i-1)/n;
      beam(c.b,P(t,-.22),P(t,H+.076),.083,.083,paint);
      if(i===0)continue;
      for(const h of [.193,H-.007])beam(c.b,P(r,h),P(t,h),.051,.051,paint);
      if(gate)beam(c.b,P(r,.22),P(t,H-.04),.031,.041,paint);
    }
    c.details.add(P(.5,.5),near=>{
      const m=Math.ceil(L/.164),q=.014/L;
      for(let i=1;i<m;i++){
        const t=i/m;
        near.quad(P(t-q,.194),P(t+q,.194),P(t+q,H),P(t-q,H),paint);
      }
    });
  }
}
function post(c,x,z,h,fill){
  beam(c.b,c.g(x,z,-.23),c.g(x,z,h),.124,.124,fill);
  beam(c.b,c.g(x,z,h-.024),c.g(x,z,h+.046),.176,.176,fill);
}
function lamp(c,x,z,height,d,head=true){
  beam(c.b,c.g(x,z,-.24),c.g(x,z,height),.164,.19,dark);
  beam(c.b,c.g(x,z,-.05),c.g(x,z,1.93),.255,.28,grey);
  if(head){
    const [a,y,e]=c.g(x,z,height),p=(u,h)=>[a+d*u,y+h,e];
    beam(c.b,p(0,-.71),p(.84,-.02),.062,.064,zinc);
    beam(c.b,p(.79,-.05),p(1.43,-.1),.33,.17,steel);
    beam(c.b,p(.87,-.16),p(1.35,-.19),.271,.067,white);
  }
  return c.g(x,z,height-.29);
}
function wire(b,a,e){
  const p=t=>a.map((v,j)=>v+(e[j]-v)*t-(j===1?3*t*(1-t):0));
  for(let i=0;i<10;i++)beam(b,p(i/10),p((i+1)/10),.019,.019,dark);
}
function bench(c,u,v,side=1,finish=planks){
  for(const d of [-.79,.79]){
    for(const w of [-.19,.19])beam(c.b,c.g(u+d,v+w,-.05),c.g(u+d,v+w,.493),.064,.061,steel);
    beam(c.b,c.g(u+d,v+.19*side,.43),c.g(u+d,v+.34*side,.938),.062,.066,steel);
    beam(c.b,c.g(u+d,v-.219,.46),c.g(u+d,v+.219,.46),.066,.069,steel);
  }
  for(const q of [-.165,0,.165])beam(c.b,c.g(u-1.04,v+q,.541),c.g(u+1.04,v+q,.541),.148,.067,finish);
  for(const h of [.72,.872]){
    const q=side*(.221+(h-.72)*.29);
    beam(c.b,c.g(u-1.04,v+q,h),c.g(u+1.04,v+q,h),.05,.119,finish);
  }
}
function lightPanel(c,f,i,j,y,h,cols,seed,preschool=false){
  const l=i,r=j,t=y+h,x=(i+j)*.5;
  plane(c.b,f,l-.079,r+.079,y-.11,t+.08,.032,dark);
  plane(c.b,f,l-.047,r+.047,y-.072,t+.038,.054,trim);
  newtownPane(c.panes,f,l+.039,r-.039,y+.037,t-.048,.072,seed,'hall');
  // Трёхстворчатый блок с цельной верхней фрамугой.
  const trans=t-Math.min(.495,h*.231);
  plane(c.b,f,l,r,trans-.036,trans+.03,.094,trim);
  for(let m=1;m<cols;m++){
    const a=l+(r-l)*m/cols;
    plane(c.b,f,a-.036,a+.033,y,trans,.094,trim);
    if(seed%8===2)plane(c.b,f,a-.033,a+.033,trans,t,.094,trim);
  }
  if(preschool&&seed%7!==0){
    for(const s of sides){
      const u=s<0?l+.04:r-.04,w=.194+(seed%3)*.064;
      const a=paint(['#c5b1ab','#d4c7b6','#b6bdb3','#cab8c0'][seed%4]);
      c.b.quad(f.point(u,y+.05,.081),f.point(u-s*w,y+.05,.081),f.point(u-s*.66*w,trans-.023,.081),f.point(u,trans-.023,.081),a);
    }
  }
  c.details.add(f.point(x,0),n=>{
    for(const u of [l,r])block(n,f,u-.043,u+.044,y-.055,t+.031,.031,.127,trim);
    block(n,f,l-.087,r+.082,y-.104,y-.041,-.01,.232,zinc);
    block(n,f,l-.14,r+.14,t+.047,t+.138,-.01,.093,stone);
    if(cols>1&&seed%5!==1){
      const u=r-(r-l)/cols;
      block(n,f,u-.015,u+.015,y+.724,y+.865,.105,.158,dark);
    }
  });
}
function downpipe(c,f,u,h){
  c.details.add(f.point(u,0),n=>{
    const p=f.point;
    beam(n,p(u,.225,.353),p(u,.401,.162),.109,.115,zinc);
    beam(n,p(u,.391,.162),p(u,h-.225,.16),.109,.116,zinc);
    beam(n,p(u,h-.239,.162),p(u,h,.381),.109,.115,zinc);
    for(let y=.614;y<h-.6;y+=1.66)beam(n,p(u,y,.04),p(u,y,.29),.133,.049,steel);
  });
}
function metalDoor(c,f,u,y,w,h,fill,label=''){
  const b=c.b,l=u-w/2,r=u+w/2,t=y+h;
  block(b,f,l-.101,r+.101,y-.045,t+.114,-.041,.077,steel);
  plane(b,f,l,r,y,t,.09,fill);
  if(w>1.2)plane(b,f,u-.013,u+.017,y+.013,t-.013,.097,coal);
  if(label){
    block(b,f,u-.433,u+.433,t-.539,t-.143,.086,.113,paint('#793a30'));
    renderSign(c.group,f,u,t-.326,.127,label,.806,.289,'#78302c','#e7cb86','street');
  }
  c.details.add(f.point(u,0),n=>{
    const x=w>1.2?u+.104:l+.137;
    for(const z of [.804,1.055])beam(n,f.point(x,y+z,.092),f.point(x,y+z,.179),.039,.041,dark);
    beam(n,f.point(x,y+.786,.173),f.point(x,y+1.073,.173),.04,.035,coal);
    for(const q of [y+.276,t-.315])block(n,f,r-.032,r+.04,q,q+.108,.085,.118,steel);
    if(label)for(let i=0;i<3;i++)plane(n,f,u-.441+i*.15,u-.325+i*.15,t-.813,t-.622,.13,i===1?yellow:trim);
  });
}
function flight(c,f,l,r,landing,count,high,run=.309,finish=stone){
  const end=landing+(count-1)*run;
  const foot=c.at(...xz(f.point((l+r)/2,0,end)))-c.Y+.114;
  const drop=(high-foot)/count;
  for(let i=0;i<count;i++){
    const d=landing+i*run,h=high-i*drop;
    block(c.b,f,l,r,Math.min(high-.18,foot-.38),h,i?d-run:-.024,d,finish);
    plane(c.b,f,l,r,h-.067,h,d+.004,dark);
    block(c.b,f,l+.028,r-.03,h-.03,h+.006,d-.056,d+.01,zinc);
  }
  c.collision.flight(f,l,r,landing,run,high,drop,count);
  return {drop,end,foot};
}
function stripedRail(c,f,u,y,landing,end,foot){
  const p=f.point,top=y+.918,start=landing-.111,stop=end-.093;
  beam(c.b,p(u,top,.04),p(u,top,start),.061,.057,red);
  beam(c.b,p(u,top,start),p(u,foot+1.073,stop),.06,.056,red);
  for(const h of [.149,.713]){
    beam(c.b,p(u,y+h,.035),p(u,y+h,start),.04,.04,yellow);
    beam(c.b,p(u,y+h,start),p(u,foot+h+.153,stop),.041,.04,yellow);
  }
  for(const z of [.04,landing*.49,start,stop]){
    const base=z<stop?y:foot+.14;
    beam(c.b,p(u,base-.051,z),p(u,base+.92,z),.045,.045,red);
  }
  const n=Math.floor(stop/.147);
  for(let i=1;i<n;i++){
    const z=stop*i/n,h=y+(foot+.15-y)*clamp((z-start)/(stop-start),0,1);
    beam(c.b,p(u,h+.111,z),p(u,h+.899,z),.022,.02,i%2?green:yellow);
  }
}

// Скаты с вальмами. Отдельно читаются ендова и короткая вальма Г-образной
// крыши школы, а также два слуховых окна над торцами детского сада.
function hip(c,profile,wallY,peakY,finish,dormers=false){
  const [x0,x1,z0,z1]=profile,y=wallY,m=(z0+z1)*.5;
  const p=c.pos3,a=p(x0,z0,y),b=p(x1,z0,y),r=p(x1,z1,y),l=p(x0,z1,y);
  const A=p(x0+(z1-z0)*.45,m,peakY),B=p(x1-(z1-z0)*.45,m,peakY);
  c.b.quad(a,b,B,A,finish);
  c.b.quad(r,l,A,B,tone(finish,1.095));
  c.b.face(b,r,B,tone(finish,.91));c.b.face(l,a,A,tone(finish,.97));
  beam(c.b,A,B,.184,.172,tone(finish,1.3));
  for(const [u,v]of [[a,A],[b,B],[r,B],[l,A]])beam(c.b,u,v,.096,.085,zinc);
  for(const [u,v]of [[a,b],[b,r],[r,l],[l,a]])beam(c.b,u,v,.145,.162,tone(finish,.62));
  c.details.add(A,n=>{
    for(const d of [z0,z1]){
      for(let i=x0+.42;i<x1;i+=.574){
        const e=Math.min(1,(i-x0)/(.45*(z1-z0)),(x1-i)/(.45*(z1-z0)));
        const h=wallY+(peakY-wallY)*e+.016;
        n.quad(p(i,d,y+.017),p(i+.023,d,y+.017),p(i+.023,d+(m-d)*e,h),p(i,d+(m-d)*e,h),tone(finish,.79));
      }
    }
  });
  if(!dormers)return;
  for(const [x,s] of [[x0,1],[x1,-1]]){
    const g=(t,d,h)=>p(x+s*d,m+t,y+h),P=g(0,1.52,1.523),tail=g(0,5.1,1.48);
    c.b.face(g(-.91,1.52,.37),g(.91,1.52,.37),P,steel);
    c.b.face(g(-.57,1.495,.43),g(.57,1.495,.43),g(0,1.49,1.252),coal);
    for(const side of sides){
      c.b.quad(g(.97*side,1.43,.36),g(.97*side,5.07,.37),tail,P,finish);
      beam(c.b,g(.961*side,1.425,.354),g(0,1.425,1.531),.111,.077,zinc);
    }
    for(let j=0;j<4;j++){
      const u=.51-.104*j;
      beam(c.b,g(-u,1.47,.483+.158*j),g(u,1.47,.483+.158*j),.049,.051,dark);
    }
  }
}
function flue(c,x,z,h,fill=dark){
  const p=c.pos3;
  beam(c.b,p(x-.266,z,h-1.054),p(x+.266,z,h-1.054),.426,2.14,fill);
  beam(c.b,p(x-.36,z,h-.045),p(x+.36,z,h-.045),.581,.106,zinc);
  beam(c.b,p(x-.191,z,h+.012),p(x+.191,z,h+.012),.294,.025,dark);
}
function schoolRoof(c){
  const {b,pos3:p}=c;
  const u=10.81,h=12.551,roof=paint('#97817a'),front=paint('#85939a'),darkRoof=tone(roof,.71);
  const NW=p(-7.206,18.979,u),SW=p(-7.202,29.98,u),SE=p(58.917,30.088,u);
  const NE=p(58.934,1.927,u),E=p(46.006,1.966,u),joint=p(46.029,18.166,u);
  const A=p(-1.586,24.41,h),B=p(52.384,24.263,h),C=p(52.452,7.471,h);
  b.face(NW,SW,A,front);
  b.quad(SW,SE,B,A,front);
  b.quad(A,B,joint,NW,roof);
  b.quad(SE,NE,C,B,front);
  b.face(NE,E,C,tone(front,.94));
  b.quad(C,E,joint,B,roof);
  for(const [a,r]of [[NW,SW],[SW,SE],[SE,NE],[NE,E],[E,joint],[joint,NW]])beam(b,a,r,.231,.266,darkRoof);
  for(const [a,r]of [[NW,A],[SW,A],[SE,B],[joint,B],[NE,C],[E,C],[A,B],[B,C]])beam(b,a,r,.155,.14,zinc);
  for(const x of [3.58,18.1,34.4,49.3])flue(c,x,23.755,13.016);
  for(const z of [10.32,16.122])flue(c,52.54,z,12.985);
  // Широкий зал у прохода с улицы имеет плоскую кровлю и парапет.
  const g=9.82;
  b.quad(p(0,0,g),p(15.695,0,g),p(15.679,19.223,g),p(0,19.534,g),grey);
  b.quad(p(-.13,19.42,g-.19),p(15.673,19.057,g-.19),p(15.673,19.057,11.13),p(-.13,19.42,11.13),paint('#ad9d85'));
  for(const z of [7.12,13.385])flue(c,10.15,z,10.61);
  const mast=(x,z,y)=>p(x,z,y);
  beam(b,mast(14.78,.22,9.17),mast(14.78,.22,11.012),.073,.071,steel);
  for(const k of [10.52,10.796])
    beam(b,mast(14.429,.22,k),mast(15.112,.22,k),.063,.05,zinc);
  c.details.add(B,n=>{
    // Тонкие ограждения и фальцы на стальной кровле.
    for(let x=-1.436;x<52.154;x+=.651){
      const t=(x+1.586)/(52.384+1.586);
      const d=24.41*(1-t)+24.263*t;
      beam(n,p(x,30.04,u+.041),p(x,d,h+.037),.03,.026,tone(front,.71));
      if(x>16.06&&x<45.51)beam(n,p(x,18.823,u+.069),p(x,d,h+.028),.031,.027,darkRoof);
    }
    for(let x=-6.7;x<58.6;x+=1.906)beam(n,p(x,29.591,u-.055),p(x,29.591,u+.685),.034,.034,steel);
    for(const h of [u+.327,u+.68])beam(n,p(-6.716,29.584,h),p(58.193,29.584,h),.034,.034,steel);
  });
}
function schoolEntrance(c,f){
  const b=c.b,p=f.point,u=9.484;
  const landing=.246;
  const span=6.018;
  const {end}=flight(c,f,u-2.966,u+2.966,2.665,1,landing,.315,stone);
  const base=paint('#d8d5c8');
  block(b,f,u-3.035,u+3.035,.05,3.45,.045,.145,paint('#b1ab9e'));
  for(const s of sides){
    const d=u+s*2.812;
    block(b,f,d-.265,d+.265,-.033,3.721,.117,.517,base);
    block(b,f,d-.251,d+.251,-.034,3.723,2.011,2.508,base);
    plane(b,f,d-.246,d+.246,.92,1.087,2.519,cream);
  }
  block(b,f,u-span*.5-.25,u+span*.5+.25,3.382,3.677,-.13,2.781,trim);
  block(b,f,u-3.335,u+3.335,3.646,3.785,-.081,2.865,dark);
  metalDoor(c,{...f,point:(a,y,d)=>p(a,y,d+.166)},u,landing,1.817,2.463,paint('#6f4538'));
  for(const [x,h,w,t,col] of [[u+.488,2.106,.605,.234,paint('#9a6748')],[u+.629,1.789,.309,.241,trim],[u+.259,1.789,.313,.241,cream]]){
    plane(b,f,x-w/2,x+w/2,h-t/2,h+t/2,.28,col);
  }
  block(b,f,u-3.317,u+3.317,4.412,5.467,.01,.153,darkBlue);
  renderSign(c.group,f,u,5.154,.17,'Муниципальное автономное общеобразовательное учреждение',6.508,.323,'#294564','#f8f1d9','street');
  renderSign(c.group,f,u,4.744,.17,'Скальнинская средняя общеобразовательная школа',6.492,.387,'#294564','#f8f1d9','street');
  // Две изолированные нитки идут от существующего перехода через Гагарина.
  // Дверь и ось аллеи свободны под проходом теплотрассы.
  for(const shift of [-.159,.159]){
    const route=[[0,1.365], [u-3.758,1.365],[u-3.758,3.758+shift],[u+3.693,3.758+shift],[u+3.693,1.365],[15.675,1.365]];
    const P=(a,y)=>p(a,y+((y===1.365)?shift:0),3.16+shift);
    for(let i=1;i<route.length;i++)beam(b,P(...route[i-1]),P(...route[i]),.209,.198,coal);
    beam(b,P(0,1.365),p(-.71,1.365+shift,-3.012),.206,.211,coal);
    beam(b,P(15.675,1.365),p(15.675,1.365+shift,-.051),.203,.213,coal);
  }
  for(const s of sides){
    const x=u+s*3.764;
    beam(b,p(x,-.064,3.121),p(x,3.848,3.121),.098,.096,steel);
    beam(b,p(x,3.462,3.121),p(x-s*.563,3.778,3.121),.078,.071,steel);
  }
  const flagpole=[p(u,5.42,.134),p(u,6.282,1.197)];
  beam(b,...flagpole,.042,.043,zinc);
  for(const [j,col]of [white,blue,red].entries()){
    const a=6.016-j*.145;
    b.quad(p(u,a+.253,1.197),p(u-.806,a+.064,1.334),p(u-.806,a-.081,1.334),p(u,a+.108,1.197),col);
  }
  c.details.add(p(u,0),n=>{
    block(n,f,u-.178,u+.178,3.315,3.372,2.233,2.473,cream);
    for(const s of sides){
      const x=u+s*2.136;
      beam(n,p(x,.124,2.08),p(x,1.074,2.08),.036,.033,dark);
      beam(n,p(x,1.028,2.08),p(x,1.03,end+.137),.05,.05,zinc);
    }
    for(const u1 of [u-1.07,u+1.07])beam(n,p(u1,3.334,.379),p(u1,3.338,2.21),.052,.046,steel);
  });
}
function schoolWalls(c){
  const {spec,b,brick,Y}=c;
  const fs=frames(spec.corners,Y);
  for(const [i,f]of fs.entries()){
    const n=f.length,west=[9,0,1].includes(i),h=west?10.12:spec.eave;
    const cap=west?.977:.71;
    surface(brick,f,0,n,-1,cap,0,i===6?'#eee8d8':'#dad9cd');
    surface(brick,f,0,n,cap,h,0,spec.wallColor);
    block(b,f,0,n,cap-.094,cap+.036,-.015,.098,trim);
    if(west){
      block(b,f,-.084,n+.089,h-.139,h+.017,-.089,.193,dark);
      if(i===0)schoolEntrance(c,f);
      if(i===9)for(let j=0;j<6;j++){
        const x=1.48+j*(n-2.93)/5;
        lightPanel(c,f,x-1.041,x+1.041,4.712,3.006,3,7+j);
      }
      if(i===1)for(let j=0;j<5;j++){
        const x=2.078+j*(n-4.4)/4;
        lightPanel(c,f,x-1.143,x+1.143,4.554,3.052,3,1+j);
      }
    }else{
      block(b,f,-.138,n+.135,h-.298,h-.166,-.08,.163,tone(spec.wallColor,.97));
      block(b,f,-.266,n+.26,h-.157,h+.041,-.07,.297,tone(spec.wallColor,1.16));
      c.details.add(f.point(n*.5,0),near=>{
        for(let a=.082;a<n-.25;a+=.252)block(near,f,a,a+.138,h-.304,h-.141,.139,.259,tone(spec.wallColor,.92));
      });
    }
    if([0,1,9].includes(i))continue;
    const count=({2:10,3:5,4:3,5:7,6:22,7:0,8:2})[i];
    const margin=i===6?2.13:i===4?2.659:1.976;
    for(let j=0;j<count;j++){
      const x=margin+(n-2*margin)*j/(count-1);
      for(let floor=0;floor<3;floor++){
        const door=(i===6&&j===1)||(i===2&&j===8)||(i===5&&j===4);
        if(!floor&&door){
          const {end,foot}=flight(c,f,x-1.458,x+1.458,1.4,4,.737);
          metalDoor(c,f,x,.737,1.629,2.194,paint('#71483c'));
          const rail=paint('#576362');
          for(const s of sides){
            const v=x+s*1.337;
            const P=(d,h)=>f.point(v,h,d);
            beam(b,P(.12,1.663),P(1.311,1.663),.049,.049,rail);
            beam(b,P(1.311,1.663),P(end-.074,foot+1.069),.054,.055,rail);
            for(const d of [.134,1.309])beam(b,P(d,.692),P(d,1.673),.046,.046,rail);
            beam(b,P(end-.077,foot+.145),P(end-.077,foot+1.066),.045,.044,rail);
            beam(b,f.point(x+s*1.245,3.682,.083),f.point(x+s*1.245,3.076,1.537),.05,.046,steel);
          }
          block(b,f,x-1.45,x+1.45,3.033,3.153,-.02,1.616,paint('#844e43'));
          continue;
        }
        const w=i===3&&j===4?1.126:1.952;
        lightPanel(c,f,x-w/2,x+w/2,1.037+floor*3.464,2.084,3,j+i*11+floor*4);
      }
    }
    if(n>8)downpipe(c,f,.574,h);
    if(n>22)downpipe(c,f,n-.585,h);
    if(i===6)for(const u of [n*.391,n*.656])downpipe(c,f,u,h);
  }
  schoolRoof(c);
}

function walkSign(c,x,z,side){
  const p=(u,h,d=0)=>c.g(x+side*d,z+u,h);
  beam(c.b,p(0,-.21),p(0,3.89),.069,.065,zinc);
  beam(c.b,p(0,3.825),p(-1,3.827),.065,.064,dark);
  beam(c.b,p(-.59,3.759),p(-1.131,3.762),.396,.179,steel);
  beam(c.b,p(-.61,3.669),p(-1.085,3.677),.334,.043,white);
  const at=(u,v,d)=>p(u,v+2.919,d);
  const badge=(w,d,col)=>c.b.quad(at(-w,-w,d),at(w,-w,d),at(w,w,d),at(-w,w,d),col);
  badge(.476,0,zinc);badge(.471,.047,paint('#d6db5b'));badge(.354,.056,paint('#386aaa'));
  c.b.face(at(-.307,-.258,.064),at(.307,-.258,.064),at(0,.29,.064),white);
  const body=paint('#313638');
  for(const [l,h,r,v]of [[0,.045,0,-.076],[0,-.07,-.091,-.191],[0,-.07,.093,-.19],[0,.015,-.082,-.086],[0,.034,.086,-.049]]){
    beam(c.b,at(l,h,.076),at(r,v,.076),.024,.027,body);
  }
  beam(c.b,at(0,.057,.077),at(0,.131,.077),.053,.052,body);
  for(let i=-2;i<=2;i++)beam(c.b,at(i*.092-.03,-.225,.077),at(i*.092+.03,-.225,.077),.021,.016,body);
}
function field(c){
  const b=c.b,units=courtLevel-c.Y,z=courtZ;
  const p=(x,t,h=0)=>c.pos3(x,z+t,units+.139+h);
  const outline=(r,col)=>{
    const R=(x,t,a)=>p(x+r*Math.cos(a),r*Math.sin(a),t);
    for(const [x,a] of [[arcL,pi/2],[arcR,-pi/2]]){
      for(let j=0;j<32;j++){
        const m=a+pi*j/32,n=m+pi/32;
        b.face(p(x,0),R(x,0,m),R(x,0,n),col);
      }
    }
    b.quad(p(arcL,-r),p(arcR,-r),p(arcR,r),p(arcL,r),col);
  };
  const arc=(rad,offset=0)=>[arcL,arcR].map((u,i)=>Array.from({length:33},(_,j)=>{
    const a=(i?-.5:.5)*pi+pi*j/32;
    return p(u+Math.cos(a)*rad,Math.sin(a)*rad,offset);
  }));
  const band=(a,d,t,col)=>{
    const low=arc(a,t),high=arc(d,t);
    for(let j=0;j<2;j++)for(let k=0;k<32;k++)
      b.quad(low[j][k],low[j][k+1],high[j][k+1],high[j][k],col);
    for(const s of sides)b.quad(p(arcL,s*a,t),p(arcR,s*a,t),p(arcR,s*d,t),p(arcL,s*d,t),col);
  };
  outline(16.49,paint('#819065'));band(13.485,16.47,.018,paint('#99876e'));
  band(13.364,13.557,.039,grey);band(16.44,16.552,.037,stone);
  const L=8.31,R=38.41,M=(L+R)*.5,D=7.5,T=9.8;
  const bandAt=(x,t,r,q,h,col)=>b.quad(p(x,t,h),p(r,t,h),p(r,q,h),p(x,q,h),col);
  bandAt(-2.639,-T,R+.924,T,.041,paint('#4d7482'));
  bandAt(L,-D,R,D,.049,paint('#537b8f'));
  const line=(a,d,col=trim,w=.088)=>beam(b,p(...a,.078),p(...d,.078),w,.015,col);
  const circ=(x,s,r,a,end)=>{
    const point=j=>[x+Math.cos(a+(end-a)*j/36)*r,s+Math.sin(a+(end-a)*j/36)*r];
    for(let j=0;j<36;j++)line(point(j),point(j+1));
  };
  for(const [x,side]of [[L,1],[R,-1]]){
    const k=x+side*5.79;
    bandAt(x,-2.413,k,2.413,.058,paint('#b26358'));
    line([x,-D],[x,D]);
    line([k,-2.413],[k,2.413]);
    for(const d of sides){
      line([x,d*2.413],[k,d*2.413]);
      line([x,d*6.57],[x+side*1.553,d*6.57]);
    }
    circ(k,0,1.825,side>0?-pi/2:pi/2,side>0?pi/2:pi*1.5);
    circ(x+side*1.553,0,6.57,side>0?-pi/2:pi/2,side>0?pi/2:pi*1.5);
    // За баскетбольным щитом продолжается короткая опора, ниже — ворота.
    const v=x+side*1.199,hoop=v+side*.365,s=x-side*.893;
    const mast=paint('#466174');
    for(const t of [-.561,.561]){
      beam(b,p(s,t,-.21),p(s,t,3.298),.106,.093,mast);
      beam(b,p(s,t,3.315),p(v,t,3.504),.094,.11,mast);
      beam(b,p(s,t,2.196),p(x+side*.538,t,3.455),.074,.075,mast);
    }
    beam(b,p(v,-.922,3.538),p(v,.922,3.538),.107,1.13,white);
    const edge=(d,h,e,k)=>beam(b,p(v+side*.069,d,h),p(v+side*.069,e,k),.042,.039,red);
    for(const h of [3.147,3.596])edge(-.305,h,.305,h);
    for(const d of [-.305,.305])edge(d,3.147,d,3.595);
    const rim=(j,h,r=.228)=>p(hoop+r*Math.cos(j*pi/8),r*Math.sin(j*pi/8),h);
    beam(b,p(v,0,3.121),p(v+.18*side,0,3.121),.119,.051,red);
    for(let j=0;j<16;j++){
      beam(b,rim(j,3.121),rim(j+1,3.121),.025,.028,red);
      if(j%2===0)for(const k of [-1,1])beam(b,rim(j,3.11),rim(j+k*2,2.72,.138),.01,.01,white);
    }
    for(const d of [-1.5,1.5]){
      beam(b,p(x,d,.062),p(x,d,2.084),.075,.081,white);
      beam(b,p(x,d,2.078),p(x-.91*side,d,.089),.051,.054,white);
      beam(b,p(x,d,.083),p(x-.91*side,d,.083),.05,.051,white);
      for(let h=0;h<4;h++)beam(b,p(x,d,.116+h*.5),p(x,d,.337+h*.5),.081,.082,darkBlue);
    }
    beam(b,p(x,-1.548,2.075),p(x,1.548,2.075),.08,.08,white);
    for(let t=-1.49;t<1.5;t+=.213)beam(b,p(x,t,2.072),p(x-.918*side,t,.072),.012,.013,white);
    for(let h=1;h<9;h++)beam(b,p(x-.918*h/9*side,-1.5,2.076-h*2/9),p(x-.918*h/9*side,1.5,2.076-h*2/9),.013,.014,trim);
  }
  for(const d of [-D,D])line([L,d],[R,d]);
  line([M,-D],[M,D]);circ(M,0,1.79,0,2*pi);
  const g=paint('#476569');
  for(const u of [-2.78,39.72])fence(c,[[u,z-T],[u,z+T]],3.654,g);
  fence(c,[[-2.78,z-T],[7.739,z-T]],2.657,g);
  fence(c,[[10.194,z-T],[39.72,z-T]],2.657,g);
  fence(c,[[39.72,z+T],[2.739,z+T]],2.659,g);
  fence(c,[[.637,z+T],[-2.78,z+T]],2.659,g);
  for(let i=0;i<5;i++)bench(c,16.57+i*2.21,z-T-.924,-1,paint('#b78a54'));
  // Западная часть площадки с параллельными брусьями и разновысокими турниками.
  for(const side of [-1,1]){
    const x=1.271+side*.326;
    for(const d of [1.21,3.348])beam(b,p(x,d,.035),p(x,d,1.236),.095,.093,yellow);
    beam(b,p(x,.883,1.26),p(x,3.688,1.26),.058,.062,darkBlue);
  }
  for(let i=0;i<4;i++){
    const x=-.1+i*1.583,y=1.496+i*.312;
    beam(b,p(x,-5.4,.017),p(x,-5.4,y+.066),.089,.089,yellow);
    if(i)beam(b,p(x-1.583,-5.4,y-.31),p(x,-5.4,y-.31),.047,.048,darkBlue);
  }
}
function flowerRing(c,x,z,r,n){
  const [u,y,v]=c.g(x,z,.14),b=c.b;
  const at=(j,d,h)=>c.pos3(x+Math.cos(j*2*pi/n)*d,z+Math.sin(j*2*pi/n)*d,y-c.Y+h);
  disc(b,u,v,y+.096,r-.072,soil,18);
  for(let j=0;j<n;j++){
    const a=at(j,r,.093),d=at(j+1,r,.093);
    beam(b,a,d,.123,.278,cream);
    const [x0,_,z0]=at(j,.716*r,.09);
    shell(b,x0,z0,y+.08,y+.213,.283,.204,j%2?green:pine,6);
    disc(b,x0,z0,y+.229,.143,j%4===0?trim:red,6);
  }
}
function schoolGrounds(c){
  const b=c.b;
  // Дорожка от проезжей части и две разомкнутые створки чёрной ограды.
  zone(c,6.789,-24.195,12.13,-.724,stone,.124,.764);
  for(let i=0;i<12;i++){
    const z=-24.134+i*1.913;
    for(let j=0;j<3;j++){
      const x=6.855+j*1.736;
      zone(c,x,z,x+1.709,z+1.887,tone('#b7b3a9',.915+.022*((i+j*3)%5)),.153,.739);
    }
  }
  for(let i=0;i<7;i++)zone(c,7.54,-29.52+i*.86,11.365,-29.083+i*.86,i%2?white:paint('#d9bf74'),.282,.691);
  walkSign(c,6.631,-21.945,-1);walkSign(c,12.522,-30.918,1);
  for(const [left,right]of [[-32.3,6.79],[12.138,65.46]]){
    const bays=Math.ceil((right-left)/2.53),p=(u,h)=>c.g(u,-21.635+u*.015,h);
    for(let i=0;i<=bays;i++){
      const u=left+i*(right-left)/bays;
      beam(b,p(u,-.101),p(u,1.115),.066,.067,zinc);
      if(!i)continue;
      const last=left+(i-1)*(right-left)/bays;
      for(const y of [.415,1.057])beam(b,p(last,y),p(u,y),.038,.048,trim);
      beam(b,p(i%2?last:u,.442),p((u+last)*.5,1.042),.05,.055,trim);
    }
  }
  const wires=[lamp(c,-6.115,-18.003,6.954,-1),lamp(c,23.03,-16.4,7.313,1),lamp(c,53.027,-14.73,6.821,1)];
  wire(b,wires[0],wires[1]);wire(b,wires[1],wires[2]);
  const outer=paint('#444f4f');
  fence(c,[[-14.886,-6.551],[6.424,-6.551]],1.79,outer);
  fence(c,[[12.614,-6.551],[64.496,-6.551],[64.49,31.1],[60.757,53.168]],1.79,outer);
  for(const x of [6.434,12.615]){
    post(c,x,-6.551,1.997,coal);
    fence(c,[[x,-6.551],[x+(x>9?.37:-.37),-3.613]],1.697,outer,true);
  }
  fence(c,[[-14.886,-6.551],[-14.886,2.815]],1.785,outer);
  fence(c,[[-14.886,6.843],[-14.886,55.864],[-7.828,55.864]],1.785,outer);
  fence(c,[[-4.976,55.864],[60.72,55.864]],1.785,outer);
  // С южной стороны остаётся проход к стадиону и калитка у торца.
  zone(c,-10.526,29.789,61.269,32.246,asphalt,.117,.942);
  zone(c,-10.935,4.427,-7.556,29.859,grey,.1,.912);
  zone(c,59.074,-2.349,61.194,31.367,grey,.087);
  zone(c,15.719,14.771,46.317,18.616,grey,.098);
  zone(c,12.173,-5.371,61.146,-3.438,grey,.098);
  path(c,[[32.551,-3.971],[32.551,14.966]],1.89,grey,.094);
  path(c,[[61.112,-4.486],[70.74,-4.486]],1.439,grey,.113);
  for(const [x,z,r]of [[26.412,-10.546,2.113],[34.171,-10.094,2.056],[28.746,3.362,2.728]])flowerRing(c,x,z,r,17);
  bench(c,25.366,12.85,-1);bench(c,37.307,13.164,-1);
  bench(c,-5.044,34.328,1);bench(c,41.077,34.336,1);
  // Продольная дорожка от западного торца после калитки поворачивает на восток.
  path(c,[[-6.436,31.112],[-6.445,60.472],[8.918,60.472],[8.918,66.276]],2.183,grey,.125,stone,.841);
  path(c,[[-37.883,60.456],[59.269,60.456],[68.8,58.109]],2.714,paint('#937f69'),.108,null,1.044);
  path(c,[[-37.143,4.77],[-9.67,4.77]],3.451,grey,.099);
  field(c);
}

function nurserySide(c,f,u){
  // Крыльцо идёт вдоль фасада. Восходящий марш заканчивается площадкой
  // с ограждением из красных, зелёных и жёлтых прутьев.
  const b=c.b,p=f.point,top=1.073;
  metalDoor(c,f,u,top,1.519,2.152,paint('#885440'));
  block(b,f,u-1.187,u+1.184,3.432,3.558,-.021,1.413,dark);
  for(const side of sides){
    const x=u+side*.886;
    beam(b,p(x,3.842,.079),p(x,3.53,1.221),.048,.051,steel);
  }
  const g=c.frame(6.28,14.155,6.28,15.951);
  const {foot,end}=flight(c,g,.014,1.851,3.318,7,top,.316);
  stripedRail(c,g,1.797,top,3.318,end,foot);
  beam(b,g.point(.088,top+.918,0),g.point(1.792,top+.918,0),.052,.047,red);
  for(let i=0;i<12;i++){
    const z=.083+i*.146;
    beam(b,g.point(z,top,0),g.point(z,top+.909,0),.036,.036,i%2?green:yellow);
  }
}
function nurseryEnd(c,f,u){
  const b=c.b,p=f.point,w=1.444,patio=paint('#d8d2c3'),cap=paint('#797f7e');
  block(b,f,u-1.613,u+1.606,-.39,3.078,.015,1.472,patio);
  surface(c.brick,f,u-1.613,u+1.606,.279,3.101,1.484,'#c7b9a6');
  const wall={...f,point:(a,y,d)=>p(a,y,d+1.476)};
  const {drop,end,foot}=flight(c,wall,u-w,u+w,1.212,5,.786);
  metalDoor(c,wall,u,.786,1.695,2.136,paint('#563735'),'ДЕТСКИЙ САД');
  block(b,f,u-1.795,u+1.805,3.039,3.298,-.04,3.095,zinc);
  block(b,f,u-1.839,u+1.839,3.252,3.474,-.074,3.167,cap);
  for(const s of sides){
    stripedRail(c,wall,u+s*(w-.064),.786,1.212,end,foot);
    beam(b,p(u+s*1.365,3.745,.039),p(u+s*1.365,3.297,2.91),.044,.042,steel);
    beam(b,p(u+s*1.39,.131,.059),p(u+s*1.39,.131,1.492),.056,.115,cream);
  }
  block(b,f,u-.121,u+.119,2.986,3.036,1.516,1.912,white);
}
function nurseryWalls(c){
  const {spec,b,Y}=c;
  const fs=frames(spec.corners,Y),top=spec.eave;
  for(const [i,f]of fs.entries()){
    const n=f.length;
    surface(c.brick,f,0,n,-.72,.869,0,'#eeeae3');
    surface(c.brick,f,0,n,.869,top,0,spec.wallColor);
    surface(c.brick,f,0,n,top-.361,top-.021,.016,'#a16b56');
    surface(c.brick,f,0,n,3.726,3.915,.017,'#ae745f');
    const count=Math.floor(n/.281);
    c.details.add(f.point(n*.5,0),near=>{
      for(let j=0;j<count;j++)plane(near,f,j*.281,j*.281+.127,3.742,3.895,.034,cream);
      for(let j=.083;j<n-.41;j+=1.414){
        beam(near,f.point(j,top-.147,.018),f.point(j,top+.024,.441),.061,.067,dark);
      }
    });
    block(b,f,-.057,n+.048,top-.103,top+.019,.002,.417,paint('#775949'));
    block(b,f,-.17,n+.155,top-.02,top+.087,.258,.496,steel);
    if(i===0||i===2){
      const span=n-4.279;
      for(let j=0;j<14;j++){
        const x=2.128+span*j/13;
        for(let floor=0;floor<2;floor++){
          if(!floor&&i===2&&j===11)continue;
          if(!floor&&i===0&&j===5)continue;
          const w=i===0&&[1,5,8].includes(j)?1.343:2.145;
          const low=i===0&&j%5===1?.879:0;
          lightPanel(c,f,x-.5*w,x+.5*w,1.18+3.211*floor+low,1.984-low,w>1.9?3:2,3*i+j+floor,true);
        }
      }
      if(i===2)nurserySide(c,f,2.128+span*11/13);
      else {
        const x=2.128+span*5/13;
        block(b,f,x-1.787,x+1.782,-.352,3.194,-.05,2.421,paint('#b7b29f'));
        block(b,f,x-2.063,x+2.059,3.158,3.351,-.073,2.751,zinc);
        const e={...f,point:(u,y,d)=>f.point(u,y,d+2.432)};
        metalDoor(c,e,x,.704,1.448,2.112,paint('#5d6463'));
        flight(c,e,x-1.146,x+1.146,1.018,4,.704);
      }
      downpipe(c,f,.548,top);downpipe(c,f,n-.532,top);
    }else{
      const u=n*.49;
      for(const x of [u-2.972,u,u+2.952]){
        if(i!==1||x!==u)lightPanel(c,f,x-1.046,x+1.046,1.176,1.985,3,2+i,true);
        lightPanel(c,f,x-1.066,x+1.066,4.391,1.97,3,2+i);
      }
      if(i===1)nurseryEnd(c,f,u);
    }
  }
  hip(c,[-.54,43.06,-.499,14.618],top+.08,top+spec.roof.rise,paint(spec.roof.color),true);
  for(const x of [12.452,29.72])flue(c,x,6.516,top+2.291,zinc);
}
function swan(c,u,v,s){
  // Белые фигурки рядом с лестницей повторяют фотографию 24964-00.
  const b=c.b,y=c.g(u,v,.085)[1]-c.Y,point=(x,z,h)=>c.pos3(u+s*x,v+z,h+y);
  const [x,h,z]=point(0,0,0),feathers=paint('#e1e1d5');
  shell(b,x,z,h,h+.184,.21,.326,feathers,12);
  disc(b,x,z,h+.176,.317,pine,12);
  const neck=[[-.233,.132],[-.383,.217],[-.442,.381],[-.411,.511],[-.331,.583],[-.224,.594],[-.168,.554]];
  for(let i=1;i<neck.length;i++){
    const [a,r]=neck[i-1],[t,k]=neck[i];
    beam(b,point(a,0,r),point(t,0,k),.091,i<3?.106:.067,white);
  }
  beam(b,point(-.236,0,.573),point(-.133,0,.546),.119,.083,white);
  beam(b,point(-.152,0,.559),point(-.062,0,.506),.076,.046,red);
  for(const d of sides){
    b.quad(point(.337,d*.069,.377),point(.097,d*.266,.354),point(-.142,d*.211,.176),point(.183,d*.124,.126),white);
    beam(b,point(-.178,d*.061,.586),point(-.159,d*.062,.587),.017,.019,coal);
  }
}
function tyreFlowers(c,u,v,index){
  const [x,y,z]=c.g(u,v,.021),b=c.b;
  shell(b,x,z,y-.076,y+.181,.449,.463,trim,15);
  shell(b,x,z,y+.181,y+.241,.463,.407,white,15);
  shell(b,x,z,y+.241,y+.23,.403,.264,white,15);
  disc(b,x,z,y+.195,.269,soil,14);
  for(let i=0;i<6;i++){
    const a=i*pi/3,plant=c.g(u+.167*Math.cos(a),v+.167*Math.sin(a));
    const X=plant[0],Z=plant[2],h=y+.422+.139*Math.sin(i+index);
    beam(b,[X,y+.181,Z],[X,h+.051,Z],.027,.031,green);
    shell(b,X,Z,h,h+.061,.045,.095,index%3===2?yellow:red,6);
    disc(b,X,Z,h+.066,.083,index%3===1?cream:red,7);
  }
}
function gardenStairs(c){
  // Верхняя плита примыкает к отмостке у стены. Иначе сетка рельефа
  // с шагом 3 м срезает верх лестницы и перед ним получается ступень 49 см.
  const b=c.b,u=18.284,w=1.422,f=c.frame(u+2,14.12,u-2,14.12);
  const l=2-w,r=2+w;
  const top=.131,run=.374,landing=3.37;
  const {foot,end,drop}=flight(c,f,l,r,landing,8,top,run,paint('#a29a88'));
  // Нижняя дорожка выходит на поперечный уклон по четырём полосам.
  const len=1.478,step=10,join=c.frame(u+w,14.12+end,u-w,14.12+end);
  const low=t=>c.at(...xz(join.point(t,0,len)))-c.Y+.096;
  for(let i=0;i<4;i++){
    const a=2*w*i/4,d=a+w*.5;
    b.quad(join.point(a,foot),join.point(d,foot),join.point(d,low(d),len),join.point(a,low(a),len),paint('#b5a58e'));
    c.collision.flight(join,a,d,len/step,len/step,foot,(foot-low((a+d)/2))/step,step);
  }
  for(const s of sides){
    const t=2+s*(w-.045);
    const bar=(h,v)=>f.point(t,h,v);
    for(const i of [0,3,7]){
      const y=top-i*drop,v=landing+i*run-.179;
      beam(b,bar(y-.05,v),bar(y+.834,v),.079,.083,i===3?yellow:blue);
    }
    beam(b,bar(top+.837,landing-.32),bar(foot+drop+.806,end-.114),.118,.101,blue);
  }
  swan(c,15.73,20.343,-1);swan(c,20.681,20.447,1);
  tyreFlowers(c,14.448,21.934,0);tyreFlowers(c,21.98,21.424,1);
  tyreFlowers(c,24.537,21.93,2);
  const flowers=[paint('#b9788d'),paint('#d4a7b8'),trim];
  for(const [a,d]of [[2.39,15.885],[20.428,37.226]]){
    for(let u=a,i=0;u<d;u+=.438,i++){
      const v=17.444+.11*Math.sin(i*.82),[x,y,z]=c.g(u,v,.04),h=y+.311+.117*Math.cos(u);
      shell(b,x,z,y-.218,h-.118,.257,.287,pine,6);
      shell(b,x,z,h-.118,h,.287,.133,paint('#72905c'),6);
      disc(b,x,z,h,.136,pine,6);
      if(i%4){
        const colour=flowers[i%3];
        shell(b,x+.019,z+.057,h-.044,h+.064,.053,.119,colour,6);
        disc(b,x+.019,z+.057,h+.066,.117,colour,6);
      }
    }
  }
}
function nurseryGrounds(c){
  const b=c.b;
  // Тротуар от восточного двора, квадратные плиты перед входом и два
  // направления у домика. Хозяйственная площадка примыкает к западному торцу.
  path(c,[[42.638,15.137],[51.969,15.604],[61.651,18.413],[71.829,22.302],[82.275,27.35],[91.17,33.915]],1.478,paint('#9d877a'),.119,stone,.723);
  
  path(c,[[-5.81,15.495],[42.84,15.495]],3.083,grey,.108,null,.775);
  zone(c,-9.832,-4.284,-.186,15.24,paint('#8d8a7f'),.114,1.164);
  zone(c,-6.626,-5.99,45.701,-.05,paint('#9a9588'),.093);
  zone(c,42.179,-3.048,48.241,15.04,grey,.105);
  zone(c,45.675,4.699,49.664,9.886,stone,.126);
  path(c,[[-13.604,9.428],[-8.443,9.428]],4.751,grey,.141);
  for(let j=0;j<18;j++){
    const x=51.672-j*.437;
    zone(c,x-.407,14.986,x,16.082,j%3===1?stone:paint('#aba596'),.142);
  }
  path(c,[[46.751,14.994],[46.751,8.143]],1.934,stone,.124);
  path(c,[[18.292,21.541],[18.292,26.013],[22.153,37.002],[23.89,46.211]],1.495,paint('#c0ab89'),.093,null,.716);
  path(c,[[20.805,33.882],[43.796,33.676],[47.288,31.287],[47.202,16.207]],1.246,paint('#b9a78d'),.092,null,.791);
  path(c,[[19.476,26.772],[10.63,24.107],[-7.179,24.238],[-7.169,42.586],[-9.46,45.91]],1.24,paint('#b5a789'),.077,null,.762);
  path(c,[[-5.867,15.274],[-5.88,24.289]],1.356,paint('#b3a388'),.088,null,.796);
  path(c,[[41.308,33.674],[42.786,37.435],[42.786,42.522]],1.284,paint('#b6a98b'),.089);
  path(c,[[46.945,32.04],[48.96,32.04]],1.286,paint('#b6a98b'),.087);
  const metal=paint('#888e88');
  fence(c,[[-8.452,6.803],[-8.452,-7.693],[36.991,-7.693],[50.353,-5.369],[52.759,14.549]],1.677,metal);
  fence(c,[[52.905,16.834],[55.723,29.82],[56.023,43.636],[26.619,53.996],[-11.928,53.421],[-13.003,32.791],[-8.452,12.116]],1.656,metal);
  for(const z of [6.805,12.112]){
    post(c,-8.451,z,1.818,metal);
    fence(c,[[-8.451,z],[-5.979,z+(z>9?.672:-.67)]],1.579,metal,true);
  }
  post(c,52.771,14.545,1.881,metal);post(c,52.902,16.829,1.879,metal);
  fence(c,[[52.893,16.824],[50.891,17.283]],1.606,metal,true);
  lamp(c,58.95,20.194,5.992,-1,false);
  const shed=paint('#95c1ad');
  const corner=c.g(50.917,22.325,.022),y=corner[1]-c.Y;
  const f=c.frame(48.274,20.995,53.251,20.995);
  block(b,f,0,f.length,y-1.017,y+2.133,-3.272,.015,shed);
  block(b,f,-.222,f.length+.232,y+2.047,y+2.209,-3.49,.221,green);
  for(let i=0;i<18;i++){
    const x=.112+i*.275;
    plane(b,f,x,x+.024,y-.35,y+2.041,.028,trim);
  }
  ring(c,[48.262,21.093],[53.34,21.093]);
  gardenStairs(c);
  zone(c,2.147,24.924,12.839,43.458,paint('#bcaa8d'),.072,1.057);
  zone(c,27.226,24.678,41.729,31.977,paint('#92a36a'),.066,1.024);
  const roofs=[[-9.46,47.224,3.68,2.449,180,'#5986a9','#88aba0'],[23.89,47.719,5.265,3.211,180,'#718087','#92ad99'],
    [42.786,43.924,4.688,3.112,180,'#974d4b','#af947d'],[50.329,32.048,4.537,3.069,90,'#808d92','#a7b7aa']];
  for(const [j,[x,z,w,t,a,roof,back]]of roofs.entries())
    veranda(b,c.details,c.at,{at:c.pos(x,z),angle:c.course+a,size:[w,t,2.348],roof,back,wings:true},j);
  const items=[[-3.64,32.217,'rocker',50],[8.04,34.671,'climb',91],[5.132,29.679,'climb',91],
    [12.172,44.129,'swings',0],[32.596,30.571,'slide',0],[46.121,38.393,'rocker',25],
    [29.491,40.33,'truck',62],[-6.447,45.759,'slide',0]];
  for(const [j,[x,z,kind,a]]of items.entries()){
    const colors=j%2?['#e0ac4b','#569477','#a9503c']:['#6193b5','#ae6055','#d8ad42'];
    playStructure(b,c.details,c.at,{at:c.pos(x,z),angle:c.course+a,scale:.878,kind,palette:colors,swings:kind==='swings'},j);
  }
  for(const [j,[x,z]]of [[-1.816,47.242],[33.972,27.228],[38.692,40.154],[43.26,28.487]].entries())
    sandpit(b,c.details,c.at,['sandbox',...c.pos(x,z),c.course,j===2],j);
  for(const [x,z]of [[.004,36.588],[6.947,44.769],[27.925,36.51],[45.403,25.15],[23.346,24.67]])
    bench(c,x,z,1,x>30?blue:green);
}

export function skalnyEducation(group,details,at,Triangles,collision,batchFor){
  const brick=new Triangles(),panes=new Triangles();
  for(const district of [school,nursery]){
    const {spec,Y,pos,pos3}=district;
    const c={...district,at,collision,group,b:batchFor(spec.quarter),brick,panes,details,
      g:(x,z,h=0)=>pos3(x,z,at(...pos(x,z))-Y+h),
      frame:(x,z,u,v)=>wallFrame(pos(x,z),pos(u,v),Y)};
    if(district===school){
      schoolWalls(c);
      schoolGrounds(c);
    }else{
      nurseryWalls(c);
      nurseryGrounds(c);
    }
  }
  for(const [batch,material,label]of [[brick,concreteFinish(false,true),'кладка'],[panes,newtownMaterial(),'окна']]){
    const mesh=batch.mesh(material);
    mesh.name='Скальный · школа и детский сад · '+label;
    mesh.castShadow=batch===brick;
    group.add(mesh);
  }
}
