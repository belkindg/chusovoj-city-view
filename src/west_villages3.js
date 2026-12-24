// Верхнее Калино, Мартелово and the roadside courtyard at Поддувалье.
// Photographs and street locations are linked in west_villages3_views.
// Positive u runs to the viewer's left. Positive d is outside a wall.
import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';
import {col,chimney,faceAt,foundation,skin,window as sash,steps,label} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';
import {lettering} from './old_materials.js';

const cream=col('#e6e3d6'), chalk=col('#e5ecea'), grey=col('#8c8d85'),
  dark=col('#424646'),iron=col('#465358'),soil=col('#786855'),
  garnet=col('#8b3131'),red=col('#b82823'),gold=col('#c5a35f');
const xz=p=>[p[0],p[2]];
const centre=p=>p[0].map((_,i)=>p.reduce((v,q)=>v+q[i],0)/p.length);
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const rect=(batch,f,u,w,y,h,d,d1,color)=>block(batch,f,u-w/2,u+w/2,y,y+h,d,d1,col(color));
const at=(c,p,h=0)=>[p[0],c.at(...p)+h,p[1]];
const groundPoint=(c,f,u,d,h=0)=>at(c,xz(f.point(u,0,d)),h);
const offsetFrame=(f,u,d,w)=>wallFrame(xz(f.point(u,0,d)),xz(f.point(u+w,0,d)),f.point(u,0,d)[1]);
function layout(c,b) {
  const p=b.p, y=c.at(...centre(p)),faces=p.map((_,i)=>faceAt(p,i,y));
  return {p,y,faces,f:faces[b.front],bottom:foundation(c.at,p,y).bottom,high:b.height};
}

// Explicit intersecting roof sections keep the rear wing of the school
// and the returning wing of the old shop instead of roofing the bounding box.
function hip(c,f,l,r,back,front,y,rise,tint) {
  const along=r-l>front-back, r0=Math.min(r-l,front-back)*.47;
  const left=along?[l+r0,(front+back)/2]:[(l+r)/2,front-r0];
  const right=along?[r-r0,(front+back)/2]:[(l+r)/2,back+r0];
  const cc=col(tint),a=f.point(l,y,front),b=f.point(r,y,front);
  const d=f.point(r,y,back),e=f.point(l,y,back);
  const A=f.point(left[0],y+rise,left[1]),B=f.point(right[0],y+rise,right[1]);
  function facet(p0,p1,j,k) {
    const [x,_,z]=p0,dx=p1[0]-x,dz=p1[2]-z,len=Math.hypot(dx,dz);
    const tex=([u,h,v])=>[((u-x)*dx+(v-z)*dz)/len/2.08,(h-p0[1])/2.1];
    if(k)c.slate.quad(p0,p1,j,k,cc,[p0,p1,j,k].map(tex));
    else c.slate.face(p0,p1,j,cc,[p0,p1,j].map(tex));
  }
  if(along){
    facet(a,b,B,A);facet(b,d,B);facet(d,e,A,B);facet(e,a,A);
  }else{
    facet(a,b,A);facet(b,d,B,A);facet(d,e,B);facet(e,a,A,B);
  }
  for(const [p,q] of [[a,b],[b,d],[d,e],[e,a]]){
    c.b.quad(p,q,[q[0],q[1]-.158,q[2]],[p[0],p[1]-.158,p[2]],cc);
  }
  beam(c.detail,A,B,.098,.127,cc);
}

function shell(c,z,material,wall,foot,cap) {
  for(const f of z.faces) {
    plane(c.b,f,0,f.length,z.bottom,foot,0,grey);
    skin(material,f,0,f.length,foot,z.high,0,col(wall),2.11,1.93);
    plane(c.b,f,0,f.length,z.high-.135,z.high+.02,.021,col(cap));
    plane(c.detail,f,0,f.length,foot-.049,foot+.026,.04,col('#757671'));
  }
}

function doubleDoor(c,f,u,y,w,h,paint,glazing=false) {
  rect(c.detail,f,u,w+.23,y-.03,h+.17,-.019,.068,cream);
  for(const s of [-1,1]){
    const a=u+(s<0?-w/2:.021),b=a+w/2-.021;
    plane(c.detail,f,a,b,y,y+h,.087,col(paint));
    if(glazing)newtownPane(c.glass,f,a+.061,b-.061,y+.43,y+h-.09,.103,47+s,'entry');
    const v=u+s*.121;
    rect(c.fine,f,v,.052,y+.94,.335,.11,.166,chalk);
    if(!glazing)rect(c.fine,f,(a+b)/2,.193,y+1.48,.103,.091,.099,cream);
  }
}

function flag(c,f,u,y) {
  const P=f.point,A=P(u,y,.05),B=P(u,y+.93,1.27);
  beam(c.fine,A,B,.047,.047,iron);
  for(const [stripe,fill] of [chalk,col('#24589b'),col('#b12d2e')].entries()){
    const point=(k,j)=>P(u+.331*k,B[1]-A[1]+y-(stripe+j)*.273-.069*k+.059*Math.sin(k*1.67),
        1.27+.15*Math.sin(k*1.32));
    for(let k=0;k<4;k++) c.detail.quad(point(k,0),point(k+1,0),point(k+1,1),point(k,1),fill);
  }
}

function school(c,b) {
  // The canopy spans several bays. The double leaf sits towards the
  // right end of that canopy, aligned to the opening in the school fence.
  const z=layout(c,b),{f,faces,high}=z,q=f.point;
  shell(c,z,c.brick,'#bfb8a6',.77,'#75645a');
  const pitch=f.length/19,door=pitch*4.5;
  for(const [i,g] of faces.entries()){
    const gym=i===0||i===1||i===11;
    const count=i===5?19:Math.floor((g.length-.3)/(gym?3.9:3.31));
    for(let j=0;j<count;j++){
      const u=(j+.5)*g.length/count;
      for(let r=0;r<2;r++){
        if(i===5&&!r&&j===4)continue;
        if(gym&&r===0&&j%3!==1)continue;
        const w=Math.min(i===5?2.47:gym?2.55:2.29,g.length/count-.73);
        sash(c,g,u,r?5.01:1.42,w,2.18,41*j+389*i+r,
          {kind:'hall',sashes:3,trim:chalk});
        if(i===5){
          const y=r?5.01:1.42;
          for(const d of [-1,1]){
            const v=u+d*w/6;
            plane(c.fine,g,v-.047,v+.047,y,y+1.54,.093,chalk);
          }
        }
      }
    }
    for(const y of [3.98,4.225])plane(c.fine,g,0,g.length,y,y+.062,.027,col('#a99b83'));
    if(g.length>11)rect(c.detail,g,.24,.105,.42,high-.47,.031,.166,col('#a09b8b'));
  }
  doubleDoor(c,f,door,.825,2.04,2.55,'#515963');
  steps(c,f,20.37,.825,17.56,4.75,{landing:2.29,tread:.356,deck:'#88847c',edge:'#aaa69b'});
  rect(c.b,f,20.37,18.23,3.89,.31,-.05,3.24,'#703f34');
  rect(c.b,f,20.37,18.49,4.2,.118,-.08,3.33,'#9b4232');
  for(const x of [11.68,13.87,17.04,21.76,25.77,29.05]){
    beam(c.detail,q(x,.79,2.08),q(x,3.93,2.08),.107,.107,chalk);
    beam(c.fine,q(x,3.17,2.08),q(x,3.92,1.41),.055,.055,iron);
    beam(c.fine,q(x,3.19,2.08),q(x,3.9,2.8),.055,.055,iron);
  }
  for(const x of [13,18.4,24,28])rect(c.fine,f,x,.44,3.8,.076,1.57,1.79,cream);
  label(c,f,3*pitch,3.32,.061,'ШКОЛА',.742,.48,'#723837');
  // Satellite dish above the right end of the porch.
  const dish=(t,s=1)=>q(4*pitch+.397*s*Math.cos(t),5.25+.39*s*Math.sin(t),.373+.116*s-.121*s*Math.sin(t));
  beam(c.fine,q(4*pitch,5.11,.02),dish(0,0),.047,.061,iron);
  for(let i=0;i<14;i++)
    c.fine.face(dish(0,0),dish(i*Math.PI/7),dish((i+1)*Math.PI/7),col('#bdc5c5'));
  beam(c.fine,dish(Math.PI*1.5),q(4*pitch,5.2,.86),.031,.037,iron);
  flag(c,f,16.86,5.38);
  hip(c,f,-.35,64.88,-16.08,.43,high,3.38,b.roof);
  hip(c,f,44.48,64.92,-19.03,.42,high+.03,3.48,b.roof);
  hip(c,f,15.37,27.72,-26.2,-12.49,high,2.28,b.roof);
  hip(c,f,.66,27.68,-42.22,-23.82,high+.017,3.12,b.roof);
  for(const x of [door,46.78]){
    const h=high+1.17;
    c.b.face(q(x-1.13,h,-2.03),q(x+1.13,h,-2.03),q(x,h+1.46,-2.03),dark);
    for(const side of [-1,1]){
      c.b.quad(q(x+side*1.23,h,-1.86),q(x,h+1.55,-1.86),
        q(x,h+1.55,-6.84),q(x+side*1.23,h,-5.31),garnet);
      beam(c.detail,q(x+side*1.19,h,-1.85),q(x,h+1.53,-1.85),.11,.12,soil);
    }
    for(let j=0;j<6;j++){
      const w=.86-j*.133;
      plane(c.fine,f,x-w,x+w,h+.18+j*.142,h+.224+j*.142,-2.01,grey);
    }
  }
  for(const x of [6.42,36.75,53.65]){
    rect(c.b,f,x,.52,high+1.89,1.64,-8.35,-7.77,'#86433b');
    rect(c.detail,f,x,.69,high+3.5,.136,-8.42,-7.69,iron);
  }
}

function stoneShop(c,b) {
  // The two wings meet at a right angle over the bakery-side approach.
  const z=layout(c,b),{f,faces,high}=z;
  shell(c,z,c.plaster,b.wall,.42,cream);
  hip(c,f,-.35,27.55,-11.53,.38,high,3.0,'#784d43');
  hip(c,f,14.03,27.63,-27.23,-4.7,high+.007,3.32,'#81584e');
  for(const [i,g]of faces.entries()){
    const count=i===4?9:Math.round(g.length/3.18);
    for(let j=0;j<count;j++){
      const u=g.length*(j+.5)/count;
      for(let level=0;level<2;level++){
        if(!level&&i===4&&j===4)continue;
        const base=level?4.73:1.04;
        sash(c,g,u,base,1.45,1.93,214*i+13*j+level,
          {kind:level?'room':'shop',sashes:2,civic:true,trim:cream});
        if(level) for(let k=0;k<6;k++){
          const p=t=>g.point(u-.96*Math.cos(t),base+2.03+.326*Math.sin(t),.117);
          beam(c.fine,p(Math.PI*k/6),p(Math.PI*(k+1)/6),.082,.104,cream);
        }
      }
    }
    plane(c.b,g,0,g.length,3.73,3.98,.047,cream);
    plane(c.b,g,0,g.length,7.16,7.52,.064,cream);
    for(const u of [.22,g.length-.22])rect(c.detail,g,u,.38,.47,6.76,.038,.145,'#e1decf');
  }
  const door=f.length/2;
  doubleDoor(c,f,door,.44,1.87,2.38,'#6f5346',true);
  steps(c,f,door,.44,3.3,2.61,{landing:1.06});
  rect(c.detail,f,door,3.86,3.04,.16,-.02,1.91,garnet);
  label(c,f,door,3.35,1.88,'ПРОДУКТЫ',3.71,.515,'#883629');
  label(c,f,door+2.1,2.4,.16,'31',.45,.29);
}


function panelSkin(c,f,l,r,low,hi,d,paint){
  const shade=col(paint).clone().multiplyScalar(.7);
  plane(c.b,f,l,r,low,hi,d,col(paint));
  const n=Math.max(1,Math.round((r-l)/1.265));
  for(let i=1;i<n;i++){
    const x=l+i*(r-l)/n;
    plane(c.fine,f,x-.011,x+.011,low,hi,d+.008,shade);
  }
  for(let y=low+1.131;y<hi;y+=1.131)plane(c.fine,f,l,r,y-.01,y+.01,d+.011,shade);
}

function curtain(c,f,l,r,y,h,d,n,tint=null) {
  plane(c.detail,f,l-.103,r+.103,y-.098,y+h+.078,d+.024,chalk);
  for(let j=0;j<n;j++){
    const a=l+(r-l)*j/n,b=l+(r-l)*(j+1)/n;
    newtownPane(c.glass,f,a+.037,b-.037,y,y+h,d+.046,305+j+l*62,'hall',tint);
  }
  plane(c.detail,f,l-.029,r+.03,y+h*.495-.032,y+h*.495+.044,d+.07,chalk);
  block(c.fine,f,l-.12,r+.11,y-.126,y-.066,d,d+.177,grey);
}

function culture(c,b) {
  // Regional accessibility photographs show both solid entrances and
  // the lift tower. A later winter photo records the new violet facing.
  const z=layout(c,b),{f,high,faces,bottom}=z,P=f.point;
  const purple=col('#886ea3'), light=col('#cbcbcd'), plum=col('#6e548c');
  const face=offsetFrame(f,-13.39,-6.146,47.26);
  for(const [i,g]of faces.entries()){
    const top=i===3||i===4||i===5?3.52:high;
    plane(c.b,g,0,g.length,bottom,.49,0,dark);
    panelSkin(c,g,0,g.length,.49,top,.007,purple);
    plane(c.detail,g,0,g.length,top-.067,top+.03,.028,light);
  }
  const boxTop=(l,r,d,d1,y,h,tint)=>{
    block(c.b,f,l,r,y,y+h,d,d1,tint);
    block(c.detail,f,l-.075,r+.075,y+h-.025,y+h+.08,d-.075,d1+.075,grey);
  };
  boxTop(-13.39,33.86,-33.51,-6.14,high-.098,.121,col('#858790'));
  boxTop(-.04,10.17,-6.2,.037,3.42,.131,plum);
  panelSkin(c,f,-.05,10.16,3.48,high,-6.121,purple);
  // Projection at the west side, rear service tower and antenna rail.
  boxTop(27.28,34.12,-22.43,-15.62,.32,10.57,light);
  boxTop(22.02,28.18,-27.22,-17.55,7.69,4.07,light);
  boxTop(-8.73,-5.43,-20.87,-9.38,7.92,.68,grey);
  panelSkin(c,f,27.31,34.11,.62,10.87,-15.59,light);
  const sidePanel=offsetFrame(f,34.135,0,.1);
  const west=wallFrame(xz(sidePanel.point(0,0,-15.63)),xz(sidePanel.point(0,0,-22.47)),z.y);
  panelSkin(c,west,0,west.length,.49,10.88,.017,light);
  const side=faces[7];
  for(const u of [1.48,3.27,5.06,8.21]){
    sash(c,side,u,4.89,1.17,2.08,360+u*5,{kind:'hall',sashes:1,trim:chalk});
    if(u<4)sash(c,side,u,2.02,1.2,1.25,443+u,{kind:'hall',sashes:1,trim:chalk});
  }
  for(let i=0;i<5;i++){
    const x=19.52+1.56*i;
    sash(c,side,x,4.88,1.14,2.04,391+i,{kind:'hall',sashes:1,trim:chalk});
    sash(c,side,x,1.94,1.16,1.19,148+i,{kind:'hall',sashes:1,trim:chalk});
  }
  for(const [i,g]of [[0,faces[0]],[1,faces[1]]]){
    const n=i===0?18:9;
    for(let k=0;k<n;k++){
      const x=(k+.5)*g.length/n;
      sash(c,g,x,4.84,1.4,2.07,913+k*21,{kind:'hall',sashes:2});
      if(k!==2)sash(c,g,x,1.33,1.52,1.66,133+k*41,{kind:'hall',sashes:2});
      else doubleDoor(c,g,x,.42,1.65,2.12,'#6c757a');
    }
  }
  for(let i=0;i<29;i++){
    const u=(i+.5)*(face.length-.53)/29+.28;
    sash(c,face,u,4.89,1.136,2.076,83+i*97,{kind:'hall',sashes:1,trim:chalk});
  }
  const ruby=col('#cc7892');
  curtain(c,face,41.85,46.37,1.93,1.23,.03,6);
  for(let k=0;k<3;k++)curtain(c,face,24.63+5.68*k,29.63+5.68*k,1.18,1.95,.026,6,ruby);
  curtain(c,face,7.54,12.74,1.23,1.86,.032,6);
  curtain(c,face,1.07,6.65,1.23,1.86,.027,6);
  // Public entrances to the hall, post office, and library.
  for(const u of [2.98,7.13]){
    doubleDoor(c,f,u,.252,1.91,2.25,'#306362',false);
    steps(c,f,u,.252,3.45,1.87,{landing:1.08,deck:'#99978f'});
  }
  rect(c.b,f,5.05,10.51,3.39,.23,-.02,.61,light);
  label(c,f,5.05,3.02,.144,'ВЕРХНЕКАЛИНСКИЙ ДОМ КУЛЬТУРЫ',9.7,.66,'#eeeae0','#7c3144');
  label(c,f,5.03,1.92,.071,'БИБЛИОТЕКА 10',1.48,.353,'#304967');
  label(c,f,9.11,1.81,.08,'ПОЧТА РОССИИ',1.53,.345,'#25539c');
  doubleDoor(c,west,3.21,.32,1.82,2.18,'#535958',true);
  label(c,west,3.21,2.97,.088,'СБЕРБАНК',3.63,.49,'#287b5c');
  for(const u of [3,15,26,38,45]){
    beam(c.detail,face.point(u,7.88),face.point(u,8.38,.68),.07,.08,iron);
    rect(c.detail,face,u,.51,8.28,.16,.53,.94,dark);
  }
  for(const [u,d,h] of [[29.29,-19.17,2.8],[32.38,-19.62,1.96],[23.24,-22.57,1.9]]){
    const y=u<26?11.71:10.86;
    beam(c.b,P(u,y,d),P(u,y+h,d),.061,.064,iron);
    rect(c.detail,f,u,.23,y+h*.41,h*.48,d-.117,d+.131,grey);
  }
  for(const u of [17.01,17.65])beam(c.fine,P(u,.62,-33.71),P(u,8.77,-33.71),.043,.043,iron);
  for(let k=0;k<24;k++)beam(c.fine,P(17.01,.86+k*.32,-33.71),P(17.65,.86+k*.32,-33.71),.04,.04,iron);

  // Red heart visible from the crossroads in front of the club.
  const origin=xz(P(28,0,-2.15));
  const sign=wallFrame(origin,xz(P(31,0,-2.15)),c.at(...origin));
  const outline=[[-.91,1.06],[-.87,1.34],[-.6,1.55],[-.27,1.54],[0,1.29],
    [.25,1.55],[.64,1.53],[.91,1.31],[.92,.96],[.65,.61],[0,.09],[-.64,.59]];
  for(let j=0;j<outline.length;j++){
    const a=outline[j],b=outline[(j+1)%outline.length];
    c.detail.face(sign.point(0,.91,.036),sign.point(...a,.036),sign.point(...b,.036),red);
    c.detail.quad(sign.point(...a,-.13),sign.point(...b,-.13),sign.point(...b,.036),sign.point(...a,.036),garnet);
  }
  lettering(c.letters,sign,'Я',0,1.01,.063,.59,.58,'#fffbef');
  label(c,sign,0,.36,.119,'ВЕРХНЕЕ КАЛИНО',2.26,.282,'#f0efe4','#9b342c');
  rect(c.detail,sign,0,2.24,-.27,.41,-.28,.24,grey);
}


function post(c,face,u,d){
  const [x,,z]=face.point(u,0,d);
  const e=face.point(u+.055,0,d+.999),f=wallFrame([x,z],xz(e),c.at(x,z));
  rect(c.detail,f,0,.17,-.25,4.43,-.089,.089,grey);
  label(c,f,0,4.26,.02,'ЕРМАК',2.33,.71,'#f2d7ae','#a9311d');
  for(const [i,s] of ['УФА 575 КМ','ВОЛГОГРАД 1788 КМ','АСТРАХАНЬ 2228 КМ',
    'СОЧИ 2199 КМ','СЕВАСТОПОЛЬ 3068 КМ'].entries()){
    const h=1.24+.526*i;
    rect(c.detail,f,0,1.42,h,.319,.08,.123,'#6c472d');
    c.detail.face(f.point(.71,h,.123),f.point(.9,h+.16,.123),f.point(.71,h+.319,.123),soil);
    lettering(c.letters,f,s,0,h+.162,.139,1.33,.154,'#f2d5a1');
  }
}

function cafe(c,b){
  const z=layout(c,b),{f,high,faces}=z,P=f.point,w=f.length,m=w/2;
  const stone=col('#d0ccc2'),blue=col('#315e63'),paint=col('#526875');
  // One continuous glazed gable with lime curtains. The dark entrance is
  // offset towards the right under the same roof as the dining room.
  const rise=3.05,color=col('#615960');
  for(const [i,g]of faces.entries()){
    plane(c.b,g,0,g.length,z.bottom,.57,0,grey);
    if(i===2){
      plane(c.b,g,0,w,.57,high,0,blue);
      c.b.face(P(0,high),P(w,high),P(m,high+rise),blue);
      continue;
    }
    skin(c.plaster,g,0,g.length,.57,high,0,stone);
    if(i===0){
      c.b.face(g.point(0,high),g.point(g.length,high),g.point(g.length/2,high+rise),stone);
      doubleDoor(c,g,3.86,.42,2.02,2.26,paint);
      continue;
    }
    for(let j=0;j<9;j++){
      const x=g.length*(j+.5)/9;
      const u=i===1?x:g.length-x;
      if(u>25){
        newtownPane(c.glass,g,x-1.5,x+1.5,.68,3.49,.049,j+9*i,'shop');
        plane(c.detail,g,x-.044,x+.044,.61,3.52,.061,cream);
      }else if(j!==6)sash(c,g,x,1.33,1.59,1.76,j+39*i,{sashes:2,kind:'hall'});
      else doubleDoor(c,g,x,.44,1.81,2.23,paint,true);
      rect(c.detail,g,j*g.length/9,.19,.39,high-.38,-.02,.14,grey);
    }
  }
  const edge=[0,w*.25,w*.5,w*.75,w];
  for(let j=0;j<4;j++){
    const a=edge[j]+.12,d=edge[j+1]-.12;
    const top=x=>high+rise*(1-Math.abs(x-m)/m)-.12;
    c.b.quad(P(a,3.31,.056),P(d,3.31,.056),P(d,top(d),.056),P(a,top(a),.056),
      col(j===0||j===3?'#356672':'#225867'));
    if(j===1){
      doubleDoor(c,gOffset(f,.024),w*.375,.57,1.83,2.531,'#405357',true);
      for(const side of [-1,1]){
        const x=w*.375+side*1.218;
        plane(c.detail,f,x-.236,x+.236,.59,3.12,.083,col('#2b4745'));
      }
    }else{
      for(let k=0;k<2;k++){
        const l=a+k*(d-a)/2,r=a+(k+1)*(d-a)/2;
        plane(c.b,f,l,r,.58,3.12,.055,col('#66878a'));
        // Long fabric folds and the reflection across their upper half.
        for(let n=0;n<13;n++){
          const p=l+n*(r-l)/13,t=p+(r-l)/13;
          plane(c.detail,f,p,t,.63+.04*(n%2),2.91,.066,
            col(['#aabd63','#93ac53','#a7c165','#87a863'][(n+j)%4]));
          plane(c.fine,f,p,t,2.87-.34*Math.cos((p-2)*1.6)-.42,
            2.92,.079,col(['#b8c976','#c1cf8d','#bbc886'][n%3]));
        }
        rect(c.detail,f,r,.066,.55,2.68,.081,.116,lightGrey);
      }
    }
    rect(c.detail,f,(a+d)/2,.055,3.29,top((a+d)/2)-3.29,.063,.119,paint);
  }
  for(const x of edge){
    const top=high+rise*(1-Math.abs(x-m)/m);
    rect(c.b,f,x,.22,.51,top-.5,.089,.269,paint);
    rect(c.detail,f,x,.201,.58,2.68,.144,.29,grey);
  }
  rect(c.b,f,m,w+.18,3.13,.207,.072,.24,paint);
  rect(c.b,f,m,w+.18,.52,.109,.069,.21,cream);
  // The roof has a pronounced overhang at the two exposed gables.
  for(const end of [-1,1]){
    const x=m+(m+1.28)*end,h=high-rise*1.28/m;
    c.slate.quad(P(x,h,1.26),P(m,high+rise,1.26),P(m,high+rise,-31.91),P(x,h,-31.91),
      color,[[0,0],[2.7,0],[2.7,16],[0,16]]);
    for(const d of [1.15,-31.83]){
      beam(c.b,P(m,high+rise-.123,d),P(x,h-.12,d),.265,.322,cream);
      beam(c.detail,P(m,high+rise+.035,d),P(x,h+.035,d),.173,.086,dark);
    }
    beam(c.b,P(x,h-.081,1.24),P(x,h-.081,-31.91),.21,.163,dark);
    for(let n=0;n<10;n++){
      const d=1.04-n*3.56;
      beam(c.detail,P(m+end*(m-.19),high-.047,d),P(x,h-.084,d),.133,.192,grey);
    }
  }
  for(const [s,h,len,r]of [['КАФЕ',6.35,2.14,.56],['ЕРМАК',5.56,4.08,.86]]){
    lettering(c.letters,f,s,m,h,.292,len+.14,r+.106,'#fff0ce');
    lettering(c.letters,f,s,m,h,.325,len,r,'#bd2222');
  }
  steps(c,f,m,.56,17.3,4.33,{landing:1.49,tread:.47,deck:'#a6a9a6',edge:'#d6d5cb'});
  for(const side of [-1,1]){
    const a=groundPoint(c,f,m+side*8.18,1.04);
    const g=offsetFrame(f,m+side*8.18,1.04,1);
    const start=a[1]-z.y;
    rect(c.detail,g,0,1.63,start-.47,.92,-1.02,.91,grey);
    rect(c.fine,g,0,1.46,start+.43,.11,-.92,.84,soil);
    for(let i=0;i<8;i++)
      rect(c.fine,g,(i-3.5)*.16,.169,start+.53,.15+(i%3)*.067,-.21,.169,i%2?'#cb8e41':'#987339');
  }
  post(c,f,6.2,7.36);
}
const lightGrey=col('#afb9b8');
function gOffset(f,d){
  return offsetFrame(f,0,d,f.length);
}
function motel(c,b){
  const z=layout(c,b),{faces,f,high}=z,roof=col('#6f3930'),line=col('#485c64');
  shell(c,z,c.boards,'#d5dede',.34,line);
  for(const [i,g] of faces.entries()){
    plane(c.b,g,0,g.length,2.96,3.134,.045,line);
    const count=i%2?3:6;
    for(let j=0;j<count;j++){
      const u=(j+.5)*g.length/count;
      if(i===2&&j===3){
        doubleDoor(c,g,u,.38,1.66,2.32,'#55717a',true);
        steps(c,g,u,.38,3.55,2.32,{landing:1.01});
      }else sash(c,g,u,1,1.44,1.69,210*j+i,{sashes:2,trim:chalk});
      sash(c,g,u,3.62,1.46,1.13,701*j+3*i,{sashes:2,trim:chalk});
      rect(c.detail,g,u-.89,.112,.33,high-.32,.019,.101,line);
      rect(c.detail,g,u+.887,.112,.34,high-.32,.019,.101,line);
    }
  }
  const P=f.point,w=f.length,depth=faces[1].length;
  for(const g of [faces[1],faces[3]]){
    c.b.face(g.point(0,high),g.point(g.length,high),g.point(g.length*.5,high+2.61),cream);
  }
  for(const d of [.88,-depth-.88]){
    c.slate.quad(P(-.96,high-.32,d),P(w+.96,high-.32,d),P(w+.96,high+2.61,-depth/2),
      P(-.96,high+2.61,-depth/2),roof,[[0,0],[10.7,0],[10.7,3],[0,3]]);
    beam(c.b,P(-.94,high-.32,d),P(w+.94,high-.32,d),.261,.219,dark);
  }
  for(const x of [7.02,13.76]){
    rect(c.b,f,x,.55,high+2.09,1.49,-6.06,-5.51,'#ad876d');
    rect(c.fine,f,x,.669,high+3.56,.186,-6.102,-5.419,dark);
  }
  for(const x of [8.3,10.5,12.7])beam(c.detail,P(x,high+1.04,-3.02),P(x,high+2.33,-3.02),.076,.076,dark);
  label(c,f,w/2,high+2,-3.01,'МОТЕЛЬ',5.72,1.05,'#57332b','#ff6e27');
}


// Painted sidelines sit on the same ground samples as the playing surface.
function pitch(c,a,b,width,school){
  const f=wallFrame(a,b,0),L=f.length;
  const v=(x,d,h=0)=>groundPoint(c,f,x,-d,h);
  const paint=col(school?'#e4e4d9':'#d4d3bb');
  function stripe(p,q,w=.106){
    const dx=q[0]-p[0],dd=q[1]-p[1],n=Math.hypot(dx,dd);
    if(n<.01)return;
    const count=Math.ceil(n/1.36);
    const P=(i,side)=>v(p[0]+dx*i/count+dd*side*w*.5/n,p[1]+dd*i/count-dx*side*w*.5/n,school?.104:.061);
    for(let i=0;i<count;i++)c.detail.quad(P(i,-1),P(i,1),P(i+1,1),P(i+1,-1),paint);
  }
  function ring(x,y,r,start=0,end=2*Math.PI){
    const n=Math.max(17,Math.ceil((end-start)*r*2.2));
    const point=j=>[x+r*Math.cos(start+(end-start)*j/n),y+r*Math.sin(start+(end-start)*j/n)];
    for(let j=0;j<n;j++)stripe(point(j),point(j+1));
  }
  if(school){
    const navy=col('#39485d');
    for(let i=0;i<18;i++)for(let j=0;j<12;j++){
      const P=(k,l)=>v(k*L/18,l*width/12,.069);
      c.b.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),navy);
    }
  }
  const margin=school?1.19:1.87,top=width-margin;
  for(const d of [margin,top])stripe([margin,d],[L-margin,d]);
  stripe([L/2,margin],[L/2,top]);
  ring(L/2,width/2,school?1.88:4.15);
  for(const sign of [1,-1]){
    const edge=sign>0?margin:L-margin;
    const inner=edge+sign*(school?5.54:9.3),half=school?2.45:7.15;
    stripe([edge,margin],[edge,top]);
    for(const s of [-1,1])stripe([edge,width/2+s*half],[inner,width/2+s*half]);
    stripe([inner,width/2-half],[inner,width/2+half]);
    if(school){
      ring(inner,width/2,1.81);
      ring(edge,width/2,6.09,sign>0?-Math.PI/2:Math.PI/2,sign>0?Math.PI/2:1.5*Math.PI);
      const base=v(edge-.64*sign,width*.5,-.15);
      const T=(x,d,h)=>{
        const p=v(edge+x*sign,width*.5+d);
        p[1]=base[1]+.15+h;return p;
      };
      beam(c.detail,base,T(-.64,0,3.51),.122,.122,iron);
      beam(c.detail,T(-.64,0,3.42),T(.91,0,3.42),.103,.104,iron);
      c.detail.quad(T(.86,-.91,2.89),T(.86,.91,2.89),T(.86,.91,4.03),T(.86,-.91,4.03),cream);
      const arc=i=>T(1.14+.23*Math.cos(i*Math.PI/7),.23*Math.sin(i*Math.PI/7),3.05);
      for(let i=0;i<14;i++)beam(c.fine,arc(i),arc(i+1),.032,.032,red);
    }else{
      const base=v(edge,width/2);
      const P=(d,y,x=0)=>{
        const p=v(edge+x,width/2+d);
        p[1]=base[1]+y;return p;
      };
      for(const s of [-1,1]){
        const foot=v(edge,width/2+s*2.69,-.23);
        beam(c.detail,foot,P(s*2.69,2.29),.121,.117,chalk);
        beam(c.detail,P(s*2.69,2.23),P(s*2.69,1.92,-sign*.89),.069,.069,chalk);
        beam(c.fine,P(s*2.69,1.9,-sign*.89),v(edge-sign*1.09,width/2+s*2.69,-.05),.061,.06,grey);
      }
      beam(c.detail,P(-2.69,2.29),P(2.69,2.29),.114,.114,chalk);
      for(let i=0;i<19;i++){
        const d=2.69*(i/9-1);
        const p=P(d,2.27),q=v(edge-sign*1.06,width/2+d,.15);
        c.fine.quad(p,q,[q[0]+.018,q[1],q[2]+.012],[p[0]+.018,p[1],p[2]+.012],cream);
      }
    }
  }
}
function play(c,p,u,d) {
  const f=wallFrame(xz(p.point(u,0,d)),xz(p.point(u+1,0,d)),0);
  const A=(x,z,h)=>groundPoint(c,f,x,z,h);
  const paints=[col('#367181'),col('#d3a34d'),col('#b65341')];
  for(const x of [-2.32,2.32]){
    for(const z of [-1.05,1.05])
      beam(c.detail,A(x,z,-.14),A(x,0,2.56),.09,.09,paints[0]);
    beam(c.detail,A(x,-.56,1.11),A(x,.56,1.11),.055,.055,paints[2]);
  }
  beam(c.detail,A(-2.5,0,2.56),A(2.5,0,2.56),.133,.133,paints[1]);
  for(const x of [-1.05,1.05]){
    for(const e of [-.35,.35])beam(c.fine,A(x+e,0,.49),A(x+e,0,2.53),.025,.025,iron);
    beam(c.detail,A(x-.37,0,.49),A(x+.37,0,.49),.398,.092,paints[2]);
  }
  const y=A(4,-6,0)[1];
  const B=(x,z,h)=>{const a=A(x,z,0);a[1]=y+h;return a};
  for(const x of [3,4.34])for(const z of [-6.56,-5.22])
    beam(c.detail,A(x,z,-.19),B(x,z,2.84),.12,.12,paints[0]);
  for(let i=0;i<4;i++){
    const x=[2.62,4.72,4.72,2.62],z=[-6.97,-6.97,-4.82,-4.82];
    c.b.face(B(x[i],z[i],2.78),B(x[(i+1)%4],z[(i+1)%4],2.78),B(3.67,-5.89,3.72),paints[2]);
  }
  c.b.quad(B(3,-6.56,1.22),B(4.34,-6.56,1.22),B(4.34,-5.22,1.22),B(3,-5.22,1.22),paints[1]);
  const end=A(3.67,-2.85,.19);
  const C=(x,z)=>{const p=A(x,z);p[1]=end[1];return p};
  c.detail.quad(B(3.21,-5.23,1.24),B(4.13,-5.23,1.24),C(4.13,-2.85),C(3.21,-2.85),paints[1]);
  for(const x of [3.19,4.15]){
    beam(c.detail,B(x,-5.27,1.35),C(x,-2.85),.092,.151,paints[2]);
    beam(c.fine,A(x,-7.54,-.14),B(x,-6.56,1.28),.079,.078,paints[0]);
  }
  for(let j=0;j<5;j++)beam(c.fine,B(3.19,-6.6-.19*j,1.16-.217*j),B(4.15,-6.6-.19*j,1.16-.217*j),.07,.067,paints[1]);
}

function grounds(cell,plan) {
  const club=plan.buildings.find(b=>b.id==='483875112');
  const c=cell(...centre(club.p)),z=layout(c,club);
  const f=z.f,p=(u,d)=>xz(f.point(u,0,d));
  // The two wide goals face each other across the open green below the club.
  pitch(c,p(40,17),p(-40,17),33,false);
  play(c,f,-35,-9);
  const s=cell(-8688,-2141);
  pitch(s,[-8670.9,-2150.3],[-8688.6,-2125.5],19.2,true);
  // Painted pickets at the kindergarten and low, isolated sandpit curb.
  const yard=wallFrame([-8745.4,-1992.37],[-8741.8,-1989.65],0);
  const P=(x,z,h)=>groundPoint(c,yard,x,z,h);
  for(const z of [-.83,2.87])beam(c.detail,P(-.85,z,.173),P(5.76,z,.173),.19,.244,col('#cb9151'));
  for(const x of [-.85,5.76])beam(c.detail,P(x,-.83,.173),P(x,2.87,.173),.19,.244,col('#9b6c48'));
  // A shade roof by the children's garden.
  const g=wallFrame([-8729.21,-2008.52],[-8722.71,-2003.51],0);
  for(const x of [0,3.21,6.31])for(const d of [0,3.64]){
    beam(c.detail,groundPoint(c,g,x,d,-.14),groundPoint(c,g,x,d,2.7-d*.072),.098,.1,col('#32778c'));
  }
  for(let k=0;k<5;k++){
    const a=1.38*k-.28,b=a+1.38;
    c.b.quad(groundPoint(c,g,a,-.27,2.78),groundPoint(c,g,b,-.27,2.78),
      groundPoint(c,g,b,3.91,2.45),groundPoint(c,g,a,3.91,2.45),k%2?gold:col('#38829c'));
  }
}


function memorial(c) {
  // Local photograph, Уральский следопыт 09/2017, p.38. The obelisk is
  // by the bakery in the tree belt. The exact offset within it is estimated.
  const f=wallFrame([-8657,-1801],[-8664.86,-1807.18],c.at(-8657,-1801));
  const P=f.point,stone=col('#c5c8c0'),tablet=col('#494845');
  const bronze=col('#786345'),edge=col('#989b91');
  for(const [w,t,y,h]of [[3.47,2.92,-.57,.82],[2.58,2.19,.25,.17],[1.92,1.59,.42,.14]]){
    rect(c.b,f,0,w,y,h,-t*.5,t*.5,stone);
  }
  rect(c.b,f,-.19,1.06,.56,5.74,-.31,.16,stone);
  const a=P(-.72,6.29,.16),b=P(.34,6.29,.16),q=P(.34,6.76,.16);
  const rear=p=>{const v=P(0,0,-.47),o=P(0,0,0);return p.map((x,i)=>x+v[i]-o[i])};
  c.b.face(a,b,q,stone);c.b.face(rear(q),rear(b),rear(a),stone);
  c.b.quad(a,q,rear(q),rear(a),stone);
  c.b.quad(q,b,rear(b),rear(q),stone);
  rect(c.b,f,.45,1.19,.52,3.27,-.4,.548,stone);
  rect(c.detail,f,.44,.61,2.52,.92,.543,.583,tablet);
  label(c,f,.44,2.11,.565,'1941-1945',.92,.35,'#383735','#efd999');
  for(let i=0;i<7;i++)plane(c.fine,f,.24,.66,2.6+.111*i,2.619+.111*i,.591,gold);
  // Low-relief bronze bust under the rim of the helmet.
  const translate=(x,y,d)=>P(.46+x,3.74+y,.26+d);
  function tier(r0,r1,h0,h1,d0,d1,paint){
    const a=(i,r,h,d)=>translate(r*Math.cos(Math.PI*i/7),h,d*Math.sin(Math.PI*i/7));
    for(let i=0;i<14;i++)c.detail.quad(a(i,r0,h0,d0),a(i+1,r0,h0,d0),a(i+1,r1,h1,d1),a(i,r1,h1,d1),paint);
  }
  tier(.43,.52,.04,.13,.24,.27,bronze);
  tier(.52,.185,.13,.28,.27,.159,bronze);
  tier(.16,.205,.29,.34,.19,.208,bronze);
  tier(.205,.294,.34,.61,.208,.257,bronze);
  tier(.294,.31,.61,.82,.257,.271,bronze);
  tier(.36,.333,.82,.96,.33,.31,bronze);
  tier(.333,.23,.96,1.122,.31,.25,bronze);
  tier(.23,.036,1.122,1.18,.25,.04,bronze);
  c.detail.face(translate(-.044,.49,.24),translate(.045,.49,.24),translate(0,.68,.347),bronze);
  for(const s of [-1,1])beam(c.fine,translate(.059*s,.64,.25),translate(.178*s,.65,.223),.028,.026,dark);

  // Nine name slabs and a tenth dedication slab on a separate low wall.
  // No invented family names.
  for(let i=0;i<10;i++){
    const u=-3.27-i*.803,Y=groundPoint(c,f,u,-.87)[1]-P(0,0,0)[1];
    rect(c.b,f,u,.817,Y-.16,2.29,-1.036,-.664,edge);
    rect(c.detail,f,u,.611,Y+.38,1.49,-.67,-.612,stone);
    const ink=i===9?garnet:grey;
    for(let j=0;j<(i===9?7:16);j++){
      const y=Y+.51+j*(i===9?.193:.083);
      plane(c.fine,f,u-.187,u+.193-.024*(j%4),y,y+(i===9?.064:.017),-.593,ink);
    }
  }
  const chain=[[-2.39,-.71],[-2.39,1.43],[-2.39,3.38],[0,3.38],[2.39,3.38],[2.39,1.43],[2.39,-.71]];
  for(let i=0;i<chain.length;i++){
    const [x,d]=chain[i],a=groundPoint(c,f,x,d,.57);
    beam(c.detail,groundPoint(c,f,x,d,-.1),a,.058,.057,iron);
    if(!i)continue;
    const b=groundPoint(c,f,...chain[i-1],.57);
    const at=t=>{const v=mix(a,b,t);v[1]-=.74*t*(1-t);return v};
    for(let j=0;j<5;j++)beam(c.fine,at(j/5),at((j+1)/5),.026,.026,dark);
  }
}

function stop(c,[p,n,canopy]) {
  const [x,z]=p,y=c.at(x,z);
  const f=wallFrame(p,[x-n[1],z+n[0]],y);
  const P=f.point;
  const u=canopy?-2.9:-1.17;
  beam(c.detail,P(u,-.38,0),P(u,3.31,0),.084,.084,grey);
  rect(c.detail,f,u,.68,2.36,.963,-.046,.05,'#285697');
  rect(c.fine,f,u,.56,2.58,.632,.047,.062,cream);
  rect(c.fine,f,u,.44,2.78,.22,.064,.076,iron);
  for(const k of [-.125,0,.125])rect(c.fine,f,u+k,.092,2.89,.075,.077,.085,chalk);
  for(const k of [-.14,.14])rect(c.fine,f,u+k,.071,2.746,.052,.077,.086,dark);
  if(!canopy)return;
  rect(c.b,f,0,5.13,2.66,.155,-1.26,1.28,grey);
  rect(c.b,f,0,4.71,-.42,3.1,-1.07,-.94,'#bbbaae');
  for(const s of [-1,1]){
    rect(c.b,f,s*2.29,.14,-.34,3,-1.04,.82,'#b6b2a8');
    rect(c.detail,f,s*2.28,.16,-.05,1.21,.81,.88,'#687b7c');
  }
  rect(c.detail,f,0,3.33,.436,.084,-.94,-.43,'#856043');
  for(const x1 of [-1.2,1.2])rect(c.detail,f,x1,.08,-.25,.69,-.56,-.46,iron);
  label(c,f,0,2.59,1.25,'ВЕРХНЕЕ КАЛИНО',3.85,.403,'#315a84');
}

// Timber and board stacks are kept on the two industrial aprons.
function stack(c,x,z,angle,w,d,h,logs){
  const t=angle*Math.PI/180,f=wallFrame([x,z],[x+Math.cos(t),z+Math.sin(t)],c.at(x,z));
  if(!logs){
    rect(c.b,f,0,w,-.23,h+.23,-d/2,d/2,'#bf9969');
    for(let i=0;i<h;i+=.23)for(const sign of [-1,1])
      plane(c.detail,f,-w/2,w/2,i,i+.026,sign*(d/2+.026),soil);
    for(const a of [-.36,.36])rect(c.detail,f,w*a,.096,-.24,h+.27,-d/2-.02,d/2+.02,'#59584d');
    return;
  }
  for(let i=0;i<6;i++)for(let j=0;j<8-i;j++){
    const s=((j+.5*i)-3.5)*d/8,y=(i+.36)*h/6;
    const fill=col(['#8a6848','#9e7752','#926f49'][(i+j)%3]);
    const P=f.point,r=Math.min(d/16,h/12);
    beam(c.detail,P(-w/2,y,s),P(w/2,y,s),r*1.98,r*1.88,fill);
    for(const sign of [1,-1]){
      const x=sign*(w*.5+.014);
      c.fine.quad(P(x,y-r*.71,s-.77*r),P(x,y+r*.71,s-.77*r),
        P(x,y+r*.71,s+.77*r),P(x,y-r*.71,s+.77*r),col('#c8ac7a'));
    }
  }
}
// The front plane of the gable coincides with the perimeter. A separate
// eave, verge and soffit project over the end wall. The same construction
// is used for the three very different roof pitches in the photographs.
function endRoof(c,z,rise,paint,sheet,trim,vertical=false,patch=false) {
  const {f,faces,high}=z, P=f.point, i=faces.indexOf(f), w=f.length;
  const depth=faces[(i+1)%4].length, middle=w/2, over=.42, run=middle+over;
  sheet=col(sheet); paint=col(paint); trim=col(trim);
  const r=(a,s,t,d=0)=>P(middle+s*run*(1-t),high+rise*t+d,a);
  const top=high+rise;
  for(const [g,front] of [[f,.36],[faces[(i+2)%4],.36]]){
    const p=g.point,l=g.length;
    const U=(u,h)=>vertical?[h/2.3,u/2.05]:[u/2.3,h/2.15];
    c.boards.face(p(0,high,.018),p(l,high,.018),p(l/2,top,.018),paint,
      [U(0,0),U(l,0),U(l/2,rise)]);
    plane(c.detail,g,0,l,high-.053,high+.058,.039,trim);
    for(const s of [-1,1]){
      const a=l/2+s*(l/2+over);
      beam(c.detail,p(a,high-.07,front),p(l/2,top-.07,front),.111,.159,trim);
      c.detail.quad(p(a,high-.075,0),p(a,high-.075,front),
        p(l/2,top-.075,front),p(l/2,top-.075,0),dark);
    }
  }
  for(const side of [-1,1]){
    const a=.42,b=-depth-.42, slope=Math.hypot(rise,run);
    const pieces=patch&&side>0?[[0,.43,'#a4a9a8'],[.43,1,sheet]]:[[0,1,sheet]];
    for(const [lo,hi,tone]of pieces){
      const u=slope*lo/2.35,v=slope*hi/2.35,len=(a-b)/1.73;
      c.slate.quad(r(a,side,lo),r(b,side,lo),r(b,side,hi),r(a,side,hi),
        col(tone),[[0,u],[len,u],[len,v],[0,v]]);
    }
    beam(c.detail,r(a,side,0,-.066),r(b,side,0,-.066),.14,.14,trim);
    c.detail.quad(r(0,side,0,-.093),r(-depth,side,0,-.093),
      r(-depth,side,.145,-.093),r(0,side,.145,-.093),dark);
    for(let u=.15;u<depth+.1;u+=.79){
      beam(c.fine,r(-u,side,0,-.103),r(-u,side,.19,-.103),.076,.096,soil);
    }
  }
  beam(c.detail,P(middle,top,.45),P(middle,top,-depth-.45),.133,.113,sheet);
}

function framedDoor(c,f,u,y,key,ajar=false){
  const color=col(key),P=f.point;
  rect(c.detail,f,u,1.075,y-.03,2.12,0,.089,color);
  plane(c.detail,f,u-.448,u+.448,y,y+2.02,.108,dark);
  const w=ajar?.61:.882;
  const tip=u-.441+w,d=ajar?.59:.135;
  c.detail.quad(P(u-.441,y,.135),P(tip,y,d),P(tip,y+2.02,d),P(u-.441,y+2.02,.135),color);
  beam(c.fine,P(tip-.047,y+.81,d+.023),P(tip-.047,y+1.07,d+.023),.04,.056,iron);
}

function gardenHouse(c,b){
  // Gagarina, 2В. The door and the two three-light groups face the garden.
  const z=layout(c,b),{f,faces,high,bottom}=z;
  const plum=col('#793d53'), ivory=col('#e8e7df'),white=col('#ecede8');
  const footing=.46;
  for(const [i,g]of faces.entries()){
    const w=g.length;
    skin(c.brick,g,0,w,bottom,footing,0,'#8d4045',1.51,1.37);
    skin(c.boards,g,0,w,footing,high,0,b.wall,2.39,2.35);
    plane(c.detail,g,0,w,footing-.055,footing+.018,.042,plum);
    for(const a of [0,w-.083])plane(c.detail,g,a,a+.083,footing,high,.044,plum);
    for(let y=.58;y<high;y+=.189)
      plane(c.fine,g,.05,w-.05,y,y+.012,.019,col('#c3bcb2'));
    if(i===1||i===3)sash(c,g,i===1?1.24:w-1.24,1.322,2.03,1.12,137+i,
       {sashes:3,kind:'hall',trim:white});
  }
  for(const x of [2.82,4.84]){
    sash(c,f,x,1.32,1.85,1.12,143+Math.floor(x),{sashes:3,trim:white,kind:'hall'});
    rect(c.fine,f,x,2.049,1.233,.067,.076,.205,ivory);
  }
  sash(c,f,.357,1.322,.356,1.12,111,{sashes:1,trim:white});
  framedDoor(c,f,1.177,footing,white,true);
  steps(c,f,1.04,footing,1.52,1.54,{landing:.618,tread:.31,deck:'#59483e',edge:'#807162'});
  for(let i=0;i<4;i++)plane(c.fine,f,.28,1.79,.177+.049*i,.188+.049*i,.625,dark);
  endRoof(c,z,1.11,ivory,b.roof,plum);
  // Low wood crib below the return window and a leaning sheet of iron.
  const g=faces[1];
  for(let i=0;i<7;i++)for(const d of [.26,.53]){
    const u=3.56+.042*(i%4),a=.046+.13*i;
    rect(c.fine,g,u,1.45-.034*(i%3),a,.115,d-.12,d+.12,i%2?'#846149':'#987656');
  }
  const P=g.point;
  c.detail.quad(P(2.37,-.073,.84),P(3.12,-.073,.84),P(3.12,1.05,.29),P(2.37,1.05,.29),grey);
}

// Planked wall, with the grain and seams running vertically. Wood is
// shaded by narrow boards only within walking distance.
function planks(c,f,base,top,key,step=.185){
  const P=f.point, w=f.length;
  c.boards.quad(P(0,base),P(w,base),P(w,top),P(0,top),col(key),
    [[0,0],[0,w/2.17],[top/2.31,w/2.17],[top/2.31,0]]);
  for(let j=0;j<w;j+=step){
    plane(c.fine,f,j,Math.min(w,j+.013),base,top,.023,col('#493d33'));
  }
}

function brickHouse(c,b){
  // Nagornaya, a small brick facing around the panel core. Only the
  // roof on the porch side has a band of newer corrugated sheets.
  const z=layout(c,b),{f,faces,bottom,high}=z;
  const wood=col('#73614d'),stripe=col('#a2573a'),greyWood=col('#837567');
  for(const g of faces){
    const w=g.length;
    skin(c.plaster,g,0,w,bottom,.36,0,'#807a6e');
    skin(c.brick,g,0,w,.36,high,0,b.wall,1.97,1.73);
    skin(c.brick,g,0,w,1.09,1.247,.022,stripe,1.97,1.73);
    plane(c.detail,g,0,w,high-.126,high,.018,soil);
  }
  const jamb=col('#645347');
  for(const [i,u]of [1.47,4.15].entries()){
    sash(c,f,u,1.33,.94,1.21,376+i,{trim:jamb,sashes:2});
    rect(c.detail,f,u,1.24,1.205,.081,.017,.21,'#75695d');
    plane(c.fine,f,u-.468,u+.468,2.16,2.2,.091,jamb);
  }
  for(const u of [1.63,4.14])sash(c,faces[0],u,1.32,.94,1.21,139+u,{trim:jamb,sashes:2});
  sash(c,faces[3],3.51,1.35,.83,1.15,136,{trim:jamb});
  endRoof(c,z,1.96,'#75634e',b.roof,'#4e4238',true,true);
  const P=f.point;
  beam(c.detail,P(2.62,high,-2.79),P(2.62,high+2.91,-2.79),.187,.187,col('#57453a'));
  rect(c.fine,f,2.62,.29,high+2.88,.09,-2.94,-2.64,iron);
  // The low, uneven porch wraps the left wall. A smaller entry and
  // window occupy its end, a much wider window faces across the yard.
  const w=f.length,start=-.24,end=-5.19,width=2.7;
  const east=offsetFrame(f,w,start,width);
  const side=wallFrame(xz(P(w+width,0,start)),xz(P(w+width,0,end)),z.y);
  const rear=offsetFrame(f,w+width,end,-width);
  planks(c,east,bottom,2.34,'#98704e');
  planks(c,side,bottom,2.33,'#706454');
  planks(c,rear,bottom,2.34,'#786957');
  const A=(x,y,d)=>P(w+x,y,d);
  for(const d of [start,end]){
    c.b.face(A(0,2.34,d),A(width,2.34,d),A(0,2.69,d),wood);
  }
  c.slate.quad(A(-.14,2.7,0),A(width+.24,2.32,0),A(width+.24,2.32,end-.16),A(-.14,2.7,end-.16),
    col('#565144'),[[0,0],[1.8,0],[1.8,2.1],[0,2.1]]);
  beam(c.detail,A(-.14,2.65,0),A(width+.24,2.27,0),.114,.112,jamb);
  beam(c.detail,A(width+.24,2.27,0),A(width+.24,2.27,end-.18),.114,.112,jamb);
  rect(c.detail,east,.637,.911,.14,1.96,-.013,.066,'#9a7951');
  sash(c,east,.637,1.28,.416,.398,21,{trim:greyWood,sashes:1,depth:.071});
  sash(c,east,1.845,1.037,1.09,.63,421,{trim:col('#535e63'),sashes:1});
  sash(c,side,2.31,1.114,1.66,.71,423,{trim:greyWood,sashes:1});
  for(let k=0;k<5;k++)
    rect(c.fine,side,2.51,4.72,-.041+k*.13,.121,.029,.098,k%2?'#827e73':'#9e9d90');
  steps(c,east,.63,.213,1.18,.74,{landing:.417,tread:.254,deck:'#726148',edge:'#877158'});
  const woodPile=offsetFrame(f,w+width+.19,-5.41,2.67);
  for(let i=0;i<6;i++){
    rect(c.detail,woodPile,1.32,2.44-i*.087,-.15+i*.231,.223,-1.13,0,i%2?'#795b42':'#896446');
    for(let j=0;j<9-i*.5;j++)
      plane(c.fine,woodPile,.22+.253*j+.056*i,.427+.253*j+.056*i,.008+i*.231,.17+i*.231,.021,
        col((i+j)%3?'#af906c':'#d6ac73'));
  }
}

function timberHouse(c,b){
  // Martelovo: three tall openings below a hipped roof, two on the
  // return wall, and a glassed-in porch with a faceted front.
  const z=layout(c,b),{f,faces,bottom,high}=z;
  const casing=col('#ded7c8'),darkWood=col('#624a38'),board=col('#6f5142');
  const rows=[[1.88,4.65,7.39],[1.32,4.51],[1.88,5.64],[4.13,5.52]];
  for(const [i,g]of faces.entries()){
    const w=g.length;
    planks(c,g,bottom,.91,'#725043',.22);
    skin(c.log,g,0,w,.91,high,0,b.wall,2.12,2.61);
    plane(c.detail,g,0,w,.838,.93,.041,casing);
    for(const a of [.129,w-.129]){
      rect(c.detail,g,a,.225,.87,high-.905,.003,.112,darkWood);
      rect(c.fine,g,a,.047,.87,high-.905,.125,.14,casing);
    }
    for(const [j,u]of rows[i].entries()){
      if(i===3&&j===0)continue;
      sash(c,g,u,1.287,1.05,1.73,553+i*3+j,{trim:casing,sashes:2});
      const p=g.point;
      const a=p(u-.75,3.126,.093),d=p(u+.75,3.126,.093),peak=p(u,3.306,.093);
      c.detail.face(a,d,peak,casing);
      beam(c.fine,a,peak,.079,.073,darkWood);
      beam(c.fine,peak,d,.079,.073,darkWood);
      rect(c.fine,g,u,1.33,1.131,.088,.034,.151,casing);
      for(const s of [-1,1])rect(c.fine,g,u+.611*s,.042,1.136,1.96,.092,.116,grey);
    }
    plane(c.detail,g,0,w,high-.13,high,.038,darkWood);
  }
  const W=f.length,D=faces[1].length;
  hip(c,f,-.4,W+.4,-D-.4,.4,high,1.94,b.roof);
  for(const x of [0,W])for(const d of [0,-D])
    beam(c.fine,f.point(x,high,d),f.point(x,high-.06,d<0?d-.36:d+.36),.12,.123,board);
  chimney(c,f,4.66,high+.54,-D/2,2.12,'#6f5f56');
  const porch=offsetFrame(f,-2.46,-1.45,2.46);
  const side=wallFrame(xz(f.point(-2.46,0,-5.12)),xz(f.point(-2.46,0,-1.45)),z.y);
  const rear=offsetFrame(f,0,-5.12,-2.46);
  for(const g of [porch,side,rear]){
    planks(c,g,bottom,2.84,'#7d5a41');
    plane(c.detail,g,0,g.length,.885,.949,.036,casing);
  }
  for(const g of [side,rear]){
    sash(c,g,g.length/2,1.3,g.length-.44,1.15,903,{trim:col('#8a8175'),kind:'hall',sashes:g===rear?3:5});
    plane(c.detail,g,.2,g.length-.2,1.82,1.883,.085,col('#938979'));
  }
  sash(c,porch,1.986,1.44,.576,.996,524,{trim:grey});
  framedDoor(c,porch,1.09,.72,'#775948');
  steps(c,porch,1.12,.72,1.59,2.26,{landing:.82,tread:.315,deck:'#6c5a4b',edge:'#89715d',rails:'#67513e'});
  hip(c,porch,-.16,2.52,-3.85,.283,2.84,.89,'#665e55');
}

function clinic(c,b){
  // Тодосиенко, 5. The pebble-dash, painted corners, unpainted plank
  // vestibule and wooden steps are visible in the accessibility record.
  const z=layout(c,b),{f,faces,high,bottom}=z;
  const lime=col('#e4ded0'),trim=col('#c1c2ba'),golden=col('#c7914c');
  for(const [i,g]of faces.entries()){
    const w=g.length;
    skin(c.plaster,g,0,w,bottom,.486,0,'#d9d5c6');
    skin(c.plaster,g,0,w,.486,high,0,b.wall,1.91,2.18);
    for(const a of [0,w-.238])plane(c.detail,g,a,a+.238,.423,high,.024,lime);
    plane(c.detail,g,w/2-.073,w/2+.073,.43,high,.028,lime);
    plane(c.detail,g,0,w,high-.254,high,.031,lime);
    const n=i===3?4:i===2?2:3;
    for(let j=0;j<n;j++){
      const u=i===2?(j===0?1.57:11.842):(j+.5)*w/n;
      sash(c,g,u,1.03,1.286,1.416,130+i*101+j,{trim:lime,sashes:2});
      plane(c.fine,g,u-.633,u+.633,2.047,2.094,.098,trim);
      for(const k of [-1,1]){
        const a=u+k*.674;
        if(i===3){
          const p=g.point;
          beam(c.fine,p(a,1.03,.122),p(u-k*.636,2.444,.122),.014,.014,grey);
        }
        for(const y of [1.39,2.19])
          rect(c.fine,g,a,.169,y,.037,.096,.131,grey);
      }
    }
  }
  endRoof(c,z,2.316,'#7b6f61','#77766d','#595044',true);
  chimney(c,faces[3],5.44,high+.49,-5.75,2.79,'#93513f');
  const front=offsetFrame(f,3.12,3.01,7.63),x=front.length;
  const P=f.point;
  const L=wallFrame(xz(P(3.12,0)),xz(P(3.12,0,3.01)),z.y),
    R=wallFrame(xz(P(10.75,0,3.01)),xz(P(10.75,0)),z.y);
  for(const g of [front,L,R])planks(c,g,bottom,2.84,'#806e60',.159);
  const panel=col('#6d6057'),white=col('#efece4');
  const porch={f:front,faces:[front,R,offsetFrame(f,10.75,0,-7.63),L],high:2.84};
  endRoof(c,porch,2.69,panel,'#777268','#4d4943',true);
  for(let u=.21;u<x;u+=.19){
    const height=2.69*(1-Math.abs(2*u/x-1));
    if(height>.12)plane(c.fine,front,u,u+.016,2.86,2.84+height-.035,.031,dark);
  }
  // Thin rain cap over the glazed extension, visible below the gable.
  const cap=front.point;
  c.slate.quad(cap(-.14,2.974,.02),cap(x+.14,2.974,.02),
               cap(x+.14,2.841,.632),cap(-.14,2.841,.632),panel,
               [[0,0],[3.81,0],[3.81,.36],[0,.36]]);
  beam(c.detail,cap(-.14,2.816,.63),cap(x+.14,2.816,.63),.073,.067,grey);
  for(const [u,w,n] of [[1.91,3.243,4],[6.24,1.882,3]]){
    sash(c,front,u,1.338,w,1.113,80+n,{sashes:n,trim:white});
    rect(c.fine,front,u,w+.16,1.24,.087,.053,.183,white);
  }
  // A 2.03-metre landing 1.49 m deep, three straight risers, one rail.
  const door=4.26, top=.634, land=1.49, tread=.30, width=2.03, n=3;
  const e=groundPoint(c,front,door,land+tread*(n-1))[1]-z.y;
  const rise=Math.max(.073,(top-e)/n);
  for(let i=0;i<n;i++){
    const y=top-i*rise,d=i===0?-.031:land+(i-1)*tread;
    rect(c.detail,front,door,width,Math.min(e-.14,bottom),y-Math.min(e-.14,bottom),
      d,land+i*tread,'#aa7135');
    rect(c.detail,front,door,width+.045,y-.058,.061,d,land+i*tread+.024,golden);
  }
  c.collision.flight(front,door-width*.5,door+width*.5,land,tread,top,rise,n);
  framedDoor(c,front,door,top,'#a9783e',true);
  const rail=door-.943;
  for(const [d,y]of [[0,top],[land-.06,top],[land+2*tread,top-2*rise]])
    beam(c.fine,front.point(rail,y,d),front.point(rail,y+.83,d),.053,.053,golden);
  beam(c.fine,front.point(rail,top+.83),front.point(rail,top+.83,land),.067,.071,golden);
  beam(c.fine,front.point(rail,top+.83,land),front.point(rail,top+.83-2*rise,land+2*tread),.067,.071,golden);
  label(c,front,4.982,1.692,.134,'ФАП',.329,.18,'#a33736');
  const board=offsetFrame(f,2.02,4.36,1.37);
  rect(c.detail,board,.616,.087,-.34,1.69,-.061,.031,'#775d49');
  rect(c.detail,board,.618,.47,.95,.37,.03,.18,'#518198');
  rect(c.fine,board,.618,.298,1.217,.037,.177,.205,dark);
  const railAt=(d,h)=>groundPoint(c,f,8.71,d,h);
  const metal=col('#5c342b');
  for(const h of [.176,1.021])
    beam(c.detail,railAt(3.15,h),railAt(7.52,h),.032,.039,metal);
  for(let j=0;j<=24;j++){
    const d=3.15+j*4.37/24, post=j%12===0;
    const width=post?.066:.021;
    beam(post?c.detail:c.fine,railAt(d,post?-.16:.16),railAt(d,1.298),width,width,metal);
    if(j===24)continue;
    for(const h of [.274,1.116]){
      const q=t=>railAt(d+.091+.087*Math.cos(t),h+.088*Math.sin(t));
      for(let n=0;n<6;n++)beam(c.fine,q(n*Math.PI/3),q((n+1)*Math.PI/3),.016,.016,metal);
    }
  }
}

// The three raised landings go down to the SIDE, parallel to the wall.
// Use a separate walking frame for the flight at the end of each landing.
function nurseryEntrance(c,z,u,direction,doorColour,canopy){
  const {f,y}=z,P=f.point,top=.648,width=1.364;
  const rail=col('#6d7d75'),aqua=col('#8cbdb9');
  framedDoor(c,f,u,top,doorColour);
  const side=u-direction*.98, far=u+direction*1.84;
  const a=direction===1?P(side,0,width+.06):P(side,0,.06);
  const b=direction===1?P(side,0,.06):P(side,0,width+.06);
  const face=wallFrame(xz(a),xz(b),y);
  const under=groundPoint(c,face,width/2,2.82+.28*3)[1]-y;
  const n=Math.min(6,Math.max(3,Math.round((top-under)/.16))),rise=(top-under)/n;
  const base=Math.min(-.284,under-.265),land=2.82;
  rect(c.detail,face,width/2,width,base,top-base,-.02,land,aqua);
  for(let j=0;j<n;j++){
    const h=top-rise*j, start=j===0?0:land+.302*(j-1);
    if(j>0)rect(c.detail,face,width/2,width,base,h-base,start,land+.302*j,grey);
    rect(c.detail,face,width/2,width+.02,h-.045,.053,start,land+.302*j+.006,'#77746e');
  }
  c.collision.flight(face,0,width,land,.302,top,rise,n);
  for(let j=0;j<19;j++){
    const x=side+(far-side)*j/18;
    beam(c.fine,P(x,top,1.38),P(x,top+1.03,1.38),.031,.031,rail);
  }
  for(const h of [top+.112,top+1.03]){
    beam(c.detail,P(side,h,1.38),P(far,h,1.38),.049,.048,rail);
    beam(c.detail,P(side,h,.17),P(side,h,1.38),.049,.048,rail);
  }
  if(canopy){
    rect(c.b,f,u,2.39,2.78,.146,-.024,1.542,'#898f88');
    for(const k of [-.814,.814])
      beam(c.detail,P(u+k,2.33,.126),P(u+k,2.802,1.022),.047,.055,rail);
  }
}

function nursery(c,b){
  const z=layout(c,b),{f,faces,high,bottom}=z;
  const aqua=col('#8bbeba'),rim=col('#afa99a');
  for(const [i,g]of faces.entries()){
    const w=g.length;
    skin(c.plaster,g,0,w,bottom,.605,0,aqua);
    skin(c.brick,g,0,w,.605,high,0,b.wall,2.31,2.32);
    plane(c.detail,g,0,w,.586,.663,.035,rim);
    plane(c.detail,g,0,w,high-.164,high+.026,.031,rim);
    for(const u of [.41,w-.41]){
      rect(c.detail,g,u,.092,.24,high-.271,.024,.14,'#a2a297');
    }
    for(let k=0;k<2;k++){
      const h=1.37+k*2.931,n=i%2?9:4;
      const centres=Array.from({length:n},(_,j)=>(j+.5)*w/n);
      if(i===1&&!k)centres.splice(0,n,1.61,6.77,9.88,12.99,15.24,19.64,22.88,24.73,28.49);
      for(const [j,u]of centres.entries()){
        if(i===0&&k===1&&j===0)continue;
        const narrow=i===1&&!k&&[4,7,8].includes(j);
        const width=narrow?.72:i%2?2.235:1.72;
        sash(c,g,u,h-.016,width,1.663,731+k*61+i*97+j,
          {trim:chalk,kind:'hall',sashes:narrow?1:3});
        plane(c.fine,g,u-width/2,u+width/2,h+1.12,h+1.157,.088,chalk);
      }
    }
  }
  // Shallow roof and ventilators along the back, two storeys above
  // the light blue foundation (Sadovaya, 29).
  hip(c,f,-.24,f.length+.24,-14.67,.24,high,.726,b.roof);
  for(const u of [4.92,17.12,25.87])chimney(c,f,u,high,-8.57,1.21,'#999789');
  nurseryEntrance(c,z,3.96,-1,'#493834',true);
  nurseryEntrance(c,z,17.02,1,'#6e4641',true);
  nurseryEntrance(c,z,26.7,-1,'#58342a',false);
  // Chalk markings follow the asphalt. No offset across a curb.
  const dot=(x,d)=>groundPoint(c,f,x,d,.067);
  const line=(a,r,b,s,tone)=>beam(c.fine,dot(a,r),dot(b,s),.033,.015,tone);
  function ring(a,d,r,tone){
    let x=a+r,v=d;
    for(let j=1;j<=14;j++){
      const t=Math.PI*j/7,xx=a+r*Math.cos(t),vv=d+r*Math.sin(t);
      line(x,v,xx,vv,tone); x=xx;v=vv;
    }
  }
  const yellow=col('#edb64c'),blue=col('#6babc2'),rose=col('#d66361');
  ring(10.25,4.41,.33,yellow);
  for(let i=0;i<9;i++){
    const x=Math.cos(i*2*Math.PI/9),v=Math.sin(i*2*Math.PI/9);
    line(10.25+.41*x,4.41+.41*v,10.25+.712*x,4.41+.712*v,yellow);
  }
  for(let i=0;i<7;i++)ring(11.94+.613*i,4.36+(i%2?.254:-.254),.212,[rose,blue,yellow][i%3]);
  // Stair down from the upper exit at the northeast end.
  const g=faces[0],p=g.point,top=3.52,span=1.21;
  doubleDoor(c,g,3.21,top,1.614,2.14,'#555652');
  rect(c.detail,g,3.46,2.17,top-.122,.12,0,1.69,iron);
  const count=19;
  for(let i=0;i<count;i++)
    rect(c.detail,g,4.67+.264*i,.271,top-(i+1)*.187-.067,.071,.34,.34+span,iron);
  for(const d of [.35,.35+span]){
    beam(c.detail,p(4.37,top-.134,d),p(9.67,-.118,d),.132,.117,iron);
    beam(c.detail,p(4.37,top+.873,d),p(9.67,.89,d),.055,.055,iron);
    beam(c.detail,p(2.49,-.27,d),p(2.49,top+.872,d),.078,.078,iron);
    beam(c.detail,p(4.446,-.27,d),p(4.446,top+.872,d),.078,.078,iron);
    for(let k=0;k<=9;k++)
      beam(c.fine,p(4.444+.561*k,top-.373*k,d),p(4.444+.561*k,top+.889-.373*k,d),.038,.038,iron);
  }
  beam(c.detail,p(2.49,top+.87,1.55),p(4.45,top+.87,1.55),.054,.054,iron);
}

// Semicircular corrugated shed beside the 57К-0011. White frames,
// continuous upper light and the notice on the door face the highway.
function archShed(c,b){
  const z=layout(c,b),{f,bottom,faces}=z;
  const P=f.point,r=f.length*.5, depth=faces[1].length;
  const point=(u,v,dr=0)=>P(r+(r+dr)*Math.cos(u),.129+(r+dr)*Math.sin(u),v);
  const arcs=24, sheet=col('#9a9790'),rim=col('#d2d0c4');
  for(const [end,k]of [[f,.059],[faces[0],-depth-.059]]){
    const a=end.point,m=end.length*.5;
    plane(c.b,end,0,end.length,bottom,.135,0,col('#644749'));
    for(let j=0;j<arcs;j++){
      const q=t=>a(m+m*Math.cos(t),.128+m*Math.sin(t));
      c.b.face(a(m,.123),q(j*Math.PI/arcs),q((j+1)*Math.PI/arcs),col('#5d4141'));
    }
    for(let j=1;j<51;j++){
      const x=j*end.length/51;
      const y=.13+Math.sqrt(Math.max(0,m*m-(x-m)**2));
      plane(c.fine,end,x-.009,x+.009,.131,y,.017,col('#3e3739'));
    }
    for(let j=0;j<arcs;j++)
      beam(c.detail,point(j*Math.PI/arcs,k,.055),point((j+1)*Math.PI/arcs,k,.055),.124,.139,rim);
  }
  for(let i=0;i<arcs;i++){
    const a=i*Math.PI/arcs, v=(i+1)*Math.PI/arcs;
    const b=.091,h=-depth-.08;
    c.slate.quad(point(a,b),point(a,h),point(v,h),point(v,b),sheet,
      [[0,a*r/2],[depth/1.42,a*r/2],[depth/1.42,v*r/2],[0,v*r/2]]);
  }
  for(let j=0;j<depth;j+=1.85){
    for(let i=0;i<arcs;i++){
      beam(c.fine,point(i*Math.PI/arcs,-j,.019),point((i+1)*Math.PI/arcs,-j,.019),.045,.047,grey);
    }
  }
  for(const g of [faces[1],faces[3]])plane(c.b,g,0,g.length,bottom,.14,0,grey);
  sash(c,f,r,3.09,5.24,.535,221,{sashes:4,kind:'hall',trim:chalk});
  for(const a of [2.2,7.86])sash(c,f,a,.81,1.324,1.281,222,{sashes:2,kind:'hall',trim:chalk});
  framedDoor(c,f,r,.155,chalk);
  rect(c.detail,f,r,.754,1.076,.738,.138,.159,'#d1bf6a');
  for(let i=0;i<5;i++)plane(c.fine,f,r-.305,r+.301,1.151+i*.137,1.181+i*.137,.166,soil);
  steps(c,f,r,.155,1.55,1.04,{landing:.93});
}

// The school approach is identifiable from the road signs in front of
// the club. Stations are measured along the bend past the two entries.
function schoolApproach(cell){
  function sign(x,z,kind,side=1){
    const c=cell(x,z),f=wallFrame([x,z],[x-.793*side,z-.609*side],c.at(x,z));
    const p=f.point;
    const warning=kind!=='cross',fill=warning?red:col('#286099'), y=2.47;
    beam(c.detail,p(0,-.215),p(0,y+.39),.071,.071,col('#aaaba7'));
    if(kind!=='bump'){
      rect(c.detail,f,0,.983,y-.474,.99,-.071,.026,grey);
      plane(c.detail,f,-.49,.49,y-.469,y+.509,.046,col('#dbe35e'));
    }
    if(!warning)rect(c.detail,f,0,.821,y-.398,.816,.045,.065,fill);
    const tri=(h,d,color)=>c.detail.face(p(-h,y-h*.769,d),p(h,y-h*.769,d),p(0,y+h*.991,d),color);
    if(warning)tri(.442,.068,fill);
    tri(.353,.077,cream);
    const line=(u1,h1,u2,h2,k=.031)=>beam(c.fine,p(u1,y+h1,.089),p(u2,y+h2,.089),k,k,dark);
    if(kind==='bump'){
      for(let i=-5;i<5;i++)
        line(i*.04,-.205+.105*Math.sin((i+5)*Math.PI/10),(i+1)*.04,-.205+.105*Math.sin((i+6)*Math.PI/10),.067);
      return;
    }
    const walker=(u,a,h)=>{
      const seg=(x0,y0,x1,y1)=>line(u+x0*a,h+y0*a,u+x1*a,h+y1*a);
      seg(0,.101,0,.136);
      seg(0,.069,-.021,-.048);
      seg(-.012,-.043,-.097,-.158);
      seg(-.012,-.043,.073,-.158);
      seg(-.074,-.032,.011,.048);
      seg(.011,.048,.083,-.008);
    };
    if(kind==='children'){
      walker(-.062,.827,-.021);walker(.101,.647,-.118);
    }else{
      walker(0,.99,-.023);
      for(let i=-2;i<=2;i++)line(i*.087-.03,-.214,i*.087+.03,-.214);
    }
  }
  sign(-8734.13,-1960.57,'children');
  sign(-8719.82,-1978.31,'bump');
  sign(-8701.34,-2002.10,'cross');
  sign(-8712.02,-2001.39,'cross',-1);
}

// A pair of conductors on slim, slightly leaning timber poles, in front
// of the light picket fences on Набережная. The photograph records the
// type of line; actual spans here follow clearances in the reconstructed
// verge, not surveyed utility positions.
function michurinoLine(cell,plan){
  let last;
  const brown=col('#7d624d'),shoes=col('#665745'),wire=col('#343336');
  for(const [i,[x,z]]of plan.riverPoles.entries()){
    const c=cell(x,z),y=c.at(x,z),height=6.75+.168*Math.sin(1.21*i);
    const leanX=.18*Math.sin(i+1.93),leanZ=.237*Math.cos(1.19*i);
    const at=(h,w=0)=>[x+leanX*h/height+w*.48,y+h,z+leanZ*h/height+w*.877];
    beam(c.detail,at(-.23),at(height),.166,.174,brown);
    beam(c.detail,at(-.17),at(1.034),.202,.203,shoes);
    const ends=[];
    for(const s of [-1,1]){
      const h=height-.477+.214*s, w=.21*s;
      beam(c.fine,at(h-.153),at(h-.153,w),.039,.038,iron);
      beam(c.fine,at(h-.169,w),at(h+.061,w),.078,.083,chalk);
      ends.push(at(h,w));
    }
    if(i%3===1){
      beam(c.detail,at(5.44),at(5.93,1.36),.057,.056,iron);
      beam(c.fine,at(5.15),at(5.75,.87),.031,.031,iron);
      beam(c.detail,at(5.905,1.09),at(5.96,1.72),.31,.119,grey);
      beam(c.detail,at(5.833,1.18),at(5.872,1.61),.233,.078,cream);
    }
    if(last)for(const j of [0,1]){
      const sag=.714+.138*Math.cos(4.28*i);
      const point=t=>{
        const v=mix(last[j],ends[j],t);
        v[1]-=4*sag*t*(1-t);
        return v;
      };
      for(let k=0;k<7;k++)beam(c.fine,point(k/7),point((k+1)/7),.028,.028,wire);
    }
    last=ends;
  }
}


const landmarks={'776917809':school,'483875112':culture,'980404977':cafe,'980404976':motel,
  '480685884':stoneShop,'637189152':gardenHouse,'v3-mart-1030-216':brickHouse,
  'v3-mart-1121-241':timberHouse,'480685886':clinic,'1076291746':nursery,'172310051':archShed};
export function detail(cell,ground,context,plan) {
  for(const b of plan.buildings){
    if(b.custom)landmarks[b.id](cell(...centre(b.p)),b);
  }
  grounds(cell,plan);
  schoolApproach(cell);
  michurinoLine(cell,plan);
  memorial(cell(-8657,-1801));
  for(const r of plan.stops)stop(cell(...r[0]),r);
  for(const q of [
    [-9318,-2271,111,6.7,3.2,1.8,true],[-9314,-2281,111,6.7,3.1,1.6,true],
    [-9365,-2280,-24,6.8,3.5,1.7,true],[-9387,-2274,-63,6.8,3.8,1.7,true],
    [-9263,-2252,23,7,3.6,2.1,false],[-9253,-2253,23,6.2,3.2,2.17,false],
    [-9242,-2251,23,5.4,3.2,2.12,false],[-9248,-2304,57,6.8,3,1.71,true],
    [-10370,-3035,68,5.69,2.42,1.33,false],
    [-10376,-3040,68,6.32,2.87,1.6,true],[-10395,-3051,73,6.2,2.95,1.24,true],
    [-9828,-2491,-19,6.66,2.88,1.5,false],[-9823,-2482,-19,6.61,2.6,1.42,false],
    [-9846,-3020,-65,6.27,3.12,1.74,true],[-9849,-3010,-65,5.46,3.09,1.96,false]
  ])stack(cell(q[0],q[1]),...q);
}
