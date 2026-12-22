import { paint, tone, surface, xz, mix } from './newtown_forms.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';

// Саламатовская, два ряда на склоне, и восточный проезд. Нумерация по
// old_district. У 202 и 205 обе ортофотосъёмки показывают заросшие места.
// На более подробной съёмке у 203 вскрыты западный скат и южная часть.
const sites=new Set([200,201,202,203,205,206,207,208]);
export const isOldCottage=id=>sites.has(id);

const soot=paint('#35302c'), timber=paint('#705642'), bark=paint('#594c3d');
const lime=paint('#d7cdbd'), stone=paint('#93897a'), iron=paint('#565452');
const slate=paint('#797870'), rust=paint('#805448'), ash=paint('#b59d7a');
const glass=['#40484b','#474b49','#293034','#585e57'].map(paint);
const ends=['#b37c46','#bf935b','#ca9f67','#97704b','#cfaa79','#b49065'].map(paint);
const shingle=['#7f7c74','#787770','#79786e','#807f77','#77756e','#7c786f'].map(paint);
function variation(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const grade=(c,f,u,d=0)=>{
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
};
function footprint(c,f,l,r,back,front){
  const ring=[[l,back],[l,front],[r,front],[r,back]].map(([u,d])=>xz(f.point(u,0,d)));
  c.collision.insert([ring]);
}
function doorway(c,f,u,d,fill){
  const y=Math.max(...[-.45,0,.45].flatMap(t=>[grade(c,f,u+t,d),grade(c,f,u+t,d+.205)]))+.052;
  const top=y+1.88;
  plane(c.b,f,u-.487,u+.487,y-.08,top+.074,d+.026,soot);
  plane(c.b,f,u-.423,u+.423,y,top,d+.047,fill);
  block(c.b,f,u-.51,u+.51,y-.29,y,d-.04,d+.205,stone);
  c.detail(b=>{
    for(let i=-2;i<=2;i++)plane(b,f,u+i*.14-.007,u+i*.14+.007,y,top,d+.055,tone(fill,.55));
    block(b,f,u-.342,u-.217,y+.928,y+.962,d+.063,d+.127,iron);
  });
}
function opening(c,f,u,y,w,h,kind,tint,d=0){
  const left=u-w/2,right=u+w/2,top=y+h;
  plane(c.b,f,left-.072,right+.072,y-.047,top+.057,d+.021,tint);
  plane(c.b,f,left,right,y,top,d+.032,kind<2?glass[Math.floor(u)%4]:paint('#262525'));
  c.detail(b=>{
    block(b,f,left-.08,right+.08,y-.07,y+.01,d,d+.158,tint);
    if(kind===3){
      for(let k=0;k<6;k++){
        const z=y+k*h/6;
        const a=f.point(left-.04,z,d+.065),p=f.point(right+.04,z+(k%3-1)*.042,d+.065);
        beam(b,a,p,.048,h*.144,k%2?bark:timber);
      }
    }else if(kind<2){
      plane(b,f,u-.028,u+.028,y,top,d+.046,tint);
      plane(b,f,left,right,y+h*.68,y+h*.68+.052,d+.049,tint);
    }
  });
}

// The west fronts of the downhill houses have contiguous lean-tos. Their
// far edge follows the yard level. The shared edge runs under the eaves.
function wing(c,f,l,r,depth,high,colour,cover,door,window,boards=false){
  const low=Math.min(high-.25,Math.max(grade(c,f,l,depth),grade(c,f,r,depth))+2.29);
  const foot=Math.min(...[l,r].flatMap(u=>[grade(c,f,u),grade(c,f,u,depth)]))-.38;
  const face=boards?c.boards:c.plaster;
  surface(face,f,l,r,foot,low,depth,colour,3.2,2.62);
  for(const u of [l,r]){
    const p=(h,d)=>f.point(u,h,d);
    face.quad(p(foot,0),p(foot,depth),p(low,depth),p(high,0),colour,
      [[0,0],[depth/3,0],[depth/3,(low-foot)/2.62],[0,(high-foot)/2.62]]);
  }
  const a=l-.16,b=r+.16,d=depth+.26,e=low-(high-low)*.26/depth;
  c.slate.quad(f.point(a,high+.035,-.033),f.point(b,high+.035,-.033),
    f.point(b,e+.035,d),f.point(a,e+.035,d),cover,[[0,0],[(b-a)/2.6,0],[(b-a)/2.6,1],[0,1]]);
  beam(c.b,f.point(a,e-.024,d),f.point(b,e-.024,d),.092,.098,bark);
  for(const u of [a,b])beam(c.b,f.point(u,high-.024,0),f.point(u,e-.024,d),.078,.105,timber);
  c.detail(batch=>{
    const length=b-a;
    const count=Math.round(length/1.08);
    for(let i=1;i<count;i++){
      const u=a+i*length/count;
      beam(batch,f.point(u,high+.045,-.033),f.point(u,e+.044,d),.034,.021,iron);
    }
    if(boards){
      for(const u of [l+.05,r-.05])plane(batch,f,u-.05,u+.05,foot,low,depth+.018,bark);
    }
  });
  if(door)doorway(c,f,door,depth,boards?timber:paint('#785740'));
  if(window)opening(c,f,window,low-1.24,.62,.67,1,timber,depth);
  footprint(c,f,l,r,0,depth);
}

function chimney(c,f,u,d,h){
  block(c.brick,f,u-.279,u+.279,h-2.75,h,d-.227,d+.227,paint('#b9a58b'));
  block(c.b,f,u-.315,u+.315,h-.166,h-.072,d-.273,d+.273,ash);
  block(c.b,f,u-.337,u+.337,h-.066,h,d-.298,d+.298,iron);
  plane(c.b,f,u-.18,u+.18,h-.4,h-.34,d+.232,bark);
}
const stacks={
  200:[3.8,10.9,18.1,26],201:[3.6,10.8,19.3,26.3],203:[3.6,11.1,19.1],
  206:[3.8,11.3,18.9,26.2],207:[3.7,10.4,18.2,26.5],208:[3.9,11.5,19,26.1]
};
function roof(c,s,top,rise){
  const [f,e,,n]=s.frames,half=(e.length+n.length)*.25;
  const span=f.length,pitch=rise/half;
  const ridge=(u,dy=0)=>f.point(u,top+rise+dy,-half);
  const side=(u,d,k,dy=0)=>f.point(u,top+rise-pitch*d+dy,-half+k*d);
  const broken=s.id===203, edge=half+.43;
  // Roof boards close off the loft floor, visible through the lost sheets.
  if(broken){
    c.boards.quad(...s.ring.map(([x,z])=>[x,s.y+top-.09,z]),bark,[[0,0],[9,0],[9,4],[0,4]]);
    for(let u=4;u<span-.36;u+=1.36){
      if(u>21&&u<25)continue;
      for(const k of [-1,1])beam(c.b,side(u,0,k,-.13),side(u,half,k,-.13),.126,.148,timber);
      beam(c.b,side(u,half,1,-.097),side(u,half,-1,-.097),.136,.154,timber);
    }
    c.detail(b=>{
      for(const d of [.56,1.63,2.75,3.86]){
        beam(b,side(4,d,-1,-.055),side(14.9,d,-1,-.055),.083,.056,timber);
        if(d<2)beam(b,side(12.16,d,1,-.055),side(20.32,d,1,-.055),.085,.056,ash);
      }
      for(let u=21;u<25;u+=.41){
        beam(b,side(u,half,-1,-.02),side(u+.6,1,-1,-1.6),.104,.084,bark);
      }
    });
  }
  for(const k of [-1,1]){
    for(let j=0;j<12;j++){
      const a=j?span*j/12:-.38,b=j===11?span+.38:span*(j+1)/12;
      for(let i=0;i<3;i++){
        const x=edge*i/3,y=edge*(i+1)/3;
        if(broken&&((k<0&&j>=2&&j<=9&&(i!==2||j%3!==1))||
          (k>0&&j>=5&&j<=8&&i===0)||(j>8&&i!==2)))continue;
        const metal=(s.id===207&&k<0&&j<2&&i===2)||(s.id===203&&j===11);
        const patch=(j===2&&i===1&&s.id===207)||(j===7&&i===1&&s.id===208);
        const col=metal?rust:patch?paint('#a7aaa5'):shingle[(j*5+i+s.id+k)%6];
        (metal?c.metal:c.slate).quad(side(a,x,k),side(b,x,k),side(b,y,k),side(a,y,k),col,
          [[a/2.76,x/3.5],[b/2.76,x/3.5],[b/2.76,y/3.5],[a/2.76,y/3.5]]);
      }
    }
    beam(c.b,side(-.38,edge,k,-.046),side(span+.38,edge,k,-.046),.085,.113,bark);
    for(const u of [-.37,span+.37])beam(c.b,side(u,0,k,-.056),side(u,edge,k,-.056),.095,.154,timber);
  }
  beam(c.b,ridge(-.41),ridge(span+.41),.168,.098,iron);
  stacks[s.id].forEach((u,j)=>chimney(c,f,u,-half+(j%2?.71:-.73),top+rise+.48+.08*(j%3)));
  if(s.id===207||s.id===200){
    const u=s.id===207?9.2:24;
    beam(c.b,ridge(u),ridge(u,1.08),.045,.045,iron);
    beam(c.b,ridge(u-.36,.86),ridge(u+.36,.86),.047,.047,iron);
  }
}


// Shallow colour changes at the limewashed lower wall. The darker bands and
// ventilation holes are especially visible along the birches at the north.
const plaster={200:'#c28b79',201:'#cb9b90',203:'#c3aa95',206:'#bf9585',207:'#c6b2a5',208:'#bd8b7c'};
const eastLights={
  200:[0,1,0,3,1,0,1,1],201:[0,1,0,1,3,1,1,0],203:[2,2,3,2,2,2,3,2],
  206:[2,3,2,3,3,2,1,2],207:[1,1,3,2,0,1,0,1],208:[3,0,1,1,0,1,2,3]
};
function house(c,s){
  const {frames,id,floor}=s,top=3.063,rise=1.96;
  const rose=paint(plaster[id]),light=rose.clone().lerp(lime,id===206?.85:.63);
  const side=id===207||id===203;
  const worn=rose.clone().lerp(light,.46);
  for(let i=0;i<4;i++){
    const f=frames[i],w=f.length,end=i%2===1;
    const cap=.187,edge=end?2.12:id===200?.59:id===208?.72:1.37;
    surface(c.plaster,f,0,w,floor,cap,0,stone);
    surface(c.plaster,f,0,w,cap,edge,0,light);
    surface(c.plaster,f,0,w,edge,edge+.31,0,worn);
    surface(c.plaster,f,0,w,edge+.31,top,0,rose);
    plane(c.b,f,0,w,cap-.04,cap+.025,.037,tone(rose,.67));
    if(end){
      c.plaster.face(f.point(0,top),f.point(w,top),f.point(w/2,top+rise),i===3?light:rose,
        [[0,0],[w/2,0],[w/4,1]]);
      opening(c,f,w/2,top+.56,.58,.97,2,bark);
      if(id===206&&i===3){
        // White rectangle left after removal of the north porch.
        plane(c.plaster,f,2.61,7.36,.2,3.31,.022,lime);
        for(const [l,r,y,h] of [[2.5,7.36,3.24,3.39],[2.53,2.74,1.18,3.24],[7.18,7.39,.8,3.24],[2.74,3.01,.89,1.24],[3,3.41,.76,1.03]]){
          plane(c.b,f,l,r,y,h,.036,stone);
        }
        plane(c.b,f,4.31,5.45,.09,2.35,.041,bark);
        plane(c.b,f,4.41,5.36,.14,2.23,.049,paint('#393a36'));
      }
    }else{
      for(const [j,u] of [1.96,5.53,9.33,13,17.03,20.63,24.48,28.04].entries()){
        if(side&&i===2)continue;
        const tint=id===201||id===208?paint('#704b41'):timber;
        opening(c,f,u,.912,1.13,1.46,eastLights[id][i===0?j:7-j],tint);
        if(grade(c,f,u)<-.107)plane(c.b,f,u-.105,u+.105,-.018,.094,.029,soot);
      }
    }
    c.detail(b=>{
      // Streaking of the faded limewash, strongest just below the windows.
      const rand=variation(43*id+89*i);
      for(let j=0;j<w*2.5;j++){
        const x=.05+rand()*(w-.58),r=x+.09+rand()*.39;
        const t=edge+.01+rand()*.27,h=.07+rand()*.37,up=rand()>.5;
        const y=up?t:t-h,z=up?t+h:t;
        b.quad(f.point(x,y,.009),f.point(r,y+.03,.009),f.point(r-.03,z,.009),
          f.point(x+.04,z-.044,.009),up?light:worn);
      }
      for(let j=0;j<w*.39;j++){
        const x=rand()*(w-.57),y=cap-.092+rand()*.32;
        b.face(f.point(x,y,.012),f.point(x+.51,y-.12,.012),f.point(x+.33,y+.08,.012),stone);
      }
    });
  }
  roof(c,s,top,rise);
  if(!side){
    if(id!==206)wing(c,frames[3],2.53,7.16,2.16,3.418,light,slate,4.35,6.32);
    wing(c,frames[1],2.54,7.31,2.24,3.426,rose,id===208?iron:slate,5.89,3.52);
  }
}

// Firewood stands on the grass. The short logs have irregular split ends.
// Only the close view needs the individual faces of the stack.
function woodpile(c,f,l,r,back,height){
  const d=back+.71;
  const count=Math.ceil((r-l)/1.28),span=(r-l)/count;
  footprint(c,f,l,r,back,d);
  for(let i=0;i<count;i++){
    const a=l+i*span,b=a+span;
    const y=grade(c,f,(a+b)/2,d);
    const top=y+height+.03*(i%2);
    block(c.b,f,a,b,y-.39,top,back,d,timber);
    block(c.b,f,a-.031,b+.031,top,top+.062,back-.043,d+.083,iron);
    c.detail(batch=>{
      const rand=variation(Math.floor((a+top)*829)),m=Math.floor(height/.135);
      for(let j=0;j<m;j++){
        for(let x=a;x<b-.025;){
          const len=Math.min(b-x,.106+.102*rand());
          const h=y+height*(j-.086*rand())/m,mid=x+len*.5;
          const v=d+.014+.053*rand(),w=len*.48;
          const p=(x,t)=>f.point(mid+x*w,h+t*height/m,v);
          batch.quad(p(-1,.05+rand()*.13),p(.86,.1),p(.74+rand()*.19,.85),
            p(-.94+rand()*.5,.77+rand()*.3),ends[Math.floor(6*rand())]);
          x+=len;
        }
      }
      if(i===0||i===count-1){
        const u=i===0?a-.014:b+.014;
        for(let n=0;n<m;n++){
          const z=y+n*height/m;
          batch.quad(f.point(u,z,back),f.point(u,z,d),f.point(u,z+.11,d),
            f.point(u,z+.11,back),n%2?bark:ash);
        }
      }
    });
  }
}

function pickets(c,f,l,r,d){
  c.detail(b=>{
    const p=(u,h)=>f.point(u,grade(c,f,u,d)+h,d);
    for(const h of [.2,.62])beam(b,p(l,h),p(r,h-.18),.072,.084,bark);
    for(let u=l;u<r;u+=.169){
      const lean=.17*Math.sin((u-l)*.79);
      beam(b,p(u,0),p(u+lean,.82+lean*.9),.045,.111,timber);
    }
  });
}
function walk(c,f,l,r,d,width){
  const n=Math.ceil((r-l)/.78),span=(r-l)/n;
  const p=(u,v)=>f.point(u,grade(c,f,u,v)+.052,v);
  for(let i=0;i<n;i++){
    const a=l+i*span,b=a+span-.022;
    c.b.quad(p(a,d),p(b,d),p(b,d+width),p(a,d+width),i%3?stone:paint('#8b806d'));
  }
}
function verandas(c,s){
  const [east,,west,north]=s.frames;
  switch(s.id){
    case 200:
      walk(c,east,-2.4,30.3,3.45,.91);
      break;
    case 201:
      pickets(c,east,6.3,15,2.05);
      break;
    case 203:
      wing(c,north,2.29,7.15,2.08,3.35,stone,slate,5.26);
      wing(c,west,22.3,28.78,2.76,3.045,paint('#a3aba0'),slate,23.13,25.64);
      wing(c,west,16.13,21.72,2.44,3.036,paint('#864f45'),iron,20.79,18.75,true);
      wing(c,west,6.46,12.81,2.69,3.069,lime,slate,11.97,9.17);
      wing(c,west,.6,5.92,2.93,3.073,timber,rust,1.55,4.51,true);
      // Timber shelter behind the stack at the north-west corner.
      {
        const high=grade(c,west,31.2)+2.94;
        wing(c,west,29.04,32.12,1.37,high,timber,iron,null,null,true);
        surface(c.boards,west,west.length,32.12,high-3.38,high,0,timber,2.7,2.46);
      }
      woodpile(c,west,29.11,32.05,1.44,1.82);
      woodpile(c,west,2.46,5.7,3.08,1.43);
      pickets(c,west,13.16,15.79,2.58);
      walk(c,west,-.45,31.45,4.54,.84);
      break;
    case 206:
      woodpile(c,east,9.94,17.74,4.64,1.47);
      pickets(c,east,13.76,22.1,2.86);
      break;
    case 207:
      wing(c,west,20.61,29.32,2.96,3.052,paint('#966341'),slate,27.55,26.07,true);
      wing(c,west,12.8,19.53,2.63,3.042,paint('#7a7368'),rust,13.66,15.83,true);
      wing(c,west,4.32,11.85,2.36,3.038,lime,slate,9.68,6.63);
      // Detached plank woodshed with a narrow passage behind it.
      {
        const f=wallFrame(xz(west.point(14.43,0,4.61)),xz(west.point(18.5,0,4.61)),s.y);
        const high=Math.max(grade(c,f,0,2.13),grade(c,f,4.07,2.13))+2.57;
        wing(c,f,0,4.07,2.13,high,bark,iron,1.07,null,true);
        surface(c.boards,f,0,4.07,grade(c,f,2)-.45,high,0,timber,2.66,2.17);
        for(const l of [2.16,3.01]){
          const a=grade(c,f,l,2.93),b=grade(c,f,l+.84,2.93);
          c.metal.quad(f.point(l,a-.043,2.93),f.point(l+.83,b-.037,2.93),
            f.point(l+.83,b+1.44,2.18),f.point(l,a+1.49,2.18),rust,
            [[0,0],[.58,0],[.58,1],[0,1]]);
        }
        footprint(c,f,2.16,3.84,2.13,2.93);
      }
      woodpile(c,west,21.12,24.98,3.11,1.81);
      woodpile(c,west,18.77,20.16,4.54,1.48);
      break;
    case 208:
      pickets(c,east,11.3,18.9,2.36);
      break;
  }
}

// Keep the two empty plots traversable. Small runs of broken masonry follow
// the former perimeter and stop short of the paths through the undergrowth.
function cleared(c,s){
  const pieces=s.id===202?
    [[3,.6,3.6],[0,.18,4.6],[0,11.9,15.4],[0,20.8,25.5],[1,1.16,4.5],[2,1,7.7],[2,8.4,10.1],[2,15,18.3]]:
    [[3,2.3,6.41],[0,.6,4.66],[0,9.8,15.86],[0,22.5,27.12],[2,1.83,8.2],[2,15.38,20.13],[2,26.4,29.62]];
  for(const [side,l,r] of pieces){
    const f=s.frames[side];
    for(let u=l;u<r-.08;u+=.76){
      const h=grade(c,f,u+.31,-.18),b=Math.min(r,u+.738);
      block(c.b,f,u,b,h-.29,h+.129+.072*Math.sin(7*u),-.437,-.023,stone);
    }
    c.detail(batch=>{
      for(let u=l;u<r;u+=.43){
        const d=-.71+.46*Math.sin(11*u),y=grade(c,f,u,d);
        const a=f.point(u,y,d),b=f.point(u+.28,y+.112,d-.134);
        beam(batch,a,b,.173,.173,u%2>1?ash:bark);
      }
    });
  }
}

function line(c){
  const poles=[[-3122.53,-1578.4],[-3112.49,-1559.6],[-3116.62,-1531.5],[-3112.09,-1503.2]];
  const tops=poles.map(([x,z])=>{
    const h=c.at(x,z);
    beam(c.b,[x,h-.36,z],[x+.15,h+6.69,z],.164,.168,bark);
    beam(c.b,[x+.146,h-.34,z],[x+.19,h+1.98,z],.184,.197,stone);
    for(const t of [.34,1.65])beam(c.b,[x-.078,h+t,z],[x+.302,h+t,z],.201,.05,iron);
    const top=[x+.15,h+6.39,z];
    beam(c.b,[x-.17,h+6.39,z],[x+.45,h+6.39,z],.074,.072,iron);
    return top;
  });
  c.detail(b=>{
    for(let i=1;i<tops.length;i++){
      for(const offset of [-.236,.236]){
        const at=t=>{
          const [x,y,z]=mix(tops[i-1],tops[i],t);
          return [x+offset,y+.046-2.46*t*(1-t),z];
        };
        for(let k=0;k<7;k++)beam(b,at(k/7),at((k+1)/7),.019,.019,soot);
      }
    }
  });
}

export function oldCottages(c,s){
  if(!isOldCottage(s.id))return false;
  if(s.id===202||s.id===205)cleared(c,s);
  else{
    house(c,s);
    verandas(c,s);
    if(s.id===203){line(c);street(c);}
  }
  vegetation(c,s);
  return true;
}

// The paved centreline in the street data stops at the junction. Two wheel
// tracks continue between the last pair of houses in both street views.
function street(c){
  const mud=['#877564','#827160','#897766','#857363','#867360'].map(paint);
  const dry=['#968671','#95846e','#938270','#93826e','#94836e'].map(paint);
  const verge=['#8e895d','#909268','#95916e','#89845d','#929465'].map(paint);
  function tracks(a,b,extension){
    const f=wallFrame(a,b,0);
    const n=Math.ceil(f.length/(extension?.47:1.04)),rand=variation(1573);
    let previous;
    for(let i=0;i<=n;i++){
      const u=f.length*i/n,fade=extension?Math.max(.38,1-.59*(u/f.length)**3):1;
      const lift=extension?.073:.082;
      const wave=.074*Math.sin(u*.96)+.041*Math.sin(u*.47);
      const offsets=[-1.91-rand()*.19,-1.51-rand()*.12,-1.11+.095*rand(),-.66+.16*rand(),.49+.158*rand(),1+.11*rand(),1.53+rand()*.09,1.89+rand()*.25];
      const next=offsets.map((v,j)=>{
        const d=(v+wave*.73)*fade;
        const y=grade(c,f,u,d)+(j===0||j===7?.025:lift);
        return f.point(u,y,d);
      });
      if(previous)for(let j=0;j<7;j++){
        const colors=j===0||j===6?verge:j===2||j===4?mud:dry;
        const fill=colors[Math.floor(rand()*5)];
        c.plaster.quad(previous[j],previous[j+1],next[j+1],next[j],fill,
          [[0,0],[.25,0],[.25,.42],[0,.42]]);
      }
      previous=next;
    }
  }
  tracks([-3124.47,-1621.2],[-3107.48,-1499.12],false);
  tracks([-3107.01,-1494.14],[-3103.58,-1457.73],true);
}

const greens=['#697638','#748344','#9c964c','#778448','#847b43','#698145'].map(paint);
function vegetation(c,s){
  // Lengthwise strips, in the local frame of the long wall.
  const strips={
    200:[[0,-2.7,8.7,.42,2.04,.55],[0,9.4,29.6,.64,2.73,.64],[0,.5,27,4.84,5.34,.37]],
    201:[[0,-2.8,28.7,.29,2.38,.63],[0,16.6,31,2.7,3.44,.72],[1,.16,3.12,.28,2.47,.59]],
    202:[[0,.4,29.7,-9.25,-6.42,.72],[0,-.3,27.6,-3.84,1.64,.85]],
    203:[[2,.34,28.9,5.9,6.73,.34],[2,7.8,11.4,3.08,4.19,.47],[2,23.9,32.54,3.02,4.08,.47]],
    205:[[2,1,28.4,-8.26,-5,.73],[2,.63,29.24,-2.2,2.27,.77],[2,2.3,27.9,3.35,4.88,.43]],
    206:[[0,-1.57,29.1,.27,3.16,.72],[0,.57,9,3.44,5.36,.72],[3,.6,4.11,.4,2.68,.63],[3,5.55,9.3,.4,2.61,.63]],
    207:[[2,1.3,26.8,7.08,7.83,.51],[2,.3,11.8,3.22,5.9,.56],[2,21.72,29.5,4.61,6.05,.41]],
    208:[[0,.54,29.37,.51,2.28,.48],[0,6.73,29.2,4.62,6.44,.47]]
  };
  c.detail(batch=>{
    const rand=variation(31*s.id);
    for(const [i,l,r,a,b,h]of strips[s.id]){
      const f=s.frames[i];
      const count=Math.ceil((r-l)*(b-a)*2.73);
      for(let j=0;j<count;j++){
        const u=l+rand()*(r-l),d=a+rand()*(b-a),y=grade(c,f,u,d)-.032;
        const length=(rand()*.69+.41)*h;
        const grass=greens[Math.floor(rand()*6)];
        for(let k=0;k<4;k++){
          const dx=.42*rand()-.21,dz=.37*rand()-.185;
          const w=.036+rand()*.062;
          batch.face(f.point(u-w,y,d-.039),f.point(u+w,y,d+.039),
            f.point(u+dx,y+length*(.62+rand()*.41),d+dz),grass);
        }
        if(j%13===1){
          const top=y+length*1.22;
          batch.face(f.point(u-.031,top-.139,d-.036),f.point(u+.031,top-.153,d+.029),
            f.point(u+.018,top,d),ash);
          batch.face(f.point(u+.02,y,d+.008),f.point(u-.02,y,d-.008),f.point(u+.017,top,d),greens[2]);
        }
      }
    }
  });
  if(s.id===208)timberYard(c,s.frames[0]);
}

// Pile of offcuts at the end of the lane, just west of the worn track.
function timberYard(c,f){
  const u=6.93,d=5.13;
  const top=(a,t,dy=0)=>{
    const x=u+1.68*Math.cos(a)*t,z=d+1.23*Math.sin(a)*t;
    const h=.92-.89*t**1.58+.062*Math.sin(a*3)*t;
    return f.point(x,grade(c,f,x,z)+h+dy,z);
  };
  const turn=Math.PI/6;
  for(let i=0;i<12;i++){
    const a=i*turn,b=a+turn;
    c.b.face(top(0,0),top(a,.53),top(b,.53),i%2?timber:bark);
    c.b.quad(top(a,.53),top(b,.53),top(b,1,-.115),top(a,1,-.115),i%3?timber:bark);
  }
  c.detail(b=>{
    const rand=variation(208);
    for(let i=0;i<136;i++){
      const a=rand()*Math.PI*2,t=.18+Math.sqrt(rand())*.94;
      const p=top(a,t,.069+rand()*.031),q=top(a+(rand()-.48)*1.64,Math.max(.14,t-.41*rand()),.078);
      beam(b,p,q,.082+.093*rand(),.062+.042*rand(),ends[i%6]);
    }
    for(let i=0;i<5;i++){
      const v=2.58+i*.24;
      const point=(x,t)=>f.point(x,grade(c,f,x,v)+.104+.113*Math.sin(t),v+.113*Math.cos(t));
      const a=-.6+.19*rand(),z=1.99+.27*rand();
      const colour=i%2?lime:bark;
      for(let j=0;j<7;j++){
        const t=j*2*Math.PI/7,r=(j+1)*2*Math.PI/7;
        b.quad(point(a,t),point(z,t),point(z,r),point(a,r),colour);
        for(const x of [a,z])b.face(f.point(x,grade(c,f,x,v)+.104,v),point(x,t),point(x,r),ash);
      }
    }
  });
  footprint(c,f,u-1.24,u+1.24,d-.96,d+.96);
}
