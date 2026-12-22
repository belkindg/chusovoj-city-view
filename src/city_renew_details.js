import { paint, tone, solid, light, gable, entry, pad, xz, mix } from './newtown_forms.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';

const iron=paint('#4e504c');
export function path(c,route,width,col='#b6a589',lift=.064){
  for(let i=1;i<route.length;i++){
    const f=wallFrame(route[i-1],route[i],0);
    if(f.length<.08)continue;
    const m=Math.ceil(f.length/1.85),n=Math.ceil(width/1.9);
    const q=(u,d)=>xz(f.point(u,0,d));
    for(let j=0;j<m;j++)for(let k=0;k<n;k++){
      const a=f.length*j/m-(i>1&&!j?.14:0),b=f.length*(j+1)/m;
      const l=width*(k/n-.5),r=l+width/n;
      pad(c,[q(a,l),q(a,r),q(b,r),q(b,l)],col,lift);
    }
  }
}

// Заполняются только глухие отрезки. Во входах и воротах оставлен проход.
export function fence(c,a,b,h,col,kind='boards'){
  const f=wallFrame(a,b,0),L=f.length;
  if(L<.19)return;
  const count=Math.max(1,Math.round(L/2.58)),P=f.point;
  const q=(u,d)=>xz(P(u,0,d)),H=u=>c.at(...q(u,0));
  const fill=paint(col),post=kind==='siding'||kind==='wire'?iron:tone(col,.62);
  for(let i=0;i<=count;i++){
    const l=i*L/count,r=l+L/count,y=H(l),s=kind==='wire'?.038:.061;
    block(c.b,f,l-s,l+s,y-.22,y+h+.087,-s,s,post);
    if(i===count)break;
    const end=H(r);
    if(kind==='siding'||kind==='boards'){
      const shift=kind==='siding'?.076:.042;
      c.b.quad(P(l,y+shift),P(r,end+shift),P(r,end+h),P(l,y+h),fill);
      beam(c.b,P(l,y+h),P(r,end+h),.079,.048,tone(col,.72));
      c.detail(n=>{
        const step=kind==='siding'?.17:.135;
        for(let t=l+step;t<r-.056;t+=step){
          const low=y+(end-y)*(t-l)/(r-l);
          plane(n,f,t-.009,t+.01,low+shift,low+h-.031,.018,tone(col,.61));
        }
      });
    }else{
      const wire=kind==='wire',picket=kind==='picket';
      for(const v of wire?[.18,h-.054]:picket?[.21,h-.21]:[.19,h*.5,h-.085]){
        beam(c.b,P(l,y+v),P(r,end+v),wire?.021:.061,wire?.025:picket?.065:.156,fill);
      }
      if(picket)for(let t=l+.1;t<r-.072;t+=.164){
        const low=y+(end-y)*(t-l)/(r-l);
        plane(c.b,f,t-.055,t+.055,low+.054,low+h,.065,fill);
      }
      if(wire)c.detail(n=>{
        for(let u=l-.4;u<r+.46;u+=.18)for(const d of [-.45,.45]){
          const lo=Math.max(0,Math.min((l-u)/d,(r-u)/d)),hi=Math.min(1,Math.max((l-u)/d,(r-u)/d));
          if(lo>=hi)continue;
          const pt=t=>P(u+t*d,y+(end-y)*(u+t*d-l)/(r-l)+.18+(h-.234)*t);
          beam(n,pt(lo),pt(hi),.009,.009,fill);
        }
      });
    }
  }
  c.collision.insert([[q(0,.079),q(L,.079),q(L,-.079),q(0,-.079)]]);
}

export function garage(c,f,u,w,h,col){
  const l=u-w/2,r=u+w/2,b=c.b,t=.097;
  block(b,f,l-.115,r+.115,-.12,h+.12,-.026,.082,paint('#423933'));
  plane(b,f,l,r,t,h,.098,paint(col));
  c.detail(n=>{
    for(let y=.44;y<h;y+=.32){
      plane(n,f,l,r,y-.01,y+.014,.111,tone(col,.52));
      plane(n,f,l,r,y+.014,y+.032,.111,tone(col,1.38));
    }
    block(n,f,u-.14,u+.14,.58,.63,.12,.161,iron);
    block(n,f,r-.34,r-.19,h-.26,h-.153,.114,.136,paint('#c1b392'));
  });
}

// Полукруг венца и видимое торцевое дерево у врубок.
// Тёмная подложка сохраняет шов в дальнем плане.
export function logs(c,faces,lo,hi,col,cut='#ccaf87'){
  const count=Math.round((hi-lo)/.235),pitch=(hi-lo)/count;
  for(const f of faces){
    for(let j=0;j<count;j++){
      const y=lo+j*pitch,t=y+pitch*.92,len=f.length;
      const color=tone(col,[.94,1,.84,1.02,.89][j%5]);
      plane(c.b,f,-.128,len+.128,y,t,.037,color);
      c.detail(n=>{
        const P=f.point,st=[0,.19,.52,.83,1],z=[.04,.104,.135,.104,.04];
        for(let k=0;k<4;k++){
          const a=y+pitch*.92*st[k],b=y+pitch*.92*st[k+1];
          n.quad(P(-.17,a,z[k]),P(len+.17,a,z[k]),P(len+.17,b,z[k+1]),P(-.17,b,z[k+1]),tone(color,[.72,.91,1,1.12][k]));
          for(const u of [-.17,len+.17])n.quad(P(u,a,-z[k]),P(u,a,z[k]),P(u,b,z[k+1]),P(u,b,-z[k+1]),paint(cut));
        }
      });
    }
  }
}
export function casing(c,f,u,y,w,h,col='#e9e4d8',panes=2){
  const a=u-w/2,b=u+w/2;
  light(c,f,u,y,w,h,panes,Math.floor(2*u),col,.143,true);
  c.detail(n=>{
    for(const x of [a-.035,b+.035])block(n,f,x-.043,x+.043,y-.092,y+h+.091,.16,.233,paint(col));
    block(n,f,a-.138,b+.138,y+h+.016,y+h+.112,.165,.285,paint(col));
    block(n,f,a-.088,b+.088,y+h+.112,y+h+.148,.176,.256,tone(col,.73));
  });
}

export function outbuilding(c,ring,y,eave,rise,wall,roof,side=0){
  const a=solid(c,ring,y,eave,wall,'plaster',.23,'#706860');
  gable(c,ring,y,eave,rise,roof,wall,side,0,.19);
  return a;
}
export function bath(c,ring,wall,roof){
  const y=Math.max(...ring.map(a=>c.at(...a)))-.083;
  c.collision.insert([ring]);
  const [f,side]=outbuilding(c,ring,y,2.62,1.27,wall,roof,1);
  entry(c,f,.99,.31,.88,1.89,'#684e3e',0,false);
  light(c,f,f.length-.95,1.27,.74,.75);
  light(c,side,1.54,1.3,.77,.77,1);
  block(c.b,side,3.12,3.27,2.94,4.39,-1.93,-1.78,iron);
  block(c.b,side,3.07,3.32,4.38,4.44,-1.98,-1.73,iron);
}
export function beds(c,p,a,b,n,w){
  for(let k=0;k<n;k++){
    const u=a+1.08*k;
    path(c,[p(u,b),p(u,b+w)],.78,'#766048',.068);
    c.detail(batch=>{
      for(let i=.3;i<w;i+=.47){
        const [x,z]=p(u+(i%1-.5)*.28,b+i),y=c.at(x,z);
        batch.face([x-.19,y+.08,z],[x+.19,y+.08,z],[x,y+.29,z-.07],paint('#6b7739'));
        batch.face([x,y+.08,z-.16],[x,y+.08,z+.16],[x+.063,y+.28,z],paint('#65753b'));
      }
    });
  }
}
