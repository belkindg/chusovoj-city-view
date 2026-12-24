import { paint, tone } from './newtown_forms.js';
import { faceTile, ironDoor, newtownPane, panelSlot } from './newtown_faces.js';
import { allotmentRows, lotCoordinates } from './city_allotments_sites.js';

const colours=s=>s.split(' ').map(v=>paint('#'+v));
// Roof code in the plan: slate, charcoal, red, blue, red lead, green,
// galvanised, brown. The high bit distinguishes larger attic houses.
const roofs=colours('858984 4e5352 8f4338 456389 b45b3f 476652 b5b6ac 856459');
const siding=colours('a08360 8b7055 b49a74 9a7856 88715d 777260 769191 98a785 8c9b9b ba945b c3b8a2 788974 866150');
const boards=colours('83735e 887462 765c49 738d8e 636958 8a6559 8e907d');
const trim=colours('e4dfc8 d0ceb5 e7e4da 99b6b5 b6c8ac b88f65');
const cladding=colours('a1a79a 766456 668492 996459 758558 91705c 5c7974 786455');
const soil=colours('8d7359 79634d 846d56 685944 897260 7c6954');
const crops=colours('667f3e 738a49 839454 597541 54713d 889550 71864d 687d49');
const panes=colours('afc0b6 b9c8c3 c2c9b6 d5d4c4 b5c3b7 c4cbcc');
const [base,stain,iron,pale,glass,brace,dust,steel]=colours('756c5d 614f40 4c514b e1dcc5 84998a 8e9288 ab977c 677168');
const pick=(a,i)=>a[i%a.length];
// Interior rows of the clapboard tile, away from its dark edge shading.
const sidingTile=panelSlot(1);
const clapboard=[sidingTile[0],sidingTile[1]+19,sidingTile[2],sidingTile[3]-31];

function frame(c,row){
  const xy=lotCoordinates(row);
  const p=(u,v,y)=>{
    const [x,z]=xy(u,v);
    return [x,y,z];
  };
  const at=(u,v)=>c.at(...xy(u,v));
  const up=(u,v,h)=>p(u,v,at(u,v)+h);
  const seed=(Math.imul(Math.round(row[0]*100),1597)^Math.imul(Math.round(row[1]*100),7919))>>>0;
  return {c,xy,p,up,at,seed};
}
const plane=(b,p,x,r,a,t,g,col)=>b.quad(p(x,a,g),p(r,a,g),p(r,t,g),p(x,t,g),col);

// Orientation of the front wall follows the plot frontage. The door jamb
// is on the actual end of the garden path, also on the reversed rows.
function openings(b,wall,k,u,w,y,h,col,shutters){
  const {point:p}=wall,l=u-w/2,r=u+w/2,t=y+h;
  plane(b.b,p,l-.092,r+.092,y-.075,t+.097,.024,col);
  newtownPane(b.panes,wall,l,r,y,t,.046,k);
  if(shutters){
    for(const side of [-1,1]){
      const v=side<0?l-.102-w*.28:r+.102;
      faceTile(b.panes,wall,v,v+w*.28,y-.035,t+.053,.034,panelSlot(3),pick(boards,k+3));
    }
  }
}
function gable(g,roof,colour,edge,high,attic,shed){
  const {c,p,seed}=g,[u,v,w,d]=roof;
  const turned=!attic&&(seed%5===3||w>d*1.25);
  const L=turned?d:w,D=turned?w:d;
  const P=turned?(a,b,y)=>p(u+w/2-b,v+d/2+a,y):(a,b,y)=>p(u+a,v+b,y);
  const e=shed?.17:.26,r=L/2,under=edge-e*high/r,top=edge+high;
  const bar=pick(boards,seed+2);
  for(const z of [0,D]){
    c.b.face(P(-r,z,edge),P(r,z,edge),P(0,z,top),bar);
    if(high>1.2&&!shed){
      const end={point:(a,y,h)=>P(a,z+(z?h:-h),y)};
      const wid=attic?.82:.49,h=attic?.76:.47;
      openings(c,end,seed+6,0,wid,edge+.12,h,pick(trim,seed),false);
    }
  }
  for(const x of [-r-e,r+e]){
    // Horizontal atlas coordinate follows the ridge. Corrugations run downhill.
    const f={point:(z,t)=>P(x*(1-t),z,under+(top-under)*t)};
    faceTile(c.panes,f,-e,D+e,0,1,0,panelSlot(seed%3===0?2:0),colour);
    c.b.quad(P(x,-e,under),P(x,D+e,under),P(x,D+e,under-.09),P(x,-e,under-.09),bar);
    for(const z of [-e,D+e]){
      c.b.quad(P(x,z,under),P(0,z,top),P(0,z,top-.104),P(x,z,under-.104),bar);
    }
  }
  if(shed||seed%5===1)return;
  const x=.32*r,z=D*(.55+.042*(seed%7)),half=seed%3?.155:.114;
  const chimney=(a,b,y,h,tint)=>{
    for(const s of [-1,1]){
      const A=x+s*a,B=z+s*b;
      c.b.quad(P(A,z-b,y),P(A,z+b,y),P(A,z+b,h),P(A,z-b,h),tint);
      c.b.quad(P(x-a,B,y),P(x+a,B,y),P(x+a,B,h),P(x-a,B,h),tint);
    }
  };
  chimney(half,half,edge+.18,top+.47,seed%3?paint('#8a6454'):steel);
  const f=half+.05;
  chimney(f,f,top+.47,top+.55,iron);
  c.b.quad(P(x-f,z-f,top+.55),P(x-f,z+f,top+.55),P(x+f,z+f,top+.55),P(x+f,z-f,top+.55),stain);
}

export function allotmentCabin(c,site,roof){
  const g=frame(c,site),{p,at}=g,[u,v,w,d,type]=roof;
  const shed=type>=16,attic=type>=8&&!shed,seed=g.seed+(shed?37:0);
  const l=u-w/2,r=u+w/2,back=v+d;
  const door=u-w*.225;
  // Seat an individual short building on the highest corner. Each exposed
  // foundation face extends to the ground on its own side of the slope.
  const grade=[at(l,v),at(r,v),at(r,back),at(l,back),at(u,v+d*.5),at(door,v)];
  const floor=Math.max(...grade)+(shed?.055:.13);
  const edge=floor+(shed?2.03:attic?2.84:2.42)+(seed%5)*.063;
  const rise=shed?.48+Math.min(.46,w*.11):attic?Math.min(2.61,w*.42):Math.min(1.82,w*(.21+.023*(seed%5)));
  const coat=pick(shed?boards:siding,seed),border=pick(trim,seed+1),cover=roofs[type%8];
  const far=tone(base,.74+.047*(seed%5));
  const walls=[
    {point:(x,y,h)=>p(l+x,v-h,y)},
    {point:(x,y,h)=>p(r+h,v+x,y)},
    {point:(x,y,h)=>p(r-x,back+h,y)},
    {point:(x,y,h)=>p(l-h,back-x,y)}
  ];
  const timber=!shed&&seed%4!==0;
  for(let i=0;i<4;i++){
    const wall=walls[i],P=wall.point,n=i%2?d:w;
    c.b.quad(P(0,grade[i]-.24,0),P(n,grade[(i+1)%4]-.24,0),P(n,floor,0),P(0,floor,0),far);
    const bands=timber?3:1;
    for(let j=0;j<bands;j++){
      faceTile(c.panes,wall,0,n,floor+(edge-floor)*j/bands,floor+(edge-floor)*(j+1)/bands,0,
        timber?clapboard:panelSlot(shed?3:0),coat);
    }
    if(i===0)continue;
    if(shed){
      if(i===1&&seed%3===0)openings(c,wall,seed,n*.53,.62,floor+1.14,.51,base,false);
      continue;
    }
    const count=n>5.4&&i!==2?2:1;
    for(let j=0;j<count;j++){
      const q=count===2?.285+j*.43:.48;
      openings(c,wall,seed+i*13+j,n*q,.82+.061*(seed%4),floor+.86,1.15,border,false);
    }
  }
  const doorW=shed?w*.38:.84,doorX=shed?w*.5:w*.275,front=walls[0];
  const y=floor+.014,height=shed?1.83:2.02;
  plane(c.b,front.point,doorX-doorW/2-.084,doorX+doorW/2+.084,y,y+height+.093,.022,shed?stain:border);
  faceTile(c.panes,front,doorX-doorW/2,doorX+doorW/2,y,y+height,.04,
    shed?panelSlot(3):ironDoor,pick(cladding,seed+4));
  if(!shed){
    const count=w>5.1?2:1;
    for(let j=0;j<count;j++){
      const x=w*(count===2?.558+.236*j:.689);
      openings(c,front,seed+8*j,x,Math.min(1.04,w*.247),floor+.84,1.2,border,count===1&&seed%3===1&&w>3.9);
    }
  }
  gable(g,roof,cover,edge,rise,attic,shed);
  if(shed)return;
  c.detail(b=>{
    // A shallow porch always stays in the gap allocated to the entrance.
    const hood=seed%4===0?.72:.56;
    const canopy=(q,h)=>p(door+q,v+h,y+2.28+h*.21);
    b.quad(canopy(-.7,-hood),canopy(.7,-hood),canopy(.7,-.01),canopy(-.7,-.01),cover);
    plane(b,front.point,doorX-.7,doorX+.7,y+2.214-hood*.21,y+2.28-hood*.21,hood,stain);
    for(const k of [-1,1]){
      const x=door+.562*k;
      b.quad(p(x,v-.028,y+1.74),p(x,v-hood*.79,y+2.125),p(x,v-hood*.79,y+2.18),p(x,v-.028,y+1.81),stain);
    }
    const span=Math.max(.08,y-at(door,v-.54)),steps=Math.min(4,Math.max(1,Math.round(span/.17)));
    const length=Math.min(.93,steps*.275);
    for(let i=0;i<steps;i++){
      const a=v-length+length*i/steps,z=a+length/steps;
      const t=y-span*(1-(i+1)/steps);
      b.quad(p(door-.56,a,t),p(door+.56,a,t),p(door+.56,z,t),p(door-.56,z,t),boards[1]);
      const y0=i?t-span/steps:Math.min(at(door-.56,a),at(door+.56,a))-.07;
      b.quad(p(door-.56,a,y0),p(door+.56,a,y0),p(door+.56,a,t),p(door-.56,a,t),stain);
    }
  });
}

function greenhouse(g,rect){
  const {c,p,xy,at,seed}=g,[u,v,w,d,type]=rect;
  const across=type>=26, pitched=type%2===1;
  const a=u-w*.5,b=u+w*.5;
  const span=(across?d:w)/2,L=across?w:d;
  const pv=across?(x,z)=>[a+z,v+d*.5+x]:(x,z)=>[u+x,v+z];
  const P=(x,z,y)=>p(...pv(x,z),y);
  const lo=(x,z)=>at(...pv(x,z));
  c.collision.insert([[[a,v],[b,v],[b,v+d],[a,v+d]].map(t=>xy(...t))]);
  // Separate low timber plinth and opaque, milky polycarbonate sheets.
  const deck=Math.max(lo(-span,0),lo(span,0),lo(-span,L),lo(span,L))+.052;
  const h=1.88+.055*(seed%4);
  const arc=pitched?
    [[-1,0],[-1,1.33],[0,h+.16],[1,1.33],[1,0]]:
    [[-1,0],[-1,.82],[-.79,h-.41],[-.41,h-.087],[0,h],[.41,h-.087],[.79,h-.41],[1,.82],[1,0]];
  const atArc=(j,z,up=0)=>P(span*arc[j][0],z,deck+arc[j][1]+up);
  const sheet=pick(panes,seed);
  for(let j=0;j<arc.length-1;j++){
    const tint=tone(sheet,j===0||j===arc.length-2?.79:j%2?1:.92);
    c.b.quad(atArc(j,0),atArc(j,L),atArc(j+1,L),atArc(j+1,0),tint);
  }
  const skirt=(x,z,m,n)=>c.b.quad(P(x,z,lo(x,z)-.12),P(m,n,lo(m,n)-.12),P(m,n,deck),P(x,z,deck),brace);
  for(const s of [-span,span])skirt(s,0,s,L);
  for(const z of [0,L]){
    skirt(-span,z,span,z);
    for(let j=1;j<arc.length-1;j++)c.b.face(atArc(0,z),atArc(j,z),atArc(j+1,z),glass);
    const end=z?L+.024:-.024;
    c.b.quad(P(-.48,end,deck),P(.48,end,deck),P(.48,end,deck+1.71),P(-.48,end,deck+1.71),pale);
    const inside=z?end+.014:end-.014;
    c.b.quad(P(-.418,inside,deck+.06),P(.418,inside,deck+.06),
      P(.418,inside,deck+1.62),P(-.418,inside,deck+1.62),sheet);
  }
  c.detail(b=>{
    const n=Math.max(2,Math.round(L/2.15));
    for(let j=0;j<arc.length-1;j++){
      const map=(k,z)=>P(span*arc[k][0]*1.012,z,deck+arc[k][1]+.021);
      for(let bay=1;bay<n;bay++){
        const z=bay*L/n;
        b.quad(map(j,z-.028),map(j,z+.028),map(j+1,z+.028),map(j+1,z-.028),pale);
      }
    }
  });
}

// Every bed is a series of adjacent ground strips. No overlapping rectangles
// fighting over one plane. The long ridges turn independently in each plot.
function kitchenGarden(g,rect){
  const {c,up,seed}=g,[u,v,w,d,pattern]=rect;
  const along=pattern>=5||pattern<2&&d<w;
  const lanes=along?d:w,L=along?w:d;
  const rows=pattern<2?Math.min(5,Math.ceil(lanes/3.45)):Math.min(7,Math.max(2,Math.round(lanes/1.18)));
  const count=pattern<2?rows:2*rows+1;
  const N=Math.max(1,Math.ceil(L/5.25));
  const ground=pick(soil,seed+pattern),greens=pick(crops,seed+pattern);
  const pt=along?(x,z,h)=>up(u-w*.5+z,v+x,h):(x,z,h)=>up(u-w*.5+x,v+z,h);
  const pitch=lanes/(rows+.26);
  const bound=j=>pattern<2?lanes*j/count:(Math.floor(j/2)+(j%2)*.26)*pitch;
  // For the wider ploughed plots alternate the soil tone along the furrows.
  let prev=[];
  for(let i=0;i<=N;i++){
    const next=[];
    for(let j=0;j<=count;j++)next.push(pt(bound(j),L*i/N,.074));
    if(i)for(let j=0;j<count;j++){
      const leafy=pattern>=2&&j%2===1;
      const fill=leafy?(j===1||pattern%3?greens:pick(crops,seed+j+3)):pattern<2&&j%2?pick(soil,seed+pattern+2):ground;
      const batch=leafy?c.paving:c.sand;
      batch.quad(prev[j],prev[j+1],next[j+1],next[j],fill);
    }
    prev=next;
  }
  if(pattern<2||pattern%3===0)return;
  c.detail(b=>{
    const col=tone(greens,1.14),side=tone(greens,.76);
    // Raised row of leaves with alternating ridges. Keep the individual
    // leaves for close-up cells only, using the shared detail material.
    for(let row=0;row<rows;row+=2){
      const x=bound(2*row+1)+.31*pitch;
      for(let i=0;i<N;i++){
        const s=L*(i+.07)/N,t=L*(i+.93)/N,dy=.13+(seed+row)%3*.048;
        const A=pt(x,s,dy+.06),B=pt(x,t,dy+.04),r=Math.min(.27,pitch*.25);
        b.quad(pt(x-r,s,.071),pt(x-r,t,.071),B,A,col);
        b.quad(A,B,pt(x+r,t,.071),pt(x+r,s,.071),side);
      }
    }
  });
}
function approach(g,path){
  // The two sides meet the road at different distances on oblique lots.
  const {c,up}=g,[x,y,u,v,gap,right=y]=path;
  const r=Math.min(.59,gap*.26);
  const n=Math.max(1,Math.ceil((v-.17)/2.55));
  const edge=(X,Z)=>[up(X-r,Z,.077),up(X+r,Z,.077)];
  let strip=edge(x,.17);
  c.sand.quad(up(x-r,y,.077),up(x+r,right,.077),strip[1],strip[0],dust);
  for(let i=1;i<=n;i++){
    const t=i/n,end=edge(x+t*(u-x),.17+t*(v-.17));
    c.sand.quad(strip[0],strip[1],end[1],end[0],dust);
    strip=end;
  }
}
function division(g,record){
  const {c,xy,up,seed}=g,[x,y,u,v,type,leaf]=record;
  const L=Math.hypot(u-x,v-y),a=(u-x)/L,b=(v-y)/L;
  const ring=(s,r)=>xy(x+s*a-b*r,y+s*b+a*r);
  // An open gate is hung from one post. It does not bend with the hillside.
  const hinge=leaf?Math.max(g.at(x,y),g.at(u,v))+.053:0;
  const post=(s,h,off=0)=>leaf?g.p(x+a*s-b*off,y+b*s+a*off,hinge+h):up(x+a*s-b*off,y+b*s+a*off,h);
  c.collision.insert([[ring(0,-.064),ring(L,-.064),ring(L,.064),ring(0,.064)]]);
  const wire=type===-1||type===-2;
  const picket=type===0;
  const height=wire?.97:type===-3?1.13:picket?1.06:type<3?1.24:1.52;
  const colour=wire?steel:type<3?pick(boards,seed):pick(cladding,type-3);
  const n=Math.max(1,Math.ceil(L/(wire?4.65:3.45)));
  const m=L/n;
  for(let j=0;j<n;j++){
    const s=j*m,t=(j+1)*m;
    if(wire||picket){
      const h=wire?.031:.093;
      for(const y of [.32,height-.15])c.b.quad(post(s,y),post(t,y),post(t,y+h),post(s,y+h),colour);
    }else{
      faceTile(c.panes,{point:post},s,t,.027,height,0,panelSlot(type>2?0:3),colour);
    }
  }
  c.detail(batch=>{
    const stake=type>2||type===-1?iron:stain;
    if(leaf){
      const face=picket?.064:.034;
      batch.quad(post(.03,.088,face),post(L-.03,height-.16,face),
        post(L-.03,height-.087,face),post(.03,.16,face),stake);
      for(const s of [0,L-.056]){
        batch.quad(post(s,.024,face),post(s+.056,.024,face),
          post(s+.056,height,face),post(s,height,face),stake);
      }
    }
    for(let i=0;!leaf&&i<=n;i++){
      const s=i*m,h=height+.08;
      const r=type<0?.042:i===0||i===n?.073:.052;
      batch.quad(post(s,-.12,-r),post(s,-.12,r),post(s,h,r),post(s,h,-r),stake);
      if(!wire)batch.quad(post(s-r,-.1),post(s+r,-.1),post(s+r,h),post(s-r,h),stake);
    }
    if(picket){
      const slats=Math.floor(L/.235);
      for(let i=0;i<slats;i++){
        const s=L*(i+.5)/slats;
        batch.quad(post(s-.074,.056,-.041),post(s+.074,.056,-.041),
          post(s+.074,height,-.041),post(s-.074,height,-.041),colour);
      }
    }
  });
}

export function cityAllotmentsExtras(cellAt){
  for(const row of allotmentRows){
    const [x,z,,roofs,beds,sides,walk]=row;
    const g=frame(cellAt(x,z),row);
    for(const item of roofs)if(item[4]>=24)greenhouse(g,item);
    for(const r of beds)kitchenGarden(g,r);
    if(walk.length)approach(g,walk);
    for(const r of sides)division(g,r);
  }
}
