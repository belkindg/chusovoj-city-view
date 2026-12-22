// Local metalwork and industrial openings in the railway yards.
// Frames have their normal on the outside. All elevations are relative to the frame.
import {block,plane,wallFrame,renderSign} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,mix,atHeight,xz,shadow,metal,trim,light} from './newtown_forms.js';

export const red=paint('#98473b'),blue=paint('#36769a'),steel=paint('#687377');
export function floorAt(c,f,u,q=0){
  const [x,y,z]=f.point(u,0,q);
  return c.at(x,z)-y;
}
export function band(c,f,h,depth,color,size=.14){
  block(c.b,f,-.045,f.length+.045,h-size,h,-.04,depth,paint(color));
}

// Slopes from the higher edge to the opposite edge, with an eave and a return
// underneath. This keeps the shed gables and the sheet pitch coincident.
export function lean(c,r,Y,h,drop,index,col,wall,over=.23){
  const v=r.slice(index).concat(r.slice(0,index)),cap=paint(col),edge=tone(col,.69);
  const p=v.map((t,i)=>atHeight(t,Y+h+(i<2?drop:0)));
  const extend=(a,b)=>mix(a,b,-over/Math.max(.7,Math.hypot(a[0]-b[0],a[2]-b[2])));
  const q=p.map((t,i)=>extend(extend(t,p[i^1]),p[3-i]));
  const low=q.map(([x,y,z])=>[x,y-.13,z]);
  const aux=paint(wall);
  c.b.quad(...q,cap);c.b.quad(...low,edge);
  c.b.quad(atHeight(v[0],Y+h-.04),atHeight(v[1],Y+h-.04),p[1],p[0],aux);
  for(const i of [0,1])c.b.face(atHeight(v[i],Y+h-.04),p[i],p[3-i],aux);
  for(let i=0;i<4;i++){const j=(i+1)%4;c.b.quad(low[i],low[j],q[j],q[i],edge);}
  c.detail(b=>{
    const n=Math.ceil(Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1])/.75);
    for(let i=1;i<n;i++)beam(b,mix(q[0],q[1],i/n),mix(q[3],q[2],i/n),.03,.035,edge);
  });
}
export function bars(c,f,u,y,w,h,n=2,slant=.47){
  light(c,f,u,y,w,h,n,3,trim,0,false);
  c.detail(b=>{
    const left=u-w/2+.065,right=u+w/2-.065;
    const p=(s,h)=>f.point(s,h,.126);
    for(let s=left-Math.abs(slant);s<right;s+=.205){
      const a=Math.max(left,s),z=Math.min(right,s+slant);
      if(z<=a)continue;
      beam(b,p(a,y+h*(a-s)/slant),p(z,y+h*(z-s)/slant),.02,.022,trim);
    }
    beam(b,p(left,y+h*.48),p(right,y+h*.48),.032,.032,trim);
  });
}

// Double-leaf steel doors. Sample the whole sill, including the uphill jamb.
export function doors(c,f,u,w,h,color=red,{topLight=0,wicket=false,y=-Infinity,ribbed=false}={}){
  const a=u-w/2,r=u+w/2;
  for(const s of [a,u,r])y=Math.max(y,floorAt(c,f,s,.16)+.058);
  const t=y+h,fill=paint(color),seam=tone(fill,.59),lip=tone(fill,1.21);
  block(c.b,f,a-.078,r+.078,y-.14,t+.09,-.05,.066,shadow);
  block(c.b,f,a-.15,r+.15,y-.46,y+.025,.01,.26,paint('#b7afa1'));
  for(const [l,b] of [[a,u-.02],[u+.02,r]]){
    plane(c.b,f,l,b,y+.025,t,.09,fill);
    if(ribbed){
      plane(c.b,f,l,b,y+.027,y+h*.24,.102,seam);
      plane(c.b,f,l+.07,b-.07,t-h*.24,t-.09,.116,seam);
    }
  }
  if(topLight>0){
    plane(c.b,f,a,r,t+.22,t+.22+topLight,.055,seam);
    block(c.b,f,a-.16,r+.16,t+.21+topLight,t+.35+topLight,.016,.145,trim);
  }
  c.detail(b=>{
    for(const s of [a+.048,u-.055,u+.055,r-.048])plane(b,f,s-.022,s+.022,y+.026,t,.107,seam);
    for(const v of [y+.085,t-.067])plane(b,f,a,r,v-.027,v+.027,.117,seam);
    if(ribbed)for(let s=a+.15;s<r-.05;s+=.108)
      plane(b,f,s,s+.024,y+h*.26,t-h*.274,.118,tone(fill,.75));
    for(const s of [a,r])for(const v of [.22,.76])
      block(b,f,s-.081,s+.081,y+h*v,y+h*v+.122,.072,.174,seam);
    if(wicket){
      plane(b,f,u+.05,u+1.03,y+.03,y+2.12,.134,shadow);
      plane(b,f,u+.09,u+.99,y+.052,y+2.08,.149,lip);
    }
    block(b,f,u-.19,u+.17,y+1.02,y+1.079,.12,.203,metal);
  });
  return t;
}

// The three exterior flights run along the walls. Register the same tread
// direction with the walk controller, so they never spill out across the lane.
export function steelFlight(c,f,u,height,go,width=1.18,landing=1.33,color=metal){
  const start=u-go*landing*.5,p=f.point;
  const a=p(start,0,go>0?width:0),r=p(start,0,go>0?0:width);
  const step=wallFrame(xz(a),xz(r),a[1]),tread=.255,ink=paint(color);
  let n=Math.max(2,Math.round((height-floorAt(c,step,width*.5,landing+4))/.19));
  const run=landing+tread*(n-1);
  const low=Math.max(...[.07,width/2,width-.07].map(x=>floorAt(c,step,x,run)));
  const rise=(height-low)/n;
  if(rise<.025)return;
  c.collision.flight(step,0,width,landing,tread,height,rise,n);
  block(c.b,step,0,width,height-.14,height,0,landing,ink);
  for(let j=1;j<n;j++){
    const y=height-j*rise;
    block(c.b,step,0,width,y-.058,y,landing+(j-1)*tread,landing+j*tread,ink);
  }
  for(const x of [.046,width-.046]){
    const pos=(j,h)=>step.point(x,height+h-j*rise,landing+j*tread);
    beam(c.b,pos(0,-.108),pos(n-1,-.108),.083,.145,ink);
    const top=step.point(x,height+.97,0);
    beam(c.b,step.point(x,height-.1,0),top,.062,.06,ink);
    beam(c.b,top,pos(0,.97),.055,.066,ink);
    for(const h of [.48,.97])beam(c.b,pos(0,h),pos(n-1,h),.047,.05,ink);
    for(const j of [0,n-1])beam(c.b,pos(j,-.16),pos(j,.97),.056,.056,ink);
    c.detail(b=>{
      for(let j=2;j<n-1;j+=2)beam(b,pos(j,-.1),pos(j,.97),.03,.031,ink);
      if((x>width*.5)===(go>0))return;
      for(let v=.14;v<landing;v+=.165)beam(b,step.point(x,height,v),step.point(x,height+.96,v),.031,.033,ink);
    });
  }
  for(const y of [height+.48,height+.97])
    beam(c.b,step.point(0,y,0),step.point(width,y,0),.049,.056,ink);
}

// Painted gate frame with thin uprights and lettering on expanded metal.
export function portal(c,a,b,h,lines,frameColor,ink){
  const y=Math.max(c.at(...a),c.at(...b)),f=wallFrame(a,b,y),w=f.length;
  const paintwork=paint(frameColor),r=lines.length*.50;
  for(const s of [0,w]){
    block(c.b,f,s-.069,s+.069,floorAt(c,f,s)-.23,h-.02,-.09,.09,paintwork);
    block(c.b,f,s-.038,s+.038,h-.02,h+r,-.045,.045,paintwork);
    const t=s===0?1:-1;
    beam(c.b,f.point(s,h-.43),f.point(s+t*.47,h),.034,.035,paintwork);
  }
  for(const v of [h,h+r])beam(c.b,f.point(0,v),f.point(w,v),.058,.069,paintwork);
  for(let i=0;i<lines.length;i++)renderSign(c.signs,f,w/2,h+r-.25-i*.5,.056,lines[i],w*.954,.54,'rgba(0,0,0,0)',ink,'street');
  c.detail(batch=>{
    for(let s=.032;s<w;s+=.066)plane(batch,f,s,s+.012,h,h+r,.012,paint('#969994'));
    for(let v=h+.06;v<h+r;v+=.085)plane(batch,f,0,w,v,v+.009,.018,paint('#939596'));
  });
  return f;
}

// A short stretch of steel fencing where there is no existing OSM fence.
export function sheets(c,pts,height=2.48,wire=false){
  const steel=paint('#a6aba9'),rib=paint('#858c8a');
  for(let i=1;i<pts.length;i++){
    const f=wallFrame(pts[i-1],pts[i],0),L=f.length,n=Math.ceil(L/2.54);
    const y=s=>floorAt(c,f,s);
    for(let j=0;j<n;j++){
      const a=j*L/n,b=(j+1)*L/n;
      const t=Math.max(y(a),y(b))+height;
      plane(c.b,f,a,b,Math.min(y(a),y(b))-.32,t,0,steel);
      block(c.b,f,a-.035,a+.035,y(a)-.2,t+.05,-.065,.018,rib);
      if(wire)plane(c.b,f,a,b,t+.22,t+.237,0,metal);
      c.detail(v=>{
        for(let s=a+.12;s<b-.032;s+=.205)for(const d of [-.018,.018])
          plane(v,f,s,s+.048,Math.min(y(a),y(b))-.27,t,d,rib);
        if(wire){
          const N=Math.ceil((b-a)/.45);
          for(let q=0;q<N;q++){
            const arc=(k,d=0)=>f.point(a+(q+.5)*(b-a)/N+(.23+d)*Math.cos(k*Math.PI/4),t+.19+(.21+d)*Math.sin(k*Math.PI/4),.025);
            for(let k=0;k<8;k++)v.quad(arc(k),arc(k+1),arc(k+1,.016),arc(k,.016),metal);
          }
        }
      });
    }
  }
}

