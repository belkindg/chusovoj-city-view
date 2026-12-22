// Colour of the fence and of the gate can differ on the same plot.
import { paint, tone } from './newtown_forms.js';
import { beam } from './plant.js';
import { block, plane, wallFrame } from './architecture.js';

const painted={
  t:'#877f72', o:'#b88c57', d:'#664536', r:'#893c36', g:'#3d755b', v:'#488f87',
  a:'#639db8', u:'#365c86', w:'#e5e1d1', z:'#98a1a0', k:'#363939', y:'#c6a34f', p:'#bf787f'
};
export const yardColor=tag=>painted[tag]?paint(painted[tag]):undefined;
export function heightOfFence(spec,otherwise) {
  if(spec[0]==='h'&&spec[2]==='0')return .62;
  const solid='mwclf'.includes(spec[0]);
  return (solid?[0,1.16,1.54,1.91]:[0,1.01,1.37,1.78])[+spec[2]]||otherwise;
}

// Sheet (c/l), timber pickets (P/T) or iron bars (I/J) between
// clay or sand-lime brick piers. Returns share a pier with the frontage.
const piers=new WeakMap();
function brickPier(b,p,x,h,brick,band=false){
  const [u,y,v]=p(x,0),key=u.toFixed(2)+','+v.toFixed(2);
  if(!piers.has(b))piers.set(b,new Set());
  const placed=piers.get(b);
  if(placed.has(key))return;
  placed.add(key);
  const [a,,z]=p(x===1?0:1,0),f=wallFrame([u,v],[a,z],y);
  block(b,f,-.19,.19,-.16,h+.028,-.19,.19,brick);
  if(band)block(b,f,-.191,.191,h-.22,h-.054,-.191,.191,paint('#e4cda1'));
  for(const [r,dy]of [[.251,.028],[.192,.111],[.129,.194]])
    block(b,f,-r,r,h+dy,h+dy+.083,-r,r,brick);
  const mortar=tone(brick,1.38);
  for(let t=.082;t<h;t+=.083)for(const d of [-.193,.193])
    plane(b,f,-.19,.19,t,t+.008,d,mortar);
}

// Stone print on ribbed metal at Volzhskaya, 7. Each coloured strip
// ends at the next fold, with staggered joints between courses.
function printedSheet(b,p,length,h,id){
  const n=Math.max(1,Math.round(length/.153)),rows=Math.max(1,Math.round(h/.18));
  const stone=['#683736','#83443c','#935548','#79403a','#854f43'].map(paint);
  const seam=paint('#a47f73');
  for(let i=0;i<n;i++){
    const l=i/n,t=(i+.83)/n,r=(i+1)/n;
    for(let k=0;k<rows;k++){
      const y=.03+k*(h-.03)/rows,z=.03+(k+1)*(h-.03)/rows;
      const col=stone[(Math.floor((i+k%2)/2)*3+k+id)%stone.length];
      const e=(i+k)%2?r:r-.061/n;
      b.quad(p(l,y),p(t,y),p(t,z-.009),p(l,z-.009),col);
      b.quad(p(t,y),p(e,y),p(e,z-.009),p(t,z-.009),tone(col,.71));
      if(e<r)b.quad(p(e,y),p(r,y),p(r,z-.009),p(e,z-.009),seam);
      b.quad(p(l,z-.009),p(r,z-.009),p(r,z),p(l,z),seam);
    }
  }
  beam(b,p(0,h),p(1,h),.064,.04,paint('#594849'));
}

// Four independently sampled corners keep each panel on its own side of
// a slope. Rails and metal ribs are separate from the silhouette.
export function observedFence(b,p,length,h,col,type,id){
  if(type==='f'){
    const brick=paint('#75665f');
    brickPier(b,p,0,h,brick);
    brickPier(b,p,1,h,brick);
    printedSheet(b,p,length,h,id);
    return true;
  }
  if(!type||!'wmbihclPTIJ'.includes(type))return false;
  const brick='cPI'.includes(type)?paint('#ad583c'):'lTJ'.includes(type)?paint('#d7be97'):null;
  const n=Math.ceil(length/(brick?3.36:type==='b'?3.08:type==='h'?2.18:2.63));
  const steel=paint('#495457'),timber=paint('#6c5746');
  const masonry=type==='b',iron='iIJ'.includes(type),slat=type==='h',rib='mcl'.includes(type);
  const picket=type==='P'||type==='T',base=brick?.306:.029;
  const edge=masonry?tone(col,.7):iron?steel:rib?tone(col,.76):timber;
  const width=masonry?.26:slat?.105:.077;
  for(let j=0;j<=n;j++){
    const x=j/n;
    if(brick)brickPier(b,p,x,h,brick,type==='c'&&(id===3413||id===3414||id===6216));
    else beam(b,p(x,-.084),p(x,h+.064),width,width,slat&&h<.8?col:edge);
    if(masonry)beam(b,p(x,h+.04),p(x,h+.115),.32,.32,col);
    if(!j)continue;
    const l=(j-1)/n,r=j/n;
    if(brick){
      beam(b,p(l,.074),p(r,.074),.25,.37,brick);
      beam(b,p(l,.278),p(r,.278),.289,.055,tone(brick,.78));
    }
    if(picket){
      for(const y of [base+.14,h-.14])beam(b,p(l,y),p(r,y),.052,.085,edge);
      const count=Math.ceil(length*(r-l)/.178),s=(r-l)/count;
      for(let k=0;k<count;k++){
        const a=l+(k+.09)*s,z=l+(k+.91)*s,top=h+.021*Math.sin(k+id);
        const fill=tone(col,.92+.03*((k+id)%5));
        b.quad(p(a,base+.024),p(z,base+.024),p(z,top-.054),p(a,top-.054),fill);
        b.face(p(a,top-.054),p((a+z)/2,top),p(z,top-.054),fill);
      }
      continue;
    }
    if(iron||slat){
      const low=slat&&h<.8;
      const ys=slat?(low?[.39,.88]:[.26,.57,.89]):[brick?(base+.11)/h:.13,.94];
      for(const v of ys)beam(b,p(l,h*v),p(r,h*v),low?.042:slat?.085:.035,low?.042:slat?.123:.047,slat?col:edge);
      if(iron){
        const vertical=Math.max(2,Math.round(length*(r-l)/.149)),dx=.011/length;
        for(let k=1;k<vertical;k++){
          const u=l+(r-l)*k/vertical,top=h+.034-.054*Math.sin(k/vertical*Math.PI);
          b.quad(p(u-dx,brick?base:.095),p(u+dx,brick?base:.095),p(u+dx,top),p(u-dx,top),col);
        }
      }
      continue;
    }
    if(masonry){
      b.quad(p(l,-.035),p(r,-.035),p(r,h),p(l,h),col);
      beam(b,p(l,h),p(r,h),.175,.064,edge);
      continue;
    }
    const count=Math.ceil(length*(r-l)/(rib?.207:.161)),stripe=(r-l)/count;
    for(let k=0;k<count;k++){
      const x=l+k*stripe,t=x+stripe*(rib?.73:.944);
      const ht=rib?h:h+.026*Math.sin(id+11*k+j);
      b.quad(p(x,base),p(t,base),p(t,ht),p(x,ht),tone(col,rib?1:.92+.03*((k+id)%5)));
      if(rib)b.quad(p(t,base),p(x+stripe,base),p(x+stripe,ht),p(t,ht),edge);
    }
    if(rib)beam(b,p(l,h),p(r,h),.059,.044,tone(col,1.23));
  }
  return true;
}
