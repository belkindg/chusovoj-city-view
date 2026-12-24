// The two short flights either side of the red canopy on Коммунистическая,
// visible looking east from 57.797832, 58.276394. The map's 18 m DEM
// runs almost flat across this bank. Keep both streets at their own levels.
import {beam} from './plant.js';
import {block} from './architecture.js';
import {paint} from './newtown_forms.js';
import {roadFrame,ground,grade,located,paving,barrier,turn,steel,iron,light,slab,grey} from './newtown_stops_kit.js';

const stair=paint('#aba293'),tread=paint('#c2b9a7');
const level=.197,low=11.61,high=14.43;
const ramp=t=>Math.min(1,Math.max(0,t));

export function komBank([,x,z,h],rise=.898){
  const {nx,nz}=roadFrame(x,z,h);
  const u=x-16*nx,v=z-16*nz;
  return {bounds:[u-17,v-17,u+17,v+17],spacing:1,
    gradeGround(a,b,y){
      const dx=a-x,dz=b-z,q=-dx*nz+dz*nx,d=-dx*nx-dz*nz;
      if(d<=low||d>=24||Math.abs(q)>=15)return;
      const side=ramp((15-Math.abs(q))/4.75);
      // Along the eastern walk the bank tapers into the access road.
      const end=Math.min(24,24.2-.313*q);
      const weight=side*ramp((d-low)/(high-low))*ramp((end-d)/(end-16.72));
      if(weight<=0)return;
      return {distance:0,weight,y:y+(rise-.005*q)*weight};
    }};
}

function sideLight(c,f,u){
  const d=-11.99,a=located(f,u,d,ground(c,f,u,d)),p=a.point,b=c.b;
  beam(b,p(0,-.08),p(0,3.58),.089,.089,iron);
  beam(b,p(0,.14),p(0,.439),.148,.143,steel);
  beam(b,p(0,3.55),p(-.31,3.891),.074,.075,iron);
  beam(b,p(-.19,3.716),p(-.769,3.968),.158,.094,iron);
  beam(b,p(-.327,3.71),p(-.723,3.88),.113,.028,light);
}

function flight(c,f,u,half,topWalk,apron=false){
  const b=c.b,lower=ground(c,f,u,-low)+level;
  const upper=ground(c,f,u,-high)+level+.019;
  const n=Math.max(1,Math.round((upper-lower)/.15));
  const run=(high-low)/n,drop=(upper-lower)/n;
  const a=located(f,u,-high,upper),p=a.point;
  for(let i=0;i<n;i++){
    const y=-i*drop,d=i*run;
    block(b,a,-half,half,y-.49,y-.019,d,d+run,stair);
    block(b,a,-half-.013,half+.013,y-.055,y,d-.016,d+run+.011,tread);
  }
  // For the boulevard, the last walkable strip is the raised pavement.
  // Keep its level separate from the first riser.
  c.collision.flight(a,-half,half,run,run,0,drop,n+(apron?1:0));
  for(const s of [-1,1]){
    const x=s*(half-.098);
    for(let i=0;i<=3;i++){
      const t=i/3,d=run*.54+(high-low-run)*t,y=-(upper-lower-drop)*t;
      beam(b,p(x,y-.119,d),p(x,y+.865,d),.047,.047,steel);
    }
    for(const y of [.513,.847]){
      beam(b,p(x,y+.149,-.189),p(x,y+drop+lower-upper-.125,high-low+.18),.041,.043,iron);
    }
  }
  const start=high-.018;
  paving(c,f,u-half,u+half,-topWalk,-start,slab,level,true,.59);
}

// Two parallel flights from the zebra to Аллея Молодёжи, past the
// red stop. The lower apron terminates on the sidewalk clear of the road.
export function alleyApproach(c,f){
  for(const u of [-3.47,2.41])flight(c,f,u,1.175,18.53,true);
  paving(c,f,-4.65,3.59,-low,-3.63,slab,
    (_,d)=>.096+.101*ramp((-d-3.63)/3.18),true,.79);
  sideLight(c,f,5.52);
}

// Юности. Near the garages the panel faces the stop with a blank back.
// Beside the shop row the other board faces the approaching traffic.
function panel(c,f,u,d,sign){
  const blank=!sign,y=ground(c,f,u,d);
  const a=blank?located(f,u,d,y):turn(f,u,d,-1,y);
  const w=blank?2.075:2.838,h=blank?1.05:1.56,top=blank?3.24:4.26;
  for(const x of [w*-.67,w*.67]){
    beam(c.b,grade(c,a,x,0,-.08),a.point(x,top-.21),.104,.104,steel);
    barrier(c,a,x-.052,x+.052,-.052,.052);
  }
  block(c.b,a,-w,w,h,top,-.143,.083,steel);
  block(c.b,a,-w+.052,w-.052,h+.052,top-.052,.073,.104,paint('#d9dad4'));
  if(sign)sign(a,0,(top+h)/2,.136,'town',w*2-.13,top-h-.13);
  c.detail(b=>{
    for(const pos of [.2,.5,.8]){
      const v=h+(top-h)*pos;
      beam(b,a.point(-w,v,-.16),a.point(w,v,-.16),.068,.067,iron);
    }
    for(const v of [-1,1])beam(b,a.point(v*.67*w,h,-.173),a.point(0,(h+top)/2,-.173),.04,.051,iron);
  });
}

// Small infill strips meet the ends of existing walks. A vehicle entrance
// on Юности crosses the southern edge, so its east side is left open.
export function stopWalks(c,f,id,sign){
  const strip=(l,r,a,b)=>paving(c,f,l,r,-b,-a,slab,.183,true,.78);
  switch(id){
    case 0:
      paving(c,f,3.31,6.26,-6.63,-3.68,slab,(_,d)=>.104+.08*ramp((-d-3.68)/1.1),true,.62);
      break;
    case 3:
      strip(-7.59,-4.27,6.85,8.56);
      strip(12.92,16.11,6.85,8.56);
      break;
    case 5:
      // Short upper connector and the two walks to the parallel footway.
      paving(c,f,-6.98,6.24,-16.45,-14.42,grey,.179,true,.67);
      flight(c,f,-8.18,1.218,27.21);
      flight(c,f,7.28,1.095,22.51);
      for(const u of [-10.84,10.37])sideLight(c,f,u);
      break;
    case 6:
      strip(-16.21,-9.57,6.54,8.19);
      strip(10.72,13.79,6.88,8.6);
      break;
    case 9:
      panel(c,f,19.57,-12.54,sign);
      break;
    case 16:
      strip(-12.41,-9.25,6.31,8.04);
      strip(9.3,12.44,6.31,8.04);
      break;
    case 18:
      strip(-10.24,-7.36,8.52,10.27);
      break;
  }
}
