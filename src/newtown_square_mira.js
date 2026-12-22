// Мира, лестница в Сквер Памяти. Съёмка 15.08.2025 у съезда,
// 57.805783, 58.271700, курс 107°. Ось уточнена по аллее и карману.
// Высота откоса и ширина марша оценены по ступеням и пролётам перил.
import { wallFrame, block } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { paint, xz, clamp } from './newtown_forms.js';

const origin=[-118,2291.6], a=Math.atan2(.23934,.97093), dx=Math.cos(a), dz=Math.sin(a);
const base=61.72, rise=.154, n=20, tread=.44, landing=2.18, start=.44;
const run=n*tread, top=base+n*rise;
const spot=(u,v)=>[origin[0]+dx*u+dz*v,origin[1]-dz*u+dx*v];
const yAt=v=>base+clamp((v-start)/tread,0,n)*rise;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

// Keep the entire carriageway and the lay-by at the existing level.
// The uphill path and the two monuments stay on a single landing, which
// feathers out into the woodland behind them. The street lies at v=-5.9.
export const squareGrades=[{
  bounds:[-179,2277,-55,2357],spacing:1,
  gradeGround(x,z,y){
    const u=(x-origin[0])*dx-(z-origin[1])*dz,v=(x-origin[0])*dz+(z-origin[1])*dx;
    // The western walk is set further up the bank than the foot of
    // the flight. Keep a level shelf for its full width at the bend.
    const offset=u<0?smooth((-u-2.31)/2.17):smooth((u-4)/3);
    const t=v-1.9*offset;
    if(t<=.42||v>=48||u<=-59||u>=49)return;
    const weight=smooth((u+59)/37)*smooth((49-u)/28)*smooth((48-v)/24);
    const ramp=clamp((t-.76)/(run+.03-1.7*offset),0,1);
    const level=base-.055+(n*rise-.055)*ramp;
    return {weight,distance:0,y:y+(level-y)*weight};
  }
}];

function flagpole(c,x,z) {
  const y=c.at(x,z), gray=paint('#a7b0b1');
  shell(c.b,x,z,y-.07,y+.32,.46,.36,paint('#74716c'),10);
  disc(c.b,x,z,y+.32,.36,gray,10);
  shell(c.b,x,z,y+.31,y+12.94,.091,.038,gray,10);
  shell(c.b,x,z,y+12.94,y+13.04,.067,.055,paint('#c6af67'),8);
  const colors=['#bb3c40','#3968a9','#f9f9f1'].map(paint);
  const pt=(u,k)=>[x-u*.27,y+11.07+.52*k-.18*u+.046*Math.sin(7*u+k*.19),z+Math.sin(u*1.42)*.19+u*.056];
  for(let j=0;j<8;j++)for(let k=0;k<3;k++)c.b.quad(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),colors[k]);
}

function globes(c,u,v){
  const [x,z]=spot(u,v),y=c.at(x,z);
  const steel=paint('#443f3b'),glow=paint('#ede4be');
  shell(c.b,x,z,y-.13,y+.49,.099,.078,steel,8);
  shell(c.b,x,z,y+.46,y+3.47,.056,.034,steel,8);
  shell(c.b,x,z,y+3.43,y+3.55,.07,.13,steel,8);
  for(let i=0;i<5;i++){
    const r=k=>.203*Math.sin(Math.PI*k/5), h=k=>y+3.71-.203*Math.cos(Math.PI*k/5);
    shell(c.b,x,z,h(i),h(i+1),r(i),r(i+1),glow,9);
  }
}

function planting(c,s) {
  const tones=['#476334','#586e36','#7d8a45','#458043'].map(paint);
  const flowers=['#e89aae','#cb5060','#ece5ce','#ba4c76'].map(paint);
  c.detail(b=>{
    for(let j=s<0?1:0;j<22;j++) {
      const v=.60+j*.399,[x,z]=spot(s*(2.78+.042*Math.cos(j*7.16)),v);
      const ground=c.at(x,z);
      shell(b,x,z,ground-.08,ground+.19,.165,.216,tones[(j+1)%4],6);
      shell(b,x,z,ground+.19,ground+.27,.216,0,tones[j%4],6);
      for(let m=0;m<6;m++){
        const angle=2.4*(m+j*5),r=.149*(m%3+1)/3;
        const px=x+Math.cos(angle)*r,pz=z+Math.sin(angle)*r;
        const y=ground+.28+.04*Math.cos(j+3*m);
        shell(b,px,pz,y-.064,y,.056,0,flowers[(j+2*m)%4],5);
      }
    }
  });
}

export function miraStair(cellAt) {
  const c=cellAt(...origin),{b,at}=c;
  const yStep=i=>base+i*rise;
  const p=(u,v,y)=>{const [x,z]=spot(u,v);return [x,y,z];};
  const f=wallFrame(spot(-1,start+run+landing),spot(1,start+run+landing),0);
  // First 2.18 m is the level terrace, measured downhill from the alley.
  c.collision.flight?.(f,-1.20,3.20,landing+tread,tread,top,rise,n);
  const concrete=['#aaa59a','#b2ab9e','#b5afa4','#a7a39e'].map(paint);
  const edge=paint('#dedbd0'),green=paint('#307862');
  block(b,f,-1.25,3.25,top-.54,top,0,landing,concrete[2]);
  for(let i=0;i<n;i++){
    const d=landing+i*tread,h=yStep(n-i);
    block(b,f,-1.25,3.25,h-.60,h,d,d+tread,concrete[(i*7)%4]);
    const lip=d+tread+.012;
    block(b,f,-1.035,3.035,h-.036,h+.005,lip-.061,lip,edge);
  }
  // Taper to the existing footway. No curb or rail continues across it.
  const foot=(u,v,h=.064)=>{const [x,z]=spot(u,v);return [x,at(x,z)+h,z];};
  const row=[foot(-2.18,-1.54),p(-2.18,start,base+.018)];
  b.quad(row[0],foot(2.18,-1.54),p(2.18,start,base+.018),row[1],concrete[1]);
  // Match the two edge points and lowered lip on the walk ending at
  // (-122.318,2293.964), 1.96 m wide, in newtown_streets.json.
  const approach=[
    [foot(-4.7583,.2818,.078),foot(-4.7583,2.2418,.078)],
    [foot(-4.23,-.21),foot(-3.79,1.554)],
    [foot(-3.824,-.942),foot(-3.217,.851)],
    [foot(-3.211,-1.398),foot(-2.75,.52)],row];
  const below=([x,y,z])=>[x,y-.25,z];
  const near=foot(2.18,-1.54),far=p(2.18,start,base+.018);
  for(const [l,r]of [[row[0],near],[near,far]])b.quad(l,r,below(r),below(l),paint('#827f73'));
  for(let i=1;i<approach.length;i++){
    const [a,b0]=approach[i-1],[d,e]=approach[i];
    b.quad(a,d,e,b0,paint('#aba99f'));
    for(const [l,r]of [[a,d],[b0,e]])b.quad(l,r,below(r),below(l),paint('#827f73'));
  }
  for(const s of [-1,1]){
    const u=2.187*s;
    const side=(v,h)=>p(u,v,yAt(v)+h);
    const v0=start,v1=start+run,v2=v1+landing-.50;
    for(const [a,e]of [[v0,v1],[v1,v2]]){
      beam(b,side(a,-.069),side(e,-.069),.223,.65,edge);
      beam(b,side(a,.263),side(e,.263),.249,.071,edge);
      for(const h of [1.057,.835])beam(b,side(a,h),side(e,h),.054,.050,green);
    }
    for(let i=0;i<=6;i++){
      const v=i<6?v0+run*i/5:v2;
      beam(b,side(v,.28),side(v,1.07),.053,.055,green);
    }
    c.collision.insert([[spot(u-.10,v0),spot(u+.10,v0),spot(u+.10,v2),spot(u-.10,v2)]]);
    planting(c,s);
  }
  for(const [u,v] of [[-3.12,11.36],[3.01,11.21],[-19.9,11.1],[20.4,10.2],[2.5,18.2]])globes(c,u,v);
  flagpole(c,...spot(6.52,13.88));
}
