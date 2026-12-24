// Вокзал Чусовская после ремонта. Галерея с площади и с первого пути
// https://yandex.ru/maps/org/zheleznodorozhny_vokzal/234287958620/gallery/
// Масштаб окон и козырька — по ширине входного объёма, выносы приблизительные.
import * as THREE from 'three';
import { wallFrame, block, plane, renderSign } from './architecture.js';
import { beam, pipe } from './plant.js';
import { brickUV } from './station_finish.js';
import { stationLetters } from './station_sign.js';
import { plan, entrance, frontDoor, rearDoor, frontStep, rearStep, rampLevel } from './station_plan.js';

const c=v=>new THREE.Color(v);
const clay=c('#bf6549'),brown=c('#86402d'),rust=c('#a55439'),red=c('#cc7554');
const stone=c('#dbd6c6'),ash=c('#a7a398'),granite=c('#b7aa99'),sand=c('#f1c450');
const black=c('#282729'),frame=c('#e7e7dd'),ivory=c('#f4f1e9'),metal=c('#89929a');
const slate=c('#5e686c'),dark=c('#373536'),roof=c('#32766d'),fascia=c('#bcc5bb');
const glass=[c('#455452'),c('#364749'),c('#445662'),c('#64767d'),c('#56676b')];
const world=(s,q,y)=>{const [x,z]=plan(s,q);return [x,entrance+y,z];};
const front=(s,q,k)=>wallFrame(plan(s,q),plan(s+k,q),entrance);
const rod=(b,a,k,r,tone,n=12)=>pipe(b,[a,k],r,tone,n,true);
const lin=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);

function brickFace(b,f,l,r,lo,hi,d,color){
  const p=f.point;
  b.brick.quad(p(l,lo,d),p(r,lo,d),p(r,hi,d),p(l,hi,d),color,brickUV(l,r,lo,hi));
}
function projection(b,f,l,r,lo,hi,d,depth,color,finish='brick'){
  const p=f.point,layer=b[finish];
  const panel=(l,r,d,k,a,t)=>layer.quad(p(l,lo,d),p(r,lo,k),p(r,hi,k),p(l,hi,d),color,
    finish==='brick'?brickUV(a,t,lo,hi):[[a/2,lo/2],[t/2,lo/2],[t/2,hi/2],[a/2,hi/2]]);
  panel(l,r,depth,depth,l,r);
  panel(l,l,d,depth,d,depth);panel(r,r,depth,d,depth,d);
  if(d>.12)panel(r,l,d,d,r,l);
  for(const h of [lo,hi])b.quad(p(l,h,d),p(r,h,d),p(r,h,depth),p(l,h,depth),color);
}

// Ограждение с двумя поясами и ромбами. Все точки задаются по уровню
// покрытия, в том числе на боковых сходах и наклонной части пандуса.
function fret(b,a,d,h=.96){
  const count=Math.ceil(Math.hypot(...a.map((v,i)=>v-d[i]))/1.65);
  const at=(t,y)=>{const p=lin(a,d,t/count);p[1]+=y*h;return p;};
  const bar=(l,u,r,v,w)=>beam(b,at(l,u),at(r,v),w,w,metal);
  for(const y of [.104,.246,.786,.928,1])bar(0,y,count,y,y===1?.052:.026);
  for(let i=0;i<=count;i++){
    bar(i,0,i,1.021,.052);
    if(i===count)continue;
    const m=3;
    for(let k=0;k<m;k++){
      const l=i+k/m,r=l+1/m,c=(l+r)/2;
      for(const y of [.246,.786]){
        bar(l,.512,c,y,.022);bar(c,y,r,.512,.022);
      }
    }
  }
}

function stairs(b,f,platform){
  const p=f.point,y=(platform?rearDoor:frontDoor)-entrance;
  const slab=(l,r,h,a,k,marked=false)=>{
    block(b,f,l,r,-1.24,h-.058,a,k,ash);
    block(b,f,l-.009,r+.009,h-.058,h,a,k+.017,stone);
    if(marked)block(b,f,l,r,h-.021,h+.003,k-.059,k+.019,sand);
  };
  if(platform){
    slab(-1.86,1.86,y,.016,1.554);
    for(const k of [-1,1]){
      for(let i=0;i<2;i++){
        const a=k*(1.86+i*.34),t=a+k*.34,h=y-(i+1)*rearStep;
        slab(Math.min(a,t),Math.max(a,t),h,.014,1.554);
      }
      for(const i of [0,2]){
        const x=k*(1.86+i*.34-.041),h=y-i*rearStep;
        block(b,f,x-.042,x+.042,h-.028,h+.004,.049,1.563,sand);
      }
      const pt=(u,h)=>p(u*k,h,1.52);
      beam(b,pt(1.33,y+.962),pt(1.728,y+.962),.05,.051,metal);
      for(const v of [.11,.95])beam(b,pt(1.699,y+v),pt(2.54,y-2.57*rearStep+v),.043,.047,metal);
      beam(b,pt(2.497,y-2.17*rearStep),pt(2.497,y-2.41*rearStep+.97),.05,.05,metal);
    }
    fret(b,p(-1.713,y,1.52),p(1.713,y,1.52));
  }else{
    slab(-5.48,5.48,y,.012,2.34,true);
    for(let i=1;i<=3;i++)slab(-5.48,5.48,y-i*frontStep,2.34+(i-1)*.34,2.34+i*.34,i===3);
    for(const k of [-1,1]){
      const a=p(k*5.39,y,2.32);
      fret(b,a,p(k*5.39,y-frontStep*3.52,3.37));
      if(k>0)fret(b,p(k*5.39,y,.277),a);
    }
    const end=rampLevel(-15.45)-entrance;
    for(const q of [.54,2.34]){
      const a=p(-5.48,y,q),d=p(-15.45,end,q);
      fret(b,a,d);
      b.quad(a,d,p(-15.45,-.51,q),p(-5.48,-.51,q),ash);
      beam(b,p(-5.48,y+.674,q),p(-15.45,end+.674,q),.042,.041,metal);
    }
    b.quad(p(-5.48,y,.54),p(-5.48,y,2.34),p(-15.45,end,2.34),p(-15.45,end,.54),granite);
  }
  block(b,f,-.94,.94,y,y+.015,.211,.887,dark);
  for(let i=0;i<8;i++)plane(b,f,-.931,.931,y+.001,y+.016,.21+i*.081,black);
}

// Главный витраж с двумя дверными полотнами и боковые окна высотой в этаж.
function door(b,f,y){
  const p=f.point;
  for(const x of [-3.074,0,3.074]){
    const w=x===0?1.348:.671,h=3.591;
    const bars=x===0?[-w,-.81,0,.81,w]:[-w,0,w];
    const cuts=x===0?[0,.65,2.186,2.901,h]:[.204,.877,1.55,2.226,2.897,h];
    plane(b,f,x-w-.081,x+w+.081,y+cuts[0]-.054,y+h+.096,.023,brown);
    for(let i=1;i<cuts.length;i++){
      for(let j=1;j<bars.length;j++){
        const tint=x===0&&i<=2?glass[j%2]:glass[(i+j+(x<0?1:0))%glass.length];
        plane(b,f,x+bars[j-1],x+bars[j],y+cuts[i-1],y+cuts[i],.047,tint);
      }
    }
    for(const u of bars){
      const a=x===0&&Math.abs(u)<1?.048:.031;
      block(b,f,x+u-a,x+u+a,y+cuts[0]-.034,y+h+.058,.034,.113,frame);
    }
    for(const dh of cuts)block(b,f,x-w,x+w,y+dh-.031,y+dh+.031,.036,.111,frame);
    if(x!==0)block(b,f,x-w-.071,x+w+.071,y+.105,y+.192,.01,.194,roof);
  }
  for(const k of [-1,1]){
    const x=k*.405;
    rod(b,p(x,y+1.35,.052),p(x,y+1.35,.069),.081,sand,16);
    block(b,f,x-.348,x+.348,y+.645,y+.738,.053,.115,ivory);
    const handle=t=>p(k*.121,t+y,.183);
    for(const h of [.886,1.268])rod(b,p(k*.121,h+y,.056),handle(h),.018,metal,6);
    rod(b,handle(.886),handle(1.268),.021,metal,8);
  }
  block(b,f,-1.69,-1.462,y+1.331,y+1.649,.08,.118,c('#b5322e'));
  block(b,f,-1.757,-1.439,y+.975,y+1.16,.08,.118,sand);
  plane(b,f,-1.67,-1.481,y+1.398,y+1.494,.126,ivory);
}

function fanlight(b,f,y,platform){
  const p=f.point,h=y+4.628;
  const curve=x=>h+1.577-.079*x*x;
  for(const [l,r,n] of [[-3.745,-2.428,2],[-1.386,1.386,4],[2.428,3.745,2]]){
    for(let j=0;j<n;j++){
      const a=l+(r-l)*j/n,d=a+(r-l)/n;
      b.quad(p(a,h,.036),p(d,h,.036),p(d,curve(d),.036),p(a,curve(a),.036),glass[j%3]);
      beam(b,p(a,curve(a),.086),p(d,curve(d),.086),.057,.068,frame);
    }
    for(let j=0;j<=n;j++){
      const x=l+(r-l)*j/n;
      block(b,f,x-.029,x+.029,h,curve(x)+.016,.031,.111,frame);
    }
    for(const dy of n===4?[0,.532,1.027]:[0,.491]){
      const w=Math.sqrt((1.577-dy)/.079);
      block(b,f,Math.max(-w,l),Math.min(w,r),h+dy-.03,h+dy+.03,.033,.109,frame);
    }
    block(b,f,l-.066,r+.066,h-.059,h-.013,.01,.171,roof);
  }
  const half=platform?2.793:1.945;
  for(const x of [-half*.84,half*.84]){
    block(b,f,x-.032,x+.032,h-.846,h-.777,0,.305,slate);
    block(b,f,x-.032,x+.032,h-.247,h-.181,0,.305,slate);
  }
  stationLetters(b,f,y+3.795,platform);
}

function dial(b,f,x,h,d,r){
  const p=f.point;
  rod(b,p(x,h,d-.155),p(x,h,d),r,black,28);
  const edge=i=>{
    const a=i*Math.PI/16,u=Math.cos(a),v=Math.sin(a);
    return [p(x+r*.937*u,h+r*.937*v,d+.006),[.5+u*.494,.5+v*.494]];
  };
  for(let j=0;j<32;j++){
    const [a,uv]=edge(j),[k,tex]=edge(j+1);
    b.clock.face(p(x,h,d+.006),a,k,ivory,[[.5,.5],uv,tex]);
  }
}

function platformClock(b,f){
  const x=4.821,h=4.648;
  const at=(d,y)=>f.point(x,h+y,d);
  block(b,f,x-.061,x+.061,h-.509,h+.664,.064,.145,black);
  beam(b,at(.143,.594),at(1.957,.594),.058,.062,black);
  beam(b,at(1.428,.362),at(1.428,.608),.06,.052,black);
  for(const pts of [
    [[.141,-.327],[.587,-.009],[.984,.543],[1.377,.631],[1.843,.706],[1.714,.594]],
    [[.146,.537],[.496,.391],[.593,.086],[.312,.388],[.253,.467]],
    [[.928,.511],[1.243,.526],[1.28,.422],[1.164,.452]],
    [[1.953,.595],[1.849,.398],[1.641,.49],[1.722,.554]],
    [[1.357,.667],[1.264,.806],[1.422,.938],[1.566,.792],[1.483,.676]]
  ])pipe(b,pts.map(v=>at(...v)),.015,black,5);
  for(const k of [-1,1]){
    const q=16.82+1.428;
    dial(b,wallFrame(plan(-x,q),plan(-x,q+k),entrance),0,h,.136,.406);
  }
}

function awning(b,g,f,y){
  const p=f.point;
  for(const k of [-1,1]){
    const x=k*4.204;
    projection(b,f,x-.302,x+.302,y,y+1.752,1.296,1.915,ivory,'marble');
    projection(b,f,x-.281,x+.281,y+1.752,5.192,1.32,1.888,red);
    block(b,f,x-.302,x+.302,y+1.711,y+1.773,1.296,1.915,stone);
    block(b,f,x-.074,x+.074,y+2.57,y+2.718,1.853,1.932,dark);
    for(const d of [-1,1])beam(b,p(x,y+2.647,1.922),p(x+d*.077,y+2.807,2.043),.028,.027,dark);
    block(b,f,k*4.073-.059,k*4.073+.059,y+.939,y+1.126,.036,.129,slate);
  }
  const arch=(i,t,d)=>{
    const x=-4.434+i*8.868/32;
    return p(x,7.067-1.875*(x/4.434)**2+t,d);
  };
  for(let j=0;j<32;j++){
    const ribbon=(h,a,k,d,col)=>b.quad(arch(j,h,a),arch(j+1,h,a),arch(j+1,k,d),arch(j,k,d),col);
    ribbon(0,.042,0,1.942,ivory);ribbon(.299,.015,.299,1.942,fascia);
    ribbon(0,1.942,.3,1.942,ivory);
    for(const k of [0,.298])beam(b,arch(j,k,1.945),arch(j+1,k,1.945),.046,.044,frame);
  }
  for(const k of [-1,1]){
    const a=k*4.434;
    block(b,f,a-.062,a+.062,5.17,5.494,.022,1.943,ivory);
    block(b,f,a-.061,a+.061,4.997,5.264,.022,1.334,frame);
  }
  // Доска памяти В. П. Астафьева слева от входа со стороны площади.
  block(b,f,4.819,5.55,2.366,2.934,.075,.169,black);
  block(b,f,4.731,5.192,2.139,2.436,.081,.19,slate);
  rod(b,p(5.378,2.726,.172),p(5.378,2.726,.2),.131,slate);
  for(let j=0;j<5;j++)plane(b,f,4.876,5.173,2.49+j*.084,2.503+j*.084,.177,metal);
  renderSign(g,f,4.969,2.213,.201,'В. П. АСТАФЬЕВ',.421,.084,'#454344','#ece3d8','street');
  block(b,f,-5.574,-5.254,1.785,2.073,.07,.134,c('#244270'));
  plane(b,f,-5.558,-5.269,1.794,1.826,.139,c('#d93927'));
  rod(b,p(-5.394,1.939,.135),p(-5.394,1.939,.15),.055,frame);
}

function tower(b){
  const size=2.336,q=8.76;
  const ring=(w,h)=>[[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>world(x,z+q,h));
  const corners=ring(size,0);
  for(let i=0;i<4;i++){
    const f=wallFrame([corners[i][0],corners[i][2]],[corners[(i+1)%4][0],corners[(i+1)%4][2]],entrance);
    brickFace(b,f,0,2*size,9.16,12.689,0,clay);
    for(const x of [0,2*size-.547])for(let j=0;j<5;j++)
      projection(b,f,x,x+.547,10.229+.48*j,10.679+.48*j,.003,.047,clay);
    block(b,f,-.106,2*size+.106,12.528,12.719,0,.121,brown);
    dial(b,f,size,11.678,.173,.359);
  }
  const rows=[[12.677,2.348],[12.75,2.716],[12.881,2.795],[13.091,2.53],
    [13.36,2.259],[13.86,2.002],[14.41,1.623],[14.883,1.125],[15.205,.608],[15.326,.062]];
  for(let j=1;j<rows.length;j++){
    const [y0,r0]=rows[j-1],[y1,r1]=rows[j],a=ring(r0,y0),d=ring(r1,y1);
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      if(j<3)b.quad(a[i],a[k],d[k],d[i],j===1?stone:ivory);
      else{
        const uv=(x,y)=>[x/3.27,.42*y];
        b.shingle.quad(a[i],a[k],d[k],d[i],slate,[uv(-r0,y0),uv(r0,y0),uv(r1,y1),uv(-r1,y1)]);
        beam(b,a[i],d[i],.041,.053,slate);
      }
    }
  }
  rod(b,world(0,q,15.296),world(0,q,15.356),.097,slate,8);
}

function roofHall(b){
  const crown=x=>1.26*Math.max(0,1-(x/3.914)**2);
  const span=[-6.091,-5.57,...Array.from({length:25},(_,i)=>(i-12)*3.914/12),5.57,6.091];
  const section=(s,q)=>{
    const t=Math.min(1,(6.091-Math.abs(s))/3.266,(q+.31)/6.121,(17.13-q)/6.121);
    return world(s,q,7.831+crown(s)*(1-.415*t)+2.089*t);
  };
  const slices=[-.31,0,1.936,3.873,6.434,11.086,13.32,15,16.82,17.13];
  for(let j=1;j<span.length;j++){
    const a=span[j-1],d=span[j];
    for(let k=1;k<slices.length;k++){
      const q=slices[k-1],z=slices[k];
      const uv=(s,t)=>[s/3.224,t/3.247];
      b.roof.quad(section(a,q),section(d,q),section(d,z),section(a,z),roof,
        [uv(a,q),uv(d,q),uv(d,z),uv(a,z)]);
    }
    for(const q of [-.31,17.13])beam(b,section(a,q),section(d,q),.113,.118,fascia);
  }
  for(const x of [-5.85,5.85]){
    const f=wallFrame(plan(x,x>0?0:16.82),plan(x,x>0?16.82:0),entrance);
    brickFace(b,f,0,16.82,-1.13,7.876,0,clay);
    for(const y of [7.319,7.519,7.681])block(b,f,-.179,16.993,y,y+.134,0,.182,brown);
    beam(b,world(x*1.039,-.32,7.808),world(x*1.039,17.14,7.808),.136,.142,roof);
    for(let i=0;i<=8;i++){
      const at=h=>world(x*.983,.13+i*2.057,8.067+h);
      beam(b,at(0),at(.662),.035,.036,slate);
      if(i>0)for(const h of [.327,.662])beam(b,at(h),world(x*.983,.13+(i-1)*2.057,8.067+h),.03,.03,slate);
    }
  }
  for(const platform of [false,true]){
    const f=front(0,platform?16.82:0,platform?-1:1),p=f.point;
    for(let j=1;j<span.length;j++){
      const a=span[j-1],d=span[j],h=7.832;
      if(!crown(a)&&!crown(d))continue;
      const pa=(x,y)=>p(x,y,.039),uv=(x,y)=>[x/4.16,y/2.464];
      b.brick.quad(pa(a,h-.331),pa(d,h-.331),pa(d,h+crown(d)),pa(a,h+crown(a)),clay,
        [uv(a,h-.331),uv(d,h-.331),uv(d,h+crown(d)),uv(a,h+crown(a))]);
      for(const y of [h-.34,h-.166])beam(b,p(a,y+crown(a),.089),p(d,y+crown(d),.089),.064,.048,rust);
    }
  }
  tower(b);
}

export function mainHall(b,g){
  for(const platform of [false,true]){
    const f=front(0,platform?16.82:0,platform?-1:1),p=f.point;
    const y=(platform?rearDoor:frontDoor)-entrance;
    brickFace(b,f,-5.85,5.85,-1.24,7.826,0,clay);
    block(b,f,-5.852,5.852,-1.24,y-.013,-.072,.084,ash);
    for(const k of [-1,1]){
      for(const [l,r]of [[1.457,2.323],[3.809,5.85]]){
        for(let i=0;i<10;i++){
          const h=y+.119+i*.463;
          projection(b,f,k*l,k*r,h,h+.427,.002,.071,i%3?clay:red);
          plane(b,f,k*l,k*r,h-.031,h,.012,brown);
        }
      }
      for(const [h,w,d]of [[7.086,1.875,.122],[7.292,1.921,.15],[7.642,2.018,.275]])
        projection(b,f,k*(5.85-w),k*5.881,h,h+.175,.002,d,rust);
      for(let j=0;j<8;j++){
        const a=k*(4.008+j*.249);
        block(b,f,a-.067,a+.067,6.969,7.149,.058,.137,brown);
        block(b,f,a-.064,a+.064,7.458,7.661,.068,.176,rust);
      }
      const a=k*5.737;
      rod(b,p(a,y-.327,.117),p(a,7.613,.117),.073,roof,8);
      for(let h=1.412;h<7.667;h+=1.234)rod(b,p(a,h,.117),p(a,h+.044,.117),.086,slate,8);
    }
    door(b,f,y);
    fanlight(b,f,y,platform);
    stairs(b,f,platform);
    if(platform)platformClock(b,f);
    else awning(b,g,f,y);
  }
  roofHall(b);
}
