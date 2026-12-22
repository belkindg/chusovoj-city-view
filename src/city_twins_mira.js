import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { trim, shadow, paint, tone, mix, clamp, xz, gable, flat, surface, light, solid } from './newtown_forms.js';
import { uAt, ground, bay, row, patch, balcony, door, stack, dormer, dish } from './city_twins_elements.js';

const chalk=paint('#e0dcd1');
const cornice=paint('#6d4c3f');
function corners(c,f,eave,w){
  for(const u of [0,f.length-w]){
    block(c.b,f,u,u+w,.14,eave-.16,-.017,.084,chalk);
    c.detail(b=>{
      for(let h=1.14;h<eave-.24;h+=1.07)plane(b,f,u,u+w,h,h+.015,.095,tone(chalk,.81));
    });
  }
  block(c.b,f,-.16,f.length+.16,eave-.21,eave-.097,-.015,.18,cornice);
  block(c.b,f,-.22,f.length+.22,eave-.097,eave,-.015,.25,tone(cornice,.74));
}

function cabinet(c,f,t,w=.64,h=1.15,d=.4){
  const u=uAt(f,t),y=ground(c,f,u,d)+h;
  block(c.b,f,u-w/2,u+w/2,y-h-.15,y,.02,d,paint('#893d34'));
  block(c.b,f,u-w/2-.038,u+w/2+.033,y,y+.057,.013,d+.036,paint('#764237'));
  plane(c.b,f,u-.016,u+.016,y-h,y,d+.015,shadow);
}


// Pale remnants below the moulding and missing render above the stone
// plinth are strongest at numbers 2, 3 and 4. Keep these flecks behind all
// window frames, behind the white corner bands and off the repaired panels.
function wornPlaster(c,frames,eave,wall){
  const fill=paint(wall);
  const colours=[fill.clone().lerp(chalk,.113),fill.clone().lerp(chalk,.184),
    fill.clone().lerp(chalk,.232),tone(fill,.8),fill.clone().lerp(paint('#ad937c'),.51)];
  c.detail(b=>{
    for(const [i,f]of frames.entries()){
      let state=1447+(f.length*520)|0;
      const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
      for(let j=0;j<f.length*2.24;j++){
        const u=f.length<3?f.length*.5:1.18+(f.length-2.36)*random(),v=random();
        const y=v<.27?eave-.31-random()*.58:v<.58?.47+random()*.51:1+random()*(eave-1.76);
        const w=.08+random()*.42,h=.04+random()*(v<.58?.24:.38);
        const tint=colours[(j+i)%5];
        const p=(x,v)=>f.point(u+x*w,y+v*h,.009+(j%3)*.002);
        const bottom=p(-.22,-random()),right=p(.46+.62*random(),.071),left=p(-1,.32-random());
        const top=p(random()-.45,.55+random()*.62);
        b.quad(left,bottom,right,top,tint);
        b.face(bottom,p(.48,-random()),right,tint);
        b.face(right,p(.28+random()*.41,random()),top,tint);
        if(j%3===1)b.face(top,p(-.85,random()*.93),left,colours[j%3]);
      }
    }
  });
}

// The four square houses share a window plan. The narrow pairs and the
// two small lights in each end wall identify the plan even after repairs.
export function miraHouse(c,key,ring,frames,Y,front,eave,rise,roof){
  const s=Number(key.slice(-3)),fresh=s===562||s===569;
  if(!fresh)wornPlaster(c,frames,eave,s===635?'#c78373':'#be887b');
  const F=frames[front],B=frames[(front+2)%4],width=frames[(front+1)%4].length;
  const hip=width*.445,second=4.35,low=.97,head=1.68;
  for(const f of frames){
    corners(c,f,eave,1.14);
    const isFront=f===F;
    if(!isFront&&f!==B){
      row(c,f,[.153,.34,.462,.538,.66,.847],s===588?[-1.34,1.26,-.74,.74,-1.26,1.34]:[1.34,1.26,.74,-.74,1.26,1.34],low,head);
      row(c,f,[.34,.462,.538,.66],s===569?[-1.26,-.74,-.74,-1.26]:[1.26,-.74,.74,-1.26],second,head);
      continue;
    }
    const bays=[.124,.278,.358,.5,.642,.722,.876];
    const old=s===569?[1.37,1.08,1.08,1.42,-1.08,-1.08,-1.37]:
      s===635?(isFront?[1.37,1.08,1.08,1.42,1.08,1.08,1.37]:[-1.37,-1.08,-1.08,1.42,1.08,-1.08,-1.37]):
      [1.37,-1.08,-1.08,1.42,1.08,1.08,1.37];
    const rails=!fresh&&(isFront||s===635),railPos=isFront?.682:.318;
    for(const [j,t] of bays.entries()){
      const hasDoor=rails&&j===(isFront?5:1);
      bay(c,f,t,old[j],second-(hasDoor?.62:0),head+(hasDoor?.62:0));
    }
    for(const t of [.318,.682]){
      const u=uAt(f,t);
      if(!fresh)patch(c,f,u-1.35,.31,2.77,3.19,t===.318?'#c7b6a4':'#d3c7b4');
      else plane(c.b,f,u-.59,u+.59,second-.82,second-.057,.017,paint('#a78070'));
      if(!(isFront&&s===562&&t>.5))bay(c,f,t,!fresh&&t>.5?-1.41:1.41,low,head);
    }
    if(rails){
      balcony(c,f,railPos,second-.65,3.55,s===588);
      if(s===588){
        const u=uAt(f,railPos);
        block(c.b,f,u-1.85,u+1.85,second+head+.13,second+head+.215,.02,1.19,paint('#746251'));
        for(const x of [u-1.73,u+1.73])beam(c.b,f.point(x,second+head-.41,.03),f.point(x,second+head+.13,1.12),.049,.052,cornice);
      }
    }
  }
  // The entrance of no. 4 is almost flush with the gravel lane.
  door(c,F,.5,s===569?'#838882':s===562?'#714238':'#5e4435',s===562?'red':s===569?'zinc':null,1.13,0,s===588?.44:.68,s===588?.094:.14);
  if(s===562){
    cabinet(c,F,.682,1.94,1.97,1.02);
    const u=uAt(F,.682),y=ground(c,F,u,1.02)+2.025;
    block(c.b,F,u-.974,u+.974,y,y+1.11,.021,1.028,paint('#353437'));
    dish(c,F,F.length-.74,3.79,.341);
    dish(c,frames[2],.91,4.91,.354);
  }else if(s===569){
    cabinet(c,frames[1],.064,.61);cabinet(c,frames[1],.102,.58,1.03);
    dish(c,F,uAt(F,.13),4.01);dish(c,F,uAt(F,.856),3.15);
  }else if(s===635)cabinet(c,frames[1],.051,.87,1.06,.54);
  else dish(c,frames[3],uAt(frames[3],.802),3.83);
  gable(c,ring,Y,eave,rise,roof,'#644337',front,hip,.39);
  dormer(c,F,.5,eave,rise,width,roof,2.94,1.67);
  for(const [i,f] of [frames[(front+1)%4],frames[(front+3)%4]].entries()){
    for(const [j,t]of [.245,.421,.578,.754].entries()){
      const inset=3.42+(j%2)*.22;
      const col=fresh?'#d0ccbc':s===635&&j%2?'#bfa78f':s===588?'#987156':'#d2c3af';
      stack(c,f,t,eave,rise,hip*2,inset,width/2,col,j===1||j===2?1.18:.79,1.74-.11*((j+i)%3),.5);
    }
  }
  if(s===562){
    dish(c,F,uAt(F,.49),eave+1.46,.31,-1.58);
    c.detail(b=>{
      const line=paint('#574439');
      for(const [a,d,h]of [[.03,.58,3.37],[.58,.944,3.56],[.22,.681,3.79]]){
        let p;
        for(let i=0;i<=9;i++){
          const t=i/9,x=uAt(F,a+t*(d-a)),q=F.point(x,h-1.11*t*(1-t),.162);
          if(p)beam(b,p,q,.023,.024,line);
          p=q;
        }
      }
    });
  }
}

function boarded(c,f,t,y,w,h,d=0){
  const u=uAt(f,t),n=Math.max(4,Math.round(h/.27));
  plane(c.b,f,u-w/2-.076,u+w/2+.076,y-.048,y+h+.06,d+.036,shadow);
  for(let j=0;j<n;j++){
    const v=y+j*h/n;
    plane(c.b,f,u-w/2,u+w/2,v,v+h/n-.016,d+.055,paint(['#896657','#7d5c49','#986f50','#84624e'][j%4]));
  }
}

function wing(c,f,left,w,d,eave){
  const right=left+w;
  const ring=[[left,d],[right,d],[right,0],[left,0]].map(([u,z])=>xz(f.point(u,0,z)));
  const Y=f.point(0,0)[1],walls=solid(c,ring,Y,eave,'#bc8778','plaster',.29,'#928373');
  c.collision.insert([ring]);
  const g=walls[0];
  wornPlaster(c,walls,eave,'#bc8778');
  corners(c,g,eave,.73);
  for(const t of [.311,.698])boarded(c,g,t,1.49,1,.91);
  for(const i of [1,3]){
    const end=walls[i];
    boarded(c,end,.5,1.47,.84,.86);
    block(c.b,end,-.08,end.length+.08,eave-.14,eave,-.05,.16,cornice);
  }
  const low=eave-.014,high=eave+1.71;
  const a=f.point(left-.22,low,d+.21),b=f.point(right+.22,low,d+.21);
  const p=f.point(left-.22,low,0),q=f.point(right+.22,low,0);
  const r=f.point(left+.92,high,-.014),s=f.point(right-.92,high,-.014);
  const color=paint('#83776b');
  c.b.quad(a,b,s,r,color);c.b.face(p,a,r,color);c.b.face(b,q,s,color);
  c.detail(n=>{
    for(let j=1;j<18;j++)beam(n,mix(a,b,j/18),mix(r,s,j/18),.041,.045,tone(color,.7));
  });
}

// The satellite mosaic shows dark openings on both sides of the ridge.
// Boundaries of the lost sheets are approximate. Keep the intact western
// bays, the attic floor and exposed pieces of the trusses visible from above.
function brokenRoof(c,ring,Y,f,back,eave,rise,width){
  c.polygon(c.b,[ring],Y+eave-.048,paint('#3d352e'));
  const hip=width*.409/f.length;
  const edge=g=>[g.point(g.length+.32,eave-.037,.29),g.point(-.32,eave-.037,.29)];
  const south=edge(f),north=edge(back).reverse();
  const T=mix(south[0],north[0],.5),U=mix(south[1],north[1],.5);
  T[1]=U[1]=Y+eave+rise;
  const timber=paint('#705441'),broken=paint('#5c5144');
  const west=mix(T,U,hip),east=mix(T,U,1-hip);
  for(const [i,wall]of [south,north].entries()){
    const at=(t,h)=>mix(mix(...wall,t),mix(T,U,clamp(t,hip,1-hip)),h);
    const sheets=i===0?[[0,.095,.63],[.095,.435,1],[.435,.518,.71],[.518,.712,.35],[.712,.816,.85],[.816,.925,.2],[.925,1,.67]]:
      [[0,.116,.6],[.116,.42,1],[.42,.617,.91],[.617,.85,.87],[.85,1,.64]];
    for(const [j,[p,q,h]]of sheets.entries()){
      const lo=at(p,0),hi=at(q,0),a=at(p,h),b=at(q,h);
      c.b.quad(lo,hi,b,a,paint(i===1&&j===1?'#524c49':j%3===2?'#91867a':'#827c71'));
      if(h<1)beam(c.b,a,b,.076,.089,broken);
      c.detail(n=>{
        const count=Math.ceil((q-p)*f.length/.61);
        for(let k=1;k<count;k++){
          const t=p+(q-p)*k/count;
          beam(n,at(t,0),at(t,h),.034,.045,paint('#716962'));
        }
      });
    }
    for(let n=0;n<23;n++){
      const t=.035+n*.042;
      if(t>.13&&t<.4||n===14||n===20)continue;
      beam(c.b,at(t,.08),at(t,n===12||n===19?.66:1),.115,.157,timber);
    }
    for(const h of [.58,.85])for(const [a,b] of [[.43,.613],[.68,.822],[.852,.93]])beam(c.b,at(a,h),at(b,h),.085,.104,timber);
  }
  for(const i of [0,1]){
    const peak=i?east:west,a=south[i],b=north[i];
    c.b.face(a,mix(a,b,.36),peak,paint('#827668'));
    for(const t of [.36,.68,1])beam(c.b,mix(a,b,t),peak,.135,.14,timber);
  }
  for(const [p,q]of [[hip,.54],[.68,.79]])beam(c.b,mix(T,U,p),mix(T,U,q),.149,.173,broken);
}

export function miraThree(c,ring,frames,Y,eave,rise){
  const [east,south,west,north]=frames;
  wornPlaster(c,frames,eave,'#b98072');
  for(const f of frames)corners(c,f,eave,1.09);
  for(const f of [east,west]){
    for(const t of [.218,.795]){
      bay(c,f,t,-1.46,4.4,1.66);
      if(f===west||t<.5)boarded(c,f,t,1.03,1.42,1.64);
      else bay(c,f,t,-1.37,1.03,1.64);
    }
    bay(c,f,.5,-1.23,3.72,2.35);
    boarded(c,f,.5,3.71,1.23,1.43,.102);
  }
  boarded(c,east,.5,.39,1.18,2.11);
  block(c.b,east,east.length*.43,east.length*.57,3.53,3.69,.015,.63,paint('#988374'));
  const t=.594,y=door(c,west,t,'#743639','wood',1.21,0,1.08,.65);
  const u=uAt(west,t);
  for(const x of [u-.86,u+.86])beam(c.b,west.point(x,y,1.04),west.point(x,y+2.22,1.04),.083,.09,paint('#6b5440'));
  balcony(c,west,.474,3.71,3.65);
  dish(c,west,uAt(west,.448),5.23,.378);
  const start=uAt(west,.337),ladder=paint('#573c35');
  const side=(j,k)=>west.point(start-.57*j+(1-k)*1.29,ground(c,west,start+1.29,.91)*(1-k)+4.59*k,.914);
  for(const j of [0,1])beam(c.b,side(j,0),side(j,1),.052,.054,ladder);
  for(let j=1;j<16;j++)beam(c.b,side(0,j/16),side(1,j/16),.045,.049,ladder);
  for(const [j,x]of [.076,.152,.224,.31,.399,.464,.536,.601,.69,.776,.848,.924].entries()){
    bay(c,north,x,-1.43,4.38,1.64);
    if(j===2||j===9||j===3)bay(c,north,x,-1.35,.98,1.64);
    else boarded(c,north,x,.97,1.36,1.62);
    if(j===1||j===10)block(c.b,north,uAt(north,x)-.99,uAt(north,x)+.99,3.57,3.71,.021,.72,paint('#95867a'));
  }
  for(const x of [.22,.292,.398,.466,.534,.602,.708,.78]){
    bay(c,south,x,-1.37,4.39,1.62);
    boarded(c,south,x,.99,1.32,1.61);
  }
  for(const x of [0,south.length-6.26])wing(c,south,x,6.26,2.68,4.19);
  brokenRoof(c,ring,Y,south,north,eave,rise,east.length);
  stack(c,south,.298,eave,rise,east.length,1.85,5.63,'#9a6244',.65,1.25);
  stack(c,south,.941,eave,rise,east.length,1.97,5.63,'#a76442',.53,1.29);
}

// No. 1A is a separate light-brick block. Its two low lean-tos obscure
// most of the ground-floor openings on the north side.
export function miraAnnex(c,ring,frames,Y,eave){
  const [east,back,west,f]=frames;
  flat(c,ring,Y,eave,'#63584c',paint('#5b5148'),.12);
  for(const x of [0,f.length]){
    const next=x?x-1.64:1.64;
    c.b.face(f.point(x,eave+.91),f.point(next,eave+.09),f.point(x,eave),paint('#b5ac9a'));
    beam(c.b,f.point(x,eave+.93),f.point(next,eave+.09),.12,.12,shadow);
  }
  for(const wall of [back,f]){
    const xx=[.069,.189,.289,.432,.549,.679,.78,.916];
    row(c,wall,xx,wall===f?[1.88,0,1.32,1.87,1.97,0,-1.14,-1.96]:[1.74,1.12,1.38,1.8,1.86,1.1,-1.14,-1.88],3.99,1.38,true);
    row(c,wall,xx,wall===f?[0,0,0,1.82,1.92,0,0,-1.22]:[1.82,-1.14,1.31,1.81,1.84,1.1,1.17,-1.84],1,1.38,true);
  }
  for(const wall of [east,west]){
    bay(c,wall,.47,-1.25,1,1.39);
    bay(c,wall,.47,-1.23,3.99,1.39);
  }
  for(const t of [.189,.679]){
    const u=uAt(f,t);
    surface(c.brick,f,u-.58,u+.58,3.99,5.41,.024,'#a9a296');
    plane(c.b,f,u-.79,u+.79,5.42,5.56,.043,trim);
  }
  for(const [i,[t,w,d]]of [[.204,8.55,2.48],[.676,5.14,2]].entries()){
    const u=uAt(f,t),l=u-w/2,r=u+w/2;
    const points=[[l,d],[r,d],[r,0],[l,0]].map(([v,h])=>xz(f.point(v,0,h)));
    const a=solid(c,points,Y,3.16,i?'#86817b':'#928e7e','plaster',.19,'#746d60');
    c.collision.insert([points]);
    block(c.b,f,l-.21,r+.21,3.155,3.285,0,d+.23,paint(i?'#585b5e':'#634b40'));
    const u0=u+(i?-.96:-.29);
    beam(c.b,f.point(u0,3.28,1.35),f.point(u0,i?8.63:7.46,1.35),.154,.155,shadow);
    block(c.b,f,u0-.16,u0+.16,3.23,3.52,1.19,1.51,paint('#624739'));
    light(c,a[0],w*(i?.36:.68),1.83,.42,.36,1,i,trim);
    if(!i){
      surface(c.brick,a[0],.02,w*.48,.33,3.14,.035,'#868273');
      door(c,a[3],.53,'#513d31',null,1.08,0,.879,.29);
    }
  }
  door(c,f,.86,'#8d5844','slate',1.07);
}