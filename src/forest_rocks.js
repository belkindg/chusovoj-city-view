import * as T from 'three';
import {col} from './ne_pol_houses.js';

export function generator(start) {
  let s=start|0;
  return ()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
}

// A seamless limestone surface. Discontinuities run across the bedding, with darker water stains below.
function stoneFace(){
  const N=512, canvas=document.createElement('canvas');
  canvas.width=canvas.height=N;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(N,N);
  const random=generator(2401);
  function noise(n,m){
    const points=Float32Array.from({length:n*m},()=>random()-.5);
    function sample(i,j){return points[(j%m)*n+i%n];}
    return (x,y)=>{
      const a=x*n/N,b=y*m/N,i=Math.floor(a),j=Math.floor(b);
      let f=a-i,t=b-j;f=f*f*(3-2*f);t=t*t*(3-2*t);
      return ((1-f)*sample(i,j)+f*sample(i+1,j))*(1-t)+
        ((1-f)*sample(i,j+1)+f*sample(i+1,j+1))*t;
    };
  }
  const stain=noise(12,4), seam=noise(6,14), veil=noise(25,12), crystal=noise(76,61), sand=noise(202,112);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=(y*N+x)*4,a=stain(x,y),b=seam(x,y),c=veil(x,y),d=crystal(x,y);
    const crust=Math.max(0,a+.71*c+.5*d-.28);
    const strata=y*.0859029+1.85*b+.91*c+.47*d;
    const bed=Math.pow(Math.max(0,Math.cos(strata)),32);
    const V=226+31*a+28*b+26*c+32*d+34*sand(x,y)+22*(random()-.5)-26*bed;
    pixels.data[i]=V-18*crust;pixels.data[i+1]=V-29*crust;
    pixels.data[i+2]=V-52*crust;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  for(let j=0;j<156;j++){
    let x=N*random(),y=N*random(),theta=(random()<.58 ? 1.3 : .12)+(random()-.5)*.54;
    ctx.beginPath();ctx.moveTo(x,y);
    const n=3+Math.floor(28*random());
    for(let k=0;k<n;k++){
      theta+=.38*(random()-.5);
      x+=Math.cos(theta)*3.2+1.65*(random()-.5);
      y+=Math.sin(theta)*3.2+1.65*(random()-.5);
      ctx.lineTo(x,y);
    }
    ctx.strokeStyle=j%4?'rgba(39,38,34,.35)':'rgba(255,255,239,.57)';
    ctx.lineWidth=.45+random()*1.32;ctx.stroke();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
}
const tau=Math.PI*2;
const stone=['#c2bbaa','#adab9f','#d2c8b5','#b4b0a4','#a19785','#bcb6a6','#93918a','#c5baac'].map(col);
const lichen=['#969266','#878061','#72734e','#737353','#918462'].map(col);
const tint=(base,k)=>base.clone().multiplyScalar(k);
const choose=(arr,r)=>arr[Math.floor(r()*arr.length)];

// Angular fragments, with a buried foot. The long axis of scree falls along the slope.
export function fragment(batch,x,z,y,w,h,d,theta,r,green=0){
  const a=Math.cos(theta),b=Math.sin(theta),paint=choose(stone,r);
  const point=(u,v,t)=>[x+u*a-v*b,y+t*h,z+u*b+v*a];
  const top=point(w*(r()-.5)*.45,d*(r()-.5)*.45,.77+.23*r());
  const bottom=[],rim=[],count=5+Math.floor(3*r());
  const slope=r()*.54-.27;
  for(let k=0;k<count;k++){
    const q=tau*(k+r()*.54)/count;
    const u=Math.cos(q)*w*(.73+.37*r()),v=Math.sin(q)*d*(.68+.43*r());
    bottom.push(point(u*.97,v*.97,-.49));
    rim.push(point(u*(.62+.27*r()),v*(.58+.39*r()),.29+.4*r()+Math.cos(q)*slope));
  }
  for(let i=0;i<count;i++){
    const j=(i+1)%count;
    batch.quad(bottom[i],rim[i],rim[j],bottom[j],tint(paint,.53+.38*r()));
    batch.face(rim[i],top,rim[j],r()<green?choose(lichen,r):tint(paint,.92+.27*r()));
  }
}

export function outcrops(ground,scene,{Triangles,collision},formations,landmark=false) {
  const rock=stoneFace(),cells=new Map();
  function at(x,z){return ground.heightAt(x,z);}
  function buffers(x,z){
    const i=Math.floor(x/285),j=Math.floor(z/285),key=i*2048+j;
    if(!cells.has(key)) cells.set(key,{x:(i+.5)*285,z:(j+.5)*285,body:new Triangles(),rubble:new Triangles()});
    return cells.get(key);
  }
  for(const [id,cliff] of formations.entries()) {
    const brow=cliff.style==='brow',comb=cliff.style==='comb',wall=cliff.style==='shore';
    const reverse=cliff.reverse??(id===1||id===3||id===4);
    const r=generator(cliff.id*939+283);
    const line=cliff.outcrop;
    const end=line.at(-1)[6];
    const dip=(comb?.65:brow?-.24:.32)+.11*Math.sin(cliff.id);
    const steep=comb?.86:wall?.72:.67;
    let prev,last;
    const sample=(u,v)=>.51*Math.sin(u*.57+v*.28+id)+.28*Math.sin(u*1.08-.61*v)+.21*Math.cos(u*2.44+v*.17);
    for(const [i,[x,z,nx,nz,d,H,s,notch]] of line.entries()) {
      const cell=buffers(x,z),t=at(x,z),low=at(x+d*nx,z+d*nz);
      const near=Math.max(.001,Math.min(1,s/7,(end-s)/7));
      const taper=Math.min(1,H/(comb?5:brow?2.8:5.7));
      const rise=H*(comb?1.12:.67);
      const top=t+rise+.53*notch*near;
      const high=Math.max(1.3,top-low);
      const proj=d*steep*(.68+.32*taper);
      const base=low-1.35-.18*Math.max(0,t-low);
      const seed=sample(s,2.19);
      function pt(u,y,f){
        return [x+nz*u+nx*f,y,z-nx*u+nz*f];
      }
      function exposed(u,y,f){
        const v=pt(u,y,f);
        return [v,[(s+u)*.174,(y+dip*s+f*.62)*.195]];
      }
      // A continuous surface from the heel in the talus, through the seamed face,
      // over the crest and back into the existing hillside. Never leave open sides.
      const row=[];
      const heel=pt(0,base,d);
      row.push([heel,[s*.174,(base+dip*s)*.195]]);
      const count=brow?8:12;
      for(let k=0;k<=count;k++){
        const a=k/count,weight=.31+.69*Math.sin(Math.PI*a);
        const joint=(a-.5)*high;
        const split=sample(s+joint*dip*1.28,joint*.6);
        const u=(1-a)*Math.min(2.06,high*.107)*dip+.17*(r()-.5);
        const f=proj+(d-proj)*(1-a)**2+.27*notch
                 +(split*.96+Math.sin(k*.76+seed)*.31+(r()-.55)*.69)*weight*near-1.23*a;
        const y=low+(top-low)*a+(.59*split+.44*(r()-.45))*weight*Math.min(high*.29,1.58);
        const cliffY=y-(1-near)*(high+4)-(1-taper)*(comb?7.8:.6);
        row.push(exposed(u,cliffY,f));
      }
      for(let k=1;k<=4;k++) {
        const a=k/4,dist=(proj-1.23)*(1-a)-a*(4.38+rise*.29);
        const u=.16*notch;
        const [X,,Z]=pt(u,0,dist);
        const y0=at(X,Z)-1.32;
        const y=top+(y0-top)*a*a+(r()-.45)*.81*(1-a);
        row.push(exposed(u,y-(1-near)*(high+3.6)-(comb?7.8*(1-taper):0),dist));
      }
      if(prev){
        const tri=(a,b,c,paint)=>{
          if(reverse)cell.body.face(c[0],b[0],a[0],paint,[c[1],b[1],a[1]]);
          else cell.body.face(a[0],b[0],c[0],paint,[a[1],b[1],c[1]]);
        };
        for(let k=1;k<row.length;k++){
          const a=prev[k-1],b=row[k-1],c=row[k],e=prev[k];
          const phase=Math.sin((c[0][1]+dip*s)*1.1+.67*notch);
          const tone=(comb?1.12:landmark?1.22:.85)+.12*phase+.14*sample(s,k)+r()*.12;
          const buried=k<3||k>count+1;
          const color=buried&&r()<.29?choose(lichen,r):stone[phase>.43?2:phase<-.6?3:((id*2+5)%8)];
          if(r()>.5){tri(a,b,c,tint(color,tone));tri(a,c,e,tint(color,tone+.04));}
          else {tri(a,b,e,tint(color,tone));tri(b,c,e,tint(color,tone-.05));}
          // Broken, dipping seams. Small shelf faces are embedded in the main rock.
          if(k>=3&&k<count+1&&r()<(brow?.245:.286)&&near>.54){
            const on=(u,v,t)=>u.map((q,j)=>q+(v[j]-q)*t);
            const a0=on(a[0],e[0],.19+.29*r()),b0=on(b[0],c[0],.21+.43*r());
            const l=on(a0,b0,.21+.56*r()),t=.046+r()*.29;
            const q=[l[0]+nx*t,l[1]+.086,l[2]+nz*t];
            cell.rubble.face(a0,q,b0,tint(color,.668));
            cell.rubble.face(c[0],b0,q,tint(color,.85));
            cell.rubble.face(a0,e[0],q,tint(color,.92));
          }
        }
        if(H>2.6&&near>.45){
          const p=[last[0],pt(0,0,-1.05),pt(0,0,d*.91),last[1]].map(([x,,z])=>[x,z]);
          collision.insert([p]);
        }
      }
      last=[pt(0,0,-1.05),pt(0,0,d*.91)];
      prev=row;
      // Coarse, fractured spurs and scattered angular talus break up the toe.
      const amount=comb&&H>3?4:brow?3:2;
      for(let j=0;j<amount;j++){
        const u=(r()-.5)*2.85,large=j===0&&r()<.54&&(!comb||H>3.7);
        const f=d*(large?.69+.33*r():.95+.75*r());
        const [X,,Z]=pt(u,0,f);
        if(cliff.style==='cave'&&Math.abs(X-8476+.417*(Z-2493))<5.4)continue;
        const y=at(X,Z),w=large?1.2+r()*2.41:.095+Math.pow(r(),2.51)*1.41;
        if(y<.13||(X>6600&&y<.4+Math.max(X-5738,0)*.00048-.3))continue;
        fragment(large?cell.body:cell.rubble,X,Z,y-.04*w,w,w*(large?.94+r()*.63:.42+r()*.72),w*(.56+.46*r()),Math.atan2(nz,nx)+.39*(r()-.5),r,.19);
      }
    }
    if(cliff.style==='cave'){
      // Triangular mouth of Glukhoy Ledyanoy on the upper lip of the hollow.
      const p=line.reduce((a,b)=>Math.abs(b[0]-8477.8)<Math.abs(a[0]-8477.8)?b:a);
      const [x,z,nx,nz,d]=p,cell=buffers(x,z);
      const face=(u,h,v)=>{
        const X=x+u*nz+nx*(v+d),Z=z-u*nx+nz*(v+d);
        return [X,at(x+d*nx,z+d*nz)+h+.38,Z];
      };
      // A recess in the far wall with an exposed, weathered lip and a floor pitched downhill.
      const q=[[-2.13,-1.84],[-2.06,-.32],[-1.75,.14],[-1.79,.52],[-1.61,1.26],[-1.38,1.37],
        [-.81,1.02],[-.44,.98],[.13,.63],[.57,.36],[1.64,-.35],[2.21,-1.85]];
      const hub=face(-.2,-.77,1.44);
      let a,b,c,e;
      for(let k=0;k<q.length;k++){
        const [u,v]=q[k],j=.34*r();
        const l=face(u*.87,v-.28,1.61+j),m=face(u,v,2.54+j);
        const n=face(u*(1.29+.13*r()),v+.55+.32*r(),2.88+j);
        const o=face(u*2.11,Math.max(1.63,v+2.81+r()),-.66);
        const tex=([x,y,z])=>[(x+z*.34)*.26,(y+x*.47)*.25];
        if(k){
          cell.body.face(hub,a,l,col('#121515'));
          cell.body.quad(a,l,m,b,col(k%3?'#343731':'#262725'));
          for(const [aa,bb,cc,dd,limestone] of [[b,m,n,c,tint(choose(stone,r),1.14)],[c,n,o,e,stone[2]]]){
            cell.body.face(aa,bb,cc,limestone,[tex(aa),tex(bb),tex(cc)]);
            cell.body.face(aa,cc,dd,limestone,[tex(aa),tex(cc),tex(dd)]);
          }
        }
        a=l;b=m;c=n;e=o;
      }
      for(let k=0;k<212;k++){
        const u=6.1*(r()-.5),v=2.57+2.7*r(),w=.029+r()**3*(Math.abs(u)<1.53?.22:.59);
        const [X,,Z]=face(u,0,v);
        fragment(cell.rubble,X,Z,at(X,Z)-.15*w,w,w*(.35+.61*r()),w*.64,r()*tau,r,.29);
      }
    }
  }

  const show=[];
  for(const c of cells.values()){
    for(const key of ['body','rubble']){
      if(!c[key].position.length)continue;
      const mesh=c[key].mesh(rock);mesh.name=key==='body'?'Известняковые уступы':'Осыпь под скалой';
      mesh.castShadow=true;
      if(landmark&&key==='body')mesh.userData.cliffFace=true;
      scene.add(mesh);
      if(key==='rubble')show.push([mesh,c.x,c.z]);
    }
  }
  return (x,z)=>{for(const [m,a,b] of show)m.visible=(x-a)**2+(z-b)**2<790**2;};
}
