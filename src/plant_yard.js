import { tankApron } from './plant_workshops.js';
import { Color } from 'three';
import { beam, disc, pipe, railing, shell, walkway } from './plant.js';
import { detailedHall } from './plant_halls.js';
import yard from './plant_yard.json';

const steel = new Color('#515a55');
const dark = new Color('#373e39');
const concrete = new Color('#a39e8d');
const zinc = new Color('#7b847c');
const mix = (a, b, t) => a + (b - a) * t;

export function yardSite(site) {
  return { ...site, racks: (site.racks ?? []).filter(rack => !yard.replaceRacks.includes(rack.id)) };
}

export function yardReplaces(id) {
  return yard.tanks.some(t => t.id === String(id));
}

function raisedTank(batch, detail, at, tank) {
  const { center: [x, z], radius: r, bottom, height } = tank;
  const g = at(x, z), lo = g + bottom, hi = lo + height, near = detail(x, z);
  const paint = new Color('#73aa98'), band = new Color('#547d70');
  const point = (i, radius, y) => [x + radius * Math.cos(i * Math.PI / 4), y, z + radius * Math.sin(i * Math.PI / 4)];
  for (let i = 0; i < 8; i++) {
    const top = point(i, r - 0.85, lo), foot = at(top[0], top[2]);
    beam(batch, point(i, r - 0.85, foot - 0.18), point(i, r - 0.85, foot + 0.4), 0.82, 0.82, concrete);
    beam(batch, point(i, r - 0.85, foot + 0.33), top, 0.38, 0.36, band);
    beam(batch, top, point(i + 1, r - 0.85, lo), 0.36, 0.49, dark);
    beam(near, point(i, r - 0.85, foot + 0.5), point(i + 1, r - 0.85, lo - 0.25), 0.13, 0.13, steel);
  }
  disc(batch, x, z, lo, r, dark, 24);
  tankApron(batch,near,at,tank,lo,hi,paint,band);
  for (const y of [lo, (lo + hi) / 2, hi - 0.22]) shell(batch, x, z, y, y + 0.19, r + 0.09, r + 0.09, band, 24);
  shell(batch, x, z, hi - 0.25, hi, r + 0.42, r + 0.42, band, 24);
  disc(batch, x, z, hi, r + 0.42, zinc, 24);
  railing(batch, Array.from({length:24}, (_, i) => point(i / 3, r + 0.33, hi)), steel, true);
  for (const dx of [-2.7, 2.7]) for (const dz of [-1.35, 1.35]) {
    beam(batch, [x+dx,hi,z+dz], [x+dx,hi+2.6,z+dz], 0.105, 0.12, steel);
    if (dz < 0) beam(batch, [x+dx,hi+2.6,z-1.4], [x+dx,hi+2.6,z+1.4], 0.12, 0.13, steel);
  }
  beam(batch, [x-3.55,hi+2.68,z], [x+3.55,hi+2.68,z], 0.18, 0.23, dark);

}

function coolingTower(batch, detail, at, tower) {
  const { center: [x, z], angle, length, width, bodyBase, sections, fanRows, fanRadius } = tower;
  const a = angle * Math.PI / 180, u = Math.sin(a), v = -Math.cos(a), ground = at(x, z);
  const P = (s, q, y) => [x + u * s - v * q, ground + y, z + v * s + u * q];
  const L = length / 2, W = width / 2, span = length / sections.length;
  const ladderQ = tower.ladderQ;
  const inlet = new Color('#46695f'), rim = new Color('#5a8173'), roof = new Color('#6c7b71');
  const near = detail(x, z);

  for (let i = 0; i <= sections.length; i++) {
    const s = -L + i * span;
    for (const q of [-W + 0.48, W - 0.48]) {
      const top = P(s, q, bodyBase + 0.46), gy = at(top[0], top[2]);
      const foot = gy - ground;
      beam(batch, P(s, q, foot - 0.19), P(s, q, foot + 0.33), 0.86, 0.86, concrete);
      beam(batch, P(s, q, foot + 0.27), top, 0.32, 0.34, steel);
      beam(near, P(s - 0.14, q, foot + 0.30), P(s - 0.14, q, bodyBase + 0.40), 0.39, 0.065, zinc);
    }
    beam(batch, P(s, -W, bodyBase + 0.38), P(s, W, bodyBase + 0.38), 0.31, 0.42, dark);
    beam(batch, P(s, -W + 0.46, 0.9), P(s, W - 0.46, bodyBase + 0.23), 0.16, 0.15, steel);
  }
  for (const [i, section] of sections.entries()) {
    const deck = tower.deck - section.drop, cladding = new Color(section.color);
    const s0 = -L + i * span, s1 = s0 + span, lo = s0 + 0.055, hi = s1 - 0.055;
    for (const q of [-W, W]) {
      const base = q * 0.923, side = Math.sign(q);
      const panel = cladding.clone().multiplyScalar(side > 0 ? 1 : 0.87);
      batch.quad(P(lo, base, bodyBase + 0.1), P(hi, base, bodyBase + 0.1), P(hi, q, deck), P(lo, q, deck), panel);
      beam(batch, P(s0, base, bodyBase + 0.04), P(s1, base, bodyBase + 0.04), 0.40, 0.28, inlet);
      beam(batch, P(s0, q * 0.97, deck - 2.28), P(s1, q * 0.97, deck - 2.28), 0.28, 0.18, rim);
      const legs = q - side * 0.48;
      beam(batch, P(s0, legs, i % 2 ? bodyBase - 0.1 : 0.97), P(s1, legs, i % 2 ? 0.97 : bodyBase - 0.1),
        0.14, 0.16, steel);
      for (let y = bodyBase - 0.16; y > bodyBase - 0.97; y -= 0.26) {
        beam(near, P(lo, legs - side * 0.45, y), P(hi, legs - side * 0.45, y), 0.32, 0.085, inlet);
      }
      for (let s = lo + 0.35; s < hi - 0.2; s += 0.75) {
        beam(near, P(s, base + side * 0.038, bodyBase + 0.18), P(s, q + side * 0.02, deck - 0.08), 0.075, 0.07, rim);
      }
    }
    for (const s of [lo, hi]) {
      batch.quad(P(s, -W * 0.923, bodyBase + 0.1), P(s, W * 0.923, bodyBase + 0.1),
        P(s, W, deck), P(s, -W, deck), cladding);
    }
    batch.quad(P(lo, -W, deck), P(hi, -W, deck), P(hi, W, deck), P(lo, W, deck), roof);
    const edge = [P(lo, -W, deck), P(hi, -W, deck), P(hi, W, deck), P(lo, W, deck)];
    edge.forEach((p, j) => beam(batch, p, edge[(j + 1) % 4], 0.31, 0.24, rim));
    if (i === sections.length - 1) {
      railing(batch, [P(hi, ladderQ + 0.43, deck), edge[2], edge[3], edge[0], edge[1],
        P(hi, ladderQ - 0.43, deck)], steel);
    } else {
      railing(batch, edge, steel, true);
    }
    for (let j = 0; j < fanRows; j++) {
      const [fx, , fz] = P((s0 + s1) / 2, width * ((j + 0.5) / fanRows - 0.5), deck);
      const y = ground + deck, radius = fanRadius;
      if (section.grille) {
        const mid = (s0 + s1) / 2;
        const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([ds,dq]) => P(mid+ds*radius,dq*radius,deck+0.12));
        batch.quad(...corners, dark);
        for (let n = -4; n <= 4; n++) {
          const q = n * radius / 4, b = n % 4 ? near : batch, w = n % 4 ? 0.042 : 0.22;
          beam(b, P(mid+q,-radius,deck+0.21), P(mid+q,radius,deck+0.21), w, w, zinc);
          beam(b, P(mid-radius,q,deck+0.21), P(mid+radius,q,deck+0.21), w, w, zinc);
        }
        continue;
      }
      shell(batch, fx, fz, y - 0.01, y + 0.67, radius + 0.16, radius, rim, 16);
      shell(batch, fx, fz, y + 0.56, y + 0.72, radius + 0.045, radius + 0.045, zinc, 16);
      disc(batch, fx, fz, y + 0.18, radius, dark, 16);
      shell(near, fx, fz, y + 0.20, y + 0.61, 0.37, 0.30, steel, 10);
      disc(near, fx, fz, y + 0.61, 0.30, zinc, 10);
      for (let k = 0; k < 6; k++) {
        const t = k * Math.PI / 3;
        const B = (r, p, h) => [fx + Math.cos(t + p) * r, y + h, fz + Math.sin(t + p) * r];
        near.quad(B(0.32, -0.29, 0.48), B(radius * 0.91, -0.20, 0.43),
          B(radius * 0.88, 0.20, 0.51), B(0.34, 0.30, 0.54), zinc);
      }
    }
  }

  for (const s of [-L, L]) {
    // Dark air inlets sit below the casing, between the footings.
    for (const y of [bodyBase - 0.22, bodyBase - 0.56, bodyBase - 0.88]) {
      beam(near, P(s, -W + 0.52, y), P(s, W - 0.52, y), 0.32, 0.16, inlet);
    }
  }

  const deck = tower.deck - sections.at(-1).drop;
  const s = L + 0.28, q = ladderQ, base = P(s, q, 0);
  const bottom = at(base[0], base[2]) - ground + 0.18;
  for (const side of [-0.29, 0.29]) {
    beam(near, P(s, q + side, bottom), P(s, q + side, deck + 1.03), 0.075, 0.075, zinc);
  }
  for (let y = bottom + 0.26; y < deck; y += 0.31) {
    beam(near, P(s, q - 0.29, y), P(s, q + 0.29, y), 0.056, 0.059, zinc);
  }
  for (let y = bottom + 2.5; y < deck + 0.3; y += 0.83) {
    beam(near, P(s, q - 0.33, y), P(s + 0.56, q - 0.32, y), 0.056, 0.040, steel);
    beam(near, P(s + 0.56, q - 0.32, y), P(s + 0.56, q + 0.32, y), 0.056, 0.040, steel);
    beam(near, P(s + 0.56, q + 0.32, y), P(s, q + 0.33, y), 0.056, 0.040, steel);
  }
}

function pipeRack(batch, at, rack) {
  const { points, width, pipes, supports } = rack, fill = new Color(rack.steel), pipeColor = new Color(rack.color);
  const normals = points.slice(1).map(([x, z], i) => {
    const dx = x - points[i][0], dz = z - points[i][1], length = Math.hypot(dx, dz);
    return [dz / length, -dx / length];
  });
  for (const [q, rise, radius] of pipes) {
    const line = points.map(([x, z, h], i) => {
      const a = normals[Math.max(0, i - 1)], b = normals[Math.min(i, normals.length - 1)];
      const scale = q / (1 + a[0] * b[0] + a[1] * b[1]);
      return [x + (a[0] + b[0]) * scale, at(x, z) + h + rise, z + (a[1] + b[1]) * scale];
    });
    for (let i = 1; i < line.length; i++) pipe(batch, [line[i - 1], line[i]], radius, pipeColor, 8, true);
    for (const [side, end] of (rack.ends ?? []).entries()) {
      if (!end) continue;
      const a = side ? line.at(-1) : line[0], b = side ? line.at(-2) : line[1];
      const length = Math.hypot(...b.map((v, i) => v - a[i]));
      if (length < 0.01) continue;
      const q = a.map((v, i) => mix(v, b[i], Math.min(.5, .22 / length)));
      pipe(batch, [a, q], radius + .075, fill, 8);
    }
  }
  for (const [i, t] of supports) {
    const a = points[i], b = points[i + 1], [nx, nz] = normals[i];
    const x = mix(a[0], b[0], t), z = mix(a[1], b[1], t);
    const y = mix(at(a[0], a[1]) + a[2], at(b[0], b[1]) + b[2], t);
    const end = q => [x + nx * q, y, z + nz * q];
    const feet = width * 0.39;
    beam(batch, end(-width / 2 - 0.1), end(width / 2 + 0.1), 0.23, 0.26, fill);
    for (const [q, rise, radius] of pipes) {
      const foot = end(q);
      beam(batch, foot, [foot[0], y + rise - radius + 0.04, foot[2]], 0.14, 0.20, fill);
    }
    for (const q of width > 2 ? [-feet, feet] : [0]) {
      const top = end(q), g = at(top[0], top[2]);
      beam(batch, [top[0], g - 0.14, top[2]], [top[0], g + 0.32, top[2]], 0.63, 0.63, concrete);
      beam(batch, [top[0], g + 0.28, top[2]], top, 0.23, 0.23, fill);
      if (width > 2) beam(batch, [top[0], y - 1.05, top[2]], end(q * 0.40), 0.11, 0.12, fill);
    }
  }
}

function accessStair(batch, near, at, { x, z, run, width, height, flights }) {
  const g = at(x, z), half = run / 2, yStep = height / flights, landing = 0.90;
  const P = (s, q, y) => [x + q, g + y, z + s];
  for (const s of [-half - landing * 0.65, half + landing * 0.65]) {
    for (const q of [-width / 2, width / 2]) {
      const top = P(s, q, height), y = at(top[0], top[2]);
      beam(batch, [top[0], y - 0.15, top[2]], top, 0.16, 0.16, dark);
    }
  }
  for (let i = 0; i < flights; i++) {
    const dir = i % 2 ? -1 : 1, y0 = i * yStep, y1 = y0 + yStep, s0 = -dir * half, s1 = dir * half;
    const A = q => P(s0, q, y0), B = q => P(s1, q, y1);
    for (const q of [-width / 2, width / 2]) {
      beam(batch, A(q), B(q), 0.12, 0.16, dark);
      railing(near, [A(q), B(q)], steel);
    }
    const steps = Math.ceil(yStep / 0.195);
    for (let k = 1; k <= steps; k++) {
      const s = mix(s0, s1, k / steps), y = mix(y0, y1, k / steps) - 0.02;
      beam(near, P(s, -width / 2, y), P(s, width / 2, y), run / steps, 0.075, zinc);
    }
    beam(batch, P(s1, -width / 2, y1 - 0.09), P(s1, width / 2, y1 - 0.09), landing * 1.7, 0.18, dark);
    railing(near, [P(s1 + dir * landing * 0.78, -width / 2, y1), P(s1 + dir * landing * 0.78, width / 2, y1)], steel);
  }
  walkway(near, P(-half, -width / 2, height), P(-half, -1.30, height), 0.84, dark);
}

function mast(batch, at, spec) {
  const [x, z] = spec.at, y = at(x, z), top = spec.height, fill = new Color(spec.color);
  const corner = (i, h, size) => [x + (i < 2 ? -1 : 1) * size / 2, y + h, z + (i % 3 === 0 ? -1 : 1) * size / 2];
  beam(batch, [x, y - 0.16, z], [x, y + 0.42, z], spec.width + 0.5, spec.width + 0.5, concrete);
  const n = Math.ceil(top / 3.25);
  for (let i = 0; i < n; i++) {
    const a = top * i / n, b = top * (i + 1) / n;
    const A = j => corner(j, a, spec.width * (1 - 0.71 * a / top));
    const B = j => corner(j, b, spec.width * (1 - 0.71 * b / top));
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      beam(batch, A(j), B(j), 0.087, 0.087, fill);
      beam(batch, A(j), A(k), 0.047, 0.047, fill);
      beam(batch, i % 2 ? A(j) : B(j), i % 2 ? B(k) : A(k), 0.045, 0.045, fill);
    }
  }
  if (!spec.floodlight) {
    beam(batch, [x, y + top - 0.10, z], [x, y + top + 1.15, z], 0.065, 0.065, fill);
    return;
  }
  const yy = y + top, glass = new Color('#b8b7a3');
  beam(batch, [x - 1.17, yy, z], [x + 1.17, yy, z], 1.22, 0.18, dark);
  railing(batch, [[x - 1.13, yy, z - 0.59], [x + 1.13, yy, z - 0.59],
    [x + 1.13, yy, z + 0.59], [x - 1.13, yy, z + 0.59]], steel, true);
  for (const [dx, dz] of [[-1.06, -0.69], [1.06, -0.69], [-1.06, 0.69], [1.06, 0.69]]) {
    beam(batch, [x + dx, yy + 0.29, z + dz], [x + dx, yy + 0.86, z + dz], 0.11, 0.11, dark);
    beam(batch, [x + dx - 0.28, yy + 0.97, z + dz], [x + dx + 0.28, yy + 0.97, z + dz], 0.38, 0.39, fill);
    beam(batch, [x + dx - 0.24, yy + 0.94, z + dz * 1.28], [x + dx + 0.24, yy + 0.94, z + dz * 1.28],
      0.055, 0.26, glass);
  }
}

// 59:11:0010245:206. The steel porch faces the road. Plan from the register,
// cladding, three windows and porch grille from the July 2013 / 2018 views.
function crossingBox(batch, detailAt, at, collision) {
  const x = -1297.925, z = -1311.475, u = .8567, v = .5158, y = at(x, z);
  const P = (a, b, h) => [x + u*a - v*b, y + h, z + v*a + u*b];
  const base = [[-1.89,-1.60],[1.89,-1.60],[1.89,1.60],[-1.89,1.60]];
  collision?.insert([base.map(([a,b]) => { const [px,,pz] = P(a,b,0); return [px,pz]; })]);
  const near = detailAt(x,z);
  const light = new Color('#b3b7b0'), trim = new Color('#828884'), plinth = new Color('#6f7269');
  const green = new Color('#407258'), mint = new Color('#669073'), glass = new Color('#38494a');
  const roof = new Color('#626964'), chalk = new Color('#ddd8c5'), rust = new Color('#974435');
  const post = (a,b,h,t,w,c) => beam(batch,P(a,b,h),P(a,b,t),w,w,c);
  const strip = (a,b,c,d,h,t,color) => batch.quad(P(a,b,h),P(c,d,h),P(c,d,t),P(a,b,t),color);
  const top = b => 3.33 - .085*b;
  for (const [i,[a,b]] of base.entries()) {
    const [c,d] = base[(i+1)%4];
    strip(a,b,c,d,-.68,.27,plinth);
    batch.quad(P(a,b,.27),P(c,d,.27),P(c,d,top(d)),P(a,b,top(b)),light);
    for (let j=1;j<20;j++) {
      const s=a+(c-a)*j/20,t=b+(d-b)*j/20;
      beam(near,P(s,t,.29),P(s,t,top(t)),.021,.021,trim);
    }
  }
  const windowAt = (a,b,da,db,w) => {
    const A = (s,h) => P(a+da*s,b+db*s,h);
    batch.quad(A(-w,1.04),A(w,1.04),A(w,2.18),A(-w,2.18),glass);
    for(const s of [-w,0,w]) beam(batch,A(s,1.02),A(s,2.21),.06,.068,chalk);
    for(const h of [1.04,1.89,2.18]) beam(batch,A(-w-.04,h),A(w+.04,h),.077,.053,chalk);
    beam(batch,A(-w-.1,1),A(w+.1,1),.18,.07,trim);
  };
  for(const a of [-1.93,1.93]) windowAt(a,0,0,1,.74);
  windowAt(-.9,1.64,1,0,.49);
  strip(.21,1.65,1.22,1.65,.18,2.34,green);
  strip(.48,1.67,.97,1.67,1.69,1.91,rust);
  beam(batch,P(.09,1.6,2.43),P(1.34,1.6,2.43),.62,.09,trim);
  for(const h of [0,.12]) batch.quad(P(-2,-1.74,top(-1.74)+h),P(2,-1.74,top(-1.74)+h),
    P(2,3.18,top(3.18)+h),P(-2,3.18,top(3.18)+h),roof);
  for(const a of [-2,2]) beam(batch,P(a,-1.74,top(-1.74)+.06),P(a,3.18,top(3.18)+.06),.12,.14,trim);
  for(const b of [-1.74,3.18]) beam(batch,P(-2,b,top(b)+.06),P(2,b,top(b)+.06),.13,.15,green);
  beam(batch,P(-1.86,2.31,.05),P(1.86,2.31,.05),1.42,.34,plinth);
  for(const a of [-1.86,-.62,.62,1.86]) post(a,3,.2,top(3),.075,green);
  strip(-1.86,3,1.86,3,.2,1.09,green);
  strip(1.86,1.6,1.86,3,.2,1.09,green);
  for(const h of [1.09,2.55,3.04]) beam(batch,P(-1.9,3,h),P(1.9,3,h),.065,.067,mint);
  for(let i=-2;i<=2;i++) for(const h of [1.44,2.17,2.87]) {
    const R = (j,r) => P(i*.74+Math.cos(j*Math.PI/6)*r,3.012,h+Math.sin(j*Math.PI/6)*r);
    for(let j=0;j<12;j++) {
      beam(near,R(j,.16),R(j+1,.16),.019,.019,mint);
      if(j%3===0) beam(near,R(j,.16),R(j,.37),.018,.018,mint);
    }
  }
  for(let j=1;j<8;j++) beam(near,P(1.86,1.6+j*.18,1.09),P(1.86,1.6+j*.18,3.04),.024,.024,mint);
}

// Two separate roofs beside the depot spur. Street View, September 2014.
// Dimensions from oblique views and air photos. Equipment inside is unknown.
function depotSpur(batch, detailAt, at, collision) {
  const { house, tower } = yard.depotSpur;
  collision?.insert([house, tower.ring]);
  const [[x,z], [a,b], , [c,d]] = house, y = at(x,z);
  const P = (s,t,h) => [x+(a-x)*s+(c-x)*t, y+h, z+(b-z)*s+(d-z)*t];
  const chalk = new Color('#d5d1c2'), clad = new Color('#788187'), cap = new Color('#535959');
  const edges = [[0,0],[1,0],[1,1],[0,1]];
  const roof = (s,t) => P(s,t,7.85-1.48*t);
  const near = detailAt(x,z);
  for (const [i,[s,t]] of edges.entries()) {
    const [u,v] = edges[(i+1)%4];
    batch.quad(P(s,t,-.4),P(u,v,-.4),P(u,v,3.6),P(s,t,3.6),chalk);
    batch.quad(P(s,t,3.6),P(u,v,3.6),roof(u,v),roof(s,t),clad);
    beam(batch,roof(s,t),roof(u,v),.14,.17,cap);
    for (let j=0;j<18;j++) {
      const m=mix(s,u,j/18), n=mix(t,v,j/18);
      beam(near,P(m,n,3.6),roof(m,n),.048,.044,zinc);
    }
  }
  batch.quad(roof(-.02,-.03),roof(-.02,1.03),roof(1.02,1.03),roof(1.02,-.03),cap);
  batch.quad(P(1.003,.56,3.62),P(1.003,.72,3.62),P(1.003,.72,5.76),P(1.003,.56,5.76),dark);
  const foot=P(1.52,.64,0), low=at(foot[0],foot[2])-y;
  for (const t of [.55,.73]) {
    beam(batch,P(1,t,3.55),P(1.11,t,3.55),.14,.19,dark);
    beam(batch,P(1.11,t,3.55),P(1.52,t,low),.14,.19,dark);
    beam(near,P(1.11,t,4.55),P(1.52,t,low+1),.056,.056,dark);
    for(let i=0;i<=4;i++) {
      const s=1.11+.41*i/4, h=mix(3.55,low,i/4);
      beam(near,P(s,t,h),P(s,t,h+1),.06,.06,dark);
    }
  }
  beam(batch,P(1,.64,3.55),P(1.11,.64,3.55),1.28,.14,steel);
  for(let i=0;i<20;i++) {
    const s=1.11+.41*i/20,h=mix(3.55,low,i/20);
    beam(near,P(s,.55,h),P(s,.73,h),.25,.07,dark);
  }
  const {x:X,z:Z,r} = tower, g=at(X,Z), e=g+4.85;
  shell(batch,X,Z,g-.38,e,r,r,chalk,24);
  shell(batch,X,Z,e-.14,e+.05,r+.16,r+.16,cap,24);
  shell(batch,X,Z,e,e+1.73,r+.18,.42,cap,24);
  shell(batch,X,Z,e+1.68,e+2.95,.47,.47,dark,12);
  disc(batch,X,Z,e+2.95,.52,dark,12);
}

export function plantYard(batch, roofs, plant, at, detailAt, hallParts, collision) {
  crossingBox(batch, detailAt, at, collision);
  depotSpur(batch, detailAt, at, collision);
  coolingTower(batch, detailAt, at, yard.cooling);
  coolingTower(batch, detailAt, at, yard.northCooling);
  for (const tank of yard.tanks) raisedTank(batch, detailAt, at, tank);
  for (const rack of yard.racks) pipeRack(batch, at, rack);
  for (const spec of yard.masts) mast(batch, at, spec);
  const hut = yard.serviceHut, stair = yard.stair;
  detailedHall(batch, roofs, hut, at(hut.x, hut.z) - 0.12, at, hallParts);
  accessStair(batch, detailAt(stair.x, stair.z), at, stair);
  return { ...plant, halls: (plant.halls ?? []).filter(hall => !yard.replaceHalls.includes(hall.id)) };
}
