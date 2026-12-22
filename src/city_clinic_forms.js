import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, metal, trim, shadow, mix, xz } from './newtown_forms.js';

export const blue=paint('#224996'),snow=paint('#e5e8e6'),pitch=paint('#42454a'),pale=paint('#c7c3b5');
export const point=(c,p,lift=0)=>[p[0],c.at(...p)+lift,p[1]];
export const baseOf=(c,ring)=>ring.reduce((v,p)=>v+c.at(...p),0)/ring.length;
export const box=(f,a,b,t=0,d=1)=>[xz(f.point(a,0,t)),xz(f.point(b,0,t)),xz(f.point(b,0,d)),xz(f.point(a,0,d))];

// Short strips follow a lane without subdividing its full length in both axes.
export function walk(c,path,w,col,lift=.067){
  const strips=path.slice(1).map((p,i)=>wallFrame(path[i],p,0));
  const closed=path[0].every((q,i)=>q===path[path.length-1][i]);
  const corners=path.map(([x,z],i)=>{
    const a=strips[i-1]??(closed?strips.at(-1):strips[0]);
    const b=strips[i]??(closed?strips[0]:strips.at(-1));
    const factor=w*.5/Math.max(.63,1+a.nx*b.nx+a.nz*b.nz);
    return [-1,1].map(s=>[x+s*factor*(a.nx+b.nx),z+s*factor*(a.nz+b.nz)]);
  });
  for(let i=1;i<path.length;i++){
    const n=Math.ceil(strips[i-1].length/2.1);
    const at=(s,q)=>point(c,mix(corners[i-1][q],corners[i][q],s/n),lift);
    for(let j=0;j<n;j++)c.paving.quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),paint(col));
  }
}

export function gate(c,f,u,width,h,col,base=.13){
  const l=u-width/2,r=u+width/2,fill=paint(col);
  for(const s of [l,u,r]){
    const [x,y,z]=f.point(s,0,.15);
    base=Math.max(base,c.at(x,z)-y+.124);
  }
  block(c.b,f,l-.115,r+.115,base-.09,base+h+.17,-.04,.092,shadow);
  block(c.b,f,l,r,base,base+h,.085,.142,fill);
  plane(c.b,f,u-.035,u+.035,base,base+h,.152,shadow);
  c.detail(b=>{
    for(let i=l+.18;i<r;i+=.21)plane(b,f,i,i+.026,base+.04,base+h-.065,.155,tone(fill,.65));
    for(const side of [-1,1]){
      const post=u+side*(width*.25);
      for(const y of [base+.34,base+h-.36]){
        block(b,f,post-width*.239,post+width*.239,y,y+.06,.148,.18,tone(fill,.76));
      }
      const g=u+side*.15;
      block(b,f,g-.023,g+.023,base+.89,base+1.23,.148,.225,metal);
    }
  });
}

export function pole(c,p,angle,h=6.65){
  const x=Math.cos(angle),z=Math.sin(angle);
  const a=point(c,p,-.17),q=(s,r)=>[a[0]+s*x,a[1]+r,a[2]+s*z];
  beam(c.b,a,q(0,h),.16,.16,paint('#a5a19a'));
  beam(c.b,q(0,h-.51),q(.45,h+.16),.08,.08,metal);
  beam(c.b,q(.45,h+.16),q(1.05,h+.33),.08,.08,metal);
  beam(c.b,q(1.03,h+.32),q(1.82,h+.36),.32,.16,metal);
  beam(c.b,q(1.12,h+.24),q(1.74,h+.27),.24,.105,trim);
}

export function aircon(c,f,u,y){
  block(c.b,f,u-.45,u+.45,y,y+.59,.085,.44,trim);
  plane(c.b,f,u-.315,u+.1,y+.10,y+.51,.458,metal);
  c.detail(b=>{
    for(let j=0;j<7;j++)plane(b,f,u-.316,u+.11,y+.12+j*.055,y+.139+j*.055,.464,pale);
    for(const q of [-.34,.34])block(b,f,u+q-.028,u+q+.028,y-.063,y,-.05,.433,metal);
  });
}

export function flag(c,f,u,y,d,scale){
  const w=scale;
  beam(c.b,f.point(u,y,d),f.point(u,y+2.5*w,d+.26*w),.046,.046,metal);
  const edge=(t,h)=>f.point(u+t*1.2*w,y+w*(2.35-h-.15*t),d+w*(.24+.12*Math.sin(6*t)));
  [snow,blue,paint('#ad4237')].forEach((fill,i)=>{
    for(let j=0;j<4;j++)c.b.quad(edge(j*.25,i*.26),edge((j+1)*.25,i*.26),
      edge((j+1)*.25,(i+1)*.26),edge(j*.25,(i+1)*.26),fill);
  });
}

export function canopy(c,f,u,width,postY,top,reach,bg=blue){
  const b=c.b,p=f.point,l=u-width/2,r=u+width/2,a=reach+.28;
  const high=top+width*.105,fill=paint(bg);
  b.quad(p(l,top,-.03),p(l,top,a),p(u,high,a),p(u,high,-.03),fill);
  b.quad(p(u,high,-.03),p(u,high,a),p(r,top,a),p(r,top,-.03),fill);
  b.face(p(l,top,a),p(u,high,a),p(r,top,a),fill);
  block(b,f,l,r,top-.135,top,-.023,a,fill);
  for(const x of [l+.35,r-.35]){
    beam(b,p(x,postY,reach),p(x,top,reach),.125,.125,trim);
    beam(b,p(x,top-.58,reach),p(x,top,reach-.56),.063,.066,trim);
  }
  c.detail(n=>{
    for(const x of [l,r]){
      beam(n,p(x,top+.04,a),p(u,high+.04,a),.068,.081,trim);
      beam(n,p(x,top,-.08),p(x,top,a+.03),.079,.087,tone(fill,.72));
    }
  });
}

export function fence(c,a,b,h,kind='wood',fill='#8c7e69',obstacle=true){
  const frame=wallFrame(a,b,0),p=frame.point;
  if(frame.length<.2)return;
  const concrete=kind==='slab',steel=kind==='steel',bars=kind==='bars';
  const pieces=Math.ceil(frame.length/(concrete?3.35:2.56)),step=frame.length/pieces;
  if(obstacle)c.collision.insert([box(frame,0,frame.length,-.05,.05)]);
  const main=paint(fill),edge=tone(main,.69);
  for(let i=0;i<pieces;i++){
    const s=i*step,t=(i+1)*step,y0=c.at(...xz(p(s,0))),y1=c.at(...xz(p(t,0))),y=(y0+y1)/2;
    const color=steel&&i%4===1?blue:main;
    if(concrete||steel){
      const height=y+h;
      block(c.b,frame,s,t,Math.min(y0,y1)-.08,height,-.049,.049,color);
      if(concrete){
        block(c.b,frame,s,t,height-.105,height,-.097,.097,edge);
        c.detail(n=>{
          const w=step/4;
          for(let row=0;row<3;row++)for(let j=0;j<4;j++){
            const u=s+j*w+w/2,v=height-.45-.62*row;
            const ctr=p(u,v,.108);
            const corners=[[u-.46*w,v-.27],[u+.46*w,v-.27],[u+.46*w,v+.27],[u-.46*w,v+.27]];
            for(let k=0;k<4;k++)n.face(ctr,p(...corners[k],.05),p(...corners[(k+1)%4],.05),color);
          }
        });
      }else c.detail(n=>{
        for(let u=s+.13;u<t;u+=.19)plane(n,frame,u,u+.018,Math.min(y0,y1),height,.059,tone(color,.79));
      });
    }else{
      for(const k of [.25,h-.2])beam(c.b,p(s,y0+k),p(t,y1+k),.062,.066,edge);
      c.detail(n=>{
        const spacing=bars?.142:.207;
        for(let x=s+spacing*.5;x<t;x+=spacing){
          const z=y0+(y1-y0)*(x-s)/step,w=bars?.014:.067;
          const high=z+h+(bars?.035:.051*Math.sin(x*2.31));
          block(n,frame,x-w,x+w,z+.075,high,-.015,.022,main);
        }
      });
    }
    const m=concrete?.095:.055;
    block(c.b,frame,s-m,s+m,y0-.18,y0+h+.02,-m,m,edge);
  }
}

export function boarded(c,f,lo,hi,col){
  c.detail(b=>{
    const color=tone(col,.68);
    for(let u=.14;u<f.length;u+=.165)plane(b,f,u,u+.014,lo,hi,.017,color);
  });
}

export function roofVent(c,f,u,y,d=-1.7){
  const p=f.point;
  beam(c.b,p(u,y,d),p(u,y+.67,d),.29,.29,metal);
  block(c.b,f,u-.245,u+.245,y+.63,y+.74,d-.24,d+.24,pale);
}
