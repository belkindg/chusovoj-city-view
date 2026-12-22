// Contact system on the 3 kV main and the four station tracks.
// The mine lines and the warehouse spurs have no catenary.
import { Color } from 'three';
import { beam, shell } from './plant.js';
import { tracks, route, nearest, signals } from './ne_rail_track.js';

const steel=new Color('#645f53'), old=new Color('#4b4c46'), concrete=new Color('#ada99c');
const cable=new Color('#4b5048'), zinc=new Color('#85877c'), copper=new Color('#5f6354');
const ceramic=new Color('#746151'), signalCase=new Color('#303235'), foot=new Color('#716d62');
const white=new Color('#e2e2d1'), red=new Color('#cd3427'), dull=new Color('#343630'), green=new Color('#77b49a');
const above=(a,h)=>[a[0],a[1]+h,a[2]];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const head=5.89, upper=7.1;
const stationPoles=[[14931.5,-7530.29],[14917,-7607.9],[14908.5,-7658.7],[14903,-7709.5]];

// Crossed strips keep the fine wire visible from the ground and the air.
function wire(mesh, a, b, width=.02, tint=cable){
  const d=dist(a,b);
  if(d<.008){
    mesh.quad([a[0]-width/2,a[1],a[2]],[a[0]+width/2,a[1],a[2]],
              [b[0]+width/2,b[1],b[2]],[b[0]-width/2,b[1],b[2]],tint);
    mesh.quad([a[0],a[1],a[2]-width/2],[a[0],a[1],a[2]+width/2],
              [b[0],b[1],b[2]+width/2],[b[0],b[1],b[2]-width/2],tint);
  }else{
    const dx=(a[2]-b[2])/d*width/2,dz=(b[0]-a[0])/d*width/2;
    mesh.quad(above(a,-width/2),above(a,width/2),above(b,width/2),above(b,-width/2),tint);
    mesh.quad([a[0]+dx,a[1],a[2]+dz],[a[0]-dx,a[1],a[2]-dz],
              [b[0]-dx,b[1],b[2]-dz],[b[0]+dx,b[1],b[2]+dz],tint);
  }
}
function span(mesh,a,b){
  const len=dist(a,b);
  if(len<.2)return;
  wire(mesh,a,b,.022);
  let last=above(a,upper-head);
  const pieces=Math.max(2,Math.ceil(len/6));
  for(let j=1;j<=pieces;j++){
    const t=j/pieces,c=mix(a,b,t);
    const p=above(c,upper-head-Math.min(.84,len*.017)*4*t*(1-t));
    wire(mesh,last,p,.019,copper);
    if(j<pieces && j%2)wire(mesh,p,c,.014,copper);
    last=p;
  }
}

function pole(mesh,g,where,top,lattice){
  const [x,,z]=where, y=g.heightAt(x,z)-.20;
  beam(mesh,[x,y,z],[x,y+.47,z],.68,.68,concrete);
  if(!lattice){
    shell(mesh,x,z,y+.33,top,.201,.098,concrete,8);
    shell(mesh,x,z,y+.40,y+.72,.207,.202,foot,8);
    return;
  }
  const side=(u,v,level)=>{
    const r=.285-.16*level;
    return [x+u*r,y+.41+(top-y-.41)*level,z+v*r];
  };
  const corners=[[-1,1],[-1,-1],[1,-1],[1,1]];
  for(let j=0;j<4;j++){
    const a=corners[j],b=corners[(j+1)%4];
    beam(mesh,side(...a,0),side(...a,1),.068,.065,old);
    for(let k=0;k<11;k++){
      const t=k/11, end=(k+1)/11;
      wire(mesh,side(...a,t),side(...b,end),.047,steel);
      wire(mesh,side(...a,end),side(...b,t),.047,steel);
      if(k%3===1)beam(mesh,side(...a,end),side(...b,end),.055,.045,old);
    }
  }
}

function cantilever(mesh,ground,p,at,j){
  const y=at[1],x=p[0],z=p[2];
  pole(mesh,ground,p,y+2.23,false);
  const a=[x,y+1.52,z], b=above(at,upper-head-.06);
  beam(mesh,a,b,.056,.062,steel);
  beam(mesh,above(a,-1.71),b,.046,.048,zinc);
  const last=mix(b,at,.84);
  wire(mesh,b,last,.041,steel);
  beam(mesh,last,above(at,.011),.036,.036,zinc);
  for(let i=0;i<3;i++){
    const t=.09+i*.036;
    beam(mesh,mix(a,b,t),mix(a,b,t+.018),.15,.16,ceramic);
  }
  if(j%12===2){
    const c=[x+.26,y-3,z+.22];
    wire(mesh,c,[x+.26,y+1.49,z+.22],.026);
    for(let i=0;i<5;i++)beam(mesh,above(c,.12*i),above(c,.12*i+.09),.288,.275,concrete);
  }
}
function transverse(mesh,g,points,left,right){
  const peak=points[0][1]+4.52;
  const a=[left[0],peak,left[2]],b=[right[0],peak,right[2]];
  pole(mesh,g,a,peak+.18,true);
  pole(mesh,g,b,peak+.18,true);
  const at=t=>above(mix(a,b,t),-1.64*4*t*(1-t));
  wire(mesh,above(a,-4.3),above(b,-4.3),.027);
  wire(mesh,above(a,-3.28),above(b,-3.28),.026,copper);
  let last=a;
  for(let k=1;k<=12;k++){
    const x=at(k/12);
    wire(mesh,last,x,.034);
    last=x;
  }
  for(const p of points){
    const u=dist(a,p)/dist(a,b), high=at(u);
    wire(mesh,high,above(p,upper-head),.033);
    for(let j=0;j<3;j++){
      beam(mesh,above(high,-.22-j*.091),above(high,-.26-j*.091),.152,.156,ceramic);
    }
    wire(mesh,above(p,upper-head),above(p,.01),.022,zinc);
  }
}

function project(track,p){
  let best=Infinity,s=0,q=0;
  const {points,chain}=track;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    const dx=b[0]-a[0], dz=b[2]-a[2],d=chain[i]-chain[i-1];
    const x=p[0]-a[0],z=p[2]-a[2];
    const t=Math.min(1,Math.max(0,(x*dx+z*dz)/(d*d)));
    const e=(x-dx*t)**2+(z-dz*t)**2;
    if(e<best){best=e;s=chain[i-1]+d*t;q=(z*dx-x*dz)/d;}
  }
  return {s,q,distance:Math.sqrt(best)};
}

function mastRows(){
  const t=route.main,p=t.point;
  const station=stationPoles.map(([x,z])=>({loc:[x,0,z],...project(t,[x,0,z])}));
  const controls=[0,3198.3,3284.4,3581.5,3759.7,3807.6,3858.6,3909.6,3961.6,
    4010.6,4057.6,...station.map(a=>a.s),4468,4520,4572,t.length];
  const rows=[{s:0}];
  for(let i=1;i<controls.length;i++){
    const a=controls[i-1],b=controls[i];
    const steps=Math.max(1,Math.ceil((b-a)/(a<3190||a>=4572?45:53)));
    for(let j=1;j<=steps;j++){
      let s=a+(b-a)*j/steps;
      if(Math.abs(s-3241)<9) s+=12.6;
      if(Math.abs(s-3595.22)<8) s-=9;
      if(Math.abs(s-3775.56)<10) s-=10;
      if(signals.some(([id,k])=>id==='main'&&Math.abs(s-k)<3.3))s+=5;
      const fixed=station.find(entry=>Math.abs(entry.s-s)<.25);
      rows.push({s,fixed:fixed?.loc});
    }
  }
  const aux=tracks.filter(a=>a.wired&&!a.main);
  for(const [i,row] of rows.entries()){
    const {s}=row;
    const stagger=i%2?-.19:.19;
    row.links=new Map([['main',p(s,stagger,head)]]);
    if(s<3820||s>4570)continue;
    for(const a of aux){
      const near=project(a,p(s));
      if(near.s<=.10||near.s>=a.length-.1||near.distance>16)continue;
      row.links.set(a.id,a.point(near.s,stagger,head));
    }
  }
  return rows;
}

export function power(mesh,ground){
  const t=route.main, rows=mastRows();
  for(const a of tracks.filter(track=>track.wired)){
    const links=rows.flatMap(r=>r.links.has(a.id)?[r.links.get(a.id)]:[]);
    if(!a.main){
      const start=a.point(0,0,head),end=a.point(a.length,0,head);
      if(dist(start,links[0])>dist(end,links[0]))links.reverse();
      links.unshift(start);links.push(end);
    }
    for(let i=1;i<links.length;i++)span(mesh,links[i-1],links[i]);
  }
  for(let i=1;i<rows.length;i++){
    const {s,links,fixed}=rows[i];
    const p=(q=0)=>t.point(s,q);
    if(links.size>1){
      const offsets=Array.from(links.values(),p=>project(t,p).q);
      let left=Math.min(...offsets)-3.68,right=Math.max(...offsets)+3.68;
      const occupied=p=>nearest(p[0],p[2],2.68);
      while(occupied(p(right))&&right<27)right+=.60;
      while(occupied(p(left))&&left> -17)left-=.60;
      transverse(mesh,ground,[...links.values()],fixed??p(left),p(right));
    }else{
      const site=[3.43,-3.43,4.5,-4.5].map(p).find(([x,,z])=>!nearest(x,z,2.4,t));
      if(site)cantilever(mesh,ground,site,links.get('main'),i);
    }
  }
}

// Round visors and coloured lenses of the block and throat signals.
export function lens(mesh,at,diameter,tint){
  const r=diameter*.5, n=10;
  const rim=(i,forward,scale=1)=>{
    const a=i*Math.PI*2/n;
    return at(forward,r*Math.cos(a)*scale,r*Math.sin(a)*scale);
  };
  for(let i=0;i<n;i++){
    mesh.face(at(.029,0,0),rim(i,.027),rim(i+1,.027),tint);
    mesh.quad(rim(i,0,1.13),rim(i+1,0,1.13),rim(i+1,.025),rim(i,.025),foot);
    if(i<n/2)mesh.quad(rim(i,.016,1.12),rim(i+1,.016,1.12),
                 rim(i+1,r*1.34,1.19),rim(i,r*1.34,1.19),signalCase);
  }
}
export function linesideSignals(mesh,ground){
  for(const [id,s,dir] of signals){
    const t=route[id], at=q=>t.point(s,q);
    const chosen=[3.23,-3.23,2.68,-2.68,4.16,-4.16]
      .find(q=>{const [x,,z]=at(q*dir);return !nearest(x,z,2.07,t);});
    const q=dir*(chosen??2.40);
    const [x,,z]=at(q),floor=ground.heightAt(x,z), short=chosen===undefined;
    const post=short?.88:4.68;
    const local=(u,v,h)=>{
      const [X,,Z]=t.point(s-dir*u,q+dir*v);
      return [X,floor+h,Z];
    };
    beam(mesh,local(0,0,-.13),local(0,0,.34),.54,.52,concrete);
    shell(mesh,x,z,floor+.12,floor+post,.13,.094,concrete,8);
    beam(mesh,local(.105,0,post-.59),local(.105,0,post+.56),.534,.234,signalCase);
    for(let i=-1;i<=1;i++){
      const h=post+i*.34;
      lens(mesh,(u,v,w)=>local(.222+u,v,w+h),.236,i===0&&s>3500?red:i===1&&s<3500?green:dull);
    }
    if(short)continue;
    for(let k=0;k<3;k++){
      const h=post-1.8+.204*k;
      beam(mesh,local(.146,-.12,h),local(.146,.12,h),.064,.201,k===1?old:white);
    }
    for(const side of [-1,1])beam(mesh,local(-.37,side*.211,.36),local(-.37,side*.211,post+.32),.032,.036,old);
    for(let k=0;k<15;k++)beam(mesh,local(-.37,-.21,.61+k*.276),local(-.37,.21,.61+k*.276),.027,.027,zinc);
    beam(mesh,local(-.44,0,post-.72),local(.02,0,post-.72),.65,.049,steel);
    beam(mesh,local(.78,.1,.03),local(.78,.1,.86),.53,.45,zinc);
  }
}
