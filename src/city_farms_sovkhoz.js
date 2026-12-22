import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {wire} from './plant_power.js';
import {solid,light,plaque,paint,tone,mix,entry,metal,trim} from './newtown_forms.js';
import {point,rectangle,rel,bay,stack,ribs,at} from './fox_base_forms.js';
import {roof,datum,boards,woodenGate,strip,drive,parked,postFoot,verge} from './city_farms_forms.js';

const charcoal=paint('#625d56'),tin='#acb2b3',wood='#786654',terracotta='#b16447';
function shopLight(c,f,u,k){
  const t=2.58;
  light(c,f,u,.92,1.28,1.64,2,k,paint('#c8c3b5'));
  block(c.b,f,u-1.08,u+1.08,t,t+.155,-.015,.151,trim);
  for(const sign of [-1,1]){
    const a=u+.712*sign;
    plane(c.b,f,a-.068,a+.068,.88,t,.048,trim);
    c.detail(g=>{
      for(let j=0;j<10;j++)
        plane(g,f,a-.108+sign*.044,a+.108+sign*.044,.886+j*.167,.972+j*.167,.056,trim);
    });
  }
  plane(c.b,f,u-.55,u+.55,1.02,2.46,.104,paint(k===1?'#aea18a':'#c3bcab'));
  c.detail(g=>{
    for(let i=-2;i<=2;i++)plane(g,f,u+i*.204-.011,u+i*.204+.011,1,2.46,.119,charcoal);
    for(const s of [-1,1])beam(g,f.point(u-.51,1.75+s*.67,.13),f.point(u+.51,1.75-s*.67,.13),.026,.023,charcoal);
  });
}

function porchedEntry(c,f,u){
  const p=f.point,green=paint('#296342'),leaf=paint('#548054');
  const low=rel(c,f,u,1.25)+.197;
  entry(c,f,u,low,1.03,2.14,'#e2dabc',0,false,true);
  const a=u-1.55,b=u+1.44,h=2.67;
  c.b.quad(p(a,h,1.84),p(b,h,1.84),p(b,3.01,0),p(a,3.01,0),leaf);
  block(c.b,f,a-.042,b+.042,h-.093,h+.036,1.795,1.92,green);
  for(const x of [a+.08,b-.08]){
    block(c.b,f,x-.052,x+.052,rel(c,f,x,1.72)+.022,h,1.66,1.778,green);
    c.collision.insert([rectangle(f,x-.052,x+.052,1.66,1.778)]);
    for(const y of [.31,.83,1.06])block(c.b,f,x-.049,x+.049,low+y-.04,low+y+.04,.091,1.708,green);
    block(c.b,f,x-.046,x+.046,h-.056,3.02,-.035,.079,green);
    beam(c.b,p(x,h-.045,1.82),p(x,2.99,.025),.108,.123,green);
  }
  block(c.b,f,a+.07,a+1.01,low,low+1.04,1.65,1.77,paint('#37503f'));
  block(c.b,f,a+.96,a+1.045,low,2.71,1.64,1.76,green);
  c.collision.insert([rectangle(f,a+.07,a+1.045,1.65,1.77)]);
  c.detail(g=>{
    for(let x=a+.024;x<b;x+=.16)beam(g,p(x,h+.011,1.838),p(x,3.018,0),.025,.042,green);
  });
}

function planters(c,f){
  const colors=['#a3392d','#d5ad61','#888583','#534840','#cb6230'];
  for(let i=0;i<6;i++){
    const u=6.14+i*1.78,z=1.09+.18*Math.sin(i),p=f.point,low=rel(c,f,u,z)+.109;
    pipe(c.b,[p(u,low,z),p(u,low+.211,z)],.285,paint(colors[i%5]),9,true);
    c.detail(g=>{
      for(let s=0;s<5;s++){
        const t=p(u+.153*Math.cos(s*4),low+.36+.112*Math.sin(2*s+i),z+.163*Math.sin(s*4));
        beam(g,p(u,low+.199,z),t,.108,.091,paint('#638048'));
        beam(g,t,[t[0],t[1]+.072,t[2]],.103,.116,paint(s%2===0?'#e8a736':'#b94738'));
      }
    });
  }
}

export function villageShop(c,r){
  const Y=datum(c,r),h=3.22;
  const [north,front,south,back]=solid(c,r,Y,h,terracotta,'brick',.116,'#835f4e');
  // The present satellite views show light roofing. The brickwork, stepped
  // white trim, green lean-to and the letters follow the 2013 street view.
  roof(c,[r[1],r[2],r[3],r[0]],Y,h,2.38,'#c0b6a2','#675947',
    {planks:true,pitch:.58,patches:[[1,0,1,0,1,'#8b9ca6']]});
  for(const [i,u] of [3.52,8.28,12.95].entries())shopLight(c,front,u,i);
  for(const u of [2.26,5.14])shopLight(c,south,u,3);
  for(const u of [2.13,5.82])light(c,north,u,.95,1.16,1.57,2,u,trim);
  entry(c,south,8.75,.18,.99,2.03,'#b5aa93',0,false);
  for(const u of [4.24,12.6,17.45])light(c,back,u,1.29,1.45,1.12,2,u);
  porchedEntry(c,front,17.47);
  plaque(c,front,10.68,2.82,.185,'ПРОДУКТЫ',3.54,.676,'#ece3d5','#801f23');
  plane(c.b,front,9.64,11.82,1.924,2.026,.036,paint('#dac9b4'));
  const p=front.point;
  pipe(c.b,[p(6.92,3.89,-1.85),p(6.92,5.27,-1.85)],.068,paint('#bfbab0'),7,true);
  c.detail(g=>{
    beam(g,p(17.06,5.52,-5.55),p(17.06,7.43,-5.55),.049,.046,metal);
    for(const y of [7.06,7.39])beam(g,p(16.38,y,-5.55),p(17.67,y,-5.55),.033,.032,metal);
  });
  strip(c,rectangle(front,-.94,20.28,-.02,12.6),'#aca18d',.079);
  strip(c,[point(front,6.9,.1),point(front,20.2,.1),point(front,20.43,14.9),point(front,7.9,14.6)],'#979189',.102);
  strip(c,rectangle(south,-11.85,20.06,.13,3.43),'#afa593',.091);
  planters(c,front);
  const [x,z]=point(front,2.37,5.67);
  parked(c,x,z,109,'vaz2109','#d4c8ac',.081);
}

export function woodStore(c,r){
  const Y=datum(c,r),h=4.07;
  const fs=solid(c,r,Y,h,wood,'plaster',.29,'#7c7468');
  roof(c,[r[1],r[2],r[3],r[0]],Y,h,2.37,'#984e37',wood,
    {planks:true,pitch:.82,patches:[[0,.24,.36,.7,.82,'#b88468'],[0,.31,.37,.5,.54,'#c6ae98']]});
  for(const f of fs)boards(c,f,.22,h,wood);
  woodenGate(c,fs[1],9.55,3.53,3.25,'#716151');
  woodenGate(c,fs[1],21.85,3.57,3.25,'#706052');
  for(const u of [.25,16.67,30.44])block(c.b,fs[1],u-.056,u+.056,.21,h,.012,.107,charcoal);
  const yard=fs[1];
  strip(c,rectangle(yard,-2.78,35,.15,14.36),'#a99a81',.095);
  drive(c,[[-2382,2624],[-2370,2605],[-2368,2590]],4.78,'#b5a68e',.111);
  stack(c,yard,26.72,4.25,5.69,6);
  stack(c,yard,26.48,6.41,5.41,5);
  stack(c,yard,4.19,3.69,4.34,4,false);
  // The pair of leaning timber poles in front of the closed gable.
  const foot=[-2407.6,2631.1],tip=at(c,foot,7.58);
  postFoot(c,foot);
  postFoot(c,[-2404.88,2632.4]);
  verge(c,fs[2],.34,fs[2].length+.37,.22,9.7,266);
  beam(c.b,at(c,foot,-.09),tip,.18,.18,paint('#6a5341'));
  beam(c.b,at(c,[-2404.88,2632.4],-.09),[tip[0],tip[1]-.61,tip[2]],.17,.17,paint('#796451'));
  beam(c.b,[tip[0]-.91,tip[1]-.34,tip[2]-.29],[tip[0]+.91,tip[1]-.34,tip[2]+.29],.09,.096,metal);
  for(const t of [-.72,.72]){
    const end=fs[2].point(fs[2].length*.5+t*.41,h+1.57,.13);
    wire(c.b,[tip[0]+t,tip[1]-.29,tip[2]+t*.32],end,.46,.028);
    beam(c.b,fs[2].point(fs[2].length*.5+t*.41,h+1.52,-.016),end,.102,.113,metal);
  }
}

function cladding(c,pts){
  const col=paint('#a7aba5');
  for(let i=1;i<pts.length;i++){
    const f=wallFrame(pts[i-1],pts[i],0),n=Math.ceil(f.length/3.51);
    c.collision.insert([rectangle(f,0,f.length,-.06,.06)]);
    for(let j=0;j<n;j++){
      const a=j*f.length/n,b=(j+1)*f.length/n,y=rel(c,f,(a+b)/2);
      block(c.b,f,a,b,y-.156,y+1.91,-.045,.046,col);
      c.detail(g=>{
        for(let x=a+.024;x<b-.026;x+=.19)plane(g,f,x,x+.041,y-.05,y+1.92,.055,tone(col,.73));
      });
    }
  }
}

export function workshop(c,r){
  // Timber store and metal-clad workshop share the former yard off Lesnaya.
  const main=[r[0],r[2],r[3],r[4]],Y=datum(c,r),eave=3.92,cream='#d6c8a3';
  const [north,east,south,west]=solid(c,main,Y,eave,cream,'plaster',.19);
  const spine=mix(r[0],r[2],.498),rear=mix(r[4],r[3],.498);
  const p=(v,t,h)=>v.point(t*v.length,h),B=c.b;
  // The eastern pitch rises behind a low return. A tall one-sided ridge
  // lights the hall. The old western aisle is finished in darker sheets.
  for(const f of [north,south]){
    const raised=f===north ? .498 : .502;
    const low=f===north?0:1,high=1-low;
    B.face(p(f,low,eave-.02),p(f,raised,eave-.02),p(f,raised,6.43),paint(cream));
    B.face(p(f,raised,eave-.02),p(f,high,eave-.02),p(f,raised,5.32),paint(cream));
  }
  const xyz=(v,h)=>[v[0],Y+h,v[1]];
  for(const [left,right,a,b,h,col]of [[r[0],r[4],spine,rear,6.43,'#817874'],[r[2],r[3],spine,rear,5.32,tin]]){
    const low=(t)=>xyz(mix(left,right,t),eave),high=(t)=>xyz(mix(a,b,t),h);
    B.quad(low(-.012),low(1.012),high(1.012),high(-.012),paint(col));
    beam(B,low(-.012),low(1.012),.21,.12,paint('#8a8981'));
    c.detail(g=>{
      for(let t=.012;t<1;t+=.044)beam(g,low(t),high(t),.037,.055,tone(col,.73));
    });
  }
  B.quad(xyz(spine,5.29),xyz(rear,5.29),xyz(rear,6.43),xyz(spine,6.43),paint('#9ea6ad'));
  beam(B,xyz(spine,6.43),xyz(rear,6.43),.39,.17,paint(tin));
  for(const u of [7.08,10.16,13.37,17.12,21.17])light(c,east,u,1.55,1.1,1.47,2,u,charcoal);
  bay(c,east,2.94,3.52,3.18,'#cbbd9e');
  bay(c,north,2.58,3.69,2.99,tin);
  plane(B,north,4.57,12.92,.31,3.56,.024,paint('#a05843'));
  light(c,north,8.27,1.38,3.7,1.37,4,1,trim,.04);
  for(const f of [north,south,east])ribs(c,f,eave,cream,0,.21,.225);
  for(const u of [8.23,15.65])bay(c,south,u,4.22,3.26,'#8a9190');
  for(let i=0;i<7;i++)plane(B,west,i*3.3+.47,i*3.3+2.64,1.3,3.16,.031,paint('#baaf97'));
  for(const u of [5.25,9.35,13.66,16.22])pipe(B,[west.point(u,4.19,-4.07),west.point(u,6.36,-4.07)],.142,charcoal,8,true);
  cladding(c,[[-2558.5,2583.1],[-2536.8,2590.7],[-2537.23,2594.2],[-2540.88,2595.64]]);
  cladding(c,[[-2543.65,2601.9],[-2539.2,2603.06],[-2548.8,2628.1],[-2549.8,2630.9],[-2559.8,2625]]);
  strip(c,rectangle(east,.54,5.36,.034,9.22),'#bbb29e',.106);
  strip(c,rectangle(south,-3.22,south.length,.048,5.77),'#aaa087',.092);
  strip(c,rectangle(north,.14,9.23,-.09,5.78),'#a79e88',.083);
}

export function clearedPlot(c,r){
  // The 2013 plank barn is absent on all three overhead layers. Keep the
  // visible rubble strip low, including at the bend of Lesnaya Street.
  const f=wallFrame(r[1],r[2],0);
  const q=[mix(r[0],r[3],.038),mix(r[1],r[2],.038),mix(r[2],r[1],.164),mix(r[3],r[0],.164)];
  strip(c,q,'#92856d',.049,3.62);
  verge(c,f,2.61,33.24,-2.13,-.43,151);
  c.detail(g=>{
    for(let i=0;i<87;i++){
      const u=3.64+29*(1+Math.sin(i*17.72))*.5,d=-6.67+5.22*Math.sin(i*3.4);
      const y=rel(c,f,u,d)+.024;
      block(g,f,u-.184,u+.191,y-.076,y+.11+.06*Math.sin(i*4.31),d-.19,d+.14,paint(i%4?'#a69b88':'#916c55'));
    }
  });
}
