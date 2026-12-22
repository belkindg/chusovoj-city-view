// Торцы изб, длинные бараки и двухэтажки Зелёной. Облицовка и крыльца
// по уличным кадрам, деление длинных дворов на избу и сени оценочное.
import { hippedRoof,renderSign } from './architecture.js';
import { block,plane,beam,frames,paint,trim,zinc,dark,oldWood,shadow,sample,white,
  tone,xz,mix,wallFrame,sides,surface,baseAt,steps,window,leaf,vertical,clamp,dotAt,strip,roadDust } from './skalny_homes_forms.js';

const winPaint=['#dcd6ba','#ccdfdf','#a8c0c6','#b9d4be','#ceb791','#80a7b5','#6792a5','#eadcbc'];
const framePaint=['#d4b286','#b27654','#7caa9b','#8ab2ca','#b9c6ab','#bcccca','#7c9fba','#dbcea5'];
const slates=['#b0af9f','#8a8a81','#9a998e','#948c82','#837468','#8a8880'];
const panels=['#916745','#9c774d','#718e81','#98a8ad','#ae8563','#76a1a5','#98886e','#cab390'];
const doors=['#845b3f','#668078','#916044','#4b7280','#5a5b50','#955643','#536d5e','#846c50'];
const garageColors=['#877267','#765e53','#567166','#7b8586','#8e714e','#526568','#84665c','#4a5956','#635248'];
const redBrick=paint('#924f3a'), coal=paint('#444540');
const roofUv=(a,r,b,v)=>[[a/4.19,r/3.18],[b/4.19,r/3.18],[b/4.19,v/3.18],[a/4.19,v/3.18]];

function roof(c,f,part,L,D,wall,large,attic) {
  const {l,r,h,rise,fill}=part, p=(x,t,y)=>f.point(x,y,-t);
  const a=l-(l>.01?.01:.32),b=r+(r<L-.01?.01:.32),pitch=h+rise;
  const t=D/2,ext=.398,apexA=p(a,t,pitch),apexB=p(b,t,pitch);
  for(const d of [-ext,D+ext]){
    const u=p(a,d,h),v=p(b,d,h);
    c.slate.quad(u,v,apexB,apexA,fill,roofUv(a,0,b,Math.hypot(t+ext,rise)));
    c.b.quad(u,v,p(b,d,h-.115),p(a,d,h-.115),tone(fill,.77));
    c.b.quad(p(a,d,h-.115),p(b,d,h-.115),p(b,d<0?0:D,h-.115),p(a,d<0?0:D,h-.115),wall);
  }
  c.b.quad(p(a,t-.097,pitch+.01),p(b,t-.097,pitch+.01),p(b,t+.097,pitch+.01),p(a,t+.097,pitch+.01),zinc);
  for(const side of sides){
    const x=side<0?l:r, x1=side<0?a:b,outer=x<=.01||x>=L-.01;
    if(!outer&&part.wing)continue;
    const seam=outer?h-.115:h-.74;
    const edge=(s,y)=>p(x,s,y);
    const pale=tone(wall,part.wing?.83:1.036);
    c.boards.face(edge(0,h),edge(D,h),edge(t,pitch),pale,[[0,0],[0,D/2.79],[rise/4.91,t/2.79]]);
    c.boards.quad(edge(0,seam),edge(D,seam),edge(D,h),edge(0,h),pale,[[0,0],[0,D/2.79],[.154,D/2.79],[.154,0]]);
    for(const d of [-ext,D+ext]) {
      c.b.quad(p(x1,d,h),p(x1,t,pitch),p(x1,t,pitch-.13),p(x1,d,h-.13),tone(fill,1.08));
      c.b.quad(p(x,d,h-.13),p(x1,d,h-.13),p(x1,t,pitch-.13),p(x,t,pitch-.13),tone(wall,.62));
    }
    if(!outer)continue;
    const end=wallFrame(xz(edge(side<0?D:0,0)),xz(edge(side<0?0:D,0)),p(0,0,0)[1]);
    plane(c.b,end,-.045,D+.045,h-.132,h-.017,.112,tone(wall,1.32));
    if(rise>1.2&&attic){
      const w=large?1.18:.832,H=Math.min(.943,rise*.425),y=h+rise*.18;
      plane(c.b,end,t-w*.54,t+w*.54,y-.085,y+H+.072,.048,attic);
      plane(c.b,end,t-w*.43,t+w*.43,y,y+H,.067,shadow);
      c.details.add(end.point(t,h),near=>{
        for(let i=0;i<5;i++){
          const v=y+H*(i+.081)/5;
          plane(near,end,t-w*.42,t+w*.42,v,v+.045,.079,dark);
        }
      });
    }
  }
}
function stove(c,f,x,width,h,k,large) {
  const p=f.point,w=large?.379:.224,base=h+(.51+.23*(k%3)),left=x-w,right=x+w;
  const t=-width*.5+.367;
  block(c.b,f,left,right,h-.76,base,t-w,t+w,redBrick);
  block(c.b,f,left-.043,right+.043,base-.06,base+.066,t-w-.039,t+w+.039,coal);
  if((k%4)!==0)c.details.add(p(x,h,t),n=>{
    beam(n,p(x-.13,base,t),p(x-.13,base+.224,t),.038,.044,coal);
    beam(n,p(x+.13,base,t),p(x+.13,base+.224,t),.038,.044,coal);
    block(n,f,left-.056,right+.056,base+.171,base+.223,t-w-.05,t+w+.05,zinc);
  });
}
function porch(c,f,u,room,part,k,large,outbuilding,edging){
  const p=f.point, wall=paint(sample(doors,k+13)),w=large?.982:outbuilding?1.25:.957;
  const nosing=outbuilding?.28:large?.99:.754;
  const frame=large?paint('#bc7553'):outbuilding?wall:edging;
  const {top,end,landing,n}=steps(c,f,u,w+.47,Math.max(.082,room),outbuilding?.164:large?.324:.376,
    outbuilding?oldWood:paint(k%3?'#8b8074':'#896e51'),nosing);
  const ht=Math.min(large?2.113:outbuilding?1.914:1.994,part.h-top-.21);
  const cap=top+ht+.119, s=u-w*.5-.201, e=u+w*.5+.201;
  leaf(c,f,u,top,w,ht,large?paint('#504338'):wall,frame,!outbuilding&&!large&&k%4===0);
  if(outbuilding||room<.54)return;
  const peak=large||k%3===0,finish=tone(part.fill,.834), d=Math.min(room,large?1.284:1.03);
  if(peak) {
    const tip=cap+(large?.613:.321);
    c.b.face(p(s-.1,cap,d),p(e+.1,cap,d),p(u,tip,d),frame);
    for(const a of [s-.151,e+.151]) {
      c.b.quad(p(a,cap,.01),p(a,cap,d+.149),p(u,tip+.046,d+.149),p(u,tip+.046,.01),finish);
      c.b.quad(p(a,cap-.081,d+.149),p(a,cap,d+.149),p(u,tip+.046,d+.149),p(u,tip-.035,d+.149),tone(edging,.83));
    }
  }else{
    c.b.quad(p(s-.092,cap+.181,0),p(e+.092,cap+.181,0),p(e+.092,cap,d),p(s-.092,cap,d),finish);
    plane(c.b,f,s-.092,e+.092,cap-.076,cap,d,finish);
  }
  if(large) {
    for(const a of [s,e]) {
      vertical(c,f,a-.138,a+.138,top,cap,.109,frame);
      beam(c.b,p(a,cap-.552,.133),p(a,cap-.037,d*.86),.064,.064,dark);
    }
    plane(c.b,f,s-.088,e+.088,cap-.194,cap+.021,.151,frame);
  }
  c.details.add(p(u,top),near=>{
    for(const x of [s+.047,e-.047]){
      if(n>1&&!large){
        beam(near,p(x,top-.013,landing*.95),p(x,cap,d-.173),.082,.083,frame);
        if(n>=3){
          const edge=end-.075,y=top-(n-1)*.167;
          beam(near,p(x,top+.751,landing*.95),p(x,y+.751,edge),.069,.063,wall);
          beam(near,p(x,y-.118,edge),p(x,y+.751,edge),.057,.057,wall);
        }
      }else if(!large)beam(near,p(x,cap-.411,.111),p(x,cap,d*.814),.064,.048,frame);
    }
    if(large){
      const y=cap+.647;
      beam(near,p(u,y-.02,d-.377),p(u,y+.082,d-.046),.067,.073,dark);
      block(near,f,u-.119,u+.119,y+.004,y+.151,d-.112,d+.096,white);
      block(near,f,u-.146,u+.146,y+.139,y+.172,d-.149,d+.137,zinc);
      const length=Math.max(1,Math.ceil((e-s)/.115));
      for(let j=1;j<length;j++){
        const a=s+(e-s)*j/length;
        const h=cap+.598*Math.max(.12,1-Math.abs((a-u)/(u-s)));
        plane(near,f,a-.007,a+.008,cap+.016,h,d+.008,tone(frame,.62));
      }
      for(const x of [s,e]){
        beam(near,p(x,cap-.527,.112),p(x,cap-.463,d*.81),.054,.065,oldWood);
        for(const t of [0,.12]){
          plane(near,f,x-.103+t,x-.054+t,cap-.449,cap-.092,.153,dark);
        }
      }
    }else if(k%4===0)block(near,f,u-.121,u+.121,cap+.197,cap+.302,.113,.31,white);
  });
}
function lights(c,f,l,r,part,i,entries,k,large,barrack,front,edging){
  const rowH=large?2.756:2.89;
  const spacing=large?3.05:barrack?3.17:front?2.38:3.262;
  const rows=large?2:1;
  let lower=l+.24;
  for(const upper of [...entries.map(x=>x-(large?1.32:.99)),r-.24]) {
    const n=Math.max(0,Math.min(large||barrack?30:5,Math.round((upper-lower)/spacing)));
    const bay=(upper-lower)/Math.max(n,1);
    for(let j=0;j<n;j++){
      if(bay<1.26)break;
      const u=lower+(j+.5)*bay,seed=k+j*971+i*1009;
      if(!large&&!barrack&&!front&&seed%6===0)continue;
      const span=large?(seed%3?1.389:2.024):barrack?1.195:1.018+(seed%4)*.052;
      const w=Math.min(span,bay*.723);
      for(let z=0;z<rows;z++){
        const key=(seed+z*927)>>>0;
        const h=large?1.459:barrack?1.374:1.224;
        const sill=(large?.917:part.wing?.941:.917)+z*rowH;
        const casing=large?paint(sample(['#ac916a','#8d704d','#cbaf89','#e4dfd2','#92724e'],key>>3)):edging;
        window(c,f,u,sill,w,Math.min(h,part.h-sill-.167),key,casing,true,'room',large||front||i%2===1);
      }
    }
    lower=upper+(large?2.64:1.98);
  }
  if(large)for(const x of entries)window(c,f,x,rowH+.917,1.212,1.481,k+i*7,edging,true);
  if(!large&&!barrack)return;
  const p=f.point;
  const band=paint('#4a443d'),board=paint('#675e54');
  const m=Math.max(2,Math.ceil((r-l)/4.58));
  c.details.add(p((l+r)*.5,1),near=>{
    for(let j=1;j<m;j++){
      const x=l+j*(r-l)/m;
      if(entries.some(a=>Math.abs(a-x)<1.16))continue;
      plane(near,f,x-.037,x+.044,.381,part.h-.197,.01,band);
      plane(near,f,x-.019,x+.034,.381,part.h-.197,.012,board);
    }
    if(!front)return;
    const left=l+.245,right=r-.248,y=part.h-.42;
    for(const sign of [-1,1]){
      const u=sign>0?left:right;
      beam(near,p(u,y,.041),p(u,y,.268),.052,.059,band);
      block(near,f,u-.045,u+.045,y-.059,y+.054,.231,.309,white);
    }
    for(let step=0;step<6;step++){
      const point=k=>p(left+k*(right-left)/6,y-.193*Math.sin(Math.PI*k/6),.254);
      beam(near,point(step),point(step+1),.022,.024,dark);
    }
    for(const x of entries){
      const point=(t,h)=>p(x+t,h,.139);
      const j=Math.min(y,3.126);
      beam(near,point(-.875,j),point(-.875,y),.027,.027,band);
      beam(near,point(-.875,j),point(0,j-.112),.027,.027,band);
    }
  });
}
function cabinet(c,f,x,top,d,k,frame) {
  const p=f.point, wood=paint(sample(garageColors,k));
  vertical(c,f,x-1.316,x+1.316,top,d,.057,wood,true);
  plane(c.b,f,x-.032,x+.032,top,d,.078,dark);
  c.details.add(p(x,top),near=>{
    for(const side of sides){
      const u=x+side*1.278;
      plane(near,f,u-.047,u+.047,top,d,.104,frame);
      for(const h of [.37,d-top-.338]){
        plane(near,f,u-.112,u+.112,top+h,top+h+.065,.12,dark);
      }
    }
    plane(near,f,x-.162,x+.049,top+.958,top+1.051,.109,dark);
  });
}

export function timberHouse(c,b,entry,k){
  const {kind,corners,roof:cap}=b,large=kind==='wood-apartments',barrack=kind==='barracks';
  const shed=kind==='shed',bath=kind==='bathhouse',privateHome=kind==='izba',utility=shed||bath;
  const {Y,lo}=baseAt(c,corners),walls=frames(corners,Y),[a,bx]=walls,L=a.length,D=bx.length;
  const [front,u,depth,more]=entry;
  const doorList=large||barrack?more:[u],frontFrame=walls[front];
  const full=large||barrack;
  const trimColor=paint(sample(full?framePaint:winPaint,k>>7)),shade=paint(sample(panels,k>>4));
  const stained=(k%9===0||k%11===2)&&privateHome;
  const base=large?paint(sample(['#786f63','#857c72','#796f65','#726a60'],k)):tone(b.wallColor,shed?.951:1.17);
  const body=stained?shade:base,roofPaint=paint(privateHome&&k%6===2?sample(slates,k>>6):cap.color);
  const pitch=privateHome?cap.rise+Math.min(.52,D*.088-.189):cap.rise;
  const L0=front===0?u:front===2?L-u:front===3?0:L;
  const split=privateHome&&L>13.55&&k%5!==1;
  const wingLeft=L0>L*.5;
  const seam=wingLeft?L*.312:L*.688;
  const fullPart={l:split&&wingLeft?seam:0,r:split&&!wingLeft?seam:L,h:b.eave,
    rise:pitch,fill:roofPaint,wing:false};
  const parts=[fullPart];
  if(split)parts.push({ l:wingLeft?0:seam,r:wingLeft?seam:L,h:b.eave-.29,rise:pitch*.69,fill:paint(sample(slates,k)),wing:true });
  const sill=shed?.164:.291;
  for(const [i,f] of walls.entries()) {
    const p=f.point,N=f.length;
    const isFront=i===front;
    plane(c.b,f,0,N,lo-Y-.278,sill,.003,tone(stoneColor(k),.888));
    for(const part of parts){
      if(i===1&&part.r<L||i===3&&part.l>0)continue;
      const l=i===0?part.l:i===2?L-part.r:0,
        r=i===0?part.r:i===2?L-part.l:N;
      const color=part.wing?tone(base,.947):body;
      const panel=shed||part.wing&&k%2===1;
      if(panel)vertical(c,f,l,r,sill,part.h,0,color);
      else if(full)surface(c.aged,f,l,r,sill,part.h,0,color,5.691,2.42);
      else surface(!stained&&k%4!==1?c.log:c.boards,f,l,r,sill,part.h,0,color,5.75,3.47);
      if(large||barrack){
        plane(c.b,f,l,r,.281,.363,.016,tone(base,.71));
        if(large)plane(c.b,f,l,r,2.866,2.953,.029,tone(base,.666));
      }
      const line=isFront?doorList.filter(x=>x>=l&&x<=r):[];
      if(!utility&&(!part.wing||isFront))lights(c,f,l,r,part,i,line,k,large,barrack,isFront,trimColor);
      if(bath&&i===((front+1)%4))window(c,f,N*.37,1.311,.71,.613,k,trimColor,true);
      if(shed&&line.length&&N>5.2&&u>1.57&&u<N-1.57&&k%2)cabinet(c,f,u,.121,2.243,1+k,shade);
      else for(const x of line)porch(c,f,x,depth,part,k,full,utility,trimColor);
      const facing=full||stained||isFront;
      if(facing){
        const edge=tone(large?base:shade,large?.716:.843);
        for(const x of [l+.076,r-.076])plane(c.b,f,x-.076,x+.076,sill-.022,part.h-.081,.058,edge);
        plane(c.b,f,l,r,part.h-.199,part.h-.095,.087,edge);
        if(large)c.details.add(p((l+r)/2,0),near=>{
          for(const x of [l+.097,r-.097])beam(near,p(x,.286,.093),p(x,part.h-.078,.093),.119,.126,edge);
          if(i%2===0)beam(near,p(r-.317,.388,.149),p(r-.317,part.h-.006,.149),.108,.105,zinc);
        });
      }
    }
  }
  if(cap.type==='hip'){
    hippedRoof(c.b,c.polygon,corners,Y+b.eave,cap.rise,roofPaint,'hip',base);
  }else for(const part of parts){
    const attic=!(shed||part.wing||bath||!full&&k%4===0)?trimColor:null;
    roof(c,a,part,L,D,base,full,attic);
  }
  if(!shed){
    const flues=full?Math.max(2,Math.round(L/12)):1;
    for(let i=0;i<flues;i++){
      const t=flues===1?.36+(k%29)/100:.216+.57*i/(flues-1);
      stove(c,a,fullPart.l+(fullPart.r-fullPart.l)*t,D,fullPart.h+fullPart.rise,k+9*i,full);
    }
  }
  if(!full&&more&&privateHome){
    const start=xz(frontFrame.point(u,0,Math.min(depth*.7,1.45)));
    strip(c,start,more,1.23,roadDust,.094,1.96);
  }
  if(full&&depth>1.02){
    for(const x of doorList){
      const p=(s,d)=>xz(frontFrame.point(x+s,0,d));
      strip(c,p(-1.427,1.347),p(1.357,1.347),1.672,'#a49c89',.084);
    }
  }
}
const foundations=['#716964','#938375','#8d8271','#66645d'];
const stoneColor=k=>sample(foundations,k>>>4);

export function garages(c,b,k){
  const {Y,lo}=baseAt(c,b.corners);
  const walls=frames(b.corners,Y),W=walls[1].length,large=walls.length===4&&W>11.4;
  const body=paint(b.wallColor),cover=paint(b.roof.color),H=b.eave;
  for(const [i,f] of walls.entries()){
    const L=f.length,face=walls.length===4?(i===0||(i===2&&large)):L>20;
    surface(c.panel,f,0,L,lo-Y-.344,H,0,body,6.19,4.9);
    plane(c.b,f,-.071,L+.071,H-.15,H+.036,.064,cover);
    if(!face)continue;
    const bays=Math.max(1,Math.round(L/3.412));
    for(let j=0;j<bays;j++){
      const x=L*(j+.5)/bays,key=k+13*j+4*i;
      const floor=clamp(dotAt(c,f,x,.26)+.061,-1.312,H-2.11);
      cabinet(c,f,x,floor,Math.min(floor+2.218,H-.13),key,paint(stoneColor(key)));
      const a=x-L/(2*bays),d=x+L/(2*bays);
      if(j%4===0)plane(c.b,f,a,a+.127,lo-Y-.093,H-.113,.091,zinc);
      plane(c.b,f,a+.11,d-.11,H-.16,H-.075,.113,tone(cover,1.16));
      if(key%7===0)c.details.add(f.point(x,H),near=>{
        plane(near,f,x+.655,x+1.089,floor+1.737,floor+1.963,.128,trim);
        plane(near,f,x+.744,x+.975,floor+1.817,floor+1.886,.139,dark);
      });
    }
  }
  c.polygon(c.b,[b.corners],Y+H,cover);
}
