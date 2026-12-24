// West of Chusovoy. A single ground model is shared by the walking view,
// Direct3D export, bridges and settlements. Long rural roads use indexed
// strips, with additional vertices only where the ground actually bends.
import * as THREE from 'three';
import {villageBatches} from './ne_pol.js';
import {trace} from './ne_pol_ground.js';
import {roadDetails,widening} from './west_roads_detail.js';
import {joinApproaches} from './west_roads_join.mjs';
import plan from './west_roads.json';

const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const tone={h:[100,103,105],a:[112,112,111],m:[108,111,113],b:[144,143,137],g:[174,161,134],c:[148,143,127],
  d:[157,134,101],w:[166,143,108],p:[162,146,102],r:[157,106,76]};
const lift={h:.078,a:.067,m:.067,b:.067,g:.054,c:.059,d:.049,w:.051,p:.045,r:.048};
const period={h:12.6,a:9.5,m:12.6,b:12.1,g:17.6,c:6.3,d:21.3,w:23.7,p:14.6,r:4.8};
const cached=new WeakMap();
const marked=new Set([314964017,375515460,...(plan.marked??[])]);

// Periodic noise at two scales gives the clay, turf and chip seal separate
// patches of wear without a seam on every repeat of a road tile.
function field(nx,ny,random){
  const values=Float32Array.from({length:nx*ny},()=>random()*2-1);
  return (u,v)=>{
    const x=u*nx,y=v*ny,i=x|0,j=y|0;
    const a=i%nx,b=(i+1)%nx,r=j%ny*nx,s=(j+1)%ny*nx;
    const f=x-i,g=y-j,t=f*f*(3-2*f),w=g*g*(3-2*g);
    return (values[r+a]*(1-t)+values[r+b]*t)*(1-w)+
      (values[s+a]*(1-t)+values[s+b]*t)*w;
  };
}

// Tileable cross-sections. The four panels on the main road are respectively
// dashed, solid, open junction and unmarked crossing. The two wheel tracks on
// unsurfaced roads change their spacing with the width of the travelled way.
function roadTexture(texture,k){
  const main=k==='h',dirt=k==='d'||k==='w',panels=main||k==='m'?4:1;
  const base=tone[k],tile=panels>1?1024:k==='p'?256:512;
  let seed=k.charCodeAt(0)*2203;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  return texture((ctx,n)=>{
    const image=ctx.createImageData(n,n),pixels=image.data;
    const natural=dirt||k==='p'||k==='g';
    const patch=natural?field(6,23,rand):null,stones=natural?field(61,212,rand):null;
    for(let j=0;j<n;j++){
      const t=j/n,phase=TAU*t,wave=Math.sin(phase*3)*.009+Math.sin(phase*7)*.003;
      const wobble=.018*Math.sin(phase)+wave;
      const wear=.64+.16*Math.sin(phase*2)+.117*Math.cos(phase*5);
      const spread=.012*Math.sin(phase*4)+.006*Math.cos(phase*9);
      for(let i=0;i<n;i++){
        const index=4*(j*n+i),v=(i+.5)/n*panels,style=Math.floor(v);
        const u=v-style-.5,q=Math.abs(u),noise=rand()+rand()-1;
        let red=base[0],green=base[1],blue=base[2],grain=noise*24;
        if(main){
          const grit=q-.378+noise*.005;
          if(grit>0&&style<2){
            red=161;green=148;blue=127;grain=48*noise+rand()*13;
          }else{
            const wear=Math.min(Math.abs(q-.1),Math.abs(q-.265));
            grain+=6*clamp(1-wear/.039)+2.2*Math.sin(q*162);
            const paint=style<2&&Math.abs(q-.359)<.0061||
              style<3&&q<.0067&&(style===1||t<.267);
            if(paint){
              red=230;green=226;blue=209;
              if(rand()<.05)grain-=rand()*92;
            }
          }
        }else if(dirt){
          const open=k==='d';
          const clay=patch(v,t),chip=stones(v,t);
          const a=Math.abs(u+wobble+.008*clay+.004*noise);
          const dx=a-(open?.273:.212)-spread;
          const track=clamp((.13-Math.abs(dx))*10);
          const rut=clamp((.017-Math.abs(Math.abs(dx)-.047-chip*.008))*55);
          const crown=open?clamp((.207-a)*6.8)*wear:clamp((.124-a)*7)*.13;
          const rim=clamp((a-(open?.374:.431))*10);
          const grass=clamp((crown+rim)*1.18+clay*.29+chip*.27+noise*.14);
          const bare=clamp(track*(.84+.24*clay)-rut*.55);
          red+=20*bare-56*grass;green+=17*bare-17*grass;blue+=12*bare-35*grass;
          grain=noise*30+clay*19+chip*12-rut*(open?16:9)+Math.sin(233*dx)*2.1;
          if(rand()<.014)grain-=rand()*36;
        }else if(k==='r'){
          grain=noise*41;
          if(q>.445&&q<.472){red=225;green=211;blue=192;}
        }else if(k==='p'){
          const soil=patch(v,t),leaf=stones(v,t);
          const side=clamp((Math.abs(u+wobble*1.6)+leaf*.062+soil*.09-.19)*4.4);
          red-=side*51;green-=side*21;blue-=side*39;
          grain=noise*31+soil*14+leaf*11;
        }else if(k==='a'||k==='b'||k==='m'){
          const worn=Math.min(Math.abs(q-.13),Math.abs(q-.37));
          grain+=clamp(1-worn*20)*(k==='b'?17:6);
          if(rand()<.017)grain-=rand()*33;
          if(k==='b'){
            const joint=(t+wave*.15+.5)% .5;
            if(joint<.0041||q<.007)grain-=30+rand()*19;
          }
          const line=(style<2&&Math.abs(q-.457)<.008)||
            (style<3&&q<.0085&&(style===1||t<.26));
          if(k!=='a'&&line){
            red=219;green=215;blue=203;grain-=rand()*(k==='b'?43:19);
          }
        }else{
          const outside=clamp((q+noise*.02-.41)*11);
          const track=clamp(1-Math.abs(q-.23+wave)*14);
          grain=noise*(k==='c'?53:45)+track*8-outside*14;
          if(rand()<.056)grain+=rand()*72-44;
          if(k==='g'){
            const soil=patch(v,t),chip=stones(v,t);
            grain=noise*32+soil*9+chip*13+track*9-outside*19;
            if(Math.abs(chip)>.62)grain+=chip*23;
          }
          if(k==='c'){
            const a=Math.floor(t*68);
            const seam=Math.min((q*42+.5*(a%2))%1,(t*68)%1);
            if(seam<.10)grain-=rand()*24;
          }
        }
        pixels[index]=red+grain;pixels[index+1]=green+grain;
        pixels[index+2]=blue+grain;pixels[index+3]=255;
      }
    }
    ctx.putImageData(image,0,0);
  },tile);
}

function material(texture,k){
  if(!texture){
    const [r,g,b]=tone[k];
    return new THREE.MeshLambertMaterial({color:(r<<16)+(g<<8)+b,side:THREE.DoubleSide});
  }
  if(!cached.has(texture))cached.set(texture,{});
  const set=cached.get(texture);
  return set[k]??=new THREE.MeshLambertMaterial({
    map:roadTexture(texture,k),side:THREE.DoubleSide
  });
}

// A terrain triangle can cross a road obliquely. Test the actual rendered
// diagonal as well as the two edges. Only split the face that would otherwise
// clip the ground or float at the lip of a cutting. A shared edge is sampled
// identically in both faces, including at the boundary of a drawing tile.
function drape({positions:p,uv,faces,kind},at){
  const out=[],cut=new Map(),h=lift[kind],margin=Math.min(.044,h-.012);
  const vertex=(x,y,z,u,v)=>{
    const n=p.length/3;
    p.push(x,y,z);uv.push(u,v);
    return n;
  };
  const midpoint=(i,j)=>{
    const a=3*i,b=3*j;
    const x=(p[a]+p[b])*.5,z=(p[a+2]+p[b+2])*.5;
    const y=at(x,z)+h;
    const error=y-(p[a+1]+p[b+1])*.5;
    if(error<margin&&error>-.132){
      const length2=(p[a]-p[b])**2+(p[a+2]-p[b+2])**2;
      if(length2<.04||length2<=1.96&&Math.abs(p[a+1]-p[b+1])<.105)return -1;
      // Compare the quarter points with the straight edge actually drawn.
      // The terrain sample at midspan may already lie above its chord.
      const chord=(p[a+1]+p[b+1])*.5;
      const lower=at((p[a]+x)*.5,(p[a+2]+z)*.5)+h-(p[a+1]+chord)*.5;
      const upper=at((p[b]+x)*.5,(p[b+2]+z)*.5)+h-(p[b+1]+chord)*.5;
      if(Math.max(lower,upper)<margin&&Math.min(lower,upper)>-.139)return -1;
    }
    const key=Math.min(i,j)*1e7+Math.max(i,j);
    if(!cut.has(key)){
      cut.set(key,vertex(x,y,z,(uv[2*i]+uv[2*j])*.5,(uv[2*i+1]+uv[2*j+1])*.5));
    }
    return cut.get(key);
  };
  const split=(i,j,m)=>{
    if(m!==-1)return m;
    const key=Math.min(i,j)*1e7+Math.max(i,j);
    if(!cut.has(key)){
      const a=3*i,b=3*j;
      cut.set(key,vertex((p[a]+p[b])*.5,(p[a+1]+p[b+1])*.5,(p[a+2]+p[b+2])*.5,
        (uv[2*i]+uv[2*j])*.5,(uv[2*i+1]+uv[2*j+1])*.5));
    }
    return cut.get(key);
  };
  const face=(i,j,k,depth=0)=>{
    if(depth>=7){out.push(i,j,k);return;}
    let m=midpoint(i,j),n=midpoint(j,k),o=midpoint(k,i);
    if(m===-1&&n===-1&&o===-1){
      const a=3*i,b=3*j,c=3*k;
      const x=(p[a]+p[b]+p[c])/3,z=(p[a+2]+p[b+2]+p[c+2])/3,y=at(x,z)+h;
      const delta=y-(p[a+1]+p[b+1]+p[c+1])/3;
      if(delta<margin&&delta>-.14){out.push(i,j,k);return;}
    }
    m=split(i,j,m);n=split(j,k,n);o=split(k,i,o);
    const next=depth+1;
    face(i,m,o,next);face(j,n,m,next);face(k,o,n,next);face(m,n,o,next);
  };
  for(let i=0;i<faces.length;i+=3)face(faces[i],faces[i+1],faces[i+2]);
  return out;
}

function layers(scene,texture,at){
  const grids=new Map();
  const select=(k,x,z)=>{
    const key=k+'_'+Math.floor(x/1900)+'_'+Math.floor(z/1900);
    let out=grids.get(key);
    if(!out){
      out={kind:k,positions:[],uv:[],faces:[]};grids.set(key,out);
    }
    return out;
  };
  function finish(){
    for(const tile of grids.values()){
      const {kind,positions,uv}=tile;
      if(!tile.faces.length)continue;
      const faces=drape(tile,at);
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(faces);
      g.computeVertexNormals();
      const normal=g.attributes.normal.array;
      const packed=Int8Array.from(normal,v=>Math.round(127*v));
      g.setAttribute('normal',new THREE.BufferAttribute(packed,3,true));
      const road=new THREE.Mesh(g,material(texture,kind));
      road.name='Западные дороги · '+kind;
      road.receiveShadow=true;
      scene.add(road);
    }
    grids.clear();
  }
  return {select,finish};
}

const id=(x,z)=>Math.round(x*100)+','+Math.round(z*100);

function highway(roads,spans){
  const joins=new Map(),ends=new Set(),other=new Set();
  for(const [,w,k,p,key] of roads){
    if(k==='h'||marked.has(key)){
      for(const [x,z] of p)joins.set(id(x,z),[x,z]);
      if(spans.has(key))for(const [x,z] of p)ends.add(id(x,z));
    }else if(k!=='p'&&w>=2.5){
      for(const [x,z] of p)other.add(id(x,z));
    }
  }
  const points=[];
  for(const [index,p] of joins){
    if(other.has(index))points.push([...p,1]);
    if(ends.has(index))points.push([...p,2]);
  }
  for(const [x,z] of plan.crossings)points.push([x,z,3]);
  for(const [x,z] of plan.stops)points.push([x,z,4]);
  // Return a paint panel and the minimum safe shoulder next to a junction.
  return (x,z)=>{
    if(widening(x,z)>0)return 3;
    let style=0;
    for(const [u,v,code] of points){
      if(Math.abs(x-u)>100||Math.abs(z-v)>100)continue;
      const dd=(x-u)**2+(z-v)**2;
      if((code===3&&dd<9**2)||(code===1&&dd<12**2))return 3;
      if((code===4&&dd<30**2)||(code===1&&dd<22**2))style=2;
      if(!style&&dd<(code===2?32:68)**2)style=1;
    }
    return style;
  };
}

// Ease sparse survey bends within the width of a wheel track. Shared
// junctions and endpoints stay at the exact elevation and position used by
// the road graph, bridges, level crossings and yard entrances.
function ruralPath(points,width,joints){
  if(points.length<3)return points;
  const line=[points[0]];
  for(let j=1;j+1<points.length;j++){
    const [x,z]=points[j],[l,t]=points[j-1],[r,b]=points[j+1];
    const a=Math.hypot(l-x,t-z),c=Math.hypot(r-x,b-z);
    if(a<3.4||c<3.4||joints.has(id(x,z))){
      line.push(points[j]);continue;
    }
    const u=(l-x)/a,v=(t-z)/a,p=(r-x)/c,q=(b-z)/c;
    const bend=Math.hypot(u+p,v+q);
    if(bend<.13||bend>1.62){line.push(points[j]);continue;}
    // Quadratic midpoint displacement = trim * bend / 4.
    const trim=Math.min(a*.38,c*.38,5.9,Math.min(1.79,width*.57)/bend);
    const knot=w=>{
      const s=(1-w)**2*trim,d=w*w*trim;
      line.push([x+u*s+p*d,z+v*s+q*d]);
    };
    knot(0);knot(.34);knot(.66);knot(1);
  }
  line.push(points.at(-1));
  return line;
}

// Adapt the longitudinal spacing to the interpolated triangular terrain. A
// third sample across a broad road avoids cutting the crown on side slopes.
function pave(at,batches,mark,joints,[,width,kind,points,way]){
  if(points.length<2)return;
  const k=way===690231349?'r':[690241993,902142498,902143609].includes(way)?'b':
    marked.has(way)?'m':kind==='d'&&width>3.21?'w':kind;
  const main=k==='h',paint=main||k==='m',broad=width>4.7;
  const rural=kind==='d'||kind==='p'||kind==='g';
  const path=rural?ruralPath(points,width,joints):points;
  const phase=rural?Math.abs(points[0][0]*.118+points[0][1]*.307)%1:0;
  const rows=trace(path,main?8.6:broad?11:14);
  if(rows.length<2)return;
  const tol=main?.039:broad?.048:.046;
  const half=width/2,level=lift[k],cols=broad?3:2;
  const station=r=>{
    const edge=kind==='d'&&!joints.has(id(r.x,r.z))?
      clamp(Math.min(r.s,rows.at(-1).s-r.s)/5)*(.053*Math.sin(r.x*.23-r.z*.07)+.045*Math.cos(r.s*.378)):0;
    const w=main?half-.45*clamp((r.x+8842)/88):half+edge;
    // 0.378 of a highway tile is one side of its carriageway.
    const extent=main?Math.max(w/.756,w+widening(r.x,r.z)+.15):w;
    const u=extent*r.nx,v=extent*r.nz;
    const low=at(r.x-u,r.z-v)+level,high=at(r.x+u,r.z+v)+level;
    const centre=at(r.x,r.z)+level;
    const crown=broad?0:Math.min(.038,Math.max(0,centre-.017-(low+high)/2));
    return {...r,u,v,low:low+crown,high:high+crown,centre};
  };
  let lastGrid=null,lastPanel=-1,lastVertex=0;
  const add=(target,p,mode)=>{
    const {positions,uv}=target,n=positions.length/3;
    const first=paint?(mode+.008)/4:.007,last=paint?(mode+.992)/4:.993;
    const t=p.s/period[k]+phase+(rural?.13*Math.sin(p.s*.063+TAU*phase):0);
    positions.push(p.x-p.u,p.low,p.z-p.v);
    uv.push(first,t);
    if(broad){
      positions.push(p.x,p.centre,p.z);
      uv.push((first+last)*.5,t);
    }
    positions.push(p.x+p.u,p.high,p.z+p.v);
    uv.push(last,t);
    return n;
  };
  const join=(a,b,depth=0)=>{
    const dx=b.x-a.x,dz=b.z-a.z,len=b.s-a.s;
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
    if(len>2.25&&depth<4){
      const m=station({x,z,nx:dz/len,nz:-dx/len,s:(a.s+b.s)/2});
      const err=Math.max(Math.abs(m.low-(a.low+b.low)/2),
        Math.abs(m.high-(a.high+b.high)/2),Math.abs(m.centre-(a.centre+b.centre)/2));
      if(err>tol||paint&&len>4&&mark(a.x,a.z)!==mark(b.x,b.z)){
        join(a,m,depth+1);join(m,b,depth+1);return;
      }
    }
    const target=batches.select(k,x,z),mode=paint?mark(x,z):0;
    const i=lastGrid===target&&lastPanel===mode?lastVertex:add(target,a,mode);
    const j=add(target,b,mode);
    for(let h=0;h<cols-1;h++)target.faces.push(i+h,j+h,j+h+1,i+h,j+h+1,i+h+1);
    lastGrid=target;lastPanel=mode;lastVertex=j;
  };
  let a=station(rows[0]);
  for(let i=1;i<rows.length;i++){
    const b=station(rows[i]);
    join(a,b);
    a=b;
  }
}

export function build(ground,scene,context,westAddRoads=[]){
  const at=(x,z)=>ground.heightAt(x,z),surface=layers(scene,context.texture,at);
  const roads=joinApproaches(plan,westAddRoads),spans=new Set(plan.bridges);
  const mark=highway(roads,spans);
  const seen=new Set(),joints=new Set();
  for(const [,,,p] of roads)for(const [x,z] of p){
    const key=id(x,z);
    if(seen.has(key))joints.add(key);
    seen.add(key);
  }
  for(const row of roads)if(!spans.has(row[4]))pave(at,surface,mark,joints,row);
  surface.finish();
  const {cell,finish}=villageBatches(ground,scene,context,'Обочины и остановки');
  roadDetails(cell,roads,plan);
  return finish();
}
