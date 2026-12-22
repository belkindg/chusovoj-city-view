// Между северными проездами стоят и семейные избы, и длинные дома
// с несколькими печами и парными входами. Размеры заданы в метрах.
import { plane, block } from './architecture.js';
import { faceTile, notices } from './newtown_faces.js';
import { baseWalls } from './ne_vse_houses.js';
import { paint, paints, covered, skin, pane, doorway, stoop, stack, roof, pale, tar, cream, dark, iron } from './ne_vse_geometry.js';

const siding=paints('#bb9675 #9d8066 #d3b588 #a5896c #a48c75 #c5996e #997a5c #a28668 #9a8267 #af8d69');
const painted=paints('#b8af83 #97ad9a #a5b1ab #8ba4b0 #cdbc9b #84a296 #9caca7 #c59a83');
const roofColours=paints('#716c60 #90928e #888a85 #807e73 #98928a #727875 #a7543d #747269 #686962 #7f8c89 #8e9697');
const enamel=paints('#528a86 #528593 #486f82 #4e7967 #598ba0 #547366 #8b6146 #558b78 #497484 #42816c');
const lace=paints('#ede3c6 #d0e2e5 #b4d4d6 #cedbc3 #e4dfd1 #ecdcbe #bdd1b7 #d9d7c9');
const planks=paints('#847460 #907251 #997d64 #817566 #736355 #7b6d55 #927b60');
const soot=paint('#443b35'),brick=paint('#9d644b'),paper=paint('#ded4ae');

function entry(b,f,u,p,w,cover,trim,large){
  const x=w/2+.38, d=large?1.13:.84;
  doorway(b,f,u,p,w,cover,large?'double':'panel');
  stoop(b,f,u,p,x*2,d,cover,'post');
  const h=p+2.45,r=large?.63:.48,m=x+.17,z=d+.43;
  const a=f.point(u-m,h,z),c=f.point(u+m,h,z),t=f.point(u,h+r,z);
  b.solid.face(a,c,t,trim);
  const g=f.point(u,h+r-.2,z+.016);
  b.fine.face(f.point(u-.31,h+.055,z+.016),f.point(u+.31,h+.055,z+.016),g,cover);
  for(const j of [-1,1]){
    b.solid.quad(t,f.point(u+j*m,h,z),f.point(u+j*m,h,0),f.point(u,h+r,0),cover);
    plane(b.fine,f,u+j*(x-.09)-.065,u+j*(x-.09)+.065,p+2.12,p+2.29,d-.047,trim);
  }
  // The notice board belongs to the common entrance, never to a single cottage.
  if(large){
    plane(b.solid,f,u+x+.14,u+x+1.07,p+1.01,p+1.68,.038,soot);
    faceTile(b.join,f,u+x+.19,u+x+1.02,p+1.055,p+1.636,.055,notices);
  }
}
function casement(b,f,u,y,w,h,k,trim,accent,front,shutters=false){
  pane(b,f,u,y,w,h,k,trim,'room',front?'carved':'light');
  if(!front)return;
  const a=u-w/2,t=y+h;
  // Thin coloured strips under the fretwork. Open shutters leave the
  // neighbouring opening clear on the closely spaced three-window fronts.
  for(const s of [-1,1]){
    const v=u+s*(w/2+.092);
    plane(b.fine,f,v-.018,v+.018,y-.13,t+.046,.106,accent);
    if(!shutters)continue;
    const m=v+s*.218;
    skin(b.board,f,m-.171,m+.171,y-.04,t+.025,.065,accent,1.26);
    for(const h of [y+.09,t-.16])plane(b.fine,f,m-.154,m+.154,h,h+.056,.072,trim);
  }
  plane(b.fine,f,a-.08,a+w+.08,t+.066,t+.112,.169,accent);
}
function windowRow(b,f,a,c,y,n,key,trim,accent,front=false,wide=false){
  const pitch=(c-a)/n;
  if(pitch<1.18)return;
  const width=Math.min(wide?1.25:.965,pitch-.51);
  for(let i=0;i<n;i++){
    casement(b,f,a+(i+.5)*pitch,y,width,wide?1.36:1.27,key+i*7,trim,accent,front,
      front&&pitch>2.04&&key%4===0);
  }
}
function gable(b,f,l,y,t,colour,trim,decor){
  const m=l/2,h=y+.31;
  const w=decor?.91:.67;
  pane(b,f,m,h,w,Math.min(t*.35,.79),42,trim,'room','light');
  plane(b.fine,f,m-.026,m+.026,h,h+Math.min(t*.35,.79),.09,trim);
  if(!decor)return;
  // Diagonal windboards on the projecting edge of the roof.
  for(const s of [-1,1]){
    const p=f.point,x=m+s*(l/2+.43);
    b.fine.quad(p(m,y+t,.448),p(x,y-.086,.448),p(x,y-.222,.448),p(m,y+t-.15,.448),trim);
    b.fine.face(p(m,y+t-.13,.455),p(m+s*.12,y+t-.13,.455),p(m,y+t-.42,.455),colour);
  }
}

export function house(b,s,ring){
  const {kind,box,key,doors}=s,[x,z,L,D,a]=box,{high,y}=covered(b.at,box);
  const cottage=kind==='log'||kind==='small', short=kind==='small', pair=kind==='double';
  const tall=kind==='tall', barrack=kind==='barrack'||kind==='barrackL', large=barrack||tall;
  const colour=enamel[key%enamel.length],trim=lace[(key*5+1)%lace.length];
  const fill=large||key%5===1?painted[(key*3+5)%painted.length]:siding[(key*7+3)%siding.length];
  const cover=roofColours[(key*7+4)%roofColours.length];
  // Set the floor above the highest corner, including the few old
  // embankments where two adjoining terrain patches meet.
  const p=Math.max(large?.48:short?.29:.36,high-y+.12);
  const e=p+(tall?6.32:barrack?3.4:short?2.9:3.15)+(key%5)*.04;
  const rise=(cottage?L:D)*(barrack?.247:large?.27:.264+.022*(key%4));
  const fs=baseWalls(b,s,ring,y,e,p,fill,b.board,true);
  const f=fs[0];
  const r=cottage?[x,z,D,L,a+90]:box;
  roof(b,r,y+e,rise,cover,{trim:large?pale:colour,gable:fill,small:!large,over:.43,drains:[],hip:!cottage&&!large&&key%5===0?2.24:0});
  if(cottage)gable(b,f,L,e,rise,colour,trim,!short);
  // Painted corner casings wrap the boarded gable walls.
  for(let i=0;i<4;i++){
    const g=fs[i],w=g.length;
    for(const v of [.083,w-.083])plane(b.solid,g,v-.083,v+.083,p,e-.1,.037,i%2?trim:colour);
    plane(b.solid,g,0,w,e-.236,e-.126,.04,trim);
    if(tall)plane(b.solid,g,0,w,p+3.04,p+3.26,.05,trim);
  }
  const sill=p+(large?.85:.765);
  if(large){
    const count=tall?8:Math.round(L/2.66);
    const intervals=[.25,...doors.flatMap(u=>[u-1.22,u+1.22]),L-.25];
    for(let j=0;j<intervals.length;j+=2){
      const a=intervals[j],c=intervals[j+1];
      windowRow(b,f,a,c,sill,Math.max(1,Math.round((c-a)/2.55)),key+j,trim,colour,true,true);
    }
    if(tall)windowRow(b,f,.2,L-.2,sill+3.16,count,key+18,trim,colour,false,true);
    for(let floor=0;floor<=(tall?1:0);floor++){
      windowRow(b,fs[2],.38,L-.38,sill+3.16*floor,count,key+floor*5,trim,colour,false,true);
      for(const i of [1,3])windowRow(b,fs[i],.8,D-.8,sill+3.16*floor,tall?3:2,key+floor*7+i,trim,colour,false,true);
    }
  }else{
    const lo=doors[0]<L/2?doors[0]+1.02:.26,hi=doors.at(-1)>L/2?doors.at(-1)-1.02:L-.26;
    const n=pair?6:short?2:kind==='wood'?5:cottage?3:4;
    windowRow(b,f,lo,hi,sill,n,key,trim,colour,true);
    windowRow(b,fs[2],.49,L-.49,sill,pair?5:short?1:2,key+35,trim,colour);
    for(const i of [1,3]){
      const blanks=i===1?doors.at(-1)>L/2:doors[0]<L/2;
      windowRow(b,fs[i],1.21,D-1.21,sill,blanks?1:cottage?3:2,key+i*11,trim,colour);
    }
    if(pair)plane(b.solid,f,L/2-.065,L/2+.065,p,e-.12,.043,trim);
  }
  for(const u of doors)entry(b,f,u,p,large?1.48:.95,colour,trim,large);
  const chimneys=barrack?4:pair||tall?2:1;
  for(let i=0;i<chimneys;i++){
    const u=chimneys===1?r[2]*(key%2?-.19:.16):r[2]*((i+.5)/chimneys-.5);
    stack(b,r,u,(i%2?-.72:.72),y+e+rise-.92,1.47+.08*(key%5),large?.61:.45,key%3===0?brick:pale);
  }
}

export function shed(b,s,ring){
  const {box,kind,key}=s,[,,L,D]=box,{high,y}=covered(b.at,box);
  const bath=kind==='sauna',long=kind==='locker',fill=planks[key%planks.length];
  const p=Math.max(.16,high-y+.055),e=p+(long?2.42:bath?2.33:2.17)+(key%4)*.057;
  const fs=baseWalls(b,s,ring,y,e,p,fill,b.board,bath,false);
  const f=fs[0],n=long?7:1;
  const rise=long?.76:bath?.99:key%3===0?.53:.77;
  roof(b,box,y+e,rise,roofColours[(key+4)%roofColours.length],{trim:tar,gable:fill,small:true,over:.25});
  for(let i=0;i<n;i++){
    const m=bath?1.12:L*(i+.5)/n,w=bath?.46:long?.76:.94;
    plane(b.solid,f,m-w-.08,m+w+.08,p,p+1.99,.02,soot);
    skin(b.board,f,m-w,m+w,p,p+1.92,.046,planks[(key+i+3)%planks.length],1.52);
    if(!bath)plane(b.fine,f,m-.015,m+.015,p,p+1.92,.054,dark);
    for(const h of [p+.16,p+1.68])plane(b.fine,f,m-w,m+w,h,h+.088,.064,tar);
    plane(b.fine,f,m-.12,m+.1,p+.85,p+.94,.067,iron);
  }
  if(bath){
    pane(b,f,L-1.08,p+1.09,.53,.63,key,paper,'room','light');
    stack(b,box,.41,.17,y+e+.46,.94,.31,brick);
  }
}
