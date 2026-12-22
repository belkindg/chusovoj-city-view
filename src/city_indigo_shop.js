import {block, plane, wallFrame, renderSign} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, trim, metal, zinc, steps, shaft, surface} from './newtown_forms.js';
import {datum, point, grade, apron, walls, door, bay, canopy, gutters, vent, felt} from './old_inner_forms.js';
import {car} from './fox_base_forms.js';
import {disc, close, condenser, stair, plot, delivery} from './city_indigo_detail.js';

const milk='#dfdfd8', steel='#abb3b1', tin='#8f9998';
const line='#c1c3bc', frame='#95a4a7';
const floor=.644, crown=6.67, parapet=8.59;
const levels=[floor,2.49,3.08,3.93,4.82,5.48,crown];
const lean=y=>.044+.178*(y-floor);

// The show windows wrap both corners. The sloping face projects towards the
// avenue. Narrow return panes close the wedge at the ends of the two side walls.
function curtain(c,f,min,max,num,lower,upper,side){
  const colors=['#2b4559','#385772','#355973','#436880','#5e8196','#7294a4'];
  function p(i,y,d=0){
    let u=min+(max-min)*i/num;
    if(side===1 && i===num)u+=lean(y);
    if(side===-1 && i===0)u-=lean(y);
    return f.point(u,y,(side?.047:lean(y))+d);
  }
  const dark=paint('#617782'),post=paint(frame);
  for(let j=lower;j<upper;j++){
    const a=levels[j],b=levels[j+1];
    for(let i=0;i<num;i++){
      const col=tone(colors[j],[.94,1,.93,1.035,.96,1.044][(i+2*j)%6]);
      c.b.quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),col);
      // Low, broken bands of reflected light continue across the mullions.
      if(j===0||j===3||j===5){
        const ratio=k=>j===0?.34-.08*Math.cos(k*.514):j===3?.65+.24*Math.sin(k*.43):.44+.32*Math.sin(k*.58);
        const z=k=>p(k,a+(b-a)*ratio(k),.009);
        c.b.quad(p(i,a,.009),p(i+1,a,.009),z(i+1),z(i),tone(col,j===0?1.43:.77));
      }
      if(j===0||j===1){
        const h=a+.32*(b-a);
        c.b.quad(p(i,h,.013),p(i+1,h+.031,.013),p(i+1,h+.073,.013),p(i,h+.04,.013),tone(col,1.78));
      }
    }
  }
  for(let i=0;i<=num;i++){
    const w=i===0||i===num?.097:.048;
    beam(c.b,p(i,levels[lower],.027),p(i,levels[upper],.027),w,w,post);
  }
  for(let j=lower;j<=upper;j++){
    const y=levels[j];
    beam(c.b,p(0,y,.021),p(num,y,.021),.077,.062,j===lower?dark:post);
  }
}

function cladding(c,f,a,b,y,t,d){
  block(c.b,f,a,b,y,t,-.014,d,paint(milk));
  c.detail(batch=>{
    for(let i=t-.239;i>y;i-=.24)plane(batch,f,a,b,i-.013,i,d+.008,paint(line));
    for(let i=a+2.97;i<b;i+=2.97)plane(batch,f,i-.014,i+.014,y,t,d+.012,paint('#aaaead'));
  });
  block(c.b,f,a-.026,b+.026,t-.076,t,d-.06,d+.039,paint('#969e9f'));
  block(c.b,f,a-.024,b+.024,y-.067,y+.016,d-.076,d+.047,paint('#b9bbb4'));
}

function cosmetic(c,f,u,y,d){
  const word=(v,t,text,w,h)=>renderSign(c.signs,f,v,t,d+.048,text,w,h,'transparent','#a31542','street');
  word(u-.34,y+.075,'магнит',2.05,.676);
  word(u-.13,y-.268,'косметик',1.36,.296);
  disc(c.b,f,u+1.03,y+.062,d+.02,.463,.565,'#ba1846');
  disc(c.b,f,u+.68,y+.093,d+.025,.443,.55,'#3a944e');
  disc(c.b,f,u+.85,y-.014,d+.042,.246,.45,'#e6ae3e');
}
function porch(c,f){
  const m=f.length/2,Y=f.point(0,0)[1],a=m-2.87,b=m+2.87;
  const depth=1.78,outer=2.53,cap=3.52;
  const ink=paint('#b7c4c6'),al=paint('#879295');
  close(c,f,a,b,0,depth);
  block(c.b,f,a,b,-.35,cap,.01,depth,paint('#4f6878'));
  block(c.b,f,a,b,-.39,floor,-.02,depth+.02,paint('#89867f'));
  steps(c,f,m,floor,6.78,depth,1.036,true);
  for(const s of [-1,1]){
    for(const d of [1.45,2.79]){
      const x=m+s*3.297,y=grade(c,f,x,d);
      beam(c.b,f.point(x,y,d),f.point(x,floor+.89,d),.061,.061,al);
    }
    if(s<0)for(const y of [floor+.49,floor+.88])
      beam(c.b,f.point(m+s*3.297,y,1.45),f.point(m+s*3.297,y,2.79),.056,.056,al);
    const x=m+s*2.866;
    for(const d of [.27,.98,depth])beam(c.b,f.point(x,floor,d),f.point(x,cap,d),.078,.078,ink);
    for(const y of [floor,2.81])beam(c.b,f.point(x,y,.26),f.point(x,y,depth),.088,.092,ink);
  }
  // Four doors and fixed side windows in an aluminium vestibule.
  for(let i=0;i<6;i++){
    const l=a+(b-a)*i/6,r=a+(b-a)*(i+1)/6;
    plane(c.b,f,l,r,floor,2.936,depth+.014,ink);
    plane(c.b,f,l+.05,r-.05,floor+.11,2.856,depth+.026,paint(i===0||i===5?'#375268':'#698596'));
    plane(c.b,f,l+.04,r-.04,.871,.941,depth+.042,ink);
    plane(c.b,f,l+.03,l+.083,2.936,cap,depth+.031,ink);
    if(i>0&&i<5)c.detail(g=>{
      const u=i%2? r-.125:l+.125;
      block(g,f,u-.022,u+.022,1.397,1.93,depth+.032,depth+.115,trim);
      plane(g,f,l+.31,r-.31,1.82,2.06,depth+.05,paint(i===2?'#c99753':'#ddd7c6'));
    });
  }
  for(const s of [-1,1]){
    const u=m+s*2.344;
    plane(c.b,f,u-.329,u+.329,1.252,2.29,depth+.046,paint(s<0?'#4f738b':'#475069'));
    plane(c.b,f,u-.302,u+.304,1.326,1.881,depth+.053,paint(s<0?'#829391':'#73748b'));
    disc(c.b,f,u,2.083,depth+.058,.241,.241,'#cabca7',10);
  }
  block(c.b,f,m-3.9,m+3.9,3.452,3.575,.415,outer,paint('#8a6755'));
  block(c.b,f,m-3.956,m+3.956,3.453,4.556,outer-.176,outer,paint('#b94320'));
  for(const s of [-1,1]){
    beam(c.b,f.point(m+s*3.895,3.62,outer+.011),f.point(m+s*1.15,4.026,outer+.011),.032,.032,paint('#e3aa6a'));
    for(const y of [3.454,4.546])beam(c.b,f.point(m,y,outer),f.point(m+s*3.95,y,outer),.053,.048,paint('#8b4324'));
  }
  disc(c.b,f,m-.43,4.01,outer+.032,3.02,1.08,'#f0dfb6',20);
  disc(c.b,f,m+3.18,4.011,outer+.036,.82,1.023,'#e9dab9');
  disc(c.b,f,m-1.546,4.012,outer+.054,.543,.57,'#df9d3b');
  renderSign(c.signs,f,m-.307,4.037,outer+.077,'Берег',2.161,.978,'transparent','#73321f','carved');
  const name='УНИВЕРСАМ';
  // Raised letters sit on a separate rail above the illuminated fascia.
  for(const u of [m-1.583,m,m+1.583])beam(c.b,f.point(u,4.55,outer-.136),f.point(u,4.93,outer-.136),.06,.075,metal);
  renderSign(c.signs,f,m,4.813,outer-.016,name,4.993,.712,'transparent','#fffdf2','street');

  // Short side ramp on the uphill side of the entrance.
  const edge=m+3.39,run=f.length-edge-.03;
  const side=wallFrame(point(f,edge,2.65),point(f,edge,1.497),Y);
  const bottom=grade(c,side,.55,run)+.119;
  const p=(u,t,h=0)=>side.point(u,(1-t)*floor+t*bottom+h,run*t);
  c.b.quad(p(0,0),p(side.length,0),p(side.length,1),p(0,1),paint('#98998d'));
  c.collision.flight(side,0,side.length,run/16,run/16,floor,(floor-bottom)/16,16);
  for(const u of [0,side.length]){
    for(const t of [0,.315,.68,1])beam(c.b,p(u,t,-.22),p(u,t,.927),.042,.043,al);
    for(const h of [.43,.91])beam(c.b,p(u,0,h),p(u,1,h),.044,.044,al);
    beam(c.b,p(u,0,-.064),p(u,1,-.064),.086,.138,metal);
  }
}

export function shop(c,r){
  const Y=datum(c,r),[north,front,south,back]=walls(c,r,Y,parapet,'#dddad0','plaster','#9c988e',.45);
  const L=north.length,W=front.length;
  // Common plinth and folded glazed frontage.
  for(const [f,l,q] of [[front,0,W],[north,7.4,L],[south,0,11.76]]){
    surface(c.stone,f,l,q,-.98,floor,.025,'#99968c');
    block(c.b,f,l,q,floor-.114,floor,-.06,.124,paint('#cad0cb'));
  }
  curtain(c,front,0,W,13,0,6,0);
  curtain(c,north,L-6.14,L,5,0,6,1);
  curtain(c,south,0,6.14,5,0,6,-1);
  curtain(c,north,7.4,L-6.14,13,0,2,0);
  curtain(c,south,6.14,11.76,5,0,2,0);
  const edge=lean(crown)+.164;
  cladding(c,front,-.119,W+.119,crown,parapet,edge);
  for(const [f,l,b]of [[north,L-6.14,L+edge],[south,-edge,6.14]])
    cladding(c,f,l,b,crown+.01,parapet+.011,.113);
  cladding(c,north,7.39,L-6.14,3.1,parapet,.93);
  cladding(c,south,6.14,11.86,3.1,parapet,.894);
  for(const [f,l,b]of [[north,0,7.39],[south,11.86,L],[back,0,W]])
    cladding(c,f,l,b,.522,parapet,.036);
  cosmetic(c,front,2.016,7.78,edge+.022);
  cosmetic(c,south,8.997,7.75,.913);
  block(c.b,front,W-5.15,W-2.73,7.476,8.04,edge,edge+.073,paint('#624055'));
  renderSign(c.signs,front,W-3.94,7.77,edge+.091,'OZON',2.385,.729,'transparent','#fff1f6','street');
  porch(c,front);
  // Parking in front belongs to the adjacent Kosmonavtov yard.
  apron(c,north,-.18,L+.08,7.9,'#a59e90',.089);
  apron(c,south,-.06,L+1,10.5,'#a6a093',.09);
  apron(c,back,-.23,W+.2,2.83,'#9e9585',.091);
  door(c,north,3.16,'#7c817d',1.623,false,false,.263);
  canopy(c,north,1.47,4.63,2.614,1.49,'#90938c');
  gutters(c,back,[.37,9.65,W-.27],parapet);
  gutters(c,north,[.34,6.68],parapet);
  vent(c,back,3.25,2.44,1.51,.71);
  vent(c,back,12.5,5.94,1.05,.66);
  // Service stair and exposed ventilation duct on the south return.
  const service=3.99;
  stair(c,south,14.92,19.836,service,1.035,.227,1.39);
  block(c.b,south,19.928,21.102,service,service+2.142,.021,.133,metal);
  plane(c.b,south,19.98,21.042,service+.06,service+2.059,.162,paint('#475663'));
  for(const x of [12.4,13.072]){
    block(c.b,south,x-.273,x+.273,2.675,8.959,.12,.659,paint('#a9aead'));
    for(let j=0;j<7;j++)block(c.b,south,x-.285,x+.285,2.776+j*.983,2.835+j*.983,.105,.684,paint('#7d8583'));
    block(c.b,south,x-.333,x+.333,8.944,9.093,.056,.731,metal);
    block(c.b,south,x-.262,x+.262,2.68,3.16,.02,.173,zinc);
  }
  condenser(c,south,14.209,2.92,.1,2);
  const lower=plot(south,21.29,L,-3.697,.011);
  const [side,end,,west]=walls(c,lower,Y,3.621,['#dad6c9','#c4bbaa',null,'#d0cdc0']);
  c.collision.insert([lower]);
  felt(c,lower,Y,3.621,'#888983','#999991');
  bay(c,side,2.185,2.614,2.431,'#653c33',1);
  door(c,side,6.71,'#666158',1.182,false,false,.173);
  canopy(c,side,.42,4.016,3.282,.998,'#838b8e');
  vent(c,end,1.97,2.046,.92,.394);
  gutters(c,west,[.25],3.58);
  felt(c,r,Y,parapet,'#92938b',tin);
  for(const [u,d]of [[3,-4],[9,-10],[15,-12],[18,-3.5],[23,-5.7]])
    shaft(c,north,u,parapet,1.149,.633,d,'#adb0ab');
  car(c,...point(south,6.57,5.06),256,1);
  delivery(c,north,12.721,2.453,true,.092);
}
