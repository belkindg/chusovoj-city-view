// Five photographed sites. x increases to the right in the street elevation,
// d into the lot. Retain wallFrame's own direction for walking on the stairs.
import { block, plane, wallFrame, renderSign } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, mix, xz, frames, solid, surface, light, pad, flat, trim, metal } from './newtown_forms.js';

export const cityCottagesIds=new Set(['401709778','412878359','425749064','416509462','425798486']);
const iron=paint('#514940'), snow=paint('#f3eee3');
const edge=(batch,a,b,w,colour,h=w)=>beam(batch,a,b,w,h,paint(colour));
const run=(b,f,l,r,y,t,d,col)=>plane(b,f,l,r,y,t,d,paint(col));
const box=(b,f,l,r,y,t,k,d,col)=>block(b,f,l,r,y,t,k,d,paint(col));
const photo=f=>({native:f,length:f.length,nx:f.nx,nz:f.nz,point:(x,h,d=0)=>f.point(f.length-x,h,d)});
const between=(a,b,Y)=>photo(wallFrame(b,a,Y));
const diff=(c,f,x,d=0)=>{const [u,h,v]=f.point(x,0,d);return c.at(u,v)-h;};
function site(c,ring,front,reference){
  const axis=frames(ring,0)[front];
  const Y=c.at(...xz(axis.point(axis.length-reference,0)));
  const P=(x,d,h=0)=>axis.point(axis.length-x,Y+h,-d);
  const pt=(x,d)=>xz(P(x,d));
  const rect=(l,r,a,b)=>[pt(l,a),pt(r,a),pt(r,b),pt(l,b)];
  const walls=(outline,h,col,mat='plaster',cap=.45,base='#8e8373')=>
    solid(c,outline,Y,h,col,mat,cap,base).map(photo);
  const side=(l,r,d)=>between(pt(l,d),pt(r,d),Y);
  return {c,ring,Y,P,pt,rect,walls,side,W:axis.length};
}

// Thin courses of siding, metal seams and carpentry live in the near cell.
function siding(c,f,l,r,bottom,top,col,step=.166,d=.011){
  c.detail(b=>{
    const groove=tone(col,.61),lip=tone(col,1.12);
    for(let y=bottom+step;y<top-.02;y+=step){
      run(b,f,l,r,y-.013,y,d,groove);
      run(b,f,l,r,y,y+.012,d+.001,lip);
    }
  });
}
function endWall(c,f,l,r,base,top,colour,material='plaster',boards=false,peak=(l+r)/2){
  c[material].face(f.point(l,base),f.point(r,base),f.point(peak,top),paint(colour),
    [[l/2.08,base/1.92],[r/2.08,base/1.92],[peak/2.08,top/1.92]]);
  if(boards)c.detail(b=>{
    for(let h=base+.12;h<top-.12;h+=.166){
      const k=(h-base)/(top-base);
      run(b,f,l+(peak-l)*k,r+(peak-r)*k,h-.015,h,.011,tone(colour,.59));
    }
  });
}
function roofFace(c,a,b,p,q,col,spacing=.62,tiles=false){
  c.b.quad(a,b,q,p,paint(col));
  edge(c.b,a,b,.095,tone(col,.67),.127);
  c.detail(n=>{
    const up=x=>[x[0],x[1]+.019,x[2]],shade=tone(col,.72);
    const length=Math.hypot(...a.map((v,i)=>v-b[i]));
    for(let s=spacing/2;s<length;s+=spacing){
      const t=s/length;
      edge(n,up(mix(a,b,t)),up(mix(p,q,t)),.024,shade,.033);
    }
    if(tiles){
      const depth=Math.hypot(...a.map((v,i)=>v-p[i]));
      for(let s=.37;s<depth-.07;s+=.37)edge(n,up(mix(a,p,s/depth)),up(mix(b,q,s/depth)),.026,tone(col,.76),.022);
    }
  });
}
function roof(s,l,r,front,back,eave,rise,col,fascia,over=.34,peak=(l+r)/2,tiles=false){
  const {P,c}=s;
  const a=P(peak,front-over,eave+rise),b=P(peak,back+over,eave+rise);
  for(const [x,u] of [[l,l-over],[r,r+over]]){
    const y=eave-over*rise/Math.abs(x-peak);
    const p=P(u,front-over,y),q=P(u,back+over,y);
    roofFace(c,p,q,a,b,col,tiles?.41:.61,tiles);
    for(const [k,t] of [[p,a],[q,b]])edge(c.b,k,t,.125,fascia,.151);
  }
  edge(c.b,a,b,.16,tone(col,1.12),.103);
}
function gable(s,faces,l,r,d,e,eave,rise,col,roofCol,fascia,boards=false){
  const {c}=s;
  for(const f of [faces[0],faces[2]])endWall(c,f,0,f.length,eave-.01,eave+rise,col,'plaster',boards);
  roof(s,l,r,d,e,eave,rise,roofCol,fascia);
}
function lean(s,l,r,d,e,low,top,col,mat,roofCol,cap=.25,over=.22){
  const {c,rect,P}=s;
  const faces=s.walls(rect(l,r,d,e),low,col,mat,cap);
  const f=faces[2];surface(c[mat],f,0,f.length,low,top,0,col);
  for(const x of [l,r])c[mat].face(P(x,d,low),P(x,e,low),P(x,e,top),paint(col),[[0,0],[(e-d)/2,0],[(e-d)/2,(top-low)/2]]);
  const E=(x,v)=>P(x,v,low+(top-low)*(v-d)/(e-d)+.034);
  const a=E(l-over,d-over),b=E(r+over,d-over),p=E(l-over,e),q=E(r+over,e);
  roofFace(c,a,b,p,q,roofCol,.235);
  for(const [x,y] of [[a,p],[b,q],[p,q]])edge(c.b,x,y,.098,tone(roofCol,.7));
  return faces;
}

// Structured glazing for the non-rectangular attic lights.
function shaped(c,f,points,frame,glass,width=.08,depth=.048){
  const p=points.map(([x,y])=>f.point(x,y,depth));
  for(let k=2;k<p.length;k++)c.b.face(p[0],p[k-1],p[k],paint(glass));
  for(let k=0;k<p.length;k++)edge(c.b,p[k],p[(k+1)%p.length],width,frame);
}
function arch(c,f,u,y,base,r,h,fill,rim,fan=false){
  const p=(k,d=.062)=>f.point(u+r*Math.cos(k*Math.PI/16),base+h*Math.sin(k*Math.PI/16),d);
  const mid=f.point(u,base,.062);
  for(let k=0;k<16;k++){
    c.b.face(mid,p(k),p(k+1),paint(fill));
    edge(c.b,p(k,.101),p(k+1,.101),.064,rim);
  }
  if(base>y){
    run(c.b,f,u-r,u+r,y,base,.062,fill);
    for(const x of [u-r,u+r])box(c.b,f,x-.033,x+.033,y,base,.062,.135,rim);
  }
  box(c.b,f,u-r-.074,u+r+.074,y-.042,y+.034,.035,.177,rim);
  if(fan){
    const q=k=>mix(f.point(u,base,.106),p(k,.106),.39);
    for(let k=0;k<16;k+=2)edge(c.b,q(k),q(k+2),.036,rim);
    for(let k=2;k<16;k+=2)edge(c.b,q(k),p(k,.106),.034,rim);
  }
}
function barred(c,f,u,y,w,h,k=0){
  light(c,f,u,y,w,h,2,k,trim);
  c.detail(b=>{
    const half=(w-.26)/2,lo=y+.11,hi=y+h-.11,colour=paint('#c3c2b8');
    for(const x of [u-half*.75,u-half*.36,u+half*.36,u+half*.75])run(b,f,x-.012,x+.012,lo,hi,.105,colour);
    for(const a of [u-half,u])for(let m=0;m<2;m++){
      const h0=lo+(hi-lo)*m/2,h1=h0+(hi-lo)/2;
      for(let i=0;i<2;i++)edge(b,f.point(a,i?h1:h0,.108),f.point(a+half,i?h0:h1,.108),.018,colour);
    }
  });
}
function dish(c,f,u,h,r=.31){
  c.detail(b=>{
    const p=i=>f.point(u+r*Math.cos(i*Math.PI/9),h+r*Math.sin(i*Math.PI/9),.25+.099*Math.sin(i*Math.PI/9));
    for(let i=0;i<18;i++)b.face(p(i),p(i+1),f.point(u,h,.179),paint('#dddcd0'));
    edge(b,f.point(u,h-.13,0),f.point(u,h,.19),.044,iron);
    edge(b,f.point(u,h-r,.19),f.point(u,h-.08,.53),.022,metal);
    edge(b,f.point(u,h-.08,.53),f.point(u,h-.046,.44),.079,snow);
  });
}
function door(c,f,x,sill,w,h,col,panels=false){
  const l=x-w/2,r=x+w/2;
  box(c.b,f,l-.085,r+.085,sill-.04,sill+h+.082,-.016,.09,tone(col,.62));
  run(c.b,f,l,r,sill,sill+h,.113,col);
  c.detail(b=>{
    if(panels)for(let k=0;k<5;k++){
      const y=sill+.14+k*(h-.24)/5;
      box(b,f,l+.13,r-.13,y,y+.262,.114,.132,tone(col,1.3));
      run(b,f,l+.16,r-.16,y+.031,y+.236,.14,tone(col,.79));
    }
    const handle=panels?r-.127:l+.127,hinge=panels?l-.036:r+.036;
    box(b,f,handle-.028,handle+.028,sill+.82,sill+1.092,.115,.174,metal);
    box(b,f,panels?handle-.15:handle,panels?handle:handle+.15,sill+.982,sill+1.022,.171,.209,trim);
    for(const y of [.28,h-.37])box(b,f,hinge-.026,hinge+.026,sill+y,sill+y+.129,.093,.151,iron);
  });
}
function flight(c,f,u,width,y,n,landing,tread,col,rail=false){
  const l=u-width/2,r=u+width/2,end=landing+tread*(n-1);
  const floor=Math.max(...[l,u,r].map(x=>diff(c,f,x,end)));
  const rise=(y-floor)/n;
  c.collision.flight(f.native,f.length-r,f.length-l,landing,tread,y,rise,n);
  for(let i=0;i<n;i++){
    const h=y-i*rise,d=landing+tread*i;
    box(c.b,f,l,r,Math.min(floor-.5,h-.25),h,i?d-tread:0,d,i%2?tone(col,.93):col);
    run(c.b,f,l,r,h-.045,h,d+.01,tone(col,1.11));
  }
  if(rail)c.detail(b=>{
    for(const x of [l+.035,r-.035]){
      const a=f.point(x,y+.86,.072),p=f.point(x,y+.86,landing),q=f.point(x,y+.86-rise*(n-1),end);
      for(const t of [a,p,q])edge(b,t,[t[0],t[1]-.89,t[2]],.048,rail);
      edge(b,a,p,.062,rail);edge(b,p,q,.062,rail);
      for(let i=1;i<6;i++){
        const t=mix(a,p,i/6);edge(b,t,[t[0],t[1]-.87,t[2]],.025,rail);
      }
    }
  });
}
function path(c,a,b,width,col='#ac9c84',lift=.064){
  const d=Math.hypot(a[0]-b[0],a[1]-b[1]),ux=(b[1]-a[1])/d*width/2,uz=(a[0]-b[0])/d*width/2;
  pad(c,[[a[0]+ux,a[1]+uz],[b[0]+ux,b[1]+uz],[b[0]-ux,b[1]-uz],[a[0]-ux,a[1]-uz]],col,lift);
}
function apron(c,f,l,r,y,out){
  const make=(x,d)=>{
    const [u,v,w]=f.point(x,y,d);
    return [u,Math.max(c.at(u,w)+.05,v+(c.at(u,w)+.05-v)*d/out),w];
  };
  for(let i=0;i<3;i++){
    const a=l+(r-l)*i/3,b=l+(r-l)*(i+1)/3;
    c.paving.quad(make(a,.01),make(b,.01),make(b,out),make(a,out),paint(i===1?'#afa28d':'#b9ad9c'));
  }
}
function ladder(c,a,b,p,q,steps,colour){
  c.detail(n=>{
    edge(n,a,b,.064,colour);edge(n,p,q,.064,colour);
    for(let k=0;k<=steps;k++)edge(n,mix(a,b,k/steps),mix(p,q,k/steps),.043,colour);
  });
}

// Two street edges belonging to these lots. Preserve the adjoining
// sections before the citywide driveway and gate cuts are computed.
const lysvaCorner=[587.9,1387.9],lysvaGarage=[594.9,1409.6],lysvaReturn=[599.23,1384.08];
const pobedaCorner=[903,1484.7],pobedaJoin=[930.93,1479.90];
export function cityCottagesPrepare(data){
  data.fences=data.fences.flatMap(record=>{
    const [kind,h,k,pts]=record;
    if(kind!==0)return [record];
    if(pts[0]===594.9&&pts[1]===1409.6&&pts[2]===587.9&&pts[3]===1387.9)
      return [[kind,h,k,[...lysvaReturn,...pts.slice(4)]]];
    if(pts.at(-4)===903&&pts.at(-3)===1484.7&&pts.at(-2)===961.8&&pts.at(-1)===1474.6)
      return [[kind,h,k,pts.slice(0,-2)],[kind,h,k,[...pobedaJoin,...pts.slice(-2)]]];
    return [record];
  });
  // Both Balashova panoramas put the bush by the right-hand window.
  const shrub=data.trees.find(([x,z,h])=>x===887.8&&z===1112.9&&h===2.5);
  if(shrub){shrub[0]=883.08;shrub[1]=1112.17;}
}
// One generated tree on the photographed gate apron of Beregovaya 2A.
export function cityCottagesKeepTree(x,z){return Math.hypot(x-968,z-679.3)>.58;}
function pickets(c,a,b,H,col,pitch=.154,width=.093){
  const f=between(a,b,0),L=f.length,n=Math.ceil(L/pitch);
  const floor=x=>diff(c,f,x);
  const steps=Math.ceil(L/2.47);
  for(let k=0;k<=steps;k++){
    const x=k*L/steps,y=floor(x);
    box(c.b,f,x-.044,x+.044,y-.16,y+H+.025,-.077,.014,tone(col,.79));
    if(k)for(const lift of [.26,H-.34]){
      const p=(k-1)*L/steps;
      edge(c.b,f.point(p,floor(p)+lift,-.032),f.point(x,y+lift,-.032),.054,tone(col,.74),.091);
    }
  }
  for(let k=0;k<n;k++){
    const x=(k+.5)*L/n,y=floor(x),l=x-width/2,r=x+width/2,h=y+H;
    const paint0=tone(col,[1,.89,1.086,.97,.937][k%5]);
    c.b.quad(f.point(l,y+.018,.015),f.point(r,y+.018,.015),f.point(r,h,.015),f.point(l,h-.054,.015),paint0);
  }
}
function sheets(c,a,b,H,col){
  const f=between(a,b,0),L=f.length,panels=Math.ceil(L/1.98),fill=paint(col);
  for(let k=0;k<panels;k++){
    const l=k*L/panels,r=(k+1)*L/panels;
    const h=Math.max(diff(c,f,l),diff(c,f,r))+H;
    run(c.b,f,l,r,Math.min(diff(c,f,l),diff(c,f,r))-.18,h,0,fill);
    box(c.b,f,l-.033,l+.033,h-H-.32,h+.04,-.075,.046,tone(fill,.63));
    c.detail(n=>{
      for(let x=l+.05;x<r-.04;x+=.146)run(n,f,x,x+.038,h-H-.24,h,.017,tone(fill,.77));
      box(n,f,l,r,h-.027,h,-.026,.037,tone(fill,1.23));
    });
  }
}
function littleGate(c,a,b,fill,frame,withBox=false){
  const f=between(a,b,Math.max(c.at(...a),c.at(...b))+.055),L=f.length,p=f.point;
  for(const x of [0,L])box(c.b,f,x-.041,x+.041,-.32,withBox?2.03:1.53,-.048,.048,frame);
  if(withBox)edge(c.b,p(0,2.03),p(L,2.03),.088,frame);
  const h=withBox?1.55:1.44;
  for(const y of [.066,h])edge(c.b,p(0,y),p(L,y),.058,frame);
  if(withBox){
    edge(c.b,p(.065,.066),p(.065,h),.04,frame);
    edge(c.b,p(L-.065,.066),p(L-.065,h),.04,frame);
    box(c.b,f,L+.046,L+.322,.864,1.244,-.059,.075,fill);
    box(c.b,f,L+.025,L+.34,1.244,1.283,-.066,.102,tone(fill,.78));
    if(c.signs)renderSign(c.signs,f,L+.184,1.097,.08,'3',.186,.226,fill,'#fcf5dc');
  }else{
    run(c.b,f,0,L,.087,.59,.013,fill);
    for(const x of [.14,L-.14])box(c.b,f,x-.082,x+.082,.52,h,-.018,.02,fill);
  }
  c.detail(n=>{
    const mid=withBox?.808:1.01;
    const ring=i=>p(L/2+.159*Math.cos(i*Math.PI/8),mid+.151*Math.sin(i*Math.PI/8),.044);
    for(let k=0;k<16;k++)edge(n,ring(k),ring(k+1),.018,frame);
    for(let k=0;k<8;k++)edge(n,ring(2*k),p([L,L,L/2,0,0,0,L/2,L][k],[mid,h,h,h,mid,withBox?.064:.576,withBox?.064:.576,withBox?.064:.576][k],.044),.02,frame);
    if(withBox)for(let x=.153;x<L-.12;x+=.092)edge(n,p(x,.074),p(x,h),.012,fill);
    edge(n,p(L-.113,.88,.098),p(L-.026,.88,.098),.032,trim);
  });
}

// Leningradskaya 5, July 2013. The upper opening is empty. Cut the arch
// into the brickwork and return the reveal to a recessed shadow plane.
function towerWindow(c,f,y,spring,rise,r,limit,closed,colour){
  const m=f.length/2,L=m-r,R=m+r,p=f.point;
  const archAt=(k,d)=>p(m-r*Math.cos(k*Math.PI/14),spring+rise*Math.sin(k*Math.PI/14),d);
  const fill=paint(colour),reveal=tone(fill,.54);
  for(const [l,a]of [[0,L],[R,f.length]])surface(c.brick,f,l,a,y,limit,0,colour);
  const d=closed?-.121:-.414;
  for(const x of [L,R])c.b.quad(p(x,y,0),p(x,y,d),p(x,spring,d),p(x,spring,0),reveal);
  c.b.quad(p(L,y,0),p(R,y,0),p(R,y,d),p(L,y,d),tone(fill,.76));
  const lining=closed?paint('#b7b6aa'):paint('#201c1a');
  for(let i=0;i<14;i++){
    const a=archAt(i,0),b=archAt(i+1,0),q=archAt(i,d),v=archAt(i+1,d);
    const x0=m-r*Math.cos(i*Math.PI/14),x1=m-r*Math.cos((i+1)*Math.PI/14);
    c.brick.quad(a,b,p(x1,limit),p(x0,limit),fill,
      [[x0/2.08,(a[1]-p(0,0)[1])/1.92],[x1/2.08,(b[1]-p(0,0)[1])/1.92],[x1/2.08,limit/1.92],[x0/2.08,limit/1.92]]);
    c.b.quad(a,b,v,q,reveal);
    c.b.face(p(m,spring,d),q,v,lining);
    edge(c.b,archAt(i,.017),archAt(i+1,.017),.06,tone(fill,1.12));
  }
  run(c.b,f,L,R,y,spring,d,lining);
  if(closed)c.detail(n=>{
    const colors=['#73655a','#a9a799','#828b91','#c4c1ad'];
    for(let j=0;j<4;j++){
      const h=y+(spring-y)*j/4;
      run(n,f,L,R,h+.005,h+(spring-y)/4-.008,d+.014,colors[j]);
    }
    box(n,f,L-.031,R+.031,y-.052,y+.013,-.072,.124,iron);
  });
}
function bay(s,col,green){
  const {c,Y,pt,P}=s;
  const shape=[[1.17,.055],[2.16,-1.46],[5.04,-1.46],[6.03,.055],[5.36,1.47],[1.84,1.47]];
  const ring=shape.map(v=>pt(...v)),walls=frames(ring,Y).map(photo);
  c.collision.insert([[...ring.slice(0,4)]]);
  for(let i=0;i<walls.length;i++){
    const f=walls[i];
    surface(c.stone,f,0,f.length,-.6,.42,0,'#baaa99');
    if(i<3){
      surface(c.brick,f,0,f.length,.42,1.55,0,col);
      towerWindow(c,f,1.55,2.48,.701,i===1?.745:.56,4.39,true,col);
      if(i===1)towerWindow(c,f,4.39,4.64,.735,.747,5.645,false,col);
      else surface(c.brick,f,0,f.length,4.39,5.645,0,col);
    }else surface(c.brick,f,0,f.length,.42,5.645,0,col);
  }
  c.detail(n=>{
    const f=walls[1],right=walls[2],u=f.length/2-.709,v=right.length/2;
    edge(n,f.point(u,1.614,.147),f.point(u-.496,-.026,.611),.094,'#85674e');
    n.face(right.point(v-.468,1.697,.128),right.point(v+.515,1.631,.134),
           right.point(v-.382,.932,.196),paint('#dedbd3'));
    edge(n,right.point(v-.418,1.545,.128),right.point(v-.382,.932,.191),.038,'#c1b7a7');
  });
  const v=shape.map(([x,d])=>P(3.6+(x-3.6)*1.102,d*1.138,5.645));
  const left=P(3.09,.048,7.22),right=P(4.11,.048,7.22);
  const peaks=[left,left,right,right,right,left];
  for(let i=0;i<v.length;i++){
    const j=(i+1)%v.length,a=v[i],b=v[j],p=peaks[i],q=peaks[j];
    if(p===q){
      c.b.face(a,b,p,paint(green));edge(c.b,a,b,.097,tone(green,.66));
      c.detail(n=>{
        for(let k=1;k<8;k++)edge(n,mix(a,b,k/8),p,.023,tone(green,.67));
        for(let k=1;k<6;k++)edge(n,mix(a,p,k/6),mix(b,p,k/6),.026,tone(green,.78));
      });
    }else roofFace(c,a,b,p,q,green,.26,true);
    edge(c.b,a,p,.08,tone(green,1.14));
  }
  edge(c.b,left,right,.117,green);
}
function lenRoof(s,width,depth,eave,col,green){
  const {c,P}=s,mid=depth/2,high=eave+2.06;
  const A=P(1.77,mid,high),B=P(width-1.77,mid,high);
  // Half hips over the two end windows. The break in the front eave
  // coincides with the little triangular light.
  const slope=(high-eave)/mid,y=d=>high-slope*Math.abs(d-mid);
  for(const x of [0,width]){
    const f=between(s.pt(x,x?0:depth),s.pt(x,x?depth:0),s.Y);
    const a=mid-2.52,b=mid+2.52,h=y(a),fill=paint(col);
    surface(c.brick,f,a,b,eave,h,0,col);
    for(const [u,v]of [[0,a],[depth,b]])c.brick.face(f.point(u,eave),f.point(v,h),f.point(v,eave),fill,[[u/2.08,eave/1.92],[v/2.08,h/1.92],[v/2.08,eave/1.92]]);
    const x0=x?width+.31:-.31,apex=x?B:A;
    const p=P(x0,a,h),q=P(x0,b,h);
    c.b.face(p,q,apex,paint(green));
    edge(c.b,p,q,.122,green);edge(c.b,p,apex,.104,green);edge(c.b,q,apex,.104,green);
  }
  const u=8.18,r=1.039;
  for(const front of [true,false]){
    const d=front?-.36:depth+.36,t=front?mid-2.52:mid+2.52;
    const a=P(-.31,d,y(d)),b=P(width+.31,d,y(d)),p=P(-.31,t,y(t)),q=P(width+.31,t,y(t));
    if(front){
      const da=P(u-r,d,y(d)),db=P(u+r,d,y(d)),fa=P(u-r,t,y(t)),fb=P(u+r,t,y(t));
      c.b.quad(a,da,fa,p,paint(green));c.b.quad(db,b,q,fb,paint(green));
      c.b.quad(P(u-r,.025,y(.025)),P(u+r,.025,y(.025)),fb,fa,paint(green));
      edge(c.b,a,P(u-r,d,y(d)),.11,green);edge(c.b,P(u+r,d,y(d)),b,.11,green);
    }else{
      c.b.quad(a,b,q,p,paint(green));edge(c.b,a,b,.11,green);
    }
    c.b.quad(p,q,B,A,paint(green));
    for(const [k,j] of [[a,p],[b,q]])edge(c.b,k,j,.135,tone(green,.72));
    c.detail(n=>{
      for(let x=0;x<width+.1;x+=.39){
        const start=front&&Math.abs(x-u)<r?.058:d;
        const near=P(x,start,y(start)+.021),far=P(x,t,y(t)+.021);
        edge(n,near,far,.022,tone(green,.69));edge(n,far,mix(A,B,x/width),.023,tone(green,.69));
      }
      for(let dep=.25;dep<mid;dep+=.37){
        const v=front?dep:depth-dep,offset=Math.max(0,(dep-mid+2.52)/2.52)*2.08;
        edge(n,P(-.31+offset,v,y(v)+.017),P(width+.31-offset,v,y(v)+.017),.028,tone(green,.77));
      }
    });
  }
  edge(c.b,A,B,.146,green);
  const high0=eave+1.914,f=s.side(0,width,0);
  endWall(c,f,u-r,u+r,eave-.04,high0,col,'brick');
  const apex=P(u,-.42,high0+.079),join=P(u,mid-.18,high0+.079);
  for(const x of [u-r-.146,u+r+.146]){
    const p=P(x,-.42,eave-.133);
    c.b.face(p,apex,join,paint(green));
    edge(c.b,p,apex,.126,green);edge(c.b,p,join,.082,tone(green,.73));
    c.detail(n=>{for(let i=1;i<7;i++)edge(n,mix(p,apex,i/7),mix(p,join,i/7),.027,tone(green,.73));});
  }
  edge(c.b,apex,join,.105,green);
  shaped(c,f,[[u-.557,eave+.024],[u+.557,eave+.024],[u,eave+1.106]],trim,'#8e9b9e',.062);
  edge(c.b,f.point(u,eave+.047,.076),f.point(u,eave+1.016,.076),.03,trim);
}
function leningrad(c,ring){
  const s=site(c,ring,2,8.5),{Y,W,P,pt,rect}=s;
  const col='#d67b5e',green='#197360',width=11.22,depth=14.8,eave=4.65;
  const walls=s.walls(rect(0,width,0,depth),eave,col,'brick',.43,'#c4b5a2');
  const [f,right,back,left]=walls;
  lenRoof(s,width,depth,eave,col,green);bay(s,col,green);
  for(const side of [right,left])light(c,side,side===left?6.569:7.41,4.427,1.166,1.037,2,0,'#79412d');
  light(c,left,3.58,1.561,1.46,1.452,2,1,'#ac806e');
  for(const x of [1.89,5.58,9.31])light(c,back,x,1.55,1.52,1.502,2,1,'#c1b6a8');
  box(c.brick,left,7.946,8.644,-.48,6.867,-.049,.57,'#b56d49');
  surface(c.brick,left,7.943,8.646,.14,6.86,.58,'#c28364');
  box(c.b,left,7.91,8.69,6.852,6.936,-.105,.64,'#ae7660');
  const x=9.952,sill=.697;
  door(c,f,x,sill,1.015,2.15,'#725c53');
  flight(c,f,x,.88,sill,4,.389,.234,'#958577');
  c.detail(n=>{
    for(const t of [x-.381,x+.381])edge(n,f.point(t,sill+.047,.13),f.point(t,.021,1.259),.066,'#9b968d');
    for(let i=0;i<6;i++){
      const u=.5+2*i;
      edge(n,P(u,-4.47,-.215),P(u,-4.47,1.118+.071*(i%3)),.056,'#864f33');
    }
    const g=walls[0];
    edge(n,g.point(11.16,4.19,.105),g.point(10.5,2.867,.116),.022,iron);
    edge(n,g.point(10.5,2.867,.116),g.point(10.541,sill,.117),.022,iron);
  });
  const garageRing=rect(width,W,1.122,depth),garage=s.walls(garageRing,3.357,col,'brick',.318,'#ae9b86')[0];
  flat(c,garageRing,Y,3.362,'#958d7e','#b27057',.093);
  const m=garage.length/2,l=m-1.297,r=m+1.297;
  const y=Math.max(...[l,m,r].map(x=>diff(c,garage,x,.132)))+.064;
  box(c.b,garage,l-.077,r+.077,y-.038,y+2.406,-.012,.052,'#3b312c');
  run(c.b,garage,l,r,y,y+2.305,.065,'#674f40');
  apron(c,garage,l-.072,r+.072,y,1.48);
  for(const t of [l+.423,r-.423])path(c,xz(garage.point(t,0,1.35)),xz(garage.point(t+.14,0,7.286)),.45,'#b3a48e');
  c.detail(n=>{
    for(let h=y+.178;h<y+2.31;h+=.21)run(n,garage,l,r,h-.022,h,.077,'#473930');
    box(n,garage,r-.28,r-.119,y+.128,y+.192,.08,.109,iron);
  });
  box(c.plaster,garage,.46,2.657,3.404,5.13,-3.16,-.837,'#aa644d');
  box(c.b,garage,.332,2.787,5.126,5.232,-3.279,-.77,'#493831');
}

// Beregovaya 2A. The 2013 and 2019 panoramas show the same low double
// gates, smaller entrance on the left return and a separate roof over them.
function beregovaya(c,ring){
  const s=site(c,ring,0,4.67),{W,pt,P,rect}=s;
  const roofCol='#28725f',eave=3.652,high=6.49,green='#509a66',verge='#8c4331';
  const d=4.562,end=13.4;
  const walls=s.walls(rect(0,W,d,end),eave,green,'plaster',.471,'#7b7360');
  const [front,right,back,left]=walls;
  gable(s,walls,0,W,d,end,eave,high-eave,green,roofCol,verge);
  const peak=W/2;
  for(const f of [right,left,back]){
    siding(c,f,0,f.length,.484,eave,green,.203);
    for(const x of [.088,f.length-.091])box(c.b,f,x-.072,x+.072,.439,eave,.019,.107,'#3b7651');
  }
  for(const [f,positions] of [[right,[3.982,6.61]],[left,[1.782,4.233,6.638]],[back,[2.72,6.19]]]){
    for(const x of positions){
      light(c,f,x,1.177,1.286,1.561,2,2,'#a5dfc4',0,true);
      c.detail(n=>{
        box(n,f,x-.77,x+.77,2.786,2.89,.026,.127,'#daf0dd');
        for(const p of [x-.707,x+.707])box(n,f,p-.051,p+.051,1.13,2.8,.033,.085,'#87c8a3');
      });
    }
  }
  c.detail(n=>{
    for(const sign of [-1,1]){
      for(let offset=-2.71;offset<2.828;offset+=.21){
        const inX=Math.max(0,-offset/.858),outX=(high-eave-offset)/(.858+(high-eave)/peak);
        if(outX<=inX)continue;
        const mark=x=>front.point(peak+sign*x,eave+offset+x*.858,.019);
        edge(n,mark(inX),mark(outX),.019,'#377a4e');
      }
    }
  });
  arch(c,front,peak,4.918,4.918,.569,.531,'#b5c3b6','#b4c5b5');
  const tin='#aba99c';
  const [shed]=lean(s,0,W,0,d,2.478,3.686,'#a46a48','plaster',tin,.169,.285);
  const mid=4.994,l=mid-1.551,r=mid+1.551;
  const floor=Math.max(...[l,mid,r].map(x=>diff(c,shed,x,.121)))+.058;
  apron(c,shed,l,r,floor,1.61);
  box(c.b,shed,l-.132,r+.119,floor-.017,2.371,-.026,.062,'#644834');
  for(const x of [l,mid]){
    run(c.b,shed,x+.024,x+1.516,floor+.015,2.253,.089,'#ac704b');
    c.detail(n=>{
      for(let t=-1.45;t<2.21;t+=.183){
        const U=Math.max(0,-t),V=Math.min(1.453,2.176-t);
        if(V<=U)continue;
        const p=a=>shed.point(x+.051+(x===l?a:1.453-a),floor+.029+t+a,.103);
        edge(n,p(U),p(V),.019,'#795239');
      }
    });
  }
  box(c.b,shed,l-.12,r+.12,2.258,2.375,.077,.231,'#6da8a8');
  for(const x of [l-.124,r+.124])box(c.b,shed,x-.063,x+.063,-.024,2.473,.032,.129,'#875239');
  c.detail(n=>{
    for(let x=l-.078;x<r+.09;x+=.123)n.face(shed.point(x,2.371,.24),shed.point(x+.057,2.273,.24),shed.point(x+.118,2.371,.24),trim);
    for(let x=.19;x<r-.14;x+=.154)if(x<l-.32)run(n,shed,x,x+.016,.19,2.321,.016,'#784d37');
    for(let h=.309;h<2.382;h+=.221)run(n,shed,r+.213,W-.09,h-.021,h,.017,'#845335');
    for(const a of [r+.388,W-.355])box(n,shed,a-.079,a+.079,-.165,.441,.146,.459,'#725038');
    box(n,shed,r+.258,W-.205,.427,.512,.055,.586,'#b58c61');
  });
  if(c.signs)renderSign(c.signs,shed,W-.95,1.778,.052,'2А',.35,.177,'#a87051','#4b3528','street');
  const eave2=2.461,peak2=3.648;
  endWall(c,shed,mid-1.506,mid+1.506,eave2-.012,peak2,'#638558');
  arch(c,shed,mid,2.504,2.504,.847,.741,'#324947','#8cc5cf',true);
  const a=P(mid,-.328,peak2+.049),b=P(mid,d-.108,peak2+.049);
  for(const x of [mid-1.685,mid+1.685]){
    const p=P(x,-.328,2.421);
    c.b.face(a,b,p,paint('#928c81'));
    edge(c.b,p,a,.126,verge);edge(c.b,p,b,.093,tin);
    c.detail(n=>{
      for(let i=1;i<17;i++)edge(n,mix(a,b,i/17),mix(p,b,i/17),.032,'#776f66');
    });
  }
  edge(c.b,a,b,.107,tin);
  // Shallow wood store and a narrow door set perpendicular to the gate.
  const store=rect(-.236,l-.183,-1.98,.016);
  const storeWalls=lean(s,-.236,l-.183,-1.98,.016,1.966,2.318,'#836c59','plaster','#aaa89a',.138,.124);
  c.collision.insert([store]);
  siding(c,storeWalls[0],0,storeWalls[0].length,.157,1.956,'#725b4a',.22);
  const side=storeWalls[1];
  door(c,side,.968,.164,1.507,1.713,'#756e5d');
  run(c.b,side,.947,.978,.176,1.861,.138,iron);
  apron(c,side,.12,1.804,.163,.582);
  // Split logs under the small lean-to beside the return wall.
  const rack=rect(-1.467,-.232,-1.766,.47);
  const stack=s.side(-1.467,-.232,-1.766);
  c.collision.insert([rack]);
  box(c.b,stack,0,stack.length,-.161,1.364,-2.236,0,'#654630');
  roofFace(c,P(-1.593,-1.931,1.536),P(-.231,-1.931,1.536),P(-1.593,.493,1.932),P(-.231,.493,1.932),'#7d5846',.267);
  for(const x of [0,stack.length])box(c.b,stack,x-.045,x+.045,-.092,1.926,-2.256,-2.19,'#784333');
  c.detail(n=>{
    for(const x of [0,stack.length])box(n,stack,x-.045,x+.045,-.092,1.624,-.035,.044,'#784333');
    for(let i=0;i<9;i++)for(let j=0;j<7;j++){
      const x=.104+.16*j+(i%2)*.067,y=.141+i*.143;
      const col=['#916545','#b08757','#896143','#775239'][(i*7+j+i*j)%4];
      const p=k=>stack.point(x+.077*Math.cos(k*Math.PI/3),y+.066*Math.sin(k*Math.PI/3),.037);
      for(let k=0;k<6;k++)n.face(stack.point(x,y,.037),p(k),p(k+1),paint(col));
    }
  });
  const lx=peak+1.496;
  ladder(c,P(lx,d-.169,3.715),P(lx,d-.169,5.511),P(lx+.485,d-.169,3.715),P(lx+.485,d-.169,5.511),6,'#bba885');
  ladder(c,P(peak+.085,d+.231,6.568),P(peak+3.421,d+.231,4.509),P(peak+.085,d+.687,6.568),P(peak+3.421,d+.687,4.509),9,'#7e7667');
  edge(c.b,P(peak+.908,9.16,5.415),P(peak+.908,9.16,6.951),.235,'#c3c9c3');
  edge(c.b,P(peak+.908,9.16,6.933),P(peak+.908,9.16,7.039),.433,metal);
  c.detail(n=>{
    const mast=P(peak,d+.557,7.195);
    edge(n,P(peak,d+.557,6.489),mast,.038,metal);
    edge(n,P(peak,d-.154,7.18),P(peak,d+1.418,7.18),.029,metal);
    for(const v of [.03,.501,1.16])edge(n,P(peak-.463,d+v,7.195),P(peak+.463,d+v,7.195),.018,metal);
    const pipe='#aba483',l=-1.627,r=9.218,v=-3.46;
    for(const x of [l,r])edge(n,P(x,v,-.248),P(x,v,4.913),.088,'#b2b3a4');
    edge(n,P(l,v,4.918),P(r,v,4.918),.08,pipe);
    edge(n,P(l,v,4.918),P(l,v,2.432),.059,pipe);
    edge(n,P(l,v,2.432),P(l,6.144,2.432),.06,pipe);
    edge(n,P(l,6.144,2.432),P(0,6.144,2.432),.061,pipe);
    edge(n,P(r,v,4.918),P(r,v,3.487),.063,pipe);
    edge(n,P(r,v,3.487),P(r,d-.225,3.487),.058,pipe);
  });
  for(const x of [mid-.921,mid+.837])path(c,pt(x,-1.532),pt(x-.128,-8.276),.563,'#b8a991');
}

// Lysvenskaya 5. The white palisade of 2013 was replaced by a reddish
// picket fence by August 2025. The slope is retained along both streets.
function lysva(c,ring){
  const s=site(c,ring,5,9.288),{W,P,pt,rect}=s;
  const finish='#d3bc9f',roofCol='#56403a',eave=3.548,rise=3.378,depth=9.552;
  const faces=s.walls(rect(0,W,0,depth),eave,finish,'plaster',.286,'#a49780');
  const [front,right,back,left]=faces;
  gable(s,faces,0,W,0,depth,eave,rise,finish,roofCol,'#453936',true);
  for(const f of faces){
    siding(c,f,0,f.length,.278,eave,finish);
    for(const x of [.046,f.length-.046])box(c.b,f,x-.046,x+.046,.226,eave,.012,.077,'#e3d4bf');
  }
  const mid=W/2;
  for(const x of [mid-2.807,mid,mid+2.807])barred(c,front,x,1.094,1.594,1.924,1);
  for(const dir of [-1,1]){
    const p=mid+dir*.419;
    shaped(c,front,[[p,3.957],[p+dir*2.014,3.957],[p,6.027]],snow,dir<0?'#56696c':'#8a9897',.111,.085);
  }
  dish(c,front,W-.471,2.991,.337);
  for(const f of [right,left]){
    for(const x of [2.221,6.417])barred(c,f,x,1.094,1.399,1.89,3);
    const h=x=>eave+rise*(1-Math.abs(x-mid)/mid);
    const x=f===right?W+.388:-.388;
    edge(c.b,P(x,-.324,h(x)),P(x,depth+.329,h(x)),.118,'#bcbab1');
    c.detail(n=>{
      for(const t of [.124,f.length-.137]){
        const a=f.point(t,eave-.264,.319),b=f.point(t,eave-.521,.134),u=f.point(t,.467,.134);
        edge(n,a,b,.095,roofCol);edge(n,b,u,.095,roofCol);edge(n,u,f.point(t,.297,.321),.098,roofCol);
      }
    });
  }
  const wing=lean(s,.035,W,depth,14.349,2.545,3.175,'#b4a189','plaster','#a7a397',.309);
  const rear=lean(s,4.12,W,14.349,17.93,2.322,2.631,'#aaa08d','plaster','#99978a',.236);
  const f=wing[1],u=1.647,sill=.521;
  door(c,f,u,sill,.931,1.919,'#7c5d46');
  flight(c,f,u,1.351,sill,4,.845,.265,'#aba294','#765945');
  box(c.b,f,u-.83,u+.83,2.532,2.622,.016,1.17,'#796258');
  light(c,wing[3],2.756,1.071,1.268,1.113,2,5,trim);
  light(c,rear[1],1.917,1.081,1.159,1.017,2,3,trim);
  light(c,rear[2],3.629,1.048,1.375,1.025,2,4,trim);
  light(c,back,mid,4.338,1.18,1.076,2,4,trim);
  edge(c.b,P(2.427,7.864,4.812),P(2.427,7.864,6.395),.21,metal);
  const fence='#a75431',H=1.554;
  const gateA=mix(lysvaCorner,lysvaGarage,.813),gateB=mix(lysvaCorner,lysvaGarage,.881);
  pickets(c,lysvaCorner,gateA,H,fence,.156,.103);
  pickets(c,lysvaReturn,lysvaCorner,H,fence,.156,.103);
  pickets(c,gateB,lysvaGarage,H,fence,.156,.103);
  const gate=between(gateA,gateB,0),p=gate.point;
  const g=Math.max(c.at(...gateA),c.at(...gateB)),w=gate.length;
  for(const x of [0,w])box(c.b,gate,x-.049,x+.049,g-.341,g+1.621,-.049,.052,iron);
  for(const h of [.201,1.456])edge(c.b,p(0,g+h),p(w,g+h),.059,iron);
  for(let k=0;k<10;k++)run(c.b,gate,k*w/10+.012,(k+1)*w/10-.017,g+.243,g+1.412,.029,fence);
  box(c.b,gate,.012,w-.013,g+.047,g+.201,-.03,.026,iron);
  c.detail(n=>{
    const a=i=>p(w*i/12,g+1.478+.214*Math.sin(i*Math.PI/12),.054);
    for(let i=0;i<12;i++)edge(n,a(i),a(i+1),.03,iron);
    for(let i=1;i<12;i++)edge(n,p(i*w/12,g+1.461,.045),a(i),.019,iron);
    box(n,gate,-.44,-.089,g+.78,g+1.212,.057,.143,'#744431');
    box(n,gate,-.464,-.059,g+1.209,g+1.254,.023,.181,'#895a45');
  });
  const center=mix(gateA,gateB,.5),turn=pt(13.018,depth+u);
  path(c,pt(15.127,-14.735),center,.93);
  path(c,center,pt(13.018,-.73),.82);path(c,pt(13.018,-.73),turn,.862);path(c,turn,pt(W+1.079,depth+u),.827);
}

// Balashova 3. Narrow trapezoids under the long burgundy slope. The
// service strip follows the west recess exactly, beneath the full eave.
function balashova(c,ring){
  const s=site(c,ring,0,5.21),{W,P,pt,Y}=s;
  const sidingColor='#d5c7ad',roofCol='#803c40',eave=3.661,high=7.507,l=2.15,peak=(l+W)/2;
  const fs=frames(ring,Y).map(photo);
  const f=fs[0],back=fs[2];
  const slope=(high-eave)/(W-peak);
  const yAt=x=>high-slope*Math.abs(x-peak);
  // Under the low left-hand slope a separate red porch wall replaces
  // the ivory strip above the plinth.
  for(const a of fs){
    surface(c.stone,a,0,a.length,-.46,.732,0,'#86433b');
    if(a===f||a===back){
      const x=a===f?l:a.length-l;
      const fill=a===f?'#814138':sidingColor;
      surface(c.plaster,a,a===f?x:0,a===f?W:x,.732,eave,0,sidingColor);
      surface(c.plaster,a,a===f?0:x,a===f?x:a.length,.732,yAt(0),0,fill);
      c.b.face(a.point(a===f?0:a.length,yAt(0)),a.point(x,yAt(0)),a.point(x,eave),paint(fill));
    }else surface(c.plaster,a,0,a.length,.732,a===fs[1]?yAt(0):eave,0,sidingColor);
  }
  endWall(c,f,l,W,eave-.007,high,sidingColor,'plaster',true);
  for(const a of [f,back,fs[3],fs[5]]){
    siding(c,a,a===f?l:0,a===back?a.length-l:a.length,.748,eave,sidingColor);
    box(c.b,a,.01,a.length,.64,.743,.023,.123,'#8a4841');
  }
  const frontDepth=-.331,backDepth=13.993;
  const A=P(peak,frontDepth,high),B=P(peak,backDepth,high);
  for(const x of [-.266,W+.26]){
    const a=P(x,frontDepth,yAt(x)),b=P(x,backDepth,yAt(x));
    roofFace(c,a,b,A,B,roofCol,.342);
    edge(c.b,a,A,.108,'#743333',.169);edge(c.b,b,B,.108,'#743333',.169);
    edge(c.b,a,b,.117,'#63332d',.147);
  }
  edge(c.b,A,B,.155,roofCol);
  const g=s.side(W,0,13.65);
  endWall(c,g,0,W-l,eave-.02,high,sidingColor,'plaster',true);
  // The recessed west wall leaves a covered return between the rear
  // corner and the full-width street wing.
  for(const d of [6.065,9.687,13.611])edge(c.b,P(W-.132,d,-.16),P(W-.132,d,eave+.088),.123,'#884c3d');
  edge(c.b,P(W-.132,5.81,eave-.031),P(W-.132,13.7,eave-.031),.147,'#80453c');
  {
    const f0=fs[1];
    // The low side wall and the porch roof share the same line.
    const h=yAt(0);
    run(c.b,f0,0,f0.length,.729,h,.02,'#854941');
    for(const x of [2.845,7.172,11.352])light(c,f0,x,1.026,1.066,.726,2,1,'#daa994',.026);
  }
  for(const x of [l,W-.046])box(c.b,f,x-.054,x+.054,.714,eave+.048,.026,.086,trim);
  for(const x of [peak-2.218,peak+2.218])light(c,f,x,1.463,1.794,1.49,3,x<peak?0:4,snow);
  for(const a of [-2.96,-.935,.935,2.96]){
    const u=peak+a,w=.697,x0=u-w/2,x1=u+w/2,base=3.835;
    const y0=yAt(x0)-.299,y1=yAt(x1)-.299;
    const fill=Math.abs(a)>2?'#677a83':'#5b6b76';
    shaped(c,f,[[x0,base],[x1,base],[x1,y1],[x0,y0]],trim,fill,.075,.078);
    const transom=Math.min(y0,y1)-.024;
    run(c.b,f,x0,x1,transom-.027,transom+.027,.121,trim);
    if(Math.abs(a)<2)run(c.b,f,x0,x1,(base+transom)/2-.025,(base+transom)/2+.025,.12,trim);
  }
  dish(c,f,peak+1.656,5.714,.24);
  for(const x of [2.199,5.79])light(c,back,x,1.507,1.544,1.354,2,4,trim);
  for(const x of [1.855,5.92])light(c,fs[3],x,1.488,1.56,1.376,2,0,trim);
  light(c,g,W-peak,4.162,1.707,1.473,2,0,trim);
  const u=1.407,sill=.528;
  door(c,f,u,sill,.991,1.973,'#713a32');
  flight(c,f,u,1.447,sill,4,1.626,.274,'#8e7563','#8a403b');
  box(c.b,f,u+.42,u+.567,2.807,2.937,.038,.163,'#cbc2a8');
  const left=[892.7,1111.7],right=[880.5,1110.4];
  const gateA=mix(left,right,.021),gateB=mix(left,right,.134);
  littleGate(c,gateA,gateB,'#983936','#893534',true);
  path(c,pt(1.207,-6.897),mix(gateA,gateB,.5),.911);
  path(c,mix(gateA,gateB,.5),pt(u,-2.54),.942);
  const breakAt=mix(left,right,.805);
  pickets(c,gateB,breakAt,1.348,'#89413b',.161,.078);
  const garageGate=between(breakAt,right,0),L=garageGate.length;
  const y=Math.max(c.at(...breakAt),c.at(...right))+.02;
  box(c.b,garageGate,0,L,y-.059,y+1.948,-.053,.04,'#a55e57');
  box(c.b,garageGate,L/2-.041,L/2+.041,y,y+1.962,.036,.086,'#833b32');
  c.detail(n=>{
    for(let t=.095;t<L-.07;t+=.15)run(n,garageGate,t,t+.028,y,y+1.925,.052,'#82473f');
    for(const h of [.129,.914,1.851])box(n,garageGate,0,L,y+h,y+h+.07,.049,.079,'#aa6c63');
    for(const x of [l+.08,W-.195])for(let h=.143;h<.734;h+=.106)run(n,f,x-.067,x+.067,h,h+.029,.087,'#884637');
  });
}

// Pobedy. Recessed door, angled concrete stairs and a lower red-brick
// vestibule stand in front of the taller blockwork gable.
function stairFan(c,f,u,top){
  const n=8,landing=.828,tread=.294;
  const low=diff(c,f,u,landing+(n-1)*tread);
  const drop=(top-low)/n;
  const width=.657;
  // Successive strips of the fans expose one more tread to either side.
  for(let i=0;i<n;i++){
    const l=u-width-.166*i,r=u+width+.317*i,d=landing+i*tread,h=top-drop*i;
    const cut=.154+.079*i;
    const points=[[l,.038],[r,.038],[r,d-cut],[r-cut,d],[l+cut*.39,d],[l,d-cut*.39]];
    const cap=points.map(([x,v])=>f.point(x,h,v));
    c.polygon(c.b,[cap.map(xz)],cap[0][1],paint(i%2?'#b4a38e':'#b8a997'));
    for(let j=1;j<cap.length;j++){
      const k=(j+1)%cap.length;
      const back=v=>[v[0],v[1]-(i===n-1?.42:drop),v[2]];
      c.b.quad(cap[j],cap[k],back(cap[k]),back(cap[j]),paint('#928171'));
      edge(c.b,cap[j],cap[k],.042,'#c6b9a6');
    }
    // Walkable rectangular strips of the tread. Only the short corner
    // chamfers are outside this straight walking line.
    const register=(l,r)=>c.collision.flight(f.native,f.length-r,f.length-l,d,tread,h,drop,n-i);
    if(!i)register(l,r);
    else{
      register(l,l+.166);register(r-.317,r);
    }
  }
  c.detail(b=>{
    for(const i of [1,2,3,4,5]){
      const x=u+width+i*.317-.147,y=top-i*drop,d=.323;
      box(b,f,x-.112,x+.112,y,y+.169,d-.102,d+.109,i%2?'#82452e':'#644737');
      box(b,f,x-.13,x+.13,y+.149,y+.189,d-.115,d+.117,'#a16140');
      for(let k=0;k<5;k++){
        const tick=k*Math.PI*.4,q=x+.118*Math.cos(tick),v=d+.105*Math.sin(tick);
        edge(b,f.point(x,y+.172,d),f.point(q,y+.299,v),.062,'#4d7338');
        edge(b,f.point(q,y+.299,v),f.point(q+.017,y+.358,v),.058,i%2?'#c24435':'#f0d1ac');
      }
    }
  });
}
function pobeda(c,ring){
  const s=site(c,ring,5,8.5),{W,P,pt,rect}=s;
  const width=10.766,depth=13.645,eave=5.739,high=9.078,roofCol='#634340';
  const main=s.walls(rect(0,width,0,depth),3.928,'#d3cfbf','brick',.918,'#90806d');
  const [front,right,back,left]=main;
  // Upper masonry has larger joints than the white brick courses below it.
  for(const f of main){
    surface(c.brick,f,0,f.length,3.928,eave,0,'#c3b9a7',4.895,5.726);
    run(c.b,f,0,f.length,3.877,3.978,.012,'#865244');
    c.detail(n=>{
      for(let h=4.156;h<eave;h+=.255)run(n,f,0,f.length,h-.018,h,.013,'#948776');
    });
  }
  for(const f of [front,back]){
    endWall(c,f,0,width,eave-.004,high,'#c1b7a7');
    c.detail(n=>{
      for(let row=0;row<13;row++){
        const h=eave+row*.25,dx=(h-eave)/(high-eave)*width/2;
        run(n,f,dx,width-dx,h-.015,h+.015,.015,'#908478');
        for(let x=.63+(row%2)*.31;x<width;x+=.62)if(x>dx+.381&&x<width-dx-.381)
          run(n,f,x-.011,x+.012,h,h+.25,.014,'#928678');
      }
    });
  }
  roof(s,0,width,0,depth,eave,high-eave,roofCol,'#523927',.371,width/2,true);
  const win=3.553;
  barred(c,front,win,1.899,1.923,1.681,0);
  arch(c,front,win,4.898,6.187,1.063,.497,'#697d84','#563e29');
  for(const x of [win-.364,win+.364])box(c.b,front,x-.034,x+.034,4.927,6.185,.08,.112,'#383638');
  run(c.b,front,win-1.052,win+1.052,6.15,6.215,.129,'#383638');
  for(const x of [2.517,7.053]){
    light(c,back,x,1.942,1.416,1.602,2,4,trim);
    light(c,back,x,4.794,1.236,1.395,2,0,'#685542');
  }
  for(const x of [5.386,10.94])light(c,left,x,1.948,1.374,1.59,2,2,trim);
  light(c,right,11.406,1.917,1.458,1.455,2,4,trim);
  edge(c.b,P(width-1.5,6.27,6.417),P(width-1.5,6.27,7.712),.309,'#51423d');

  const l=6.098,r=11.786,d=-3.142,w=r-l,porchRing=rect(l,r,d,.037);
  const porch=s.walls(porchRing,4.376,'#bdb3a0','plaster',.929,'#8d816e')[0];
  c.collision.insert([porchRing]);
  surface(c.brick,porch,.165,w-.165,.929,3.842,.016,'#b36d50');
  box(c.b,porch,-.048,w+.045,3.839,4.386,.012,.073,'#8f7c63');
  const roofTop=6.296;
  endWall(c,porch,0,w,4.365,roofTop,'#342e28');
  roof(s,l,r,d,.22,4.386,roofTop-4.386,'#744a3d','#815c35',.301,w/2+l,true);
  for(const x of [.014,w])box(c.b,porch,x-.035,x+.046,.047,3.846,-.013,.083,'#9a8b72');
  for(const x of [w*.25,w*.50,w*.75]){
    const t=roofTop-Math.abs(w*.5-x)*(roofTop-4.386)/(w*.5);
    box(c.b,porch,x-.062,x+.062,4.381,t,.037,.125,'#97734b');
  }
  box(c.b,porch,-.093,w+.094,4.349,4.49,.038,.152,'#765538');
  c.detail(n=>{
    for(const y of [3.997,4.179,4.344])run(n,porch,.048,w-.031,y-.027,y,.086,'#6b5b48');
    for(const [x,y,u] of [[.243,3.791,.428],[1.465,3.796,.616],[4.671,3.793,.48],[4.286,1.134,.235],[2.159,2.78,.187],[.39,1.87,.173]]){
      run(n,porch,x,x+u,y-.092,y,.035,'#dbc8ab');
      run(n,porch,x+.042,x+u*.699,y-.145,y-.087,.036,'#c3ad96');
    }
  });
  const doorX=1.427,stepTop=1.458;
  door(c,porch,doorX,stepTop,1.082,2.186,'#52382d',true);
  light(c,porch,3.997,2.059,1.391,1.577,2,1,'#786549');
  stairFan(c,porch,doorX,stepTop);

  const wing=s.walls(rect(width,W,0,9.042),2.513,'#918475','stone',.506,'#736860');
  const face=wing[0],m=face.length;
  for(const [a,b]of [[1.143,4.272],[7.468,10.904]]){
    run(c.b,face,a,b,.502,2.521,.029,'#996644');
    siding(c,face,a,b,.533,2.472,'#976644',.194,.045);
    for(const x of [a,b])box(c.b,face,x-.072,x+.066,-.194,2.557,.032,.135,'#5b4534');
  }
  const rear=s.side(W,width,9.042);
  run(c.b,rear,.137,m-.122,.634,2.289,.022,'#8f664b');
  endWall(c,wing[1],0,9.042,2.481,4.173,'#9f927b','stone');
  const a=P(width,4.521,4.173),b=P(W+.23,4.521,4.173);
  for(const d0 of [-.278,9.326]){
    const v=P(width,d0,2.438),t=P(W+.232,d0,2.438);
    roofFace(c,v,t,a,b,'#79534b',.25);edge(c.b,b,t,.123,'#665144');
  }
  edge(c.b,a,b,.131,roofCol);

  // Unfinished concrete formwork at the west corner in July 2013.
  const form=rect(19.537,25.255,-9.16,-.45);
  for(const f of frames(form,s.Y)){
    const y0=Math.min(diff(c,f,0),diff(c,f,f.length))-.319;
    box(c.stone,f,0,f.length,y0,1.844,-.172,.084,'#aaa08f');
    c.detail(n=>{
      for(let h=y0+.19;h<1.81;h+=.244)run(n,f,0,f.length,h-.024,h,.098,'#806f5f');
      for(let x=.29;x<f.length;x+=1.64)box(n,f,x-.048,x+.048,y0,1.938,.089,.173,'#95826d');
    });
    c.collision.insert([[xz(f.point(0,0,-.176)),xz(f.point(f.length,0,-.176)),xz(f.point(f.length,0,.09)),xz(f.point(0,0,.09))]]);
  }
  const gateL=mix(pobedaJoin,pobedaCorner,.382),gateR=mix(pobedaJoin,pobedaCorner,.424),entry=mix(pobedaJoin,pobedaCorner,.598);
  sheets(c,pobedaJoin,gateL,1.659,'#583629');
  littleGate(c,gateL,gateR,'#a43026','#362e2b');
  sheets(c,entry,pobedaCorner,1.572,'#583629');
  path(c,mix(gateL,gateR,.5),pt(l+doorX,-6.01),.871,'#b8a48d');
  path(c,mix(gateL,gateR,.5),pt(8.284,-10.163),.775,'#b8a48d');
  for(const x of [10.823,12.714]){
    path(c,pt(x-.583,-10.522),pt(x,-6.931),.419,'#b0997d');
    path(c,pt(x,-6.931),pt(x+2.577,-1.03),.447,'#b0997d');
  }
}
const build={
  '401709778':leningrad,'412878359':beregovaya,'425749064':lysva,
  '416509462':balashova,'425798486':pobeda
};
export function cityCottagesModel(c,key,ring){build[key](c,ring);}
