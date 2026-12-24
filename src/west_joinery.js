// Shallow fittings on an actual wall. No random free-standing outbuildings
// are added in this pass. A veranda fits within the available stair landing.
import {plane,wallFrame} from './architecture.js';
import {col,skin} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';

const shade=col('#403a33'),iron=col('#494a46'),brushed=col('#bcb9ac');
const dim=(c,s)=>c.clone().multiplyScalar(s);
function cross(c,f,u,v,y,t,r,w,dye){
  const dy=t-y,dx=v-u,len=Math.hypot(dx,dy);
  if(len<.05)return;
  const a=dy*.5*w/len,b=-dx*.5*w/len;
  c.quad(f.point(u-a,y-b,r),f.point(v-a,t-b,r),f.point(v+a,t+b,r),f.point(u+a,y+b,r),dye);
}

// The sheds on the smaller plots are plank stores with a ledged door,
// unlike the paired steel leaves on a garage. Tall hay barns can have
// two leaves. A short wall should never get a row of identical bays.
export function storeDoor(c,f,high,seed,paint,barn){
  const w=f.length;
  if(w<.78||high<1.08)return;
  const twin=barn&&w>3.7&&high>2.52;
  const y=.095,t=Math.min(high-.19,twin?2.79:2.04);
  const span=Math.min(w-.28,twin?2.92:.96+.08*(seed%5));
  const m=w*.5;
  const dye=dim(paint,.61+(seed%6)*.081);
  const l=m-span/2,r=m+span/2;
  plane(c.detail,f,l-.103,r+.103,y-.08,t+.084,.039,shade);
  for(let i=0;i<(twin?2:1);i++){
    const a=i?m+.014:l,b=!i&&twin?m-.014:r;
    const wood=dim(dye,i?.87:1);
    const p=f.point;
    c.boards.quad(p(a,y,.059),p(b,y,.059),p(b,t,.059),p(a,t,.059),wood,
      [[0,a/2.19],[0,b/2.19],[t/2.81,b/2.19],[t/2.81,a/2.19]]);
    const bar=dim(paint,1.15);
    for(const h of [y+.235,t-.245]){
      plane(c.detail,f,a,b,h-.062,h+.062,.08,bar);
      const x=i?b:a,tip=x+(i?-1:1)*.29;
      plane(c.fine,f,Math.min(x,tip),Math.max(x,tip),h-.028,h+.028,.095,iron);
    }
    if(seed%4!==0)cross(c.fine,f,i?b:a,i?a:b,y+.27,t-.3,.078,.109,bar);
    const latch=i?a+.1:b-.1;
    plane(c.fine,f,latch-.033,latch+.033,.83,1.035,.098,iron);
  }
  if(!twin&&w>3.64&&seed%4!==1){
    const u=m+(seed%2?1:-1)*w*.308,h=Math.min(1.4,high-.78);
    plane(c.detail,f,u-.39,u+.39,h-.06,h+.574,.037,dim(paint,1.34));
    newtownPane(c.glass,f,u-.33,u+.33,h,h+.51,.061,seed+47,'hall');
    plane(c.fine,f,u-.023,u+.023,h,h+.5,.078,brushed);
  }
}

// A double frame with a recessed opening light was common on the timber
// houses. Keep crossbars aligned across one facade and not across the town.
export function casement(c,f,u,y,ww,h,style,trim,accent){
  const l=u-ww/2,r=u+ww/2,t=y+h;
  if(h>.95&&style!==0)plane(c.fine,f,l,r,t-h*.266-.027,t-h*.266+.027,.091,trim);
  if(style===0)return;
  for(const a of [l-.068,r+.068]){
    plane(c.fine,f,a-.049,a+.049,y-.12,t+.106,.084,trim);
    const x=a<l?a-.049:a+.049;
    c.fine.quad(f.point(x,y-.1),f.point(x,t+.093),
      f.point(x,t+.093,.085),f.point(x,y-.1,.085),accent);
  }
  if(style===1)return;
  const band=style===3?accent:trim;
  plane(c.fine,f,l-.146,r+.146,t+.045,t+.163,.115,band);
  plane(c.fine,f,l-.174,r+.174,t+.143,t+.19,.143,trim);
  c.fine.quad(f.point(l-.174,t+.19,.146),f.point(r+.174,t+.19,.146),
    f.point(r+.174,t+.218),f.point(l-.174,t+.218),brushed);
  if(style===3){
    for(const a of [l-.084,r+.084]){
      c.fine.face(f.point(a-.06,y-.103,.094),f.point(a+.06,y-.103,.094),
        f.point(a,y-.252,.094),trim);
    }
    for(const a of [l+.04,u,r-.04]){
      const p=(dx,dy)=>f.point(a+dx,t+.092+dy,.135);
      c.fine.quad(p(-.074,0),p(0,-.047),p(.074,0),p(0,.047),trim);
    }
  }
}

export function veranda(c,f,u,stepY,reach,wide,top,paint,trim,seed,closed){
  const y=Math.min(stepY+2.33,top-.155),r=Math.min(reach,.984);
  if(r<.51||y-stepY<1.97)return false;
  const a=u-wide/2,b=u+wide/2,beam=dim(paint,.85);
  const topEdge=y+.17,lip=y-.023;
  for(const [l,d] of [[a,.086],[b,-.086]]){
    const [x0,,z0]=f.point(l,0),[x1,,z1]=f.point(l,0,r);
    const side=wallFrame([x0,z0],[x1,z1],f.point(0,0)[1]);
    const outside=d>0?1:-1;
    if(closed){
      skin(c.boards,side,0,r,stepY,stepY+.96,0,paint,2.1,2.5);
      const h=stepY+.97,t=y-.132;
      plane(c.detail,side,0,r,h-.055,y,0,trim);
      for(let k=0;k<2;k++){
        const m=r/2*k;
        newtownPane(c.glass,side,m+.046,m+r/2-.042,h,t,.023*outside,seed+k,'hall');
      }
    }else{
      plane(c.fine,side,0,r,stepY+.739,stepY+.81,0,trim);
      cross(c.fine,side,.02,r-.036,stepY+.064,stepY+.74,.012,.072,paint);
      cross(c.fine,side,r-.036,.02,stepY+.064,stepY+.74,-.012,.072,paint);
    }
    plane(c.detail,side,r-.088,r,stepY,y,.039*outside,trim);
    plane(c.detail,f,Math.min(l,l+d),Math.max(l,l+d),stepY,y,r,trim);
    c.detail.face(side.point(0,y),side.point(r,y),side.point(0,topEdge),paint);
  }
  const l=a-.10,h=b+.10;
  c.slate.quad(f.point(l,topEdge),f.point(h,topEdge),f.point(h,lip,r+.14),f.point(l,lip,r+.14),beam,
    [[0,.26],[.64,.26],[.64,0],[0,0]]);
  plane(c.detail,f,l,h,lip-.112,lip+.009,r+.14,trim);
  return true;
}
