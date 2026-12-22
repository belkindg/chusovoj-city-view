// Скальный. Материалы и ракурсы в .build/plant/z-skalny и z-skalny2.
// MiningWiki, «Здесь мой причал», DSCF0012 и обход 22.08.1998. Положение
// малых корпусов и внутрицеховых коммуникаций между кадрами интерполировано.
import * as THREE from 'three';
import { beam, pipe, railing, shell } from './plant.js';
import { frame } from './lyamino.js';
import { wire } from './plant_power.js';
import { cladding, metric } from './plant_finish.js';
import layout from './skalny_mine.json';

const C = hex => new THREE.Color(hex);
const dark=C('#333530'), iron=C('#484b45'), oxide=C('#754535'), putty=C('#c1b28d'), grey=C('#919387');
const timber=['#81593d','#715035','#764833','#5f4834','#ac7147','#95603e'].map(C);
const coal=['#353434','#4b4741','#514a43','#2a2a2b','#534438'].map(C);
const cover=['#7a8144','#5f773a','#706e39','#859455','#948741','#746b4f'].map(C);
const lift=([x,y,z],v)=>[x,y+v,z];
const mix=(a,b,f)=>a.map((v,k)=>v+f*(b[k]-v));
const random=(n,j)=>THREE.MathUtils.euclideanModulo(Math.sin(n*89.15+37.3*j)*59314.19,1);
const grade=(at,x,z,h=0)=>[x,at(x,z)+h,z];
const plan=([x,,z])=>[x,z];

// В «Скальной-2.jpg» видны подвеска шкивов, наружная лестница,
// площадка слева и Т-образные узлы решётки. Обратная сторона на DSCF0012 закрыта.
export function headframeDetails(batch,near,p,spec) {
  const {deck,wheelAxis,wheelRadius,height,crown}=spec;
  const deckEdge=crown[1]/2+.46;
  for(const q of [-1,1]){
    const edge=q*deckEdge;
    beam(batch,p(-2.5,edge,deck-.22),p(2.5,edge,deck-.22),.19,.34,dark);
    for(const s of [-1.86,1.86]){
      beam(batch,p(s,q*1.98,deck-1.51),p(s,edge,deck-.32),.122,.14,iron);
      beam(batch,p(s,q*2.23,height-.2),p(s,q*2.23,height-.65),.29,.25,dark);
    }
    const y=wheelAxis-wheelRadius-.42;
    beam(batch,p(-2.14,q*2.32,y),p(2.14,q*2.32,y),.23,.31,iron);
    for(const t of [-1,1]){
      beam(batch,p(.1,q*.94,wheelAxis-.15),p(t*1.8,q*.94,y),.14,.21,dark);
      beam(batch,p(t*2,q*2.23,height-1.5),p(t*2,q*.73,height-.23),.085,.075,iron);
    }
    // Narrow service landings either side of the skips.
    for(const [h,s,w] of [[10.65,2.44,3.28],[14.43,2.03,2.58]]){
      const q1=q*(w+.39);
      beam(batch,p(-s,q1,h),p(s,q1,h),1.12,.13,iron);
      railing(batch,[p(-s,q*w,h),p(-s,q*(w+.95),h),p(s,q*(w+.95),h),p(s,q*w,h)],iron);
      for(const i of [-1,1])beam(batch,p(i*(s-.12),q*w,h-1.2),p(i*(s-.12),q1+.4*q,h-.04),.105,.1,dark);
    }
  }
  for(const s of [-1.9,1.9]){
    beam(batch,p(s,-2.5,16.13),p(s,2.5,16.13),.25,.24,iron);
    beam(batch,p(s,0,16.04),p(s,-2.48,14.4),.11,.13,dark);
    beam(batch,p(s,0,16.04),p(s,2.48,14.4),.11,.13,dark);
  }
  // Vertical guides and a timber-lined cage visible through the lower truss.
  for(const q of [-1.77,1.77])for(const s of [-1.33,1.33])
    beam(batch,p(s,q,.09),p(s,q,15.62),.155,.16,dark);
  for(const side of [-1,1]){
    for(const [a,b,h0,h1] of [[-1.4,1.4,5.59,16.08],[-1.4,.1,.12,5.51]]){
      const q=side*1.81;
      batch.quad(p(a,q,h0),p(b,q,h0),p(b,q,h1),p(a,q,h1),C(side>0?'#494942':'#544d44'),
        cladding('sheet',a,b,h0,h1));
      for(let y=h0+.05;y<h1;y+=1.68)beam(batch,p(a,q,y),p(b,q,y),.109,.095,iron);
    }
  }
  for(const s of [-1.5,1.5]){
    beam(batch,p(s,-1.88,4.2),p(s,1.88,4.2),.2,.36,iron);
    beam(batch,p(s,-1.88,.44),p(s,1.88,.44),.2,.36,iron);
    for(let q=-1.65;q<1.7;q+=.27)beam(batch,p(s,q,.54),p(s,q,4.08),.068,.052,grey);
    for(const h of [1.75,2.83])beam(batch,p(s,-1.83,h),p(s,1.83,h),.088,.09,iron);
  }
  near.add(p(0,0,0),close=>{
    for(const [q,h0,h1,s] of [[3.49,5.5,10.65,.87],[3.04,10.65,14.43,-.56],[2.53,14.43,deck,.88]]){
      for(const i of [-.32,.32])beam(close,p(s+i,q,h0),p(s+i,q,h1+.92),.064,.056,dark);
      for(let h=h0+.2;h<h1;h+=.34)beam(close,p(s-.32,q,h),p(s+.32,q,h),.049,.051,grey);
    }
    for(const [h,l,w] of spec.tiers.slice(1))for(const i of [-1,1])for(const j of [-1,1]){
      beam(close,p(i*l/2,j*w/2,h-.39),p(i*l/2,j*w/2,h+.18),.4,.44,C('#393d37'));
      for(const delta of [-.14,.12])pipe(close,[p(i*l/2,j*(w/2+.18),h+delta),p(i*l/2,j*(w/2+.25),h+delta)],.045,grey,5,true);
    }
    // Lifting trolley and hook above sheaves.
    beam(close,p(-.35,-.5,height-.36),p(-.35,.5,height-.36),.62,.31,dark);
    pipe(close,[p(-.35,-.15,height-.37),p(-.35,-.08,height-1.38),p(-.35,.08,height-1.38),p(-.35,.15,height-.37)],.04,iron,6);
    pipe(close,[p(-.35,0,height-1.33),p(-.35,0,height-1.57),p(-.35,-.18,height-1.66),p(-.35,-.2,height-1.49)],.055,oxide,7);
  });
}

function shaftFace(batch,near,at){
  const b=layout.buildings.shaft, p=frame(b.at,b.angle,at(...b.at));
  const half=b.width/2, front=(q,y,d=.08)=>p(-b.length/2-d,q,y);
  const h=q=>b.height+b.rise*(q+half)/b.width;
  for(const q of [-half+.18,half-.18]){
    beam(batch,front(q,.1),front(q,h(q)-.3),.21,.29,C('#cabfa9'));
  }
  // Asymmetric openings on the gable, with the top window next to the hoist.
  for(const [q,y,w,u] of [[-.85,4.26,1,1.45],[1.73,4.32,.95,1.45],[2.84,7.38,.96,1.38],
                            [-.93,7.49,1.02,1.37],[1.78,10.48,.85,1.21],[3.17,13.2,.67,.84]]){
    const edge=(s,t,o=.128)=>front(q+s*w,y+t*u,o);
    batch.quad(edge(-.5,0),edge(.5,0),edge(.5,1),edge(-.5,1),C('#304446'),cladding('glass',0,w,0,u));
    for(const i of [-.5,0,.5])beam(batch,edge(i,0,.163),edge(i,1,.163),.068,.061,C('#59625a'));
    for(const t of [0,.68,1])beam(batch,edge(-.5,t,.166),edge(.5,t,.166),.071,.073,C('#697166'));
    beam(batch,edge(-.63,-.04),edge(.63,-.04),.31,.095,grey);
    beam(batch,edge(-.63,1.05),edge(.63,1.05),.18,.13,putty);
  }
  const slope=Math.hypot(b.width,b.rise);
  for(let i=0;i<7;i++){
    const s=-b.length/2+i*b.length/7,t=s+b.length/7;
    const corner=(x,q)=>p(x,q,h(q)+.086);
    batch.quad(corner(s,-half),corner(t,-half),corner(t,half),corner(s,half),
      C(['#515954','#535953','#5d5f54'][i%3]),cladding('roof',s,t,0,slope));
    beam(batch,corner(s,-half),corner(s,half),.077,.085,iron);
  }
  const junction=front(1.51,7.1,.28);
  near.add(junction,close=>{
    for(const q of [.38,.55]) {
      beam(close,front(q,4.2,.161),front(q,11.52,.161),.055,.05,iron);
    }
    for(let h=4.45;h<11.71;h+=1.47){
      beam(close,front(.24,h),front(.71,h),.35,.11,grey);
      for(let q=.27;q<.8;q+=.25)pipe(close,[front(q,h+.05,.21),front(q,h+.22,.21)],.055,putty,6);
    }
    for(const q of [1.0,2.18])
      beam(close,front(q,5.38),front(q,6.05),.42,.56,C('#675b4a'));
    pipe(close,[front(.55,5.72,.21),front(1,5.72,.21),front(2.18,5.72,.21)],.035,iron,6);
  });
  // A short return under the pulley deck. Keep the entry open.
  for(const i of [-1,1]){
    const edge=(s,y)=>p(i*2.2,s,y);
    batch.quad(edge(4.32,.04),edge(6.12,.04),edge(6.12,4.95),edge(4.32,4.95),
      C('#968671'),cladding('brick',0,1.8,0,4.91));
  }
  beam(batch,p(-2.32,5.35,4.96),p(2.32,5.35,4.96),2.09,.27,iron);
}

function pipeSpan(batch,near,at,collision){
  // A double pipe on portal bents across the drive, as on VHS 17–22.
  const line=[[9804.35,-7713.47],[9806.9,-7717.4],[9809.45,-7724.3],[9814.6,-7731.6],
    [9821.8,-7731.5],[9826.3,-7720.8]];
  const top=line.map(([x,z],i)=>[x,195.35+[0,0,.18,.68,.68,.68][i],z]);
  for(let i=1;i<line.length;i++){
    const a=top[i-1],b=top[i];
    beam(batch,a,b,.29,.24,iron);
    for(const [h,r] of [[.29,.17],[.62,.121]]){
      pipe(batch,[lift(a,h),lift(b,h)],r,i%2?C('#605446'):iron,9,true);
      for(const f of [.07,.5,.94])
        pipe(batch,[lift(mix(a,b,f-.009),h),lift(mix(a,b,f+.009),h)],r+.041,oxide,9,true);
    }
  }
  const receiver=layout.buildings.railShop;
  const port=frame(line.at(-1),155,at(...receiver.at)+receiver.height);
  // Return down through the near pitch of the hipped roof.
  beam(batch,port(-.59,0,.17),port(.92,0,.17),.94,.81,iron);
  for(const [i,h,r] of [[0,.29,.17],[.47,.62,.121]]){
    const a=lift(top.at(-1),h),b=port(i,0,a[1]-port(0,0,0)[1]);
    if(i)pipe(batch,[a,b],r,iron,9,true);
    pipe(batch,[b,port(i,0,.4)],r,i?iron:oxide,9,true);
  }
  for(const [i,angle,half] of [[1,27,.95],[2,27,2.38],[3,112,.93],[4,110,.91]]){
    const p=frame(line[i],angle,top[i][1]);
    beam(batch,p(0,-half-.2,-.19),p(0,half+.2,-.19),.24,.24,iron);
    for(const q of [-half,half]){
      const [x,,z]=p(0,q,0),foot=at(x,z);
      beam(batch,[x,foot-.23,z],[x,foot+.35,z],.56,.56,grey);
      beam(batch,[x,foot+.34,z],p(0,q,-.19),.14,.17,C('#534335'));
      beam(batch,p(0,q,-.87),p(0,q*.15,-.27),.094,.09,iron);
      collision.insert([[[-.22,-.22],[.22,-.22],[.22,.22],[-.22,.22]].map(([u,v])=>[x+u,z+v])]);
    }
    near.add(top[i],close=>{
      for(let h=-.54;h<.74;h+=.56)beam(close,p(-.18,0,h),p(.18,0,h),.24,.112,dark);
    });
  }
  for(const h of [0,.31,.61]){
    const a=lift(top[3],h+1.12), b=lift(top[1],h+1.13);
    wire(batch,a,b,.33,.023);
    wire(batch,b,[9801.7,b[1]+.78,-7713.91],.17,.023);
  }
  for(const i of [1,3])beam(batch,top[i],lift(top[i],1.87),.098,.125,iron);
}

function cableDrum(batch,at,[x,z,angle,r,length]){
  const p=frame([x,z],angle,at(x,z)+r);
  pipe(batch,[p(-length/2,0,0),p(length/2,0,0)],r*.71,dark,14,true);
  for(const end of [-length*.5,length*.5]){
    const s=Math.sign(end);
    pipe(batch,[p(end-.07,0,0),p(end+.07,0,0)],r,timber[0],20,true);
    pipe(batch,[p(end,0,0),p(end+s*.09,0,0)],r*.9,timber[4],20,true);
    pipe(batch,[p(end+s*.095,0,0),p(end+s*.138,0,0)],r*.19,dark,9,true);
    for(let i=-2;i<=2;i++){
      const y=(i-.32)*.295*r, d=Math.sqrt((r*.87)**2-y*y);
      beam(batch,p(end+s*.102,-d,y),p(end+s*.102,d,y),.023,.025,timber[1]);
    }
    for(let i=0;i<6;i++){
      const circle=(h)=>p(end+s*.12,Math.cos(i*Math.PI/3)*h*r, Math.sin(i*Math.PI/3)*h*r);
      beam(batch,circle(.22),circle(.7),.057,.061,timber[1]);
    }
  }
  for(let j=-length*.43;j<length*.45;j+=.155)
    pipe(batch,[p(j,0,0),p(j+.06,0,0)],r*.745,iron,12);
}

function timberHeap(batch,at,[x,z,angle,n,range,stagger]){
  const root=frame([x,z],angle,at(x,z));
  for(let k=0;k<n;k++){
    const row=Math.floor(k/6), q=(k%6-2.5)*.28+(row%2)*.113;
    const s=stagger*(random(k,x)-.5), half=(.39+.17*random(k,7))*range;
    const h=.17+.235*row, r=.105+.043*random(k,6);
    const start=root(s-half,q,h),end=root(s+half,q+stagger*(random(k,z)-.5)*.21,h);
    for(const pt of [start,end])pt[1]=at(...plan(pt))+h;
    pipe(batch,[start,end],r,timber[k%6],6);
    for(const [a,b] of [[start,end],[end,start]])
      pipe(batch,[a,mix(a,b,.013)],r*.98,putty,6,true);
  }
}


// Riprapped shoulders. The larger spoil ridges are part of the walkable height
// field in skalny_mine.js, only the small fragments stand above the ground.
function field(surfaces,near,at,[x,z,angle,length,width,kind,scale=1],seed) {
  const p=frame([x,z],angle,0), grass=kind==='verge',rock=kind==='rock';
  const paints=grass?cover:rock?coal:timber;
  const base=C(grass?'#687037':rock?'#524e4a':'#716044');
  const count=Math.ceil(length/(rock?4:2.3)), m=Math.ceil(width/(rock?4:2.3));
  const patch=(i,j)=>{
    const t=i/count-.5,f=j/m-.5;
    const [a,,b]=p((t+.27*(random(i+1,j+9+seed)-.5)/count)*length,
      (f*(.64+.32*random(i,seed))+.16*(random(i+seed,j)-.5))*width,0);
    return grade(at,a,b,.031);
  };
  for(let i=0;i<count;i++)for(let j=0;j<m;j++){
    const tint=base.clone().multiplyScalar(.73+.38*random(i*31+j,seed));
    const a=patch(i,j),b=patch(i+1,j),c=patch(i+1,j+1),d=patch(i,j+1);
    const uv=pt=>metric('plaster',pt[0]-x,pt[2]-z);
    surfaces.quad(a,b,c,d,tint,[a,b,c,d].map(uv));
  }
  near.add([x,0,z],batch=>{
    const n=Math.ceil(Math.min(rock?610:440,width*length*(rock?.42:5.6))*scale);
    for(let i=0;i<n;i++){
      const s=(random(i,seed+8)-.5)*length,q=(random(i,seed+71)-.5)*width;
      const [u,,v]=p(s,q,0), y=at(u,v)+.017;
      const color=paints[i%paints.length],r=(rock?.23:grass?.12:.047)*(.5+random(i,seed+37)*1.7);
      if(grass){
        const h=.12+random(i,seed+3)*.45;
        batch.face([u-r,y,v-.023],[u+r,y,v+.06],[u+r*.73,y+h,v+.04],color);
        batch.face([u,y,v-r],[u+.04,y,v+r],[u+.06,y+h*.84,v-r*.96],color);
      }else{
        const p0=[u-r*.97,y-.12*r,v-r*.8],p1=[u+r,y-.1*r,v-r*.39],p2=[u+.21*r,y,v+r];
        const top=[u-.28*r,y+r*(.37+random(i,seed+13)*.9),v+.19*r];
        batch.face(p0,p1,top,color);batch.face(p1,p2,top,paints[(i+1)%paints.length]);batch.face(p2,p0,top,color);
      }
    }
  });
}

function lightTower(batch,near,at,x,z){
  // Floodlight mast behind the switches, VHS 02:45–02:50 and 03:40.
  const p=frame([x,z],119,at(x,z)),h=17.9;
  const corners=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,q])=>p(s*(1.11-t*.58),q*(1.11-t*.58),t*h));
  for(let k=0;k<7;k++){
    const a=corners(k/7),b=corners((k+1)/7);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(!k)beam(batch,lift(a[i],-.4),lift(a[i],.45),.61,.65,grey);
      beam(batch,a[i],b[i],.12,.12,iron);
      beam(batch,b[i],b[j],.075,.09,dark);
      beam(batch,a[i],b[j],.064,.074,iron);
      beam(batch,b[i],a[j],.064,.074,oxide);
    }
  }
  beam(batch,p(-1.38,0,h),p(1.38,0,h),2.85,.19,dark);
  railing(batch,[p(-1.38,-1.38,h),p(1.38,-1.38,h),p(1.38,1.38,h),p(-1.38,1.38,h)],iron,true);
  for(const s of [-1,1])for(const q of [-.93,-.31,.31,.93]){
    const a=p(s*1.14,q,h+1.22),b=p(s*1.55,q,h+.98);
    pipe(batch,[a,b],.264,iron,8,true);
    pipe(batch,[b,p(s*1.58,q,h+.966)],.226,putty,8,true);
  }
  near.add(p(0,0,0),close=>{
    for(const q of [-.31,.31])beam(close,p(.45,q,0),p(.45,q,h),.06,.06,iron);
    for(let i=.23;i<h;i+=.34)beam(close,p(.45,-.31,i),p(.45,.31,i),.056,.052,iron);
  });
}

function pitProps(batch,near,at,routes) {
  const fill=C('#7f7765');
  const c=frame([9519,-7722.95],91,at(9519,-7722.95));
  // The entrance remains accessible from the original road. Light boxes and
  // low guard rails flank the opening rather than blocking it.
  for(const q of [0,10.78]){
    const [x,,z]=c(0,q,0);
    const p=frame([x,z],91,at(x,z));
    for(const [l,w,a,b,color] of [[1.47,1.47,-.23,.43,fill],[1.03,1.03,.43,2.68,C('#b3a489')],[1.24,1.24,2.68,2.93,grey]]){
      beam(batch,p(-l/2,0,(a+b)/2),p(l/2,0,(a+b)/2),w,b-a,color);
    }
    shell(batch,x,z,p(0,0,2.93)[1],p(0,0,3.22)[1],.15,.25,iron,8);
    shell(batch,x,z,p(0,0,3.22)[1],p(0,0,3.57)[1],.25,.21,C('#e4d8aa'),8);
    shell(batch,x,z,p(0,0,3.57)[1],p(0,0,3.74)[1],.32,.027,iron,8);
  }
  for(const [x,z,a] of [[9534,-7725,86],[9557,-7714.6,82],[9752.85,-7679.78,80]]){
    const p=frame([x,z],a,at(x,z));
    for(const u of [-1.03,1.03])beam(batch,p(u,0,-.2),p(u,0,.51),.11,.51,dark);
    for(let i=0;i<4;i++)beam(batch,p(-1.25,(i-1.5)*.132,.53),p(1.25,(i-1.5)*.132,.53),.119,.085,timber[0]);
    for(let i of [-1,1])beam(batch,p(.98*i,.18,.39),p(.98*i,.32,1),.073,.092,dark);
    for(let i=0;i<2;i++)beam(batch,p(-1.24,.24+i*.04,.76+i*.17),p(1.24,.24+i*.04,.76+i*.17),.087,.15,timber[0]);
  }
  const logPiles=[[9804.15,-7739.8,115,17,5.6,1.8],[9810.58,-7735.9,115,19,4.9,2],
    [9817.4,-7734.2,104,15,4.65,1.28],[9851.3,-7716,59,13,4.7,1.1],[9891.3,-7696.5,124,19,6.1,1.4],
    [9786.5,-7661.2,127,17,5.1,1.7],[9800.7,-7671.4,137,20,6,2.5],
    [9760,-7657.6,139,13,4.3,1.7],[9770,-7664,145,19,4.8,1.5],[9596,-7567,69,17,5.1,2]];
  for(const v of logPiles){
    const [x,z,a,,,s]=v,p=frame([x,z],a,at(x,z));
    for(const t of [-1.36,1.36]){
      const a=p(t,-1.1,0),b=p(t,1.1,0);
      beam(batch,grade(at,...plan(a),.071),grade(at,...plan(b),.071),.19,.135,timber[1]);
    }
    near.add(p(0,0,0),close=>timberHeap(close,at,v));
  }
  const drums=[[9797,-7733.64,45,1.18,1.28],[9799.63,-7733.33,44,.9,1.1],
    [9801.62,-7732.65,49,.73,1.16],[9812.6,-7717.87,176,.7,1.04],
    [9780.5,-7674.45,71,.98,1.32],[9782,-7673.3,78,.94,1.41],
    [9784.2,-7673,68,.84,1.12],[9836.5,-7722.5,106,.74,1.2]];
  for(const spec of drums)near.add([spec[0],0,spec[1]],close=>cableDrum(close,at,spec));
  // Racks of rusty steel tube, as in the view toward the boiler house.
  for(const [x,z,a] of [[9675,-7681,63],[9679,-7684,63],[9846,-7721.6,81],[9796,-7749.7,122]]){
    const p=frame([x,z],a,at(x,z));
    for(let j=-2;j<=2;j++)for(let k=0;k<3-Math.abs(j);k++){
      const start=p(-4.55+random(j,k)*.6,j*.49,.267+k*.49);
      const end=p(4.28+random(k,4)*.6,j*.49,.267+k*.49);
      start[1]=at(...plan(start))+.267+k*.49;end[1]=at(...plan(end))+.267+k*.49;
      pipe(batch,[start,end],.241,j%2?oxide:C('#814d32'),9);
      for(const [a,b] of [[start,end],[end,start]])pipe(batch,[mix(a,b,.002),mix(a,b,.013)],.211,dark,9,true);
    }
  }
  lightTower(batch,near,at,9856,-7750.5);
  lightTower(batch,near,at,9613,-7560.3);
  // Line of timber poles against the gable, with sag between actual pins.
  let prev;
  for(const [x,z,h] of [[9779,-7754,6.38],[9801.8,-7741.8,6.3],[9823.4,-7734,6.98],[9849,-7726,7.2],[9856,-7750.5,10.21]]){
    const p=frame([x,z],111,at(x,z));
    if(x!==9856)shell(batch,x,z,p(0,0,-.29)[1],p(0,0,h+.12)[1],.148,.095,timber[1],7);
    const pins=[];
    for(const y of [h-.81,h-.12]){
      beam(batch,p(0,-1.03,y),p(0,1.03,y),.108,.118,iron);
      for(const q of [-.85,.85]){
        pipe(batch,[p(0,q,y),p(0,q,y+.23)],.085,grey,7,true);
        pins.push(p(0,q,y+.206));
      }
    }
    if(prev)for(let i=0;i<4;i++)wire(batch,prev[i],pins[i],.56,.027);
    prev=pins;
  }
  // The rails remain visible within a crust of fine ballast. Grass is placed
  // outside the running rails, not under the wheels or at the crossings.
  for(const {id,line,narrow} of routes){
    for(let base=0;base<line.length;base+=44){
      near.add(line.point(base),close=>{
        for(let i=0;i<124;i++){
          const s=base+random(i,10)*44;
          if(s>line.length-.6)continue;
          const q=(narrow?.98:1.52)+random(i,base+4)*(narrow?.54:1.02);
          const [x,,z]=line.point(s,i%2?q:-q);
          const y=at(x,z)+.028, r=.08+.13*random(i,1);
          if(id==='dump' || id==='timberNarrow' || base>82) {
            const a=line.project([x,z]);
            if(layout.timber.deckCrossings.some(c=>c.track===id&&Math.hypot(x-c.at[0],z-c.at[1])<c.span/2+.64))continue;
            if(a.distance<.68)continue;
            const top=[x-.02,y+r*1.37,z+.1],shade=cover[i%6];
            close.face([x-.08,y,z-.04],[x+.08,y,z+.03],top,shade);
            close.face([x,y,z-r],[x,y,z+r],[x+.04,y+r,z],cover[(i+1)%6]);
          }
        }
      });
    }
  }
}

export function mineYard(batch,surfaces,near,at,collision,routes){
  shaftFace(batch,near,at);
  pipeSpan(batch,near,at,collision);
  pitProps(batch,near,at,routes);
  const areas=[
    [9806,-7738,115,18,4.5,'wood'],[9817.2,-7730.57,114,11,2,'wood'],
    [9801,-7741.3,117,20,3.5,'verge'],[9796,-7744,117,23,2.9,'verge'],
    [9834,-7728.4,108,17.2,5.4,'verge'],[9848,-7722,103,19,4.1,'verge'],
    [9788.5,-7750,119,17.4,4.4,'verge'],[9780.7,-7755.4,121,18.1,4.9,'verge'],
    [9778.4,-7738,84,10.7,2.8,'verge'],[9804,-7717.4,64.3,7.6,1.3,'verge'],
    [9770,-7672.8,81,26.9,4.3,'verge'],[9786,-7670.7,121,8.8,1.9,'verge'],
    [9747.94,-7678.85,80,5.5,.75,'verge'],[9728.6,-7682.35,76,7,5.8,'verge'],
    [9790,-7659.4,145,16,4.2,'wood'],[9798.8,-7664.2,132,15.5,6.7,'wood'],
    [9740,-7660,92,25,17,'rock'],[9854,-7717,91,12,5.2,'wood'],[9781,-7693,2,14.6,2.81,'verge'],
    [9537,-7736,96,10.4,2.5,'verge'],[9562.3,-7728.2,81.5,14.45,3.08,'verge'],
    // Retain the planted strip between the two entrances to the stores.
    [9531.6,-7709,78,14,4.8,'verge'],[9561,-7711.4,86,12.65,6.6,'verge'],
    [10014,-7681,100,117,16,'rock'],[10024,-7642.8,99,74,19,'rock'],
    [10076,-7698,146,52,21,'rock'],[10012,-7715,81,68,18,'rock'],[9938,-7694,65,21,13,'rock'],
    [9942,-7729,112,28,4.2,'verge'],[9971,-7697,152,34,10,'rock'],[9894.6,-7713,94,25,13,'rock'],
    [9868,-7766,95,89,7.2,'verge',.6],[9900,-7751,99,35,4.1,'verge'],
    [9577.4,-7732.58,81.5,5.3,1.98,'verge']
  ];
  areas.forEach((a,i)=>field(surfaces,near,at,a,i+11));
}

