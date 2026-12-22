// Workshop aprons and the stores visible from them. Equipment is representative
// of the process at each shop. See the accompanying gallery for dated views.
import { Color } from 'three';
import courts from './plant_courts.json';
import { on } from './plant_workshops.js';
import { shell } from './plant.js';
import { drawVehicle } from './vehicles.js';

const c=name=>new Color(name);
const tar=c('#242422'),iron=c('#4f4840'),dark=c('#352d28'),lead=c('#686660'),plank=c('#83654a'),
  zinc=c('#959186'),red=c('#8d4931'),raw=c('#a07048'),wood=c('#b4875a'),brown=c('#5d392c'),
  green=c('#50665b'),air=c('#437074'),silver=c('#a6a29a'),gold=c('#bf873d'),white=c('#dfd9ca'),
  mud=c('#51463b'),rust=c('#79452e'),slate=c('#4e5455');
const tint=(v,k)=>v.clone().multiplyScalar(k);

export function workshopYards(batch,details,at,collision,tanks,stored){
  receivers(batch,details,at,collision,tanks.filter(t=>t.id?.startsWith('T02-r')));
  for(const ring of courts.barriers)collision?.insert([ring]);
  ferroCrossings(batch,details,at,collision);
  duplexWest(batch,details,at,collision);
  for(const [,kind,x,z,angle,variation,w,d] of courts.items){
    const theta=angle*Math.PI/180,cs=Math.cos(theta),sn=Math.sin(theta);
    const coord=(u,v)=>[x+cs*u-sn*v,z+sn*u+cs*v];
    const h=at(x,z)+.141;
    const p=(u,y,v)=>[x+cs*u-sn*v,h+y,z+sn*u+cs*v];
    if(kind!=='grate')
      collision?.insert([[coord(-w/2,-d/2),coord(-w/2,d/2),coord(w/2,d/2),coord(w/2,-d/2)]]);
    stored.add(p(0,0,0),b=>drawItem(b,p,coord,at,h,kind,w,d,variation));
  }
}

// Reuse the hall cell cache. Only colliders are needed when outside the plant.
function drawItem(batch,p,coord,at,h,kind,w,d,variation){
  const {box,bar,tube,face}=on(batch,p);
  if(kind!=='grate'){
    // Oxide and oil under the supports. Only an equipment footprint, never
    // an opaque ground plane through a neighbouring rail head.
    const ground=(a,b)=>p(a,at(...coord(a,b))-h+.15,b);
    const corners=[[-.43,-.36],[.41,-.36],[.43,.38],[-.42,.39]];
    batch.quad(...corners.map(([a,b])=>ground(w*a,d*b)),mud);
  }
  const close=f=>f({...on(batch,p),b:batch});
  const bed=(a,b,base=.16)=>{
    for(const i of [-a,a])box(i-.127,i+.127,-.14,base,-b,b,brown,plank);
  };
  // Hollow steel tubes viewed end-on with a darkened inside wall.
  const stockTube=(b,x0,x1,y,v,r,paint,n=10)=>{
    const R=(x,i,r)=>p(x,y+r*Math.cos(2*Math.PI*i/n),v+r*Math.sin(2*Math.PI*i/n));
    const inner=r*.78;
    for(let i=0;i<n;i++){
      b.quad(R(x0,i,r),R(x0,i+1,r),R(x1,i+1,r),R(x1,i,r),paint);
      b.quad(R(x0,i,inner),R(x0,i+1,inner),R(x1,i+1,inner),R(x1,i,inner),tar);
      for(const x of [x0,x1])b.quad(R(x,i,r),R(x,i+1,r),R(x,i+1,inner),R(x,i,inner),lead);
    }
  };
  if(kind==='grate'){
    const q=(u,t,v)=>p(u,at(...coord(u,v))-h+.158+t,v);
    batch.quad(q(-1.5,0,-.28),q(1.5,0,-.28),q(1.5,0,.28),q(-1.5,0,.28),tar);
    close(({b})=>{
      for(let i=0;i<25;i++){
        const s=-1.49+i*.12;
        b.quad(q(s,.01,-.266),q(s+.062,.01,-.266),q(s+.062,.01,.266),q(s,.01,.266),lead);
      }
      for(const v of [-.275,-.02,.239])
        b.quad(q(-1.5,.015,v),q(1.5,.015,v),q(1.5,.015,v+.037),q(-1.5,.015,v+.037),iron);
    });
  }
  if(kind==='mould'){
    bed(1.62,.94,.14);
    for(let i=0;i<3;i++){
      const s=i*1.51-1.51,k=variation?i===0?1:2:i===2?2:3;
      if(variation&&i===2)break;
      for(let j=0;j<k;j++){
        const y=.14+.435*j,f=j%2?rust:iron;
        for(const q of [-1,1]){
          const v=q*.828;
          box(s-.69,s+.69,y,y+.414,v-.072,v+.072,f,red);
          const xx=s+q*.612;
          box(xx-.071,xx+.071,y,y+.414,-.76,.76,f,rust);
        }
      }
      close(({bar,box})=>{
        for(let j=0;j<k;j++)for(const side of [-1,1]){
          const y=.14+.435*j,v=side*.937;
          bar([s-.738,y+.046,v],[s+.738,y+.046,v],.093,.063,brown);
          for(const dx of [-.48,-.14,.14,.48])
            box(s+dx-.041,s+dx+.041,y+.09,y+.38,v-.065,v+.065,lead);
          box(s-.21,s+.21,y+.12,y+.21,v-.103,v+.103,dark);
        }
      });
    }
  }
  if(kind==='ladle'){
    const core=(y,x,r,s,fill)=>shell(batch,p(0,0,0)[0],p(0,0,0)[2],h+y,h+x,r,s,fill,16);
    bed(.56,1.08,.18);
    core(.18,2.35,.92,1.25,brown);
    core(.43,2.35,.74,1.083,tar);
    // Ring around the lip, closed bottom, central trunnions.
    core(.18,.37,.94,.98,iron);
    core(1.18,1.65,1.137,1.22,iron);
    for(const i of [-1,1])tube([[1*i,1.46,0],[1.58*i,1.46,0]],.202,lead);
    close(({b,bar})=>{
      const a=(i,y,r)=>p(r*Math.cos(i*Math.PI/8),y,r*Math.sin(i*Math.PI/8));
      for(let i=0;i<16;i++){
        b.quad(a(i,2.35,1.25),a(i+1,2.35,1.25),a(i+1,2.35,1.08),a(i,2.35,1.08),raw);
        b.face(p(0,.29,0),a(i,.29,.93),a(i+1,.29,.93),tar);
        const t=i*Math.PI/8;
        if(i%2===1)bar([.97*Math.cos(t),.34,.97*Math.sin(t)],[1.23*Math.cos(t),2.21,1.23*Math.sin(t)],.068,.09,rust);
      }
    });
  }
  if(kind==='skip'){
    for(const t of [-.63,.63])bar([-2,.05,t],[2,.05,t],.2,.23,dark);
    box(-1.88,1.88,.12,.27,-.95,.95,iron);
    for(const f of [-1,1]){
      batch.quad(p(-1.88,.18,f*.94),p(1.88,.18,f*.94),p(2.14,1.36,f*1.01),p(-2.14,1.36,f*1.01),variation?brown:green);
      batch.quad(p(f*1.88,.18,-.94),p(f*1.88,.18,.94),p(f*2.14,1.36,1.01),p(f*2.14,1.36,-1.01),iron);
      bar([-2.11,1.36,f],[2.11,1.36,f],.105,.116,lead);
      for(let i=-2;i<3;i++)bar([i*.82,.23,.95*f],[i*.85,1.31,1.014*f],.094,.106,iron);
    }
    for(let i=0;i<8;i++){
      const x=-1.51+i*.41;
      bar([x-.18,.4,-.74],[x+.07,1.04+.55*Math.sin(i*32),.79],.25,.26,i%3?brown:lead);
    }
  }
  if(kind==='cabinet'){
    box(-.92,.92,-.24,.31,-.52,.52,lead,zinc,'concrete');
    box(-.83,.83,.31,1.94,-.43,.43,green,lead,'sheet');
    box(-.9,.9,1.94,2.03,-.51,.51,slate);
    close(({face,bar})=>{
      for(const s of [-.4,.4]){
        face(s-.368,s+.368,.43,1.82,.445,tint(green,1.31));
        for(let j=0;j<5;j++)bar([s-.23,1.52+j*.056,.47],[s+.23,1.52+j*.056,.47],.044,.033,iron);
        face(s-.1,s+.1,1.12,1.27,.454,white);
        bar([s+.21,.89,.484],[s+.21,1.19,.484],.05,.05,dark);
      }
    });
  }
  if(kind==='reels'){
    for(let ix=0;ix<2;ix++){
      const xx=ix===0?-1.14:1.14,r=ix===1&&variation?.66:.9,y=r+.14;
      for(const q of [-.59,.59])box(xx+q-.1,xx+q+.1,-.096,.24,-.96,.96,plank);
      tube([[xx,y,-.58],[xx,y,.58]],r*.73,ix?tar:slate,14);
      for(const f of [-1,1]){
        const rim=f*.65;
        tube([[xx,y,rim-f*.07],[xx,y,rim+f*.061]],r,variation?red:wood,16);
        tube([[xx,y,rim],[xx,y,rim+.12*f]],.27,iron,12);
        tube([[xx,y,rim+.10*f],[xx,y,rim+.131*f]],.11,tar);
        close(({bar,tube})=>{
          for(let i=-4;i<5;i++){
            const d=i*.208*r,t=Math.sqrt(r*r-d*d);
            bar([xx+d,y-t,rim+f*.066],[xx+d,y+t,rim+f*.066],.018,.014,brown);
          }
          for(let i=0;i<4;i++){
            const t=i*Math.PI*.5+.39;
            bar([xx+.19*Math.cos(t),y+.19*Math.sin(t),rim+.072*f],
              [xx+r*.86*Math.cos(t),y+r*.86*Math.sin(t),rim+.072*f],.074,.048,iron);
          }
          for(let i=0;i<6;i++){
            const a=(.027+.1*i)*f;
            tube([[xx,y,a],[xx,y,a+.053*f]],r*.736,dark,12);
          }
        });
      }
    }
  }
  if(kind==='pump'){
    box(-2.63,2.58,-.3,.42,-1.11,1.11,slate,zinc,'concrete');
    box(-2.36,2.21,.42,.59,-.83,.83,dark);
    for(const x of [-1.9,-.63,.9,1.36,1.97])box(x-.13,x+.13,.55,.91,-.54,.54,iron);
    tube([[-2.23,1.23,0],[-.51,1.23,0]],.54,air,14);
    tube([[-.51,1.23,0],[2.21,1.23,0]],.18,slate,10);
    tube([[.4,1.23,0],[1.35,1.23,0]],.84,green,18);
    tube([[1.32,1.23,0],[2.3,1.23,0]],.39,green,12);
    tube([[2.25,1.23,0],[2.38,1.23,0]],.48,iron,16);
    for(const x of [-2.3,-.53])tube([[x-.053,1.23,0],[x+.053,1.23,0]],.58,iron,12);
    close(({bar,box,tube})=>{
      for(let i=0;i<16;i++){
        const t=i*Math.PI/8,y=1.23+.556*Math.sin(t),z=.556*Math.cos(t);
        bar([-2.2,y,z],[-.65,y,z],.042,.075,lead);
      }
      box(-1.41,-.91,1.64,1.93,-.2,.2,green);
      tube([[.94,1.65,.43],[.94,2.41,.43]],.236,green,12);
      tube([[.94,2.35,.43],[.94,2.47,.43]],.295,rust,12);
      tube([[.94,2.465,.43],[.94,2.48,.43]],.187,tar,12);
    });
  }
  if(kind==='bundles'){
    bed(1.92,1.08);
    for(let k=0;k<3;k++)for(let j=0;j<5-k;j++){
      const v=(j-2+k*.5)*.408,y=.36+k*.36;
      stockTube(batch,-2.95+((j*7+k)%3)*.14,2.91-j*.029,y,v,.198,(j+k)%2?rust:iron);
    }
    for(const x of [-1.92,1.92])for(const f of [-1,1])bar([x,.12,f*1.076],[x,1.32,f*1.076],.084,.094,dark);
  }
  if(kind==='axles'||kind==='bogie'){
    const bogie=kind==='bogie',gap=bogie?.939:.65,n=bogie?2:3,r=variation?.493:.466;
    for(const side of [-1,1]){
      const v=side*.76;
      box(-w*.49,w*.49,-.08,.09,v-.129,v+.129,brown);
      bar([-w*.48,.134,v],[w*.48,.134,v],.09,.1,zinc);
    }
    for(let i=0;i<n;i++){
      const s=gap*(i*2-n+1),y=r+.18;
      tube([[s,y,-1.156],[s,y,1.156]],.105,iron,10);
      for(const sign of [-1,1]){
        const wheel=(l,u,a,fill,t=14)=>tube([[s,y,sign*l],[s,y,sign*u]],a,fill,t);
        wheel(.663,.837,r,iron,16);
        wheel(.645,.69,r+.036,variation?red:brown,16);
        wheel(.837,.86,r,tint(zinc,.72),16);
        wheel(.86,.868,r-.059,brown,16);
        wheel(.854,.988,r*.44,lead);
        wheel(.976,1.117,r*.266,zinc,10);
        box(s-.06,s+.06,.11,.239,sign*.76-.13,sign*.76+.13,tint(rust,.79));
        if(bogie){
          box(s-.18,s+.18,y-.18,y+.232,Math.min(sign*.974,sign*1.265),Math.max(sign*.974,sign*1.265),dark,iron);
          wheel(1.22,1.308,.154,lead,10);
        }
      }
    }
    if(bogie){
      box(-.314,.314,.74,1.04,-1.2,1.2,iron,lead);
      shell(batch,...coord(0,0),h+1.024,h+1.14,.36,.36,iron,12);
      for(const f of [-1,1]){
        const v=f*1.131;
        bar([-1.393,.96,v],[1.393,.96,v],.262,.153,iron);
        for(const s of [-1,1]){
          bar([s*1.15,.87,v],[s*.46,.42,v],.217,.17,brown);
          bar([s*.48,.38,v],[s*.48,.96,v],.2,.152,iron);
        }
        bar([-.54,.391,v],[.54,.391,v],.268,.121,iron);
        close(({b})=>{
          for(let j=-1;j<=1;j++){
            const [a,zz]=coord(.27*j,v);
            for(let k=0;k<5;k++)shell(b,a,zz,h+.46+k*.087,h+.516+k*.087,.118,.118,k%2?brown:lead,8);
          }
        });
      }
    }
  }
  if(kind==='trackside'){
    box(-1.12,1.12,-.08,.22,-.61,.61,lead,zinc,'concrete');
    box(-.96,.96,.22,1.1,-.52,.53,air,slate,'sheet');
    box(-1.04,1.05,1.1,1.18,-.54,.56,plank);
    for(const x of [-.5,.5])for(let i=0;i<3;i++)box(x-.43,x+.43,.31+i*.244,.504+i*.244,.529,.57,green);
    box(.48,.79,1.18,1.44,.03,.28,lead);
    bar([.3,1.44,.18],[.93,1.44,.18],.143,.102,iron);
    tube([[-.66,1.25,-.23],[.15,1.25,-.23]],.073,zinc);
  }
  if(kind==='profiles'||kind==='flats'){
    // Dressed bundles on transverse dunnage. Offset the exposed ends and
    // keep the steel straps aligned with the outside of each bundle.
    const flat=kind==='flats',a=w/2-.12,jobs=flat?2:3,layers=1+variation;
    bed(a*.69,d*.48);
    for(let j=0;j<layers;j++){
      const lo=.16+j*.51;
      if(j)for(const x of [-a*.69,a*.69])box(x-.087,x+.087,lo-.107,lo,-d*.466,d*.466,wood,plank);
      for(let i=0;i<jobs;i++){
        const span=(d-.19)/jobs,v=-d/2+.095+span*i,l=-a+((i+j*9)%4)*.067,r=a-(j+i*j)%3*.083;
        const mat=[slate,lead,iron,rust,slate,dark][(i+variation*2+3*j)%6];
        box(l,r,lo,lo+.406,v,v+span-.052,mat,tint(mat,1.16));
      }
    }
    close(({bar,face,box})=>{
      for(let j=0;j<layers;j++)for(let i=0;i<jobs;i++){
        const span=(d-.19)/jobs,v=-d/2+.095+span*i,l=-a+((i+j*9)%4)*.067,r=a-(j+i*j)%3*.083,lo=.16+j*.51;
        const top=lo+.406, side=v+span-.052;
        for(const x of [-a*.45,a*.45]){
          for(const t of [v-.006,side+.006])bar([x,lo,t],[x,top+.008,t],.059,.019,dark);
          box(x-.039,x+.039,top,top+.018,v,side,dark,iron);
        }
        for(const x of [l-.006,r+.006]){
          for(let k=1;k<(flat?5:2);k++)bar([x,lo+k*(flat?.08:.197),v],[x,lo+k*(flat?.08:.197),side],.016,.016,dark);
          if(!flat)for(const t of [.17,.34,.51])bar([x,lo,v+t],[x,top,v+t],.02,.015,tar);
        }
        if(!i||i===jobs-1)for(const y of flat?[.08,.16,.24,.32]:[.201])
          face(l,r,lo+y-.008,lo+y+.008,i?side+.004:v-.004,tar);
        if(!flat&&j===layers-1)for(const t of [.17,.34,.51])bar([l,top+.012,v+t],[r,top+.012,v+t],.018,.018,dark);
      }
    });
  }
  if(kind==='rolls'){
    bed(1.63,1.47,.38);
    for(const v of [-.71,.71]){
      const y=1.014;
      for(const x of [-1.64,1.64])for(const k of [-1,1]){
        const z=v+k*.571;
        box(x-.19,x+.19,.33,.704,z-.108,z+.108,rust,plank);
      }
      tube([[-3.11,y,v],[3.11,y,v]],.243,lead,12);
      tube([[-2.06,y,v],[2.06,y,v]],.632,v>0?slate:iron,14);
      for(const j of [-1,1]){
        const x=j*2.06;
        tube([[x,y,v],[j*2.31,y,v]],.38,iron,12);
        tube([[j*2.35,y,v],[j*2.69,y,v]],.28,zinc,12);
      }
      close(({tube})=>{
        for(let k=-4;k<=4;k++){
          const x=k*.447;
          tube([[x-.133,y,v],[x+.133,y,v]],.663,v>0?lead:rust,16);
        }
      });
    }
  }
  if(kind==='springs'){
    // Leaf springs nested in two stillages, dark finish, eyes outwards.
    for(const x of [-1,1]){
      const R=variation===1?.19:.24, paint=variation===1?c('#383c40'):iron;
      for(const a of [-.57,.57])box(x+a-.09,x+a+.09,-.16,.218,-.98,.98,brown,plank);
      for(const z of [-.97,.97]){
        box(x-.98,x+.98,.19,.28,z-.061,z+.061,dark,iron);
        for(const a of [-.93,.93])box(x+a-.045,x+a+.045,.23,1.415,z-.045,z+.045,lead);
      }
      // Five facets define the lower leaf of the pack.
      const arc=(i,h,v)=>[x+i*.213,h+R*i*i/16,v];
      for(const v of [-.46,.46]){
        for(let i=-4;i<4;i++){
          const a=arc(i,.28,v),q=arc(i+1,.28,v);
          bar([a[0],a[1]+.417,v],[q[0],q[1]+.417,v],.817,.816,paint);
        }
      }
      close(({bar,box,tube})=>{
        for(const v of [-.93,.93]){
          for(let j=1;j<=5;j++)for(let i=-4;i<4;i++){
            bar(arc(i,.275+.165*j,v),arc(i+1,.275+.165*j,v),.033,.048,j===5?lead:tar);
          }
        }
        for(const s of [-1,1]){
          for(let j=0;j<5;j++){
            const y=.34+R+.168*j;
            tube([[x+.847*s,y,-.893],[x+.847*s,y,.893]],.062,slate,7);
          }
          const u=x+s*.46;
          box(u-.049,u+.049,1.137,1.177,-.947,.947,lead,zinc);
          for(const v of [-.94,.94])bar([u,.27,v],[u,1.155,v],.062,.047,zinc);
        }
        for(let j=0;j<10;j++){
          const z=-.839+j*.184;
          for(let i=-4;i<4;i++)bar(arc(i,1.115,z),arc(i+1,1.115,z),.152,.036,j%3?iron:slate);
        }
      });
    }
  }
  if(kind==='slag'){
    // Broken irregular cast blocks in low-sided skips by the store.
    const rim=variation===2?slate:rust;
    box(-2.51,2.51,-.17,.13,-1.08,1.08,dark,mud);
    for(const f of [-1,1]){
      box(-2.54,2.54,.085,.79,f*1.06-.062,f*1.06+.062,rim,lead,'sheet');
      box(f*2.44-.07,f*2.44+.07,.07,.78,-1.055,1.055,iron,lead);
      for(const x of [-2.41,-1.19,0,1.19,2.41])
        bar([x,.04,f*1.134],[x,.794,f*1.134],.11,.11,iron);
    }
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const [a,q,z1]=p(-1.874+i*.924,.65,-.49+j*.98);
      const l=(i*7+j*3+variation*2)%5;
      shell(batch,a,z1,q-.49,q+.17+l*.097,.535,.411,tint(tar,1.16+.275*l),6+l%2);
    }
    close(({b})=>{
      for(let i=0;i<16;i++){
        const [x0,h0,z0]=p(-1.67+i%4*1.11+.14*(i%2),.734+(i*3%5)*.08,-.73+.484*Math.floor(i/4));
        shell(b,x0,z0,h0-.244,h0+.17,.25,.11,tint(slate,.72+.21*(i%4)),5);
      }
    });
  }
  if(kind==='gear'){
    // Wheel on timber chocks beside the roll stock (A. Belenkiy, 022).
    const radius=1.533,cy=1.657,x=1.76;
    const rim=(u,a,r)=>p(u,cy+r*Math.cos(a),r*Math.sin(a));
    for(const q of [1.66,-1.13])box(q-.48,q+.48,.02,q>0?.121:.42,-1.08,1.08,brown,plank);
    for(const v of [-.91,.91])box(1.26,2.16,.101,.44,v-.117,v+.117,plank);
    tube([[-2.29,cy,0],[2.27,cy,0]],.336,iron,12);
    tube([[-1.76,cy,0],[.41,cy,0]],.844,mud,16);
    tube([[1.26,cy,0],[2.19,cy,0]],.531,rust,14);
    for(const f of [-1,1]){
      box(-1.61,-.78,.37,.976,f*.57-.116,f*.57+.116,iron);
      const edge=f<0?-1.84:.31;
      tube([[edge,cy,0],[edge+.21,cy,0]],.923,slate,16);
    }
    for(let j=0;j<6;j++){
      const a=(j+.265)*Math.PI/3;
      bar([x,cy+.4*Math.cos(a),.4*Math.sin(a)],[x,cy+1.41*Math.cos(a),1.41*Math.sin(a)],.292,.294,iron);
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,k=(i+1)*Math.PI/16;
      for(const r of [radius,radius-.197])
        batch.quad(rim(x-.297,a,r),rim(x+.297,a,r),rim(x+.297,k,r),rim(x-.297,k,r),r===radius?lead:dark);
      for(const s of [x-.297,x+.297])
        batch.quad(rim(s,a,radius),rim(s,k,radius),rim(s,k,radius-.197),rim(s,a,radius-.197),iron);
    }
    close(({b,tube})=>{
      tube([[2.26,cy,0],[2.3,cy,0]],.223,tar);
      for(let i=0;i<52;i++){
        const a=i*Math.PI/26,r=radius+.088;
        b.quad(rim(x-.284,a,r),rim(x+.284,a,r),rim(x+.284,a+.062,r),rim(x-.284,a+.062,r),lead);
        for(const w of [a,a+.062])b.quad(rim(x-.284,w,r),rim(x+.284,w,r),rim(x+.284,w,radius-.02),rim(x-.284,w,radius-.02),iron);
      }
    });
  }
  if(kind==='truck'){
    const frame=(s,q,y)=>p(.94*s,.94*y,q);
    const body={paint:c('#5e6c5b'),cabSide:-1};
    drawVehicle(batch,'kamazFlat',frame,body,false);
    close(({b})=>drawVehicle(b,'kamazFlat',frame,body,true));
  }
  if(kind==='ties'){
    bed(1.27,1.42,.16);
    for(let j=0;j<5-variation;j++)for(let i=0;i<6;i++){
      const off=-1.17+i*.471,y=.16+j*.236,o=.028*((j*4+i*3)%9-4);
      box(-1.8+o,1.8+o,y,y+.228,off-.221,off+.221,(i+j)%3===0?iron:dark,mud);
      for(const k of [-.77,.77])box(k-.14+o,k+.14+o,y+.22,y+.249,off-.117,off+.117,rust);
    }
  }
}

// Transverse links west of the probable smelting hall. Distinct traces in
// the June 2008 and August 2010 overheads. The web steel and pipe sections
// are a reconstruction. The two spans share the access road underneath.
function ferroCrossings(batch,details,at,collision){
  const angle=-29.3*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
  const world=(u,z)=>[-239.5+u*co-z*si,-666.8+u*si+z*co];
  const datum=at(...world(45.7,30));
  const p=(u,y,z)=>{const [x,v]=world(u,z);return [x,datum+y,v];};
  const {box,bar,tube,face,rail}=on(batch,p);
  const grille=c('#726354'),oxide=c('#86543e'),clad=c('#897a69');
  function portal(x,l,r,h){
    for(const z of [l,r]){
      const base=at(...world(x,z))-datum;
      box(x-.56,x+.56,base-.24,base+.94,z-.55,z+.55,lead,zinc,'concrete');
      collision?.insert([[world(x-.51,z-.51),world(x+.51,z-.51),world(x+.51,z+.51),world(x-.51,z+.51)]]);
      for(const u of [x-.32,x+.32])bar([u,base+.83,z],[u,h,z],.139,.177,iron);
      for(let j=0;j<5;j++){
        const s=j%2?.32:-.32,b=base+.94,d=(h-b)/5;
        bar([x+s,b+j*d,z],[x-s,b+(j+1)*d,z],.087,.095,slate);
      }
      const d=z===r?-1:1;
      bar([x,h-1.84,z],[x,h-.14,z+1.43*d],.166,.185,iron);
    }
    bar([x,h-.13,l-.51],[x,h-.13,r+.51],.41,.26,iron);
    bar([x,h-1.78,l],[x,h-1.78,r],.17,.172,iron);
  }
  for(const u of [62.31,80.77])portal(u,7.41,14.94,8.335);
  for(const u of [55.08,65.28,81.64,88.01])portal(u,42.37,47.08,6.24);
  // Three parallel runs and inspection walk. No free ends on either face.
  for(const v of [7.69,14.99]){
    for(const h of [8.44,10.87])bar([59.45,h,v],[85.69,h,v],.177,.205,iron);
    for(let i=0;i<12;i++){
      const x=59.52+i*2.18;
      bar([x,i%2?10.87:8.45,v],[x+2.18,i%2?8.45:10.87,v],.127,.124,grille);
    }
  }
  for(let i=0;i<=6;i++){
    const x=59.67+i*4.26;
    bar([x,8.55,7.37],[x,8.55,16.06],.164,.22,iron);
    bar([x,10.97,7.61],[x,10.97,15.13],.127,.135,lead);
  }
  for(const [z,r,k] of [[8.98,.81,oxide],[11.37,.931,lead],[13.67,.7,grille]]){
    const y=8.67+r;
    tube([[59.48,y,z],[85.84,y,z]],r,k,14);
    for(const x of [60.55,66.21,71.82,77.48,83.21,84.82])
      tube([[x-.078,y,z],[x+.078,y,z]],r+.086,iron,14);
    for(const x of [59.74,85.39])box(x-.16,x+.16,8.21,10.89,z-1.14,z+1.14,slate);
  }
  box(59.41,85.63,8.58,8.71,14.91,16.02,dark,slate);
  rail(59.68,85.34,8.71,15.97,iron);
  const x0=50.32,x1=90.59;
  // Lower enclosure and paired lands at either end. The walking/drive
  // surface beneath is continuous from the cross streets to the rail gate.
  box(43.41,50.91,7.39,10.28,41.17,48.48,clad,iron,'sheet');
  box(43.22,51.16,10.28,10.55,40.94,48.69,iron,lead);
  box(90.09,90.62,5.94,10.24,41.73,47.61,slate);
  box(x0,x1,6.24,9.41,42.01,47.35,clad,lead,'sheet');
  for(const [v,u] of [[41.86,44.68],[47.53,44.68]]){
    batch.quad(p(x0,9.384,v),p(x1,9.384,v),p(x1,9.84,u),p(x0,9.84,u),grille);
    for(const y of [6.35,9.41])bar([x0,y,v],[x1,y,v],.216,.22,iron);
    for(let i=0;i<=12;i++){
      const x=x0+i*(x1-x0)/12;
      bar([x,6.33,v],[x,9.37,v],.161,.125,iron);
      if(i===12)break;
      face(x+.4,x+2.95,7.7,8.96,v,dark);
      for(let j=0;j<3;j++)face(x+.448+j*.84,x+1.227+j*.84,7.77,8.91,v+(v<44?-.023:.023),i%4?slate:iron,'glass');
      if(i%3===1)bar([x,6.35,v],[x+3.25,9.33,v],.127,.114,iron);
    }
  }
  // Short flue elbows between the two lower roofs and the foot of the stack.
  for(const [v,sign,r,y,k] of [[20.77,1,1.39,7.32,oxide],[38.42,-1,1.01,4.31,slate]]){
    const x=45.735;
    tube([[x,y,v],[x,y,30.01-1.18*sign]],r,k,14);
    for(const z of [v+1.1*sign,30.02-3*sign])
      tube([[x,y,z-.118],[x,y,z+.118]],r+.097,iron,14);
    box(x-r-.31,x+r+.31,y-r-.29,y+r+.29,v-.51,v+.52,grille,lead,'brick');
  }
  details.add(p(61,9,17),b=>{
    const {box,bar,rail}=on(b,p);
    const wall=on(b,(s,h,d)=>p(59.57+d,h,s));
    wall.ladder(15.49,1.92,8.71,.627,iron);
    for(const x of [62.3,80.77])for(const y of [1.12,1.58,2.06])
      for(const z of [7.41,14.94])box(x-.31,x+.31,y,y+.171,z-.12,z+.12,gold);
    for(const x of [64.81,80.73]){
      bar([x,7.94,11.4],[x,7.51,11.4],.078,.071,dark);
      box(x-.21,x+.21,7.42,7.62,11.13,11.67,iron,slate);
      box(x-.16,x+.16,7.351,7.427,11.21,11.58,white);
    }
    for(const z of [41.35,48.18])rail(43.61,50.67,10.54,z,iron);
  });
}


// The northern pad and spacing of all six vessels follow the individual
// tank footprints. The interconnecting equipment on this pad is schematic.
function receivers(batch,details,at,collision,tanks){
  if(tanks.length!==6)return;
  const a=-30.1*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
  const h=at(-333.5,-887),w=(u,v)=>[-336.5+co*u-si*v,-893+si*u+co*v];
  const p=(u,y,v)=>{const [x,z]=w(u,v);return [x,h+y,z]};
  const across=(v,y,u)=>p(u,y,v);
  const {bar,tube,box}=on(batch,p);
  const deck=4.78;
  for(const t of tanks){
    const g=at(t.x,t.z),r=t.diameter/2;
    const u=(t.x+336.5)*co+(t.z+893)*si,v=-(t.x+336.5)*si+(t.z+893)*co;
    const colour=u<2?lead:slate;
    shell(batch,t.x,t.z,g-.22,g+.34,r+.12,r+.12,lead,24);
    for(const [k,d] of [[.32,.16],[2,.091],[3.88,.161]])
      shell(batch,t.x,t.z,g+k,g+k+d,r+.055,r+.055,colour,24);
    shell(batch,t.x,t.z,g+4.26,g+4.66,.441,.441,iron,12);
    shell(batch,t.x,t.z,g+4.63,g+4.73,.505,.505,zinc,12);
    // Top bends run from each row towards a common return. Keep the
    // narrow central passage and both sides of the stair free.
    const delta=u<2?-1:1,x=u+.93*delta,height=deck+.61;
    tube([[x,g-h+4.17,v],[x,height,v]],.10,iron);
    tube([[x,height,v],[x,height,v+.74],[x+delta*.57,height,v+1.04],
      [delta<0?-2.98:8.91,height,v+1.04]],.108,colour);
    for(const q of [-1,1])bar([u+.75*q,g-h+4.12,v],[u+.75*q,deck-.1,v],.138,.14,iron);
    collision?.insert([Array.from({length:12},(_,i)=>w(u+r*Math.cos(i*Math.PI/6),v+r*Math.sin(i*Math.PI/6)))]);
    details.add(p(u,5,v),b=>{
      const {bar,tube}=on(b,p);
      for(const f of [-1,1])for(let i=0;i<3;i++)
        bar([u-.31,g-h+1.61+i*.24,v+2.501*f],[u+.31,g-h+1.61+i*.24,v+2.501*f],.065,.059,iron);
      tube([[x,height-.195,v],[x,height-.109,v]],.177,iron,10);
      for(let i=0;i<6;i++){
        const angle=i*Math.PI/3;
        const [s,bh,z]=p(u+.387*Math.cos(angle),g-h+4.73,v+.387*Math.sin(angle));
        shell(b,s,z,bh,bh+.06,.038,.038,dark,5);
      }
    });
  }
  const slab=(l,r,a,b)=>{
    box(l,r,-.29,.514,a,b,lead,zinc,'concrete');
    collision?.insert([[w(l,a),w(l,b),w(r,b),w(r,a)]]);
  };
  for(const u of [-3.27,9.34])slab(u-.129,u+.129,-3.8,17.46);
  for(const v of [-3.8,17.46])slab(-3.41,9.48,v-.14,v+.14);
  for(const u of [-2.98,8.91]){
    const y=deck+.61;
    tube([[u,y,-1.12],[u,y,17.04]],.138,iron);
    for(const v of [-1.04,5.47,12.61,16.82]){
      box(u-.164,u+.164,.09,.48,v-.163,v+.163,lead);
      bar([u,.4,v],[u,y,v],.133,.143,iron);
      bar([u-.231,y-.194,v],[u+.231,y-.19,v],.159,.106,lead);
    }
    tube([[u,y+.08,-1.12],[u,y+.08,-.966]],.19,lead);
    tube([[u,y,17.01],[u,1.19,17.01]],.139,slate);
  }
  tube([[-2.98,1.19,17.01],[8.91,1.19,17.01]],.14,iron);
  tube([[8.91,1.19,17.01],[8.91,1.19,21.08]],.14,lead);
  const walkway=on(batch,across);
  walkway.box(-.9,16.33,deck-.216,deck,2.11,3.61,iron,lead);
  for(const v of [0,6.82,13.87]){
    box(.56,5.14,deck-.22,deck,v-.68,v+.68,slate,lead);
    for(const u of [2.21,3.5])bar([u,deck-.233,v],[u,deck-.252,v+1.56],.115,.116,iron);
  }
  for(const u of [2.26,3.46]){
    bar([u,.19,21.08],[u,deck-.16,16.07],.156,.189,slate);
    bar([u,.11,16.08],[u,deck-.08,16.08],.137,.14,iron);
  }
  for(let j=0;j<21;j++){
    const v=21-j*.235,t=.152+(j+1)*(deck-.152)/21;
    box(2.18,3.54,t-.117,t,v-.24,v+.04,iron,zinc);
  }
  details.add(p(2.86,deck,7),b=>{
    const {bar,rail}=on(b,p);
    const along=on(b,across);
    for(const u of [2.18,3.54]){
      for(const [v,z] of [[.68,6.14],[7.5,13.19],[14.55,16.28]])along.rail(v,z,deck,u,iron);
      for(let j=0;j<5;j++){
        const v=21-j*1.2,y=.34+(deck-.34)*j/4;
        bar([u,y,v],[u,y+1.02,v],.066,.066,iron);
      }
      for(const dh of [.52,1.02])bar([u,.34+dh,21],[u,deck+dh,16.2],.063,.059,iron);
    }
    rail(2.18,3.54,deck,-.78,iron);
    for(const v of [0,6.82,13.87])
      for(const f of [-.636,.636])for(const [x,t] of [[.57,2.17],[3.55,5.11]])
        rail(x,t,deck,v+f,iron);
  });
}


// Roof outlines already visible in 2008. Positions projected from the
// later street panoramas, so do not label individual stacks as kilns.
export function stackGroup(batch,details,at,stacks=[]){
  const co=.8695,si=-.4939;
  for(const t of stacks){
    const h=at(t.x,t.z),p=(u,y,v)=>[t.x+co*u-si*v,h+y,t.z+si*u+co*v];
    const {box,bar,tube}=on(batch,p),top=t.height;
    box(-1.43,1.43,14.49,17.65,-1.48,1.48,slate,lead,'sheet');
    box(-1.54,1.54,17.66,17.85,-1.59,1.59,iron,zinc);
    for(const f of [-1,1]){
      for(const u of [-1.19,1.19])bar([u,17.68,f*1.21],[u*.31,22.3,f*.31],.132,.153,slate);
      bar([-1.09,18.92,f*.985],[1.09,18.92,f*.985],.113,.13,iron);
      bar([f*1.09,18.92,-.985],[f*1.09,18.92,.985],.113,.13,iron);
    }
    for(const k of [18.02,22.33,25.67,28.62,top-.31])
      shell(batch,t.x,t.z,h+k,h+k+.161,.592,.592,k===28.62?lead:iron,12);
    shell(batch,t.x,t.z,h+top,h+top+.036,.501,.501,tar,14);
    details.add(p(0,24,0),b=>{
      const {rail,bar}=on(b,p),cross=on(b,(v,y,u)=>p(u,y,v));
      for(const v of [-1.46,1.46]){
        rail(-1.42,1.41,17.855,v,iron);
        cross.rail(-1.46,1.46,17.855,v,iron);
      }
      for(const u of [-.275,.275]){
        bar([u,19.78,.86],[u,top-.84,.86],.059,.061,slate);
        for(let y=20;y<top-1.12;y+=2.48)bar([u,y,.39],[u,y,.86],.054,.053,slate);
      }
      for(let y=19.86;y<top-.79;y+=.336)bar([-.284,y,.86],[.284,y,.86],.04,.044,lead);
    });
  }
}


// Red lattice portals west of the pouring bays. Two lines of shadows on
// the 2010 and 2013 plans, the front ties and the walk in Russos 010.
function duplexWest(batch,details,at,collision){
  const angle=-29.2*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
  const world=(u,v)=>[-505.4+u*co-v*si,124.8+u*si+v*co];
  const datum=at(...world(-13.6,-24));
  const p=(u,y,z)=>{const [x,v]=world(u,z);return [x,datum+y,v];};
  const left=-27.91,right=-14.53, spans=[-75.11,-51.36,-26.4], top=18.38;
  const oxide=c('#873d2e'), joints=c('#5f2b20'), web=c('#833a2c');
  const {box,bar}=on(batch,p);
  const obstacle=(u,v,x,z)=>collision?.insert([[world(u,v),world(x,v),world(x,z),world(u,z)]]);
  obstacle(-8.63,-28.76,.014,-14.73);
  obstacle(-5.73,-14.74,-.37,-13.17);
  for(const z of spans){
    for(const x of [left,right]){
      const g=at(...world(x,z))-datum;
      obstacle(x-.95,z-.93,x+.95,z+.93);
      box(x-.96,x+.96,g-.22,g+.66,z-.94,z+.94,lead,zinc,'concrete');
      box(x-.86,x+.86,g+.62,g+.92,z-.792,z+.792,joints,iron);
      for(const a of [-1,1])for(const b of [-1,1]){
        const X=x+a*.632,Z=z+b*.526;
        bar([X,g+.92,Z],[X,top-.16,Z],.209,.208,oxide);
      }
      const dy=(top-1.99-g)/8;
      for(let i=0;i<8;i++){
        const y=g+.89+dy*i;
        for(const a of [-1,1]){
          const t=(i%2?.632:-.632)*a;
          bar([x-t,y,z+a*.52],[x+t,y+dy,z+a*.52],.147,.151,web);
          bar([x+.626*a,y,z+t*.83],[x+.626*a,y+dy,z-t*.83],.124,.117,web);
          if(i%2===0){
            bar([x-.64,y,z+a*.527],[x+.64,y,z+a*.527],.161,.154,oxide);
            bar([x+.632*a,y,z-.53],[x+.632*a,y,z+.53],.154,.154,oxide);
          }
        }
      }
      box(x-.92,x+.92,top-1.49,top-.92,z-.87,z+.87,joints,oxide);
    }
    const end=z===spans[0]?-5.76:.32;
    box(left-.93,right+.82,top-1.24,top-.04,z-.364,z+.364,oxide,iron,'sheet');
    for(const h of [top-1.26,top-.04])
      bar([left-.95,h,z],[right+.79,h,z],1.04,.162,joints);
    for(const v of [z-.55,z+.55]){
      for(const y of [top-1.64,top-.17])bar([right,y,v],[end,y,v],.194,.196,joints);
      for(let j=0;j<8;j++){
        const x=right+(end-right)*j/8,y=j%2?top-.18:top-1.64;
        bar([x,y,v],[x+(end-right)/8,j%2?top-1.64:top-.18,v],.169,.148,oxide);
      }
    }
    box(right-.79,end,top-.19,top,z-.89,z+.89,iron,lead);
    box(end-.64,end,top-2.01,top+.23,z-1.06,z+1.06,slate);
    details.add(p(right,top,z),b=>{
      const {bar,rail}=on(b,p);
      for(const f of [-1,1]){
        const v=z+f*.781;
        rail(right+.33,end-.38,top,v,joints,1.96);
        for(let j=1;j<7;j++){
          const x=left+j*(right-left)/7;
          bar([x,top-1.25,z+.374*f],[x,top-.03,z+.374*f],.131,.104,joints);
        }
      }
    });
  }
  for(const x of [left,right]){
    const a=spans[0]-.8,b=spans[2]+.73;
    box(x-.371,x+.371,top-1.16,top-.1,a,b,oxide,iron,'sheet');
    for(const y of [top-1.11,top-.08])
      box(x-.611,x+.611,y-.083,y+.111,a,b,joints,oxide);
    box(x-.078,x+.078,top,top+.18,a,b,iron,lead);
    details.add(p(x,top,-51),near=>{
      const across=on(near,(s,h,q)=>p(q,h,s));
      across.rail(a,b,top,x-.5,joints,2.33);
      for(let i=1;i<22;i++){
        const z=a+i*(b-a)/22;
        for(const f of [-1,1])across.bar([z,top-1.04,x+f*.393],[z,top-.17,x+f*.393],.103,.116,joints);
      }
    });
  }
  details.add(p(right,9,-26.41),b=>{
    const {ladder,bar}=on(b,(u,y,v)=>p(u,y,spans[2]+.45+v));
    ladder(right,1.64,top,.657,iron);
    for(let y=2.24;y<17;y+=2.62)
      bar([right-.46,y,.72],[right+.46,y,.72],.089,.094,lead);
  });
}