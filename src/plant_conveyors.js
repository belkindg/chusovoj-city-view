// Галереи северной площадки. У ФСЦ план четырёхугольный, у двух остальных
// оси заданы от стены до стены. u — вдоль ленты, v — поперёк настила, h — от пола.
import { Color } from 'three';
import { beam, pipe, railing } from './plant.js';

const paint = hex => new Color(hex);
const steel = paint('#524640'), rust = paint('#794837'), edge = paint('#9d775b');
const dark = paint('#383535'), belt = paint('#302c29'), sill = paint('#b2a288');
const zinc = paint('#817f76'), concrete = paint('#938f83'), ochre = paint('#bd853b');
const glass = ['#425054','#596260','#43494a','#606867'].map(paint);
const lerp = (x,y,t) => x + (y-x)*t;
const plan = ([x,,z]) => [x,z];

export function conveyorSpan(batch, details, ground, p, spec) {
  const { height:H, bays:N, open, bents = [] } = spec;
  const W = Math.hypot(...plan(p(0,1)).map((v,i) => v-plan(p(0,0))[i]));
  const L = Math.hypot(...plan(p(1,0)).map((v,i) => v-plan(p(0,0))[i]));
  const wall = paint(spec.wall), roof = paint(spec.roof);
  const bar = (a,b,w,h,c) => beam(batch,p(...a),p(...b),w,h,c);
  const skin = (a,b,c,d,fill) => batch.quad(p(...a),p(...b),p(...c),p(...d),fill);
  const low = open ? .28 : .98, high = H - (open ? .28 : .66);
  // The bottom chords are visible under the span from the track.
  skin([0,0,0],[0,1,0],[1,1,0],[1,0,0],dark);
  for (const v of [0,1]) {
    const sign = v ? 1 : -1, out = v + sign*.09/W, lip = v + sign*.19/W;
    bar([0,v,.04],[1,v,.04],.25,.29,steel);
    bar([0,out,-.09],[1,out,-.09],.175,.055,rust);
    bar([0,v,H-.095],[1,v,H-.095],.18,.19,steel);
    bar([0,lip,H],[1,lip,H],.12,.14,dark);
    for (const h of [low,high]) bar([0,v,h],[1,v,h],.12,.1,open ? edge : sill);
    for (let i=0;i<N;i++) {
      const a=i/N, b=(i+1)/N;
      const panel = (h,k,color) => skin([a,v,h],[b,v,h],[b,v,k],[a,v,k],color);
      const tint = wall.clone().multiplyScalar([1,.89,1.06,.95][(i+v)%4]);
      panel(.1,low,tint);
      panel(high,H,tint);
      // Alternating open maintenance lights give real views of the belt inside.
      if (!open && i%4 !== 1) panel(low,high,glass[(i+2*v)%4]);
      const coat = i%3===1 ? roof.clone().multiplyScalar(.9) : roof;
      skin([a,lip,H],[b,lip,H],[b,.5,H+.28],[a,.5,H+.28],coat);
      bar([a,out,0],[a,out,H],.15,.145,steel);
      const l=i%2 ? .14 : H-.12, h=H+.02-l;
      if (spec.landing?.[0] !== i || spec.landing[1] !== v)
        bar([a,out,l],[b,out,h],.127,.127,i%3 ? rust : steel);
    }
    bar([1,out,0],[1,out,H],.17,.15,steel);
  }
  bar([0,.5,H+.29],[1,.5,H+.29],.24,.09,zinc);
  for (let i=0;i<=N;i++) {
    const u=i/N;
    bar([u,-.04,-.04],[u,1.04,-.04],.16,.19,steel);
  }
  // Trough belt, return strand and maintenance walkway.
  for (const h of [.56,1.06]) bar([0,.5,h],[1,.5,h],1.02,.085,belt);
  for (const sign of [-1,1]) {
    const v=.5+sign*.52/W, u=.5+sign*.77/W;
    skin([0,v,1.09],[1,v,1.09],[1,u,1.25],[0,u,1.25],belt);
    bar([0,u,.85],[1,u,.85],.09,.135,edge);
  }
  for (let i=0;i<N;i++) {
    const a=i/N, b=(i+1)/N;
    details.add(p(a,.5), near => {
      const strut=(x,y,w,h,c)=>beam(near,p(...x),p(...y),w,h,c);
      for (const v of [0,1]) {
        const sign=v?1:-1, face=v+sign*.038/W, lip=v+sign*.18/W;
        for (let j=0;j<2;j++) {
          const u=lerp(a,b,j/2);
          strut([u,lip,H+.026],[u,.5,H+.305],.055,.062,zinc);
          if (v) continue;
          strut([u,.28,.08],[u,.28,.88],.086,.086,steel);
          strut([u,.72,.08],[u,.72,.88],.086,.086,steel);
          pipe(near,[p(u,.5-.52/W,.92),p(u,.5+.52/W,.92)],.095,zinc,7);
        }
        if (!open) {
          for (let j=1;j<4;j++) {
            const u=lerp(a,b,j/4);
            strut([u,face,low],[u,face,high],.048,.054,sill);
            strut([u,face,.12],[u,face,low],.038,.048,steel);
          }
          strut([a,face,high-.36],[b,face,high-.36],.055,.045,steel);
        } else {
          for (const h of [.65,1.15]) strut([a,face,h],[b,face,h],.06,.065,ochre);
          strut([(a+b)/2,face,.1],[(a+b)/2,face,1.16],.056,.056,rust);
        }
        for (const h of [.19,H-.16]) strut([a,v+sign*.034,h],[a,v+sign*.06,h],.28,.27,steel);
      }
      strut([a,.06,-.08],[b,.94,-.08],.074,.08,steel);
      strut([b,.06,-.08],[a,.94,-.08],.074,.08,steel);
      const steps=Math.ceil(L/N/.42);
      for (let j=0;j<steps;j++) {
        const u=lerp(a,b,j/steps);
        strut([u,.73,.118],[u,.97,.118],.086,.064,zinc);
      }
    });
  }
  // End frames and drip flashing sit on the outside of the receiving walls.
  for (const u of spec.collars ?? [0,1]) {
    const lip=u<.5 ? u+.15/L : u-.15/L;
    for (const v of [-.035,1.035]) {
      bar([lip,v,-.32],[lip,v,H+.12],.29,.26,rust);
      bar([lip,v,H+.065],[lip,.5,H+.34],.34,.125,zinc);
      bar([lip,v,-.86],[lip+(u<.5?1:-1)*1.08/L,v,-.12],.16,.16,steel);
    }
    bar([lip,-.08,-.19],[lip,1.08,-.19],.37,.24,steel);
  }
  for (const u of bents) {
    bar([u,-.06,-.26],[u,1.06,-.26],.53,.36,steel);
    const floor = Math.min(...[.08,.92].map(v=>ground(...plan(p(u,v))))) - .13;
    const drop=p(u,.5)[1]-floor, steps=Math.max(1,Math.round(drop/3.6));
    for (const v of [.08,.92]) {
      const q=[u,v,-drop];
      bar(q,[u,v,-drop+.67],1,.91,concrete);
      bar([u,v,-drop+.67],[u,v,-.36],.32,.34,steel);
      bar([u,v,-drop+.68],[u,v,-drop+.81],.54,.53,rust);
      for (let j=0;j<steps;j++) {
        const h=lerp(.49,drop-.89,j/steps), k=lerp(.49,drop-.89,(j+1)/steps);
        bar([u,v,-h],[u,1-v,-k],.135,.14,steel);
        if (v<.5) bar([u,v,-k],[u,1-v,-k],.18,.13,rust);
      }
    }
  }
  if (spec.landing) {
    const [bay,v]=spec.landing, sign=v?1:-1, side=v+sign*1.13/W;
    const a=bay/N, b=(bay+1)/N, door=lerp(a,b,.43);
    const y=p(door,v)[1], q=v+sign*.20/W;
    const level=(u,f,h)=>[p(u,f)[0], y+h, p(u,f)[2]];
    beam(batch,level(a,(v+side)/2,.005),level(b,(v+side)/2,.005),1.16,.16,zinc);
    for (const u of [a,b]) {
      beam(batch,level(u,v,-.09),level(u,side,-.09),.16,.18,steel);
      beam(batch,level(u,side,-.15),p(u,v,.84),.085,.09,rust);
    }
    beam(batch,level(door-.46/L,q,1.16),level(door+.46/L,q,1.16),.14,2.12,rust);
    railing(batch,[level(a,v,.08),level(a,side,.08),level(b,side,.08),level(b,v,.08)],ochre);
    details.add(p(door,v),near=>{
      const f=q+sign*.076/W;
      beam(near,level(door-.32/L,f,1.68),level(door+.32/L,f,1.68),.045,.54,glass[1]);
      beam(near,level(door-.61/L,q,2.31),level(door+.61/L,q,2.31),.85,.083,zinc);
    });
  }
}


// Поворот двух транспортёров. Верхняя лента сбрасывает материал через
// закрытый короб на поперечную. Опоры под углами общего перекрытия.
function transferTower(batch,details,ground,x,z,dx,dz) {
  const base=ground(x,z), p=(s,q,h)=>[x+s*dx-q*dz,base+h,z+s*dz+q*dx];
  const bar=(a,b,w,h,c)=>beam(batch,p(...a),p(...b),w,h,c);
  const l=3.05, floor=9.35, top=16.8, cover=paint('#8a7866');
  bar([-3.18,0,floor],[3.18,0,floor],6.36,.31,steel);
  bar([-3.24,0,top],[3.24,0,top],6.48,.24,zinc);
  for (const a of [-1,1]) {
    const wall=l*a, lip=(l+.04)*a;
    // Negative s and q faces take the rising span and the lower return span.
    bar([wall,-l,13.07],[wall,l,13.07],.13,7.45,cover);
    bar([-l,wall,13.07],[l,wall,13.07],.14,7.45,cover);
    for (const b of [-1,1]) {
      const s=2.38*a, q=2.38*b;
      bar([s,q,-.4],[s,q,.72],1.25,1.25,concrete);
      bar([s,q,.72],[s,q,floor],.38,.38,steel);
      bar([wall,l*b,floor],[wall,l*b,top],.22,.22,steel);
      bar([s,q,.8],[s,-q,5.08],.14,.14,rust);
      bar([s,q,5.08],[-s,q,floor],.14,.14,rust);
      if (b>0) {
        bar([s,-q,5.08],[s,q,5.08],.18,.22,steel);
        bar([-q,s,5.08],[q,s,5.08],.18,.22,steel);
      }
    }
    for (const y of [11.75,15.42]) {
      if (a<0) continue;
      bar([lip,-2.52,y],[lip,2.52,y],.11,1.08,glass[0]);
      bar([-2.52,lip,y],[2.52,lip,y],.11,1.08,glass[1]);
    }
  }
  bar([-.93,0,top+.41],[.93,0,top+.41],1.46,.67,dark);
  bar([-1.12,0,top+.8],[1.12,0,top+.8],1.86,.15,zinc);
  const lip=l+1.14;
  bar([-lip,lip-.54,9.48],[lip,lip-.54,9.48],1.38,.13,zinc);
  bar([lip-.54,-l,9.48],[lip-.54,lip-1.23,9.48],1.38,.13,zinc);
  railing(batch,[p(-lip,lip+.1,9.52),p(lip+.1,lip+.1,9.52),p(lip+.1,-l,9.52),p(l,-l,9.52)],ochre);
  details.add(p(0,0,10),near=>{
    const rod=(a,b,w,h,c)=>beam(near,p(...a),p(...b),w,h,c);
    for (const x of [-2.52,-1.68,-.84,0,.84,1.68,2.52]) {
      rod([l+.13,x,floor],[l+.13,x,top],.08,.065,sill);
      rod([x,l+.13,floor],[x,l+.13,top],.08,.065,sill);
    }
    for (const y of [11.18,12.3,14.85,15.98]) {
      rod([l+.11,-l,y],[l+.11,l,y],.17,.096,sill);
      rod([-l,l+.11,y],[l,l+.11,y],.17,.096,sill);
    }
    for (const s of [-2.4,0,2.4]) {
      rod([s,l-.52,floor-.68],[s,lip+.46,floor],.16,.16,steel);
      rod([l-.52,s,floor-.68],[lip+.46,s,floor],.16,.16,steel);
    }
    for (const y of [lip-.35,lip+.35]) rod([-lip,y,.2],[-lip,y,10.6],.084,.084,rust);
    for (let h=.4;h<9.56;h+=.31) rod([-lip,lip-.35,h],[-lip,lip+.35,h],.05,.067,steel);
    rod([-2.8,l+.17,10.68],[-1.77,l+.17,10.68],.16,2.22,rust);
  });
}

export function worksConveyor(batch, details, ground, c) {
  const {from:[x,z,h0],to:[X,Z,h1],width, height} = c;
  const L=Math.hypot(X-x,Z-z), dx=(X-x)/L, dz=(Z-z)/L;
  const a=ground(x,z)+h0, b=ground(X,Z)+h1;
  const p=(u,v,h=0)=>[lerp(x,X,u)-dz*(v-.5)*width,lerp(a,b,u)-height/2+h,lerp(z,Z,u)+dx*(v-.5)*width];
  conveyorSpan(batch, details, ground, p, c);
  if (c.transfer) transferTower(batch,details,ground,X,Z,dx,dz);
}
