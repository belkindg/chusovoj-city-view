// Отсчёт вдоль уличной грани OSM. Глубина во двор имеет знак минус.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, metal, shadow} from './newtown_forms.js';
import {point, rectangle, apron, rel} from './fox_base_forms.js';

export const edge=(f,l,r,d)=>wallFrame(point(f,l,d),point(f,r,d),f.point(0,0)[1]);
export const facet=(f,a,b)=>wallFrame(point(f,...a),point(f,...b),f.point(0,0)[1]);
export const stop=(c,f,l,r,t,d)=>c.collision.insert([rectangle(f,l,r,t,d)]);
export const path=(c,f,l,r,t,d,color='#b0a28b',lift=.072)=>apron(c,rectangle(f,l,r,t,d),color,lift);
export const topAt=(c,f,l,r,t,d)=>Math.max(...rectangle(f,l,r,t,d).map(p=>c.at(...p)))-f.point(0,0)[1];

export function track(c,f,x,d0,d1,w=3.52,delta=0){
  const p=(s,t)=>point(f,x+delta*t+s,d0+(d1-d0)*t);
  const lane=(u,h,ink,y)=>apron(c,[p(u-h,0),p(u+h,0),p(u+h+.11,1),p(u-h-.09,1)],ink,y);
  lane(0,w*.5,'#a89b81',.085);
  for(const side of [-1,1])lane(side*w*.21,.19,'#c1b193',.101);
}

// Уклон участка измеряем независимо для каждой стойки. Пролёты
// прерываются у въездов, в коллизии попадает только сам забор.
export function timberFence(c,a,b,h,color){
  const f=wallFrame(a,b,c.at(...a)),n=Math.ceil(f.length/2.2),w=f.length/n;
  const p=(i,y)=>f.point(i*w,rel(c,f,i*w)+y,-.04);
  const tint=paint(color);
  stop(c,f,0,f.length,-.075,.07);
  for(let i=0;i<=n;i++){
    beam(c.b,p(i,-.13),p(i,h+.13),.12,.124,tone(tint,.69));
    if(i===n)continue;
    for(const y of [.27,h-.21])beam(c.b,p(i,y),p(i+1,y),.083,.105,tone(tint,.56));
    const posts=Math.max(1,Math.round(w/.193));
    for(let j=0;j<posts;j++){
      const u=(i+(j+.5)/posts)*w,t=rel(c,f,u)+.036;
      const v=t+h-.033*(j%4)+.042*((i+j)%2);
      plane(c.b,f,u-.071,u+.071,t,v,.028,tone(tint,.82+.068*((i+j*7)%6)));
    }
  }
}

export function sheetRoof(c,f,l,r,t,d,h,rise,roof,end,seam=.64){
  const p=f.point,m=(l+r)*.5,color=paint(roof);
  for(const z of [t,d])c.b.face(p(l,h,z),p(m,h+rise,z),p(r,h,z),paint(end));
  const b=t-.17,a=d+.21;
  for(const sign of [-1,1]){
    const x=sign>0?r:l,out=x+sign*.125,lip=h-.125*rise/(r-m);
    const q=sgn=>tone(color,sgn>0?1:.88);
    c.b.quad(p(out,lip,b),p(out,lip,a),p(m,h+rise,a),p(m,h+rise,b),q(sign));
    beam(c.b,p(out,lip,b),p(out,lip,a),.096,.105,tone(color,.66));
    for(const z of [a,b])beam(c.b,p(out,lip,z),p(m,h+rise,z),.088,.115,tone(color,1.07));
    c.detail(g=>{
      for(let z=b+seam;z<a-.08;z+=seam)beam(g,p(out,lip,z),p(m,h+rise,z),.028,.035,tone(color,.68));
    });
  }
  beam(c.b,p(m,h+rise,b),p(m,h+rise,a),.125,.082,tone(color,1.1));
}

export function garage(c,f,width,depth,wall,door,roof,rise,leaf){
  const ink=paint(wall),tint=paint(door);
  const zero=topAt(c,f,0,width,0,.15)+.12,h=zero+2.19;
  block(c.b,f,0,width,-1.85,h,-depth,0,ink);
  stop(c,f,0,width,-depth,0);
  sheetRoof(c,f,0,width,-depth,0,h,rise,roof,wall);
  const a=(width-leaf)/2,b=width-a,m=width/2;
  block(c.b,f,a-.073,b+.073,zero-.19,h-.061,-.026,.043,tone(tint,.48));
  for(const [s,r] of [[a,m-.014],[m+.014,b]]){
    plane(c.b,f,s,r,zero,h-.105,.055,tint);
    for(const y of [.48,1.61])block(c.b,f,s+.018,s+.114,zero+y,zero+y+.043,.056,.103,metal);
  }
  c.detail(g=>{
    for(const x of [m-.096,m+.096])block(g,f,x-.019,x+.019,zero+.93,zero+1.08,.075,.132,shadow);
    for(const u of [a+.055,m-.048,m+.048,b-.055])block(g,f,u-.013,u+.013,zero,h-.1,.07,.101,tone(tint,1.18));
    if(rise>.25)for(let x=.45;x<depth;x+=.54)for(const u of [0,width])
      block(g,f,u-.012,u+.012,zero-.25,h,-x-.013,-x+.013,tone(ink,.65));
  });
}

// Пачки со сквозными промежутками, привязанные к верхней точке земли.
export function boards(c,f,x,d,w,depth,n){
  const a=x-w/2,b=x+w/2,t=d-depth/2,z=d+depth/2;
  const y=topAt(c,f,a,b,t,z)+.082;
  for(const u of [a+w*.21,b-w*.21])block(c.b,f,u-.1,u+.1,y-.52,y+.086,t,z,paint('#5c4a3c'));
  const brown=paint('#aa794c');
  block(c.b,f,a+.026,b-.026,y+.078,y+n*.102,t+.023,z-.023,tone(brown,.54));
  for(let i=0;i<n;i++){
    const q=y+.08+i*.102,shift=.061*Math.cos(i*17);
    const tone1=tone(brown,.91+.115*(i%4));
    block(c.b,f,a+shift,b+shift,q,q+.077,t,z,tone1);
  }
  stop(c,f,a,b,t,z);
}

export function pallet(c,f,x,d,n){
  const y=topAt(c,f,x-.65,x+.65,d-.52,d+.52)+.066;
  for(const u of [x-.46,x+.46])block(c.b,f,u-.11,u+.11,y-.47,y+.11,d-.54,d+.54,paint('#856144'));
  block(c.b,f,x-.67,x+.67,y+.1,y+.165,d-.57,d+.57,paint('#b28b60'));
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    const u=x-.6+j*.609;
    block(c.b,f,u,u+.593,y+.165+i*.24,y+.398+i*.24,d-.49,d+.49,paint((i+j)%2?'#bdb8a9':'#c7c2b4'));
  }
  c.detail(g=>{
    for(const s of [x-.35,x+.34])block(g,f,s-.018,s+.018,y+.165,y+.17+n*.24,d-.499,d+.499,metal);
  });
  stop(c,f,x-.65,x+.65,d-.52,d+.52);
}

// Настил регистрируется и как поверхность для ходьбы через открытые проёмы.
export function slab(c,f,l,r,t,d,y,col='#a69c88'){
  block(c.b,f,l,r,-1.8,y,t,d,paint(col));
  c.collision.flight(edge(f,l,r,t),0,r-l,d-t,.3,y,0,1);
}

export function siteStairs(c,f,u,top,w){
  const l=u-w*.5,r=u+w*.5,landing=.69,pitch=.305;
  let n=1;
  while(n<10&&top-rel(c,f,u,landing+(n-1)*pitch)>.168*n)n++;
  const end=landing+(n-1)*pitch;
  const drop=(top-rel(c,f,u,end)-.061)/n;
  const slab=paint('#867c6d');
  for(let i=0;i<n;i++){
    const a=i===0?-.01:landing+(i-1)*pitch,b=landing+i*pitch;
    const y=top-i*drop;
    block(c.b,f,l,r,Math.min(y-.32,rel(c,f,l,b)-.41,rel(c,f,r,b)-.41),y,a,b,slab);
    block(c.b,f,l-.016,r+.016,y-.079,y+.005,a,b+.019,paint(i%2?'#a39888':'#a9a091'));
  }
  c.collision.flight(f,l,r,landing,pitch,top,drop,n);
}
