// Kalino public grounds. Names, photographs and landscape references live in
// west_kalino_views.json. Objects smaller than map scale are representative.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {col,faceAt,skin,foundation} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {surface} from './west_yards.js';
import {grid,roundel,site,white,steel,zinc,xz} from './west_kalino_forms.js';

const stone=col('#565553'),wood=col('#926947'),red=col('#ad513a'),green=col('#348176'),
  blue=col('#457893'),amber=col('#e1ac57'),dark=col('#343a39');
function barrier(c,f,l,r,a,b){
  c.collision?.insert?.([[xz(f.point(l,0,a)),xz(f.point(r,0,a)),xz(f.point(r,0,b)),xz(f.point(l,0,b))]]);
}
export function memorial(c,b,Y){
  const f=faceAt(b.p,2,Y),u=f.length/2;
  block(c.b,f,-.134,f.length+.134,-.23,.245,-1.19,.092,stone);
  block(c.detail,f,-.153,f.length+.153,.226,.278,-1.212,.112,col('#83817d'));
  block(c.b,f,.069,f.length-.069,.278,b.height,-.795,-.226,stone);
  for(const x of [u-.005,u+.005])plane(c.detail,f,x,x+.006,.29,b.height,-.217,zinc);
  for(const h of [1.04,1.91])plane(c.detail,f,.069,f.length-.069,h,h+.009,-.215,zinc);
  block(c.detail,f,u-.302,u+.302,1.35,2.219,-.226,-.173,col('#252623'));
  roundel(c.fine,f,u,2.024,-.167,.13,col('#978972'),12);
  for(let i=0;i<5;i++){
    const corner=k=>f.point(u+.128*Math.sin(k*2*Math.PI/5),2.024+.128*Math.cos(k*2*Math.PI/5),-.148);
    c.fine.face(corner(i),corner(i+2),corner(i+3),endGold);
  }
  for(const [i,t]of ['ВЕЧНАЯ ПАМЯТЬ','ЗЕМЛЯКАМ','ПОГИБШИМ В ГОДЫ','ВЕЛИКОЙ','ОТЕЧЕСТВЕННОЙ','ВОЙНЫ','1941-1945'].entries())
    lettering(c.letters,f,t,u,1.847-i*.071,-.145,.028*t.length,.056,'#e7dec5');
}
const endGold=col('#dbc598');

function bench(c,x,z,d){
  const f=site(x,z,c.at(x,z),d);
  for(const u of [-.787,.787]){
    block(c.detail,f,u-.053,u+.053,-.237,.471,-.227,.184,steel);
    beam(c.detail,f.point(u,.36,-.19),f.point(u,.931,-.31),.051,.064,steel);
  }
  for(let i=0;i<4;i++){
    const q=-.222+.124*i;
    block(c.detail,f,-1.037,1.037,.458,.521,q,q+.098,wood);
  }
  for(let i=0;i<3;i++)block(c.detail,f,-1.037,1.037,.61+.106*i,.697+.106*i,-.3-.023*i,-.22-.023*i,wood);
  barrier(c,f,-1,1,-.234,.194);
}
function park(cell,g){
  const x=-11922.7,z=4707.5,c=cell(x,z);
  const disk=(r,n=28)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(2*Math.PI*i/n),z+r*Math.sin(2*Math.PI*i/n)]);
  for(const [i,[r,paint]]of [[7.71,'#ad765d'],[7.31,'#d5b597'],[6.95,'#ae806b'],
     [1.97,'#e3d8c1'],[1.63,'#775a47'],[1.34,'#9c997c']].entries())
    surface(c,g.west,disk(r),'concrete',.057+i*.004,paint);
  for(const b of [[-11928,4702,137],[-11920,4701,-166],[-11917,4712,-55]])bench(c,...b);
  const f=site(-11905.9,4713.9,c.at(-11905.9,4713.9),30),p=f.point;
  // Two seats on an A frame.
  for(const a of [-1.96,1.96])for(const q of [-1,1])beam(c.detail,p(a,-.39,-3.22+q*1.19),p(a,2.69,-3.22),.095,.101,red);
  beam(c.detail,p(-2.1,2.66,-3.22),p(2.1,2.66,-3.22),.116,.111,amber);
  for(const x of [-.807,.807]){
    for(const r of [-.29,.29])beam(c.fine,p(x+r,.49,-3.22),p(x+r,2.64,-3.22),.023,.023,steel);
    block(c.detail,f,x-.34,x+.34,.442,.513,-3.44,-3.004,blue);
  }
  // Short ladder and striped slide.
  for(const a of [-1.05,.36])for(const q of [.95,2.13])beam(c.detail,p(a,-.308,q),p(a,2.42,q),.096,.097,green);
  block(c.detail,f,-1.18,.45,1.31,1.44,.854,2.29,amber);
  for(const q of [1.13,2.02]){
    beam(c.detail,p(-1.13,1.42,q),p(-2.19,.045,q),.061,.062,blue);
    beam(c.detail,p(.46,1.5,q),p(3.05,.29,q),.089,.175,red);
    beam(c.detail,p(-1.05,2.42,q),p(.37,2.42,q),.072,.072,green);
  }
  for(let j=1;j<5;j++)beam(c.detail,p(-2.18+.209*j,.067+.272*j,1.12),p(-2.18+.209*j,.067+.272*j,2.04),.122,.063,amber);
  c.detail.quad(p(.433,1.444,1.13),p(.433,1.444,2.02),p(3.05,.22,2.02),p(3.05,.22,1.13),zinc);
  barrier(c,f,-1.18,.43,.89,2.19);
}

function stadium(cell,g){
  const set=(x,z,angle)=>{
    const c=cell(x,z),f=site(x,z,c.at(x,z),angle),{a,rect}=grid(f);
    const mark=(u,v,w,d)=>surface(c,g.west,rect(u,v,w,d),'concrete',.056,'#dedbc0');
    const T=(u,v,h)=>{const [x,z]=a(u,v);return [x,c.at(x,z)+h,z];};
    return {c,mark,T};
  };
  {
    const {c,T,mark}=set(-11759.25,4591.07,38.67);
    for(const k of [-1,1]){
      for(const r of [-1,1]){
        beam(c.b,T(33*k,3.66*r,-.26),T(33*k,3.66*r,2.47),.117,.117,white);
        beam(c.detail,T(33*k,3.66*r,2.42),T(34.54*k,3.66*r,.14),.071,.071,zinc);
      }
      beam(c.b,T(33*k,-3.68,2.47),T(33*k,3.68,2.47),.117,.117,white);
      mark(33*k-.054,-18.7,.108,37.4);
      mark(-33,18.65*k,66,.108);
      mark(24*k,-9.36,.094,18.73);
      for(const r of [-1,1])mark(k>0?24:-33,r*9.36,9.05,.099);
    }
    mark(-.056,-18.7,.112,37.4);
  }
  {
    const {c,T,mark}=set(-11681.5,4641.5,-69);
    for(const k of [-1,1]){
      const [x,y,z]=T(14.48*k,0,0);
      const f=site(x,z,y,k>0?21:201);
      beam(c.detail,T(14.48*k,0,-.26),T(14.48*k,0,3.37),.124,.135,steel);
      block(c.detail,f,-.88,.88,2.8,3.91,-.35,-.234,white);
      for(const u of [-.308,.308])plane(c.detail,f,u-.023,u+.023,3.035,3.51,-.199,red);
      for(const h of [3.035,3.48])plane(c.detail,f,-.315,.315,h,h+.043,-.197,red);
      const pt=i=>f.point(.221*Math.cos(i*Math.PI/6),3.062,.052+.221*Math.sin(i*Math.PI/6));
      for(let i=0;i<12;i++)beam(c.fine,pt(i),pt(i+1),.027,.027,red);
      mark(13.53*k,-7.54,.084,15.08);
      mark(-13.53,7.49*k,27.12,.086);
    }
    mark(-.049,-7.49,.098,15);
  }
}

// Only the two recent clearings receive rows of markers. The old wooded
// core stays intact. Leave room along the bends in the gravel footpaths.
function cemetery(cell){
  const iron=col('#485953');
  const row=(x,z,deg,limit,j)=>{
    const f=site(x,z,0,deg);
    for(let i=0;i<limit;i++){
      const seed=(i*67+j*29)%101;
      if(seed<12)continue;
      const [a,,b]=f.point(3.62*i,0);
      const c=cell(a,b),g=site(a,b,c.at(a,b),deg),width=.45+.019*(seed%14),p=g.point;
      // The north strip crosses the hill at an angle. Contact the ground
      // at each end instead of suspending a horizontal slab above the slope.
      const bed=(u,v,h)=>{
        const [x,,z]=p(u,0,v);
        return [x,c.at(x,z)+h,z];
      };
      const earth=col('#756a55');
      block(c.detail,g,-.448,.448,-.273,.177,-.26,.253,earth);
      const edge=[[-.396,.166],[.396,.166],[.396,1.515],[-.396,1.515]];
      c.detail.quad(...edge.map(([u,v])=>bed(u,v,.073)),earth);
      for(let i=1;i<4;i++){
        const a=edge[i],b=edge[(i+1)%4];
        c.detail.quad(bed(...a,.073),bed(...b,.073),bed(...b,-.055),bed(...a,-.055),earth);
      }
      if(seed%4){
        const color=[dark,stone,col('#8a8680')][seed%3];
        block(c.detail,g,-width/2,width/2,.123,.94+.062*(seed%7),-.166,.073,color);
        plane(c.fine,g,-width*.31,width*.31,.448,.523,.081,zinc);
      }else{
        block(c.detail,g,-.053,.053,.113,1.3,-.098,.001,iron);
        block(c.detail,g,-.27,.27,.856,.94,-.093,.023,iron);
      }
      if(seed%4!==1)continue;
      for(const side of [-.96,.96]){
        beam(c.fine,bed(side,-.57,.473),bed(side,1.87,.473),.037,.045,iron);
        for(const v of [-.57,1.87])beam(c.fine,bed(side,v,-.183),bed(side,v,.579),.035,.035,iron);
      }
      beam(c.fine,bed(-.96,-.57,.47),bed(.96,-.57,.47),.038,.046,iron);
    }
  };
  const area=(x,z,angle,rows,count)=>{
    const {a}=grid(site(x,z,0,angle));
    for(let j=0;j<rows;j++)row(...a(15+j%2,5.58+4.2*j),angle,count,j);
  };
  area(-10650,5371,38.28,4,48);
  area(-10465,5517,115.63,5,16);
}


export function mill(c,b,Y){
  // Galvanised barrel roof at the north end of the timber works.
  const p=b.p,f=faceAt(p,0,Y),s=faceAt(p,1,Y),r=s.length/2,l=f.length;
  const {bottom}=foundation(c.at,p,Y),n=22;
  const arch=(u,i,dy=0)=>f.point(u,1.24+Math.sin(i*Math.PI/n)*(b.height+.54)+dy,-r+r*Math.cos(i*Math.PI/n));
  for(const i of [0,2]){
    const side=faceAt(p,i,Y);
    plane(c.b,side,0,side.length,bottom,1.28,.001,stone);
    for(let u=1.7;u<l;u+=4.8)block(c.detail,side,u-.13,u+.13,bottom,1.32,.01,.14,steel);
  }
  for(let i=0;i<n;i++){
    c.slate.quad(arch(0,i),arch(0,i+1),arch(l,i+1),arch(l,i),col(b.roof),
      [[0,i/n],[0,(i+1)/n],[l*.27,(i+1)/n],[l*.27,i/n]]);
    for(const u of [0,l]){
      c.b.face(f.point(u,1.23,-r),arch(u,i),arch(u,i+1),col(b.wall));
      beam(c.detail,arch(u,i),arch(u,i+1),.166,.137,steel);
    }
    for(let u=5.1;u<l-.8;u+=5.1)beam(c.fine,arch(u,i,.018),arch(u,i+1,.018),.049,.061,zinc);
  }
  for(const i of [1,3]){
    const end=faceAt(p,i,Y);
    skin(c.slate,end,0,end.length,bottom,1.28,.001,b.wall);
    const u=end.length/2;
    plane(c.detail,end,u-2.65,u+2.65,bottom,4.57,.071,col('#475052'));
    for(const x of [u-2.71,u,u+2.71])block(c.detail,end,x-.074,x+.074,bottom,4.61,.091,.21,steel);
    block(c.detail,end,u-2.79,u+2.79,4.51,4.73,.02,.25,steel);
    for(const d of [-1,1]){
      const a=u+1.34*d;
      for(const j of [1,2,3,4])plane(c.fine,end,a-1.24,a+1.24,.86*j,.86*j+.036,.131,zinc);
    }
  }
}
function timberYard(cell){
  for(const [x,z,length,width,angle]of [[-11917,4160,11.5,4.6,41],[-11933,4148,12,5.5,41],
    [-11929,4162,9,3.93,41],[-12031,4164,12,5,42],[-12029,4177,15,5,42],[-12012,4193,15,5,42],
    [-12024,4146,11,5,42],[-12028,4051,12,4,15],[-12023,4059,12.56,4,15]]){
    const c=cell(x,z),f=site(x,z,c.at(x,z),angle),p=f.point;
    const end=length/2,r=width/2;
    block(c.detail,f,-end,end,-.68,1.16,-r,r,col('#916844'));
    for(let i=0;i<6;i++)for(const a of [1,-1]){
      const v=a*(r+.05),h=.133+i*.187;
      beam(c.detail,p(-end,h,v),p(end,h,v),.142,.149,i%2?wood:col('#aa8459'));
    }
    for(let i=0;i<8;i++){
      const v=(i-3.5)*(width-.22)/8,d=.09*(i*3%5);
      pipe(c.detail,[p(-end+d,1.31,v),p(end-d,1.31,v)],.181,i%2?wood:col('#a78157'),7,true);
    }
    for(const u of [-end,end]){
      const q=wallFrame(xz(p(u,0,0)),xz(p(u,0,-Math.sign(u))),c.at(x,z));
      for(let j=0;j<3;j++)for(let i=0;i<8;i++)roundel(c.fine,q,(i-3.5)*(width-.23)/8,.187+.361*j,.021,.166,col('#c2a371'),7);
    }
    barrier(c,f,-end,end,-r,r);
  }
}
// White diagonal railing photographed from Lenina. The path openings are
// cut into the plan before generating both the posts and the collision strips.
function parkFence(cell,plan){
  const paint=col('#f1f0dc');
  function segment(a,b) {
    const c=cell(...a),frame=wallFrame(a,b,0),length=frame.length;
    const foot=(u,y,d=0)=>{
      const [x,,z]=frame.point(u,0,d);
      return [x,c.at(x,z)+y,z];
    };
    const spans=Math.max(1,Math.round(length/2.44)),width=length/spans;
    for(let j=0;j<=spans;j++){
      const l=j*width,r=l+width;
      beam(c.detail,foot(l,-.19),foot(l,1.125),.077,.073,paint);
      if(j===spans)continue;
      for(const y of [.117,1.033])beam(c.detail,foot(l,y),foot(r,y),.043,.058,paint);
      const pitch=width/6;
      for(let k=-2;k<6;k++){
        const start=l+k*pitch,end=start+pitch*3;
        const left=Math.max(l,start),right=Math.min(r,end);
        for(const sign of [-1,1]){
          const y=u=>.574+sign*((u-start)/(pitch*3)-.5)*.902;
          // Two broad faces of each crossing lath, with a shallow offset.
          c.fine.quad(foot(left,y(left)-.031,.014*sign),foot(right,y(right)-.031,.014*sign),
            foot(right,y(right)+.031,.014*sign),foot(left,y(left)+.031,.014*sign),paint);
        }
      }
    }
  }
  for(const [type,path,,color]of plan.fences){
    if(type!=='custom'||color!=='#f1f0dc')continue;
    for(let j=1;j<path.length;j++)segment(path[j-1],path[j]);
  }
  const a=[-11891.98,4690.33],b=[-11887.19,4693.22],c=cell(...a);
  const f=wallFrame(a,b,c.at(-11889.6,4691.8)),p=f.point,w=f.length;
  const teal=col('#408070');
  for(const x of [0,w]){
    beam(c.detail,p(x,-.77),p(x,3.724),.092,.098,paint);
    beam(c.detail,p(x,2.48),p(x===0?.57:w-.57,3.235),.049,.051,paint);
  }
  for (let i=0;i<12;i++){
    const u=i*w/12,v=(i+1)*w/12;
    const y=u=>3.581+.229*Math.sin(Math.PI*u/w);
    c.detail.quad(p(u,2.965),p(v,2.965),p(v,y(v)),p(u,y(u)),teal);
    beam(c.fine,p(u,y(u)),p(v,y(v)),.034,.042,green);
  }
  lettering(c.letters,f,'МАРЬИНА РОЩА',w*.5,3.322,.047,4.643,.371,'#f3d354');
}

function clinicBenches(cell,plan){
  const p=plan.buildings.find(b=>b.id==='ka374').p;
  const f=wallFrame(p[2],p[3],0);
  const c=cell(...p[2]);
  for (const u of [12.94,17.68]){
    const [x,,z]=f.point(u,0,8.87);
    bench(c,x,z,45);
  }
  const [x,,z]=f.point(15.3,0,8.84),s=site(x,z,c.at(x,z),45);
  block(c.detail,s,-.224,.224,-.17,.728,-.204,.204,green);
  block(c.detail,s,-.216,.216,.73,.753,-.163,.163,dark);
}

function apartmentBenches(cell,plan){
  for(const b of plan.buildings){
    if(!['1381450818','1381450819','1381450820'].includes(b.id))continue;
    const a=b.p[2],d=b.p[3],f=wallFrame(a,d,0);
    const angle=Math.atan2(d[1]-a[1],d[0]-a[0])*180/Math.PI;
    for(const t of b.entries===3?[.34,.66]:[.5]){
      const [x,,z]=f.point(t*f.length,0,1.15);
      bench(cell(x,z),x,z,angle);
    }
  }
}

export function grounds(cell,g,plan){
  apartmentBenches(cell,plan);
  parkFence(cell,plan);
  clinicBenches(cell,plan);
  park(cell,g);
  stadium(cell,g);
  cemetery(cell);
  timberYard(cell);
}
