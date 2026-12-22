// Join consecutive survey edges only for placing apertures. The wall planes,
// foundation, roof outline and collision boundary retain every original point.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, surface, solid, frames, metal, zinc, glass, shadow, pad, clamp } from './newtown_forms.js';
import { grade, strip } from './old_inner_forms.js';

export const chalk=paint('#ecebe5'), rust=paint('#7d5445'), steel=paint('#494745'), blue=paint('#315d77');
const white=paint('#dbdbd3'), sand=paint('#bcafa1'), dark=paint('#413e39');
const wood=[paint('#948374'),paint('#8b7668'),paint('#a39380')];

export function joint(all,start,end){
  const list=all.slice(start,end+1),length=list.reduce((s,f)=>s+f.length,0);
  return {...list[0],length,point(u,y,d=0){
    for(const f of list){
      if(u<=f.length||f===list.at(-1))return f.point(u,y,d);
      u-=f.length;
    }
  }};
}

export function house(c,ring,storeys,pitch,cap,attic,wall,base,skin='plaster'){
  let lo=Infinity,hi=-Infinity;
  for(const f of frames(ring,0)){
    const steps=Math.ceil(f.length/1.56);
    for(let i=0;i<=steps;i++){
      const h=grade(c,f,f.length*i/steps,.08);
      lo=Math.min(lo,h);
      hi=Math.max(hi,h);
    }
  }
  // All apartment windows remain level. The exposed footing grows toward
  // the lower end of the house. Each porch is set from its own local grade.
  const y=hi-Math.min(cap-.19,.395,.43*(hi-lo));
  const top=cap+pitch*storeys+attic;
  const all=solid(c,ring,y,top,wall,skin,cap,base,lo-y-.4);
  for(const f of all){
    plane(c.b,f,0,f.length,cap-.042,cap+.011,.021,tone(base,.69));
    block(c.b,f,-.043,f.length+.043,top-.125,top-.018,-.03,.194,tone(wall,.71));
    c.detail(b=>{
      plane(b,f,0,f.length,top-.285,top-.178,.018,tone(wall,.91));
    });
  }
  return {all,ring,y,lo,hi,cap,pitch,top,storeys,wall:paint(wall)};
}

// Close-set panel joints at Pervomayskaya 4/14 and the much broader painted
// horizontal bands on the block-built houses on Molodyozhnaya.
export function joints(c,h,f,n,color,width=.082,start=0){
  const {cap,pitch,storeys}=h,L=f.length,ink=paint(color);
  for(let j=1;j<=storeys;j++){
    const y=cap+j*pitch;
    plane(c.b,f,0,L,y-width*.37,y+width*.63,.018,ink);
  }
  if(!n)return;
  c.detail(b=>{
    for(let j=0;j<storeys;j++){
      const y=cap+j*pitch;
      for(let i=1;i<n;i++){
        const x=L*(i+(j%2)*start)/n;
        plane(b,f,x-.031,x+.031,y+width*.63,y+pitch-width*.37,.023,ink);
      }
    }
  });
}

export function vent(c,f,u,cap,w=.63){
  const at=Math.max(...[-.5,.5].map(i=>grade(c,f,u+w*i,.077)));
  if(cap-at<.34)return;
  const a=u-w/2,r=u+w/2,low=at+.126,top=Math.min(cap-.066,low+.31);
  plane(c.b,f,a,r,low,top,.054,shadow);
  c.detail(b=>{
    for(let x=a+.096;x<r;x+=.106)plane(b,f,x,x+.017,low,top,.071,metal);
    plane(b,f,a,r,low+.06,low+.081,.076,zinc);
  });
}

export function casement(c,f,u,y,w,h,seed,panes=w>1.69?3:2,d=.064,frame=null,transom=false){
  const n=Math.abs(seed|0),l=u-w/2,r=u+w/2,t=y+h;
  const s=((n+1)*7919+Math.round(u*241+y*449))%30403;
  const fill=frame?paint(frame):s%9===2?wood[Math.floor(s/9)%3]:s%8===1?white:chalk;
  const glassTint=tone(glass[s%glass.length],.92+(s%11)*.08);
  plane(c.b,f,l-.07,r+.07,y-.064,t+.078,d-.032,tone(dark,1.34));
  plane(c.b,f,l,r,y,t,d-.014,fill);
  plane(c.b,f,l+.065,r-.065,y+.068,t-.067,d,glassTint);
  c.detail(b=>{
    const step=w/panes;
    if(panes>1&&s%4===1&&h>1.15){
      const curtain=tone(s%3===0?sand:white,.62);
      plane(b,f,l+.071,l+.73*step,y+.08,t-.104,d+.006,curtain);
      for(let a=l+.095;a<l+.69*step;a+=.105)plane(b,f,a,a+.022,y+.084,t-.117,d+.011,tone(curtain,.79));
    }
    if(panes>1&&s%8===2&&h>1.13){
      // Off-white blinds and short upper vents survive among the PVC frames.
      plane(b,f,r-step+.046,r-.074,y+.087,t-.077,d+.008,tone(sand,.589));
      for(let v=t-.172;v>y+.126;v-=.119)plane(b,f,r-step+.046,r-.074,v-.013,v+.013,d+.012,tone(sand,.433));
    }
    for(let i=1;i<panes;i++){
      const x=l+i*step;
      plane(b,f,x-.029,x+.029,y+.024,t-.024,d+.021,fill);
    }
    if(transom||s%7===3&&h>1.19)
      plane(b,f,l+.04,transom?r-.04:l+step,t-h*.29-.026,t-h*.29+.026,d+.026,fill);
    if(s%19===4&&h>1.13&&panes>1){
      const a=l+.054,v=l+step-.032;
      plane(b,f,a,v,y+.08,t-.08,d+.007,dark);
      const leaf=(u,H)=>f.point(u?l+step*.84:a,H,d+.11+u*.252);
      b.quad(leaf(0,y+.059),leaf(1,y+.059),leaf(1,t-.061),leaf(0,t-.061),glassTint);
      for(let j=0;j<=1;j++)beam(b,leaf(j,y+.061),leaf(j,t-.059),.046,.046,fill);
      for(const H of [y+.059,t-.059])beam(b,leaf(0,H),leaf(1,H),.048,.046,fill);
    }
    block(b,f,l-.105,r+.105,y-.084,y-.016,d-.048,d+.142,tone(fill,.82));
  });
}

export function column(c,h,f,u,w,seed,begin=0,stop=h.storeys){
  for(let j=begin;j<stop;j++){
    const y=h.cap+j*h.pitch+.803;
    casement(c,f,u,y,w,1.405,seed*11+j*3);
  }
}

// Lowercase means glazed. Capitals keep the old rail and the balcony door
// in view. A dot denotes a normal apartment window at this storey.
const parapet={w:'#ebe9e0',b:'#789eb7',g:'#9daba0',t:'#96836d',a:'#c5c3b7',r:'#915653',p:'#bdd3d2',m:'#adaaa1'};
export function balcony(c,h,f,u,w,sequence,seed,onlyDoor=false){
  const a=u-w/2,r=u+w/2,D=1.114;
  for(let j=0;j<h.storeys;j++){
    const type=sequence[j],y=h.cap+j*h.pitch,s=Math.abs(seed*7+j*3);
    if(type==='.'){
      if(onlyDoor){
        const x=u+(u<f.length*.5?-.874:.874);
        casement(c,f,x,y+.12,.81,2.135,s,1);
        plane(c.b,f,x-.368,x+.368,y+.172,y+.971,.094,white);
        if(u>f.length*.5)plane(c.b,f,x-.368,x+.368,y+.979,y+2.21,.094,tone(chalk,.87));
      }
      else casement(c,f,u,y+.803,2.018,1.405,s,3);
      continue;
    }
    if(type==='-')continue;
    const closed=type===type.toLowerCase(),key=type.toLowerCase();
    const fill=paint(parapet[key]),frame=key==='t'?wood[1]:key==='w'?chalk:white;
    const top=y+h.pitch-.128;
    block(c.b,f,a-.046,r+.046,y-.159,y,-.032,D+.117,tone(sand,.85));
    if(!closed){
      const off=onlyDoor?(u<f.length*.5?-.878:.878):s%2?.784:-.784;
      casement(c,f,u+off,y+.101,.793,2.107,s,1);
      if(onlyDoor){
        plane(c.b,f,u+off-.329,u+off+.329,y+.18,y+.843,.088,white);
        if(s%4===3)plane(c.b,f,u-.462,u+.409,y+1.027,y+1.813,.071,tone(chalk,.811));
      }else casement(c,f,u-off*.71,y+.803,1.31,1.405,s+3,2);
    }
    const partial=key==='m'&&!closed;
    block(c.b,f,partial?u-.121:a,r,y+.039,y+.935,D-.064,D,fill);
    plane(c.b,f,a,r,y+.962,y+1.025,D+.034,steel);
    for(const side of [a,r]){
      const p=(v,d)=>f.point(side,v,d);
      c.b.quad(p(y+.04,.12),p(y+.04,D),p(y+.93,D),p(y+.93,.12),fill);
      if(closed)c.b.quad(p(y+.958,.1),p(y+.958,D),p(top,D),p(top,.1),glass[s%7]);
    }
    if(closed){
      plane(c.b,f,a,r,y+.941,top,D+.018,frame);
      plane(c.b,f,a+.064,r-.064,y+1.025,top-.072,D+.046,glass[(s+2)%7]);
    }
    c.detail(b=>{
      const n=closed?(key==='w'?4:6):3;
      for(let i=0;i<=n;i++){
        const t=a+(r-a)*i/n;
        if(!partial||t>u-.11)plane(b,f,t-.014,t+.014,y+.076,y+.955,D+.036,tone(fill,.77));
        plane(b,f,t-.022,t+.022,y+.919,closed?top:y+1.105,D+.067,closed?frame:steel);
      }
      if(closed&&(s%3===1||s%5===2)){
        const x=a+w/n;
        plane(b,f,a+.064,x-.03,y+1.036,top-.388,D+.056,tone(s%2?sand:white,.641));
      }
      if(shouldRib(key)){
        for(let x=a+.144;x<r-.05;x+=.156)plane(b,f,x,x+.014,y+.09,y+.91,D+.022,tone(fill,.85));
      }else if(key==='r'){
        for(let z=y+.15;z<y+.88;z+=.17)plane(b,f,a,r,z,z+.038,D+.021,tone(fill,.72));
      }
      if(partial)for(let x=a+.143;x<u-.111;x+=.135)plane(b,f,x,x+.023,y+.09,y+1.085,D+.042,steel);
      if(!closed)plane(b,f,a,r,y+1.064,y+1.107,D+.067,steel);
      else if(key!=='w')plane(b,f,a,r,top-.384,top-.339,D+.078,frame);
      for(const side of [a,r]){
        const p=(y,d)=>f.point(side,y,d);
        beam(b,p(y+1.084,.012),p(y+1.084,D+.029),.049,.048,closed?frame:steel);
        if(closed)for(const d of [.16,D*.476,D])beam(b,p(y+.968,d),p(top,d),.042,.044,frame);
      }
      if(j===h.storeys-1||sequence[j+1]==='-')
        block(b,f,a-.137,r+.137,top-.04,top+.039,-.058,D+.205,tone(zinc,.67));
    });
  }
}
function shouldRib(type){return type==='w'||type==='b';}

export function dish(c,f,u,y,r=.285,d=.62){
  c.detail(b=>{
    const center=f.point(u,y,d);
    const rim=t=>f.point(u+.84*r*Math.sin(t),y+r*Math.cos(t),d+.057-.12*Math.cos(t));
    beam(b,f.point(u,y-.23,.033),center,.05,.047,steel);
    for(let i=0;i<12;i++)b.face(center,rim(i*Math.PI/6),rim((i+1)*Math.PI/6),white);
    beam(b,rim(Math.PI),f.point(u-.074,y-.09,d+.381),.023,.024,steel);
  });
}

// Register the horizontal top of each visible tread with the walking model.
function straight(c,f,u,y,width,landing,rail,ink){
  const a=u-width/2,r=u+width/2;
  const run=.303;
  const n=clamp(Math.round((y-grade(c,f,u,landing+.42))/.16),1,9);
  const foot=landing+run*(n-1);
  let drop=(y-grade(c,f,u,foot)-.029)/n;
  let low=y-.44;
  for(let j=0;j<n;j++)for(const x of [a,u,r])for(const d of [j?landing+run*(j-1):0,landing+run*j]){
    const road=grade(c,f,x,d);
    low=Math.min(low,road-.31);
    if(j)drop=Math.min(drop,(y-road-.036)/j);
  }
  for(let j=0;j<n;j++){
    const t=y-j*drop,back=j?landing+run*(j-1):-.042,front=landing+run*j;
    block(c.b,f,a,r,low,t,back,front,j%2?paint('#a29b92'):paint('#989387'));
    plane(c.b,f,a,r,t-.055,t,front+.006,tone(white,.71));
  }
  c.collision.flight(f,a,r,landing,run,y,drop,n);
  if(rail)c.detail(b=>{
    for(const x of [a+.057,r-.057]){
      const p=(j,h)=>f.point(x,y-j*drop+h,landing-.082+run*j);
      for(const j of [0,n-1])beam(b,p(j,-.048),p(j,.898),.047,.047,ink);
      for(const h of [.49,.897]){
        beam(b,f.point(x,y+h,.059),p(0,h),.042,.043,ink);
        if(n>1)beam(b,p(0,h),p(n-1,h),.046,.046,ink);
      }
    }
  });
  return foot;
}

// The side entrance to Pervomayskaya 16 has four concentric semicircular
// treads. Approximate the arc for walking with short strips across its width.
function roundFlight(c,f,u,y){
  const R=1.148,step=.302,n=4,out=R+(n-1)*step;
  const drop=(y-grade(c,f,u,out)-.038)/n;
  const point=(i,t,h)=>f.point(u+(R+i*step)*Math.cos(t),h,(R+i*step)*Math.sin(t));
  for(let i=0;i<n;i++){
    const high=y-i*drop;
    for(let j=0;j<20;j++){
      const a=Math.PI*j/20,r=Math.PI*(j+1)/20;
      const l=point(i,a,high),m=point(i,r,high);
      c.b.face(f.point(u,high,0),l,m,tone(zinc,.92));
      const low=i===n-1?high-.51:high-drop;
      c.b.quad(l,m,point(i,r,low),point(i,a,low),tone(sand,.64));
    }
  }
  for(let j=0;j<32;j++){
    const a=out*(j/16-1),b=out*((j+1)/16-1);
    const d=Math.abs(a+b)*.5;
    const i=Math.max(0,Math.ceil((d-R)/step));
    const extent=k=>Math.sqrt(Math.max(0,(R+k*step)**2-d*d));
    const tread=i===n-1?step:(extent(n-1)-extent(i))/(n-1-i);
    c.collision.flight(f,u+a,u+b,extent(i),tread,y-i*drop,drop,n-i);
  }
  c.detail(b=>{
    for(const side of [-1,1]){
      const p=(v,h)=>f.point(u+side*(1.04+.79*v),y+h-drop*2.4*v,.172+.57*v);
      for(const v of [0,.5,1])beam(b,p(v,-.145),p(v,.886),.046,.048,blue);
      for(const h of [.436,.891])beam(b,p(0,h),p(1,h),.048,.047,blue);
      let prev=p(1,.891);
      for(let k=1;k<=8;k++){
        const t=k*Math.PI/8;
        const next=p(1+.19*Math.sin(t),.6635+.2275*Math.cos(t));
        beam(b,prev,next,.049,.05,blue);
        prev=next;
      }
    }
  });
  return out;
}
export function awning(c,f,u,y,w,d,fill){
  const edge=(a,z)=>f.point(u+a*w/2,y+.337*(1-a*a),z);
  for(let i=0;i<10;i++){
    const a=-1+i*.2,r=a+.2;
    c.b.quad(edge(a,.03),edge(r,.03),edge(r,d),edge(a,d),paint(fill));
    for(const z of [.054,d])beam(c.b,edge(a,z),edge(r,z),.055,.058,steel);
  }
  c.detail(b=>{
    for(const a of [-1,-.6,0,.6,1])beam(b,edge(a,.02),edge(a,d),.046,.046,steel);
    for(const k of [-1,1]){
      beam(b,f.point(u+k*w/2,y-.57,.103),edge(k,d-.084),.037,.036,steel);
      beam(b,f.point(u+k*w/2,y-.645,.103),edge(k,.1),.057,.055,steel);
    }
  });
}
export function door(c,f,u,col,opts={}){
  const {width=1.242,lift=.272,landing=1,rail=false,style='tin',walk=2.6,glazed=false}=opts;
  const flight=opts.span||width+.95,ink=opts.ink||steel;
  const edge=[];
  for(const x of [u-flight/2,u,u+flight/2])for(const v of [.137,landing])edge.push(grade(c,f,x,v));
  const y=Math.max(...edge)+lift;
  const a=u-width/2,r=u+width/2,t=y+2.081;
  block(c.b,f,a-.105,r+.105,y,t+.116,.005,.114,dark);
  plane(c.b,f,a,r,y+.023,t,.133,paint(col));
  if(width>1.028)plane(c.b,f,a+width*.277,a+width*.277+.027,y+.023,t,.157,steel);
  if(glazed)for(const [l,v] of [[a+.081,a+width*.25],[a+width*.327,r-.077]])
    plane(c.b,f,l,v,y+.348,t-.1,.162,glass[2]);
  const foot=style==='archSteps'?roundFlight(c,f,u,y):straight(c,f,u,y,flight,landing,rail,ink);
  if(walk>foot)pad(c,strip(f,u-flight*.552,u+flight*.552,foot-.037,walk),'#aaa699',.061);
  if(style==='arch'||style==='archSteps'){
    awning(c,f,u,t+.194,width+1.072,1.497,opts.roof||'#457e87');
  }else if(style==='slab'){
    block(c.b,f,u-flight*.585,u+flight*.585,t+.122,t+.283,-.058,1.364,tone(sand,.79));
  }else if(style==='tin'){
    const w=flight+.373;
    const q=(x,d)=>f.point(u+x,t+.605-.243*d,d);
    c.b.quad(q(-w/2,.024),q(w/2,.024),q(w/2,1.546),q(-w/2,1.546),paint(opts.roof||'#8b8075'));
    beam(c.b,q(-w/2,1.546),q(w/2,1.546),.069,.085,steel);
    for(const x of [-w/2+.165,w/2-.165])
      beam(c.b,f.point(u+x,grade(c,f,u+x,1.318)-.12,1.318),q(x,1.318),.066,.063,tone(ink,1.35));
    c.detail(b=>{
      for(let x=-w/2+.144;x<w/2;x+=.185)beam(b,q(x,.041),q(x,1.551),.027,.028,tone(sand,.97));
    });
  }
  c.detail(b=>{
    const pos=a+width*.39;
    block(b,f,pos-.023,pos+.023,y+.893,y+1.163,.158,.224,white);
    block(b,f,u-.067,u+.067,t+.046,t+.146,.121,.21,white);
    if(!glazed&&style!=='archSteps'&&opts.intercom!==false){
      block(b,f,a+.074,a+.161,y+1.12,y+1.337,.141,.199,steel);
      for(let j=0;j<3;j++)plane(b,f,a+.092,a+.136,y+1.157+j*.036,y+1.173+j*.036,.209,sand);
    }
  });
  return y;
}

// Tile long, narrow pavements along the wall rather than subdividing both
// axes to the length of the longest edge.
export function pavement(c,f,l,r,back,front,fill,lift){
  const n=Math.ceil((r-l)/2.94),m=Math.ceil((front-back)/2.94);
  const p=(a,d)=>{
    const [x,,z]=f.point(l+(r-l)*a/n,0,back+(front-back)*d/m);
    return [x,c.at(x,z)+lift,z];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    c.paving.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),paint(fill));
}
export function offset(f,depth){
  return {...f,point:(u,y,v=0)=>f.point(u,y,v+depth)};
}
export function obstacle(c,f,a,b,d,e){
  c.collision.insert([strip(f,a,b,d,e)]);
}
export function wiring(c,f,x0,x1,y,drop=.129,n=5){
  c.detail(b=>{
    const p=(i,t)=>f.point(x0+(x1-x0)*(i+t)/n,y-drop*4*t*(1-t),.167);
    for(let i=0;i<n;i++)for(let j=0;j<5;j++)beam(b,p(i,j/5),p(i,(j+1)/5),.033,.032,steel);
  });
}

export function aerial(c,f,u,t,d=-1.27){
  c.detail(b=>{
    const q=(x,y,z)=>f.point(u+x,t+y,d+z);
    beam(b,q(0,-.13,0),q(0,2.177,0),.037,.04,steel);
    beam(b,q(-.67,1.818,.34),q(.74,1.818,-.37),.033,.034,zinc);
    for(let j=0;j<5;j++){
      const x=j*.273-.481,W=.40-j*.035;
      beam(b,q(x-.5*W,1.822,-.5*x-W),q(x+.5*W,1.822,-.5*x+W),.021,.022,zinc);
    }
  });
}
export function condenser(c,f,u,y,hood=false){
  c.detail(b=>{
    block(b,f,u-.395,u+.395,y,y+.559,.048,.389,tone(chalk,.83));
    plane(b,f,u-.342,u+.081,y+.062,y+.48,.399,tone(steel,1.66));
    for(let i=0;i<9;i++)plane(b,f,u-.34,u+.08,y+.069+i*.047,y+.083+i*.047,.403,white);
    for(const k of [-.33,.33]){
      beam(b,f.point(u+k,y-.021,.023),f.point(u+k,y-.021,.412),.044,.031,steel);
      if(hood)beam(b,f.point(u+k,y+.33,.033),f.point(u+k,y+.557,.48),.028,.029,steel);
    }
    if(hood)b.quad(f.point(u-.53,y+.914,.009),f.point(u+.53,y+.914,.009),
      f.point(u+.53,y+.527,.544),f.point(u-.53,y+.527,.544),blue);
  });
}
export function grill(c,f,u,y,w,h,d=.124){
  c.detail(b=>{
    const n=Math.floor(w/.167);
    for(let j=0;j<=n;j++){
      const x=u+w*(j/n-.5);
      plane(b,f,x-.013,x+.013,y,y+h,d,steel);
    }
    for(const t of [.05,.55,.95])plane(b,f,u-w/2,u+w/2,y+h*t-.014,y+h*t+.014,d+.008,steel);
  });
}
