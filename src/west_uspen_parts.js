// Полевые обмеры Успенки. Местная ось u идёт вдоль первой стены,
// v в глубь дома. У всех операций общий ноль, даже на пристройках.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col, faceAt, foundation, skin, window as sash} from './ne_pol_houses.js';

export const lime=col('#f2efe3'), zinc=col('#adb1b1'), iron=col('#464f52'),
  glass=col('#425969'), pine=col('#936843'), charcoal=col('#3b3834');

export function survey(c,b,edge=0,offset=0){
  const y=b.p.reduce((s,p)=>s+c.at(...p),0)/b.p.length;
  const {bottom,hi}=foundation(c.at,b.p,y),f=faceAt(b.p,edge,y);
  const pt=(u,v,h)=>f.point(u,h,-v-offset);
  const point=(u,v)=>{const [x,,z]=pt(u,v,0);return [x,z]};
  const wall=(a,l,r,t)=>wallFrame(point(a,l),point(r,t),y);
  const rect=([a,l,r,t])=>[wall(a,l,r,l),wall(r,l,r,t),wall(r,t,a,t),wall(a,t,a,l)];
  const w=f.length,d=faceAt(b.p,(edge+1)%b.p.length,y).length;
  return {y,pt,point,wall,rect,bottom,hi,w,d,box:[0,0,w,d]};
}

export function body(c,s,box,h,paint,finish='plaster',base=.27,foot='#898477',skip=[]){
  const sides=s.rect(box);
  for(const [i,f] of sides.entries()){
    if(skip.includes(i))continue;
    skin(c.plaster,f,0,f.length,s.bottom,base,0,foot);
    skin(c[finish],f,0,f.length,base,h,0,paint,finish==='brick'?3.14:2.65,finish==='log'?2.12:2.54);
  }
  return sides;
}

// Ridge along u or v. Patch extents refer to fractional slope length
// measured from the eave. Seams and ends also serve the distant silhouette.
export function gable(c,s,box,h,rise,paint,front,options={}){
  const {across=false,over=.34,edge='#635d54',finish='boards',patches=[],skip=[],ridge=true}=options;
  const [u0,v0,u1,v1]=box;
  const [a,l,r,t]=across?[v0,u0,v1,u1]:box;
  const p=across?(u,v,y)=>s.pt(v,u,y):s.pt;
  const m=(l+t)/2,top=h+rise,A=a-over,R=r+over;
  const cap0=p(A,m,top),cap1=p(R,m,top),colour=col(paint),rim=col(edge);
  const slope=Math.hypot((t-l)/2+over,rise),scale=3.15;
  for(const [i,v] of [l-over,t+over].entries()){
    const x0=p(A,v,h),x1=p(R,v,h),u=(R-A)/scale,w=slope/scale;
    c.slate.quad(x0,x1,cap1,cap0,colour,[[0,0],[u,0],[u,w],[0,w]]);
    c.b.quad(x0,x1,p(R,v,h-.125),p(A,v,h-.125),rim);
    c.detail.quad(p(A,v,h-.125),p(R,v,h-.125),p(R,i?t:l,h-.125),p(A,i?t:l,h-.125),rim);
    for(const [side,start,end,low,high,color] of patches){
      if(side!==i)continue;
      const pt=(x,f)=>p(x,v+(m-v)*f,h+rise*f+.035);
      c.slate.quad(pt(start,low),pt(end,low),pt(end,high),pt(start,high),col(color),
        [[(start-A)/scale,low*w],[(end-A)/scale,low*w],[(end-A)/scale,high*w],[(start-A)/scale,high*w]]);
    }
  }
  for(const [i,x] of [a,r].entries()){
    if(skip.includes(i))continue;
    c[finish].face(p(x,l,h-.025),p(x,t,h-.025),p(x,m,top),col(front),[[0,0],[(t-l)/2.55,0],[(t-l)/5.1,rise/2.7]]);
    for(const v of [l-over,t+over]){
      const start=p(i?R:A,v,h),cap=i?cap1:cap0;
      beam(c.detail,start,cap,.122,.158,rim);
      c.detail.quad(start,cap,p(x,m,top-.06),p(x,v,h-.055),rim);
    }
  }
  if(ridge)beam(c.detail,cap0,cap1,.128,.106,colour);
}

export function pane(c,f,u,y,w,h,trim=lime,opt={}){
  const {depth=0,carved=false}=opt;
  plane(c.b,f,u-w/2,u+w/2,y,y+h,depth+.017,glass);
  sash(c,f,u,y,w,h,Math.round(u*137+y*42),{trim,...opt,carved:false});
  if(carved){
    const colr=col(trim),l=u-w/2-.10,r=u+w/2+.10,t=y+h+.096;
    for(const a of [l,r]){
      const sign=a===l?-1:1;
      plane(c.fine,f,a,a+.056*sign,y-.10,t,depth+.048,colr);
      for(let i=0;i<=7;i++){
        const z=y-.10+(t-y+.10)*(i+.5)/8;
        c.fine.face(f.point(a,z-.067,depth+.044),f.point(a,z+.067,depth+.044),
          f.point(a+.135*sign,z,depth+.044),colr);
      }
    }
    for(const z of [y-.088,t]){
      const sign=z===t?1:-1;
      for(let i=0;i<=9;i++){
        const a=l+(r-l)*(i+.5)/10;
        c.fine.face(f.point(a-.065,z,depth+.054),f.point(a+.065,z,depth+.054),
          f.point(a,z+.091*sign,depth+.054),colr);
      }
    }
  }
}

export function door(c,f,u,y,w,h,paint,trim,opt={}){
  const {depth=0,double=false,glazed=false,handle=1}=opt;
  const l=u-w/2,r=u+w/2,t=y+h,fill=col(paint),rim=col(trim);
  block(c.detail,f,l-.106,r+.106,y-.065,t+.117,depth-.01,depth+.122,rim);
  plane(c.b,f,l,r,y,t,depth+.137,fill);
  const n=double?2:1;
  for(let i=0;i<n;i++){
    const a=l+i*w/n,b=a+w/n,x=(i===0&&double)||(!double&&handle===1)?b-.105:a+.105;
    for(const k of [a+.038,b-.038])plane(c.detail,f,k-.022,k+.022,y+.03,t-.018,depth+.149,fill);
    for(const k of [y+.17,y+1.08,t-.15])plane(c.detail,f,a+.024,b-.024,k-.037,k+.037,depth+.16,rim);
    if(glazed){
      plane(c.detail,f,a+.09,b-.09,y+1.16,t-.21,depth+.165,glass);
      plane(c.fine,f,a+.095,b-.095,t-.42,t-.39,depth+.169,rim);
    }
    if(!i){
      block(c.fine,f,x-.031,x+.031,y+.86,y+1.14,depth+.16,depth+.212,iron);
      block(c.fine,f,x-.06,x+.06,y+.99,y+1.041,depth+.179,depth+.25,zinc);
    }
  }
  if(double)plane(c.detail,f,u-.013,u+.013,y,t,depth+.163,charcoal);
}

export function visor(c,f,u,top,w,reach,paint,drop=.19,stand=false){
  const l=u-w/2,r=u+w/2,p=f.point,metal=col(paint);
  c.b.quad(p(l,top+drop),p(r,top+drop),p(r,top,reach),p(l,top,reach),metal);
  plane(c.detail,f,l,r,top-.1,top+.01,reach,metal);
  for(const a of [l+.11,r-.11]){
    beam(c.detail,p(a,top+drop),p(a,top,reach),.046,.063,iron);
    if(stand)beam(c.detail,p(a,-.14,reach-.16),p(a,top,reach-.16),.083,.082,metal);
    else beam(c.detail,p(a,top-.44),p(a,top,reach-.09),.044,.044,iron);
  }
}

export function bench(c,f,u,d,w,paint,back=true,height=null){
  const p=f.point,seat=col(paint);
  const [x,y,z]=p(u,0,d);
  const floor=height??(c.at(x,z)-y),top=floor+.46;
  for(const a of [u-w*.38,u+w*.38]){
    for(const m of [d-.164,d+.164])beam(c.fine,p(a,floor-.16,m),p(a,top,m),.067,.067,iron);
    if(back)beam(c.fine,p(a,top,d-.164),p(a,top+.485,d-.25),.05,.05,iron);
  }
  for(const m of [-.16,0,.16])block(c.detail,f,u-w/2,u+w/2,top-.05,top,d+m-.068,d+m+.068,seat);
  if(back)for(const [s,m] of [[.248,-.19],[.423,-.223]])
    block(c.detail,f,u-w/2,u+w/2,top+s-.054,top+s+.054,d+m-.02,d+m+.026,seat);
}

export function pipe(c,f,u,d,base,top,width,paint=iron){
  const e=width*.5;
  block(c.b,f,u-e,u+e,base,top,d-e,d+e,col(paint));
  block(c.detail,f,u-e-.044,u+e+.044,top-.103,top+.018,d-e-.044,d+e+.044,zinc);
  plane(c.detail,f,u-e,u+e,top-.188,top-.126,d+e+.015,charcoal);
}
