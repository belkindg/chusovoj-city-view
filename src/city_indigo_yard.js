import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,pad,frames,atHeight} from './newtown_forms.js';
import {point,grade,datum} from './old_inner_forms.js';
import {close,plot} from './city_indigo_detail.js';

const red='#a44e42', blue='#35526b', net='#516473', wood='#957559';

function mesh(c,a,b,h){
  const f=wallFrame(a,b,0),n=Math.ceil(f.length/2.688),w=f.length/n;
  close(c,f,0,f.length,-.044,.044);
  for(let j=0;j<=n;j++){
    const x=j*w,y=grade(c,f,x);
    block(c.b,f,x-.043,x+.043,y-.23,y+h,-.044,.044,paint(blue));
    if(!j)continue;
    const s=x-w,g=grade(c,f,s);
    const q=(t,z)=>f.point(s+w*t,g+(y-g)*t+z);
    for(const z of [.177,1.204,h])beam(c.b,q(0,z),q(1,z),.042,.048,paint(net));
    c.detail(l=>{
      for(let i=1;i<6;i++){
        const t=i/6,k=.003;
        l.quad(q(t-k,.19),q(t+k,.19),q(t+k,h),q(t-k,h),paint(net));
      }
      for(let z=.43;z<h;z+=.43)l.quad(q(0,z),q(1,z),q(1,z+.016),q(0,z+.016),paint(net));
    });
  }
}

function hoop(c,f){
  const u=f.length/2,y=grade(c,f,u)+.125,col=paint('#efeada');
  const p=(l,h,d)=>f.point(u+l,y+h,d);
  beam(c.b,p(0,0,-.388),p(0,3.665,-.388),.128,.132,paint(blue));
  beam(c.b,p(0,3.665,-.388),p(0,3.665,-1.274),.113,.127,paint(blue));
  beam(c.b,p(0,3.225,-.388),p(0,3.663,-1.103),.071,.071,paint(blue));
  block(c.b,f,u-.912,u+.912,y+2.973,y+4.031,-1.346,-1.233,col);
  plane(c.b,f,u-.325,u+.325,y+3.041,y+3.56,-1.364,paint(red));
  plane(c.b,f,u-.279,u+.279,y+3.085,y+3.513,-1.374,col);
  const rim=(j,h=3.071,r=.234)=>p(r*Math.sin(j*Math.PI/6),h,r*Math.cos(j*Math.PI/6)-1.607);
  for(let i=0;i<12;i++){
    beam(c.b,rim(i),rim(i+1),.031,.029,paint(red));
    if(i%2===0)c.detail(b=>beam(b,rim(i),rim(i+1,2.755,.17),.012,.013,col));
  }
  // Low goal under the backboard, open towards the playing area.
  for(const l of [-1.53,1.53]){
    beam(c.b,p(l,-.05,-1.296),p(l,2.021,-1.296),.097,.098,col);
    beam(c.b,p(l,2.021,-1.296),p(l,2.021,-.33),.067,.064,paint(blue));
    close(c,f,u+l-.049,u+l+.049,-1.362,-.325);
  }
  close(c,f,u-.075,u+.075,-.475,-.294);
  beam(c.b,p(-1.547,2.021,-1.296),p(1.547,2.021,-1.296),.103,.097,col);
}

// The dark court and adjoining hardstand are visible on the overhead view.
// Its axes follow the fence, almost parallel to the two teaching wings.
export function stationCourt(c,f){
  const at=(u,v)=>point(f,u,-v);
  const [l,r,a,b]=[-54.966,-24.456,-15.708,2.769];
  const u=(l+r)/2,v=(a+b)/2;
  pad(c,plot(f,l-.41,r+5.491,a-.513,b+.514),'#736d65',.081);
  pad(c,plot(f,r+5.417,r+11.688,a-.515,-2.875),'#696968',.082);
  pad(c,plot(f,l,r,a,b),'#524f56',.112);
  pad(c,plot(f,l+1.27,r-1.27,a+1.738,b-1.738),'#444c5b',.142);
  pad(c,plot(f,-18.366,-15.516,-3.32,31.748),'#b2a58f',.069);
  pad(c,plot(f,-17.431,-4.282,28.293,30.753),'#b0a38d',.074);
  const color=paint('#d5d2c1');
  function stripe(x,z,y,t,w=.076){
    const nx=t-z,nz=x-y,len=Math.hypot(nx,nz),off=w*.5/len;
    const p=(q,h)=>{
      const pos=at(x+(y-x)*q+nx*off*h,z+(t-z)*q+nz*off*h);
      return atHeight(pos,c.at(...pos)+.174);
    };
    const n=Math.ceil(len/2.35);
    for(let k=0;k<n;k++)c.paving.quad(p(k/n,-1),p(k/n,1),p((k+1)/n,1),p((k+1)/n,-1),color);
  }
  const arc=(x,z,r,a,b,n)=>{
    const t=i=>[x+Math.cos(a+(b-a)*i/n)*r,z+Math.sin(a+(b-a)*i/n)*r];
    for(let j=0;j<n;j++)stripe(...t(j),...t(j+1));
  };
  const pi=Math.PI;
  stripe(u,v-7.5,u,v+7.5);
  arc(u,v,1.824,0,2*pi,24);
  for(const s of [-1,1]){
    const x=u+s*14,dir=s>0?pi:0;
    stripe(x,v-7.5,x,v+7.5);
    stripe(u-14,v+7.5*s,u+14,v+7.5*s);
    for(const d of [-1,1])stripe(x,v+d*2.44,x-5.776*s,v+d*2.44);
    stripe(x-5.776*s,v-2.44,x-5.776*s,v+2.44);
    arc(x-5.776*s,v,1.797,dir-pi/2,dir+pi/2,14);
    arc(x-1.126*s,v,6.708,dir-pi/2,dir+pi/2,24);
  }
  const walls=frames(plot(f,l,r,a,b),0);
  hoop(c,walls[1]);
  hoop(c,walls[3]);
  mesh(c,at(l,a),at(r,a),2.433);
  mesh(c,at(l,b),at(r,b),2.433);
  mesh(c,at(l,a),at(l,b),3.911);
  mesh(c,at(r,a),at(r,b-2.076),3.911);
  for(const x of [-43.616,-39.263]){
    const h=grade(c,f,x,-b-1.3);
    for(const d of [-1.287,1.287])block(c.b,f,x+d-.07,x+d+.07,h-.08,h+.463,-b-1.481,-b-1.128,paint(blue));
    for(const z of [1.123,1.294,1.465])block(c.b,f,x-1.716,x+1.716,h+.446,h+.504,-b-z-.075,-b-z+.075,paint(wood));
    close(c,f,x-1.72,x+1.72,-b-1.531,-b-1.046);
  }
}

// The two greenhouse outlines now read as planting plots. Avoid a solid shell:
// leave the centre aisle open and only trace the surviving frame in bays.
export function beds(c,r,east){
  const [f,end]=frames(r,datum(c,r)),L=f.length,D=end.length;
  pad(c,r,'#847957',.066);
  const y=(u,v)=>grade(c,f,u,-v);
  const p=(u,v,t)=>f.point(u,y(u,v)+t,-v);
  const col=paint(east?'#817b69':'#736f5f'),bed=paint('#635239');
  for(const v of [.228,D-.228]){
    for(let i=0;i<8;i++){
      const u=.154+i*(L-.154)/8,x=.154+(i+1)*(L-.154)/8;
      beam(c.b,p(u,v,.13),p(x,v,.13),.164,.294,col);
    }
    close(c,f,.151,L-.031,-v-.078,-v+.078);
  }
  for(const v of [1.147,D-1.13]){
    const n=east?4:3;
    for(let j=0;j<n;j++){
      const step=(L-1.393)/n,a=.827+j*step,b=a+step-.404;
      const e=v-.633,g=v+.633;
      pad(c,plot(f,a,b,e,g),bed,.138);
      for(const z of [e,g])beam(c.b,p(a,z,.167),p(b,z,.167),.085,.167,paint(wood));
      for(const x of [a,b])beam(c.b,p(x,e,.167),p(x,g,.167),.079,.163,paint(wood));
      for(let u=a+.276;u<b-.094;u+=.499){
        const z=v+.233*Math.sin(8*u),h=.354+.108*Math.cos(5*u);
        const ink=tone('#51672f',.913+.129*Math.sin(u));
        c.b.face(p(u-.23,z-.346,.129),p(u+.251,z+.296,.129),p(u,z,h+.19),ink);
        c.b.face(p(u+.176,z-.24,.12),p(u-.233,z+.199,.12),p(u,z,h+.16),ink);
      }
    }
  }
  const n=east?6:3,step=(L-.154)/8;
  for(let j=0;j<=n;j++){
    const x=.154+step*j;
    for(const v of [.228,D-.228]){
      const h=east||j<2?1.753:.834;
      beam(c.b,p(x,v,.095),p(x,v,h),.087,.088,col);
      if(east||j<2)beam(c.b,p(x,v,h),p(x,D/2,2.573),.08,.076,col);
      if(j>0&&east)beam(c.b,p(x-step,v,h),p(x,v,h),.082,.074,col);
    }
    if(east&&j>0)beam(c.b,p(x-step,D/2,2.573),p(x,D/2,2.573),.086,.083,col);
  }
}
