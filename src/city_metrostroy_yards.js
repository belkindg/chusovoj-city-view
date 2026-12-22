// Два угловых огорода, фундамент в переулке Куйбышева и участки у Метростроевской.
import {block,plane} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,trim,light,levels,solid,entry,metal,frames} from './newtown_forms.js';
import {apron,point,rectangle} from './fox_base_forms.js';
import {floorAt} from './old_rail_forms.js';
import {aged,concrete,iron,front,grade,footprint,boards,sheet,pales,weeds,scrub,heap,gate,gas,folded} from './city_metrostroy_forms.js';

function tunnel(c,r){
  const Y=levels(c.at,r).mean,[f,side]=frames(r,Y),w=f.length,L=side.length;
  const rib=paint('#a3aba4'),glass=paint('#ced6c9'),n=10;
  const arch=(i,d)=>f.point(w/2*(1-Math.cos(Math.PI*i/n)),.57+1.47*Math.sin(Math.PI*i/n),d);
  c.collision.insert([r]);
  for(let i=0;i<n;i++){
    const ink=tone(glass,1-.085*(i%2));
    c.b.quad(arch(i,0),arch(i+1,0),arch(i+1,-L),arch(i,-L),ink);
    for(const d of [0,-L])c.b.face(arch(i,d),arch(i+1,d),f.point(w/2,.56,d),tone(glass,.89));
  }
  for(const a of frames(r,Y))plane(c.b,a,0,a.length,-.31,.575,0,glass);
  for(const a of [f,frames(r,Y)[2]]){
    plane(c.b,a,w/2-.45,w/2+.45,.09,1.815,.025,rib);
    plane(c.b,a,w/2-.414,w/2+.414,.126,1.77,.054,tone(glass,1.05));
    plane(c.b,a,w/2-.42,w/2+.42,1.22,1.26,.065,rib);
  }
  c.detail(b=>{
    const bays=Math.ceil(L/1.05);
    for(let j=0;j<=bays;j++){
      const d=-j*L/bays;
      for(let i=0;i<n;i++)beam(b,arch(i,d),arch(i+1,d),.038,.044,rib);
      for(const i of [0,n])beam(b,arch(i,d),f.point(i*w/n,-.23,d),.04,.04,rib);
    }
  });
}

function timbers(c,f,u,d,span,h){
  const y=floorAt(c,f,u,d),n=Math.round(h/.154);
  for(let j=0;j<n;j++)for(let i=0;i<4;i++){
    const l=u-span/2+.096*Math.cos(i*4.56+j),r=u+span/2+.114*Math.sin(j*5.43+i),a=d-.39+i*.199;
    block(c.b,f,l,r,y+.032+j*.15,y+.171+j*.15,a,a+.183,tone(aged,.94+.18*Math.sin(i+4.54*j)));
  }
  footprint(c,f,u-span/2,u+span/2,d-.39,d+.39);
}

export function met112(c,r){
  const f=front(r,3,levels(c.at,r).mean),p=grade(c,f);
  // The old roof is still visible on the aerial image. The street panorama
  // looks across the now open plot, showing boards and broken roofing sheets.
  apron(c,[[-3,-8],[1,-10],[6,-7],[5.3,-1],[1.9,.51],[-2.2,-1.27]].map(v=>point(f,...v)),'#887861');
  heap(c,f,1.82,-5.15,4.2,3.17,1.18,'#73675a');
  heap(c,f,-.16,-2.78,2.1,1.34,.67,'#837767');
  heap(c,f,3.5,-6.21,2.87,2.47,1.13,'#655b4f');
  const tones=['#64574b','#80817d','#554f4a','#7d6b58','#6e6b66','#999184'].map(paint);
  for(let j=0;j<48;j++){
    const t=j*2.34,rad=1.09+1.88*(j%7)/6;
    const x=1.81+rad*Math.cos(t),d=-5.01+rad*.71*Math.sin(t);
    const q=.73+.93*Math.sin(j*3.97),v=1.07*Math.cos(j*3.21);
    const y=1.61-.321*rad+.17*Math.cos(j*4.16);
    beam(c.b,p(x-q,y+.22*Math.cos(t),d-v),p(x+q,y-.24,d+v),.166,.123,tones[j%6]);
  }
  for(let j=0;j<12;j++){
    const t=2.29*j,dx=Math.sin(t),dz=Math.cos(t),x=1.78+2.41*dx,v=-5.1+1.68*dz;
    const pt=(s,a,h)=>p(x+dx*s+dz*a,h,v+dz*s-dx*a);
    const top=1.29+.19*Math.sin(j*4.6),low=.53+.14*Math.sin(t);
    c.b.quad(pt(-.95,0,top),pt(-.91,.97,top),pt(.58,.93,low),pt(.71,0,low),tones[1+3*(j%2)]);
    c.detail(b=>{
      for(let i=.06;i<.91;i+=.138)beam(b,pt(-.93,i,top),pt(.65,i,low),.054,.061,tones[5]);
    });
  }
  for(let j=0;j<15;j++){
    const d=-1.55+.48*Math.sin(j*2.53),x=-2+j*.54;
    beam(c.b,p(x,.14,d),p(x+1.52*Math.sin(j*1.84),.076,d+.98*Math.cos(j*1.21)),.145,.112,tones[j%6]);
  }
  weeds(c,f,4.9,13.7,-3.12,7.47,1.44,92);
  weeds(c,f,-1.3,12.9,1.83,3.51,1.19,82);
  weeds(c,f,-5,-2.3,-5,7.12,1.27,43);
  for(const v of [[11.24,-1.4,2.24,2.13],[8.42,-.56,2.37,1.31],[6.6,1.12,1.91,.88],[7.62,-5.3,1.67,1.42],[-2.69,-6.9,1.21,1.65],[-1.61,-9.27,2,1.41],[-.82,1.85,.92,.46]])scrub(c,f,...v);
}

export function met88(c,r){
  const f=front(r,4,levels(c.at,r).mean);
  const fence=sheet(c,[2418,1227.7],[2398.23,1222.73],1.72,'#492a23');
  gate(c,fence,3.6,3.95,1.72,'#673831');
  const p=grade(c,fence);
  gas(c,[p(18.71,0,.47),p(18.71,1.77,.47),p(18.71,2.14,.47),p(18.91,2.31,.47),p(23.71,2.31,.47)],.064);
  pipe(c.b,[p(18.71,1.17,.47),p(18.71,1.57,.47)],.113,metal,8,true);
  pipe(c.b,[p(18.71,1.69,.47),p(18.71,1.82,.47)],.165,concrete,8,true);
  for(let j=0;j<7;j++){
    const x=1.1+Math.sin(j*2.18)*.221;
    beam(c.b,f.point(x-.93,.126+j*.161,-2.24),f.point(x+1.44,.26+j*.142,-1.92),.613,.128,j%2?iron:concrete);
  }
  footprint(c,f,-.01,2.52,-2.64,-1.5);
  timbers(c,f,3.28,-3.95,3.26,.77);
  heap(c,fence,11.9,1.93,1.58,1.16,.56,'#c8aa7b');
  const hut=rectangle(f,3.46,8.31,-27.11,-21.63),Y=levels(c.at,hut).mean;
  const [a,b,t,e]=solid(c,hut,Y,2.26,'#6a4534','plaster',.21);
  c.collision.insert([hut]);
  for(const w of [a,b,t,e])boards(c,w,.21,2.26,'#765241');
  folded(c,a,b.length,[[0,2.26],[.83,4.5],[2.425,5.47],[4.02,4.5],[4.85,2.26]],'#733e34','#6e4936',aged,.24);
  light(c,a,2.425,3.09,2.15,1.14,4,3,'#d9c09c');
  light(c,a,1.36,.77,1.35,1.22,2,1,'#c9b59b');
  entry(c,a,3.71,.28,.87,1.84,'#543a2a',0,false);
  tunnel(c,rectangle(f,-1.86,1.02,-25.31,-19.48));
  scrub(c,f,10.41,-5.86,2.21,1.41);
  scrub(c,f,7.39,-2.85,1.72,.91);
  scrub(c,f,5.91,1.13,2.49,.83);
  scrub(c,f,14.32,-1.77,1.63,1.29);
  weeds(c,f,.6,16.28,-9.12,11.64,1.17,116);
  weeds(c,f,1.61,15.23,1.16,5.75,1.42,77);
  weeds(c,fence,8.82,18.01,.612,.68,.67,42);
}

export function kuybyshev(c,r){
  const Y=levels(c.at,r).mean,f=front(r,3,Y);
  const l=2.1,t=15.93,a=-9.93,b=1.51;
  apron(c,rectangle(f,l-1,t+.87,a-.79,b+1.23),'#a68e69',.059);
  apron(c,rectangle(f,l,t,a,b),'#826444',.094);
  function strip(x1,x2,d1,d2){
    block(c.b,f,x1,x2,-.26,.425,d1,d2,concrete);
    block(c.b,f,x1+.005,x2-.005,.342,.381,d1-.013,d2+.012,iron);
    block(c.b,f,x1+.017,x2-.018,.425,.451,d1+.017,d2-.017,paint('#b9b5ad'));
    footprint(c,f,x1,x2,d1,d2);
  }
  // Traced partitions, including the return parallel to the back wall.
  strip(l,t,a,a+.36);strip(l,t,b-.36,b);
  for(const x of [l,7.32,t-.36])strip(x,x+.36,a+.36,b-.36);
  strip(7.68,t-.36,-7.28,-6.92);strip(11.26,11.62,-6.92,b-.36);
  for(let j=0;j<9;j++){
    const x=l+j*.81;
    block(c.b,f,x,x+.787,-.036,.687,b,b+.073,paint('#e5ddcd'));
    c.detail(n=>{
      for(const v of [.142,.589])plane(n,f,x+v,x+v+.023,.14,.56,b+.08,paint('#9d8979'));
    });
  }
  for(let j=0;j<14;j++){
    const d=b-.816*(j+1);
    block(c.b,f,t,t+.085,-.032,.628,d,d+.794,j%2?trim:paint('#e0dccf'));
  }
  for(let j=0;j<3;j++)block(c.b,f,8.24,11.13,.45+j*.064,.504+j*.064,-9.88,-8.94,trim);
  timbers(c,f,14.92,-14.07,3.61,.63);
  tunnel(c,rectangle(f,16.94,19.54,-10.91,-5.48));
  weeds(c,f,.02,16.8,4.61,1.72,.91,83);
  weeds(c,f,-2.83,.63,-4.17,9.77,1.14,61);
  weeds(c,f,17.24,19.1,.1,6.22,1.21,32);
  scrub(c,f,-1.65,.59,1.93,1.34);
  scrub(c,f,17.49,-.79,1.72,1.37);
}

export function westCorner(c,r){
  const f=front(r,3,levels(c.at,r).mean);
  const a=sheet(c,[2101,1401.4],[2076.49,1395.43],1.81,'#ae3835');
  const b=sheet(c,[2107.3,1378.3],[2101,1401.4],1.81,'#7d3430');
  heap(c,a,15.66,2.95,1.97,1.22,.74,'#93867a');
  weeds(c,a,.15,24,.83,1.2,.79,76);
  weeds(c,b,1.7,20.48,.86,.84,1.09,72);
  weeds(c,f,.5,14.41,-6.83,7.63,.74,64);
  scrub(c,f,15.89,-6.25,1.11,1.32);
  scrub(c,f,3.58,-17.29,1.54,.78);
  apron(c,[[.88,-14.42],[4.32,-18.16],[9.46,-15.99],[8.18,-9.52],[2.03,-8.12]].map(v=>point(f,...v)),'#8f7960',.057);
  for(let j=0;j<4;j++){
    const x=13.07+j*.97;
    apron(c,rectangle(f,x,x+.69,-15.73,-9.56),'#76614c',.073);
    weeds(c,f,x+.18,x+.59,-12.66,5.74,.61,17);
  }
  // Meter and narrow companion pole next to the wooden utility support.
  const p=grade(c,a);
  for(const [x,h] of [[-.85,6.97],[.69,7.92]]){
    pipe(c.b,[p(x,-.15,1.89),p(x+.12,h,1.89)],.116,aged,7,true);
    footprint(c,a,x-.11,x+.11,1.78,2);
  }
  const y=floorAt(c,a,-.85,1.89);
  block(c.b,a,-1.04,-.62,y+.53,y+1.25,1.98,2.25,concrete);
  plane(c.b,a,-.97,-.69,y+.89,y+1.08,2.263,metal);
  beam(c.b,p(-.77,1.15,2.01),p(-.7,6.86,2.01),.047,.047,iron);
  c.detail(n=>{
    for(const h of [7.37,7.86]){
      beam(n,p(.79,h,1.52),p(.79,h,2.26),.061,.056,metal);
      for(const d of [1.57,2.22]){
        const v=p(.79,h,d);
        beam(n,v,p(.79,h+.14,d),.075,.072,trim);
        pipe(n,[p(.79,h+.12,d),p(-.16,h-.9,d),p(-.74,6.85,d)],.014,iron,5);
      }
    }
    for(let j=0;j<12;j++){
      const loop=k=>p(-.77+.26*Math.sin(k*Math.PI/6),2.12+.29*Math.cos(k*Math.PI/6),2.035);
      beam(n,loop(j),loop(j+1),.049,.045,iron);
    }
  });
}

export function bal52(c,r){
  const f=front(r,1,levels(c.at,r).mean);
  const a=pales(c,[1623.8,1282.6],[1601.9,1278.14],1.65,'#a37750',true);
  const b=pales(c,[1628.46,1265.16],[1623.8,1282.6],1.67,'#705741',true);
  sheet(c,[1629.6,1260.9],[1628.46,1265.16],1.69,'#999e9c');
  for(const frame of [a,b]){
    const p=grade(c,frame),n=Math.ceil(frame.length/2.11);
    for(let i=0;i<n;i++)beam(c.b,p(i*frame.length/n,.042),p((i+1)*frame.length/n,.042),.19,.205,concrete);
  }
  for(const d of [-8.21,-11.71]){
    const r=rectangle(f,-2.45,3.53,d,d+2.85);
    tunnel(c,[r[3],r[0],r[1],r[2]]);
  }
  const p=grade(c,f),x=6.84,d=-2.49;
  pipe(c.b,[p(x,.011,d),p(x,.94,d)],.313,paint('#93462d'),12,true);
  for(const y of [.18,.69,.94])pipe(c.b,[p(x,y,d),p(x,y+.036,d)],.333,aged,12,true);
  pipe(c.b,[p(x,.976,d),p(x,.986,d)],.294,iron,12,true);
  footprint(c,f,x-.3,x+.3,d-.31,d+.31);
  apron(c,rectangle(f,4.79,13.27,-10.41,-4.85),'#977758',.066);
  for(let i=0;i<7;i++){
    const x=5.04+i*1.17;
    apron(c,rectangle(f,x,x+.87,-17.31,-11.32),'#785d45',.069);
    weeds(c,f,x+.21,x+.67,-14.27,5.54,.52,19);
  }
  weeds(c,f,2.3,12.59,.49,.91,.49,52);
  weeds(c,b,.73,17.5,.33,.52,.51,32);
  scrub(c,f,2.25,-2.26,1.67,1.43);
  scrub(c,f,-.86,-3.19,1.27,1.08);
}
