// The network uses local X east, Z south. The bearing is that of a crossarm
// measured clockwise from X. Height is measured at the centre of the footprint.
const spread={35:2.45,110:4.05,220:6.3,500:12.2};
const radius={35:1.52,110:2.21,220:2.8,500:3.3};
const insulator={35:.86,110:1.53,220:2.24,500:3.85};
const deck={35:2.45,110:3.42,220:4.75};

export function support([x,z,kv,kind,angle,h,circuits],heightAt){
  const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
  const y=heightAt(x,z);
  const p=(u,v,d=0)=>[x+u*c-d*s,y+v,z+u*s+d*c];
  const pole=kind==='pole',portal=kind==='portal'||kind==='yard';
  const gantry=kind==='fork'||kind==='delta'||kind==='gate';
  const base=pole?.34:kind==='shore'?1.86:radius[kv];
  let arm=spread[kv],chain=insulator[kv];
  let heads=[],peaks=[];
  // Coordinates of the bottom clevis of each string, in the tower's plane.
  if(portal){
    arm=kind==='yard'?(kv===35?4.3*2.5/4.15:2.5):kv===35?2.3:kv===110?3.13:kv===220?4.65:9.7;
    chain=kind==='yard'?1.24:kv===500?3.5:kv===220?2.1:1.28;
    if(circuits===2)arm=5.2;
    heads=(circuits===2?[-arm,-arm*.6,-arm*.2,arm*.2,arm*.6,arm]:[-arm,0,arm]).map(u=>[u,h-chain]);
  }else if(kind==='mono'){
    // One separate mast per phase on the approaches to the 500 kV yard.
    heads=[[0,h-4-chain]];peaks=[0];
  }else if(gantry){
    arm=kv===220?8.46:12.65;
    heads=[-arm,0,arm].map(u=>[u,h-4-chain]);
    peaks=[-arm*.69,arm*.69];
  }else{
    if(pole)arm*=.85;
    const step=deck[kv]*(pole?.94:1);
    const top=h-(kv===35?1.88:kv===110?2.85:3.52)-chain;
    if(circuits===2){
      for(const side of [-1,1]){
        for(let i=0;i<3;i++){
          const reach=kind==='shore'?[1.96,3.33,2.13][i]:arm*[.78,1.11,.91][i];
          heads.push([side*reach,top-i*step]);
        }
      }
    }else{
      heads=[[-arm,top-step],[arm*.73,top],[arm,top-step]];
    }
    if(kv>=110)peaks=[0];
  }
  return {x,y,z,kv,kind,h,p,heads,peaks,circuits,base,arm,chain,pole,portal,gantry};
}

// Pair ends in the common span frame. A reversal of digitising direction
// must not swap the left and right circuits midway along a straight run.
function sockets(node,side,count,dx,dz){
  const {heads,p}=node;
  const selected=side<0?heads:count===1?[heads[side]]:heads.slice(3*side,3*side+3);
  const pins=selected.map(([u,v])=>p(u,v));
  const offset=q=>(q[0]-node.x)*dz-(q[2]-node.z)*dx;
  if(count===6){
    if(offset(pins[0])>offset(pins[3]))return [...pins.slice(3),...pins.slice(0,3)];
  }else if(count===3&&heads.length===3&&offset(pins[0])>offset(pins[2]))pins.reverse();
  return pins;
}

export function conductors(nodes,[a,b,n,sa,sb,sag]){
  const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z;
  const len=Math.hypot(dx,dz);
  const left=sockets(A,sa,n,dx,dz),right=sockets(B,sb,n,dx,dz);
  const drop=sag??Math.min(15,Math.max(.21,len*len*(A.kv>=220?.000091:.000117)));
  const runs=left.map((p,i)=>[p,right[i],drop,false]);
  // Ground wires connect the peaks. No fictitious continuations through
  // a cable transition or down to the switching gear.
  if(A.peaks.length&&B.peaks.length&&len>35){
    const tips=q=>q.peaks.map(u=>q.p(u,q.h)).sort((p,r)=>(p[0]-r[0])*dz-(p[2]-r[2])*dx);
    let aa=tips(A),bb=tips(B);
    if(n===1){
      if(aa.length===2)aa=sa===1?[]:[A.p(A.peaks[sa?1:0],A.h)];
      if(bb.length===2)bb=sb===1?[]:[B.p(B.peaks[sb?1:0],B.h)];
    }
    for(let i=0;i<Math.min(aa.length,bb.length);i++)runs.push([aa[i],bb[i],drop*.81,true]);
  }
  return runs;
}

export function cablePoint([a,b,sag],t){
  return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-4*t*(1-t)*sag,a[2]+t*(b[2]-a[2])];
}
