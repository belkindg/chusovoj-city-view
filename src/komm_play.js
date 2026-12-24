// Аллея Молодёжи, две площадки между пешеходными дорожками.
// Контуры с ортофото, состав и ориентация по боковым панорамам с
// Коммунистической и фотографиям аллеи. Размеры оборудования оценочные.
import { Color } from 'three';
import { beam } from './plant.js';
import { drapePolygon } from './works.js';

const surface=.095, steel=new Color(0x333638), silver=new Color(0xc7cac6), ivory=new Color(0xf9f7e9);
const shade=new Color(0x22262a), wood=new Color(0x9b5638), oak=new Color(0xbb7649);
const wine=new Color(0x793b2b), rope=new Color(0x454241), blue=new Color(0x366ca6), red=new Color(0xa65850);
const concrete=new Color(0xdfdcd1), brass=new Color(0xce9553), darkWood=new Color(0x603728);
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

// Локальная система одного предмета. Балки и сиденья горизонтальны,
// длина каждой ножки зависит от наклона отсыпанной площадки.
function fixture(c,pt,s,d,deg=0){
  const u=Math.cos(deg*Math.PI/180),v=Math.sin(deg*Math.PI/180);
  const xy=(x,z)=>pt(s+v*x+u*z,d+u*x-v*z);
  const base=c.at(...xy(0,0))+surface;
  function point([a,b,h]){
    const [x,z]=xy(a,b);
    return [x,base+h,z];
  }
  const foot=(a,b,h=0)=>[a,b,c.at(...xy(a,b))+surface-base+h];
  function block(a,b,w,l){
    c.collision.insert([[xy(a-w/2,b-l/2),xy(a+w/2,b-l/2),xy(a+w/2,b+l/2),xy(a-w/2,b+l/2)]]);
  }
  function paint(batch){
    const bar=(a,b,w,color,h=w)=>beam(batch,point(a),point(b),w,h,color);
    const box=(x,z,y,w,l,h,color)=>bar([x-w/2,z,y],[x+w/2,z,y],l,color,h);
    const quad=(a,b,p,q,color)=>batch.quad(point(a),point(b),point(p),point(q),color);
    // Круглое сечение для ободов, стоек фонарей и пружин.
    function drum(a,b,r,color,steps=10){
      const axis=a[1]===b[1]?2:1;
      const edge=(p,i)=>{
        const t=i*2*Math.PI/steps,q=p.slice();
        q[0]+=r*Math.cos(t);
        q[3-axis]+=r*Math.sin(t);
        return q;
      };
      for(let i=0;i<steps;i++){
        const A=edge(a,i),B=edge(a,i+1),C=edge(b,i+1),D=edge(b,i);
        quad(A,B,C,D,color);
        batch.face(point(a),point(B),point(A),color);
        batch.face(point(b),point(D),point(C),color);
      }
    }
    return {bar,box,quad,drum};
  }
  return {...paint(c.b),block,foot,near:fn=>c.detail(batch=>fn(paint(batch)))};
}

function surfacing(c,pt){
  const pad=c.rubber??c.paving;
  function mat(pts,fill,lift,edge){
    const loop=pts.map(([s,d])=>pt(s,d));
    drapePolygon(pad,c.at,loop,fill,lift,2.55);
    if(!edge)return;
    const level=([x,z])=>[x,c.at(x,z)+.033,z];
    loop.forEach((p,i)=>{
      const q=loop[(i+1)%loop.length];
      const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.95);
      for(let k=0;k<n;k++)
        beam(c.paving,level(mix(p,q,k/n)),level(mix(p,q,(k+1)/n)),.092,.15,concrete);
    });
  }
  for(const apron of [
    [[105.72,-4.23],[105.72,-.3],[109.58,-.3],[115.19,-6.19],[113.28,-7.02],[110.29,-4.23]],
    [[113,-.27],[116.16,-3.65],[119.84,-.27]],
  ]) drapePolygon(c.paving,c.at,apron.map(a=>pt(...a)),new Color(0xbdbbb1),.079,1.95);
  mat([[105.75,-13.08],[110.18,-16.97],[113.27,-16.97],[118.64,-9.8],[114.59,-5.55],
       [113.3,-7.0],[110.3,-4.2],[105.75,-4.2]],blue,surface,true);
  mat([[116.15,-3.6],[119.8,-.3],[125,-.3],[129.3,-2.25],[136.7,-2.25],[139.1,-.3],
       [142,-.3],[142,-16.7],[128.74,-16.8]],blue,surface,true);
  mat([[105.85,-13],[110.3,-16.85],[113.25,-16.85],[113.32,-13.92],[108.96,-10.88]],red,surface+.011);
  mat([[113.33,-7.15],[114.6,-5.76],[118.46,-9.8],[116.96,-11.7],[111.75,-8.2]],red,surface+.011);
}

function light(f){
  const {drum,block}=f;
  drum([0,0,-.095],[0,0,2.05],.084,steel,8);
  drum([0,0,2.05],[0,0,2.76],.082,ivory,8);
  block(0,0,.15,.15);
}

function seat(f,len){
  const {bar,block,foot,near}=f;
  const a=-len/2,b=len/2;
  bar(foot(a,0,.173),foot(b,0,.173),.88,concrete,.45);
  bar(foot(a,0,.41),foot(b,0,.41),.79,darkWood,.048);
  near(({bar})=>{
    const n=Math.ceil(len/.126);
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*len/n;
      bar(foot(x,-.39,.451),foot(x,.39,.451),len/n-.011,i%3?wood:oak,.04);
    }
  });
  block(0,0,len,.88);
}

// Башенка с лазом, лестницей к улице и пологим спуском в сторону аллеи.
function tower(f){
  const {bar,box,block,foot,near}=f;
  const floor=1.22;
  for(const z of [-.41,.41]){
    for(const x of [-.5,.5])
      bar(foot(x,z,-.053),[x,z,2.53],.1,wood);
    bar([-.54,z,1.14],[.54,z,1.14],.09,darkWood,.13);
    for(let i=0;i<3;i++)box(0,z,1.345+i*.186,.92,.064,.18,i===1?oak:wood);
    for(const sign of [-1,1])
      bar([sign*.69,z,2.44],[0,z,2.96],.09,wood,.115);
    bar(foot(-1.86,z,-.05),[-.45,z,1.18],.068,darkWood,.127);
    bar(foot(-1.86,z,-.05),foot(-1.86,z,.46),.068,wood);
    bar(foot(-1.86,z,.46),[-.45,z,1.82],.074,wood,.096);
  }
  box(0,0,floor-.035,1.04,.86,.07,oak);
  for(let i=0;i<7;i++)
    box(-1.83+i*.205,0,(i+1)*floor/8-.043,.228,.78,.085,darkWood);
  for(const sign of [-1,1])
    bar([sign*.68,0,2.49],[0,0,3.01],1.17,wine,.07);
  const ramp=[[.46,1.22],[.81,1.2],[1.12,1.09],[2.42,.31],[2.68,.22],[3.03,.205]];
  for(let i=1;i<ramp.length;i++){
    const [x,y]=ramp[i-1],[a,b]=ramp[i];
    bar([x,0,y-.026],[a,0,b-.026],.74,silver,.052);
    for(const z of [-.365,.365])
      bar([x,z,y+.057],[a,z,b+.057],.054,wood,.197);
  }
  for(const z of [-.3,.3])bar(foot(2.87,z,-.04),[2.87,z,.2],.046,steel);
  for(let i=0;i<5;i++)box(0,.425,.15+i*.211,.88,.067,.204,i%2?oak:wood);
  near(({box,bar,drum})=>{
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const x=(j-.5)*.44+(i%2?.073:-.065),y=.15+i*.211;
      drum([x,.457,y],[x,.489,y],.063,darkWood,8);
      drum([x,.487,y],[x,.499,y],.041,brass,8);
    }
    for(const z of [-.447,.447])for(const x of [-.36,.36])for(let i=0;i<3;i++)
      box(x,z,1.345+i*.186,.032,.025,.032,brass);
    for(let i=-3;i<=3;i++)for(const sign of [-1,1])
      bar([sign*.68,i*.174,2.532],[0,i*.174,3.052],.022,wood,.018);
    for(const z of [-.393,.393])bar([-.47,z,1.85],[.47,z,1.85],.07,oak);
  });
  block(.565,0,4.98,.92);
}

function rider(f,paint){
  const {box,drum,bar,near,block}=f;
  box(0,0,.039,.28,.23,.108,steel);
  // Боковины на пружине в виде машинок.
  box(0,0,.43,.87,.4,.147,steel);
  for(const side of [-1,1]){
    const z=side*.206;
    box(0,z,.579,1.03,.053,.261,paint);
    bar([-.291,z,.821],[-.154,z,.86],.048,paint,.086);
    box(-.303,z,.744,.253,.053,.145,paint);
    bar([-.214,z,.837],[.038,z,.704],.055,paint,.082);
    for(const x of [-.336,.336]){
      drum([x,z-side*.02,.464],[x,z+side*.064,.464],.158,shade);
      drum([x,z+side*.061,.464],[x,z+side*.078,.464],.091,silver,8);
    }
  }
  box(.399,0,.552,.131,.356,.182,paint);
  box(0,0,.538,.472,.356,.048,darkWood);
  bar([.229,-.255,.823],[.229,.255,.823],.036,steel);
  near(({bar,box,drum})=>{
    let prev=[.09,0,.068];
    for(let i=1;i<=48;i++){
      const a=i*Math.PI/6,q=[.09*Math.cos(a),.09*Math.sin(a),.068+i*.0066];
      bar(prev,q,.024,steel);
      prev=q;
    }
    for(const side of [-1,1]){
      bar([.229,.204*side,.69],[.229,.204*side,.82],.03,steel);
      box(.465,.126*side,.589,.028,.079,.064,ivory);
      bar([-.19,.236*side,.683],[.068,.236*side,.561],.027,brass,.04);
      for(const x of [-.336,.336])
        drum([x,side*.282,.464],[x,side*.302,.464],.035,steel,6);
    }
  });
  block(0,0,1,.5);
}

function rocker(f){
  const {box,bar,drum,block,foot}=f;
  for(const z of [-.108,.108]){
    bar(foot(.19,z,-.065),[0,z,.42],.06,steel);
    bar(foot(-.19,z,-.065),[0,z,.42],.06,steel);
  }
  bar([-1.51,0,.158],[1.51,0,.674],.15,wood,.099);
  drum([0,-.16,.416],[0,.16,.416],.067,silver);
  for(const side of [-1,1]){
    const x=side*1.308,y=.493+x*.171;
    box(x,0,y,.381,.324,.053,wine);
    bar([x+.176*side,0,y],[x+.209*side,0,y+.258],.337,wood,.042);
    bar([x-.224*side,0,y-.077],[x-.224*side,0,y+.168],.04,steel);
    bar([x-.224*side,-.166,y+.168],[x-.224*side,.166,y+.168],.046,steel);
    box(x,0,y-.181,.129,.149,.104,shade);
  }
  block(0,0,3.03,.322);
}

function swing(f){
  const {bar,foot,near,block}=f;
  const h=2.53;
  bar([-1.55,0,h],[1.55,0,h],.079,wine,.11);
  for(const side of [-1,1]){
    const x=1.454*side;
    for(const z of [-1,1]){
      bar(foot(x,z,-.061),[x,0,h+.103],.11,wine,.11);
      block(x,z,.136,.136);
    }
    bar([x,-.191,h-.2],[x,.191,h-.2],.155,wine,.208);
    for(const z of [-1,1])bar([side*.482,0,h-.04],[side*.414,z*.413,.556],.017,steel);
  }
  const rim=(i,r,y)=>[r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12),y];
  for(let i=0;i<24;i++)
    bar(rim(i,.574,.55),rim(i+1,.574,.55),.086,shade,.099);
  block(0,0,1.066,1.066);
  near(({bar,box})=>{
    for(const side of [-1,1]){
      for(const z of [-.09,.09])box(side*1.454,z,h-.2,.171,.035,.038,silver);
      box(.482*side,0,h-.08,.088,.105,.112,steel);
      for(const z of [-1,1]){
        const a=[side*.482,0,h-.04],b=[side*.414,z*.413,.556];
        for(let i=1;i<23;i++){
          const [x,t,y]=mix(a,b,i/23);
          box(x,t,y,.031,.026,.014,i%2?steel:silver);
        }
      }
    }
    for(let i=0;i<24;i++){
      const a=rim(i,.55,.548),b=rim(i,.214,.463),d=rim(i+1,.214,.463);
      bar(a,b,.015,steel);
      bar(b,d,.023,steel);
      bar(mix(a,b,.54),mix(rim(i+1,.55,.548),d,.54),.015,steel);
      if(i%2===0)bar(b,[0,0,.45],.015,steel);
    }
  });
}

// Серебристая дуга с канатным переходом на западной стороне.
function ropeArch(f){
  const {bar,foot,block,near}=f;
  const h=2.372;
  for(const side of [-1,1]){
    const curve=[foot(1.977*side,0,-.088),[1.977*side,0,1.47],[1.89*side,0,1.816],
      [1.699*side,0,2.128],[1.373*side,0,2.309],[1.076*side,0,h],[0,0,h]];
    for(let i=1;i<curve.length;i++)bar(curve[i-1],curve[i],.088,silver);
    bar([side*1.881,0,.453],[side*2.054,0,.453],.16,steel,.084);
  }
  const sag=i=>[i*.39,0,.373+.0032*i*i];
  for(let i=-5;i<5;i++)bar(sag(i),sag(i+1),.046,rope);
  near(({bar,box})=>{
    for(let i=-3;i<=3;i++){
      const [x,z,y]=sag(i);
      bar([x,0,h-(Math.abs(i)===3?.05:0)],[x,z,y],.017,rope);
      box(x,0,y,.081,.084,.053,brass);
      if(i<3){
        const [a,,b]=sag(i+1);
        bar([x,0,y+.68],[a,0,b+.68],.023,rope);
        bar([x,0,y+.68],[a,0,b],.016,rope);
        box((x+a)/2,0,y+.023,.166,.275,.039,wood);
      }
    }
  });
  block(0,0,4.01,.136);
}

// Два раскрытых веера над деревянными шезлонгами. У каждого четыре
// разнонаклонные плоскости и два торца. Рейки пропускают свет.
function canopy(f,flipped){
  const {foot,block,bar,near}=f;
  const center=[0,0,3.11],fork=[0,0,1.93];
  const crown=[[-1.92,-1.11,3.98],[0,-1.72,3.38],[1.92,-1.11,3.98],
    [1.92,1.11,3.98],[0,1.72,3.38],[-1.92,1.11,3.98]];
  bar(foot(0,0,-.065),center,.123,steel);
  block(0,0,.175,.175);
  crown.forEach((a,i)=>{
    const b=crown[(i+1)%crown.length];
    bar(a,b,.072,steel);
    bar(center,a,.059,steel);
    bar(fork,a,.045,steel);
  });
  near(({bar})=>{
    crown.forEach((a,i)=>{
      const b=crown[(i+1)%crown.length];
      for(let j=1;j<=16;j++){
        const t=j/17;
        // На торцах веера идут вдоль внешней обвязки.
        const t0=i%3===2?center:a,t1=i%3===2?a:center;
        bar(mix(t0,t1,t),mix(t0,b,t),.087,j%4?wood:oak,.032);
      }
    });
  });
  for(const side of [-1,1]){
    const x=side*.982;
    const arc=side===(flipped?1:-1);
    const profile=arc?Array.from({length:15},(_,i)=>[-1.12*Math.cos(i*Math.PI/14),.029+.705*Math.sin(i*Math.PI/14)]):
      [[-1.364,.036],[-.84,.036],[-.649,.64],[-.376,.719],[-.149,.066],[.735,.066],[.939,.637],[1.22,.584],[1.364,.036]];
    const rib=(x,[z,y])=>foot(x,z,y);
    for(let j=1;j<profile.length;j++)for(const k of [-1,1]){
      const a=x+.511*k;
      bar(rib(a,profile[j-1]),rib(a,profile[j]),.053,k>0?steel:silver,.081);
    }
    near(({bar})=>{
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1],b=profile[j],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const n=Math.ceil(len/.102);
        for(let i=0;i<n;i++){
          const [za,ya]=mix(a,b,i/n+.004/len),[zb,yb]=mix(a,b,(i+1)/n-.004/len);
          bar(foot(x,za,ya+.036),foot(x,zb,yb+.036),1.064,(j+i)%3?wood:oak,.042);
        }
      }
    });
    block(x,0,1.063,arc?2.27:2.75);
  }
}

export function youthPlay(c,pt){
  const place=(s,d,a)=>fixture(c,pt,s,d,a);
  surfacing(c,pt);
  tower(place(110.72,-11.61,6));
  rider(place(107.91,-13.37,-85),new Color(0x735484));
  rider(place(111.47,-15.95,2),new Color(0x4f5156));
  rocker(place(114.41,-8.31,19));
  seat(place(106.4,-6.38),4.41);
  seat(place(108.51,-4.624,90),3.32);
  seat(place(110.98,-5.34,136),1.41);
  ropeArch(place(128.61,-12.12,-43.62));
  swing(place(127.94,-6.05,84));
  swing(place(134.09,-6.07,93));
  canopy(place(138.83,-14.25,19),false);
  canopy(place(138.14,-9.63,-28),true);
  for(const [a,b,n] of [
    [[105.245,-13.31],[105.245,-8.88],9],
    [[109,-17.48],[110.32,-17.48],3],
    [[124.06,-17.54],[125.29,-17.54],3],
    [[134.11,-17.54],[135.46,-17.54],3],
    [[108.26,-3.28],[110.25,-1.64],5],
    [[118.51,-3.03],[119.93,-1.67],4],
  ]){
    for(let i=0;i<n;i++)light(place(...mix(a,b,i/(n-1))));
  }
}
