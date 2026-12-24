// Центральный, Попово и деревни по дороге на Сёла.
// По фотографиям восстановлены отдельные фасады. Остальные виды и размеры
// надземных частей приблизительны. Привязки точек см. в west_plyos_views.json.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {lettering} from './old_materials.js';
import {col, faceAt, foundation, skin, steps, window as sash} from './ne_pol_houses.js';

const white=col('#e8e7dc'), dark=col('#413e39'), iron=col('#555a57');
const zinc=col('#a6a8a0'), oak=col('#90765a'), tar=col('#594936');
const blend=(a,b,t)=>a+(b-a)*t;

// Единая привязка стен, крылец и скатов к обследованному контуру.
// Вдоль первой стены растёт u, в глубину здания растёт v.
function frame(c,b,j=1) {
  const p=b.p, y=p.reduce((sum,a)=>sum+c.at(...a),0)/p.length;
  const axis=wallFrame(p[0],p[j],y), {bottom}=foundation(c.at,p,y);
  const at=(u,v,h=0)=>axis.point(u,h,-v);
  const xy=(u,v)=>{const [x,,z]=at(u,v);return [x,z]};
  const edge=(x,v,X,V)=>wallFrame(xy(x,v),xy(X,V),y);
  const terrain=(u,v)=>c.at(...xy(u,v))-y;
  const rect=(x,X,z,Z)=>[xy(x,z),xy(X,z),xy(X,Z),xy(x,Z)];
  const faces=p.map((_,i)=>faceAt(p,i,y));
  return {axis,y,bottom,at,xy,edge,terrain,rect,faces,w:axis.length,d:faces[1].length};
}

function walls(c,f,bottom,base,top,paint,material=c.boards,plinth='#898278') {
  skin(c.plaster,f,0,f.length,bottom,base,0,plinth,2.8,2.6);
  skin(material,f,0,f.length,base,top,0,paint,2.55,2.23);
  plane(c.detail,f,0,f.length,base-.065,base+.01,.018,col('#605b50'));
}

function pitch(c,s,rect,h,rise,roof,ends,{turn=false,over=.29,hip=0,edge=dark}={}) {
  const [l,r,a,b]=rect;
  const at=turn?(u,v,y)=>s.at(v,u,y):s.at;
  const [x,X,z,Z]=turn?[a,b,l,r]:rect;
  const m=(z+Z)/2, peak=h+rise, ridge=col(roof);
  const left=x-over, right=X+over, start=hip?x+hip:left, finish=hip?X-hip:right;
  const tl=at(start,m,peak), tr=at(finish,m,peak);
  const len=(right-left)/3.06, slant=Math.hypot(m-z+over,rise)/3.1;
  const gap=(start-left)/3.06;
  for(const v of [z-over,Z+over]) {
    const p=at(left,v,h),q=at(right,v,h);
    c.slate.quad(p,q,tr,tl,ridge,[[0,0],[len,0],[len-gap,slant],[gap,slant]]);
    c.b.quad(p,q,at(right,v,h-.12),at(left,v,h-.12),col(edge));
    const inner=v<m?z:Z;
    c.detail.quad(at(left,v,h-.12),at(right,v,h-.12),
      at(right,inner,h-.12),at(left,inner,h-.12),col(edge));
  }
  for(const [u,projected,top] of [[x,left,tl],[X,right,tr]]) {
    const p=at(projected,z-over,h),q=at(projected,Z+over,h);
    if(hip) {
      c.slate.face(p,q,top,ridge,[[0,0],[2*slant,0],[slant,Math.hypot(hip,rise)/3.1]]);
      c.b.quad(p,q,at(projected,Z+over,h-.12),at(projected,z-over,h-.12),col(edge));
    } else {
      if (ends) c.boards.face(at(u,z,h-.015),at(u,Z,h-.015),at(u,m,peak),col(ends),
        [[0,0],[(Z-z)/2.55,0],[(Z-z)/5.1,rise/2.23]]);
      for(const a of [p,q])beam(c.detail,a,top,.12,.14,col(edge));
    }
  }
  beam(c.detail,tl,tr,.15,.095,ridge);
}

function door(c,f,u,y,w,h,leaf,trim=white) {
  const a=u-w/2,b=u+w/2;
  plane(c.b,f,a-.095,b+.095,y-.035,y+h+.105,.025,col(trim));
  block(c.detail,f,a,b,y,y+h,.034,.109,col(leaf));
  if(w>1.35)plane(c.detail,f,u-.018,u+.018,y,y+h,.118,dark);
  block(c.fine,f,a+.1,a+.139,y+.87,y+1.08,.108,.166,iron);
}

function panes(c,f,centers,y,w,h,trim=white,extra={}) {
  for (const u of centers) sash(c,f,u,y,w,h,Math.round(u*109+y*13),{trim,...extra});
}

function roll(c,f,u,w,h,fill) {
  const a=u-w*.5,b=u+w*.5;
  plane(c.b,f,a-.13,b+.13,-.2,h+.14,.032,iron);
  plane(c.b,f,a,b,-.13,h,.047,col(fill));
  for(let y=.32;y<h;y+=.42)plane(c.detail,f,a,b,y,y+.025,.056,col('#777972'));
  block(c.detail,f,a+.28,a+.61,.93,.99,.062,.145,dark);
}

// Вертикальная плоскость узла на реальной высоте грунта.
function grade(c,f,u,d=0) {
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}

const models={}, sites=[];
export function detail(cell,ground,context,plan) {
  for(const b of plan.buildings) {
    const make=models[b.custom];
    if(make)make(cell(...b.p[0]),b);
  }
  for(const make of sites)make(cell,context,plan);
}


// Отдел досуга Центрального, Октябрьская, 1.
// https://bezbarierov.permkrai.ru/node/24611
// Снимки _MG_0951, _MG_0954 и _MG_0955. Пристроенный тамбур в левом
// торце, две люкарны, заколоченные окна в центре, три лицевых щипца.
const clubRed=col('#ac4538'), clubTin=col('#99413c'), skyTrim=col('#84b4ce');
function vents(c,s,u,v) {
  const f=s.edge(u-.63,v,u+.63,v);
  skin(c.boards,f,0,1.26,4.42,5.09,0,'#695538');
  plane(c.b,f,.25,1.01,4.52,5.03,.017,dark);
  for(const y of [4.57,4.76,4.95])plane(c.fine,f,.29,.97,y,y+.047,.03,zinc);
  for(const k of [-1,1]) {
    c.boards.quad(s.at(u+k*.63,v,4.42),s.at(u+k*.63,v+1.98,4.42),
      s.at(u+k*.63,v+1.98,5.11),s.at(u+k*.63,v,5.11),tar);
  }
  pitch(c,s,[u-.67,u+.67,v,v+2.16],5.08,.46,clubTin,'#614933',{turn:true,over:.15});
}

function boarded(c,f,u,w,trim,seed) {
  const a=u-w/2,b=u+w/2;
  plane(c.b,f,a-.112,b+.112,.94,2.98,.039,trim);
  plane(c.b,f,a-.04,b+.04,1.02,2.91,.06,col('#534637'));
  for(let i=0;i<6;i++) {
    const d=w/6,tone=['#bd946a','#b79063','#c3a375','#b09c73'][(i+seed)%4];
    plane(c.detail,f,a+i*d,a+(i+1)*d-.012,1.055,2.884,.077,col(tone));
  }
  for(const x of [a,u,b])block(c.detail,f,x-.029,x+.029,1.03,2.92,.074,.114,white);
  for(const y of [1.07,1.64,2.4,2.9])plane(c.detail,f,a,b,y-.03,y+.023,.116,white);
  block(c.fine,f,a-.145,b+.145,.935,1.01,.04,.2,zinc);
}

function vestibule(c,s) {
  const a=s.w, b=a+3.12, v=4.2, V=6.5;
  const face=s.edge(a,v,b,v), h=u=>3.21-.81*u/(b-a);
  const base=grade(c,face,1.99)+.043;
  for(const q of [v,V]) {
    const f=s.edge(a,q,b,q);
    c.b.quad(s.at(a,q,s.bottom),s.at(b,q,s.bottom),s.at(b,q,h(3.12)),s.at(a,q,h(0)),tar);
    for(let i=0;i<20;i++) {
      const x=.156*i,x1=x+.15;
      const color=col(['#786d5f','#7e7463','#80786b','#766e61','#756858'][i%5]);
      c.detail.quad(f.point(x,s.bottom,.012),f.point(x1,s.bottom,.012),
        f.point(x1,h(x1),.012),f.point(x,h(x),.012),color);
    }
    beam(c.b,s.at(a-.1,q,3.23),s.at(b+.18,q,2.38),.115,.14,tar);
  }
  const side=s.edge(b,v,b,V);
  skin(c.boards,side,0,side.length,s.bottom,2.44,0,'#776e5f');
  for(let i=0;i<6;i++) {
    const u=i*.585;
    beam(c.detail,s.at(a+u,v-.19,h(u)-.08),s.at(a+u,V+.19,h(u)-.08),.09,.13,tar);
  }
  c.slate.quad(s.at(a-.06,v-.215,3.26),s.at(b+.21,v-.215,2.4),
    s.at(b+.21,V+.215,2.4),s.at(a-.06,V+.215,3.26),clubTin);
  door(c,face,1.97,base,1.04,2.05,'#caba9f','#aa926e');
  block(c.detail,face,2.32,2.37,base+.86,base+1.04,.11,.19,iron);
  for(const y of [1.31,1.56]) {
    plane(c.detail,face,2.68,3,y-.104,y+.104,.029,white);
    for(let i=0;i<7;i++)plane(c.fine,face,2.7,2.97,y-.073+i*.022,y-.065+i*.022,.034,i===6?clubTin:zinc);
  }
  beam(c.fine,s.at(a+.12,v-.08,3.28),s.at(a+.21,v-.6,3.22),.044,.045,iron);
  block(c.detail,face,.09,.39,3.11,3.23,.44,.59,zinc);
  c.collision.insert([s.rect(a,b,v,V)]);
}

// Невысокая ограда из вкопанных покрышек у перекладин.
function tyre(c,f,u,r,color) {
  const y=grade(c,f,u)-.025;
  const q=(t,rho,d)=>f.point(u+rho*Math.cos(t),y+rho*Math.sin(t),d);
  const edge=r*.246, inner=r*.615;
  for(let i=0;i<12;i++) {
    const a=Math.PI*i/12,b=Math.PI*(i+1)/12;
    for(const d of [-edge,edge])
      c.detail.quad(q(a,r,d),q(a,inner,d),q(b,inner,d),q(b,r,d),color);
    for(const rho of [r,inner])
      c.detail.quad(q(a,rho,-edge),q(b,rho,-edge),q(b,rho,edge),q(a,rho,edge),
        rho===r?color:iron);
  }
}

function playground(c,s) {
  const blue=col('#4d93b3'), gold=col('#deb45a'), coral=col('#ba5841');
  const post=(u,v,h,color)=>beam(c.detail,s.at(u,v,s.terrain(u,v)-.14),s.at(u,v,h),.073,.073,color);
  const cross=(a,b,paint)=>beam(c.detail,s.at(...a),s.at(...b),.068,.068,paint);
  const tyreAxis=s.edge(4,-14.3,17,-14.3);
  for(const x of [3.9,5.56,7.22,8.88,10.54])tyre(c,tyreAxis,x,.47,col('#8bbccc'));
  for(const [u,v,width,height] of [[29.1,-10.2,3.2,1.27],[13.25,-8.4,1.95,2.13]]) {
    const h=s.terrain(u,v)+height;
    for(const x of [u,u+width])post(x,v,h,x===u?gold:coral);
    cross([u,v,h],[u+width,v,h],blue);
  }
  const y=s.terrain(7,-9.05)+1.89;
  for(const x of [4.15,6.12,8.1]) {
    for(const v of [-9.85,-8.36])post(x,v,y,x===6.12?blue:gold);
    cross([x,-9.85,y],[x,-8.36,y],blue);
  }
  for(const v of [-9.85,-8.36])cross([4.15,v,y],[8.1,v,y],blue);
  for(let i=1;i<12;i++)cross([4.15+i*.33,-9.85,y],[4.15+i*.33,-8.36,y],blue);
  for(let i=1;i<5;i++)cross([4.15,-9.85,y-.33*i],[4.15,-8.36,y-.33*i],gold);
  for(const k of [-1,1])cross([8.1,-9.1+k*.745,y],[9.4,-9.1+k*.745,y-1.86],blue);
  for(let i=1;i<5;i++)cross([8.1+.26*i,-9.845,y-.372*i],[8.1+.26*i,-8.355,y-.372*i],blue);
}

models.club=(c,b)=>{
  const s=frame(c,b,9), F=s.faces, eave=b.height;
  for(const [i,f] of F.entries()) {
    const shade=i===4?'#59483c':i===8?'#68462f':i===9?'#665344':'#684d38';
    walls(c,f,s.bottom,.39,eave,shade,i<9?c.log:c.boards);
    if(i<9) {
      const aged=['#69503c','#5d4331','#78543a','#684834','#624431','#805a40'];
      for(let j=0;j<22;j++){
        const y=.43+j*.151;
        plane(c.detail,f,.01,f.length-.01,y,y+.139,.008,col(aged[(i*2+j*5+Math.floor(j*.28))%6]));
        const cut=(.19+.34*Math.sin(i+j)*Math.sin(i+j))*f.length;
        plane(c.fine,f,cut,Math.min(f.length,cut+.28*f.length),y+.088,y+.121,.014,oak);
      }
    }
    const n=Math.ceil(f.length/3.24);
    for(let j=0;j<n;j++) {
      const u=j*f.length/n;
      block(c.detail,f,u-.038,u+.043,.39,eave,-.02,.079,i===8?skyTrim:tar);
    }
    plane(c.detail,f,0,f.length,eave-.17,eave-.06,.034,tar);
  }
  // Правое крыло и боковой скат сходятся в ендове за малым фронтоном.
  pitch(c,s,[0,s.w,1.55,13.05],eave,2.61,clubTin,'#6c4c34',{hip:4.65});
  for(const [a,d] of [[-.03,6.68],[35.01,s.w+.02]]) {
    pitch(c,s,[a,d,0,11.9],eave+.017,1.57,clubRed,'#74533a',{turn:true});
    const f=s.edge(a,0,d,0);
    block(c.detail,f,-.19,d-a+.19,eave-.08,eave+.09,.04,.41,clubRed);
    for(const u of [.07,d-a-.07])block(c.detail,f,u-.075,u+.075,.34,eave,.035,.099,skyTrim);
  }
  pitch(c,s,[15.39,27.29,-2.01,14.82],eave+.035,4.13,clubRed,'#ae4335',
    {turn:true,over:.32,edge:'#533d36'});
  for(const x of [8.58,32.08])vents(c,s,x,2.75);
  panes(c,F[0],[2.69,4.02],1.03,1.12,1.75,'#c1cecc',{civic:true});
  for(const u of [1.28,3.87,6.59])boarded(c,F[2],u,1.1,skyTrim,2);
  for(const u of [3.08,8.41])boarded(c,F[4],u,1.05,u>6?skyTrim:zinc,1);
  for(const u of [.33,1.96,5.87,9.62,11.56])
    block(c.detail,F[4],u-.072,u+.072,.38,eave,-.005,.134,col('#776454'));
  for(const y of [.68,1.23,2.02,2.18,2.34,3.44])
    plane(c.fine,F[4],.05,11.76,y,y+.036,.026,col('#8d7966'));
  panes(c,F[6],[1.15,6.04],1.06,1.21,1.89,white,{civic:true});
  skin(c.boards,F[6],2.87,4.64,1.22,3.04,.033,'#916644');
  panes(c,F[8],[3.22],1.09,2.6,1.88,white,{sashes:3,civic:true});
  for(const [i,row] of [[10,[1.7,4.5,7.8,11.2]],[12,[1.5,4.2,8.1,10.9]],
    [14,[1.5,4.28,8.14,11.32]],[15,[3,5.9,10.6]]])
    panes(c,F[i],row,1.06,1.12,1.76,'#c7c8b6',{civic:true});
  vestibule(c,s);
  playground(c,s);
};

// Попово. Тёмные брёвна под остатками наружной обшивки. Разрывы кровли
// и перекос клетки под главкой видны на летнем снимке.
// https://www.vitaboyarsh.ru/nazvaniya/chasovni/chasovnya_v_derevne_popovo.html
// https://www.liveinternet.ru/users/7313187/post508695656/
const weathered=['#71655a','#554b42','#584f46','#63584b','#827767','#655747'].map(v=>col(v));

function timberHead(c,s,u,v,y) {
  const at=(x,z,h)=>s.at(u+x+.049*h,v+z-.014*h,y+h);
  const r=.76, shade=col('#463e35');
  for(const x of [-r,r])for(const z of [-r,r]) {
    beam(c.b,at(x,z,-.85),at(x,z,2.61),.143,.142,tar);
    beam(c.b,at(x,z,2.58),at(0,0,3.3),.11,.12,shade);
    beam(c.detail,at(x,0,2.53),at(0,0,3.26),.073,.081,tar);
  }
  for(const sign of [-1,1]) {
    for(const side of [0,1]) {
      const pt=(a,h,d=0)=>side?at(a,sign*(r+d),h):at(sign*(r+d),a,h);
      for(let i=-4;i<12;i++) {
        if((i===3||i===4||i===9)&&side===1)continue;
        if((i===3||i===5||i===8)&&side===0)continue;
        const h=i*.21, j=side*2+i+9, dy=Math.cos(j*2.2)*.035;
        c.b.quad(pt(-r-.036,h,.038),pt(r+.037,h+dy,.038),
          pt(r+.04,h+.184+dy,.038),pt(-r-.035,h+.184,.038),weathered[j%6]);
      }
      for(const h of [0,2.5])beam(c.detail,pt(-r-.1,h),pt(r+.1,h),.1,.107,shade);
      if(sign<0)c.detail.face(pt(.33,2.56),pt(.78,2.59),at(0,0,3.32),weathered[1]);
    }
  }
  // Сохранившаяся деревянная луковица с открытым навершием.
  const profile=[[3.17,.13],[3.38,.18],[3.46,.34],[3.65,.4],[3.82,.32],[4.01,.19],[4.28,.083],[4.36,.062]];
  for(let j=1;j<profile.length;j++) {
    const ring=(i,k)=>{
      const [h,rho]=profile[k],a=i*Math.PI/6;
      return at(rho*Math.cos(a),rho*Math.sin(a),h);
    };
    for(let i=0;i<12;i++)c.b.quad(ring(i,j-1),ring(i+1,j-1),ring(i+1,j),ring(i,j),
      i%3?shade:col('#544c42'));
  }
}

models.chapel=(c,b)=>{
  const s=frame(c,b), {w,d,faces:F}=s, half=d/2;
  const y=b.height, peak=y+b.rise;
  const at=(u,v,h)=>s.at(u,v,h-.033*u+.018*v);
  for(const [i,f] of F.entries()) {
    const paint=i===3?'#514131':'#5a4939';
    skin(c.log,f,0,f.length,s.bottom,y,0,paint,3.4,2.3);
    if(i===3)continue;
    const n=18;
    for(let j=0;j<n;j++) {
      if(i===0&&[2,3,7,8].includes(j))continue;
      const a=.12+j*.18;
      const upper=i===0&&j===15?w-1.65:f.length-.02;
      plane(c.detail,f,.03,upper,a,a+.159,.024,weathered[(i+3*j+Math.floor(j*.33))%6]);
    }
    for(const u of [.16,f.length-.16])block(c.detail,f,u-.088,u+.083,.03,y,.012,.098,weathered[4]);
  }
  for(const i of [0,2]) {
    const f=F[i];
    for(const u of [1.76,4.46,7.15]) {
      const l=u-.37,r=u+.37;
      plane(c.b,f,l-.07,r+.07,1.02,2.4,.044,weathered[4]);
      plane(c.b,f,l,r,1.08,2.34,.052,col('#27241e'));
      for(const y of [1.05,2.36])block(c.detail,f,l-.13,r+.13,y,y+.095,.051,.145,weathered[5]);
      if(u<3&&i===0)continue;
      for(let j=0;j<4;j++){
        const x=l+j*.185;
        plane(c.detail,f,x,x+.16,1.11,2.32,.071,weathered[(j+i+1)%6]);
      }
      if(u===4.46)beam(c.detail,f.point(l,1.24,.092),f.point(r,1.29,.093),.092,.105,tar);
    }
  }
  for(const j of [1,3]) {
    const f=F[j];
    for(let k=0;k<9;k++){
      const u=.26*k,h=y+.16*k-.12;
      if(j===3&&k===7)continue;
      plane(c.b,f,u,d-u,h,h+.15,.025,weathered[(j+k)%6]);
    }
    if(j===3) for(let k=0;k<14;k++) for(const u of [.041,d-.041])
      block(c.detail,f,u-.09,u+.092,k*.23+.054,k*.23+.24,-.02,.12+(k%3)*.041,tar);
  }
  for(const sign of [-1,1]) {
    const point=(u,t,dy=0)=>at(u,half+sign*t*(half+.38),blend(peak,y-.13,t)+dy);
    for(let j=0;j<=10;j++) {
      const u=w*j/10;
      beam(c.detail,point(u,0,-.064),point(u,1.025,-.064),.11,.127,weathered[1]);
    }
    for(const t of [.02,.43,.84,.98])
      beam(c.detail,point(-.25,t,-.043),point(w+.25,t,-.043),.105,.12,tar);
    for(let i=0;i<42;i++) {
      const k=i*.815+sign,a=-.32+(w+.64)*i/42,l=a+.215;
      const broken=sign<0&&i>=16&&i<33;
      if(broken&&i%5<2)continue;
      const slide=broken?(i%4)*.205:Math.sin(k)*.052;
      const t=broken?slide:Math.max(0,slide*.54);
      const r=broken?1+slide*.86:1+Math.cos(k*2.1)*.041;
      c.b.quad(point(a,t),point(l,t,.012),point(l+.08*slide,r,.013),
        point(a+.08*slide,r+.008),weathered[(i+sign+6)%6]);
    }
    for(const u of [-.26,w+.26])
      beam(c.b,point(u,0,.05),point(u,1.06,.04),.139,.169,weathered[3]);
  }
  beam(c.detail,at(.1,half,peak+.04),at(w-1.05,half,peak+.04),.156,.134,weathered[1]);
  timberHead(c,s,1.92,half,peak-.11);
};

// Две дачи в Плёсо. Привязка по форме кровель и соседним постройкам.
// https://uralstalker.com/komandirovka-uralskogo-sledopyta-7/ — DSCN4476.
const cocoa=col('#473830');
models.brown=(c,b)=>{
  const s=frame(c,b), {w,d,faces:F}=s;
  for(const [i,f] of F.entries()) {
    walls(c,f,s.bottom,.51,b.height,cocoa);
    for(const x of [.095,f.length-.095])
      block(c.detail,f,x-.077,x+.077,.4,b.height,.018,.075,col('#3a302a'));
    if(i===2||i===3) {
      for(const y of [1.14,3.91])panes(c,f,[2.2,f.length-2.2],y,1.09,1.28,white);
    } else if(i===1) {
      panes(c,f,[1.7,6.82],1.16,1.09,1.25);
      panes(c,f,[1.83,4.31,6.95],3.93,1.06,1.29);
      door(c,f,4.38,.58,1.03,2.06,'#655039');
      steps(c,f,4.38,.58,1.68,2.22,{landing:.85,rails:'#60483a'});
      block(c.detail,f,3.4,5.38,2.81,2.92,0,1.14,dark);
    } else panes(c,f,[2.4,6.4],4.01,1.13,1.17);
  }
  pitch(c,s,[0,w,0,d],b.height,b.rise,'#514a48','#493932',{turn:true,over:.36,edge:'#3c322f'});
  block(c.detail,F[1],1.32,1.77,6.62,8.1,-2.26,-1.8,col('#735147'));
  block(c.detail,F[1],1.28,1.82,8.09,8.22,-2.31,-1.76,iron);
};

models.brownWing=(c,b)=>{
  const s=frame(c,b), {w,d}=s;
  for(const [i,f] of s.faces.entries()) {
    walls(c,f,s.bottom,.42,b.height,cocoa);
    if(i===1)door(c,f,2.74,.43,.97,2.12,'#604a3a');
    if(i===0||i===3)panes(c,f,[2.03,5.98],1.03,1.09,1.26);
  }
  pitch(c,s,[0,w,0,d],b.height,1.96,'#514847','#503a2e',{over:.23});
};

// DSCN4479. Лестница из двора, кирпичные арки по краям цоколя,
// открытые веранды под шатрами и выступающая бревенчатая мансарда.
// https://uralstalker.com/komandirovka-uralskogo-sledopyta-6/
const cedar=col('#c5915f'), cherry=col('#884b3e'), deckPaint=col('#775135');
function brickPortal(c,f,u,r,spring) {
  const trim=col('#b9ad98'), shadow=col('#292a27');
  const arch=(a,t,q)=>f.point(u+t*Math.cos(a),spring+t*Math.sin(a),q);
  plane(c.b,f,u-r-.13,u+r+.13,-.08,spring,.021,trim);
  plane(c.b,f,u-r,u+r,-.08,spring,.042,shadow);
  for(let i=0;i<16;i++) {
    const a=Math.PI*i/16,b=Math.PI*(i+1)/16;
    c.b.face(f.point(u,spring,.046),arch(a,r,.046),arch(b,r,.046),shadow);
    c.detail.quad(arch(a,r,.05),arch(a,r+.13,.05),arch(b,r+.13,.05),arch(b,r,.05),trim);
  }
  for(const x of [u-r-.08,u+r+.08])block(c.detail,f,x-.046,x+.046,0,spring,.03,.075,trim);
}

function logCorners(c,f,lo,hi) {
  for(const u of [.08,f.length-.08]) {
    for(let k=0;k<Math.floor((hi-lo)/.263);k++) {
      const y=lo+.263*k;
      block(c.detail,f,u-.105,u+.105,y,y+.223,-.018,k%2?.18:.264,
        k%3?col('#ca9b67'):col('#b88453'));
    }
  }
}

function baluster(c,f,l,r,y,d) {
  for(const h of [.16,.94])beam(c.detail,f.point(l,y+h,d),f.point(r,y+h,d),.105,.097,deckPaint);
  for(let i=0;i<=4;i++) {
    const x=blend(l,r,i/4);
    block(c.detail,f,x-.054,x+.054,y,y+1.03,d-.06,d+.06,deckPaint);
  }
  for(let i=0;i<4;i++) {
    const a=blend(l,r,i/4),b=blend(l,r,(i+1)/4);
    for(const h of [.18,.88])
      beam(c.fine,f.point(a,y+h,d),f.point(b,y+1.06-h,d),.066,.057,oak);
  }
}

models.dacha=(c,b)=>{
  const s=frame(c,b),{w,d,at}=s, h=b.height, veranda=2.85, face=d-5.15;
  const base=col('#ac6f59'), framePaint=col('#725642');
  for(const [i,f] of s.faces.entries()) {
    skin(c.brick,f,0,f.length,s.bottom,veranda,0,base,2.86,2.73);
    block(c.detail,f,0,f.length,veranda-.13,veranda+.02,-.025,.09,col('#a99e8e'));
    if(i===2) {
      for(const u of [2.1,w-2.1])brickPortal(c,f,u,1.16,1.16);
      roll(c,f,w*.55,2.7,2.28,'#aaa89d');
    } else if(i!==0) {
      for(let j=2.5;j<f.length-1;j+=4.45) {
        plane(c.b,f,j-.47,j+.47,1.69,2.16,.023,iron);
        plane(c.b,f,j-.39,j+.39,1.78,2.09,.032,dark);
      }
    }
  }
  const main=s.rect(0,w,0,face), F=main.map((_,i)=>faceAt(main,i,s.y));
  for(const [i,f] of F.entries()) {
    skin(c.log,f,0,f.length,veranda,h,0,cedar,2.5,2.53);
    logCorners(c,f,veranda,h);
    if(i===2) {
      for(const u of [1.35,3.31,w-1.35,w-3.31])
        panes(c,f,[u],3.52,1.14,1.81,framePaint);
      panes(c,f,[1.85,3.58,w-1.85,w-3.58],6.58,1.05,1.46,framePaint);
    } else {
      const row=i===0?[2.34,5.95,9.45,13.05]:[2.15,5.52,9.16,12.43,15.27];
      for(const y of [3.64,6.57])panes(c,f,row,y,1.2,1.68,framePaint);
      if(i!==0)panes(c,f,[7.42,10.12],9.06,1.04,1.88,framePaint);
    }
  }
  pitch(c,s,[0,w,0,face],h,b.rise,'#855649',cedar,{over:.45,edge:'#644536'});
  // Плоская рама мансардного окна лежит в скате.
  const skylight=(x,t,dy)=>at(x,face+.45-t*(face/2+.45),h+t*b.rise+dy);
  for(const [x,X,a,A,y,k] of [[11.3,12.68,.33,.58,.038,iron],[11.41,12.57,.34,.57,.073,col('#43505a')]])
    c.detail.quad(skylight(x,a,y),skylight(X,a,y),skylight(X,A,y),skylight(x,A,y),k);
  const front=s.faces[2];
  // Цокольная терраса и два шатра с тонкими наружными стойками.
  block(c.b,front,0,w,veranda-.03,veranda+.025,-5.18,.01,col('#a69275'));
  for(const a of [0,w-4.32]) {
    const e=a+4.32;
    for(const x of [a+.3,e-.3]) {
      block(c.detail,front,x-.214,x+.214,veranda,veranda+.83,-.55,-.12,col('#9b5e4d'));
      block(c.detail,front,x-.086,x+.086,veranda+.83,5.59,-.41,-.23,framePaint);
      block(c.detail,front,x-.27,x+.27,veranda+.81,veranda+.9,-.62,-.06,col('#c3b4a0'));
    }
    beam(c.detail,front.point(a,5.51,-.18),front.point(e,5.51,-.18),.15,.16,framePaint);
    pitch(c,s,[a,e,face,d],5.56,1.22,cherry,null,{turn:true,hip:2.03,over:.39,edge:zinc});
    for(const x of [a+.3,e-.3]) {
      beam(c.detail,front.point(x,3.96,-.38),front.point(x,3.96,-4.92),.093,.096,framePaint);
      block(c.detail,front,x-.064,x+.064,veranda,5.54,-3.26,-3.14,framePaint);
    }
    if(a>0)baluster(c,front,a+.43,e-.37,veranda,-.34);
  }
  const l=4.28,r=w-4.28,porch=s.edge(r,d-1.16,l,d-1.16);
  for(const x of [l,r]) {
    const f=s.edge(x,face,x,d-1.16);
    skin(c.log,f,0,f.length,veranda,7.42,0,cedar);
    logCorners(c,f,veranda,7.4);
  }
  skin(c.log,porch,0,r-l,veranda,7.45,0,cedar,2.63,2.55);
  logCorners(c,porch,veranda,7.42);
  door(c,porch,(r-l)/2,veranda+.06,1.64,2.37,'#624738',framePaint);
  panes(c,porch,[1.33,r-l-1.33],3.43,1.39,1.87,framePaint);
  block(c.b,porch,-.17,r-l+.17,5.92,6.13,-.04,1.26,deckPaint);
  skin(c.log,porch,-.05,r-l+.05,6.1,7.24,1.24,cedar);
  plane(c.b,porch,1.64,r-l-1.64,6.52,7.12,1.273,deckPaint);
  for(const x of [.08,r-l-.08])
    block(c.detail,porch,x-.12,x+.12,6.07,7.42,.97,1.2,deckPaint);
  const balcony=s.edge(r,d-1.39,l,d-1.39);
  plane(c.b,balcony,.93,r-l-.93,7.22,9.42,.031,col('#463932'));
  panes(c,balcony,[(r-l)/2],9.66,1.73,1.21,framePaint);
  for(const x of [.015,r-l-.015]) {
    const f=s.edge(l+x,d-1.39,l+x,d+.12);
    skin(c.log,f,0,1.51,6.12,7.45,0,cedar);
  }
  const gable=s.edge(r,d+.13,l,d+.13);
  for(const x of [-.03,r-l+.03])block(c.detail,gable,x-.08,x+.08,7.34,7.64,-2.25,.04,deckPaint);
  beam(c.detail,gable.point(.12,7.44),gable.point(r-l-.12,7.44),.13,.15,deckPaint);
  pitch(c,s,[l-.4,r+.4,11.25,d-.18],7.45,5.39,'#69443d',null,{turn:true,over:.47,edge:'#674236'});
  c.boards.face(balcony.point(-.4,7.44),balcony.point(r-l+.4,7.44),balcony.point((r-l)*.5,12.84),
    col('#554033'),[[0,0],[3,0],[1.5,2.3]]);
  for(const y of [9.46,11.07]){
    const inset=y<10?.84:2.26;
    beam(c.detail,balcony.point(inset,y,.079),balcony.point(r-l-inset,y,.079),.106,.126,deckPaint);
  }
  // Открытый верх мансарды и лестница, оставленная на правом скате.
  for(const x of [1.02,r-l-1.02]){
    block(c.detail,balcony,x-.054,x+.054,7.12,9.65,.044,.142,deckPaint);
  }
  for(const y of [7.18,7.36,8.32])
    beam(c.detail,gable.point(.18,y,-.15),gable.point(r-l-.18,y,-.15),.105,.113,deckPaint);
  const ladder=(t,q)=>at(w*.5+4.33*t,d-2.45+q,12.965-5.39*t);
  for(const q of [-.28,.28])beam(c.detail,ladder(-.03,q),ladder(.968,q),.058,.082,zinc);
  for(let i=0;i<18;i++)beam(c.detail,ladder(.051*i,-.29),ladder(.051*i,.29),.062,.045,oak);
  const stepsAt=4.84;
  steps(c,front,stepsAt,veranda+.035,1.84,6.66,
    {landing:.88,tread:.305,deck:'#735c45',edge:'#a4896d',rails:'#654e3b'});
};

// Плёсо. Для понтона у Береговой взята позиция Google. На снимке Esri
// 2023 года его оттянуло западнее. Размеры остальных настилов по кромкам
// на двух снимках, высота и устройство опор условны.
const landings=[
  // начало, конец, ширина сходней, длина сходней, ширина площадки, вид
  [[-29719,12624],[-29725,12603],1.8,4.4,6.35,'pontoon'],
  [[-29312,12401],[-29323,12381],1.85,13.9,3.1,'white'],
  [[-30508,13270],[-30514,13251],1.21,12.1,2.04,'light'],
  [[-30488,13264],[-30492,13255],1.34,6.2,1.69],
  [[-30388,13201],[-30395,13189],1.18,8.6,1.53],
  [[-30137,13017],[-30144,13007],1.43,5.97,1.65,'light'],
  [[-30155,13036],[-30164,13023],1.3,10.7,1.95],
  [[-30038,12932],[-30044,12925],1.3,4.25,4.4,'red']
];
const planks=['#b4a589','#a39176','#ab9479','#a19076','#a28b6f','#ac9b7c'].map(col);
const piling=col('#655542'), mooring=col('#60594e');

function canopy(c,f,left,right,y,q,r,metal) {
  const eave=y+2.23,rise=.58, paint=col(metal);
  for(const q1 of [q-r,q+r]){
    for(const s of [left,(left+right)*.5,right]) {
      block(c.detail,f,s-.056,s+.056,y-.091,eave,q1-.056,q1+.056,iron);
      beam(c.detail,f.point(s,eave-.34,q1),f.point(s,eave+.18,blend(q1,q,.23)),.057,.069,iron);
    }
    beam(c.detail,f.point(left,eave-.046,q1),f.point(right,eave-.046,q1),.09,.105,iron);
    const d=q1+(q1>q?.185:-.185);
    const p=(u,v,h=0)=>f.point(u,eave+h,v);
    c.slate.quad(p(left-.22,d),p(right+.22,d),p(right+.22,q,rise),p(left-.22,q,rise),
      paint,[[0,0],[(right-left)/3.1,0],[(right-left)/3.1,.79],[0,.79]]);
    for(const s of [left-.22,right+.22])beam(c.b,p(s,d),p(s,q,rise),.088,.11,paint);
  }
  for(const s of [left,right])beam(c.detail,f.point(s,eave-.038,q-r),f.point(s,eave-.038,q+r),.08,.09,iron);
}

function launch(c,f,x,q,L,B,cabin=false) {
  // Мелкосидящая лодка у левого борта. Общий контур по снимку.
  const body=col('#366c8c'),rail=col('#cddee3'), deck=col('#698ca2');
  const lines=[[0,.77,.4],[.26,.96,.37],[.57,1,.4],[.77,.85,.45],[.91,.49,.55],[1,.04,.69]];
  const at=(i,side,h=0,s=1)=>{
    const [t,r,y]=lines[i];
    return f.point(x+t*L,y+h,q+side*r*B*.5*s);
  };
  for(let i=1;i<lines.length;i++) {
    for(const side of [-1,1]){
      c.b.quad(at(i-1,side),at(i,side),at(i,side,-.92,.68),at(i-1,side,-.92,.68),body);
      beam(c.detail,at(i-1,side),at(i,side),.073,.073,rail);
      c.detail.quad(at(i-1,side),at(i,side),at(i,side,-.26,.8),at(i-1,side,-.26,.8),deck);
    }
    const p=(j,k)=>i>3?at(j,k,-.041):at(j,k,-.26,.8);
    c.b.quad(p(i-1,-1),p(i,-1),p(i,1),p(i-1,1),i===4?rail:deck);
  }
  c.b.quad(at(0,-1),at(0,1),at(0,1,-.76),at(0,-1,-.76),body);
  for(const d of [.22,.43,.65])
    block(c.detail,f,x+L*d,x+L*d+.22,.287,.37,q-B*.43,q+B*.43,oak);
  block(c.detail,f,x-.3,x+.04,.22,.64,q-.18,q+.18,dark);
  if(cabin) {
    const a=x+L*.32,b=x+L*.68;
    block(c.b,f,a,b,.31,1.19,q-.38*B,q+.38*B,rail);
    block(c.detail,f,a+.15,b+.019,.76,1.11,q-.39*B,q+.39*B,col('#425a64'));
    for(const u of [a+.19,a+(b-a)*.5,b-.06])
      block(c.detail,f,u-.051,u+.051,.74,1.135,q-.40*B,q+.40*B,rail);
    block(c.b,f,a-.15,b+.065,1.15,1.27,q-.4*B,q+.4*B,rail);
  }
}

// Та же плоскость для шага по настилу и для экспорта desktop.
// Высоты в метрах относительно нуля сцены.
function walkSpan(context,a,b,width,y,Y) {
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  const t=(x,z)=>((x-a[0])*dx+(z-a[1])*dz)/L;
  context.bridges.push({a,b,width,lift:0,
    contains(x,z){
      const u=t(x,z);
      return u>=-.038&&u<=L+.038&&Math.abs((x-a[0])*dz-(z-a[1])*dx)<=width*.5*L;
    },
    heightAt(x,z){return blend(y,Y,Math.max(0,Math.min(1,t(x,z)/L)))}
  });
}
// Камское водохранилище в Плёсо имеет ту же отметку, что и у Куликово.
const plyosWater=-9.6;
function landing(c,context,[start,tip,narrow,hinge,wide,kind]) {
  const level=plyosWater, axis=wallFrame(start,tip,level);
  const length=axis.length, dx=-axis.nz,dz=axis.nx;
  const xy=(u,v=0)=>[start[0]+u*dx+v*dz,start[1]+u*dz-v*dx];
  const top=kind==='pontoon'?.56:kind==='red'?.52:.46;
  const heel=Math.max(.24,c.at(...start)-level+(kind==='white'?.176:.108));
  const part=(from,to,width,ya,yb,isRamp=false)=>{
    const a=xy(from),b=xy(to), span=to-from, r=width*.5;
    const at=u=>blend(ya,yb,Math.max(0,Math.min(1,u/span)));
    const pos=(u,q,y=0)=>axis.point(u,at(u-from)+y,q);
    walkSpan(context,a,b,width,level+ya,level+yb);
    const floating=kind==='pontoon'&&!isRamp;
    beam(c.b,pos(from,0,-.084),pos(to,0,-.084),width,.119,piling);
    const boards=Math.ceil(span/(floating?.228:.183));
    for(let i=0;i<boards;i++) {
      const l=from+span*i/boards,h=l+span/boards-.012;
      const color=!isRamp&&kind==='light'?planks[i%2?0:5]:planks[(i*7+boards)%6];
      c.detail.quad(pos(l,-r),pos(h,-r),pos(h,r),pos(l,r),color);
    }
    for(const side of [1,-1]) {
      const q=side*(r-.111),n=Math.ceil(span/3.7);
      beam(c.b,pos(from,q,-.159),pos(to,q,-.159),.143,.142,piling);
      if(floating) {
        block(c.b,axis,from,to,-.32,ya-.162,q-.186,q+.186,col('#434948'));
        for(const u of [from+.38,to-.38]) {
          block(c.detail,axis,u-.091,u+.091,ya,ya+.18,q-.073,q+.073,iron);
          block(c.detail,axis,u-.142,u+.142,ya+.162,ya+.205,q-.077,q+.077,zinc);
        }
      } else {
        for(let i=0;i<n;i++) {
          const u=from+(i+.96)*span/n;
          beam(c.detail,axis.point(u,-1.62,q),pos(u,q,.092),.145,.145,piling);
        }
      }
      if(isRamp&&(kind==='pontoon'||kind==='white')) {
        const count=Math.ceil(span/2.4);
        for(let i=0;i<=count;i++) {
          const u=from+span*i/count;
          beam(c.detail,pos(u,q,-.111),pos(u,q,.83),.048,.048,iron);
        }
        for(const y of [.43,.83])beam(c.detail,pos(from,q,y),pos(to,q,y),.048,.048,zinc);
      }
    }
  };
  part(0,hinge,narrow,heel,top,true);
  if(kind==='pontoon') {
    part(hinge,length-5.72,wide,top,top);
    part(length-5.72,length,3.52,top,top);
    canopy(c,axis,hinge+.26,length-6.07,top,-1.14,1.83,'#e0e3e1');
    launch(c,axis,5.38,4.44,8.65,2.27,true);
    for(const u of [6,12.5]) {
      beam(c.fine,axis.point(u,top+.09,wide*.49),axis.point(u+.73,.38,3.59),.026,.026,mooring);
    }
  } else {
    part(hinge,length,wide,top,top);
    if(kind==='white')canopy(c,axis,hinge+.29,length-1.01,top,0,1.39,'#d5d8d4');
    if(kind==='red')canopy(c,axis,hinge+.155,length-.18,top,0,2.066,'#a24531');
  }
}
sites.push((cell,context)=>{
  for(const landingInfo of landings)landing(cell(...landingInfo[0]),context,landingInfo);
  // Вдоль кромки мыса на летнем снимке виден ещё один вытянутый корпус.
  const a=[-29377,12422],b=[-29331,12402],c=cell(...a);
  const bank=wallFrame(a,b,plyosWater);
  launch(c,bank,8.8,2.28,20.1,3.74,true);
});


// Байкалово. Пара длинных светоаэрационных фонарей и узкое поперечное
// крыло на южном корпусе читаются на спутниковых снимках. Фасады условны.
const farmTrim=col('#82786a');
function cattleShed(c,b){
  const s=frame(c,b),{w,d}=s,h=b.height,rise=b.rise,mid=d*.5;
  const south=b.custom==='farmSouth', stone=col(south?'#84766b':'#90867b');
  for(const [i,f] of s.faces.entries()){
    walls(c,f,s.bottom,.72,h,b.wall,c.brick,stone);
    if(i%2) {
      for(const u of [d*.23,d*.77])roll(c,f,u,3.65,3.22,i===3?'#797461':'#89887b');
      if(i===3)door(c,f,mid,.055,1.16,2.13,'#546260',farmTrim);
      else panes(c,f,[mid],2.35,1.87,1.14,farmTrim);
      for(let j=-3;j<=3;j++)plane(c.detail,f,mid-1.7,mid+1.7,h+.67+j*.096,h+.726+j*.096,.031,iron);
    } else {
      const bays=Math.round(w/3.02);
      for(let j=0;j<bays;j++){
        const u=(j+.5)*w/bays;
        if(south&&i===0&&u>36.3&&u<50.6)continue;
        if((j===6&&i===0&&!south)||(j===bays-6&&i===2)) {
          roll(c,f,u,2.76,2.85,'#7e705e');
        }else{
          const a=u-1.04,b=u+1.04;
          plane(c.b,f,a-.085,b+.085,2.34,3.63,.019,farmTrim);
          plane(c.b,f,a,b,2.42,3.55,.026,col((j+i)%9?'#626767':'#998d78'));
          for(const v of [u-.34,u+.34])plane(c.detail,f,v-.025,v+.025,2.42,3.55,.036,zinc);
          plane(c.detail,f,a,b,3.17,3.21,.041,zinc);
          block(c.detail,f,a-.106,b+.106,2.325,2.397,.01,.118,col('#9a9588'));
        }
      }
      for(let j=1;j<bays;j+=2){
        const u=w*j/bays;
        if(south&&i===0&&u>37.5&&u<49.6)continue;
        block(c.detail,f,u-.092,u+.092,.07,h,-.025,.13,stone);
      }
      plane(c.b,f,0,w,h-.23,h-.06,.038,stone);
    }
  }
  pitch(c,s,[0,w,0,d],h,rise,b.roof,b.wall,{over:.51,edge:zinc});
  const peak=h+rise;
  for(let j=1;j<Math.floor(w/5);j++){
    const u=j*5;
    for(const v of [-.51,d+.51])beam(c.detail,s.at(u,v,h+.012),s.at(u,mid,peak+.012),.075,.032,zinc);
  }
  block(c.b,s.axis,1.9,w-1.9,peak-.264,peak+.44,-mid-.93,-mid+.93,iron);
  for(let u=2;u<w-1.88;u+=2.85)
    block(c.detail,s.axis,u-.061,u+.06,peak-.23,peak+.49,-mid-.96,-mid+.96,zinc);
  pitch(c,s,[1.79,w-1.79,mid-.99,mid+.99],peak+.43,.29,'#a3a49c',iron,{over:.23});
}
models.farmNorth=cattleShed;
models.farmSouth=cattleShed;
models.farmWing=(c,b)=>{
  const s=frame(c,b),{w,d,faces}=s;
  for(const [i,f] of faces.entries()){
    walls(c,f,s.bottom,.5,b.height,b.wall,c.brick);
    if(i===0)roll(c,f,4.54,3.71,2.99,'#957a5f');
    if(i===3)door(c,f,7.52,.076,1.35,2.21,iron);
    if(i!==2)panes(c,f,i===0?[9.2]:[2.35,4.86,10.72],1.92,1.52,1.16,farmTrim);
  }
  pitch(c,s,[0,w,0,d+3.32],b.height,b.rise,b.roof,b.wall,{turn:true,over:.39});
};

// Борт хозяйственной ёмкости. Поверхность со слежавшейся коркой лежит
// внутри чёрной обкладки на склоне. В реку этот участок не входит.
sites.push((cell,context,plan)=>{
  const rim=plan.clear[0],c=cell(-29515,16220), center=[-29523,16228];
  const ground=(x,z,h)=>[x,c.at(x,z)+h,z];
  const earth=['#927955','#998565','#907959','#8d795a'].map(col);
  const darkSkin=['#453629','#493929','#493826','#423426'].map(col);
  const silt=['#4b3833','#503a33','#4a352f','#523b33'].map(col);
  const sample=(p,k,h)=>ground(blend(center[0],p[0],k),blend(center[1],p[1],k),h);
  const vertex=(a,b,t)=>a.map((v,k)=>blend(v,b[k],t));
  for(const [j,a] of rim.entries()){
    const b=rim[(j+1)%rim.length],m=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/5.5);
    for(let k=0;k<m;k++){
      const p=vertex(a,b,k/m),q=vertex(a,b,(k+1)/m),t=(3*j+k)%4;
      const facet=(x,h,X,H,tone)=>c.b.quad(sample(p,x,h),sample(q,x,h),sample(q,X,H),sample(p,X,H),tone);
      facet(1,-.034,.952,.426,earth[t]);
      facet(.952,.426,.923,.478,earth[(t+1)%4]);
      facet(.923,.478,.875,.117,col('#39342f'));
      for(let n=1;n<=9;n++) {
        const d=.0875*n, test=sample(p,d,0);
        const color=(test[0]-center[0])*.875+(test[2]-center[1])*.484< -14?silt:darkSkin;
        facet(d,.117,d+.0875,.117,color[(t+n)%4]);
      }
      c.b.face(sample(p,.0875,.117),sample(q,.0875,.117),ground(...center,.117),darkSkin[t]);
    }
  }
  c.collision.insert([rim]);
});


// Центральный. П-образный корпус с двором, открытым на северо-запад,
// сохранился на июльском снимке 2007 года. Назначение здания неизвестно.
models.courtyard=(c,b)=>{
  const s=frame(c,b,5),{w,faces:F}=s,h=b.height,yard=9.6,back=17.5;
  for(const [i,f] of F.entries()){
    walls(c,f,s.bottom,.42,h,b.wall);
    const n=Math.round(f.length/3.1);
    const units=Array.from({length:n},(_,j)=>(j+.5)*f.length/n);
    const row=units.filter(u=>i!==6||Math.abs(u-f.length/2)>2.3);
    panes(c,f,row,1.04,1.26,1.76,'#d9dfcc',{civic:true});
    for(const u of [0,f.length-.095])
      block(c.detail,f,u-.038,u+.128,.34,h,-.035,.11,col('#baa585'));
  }
  const front=F[6],center=front.length*.5;
  for(const y of [2.94,3.29])plane(c.detail,front,0,w,y,y+.085,.059,oak);
  door(c,front,center,.462,1.77,2.46,'#665444','#cab893');
  steps(c,front,center,.461,2.38,2.55,{deck:'#7c654b',edge:'#937655',rails:'#77614c'});
  for(const u of [center-1.25,center+1.25]){
    block(c.detail,front,u-.071,u+.071,.33,3.17,1.12,1.25,tar);
    beam(c.detail,front.point(u,2.87,.21),front.point(u,3.12,1.31),.085,.09,oak);
  }
  const awning=s.edge(w*.5+1.36,back+1.5,w*.5-1.36,back+1.5);
  c.boards.face(awning.point(0,3.15),awning.point(2.72,3.15),awning.point(1.36,3.79),tar);
  pitch(c,s,[w*.5-1.38,w*.5+1.38,back-.21,back+1.55],3.13,.68,b.roof,null,{turn:true,over:.19});
  pitch(c,s,[0,w,yard,back],h,b.rise,b.roof,b.wall,{over:.39});
  for(const [l,r] of [[0,7.4],[w-7.9,w]]) {
    pitch(c,s,[l,r,0,13.26],h+.018,b.rise-.06,b.roof,b.wall,{turn:true,over:.37});
    const mid=(l+r)/2;
    panes(c,s.edge(l,0,r,0),[(r-l)*.5],h+.31,.85,1.09,'#bea67f');
    block(c.brick,s.axis,mid-.28,mid+.28,h+1.27,h+3.12,-8.72,-8.08,col('#a5755c'));
    block(c.detail,s.axis,mid-.37,mid+.37,h+3.09,h+3.21,-8.81,-7.99,iron);
  }
};

// Продольный контур у развилки Октябрьской. На зимнем снимке уже виден
// сетчатый план без крыши, к 2023 году обрушена середина длинной стены.
models.shell=(c,b)=>{
  const s=frame(c,b),{w,d,at}=s;
  const stone=['#978a7d','#a39689','#928a80','#9e9382','#7d7167'].map(col);
  const slab=col('#928b80');
  block(c.b,s.axis,-.1,w+.1,s.bottom,.146,-d-.085,.085,slab);
  let seed=0;
  function fragment(x,z,X,Z,h,width=.43) {
    const count=Math.max(2,Math.ceil(Math.hypot(X-x,Z-z)/3.35)),f=s.edge(x,z,X,Z);
    const q=width*.5;
    for(let i=0;i<count;i++) {
      const u=i*f.length/count,v=u+f.length/count;
      const k=seed++,height=h*(.75+.23*Math.cos(k*19.3)+.16*Math.sin(k*8.6));
      const high=Math.max(.19,height);
      skin(c.brick,f,u,v,.115,high,q,stone[k%5],2.25,1.8);
      skin(c.brick,f,u,v,.115,high,-q,stone[(k+1)%5],2.25,1.8);
      c.b.quad(f.point(u,high,-q),f.point(v,high,-q),f.point(v,high,q),f.point(u,high,q),stone[(k+3)%5]);
      for(const p of [u,v]) {
        c.b.quad(f.point(p,.122,-q),f.point(p,.122,q),f.point(p,high,q),f.point(p,high,-q),stone[(k+2)%5]);
      }
      if(height<.83||i===0)for(let j=0;j<2;j++){
        const y=high+.084*(j+1),a=u+.28*(j+1);
        block(c.detail,f,a-.17,a+.19,high-.035,y,-.18,.121,stone[(k+j)%5]);
      }
    }
  }
  for(const v of [.23,d-.23]){
    fragment(0,v,19.2,v,1.74);
    fragment(19.2,v,41,v,.42);
    fragment(41,v,47,v,.67);
    fragment(47,v,w,v,1.17);
  }
  for(const a of [.23,w-.23])fragment(a,0,a,d,1.42);
  for(const u of [6.8,12.9,17.4,26.2,35.3,40.3,45.7,51.4,56.2,62.3,67.1]){
    const height=u<15?1.58:u<40?.33:u<50?.76:1.48;
    fragment(u,.2,u,5.76,height,.34);
    fragment(u,7.93,u,d-.22,height,.34);
  }
  for(const u of [7.8,11.5])fragment(7.2,u,13.6,u,.83,.36);
  for(let k=0;k<25;k++){
    const u=18.3+k*1.15,v=5.94+4.15*Math.sin(k*2.45);
    beam(c.detail,at(u,v,.17),at(u+1.13,v+Math.cos(k*4.7),.32),.58,.31,stone[k%5]);
  }
};


// Временная площадка инертных материалов у поворота на Чусовую.
// На свежем космоснимке виден небольшой светлый ангар с западной стороны.
function aggregate(c,a,b,r,H) {
  const axis=wallFrame(a,b,0),L=axis.length, n=Math.ceil(L/3.55);
  const colors=['#c0baae','#b8b4ab','#c3bfb6','#c8c5bc','#bfbcb2'].map(col);
  const xy=(u,d)=>{const [x,,z]=axis.point(u,0,d);return [x,z]};
  function mound(i,k){
    const t=i/n,f=Math.min(1,.23+Math.min(t,1-t)*5.25);
    const q=(k-2)*.5+(Math.sin(i*1.8)*.07);
    const [x,z]=xy(t*L,q*r*(.95+.064*Math.cos(i*3+k))*f);
    const y=k===0||k===4?-.06:H*(1-Math.abs(.5*k-1)*.83)*(.95+.056*Math.cos(i*2.7))*(f-.07);
    return [x,c.at(x,z)+y,z];
  }
  for(let i=0;i<n;i++)for(let k=0;k<4;k++)
    c.b.quad(mound(i,k),mound(i,k+1),mound(i+1,k+1),mound(i+1,k),colors[(i*3+k)%5]);
  for(const i of [0,n])for(const k of [1,2,3])c.b.face(mound(i,0),mound(i,k),mound(i,k+1),colors[2]);
  c.collision.insert([[xy(.5,0),xy(.19*L,-r),xy(.81*L,-r),xy(L-.5,0),xy(.81*L,r),xy(.19*L,r)]]);
}
function bin(c,a,b,color){
  const axis=wallFrame(a,b,c.at(...a)),p=axis.point,w=axis.length;
  const rust=col(color),ground=grade(c,axis,w*.5);
  block(c.b,axis,0,w,ground+.12,ground+.33,-1.11,1.11,dark);
  for(const side of [-1,1]){
    const q=side*1.09;
    block(c.b,axis,0,w,ground+.31,ground+1.66,q-.05,q+.05,rust);
    beam(c.detail,p(0,ground+1.65,q),p(w,ground+1.65,q),.14,.13,iron);
    for(let k=.21;k<w;k+=1.22)block(c.detail,axis,k-.051,k+.051,
      ground+.26,ground+1.64,q-.116,q+.116,rust);
  }
  for(const u of [.04,w-.04])
    block(c.b,axis,u-.047,u+.047,ground+.29,ground+1.65,-1.11,1.11,rust);
  const ring=[[0,-1.14],[w,-1.14],[w,1.14],[0,1.14]].map(([u,d])=>{
    const [x,,z]=p(u,0,d);return [x,z];
  });
  c.collision.insert([ring]);
}
models.depot=(c,b)=>{
  const s=frame(c,b),{w,d,faces:F}=s,h=b.height;
  for(const [i,f] of F.entries()){
    walls(c,f,s.bottom,.38,h,b.wall,c.slate);
    for(let u=0;u<f.length-.12;u+=2.48)
      block(c.detail,f,u-.043,u+.042,.33,h,-.021,.06,iron);
    if(i===2||i===0)roll(c,f,w/2,5.17,4.55,'#58626a');
    else panes(c,f,[2.02,6.26,10.51,14.59],3.46,2.16,.9,zinc);
  }
  door(c,F[1],1.86,.052,1.28,2.24,'#464c52');
  pitch(c,s,[0,w,0,d],h,b.rise,b.roof,b.wall,{turn:true,edge:zinc});
  const loc=(x,z)=>[x-29100,z+11800];
  aggregate(c,loc(370,291),loc(402,267),5.91,2.57);
  aggregate(c,loc(365,308),loc(402,281),5.7,2.95);
  aggregate(c,loc(367,319),loc(396,299),4.45,1.96);
  for(const [x,z,X,Z,tone] of [[386.8,252.7,391.3,257.1,'#9e492f'],
    [390.7,250.8,395.5,253.9,'#b66737'],[405.9,283.4,410.8,278,'#a87347'],
    [406.5,294.3,409.1,288.9,'#b08b47'],[414.4,252.9,414.7,246.8,'#88735a'],
    [422.9,255.1,427.5,251.3,'#817765']])
      bin(c,loc(x,z),loc(X,Z),tone);
};


// «От Камсплава и по всей Центральной Шушпанке» вели деревянные тротуары.
// Показаны два фрагмента вдоль существующих проездов. Положение примерное.
// https://uralstalker.com/uarch/us/2018/09/46/
function pavement(c,context,a,b,width){
  const f=wallFrame(a,b,0),L=f.length,r=width*.5;
  const h=c.at(...a)+.121,H=c.at(...b)+.121;
  const point=(u,d,y=0)=>f.point(u,blend(h,H,u/L)+y,d);
  walkSpan(context,a,b,width,h,H);
  beam(c.b,point(0,0,-.091),point(L,0,-.091),width-.04,.129,piling);
  const boards=Math.round(width/.197);
  for(let i=0;i<boards;i++){
    const q=-r+width*i/boards,d=q+width/boards-.012,n=Math.ceil(L/(i%2?5.76:5.12));
    for(let j=0;j<n;j++){
      const u=L*j/n,v=L*(j+1)/n-.018;
      c.detail.quad(point(u,q),point(v,q),point(v,d),point(u,d),planks[(i*3+j*7)%6]);
    }
  }
  for(let u=.29;u<L;u+=1.65)beam(c.detail,point(u,-r-.035,-.103),point(u,r+.035,-.103),.2,.101,piling);
}
function millYard(c,a,b){
  const f=wallFrame(a,b,0);
  const bottom=(u,d)=>grade(c,f,u,d);
  const at=(u,d,y=0)=>f.point(u,bottom(u,d)+y,d);
  const solid=(l,r,q,Q)=>c.collision.insert([[[l,q],[r,q],[r,Q],[l,Q]].map(([u,d])=>{
    const [x,,z]=f.point(u,0,d);return [x,z];
  })]);
  const rough=['#ad8861','#bf986b','#bb9165','#b38b5f','#d4ad79','#9d805a'].map(col);
  function stack(start,stop,d,layers) {
    const Y=bottom((start+stop)*.5,d);
    solid(start,stop,d-.73,d+.73);
    for(const u of [start+.76,stop-.65]) {
      block(c.detail,f,u-.128,u+.128,Y-.096,Y+.226,d-.85,d+.85,tar);
    }
    for(let i=0;i<layers;i++){
      const g=Y+.232+.101*i;
      for(let j=0;j<(i===layers-1?3:5);j++) {
        const q=d-.73+j*.29+(i===layers-1?.14:0);
        const v=.226*Math.sin(i*2+j*.6);
        block(c.detail,f,start+v,stop+v*.56,g,g+.091,q,q+.267,rough[(i*2+j*5)%6]);
      }
    }
  }
  stack(45.44,52.18,-4.25,7);
  stack(27.37,33.91,5.44,5);
  for(let i=0;i<3;i++)beam(c.detail,at(50.1+i*.39,-5.64,.05),at(50.34+i*.39,-4.79,.93),.214,.077,rough[3+i]);
  // Доски на козлах и две стальные бочки вдоль дощатой ограды.
  solid(42.15,50.3,4.07,5.73);
  for(const u of [43.07,46.43,49.54]){
    for(const k of [-1,1]) {
      beam(c.detail,at(u,4.94+.65*k,-.036),at(u,4.94+.12*k,.87),.079,.091,rough[4]);
      beam(c.detail,at(u-.036,4.94+.5*k,.21),at(u-.036,4.94-.086*k,.78),.074,.066,rough[1]);
    }
    beam(c.detail,at(u,4.31,.91),at(u,5.59,.91),.105,.097,rough[2]);
  }
  for(const q of [4.71,5.06])
    beam(c.detail,at(42.12,q,.992),at(50.43,q,.992),.258,.083,rough[5]);
  for(const u of [36.22,45.6]) {
    const d=6.37,g=bottom(u,d);
    const pt=(j,r,h)=>f.point(u+r*Math.cos(j*Math.PI/5),g+h,d+r*Math.sin(j*Math.PI/5));
    for(let i=0;i<10;i++){
      c.detail.quad(pt(i,.33,-.045),pt(i+1,.33,-.045),pt(i+1,.33,.9),pt(i,.33,.9),iron);
      c.detail.face(pt(i,.33,.9),pt(i+1,.33,.9),pt(i,0,.9),mooring);
      for(const h of [.06,.31,.67,.87])c.fine.quad(pt(i,.346,h),pt(i+1,.346,h),
        pt(i+1,.346,h+.021),pt(i,.346,h+.021),zinc);
    }
  }
}
sites.push((cell,context)=>{
  const c=cell(-28639,7680);
  millYard(c,[-28668.6,7649],[-28626,7698]);
  pavement(c,context,[-28650.74,7665.28],[-28630.79,7688.22],1.21);
  pavement(cell(-28056,9242),context,[-28090.06,9224.08],[-28031.71,9267.94],1.17);
});


// Водоохранная зона у поворота Береговой. Положение относительно
// грунтовки и двух разноцветных крыш подобрано по весеннему кадру.
// https://uralstalker.com/pdf/2018/1806.pdf#page=47
function shoreNotice(c,x,z) {
  const frame=wallFrame([x+.4,z-.286],[x-.4,z+.286],c.at(x,z));
  const u=frame.length*.5, w=1.16;
  for(const k of [-1,1]){
    const q=u+k*.322;
    block(c.b,frame,q-.029,q+.029,-.19,3.07,-.061,-.004,k<0?zinc:col('#9d7e56'));
  }
  const blue=col('#207bb6');
  for(const h of [2.815,2.196]){
    block(c.b,frame,u-w/2,u+w/2,h-.274,h+.274,.001,.036,white);
    plane(c.b,frame,u-w/2+.023,u+w/2-.023,h-.251,h+.251,.046,blue);
    for(const i of [-1,1])for(const j of [-1,1]) {
      const q=u+.322*i;
      plane(c.fine,frame,q-.01,q+.01,h+j*.209-.01,h+j*.209+.01,.056,zinc);
    }
  }
  const line=(s,y,w,h)=>lettering(c.letters,frame,s,u,y,.066,w,h);
  line('ВОДООХРАННАЯ ЗОНА',2.889,.944,.127);
  line('ПРИБРЕЖНАЯ ЗАЩИТНАЯ',2.281,1.009,.121);
  line('ПОЛОСА',2.137,.431,.148);
  for(const y of [2.724,2.031])
    plane(c.detail,frame,u-.366,u+.366,y-.007,y+.007,.052,white);
  c.collision.insert([[[x-.371,z+.174],[x+.263,z-.281],[x+.371,z-.174],[x-.263,z+.281]]]);
}

function masonryPosts(c,ring,h,front){
  const paint=col(front?'#c6c1b3':'#bba78d');
  for(let k=1;k<ring.length;k++){
    const a=ring[k-1],b=ring[k],f=wallFrame(a,b,0),L=f.length;
    const count=Math.max(1,Math.round(L/2.65));
    const next=(u,y,d=0)=>f.point(u,grade(c,f,u)+y,d);
    for(let i=0;i<=count;i++){
      if(i===0&&k>1)continue;
      const u=i*L/count,y=grade(c,f,u),r=i===0||i===count?.181:.148;
      block(c.brick,f,u-r,u+r,y-.16,y+h+.169,-r,r,paint);
      block(c.detail,f,u-r-.04,u+r+.04,y+h+.154,y+h+.213,-r-.043,r+.043,zinc);
      block(c.fine,f,u-r-.019,u+r+.019,y+h+.219,y+h+.261,-r-.02,r+.02,paint);
    }
    for(let i=1;i<=count;i++){
      const u=(i-1)*L/count,v=i*L/count;
      beam(c.b,next(u,.038),next(v,.038),.211,.257,col('#958b80'));
      if(front){
        beam(c.detail,next(u,.211),next(v,.211),.164,.119,col('#a16f5d'));
        for(const y of [.59,1.21])
          beam(c.fine,next(u,y,.083),next(v,y,.083),.058,.045,col('#827977'));
      }
    }
  }
}

function serviceWire(cell,poles) {
  const p=poles.map(([x,z,h,shared])=>{
    const c=cell(x,z),y=c.at(x,z),top=y+h;
    if(!shared){
      beam(c.b,[x,y-.21,z],[x,top,z],.154,.155,piling);
      beam(c.detail,[x,y-.05,z],[x,y+1.22,z],.181,.18,iron);
    }
    for(const d of [-.17,-.55,-.93]){
      beam(c.detail,[x-.14,top+d,z],[x+.14,top+d,z],.055,.064,iron);
      beam(c.detail,[x+.104,top+d,z],[x+.104,top+d+.082,z],.068,.068,white);
    }
    return [x+.104,top,z];
  });
  for(let j=1;j<p.length;j++){
    const [x,y,z]=p[j-1],[X,Y,Z]=p[j],c=cell(x,z);
    const sag=Math.hypot(X-x,Z-z)*.013;
    for(const d of [-.11,-.49,-.87]){
      const at=t=>[blend(x,X,t),blend(y,Y,t)+d-sag*t*(1-t)*4,blend(z,Z,t)];
      for(let i=0;i<7;i++)beam(c.fine,at(i/7),at((i+1)/7),.024,.025,dark);
    }
  }
}

sites.push((cell,context,plan)=>{
  shoreNotice(cell(-29666,12923),-29666.26,12923.45);
  for(const [kind,p,h,paint] of plan.fences){
    if(kind==='metal'&&(paint==='#493f3b'||paint==='#513f3a'))
      masonryPosts(cell(...p[0]),p,h,paint==='#493f3b');
  }
  serviceWire(cell,[[-29153,12444,6.62,true],[-29125.75,12435.9,7.41],
    [-29098.6,12427.3,7.32],[-29034,12392,6.62,true]]);
  serviceWire(cell,[[-29789,12817,6.62,true],[-29753,12834,7.28],[-29723,12852,6.62,true]]);
});
