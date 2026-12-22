// Object 409. A red, tall single building without a mapped rail connection.
// This is an interpretation of its volume, not an identification of its shop.
import {group,tools,rail,green,dark,oil,zinc,pale,ochre,signal,slab,light,iron,steel,mill,glass,cool,copper,tau} from './plant_metal_art.js';
import {post,lamp,sign} from './plant_bay_room.js';
import {bridge,runway} from './plant_metal_lifting.js';
import {motor,cabinet,dial,tap} from './plant_bay_parts.js';
import {mix,ramp,smooth,moveRamp} from './plant_melt_plan.js';
const low=.43,M=6.73,N=12.09,high=17.36,Y=22.403,gate=-1.976,sea=0x437774;
function building(ctx){
  const {K,deck,step,stop}=ctx,{bar,box,girder,truss,rod,tube,fence}=K;
  box(0,0,-.64,24.636,20.684,1.07,0x837566);
  for(const k of [-1,1]){
    for(let i=0;i<=4;i++){
      const x=-11.47+i*5.735,q=k*9.734;
      post(ctx,x,q,low,25.778,.412,0x51665b);
      bar([x,q,18.565],[x,q-.974*k,21.338],.357,.391,green);
      box(x,q-.44*k,21.149,.843,1.69,.414,steel);
      if(i<4){
        for(const y of [5.821,11.279,16.662,24.45])girder([x,q,y],[x+5.737,q,y],.19,.212,iron);
        for(const h of [6.41,16.842,25.721])lamp(K,x+2.854,k*(h<20?8.424:6.329),h,.379);
      }
    }
    for(const y of [3.443,8.155,15.087,20.266]){
      const a=y===3.443?1:0;
      const p=k*12.06;
      for(let i=0;i<(a?3:1);i++)K.drum([p,-9.601,y+i*.251],[p,9.595,y+i*.251],.072,i===1?copper:steel,9);
    }
    for(let j=-1;j<=1;j++)lamp(K,k*4.058,j*6.255,25.77,1.033);
    tube([[k*11.61,-8.704,low],[k*11.61,-8.704,24.122],[k*11.241,-9.12,24.62],[k*10.122,-9.25,24.62]],.176,steel,12);
    for(let j=0;j<10;j++)rod(k*11.61,-8.704,1.47+j*2.361,.218,.071,rail);
  }
  for(let x=-11.47;x<11.6;x+=5.735)truss([x,-9.867,25.58],[x,9.83,25.58],1.06,18,green,.137);
  for(let q=-9.85;q<10;q+=2.46)girder([-12.14,q,26.61],[12.14,q,26.61],.204,.236,steel);
  runway(K,-11.726,11.726,-8.793,8.793,Y,5.77);
  // The landings lead to glazing on each photographed band. Preserve a
  // clear lifting well through all three levels, including over the doorway.
  deck(M,-12.17,-9.95,-7.903,10.098,0x827c6c);
  deck(M,-7.904,6.695,11.26,9.884);
  deck(N,-12.143,-10.082,-7.97,9.94);
  deck(N,-7.97,-10.082,10.84,-6.842);
  deck(high,-12.148,-10.063,-8.021,10.017);
  for(const k of [-1,1])deck(high,-8.021,k<0?-10.063:7.28,11.431,k<0?-7.28:10.017);
  deck(high,9.114,-7.28,11.431,7.28);
  step([-10.519,6.992,low],[-10.519,-5.29,M],1.403);
  step([-8.924,-4.634,M],[-8.924,5.914,N],1.352);
  step([-10.539,5.585,N],[-10.539,-4.482,high],1.384);
  function guard(a,b,y){
    const [x,q]=a,[u,v]=b;
    fence([x,q,y],[u,v,y],ochre);
    stop((x+u)*.5,(q+v)*.5,Math.abs(x-u)+.077,Math.abs(q-v)+.077,y,1.06);
    bar([x,q,y+.067],[u,v,y+.067],.087,.139,iron);
  }
  for(const [y,a,b,x]of [[M,-9.762,6.71,-7.989],[N,-6.98,9.89,-8.06],[high,-7.38,7.39,-8.101]])guard([x,a],[x,b],y);
  for(const [y,a,b,q]of [[M,-7.98,11.11,6.782],[N,-8,10.727,-6.952],[high,-8.087,9.151,-7.369],[high,-8.085,9.157,7.361]]){
    guard([a,q],[b,q],y);
    girder([a,q,y-.296],[b,q,y-.296],.19,.35,green);
    for(let j=0;j<4;j++){
      const x=mix(a,b,(j+.5)/4);
      bar([x,Math.sign(q)*9.547,y-2.51],[x,q,y-.221],.114,.219,green);
      box(x,(q+Math.sign(q)*9.702)*.5,y-.271,.186,9.718-Math.abs(q),.201,iron);
    }
  }
  guard([9.217,-7.373],[9.217,7.368],high);
  guard([-9.737,-5.185],[-9.737,7.009],M);
  guard([-9.688,-4.634],[-9.688,5.874],N);
  guard([-9.753,-4.451],[-9.753,5.559],high);
  for(const [x,y,q]of [[-7.989,M,-9.71],[-8.06,N,9.702],[11.183,M,9.712],[10.753,N,-9.776]])
    if(x>0)guard([x,q],[x,.705*q],y);
  for(const h of [M,N,high]){
    for(const q of [-8.17,8.211]){
      bar([-12.062,q,h-2.419],[-8.041,q,h-.132],.177,.18,pine);
      girder([-12.062,q,h-.327],[-8.041,q,h-.327],.234,.434,steel);
    }
    girder([-8.053,-9.714,h-.319],[-8.053,9.714,h-.319],.281,.421,green);
  }
  for(const [q,y,n]of [[-10.187,11.632,4],[10.187,17.793,4]]){
    for(let i=0;i<n;i++){
      const x=(i-1.5)*(q<0?5.93:6.78),w=q<0?2.5:3.25,h=q<0?3.33:2.4;
      box(x,q,y,w,.066,h,0xadc1bb);
      for(let j=0;j<=5;j++)box(x+(j/5-.5)*w,q,y,.053,.149,h,steel);
      for(let j=0;j<=4;j++)box(x,q,y+h*j/4,w,.149,.062,steel);
    }
  }
}
const pine=0x546859;
function cableDrum(K,x,q,y,r=.613,w=2.04){
  const {drum,bar}=K;
  const v=(s,a=0,b=0)=>[x+s,q+a,y+b];
  drum(v(-w*.743),v(w*.743),r*.221,rail,12);
  drum(v(-w*.476),v(w*.476),r*.778,0x646767,18);
  for(let i=0;i<24;i++){
    const s=(i-11.5)*w*.038;
    drum(v(s-.023),v(s+.023),r*.797,i%3===0?steel:0x878276,16,false);
  }
  for(const k of [-1,1]){
    const b=k*w*.47;
    drum(v(b-k*.05),v(b+k*.062),r,0x42675f,20);
    drum(v(b+k*.067),v(b+k*.153),r*.331,steel,14);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      bar(v(b+k*.067),v(b+k*.067,Math.sin(a)*r*.887,Math.cos(a)*r*.887),.063,.062,green);
    }
  }
}

function delivery(ctx){
  const {root,m,f,ground,T,K,actors,stop,moving}=ctx;
  const {box,bar,rod,drum}=K;
  const pad=q=>{
    if(q<=10.35)return low;
    const g=z=>ground.heightAt(...f.world(gate,z))-f.y+.032;
    return q<12.79?mix(low,g(12.79),(q-10.35)/2.44):g(q);
  };
  // The cart is hauled through the door along a short apron, not a siding.
  for(let j=0;j<7;j++){
    const a=12.79+j*1.26,b=a+1.259;
    const p=(k,q)=>[gate+2.017*k,q,pad(q)];
    K.face(p(-1,a),p(1,a),p(1,b),p(-1,b),j%2?0x746957:0x796e5e);
    for(const k of [-1,1])bar(p(k,a),p(k,b),.074,.038,steel);
  }
  for(const k of [-1,1]){
    for(let i=0;i<11;i++)box(gate+k*1.817,-.64+i,low+.008,.083,.661,.015,signal);
    const x=gate+k*1.98;
    box(x,10.038,low,.186,.171,3.981,steel);
    for(let i=0;i<7;i++)box(x,9.953,low+i*.214,.196,.03,.215,i%2?ochre:dark);
  }
  const body=group(root,'Подкатная тележка'),B=tools(T,body,m);
  B.box(0,0,.568,3.113,4.023,.216,0x897455);
  for(const k of [-1,1]){
    B.box(k*1.49,0,.468,.171,4.058,.261,pine);
    B.box(0,k*1.965,.414,3.03,.182,.256,steel);
    for(let i=0;i<9;i++)B.box(-1.33+i*.336,k*2.069,.438,.291,.032,.156,i%2?dark:ochre);
    const a=k*1.34;
    B.drum([-1.493,a,.302],[1.493,a,.302],.096,iron,9);
    for(const d of [-1,1]){
      B.drum([1.106*d,a,.304],[1.39*d,a,.304],.307,oil,14);
      B.drum([1.39*d,a,.304],[1.427*d,a,.304],.175,rail,12);
      B.drum([1.42*d,a,.304],[1.458*d,a,.304],.093,green,9);
    }
  }
  function saddle(K,x,q,y){
    for(const k of [-1,1]){
      const s=x+k*1.32;
      K.box(s,q,y,.292,1.518,.201,steel);
      K.box(s,q,y+.199,.196,.593,.512,green);
      K.box(s,q,y+.689,.26,.426,.108,iron);
      for(const d of [-1,1])K.bar([s,q+d*.568,y+.179],[s,q+d*.136,y+.834],.146,.089,steel);
    }
  }
  saddle(B,0,0,.789);
  B.finish('Ходовая часть и ложементы');
  const motorQ=-7.639,endX=5.69,endQ=-1.14,startQ=2.093;
  box(gate,motorQ,low,4.76,2.173,.452,slab);
  box(gate,motorQ,low+.408,4.566,1.716,.15,steel);
  motor(K,gate-1.557,motorQ,low+1.128,.464,1.139,sea);
  drum([gate-1.044,motorQ,low+1.149],[gate+1.267,motorQ,low+1.149],.177,steel,10);
  for(const k of [-1,1])box(gate+k*.816,motorQ,low+.49,.214,.533,.939,green);
  stop(gate,motorQ,4.783,2.18,low,2.112);
  const reel=group(root,'Лебёдка подачи',gate,motorQ,low+1.139);
  const V=tools(T,reel,m);cableDrum(V,0,0,0,.489,1.18);V.finish();
  const rope=group(root,'Тяговый канат',gate,0,low+.579);
  const Z=tools(T,rope,m);
  Z.drum([0,0,0],[0,1,0],.029,steel,7);Z.finish();
  const drumPart=group(root,'Сменный барабан');
  const R=tools(T,drumPart,m);cableDrum(R,0,0,0);R.finish();
  box(endX,endQ,low,4.924,2.439,.452,slab);
  box(endX,endQ,low+.443,4.704,2.288,.156,iron);
  saddle(K,endX,endQ,low+.599);
  stop(endX,endQ,4.999,2.48,low,1.89);
  for(const q of [-1.14,2.093])for(const k of [-1,1]){
    const x=(q<0?endX:gate)+k*2.477;
    box(x,q,low+.018,.079,3.851,.019,0xcc9a5c);
  }
  const crane=bridge(T,root,m,'Монтажный мост',-8.793,8.793,Y,gate,0xb87d38,-1);
  const cable=group(crane.trolley,'Подвеска'),C=tools(T,cable,m);
  for(const k of [-1,1])for(const d of [-1,1])C.box(k*.617,d*.173,0,.037,.035,1,oil);C.finish();
  const grip=group(crane.trolley,'Траверса');
  const A=tools(T,grip,m);
  A.box(0,0,1.814,2.476,.338,.227,ochre);
  for(const k of [-1,1]){
    A.drum([k*.61,-.168,2.648],[k*.61,.168,2.648],.226,steel,12);
    A.bar([k*.61,0,2.604],[k*1.047,0,1.946],.112,.128,iron);
  }
  A.finish();
  const forks=[];
  for(const k of [-1,1]){
    const o=group(grip,'Захват шейки вала');
    const F=tools(T,o,m);
    F.bar([0,0,1.911],[0,.219,.339],.065,.092,steel);
    F.tube([[0,.216,.344],[0,.201,-.073],[0,.116,-.179],[0,-.074,-.181],[0,-.18,-.087],[0,-.181,.061]],.046,rail,8);
    F.finish();forks.push([k,o]);
  }
  actors.push(t=>{
    const travel=moveRamp(t,218,245),q=mix(17.917,startQ,travel);
    const z1=pad(q-1.34),z2=pad(q+1.34),y=(z1+z2)/2;
    body.position.set(gate,y,q);body.rotation.x=-Math.atan2(z2-z1,2.68);
    reel.rotation.x=-travel*31.062;
    const length=q-2.065-motorQ,dy=y-low+.041;
    rope.position.set(gate,low+.527,motorQ);rope.rotation.x=-Math.atan2(dy,length);
    rope.scale.y=Math.hypot(length,dy);
    const reach=moveRamp(t,245,255)-moveRamp(t,318,331);
    const close=smooth(t,255,258)-smooth(t,315,318);
    const up=moveRamp(t,258,275)-moveRamp(t,298,315);
    const slide=moveRamp(t,275,298);
    const x=mix(gate,endX,slide),v=mix(startQ,endQ,slide);
    const h=low+1.724-.19*slide+up*9.763;
    if(t<245){
      body.updateMatrix();drumPart.position.set(0,1.724,0).applyMatrix4(body.matrix);drumPart.rotation.x=body.rotation.x;
    }else{drumPart.position.set(x,h,v);drumPart.rotation.x=0}
    crane.o.position.x=x;crane.trolley.position.z=v;
    grip.position.y=h+(1-reach)*5.48-Y;cable.position.y=grip.position.y+2.648;
    cable.scale.y=1.816-cable.position.y;
    for(const [k,o]of forks)o.position.x=k*(1.133+.516*(1-close));
  });
  moving.push((x,q,h)=>Math.abs(x-gate)<1.851&&Math.abs(q-body.position.z)<2.374&&h<3.18);
  ctx.lift={body,drumPart,grip};
}
function benches(ctx){
  const {K,stop}=ctx,{bar,box,drum,tube,rod}=K;
  // Bearing bench with split housings, pedestal drives and a small gear rack.
  for(const [x,q,start] of [[5.517,-8.037,low],[-5.323,8.767,M],[4.656,-9.089,N]]){
    const w=q>0?3.439:5.989;
    for(const v of [-1,1]){
      box(x+v*(w*.5-.319),q,start,.326,1.124,1.019,pine);
      bar([x+v*(w*.5-.319),q,start+.256],[x,q,start+.95],.089,.106,steel);
    }
    box(x,q,start+.969,w,1.349,.184,steel);
    box(x,q,start+.19,w,1.269,.131,iron);
    for(let i=-1;i<2;i++){
      const a=x+i*.957;
      box(a,q,start+1.149,.714,.671,.122,green);
      drum([a,q-.281,start+1.479],[a,q+.277,start+1.479],.337,sea,14,false);
      for(const d of [-1,1])drum([a,q+.236*d,start+1.479],[a,q+.317*d,start+1.479],.297,zinc,14,false);
    }
    stop(x,q,w,1.4,start,1.91);
  }
  for(let i=0;i<3;i++){
    const x=2.688+i*3.423,q=8.258;
    box(x,q,low,3.183,2.001,.253,slab);
    box(x,q,low+.226,2.854,1.683,.142,steel);
    if(i===2)motor(K,x,q,low+1.18,.648,1.691,green);
    else {
      cableDrum(K,x,q,low+.991,.617,2.019);
      for(const j of [-1,1])box(x+j*1.317,q,low+.347,.182,1.124,.514,green);
    }
    stop(x,q,3.228,2.055,low,1.985);
  }
  for(const j of [-1,1]){
    const x=10.843,q=j<0?-4.78:3.896;
    for(const d of [-1,1])for(const k of [-1,1])box(x+k*.838,q+d*2.854,low,.149,.154,5.344,pine);
    for(let i=0;i<4;i++){
      const h=low+i*1.338;
      box(x,q,h,1.842,5.76,.172,steel);
      box(x-.899,q,h,.118,5.759,.189,i%2?ochre:green);
      for(let k=-1;k<=1;k++){
        const v=q+1.73*k;
        if(i===1||i===3){
          box(x,v,h+.175,1.067,1.461,.687,0x99795b);
          for(const a of [-1,1])box(x,v+a*.53,h+.169,1.092,.087,.724,iron);
        }else{
          rod(x,v,h+.161,.637,.228,iron,.626,17);
          rod(x,v,h+.39,.489,.224,rail,.322,14);
          rod(x,v,h+.599,.22,.099,dark,.22,11,false);
          for(let u=0;u<14;u++)box(x+.597*Math.cos(u*tau/14),v+.597*Math.sin(u*tau/14),h+.21,.166,.153,.16,steel);
        }
      }
    }
    stop(x,q,1.914,5.852,low,5.357);
  }
  for(let i=0;i<3;i++){
    const x=-8.738+1.294*i;
    cabinet(K,x,-9.084,low,1.261,2.417,i===1?sea:green);stop(x,-9.084,1.292,.784);
    tube([[x,-9.12,2.789],[x,-9.12,3.416],[x,-9.27,3.771],[-10.761,-9.27,3.771]],.042,oil,6);
  }
  for(const [x,q] of [[-6.155,-3.632],[-6.115,.788],[-6.211,5.106]]){
    box(x,q,low,2.037,3.371,.317,slab);
    for(const k of [-1,1]){
      const h=low+.328,v=q+k*.778;
      rod(x,v,h,.72,.238,steel,.702,16);
      rod(x,v,h+.221,.366,.119,iron,.301,12);
      rod(x,v,h+.338,.477,.301,pine,.473,12);
      rod(x,v,h+.619,.315,.112,zinc,.289,11);
      rod(x,v,h+.699,.441,.414,iron,.36,12,false);
    }
    stop(x,q,2.092,3.398,low,1.526);
  }
  sign(ctx,'УЧАСТОК СБОРКИ',5.517,-9.721,3.6,4.483);
  sign(ctx,'ЛЕБЁДКА',-1.94,-9.662,2.929,2.361);
  sign(ctx,'ПРОХОД',-10.485,9.983,3.417,1.84,180);
}
export function westTower(ctx){building(ctx);benches(ctx);delivery(ctx);}