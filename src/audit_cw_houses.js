// Houses in western Чунжино. Dimensions in metres, heights relative to
// measureHouse unless noted. See dec21-five/west/sources.md for the views.
import { block, plane, wallFrame, windowAt } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, surface, xz, glass } from './newtown_forms.js';
import { entrance, groundAt } from './old_entries.js';
import { lettering } from './old_materials.js';

const stone=paint('#88837c'),white=paint('#ebe7df'),iron=paint('#47433e');
function plate(c,f,u,y,id){
  c.detail((b,letters)=>{
    plane(b,f,u-.21,u+.21,y-.13,y+.13,.065,white);
    plane(b,f,u-.19,u+.19,y-.11,y+.11,.074,paint('#355776'));
    lettering(letters,f,id,u,y,.083,.23,.17);
  });
}
function masonry(c,f,lo,top,color,base=.3){
  surface(c.plaster,f,0,f.length,lo,base,0,stone);
  surface(c.brick,f,0,f.length,base,top,0,color,2.18,2.11);
}
function sash(c,f,x,y,w,h,trim,panes=2){
  windowAt(c.b,f,x,y,w,h,.038,trim,glass[Math.round(x*3)%glass.length],
    {panes,sashes:1,clearTop:true});
}
// The common ridge runs along f. Return the roof plane height from the
// wall towards the ridge so the valleys of the dormer meet this plane.
function pitched(c,f,depth,top,rise,tint,ends){
  const mid=depth/2,high=top+rise,H=d=>high-Math.abs(mid-d)*rise/mid;
  const p=(u,d)=>f.point(u,H(d),-d),w=f.length,bar=tone(tint,.77);
  for(const d of [-.48,depth+.48]){
    const a=-.34,b=w+.34;
    c.metal.quad(p(a,d),p(b,d),p(b,mid),p(a,mid),tint,
      [[0,0],[w/3.51,0],[w/3.51,mid/2.5],[0,mid/2.5]]);
    beam(c.b,p(a,d),p(b,d),.115,.13,bar);
    for(const v of [a,b])beam(c.b,p(v,d),p(v,mid),.128,.145,bar);
  }
  for(const u of [0,w]){
    c.boards.face(p(u,0),p(u,mid),p(u,depth),ends,[[0,0],[mid/3,rise/2.6],[depth/3,0]]);
  }
  beam(c.b,p(-.36,mid),p(w+.36,mid),.149,.141,tint);
  return H;
}
function portal(c,f,u,width,top,color){
  const a=u-width/2,b=u+width/2,low=groundAt(c.at,f,u,.09)-.04;
  plane(c.b,f,a-.09,b+.09,low,top+.08,.032,iron);
  plane(c.b,f,a,b,low,top,.061,color);
  plane(c.b,f,u-.022,u+.022,low,top,.081,iron);
  c.detail(v=>{
    for(const x of [a+.018,b-.167])for(const h of [low+.34,top-.43])
      block(v,f,x,x+.15,h,h+.058,.072,.113,iron);
    block(v,f,u-.106,u+.099,low+.81,low+.916,.071,.15,stone);
    block(v,f,a-.12,b+.12,top+.08,top+.154,-.008,.21,iron);
  });
}
// Чкалова, 9. The two IDs cover the house and its attached garage. Their
// footprint collisions stay separate, only the roof and shell are shared.
function chkalova(c,s){
  const y=s.y,f=wallFrame([616.5,865.8],[632.9,865.8],y);
  const front=s.frames[0],top=3.47,D=11,W=f.length;
  const p=(u,d)=>xz(f.point(u,0,-d));
  const east=wallFrame(p(W,0),p(W,D),y);
  const garage=wallFrame(s.ring[1],p(W,0),y);
  const back=wallFrame(p(W,D),s.ring[3],y);
  const west=s.frames[7],rear=s.frames[6];
  const gray=paint('#827c73'),fascia=paint('#c19970');
  for(const side of [front,west,back,rear])masonry(c,side,s.floor,top,s.house);
  for(const side of [garage,east])masonry(c,side,s.floor-.15,top,gray);
  // The narrow rear wing has a lower eave. It stops at the wall of the
  // cross wing, leaving no lower ridge visible inside the room.
  for(const i of [3,4,5])masonry(c,s.frames[i],s.floor,2.82,gray);
  pitched(c,s.frames[4],7.5,2.82,.83,s.roof,gray);
  sash(c,s.frames[4],2.07,1.11,1.22,1.21,s.trim);
  const H=pitched(c,f,D,top,3.92,s.roof,fascia);
  const U=7.94,B=4.49,d=.68,base=H(d);
  const dormer=wallFrame(p(U-B,d),p(U+B,d),y);
  const ridge=(u,z)=>f.point(u,H(D/2),-z);
  const eave=(u,z)=>f.point(u,base,-z);
  c.boards.face(eave(U-B,d),ridge(U,d),eave(U+B,d),fascia,
    [[0,0],[B/2.64,(H(D/2)-base)/2.3],[B*2/2.64,0]]);
  for(const sign of [-1,1]){
    const u=U+sign*B;
    c.metal.quad(eave(u,d-.26),ridge(U,d-.26),ridge(U,D/2),eave(u,d),s.roof,
      [[0,0],[0,1.78],[1.46,1.78],[.09,0]]);
    beam(c.b,eave(u,d-.26),ridge(U,d-.26),.135,.14,s.trim);
    beam(c.b,eave(u,d),ridge(U,D/2),.089,.107,tone(s.roof,.82));
  }
  beam(c.b,ridge(U,d-.27),ridge(U,D/2),.143,.13,s.roof);
  sash(c,dormer,B-1.18,base+.13,1.51,1.31,s.trim,3);
  sash(c,dormer,B+1.05,base+.13,.87,1.31,s.trim,1);
  for(const u of [1.3,3.86,7.21])sash(c,front,u,1.02,u===7.21?1.93:1.28,1.39,s.trim);
  for(const u of [2.04,5.8,9.11])sash(c,west,u,1.02,1.36,1.39,s.trim);
  for(const u of [2.63,6.9])sash(c,east,u,1.58,.88,.68,s.trim);
  sash(c,rear,3.1,1.05,1.57,1.3,s.trim);
  sash(c,back,2.6,1.21,1.18,1.1,s.trim);
  entrance(c,s,front);
  portal(c,garage,2.36,3.16,2.63,s.trim);
  plate(c,front,11.28,2.23,'9');
  c.detail(b=>{
    for(const u of [0.085,front.length-.07])
      beam(b,front.point(u,.1,.12),front.point(u,top,.12),.092,.086,iron);
    for(let h=.34;h<2.56;h+=.31)plane(b,garage,.81,3.92,h,h+.014,.077,tone(s.trim,.69));
  });
}
// Ермакова, 3. The small grilles sit in the plinth. The stair descends
// parallel to the brick gable so that the lower flight stays in the yard.
function ermakova(c,s){
  const [back,east,f,west]=s.frames,level=2.14,top=5.07;
  for(const side of s.frames)masonry(c,side,s.floor,top,s.house,.186);
  pitched(c,east,back.length,top,3.74,s.roof,paint('#877761'));
  const bar=paint('#e0d9b8'),hand=paint('#ad8c52');
  function grille(side,u){
    sash(c,side,u,.61,1.51,.99,white);
    c.detail(b=>{
      for(let i=-3;i<=3;i++)plane(b,side,u+i*.208-.017,u+i*.208+.017,.59,1.65,.16,bar);
      for(const y of [.62,1.09,1.57])plane(b,side,u-.8,u+.8,y,y+.035,.17,bar);
      for(const x of [u-.41,u,u+.41]){
        const p=(a,h)=>side.point(x+a,h,.178);
        for(const d of [-1,1])for(const dy of [-1,1])
          beam(b,p(0,1.1+dy*.29),p(d*.205,1.1),.023,.023,bar);
      }
    });
  }
  for(const side of [east,west])for(const u of [3.13,8.87]){
    grille(side,u);
    sash(c,side,u,level+.87,2.12,1.27,white,3);
    sash(c,side,u,level+.46,.61,.33,white,1);
  }
  for(const u of [2.02,5.55,9.05])sash(c,back,u,3.02,1.58,1.26,white);
  sash(c,f,5.67,3.01,1.62,1.34,white);
  grille(f,8.96);
  plate(c,f,3.31,3.91,'3');
  const u=s.doorU,door=paint('#68453a');
  block(c.b,f,u-.69,u+.69,level-.12,level+2.25,.013,.081,iron);
  block(c.b,f,u-.62,u+.62,level,level+2.16,.079,.13,door);
  plane(c.b,f,u+.42,u+.45,level+.91,level+1.15,.14,bar);
  for(const x of [u-1,u+1]){
    block(c.brick,f,x-.087,x+.087,level,level+2.61,1.225,1.38,s.house);
    beam(c.b,f.point(x,level+2.69,.01),f.point(x,level+2.56,1.58),.087,.093,door);
  }
  c.metal.quad(f.point(u-1.22,level+2.76),f.point(u+1.22,level+2.76),
    f.point(u+1.22,level+2.58,1.62),f.point(u-1.22,level+2.58,1.62),s.roof);
  const inner=.23,outer=1.43,landing=u+1.12,left=u-1.12;
  block(c.brick,f,left,landing,s.floor,level-.072,.021,outer,tone(s.house,.8));
  block(c.b,f,left-.06,landing,level-.094,level,0,outer+.042,stone);
  c.collision.flight(f,left,landing,outer,.26,level,0,1);
  const section=wallFrame(xz(f.point(landing,0,outer)),xz(f.point(landing,0,inner)),s.y);
  const run=3.12,n=12,tread=run/n;
  const low=Math.max(groundAt(c.at,f,landing+run,inner),groundAt(c.at,f,landing+run,outer));
  const rise=(level-low)/n;
  for(let i=0;i<n;i++){
    const y=level-rise*i;
    block(c.b,section,0,section.length,s.floor,y-.048,i*tread,(i+1)*tread,stone);
    block(c.b,section,-.021,section.length+.021,y-.048,y,i*tread,(i+1)*tread+.012,paint('#ae9882'));
  }
  c.collision.flight(section,0,section.length,tread,tread,level,rise,n);
  const edge=t=>section.point(.034,level+.94-t*rise,t*tread);
  beam(c.b,edge(0),edge(n),.059,.057,hand);
  beam(c.b,f.point(left,level+.94,outer-.034),edge(0),.058,.061,hand);
  c.detail(b=>{
    for(let i=0;i<n;i++)beam(b,section.point(.034,level-rise*i,i*tread),edge(i),.026,.029,hand);
    for(let x=left;x<landing-.06;x+=.24)
      beam(b,f.point(x,level,outer-.034),f.point(x,level+.94,outer-.034),.024,.028,hand);
  });
}
// Two ordinary garage groups have especially different portal sizes.
function garageFront(c,s){
  const pair=s.id===4828,H=pair?3.93:3.32;
  for(const [i,f] of s.frames.entries()){
    masonry(c,f,s.floor,H,s.house,.146);
    block(c.b,f,-.063,f.length+.063,H-.19,H+.015,-.023,.19,s.roof);
  }
  const f=s.frames[s.front];
  if(pair){
    portal(c,f,3.95,3.48,3.33,paint('#374143'));
    portal(c,f,11.46,2.92,2.32,paint('#464046'));
    plate(c,f,14.2,2.61,'25А');
  }else{
    plane(c.plaster,f,.02,f.length*.51,.15,H-.21,.012,paint('#edece8'));
    portal(c,f,3.83,3.62,2.51,paint('#764139'));
    portal(c,f,11.63,3.37,2.39,paint('#93999a'));
    portal(c,s.frames[3],5.42,2.82,2.37,paint('#69645d'));
  }
  const p=i=>s.frames[i].point(0,H);
  if(pair)c.b.quad(p(0),p(1),p(2),p(3),s.roof);
  else{
    c.b.quad(p(0),p(1),p(2),p(3),s.roof);
    c.b.quad(p(0),p(3),p(4),p(5),s.roof);
  }
}
// 129 км, platform on the Советская side. The rear is visible in the
// two July 2013 views. The open face follows the neighbouring 130 км stop.
function passengerShelter(c,s){
  // At this point the track profile runs 15.36..15.72, the low platform
  // is another 0.413 m above it. The bench is on the embankment, not the road.
  const Y=Math.max(16.005,...s.ring.map(p=>c.at(...p)+.046));
  const f=wallFrame(s.ring[3],s.ring[2],Y),W=f.length,D=6.28;
  const H=d=>2.92+.086*d,post=paint('#dbdbcd'),lip=paint('#aa5141');
  const floor=Math.min(...s.ring.map(p=>c.at(...p)-Y-.3));
  const p=f.point;
  function keep(a,b,l,r){
    c.collision.insert([[[a,l],[b,l],[b,r],[a,r]].map(([u,d])=>xz(p(u,0,d)))]);
  }
  block(c.b,f,0,W,floor,0,0,7.97,paint('#9d9991'));
  c.collision.flight(f,0,W,7.97,.27,0,0,1);
  block(c.b,f,.01,W-.01,0,H(0),0,.265,post);
  keep(0,W,0,.265);
  const back=wallFrame(s.ring[2],s.ring[3],Y);
  for(let j=0;j<3;j++){
    const a=j*W/3+.125,b=(j+1)*W/3-.125;
    for(const side of [f,back]){
      const depth=side===f?.271:.014,plaster=j===(side===f?0:2);
      surface(plaster?c.plaster:c.brick,side,a,b,.09,2.71,depth,plaster?s.trim:s.house,2.14,1.76);
    }
    const u=(j+.5)*W/3;
    for(const x of [u-1.29,u+1.29])block(c.b,f,x-.08,x+.08,0,.41,.4,.84,iron);
    for(const d of [.39,.56,.73])block(c.b,f,u-1.69,u+1.69,.41,.49,d,d+.154,paint('#986343'));
    keep(u-1.69,u+1.69,.36,.91);
  }
  // A pair of full-height returns and two slim supports leave three entrances.
  for(const x of [0,W-.26]){
    block(c.b,f,x,x+.26,0,H(0),.24,D,post);keep(x,x+.26,.24,D);
    for(const u of [x,x+.26]){
      c.b.face(p(u,H(0),0),p(u,H(0),D),p(u,H(D),D),post);
      const offset=u===x?-.008:.008;
      c.b.quad(p(u+offset,.43,0),p(u+offset,.43,D),p(u+offset,.53,D),p(u+offset,.53,0),lip);
    }
  }
  for(let i=0;i<=3;i++){
    const u=i*W/3;
    block(c.b,f,u-.116,u+.116,-.045,H(0),-.089,.293,white);
    if(i===0||i===3)continue;
    block(c.b,f,u-.15,u+.15,-.04,H(D),D-.31,D,post);
    keep(u-.15,u+.15,D-.31,D);
  }
  block(c.b,f,-.01,W+.01,H(D)-.48,H(D),D-.28,D,post);
  plane(c.b,f,0,W,H(D)-.38,H(D)-.295,D+.013,lip);
  const R=(u,d,h=0)=>p(u,H(d)+h,d);
  for(const h of [0,.146])
    c.b.quad(R(-.45,-.76,h),R(W+.45,-.76,h),R(W+.45,D+.91,h),R(-.45,D+.91,h),s.roof);
  for(const d of [-.76,D+.91])beam(c.b,R(-.46,d,.087),R(W+.46,d,.087),.174,.18,stone);
  for(const u of [-.45,W+.45])beam(c.b,R(u,-.77,.087),R(u,D+.92,.087),.174,.18,post);
  c.detail(b=>{
    for(let j=0;j<=18;j++){
      const u=W*j/18;
      beam(b,R(u,-.7,-.07),R(u,D+.8,-.07),.129,.16,post);
    }
  });
}
export function auditCw(c,s){
  if(s.id===4807&&s.ring.length===8)chkalova(c,s);
  else if(s.id===4808&&s.ring.length===4)return true;
  else if(s.id===4643)ermakova(c,s);
  else if((s.id===4834||s.id===4828)&&s.code[0]==='G')garageFront(c,s);
  else if(s.id===4482&&s.has('open'))passengerShelter(c,s);
  else return false;
  return true;
}
