import { Color } from 'three';
import { drawVehicle, groundedVehicleFrame } from './vehicles.js';

// Passenger cars seen on the shopping streets. The older models share the
// municipal fleet. Body proportions and paint on the newer cars are estimates.
const tyre = new Color(0x242628), black = new Color(0x303439), trim = new Color(0x505458);
const rim = new Color(0xb8bcbd), silver = new Color(0xd3d4cc), plate = new Color(0xebe9db);
const tail = new Color(0xac2d2b), amber = new Color(0xe09440), lamp = new Color(0xe6e6ce);
const glass = new Color(0x435962), tint = new Color(0x35454b);

function axles(a,b,w,r,t) {
  return [[a,w,r,t],[b,w,r,t]];
}
const legacy = {
  vaz2107: { half:2.13, wheels:axles(-1.24,1.20,.83,.299,.19) },
  vaz2109: { half:2.01, wheels:axles(-1.24,1.20,.83,.294,.19) },
  niva:    { half:1.86, wheels:axles(-1.06,1.13,.83,.356,.21) },
};
// Cabin is the longitudinal extent at the belt and then at the roof.
const bodies = {
  compact:   { half:2.00,w:.854,belt:.90,roof:1.47,cabin:[-1.90,1.02,-1.53,.26],wheels:axles(-1.25,1.23,.879,.296,.19) },
  sedan:     { half:2.23,w:.880,belt:.88,roof:1.46,cabin:[-1.73,1.07,-.98,.28],wheels:axles(-1.33,1.30,.902,.305,.20) },
  crossover: { half:2.20,w:.910,belt:1.00,roof:1.68,cabin:[-2.04,1.08,-1.72,.35],wheels:axles(-1.30,1.35,.936,.342,.22) },
  van:       { half:2.23,w:.898,belt:.96,roof:1.86,cabin:[-2.18,1.11,-2.08,.47],wheels:axles(-1.40,1.38,.922,.313,.21) },
};

function wheel(b, P, [s, outer, r, width], side, paint, detail) {
  // Flat contact patch. The near trim adds spokes and a painted arch only.
  const p = (angle, radius, offset = 0) =>
    P(s + Math.sin(angle)*radius, side*(outer+offset), r - Math.cos(angle)*radius);
  if (!detail) {
    const step = Math.PI/5, t = r/Math.cos(step/2);
    for (let i=0; i<10; i++) {
      const a=(i-.5)*step, d=a+step;
      b.quad(p(a,t,-width),p(a,t),p(d,t),p(d,t,-width),tyre);
      b.quad(p(a,t),p(d,t),p(d,r*.63),p(a,r*.63),black);
      b.face(p(a,r*.63),p(d,r*.63),p(0,0),trim);
    }
    return;
  }
  for (let i=0; i<5; i++) {
    const a=i*Math.PI*.4;
    b.quad(p(a-.17,r*.6,.007),p(a+.17,r*.6,.007),
      p(a+.53,r*.16,.008),p(a-.53,r*.16,.008),rim);
    b.face(p(a,r*.2,.01),p(a+Math.PI*.4,r*.2,.01),p(0,0,.01),silver);
  }
  for (let i=0; i<10; i++) {
    const u=i*Math.PI*.2,v=u+Math.PI*.2;
    b.quad(p(u,r*.61,.005),p(v,r*.61,.005),p(v,r*.7,.005),p(u,r*.7,.005),rim);
    if (i<5) {
      const start=u+Math.PI/2, end=v+Math.PI/2;
      b.quad(p(start,r+.02,-.018),p(end,r+.02,-.018),p(end,r+.065,-.024),p(start,r+.065,-.024),paint);
    }
  }
}

function body(b, P, model, paint, detail) {
  const { half:L,w,belt:y,roof,cabin:[back,front,topBack,topFront],wheels }=bodies[model];
  const utility=model==='crossover', van=model==='van', sedan=model==='sedan';
  const shade=paint.clone().multiplyScalar(.59);
  const sill=utility ? .31 : .25;
  const hip=y-.12, bumper=hip-(utility||van ? .156 : .125);
  const cabW=w-.059, topW=w-(van ? .105 : .165);
  const deck=(s,q)=>P(s,q*cabW,y-.008);
  const cap=(s,q)=>P(s,q*topW,roof-.055);
  const corners=(l,h,z,r)=>[
    P(-l+r,-h,z),P(l-r,-h,z),P(l,-h+r,z),P(l,h-r,z),
    P(l-r,h,z),P(-l+r,h,z),P(-l,h-r,z),P(-l,-h+r,z),
  ];
  function band(a,d,color) {
    for(let i=0; i<a.length; i++) {
      const j=(i+1)%a.length;
      b.quad(a[i],a[j],d[j],d[i],color);
    }
  }
  // Full-depth bumper, shoulder, bonnet with a rising centre line and
  // separate cabin glass. Body ends taper in plan as well as in elevation.
  if(!detail) {
    const rocker=corners(L-.095,w-.04,sill,.17);
    const waist=corners(L,w-.014,sill+.135,.145);
    const shoulder=corners(L-.02,w,hip,.159);
    const shoulderTop=corners(L-.116,w-.05,y,.135);
    const bonnet=L-.116, fall=utility||van ? .037 : .071;
    shoulderTop[2]=P(bonnet,-w+.185,y-fall);
    shoulderTop[3]=P(bonnet,w-.185,y-fall);
    band(rocker,waist,utility||van ? trim : shade);
    band(waist,shoulder,paint);
    band(shoulder,shoulderTop,paint);
    for(let i=1; i<7; i++) b.face(rocker[0],rocker[i],rocker[i+1],black);
    const [a,d,e,f,g,h,i,j]=shoulderTop;
    const left=P(front,-w+.05,y), right=P(front,w-.05,y);
    b.quad(a,left,right,h,paint);
    b.quad(a,h,i,j,paint);
    b.quad(left,d,e,P(front,-.48,y+.028),paint);
    b.quad(P(front,-.48,y+.028),e,f,P(front,.48,y+.028),paint);
    b.quad(P(front,.48,y+.028),f,g,right,paint);
    b.quad(left,P(front,-.48,y+.028),P(front,.48,y+.028),right,shade);
    const eaves=[cap(topBack,-1),cap(topFront,-1),cap(topFront,1),cap(topBack,1)];
    const crown=[P(topBack+.06,-w+.26,roof),P(topFront-.05,-w+.26,roof),
      P(topFront-.05,w-.26,roof),P(topBack+.06,w-.26,roof)];
    band(eaves,crown,paint);
    b.quad(...crown,paint);
    for(const side of [-1,1]) {
      const bottom=s=>deck(s,side), upper=s=>cap(s,side);
      const post=van?-.36:-.24, pillar=back+(van ? .03 : .105)*(front-back);
      b.quad(bottom(back),bottom(pillar),upper(topBack+.16),upper(topBack),paint);
      b.quad(bottom(pillar),bottom(post-.065),upper(post-.045),upper(topBack+.16),van?paint:tint);
      b.quad(bottom(post-.065),bottom(post+.045),upper(post+.055),upper(post-.045),black);
      b.quad(bottom(post+.045),bottom(front-.115),upper(topFront-.09),upper(post+.055),glass);
      b.quad(bottom(front-.115),bottom(front),upper(topFront),upper(topFront-.09),paint);
    }
    b.quad(deck(front,-1),deck(front,1),cap(topFront,1),cap(topFront,-1),glass);
    b.quad(deck(back,1),deck(back,-1),cap(topBack,-1),cap(topBack,1),van?paint:tint);
  } else {
    const windshield=(u,v)=>P(front+(topFront-front)*v+.012,
      u*(cabW+(topW-cabW)*v),y-.008+(roof-.047-y)*v);
    b.quad(windshield(-1,.038),windshield(1,.038),windshield(1,.095),windshield(-1,.095),black);
    for(const u of [-.90,-.08]) b.quad(windshield(u,.17),windshield(u+.78,.101),
      windshield(u+.78,.123),windshield(u,.195),trim);
    b.quad(windshield(-1,.95),windshield(1,.95),windshield(1,.997),windshield(-1,.997),tint);
    if(!sedan) {
      const lip=(v,q)=>P(topBack+v,topW*q,roof-.051);
      b.quad(lip(-.118,-.98),lip(-.118,.98),lip(.028,.98),lip(.028,-.98),paint);
      b.quad(lip(-.118,-.98),lip(-.118,.98),P(topBack-.117,topW*.98,roof-.094),
        P(topBack-.117,-topW*.98,roof-.094),shade);
      b.quad(lip(-.12,-.22),lip(-.12,.22),P(topBack-.122,topW*.22,roof-.083),
        P(topBack-.122,-topW*.22,roof-.083),tail);
    }
  }
  // Lamp strips wrap around the shoulders. End face coordinates use the
  // actual sloping front/rear contour to keep the trim attached on a grade.
  for(const end of [-1,1]) {
    const nose=end>0;
    const endAt=(q,h,t=.012)=>P(end*(L+t-.02*(h-sill-.135)/(hip-sill-.135)),q,h);
    const panel=(x1,x2,h1,h2,col,t)=>b.quad(endAt(x1,h1,t),endAt(x2,h1,t),
      endAt(x2,h2,t),endAt(x1,h2,t),col);
    const h=bumper-.085;
    const mouth=utility ? .445 : van ? .41 : sedan ? .373 : .32;
    const slot=(width,base,low,high,color,off)=>b.quad(endAt(-base,low,off),endAt(base,low,off),
      endAt(width,high,off),endAt(-width,high,off),color);
    if(!detail) {
      if(nose) {
        slot(mouth,mouth*(sedan ? .74 : .92),bumper-.02,hip-.001,black,.014);
        slot(utility ? .47 : .36,.455,sill+.138,h+.059,black,.014);
      }
      panel(-.281,.281,h-.066,h+.077,black,.020);
      panel(-.254,.254,h-.052,h+.060,plate,.025);
      for(const sign of [-1,1]) {
        const lampColor=nose?lamp:tail, outer=w-.154;
        const inside=nose?mouth+.024:.37;
        const elbow=(a,h)=>P(end*(L-a),sign*(w+.011),h);
        const rise=nose ? .052 : .016;
        b.quad(endAt(inside*sign,bumper-.02),endAt(outer*sign,bumper-.02),
          endAt(outer*sign,hip+.005),endAt((inside-.025)*sign,hip+.005),black);
        b.quad(endAt(inside*sign,bumper+rise,.018),endAt(outer*sign,bumper,.018),
          endAt(outer*sign,hip,.018),endAt((inside-.024)*sign,hip-.012,.018),lampColor);
        b.quad(endAt(outer*sign,bumper,.018),elbow(.164,bumper+.014),
          elbow(.164,hip),endAt(outer*sign,hip,.018),lampColor);
        b.quad(elbow(.164,bumper+.014),elbow(.27,bumper+.07),
          elbow(.42,hip),elbow(.164,hip),lampColor);
      }
    } else {
      for(let i=0;i<6;i++)panel(-.219+i*.072,-.176+i*.072,h-.02,h+.032,black,.031);
      if(nose) {
        if(utility||van) {
          for(let k=-5;k<=5;k++) panel(k*.064-.008,k*.064+.008,bumper,hip-.02,van?trim:rim,.019);
        } else {
          for(const j of [0,1,2])panel(-mouth+.074,mouth-.074,hip-.037*j-.024,hip-.037*j-.014,rim,.021);
        }
        panel(-mouth,mouth,hip-.023,hip-.004,silver,.022);
        panel(-.066,.066,hip-.105,hip-.028,rim,.025);
        panel(-.044,.044,hip-.086,hip-.045,trim,.028);
      } else {
        panel(-.335,.335,hip-.055,hip-.04,silver,.021);
        if(van)b.quad(P(back-.005,-.01,y),P(back-.005,.01,y),
          P(topBack-.007,.01,roof-.056),P(topBack-.007,-.01,roof-.056),shade);
      }
      for(const side of [-1,1]) {
        panel(.62*side,.69*side,bumper+.015,bumper+.075,amber,.023);
        if(nose) {
          panel(.486*side,.663*side,sill+.15,sill+.231,black,.023);
          panel(.526*side,.623*side,sill+.166,sill+.198,lamp,.028);
        } else {
          panel(.407*side,.56*side,bumper+.026,bumper+.064,plate,.027);
          panel(.507*side,.643*side,sill+.151,sill+.178,tail,.018);
        }
      }
    }
  }
  for(const side of [-1,1]) {
    for(const axle of wheels)wheel(b,P,axle,side,utility?trim:shade,detail);
    if(!detail)continue;
    // Door seams, handles, mirror caps, and rails on the taller roof.
    const sideAt=(s,h,offset=.008)=>P(s,side*(w+offset),h);
    const frame=(s,t)=>P(s,side*(cabW+(topW-cabW)*t+.007),y-.008+(roof-.047-y)*t);
    b.quad(frame(back+.06,0),frame(front-.04,0),frame(front-.08,.061),frame(back+.09,.061),black);
    b.quad(frame(topBack+.02,.945),frame(topFront-.03,.945),frame(topFront-.05,1),frame(topBack+.06,1),black);
    if(utility) b.quad(frame(-1.48,0),frame(-1.419,0),frame(-1.271,1),frame(-1.329,1),black);
    b.quad(sideAt(-.86,sill+.16),sideAt(.84,sill+.16),sideAt(.87,sill+.178),sideAt(-.86,sill+.178),
      utility||van ? trim : shade);
    for(const d of [-.23,.78]) {
      b.quad(sideAt(d-.006,sill+.11),sideAt(d+.006,sill+.11),sideAt(d+.006,hip),sideAt(d-.006,hip),shade);
      b.quad(sideAt(d-.83,hip-.075,.013),sideAt(d-.665,hip-.075,.013),
        sideAt(d-.665,hip-.046,.013),sideAt(d-.83,hip-.046,.013),rim);
    }
    const mirror=(s,q,h)=>P(front-.32+s,side*(w+q),y+.114+h);
    b.quad(mirror(0,-.095,-.07),mirror(0,.145,-.027),mirror(0,.145,.08),mirror(0,-.07,.065),black);
    b.quad(mirror(-.006,.012,-.012),mirror(-.006,.126,-.012),mirror(-.006,.126,.066),mirror(-.006,.012,.052),rim);
    b.quad(mirror(0,.145,-.027),mirror(.077,.123,.02),mirror(.077,-.064,.02),mirror(0,-.095,-.07),shade);
    b.quad(mirror(0,.145,.08),mirror(.077,.123,.02),mirror(.077,-.064,.02),mirror(0,-.07,.065),paint);
    if(utility) {
      const rail=(s,h)=>P(s,side*(w-.27),roof+h);
      b.quad(rail(topBack+.11,0),rail(topFront-.13,0),rail(topFront-.27,.063),rail(topBack+.24,.063),trim);
    }
  }
}

export function parkedCar(c, [x,z,course,model,swatch], surface) {
  const stock=legacy[model], {wheels,half}=stock||bodies[model];
  const base=groundedVehicleFrame([x,z],course,1,surface,wheels);
  // A rigid body follows the mean grade. Only the rubber meets local crossfall.
  const P=(s,q,h)=>{
    const p=base(s,q,h);
    if(h<.001) p[1]=surface(p[0],p[2])+.001;
    return p;
  };
  const paint=new Color(swatch);
  function draw(b,detail) {
    if(stock) drawVehicle(b,model,P,{paint},detail);
    else body(b,P,model,paint,detail);
  }
  draw(c.b,false);
  const point=(s,q)=>{const [px,,pz]=P(s,q,.53);return [px,pz];};
  const a=half-.10, w=wheels[0][1]-.05;
  c.collision.insert([[point(-a,-w),point(a,-w),point(a,w),point(-a,w)]]);
  c.detail(b=>draw(b,true));
}
