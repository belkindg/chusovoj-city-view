import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {levels,paint,tone,mix,atHeight,xz,shadow} from './newtown_forms.js';
import {rel,point,rectangle,dist} from './fox_base_forms.js';

export const datum=(c,r)=>levels(c.at,r).hi-.08;
const darkWood='#605448';

export function postFoot(c,a){
  const f=wallFrame(a,[a[0]+1,a[1]],0);
  c.collision.insert([rectangle(f,-.109,.109,-.116,.116)]);
}

// Low blades have different inclinations. A few taller spikes of fireweed
// stand out along the wheel tracks to the metal hangars.
export function verge(c,f,left,right,near,far,count,bloom=false){
  c.detail(g=>{
    const p=f.point;
    const leaf=['#737c40','#858249','#8e9254','#606e43','#6b774a'].map(s=>paint(s));
    for(let i=1;i<=count;i++){
      const u=left+(right-left)*((i*.754877)%1),d=near+(far-near)*((i*.56984)%1);
      const low=rel(c,f,u,d)-.033,h=low+.23+.26*Math.cos(i*3.97)**2;
      const a=.31*Math.sin(i*12.2),b=.28*Math.cos(i*4.66);
      g.face(p(u-.092,low,d),p(u+.101,low,d+.06),p(u+a,h,d+b),leaf[i%5]);
      g.face(p(u,low,d-.11),p(u+.055,low,d+.108),p(u-a*.65,h-.052,d-b),leaf[(i+2)%5]);
      g.face(p(u-.128,low,d-.093),p(u+.045,low,d+.036),p(u+b,h*.73+low*.27,d-a),leaf[(i+3)%5]);
      if(!bloom||i%4===1)continue;
      const x=u+a*.21,z=d+b*.25,y=h+.09+.132*Math.sin(i*.56);
      g.face(p(u-.041,low,d),p(u+.061,low,d+.061),p(x,y+.14,z),leaf[(i+1)%5]);
      const fill=paint(i%4===0?'#cdad56':i%2?'#a36283':'#ba7592');
      g.face(p(x-.052,y,z),p(x+.049,y,z),p(x+.014,y+.235,z+.01),fill);
      g.face(p(x,y,z-.048),p(x,y,z+.053),p(x+.014,y+.235,z+.01),fill);
    }
  });
}
export function boards(c,f,low,top,color,pitch=.204,rise=0){
  c.detail(g=>{
    const n=Math.floor(f.length/pitch);
    for(let i=0;i<n;i++){
      const x=f.length*(i+.5)/n;
      const h=top+rise*(1-Math.abs(2*x/f.length-1));
      plane(g,f,x-.014,x+.013,low,h,.011,tone(color,.56));
      if(i%5===2)plane(g,f,x+.015,x+.15,low,h-.05,.009,tone(color,1.12));
    }
  });
}

// First and third sides are the eaves, the other two are gables.
// Roof laps, caps, the ridge vent and patches use the same sloping faces.
export function roof(c,r,Y,h,rise,color,end,{over=.29,vent=0,run=1,planks=false,pitch=1.05,patches=[],delta=0}={}){
  const [a,b,d,e]=r,B=c.b,tin=paint(color),ridge=Y+h+rise;
  const north=atHeight(mix(a,e,.5),ridge),south=atHeight(mix(b,d,.5),ridge+delta);
  const length=dist(a,b),width=dist(a,e);
  const extend=(p,q)=>mix(p,q,-over/length);
  const highA=extend(north,south),highB=extend(south,north);
  for(const [s,t]of [[a,e],[d,b]]){
    const f=wallFrame(t,s,Y+(s===d?delta:0));
    B.face(f.point(0,h-.01),f.point(f.length,h-.01),f.point(f.length/2,h+rise),paint(end));
    if(planks)boards(c,f,h,h,end,.21,rise);
    block(B,f,-.05,f.length+.05,h-.085,h+.056,-.025,.083,tone(end,.75));
  }
  for(const side of [0,1]){
    const p=side?e:a,q=side?d:b;
    const corner=(u,v)=>mix(atHeight(u,v[1]-rise),v,-2*over/width);
    const A=corner(p,north),C=corner(q,south),lo=extend(A,C),hi=extend(C,A);
    const panel=(u,v,offset=0)=>{
      const t=mix(mix(A,C,u),mix(north,south,u),v);t[1]+=offset;return t;
    };
    B.quad(lo,hi,highB,highA,tin);
    beam(B,lo,hi,.13,.15,tone(tin,.77));
    beam(B,lo,highA,.093,.125,tone(tin,.93));
    beam(B,hi,highB,.093,.125,tone(tin,.93));
    if(vent){
      const s=1-vent/width;
      const p0=panel(.057,s,.047),p1=panel(run-.048,s,.047);
      const top=t=>panel(t,1,.26);
      B.quad(p0,p1,top(run-.048),top(.057),paint('#c9d3d1'));
      beam(B,p0,p1,.09,.12,paint('#919796'));
      if(!side)beam(B,top(.057),top(run-.048),.15,.12,paint('#edf0e7'));
    }
    for(const [id,s,t,v0,v1,fill] of patches){
      if(side!==id)continue;
      B.quad(panel(s,v0,.029),panel(t,v0,.029),panel(t,v1,.029),panel(s,v1,.029),paint(fill));
    }
    if(pitch>0)c.detail(g=>{
      const seam=tone(tin,.70);
      for(let t=pitch;t<length;t+=pitch){
        const u=t/length,w=.035/length;
        g.quad(panel(u,0,.04),panel(u+w,0,.04),panel(u+w,1,.04),panel(u,1,.04),seam);
      }
    });
  }
  beam(B,highA,highB,.193,.132,tone(tin,1.18));
}

export function woodenGate(c,f,u,w,height,color=darkWood){
  const a=u-w/2,b=u+w/2;
  const y=Math.max(rel(c,f,a,.2),rel(c,f,u,.2),rel(c,f,b,.2))+.12,high=y+height;
  block(c.b,f,a-.095,b+.095,y-.124,high+.083,-.02,.055,shadow);
  plane(c.b,f,a,b,y,high,.075,paint(color));
  plane(c.b,f,u-.03,u+.03,y,high,.091,shadow);
  c.detail(g=>{
    for(let pos=a+.166;pos<b;pos+=.16)plane(g,f,pos,pos+.022,y,high,.086,tone(color,.59));
    for(const t of [y+.28,y+height*.54,high-.256]){
      for(const x of [a,b-.48])block(g,f,x,x+.48,t,t+.058,.086,.143,paint('#514239'));
    }
    block(g,f,u-.3,u+.3,y+1.02,y+1.09,.087,.161,paint('#584234'));
    for(const x of [u-.14,u+.14])block(g,f,x-.02,x+.02,y+.83,y+1.18,.116,.18,shadow);
  });
}

// Rectangular strips stay attached to the hill. Subdivide across the width
// separately, so a thin wheel track needs only one pair of vertices per step.
export function strip(c,[A,B,C,D],color,lift=.098,step=5.5){
  const m=Math.max(1,Math.ceil(Math.max(dist(A,B),dist(C,D))/step));
  const n=Math.max(1,Math.ceil(Math.max(dist(A,D),dist(B,C))/step));
  const pos=(i,j)=>{
    const q=mix(mix(A,B,i/m),mix(D,C,i/m),j/n);
    return atHeight(q,c.at(...q)+lift);
  };
  const uv=([x,,z])=>[x/7,z/7],fill=paint(color);
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    const pts=[pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1)];
    c.stone.quad(...pts,fill,pts.map(uv));
  }
}

export function drive(c,points,w,col,lift=.093){
  // Both sections share the same two corners through every turn.
  const lines=points.slice(1).map((p,i)=>wallFrame(points[i],p,0));
  const sides=points.map(([x,z],i)=>{
    const a=lines[i-1]||lines[0],b=lines[i]||lines.at(-1);
    const scale=.5*w/Math.max(.68,1+a.nx*b.nx+a.nz*b.nz);
    const dx=(a.nx+b.nx)*scale,dz=(a.nz+b.nz)*scale;
    return [[x+dx,z+dz],[x-dx,z-dz]];
  });
  for(let i=1;i<sides.length;i++){
    const [a,d]=sides[i-1],[b,e]=sides[i];
    strip(c,[a,b,e,d],col,lift,3.83);
  }
}

export function parked(c,x,z,heading,model,tint,lift=.108){
  const [length,width,axle,rear]={
    kamazDump:[4.04,1.27,2.6,-3.11],mtz80:[1.99,1.04,1.2,-1.2],
    vaz2109:[1.99,.846,1.23,-1.23],uaz452:[2.23,.97,1.14,-1.14]
  }[model];
  const P=groundedVehicleFrame([x,z],heading,1,(a,b)=>c.at(a,b)+lift,[[rear,width,0,.28],[axle,width,0,.28]]);
  const options={paint:paint(tint)};
  drawVehicle(c.b,model,P,options);c.detail(g=>drawVehicle(g,model,P,options,true));
  c.collision.insert([[[length,width],[length,-width],[-length,-width],[-length,width]].map(q=>xz(P(...q,0)))]);
}

export function rail(c,pts,h=1.41,color='#716459',pitch=4.1){
  const steel=paint(color);
  for(let i=1;i<pts.length;i++){
    const f=wallFrame(pts[i-1],pts[i],0),n=Math.ceil(f.length/pitch);
    const p=(j,y)=>{const q=point(f,f.length*j/n,0);return atHeight(q,c.at(...q)+y);};
    c.collision.insert([rectangle(f,0,f.length,-.056,.056)]);
    for(let j=0;j<n;j++){
      beam(c.b,p(j,-.056),p(j,h+.083),.114,.129,steel);
      for(const y of [h*.51,h])beam(c.b,p(j,y),p(j+1,y),.076,.073,steel);
    }
    if(i===pts.length-1)beam(c.b,p(n,-.04),p(n,h+.08),.114,.129,steel);
  }
}
