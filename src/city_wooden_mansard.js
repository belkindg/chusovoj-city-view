// Kirova 126. The later panorama shows a built-in garage and a replacement
// fence. The outline in the survey includes the front yard and a rear shed.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, solid, frames, levels, entry, light, plaque } from './newtown_forms.js';
import { roof, track, grade, fence, occupied, flue, siding } from './city_wooden_joinery.js';

const oak=paint('#54362d'),burgundy=paint('#70463b'),plaster=paint('#f6f0e7');
const grid=(c,f,u,y,w,h,n)=>{
  light(c,f,u,y,w,h,n,0,oak,.034);
  c.detail(b=>{
    for(const x of [u-w/2+.069,u+w/2-.069])plane(b,f,x-.023,x+.023,y+.036,y+h-.027,.142,burgundy);
    for(let i=0;i<n;i++){
      const a=u-w*.5+i*w/n;
      if(n===4&&(i===0||i===3))plane(b,f,a+.04,a+w/n-.04,y+h*.69,y+h*.69+.048,.152,oak);
      const shadow=i===0||i===n-1;
      const pane=w/n;
      if(shadow)plane(b,f,a+.089,a+pane-.055,y+.099,y+h-.092,.112,paint('#726760'));
      else plane(b,f,a+.039,a+pane-.04,y+.092,y+h-.091,.112,paint('#526269'));
      plane(b,f,a+.098,a+.149,y+.1,y+h-.091,.114,paint('#8f8576'));
      plane(b,f,a+pane-.145,a+pane-.123,y+.104,y+h-.127,.114,paint('#626055'));
    }
  });
};
function timber(c,f,eave,rise){
  const L=f.length,m=L/2;
  for(const y of [1.201,3.008,3.752]){
    block(c.b,f,-.029,L+.029,y-.063,y+.062,.014,.082,oak);
  }
  for(const x of [0,.15*L,.376*L,.624*L,.85*L,L])block(c.b,f,x-.062,x+.062,.131,eave,.017,.089,oak);
  for(const x of [.263*L,.737*L])grid(c,f,x,1.26,.223*L,1.69,3);
  for(const [y,d] of [[4.642,.036],[6.009,.112]]){
    block(c.b,f,d*L,L*(1-d),y-.052,y+.062,.017,.083,oak);
  }
  for(const t of [.342,.658]){
    const x=t*L;
    block(c.b,f,x-.053,x+.051,eave,eave+rise-.649,.014,.072,oak);
  }
  grid(c,f,m,4.701,.31*L,1.264,4);
  c.detail(b=>{
    for(let y=.44;y<7.88;y+=.579){
      const a=y<eave?0:y<6.42?(y-eave)*.132/2.61:.132+(y-6.42)*.368/(rise-2.61);
      if(a<.5)plane(b,f,a*L,(1-a)*L,y,y+.009,.007,paint('#bdae9e'));
    }
  });
}
function dormer(c,f){
  const m=f.length*.51,w=1.325,y=4.215,t=6.001;
  const p=f.point;
  block(c.b,f,m-w,m+w,y,t,-1.481,-.143,paint('#704136'));
  block(c.b,f,m-w-.056,m+w+.056,t-.02,t+.087,-1.429,.006,burgundy);
  light(c,f,m,y+.184,2.038,1.51,2,1,'#ddd4c2',-.138);
  block(c.b,f,m-w-.04,m+w+.04,y-.093,y,-.37,.028,oak);
  c.detail(b=>{
    for(const x of [m-w,m+w])beam(b,p(x,y,-.091),p(x,t,-.091),.087,.083,oak);
  });
}
function carBay(c,f,Y){
  const w=f.length,z=w+4.267,base=3.498,t=6.438,roofBase=w*.868;
  const [front]=solid(c,occupied(c,f,w,z,0,-10.753),Y,base,'#74493c','plaster',.262,'#796c61');
  for(const d of [.017,-10.747]){
    const p=(u,y)=>f.point(u,y,d);
    const coat=paint('#d4cabb');
    c.b.face(p(roofBase,t),p(z,base),p(w,3.81),coat);
    c.b.face(p(w,3.81),p(z,base),p(w,base),coat);
    for(const x of [w+.442,w+2.214]){
      const top=t+(base-t)*(x-roofBase)/(z-roofBase);
      beam(c.b,p(x,base),p(x,top),.067,.062,oak);
    }
  }
  const p=(x,d)=>f.point(x,t+(base-t)*(x-roofBase)/(z-roofBase)+.018,d);
  c.b.quad(p(roofBase,.488),p(z+.31,.488),p(z+.31,-11.049),p(roofBase,-11.049),burgundy);
  beam(c.b,p(roofBase,.487),p(z+.31,.487),.149,.164,oak);
  beam(c.b,p(z+.31,.487),p(z+.31,-11.049),.122,.157,oak);
  const u=front.length*.55,r=u+1.527,l=u-1.527;
  const bottom=grade(c,front,u,.12)+.079;
  block(c.b,front,l-.124,r+.124,bottom-.118,base-.087,.009,.091,oak);
  plane(c.b,front,l,r,bottom,2.38,.098,paint('#734a3f'));
  for(let i=0;i<3;i++)plane(c.b,front,l+1.018*i,r-1.018*(2-i)-.031,2.681,3.331,.112,paint('#a19772'));
  c.detail(b=>{
    for(let y=bottom+.091;y<2.389;y+=.138){
      plane(b,front,l,r,y-.011,y+.009,.119,paint('#59372f'));
      plane(b,front,l,r,y+.011,y+.021,.119,paint('#9e7662'));
    }
    for(let d=.231;d>-11;d-=.654)beam(b,p(roofBase,d),p(z+.31,d),.035,.041,tone(burgundy,.74));
  });
}
function rearShed(c,f,Y){
  const l=-.46,r=f.length+2.49,back=-17.63,front=-11.183;
  const ring=occupied(c,f,l,r,front,back),fs=solid(c,ring,Y,2.632,'#a85e53','plaster',.21,'#746358');
  const p=(u,d)=>f.point(u,2.632+1.026*(d-back)/(front-back),d);
  c.b.quad(p(l-.2,front+.27),p(r+.19,front+.27),p(r+.19,back-.35),p(l-.2,back-.35),paint('#837671'));
  for(const [i,a] of [[1,r],[3,l]]){
    c.b.face(p(a,front),p(a,back),f.point(a,2.632,front),paint('#a4574d'));
    beam(c.b,p(a,front+.27),p(a,back-.35),.091,.143,paint('#645145'));
    siding(c,fs[i],0,fs[i].length,.24,2.631,'#99504a',.187,true);
  }
  plane(c.b,f,l,r,2.624,3.658,front+.018,paint('#a1574e'));
  for(let i=0;i<2;i++)light(c,fs[2],3.16+i*4.91,1.108,1.179,1.02,2,0,'#d7d2bf');
  entry(c,fs[3],2.24,.24,1.02,2.057,'#873e35',0,false);
  track(c,fs[3],1.201,3.13,0,1.73);
}
function driveway(c,f){
  const d=.947,l=10.52,r=14.035;
  fence(c,f,-2.4,-1.49,.954,1.697,'#794134',false,d);
  fence(c,f,-.071,l,d,1.697,'#794134');
  // Keep the side entry reachable past the garden and porch steps.
  block(c.b,f,-1.48,-1.422,.061,1.687,-.409,d,burgundy);
  fence(c,f,r,14.5,d,1.627,'#763f33',false,.945);
  for(const x of [l,r])block(c.b,f,x-.068,x+.068,-.1,1.72,d-.077,d+.071,oak);
  for(const y of [.154,1.101])beam(c.b,f.point(l,y,d),f.point(r,y,d),.056,.07,burgundy);
  for(const u of [l+.061,(l+r)*.5,r-.061])beam(c.b,f.point(u,.154,d),f.point(u,1.101,d),.044,.052,burgundy);
  track(c,f,l-.218,r+.087,-4.313,.97,'#9c8f79');
  for(let i=0;i<18;i++){
    const a=.916+i*.221,h=grade(c,f,12.23,a);
    block(c.b,f,l+.014,r-.009,h-.087,h+.121+.013*Math.sin(i*3),a,a+.214,paint(['#a38c73','#90775d','#b49d82','#8b765f'][i%4]));
  }
  track(c,f,-1.368,-.188,-20.739,4.959,'#a99879');
  track(c,f,-.188,1.758,-10.747,-8.773,'#a99879');
  track(c,f,-.188,1.29,-20.739,-18.701,'#a99879');
}
export function mansard(c,ring){
  const Y=levels(c.at,ring).mean,plotFrame=frames(ring,Y)[2],eave=3.81,rise=4.068;
  const ringMain=occupied(c,plotFrame,1.737,plotFrame.length,-4.303,-15.486);
  const [f,,g,side]=solid(c,ringMain,Y,eave,plaster,'plaster',.275,'#887465');
  roof(c,f,g,eave,[[0,0],[.132,2.61],[.5,rise],[.868,2.61],[1,0,oak]],'#754d44',plaster,'#d8cfc1',.232);
  for(const wall of [f,g])timber(c,wall,eave,rise);
  plaque(c,f,f.length-.639,3.461,.102,'Кирова 126',.921,.18,'#3b6591');
  for(const y of [1.196,3.011,3.447])block(c.b,side,0,side.length,y-.057,y+.062,.011,.075,oak);
  for(const x of [0,1.34,2.82,5.097,6.59,8.041,9.536,side.length])
    block(c.b,side,x-.061,x+.061,.246,eave-.274,.021,.091,oak);
  for(const x of [2.088,8.798])grid(c,side,x,1.281,1.42,1.685,2);
  entry(c,side,5.849,.401,1.161,2.259,'#5f4035',0,true,true);
  dormer(c,side);
  flue(c,f,4.17,-6.378,7.071,8.43,.161,'#4b362b');
  carBay(c,f,Y);
  rearShed(c,f,Y);
  driveway(c,plotFrame);
}
