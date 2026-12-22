// Отсчёт вдоль уличной грани OSM. Глубина во двор имеет знак минус.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, metal, light} from './newtown_forms.js';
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
      plane(c.b,f,u-.066,u+.066,t,v,.028,tone(tint,.82+.068*((i+j*7)%6)));
    }
  }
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


export function fence(c,f,a,b,h,color,solid=false){
  if(!solid)return timberFence(c,point(f,...a),point(f,...b),h,color);
  const face=facet(f,a,b),n=Math.ceil(face.length/2.46),w=face.length/n;
  const p=(u,y,d)=>face.point(u,rel(c,face,u)+y,d),ink=paint(color);
  stop(c,face,0,face.length,-.067,.057);
  for(let i=0;i<n;i++){
    const l=i*w,r=l+w;
    c.b.quad(p(l,-.02,0),p(r,-.02,0),p(r,h,0),p(l,h,0),ink);
    beam(c.b,p(l,h,0),p(r,h,0),.064,.06,tone(ink,1.43));
    beam(c.b,p(l,-.03,-.054),p(l,h+.06,-.054),.086,.09,metal);
    c.detail(g=>{
      for(let u=l+.08;u<r;u+=.14)beam(g,p(u,.026,.014),p(u,h,.014),.024,.023,tone(ink,.74));
    });
  }
}

// Порядок граней в местных координатах — улица, левый торец, двор, правый торец.
export function body(c,f,l,r,t,d,h,wall,raise=.37){
  const floor=topAt(c,f,l,r,t,d)+raise,cap=floor+h;
  block(c.b,f,l,r,-1.45,floor,t,d,paint('#786f60'));
  block(c.b,f,l,r,floor,cap,t,d,paint(wall));
  stop(c,f,l,r,t,d);
  const front=edge(f,l,r,d),left=facet(f,[r,d],[r,t]),rear=edge(f,r,l,t),right=facet(f,[l,t],[l,d]);
  const roof=(rise,col,ends=wall,across=false,seam=.88,lip=.3)=>{
    const a=across?left:front,m=a.length*.5,w=across?r-l:d-t;
    const p=a.point,b=-w-lip,e=lip,ridge=cap+rise,ink=paint(col);
    for(const q of [-w,0])c.b.face(p(0,cap,q),p(m,ridge,q),p(2*m,cap,q),paint(ends));
    for(const s of [-1,1]){
      const x=m+s*(m+lip),lo=cap-lip*rise/m;
      c.b.quad(p(x,lo,b),p(x,lo,e),p(m,ridge,e),p(m,ridge,b),tone(ink,s===1?1:.9));
      beam(c.b,p(x,lo,b),p(x,lo,e),.11,.119,tone(ink,.64));
      for(const q of [b,e])beam(c.b,p(x,lo,q),p(m,ridge,q),.104,.127,tone(ink,1.07));
      if(seam)c.detail(g=>{
        for(let q=b+seam;q<e-.12;q+=seam)beam(g,p(x,lo,q),p(m,ridge,q),.027,.034,tone(ink,.68));
      });
    }
    beam(c.b,p(m,ridge,b),p(m,ridge,e),.112,.109,tone(ink,1.1));
  };
  return {floor,cap,front,left,rear,right,roof};
}

// Односкатная пристройка примыкает к старому срубу высокой стороной.
export function lean(c,f,l,r,t,d,h,rise,wall,roof,high='back'){
  const e=body(c,f,l,r,t,d,h,wall,.12),z=e.cap;
  const v=(u,q)=>f.point(u,z+rise*(high==='back'?(d-q)/(d-t):(u-l)/(r-l)),q);
  c.b.quad(v(l-.15,t),v(r+.15,t),v(r+.15,d+.18),v(l-.15,d+.18),paint(roof));
  const q=[[l,t],[r,t],[r,d],[l,d]];
  for(let j=0;j<4;j++){
    const a=q[j],b=q[(j+1)%4];
    const A=v(...a),B=v(...b),E=f.point(a[0],z,a[1]),F=f.point(b[0],z,b[1]);
    if(A[1]>E[1]+.001)c.b.face(E,F,A,paint(wall));
    if(B[1]>F[1]+.001)c.b.face(A,F,B,paint(wall));
    beam(c.b,A,B,.092,.094,tone(roof,.64));
  }
  c.detail(g=>{
    for(let x=l+.58;x<r;x+=.59)beam(g,v(x,t),v(x,d+.15),.027,.035,tone(roof,.65));
  });
  return e;
}
export function posts(c,f,y,h,tint){
  for(let u of [.075,f.length-.075])block(c.b,f,u-.097,u+.097,y-.04,h-.086,-.06,.089,paint(tint));
  block(c.b,f,0,f.length,h-.16,h-.08,-.015,.102,tone(tint,.74));
}
export function wood(c,f,y,h,color,step=.163){
  c.detail(g=>{
    for(let u=step;u<f.length;u+=step)plane(g,f,u-.011,u+.011,y,h,.009,tone(color,.62));
  });
}
export function joints(c,f,y,h,color,course=.245,w=.58){
  const col=paint(color); 
  c.detail(g=>{
    for(let j=0;y+course*j<h-.06;j++){
      const low=y+j*course,high=Math.min(low+course,h);
      plane(g,f,0,f.length,low,low+.019,.011,col);
      for(let u=w*((j%2)*.5+.5);u<f.length-.01;u+=w)plane(g,f,u-.008,u+.009,low,high,.011,col);
    }
  });
}

// Рисунок ёлочкой. Каждая рейка обрезается по верхней и нижней границе панели.
export function chevron(c,f,y,h,edges,wall){
  c.detail(g=>{
    for(let i=1;i<edges.length;i++){
      const x=edges[i-1],z=edges[i],sign=i%2?1:-1;
      plane(g,f,x,x+.043,y,h,.016,tone(wall,.61));
      for(let a=y-(z-x)*.72;a<h-.025;a+=.176){
        const s=Math.max(0,(y-a)/.72),t=Math.min(z-x,(h-a)/.72);
        if(t-s<.024)continue;
        const p=u=>f.point(sign>0?x+u:z-u,a+.72*u,.012);
        beam(g,p(s),p(t),.021,.021,tone(wall,.52));
      }
    }
  });
}

export function framed(c,f,x,y,w,h,trim='#dfded2',panes=2,cross=true){
  const ink=paint(trim);
  light(c,f,x,y,w,h,panes,Math.round(x*3),ink,.025,cross);
  for(const u of [x-w*.5,x+w*.5])block(c.b,f,u-.049,u+.049,y-.074,y+h+.073,.027,.116,ink);
  block(c.b,f,x-w*.5-.121,x+w*.5+.121,y+h+.016,y+h+.104,.036,.144,ink);
}

export function flue(c,f,u,d,lo,h,color='#706356'){
  const ink=paint(color),p=y=>f.point(u,y,d);
  beam(c.b,p(lo),p(h),.172,.184,ink);
  block(c.b,f,u-.147,u+.147,h-.06,h+.052,d-.15,d+.15,ink);
}

export function pole(c,f,u,d,h=6.1,col='#74604f'){
  const y=rel(c,f,u,d),p=v=>f.point(u,v+y,d);
  beam(c.b,p(-.15),p(h),.165,.162,paint(col));
  beam(c.b,p(-.04),p(1.13),.18,.174,paint('#cdcdc1'));
  stop(c,f,u-.098,u+.098,d-.098,d+.098);
  return y+h;
}
