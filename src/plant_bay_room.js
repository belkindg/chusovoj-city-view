import * as THREE from 'three';
import {accessFor} from './plant_access.js';
import {mix,clamp} from './plant_melt_plan.js';
import {frame,tools,shopMaterial,shopShadows,boxBlock,hits,iron,dark,steel,slab,rail,green,ochre,signal,zinc,light,cool} from './plant_metal_art.js';

// A room is kept in the same metric basis as its outside walls. Each landing
// and flight is used twice: to draw its underside and to find the next step.
const inside=(x,q,[l,b,r,t])=>x>=l&&q>=b&&x<=r&&q<=t;
function subtract(src,[a,b,c,d]){
  return src.flatMap(([l,u,r,v])=>{
    if(c<=l||d<=u||a>=r||b>=v)return [[l,u,r,v]];
    return [[l,u,a,v],[c,u,r,v],[Math.max(l,a),u,Math.min(r,c),b],[Math.max(l,a),d,Math.min(r,c),v]]
      .filter(([s,q,t,z])=>t-s>.001&&z-q>.001);
  });
}
export function makeBay(T,scene,ground,f,fill){
  const root=frame(scene,'ЧМЗ · '+f.name,f);
  const m=shopMaterial(root),K=tools(T,root,m),blocks=[],actors=[],moving=[],stairs=[],decks=[];
  const land=f.rooms||[[-f.l,-f.w,f.l,f.w]];
  const ctx={T,root,m,K,f,actors,blocks,moving,stairs,decks,ground,
    base:()=>f.h,
    stop:(x,q,l,w,lo=f.h,t=2.2)=>boxBlock(blocks,x,q,l,w,lo,t),
    deck:(y,a,u,b,v,c=0x807b6b,holes=[])=>decks.push({y,r:[a,u,b,v],c,holes}),
    step(a,b,w=1.42){
      const dx=b[0]-a[0],dq=b[1]-a[1],len=Math.hypot(dx,dq);
      stairs.push({a,b,w,len,u:dx/len,v:dq/len});
      const point=([s,q,h])=>{const [x,z]=f.world(s,q);return [x,f.y+h,z]};
      accessFor(scene).guide(point(a),point(b),w);
      K.stair(a,b,w);
    }
  };
  fill(ctx);
  for(const d of decks){
    let pieces=[d.r];
    for(const r of d.holes)pieces=subtract(pieces,r);
    for(const {a,b,w,u,v} of stairs){
      if(Math.abs(d.y-b[2])>.01&&!(d.y>a[2]+.15&&d.y<b[2]))continue;
      const t=clamp((d.y-a[2])/(b[2]-a[2])),s=mix(a[0],b[0],t),q=mix(a[1],b[1],t);
      const left=Math.abs(v)*(w*.5+.028),wide=Math.abs(u)*(w*.5+.028);
      pieces=subtract(pieces,[Math.min(s,a[0])-left,Math.min(q,a[1])-wide,Math.max(s,a[0])+left,Math.max(q,a[1])+wide]);
    }
    for(const [a,u,b,v] of pieces)K.box((a+b)/2,(u+v)/2,d.y-.157,b-a,v-u,.157,d.c);
    d.pieces=pieces;
  }
  for(const g of f.gates){
    const point=(k,t,dh=0)=>{
      const x=g.s+k*g.nq+t*g.ns,q=g.q-k*g.ns+t*g.nq;
      return [x,q,apron(x,q,g,t)+dh];
    };
    K.face(point(-g.w,-.03),point(g.w,-.03),point(g.w,2.44),point(-g.w,2.44),slab);
    for(const k of [-1,1]){
      const z=g.w*k;
      K.face(point(z,-.03),point(z,2.44),point(z,2.44,-.36),point(z,-.03,-.53),iron);
      K.bar(point(z,.05),point(z,2.44),.057,.036,rail);
      for(let i=0;i<5;i++){
        const [s,q,h]=point(z,.141);
        K.box(s,q,h+i*.227,.177,.179,.228,i%2?dark:signal);
      }
    }
  }
  shopShadows(m,blocks,[-f.l-1,-f.w-1,2*f.l+2,2*f.w+2],f.h,decks[0]?.y??-50);
  K.finish(f.name+' · конструкции и оборудование');
  function apron(x,q,g,t){
    const a=x-g.ns*t,b=q-g.nq*t;
    if(g.link)return mix(ctx.base(a,b)+.008,.516,clamp(t/1.95));
    const y=ground.heightAt(...f.world(a+g.ns*2.44,b+g.nq*2.44))-f.y+.032;
    return mix(ctx.base(a,b)+.008,y,clamp(t/2.44));
  }
  function contact(x,q,y,test){
    const h=ctx.base(x,q);
    if(f.rooms){
      for(const w of f.walls){
        const s=x-w.s,z=q-w.q,u=s*w.ds+z*w.dq;
        if(Math.abs(s*w.dq-z*w.ds)<.326&&u>-.3&&u<w.L+.3&&!(Math.abs(u-w.mid)<w.w-.307))return test?false:undefined;
      }
    }
    for(const g of f.gates){
      const dx=x-g.s,dq=q-g.q,t=dx*g.ns+dq*g.nq;
      if(t>=-.39&&t<=2.45&&Math.abs(dx*g.nq-dq*g.ns)<g.w-.316){
        const base=apron(x,q,g,t);
        return test?(y==null||y-base<.57):base;
      }
    }
    if(!land.some(r=>inside(x,q,r)))return;
    if(!f.rooms&&(Math.abs(x)>f.l-.325||Math.abs(q)>f.w-.325))return test?false:undefined;
    const foot=y??h;
    let base;
    for(const {a,b,w,len,u,v} of stairs){
      const dx=x-a[0],dq=q-a[1],d=dx*u+dq*v;
      if(Math.abs(dx*v-dq*u)>w/2+.036||d<-.045||d>len+.045)continue;
      const z=mix(a[2],b[2],clamp(d/len));
      if(Math.abs(z-foot)<.42){base=z;break}
      if(foot<z&&z-foot<1.95&&test)return false;
    }
    if(base===undefined)for(const d of decks){
      if(Math.abs(d.y-foot)<.42&&d.pieces.some(r=>inside(x,q,r))){base=d.y;break}
    }
    if(base===undefined){
      if(test&&foot>h+.57)return false;
      base=h;
    }
    if(!test)return base;
    return !hits(blocks,x,q,base)&&!moving.some(fn=>fn(x,q,base));
  }
  return {f,root,ctx,contact,set(t){
    m.userData.clock.value=t;
    for(const update of actors)update(t);
  }};
}

// Punched steel columns, bearing plates, cap bolts and a welded corbel.
export function post(ctx,x,q,low,high,r=.35,c=green){
  const {box,rod}=ctx.K;
  const w=r+.47;
  box(x,q,low,w,w,.415,slab);
  box(x,q,low+.412,w-.04,w-.06,.101,dark);
  box(x,q,low+.5,.37*r,r*.87,high-low-.5,c);
  for(const k of [-1,1]){
    box(x,q+k*r*.44,low+.5,r+.083,.085,high-low-.5,c);
    for(const j of [-1,1])rod(x+k*(w/2-.11),q+j*(w/2-.115),low+.51,.049,.084,rail,.047,6);
  }
  box(x,q,high-.28,r+.186,r+.13,.25,steel);
  ctx.stop(x,q,r+.4,r+.4,low,high-low);
}
export function lamp(K,x,q,h,drop=.48){
  K.rod(x,q,h-drop,.025,drop,iron,.025,6);
  K.rod(x,q,h-drop-.203,.281,.222,0x83958d,.082,10);
  K.rod(x,q,h-drop-.245,.205,.045,light,.239,10);
  K.rod(x,q,h-drop-.3,.083,.087,cool,.107,9);
}
export function sign(ctx,text,x,q,h,w,bearing=0,background='#324749',foreground='#fbecd0',size=.39){
  const canvas=document.createElement('canvas');canvas.height=96;canvas.width=Math.min(1024,Math.max(144,96*w/size));
  const b=canvas.getContext('2d');
  b.fillStyle=background;b.fillRect(0,0,canvas.width,96);b.strokeStyle=foreground;
  b.lineWidth=2;b.strokeRect(5,5,canvas.width-10,86);
  b.font='bold 57px Arial';b.textAlign='center';b.textBaseline='middle';b.fillStyle=foreground;
  b.fillText(text,canvas.width/2,51,canvas.width-25);
  return panel(ctx,canvas,x,q,h,w,size,bearing);
}
export function panel(ctx,canvas,x,q,h,w,height,bearing){
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,height),new THREE.MeshBasicMaterial({map}));
  face.position.set(x,h,q);face.rotation.y=bearing*Math.PI/180;
  ctx.root.add(face);
  return map;
}