// The club forecourt, public telephone and the blue modular clinic.
// Dimensions are in metres. Every free-standing object samples local grade.
import {plane,block,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,window,label} from './ne_pol_houses.js';
import {base,cover,entry,drain,trim,canopy,roundel,xz,white,zinc,steel} from './west_kalino_forms.js';

const green=col('#4b633c'),brown=col('#83543e'),paver=col('#e1dfce');
function outside(c,f,u,v) {
  const a=xz(f.point(u,0,v)),b=xz(f.point(u+1,0,v));
  return wallFrame(a,b,c.at(...a));
}
export function bed(c,f,u,v,w,h){
  const s=outside(c,f,u,v),p=s.point;
  block(c.detail,s,-w*.5,w*.5,-.15,.132,-h*.5,h*.5,brown);
  for(let i=0;i<Math.round(w*3);i++){
    const a=-w*.5+(i+.46)*.333,y=.23+.11*Math.cos(i*2.4),q=.09*Math.sin(i*1.8);
    block(c.detail,s,a-.166,a+.166,.105,y,q-h*.42,q+h*.42,green);
    const flower=col(['#b23e24','#edc153','#ce5531','#c95c4e'][i%4]);
    for(let j=-1;j<2;j++) {
      const x=a+j*.105,b=q+j*.123;
      c.fine.face(p(x-.084,y-.014,b),p(x+.07,y+.025,b),p(x,y+.114,b+.043),flower);
      c.fine.face(p(x,y-.012,b-.056),p(x,y+.025,b+.082),p(x,y+.103,b-.025),flower);
    }
  }
}
function payphone(c,f) {
  const s=outside(c,f,11.22,9.03),p=s.point;
  const blue=col('#1f5388'),inner=col('#143967'),red=col('#cb3725');
  block(c.detail,s,-.208,.208,-.146,.118,-.208,.208,zinc);
  beam(c.detail,p(0,.095,0),p(0,1.73,0),.09,.086,brown);
  roundel(c.detail,s,0,1.661,-.115,.476,blue,20);
  roundel(c.detail,s,0,1.661,-.101,.429,inner,20);
  for(let i=-1;i<11;i++){
    const v=(k,t)=>p(.485*Math.cos(k*Math.PI/10),1.66+.479*Math.sin(k*Math.PI/10),t);
    c.detail.quad(v(i,-.134),v(i+1,-.134),v(i+1,.32),v(i,.32),blue);
    beam(c.fine,v(i,.32),v(i+1,.32),.038,.034,blue);
  }
  block(c.detail,s,-.17,.144,1.407,1.916,-.088,.045,red);
  block(c.fine,s,-.275,-.171,1.497,1.878,.022,.113,red);
  plane(c.fine,s,-.12,.094,1.743,1.835,.052,steel);
  for(let i=0;i<12;i++){
    const x=-.074+(i%3)*.061,y=1.49+Math.floor(i/3)*.062;
    plane(c.fine,s,x-.017,x+.017,y,y+.025,.057,paver);
  }
  for(let i=0;i<10;i++){
    const cord=j=>p(-.132-.105*Math.cos(j*Math.PI/10),1.523-.372*Math.sin(j*Math.PI/10),.12);
    beam(c.fine,cord(i),cord(i+1),.018,.016,steel);
  }
}
export function club(c,b,Y){
  const F=base(c,b.p,Y,b.height,b.wall,c.brick,.5,'#af898b'),h=b.height,f=F[3];
  const paint=col('#43868a'),roof=col('#983b32');
  cover(c,b.p,Y+h,2.03,b.roof,'gable',paint);
  for(const [i,s]of F.entries()){
    const w=s.length;
    trim(c,s,h,steel,.29);
    for(const u of [.28,w-.28])drain(c,s,u,h,.177,steel);
    if(i===3)continue;
    for(let u=.73;u<w-3;u+=4.29){
      if(i===1||u>11)window(c,s,u+1.54,1.32,2.72,1.79,126+Math.round(u),{civic:true,sashes:3});
    }
  }
  for(const [l,r]of [[0,4.676],[22.76,f.length]]) {
    block(c.detail,f,l,r,.29,h-.241,0,.63,paint);
    block(c.detail,f,l,r,-.148,.45,.022,.66,col('#ba9496'));
  }
  for(const u of [5.57,21.86]){
    entry(c,f,u,1.18,2.53,.18,1.58,{trim:'#447b7f',paint:'#5a5150',glazed:false,width:1.68});
    label(c,f,u,3.045,.066,u<6?'КЛУБ':'КАЛИНО',1.47,.397,'#7e2828');
  }
  for(const [i,u]of [8.99,13.66,18.33].entries()){
    window(c,f,u,.967,4.158,2.34,113+i,{civic:true,sashes:4,trim:white});
    block(c.detail,f,u-2.19,u+2.19,.777,.889,.041,.22,white);
  }
  for(const u of [4.79,11.341,15.985,22.62])block(c.detail,f,u-.054,u+.054,.025,3.57,1.51,1.636,steel);
  const p=f.point;
  c.slate.quad(p(-.26,3.6,1.91),p(27.66,3.6,1.91),p(27.66,h+.12,-.29),p(-.26,h+.12,-.29),
    col(b.roof),[[0,0],[9.6,0],[9.6,.8],[0,.8]]);
  block(c.detail,f,-.273,27.67,3.505,3.635,1.783,1.918,roof);
  block(c.detail,f,11.98,12.86,h+.56,h+3.14,-11,-10.28,brown);
  block(c.detail,f,11.91,12.93,h+3.13,h+3.255,-11.07,-10.21,zinc);
  for(const u of [2.17,25.26]) {
    plane(c.detail,f,u-.513,u+.513,1.223,2.562,.651,paver);
    plane(c.fine,f,u-.421,u+.421,1.312,2.482,.669,col('#c2b99e'));
    for(let i=0;i<5;i++)plane(c.fine,f,u-.305,u+.289,1.44+i*.195,1.468+i*.195,.682,steel);
  }
  for(const [u,v]of [[6.7,4.2],[3.6,3.4],[23,4.1]])bed(c,f,u,v,1.29,.74);
  for(const u of [15.38,18.48]){
    for(let j=0;j<10;j++){
      const s=outside(c,f,u,3.01+j*1.23);
      block(c.detail,s,-.081,.081,-.143,.155,-.596,.591,paver);
    }
    for(let j=0;j<4;j++)bed(c,f,u+(u<17?-.57:.57),4+j*2.65,1.12,2.38);
  }
  payphone(c,f);
}

export function clinic(c,b,Y){
  const h=b.height,F=base(c,b.p,Y,h,b.wall,c.plaster,.165,'#817765');
  const blue=col('#2c4883'),seam=col('#b4b4aa'),door=col('#3a4983');
  cover(c,b.p,Y+h,1.74,b.roof,'gable',blue);
  for(const [i,f]of F.entries()) {
    const w=f.length;
    trim(c,f,h,blue,.23);
    for(const u of [.09,w-.09]){
      block(c.detail,f,u-.075,u+.075,.09,h-.18,.001,.07,blue);
      drain(c,f,u,h,.205,blue);
    }
    for(let u=2.78;u<w-.24;u+=2.78)plane(c.detail,f,u-.032,u+.032,.224,h-.13,.038,seam);
    if(i%2){
      if(i===1)entry(c,f,5.69,1.02,2.32,.17,1.18,{trim:blue,paint:'#3c578d',glazed:false});
      continue;
    }
    for(const u of [1.36,4.16,6.91,9.72,12.48,15.19,17.94,20.05]){
      if(i===2&&(u===15.19||u===4.16))continue;
      window(c,f,u,1.07,1.38,1.41,931+Math.round(u*10),{trim:white});
      block(c.detail,f,u-.847,u+.847,2.57,2.755,.033,.19,zinc);
      if((u===9.72||u===17.94)&&i===2){
        plane(c.detail,f,u-.707,u+.707,1.07,2.543,.114,col('#d7d4c9'));
        for(let j=1;j<12;j++)plane(c.fine,f,u-.706,u+.706,1.07+j*.119,1.081+j*.119,.13,seam);
      }
    }
  }
  const f=F[2],p=f.point;
  entry(c,f,15.19,1.32,2.31,.234,1.86,{paint:door,trim:blue,width:2.33});
  canopy(c,f,15.19,2.808,3.94,1.848,blue);
  label(c,f,4.16,2.09,.083,'АМБУЛАТОРИЯ',3.47,.455,'#e9ede7','#315281');
  label(c,f,15.19,2.689,.092,'ВХОД',1.05,.246,'#2f468a');
  for(const u of [13.46,16.96])beam(c.detail,p(u,-.075,1.727),p(u,2.84,1.727),.082,.081,blue);
  // Access ramp is parallel to the walls. Its top meets the short landing.
  const r=outside(c,f,15.19,0),ramp=(u,d)=>r.point(u,.258+Math.min(0,(u+1.13)*.049),d);
  c.detail.quad(ramp(-5.31,.26),ramp(-1.13,.26),ramp(-1.13,1.47),ramp(-5.31,1.47),zinc);
  for(const t of [.30,1.42]){
    const hi=(u,h)=>{const [x,y,z]=ramp(u,t);return [x,y+h,z];};
    for(const u of [-5.31,-3.08,-1.13])beam(c.detail,hi(u,-.061),hi(u,.865),.041,.041,steel);
    for(const h of [.56,.87])beam(c.detail,hi(-5.31,h),hi(-1.13,h),.045,.045,steel);
  }
  for(const u of [3.3,7.73,11.96,19.67])bed(c,f,u,.44,1.49,.52);
}
