// Комарихинский. The photographs used for the individual facades are linked
// from west_komar_views. The main street and yard plans are shared with the map.
import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';
import {col,skin,faceAt,foundation,steps,label,window as sash,chimney} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';
import {lettering} from './old_materials.js';

const white=col('#edece3'),cream=col('#ddd7c7'),zinc=col('#a9aeac'),iron=col('#404848'),
  stone=col('#a6a198'),shadow=col('#464442'),rust=col('#6d543d'),ruby=col('#b83737'),
  gold=col('#dcb556'),leaf=col('#507335'),cobalt=col('#275793');
const xz=([x,,z])=>[x,z];
const centre=p=>p[0].map((_,i)=>p.reduce((n,q)=>n+q[i],0)/p.length);
const XZ=(x,z)=>[x-41400,z+20400];
const TAU=Math.PI*2;
const rect=(b,f,u,w,y,t,d,e,color)=>block(b,f,u-w/2,u+w/2,y,t,d,e,col(color));
const rod=(b,p,q,w,color,h=w)=>beam(b,p,q,w,h,col(color));
const tint=(base,factor)=>col(base).clone().multiplyScalar(factor);
const frame=(f,x,z,x1,z1)=>wallFrame(xz(f.point(x,0,z)),xz(f.point(x1,0,z1)),f.point(0,0)[1]);
const level=(c,f,u,d)=>{
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
};
function location(c,x,z,angle){
  const t=angle*Math.PI/180,base=XZ(x,z);
  return wallFrame(base,XZ(x+Math.cos(t),z+Math.sin(t)),c.at(...base));
}
function layout(c,b) {
  const p=b.p,h=b.height,j=b.front,Y=c.at(...centre(p));
  const faces=p.map((_,k)=>faceAt(p,k,Y));
  const f=faces[j],w=f.length,m=w/2,d=faces[(j+1)%faces.length].length;
  return {p,h,Y,faces,f,w,m,d,low:foundation(c.at,p,Y).bottom};
}
function shell(c,b,data,batch,base,baseTint,capTint,skip=-1) {
  const {faces,low,h}=data;
  for(const [i,f]of faces.entries()) {
    if(skip===i)continue;
    const w=f.length;
    plane(c.b,f,0,w,low,base,0,col(baseTint));
    skin(batch,f,0,w,base,h,0,b.wall,2.17,1.96);
    plane(c.detail,f,0,w,base-.06,base+.022,.022,col('#625f5b'));
    if(capTint)rect(c.detail,f,w/2,w+.1,h-.13,h+.05,-.08,.102,capTint);
  }
}

// A roof plane is textured along the eave. A separate fascia masks the
// underside of the sheet, which projects beyond the wall at the gables.
function sheet(c,a,b,d,e,paint,pitch=2.3) {
  const w=Math.hypot(a[0]-b[0],a[2]-b[2])/pitch;
  const h=Math.hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2])/2.29;
  c.slate.quad(a,b,d,e,col(paint),[[0,0],[w,0],[w,h],[0,h]]);
  rod(c.b,a,b,.09,paint,.122);
}
function ridge(c,f,w,d,y,rise,tint,gable,over=.34) {
  const p=f.point,m=w/2,peak=y+rise;
  const low=y-over*rise/m;
  for(const k of [-d,0])c.b.face(p(0,y,k),p(w,y,k),p(m,peak,k),col(gable));
  for(const i of [-over,w+over]) {
    sheet(c,p(i,low,over),p(i,low,-d-over),p(m,peak,-d-over),p(m,peak,over),tint);
    for(const k of [over,-d-over])rod(c.detail,p(i,low,k),p(m,peak,k),.103,tint,.17);
  }
  rod(c.detail,p(m,peak,over+.04),p(m,peak,-d-over-.04),.147,tint,.123);
}

// Turn a vertical section about the y-axis for the tin cupolas, round
// entrance columns, urns and raised beds. Angles use the local wall axes.
function turned(b,f,u,d,profile,color,n=12,start=0){
  const p=(j,[h,r])=>f.point(u+r*Math.cos(start+TAU*j/n),h,d+r*Math.sin(start+TAU*j/n));
  for(let i=1;i<profile.length;i++){
    const A=profile[i-1],B=profile[i],fill=col(typeof color==='function'?color(i):color);
    for(let j=0;j<n;j++){
      if(!A[1])b.face(p(0,A),p(j,B),p(j+1,B),fill);
      else if(!B[1])b.face(p(j,A),p(j+1,A),p(0,B),fill);
      else b.quad(p(j,A),p(j+1,A),p(j+1,B),p(j,B),fill);
    }
  }
}
function disk(b,f,u,y,d,r,color,n=14){
  const p=i=>f.point(u+r*Math.cos(TAU*i/n),y+r*Math.sin(TAU*i/n),d);
  for(let j=0;j<n;j++)b.face(f.point(u,y,d),p(j),p(j+1),col(color));
}
function leafDoor(c,f,u,y,d,w,h,fill,pair=false,glass=false,trim=cream) {
  rect(c.detail,f,u,w+.166,y-.025,y+h+.105,d-.01,d+.065,trim);
  for(const sign of pair?[-1,1]:[1]){
    const size=pair?w/2-.012:w,x=pair?u+sign*(w/4+.006):u;
    rect(c.detail,f,x,size,y,y+h,d+.055,d+.091,fill);
    if(glass)newtownPane(c.glass,f,x-size/2+.087,x+size/2-.087,y+.51,y+h-.104,d+.112,43+sign,'entry');
    const handle=pair?u+.116*sign:u+size*.32;
    rod(c.fine,f.point(handle,y+.92,d+.163),f.point(handle,y+1.16,d+.163),.037,iron);
    for(const t of [.93,1.15])rod(c.fine,f.point(handle,y+t,d+.098),f.point(handle,y+t,d+.17),.031,iron);
  }
}
function flag(c,f,u,y,d,colors=['#f6f4eb','#235296','#b32937'],scale=1) {
  const p=(x,h,z)=>f.point(u+x*scale,y+h*scale,d+z*scale);
  rod(c.fine,p(0,0,0),p(0,1.26,.49),.041,iron);
  for(let j=0;j<colors.length;j++) {
    const q=(k,t)=>p(k*.276,1.23-(j+t)*.83/colors.length-.052*k+.053*Math.sin(k*1.54),.49+.117*Math.sin(k*1.47));
    for(let k=0;k<5;k++)c.detail.quad(q(k,0),q(k+1,0),q(k+1,1),q(k,1),col(colors[j]));
  }
}
function flowers(c,f,x,y,z,size,count,color) {
  for(let i=0;i<count;i++){
    const a=i*2.399,span=size*Math.sqrt(i/count),u=x+span*Math.cos(a),d=z+span*Math.sin(a),h=y+size*(.58+.37*Math.cos(a*4));
    const base=f.point(x,y,z),q=(dx,dy,dz)=>f.point(u+dx*size,h+dy*size,d+dz*size);
    c.fine.face(base,q(-.23,.16,.042),q(.12,.11,-.14),leaf);
    c.fine.face(base,q(.13,.16,.21),q(.08,.08,-.18),col('#789147'));
    c.fine.face(q(-.14,.08,0),q(.17,.13,.09),q(.08,-.11,.03),col(color));
    c.fine.face(q(.01,.06,-.1),q(-.05,.11,.12),q(.04,-.09,-.02),col(color));
  }
}
function bench(c,f,u,d,w=1.85,paint='#b48954'){
  const y=level(c,f,u,d)+.455;
  for(const a of [u-w*.37,u+w*.37]){
    for(const k of [-1,1])rect(c.detail,f,a,.052,y-.64,y+(k<0?.38:0),d+k*.17-.025,d+k*.17+.025,iron);
    rect(c.detail,f,a,.056,y-.05,y,d-.2,d+.2,iron);
  }
  for(let i=0;i<3;i++)rect(c.fine,f,u,w,y,y+.043,d-.225+i*.155,d-.084+i*.155,paint);
  for(let i=0;i<2;i++)rect(c.fine,f,u,w,y+.16+.14*i,y+.286+.14*i,d-.159,d-.113,paint);
}

const landmarks={};
const sites=[];
export function detail(cell,ground,context,plan){
  for(const item of plan.buildings) {
    if(item.custom)landmarks[item.custom](cell(...centre(item.p)),item);
  }
  for(const place of sites)place(cell);
  for(const [i,stack] of (plan.timber??[]).entries()){
    const p=plan.solids[i];
    timberStack(cell(...centre(p)),p,...stack,i);
  }
}


// Железнодорожная, 44А. The narrow groups of windows and the stepped
// sheet-metal parapet appear in both views of the club's entrance.
function grille(c,f,u,y,w,h,d,paint=null){
  const k=col(paint||'#bec3bc'),p=f.point;
  const stroke=(x,z,X,Z,t=.014)=>{
    const l=Math.hypot(X-x,Z-z),a=(Z-z)*t/(l*2),b=(x-X)*t/(l*2);
    c.fine.quad(p(x-a,z-b,d),p(x+a,z+b,d),p(X+a,Z+b,d),p(X-a,Z-b,d),k);
  };
  const left=u-w/2;
  for(let i=1;i<=3;i++){
    const x=left+i*w/4;
    stroke(x,y,x,y+h);
    const r=Math.min(w*.118,h*.112),m=y+h*.5;
    for(let j=0;j<10;j++){
      const a=j*TAU/10,b=(j+1)*TAU/10;
      stroke(x+Math.cos(a)*r,m+Math.sin(a)*r,x+Math.cos(b)*r,m+Math.sin(b)*r,.012);
    }
  }
  for(const sign of [-1,1])for(let i=0;i<4;i++){
    const z=y+h*.5+sign*h*(i%2?.28:.414);
    stroke(left+i*w/4,z,left+(i+1)*w/4,y+h*.5+sign*h*(i%2?.414:.28));
  }
}
function club(c,b){
  const data=layout(c,b);
  const {faces,h,f,w,m,d,low}=data;
  shell(c,b,data,c.plaster,.12,'#777470','#667880',b.front);
  rect(c.b,f,m,w+.16,h-.03,h+.123,-d-.19,-.096,b.roof);
  const base=level(c,f,m,.33)+.108;
  // Flat strip panels, central three steps and two short raised ends.
  const band=[.46,.24,0,0,.32,.61,.95,1.29,1.29,.95,.61,.32,0,0,.24,.46];
  for(const [j,rise] of band.entries()){
    const pitch=w/band.length,l=j*pitch,r=l+pitch,t=h+rise;
    const paint=tint('#55aadb',[.97,1.03,.96,1.0,1.02][j%5]);
    block(c.b,f,l,r,low,t,-.146,.035,paint);
    plane(c.detail,f,l-.006,l+.014,.12,t,.047,col('#477c9a'));
    block(c.b,f,l-.015,r+.015,t,t+.045,-.185,.072,col('#637987'));
    for(let k=0;k<2;k++){
      const y=1.25+1.42*k+(j%3)*.28;
      plane(c.fine,f,l+.01,r-.01,y,y+.012,.044,col('#508daf'));
    }
  }
  for(const sign of [-1,1])for(let j=0;j<2;j++){
    const u=m+sign*(3.745+j*3.725),span=3.125,y=base+1.49,top=y+1.093;
    rect(c.detail,f,u,span+.2,y-.075,top+.096,.038,.091,'#b7bfbb');
    rect(c.detail,f,u,span+.072,y-.022,top+.017,.09,.12,shadow);
    for(let i=0;i<4;i++){
      const x=u+(i-1.5)*span/4,size=span/4-.083;
      newtownPane(c.glass,f,x-size/2,x+size/2,y,top,.127,33+5*i+j,'hall');
      grille(c,f,x,y,size,top-y,.164);
      if(i)rect(c.detail,f,x-span/8,.061,y,top,.124,.151,white);
    }
    rect(c.fine,f,u,span+.22,y-.092,y-.037,.057,.198,white);
  }
  const doorTop=base+2.29;
  rect(c.detail,f,m,1.495,base-.061,doorTop+.054,.035,.094,'#443637');
  rect(c.detail,f,m-.206,.948,base,doorTop,.094,.108,'#2f2527');
  rect(c.detail,f,m+.52,.456,base,doorTop,.094,.112,'#392d2d');
  for(const [a,k]of [[[.102,1.36],[.102,1.13]],[[.102,1.13],[-.207,.955]]]){
    rod(c.fine,f.point(m+a[0],base+a[1],.185),f.point(m+k[0],base+k[1],.185),.022,zinc);
  }
  disk(c.fine,f,m+.174,base+1.175,.154,.034,zinc);
  disk(c.fine,f,m-.737,doorTop+.112,.121,.049,ruby);
  rect(c.detail,f,m,1.36,doorTop+.119,doorTop+1.084,.053,.095,'#397fae');
  for(const [j,title]of ['КОМАРИХИНСКИЙ','ДОМ','КУЛЬТУРЫ'].entries()){
    lettering(c.letters,f,title,m,doorTop+.893-j*.188,.119,j===1?.351:j===2?.905:1.24,.141);
  }
  lettering(c.letters,f,'44А',m,doorTop+.269,.119,.228,.104);
  rect(c.detail,f,m-1.293,.964,base+1.362,base+1.968,.04,.108,'#b6baa7');
  rect(c.detail,f,m-1.293,.902,base+1.398,base+1.929,.109,.124,'#886747');
  for(let j=0;j<5;j++){
    const x=m-1.631+j*.143;
    rect(c.fine,f,x,j===3?.134:.078,base+1.8+j%2*.04,base+1.88+j%2*.035,.126,.132,cream);
  }
  const plaque=m+1.242;
  rect(c.detail,f,plaque,.824,doorTop+.187,doorTop+.566,.052,.108,'#e6ebeb');
  lettering(c.letters,f,'КУЛЬТУРА',plaque-.089,doorTop+.415,.134,.526,.084,'#365581');
  for(let i=0;i<3;i++){
    const t=doorTop+.31-i*.043;
    plane(c.fine,f,plaque-.285,plaque+.125,t,t+.015,.132,col('#6f89a2'));
  }
  for(let i=0;i<4;i++){
    const colour=['#d54850','#e4be3a','#3783a2','#78ad79'][i];
    const u=plaque+.183+.089*(i%2),t=doorTop+.284+Math.floor(i/2)*.096;
    plane(c.fine,f,u,u+.084,t,t+.091,.135,col(colour));
  }
  // A short board walk joins the gravel, flush with the ground at the toe.
  const last=level(c,f,m,2.75)+.054;
  for(let j=0;j<15;j++){
    const z=.08+j*.18,y=base+(last-base)*j/14;
    rect(c.detail,f,m,2.935,y-.097,y,z,z+.17,j%3?'#786b57':'#897b65');
  }
  c.collision.flight(f,m-1.464,m+1.464,.26,.18,base,(base-last)/14,15);
  for(const sign of [-1,1]){
    const u=m+sign*1.271;
    turned(c.detail,f,u,.35,[[base,.28],[base+.068,.182],[base+.135,.222],[base+.191,.334],
      [base+.33,.36],[base+.341,0]],i=>i===5?rust:col('#d46083'),14);
    flowers(c,f,u,base+.34,.35,.337,8,sign>0?'#df4a8b':'#a23673');
    const x=m+sign*4.313,z=level(c,f,x,.68);
    rect(c.detail,f,x,2.98,z-.116,z+.141,.489,.926,'#e8b953');
    rect(c.detail,f,x,2.84,z+.135,z+.154,.532,.872,rust);
    for(let j=0;j<6;j++)flowers(c,f,x-1.174+j*.465,z+.143,.672,.222,5,j%2?'#ae466d':'#ca78ac');
  }
  const back=faces[0];
  leafDoor(c,back,2.22,.19,0,1.295,2.107,'#554e49',true);
  steps(c,back,2.22,.19,1.56,1.33,{landing:.74});
  for(const [i,g]of faces.entries()){
    if(i===b.front)continue;
    const n=i===0?4:2;
    for(let j=0;j<n;j++){
      const x=i===0?4.93+j*3.673:2.18+j*8.6;
      sash(c,g,x,1.675,1.687,1.05,i*17+j,{kind:'hall'});
    }
    rect(c.detail,g,.26,.123,.31,h-.018,.028,.154,zinc);
  }
}
landmarks.club=club;


// A short sloping approach uses the same sampled rise as the collision
// surface. Both ends sit on the surveyed grade even on a sloping street.
function ramp(c,f,l,r,run,top,paint,rails=false){
  const p=f.point,y=level(c,f,(l+r)/2,run)+.021;
  const point=(u,t,h=0)=>p(u,top+(y-top)*t+h,run*t);
  c.detail.quad(point(l,0),point(r,0),point(r,1),point(l,1),col(paint));
  for(const a of [l,r]){
    c.detail.quad(point(a,0),point(a,1),point(a,1,-.091),point(a,0,-.091),col(paint));
    if(!rails)continue;
    for(const h of [.07,.61,.912])rod(c.detail,point(a,0,h),point(a,1,h),.048,rails);
    const n=Math.ceil(run/1.48);
    for(let i=0;i<=n;i++)rod(c.detail,point(a,i/n,-.073),point(a,i/n,.932),.043,rails);
    for(let i=0;i<10;i++){
      const arc=j=>p(a,y+.761+.152*Math.cos(j*Math.PI/10),run+.151*Math.sin(j*Math.PI/10));
      rod(c.fine,arc(i),arc(i+1),.042,rails);
    }
  }
  const n=Math.max(2,Math.ceil(run/.168));
  c.collision.flight(f,l,r,run/n,run/n,top,(top-y)/n,n);
}
function radialGrate(c,f,u,y,w,h,d){
  const v=u+w/2;
  for(let i=0;i<14;i++){
    const a=Math.min(1,i/6.5),b=Math.min(1,(13-i)/6.5);
    rod(c.fine,f.point(v,y,d),f.point(v-a*w,y+b*h,d),.017,cream);
  }
  rect(c.fine,f,u,w,y+.705*h,y+.733*h,d-.025,d+.026,cream);
  rect(c.fine,f,u-w*.211,.048,y,y+h,d-.025,d+.029,cream);
}
function library(c,b){
  const data=layout(c,b),{faces,h,f,w,m,d,low}=data;
  const plinth=.263,brick=b.wall,blackBrick='#756249',deck=.274;
  shell(c,b,data,c.brick,plinth,blackBrick,'#644c40',2);
  const opening=1.322,L=m-opening,R=m+opening;
  for(const [l,r]of [[0,L],[R,w]]){
    skin(c.brick,f,l,r,low,.29,0,blackBrick);
    skin(c.brick,f,l,r,.29,h,0,brick);
    for(const x of [l+.46,r-.33]){
      const offset=x<m?-.36:.28;
      plane(c.detail,f,x-.21,x+.21,.24,.29+Math.abs(offset),.018,col('#895f45'));
    }
  }
  // Entry porch and upper loggia set back inside the brick facade.
  const depth=1.63;
  for(const a of [L,R]){
    const g=frame(f,a,0,a,-depth);
    skin(c.brick,g,0,depth,low,h,0,'#995c40');
    const dir=a===L?-1:1;
    const u=a+dir*.287;
    rect(c.detail,f,u,.57,low,h,.002,.166,'#9b5b3c');
    skin(c.brick,f,u-.285,u+.285,low,h,.171,brick);
  }
  for(const [y,t]of [[2.792,3.733],[5.424,h]]){
    rect(c.b,f,m,2.66,y,t,-depth,.153,'#864a32');
    skin(c.brick,f,L,R,y,t,.17,brick);
    rect(c.detail,f,m,2.74,y-.067,y+.025,-depth,.177,y>5?'#644637':stone);
  }
  rect(c.b,f,m,2.65,low,deck,-depth-.09,.66,stone);
  rect(c.detail,f,m,2.64,deck,2.8,-depth-.19,-depth,'#d3cabe');
  rect(c.detail,f,m,2.64,3.7,5.427,-depth-.17,-depth,shadow);
  leafDoor(c,f,m-.806,deck,-depth,.87,2.013,'#493837',false,false,'#76675b');
  sash(c,f,m,3.834,2.326,1.357,217,{depth:-depth,trim:'#b5b0a5',sashes:3,kind:'hall'});
  for(const [i,x]of [m-.953,m+.96].entries()){
    // Two narrow hanging flags on the lip of the balcony.
    rod(c.detail,f.point(x,3.551,.213),f.point(x,4.981,-.217),.029,iron);
    const colors=i?['#f9f2e7','#364b99','#ca3843']:['#ddd9ca','#754d66','#b4343c'];
    for(let j=0;j<3;j++){
      const p=(k,t)=>f.point(x+.094*Math.sin(.79*k+i*2)-.055*t,4.89-.3*j-.3*t-.088*k,
                       -.178+.047*k+.07*Math.sin(k*.65+j));
      for(let k=0;k<4;k++)c.fine.quad(p(k,0),p(k+1,0),p(k+1,1),p(k,1),col(colors[j]));
    }
  }
  rect(c.fine,f,m,.532,3.277,3.619,.177,.21,'#753733');
  for(let i=0;i<5;i++)rect(c.fine,f,m,.371,3.322+i*.048,3.337+i*.048,.209,.217,'#bc886a');
  for(const [i,g]of faces.entries()){
    const count=i===2?2:i===0?4:5;
    for(let j=0;j<count;j++)for(let k=0;k<2;k++){
      const x=i===2?m+(j-.5)*7.146:g.length*(j+.5)/count;
      const y=k?3.711:.981,size=i===2?1.574:1.377;
      sash(c,g,x,y,size,1.31,j*6+i*49+k,{trim:k?white:'#bcbcae',sashes:3,kind:k?'room':'hall'});
      rect(c.detail,g,x,size+.35,y+1.342,y+1.449,.043,.131,'#d4ccb9');
      if(!k&&i===2)radialGrate(c,g,x,y,size,1.31,.156);
    }
  }
  // Large green panel, small entrance plates, drop box and public phone.
  const bank='#267851';
  rect(c.detail,f,w-2.332,4.516,2.668,3.186,.054,.131,bank);
  lettering(c.letters,f,'СБЕРБАНК РОССИИ',w-2.406,2.951,.142,2.93,.256);
  disk(c.fine,f,w-.718,2.95,.149,.147,white);
  for(let k=0;k<3;k++){
    const y=2.938+k*.047;
    for(const sign of [-1,1])rod(c.fine,f.point(w-.719,y,.153),f.point(w-.719+sign*.157,y+.08,.153),.019,bank);
  }
  rect(c.detail,f,m+.462,.386,1.901,2.304,-depth,-depth+.044,'#355383');
  rect(c.detail,f,m-.049,.408,1.955,2.298,-depth,-depth+.044,bank);
  lettering(c.letters,f,'БИБЛИОТЕКА',m+.462,2.224,-depth+.062,.351,.056);
  lettering(c.letters,f,'СБЕРБАНК',m-.049,2.211,-depth+.062,.332,.063);
  for(const x of [m+.462,m-.049])for(let i=0;i<4;i++){
    const t=2.015+i*.038;
    plane(c.fine,f,x-.146,x+.146,t,t+.013,-depth+.06,cream);
  }
  rect(c.fine,f,m-.049,.39,1.417,1.934,-depth+.01,-depth+.038,white);
  for(let j=0;j<4;j++)rect(c.fine,f,m-.049,.306,1.504+.095*j,1.534+.095*j,-depth+.042,-depth+.047,'#72849d');
  rect(c.detail,f,m+.462,.272,1.555,1.837,-depth+.01,-depth+.174,'#294e86');
  rect(c.fine,f,m+.462,.185,1.769,1.783,-depth+.178,-depth+.183,shadow);
  const phone=frame(f,R,-1.605,R,-.995);
  rect(c.fine,phone,.324,.382,1.19,2.034,.031,.114,'#29437e');
  const hood=(i,a)=>phone.point(.321+.257*Math.cos(i*Math.PI/14),1.66+.43*Math.sin(i*Math.PI/14),
                                 .072+a*(.262+.17*Math.sin(i*Math.PI/14)));
  for(let i=-5;i<19;i++)c.fine.quad(hood(i,0),hood(i+1,0),hood(i+1,1),hood(i,1),cobalt);
  rect(c.fine,phone,.339,.197,1.435,1.814,.128,.189,shadow);
  rod(c.fine,phone.point(.261,1.463,.247),phone.point(.262,1.768,.247),.057,ruby);
  label(c,f,m-3.503,3.041,.029,'ЛЕНИНА 3А',.967,.183,'#e3ded1','#435d7f');
  // Low concrete steps beside the short ramp on the right.
  const front=frame(f,0,.645,w,.645);
  steps(c,front,m+.49,deck,1.887,.996,{landing:.327,tread:.322,deck:stone,edge:'#978c7c'});
  ramp(c,front,m-1.424,m-.501,1.509,deck,stone);
  // Weathered information frame and the marked ground-side brickwork.
  const board=frame(f,m+2.661,.896,m+2.966,1.831);
  for(const u of [.044,.927])rect(c.detail,board,u,.048,-.256,1.634,-.021,.025,'#537262');
  rect(c.detail,board,.483,.917,.627,1.605,-.031,.058,'#3f705e');
  for(let i=0;i<13;i++){
    const x=.09+(i*3%7)*.116,y=.723+(i%3)*.22;
    plane(c.fine,board,x,x+.073,y,y+.106,.064,col(i%2?'#bfbd95':'#96ab91'));
  }
  for(let j=0;j<52;j++){
    const u=(j+.536)*w/52;
    if(u>L-.515&&u<R+.545)continue;
    const h=.192+.037*(j*3%9);
    for(let k=0;k<3;k++){
      const a=u-.114+.091*(k%2),z=h+k*.077;
      plane(c.fine,f,a,a+.215,z,z+.057,.025,col(['#885039','#824e3a','#975c47'][(k+j)%3]));
    }
  }
  const g=faces[1];
  rod(c.detail,g.point(.881,2.87,.053),g.point(.881,3.581,.734),.073,iron);
  turned(c.detail,g,.883,.791,[[3.364,.14],[3.467,.29],[3.602,.39],[3.632,0]],zinc,14);
  // Satellite dish, with its angled rod attached to the right wall.
  const edge=i=>g.point(.882+.361*Math.cos(i*TAU/16),3.704+.346*Math.sin(i*TAU/16),.805-.137*Math.sin(i*TAU/16));
  for(let i=0;i<16;i++)c.fine.face(g.point(.88,3.704,.701),edge(i),edge(i+1),zinc);
  rod(c.fine,edge(12),g.point(.88,3.657,1.206),.037,iron);
  ridge(c,faces[1],d,w,h,2.889,b.roof,brick,.336);
}
landmarks.library=library;


// Ленина, 5. Green profile sheet and raised perforated ramp across the
// left half of the gable end. A separate bench is on the path beyond it.
function clinic(c,b){
  const data=layout(c,b),{f,w,h,d,m,faces}=data;
  const green='#29584a',rail='#3f7156',sill='#a7a696',whiteMetal='#c3c5c1';
  shell(c,b,data,c.boards,.21,sill,green);
  ridge(c,f,w,d,h,1.44,b.roof,green,.259);
  for(const edge of [faces[1],f]){
    for(let j=1;j<55;j++){
      const x=j*w/55,top=h+1.44*(1-Math.abs(x-m)/m);
      rect(c.fine,edge,x,.023,h-.01,top,.005,.033,'#386854');
    }
    rect(c.detail,edge,m,.701,h+.526,h+.898,.019,.068,whiteMetal);
    for(let j=0;j<6;j++)rect(c.fine,edge,m,.635,h+.563+.051*j,h+.582+.051*j,.071,.091,'#747f82');
  }
  for(const [i,g]of faces.entries()){
    const n=Math.round(g.length/1.1);
    for(let j=1;j<n;j++)rect(c.fine,g,g.length*j/n,.015,.231,h-.152,.008,.019,'#c7bfa6');
    for(const u of [.115,g.length-.116])rect(c.detail,g,u,.231,.02,h,-.04,.067,green);
    const openings=i===3?[1.592]:i===1?[2.075,6.834]:i===0?[1.95,5.19,9.91]:[2.04,7.215,11.1];
    for(const [k,x]of openings.entries()){
      sash(c,g,x,1.178,1.245,1.29,i*77+k,{trim:whiteMetal,sashes:2,kind:'room'});
      rect(c.detail,g,x,1.484,2.438,2.655,.032,.186,'#bdbdb8');
      for(let j=0;j<3;j++)rect(c.fine,g,x,1.409,2.48+j*.059,2.49+j*.059,.184,.194,'#a4a9a8');
    }
  }
  const deck=Math.max(.245,level(c,f,m,2.293)+.268);
  leafDoor(c,f,m,deck,.048,1.124,2.138,'#999c9d',false,false,whiteMetal);
  for(const x of [m-1.396,m+1.391])rect(c.detail,f,x,.225,.172,h,.021,.144,green);
  const p=f.point,shade=m-.111;
  sheet(c,p(shade-1.423,2.746,2.389),p(shade+1.423,2.746,2.389),
    p(shade+1.423,3.209,.024),p(shade-1.423,3.209,.024),b.roof,1.63);
  for(const x of [shade-1.423,shade+1.423]){
    c.b.face(p(x,2.704,.034),p(x,2.737,2.367),p(x,3.208,.034),col(green));
    beam(c.detail,p(x,2.695,.071),p(x,2.695,2.402),.073,.11,iron);
  }
  for(let i=0;i<6;i++){
    const x=shade-1.32+.525*i;
    rod(c.detail,p(x,2.664,2.342),p(x,3.094,.013),.062,iron);
  }
  for(const x of [m-1.094,m+1.094])for(const z of [.162,1.99]){
    rect(c.detail,f,x,.065,-.09,2.911-.09*z,z-.035,z+.035,green);
  }
  steps(c,f,m,deck,2.113,2.535,{landing:2.032,tread:.333,deck:'#384c45',edge:'#688374'});
  const side=frame(f,m+1.058,1.927,m+1.058,.222);
  ramp(c,side,0,1.651,4.537,deck,rail,rail);
  for(const y of [.606,.908]){
    rod(c.detail,p(m-1.036,y+deck,.197),p(m-1.036,y+deck,2.13),.039,rail);
    rod(c.detail,p(m-1.036,y+deck,2.13),p(m-1.036,y+deck-.165,2.428),.039,rail);
    rod(c.detail,p(m+1.036,y+deck,1.95),p(m+1.036,y+deck-.165,2.428),.039,rail);
  }
  for(const s of [-1,1])rod(c.detail,p(m+s*1.032,deck-.245,2.39),p(m+s*1.032,deck+.819,2.39),.04,rail);
  for(let j=0;j<30;j++){
    const x=.06+j*.148,y=deck+(.026+level(c,side,.899,4.537)-deck)*x/4.537;
    rect(c.fine,side,.817,1.522,y,y+.009,x,x+.024,'#609375');
  }
  rect(c.detail,f,m+2.375,.926,2.034,2.742,.037,.075,'#31557e');
  lettering(c.letters,f,'КОМАРИХИНСКИЙ',m+2.375,2.536,.09,.831,.085);
  lettering(c.letters,f,'ФАП',m+2.375,2.356,.09,.38,.175);
  for(let j=0;j<3;j++)rect(c.fine,f,m+2.375,.727,2.127+j*.048,2.138+j*.048,.082,.089,'#aabdbf');
  rect(c.detail,f,m-.96,.241,1.562,2.078,.024,.262,whiteMetal);
  rect(c.fine,f,m-.96,.128,1.907,1.98,.263,.275,iron);
  disk(c.fine,f,m-.746,2.727,.249,.038,ruby);
  disk(c.fine,f,m+.864,1.918,.082,.104,ruby);
  disk(c.fine,f,m+.864,1.918,.086,.083,white);
  rod(c.fine,p(m+.809,1.991,.091),p(m+.919,1.845,.091),.019,ruby);
  rect(c.fine,f,m,.183,1.683,1.941,.142,.153,'#d7d8ce');
  for(let j=0;j<5;j++)rect(c.fine,f,m,.146,1.853-j*.028,1.861-j*.028,.154,.159,'#778175');
  bench(c,f,m+3.03,2.371,1.744,'#cdac78');
  const y=level(c,f,m+1.785,2.54);
  rect(c.detail,f,m+1.785,.318,y,y+.426,2.337,2.731,'#364b80');
  rect(c.detail,f,m+1.785,.249,y+.424,y+.441,2.381,2.687,'#232b3b');
  for(const sign of [-1,1])rect(c.fine,f,m+1.785+sign*.147,.029,y+.285,y+.718,2.345,2.385,iron);
  rect(c.fine,f,m+1.785,.335,y+.7,y+.735,2.343,2.716,iron);
  const drain=m-1.659;
  turned(c.detail,f,drain,.176,[[.101,.064],[2.891,.064]],green,8);
  rod(c.detail,p(drain,.159,.176),p(drain,.047,.445),.111,green);
}
landmarks.clinic=clinic;


// The school and nursery have low sheet roofs over several connected
// wings. Build a continuous ceiling on the surveyed outline before the
// individual sloping panels. The short returns keep their own eaves.
function lowRoofs(c,b,data,bands){
  const {h,Y,p,f,faces}=data;
  c.polygon(c.b,[p],Y+h+.019,col(b.roof));
  for(const [i,g]of faces.entries()) {
    const end=g.length;
    rect(c.b,g,end/2,end+.255,h-.117,h+.066,-.121,.239,'#79746b');
    rect(c.detail,g,end/2,end+.322,h+.034,h+.098,-.099,.265,b.roof);
    if(end>9.15&&i!==b.front){
      rect(c.detail,g,.363,.102,.177,h,.031,.157,'#aaa89e');
      rod(c.fine,g.point(.363,.212,.116),g.point(.363,.057,.397),.107,'#aaa89e');
    }
  }
  for(const [a,l,r,back,front,dy]of bands){
    const p=f.point,y=h+.066+a*.004,mid=(back+front)/2;
    for(const d of [back,front]){
      sheet(c,p(l,y,d),p(r,y,d),p(r,y+dy,mid),p(l,y+dy,mid),b.roof);
    }
    for(const x of [l,r]){
      c.b.face(p(x,y,back),p(x,y,front),p(x,y+dy,mid),col(b.wall));
      for(const z of [back,front])rod(c.detail,p(x,y,z),p(x,y+dy,mid),.089,b.roof,.15);
    }
    rod(c.detail,p(l,y+dy,mid),p(r,y+dy,mid),.119,b.roof);
  }
}
function tire(c,f,u,d,s,paint){
  const y=level(c,f,u,d);
  turned(c.detail,f,u,d,[[y-.073,.31*s],[y+.03,.33*s],[y+.153,.323*s],[y+.18,.237*s],[y+.135,.204*s],[y+.13,0]],
    i=>i===5?'#67573d':paint,12);
  flowers(c,f,u,y+.132,d,.213*s,7,paint===white?'#bb4687':'#bd8746');
}
function schoolDoor(c,f,u,y,w){
  rect(c.detail,f,u,w+.137,y-.029,y+2.729,-.015,.078,'#d4d6d1');
  rect(c.detail,f,u,w-.022,y,y+2.664,.073,.092,'#30404b');
  for(const s of [-1,1]){
    const x=u+s*.329;
    rect(c.detail,f,x,.647,y,y+2.068,.096,.13,white);
    newtownPane(c.glass,f,x-.263,x+.264,y+.102,y+.739,.142,29+s,'entry');
    newtownPane(c.glass,f,x-.263,x+.264,y+.822,y+1.983,.142,41+s,'entry');
    rect(c.detail,f,u+s*.673,.082,y,y+2.688,.096,.16,white);
    rod(c.fine,f.point(u+s*.14,y+.927,.232),f.point(u+s*.14,y+1.353,.232),.037,zinc);
    for(const h of [.941,1.34])rod(c.fine,f.point(u+s*.14,y+h,.137),f.point(u+s*.14,y+h,.237),.028,zinc);
  }
  rect(c.detail,f,u,w,y+2.059,y+2.119,.091,.163,white);
  rect(c.detail,f,u,w,y+.751,y+.821,.092,.168,white);
  newtownPane(c.glass,f,u-.626,u+.626,y+2.118,y+2.654,.132,9,'hall');
  disk(c.fine,f,u+.32,y+1.422,.155,.064,'#fad649');
}
function schoolStairs(c,f,u,top){
  const P=f.point,width=7.24,landing=2.635,run=5.167,count=8;
  const y=level(c,f,u,run);
  const drop=(top-y)/count,step=(run-landing)/(count-1),edge='#dfb847';
  for(let i=0;i<count;i++){
    const a=i===0?-.016:landing+(i-1)*step,b=landing+i*step,t=top-i*drop;
    rect(c.detail,f,u,width,y-.36,t-.049,a,b,'#8e897f');
    rect(c.detail,f,u,width+.028,t-.052,t,a,b+.023,i===0||i===count-1?edge:'#aaa596');
    if(i<2||i===count-1)rect(c.detail,f,u,width,t-.137,t-.045,b,b+.026,edge);
  }
  c.collision.flight(f,u-width/2,u+width/2,landing,step,top,drop,count);
  for(const sign of [-1,1]){
    const a=u+sign*(width/2+.166),L=a-.166,R=a+.166;
    rect(c.b,f,a,.332,y-.48,top+.017,-.01,landing,'#9b998f');
    const pts=x=>[P(x,top+.02,landing),P(x,y+.039,run+.158),P(x,y-.361,run+.158),P(x,y-.36,landing)];
    for(const x of [L,R])c.b.quad(...pts(x),stone);
    const A=pts(L),B=pts(R);
    c.b.quad(A[0],B[0],B[1],A[1],cream);
    c.b.quad(A[1],B[1],B[2],A[2],stone);
    for(let j=0;j<=4;j++){
      const d=j<2?.3+j*2.18:landing+(j-1)*(run-landing)/3,t=j<2?top:top-(j-1)*(top-y)/3;
      rod(c.detail,P(a,t-.04,d),P(a,t+1.012,d),.057,zinc);
    }
    for(const h of [.574,.984]){
      rod(c.detail,P(a,top+h,.154),P(a,top+h,landing),.049,zinc);
      rod(c.detail,P(a,top+h,landing),P(a,y+h,run),.049,zinc);
    }
  }
}
function school91(c,b){
  const data=layout(c,b),{f,faces,h,w}=data;
  const p=f.point,deck=Math.max(1.165,level(c,f,17.82,5.12)+1.189);
  shell(c,b,data,c.brick,deck+.156,'#e6e6df','#ada891');
  // Thirteen window bays to the left of the two entrance doors.
  const u=18.29,gap=2.634;
  for(const [i,g]of faces.entries()){
    for(const y of [deck-.466,deck+.13])rect(c.detail,g,g.length/2,g.length+.157,y-.053,y+.073,-.027,.097,white);
    rect(c.detail,g,g.length/2,g.length+.044,h-.396,h-.267,.019,.06,'#c2b79b');
    const gym=[10,11,12].includes(i);
    const n=i===1?21:g.length<5?0:Math.floor(g.length/(gym?3.68:2.896));
    for(let j=0;j<n;j++){
      const x=i===1?u+(j-6.5)*gap:g.length*(j+.5)/n;
      for(let floor=0;floor<2;floor++){
        if(!floor&&(gym||i===1&&(j===6||j===7)))continue;
        const y=gym?3.527:floor?5.068:deck+.699;
        const ww=gym?2.291:1.896,hh=gym?3.169:1.958;
        sash(c,g,x,y,ww,hh,511+i*34+floor*11+j,{trim:white,kind:'hall',sashes:1});
        rect(c.detail,g,x,ww+.285,y+hh+.035,y+hh+.168,.034,.116,'#c5bca4');
        rect(c.fine,g,x,ww+.219,y-.137,y-.049,.047,.218,white);
        plane(c.detail,g,x-.034,x+.034,y+hh*.71,y+hh,.088,white);
        for(const sign of [-1,1])rect(c.fine,g,x+sign*.272,.062,y+.013,y+hh*.728,.074,.119,white);
      }
    }
  }
  for(const s of [-1,1])schoolDoor(c,f,u+s*gap/2,deck,2.011);
  rect(c.detail,f,u,.544,deck,deck+2.755,.024,.233,white);
  rect(c.detail,f,u,.551,deck,deck+1.306,.236,.261,'#787f7d');
  rect(c.detail,f,u,.458,deck+1.537,deck+2.139,.268,.311,'#30604a');
  lettering(c.letters,f,'ШКОЛА',u,deck+1.978,.329,.411,.096);
  lettering(c.letters,f,'91',u,deck+1.809,.329,.175,.126);
  for(let j=0;j<3;j++)plane(c.fine,f,u-.165,u+.165,deck+1.608+j*.033,deck+1.62+j*.033,.328,cream);
  label(c,f,.465,3.256,.065,'ШКОЛЬНАЯ 2',.689,.255,'#2c5785');
  schoolStairs(c,f,u,deck);
  const bottom=deck+3.206,top=bottom+.31;
  rect(c.detail,f,u,5.681,deck+2.857,bottom,.003,.357,white);
  rect(c.b,f,u,6.155,bottom,top,-.017,3.172,'#cccac3');
  rect(c.detail,f,u,6.206,top-.074,top+.036,-.01,3.193,zinc);
  for(const sign of [-1,1]){
    const a=u+sign*2.557;
    turned(c.detail,f,a,2.356,[[deck,.221],[deck+.124,.211],[deck+.181,.167],[bottom-.211,.151],
      [bottom-.163,.213],[bottom-.052,.234],[bottom,.224]],i=>i===3?'#b6b8b3':white,14);
    rect(c.detail,f,a,.328,deck,bottom,.071,.352,white);
    rect(c.detail,f,a,.337,deck,deck+1.394,.152,.368,'#7f8785');
    turned(c.fine,f,u+sign*1.371,1.94,[[bottom-.186,.063],[bottom-.116,.091],[bottom-.093,.035],[bottom,.034]],iron,9);
    rod(c.fine,p(u+sign*3,top+1,0),p(u+sign*3,top+1,3.111),.033,iron);
    for(let j=0;j<3;j++)rod(c.fine,p(u+sign*3,top,j+.153),p(u+sign*3,top+1,j+.153),.024,iron);
    rod(c.fine,p(a+sign*.46,top-.043,2.138),p(a+sign*1.696,top-.117,.041),.051,rust);
  }
  for(let j=0;j<=8;j++)rod(c.fine,p(u-3+j*.75,top,3.109),p(u-3+j*.75,top+1.002,3.109),.028,iron);
  for(const y of [.443,1.01])rod(c.fine,p(u-3.03,top+y,3.112),p(u+3.03,top+y,3.112),.033,iron);
  rod(c.detail,p(u+.26,top,2.768),p(u+.26,top+2.738,2.768),.042,zinc);
  flag(c,f,u+.26,top+1.27,2.764,undefined,1.118);
  lowRoofs(c,b,data,[
    [0,-.16,56.511,-15.886,.203,.534],
    [1,-.15,12.189,-17.048,-15.341,.165],
    [2,48.692,56.506,-21.733,-14.128,.337],
    [3,11.829,24.167,-30.121,-14.63,.509],
    [4,23.86,26.094,-30.124,-19.569,.297],
    [5,8.78,29.323,-50.594,-29.807,.747]
  ]);
  for(const x of [4.831,14.171,23.714,33.821,47.993])turned(c.detail,f,x,-7.786,
    [[h+.312,.224],[h+.983,.221],[h+.999,.244],[h+1.088,.237],[h+1.09,0]],i=>i>2?'#534c49':'#84604e',10);
  for(const x of [12.63,23.59])chimney(c,f,x,h+.492,-40.36,.748,'#6c665a');
  // Whitewashed and pale blue tyres filled with flowers on either side.
  for(const sign of [-1,1])for(let i=0;i<(sign>0?12:6);i++){
    const x=u+sign*(5.715+1.937*i);
    tire(c,f,x,1.75+.32*(i%2),1.47,i%2?white:'#9ac6d4');
  }
  // The central pedestrian gate is left passable between two short wings.
  const gate=location(c,1240.952,1509.24,155.2),g=gate.point;
  for(const side of [-1,1]){
    for(const x of [.638,1.584])rect(c.detail,gate,side*x,.087,-.25,1.42,-.043,.045,zinc);
    for(let i=1;i<6;i++)rect(c.fine,gate,side*(.638+i*.158),.019,.113,1.26,-.014,.026,white);
    for(const y of [.131,.806,1.257])rod(c.detail,g(side*.637,y),g(side*1.591,y),.037,white);
  }
}
landmarks.school91=school91;


// Привокзальная, 6. The entrance lies in the re-entrant angle of the two
// whitewashed wings. A double row of square flags follows the window wall.
function kindergarten(c,b){
  const data=layout(c,b),{faces,h}=data;
  shell(c,b,data,c.brick,.365,'#c3bdae',cream);
  for(const [i,g]of faces.entries()){
    const n=[5,5,5,0,4,4,0,5,4,4,0,0][i];
    rect(c.detail,g,g.length/2,g.length+.062,.302,.402,.012,.118,'#ddd9c6');
    for(let j=0;j<n;j++){
      const slim=i===0&&j>=3;
      const x=(j+.5)*g.length/n+(i===0?-.214:0),w=slim?.809:1.521;
      sash(c,g,x,.941,w,1.731,581+i*31+j,
        {trim:'#e6e1d2',kind:'room',sashes:slim?1:2});
      rect(c.detail,g,x,w+.26,2.696,2.784,.012,.11,'#e2decc');
      for(const y of [1.739,2.187])rect(c.fine,g,x,w,y,y+.046,.073,.095,'#d3cdbd');
      if((i+j)%2)for(let k=0;k<4;k++){
        const q=x-.347+.19*k;
        rect(c.fine,g,q,.168,.516+.081*(k%2),.592+.081*(k%2),.012,.018,k%2?'#c9bba2':'#cdc7b6');
      }
    }
  }
  const a=faces[0],u=a.length-.755,plaque=tint('#7a966c',1.039);
  rect(c.detail,a,u,1.062,1.764,2.702,.05,.101,iron);
  rect(c.detail,a,u,.84,1.916,2.546,.107,.136,plaque);
  lettering(c.letters,a,'ДЕТСКИЙ САД',u,2.337,.151,.77,.14,'#885248');
  lettering(c.letters,a,'27',u,2.149,.151,.39,.167,'#855044');
  rect(c.fine,a,u+.613,.151,2.036,2.37,.052,.117,ruby);
  label(c,a,u+.461,1.621,.056,'ПРИВОКЗАЛЬНАЯ 6',.574,.125,'#e9e4da','#3c4847');
  const entrance=faces[11];
  const levelAtDoor=Math.max(.222,level(c,entrance,.992,1.325)+.22);
  leafDoor(c,entrance,1.004,levelAtDoor,.034,1.207,2.113,'#7e8073',true);
  steps(c,entrance,1.01,levelAtDoor,1.864,1.45,{landing:.877});
  rect(c.b,entrance,1.01,2.044,2.686,2.849,-.014,1.424,'#d4d3c6');
  for(const x of [.088,1.927])rect(c.detail,entrance,x,.123,levelAtDoor,2.703,1.26,1.384,cream);
  const service=faces[3];
  leafDoor(c,service,1.652,.271,.019,1.141,2.115,'#84877d');
  steps(c,service,1.645,.271,1.544,1.51,{landing:.99});
  rect(c.detail,service,1.633,1.869,2.491,2.621,.04,.945,zinc);
  lowRoofs(c,b,data,[
    [0,-.156,14.966,-16.733,-.829,.482],
    [1,-.143,3.226,-1.126,.143,.113],
    [2,3.018,16.924,-1.013,13.381,.346],
    [3,16.673,32.936,1.546,16.018,.397],
  ]);
  for(const [x,z]of [[6,-9.62],[8,6.42],[14,6.12],[19,7.382],[26,8.51]]){
    chimney(c,data.f,x,h+.209,z,.679,'#86847b');
  }
  for(let j=0;j<27;j++){
    const x=.503+j*.537;
    for(let i=0;i<2;i++){
      const z=1.578+.506*i;
      const y=level(c,a,x,z);
      rect(c.detail,a,x,.506,y-.071,y+.054+(j%3)*.003,z-.237,z+.239,(j*9+i)%5?'#a79d87':'#b7ad92');
    }
    if(j%2===1)flowers(c,a,x,level(c,a,x,.659)+.025,.659,.539,13,j%3?'#ad6974':'#d7b45d');
  }
  for(let j=0;j<4;j++)tire(c,a,3.06+3.136*j,3.404,1.29,j%2?'#94b2c5':'#cfb585');
  const pole=faces[9],base=level(c,pole,7.127,5.426),p=pole.point;
  rod(c.detail,p(7.127,base-.35,5.426),p(7.127,base+5.159,5.426),.069,'#b6c0bd');
  turned(c.fine,pole,7.127,5.426,[[base+5.115,.02],[base+5.21,.062],[base+5.26,0]],gold,8);
  bench(c,pole,7.766,4.326,1.755,'#689174');
}
landmarks.garden27=kindergarten;


// Храм «Утоли моя печали». Timber sections follow the logwork visible
// during construction. The cobalt sheets, drums and crosses follow the
// photograph of the completed south facade.
const timber='#705543',oak='#a4754f',endgrain='#eae6d9',churchBlue='#144fb4';
function churchWall(c,f,base,top,left=true,right=true) {
  const w=f.length;
  plane(c.b,f,0,w,base,.424,0,col('#817569'));
  skin(c.log,f,0,w,.401,top,0,timber,2.922,2.887);
  rect(c.detail,f,w/2,w+.146,.369,.473,-.02,.082,'#594638');
  for(const k of [0,1]){
    if(k?!right:!left)continue;
    const x=k?w-.153:.153;
    rect(c.detail,f,x,.204,.399,top,.01,.202,'#614a38');
    const n=Math.round((top-.4)/.24);
    for(let j=0;j<n;j++){
      const y=.407+(j+.49)*(top-.4)/n,r=(top-.4)/n*.541;
      disk(c.detail,f,x,y,.213,r,j%3?endgrain:'#bdb399',8);
    }
  }
}
function archedWindow(c,f,x,y,w,h,paint='#ddbe91'){
  const m=y+h-w/2,p=f.point;
  const arch=(u,r,d)=>p(x+r*Math.cos(u),m+r*Math.sin(u),d);
  const r=w/2;
  rect(c.detail,f,x,w+.218,y-.066,m,.017,.089,paint);
  rect(c.detail,f,x,w,y,m,.088,.108,'#312e2b');
  for(let j=0;j<14;j++){
    const a=Math.PI*j/14,b=Math.PI*(j+1)/14;
    c.detail.quad(arch(a,r,.093),arch(a,r+.111,.093),arch(b,r+.111,.093),arch(b,r,.093),col(paint));
    c.detail.face(p(x,m,.102),arch(a,r,.102),arch(b,r,.102),col('#4d4340'));
  }
  for(const s of [-1,1])newtownPane(c.glass,f,x+s*w*.231-w*.191,x+s*w*.231+w*.191,y+.054,m-.047,.119,
    161+s,'hall');
  rect(c.detail,f,x,.062,y,m+r,.108,.135,'#9f7453');
  rect(c.detail,f,x,w,m-.038,m+.013,.102,.133,'#926442');
  rect(c.fine,f,x,w+.224,y-.064,y+.004,.007,.162,paint);
  for(const j of [-1,1])rod(c.fine,p(x,m,.137),p(x+j*.694*r,m+.7*r,.137),.026,oak);
}
function archRoof(c,f,l,r,z,base,half,rise,keel=true){
  const p=f.point,color=churchBlue;
  // Two bends at the shoulder and a pointed central crest distinguish
  // the traditional barrel roof from a straight two-slope gable.
  const profile=keel?[[1,0],[.494,.229],[.483,.367],[.441,.52],[.351,.658],[.214,.78],[.077,.9],[0,1]]:
    [[1,0],[0,1]];
  for(const sign of [-1,1]){
    const q=(x,[t,s])=>p(x,base+rise*s,z+sign*half*t);
    for(let i=1;i<profile.length;i++){
      const a=profile[i-1],b=profile[i];
      sheet(c,q(l,a),q(r,a),q(r,b),q(l,b),color,1.78);
      for(const x of [l,r]){
        const A=q(x,a),B=q(x,b),a0=p(x,base,z+sign*half*a[0]),b0=p(x,base,z+sign*half*b[0]);
        if(a[1]===0)c.b.face(A,B,b0,col(oak));
        else c.b.quad(a0,A,B,b0,col(oak));
        rod(c.detail,A,B,.105,'#1f437d');
      }
    }
  }
}
function orthodoxCross(c,f,u,d,y,size,paint=gold){
  const p=(x,h)=>f.point(u+x*size,y+h*size,d);
  for(const [a,b]of [[[0,0],[0,1]],[[-.253,.565],[.254,.565]],[[-.145,.799],[.146,.799]],[[-.176,.198],[.176,.337]]]){
    rod(c.b,p(...a),p(...b),size*.032,paint);
  }
}
function dome(c,f,u,d,y,s,paint='#193c8b'){
  const part=(sections,color)=>turned(c.b,f,u,d,sections.map(([h,r])=>[y+h*s,r*s]),color,s>.7?16:12);
  part([[0,.641],[.143,.657],[.231,.493],[.745,.463],[.786,.564],[.874,.565],[.971,.474]],'#e2e2dd');
  part([[.969,.476],[1.126,.624],[1.345,.711],[1.572,.682],[1.759,.568],
        [1.958,.326],[2.084,.177],[2.264,.067],[2.361,.034]],paint);
  part([[2.257,.026],[2.304,.08],[2.378,.083],[2.476,.025]],gold);
  orthodoxCross(c,f,u,d,y+2.368*s,1.356*s);
}
function octagon(c,f,x,z,r0,h0,h1,r1,paint){
  const p=(j,r,y)=>f.point(x+r*Math.cos((j+.5)*TAU/8),y,z+r*Math.sin((j+.5)*TAU/8));
  for(let j=0;j<8;j++){
    const A=p(j,r0,h0),B=p(j+1,r0,h0),C=p(j+1,r1,h1),D=p(j,r1,h1);
    const low=r0*.35,hi=r1*.35;
    c.slate.quad(A,B,C,D,col(paint),[[-low,0],[low,0],[hi,1.68],[-hi,1.68]]);
    rod(c.b,A,B,.105,'#234578',.116);
    rod(c.detail,A,D,.059,tint(paint,1.18));
  }
}
function eightSides(c,f,x,z,r,bottom,top){
  const p=j=>f.point(x+r*Math.cos((j+.5)*TAU/8),0,z+r*Math.sin((j+.5)*TAU/8));
  for(let j=0;j<8;j++){
    const g=wallFrame(xz(p(j+1)),xz(p(j)),f.point(0,0)[1]),u=g.length/2;
    skin(c.log,g,0,g.length,bottom,top,0,timber,2.881,2.907);
    for(const y of [bottom+.115,top-.116])rect(c.detail,g,u,g.length+.284,y-.092,y+.093,-.03,.129,'#684831');
    rect(c.detail,g,.085,.167,bottom,top,.033,.14,'#523c30');
    for(let k=0;k<8;k++)disk(c.fine,g,.063,bottom+.12+.226*k,.168,.106,k%2?'#a08a70':'#8b6f51',8);
    if(j%2===0)continue;
    const y=(top+bottom)/2;
    disk(c.detail,g,u,y,.087,.59,'#573623');
    disk(c.detail,g,u,y,.104,.531,'#b39254');
    disk(c.detail,g,u,y,.121,.466,'#773742');
    for(let i=0;i<8;i++){
      const a=TAU*i/8;
      disk(c.fine,g,u+.311*Math.cos(a),y+.311*Math.sin(a),.14,.107,i%2?'#b8a260':'#799073',8);
    }
    disk(c.fine,g,u,y,.165,.121,'#d7be6f',9);
  }
}
function church(c,b){
  const {faces,low}=layout(c,b);
  const f=faces[2],p=f.point;
  const ranges=[
    [.14,2.615,3.185,3.095,1.214,false],
    [2.615,5.12,3.634,3.365,1.647,false],
    [5.12,9.059,3.813,3.665,2.644,true],
    [9.059,15.902,4.773,4.866,1.095,false],
    [15.902,20.158,3.809,3.504,2.519,true],
    [20.158,24.901,3.237,3.211,1.347,false],
  ];
  for(const [i,[l,r,s,h,dy,bend]]of ranges.entries()){
    const a=-5+s,z=-5-s,L=r-l;
    const front=frame(f,l,a,r,a),back=frame(f,r,z,l,z);
    for(const g of [front,back]){
      churchWall(c,g,low,h);
      const n=i===3?2:1;
      for(let j=0;j<n;j++){
        const u=L*(j+.5)/n;
        archedWindow(c,g,u,1.51,i===0?.776:.988,i===0?1.28:1.488);
      }
      if(i===3&&g===front){
        // Easter cloth on the southern wall in the photograph of the
        // completed log church, with both arched frames still visible.
        rect(c.detail,g,L/2,3.46,1.556,3.108,.183,.218,'#eae6db');
        for(const [j,title]of ['ХРИСТОС ВОСКРЕСЕ','ВОИСТИНУ ВОСКРЕСЕ'].entries()){
          lettering(c.letters,g,title,L/2,2.822-j*.956,.245,3.251,.224,'#9c4648');
        }
        for(const sign of [-1,1]){
          const x=L/2+sign*.849;
          for(let k=0;k<5;k++){
            const u=x+.19*(k-2),h=2.41-.043*Math.abs(k-2);
            disk(c.fine,g,u,h,.236,k===2?.131:.082,k%2?'#a5a24e':'#b86b6d',9);
            plane(c.fine,g,u-.015,u+.014,2.129,h-.041,.239,leaf);
          }
        }
      }
      if(i===3)for(const x of [.426,L-.426]){
        const side=frame(g,x,-1.23,x,.389);
        archRoof(c,side,-.064,1.708,0,h-.087,.827,1.414,true);
      }
    }
    for(const g of [frame(f,l,z,l,a),frame(f,r,a,r,z)])churchWall(c,g,low,h);
    archRoof(c,f,l-.274,r+.274,-5,h-.039,s+.384,dy,bend);
  }
  // Additional small frontons over the east and west arms.
  for(const [x,h,s]of [[7.092,6.192,.514],[18.041,5.987,.511]]){
    rect(c.b,f,x,.722,h-.027,h+.344,-5.36,-4.64,'#c7cee0');
    dome(c,f,x,-5,h+.173,s);
  }
  const face=frame(f,24.909,-1.763,24.909,-8.237),entry=face.length/2;
  leafDoor(c,face,entry,.461,.018,1.421,2.253,'#704328',true,false,'#c5a379');
  for(let i=0;i<13;i++){
    const x=entry+.103*(i-6);
    rect(c.fine,face,x,.013,.461,2.733,.133,.151,'#946343');
  }
  steps(c,face,entry,.461,2.837,2.657,{landing:.957,tread:.35,deck:'#ab9276',edge:'#d6c4a3'});
  for(const side of [-1,1])rect(c.detail,face,entry+side*1.564,.109,.419,3.15,.052,.211,endgrain);
  // Central eight-sided drum and the narrower bell tower above the north arm.
  const x=12.481,z=-5;
  eightSides(c,f,x,z,3.519,4.918,7.148);
  octagon(c,f,x,z,4.257,7.098,9.417,.581,churchBlue);
  dome(c,f,x,z,9.336,1.048);
  for(const h of [1.361,1.746])for(let j=0;j<12;j++){
    const t=TAU*(j+(h>1.5?.5:0))/12,r=h>1.5?.625:.75;
    const g=frame(f,x+r*Math.cos(t),z+r*Math.sin(t),x+r*Math.cos(t)+Math.sin(t),z+r*Math.sin(t)-Math.cos(t));
    star(c,g,0,9.336+h*1.048,.021,.068,'#f2dc9f');
  }
  const bx=15.997,bz=-7.893;
  turned(c.b,f,bx,bz,[[5.075,1.341],[6.737,1.352],[6.862,1.481],[7.056,1.481],[7.061,0]],timber,8,Math.PI/8);
  for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4,u=bx+1.267*Math.cos(a),v=bz+1.267*Math.sin(a);
    rod(c.detail,p(u,7.021,v),p(u,7.852,v),.115,oak);
  }
  turned(c.detail,f,bx,bz,[[7.165,.49],[7.232,.415],[7.552,.267],[7.673,.095]],'#78613d',10);
  octagon(c,f,bx,bz,1.747,7.713,9.842,.374,churchBlue);
  dome(c,f,bx,bz,9.648,.601,'#cc9b36');
  const cross=location(c,1598.426,943.312,-163);
  rect(c.detail,cross,0,.745,-.143,.244,-.369,.373,'#807b6f');
  orthodoxCross(c,cross,0,0,.192,2.624,'#825938');
  rect(c.detail,cross,0,.484,1.17,1.682,.012,.112,'#8e603b');
  rect(c.detail,cross,0,.483,1.701,1.793,.01,.246,oak);
}
landmarks.uto=church;


// Open blue stage on the west side of the war memorial, with a high
// timber floor and a roof falling away from the audience.
function stage(c,b) {
  const {faces,f,w,d,h,low}=layout(c,b);
  const blue='#2e79aa',paint='#508abd',base=.496;
  rect(c.b,f,w/2,w,low,base-.086,-d,0,'#676258');
  rect(c.detail,f,w/2,w+.123,.12,base-.044,-d-.025,.065,blue);
  const n=23;
  for(let i=0;i<n;i++){
    const z=-d+(d+.102)*i/n;
    rect(c.detail,f,w/2,w+.157,base-.049,base,z,z+(d+.102)/n-.008,i%3?'#90785f':'#9a866f');
  }
  for(const [i,g] of faces.entries()){
    if(i===1)continue;
    const wall=i===3?h-.51:base+1.303;
    rect(c.b,g,g.length/2,g.length+.049,base,wall,-.093,.026,blue);
    if(i===3){
      skin(c.boards,g,0,g.length,base,wall,-.112,paint,2.36,2.136);
      for(let j=0;j<=4;j++)rect(c.detail,g,g.length*j/4,.091,base,wall,-.167,-.081,blue);
    }else{
      for(let j=0;j<24;j++){
        const x=(j+.5)*g.length/24;
        rect(c.fine,g,x,g.length/24-.013,base,wall,-.126,.047,j%3?paint:blue);
      }
      rect(c.detail,g,g.length/2,g.length+.076,wall,wall+.089,-.156,.121,blue);
    }
  }
  const p=f.point;
  for(const x of [.06,w-.06])for(const z of [-d+.09,-d*.5,-.07]){
    rect(c.detail,f,x,.142,base-.02,h+.13*z,z-.074,z+.074,blue);
  }
  for(let i=0;i<=5;i++){
    const z=-d+i*d/5;
    rect(c.detail,f,w/2,w+.304,h-.116+.124*z,h+.013+.124*z,z-.054,z+.054,blue);
  }
  for(let i=0;i<19;i++){
    const z=-d-.25+i*(d+.611)/19,k=z+(d+.611)/19;
    c.detail.quad(p(-.177,h+.124*z,z),p(w+.177,h+.124*z,z),p(w+.177,h+.124*k,k),
      p(-.177,h+.124*k,k),col(i%3?paint:blue));
  }
  sheet(c,p(-.31,h-.62,-d-.26),p(w+.31,h-.62,-d-.26),p(w+.31,h+.166,.355),p(-.31,h+.166,.355),b.roof);
  rect(c.b,f,w/2,w+.611,h-.069,h+.155,.264,.368,blue);
  for(const x of [-.266,w+.264])rod(c.detail,p(x,h-.715,-d-.268),p(x,h+.089,.335),.106,blue,.219);
}
landmarks.stage=stage;
function star(c,f,u,y,d,r,paint){
  const P=i=>f.point(u+Math.sin(i*Math.PI/5)*r*(i%2?.432:1),y+Math.cos(i*Math.PI/5)*r*(i%2?.432:1),d);
  for(let i=0;i<10;i++)c.detail.face(P(i),P(i+1),f.point(u,y,d+.264*r),tint(paint,i%2?.781:1.138));
}
function plaque(c,f,u,y,w,h){
  rect(c.detail,f,u,w,y,y+h,.037,.11,'#393d42');
  for(let i=0;i<2;i++)for(let j=0;j<15;j++){
    const size=w*(.257+.136*(.5+.5*Math.cos(i*54.48+j*13.3)));
    const low=y+h*(.053+j*.059);
    rect(c.fine,f,u+(.43-i)*w*.446,size,low,low+.012,.111,.121,'#a9aaa4');
  }
  rect(c.fine,f,u,w*.623,y+.94*h,y+.966*h,.114,.127,'#cbc5b1');
}
function warMemorial(c){
  const f=location(c,1008.318,1494.712,160),p=f.point;
  const panel='#943c37',plinth='#aaaaa6',base=.201;
  // Raised slab and the red five-pointed pavement star on the front axis.
  rect(c.b,f,0,7.932,-.49,base-.035,-1.084,5.661,'#a59f95');
  rect(c.detail,f,0,7.972,base-.066,base,-1.081,5.681,'#c3beb0');
  c.collision.flight(frame(f,-3.966,-1.08,3.966,-1.08),0,7.932,6.76,.231,base,0,1);
  for(let i=0;i<10;i++){
    const mark=k=>p(Math.sin(k*Math.PI/5)*(k%2?.536:1.192),base+.014,
                       3.393+Math.cos(k*Math.PI/5)*(k%2?.536:1.192));
    c.detail.face(p(0,base+.014,3.393),mark(i),mark(i+1),ruby);
  }
  rect(c.b,f,0,5.487,base,base+.307,-.984,-.318,plinth);
  rect(c.b,f,0,5.543,base+.299,base+1.06,-.915,-.377,'#d1d1c7');
  rect(c.detail,f,0,5.389,base+.368,base+.984,-.377,-.352,panel);
  lettering(c.letters,f,'ВЕЧНО ЖИВЫЕ',0,base+.689,-.321,5.328,.574,'#ebdfcb');
  rect(c.b,f,0,2.071,base,base+.24,-.773,1.44,'#d5d3c9');
  rect(c.detail,f,0,2.146,base+.233,base+.305,-.809,1.489,white);
  rect(c.b,f,0,.666,base+.299,6.239,-.229,.211,plinth);
  rect(c.detail,f,0,.613,base+.32,6.21,.207,.237,'#b2b1ad');
  for(const [x,y,text]of [[.352,3.249,'1941'],[-.341,2.611,'1945']]){
    rect(c.detail,f,x,.859,y-.162,y+.161,.225,.278,'#d8d3c6');
    lettering(c.letters,f,text,x,y,.301,.711,.276,'#a33731');
  }
  star(c,f,0,5.732,.274,.584,'#70644b');
  star(c,f,0,5.731,.335,.481,'#872721');
  disk(c.fine,f,0,5.732,.482,.306,gold,22);
  disk(c.fine,f,0,5.732,.491,.262,cream,22);
  disk(c.fine,f,0,5.732,.505,.191,'#8c2e27',22);
  rod(c.fine,p(-.087,5.662,.53),p(.053,5.831,.53),.023,gold);
  rod(c.fine,p(.016,5.842,.53),p(.128,5.771,.53),.038,gold);
  for(const s of [-1,1]){
    // Three black memorial tablets set on angled wings.
    const lf=frame(f,s*3.706,.337-1.017*s,s*3.706,.337+1.017*s);
    const q=frame(f,s*3.765-.863,.323-.661*s,s*3.765+.863,.323+.661*s);
    for(let j=0;j<3;j++){
      const x=(j+.5)*q.length/3;
      plaque(c,q,x,.903,.675,.932);
      rect(c.detail,q,x,.046,-.28,1.707,-.023,.035,iron);
    }
    rect(c.detail,lf,lf.length/2,.066,-.186,1.34,-.065,.029,iron);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.211,d=.422+.197*(i%2);
    rect(c.detail,f,x,.137,base+.301,base+.504,d-.081,d+.081,'#734a3a');
    flowers(c,f,x,base+.451,d,.238,8,i%2?'#e29c89':'#c94146');
  }
}
function oldObelisk(c){
  const f=location(c,1315.816,1349.214,154),p=f.point;
  rect(c.b,f,0,1.039,-.32,.233,-.52,.52,stone);
  rect(c.detail,f,0,1.136,.184,.367,-.568,.568,'#d1cdc0');
  const stoneEdge=(i,y)=>{
    const r=.354-.069*(y-.32);
    return p(i>0&&i<3?r:-r,y,i<2?r:-r);
  };
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    c.b.quad(stoneEdge(i,.342),stoneEdge(j,.342),stoneEdge(j,2.745),stoneEdge(i,2.745),col('#e8e5d9'));
  }
  rect(c.b,f,0,.378,2.716,2.746,-.189,.189,white);
  rect(c.detail,f,0,.035,2.719,3.169,-.021,.025,ruby);
  star(c,f,0,3.196,.033,.205,'#c33638');
  const rear=frame(f,1,0,-1,0);
  star(c,rear,1,3.196,.029,.205,'#b72825');
  rect(c.detail,f,0,.381,1.757,2.009,.205,.275,'#68655e');
  lettering(c.letters,f,'КРАСНЫЕ ОРЛЫ',0,1.919,.285,.331,.037);
  for(let j=0;j<4;j++)rect(c.fine,f,0,.308,1.793+j*.025,1.803+j*.025,.276,.28,'#bfb9aa');
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.266;
    flowers(c,f,x,.151+.035*Math.cos(j),.672,.334,8,j%3===1?'#d94249':'#f2dc86');
  }
}
sites.push(cell=>{
  warMemorial(cell(...XZ(1008,1495)));
  oldObelisk(cell(...XZ(1316,1349)));
});


// The stockyard south of the tracks has separate rows of dark roundwood,
// pale sawn trunks and sorting bays. The shorter rows north of the houses
// follow the archived clearing. UV scale fixes the log diameter in metres.
function timberStack(c,p,height,dye,seed) {
  const f=faceAt(p,0,c.at(...centre(p))),w=f.length;
  const d=Math.hypot(p[1][0]-p[2][0],p[1][1]-p[2][1]);
  const tone=['#7f6549','#bea074','#d7c5aa'][dye];
  const bark=col(tone),ends=col(['#cfbba1','#f6e7c3','#fff8e6'][dye]),inset=Math.min(.71*height,w*.237);
  const point=(x,y,z)=>f.point(x,y+level(c,f,x,-z),-z);
  const step=.259+.013*(seed%6);
  for(const z of [0,d]){
    const left=level(c,f,0,-z),right=level(c,f,w,-z);
    const log=(u,v)=>[u/(12*step),(v+left+u/w*(right-left))/(10.4*step)];
    c.cuts.quad(point(0,-.19,z),point(w,-.19,z),point(w-inset,height,z),point(inset,height,z),ends,
      [log(0,-.19),log(w,-.19),log(w-inset,height),log(inset,height)]);
  }
  for(const x of [0,w]){
    const u=x===0?inset:w-inset;
    c.log.quad(point(x,-.19,0),point(x,-.19,d),point(u,height,d),point(u,height,0),bark,
      [[0,0],[d/5,0],[d/5,height/(10*step)],[0,height/(10*step)]]);
  }
  const n=Math.max(2,Math.round((w-2*inset)/step)),width=(w-2*inset)/n;
  const top=(x,z,y=0)=>point(x,height+y,z);
  c.log.quad(top(inset,0),top(inset,d),top(w-inset,d),top(w-inset,0),bark,
    [[0,0],[1,0],[1,n/12],[0,n/12]]);
  for(let j=0;j<n;j+=2){
    const u=inset+(j+.5)*width,r=width*.513;
    const a=-(2+(seed+7*j)%9)*.029,b=d+.036*((seed+j)%7);
    const tone=tint(bark,.733+.057*((j+seed)%8));
    const crest=(s,t)=>top(u+s*r,t,s===0?r:.02);
    for(const t of [a,b])c.fine.face(crest(-1,t),crest(0,t),crest(1,t),ends);
    for(const s of [-1,1])c.fine.quad(crest(s,a),crest(s,b),crest(0,b),crest(0,a),tone);
  }
}

// Community pitches beyond the church. The low sand playing field and
// the smaller red court have separate approaches and rows of seats.
function goal(c,x,z,angle,w,h,depth){
  const f=location(c,x,z,angle),p=f.point,a=w/2;
  for(const s of [-1,1]){
    const u=s*a;
    rod(c.detail,p(u,level(c,f,u,0)-.16,0),p(u,h,0),.102,white);
    rod(c.fine,p(u,h-.09,0),p(u,h-.1,-depth*.52),.041,cream);
    rod(c.fine,p(u,h-.1,-depth*.52),p(u,.049,-depth),.041,cream);
    rod(c.fine,p(u,.049,-depth),p(u,.049,0),.048,cream);
  }
  rod(c.detail,p(-a-.05,h,0),p(a+.05,h,0),.111,white);
  rod(c.fine,p(-a,h-.1,-depth*.52),p(a,h-.1,-depth*.52),.042,cream);
  rod(c.fine,p(-a,.049,-depth),p(a,.049,-depth),.045,cream);
}
function court(c){
  const f=location(c,1708.7,1007.76,-2.77);
  const p=(x,d,y)=>f.point(x,level(c,f,x,d)+y,d);
  const band=(l,r,a,b,h,tint)=>{
    const n=Math.max(1,Math.ceil((r-l)/1.875)),m=Math.max(1,Math.ceil((b-a)/1.875));
    const point=(i,j)=>p(l+i*(r-l)/n,a+j*(b-a)/m,h);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)c.rubber.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col(tint));
  };
  band(-13.8,13.8,-7.12,7.12,.059,'#80363c');
  for(const x of [-12,0,12])band(x-.048,x+.048,-6,6,.091,white);
  for(const z of [-6,6])band(-12,12,z-.053,z+.053,.091,white);
  // Cross court net and two rows of low spectator seats.
  for(const s of [-1,1])rod(c.detail,p(0,s*6.341,-.12),p(0,s*6.341,2.446),.076,'#657d8a');
  const net=frame(f,0,-6.317,0,6.317);
  for(let j=0;j<8;j++)rect(c.fine,net,net.length/2,net.length,1.39+.121*j,1.401+.121*j,-.009,0,cream);
  for(let j=0;j<92;j++){
    const x=.052+j*.137;
    plane(c.fine,net,x,x+.012,1.39,2.31,.006,cream);
  }
  rect(c.detail,net,net.length/2,net.length,2.286,2.361,-.012,.012,white);
  const south=frame(f,37.9,-8.846,-22.7,-8.846);
  for(let row=0;row<2;row++)for(let i=0;i<5;i++)bench(c,south,31.4+i*2.19-row*28.9,.05,1.93,'#79583b');
  // Two frames and a ladder in the smaller sand area.
  const a=location(c,1741.7,1004.4,-6.66);
  const tip=(u,d,y)=>a.point(u,y,d);
  for(const x of [-1.87,1.87]){
    for(const s of [-1,1])rod(c.detail,tip(x+s*.358,s*1.096,-.282),tip(x,0,2.877),.119,'#8b523b');
    rod(c.fine,tip(x-.219,-.7,.97),tip(x+.219,.7,.97),.068,'#d8b05c');
  }
  rod(c.detail,tip(-2.1,0,2.858),tip(2.1,0,2.858),.122,'#567893');
  for(const x of [-.849,.849]){
    for(const s of [-1,1])rod(c.fine,tip(x+.297*s,.025,2.799),tip(x+.29*s,.133,.597),.023,iron);
    rect(c.detail,a,x,.739,.534,.622,-.058,.322,'#b95338');
  }
  const b=location(c,1730.32,1005.7,-4.2);
  for(const x of [-.6,.6])for(const d of [-1.72,1.72])rod(c.detail,b.point(x,-.23,d),b.point(x,2.046,d),.087,'#6a8950');
  for(const d of [-1.72,1.72])for(let j=0;j<6;j++)rod(c.fine,b.point(-.6,.316+j*.327,d),b.point(.6,.316+j*.327,d),.056,'#cca145');
  for(const x of [-.6,.6])rod(c.detail,b.point(x,1.982,-1.72),b.point(x,1.982,1.72),.074,'#6586a3');
  for(let j=0;j<9;j++)rod(c.fine,b.point(-.6,1.982,-1.51+j*.38),b.point(.6,1.982,-1.51+j*.38),.048,'#bc6553');
}
sites.push(cell=>{
  goal(cell(...XZ(1698,1039)),1698.3,1039.5,86.5,7.32,2.44,1.96);
  goal(cell(...XZ(1783,1035)),1783.53,1034.37,-93.5,7.32,2.44,1.96);
  court(cell(...XZ(1709,1008)));
});
