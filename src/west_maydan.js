// Улица 2-й Майдан. Поворот с трассы по панораме июля 2013 года.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=rpwz1dXQou5jAYqRroWHIw
// Фасад дома 2Д, настил, лестница и чан по фотографиям «Лесной сказки».
// https://perm.sutochno.ru/chusovoy/1691474
// https://chandom.ru/object/dom-36m2-chan-kuhnya-wi-fi-18/
// Расположение малых предметов внутри дворов приблизительное.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,faceAt,foundation,skin,steps} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';

const charcoal=col('#293239'),night=col('#1c2b37'),steel=col('#596165');
const white=col('#e7ebea'),warm=col('#c39b69'),cedar=col('#b68655');
const iron=col('#464947'),sill=col('#917454'),zinc=col('#aab3b5');
const pane=col('#49637a'),chalk=col('#eae8d9'),marker=col('#313638');
const xy=([x,,z])=>[x,z];
const tau=2*Math.PI;

function flue(c,base,top,w){
  beam(c.detail,base,top,w,w,zinc);
  const [x,y,z]=top;
  beam(c.detail,[x,y-.17,z],[x,y-.06,z],w+.034,w+.034,steel);
  beam(c.detail,[x,y-.015,z],[x,y+.05,z],w+.116,w+.116,iron);
}

// The two narrow upper lights are cut to the angle of the roof.
function upperLights(c,f,mid,base){
  const q=(x,y,d=.049)=>f.point(mid+x,base+y,d);
  const rail=(x0,y0,x1,y1)=>beam(c.detail,q(x0,y0,.078),q(x1,y1,.078),.056,.057,white);
  plane(c.detail,f,mid-.391,mid+.391,base+2.74,base+4.77,.05,pane);
  for(const x of [-.391,.391])rail(x,2.74,x,4.77);
  for(const y of [2.74,3.61,4.77])rail(-.391,y,.391,y);
  for(const s of [-1,1]){
    const a=s*.525,b=s*1.38,t=s*.641;
    c.detail.quad(q(a,2.74),q(b,2.74),q(t,4.29),q(a,4.29),pane);
    rail(a,2.74,b,2.74);rail(b,2.74,t,4.29);rail(t,4.29,a,4.29);rail(a,4.29,a,2.74);
    rail(a,3.38,s*1.07,3.38);
  }
  block(c.detail,f,mid-1.68,mid+1.68,base+2.815,base+2.936,.10,.2,zinc);
}

function glazedDoor(c,f,mid,deck){
  const y=deck+.055,t=deck+2.42;
  for(const [a,b,seed] of [[-1.49,-.44,241],[-.38,.38,244],[.44,1.49,249]]){
    const l=mid+a,r=mid+b;
    plane(c.b,f,l,r,y,t,.048,pane);
    newtownPane(c.glass,f,l,r,y,t,.059,seed,'hall');
    for(const x of [l,r])block(c.detail,f,x-.038,x+.038,y-.035,t+.035,.06,.112,white);
    for(const h of [y,y+.76,y+2.0,t])block(c.detail,f,l,r,h-.036,h+.036,.058,.105,white);
  }
  for(const x of [mid-.335,mid+.335])block(c.fine,f,x-.022,x+.022,y,y+1.98,.11,.143,chalk);
  block(c.fine,f,mid-.338,mid-.309,y+.94,y+1.18,.14,.22,steel);
  block(c.fine,f,mid-.34,mid-.19,y+1.14,y+1.174,.188,.228,steel);
  upperLights(c,f,mid,deck);
}

function cabin(c,b){
  const p=b.p,base=p.reduce((a,q)=>a+c.at(...q),0)/4;
  const f=faceAt(p,2,base),w=f.length,d=faceAt(p,1,base).length,u=w/2;
  const {bottom,hi}=foundation(c.at,p,base);
  const deck=Math.max(.37,hi+.19),eave=deck+.044,peak=eave+b.rise;
  const P=f.point;
  block(c.b,f,.05,w-.05,bottom,deck,-d,0,charcoal);
  block(c.detail,f,-.14,w+.14,deck-.146,deck,-d-.9,1.22,sill);
  for(const dz of [.67,1.06,-d-.82])for(const x of [.066,u,w-.066]){
    const [a,y,z]=P(x,deck-.14,dz);
    beam(c.detail,[a,c.at(a,z)-.075,z],[a,y,z],.126,.126,iron);
  }
  for(let i=0;i<8;i++)block(c.fine,f,-.11,w+.11,deck,deck+.024,.004+i*.151,.146+i*.151,i%3===2?cedar:warm);
  steps(c,f,u,deck+.025,1.58,2.06,{landing:1.23,deck:'#947350',edge:'#b38d69',tread:.275});
  for(const i of [0,2]){
    const sf=faceAt(p,i,base),q=sf.point;
    c.boards.face(q(0,eave),q(w,eave),q(u,peak),night,[[0,0],[w/2.3,0],[u/2.3,b.rise/2.45]]);
    block(c.detail,sf,0,w,deck-.16,eave,.008,.043,charcoal);
    for(const side of [0,w]){
      beam(c.detail,q(side,eave,.015),q(u,peak,.015),.18,.19,charcoal);
      beam(c.fine,q(side,eave,.084),q(u,peak,.084),.04,.052,steel);
    }
    if(i===2)glazedDoor(c,sf,u,deck);
    else{
      skin(c.boards,sf,u-.47,u+.47,deck+.016,deck+2.17,.056,'#755b44');
      newtownPane(c.glass,sf,u-.36,u+.36,deck+1.12,deck+2,.074,725,'hall');
      newtownPane(c.glass,sf,u-.45,u+.45,deck+2.86,deck+3.86,.075,732,'room');
    }
  }
  const roof=col(b.roof);
  for(const x of [-.08,w+.08]){
    const p0=P(x,deck-.134,.26),p1=P(x,deck-.134,-d-.23);
    const q0=P(u,peak+.055,.26),q1=P(u,peak+.055,-d-.23);
    c.metal.quad(p0,p1,q1,q0,roof,[[0,0],[d/2.2,0],[d/2.2,3.15],[0,3.15]]);
    beam(c.detail,p0,q0,.105,.118,steel);beam(c.detail,p1,q1,.097,.111,steel);
    beam(c.detail,p0,p1,.087,.127,zinc);
    for(let i=1;i<12;i++){
      const dz=.26-(d+.49)*i/12;
      beam(c.fine,P(x,deck-.116,dz),P(u,peak+.071,dz),.022,.027,zinc);
    }
  }
  beam(c.b,P(u,peak+.057,.29),P(u,peak+.057,-d-.26),.15,.146,zinc);
  flue(c,P(.72,deck+1.6,-2.6),P(.72,deck+4.12,-2.6),.15);
}

// The outdoor firebox and the tub above it are octagonal in the winter view.
function tub(c,x,z){
  const y=c.at(x,z),f=wallFrame([x-2,z],[x+2,z],y);
  const p=(u,v,h)=>f.point(2+u,h,v);
  const circ=(i,r,h)=>p(r*Math.cos(i*tau/8),r*Math.sin(i*tau/8),h);
  const ring=(r0,h0,r1,h1,tint)=>{
    for(let i=0;i<8;i++){
      c.detail.quad(circ(i,r0,h0),circ(i+1,r0,h0),circ(i+1,r1,h1),circ(i,r1,h1),tint);
    }
  };
  ring(.57,-.165,.57,.64,iron);
  ring(.63,.62,.996,1.31,charcoal);
  ring(.996,1.31,.93,1.355,steel);
  ring(.93,1.355,.93,1.185,cedar);
  for(let i=0;i<8;i++){
    c.detail.face(circ(i,.93,1.185),circ(i+1,.93,1.185),p(0,0,1.185),pane);
    beam(c.fine,circ(i,1,1.36),circ(i+1,1,1.36),.084,.061,warm);
  }
  beam(c.detail,p(-.31,0,.34),p(-1.26,0,.62),.128,.128,iron);
  flue(c,p(-1.25,0,.62),p(-1.25,0,3.87),.116);
  for(const side of [-.29,.29]){
    const base=p(2.06,side,0);
    base[1]=c.at(base[0],base[2])-.048;
    beam(c.detail,base,p(.91,side,1.33),.086,.09,sill);
  }
  for(let j=1;j<=5;j++)block(c.detail,f,3.98-j*.204,4.21-j*.204,j*.238,j*.238+.052,-.332,.332,warm);
  beam(c.fine,p(2.02,.29,0),p(2.02,.29,.79),.044,.046,steel);
  beam(c.fine,p(2.02,.29,.79),p(.93,.29,1.88),.043,.045,steel);
  beam(c.fine,p(.93,.29,1.19),p(.93,.29,1.88),.043,.045,steel);
  c.collision.insert([Array.from({length:8},(_,i)=>xy(circ(i,.995,0)))]);
}


// A small barrel sauna stands to the side of the outdoor hearth.
function barrel(c,x,z){
  const base=c.at(x,z),f=wallFrame([x+1.86,z-1.18],[x+1.86,z+1.18],base);
  const p=f.point;
  const a=(j,r,d)=>p(1.18+r*Math.cos(tau*j/24),1.31+r*Math.sin(tau*j/24),d);
  for(const u of [-.62,-3.18])block(c.detail,f,.21,2.15,-.22,.46,u,u+.14,sill);
  for(let j=0;j<24;j++){
    const v=a(j,1.13,0),w=a(j+1,1.13,0),t=a(j,1.13,-3.72),s=a(j+1,1.13,-3.72);
    c.detail.quad(v,w,s,t,j%2?warm:cedar);
    c.detail.face(v,w,p(1.18,1.31),cedar);
    c.detail.face(s,t,p(1.18,1.31,-3.72),cedar);
    beam(c.fine,v,w,.046,.045,sill);
    if(j<12)c.detail.quad(a(j,1.185,.12),a(j+1,1.185,.12),a(j+1,1.185,-3.84),a(j,1.185,-3.84),iron);
    for(const d of [-.34,-1.82,-3.29])beam(c.fine,a(j,1.14,d),a(j+1,1.14,d),.037,.043,steel);
  }
  skin(c.boards,f,.765,1.595,.34,2.25,.019,'#896344');
  for(const u of [.76,1.6])block(c.detail,f,u-.048,u+.048,.34,2.27,.02,.095,warm);
  block(c.detail,f,.71,1.65,2.19,2.275,.02,.095,warm);
  plane(c.detail,f,.96,1.4,1.35,1.93,.043,charcoal);
  block(c.fine,f,1.455,1.52,1.135,1.2,.04,.16,zinc);
  steps(c,f,1.18,.34,1.12,.97,{landing:.47,deck:'#9f7b52',edge:'#bc945f'});
  flue(c,p(.9,2.3,-3.06),p(.9,3.56,-3.06),.102);
  c.collision.insert([[xy(p(0,0)),xy(p(2.36,0)),xy(p(2.36,0,-3.72)),xy(p(0,0,-3.72))]]);
}

function grill(c,x,z){
  const f=wallFrame([x-.42,z+.25],[x+.42,z+.25],c.at(x,z));
  for(const a of [.035,.805])for(const d of [-.42,-.056]){
    beam(c.fine,f.point(a,-.15,d),f.point(a,.92,d),.038,.038,iron);
  }
  block(c.detail,f,0,.84,.67,.928,-.47,0,charcoal);
  block(c.detail,f,.034,.806,.929,.944,-.436,-.034,marker);
  for(let j=0;j<8;j++)beam(c.fine,f.point(.09+j*.09,.954,-.474),f.point(.09+j*.09,.954,0),.014,.014,steel);
}

function entrance(cell){
  for(const [x,z] of [[1211.7,5692.5],[1211.1,5701.7],[1219.6,5693.6],[1219.1,5700.8],[1228.6,5694.2]]){
    const c=cell(x,z),f=wallFrame([x,z+.058],[x,z-.058],c.at(x,z));
    block(c.detail,f,0,.116,-.08,.78,-.06,.06,chalk);
    block(c.fine,f,-.002,.118,.56,.714,-.062,.062,marker);
    plane(c.fine,f,.028,.088,.585,.68,.068,white);
  }
}

export function detail(cell,ground,context,plan){
  const b=plan.buildings.find(h=>h.id==='maydanAF');
  if(b){
    const c=cell(2007,5571);
    cabin(c,b);
    tub(c,2001.2,5578.1);
    barrel(c,1997.1,5568.3);
    grill(c,2001.3,5572.4);
  }
  entrance(cell);
}
