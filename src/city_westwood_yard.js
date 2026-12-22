import { wallFrame, block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, xz, mix, levels, metal, pad, light, shadow } from './newtown_forms.js';

// Local ground plan. The angle is measured clockwise from +X, along the
// front of the structure. Its front normal points out of the first edge.
export function site(x,z,a,w,d){
  const t=a*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t);
  const pt=(u,v)=>[x+cs*u-sn*v,z+sn*u+cs*v];
  return [pt(-w/2,-d/2),pt(w/2,-d/2),pt(w/2,d/2),pt(-w/2,d/2)];
}

export function strip(f,l,r,back,front){
  return [[l,front],[r,front],[r,back],[l,back]].map(([u,z])=>xz(f.point(u,0,z)));
}

export const uAt=(f,t)=>f.length*(1-t);
export const place=(c,[x,z],dy=0)=>[x,c.at(x,z)+dy,z];
export const grade=(c,f,u,d=0)=>{
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
};

export function passage(c,a,b,width,fill='#a5967b',lift=.055){
  const f=wallFrame(a,b,0);
  pad(c,strip(f,0,f.length,-width/2,width/2),fill,lift);
}

const palettes={
  old:['#827869','#72685d','#867e70','#8a8073','#6c645a'],
  red:['#a23f2c','#b04630','#a24730','#993e2b'],
  pine:['#b99a75','#bb9b75','#b89b7d','#ab8d6a'],
  honey:['#b3753f','#bc8048','#ac6e39','#bc7941'],
  dark:['#756453','#715d49','#685648','#706455']
};
for(const k in palettes)palettes[k]=palettes[k].map(paint);

// Pickets have real gaps and follow the two rails on a slope. Gate posts
// and braces stay visible from inside the plot as well as from the street.
export function pickets(c,a,b,h,finish,options={}){
  const {top='point',gate=false,cement=false,wear=0,broken=false}=options;
  const f=wallFrame(a,b,0),L=f.length,colors=palettes[finish],rail=tone(colors[0],.63);
  const p=(u,y,d=0)=>place(c,xz(f.point(u,0,d)),y);
  const count=gate?(L>2.6?2:1):Math.ceil(L/2.51);
  const post=cement?paint('#aeaba0'):gate?metal:rail;
  for(let i=0;i<=count;i++){
    const u=i*L/count,v=(i-1)*L/count;
    const thick=cement?.156:gate?.098:.082;
    if(!gate||i===0||i===count){
      beam(c.b,p(u,-.095),p(u+wear*.081*Math.cos(i*11),h+.035),thick,thick,post);
      if(cement)beam(c.b,p(u,h),p(u,h+.092),.185,.185,paint('#d0cbb9'));
    }
    if(!i)continue;
    for(const y of [.29,h-.25])beam(c.b,p(v,y),p(u,y),.056,.087,gate?metal:rail);
    if(gate)beam(c.b,p(v,i===1?.27:h-.28),p(u,i===1?h-.28:.27),.046,.071,metal);
  }
  const n=Math.max(3,Math.round(L/(finish==='old'?.163:finish==='dark'?.227:.189)));
  const size=L/n*.309;
  for(let i=0;i<n;i++){
    if(broken&&(i%11===7||i%9===0||i%19===6))continue;
    const u=(i+.5)*L/n;
    const lean=wear*(.091*Math.cos(i*.17)+.034*Math.sin(i*2.733));
    const high=h+wear*(.062*Math.cos(i*.418)+.041*Math.sin(i*2.11))-(broken&&i%7===2?.37:0);
    const d=cement?.109:.069,t=high-(top==='square'?0:.086);
    const left=p(u-size+lean,t,d),right=p(u+size+lean,top==='slash'?high:t,d);
    const color=colors[(i+Math.floor(i/7))%colors.length];
    c.b.quad(p(u-size,.047,d),p(u+size,.047,d),right,left,color);
    if(top==='point')c.b.face(left,right,p(u+lean,high,d),color);
  }
  return f;
}

// Corrugated galvanized roofing over the almost flat steel garage.
export function garage(c,ring,color,cap){
  const {lo,hi}=levels(c.at,ring),Y=Math.max(c.at(...ring[0]),c.at(...ring[1]))+.051;
  const f=wallFrame(ring[0],ring[1],Y),w=f.length,d=Math.hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1]);
  const h=Math.max(2.37,hi-Y+2.1),p=f.point;
  c.collision.insert([ring]);
  block(c.b,f,0,w,lo-Y-.29,h,-d,0,paint(color));
  block(c.b,f,-.118,w+.118,h,h+.093,-d-.115,.165,paint(cap));
  const l=.208,r=w-.208,u=w/2,t=h-.16;
  plane(c.b,f,l-.069,r+.069,.014,t+.071,.03,shadow);
  for(const [a,b,k] of [[l,u-.02,.87],[u+.02,r,1.06]]){
    plane(c.b,f,a,b,.064,t,.056,tone(color,k));
    for(const y of [.343,t-.376]){
      const x=a===l?a:b;
      block(c.b,f,x-.09,x+.09,y,y+.067,.052,.113,metal);
    }
  }
  block(c.b,f,u-.096,u+.138,.959,1.103,.045,.174,metal);
  // The apron meets the higher jamb and tapers back into the driveway.
  for(let i=0;i<6;i++){
    const a=i*w/6,b=(i+1)*w/6;
    c.b.quad(p(a,.059,.06),p(b,.059,.06),place(c,xz(p(b,0,.95)),.067),
      place(c,xz(p(a,0,.95)),.067),paint('#a59b8a'));
  }
  c.detail(b=>{
    for(let x=.39;x<w;x+=.54)beam(b,p(x,h+.098,.139),p(x,h+.098,-d-.107),.024,.031,tone(cap,.75));
    for(const x of [l+1.03,u-1.07,u+1.01,r-1.09])plane(b,f,x-.014,x+.014,.084,t,.072,tone(color,.61));
    for(const z of [-.15,-d+.15])for(const x of [0,w])block(b,f,x-.04,x+.04,lo-Y-.1,h,z-.056,z+.056,metal);
  });
  return f;
}

export function greenhouse(c,ring,gabled=false){
  const {lo,hi}=levels(c.at,ring);
  const f=wallFrame(ring[0],ring[1],hi),r=f.length/2;
  const d=Math.hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1]);
  const p=f.point,tubes=paint('#dddace'),low=lo-hi-.16;
  const panels=gabled?2:10,eave=gabled?1.37:.73,rise=gabled?.79:1.406;
  const profile=(i,z)=>{
    const t=i*Math.PI/panels;
    return p(r*(1-Math.cos(t)),eave+rise*Math.sin(t),z);
  };
  c.collision.insert([ring]);
  block(c.b,f,0,2*r,low,eave,-d,0,paint('#a6b6ab'));
  const span=Math.ceil(d/1.34);
  for(let i=0;i<panels;i++){
    c.b.quad(profile(i,0),profile(i+1,0),profile(i+1,-d),profile(i,-d),paint(i%3?'#bfcfc4':'#c5d1c9'));
    for(const z of [0,-d])c.b.face(profile(i,z),profile(i+1,z),p(r,eave,z),paint('#b5c6b9'));
  }
  for(let j=0;j<=span;j++){
    const z=-d*j/span;
    for(const x of [0,2*r])beam(c.b,p(x,low,z),p(x,eave,z),.047,.057,tubes);
    c.detail(b=>{
      for(let i=0;i<panels;i++)beam(b,profile(i,z),profile(i+1,z),.057,.049,tubes);
    });
  }
  light(c,f,r,.107,.938,1.67,1,4,tubes,0,true);
}

export function bed(c,ring,count){
  const f=wallFrame(ring[0],ring[1],0),w=f.length;
  const len=Math.hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1]);
  pad(c,ring,'#80654d',.05);
  for(let i=0;i<count;i++){
    const u=(i+.5)*w/count,width=.27*w/count;
    pad(c,strip(f,u-width,u+width,-len+.133,-.14),i%2?'#69513d':'#72573e',.072);
    c.detail(b=>{
      const leaf=paint(['#708438','#65803b','#6a8a45'][i%3]);
      for(let v=.38;v<len-.31;v+=.52){
        const p=place(c,xz(f.point(u,0,-v)),.077);
        const t=.21+.072*Math.sin(i*3+v*4);
        for(const s of [-1,1])b.face([p[0]-.114,p[1],p[2]],[p[0]+.11,p[1],p[2]+.058*s],
          [p[0]+.17*s,p[1]+t,p[2]+.15*s],leaf);
      }
    });
  }
}

const timber=['#7a6756','#907b67','#9b8976','#826d58','#74675d'].map(paint);
export function lumber(c,ring,rows){
  const f=wallFrame(ring[0],ring[1],0),w=f.length;
  const len=Math.hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1]);
  const p=(u,v,y)=>place(c,xz(f.point(u,0,-v)),y);
  for(const x of [.28,w-.38])beam(c.b,p(x,0,.067),p(x,len,.071),.12,.137,timber[0]);
  for(let j=0;j<rows;j++){
    const y=.165+j*.063,n=Math.max(2,Math.round(len/.191)-Math.floor(j*.73));
    for(let i=0;i<n;i++){
      const z=.105+i*.191+j*.049;
      beam(c.b,p(.18+.16*Math.sin(i*3+j),z,y),p(w-.15-.135*Math.cos(i+5*j),z+.057*Math.cos(i*7),y),
        .162,.056,timber[(i+j)%5]);
    }
  }
}

// Spots of tall weeds in the photographs, all outside the through paths.
export function weeds(c,ring,n,dry=false){
  const f=wallFrame(ring[0],ring[1],0),w=f.length;
  const len=Math.hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1]);
  const stems=(dry?['#9b9558','#807344','#968452','#767041']:['#808345','#667b40','#596937','#87864c']).map(paint);
  c.detail(b=>{
    for(let i=1;i<=n;i++){
      const x=w*((i*.618034+.112*Math.sin(3.921*i))%1),v=-len*((i*.414214+.174*Math.cos(i*1.117))%1);
      const [a,y,z]=place(c,xz(f.point(x,0,v)));
      const h=.202+.545*(.56+.44*Math.sin(i*5.7));
      const tip=[a+.094*Math.cos(i*17),y+h,z+.043];
      for(const sign of [-1,1]){
        const root=.046+.019*Math.sin(21*i);
        const end=sign===1?tip:[a-.126,y+h*.72,z-.097*Math.cos(i)];
        b.face([a-root,y-.04,z+sign*root],[a+root,y-.038,z-sign*root],end,stems[(i+sign+1)%4]);
      }
      if(i%4===2)b.face(mix(tip,[a,y,z],.14),[tip[0]-.052,tip[1]+.14,tip[2]-.047],
        [tip[0]+.048,tip[1]+.073,tip[2]+.058],paint(dry?'#d3bc88':'#d4c8aa'));
    }
  });
}