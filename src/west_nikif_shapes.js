// Local frames for the surveyed public buildings of Nikiforovo and Krasnaya Gorka.
// A plan uses x,z on the ground. Locally u follows the first eave, v runs inwards.
import {block,plane,wallFrame} from './architecture.js';
import {beam,disc,shell} from './plant.js';
import {col,faceAt,foundation,skin} from './ne_pol_houses.js';

export const ivory=col('#ece9dd'), paper=col('#fffdf3'), zinc=col('#9aabb4'), slate=col('#667782'),
  oak=col('#705039'), timber=col('#a47e53'), charcoal=col('#45413c'), metal=col('#505759'),
  shadow=col('#3e3937'), stone=col('#88857f'), gold=col('#d9aa48');

export function grid(c,x,z,deg,y,w,d,bottom=-.34){
  const a=deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
  const p=(u,v,h=0)=>[x+u*co-v*si,y+h,z+u*si+v*co];
  const q=(u,v)=>[x+u*co-v*si,z+u*si+v*co];
  const line=(u,v,b,t)=>wallFrame(q(u,v),q(b,t),y);
  const fs=([l,r,n,s])=>[line(l,n,r,n),line(r,n,r,s),line(r,s,l,s),line(l,s,l,n)];
  const level=(u,v)=>c.at(...q(u,v))-y;
  return {p,q,line,fs,level,c,x,z,deg,y,w,d,bottom,dims:[0,w,0,d]};
}

export function site(c,b,side=0,datum){
  const e=b.p[side],next=b.p[(side+1)%4];
  const y=datum??(b.p.reduce((sum,q)=>sum+c.at(...q),0)/4);
  const a=Math.atan2(next[1]-e[1],next[0]-e[0])*180/Math.PI;
  const {bottom}=foundation(c.at,b.p,y);
  return grid(c,...e,a,y,faceAt(b.p,side,y).length,faceAt(b.p,(side+1)%4,y).length,bottom);
}

// Rectangular section expressed in site coordinates [west,east,north,south].
export function volume(s,bounds,low,high,paint,batch=s.c.b) {
  const [l,r,n,a]=bounds;
  block(batch,s.line(l,n,r,n),0,r-l,low,high,n-a,0,col(paint));
}

export function body(s,box,high,paint,material='plaster',base=.42,plinth=stone,skip=[]) {
  const fs=s.fs(box);
  for (const [i,f] of fs.entries()){
    if(skip.includes(i)) continue;
    const depth=material==='log'?2.9:material==='brick'?3.02:2.54;
    if(plinth!==null)skin(s.c.plaster,f,0,f.length,s.bottom,base,0,plinth);
    skin(s.c[material],f,0,f.length,base,high,0,paint,depth,material==='log'?2.97:2.54);
  }
  return fs;
}

export function roof(s,bounds,base,rise,paint,opt={}) {
  const {c}=s;
  const {along=0,over=.3,gable=timber,hip=0,fascia=charcoal,material='slate',seam=0,
    endOver=over,skip=[],edge=.12}=opt;
  const [x0,x1,z0,z1]=bounds;
  const [a,b,l,r]=along?[z0,z1,x0,x1]:bounds;
  const p=along?(u,v,h)=>s.p(v,u,h):s.p;
  const m=(l+r)*.5,left=a-endOver,right=b+endOver,h=base+rise;
  const k=Math.min(hip,(b-a)/2-.008);
  const ra=p(k?a+k:left,m,h),rb=p(k?b-k:right,m,h);
  const uv=(right-left)/3.3,rh=Math.hypot((r-l)/2+over,rise)/3.3;
  const fill=col(paint);
  for(const v of [l-over,r+over]){
    const e=p(left,v,base),f=p(right,v,base);
    c[material].quad(e,f,rb,ra,fill,[[0,0],[uv,0],[uv-k/3.3,rh],[k/3.3,rh]]);
    c.b.quad(e,f,p(right,v,base-edge),p(left,v,base-edge),col(fascia));
    if(over>0){
      const u=v<m?l:r;
      c.detail.quad(p(left,v,base-edge),p(right,v,base-edge),p(right,u,base-edge),p(left,u,base-edge),oak);
    }
    if(seam){
      const lo=k?a+k:left,hi=k?b-k:right;
      for(let u=lo+seam;u<hi;u+=seam)beam(c.fine,p(u,v,base+.012),p(u,m,h+.012),.029,.025,fill);
    }
  }
  for(const [i,u,end,ridge] of [[0,a,left,ra],[1,b,right,rb]]){
    if(skip.includes(i)) continue;
    const low=p(end,l-over,base),hi=p(end,r+over,base);
    if(hip){
      c[material].face(low,hi,ridge,fill,[[0,0],[2*rh,0],[rh,Math.hypot(k,rise)/3.3]]);
      c.b.quad(low,hi,p(end,r+over,base-edge),p(end,l-over,base-edge),col(fascia));
    }else{
      const v0=p(u,l,base-.036),v1=p(u,r,base-.036),top=p(u,m,h);
      c[opt.gableMaterial??'boards'].face(v0,v1,top,col(gable),[[0,0],[(r-l)/2.8,0],[(r-l)/5.6,rise/2.5]]);
      if(endOver>.02){
        for(const v of [l,r])c.detail.quad(p(u,v,base-.036),top,p(end,m,h),p(end,v,base),col(gable));
      }
    }
    for(const e of [low,hi])beam(c.detail,e,ridge,.11,.12,hip?fill:col(fascia));
  }
  beam(c.detail,ra,rb,.14,.115,fill);
}

export function tent(s,u,v,w,d,y,h,paint,top=.03,n=0,trim=paint){
  const {p,c}=s;
  const lower=[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]];
  const upper=lower.map(([x,z])=>[u+(x-u)*top,v+(z-v)*top]);
  const corners=lower.map(q=>p(...q,y)),cap=upper.map(q=>p(...q,h));
  for(let i=0;i<4;i++){
    const j=(i+1)%4,t=i%2?d:w,l=t/3.3,k=(h-y)/3.2;
    c.slate.quad(corners[i],corners[j],cap[j],cap[i],col(paint),[[0,0],[l,0],[l*(.5+top*.5),k],[l*(.5-top*.5),k]]);
    beam(c.detail,corners[i],corners[j],.1,.105,col(trim));
    beam(c.detail,corners[i],cap[i],.071,.076,col(trim));
    for(let a=1;a<=n;a++){
      const r=a/(n+1),t=1-r;
      const pos=(k)=>p(lower[k][0]*t+upper[k][0]*r,lower[k][1]*t+upper[k][1]*r,y*t+h*r+.012);
      beam(c.fine,pos(i),pos(j),.035,.037,col(trim));
    }
  }
  c.b.quad(...cap,col(paint));
}

export function roundel(batch,f,u,h,d,r,paint,n=12,ry=r) {
  const ring=i=>f.point(u+r*Math.cos(2*Math.PI*i/n),h+ry*Math.sin(2*Math.PI*i/n),d);
  for(let i=0;i<n;i++)batch.face(f.point(u,h,d),ring(i),ring(i+1),col(paint));
}

export function logEnds(c,fs,base,high,r=.12,hue=oak,end='#dac4a3') {
  const n=Math.max(1,Math.round((high-base)/(2*r)));
  for(const f of fs)for(const u of [r,f.length-r]){
    block(c.detail,f,u-r,u+r,base,high,-.07,.18,col(hue));
    for(let k=0;k<n;k++){
      const h=base+(k+.5)*(high-base)/n;
      roundel(c.fine,f,u,h,.195,r*.97,end,7);
    }
  }
}

export function cross(s,u,v,y,size,paint=gold,turn=90) {
  const a=turn*Math.PI/180;
  const p=(r,h)=>s.p(u+r*size*Math.cos(a),v+r*size*Math.sin(a),y+h*size);
  const w=.061*size;
  beam(s.c.b,p(0,0),p(0,1.48),w,w,col(paint));
  for(const [h,r,bias]of [[1.33,.205,0],[1.05,.43,0],[.46,.266,.138]]){
    beam(s.c.b,p(-r,h-bias),p(r,h+bias),w,w,col(paint));
  }
}

export function onion(s,u,v,y,r,paint=gold,size=1,turn=90) {
  const {c}=s,[x,z]=s.q(u,v),h=s.y+y;
  const profile=[[0,.43],[.14,.54],[.22,.51],[.33,.66],[.49,.86],[.73,.995],[.91,1],
    [1.16,.93],[1.35,.75],[1.5,.52],[1.74,.23],[2.01,.092],[2.16,.065]];
  const n=r>1.1?20:12;
  for(let i=1;i<profile.length;i++){
    const [a,l]=profile[i-1],[b,t]=profile[i];
    shell(c.b,x,z,h+a*r,h+b*r,l*r,t*r,col(paint),n);
    if(r>1&&i>3&&i<12){
      for(let k=0;k<n;k+=2){
        const angle=2*Math.PI*k/n;
        const p=(v,w)=>[x+Math.cos(angle)*r*w,h+v*r,z+Math.sin(angle)*r*w];
        beam(c.detail,p(a,l),p(b,t),.025,.026,col(paint));
      }
    }
  }
  shell(c.detail,x,z,h+2.07*r,h+2.27*r,.136*r,.07*r,gold,10);
  cross(s,u,v,y+2.24*r,size,gold,turn);
}

export function door(c,f,u,y,w,h,fill,trim=ivory,d=.01,glass=false) {
  const a=u-w/2,b=u+w/2,top=y+h;
  block(c.detail,f,a-.11,b+.11,y-.03,top+.115,d-.02,d+.08,col(trim));
  plane(c.b,f,a,b,y,top,d+.1,col(fill));
  if(w>1.4)plane(c.detail,f,u-.016,u+.016,y,top,d+.114,shadow);
  const leaves=w>1.4?[a,u,b]:[a,b];
  for(let i=1;i<leaves.length;i++){
    const l=leaves[i-1],r=leaves[i];
    if(glass){
      plane(c.detail,f,l+.095,r-.095,top-.91,top-.1,d+.12,col(trim));
      plane(c.detail,f,l+.126,r-.126,top-.875,top-.135,d+.135,col('#4b5a60'));
    }
    plane(c.fine,f,l+.1,r-.1,y+.17,y+.8,d+.117,col(trim));
    plane(c.fine,f,l+.135,r-.135,y+.208,y+.761,d+.133,col(fill));
    const q=w>1.4?(i===1?r-.12:l+.12):a+.12;
    block(c.fine,f,q-.023,q+.023,y+.86,y+1.13,d+.11,d+.168,zinc);
  }
}

export function flower(c,x,z,y,r,petal='#ce6571',container=ivory){
  const reach=.39*r;
  shell(c.detail,x,z,y-.09,y+reach,r*.84,r,col(container),10);
  disc(c.detail,x,z,y+reach+.012,r,oak,10);
  for(let i=0;i<7;i++){
    const a=i*2.4,h=y+reach+(i%3)*r*.19;
    const px=x+Math.cos(a)*r*.68,pz=z+Math.sin(a)*r*.68;
    shell(c.fine,px,pz,h,h+r*.32,r*.31,r*.16,col('#587944'),5);
    shell(c.fine,px,pz,h+r*.25,h+r*.56,r*.24,.018,col(petal),5);
  }
}

// Build just the stone part above and beside the intrados. The middle is
// open all the way through the arch. Ground paths continue under the vault.
export function arch(c,f,u,span,spring,rise,cap,depth,paint,trim=ivory,start=0,ledge=.15) {
  const p=f.point,r=span/2,light=col(trim),wall=col(paint),n=12;
  const at=(k,d,t=0)=>p(u+(r+t)*Math.cos(Math.PI*k/n),spring+(rise+t)*Math.sin(Math.PI*k/n),d);
  for(let i=0;i<n;i++){
    const j=i+1,l=u+r*Math.cos(Math.PI*i/n),b=u+r*Math.cos(Math.PI*j/n);
    c.b.quad(at(i,start),at(j,start),p(b,cap,start),p(l,cap,start),wall);
    c.b.quad(at(i,start-depth),at(j,start-depth),p(b,cap,start-depth),p(l,cap,start-depth),wall);
    c.b.quad(at(i,start),at(i,start-depth),at(j,start-depth),at(j,start),wall);
    if(ledge>0)for(const d of [start+.042,start-depth-.042]){
      c.detail.quad(at(i,d),at(j,d),at(j,d,ledge),at(i,d,ledge),light);
    }
  }
}

export function archPane(c,f,u,y,w,h,rise,trim=ivory,d=.025,fill='#465862',glazing=true) {
  const top=y+h,center=top-rise,r=w/2,frame=col(trim),p=f.point;
  const fan=(depth,rx,ry,color)=>{
    for(let i=0;i<10;i++){
      const q=k=>p(u+rx*Math.cos(Math.PI*k/10),center+ry*Math.sin(Math.PI*k/10),depth);
      c.detail.face(p(u,center,depth),q(i),q(i+1),color);
    }
  };
  plane(c.b,f,u-r-.112,u+r+.112,y-.08,center,d,frame);
  fan(d,r+.112,rise+.112,frame);
  plane(c.detail,f,u-r,u+r,y,center,d+.023,col(fill));
  fan(d+.023,r,rise,col(fill));
  if(glazing){
    plane(c.detail,f,u-.024,u+.024,y,top,d+.043,frame);
    for(const k of [.38,.72,1]){
      const v=y+(center-y)*k;
      plane(c.fine,f,u-r,u+r,v-.024,v+.024,d+.049,frame);
    }
    for(const a of [Math.PI*.25,Math.PI*.75]){
      beam(c.fine,p(u,center,d+.052),p(u+r*Math.cos(a),center+rise*Math.sin(a),d+.052),.035,.043,frame);
    }
  }
  block(c.detail,f,u-r-.17,u+r+.17,y-.13,y-.059,d-.03,d+.13,frame);
}

export function rail(c,p,q,h,paint,braced=false,w=.061) {
  const a=(pt,r)=>[pt[0],pt[1]+r,pt[2]];
  const hue=col(paint);
  beam(c.detail,p,a(p,h),w,w,hue);
  beam(c.detail,q,a(q,h),w,w,hue);
  beam(c.detail,a(p,h),a(q,h),w*1.13,w,hue);
  if(braced){
    beam(c.fine,a(p,.083),a(q,h-.04),w*.59,w*.74,hue);
    beam(c.fine,a(q,.083),a(p,h-.04),w*.59,w*.74,hue);
  }else beam(c.fine,a(p,h*.47),a(q,h*.47),w*.65,w*.71,hue);
}
