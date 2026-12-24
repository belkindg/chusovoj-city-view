// The estate plans carry the earth, paths, gates and stock of trees. Only
// monuments and individual ironwork belong to these short-range batches.
// Rows are representative groups. No names, photographs or inscriptions.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col} from './ne_pol_houses.js';

const palette = values=>values.map(col);
const granite=palette(['#3f4342','#646862','#878580','#704f46','#515250','#252b2a','#b3b1a6']);
const weathered=palette(['#9a998a','#b8b7a7','#847e71','#898682','#807865','#a89e88']);
const railing=palette(['#435354','#355254','#485547','#585e5a','#386970','#638376','#7d9187']);
const timber=palette(['#644f38','#6a5947','#999483','#544f46','#394844','#77766b']);
const garden=palette(['#737f4b','#877760','#718454','#796952','#838450','#6b7543']);
const petals=palette(['#bf5374','#c75641','#e9dbc0','#cb5972','#d7ac4e','#b69bc8']);
const moss=col('#696950'),leaf=col('#496337'),stone=col('#888576');

function reference(c,x,z,deg) {
  const a=deg*Math.PI/180;
  const f=wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],c.at(x,z));
  const base=f.point(0,0)[1];
  function grade(u,v) {
    const [x,,z]=f.point(u,0,v);
    return c.at(x,z)-base;
  }
  // Important on the steep eastern slope below the monastery. The soil
  // follows the terrain, but the headstone and rail posts remain upright.
  function at(u,y,v) {return f.point(u,grade(u,v)+y,v)}
  return {f,grade,at};
}

function bed(batch,at,u,r,y,fill) {
  const a=at(u-r,y,-.71),b=at(u+r,y,-.71),c=at(u+r,y,1.00),d=at(u-r,y,1.00);
  const e=at(u-r-.055,-.055,-.77),g=at(u+r+.055,-.055,-.77);
  const h=at(u+r+.055,-.055,1.06),j=at(u-r-.055,-.055,1.06);
  batch.quad(d,c,b,a,fill);
  batch.quad(e,g,b,a,moss);batch.quad(g,h,c,b,moss);
  batch.quad(h,j,d,c,moss);batch.quad(j,e,a,d,moss);
}

function flowers(batch,p,u,v,y,n,r) {
  for(let i=0;i<n;i++){
    const a=2.41*i+r*.007,s=.058*Math.sqrt(i),x=u+Math.cos(a)*s,z=v+Math.sin(a)*s;
    const t=y+.109+(i%3)*.019;
    batch.face(p(x-.084,y,z),p(x+.08,y,z-.04),p(x-.018,t+.046,z+.03),leaf);
    batch.face(p(x,y,z-.065),p(x+.012,y,z+.08),p(x+.05,t+.037,z),leaf);
    const fill=petals[(r+i%2*2)%petals.length];
    batch.quad(p(x-.052,t,z+.009),p(x,t+.047,z-.024),
      p(x+.049,t+.009,z+.014),p(x,t-.047,z+.024),fill);
    batch.quad(p(x-.038,t+.025,z-.043),p(x+.038,t+.029,z-.043),
      p(x+.054,t+.004,z+.044),p(x-.04,t+.017,z+.044),fill);
  }
}

function headstone(c,ref,style,r) {
  const {f,grade}=ref,p=f.point,b=c.detail;
  const low=style===1,pair=style===3;
  const fill=low ? weathered[r%weathered.length] : granite[r%granite.length];
  const x=pair?.55:low?.225+.017*(r%5):.254+.016*(r%7);
  const limit=x+.092;
  const soil=[grade(-limit,-1.05),grade(limit,-1.05),grade(-limit,-.67),grade(limit,-.67)];
  const base=Math.max(...soil)+(low?.083:.141),top=base+(pair?.94:low?.42:.79)+(r%9)*.037;
  block(b,f,-limit,limit,Math.min(...soil)-.056,base,-1.05,-.67,low?stone:fill);
  const back=-.944,front=-.774;
  // A tapered monolith with a slightly uneven shoulder. A closed cuboid
  // below the ground is unnecessary, the bottom is embedded in the shoe.
  const w=x*(.84+(r%6)*.044),t=top-(r%4)*.027;
  for(const v of [back,front])
    b.quad(p(-x,base,v),p(x,base,v),p(w,t,v),p(-w,top,v),fill);
  for(const sign of [-1,1]){
    const y=sign>0?t:top;
    b.quad(p(x*sign,base,back),p(x*sign,base,front),p(w*sign,y,front),p(w*sign,y,back),fill);
  }
  b.quad(p(-w,top,back),p(w,t,back),p(w,t,front),p(-w,top,front),fill);
  if(pair)plane(c.fine,f,-.018,.018,base+.08,t-.09,front+.004,stone);
  if(r%5===0)plane(c.fine,f,-w*.82,w*.82,t-.095,t-.078,front+.005,weathered[1]);
}

function cross(c,ref,r) {
  const {f,grade}=ref,y=grade(0,-.81),h=1.19+.055*(r%9);
  const iron=r%3===0,w=iron?.033:.056,paint=iron?railing[r%5]:timber[r%timber.length];
  block(c.detail,f,-w,w,y-.1,y+h,-.857,-.765,paint);
  block(c.detail,f,-.364,.364,y+h*.72-w,y+h*.72+w,-.787,-.726,paint);
  if(r%4!==0){
    block(c.fine,f,-.181,.181,y+h*.889-w*.65,y+h*.889+w*.65,-.787,-.726,paint);
    beam(c.fine,f.point(-.21,y+.52*h,-.75),f.point(.21,y+.405*h,-.75),.051,w*1.52,paint);
  }
}

// Thin iron rails and the crossed faces of each post are two-sided. Their
// height at either end comes from that corner, not a horizontal centreline.
function enclosure(batch,at,r,colour,ornate=false) {
  const w=.94+.022*(r%4),h=ornate?.86:.49+.041*(r%5);
  const posts=[[-.36,1.24],[-w,1.24],[-w,-1.22],[w,-1.22],[w,1.24],[.36,1.24]];
  const marks=posts.map(([u,v])=>at(u,0,v));
  function point([x,y,z],t,dx=0,dz=0){return [x+dx,y+t,z+dz]}
  for(let i=0;i<marks.length;i++){
    const a=marks[i];
    for(const [x,z] of [[.021,.008],[-.008,.021]])batch.quad(
      point(a,-.06,x,z),point(a,-.06,-x,-z),point(a,h+.086,-x,-z),point(a,h+.086,x,z),colour);
    if(!i)continue;
    const b=marks[i-1];
    for(const y of [.165,h])batch.quad(point(a,y-.016),point(b,y-.016),point(b,y+.016),point(a,y+.016),colour);
    if(i>1&&i<5){
      if(ornate){
        // The higher turquoise rail behind the corner plot has a line of
        // small arches with a taller diamond in the middle of each span.
        const pointAt=(t,y)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])+y,a[2]+t*(b[2]-a[2])];
        const d=.009/Math.hypot(a[0]-b[0],a[2]-b[2]);
        for(let j=0;j<=12;j++){
          const t=j/12;
          batch.quad(pointAt(t-d,.17),pointAt(t+d,.17),pointAt(t+d,h),pointAt(t-d,h),colour);
          if(j){
            const y=h+(j===6||j===7?.19:.072);
            const mid=t-1/24;
            for(const end of [t-1/12,t])batch.quad(pointAt(end,h-.009),pointAt(end,h+.009),
              pointAt(mid,y+.009),pointAt(mid,y-.009),colour);
          }
        }
        continue;
      }
      for(const t of [.25,.5,.75]){
        const x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2]),y=a[1]+t*(b[1]-a[1]);
        const dx=(a[0]-b[0])*.0057,dz=(a[2]-b[2])*.0057;
        batch.quad([x-dx,y+.165,z-dz],[x+dx,y+.165,z+dz],
          [x+dx,y+h+.045,z+dz],[x-dx,y+h+.045,z-dz],colour);
      }
    }
  }
}

// From the public panorama at the descent below the tower on Krasnaya Gorka.
// Black stone on the right, a bench and narrow table on the left, scrolls
// running between granite corner posts. The front of the plot stays open.
function monastery(c,ref){
  const {f,grade}=ref,p=f.point,b=c.detail,q=c.fine;
  const granite=col('#292e2e'),metal=col('#252e2e'),edge=col('#515555'),ochre=col('#ae9659');
  const marks=[[-1.28,1.3],[-1.28,-1.3],[1.28,-1.3],[1.28,1.3]];
  // The slope falls to the camera. Two shallow steps hide the high side of
  // the footing without raising the entire landing to the uppermost corner.
  const floor=Math.max(...marks.map(([u,v])=>grade(u,v)))+.068;
  const ground=Math.min(grade(.34,1.7),grade(1.16,1.7),...marks.map(([u,v])=>grade(u,v)))-.055;
  block(b,f,-1.29,1.29,ground,floor-.039,-1.3,1.3,edge);
  block(b,f,-1.305,1.305,floor-.039,floor,-1.313,1.313,granite);
  for(let i=0;i<2;i++){
    const y=grade(.76,1.41)+(floor-grade(.76,1.41))*(i+1)/3;
    block(b,f,.34,1.16,ground,y,1.28,1.7-i*.19,edge);
  }
  const x=-.54;
  block(b,f,x-.404,x+.404,floor,floor+.125,-1.041,-.636,edge);
  block(b,f,x-.273,x+.273,floor+.125,floor+1.34,-.928,-.802,granite);
  block(q,f,x-.265,x+.265,floor+1.34,floor+1.356,-.916,-.811,edge);
  plane(q,f,x-.21,x+.21,floor+.262,floor+.278,-.799,ochre);
  // A shallow polished recess in place of any portrait or lettering.
  const sheen=col('#3d4241');
  for(let i=0;i<16;i++){
    const edge=j=>p(x+.125*Math.sin(Math.PI*j/8),floor+1.021+.151*Math.cos(Math.PI*j/8),-.799);
    q.face(p(x,floor+1.021,-.798),edge(i),edge(i+1),sheen);
  }
  plane(q,f,x+.171,x+.183,floor+1.127,floor+1.293,-.799,ochre);
  plane(q,f,x+.125,x+.226,floor+1.218,floor+1.231,-.799,ochre);
  for(const s of [-1,1])block(b,f,x+.37*s-.042,x+.37*s+.042,floor,floor+.133,-.645,1.012,edge);
  block(b,f,x-.406,x+.406,floor,floor+.133,.91,1.008,edge);
  block(b,f,x-.33,x+.33,floor,floor+.09,-.634,.913,col('#615139'));
  for(let i=0;i<4;i++)flowers(q,p,x+(i%2-.5)*.26,-.21+.325*i,floor+.094,7,2+i*3);
  for(const u of [.24,.923])block(q,f,u-.03,u+.03,floor,floor+.412,-1.093,-.815,metal);
  block(b,f,.153,1.039,floor+.412,floor+.471,-1.094,-.777,col('#444a47'));
  block(q,f,.54,.626,floor,floor+.75,-.402,-.324,metal);
  block(b,f,.127,1.038,floor+.75,floor+.794,-.631,-.092,metal);
  const pts=[[.30,1.252],[-1.227,1.252],[-1.227,-1.25],[1.227,-1.25],[1.227,1.252],[1.17,1.252]];
  const step=(u,y,v)=>p(u,floor+y,v);
  for(let i=0;i<pts.length;i++){
    const [u,v]=pts[i];
    if(i!==pts.length-1)block(q,f,u-.042,u+.042,floor,floor+.359,v-.041,v+.041,edge);
    if(i===0)continue;
    const [a,d]=pts[i-1],dx=u-a,dz=v-d,n=Math.round(Math.hypot(dx,dz)/.35);
    beam(q,step(a,.087,d),step(u,.087,v),.024,.024,metal);
    for(let j=0;j<n;j++){
      let prev;
      for(let k=0;k<=10;k++){
        const r=.115-.006*k,ang=k*.56,t=(j+.5+Math.cos(ang)*r*2.96)/n;
        const pt=step(a+dx*t,.197+Math.sin(ang)*r,d+dz*t);
        if(k)beam(q,prev,pt,.013,.014,metal);
        else beam(q,step(a+dx*t,.088,d+dz*t),pt,.014,.014,metal);
        prev=pt;
      }
    }
  }
  // The coarse grass survives along the sunny front and right-hand edges.
  // Keep it out of the path, the narrow steps and the neighbouring seat.
  const tones=palette(['#85904c','#68783c','#a7a05d','#949b51','#677336']);
  for(let i=0;i<136;i++){
    const t=i/136;
    const x=i<67?-1.45-.36*Math.sin(13*t)**2:-1.29+(i-67)*.022;
    const z=i<67?-1.22+.046*i:1.44+.38*Math.cos(41*t)**2;
    const h=i<67?.27+.30*Math.sin(i*1.8)**2:.12+.23*Math.cos(12*t)**2;
    for(let j=0;j<6;j++){
      const a=i*.92+j*2.391,dx=.039*Math.sin(a),dz=.039*Math.cos(a);
      q.face(ref.at(x+dx-.012,-.049,z+dz-.009),ref.at(x+dx+.012,-.05,z+dz+.009),
        ref.at(x+dx*4,h*(.7+.27*Math.cos(a)),z+dz*4),tones[(i+j)%5]);
    }
  }
}

export function detail(cell,ground,context,plan) {
  for(const [site,rows] of Object.entries(plan.burials)){
    for(const [x,z,a,style,r] of rows){
      const c=cell(x,z),ref=reference(c,x,z,a);
      if(style===4){monastery(c,ref);continue}
      const level=.091+(r%7)*.013;
      bed(c.fine,ref.at,0,style===3?.69:.38+(r%5)*.025,level,garden[r%garden.length]);
      if(style===2)cross(c,ref,r);
      else headstone(c,ref,style,r);
      const byTower=site==='red'&&x< -39234&&x> -39250&&z>10542;
      const old=site==='wood'||site==='gorodki'&&z<12435;
      if((r%11<(old?1:4)||byTower)&&!(site==='red'&&x< -39300))
        enclosure(c.fine,ref.at,r,byTower?col('#528984'):railing[(r>>3)%railing.length],byTower);
      if(r%5===1||byTower)flowers(c.fine,ref.at,0,.54,level+.014,byTower?6:3,r);
    }
  }
}
