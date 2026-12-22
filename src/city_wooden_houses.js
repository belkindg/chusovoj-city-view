// Kirova 159 and 1А. The visible decoration is modelled in the wall frames,
// including the veranda's second bank of lights and the fan above the attic.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, solid, levels, light, entry, plaque, mix } from './newtown_forms.js';
import { roof, visor, siding, flue, track, garage, occupied, fence } from './city_wooden_joinery.js';

const white=paint('#eeeadd'),aqua=paint('#76abc1'),blue=paint('#387aa7');
function carving(c,f,u,base,w,h,casing=blue){
  const l=u-w*.5,r=u+w*.5,t=base+h,b=c.b;
  block(b,f,l-.163,r+.163,base-.149,t+.24,.01,.067,casing);
  light(c,f,u,base,w,h,2,2,white,.057,true);
  for(const x of [l-.107,r+.107]){
    block(b,f,x-.043,x+.043,base-.083,t+.133,.072,.141,tone(casing,1.38));
    block(b,f,x-.064,x+.064,t-.074,t+.285,.076,.154,white);
  }
  block(b,f,l-.195,r+.195,t+.092,t+.152,.078,.194,white);
  c.detail(n=>{
    const stud=(x,y,s,k)=>n.quad(f.point(x-s,y,.17),f.point(x,y+s*1.31,.17),f.point(x+s,y,.17),f.point(x,y-s*1.31,.17),k);
    for(const x of [l-.107,r+.107]){
      for(const y of [base+.12,base+h*.45,t-.32,t-.08])stud(x,y,.051,white);
      stud(x,t+.11,.039,casing);
      for(const a of [-1,1])n.face(f.point(x+a*.026,t+.267,.154),f.point(x+a*.073,t+.267,.154),f.point(x+a*.083,t+.372,.154),white);
      stud(x,base-.151,.083,casing);
    }
    for(let i=-3;i<=3;i++)stud(u+i*.148,t+.238,.058,i%2?casing:white);
    for(let i=-4;i<=4;i++){
      const x=u+.12*i;
      n.face(f.point(x-.038,t+.103,.195),f.point(x+.038,t+.103,.195),f.point(x,t+.038,.195),white);
    }
  });
}
function diamonds(c,f,l,r,num){
  const b=c.b,lo=1.26,hi=2.81;
  block(b,f,l-.13,r+.13,lo-.152,hi+.11,.014,.064,blue);
  block(b,f,l-.052,r+.052,lo-.045,hi+.054,.07,.135,white);
  plane(b,f,l+.029,r-.029,lo+.03,hi-.04,.141,paint('#445355'));
  const m=(r-l)/num;
  for(let i=1;i<num;i++)plane(b,f,l+i*m-.033,l+i*m+.033,lo,hi,.16,white);
  for(const y of [lo+.28,hi-.29])plane(b,f,l,r,y-.037,y+.037,.164,white);
  c.detail(n=>{
    for(let i=0;i<num;i++){
      const x=l+(i+.5)*m,y=(hi+lo)*.5;
      for(const a of [-1,1])for(const z of [-1,1])
        beam(n,f.point(x,y+.47*z,.18),f.point(x+.47*m*a,y,.18),.034,.035,white);
    }
    for(const x of [l-.092,r+.092]){
      block(n,f,x-.028,x+.028,lo,hi+.12,.097,.171,aqua);
      block(n,f,x-.051,x+.051,hi-.13,hi+.178,.114,.18,white);
    }
  });
}
function veranda(c,f,Y,L){
  const l=L-.03,r=L+3.02,left=3.97,right=3.05;
  const ring=occupied(c,f,l,r,.013,-7.5);
  const [front,side,rear]=solid(c,ring,Y,right,'#904e38','plaster',.39,'#72665e');
  c.b.face(front.point(0,right),front.point(0,left),front.point(front.length,right),paint('#83412e'));
  c.b.face(rear.point(rear.length,left),rear.point(rear.length,right),rear.point(0,right),paint('#80442c'));
  const p=(u,d)=>f.point(u,left+(right-left)*(u-l)/(r-l),d);
  c.b.quad(p(l,.47),p(r+.27,.47),p(r+.27,-7.8),p(l,-7.8),paint('#643c30'));
  beam(c.b,p(l,.47),p(r+.27,.47),.115,.167,paint('#a06b49'));
  beam(c.b,p(r+.27,.47),p(r+.27,-7.8),.13,.14,paint('#784f37'));
  c.detail(n=>{
    for(let d=.22;d>-7.8;d-=.43)beam(n,p(l,d),p(r+.27,d),.035,.05,paint('#452e27'));
    for(let u=l+.053;u<r+.2;u+=.115){
      const a=p(u,.48),b=p(u+.09,.48),q=mix(a,b,.5);
      a[1]-=.056;b[1]-=.056;q[1]-=.172;
      n.face(a,b,q,paint('#af8057'));
    }
  });
  diamonds(c,front,.23,front.length-.23,3);
  diamonds(c,side,.25,5.32,6);
  siding(c,front,0,front.length,.43,1.1,'#823f2f',.148,true);
  siding(c,side,0,side.length,.43,1.1,'#823f2f',.148,true);
  entry(c,side,6.46,.48,1.05,2.13,'#754431',0,false,true);
  plaque(c,front,1.26,3.145,.109,'Кирова 159',.983,.213,'#34597c');
  track(c,f,r,r+1.48,-7.41,.048,'#998c77');
}
function toolShed(c,f){
  const l=5.58,r=8.76,front=9.62,rear=7.05;
  occupied(c,f,l,r,front,rear);
  block(c.b,f,l,r,-.2,1.38,rear,front,paint('#685546'));
  const p=(u,d)=>f.point(u,1.39+.082*(front-d),d);
  c.b.quad(p(l-.15,rear-.11),p(r+.16,rear-.11),p(r+.16,front+.17),p(l-.15,front+.17),paint('#938c80'));
  for(const u of [l,r])c.b.face(f.point(u,1.38,rear),p(u,rear),p(u,front),paint('#655342'));
  plane(c.b,f,l,r,1.38,p(l,rear)[1]-p(l,front)[1]+1.39,rear-.01,paint('#675248'));
  c.detail(n=>{
    for(let u=l;u<r+.14;u+=.148)beam(n,p(u,rear-.11),p(u,front+.17),.058,.05,paint('#807a72'));
    for(let u=l+.1;u<r;u+=.191)plane(n,f,u,u+.018,.009,1.38,front+.014,paint('#493a32'));
    block(n,f,l+.26,r-.27,.098,1.31,front+.016,front+.06,paint('#77594a'));
    for(const x of [l+.47,r-.47])block(n,f,x-.05,x+.05,.1,1.27,front+.067,front+.108,paint('#685145'));
  });
}
export function blueVeranda(c,ring){
  const Y=levels(c.at,ring).mean,eave=4.24,rise=3.8;
  const [f,e,g,w]=solid(c,ring,Y,eave,'#904932','plaster',.51,'#64574c'),L=f.length,m=L/2;
  roof(c,f,g,eave,[[0,0],[.5,rise],[1,0]],'#847767','#75adbd','#709bb2',.39,false);
  flue(c,f,1.36,-4.93,4.97,6.96,.22,'#4b4941');
  for(const wall of [f,w,g,e]){
    siding(c,wall,0,wall.length,.51,eave,'#8f462e',.159,true);
    for(const x of [.263,wall.length-.263]){
      for(const j of [-.162,.162])block(c.b,wall,x+j-.021,x+j+.021,.55,3.98,.016,.092,white);
      block(c.b,wall,x-.213,x+.213,3.94,4.042,.018,.127,white);
    }
    block(c.b,wall,-.018,wall.length+.018,eave-.255,eave-.13,.012,.15,paint('#633623'));
  }
  c.detail(n=>{
    // The two chevron fields meet below the small attic sash.
    const shift=rise/m;
    for(let y=-m+.2;y<rise;y+=.246){
      const a=Math.max(0,-y),z=(rise-y)/(shift+1);
      for(const side of [-1,1]){
        const p=(s,h)=>f.point(m+side*s,eave+y+s+h,.012);
        n.quad(p(a,0),p(z,0),p(z,.019),p(a,.019),paint('#537d8f'));
      }
    }
    for(let u=.12;u<L;u+=.108)n.face(f.point(u-.046,3.991,.157),f.point(u+.046,3.991,.157),f.point(u,3.873,.157),white);
  });
  light(c,f,m,5.38,.62,.99,2,0,'#d8dfd5',.021,true);
  block(c.b,f,m-.419,m+.419,5.26,5.34,.02,.15,aqua);
  for(const u of [.222*L,m,.778*L])carving(c,f,u,1.23,1.23,2.2);
  for(const wall of [w,g])for(const t of [.25,.67])light(c,wall,t*wall.length,1.18,1.12,1.88,2,2,white,0,true);
  visor(c,f,eave,rise,.72,.93,'#9d5541');
  veranda(c,f,Y,L);
  garage(c,f,11.98,15.63,1.395,5.49,2.42,'#918e85','#813f34','#514740',2.86);
  toolShed(c,f);
  fence(c,f,-2.4,5.58,7.63,1.36,'#82796c',true);
  fence(c,f,8.76,9.29,7.63,1.45,'#904733',true);
  fence(c,f,10.65,12.15,7.63,1.45,'#904733',true);
  fence(c,f,15.38,15.8,7.63,1.46,'#867565',true,5.63);
  track(c,f,12.07,15.58,5.46,13.74);
  track(c,f,9.38,10.62,.052,13.57,'#ab9b80');
  track(c,f,10.61,13.13,.048,1.36,'#9e8f77');
}

function fan(c,f,m,y,top){
  const b=c.b,rad=.805,ochre=paint('#e6a451');
  const arc=(u,v,t,r,d)=>f.point(u+Math.cos(t)*r,v+Math.sin(t)*r,d);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/24,z=(i+1)*Math.PI/24;
    b.face(f.point(m,y,.046),arc(m,y,a,rad,.046),arc(m,y,z,rad,.046),paint('#263b48'));
    for(const [r,w,col] of [[rad,.147,ochre],[rad-.07,.07,white],[rad*.55,.052,white],[rad*.19,.056,white]]){
      b.quad(arc(m,y,a,r,.074),arc(m,y,z,r,.074),arc(m,y,z,r+w,.074),arc(m,y,a,r+w,.074),col);
    }
  }
  for(let j=1;j<=7;j++){
    const t=j*Math.PI/8;
    beam(b,arc(m,y,t,(j%2 ? .58 : .19)*rad,.093),arc(m,y,t,rad-.064,.093),.041,.051,white);
  }
  block(b,f,m-rad-.193,m+rad+.193,y-.14,y-.032,.015,.167,ochre);
  block(b,f,m-rad,m+rad,y-.041,y+.016,.071,.127,white);
  const pivot=y+rad+.157,slope=4.91/m;
  for(let j=0;j<11;j++){
    const t=j*Math.PI/10,a=Math.cos(t),z=Math.sin(t);
    const reach=(top-pivot-.11)/(Math.abs(a)*slope+z);
    const u=m+a*reach,v=pivot+z*reach;
    b.quad(f.point(m-.015*z,pivot+.015*a,.052),f.point(u-.058*z,v+.058*a,.052),
      f.point(u+.058*z,v-.058*a,.052),f.point(m+.015*z,pivot-.015*a,.052),ochre);
  }
}
export function sunHouse(c,ring){
  const Y=levels(c.at,ring).mean,eave=3.89,rise=4.91,straw='#d3a356',green='#416747';
  const [side,rear,,f]=solid(c,ring,Y,eave,straw,'plaster',.44,'#817b68'),L=f.length,m=L*.5;
  roof(c,f,rear,eave,[[0,0],[.5,rise],[1,0]],'#366049',green,'#d59948',.272);
  flue(c,f,3.43,-7.14,6.49,8.83,.27,'#3f453f');
  for(const w of [f,side,rear]){
    siding(c,w,0,w.length,.48,eave,straw,.164,true);
    for(const a of [0,w.length-.19])block(c.b,w,a,a+.19,.48,eave,.014,.082,paint(green));
    block(c.b,w,-.013,w.length+.013,eave-.26,eave+.015,.008,.153,paint(green));
  }
  for(const t of [.162,.5,.838])carving(c,f,L*t,1.12,1.36,1.94,paint(green));
  c.detail(n=>{
    for(let u=.148;u<L;u+=.173){
      const y=eave+rise*(1-Math.abs(u-m)/m);
      plane(n,f,u,u+.017,eave,y,.013,tone(green,.69));
    }
  });
  fan(c,f,m,6.162,eave+rise);
  visor(c,f,eave,rise,.675,.87,'#d59b4f');
  for(const t of [.196,.711,.866])light(c,side,side.length*t,1.09,1.19,1.8,2,0,white,0,true);
  for(const t of [.24,.63])light(c,rear,rear.length*t,1.17,1.19,1.77,2,0,white,0,true);
  entry(c,side,6.41,.51,1.08,2.17,'#57704a');
  track(c,side,5.49,7.43,0,1.94);
  track(c,f,11.74,12.99,-5.65,11.14,'#ab997a');
  garage(c,f,1.89,6.46,3.28,9.28,2.66,'#c8c5b4','#a7bbaa','#964936',3.26);
  track(c,f,2.07,6.36,9.28,11.37,'#aa9b81');
  fence(c,f,0,1.89,5.889,1.31,'#af844c',true,5.92);
  fence(c,f,6.46,11.62,5.98,1.375,'#766954',true,6.054);
  fence(c,f,13.08,14.3,6.077,1.37,'#7c6a53',true,6.093);
}
