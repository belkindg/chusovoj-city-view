import {bath} from './plant_melt_surface.js';
import {tools,group,iron,steel,rail,zinc,copper,green,ochre,signal,oil,coke,rust,mill,slab,pale,dark,glass,light,white,fire,molten,tau} from './plant_metal_art.js';
import {mix,smooth} from './plant_melt_plan.js';

// Open steel shell. Ends of the two trunnions also locate the double hooks
// of the traverse. The suspension does not rotate when a vessel tips.
export function pot(K,s,q,y,r,h,kind='iron') {
  const {bar,box,tube,rod,disk,drum}=K, cast=kind==='steel',n=24;
  const a=cast?.784:.734,pivot=y+.63*h;
  rod(s,q,y,r*a,h,cast?steel:rust,r,n,false);
  disk(s,q,y,r*a,dark,n);
  rod(s,q,y+.105,r*(a-.075),h-.104,slab,r*.914,n,false);
  disk(s,q,y+.107,r*(a-.077),coke,n);
  for(const [f,t,c] of [[0,.08,dark],[.17,.067,iron],[.56,.16,steel],[.86,.046,copper],[.94,.065,zinc]]) {
    const R=r*(a+(1-a)*(f+t))+.043;
    rod(s,q,y+h*f,R,t*h,c,R,n,false)
  }
  // The refractory lip and tapped spout are hollow. No disk over the metal.
  for(let j=0;j<n;j++){
    const p=(k,v,dh)=>[s+v*Math.cos(tau*k/n),q+v*Math.sin(tau*k/n),y+h+dh];
    K.face(p(j,r*1.01+.047,.009),p(j+1,r*1.01+.047,.009),p(j+1,r*.91,0),p(j,r*.91,0),j%4?zinc:pale);
    if(j%2===0)rod(s+r*.994*Math.cos(tau*j/n),q+r*.994*Math.sin(tau*j/n),y+.851*h,.051,.094,oil,.049,5)
  }
  for(const k of [-1,1]){
    const x=s+k*r*.909;
    box(x,q,y+h*.243,r*.17,r*.69,h*.59,iron);
    for(const v of [-1,1]){
      const d=q+v*r*.302;
      bar([x,d,y+h*.82],[s+k*r*.788,d,y+h*.22],.087,.12,zinc);
      for(const f of [.4,.585,.786])drum([x,d,y+f*h],[x+k*.165,d,y+f*h],.055,dark,6);
    }
    drum([s+k*.907*r,q,pivot],[s+k*(r+.456),q,pivot],r*.143,rail,14);
    drum([s+k*(r+.413),q,pivot],[s+k*(r+.496),q,pivot],r*.208,dark,16);
  }
  if(cast){
    box(s+.36*r,q,y-.1,r,.53,.16,steel);
    drum([s,q,y-.19],[s,q,y+.055],.146,dark,12);
    box(s+r*1.04,q,y+.22,.18,.32,h*.44,iron)
  }
}
export function liftingPot(T,parent,m,title,r,h,kind='iron'){
  const o=group(parent,title);
  const K=tools(T,o,m);pot(K,0,0,-h*.63,r,h,kind);K.finish(title);
  const low=.115-.63*h,top=.363*h,base=r*(kind==='steel'?.7:.65),edge=r*.91;
  const surface=bath(o,[[low,base],[top,edge]]);
  function fill(level){
    surface.set(level>.03?level:0,0,mix(low,top,level));
  }
  // The transfer curves for the rising and falling levels use the same
  // interval. At the start of a pour the free surface first meets the lip.
  function pour(t,level,begin,from,to,back,end){
    if(t<=begin||t>=end){fill(level);return 0}
    const R=mix(base,edge,.9);
    const full=Math.PI*.9*(top-low)*(base*base+base*R+R*R)/3;
    const angle=surface.tip(t,full,.008,begin,from,to,back,end);
    surface.set(full*(1-smooth(t,from,to)),angle);
    return angle;
  }
  return {o,fill,pour};
}
// Two end trucks, twin box girders and a traversing trolley. Bridge wheels
// sit on the actual hall runway. The operator's cabin travels with the bridge.
export function bridge(T,parent,m,title,left,right,y,s,colour=ochre,cabSide=1) {
  const o=group(parent,title,s,0,y);
  const K=tools(T,o,m),{bar,box,drum,fence}=K;
  const q=(left+right)/2,w=right-left;
  for(const k of [-1,1]){
    const x=k*1.26,v=k<0?left:right;
    box(x,q,.28,.55,w+.18,1.23,colour);
    box(x,q,1.44,.75,w+.24,.11,iron);
    box(x,q,.24,.69,w+.26,.105,iron);
    for(let i=left+.35;i<right;i+=1.38)box(x,i,.31,.641,.079,1.12,copper);
    box(x,q,1.543,.102,w+.31,.105,rail);
    fence([k*1.79,left+.24,1.51],[k*1.79,right-.24,1.51],steel);
    box(k*1.69,q,1.425,.53,w,.098,slab);
    box(0,v,.21,5.25,.48,.82,iron);
    for(const a of [-2.04,2.04])drum([a,v-.33,.285],[a,v+.33,.285],.284,dark,12);
  }
  const v=cabSide>0?right-2:left+2;
  box(0,v,-1.94,2.4,1.87,.99,colour);
  box(0,v,-.961,2.26,1.71,1.22,glass);
  for(const k of [-1,1])for(const a of [-1,0,1])box(a*1.12,v+k*.883,-1,.09,.099,1.39,steel);
  box(0,v,.21,2.44,1.95,.14,steel);
  for(let j=0;j<4;j++)bar([-.94+.56*j,v-.946,-1.86],[-.7+.56*j,v-.946,-1.32],.025,.22,oil);
  K.finish('Мост, концевые балки и кабина');
  const trolley=group(o,'Грузовая тележка',0,q,0);
  const U=tools(T,trolley,m);
  U.box(0,0,1.762,3.26,2.49,.35,iron);
  for(const k of [-1,1]){
    U.drum([k*1.19,-.82,2.35],[k*1.19,.82,2.35],.414,steel,12);
    U.box(k*1.37,0,1.681,.18,2.48,.18,dark);
    for(const j of [-1,1])U.drum([k*1.26-.11,j*.89,1.76],[k*1.26+.11,j*.89,1.76],.116,dark,8);
  }
  U.box(0,0,2.03,1.4,1.43,.59,mill);
  U.finish('Лебёдка и барабаны');
  return {o,trolley,y,K};
}
export function suspension(T,crane,m,reach,dy=2.5,colour=ochre) {
  const {trolley,y}=crane;
  const hook=group(trolley,'Траверса и парные крюки');
  const K=tools(T,hook,m);
  K.box(0,0,dy,reach*2+.4,.69,.63,colour);
  K.box(0,0,dy+.58,reach*2+.48,.79,.11,steel);
  for(const k of [-1,1]){
    K.drum([k*.59,-.51,dy+.55],[k*.59,.51,dy+.55],.452,dark,14);
    K.drum([k*.59,-.54,dy+.55],[k*.59,.54,dy+.55],.214,iron,12);
    K.bar([k*(reach+.07),-.255,dy+.4],[k*reach,-.323,.01],.18,.21,steel);
    K.bar([k*reach,-.32,.01],[k*reach,-.11,-.324],.18,.21,steel);
    K.bar([k*reach,-.11,-.324],[k*reach,.31,-.221],.19,.22,steel);
    K.bar([k*reach,.31,-.221],[k*reach,.35,.108],.18,.22,steel);
  }
  K.finish('Подвес');
  const lines=group(trolley,'Четыре ветви полиспаста');
  const B=tools(T,lines,m);
  for(const k of [-1,1])for(const j of [-1,1])B.bar([k*.64,j*.362,0],[k*.64,j*.362,1],.042,.042,oil);
  B.finish('Ветви');
  return (s,q,pin)=>{
    crane.o.position.x=s;trolley.position.z=q;hook.position.y=pin-y;
    lines.position.y=pin-y+dy+.54;
    lines.scale.y=Math.max(.01,1.79-lines.position.y);
  }
}
export function runway(K,start,end,a,b,y,pitch=7) {
  for(const q of [a,b]) {
    K.girder([start,q,y-.57],[end,q,y-.57],.54,.9,steel);
    K.box((start+end)/2,q,y-.14,end-start,.139,.14,rail);
    for(const s of [start,end])K.box(s,q,y-.07,.24,.55,.67,rust);
    const count=Math.ceil((end-start)/pitch);
    for(let j=0;j<=count;j++){
      const s=mix(start,end,j/count);
      K.box(s,q,y-1,.39,.565,.86,iron);
    }
  }
}


// A separate hoist takes up the tail lug. Its moving block follows the lug
// on the rotating shell. The main hooks continue to carry the trunnions.
export function tipHoist(T,trolley,y,m,bowl,r,h,compact=false){
  const L=tools(T,bowl.o,m),arm=r+.209,drop=.365*h;
  for(const side of [-1,1]){
    const x=.162*side;
    L.bar([x,-r*.79,-drop+.186],[x,-arm,-drop],.132,.106,iron);
    L.bar([x,-r*.767,-drop-.19],[x,-arm,-drop],.132,.097,rail);
  }
  L.drum([-.223,-arm,-drop],[.223,-arm,-drop],.074,zinc,10);
  L.finish('Серьга на задней стенке');
  const q=-arm-.607,top=compact?.53:1.73;
  const U=tools(T,trolley,m);
  for(const k of [-1,1]){
    U.box(k*.676,q*.51,top-.07,.169,-q+.46,.237,steel);
    U.box(k*.478,q,top+.046,.123,.61,.491,iron);
  }
  U.drum([-.558,q,top+.36],[.558,q,top+.36],.307,green,14);
  U.drum([-.31,q,top+.36],[.31,q,top+.36],.333,dark,14);
  U.finish('Лебёдка вспомогательного подъёма');
  const bottom=group(trolley,'Крюк кантовки');
  const B=tools(T,bottom,m);
  B.drum([-.11,0,.516],[.11,0,.516],.224,iron,14);
  for(const side of [-1,1])B.box(side*.128,0,.298,.041,.308,.393,ochre);
  B.bar([0,-.124,.458],[0,-.124,.033],.085,.093,zinc);
  B.bar([0,-.124,.033],[0,-.03,-.113],.087,.107,zinc);
  B.bar([0,-.03,-.113],[0,.113,-.067],.088,.108,zinc);
  B.bar([0,.113,-.067],[0,.148,.054],.094,.106,zinc);
  B.finish('Крюковая обойма');
  const twin=group(trolley,'Канаты кантовки');
  const C=tools(T,twin,m);
  for(const side of [-1,1])C.bar([0,side*.184,0],[0,side*.184,1],.036,.036,oil);
  C.finish('Полиспаст кантовки');
  return (pin,a,k)=>{
    const v=mix(q-.164,-arm*Math.cos(a)-drop*Math.sin(a),smooth(k,.73,1));
    const z=mix(-1.46,pin-y+arm*Math.sin(a)-drop*Math.cos(a),smooth(k,0,.85));
    bottom.position.set(0,z,v);
    const dh=top-z-.196;
    twin.position.set(0,z+.516,v);
    twin.rotation.x=Math.atan2(q-v,dh);
    twin.scale.y=Math.hypot(dh,q-v);
  };
}
