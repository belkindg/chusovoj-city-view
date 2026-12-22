// In the site plans u runs along the chosen rim and d is negative in the yard.
// For open structures register the solids, leaving gaps and rooms walkable.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {mix,pad,paint,tone,surface} from './newtown_forms.js';
import {grade,point,strip} from './old_inner_forms.js';

const wood='#725139',stone='#beb4a1';
const timber=['#6a503e','#967653','#815f43','#72543c','#91725c','#5d4d42'];
const weeds=['#768441','#89934c','#76743f','#64743a','#a89e54'];
const frac=t=>t-Math.floor(t);
const noise=i=>frac(Math.sin(i*93.197+7.31)*11233.01);

export function plot(c,f){
  const Y=f.point(0,0)[1],g=(u,d)=>grade(c,f,u,d);
  const line=([u,d],[v,e])=>wallFrame(point(f,u,d),point(f,v,e),Y);
  const at=([u,d,h])=>f.point(u,h,d);
  const area=(l,r,a,b)=>c.collision.insert([strip(f,l,r,a,b)]);
  const patch=(l,r,a,b,col='#796956',lift=.064)=>pad(c,strip(f,l,r,a,b),col,lift);
  const bar=(a,b,w=.16,h=w,col=wood)=>beam(c.b,at(a),at(b),w,h,paint(col));
  function post(u,d,y,w=.17,col=wood){
    bar([u,d,g(u,d)-.13],[u,d,y],w,w,col);
    area(u-w/2,u+w/2,d+w/2,d-w/2);
  }
  // Distinct wall heights follow the breaks along a run. Leave the broken
  // ends exposed, with textured material on both sides and a lighter top.
  function masonry(a,b,profile,w=.4,col=stone,mat='stone'){
    const q=line(a,b),n=q.length,r=w/2;
    for(const [j,[stop,top]]of profile.entries()){
      // Detail batches run after all the wall sections have been assembled.
      const l=j?profile[j-1][0]:0,v=stop||n;
      const low=Math.min(grade(c,q,l),grade(c,q,v))-.24;
      if(top!=null){
        block(c.b,q,l,v,low,top,-r,r,tone(col,.77));
        for(const k of [-1,1]){
          surface(c[mat],q,l,v,low,top-.022,k*(r+.006),tone(col,j%2?.96:1));
          plane(c.stone,q,l,v,low,Math.min(top-.1,.32),k*(r+.014),paint('#8a8173'));
        }
        block(c.b,q,l-.009,v+.009,top-.051,top+.01,-r-.012,r+.012,tone(col,1.1));
        c.collision.insert([strip(q,l,v,r,-r)]);
        const count=Math.ceil((v-l)/.43);
        c.detail(batch=>{
          for(let i=0;i<count;i++){
            const left=l+(v-l)*i/count,right=l+(v-l)*(i+1)/count;
            const t=noise(j*37+i+top);
            if(t>.69)continue;
            block(batch,q,left+.018,right-.014,top,top+.028+t*.14,-r+.035,r-.027,tone(col,.78+t*.57));
          }
        });
      }
    }
  }
  // The bottom courses are set into the slope. Above them each timber
  // projects a different distance beyond the joint.
  function logs(a,b,top,col=wood,bottom=.27){
    const q=line(a,b),n=q.length;
    const low=Math.min(grade(c,q,0),grade(c,q,n))-.22;
    block(c.b,q,0,n,low,bottom,-.132,.132,paint('#7c6f60'));
    const rows=Math.max(1,Math.round((top-bottom)/.206)),h=(top-bottom)/rows;
    for(let j=0;j<rows;j++){
      const z=(j%2?.09:.18)+noise(15*j+top)*.081,y=bottom+j*h;
      const t=.105+.019*noise(j+8);
      block(c.b,q,-z,n+z,y,y+h-.008,-t,t,tone(col,.77+.45*noise(j+2*top)));
      c.detail(batch=>{
        for(const d of [-1,1])plane(batch,q,-z,n+z,y-.009,y+.022,d*t,paint('#473a31'));
        for(const x of [-z-.004,n+z+.004]){
          const end=(dh,d)=>q.point(x,y+dh,d);
          batch.quad(end(.014,-t*.89),end(.014,t*.89),end(h-.014,t*.89),end(h-.014,-t*.89),tone(col,1.34));
        }
      });
    }
    c.collision.insert([strip(q,0,n,.14,-.14)]);
  }
  function planks(a,b,top,col=wood,broken=false){
    const q=line(a,b),n=q.length,k=Math.ceil(n/.178),low=Math.min(grade(c,q,0),grade(c,q,n))-.16;
    block(c.b,q,0,n,low,.25,-.096,.096,paint('#716556'));
    if(!broken)block(c.b,q,0,n,.24,top,-.065,.065,tone(col,.57));
    for(const h of [.39,top-.31])block(c.b,q,0,n,h,h+.11,-.137,-.037,tone(col,.81));
    for(let i=0;i<k;i++){
      const s=noise(i+n),l=i*n/k,r=(i+1)*n/k-.012;
      if(broken&&s<.16)continue;
      const high=top-(broken?Math.pow(s,3)*.55:0),fill=tone(col,.72+.42*noise(i+1.7));
      if(broken)block(c.b,q,l,r,.25,high,-.047,.053,fill);
      else plane(c.b,q,l,r,.25,high,.074,fill);
    }
    c.collision.insert([strip(q,0,n,.099,-.124)]);
  }
  // One sheet may have a kink or a dropped corner. Split along the seams
  // so that its silhouette and the direction of corrugation agree.
  function tin(a,b,d,e,col,n=5){
    const A=at(a),B=at(b),D=at(d),E=at(e);
    const edge=t=>mix(A,B,t),ridge=t=>mix(D,E,t);
    for(let j=0;j<n;j++){
      const s=j/n,t=(j+1)/n;
      const l=edge(s),r=edge(t),p=ridge(s),q=ridge(t);
      const fill=tone(Array.isArray(col)?col[j%col.length]:col,.87+.2*noise(j+1));
      c.b.quad(l,r,q,p,fill);
      c.detail(batch=>{
        for(let i=0;i<5;i++){
          const u=i/5,v=u+.023;
          const up=([x,y,z])=>[x,y+.012,z];
          batch.quad(...[mix(l,r,u),mix(l,r,v),mix(p,q,v),mix(p,q,u)].map(up),tone(fill,i?.79:.59));
        }
      });
    }
    for(const [x,y]of [[A,B],[D,E]])beam(c.b,x,y,.075,.093,tone(Array.isArray(col)?col[0]:col,.62));
  }
  function gable(l,r,d,h,rise,color){
    const m=(l+r)/2,n=Math.ceil((r-l)/.18);
    const y=u=>h+rise*(1-Math.abs((u-m)/(m-l)));
    c.b.face(f.point(l,h,d),f.point(r,h,d),f.point(m,h+rise,d),tone(color,.58));
    for(let i=0;i<n;i++){
      const a=l+i*(r-l)/n,b=a+(r-l)/n-.012;
      const points=[f.point(a,h,d+.015),f.point(b,h,d+.015),f.point(b,y(b),d+.015)];
      const fill=tone(color,.69+.39*noise(i+13));
      if(i)c.b.quad(...points,f.point(a,y(a),d+.015),fill);
      else c.b.face(...points,fill);
    }
    for(const u of [l,r])bar([u,d+.08,h],[m,d+.08,rise+h],.13,.17,tone(color,1.38));
    bar([l,d+.086,h],[r,d+.086,h],.15,.157,tone(color,1.14));
    block(c.b,f,m-.31,m+.31,h+.39,h+.97,d+.021,d+.072,tone(color,1.6));
    plane(c.b,f,m-.24,m+.24,h+.45,h+.9,d+.08,paint('#332c27'));
  }
  // Asymmetric low mounds, with individual offcuts, brick and timber ends
  // visible at short range. The base follows the terrain on all sides.
  function heap(u,d,rx,rz,h,fill='#796453'){
    const pt=(a,t,y)=>{
      const x=u+rx*Math.cos(a)*t,z=d+rz*Math.sin(a)*t;
      return f.point(x,g(x,z)+y,z);
    };
    const loop=Array.from({length:11},(_,i)=>{
      const t=i*2*Math.PI/11;
      return [pt(t,.87+.21*noise(i+rx),-.05),pt(t,.36+.19*noise(i+d),h*(.51+.43*noise(i+5)))];
    });
    const peak=pt(2,.21,h);
    for(const [i,[a,b]]of loop.entries()){
      const [p,q]=loop[(i+1)%loop.length];
      c.b.quad(a,p,q,b,tone(fill,.75+.39*noise(i+.45)));
      c.b.face(b,q,peak,tone(fill,.64+.39*noise(i)));
    }
    if(h>.36)c.collision.insert([loop.map((_,j)=>{const [x,,z]=pt(j*2*Math.PI/11,.72,0);return [x,z];})]);
    c.detail(batch=>{
      for(let j=0;j<24;j++){
        // Sample the triangles themselves so the fragments cannot hover
        // over the uneven, sloping pile.
        const [a,b]=loop[j%11],[p0,q0]=loop[(j+1)%11];
        const k=noise(j+5.37),t=noise(j+d+.71),v=noise(j+7.52);
        const tri=j%3===0?[peak,b,q0]:j%3===1?[a,p0,q0]:[a,q0,b];
        const p=mix(tri[0],mix(tri[1],tri[2],v),.34+t*.58);
        const q=mix(p,tri[2],.277+.29*k);
        p[1]+=.027;q[1]+=.035;
        beam(batch,p,q,j%4?.153:.091,.118,paint(j%4?['#a59b8d','#c7bda9','#784a34'][j%3]:timber[j%6]));
      }
    });
  }
  function scatter(u,d,rx,rz,count){
    c.detail(batch=>{
      for(let i=0;i<count;i++){
        const x=u+rx*(2*noise(i+d)-1),z=d+rz*(2*noise(i+u+.7)-1),y=g(x,z)+.062;
        const t=noise(i+u+d),a=i*2.41,l=.24+t*1.1;
        const X=x+l*Math.cos(a),Z=z+l*Math.sin(a);
        beam(batch,f.point(x,y,z),f.point(X,g(X,Z)+.095,Z),.13,.084,paint(i%7?timber[i%6]:'#d7cbb5'));
      }
    });
  }
  function grass(u,d,rx,rz,n,h=.49){
    if(n>=24&&rx>.6){
      const outline=Array.from({length:19},(_,i)=>{
        const a=i*2*Math.PI/19,r=.52+.53*noise(i+d);
        return point(f,u+rx*Math.cos(a)*r,d+rz*Math.sin(a)*r);
      });
      pad(c,outline,h>.52?'#828447':'#899053',.083);
    }
    c.detail(batch=>{
      for(let i=0;i<n;i++){
        const a=2.397*i+.17*noise(i+d),t=Math.sqrt((i+.5)/n)*(.78+.25*noise(i+u));
        const x=u+rx*Math.cos(a)*t,z=d+rz*Math.sin(a)*t,y=g(x,z)+.03;
        const l=h*(.43+.79*noise(i+x)),r=.076+.13*l;
        for(let j=0;j<6;j++){
          const k=j*2.33+i,dx=Math.sin(k)*r,dz=Math.cos(k)*r;
          const u1=x+dz*.59,v1=z+dx*.59;
          batch.face(f.point(u1+dx*.4,y,v1-dz*.4),f.point(u1-dx*.4,y,v1+dz*.4),
            f.point(u1+dz*.91,y+l*(1-.071*j),v1+dx*.91),paint(weeds[(j+i)%5]));
        }
      }
    });
  }
  function beds(u,d,n,len){
    for(let i=0;i<n;i++){
      const x=u+i*1.31;
      patch(x,x+.9,d,d-len,i%2?'#725642':'#85674f');
      const parts=Math.ceil(len/2.6);
      for(const k of [x,x+.9])for(let j=0;j<parts;j++){
        const a=d-j*len/parts,b=d-(j+1)*len/parts;
        bar([k,a,g(k,a)+.093],[k,b,g(k,b)+.093],.064,.117,'#a18c6a');
      }
      grass(x+.44,d-len/2,.42,len*.5,Math.round(len*5),.33);
    }
  }
  return {g,line,area,patch,bar,post,masonry,logs,planks,tin,gable,heap,scatter,grass,beds};
}

