// Индивидуальные дома в Чунжино. Стена задаётся от правого края к левому,
// отметки крылец, столбов и дорожек следуют рельефу у конкретного места.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {drapePolygon} from './works.js';
import {paint,tone,xz,mix,trim,zinc,metal,shadow,plaque} from './newtown_forms.js';

export const white=paint('#f7f0df'),iron=paint('#443e3b'),pine=paint('#af713d');
export const point=(f,u,d=0)=>xz(f.point(u,0,d));
export const rect=(f,a,b,back,front)=>[[a,front],[b,front],[b,back],[a,back]].map(p=>point(f,...p));
export const segment=(f,a,b)=>wallFrame(point(f,...a),point(f,...b),f.point(0,0)[1]);
export const along=(f,l,r,d=0)=>segment(f,[l,d],[r,d]);
export function land(c,f,u,d=0){
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}
export function path(c,f,pts,col='#a99b81',lift=.061){
  drapePolygon(c.paving,c.at,pts.map(q=>point(f,...q)),paint(col),lift,1.25);
}
export function number(c,f,u,y,d,title,w=1.19){
  if(typeof document!=='undefined')plaque(c,f,u,y,d,title,w,.27,'#224c84','#f8f1e4');
}
export function round(b,f,u,y,d,r,col,n=12){
  const p=i=>f.point(u+r*Math.cos(2*Math.PI*i/n),y+r*Math.sin(2*Math.PI*i/n),d);
  const centre=f.point(u,y,d);
  for(let i=0;i<n;i++)b.face(centre,p(i),p(i+1),paint(col));
}
export function post(c,f,u,d,lo,hi,r,col){
  const [x,y,z]=f.point(u,0,d);
  shell(c.b,x,z,y+lo,y+hi,r,r,paint(col),10);
  disc(c.b,x,z,y+hi,r,paint(col),10);
}
export function sheets(c,f,lo,hi,color,d=.018,step=.145,horizontal=false){
  c.detail(n=>{
    const seam=tone(color,.68),glint=tone(color,1.14);
    if(horizontal){
      for(let y=lo+step;y<hi-.012;y+=step){
        plane(n,f,0,f.length,y-.022,y,d,seam);
        plane(n,f,0,f.length,y,y+.012,d,glint);
      }
    }else for(let u=step;u<f.length-.014;u+=step){
      plane(n,f,u-.018,u,lo,hi,d,seam);
      plane(n,f,u,u+.011,lo,hi,d,glint);
    }
  });
}
export function chimney(c,f,x,d,lo,hi,col='#605955',r=.117){
  post(c,f,x,d,lo,hi,r,col);
  post(c,f,x,d,hi-.068,hi+.023,r+.033,iron);
  post(c,f,x,d,hi+.023,hi+.097,.031,iron);
  const [X,Y,Z]=f.point(x,hi+.094,d);
  shell(c.b,X,Z,Y,Y+.073,r+.081,.019,metal,10);
}
export function dish(c,f,u,y,d=.49,r=.321){
  const centre=f.point(u,y,d);
  const p=t=>f.point(u+r*Math.cos(t),y+r*.961*Math.sin(t),d+.085-.113*Math.sin(t));
  for(let j=0;j<18;j++)c.b.face(centre,p(j*Math.PI/9),p((j+1)*Math.PI/9),white);
  beam(c.b,f.point(u-.059,y-.308,.068),centre,.041,.043,zinc);
  beam(c.b,f.point(u,y-.242,d+.16),f.point(u+.107,y-.044,d+.409),.032,.031,metal);
}
export function ac(c,f,u,y,d=.16){
  block(c.b,f,u-.424,u+.422,y-.295,y+.295,d-.016,d+.332,paint('#dbd8c8'));
  c.detail(n=>{
    round(n,f,u+.084,y,d+.344,.233,metal);
    round(n,f,u+.084,y,d+.364,.067,zinc);
    for(let j=-3;j<=3;j++){
      const w=Math.sqrt(.226**2-(.056*j)**2);
      plane(n,f,u+.084-w,u+.084+w,y+.056*j-.009,y+.056*j+.008,d+.358,zinc);
    }
    for(const x of [u-.304,u+.304])block(n,f,x-.028,x+.028,y-.343,y-.294,d-.079,d+.36,iron);
  });
}
// Обшивка и кругляк имеют разные сечения. Торцы не проходят через проёмы.
export function logs(c,f,lo,hi,color,ends=[],endColor=color,rise=0,step=.242){
  const half=f.length*.5;
  c.detail(n=>{
    const tints=[.908,1.029,.986,1.083,.957].map(m=>tone(color,m));
    for(let j=0;lo+step*j<hi+rise-.053;j++){
      const base=lo+j*step,top=Math.min(base+step,hi+rise);
      const l=rise?Math.max(0,(top-hi)*half/rise):0,r=f.length-l;
      if(r-l<.043)continue;
      let last=base,back=.019;
      for(const [t,d] of [[.264,.092],[.614,.116],[.937,.071],[1,.019]]){
        const h=base+(top-base)*t;
        n.quad(f.point(l,last,back),f.point(r,last,back),f.point(r,h,d),f.point(l,h,d),tints[j%5]);
        back=d;last=h;
      }
      for(const x of ends){
        if(x<l||x>r)continue;
        const depth=.185+.017*(j%2);
        const mid=base+step*.5,radius=step*.546;
        const p=(t,d)=>f.point(x+radius*Math.cos(Math.PI*t/4),mid+radius*Math.sin(Math.PI*t/4),d);
        round(n,f,x,mid,depth,radius,endColor,8);
        for(let t=0;t<8;t++)n.quad(p(t,.016),p(t+1,.016),p(t+1,depth),p(t,depth),tints[j%5]);
      }
    }
  });
}
export function turned(c,f,x,d,y,h,col){
  const [X,Y,Z]=f.point(x,y,d);
  const sections=[[0,.047],[.143,.047],[.195,.029],[.411,.062],[.673,.034],[.814,.029],[.854,.043],[1,.043]];
  c.detail(n=>{
    for(let j=1;j<sections.length;j++){
      const [a,r]=sections[j-1],[b,s]=sections[j];
      shell(n,X,Z,Y+a*h,Y+b*h,r,s,paint(col),6);
    }
  });
}
export function sheetRoof(c,a,b,p,q,tint,edge=null,gap=.375){
  // a,b — нижняя кромка ската, p,q — соответствующие ей точки конька.
  c.b.quad(a,b,q,p,paint(tint));
  if(edge)beam(c.b,a,b,.102,.136,paint(edge));
  const width=Math.hypot(b[0]-a[0],b[2]-a[2]);
  c.detail(n=>{
    const seam=tone(tint,.73);
    const lift=([x,y,z])=>[x,y+.015,z];
    for(let t=gap/width;t<.999;t+=gap/width)
      beam(n,lift(mix(a,b,t)),lift(mix(p,q,t)),.028,.037,seam);
  });
}
export function pitched(c,f,depth,eave,rise,tint,rim,face,over=.37,seams=.449){
  const w=f.length,m=w/2,top=eave+rise;
  const p=(u,d)=>f.point(u,top-rise*Math.abs(u-m)/m,d);
  for(const d of [0,-depth])if(face){
    c.b.face(p(0,d),p(w,d),p(m,d),paint(face));
  }
  for(const x of [-over,w+over]){
    const a=over,b=-depth-over;
    sheetRoof(c,p(x,a),p(x,b),p(m,a),p(m,b),tint,rim,seams);
    for(const d of [a,b]){
      beam(c.b,p(x,d),p(m,d),.121,.164,paint(rim));
      beam(c.b,p(x,d-.098),p(m,d-.098),.127,.123,tone(rim,.82));
    }
  }
  beam(c.b,p(m,over+.055),p(m,-depth-over-.055),.114,.096,paint(rim));
}
export function hip(c,f,D,eave,rise,shoulder,ends,color,edge,over=.416){
  const w=f.length;
  const base=[[-over,over],[w+over,over],[w+over,-D-over],[-over,-D-over]];
  const apex=[[shoulder,-ends],[w-shoulder,-ends],[w-shoulder,-D+ends],[shoulder,-D+ends]];
  const lo=base.map(([u,d])=>f.point(u,eave,d)),hi=apex.map(([u,d])=>f.point(u,eave+rise,d));
  c.b.quad(...hi,paint(color));
  c.b.quad(...lo,tone(edge,.742));
  for(let j=0;j<4;j++){
    const k=(j+1)%4;
    sheetRoof(c,lo[j],lo[k],hi[j],hi[k],color,edge,.642);
    beam(c.b,lo[j],hi[j],.128,.082,paint(edge));
    beam(c.b,hi[j],hi[k],.102,.064,paint(edge));
  }
}
export function curl(b,f,u,y,d,r,angle=0,col=iron){
  const p=t=>f.point(u+r*(1-.73*t)*Math.cos(angle+7.113*t),y+r*(1-.73*t)*Math.sin(angle+7.113*t),d);
  for(let i=0;i<11;i++)beam(b,p(i/11),p((i+1)/11),.024,.025,paint(col));
}
export function awning(c,f,u,y,w,rise,run,col){
  const p=(i,d)=>f.point(u+.5*w*Math.cos(i*Math.PI/12),y+rise*Math.sin(i*Math.PI/12),d);
  for(let i=0;i<12;i++){
    c.b.quad(p(i,.023),p(i+1,.023),p(i+1,run),p(i,run),paint(col));
    beam(c.b,p(i,run),p(i+1,run),.037,.046,tone(col,.77));
  }
  for(const x of [u-w*.5,u+w*.5]){
    const v=segment(f,[x,0],[x,run]),frame=tone(col,.65);
    beam(c.b,v.point(0,y),v.point(run,y),.054,.055,frame);
    beam(c.b,v.point(0,y-.812),v.point(0,y+.027),.045,.053,frame);
    c.detail(n=>{
      const t=i=>v.point(run*(1-Math.cos(i*Math.PI/14)),y-.765+.765*Math.sin(i*Math.PI/14));
      for(let i=0;i<7;i++)beam(n,t(i),t(i+1),.034,.034,frame);
      curl(n,v,.196,y-.216,0,.184,.493,frame);
    });
  }
}
export function grille(c,f,u,y,w,h,d,colour=iron){
  const c1=paint(colour);
  c.detail(n=>{
    for(const t of [y+.047,y+h-.047])beam(n,f.point(u-w*.5,t,d),f.point(u+w*.5,t,d),.031,.031,c1);
    const count=Math.ceil(w/.211);
    for(let j=0;j<=count;j++){
      const x=u+w*(j/count-.5);
      beam(n,f.point(x,y,d),f.point(x,y+h,d),.022,.022,c1);
      if(j%2)curl(n,f,x,y+h*.5,d,.116,0,c1);
    }
  });
}

