// Western crossings. The transport system constructs both the mesh
// alignment and the walkable deck from the same profile (datum + 0.248 m).
import * as THREE from 'three';
import {beam,shell} from './plant.js';

const C=s=>new THREE.Color(s);
const grey=C('#a8a7a0'),beamGrey=C('#878c8c'),shade=C('#6b716e'),steel=C('#838c91'),
  rust=C('#a14a30'),post=C('#737b7a'),white=C('#e5dfd0'),black=C('#3e4140'),
  pitch=C('#626568'),grit=C('#a59b85'),timber=C('#806b53'),pine=C('#aa9576'),
  facing=[C('#99978e'),C('#9f9d93'),C('#96948b')],
  plank=C('#9d896e'),yellow=C('#d6b777'),edge=C('#bab7a9');
const deck=.248;
const uv=p=>[p[0]/5.8,p[2]/5.8];

export function westernBridge(b,paved,lines,axis,spec,ground){
  const {length:L,point:P}=axis,half=spec.width*.5,major=spec.west==='h',
    foot=spec.west==='p',wood=spec.west==='d'||foot,sealed=major||spec.west==='a',
    blocks=spec.way==='121042556'||spec.way==='167776329',
    usolka=spec.way==='93770369',hand=major?rust:steel;
  // December 2025 rebuild on the 51st kilometre. The bearings are 33 m
  // apart within a total bridge length of 39 m. No piers obstruct the channel.
  const seat=usolka?Math.max(.62,(L-33)*.5):.62;
  const rim=half+(major?.96:wood?.18:.44);
  const slab=wood?.155:major?.42:.32,under=deck-slab,
    depth=wood?.25:usolka?1.42:major?.93:L>22?.66:.46;
  const paint=(target,s,t,left,right,h,color)=>{
    const path=[P(s,left,h),P(s,right,h),P(t,right,h),P(t,left,h)];
    target.quad(...path,color,path.map(uv));
  };
  const bar=(s,t,q,h,w,d,col)=>beam(b,P(s,q,h),P(t,q,h),w,d,col);
  // Deck slab, travel surface and expansion joints.
  bar(0,L,0,deck-slab*.5-.016,2*rim,slab,wood?timber:grey);
  if(wood){
    const count=Math.ceil(L/.242);
    for(let i=0;i<count;i++)paint(b,i*L/count,(i+1)*L/count-.012,-rim,rim,deck,i%3?pine:plank);
    if(!foot)for(const q of [-.82,.82])bar(0,L,q,deck+.013,.51,.028,plank);
  }else{
    for(let s=0;s<L;s+=4.8)
      paint(paved,s,Math.min(s+4.8,L),-half,half,deck,sealed?pitch:grit);
    if(sealed)for(const q of [-half+.19,0,half-.19])
      paint(lines,0,L,q-.061,q+.061,deck+.009,q&&major&&!blocks?yellow:white);
    for(const s of spec.piers.slice(1,-1))paint(lines,s-.042,s+.042,-half,half,deck+.014,black);
  }
  // Longitudinal girders, bearings and short return walls at the abutments.
  const count=usolka?6:major?5:wood?3:4,endSpan=usolka?seat-.42:.23;
  for(let i=0;i<count;i++){
    const q=(i/(count-1)-.5)*(2*rim-(wood?.45:1.46));
    bar(endSpan,L-endSpan,q,under-depth/2,wood?.22:major?.32:.28,depth,wood?timber:beamGrey);
    if(!wood)bar(endSpan,L-endSpan,q,under-depth,.54,.13,shade);
  }
  for(let i=0;i<spec.piers.length;i++){
    const end=i===0||i===spec.piers.length-1,d=i===0?1:-1,
      s=end?(i===0?seat:L-seat):spec.piers[i],top=under-depth;
    const bottom=(s,q)=>{
      const [x,y,z]=P(s,q);
      return ground(x,z)-y-.60;
    };
    if(end){
      const low=Math.min(top-.61,...[-rim,0,rim].map(q=>bottom(s+d*1.52,q)));
      beam(b,P(s,-rim,(low+under)*.5),P(s,rim,(low+under)*.5),1.16,under-low,wood?timber:grey);
      beam(b,P(s,-rim,top-.18),P(s,rim,top-.18),1.39,.36,wood?plank:beamGrey);
      for(const side of [-1,1]){
        const a=P(s,side*(rim-.12),(low+under)*.5),
          e=P(s-d*(seat+.86),side*(rim+.25),(low+under)*.5);
        beam(b,a,e,.27,under-low,wood?timber:grey);
      }
      if(usolka){
        // Slope protection follows the sampled bank around each return wall.
        const apron=(t,q)=>{
          const p=P(s+d*t,q);
          p[1]=ground(p[0],p[2])+.075;
          return p;
        };
        const columns=10;
        for(let u=0;u<columns;u++)for(let v=0;v<6;v++){
          const tile=(j,k)=>apron(k*1.19-.32,(2*j/columns-1)*(rim+1.87-k*.23));
          const pts=[tile(u,v),tile(u+1,v),tile(u+1,v+1),tile(u,v+1)];
          if(d<0)pts.reverse();
          b.quad(...pts,facing[(u*7+v*3+u*v)%3]);
        }
        paint(lines,s-.045,s+.045,-half,half,deck+.012,shade);
      }
      // The terrain can differ slightly on the two road edges. Warp only
      // the short landing, keeping the supported portion strictly horizontal.
      const along=i===0?0:L;
      const toe=q=>{
        const p=P(along-d*1.54,q);
        p[1]=ground(p[0],p[2])+.072;
        return p;
      };
      for(const q of [-half,0]){
        const p=[P(along,q,deck),P(along,q+half,deck),toe(q+half),toe(q)];
        paved.quad(...p,sealed?pitch:grit,p.map(uv));
      }
    }else{
      const cap=major?.63:wood?.29:.48;
      beam(b,P(s,-rim+.24,top-cap/2),P(s,rim-.24,top-cap/2),major?1.25:.74,cap,wood?timber:grey);
      const legs=major?3:2;
      for(let j=0;j<legs;j++){
        const q=(j/(legs-1)-.5)*1.21*rim,low=Math.min(top-cap-.25,bottom(s,q));
        const [x,y,z]=P(s,q);
        if(wood)beam(b,P(s,q,low),P(s,q,top-cap),.25,.26,timber);
        else shell(b,x,z,y+low,y+top-cap,major?.61:.43,major?.52:.36,grey,9);
      }
    }
  }
  for(const side of [-1,1]){
    const q=side*(rim-.055),curb=side*(half+(wood?.075:.15));
    if(wood){
      bar(0,L,curb,deck+.086,.13,.17,timber);
      for(const h of [.55,1.04])bar(0,L,q,deck+h,.083,.114,plank);
    }else{
      bar(0,L,side*(half+rim)/2,deck+.053,rim-half,.145,edge);
      if(blocks){
        const n=Math.round(L/2.8);
        for(let j=0;j<n;j++)bar(j*L/n,(j+1)*L/n,curb,deck+.397,.33,.60,j%3?white:black);
      }else{
        bar(0,L,curb,deck+.61,.105,.227,steel);
        for(let s=.35;s<L;s+=2.7)bar(s-.06,s+.06,curb,deck+.37,.085,.54,post);
      }
      for(const h of [.39,1.14])bar(0,L,q,deck+h,.063,.065,hand);
    }
    const divisions=Math.ceil(L/2.17);
    for(let j=0;j<=divisions;j++){
      const s=(L-.16)*j/divisions+.08;
      beam(b,P(s,q,deck-.045),P(s,q,deck+(wood?1.065:1.17)),.085,.085,wood?timber:hand);
    }
    if(major){
      const step=L/Math.ceil(L/.29);
      for(let s=.15;s<L;s+=step){
        const a=P(s,q,deck+.39),e=P(s,q,deck+1.14);
        // Thin upright bars are seen broadside. Use two crossed faces.
        for(const [dx,dz] of [[.016,0],[0,.016]])
          b.quad([a[0]-dx,a[1],a[2]-dz],[a[0]+dx,a[1],a[2]+dz],
            [e[0]+dx,e[1],e[2]+dz],[e[0]-dx,e[1],e[2]-dz],hand);
      }
      // Approach guardrails stop before the service turn at the Брусун.
      for(const dir of [-1,1]){
        const run=usolka?36:spec.way==='121042556'&&dir<0||spec.way==='121042558'&&dir>0?8:20;
        const point=(s,h)=>{
          const p=P((dir<0?0:L)+dir*s,curb+side*(.19+.043*s));
          p[1]=ground(p[0],p[2])+h;
          return p;
        };
        for(let s=0;s<run;s+=2){
          const p=s?point(s,.67):P(dir<0?0:L,curb,deck+.61);
          beam(b,p,point(s+2,.67),.131,.232,usolka?steel:s%8<4?white:black);
          beam(b,point(s+1,-.14),point(s+1,.66),.099,.108,post);
        }
      }
    }
  }
}
