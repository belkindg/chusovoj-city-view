import rows from './cemeteries_rows.json';
import {paintSet,pattern} from './cemeteries_material.js';

// Individual plots are anonymous reconstructions within surveyed sectors.
// Cells store x/z centimetres, width in centimetres above 1 m, and a turn
// in 1/65536 units. Every footprint has already been clipped against gates,
// roads, trees and memorials. The same four corners are used for walking.
const size=46,turn=2*Math.PI/65536;
const stones=paintSet('4e5256 2c3135 393b3c 696b68 635859 82847e 484343 845e54 464c51 585b5c');
const oldStone=paintSet('aba998 919284 858e88 918a7c 787b71 a29e91 858783 8c8d80');
const edges=paintSet('a49e90 938b7a 9d998f 777770 655f55 b5b1a3 646560 868075');
const rails=paintSet('52696b 354847 405d56 7e8d8c 4a5356 545545 4d6468 4d5960 67574c 53544d');
const boards=paintSet('805e43 9d835e 786453 8f7d62 755a41 616864 6e6659');
const soil=paintSet('8a826c 736e52 898366 928675 756f59 736c59 787861 978b6e');
const base=paintSet('817e74 7b786d 8a887c 666866 807d71 969384');
const hardware=paintSet('505e5a 5a6660 706e62 475752');
const kies=paintSet('838178 a39d86 9f9883 858276 9b917c 716e5b 848076');
const pale=paintSet('d8d6cd dfdfd7 d8d4c8 e3e2d8 c5c9c2');
const by=(list,num)=>list[num%list.length];

function parse(i,j,packed){
  const raw=atob(packed),a=new Float64Array(6*raw.length/7);
  const u=k=>raw.charCodeAt(k)+256*raw.charCodeAt(k+1);
  for(let k=0,n=0;k<raw.length;k+=7){
    const t=u(k+5)*turn;
    a[n++]=i*size+u(k)*.01;a[n++]=j*size+u(k+2)*.01;
    a[n++]=(100+raw.charCodeAt(k+4))*.005;
    a[n++]=Math.cos(t);a[n++]=Math.sin(t);
    let seed=(Math.imul(i*size*100+u(k),2246822519)^Math.imul(j*size*100+u(k+2),3266489917))>>>0;
    seed=Math.imul(seed^(seed>>>15),0x2c1b3c6d)>>>0;
    a[n++]=(seed^(seed>>>16))>>>0;
  }
  return a;
}

export function blocks(plan,collision){
  const cells=[];
  for(const cemetery of plan){
    const id=cemetery.id;
    const old=!!cemetery.wooded;
    const orthodox=cemetery.orthodox??['52433955','52950557','52950559','52907805'].includes(id);
    for(const [i,j,packed]of rows[id]??cemetery.rows??[]){
      const lots=parse(i,j,packed);
      for(let k=0;k<lots.length;k+=6){
        const x=lots[k],z=lots[k+1],u=lots[k+2]-.04,dx=lots[k+3],dz=lots[k+4];
        const p=(a,b)=>[x+dx*a-dz*b,z+dz*a+dx*b];
        collision.insert([[p(-u,-1.1),p(u,-1.1),p(u,1.1),p(-u,1.1)]]);
      }
      cells.push({x:(i+.5)*size,z:(j+.5)*size,old,orthodox,lots});
    }
  }
  return cells;
}

// Upright slab faces and chamfered caps. The local d axis points towards
// the space between rows, u runs along a row. A pad follows all four
// corners of the surface, but the foot and lintel of the stele are level.
function lot(batch,at,x,z,r,dx,dz,seed,old,orthodox,detail){
  const b=batch.b,f=batch.print;
  const point=(u,d,y)=>[x+dx*u-dz*d,y,z+dz*u+dx*d];
  const ground=(u,d,h=0)=>{
    const X=x+dx*u-dz*d,Z=z+dz*u+dx*d;
    return [X,at(X,Z)+h,Z];
  };
  const rand=seed>>>5,dual=r>1.08;
  const iron=by(rails,seed),k=seed%100;
  const east=r<.6;
  const fenced=!east&&k<(old?38:72),cross=!east&&orthodox&&rand%100<(old?55:18);
  const stone=east?by(z<3484?pale:stones,rand):by(old||seed%5===0?oldStone:stones,rand>>>9);
  const full=detail===2;
  const low=(u,v,h)=>ground(u,v,h);

  function box(u,d,w,l,a,y,tint,foot=true){
    const l0=u-w,l1=u+w,q0=d-l,q1=d+l;
    const A=point(l0,q0,a),B=point(l1,q0,a),C=point(l1,q1,a),D=point(l0,q1,a);
    const p=point(l0,q0,y),q=point(l1,q0,y),s=point(l1,q1,y),t=point(l0,q1,y);
    b.quad(A,B,q,p,tint);b.quad(B,C,s,q,tint);b.quad(C,D,t,s,tint);b.quad(D,A,p,t,tint);
    b.quad(p,q,s,t,tint);
    if(!foot)b.quad(A,D,C,B,tint);
  }

  // Aerial view. Avoid building the full ironwork for tiles 100 m away.
  if(detail===0){
    const w=dual?r*.67:r*.59;
    b.quad(low(-w,-.87,.055),low(w,-.87,.055),low(w,.94,.055),low(-w,.94,.055),by(kies,seed));
    const h=at(x+.76*dz,z-.76*dx),t=dual?.65:.3;
    b.quad(point(-t,-.76,h-.04),point(t,-.76,h-.04),point(t*.86,-.76,h+1),point(-t*.86,-.76,h+1),stone);
    return;
  }

  function bed(u,w){
    const far=-.46,near=.84;
    // The soil and curbs follow the hillside. Small concrete returns go
    // below grade rather than leaving a gap on a diagonal terrain edge.
    const H=old?.089:.127;
    const corners=[[u-w,far],[u+w,far],[u+w,near],[u-w,near]];
    const top=corners.map(([a,d])=>low(a,d,H));
    if(full){
      const tint=by(edges,rand);
      const foot=corners.map(([a,d])=>low(a,d,-.095));
      for(let j=0;j<4;j++){
        const n=(j+1)%4;
        b.quad(foot[j],foot[n],top[n],top[j],tint);
      }
      const variant=old?23:20+((seed>>>14)%4);
      pattern(f,variant,top[0],top[3],top[2],top[1]);
      if((seed>>>2)%5<3){
        const h=.23+.018*(rand%8),ww=.19+.025*(rand%6);
        const yy=low(u,-.28,H)[1];
        const flowers=28+((rand>>>6)%4);
        for(const dir of [-1,1]){
          const vx=dir*ww*.67,vz=ww*.46;
          pattern(f,flowers,point(u-vx*.38,-.29-vz*.38,yy-.064),point(u+vx*.38,-.29+vz*.38,yy-.064),
            point(u+vx,-.28+vz,yy+h),point(u-vx,-.28-vz,yy+h));
        }
      }
    }else b.quad(...top,by(soil,seed));
  }

  function crossMarker(u,groundY,width,height){
    const wood=by(seed%6===0?hardware:boards,seed);
    const y=groundY+height;
    if(!full){
      b.quad(point(u-.06,-.73,groundY-.06),point(u+.06,-.73,groundY-.06),
        point(u+.06,-.73,y),point(u-.06,-.73,y),wood);
      b.quad(point(u-width,-.72,y-.42),point(u+width,-.72,y-.42),
        point(u+width,-.72,y-.32),point(u-width,-.72,y-.32),wood);
      return;
    }
    box(u,-.745,.054,.052,groundY-.16,y,wood);
    box(u,-.699,width,.043,y-.443,y-.346,wood,false);
    if(seed%4!==0){
      box(u,-.701,width*.56,.034,y-.185,y-.12,wood,false);
      b.quad(point(u-.2,-.679,y-.95),point(u+.2,-.679,y-.79),
        point(u+.2,-.679,y-.716),point(u-.2,-.679,y-.875),wood);
    }
    const plate=by(oldStone,rand);
    b.quad(point(u-.116,-.688,y-.685),point(u+.116,-.688,y-.685),
      point(u+.116,-.688,y-.517),point(u-.116,-.688,y-.517),plate);
  }

  function stele(u,w,ink,s){
    const y=low(u,-.745)[1],h=(old?.86:1.02)+.035*(s%12);
    if(cross){crossMarker(u,y,Math.min(w*1.1,.352),h+.26);return}
    const l=-.805,q=-.674,foot=y+.22;
    const taper=[1,.92,.88,1,.48,.84,.97,1,.92,.68][s%10];
    const v=w*taper;
    const crown=foot+h-.13,notch=s%5===2?.117:0;
    const a=point(u-w,q,full?foot-.012:y-.08),c=point(u+w,q,full?foot-.012:y-.08);
    const d=point(u+v,q,crown-notch),e=point(u-v,q,crown);
    if(!full){b.quad(a,c,d,e,ink);return}
    box(u,-.749,w+.068,.178,y-Math.max(.16,w*.34),foot,by(base,s));
    const A=point(u-w,l,foot-.012),C=point(u+w,l,foot-.012);
    const D=point(u+v,l,crown-notch),E=point(u-v,l,crown);
    pattern(f,24+(s%4),a,c,d,e,ink,true);
    b.quad(C,A,E,D,ink);b.quad(A,a,e,E,ink);b.quad(c,C,D,d,ink);
    if([2,4,7].includes(s%8)){
      const mid=point(u-.12*v,q,crown+.113),back=point(u-.12*v,l,crown+.113);
      b.face(e,d,mid,ink);b.face(E,D,back,ink);
      b.quad(e,mid,back,E,ink);b.quad(mid,d,D,back,ink);
    }else b.quad(d,D,E,e,by(oldStone,s));
  }

  if(full&&((!old&&seed%4===1)||east)){
    const w=r-.072;
    const stonePad=east&&z<3484;
    b.quad(low(-w,-1.02,.036),low(w,-1.02,.036),low(w,.998,.036),low(-w,.998,.036),
      by(stonePad?pale:kies,rand>>>7));
  }
  if(dual){
    const u=r*.423;
    bed(-u,.33);bed(u,.33);
    if(seed%3||cross){
      stele(-u,.276,stone,rand);stele(u,.282,stone,rand+1);
    }else stele(0,.653,stone,rand+4);
    // Short timber seats or metal tables along the inside of wider plots.
    if(full&&r>1.21&&rand%4===0){
      const u=(r-.246)*(rand%12?1:-1),seat=rand%16!==0;
      const q=seat?.371:.159;
      const top=Math.max(low(u,.29-q)[1],low(u,.29+q)[1])+(seat?.419:.643);
      box(u,.29,.125,q,top-.047,top,by(seat?boards:hardware,seed),false);
      for(const d of seat?[.017,.562]:[.29]){
        box(u,d,.027,.034,low(u,d,-.073)[1],top-.047,by(hardware,seed));
      }
    }
  }else{
    bed(0,Math.min(.402,r*.51));
    stele(0,.255+(rand%9)*.012,stone,rand);
  }

  if(fenced){
    const style=(seed>>>9)%15;
    const h=(old?.59:.664)+(seed>>>12)%8*.026,ww=r-.045;
    const sides=[[-ww,-1.079],[ww,-1.079],[ww,1.077],[-ww,1.077]];
    const lip=sides.map(([a,d])=>low(a,d,h));
    if(full){
      const feet=sides.map(([a,d])=>low(a,d,-.046));
      for(let i=0;i<4;i++){
        const k=(i+1)%4;
        pattern(f,style,feet[i],feet[k],lip[k],lip[i],iron);
        // A real top rail keeps the silhouette readable edge-on.
        const q=[0,2].includes(i)?[0,.035]:[.035,0];
        const r0=sides[i],r1=sides[k];
        b.quad(low(r0[0]-q[0]*.5,r0[1]-q[1]*.5,h*.84),low(r1[0]-q[0]*.5,r1[1]-q[1]*.5,h*.84),
          low(r1[0]+q[0]*.5,r1[1]+q[1]*.5,h*.84),low(r0[0]+q[0]*.5,r0[1]+q[1]*.5,h*.84),iron);
      }
    }else for(let i=0;i<4;i++){
      const k=(i+1)%4;
      b.quad(low(...sides[i],h-.067),low(...sides[k],h-.067),lip[k],lip[i],iron);
    }
  }
}

export function buildRows(cell,batch,at,detail){
  const q=cell.lots;
  for(let k=0;k<q.length;k+=6)
    lot(batch,at,q[k],q[k+1],q[k+2],q[k+3],q[k+4],q[k+5],cell.old,cell.orthodox,detail);
}
