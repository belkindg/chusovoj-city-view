import * as THREE from 'three';
import {beam} from './plant.js';
import {col} from './ne_pol_houses.js';
import {salt} from './west_houses.js';
import {exteriorFinishes} from './west_finishes.js';

const hex={
  grass:'#899e59',park:'#839b59',yard:'#a09e74',soil:'#83674d',parking:'#968e80',
  asphalt:'#6a6b6b',concrete:'#b7b1a2',gravel:'#ab9e86',beds:'#7e6147',orchard:'#819755',
  cemetery:'#8d985f',sand:'#bcab82',court:'#a28d71',garden:'#938354'
};
const fenceColors={
  picket:['#b8a075','#a99e88','#74917a','#86a79a','#7f8584'],
  wood:['#88644a','#906e50','#98805d','#847963','#755a47','#877259'],
  metal:['#617366','#7f4339','#727978','#486278','#835c54','#717d84'],
  mesh:['#7a8171','#838881','#85908a'], wire:['#686961','#77766f'],
  stone:['#8c8678','#867a6e'],hedge:['#5b7545','#61834d','#608043']
};
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const tint=col('#68655a'),post=col('#655747'),steel=col('#5b605b');

export function yardMaterials(texture){
  const make=(draw,alphaTest=0)=>new THREE.MeshLambertMaterial({
    map:texture(draw,256),side:THREE.DoubleSide,vertexColors:true,alphaTest
  });
  const boards=(gaps,tip)=>(ctx,n)=>{
    for(let i=0;i<16;i++){
      const x=i*16,y=tip?14+(13*i%9):0,w=gaps?12:16;
      const k=235-((i*23)%25);
      ctx.fillStyle='rgb('+[k,k,k].join(',')+')';
      ctx.fillRect(x,y,w,n-y);
      if(tip){
        ctx.beginPath();ctx.moveTo(x,y+1);ctx.lineTo(x+w/2,y-9);ctx.lineTo(x+w,y+1);ctx.fill();
      }
      ctx.fillStyle='rgba(0,0,0,.23)';ctx.fillRect(x+w-1,y,1,n);
      ctx.fillStyle='rgba(255,255,255,.44)';ctx.fillRect(x+1,y,1,n);
      for(let j=0;j<9;j++){
        ctx.fillStyle='rgba(50,38,14,.08)';ctx.fillRect(x+2+(5*j+3*i)%(w-3),y+19*j,1,38);
      }
    }
  };
  return {
    ...exteriorFinishes(),
    slats:make(boards(false,false)),picket:make(boards(true,true),.43),
    chain:make((ctx,n)=>{
      ctx.strokeStyle='#dededc';ctx.lineWidth=2.0;
      for(let i=-n;i<=2*n;i+=16){
        ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+n,n);ctx.stroke();
        ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-n,n);ctx.stroke();
      }
    },.2),
    furrows:make((ctx,n)=>{
      for(let x=0;x<n;x++){
        const v=Math.round(208+27*Math.cos(Math.PI*x/16)+17*Math.sin(x*.393));
        ctx.fillStyle='rgb('+[v,v,v].join(',')+')';ctx.fillRect(x,0,1,n);
      }
      for(let x=0;x<n;x+=32)for(let j=0;j<13;j++){
        const d=((j*799+x*53)%5)-2;
        ctx.fillStyle='rgba(95,153,48,.81)';ctx.beginPath();
        ctx.ellipse(x+5+d,8+j*20,6.25+d,8.75-d,d*.34,0,Math.PI*2);ctx.fill();
      }
    }),
  };
}

// Clip against the two actual elevation triangles in each affected cell.
// The toe of a path has the same height through a change in DEM pitch as a
// footprint next to it. Coarse sampling of just the four corners fails here.
function cut(path,a,b,c){
  const out=[];
  let prev=path[path.length-1],d0=a*prev[0]+b*prev[1]+c;
  for(const v of path){
    const d=a*v[0]+b*v[1]+c;
    if((d0<0)!==(d<0)){
      const t=d0/(d0-d);
      out.push([prev[0]+(v[0]-prev[0])*t,prev[1]+(v[1]-prev[1])*t]);
    }
    if(d>=0)out.push(v);
    d0=d;prev=v;
  }
  return out;
}
function strip(p,l,t,r,b){
  if(p.length>2)p=cut(p,1,0,-l);
  if(p.length>2)p=cut(p,-1,0,r);
  if(p.length>2)p=cut(p,0,1,-t);
  if(p.length>2)p=cut(p,0,-1,b);
  return p;
}
function bounds(p){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const [x,z] of p){l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z)}
  return [l,t,r,b];
}
function convex(p){
  let sign=0;
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length];
    const t=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
    if(Math.abs(t)<.0001)continue;
    if(sign*t<0)return false;
    sign=Math.sign(t);
  }
  return true;
}
export function surface(c,w,p,type,delta,color){
  if(!p?.length||p.length<3)return;
  const bed=type==='beds',asphalt=type==='asphalt'||type==='parking';
  const batch=asphalt?c.street:bed?c.furrows:c.loose,fill=col(color||hex[type]||hex.yard);
  const [ox,oz]=w.min,nx=w.size[0];
  let ux=1,uz=0;
  if(bed){
    let longest=0;
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],d=distance(a,b);
      if(d>longest){ux=(b[0]-a[0])/d;uz=(b[1]-a[1])/d;longest=d}
    }
  }
  function add(v){
    if(v.length<3)return;
    const pts=v.map(([x,z])=>[x,c.at(x,z)+delta,z]);
    const tex=bed?v.map(([x,z])=>[(x*uz-z*ux)/4.36,(x*ux+z*uz)/5.9]):null;
    for(let i=2;i<v.length;i++){
      const a=pts[0],b=pts[i-1],d=pts[i];
      const up=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);
      if(Math.abs(up)<.00008)continue;
      const k=up>0?i-1:i,h=k===i?i-1:i;
      batch.face(a,pts[k],pts[h],fill,tex?[tex[0],tex[k],tex[h]]:null);
    }
  }
  function lay(poly){
    const [l,t,r,b]=bounds(poly);
    for(let j=Math.floor((t-oz)/18);j<Math.ceil((b-oz)/18);j++){
      const y=oz+18*j;
      for(let i=Math.floor((l-ox)/18);i<Math.ceil((r-ox)/18);i++){
        const x=ox+18*i,base=strip(poly,x,y,x+18,y+18);
        if(base.length<3)continue;
        const s=w.insets[w.which[j*nx+i]-1]?.step??w.easternSteps?.get(j*nx+i)??18;
        const [a,d,e,f]=bounds(base);
        const u0=Math.max(0,Math.floor((a-x)/s)),v0=Math.max(0,Math.floor((d-y)/s));
        const u1=Math.min(18/s,Math.ceil((e-x)/s)),v1=Math.min(18/s,Math.ceil((f-y)/s));
        for(let j=v0;j<v1;j++)for(let i=u0;i<u1;i++){
          const u=x+i*s,v=y+j*s;
          const part=s===18?base:strip(base,u,v,u+s,v+s);
          if(part.length<3)continue;
          add(cut(part,-1,-1,u+v+s));
          add(cut(part,1,1,-u-v-s));
        }
      }
    }
  }
  if(convex(p))lay(p);
  else{
    const q=p.map(([x,z])=>new THREE.Vector2(x,z));
    for(const tri of THREE.ShapeUtils.triangulateShape(q,[]))lay(tri.map(i=>p[i]));
  }
}
export function path(c,w,width,line,type){
  const shade=type==='a'?'asphalt':type==='g'||type==='c'?'gravel':type==='p'?'yard':'sand';
  const vec=[];
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],L=Math.hypot(a-x,b-z);
    if(L<.02)continue;
    vec.push({p:[x,z],b:[a,b],dx:(a-x)/L,dz:(b-z)/L});
  }
  const side=(u,other,s)=>{
    const d=width*.5/Math.max(.83,1+u.dx*other.dx+u.dz*other.dz);
    return [(u.dz+other.dz)*s*d,-(u.dx+other.dx)*s*d];
  };
  for(let i=0;i<vec.length;i++){
    const v=vec[i];
    function at(pt,r,s){
      const [x,z]=side(v,vec[r]??v,s);
      return [pt[0]+x,pt[1]+z];
    }
    surface(c,w,[at(v.p,i-1,-1),at(v.p,i-1,1),at(v.b,i+1,1),at(v.b,i+1,-1)],shade,.044);
  }
}
export function plot(c,w,kind,p){
  const cover={garden:.009,grass:.007,park:.007,orchard:.009,soil:.014,yard:.016,beds:.028,
    court:.024,sand:.023,parking:.036,asphalt:.035,concrete:.033,gravel:.026,cemetery:.009};
  surface(c,w,p,kind,cover[kind]??.012);
}

export function fence(c,[type,p,height,color],opening=false){
  if(p.length<2||type==='custom')return;
  const seed=salt(p[0]),choices=fenceColors[type]??fenceColors.wood;
  const dye=col(color??choices[seed%choices.length]);
  const mesh=type==='mesh',bar=type==='wire',hedge=type==='hedge';
  const panel=mesh?c.chain:type==='metal'?c.metal:type==='stone'||hedge?c.detail:type==='picket'?c.picket:c.slats;
  const top=height??({stone:1.47,picket:1.08,wire:1.03,metal:1.7,wood:1.46,mesh:1.27,hedge:1.45}[type]??1.38);
  const solid=type==='metal'||type==='stone';
  function upright(a,edge=false){
    const [x,z]=a,g=c.at(x,z);
    const r=edge?.118:mesh||bar?.049:.077;
    beam(c.detail,[x,g-.18,z],[x,g+top+(edge?.12:.085),z],r,r,solid||mesh||bar?steel:post);
  }
  function panelAt(a,b,s,width,gate){
    const dx=(b[0]-a[0])/width,dz=(b[1]-a[1])/width;
    const ah=c.at(...a),bh=c.at(...b);
    const P=(along,y,d=0)=>[a[0]+along*dx+dz*d,ah+(bh-ah)*along/width+y,a[1]+along*dz-dx*d];
    if(hedge){
      const t=top+.1*Math.sin(a[0]+b[1]);
      for(const sign of [-1,1])panel.quad(P(0,-.2,sign*.29),P(width,-.2,sign*.29),
        P(width,t,sign*.18),P(0,t,sign*.18),dye);
      panel.quad(P(0,t,-.18),P(width,t,-.18),P(width,t,.18),P(0,t,.18),dye.clone().multiplyScalar(1.22));
      return;
    }
    if(!bar){
      const y=solid||gate?-.023:-.085,period=mesh?1.29:solid?1.28:1.97;
      panel.quad(P(0,y),P(width,y),P(width,top),P(0,top),dye,
        [[s/period,0],[(s+width)/period,0],[(s+width)/period,1],[s/period,1]]);
    }
    if(type==='picket'||bar||mesh||gate||type==='wood'){
      const y=bar?.018:mesh?.03:.074;
      for(const h of (bar?[.28,.61,.91]:[.21,.8])){
        const a=top*h;
        c.fine.quad(P(0,a-y/2,.019),P(width,a-y/2,.019),P(width,a+y/2,.019),P(0,a+y/2,.019),mesh||bar?steel:post);
      }
    }
    if(gate){
      beam(c.detail,P(.03,top*.17,.032),P(width-.03,top*.82,.032),.053,.056,steel);
      beam(c.detail,P(width,0),P(width,top+.05),.059,.057,steel);
    }
  }
  if(opening){
    const a=p[0],b=p.at(-1),w=distance(a,b);
    if(w<.23)return;
    upright(a,true);upright(b,true);
    // Leaves folded inwards keep the surveyed gap free. The same opening
    // remains passable in the collision and route data.
    const l=w>2.45?2:1;
    for(let i=0;i<l;i++){
      const origin=i?b:a,d=Math.min(w/l-.08,1.73),dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w;
      if(d>.12)panelAt(origin,[origin[0]-dz*d,origin[1]+dx*d],0,d,true);
    }
    return;
  }
  if(!hedge)upright(p[0]);
  let s=0;
  for(let k=1;k<p.length;k++){
    const a=p[k-1],b=p[k],len=distance(a,b);
    if(len<.02)continue;
    const count=Math.max(1,Math.round(len/(solid?2.65:2.56)));
    let left=a;
    for(let n=1;n<=count;n++){
      const q=n/count,r=[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];
      if(!hedge)upright(r);
      panelAt(left,r,s,len/count,false);
      s+=len/count;left=r;
    }
  }
}

export function lamp(c,[x,z,h=6.62]){
  const g=c.at(x,z),top=g+h;
  const point=(s,y)=>[x+s*.72,y,z+s*.694];
  beam(c.b,[x,g-.32,z],[x,top,z],.148,.148,col('#959085'));
  beam(c.detail,[x,g,z],[x,g+.68,z],.22,.22,tint);
  beam(c.detail,[x,top-.42,z],point(.83,top+.06),.069,.08,steel);
  beam(c.detail,point(.79,top+.04),point(1.49,top+.04),.29,.147,steel);
  beam(c.fine,point(.84,top-.041),point(1.42,top-.041),.238,.077,col('#f0e5be'));
}
