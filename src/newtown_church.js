// Храм Покрова на Юности. Plan in the long axis of the mapped footprint.
// Proportions by the north elevation, the parish drawing and the aerial view.
import { block, plane } from './architecture.js';
import { shell, disc, dome, beam } from './plant.js';
import { paint, tone, xz, rect, solid, levels, frames, entry, pad, steps } from './newtown_forms.js';

const white=paint('#faf7eb'),ice=paint('#dce3e4'),shade=paint('#bbc1bf'),blue=paint('#234888'),
      lead=paint('#253d68'),gold=paint('#e6b23b'),bronze=paint('#aa7524'),pane=paint('#394752');
const PI=Math.PI;
function curve(b,f,u,y,r,h,d,color,full=false){
  const P=t=>f.point(u+r*Math.cos(t),y+h*Math.sin(t),d);
  for(let i=0;i<(full?24:12);i++)b.face(f.point(u,y,d),P(i*PI/12),P((i+1)*PI/12),color);
}
function lancet(c,f,u,y,w,h,d=0,bright=false){
  const b=c.b,r=w/2,t=y+h-r;
  for(const [rr,off,fill] of [[r+.173,.036,shade],[r+.135,.06,white],[r+.042,.088,ice],[r,.119,bright?shade:pane]]){
    plane(b,f,u-rr,u+rr,y,t,d+off,fill);
    curve(b,f,u,t,rr,rr,d+off,fill);
  }
  block(b,f,u-r-.145,u+r+.145,y-.089,y+.044,d,d+.23,white);
  if(!bright)c.detail(n=>{
    plane(n,f,u-.022,u+.022,y,t+r,d+.13,shade);
    for(let z=t;z>y+.34;z-=.88)plane(n,f,u-r,u+r,z-.026,z+.026,d+.135,shade);
  });
}
function pediment(c,f,u,y,r,d,back){
  const b=c.b,rise=r*.89,Q=(a,off)=>f.point(u+r*Math.cos(a),y+rise*Math.sin(a),off);
  for(let i=0;i<20;i++){
    const a=PI*i/20,g=a+PI/20;
    b.quad(Q(a,d+.26),Q(g,d+.26),Q(g,back),Q(a,back),blue);
    beam(b,Q(a,d+.24),Q(g,d+.24),.16,.139,lead);
  }
  for(const [k,n,color]of [[1,.07,shade],[.945,.098,white],[.89,.112,ice],[.84,.133,white]])curve(b,f,u,y,k*r,rise*k,d+n,color);
  block(b,f,u-r,u+r,y-2.49,y,-.05,d+.071,white);
  for(const i of [-1,0,1]){
    const radius=r*(i?.096:.144),v=u+i*r*.39,t=y+r*(i?.105:.292);
    for(const [k,off,color]of [[1.46,.146,shade],[1.34,.158,white],[1.1,.17,ice],[1,.194,pane],[.8,.208,paint('#596267')]])curve(b,f,v,t,radius*k,radius*k,d+off,color,true);
    for(let j=0;j<4;j++){
      const a=j*PI/4,l=radius*Math.cos(a),h=radius*Math.sin(a);
      beam(b,f.point(v-l,t-h,d+.22),f.point(v+l,t+h,d+.22),.032,.032,lead);
    }
  }
  const peak=f.point(u,y+rise+.76,d+.21);
  for(const k of [-1,1])beam(b,f.point(u+.72*k,y+rise-.03,d+.21),peak,.094,.12,lead);
}

// Onion profile measured in radii. A narrow neck and an S-shaped crown are
// important at street level, especially on the five smaller drums.
function cupola(c,p,x,z,y,r){
  const b=c.b,[X,Y,Z]=p(x,z,y),rings=[[0,.87],[.09,.93],[.24,.995],[.39,1],[.55,.954],[.72,.838],[.87,.66],[1.015,.401],[1.14,.19],[1.25,.088],[1.41,.067]];
  for(let i=1;i<rings.length;i++){
    const [a,ra]=rings[i-1],[t,rt]=rings[i];
    shell(b,X,Z,Y+a*r,Y+t*r,ra*r,rt*r,tone(gold,[.76,.94,1,1.07,1.18,1.21,1.2,1.12,1,.86][i-1]),24);
  }
  const H=y+r*1.41,k=Math.max(.81,r/2.22);
  shell(b,X,Z,Y-.07,Y+.055,.9*r,.9*r,bronze,24);
  shell(b,X,Z,Y+1.385*r,Y+1.477*r,.108*r,.156*r,gold,12);
  dome(b,X,Z,Y+1.477*r,.156*r,.148*r,gold,12);
  const pt=(s,h)=>p(x+s*k,z,H+h*k);
  for(const [l,a,q,t]of [[0,.04,0,2.66],[-.716,1.64,.716,1.64],[-.369,2.24,.37,2.24],[-.444,.672,.444,.973]]){
    beam(b,pt(l,a),pt(q,t),.097*k,.081*k,bronze);
    beam(b,pt(l,a+.047),pt(q,t+.047),.058*k,.045*k,gold);
  }
}

export function church(c,ring){
  const {b}=c,Y=levels(c.at,ring).base,F=frames(ring,Y)[10];
  const p=(x,z,y=0)=>F.point(x,y,-z);
  function cylinder(x,z,y,y1,r,r1,col,n=24){
    const [X,,Z]=p(x,z);shell(b,X,Z,Y+y,Y+y1,r,r1,col,n);
    if(y1>y&&r1>0)disc(b,X,Z,Y+y1,r1,col,n);
  }
  function drum(x,z,y,h,r,count,mode){
    const circle=Array.from({length:count},(_,i)=>{
      const a=2*PI*(i-.5)/count;
      return xz(p(x+Math.cos(a)*r,z+Math.sin(a)*r));
    }),aa=frames(circle,Y);
    cylinder(x,z,y-.29,y+.11,r*1.056,r*1.044,ice);
    cylinder(x,z,y+.09,y+.24,r*1.045,r,white);
    for(const f of aa){
      const L=f.length,u=L/2;
      if(mode==='bell'){
        // Leave actual openings between the piers.
        block(b,f,-.145,.19,y,y+h,-.28,.102,white);
        block(b,f,-.209,.23,y+.12,y+.46,-.37,.14,ice);
        block(b,f,-.223,.25,y+h-.94,y+h-.73,-.35,.17,white);
        for(let i=0;i<10;i++){
          const Q=(t,d)=>f.point(u+(u-.187)*Math.cos(t),y+h-.83+.672*Math.sin(t),d);
          const a=i*PI/10,g=a+PI/10,pt=(t,d)=>f.point(u+(u-.187)*Math.cos(t),y+h,d);
          b.quad(Q(a,.114),Q(g,.114),pt(g,.114),pt(a,.114),white);
          b.quad(Q(a,.114),Q(g,.114),Q(g,-.32),Q(a,-.32),shade);
        }
      }else{
        plane(b,f,0,L,y,y+h,0,white);
        if(mode==='main')lancet(c,f,u,y+.41,Math.min(.97,L-.47),h-1.27,0);
        else plane(b,f,u-.15,u+.15,y+h-.758,y+h-.43,.036,pane);
      }
      if(mode!=='small'){
        for(let j=0;j<(mode==='main'?3:1);j++){
          const t=y+h-.38+j*.398,d=.196-.056*j;
          curve(b,f,u,t,u+.025,.65,d,shade);
          curve(b,f,u,t,u-.055,.561,d+.035,white);
        }
      }
    }
    cylinder(x,z,y+h-.4,y+h-.24,r,r*1.033,ice);
    cylinder(x,z,y+h-.25,y+h-.12,r*1.033,r*1.038,white);
    cylinder(x,z,y+h-.115,y+h+.09,r*1.042,r*.94,mode==='small'?ice:blue);
  }
  function base(x0,x1,z0,z1,h){
    const r=rect(p,x0,x1,z0,z1),a=solid(c,r,Y,h,white,'plaster',.699,'#908e84');
    c.polygon(b,[r],Y+h,blue);
    for(const f of a){
      const l=f.length;
      for(const t of [.245,l-.245]){
        block(b,f,t-.265,t+.265,.68,h-.33,-.048,.15,ice);
        block(b,f,t-.17,t+.17,.71,h-.476,.115,.212,white);
      }
      for(const [t,k,col]of [[-.61,.16,ice],[-.48,.24,white],[-.24,.29,shade],[-.121,.37,blue]])
        block(b,f,-k,l+k,h+t,h+t+.154,-.24,k,col);
    }
    return a;
  }
  const main=base(9.09,27.99,-2.22,14.863,9.9),porch=base(-7.19,.11,1.28,12.42,8.02);
  const link=base(0,9.13,.017,14.78,5.9);
  const barrel=(x0,x1,z,r,y,rise)=>{
    const Q=(x,a)=>p(x,z+r*Math.cos(a),y+rise*Math.sin(a));
    for(let i=0;i<24;i++){
      const a=i*PI/24,g=a+PI/24;
      b.quad(Q(x0,a),Q(x1,a),Q(x1,g),Q(x0,g),blue);
      for(const x of [x0,x1]){
        b.face(p(x,z,y-.03),Q(x,a),Q(x,g),ice);
        beam(b,Q(x,a),Q(x,g),.158,.155,lead);
      }
      c.detail(n=>{for(let x=x0+.71;x<x1;x+=.86)beam(n,Q(x,a),Q(x,g),.054,.067,lead);});
    }
  };
  barrel(-.024,9.12,7.389,7.58,5.94,2.11);
  for(const j of [0,2]){
    for(const t of [1.67,3.08,6.04,7.49])lancet(c,link[j],t,1.28,1.018,2.91);
    const f=main[j],u=f.length/2;
    for(const k of [-1,1]){
      for(const v of [5.09,6.86])lancet(c,f,u+v*k,1.736,1.103,5.95);
      block(b,f,u+3.74*k-.21,u+3.74*k+.21,.692,9.448,-.01,.36,ice);
    }
    pediment(c,f,u,9.087,3.71,.33,-5.17);
    const [x,,z]=f.point(u,0,.33);
    shell(b,x,z,Y+6.153,Y+6.33,3.22,3.31,ice);
    dome(b,x,z,Y+6.33,3.285,2.195,blue);
    // Polygonal entry bay. Its centre facet carries the entrance.
    const a=[];
    for(let i=0;i<=5;i++){
      const t=PI*i/5;
      a.push(xz(f.point(u-3.093*Math.cos(t),0,.17+3.093*Math.sin(t))));
    }
    const side=frames(a,Y);
    for(let i=0;i<5;i++){
      const q=side[i];
      block(b,q,0,q.length,-.42,6.17,-.54,0,white);
      block(b,q,0,q.length,-.465,.72,-.29,.06,shade);
      block(b,q,-.11,q.length+.111,5.94,6.21,-.14,.17,ice);
      if(i===2){
        curve(b,q,q.length/2,3.74,.94,1,.092,shade);
        curve(b,q,q.length/2,3.74,.821,.888,.145,pane);
        entry(c,q,q.length/2,.82,1.63,2.784,'#905633',.054,false);
      }else lancet(c,q,q.length/2,1.63,.845,2.97);
      const [X,,Z]=q.point(0,0,.093);
      shell(b,X,Z,Y+.681,Y+5.973,.131,.131,ice,8);
    }
    c.collision.insert([a]);
    const q=porch[j],m=q.length/2;
    pediment(c,q,m,7.381,3.26,.19,-5.62);
    const [X,,Z]=q.point(m,0,.07);
    dome(b,X,Z,Y+5.246,2.623,1.886,blue);
    const small=Array.from({length:8},(_,i)=>xz(q.point(m-2.467*Math.cos(PI*i/7),0,2.467*Math.sin(PI*i/7))));
    c.collision.insert([small]);
    solid(c,small,Y,5.287,white,'plaster',.686).slice(0,-1).forEach((g,i)=>{
      if(i%2===1)lancet(c,g,g.length/2,1.176,.733,2.64);
      block(b,g,-.052,g.length+.052,4.993,5.293,-.17,.14,ice);
    });
  }
  const east=base(27.92,31.365,3.187,9.88,5.974);
  barrel(27.79,31.57,6.54,3.525,6,1.867);
  for(const j of [0,1,2]){
    for(const v of j===1?[1.593,3.341,5.08]:[1.612])lancet(c,east[j],v,1.547,.915,3.035);
    if(j!==1)for(const v of [2.62,4.43,12.61,14.34])lancet(c,main[j?3:1],v,2.005,1.097,5.13);
  }
  const f=porch[3],u=f.length/2;
  pediment(c,f,u,7.32,3.465,.27,-3.68);
  for(const k of [-1,1])lancet(c,f,u+4.057*k,1.753,.95,3.929);
  const [X,,Z]=f.point(u,0,.22);
  dome(b,X,Z,Y+5.229,3.139,2.3,blue);
  block(b,f,u-3.27,u+3.27,5.022,5.266,.06,2.67,white);
  for(const v of [u-2.362,u+2.362]){
    const [a,,t]=f.point(v,0,2.193);
    cylinderAt(a,t,.45,5.1,.23);
  }
  function cylinderAt(x,z,lo,hi,r){
    shell(b,x,z,Y+lo,Y+hi,r,r,white,12);
    for(const a of [lo,hi-.313])shell(b,x,z,Y+a,Y+a+.316,r*1.457,r*1.457,ice,12);
  }
  curve(b,f,u,3.788,1.23,1.209,.178,shade);
  curve(b,f,u,3.788,1.066,1.094,.192,pane);
  entry(c,f,u,.923,2.14,2.74,'#85502e',.152,false);
  steps(c,f,u,.917,5.537,0,2.768,true);
  pad(c,rect(p,-15.9,34.56,-7.8,20.24),'#b4ab9c');
  pad(c,rect(p,16.64,20.38,-14.31,-7.799),'#ada593');
  // Belfry with a pierced lantern and visible suspended bells.
  const bell=rect(p,-6.956,.223,3.044,10.461),mid=-3.36,bz=6.745;
  const aa=solid(c,bell,Y,13.085,white,'plaster',8.01,white,7.936);
  c.polygon(b,[bell],Y+13.05,blue);
  for(const q of aa){
    for(const z of [10.339,12.43,12.896])block(b,q,-.14,q.length+.14,z,z+.175,-.11,.18,z>12.6?blue:ice);
    curve(b,q,q.length/2,11.365,.928,.928,.054,ice,true);
    curve(b,q,q.length/2,11.365,.776,.776,.093,white,true);
  }
  cylinder(mid,bz,13,13.91,4.692,3.217,blue,8);
  drum(mid,bz,13.86,4.852,3.015,12,'bell');
  for(const [x,r]of [[mid,.688],[mid-1.322,.378],[mid+1.312,.365]]){
    cylinder(x,bz,15.16,16.07,r,r*.557,bronze);
    cylinder(x,bz,16.07,16.42,r*.557,r*.116,bronze);
    beam(b,p(x,bz,15.99),p(x,bz,18.388),.088,.083,lead);
  }
  cupola(c,p,mid,bz,18.597,2.714);
  for(const x of [12.25,24.787])for(const z of [.642,12.032]){
    drum(x,z,9.927,2.074,2.301,12,'small');
    cupola(c,p,x,z,11.94,2.235);
  }
  const cx=18.531,cz=6.331;
  cylinder(cx,cz,9.861,11.915,6.93,4.016,blue,16);
  drum(cx,cz,11.727,4.816,3.931,16,'main');
  cylinder(cx,cz,16.58,17.173,3.69,3.498,white);
  cylinder(cx,cz,17.021,26.812,3.572,1.114,blue,16);
  for(let i=0;i<16;i++){
    const a=PI*i/8,P=(r,y)=>p(cx+r*Math.cos(a),cz+r*Math.sin(a),y);
    beam(b,P(3.633,17.045),P(1.166,26.852),.11,.118,i%2?lead:paint('#5c86aa'));
    if(i%4===0)for(const [y,r]of [[19.048,3.061],[22.5,2.187]]){
      const [x,,z]=P(r,y),a0=[x+.511*Math.sin(a),z-.511*Math.cos(a)],b0=[x-.511*Math.sin(a),z+.511*Math.cos(a)];
      const q=frames([a0,b0,xz(p(cx,cz))],Y)[0];
      block(b,q,.057,.965,y,y+1.718,-.677,.088,blue);
      lancet(c,q,.511,y+.16,.511,1.39,.093);
    }
  }
  drum(cx,cz,26.747,1.93,1.164,10,'small');
  cupola(c,p,cx,cz,28.6,1.191);
}
