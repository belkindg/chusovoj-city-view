// Local frames follow the surveyed street side of each plot. Positive depth
// points out of the wall, towards the street. All dimensions are in metres.
import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe, shell } from './plant.js';
import { mix, paint, solid, tone } from './newtown_forms.js';
import { rectangle, rel } from './fox_base_forms.js';

export const timber='#735443',slate='#928e83';
export const iron=paint('#494742'),dark=paint('#39332d');
export function datum(c,r,i){
  const a=r[i],b=r[(i+1)%r.length];
  return wallFrame(a,b,(c.at(...a)+c.at(...b))/2);
}
export const base=f=>f.point(0,0)[1];
export const at=(c,f,u,q,h)=>f.point(u,rel(c,f,u,q)+h,q);
export function obstacle(c,f,l,r,d,q){
  c.collision.insert([rectangle(f,l,r,d,q)]);
}
export function body(c,f,box,h,wall,skin='b',plinth=.12,foot='#7d7769'){
  const ring=rectangle(f,...box);
  c.collision.insert([ring]);
  return solid(c,ring,base(f),h,wall,skin,plinth,foot);
}

// Ridge parallel to the first wall unless the gable faces the street.
export function pitch(c,f,box,h,rise,color,end,across=false,eave=.19,seam=.29){
  const [a,b,d,g]=rectangle(f,...box),e=wallFrame(across?b:a,across?d:b,base(f));
  const L=e.length,W=across?box[1]-box[0]:box[3]-box[2];
  const p=e.point,ink=paint(color),edge=tone(color,.66),r=rise*2/W;
  for(const x of [0,L]){
    c.b.face(p(x,h-.03,0),p(x,h+rise,-W/2),p(x,h-.03,-W),paint(end));
    if(W<9)c.detail(n=>{
      for(let t=.16;t<W-.11;t+=.192){
        const top=h+r*Math.min(t,W-t)-.05,u=x+(x===0?-.014:.014);
        if(top>h)n.quad(p(u,h,-t),p(u,h,-t-.02),
          p(u,top,-t-.02),p(u,top,-t),tone(end,.72));
      }
    });
  }
  const peak=x=>p(x,h+rise,-W/2);
  for(const side of [1,-1]){
    const low=x=>p(x,h-eave*r,side>0?eave:-W-eave);
    const l=-eave,b=L+eave;
    c.b.quad(low(l),low(b),peak(b),peak(l),side>0?ink:tone(ink,.94));
    beam(c.b,low(l),low(b),.086,.118,edge);
    for(const x of [l,b])beam(c.b,low(x),peak(x),.089,.103,edge);
    if(seam)c.detail(n=>{
      for(let x=l+seam/2;x<b;x+=seam)beam(n,low(x),peak(x),.027,.033,tone(ink,.8));
    });
  }
  beam(c.b,peak(-eave),peak(L+eave),.146,.112,tone(ink,1.16));
}
export function lean(c,f,[l,r,d,q],h,rise,color,wall,over=.14){
  const p=f.point,s=(x,v)=>p(x,h+(q-v)*rise/(q-d),v);
  for(const x of [l,r])c.b.face(p(x,h-.035,q),p(x,h-.035,d),s(x,d),paint(wall));
  c.b.quad(p(l,h-.035,d),p(r,h-.035,d),s(r,d),s(l,d),paint(wall));
  c.b.quad(s(l-over,d-over),s(r+over,d-over),s(r+over,q+over),s(l-over,q+over),paint(color));
  for(const v of [d-over,q+over])beam(c.b,s(l-over,v),s(r+over,v),.129,.086,tone(color,.7));
  c.detail(n=>{
    for(let x=l;x<r;x+=.42)beam(n,s(x,d-over),s(x,q+over),.027,.035,tone(color,.71));
  });
}
export function boards(c,f,h,col,start=.12,width=.184){
  c.detail(n=>{
    const count=Math.round(f.length/width),step=f.length/count;
    for(let j=0;j<count;j++){
      const t=.91+.125*Math.sin(j*31.73+h*8);
      plane(n,f,j*step+.007,(j+1)*step-.009,start,h,.014,tone(col,t));
    }
  });
}
export function logs(c,walls,h,color,skip=-1){
  c.detail(n=>{
    for(const [i,f] of walls.entries()){
      if(i===skip)continue;
      const count=Math.round((h-.12)/.224),step=(h-.12)/count;
      for(let j=0;j<count;j++){
        const y=.12+step*(j+.5),ext=(i+j)%2?.153:.036;
        pipe(n,[f.point(-ext,y,-.026),f.point(f.length+ext,y,-.026)],step*.532,
          tone(color,.99+.12*Math.cos(j*5)),8,true);
      }
    }
  });
}
export function inlet(c,f,u,width,height,color){
  const a=u-width/2,b=u+width/2;
  const y=Math.max(...[a,u,b].map(x=>rel(c,f,x,.18)))+.067;
  block(c.b,f,a-.09,b+.09,y-.065,y+height+.078,.005,.145,dark);
  plane(c.b,f,a,b,y,y+height,.16,paint(color));
  c.detail(n=>{
    for(let x=a+.16;x<b-.02;x+=.16)plane(n,f,x-.007,x+.007,y,y+height,.17,tone(color,.62));
    for(const d of [.32,height-.35])block(n,f,a,b,y+d-.041,y+d+.044,.172,.209,tone(color,.81));
    block(n,f,a+.12,a+.17,y+.77,y+1.01,.18,.24,iron);
  });
}
export function flue(c,f,x,d,low,high,light=false){
  const [a,y,z]=f.point(x,0,d);
  shell(c.b,a,z,y+low,y+high,.091,.085,paint(light?'#c6c3b3':'#605450'),8);
  shell(c.b,a,z,y+high-.16,y+high,.098,.1,iron,8);
  shell(c.b,a,z,y+high+.02,y+high+.12,.174,0,dark,8);
}
export function pole(c,f,x,q,light=false){
  const [a,y,b]=at(c,f,x,q,0),p=(h,u=0,v=0)=>f.point(x+u,y-base(f)+h,q+v);
  shell(c.b,a,b,y-.25,y+7.3,.138,.081,paint('#826d57'),7);
  block(c.b,f,x+.035,x+.207,y-base(f)-.12,y-base(f)+1.76,q-.117,q+.117,paint('#aea899'));
  for(const h of [.37,1.28])beam(c.b,p(h,-.143),p(h,.207),.249,.046,iron);
  if(light){
    beam(c.b,p(5.42),p(5.87,0,1.09),.073,.061,iron);
    beam(c.b,p(5.84,0,.91),p(5.87,0,1.51),.24,.127,paint('#bbbcb1'));
  }
  return [1,-1].map(sign=>{
    const h=sign>0?6.37:6.93;
    beam(c.b,p(h),p(h,0,sign*.253),.044,.043,iron);
    beam(c.b,p(h,0,sign*.205),p(h+.116,0,sign*.205),.078,.078,paint('#dedacc'));
    return p(h+.071,0,sign*.205);
  });
}
export function span(c,a,b){
  c.detail(n=>{
    for(let i=0;i<2;i++){
      const sample=t=>{const p=mix(a[i],b[i],t);p[1]-=1.83*t*(1-t);return p;};
      for(let j=0;j<6;j++)beam(n,sample(j/6),sample((j+1)/6),.015,.015,dark);
    }
  });
}

const grass=['#5a722e','#677a37','#837538','#718240','#997f42','#536b32'].map(paint);

// Old mortar, scattered high grass and seed heads, all on the actual ground.
export function verge(c,f,[a,b,d,q],height,count,seed){
  c.detail(n=>{
    let state=seed;
    const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    for(let j=0;j<count;j++){
      const u=a+rand()*(b-a),v=d+rand()*(q-d),h=height*(.29+.69*rand());
      const [x,y,z]=at(c,f,u,v,0),turn=rand()*6.28;
      const color=Math.floor(rand()*6);
      // Low leafy stems occupy the spaces between the taller seed stalks.
      if(height>.78&&j%2===0){
        const r=.32+rand()*.21,dy=h*.31;
        for(let i=0;i<3;i++){
          const t=turn+i*2.09,s=Math.sin(t)*r,g=Math.cos(t)*r;
          n.face([x+g-s*.76,y-.084,z+s+g*.76],[x+g+s*.76,y-.084,z+s-g*.76],
            [x+g*.53,y+dy,z+s*.53],grass[i===0?5:1]);
        }
      }
      for(let i=0;i<6;i++){
        const t=turn+i*2.4,s=Math.sin(t),g=Math.cos(t);
        const l=.072+rand()*.29,w=.017+rand()*.057;
        const a=x+g*l,e=z+s*l;
        n.face([a-s*w,y-.092,e+g*w],[a+s*w,y-.092,e-g*w],
          [a+g*.172,y+h*(.51+rand()*.55),e+s*.172],grass[(color+i%3)%6]);
      }
      if(rand()<.18){
        const v=y+h*1.19;
        n.face([x-.024,y-.08,z],[x+.021,y-.08,z+.014],[x+.04,v,z],grass[1]);
        n.face([x-.024,v-.054,z],[x+.082,v-.062,z],[x+.061,v+.104,z+.04],paint('#c5b28b'));
      }
    }
  });
}
