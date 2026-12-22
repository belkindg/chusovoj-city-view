// The two outer reaches meet the village water at the levels in ne_pol_plan.
// Positions along the channel are (east, south, level). Widths and small
// water crossings in the forest are modelled where the OSM lines intersect.
import {Color,MeshLambertMaterial,DoubleSide} from 'three';
import reaches from './ne_stream.json';
import {beam} from './plant.js';

export const streamLines=[...reaches.map(r=>r.points)].map(row=>row.flatMap(([x,z])=>[x,z]));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function smooth(x){x=clamp(x);return x*x*(3-2*x);}
const cells=new Map(), size=32;
function index(x,z){return Math.floor(x/size)*4096+Math.floor(z/size);}
for(const {points,culverts} of reaches){
  let metre=0;
  const sections=points.map(([x,z,w],i)=>{
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    metre+=Math.hypot(x-a[0],z-a[1]);
    const end=culverts.find(([l,r])=>l===i||r===i);
    const width=.88+.103*Math.sin(metre*.121)+.145*Math.sin(metre*.037);
    const edge=i===0&&points.length<100||i===points.length-1&&points.length>100;
    return {x,z,w,nx:-dz/len,nz:dx/len,metre,
      width:edge?.09:end?.45:width,pipe:culverts.some(([l,r])=>i>l&&i<r)};
  });
  for(const [l,r] of culverts) {
    for(let i=l;i<=r;i++){
      sections[i].cover=Math.min(sections[i].metre-sections[l].metre,sections[r].metre-sections[i].metre);
    }
  }
  for(let k=1;k<sections.length;k++){
    const a=sections[k-1],b=sections[k];
    const dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
    if(len2<1e-6)continue;
    const radius=(a.x<10140&&a.z>-3890)?38:16;
    const x0=Math.floor((Math.min(a.x,b.x)-radius)/size), x1=Math.floor((Math.max(a.x,b.x)+radius)/size);
    const z0=Math.floor((Math.min(a.z,b.z)-radius)/size), z1=Math.floor((Math.max(a.z,b.z)+radius)/size);
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
      const key=i*4096+j;
      if(!cells.has(key))cells.set(key,{sections:[],bounds:[i*size,j*size,(i+1)*size,(j+1)*size]});
      cells.get(key).sections.push({a,b,dx,dz,len2,radius,pipe:a.pipe||b.pipe});
    }
  }
  // Derive at runtime. The HTML stores only the centreline.
  Object.defineProperty(points,'sections',{value:sections});
}

function pick(x,z){
  const cell=cells.get(index(x,z));
  if(!cell)return;
  let best=Infinity,m,t;
  for(const s of cell.sections){
    const u=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len2);
    const d2=(x-s.a.x-s.dx*u)**2+(z-s.a.z-s.dz*u)**2;
    if(d2<best){best=d2;m=s;t=u;}
  }
  if(!m||best>=m.radius*m.radius)return;
  return {d:Math.sqrt(best),level:m.a.w+(m.b.w-m.a.w)*t,t,m};
}
export function clears(x,z) {
  if(z> -3290||z< -5750||x>13545||x<9870)return false;
  const q=pick(x,z);
  return q&&q.d<2.8;
}
export function grades(){
  function gradeGround(x,z,natural){
    const q=pick(x,z);
    if(!q)return;
    const {level,d,m,t}=q;
    const cover=(m.a.cover??0)*(1-t)+(m.b.cover??0)*t;
    if(cover>2.48)return;
    const weight=1-smooth((d-2.4)/(m.radius-2.4));
    const bed=level-.28+.265*clamp(d-.84,0,2.06)+.098*Math.max(0,d-2.9);
    // Natural returns meet the pipe headwall. The crossing profile wins
    // under the track, allowing the forest roads to retain a continuous deck.
    const ray=(x-11475.295)*.96-(z+5553.947)*.28;
    let blend=weight*(1-smooth((cover-.54)/1.94));
    if(Math.abs(x-11475)<25&&Math.abs(z+5554)<22)blend*=smooth((Math.abs(ray)-1.96)/1.83);
    if(blend<.001)return;
    return {y:natural+(bed-natural)*blend,weight:blend,distance:d+.15};
  }
  const fine=reaches.flatMap(({culverts,points})=>culverts.flatMap(([a,b])=>
    [a,b].map(i=>{const [x,z]=points[i];return {bounds:[x-4,z-4,x+4,z+4],spacing:.65,gradeGround};})));
  return fine.concat(Array.from(cells.values(),({bounds})=>({bounds,spacing:1.8,gradeGround})));
}

function random(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);}
const silt=new Color('#968061'),soil=new Color('#766348'),grass=new Color('#718252'),edge=new Color('#6a7751');
const cement=new Color('#a69e8c'), wall=new Color('#77756c'),inside=new Color('#3e4340'),blue=new Color('#53797a');
const greens=['#768042','#9b994c','#818c47','#566b3b','#a99866'].map(c=>new Color(c));
const rock=['#6a655c','#a7a08b','#787469','#998878'].map(c=>new Color(c));
function reed(batch,x,z,y,rng){
  const h=.31+.59*rng();
  for(let i=0;i<5;i++){
    const u=x+(rng()-.5)*.25,v=z+(rng()-.5)*.25,c=greens[Math.floor(rng()*greens.length)];
    const a=rng()*6.283,s=Math.sin(a),t=Math.cos(a),l=h*(.6+.5*rng());
    batch.face([u-.033*s,y-.09,v+.033*t],[u+.033*s,y-.09,v-.033*t],[u+t*.16,y+l,v+s*.16],c);
  }
}
function stone(batch,x,z,y,rng){
  const a=.08+rng()*.29,b=a*(.5+.35*rng()),h=b*(.4+rng()*.5);
  const c=rock[Math.floor(rng()*rock.length)],top=[x+a*.17,y+h,z-.24*b];
  const ring=[[x-a,y-.025,z],[x-a*.34,y-.015,z+b],[x+.79*a,y,z+.55*b],[x+a,y-.02,z-b*.34],[x,y-.04,z-b]];
  ring.forEach((p,i)=>batch.face(p,ring[(i+1)%5],top,c));
}

function portal(batch,points,i,sign,crest,ground,surface){
  const [x,z,w]=points[i],b=points[i+sign],dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz);
  const point=(u,v,y)=>[x+(dx*v-dz*u)/len,y,z+(dz*v+dx*u)/len];
  const fill=ground.heightAt(x+dx*2.8/len,z+dz*2.8/len);
  const top=Math.max(w+.72,Math.min(w+1.59,crest+.16,fill+.13));
  const lip=Math.min(w+.52,top-.13);
  const rect=(u,v,y,Y,r,s,tint)=>{
    const p=[[u,y],[v,y],[v,Y],[u,Y]].map(([d,h])=>point(d,r,h));
    const q=[[u,y],[v,y],[v,Y],[u,Y]].map(([d,h])=>point(d,s,h));
    batch.quad(...p,tint);batch.quad(...q,tint);
    for(let k=0;k<4;k++){const l=(k+1)%4;batch.quad(p[k],p[l],q[l],q[k],tint);}
  };
  rect(-1.65,-.52,w-.51,lip,-.14,.26,wall);
  rect(.52,1.65,w-.51,lip,-.14,.26,wall);
  rect(-1.69,1.69,lip,top,-.16,.28,cement);
  rect(-.52,.52,w-.15,lip,.35,.44,inside);
  surface.quad(point(-.49,-.6,w-.006),point(-.49,.5,w),point(.49,.5,w),point(.49,-.6,w-.006),blue);
  for(const d of [-1,1]) {
    const A=point(d*1.64,.19,top-.07),B=point(d*1.94,2.5,0);
    B[1]=ground.heightAt(B[0],B[2])-.09;
    batch.quad(A,B,point(d*1.94,2.5,w-.4),point(d*1.64,.19,w-.4),wall);
  }
  for(const d of [-1,1]){
    beam(batch,point(.64*d,-.03,w+.06),point(1.46*d,-1.62,w),.2,.7,wall);
    beam(batch,point(.64*d,-.03,w+.428),point(1.46*d,-1.62,w+.37),.245,.06,cement);
  }
}


export function build(ground,scene,{Triangles,data,water}){
  const rng=random(730204038),banks=new Triangles(),surface=new Triangles(),plants=new Triangles();
  const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  const at=(s,u,y)=>[s.x+s.nx*u,y,s.z+s.nz*u];
  for(const {points,culverts} of reaches) {
    const sections=points.sections;
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i];
      if(a.pipe||b.pipe)continue;
      surface.quad(at(a,-a.width,a.w),at(b,-b.width,b.w),at(b,b.width,b.w),at(a,a.width,a.w),blue);
      for(const side of [-1,1]){
        const profile=s=>{
          const m=s.metre*side;
          const p=at(s,side*(2.57+.19*Math.cos(m*.21)),0);
          p[1]=ground.heightAt(p[0],p[2])+.015;
          return [at(s,s.width*side*.98,s.w-.027),
            at(s,side*(s.width+.19+.1*Math.sin(m*.22)),s.w+.052),
            at(s,side*(s.width+.47+.1*Math.cos(m*.33)),s.w+.11),
            at(s,side*(s.width+.82),s.w+.16),p];
        };
        const A=profile(a),B=profile(b);
        [soil,silt,edge,grass].forEach((c,k)=>banks.quad(A[k],B[k],B[k+1],A[k+1],c));
        if(rng()<.16)stone(plants,A[1][0],A[1][2],A[1][1],rng);
        if(rng()<.098)for(let j=0;j<3;j++)reed(plants,A[2][0]+rng()*.4-.2,A[2][2]+rng()*.4-.2,A[2][1],rng);
      }
    }
    for(const [start,end,h] of culverts){
      portal(banks,points,start,1,h,ground,surface);portal(banks,points,end,-1,h,ground,surface);
    }
  }
  // Linger in sheltered parts of the small lakes. Reeds wax and wane
  // along the bank, leaving beaches and road edges clear.
  for(const [,level,ring] of data.nePonds||[]){
    let s=0;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=Math.hypot(u-x,v-z);
      const n=Math.ceil(length/.86);
      for(let k=0;k<n;k++) {
        s+=length/n;
        const m=(k+.3+.4*rng())/n,X=x+(u-x)*m,Z=z+(v-z)*m;
        if(Math.sin(s*.14)+.58*Math.cos(s*.39)<.41||rng()<.18)continue;
        const Y=ground.heightAt(X,Z);
        if(Math.abs(Y-level)>.25)continue;
        if(rng()<.11)stone(plants,X,Z,Math.max(Y,level),rng);
        else for(let b=0;b<4;b++)reed(plants,X+.87*rng()-.43,Z+.87*rng()-.43,Math.max(Y,level),rng);
      }
    }
  }
  for(const [batch,material,name]of [[banks,mat,'Ручей у Половинки · берега'],[surface,water,'Половинка · вода'],[plants,mat,'Прибрежные травы']]){
    if(!batch.position.length)continue;
    const mesh=batch.mesh(material);
    mesh.name=name;mesh.castShadow=false;scene.add(mesh);
  }
}
