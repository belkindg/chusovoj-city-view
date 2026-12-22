// Interior framing follows the existing late-2007 shell. West is negative s.
// The charge floor is on the north side. The tap backs face casting to the south.
import {floor,duplex,meltWalls,apronHeight,clamp,mix,railLevel,hotTrack,taps,ramp} from './plant_melt_plan.js';
import {boxBlock,bloom,iron,zinc,steel,rail,rust,slab,green,mill,oil,copper,signal,light,dark,ochre,coke,glass,pale,cool,tau} from './plant_metal_art.js';
import {runway} from './plant_metal_lifting.js';

export const hearthDeck=5.88;
export const castingLane=s=>26.648-.0095*(s+46.532);
export const lowerRoad=s=>62.848+.0128*(s+45.964)-3.05*Math.pow(clamp((s+5)/56.364),1.86);
export const lowerLane=s=>lowerRoad(s)+(.0366*ramp(s,-5,51.364))-(lowerRoad(51.364)+.0366-60.64)*ramp(s,-5,51.364);
export const mainRailHeight=(s,q)=>railLevel(s,q);
export const steelStairs=[
  [-46.2,-8.1,-35.5,-8.1],
  [46.8,-9.05,36.2,-9.05]
];
export function levelAt(s,q){
  for(const [a,u,b,v] of steelStairs)if(Math.min(a,b)-.06<=s&&s<=Math.max(a,b)+.06&&Math.abs(q-u)<.87){
    return mix(floor(a,u),hearthDeck,ramp(s,a,b));
  }
  if(s>=-35.55&&s<=36.25&&q>=-12.48&&q<=12.9)return hearthDeck;
}
export function yardDeck(K,blocks,ctx) {
  const {box,bar,rod,drum,face,tube,fence,stair,girder,truss}=K;
  const block=(...args)=>boxBlock(blocks,...args);
  let seed=97415;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // Cover only the surveyed footprint. Ramp to the same railhead as the
  // yard. These panels meet along their edges, even where two roofs overlap.
  function paving(x0,x1,q0,q1,skew=0,origin=0) {
    const steps=Math.ceil((x1-x0)/3),strips=Math.ceil((q1-q0)/2.2);
    const pt=(i,j)=>{
      const s=mix(x0,x1,i/steps),q=mix(q0,q1,j/strips)+skew*(s-origin);
      return [s,q,floor(s,q)];
    };
    for(let i=0;i<steps;i++)for(let j=0;j<strips;j++){
      const c=rand();face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c<.28?0x655f55:c<.65?0x746b5d:0x6b6357);
    }
  }
  paving(-53,53,-13,13);
  paving(53,112.3,-13.6,4.65);
  paving(53,119.1,4.65,30.81);
  paving(-25.18,53,13,30.8);
  paving(-25.18,51.38,30.8,72.39);
  paving(51.38,94.2,30.81,47.45);
  paving(-28.25,-25.18,13,15.1);
  // The west cross-bay is 0.9 degrees out of square.
  for(let j=0;j<28;j++)for(let i=0;i<8;i++){
    const pt=(dx,dq)=>{
      const s=mix(-46.95,-25.18,dx/8),q=mix(14.88-.01571*(s+36),67.41-.01571*(s+36),dq/28);
      const x=mix(-46.95+.01571*q,-25.18,dx/8);
      return [x,q,floor(x,q)];
    };
    face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),rand()>.6?0x665e52:0x71685c);
  }
  function line(a,d,qfn,metal=rail){
    const n=Math.ceil((d-a)/2.7);
    for(let i=0;i<n;i++){
      const l=mix(a,d,i/n),r=mix(a,d,(i+1)/n);
      const pt=(x,off,h)=>[x,qfn(x)+off,railLevel(x,qfn(x))+h];
      face(pt(l,-1.14,-.033),pt(r,-1.14,-.033),pt(r,1.14,-.033),pt(l,1.14,-.033),dark);
      for(const t of [-1,1]){
        bar(pt(l,t*.76,-.043),pt(r,t*.76,-.043),.094,.086,metal);
        bar(pt(l,t*.89,-.06),pt(r,t*.89,-.06),.029,.069,iron);
      }
      for(const h of [.16,.5,.84])bar(pt(mix(l,r,h),-1.13,-.057),pt(mix(l,r,h),1.13,-.057),.19,.062,iron);
    }
  }
  function buffer(x,q,d){
    for(const k of [-1,1]){
      const a=q+.76*k,y=railLevel(x,q);
      bar([x,a,y],[x,a,y+1.06],.155,.19,steel);
      bar([x,a,y+.98],[x+d*1.44,a,y],.18,.17,rust);
    }
    box(x,q,railLevel(x,q)+.76,.26,2.13,.28,rust);
    block(x,q,.63,2.22);
  }
  // Real openings share the same threshold and apron as the walker.
  for(const gate of meltWalls.flatMap(e=>e.portals)){
    const {s,q,u,v,ns,nq,w,rail}=gate;
    const pt=(x,z,h=0)=>{
      const a=s+u*x+ns*z,b=q+v*x+nq*z;
      return [a,b,apronHeight(gate,a,b,ctx.ground)+h];
    };
    const B=w-.06;
    const spans=rail?[[-B,-.878],[-.623,.623],[.878,B]]:[[-B,B]];
    for(const [a,b] of spans){
      face(pt(a,-.09),pt(b,-.09),pt(b,2.661),pt(a,2.661),slab);
      face(pt(a,-.09,.002),pt(b,-.09,.002),pt(b,.31,.002),pt(a,.31,.002),steel);
      for(const z of [.327,1.41,2.51])bar(pt(a,z),pt(b,z),.038,.026,iron);
    }
    for(const k of [-1,1]){
      const x=k*B;
      face(pt(x,.07),pt(x,2.64),pt(x,2.64,-.056),pt(x,.07,-.562),iron);
      const p=pt(x,.09);
      for(let i=0;i<5;i++)box(p[0],p[1],p[2]+i*.231,.148,.151,.236,i%2?dark:ochre);
    }
  }
  // OSM ways 687, 640, 652, the pair through the blue end and way 707.
  line(-53,29.5,s=>4.85);buffer(29.42,4.85,-1);
  line(44.3,108.8004,s=>mix(hotTrack,-4.0126,ramp(s,104,108.8004)));buffer(44.5,hotTrack,1);
  line(-21.5,90.6,s=>mix(37.59,37.63,ramp(s,56,90.6)));buffer(-21.35,37.59,1);
  line(-46.532,42.2,castingLane);buffer(41.98,castingLane(41.98),-1);
  line(-46.034,43.2,s=>58.365);buffer(43.1,58.365,-1);
  line(-45.964,51.364,lowerLane);
  // Internal transfer track. It is not a continuation of the 50 t line.
  line(42.95,108.5,s=>20.25);buffer(108.36,20.25,-1);
  line(59,108,s=>8.69);buffer(59.16,8.69,1);buffer(107.81,8.69,-1);
  // Slender columns with riveted bases, diagonal knees and suspended light.
  const lights=[];
  function post(s,q,base,h,r=.4) {
    box(s,q,base,.79,.83,.58,slab);
    box(s,q,base+.58,.76,.67,.114,dark);
    box(s,q,base+.68,r*.46,r,h-base-.68,iron);
    for(const k of [-1,1])box(s+k*r*.52,q,base+.66,.082,r*1.24,h-base-.66,steel);
    for(let j=1.37;j<h-base-.1;j+=2.92)box(s,q,base+j,r*1.28,r*1.28,.144,dark);
    block(s,q,.77,.83,base,h-base);
  }
  function hall(a,b,u,v,h,pitch,noColumn=()=>false,raised=false) {
    const n=Math.ceil((b-a)/pitch),w=(v-u)/2;
    for(let i=0;i<=n;i++){
      const s=mix(a,b,i/n);
      truss([s,u,h-1.56],[s,v,h-1.56],1.41,2*Math.ceil(w/1.38),iron,.099);
      for(const k of [-1,1]){
        const q=k<0?u:v;
        if(!noColumn(s,q,i)) {
          post(s,q,floor(s,q),h);
          bar([s,q,h-3.24],[s,q-k*1.84,h-1.46],.184,.244,steel);
        }
        if(i%2===0||w>11){
          const x=q-k*w*.51;
          bar([s,x,h-1.56],[s,x,h-2.135],.043,.043,oil);
          rod(s,x,h-2.39,.35,.28,iron,.128,10,false);
          rod(s,x,h-2.42,.287,.04,light,.31,10);
          lights.push([s,x,h-2.49,1.77]);
        }
      }
    }
    for(const v0 of [u,v,(u+v)/2-w*.52,(u+v)/2+w*.52])girder([a,v0,h-.29],[b,v0,h-.29],.25,.44,steel);
    // A saw-toothed band of diffuse light under the real longitudinal lantern.
    if(!raised)return;
    const mid=(u+v)/2;
    for(let i=0;i<n;i++){
      const x=mix(a,b,(i+.5)/n),d=(b-a)/n;
      for(const k of [-1,1]){
        const q=mid+k*2.05;
        box(x,q,h+.14,d-.15,.056,1.44,i%4===2?0x97a8a4:cool);
        for(const y of [.14,.85,1.59])box(x,q,h+y,d,.14,.063,steel);
        for(let j=0;j<5;j++)box(x+d*(j/5-.5),q,h+.14,.064,.137,1.48,iron);
      }
      if(i%2===0)bar([x-d/2,u,h-.04],[x+d/2,mid,h-.08],.108,.093,dark);
    }
  }
  hall(-52.43,51.87,-12.37,12.46,20.86,8.2,(s,q)=>q>0&&s>-31&&s<34,true);
  hall(-45.58,-26.41,15.95,66.52,22.5,8,(x,q,k)=>k>0&&k<3);
  hall(-25,51.55,13.68,30.02,20.18,8.54,(s,q)=>q<20&&s<34,true);
  hall(-24.3,50.34,31.95,51.35,19.19,8,(s,q)=>q>50||Math.abs(s-15)<2.5);
  hall(-24.3,50.34,51.35,71.6,19.19,8,()=>false,true);
  hall(54.1,111.3,-12.79,4.02,19.68,8.5,(s,q)=>q>0&&s>93);
  hall(53.68,118.47,5.41,30.14,24.87,8.6,(s,q)=>q<10&&(s>93||s<56));
  hall(52.55,93.08,31.85,46.45,24.29,7.7);
  // Cross-bay to casting, passage and shunt clearance through the staggered eaves.
  for(const [x0,x1,q]of [[-25.8,-24.91,45.4],[45.42,45.56,21.86],[52.89,53.16,21.88]]){
    box((x0+x1)/2,q,18.64,x1-x0,q>40?32:17.1,.118,iron);
  }
  for(const [x0,x1,q0,q1,h] of [[-51.6,50.6,-11.69,11.86,16.62],
    [-25,45,14.32,29.63,16.17],[-24.2,50,32.53,50.76,15.18],
    [-24.2,50,51.96,71.04,15.18],[54.48,115.6,6.23,29.65,20.88],[54,111.12,-11.98,5.62,15.48]]){
    runway(K,x0,x1,q0,q1,h);
  }
  // Suspended water, gas and cable headers with hangers under the runway.
  for(const [x0,x1,q,h,n]of [[-51,52,-11.52,11.7,5],[-30.3,31,13.55,11.84,6],[-43,45,30.19,10.6,3],[53.9,117,29.46,12.8,5],[-23,49,71.08,10.8,4]]){
    for(let i=0;i<n;i++){
      const v=h+.26*i;
      drum([x0,q,v],[x1,q,v],i%3?.067:.112,i%2?iron:rail,7);
      for(let s=x0+1;s<x1;s+=8.34)drum([s,q,v],[s+.105,q,v],i%3?.092:.151,steel,7)
    }
    for(let x=x0+1;x<x1;x+=5.72){
      bar([x,q-.24,h-.05],[x,q-.24,h+n*.26],.105,.11,iron);
      for(const y of [h-.11,h+n*.26])bar([x,q-.28,y],[x,q+.62,y],.105,.117,dark);
    }
    // Elbows return into the plant, not into the middle of the aisle.
    for(const x of [x0,x1])bar([x,q,h-.23],[x,q,h+n*.26],.36,.36,iron);
  }
  // Glazing on the inside of the steel shell. Daylight goes through the
  // upper sashes. Keep the actual gate dimensions clear below the transom.
  function panes(a,d,q,h,H,step){
    const n=Math.ceil((d-a)/step),pitch=(d-a)/n;
    for(let i=0;i<n;i++){
      const x=a+pitch*(i+.5);
      box(x,q,h,pitch-.39,.059,H,i%7===2?0x798a8a:i%3?0xb1c3c3:0x93aeaf);
      for(const j of [-2,-1,0,1,2])box(x+j*(pitch-.39)/5,q,h,.067,.17,H,iron);
      for(const y of [h,h+H*.33,h+H*.66,h+H])box(x,q,y,pitch,.159,.072,iron);
    }
  }
  panes(-52,51,-12.78,14.05,3.93,6.27);
  panes(54,111,-13.32,9.48,3.41,6.45);
  panes(-24,49,72.01,11.79,3.33,6.36);
  for(const [x,a,d,h] of [[-52.65,-12,12,9.96],[118.79,6,29,15.88],[50.98,32,71,9.63]]){
    const n=Math.ceil((d-a)/1.13),pitch=(d-a)/n;
    for(let i=0;i<n;i++)box(x,a+(i+.5)*pitch,h,.07,pitch-.09,3.89,(i%6===2?0x94a8a9:cool));
    for(let j=0;j<=4;j++)box(x,(a+d)/2,h+j*.97,.22,d-a,.096,iron);
  }
  // At the two furnaces the deck, not a duplicate room, separates the
  // charge platform from the lower service gallery and the scrap line.
  const H=hearthDeck;
  box(.35,.2,H-.39,71.8,25.4,.39,slab);
  for(const q of [-11.36,-4.2,1.96,7.8,12.35]){
    girder([-35.55,q,H-.71],[36.25,q,H-.71],.44,.69,iron);
    for(const s of [-34,-25,-11,1,13,25,35]) {
      if(q===12.35 && s<32)continue;
      box(s,q,floor(s,q),.43,.45,H-floor(s,q)-.75,steel);
      box(s,q,floor(s,q),.76,.81,.6,slab);block(s,q,.73,.82,floor(s,q),H-.39-floor(s,q));
      for(const k of [-1,1])bar([s,q,H-2.42],[s+k*.95,q,H-.94],.145,.187,steel);
    }
  }
  for(let i=0;i<14;i++) {
    const s=-35.1+i*5.45;
    bar([s,-12.28,H-.52],[s,12.8,H-.52],.18,.27,iron);
  }
  for (const [a,q,b] of steelStairs) {
    const base=floor(a,q),dir=Math.sign(b-a);
    stair([a,q,base],[b,q,H],1.58);
    for(const k of [-1,1]){
      fence([b,q+k*.85,H],[b,k<0?-12.3:12.86,H],signal);
      block(b,(q+k*.85+(k<0?-12.3:12.86))/2,.11,Math.abs(q+k*.85-(k<0?-12.3:12.86)),H-.1,1.21);
      block((a+b)*.5,q+k*.82,Math.abs(a-b),.08,-2,H+4);
    }
    for(let i=1;i<5;i++){
      const x=mix(a,b,i*.2),z=mix(base,H,i*.2);
      box(x,q-.52,floor(x,q),.135,.13,z-.13-floor(x,q),steel);
    }
    box(b+dir*.29,q,H+.012,.528,1.62,.018,signal);
  }
  for(const [a,d]of [[-35.55,-28.16],[-5.18,1.77],[24.67,36.25]]){
    fence([a,12.76,H],[d,12.76,H],signal);
    block((a+d)/2,12.76,d-a,.07,H,1.08);
  }
  // Keep the girder ends out of the casting aisle. Bearing posts and pairs
  // of cable outlets are on the piers, between the furnace backs.
  for(const s of [-30.41,-3.21,27.59,34.7]){
    post(s,13.32,floor(s,13.32),20.0);
    bar([s,13.32,13.21],[s,14.32,15.34],.26,.27,iron);
  }
  for(const q of [-7.05,2.07]){
    for(let i=0;i<15;i++)box(-33.6+i*4.68,q,H+.015,3.55,.091,.021,signal);
  }
  for(const s of [-32.3,-4.9,24.8,34]){
    box(s,-10.68,H,1.64,1.65,.55,steel);block(s,-10.68,1.64,1.65,H,.55)
  }
  ctx.flare=bloom(ctx.root,'Светильники под фермами',lights,0xffedc3);
}
