// «Планета детства» в Чусовом. Входы по карте доступности края,
// узлы 24788, 24257, 24571, 24259. С юга от 78А видна площадка
// со спортивными снарядами (панорама Лысьвенской, май 2019 г.).
import { Color } from 'three';
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { frame } from './lyamino.js';

const tone=hex=>new Color(hex);
const white=tone('#efeadc'), cream=tone('#e4d6b4'), zinc=tone('#a8aaa1');
const steel=tone('#5a5b54'), black=tone('#363837'), wood=tone('#9e7049');
const red=tone('#b74a3a'), gold=tone('#deaa3d'), blue=tone('#437fa7');
const leaf=tone('#629249'), mint=tone('#65a899'), green=tone('#3d806c');
const xz=([x,,z])=>[x,z];
const rod=(b,a,d,size,c)=>beam(b,a,d,size,size,c);

function plaque(b,f,u,y,d,w,h,fill,lines,ink=white) {
  block(b,f,u-w/2,u+w/2,y-h/2,y+h/2,d-.018,d,cream);
  plane(b,f,u-w*.485,u+w*.485,y-h*.45,y+h*.45,d+.004,fill);
  const line=h*.78/lines.length;
  lines.forEach((s,i)=>{
    const unit=Math.min(line*.74/7,w*.92/(s.length*6));
    wallText(b,(x,z)=>f.point(u-x,y+.39*h-line*(i+.5)-3.5*unit+z,d+.009),s,unit,ink);
  });
}

function circle(b,p,r,fill,n=10) {
  const q=i=>p(r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n));
  for(let i=0;i<n;i++)b.face(p(0,0),q(i),q(i+1),fill);
}

// Силуэт кораблика над окнами, с двумя цветными парусами и волнами.
function boat(b,f,u,y,size,d) {
  const p=(x,z,h=0)=>f.point(u-x*size,y+z*size,d+h);
  b.quad(p(-.47,-.07),p(.48,-.07),p(.31,-.29),p(-.33,-.29),gold);
  b.face(p(.05,.47),p(.05,.005),p(-.43,.31),red);
  b.face(p(.13,.35),p(.13,.005),p(.40,.005),blue);
  b.face(p(.05,.52),p(-.18,.60),p(.05,.68),gold);
  for(let i=0;i<3;i++) {
    const x=-.48+i*.32;
    b.face(p(x,-.45),p(x+.16,-.32),p(x+.32,-.45),blue);
    b.quad(p(x,-.45),p(x,-.55),p(x+.32,-.55),p(x+.32,-.45),blue);
  }
}

function pot(b,point,r,fill) {
  const [x,y,z]=point;
  shell(b,x,z,y,y+r*1.25,.69*r,.93*r,fill,9);
  shell(b,x,z,y+r*1.13,y+r*1.37,r,r,fill,9);
  disc(b,x,z,y+r*1.38,r*.94,leaf,9);
  const flowers=[red,white,gold];
  for(let i=0;i<6;i++) {
    const u=x+r*.68*Math.sin(i*1.047),v=z+r*.68*Math.cos(i*1.047);
    const h=y+r*(i%2===0?1.87:1.69);
    shell(b,u,v,y+r*1.31,h,r*.39,r*.18,leaf,5);
    disc(b,u,v,h,r*.23,flowers[i%3],6);
  }
}

function portal({fixed,detail,models,site,at},[index,id,style,main]) {
  const {walls,base}=models[index];
  const door=site.buildings[index].entries[id],f=walls[door.edge],u=f.length*door.at;
  const y=at(...xz(f.point(u,0,.35)))-base+(door.steps?door.steps*.16:door.threshold);
  const p=(x,h,q)=>f.point(u+x,y+h,q);
  const w=door.width*.5, h=door.height, depth=door.porch.depth;
  const shade={lilac:'#ac99bd',mint:'#76a593',rainbow:'#5c9d8f',group:'#81675d',back:'#817867'};
  const rim=style==='plaque'?white:tone(shade[style]);
  const twins=style==='rainbow'||style==='mint';
  const head=h+(style==='plaque' ? .76 : twins ? .46 : .30);
  const extent=style==='rainbow'?1.55:style==='mint'?1.31:style==='lilac'?1.19:1.14;
  const canopy=depth+(style==='group'?1.09:.18);
  // Невысокая площадка перед дверью. Стык с асфальтом без второй лестницы.
  block(fixed,f,u-w-.15,u+w+.15,y-.012,y+.026,.01,.206,zinc);
  if(style==='plaque'){
    // Короткое крыло с белым тамбуром под свесом крыши перехода.
    for(const a of [-1,1]) {
      const x=u+a*1.33;
      block(fixed,f,x-.19,x+.19,y-.25,y+head+.024,-.015,.32,white);
      block(fixed,f,x-.193,x+.193,y-.08,y+.14,.05,.335,zinc);
    }
    block(fixed,f,u-1.58,u+1.58,y+head-.047,y+head+.081,.006,.41,white);
    block(fixed,f,u-1.63,u+1.63,y+head+.08,y+head+.14,-.085,.47,steel);
  }else{
    // У 8Б боковые стойки, у 12Б одна V-образная опора по центру.
    const trim=style==='rainbow'?mint:style==='mint'?tone('#587767'):steel;
    const front=head-.125;
    const Q=(i,j,k)=>p(i,head-.125*j/canopy+k,j);
    const coat=style==='rainbow'?tone('#73857c'):tone('#68655d');
    fixed.quad(Q(-extent,0,.061),Q(extent,0,.061),Q(extent,canopy,.061),Q(-extent,canopy,.061),coat);
    fixed.quad(Q(-extent,0,0),Q(extent,0,0),Q(extent,canopy,0),Q(-extent,canopy,0),style==='rainbow'?tone('#b08370'):rim);
    beam(fixed,p(-extent-.035,front+.018,canopy),p(extent+.035,front+.018,canopy),.076,.116,trim);
    for(const a of [-1,1]){
      const x=a*(extent-.166);
      beam(fixed,Q(a*extent,.018,.02),Q(a*extent,canopy,.02),.069,.099,trim);
      beam(fixed,Q(x,.074,-.051),Q(x,canopy-.101,-.051),.056,.095,rim);
      if(style==='group'||style==='back'){
        rod(fixed,p(x,head-.57,.078),Q(x,canopy*.52,-.089),.058,rim);
        if(style==='group'){
          const foot=p(x,0,canopy-.22);
          foot[1]=at(...xz(foot))-.08;
          rod(fixed,Q(x,canopy-.22,-.078),foot,.074,rim);
        }
      }else if(style==='rainbow'){
        const foot=p(a*.055,0,depth-.101);
        rod(fixed,foot,Q(a*1.24,canopy-.146,.009),.049,a>0?mint:tone('#869cbd'));
      }else{
        const foot=p(a*(extent-.3),.006,depth-.097);
        rod(fixed,foot,Q(x,canopy-.18,-.061),.067,rim);
        if(style==='lilac')rod(fixed,foot,Q(x,.63,-.06),.052,rim);
      }
    }
  }
  detail.add(p(0,1,0),b=>{
    if(twins){
      plane(b,f,u-.018,u+.018,y,y+h,.081,steel);
      for(const a of [-1,1]){
        const dx=a*.111;
        rod(b,p(dx,.87,.134),p(dx,1.11,.134),.027,cream);
        for(const z of [.872,1.1])rod(b,p(dx,z,.081),p(dx,z,.134),.021,cream);
      }
    }else{
      const dx=w-.157;
      block(b,f,u+dx-.033,u+dx+.033,y+.835,y+.989,.079,.124,steel);
      rod(b,p(dx-.095,.93,.138),p(dx+.03,.93,.138),.029,zinc);
      rod(b,p(dx,.93,.079),p(dx,.93,.138),.029,zinc);
    }
    if(style==='mint'){
      block(b,f,u-w-.10,u+w+.10,y+h,y+h+.26,.015,.087,white);
      plane(b,f,u-w,u+w,y+h+.05,y+h+.19,.093,tone('#759797'));
    }
    if(style==='rainbow'){
      const casing=tone('#a2bdae');
      block(b,f,u-w-.177,u+w+.177,y+h+.04,y+head-.014,.018,.136,casing);
      for(let dx=-w-.106;dx<=w+.112;dx+=.11)
        plane(b,f,u+dx-.005,u+dx+.005,y+h+.042,y+head-.018,.142,green);
      for(const a of [-1,1]){
        const x=u+a*(w+.113);
        block(b,f,x-.066,x+.066,y,y+h+.04,.014,.147,casing);
        for(const [i,c] of [leaf,tone('#e9cb7c'),tone('#d9a6a1')].entries()){
          const y0=y+.139*i;
          block(b,f,x-.067,x+.067,y0,y0+.14,.032,.15,c);
        }
      }
    }
    if(style==='lilac'||twins){
      for(let x=-extent+.108;x<extent;x+=.192)
        rod(b,p(x,head+.065,.02),p(x,head-.058,canopy),.021,zinc);
      if(style!=='mint') pot(b,p(style==='lilac'?-1.19:-1.71,.007,.68),.218,tone('#994f38'));
    }
    if(style==='plaque'||twins){
      for(let dx=-door.porch.width/2+.44;dx<door.porch.width/2-.05;dx+=.47)
        rod(b,p(dx,.006,.21),p(dx,.006,depth-.05),.011,tone('#817865'));
      for(let q=.46;q<depth-.06;q+=.46)
        rod(b,p(-door.porch.width/2,.006,q),p(door.porch.width/2,.006,q),.011,tone('#817865'));
    }
    if(style==='plaque'){
      plaque(b,f,u,y+h+.36,.114,2.15,.49,tone('#765440'),['ПЛАНЕТА ДЕТСТВА','ДОБРО ПОЖАЛОВАТЬ']);
      block(b,f,u-.033,u+.033,y+head-.17,y+head-.03,.18,.258,steel);
    }else if(style==='lilac'){
      plaque(b,f,u+1.525,y+1.65,.109,.581,.48,tone('#267e72'),['ДЕТСКИЙ САД','ПЛАНЕТА','ДЕТСТВА']);
    }else if(twins){
      block(b,f,u-w-.57,u-w-.19,y+1.16,y+1.62,.021,.094,cream);
      for(let i=0;i<3;i++)plane(b,f,u-w-.53,u-w-.23,y+1.21+i*.121,y+1.24+i*.121,.099,i===0?blue:gold);
    }
    if(main||twins){
      const bell=u+w+(style==='rainbow' ? .26 : .20);
      const button=y+(style==='lilac'?1.7:1.4);
      block(b,f,bell-.053,bell+.053,button-.059,button+.14,.045,.139,black);
      circle(b,(x,z)=>f.point(bell+x,button+z,.142),.033,gold,9);
      const l=p(0,head-.135,.255);
      shell(b,l[0],l[2],l[1]-.054,l[1]+.043,.061,.093,cream,10);
      disc(b,l[0],l[2],l[1]+.052,.105,steel,10);
    }
    const signX=main&&!twins?-.22:.19;
    if(main||twins){
      const h0=style==='mint'?1.1:h-.335;
      plane(b,f,u+signX-.086,u+signX+.086,y+h0-.068,y+h0+.068,.079,white);
      if(style==='rainbow'){
        circle(b,(x,z)=>p(signX+x,h0+z,.086),.055,red,10);
        circle(b,(x,z)=>p(signX+x,h0+z,.089),.04,white,10);
        rod(b,p(signX-.034,h0+.034,.096),p(signX+.034,h0-.034,.096),.011,red);
      }else{
        for(const [i,c] of [red,steel,steel].entries())
          plane(b,f,u+signX-.062,u+signX+.062,y+h0+.026-i*.029,y+h0+.04-i*.029,.084,c);
      }
    }
  });
}

// Открытая калитка сдвинута к одному косяку. Обе соседние створки
// остаются на линии ограды. Порог, столбы и низ ограды идут по земле.
function entrance({fixed,at,detail},gate) {
  const {span:[a,d],height:H,walk,style,pier}=gate;
  const face=wallFrame(a,d,0), L=face.length, t=walk+pier;
  const main=!['blue','green'].includes(style);
  const pale=style==='circles', rays=style==='sun', multi=style==='jewel'||style==='gold';
  const framePaint=pale?green:rays?tone('#709486'):multi?gold:style==='blue'?blue:green;
  const postPaint=pale?white:rays?tone('#dbc27c'):style==='jewel'?red:style==='gold'?gold:blue;
  const q=(x,y,z=0)=>{
    const p=face.point(x,y,z);
    return [p[0],p[1]+at(...xz(p)),p[2]];
  };
  for (const s of [0,t,L]) {
    const w=pier;
    const p=q(s,0);
    block(fixed,face,s-w/2,s+w/2,p[1]-.17,p[1]+H+.19,-w*.52,w*.52,postPaint);
    block(fixed,face,s-w*.59,s+w*.59,p[1]+H+.185,p[1]+H+.246,-w*.64,w*.64,pale?zinc:steel);
  }
  function leaf(origin,dir,len,small=false){
    const point=(s,h,z=0)=>small?q(origin+z-.08*s,h,-s):q(origin+s*dir,h,z);
    for(const high of [.18,H-.068])rod(fixed,point(0,high),point(len,high),.060,framePaint);
    rod(fixed,point(len,.18),point(len,H-.068),.062,framePaint);
    detail.add(point(.5,.45),b=>{
      const steps=Math.max(5,Math.round(len/(pale ? .205 : .165)));
      if(pale||rays){
        for(let i=0;i<steps;i++){
          const center=len*(i+.5)/steps;
          const r=.5*len/steps;
          const P=(k,h)=>point(center+r*Math.cos(k*Math.PI/4),h+.111*Math.sin(k*Math.PI/4));
          for(let k=0;k<8;k++) {
            rod(b,P(k,.348),P(k+1,.348),.018,framePaint);
            if(pale)rod(b,P(k,H-.231),P(k+1,H-.231),.017,framePaint);
          }
        }
        if(rays){
          const root=point(len/2,.64,.024);
          for(let i=0;i<=7;i++)rod(b,root,point(i*len/7,1.05+.28*Math.sin(i*Math.PI/7),.021),.036,gold);
          circle(b,(x,y)=>point(len*.5+x,.73+y,.045),.19,gold,14);
        }
      }
      for(let i=1;i<steps;i++) {
        const x=len*i/steps,c=multi?[green,gold,red,blue][i%4]:framePaint;
        rod(b,point(x,pale ? .45 : .21),point(x,pale?H-.34:H-.08),.026,c);
      }
      if(small) {
        for(const z of [.86,1.04])rod(b,point(len,z,0),point(len,z,.094),.031,steel);
        rod(b,point(len,.86,.094),point(len,1.04,.094),.034,steel);
        for(const side of [-.09,.09])
          for(const y of [.38,H-.25])rod(b,q(side,y,.03),q(side,y,-.09),.047,steel);
      }
    });
  }
  leaf(.022,-1,walk-.03,true);
  if(L-t>2.12){
    leaf(t,1,(L-t)*.5-.025);leaf(L,-1,(L-t)*.5-.025);
  }else leaf(t,1,L-t-.015);
  if(!main)return;
  detail.add(q(0,H),b=>{
    const bx=style==='gold'?0:t;
    const box=q(bx,style==='gold'?1.135:1.23);
    block(b,face,bx-.074,bx+.074,box[1]-.105,box[1]+.157,.077,.192,black);
    for(let i=0;i<4;i++)
      plane(b,face,bx-.044,bx+.044,box[1]+.057+.02*i,box[1]+.065+.02*i,.194,zinc);
    circle(b,(x,y)=>face.point(bx+x,box[1]-.035+y,.197),.033,gold,8);
    const sign=q(t+.374,1.1);
    plaque(b,face,t+.374,sign[1],.074,.504,.286,white,['ВХОД'],red);
    const lock=q(t,1.0);
    block(b,face,t-.175,t+.074,lock[1]-.05,lock[1]+.054,-.116,-.076,steel);
  });
}

// У грузовичка на Лысьвенской и возле калитки 8Б прутья разноцветные.
// Линия и шаг секций должны совпадать с оградой из civicFence.
function coloredFence({detail,at,site}) {
  const colors=[red,gold,blue,gold,green];
  for(const [fence,index] of site.planet.stripes??[]){
    const {points,height}=site.fences[fence];
    const f=wallFrame(points[index],points[index+1],0);
    const count=Math.ceil(f.length/2.75);
    const p=(u,h=0,d=0)=>{
      const [x,,z]=f.point(u,0,d);
      return [x,at(x,z)+h,z];
    };
    for(let i=0;i<count;i++){
      const lo=f.length*i/count,hi=f.length*(i+1)/count;
      detail.add(p((lo+hi)*.5),b=>{
        for(const d of [-.01,.01]){
          for(let s=lo+.125,k=i;s<hi-.05;s+=.125,k++){
            const paint=colors[k%colors.length];
            if(paint===green)continue;
            b.quad(p(s-.016,.18,d),p(s+.016,.18,d),
              p(s+.016,height-.02,d),p(s-.016,height-.02,d),paint);
          }
        }
        const paint=colors[i%colors.length];
        rod(b,p(hi,-.08),p(hi,height+.09),.111,paint);
        rod(b,p(lo,height-.14),p(hi,height-.14),.073,gold);
      });
    }
  }
}

// Серо-бежевые крупные панели корпуса на Чайковского, 8Б.
function panelJoints({fixed,models,detail}) {
  const {walls,eave}=models[0],paint=tone('#dfded1'),seam=tone('#807869');
  for(const [i,f] of walls.entries()){
    const spacing=i===1?3.084:f.length/Math.max(1,Math.round(f.length/3.26));
    const start=i===1?f.length*.5-24.0:spacing;
    for(let x=start;x<f.length-.12;x+=spacing){
      if(i===1&&Math.abs(x-f.length*.72)<1)continue;
      plane(fixed,f,x-.027,x+.027,.378,eave-.12,.024,seam);
      plane(fixed,f,x+.031,x+.064,.378,eave-.12,.025,paint);
    }
    for(const y of [.46,3.238,6.39])block(fixed,f,0,f.length,y-.045,y+.053,.014,.061,paint);
    detail.add(f.point(f.length*.5,2),b=>{
      for(const x of [.106,f.length-.106]){
        plane(b,f,x-.065,x+.066,.43,eave-.11,.029,paint);
      }
    });
  }
}

function drains({models,site,detail},n) {
  for(const [idx,{walls,eave}] of models.entries()) {
    if(eave<4)continue;
    const spec=site.buildings[idx];
    for(const [i,f] of walls.entries()){
      if(f.length<13.05)continue;
      for(const x of [f.length-.28,...(f.length>26?[.28]:[])]){
        if((spec.facades?.[i]?.windows??[]).some(([t,,w])=>Math.abs(t*f.length-x)<w*.5+.16))continue;
        detail.add(f.point(x,0),b=>{
          const p=(h,d=.13)=>f.point(x,h,d);
          const c=n===78?tone('#dbd8c6'):zinc;
          rod(b,p(.23),p(eave-.44),.095,c);
          rod(b,p(eave-.44),p(eave-.18,n===8 ? .12 : .341),.101,c);
          rod(b,p(.296),p(.175,.341),.098,c);
          for(let y=.61;y<eave-.4;y+=1.54){
            rod(b,p(y,.025),p(y,.185),.041,steel);
            rod(b,p(y),p(y+.056),.129,tone('#84837d'));
          }
        });
      }
    }
  }
}

// На Чайковского, 12Б основной цвет цоколя бирюзовый. По обеим
// сторонам от входов на кирпиче нарисованы полосы и цветы.
function decoratedCourt({detail,models}) {
  const f=models[0].walls[2],L=f.length;
  const pink=tone('#d9a6a1'),yellow=tone('#e9cb7c');
  detail.add(f.point(L*.5,2),b=>{
    for(const [a,d] of [[.05,2.75],[4.66,7.9],[23.6,26.99],[28.88,31.51]]) {
      const w=d-a;
      const wave=(x,h)=>f.point(a+x*w,h+.18*Math.sin(x*Math.PI),.034);
      for(let i=0;i<7;i++) {
        const x=i/7,y=(i+1)/7;
        for(const [h,fill] of [[.02,leaf],[.20,yellow],[.38,pink]]) {
          b.quad(wave(x,h),wave(y,h),wave(y,h+.18),wave(x,h+.18),fill);
        }
      }
    }
    for(const [i,u] of [8.2,10.18,13.71,16.04,18.93,21.51].entries()) {
      const p=(x,h,z=.039)=>f.point(u+x,h,z);
      const center=.67+.14*Math.sin(u);
      rod(b,p(0,.09),p(0,center),.024,green);
      b.face(p(0,.19),p(.19,.43),p(.03,.33),leaf);
      b.face(p(0,.32),p(-.19,.49),p(-.12,.35),leaf);
      for(let k=0;k<5;k++){
        const a=.4*Math.PI*k;
        circle(b,(x,y)=>p(.11*Math.cos(a)+x,center+.11*Math.sin(a)+y,.044),.087,[gold,blue,white,red][i%4],7);
      }
      circle(b,(x,y)=>p(x,center+y,.048),.071,i%2?gold:blue,8);
    }
    for(const x of [5.56,10.44,14.74,19.03,23.51]){
      const p=f.point(x,1.04,.203);
      block(b,f,x-.185,x+.185,.99,1.052,.014,.253,steel);
      pot(b,p,.143,tone('#8b5235'));
    }
    boat(b,f,.541*L,3.536,.767,.086);
    // Светлая доска с небольшими полосами информации между окнами.
    const u=L*.461;
    block(b,f,u-.332,u+.326,1.269,2.335,.037,.082,green);
    for(const y of [1.35,1.69,2.03]){
      plane(b,f,u-.252,u+.252,y,y+.206,.087,white);
      plane(b,f,u-.23,u+.211,y+.119,y+.15,.094,blue);
    }
  });
}

// Две учебные площадки разного размера. Штрихи следуют высоте асфальта.
function childrenTraffic({at,models,detail},n) {
  const f=models[0].walls[2], U=f.length*.5;
  detail.add(f.point(U,0,6),b=>{
    const paint=tone('#e1dfce');
    function P(u,v) {
      const [x,,z]=f.point(U+u,0,v);
      return [x,at(x,z)+.105,z];
    }
    function line(a,d,w=.078) {
      const x=d[0]-a[0],z=d[1]-a[1],l=Math.hypot(x,z),N=Math.ceil(l/.78);
      const offset=(i,r)=>P(a[0]+x*i/N-r*z/l,a[1]+z*i/N+r*x/l);
      for(let i=0;i<N;i++)b.quad(offset(i,-w*.5),offset(i,w*.5),offset(i+1,w*.5),offset(i+1,-w*.5),paint);
    }
    function bend(x,z,r,angle) {
      const p=i=>[x+r*Math.cos(angle+i*Math.PI/12),z+r*Math.sin(angle+i*Math.PI/12)];
      for(let i=0;i<6;i++)line(p(i),p(i+1));
    }
    if(n===10){
      line([-14,2.13],[14,2.13]);
      for(const x of [-9.65,9.65])line([x,2.13],[x,5.62],.062);
      return;
    }
    const stops=(x,z,dx,dz,n=6)=>{
      for(let i=0;i<n;i++){
        const q=(i-(n-1)*.5)*.33;
        line([x+q*dx-.43*dz,z+q*dz+.43*dx],[x+q*dx+.43*dz,z+q*dz-.43*dx],.158);
      }
    };
    for(const off of [0,1.97]){
      const r=1.27+off, end=10.7;
      for(const side of [-1,1]){
        line([side*1.12,5.79-r],[side*end,5.79-r]);
        line([side*1.12,6.6+r],[side*end,6.6+r]);
        bend(side*end,5.79,r,side<0?Math.PI:1.5*Math.PI);
        bend(side*end,6.6,r,side<0?.5*Math.PI:0);
        line([side*(end+r),5.79],[side*(end+r),6.6]);
      }
    }
    for(const side of [-1,1]){
      line([side*1.12,2.56],[side*1.12,9.84]);
      for(let i=0;i<8;i++){
        const x=side*(1.84+i*1.17);
        line([x,3.55],[x+side*.49,3.55],.064);
        line([x,8.86],[x+side*.49,8.86],.064);
      }
      stops(side*3.38,3.55,0,1);
      stops(side*7.48,8.86,0,1);
    }
    stops(0,6.12,1,0,7);
    stops(-12.97,6.16,1,0,5);
  });
}

function links({models,site,detail,fixed,at}) {
  const central=models[0],south=models[1];
  const end=south.walls[3],stair=site.buildings[1].facades[3].externalStair;
  const u=stair[0]*end.length,h=stair[1];
  block(fixed,end,u-.554,u+.554,h,h+2.11,.01,.074,white);
  plane(fixed,end,u-.48,u+.48,h+.052,h+2.024,.087,tone('#99afa3'));
  plane(fixed,end,u-.4,u+.4,h+.94,h+1.98,.097,tone('#7a8f8c'));
  block(fixed,end,u-.67,u+.67,h+2.115,h+2.17,-.05,.35,zinc);
  detail.add(end.point(u,h,.2),b=>{
    const {halfLanding,run,paint}=stair[3],c=tone(paint);
    const start=u+halfLanding,low=start+run;
    const y=at(...xz(end.point(low,0,.95)))-south.base;
    const p=(x,d,z=.518)=>end.point(x,h+z,d);
    for(const d of [.5,1.61])rod(b,p(start,d),end.point(low,y+.518,d),.031,c);
    rod(b,p(u-halfLanding,1.61),p(start,1.61),.031,c);
    rod(b,p(u-halfLanding,1.61),p(u-halfLanding,.067),.031,c);
    rod(b,p(u-halfLanding,.121,.005),p(u-halfLanding,.121,.99),.045,c);
    rod(b,p(u+.371,.123,.83),p(u+.371,.123,1.038),.029,steel);
  });
  const front=south.walls[2];
  detail.add(front.point(0,3),b=>{
    boat(b,front,front.length-.56,3.51,.725,.057);
    for(const x of [2.51,12.42,16.09,22.19]){
      const f=south.walls[2];
      block(b,f,x-.63,x+.65,.17,.49,.018,.06,steel);
      for(let i=0;i<4;i++)plane(b,f,x-.55,x+.56,.205+i*.069,.232+i*.069,.065,zinc);
    }
    for(const model of [central,models[1],models[2]]) {
      for(const f of model.walls){
        if(f.length<19)continue;
        block(b,f,0,f.length,4.007,4.081,.021,.112,tone('#8e6850'));
      }
    }
  });
}

// Деревянные спилы, дуги из шин, карусель и ось игр на асфальте
// во дворе Лысьвенской, 78А. Координаты в системе центрального корпуса.
function yard78({models,site,at,detail,fixed}) {
  const outline=site.buildings[0].outline;
  const mid=[0,1].map(i=>outline.reduce((a,b)=>a+b[i]/outline.length,0));
  const abs=frame(mid,site.buildings[0].roof.course,0);
  const q=(u,v,h=0)=>{
    const [x,,z]=abs(u,v,0);
    return [x,at(x,z)+h,z];
  };
  for(let j=0;j<9;j++){
    const [x,y,z]=q(-38.92+.267*j,41.04-.81*j);
    const top=y+.15+(j%4)*.038;
    shell(fixed,x,z,y-.074,top,.323,.29,wood,9);
    disc(fixed,x,z,top,.29,tone('#c9a47f'),9);
  }
  detail.add(models[1].walls[3].point(0,0),b=>{
    for(const [x,z,r,color] of [[-51,5,.42,blue],[-49.85,5,.384,gold],[-48.8,5,.358,red],
      [-47.78,5,.342,green],[-45.15,36,.357,steel],[-41.68,36,.366,green]]){
      function p(i,off,d=0) {
        const t=Math.PI*i/10;
        return q(x+(r+off)*Math.cos(t),z+d,.063+(r+off)*Math.sin(t));
      }
      for(let i=0;i<10;i++) {
        for(const d of [-.1,.1])b.quad(p(i,.074,d),p(i,-.083,d),p(i+1,-.083,d),p(i+1,.074,d),color);
        for(const s of [.074,-.083])b.quad(p(i,s,-.1),p(i,s,.1),p(i+1,s,.1),p(i+1,s,-.1),color);
      }
    }
    const [x,y,z]=q(-32.7,25.81);
    shell(b,x,z,y-.04,y+.95,.077,.075,green,8);
    shell(b,x,z,y+.169,y+.27,.936,.936,tone('#a4694c'),18);
    disc(b,x,z,y+.271,.936,tone('#957953'),18);
    const P=(i,r,h)=>[x+r*Math.cos(i*Math.PI/8),y+h,z+r*Math.sin(i*Math.PI/8)];
    for(let i=0;i<16;i++) {
      for(const h of [.785,.965])rod(b,P(i,.934,h),P(i+1,.934,h),.043,blue);
      if(i%2===0)rod(b,P(i,.924,.264),P(i,.934,.98),.038,i%4?gold:blue);
      if(i%4===0)beam(b,P(i-.68,.763,.475),P(i+.68,.763,.475),.2,.065,gold);
    }
    for(let i=0;i<4;i++){
      rod(b,P(i*4,.04,.64),P(i*4,.72,.469),.058,green);
      rod(b,P(i*4,.04,.936),P(i*4,.932,.964),.046,red);
    }
    // Низкие разноцветные штакетники и столбики по краям групповых участков.
    for(const [u,v,n,j] of [[-25.28,4.04,47,1],[-28.65,19.91,47,0]]) {
      for(let i=0;i<n;i++){
        const a=u-(j?0:i*.278),d=v+(j?i*.278:0);
        beam(b,q(a,d,.074),q(a,d,.51),.084,.063,j?wood:[white,white,mint][i%3]);
      }
    }
    for(let z=-27;z<42;z+=2.21) {
      const u=z<10?-22.24:-22.78;
      b.quad(q(u-.043,z,.112),q(u+.043,z,.112),q(u+.043,z+1.1,.112),q(u-.043,z+1.1,.112),white);
    }
    for(let i=0;i<5;i++){
      const u=-24.29+i*.674;
      b.quad(q(u,38,.111),q(u+.332,38,.111),q(u+.332,39.23,.111),q(u,39.23,.111),white);
    }
  });
}

export function planet({site,fixed,paving,detail,at,ground,models,collision,polygon}) {
  const context={site,fixed,paving,detail,at,ground,models,collision,polygon};
  const n=Number(site.id.split('-')[1]);
  for(const record of site.planet.doors)portal(context,record);
  for(const gate of site.planet.gates)entrance(context,gate);
  coloredFence(context);
  drains(context,n);
  if(n===8)panelJoints(context);
  if(n===12)decoratedCourt(context);
  if(n===12||n===10)childrenTraffic(context,n);
  if(n===78){links(context);yard78(context);}
}
