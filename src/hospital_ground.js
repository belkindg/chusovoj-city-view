import plan from './hospital_plan.json';

// The medical campus sits on the bank above Shkolnaya. Heights here are local
// estimates, in metres above the scene datum. They constrain the ground mesh,
// not the windows. The service ranges 4777/4779 share a level and a party wall.
const clamp = t => Math.max(0, Math.min(1, t));
const fade = t => { t=clamp(t);return t*t*(3-2*t); };
function shape(points, level, apron, reach) {
  const xs=points.map(p=>p[0]), zs=points.map(p=>p[1]);
  const spans=[];
  for (let i=level==null ? 1 : 0; i<points.length; i++) {
    const [x,z,y]=points[(i+points.length-1)%points.length], [a,b,h]=points[i];
    const dx=a-x, dz=b-z;
    if (dx*dx+dz*dz>0) spans.push({x,z,y,dx,dz,dy:h-y,inv:1/(dx*dx+dz*dz)});
  }
  return {spans,level,apron,reach,x0:Math.min(...xs)-reach,z0:Math.min(...zs)-reach,
    x1:Math.max(...xs)+reach,z1:Math.max(...zs)+reach};
}
const pads = Object.entries(plan.levels).map(([key,v]) => shape(plan.outline[key],...v));
pads.push(shape([[-594,-1370],[-585.6,-1370],[-585.6,-1362],[-594,-1362]],45.91,.84,7));
// The lowest treads on the park side and the brown-roof ward fall between
// grid nodes. Extend the level ground a few metres beyond those two doors.
pads.push(shape([[-654,-1124],[-650,-1125],[-648,-1122],[-650,-1120]],33.4,1.75,6));
pads.push(shape([[-605,-1228],[-603.6,-1228.6],[-602.6,-1225],[-604,-1224.6]],44.83,1.4,5));
const lanes = plan.roads.map(([,width,line]) => shape(line,null,width*.56,width+5.5));

// Estimated foot access to the outbuilding above Shkolnaya. A direct drape
// over the DEM climbed 4 m in 10 m. Model two pedestrian flights on that
// section only, with a landing between them. No street shares this alignment.
export const parkStair={
  start:[-651.56,-1121.77],end:[-648,-1137.8],level:33.4,flights:[4.5,10.5],steps:12,tread:.375,rise:.169,
};
function parkPath(x,z,stock,hold,k){
  const {start,end,level,flights,steps,tread,rise}=parkStair;
  const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz);
  const u=x-start[0],v=z-start[1],s=(dx*u+dz*v)/length,d=Math.abs((dz*u-dx*v)/length);
  if(s<.1||s>23||d>5)return stock;
  const run=steps*tread;
  const h=level+steps*rise*(clamp((s-flights[0])/run)+clamp((s-flights[1])/run))+
    .19*Math.max(0,s-flights[1]-run);
  const weight=fade((5-d)/3)*fade((23-s)/5)*fade(s/2);
  hold[k]=Math.max(hold[k],weight);
  return stock+(h-stock)*weight;
}

function grade(x,z,stock,hold,k) {
  let sum=0, total=0, influence=0, pin=0;
  // The corners of a garage used to be almost ten metres apart vertically.
  // Interpolate only between terraces, keeping a nearly level strip to each
  // door. The lane profile guides the slope between disjoint building pads.
  for (const list of [pads,lanes]) for (const s of list) {
    if(x<s.x0 || x>s.x1 || z<s.z0 || z>s.z1)continue;
    let nearest=Infinity, y=s.level, inside=false;
    for(const e of s.spans){
      const u=x-e.x,v=z-e.z,t=clamp((u*e.dx+v*e.dz)*e.inv);
      const d=(u-e.dx*t)**2+(v-e.dz*t)**2;
      if(d<nearest) {
        nearest=d;
        if(s.level==null)y=e.y+t*e.dy;
      }
      if(s.level!=null && (v<0)!==(v<e.dz) && u<e.dx*v/e.dz)inside=!inside;
    }
    const d=inside?0:Math.sqrt(nearest);
    if(d>=s.reach)continue;
    const weight=fade((s.reach-d)/(s.reach-s.apron));
    if(s.level!=null && d<=Math.min(1.72,s.apron)){
      hold[k]=1;
      return y;
    }
    pin=Math.max(pin,s.level==null ? .43*fade(1-d/s.apron):.54*fade(2.5-d));
    const w=weight/(1.044-weight)*(s.level!=null?1:1.3);
    sum+=w*y;
    total+=w;
    influence=Math.max(influence,weight);
  }
  hold[k]=Math.max(pin,1-fade(influence*9),.015);
  return total ? stock+(sum/total-stock)*influence : stock;
}

function alignLanes(roads) {
  // Match the original axes by endpoint, since unrelated rows are also added
  // by the build. Keep their array positions stable for transport references.
  for(const [start,width,points] of plan.roads) {
    const line=points.flatMap(([x,z])=>[x,z]);
    const road=roads.find(([kind,,name,,,v]) => kind==='street' && !name &&
      (start && v[0]===start[0] && v[1]===start[1] || v.length===line.length && v.every((n,i)=>n===line[i])));
    if(road){road[1]=width;road[5]=line;}
    else roads.push(['street',width,'',false,false,line]);
  }
}

export function hospitalGround(city,heights,patches,gridHeight) {
  alignLanes(city.roads);
  const {min:[ox,oz],size:[nx,nz],step}=city.terrain;
  const sub=12,h=step/sub;
  const l=Math.floor((-775-ox)/step),t=Math.floor((-1380-oz)/step);
  const r=Math.ceil((-519-ox)/step),b=Math.ceil((-1096-oz)/step);
  const occupied=new Set(), work=[];
  for(const p of patches){
    const [left,top,right,bottom]=p.cells;
    if(left>=r||top>=b||right<=l||bottom<=t)continue;
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++)occupied.add(j*nx+i);
    if(p.sub)work.push(p);
  }
  for(let j=t;j<b;j++)for(let i=l;i<r;i++){
    if(occupied.has(j*nx+i))continue;
    let end=i+1;
    while(end<r&&!occupied.has(j*nx+end))end++;
    work.push({id:'hospital-'+(j*nx+i),cells:[i,j,end,j+1],min:[ox+i*step,oz+j*step]});
    i=end-1;
  }
  // Smooth across the joins of *all* old and new patches, pinning building
  // aprons and the original ground outside the grounds. A patch drawn on top
  // of an existing tile would leave the old bank visible through the yard.
  const stride=(r-l)*sub+1,depth=(b-t)*sub+1;
  const hold=new Float32Array(stride*depth), values=new Float32Array(hold.length);
  const tiles=[];
  for(const p of work) {
    const [x0,z0]=p.min,[left,top,right,bottom]=p.cells;
    const width=(right-left)*sub+1,rows=(bottom-top)*sub+1;
    const fine=new Float32Array(width*rows);
    const u=(left-l)*sub,v=(top-t)*sub;
    for(let j=0;j<rows;j++)for(let i=0;i<width;i++){
      const x=x0+i*h,z=z0+j*h;
      const y=p.heights?gridHeight(p.heights,...p.size,x0,z0,p.step,.01,x,z):
        gridHeight(heights,nx,nz,ox,oz,step,.1,x,z);
      fine[j*width+i]=y*100;
      if(u+i>=0&&u+i<stride&&v+j>=0&&v+j<depth){
        const k=u+i+(v+j)*stride;
        const next=grade(x,z,y,hold,k);
        values[k]=x>-660&&x< -638&&z> -1146&&z< -1120?parkPath(x,z,next,hold,k):next;
      }
    }
    tiles.push({p,fine,width,rows,u,v});
  }
  const target=values.slice();
  for(let pass=0;pass<24;pass++)for(let j=1;j<depth-1;j++)for(let i=1;i<stride-1;i++){
    const k=j*stride+i;
    if(!hold[k]||hold[k]===1)continue;
    const mean=(values[k-1]+values[k+1]+values[k-stride]+values[k+stride])*.25;
    values[k]=mean+(target[k]-mean)*hold[k];
  }
  for(const {p,fine,width,rows,u,v} of tiles) {
    let changed=false;
    for(let j=Math.max(0,-v);j<rows&&v+j<depth;j++)for(let i=Math.max(0,-u);i<width&&u+i<stride;i++){
      const next=100*values[u+i+(v+j)*stride];
      if(Math.abs(fine[j*width+i]-next)>.01)changed=true;
      fine[j*width+i]=next;
    }
    if(!changed)continue;
    if(!p.heights)patches.push(p);
    Object.assign(p,{sub,step:h,heights:fine,size:[width,rows]});
  }
}
