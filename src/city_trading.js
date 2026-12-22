// Лямино. Габариты по исходным контурам. Улица Свободы, Заводская,
// Новосёлов, Набережная и Первомайская сверены с панорамами августа
// 2025 года. Для Маяковского и Советской доступны виды июля 2013 года.
// На фотографиях 2013 года также видны закрытые сейчас стороны дворов.
import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, tone, frames, levels, surface, xz, mix, flat, gable, drain,
  trim, zinc, metal, glass } from './newtown_forms.js';

const sites={
  '232842732':blueGables, '427242083':katyusha,
  '427265827':svobody14, '427265828':formerMarket,
  '427271935':zavodskaya21, '427271936':pyaterochka,
  '428482302':novoselov16, '428482305':limonchik,
  '428499867':ozon, '428615021':kirpichnaya,
  '428980643':assorti, '429819742':chaikovskogo,
};
export const cityTradingIds=new Set(Object.keys(sites));
// На Кирпичной и Чайковского павильоны исчезли. У «Ассорти»
// в старый прямоугольник попала и открытая часть крыльца.
export const cityTradingOpen=new Set(['428615021','429819742','428980643']);
export function cityTradingModel(c,key,ring){
  const {lo,hi}=levels(c.at,ring),y=(lo+hi)*.5;
  sites[key](c,{ring,y,f:frames(ring,y),lo:lo-y-.54,hi:hi-y});
}

const chalk=paint('#eeeae0'),cement=paint('#a39988'),lead=paint('#4e5759');
const umber=paint('#6b493a'),wood=paint('#85705b'),dark=paint('#323638');
const blue=paint('#24529a'),cool=paint('#abb7bd'),cream=paint('#d6ccb4');
const P=(f,u,d=0)=>xz(f.point(u,0,d));
const rect=(f,l,r,a,b)=>[P(f,l,a),P(f,r,a),P(f,r,b),P(f,l,b)];
const section=(f,l,r,d=0)=>wallFrame(P(f,l,d),P(f,r,d),f.point(0,0)[1]);
const grade=(c,f,u,d=0)=>c.at(...P(f,u,d))-f.point(0,0)[1];
const panel=(c,f,x0,x1,h0,h1,d,col)=>plane(c.b,f,x0,x1,h0,h1,d,paint(col));
const ground=(c,pts,col,lift=.044,step=3.1)=>drapePolygon(c.paving,c.at,pts,paint(col),lift,step);
const forecourt=(c,f,uv,col='#aca392',lift=.044)=>ground(c,uv.map(([u,d])=>P(f,u,d)),col,lift);
const sign=(c,f,u,y,d,text,width,height,bg,fg)=>renderSign(
  c.signs,f,u,y,d,text,width,height,bg,fg,'street');

// A folded sheet has a narrow shadow along one side of each raised rib.
// Only the silhouette and large colour fields are needed at a distance.
function ribs(c,f,l,r,bottom,top,col,d=.012,step=.215,horizontal=false){
  const shade=tone(col,.68),shine=tone(col,1.13);
  c.detail(b=>{
    if(horizontal){
      for(let a=bottom+step;a<top-.031;a+=step){
        plane(b,f,l,r,a-.014,a,d,shade);
        plane(b,f,l,r,a,a+.014,d+.002,shine);
      }
    }else for(let a=l+step;a<r-.031;a+=step){
      plane(b,f,a-.018,a,bottom,top,d,shade);
      plane(b,f,a,a+.016,bottom,top,d+.002,shine);
    }
  });
}
// Short clumps at gravel edges. Positions are prepared against the live
// terrain, so the deferred geometry does not need a reference to the cell.
function tufts(c,f,clumps){
  const points=clumps.map(([u,d,h])=>{
    const [x,z]=P(f,u,d);
    return [x,c.at(x,z)+.024,z,h];
  });
  c.detail(b=>{
    const palette=['#706b35','#586438','#8b803e','#596634','#997e41'].map(paint);
    for(const [i,[x,y,z,h]] of points.entries()){
      for(let j=0;j<13;j++){
        const t=j*2.399+i*.329,r=.09+.416*(j%5)/4;
        const dx=Math.cos(t),dz=Math.sin(t),height=h*(.69+.246*Math.sin(j+.6));
        const a=[x+r*dx,y-.074,z+r*dz],tip=[x+(r+.17)*dx,y+height,z+(r+.14)*dz];
        const edge=[a[0]-.098*dz,a[1],a[2]+.098*dx];
        b.face(a,edge,tip,palette[(i+j)%5]);
        b.face(a,[a[0]+.076*dx,a[1]+.03,a[2]+.076*dz],tip,palette[(i+3*j+1)%5]);
      }
    }
  });
}
function walls(c,s,h,col,socle=.205,finish='plaster',rib=0){
  for(const f of s.f){
    surface(c.stone,f,0,f.length,s.lo,socle,0,'#8e8779');
    surface(c[finish],f,0,f.length,socle,h,0,col);
    if(rib)ribs(c,f,0,f.length,socle,h,col,.011,rib);
  }
}
// Use the actual depth of the back corners for the fall of each lean-to
// roof. The shop on Novoselov has a small return along its back wall.
function leanTo(c,s,front,low,high,roof,apron,over=.23){
  const f=s.f[front],q=s.ring,L=f.length;
  const [x,z]=P(f,0);
  const depth=([a,b])=>(x-a)*f.nx+(z-b)*f.nz;
  const D=Math.max(...q.map(depth));
  const top=p=>high-(high-low)*depth(p)/D;
  const peak=p=>[p[0],s.y+top(p),p[1]];
  for(let j=0;j<q.length;j++){
    const a=q[j],b=q[(j+1)%q.length],v=s.f[j];
    if(Math.max(top(a),top(b))>low+.01){
      c.b.quad(v.point(0,low),v.point(v.length,low),peak(b),peak(a),paint(apron));
      if(j===front)ribs(c,v,0,L,low,high,apron,.019,.17,true);
    }
  }
  function sheet(l,r,d0,d1){
    const [a,b,e,g]=rect(f,l,r,d0,d1).map(peak);
    c.b.quad(a,b,e,g,paint(roof));
    beam(c.b,a,b,.106,.111,tone(roof,.69));
    beam(c.b,g,e,.11,.119,lead);
    for(const [v,w]of [[a,g],[b,e]])beam(c.b,v,w,.105,.111,tone(roof,.8));
    c.detail(t=>{
      for(let u=.38;u<r-l;u+=.72){
        const k=u/(r-l);
        beam(t,mix(a,b,k),mix(g,e,k),.027,.039,tone(roof,.79));
      }
    });
  }
  if(q.length===6){
    const cut=depth(q[2]);
    sheet(-over,L+over,over,-cut-over);
    sheet(-over,14.88+over,-cut-over,-D-over);
  }else sheet(-over,L+over,over,-D-over);
}
function awning(c,f,u,y,w,d,col,posts=false){
  const l=u-w*.5,r=u+w*.5;
  const a=f.point(l,y),b=f.point(r,y),v=f.point(r,y-.15,d),z=f.point(l,y-.15,d);
  c.b.quad(a,b,v,z,paint(col));
  for(const [t,g] of [[b,v],[a,z],[v,z]])beam(c.b,t,g,.066,.09,tone(col,.81));
  c.detail(n=>{
    for(let x=l+.16;x<r;x+=.285)beam(n,f.point(x,y),f.point(x,y-.15,d),.016,.028,tone(col,.73));
    if(!posts)for(const x of [l+.13,r-.13])
      beam(n,f.point(x,y-.59,.047),f.point(x,y-.16,d-.11),.041,.052,metal);
  });
}
function arch(c,f,u,y,w,d,col){
  const N=12;
  function edge(j,dep){
    const t=j*Math.PI/N;
    return f.point(u+Math.cos(t)*w/2,y+Math.sin(t)*Math.min(.54,w*.25),dep);
  }
  for(let j=0;j<N;j++){
    c.b.quad(edge(j,.01),edge(j+1,.01),edge(j+1,d),edge(j,d),paint(col));
    beam(c.b,edge(j,d),edge(j+1,d),.061,.061,tone(col,.61));
  }
  c.detail(b=>{
    for(const x of [u-w*.5,u+w*.5]){
      beam(b,f.point(x,y),f.point(x,y,d),.06,.05,metal);
      beam(b,f.point(x,y-.52,.04),f.point(x,y,d*.89),.04,.053,metal);
      beam(b,f.point(x,y-.55,.057),f.point(x,y,.057),.045,.055,lead);
    }
    for(const j of [3,6,9])beam(b,edge(j,0),edge(j,d),.03,.035,metal);
  });
}

function rail(c,f,l,r,a,b,y,t,col=metal){
  const q=(k,h)=>f.point(l+k*(r-l),y+k*(t-y)+h,a+k*(b-a));
  const n=Math.max(1,Math.ceil(Math.hypot(r-l,b-a)/1.65));
  for(let j=0;j<=n;j++)beam(c.b,q(j/n,-.035),q(j/n,.915),.048,.047,col);
  for(const h of [.46,.916])beam(c.b,q(0,h),q(1,h),.044,.048,col);
}
// Thresholds and the last tread follow opposite ends of a flight. On
// Mayakovskogo the two entrances have noticeably different ground levels.
function porch(c,f,u,w,rise=.185,run=.88,side=false,col=cement){
  const l=u-w/2,r=u+w/2,across=[l,u,r];
  const row=d=>Math.max(...across.map(t=>grade(c,f,t,d)));
  const top=Math.max(row(.12),row(run),row(.02))+rise;
  const tread=.296,n=Math.max(1,Math.round((top-row(run))/.16),Math.ceil((top-grade(c,f,u,run))/.205));
  const foot=run+tread*(n-1);
  // Size the last rise at the middle, then preserve clearance at the
  // higher corner on cross-slopes.
  let drop=(top-grade(c,f,u,foot))/n;
  for(let i=1;i<n;i++)drop=Math.min(drop,(top-.075-row(run+tread*i))/i);
  for(let i=0;i<n;i++){
    const hi=top-i*drop,a=i?run+tread*(i-1):-.033,b=run+tread*i;
    block(c.b,f,l,r,Math.min(hi-.32,row(b)-.42),hi,a,b,i%2?tone(col,.94):col);
    if(i||n>1)block(c.b,f,l-.018,r+.018,hi-.038,hi,b-.021,b+.033,tone(col,1.13));
  }
  c.collision.flight(f,l,r,run,tread,top,drop,n);
  if(side)for(const x of [l+.069,r-.069]){
    rail(c,f,x,x,.14,run,top,top,side);
    if(n>1)rail(c,f,x,x,run,foot+.04,top,top-drop*(n-1),side);
  }
  return top;
}
function ramp(c,f,u,w,length,high,col,railColor,both=true){
  const l=u-w/2,r=u+w/2;
  const low=Math.max(...[l,u,r].map(x=>grade(c,f,x,length)))+.066;
  const a=f.point(l,high),b=f.point(r,high),d=f.point(r,low,length),e=f.point(l,low,length);
  c.b.quad(a,b,d,e,col);
  for(const [v,t]of [[a,e],[b,d]]){
    beam(c.b,v,t,.073,.086,railColor);
    c.b.quad(v,t,[t[0],t[1]-.1,t[2]],[v[0],v[1]-.1,v[2]],metal);
  }
  const steps=Math.ceil(length/.109);
  c.collision.flight(f,l,r,.001,length/(steps-1),high,(high-low)/(steps-1),steps);
  for(const x of both?[l+.04,r-.04]:[r-.04])rail(c,f,x,x,0,length,high,low,railColor);
  c.detail(n=>{
    for(let t=.08;t<1;t+=.064)beam(n,mix(a,e,t),mix(b,d,t),.018,.021,tone(col,.78));
  });
}

function door(c,f,u,h,w,col,glazed=false,split=false){
  const l=u-w/2,r=u+w/2,top=h+2.12,frame=paint(col);
  block(c.b,f,l-.084,r+.084,h-.06,top+.083,.01,.091,dark);
  panel(c,f,l,r,h,top,.105,col);
  if(glazed){
    const div=split?2:1;
    for(let i=0;i<div;i++)panel(c,f,l+w*i/div+.071,l+w*(i+1)/div-.071,
      h+.35,top-.092,.12,glass[(i+1)%6]);
    if(w>1.34&&!split)for(const x of [l+.312,r-.312])
      block(c.b,f,x-.034,x+.034,h,top,.119,.14,frame);
  }else if(split)panel(c,f,u-.017,u+.017,h,top,.123,dark);
  c.detail(n=>{
    const x=split?u+.11:r-(glazed&&w>1.34?.38:.116);
    for(const a of [h+.87,h+1.21])block(n,f,x-.028,x+.028,a,a+.04,.13,.219,zinc);
    block(n,f,x-.02,x+.02,h+.87,h+1.25,.207,.24,zinc);
    if(glazed)plane(n,f,l+.074,r-.074,h+.69,h+.73,.132,frame);
  });
}
function windowBay(c,f,u,bottom,w,h,parts=2,col=trim,bars=false,lit=false){
  const edge=paint(col),l=u-w/2,r=u+w/2,y=bottom+h;
  block(c.b,f,l-.068,r+.068,bottom-.06,y+.063,.004,.064,lead);
  panel(c,f,l,r,bottom,y,.082,edge);
  const width=(w-.058)/parts;
  for(let j=0;j<parts;j++){
    const x=l+width*j+.061;
    panel(c,f,x,x+width-.062,bottom+.068,y-.066,.092,glass[(1+3*j)%6]);
    if(lit){
      panel(c,f,x+.057,x+width-.097,y-.227,y-.199,.096,'#dedcbe');
      panel(c,f,x,x+width-.062,bottom+.094,bottom+.3,.099,'#655a49');
    }
  }
  block(c.b,f,l-.08,r+.08,bottom-.076,bottom-.02,.036,.202,tone(col,.88));
  c.detail(n=>{
    for(let j=1;j<parts;j++)block(n,f,l+width*j-.005,l+width*j+.067,bottom,y,.078,.143,edge);
    if(bars){
      for(let a=l+.114;a<r;a+=.165)block(n,f,a-.013,a+.013,bottom,y,.154,.183,edge);
      for(const b of [bottom+.141,y-.16])block(n,f,l,r,b,b+.029,.152,.183,edge);
    }
    if(lit)for(let x=l+.094,j=0;x<r-.133;x+=.161,j++)
      plane(n,f,x,x+.087,bottom+.251,bottom+.396+.042*(j%4),.101,[wood,cream,lead,umber][j%4]);
  });
}
function conditioner(c,f,u,y){
  block(c.b,f,u-.42,u+.42,y-.315,y+.315,.037,.45,cream);
  panel(c,f,u-.337,u+.143,y-.222,y+.222,.466,lead);
  c.detail(n=>{
    for(let v=y-.211;v<y+.23;v+=.063)plane(n,f,u-.33,u+.138,v,v+.022,.475,zinc);
    for(const x of [u-.316,u+.316])block(n,f,x-.027,x+.027,y-.398,y-.313,.02,.46,metal);
  });
}


// Маяковского. В плане читается излом со двора. Со стороны улицы
// основной фронтон чуть выдвинут относительно служебного входа.
function blueGables(c,s){
  const f=s.f[4],end=s.f[5],L=f.length,h=3.47,painted='#e7e3d7';
  const split=5.88,offset=.84;
  walls(c,s,h,painted,.52);
  for(const g of s.f)panel(c,g,0,g.length,.404,.54,.018,'#d5b9a6');
  const main=rect(f,split,L,offset,-16.93);
  const face=section(f,split,L,offset);
  block(c.b,f,split,L,s.lo,.403,-.02,offset,cement);
  block(c.b,f,split,L,.403,.54,-.02,offset,paint('#d5b9a6'));
  block(c.b,f,split,L,.54,h,-.02,offset,paint(painted));
  c.collision.insert([rect(f,split,L,0,offset)]);
  // The cross-gable ends under the ridge of the longer wing.
  gable(c,main,s.y,h,4.06,'#254d90','#eceae2',1,0,.41);
  gable(c,rect(f,.03,(split+L)*.5,.005,-11.54),s.y,h,3.67,'#285095','#eeebe2',0,0,.37);
  for(const g of [face,s.f[3]]){
    const mid=g.length*.5;
    panel(c,g,mid-.391,mid+.391,h+1.84,h+2.32,.043,'#8c9290');
    for(const side of [-1,1]){
      const x=mid*(1+side);
      const a=g.point(x+.24*side,h-.016,.43),b=g.point(x-1.31*side,h-.016,.43);
      const d=g.point(x-1.05*side,h+.724,.04);
      c.b.face(a,b,d,blue);
      c.b.face(b,d,g.point(x-1.31*side,h-.03,.01),blue);
      beam(c.b,a,b,.065,.071,trim);
    }
    c.detail(b=>{
      for(let j=0;j<6;j++)plane(b,g,mid-.382,mid+.382,h+1.882+j*.072,h+1.9+j*.072,.053,trim);
      for(let u=.38;u<g.length-.32;u+=.161)
        plane(b,g,u,u+.009,h+.052,h+Math.min(u,g.length-u)*.55,.025,cream);
    });
  }
  const u=face.length*.465;
  const top=porch(c,face,u,2.13,.466,1.06);
  door(c,face,u,top,1.71,'#f1eee7',true);
  for(const x of [u-3.14,u+3.51])windowBay(c,face,x,top+.768,2.31,1.38,2,trim);
  sign(c,face,u+1.31,top+1.91,.127,'8–21',.556,.295,'#e8ece9','#213639');
  panel(c,face,u+1.02,u+1.61,top+2.1,top+2.36,.107,'#437d99');
  panel(c,face,u+1.04,u+1.58,top+.868,top+1.718,.106,'#a34d36');
  panel(c,face,u+1.068,u+1.544,top+1.218,top+1.615,.112,'#e0ad47');
  block(c.b,face,u-.082,u+.081,3.118,3.314,.037,.162,zinc);
  const left=u+1.065;
  block(c.b,face,left,left+1.084,s.lo,top,.01,1.06,cement);
  c.collision.flight(face,left,left+1.084,1.06,.3,top,.16,1);
  ramp(c,section(face,left,left+1.084,1.06),.542,1.084,3.25,top,paint('#836b56'),blue,false);
  rail(c,face,u-1,u-1,.09,1.86,top,top-.354,blue);
  rail(c,face,left+1.04,left+1.04,.106,1.06,top,top,blue);
  const service=porch(c,f,2.83,1.64,.17,.93);
  door(c,f,2.83,service,1.02,'#7c4a3c');
  arch(c,f,2.83,service+2.3,1.86,.96,'#275a85');
  conditioner(c,f,5.13,2.95);
  const dock=porch(c,end,13.61,3.26,.534,1.55);
  door(c,end,13.61,dock,1.78,'#765246',false,true);
  const gutter=dock+2.374;
  for(const x of [11.714,15.507]){
    const p=end.point(x,gutter),q=end.point(x,gutter,1.834);
    c.b.quad(p,q,end.point(13.61,gutter+.59,1.834),end.point(13.61,gutter+.59),paint('#735d54'));
    beam(c.b,q,end.point(13.61,gutter+.59,1.834),.079,.086,lead);
    const foot=x<13.61?12.051:15.171;
    beam(c.b,end.point(foot,dock,1.471),end.point(foot,gutter+.096,1.471),.086,.088,metal);
  }
  forecourt(c,end,[[-5.644,.087],[.112,.079],[16.944,.028],[18.826,2.509],[18.176,4.326],
    [14.788,7.834],[9.137,9.84],[5.578,8.419],[-1.449,8.741],[-4.968,7.717]],'#aea493');
  forecourt(c,f,[[.1,.05],[split,.05],[split,.86],[L,.86],[L+.021,5.646],
    [9.781,6.453],[3.15,7.025],[-1.4,6.655],[-1.05,1.97]],'#b2a596');
}

// «Катюша» обращена витриной к открытой площадке с севера.
// Со стороны Маяковского виден торец с двустворчатой дверью.
function katyusha(c,s){
  const [end,,,f]=s.f,wall='#234c91';
  walls(c,s,2.75,wall,.125,'b',.218);
  leanTo(c,s,3,2.75,3.438,'#8d948e','#a1764d',.239);
  const tip=f.point(0,3.54,.575);
  c.b.quad(f.point(-.09,2.74),f.point(f.length+.09,2.74),f.point(f.length+.09,3.54,.575),tip,wood);
  beam(c.b,tip,f.point(f.length,3.54,.575),.11,.12,zinc);
  c.detail(b=>{
    for(let u=.02;u<f.length-.23;u+=.111)
      beam(b,f.point(u+.188,2.763,.026),f.point(u,3.522,.569),.032,.032,paint('#ab7847'));
  });
  const top=porch(c,f,3.083,1.801,.234,.751);
  door(c,f,3.083,top,1.371,'#692e2c');
  panel(c,f,2.618,3.706,top+.043,top+2.067,.133,'#382e29');
  block(c.b,f,2.247,2.767,top,top+2.104,.124,.29,paint('#87433c'));
  windowBay(c,f,5.289,1.039,1.62,1.339,2,trim,true);
  const name=sign(c,f,1.513,2.357,.134,'Катюша',2.342,.961,'#e9c363','#9a3938');
  if(name){
    const map=name.material.map,cv=map.image,g=cv.getContext('2d');
    g.fillStyle='#e8c571';g.fillRect(0,0,cv.width,128);g.save();
    g.translate(cv.width/2,64);g.rotate(-.226);g.beginPath();
    g.ellipse(0,0,cv.width*.474,49,0,0,Math.PI*2);
    g.strokeStyle='#994534';g.lineWidth=6;g.stroke();
    g.fillStyle='#aa352e';g.font='bold italic 64px Georgia';g.textBaseline='middle';
    g.fillText('Катюша',0,1,cv.width*.821);g.restore();map.needsUpdate=true;
  }
  const gate=porch(c,end,5.669,1.851,.167,.478);
  door(c,end,5.669,gate,1.437,'#824238',false,true);
  panel(c,f,4.019,4.442,1.013,1.793,.125,'#d09b49');
  block(c.b,f,5.697,6.16,-.237,.669,.146,.664,paint('#4c665a'));
  forecourt(c,f,[[-.18,.03],[8.79,.03],[9.871,3.392],[8.461,5.253],[2.871,5.178],[.743,2.921]],'#877f76',.061);
  forecourt(c,f,[[.486,1.011],[8.35,.928],[11.32,-.818],[15.4,-2.172],[19.992,-2.352],[20.964,11.431],
    [21.491,18.432],[14.517,17.893],[10.969,14.215],[6.137,11.912],[3.419,8.771],[.983,4.637]],'#afa48f');
  tufts(c,end,[[1.19,1.087,.603],[2.369,2.183,.558],[4.171,3.316,.914],[6.845,1.903,.715],[6.4,3.865,.744]]);
}

// Свободы, 14. Уцелевшая вывеска 2025 года находится над левым
// входом. Разбивка скрытых деревьями витрин взята с вида 2013 года.
function svobody14(c,s){
  const f=s.f[2],wall='#b8bfc0';
  walls(c,s,2.82,wall,.078,'b',.224);
  leanTo(c,s,2,2.82,4.06,'#929992','#e2e3dc',.166);
  block(c.b,f,-.182,f.length+.182,2.746,2.929,-.1,.254,zinc);
  ribs(c,f,0,f.length,2.82,4.062,'#e2e3dc',.036,.115,true);
  const a=porch(c,f,17.51,1.48,.136,.57);
  door(c,f,17.51,a,1.1,'#e2dbc9',true);
  windowBay(c,f,16.35,.805,.843,1.098,1,trim,true);
  awning(c,f,17.23,a+2.29,2.24,.7,'#989b97');
  const label=sign(c,f,15.892,3.452,.087,'WILDBERRIES',5.32,.721,'#e1dfda','#ad1c77');
  if(label){
    const tex=label.material.map,cv=tex.image,g=cv.getContext('2d');
    g.clearRect(0,0,cv.width,128);
    const shade=g.createLinearGradient(0,0,cv.width,0);
    shade.addColorStop(0,'#c91b5f');shade.addColorStop(1,'#741c7f');
    g.font='bold 107px Arial';g.textBaseline='middle';g.textAlign='center';
    g.lineWidth=6;g.strokeStyle='#f0ece4';g.strokeText('WILDBERRIES',cv.width/2,64,cv.width-14);
    g.fillStyle=shade;g.fillText('WILDBERRIES',cv.width/2,64,cv.width-14);tex.needsUpdate=true;
  }
  const center=porch(c,f,11.71,1.45,.166,.61);
  door(c,f,11.71,center,1.021,'#7d7971',true);
  awning(c,f,11.71,center+2.307,1.47,.79,'#9ca9a7');
  windowBay(c,f,9.79,.771,2.44,1.28,3,trim,true);
  const sill=grade(c,f,1.391,.121)+.069;
  block(c.b,f,1.38,5.125,sill-.093,2.694,.012,.099,lead);
  panel(c,f,1.435,5.071,sill,2.628,.111,'#b4b6b2');
  block(c.b,f,3.228,3.26,sill,2.644,.12,.156,zinc);
  for(const x of [1.99,3.07])block(c.b,f,x,x+.043,.31,2.107,.12,.175,zinc);
  for(const h of [.31,2.091])block(c.b,f,1.99,3.11,h,h+.046,.12,.175,zinc);
  block(c.b,f,1.27,5.24,2.63,2.714,0,.387,metal);
  forecourt(c,f,[[.22,.02],[19.45,.02],[21.02,1.63],[20.57,4.55],[14.27,5.092],[.88,4.365]],'#aaa08f');
}

function formerMarket(c,s){
  const [east,front]=s.f,coal=paint('#453d32'),stain=paint('#736450');
  c.polygon(c.b,[s.ring],s.y+.211,paint('#615848'));
  for(const [i,f]of s.f.entries()){
    const n=Math.ceil(f.length/3.14);
    for(let j=0;j<n;j++){
      const l=f.length*j/n,r=f.length*(j+1)/n,h=2.18+.58*Math.sin(j*1.53+i*.71);
      const a=i===1||i===2?2.91+.079*Math.sin(j*1.364+i*.473):h;
      surface(c.plaster,f,l,r,s.lo,a,0,(i+j)%2?'#958874':'#6d6251');
      if(i===1||i===2){
        const pale=['#93856f','#c7b897','#aea68c','#787161'][j%4];
        panel(c,f,l+.102,r-.108,.368,a-.36,.031,pale);
        c.b.face(f.point(l+.086,a-.799,.045),f.point(l+.743,a-.29,.045),
          f.point(l+.123,.149,.045),tone(pale,.59));
      }
      block(c.b,f,l,r,a-.115,a+.148,-.21,.071,coal);
      block(c.b,f,l-.101,l+.129,s.lo,a+.148,-.129,.117,(i+j)%2?stain:coal);
    }
  }
  // Openings are roughly boarded. The broken upper courses and low rear
  // walls are visible through the missing roof in the overhead imagery.
  for(const [l,r,a]of [[.65,2.48,.12],[4.01,6.17,.82],[8.38,10.19,.1],[10.57,12.94,.77],[14.13,16.32,.86],[17.06,19.09,.88]]){
    panel(c,front,l-.11,r+.113,a-.11,2.72,.143,'#b7ad8c');
    panel(c,front,l,r,a,2.55,.155,'#292825');
    const bars=4+Math.round(l)%3;
    for(let j=0;j<bars;j++){
      const y=a+(2.41-a)*j/bars;
      beam(c.b,front.point(l-.086,y,.196),front.point(r+.09,y+.156*Math.sin(l+j),.198),.098,.156,j%2?wood:stain);
    }
  }
  for(const [u,w] of [[2.62,3.559],[7.16,3.927]]){
    panel(c,s.f[2],u-w*.5,u+w*.5,.098,2.491,.148,'#423632');
    block(c.b,s.f[2],u-w*.5-.071,u+w*.5+.066,2.513,2.66,.124,.197,wood);
    for(let j=0;j<5;j++)beam(c.b,s.f[2].point(u-w*.5,.242+j*.47,.172),
      s.f[2].point(u+w*.5,.311+j*.414,.18),.085,.093,stain);
  }
  for(const u of [1.94,5.61,9.53,13.43,16.79]){
    const z=u>14?-16.63:-13.97;
    beam(c.b,front.point(u,3.081,-.08),front.point(u+.46,.39,z*.66),.24,.237,coal);
    beam(c.b,front.point(u-.4,.44,-3.59),front.point(u+.88,1.97,z),.184,.194,stain);
  }
  for(let j=0;j<6;j++){
    const a=.89+3.07*j;
    beam(c.b,front.point(a,3.012,.027),front.point(a+.75,3.27+.24*Math.sin(j),-.36),.141,.157,coal);
  }
  for(const [l,r]of [[.4,3.128],[2.935,7.242],[9.126,10.51],[11.776,16.78],[17.23,19.753]]){
    beam(c.b,front.point(l,3.148,.104),front.point(r,3.193+.215*Math.sin(l),.21),.191,.148,coal);
    beam(c.b,front.point(r-.821,3.146,-1.074),front.point(r+.315,3.013,.58),.119,.121,stain);
  }
  tufts(c,front,[[1.321,1.115,.835],[2.819,1.361,.982],[3.708,1.754,.845],[4.42,1.146,.707],
    [6.963,1.389,.694],[8.327,1.499,.576],[12.812,1.091,.901],[14.093,1.31,.865],
    [14.912,1.721,.833],[15.677,1.333,.93],[16.455,1.192,.787],[17.214,1.785,.988]]);
  for(const x of [3.2,7.14,10.3])panel(c,east,x-.68,x+.68,.83,2.42,.135,'#493928');
  forecourt(c,front,[[.3,.03],[18.76,.03],[18.32,3.53],[12.14,3.73],[9.41,2.83],[2.63,4.68]],'#8b8871');
}


// Заводская, 21А. Под жёлтым скатом в 2025 году не было названия.
// Важная особенность витрины — глухая левая дверь и одна рама справа.
function zavodskaya21(c,s){
  const [f,,,g]=s.f,indigo='#24438b',yellow='#dfb631',L=f.length;
  walls(c,s,2.87,indigo,.164,'b');
  leanTo(c,s,0,2.87,4.48,'#8d8c80',indigo,.212);
  ribs(c,f,0,L,.174,2.87,indigo,.016,.175,true);
  for (const k of s.f.slice(1))ribs(c,k,0,k.length,.174,2.87,indigo,.015,.284);
  const a=f.point(-.19,4.52,.159),b=f.point(L+.19,4.52,.159);
  const e=f.point(-.19,2.87,.797),v=f.point(L+.19,2.87,.797);
  c.b.quad(a,b,v,e,paint(yellow));
  beam(c.b,e,v,.077,.072,paint('#c09c2b'));
  for(const [i,g]of [[0,s.f[1]],[1,s.f[3]]]){
    const A=g.point(i?g.length:0,4.49,.213),B=g.point(i?0:g.length,2.886,.213);
    beam(c.b,A,B,.141,.127,paint(yellow));
    const end=i?a:b,low=i?e:v;
    beam(c.b,end,low,.089,.092,paint(yellow));
    c.b.face(end,low,f.point(i?-.18:L+.18,2.87,.01),paint(indigo));
    block(c.b,f,i?-.029:L-.111,i?.094:L+.016,.12,4.49,-.059,.069,paint(yellow));
  }
  c.detail(n=>{
    for(let j=1;j<6;j++)beam(n,mix(a,e,j/6),mix(b,v,j/6),.03,.029,paint('#bf9821'));
    for(let u=.14;u<L;u+=.267)
      beam(n,mix(a,b,u/L),mix(e,v,u/L),.024,.036,paint('#eed057'));
  });
  const top=porch(c,f,5.04,1.45,.148,.797);
  door(c,f,5.04,top,1.14,'#563f32');
  panel(c,f,4.81,5.548,top+.07,top+2.056,.131,'#3c3530');
  panel(c,f,5.256,5.493,top+1.64,top+1.89,.154,'#ecda87');
  arch(c,f,5.11,top+2.191,1.922,.903,'#284d88');
  const left=porch(c,f,7.69,1.113,.163,.672);
  door(c,f,7.69,left,.837,'#696567');
  for(const [u,w]of [[5.04,1.14],[7.69,.837]])
    panel(c,f,u-w/2-.084,u+w/2+.084,top+2.104,top+2.191,.146,yellow);
  panel(c,f,1.195,3.283,1.094,2.457,.054,yellow);
  windowBay(c,f,2.24,1.218,1.829,1.113,3,trim,false,true);
  sign(c,f,.671,1.879,.118,'Заводская 21А',1.082,.188,'#f1f1e8','#354351');
  conditioner(c,g,4.484,3.286);
  for(const [u,v] of [[.089,4.081],[5.936,7.014]]){
    const level=grade(c,f,u,.716);
    beam(c.b,f.point(u,level+.798,.716),f.point(v,level+.798,.716),.043,.044,paint('#d5ba79'));
    const steps=Math.ceil((v-u)/1.5);
    for(let j=0;j<=steps;j++){
      const x=u+(v-u)*j/steps;
      beam(c.b,f.point(x,level-.157,.716),f.point(x,level+.807,.716),.04,.039,zinc);
    }
  }
  forecourt(c,f,[[-.21,.05],[8.82,.05],[8.92,3.57],[.3,3.74]],'#98968e',.063);
  forecourt(c,f,[[-.22,.01],[8.94,.01],[9.137,6.03],[8.011,9.722],
    [.413,8.858],[-3.691,8.37],[-5.404,4.635],[-3.46,.778]],'#ab9e86',.039);
}

function storeMark(c,f,u,y,d,size){
  const mesh=sign(c,f,u,y,d,'5',size,size,'#c43426','#fffafd');
  if(!mesh)return;
  const map=mesh.material.map,cv=map.image;
  cv.width=cv.height=192;
  const g=cv.getContext('2d');
  for(const [r,fill]of [[95,'#fffdf3'],[84,'#d72b24']]){
    g.fillStyle=fill;g.beginPath();g.arc(96,96,r,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#fffdf5';g.font='italic bold 161px Arial';g.textAlign='center';
  g.fillText('5',89,154);
  g.fillStyle='#439238';g.strokeStyle='#fffdf5';g.lineWidth=6;
  g.beginPath();g.moveTo(65,51);g.bezierCurveTo(67,22,106,12,143,19);
  g.bezierCurveTo(136,49,101,53,65,51);g.fill();g.stroke();map.needsUpdate=true;
}

// OSM 4294778345, за северной стеной. Примерная высота по месту
// антенн над карнизом в нескольких ракурсах с Мусинской и Заводской.
function zavodskayaMast(c){
  const x=-6339.71,z=-207.24,y=c.at(x,z),red=paint('#ab4233');
  const pt=(i,t,r=.92)=>[x+r*Math.cos(i*Math.PI/4),y+t,z+r*Math.sin(i*Math.PI/4)];
  c.collision.insert([Array.from({length:8},(_,j)=>xz(pt(j,0,1.12)))]);
  shell(c.b,x,z,y-.42,y+.372,1.12,1.035,cement,8);
  disc(c.b,x,z,y+.372,1.035,zinc,8);
  for(let i=0;i<5;i++){
    const h=i*4.47,r=.434-.031*i;
    shell(c.b,x,z,y+h,y+h+4.47,r,r-.031,i%2?trim:red,12);
  }
  shell(c.b,x,z,y+22.31,y+22.66,.345,.948,red,12);
  disc(c.b,x,z,y+22.66,.948,red,12);
  for(let i=0;i<8;i++){
    const a=pt(i,22.64),b=pt(i,25.16);
    beam(c.b,a,b,.065,.067,red);
    for(const t of [22.66,23.43,25.085])beam(c.b,pt(i,t),pt(i+1,t),.051,.051,red);
    if(!(i%2))beam(c.b,pt(i+.45,23.27,1.055),pt(i+.45,25.55,1.055),.26,.204,cool);
  }
  beam(c.b,[x,y+22.618,z],[x,y+26.08,z],.122,.122,metal);
  c.detail(b=>{
    for(const a of [2.08,2.73])beam(b,pt(a,.367,.593),pt(a,22.627,.568),.033,.038,metal);
    for(let h=.58;h<22.52;h+=.397)
      beam(b,pt(2.08,h,.593-h*.001),pt(2.73,h,.593-h*.001),.027,.028,zinc);
    for(let i=0;i<8;i++)beam(b,pt(i,22.66),pt(i+1,23.45),.033,.036,red);
  });
}

function pyaterochka(c,s){
  const [east,f,west,back]=s.f,green=paint('#138643'),wall='#a4a6a0';
  walls(c,s,4.76,wall,.23,'b',.244);
  flat(c,s.ring,s.y,4.822,'#8b9294',green,.215);
  for(const g of s.f){
    block(c.b,g,-.132,g.length+.132,3.907,5.038,-.087,.152,green);
    block(c.b,g,-.148,g.length+.146,3.856,3.951,-.09,.17,paint('#275538'));
    ribs(c,g,0,g.length,3.937,5.021,green,.167,.997);
  }
  for(const [u,w,h]of [[17.268,.451,.857],[14.84,.434,.857],[12.34,1.866,1.382],[9.404,1.823,1.382]])
    windowBay(c,f,u,3.171-h,w,h,w>1?2:1,trim,false,w>1);
  sign(c,f,16.714,4.508,.209,'Пятёрочка',4.181,.943,'rgba(0,0,0,0)','#fffdf1');
  storeMark(c,f,19.337,4.491,.233,1.053);
  const top=porch(c,f,3.471,8.159,.326,1.965);
  for(const u of [2.23,5.344]){
    door(c,f,u,top,1.443,'#b4b0a1',true,true);
    panel(c,f,u-.682,u+.686,top+2.15,top+2.478,.106,'#3e4541');
    c.detail(n=>{
      plane(n,f,u-.439,u-.16,top+.982,top+1.297,.169,cream);
      plane(n,f,u+.172,u+.352,top+1.56,top+1.79,.165,chalk);
    });
  }
  const side=wallFrame(P(f,-.607,.152),P(f,-.607,1.74),s.y);
  ramp(c,side,.794,1.588,4.43,top,cement,zinc);
  block(c.b,f,-.718,7.635,3.061,4.303,-.026,2.273,green);
  block(c.b,f,-.73,7.65,3.013,3.088,-.038,2.285,lead);
  ribs(c,f,-.706,7.619,3.07,4.278,green,2.289,.94);
  storeMark(c,f,3.456,3.693,2.315,1.242);
  for(const u of [-.217,7.119]){
    block(c.b,f,u-.282,u+.282,s.lo,3.02,1.768,2.101,cool);
    block(c.b,f,u-.325,u+.325,s.lo,top+.109,1.729,2.134,cement);
    c.collision.insert([rect(f,u-.28,u+.28,1.765,2.103)]);
  }
  panel(c,f,3.443,3.921,1.566,1.839,.125,'#e4e3cf');
  // Paving stops at the actual strips of asphalt and gravel.
  forecourt(c,f,[[-9.447,-17.76],[-.025,-17.421],[.025,0],[25.29,0],[30.748,.1],
    [29.61,5.64],[22.951,6.016],[18.799,8.942],[2.26,8.824],[-9.764,8.514]],'#9f988c');
  for (const u of [11.047,13.593,17.865,22.961]){
    const [x,z]=P(f,u,2.706),y=c.at(x,z);
    shell(c.b,x,z,y+.022,y+.359,.255,.168,cement,8);
    disc(c.b,x,z,y+.359,.168,cream,8);
  }
  forecourt(c,f,[[-9.445,-17.761],[-8.976,-21.016],[-5.883,-26.552],[1.787,-30.22],[16.649,-33.11],
    [23.187,-32.844],[27.904,-27.523],[29.916,-14.667],[31.528,-8.61],[30.741,.074],[25.262,.008],
    [25.217,-22.689],[.029,-22.62],[.029,-17.46]],'#aea38e',.039);
  windowBay(c,east,16.997,1.284,1.513,1.67,2,trim,false,true);
  for(const u of [5.657,10.199,14.271]){
    const [x,z]=P(east,u,1.242),y=c.at(x,z);
    shell(c.b,x,z,y+.021,y+.334,.237,.173,cement,8);
    disc(c.b,x,z,y+.334,.173,cream,8);
  }
  for(const u of [3.05,15.262]){
    beam(c.b,east.point(u,.295,.173),east.point(u,3.313,.173),.054,.061,paint('#af8d40'));
    block(c.b,east,u-.158,u+.158,1.38,1.717,.043,.26,paint('#ba9137'));
  }
  beam(c.b,east.point(3.05,3.313,.173),east.point(15.262,3.313,.173),.055,.061,paint('#b39a56'));
  for(const [g,u]of [[back,15.899],[west,4.61]]){
    const dock=porch(c,g,u,3.023,.452,1.432,metal);
    door(c,g,u,dock,1.872,'#77807f',false,true);
    awning(c,g,u,dock+2.509,3.443,1.854,'#75807b');
  }
  for(const u of [1.176,18.494])drain(c,back,u,.071,4.066,zinc,.244);
  zavodskayaMast(c);
}


// Новосёлов, 16. Длинная витрина видна на старом снимке, а в 2025
// закрыта синими листами. У дворового входа отдельный навес.
function novoselov16(c,s){
  const [f,side,,,back,end]=s.f,L=f.length,wall='#235599',sand='#d8c493';
  walls(c,s,3.196,wall,.532,'b',.347);
  leanTo(c,s,0,3.196,5.565,'#939794',sand,.163);
  for(const [g,d]of [[side,0],[end,1]]){
    const a=g.point(d?g.length:0,5.571,.12),p=g.point(d?0:g.length,d?3.183:3.429,.12);
    beam(c.b,a,p,.119,.119,paint('#a26737'));
    for(let j=1;j<4;j++){
      const u=g.length*j/4;
      beam(c.b,g.point(u,3.194,.035),g.point(u,3.19+(d?j:4-j)*.581,.035),.042,.047,wood);
    }
    block(c.b,g,0,g.length,3.114,3.222,.01,.095,paint('#497397'));
  }
  panel(c,f,0,L,3.13,4.498,.041,wall);
  for(const [a,b]of [[1.39,5.353],[5.826,L]]){
    panel(c,f,a,b,3.351,4.507,.056,'#d4d2ca');
    for(const y of [3.574,3.924,4.282])panel(c,f,a,b,y,y+.022,.075,'#9c9d91');
    for(let x=a+1.519;x<b;x+=1.519)panel(c,f,x,x+.017,3.37,4.502,.075,'#afb1a7');
  }
  panel(c,f,3.545,L-.346,1.983,3.272,.047,'#294988');
  block(c.b,f,3.545,L-.33,1.939,2.02,.026,.19,cool);
  for(const u of [11.732,13.414,16.579])windowBay(c,side,u,2.222,.874,.62,2,metal,true);
  const top=porch(c,f,2.341,2.081,.598,1.531,metal);
  function slab(g,a,b,d){
    block(c.b,g,a,b,s.lo,top,-.014,d,cement);
    c.collision.flight(g,a,b,d,.3,top,.15,1);
    surface(c.stone,g,a,b,s.lo,top-.033,d+.014,'#a69e8c');
    block(c.b,g,a,b,top-.044,top,d-.102,d+.038,cream);
  }
  slab(f,-.974,1.299,1.531);
  slab(f,3.382,L+.072,1.531);
  slab(end,0,end.length,.987);
  door(c,f,2.341,top,1.352,'#89877c',false,true);
  block(c.b,f,2.21,2.472,top+2.557,top+2.741,.04,.205,lead);
  panel(c,f,2.243,2.443,top+2.589,top+2.713,.226,'#e2d9b1');
  for(const [x,h]of [[2.694,1.187],[2.694,1.524],[3.282,1.131],[3.563,1.383],[3.815,1.159]])
    panel(c,f,x-.104,x+.111,top+h-.086,top+h+.08,.165,'#d4d5c6');
  sign(c,f,.684,3.949,.116,'Новосёлов 16',1.052,.178,'#e6e8dc','#1d3764');
  sign(c,f,4.596,4.337,.138,'МАГАЗИН',1.379,.285,'#274b7a','#fffcf0');
  sign(c,f,2.835,4.337,.138,'ВСЕ ДЛЯ ДОМА',2.049,.285,'#2d486a','#fffcf0');
  panel(c,f,1.796,3.869,3.371,4.186,.143,'#8797a0');
  c.detail(n=>{
    for(let i=0;i<7;i++){
      const u=1.908+.278*i,v=i%2?.086:-.081;
      beam(n,f.point(u,3.485,.166),f.point(u+v,3.988,.166),.043,.052,i%3?lead:umber);
      beam(n,f.point(u+v-.091,3.988,.166),f.point(u+v+.091,3.955,.166),.08,.067,i%2?cream:metal);
    }
  });
  surface(c.plaster,back,0,back.length,.514,3.17,.043,'#c8bfa4');
  const dock=porch(c,back,6.416,4.652,.544,1.953);
  door(c,back,6.416,dock,2.178,'#aaa697',false,true);
  panel(c,back,5.383,7.428,dock+.03,dock+.503,.157,'#ae7847');
  awning(c,back,6.416,dock+2.452,4.603,2.153,'#807865',true);
  for(const x of [4.247,8.552])beam(c.b,back.point(x,dock,1.871),back.point(x,dock+2.322,1.871),.098,.092,metal);
  forecourt(c,f,[[-4.836,-7.821],[.012,-4.812],[.012,.017],[L,.017],[L+.938,3.983],[12.791,4.539],
    [1.097,4.696],[-4.574,4.688]],'#a79b86');
}

function limonchik(c,s){
  const [end,,other,f]=s.f,yellow='#e0bf47',green='#294d40',ochre=paint('#c87c27');
  walls(c,s,2.85,yellow,.126,'b',.194);
  leanTo(c,s,3,2.85,4.077,'#636c61',green,.177);
  for(const g of [f,end,other])block(c.b,g,-.066,g.length+.066,2.796,2.878,-.031,.118,cream);
  ribs(c,f,0,f.length,2.881,4.092,green,.039,.358);
  sign(c,f,5.809,3.383,.069,'ЛИМОНЧИК',3.837,.586,'rgba(0,0,0,0)','#92875a');
  for(const g of [end,other])sign(c,g,g===end?5.096:2.51,2.433,.055,'ПРОДУКТЫ',3.618,.723,'rgba(0,0,0,0)','#a16c26');
  const top=porch(c,f,5.613,4.085,.293,.998);
  door(c,f,5.613,top,.938,'#efeee4',true);
  panel(c,f,4.802,5.04,top+1.488,top+1.762,.141,'#c2884d');
  for(const u of [2.239,8.912]){
    windowBay(c,f,u,1.061,1.647,1.535,3,chalk,false,true);
    for(const k of [-1,1]){
      const x=u+k*1.287;
      block(c.b,f,x-.378,x+.377,.991,2.653,.107,.167,cream);
      panel(c,f,x-.337,x+.344,1.047,2.598,.188,chalk);
      for(const a of [1.123,2.475])block(c.b,f,x-k*.319-.043,x-k*.319+.043,a,a+.061,.17,.209,zinc);
    }
  }
  awning(c,f,5.608,2.678,4.469,1.343,'#dab23c',true);
  block(c.b,f,3.365,7.847,2.432,2.562,1.303,1.379,paint('#ebcc5c'));
  for(let j=0;j<5;j++)panel(c,f,.844+j*.407,1.166+j*.407,2.939,3.282,.059,j<2?'#526778':'#968352');
  for(const x of [3.773,7.43]){
    beam(c.b,f.point(x,top-.161,1.045),f.point(x,2.549,1.045),.066,.069,ochre);
    beam(c.b,f.point(x,top+.698,.327),f.point(x,top+.689,1.061),.041,.037,ochre);
    beam(c.b,f.point(x,top+.689,1.061),f.point(x,top+.393,1.52),.041,.037,ochre);
    beam(c.b,f.point(x,top-.283,1.52),f.point(x,top+.393,1.52),.041,.037,ochre);
  }
  const service=porch(c,end,1.873,1.524,.321,.677);
  door(c,end,1.873,service,1.132,'#c9ac4a');
  sign(c,end,.618,2.571,.077,'Советская 1А',1.132,.176,'#315d49','#f0efe5');
  forecourt(c,f,[[-.352,.02],[11.622,.03],[11.548,1.601],[9.47,1.748],[5.811,2.354],[.792,3.154],[-.71,2.875]],'#af9c82');
  forecourt(c,end,[[.029,.02],[3.014,.025],[3.146,1.667],[.53,2.188],[-1.305,1.723],[-.044,.358]],'#a79a81');
}

// Набережная, 61А. От Первомайской к входу через придорожную канаву
// перекинут светлый настил. Обе кромки привязаны к высотам обочины.
function ozon(c,s){
  const [f,,back,north]=s.f,roof='#553c39',wall='#debdaf';
  walls(c,s,3.135,wall,.226);
  gable(c,s.ring,s.y,3.135,.645,roof,roof,0,1.423,.241);
  const a=f.point(-.175,3.099,.331),b=f.point(f.length+.175,3.099,.331);
  const e=f.point(-.061,3.897,-.079),v=f.point(f.length+.061,3.897,-.079);
  c.b.quad(a,b,v,e,paint(roof));
  for(let j=0;j<=5;j++)beam(c.b,mix(a,e,j/5),mix(b,v,j/5),.037,.041,paint('#765250'));
  beam(c.b,a,b,.084,.071,umber);
  for(const u of [2.864,6.369,9.588])windowBay(c,f,u,1.403,1.329,1.096,2,chalk);
  const entrance=porch(c,f,12.417,2.246,.134,.762);
  door(c,f,12.417,entrance,1.24,'#6d554b',true);
  arch(c,f,12.395,entrance+2.239,2.343,1.251,'#9b282c');
  panel(c,f,11.047,11.496,1.757,2.316,.131,'#8f2640');
  sign(c,f,11.274,2.213,.146,'OZON',.423,.134,'#14478a','#fff6f5');
  block(c.b,f,8.158,10.798,2.619,3.176,.024,.387,paint('#552737'));
  const name=sign(c,f,9.478,2.895,.408,'OZON',2.643,.557,'#702034','#fff9f1');
  if(name){
    const map=name.material.map,cv=map.image,g=cv.getContext('2d');
    g.fillStyle='#432d4e';g.fillRect(0,0,cv.width,128);
    g.fillStyle='#81253f';g.beginPath();g.moveTo(0,0);g.lineTo(cv.width,0);g.lineTo(0,128);g.fill();
    g.fillStyle='#fdf4ec';g.textAlign='center';g.textBaseline='middle';g.font='bold 119px Arial';
    g.fillText('OZON',cv.width*.5,65,cv.width-19);map.needsUpdate=true;
  }
  const service=porch(c,north,5.441,1.647,.146,.742);
  door(c,north,5.441,service,1.288,'#7c3f34');
  drain(c,back,.732,.161,3.193);
  forecourt(c,f,[[.045,.037],[14.042,.038],[14.18,2.972],[11.327,3.478],[8.908,1.973],[2.424,1.829]],'#958471');
  forecourt(c,f,[[11.439,1.534],[13.868,1.904],[12.582,8.743],[10.208,8.743]],'#8f8271',.057);
  forecourt(c,f,[[-.379,11.32],[7.413,10.875],[16.92,11.724],[18.07,13.262],[7.449,12.939],[-2.678,12.472]],'#696749');
  tufts(c,f,[[.621,11.923,.671],[1.473,12.429,.494],[2.383,11.713,.535],[5.681,12.613,.647],
    [6.997,12.211,.629],[8.872,12.345,.481],[13.634,11.923,.572],[14.735,12.974,.518]]);
  const bridge=section(f,10.231,12.638,8.723),run=6.891;
  const height=d=>Math.max(...[0,bridge.length].map(u=>grade(c,bridge,u,d)))+.122;
  const h0=height(0),h1=height(run),k=bridge.length;
  const p=(x,t,dy=0)=>bridge.point(x,h0+(h1-h0)*t+dy,t*run);
  c.b.quad(p(0,0),p(k,0),p(k,1),p(0,1),paint('#c6c1b2'));
  for(const x of [0,k]){
    beam(c.b,p(x,0,-.069),p(x,1,-.069),.094,.139,zinc);
    for(const t of [.329,.679])beam(c.b,p(x,t,-.621),p(x,t,-.102),.073,.078,metal);
  }
  c.detail(b=>{
    for(let i=1;i<21;i++)beam(b,p(0,i/21),p(k,i/21),.013,.017,zinc);
  });
  c.collision.flight(bridge,0,k,.001,run/53,h0,(h0-h1)/53,54);
}


// Кирпичная у Матросова и Чайковского у Пушкина. Оба старых киоска
// видны в 2013 году. В августе 2025 остались открытые площадки.
function kirpichnaya(c,s){
  const f=s.f[1];
  tufts(c,f,[[.214,-5.628,.593],[1.604,-5.741,.693],[3.634,-4.653,.5],[4.766,-4.229,.677],
    [5.614,-4.643,.82],[6.97,-4.226,.641],[7.924,-3.759,.568],[9.114,-3.615,.672],[10.326,-3.46,.593],
    [11.284,-2.817,.845],[12.338,-2.514,.704],[12.018,1.798,.418],[7.044,.033,.33]]);
  forecourt(c,f,[[-4.757,-6.374],[.409,-5.768],[1.934,-5.158],[6.651,-5.147],[9.849,-3.981],
    [10.274,-2.738],[13.713,-2.095],[14.327,.63],[11.292,1.478],[10.705,3.102],
    [11.131,4.506],[-4.521,5.11],[-4.06,2.74],[-6.511,.74]],'#ae9e85');
  forecourt(c,f,[[.238,-5.826],[2.499,-4.806],[2.702,-3.817],[6.16,-2.03],
    [4.449,.687],[2.113,.001],[.617,1.151],[-2.498,-.69],[-.11,-2.937]],'#bfb399',.062);
  forecourt(c,f,[[7.748,-1.749],[9.138,-2.329],[10.179,-.973],[12.791,-.463],[11.077,.945],
    [7.249,.865],[7.374,-.381]],'#877760',.065);
}
function chaikovskogo(c,s){
  const f=s.f[0];
  tufts(c,f,[[.274,-2.274,.248],[.967,-4.117,.312],[3.731,-5.993,.382],[4.927,-5.841,.314],
    [6.09,-5.791,.323],[9.703,-3.926,.42],[9.386,-1.149,.372],[10.176,.129,.524],
    [9.695,1.382,.413],[.293,1.878,.329],[-1.183,-1.459,.627],[-.91,1.133,.576]]);
  forecourt(c,f,[[-.82,-6.416],[.799,-6.921],[1.216,-5.494],[4.117,-5.657],[5.188,-6.686],
    [9.221,-6.938],[10.286,-6.316],[10.381,-4.611],[11.063,-2.745],[9.183,-2.117],
    [9.421,-.865],[8.243,.114],[8.666,2.038],[7.213,3.681],[1.346,3.428],[.127,1.874],
    [.191,-.84],[-.986,-2.912]],'#ab9e87');
  forecourt(c,f,[[.625,-5.455],[3.727,-4.554],[6.447,-4.616],[6.351,-3.072],[9.179,-2.614],
    [8.439,-.537],[4.412,-.707],[2.499,-1.198],[1.487,-2.174],[.418,-3.655]],'#b5ab95',.062);
  forecourt(c,f,[[4.84,-6.665],[8.813,-5.232],[6.528,-4.781],[6.016,-5.349],[4.872,-5.007]],'#79764b',.066);
}

// The small flower bed, hanging pots and the bent blue rail are all
// on the shop side of the bend in Pervomayskaya.
function flowerBed(c,f){
  const green=paint('#49603c'),red=paint('#b63929'),colors=[red,cream,red,paint('#c86c33')];
  const l=4.136,r=7.761,y=grade(c,f,r,.729);
  block(c.b,f,l,r,y-.211,y+.144,.346,1.113,paint('#685644'));
  rail(c,f,l,r,.898,.898,y+.041,y+.041,blue);
  c.collision.insert([rect(f,l,r,.357,1.122)]);
  for(let i=0;i<11;i++){
    const u=l+.182+i*.326;
    const [x,z]=P(f,u,.656+.09*Math.cos(i));
    const h=c.at(x,z)+.399+.113*Math.sin(i*1.84);
    shell(c.b,x,z,h-.341,h,.133,.204,green,5);
    shell(c.b,x,z,h,h+.187,.204,.056,i%2?green:tone(green,1.19),5);
    disc(c.b,x,z,h+.193,.069,colors[i%4],5);
  }
  for(const u of [7.142,7.737,8.427,9.083]){
    const [x,z]=P(f,u,.257),h=f.point(u,1.341)[1];
    shell(c.b,x,z,h-.176,h,.078,.122,umber,6);
    disc(c.b,x,z,h,.126,green,6);
    beam(c.b,[x,h-.073,z],f.point(u,1.382,.067),.039,.041,metal);
  }
  c.detail(b=>{
    for(let j=0;j<23;j++){
      const u=l+.071+j*.159;
      block(b,f,u-.063,u+.069,y-.046,y+.126+.024*Math.cos(j),1.04,1.217,j%3?cream:cement);
      const a=f.point(u,y+.262,.812);
      for(let i=0;i<3;i++){
        const p=f.point(u+.095*Math.cos(j+i),y+.436+.192*Math.sin(j*1.922+i*.917),.878+.165*Math.sin(i+j));
        beam(b,a,p,.027,.022,green);
        beam(b,p,[p[0],p[1]+.073,p[2]],.084,.081,colors[(j+i)%4]);
      }
    }
  });
}
function assorti(c,s){
  const ring=s.ring.slice(),L=s.f[0].length;
  // The original front edge runs along the lowest tread. Move only the
  // cladding back, leaving a full-width passage up to the actual door.
  ring[0]=P(s.f[0],0,-1.544);ring[1]=P(s.f[0],L,-1.544);
  c.collision.insert([ring]);
  const main=[ring[0],ring[1],ring[2],ring[7]],groups=frames(main,s.y),[f,side,,end]=groups;
  const core={...s,ring:main,f:groups},grey='#a5a49d',navy='#2b4e87';
  walls(c,core,3.117,grey,.139,'b',.142);
  leanTo(c,core,0,3.117,3.984,'#868882',navy,.123);
  panel(c,side,0,side.length,.184,3.11,.033,'#4f8950');
  panel(c,side,side.length-.654,side.length,.184,3.11,.052,blue);
  ribs(c,side,0,side.length,.184,3.11,'#438053',.073,.216);
  panel(c,end,0,end.length,.148,3.093,.045,'#999a94');
  block(c.b,f,-.246,L+.247,3.108,3.913,-.071,.149,paint(navy));
  ribs(c,f,-.24,L+.238,3.122,3.912,navy,.164,.136,true);
  block(c.b,f,-.348,L+.347,3.509,3.628,.145,.343,paint('#1c365a'));
  block(c.b,f,-.354,L+.354,3.939,4.019,-.041,.257,blue);
  sign(c,f,8.385,3.602,.377,'АССОРТИ',3.756,.793,'rgba(0,0,0,0)','#fffaf0');
  sign(c,f,1.052,2.904,.097,'ул. ПЕРВОМАЙСКАЯ, 14Б',1.759,.188,'#2a4265','#faf9ef');
  const u=10.232;
  const top=porch(c,f,u,4.779,.438,.81,blue);
  door(c,f,11.222,top,1.161,'#989692');
  arch(c,f,11.279,top+2.227,2.068,1.057,navy);
  windowBay(c,f,8.121,1.509,1.443,.965,2,chalk,true);
  panel(c,f,9.262,9.674,1.213,2.841,.103,chalk);
  c.detail(b=>{
    for(const [x,h,col]of [[9.378,1.447,umber],[9.711,1.732,blue],[9.918,1.663,cream],[9.783,1.368,wood]])
      plane(b,f,x-.104,x+.106,h-.179,h+.161,.128,col);
    for(let i=0;i<7;i++)plane(b,f,9.278,9.616,1.961+.107*i,1.974+.107*i,.131,lead);
  });
  flowerBed(c,f);
  // The lower western annex shares one corner with the separate brick
  // substation. Only the garage-sized pair of doors on this side belongs here.
  const annex=[P(s.f[0],11.568,-6.316),ring[4],ring[5],P(s.f[0],5.415,-6.473)];
  const a=frames(annex,s.y);
  walls(c,{...s,f:a},3.116,'#ceccba',.166,'brick');
  surface(c.plaster,a[1],0,a[1].length,.091,3.122,.023,'#d5cfb9');
  flat(c,annex,s.y,3.124,'#807569','#695849',.084);
  const g=a[0],low=grade(c,g,2.25,.06)+.037;
  door(c,g,2.325,low,2.801,'#999c99',false,true);
  block(c.b,g,.867,3.781,low+2.182,low+2.382,.012,.084,cool);
  for(const x of [1.051,3.521])for(const h of [.629,1.762])
    block(c.b,g,x-.077,x+.077,low+h,low+h+.041,.092,.151,lead);
  forecourt(c,f,[[-.082,.04],[12.924,.04],[12.866,1.69],[10.018,1.699],
    [7.621,2.905],[5.304,4.066],[.73,6.382],[-.128,4.133]],'#939080');
  forecourt(c,g,[[.043,.044],[4.477,.019],[4.427,.951],[1.019,1.398]],'#9f9687');
}

// Low plants concentrate along the abandoned fronts and the ditch. The
// two former kiosks remain traversable, including through their old plots.
export function cityTradingPrepare(data){
  data.trees.push(
    [-4358.1,2781.7,1.5,6,3],[-4356.5,2781.7,1.2,6,5],[-4353.2,2785.6,6.3,5,4],
    [-4379.2,2793.778,1.5,6,1],[-4395.9,2785.8,4.7,5,2],
    [-5209.7,523.1,6.2,5,2],[-5210.9,523.4,1.6,6,3],[-5204.4,525.7,1.2,6,5],
    [-5213.4,508.3,8.9,2,2],[-5217.1,506.4,6.5,5,5],[-5222.8,511.2,1.8,6,2],
    [-5226.2,515.1,1.4,6,0],[-5228.2,514.5,1.2,6,1],[-5234.4,512.1,1.4,6,4],
    [-5235.8,511.8,1.1,6,2],[-5242.6,508.2,1.6,6,0],[-5244.1,509.3,2.1,6,3],
    [-5241.3,495.2,7.4,5,2],[-5237.5,482.1,3.9,5,2],[-5227.1,482.4,6.2,5,0],
    [-6483.4,-139.6,4.6,5,1],[-6485.7,-139.4,2.1,6,0],[-6489.7,-145.1,1.4,6,2],
    [-6493.2,-141.4,9.4,2,5],[-6492.5,-153.3,6.7,5,1],[-6479.8,-152.8,1.6,6,3],
    [-6348.6,-158.8,7.5,5,1],[-6348.2,-163.6,2.4,6,2],
    [-4047.1,1152.1,4.7,5,1],[-4046.6,1156.5,1.8,6,2],[-4034.4,1161.2,4.5,5,4],
    [-4320.4,1081.7,1.5,6,1],[-4321.9,1080.8,1.3,6,5],[-4311.2,1070.9,1.2,6,4],
    [-5086.6,479.8,8.7,2,1],[-5086.9,484.7,8.1,5,0],[-5086.1,490.1,1.8,6,3],
    [-5081.8,470.3,5.8,5,4],[-5085.2,469.1,8.7,2,0],[-5078.3,472.2,2.2,6,1],
    [-5064.6,477.7,.92,6,0],[-5063.1,480.3,1.2,6,2],
    [-4125.2,1192.8,1.5,6,4],[-4122.9,1189.2,1.2,6,2],[-4118.1,1185.3,1.1,6,3],
    [-4847.2,966.8,.97,6,1],[-4849.7,964.6,1.2,6,0],[-4841.6,956.5,.85,6,3]
  );
}

