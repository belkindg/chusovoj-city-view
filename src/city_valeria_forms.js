// Dimensions are in metres. Each plot starts on the surveyed street edge,
// with positive depth towards the road and separate walk footprints.
import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe, shell } from './plant.js';
import { mix, paint, solid, tone } from './newtown_forms.js';
import { apron, point, rectangle, rel } from './fox_base_forms.js';

export const charcoal=paint('#3c3935'),iron=paint('#5b5a53'),snow=paint('#e9e6da');
export const base=f=>f.point(0,0)[1];
export const on=(c,f,u,d,h=0)=>f.point(u,rel(c,f,u,d)+h,d);
export function plot(c,ring,i){
  const a=ring[i],b=ring[(i+1)%ring.length];
  return wallFrame(a,b,(c.at(...a)+c.at(...b))*.5);
}
export function occupy(c,f,l,r,d,q){
  const ring=rectangle(f,l,r,d,q);
  c.collision.insert([ring]);
  return ring;
}
export function shellWalls(c,f,box,h,color,material='plaster',plinth=.18,stone='#817969'){
  const r=occupy(c,f,...box);
  return solid(c,r,base(f),h,color,material,plinth,stone);
}
export function patch(c,f,points,color='#9c907f',lift=.058){
  apron(c,points.map(([u,d])=>point(f,u,d)),color,lift);
}
export function clapboard(c,g,y,h,col,pitch=.153){
  c.detail(n=>{
    for(let v=y;v<h-.02;v+=pitch)plane(n,g,0,g.length,v,v+.013,.012,tone(col,.69));
  });
}
export function planks(c,g,y,h,col,pitch=.148){
  c.detail(n=>{
    const count=Math.ceil(g.length/pitch);
    for(let i=0;i<count;i++){
      const shade=.95+.134*Math.cos(i*13.83+y);
      plane(n,g,g.length*i/count+.006,g.length*(i+1)/count-.006,y,h,.016,tone(col,shade));
    }
  });
}

// Rails follow the terrain at every post. The gaps between the boards are real.
export function yardFence(c,f,a,b,h,col,spacing=.146,rail=false){
  const g=wallFrame(point(f,...a),point(f,...b),base(f)),len=g.length;
  const sample=(u,y,d=0)=>on(c,g,u,d,y);
  const m=Math.ceil(len/2.26),wood=paint(col);
  for(let j=0;j<=m;j++){
    const u=j*len/m;
    beam(c.b,sample(u,-.1),sample(u,h+.044),.094,.094,tone(wood,.72));
    if(j)for(const v of [.27,h-.19])beam(c.b,sample((j-1)*len/m,v),sample(u,v),.068,.087,wood);
  }
  if(rail)return;
  c.detail(n=>{
    const count=Math.round(len/spacing),step=len/count,w=step*(spacing<.15 ? .387 : .289);
    for(let i=0;i<count;i++){
      const u=(i+.5)*step,y=rel(c,g,u,0),top=h+.035*Math.sin(i*4.1);
      plane(n,g,u-w,u+w,y+.045,y+top,.052,tone(wood,.89+.14*Math.cos(i*1.42)));
    }
  });
}
export function scrub(c,f,[l,r,d,q],h,count,seed=47){
  c.detail(n=>{
    let s=seed;
    const random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    const colors=['#607337','#607533','#758542','#878745','#887c46','#51632d'].map(paint);
    for(let i=0;i<count;i++){
      const x=l+random()*(r-l),z=d+random()*(q-d),[u,y,v]=on(c,f,x,z);
      const height=h*(.3+.71*random()),t=random()*6.28,index=Math.floor(random()*6);
      for(let j=0;j<6;j++){
        const a=t+2.4*j,A=Math.cos(a),B=Math.sin(a),w=.028+random()*.066,p=.055+random()*.27;
        const ax=u+A*p,az=v+B*p;
        n.face([ax-B*w,y-.057,az+A*w],[ax+B*w,y-.057,az-A*w],
          [ax+A*.17,y+height*(.41+random()*.69),az+B*.17],colors[(index+j%2)%6]);
      }
      if(h>.65&&i%4===0){
        n.face([u-.024,y,v],[u+.02,y,v-.02],[u+.012,y+height+.07,v+.003],colors[0]);
        n.face([u-.061,y+height-.012,v],[u+.09,y+height-.01,v+.02],[u+.04,y+height+.13,v],paint('#bba067'));
      }
    }
  });
}
export function post(c,f,u,d,light=false){
  const p=(h,x=0,z=0)=>on(c,f,u+x,d+z,h);
  const [x,y,z]=p(0);
  if(light){
    block(c.b,f,u-.104,u+.104,y-base(f)-.23,y-base(f)+8.3,d-.114,d+.114,paint('#999385'));
    beam(c.b,p(7.82),p(8.54,0,1.49),.062,.067,iron);
    beam(c.b,p(8.48,0,1.27),p(8.56,0,2.04),.31,.15,iron);
    beam(c.b,p(8.4,0,1.34),p(8.49,0,2.01),.286,.057,snow);
  }else{
    shell(c.b,x,z,y-.24,y+7.55,.137,.073,paint('#7e6651'),8);
    beam(c.b,p(-.19,.127),p(1.84,.127),.21,.216,paint('#ada898'));
    for(const v of [.51,1.47])beam(c.b,p(v,-.136),p(v,.25),.255,.047,charcoal);
  }
  return [6.58,7.09].map((v,i)=>{
    const d=i ? .19 : -.19;
    beam(c.b,p(v),p(v,0,d),.047,.042,iron);
    beam(c.b,p(v,0,d),p(v+.112,0,d),.079,.079,snow);
    return p(v+.08,0,d);
  });
}
export function wires(c,a,b,sag=.36){
  c.detail(n=>{
    for(let k=0;k<a.length;k++){
      const pt=t=>{const x=mix(a[k],b[k],t);x[1]-=4*sag*t*(1-t);return x;};
      for(let j=0;j<8;j++)beam(n,pt(j/8),pt((j+1)/8),.017,.017,charcoal);
    }
  });
}
export function logs(c,f,u,d,size=1){
  const y=rel(c,f,u,d);
  c.detail(n=>{
    for(let j=0;j<7;j++){
      const count=12-Math.floor(j*.66);
      for(let i=0;i<count;i++){
        const x=u+size*(i-(count-1)/2)*.205,h=y+size*(.101+j*.172);
        const a=f.point(x,h,d+size*(.49+.125*Math.cos(i*j+i))),
          b=f.point(x,h,d-size*(.54+.074*Math.cos(i+j)));
        pipe(n,[a,b],.103*size,tone('#856340',.77+.23*Math.sin(i*13+j)),7);
        for(const s of [1,-1]){
          const p=s>0?a:b;
          const v=p[1]-base(f);
          pipe(n,[p,f.point(x,v,d+(s>0?size*(.49+.125*Math.cos(i*j+i)):-size*(.54+.074*Math.cos(i+j)))+.019*s)],
            .083*size,tone('#c39d66',.93+.143*Math.cos(i+5*j)),7,true);
        }
      }
    }
  });
  occupy(c,f,u-size*1.22,u+size*1.22,d-size*.61,d+size*.62);
}
