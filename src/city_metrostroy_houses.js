import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,levels,trim,metal,zinc,light,entry,solid,surface,frames,wall,drain,shaft,gable,plaque} from './newtown_forms.js';
import {apron,rectangle} from './fox_base_forms.js';
import {lean} from './old_rail_forms.js';
import {aged,red,front,grade,footprint,boards,sheet,pales,weeds,gate,gas,folded,recessed,slopedLight,tileCourses} from './city_metrostroy_forms.js';
export {krasnoflotsky} from './city_metrostroy_logs.js';

function flue(c,f,x,d,h,t){
  pipe(c.b,[f.point(x,h,d),f.point(x,t,d)],.087,zinc,9,true);
  pipe(c.b,[f.point(x,t-.16,d),f.point(x,t,d)],.09,metal,9,true);
  pipe(c.b,[f.point(x,t,d),f.point(x,t+.041,d)],.164,zinc,9,true);
}
function spear(c,a,b){
  const f=wallFrame(a,b,0),p=grade(c,f),n=Math.ceil(f.length/2.76);
  const ink=paint('#a7aaaa');
  footprint(c,f,0,f.length,-.061,.066);
  for(let j=0;j<=n;j++){
    const x=j*f.length/n,l=(j-1)*f.length/n;
    beam(c.b,p(x,-.18),p(x,1.26),.092,.092,ink);
    if(j===0)continue;
    beam(c.b,p(l,.091),p(x,.091),.092,.22,ink);
    for(const y of [.265,1.176])beam(c.b,p(l,y),p(x,y),.062,.056,ink);
    for(let i=0;i<15;i++){
      const u=l+(x-l)*(i+.5)/15;
      c.b.quad(p(u-.015,.2),p(u+.015,.2),p(u+.015,1.32),p(u-.015,1.32),ink);
      c.b.face(p(u-.047,1.275),p(u+.047,1.275),p(u,1.404),ink);
    }
    c.detail(g=>{
      for(let i=0;i<7;i++){
        const v=l+(x-l)*(i+.5)/7;
        for(const d of [-.166,.166])for(const h of [.47,.953]){
          const A=p(v,h,.018),D=p(v+d,.71,.018);
          g.quad(A,D,[D[0],D[1]+.033,D[2]],[A[0],A[1]+.033,A[2]],ink);
        }
      }
    });
  }
}

function flowers(c,f,x1,x2,d,w,n){
  const p=grade(c,f),leaf=paint('#507232');
  const colors=['#da7071','#ecb83d','#c34d76','#ede1bb','#b3527c'].map(paint);
  c.detail(b=>{
    for(let i=0;i<n;i++){
      const x=x1+(x2-x1)*(i+.55)/n,z=d+w*.47*Math.sin(i*5.93+x),h=.63+.248*Math.sin(i*2.27+d);
      const q=(s,t)=>p(x+s,t,z);
      b.quad(q(-.018,.01),q(.013,.01),q(.061,h),q(.036,h),leaf);
      for(const s of [-1,1])b.face(q(0,h*.22),q(.02,h*.66),q(.132*s,h*.72),leaf);
      for(let k=0;k<6;k++){
        const edge=j=>q(.048+.077*Math.sin(j*Math.PI/3),h+.065*Math.cos(j*Math.PI/3));
        b.face(q(.048,h),edge(k),edge(k+1),colors[i%5]);
      }
    }
  });
}

// Балашова, 90. Фасад с табличкой и участок со стороны Московского переулка.
export function bal90(c,r){
  const f=front(r,2,0),house=rectangle(f,3.1,11.74,-18.73,-.76),Y=levels(c.at,house).mean;
  const [a,b,,e]=solid(c,house,Y,3.87,'#aba9a0','plaster',.28,'#898176');
  c.collision.insert([house]);
  const p=a.point,L=b.length;
  for(const [face,n] of [[a,0],[a,1],[b,0],[e,1]]){
    for(let i=0;i<14;i++){
      const w=i%2?.213:.33;
      block(c.b,face,n?face.length-w:-.024,n?face.length+.024:w,.23+i*.252,.477+i*.252,.002,.086,trim);
    }
  }
  const pane=(face,x,k)=>{
    light(c,face,x,1.39,1.068,1.684,1,k,trim,0);
    block(c.b,face,x-.629,x+.629,3.075,3.197,.012,.137,trim);
    block(c.b,face,x-.602,x+.602,1.226,1.316,.014,.131,trim);
    for(const u of [x-.517,x+.517])block(c.b,face,u-.067,u+.067,1.308,3.094,.013,.111,trim);
    if(k%2)plane(c.b,face,x-.487,x+.487,2.06,2.089,.092,trim);
  };
  for(const [i,x] of [1.91,4.32,6.73].entries())pane(a,x,i+1);
  for(const [i,x] of [1.85,4.31,6.84].entries())pane(b,x,i+3);
  pane(e,L-6.92,2);
  boards(c,b,.28,3.87,'#d2c6aa',.181,8.36,L);
  boards(c,e,.28,3.87,'#d2c6aa',.181,0,L-8.36);
  light(c,b,9.64,1.46,.84,1.19,1,0);
  entry(c,b,12.02,.37,1,2.07,'#594436',0,false);
  for(const q of [a,e,b])block(c.b,q,-.081,q.length+.081,3.49,3.627,-.08,.32,trim);
  if(c.signs)plaque(c,a,8.12,3.435,.109,'БАЛАШОВА 90',.97,.193,'#303f49');
  const roof='#ac3f39';
  folded(c,a,L,[[0,3.87],[4.32,6.4],[8.64,3.87]],roof,'#ede5d8',trim,.47);
  tileCourses(c,a,L,3.87,2.53,roof,.47);
  for(let i=0;i<13;i++){
    const y=4.383+i*.142,s=(y-3.87)*4.32/2.53;
    plane(c.b,a,s,8.64-s,y,y+.014,.013,paint('#b4ad9f'));
  }
  c.b.quad(p(-.49,3.628,.57),p(9.13,3.628,.57),p(7.76,4.377,.015),p(.88,4.377,.015),paint(roof));
  beam(c.b,p(-.48,3.584,.571),p(9.12,3.584,.571),.151,.158,trim);
  shaft(c,a,3.62,5.53,.47,1.11,-5.4,'#ac5739');
  for(const d of [-9.74,-14.1])flue(c,a,2.14,d,4.78,6.28);
  beam(c.b,p(4.32,3.66,.568),p(4.32,8.09,.568),.042,.039,metal);
  for(const v of [7.57,7.939]){
    beam(c.b,p(3.79,v,.568),p(4.85,v,.568),.026,.026,metal);
    beam(c.b,p(4.32,v,-.21),p(4.32,v,1.34),.026,.025,metal);
  }
  const back=rectangle(f,3.08,11.76,-22.11,-18.73);
  const [,g,t,h]=solid(c,back,Y,3.03,'#cdc2ab','plaster',.24);
  c.collision.insert([back]);
  lean(c,back,Y,3.03,.74,0,roof,'#cec4ab',.261);
  for(const q of [g,t,h])boards(c,q,.24,3.031,'#cbbfa2');
  entry(c,h,1.16,.225,.91,2.11,'#bba886',0,false);
  light(c,t,5.92,1.29,1.42,1.25,2,6);
  flue(c,a,1.41,-19.49,3.15,5.63);
  // Porte-cochère with a sloping red awning and two pale supports.
  const q=b.point;
  c.b.quad(q(10.58,3.21),q(16.88,3.21),q(16.88,2.68,1.75),q(10.58,2.68,1.75),red);
  beam(c.b,q(10.58,2.61,1.75),q(16.88,2.61,1.75),.149,.179,trim);
  for(const x of [10.7,16.77]){
    beam(c.b,q(x,3.16),q(x,2.64,1.74),.137,.157,trim);
    beam(c.b,q(x,-.18,1.61),q(x,2.7,1.61),.127,.127,trim);
    footprint(c,b,x-.066,x+.066,1.55,1.675);
  }
  apron(c,rectangle(b,10.62,16.84,.02,1.72),'#ac9d87');
  const fence=sheet(c,[2146.4,1412.39],[2130.56,1408.1],1.31,'#dbd6cb');
  spear(c,[2130.56,1408.1],[2118,1404.7]);
  spear(c,[2118,1404.7],[2122.72,1384.22]);
  sheet(c,[2122.72,1384.22],[2126.1,1369.6],1.56,'#a5a19a');
  const v=grade(c,fence);
  gas(c,[v(0,1.94,-.29),v(15.92,1.94,-.29),p(.25,1.16,.24)],.032);
  gas(c,[v(9.56,.1,-.27),v(9.56,1.56,-.27),v(10.73,1.56,-.27),v(10.73,1.94,-.27)],.034);
  for(let x=1;x<16.36;x+=4.87)beam(c.b,v(x,-.014,-.29),v(x,1.94,-.29),.068,.069,metal);
  for(let i=0;i<6;i++){
    const x=-1.53-i*.96;
    apron(c,rectangle(a,x-.74,x,-15.58,-2.94),'#836c51',.068);
  }
  block(c.b,a,-8.95,-7.87,-.12,1,-.3,.67,paint('#934334'));
  block(c.b,a,-9.02,-7.78,.97,1.116,-.37,.73,red);
  footprint(c,a,-8.95,-7.87,-.3,.67);
  weeds(c,a,-.29,9.64,1.72,2.31,.7,66);
  flowers(c,a,.09,9.89,1.82,2.38,95);
  flowers(c,b,.49,9.92,.97,1.35,48);
  weeds(c,b,.57,9.91,.94,1.43,.68,45);
}

export function met58(c,r){
  const f=front(r,1,0),main=rectangle(f,0,9.2,-14.49,-3.05),Y=levels(c.at,main).mean;
  const [a,b,t,e]=frames(main,Y);
  c.collision.insert([main]);
  for(const w of [a,b,t,e])wall(c,w,-.62,.46,w===t?4.115:5.76,'#b3ac97','plaster','#969084');
  for(const w of [a,b,e])surface(c.brick,w,0,w.length,.46,5.763,.01,'#c2b9a6',3.67,5.86);
  for(const w of [a,b,t,e])surface(c.plaster,w,0,w.length,3.24,3.45,.03,'#a7a395');
  for(const x of [2.1,5.83])light(c,a,x,1.23,1.54,1.57,2,1);
  light(c,e,2.47,1.22,1.88,1.58,3,4);
  light(c,e,8.46,1.22,1.47,1.58,2,0);
  light(c,t,6.28,1.24,1.93,1.54,3,0);
  const section=[[0,5.76],[4.6,7.84],[9.2,5.76]];
  folded(c,a,b.length,section,'#983f42','#baae99',trim,.58,2);
  tileCourses(c,a,b.length,5.76,2.08,'#983f42',.58);
  slopedLight(c,a,1.86,4.21,4.16,6.28,7.32,3,5.64,.036);
  slopedLight(c,a,5.38,7.74,4.16,7.19,6.11,3,5.64,.036);
  slopedLight(c,t,5.23,7.57,4.17,7.29,6.186,3,5.61,.036);
  // The rear upper level has an open, inset west bay.
  surface(c.brick,t,0,t.length,.46,4.115,.015,'#b7af9f',3.67,5.86);
  surface(c.brick,t,0,.67,4.115,5.76,.015,'#b7af9f',3.67,5.86);
  surface(c.brick,t,4.51,t.length,4.115,5.76,.015,'#b7af9f',3.67,5.86);
  recessed(c,t,section,.67,4.51,4.115,5.978,1.86,'#b8ae99','#8b866f');
  shaft(c,a,3.92,6.99,.64,1.23,-3.14,'#934332');
  for(const w of [e,b])drain(c,w,.44,.056,5.66,metal,.286);
  if(c.signs)plaque(c,a,.896,4.97,.085,'МЕТРОСТРОЕВСКАЯ 58',1.32,.223,'#357999');
  const p=a.point;
  gas(c,[p(.31,.38,.224),p(.31,2.86,.224),p(3.49,2.86,.224),p(3.49,1.37,.224),p(3.49,1.37,0)],.031);
  block(c.b,a,.138,.529,.98,1.42,.12,.328,paint('#dfb742'));
  const wing=rectangle(f,9.2,12.06,-14.46,-7.71);
  const [u,w,n]=solid(c,wing,Y,2.89,'#a79f88','plaster',.32);
  c.collision.insert([wing]);
  lean(c,wing,Y,2.89,1.36,3,'#893d3e','#a49a85',.31);
  entry(c,u,1.51,.37,1.06,2.11,'#754535',0,true);
  light(c,w,4.88,1.24,1.42,1.28,2,1);
  light(c,n,1.15,1.24,1.36,1.33,2,4);
  const shed=rectangle(f,13.67,19.75,-7.41,-1.19),shedY=levels(c.at,shed).mean;
  gable(c,shed,shedY,2.71,1.64,'#a64039','#a57849',0,0,.34);
  const s=front(shed,0,shedY);
  for(const x of [.14,2.96,5.94])for(const d of [-.09,-6.14]){
    beam(c.b,s.point(x,-.184,d),s.point(x,2.79,d),.175,.173,aged);
    footprint(c,s,x-.09,x+.09,d-.089,d+.09);
  }
  boards(c,front(shed,1,shedY),.09,2.71,'#986436');
  boards(c,front(shed,2,shedY),.09,2.71,'#986436');
  footprint(c,s,5.96,6.08,-6.21,0);
  footprint(c,s,0,6.08,-6.21,-6.05);
  beam(c.b,s.point(0,2.69,-.09),s.point(6.08,2.69,-.09),.21,.19,aged);
  apron(c,rectangle(s,-.06,6.16,-6.3,.018),'#ad987d');
  const hedge=pales(c,[1842.23,1064.1],[1835.6,1090.9],1.78,'#564033');
  const fence=pales(c,[1835.6,1090.9],[1803.6,1084.2],1.77,'#513c30');
  gate(c,fence,13.07,3.78,1.77,'#473329',true);
  weeds(c,hedge,.16,26.87,.91,1.47,.91,104);
  weeds(c,fence,.83,11.02,.75,.78,.66,44);
  apron(c,rectangle(fence,12.84,17.94,-8.08,4.5),'#a3927a');
}

export function bal80(c,r){
  const f=front(r,2,0),main=rectangle(f,0,13.6,-10.33,0),Y=levels(c.at,main).mean;
  const [a,b,,e]=solid(c,main,Y,3.57,'#98c9c1','plaster',.28,'#7a9086');
  c.collision.insert([main]);
  surface(c.plaster,a,0,8.72,.27,3.568,.009,'#c2e1d9');
  surface(c.plaster,a,8.72,13.6,.27,3.563,.013,'#9ad6c6');
  for(const [i,x] of [2.36,6.46].entries())light(c,a,x,1.338,1.435,1.49,2,3+i);
  for(const x of [2.27,5.03])light(c,b,x,1.31,1.05,1.42,2,5);
  light(c,e,3.35,1.22,1.38,1.52,2,0);
  const cap=paint('#8f3939'),ply=paint('#d0b488');
  const section=[[0,3.57],[1.77,6.52],[5.43,8.26],[13.6,3.57]];
  folded(c,a,b.length,section,cap,ply,cap,.41,0);
  recessed(c,a,section,1.965,5.11,3.77,6.47,1.37,ply,'#6c3c23');
  for(let x=.84;x<13.55;x+=1.13){
    const t=x<1.77?3.54+x*2.95/1.77:x<5.43?6.51+(x-1.77)*1.74/3.66:3.54+(13.6-x)*4.69/8.17;
    plane(c.b,a,x,x+.016,x>1.96&&x<5.11?6.47:3.57,t,.012,paint('#baa17f'));
  }
  light(c,a,6.71,4.91,1.24,1.48,1,4);
  const rust=paint('#a35934'),oak=paint('#d8985a'),p=a.point;
  for(const x of [1.96,5.11])block(c.b,a,x-.083,x+.083,3.685,6.575,-.174,.078,rust);
  for(const y of [3.744,4.644,6.488])block(c.b,a,1.92,5.15,y-.048,y+.05,-.094,.104,rust);
  c.detail(n=>{
    for(let i=0;i<16;i++){
      const x=2+i*.191;
      block(n,a,x-.024,x+.024,3.78,4.66,.011,.084,rust);
      for(const y of [3.956,4.403])block(n,a,x-.039,x+.039,y-.082,y+.081,.004,.085,oak);
      for(const sign of [1,-1])beam(n,p(x,sign>0?5.72:6.45,.036),p(x+.183,sign>0?6.45:5.72,.036),.033,.032,oak);
    }
    for(let j=0;j<25;j++){
      const x=5.48+j*.34,y=8.22-(x-5.43)*4.69/8.17;
      beam(n,p(x,y,0),p(x,y,.435),.074,.07,aged);
    }
  });
  block(c.b,a,8.71,13.58,3.38,3.565,.003,.067,aged);
  const wing=rectangle(f,2.05,12.43,-15.63,-10.33);
  const [,u,t,w]=solid(c,wing,Y,2.91,'#928679','plaster',.22);
  c.collision.insert([wing]);
  gable(c,wing,Y,2.91,1.28,'#999e9f','#8d8373',0,0,.23);
  boards(c,t,.225,2.86,'#806d54');
  entry(c,u,2.57,.314,.97,2.072,'#584432',0,true);
  light(c,w,3.28,1.12,1.05,1.13,2,1);
  flue(c,a,9.1,-8.48,5.13,7.38);
  flue(c,a,3.34,-13.89,3.15,5.14);
  const fence=sheet(c,[2011.6,1379.615],[1990.2,1374.4],1.885,'#a53737');
  gate(c,fence,11.58,4.01,1.885,'#8f3c35',true);
  const v=grade(c,fence);
  gas(c,[v(14.92,.086,.288),v(14.92,2.228,.288),v(15.03,2.33,.288),v(17.12,2.33,.288),v(17.12,2.33,-1.06),p(12.51,2.14,.134)],.04);
  gas(c,[p(.34,1.16,.13),p(9.23,1.16,.13),p(9.23,2.14,.13),p(12.51,2.14,.134)],.028);
  apron(c,rectangle(fence,11.28,16.86,-1.21,2.21),'#a29177');
  weeds(c,fence,1.14,10.3,.73,.77,.53,40);
  weeds(c,fence,17.59,21.42,.39,.52,.53,22);
}
