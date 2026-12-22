// Садовая, 1 · Камасино. The 2013 views show the window heads and the
// two north stairs well. In the later entrance photos the exterior is
// white with pale blue corner boards and the porch opens onto wooden steps.
import {block,plane,renderSign} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint as C,light,entry,frames,rect} from './newtown_forms.js';
import {site,house,panels,taper,tent,flight,onion,cross,fan,tracery,
  brick,deep,cream,snow,blue,pine,green,edge,cobble} from './city_temples_parts.js';

const enamel=C('#648f9c'),pale=C('#c9d9d7'),seam=C('#468069'),shade=C('#b4c6ce'),
  windowGlass=C('#465b68'),oak=C('#bd7138'),ochre=C('#d5a449'),iron=C('#393c3e');

// The raised head comes to a point just above the arc. The glazing starts
// below the woodwork, except for the large semi-circular fanlight.
function keel(b,f,u,y,r,h,d,col){
  const a=(k,H)=>f.point(u+k*r,y+H*h,d);
  const curve=[[1,0],[.93,.29],[.721,.516],[.423,.684],[.157,.8],[0,1.03]];
  for(const s of [1,-1])for(let i=1;i<curve.length;i++){
    const [x0,h0]=curve[i-1],[x1,h1]=curve[i];
    b.face(a(0,0),a(s*x0,h0),a(s*x1,h1),col);
  }
}
function windowHead(c,f,u,sill=1.967,w=1.118,top=4.146,middle=false){
  const head=middle?3:1,r=w/2;
  const a=u-r,b=u+r;
  for(const [extra,d,col]of [[.169,.046,enamel],[.082,.068,blue],[0,.104,windowGlass]]){
    plane(c.b,f,a-extra,b+extra,sill-extra*.78,top,d,col);
  }
  for(let i=0;i<head;i++){
    const center=a+w*(i+.5)/head;
    keel(c.b,f,center,top,w/(2*head)+.147,middle?(i===1?.94:.67):.842,.062,enamel);
    keel(c.b,f,center,top+.012,w/(2*head)+.05,middle?(i===1?.786:.53):.684,.077,blue);
  }
  const bars=middle?4:2;
  for(let i=1;i<bars;i++){
    const k=a+(b-a)*i/bars;
    plane(c.b,f,k-.026,k+.026,sill,top,.121,snow);
  }
  for(const t of [.345,.689])plane(c.b,f,a,b,sill+(top-sill)*t-.034,sill+(top-sill)*t+.034,.125,snow);
  block(c.b,f,a-.181,b+.181,sill-.136,sill-.087,0,.246,enamel);
  c.detail(n=>{
    for(let i=0;i<bars;i++){
      const k=a+(b-a)*(i+.5)/bars;
      plane(n,f,k-.01,k+.01,sill,top,.127,pale);
    }
    for(const t of [.168,.508,.835])plane(n,f,a,b,sill+(top-sill)*t-.011,sill+(top-sill)*t+.011,.132,pale);
  });
}
function fanlight(c,f){
  const u=f.length/2,y=5.858;
  for(const [r,h,d,col]of [[2.067,1.993,.052,enamel],[1.938,1.823,.076,blue],[1.766,1.711,.096,windowGlass]]){
    fan(c.b,f,u,y,r,h,d,col);
  }
  tracery(c,f,u,y,1.756,1.71,.118,snow);
  block(c.b,f,u-2.101,u+2.101,y-.082,y+.042,.015,.21,enamel);
  for(let j=0;j<2;j++){
    const at=t=>{
      const a=t*Math.PI;
      const width=u-.227-j*.139;
      const h=3.305*Math.sin(a)+.334*Math.pow(Math.sin(a),101);
      return f.point(u+width*Math.cos(a),y+h-j*.125,.108-j*.021);
    };
    for(let i=0;i<40;i++)beam(c.b,at(i/40),at((i+1)/40),.066,.084,j?blue:enamel);
    if(!j)for(const x of [.117,u*2-.117])block(c.b,f,x-.081,x+.081,.78,y+.06,0,.118,blue);
  }
}

function cornice(c,walls,h){
  for(const f of walls){
    for(const [d,y,e,col]of [[.16,h-.66,.123,pale],[.252,h-.453,.176,snow],[.318,h-.208,.172,shade],[.355,h-.091,.124,snow]])
      block(c.b,f,-d,f.length+d,y,y+e,-.04,d,col);
  }
}
function altar(s){
  const {P,flat,c}=s;
  const r=[[29.367,-4.561],[31.532,-3.108],[32.424,-1.012],[32.424,1.082],[31.546,3.283],[29.373,4.603]];
  const walls=panels(s,r.map(t=>flat(...t)),5.623,.525,snow,pale);
  for(const i of [0,2,4])windowHead(c,walls[i],walls[i].length/2,1.895,.954,4.011);
  const pt=([x,z])=>P(29.157+(x-29.157)*1.169,z*1.079,5.617),peak=P(29.934,0,7.576);
  for(let i=0;i<r.length-1;i++){
    const a=pt(r[i]),b=pt(r[i+1]);
    c.b.face(a,b,peak,green);
    beam(c.b,a,b,.188,.173,seam);beam(c.b,a,peak,.06,.075,pine);
  }
  onion(c,P(30.161,0,7.47),.411,.563,true,[.429,.903]);
}

function northStair(s,x,z,w,h){
  const {P,c,box,stop,F}=s;
  const a=x-w/2,b=x+w/2,l=z-1.07;
  box(a,b,l,z+.19,h-.141,h,pale);
  box(a+.13,b-.13,z-.063,z+.136,h,h+2.013,deep);
  const f=F(b,l,b,z+.05);
  flight(c,f,.558,h,1.026,.222,C('#93a3a6'));
  const end=.232+.314*(Math.max(1,Math.round((h-s.h(b+.222,l+.56))/.164))-1);
  for(const k of [l,z-.093]){
    beam(c.b,P(b,k,h+.953),P(b+end,k,s.h(b+end,k)+1.025),.062,.072,blue);
    beam(c.b,P(b+end,k,-.326),P(b+end,k,s.h(b+end,k)+1.025),.069,.069,enamel);
  }
  for(const u of [a,b]){
    beam(c.b,P(u,l,-.32),P(u,l,3.956),.076,.076,enamel);
    beam(c.b,P(u,l,h+.926),P(u,z,h+.926),.054,.064,enamel);
  }
  beam(c.b,P(a,l,h+.926),P(b,l,h+.926),.068,.069,enamel);
  c.detail(n=>{
    for(let u=a;u<b;u+=.135)beam(n,P(u,l,h),P(u,l,h+.937),.063,.061,blue);
  });
  c.b.quad(P(a-.214,l-.277,3.928),P(b+.214,l-.277,3.928),P(b+.214,z+.28,4.42),P(a-.214,z+.28,4.42),green);
  beam(c.b,P(a-.212,l-.277,3.914),P(b+.212,l-.277,3.914),.089,.105,enamel);
  stop(a,b,l,z+.14);
}

// Five lines as cast on the surviving plaque by the entrance.
function tablet(c,f,u,y){
  const frame=C('#353434');
  const p=(x,h,d=.135)=>f.point(u+x,y+h,d);
  block(c.b,f,u-.507,u+.507,y-.233,y+.233,.065,.126,frame);
  for(const k of [-1,1]){
    beam(c.b,p(-.571,k*.215),p(.571,k*.215),.044,.039,iron);
    beam(c.b,p(k*.479,0),p(k*.556,.242),.042,.038,iron);
    beam(c.b,p(k*.479,0),p(k*.556,-.242),.042,.038,iron);
    for(const j of [-1,1])beam(c.b,p(k*.441,j*.179,.142),p(k*.441,j*.179,.163),.021,.017,ochre);
  }
  const sign=renderSign(c.signs,f,u,y,.148,'',.883,.394,'#363639','#ded9ce');
  const map=sign.material.map,canvas=map.image;
  canvas.width=704;canvas.height=320;
  const ctx=canvas.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#363639';ctx.fillRect(0,0,704,320);
  ctx.fillStyle='#ded9ce';
  ['Исторический памятник','ЦЕРКОВЬ','РОЖДЕСТВА БОГОРОДИЦЫ','СЕЛА КАМАСИНО','Построена в 1775 г.'].forEach((text,i)=>{
    ctx.font=(i===1?'36':'45')+'px Georgia, serif';
    ctx.fillText(text,352,35+i*61,656);
  });
  map.needsUpdate=true;
}

function entrance(s,west){
  const {P,c,box,stop}=s;
  // Open central passage. The two leaves fold outwards, the stairs
  // actually rise inside the white entrance annex.
  const l=-3.854,r=3.211,x=-4.208;
  const porch=frames(rect(P,x,.04,l,r),s.y),f=porch[3],u=f.length/2;
  const outer=u+1.379,inner=u-1.379;
  for(const [a,b]of [[l,-1.697],[1.063,r]]){
    box(x,.04,a,b,-.44,4.312,snow);stop(x,-.012,a,b);
  }
  box(x,.05,-1.731,1.077,3.004,4.312,snow);
  box(x,-2.65,-1.696,1.059,-.545,.116,pale);
  for(const x_ of [0,1]){
    const x=x_?outer:inner,sign=x_?1:-1;
    block(c.b,f,x-.081,x+.081,.071,2.995,.017,.117,ochre);
    const Q=(t,d)=>f.point(x+sign*d*.356,t,d);
    c.b.quad(Q(.113,.055),Q(.113,1.175),Q(2.926,1.175),Q(2.926,.055),snow);
    beam(c.b,Q(.132,1.175),Q(2.936,1.175),.072,.077,pale);
    beam(c.b,Q(.12,.02),Q(.12,1.175),.065,.071,shade);
    for(const y of [.55,2.493])block(c.b,f,x-.066,x+.066,y-.066,y+.066,.073,.146,edge);
  }
  for(const [r,h,d,col]of [[1.487,.781,.107,ochre],[1.38,.641,.132,snow]])fan(c.b,f,u,2.951,r,h,d,col);
  block(c.b,f,u-.058,u+.058,2.937,3.619,.132,.171,ochre);
  block(c.b,f,u-1.462,u+1.462,2.943,3.052,.101,.159,ochre);
  for(const i of [0,2]){
    const a=porch[i];
    light(c,a,2.044,1.328,2.358,2.171,5,1,snow,0,true);
    for(const v of [.052,a.length-.138])block(c.b,a,v-.087,v+.087,0,4.231,0,.093,blue);
    block(c.b,a,0,a.length,.012,.137,.017,.1,pale);
  }
  for(const v of [.057,f.length-.057])block(c.b,f,v-.074,v+.074,-.05,4.355,0,.109,blue);
  tent(s,x-.003,.118,[[-4.253,4.203],[-.318,5.385],[3.618,4.203]],pine,snow,.327);
  cross(c.b,(offset,dy)=>f.point(u+offset,4.42+dy,.086),.386,bronzeTone);
  tablet(c,f,.951,2.533);
  const k=west.length*.5+.313;
  block(c.b,west,k-1.343,k+1.343,1.09,3.792,.016,.181,deep);
  for(const i of [-1,1])block(c.b,west,k+i*.651-.589,k+i*.651+.589,1.138,3.64,.147,.19,oak);
  flight(c,west,k,1.229,2.669,1.362,oak);
  stop(-.027,.27,l,r);
}
const bronzeTone=C('#97682e');

export function nativity(c,r){
  const s=site(c,r,[-2055.05,665.4],[26.6,-12.6]),{P,box,stop}=s;
  // The old tall belfry and the large upper drum in the 1901 photo
  // no longer exist. The small onion on the west ridge is still there.
  const west=house(s,0,7.061,-6.641,6.641,5.393,.491,snow,pale);
  const link=house(s,6.927,17.843,-5.887,5.895,5.251,.518,snow,pale);
  const main=house(s,17.694,29.438,-6.641,6.641,10.276,.493,snow,pale);
  stop(0,7.033,-6.641,6.641);stop(6.975,17.755,-5.887,5.895);
  c.collision.insert([r.slice(6,14)]);
  stop(17.694,29.422,-6.641,6.641);
  cornice(c,west,5.398);cornice(c,main,10.276);
  for(const k of [0,2]){
    const U=main[k].length/2;
    fanlight(c,main[k]);
    windowHead(c,main[k],U,1.942,2.838,4.107,true);
    if(k===2)windowHead(c,main[k],U-3.272);
    windowHead(c,main[k],U+3.272);
    for(let i=0;i<3;i++)windowHead(c,link[k],1.997+i*3.38,1.78,1.113,4.012);
    const f=west[k];
    if(k===0)windowHead(c,f,3.791,1.801,1.147,4.078);
    else {
      // Tall blocked-up light visible through the side garden.
      for(const h of [-.024,1.81])block(c.b,f,2.93,4.243,1.872+h,1.935+h,.028,.075,pale);
      for(const x of [2.96,4.212])block(c.b,f,x-.041,x+.041,1.863,3.783,.021,.075,pale);
    }
    block(c.b,link[k],-.113,link[k].length+.313,5.042,5.305,-.136,.184,pale);
  }
  // The refectory gable rises above the hip-like lower side roofs.
  tent(s,3.011,17.823,[[-6.31,5.226],[0,7.961],[6.31,5.226]],green,snow,.172);
  taper(s,-.406,7.521,-7.077,7.077,2.875,3.677,5.37,6.832,green);
  box(2.445,4.649,-3.477,3.477,5.433,6.845,seam);
  box(1.174,6.933,-3.567,3.567,5.559,7.295,snow);
  tent(s,1.164,6.929,[[-3.788,7.178],[0,9.28],[3.788,7.178]],green,snow,.476);
  beam(c.b,P(1.027,-3.581,7.141),P(1.027,3.581,7.141),.123,.143,shade);
  for(const z of [-3.56,3.56])beam(c.b,P(1.135,z,7.115),P(1.135,z,6.267),.089,.109,blue);
  for(const v of [6.957,13.482]){
    box(v-.218,v+.218,1.717,2.233,6.631,8.634,brick);
    box(v-.267,v+.267,1.679,2.277,8.541,8.726,brick);
    box(v-.226,v+.226,1.731,2.221,8.716,8.787,cobble);
  }
  taper(s,17.135,29.976,-7.158,7.158,(29.976-17.135)/2,7.158,10.31,12.041,green);
  const orient=[.428,.904];
  onion(c,P(23.56,0,11.968),.615,.849,true,orient);
  onion(c,P(3.263,0,9.163),.522,.713,true,orient);
  altar(s);
  northStair(s,19.803,-6.598,1.661,1.673);
  northStair(s,29.788,-5.422,1.566,1.627);
  entrance(s,west[3]);
  const [X,Y,Z]=P(-.36,-5.597,0);
  for(const [r,d,col]of [[.113,0,edge],[.159,6.001,pale]]){
    shell(c.b,X,Z,Y+d,Y+6.327,r,r,col,10);
  }
  c.detail(b=>{
    for(let h=1;h<5;h+=1.28)beam(b,P(-.058,-5.597,h),P(-.391,-5.597,h),.072,.076,edge);
  });
}

export function sadHouse(c,r){
  const s=site(c,r,[-2072.9,651.4],[10.9,-4.8]),{box}=s;
  const faces=house(s,0,11.933,-.021,6.89,3.17,.407,cream,pale);
  const slate=C('#9b9d79');
  tent(s,0,11.936,[[-.429,3.134],[3.442,5.719],[7.305,3.134]],slate,snow,.352);
  for(const [k,us]of [[0,[2.69,5.467,8.74]],[1,[1.809,4.98]],[2,[2.486,5.035]],[3,[1.926,4.789]]]){
    for(const u of us)light(c,faces[k],u,1.128,1.264,1.501,2,k,snow,.011,true);
  }
  const f=faces[2];
  entry(c,f,8.794,.467,1.066,2.061,'#886952',.034,false);
  c.b.quad(f.point(7.313,2.873),f.point(10.734,2.873),f.point(10.734,2.531,1.286),f.point(7.313,2.531,1.286),pine);
  for(const x of [7.396,10.611])beam(c.b,f.point(x,-.297,1.231),f.point(x,2.594,1.231),.105,.105,edge);
  box(2.713,3.361,3.575,4.307,4.705,6.186,brick);
  box(2.632,3.444,3.549,4.346,6.111,6.344,brick);
  for(const k of [1,3]){
    block(c.b,faces[k],3.162,3.714,3.806,4.586,.055,.101,edge);
    for(const h of [3.98,4.205,4.43])plane(c.b,faces[k],3.193,3.682,h-.026,h+.02,.116,snow);
  }
}
