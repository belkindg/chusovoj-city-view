import * as THREE from 'three';
import { wallFrame, block, plane } from './architecture.js';
import { beam } from './plant.js';
import { corners } from './takman_site.js';

const C=t=>new THREE.Color(t);
const wood=C('#7c472f'),log=C('#a06743'),oak=C('#563329'),stone=C('#6e6257'),white=C('#f1e9d3');
const dark=C('#2d383d'),red=C('#9d3931'),cream=C('#d5c5a5'),flashing=C('#564e49');
const glass=['#36505c','#4e6268','#547282','#455863','#354957'].map(C);

function lights(trim,f,u,y,w,h,d,n,paint=white,frame=white,split=true) {
  const a=u-w*.5,b=u+w*.5;
  plane(trim,f,a,b,y,y+h,d,paint);
  plane(trim,f,a+.079,b-.079,y+.078,y+h-.078,d+.019,glass[n%glass.length]);
  if(split){
    plane(trim,f,u-.029,u+.029,y,y+h,d+.036,frame);
    plane(trim,f,a,b,y+h*.68,y+h*.68+.056,d+.038,frame);
  }
  block(trim,f,a-.08,b+.08,y-.067,y+.015,d-.032,d+.105,frame);
}

function awning(b,roof,f,u,w,depth,y) {
  const a=u-w*.5,c=u+w*.5,at=f.point;
  roof.quad(at(a,y,0),at(c,y,0),at(c,y-.43,depth),at(a,y-.43,depth),red);
  beam(b,at(a,y-.48,depth),at(c,y-.48,depth),.13,.15,oak);
  for(const i of [a+.28,c-.28]){
    beam(b,at(i,.015,depth-.17),at(i,y-.48,depth-.17),.146,.146,wood);
    beam(b,at(i,y-.45,depth),at(i,y-.04,0),.16,.17,wood);
    beam(b,at(i,y-.49,.38),at(i,y-1.26,depth-.17),.1,.11,wood);
  }
}

function entrance(site,f,kind) {
  const {b,trim,roof,write}=site;
  const main=kind==='main',u=f.length*.5,w=main?3.6:1.57,h=main?2.62:2.36;
  const a=u-w*.5,c=u+w*.5;
  block(b,f,a-.13,c+.13,.16,h+.15,-.04,.089,oak);
  for(let k=0;k<2;k++){
    const s=a+(w*.5)*k;
    plane(b,f,s+.035,s+w*.5-.035,.31,h+.04,.103,main?white:wood);
    plane(b,f,s+.107,s+w*.5-.107,main?.49:.97,h-.06,.115,glass[k]);
    block(trim,f,u-.125+k*.205,u-.074+k*.205,1.06,1.48,.103,.177,cream);
  }
  const run=main?1.42:.94,left=u-w*.5-.42,right=u+w*.5+.42;
  block(b,f,left,right,-.19,.15,0,run+.31,stone);
  block(b,f,left,right,.12,.30,0,run,cream);
  if(main){
    for(const x of [left+.1,right-.1]){
      for(const d of [.2,run])beam(trim,f.point(x,.24,d),f.point(x,1.18,d),.063,.063,dark);
      beam(trim,f.point(x,1.18,.16),f.point(x,1.18,run+.12),.072,.072,dark);
    }
  }
  if(!main&&kind!=='shed')awning(b,roof,f,u,2.95,1.13,3.05);
  const name={office:'КАССЫ',rescue:'СПАСАТЕЛИ',cafe:'КАФЕ',hotel:'ГОСТИНИЦА',hut:'КАФЕ',hostel:'ГОСТЕВОЙ ДОМ'}[kind];
  if(name){
    const width=name.length>8?3.6:2.54;
    block(b,f,u-width/2-.05,u+width/2+.05,2.43,2.99,.033,.19,oak);
    write(f,u,2.48,.2,width,.48,name,kind==='rescue'?'#b43631':'#2e4a48');
  }
}

function roofGable(site,f,width,depth,high,rise,paint,gable,attic){
  const {b,roof,trim}=site, p=f.point;
  const peak=high+rise,m=width/2;
  // Ridge perpendicular to this facade. Use continuous faces on both slopes.
  for(const u of [-.62,width+.62]){
    const eave=high-rise*.62/m;
    roof.quad(p(u,eave,.66),p(m,peak,.66),p(m,peak,-depth-.66),p(u,eave,-depth-.66),paint);
    beam(b,p(u,eave-.085,.66),p(u,eave-.085,-depth-.66),.16,.19,flashing);
    for(const v of [.615,-depth-.615])beam(b,p(u,eave-.054,v),p(m,peak-.052,v),.175,.2,wood);
  }
  for(const v of [.008,-depth-.008]){
    b.face(p(0,high-.038,v),p(m,peak,v),p(width,high-.038,v),gable);
    beam(trim,p(.28,high,v),p(width-.28,high,v),.14,.14,oak);
  }
  if(attic&&rise>2.15){
    lights(trim,f,m,high+.32,1.26,Math.min(1.46,rise*.44),.086,1);
    for(const side of [-1,1]){
      beam(trim,p(m+side*.96,high,.055),p(m+side*.96,peak-rise*.96/m,.055),.115,.15,wood);
      beam(trim,p(m+side*1.08,high,.055),p(m+side*2.4,peak-rise*2.4/m,.055),.112,.13,wood);
    }
  }
}

function mainLodge(site,f,d) {
  const {b,trim,roof,write}=site;
  const w=f.length,u=w*.5,left=u-10.8,right=u+10.8;
  const g=wallFrame([f.point(left,0,.7)[0],f.point(left,0,.7)[2]],[f.point(right,0,.7)[0],f.point(right,0,.7)[2]],f.point(0,0)[1]);
  block(b,f,left,right,3.24,7.16,-d-.2,.7,wood);
  roofGable(site,g,21.6,d+.9,7.14,4.1,red,wood,false);
  const at=g.point;
  for(let i=0;i<9;i++) {
    const s=1.2+i*2.4, high=7.14+4.1*(1-Math.abs(s-10.8)/10.8)-.68;
    lights(trim,g,s,4.28,2.18,2.53,.063,i,cream,wood);
    if(high>7.36)lights(trim,g,s,7.02,2.04,high-7,.062,i+3,oak,wood,false);
  }
  for(let i=0;i<=9;i++){
    const x=i*2.4;
    beam(b,at(x,3.34,.17),at(x,7.1+4.1*(1-Math.abs(x-10.8)/10.8),.17),.18,.19,oak);
  }
  for(const x of [0,21.6])beam(trim,at(x,7,.23),at(10.8,11.1,.23),.19,.23,cream);
  block(b,g,.01,21.59,3.24,3.62,-.14,.56,oak);
  block(b,g,5.2,16.4,6.8,8.57,.21,.38,oak);
  write(g,10.8,6.9,.392,11,1.56,'Т А К М А Н','#5b3428');
  for(let x=.25;x<21.57;x+=.38)beam(trim,at(x,3.59,.52),at(x,4.36,.52),.069,.075,log);
  beam(trim,at(0,4.4,.52),at(21.6,4.4,.52),.12,.14,cream);
  awning(b,roof,f,u,17.5,3.15,3.49);
  for(const side of [-1,1]){
    const k=u+side*4.89;
    for(const offset of [-1.14,1.14])lights(trim,f,k+offset,.75,2.11,1.92,.05,2,cream,white);
    write(f,k,2.74,.195,3.9,.56,side===-1?'ПРОКАТ':'КАФЕ');
    const x=u+side*7.14;
    block(b,f,x-.13,x+.13,-.10,3.07,2.79,3.05,wood);
    beam(b,f.point(x,3.33,.02),f.point(x,2.99,2.94),.2,.18,oak);
    for(let n=0;n<6;n++){
      const r=x+side*(.58+n*.33);
      const paint=[red,log,cream,dark][n%4];
      if(n%2===0){
        beam(trim,f.point(r,.03,1.7),f.point(r,1.96,1.16),.13,.07,paint);
        beam(trim,f.point(r,1.96,1.16),f.point(r,2.13,1.23),.13,.065,paint);
      }else beam(trim,f.point(r,.02,1.74),f.point(r,1.78,1.24),.12,.07,paint);
    }
    beam(b,f.point(x,.81,1.48),f.point(x+side*2.9,.81,1.48),.105,.102,wood);
    for(const r of [x+side*.11,x+side*2.8])beam(b,f.point(r,-.025,1.48),f.point(r,.85,1.48),.1,.1,wood);
  }
}

function chalet(site,h,index) {
  const {b,trim,roof}=site,[,,,w,d,kind,y]=h;
  const ring=corners(h),walls=ring.map((a,i)=>wallFrame(a,ring[(i+1)%4],y));
  const main=kind==='main', shed=kind==='shed', frame=['frame','white','hotel','hostel'].includes(kind);
  const floors=['shed','cafe','rescue','office','hut','service'].includes(kind)?1:2;
  const height=shed?2.69:main?6.35:floors===1?3.33:6.18;
  const paint=frame?white:kind==='brick'?C('#af644d'):kind==='stone'?C('#ac9b7f'):index%2?wood:log;
  const roofPaint=main||index%3===0?red:index%3===1?C('#5c504c'):C('#694338');
  const f=walls[0];
  block(b,f,0,w,-.46,.58,-d,0,stone);
  block(b,f,0,w,.57,height,-d,0,paint);
  const rise=main?.87:shed?.93:Math.min(5.6,d*(frame?.41:.32));
  roofGable(site,walls[1],d,w,height,rise,roofPaint,frame?white:paint,!main);
  for(const [side,g] of walls.entries()){
    const L=g.length;
    if(main||kind==='hotel')plane(b,g,0,L,.14,3.18,.021,stone);
    if(shed&&side!==0)continue;
    if(floors>1)block(trim,g,0,L,3.02,3.21,.024,.123,oak);
    if(!frame&&kind!=='brick'&&!shed)for(let i=0;i<height/.265-3;i++){
      const yy=.61+i*.265;
      if(yy<(main?3.2:.6))continue;
      plane(trim,g,.02,L-.02,yy,yy+.029,.038,oak);
    }
    const count=2*Math.max(0,Math.round((L/3.23-1)*.5))+1;
    for(let i=0;i<count;i++){
      const left=i*L/count,u=left+L/(2*count);
      if(frame||main||!i){
        block(trim,g,left-.071,left+.071,.34,height,.015,.108,oak);
        if(frame&&(i===0||i===count-1)&&L>10)for(const y0 of [.68,3.39]){
          const a=g.point(left+.06,y0,.09),r=g.point(left+L/count-.06,y0+2.4,.09);
          beam(trim,a,r,.13,.11,wood);
        }
      }
      const middle=side===0&&i===(count-1)/2;
      if(shed)continue;
      for(let floor=0;floor<floors;floor++){
        if(!floor&&middle)continue;
        if(main&&side===0&&Math.abs(u-L*.5)<(floor?11.95:9.7))continue;
        const wd=Math.min(L/count*.67,main?2.4:1.53),e=.97+floor*2.96;
        lights(trim,g,u,e,wd,main?1.87:1.44,.132,i+floor+index,frame?oak:white,white);
        if(frame)block(trim,g,u-wd*.56,u+wd*.56,e+1.46,e+1.56,.14,.26,wood);
      }
    }
    block(trim,g,L-.1,L+.065,.34,height,.022,.11,oak);
  }
  if(main)mainLodge(site,f,d);
  else if(!shed){
    const r=Math.min(w*.27,4);
    block(b,f,r-.28,r+.28,height+.2,height+rise+1.05,-d*.53,-d*.48,flashing);
    block(b,f,r-.37,r+.37,height+rise+1.04,height+rise+1.16,-d*.54-.09,-d*.47+.09,dark);
  }
  entrance(site,f,kind);
}

export function lodgeSites(plan,collision) {
  for(const h of plan.houses){
    const ring=corners(h),f=wallFrame(ring[0],ring[1],h[6]);
    collision.insert([ring]);
    const main=h[5]==='main',u=f.length/2,w=(main?1.8:.785)+.42;
    collision.flight(f,u-w,u+w,main?1.42:.94,.31,.30,.15,2);
  }
}
export function lodges(site,plan) {
  plan.houses.forEach((h,i)=>chalet(site,h,i));
}
