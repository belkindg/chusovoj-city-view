import { beam, shell } from './plant.js';
import { C, block, frame, length, mix, raised, ribbon } from './west_rail_parts.js';

// Low platforms and ground-level approaches inside the Kalino triangle.
// References: station photos at railwayz.info/photolines/station/10155 and
// yandex.ru/maps/11108/perm-krai/stops/station__lh_9607505/.
// The placards use flat strokes so the same letters survive native export.
const strokes = {
  С:['6758180701105061'], Т:['0868','3830'], А:['003860','1353'], Н:['0008','6068','0464'],
  Ц:['08016168','617170'], И:['08006860'], Я:['0034','64140507186860'],
  К:['0800','0468','1460'], Л:['00186860'], О:['105061675818070110'],
  М:['0008346860'], Е:['68080060','0454'], Р:['00085867655404'], Х:['0068','0860'],
  R:['00085867655404','3460'], H:['0008','6068','0464'], Y:['083468','3430'],
  L:['080060'], I:['1858','3830','1050'], N:['00086068'], S:['675818070615536261501001'],
};
Object.assign(strokes,{A:strokes.А,K:strokes.К,T:strokes.Т,O:strokes.О,M:strokes.М,E:strokes.Е});
export function text(batch,P,word,x,q,y,h,italic=false) {
  const unit=h/8;
  for (const [i,ch] of Array.from(word).entries()) {
    const place=([a,b])=>P(-x-(i*9+a+(italic ? b*.18:0))*unit,q,y+b*unit);
    for(const path of strokes[ch]??[]) {
      let a=+path[0],b=+path[1];
      for(let k=2;k<path.length;k+=2) {
        const c=+path[k],d=+path[k+1],u=c-a,v=d-b,r=Math.hypot(u,v);
        if(!r) continue;
        const dx=.49*v/r,dy=-.49*u/r;
        batch.quad(place([a-dx,b-dy]),place([a+dx,b+dy]),place([c+dx,d+dy]),place([c-dx,d-dy]),C.white);
        a=c; b=d;
      }
    }
  }
}

function label(batch,P,q,h,wide) {
  const w=wide?3.82:2.71, t=wide?1.04:.77;
  block(batch,P,0,q,h+t*.5,w,.095,t,C.blue);
  block(batch,P,0,q-.051,h+.074,w,.021,.133,C.red);
  if(wide) {
    text(batch,P,'СТАНЦИЯ КАЛИНО',-1.71,q-.057,h+.614,.205);
    text(batch,P,'KALINO STATION',-1.71,q-.057,h+.29,.153,true);
  } else text(batch,P,'КАЛИНО',-1.044,q-.057,h+.30,.327);
}

function bench(batch,P,s,q) {
  for (const i of [-.77,.77]) {
    block(batch,P,s+i,q,.055,.27,.63,.11,C.iron);
    block(batch,P,s+i,q,.237,.11,.32,.34,C.steel);
    beam(batch,P(s+i,q+.14,.26),P(s+i,q+.383,.96),.074,.091,C.iron);
    block(batch,P,s+i,q,.40,.123,.55,.076,C.steel);
  }
  for(let i=0;i<5;i++) {
    block(batch,P,s,q-.208+i*.103,.452,2.03,.090,.049,i%2?C.wood:C.pine);
    if (i!==4) block(batch,P,s,q+.205+i*.033,.596+i*.11,2.03,.047,.093,i%2?C.pine:C.wood);
  }
}

function bin(batch,P,s,q) {
  for(const u of [-.233,.233]) block(batch,P,s+u,q,.355,.043,.043,.71,C.iron);
  block(batch,P,s,q,.39,.409,.412,.536,C.steel);
  block(batch,P,s,q,.656,.433,.443,.051,C.wine);
  block(batch,P,s,q,.685,.366,.359,.011,C.shadow);
}

function timetable(batch,P,s,q) {
  for(const i of [-.59,.59]) block(batch,P,s+i,q,.91,.064,.064,1.82,C.iron);
  block(batch,P,s,q,1.51,1.43,.123,1.504,C.navy);
  block(batch,P,s,q-.066,2.054,1.43,.017,.049,C.red);
  for(let j=-1;j<=1;j++) {
    block(batch,P,s+j*.442,q-.066,1.437,.402,.018,1.071,C.bright);
    for(let i=0;i<9;i++)block(batch,P,s+j*.442,q-.078,1.86-i*.094,.314,.013,.012,i%4?C.zinc:C.grey);
  }
}

function luminaire(batch,P,ground,walk) {
  const [x,y,z]=P(0,.65);
  walk.protect([x,y,z],1.09);
  shell(batch,x,z,ground(x,z)-.19,y+5.71,.162,.092,C.curb,9);
  shell(batch,x,z,y-.455,y+.64,.168,.151,C.grey,9);
  shell(batch,x,z,y+.64,y+.708,.151,.15,C.wine,9);
  beam(batch,P(0,.66,5.21),P(0,-1.06,5.86),.067,.078,C.steel);
  block(batch,P,0,-1.16,5.84,.343,.792,.146,C.iron);
  block(batch,P,0,-1.16,5.756,.292,.722,.052,C.lamp);
}

function canopy(batch,details,P,roof,walk) {
  const a=roof.length*.5,b=roof.q+roof.depth*.5,f=roof.q-roof.depth*.5;
  const height=q=>2.61+.14*(1-((q-roof.q)/(roof.depth*.5))**2);
  // One canopy straddles the back curb. The other has a full apron behind it.
  block(batch,P,0,b/2,-.30,a*2+1.18,b+.56,.589,C.slab);
  walk.deck(P(-a-.54,b/2),P(a+.54,b/2),b+.51);
  const wall=b-.17;
  for(let i=0;i<=5;i++) {
    const s=(a-.24)*(2*i/5-1);
    block(batch,P,s,wall,1.306,.099,.119,2.612,C.wine);
    beam(batch,P(s,wall,2.08),P(s,wall-.54,2.59),.071,.067,C.wine);
    beam(batch,P(s,f,2.58),P(s,b,2.58),.121,.119,C.iron);
    if(roof.depth>3.1)block(batch,P,s,f+.24,1.306,.099,.119,2.612,C.wine);
    walk.protect(P(s,wall),.92);
  }
  block(batch,P,0,wall+.064,1.40,2*a-.4,.049,2.243,C.oxide);
  block(batch,P,0,wall-.009,.65,2*a-.4,.045,.17,C.wine);
  for(const q of [f,b]) block(batch,P,0,q,2.58,a*2,.099,.116,C.wine);
  // Corrugated steel roof, a shallow arch across its short dimension.
  for(let i=0;i<6;i++) {
    const q=f+(b-f)*i/6,r=f+(b-f)*(i+1)/6;
    const side=s=>[P(s,q,height(q)),P(s,r,height(r))];
    ribbon(batch,side(-a),side(a),i%2?C.roof:C.zinc,C.grey,.065);
  }
  const plaque=f+.10;
  for(const u of [-1.26,1.26])block(batch,P,u,plaque,2.78,.061,.071,.58,C.iron);
  label(batch,P,plaque,2.86,true);
  details.add(P(0,0),close=>{
    for(let i=0;i<Math.ceil(a*8);i++) {
      const x=-a+i*.25;
      for(const [q,r] of [[f,roof.q],[roof.q,b]]) {
        close.quad(P(x,q,height(q)+.009),P(x+.061,q,height(q)+.009),
          P(x+.061,r,height(r)+.048),P(x,r,height(r)+.048),C.steel);
      }
    }
    for(const i of [-.731,-.27,.193,.649])bench(close,P,a*i,wall-.524);
    for(const i of [-.63,0,.63]) block(close,P,a*i,roof.q,2.491,1.22,.17,.072,C.lamp);
    bin(close,P,a-.52,wall-.65);
  });
}

// Walkers can reach the station over the timber crossings and low steps.
// A second, sloping edge next to the stairs is baked into the same walk mesh.
function approach(batch,link,y,walk) {
  const [a,b]=link.path, len=length(a,b);
  const P=frame([a[0],y,a[1]],[b[0]-a[0],b[1]-a[1]]);
  const slab=([s,h],[t,k],l,r,tint=C.slab)=>{
    const edge=(u,v)=>[P(u,l,v),P(u,r,v)];
    ribbon(batch,edge(s,h),edge(t,k),tint,C.concrete,.48);
    walk.deck(P(s,(l+r)/2,h),P(t,(l+r)/2,k),r-l);
  };
  if(link.way===293888284) {
    // The north-east footway joins the dropped end of the platform.
    slab([0,-.425],[len+.33,-.422],-.744,.744,C.pavement);
    return;
  }
  const run=Math.min(5.24,len-(len>8?.31:1.23)), middle=.075;
  const curb=len-run, bottom=-.433;
  if(len>8)slab([0,bottom],[curb+.01,bottom],-1.17,1.17,C.pavement);
  else slab([0,bottom],[curb+.01,bottom],-1.17,1.17,C.slab);
  slab([curb,bottom],[len+.045,-.002],middle,1.17);
  slab([curb,bottom],[len-1.08,bottom],-1.17,middle);
  for (let i=0;i<3;i++) {
    const right=len-(2-i)*.36, h=bottom*(2-i)/3;
    slab([right-.36,h],[right,h],-1.17,middle,i%2?C.bright:C.curb);
    batch.quad(P(right-.36,-1.17,h),P(right-.36,middle,h),P(right-.36,middle,h-.153),
      P(right-.36,-1.17,h-.153),C.concrete);
  }
  for (const q of [-1.164,middle,1.16])beam(batch,P(len-1.135,q,bottom+.09),P(len,q,.09),.105,.126,C.curb);
}

function platform(batch,details,ground,walk,p) {
  const {front,rear,y,way}=p, widths=front.map((v,i)=>length(v,rear[i]));
  const stations=[0];
  for(let i=1;i<rear.length;i++) stations.push(stations.at(-1)+length(rear[i-1],rear[i]));
  const L=stations.at(-1), w=widths[0];
  const cut=(i,d,h=0)=>{
    const [x,z]=mix(front[i],rear[i],d/widths[i]);
    const drop=(i===0||i===rear.length-1)?.426:0;
    return [x,y+h-drop,z];
  };
  function at(s) {
    const i=Math.max(1,stations.findIndex(t=>t>=s)), t=(s-stations[i-1])/(stations[i]-stations[i-1]);
    const [x,z]=mix(rear[i-1],rear[i],t), [fx,fz]=mix(front[i-1],front[i],t);
    return frame([x,y,z],[z-fz,fx-x]);
  }
  for(let i=1;i<stations.length;i++) {
    const legacy=way===293888372 && stations[i]>92;
    const edge=(j,d0,d1,r)=>[cut(j,d0,r),cut(j,d1,r)];
    const strip=(d0,d1,r,color,side)=>ribbon(batch,edge(i-1,d0,d1,r),edge(i,d0,d1,r),color,side,.63);
    strip(0,w,0,legacy ? C.old : i%3?C.pavement:C.slab,C.concrete);
    strip(0,.12,.007,legacy ? C.curb:C.bright);
    if(!legacy)strip(.69,.836,.008,C.yellow);
    strip(w-.106,w,.007,C.curb);
    const end=edge(i,0,w,.004);
    if(i<stations.length-1)beam(batch,...end,.021,.008,C.joint);
    walk.deck(cut(i-1,w/2),cut(i,w/2),w,.106);
  }
  for(const i of [0,stations.length-1])batch.quad(cut(i,0),cut(i,w),cut(i,w,-.17),cut(i,0,-.17),C.curb);
  for(const link of p.links)approach(batch,link,y,walk);
  if(p.canopy)canopy(batch,details,at(p.canopy.s),p.canopy,walk);
  const posts=way===293888403 ? [20,67,101,149,194.96,233] :
    way===293888372 ? [13,54,86] : [31,98,139,168];
  for(const s of posts)luminaire(batch,at(s),ground,walk);
  for(const s of (way===293888372?[66]:[11,L-12])) {
    const P=at(s);
    for(const u of [-.96,.96])block(batch,P,u,-.11,1.26,.081,.082,2.52,C.iron);
    label(batch,P,-.11,1.79,false);
    walk.protect(P(0,-.11),1.63);
  }
  for(const s of (way===293888403?[36,81,111,157,189.72,203]:way===293888372?[20.6,42]:[46,88.2,124])) {
    const P=at(s);
    walk.protect(P(0,-.43),1.24);
    details.add(P(0,-.43),close=>bench(close,P,0,-.46));
  }
  const P=at(way===293888403?119:way===293888372?35:58);
  timetable(batch,P,0,-.17);
  walk.protect(P(0,-.17),1.2);
}

export function kalinoPlatforms(batch,details,ground,walk,data) {
  for(const p of data.platforms)platform(batch,details,ground,walk,p);
}
