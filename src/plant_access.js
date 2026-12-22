// Metre coordinates, [x, height, z]. Each merged mesh describes its own
// walkable faces as it is built. Levels sharing an XZ footprint stay separate.
const maps=new WeakMap();
export function accessFor(scene){
  if(!maps.has(scene))maps.set(scene,walkSurfaces());
  return maps.get(scene);
}
export function walkSurfaces(){
  const cells=new Map(),size=6,paths=[],climbs=[];
  const index=x=>Math.floor(x/size);
  function add(kind,a,b,w,tag){
    const [x,h,z]=a,dx=b[0]-x,dz=b[2]-z,L=Math.hypot(dx,dz);
    if(L<.001||w<=0)return;
    const u=dx/L,v=dz/L,k=(b[1]-h)/L;
    const o={kind,x,z,h,L,k,u,v,w,tag};
    if(kind!==2)paths.push(o);
    const p=Math.abs(v)*w*.5+.53,q=Math.abs(u)*w*.5+.53;
    for(let i=index(Math.min(x,b[0])-p);i<=index(Math.max(x,b[0])+p);i++)
    for(let j=index(Math.min(z,b[2])-q);j<=index(Math.max(z,b[2])+q);j++){
      const key=i*65536+j;
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(o);
    }
  }
  // A floor approached from below is not a ceiling to snap onto. A person
  // can go under a flight only where there is actual headroom.
  function contact(x,z,feet,test=false){
    if(feet==null||!Number.isFinite(feet))return;
    const bucket=cells.get(index(x)*65536+index(z));
    if(!bucket)return;
    let sheet,flight,low=false,fence=false;
    for(const p of bucket){
      const dx=x-p.x,dz=z-p.z,t=dx*p.u+dz*p.v;
      if(t<-.4||t>p.L+.4)continue;
      const cross=Math.abs(dx*p.v-dz*p.u),d=cross-p.w/2;
      if(d>.36)continue;
      const y=p.h+Math.min(p.L,Math.max(0,t))*p.k,dy=y-feet;
      if(p.kind===2){
        if(t>-.16&&t<p.L+.16&&cross<.174&&dy>-.95&&dy<.36)fence=true;
        continue;
      }
      if(p.kind===3){
        if(t>0&&t<p.L&&Math.abs(dy)<.4&&Math.abs(d)<.16)fence=true;
        continue;
      }
      if(t<-.025||t>p.L+.025||d>.008)continue;
      if(dy>.37&&dy<1.94&&p.kind===1)low=true;
      if(Math.abs(dy)>.36)continue;
      if(p.kind===1){
        if(t>=-.008&&t<=p.L+.008&&d<-.145)flight=y;
      }else if(sheet==null||Math.abs(dy)<Math.abs(sheet-feet))sheet=y;
    }
    const height=flight??sheet;
    if(height!=null)return test?!fence:height;
    if(test&&(low||fence))return false;
    // The caller decides whether an edge joins another supported surface.
  }
  function slope(x,z,h){
    const near=cells.get(index(x)*65536+index(z));
    if(near)for(const p of near){
      if(p.kind!==1&&p.kind!==3)continue;
      const dx=x-p.x,dz=z-p.z,t=dx*p.u+dz*p.v;
      if(t>-.03&&t<p.L+.03&&Math.abs(dx*p.v-dz*p.u)<p.w/2&&Math.abs(h-p.h-t*p.k)<.35)return p;
    }
  }
  function climbAt(x,z,h,dir){
    let best,dist=.75**2;
    for(const t of climbs){
      const a=dir>0?t[0]:t.at(-1);
      if(Math.abs(a[1]-h)>.33||Math.abs(a[0]-x)>.75)continue;
      const d=(a[0]-x)**2+(a[2]-z)**2;
      if(d<dist){dist=d;best=t}
    }
    if(best)return dir>0?best:[...best].reverse();
  }
  function hint(x,z,h){
    const up=climbAt(x,z,h,1),down=climbAt(x,z,h,-1);
    if(up||down)return 'Скобы'+(up?'  ·  E вверх':'')+(down?'  ·  Q вниз':'');
    const near=cells.get(index(x)*65536+index(z));
    if(!near)return;
    for(const p of near){
      if(!p.tag?.note)continue;
      const dx=x-p.x,dz=z-p.z,t=dx*p.u+dz*p.v;
      if(t>=-.01&&t<=p.L+.01&&Math.abs(dx*p.v-dz*p.u)<=p.w/2&&Math.abs(h-p.h-t*p.k)<.25)return p.tag.note;
    }
  }
  const api={
    flight:(a,b,w,tag)=>add(1,a,b,w,tag),
    deck:(a,b,w,tag)=>add(0,a,b,w,tag),
    guard:(a,b)=>add(2,a,b,0.01),
    guide:(a,b,w)=>add(3,a,b,w),
    rect:(p,a,b,c,d,h,tag)=>add(0,p(a,(c+d)*.5,h),p(b,(c+d)*.5,h),Math.abs(d-c),tag),
    ladder:points=>climbs.push(points),climbs,climbAt,paths,contact,slope,hint
  };
  return api;
}


// A step is accepted only if there is support for the next foot. In
// particular the terrain below an open gallery is not its next tread.
export function walkStep(world,player,x,z,feet,level){
  if(!world.passable(x,z,feet))return false;
  const h=world.melt.heightAt(x,z,feet);
  if(h!==undefined||level!==undefined){
    const y=h??world.heightAt(x,z,feet);
    if(Math.abs(y-feet)>.37)return false;
  }
  player.x=x;
  player.z=z;
  return h;
}

export function walkDistance(world,player,dx,dz,metres,eye,level){
  const {melt}=world;
  let feet=level??player.y-eye;
  // A direct jump to a landing enters it with the same state as walking up.
  if(level==null){
    const h=melt.heightAt(player.x,player.z,feet);
    if(h!=null&&Math.abs(h-feet)<=.37)level=feet=h;
  }
  for(let left=metres;left>1e-6;){
    const slope=melt.routes.slope(player.x,player.z,feet);
    let u=dx,v=dz;
    if(slope){
      const dot=u*slope.u+v*slope.v;
      // Small heading errors on long inclines shouldn't carry a walker
      // against the rail. Deliberate lateral movement stays available.
      if(Math.abs(dot)>.95){
        u=Math.sign(dot)*slope.u;
        v=Math.sign(dot)*slope.v;
      }
      const pace=.68/Math.hypot(1,dot*slope.k);
      u*=pace;
      v*=pace;
    }
    const step=Math.min(left,level!=null||slope ? .095 : .19);
    left-=step;
    const x=player.x+step*u,z=player.z+step*v;
    let h=walkStep(world,player,x,z,feet,level);
    if(h===false&&Math.abs(u)>.001&&Math.abs(v)>.001){
      h=walkStep(world,player,x,player.z,feet,level);
      if(h===false)h=walkStep(world,player,player.x,z,feet,level);
    }
    if(h===false)break;
    level=h;
    feet=h??feet;
  }
  return level;
}


// A vertical ladder has two landings and a separate path in front of
// the rungs. E or Q takes the walker one landing at a time.
export function climbMotion(points,start){
  let legs=[start,...points],at=0,p=start;
  return distance=>{
    while(distance>0&&at<legs.length-1){
      const b=legs[at+1],d=Math.hypot(b[0]-p[0],b[1]-p[1],b[2]-p[2]);
      if(d<=distance){distance-=d;p=b;at++}
      else {p=p.map((x,i)=>x+(b[i]-x)*distance/d);break}
    }
    return {point:p,done:at===legs.length-1};
  };
}