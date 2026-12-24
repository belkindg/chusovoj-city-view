// Lenina 9A, the rear sports wing, the kindergarten on Shkolnaya and the
// branch library across the road. Ornament follows the school survey photos.
import {plane,block,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,window,label,steps,skin} from './ne_pol_houses.js';
import {base,cover,entry,drain,trim,gable,site,grid,white,zinc,steel,glass,xz} from './west_kalino_forms.js';

const rose=col('#e0a3bc'),light=col('#f7f3ed'),concrete=col('#858584'),tile=col('#704441');
function offset(f,d,Y){
  return wallFrame(xz(f.point(0,0,d)),xz(f.point(f.length,0,d)),Y);
}
function quoin(c,f,u,width,h,d=0){
  const l=u-width/2,r=u+width/2;
  for(let i=0;i<15;i++){
    const y=.69+i*(h-1.04)/15;
    block(c.detail,f,l,r,y,y+.36,d-.01,d+.118,light);
    plane(c.fine,f,l,r,y-.047,y,d+.017,col('#b58299'));
  }
}
function panel(c,f,u,level=0,wide=false){
  const w=wide?1.58:1.42,h=level?2.07:2.04,y=level?5.18:1.51;
  const l=u-w*.5,r=u+w*.5;
  plane(c.detail,f,l-.059,r+.06,y-.06,y+h+.076,.028,col('#735d66'));
  window(c,f,u,y,w,h,Math.round(u*3)+level,{trim:light,civic:true});
  if(!level){
    plane(c.detail,f,l-.05,r+.05,3.79,4.87,.043,col('#c68eaa'));
    plane(c.detail,f,l+.104,r-.104,3.87,4.78,.084,light);
  }
}
function row(c,f,centres,h,door=-1){
  for(const u of centres){
    panel(c,f,u,1);
    if(u!==door)panel(c,f,u,0);
  }
  for(let i=1;i<centres.length;i++){
    const u=(centres[i]+centres[i-1])/2;
    block(c.detail,f,u-.301,u+.301,.68,h-.31,-.011,.105,light);
    plane(c.fine,f,u-.332,u-.312,.69,h-.32,.02,col('#be889e'));
  }
}
function cornice(c,f,h,d=0){
  const w=f.length;
  for(const [y,a,t]of [[.43,.102,.126],[.27,.17,.091],[.12,.257,.173]])
    block(c.detail,f,-.028,w+.027,h-y,h-y+t,d-.025,d+a,light);
  block(c.detail,f,-.08,w+.08,h-.044,h+.088,d+.015,d+.296,tile);
}
export function school(c,b,Y){
  const p=b.p,h=b.height,F=base(c,p,Y,h,rose,c.plaster,.68,concrete),f=F[7];
  // A single long transverse roof overlaps the two hipped ends of the U.
  const {rect}=grid(site(-11743.3,4720.5,Y,24));
  cover(c,rect(0,-15.8,40,15.8),Y+h+.035,2.52,tile);
  cover(c,rect(0,-26.5,11.2,18.79),Y+h,2.22,tile);
  cover(c,rect(28,-26.5,12,18.79),Y+h,2.23,tile);
  for(const side of F)cornice(c,side,h);

  // The entrance pediment sits over a shallow central projection. Pilasters
  // running between both floors frame the recessed panels below the windows.
  for(const a of [0,4.04,34.76,38.81])quoin(c,f,a+.59,1.18,h);
  row(c,f,[6.54,9.11,11.68],h);
  row(c,f,[28.32,30.89,33.46],h);
  block(c.b,f,13.09,26.91,.64,h,-.04,.266,rose);
  block(c.b,f,13.08,26.92,-.08,.68,.004,.281,concrete);
  const front=offset(f,.266,Y);
  for(const a of [13.41,26.59])block(c.detail,front,a-.32,a+.32,.68,h-.21,-.012,.115,light);
  row(c,front,[14.92,17.46,20,22.54,25.08],h,20);
  for(const [t,d]of [[.42,.14],[.27,.22],[.13,.31]])
    block(c.detail,front,12.96,27.04,h-t,h-t+.155,-.03,d,light);
  gable(c,front,20,h-.02,14.16,2.22,.32,7.56,rose,tile,light);
  for(const s of [-1,1]){
    beam(c.detail,front.point(20+s*6.4,h+.11,.411),front.point(20,h+2.06,.411),.092,.124,light);
    beam(c.fine,front.point(20+s*5.48,h+.18,.382),front.point(20,h+1.82,.382),.057,.081,col('#ce90aa'));
  }
  entry(c,front,20,1.69,2.47,.52,2.88,{width:7.11,landing:1.74,paint:'#453e37',lower:'#5e5145'});
  block(c.detail,front,18.75,21.25,3.08,3.19,.025,.192,light);
  label(c,front,20,4.07,.097,'ШКОЛА 74',1.21,.58,'#8a3b34','#f8da97');
  const flag=front.point(21.03,5.31,1.5);
  beam(c.fine,front.point(21.03,4.33,.22),flag,.037,.037,zinc);
  for(const [i,color]of [white,col('#385d94'),col('#b33437')].entries()){
    const corner=(t,y)=>[flag[0]+.42*t,flag[1]-.153*(y+i)-.24*t,flag[2]+.53*t];
    c.fine.quad(corner(0,0),corner(1,0),corner(1,1),corner(0,1),color);
  }
  // Narrow staircase risalit with independent attic window on Shkolnaya.
  const west=F[0],r=10.87;
  for(const u of [.59,west.length-.59])quoin(c,west,u,1.18,h);
  row(c,west,[2.24,4.87,7.5],h);
  row(c,west,[14.75,17.87,20.99,24.11],h);
  block(c.b,west,r-1.93,r+1.93,-.12,.68,-.024,.325,concrete);
  block(c.b,west,r-1.93,r+1.93,.68,h+1.37,-.024,.32,rose);
  const side=offset(west,.32,Y);
  for(const u of [r-1.44,r+1.44])quoin(c,side,u,.985,h+.29);
  panel(c,side,r,1);
  entry(c,side,r,1.32,2.38,.48,1.75,{width:2.32,paint:'#dcded7',lower:'#c7cac6'});
  block(c.detail,side,r-2.02,r+2.02,h-.13,h+.045,.019,.197,light);
  gable(c,side,r,h+1.32,4.29,.87,.159,4.12,rose,tile,light);
  for(const u of [r-1.55,r+1.55])block(c.detail,side,u-.34,u+.34,h,h+1.36,-.01,.077,light);
  window(c,side,r,h+.19,.68,.92,8,{trim:light,sashes:1});
  label(c,f,1.08,3.21,.136,'ЛЕНИНА 9А',1.14,.246);
  // Facing the rear courtyard and the playing field.
  for(const i of [1,2,3,4,5,6]){
    const s=F[i],n=i===6?8:Math.round(s.length/3.13);
    if(i===1)continue; // covered link to the gym
    for(let n0=0;n0<n;n0++){
      const u=s.length*(n0+.5)/n;
      for(const j of [0,1])window(c,s,u,1.52+3.63*j,1.49,2.02,i*53+n0+j,{trim:light,civic:i===6});
    }
    if(i===6)for(const q of [.48,s.length-.48])quoin(c,s,q,.95,h);
    drain(c,s,.34,h,.227);
  }
  for(const [u,w]of [[17.89,.5],[22.11,.5]]){
    block(c.detail,f,u-w/2,u+w/2,-.18,1.91,11.77,12.24,light);
    block(c.detail,f,u-.32,u+.32,1.85,1.99,11.69,12.31,concrete);
  }
}

export function gym(c,b,Y){
  const h=b.height,p=b.p,F=base(c,p,Y,h,b.wall,c.brick);
  const f=site(-11743.3,4720.5,Y,24),{rect}=grid(f);
  cover(c,rect(-20,-55,50,12),Y+h,1.72,b.roof,'gable',col(b.wall));
  cover(c,rect(-20,-46,20,7),Y+h-.083,.91,b.roof);
  cover(c,rect(0,-45,10.3,18.5),Y+h-.061,1.38,b.roof);
  for(const [i,s]of F.entries()){
    trim(c,s,h,zinc);
    if(i===7)continue;
    const w=s.length,n=Math.floor(w/(i===4?3.62:3.29));
    for(let j=0;j<n;j++){
      const u=w*(j+.5)/n;
      if(i===2&&j===1)entry(c,s,u,1.53,2.3,.44,1.88,{shade:steel});
      else if(i===4||i===6||i===2)
        window(c,s,u,2.36,2.05,2.48,i*53+j,{sashes:3,trim:white});
      else if(i===0||i===1)window(c,s,u,1.23,1.37,1.86,i*8+j);
    }
  }
  // The covered passage reaches the north wall of the main block.
  block(c.b,f,.04,10.23,.13,h-.05,26.38,27.05,col(b.wall));
}

export function kindergarten(c,b,Y){
  const h=b.height,F=base(c,b.p,Y,h,b.wall,c.brick,.61),s=F[5];
  const {rect}=grid(site(-11764.4,4540.6,Y,29.5));
  cover(c,rect(0,-12,39,12),Y+h,1.37,b.roof);
  cover(c,rect(0,-18.6,8.5,12),Y+h-.05,.90,b.roof);
  for(const [i,f]of F.entries()){
    trim(c,f,h,steel,.41);
    block(c.detail,f,.012,f.length-.012,3.084,3.194,.017,.117,concrete);
    const n=i===5?12:Math.floor(f.length/3.43);
    for(let j=0;j<n;j++){
      const u=i===5?19.5+(j-5.5)*2.495:f.length*(j+.5)/n;
      for(let a=0;a<2;a++){
        if(i===5&&!a&&(j===5||j===6))continue;
        if(i===5&&a&&j!==11)skin(c.brick,f,u+.89,u+1.603,4.08,5.97,.021,'#b86445');
        window(c,f,u,1.03+a*3.03,1.73,1.74,i*19+j+a,{sashes:2,trim:white});
      }
    }
  }
  // Paired blue doors and one wide landing under the arched steel awning.
  const u=19.5,p=s.point;
  block(c.detail,s,u-2.425,u+2.425,.432,2.901,.013,.139,light);
  for(const v of [u-1.48,u+1.48]){
    plane(c.detail,s,v-.593,v+.593,.433,2.78,.149,steel);
    plane(c.detail,s,v-.527,v+.527,.472,2.732,.158,col('#606c7b'));
    block(c.fine,s,v+.37,v+.42,1.319,1.643,.164,.236,zinc);
  }
  steps(c,s,u,.445,5.96,2.89,{landing:1.59,rails:steel,deck:'#99917f'});
  const arc=(i,d)=>p(u+(i-5)*.611,2.916+.46*Math.sin(i*Math.PI/10),d);
  for(let i=0;i<10;i++){
    c.detail.quad(arc(i,.04),arc(i+1,.04),arc(i+1,1.899),arc(i,1.899),zinc);
    beam(c.fine,arc(i,1.9),arc(i+1,1.9),.062,.087,steel);
    beam(c.fine,arc(i,1.9),arc(i,.07),.038,.061,steel);
    if(i)beam(c.fine,arc(i,1.9),p(u+(i-5)*.611,2.914,1.9),.046,.051,steel);
  }
  beam(c.detail,p(u-3.055,2.912,1.9),p(u+3.055,2.912,1.9),.075,.076,steel);
  for(const v of [u-2.837,u+2.837])
    beam(c.detail,p(v,.445,1.718),p(v,2.918,1.718),.061,.072,steel);
  label(c,s,u,2.391,.17,'ДЕТСКИЙ САД',1.47,.37,'#7c3a30');
  for(const v of [1.02,12.42,26.56,37.94])drain(c,s,v,h);
}

export function library(c,b,Y){
  const h=b.height,F=base(c,b.p,Y,h,b.wall,c.brick,.201,'#bebfb6'),f=F[0];
  const u=13.43,green=col('#28785e'),emerald=col('#409a72'),floor=col('#965441');
  cover(c,b.p,Y+h,2.07,b.roof);
  for(const [i,s]of F.entries()){
    trim(c,s,h,white,.286);
    const n=i%2?3:10;
    for(let j=0;j<n;j++){
      const v=i===0?u+(j-4)*2.95:s.length*(j+.5)/n;
      if(i===0&&j===4)continue;
      const paint=i===0&&(j===3||j===5)?white:green;
      window(c,s,v,1.034,1.32,1.97,31*i+j,{trim:paint,civic:true});
      block(c.fine,s,v-.827,v+.828,.911,.996,.03,.204,zinc);
    }
  }
  for(const a of [1.12,29.28])drain(c,f,a,h,.162);
  const p=f.point;
  entry(c,f,u,1.45,2.54,.28,2.73,{width:2.86,landing:2.18,paint:white,lower:'#dedfda',deck:'#97543c',edge:'#c18367'});
  label(c,f,u,3.202,.083,'БИБЛИОТЕКА 6',2.38,.379,'#853d31');
  for(const side of [-1,1]){
    const a=u+side*1.362;
    for(const d of [.22,1.034,2.061])block(c.detail,f,a-.059,a+.059,.241,3.712,d-.054,d+.061,emerald);
    block(c.detail,f,a-.071,a+.071,.284,1.39,.162,2.111,green);
    const l=a-(side>0?.403:.047);
    block(c.detail,f,l,l+.45,.251,1.409,2.004,2.179,emerald);
    block(c.detail,f,l-.051,l+.501,1.395,1.467,1.986,2.203,green);
    block(c.detail,f,l-.008,l+.065,1.422,3.562,2.023,2.117,emerald);
  }
  c.slate.quad(p(u-1.762,3.617,2.47),p(u+1.762,3.617,2.47),p(u+1.762,3.927,.007),p(u-1.762,3.927,.007),tile,
    [[0,0],[1.8,0],[1.8,1],[0,1]]);
  block(c.detail,f,u-1.78,u+1.78,3.48,3.622,2.326,2.484,floor);
  block(c.detail,f,u-1.78,u+1.78,3.412,3.489,2.318,2.493,white);
  // Low plaques at the flower beds beside the doors.
  for(const v of [u-3.94,u+4.92]){
    const [x,,z]=p(v,0,3.24),base=c.at(x,z)-Y;
    for(const d of [-.258,.258])beam(c.detail,p(v+d,base-.16,3.24),p(v+d,base+.776,3.24),.049,.043,green);
    block(c.detail,f,v-.408,v+.408,base+.649,base+1.091,3.209,3.267,white);
    for(const y of [.788,.862,.942])plane(c.fine,f,v-.302,v+.302,base+y,base+y+.038,3.271,tile);
  }
}

// Open ironwork along the school grounds, with the two gates folded
// parallel to their side posts. The gaps in the plan remain passable.
export function schoolFence(cell,plan){
  const metal=col('#414744');
  function span(a,b,gate=false){
    const c=cell(...a),f=wallFrame(a,b,0),w=f.length,p=f.point;
    const foot=(u,h,d=0)=>{
      const [x,,z]=p(u,0,d);
      return [x,c.at(x,z)+h,z];
    };
    const n=Math.max(1,Math.round(w/2.51));
    for(let i=0;i<=n;i++){
      const u=w*i/n;
      beam(c.detail,foot(u,-.158),foot(u,1.776),.077,.077,metal);
      if(i===n)continue;
      const v=w*(i+1)/n;
      for(const h of [.181,1.536])beam(c.detail,foot(u,h),foot(v,h),.057,.058,metal);
      const m=gate?10:11;
      for(let j=1;j<m;j++){
        const t=u+(v-u)*j/m;
        c.detail.quad(foot(t-.017,.178),foot(t+.017,.178),foot(t+.017,1.661),foot(t-.017,1.661),metal);
        c.fine.quad(foot(t,.178,-.014),foot(t,.178,.014),foot(t,1.661,.014),foot(t,1.661,-.014),metal);
        if(!gate||j%2)continue;
        for(let k=0;k<8;k++){
          const point=q=>foot(t+.095*Math.cos(q*Math.PI/4),1.394+.105*Math.sin(q*Math.PI/4));
          beam(c.fine,point(k),point(k+1),.018,.017,metal);
        }
      }
    }
  }
  for(const [type,p,,color]of plan.fences){
    if(type!=='custom'||color==='#f1f0dc')continue;
    for(let i=1;i<p.length;i++)span(p[i-1],p[i]);
  }
  for(const [type,p]of plan.wickets){
    if(type!=='custom')continue;
    const f=wallFrame(p[0],p[1],0),dir=f.nz<0?1:-1;
    for(const u of [0,f.length])span(xz(f.point(u,0)),xz(f.point(u,0,1.76*dir)),true);
  }
}
