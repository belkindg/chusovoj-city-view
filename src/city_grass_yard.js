// Coordinates from the old foundations. U along the street, V into the yard.
// Each edge samples the actual ground, including the steep drop in Nevsky Lane.
import { wallFrame } from './architecture.js';
import { beam, shell } from './plant.js';
import { mix, pad, paint, tone, xz } from './newtown_forms.js';

export function yard(c,r,i){
  const f=wallFrame(r[i],r[(i+1)%r.length],0);
  const pt=(u,v)=>xz(f.point(u,0,-v)),at=(u,v)=>c.at(...pt(u,v));
  const P=(u,v,h=0)=>f.point(u,at(u,v)+h,-v);
  const region=pts=>pts.map(p=>pt(...p));
  const box=(a,b,v,w)=>region([[a,v],[b,v],[b,w],[a,w]]);
  const fill=(pts,color,lift)=>pad(c,region(pts),color,lift);
  const line=(a,b)=>wallFrame(pt(...a),pt(...b),0);
  const stop=(a,b,d=.071)=>{
    const g=line(a,b),L=g.length;
    c.collision.insert([[[0,d],[L,d],[L,-d],[0,-d]].map(([u,v])=>xz(g.point(u,0,v)))]);
  };
  return {f,pt,at,P,region,box,fill,line,stop};
}

export function herbs(c,s,A,B,count,width,h){
  const f=s.line(A,B),hues=['#69793d','#8a9656','#9f9d55','#b4a46b','#768242','#5b6d3a'].map(paint);
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const [x,,z]=f.point(f.length*((i*.618034+.07)%1),0,width*Math.sin(13.83*i+.41));
      const y=c.at(x,z)-.014,size=h*(.75+.33*Math.sin(i*7.13));
      for(let j=0;j<5;j++){
        const a=i*4.23+j*1.26,dx=Math.cos(a),dz=Math.sin(a),r=size*(.24+.05*j);
        n.face([x-.049*dz,y,z+.049*dx],[x+.049*dz,y,z-.049*dx],[x+r*dx,y+size*(1-.094*j),z+r*dz],hues[(i*7+j)%6]);
      }
      if(i%3===2){
        const a=[x+.066,y+size,z-.054],b=[x+.1,y+size*1.32,z-.07];
        n.face([x-.011,y,z],[x+.011,y,z],b,hues[2]);
        n.face([a[0]-.032,a[1],a[2]],[a[0]+.033,a[1],a[2]],b,paint('#dac38c'));
      }
    }
  });
}

export function track(c,s,points,width,color='#aea182'){
  // Mitred bends leave the narrow footpath continuous on the slopes.
  const p=points.map((q,i)=>{
    const [a,b]=points[Math.max(i-1,0)],[d,e]=points[Math.min(i+1,points.length-1)];
    const r=width*.5/Math.hypot(d-a,e-b);
    return [-1,1].map(k=>[q[0]+(b-e)*k*r,q[1]+(d-a)*k*r]);
  });
  for(let i=1;i<p.length;i++)s.fill([p[i-1][0],p[i][0],p[i][1],p[i-1][1]],color,.049);
}

export function sheetFence(c,s,A,B,height,color){
  const {P}=s,p=t=>mix(A,B,t);
  const bays=Math.ceil(s.line(A,B).length/2.66),base=paint(color);
  s.stop(A,B);
  for(let i=0;i<=bays;i++){
    const a=p(i/bays);
    beam(c.b,P(...a,-.12),P(...a,height+.044),.097,.097,tone(base,.56));
    if(i===bays)break;
    const b=p((i+1)/bays);
    c.b.quad(P(...a,.036),P(...b,.036),P(...b,height),P(...a,height),tone(base,1-.061*(i%3)));
    beam(c.b,P(...a,height),P(...b,height),.045,.051,tone(base,.65));
    c.detail(n=>{
      const f=s.line(a,b),L=f.length,h0=s.at(...a),h1=s.at(...b);
      for(const y of [.32,height-.32])beam(n,f.point(0,h0+y,-.047),f.point(L,h1+y,-.047),.044,.052,paint('#5b4942'));
      for(let x=.086;x<L;x+=.127){
        const h=h0+(h1-h0)*x/L;
        n.quad(f.point(x,h+.047),f.point(x+.032,h+.047,.024),f.point(x+.032,h+height,.024),f.point(x,h+height),tone(base,1.37));
        n.quad(f.point(x+.032,h+.047,.024),f.point(x+.047,h+.047),f.point(x+.047,h+height),f.point(x+.032,h+height,.024),tone(base,.47));
      }
    });
  }
}

const concrete=paint('#a49e90'),iron=paint('#575954'),pale=paint('#ece9d6');
function lightPole(c,s,u,v){
  const {P}=s,[x,y,z]=P(u,v);
  c.collision.insert([s.box(u-.112,u+.112,v-.112,v+.112)]);
  shell(c.b,x,z,y-.23,y+8.34,.145,.096,concrete,8);
  for(const h of [1.14,1.63])shell(c.b,x,z,y+h,y+h+.27,.145,.144,pale,8);
  beam(c.b,P(u,v,6.68),P(u,v-1.41,7.53),.077,.069,iron);
  beam(c.b,P(u,v-1.25,7.47),P(u,v-1.94,7.76),.25,.102,concrete);
  beam(c.b,P(u,v-1.37,7.48),P(u,v-1.9,7.7),.185,.067,pale);
  for(const h of [7.76,8.17]){
    beam(c.b,P(u,v-.39,h),P(u,v+.39,h),.069,.059,iron);
    for(const d of [-.31,.31])beam(c.b,P(u,v+d,h),P(u,v+d,h+.123),.088,.086,paint('#3b3931'));
  }
}

// Near and far signs face oncoming traffic. The yellow/white markings
// fit the six metre stretch of pavement next to the garden on Naberezhnaya.
export function crossing(c,s,u,v,slope,pole){
  const k=1/Math.hypot(1,slope);
  const uv=(a,b)=>[u+k*(a-b*slope),v+k*(b+a*slope)];
  for(let j=-6;j<=6;j++){
    const h=.44*j;
    s.fill([uv(-1.7,h-.185),uv(1.7,h-.185),uv(1.7,h+.185),uv(-1.7,h+.185)],j%2?'#ebcd63':'#eeeada',.103);
  }
  lightPole(c,s,...pole);
  for(const side of [-1,1]){
    const [a,b]=uv(-2.15*side,4.44*side),y=s.at(a,b);
    const p=(w,h,d)=>s.f.point(a-side*(d+slope*w)*k,y+h,-b-side*(w-slope*d)*k);
    beam(c.b,p(0,-.1,0),p(0,3.28,0),.077,.077,concrete);
    c.collision.insert([s.box(a-.053,a+.053,b-.053,b+.053)]);
    // Both faces of the sign are visible on the 2025 drive along the river.
    for(const face of [-1,1]){
      const Q=(w,h,d)=>p(w,2.78+h,face*(.042+d));
      const square=(w,d,col)=>c.b.quad(Q(-w,-w,d),Q(w,-w,d),Q(w,w,d),Q(-w,w,d),paint(col));
      for(const direction of [-1,1]){
        const a=direction*.467;
        c.b.quad(Q(a,-.467,-.008),Q(a,.467,-.008),Q(a,.467,.012),Q(a,-.467,.012),iron);
      }
      square(.467,-.008,'#85857e');square(.467,.012,'#cbdf47');square(.388,.023,'#215d9b');
      c.b.face(Q(-.34,-.239,.033),Q(.34,-.239,.033),Q(0,.345,.033),pale);
      c.detail(n=>{
        for(const h of [-.3,.3])beam(n,Q(-.34,h,-.021),Q(.34,h,-.021),.032,.053,iron);
        const ink=paint('#292927');
        for(const [x,z,e,t]of [[-.061,.064,.038,-.063],[.038,-.063,.137,-.178],[.02,-.059,-.075,-.178],[-.046,.026,-.14,-.069],[-.038,.026,.088,-.01]]){
          beam(n,Q(x,z,.049),Q(e,t,.049),.044,.04,ink);
        }
        const [x,h,z]=Q(-.071,.126,.048);
        shell(n,x,z,h-.043,h+.041,.041,.04,ink,7);
        for(let i=-2;i<=2;i++)beam(n,Q(i*.093-.029,-.208,.05),Q(i*.093+.028,-.208,.05),.023,.019,ink);
      });
    }
  }
}
