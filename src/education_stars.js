// Детские сады «Созвездие». Входы 29, 23В, 4В, 79Б по паспортам доступности,
// северный тамбур и щит на Лысьвенской, 81 по панораме августа 2025 г.
import sites from './municipal.json';
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, pipe, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { paint } from './newtown_forms.js';

const xz = ([x,,z]) => [x,z];
const clamp = t => Math.max(0,Math.min(1,t));
const smooth = t => clamp(t)**2*(3-2*clamp(t));
const mix = (a,b,s) => a+(b-a)*s;
const axes = (site) => {
  const [x,z,c,s]=site.stars.axis;
  return {
    // Координаты спутникового плана в метрах. u вдоль фасада, v поперёк.
    world:(u,v)=>[x+u*c-v*s,z+u*s+v*c],
    local:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s],
  };
};

// Сохраняем высоту общей плиты вокруг каждого здания, плавно возвращаясь к DEM
// в пределах участка. Вместе у 79Б и 81, чтобы между калитками не было уступа.
export function starsGrades(ground) {
  const result=[];
  function add(id,box,shape) {
    const site=sites.find(v=>v.id==='constellation-'+id);
    if(!site?.stars)return;
    const {world,local}=axes(site), [l,a,r,b]=box;
    const ring=[[l,a],[l,b],[r,b],[r,a]].map(([u,v])=>world(u,v));
    const xs=ring.map(p=>p[0]), zs=ring.map(p=>p[1]);
    const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    result.push({bounds,spacing:1.5,gradeGround(x,z,y){
      const [u,v]=local(x,z);
      if(u<l||u>r||v<a||v>b)return;
      const [weight,target]=shape(u,v);
      if(weight>0)return {distance:0,weight,y:mix(y,target,weight)};
    }});
  }
  add(29,[-38,-45,39,50],(u,v)=>{
    const main=smooth((u+38)/11)*smooth((29-u)/10)*smooth((50-v)/12)*smooth((v+38)/10);
    const pool=smooth((u-1)/12)*smooth((39-u)/7)*smooth((v+45)/4)*smooth((-v-12)/10);
    const ramp=smooth((u-1)/13)*smooth((-v-12)/13);
    const high=40.19+.006*v+.001*u, low=39.33+.006*(v+32);
    return [Math.max(main,pool),mix(high,low,ramp)];
  });
  add(4,[-41,-39,41,42],(u,v)=>[
    smooth((u+41)/15)*smooth((41-u)/15)*smooth((v+39)/16)*smooth((42-v)/17),
    62.94+.005*u-.008*v
  ]);
  add(79,[-37,-20.4,40.5,61.3],(u,v)=>{
    const south=smooth((v-13.5)/13);
    // Площадка у пандуса продолжается до гаража. Спад к проезжей части —
    // перед его воротами, а не на трёхметровом проходе вдоль лестницы.
    const yard=smooth((5-v)/8), apron=smooth((-u-21.92)/8.2)*yard;
    const west=smooth((u+37)/mix(16,5.8,yard));
    const edge=west*smooth((v+20.4)/7.4)*smooth((40.5-u)/11.6)*smooth((61.3-v)/9.3);
    const y0=85.42+.024*Math.max(-18,u)+.004*Math.max(0,v)-.704*apron;
    const y1=86.96+.014*(u-2.65)+.004*(v-39.52);
    const east=smooth((u-18.3)/12)*mix(1.08,.72,south);
    return [edge,mix(y0,y1,south)+east];
  });
  return result;
}

const ivory=paint('#eeeadd'), white=paint('#f8f7e8'), steel=paint('#485356'), zinc=paint('#939894');
const sky=paint('#398fcd'), leaf=paint('#658642'), teal=paint('#277b71'), sun=paint('#ffcc40');
const rose=paint('#c94655'), rust=paint('#8f4936'), navy=paint('#365884'), light=paint('#f5e9bb');
const concrete=paint('#a09e90'), dark=paint('#303a3c'), black=paint('#272c2e');
const lime=paint('#9bc953'), blue=paint('#2478b8');
const tau=2*Math.PI;

// Нулевая отметка этого фасада проходит у порога. Встроенные ступени и полотна
// дверей рассчитываются civicBuilding по той же точке, в 35 см от стены.
function entry(c,index=0,building=0) {
  const spec=c.site.buildings[building].entries[index], model=c.models[building];
  const front=model.walls[spec.edge], u=front.length*spec.at;
  const y=c.at(...xz(front.point(u,0,.35)))-model.base;
  const floor=spec.steps ? .16*spec.steps : spec.threshold??.06;
  return {u,y,floor,spec,front,point:(s,h,d=0)=>front.point(u+s,y+h,d)};
}
const line=(m,w,a,b,t,color)=>beam(m,w.point(...a),w.point(...b),t,t,color);
const plate=(m,f,s,h,w,b,d,p)=>plane(m,f,s-w/2,s+w/2,h-b/2,h+b/2,d,p);
const pad=(m,f,x,y,l,r,h,tint)=>m.quad(f.point(x,h,l),f.point(y,h,l),f.point(y,h,r),f.point(x,h,r),tint);

function badge(m,f,u,h,a,b,d,tint,n=10,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const pt=i=>{
    const x=a*Math.cos(tau*i/n), y=b*Math.sin(tau*i/n);
    return f.point(u+x*c-y*s,h+x*s+y*c,d);
  };
  for(let i=1;i<n-1;i++)m.face(pt(0),pt(i),pt(i+1),tint);
}
function lettering(m,f,u,h,w,b,d,text,tint) {
  const cell=Math.min(w/(6*text.length-1),b/7);
  wallText(m,(s,y)=>f.point(u-s,h-3.5*cell+y,d),text,cell,tint);
}
function daisy(m,f,u,h,r,d,petals,core=sun) {
  for(let i=0;i<6;i++){
    const t=i*tau/6;
    badge(m,f,u+r*.62*Math.cos(t),h+r*.62*Math.sin(t),r*.46,r*.215,d,petals,6,t);
  }
  badge(m,f,u,h,r*.29,r*.29,d+.004,core,7);
}
function rosette(m,f,s,h,d,r,tint) {
  const p=i=>{const a=i*tau/10,b=i%2?.46:1;return f.point(s+Math.sin(a)*r*b,h+Math.cos(a)*r*b,d);};
  for(let i=0;i<10;i++)m.face(f.point(s,h,d),p(i),p(i+1),tint);
}
function bell(m,f,s,h,d=.18) {
  block(m,f,s-.05,s+.05,h-.115,h+.115,d-.15,d,steel);
  plate(m,f,s,h+.034,.073,.113,d+.006,black);
  badge(m,f,s,h-.06,.025,.025,d+.009,sun);
}
function ovalLamp(m,f,s,h,r=.134) {
  badge(m,f,s,h,r*1.23,r*1.12,.156,zinc);
  badge(m,f,s,h,r,r*.9,.17,light);
  badge(m,f,s+r*.3,h+r*.31,r*.45,r*.27,.177,white);
}
function rainpipe(c,w,s,h,tint=zinc,away=.18) {
  const toe=c.at(...xz(w.point(s,0,away)))-w.point(s,0,away)[1];
  const p=(y,d=away)=>w.point(s,y,d);
  pipe(c.fixed,[p(h-.06,.085),p(h-.28),p(toe+.42),p(toe+.24,away+.2)],.076,tint,7);
  for(const lo of [toe+.8,3.1,h-.58])block(c.fixed,w,s-.087,s+.087,lo,lo+.046,.035,away+.083,steel);
}
function sillLamps(m,f,s,n=2) {
  for(let j=0;j<n;j++){
    const u=s+(j-.5)*.38;
    block(m,f,u-.157,u+.157,2.32,2.65,.07,.212,zinc);
    plate(m,f,u,2.515,.25,.177,.218,steel);
    for(let k=0;k<4;k++)plate(m,f,u,2.401+k*.019,.18,.008,.222,dark);
  }
}
function gate(c,{span:[a,b],height:h,color,style,angle}) {
  const iron=paint(color), f=wallFrame(a,b,Math.max(c.at(...a),c.at(...b)));
  const width=f.length, turn=Math.cos(angle),reach=width/2-.102;
  for(const side of [1,-1]){
    const start=side===1?0:width;
    const panel={point:(s,y,d=0)=>f.point(start+side*(turn*s+Math.sin(angle)*d),y,turn*d-Math.sin(angle)*s)};
    const [x,,z]=panel.point(0,0);
    beam(c.fixed,[x,c.at(x,z)-.16,z],panel.point(0,h+.16),.136,.135,iron);
    beam(c.fixed,panel.point(0,h+.15),panel.point(0,h+.201),.166,.167,iron);
    for(const y of [.16,h])line(c.fixed,panel,[0,y],[reach,y],.064,iron);
    line(c.fixed,panel,[reach,.16],[reach,h],.067,iron);
    const bars=Math.round(reach/.147);
    c.detail.add(panel.point(reach*.5,.71),m=>{
      for(let k=1;k<bars;k++)line(m,panel,[reach*k/bars,.168],[reach*k/bars,h],.023,iron);
      for(const y of [.28,h-.19])line(m,panel,[0,y],[.18,y],.078,steel);
      if(style==='diamond'){
        const middle=(h+.14)*.5;
        for(const j of [1,-1]) for(const end of [0,reach])
          line(m,panel,[end,middle,.034],[reach*.5,middle+j*.51,.034],.027,sun);
      }else if(style==='sign'&&side===1){
        block(m,panel,.35,.92,1.16,1.49,-.04,.041,white);
        for(const yy of [1.42,1.28,1.22])plate(m,panel,.636,yy,.41,yy>1.4?.032:.018,.047,yy>1.4?rose:steel);
      }
      if(side===1)bell(m,panel,.016,1.19,.127);
    });
  }
}


function splitDoor(m,f,division,tint,glass=false) {
  const {spec,floor}=f,a=spec.width*.5,h=spec.height;
  plate(m,f,division,floor+h*.5,.021,h,.094,dark);
  if(glass) {
    const pane=paint('#40545b');
    for(const [l,r]of [[-a+.09,division-.043],[division+.05,a-.07]]){
      plane(m,f,l,r,floor+.76,floor+h-.114,.104,pane);
      plane(m,f,l,r,floor+1.54,floor+1.576,.109,ivory);
    }
    badge(m,f,-.092,floor+1.34,.085,.085,.115,sun);
    plate(m,f,.083,floor+1.74,.275,.126,.114,sky);
    plate(m,f,-.31,floor+1.65,.198,.265,.119,ivory);
  } else {
    for(const s of [-1,1])for(const y of [.29,h-.31])block(m,f,s*(a-.051)-.017,s*(a-.051)+.017,floor+y-.08,floor+y+.079,.078,.117,tint);
  }
  const u=division-.105;
  for(const h of [.89,1.18])line(m,f,[u,floor+h,.086],[u,floor+h,.162],.028,steel);
  line(m,f,[u,floor+.89,.162],[u,floor+1.18,.162],.032,tint);
  block(m,f,-a-.028,a+.028,floor-.014,floor+.023,.08,.186,steel);
}
function posy(m,f,u,h,d,size=1,cheeks=false) {
  const [x,y,z]=f.point(u,h,d);
  const cylinder=(a,b,r,R,p)=>shell(m,x,z,y+a*size,y+b*size,r*size,R*size,p,10);
  if(cheeks) {
    cylinder(0,.28,.243,.258,u>0?paint('#df90a1'):paint('#6194ae'));
    cylinder(.28,.54,.258,.29,paint('#f0d5b6'));
    cylinder(.54,.608,.304,.304,blue);
    for(const k of [-1,1])badge(m,f,u+k*.083,h+.45,.027,.034,d+.286,navy,7);
    for(const k of [-1,1])line(m,f,[u+k*.076,h+.386,d+.28],[u,h+.344,d+.293],.016,rose);
  } else {
    cylinder(0,.069,.165,.174,white);
    cylinder(.069,.154,.092,.071,ivory);
    cylinder(.154,.21,.074,.102,white);
    cylinder(.21,.434,.115,.238,ivory);
    cylinder(.43,.481,.252,.247,white);
  }
  const top=cheeks?.607:.48;
  disc(m,x,z,y+size*top,.228*size,dark,9);
  for(let i=0;i<9;i++) {
    const ang=2.4*i, r=(i%3===0?.126:.192)*size;
    const X=x+Math.cos(ang)*r, Z=z+Math.sin(ang)*r, Y=y+size*(top+.064+(i%3)*.048);
    shell(m,X,Z,y+size*(top-.014),Y,.082*size,.061*size,i%2?leaf:paint('#779357'),5);
    shell(m,X,Z,Y-size*.022,Y+size*.065,.029*size,.073*size,[rose,paint('#b3509c'),white][(i*7+1)%3],6);
    disc(m,X,Z,Y+size*.065,.071*size,[rose,paint('#ce77a6'),ivory][(i*7+1)%3],6);
  }
}

// Два корпуса одной серии, с разными порталами. У «Рябинки» мозаичные
// боковины и пара раскрашенных кашпо, у 29 — синий фриз и шесть белых вазонов.
function twins(c,ryabinka) {
  const f=entry(c),m=c.fixed,{depth:d,width,post,height:H,fascia}=f.spec.portal;
  const radius=width/2,shadow=paint('#5f574b');
  block(m,f,-radius-.05,radius+.05,H,H+.115,0,d+.075,zinc);
  block(m,f,-radius+.12,radius-.12,H-fascia-.044,H-fascia,.04,d-.022,ivory);
  for(const side of [-1,1]){
    const center=side*(radius-.5*post);
    block(m,f,center-post*.49,center+post*.49,.096,.51,-.011,d+.032,ryabinka?ivory:paint('#abd0de'));
  }
  c.detail.add(f.point(0,2),near=>{
    const l=radius-post;
    for(const x of [-1.6,0,1.6])line(near,f,[x,H-fascia-.05,.07],[x,H-fascia-.05,d-.07],.013,zinc);
    for(const y of [.49,1.89])block(near,f,-.51,.51,H-fascia-.123,H-fascia-.044,y,y+.173,light);
    for(let s=-3;s<=3;s++)line(near,f,[s*.72,.127,.18],[s*.72,.127,2.93],.008,zinc);
    for(let k=.75;k<3;k+=.74)line(near,f,[-l,.127,k],[l,.127,k],.008,zinc);
    for(const j of [-1,1])ovalLamp(near,f,.84*j,2.343,.121);
    if(ryabinka){
      for(const side of [-1,1]){
        const u=side*(radius-post*.5);
        // Двухцветная мозаика облицовки по снимкам из паспорта «Рябинки».
        for(let k=0;k<6;k++){
          const h=.87+k*.851, sign=k%2?1:-1, tint=k%2?sky:paint('#6b96a5');
          badge(near,f,u-.163*sign,h,.294,.375,d+.045,tint,6,.46);
          badge(near,f,u+.19*sign,h+.182,.212,.214,d+.046,k%2?rose:paint('#ed9437'),6);
          daisy(near,f,u+.066*sign,h-.071,.27,d+.053,k%2?ivory:sun);
        }
        block(near,f,u-.501,u+.501,2.87,3.026,d+.053,d+.081,ivory);
        for(let q=-2;q<=2;q++)plate(near,f,u+.2*q,2.95,.076,.103,d+.087,rose);
        posy(near,f,side*1.42,.129,.66,1,true);
        posy(near,f,side*2.03,.129,.73,.93);
      }
      for(let i=-3;i<=3;i++)daisy(near,f,i*.711,6.19,.252,d+.061,i%2===0?sun:ivory,i%2===0?rose:sky);
      // Белая вывеска с веткой рябины под вторым этажом.
      block(near,f,-.825,.825,2.51,3.55,.065,.136,paint('#e6e5cc'));
      for(const y of [2.555,3.51])plate(near,f,0,y,1.56,.026,.143,leaf);
      lettering(near,f,0,3.21,1.42,.271,.149,'РЯБИНКА',paint('#47823a'));
      for(let row=0;row<3;row++)for(let j=0;j<3-row;j++)badge(near,f,(j-(2-row)*.5)*.11,2.931-row*.085,.058,.052,.151,rose,7);
      for(const j of [-1,1])badge(near,f,j*.237,2.991,.138,.04,.154,leaf,8,j*.25);
      splitDoor(near,f,.237,steel);
      for(const y of [.29,1.86])plate(near,f,0,y,1.36,.042,.099,shadow);
      plate(near,f,0,2.015,1.36,.242,.104,paint('#513e32'));
      plate(near,f,-.228,2.018,.208,.096,.12,sky);
    }else{
      // Перфорация по краям синего портала и на фризе, без текстурных вставок.
      for(const side of [-1,1]) {
        const center=side*(radius-post*.5);
        for(let j=0;j<39;j++)for(let k=-1;k<=1;k++) {
          const u=center+(k+.22*(j%2))*.137, y=.694+j*.142;
          plate(near,f,u,y,.031,.032,d+.041,j%3?paint('#6db9dc'):paint('#8bc9e0'));
        }
        for(const [s,q,size] of [[1.63,.56,.78],[2.28,.61,.85],[1.95,1.01,1.21]])
          posy(near,f,s*side,.129,q,size);
        // Светлые занавески за оконными переплётами. 
        for(const x of [.936,1.071,2.513])plate(near,f,side*x,1.67,.071,1.132,.099,ivory);
      }
      for(let i=-17;i<=17;i++)for(const h of [5.89,6.523])plate(near,f,i*.15,h,.041,.032,d+.048,paint('#86d1e8'));
      splitDoor(near,f,.295,steel);
      sillLamps(near,f,1.21);
      line(near,f,[.85,2.569,.095],[.85,3.67,.095],.026,steel);
      line(near,f,[-2.53,2.48,.091],[2.57,2.48,.091],.019,steel);
      for(let j=0;j<5;j++){
        const x=-1.47,w=.086+.071*j;
        line(near,f,[x-w,3.27-.13*j,.084],[x+w,3.27-.13*j,.084],.029,ivory);
      }
      for(const s of [-1,1])line(near,f,[-1.47,3.413,.098],[-1.47+.44*s,2.658,.098],.031,zinc);
      pad(near,f,-.62,.62,2.04,2.95,.139,black);
      for(let i=0;i<14;i++)line(near,f,[-.55,.15,2.076+.063*i],[.55,.15,2.076+.063*i],.014,steel);
    }
    bell(near,f,.843,1.351);
    for(const u of [-2.45,2.45]) {
      line(near,f,[u,.94,.12],[u,5.45,.12],.043,ivory);
      plate(near,f,u*.95,.45,.37,.194,.097,black);
    }
  });
  for(const [a,b] of [[5,7],[9,18]])for(const i of [a,b]){
    const w=c.models[0].walls[i];
    c.detail.add(w.point(w.length/2,2),m=>{
      for(const f of [.25,.5,.75])line(m,w,[f*w.length,.49,.026],[f*w.length,6.43,.026],.024,concrete);
      for(const h of [.956,4.064])line(m,w,[0,h,.032],[w.length,h,.032],.042,ivory);
    });
  }
  for(const i of [0,3,8,11,15,19])rainpipe(c,c.models[0].walls[i],.29,6.58,paint('#adaca1'));
  if(ryabinka)rowanYard(c);else pool(c);
}


function pool(c) {
  // Цветные вставки в низкой решётке вдоль западной аллеи.
  for(const row of c.site.fences){
    if(!row.braced||row.height!==.7)continue;
    const f=wallFrame(...row.points,0),n=Math.ceil(f.length/2.58);
    const side=c.local(...row.points[0])[1]<0?-1:1;
    c.detail.add(f.point(f.length*.5,c.at(...row.points[0])),m=>{
      for(let i=0;i<n*2;i++) {
        const u=(i+.5)*f.length/(n*2), y=c.at(...xz(f.point(u,0)))+.375;
        const d=.053*side, tint=i%3===0?rose:sun;
        for(const dx of [-.43,.43])for(const dy of [-.224,.224])
          line(m,f,[u+dx,y,d],[u,y+dy,d],.019,tint);
        badge(m,f,u,y,.093,.093,d+.005*side,i%3===0?sun:rose,8);
      }
    });
  }
  const model=c.models[2],stairs=entry(c,0,2),p=stairs.spec.porch;
  const end=p.offset+p.width*.5,outer=p.depth-.2;
  c.collision.flight?.(stairs,end-p.width,end,outer,.33,stairs.floor,0,1);
  c.collision.flight?.({point:(s,h,d)=>stairs.point(end+d,h,outer-s)},0,outer,.33,.33,stairs.floor,.16,6);
  for(const [i,txt]of [[0,'1'],[1,'2'],[2,'3']]){
    const f=entry(c,i,2);
    c.detail.add(f.point(0,1.51),m=>{
      splitDoor(m,f,.178,zinc);
      lettering(m,f,.035,2.13,.214,.19,.12,txt,ivory);
      block(m,f,-.544,.545,3.059,3.135,.042,.197,concrete);
      plate(m,f,-.28,2.41,.16,.165,.107,paint('#99634d'));
    });
  }
  for(const u of [24.9,29.2,32])flowerBed(c,u,-41.3,.933,.459,.235,teal);
  const w=model.walls[1],east=model.walls[2];
  for(const i of [0,2])rainpipe(c,model.walls[i],model.walls[i].length-.23,9.51,zinc);
  c.detail.add(w.point(8,3.9),m=>{
    for(const s of [1.77,4.56,10.38]){
      plate(m,w,s,.392,.451,.274,.088,steel);
      for(let i=0;i<4;i++)plate(m,w,s,.31+i*.061,.421,.016,.103,zinc);
    }
    for(const d of [.81,1.33])plate(m,w,5.02,d,6.85,.038,1.939,paint('#9cc5d1'));
    for(const j of [1.32,1.97,3.08,3.72])plate(m,east,j,2.19,.047,1.64,.084,ivory);
    // Светлый щит на торце. Короткие настенные крепления и прожекторы над ним.
    for(const j of [1.74,3.14]) {
      block(m,east,j-.13,j+.13,3.642,3.79,.166,.388,steel);
      plate(m,east,j,3.698,.216,.112,.403,light);
    }
    for(const j of [6.9,7.32]){
      line(m,east,[j,4.54,.231],[j,9.89,.231],.044,zinc);
      for(const y of [4.82,7.6,9.4])line(m,east,[j,y,.03],[j,y,.23],.035,steel);
    }
    for(let h=4.75;h<9.89;h+=.35)line(m,east,[6.9,h,.23],[7.32,h,.23],.034,zinc);
  });
}
function rowanYard(c) {
  // Двухрожковый светильник у калитки на архивной панораме.
  const [x,z]=c.world(-28.25,-1.53),height=c.at(x,z);
  const q=(s,h)=>{const [a,b]=c.world(-28.25,-1.53+s);return [a,height+h,b];};
  shell(c.fixed,x,z,height-.15,height+5.93,.105,.074,concrete,8);
  for(const side of [-1,1]){
    pipe(c.fixed,[q(0,5.92),q(side*.12,6.47),q(side*.28,6.76),q(side*.57,7.04),q(side*1.35,7.31)],.036,steel,6);
    beam(c.fixed,q(side*1.22,7.27),q(side*1.67,7.39),.203,.119,zinc);
    beam(c.fixed,q(side*1.26,7.21),q(side*1.62,7.31),.17,.056,ivory);
  }
  const f=entry(c,0,2);
  c.detail.add(f.point(0,1.41),m=>{
    splitDoor(m,f,.202,steel);
    block(m,f,-.72,.72,2.53,2.59,0,.095,ivory);
    plate(m,f,1.03,1.87,.375,.34,.093,teal);
    for(let j=0;j<5;j++)plate(m,f,1.03,1.81+j*.037,.281,.011,.112,ivory);
  });
  for(const i of [1,3])rainpipe(c,c.models[2].walls[i],.34,4.95,concrete);
  // На ортофото за корпусом — небольшая утоптанная площадка с дорожкой по периметру.
  for(const side of [-1,1]) {
    const u=-20.55,v=-36.63+side*4.93,[x,z]=c.world(u,v);
    const f=wallFrame([x,z],c.world(u+1,v),c.at(x,z));
    for(const end of [-1.32,1.32]){
      const a=f.point(end,0);
      beam(c.fixed,[a[0],c.at(...xz(a))-.05,a[2]],f.point(end,1.41),.061,.063,ivory);
      line(c.fixed,f,[end,.18],[end,.18,side*.76],.058,teal);
      line(c.fixed,f,[end,1.38],[end,.18,side*.76],.048,teal);
    }
    line(c.fixed,f,[-1.35,1.41],[1.35,1.41],.066,ivory);
    line(c.fixed,f,[-1.32,.18,.76*side],[1.32,.18,.76*side],.055,teal);
  }
}


// Линии на учебном асфальте идут по уклону без отдельной ровной плиты.
function stripe(c,x,z,u,v,width=.065,tint=ivory,lift=.126) {
  const L=Math.hypot(u-x,v-z),n=Math.ceil(L/.87);
  function point(t,side){
    const a=mix(x,u,t)+side*width*(v-z)/(2*L);
    const b=mix(z,v,t)-side*width*(u-x)/(2*L);
    const [X,Z]=c.world(a,b);
    return [X,c.at(X,Z)+lift,Z];
  }
  for(let i=0;i<n;i++)c.paving.quad(point(i/n,1),point(i/n,-1),point((i+1)/n,-1),point((i+1)/n,1),tint);
}
function roadGame(c) {
  const u=-4.15,v=23.61, faded=paint('#d8d6bc');
  const r=3.44, half=1.27, enter=Math.asin(half/r),toe=Math.sqrt(r*r-half*half);
  const xy=(r,t)=>[u+r*Math.sin(t),v+r*Math.cos(t)];
  for(let i=0;i<30;i++)stripe(c,...xy(1.05,i*tau/30),...xy(1.05,(i+1)*tau/30),.092,faded);
  for(let q=0;q<4;q++){
    const angle=j=>q*tau/4+enter+j*(tau/4-enter*2)/8;
    for(let i=0;i<8;i++)stripe(c,...xy(r,angle(i)),...xy(r,angle(i+1)),.09,faded);
  }
  for(const d of [-1.27,1.27]){
    stripe(c,u+d,9.65,u+d,v-toe,.086,faded);
    stripe(c,u+toe,v+d,8.6,v+d-.74,.086,faded);
    stripe(c,u-toe,v+d,-15.8,v+d-.47,.086,faded);
  }
  for(let i=0;i<8;i++) {
    const t=i*.29-1.015;
    stripe(c,u+t,15.12,u+t,16.45,.176,white);
    stripe(c,.88,23.45+t,2.18,23.34+t,.168,white);
    stripe(c,-11.23,23.4+t,-12.53,23.326+t,.168,white);
  }
}
function sail(c,f) {
  const m=c.fixed;
  // Борт клумбы скрывает торец среднего пролёта лестницы.
  for(const [j,d]of [[0,3.376],[1,2.48]]) {
    const y=.45*j,w=1.253-.138*j;
    block(m,f,-w,w,y-.072,y+.434,1.48,d,j?paint('#749341'):lime);
    pad(m,f,-w+.05,w-.05,1.57,d-.063,y+.441,paint('#644838'));
    plate(m,f,0,y+.132,2*w,.184,d+.019,j?leaf:ivory);
    for(let i=0;i<9;i++) {
      const x=-w*.815+i*.204*w, H=y+.45+.097*(i%2);
      const [a,b,z]=f.point(x,H,d-.17);
      shell(m,a,z,b-.113,b+.109,.12,.164,i%2?leaf:paint('#528254'),6);
      for(let k=-1;k<=1;k++)daisy(m,f,x+k*.064,H+.118+.025*k,.065,d-.063,j?(k?rose:sun):ivory);
    }
  }
  c.detail.add(f.point(0,1,2),near=>{
    const p=(s,h)=>f.point(s,h,2.041), hull=paint('#a76936');
    near.quad(p(-.551,1.1),p(-.29,.91),p(.335,.91),p(.625,1.1),hull);
    line(near,f,[0,1,2.04],[.025,2.021,2.04],.027,steel);
    near.face(p(-.023,1.94),p(-.038,1.17),p(-.437,1.164),white);
    near.face(p(.063,1.882),p(.058,1.18),p(.483,1.18),ivory);
    near.face(p(.06,1.33),p(.056,1.155),p(.507,1.155),sky);
    near.face(p(.04,2.015),p(.31,1.927),p(.038,1.86),rose);
    for(const s of [-.895,.895])posy(near,f,s,.876,2.082,.61);
  });
}
function gameEntrance(c) {
  const doors=[entry(c),entry(c,1)],front=doors[0],offset=front.spec.porch.offset;
  const f={point:(u,h,d=0)=>front.point(u+offset,h,d)};
  splitDoor(c.fixed,entry(c,2),.072,steel);
  const m=c.fixed;
  // Полоса белёного кирпича, узкий козырёк над входами и эмалированные перила.
  block(m,f,-3.67,3.67,3.364,3.52,.025,.662,paint('#648c86'));
  block(m,f,-3.7,3.7,3.47,3.552,.58,.75,teal);
  for(const side of [-1,1]){
    const u=3.208*side;
    for(const s of [1,-1])line(m,f,[u,1.756+.213*s,.219],[u,1.756+.213*s,1.447],.048,sun);
    line(m,f,[u,1.854,1.443],[u,1.03,3.378],.044,sun);
    for(let k=1;k<=5;k++)line(m,f,[u,1.11-k*.145,1.47+.316*k],[u,1.84-k*.134,1.47+.316*k],.027,[rose,teal,sky,sun][k%4]);
  }
  line(m,f,[-1.251,2.018,1.481],[1.251,2.018,1.481],.061,sun);
  c.detail.add(f.point(0,1.32),near=>{
    // Памятный щит с цифрами «85» и виньетками на фото главного крыльца.
    block(near,f,-.994,.994,1.06,3.336,.055,.139,paint('#dfecee'));
    const ink=paint('#b7394c');
    for(let i=0;i<9;i++){
      const a=i*.748+.22,x=.697*Math.cos(a),y=2.415+.574*Math.sin(a);
      badge(near,f,x,y,.214,.169,.151,paint('#8dc5df'));
      plate(near,f,x,y-.067,.25,.087,.167,white);
      for(let k=0;k<3;k++)plate(near,f,x-.072+.072*k,y-.032,.056,.16-.029*((i+k)%3),.171,navy);
    }
    lettering(near,f,0,2.388,.667,.529,.183,'85',ink);
    lettering(near,f,0,3.192,1.494,.133,.165,'ЧУСОВОЙ',ink);
    for(const g of doors) {
      const h=g.floor;
      plate(near,g,0,h+1.56,.33,.198,.117,g===front?steel:paint('#714637'));
      bell(near,g,.592,h+1.176);
      block(near,g,-.564,.564,h+2.15,h+2.227,.012,.144,ivory);
    }
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const x=side*(3.98+i*.974),y=.857+.19*(i%2);
      daisy(near,f,x,y,.182,.098,[sun,rose,sky,lime][i],white);
    }
    for(let k=0;k<6;k++)for(const s of [-1,1]){
      const y=.96-.16*k,z=1.44+.33*(k+1);
      line(near,f,[1.31*s,y+.012,z-.068],[3.21*s,y+.012,z-.068],.024,concrete);
    }
  });
  sail(c,f);roadGame(c);
  const rear=entry(c,2);
  for(const u of [-.841,2.855]){
    line(m,rear,[u,.073,1.481],[u,2.594,1.481],.073,paint('#aa3f32'));
    line(m,rear,[u,2.1,1.48],[u,2.53,.904],.042,rust);
  }
  block(m,rear,-1.166,3.23,2.563,2.702,-.028,1.834,teal);
  block(m,rear,-1.21,3.3,2.71,2.793,.011,1.864,paint('#657463'));
  c.detail.add(rear.point(1.17,1),near=>{
    for(const f of [rear,entry(c,3)]){
      for(let x=-f.spec.width/2+.062;x<f.spec.width/2;x+=.114)line(near,f,[x,.176,.091],[x,2.201,.091],.012,paint('#2e6249'));
      plate(near,f,.328,1.626,.245,.142,.119,ivory);
      badge(near,f,.326,1.626,.052,.052,.128,rose,9);
    }
  });
  for(const i of [1,3,7,9,13])rainpipe(c,c.models[0].walls[i],.293,6.46,zinc);
}


function returnRamp(c,f) {
  const m=c.fixed, red=paint('#954f40'),edge=1.17,turn=5.99,end=7.37;
  const point=f.point, channel=1.52, far=3.054, mid=.468;
  // Верхний марш у стены под окнами, нижний со стороны двора, между ними
  // разворотная площадка. Проход от ступеней на верхнюю площадку открыт.
  const slope=(a,b,z,q,top,low)=>{
    m.quad(point(a,top,z),point(b,low,z),point(b,low,q),point(a,top,q),concrete);
    for(const d of [z,q])m.quad(point(a,top,d),point(b,low,d),point(b,-.15,d),point(a,-.15,d),concrete);
    for(const d of [z+.052,q-.052]){
      const p=(t,h)=>point(mix(a,b,t),mix(top,low,t)+h,d);
      beam(m,p(0,.031),p(1,.031),.107,.105,concrete);
      for(let i=0;i<5;i++)beam(m,p(i*.25,0),p(i*.25,.898),.043,.048,red);
      for(const h of [.574,.908])pipe(m,[p(0,h),p(1,h)],.028,red,6);
    }
    // Допустимая в движке ступенчатая аппроксимация с перепадом около 1,5 см.
    const dir=Math.sign(b-a),df=(d,y,s)=>point(a+dir*s,y,dir>0?q-d:z+d);
    c.collision.flight?.({point:df},0,q-z,.113,(Math.abs(b-a)-.113)/29,top,(top-low)/29,30);
  };
  slope(edge,turn,.103,channel,.96,mid);
  // Между нижним поручнем и торцом лестницы остаётся 1,61 м для поворота.
  slope(turn,edge+1.61,channel+.117,far,mid,.099);
  block(m,f,turn,end,-.133,mid,.1,far,concrete);
  c.collision.flight?.(f,turn,end,far,.3,mid,0,1);
  for(const u of [turn+.76,end-.054])for(const d of [.157,far-.046])
    line(m,f,[u,mid,d],[u,mid+.92,d],.043,red);
  for(const h of [.574,.91]){
    const y=mid+h;
    pipe(m,[point(turn,y,.158),point(end-.043,y,.158),point(end-.043,y,far-.048),point(turn,y,far-.048)],.029,red,6);
    for(const s of [-1,1]){
      const u=s*1.073;
      pipe(m,[point(u,.96+h,s<0?.2:1.642),point(u,.96+h,1.821),point(u,h+.187,3.54),point(u,h+.163,3.79)],.029,red,6);
    }
  }
  for(const s of [-1,1])for(const [d,y] of [[1.694,.96],[2.735,.529],[3.56,.159]])
    line(m,f,[s*1.073,y-.02,d],[s*1.073,y+.905,d],.047,red);
  for(let j=0;j<6;j++){
    const y=.96-.16*j,d=2.04+.33*j;
    pad(m,f,-.984,.984,d-.069,d-.006,y+.008,sun);
    plate(m,f,0,y-.026,1.224,.047,d+.006,sun);
  }
}
function splitWindows(c,w) {
  const m=c.fixed,side=paint('#e9ce8d'),painted=paint('#b48f55');
  const width=6.52,x=10.483,depth=2.047;
  const f={point:(s,h,d=0)=>w.point(x+s,h,d+depth)};
  const half=width/2;
  block(m,w,x-half,x+half,-.413,6.52,-.031,depth,side);
  block(m,f,-half,half,-.425,-.101,-depth,.021,steel);
  block(m,f,-half-.159,half+.159,6.5,6.654,-depth-.1,.136,paint('#a0afb5'));
  for(const y of [6.82,7.12])line(m,f,[-half,y,-.16],[half,y,-.16],.031,steel);
  for(let u=-3.1;u<=3.16;u+=1.542)line(m,f,[u,6.63,-.16],[u,7.12,-.16],.029,steel);
  const ring=[[-half,0],[half,0],[half,-depth],[-half,-depth]].map(([s,d])=>xz(f.point(s,0,d)));
  c.collision.insert([ring]);
  // Число окон по высоте меняется вместе с маршем лестницы.
  const windows=[[.015,1.257,[0,1,2,3]],[1.373,2.897,[0,1,2]],[3.006,4.519,[0,1]],[4.625,6.021,[0,3]]];
  for(const [a,b,indices]of windows)for(const i of indices){
    const u=-1.704+i*1.08,l=u-.492,r=u+.492;
    plate(m,f,u,(a+b)/2,1.086,b-a+.09,.056,white);
    plane(m,f,l,r,a,b,.081,paint(['#47616b','#344949','#395366','#385653'][i]));
    block(m,f,l-.044,r+.044,a-.064,a-.017,.01,.154,ivory);
  }
  c.detail.add(f.point(0,2.81),near=>{
    for(let y=.13;y<6.44;y+=.177){
      plate(near,f,0,y,width,.02,.016,paint('#d0b579'));
      for(const side of [-1,1])line(near,f,[side*(half+.009),y,0],[side*(half+.009),y,-depth],.017,painted);
    }
    for(const s of [-1,1])block(near,f,s*half-.032,s*half+.032,-.11,6.53,-.06,.068,paint('#f5dda7'));
    for(const [a,b,indices]of windows)for(const i of indices){
      const u=-1.704+i*1.08;
      near.face(f.point(u-.474,b-.038,.086),f.point(u+.479,b-.038,.086),f.point(u-.474,b-.481,.086),paint('#4e6770'));
      if(i<2&&a<3) {
        daisy(near,f,u-.155,a+.481,.123,.103,i?sky:ivory);
        rosette(near,f,u+.266,a+.722,.121,.102,sun);
      }
    }
    // Табличка, эмблема-парус и прожектор над лестничными окнами.
    block(near,f,-3.188,-2.341,2.25,3.087,.043,.099,paint('#394c93'));
    for(const [text,y] of [['ДЕТСКИЙ САД',2.839],['СОЗВЕЗДИЕ',2.563]])lettering(near,f,-2.764,y,.742,.135,.117,text,ivory);
    plate(near,f,-2.77,3.262,.86,.188,.11,navy);
    lettering(near,f,-2.77,3.255,.73,.105,.127,'79Б',white);
    const q=(s,h,d=.115)=>f.point(s,h,d);
    plate(near,f,2.053,3.393,1.253,1.294,.108,ivory);
    near.face(q(1.58,3.83),q(2.294,3.992),q(2.289,3.184),rose);
    near.face(q(1.473,3.419),q(2.726,3.419),q(2.083,2.849),sun);
    for(const s of [1.73,2.12,2.48])near.face(q(s-.22,2.818),q(s+.211,2.818),q(s,3.083),blue);
    block(near,f,-.209,.208,4.61,4.834,.096,.328,steel);
    plate(near,f,0,4.718,.336,.148,.335,light);
    line(near,f,[.198,4.565,.087],[2.85,4.565,.087],.027,steel);
  });
}
function siding(c) {
  const {walls}=c.models[0], m=c.fixed,f=entry(c);
  splitWindows(c,walls[7]);returnRamp(c,f);arch(c,f);
  c.detail.add(f.point(0,2),near=>{
    splitDoor(near,f,.312,ivory,true);
    bell(near,f,.799,2.203,.156);
    block(near,f,-.792,.792,3.133,3.564,.031,.093,ivory);
    plate(near,f,0,3.348,1.407,.363,.099,paint('#506372'));
  });
  for(const [i,w]of walls.entries()) {
    c.detail.add(w.point(w.length*.51,3),m=>{
      for(let y=.731;y<6.41;y+=.181)plate(m,w,w.length*.5,y,w.length,.021,.024,paint('#cdc4ae'));
      for(const u of [.025,w.length-.025])block(m,w,u-.052,u+.052,.574,6.477,.024,.086,ivory);
      for(let u=3.7;u<w.length-1;u+=4.593)plate(m,w,u,3.508,.034,5.808,.029,paint('#dbd5c5'));
      line(m,w,[0,3.329,.036],[w.length,3.398,.036],.024,paint('#827f75'));
    });
    if([0,2,3,5,6].includes(i))rainpipe(c,w,.164,6.63,white);
  }
  for(const p of [5.05,18.36]) {
    const w=walls[0],a=w.point(p,7.22,-3.1),b=w.point(p,9.3,-3.1);
    beam(m,a,b,.037,.036,steel);
    line(m,w,[p-.413,9.074,-3.1],[p+.381,9.074,-3.1],.039,zinc);
  }
  flowerBed(c,-25.71,11.23,1.176,1.071,.195,ivory);
  flowerBed(c,-25.064,7.68,.606,1.877,.205,ivory);
  flowerBed(c,-25.141,3.81,.592,1.412,.198,ivory);
  // Короткий переход на учебной площадке, между пандусом и клумбой.
  const chalk=paint('#e2dfc7');
  for(let i=0;i<10;i++)stripe(c,-23.43+i*.189,4.71,-23.43+i*.189,6.04,.087,chalk,.145);
  for(const x of [-23.95,-21.27])stripe(c,x,1.32,x,10.82,.057,chalk,.143);
  for(let j=0;j<6;j++)stripe(c,-22.61,6.66+.97*j,-22.61,7.124+.97*j,.068,chalk,.145);
  for(const v of [7.55,8.04,8.54])stripe(c,-21.09,v,-17.87,v,.067,chalk,.145);
}


function mural(c,f) {
  const m=c.fixed,u=f.length/2, skyBlue=paint('#6ab9c9');
  block(m,f,u-1.22,u+1.22,.284,3.521,.015,.104,ivory);
  plate(m,f,u,1.907,2.236,3.016,.114,paint('#e8eddf'));
  // Изображение на глухом торце тамбура. Силуэты на панораме читаются лишь в целом.
  c.detail.add(f.point(u,1.93),near=>{
    for(let k=0;k<15;k++){
      const p=i=>[u+.534*Math.sin(.08+i*.297),2.03+.674*Math.cos(.08+i*.297),.137];
      line(near,f,p(k),p(k+1),.066,skyBlue);
    }
    const outline=paint('#3e8a9d');
    for(const j of [-1,1]){
      const x=u+j*.299;
      badge(near,f,x,1.551,.14,.166,.147,outline,9);
      plate(near,f,x,1.191,.172,.413,.145,skyBlue);
      for(const s of [-1,1]){
        line(near,f,[x+s*.053,1.341,.145],[x+s*.21,1.51,.145],.056,outline);
        line(near,f,[x+s*.044,1.014,.145],[x+s*.079,.812,.145],.074,outline);
      }
    }
    for(const [i,j]of [[-.79,2.222],[-.61,2.79],[.34,2.863],[.77,2.624],[.71,1.04]])
      rosette(near,f,u+i,j,.147,.087,skyBlue);
    for(const h of [.43,3.31])plate(near,f,u,h,2.18,.024,.16,skyBlue);
  });
}
function flag(c,f) {
  const pole=c.fixed;
  pipe(pole,[f.point(-.934,2.441,.064),f.point(-.974,3.807,.891)],.023,zinc,6);
  for(let i=0;i<3;i++){
    const p=(s,t)=>f.point(-.965-.861*s,3.707-.084*s-.179*t,.843-.109*t+.069*Math.sin(s*7));
    for(let k=0;k<6;k++)pole.quad(p(k/6,i),p((k+1)/6,i),p((k+1)/6,i+1),p(k/6,i+1),[white,navy,rose][i]);
  }
}
function playCar(c){
  const p=c.site.stars.truck,[x,z]=p,[co,si]=c.site.stars.axis.slice(-2);
  const f=wallFrame(p,[x+co,z+si],c.at(x,z)),m=c.fixed,yellow=paint('#e3b33c');
  block(m,f,-1.14,1.21,.244,.49,-.49,.49,paint('#934838'));
  block(m,f,.517,1.254,.49,.733,-.461,.461,yellow);
  block(m,f,-.213,.653,1.286,1.362,-.502,.502,yellow);
  for(const s of [-1,1]){
    for(const u of [-.162,.596])line(m,f,[u,.48,.415*s],[u,1.34,.415*s],.073,yellow);
    plate(m,f,-.68,.61,.92,.238,.477*s,yellow);
    for(const u of [-.647,.859]){
      pipe(m,[f.point(u,.277,.355*s),f.point(u,.277,.524*s)],.22,black,10,true);
      badge(m,f,u,.272,.228,.228,.531*s,black,12);
      badge(m,f,u,.272,.114,.114,.541*s,ivory,10);
    }
  }
}
function brick(c){
  const front=entry(c,0,1),m=c.fixed,house=c.models[0],north=house.walls[0],west=house.walls[7];
  flag(c,front);mural(c,c.models[1].walls[3]);playCar(c);
  for(const u of [-16.08,-12.16,-8.12])flowerBed(c,u,-17.48,1.603,.636,.162,ivory);
  c.detail.add(front.point(0,1.586),near=>{
    splitDoor(near,front,.196,steel);
    bell(near,front,.87,1.92);
    plate(near,front,-1.338,2.38,.893,.241,.108,navy);
    lettering(near,front,-1.338,2.381,.799,.153,.128,'81',white);
    plate(near,front,1.142,2.154,.647,.451,.102,navy);
    lettering(near,front,1.142,2.154,.55,.112,.139,'САД',ivory);
    for(const u of [-1.72,1.73])ovalLamp(near,front,u,2.473);
    for(const u of [-1.37,0,1.37])plate(near,front,u,2.856,1.27,.033,.105,paint('#824835'));
  });
  for(const [i,w]of house.walls.entries()) {
    block(m,w,0,w.length,6.068,6.18,.012,.14,paint('#cec1a7'));
    block(m,w,-.093,w.length+.093,6.349,6.429,.047,.227,ivory);
    c.detail.add(w.point(w.length*.5,2.9),near=>{
      line(near,w,[.04,3.379,.043],[w.length-.021,3.354,.045],.036,paint('#714431'));
      if(i!==7&&i!==0)return;
      for(const [k,[f,y,width,height]]of c.site.buildings[0].facades[i].windows.entries()){
        const u=f*w.length,h=y+height;
        block(near,w,u-width/2-.126,u+width/2+.126,h+.034,h+.119,.047,.143,ivory);
        block(near,w,u-width/2-.068,u+width/2+.068,y-.076,y-.028,.052,.207,white);
        if(i===0)continue;
        for(let j=-1;j<=1;j++) {
          const s=u+width*.334*j,top=y+.471+.166*((k+j+3)%3);
          daisy(near,w,s,top,.103,.14,white,k%3?ivory:sun);
          if(j===0)rosette(near,w,s+.136,top+.346,.141,.071,ivory);
        }
      }
    });
    if([0,2,4,6].includes(i))rainpipe(c,w,i===0?4.7:.232,6.556,zinc);
  }
  // Низкий синий односкатный козырёк на северном дворовом фасаде.
  const low=6.36,high=14.18,y=3.4,dt=2.085;
  const roofing=paint('#466e8a'),post=paint('#365878');
  m.quad(north.point(low,y,.09),north.point(high,y,.09),north.point(high,y-.506,dt),north.point(low,y-.506,dt),roofing);
  line(m,north,[low,y-.51,dt],[high,y-.51,dt],.121,post);
  for(const u of [low+.137,high-.154]){
    const [x,,z]=north.point(u,0,dt-.124);
    beam(m,[x,c.at(x,z)-.056,z],north.point(u,y-.5,dt-.124),.111,.134,post);
    line(m,north,[u,y-.511,dt],[u,y,.04],.107,post);
  }
  for(let s=low+.212;s<high;s+=.453)line(m,north,[s,y+.02,.047],[s,y-.496,dt],.036,paint('#7892a1'));
  const side=entry(c,1);
  splitDoor(m,side,.239,steel,true);
  ovalLamp(m,side,.989,2.757);
}

export function stars({site,fixed,paving,detail,at,models,collision}) {
  if(!site.stars)return;
  const c={site,fixed,paving,detail,at,models,collision,...axes(site)};
  for(const info of site.stars.gates??[])gate(c,info);
  for(const row of site.stars.hedges??[])greenRow(c,row);
  switch(site.id){
    case 'constellation-29': twins(c,false);break;
    case 'constellation-23': twins(c,true);break;
    case 'constellation-4': gameEntrance(c);break;
    case 'constellation-79': siding(c);break;
    case 'constellation-81': brick(c);break;
  }
}


// Полупрозрачный на снимке козырёк 79Б опирается на две консоли у двери.
// Свободный торец площадки нужен для выхода на верхний марш пандуса.
function arch(c,f) {
  const m=c.fixed, poly=paint('#dbdac8'), frame=paint('#ede9da');
  const p=(j,d)=>f.point(-1.138*Math.cos(Math.PI*j/12),3.206+.546*Math.sin(Math.PI*j/12),d);
  for(let j=0;j<12;j++){
    m.quad(p(j,.04),p(j,1.679),p(j+1,1.679),p(j+1,.04),j%3?poly:paint('#cecfbd'));
    for(const d of [.085,.846,1.67])beam(m,p(j,d),p(j+1,d),.04,.053,frame);
    if(j%3===0)beam(m,p(j,.04),p(j,1.66),.052,.052,frame);
  }
  beam(m,p(12,.04),p(12,1.66),.052,.052,frame);
  for(const s of [-1,1]){
    const u=1.07*s;
    line(m,f,[u,2.136,.107],[u,3.226,.107],.054,ivory);
    line(m,f,[u,2.191,.107],[u,3.206,1.292],.067,ivory);
    line(m,f,[u,3.206,.047],[u,3.206,1.672],.06,ivory);
    for(const d of [.843,1.671])line(m,f,[s*.78,3.213,d],[s*.557,3.667,d],.044,ivory);
  }
  for(const d of [.843,1.671])line(m,f,[-1.119,3.206,d],[1.119,3.206,d],.055,frame);
  line(m,f,[0,3.211,1.671],[0,3.741,1.671],.039,ivory);
}

function greenRow(c,{points,width,height}) {
  const tints=['#658542','#708b4c','#7d9652','#70894a','#628547'].map(paint);
  for(let k=1;k<points.length;k++){
    const f=wallFrame(points[k-1],points[k],0), n=Math.ceil(f.length/(width*.56));
    for(let i=0;i<n;i++){
      const seed=(k*3+i*7)%5,t=(i+.5)/n,r=width*(.452+seed*.019);
      const [x,,z]=f.point(f.length*t,0,r*(seed-2)*.045);
      const y=c.at(x,z),H=height*(.927+seed*.038),p=tints[seed];
      shell(c.fixed,x,z,y-.02,y+H*.5,.71*r,r,p,6);
      shell(c.fixed,x,z,y+H*.5,y+H*.901,r,r*.796,p,6);
      shell(c.fixed,x,z,y+H*.901,y+H*1.06,r*.796,0,p,6);
    }
  }
}
function flowerBed(c,u,v,a,r,h,tint) {
  const [X,Z]=c.world(u,v),Y=c.at(X,Z);
  const p=(i,x,y)=>{
    const t=tau*i/18,[x0,z0]=c.world(u+x*a*Math.cos(t),v+x*r*Math.sin(t));
    return [x0,c.at(x0,z0)+y,z0];
  };
  for(let i=0;i<18;i++){
    c.fixed.quad(p(i,1,.012),p(i+1,1,.012),p(i+1,1,h),p(i,1,h),tint);
    c.fixed.quad(p(i,1,h),p(i+1,1,h),p(i+1,.86,h),p(i,.86,h),ivory);
    c.fixed.face([X,Y+h-.017,Z],p(i,.86,h-.013),p(i+1,.86,h-.013),paint('#5f5438'));
  }
  c.detail.add([X,Y,Z],m=>{
    const count=Math.ceil(a*r*6);
    for(let i=0;i<count;i++){
      const d=.69*Math.sqrt((i+.5)/count),p0=2.4*i;
      const [x,z]=c.world(u+a*d*Math.cos(p0),v+r*d*Math.sin(p0)),y=c.at(x,z)+h;
      const top=y+.156+(i%4)*.034, radius=.14+.02*(i%3);
      shell(m,x,z,y-.032,top-.029,radius*.5,radius,i%2?leaf:paint('#489255'),5);
      shell(m,x,z,top-.04,top+.041,radius,radius*.34,leaf,5);
      shell(m,x,z,top,top+.084,.083,.035,[rose,sun,ivory,paint('#d17ba5')][i%4],6);
      disc(m,x,z,top+.084,.034,sun,6);
    }
  });
}

