// Individual workshop elevations at Chusovoy. The plane of a façade is
// (u,h,0), with positive d in front of the wall. Units are metres.
import { Color } from 'three';
import { beam, pipe, shell, disc } from './plant.js';
import { cladding, metric } from './plant_finish.js';
const col=s=>new Color(s);
const dark=col('#302c28'), oxide=col('#734033'), iron=col('#4b4440'), steel=col('#696660'),
  slate=col('#53585a'), zinc=col('#989790'), soot=col('#1b1c1b'), glass=col('#37434b'),
  lead=col('#606266'), rust=col('#8d583d'), yellow=col('#dfae40'), chalk=col('#ded4c3'),
  navy=col('#355565'), green=col('#50665b'), apron=col('#90897b'), coal=col('#302f2b');
const mix=(c,k)=>c.clone().multiplyScalar(k);
const lerp=(a,b,t)=>a+t*(b-a);

export function on(batch,p) {
  const bar=(a,b,w,d,c=iron)=>beam(batch,p(...a),p(...b),w,d,c);
  const tube=(path,r,c=iron,n=8)=>pipe(batch,path.map(v=>p(...v)),r,c,n,true);
  const face=(x,u,y,t,depth,c,m='')=>{
    if(x>=u||y>=t)return;
    batch.quad(p(x,y,depth),p(u,y,depth),p(u,t,depth),p(x,t,depth),c,m?cladding(m,x,u,y,t):undefined);
  };
  const box=(x,u,y,t,back,front,c,roof=c,m='')=>{
    const s=mix(c,.76);
    for(const d of [back,front])face(x,u,y,t,d,c,m);
    for(const i of [x,u])batch.quad(p(i,y,back),p(i,y,front),p(i,t,front),p(i,t,back),s,m?cladding(m,back,front,y,t):undefined);
    for(const h of [y,t])batch.quad(p(x,h,back),p(u,h,back),p(u,h,front),p(x,h,front),h===t?roof:s);
  };
  const rail=(x,u,h,off,c=steel,spacing=1.64)=>{
    const n=Math.ceil(Math.abs(u-x)/spacing);
    for(let j=0;j<=n;j++){
      const v=lerp(x,u,j/n);
      bar([v,h,off],[v,h+1.02,off],.047,.048,c);
    }
    for (const y of [h+.5,h+1.02])bar([x,y,off],[u,y,off],.048,.046,c);
  };
  const ladder=(x,y,t,d,c=iron)=>{
    for(const s of [-.315,.315])bar([x+s,y,d],[x+s,t+.72,d],.072,.063,c);
    for(let h=y+.2;h<t+.09;h+=.325)bar([x-.32,h,d],[x+.32,h,d],.044,.055,c);
    for(let h=y+.46;h<t;h+=2.35)for(const s of [-.315,.315])
      bar([x+s,h,.12],[x+s,h,d],.051,.073,c);
  };
  const panes=(x,u,y,t,d,n,m,c=iron,ref=glass)=>{
    face(x-.04,u+.04,y-.064,t+.07,d,dark);
    const dx=(u-x)/n,dy=(t-y)/m;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const left=x+dx*i,low=y+dy*j;
      const s=.68+((i*29+7*j+13*i*j)%23)*.031;
      face(left+.024,left+dx-.024,low+.026,low+dy-.027,d+.016,mix(ref,s*(1+.13*j)),'glass');
    }
    for(let i=0;i<=n;i+=2)bar([x+dx*i,y,d+.047],[x+dx*i,t,d+.047],.066,.068,c);
    bar([x-.13,y-.04,d+.06],[u+.13,y-.04,d+.06],.21,.12,c);
  };
  const stripes=(x,l,h,d,w)=>{
    face(x-w/2,x+w/2,l,h,d,coal);
    for(let i=l;i<h-.59;i+=.55)batch.quad(
      p(x-w/2,i+.31,d+.02),p(x+w/2,i,d+.02),p(x+w/2,i+.27,d+.02),p(x-w/2,i+.58,d+.02),yellow);
  };
  const landing=(x,u,h,reach,c,returnLeft=false)=>{
    box(x,u,h-.18,h,.04,reach,iron,steel);
    const n=Math.ceil((u-x)/2.3);
    for(let j=0;j<=n;j++){
      const v=lerp(x,u,j/n);
      bar([v,h-.95,.10],[v,h-.13,reach-.08],.112,.12,c);
    }
    rail(x+(returnLeft?.93:0),u,h,reach-.083,c);
    for(const y of [h+.5,h+1.02])for(const v of [x,u])
      bar([v,y,.18],[v,y,reach-.08],.052,.056,c);
  };
  return {bar,tube,face,box,rail,panes,ladder,stripes,landing};
}
function front(hall,edge,reverse=false){
  const L=edge.length;
  return (u,h,d=0)=>edge.at(reverse?L-u:u,hall.datum+h,d);
}
function groundLevel(ground,p,x,d=0){
  const [a,y,z]=p(x,0,d);
  return ground(a,z)-y;
}


// Two views from the south in "Чусовой ретро", post 1938, photos 1–2.
// The end is asymmetric. The low flanking bays and the door drive sit
// below a weathered, yellow-green pediment. The shed straddles the joint.
export function foundryGable(batch,hall,edge,west){
  const p=front(hall,edge,edge.a[1]<edge.b[1]), L=edge.length;
  const at=on(batch,p), {face,box,bar,panes,landing}=at;
  const wall=hall.palette.wall, e=hall.eave-hall.datum, ridge=e+hall.spec.rise;
  const amber=col('#aca455'), faded=col('#b6a971');
  const center=west?L*.45:L*.789, half=west?2.85:2.21, x=center-half, u=center+half;
  const height=west?6.55:5.68;
  const bottom=groundLevel(hall.ground,p,center);
  const low=Math.min(hall.floor-hall.datum,bottom-.16);
  const top=s=>lerp(e,ridge,1-Math.abs(2*s/L-1));
  for(const [a,b] of [[0,x],[u,L]]){
    face(a,b,low,e,0,wall,'brick');
    face(a,b,low,.55,.035,hall.palette.plinth,'concrete');
  }
  face(x,u,height,e,0,wall,'brick');
  batch.face(p(0,e),p(L,e),p(L/2,ridge),wall,[metric('brick',0,e),metric('brick',L,e),metric('brick',L/2,ridge)]);
  for(const a of [0,L])bar([a,e+.05,.17],[L/2,ridge+.07,.17],.48,.2,iron);
  // Diaphragms and gate pockets. The east bay is mostly closed.
  box(x,u,bottom-.08,height,-4.35,-4.1,soot);
  for(const v of [x,u]){
    box(v-.105,v+.105,bottom-.17,height,-4.32,.22,iron);
    bar([v,0,.28],[v,height+.48,.28],.35,.33,west?col('#998239'):rust);
  }
  batch.quad(p(x,height,-4.22),p(u,height,-4.22),p(u,height,.12),p(x,height,.12),dark);
  for(const side of [-1,1]){
    const a=center+side*half,b=a-side*(west?.55:1.47);
    face(Math.min(a,b),Math.max(a,b),bottom+.1,height-.06,.09,west?col('#403d38'):col('#5c453a'),'sheet');
  }
  bar([x-.52,height+.22,.38],[u+.54,height+.22,.38],.52,.5,iron);
  const c=west?amber:rust;
  landing(x-.93,u+1.1,height+.54,1.18,c,west);
  if(west){
    const base=bottom+.16;
    batch.quad(p(x,base,0),p(u,base,0),p(u,base,-4.22),p(x,base,-4.22),steel);
    for(const v of [-.76,.76])bar([center+v,base+.08,.03],[center+v,base+.08,-4.14],.092,.12,zinc);
    for(let i=0;i<12;i++){
      const a=L*i/12,b=L*(i+1)/12;
      const y0=i===0||i===11?e-.54:i<2||i>9?e-.28:e+.04;
      const coat=mix(i===3||i===8?faded:amber,.88+(i*7%5)*.057);
      batch.quad(p(a,y0,.07),p(b,y0,.07),p(b,top(b)-.09,.07),p(a,top(a)-.09,.07),coat,
        cladding('sheet',a,b,y0,top(b)-.09,y0,top(a)-.09));
      bar([a,y0,.095],[a,top(a)-.098,.095],.073,.085,iron);
    }
    for(const h of [8.0,10.22])bar([1.36,h,.12],[L-1.38,h,.12],.15,.14,iron);
    panes(2.08,L-3.05,8.04,10.15,.12,19,2,iron,col('#575546'));
    for(const u of [2.05,5.46,13.38,17.96])bar([u,.17,.19],[u,top(u)-.1,.19],.165,.17,oxide);
    for(const u of [5.48,13.35])bar([u,8.03,.26],[u,10.1,.26],.139,.24,amber);
    // A corrugated low lean-to, between the two vehicle gates.
    const l=16.11,r=L+5.63;
    box(l,r,-.28,6.21,.025,4.45,slate,zinc,'sheet');
    batch.quad(p(l-.25,6.79,-.13),p(r+.2,6.79,-.13),p(r+.2,6.26,4.72),p(l-.25,6.26,4.72),
      col('#55514b'),cladding('roof',l,r,0,4.85));
    for(const a of [l,r])batch.face(p(a,6.2,0),p(a,6.76,0),p(a,6.21,4.45),slate);
    bar([l-.26,6.23,4.66],[r+.24,6.23,4.66],.19,.22,dark);
    for(const a of [l,l+4.8,r])bar([a,-.06,4.54],[a,6.17,4.54],.105,.115,iron);
    face(l,r,-.06,.40,4.466,iron);
    for(const a of [7.68,12.39]) bar([a,top(a),.17],[a,top(a)+1.18,.17],.045,.058,iron);
    // Upper strip on the open side and a covered drive housing on its roof.
    const roof=(u,d)=>hall.roof.height(hall.bounds[1]-d,hall.bounds[3]-u)-hall.datum;
    const y=roof(3.27,20);
    box(2.41,4.23,y-.72,y+1.9,-21,-18.5,oxide,dark,'sheet');
    for(const s of [2.48,3.3,4.14])bar([s,y+1.82,-18.62],[s,y+2.71,-18.62],.07,.08,iron);
    for(const s of [2.48,4.14])bar([s,y+1.82,-20.92],[s,y+2.71,-20.92],.07,.08,iron);
    box(2.18,4.55,y+2.69,y+2.84,-21.24,-18.29,iron,slate);
  } else {
    face(.05,L-.12,e-2.01,e-.51,.04,mix(wall,.85),'brick');
    bar([.08,e-.57,.1],[L-.12,e-.57,.1],.11,.12,oxide);
    for(const f of [1,5.91,10.82,L-.14])bar([f,.36,.11],[f,top(f)-.18,.11],.17,.15,oxide);
  }
  hall.detail(p(center,3), b=>{
    const {stripes,ladder,tube,box,bar}=on(b,p);
    for(const a of [x,u])stripes(a,.11,1.83,.488,.46);
    if(west) {
      ladder(x-1.38,.31,height+.54,.59,amber);
      for(const v of [4.46,14.14]) {
        tube([[v,.34,.42],[v,7.76,.42],[v,8.32,.18]],.072,oxide);
        for(const y of [.95,2.3,4.8,7.52])bar([v,y,.06],[v,y,.45],.048,.052,iron);
      }
      for(let i=1;i<10;i++){
        const x=16.14+i*1.03;
        bar([x,.41,4.488],[x,6.14,4.488],.042,.054,mix(zinc,.59));
      }
      box(5.77,6.21,7.15,7.8,.1,.67,col('#c1a446'));
      tube([[6,.64,.25],[6,6.62,.25],[5.85,7.52,.25]],.028,iron);
    } else {
      ladder(u+.81,.24,height+.45,.61,rust);
      bar([.6,10.95,.14],[L-.65,10.95,.14],.058,.07,steel);
    }
  });
}

export function foundryWing(batch,hall,edge) {
  if(edge.length<70)return;
  const p=front(hall,edge,edge.a[0]<edge.b[0]);
  const {face,bar,panes,box}=on(batch,p);
  const cream=col('#c7c2ad');
  // Shallow office lookout on the west. Leave the tie to the high bay at 28 m.
  box(7.55,20.74,-.26,3.78,0,2.08,cream,iron,'plaster');
  for(const v of [8.32,11.47,14.61,17.75])panes(v,v+2.18,1.19,3.14,2.106,3,2,slate);
  face(7.55,20.74,-.12,.61,2.11,slate);
  box(7.25,21,3.76,3.97,-.05,2.35,oxide,oxide);
  bar([0,7.02,.13],[edge.length,7.02,.13],.27,.22,iron);
  bar([0,9.65,.18],[edge.length,9.65,.18],.39,.16,oxide);
  for(let i=0;i<19;i++){
    const s=2.31+i*6.09;
    bar([s,6.11,.12],[s,10.22,.12],.16,.19,oxide);
  }
  // Keep maintenance ladders off the open side of the alley.
  hall.detail(p(34,2),b=>{
    const {tube,bar}=on(b,p);
    for(let i=0;i<2;i++)tube([[.15,5.46+.31*i,.38],[6.73,5.46+.31*i,.38],[7.13,5.8+.31*i,.38],[23,5.8+.31*i,.38]],.087,steel);
    for(const s of [1.3,6.8,12.5,19.7])bar([s,5.42,.04],[s,5.42,.53],.093,.099,iron);
  });
}


// Mechanical division of the repair shop. I. Yagubkov, frame 52 (2014).
// Keep the year, omit the later anniversary badge. The opening is modelled
// back to the first internal frame; the rest of the hall is not visible here.
export function repairFront(batch,details,wall,w,low,ground,axis){
  let p=(s,y,d)=>wall(axis+s,y,d);
  let {face,bar,box}=on(batch,p);
  const blue=col('#2e5668'),brown=col('#855943'),outside=col('#693b33');
  const floor=groundLevel(ground,p,0)+.169;
  face(-2.66,2.66,low,5.32,-6.1,soot);
  for(const x of [-2.64,2.64]){
    batch.quad(p(x,low,0),p(x,low,-6.11),p(x,5.25,-6.11),p(x,5.25,0),mix(steel,.56),cladding('concrete',-6.11,0,low,5.25));
    bar([x,floor,.15],[x,5.47,.15],.31,.26,blue);
  }
  batch.quad(p(-2.64,5.25,.1),p(2.64,5.25,.1),p(2.64,5.25,-6.11),p(-2.64,5.25,-6.11),iron);
  batch.quad(p(-2.76,floor,0),p(2.76,floor,0),p(2.76,floor,-6.11),p(-2.76,floor,-6.11),iron);
  for(const x of [-.76,.76])bar([x,floor+.071,.035],[x,floor+.071,-6.1],.092,.12,zinc);
  // Sliding panel runs on a separate rail above the door.
  box(2.48,6.58,floor+.09,5.19,.40,.59,brown,oxide,'sheet');
  for(const x of [2.53,4.64,6.52])bar([x,floor+.05,.63],[x,5.21,.63],.084,.097,iron);
  for(const h of [.22,2.56,5.08])bar([2.48,h,.63],[6.58,h,.63],.071,.082,iron);
  box(-3.33,7,5.32,5.82,.02,.67,blue);
  box(-3.65,7.3,5.82,5.93,-.04,.93,navy,lead);
  bar([-3.42,5.22,.48],[7.21,5.22,.48],.16,.12,iron);
  for(const [x,r] of [[-10.55,1],[10.55,-1]]){
    // Pale triangular insets in the lower shoulders, and the plinth below.
    const q=x+r*2.01;
    batch.face(p(q,6.38,.078),p(q,7.43,.078),p(x-r*1.24,6.46,.078),chalk);
  }
  p=wall;
  ({face,bar,box}=on(batch,p));
  for (const i of [-1,1]){
    face(i<0?-w:axis+2.84,i<0?axis-2.84: w,low,.33,.16,mix(chalk,.72));
    const c=4.32*i;
    if(i<0){
    face(c-1.25,c+1.25,.34,5.04,.046,col('#8c4638'),'brick');
    for(let j=-5;j<5;j++){
      const y=k=>4.72+.35*(1-k*k/25),u=k=>c+k*.26;
      batch.quad(p(u(j),y(j),.123),p(u(j+1),y(j+1),.123),
        p(u(j+1),y(j+1)+.28,.123),p(u(j),y(j)+.28,.123),chalk);
    }
    }
    for(const h of [3.55,5.95])box(6.25*i-.51,6.25*i+.51,h,h+.27,.04,.24,chalk);
  }
  // Steel return stair and the deck over the right-hand gate drive.
  box(7.84,9.91,3.15,3.32,.06,1.24,outside);
  for(const s of [8,8.82,9.74])bar([s,2.02,.17],[s,3.21,1.22],.126,.126,oxide);
  for(const d of [.24,1.15]){
    bar([9.84,3.24,d],[12.05,.07,d],.123,.15,oxide);
    bar([9.74,4.27,d],[12.05,1.14,d],.064,.066,oxide);
    for(let j=0;j<=4;j++)bar([9.84+j*.55,3.26-.79*j,d],[9.84+j*.55,4.26-.79*j,d],.046,.05,oxide);
  }
  details.add(p(0,1),b=>{
    const {bar,face,rail,box,stripes}=on(b,p);
    for(let i=0;i<15;i++)box(9.83+i*.147,10.04+i*.147,3.21-i*.21,3.27-i*.21,.24,1.16,oxide);
    rail(7.89,9.86,3.31,1.16,oxide,1.13);
    for(const v of [-2.64,2.59])stripes(v+axis,floor+.06,1.93,.35,.31);
    for(const x of [axis+2.81,axis+6.29]){
      box(x-.15,x+.15,5.12,5.36,.46,.76,iron);
      bar([x,4.94,.63],[x,5.42,.63],.068,.08,dark);
    }
    for(const x of [-10.4,-4.32]){
      const y=groundLevel(ground,p,x,.65);
      for(const side of [-.74,.74])bar([x+side,y-.15,.62],[x+side,y+.44,.62],.10,.11,slate);
      for(const d of [.47,.64,.81])bar([x-1.02,y+.44,d],[x+1.02,y+.44,d],.14,.084,col('#687b63'));
    }
    // Stepped brick frieze under the slate coping.
    for(const sign of [-1,1]) {
      for(const [l,r,y,z] of [[.02,6.49,13.91,12.24],[6.65,w-.22,9.28,7.55]]){
        const n=Math.round((r-l)/.355);
        for(let i=0;i<n;i++){
          const u=sign*lerp(l,r,(i+.5)/n),top=lerp(y,z,(i+.5)/n);
          box(u-.102,u+.102,top-.18,top+.06,.03,.146,mix(chalk,i%3===2?.82:1));
        }
      }
      for(const x of [6.6,w-.29]){
        const u=sign*x,y=x<9?12.7:8.04;
        box(u-.44,u+.44,y-.33,y+.24,.03,.28,chalk);
        box(u-.48,u+.48,y+.24,y+.36,.02,.31,iron);
      }
    }
    for(const x of [-4.35,0,4.35]){
      for(let i=-3;i<=3;i++)bar([x+i*.3,6.49,.143],[x+i*.3,9.81,.143],.027,.033,dark);
      for(let i=0;i<8;i++)bar([x-1.18,6.48+i*.455,.145],[x+1.18,6.48+i*.455,.145],.036,.031,iron);
    }
    face(-4.79,-3.78,1.18,1.78,.125,mix(chalk,.79));
    for(let i=0;i<4;i++)face(-4.66,-3.91,1.27+i*.114,1.29+i*.114,.14,steel);
    for(let x=-4.75;x<-3.46;x+=.41){
      face(x,x+.28,3.02,3.31,.15,chalk);
      face(x+.064,x+.216,3.06,3.27,.165,blue);
    }
  });
}
export function workshopDetails(batch,hall,edge) {
  const key=String(hall.spec.id);
  if (edge.court || edge.length<4) return;
  if(/^230485(734|738|741|744|752)(-|$)/.test(key)) ferroFront(batch,hall,edge,key);
  if(key.startsWith('duplex-')||key==='duplex_converter'||key.startsWith('Z4-0'))
    duplexFront(batch,hall,edge,key);
  if(key.startsWith('pvs-')||key==='crp-main'||key==='230581246'||key==='230581150'||key.startsWith('bf1_blower_house'))
    steamWorks(batch,hall,edge,key);
  if (hall.spec.id?.startsWith('230485730-')||hall.spec.id?.startsWith('car-blank-')) springWall(batch,hall,edge);
  if (hall.spec.id==='Z6-03-north' || hall.spec.id==='Z6-03-brick') castingOffice(batch,hall,edge);
  if(hall.spec.id?.startsWith('depot-')) depotDetail(batch,hall,edge);
}


// In the 2014 courtyard view the light rendered wing is in shadow behind
// the ochre tower. The two street-side volumes have different infill.
export function switchWing(batch,near,at,p,w,h,i) {
  const {face,box,bar}=on(batch,p), buff=col('#c2af9b'),cream=col('#d9cfbf');
  face(0,w,-.12,h,.05,buff,'plaster');
  for(const y of [.27,3.56,h-.28]){
    box(-.07,w+.06,y-.25,y+.17,-.04,.22,cream,apron,'plaster');
    bar([-.08,y+.17,.22],[w+.08,y+.17,.22],.21,.08,iron);
  }
  const n=i===1?1:i===2?3:2, dx=w/n;
  for(let j=0;j<=n;j++){
    const c=dx*j;
    box(c-.22,c+.22,-.09,h-.12,-.02,.24,cream,apron,'plaster');
    if(j===n)break;
    face(c+.36,c+dx-.36,4.37,7.06,.068,rust,'brick');
    face(c+.39,c+dx-.41,4.41,6.99,.081,j===0?buff:cream,'plaster');
    box(c+.34,c+dx-.34,6.95,7.11,.05,.24,iron);
    if(i!==0)continue;
    const s=c+dx*.49;
    face(s-.88,s+.88,.53,3.22,.086,coal);
    box(s-.81,s+.8,.61,3.12,.12,.22,j?oxide:col('#5e4336'),steel,'sheet');
    bar([s,.6,.27],[s,3.11,.27],.066,.085,iron);
    near.add(p(s,0),b=>{
      const {box,bar,rail}=on(b,p),l=groundLevel(at,p,s,.84);
      box(s-1.11,s+1.12,.47,.61,.05,1.21,iron);
      for(const x of [s-.9,s+.88]) bar([x,l-.12,1],[x,.52,1],.097,.097,iron);
      for(let j=0;j<3;j++)box(s-.52,s+.53,l-.04,lerp(l,.6,1-j*.33),1.2+j*.244,1.45+j*.244,slate);
      for(const f of [-1,1])rail(s+f*.56,s+f*1.03,.61,1.12,iron);
    });
  }
}
export function towerYard(batch,near,at,p,w,h,i){
  const {face,box,bar}=on(batch,p), pale=col('#d3b16b'), cream=col('#e6dfce'), boundary=col('#9c7451');
  face(0,w,.24,h-.21,.023,pale,'plaster');
  const c=w/2;
  for(const x of [0,w-.92,...(i%2?[]:[c-.46])]){
    face(x,x+.92,.12,h,.204,cream,'plaster');
    box(x-.064,x+.97,h-.31,h-.046,.02,.29,chalk,lead);
  }
  if(i%2===0)for(const x of [c-1.89,c+1.89]) {
    face(x-.603,x+.603,h,h+1.49,.07,boundary,'brick');
    for(let j=0;j<12;j++){
      const v=(k,r)=>[x+r*Math.cos(k*Math.PI/12),h+1.48+r*Math.sin(k*Math.PI/12)];
      const a=v(j,.605),b=v(j+1,.605);
      batch.face(p(x,h+1.48,.07),p(...a,.07),p(...b,.07),boundary,
        [metric('brick',x,h+1.48),metric('brick',...a),metric('brick',...b)]);
      bar([...a,.077],[...b,.077],.082,.092,apron);
    }
  }
  if(i===1){
    face(.97,2.85,.18,3.61,.095,iron,'sheet');
    face(3.31,4.79,.18,3.52,.086,coal);
    box(3.33,4.76,.19,3.47,.15,.22,steel,iron,'sheet');
    box(3.22,4.94,.01,.19,.11,1.11,apron);
    for(let k=0;k<4;k++){
      const u=1.04+(w-2.08)*(k+.5)/4;
      face(u-.63,u+.63,4.22,6.96,.071,k===0?steel:pale,'brick');
      face(u-.56,u+.54,8.52,11.29,.055,k===1?pale:boundary,'brick');
    }
  }
  if(i!==0&&i!==1)return;
  for (const [level,from,end] of [[4.01,i===1?-.6:c+.34,w+.23],[7.91,i===1?-.46:c+.34,w+.26]]){
    bar([from,level,1.08],[end,level,1.08],.151,.15,iron);
    for(let x=from+.43;x<end;x+=1.86)bar([x,level-.82,.14],[x,level-.1,1.02],.17,.19,apron);
  }
  if(i!==0)return;
  face(c-.12,c+1.53,.27,3.55,.076,boundary,'brick');
  face(c-3.07,c-2.1,2.52,3.04,.075,dark);
  box(c-2.2,c-.94,.11,.54,.10,.72,apron,zinc,'concrete');
  const g=groundLevel(at,p,c-2,.54);
  box(c-1.68,c-.64,g-.19,.18,.11,.84,slate,apron);
  near.add(p(c,4),b=>{
    const {bar,box,face}=on(b,p);
    // The scar in the yellow finish follows the stepped courses of brick.
    for(let k=0;k<19;k++){
      const width=.16+.57*Math.sin(.18+k*.147)+.11*Math.cos(k*2.4);
      const x=c+1.56+.23*Math.sin(k*.69),u=.37+.16*k;
      face(x-width,x+width,u,u+.16,.087,col('#ac6a4d'),'brick');
    }
    for(const x of [c-1.76,c+1.76])for(const low of [4.42,8.64]){
      for(let t=0;t<=9;t++)bar([x-.74+t*.166,low,.207],[x-.74+t*.166,low+2.42,.207],.024,.027,iron);
      for(let t=0;t<3;t++)bar([x-.79,low+.29+t*.91,.209],[x+.79,low+.29+t*.91,.209],.043,.051,iron);
    }
    for(let k=0;k<6;k++)face(c-3,c-2.16,2.56+k*.075,2.584+k*.075,.09,steel);
    box(c+2.62,c+2.94,.21,2.15,.05,.28,lead);
  });
}

// The road span retains the two sheathed lines. Below the take-off the
// photograph shows open shelves carrying individual lines around the tower.
export function cableTurn(batch,at,points){
  const lift=(a,h)=>[a[0],a[1]+h,a[2]];
  const datum=at(415,-79);
  const joint=points[2],j=joint[1];
  const run=[[joint[0],j,joint[2]],[406.03,datum+5.43,-81.45],[406.56,datum+5.42,-80.27],
    [411.77,datum+5.4,-72.18],[411.47,datum+5.4,-71.39],[409.12,datum+5.38,-69.92],
    [408.32,datum+5.08,-69.25],[407.77,datum+3.91,-68.71],[407.19,datum+3.57,-68.36],
    [404.25,datum+3.55,-66.63],[403.68,datum+3.59,-65.83],[404.94,datum+3.61,-63.32]];
  const vx=(i,d,h)=>{
    const a=run[Math.max(0,i-1)],b=run[Math.min(run.length-1,i+1)],q=run[i],
      k=d/Math.hypot(b[2]-a[2],b[0]-a[0]);
    return [q[0]-(b[2]-a[2])*k,q[1]+h,q[2]+(b[0]-a[0])*k];
  };
  const frame=(a,b,w,c=iron)=>beam(batch,a,b,w,w,c);
  for(let k=0;k<5;k++)for(const q of [-.26,.16])
    pipe(batch,run.map((_,i)=>vx(i,q,-.58+k*.292)),k===1?.072:.051,k===2?slate:dark,6,true);
  for(let i=1;i<run.length;i++){
    const n=Math.ceil(Math.hypot(...run[i].map((x,k)=>x-run[i-1][k]))/2.5);
    for(let m=0;m<n;m++){
      const v=(s,d,h)=>vx(i-1,d,h).map((x,k)=>lerp(x,vx(i,d,h)[k],s/n));
      for(const d of [-.47,.44]){
        for(const h of [-.77,.75])frame(v(m,d,h),v(m+1,d,h),.073,steel);
        frame(v(m,d,-.77),v(m,d,.75),.067);
        if (i===1)frame(v(m,d,.75),v(m+1,d,-.77),.054);
      }
      for(const h of [-.77,-.19,.37])frame(v(m,-.51,h),v(m,.47,h),.069);
    }
  }
  const base=at(joint[0],joint[2]);
  frame([joint[0],base-.28,joint[2]],lift(joint,-.7),.38,apron);
  frame(lift(joint,-.63),lift(joint,.84),1.48,slate);
  // Slender angle-iron mast beside the first balcony, with a low plinth.
  const mx=405.24,mz=-82.43,floor=at(mx,mz);
  const q=(i,h)=>[mx+.51*Math.cos(Math.PI/2*i+.32),floor+h,mz+.51*Math.sin(Math.PI/2*i+.32)];
  shell(batch,mx,mz,floor-.29,floor+.3,.81,.74,apron,8);
  for(let i=0;i<4;i++){
    frame(q(i,.14),q(i,18.35),.086);
    for(let k=0;k<13;k++){
      const h=k*1.38+.39;
      frame(q(i,h),q(i+1,h),.057);
      frame(q(i+k%2,h),q(i+1-k%2,h+1.38),.052);
    }
  }
  frame(q(0,5.96),vx(1,.42,.66),.14);
  frame(q(0,4.84),vx(1,.42,-.63),.14);
  for(const i of [3,5,8,10]){
    frame(vx(i,-.44,-.82),vx(i,1.7,-.82),.147);
    frame(vx(i,-.44,-.81),vx(i,1.53,-1.72),.082);
  }
}


// Outdoor lamp above a door. The underside stays pale in daylight.
function lamp(b,p,x,h,d=0,colour=dark) {
  const {box,bar}=on(b,p);
  bar([x,h-.31,d+.08],[x,h+.05,d+.66],.049,.061,colour);
  bar([x,h+.04,d+.68],[x,h+.05,d+1.03],.047,.063,colour);
  box(x-.265,x+.265,h-.13,h+.07,d+.65,d+1.12,colour);
  box(x-.21,x+.21,h-.168,h-.124,d+.705,d+1.065,col('#e4d8b2'));
}
function nearSpout(hall,p,x,...args){
  hall.detail(p(x,1),b=>spout(b,p,x,...args));
}
function spout(b,p,x,H,c=lead,d=.45,y0=.32) {
  const {tube,bar}=on(b,p);
  tube([[x,H,.105],[x,H-.49,d],[x,H-.9,d]],.105,c);
  tube([[x,H-.9,d],[x,y0+.34,d]],.09,c);
  tube([[x,y0+.34,d],[x,y0,d+.33]],.095,c);
  for(let y=y0+.53;y<H-.65;y+=2.16){
    bar([x,y,.1],[x,y,d],.065,.064,iron);
    tube([[x,y-.04,d],[x,y+.04,d]],.113,iron);
  }
}
function doorFitments(batch,hall,edge,theme='smoke'){
  const p=front(hall,edge), {bar,box,face}=on(batch,p);
  const body=theme==='green'?col('#3b5952'):theme==='blue'?navy:oxide;
  const e=hall.eave-hall.datum;
  for(const d of edge.gates){
    if(d.width<2.5)continue;
    const x=d.at*edge.length,half=d.width*.5,a=x-half,r=x+half;
    const y=groundLevel(hall.ground,p,x,.24);
    const top=y+d.height;
    if(x-half<.24||r>edge.length-.24||top>e+.25)continue;
    if(d.trackEnd) serviceStall(batch,hall,p,d,x,half,y);
    const screen=Math.min(e-.04,top+.54);
    const narrow=hall.spec.id==='Z4-01'&&d.width<4;
    for(const i of [-1,1]){
      const u=x+(half+(narrow?.124:.195))*i;
      if(narrow){box(u-.114,u+.114,y-.08,top+.16,.01,.526,body);continue;}
      box(u-.18,u+.18,y-.08,top+.16,.01,.526,body);
    }
    box(a-.5,r+.5,top+.15,screen+.08,.045,.63,body,lead);
    if(top+.56<e)box(a-.63,r+.63,screen+.08,screen+.21,.1,1.08,iron,lead);
    hall.detail(p(x,2),b=>{
      const {stripes,bar,tube,face}=on(b,p);
      for(const i of [-1,1]){
        const u=x+(half+(narrow?.124:.195))*i;
        stripes(u,y+.14,y+1.86,.538,narrow?.2:.32);
        for(let j=0;j<3;j++){
          const h=y+.52+.401*j*d.height;
          tube([[u,h,.586],[u,h+.24,.586]],.054,iron,6);
          bar([u-.128,h+.08,.568],[u+.121,h+.08,.568],.041,.07,zinc);
        }
        if(top+.71<e)bar([u,top-.31,.48],[u,screen+.02,1.01],.081,.076,lead);
      }
      if(top+1.15<e) lamp(b,p,r+.22,top+1.11);
      if(d.rail&&top+1.8<e){
        const s=a+.48;
        boxLabel(b,p,s,top+.274,.66);
      }
    });
  }
}
function boxLabel(b,p,x,h,d){
  const {face}=on(b,p);
  face(x-.37,x+.37,h-.119,h+.124,d,chalk);
  for(let i=0;i<2;i++)face(x-.297,x+.297,h-.049+.083*i,h-.02+.083*i,d+.009,iron);
}
function depotDetail(batch,hall,edge){
  const id=hall.spec.id, s=edge.side, L=edge.length, H=hall.eave-hall.datum;
  const p=front(hall,edge);
  const {bar,box,face,tube,panes}=on(batch,p);
  const outer=col('#c69b82'),oat=col('#c3af94'),cap=col('#4b4036');
  if(id==='depot-brick' && s==='q+'){
    // Bridge panorama, July 2013. Original façade before the painted wall.
    // The local direction starts by the raised eastern section.
    for(const y of [4.58,7.995,8.69]){
      box(0,L,y,y+.135,.01,.225,y===4.58?outer:oat,outer,'brick');
      bar([0,y+.153,.218],[L,y+.153,.218],.085,.046,iron);
    }
    bar([0,9.14,.13],[L,9.14,.13],.32,.14,cap);
    for(let j=0;j<=6;j++){
      const xx=L*j/6;
      box(xx-.167,xx+.167,.37,7.976,.035,.135,outer,outer,'brick');
      if(j===6)break;
      const u=L*(j+.5)/6;
      const frame=col('#6f6251'),mullion=col('#41392f');
      // Narrow, high lights, set in pairs inside the openings.
      face(u-1.12,u+1.12,4.97,7.64,.04,outer,'brick');
      panes(u-.974,u+.974,5.13,7.57,.075,4,2,mullion,col('#4c4b47'));
      bar([u-1.12,7.66,.089],[u+1.12,7.66,.089],.22,.09,frame);
      if(j!==3){
        panes(u-.964,u+.964,1.06,3.04,.081,4,2,iron,col('#4b4945'));
      }else{
        face(u-1.14,u+1.14,.02,2.99,.084,iron);
        box(u-.97,u+.97,.12,2.87,.086,.15,col('#467670'),iron,'sheet');
        bar([u,.13,.18],[u,2.84,.18],.066,.06,slate);
        box(u-1.35,u+1.35,3.04,3.22,.06,1.21,slate,zinc);
        box(u-1.27,u+1.27,-.04,.24,.14,.78,steel,apron);
      }
    }
    hall.detail(p(L*.43,1),b=>{
      spout(b,p,.343,9.1,iron,.43);
      spout(b,p,L-.36,9.08,lead,.47);
      lamp(b,p,L*3.5/6+1,3.58);
      const {bar,face}=on(b,p);
      for(let j=0;j<6;j++){
        const u=L*(j+.5)/6;
        for(let k=0;k<6;k++){
          const x=u+(k-2.5)*.952;
          face(x-.437,x+.437,3.49,4.32,.052,mix(outer,.71+((k+j*5)%7)*.041),'brick');
        }
        for(const y of [1.08,5.14]){
          if(y<2&&j===3)continue;
          for(const ix of [-1,1])bar([u+ix*.486,y,.166],[u+ix*.486,y+1.83,.166],.038,.043,zinc);
        }
      }
    });
  }
  if((id==='depot-brick-end'||id==='depot-raised-parapet')&&
      (s==='q+'||s==='s+')){
    if(id==='depot-brick-end'){
      for(const y of [4.58,7.995,8.69]){
        box(-.04,L+.061,y,y+.13,.034,.248,outer,oat,'brick');
      }
      for(const x of [.33,L-.32])box(x-.16,x+.16,.35,9.06,.04,.194,outer,outer,'brick');
      if(s==='s+')hall.detail(p(1,2),b=>spout(b,p,L-.4,9.6,iron,.54));
    }else bar([-.14,H,.118],[L+.14,H,.118],.31,.144,iron);
  }
  if(id==='depot-stair-base'&&s==='s+'){
    // Enclosed top landing of the existing external return stair.
    box(1.68,4.25,8.055,9.21,2.094,2.18,slate,steel,'sheet');
    box(1.68,1.77,8.055,9.21,.41,2.13,slate,steel,'sheet');
    for(const x of [1.81,4.07])bar([x,6.91,.38],[x,8.12,2.02],.098,.107,iron);
    hall.detail(p(3,5),b=>{
      const {bar}=on(b,p);
      for(const h of [2.37,4.73,7.21])bar([.09,h,.172],[L,h,.172],.116,.071,apron);
      lamp(b,p,4.02,9.47,1.29);
      spout(b,p,L-.49,H,steel,.36);
    });
  }
  if(id==='depot-plaster'&&s==='q+'){
    bar([0,H,.044],[L,H,.044],.42,.145,iron);
    hall.detail(p(L/2,4),b=>{
      for(const x of [.23,L-.35,L*.515])spout(b,p,x,H,steel,.38);
    });
  }
  if(id==='depot-north' && s==='s+'&&L>20){
    // The spur curves past this wall. The actual rail fan enters the west end.
    const canopy=5.21;
    for(const y of [.43,6.32,9.83])bar([0,y,.27],[L,y,.27],.21,.126,y<1?slate:oat);
    for(const x of [2.26,8.92,15.57]){
      face(x-2.1,x+2.1,1.42,4.22,.112,outer,'brick');
      panes(x-1.8,x+1.8,1.64,3.99,.154,6,4,iron);
    }
    box(.23,18.09,canopy-.093,canopy+.06,.1,2.14,iron,lead);
    for(const x of [.61,5.81,11.72,17.75]){
      bar([x,canopy-1.29,.178],[x,canopy-.14,2.09],.146,.146,rust);
      bar([x,canopy-.153,.21],[x,canopy-.15,2.18],.175,.184,iron);
    }
    for(const y of [5.56,5.84])tube([[.4,y,.57],[16.66,y,.57],[18.12,y,.59]],.083,lead,7);
    hall.detail(p(7,1),b=>{
      for(const x of [.24,17.74])spout(b,p,x,H,zinc,.49);
      for(const x of [3,9.66,15.48])lamp(b,p,x,4.97,.46);
      const {bar,box}=on(b,p);
      box(12.1,16.2,4.37,4.64,.24,.58,green);
      for(let i=0;i<=22;i++)bar([.26+i*.8,5.28,.25],[.26+i*.8,5.28,2.09],.038,.047,steel);
    });
  }
  if(id==='depot-north' && s==='s-'){
    // Four service stalls, and a fifth in the lower connecting bay.
    bar([.25,9.91,.23],[L-.19,9.91,.23],.49,.25,lead);
    tube([[.23,6.32,.51],[L-.59,6.32,.51]],.107,iron);
    for(const door of edge.gates){
      const x=door.at*L;
      panes(x-2.28,x+2.28,6.66,8.84,.162,7,3,iron,col('#4d5b5e'));
      box(x-2.4,x+2.4,8.87,9.023,.075,.31,oat);
    }
    for(const x of [.4,7.25,13.63,22.38,34.06]){
      box(x-.227,x+.227,5.54,9.94,.084,.34,outer,oat,'brick');
      bar([x,5.87,.257],[x,6.16,.613],.082,.129,slate);
    }
    hall.detail(p(12,4),b=>{
      for(const x of [7.39,22.58,34.04])spout(b,p,x,9.9,iron,.385);
    });
  }
  if(id==='depot-north'||id==='depot-link'||id==='depot-northeast')
    doorFitments(batch,hall,edge,'green');
}


function serviceStall(batch,hall,p,door,x,half,y){
  const {bar,box}=on(batch,p), A=p(x,0,0),B=p(x+1,0,0),v=door.trackEnd;
  const du=(B[0]-A[0])*(v[0]-A[0])+(B[2]-A[2])*(v[1]-A[2]);
  const tail=Math.sqrt((v[0]-A[0])**2+(v[1]-A[2])**2-du*du);
  const dz=groundLevel(hall.ground,p,x+du,-tail), top=y+door.height;
  const shift=s=>x+du*(1+Math.min(1,(s-tail)*.137));
  for(const side of [-1,1]){
    const q=side*.76;
    for(const [a,b] of [[tail-.033,11.0],[11,15.55]]){
      bar([shift(a)+q,dz+.177,-a],[shift(b)+q,dz+.177,-b],.157,.152,iron);
      bar([shift(a)+q,dz+.264,-a],[shift(b)+q,dz+.264,-b],.092,.072,lead);
    }
  }
  box(x-half,x+half,dz-.12,dz+.115,-15.59,-tail,dark);
  box(x+du*2-.56,x+du*2+.56,dz+.11,dz+.128,-14.93,-tail-.61,soot);
  hall.detail(A,b=>{
    const {bar,box}=on(b,p);
    for(const side of [-1,1]){
      const u=x+side*(half-.18);
      for(const h of [1.1,top-y-.89])bar([u,y+h,-1.21],[u,y+h,-15.4],.17,.13,steel);
      for(let i=0;i<4;i++){
        const d=-2.65-3.75*i;
        bar([u,y+.01,d],[u,top-.14,d],.21,.18,slate);
        bar([u,y+1.03,d],[u,y+1.44,d],.23,.206,yellow);
        box(u-.12,u+.12,top-.67,top-.53,d-1.12,d+.57,apron);
      }
    }
    for(let i=0;i<3;i++){
      const d=-3.76-5.08*i;
      bar([x-half,top-.12,d],[x+half,top-.12,d],.25,.32,lead);
      bar([x-.77,top-.33,d],[x+.77,top-.33,d],.18,.108,chalk);
    }
    const u=x+half-.62;
    box(u-.37,u+.37,dz+.12,dz+1.38,-14.6,-13.1,green,lead,'sheet');
  });
}


// The colour of a chimney follows the measured bands over the taper.
// Map the courses along the circumference with an unbroken vertical datum.
export function stackSkin(batch,detail,c,g,radius){
  const n=18, step=Math.PI*2/n, isBrick=c.material==='brick', h=c.height;
  const angle=c.x*.22;
  const r=radius(h);
  const at=(y,k,v=0)=>[c.x+(radius(y)+v)*Math.cos(k),g+y,c.z+(radius(y)+v)*Math.sin(k)];
  if(isBrick && h>=28){
    const cap=col('#483833');
    // A real rim rather than an open annulus between the flue and the disk.
    for(let i=0;i<n;i++){
      const a=i*step,b=a+step;
      batch.quad(at(h,a,.18),at(h,b,.18),at(h,b,-.26*r),at(h,a,-.26*r),cap);
      batch.quad(at(h,a,-.26*r),at(h,b,-.26*r),at(h-.53,b,-.29*r),at(h-.53,a,-.29*r),soot);
    }
    const railPoint=(side,y,d=.19)=>{
      const a=at(y,angle,d);
      return [a[0]-.244*Math.sin(angle)*side,a[1],a[2]+.244*Math.cos(angle)*side];
    };
    for(const f of [-1,1])beam(batch,railPoint(f,2.6),railPoint(f,h+.29),.062,.056,iron);
    if(detail)detail.add(at(2.8,angle),near=>{
      for(let y=2.8;y<=h+.27;y+=.34)beam(near,railPoint(-1,y),railPoint(1,y),.038,.042,steel);
      for(let y=3.4;y<h-.3;y+=2.45){
        for(const f of [-1,1])beam(near,railPoint(f,y,-.057),railPoint(f,y),.052,.061,iron);
      }
      for(const k of [-1,1]){
        const a=angle+Math.PI*.5*k;
        beam(near,at(h-.4,a,.2),at(h+1.14,a,.2),.045,.048,iron);
      }
    });
  }
  return (a,b,paint)=>{
    const mid=radius(h/2);
    if(!isBrick)return shell(batch,c.x,c.z,a+g,b+g,radius(a),radius(b),paint,n);
    for(let i=0;i<n;i++){
      const u=i*step,v=u+step;
      const grime=.93+Math.sin(i*7+c.z*.37)*.064;
      batch.quad(at(a,u),at(a,v),at(b,v),at(b,u),mix(paint,grime),cladding('brick',u*mid,v*mid,a,b));
    }
  };
}


// Paired green water tanks behind the track fan. Their dimensions follow
// the existing survey. Hatches, maintenance access and connections follow
// the autumn river view. Hidden runs under the apron are omitted.
export function tankApron(batch,near,at,tank,lo,hi,paint,band) {
  const {center:[x,z],radius:r}=tank, west=x<60;
  const p=(a,h,t=0)=>[x+(r+t)*Math.cos(a),h,z+(r+t)*Math.sin(a)];
  const n=24,s=2*Math.PI/n, floor=at(x,z);
  for(let i=0;i<n;i++){
    const a=i*s,b=(i+1)*s;
    for(let j=0;j<4;j++){
      const y=lerp(lo,hi,j/4),t=lerp(lo,hi,(j+1)/4);
      const k=.94+.053*Math.sin(i*1.5+j)*.56+.022*j;
      batch.quad(p(a,y),p(b,y),p(b,t),p(a,t),mix(paint,k),
        cladding('plaster',a*r,b*r,y-lo,t-lo));
      if(j===3||j===1)continue;
      beam(near,p(a,y,.008),p(b,y,.008),.021,.034,band);
    }
    if(i%4===0){
      beam(near,p(a,hi-1.06,-.03),p(a,hi-.19,.39),.091,.084,band);
      beam(near,p(a,lo-.95,-.85),p(a,lo+.04,.06),.152,.184,steel);
    }
    beam(batch,p(a,lo-.13,-.09),p(b,lo-.13,-.09),.172,.23,iron);
  }
  const k=west?.84:1.97;
  for(const angle of [k-.043,k+.046]){
    const R=(a,y,d)=>p(a,y,d);
    const path=[R(angle,hi+.44,-.95),R(angle,hi+.62,.27),R(angle,hi+.08,.73),
      R(angle,lo+2.73,.73),R(angle,lo+1.37,.73),R(angle,lo+.54,1.97),
      R(angle,lo-.28,2.12),R(angle,floor+.1,2.12)];
    pipe(batch,path,.163,angle>k?band:paint,10,true);
    for(const y of [lo+1.78,lo+4.74,lo+6.82])pipe(near,[R(angle,y,.727),R(angle,y+.12,.727)],.209,band,10,true);
  }
  for(const y of [lo+2.48,lo+6.15])beam(batch,p(k,y,-.18),p(k,y,.82),.075,.137,steel);
  const side=west?2.51:-.65;
  const turn=(t,y)=>p(side+t/r,y,.59);
  for(const t of [-.32,.32])beam(batch,turn(t,floor+.47),turn(t,hi+1.05),.067,.078,iron);
  for(let y=floor+.55;y<=hi+.85;y+=.334)beam(near,turn(-.31,y),turn(.31,y),.051,.053,steel);
  for(let y=lo+.6;y<hi;y+=2.17)beam(near,p(side,y,-.08),turn(0,y),.068,.076,steel);
  const a=p(side,hi,-.99);
  shell(batch,a[0],a[2],hi,hi+.29,.61,.61,band,12);
  shell(batch,a[0],a[2],hi+.25,hi+.36,.68,.68,iron,12);
  disc(batch,a[0],a[2],hi+.36,.68,lead,12);
}


// Transverse arm of the mill. The north end has a strip of glazing under
// the eaves. The particular parked position of the crane is illustrative.
export function millCrane(batch,details,q,step,length){
  const u=step*2.56,span=22.95;
  const cross=(x,h,z)=>q(u+z,x/span,h);
  const side=(x,h,z)=>q(x,1+z/span,h);
  const c=col('#6f6652'), deck=col('#596357'), patina=col('#654c3d');
  const {box,bar}=on(batch,cross);
  for(const x of [1.26,span-1.26]){
    box(x-.41,x+.41,12.16,12.63,-2.14,2.14,iron,oxide);
    for(const z of [-1.64,1.64])box(x-.21,x+.21,12.046,12.34,z-.3,z+.3,soot);
  }
  for(const z of [-1.24,1.24]){
    box(.87,span-.87,12.34,13.14,z-.26,z+.26,deck,c,'sheet');
    for(const y of [12.305,13.12])box(.87,span-.87,y,y+.074,z-.32,z+.32,dark,steel);
    bar([1.15,13.23,z],[span-1.15,13.23,z],.107,.105,steel);
  }
  // Trolley and winding drums sit below the bottom chord of the truss.
  const T=span*.747;
  box(T-1.35,T+1.35,13.27,13.48,-1.61,1.61,patina,iron);
  box(T+.79,T+1.19,13.48,13.87,-1.34,1.32,c,deck);
  box(2.04,4.15,9.86,12.32,-2,-.25,deck,c,'sheet');
  box(1.94,4.26,9.71,9.89,-2.14,-.18,oxide,steel);
  const end=on(batch,side);
  end.box(.04,10.64,10.46,15.97,-.73,1.44,steel,zinc,'sheet');
  end.box(-.08,10.79,10.29,10.52,-1.13,2.15,iron,steel);
  end.panes(.45,10.1,11.51,12.86,1.465,16,2,steel,col('#454e4c'));
  end.box(-.26,10.96,15.94,16.15,-.95,1.73,iron,zinc);
  for (let i=0;i<=2;i++){
    const a=i*step;
    end.bar([a,8.4,-.44],[a,10.34,2.06],.204,.21,iron);
    end.bar([a,10.34,-.46],[a,10.34,2.14],.195,.237,iron);
  }
  // The two service pipes from the mill enter the bay at column ten.
  const track=(x,h,d)=>q(x,-d/span,h);
  const inlet=on(batch,track);
  inlet.box(54.79,56.17,6.76,7.87,-.7,.23,slate);
  for (const i of [0,1]){
    const x=i?55.74:55.23,r=i?.154:.23;
    inlet.tube([[x,7.35,0],[x,7.35,-.75],[x,7.26,-1.04],[x,7.06,-1.15],[x,1.1,-1.15],[x,.04,-1.15],[x,-1.19,-1.15]],r,i?steel:rust);
    for(const y of [1.42,4.9,6.22])inlet.tube([[x,y,-1.15],[x,y+.14,-1.15]],r+.044,dark);
  }
  inlet.box(54.92,56.14,-1.37,.82,-1.67,-.7,slate,zinc,'concrete');
  details.add(cross(T,10,0),b=>{
    const {panes,bar,tube,box,rail}=on(b,cross);
    panes(2.19,3.98,10.61,11.96,-2.016,3,1,lead,col('#60706c'));
    for(const x of [2.015,4.17]){
      const z=(d,h,q)=>cross(x+q,h,d);
      on(b,z).panes(-1.85,-.44,10.63,11.94,.005,2,1,lead);
    }
    for(const z of [-1.24,1.24]){
      const sign=Math.sign(z);
      for(let i=0;i<16;i++){
        const x=1.42+i*1.33;
        bar([x,12.36,z+.272*sign],[x,13.134,z+.272*sign],.072,.081,c);
      }
      for(const x of [T-.93,T+.91])box(x-.15,x+.15,13.21,13.38,z-.11,z+.11,soot);
    }
    box(1.6,span-1.6,12.44,12.56,1.52,2.2,slate,steel);
    rail(1.63,span-1.63,12.56,2.16,c);
    for(const z of [-.49,.49]){
      tube([[T-1.1,13.73,z],[T+.79,13.73,z]],.225,slate,10);
      for(const dx of [-1.01,.71])tube([[T+dx-.04,13.73,z],[T+dx+.04,13.73,z]],.289,iron,10);
      for(const k of [-1,1])bar([T+k*.62,13.56,z],[T+k*.21,5.49,z*.47],.034,.034,soot);
    }
    box(T-.39,T+.39,5.15,5.78,-.27,.27,iron,rust);
    for(const z of [-.286,.286])box(T-.25,T+.25,5.08,5.78,z-.035,z+.035,c,yellow);
    tube([[T,5.12,0],[T,4.85,0],[T-.18,4.64,0],[T-.11,4.38,0],[T+.16,4.37,0],[T+.29,4.62,0]],.089,dark);
  });
  details.add(side(0,11,0),b=>{
    const v=on(b,side);
    v.rail(.03,10.64,10.51,2.11,iron);
    for(let i=0;i<6;i++){
      const x=.12+i*1.98;
      v.bar([x,10.53,1.48],[x,15.93,1.48],.092,.083,patina);
    }
    for(const x of [0,10.65])v.bar([x,11.49,1.49],[x,11.49,2.11],.065,.072,iron);
    v.ladder(10.3,10.56,16,1.87,dark);
    for (const x of [step,step*7,step*13,step*19,step*25]){
      for(const z of [-.64,-21.82]){
        v.bar([x,10.7,z],[x,10.19,z-.3],.068,.062,iron);
        v.box(x-.23,x+.23,10.06,10.25,z-.5,z-.1,iron,steel);
        v.box(x-.2,x+.2,10.015,10.063,z-.49,z-.11,chalk);
      }
    }
  });
}


function castingOffice(batch,hall,edge){
  const p=front(hall,edge),L=edge.length,h=hall.eave-hall.datum;
  const {box,face,bar}=on(batch,p);
  if(edge.side==='q-'&&L>60){
    bar([.06,h-.06,.18],[L-.05,h-.06,.18],.25,.22,lead);
    // Horizontal duct above the window heads of the lower band.
    hall.detail(p(L*.5,0),b=>{
      const {tube,bar}=on(b,p);
      tube([[.02,7.86,.03],[.27,7.86,.39],[L-.38,7.86,.39],[L-.04,7.86,.07]],.112,oxide);
      for(let x=L/2-7.5*6.55;x<L;x+=6.55){
        bar([x,7.82,.53],[x,7.51,.04],.076,.08,steel);
        if(x>2&&x<L-2&&x<L*.82&&Math.round(x)%4<2)spout(b,p,x,h-.12,lead,.274,.47);
      }
    });
    return;
  }
  if(!['q-','q+'].includes(edge.side)||L>22)return;
  const sand=col('#beaa91');
  box(-.03,L+.03,10.96,11.18,0,.21,sand,lead,'plaster');
  bar([-.03,h-.08,.194],[L+.02,h-.08,.194],.22,.192,steel);
  // Five bays. The two metal frames on the wall carry condenser boxes.
  const d=hall.windowBase-hall.datum;
  hall.detail(p(4,9.1),b=>{
    const {rail,bar,box,face}=on(b,p);
    rail(.18,L-.18,h+.03,.01,steel,2.06);
    for(const x of [.47,L-.45])spout(b,p,x,h-.07,steel,.35,.29);
    for(let i=0;i<5;i++){
      const x=L/2+3.45*(i-2);
      for(const y of [1.32,4.81,8.38]){
        const h=y===8.38?1.75:1.6;
        for(const u of [x-.86,x+.86])bar([u,y+d-.07,.146],[u,y+d+h+.12,.146],.137,.156,chalk);
        bar([x-.95,y+d+h+.07,.15],[x+.95,y+d+h+.07,.15],.147,.154,chalk);
        bar([x-1.03,y+d-.104,.21],[x+1.03,y+d-.104,.21],.278,.112,zinc);
      }
      if(edge.side==='q-'&&[0,2,3].includes(i)){
        const y=i===3?5.07:8.48,u=x+(i===3?1.31:-1.31);
        box(u-.36,u+.36,y,y+.53,.066,.42,zinc,chalk);
        for(let j=0;j<5;j++)face(u-.26,u+.13,y+.087+j*.08,y+.13+j*.08,.435,dark);
        bar([u+.18,y+.05,.42],[u+.18,y+.47,.42],.066,.07,apron);
        bar([u-.38,y-.08,.32],[u+.38,y-.08,.32],.31,.07,iron);
      }
    }
  });
}

// River elevation, transfer passage and the wall facing the rail loop.
// Keep the unbroken runs of window between downpipes. Only exposed faces.
function springWall(batch,hall,edge){
  const id=hall.spec.id, L=edge.length,s=edge.side,H=hall.eave-hall.datum;
  if(edge.gates.length)doorFitments(batch,hall,edge,'green');
  const p=front(hall,edge), {box,bar,tube,face}=on(batch,p);
  const a=id==='230485730-south-awning'&&s==='q-'&&L>200;
  const n=id==='230485730-north-bay'&&s==='q-'&&L>150;
  const end=(id==='230485730-north-bay'||id==='230485730-west-bay')&&s==='s-'&&L>30;
  const store=id==='car-blank-ad'&&s==='q+'&&L>29;
  const brick=id==='car-blank-ad'&&s==='s+';
  if(id==='230485730-middle-bays'&&s==='q+'&&L>200){
    // The lower awning meets this wall at the bottom of the glazing.
    bar([.22,H-.1,.25],[L-.22,H-.1,.25],.382,.193,iron);
    const d=hall.windowBase-hall.datum;
    for(const x of [38,89,152,229]){
      box(x-.18,x+.18,10.35,H,-.04,.36,steel);
      box(x-1.18,x+1.18,d+12.99,H-.24,0,.64,slate,lead,'sheet');
      for(let y=d+13.17;y<H-.4;y+=.28)face(x-1.03,x+1.03,y,y+.12,.668,dark);
    }
    return;
  }
  if(!(a||n||store||brick||end))return;
  const lip=col('#776356'), smoke=col('#5c4d46'),leadWhite=col('#aca392');
  const awning=a||n;
  const clear=(u,extra)=>edge.gates.every(g=>Math.abs(u-g.at*L)>g.width/2+extra);
  const crossing=u=>n&&Math.abs(L-u-61.4)<5.65||store&&L<50&&u>21;
  const level=hall.windowBase-hall.datum;
  bar([0,H-.14,.182],[L,H-.14,.182],.341,.226,awning?iron:smoke);
  const N=Math.max(1,Math.round(L/(awning?6.2:7.6))),pitch=L/N;
  for(let i=0;i<=N;i++){
    const u=.32+(L-.64)*i/N;
    if(!clear(u,.67)||crossing(u))continue;
    const y=groundLevel(hall.ground,p,u)+.18;
    if(awning){
      const top=n?9.18:4.98;
      box(u-.113,u+.113,y,level+top,0,.194,lip);
      box(u-.19,u+.19,y,y+1.05,0,.29,apron,zinc,'concrete');
      box(u-.13,u+.13,level+(n?12.06:7.02),H-.2,0,.202,smoke);
      if(n&&i%3===1){
        face(u+.38,u+pitch-.55,level+.77,level+3.44,.113,lip,'brick');
        for(let j=0;j<2;j++){
          const x=u+1.04+j*2.21;
          box(x,x+1.77,level+1.41,level+2.88,.115,.25,lead);
          face(x+.14,x+1.63,level+1.49,level+2.79,.27,dark);
          for(let t=1.58;t<2.78;t+=.23)face(x+.17,x+1.6,level+t,level+t+.09,.29,leadWhite);
        }
      }
    }
    if(!awning&&(i===0||i===N||end))box(u-.17,u+.17,y,H-.2,.031,.31,oxide,lead,'brick');
  }
  if(awning){
    // Wall brackets carry a continuous air line and its smaller return.
    const y=level+(a?7.74:8.41),d=.76;
    for(const side of [0,1]){
      const h=y+side*.36;
      // The bridge abuts this wall at u about 95. Stop on both sides of the
      // landing. Lines outside of it return through sleeves into the hall.
      for(const [l,r] of (n?[[1,L-67.4],[L-55,L-1.15]]:[[1,L-1.15]]))
        tube([[l,h,.02],[l,h,d-.22],[l+.3,h,d],[r-.35,h,d],[r,h,d-.2],[r,h,.04]],side?.077:.135,side?lead:oxide);
    }
    for(let x=1.86;x<L-1;x+=5.87){
      if(crossing(x))continue;
      bar([x,y-.19,.008],[x,y-.19,1.01],.127,.106,steel);
      bar([x,y-.89,.036],[x,y-.24,.801],.082,.089,iron);
      bar([x,y-.16,.924],[x,y+.56,.924],.055,.057,iron);
    }
    const q=n?8.01:7.1;
    for (let x=1.6;x<L-5;x+=7.32){
      if(crossing(x)||!clear(x,2)||!clear(x+3.5,2))continue;
      box(x,x+3.22,level+q-.11,level+q,.037,.41,lead,steel);
    }
  }
  hall.detail(p(L*.5,6),b=>{
    const {bar,tube,ladder,box}=on(b,p);
    const k=awning?4:3;
    for(let i=0;i<=N;i+=k){
      const x=.385+(L-.76)*i/N;
      if(!clear(x,.93)||crossing(x))continue;
      const foot=groundLevel(hall.ground,p,x)+.42;
      spout(b,p,x,H-.14,i%3?lead:lip,awning?.37:.442,foot);
      if(i<N-1&&clear(x+1.23,2)&&!crossing(x+1.2))lamp(b,p,x+1.22,awning?level+(a?7.38:6.29):7.37,.2,smoke);
    }
    if (a||n){
      for(const x of (a?[21.2,110.45,199.78]:[9.9,75.4,115.4])){
        if(!clear(x,1.54)||crossing(x))continue;
        const y=groundLevel(hall.ground,p,x)+.14;
        tube([[x,level+(a?7.74:8.41),.76],[x,level+(a?7.74:8.41)-.57,.76],[x,y+1.65,.76],[x,y+1.28,.76],[x,y+.99,.53],[x,y+.99,.072]],.078,oxide);
        box(x-.34,x+.34,y+.43,y+1.53,.14,.52,green,zinc);
        for(let t=y+1.7;t<6.5;t+=1.8)bar([x,t,.11],[x,t,.8],.057,.063,lead);
      }
    }
    if(end||store&&L>70){
      // Follow the piers between window axes, including the uneven end bay.
      const x=end?L/2+(id==='230485730-west-bay'?6.4:0):L/2-5*7.65;
      ladder(x,1.94,H+.14,.62,lead);
    }
  });
}


// East of the ore yard. Distinctive views from the factory office, spring
// and winter 2014. The old pink hall has two rows of round roof ventilators.
function steamWorks(batch,hall,edge,id){
  const p=front(hall,edge),H=hall.eave-hall.datum, L=edge.length, s=edge.side;
  const {face,bar,box,tube,panes}=on(batch,p);
  const buff=col('#c3aa88'), rose=col('#be8b78'), flue=col('#5d463c'), sand=col('#b6a997');
  const ground=(x,d=.14)=>groundLevel(hall.ground,p,x,d);
  const vent=(x,d,h,scale=1,drum=flue)=>{
    const [a,y,z]=p(x,h,d),r=scale;
    const ring=(l,u,r0,r1,c)=>shell(batch,a,z,y+l*r,y+u*r,r0*r,r1*r,c,14);
    ring(-.24,.32,.71,.71,slate);
    ring(.3,.93,.484,.484,drum);
    ring(.86,1.18,.484,.93,iron);
    ring(1.17,1.99,.93,.93,drum);
    ring(1.99,2.06,.969,.969,iron);
    ring(2.06,2.22,.94,.23,lead);
    disc(batch,a,z,y+2.22*r,.23*r,steel,12);
    for(const b of [.41,.76,1.28,1.91])ring(b,b+.041,b>1?.96:.501,b>1?.96:.501,steel);
  };
  const ridge=(color=dark)=>{
    box(0,L,H-.4,H-.13,-.01,.234,color,lead);
    bar([-.03,H+.01,.254],[L+.03,H+.01,.254],.302,.123,lead);
  };
  if(id==='bf1_blower_house'){
    if(s==='s-')return;
    ridge(flue);
    const n=s==='q-'?8:s==='q+'?6:3;
    for(let j=0;j<=n;j++){
      const x=lerp(.18,L-.18,j/n);
      box(x-.174,x+.174,ground(x),H-.24,.01,.22,rose,apron,'plaster');
      box(x-.31,x+.31,H-.79,H-.47,.07,.251,rose);
    }
    if(s==='q-'){
      for(const d of [-3.47,-11.19])for(let j=0;j<3;j++)vent(12.59+6.25*j,d,H,.93,oxide);
      for(const x of [4.3,12.61,25.1,33.25]){
        const y=x>14?6.95:1.13;
        nearSpout(hall,p,x,H-.15,flue,.389,y);
      }
      for(let i=0;i<8;i++){
        const x=L*.5+(i-3.5)*4.19;
        face(x-1.43,x+1.43,7.99,8.13,.167,oxide);
        box(x-1.21,x+1.21,11.32,11.48,.027,.194,rose);
        box(x-1.35,x+1.35,13.78,13.92,.057,.166,rose);
      }
    }
    if(s==='q+')doorFitments(batch,hall,edge);
    hall.detail(p(2,H),b=>{
      const {rail,bar}=on(b,p);
      rail(.3,L-.3,H+.1,-.31,lead,2.63);
      for(const x of [2.35,L-1.55])bar([x,H-.4,-.29],[x,H+.37,-.29],.138,.132,iron);
    });
    return;
  }
  if(id.startsWith('bf1_blower_house:')){
    if(s==='q+')doorFitments(batch,hall,edge);
    if(s!=='q-')ridge(oxide);
    return;
  }
  if(id==='230581246'){
    ridge(oxide);
    if(s==='s+'&&L>17){
      const green=col('#386758');
      for(const x of [9.66,12.28,14.9,17.52]){
        box(x-.81,x+.81,1.68,5.97,.04,.142,flue);
        panes(x-.68,x+.68,1.83,5.82,.153,2,5,green,col('#426963'));
        bar([x-.91,1.64,.15],[x+.91,1.64,.15],.25,.156,buff);
      }
      // Switch box and the entrance under the smaller roof.
      vent(6,-4.66,H,.8);
      box(1.58,5.56,.06,4.14,.03,1.61,oxide,lead,'brick');
      box(1.33,5.81,4.14,4.39,.017,1.91,slate);
      face(2.33,4.72,.12,3.05,1.628,col('#63392d'),'sheet');
      bar([3.57,.2,1.67],[3.57,3.04,1.67],.096,.093,iron);
      nearSpout(hall,p,6.33,H-.14,steel,.32);
      hall.detail(p(6,H),b=>{lamp(b,p,4.8,3.6,1.63);on(b,p).ladder(7.48,1.98,H+.22,.51);});
    }
    return;
  }
  if(id==='pvs-west'&&s==='s-'){
    // Shared boiler wall. The two steel stacks are on separate foundations.
    for(const [x,z] of [[5,-398],[16,-404]]){
      const [a,,b]=p(0,0),[A,,B]=p(1,0);
      const u=(A-a)*(x-a)+(B-b)*(z-b), d=Math.hypot(x-p(u,0)[0],z-p(u,0)[2]);
      const y=hall.ground(x,z);
      shell(batch,x,z,y-.18,y+.57,2.08,2.08,steel,18);
      shell(batch,x,z,y+.57,y+1.28,1.75,1.61,flue,18);
      for(const k of [1.35,4.3,8.2,11.6,14.25,17.52,23.36,27.16]){
        const r=1.5-.2*k/55;
        shell(batch,x,z,y+k-.06,y+k+.081,r+.076,r+.076,iron,18);
      }
      box(u-1.43,u+1.43,2.13,5.12,.01,.58,flue,lead,'brick');
      tube([[u,3.68,.09],[u,3.68,d-.97]],1.02,flue,16);
      for(const v of [.68,d-1.81])tube([[u,3.68,v],[u,3.68,v+.135]],1.118,steel,16);
      hall.detail(p(u,3,d),near=>{
        const {bar}=on(near,p);
        for(const s of [-.257,.257])bar([u+s,1.6,d+1.67],[u+s,55.4,d+1.466],.067,.066,iron);
        for(let j=1.75;j<55.34;j+=.353){
          const t=d+1.675-.0037*j;
          bar([u-.27,j,t],[u+.27,j,t],.038,.044,iron);
        }
      });
    }
    for(const y of [7.26,11.41,15.25])for(const x of [3.5,8.53,13.56])panes(x-1.27,x+1.27,y,y+1.84,.14,4,3,steel);
    ridge();
    return;
  }
  if(id==='pvs-long'||id==='pvs-north'){
    if(id==='pvs-long'&&s==='q-'){
      for(let j=0;j<4;j++)vent(4.89+5.56*j,-7.31,H,1.16,j===2?steel:flue);
      // A low raised roof and the upper vent casing at the east end.
      box(22.71,47.59,H-.19,H+.56,-16.48,-1.29,flue,iron,'brick');
      box(28.12,46.57,H+.56,H+2.43,-11,-3.88,oxide,lead,'brick');
      box(27.76,46.95,H+2.43,H+2.62,-11.29,-3.58,iron,flue);
      face(29.1,45.69,H+1.14,H+2.23,-3.85,dark);
      for(let i=0;i<4;i++)face(29.19,45.61,H+1.25+i*.25,H+1.35+i*.25,-3.834,lead);
      for(const x of [20.16,27.04]){
        const [X,Y,Z]=p(x,H,-1.54);
        shell(batch,X,Z,Y-.01,Y+7.35,.51,.51,x<25?oxide:steel,12);
        shell(batch,X,Z,Y+7.08,Y+7.32,.59,.59,iron,12);
        disc(batch,X,Z,Y+7.29,.49,soot,12);
        for (const h of [1.03,3.11,4.84,6.46])shell(batch,X,Z,Y+h,Y+h+.095,.574,.574,slate,12);
      }
    }
    if(!hall.spec.facades?.[s]||L<16)return;
    ridge();
    // Corrugated top band, exposed window piers and blind plinth.
    face(.016,L-.016,12.48,H-.42,.158,slate,'sheet');
    bar([0,12.56,.26],[L,12.56,.26],.246,.17,flue);
    const bays=Math.floor((L-2.69)/5.41)+1, c=L/2-bays*5.41/2;
    for(let i=0;i<=bays;i++){
      const x=Math.max(.23,Math.min(L-.23,c+i*5.41));
      box(x-.211,x+.211,ground(x),12.5,.023,.275,oxide,lead,'brick');
      if(i%3===0)nearSpout(hall,p,x,H-.15,flue,.42,.37);
    }
    hall.detail(p(L*.5,9),b=>{
      const {rail,bar,box,face}=on(b,p);
      rail(.39,L-.39,H+.05,-.19,iron,1.78);
      for(let x=.39;x<L;x+=1.84)bar([x,12.64,.173],[x,H-.4,.173],.062,.076,lead);
      for(let i=0;i<bays;i++){
        const x=c+(i+.5)*5.41;
        box(x-1.35,x+1.35,8.89,9.06,.011,.178,flue);
        box(x-1.43,x+1.43,12.1,12.23,.05,.183,flue);
        if(i%3===1)lamp(b,p,x,3.92,.16);
        if(i%2===0) {
          face(x-1.02,x+1.02,.9,2.35,.11,dark);
          for(let y=1;y<2.35;y+=.23)face(x-.96,x+.96,y,y+.117,.141,slate);
        }
      }
    });
    return;
  }
  if(id==='pvs-west'&&s==='q-'||id==='pvs-return'&&s==='s-'||id==='pvs-red-hip'&&s==='s-'||id==='230581150'&&s==='s+')return;
  if(L>8){
    doorFitments(batch,hall,edge);
    bar([.12,H-.097,.14],[L-.17,H-.097,.14],.174,.15,flue);
    for(const x of [.3,L-.31])nearSpout(hall,p,x,H-.11,steel,.371,.33);
    if(id==='pvs-return'||id==='pvs-west'||id==='230581150'){
      const c=id==='230581150'?col('#8d7159'):buff;
      for(const y of [2.4,H-.62])box(.05,L-.05,y-.14,y+.06,.015,.14,c,apron);
    }
    if(id==='pvs-red-hip'){
      box(.01,L-.01,H-.56,H-.22,.02,.28,buff,iron,'brick');
      for(let x=.24;x<L-.18;x+=.56)box(x-.066,x+.066,H-.76,H-.55,.109,.241,buff);
    }
  }
}


// Duplex. Keep the place and width of each rail door, including the offset
// between the two projecting faces. The lettering is intact on the 2010 view.
function duplexFront(batch,hall,edge,id){
  const s=edge.side,L=edge.length,H=hall.eave-hall.datum;
  const p=front(hall,edge), {box,face,bar,tube,panes}=on(batch,p);
  const sootRed=col('#552f2c'), dull=col('#6f594b'), coal=col('#292426');
  const g=(x,d=.14)=>groundLevel(hall.ground,p,x,d);
  if(id==='Z4-01' || id==='duplex-west-volume'||id==='Z4-03') westEnds(batch,hall,edge,id);
  if(id==='Z4-02'&&s==='s+'){
    const mid=L*.696,left=mid-11.38,right=mid+11.38;
    const sign=col('#272324'),apricot=col('#d3b888');
    // Separate steel backboard well beyond a single character's height.
    face(left,right,11.05,14.94,.175,sign,'sheet');
    for(const y of [10.96,14.97])bar([left,y,.202],[right,y,.202],.116,.116,iron);
    for(const x of [left,right])bar([x,11,.189],[x,14.96,.189],.079,.119,dark);
    for(let i=0;i<=9;i++){
      const x=left+(right-left)*i/9;
      for(const y of [11.28,14.66])box(x-.04,x+.04,y-.044,y+.042,.191,.25,steel);
    }
    // The dark shutter below the lettering isn't a row of bright panes.
    face(22.11,34.39,5.86,8.87,.158,dark,'sheet');
    for(let x=22.19;x<34.4;x+=2.03)bar([x,5.91,.178],[x,8.92,.178],.074,.083,iron);
    for(const y of [5.88,8.88])bar([22.02,y,.16],[34.49,y,.16],.098,.083,iron);
    for(const x of [17.45,40.82]){
      box(x-.14,x+.14,g(x),H-.11,0,.312,slate);
      nearSpout(hall,p,x-.275,H,dull,.421,.41);
    }
    const u=L*edge.gates[0].at,h=g(u);
    face(u+.73,u+1.93,h+.07,h+2.38,.126,soot);
    face(u+.81,u+1.88,h+.11,h+2.29,.139,sootRed,'sheet');
    bar([u+.9,h+1.22,.199],[u+1.15,h+1.22,.199],.067,.033,steel);
    for(const q of [-2.89,2.89])for(let i=0;i<3;i++)tube([[u+q,1+i*1.78,.454],[u+q,1.21+i*1.78,.454]],.068,lead,6);
    const peak=L*.645;
    for(const [l,r,y,t] of [[0,peak,H,H+2.32],[peak,L,H+2.32,H]]){
      bar([l,y,.16],[r,t,.16],.315,.16,iron);
    }
    hall.detail(p(24,H),b=>{
      const {bar}=on(b,p);
      for(const x of [20.54,28.92,37.27]){
        bar([x,10.83,.07],[x,10.51,.97],.064,.074,steel);
        bar([x,10.54,.82],[x,10.74,1.16],.31,.167,dark);
        bar([x,10.61,.764],[x,10.79,1.12],.251,.068,apricot);
      }
      for(const [l,r,y,t] of [[17.51,peak,H+2.32*17.51/peak,H+2.32],[peak,L,H+2.32,H]]){
        bar([l,y+.86,-.104],[r,t+.86,-.104],.061,.059,steel);
        const n=Math.ceil((r-l)/2.06);
        for(let j=0;j<=n;j++){
          const x=lerp(l,r,j/n),h=lerp(y,t,j/n);
          bar([x,h,-.104],[x,h+.86,-.104],.046,.042,steel);
        }
      }
    });
    return;
  }
  if(id.startsWith('Z4-02:s+:')&&s==='q+'){
    const u=edge.gates[0].at*L;
    box(-.25,L+.29,H-.04,H+.116,-.01,.53,steel,lead,'sheet');
    for(const x of [u-1.98,u+.027,u+2.05])bar([x,.09,.176],[x,3.14,.176],.091,.074,navy);
    for(const h of [.54,2.62])for(const q of [-1,1]){
      bar([u+1.57*q,h,.157],[u+2.16*q,h,.157],.049,.132,navy);
    }
    for(const x of [.592*L,.826*L]){
      bar([x-.59,1.06,.167],[x+.59,1.06,.167],.26,.12,apron);
      for(const k of [-.55,.55])bar([x+k,1.12,.169],[x+k,2.48,.169],.091,.102,dull);
      bar([x-.64,2.48,.183],[x+.64,2.48,.183],.16,.153,dull);
    }
    return;
  }
  if(id==='duplex-brick-wing'&&s==='s+'){
    const left=edge.gates[0].at*L-2.665;
    // Short weather shelter beside the rail opening, in front of the
    // elevated landing. The longer service rack crosses in front of it.
    for(const x of [.75,left-.33]){
      box(x-.08,x+.08,g(x),4.39,.1,3.22,iron,steel,'sheet');
    }
    face(.78,left-.36,.08,4.18,3.24,coal,'sheet');
    for(let i=0;i<2;i++){
      const a=i*1.62, y=i?5.04:4.37, t=i?4.37:5.04;
      batch.quad(p(.46,y,a),p(left-.13,y,a),p(left-.13,t,a+1.76),p(.46,t,a+1.76),zinc,cladding('roof',.46,left-.13,a,a+1.76));
    }
    for(const x of [left-.14,left+5.47]){
      box(x-.156,x+.156,.04,5.46,.37,.638,oxide,rust);
      lamp(batch,p,x,5.18,.52,iron);
    }
    face(.03,L-.02,12.65,16.33,.103,oxide,'brick');
    for(let j=0;j<6;j++){
      const x=1.26+j*3.055;
      if(j<3)panes(x-.93,x+.93,13.31,15.66,.127,3,3,iron,col('#394141'));
      else face(x-.772,x+.772,12.76,16.24,.119,slate,'sheet');
    }
    for(let i=0;i<5;i++){
      const x=.92+3.88*i;
      bar([x,4.64,.04],[x,5.49,1.396],.119,.117,iron);
    }
    for(const x of [.33,L-.25]){
      nearSpout(hall,p,x,H-.2,dark,.42,1.35);
    }
    hall.detail(p(9,8),b=>{
      const {box,bar,ladder,face}=on(b,p);
      ladder(17.56,7.8,20.68,.73,iron);
      for(let x=.65;x<L;x+=2.43)bar([x,4.76,.067],[x,5.43,1.14],.077,.074,steel);
      box(9.12,9.94,5.86,6.46,1.408,1.49,yellow);
      face(9.23,9.84,5.99,6.28,1.506,oxide);
    });
    return;
  }
  if(id==='duplex-gate-652'){
    if(s==='s+'){
      // Dark steel superstructure at the top of the paired doors.
      const d=col('#593e32');
      box(.25,L-.25,H-.18,H+2.14,-3.29,-.066,d,iron,'sheet');
      box(-.1,L+.12,H+2.14,H+2.34,-3.56,.19,iron,lead);
      for(const x of [1.15,6.34,11.71])face(x,x+3.56,H+.29,H+1.92,-.035,soot);
      for(const x of [1.55,L-1.08]){
        box(x-.19,x+.19,.04,H+.02,.01,.26,iron);
        nearSpout(hall,p,x+.35,H-.18,oxide,.46);
      }
      for(const d of edge.gates){
        const x=L*d.at;
        for(const x0 of [x-2.19,x+2.19])for(let q=.6;q<5.5;q+=1.96)bar([x0,q,.464],[x0,q+.23,.464],.097,.113,dull);
        bar([x-2.42,5.72,.357],[x+2.42,5.72,.376],.33,.22,iron);
      }
      for(let i=1;i<=5;i++)bar([i*2.76,6.04,.051],[i*2.76,H-.67,.051],.084,.053,lead);
      box(.24,1.83,.1,2.19,.04,.83,green,lead,'sheet');
      hall.detail(p(2,H),b=>{
        const {rail,bar,box,ladder}=on(b,p);
        rail(.28,L-.3,H+.14,.34,iron);
        box(.13,L-.18,H-.06,H+.13,-.13,.43,dark);
        ladder(1.04,2.72,H+.14,.616,iron);
        for(let x=1.46;x<L;x+=2.4)bar([x,H-.92,.085],[x,H-.01,.41],.066,.063,iron);
      });
    }
    if(s==='q+'){
      for(const x of [1.55,17.87,34.41]){
        nearSpout(hall,p,x,H-.21,iron,.53,.41);
      }
      for(let i=0;i<2;i++){
        const y=7.65+1.08*i;
        tube([[.19,y,.02],[.69,y,.92],[1.51,y,1.05],[L-1.7,y,1.05],[L-1.08,y,.6],[L-1.01,y,.066]],i?.21:.135,i?lead:oxide);
      }
      for(let i=1.52;i<L;i+=4.12){
        bar([i,7.47,.036],[i,7.47,1.41],.15,.145,iron);
        bar([i,6.39,.036],[i,7.422,1.29],.12,.11,iron);
        bar([i,7.42,1.34],[i,9.24,1.34],.084,.106,iron);
      }
    }
    return;
  }
  if(edge.gates.length)doorFitments(batch,hall,edge,id==='duplex-west-volume'?'blue':'smoke');
  if((id==='duplex_converter'&&s==='s+')||(id==='duplex-west-volume'&&s==='s-')||(id==='Z4-03'&&s==='s-')){
    for(const x of [.33,L-.29])nearSpout(hall,p,x,H-.18,lead,.41,.37);
    bar([0,H-.19,.133],[L,H-.19,.133],.315,.219,dark);
  }
}


// The two high bays and the much lower buildings by the stack are useful
// landmarks on the north road. Panel spacing and service doors are estimates.
function ferroFront(batch,hall,edge,key){
  const p=front(hall,edge), {box,face,bar,tube,panes}=on(batch,p);
  const L=edge.length,H=hall.eave-hall.datum,s=edge.side;
  const g=(x,d=.14)=>groundLevel(hall.ground,p,x,d);
  const buff=col('#b6a588'),light=col('#a59b87'),slag=col('#51423a');
  const vent=(x,y,w,h,c=iron)=>{
    box(x-w/2-.09,x+w/2+.09,y-.08,y+h+.08,.036,.351,c,steel);
    face(x-w/2,x+w/2,y,y+h,.37,soot);
    box(x-w/2-.21,x+w/2+.21,y+h,y+h+.109,.12,.57,lead,zinc);
    hall.detail(p(x,y),b=>{
      const {bar}=on(b,p);
      const n=Math.ceil(h/.195);
      for(let i=0;i<n;i++){
        const v=y+(i+.5)*h/n;
        bar([x-w/2,v,.41],[x+w/2,v,.41],.116,.079,steel);
      }
      if(w>2.6)bar([x,y,.428],[x,y+h,.428],.091,.081,iron);
    });
  };
  const hatch=(x,w,h,c=green,reach=1.31)=>{
    const l=x-w*.5,u=l+w,y=g(x,.21),t=y+h;
    box(l-.23,u+.23,y-.15,t+.26,.06,.27,iron,slate);
    for(const i of [l,x]){
      face(i+.012,i+w*.5-.02,y,t,.296,c,'sheet');
      for (const a of [i+.05,i+w*.5-.06])
        bar([a,y,.34],[a,t,.34],.101,.098,iron);
    }
    box(l-.57,u+.57,t+.31,t+.465,.046,reach,slate,zinc,'sheet');
    hall.detail(p(x,1),b=>{
      const {bar,face}=on(b,p);
      for(const i of [-1,1]){
        const a=x+i*(w/2+.105);
        bar([a,t-.58,.23],[a,t+.34,reach-.14],.083,.079,iron);
        bar([x+i*.073,y+1.08,.37],[x+i*.073,y+1.43,.37],.05,.051,zinc);
        for(const k of [.2,.51,.9]){
          const o=y+h*k;
          bar([a,o,.36],[a-i*.28,o,.36],.13,.081,iron);
        }
      }
      face(l+.22,l+.51,y+.63*h,y+.63*h+.216,.329,apron);
      lamp(b,p,x,t+.76,.33);
    });
  };
  const access=(x,u,h,c=iron)=>{
    hall.detail(p(x,h),b=>{
      const {landing,ladder}=on(b,p);
      landing(x,u,h,1.41,c,true);
      ladder(x+.48,1.42+g(x),h,1.37,c);
    });
  };
  if(edge.gates.length)doorFitments(batch,hall,edge,key==='230485741'?'green':'smoke');
  if(key==='230485738'&&(s==='s+'||s==='s-')){
    const side=s==='s+';
    face(.01,L-.01,-.12,2.82,.086,slag,'brick');
    box(0,L,2.79,2.98,.02,.254,iron,zinc);
    for(let i=0;i<=10;i++){
      const x=.28+i*(L-.56)/10;
      if(!side&&Math.abs(x-13.88)<2.61)continue;
      box(x-.148,x+.148,g(x)-.22,H-.06,.02,.265,steel);
      bar([x-.184,.54,.281],[x-.184,H,.281],.051,.068,slag);
      if(i%5===0)nearSpout(hall,p,x+.18*(i===0?1:-1),H,lead,.476);
    }
    for(const x of side?[3.14,8.98,26.86,32.82,44.68,50.48]:[3.14,8.98,26.86,32.82,50.48]){
      vent(x,8.45,3.96,2.32);
      if(side||x>27)vent(x,3.85,2.68,1.43,slate);
    }
    if(side){
      hatch(14.83,4.61,4.31,green,2.03);
      hatch(38.74,2.16,2.64,navy);
      panes(12.74,17.04,9.24,11.64,.26,6,3,iron);
      panes(36.76,40.71,9.24,11.64,.26,6,3,iron);
      access(23.11,35.29,7.58);
      access(41.57,52.99,7.58);
      for(const x of [19.79,54.82]){
        const a=g(x);
        box(x-1.25,x+1.25,a-.18,a+.52,.22,2.83,lead,zinc,'concrete');
        box(x-1.08,x+1.08,a+.46,a+3.76,.22,2.59,steel,iron,'sheet');
        tube([[x,2.57,.36],[x,2.57,1.57]],.81,oxide,12);
        tube([[x,3.53,1.4],[x,H+2.13,1.4]],.55,slag,12);
        for(const h of [4.01,6.84,10.15,13.15,H+2.07]){
          tube([[x,h,1.4],[x,h+.115,1.4]],.61,steel,12);
          if(h<H)bar([x,h,.14],[x,h,1.41],.171,.19,iron);
        }
        box(x-.69,x+.69,1.41,2.69,2.59,2.65,soot);
        for(let y=1.48;y<2.66;y+=.16)
          bar([x-.64,y,2.68],[x+.64,y,2.68],.08,.079,lead);
      }
    }else{
      hatch(20.82,2.22,2.57,oxide);
      hatch(38.73,3.68,3.93,green);
      access(23.61,34.96,7.62);
    }
  }
  if(key==='230485752-part-2'&&s==='q-'){
    for(const x of [.81,6.3,12.1,24.7,30.06,36.22,42.48]){
      box(x-.137,x+.137,g(x)-.18,12.69,.021,.247,lead);
      box(x-.23,x+.23,.11,1.85,.07,.311,steel);
    }
    for(const u of [0,24.75]){
      box(u,u+11.67,6.52,6.89,.04,.31,iron);
      for(const x of [u+3.4,u+8.96])vent(x,7.76,3.67,2.75);
      access(u+.18,u+11.47,7.32);
    }
    nearSpout(hall,p,L-1.45,H,zinc,.506);
    hatch(8.92,3.86,4.61,oxide,1.74);
    hatch(32.99,3.38,4.28,green,1.74);
    for(const x of [27.35,39.36])panes(x-1.9,x+1.9,2.34,4.88,.22,5,3);
    box(.32,L-.43,11.88,12.02,.016,.51,slate,zinc);
  }
  if(key==='230485752-part-4' && s==='q-'){
    hatch(20.85,4.93,5.53,oxide,2.1);
    hatch(49.17,3.47,3.94,green,1.7);
    for(const x of [7.7,13.34,38.76,44.69])vent(x,4.83,3.49,2.38);
    for(const x of [.78,30.67,L-.82])nearSpout(hall,p,x,H,steel);
  }
  if(key==='230485752-part-1'&&s==='q-'&&L>50){
    for(const x of [8.69,27.97,56.88])nearSpout(hall,p,x,H,lead);
    // Keep the first seven metres free for the covered link and the
    // transverse steam line farther along the same wall.
    hatch(22.77,4.5,4.16,oxide,2.04);
    hatch(39.11,3.2,3.75,green,1.64);
    for(const x of [16.51,32.23,52.46])vent(x,2.02,2.27,1.5);
  }
  if(key==='230485734-part-1' && s==='q-' && L>21){
    const longBay=L>48;
    const end=longBay?52.7:39.4;
    for(const x of longBay?[9.4,15.31,33.38,39.28,50.9]:[8.63,14.57,32.44,38.51])
      vent(x,6.12,3.23,2.26);
    hatch(longBay?22.45:20.62,3.36,4.22,green,1.24);
    for(const x of [5.54,end+.64])nearSpout(hall,p,x,H,lead);
    access(5.92,16.92,5.57);
    access(28.71,41.01,5.57);
    tube([[5.96,10.47,.59],[end+1.18,10.47,.59]],.17,oxide,8);
    for(let x=6.01;x<end+.9;x+=5.9){
      bar([x,10.24,.108],[x,10.24,.92],.154,.14,iron);
      bar([x,9.48,.108],[x,10.24,.91],.127,.126,iron);
    }
    for(const x of [5.96,end+1.18])
      tube([[x,10.47,.62],[x,10.47,-.13]],.177,oxide,8);
  }
  if(key==='230485734-part-4'&&s==='s+'&&L>35){
    for(const x of [4.62,10.79,26.45,32.61])vent(x,4.58,3.38,1.85);
    hatch(20.71,4.01,4.33,green,2.11);
    hatch(42.01,2.38,2.81,oxide);
    access(3.15,13.16,3.97);
    nearSpout(hall,p,.7,H);
    nearSpout(hall,p,L-1.1,H);
  }
  if(key==='230485741'&&s==='q+'&&L>17){
    const long=L>35;
    for(const x of long?[4.25,10.18,29.14,35.63]:[4.63,10.59])vent(x,3.66,3.12,1.54,slag);
    hatch(long?20.34:17.72,long?5.63:3.66,4.44,green,2.1);
    nearSpout(hall,p,long?3.08:L-1.08,H);
  }
  if(key==='230485741'&&s==='s+'){
    for(const x of [16.6,21.39])vent(x,4.76,2.66,1.46,slag);
    hatch(19.51,2.31,2.78,oxide);
    for (const x of [.72,L-.76])nearSpout(hall,p,x,H,lead);
  }
}


// Western end seen in Popov's photograph 010. Register the joint in
// the blue strip to the corner of the dark twin bay and both furnace
// stacks. Looking at the wall, u increases to the left (north).
function westEnds(batch,hall,edge,key){
  const s=edge.side,p=front(hall,edge),L=edge.length,H=hall.eave-hall.datum;
  const {box,bar,face,panes}=on(batch,p);
  const screen=col('#275997'),washed=col('#345f93'),tin=col('#b5b2a3'),
    trim=col('#48505a'),ghost=col('#626461'),shutter=col('#783f32'),pane=col('#313437');
  if(key==='duplex-west-volume'&&s==='s-'){
    face(.21,L-.21,6.05,H-.06,.139,tin,'sheet');

    for(const x of [3.28,6.65,10.02,13.39,16.76,20.13]){
      face(x,x+2.91,10.06,12.56,.172,x<11?shutter:trim,'sheet');
      bar([x,10,.193],[x,12.67,.193],.121,.117,iron);
    }
    for(const x of [.52,15.41,L-.75])
      box(x-.161,x+.16,6.21,H-.28,.03,.28,lead);
    bar([.1,H-.29,.278],[L-.08,H-.29,.278],.41,.245,steel);
    return;
  }
  if(key==='Z4-03'&&s==='s-'){
    const step=26.5;
    // Different ridge and eave levels of both long aisles.
    for(const [i,y] of [[0,14.68],[1,15.52]]){
      const x=step*i;
      for(const [a,r] of [[x,x+step*.5],[x+step,x+step*.5]]){
        bar([a,y-.09,.186],[r,y+3.44,.186],.243,.248,iron);
        bar([a,y-.28,.24],[r,y-.28,.24],.32,.25,iron);
        for(let j=1;j<=5;j++){
          const u=lerp(a,r,j/5);
          bar([u,y-.25,.212],[u,y+3.4*j/5,.212],.137,.123,trim);
          if(j>1)bar([u,y-.22,.19],[lerp(a,r,(j-1)/5),y+3.38*(j-1)/5,.19],.113,.113,iron);
        }
      }
    }
    hall.detail(p(26,8),b=>{
      const {ladder,landing}=on(b,p);
      landing(25.12,29.7,10.26,1.23,iron,true);
      ladder(25.6,1.75,10.29,1.24,iron);
    });
    return;
  }
  if(key!=='Z4-01')return;
  if(s==='s+'){
    // The screen turns the corner. The brick at the foot of the end is
    // visible beyond the shed on the 2012 oblique view.
    face(0,L,16.41,H-.06,.133,washed,'sheet');
    for(let u=.35;u<L;u+=5.11)box(u-.147,u+.147,0,16.41,.04,.26,steel);
    for(const x of [3.41,8.47,13.57,18.51])panes(x-1.61,x+1.61,10.4,13.43,.25,5,3,trim,pane);
    return;
  }
  if(s!=='q+')return;
  const seam=25.71, top=H-.12, split=17.24;
  // Two groups of windows separated by opaque strips, with three high
  // bays partially hidden by the smaller two-storey block.
  face(.04,L-.04,6.02,split+.04,.137,tin,'sheet');
  for(const x of [0,seam]){
    const r=x===0?seam:L;
    face(x,r,split,top,.188,x===0?screen:washed,'sheet');
    for(const y of [split,top-1.92,top]){
      bar([x,y,.197],[r,y,.197],.136,.093,y===top?iron:trim);
    }
    for(const [l,w] of [[.34,5.17],[6.67,6.68],[14.47,8.44]]){
      const start=x+l;
      for(const [y,z] of [[10.63,12.68],[14.78,17.25]])
        panes(start,start+w,y,z,.216,Math.round(w/.94),3,iron,pane);
      if(start<12 || start>=31.6)panes(start,start+w,6.41,8.68,.216,Math.round(w/.94),3,iron,pane);
    }
  }
  for(const x of [.28,seam,L-.28]){
    bar([x,5.92,.26],[x,top,.26],.171,.148,trim);
    if(x!==seam)nearSpout(hall,p,x,H,steel,.437,.38);
  }
  bar([0,6.11,.212],[L,6.11,.212],.215,.187,slate);
  hall.detail(p(25,15),b=>{
    const {bar,rail}=on(b,p);
    rail(.21,L-.21,H+.156,.111,trim,2.54);
    for(let x=1.21;x<L;x+=1.05)
      bar([x,17.29,.206],[x,H-.19,.206],.041,.038,trim);
    for(const x of [4.25,18.31,31.92,49.42])lamp(b,p,x,9.28,.31);
  });
  // White flat-roofed lower room, older brick upper floor, exposed side
  // stair ascending towards the works and an inspection walk on top.
  const ground=groundLevel(hall.ground,p,21,3);
  const y=ground+4.25,t=y+4.36;
  const brick=col('#97573c'), white=col('#d5cec3');
  box(14.75,28.76,ground-.31,y,-.08,8.61,white,ghost,'plaster');
  box(14.52,29.02,y-.22,y+.11,.01,8.85,trim,lead);
  box(14.99,28.58,y,t,.03,5.73,brick,ghost,'brick');
  box(14.64,28.95,t-.17,t+.14,.02,6.09,iron,slate);
  for(const x of [21.05,24.2,26.77])panes(x-.86,x+.86,ground+1.29,ground+3.16,8.63,2,2,iron,pane);
  for(const x of [16.73,20.07,22.72,26.83])
    panes(x-.85,x+.85,y+.89,y+2.98,5.79,2,3,x<20?chalk:dark,x===26.83?soot:pane);
  face(15.61,17.12,ground+.05,ground+2.53,8.642,iron,'sheet');
  box(15.37,17.47,ground+2.49,ground+2.64,8.65,9.12,lead,zinc);
  const side=on(batch,(u,h,d)=>p(14.73-d,h,u));
  side.panes(5.94,7.62,ground+1.41,ground+3.02,.01,2,2,trim,pane);
  side.box(.52,5.73,y-.06,y+.13,-.39,1.53,iron,lead);
  side.box(.49,1.81,t-.15,t+.08,-.41,1.53,iron,lead);
  for(const x of [13.29,14.69]){
    bar([x,y+.08,5.61],[x,t,1.76],.148,.149,iron);
    bar([x,ground-.11,5.49],[x,y+.12,5.49],.136,.139,iron);
    bar([x,y-.11,.69],[x,t+.07,.69],.124,.126,iron);
  }
  hall.detail(p(19,6,6),b=>{
    const {box,rail,bar,ladder}=on(b,p),side=on(b,(u,h,d)=>p(14.73-d,h,u));
    rail(14.76,28.82,t+.14,6.01,iron);
    rail(14.79,29.04,y+.11,8.72,iron);
    side.rail(.46,5.98,t+.14,-14.03,iron);
    for(let j=0;j<15;j++){
      const v=5.65-j*.261,h=lerp(y+.09,t,(j+1)/15);
      box(13.22,14.72,h-.081,h,v-.219,v+.067,iron,lead);
      if(j%3===0)bar([13.26,h,v],[13.26,h+1.01,v],.054,.05,iron);
    }
    for(const dh of [.53,1.02])
      bar([13.26,y+dh+.08,5.64],[13.26,t+dh,1.81],.048,.051,iron);
    side.rail(.55,1.81,t+.07,1.47,iron);
    on(b,(x,h,d)=>p(x,h,8.61+d)).ladder(28.26,ground+.51,y+.1,.516,iron);
    lamp(b,p,16.27,ground+2.94,8.63);
    for(let x=14.92;x<28.86;x+=4.35)
      bar([x,t+.12,5.93],[x+.66,t+.91,5.93],.048,.048,trim);
  });
}
