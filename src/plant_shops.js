import * as THREE from 'three';
import { beam, chimney, disc, pipe, platform, railing, shell, truss, walkway } from './plant.js';
import { wallText } from './plant_halls.js';
import { railStop } from './plant_site.js';
import {stairFlight} from './plant_bf.js';
import shops from './plant_shops.json';
import {gatesOfFilter} from './plant_bay_plan.js';

const { lerp } = THREE.MathUtils;
const paint = hex => new THREE.Color(hex);
const steel = paint('#51493e');
const iron = paint('#343330');
const zinc = paint('#8c918c');
const seam = paint('#777a73');
const concrete = paint('#a69e90');
const brick = paint('#785245');
const dark = paint('#292c2c');
const glass = paint('#374e53');
const yellow = paint('#99743b');
const rust = paint('#755746');
const gasSteel = paint('#826b59');
const joint = paint('#5d5349');
const ballast = paint('#71685c');
const railSteel = paint('#716d63');
const wetSteel = paint('#646f66');
const flueSteel = paint('#ada69b');
const lift = ([x, y, z], h) => [x, y + h, z];
const interpolate = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// Local coordinates run along the object's bearing, to its right, and up.
function frame(x, z, angle = 0, y = 0, grade = 0) {
  const u = Math.sin(angle * Math.PI / 180), v = -Math.cos(angle * Math.PI / 180);
  return (s, q, h) => [x + u * s - v * q, y + grade * s + h, z + v * s + u * q];
}

function bearing(dx, dz) {
  return Math.atan2(dx, -dz) * 180 / Math.PI;
}

function local([x, z, y], at) {
  return [x, at(x, z) + y, z];
}

function block(batch, P, s, q, y, length, width, height, fill) {
  beam(batch, P(s - length / 2, q, y + height / 2), P(s + length / 2, q, y + height / 2), width, height, fill);
}

function rectangle(P, s, q, y, length, width) {
  const a = length / 2, b = width / 2;
  return [P(s - a, q - b, y), P(s + a, q - b, y), P(s + a, q + b, y), P(s - a, q + b, y)];
}

function connectRims(batch, low, high, fill) {
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    batch.quad(low[i], low[j], high[j], high[i], fill);
  }
}

function vessel(batch, x, z, y, height, r, fill) {
  shell(batch, x, z, y, y + height, r, r, fill, 16);
  disc(batch, x, z, y + height, r, fill, 16);
}

function duct(batch, points, radius, fill, spacing = 4) {
  pipe(batch, points, radius, fill, 14);
  const controls = points.map(p => new THREE.Vector3(...p));
  const curve = controls.length === 2 ? new THREE.LineCurve3(...controls) : new THREE.CatmullRomCurve3(controls);
  const length = curve.getLength();
  for (let d = 0.8; d < length - 0.4; d += spacing) {
    const t = d / length;
    const p = curve.getPointAt(t), axis = curve.getTangentAt(t).multiplyScalar(radius > 1.7 ? 0.13 : 0.07);
    pipe(batch, [p.clone().sub(axis).toArray(), p.add(axis).toArray()], radius + 0.075, joint, 14);
  }
  return curve;
}

function supports(batch, at, curve, radius, stations) {
  const length = curve.getLength();
  for (const d of stations) {
    const [x, y, z] = curve.getPointAt(d / length).toArray();
    const [dx, dy, dz] = curve.getTangentAt(d / length).toArray();
    if (Math.abs(dy) > 0.32) continue;
    const P = frame(x, z, bearing(dx, dz), y - radius);
    const half = radius + 0.7;
    for (const q of [-half, half]) {
      const [px, , pz] = P(0, q, 0), g = at(px, pz);
      beam(batch, [px, g - 0.2, pz], P(0, q, -0.25), 0.46, 0.52, steel);
      beam(batch, [px, g - 0.25, pz], [px, g + 0.55, pz], 1.25, 1.2, concrete);
      beam(batch, P(0, q, -3.5), P(0, 0, -0.45), 0.23, 0.23, steel);
    }
    beam(batch, P(0, -half - 0.35, -0.32), P(0, half + 0.35, -0.32), 0.7, 0.48, steel);
  }
}

function ductCatwalk(batch, curve, segments, from, to, offset) {
  const left = [], right = [];
  const count = Math.ceil((to - from) * 5);
  for (let i = 0; i <= count; i++) {
    const t = lerp(from, to, i / count) / segments;
    const [x, y, z] = curve.getPoint(t).toArray();
    const [dx, , dz] = curve.getTangent(t).toArray();
    const P = frame(x, z, bearing(dx, dz), y + offset);
    left.push(P(0, -0.54, 0));
    right.push(P(0, 0.54, 0));
    if (i) batch.quad(left[i - 1], right[i - 1], right[i], left[i], steel);
  }
  railing(batch, left, seam);
  railing(batch, right, seam);
}

function ventBand(batch, P, s, q, y, length, height, count) {
  const spacing = length / count;
  block(batch, P, s, q, y, length, 0.14, height, dark);
  for (let i = 1; i < count; i++) {
    block(batch, P, s - length / 2 + i * spacing, q, y, 0.13, 0.23, height, seam);
  }
}

// Double flights outside the shop. Landings start beyond the top tread.
// 'side' points away from the facade. Only the top landing opens to the walk.
function stairs(batch,P,s,q,lo,hi,flights,side=1){
  const rim=s+2.2, back=s-2.2, rise=(hi-lo)/flights, deep=flights>1;
  const d=deep?1.24:.59;
  for(let i=0;i<flights;i++){
    const dir=i%2?-1:1, a=dir>0?back:rim, b=dir>0?rim:back;
    const lane=deep?q+dir*.63:q, low=lo+rise*i, h=low+rise;
    stairFlight(batch,P(a,lane,low),P(b,lane,h),1.11,steel);
    if(!deep)continue;
    const u=b+dir*1.14;
    block(batch,P,b+dir*.57,q,h-.18,1.14,d*2,.18,seam);
    batch.routes?.rect(P,b,u,q-d,q+d,h);
    const end=[P(b,q+side*d,h),P(u,q+side*d,h),P(u,q-side*d,h)];
    if(i!==flights-1)end.push(P(b,q-side*d,h));
    railing(batch,end,seam);
    if(i<2)for(const v of [q-d,q+d])beam(batch,P(u,v,lo-.25),P(u,v,hi-.15),.14,.16,steel);
    beam(batch,P(u,q-side*d,h-.23),P(u,q+side*d,h-.23),.17,.26,steel);
  }
}
function sideWalk(batch,P,a,b,q,y,w,gate,side){
  block(batch,P,(a+b)/2,q,y-.2,b-a,w,.2,steel);
  batch.routes?.rect(P,a,b,q-w/2,q+w/2,y);
  const inner=q-side*w/2, outer=q+side*w/2;
  railing(batch,[P(a,inner,y),P(b,inner,y)],seam);
  for(const [l,r] of [[a,gate-.57],[gate+.57,b]])railing(batch,[P(l,outer,y),P(r,outer,y)],seam);
}

// Roof plan from the 2010 and 2014 overhead views. Five outside runs are
// visible, while the process diagram lists six sources inside the shop.
function converterRoof(batch, P, branches) {
  const Q = (s, q, h) => P(s - 53, q - 13, h);
  for (const [s, q, length, width, base, top] of [
    [118.3, 33.6, 26.4, 11.1, 25.6, 34.3],
    [117.6, 23.2, 19.2, 5.9, 25.8, 30.0],
    [141.7, 23.2, 18.2, 5.9, 25.8, 30.0],
    [125.6, 49.7, 34, 6.7, 26.2, 29.3],
  ]) {
    block(batch, Q, s, q, base, length, width, top - base, seam);
    block(batch, Q, s, q, top, length + .48, width + .53, .24, iron);
    for (const k of [-1,1]) ventBand(batch, Q, s, q + k*(width/2+.035),
      top - 2.42, length - 2, 1.39, Math.ceil(length / 3.8));
    railing(batch, rectangle(Q, s, q, top+.25, length-.3, width-.32), seam, true);
  }
  for (const [i, run] of branches.entries()) {
    duct(batch, run.map(p => Q(...p)), i===2 ? 1.88 : 1.44, gasSteel);
  }
  // The adjacent lower facade had six filled vertical openings (2014, frame 36).
  for (let i=0; i<6; i++) block(batch, Q, 165.38, .84 + i*3.04, 5.76, .17, 1.15, 3.2, brick);
  // April 2014, east rail door. The pipes and landing clear the rail opening.
  block(batch,Q,166.04,9.1,5.46,1.45,15.4,.16,iron);
  railing(batch,[Q(166.76,1.5,5.62),Q(166.76,14.53,5.62)],seam);
  railing(batch,[Q(166.76,15.79,5.62),Q(166.76,16.7,5.62)],seam);
  batch.routes?.rect(Q,165.32,166.76,1.4,16.8,5.62);
  stairs(batch,(s,q,h)=>Q(168.93-s,q,h),0,15.16,.48,5.62,1);
  for (const h of [7.91,8.67]) pipe(batch,[Q(165.74,.15,h),Q(165.74,16.88,h)],.15,gasSteel,9,true);
  for (const s of [108,125,142,156]) {
    for (const q of [-4.9,.7]) beam(batch, Q(s,q,q>0 ? (s<145 ? 21.5 : 20.1) : .1), Q(s,q,29.65),.43,.46,iron);
    beam(batch,Q(s,-5.2,29.6),Q(s,1,29.6),.51,.44,steel);
  }
}

function converterCleaning(batch, P, filter) {
  const { start, split, end, q, width, flues, flueHeight, flueRadius } = filter;
  const s = (start + split) / 2, length = split - start, front = q + width / 2;
  const sheet = paint('#a4a6a1'), cap = paint('#827971'), pier = paint('#66574b');
  // The former four solid blocks closed the gas house at every storey.
  // Leave the walls at the surveyed outline, opening both ends at grade.
  const half=width/2;
  for(const k of [-1,1]){
    const v=q+k*(half-.06);
    block(batch,P,0,v,-.45,end-start,.12,2.8,pier);
    block(batch,P,s,v,2.35,length,.12,24.1,sheet);
    block(batch,P,s,v,26.45,length,.12,5,zinc);
    block(batch,P,s,q+k*(half+.205),31.45,length+.28,.14,3.15,sheet);
    block(batch,P,s,q+k*(half+.055),31.4,length+.28,.439,.08,seam);
    if(k>0)block(batch,P,split-.06,q,18.34,.12,width,13.11,sheet);
    block(batch,P,s+k*(length/2+.077),q,31.45,.13,width+.55,3.15,sheet);
  }
  for(const g of gatesOfFilter){
    const p=g.s-g.ns*.06,top=g.ns===1?18.35:31.45;
    for(const [l,r] of [[-half,g.q-g.w],[g.q+g.w,half]]){
      block(batch,P,p,(l+r)/2,-.45,.12,r-l,2.8,pier);
      block(batch,P,p,(l+r)/2,2.35,.12,r-l,1.04,sheet);
    }
    block(batch,P,p,0,3.39,.12,width,top-3.39,sheet);
    for(const k of [-1,1]){
      block(batch,P,p,g.q+k*(g.w+.11),-.18,.35,.22,3.68,seam);
      block(batch,P,p,g.q+k*(g.w+.11),.28,.38,.25,.78,paint('#ba8442'));
    }
    block(batch,P,p,g.q,3.39,.37,g.w*2+.46,.22,seam);
    block(batch,P,p+g.ns*.48,g.q,3.68,1.39,g.w*2+.82,.11,cap);
  }
  const hips = rectangle(P, s, q, 34.6, length + 0.48, width + 0.8);
  const roof = rectangle(P, s, q, 38.3, length - 3.1, width - 6.8);
  connectRims(batch, hips, roof, cap);
  batch.quad(...roof, cap);
  railing(batch, roof.map(p => lift(p, .08)), seam, true);

  // Zavodfoto, 1721500, photo 51 (2013). Date of the inscription and booth unknown.
  block(batch, P, (start + end) / 2, front + .018, -.45, end-start, .04, 2.8, paint('#433e38'));
  wallText(batch, (u,y)=>P(start + 4.45 + u, front + .055, 1.46 + 1.37*y), 'ИНВ№ 126934', .044, paint('#faf6e6'));
  const cabin = end - 1.45, ochre = paint('#ccac76'), cream = paint('#eadab8');
  block(batch,P,cabin,front+1.08,-.36,2.9,2.16,3.02,cream);
  block(batch,P,cabin,front+1.08,2.66,3.1,2.39,.24,ochre);
  block(batch,P,cabin,front+1.08,-.37,2.94,2.2,.59,ochre);
  for (let i=-2; i<=2; i++) block(batch,P,cabin+i*.51,front+2.18,1.02,.45,.05,1.15,glass);
  for (let i=-1; i<=1; i++) block(batch,P,end+.02,front+1.1+i*.6,1.02,.05,.54,1.15,glass);
  block(batch,P,cabin-1.47,front+.86,.18,.06,.93,2.02,ochre);

  const wing = (split + end) / 2, annex = end - split;
  for(const k of [-1,1])block(batch,P,wing,q+k*(half-.06),2.35,annex,.12,16,sheet);
  block(batch, P, wing, q, 18.35, annex + .45, width + .48, .22, cap);
  railing(batch, rectangle(P, wing, q, 18.55, annex - .42, width - .45), steel, true);
  for (const y of [10.3, 12.55, 14.8]) {
    block(batch, P, wing, front + .13, y, annex - .5, .21, .22, pier);
    for (const o of [-annex*.3, 0, annex*.3]) block(batch, P, wing + o, front + .08, y, .19, .18, 2.27, zinc);
  }

  // Embossed metal panels around the raised filter chambers.
  for (let x = start + 1.15, i = 0; x + 1.05 < split; x += 2.25, i++) {
    for (const y of [26.65, 28.8]) {
      const a = P(x - 1.1, front + .022, y), b = P(x + 1.1, front + .022, y);
      const c = lift(b, 2.13), d = lift(a, 2.13), middle = P(x, front + .22, y + 1.06);
      batch.face(a, b, middle, zinc);
      batch.face(b, c, middle, i % 2 ? sheet : seam);
      batch.face(c, d, middle, sheet);
      batch.face(d, a, middle, flueSteel);
    }
  }
  for (let x = start + 1.9; x < split - 1.0; x += 4.45) {
    block(batch, P, x, front + .065, 3.0, 1.06, .12, .57, iron);
    block(batch, P, x, front + .065, 19.8, 1.09, .12, 1.25, glass);
    block(batch, P, x, front + .37, 32.51, 1.48, .12, 1.26, concrete);
    block(batch, P, x, front + .445, 32.66, 1.12, .09, .95, glass);
  }
  for (let x = start + .36; x < end - .1; x += .7) {
    block(batch, P, x, front + .028, 2.36, .071, .062, (x < split ? 23.95 : 15.90), seam);
  }

  for (const o of flues) {
    const f = front + 2.16, [x, low, z] = P(o, f, 14.3);
    const [, top] = P(o, f, flueHeight);
    duct(batch, [P(o, front - .23, 11.85), P(o, front + .95, 11.85), P(o, f, 12.95), [x, low, z]],
      flueRadius, sheet, 2.65);
    shell(batch, x, z, low, top, flueRadius, flueRadius * .9, flueSteel, 20);
    for (let y = 15.9; y < flueHeight - .6; y += 3.48) {
      const [, level] = P(o, f, y), radius = flueRadius * lerp(1, .9, (level - low) / (top - low));
      shell(batch, x, z, level, level + .13, radius + .055, radius + .055, zinc, 20);
    }
    shell(batch, x, z, top - .19, top, flueRadius * .95, flueRadius * .95, zinc, 20);
    disc(batch, x, z, top - .13, flueRadius * .85, iron, 20);
    for (const y of [16.25, 24.65, 32.95]) {
      beam(batch, P(o - 1.6, front, y), P(o - 1.6, f + .7, y), .28, .24, steel);
      beam(batch, P(o + 1.6, front, y), P(o + 1.6, f + .7, y), .28, .24, steel);
      beam(batch, P(o - 1.68, f + .62, y), P(o + 1.68, f + .62, y), .23, .2, steel);
    }
  }
  const stairS=split+1.15;
  stairs(batch,P,stairS,front+2.56,.12,18.42,6);
  sideWalk(batch,P,split-2.52,end-.45,front+.68,18.42,1.28,stairS-2.77,1);
  walkway(batch, P(start + .6, front + .70, 24.66), P(split - .9, front + .70, 24.66), 1.36, seam);
  duct(batch, [P(split - .45, q, 27.1), P(split + 2.7, q, 27.1),
    P(split + annex*.6, q, 25.35), P(split + annex*.6, q, 18.1)], 2.02, gasSteel);
}

export function duplexLayout(plant) {
  const hall = plant.halls?.find(h => h.id === shops.duplex.hall);
  if (!hall) return plant;
  const P = frame(hall.x, hall.z, hall.angle);
  const additions = shops.duplex.additions.map(({ id, s, q, length, width, height }) => {
    const [x, , z] = P(s, q, 0);
    return { id, x, z, angle: hall.angle, kind: 'hall', length, width, height, roof: 'flat' };
  });
  return { ...plant, halls: [...plant.halls, ...additions] };
}

function duplexYard(batch, P, at, data) {
  const deckQ = -19.0;
  const a = P(53.0, deckQ, 11.78), b = P(123.3, deckQ, 11.78);
  truss(batch, a, b, 2.45, 1.75, steel, 4.15, .14);
  walkway(batch, lift(a, .82), lift(b, .82), 1.85, steel);
  for (const q of [deckQ - 1.4, deckQ + 1.4]) {
    const outer=q<deckQ, dx=outer?1:-1;
    const r=outer?.47:.32, u=123.3+dx*1.37, v=outer?19.7:16.7, x=outer?53.74:55.53;
    duct(batch,[P(x,-13.39,11.33),P(x,q+1.2,11.33),P(x+.4,q+.39,11.33),P(x+1.2,q,11.33),
      P(u-1.5,q,11.33),P(u-.45,q+.45,11.33),P(u,q+1.5,11.33),P(u,v-1.19,11.33),
      P(u-.45,v-.28,11.33),P(u-1.24,v,11.33),P(119.0,v,11.33)],r,gasSteel);
  }
  const brace=(p,q)=>{
    const A=p(0,12.65),B=q(0,12.65);
    beam(batch,A,B,.43,.28,steel);
    for(const atPoint of [p,q]){
      const [x,,z]=atPoint(0,0),h=at(x,z);
      for(const side of [-.34,.34])beam(batch,[atPoint(side,0)[0],h-.18,atPoint(side,0)[2]],atPoint(side,12.9),.159,.177,steel);
      beam(batch,[x,h-.12,z],[x,h+.62,z],1.06,.81,concrete);
      for(let i=0;i<6;i++){
        const s=i%2?.34:-.34;
        beam(batch,atPoint(s,.64+2*i),atPoint(-s,.64+2*(i+1)),.089,.088,steel);
      }
    }
    for(let i=0;i<3;i++){
      beam(batch,p(0,.63+3.87*i),q(0,4.5+3.87*i),.12,.13,steel);
      beam(batch,p(0,4.5+3.87*i),q(0,.63+3.87*i),.12,.13,steel);
    }
  };
  for(const s of [57.7,79.2,101.0,111.5]){
    // Bearing at 10.8 m. The top ties sit clear of the separate pipes.
    for(const off of [-1.12,1.12]){
      const [x,,z]=P(s,deckQ+off,0),g=at(x,z);
      beam(batch,[x,g-.15,z],P(s,deckQ+off,11.03),.33,.35,steel);
      beam(batch,[x,g-.08,z],[x,g+.62,z],.86,.86,concrete);
    }
    beam(batch,P(s,deckQ-1.74,10.72),P(s,deckQ+1.74,10.72),.34,.31,steel);
    beam(batch,P(s,deckQ-1.12,1),P(s,deckQ+1.12,10.71),.14,.16,steel);
  }
  const c=P(123.3,18.24,11.78);
  truss(batch,b,c,2.45,1.75,steel,3.94,.134);
  // The top chord is visible above the steam line in the view along T10.
  for(const s of [122.19,124.41]){
    for(const h of [12.74,14.62])beam(batch,P(s,-17.72,h),P(s,17.16,h),.168,.147,iron);
    for(let i=0;i<12;i++){
      const a=-17.72+2.906*i;
      beam(batch,P(s,a,i%2?14.62:12.74),P(s,a+2.906,i%2?12.74:14.62),.122,.139,steel);
      if(i%2)beam(batch,P(s,a,12.74),P(s,a,14.62),.14,.135,seam);
    }
  }
  for(const q of [-14.814,-9.002,-3.19,2.622,8.434,14.246])
    beam(batch,P(122.17,q,14.62),P(124.42,q,14.62),.137,.123,iron);
  walkway(batch,lift(b,.826),lift(c,.826),1.84,steel);
  truss(batch,c,P(119.05,18.24,11.78),2.48,1.75,steel,2.08,.11);
  for(const q of [-10.48,1.47,14.15]){
    // The path between the towers remains clear below the span.
    brace((v,y)=>P(121.25,q+v,y),(v,y)=>P(125.35,q+v,y));
    beam(batch,P(121.25,q,10.67),P(125.35,q,10.67),.34,.35,steel);
  }
  for (const y of [8.58, 12.62]) {
    if(y===8.58)sideWalk(batch,P,55.2,90.4,-13.92,y,1.18,60.87,-1);
    else walkway(batch,P(55.2,-13.92,y),P(90.4,-13.92,y),1.18,steel);
    for (const s of [57.0, 64.1, 71.2, 78.3, 85.4]) {
      beam(batch, P(s, -13.48, y - 1.41), P(s, -14.49, y - .08), .13, .16, steel);
    }
  }
  stairs(batch,P,58.1,-15.75,.47,8.58,3,-1);
  const infill = paint('#825249');
  for (const s of [60.1, 66.25, 72.4, 78.55, 84.7]) {
    block(batch, P, s, -13.68, 9.04, 2.2, .16, 3.08, infill);
    block(batch, P, s + 1.12, -13.71, 8.96, .09, .12, 3.21, joint);
  }

  const [sx, , sz] = P(...data.stela, 0), s = data.stela[0], q = data.stela[1];
  const grade = at(sx, sz), base = P(s, q, 0)[1];
  const F = (along, across, y) => P(s + along, q + across, y + grade - base);
  block(batch, F, 0, 0, -.24, .72, 1.8, .62, concrete);
  block(batch, F, 0, -.34, .02, .33, .57, 4.40, concrete);
  for (const [across, hex] of [[.13, '#7b392e'], [.27, '#486f7c'], [.41, '#b2b3a6']]) {
    block(batch, F, 0, across, .02, .34, .13, 4.39, paint(hex));
  }
  const title = [...'ДУПЛЕКС'];
  for (const [i, char] of title.entries()) {
    const bottom = 3.85 - .55 * i;
    block(batch, F, .215, -.35, bottom - .06, .11, .48, .49, concrete);
    wallText(batch, (u, y) => F(.28, -.35 - u, bottom + y), char, .055, brick);
  }
  block(batch, F, .10, 1.0, 2.1, .18, 1.53, 1.36, iron);
  const sign = paint('#b6b5a3');
  for (const [from, to] of [[[-.39, 3.16], [.48, 3.16]], [[-.41, 3.05], [.45, 3.05]],
    [[-.43, 2.6], [.22, 2.6]], [[.16, 2.6], [.43, 2.29]], [[.43, 2.29], [-.36, 2.22]]]) {
    beam(batch, F(.204, 1 + from[0], from[1]), F(.204, 1 + to[0], to[1]), .044, .064, sign);
  }
  block(batch, F, .18, 1.16, 2.67, .065, .48, .3, sign);
}

function duplexShop(batch, at, hall, chimneys, data, hasFilter) {
  const base = hall.ground ?? at(hall.x, hall.z);
  const P = frame(hall.x, hall.z, hall.angle, base);
  const coordinates = ({ x, z }) => {
    const a = (hall.angle ?? 0) * Math.PI / 180, dx = x - hall.x, dz = z - hall.z;
    return { s: dx * Math.sin(a) - dz * Math.cos(a), q: dx * Math.cos(a) + dz * Math.sin(a) };
  };
  converterRoof(batch, P, data.roofBranches);
  if (hasFilter) {
    const filter = data.filter;
    const pad = at(filter.x, filter.z);
    const F = frame(filter.x, filter.z, filter.angle, pad);
    converterCleaning(batch, F, filter);
    const radius = data.collector.diameter / 2;
    const points = data.collector.route.map(([s, q, h], i) =>
      P(s, q, h + (pad - base) * Math.max(0, Math.min(1, (i - 9) / 5))));
    const route = duct(batch, points, radius, paint('#97816c'), 4.75);
    supports(batch, at, route, radius, data.collector.supports);
    ductCatwalk(batch, route, points.length - 1, 0.15, points.length - 1.19, radius + 0.23);
  }
  duplexYard(batch, P, at, data);

  for (const id of data.furnaceStacks) {
    const stack = chimneys.get(id);
    if (!stack) continue;
    const { s, q } = coordinates(stack), ground = at(stack.x, stack.z);
    block(batch, P, s + 2.5, -22.2, 0, 8.0, 6.0, 10.5, brick);
    block(batch, P, s + 2.5, -22.2, 10.5, 8.6, 6.6, 0.45, steel);
    duct(batch, [P(s, -16.5, 11.9), P(s, -23.5, 11.9), P(s, q + 4, 9.4), [stack.x, ground + 8.8, stack.z]], 1.58, joint);
    chimney(batch, { ...stack, color:'#673a30', bands: 5, banded: 0.35, fadedPaint:true, dipped:id==='duplex_stack1', hoops:1.84 }, ground);
  }
  const [x, , z] = P(49, -18, 0);
  const g = at(x, z), deck = hall.height + 8.5;
  truss(batch, [x, g - 0.22, z], P(49, -18, deck), 3.6, 3.6, steel, 4.8, 0.32);
  walkway(batch, P(44, -10.5, deck), P(49, -18, deck), 1.35, seam);
}

export function hopperBin(batch, P, s, q, low, high, length, width, outletLength, outletWidth, fill) {
  const neck = rectangle(P, s, q, low, outletLength, outletWidth);
  const mouth = rectangle(P, s, q, high, length, width);
  const inner = rectangle(P, s, q, high, length - 0.35, width - 0.35);
  connectRims(batch, neck, mouth, fill);
  connectRims(batch, mouth, inner, steel);
  connectRims(batch, rectangle(P, s, q, low + 0.18, outletLength, outletWidth), inner, dark);
  batch.quad(...neck, iron);
}

function conveyor(batch, a, b, at, width) {
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  truss(batch, lift(a, -0.72), lift(b, -0.72), width, 1.32, steel, 3.8, 0.25);
  beam(batch, a, b, width * 0.9, 0.26, iron);
  beam(batch, lift(a, 0.38), lift(b, 0.38), width * 0.82, 0.54, zinc);
  for (let d = 2; d < length; d += 2.4) {
    const p = interpolate(a, b, d / length);
    const q = interpolate(a, b, Math.min(1, (d + 0.12) / length));
    beam(batch, lift(p, 0.41), lift(q, 0.41), width * 0.9, 0.59, seam);
  }
  for (let d = 10; d < length - 3.5; d += 12) {
    const [x, y, z] = interpolate(a, b, d / length), g = at(x, z);
    if (y - g > 3) truss(batch, [x, g - 0.25, z], [x, y - 1.15, z], 1.9, 1.9, steel, 3.6, 0.21);
  }
}

function cyclone(batch, x, z, g) {
  const P = frame(x, z, 90, g), r = 1.78;
  for (const s of [-1.52, 1.52]) {
    for (const q of [-1.52, 1.52]) {
      beam(batch, P(s, q, -0.25), P(s, q, 6.85), 0.22, 0.26, steel);
      beam(batch, P(s, q, 1.25), P(-s, q, 6.66), 0.12, 0.12, steel);
    }
  }
  shell(batch, x, z, g + 2.4, g + 6.7, 0.42, r, gasSteel, 16);
  vessel(batch, x, z, g + 6.7, 3.45, r, gasSteel);
  shell(batch, x, z, g + 9.88, g + 10.17, r + 0.12, r + 0.12, seam, 16);
  vessel(batch, x, z, g + 10.14, 0.91, 0.64, seam);
  platform(batch, x, z, g + 7.9, r, steel, 0.70, 12);
}

function kilnEquipment(batch, kiln, spec, stack, feed, at) {
  const a = local(kiln.from, at), b = local(kiln.to, at);
  const angle = bearing(b[0] - a[0], b[2] - a[2]);
  const [cx, cz] = spec.chamber, [sx, sz] = spec.cyclone;
  const cg = at(cx, cz), sg = at(sx, sz);
  const C = frame(cx, cz, angle, cg), B = frame(b[0], b[2], angle, at(b[0], b[2]));
  block(batch, C, 0, 0, 3.4, 5.9, 4.6, 5.2, zinc);
  block(batch, C, 0, 0, 8.6, 6.2, 4.9, 0.33, steel);
  hopperBin(batch, C, 0, 0, 1.15, 3.45, 5.8, 4.6, 0.9, 0.8, gasSteel);
  for (const [x, , z] of rectangle(C, 0, 0, 0, 5.1, 3.9)) {
    beam(batch, [x, at(x, z) - 0.2, z], [x, cg + 3.44, z], 0.25, 0.25, steel);
  }
  duct(batch, [a, C(2.4, 0, 7.45), C(0, 0, 7.45)], kiln.diameter * 0.36, gasSteel);
  cyclone(batch, sx, sz, sg);
  duct(batch, [C(-2.4, 0, 7.4), C(-4.5, 0, 8.6), [sx + 1.45, sg + 8.8, sz]], 0.86, gasSteel);
  if (stack) {
    duct(batch, [[sx, sg + 10.7, sz], [sx, sg + 12.1, sz], [stack.x, at(stack.x, stack.z) + 10.7, stack.z]],
      0.75, seam);
  }

  block(batch, B, 1.7, 0, 0, 4.1, 3.7, 3.1, concrete);
  block(batch, B, 1.55, 0, 3.08, 4.25, 4.2, 3.55, gasSteel);
  hopperBin(batch, B, 2.4, 0, 6.0, 9.4, 3.45, 3.7, 1.14, 1.14, zinc);
  conveyor(batch, lift(feed, 0.1), B(2.35, 0, 9.58), at, 1.62);
}

function filterPress(batch, x, z, y) {
  const P = frame(x, z, 67, y);
  block(batch, P, 0, 0, -0.16, 7.65, 3.65, 0.4, concrete);
  for (const s of [-2.85, 2.85]) {
    block(batch, P, s, 0, 0.18, 0.22, 2.05, 0.84, steel);
  }
  for (const q of [-0.9, 0.9]) block(batch, P, 0, q, 0.82, 6.0, 0.19, 0.28, wetSteel);
  for (let i = 0; i < 15; i++) {
    const s = 0.24 * i - 2.02;
    block(batch, P, s, 0, 0.79, 0.155, 1.76, 1.43, i % 3 ? seam : zinc);
    block(batch, P, s, -0.99, 1.14, 0.09, 0.52, 0.11, steel);
  }
  for (const s of [-2.26, 1.61, 2.8]) {
    block(batch, P, s, 0, 0.55, 0.24, 2.0, 1.93, gasSteel);
  }
  pipe(batch, [P(1.6, 0, 1.52), P(3.2, 0, 1.52)], 0.31, iron, 12, true);
  pipe(batch, [P(-3.24, 0, 1.44), P(-2.25, 0, 1.44)], 0.16, wetSteel);
}

function chemicalShop(batch, at, data, kilns, chimneys, tanks) {
  const active = data.kilns.filter(k => kilns.has(k.id));
  if (!active.length) return false;
  const [fx, fz] = data.feed, [hx, hz] = data.stockHopper;
  const fg = at(fx, fz), hg = at(hx, hz);
  const F = frame(fx, fz, 67, fg), H = frame(hx, hz, 67, hg);
  truss(batch, F(0, 0, -0.3), F(0, 0, 13.1), 4.3, 4.3, steel, 3.1, 0.29);
  block(batch, F, 0, 0, 9.9, 4.95, 4.9, 3.4, zinc);
  block(batch, F, 0, 0, 13.32, 5.35, 5.2, 0.3, joint);
  for (const [x, , z] of rectangle(H, 0, 0, 0, 4.4, 3.6)) {
    beam(batch, [x, at(x, z) - 0.3, z], [x, hg + 5.1, z], 0.34, 0.35, steel);
  }
  hopperBin(batch, H, 0, 0, 2.2, 5.8, 5.6, 5.0, 1.1, 0.9, rust);
  conveyor(batch, H(-1.2, 0, 4.4), F(0, 0, 13.85), at, 2.35);
  for (const spec of active) kilnEquipment(batch, kilns.get(spec.id), spec, chimneys.get(data.stack), F(0, 0, 9.4), at);

  const leach = tanks.filter(t => t.id?.startsWith(data.leachPrefix));
  for (const t of leach) {
    const g = at(t.x, t.z), top = g + t.height + (t.rise ?? t.diameter * 0.075);
    const cap = frame(t.x, t.z, 90, top);
    block(batch, cap, 0, 0, -0.08, 1.5, 1.16, 0.73, steel);
    pipe(batch, [cap(-0.94, 0, 0.47), cap(0.9, 0, 0.47)], 0.28, wetSteel, 10, true);
    shell(batch, t.x, t.z, g + t.height - 0.95, g + t.height - 0.8, t.diameter / 2 + 0.065, t.diameter / 2 + 0.065, seam, 16);
  }
  if (leach.length) {
    const y = Math.max(...leach.map(t => at(t.x, t.z) + t.height)) + 0.1;
    const west = Math.min(...leach.map(t => t.x)) - 4.2, east = Math.max(...leach.map(t => t.x)) + 3.65;
    const near = Math.max(...leach.map(t => t.z)) + 3.65;
    walkway(batch, [west, y, near], [east, y, near], 1.38, steel);
    pipe(batch, [[west, y - 0.73, near], [east, y - 0.73, near]], 0.24, wetSteel);
    for (const t of leach.filter(t => near - t.z < 8)) {
      pipe(batch, [[t.x, y - 0.73, near], [t.x, y - 0.73, t.z]], 0.17, seam, 8);
    }
    truss(batch, [west, at(west, near) - 0.15, near], [west, y - 0.14, near], 1.24, 1.24, steel, 3.4, 0.18);
    truss(batch, [east, at(east, near) - 0.15, near], [east, y - 0.14, near], 1.24, 1.24, steel, 3.4, 0.18);
  }
  for (const [x, z] of data.precipitationTanks) {
    const g = at(x, z);
    vessel(batch, x, z, g - 0.15, 5.95, 3.15, wetSteel);
    vessel(batch, x, z, g + 5.8, 0.72, 0.85, seam);
    for (const h of [2.15, 4.25, 5.72]) shell(batch, x, z, g + h, g + h + 0.18, 3.2, 3.2, seam, 16);
    platform(batch, x, z, g + 5.02, 3.15, steel, 0.77, 12);
    if (leach.length) {
      const tank = leach.reduce((a, b) => Math.hypot(x - a.x, z - a.z) < Math.hypot(x - b.x, z - b.z) ? a : b);
      const ty = at(tank.x, tank.z) + tank.height - 1.2;
      duct(batch, [[x, g + 4.5, z], [x + 4.5, g + 4.5, z], [tank.x - 4.0, ty, tank.z], [tank.x, ty, tank.z]], 0.22, wetSteel, 5.1);
    }
  }
  for (const [x, z] of data.filterPresses) filterPress(batch, x, z, at(x, z));
  return true;
}

function transformerBay(batch, P, s, q) {
  block(batch, P, s, q, -0.34, 8.45, 8.3, 0.89, concrete);
  block(batch, P, s, q + 1.65, 0.55, 8.05, 4.4, 5.45, brick);
  block(batch, P, s, q, 6.0, 8.74, 8.65, 0.45, zinc);
  block(batch, P, s, q - 1.6, 0.55, 3.2, 2.55, 2.52, wetSteel);
  for (const shift of [-3.8, 3.8]) {
    block(batch, P, s + shift, q - 3.7, 0.55, 0.32, 0.32, 5.55, steel);
  }
  for (let i = -3; i <= 3; i++) {
    const x = s + i * 0.45;
    block(batch, P, x, q - 2.99, 0.7, 0.16, 0.62, 2.18, seam);
  }
  for (const x of [s - 1.0, s, s + 1.0]) {
    pipe(batch, [P(x, q - 1.6, 3.06), P(x, q - 1.6, 4.22)], 0.12, iron, 10, true);
    for (let y = 3.18; y < 4.16; y += 0.18) {
      pipe(batch, [P(x, q - 1.6, y), P(x, q - 1.6, y + 0.05)], 0.21, concrete, 10, true);
    }
    pipe(batch, [P(x, q - 1.6, 4.22), P(x, q + 1.1, 4.95)], 0.065, steel, 6);
  }
  railing(batch, [P(s - 3.6, q - 4.25, 0.55), P(s + 3.6, q - 4.25, 0.55)], seam);
}

function smeltingShop(batch, at, hall, stackIds, chimneys) {
  const base = hall.ground ?? at(hall.x, hall.z);
  const P = frame(hall.x, hall.z, hall.angle, base);
  const exterior = -hall.width / 2;
  for (const s of [-hall.length * 0.39, hall.length * 0.39]) transformerBay(batch, P, s, exterior - 3.2);
  const a = (hall.angle ?? 0) * Math.PI / 180;
  for (const id of stackIds) {
    const stack = chimneys.get(id);
    if (!stack) continue;
    const dx = stack.x - hall.x, dz = stack.z - hall.z;
    const s = dx * Math.sin(a) - dz * Math.cos(a) + 3.25;
    const q = exterior - 13.8, top = hall.height + (hall.rise ?? 3) + 1.35;
    block(batch, P, s, -9.9, hall.height + 0.32, 4.1, 4.5, top - hall.height + 0.84, seam);
    block(batch, P, s, q, 11.1, 5.7, 5.2, 7.25, wetSteel);
    hopperBin(batch, P, s, q, 8.3, 11.16, 5.7, 5.2, 0.9, 0.98, gasSteel);
    block(batch, P, s, q, 18.35, 6.0, 5.5, 0.34, joint);
    for (const [x, , z] of rectangle(P, s, q, 0, 5.15, 4.75)) {
      beam(batch, [x, at(x, z) - 0.28, z], [x, base + 11.35, z], 0.32, 0.36, steel);
    }
    duct(batch, [P(s, -10, top), P(s, exterior + 4.0, top), P(s, exterior - 4.0, top - 3.6),
      P(s, q + 2.4, 22.0), P(s, q, 17.3)], 1.22, gasSteel);
    duct(batch, [P(s, q, 14.7), P(s - 2.95, q + 3.35, 14.7), [stack.x, at(stack.x, stack.z) + 12.8, stack.z]], 0.85, joint);
  }
}

function oreWall(batch, P, stations, q, height) {
  const side = Math.sign(q), wall = q - side * 1.25;
  const [start, end] = [stations[0], stations.at(-1)];
  const base = paint('#6d6257'), body = paint('#897d70'), coping = paint('#9e9384');
  const levels = [-0.65, 1.22, 4.02, height - 0.28];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i], center = (a + b) / 2;
    for (let row = 0; row < levels.length - 1; row++) {
      const y = levels[row], top = levels[row + 1];
      const tint = (row === 0 ? base : body).clone().multiplyScalar(0.98 + 0.065 * Math.sin(i * 3.12 + row * 1.36));
      const width = 1.34 - row * 0.065;
      block(batch, P, center, wall, y, b - a, width, top - y, tint);
      for (const sign of [-1, 1]) {
        const face = wall + sign * (width / 2 + 0.012);
        for (const fraction of [0.18, 0.68]) {
          const s = lerp(a, b, fraction + 0.067 * Math.sin(i * 2.1 + row + fraction));
          const stain = tint.clone().multiplyScalar(0.80 + 0.095 * Math.sin(i * 2.4 + row));
          const bottom = lerp(y, top, 0.18 + 0.09 * Math.cos(i * 2.7 + fraction));
          batch.quad(P(s - 0.16, face, top - 0.022), P(s + 0.14, face, top - 0.022),
            P(s + 0.05, face, bottom), P(s - 0.065, face, bottom + 0.22), stain);
        }
      }
    }
    block(batch, P, center, wall - side * 0.63, -0.48, 0.72, 0.42, height + 0.26, coping);
  }
  block(batch, P, (start + end) / 2, wall, height - 0.28, end - start, 1.62, 0.28, coping);
  for (const s of stations) {
    const foot = rectangle(P, s, wall + side * 0.81, -0.57, 2.36, 3.35);
    const cap = rectangle(P, s, wall + side * 0.62, height, 1.57, 2.18);
    connectRims(batch, foot, cap, body);
    block(batch, P, s, q - side * 0.26, height, 1.59, 1.99, 0.29, coping);
  }
}

function oreColumn(batch, P, s, q, wall, runway, eave) {
  const side = Math.sign(q);
  const bottom = wall + 0.29, top = runway - 1.22;
  const bays = Math.max(2, Math.round((top - bottom) / 2.18));
  const upright = paint('#605042'), brace = paint('#695648');
  block(batch, P, s, q, bottom, 1.46, 0.94, 0.15, iron);
  for (const f of [-0.55, 0.55]) {
    for (const g of [-0.26, 0.26]) {
      block(batch, P, s + f, q + g, bottom + 0.12, 0.19, 0.20, top - bottom, upright);
    }
  }
  for (const g of [-0.26, 0.26]) {
    for (let i = 0; i < bays; i++) {
      const a = lerp(bottom + 0.21, top, i / bays), b = lerp(bottom + 0.21, top, (i + 1) / bays);
      const direction = i % 2 ? -1 : 1;
      beam(batch, P(s - 0.55, q + g, a), P(s + 0.55, q + g, a), 0.13, 0.14, brace);
      beam(batch, P(s - direction * 0.55, q + g, a), P(s + direction * 0.55, q + g, b), 0.15, 0.14, brace);
    }
  }
  block(batch, P, s, q, top - 0.14, 1.19, 0.72, 0.27, upright);
  for (const d of [-0.27, 0.27]) {
    block(batch, P, s + d, q, top, 0.14, 0.67, eave - top, upright);
  }
  block(batch, P, s, q, top, 0.48, 0.15, eave - top, brace);
  beam(batch, P(s, q, runway - 3.53), P(s, q - side * 1.14, runway - 1.23), 0.36, 0.49, upright);
  beam(batch, P(s, q + side * 1.29, runway - 1.47), P(s, q - side * 1.72, runway - 1.47), 0.65, 0.27, upright);
  block(batch, P, s, q - side * 1.14, runway - 1.4, 0.21, 0.77, 1.15, brace);
}

function oreRunways(batch, P, stations, halfSpan, wall, runway, eave) {
  const a = stations[0], b = stations.at(-1), center = (a + b) / 2;
  for (const sign of [-1, 1]) {
    const q = sign * halfSpan, rail = q - sign * 1.14;
    oreWall(batch, P, stations, q, wall);
    for (const s of stations) oreColumn(batch, P, s, q, wall, runway, eave);
    for (let i = 0; i < stations.length - 1; i += 5) {
      const s = stations[i], t = stations[i + 1], lower = wall + 0.38, upper = runway - 1.12;
      beam(batch, P(s, q, lower), P(t, q, upper), 0.28, 0.34, steel);
      beam(batch, P(t, q, lower), P(s, q, upper), 0.24, 0.30, steel);
    }
    block(batch, P, center, rail, runway - 1.40, b - a, 0.85, 0.20, gasSteel);
    block(batch, P, center, rail, runway - 1.24, b - a, 0.31, 0.96, rust);
    block(batch, P, center, rail, runway - 0.34, b - a, 0.78, 0.20, gasSteel);
    block(batch, P, center, rail, runway - 0.14, b - a, 0.15, 0.14, railSteel);
    walkway(batch, P(a, q + sign * 0.83, runway - 1.38), P(b, q + sign * 0.83, runway - 1.38), 0.92, steel);
    for (const s of [a + 0.45, b - 0.45]) block(batch, P, s, rail, runway, 0.48, 0.58, 0.41, iron);
  }
}

function oreRoof(batch, P, stations, halfSpan, eave, rise, openings) {
  const a = stations[0], b = stations.at(-1), edge = halfSpan + 1.05;
  const roofY = q => eave + rise * (1 - Math.abs(q) / edge);
  const bottom = eave - 0.60;
  const angle = paint('#635b50'), sheet = paint('#797c76'), lap = paint('#66675f');
  const bands = 4;
  const open = new Set(openings.map(cell => cell.join(',')));

  for (const s of stations) {
    beam(batch, P(s, -halfSpan, bottom), P(s, halfSpan, bottom), 0.25, 0.31, angle);
    for (const side of [-1, 1]) {
      const rafter = q => P(s, q, roofY(q) - 0.18);
      beam(batch, rafter(0), rafter(side * edge), 0.22, 0.31, angle);
      for (let i = 0; i < 6; i++) {
        const q = side * halfSpan * i / 6, next = side * halfSpan * (i + 1) / 6;
        if (i || side === 1) beam(batch, P(s, q, bottom), rafter(q), 0.15, 0.16, steel);
        beam(batch, P(s, next, bottom), rafter(q), 0.16, 0.19, angle);
      }
    }
  }
  for (let i = -bands; i <= bands; i++) {
    const q = edge * i / bands;
    beam(batch, P(a - 0.58, q, roofY(q) - 0.092), P(b + 0.58, q, roofY(q) - 0.092),
      0.16, 0.20, angle);
  }
  for (const side of [-1, 1]) {
    const verge = side * edge;
    beam(batch, P(a - 0.60, verge, eave - 0.13), P(b + 0.60, verge, eave - 0.13), 0.16, 0.33, lap);
    for (const s of [a - 0.60, b + 0.60]) {
      beam(batch, P(s, 0, roofY(0) - 0.11), P(s, verge, eave - 0.11), 0.17, 0.25, lap);
    }
    for (let i = 0; i < stations.length - 1; i++) {
      const lo = i === 0 ? a - 0.60 : stations[i];
      const hi = i === stations.length - 2 ? b + 0.60 : stations[i + 1];
      for (let j = 0; j < bands; j++) {
        if (open.has([i, side, j].join(','))) continue;
        const q = [j, j + 1].map(k => verge * k / bands).sort((x, y) => x - y);
        const [y0, y1] = q.map(roofY);
        for (let panel = 0; panel < 4; panel++) {
          const s0 = lerp(lo, hi, panel / 4), s1 = lerp(lo, hi, (panel + 1) / 4);
          const tint = sheet.clone().multiplyScalar(0.97 + 0.09 * Math.sin(i * 2.21 + side * 2 + j * 1.91 + panel * 2.67));
          batch.quad(P(s0, q[0], y0), P(s0, q[1], y1), P(s1, q[1], y1), P(s1, q[0], y0), tint);
          batch.quad(P(s0, q[0], y0 + 0.014), P(s0, q[1], y1 + 0.014),
            P(s0 + 0.074, q[1], y1 + 0.014), P(s0 + 0.074, q[0], y0 + 0.014), lap);
        }
      }
      if (i % 5 === 0) {
        const q = verge * 0.52;
        beam(batch, P(lo, q, roofY(q) - 0.36), P(hi, verge, eave - 0.36), 0.105, 0.11, steel);
        beam(batch, P(hi, q, roofY(q) - 0.36), P(lo, verge, eave - 0.36), 0.105, 0.11, steel);
      }
    }
  }
}

function oreFloor(batch, terrain, stations, halfSpan) {
  const fill = paint('#6d6359'), edge = halfSpan - 1.25;
  const width = edge / 4;
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    for (let j = -4; j < 4; j++) {
      const q = j * width, t = q + width;
      const tint = fill.clone().multiplyScalar(0.99 + 0.023 * Math.sin(i * 2.17 + j * 4.01));
      batch.quad(terrain(a, q, 0.16), terrain(a, t, 0.16),
        terrain(b, t, 0.16), terrain(b, q, 0.16), tint);
    }
  }
}

function oreStockpile(batch, terrain, pile, s, q, halfWidth, phase, sections) {
  if (halfWidth <= 0) return;
  const fill = paint(pile.color ?? '#624c40'), height = pile.height ?? halfWidth * 0.75;
  const profile = [[-1, 0], [-0.85, 0.09], [-0.72, 0.21], [-0.55, 0.37], [-0.39, 0.59], [-0.20, 0.82],
    [-0.04, 1], [0.14, 0.97], [0.32, 0.79], [0.48, 0.55], [0.66, 0.35], [0.81, 0.16], [1, 0]];
  const shift = Math.sin(phase) * 0.034;
  const parcels = sections ?? [[0, 0.33 + shift], [0.36 + shift, 0.63 - shift], [0.66 - shift, 1]];
  for (const [index, [a, b]] of parcels.entries()) {
    const count = Math.ceil((b - a) * pile.length / 3.8);
    const row = i => {
      const t = i / count, along = s + (lerp(a, b, t) - 0.5) * pile.length;
      const taper = Math.min(1, Math.sin(Math.PI * t) ** 0.63 * 1.25);
      const wobble = Math.sin(i * 1.69 + phase + index);
      const w = halfWidth * (0.34 + taper * (0.60 + 0.041 * wobble));
      const h = height * taper * (0.85 + 0.05 * wobble + 0.105 * Math.cos(t * 13.2 + index + phase));
      return profile.map(([across, level], k) => terrain(along + taper * 0.37 * Math.sin(k * 4.91 + i * 3.26),
        q + w * across + wobble * 0.35 * (1 - Math.abs(across)),
        0.09 + h * level * (1 + Math.sin(k * 7.39 + i * 1.75) * 0.065)));
    };
    let previous = row(0);
    for (let i = 1; i <= count; i++) {
      const next = row(i);
      for (let k = 1; k < profile.length; k++) {
        const tone = i * 3.21 + k * 5.87 + phase;
        const tint = fill.clone().multiplyScalar(1.06 + 0.13 * Math.sin(tone));
        batch.face(previous[k - 1], previous[k], next[k], tint);
        batch.face(previous[k - 1], next[k], next[k - 1], tint.clone().multiplyScalar(1 + 0.055 * Math.cos(tone * 2)));
      }
      previous = next;
    }
  }
}

function oreBridge(batch, P, s, h, rail, fill) {
  const side = 1.72, bottom = h + 0.78, top = h + 3.16;
  const count = Math.ceil(2 * rail / 4.32);
  for (const d of [-side, side]) {
    beam(batch, P(s + d, -rail, bottom), P(s + d, rail, bottom), 0.38, 0.38, fill);
    beam(batch, P(s + d, -rail, top), P(s + d, rail, top), 0.37, 0.40, fill);
    for (let i = 0; i <= count; i++) {
      const q = lerp(-rail, rail, i / count);
      beam(batch, P(s + d, q, bottom), P(s + d, q, top), 0.22, 0.24, fill);
      if (i === count) continue;
      const next = lerp(-rail, rail, (i + 1) / count);
      const [a, b] = i % 2 ? [next, q] : [q, next];
      beam(batch, P(s + d, a, bottom), P(s + d, b, top), 0.21, 0.23, fill);
      if (d > 0) {
        beam(batch, P(s - side, q, top), P(s + side, q, top), 0.21, 0.23, steel);
        beam(batch, P(s - side, a, top), P(s + side, b, top), 0.16, 0.19, steel);
      }
    }
  }
  for (const q of [-rail, rail]) {
    block(batch, P, s, q, h + 0.43, 5.34, 1.08, 0.54, fill);
    for (const d of [-2.02, 2.02]) {
      pipe(batch, [P(s + d, q - 0.27, h + 0.32), P(s + d, q + 0.27, h + 0.32)], 0.32, iron, 10, true);
    }
  }
  walkway(batch, P(s - 2.3, -rail + 0.53, bottom + 0.1), P(s - 2.3, rail - 0.53, bottom + 0.1),
    0.83, joint);
  for (const d of [-1.27, 1.27]) beam(batch, P(s + d, -rail, top + 0.28), P(s + d, rail, top + 0.28),
    0.13, 0.10, iron);
}

function oreCraneCab(batch, P, s, q, runway, fill) {
  const floor = runway - 3.38;
  block(batch, P, s, q, floor, 2.48, 2.26, 2.16, fill);
  block(batch, P, s, q, floor + 2.16, 2.70, 2.47, 0.18, iron);
  for (const side of [-1, 1]) {
    for (const d of [-0.52, 0.52]) {
      block(batch, P, s + side * 1.25, q + d, floor + 0.91, 0.062, 0.88, 0.95, glass);
      block(batch, P, s + d * 1.02, q + side * 1.14, floor + 0.91, 0.90, 0.065, 0.95, glass);
    }
    beam(batch, P(s + 0.81, q + side * 0.98, floor + 2.13), P(s + 1.72, q + side * 0.98, runway + 0.81),
      0.23, 0.29, fill);
  }
}

function oreGrab(batch, P, s, q, runway, grab, fill) {
  block(batch, P, s, q, runway + 3.40, 3.22, 3.28, 0.51, fill);
  block(batch, P, s + 0.42, q, runway + 3.83, 1.55, 2.23, 0.75, joint);
  pipe(batch, [P(s - 0.74, q - 0.91, runway + 4.11), P(s - 0.74, q + 0.91, runway + 4.11)],
    0.42, gasSteel, 12, true);
  for (const d of [-0.45, 0.45]) {
    beam(batch, P(s + d, q, runway + 3.36), P(s + d, q, grab + 2.46), 0.045, 0.045, iron);
  }
  block(batch, P, s, q, grab + 2.25, 1.62, 0.73, 0.33, joint);
  for (const side of [-1, 1]) {
    const lower = rectangle(P, s, q + side * 0.79, grab, 2.12, 0.87);
    const rim = rectangle(P, s, q + side * 1.13, grab + 1.27, 2.57, 1.48);
    connectRims(batch, lower, rim, gasSteel);
    batch.quad(...lower, iron);
    for (const d of [-0.86, 0, 0.86]) {
      beam(batch, P(s + d, q + side * 0.78, grab + 1.28), P(s + d * 0.42, q + side * 0.21, grab + 2.47),
        0.16, 0.19, iron);
      block(batch, P, s + d, q + side * 0.33, grab - 0.11, 0.25, 0.27, 0.16, joint);
    }
  }
}

function oreServicePipes(batch, P, at, length, halfSpan) {
  const a = -length / 2, b = length / 2, q = -halfSpan - 6.2, height = 8.1;
  const path = [P(a - 7.5, q, height - 3.4), P(a + 4, q, height), P(a + 16, q, height),
    P(b - 14, q, height), P(b, q, height), P(b + 6, q - 2.6, height + 1.8)];
  duct(batch, path, 0.71, gasSteel, 11);
  duct(batch, path.map(p => lift(p, 1.92)), 0.30, rust, 11);
  const count = Math.round(length / 24);
  for (let i = 0; i <= count; i++) {
    const s = lerp(a + 2.8, b - 2.8, i / count);
    for (const d of [-1.45, 1.45]) {
      const [x, , z] = P(s, q + d, 0), ground = at(x, z);
      beam(batch, [x, ground - 0.24, z], [x, ground + 0.46, z], 0.95, 1.06, concrete);
      beam(batch, [x, ground + 0.42, z], P(s, q + d, height - 0.68), 0.28, 0.36, steel);
      beam(batch, P(s, q + d, height - 2.65), P(s, q, height - 0.68), 0.18, 0.22, steel);
    }
    beam(batch, P(s, q - 1.7, height - 0.75), P(s, q + 1.7, height - 0.75), 0.4, 0.33, steel);
    beam(batch, P(s, q, height + 0.3), P(s, q, height + 1.63), 0.17, 0.2, steel);
  }
}

// ---- open ore yard (08.12.2026; user: «на заводе было 2 огромных козловых крана, по демонтажу которых даже видео
// есть на youtube»). Evidence: .build/plant/photos2/cranes.md — videos «КрашМаш» bb-5hKgy7qQ / 82qdTHdoimQ (2014),
// Google Earth 2009/2011/2014 (cranes move along the yard between the epochs), zavodfoto 2013-16 (trench, trestle on
// concrete piers, yellow bridge above). The yard is open: two ground rails 29 m apart, a concrete trench bunker, a
// low riveted trestle, stockpiles; two lattice ore-bridge gantries (rigid tower leg + flexible tube leg, consoles
// 26 / 15 m, top ~20 m) and a yellow double-box-girder gantry (consoles 29 / 14 m, machine house over the SE leg).
// Local frame: s along the yard axis (heading crane.angle), q across (q < 0 to the north-west), heights absolute.
function yardRail(batch, A, ground, from, to, q) {
  const count = Math.max(1, Math.round((to - from) / 9));
  for (let i = 0; i < count; i++) {
    const a = lerp(from, to, i / count), b = lerp(from, to, (i + 1) / count);
    const ga = ground(a, q), gb = ground(b, q);
    beam(batch, A(a, q, ga + 0.02), A(b, q, gb + 0.02), 1.1, 0.42, concrete);
    beam(batch, A(a, q, ga + 0.32), A(b, q, gb + 0.32), 0.16, 0.17, railSteel);
  }
}

function yardTrench(batch, A, ground, spec) {
  const { from, to, q0, q1 } = spec, count = Math.max(1, Math.round((to - from) / 8));
  const ore = paint(spec.color ?? '#4a3a31');
  for (let i = 0; i < count; i++) {
    const a = lerp(from, to, i / count), b = lerp(from, to, (i + 1) / count);
    for (const q of [q0, q1]) {
      beam(batch, A(a, q, ground(a, q) + 0.35), A(b, q, ground(b, q) + 0.35), 0.6, 1.3, concrete);
    }
    for (let k = 0; k < 3; k++) {                    // ore in the trench, slightly heaped between the walls
      const c0 = lerp(q0 + 0.3, q1 - 0.3, k / 3), c1 = lerp(q0 + 0.3, q1 - 0.3, (k + 1) / 3);
      const h = k === 1 ? 0.75 : 0.2, tint = ore.clone().multiplyScalar(0.92 + 0.1 * Math.sin(i * 1.9 + k));
      batch.quad(A(a, c0, ground(a, c0) + h), A(b, c0, ground(b, c0) + h),
        A(b, c1, ground(b, c1) + h), A(a, c1, ground(a, c1) + h), tint);
    }
  }
  for (const s of [from, to]) beam(batch, A(s, q0, ground(s, q0) + 0.35), A(s, q1, ground(s, q1) + 0.35), 0.6, 1.3, concrete);
}

function yardTrestle(batch, A, ground, spec) {
  const { from, to, q, height = 6.4, width = 4.6, bay = 7.5 } = spec;
  const count = Math.max(1, Math.round((to - from) / bay)), riveted = paint('#5f4a3c');
  const deck = s => Math.max(ground(s, q - width / 2), ground(s, q + width / 2)) + height;
  for (let i = 0; i <= count; i++) {
    const s = lerp(from, to, i / count), top = deck(s);
    for (const d of [-1.55, 1.55]) {
      const g = ground(s, q + d);
      beam(batch, A(s, q + d, g - 0.3), A(s, q + d, top - 1.5), 1.15, 0.95, concrete);
    }
    beam(batch, A(s, q - 2.3, top - 1.25), A(s, q + 2.3, top - 1.25), 0.9, 0.5, concrete);
  }
  for (let i = 0; i < count; i++) {
    const a = lerp(from, to, i / count), b = lerp(from, to, (i + 1) / count), ya = deck(a), yb = deck(b);
    for (const d of [-1.55, 1.55]) {
      beam(batch, A(a, q + d, ya - 0.7), A(b, q + d, yb - 0.7), 0.42, 1.0, riveted);
      for (const t of [0.25, 0.5, 0.75]) {               // stiffeners of the riveted plate girders
        const s = lerp(a, b, t), y = lerp(ya, yb, t);
        beam(batch, A(s, q + d * 1.16, y - 1.15), A(s, q + d * 1.16, y - 0.25), 0.1, 0.1, riveted);
      }
    }
    beam(batch, A(a, q, ya - 0.12), A(b, q, yb - 0.12), width, 0.22, joint);
    for (const d of [-0.76, 0.76]) beam(batch, A(a, q + d, ya + 0.08), A(b, q + d, yb + 0.08), 0.15, 0.17, railSteel);
    railing(batch, [A(a, q + width / 2 - 0.1, ya), A(b, q + width / 2 - 0.1, yb)], gasSteel);
  }
}

function gantryBogie(batch, A, s, q, g, length, fill) {
  block(batch, A, s, q, g + 0.42, length, 1.25, 0.95, fill);
  for (const d of [-length / 2 + 0.9, length / 2 - 0.9]) {
    pipe(batch, [A(s + d, q - 0.66, g + 0.48), A(s + d, q + 0.66, g + 0.48)], 0.46, iron, 10, true);
  }
}

function latticeGantry(batch, A, ground, s, half, spec) {
  const nw = spec.nw ?? -40.5, se = spec.se ?? 30, depth = spec.depth ?? 4.6, width = spec.width ?? 6;
  const fill = paint(spec.color ?? '#6a4a38'), legNw = ground(s, -half), legSe = ground(s, half);
  const top = Math.max(legNw, legSe) + (spec.top ?? 20), low = top - depth;
  truss(batch, A(s, nw, top - depth / 2), A(s, se, top - depth / 2), width, depth, fill, 4.4, 0.34);
  beam(batch, A(s - width / 2 + 0.75, nw + 0.4, top + 0.08), A(s - width / 2 + 0.75, se - 0.4, top + 0.08), 1.1, 0.1, joint);
  for (const d of [-width / 2, width / 2]) railing(batch, [A(s + d, nw + 0.3, top + 0.17), A(s + d, se - 0.3, top + 0.17)], gasSteel);
  for (const end of [nw, se]) railing(batch, [A(s - width / 2, end, top + 0.17), A(s + width / 2, end, top + 0.17)], gasSteel);
  // rigid leg: two lattice columns spreading along the rail, braced, with the machine room between them
  for (const d of [-1, 1]) {
    truss(batch, A(s + d * 6.6, -half, legNw + 1.2), A(s + d * 2.3, -half, low), 1.6, 1.6, fill, 2.7, 0.2);
  }
  truss(batch, A(s - 5.1, -half, legNw + 6.3), A(s + 5.1, -half, legNw + 6.3), 1.2, 1.2, fill, 2.5, 0.17);
  truss(batch, A(s - 3.4, -half, low - 3.2), A(s + 3.4, -half, low - 3.2), 1.2, 1.2, fill, 2.3, 0.17);
  block(batch, A, s, -half, legNw + 8.4, 4.4, 3.4, 3.3, joint);
  block(batch, A, s, -half, legNw + 11.7, 4.8, 3.8, 0.2, iron);
  for (const d of [-1.2, 1.2]) block(batch, A, s + d, -half - 1.71, legNw + 9.6, 0.9, 0.06, 0.8, glass);
  gantryBogie(batch, A, s, -half, legNw, 15.5, fill);
  // flexible leg: slim tubes
  for (const d of [-1, 1]) {
    pipe(batch, [A(s + d * 5.6, half, legSe + 1.0), A(s + d * 2.4, half, low)], 0.42, fill, 10);
  }
  beam(batch, A(s - 3.5, half, low - 4.5), A(s + 3.5, half, low - 4.5), 0.3, 0.3, fill);
  gantryBogie(batch, A, s, half, legSe, 13, fill);
  // trolley house near the south-east end, the grab, and the operator cab under the girder
  const trolley = spec.trolley ?? se - 7;
  oreGrab(batch, A, s, trolley, top - 3.4, legSe + (spec.grab ?? 8.5), fill);
  block(batch, A, s + 0.6, trolley, top + 0.5, 3.6, 3.7, 2.6, joint);
  block(batch, A, s + 0.6, trolley, top + 3.1, 4.0, 4.1, 0.2, iron);
  oreCraneCab(batch, A, s - 1.4, se - 3.2, low + 1.04, fill);
}

function boxGantry(batch, A, ground, s, half, spec) {
  const nw = spec.nw ?? -43.5, se = spec.se ?? 29, girder = 2.5;
  const fill = paint(spec.color ?? '#c09a3e'), house = paint(spec.house ?? '#8d908c');
  const legNw = ground(s, -half), legSe = ground(s, half);
  const top = Math.max(legNw, legSe) + (spec.top ?? 16.5), low = top - girder;
  for (const d of [-3.4, 3.4]) beam(batch, A(s + d, nw, top - girder / 2), A(s + d, se, top - girder / 2), 1.15, girder, fill);
  for (const q of [nw + 0.5, -half, half, se - 0.5]) beam(batch, A(s - 4, q, top - 1.2), A(s + 4, q, top - 1.2), 0.9, 1.9, fill);
  walkway(batch, A(s + 4.55, nw + 0.5, low + 0.4), A(s + 4.55, se - 0.5, low + 0.4), 0.95, joint);
  for (const d of [-3.4, 3.4]) beam(batch, A(s + d * 0.92, nw, top + 0.1), A(s + d * 0.92, se, top + 0.1), 0.16, 0.18, railSteel);
  // legs: portal frames of two box columns spreading along the rail, a sill beam and the bogies
  for (const [q, g] of [[-half, legNw], [half, legSe]]) {
    for (const d of [-1, 1]) beam(batch, A(s + d * 5.1, q, g + 1.0), A(s + d * 3.4, q, low), 1.05, 1.35, fill);
    beam(batch, A(s - 5.6, q, g + 1.25), A(s + 5.6, q, g + 1.25), 0.9, 0.75, fill);
    gantryBogie(batch, A, s, q, g, 13, fill);
  }
  // machine house over the south-east leg, the trolley with a grab, the cab and its stair
  block(batch, A, s, half, top + 0.15, 6.6, 5.4, 4.9, house);
  block(batch, A, s, half, top + 5.05, 7.0, 5.8, 0.2, iron);
  for (const d of [-1.6, 0, 1.6]) block(batch, A, s + d, half - 2.73, top + 2.6, 0.9, 0.06, 1.0, glass);
  railing(batch, [A(s - 4.2, half - 3.6, top + 0.15), A(s + 4.2, half - 3.6, top + 0.15),
    A(s + 4.2, half + 3.6, top + 0.15), A(s - 4.2, half + 3.6, top + 0.15)], gasSteel, true);
  const trolley = spec.trolley ?? -14;
  block(batch, A, s, trolley, top + 0.15, 8.4, 4.8, 1.3, fill);
  block(batch, A, s + 1.2, trolley, top + 1.45, 3.4, 3.2, 2.1, house);
  oreGrab(batch, A, s, trolley, top - 3.4, legSe + (spec.grab ?? 7.5), fill);
  oreCraneCab(batch, A, s + 4.9, half - 3.2, low + 1.04, fill);
  for (let k = 0; k < 6; k++) {                      // zig-zag stair up the south-east leg to the cab
    const y0 = lerp(legSe + 0.2, low - 2.4, k / 6), y1 = lerp(legSe + 0.2, low - 2.4, (k + 1) / 6);
    const q0 = half + (k % 2 ? -1.2 : 1.2), q1 = half + (k % 2 ? 1.2 : -1.2);
    beam(batch, A(s + 6.5, q0, y0), A(s + 6.5, q1, y1), 0.8, 0.12, joint);
    railing(batch, [A(s + 6.9, q0, y0), A(s + 6.9, q1, y1)], gasSteel);
  }
}

function openOreYard(batch, at, crane, piles, data) {
  const { x, z, length, span } = crane, half = span / 2;
  const A = frame(x, z, crane.angle, 0);
  const ground = (s, q) => {
    const [px, , pz] = A(s, q, 0);
    return at(px, pz);
  };
  const terrain = (s, q, h) => {
    const [px, , pz] = A(s, q, 0);
    return [px, at(px, pz) + h, pz];
  };
  for (const q of [-half, half]) yardRail(batch, A, ground, -length / 2, length / 2, q);
  for (const spec of data.trenches ?? []) {
    yardTrench(batch, A, ground, spec);
    const { from, to, q0, q1 } = spec;
    oreStockpile(batch, terrain, { length: to - from - 7, height: 3.6, color: '#573c31' },
      (from + to) / 2, (q0 + q1) / 2, (q1 - q0) / 2 - 0.35, 2.1,
      [[0, 0.21], [0.22, 0.50], [0.55, 0.81], [0.83, 1]]);
  }
  for (const spec of data.lowTrestles ?? []) {
    yardTrestle(batch, A, ground, spec);
    const { from, to, q, width, height } = spec;
    const ends = [from, to].map(s => { const [x, , z] = A(s, q, 0); return [x, z]; });
    const line = track(ends, at, s => height + 0.165 +
      Math.max(ground(from + s, q - width / 2), ground(from + s, q + width / 2)));
    train(batch, line, { vehicles: ['hopper', 'dumpcar', 'hopper'], cargo: '#55372b' }, 35);
  }
  const angle = (crane.angle ?? 0) * Math.PI / 180;
  for (const [i, pile] of piles.entries()) {
    const dx = pile.x - x, dz = pile.z - z;
    const s = dx * Math.sin(angle) - dz * Math.cos(angle), q = dx * Math.cos(angle) + dz * Math.sin(angle);
    oreStockpile(batch, terrain, pile, s, q, pile.width / 2, i * 2.31, pile.sections);
  }
  for (const spec of data.cranes ?? []) {
    if (spec.type === 'box') boxGantry(batch, A, ground, spec.s, half, spec);
    else latticeGantry(batch, A, ground, spec.s, half, spec);
  }
}

function oreYard(batch, at, crane, piles, data) {
  if (data.open) return openOreYard(batch, at, crane, piles, data);
  const { x, z, length, span } = crane;
  const P = frame(x, z, crane.angle, at(x, z));
  const terrain = (s, q, h) => {
    const [px, , pz] = P(s, q, 0);
    return [px, at(px, pz) + h, pz];
  };
  const halfSpan = span / 2, wall = data.wallHeight ?? 7.2, runway = data.runwayHeight ?? 16.8;
  const eave = data.eaveHeight ?? 22.6, rise = data.roofRise ?? 4.9;
  const count = Math.max(1, Math.round(length / (data.baySpacing ?? 12)));
  const stations = Array.from({ length: count + 1 }, (_, i) => length * (i / count - 0.5));
  oreFloor(batch, terrain, stations, halfSpan);
  oreRunways(batch, P, stations, halfSpan, wall, runway, eave);
  oreRoof(batch, P, stations, halfSpan, eave, rise, data.roofOpenings ?? []);
  oreServicePipes(batch, P, at, length, halfSpan);

  const angle = (crane.angle ?? 0) * Math.PI / 180;
  for (const [i, pile] of piles.entries()) {
    const dx = pile.x - x, dz = pile.z - z;
    const s = dx * Math.sin(angle) - dz * Math.cos(angle);
    const q = data.stockpileLanes?.[pile.id] ?? dx * Math.cos(angle) + dz * Math.sin(angle);
    const width = Math.min(pile.width / 2, halfSpan - 2.3 - Math.abs(q));
    oreStockpile(batch, terrain, pile, s, q, width, i * 2.31, data.stockpileSections?.[pile.id]);
  }
  const rail = halfSpan - 1.14, fill = paint(crane.color ?? '#ab8b4d');
  for (const [i, s] of (crane.cranes ?? [-length / 4, length * 0.19]).entries()) {
    const { q = i % 2 ? 6.5 : -12, grabHeight = i % 2 ? 6.8 : 8.1 } = data.trolleys?.[i] ?? {};
    oreBridge(batch, P, s, runway, rail, fill);
    oreCraneCab(batch, P, s + 1.72, (i % 2 ? 1 : -1) * (rail - 3.4), runway, fill);
    oreGrab(batch, P, s, q, runway, grabHeight, fill);
  }
}

function oreTransferChute(batch, P, s, start, end) {
  const chute = (t, d, h) => P(s + d, lerp(start, end, t), lerp(-1.64, -5.62, t) + h);
  batch.quad(chute(0, -1.44, 0), chute(0, 1.44, 0), chute(1, 1.44, 0), chute(1, -1.44, 0), iron);
  for (const d of [-1.44, 1.44]) {
    batch.quad(chute(0, d, 0), chute(0, d, 0.74), chute(1, d, 0.74), chute(1, d, 0), gasSteel);
    beam(batch, chute(0, d, 0.74), chute(1, d, 0.74), 0.16, 0.19, rust);
  }
  for (const t of [0.18, 0.55, 0.96]) {
    beam(batch, chute(t, -1.55, -0.13), chute(t, 1.55, -0.13), 0.24, 0.38, steel);
  }
}

function oreTrestle(batch, at, trestle, spacing, yard) {
  const a = local(trestle.from, at), b = local(trestle.to, at);
  const dx = b[0] - a[0], dz = b[2] - a[2], length = Math.hypot(dx, dz);
  const top = (trestle.height ?? 4) / 2 + 0.2;
  const P = frame(a[0], a[2], bearing(dx, dz), a[1] + top, (b[1] - a[1]) / length);
  const width = trestle.width ?? 9;
  const yardOffset = yard ? ((yard.z - a[2]) * dx - (yard.x - a[0]) * dz) / length : 0;
  const wallOffset = yard ? Math.abs(yardOffset) - yard.span / 2 : 0;
  for (const q of [-width / 2 + 0.64, width / 2 - 0.64]) {
    block(batch, P, length / 2, q, -0.7, length, 1.34, 0.7, concrete);
    const edge = q + Math.sign(q) * 0.26;
    block(batch, P, length / 2, edge, -1.47, length, 0.22, 0.82, rust);
    block(batch, P, length / 2, edge, -1.49, length, 0.47, 0.13, joint);
    railing(batch, [P(0, q * 1.13, 0.02), P(length, q * 1.13, 0.02)], gasSteel);
  }
  for (const q of [-1.05, 1.05]) block(batch, P, length / 2, q, -0.95, length, 0.47, 0.88, steel);
  const bays = Math.max(1, Math.floor(length / spacing));
  const step = length / bays;
  for (let i = 0; i <= bays; i++) {
    const s = i * step;
    for (const q of [-width / 2 + 0.76, width / 2 - 0.76]) {
      const [x, , z] = P(s, q, 0), g = at(x, z);
      beam(batch, [x, g - 0.34, z], P(s, q, -1.03), 0.77, 0.91, concrete);
      beam(batch, [x, g - 0.25, z], [x, g + 0.6, z], 1.55, 1.7, concrete);
      beam(batch, P(s, q, -4.45), P(s, q * 0.3, -0.97), 0.30, 0.39, steel);
    }
    beam(batch, P(s, -width / 2, -1.22), P(s, width / 2, -1.22), 1.0, 0.85, concrete);
    if (i === bays) continue;
    const mid = s + step / 2, binLength = step - 1.25;
    if (i % 4 === 0) {
      for (const q of [-width / 2 + 0.80, width / 2 - 0.80]) {
        beam(batch, P(s, q, -7.46), P(s + step, q, -1.53), 0.27, 0.31, rust);
        beam(batch, P(s + step, q, -7.46), P(s, q, -1.53), 0.22, 0.27, steel);
      }
    }
    const tint = i % 3 === 0 ? rust : gasSteel;
    const rim = rectangle(P, mid, 0, -0.23, binLength, width - 2.3);
    const base = rectangle(P, mid, 0, -2.83, binLength, width - 2.3);
    connectRims(batch, base, rim, tint);
    const throat = rectangle(P, mid, 0, -5.68, 2.24, 2.37);
    connectRims(batch, throat, base, tint);
    batch.quad(...throat, iron);
    block(batch, P, mid, 0, -6.35, 2.32, 2.49, 0.73, joint);
    for (const q of [-width / 2 + 1.08, width / 2 - 1.08]) {
      for (const dx of [-binLength * 0.39, 0, binLength * 0.39]) {
        block(batch, P, mid + dx, q, -2.83, 0.19, 0.24, 2.58, steel);
      }
    }
    if (wallOffset > width / 2 && wallOffset < 15 && i % 3 === 1) {
      const side = Math.sign(yardOffset);
      oreTransferChute(batch, P, mid, side * (width / 2 - 1.6), side * (wallOffset + 8.7));
    }
  }
  return { points: [[a[0], a[2]], [b[0], b[2]]], height: (s) => P(s, 0, 0.27)[1] };
}

function oreApproachTracks(batch, at, spur, reach) {
  if (!spur || spur.length < 2 || reach <= 0) return;
  for (const [end, neighbor] of [[spur[0], spur[1]], [spur.at(-1), spur.at(-2)]]) {
    const x = end[0] - neighbor[0], z = end[1] - neighbor[1], length = Math.hypot(x, z);
    if (length < 0.001) continue;
    const approach = [end[0] + reach * x / length, end[1] + reach * z / length];
    laidTrack(batch, track([end, approach], at), true);
  }
}

const railTop = 0.30; // streetsMesh: 0.23 m rail bed + 0.07 m rail ribbon

export function track(points, at, height = (_s, x, z) => at(x, z) + railTop) {
  const segments = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [x1, z1] = points[i];
    const l = Math.hypot(x1 - x, z1 - z);
    if (l < 0.001) continue;
    segments.push({ x, z, u: (x1 - x) / l, v: (z1 - z) / l, start: length, end: length + l });
    length += l;
  }
  if (!segments.length) return null;
  return {
    length,
    point(s, q = 0, h = 0) {
      const seg = segments.find(seg => s <= seg.end) ?? segments.at(-1);
      const distance = s - seg.start;
      const x = seg.x + seg.u * distance - seg.v * q;
      const z = seg.z + seg.v * distance + seg.u * q;
      return [x, height(s, x, z) + h, z];
    },
    project([x, z]) {
      let nearest = { distance: Infinity, s: 0 };
      for (const seg of segments) {
        const dx = x - seg.x, dz = z - seg.z;
        const t = THREE.MathUtils.clamp(dx * seg.u + dz * seg.v, 0, seg.end - seg.start);
        const distance = Math.hypot(dx - seg.u * t, dz - seg.v * t);
        if (distance < nearest.distance) nearest = { distance, s: seg.start + t };
      }
      return nearest;
    },
  };
}

export function laidTrack(batch, line, onGround) {
  const count = Math.ceil(line.length / 3.4);
  for (let i = 0; i < count; i++) {
    const a = i / count * line.length, b = (i + 1) / count * line.length;
    if (onGround) beam(batch, line.point(a, 0, -0.15), line.point(b, 0, -0.15), 2.56, 0.10, ballast);
    for (const q of [-0.76, 0.76]) beam(batch, line.point(a, q, -0.047), line.point(b, q, -0.047), 0.12, 0.094, railSteel);
  }
  for (let s = 0.48; s < line.length - 0.25; s += 0.94) {
    beam(batch, line.point(s, -1.14, -0.11), line.point(s, 1.14, -0.11), 0.20, 0.11, steel);
  }
}

// The 7.85 m pitch of the slag cars includes the coupling gap.
const carSpacing = 0.58;
const rollingStock = {
  tem2: { length: 16.9, axles: 3, fill: paint('#466055'), cab: paint('#a99a65') },
  tgm: { length: 12.65, axles: 2, fill: paint('#9d7740'), cab: paint('#aa8c50') },
  tgmBlue: { length: 12.65, axles: 2, works: true, fill: paint('#42799c'), cab: paint('#7797a6') },
  tgmIce: { length: 12.65, axles: 2, works: true, fill: paint('#678692'), cab: paint('#8b9e9e') },
  mould_car: { length: 7.84, axles: 2, fill: paint('#704637') },
  gondola: { length: 12.4, axles: 2, fill: paint('#6c5447') },
  hopper: { length: 11.8, axles: 2, fill: paint('#737b70') },
  tank: { length: 12.0, axles: 2, fill: paint('#a7a69a') },
  timber: { length: 13.4, axles: 2, fill: paint('#635747') },
  dumpcar: { length: 10.95, axles: 2, fill: paint('#805e46') },
  slag: { length: 7.85 - carSpacing, axles: 2, fill: paint('#795342') },
  ladle: { length: 10.1, axles: 2, fill: paint('#62493a') },
};

function wheelsets(batch, P, length, axles) {
  const wheel = 0.46;
  for (const s of [-length * 0.31, length * 0.31]) {
    for (let i = 0; i < axles; i++) {
      const a = s + (i - (axles - 1) / 2) * 1.38;
      beam(batch, P(a, -0.92, wheel), P(a, 0.92, wheel), 0.09, 0.09, iron);
      for (const q of [-0.76, 0.76]) {
        pipe(batch, [P(a, q - 0.10, wheel), P(a, q + 0.11, wheel)], wheel, iron, 10, true);
        pipe(batch, [P(a, q - 0.055, wheel), P(a, q + 0.055, wheel)], 0.29, railSteel, 8);
      }
    }
  }
}

export function underframe(batch, P, length, axles, fill, showWheels) {
  const half = length / 2;
  block(batch, P, 0, 0, 0.92, length, 2.65, 0.47, steel);
  for (const s of [-length * 0.31, length * 0.31]) {
    block(batch, P, s, 0, 0.56, axles * 1.40, 1.86, 0.56, iron);
  }
  if (showWheels) wheelsets(batch, P, length, axles);
  for (const dir of [-1, 1]) {
    block(batch, P, dir * (half - 0.13), 0, 0.91, 0.27, 2.73, 0.52, fill);
    block(batch, P, dir * (half + 0.17), 0, 0.8, 0.68, 0.36, 0.28, iron);
  }
}

function shunter(batch, P, stock) {
  const { length, axles, fill, cab } = stock;
  const half = length / 2, cabS = -length * (axles === 3 ? 0.225 : 0.08);
  const hoodStart = cabS + 1.23, hoodEnd = half - 0.92, hoodMid = (hoodStart + hoodEnd) / 2;
  const tail = cabS - 1.23, shortEnd = -half + 1.02;
  block(batch, P, 0, 0, 1.26, length - 0.21, 3.11, 0.22, steel);
  block(batch, P, 0.12, 0, 0.55, length * 0.30, 1.75, 0.62, iron);
  block(batch, P, hoodMid, 0, 1.48, hoodEnd - hoodStart, 1.83, 1.85, fill);
  block(batch, P, hoodMid, 0, 3.33, hoodEnd - hoodStart + 0.09, 1.61, 0.21, seam);
  block(batch, P, (shortEnd + tail) / 2, 0, 1.48, tail - shortEnd, 1.91, 1.47, fill);
  block(batch, P, cabS, 0, 1.48, 2.5, 2.84, 2.63, cab);
  block(batch, P, cabS, 0, 4.11, 2.84, 3.02, 0.18, iron);
  block(batch, P, cabS, 0, 4.26, 2.54, 2.67, 0.13, seam);
  block(batch, P, hoodStart + 0.68, 0, 3.52, 0.57, 0.48, 0.38, iron);
  if (stock.works) {
    const cream = paint('#d4cfb4'), lamp = paint('#e1b65b');
    block(batch, P, hoodEnd + 0.025, 0, 2.62, 0.06, 1.86, 0.31, cream);
    block(batch, P, half - 0.12, 0, 0.41, 0.26, 2.72, 0.48, paint('#984a39'));
    for (const side of [-1, 1]) {
      block(batch, P, hoodMid, side * 0.926, 2.62, hoodEnd - hoodStart, 0.04, 0.31, cream);
      block(batch, P, hoodEnd + 0.05, side * 0.766, 2.41, 0.08, 0.29, 0.5, lamp);
      beam(batch, P(half - 0.19, side * 1.22, 1.47), P(half - 0.19, side * 1.22, 2.32), 0.055, 0.055, cream);
      beam(batch, P(half - 0.19, side * 1.22, 2.32), P(hoodEnd, side * 0.9, 2.32), 0.055, 0.055, cream);
    }
    for (let i = -4; i <= 4; i++) block(batch, P, hoodEnd + 0.02, i * 0.135, 1.72, 0.054, 0.081, 0.72, seam);
    pipe(batch, [P(hoodEnd, 0, 3.12), P(hoodEnd + 0.12, 0, 3.12)], 0.26, iron, 12, true);
  }
  for (const side of [-1, 1]) {
    const q = side * 1.42;
    for (const s of [cabS - 0.65, cabS + 0.61]) block(batch, P, s, q, 3.17, 0.95, 0.052, 0.63, glass);
    block(batch, P, hoodMid, side * 0.927, 1.98, hoodEnd - hoodStart - 0.15, 0.055, 0.22, cab);
    for (let s = hoodEnd - 1.66; s <= hoodEnd - 0.16; s += 0.151) {
      block(batch, P, s, side * 0.93, 2.43, 0.071, 0.053, 0.62, dark);
    }
    railing(batch, [P(hoodStart + 0.2, side * 1.46, 1.48), P(half - 0.25, side * 1.46, 1.48)], iron);
    railing(batch, [P(-half + 0.26, side * 1.46, 1.48), P(tail - 0.2, side * 1.46, 1.48)], iron);
  }
  for (const dir of [-1, 1]) {
    for (const q of [-0.88, 0, 0.88]) block(batch, P, cabS + dir * 1.254, q, 3.53, 0.052, 0.66, 0.47, glass);
    const s = dir * (half - 0.15);
    for (const q of [-0.88, 0.88]) {
      pipe(batch, [P(s, q, 1.36), P(s + dir * 0.18, q, 1.36)], 0.12, concrete, 10, true);
    }
    const hood = dir > 0 ? hoodEnd : shortEnd, headY = dir > 0 ? 3.1 : 2.75;
    pipe(batch, [P(hood, 0, headY), P(hood + dir * 0.14, 0, headY)], 0.19, concrete, 10, true);
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const q = sign * (0.35 + i * 0.31);
        batch.quad(P(s + dir * 0.15, q, 0.94), P(s + dir * 0.15, q + sign * 0.12, 0.94),
          P(s + dir * 0.15, q + sign * 0.32, 1.22), P(s + dir * 0.15, q + sign * 0.20, 1.22), cab);
      }
    }
  }
}

function freightBody(batch, P, length, type, fill, loaded, fullDetail = true, cargo) {
  const l = length - 0.48, gondola = type === 'gondola', dump = type === 'dumpcar';
  const y0 = gondola ? 1.36 : 1.72, y1 = gondola ? 3.04 : 3.28;
  const w0 = gondola ? 2.64 : 1.52, w1 = 2.89;
  const l0 = gondola ? l : l - (dump ? 1.0 : 2.25);
  const foot = rectangle(P, 0, 0, y0, l0, w0), rim = rectangle(P, 0, 0, y1, l, w1);
  const insideFoot = rectangle(P, 0, 0, y0 + 0.1, l0 - 0.2, w0 - 0.16);
  const insideRim = rectangle(P, 0, 0, y1, l - 0.2, w1 - 0.16);
  connectRims(batch, foot, rim, fill);
  connectRims(batch, rim, insideRim, steel);
  connectRims(batch, insideFoot, insideRim, iron);
  batch.quad(...insideFoot, dark);
  if (loaded) {
    const r = rectangle(P, 0, 0, y1 - 0.46, l - 0.4, w1 - 0.42);
    const ridge = [P(-l * 0.37, -0.22, y1 - 0.14), P(l * 0.36, 0.13, y1 - 0.23)];
    const light = cargo ?? ballast, shade = cargo?.clone().multiplyScalar(0.78) ?? rust;
    batch.quad(r[0], r[1], ridge[1], ridge[0], light);
    batch.quad(r[2], r[3], ridge[0], ridge[1], shade);
    batch.face(r[3], r[0], ridge[0], shade);
    batch.face(r[1], r[2], ridge[1], light);
  }
  for (const side of [-1, 1]) {
    const q = side * w1 / 2;
    beam(batch, P(-l / 2, q, y1 - 0.02), P(l / 2, q, y1 - 0.02), 0.11, 0.15, steel);
    for (let d = -0.38; d <= 0.4; d += fullDetail ? 0.12 : 0.24) {
      beam(batch, P(l0 * d, side * (w0 / 2 + 0.03), y0), P(l * d, q + side * 0.034, y1), 0.135, 0.13, fill);
    }
  }
  if (!gondola) {
    for (const s of [-l0 * 0.21, l0 * 0.21]) block(batch, P, s, 0, 1.11, 2.25, 1.84, 0.65, steel);
  }
  if (!fullDetail) return;
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const t = i / 5, s = d * (lerp(l0, l, t) / 2 + 0.081), y = lerp(y0, y1, t);
      beam(batch, P(s, 0.63, y), P(s, 1.0, y), 0.045, 0.07, steel);
    }
  }
}

function hotMetalCar(batch, P, type, fill) {
  const ladle = type === 'ladle';
  const [x, y, z] = P(0, 0, 1.43);
  const r = ladle ? 1.69 : 1.58, bottom = ladle ? 1.24 : 0.82, h = ladle ? 1.93 : 1.42;
  shell(batch, x, z, y, y + h, bottom, r, fill, 18);
  shell(batch, x, z, y + h - 0.11, y + h + 0.12, r + 0.075, r + 0.075, steel, 18);
  shell(batch, x, z, y + 0.41, y + h + 0.04, bottom - 0.10, r - 0.12, iron, 18);
  disc(batch, x, z, y + 0.41, bottom - 0.10, dark, 18);
  for (const s of [-1, 1]) {
    block(batch, P, s * (bottom + 0.36), 0, 1.32, 0.76, 2.59, 0.48, steel);
    pipe(batch, [P(s * (r - 0.06), 0, 1.43 + 0.63 * h), P(s * (r + 0.46), 0, 1.43 + 0.63 * h)], 0.26, iron, 12, true);
  }
}

function tankCarBody(batch, P, { length, fill }) {
  const end = length * 0.39, radius = 1.28;
  pipe(batch, [P(-end, 0, 2.38), P(end, 0, 2.38)], radius, fill, 12);
  for (const side of [-1, 1]) {
    pipe(batch, [P(side * end, 0, 2.38), P(side * (end + 0.41), 0, 2.38)], radius * 0.91, fill, 12, true);
    block(batch, P, side * end * 0.68, 0, 0.94, 0.78, 2.3, 0.78, steel);
    beam(batch, P(side * end * 0.54, -1.25, 2.39), P(side * end * 0.54, 1.25, 2.39), 0.11, 0.09, steel);
  }
  const [x, y, z] = P(0.8, 0, 3.54);
  shell(batch, x, z, y, y + 0.40, 0.42, 0.38, steel, 10);
  disc(batch, x, z, y + 0.4, 0.38, iron, 10);
  block(batch, P, 0.8, -0.59, 3.59, 1.95, 0.72, 0.16, steel);
  for (const s of [0.28, 0.82]) beam(batch, P(s, -1.36, 1.23), P(s, -1.05, 3.57), 0.055, 0.055, iron);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    beam(batch, P(0.28, lerp(-1.36, -1.05, t), lerp(1.23, 3.57, t)),
      P(0.82, lerp(-1.36, -1.05, t), lerp(1.23, 3.57, t)), 0.05, 0.05, iron);
  }
}

// Several bottom plates are left clear to expose their retaining lugs.
function mouldCar(batch,P,i) {
  const dirt=paint('#41302a'),wall=paint('#675248'),plate=paint('#513c2f'),lip=paint('#896151');
  block(batch,P,0,0,1.214,7.69,2.94,.20,plate);
  for(const s of [-2.54,0,2.54]){
    block(batch,P,s,0,1.421,2.33,2.71,.20,steel);
    block(batch,P,s,0,1.54,1.81,2.27,.071,dirt);
    if(i<2 || i===4 || (i===2 && s>0))continue;
    const point=(j,high,inner=false)=>{
      const half=(high?.85:1.032)-(inner?.17:0);
      return P(s+half*(j===1||j===2?1:-1),half*(j>=2?1:-1),high?3.25:1.54);
    };
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      batch.quad(point(j,0),point(k,0),point(k,1),point(j,1),j%2?wall:plate);
      batch.quad(point(k,0,true),point(j,0,true),point(j,1,true),point(k,1,true),dirt);
      batch.quad(point(j,1),point(k,1),point(k,1,true),point(j,1,true),lip);
    }
    for(const f of [-1,1])
      block(batch,P,s,f*1.01,2.56,.713,.311,.217,steel);
  }
}
function timberCarBody(batch, P, { length, fill }) {
  const deck = length - 0.6;
  block(batch, P, 0, 0, 1.18, deck, 2.82, 0.23, fill);
  for (const s of [-0.37, -0.16, 0.16, 0.37]) {
    for (const q of [-1.33, 1.33]) {
      beam(batch, P(s * deck, q, 1.35), P(s * deck, q, 3.36), 0.12, 0.15, steel);
    }
  }
  const bark = paint('#766044'), cut = paint('#c8a577');
  for (const side of [-1, 1]) {
    const end = side * (deck / 2 - 0.32);
    for (let row = 0; row < 4; row++) {
      const count = 6 - row;
      for (let i = 0; i < count; i++) {
        const q = (i - (count - 1) / 2) * 0.41, y = 1.56 + 0.36 * row;
        const a = P(side * 0.13, q, y), b = P(end - side * ((i + row) % 3) * 0.11, q, y);
        pipe(batch, [a, b], 0.20, bark, 7);
        pipe(batch, [b, P(end + side * (0.018 - ((i + row) % 3) * 0.11), q, y)], 0.20, cut, 7, true);
      }
    }
  }
}



export function trainLength(vehicles) {
  return vehicles.reduce((length, id) => length + rollingStock[id].length, 0) + carSpacing * Math.max(0, vehicles.length - 1);
}

export function train(batch, line, consist, center, layer = 'full') {
  const rolling = consist.vehicles.map(id => rollingStock[id]);
  const span = trainLength(consist.vehicles);
  if (center - span / 2 < 0.35 || center + span / 2 > line.length - 0.35) return;
  const dir = consist.reverse ? -1 : 1;
  const cargo = consist.cargo && paint(consist.cargo);
  let s = center + dir * span / 2;
  for (const [i, stock] of rolling.entries()) {
    const middle = s - dir * stock.length / 2;
    const bogie = stock.length * 0.31;
    const [x, , z] = line.point(middle);
    const a = line.point(middle - dir * bogie), b = line.point(middle + dir * bogie);
    const P = frame(x, z, bearing(b[0] - a[0], b[2] - a[2]), (a[1] + b[1]) / 2, (b[1] - a[1]) / (2 * bogie));
    const type = consist.vehicles[i];
    if (layer === 'wheels') wheelsets(batch, P, stock.length, stock.axles);
    else {
      underframe(batch, P, stock.length, stock.axles, stock.fill, layer === 'full');
      if (stock.cab) shunter(batch, P, stock);
      else if (type === 'slag' || type === 'ladle') hotMetalCar(batch, P, type, stock.fill);
      else if (type === 'tank') tankCarBody(batch, P, stock);
      else if(type==='mould_car') mouldCar(batch,P,i);
      else if (type === 'timber') timberCarBody(batch, P, stock);
      else freightBody(batch, P, stock.length, type, stock.fill, !!cargo || i % 3 !== 0, layer === 'full', cargo);
    }
    s -= dir * (stock.length + carSpacing);
  }
}

function railwayShop(batch, at, data, roads, locations, deck, networkTracks) {
  const lines = new Map();
  const spurs = networkTracks
    ? networkTracks.filter(r => r.id.startsWith('shop-')).map(r => [r.id.slice(5), r.points])
    : Object.entries(data.spurs);
  for (const [id, points] of spurs) {
    if (!locations[id]) continue;
    const route = track(points, at);
    if (!route) continue;
    lines.set(id, route);
    if (!networkTracks) laidTrack(batch, route, true);
  }
  if (deck) {
    const route = track(deck.points, at, deck.height);
    lines.set('trestle', route);
    laidTrack(batch, route, false);
    if (deck.ends?.[1]?.kind === 'trestle') railStop(batch, route, route.length - 1.6);
  }
  const mapped = [];
  if (networkTracks) {
    for (const record of networkTracks.filter(r => !r.deck && r.kind !== 'narrow')) mapped.push(track(record.points, at));
  } else {
    for (const [kind, , , bridge, , flat] of roads ?? []) {
      if (kind !== 'rail' || bridge || !flat) continue;
      const points = [];
      for (let i = 0; i + 1 < flat.length; i += 2) points.push([flat[i], flat[i + 1]]);
      const route = track(points, at);
      if (route) mapped.push(route);
    }
  }
  for (const consist of data.consists) {
    if (consist.on==='blast') continue; // controlled by hotMetal, keep the clear approach
    const routes = consist.on ? [lines.get(consist.on)].filter(Boolean) : mapped;
    let nearest = { distance: 3.0 };
    let chosen;
    for (const route of routes) {
      const candidate = route.project(consist.anchor);
      if (candidate.distance >= nearest.distance) continue;
      nearest = candidate;
      chosen = route;
    }
    if (chosen) train(batch, chosen, consist, nearest.s);
  }
}

export function oreTrestleSpec(plant) {
  const trestle = plant.galleries?.find(g => g.id === shops.ore.trestle);
  const height = shops.ore.trestleBaseHeight;
  if (!trestle || height == null) return trestle;
  return { ...trestle, from: [...trestle.from.slice(0, 2), height], to: [...trestle.to.slice(0, 2), height] };
}

export function plantShops(batch, plant, at, roads, networkTracks = null) {
  const byId = records => new Map((records ?? []).map(record => [record.id, record]));
  const halls = byId(plant.halls), chimneys = byId(plant.chimneys), kilns = byId(plant.kilns);
  const duplex = halls.get(shops.duplex.hall), smelting = shops.smelting.placed && halls.get(shops.smelting.hall);
  const ore = shops.ore;
  const crane = byId(plant.gantries).get(ore.gantry);
  const trestle = oreTrestleSpec(plant);
  const orePiles = crane ? (plant.piles ?? []).filter(pile => ore.piles.includes(pile.id))
    .map(pile => ({ ...pile, ...ore.pileOverrides?.[pile.id] })) : [];
  const duplexStacks = duplex ? new Set([...shops.duplex.cleaningStacks, ...shops.duplex.furnaceStacks]) : new Set();
  const hasDuplexStacks = [...duplexStacks].some(id => chimneys.has(id));
  const duplexFilter = duplex && halls.has(shops.duplex.filterHall);
  if (duplex) duplexShop(batch, at, duplex, chimneys, shops.duplex, duplexFilter);
  if (smelting) smeltingShop(batch, at, smelting, shops.smelting.stacks, chimneys);
  const chemical = chemicalShop(batch, at, shops.chemical, kilns, chimneys, plant.tanks ?? []);
  if (crane) {
    oreYard(batch, at, crane, orePiles, ore);
    if (!networkTracks) oreApproachTracks(batch, at, shops.rail.spurs.ore, ore.trackApproach ?? 34);
  }
  const deck = trestle && oreTrestle(batch, at, trestle, ore.hopperSpacing ?? 14, ore.open ? null : crane);
  if (deck && networkTracks) deck.ends = shops.rail.deckEnds;
  if (deck && ore.unloadingConsist) {
    const { offset, vehicles } = ore.unloadingConsist;
    train(batch, track(deck.points, at, deck.height), { vehicles, reverse: true }, offset);
  }
  const blast = plant.furnaces?.some(furnace => furnace.id === 'bf1' || furnace.id === 'bf2');
  if (duplex || smelting || crane || trestle || chemical || orePiles.length) {
    railwayShop(batch, at, shops.rail, roads, { duplex, blast, ore: crane }, deck, networkTracks);
  }
  if (!crane && !trestle && !orePiles.length && !hasDuplexStacks && !duplexFilter) return plant;
  return {
    ...plant,
    halls: duplexFilter ? plant.halls.filter(hall => hall.id !== shops.duplex.filterHall) : plant.halls,
    chimneys: hasDuplexStacks ? plant.chimneys.filter(c => !duplexStacks.has(c.id) && (smelting || !shops.smelting.stacks.includes(c.id))) : plant.chimneys,
    gantries: crane ? plant.gantries.filter(g => g.id !== crane.id) : plant.gantries,
    galleries: trestle ? plant.galleries.filter(g => g.id !== trestle.id) : plant.galleries,
    piles: orePiles.length ? plant.piles.filter(pile => !ore.piles.includes(pile.id)) : plant.piles,
  };
}
