import { renderSign } from './architecture.js';
import { resident,bicycle } from './peak_life_models.js';
import { beam,block,plane,paint,tone,sample,g,mix,xz,len,frames,wallFrame,walk,strip,seat,
  oldWood,dark,zinc,white,sides,metal } from './skalny_homes_forms.js';

const planks=['#947252','#8c7355','#97765a','#766044','#a48352','#8b684e','#ad9368','#986b51'];
const painted=['#517e77','#688088','#83594c','#a08552','#466765','#936044','#9b7143'];
const leaves=['#6a8838','#5a772f','#798749','#6e863c','#5e753b','#5c6d40'];
const blossoms=['#c05536','#e2b13f','#d28b45','#efe4bc'];
const ink=paint('#36362d');

// Узкий разрыв в ограде приходится на ось дорожки. Сами столбы и полотно
// держат постоянную высоту над грунтом и на косогорах улицы Кирова.
function barrier(c,a,b){
  const d=.044/len(a,b),x=(b[1]-a[1])*d,z=(a[0]-b[0])*d;
  c.collision.insert([[[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]]]);
}
export function fence(c,a,b,h,k,open=false,fill=null){
  const L=len(a,b);
  if(L<.08)return;
  barrier(c,a,b);
  const f=wallFrame(a,b,0),p=(u,y,d=0)=>g(c.at,xz(f.point(u,0,d)),y);
  const n=Math.max(1,Math.ceil(L/3.46)),color=fill||paint(sample(open?painted:planks,k)),frame=tone(color,.668);
  for(let j=0;j<n;j++){
    const x=L*j/n,t=L*(j+1)/n;
    const hi=h+(j%3-1)*.019;
    if(open){
      const m=Math.max(1,Math.round((t-x)/.199));
      for(const y of [.173,hi-.246]){
        c.b.quad(p(x,y,-.031),p(t,y,-.031),p(t,y+.078,-.031),p(x,y+.078,-.031),frame);
      }
      for(let i=0;i<m;i++){
        const l=x+(t-x)*(i+.132)/m,r=x+(t-x)*(i+.835)/m;
        const v=hi+Math.sin(i*2.186)*.012;
        c.b.quad(p(l,.069),p(r,.069),p(r,v),p(l,v),i%5?color:tone(color,.92));
        if(fill)c.b.face(p(l,v),p(r,v),p((l+r)*.5,v+.071),color);
      }
    }else{
      const u=x/2.643,v=t/2.643,vh=hi/3.714;
      c.boards.quad(p(x,.01),p(t,.01),p(t,hi),p(x,hi),j%3?color:tone(color,.909),
        [[0,u],[0,v],[vh,v],[vh,u]]);
      c.b.quad(p(x,hi,.042),p(t,hi,.042),p(t,hi,-.051),p(x,hi,-.051),frame);
    }
    c.b.quad(p(x-.051,-.069,.03),p(x+.051,-.069,.03),p(x+.051,h+.069,.03),p(x-.051,h+.069,.03),frame);
    c.b.quad(p(x,-.069,-.052),p(x,-.069,.052),p(x,h+.069,.052),p(x,h+.069,-.052),frame);
  }
}
export function gate(c,a,b,h,k,special=false){
  const f=wallFrame(a,b,c.at(...a)),p=f.point,post=special?.104:.062;
  const finish=special?white:paint(sample(planks,k+3));
  for(const [i,q]of [a,b].entries()){
    const x=i?f.length:0,y=c.at(...q)-c.at(...a);
    block(c.b,f,x-post,x+post,y-.232,y+h+.144,-post,post,finish);
    if(special)block(c.b,f,x-post-.051,x+post+.051,y+h+.112,y+h+.183,-post-.051,post+.051,dark);
  }
  const col=paint(sample(painted,k));
  const gable=wallFrame(a,xz(p(.078,0,-1.14)),c.at(...a));
  for(let i=0;i<7;i++)plane(c.b,gable,.165*i,.165*i+.125,.142,h-.006,.055,col);
  for(const y of [.196,h-.221])plane(c.b,gable,.016,1.127,y,y+.094,.011,oldWood);
  beam(c.b,gable.point(.063,.209,.009),gable.point(1.088,h-.176,.009),.069,.072,oldWood);
  if(!special&&k%3!==1){
    const t=h+.041;
    block(c.b,f,-.288,.094,t-.348,t,.074,.182,paint(k%2?'#32718b':'#4a654c'));
    plane(c.b,f,-.227,.029,t-.094,t-.056,.194,ink);
    block(c.b,f,-.316,.115,t-.011,t+.017,.052,.211,zinc);
  }
}

// Смородина, грядки с зеленью и высокий палисад перед фасадом.
export function bush(c,p,r,k,flowers=false){
  const [x,y,z]=g(c.at,p);
  const h=r*(.82+(k%5)*.079),top=[x,y+h,z],low=[x,y-.087,z];
  const rim=i=>{
    const a=i*1.0471975512+k;
    return [x+Math.cos(a)*r*.648,y+h*(.48+.079*Math.sin(4*a)),z+Math.sin(a)*r*.648];
  };
  for(let j=0;j<6;j++){
    const a=rim(j),b=rim(j+1);
    c.b.face(low,b,a,paint(sample(leaves,k%3+3)));
    c.b.face(top,a,b,paint(sample(leaves,k+j)));
    if(flowers&&j%2===0){
      const [u,v,w]=mix(a,top,.57);
      c.b.face([u-.074,v,w],[u+.065,v+.038,w+.038],[u,v+.104,w-.047],paint(sample(blossoms,k+j)));
    }
  }
}
function vegetables(c,point,l,r,t,b,k){
  if(r-l<1.7||b-t<1.14)return;
  const n=Math.min(8,Math.floor((r-l)/1.4)),step=(r-l)/n;
  const m=Math.min(7,Math.floor((b-t)/.667));
  for(let i=0;i<n;i++){
    const a=l+step*(i+.5);
    strip(c,point(a,t),point(a,b),Math.min(1.162,step*.901),i%3===1?'#705138':'#795839',.062,1.53);
    if((i+k)%4===1)continue;
    for(const s of sides){
      const u=a+s*.244;
      const col=paint(sample(leaves,i+k));
      const X=(d,v,y)=>g(c.at,point(u+d,v),y);
      for(let j=0;j<m;j++){
        const x=t+(b-t)*j/m,v=t+(b-t)*(j+1)/m;
        const h=.187+.079*Math.sin((i+j)*.793);
        c.b.quad(X(-.173,x,.075),X(-.173,v,.075),X(.053,v,h+.084),X(.053,x,h),col);
        if((i+j+k)%4===0)c.b.face(X(.195,x,.091),X(.112,v,.091),X(-.156,v-.346,h+.124),col);
      }
    }
  }
}
function washing(c,a,b,k){
  const p=g(c.at,a,1.822),q=g(c.at,b,1.89);
  beam(c.b,g(c.at,a,-.178),p,.091,.091,oldWood);
  beam(c.b,g(c.at,b,-.178),q,.091,.091,oldWood);
  const rope=(v,y=0)=>{const r=mix(p,q,v);r[1]-=.45*v*(1-v)+y;return r};
  for(let i=0;i<5;i++)beam(c.b,rope(i/5),rope((i+1)/5),.014,.013,dark);
  for(let i=0;i<4;i++){
    const l=.077+.221*i,r=l+.168,h=.511+.118*((i+k)%4);
    const col=paint(sample(['#d7d4c5','#e9e0cc','#9cbbc1','#bb765e','#cebfa1'],k+i));
    c.b.quad(rope(l),rope(r),rope(r,h+.045),rope(l,h),col);
    for(const t of [l+.013,r-.013])beam(c.b,rope(t,-.018),rope(t,.058),.021,.029,oldWood);
  }
}
function gallery(c,f,h,k){
  const [,,L,D]=h.plan;
  const p=(t,d)=>xz(f.point(t+L/2,0,-d));
  const [front,back]=h.court;
  if(h.kind==='pair'||h.kind==='brick'||h.kind==='barrack'){
    const mid=h.doors.length>1?0:-L*.293;
    const x=L/2+mid;
    seat(c,f,x,1.545,k);
    strip(c,p(mid-1.501,-1.61),p(mid+1.501,-1.61),1.64,'#b4a17f',.067);
    if(k%3!==0)bicycle(c.b,g(c.at,p(mid+1.824,-1.471),.073),h.plan[4]+118,k);
    if(k%4===2)resident(c.b,g(c.at,p(mid-.467,-2.412),.076),h.plan[4]+17,'woman',k);
    if(front>4.3){
      const planting=h.doors.length>1?L*.5-2.63:L*.297;
      for(let i=0;i<4;i++)bush(c,p(planting-.827+i*.6,-2.87),.796,k+i,true);
      strip(c,p(planting-1.567,-2.87),p(planting+1.567,-2.87),1.161,'#8d6844',.054);
    }
    if(back>4.5){
      washing(c,p(-L*.5+1.57,D+2.642),p(-L*.5+7.381,D+2.642),k);
      if(back>7.1)vegetables(c,p,-L*.5+1,L*.5-(h.store?10.715:3),D+3.94,D+back-.5,k+1);
    }
  }else if(back>2.41)vegetables(c,p,-L*.45,L*.45,D+.764,D+back-.18,k);
}

export function yard(c,h,k){
  const [f]=frames(h.corners,0),[,,L,D]=h.plan;
  if(h.kind==='brick'){
    const q=(u,d)=>xz(f.point(L/2+u,0,d));
    if(!h.court){
      strip(c,q(-2.8,1.84),q(2.8,1.84),1.785,'#b19c77',.076);
      seat(c,f,L/2,1.817,2);
      bicycle(c.b,g(c.at,q(2.11,2.02),.081),h.plan[4]+81,6);
      resident(c.b,g(c.at,q(-.08,1.81),.012),h.plan[4],'read',7);
    }
    for(const v of [-1,1]){
      const a=q(v*3.158,1.062),b=q(v*3.158,5.782);
      const d=q(v*.681,5.782);
      fence(c,a,b,.681,k,true);
      fence(c,b,d,.681,k,true);
      strip(c,q(v*2.244,3.053),q(v*2.244,5.221),1.175,'#876547',.061);
      for(let i=0;i<4;i++)bush(c,q(v*2.296,3.13+i*.608),.794+.112*(i%3),k+i,true);
    }
    if(!h.court)return;
  }
  if(!h.yard){gallery(c,f,h,k);return;}
  const p=(t,d)=>xz(f.point(t+L/2,0,-d));
  const [left,right,front,rear,gaps]=h.yard;
  const H=.913+(k%6)*.052;
  let a=left;
  const t=-front;
  for(const u of gaps){
    fence(c,p(a,t),p(u-.918,t),H,k,true);
    gate(c,p(u-.918,t),p(u+.918,t),H,k);
    a=u+.918;
  }
  fence(c,p(a,t),p(right,t),H,k,true);
  for(const x of [left,right])fence(c,p(x,t),p(x,rear),1.245,k>>>2);
  if(rear>D)fence(c,p(right,rear),p(left,rear),1.316,k>>>2);

  if(front>3.514){
    const middle=gaps.length===2?0:gaps[0]<0?L*.284:-L*.284;
    const dist=front*.61;
    const y=1.785;
    strip(c,p(middle-y,-dist),p(middle+y,-dist),1.116,'#836045',.058);
    for(let i=0;i<5;i++)bush(c,p(middle-1.224+i*.61,-dist),.658+(i%3)*.084,k+i,k%3!==1);
    if(k%8===0&&front>4.2)seat(c,f,L/2+middle,1.413,k);
  }
  if(rear>D+3.2){
    const l=left+(h.store===1?6.34:.821),r=right-(h.store===-1?6.34:.821);
    vegetables(c,p,l,r,D+(rear>D+5.71?2.973:1.298),rear-.605,k);
    if(rear>D+7.314&&k%4===1){
      const m=(l+r)*.5;
      washing(c,p(m-2.88,D+1.541),p(m+2.88,D+1.541),k);
    }
    if(h.store){
      const x=h.store>0?left+3.23:right-3.23;
      walk(c,[p(x,D+1.04),p(x,rear-5.12),p(x,rear-4.571)],1.07,'#a39170',.077);
    }
  }
}

function cable(c,p,q){
  const point=t=>{const pt=mix(p,q,t);pt[1]-=2.7*t*(1-t);return pt};
  for(let j=0;j<6;j++)beam(c.b,point(j/6),point((j+1)/6),.023,.022,ink);
}
function posts(cell,tag,points){
  let previous;
  const name={sov:'СОВЕТСКАЯ',sadw:'САДОВАЯ',vize:'ВИЖАЙСКАЯ'}[tag];
  for(let i=0;i<points.length;i++){
    const a=points[i],c=cell(...a),b=i===0?a:points[i-1],d=points[i+1]||a;
    const axis=wallFrame(b,d,0),s=tag==='vize'||tag==='east'||tag==='sovturn'?-1:1;
    const y=c.at(...a),h=7.175+.161*(i%3);
    const p=(u,t,w=0)=>[a[0]+axis.nx*u*s-axis.nz*w,y+t,a[1]+axis.nz*u*s+axis.nx*w];
    beam(c.b,p(0,-.347),p(0,h),.188,.182,oldWood);
    beam(c.b,p(0,-.16,.116),p(0,1.216,.116),.183,.112,metal);
    beam(c.b,p(-.814,h-.222),p(.811,h-.222),.093,.094,oldWood);
    const next=[];
    for(const u of [-.676,.672]){
      const v=p(u,h+.051);
      beam(c.b,p(u,h-.213),v,.059,.061,metal);
      beam(c.b,p(u,h-.066),v,.103,.109,white);
      if(previous)cable(c,previous[next.length],v);
      next.push(v);
    }
    previous=next;
    if(i%2===0){
      beam(c.b,p(0,5.546),p(1.42,5.734),.063,.059,metal);
      beam(c.b,p(0,4.964),p(1.023,5.684),.052,.045,metal);
      beam(c.b,p(1.421,5.714),p(1.421,5.553),.147,.144,metal);
      beam(c.b,p(1.423,5.571),p(1.423,5.504),.44,.431,zinc);
      beam(c.b,p(1.423,5.506),p(1.423,5.411),.103,.108,white);
    }
    if(name&&i===1){
      const f=wallFrame(xz(p(.138,0,-.832*s)),xz(p(.138,0,.832*s)),y);
      block(c.b,f,0,1.664,2.36,2.681,-.091,.022,paint('#375069'));
      if(typeof document!=='undefined')renderSign(c.group,f,.832,2.519,.031,name,1.61,.292,'#2b4960','#f1e4c6','street');
    }
  }
}

// Общая поперечная кромка на повороте. Обочины, колеи и середина
// полотна меняют направление в одной точке, без клиньев газона между ними.
export function ribbon(c,points,w,color,h=.082,step=1.17,offset=0){
  if(points.length===2&&!offset){strip(c,points[0],points[1],w,color,h,step);return;}
  const faces=points.slice(1).map((p,i)=>wallFrame(points[i],p,0));
  const edges=points.map(([x,z],i)=>{
    const l=faces[i-1]||faces[0],r=faces[i]||faces.at(-1);
    const k=1/Math.max(.795,1+l.nx*r.nx+l.nz*r.nz);
    const dx=k*(l.nx+r.nx),dz=k*(l.nz+r.nz);
    return d=>[x+d*dx,z+d*dz];
  });
  const fill=paint(color),m=Math.max(1,Math.ceil(w/(1.27*step)));
  for(let i=1;i<points.length;i++){
    const n=Math.max(1,Math.ceil(faces[i-1].length/step));
    for(let j=0;j<m;j++){
      const d=w*(j/m-.5)+offset,e=d+w/m;
      const a=edges[i-1](d),b=edges[i](d),l=edges[i-1](e),r=edges[i](e);
      let p=g(c.at,a,h),q=g(c.at,l,h);
      for(let k=1;k<=n;k++){
        const u=g(c.at,mix(a,b,k/n),h),v=g(c.at,mix(l,r,k/n),h);
        c.b.quad(p,u,v,q,fill);
        p=u;q=v;
      }
    }
  }
}

export function street(cell,roads,wires){
  for(const [,w,kind,pts]of roads){
    const c=cell(...pts[0]),lane=kind!=='path';
    ribbon(c,pts,w+.52,lane?'#8d8064':'#978965',.053,1.26);
    ribbon(c,pts,w,lane?'#a99576':'#ac9e80',.081,1.17);
    if(lane)for(const s of sides)ribbon(c,pts,.358,'#baa785',.099,1.02,s*.784);
  }
  for(const [k,path]of wires)posts(cell,k,path);
  for(const [x,z,heading,role,k]of [
    [8809.71,-8683.74,257,'rider',2],[9791.41,-8299.16,164,'miner',11],
    [8813.03,-7087.34,133,'shopper',10],[9016.32,-7084.53,322,'man',12],
    [9319.71,-7385.46,73,'schoolgirl',6],[9321.16,-7386.28,72,'schoolboy',8],
  ]){
    const c=cell(x,z);
    resident(c.b,g(c.at,[x,z],.097),heading,role,k);
  }
}

// В садах на солнечной стороне ниже кусты, у дорог встречаются высокие тополя.
// Простые кроны оставляют достаточно просвета над оградами и под проводами.
export function orchard(cell,plants){
  for(const [k,[x,z,h,kind]]of plants.entries()){
    const c=cell(x,z),b=c.b,y=c.at(x,z),birch=kind===1;
    if(kind===3){bush(c,[x,z],h*.688,k);continue;}
    const tall=kind===2,offset=.144*Math.sin(k*1.44);
    const r=h*(tall?.14:birch?.242:.313);
    const wood=birch?paint('#dfdaca'):paint('#71573e');
    beam(b,[x,y-.232,z],[x+offset,y+h*.576,z-.138],.143,.164,wood);
    const col=paint(sample(tall?['#426535','#4b6e42']:birch?['#748c3d','#67843a','#719345']:['#537b47','#597c41','#507036'],k));
    const bottom=[x+offset,y+h*(tall?.213:.348),z-.097];
    const top=[x+2*offset,y+h,z-.057];
    const pt=(j,t)=>{
      const a=(j%5)*1.256637061+k+(t?.288:0),v=r*(t?tall?.69:.93:1)*(.975+.149*Math.cos(a*2+k));
      return [x+offset+v*Math.cos(a),y+h*((t?.789:tall?.447:.557)+.06*Math.sin(3.5*a)),z+v*Math.sin(a)];
    };
    for(let j=0;j<5;j++){
      const a=pt(j,0),d=pt(j+1,0),t=pt(j,1),u=pt(j+1,1);
      b.face(bottom,d,a,tone(col,.467));
      b.quad(a,d,u,t,tone(col,.714+.069*(j%3)));
      b.face(t,u,top,tone(col,.959+.073*(j%3)));
    }
  }
}

