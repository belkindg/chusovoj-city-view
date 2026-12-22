// Общая столярка домов у Набережной. Положение деталей задаётся от кромки
// стены. Величина d растёт наружу, u измеряется от начала стороны.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { light, mix, paint, tone } from './newtown_forms.js';
import { apron, at, point, rectangle, rel } from './fox_base_forms.js';

export const milk=paint('#f4f3e9'), iron=paint('#373938');
export const baseAt=(c,f,u,d=0)=>c.at(...point(f,u,d));
export const panel=(f,a,b,d,y=f.point(0,0)[1])=>wallFrame(point(f,a,d),point(f,b,d),y);
export const path=(c,f,l,r,d0,d1,color='#b19f86')=>apron(c,rectangle(f,l,r,d0,d1),color,.052);
// Плотный травостой внутри палисадников. Гравий и отмостка проходят выше.
export function lawn(c,f,l,r,back,front,color='#90994e'){
  const rows=Math.ceil((front-back)/1.85),cols=Math.ceil((r-l)/1.85);
  const v=(i,j)=>{
    const x=l+(r-l)*i/cols,z=back+(front-back)*j/rows;
    return at(c,point(f,x,z),.024);
  };
  const uv=([x,,z])=>[x/4.8,z/4.8];
  const fill=paint(color);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const p=[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)];
    c.stone.quad(...p,fill,p.map(uv));
  }
}

export const obstacle=(c,f,l,r,d0,d1)=>c.collision.insert([rectangle(f,l,r,d0,d1)]);

export function boards(c,f,l,r,lo,hi,color,vertical=false,pitch=.18,d=0){
  c.detail(b=>{
    const fill=tone(color,.68),edge=tone(color,1.15);
    for(let t=(vertical?l:lo)+pitch;t<(vertical?r:hi)-.012;t+=pitch){
      if(vertical)plane(b,f,t-.013,t+.007,lo,hi,d+.014,fill);
      else{
        plane(b,f,l,r,t-.014,t+.003,d+.014,fill);
        plane(b,f,l,r,t+.003,t+.012,d+.015,edge);
      }
    }
  });
}

// Противоположный наклон досок на соседних щитах.
export function chevrons(c,f,divisions,lo,hi,color){
  c.detail(b=>{
    for(let i=1;i<divisions.length;i++){
      const l=divisions[i-1],r=divisions[i],w=r-l;
      const p=(x,h)=>f.point(i%2?l+x:r-x,h,.019);
      for(let y=lo-w;y<hi;y+=.238){
        const a=Math.max(0,lo-y),z=Math.min(w,hi-y);
        if(z-a<.045)continue;
        b.quad(p(a,y+a),p(z,y+z),p(z,y+z-.025),p(a,y+a-.025),tone(color,.57));
      }
      plane(b,f,l,l+.058,lo,hi,.025,tone(color,.7));
    }
  });
}

export function diamond(b,f,u,y,r,h,d,color){
  const p=f.point;
  b.quad(p(u-r,y,d),p(u,y+h,d),p(u+r,y,d),p(u,y-h,d),paint(color));
}

export function rosette(c,f,u,y,size,outline,fill=milk){
  diamond(c.b,f,u,y,size*.45,size*.56,.044,outline);
  c.detail(b=>{
    for(const [i,j]of [[0,0],[-.23,0],[.23,0],[0,.31],[0,-.31]]){
      const x=u+i*size,v=y+j*size;
      diamond(b,f,x,v,size*.144,size*.22,.056,fill);
      diamond(b,f,x,v,size*.052,size*.102,.069,outline);
      for(const a of [-1,1])diamond(b,f,x+.13*a*size,v,size*.056,size*.095,.076,fill);
    }
  });
}

// Наличники с волнистой лобовой доской, подвесами и тёмными прорезями.
export function carved(c,f,u,y,w,h,color,accent,panes=2){
  const l=u-w/2,r=u+w/2,t=y+h,b=c.b,edge=paint(color),inside=paint(accent);
  light(c,f,u,y,w,h,panes,3,milk);
  for(const x of [l-.068,r+.068]){
    block(b,f,x-.069,x+.069,y-.207,t+.15,.005,.112,edge);
    diamond(b,f,x,y-.19,.095,.157,.113,edge);
  }
  block(b,f,l-.16,r+.16,t+.018,t+.215,.03,.126,edge);
  block(b,f,l-.115,r+.115,y-.112,y+.018,.017,.126,edge);
  c.detail(n=>{
    for(let j=0;j<13;j++){
      const x=l-.089+(w+.178)*j/12;
      const v=t+.142+.047*Math.cos(Math.PI*j*.5);
      diamond(n,f,x,v,.095,.124,.134,edge);
      diamond(n,f,x,v,.048,.074,.143,inside);
      diamond(n,f,x,y-.079,.049,.038,.143,inside);
    }
    for(const x of [l-.068,r+.068]){
      for(let i=0;i<11;i++){
        const v=y-.154+i*(h+.174)/10;
        diamond(n,f,x,v,.098,.086,.123,edge);
        diamond(n,f,x,v,.033,.045,.132,inside);
      }
    }
    for(const j of [-1,0,1]){
      const x=u+j*.187;
      diamond(n,f,x,t+.222-.036*Math.abs(j),.131,.127,.152,edge);
      diamond(n,f,x,t+.222-.036*Math.abs(j),.039,.06,.161,inside);
    }
  });
}

// Два яруса фигурных балясин с настоящими просветами.
export function lace(c,f,l,r,y,d,finish=milk,top=finish,h=.96){
  const fill=paint(finish);
  block(c.b,f,l,r,y,y+.075,d-.056,d+.056,fill);
  block(c.b,f,l,r,y+h-.072,y+h,d-.07,d+.07,paint(top));
  plane(c.b,f,l,r,y+h*.468,y+h*.54,d,fill);
  const count=Math.ceil((r-l)/.167),pitch=(r-l)/count;
  for(let i=0;i<count;i++){
    const u=l+(i+.5)*pitch;
    for(const half of [0,.5]){
      const a=y+half*h;
      const p=(s,v)=>f.point(u+pitch*s,a+v*h,d);
      for(const [v0,v1,w0,w1]of [[.037,.23,.467,.205],[.23,.475,.205,.467]])
        c.b.quad(p(-w0,v0),p(w0,v0),p(w1,v1),p(-w1,v1),fill);
    }
  }
  c.detail(b=>{
    for(let x=l+.083;x<r;x+=.17)diamond(b,f,x,y-.023,.075,.113,d+.045,fill);
  });
}

export function balcony(c,f,l,r,y,near,d,finish=milk,top=finish,fascia=finish,thick=.175){
  const floor=paint(fascia);
  block(c.b,f,l-.057,r+.057,y-thick,y,near-.035,d+.081,floor);
  lace(c,f,l,r,y,d,finish,top);
  for(const x of [l,r]){
    const g=wallFrame(point(f,x,d),point(f,x,near),f.point(0,0)[1]);
    lace(c,g,0,g.length,y,0,finish,top);
    block(c.b,f,x-.069,x+.069,y,y+.99,d-.071,d+.071,paint(top));
  }
  c.detail(b=>{
    for(let x=l+.12;x<r-.05;x+=.15)diamond(b,f,x,y-thick,.085,.116,d+.083,finish);
  });
}

// Конёк идёт от середины первого торца к противоположному. Карниз,
// излом мансарды, фронтоны и швы листов используют один профиль.
export function roof(c,f,depth,h,rise,color,face,edge=color,opts={}){
  const {over=.36,out=.38,back=.33,bent=false,seams=.67,patches=false,tiles=false,backFace=face,rear=null}=opts;
  const farWall=rear&&wallFrame(rear[0],rear[1],f.point(0,0)[1]);
  const w=f.length,cap=paint(edge),dark=tone(color,.69),fill=paint(face),panel=paint(color);
  const profile=bent?[[0,h],[w*.19,h+rise*.535],[w*.5,h+rise]]:
    [[0,h],[w*.5,h+rise]];
  for(const side of [1,-1]){
    const p=(u,v,d)=>{
      const x=side===1?u:w-u;
      if(!farWall)return f.point(x,v,d);
      // У нескольких старых домов торцы имеют разную ширину.
      return mix(f.point(x,v,0),farWall.point(x*farWall.length/w,v,0),-d/depth);
    };
    for(let k=1;k<profile.length;k++){
      const [x0,y0]=profile[k-1],[x1,y1]=profile[k];
      const x=k===1?-over:x0,low=k===1?h-over*(y1-y0)/(x1-x0):y0;
      const near=out,far=-depth-back;
      const a=p(x,low,near),b=p(x1,y1,near),e=p(x1,y1,far),q=p(x,low,far);
      c.b.quad(a,b,e,q,side===1?panel:tone(panel,1.04));
      if(k===1)beam(c.b,a,q,.131,.16,cap);
      beam(c.b,a,b,.127,.163,cap);
      beam(c.b,e,q,.127,.163,cap);
      for(const d of [0,-depth]){
        const l=p(x0,y0,d),m=p(x1,y1,d),end=d===0?fill:paint(backFace);
        c.b.face(l,m,p(x1,h-.04,d),end);
        if(k>1)c.b.face(p(x0,h-.04,d),p(x1,h-.04,d),l,end);
      }
      c.detail(batch=>{
        const seq=Math.max(1,Math.ceil((near-far)/seams));
        const pt=(s,t,v=.02)=>p(x+(x1-x)*s,low+(y1-low)*s+v,near+(far-near)*t);
        for(let j=0;j<seq;j++){
          const t=j/seq,g=(j+1)/seq;
          if(patches&&(j%6===3||j%11===7)){
            const light=j%2?1.28:.87;
            batch.quad(pt(.02,t),pt(.02,g),pt(.51,g),pt(.51,t),tone(color,light));
          }
          if(j)batch.quad(pt(0,t,.035),pt(1,t,.035),pt(1,t+.002,.035),pt(0,t+.002,.035),dark);
        }
        if(tiles)for(let k=1;k<=12;k++){
          const s=k/13;
          batch.quad(pt(s,0,.016),pt(s+.004,0,.016),pt(s+.004,1,.016),pt(s,1,.016),tone(dark,.88));
          batch.quad(pt(s-.006,0,.017),pt(s,0,.017),pt(s,1,.017),pt(s-.006,1,.017),tone(color,1.19));
        }
        if(patches)for(const s of [.253,.506,.759]){
          batch.quad(pt(s,0,.032),pt(s+.009,0,.032),pt(s+.009,1,.032),pt(s,1,.032),dark);
        }
      });
    }
  }
  beam(c.b,f.point(w/2,h+rise,out),f.point(w/2,h+rise,-depth-back),.165,.147,cap);
}

export function bench(c,f,l,r,d,color,back=true){
  const col=paint(color),height=Math.max(rel(c,f,l,d),rel(c,f,r,d))+.45;
  for(const u of [l+.2,r-.2]){
    block(c.b,f,u-.069,u+.069,rel(c,f,u,d)-.117,height,d-.125,d+.125,iron);
    if(back)beam(c.b,f.point(u,height,d-.136),f.point(u,height+.54,d-.251),.048,.054,iron);
  }
  for(const k of [0,1,2])block(c.b,f,l,r,height,height+.046,d-.21+.151*k,d-.077+.151*k,col);
  if(back)for(const k of [0,1])block(c.b,f,l,r,height+.176+k*.16,height+.312+k*.16,d-.15-k*.042,d-.1-k*.042,col);
  obstacle(c,f,l,r,d-.19,d+.19);
}

// Колотые поленья на улице. Стопка следует продольному уклону, её края
// опираются на землю. Ряд торцов разной ширины и обрезки шифера под навесом.
export function firewood(c,f,l,r,d,height,depth=1.2,covered=true){
  const wood=['#94704c','#b38151','#d6ac78','#bd8d5e','#d3a265','#a97441'].map(paint);
  const tin=['#746c61','#995f49','#b5b0a2','#958e81','#a98071','#c1bdb1'].map(paint);
  const y=(u,v)=>rel(c,f,u,v)+height;
  const n=Math.ceil((r-l)/1.6),rear=d-depth,w=(r-l)/n;
  const top=(x,z,off=0)=>f.point(x,y(x,z)+off,z);
  for(let i=0;i<n;i++){
    const a=l+w*i,b=a+w;
    for(const z of [rear,d])c.b.quad(top(a,z,-height-.17),top(b,z,-height-.17),top(b,z),top(a,z),wood[0]);
    c.b.quad(top(a,d),top(a,rear),top(b,rear),top(b,d),wood[1]);
  }
  for(const x of [l,r]){
    c.b.quad(top(x,rear,-height-.21),top(x,d,-height-.21),top(x,d),top(x,rear),wood[0]);
    c.detail(b=>{
      for(let j=0;j<height/.102;j++){
        const off=j*.102-height;
        const X=x+(x===l?-.016:.016);
        b.quad(top(X,rear,off),top(X,d,off),top(X,d,off+.083),top(X,rear,off+.083),wood[j%6]);
      }
    });
  }
  c.detail(b=>{
    let seed=17;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const rows=Math.floor(height/.111);
    for(let j=0;j<rows;j++){
      const h=height/rows,bot=j*h-height;
      for(let x=l;x<r-.03;){
        const e=Math.min(r,x+.112+.105*rand()),t=rand()>.5;
        const p=(u,v)=>top(u,d+.019,bot+v*h);
        b.quad(p(x+.005,.1),p(e-.019,.046),p(e-.005,t?.62:.95),p(x+.017,t?.94:.675),wood[Math.floor(6*rand())]);
        x=e;
      }
    }
    if(covered)for(let x=l-.115,j=0;x<r;x+=.696,j++){
      const e=Math.min(r+.106,x+.708);
      const p=(u,v)=>top(u,v,.061+(v-rear)*.072+.017*(j%3));
      const front=d+.142+.054*Math.sin(j*2.34);
      b.quad(p(x,front),p(e,front),p(e,rear-.112),p(x,rear-.112),tin[j%6]);
      b.quad(p(x,front),p(e,front),top(e,front,.038),top(x,front,.038),tone(tin[j%6],.7));
      if(j%3!==1)for(let k=x+.046;k<e;k+=.097)beam(b,p(k,rear-.112),p(k,front),.033,.033,tin[j%6]);
    }
  });
  obstacle(c,f,l,r,rear,d);
}

// Ограждения у входов стоят на местном рельефе. У раскрытой створки
// оставляем проход и в геометрии, и в карте столкновений.
export function fence(c,a,b,h,style,color,options={}){
  const f=wallFrame(a,b,0),L=f.length,col=paint(color),dim=tone(col,.69);
  const {posts=2.61,pitch=.16,points=false}=options;
  const n=Math.ceil(L/posts),width=L/n;
  const lvl=(u,v=0,d=0)=>at(c,point(f,u,d),v);
  const strip=(batch,u0,y0,u1,y1,w,depth,tint)=>{
    const p=(u,y)=>lvl(u,y,depth);
    batch.quad(p(u0-w/2,y0),p(u0+w/2,y0),p(u1+w/2,y1),p(u1-w/2,y1),tint);
  };
  for(let i=0;i<=n;i++){
    const u=width*i;
    beam(c.b,lvl(u,-.124),lvl(u,h+.047),.094,.094,dim);
    if(i===n)break;
    const z=width*(i+1),bar=style==='iron'||style==='chain'||style==='cross';
    const ht=bar||style==='tin'?h:h-.188;
    for(const y of [bar?.086:.197,ht])beam(c.b,lvl(u,y),lvl(z,y),.065,.072,dim);
    if(style==='tin')c.b.quad(lvl(u,.034),lvl(z,.034),lvl(z,h),lvl(u,h),col);
    if(style==='cross'){
      for(const e of [u,z])for(const y of [.108,h-.04])strip(c.b,e,y,(u+z)/2,h*.5,.053,.027,col);
      const m=(u+z)/2;
      c.b.quad(lvl(m-.18,h*.5-.074,.035),lvl(m+.18,h*.5-.074,.035),lvl(m+.18,h*.5+.074,.035),lvl(m-.18,h*.5+.074,.035),col);
    }
    if(style==='chain'){
      c.detail(batch=>{
        const d=.138;
        for(let k=-h;k<width;k+=d){
          const l=Math.max(0,k),r=Math.min(width,k+h);
          if(r-l<.04)continue;
          for(const s of [0,1]){
            strip(batch,u+l,s?h-l+k:l-k,u+r,s?h-r+k:r-k,.009,.023,col);
          }
        }
      });
      continue;
    }
    const count=Math.max(1,Math.ceil(width/pitch));
    if(style==='tin'||bar){
      c.detail(batch=>{
        for(let j=0;j<count;j++){
          const x=u+width*(j+.5)/count;
          if(style==='tin')strip(batch,x,.042,x,h,.025,.017,dim);
          else strip(batch,x,.081,x,h,.021,.016,col);
          if(style==='iron'&&points){
            const y=baseAt(c,f,x)+h;
            diamond(batch,f,x,y,.042,.097,.025,col);
            diamond(batch,f,x,y-.253,.039,.075,.025,col);
          }
        }
      });
    }else{
      for(let j=0;j<count;j++){
        const x=u+width*(j+.5)/count,w=width/count*.71;
        strip(c.b,x,.038,x,h-.054,w,.038,j%4===2?dim:col);
        const m=lvl(x,h,.038);
        if(points)c.b.face(lvl(x-w*.5,h-.055,.038),lvl(x+w*.5,h-.055,.038),[m[0]+w*.4*f.nz,m[1]+.062,m[2]-w*.4*f.nx],j%4===2?dim:col);
      }
    }
  }
  obstacle(c,f,0,L,-.041,.041);
}
