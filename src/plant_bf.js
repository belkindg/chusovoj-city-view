import { castYards } from './plant_melt_plan.js';
import { Color, Vector3 } from 'three';
import { beam, disc, dome, pipe, platform, railing, shell, truss, walkway } from './plant.js';
import { laidTrack, track, train } from './plant_shops.js';
import form from './plant_bf.json';
import site from './plant_site.json';
import { addParkedVehicle } from './vehicles.js';
import { railStop } from './plant_site.js';

const TAU = 2 * Math.PI;
const steel = new Color('#544b43');
const brace = new Color('#795542');
const grate = new Color('#515456');
const rail = new Color('#8b8c80');
const concrete = new Color('#8b8478');
const iron = new Color('#493c36');
const lining = new Color('#9a948a');
const band = new Color('#68635d');
const cold = new Color('#7f8b8d');
const flue = new Color('#776056');
const blue = new Color('#466582');
const roof = new Color('#535b61');
const dark = new Color('#383632');
const green = new Color('#657a70');
const usedSteel = new Color('#84745f');
const treadEdge = new Color('#c79a53');
const stairsPaint = new Color('#94684e');
const conveyorSheet = new Color('#687278');
const soot = new Color('#353634');
const rust = new Color('#895339');
const galv = new Color('#9daba7');
const yellow = new Color('#a58b4f');
const gasGrey = new Color('#90928b');
const redOxide = new Color('#8b5746');
const scaledSteel = new Color('#685b50');

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lift = ([x, y, z], dy) => [x, y + dy, z];
const span = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const radial = (x, z, y, r, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
const pipePoint = ([x, z, h], at) => [x, at(x, z) + h, z];

function frame(x, z, ux, uz) {
  return (s, q, y) => [x + ux * s - uz * q, y, z + uz * s + ux * q];
}

function direction(a, b) {
  const d = span(a, b);
  return d > 1e-6 ? [(b[0] - a[0]) / d, (b[2] - a[2]) / d] : [0, -1];
}

function slab(batch, p, s0, s1, q0, q1, y, fill, h = 0.24, tag) {
  if(fill===grate&&h<.5)batch.routes?.rect(p,s0,s1,q0,q1,y,tag);
  beam(batch, p(s0, (q0 + q1) / 2, y - h / 2), p(s1, (q0 + q1) / 2, y - h / 2), q1 - q0, h, fill);
}

function groundAt(at, p) {
  return [p[0], at(p[0], p[2]), p[2]];
}

function cover(batch, p, s0, s1, q0, q1, height, fill) {
  batch.quad(p(s0, q0, height(q0)), p(s1, q0, height(q0)),
    p(s1, q1, height(q1)), p(s0, q1, height(q1)), fill);
}

function paintedSurface(batch, points, colors) {
  const start = batch.colors.length;
  const quad = points.length === 4;
  if (quad) batch.quad(...points, colors[0]);
  else batch.face(...points, colors[0]);
  // Triangles emits vertices in this order. Keep the same positions, UVs and normals.
  const order = quad ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
  for (let i = 1; i < order.length; i++) {
    const c = colors[order[i]], offset = start + 3 * i;
    batch.colors[offset] = c.r;
    batch.colors[offset + 1] = c.g;
    batch.colors[offset + 2] = c.b;
  }
}

// Coherent patches and streaks follow the courses of plate around a vessel.
export function weatheredShell(batch, x, z, profile, fill, phase, sides = 32, smoky = false, patina = rust) {
  const bottom = profile[0][0], height = profile.at(-1)[0] - bottom;
  const paint = (u, y) => {
    const h = (y - bottom) / height;
    const patch = clamp(0.29 + 0.21 * Math.sin(3 * u + 7 * h + phase)
      + 0.16 * Math.cos(7 * u - 4 * h + phase) + 0.16 * Math.sin(12 * u + phase), 0, 0.79);
    const tone = fill.clone().lerp(patina, patch);
    tone.lerp(soot, 0.10 + 0.16 * Math.cos(u * 2 - h * 9) ** 2 + (smoky ? h ** 4 * 0.39 : 0));
    const streak = Math.max(0, Math.sin(8 * u + 1.9 * h - phase)) ** 6;
    const exposed = Math.max(0, Math.sin(u * 2 + h * 12 - phase)) ** 5;
    if (patina === band) {
      const rustRun = Math.max(0,Math.sin(11*u+phase+0.29*h))**8;
      const wear = 0.03+0.18*rustRun*(0.42+Math.sin(7*h+phase)**2);
      tone.lerp(rust,wear).lerp(galv,0.07*Math.cos(4*u+h*25+phase)**6);
    }
    return tone.lerp(galv, (0.055 + 0.15 * exposed) * streak + 0.052 * exposed);
  };
  const angles = Array.from({ length: sides + 1 }, (_, i) => i * TAU / sides);
  for (let k = 1; k < profile.length; k++) {
    const [y0, r0] = profile[k - 1], [y1, r1] = profile[k];
    const count = Math.max(1, Math.ceil((y1 - y0) / 1.8));
    for (let j = 0; j < count; j++) {
      const t0 = j / count, t1 = (j + 1) / count;
      const lo = y0 + (y1 - y0) * t0, hi = y0 + (y1 - y0) * t1;
      const ra = r0 + (r1 - r0) * t0, rb = r0 + (r1 - r0) * t1;
      const low = angles.map(a => paint(a, lo)), high = angles.map(a => paint(a, hi));
      for (let i = 0; i < sides; i++) {
        const a = angles[i], b = angles[i + 1];
        const start = radial(x, z, lo, ra, a), next = radial(x, z, lo, ra, b);
        if (rb <= 0.001) paintedSurface(batch, [start, next, [x, hi, z]], [low[i], low[i + 1], high[0]]);
        else paintedSurface(batch, [start, next, radial(x, z, hi, rb, b), radial(x, z, hi, rb, a)],
          [low[i], low[i + 1], high[i + 1], high[i]]);
      }
    }
  }
}

// The profile sides face opposite ways on opposite sides of the building.
function sheetPanels(batch, point, start, end, bottom, top, paint, phase = 0) {
  const n = Math.max(1, Math.ceil((end - start) / 0.53));
  const panel = (u, v, du, dv, fill) => batch.quad(point(u, bottom(u), du), point(v, bottom(v), dv),
    point(v, top(v), dv), point(u, top(u), du), fill);
  for (let i = 0; i < n; i++) {
    const a = start + (end - start) * i / n, b = start + (end - start) * (i + 1) / n;
    const rib = a + (b - a) * 0.21;
    const color = paint.clone().multiplyScalar(1 + Math.sin(i * 0.62 + phase) * 0.10 + Math.sin(i * 2.9) * 0.04);
    panel(a, rib, 0, 0.065, color.clone().multiplyScalar(0.73));
    panel(rib, b, 0.065, 0, color);
  }
}

export function verticalLadder(batch, detail, p, s, q, lo, hi, width = 0.63) {
  if (hi <= lo) return;
  for (const side of [-1, 1]) {
    beam(batch, p(s + side * width / 2, q, lo), p(s + side * width / 2, q, hi + 0.81), 0.07, 0.08, rail);
  }
  for (let y = lo + 0.30; y < hi + 0.2; y += 0.34) {
    beam(detail, p(s - width / 2, q, y), p(s + width / 2, q, y), 0.045, 0.045, rail);
  }
  for (let y = lo + 1.0; y < hi; y += 2.2) {
    for (const side of [-1, 1]) {
      beam(batch, p(s + side * width / 2, q, y), p(s + side * width / 2, q - 0.2, y), 0.10, 0.07, band);
    }
  }
}

function grating(batch, p, s0, s1, q0, q1, y) {
  if (s1 <= s0 || q1 <= q0) return;
  batch.routes?.rect(p,s0,s1,q0,q1,y);
  for (const q of [q0, q1]) beam(batch, p(s0, q, y - 0.08), p(s1, q, y - 0.08), 0.12, 0.16, band);
  const n = Math.ceil((s1 - s0) / 0.24);
  for (let i = 0; i < n; i++) {
    const s = s0 + (s1 - s0) * i / n, a = s + Math.min(0.13, (s1 - s0) / n * 0.6);
    batch.quad(p(s, q0, y), p(a, q0, y), p(a, q1, y), p(s, q1, y), grate);
  }
  for (let q = q0 + 0.19; q < q1; q += 0.31) {
    batch.quad(p(s0, q, y - 0.025), p(s1, q, y - 0.025), p(s1, q + 0.055, y - 0.025),
      p(s0, q + 0.055, y - 0.025), steel);
  }
}

function duct(batch, points, r, fill, sides = 14, patina = rust) {
  const route = points.map(p => new Vector3(...p))
    .filter((p, i, all) => !i || p.distanceToSquared(all[i - 1]) > 1e-6);
  if (route.length < 2) return;
  const controls = [route[0]];
  for (let i = 1; i < route.length - 1; i++) {
    const corner = route[i];
    const entry = corner.clone().sub(route[i - 1]), exit = route[i + 1].clone().sub(corner);
    const entryLength = entry.length(), exitLength = exit.length();
    entry.divideScalar(entryLength);
    exit.divideScalar(exitLength);
    const dot = clamp(entry.dot(exit), -1, 1);
    const turn = Math.acos(dot);
    if (turn < 0.055 || turn > Math.PI - 0.04) {
      controls.push(corner);
      continue;
    }
    const half = Math.tan(turn / 2);
    const cut = Math.min(r * 2.8 * half, entryLength * 0.42, exitLength * 0.42);
    const radius = cut / half;
    const inward = exit.clone().addScaledVector(entry, -dot).normalize();
    const start = corner.clone().addScaledVector(entry, -cut);
    const steps = r < 0.16 ? 2 : 3;
    for (let j = 0; j <= steps; j++) {
      const t = j * turn / steps;
      controls.push(start.clone().addScaledVector(entry, radius * Math.sin(t))
        .addScaledVector(inward, radius * (1 - Math.cos(t))));
    }
  }
  controls.push(route.at(-1));
  const samples = [controls[0].toArray()];
  for (let i = 1; i < controls.length; i++) {
    // Keep enough rings on long spools for the small elbows and the colour variation.
    const a = controls[i - 1], b = controls[i];
    const n = r < 0.19 ? 1 : Math.max(1, Math.ceil(a.distanceTo(b) / 6.5));
    for (let j = 1; j <= n; j++) samples.push(a.clone().lerp(b, j / n).toArray());
  }
  const start = batch.colors.length;
  pipe(batch, samples, r, fill, sides);
  if (r < 0.19) return;
  const tone = new Color();
  for (let i = start; i < batch.colors.length; i += 3) {
    const x = batch.position[i], y = batch.position[i + 1], z = batch.position[i + 2];
    const patch = Math.sin(x * 0.41 + z * 0.28 + y * 0.57)
      * Math.cos(z * 0.76 - x * 0.19 - y * 0.38);
    const stain = Math.max(0, Math.sin(x * 2.15 + z * 1.17 + Math.sin(y * 0.46))) ** 5;
    tone.copy(fill).lerp(patina, 0.16 + 0.16 * patch).lerp(soot, 0.39 * stain)
      .multiplyScalar(0.94 + 0.15 * patch);
    batch.colors[i] = tone.r;
    batch.colors[i + 1] = tone.g;
    batch.colors[i + 2] = tone.b;
  }
}

// Centreline with circular bends. Transport the section along the tangent so
// the seams of the large sheet-metal ducts stay straight across each elbow.
export function formedDuct(batch, path, r, fill, sides=16, bend=2.35, oxide=scaledSteel) {
  const nodes = path.map(v=>new Vector3(...v));
  const pts=[nodes[0]];
  for(let i=1;i<nodes.length-1;i++){
    const c=nodes[i], u=c.clone().sub(nodes[i-1]), v=nodes[i+1].clone().sub(c);
    const length=Math.min(u.length(),v.length());
    u.normalize();v.normalize();
    const dot=clamp(u.dot(v),-1,1), angle=Math.acos(dot);
    if(angle<.034 || angle>3.11){pts.push(c);continue;}
    const cut=Math.min(length*.485,bend*r*Math.tan(angle/2));
    const radius=cut/Math.tan(angle/2);
    const side=v.addScaledVector(u,-dot).normalize(), start=c.clone().addScaledVector(u,-cut);
    const count=Math.max(2,Math.ceil(angle*(r>.8?4.6:2.9)));
    for(let j=0;j<=count;j++){
      const t=angle*j/count;
      pts.push(start.clone().addScaledVector(u,radius*Math.sin(t)).addScaledVector(side,radius*(1-Math.cos(t))));
    }
  }
  pts.push(nodes.at(-1));
  const axis=pts[1].clone().sub(pts[0]).normalize();
  let nx=(Math.abs(axis.y)>.89?new Vector3(1,0,0):new Vector3(0,1,0)).cross(axis).normalize();
  let prev;
  for(let k=0;k<pts.length;k++){
    const p=pts[k], d=new Vector3();
    if(k)d.add(p.clone().sub(pts[k-1]).normalize());
    if(k+1<pts.length)d.add(pts[k+1].clone().sub(p).normalize());
    d.normalize();
    const ny=d.clone().cross(nx).normalize();
    nx=ny.clone().cross(d).normalize();
    const ring=[];
    for(let j=0;j<sides;j++){
      const t=TAU*j/sides;
      const v=nx.clone().multiplyScalar(Math.cos(t)).addScaledVector(ny,Math.sin(t));
      const pos=p.clone().addScaledVector(v,r);
      const stain=.05+.11*(1+Math.sin(t*5+.65*pos.y+.13*pos.x));
      const tone=fill.clone().lerp(oxide,stain).multiplyScalar(.91+.17*v.y-.055*v.x+.06*Math.cos(t*3+pos.z*.42));
      ring.push([pos.toArray(),tone]);
    }
    if(prev)for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      const quad=[prev[i],prev[j],ring[j],ring[i]];
      paintedSurface(batch,quad.map(a=>a[0]),quad.map(a=>a[1]));
    }
    prev=ring;
  }
}

function collar(batch, a, b, r, fill = band, sides = 14) {
  pipe(batch, [a, b], r, fill, sides, true);
}

function flangeRun(batch, a, b, r, spacing = 8) {
  const length = Math.hypot(...b.map((v, i) => v - a[i]));
  const count = Math.floor(length / spacing);
  const half = Math.min(0.095, r * 0.15) / length;
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    collar(batch, mix(a, b, t - half), mix(a, b, t + half), r * 1.12, scaledSteel, 16);
  }
}

function compensator(batch, a, b, t, r) {
  const e = 1 / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const p = m => mix(a, b, t + m * e);
  collar(batch, p(-0.65), p(0.65), r + 0.08, iron);
  for (const m of [-0.62, -0.38, -0.13, 0.13, 0.38, 0.62]) {
    collar(batch, p(m - 0.06), p(m + 0.06), r + (Math.abs(m) > 0.6 ? 0.25 : 0.17));
  }
  const [ux, uz] = direction(a, b);
  const off = (m, q) => [p(m)[0] - uz * q, p(m)[1] + 0.33, p(m)[2] + ux * q];
  for (const q of [-r - 0.2, r + 0.2]) beam(batch, off(-0.79, q), off(0.79, q), 0.08, 0.08, usedSteel);
}

function portal(batch, top, axis, width, at, depth = 0.32) {
  const p = frame(top[0], top[2], ...axis);
  const y = top[1];
  beam(batch, p(0, -width / 2 - 0.28, y), p(0, width / 2 + 0.28, y), 0.45, 0.38, steel);
  for (const q of [-width / 2, width / 2]) {
    const head = p(0, q, y), base = groundAt(at, head);
    if (y <= base[1] + 0.6) continue;
    // Keep the projecting edge of a footing flush with the first rung.
    const nearLadder=batch.routes?.climbAt(base[0],base[2],base[1],1);
    const curb=nearLadder ? .21 : .45,w=depth+(nearLadder ? .32 : .61);
    beam(batch,base,lift(base,curb),w,w,concrete);
    beam(batch,lift(base,curb-.10),head,depth,depth,steel);
    beam(batch, lift(head, -Math.min(1.7, (y - base[1]) * 0.4)), p(0, q * 0.25, y), 0.19, 0.21, brace);
  }
}

function ductSupports(batch, points, r, width, at, spacing = 11, endBias = 0) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], length = span(a, b);
    if (length < 6) continue;
    const n = Math.ceil(length / spacing), axis = direction(a, b);
    for (let k = 0; k < n; k++) {
      const p = mix(a, b, (k + 0.5) / n + (k === n - 1 ? endBias / length : 0));
      const seat = lift(p, -r - 0.10);
      portal(batch, seat, axis, width, at);
      if (r > 0) beam(batch, lift(seat, 0.14), lift(seat, 0.36), r * 1.4, 0.52, band);
    }
  }
}

function furnaceAxis(f) {
  const along = f.crane?.column ?? f.skip;
  return along ? direction([f.x, 0, f.z], [along[0], 0, along[1]]) : [0, -1];
}

function towerPlacement(f, stoves, at) {
  const r = f.hearth / 2, [ux, uz] = furnaceAxis(f), p = frame(f.x, f.z, ux, uz);
  const stove = stoves[Math.floor(stoves.length / 2)];
  const side = stove ? -Math.sign((stove.z - f.z) * ux - (stove.x - f.x) * uz) || -1 : -1;
  const [s, q] = f.access ?? [r * 0.93, side * (r * 2.6 + 1.1)];
  const edge = (f.frameSpan?.[1] ?? r * 3.16) / 2 + 0.65;
  return {
    tower: groundAt(at, p(s, q, 0)),
    landing: y => p(f.openSkip ? 4.84 : s, Math.sign(q) * edge, y),
  };
}

function bustlePipe(batch, detail, f, g, tower) {
  const r = f.hearth / 2;
  const large = r >= 4.5;
  const radius = r + (large ? 2.36 : 1.98);
  const tube = (f.pipework?.diameters?.hot ?? (large ? 1.94 : 1.58)) / 2;
  // Keep the tuyere floor aligned with the casting shop when changing the shaft.
  const y = g + (f.crane ? 12.9 : f.height * 0.253), tuyereY = g + (f.crane ? 9.54 : f.height * 0.187);
  const count = Number.isFinite(f.aux?.tuyeres) ? clamp(Math.round(f.aux.tuyeres), 4, 24) : large ? 16 : 8;
  const n = count * Math.ceil(40 / count), sides = 12;
  const ring = (i, j) => {
    const t = j * TAU / sides;
    return radial(f.x, f.z, y + tube * Math.sin(t), radius + tube * Math.cos(t), i * TAU / n);
  };
  const paint = (i, j) => lining.clone().lerp(scaledSteel, 0.28 + 0.13 * Math.sin(i * TAU * 3 / n)
    + 0.15 * Math.cos(j * TAU / sides));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < sides; j++) {
      paintedSurface(batch, [ring(i, j), ring(i + 1, j), ring(i + 1, j + 1), ring(i, j + 1)],
        [paint(i, j), paint(i + 1, j), paint(i + 1, j + 1), paint(i, j + 1)]);
    }
  }
  const [ux, uz] = furnaceAxis(f);
  const phi = Math.atan2(uz, ux);
  for (let i = 0; i < count; i++) {
    const t = phi + (i + 0.5) * TAU / count;
    const p = (d, h, offset = 0) => radial(f.x, f.z, h, d, t + offset);
    const s = large ? 1 : 0.78;
    const a = p(radius, y - tube * 0.64), b = p(radius, y - tube - 0.58 * s);
    const c = p(radius - 0.89 * s, tuyereY), d = p(r - 0.03, tuyereY);
    const sleeve = f.pipework ? 0.33 : 0.24;
    duct(batch, [a, b, c, d], sleeve * s, gasGrey, 10);
    collar(batch, mix(b, c, 0.34), mix(b, c, 0.49), (sleeve + 0.10) * s, iron, 12);
    collar(batch, p(r + 0.25 * s, tuyereY), p(r + 0.49 * s, tuyereY), (sleeve + 0.12) * s, band, 12);
    collar(batch, p(radius, y, -0.015), p(radius, y, 0.015), tube + 0.052, band);
    if (i % 2 === 0) beam(batch, p(radius + 0.35 * s, y - tube * 0.82),
      p(radius + 0.83 * s, g + (f.crane ? 8.67 : f.height * 0.17)), 0.19, 0.19, steel);
    if (f.pipework) {
      for (const [offset, fill] of [[-0.064, cold], [0.064, redOxide]]) {
        duct(detail, [p(r + 0.26 * s, tuyereY, offset), p(r + 0.82 * s, tuyereY - 0.47, offset),
          p(radius + 0.35 * s, tuyereY - 0.25, offset), p(radius + 0.63 * s, y - tube * 0.82, offset)],
        0.067 * s, fill, 6);
      }
    }
  }
  const deckY = g + (f.crane ? 8.67 : f.height * 0.17);
  const edge = radius + 1.21, azimuth = Math.atan2(tower[2] - f.z, tower[0] - f.x);
  const deckSides = 30;
  const deckPoint = (i, d) => radial(f.x, f.z, deckY, d, azimuth + (i + 0.5) * TAU / deckSides);
  const rim = Array.from({ length: deckSides }, (_, i) => deckPoint(i, edge));
  for (let i = 0; i < deckSides; i++) {
    const j = (i + 1) % deckSides;
    batch.routes?.deck(deckPoint(i,edge-.625),deckPoint(j,edge-.625),1.32);
    batch.quad(deckPoint(i, r - 0.04), deckPoint(j, r - 0.04), rim[j], rim[i], grate);
    batch.quad(rim[i], rim[j], lift(rim[j], -0.16), lift(rim[i], -0.16), steel);
  }
  railing(batch, rim, rail);
  for (let i = 0; i < 8; i++) {
    const t = phi + i * TAU / 8;
    beam(batch, radial(f.x, f.z, deckY - 2.1, r + 0.08, t), radial(f.x, f.z, deckY - 0.16, edge - 0.42, t), 0.27, 0.23, steel);
  }
  return { radius, y, deckY, edge, azimuth };
}

function stoveLayout(stoves, f, at) {
  const xs = stoves.map(s => s.x), zs = stoves.map(s => s.z);
  const axis = Math.max(...xs) - Math.min(...xs) >= Math.max(...zs) - Math.min(...zs) ? 'x' : 'z';
  const angle = stoves[0].bank || f.stoveAxis == null ? undefined : f.stoveAxis * Math.PI / 180;
  const projection = s => angle == null ? s[axis] : s.x * Math.sin(angle) - s.z * Math.cos(angle);
  const row = stoves.slice().sort((a, b) => projection(a) - projection(b));
  const a = row[0], b = row[row.length - 1];
  const [ux, uz] = angle == null
    ? (a === b ? [1, 0] : direction([a.x, 0, a.z], [b.x, 0, b.z]))
    : [Math.sin(angle), -Math.cos(angle)];
  const length = (b.x - a.x) * ux + (b.z - a.z) * uz;
  const p = frame(a.x, a.z, ux, uz);
  const members = row.map(s => ({
    s: (s.x - a.x) * ux + (s.z - a.z) * uz,
    q: (s.z - a.z) * ux - (s.x - a.x) * uz,
    r: s.diameter / 2,
    g: at(s.x, s.z),
    h: s.heightIncludesDome ? s.height - s.diameter / 2 * (s.crownRing ? 0.94 : 0.75) : s.height,
    silver: s.finish === 'silver', grey: s.finish === 'grey',
  }));
  const hotSide = f.pipework?.hotSide ?? 1;
  const coldSide = -hotSide;
  const edge = side => side * Math.max(...members.map(s => side * s.q + s.r));
  const silver = members.some(s => s.silver);
  return { p, members, ends: [-a.diameter * 0.3, length + b.diameter * 0.3], silver, bank: a.bank,
    hotSide, coldSide, hotQ: edge(hotSide) + hotSide * 1.15, coldQ: edge(coldSide) + coldSide * 1.9,
    hotY: silver ? Math.min(...members.map(s => s.g)) + 17.1
      : f.pipework?.hotHeaderHeight != null ? at(f.x, f.z) + f.pipework.hotHeaderHeight
      : members.reduce((sum, s) => sum + s.g + s.h * 0.33, 0) / members.length,
    large: f.hearth >= 9, stairTower: f.stoveAccess };
}

function blastValve(batch, detail, p, s, q, y, r, fill) {
  const flange = r + 0.15;
  collar(batch, p(s, q - 0.44, y), p(s, q + 0.44, y), r + 0.066, steel, 12);
  for (const side of [-1, 1]) {
    const edge = q + side * 0.42;
    collar(batch, p(s, edge - 0.055, y), p(s, edge + 0.055, y), flange, fill, 14);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      const x = s + flange * 0.92 * Math.cos(a), z = y + flange * 0.92 * Math.sin(a);
      beam(detail, p(x, edge - 0.084, z), p(x, edge + 0.084, z), 0.057, 0.056, iron);
    }
  }
  const foot = y + r * 0.84;
  beam(batch, p(s, q, foot), p(s, q, foot + 0.74), 0.29, 0.28, band);
  collar(batch, p(s, q, foot + 0.53), p(s, q, foot + 1.30), 0.16, fill, 12);
  const wheel = p(s, q, foot + 1.23);
  const rim = Array.from({ length: 11 }, (_, i) => p(s + 0.29 * Math.cos(i * TAU / 10),
    q + 0.29 * Math.sin(i * TAU / 10), wheel[1]));
  for (let k = 1; k < rim.length; k++) beam(detail, rim[k - 1], rim[k], 0.051, 0.048, usedSteel);
  for (const k of [0, 3, 6]) beam(detail, wheel, rim[k], 0.040, 0.04, band);
}

function stoveDucts(batch, detail, layout, f, bustle, guidance, stack, at, supply) {
  const { p, members, ends, hotQ, coldQ, hotY, hotSide, coldSide, large, silver } = layout;
  const work = f.pipework;
  const coldY = Math.min(...members.map(s => s.g + (silver ? 13.6 : s.h * 0.20)));
  const flueY = Math.min(...members.map(s => s.g)) + 3.7;
  const hotR = (work?.diameters?.hot ?? (large ? 2.36 : 2.04)) / 2;
  const coldR = silver ? 0.94 : (work?.diameters?.cold ?? (large ? 1.24 : 0.94)) / 2;
  const flueR = large ? 0.91 : 0.69;
  const flueQ = coldQ + coldSide * 2.85, fuelQ = coldQ - coldSide * 0.79;
  const fuelY = flueY - 1.07;
  const first = ends[0], last = ends[1];
  const header = (q, y, r, fill) => {
    const a = p(first, q, y), b = p(last, q, y);
    duct(batch, [a, b], r, fill, r > 0.45 ? 16 : 10, silver && fill === galv ? cold : rust);
    flangeRun(batch, a, b, r, 7.6);
    for (const end of [a, b]) collar(batch, mix(end, end === a ? b : a, 0.008), end, r + 0.084, band, 14);
    // Keep the final hot-header pier off the casthouse wall.
    ductSupports(batch, [a, b], r, r * 2 + 0.58, at, 14, q === hotQ ? work?.hotPierOffset : 0);
  };
  const hotPaint = hotSide < 0 ? redOxide : gasGrey;
  const headers = [
    ['hot', hotQ, hotY, hotR, hotPaint], ['cold', coldQ, coldY, coldR, silver ? galv : cold],
    ['flue', flueQ, flueY, flueR, flue], ['fuel', fuelQ, fuelY, large ? 0.33 : 0.27, yellow],
  ];
  for (const [, q, y, r, fill] of headers) header(q, y, r, fill);
  for (const s of members) {
    const branch = (side, q, y, r, fill, valve = true) => {
      const nozzle = s.q + side * (s.r - 0.16);
      duct(batch, [p(s.s, nozzle, y), p(s.s, q, y)], r, fill, 12);
      collar(batch, p(s.s, nozzle, y), p(s.s, nozzle + side * 0.47, y), r + 0.14, steel, 14);
      if (valve) blastValve(batch, detail, p, s.s, q - side * (1.03 + r * 0.11), y, r, fill);
    };
    branch(hotSide, hotQ, hotY, hotR * 0.79, hotPaint);
    branch(coldSide, coldQ, coldY, coldR * 0.83, cold);
    branch(coldSide, flueQ, flueY, flueR * 0.76, flue);
    if (s.silver) {
      const high = s.g + s.h - 1.3;
      duct(batch, [p(s.s, coldQ, coldY), p(s.s, coldQ, high - 3.0),
        p(s.s, s.q + coldSide * (s.r - 0.08), high)], 0.74, iron, 16);
    }
    const y = s.g + (large ? 2.56 : 2.05), a = s.s + s.r * 0.38;
    const inside = s.q + coldSide * s.r * 0.91;
    const outside = inside + coldSide * (large ? 1.38 : 1.11);
    const r = large ? 0.47 : 0.36;
    collar(batch, p(a, inside, y), p(a, outside, y), r, rust, 16);
    collar(batch, p(a, outside - coldSide * 0.19, y), p(a, outside - coldSide * 0.04, y), r * 0.88, band, 14);
    collar(batch, p(a, inside + coldSide * 0.24, y), p(a, inside + coldSide * 0.04, y), r * 1.38, steel, 14);
    duct(batch, [p(a, outside, y), p(a, fuelQ, y), p(a, fuelQ, fuelY)], r * 0.51, yellow, 10);
    blastValve(batch, detail, p, a, (inside + outside) / 2, y, r * 0.56, redOxide);
    duct(detail, [p(a + 0.72, outside + 0.13, s.g + 0.82), p(a + 0.72, outside + 0.13, y + 0.24),
      p(a, outside + 0.13, y + 0.28)], r * 0.15, cold, 6);
    beam(batch, p(a, outside, s.g + 0.84), p(a, outside, y - 0.26), 0.18, 0.22, steel);
  }

  const nearEnd = (q, y, goal) => span(p(first, q, y), goal) < span(p(last, q, y), goal) ? first : last;
  const endsByService = Object.fromEntries(headers.map(([key, q, y]) =>
    [key, { first: p(first, q, y), last: p(last, q, y) }]));
  const outlets = {
    cold: endsByService.cold[work?.coldEnd === 'first' ? 'first' : 'last'],
    fuel: endsByService.fuel[work?.fuelEnd === 'first' ? 'first' : 'last'],
    flue: endsByService.flue.last,
    hot: endsByService.hot.last,
    ends: endsByService,
  };
  if (supply) {
    const ties = work?.banks?.[layout.bank];
    const pointsFor = (key, q, y) => {
      const tie = ties?.[key];
      if (tie) {
        const goal = Array.isArray(tie.to) ? pipePoint(tie.to, at) : supply.ends[key][tie.to];
        return [endsByService[key][tie.from], ...(tie.via ?? []).map(point => pipePoint(point, at)), goal];
      }
      const goal = supply[key], from = p(nearEnd(q, y, goal), q, y);
      const mid = mix(from, goal, 0.52);
      mid[1] = Math.max(from[1], goal[1]);
      return [from, mid, goal];
    };
    for (const [key, q, y, r, fill] of headers) {
      const points = pointsFor(key, q, y);
      duct(batch, points, r, fill);
      ductSupports(batch, points, r, r * 2 + 0.6, at, 11);
    }
    return outlets;
  }
  const waypoints = work?.hotBlast?.map(point => pipePoint(point, at));
  const j = guidance?.points?.[0] ?? [f.x, f.z];
  const end = nearEnd(hotQ, hotY, waypoints?.[0] ?? [j[0], bustle.y, j[1]]);
  const feed = [p(end, hotQ, hotY)];
  if (waypoints?.length) feed.push(...waypoints);
  else {
    const outside = end + (end === first ? -1 : 1) * (large ? 7.4 : 5.1);
    feed.push(p(outside, hotQ, hotY), p(outside, flueQ - 0.9, hotY));
    for (const [x, z] of guidance?.points ?? []) feed.push([x, bustle.y, z]);
  }
  const approach = feed[feed.length - 1];
  const theta = Math.atan2(approach[2] - f.z, approach[0] - f.x);
  feed.push(radial(f.x, f.z, bustle.y, bustle.radius, theta));
  duct(batch, feed, hotR, hotPaint, 18);
  ductSupports(batch, feed, hotR, 3.15, at, 12);
  for (let i = 1; i < feed.length; i++) {
    if (span(feed[i - 1], feed[i]) > 10) compensator(batch, feed[i - 1], feed[i], 0.48, hotR);
  }
  const sections = feed.slice(1).map((b, i) => [feed[i], b]);
  const run = sections.reduce((longest, section) => span(...section) > span(...longest) ? section : longest);
  if (span(...run) > 10) valveLanding(batch, detail, ...run, hotR, at, f.crane ? -2.2 : 2.2);

  if (stack || work?.flueExit) {
    const seat = stack ? [stack.x, at(stack.x, stack.z) + (work?.flueDepth ?? 3.55), stack.z] : pipePoint(work.flueExit, at);
    const waypoints = work?.flue?.map(point => pipePoint(point, at));
    const edge = nearEnd(flueQ, flueY, waypoints?.[0] ?? seat);
    const corner = p(edge, flueQ + coldSide * 4.4, flueY);
    const path = [p(edge, flueQ, flueY), ...(waypoints ?? [corner, mix(corner, seat, 0.64)]), seat];
    duct(batch, path, flueR, flue);
    // The buried crossing has no overhead rack in front of the casting bays.
    const drop = path.findIndex(([x,y,z]) => y < at(x,z));
    const exposed = drop < 0 ? path : path.slice(0, drop);
    ductSupports(batch, exposed, flueR, 2.75, at, 10);
    for (let i = 1; i < exposed.length; i++) flangeRun(batch, exposed[i - 1], exposed[i], flueR, 8);
    if (drop > 0) {
      const [x,,z] = path[drop], y = at(x,z);
      shell(batch, x, z, y-0.14, y+0.52, flueR+0.43, flueR+0.43, concrete, 18);
      shell(batch, x, z, y+0.52, y+0.69, flueR+0.2, flueR+0.2, band, 18);
    }
  }

  for (const q of [coldQ - 0.13, coldQ + 0.15]) {
    pipe(batch, [p(first, q, coldY + 1.63), p(last, q, coldY + 1.63)], 0.075, usedSteel, 8);
  }
  for (const s of members) {
    beam(batch, p(s.s, coldQ - 0.45, coldY + 1.52), p(s.s, coldQ + 0.45, coldY + 1.52), 0.16, 0.16, steel);
    beam(batch, p(s.s, coldQ, coldY + coldR), p(s.s, coldQ, coldY + 1.5), 0.18, 0.18, steel);
  }
  return outlets;
}

function valveLanding(batch, detail, a, b, r, at, ladderS) {
  const center = mix(a, b, 0.48), p = frame(center[0], center[2], ...direction(a, b));
  const q = -r - 1.02, y = center[1] - r - 0.41;
  walkway(batch, p(-2.68, q, y), p(2.64, q, y), 1.23, grate);
  for (const s of [-2.13, 2.12]) {
    beam(batch, p(s, q, y - 0.12), p(s, -0.41, y - 1.76), 0.22, 0.24, steel);
  }
  const sign=Math.sign(ladderS),edge=sign>0?2.64:-2.68;
  const base=groundAt(at,p(edge+sign*.61,q,0));
  stageLadder(batch,detail,(u,v,h)=>p(edge+sign*v,q+u,h),base[1]+.12,y,[],true);
}

export function stairFlight(batch, a, b, width, stringer = steel, tag) {
  batch.routes?.flight(a,b,width,tag);
  const [ux, uz] = direction(a, b), length = span(a, b);
  const offset = (p, q, y = 0) => [p[0] - uz * q, p[1] + y, p[2] + ux * q];
  const count = Math.max(2, Math.ceil(Math.abs(b[1] - a[1]) / 0.28));
  for (let i = 1; i <= count; i++) {
    const p = mix(a, b, (i - 0.5) / count);
    beam(batch, offset(p, -width / 2, -0.055), offset(p, width / 2, -0.055), length / count + 0.028, 0.11, grate);
    if(i===1||i===count){
      // The edge paint belongs to the step and remains visible from either end.
      const lip=(b[1]>a[1]?-1:1)*(length/count-.046)*.5;
      const c=[p[0]+ux*lip,p[1],p[2]+uz*lip];
      beam(batch,offset(c,.047-width/2),offset(c,width/2-.047),.066,.018,treadEdge);
    }
  }
  for (const q of [-width / 2, width / 2]) {
    beam(batch, offset(a, q, -0.22), offset(b, q, -0.22), 0.14, 0.19, stringer);
    railing(batch, [offset(a, q), offset(b, q)], rail);
  }
}

function reducer(batch, a, b, r0, r1, fill, n = 16) {
  const [ux, uz] = direction(a, b);
  const angle = Math.atan2(b[1] - a[1], span(a, b));
  const ring = (p, r, k) => {
    const t = k * TAU / n, q = r * Math.cos(t), h = r * Math.sin(t);
    return [p[0] - uz * q - ux * h * Math.sin(angle), p[1] + h * Math.cos(angle),
      p[2] + ux * q - uz * h * Math.sin(angle)];
  };
  for (let i = 0; i < n; i++) batch.quad(ring(a, r0, i), ring(a, r0, i + 1), ring(b, r1, i + 1), ring(b, r1, i), fill);
}

function runner(batch, points, width) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], [ux, uz] = direction(a, b);
    const edge = (p, q) => [p[0] - uz * q, p[1] + 0.15, p[2] + ux * q];
    beam(batch, a, b, width, 0.24, iron);
    beam(batch, lift(a, 0.12), lift(b, 0.12), width * 0.55, 0.043, flue);
    for (const q of [-width * 0.43, width * 0.43]) beam(batch, edge(a, q), edge(b, q), 0.14, 0.35, band);
  }
}

function shopTrack(id, at) {
  const route = site.tracks.find(t => t.id === id);
  return track(route.points, at);
}

// West end of the casting house. The horizontal sheet courses terminate at
// the broken pitch on both sides of the monitor. Leave the two vents open.
function railEndCladding(batch,detail,roofs,p,a,mid,q0,q1,grade,hip) {
  const V=(s,h,d=0)=>p(a-d,mid+s,grade+h);
  const west=q0-mid, east=q1-mid;
  const noise=(x,y)=>.5+.5*Math.sin(73.11*x+51.136*y+4.162*Math.sin(x*6.34-y*4.21));
  const paints=['#b87759','#ae6c4b','#bf865e','#a8654b','#9e5941','#bd8060','#ac6849','#955a45'].map(c=>new Color(c));
  const salt=new Color('#c0a482'), streak=new Color('#844934'), dirt=new Color('#493e38');
  const edge=new Color('#6a4c3f'), patch=new Color('#805541'), sash=new Color('#4c4541');
  const opening=[[-.04,3.26,8.13,9.21],[-2.68,-.58,18.01,19.39]];
  const rows=[4.95,6.82,8.13,9.21,11.52,13.78,16.04,18.01,19.39,20.42,22.48];
  const ends=[west,east,-4.15,0,4.15,...opening.flatMap(k=>k.slice(0,2))];
  for(let i=1;i<14;i++)ends.push(west+(east-west)*i/14);
  const cuts=ends.sort((u,v)=>u-v).filter((u,i,t)=>!i||u-t[i-1]>.025);
  const high=s=>hip(s+mid)-grade;
  const shade=(s,h,tint)=>{
    const m=noise(s*1.17,h*2.2), runoff=Math.sin(s*3.47+.6*Math.sin(s*3+h*.27))**8;
    const haze=Math.cos(s*.28+h*.53)**4;
    return tint.clone().lerp(salt,.12*m+.29*haze).lerp(streak,.12+.18*runoff)
      .lerp(dirt,.53*clamp((7.46-h)/2.29,0,1)+.29*clamp((h+1.28-high(s))/1.41,0,1))
      .multiplyScalar(.86+.39*m+.09*Math.sin(s*23-h*.8));
  };
  for(let i=1;i<rows.length;i++){
    const lo=rows[i-1], hi=rows[i];
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1],r=cuts[j];
      const x=(l+r)/2,z=(lo+hi)/2;
      if(opening.some(([u,v,h,g])=>x>=u&&x<=v&&z>h&&z<g))continue;
      const topL=high(l),topR=high(r);
      if(Math.max(topL,topR)<=lo+.001)continue;
      const tint=paints[Math.min(7,Math.floor(noise(i+4,j)*8))];
      const d=.016*(i%2)+.023*noise(j,i);
      // Clip each course to the rake. Subdivide the sheet for broad patches
      // of faded paint without a texture fetch or a separate mesh per panel.
      const cutY=h=>l+(h-topL)*(r-l)/(topR-topL);
      const stops=[l,r];
      for(const h of [lo,hi])if((h-topL)*(h-topR)<0)stops.push(cutY(h));
      for(let k=1;k<=3;k++)stops.push(l+(r-l)*k/4);
      stops.sort((u,v)=>u-v);
      for(let k=1;k<stops.length;k++){
        const u=stops[k-1],v=stops[k];
        const y0=Math.min(hi,high(u)),y1=Math.min(hi,high(v));
        if(v-u<.0001||Math.max(y0,y1)<lo+.0001)continue;
        const corners=[[u,lo],[v,lo]];
        if(y1>lo+.001)corners.push([v,y1]);
        if(y0>lo+.001)corners.push([u,y0]);
        if(corners.length>=3)paintedSurface(batch,corners.map(([s,h])=>V(s,h,d)),corners.map(([s,h])=>shade(s,h,tint)));
      }
      if(topL>lo+.18)beam(detail,V(l,lo,.056),V(l,Math.min(hi,topL),.056),.031,.037,edge);
      if(Math.min(topL,topR)>lo+.035)
        beam(batch,V(l,lo,.043),V(r,lo,.043),.049,i%3===1?.075:.044,i%3===1?edge:patch);
      if(topL>lo+.5 && r-l>.8){
        const s=l+.13+noise(i,j)*.36;
        const y=Math.min(high(s)-.1,hi-.13);
        batch.face(V(s-.09,y,.058),V(s+.08,y,.058),V(s-.03,Math.max(y-1.32,lo+.08),.058),shade(s,y,patch));
      }
    }
  }
  for(const [l,r,h,z] of opening){
    const P=(s,y,d)=>V(s,y,d);
    batch.quad(P(l,h,-.32),P(r,h,-.32),P(r,z,-.32),P(l,z,-.32),soot);
    for(const q of [l,r])batch.quad(P(q,h,-.34),P(q,h,.04),P(q,z,.04),P(q,z,-.34),sash);
    for(const y of [h,z])beam(batch,P(l-.07,y,.059),P(r+.07,y,.059),.24,.1,edge);
    if(h<12){
      for(const t of [h+.22,h+.57,h+.91])beam(batch,P(l,t,-.2),P(r,t,-.2),.087,.058,dirt);
      beam(batch,P(l+.07,h,-.12),P(l+.07,z,-.12),.14,.14,steel);
    }else{
      // Bent cladding pulled away from the upper triangular opening.
      batch.face(P(l,h,.06),P(l,z,.06),P(l+.52,z,.06),streak);
      batch.face(P(l+.52,z,.09),P(r,z,.09),P(r,h,.09),paints[3]);
      batch.face(P(l+.42,z,.13),P(l+.71,z-.31,.52),P(r,h,.11),edge);
    }
  }
  for(const x of [west+.15,east-.15]){
    beam(batch,V(x,.02,.15),V(x,14.91,.15),.3,.33,sash);
    for(let h=4.46;h<14.71;h+=2.29)beam(detail,V(x-.26,h,.34),V(x+.26,h,.34),.087,.097,iron);
  }
  // The pale canopy, its dark underside and the open work bay between rail doors.
  const tin=new Color('#b9ac95'), coverY=d=>7.12-.118*d;
  const aa=-9.93,bb=7.71;
  cover(roofs,p,a-3.54,a,mid+aa,mid+bb,()=>grade+6.58,iron);
  for(let i=0;i<11;i++){
    const u=aa+(bb-aa)*i/11,v=aa+(bb-aa)*(i+1)/11;
    const t=tin.clone().lerp(band,.19+.4*noise(i,13));
    roofs.quad(V(u,coverY(.08),.08),V(v,coverY(.08),.08),V(v,coverY(3.55),3.55),V(u,coverY(3.55),3.55),t);
  }
  beam(batch,V(aa,6.67,3.57),V(bb,6.67,3.57),.27,.32,tin);
  beam(batch,V(aa,6.38,3.35),V(bb,6.38,3.35),.27,.26,dark);
  const supports=[-9.82,-7.35,-5.22,-2.62,-.24,2.48,5.11,7.57];
  for(const [i,x]of supports.entries()){
    beam(batch,V(x,6.97,.16),V(x,6.53,3.58),.13,.23,sash);
    beam(batch,V(x,5.16,.24),V(x,6.47,3.4),.105,.14,iron);
    if(i%2===0)beam(batch,V(x,5.23,.16),V(x,5.23,.72),.14,.26,sash);
  }
  for(const x of [-7.11,bb-.25]) {
    beam(batch,V(x,0,3.3),V(x,6.59,3.3),.24,.25,iron);
    beam(batch,V(x,.04,3.3),V(x,.53,3.3),.57,.59,concrete);
  }
  for(const y of [5.05,5.36,6.17])beam(batch,V(aa,y,.31),V(bb,y,.31),.18,.16,iron);
  for(let j=0;j<=22;j++){
    const s=aa+j*(bb-aa)/22;
    beam(detail,V(s,5.09,.3),V(s,6.12,.3),.075,.11,band);
    if(j%2===0)beam(detail,V(s,5.39,.29),V(s+.71,6.1,.29),.076,.09,steel);
  }
  // A bundled return follows the left rake. Clips are fixed to the end posts.
  for(let i=0;i<3;i++){
    const z=.57+i*.19;
    formedDuct(batch,[V(west+1.57,.3,z),V(west+1.57,10.59,z),
      V(west+3.04,12.34,z),V(west+3.04,14.88,z)],.068,i?usedSteel:lining,8);
  }
  for(const h of [2.37,5.21,7.95,9.83])beam(detail,V(west+1.57,h,.24),V(west+1.57,h,.99),.094,.11,steel);
}

function castingHouse(batch, roofs, detail, f, h, at) {
  const angle = (h.angle ?? 60) * Math.PI / 180, ux = Math.sin(angle), uz = -Math.cos(angle);
  const p = frame(h.x, h.z, ux, uz), ground = at(f.x, f.z), r = f.hearth / 2;
  const fs = (f.x - h.x) * ux + (f.z - h.z) * uz;
  const fq = (f.z - h.z) * ux - (f.x - h.x) * uz;
  const L = h.length / 2, W = h.width / 2, deckOpening = r + 0.64, roofOpening = r + (h.trussBand ? 4.45 : 2.71);
  const q0 = Math.min(-W, fq - roofOpening - 1.02, h.towerClearance?.[2] ?? 0);
  // The diagonal frame at No. 2 projects past the ring. Enclose its
  // footings as well as the pipe, independently of the opening in the roof.
  const endClearance = f.openSkip ? Math.hypot(...f.frameSpan)/2 + 1.47 : roofOpening + 0.59;
  const q1 = Math.max(h.yardWall ?? W, fq + endClearance + (f.openSkip?1.6:0));
  const s0 = Math.min(-(h.rearLength ?? L), fs - endClearance);
  const s1 = Math.max(L, fs + endClearance);
  const deck = ground + Math.max(5.5, f.height * 0.108);
  const eave = Math.max(deck + 2.98, ground + h.height);
  const rise = h.rise ?? 2.7;
  const clad = new Color(h.wall ?? '#466582');
  const sheet = new Color(h.roofColor ?? '#535b61');
  const ridgeQ = (q0 + q1) / 2;
  const pitch = q => eave + rise * (1 - Math.abs(q - ridgeQ) / ((q1 - q0) / 2));
  const ironRoad = -W * 0.39, slagRoad = W * 0.49;
  const stops = (lo, hi, cuts) => [...new Set([lo, ...cuts.filter(c => lo < c && c < hi), hi])].sort((a, b) => a - b);
  const towerSlots = h.towerClearance ? [h.towerClearance] : [];
  const insideSlot = (slots, s, q) =>
    slots.some(([a, b, u, v]) => a < s && s < b && u < q && q < v);
  const panels = (opening, slots, split, addPanel) => {
    const openings = [[fs - opening, fs + opening, fq - opening, fq + opening], ...slots];
    const ss = stops(s0, s1, openings.flatMap(([a, b]) => [a, b]));
    const qq = stops(q0, q1, [...split, ...openings.flatMap(([, , u, v]) => [u, v])]);
    for (let i = 1; i < ss.length; i++) {
      const a = ss[i - 1], b = ss[i], s = (a + b) / 2;
      for (let j = 1; j < qq.length; j++) {
        const u = qq[j - 1], v = qq[j], q = (u + v) / 2;
        if (!insideSlot(openings, s, q)) addPanel(a, b, u, v);
      }
    }
  };
  const pour = h.ironHold ?? L * 0.62, slag = h.slagHold ?? -L * 0.63;
  const outlets = [[pour, ironRoad, 4.06, 0.47], [slag, slagRoad, 3.65, 0.39]];
  const slots = outlets.map(([s, q, , a]) => [s - a, s + a, q - a, q + a]);
  const paving = new Color('#75695e');
  panels(deckOpening, [...towerSlots, ...slots], [], (a, b, u, v) => slab(batch, p, a, b, u, v, deck, paving, 0.45));
  // Close the corners of the square cut around the circular hearth.
  const rim = (i, inner) => {
    const t = TAU * i / 32, x = Math.cos(t), z = Math.sin(t);
    const d = inner ? r * profileRadius(f, (deck - ground) / f.height) + 0.08 : deckOpening / Math.max(Math.abs(x), Math.abs(z));
    return p(fs + x * d, fq + z * d, deck);
  };
  for (let i = 0; i < 32; i++) {
    const a = rim(i, true), b = rim(i + 1, true);
    batch.quad(a, b, rim(i + 1, false), rim(i, false), scaledSteel);
    batch.quad(a, b, lift(b,-0.45), lift(a,-0.45), iron);
  }
  const roofSlots = [...towerSlots];
  const cut = f.openSkip ? r + 6.61 : roofOpening;
  if (f.openSkip) {
    // The bridge now clears the eaves. Cut only for the frame and its braces
    // on the furnace side of each post, up to the main opening.
    const axis = frame(f.x, f.z, ...furnaceAxis(f));
    const [ds,dq] = f.frameSpan;
    roofSlots.push([fs+6.9,fs+13.25,fq-0.83,fq+6.45]);
    for (const i of [-1,1]) for (const j of [-1,1]) {
      const [x,,z] = axis(i*ds/2, j*dq/2, 0);
      const s = (x-h.x)*ux + (z-h.z)*uz, q = (z-h.z)*ux - (x-h.x)*uz;
      if (s0 < s && s < s1 && q0 < q && q < q1)
        roofSlots.push([s-1.4,s+2.15,q-1.28,q+1.92]);
    }
    roofSlots.push([fs+cut-0.3,fs+cut+1.1,fq+1.4,fq+4.2]);
  } else if (h.trussBand) {
    // Hot-blast inlet and the outside corner of the first service platform.
    roofSlots.push([s0,fs-cut+0.36,fq-3.88,fq-1.51], [fs-cut-0.46,fs-cut+0.28,fq-6.85,fq-5.55]);
  }
  const railEnd = -6.1;
  if (h.railMonitor) roofSlots.push([s0,railEnd,q0,q1]);
  panels(cut, roofSlots, [ridgeQ], (a, b, u, v) => cover(roofs, p, a, b, u, v, pitch, sheet));
  for (const q of [fq - cut, fq + cut]) {
    const edges = stops(fs - cut, fs + cut, roofSlots.flatMap(([a, b]) => [a, b]));
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1], b = edges[i];
      if (!insideSlot(roofSlots, (a + b) / 2, q))
        beam(roofs, p(a, q, pitch(q)), p(b, q, pitch(q)), 0.23, 0.26, band);
    }
  }
  const collarQ = stops(fq - cut, fq + cut, [ridgeQ, ...roofSlots.flatMap(([, , u, v]) => [u, v])]);
  for (const s of [fs - cut, fs + cut]) {
    for (let i = 1; i < collarQ.length; i++) {
      const q = collarQ[i - 1], next = collarQ[i];
      if (!insideSlot(roofSlots, s, (q + next) / 2))
        beam(roofs, p(s, q, pitch(q)), p(s, next, pitch(next)), 0.22, 0.25, band);
    }
  }

  const sideGate = [s0 + 0.54, s0 + 2.12], frontGate = [q0 + 1.32, q0 + 2.92];
  const clearHeight = 2.4;
  const jambs = (surface, [a,b]) => {
    const top = deck + clearHeight;
    for (const u of [a,b]) beam(batch, surface(u,deck,0.08),surface(u,top,0.08),0.12,0.14,steel);
    beam(batch,surface(a,top,0.08),surface(b,top,0.08),0.17,0.15,steel);
  };
  const n = Math.ceil((s1 - s0) / 6.3);
  for (let i = 0; i <= n; i++) {
    const s = s0 + (s1 - s0) * i / n + (h.railMonitor && !i ? 0.58 : 0);
    for (const q of [q0, q1]) {
      const foot = groundAt(at, p(s, q, 0));
      beam(batch, foot, lift(foot, 0.66), 0.91, 0.96, concrete);
      beam(batch, lift(foot, 0.55), p(s, q, eave + 0.05), 0.35, 0.47, steel);
      const v = q + (ridgeQ - q) * 0.19;
      if (!insideSlot(towerSlots, s, v))
        beam(batch, p(s, q, deck - 1.43), p(s, v, deck - 0.27), 0.22, 0.26, brace);
    }
    const rear = h.trussBand ? i === 0 : i === n;
    if (!rear && Math.abs(s - fs) > (f.openSkip ? endClearance : cut + 0.26) && !towerSlots.some(([a, b]) => a - 0.28 < s && s < b + 0.28)) {
      truss(batch, p(s, q0, eave - 0.65), p(s, q1, eave - 0.65), 0.55, 1.11, steel, 3.3, 0.19);
      for (const q of [q0, q1]) {
        beam(roofs, p(s, q, pitch(q) + 0.04), p(s, ridgeQ, pitch(ridgeQ) + 0.04), 0.14, 0.12, band);
      }
    }
  }
  for (const q of [q0, q1]) {
    beam(batch, p(s0, q, deck - 0.34), p(s1, q, deck - 0.34), 0.39, 0.68, steel);
    beam(roofs, p(s0, q, eave), p(s1, q, eave), 0.18, 0.24, band);
    const sign = q < ridgeQ ? -1 : 1;
    const surface = (s, y, d) => p(s, q + sign * d, y);
    const lo = deck + clearHeight + 0.09, hi = eave - 0.08;
    const grey = conveyorSheet.clone().lerp(lining, 0.58);
    sheetPanels(batch, surface, s0, s1, () => lo, () => hi, h.trussBand ? grey : clad, 0.4);
    for (const y of [lo, hi]) beam(batch, surface(s0, y, 0.12), surface(s1, y, 0.12), 0.15, 0.23, steel);
    if (h.trussBand) {
      for (let i = 0; i < n * 2; i++) {
        const a = s0 + (s1 - s0) * i / (n * 2), b = s0 + (s1 - s0) * (i + 1) / (n * 2);
        beam(batch, surface(a, i % 2 ? hi : lo, 0.16), surface(b, i % 2 ? lo : hi, 0.16), 0.14, 0.15, steel);
      }
    }
    if (q === q1) jambs(surface,sideGate);
    const low = s => groundAt(at, p(s, q, 0))[1] - 0.14;
    for (let i = 0; i < n; i++) {
      const a = s0 + i * (s1 - s0) / n + 0.24, b = s0 + (i + 1) * (s1 - s0) / n - 0.24;
      const open = i % 3 === 1 && q === q0;
      const face = h.ventRun && q === q1 && (i === 2 || i === 3) ? clad.clone().lerp(usedSteel, 0.79) : clad;
      const gate = q === q1 && i === 0;
      const start = gate ? sideGate[1] : a;
      const bottom = open ? () => deck - 0.55 : low;
      if (gate) {
        sheetPanels(batch,surface,a,sideGate[0],bottom,() => lo,face,i);
        sheetPanels(batch,surface,sideGate[0],start,bottom,() => deck,face,i);
      }
      sheetPanels(batch, surface, start, b, bottom, () => deck + 1.07, face, i);
      for (let t = start; t <= b; t += 1.38) beam(batch,p(t,q,deck+1.04),p(t,q,lo),0.075,0.085,steel);
      beam(batch,p(start,q,deck+1.07),p(b,q,deck+1.07),0.13,0.12,galv);
      if (open) beam(batch, p(a, q, deck - 0.56), p(b, q, deck - 0.56), 0.21, 0.19, steel);
    }
  }
  for (const s of [s0, s1]) {
    const sign = s < fs ? -1 : 1;
    const surface = (q, y, d) => p(s + sign * d, q, y);
    const gate = ground + Math.min(4.95, deck - ground - 0.22);
    const low = q => groundAt(at, p(s, q, 0))[1] - 0.2;
    const half = f.hearth >= 9 ? 2.22 : 2.14;
    const front = h.trussBand && s === s1;
    const spans = stops(q0, q1, [ridgeQ, ...(front ? frontGate : []), ...(f.openSkip && sign>0?[3.12,5.23]:[])]);
    for (let i = 1; i < spans.length; i++) {
      const a = spans[i - 1], b = spans[i];
      if (f.openSkip && sign>0 && a>=3.12 && b<=5.23) {
        sheetPanels(batch,surface,a,b,()=>gate,()=>ground+8.95,clad,s);
        sheetPanels(batch,surface,a,b,()=>ground+12.4,pitch,clad,s);
      } else if (front && a === frontGate[0]) {
        sheetPanels(batch, surface, a, b, () => gate, () => deck, clad, s);
        sheetPanels(batch, surface, a, b, () => deck + clearHeight, pitch, clad, s);
      } else if (h.railMonitor && s===s0) {
        continue; // Closed below with a single continuous set of horizontal courses.
      } else sheetPanels(batch, surface, a, b, () => gate, pitch, clad, s);
    }
    if (h.trussBand && s === s1) {
      const [a,b] = frontGate;
      jambs(surface,frontGate);
      stairFlight(batch, groundAt(at,p(s+0.93,a-4.78,0)), p(s+0.93,a,deck),1.14);
      slab(batch,p,s,s+1.5,a,b,deck,grate);
      railing(batch,[p(s+1.5,a,deck),p(s+1.5,b,deck),p(s,b,deck)],rail);
      for (const v of [a,b]) beam(batch,p(s,v,deck-1.6),p(s+1.46,v,deck-0.16),0.16,0.17,steel);
    }
    // Only the approach end of each casting bay has rail doors.
    if (sign !== (f.crane ? 1 : -1)) {
      sheetPanels(batch, surface, q0, q1, low, () => gate, clad, s);
      continue;
    }
    const bays = [[q0, ironRoad - half], [ironRoad + half, slagRoad - half], [slagRoad + half, q1]];
    for (const [a, b] of bays) if (b > a) sheetPanels(batch, surface, a, b, low, () => gate, clad, s);
    for (const q of [ironRoad, slagRoad]) {
      for (const side of [-1, 1]) {
        const edge = q + side * half;
        beam(batch, p(s + sign * 0.12, edge, low(edge)), p(s + sign * 0.12, edge, gate + 0.12),
          0.26, 0.22, steel);
      }
      beam(batch, p(s + sign * 0.12, q - half, gate), p(s + sign * 0.12, q + half, gate), 0.27, 0.28, steel);
    }
  }

  if (h.towerClearance) {
    const [a,b,u,v] = h.towerClearance;
    const edge = (s,q) => p(s,q,deck);
    railing(batch,[edge(a,u),edge(a,v),edge(b,v),edge(b,u)],rail);
    // No. 2 has a clear strip of floor to the south of the stairwell.
    if (u < fq - deckOpening) railing(batch,[edge(a,u),edge(b,u)],rail);
  }
  // The bridge and suspended hoist are visible behind the end wall of No. 1.
  if (h.trussBand) {
    const runway = eave - 2.62, left = q0 + 0.79, right = q1 - 0.79;
    // Partition and cable trays along the right wall in the view from the rail end.
    const face = left + 2.14, low = deck + 3.18;
    const panel = new Color('#835e49');
    slab(batch,p,-7.4,6.3,q0+0.3,face+0.15,low,iron,0.17);
    for (const s of [-7.4,6.3])
      sheetPanels(batch,(v,y,d)=>p(s+d,v,y),q0+0.3,face,()=>deck,()=>low,panel);
    sheetPanels(batch,(s,y,d)=>p(s,face+d,y),-7.4,6.3,()=>deck,()=>low,panel);
    for (const s of [-6.86,-3.1,1.75,4.68]) {
      beam(batch,p(s,face+0.1,deck),p(s,face+0.1,low),0.11,0.13,steel);
      beam(batch,p(s,face+0.23,deck+1.24),p(s,face+0.23,deck+1.97),0.49,0.4,band);
      beam(batch,p(s,face+0.24,deck+1.97),p(s,face+0.24,low+0.29),0.061,0.064,iron);
    }
    for (const h of [0.12,0.29]) beam(batch,p(-7.4,face,low+h),p(6.3,face,low+h),0.18,0.1,cold);
    const ochre = new Color('#bd793b');
    const start = fs + roofOpening + 0.95, end = s1 - 0.42;
    for (const [q,wall] of [[left,q0],[right,q1]]) {
      for (let i = 0; i < n; i++) {
        const s = s0 + (s1-s0)*i/n;
        if (s < start) continue;
        beam(batch,p(s,wall,runway-1.21),p(s,q,runway-0.31),0.28,0.25,steel);
      }
      beam(batch,p(start,q,runway-0.26),p(end,q,runway-0.26),0.34,0.52,steel);
      beam(batch,p(start,q,runway),p(end,q,runway),0.19,0.11,usedSteel);
      beam(batch,p(-1.61,q,runway+0.19),p(1.61,q,runway+0.19),0.42,0.31,iron);
    }
    for (const s of [-0.93,0.93]) {
      beam(batch,p(s,left,runway+0.61),p(s,right,runway+0.61),0.36,0.56,ochre);
      beam(batch,p(s,left,runway+0.32),p(s,right,runway+0.32),0.49,0.1,iron);
      for (let q = left + 1.2; q < right; q += 1.4)
        beam(detail,p(s,q,runway+0.34),p(s,q,runway+0.89),0.4,0.067,brace);
    }
    const q = ridgeQ + 1.38;
    beam(batch,p(-1.25,q,runway+0.99),p(1.25,q,runway+0.99),1.47,0.18,band);
    beam(batch,p(0,q-0.54,runway+0.74),p(0,q+0.54,runway+0.74),0.9,0.31,steel);
    for (const s of [-0.19,0.19]) beam(batch,p(s,q,runway+0.62),p(s,q,deck+2.86),0.039,0.039,soot);
    beam(batch,p(-0.26,q,deck+2.86),p(0.26,q,deck+2.86),0.25,0.36,ochre);
    pipe(batch,[[0,2.72],[0,2.54],[0.14,2.37],[0,2.26],[-0.14,2.39]].map(([s,y])=>p(s,q,deck+y)),0.058,iron,7);
  }

  const lanternStart = Math.max(s0 + 2, fs + roofOpening + 0.65), lanternEnd = s1 - 1.3;
  if (h.trussBand) {
    // The ridge ventilator continues to the end wall above the rail doors.
    const r = 2.38, end = s1 - 0.24, top = pitch(ridgeQ) + 2.9;
    const peak = q => top + 0.78 * (1 - Math.abs(q - ridgeQ) / r);
    for (const sign of [-1, 1]) {
      const q = ridgeQ + sign * r, a = Math.min(q, ridgeQ), b = Math.max(q, ridgeQ);
      sheetPanels(batch, (s, y, d) => p(s, q + sign * d, y),
        lanternStart, end, () => pitch(q), () => top, clad, sign);
      for (let y = top - 1.7; y < top - 0.25; y += 0.32)
        beam(batch, p(lanternStart, q + sign*0.08, y), p(end, q + sign*0.08, y), 0.24, 0.14, band);
      for (const s of [lanternStart, end])
        sheetPanels(batch, (u,y,d) => p(s+d,u,y), a, b, pitch, peak, clad, s);
      cover(roofs, p, lanternStart-0.22, end+0.33, a, b, peak, sheet);
    }
  } else if (lanternEnd > lanternStart + 1) {
    const lanternQ = ridgeQ + (q1 - ridgeQ) * 0.69;
    const hi = pitch(lanternQ) + 1.96;
    const sides = [lanternQ - 1.94, lanternQ + 1.94];
    for (const q of sides) {
      batch.quad(p(lanternStart, q, pitch(q) - 0.06), p(lanternEnd, q, pitch(q) - 0.06),
        p(lanternEnd, q, hi - 0.29), p(lanternStart, q, hi - 0.29), dark);
      for (let s = lanternStart; s <= lanternEnd + 0.1; s += 1.4) {
        beam(batch, p(s, q, pitch(q)), p(s, q, hi), 0.14, 0.15, band);
      }
    }
    for (const s of [lanternStart, lanternEnd]) {
      const [a, b] = sides;
      batch.quad(p(s, a, pitch(a)), p(s, b, pitch(b)), p(s, b, hi - 0.27), p(s, a, hi + 0.27), dark);
      for (let y = pitch(a) + 0.25; y < hi - 0.34; y += 0.31) beam(batch, p(s, a, y), p(s, b, y), 0.19, 0.11, band);
    }
    cover(roofs, p, lanternStart - 0.19, lanternEnd + 0.19, lanternQ - 2.12, lanternQ + 2.12,
      q => hi - 0.14 * (q - lanternQ), roof);
  }

  // Longitudinal ridge visible in June 2008. The end profile is approximate.
  if (h.railMonitor) {
    const a=s0, b=railEnd, r=4.15, e=ground+22.47, top=e+3.92;
    const hip = q => eave + (e-eave)*Math.min(1,((q1-q0)*0.5-Math.abs(q-ridgeQ))/((q1-q0)*0.5-r));
    const peak = q => top+2.72*(1-Math.abs(q-ridgeQ)/r);
    const u = ridgeQ-r, v = ridgeQ+r;
    for(const sign of [-1,1]){
      const q=ridgeQ+sign*r, low=sign<0?q0:q1;
      cover(roofs,p,a-0.67,b,Math.min(low,q),Math.max(low,q),hip,sheet);
      cover(roofs,p,a-0.44,b,Math.min(q,ridgeQ),Math.max(q,ridgeQ),peak,sheet);
      sheetPanels(batch,(x,y,d)=>p(x,q+sign*d,y),a,b,()=>e,()=>top,dark,sign);
      for(let i=0;i<=9;i++){
        const x=a+(b-a)*i/9;
        beam(batch,p(x,q,e),p(x,q,top),0.2,0.22,steel);
        beam(batch,p(x,low,eave),p(x,q,e),0.21,0.25,band);
      }
      for(let i=1;i<7;i++)beam(batch,p(a,q+sign*0.1,e+i*0.51),p(b,q+sign*0.1,e+i*0.51),0.24,0.16,band);
    }
    for(const [x,sign] of [[a,-1],[b,1]]){
      const g=x+sign*0.13;
      for(const [left,right] of [[q0,u],[u,ridgeQ],[ridgeQ,v],[v,q1]]){
        const n=Math.ceil((right-left)/3.3);
        if(sign>0) for(let i=0;i<n;i++){
          const lo=left+(right-left)*i/n, hi=left+(right-left)*(i+1)/n;
          const shade=clad.clone().lerp(lining,0.15*Math.sin(lo*1.33)**2);
          const under=shade.clone().lerp(soot,0.21+0.22*Math.sin(hi*2.3)**2);
          paintedSurface(batch,[p(x,lo,pitch(lo)),p(x,hi,pitch(hi)),p(x,hi,hip(hi)),p(x,lo,hip(lo))],
            [shade,shade,under,under]);
        }
        beam(batch,p(g,left,hip(left)),p(g,right,hip(right)),0.52,0.51,steel);
        if(left>=u && right<=v){
          batch.quad(p(x,left,e),p(x,right,e),p(x,right,peak(right)),p(x,left,peak(left)),new Color('#aaa193'));
          for(let j=0;j<4;j++)for(let i=0;i<2;i++){
            const k=left+(right-left)*i/2+.12, l=k+(right-left)/2-.22;
            const y=e+j*.96+.06;
            const t=lining.clone().lerp(usedSteel,.4*Math.sin(j+k)**2);
            const at=(q,h)=>p(g+sign*.012,q,h);
            paintedSurface(batch,[at(k,y),at(l,y),at(l,y+.86),at(k,y+.86)],[t,t,t.clone().lerp(galv,.35),t.clone().lerp(iron,.27)]);
          }
          beam(batch,p(g,left,peak(left)),p(g,right,peak(right)),0.46,0.42,steel);
        }
      }
      for(let i=0;i<=4;i++){
        const q=u+2*r*i/4;
        beam(batch,p(g,q,e),p(g,q,peak(q)),0.23,0.26,iron);
      }
      for(let i=0;i<=4;i++)beam(batch,p(g,u,e+i*0.96),p(g,v,e+i*0.96),0.24,0.21,steel);
      beam(batch,p(g,u+1.46,top+1.03),p(g,v-1.46,top+1.03),0.24,0.2,steel);
    }
    railEndCladding(batch,detail,roofs,p,a,ridgeQ,q0,q1,ground,hip);
    // Soot-marked sheet courses on the roof between the raised seams.
    for (const [q,r] of [[q0,u],[v,q1]]){
      for(let j=0;j<19;j++){
        const s=a-.47+(b-a+.46)*j/19, t=s+(b-a+.46)/19;
        const tone=sheet.clone().lerp(band,.21*Math.sin(j*31)**2);
        const at=(s,q)=>p(s,q,hip(q)+.053);
        paintedSurface(roofs,[at(s,q),at(t,q),at(t,r),at(s,r)],
          [tone,tone.clone().lerp(iron,.2),tone.clone().lerp(dark,.4),tone.clone().lerp(soot,.4)]);
        beam(detail,at(s,q),at(s,r),.063,.093,usedSteel);
      }
    }
  }

  // The site renders the rails. Use those same axes for the stops and cars,
  // including the curve beyond the gates of No. 1.
  const ironLine = shopTrack(h.spurs.iron, at), slagLine = shopTrack(h.spurs.slag, at);
  const station = (line, s, q) => {
    const [x, , z] = p(s, q, 0);
    return line.project([x, z]).s;
  };
  for (const line of [ironLine, slagLine]) railStop(batch, line, line.length - 0.59);
  // The 50 t ladle and its locomotive are animated on the same survey lines.
  const hotWork={id:f.id,h,ux,uz,fs,fq,r,s0,s1,q0,q1,ground,deck,eave,pour,slag,ironRoad,slagRoad,
    ironLine,slagLine,sideGate,frontGate,towerSlots,channels:[],n,openSkip:f.openSkip};
  castYards.set(f.id,hotWork);
  for (const [i, s] of [slag, ...h.slagCarts].entries()) {
    const center = station(slagLine, s, slagRoad);
    train(batch, slagLine, { vehicles: ['slag'] }, center);
    if (i !== 1) continue;
    const [x, y, z] = slagLine.point(center, 0, 1.43);
    const azimuth = Math.atan2(ux, -uz);
    for (const angle of [azimuth, azimuth + Math.PI]) {
      lettering(detail, (u, v) => {
        const level = 1.01 + v, radius = 0.856 + 0.76 * level / 1.42;
        return radial(x, z, y + level, radius, angle - u / radius);
      }, '10', 0.44, 0.30, lining);
    }
  }
  // Approach the open face of the frame. The slag branch leaves the side
  // of the common trough. Neither channel runs under the other one.
  const dir = Math.sign(pour - fs), lane = fq - 0.31;
  const tap = p(fs + dir * (r * 1.04 + 0.01), lane, deck + 0.48);
  // Park the two servicing machines clear of the common trough. Local
  // coordinates start at the tap face, not the centre of the building.
  const facePoint = (s,q,y) => p(fs + dir * (r * 1.04 + .01 + s), lane+q, deck+y);
  const service = (s,q,y) => facePoint(s+1.42,q,y);
  const ochre = new Color('#c68a3f'), lamp = new Color('#ffe8bb');
  const bar = (a,b,w,h,c) => beam(detail,service(...a),service(...b),w,h,c);
  const tube = (a,b,w,c) => collar(detail,service(...a),service(...b),w,c,10);
  for (const side of [-1,1]) {
    const q = side*2.11, arm=side*1.55;
    slab(detail,service,1.34,2.68,q-.51,q+.51,.17,steel,.17);
    tube([2,q,.17],[2,q,.91],.42,grate);
    tube([2,q,.83],[2,q,1.03],.48,ochre);
    bar([2,q,1.16],[2.77,arm,1.16],.43,.38,brace);
    tube([2.77,arm,.92],[2.77,arm,1.54],.21,steel);
    if(side<0) {
      bar([.75,arm,1.41],[3.84,arm,1.41],.39,.24,redOxide);
      for(const d of [-.115,.115]) tube([.78,arm+d,1.6],[3.8,arm+d,1.6],.056,cold);
      bar([2.82,arm,1.8],[3.53,arm,1.8],.44,.35,ochre);
      tube([.49,arm,1.82],[2.83,arm,1.82],.064,steel);
    } else {
      tube([.92,arm,1.53],[2.95,arm,1.53],.34,redOxide);
      tube([.53,arm,1.53],[1.05,arm,1.53],.18,steel);
      tube([2.95,arm,1.53],[3.72,arm,1.53],.22,band);
      for(const s of [1.16,2.58,2.91])tube([s,arm,1.53],[s+.1,arm,1.53],.365,iron);
    }
    for (const d of [0,.11]) {
      const hose=[[2,q+d,.57],[2.4,q+side*.4+d,1.23],[2.77,q+side*.16+d,1.34],[2.91,arm+d,1.63]];
      for(let i=1;i<hose.length;i++)tube(hose[i-1],hose[i],.037,soot);
    }
    const k=side*3.65;
    slab(detail,service,1.15,1.81,k-.46,k+.46,1.45,cold,1.45);
    slab(detail,service,1.81,1.85,k-.41,k+.41,1.38,grate,.52);
    for(let i=-2;i<=2;i++)tube([1.85,k+i*.15,1.14],[1.91,k+i*.15,1.14],.046,i===1?redOxide:lamp);
    for(let i=0;i<4;i++)bar([4.18+i*1.5,side*1.15,.02],[5.15+i*1.5,side*1.15,.02],.085,.022,ochre);
    bar([.66,side*1.13,2.37],[.66,side*1.13,0],.13,.13,steel);
    bar([.66,side*1.13,2.22],[1.94,side*1.13,2.22],.16,.19,steel);
    bar([.66,side*1.13,1.7],[1.74,side*1.13,2.21],.085,.085,brace);
    bar([.75,side*1.13,2.10],[1.83,side*1.13,2.10],.12,.065,lamp);
  }
  slab(detail,service,.99,1.95,-1.36,1.36,2.47,iron,.18);
  for(const d of [-1,1])bar([1.03,d*.91,2.50],[1.86,d*.91,2.50],.084,.095,band);
  collar(detail,facePoint(.0,0,.56),facePoint(.16,0,.56),.32,redOxide,12);
  collar(detail,facePoint(.16,0,.56),facePoint(.18,0,.56),.192,soot,12);
  const turn = dir > 0 ? pour : pour - 1.84;
  const jointY = deck + 0.37;
  const bend = p(turn, lane, deck + 0.31);
  const mouth = (s, q, a) => p(s, q + Math.sign(lane - q) * a, deck + 0.17);
  const stream = (points, half, gap = -1) => {
    hotWork.channels.push({points,half,gap});
    // Join the linings on the angle bisector, including the inside of a bend.
    const axes = points.slice(1).map((b,i) => direction(points[i],b));
    const edge = points.map((point, i) => {
      const [x,z] = axes[Math.max(0,i-1)];
      const [u,v] = axes[Math.min(axes.length-1,i)];
      const k = 1 / (1 + x*u + z*v);
      return (w, dy) => [point[0] - (z+v)*k*w, point[1] + dy, point[2] + (x+u)*k*w];
    });
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i-1], b = edge[i];
      batch.quad(a(-half,0), b(-half,0), b(half,0), a(half,0), soot);
      for (const side of [-1, 1]) {
        if (i === gap && side === 1) continue;
        const w = half * side, outer = w + side * 0.19;
        batch.quad(a(w,0), b(w,0), b(w,0.24), a(w,0.24), iron);
        batch.quad(a(w,0.24), b(w,0.24), b(outer,0.24), a(outer,0.24), usedSteel);
        const foot = fn => { const pt = fn(outer + side * 0.14,0); pt[1] = deck; return pt; };
        batch.quad(a(outer,0.24), b(outer,0.24), foot(b), foot(a), flue);
      }
    }
  };
  const fork = d => p(slag + d * dir, lane, jointY);
  const ironLip = mouth(pour, ironRoad, 0.47);
  const main = [tap, fork(-0.24), fork(0.24), bend];
  if (f.openSkip) {
    // The works table gives one tilting runner on No. 2 only. Show it
    // in the pouring position over the known ladle, without a second track.
    const pivotQ = ironRoad+1.58, pivotY = deck+0.38;
    const heel = p(pour,pivotQ+0.53,deck+0.29);
    stream([...main,p(turn,pivotQ+1.67,deck+0.30),lift(heel,0.005)],0.31,2);
    stream([heel,ironLip],0.31);
    for (const side of [-1,1]) {
      const s = pour+0.48*side;
      beam(batch,p(s,pivotQ,deck),p(s,pivotQ,pivotY),0.29,0.22,steel);
      collar(batch,p(s-0.17,pivotQ,pivotY),p(s+0.17,pivotQ,pivotY),0.16,usedSteel,12);
    }
  } else stream([...main,ironLip],0.31,2);
  // The slag notch is above the iron sill. Metal flows under the skimmer,
  // while the upper layer spills sideways into its own lined channel.
  const split = (d,q,h) => p(slag+dir*d,lane+dir*q,jointY+h);
  stream([split(0,0.31,0.15),split(0,0.62,0.15),mouth(slag,slagRoad,0.39)],0.24);
  beam(batch,split(-0.24,0.36,0.04),split(0.24,0.36,0.04),0.19,0.22,flue);
  beam(batch,split(0.61,-0.49,0.26),split(0.61,0.49,0.26),0.20,0.34,lining);
  beam(batch,split(0.61,-0.64,0.48),split(0.61,0.64,0.48),0.23,0.12,steel);
  beam(batch,split(1.05,-0.31,0.01),split(1.05,0.31,0.01),0.22,0.09,flue);
  for (const side of [-1,1]) {
    const q=side*0.55;
    beam(batch,split(0.61,q,-0.37),split(0.61,q,0.47),0.16,0.13,steel);
  }
  for (const [s, q, lip, a] of outlets) {
    const point = p(s, q, deck);
    const y = at(point[0], point[2]) + lip;
    // Open, tapered spout through the floor, centred on its car.
    const corners = (size, h) => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z]) => p(s+x*size,q+z*size,h));
    const upper = corners(a,deck+0.17), bottom = corners(a*0.62,y);
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4;
      batch.quad(upper[i],upper[j],bottom[j],bottom[i],iron);
      if (i !== (lane < q ? 0 : 2)) beam(batch,lift(upper[i],0.1),lift(upper[j],0.1),0.15,0.24,usedSteel);
      beam(batch,bottom[i],bottom[j],0.08,0.1,band);
    }
  }
  for (const s of [s0 + 0.34, s1 - 0.34]) {
    const start = s > fs && h.trussBand ? frontGate[1] : q0 + 0.4;
    railing(batch, [p(s, start, deck), p(s, q1 - 0.4, deck)], rail);
  }
  if (h.vents) {
    for (const sign of (h.trussBand ? [1, -1] : [-1])) {
      const edge = (sign > 0 ? q1 : q0) - sign * 1.85, inner = edge + sign * 1.6;
      const lo = pitch(edge) + 0.17, hi = pitch(inner) + (h.ventRun ? 3.1 : 2.22);
      const [a, end] = h.ventRun ?? [fs + roofOpening + 1, s1 - 1.5];
      const pane = h.trussBand ? new Color('#b6bab6') : band;
      for (let s = Math.max(a, s0 + 0.5); s < Math.min(end, s1 - 1.35); s += 2.14) {
        const b = Math.min(s + 2.09, end, s1 - 0.99);
        roofs.quad(p(s, edge, lo), p(b, edge, lo), p(b, inner, hi), p(s, inner, hi),
          pane.clone().multiplyScalar(0.88 + 0.19 * Math.sin(s * 0.7) ** 2));
        beam(batch, p(s, edge, lo), p(s, inner, hi), 0.11, 0.17, steel);
        beam(batch, p(s, inner, hi), p(b, inner, hi), 0.13, 0.15, steel);
        beam(batch, p(b, edge, lo), p(s, inner, hi), 0.087, 0.12, steel);
      }
    }
    const base = groundAt(at, p(s1 - 3, q1 + 2.75, 0))[1];
    smallShed(batch, roofs, p, s1 - 7.3, s1 + 1.5, q1, q1 + 5.1, base, 3.2, flue);
  }
  const lower = groundAt(at, p(s0 - (h.trussBand ? 5.83 : 8), q1 + 0.99, 0));
  hotWork.lower=lower;
  const [a,b] = sideGate;
  const landing = h.trussBand ? s0 + 0.11 : a;
  stairFlight(batch, lift(lower, 0.12), p(landing, q1 + 0.99, deck), 1.16);
  if (landing < a) {
    slab(batch,p,landing,a,q1+0.41,q1+1.57,deck,grate);
    railing(batch,[p(landing,q1+0.41,deck),p(a,q1+0.41,deck)],rail);
  }
  slab(batch,p,a,b,q1,q1+1.57,deck,grate);
  railing(batch,[p(landing,q1+1.57,deck),p(b,q1+1.57,deck),p(b,q1,deck)],rail);
  for (const s of [a,b]) beam(batch,p(s,q1,deck-1.54),p(s,q1+1.51,deck-0.14),0.16,0.17,steel);
}

// Joined handrails instead of two closed ends across a dogleg.
function serviceBridge(batch,path,width){
  const sides=[[],[]];
  for(let i=0;i<path.length;i++){
    const b=path[i],a=path[i-1],c=path[i+1];
    const [u,v]=a?direction(a,b):direction(b,c), [x,z]=c?direction(b,c):[u,v];
    const k=.5*width/Math.max(.25,1+u*x+v*z);
    for(let j=0;j<2;j++){
      const d=j?k:-k;
      sides[j].push([b[0]-(v+z)*d,b[1],b[2]+(u+x)*d]);
    }
    if(!a)continue;
    const [l,r]=sides;
    batch.quad(l[i-1],r[i-1],r[i],l[i],grate);
    for(const row of sides)beam(batch,lift(row[i-1],-.09),lift(row[i],-.09),.11,.19,steel);
    batch.routes?.deck(a,b,width,'bridge');
    beam(batch,lift(a,-.17),lift(b,-.17),.24,.32,steel);
  }
  for(const row of sides)railing(batch,row,rail);
}

function accessTower(batch, roofs, f, g, bustle, { tower, landing }) {
  const r = f.hearth / 2, H = f.height, cfg = f.accessTower;
  const width = cfg?.width ?? (r > 4.5 ? 4.45 : 3.65), length = cfg?.length ?? (r > 4.5 ? 5.85 : 4.85);
  const p = frame(tower[0], tower[2], 0, 1);
  const bottom = tower[1], top = cfg ? bottom + cfg.height + (f.openSkip ? 1.03 : 0) : g + (f.crane ? H * 0.92 + 0.09 : H + 0.16);
  // Each return has its own stringers. Leave a full-depth landing beyond
  // the last tread, with a side aisle connecting to the furnace bridges.
  const edge=length/2-.86, rim=length/2+.03, outer=width/2+.24, lane=.65;
  const sign=f.openSkip?1:-1, aisle=(1.26+outer)*.5;
  const levels = (f.levels ?? [0.42, 0.62, 0.80, 0.91]).map(y => g + H * y + 0.06);
  const stops = [bustle.deckY, ...levels.filter(y => y < top - 0.30), top];
  // Brace the outer face, leaving the exits on the opposite side clear.
  const posts=outer+.09;
  for(const s of [-rim,rim])for(const q of [-posts,posts]){
    beam(batch,p(s,q,bottom),p(s,q,top),.21,.22,steel);
    beam(batch,p(s,q,bottom-.14),p(s,q,bottom+.32),.44,.44,iron);
  }
  const spans=Math.ceil((top-bottom)/3.6);
  for(let i=0;i<spans;i++){
    const lo=bottom+(top-bottom)*i/spans, hi=bottom+(top-bottom)*(i+1)/spans;
    if(i)beam(batch,p(-rim,-posts,lo),p(rim,-posts,lo),.19,.23,steel);
    if(i)for(const s of [-rim,rim])beam(batch,p(s,-posts,lo),p(-s,-posts,hi),.11,.13,band);
    for(const s of [-rim,rim]){
      if(f.openSkip&&s<0||s*sign>0)continue;
      beam(batch,p(s,-posts,lo),p(s,posts,lo),.18,.24,steel);
      for(const h of [lo,hi])beam(batch,p(s,-posts,h),p(s,posts,h===hi?lo:hi),.12,.14,steel);
    }
  }
  const pad=(e,h,q0,q1,note)=>slab(batch,p,Math.min(e*edge,e*rim),Math.max(e*edge,e*rim),q0,q1,h,grate,.15,{note});
  const name=f.openSkip?'ДП-2 бис':'ДП-1';
  const count=(a,b)=>Math.max(0,Math.ceil((b-a)/3.57));
  const total=stops.reduce((sum,h,i)=>sum+count(i?stops[i-1]:bottom+.13,h),0);
  const lastExit=total-count(stops.at(-2),top);
  const topNote=name+' · Верх башни. К печи после марша '+lastExit;
  let step=0;
  let from=bottom+.13, end=-1;
  pad(end,from,-outer,1.26,name+' · Вход на лестницу · W вперёд, S назад');
  slab(batch,p,-rim,-edge,-outer-1.17,-outer,from,grate,.15);
  railing(batch,[p(-rim,1.26,from),p(-rim,-outer,from)],rail);
  for(const stop of stops){
    if(stop<=from)continue;
    const n=count(from,stop),base=from;
    for(let k=1;k<=n;k++){
      const to=base+(stop-base)*k/n, q=end*lane;
      const note=name+' · Марш '+(++step)+' из '+total;
      stairFlight(batch,p(end*edge,q,from),p(-end*edge,q,to),1.12,stairsPaint,{note});
      end*=-1;
      const out=k===n&&stop!==top;
      pad(end,to,-outer,out?1.26:outer,step===total?topNote:
        name+' · '+step+' из '+total+(out?' · Боковой мостик к печи':' · Поворот на соседний марш'));
      const last=out&&end===sign?1.26:outer;
      railing(batch,[p(end*edge,-outer,to),p(end*rim,-outer,to),p(end*rim,last,to)],rail);
      if(!out)railing(batch,[p(end*rim,outer,to),p(end*edge,outer,to)],rail);
      beam(batch,p(end*rim,-posts,to-.23),p(end*rim,posts,to-.23),.17,.29,steel);
      from=to;
    }
    if(stop===top){
      // A complete floor inside the sheeted head, with just one stairwell.
      const left=-end*lane-.62,right=-end*lane+.62;
      const fill=(s0,s1,q0,q1)=>slab(batch,p,s0,s1,q0,q1,top,grate,.15,{note:topNote});
      fill(-edge,edge,-outer,left);
      fill(-edge,edge,right,outer);
      fill(Math.min(-end*rim,-end*edge),Math.max(-end*rim,-end*edge),-outer,outer);
      railing(batch,[p(end*edge,left,top),p(-end*edge,left,top),
        p(-end*edge,right,top),p(end*edge,right,top)],rail);
      continue;
    }
    const s0=Math.min(end*rim,sign*rim),s1=Math.max(end*rim,sign*rim);
    slab(batch,p,s0===s1?Math.min(end*edge,s0):s0,s0===s1?Math.max(end*edge,s1):s1,1.26,outer,stop,grate,.15);
    if(end!==sign){
      railing(batch,[p(end*rim,outer,stop),p(sign*rim,outer,stop)],rail);
      railing(batch,[p(end*edge,1.26,stop),p(sign*rim,1.26,stop)],rail);
      beam(batch,p(-rim,posts,stop-.17),p(rim,posts,stop-.17),.19,.28,steel);
    }else railing(batch,[p(end*edge,outer,stop),p(end*rim,outer,stop)],rail);
    const a=p(sign*rim,aisle,stop), atDeck=stop===bustle.deckY;
    const b=atDeck?radial(f.x,f.z,stop,bustle.edge-.53,bustle.azimuth):landing(stop);
    const side=frame(f.x,f.z,...furnaceAxis(f));
    const path=f.openSkip?[a,p(rim+1.11,aisle,stop),
      ...(atDeck?[side(3.77,8.75,stop)]:[]),
      stop===levels[4]?side(2.71,8.57,stop):b]:[a,b];
    serviceBridge(batch,path,1.10);
  }

  if(f.openSkip){
    // Braced face towards the stove bank and paired guide rails on the corner.
    // The opposite face is kept clear for the overhead walks to the furnace.
    const a=-length/2-.2;
    const t=width/2+.14,n=Math.ceil((top-bottom)/3.44);
    const graphite=new Color('#403c37');
    for(const x of [-t,t]){
      beam(batch,p(a,x,bottom+.11),p(a,x,top),.158,.16,graphite);
      beam(batch,p(a-.03,x-.11,bottom+.11),p(a-.03,x-.11,top),.106,.11,band);
    }
    for(let i=0;i<n;i++){
      const l=bottom+(top-bottom)*i/n,u=bottom+(top-bottom)*(i+1)/n;
      beam(batch,p(a,-t,l),p(a,t,l),.13,.2,graphite);
      for(const sign of [-1,1]){
        beam(batch,p(a-.044,sign*t,l+.12),p(a-.044,-sign*t,u-.09),.093,.13,graphite);
        beam(batch,p(a-.04,sign*t,l),p(a-.04,sign*t,l+.54),.246,.24,iron);
      }
    }
    // Vertical service pipe outside the stair treads.
    for(const q of [-t-.18,-t+.19]){
      collar(batch,p(a-.17,q,bottom+1.22),p(a-.17,q,top-.37),.097,usedSteel,10);
      for(let h=bottom+2.26;h<top-.6;h+=5.68)collar(batch,p(a-.17,q,h),p(a-.17,q,h+.116),.156,band,10);
    }
    for(const s of [-length/2-.15,length/2+.15]){
      beam(batch,p(s,-t,top-.36),p(s,t,top-.36),.38,.61,iron);
      beam(batch,p(s,-t,top+.14),p(s,t,top+.14),.23,.22,band);
    }
  }
  const panels = cfg ? cfg.color ? [bottom + cfg.height * 0.42] : [] : [g + H * 0.49, g + H * 0.73];
  for (const y of panels) {
    const half = length * 0.32, q = width / 2 + 0.035;
    batch.quad(p(-half, q, y), p(half, q, y), p(half, q, y + 2.1), p(-half, q, y + 2.1), blue);
    for (let u = -half; u < half; u += 0.48) beam(batch, p(u, q - 0.04, y), p(u, q - 0.04, y + 2.1), 0.07, 0.06, cold);
  }
  if (f.crane && !cfg) {
    railing(batch, [p(-length / 2, width / 2, top), p(length / 2, width / 2, top)], rail);
    return;
  }
  const L = length / 2 + 0.18, W = width / 2 + 0.22, hi = top + (cfg?.capHeight ?? 2.78) - (f.openSkip ? 1.03 : 0);
  const paint = cfg?.color ? new Color(cfg.color) : lining;
  for (const v of [-W, W]) {
    sheetPanels(batch, (u, y, d) => p(u, v + Math.sign(v) * d, y), -L, L, () => top, () => hi, paint);
  }
  for (const u of [-L, L]) {
    sheetPanels(batch, (v, y, d) => p(u + Math.sign(u) * d, v, y), -W, W, () => top, () => hi, paint);
    roofs.face(p(u, -W, hi), p(u, 0, hi + 0.54), p(u, W, hi), cold);
  }
  const peak = v => hi + 0.57 * (1 - Math.abs(v) / W);
  cover(roofs, p, -L - 0.26, L + 0.26, -W - 0.15, 0, peak, roof);
  cover(roofs, p, -L - 0.26, L + 0.26, 0, W + 0.15, peak, roof);
}

function bleeder(batch, base, axis, r, height, armLength = r * 3.21) {
  const cap = lift(base, height);
  collar(batch, base, cap, r, flue);
  collar(batch, lift(cap, -0.24), lift(cap, -0.04), r + 0.13, band);
  const p = frame(cap[0], cap[2], ...axis);
  const lever = p(-0.35, 0, cap[1] + 0.19), counter = p(-armLength, 0, cap[1] + 0.89);
  collar(batch, p(0.09, 0.04, cap[1] + 0.12), p(-0.2, 0.04, cap[1] + 0.43), r + 0.04, iron);
  beam(batch, p(r * 1.46, 0, cap[1] - 0.48), lever, 0.22, 0.18, steel);
  beam(batch, lever, counter, 0.12, 0.16, band);
  collar(batch, lift(counter, -0.30), lift(counter, 0.04), r * 0.54, iron, 12);
  beam(batch, p(-0.11, 0, cap[1] + 0.42), p(-0.41, 0, cap[1] + 1.12), 0.065, 0.085, usedSteel);
}

const defaultProfile = [
  [0, 1.04], [0.18, 1.04], [0.24, 1.00], [0.385, 1.23], [0.438, 1.23],
  [0.719, 0.88], [0.77, 0.79], [0.812, 0.56], [0.86, 0.48],
];

function profileRadius(f, level) {
  const furnaceProfile = f.shellProfile ?? defaultProfile;
  const i = furnaceProfile.findIndex(([height]) => height > level);
  if (i < 0) return furnaceProfile.at(-1)[1];
  if (i === 0) return furnaceProfile[0][1];
  const [a, ra] = furnaceProfile[i - 1], [b, rb] = furnaceProfile[i];
  return ra + (rb - ra) * (level - a) / (b - a);
}

function cooling(batch, detail, f, g, r, H) {
  const levels = [0.105, 0.17, 0.24, 0.283, 0.331, 0.383, 0.437, 0.485, 0.54, 0.597, 0.652, 0.705, 0.761];
  const point = (y, offset, a) => radial(f.x, f.z, g + H * y, r * profileRadius(f, y) + offset, a);
  for (const [i, level] of levels.entries()) {
    const y = g + H * level;
    const radius = r * profileRadius(f, level);
    const width = i % 3 === 2 ? 0.34 : 0.122;
    const fill = i % 3 === 2 ? steel : band;
    shell(batch, f.x, f.z, y - width / 2, y + width / 2, radius + 0.085, radius + 0.085, fill, 32);
    if (i % 3 === 2) shell(batch, f.x, f.z, y + width / 2, y + width / 2 + 0.053,
      radius + 0.028, radius + 0.028, usedSteel, 32);
    for (let j = 0; j < 22; j++) {
      const a = (j + (i % 2) * 0.5) * TAU / 22;
      const face = point(level, 0.16, a);
      beam(detail, point(level, -0.10, a), face, 0.115, 0.19, usedSteel);
    }
  }

  const risers = f.hearth >= 9 ? 16 : 11;
  for (let k = 0; k < risers; k++) {
    const a = k * TAU / risers + 0.17;
    const fill = k % 4 === 0 ? cold : k % 3 === 0 ? rust : band;
    const offsets = [0.52, 0.82, 0.76, 0.98, 0.59, 0.30];
    const levels = [0.085, 0.224, 0.33, 0.437, 0.65, 0.766];
    const points = levels.map((y, i) => point(y, offsets[i], a));
    duct(batch, points, k % 4 === 0 ? 0.102 : 0.079, fill, 6);
    for (const level of [0.218, 0.31, 0.44, 0.57, 0.71]) {
      const end = point(level + 0.01, 0.89, a), base = point(level, 0.04, a + 0.028);
      const knee = point(level, 0.63, a + 0.028);
      pipe(detail, [base, knee], 0.046, fill, 6);
      pipe(detail, [knee, end], 0.046, fill, 6);
      collar(detail, point(level, 0.09, a + 0.028), point(level, 0.26, a + 0.028), 0.09, iron, 6);
    }
  }
  for (const level of [0.319, 0.45, 0.612]) {
    const pts = Array.from({ length: 25 }, (_, i) => point(level, 0.67, i * TAU / 24));
    for (let i = 1; i < pts.length; i++) pipe(batch, [pts[i - 1], pts[i]], 0.17, i % 8 < 2 ? rust : band, 8);
  }
}

function coolingServices(batch, detail, f, g, at) {
  const r = f.hearth / 2, H = f.height;
  const [ux, uz] = furnaceAxis(f), azimuth = Math.atan2(uz, ux);
  // Keep the service risers clear of the runner at the open face of No. 2.
  for (const angle of [f.openSkip ? 0.18 : 0.47, 1.92, 3.62, 5.01]) {
    const t = azimuth + angle;
    const p = frame(f.x, f.z, Math.cos(t), Math.sin(t));
    const outer = (h, q, extra) => p(r * profileRadius(f, h) + extra, q, g + H * h);
    for (const [q, rise, fill] of [[-0.30, 0.612, cold], [0.18, 0.45, gasGrey]]) {
      const inlet = groundAt(at, outer(0.11, q, 1.16));
      const route = [lift(inlet, 0.31), outer(0.18, q, 1.13), outer(0.32, q, 1.13),
        outer(0.438, q, 1.11), outer(rise, q, 1.13), outer(rise, 0, 0.67)];
      duct(batch, route, q < 0 ? 0.192 : 0.156, fill, 8);
      const y = g + H * 0.31, distance = r * profileRadius(f, 0.31) + 1.15;
      const foot = p(distance, q, y - 1.05);
      collar(detail, foot, lift(foot, 0.23), 0.224, band, 10);
      for (const h of [0.176, 0.312, 0.45]) {
        beam(batch, outer(h, q, 0.48), outer(h, q, 1.33), 0.11, 0.15, steel);
      }
    }
    const q = 0.63, rise = g + H * 0.242;
    for (const [i, fill] of [galv, cold, yellow].entries()) {
      const side = q + 0.22 * i, foot = groundAt(at, p(r + 3.05, side, 0));
      const valveY = foot[1] + 1.28 + 0.38 * i;
      duct(detail, [lift(foot, 0.32), lift(foot, valveY - foot[1]), p(r + 1.76, side, valveY),
        p(r + 1.41, side, rise - 1.0 - i * 0.44), p(r + 0.60, side, rise - 1.0 - i * 0.44)],
      0.061 + 0.012 * i, fill, 8);
      const valve = frame(f.x, f.z, -Math.sin(t), Math.cos(t));
      blastValve(detail, detail, valve, side, -r - 2.37, valveY, 0.093, fill);
    }
    const drainStart = p(r + 1.54, -0.57, g + 0.76);
    const catchBasin = groundAt(at, p(r + 4.03, -0.57, 0));
    duct(detail, [outer(0.17, -0.57, 0.54), outer(0.17, -0.57, 1.47), lift(drainStart, 0.18)], 0.125, cold, 8);
    runner(detail, [drainStart, lift(catchBasin, 0.36), lift(groundAt(at, p(r + 4.03, -1.83, 0)), 0.31)], 0.46);
  }
}

function furnace(batch, roofs, detail, f, g, at) {
  const H = f.height, r = f.hearth / 2;
  // H includes the headframe. The furnace shell ends below the charge lock.
  const shoulder = chargeLevels(f,g).shoulder;
  const profile = (f.shellProfile ?? defaultProfile).filter(([y])=>g+H*y<shoulder).map(([y, radius]) => [g + H * y, r * radius]);
  profile.push([shoulder, r * profileRadius(f, (shoulder-g)/H)]);
  weatheredShell(batch, f.x, f.z, profile, new Color(f.color ?? '#5f5c57'), f.x * 0.16, 36, true);
  cooling(batch, detail, f, g, r, H);
  if (f.pipework) coolingServices(batch, detail, f, g, at);
  const p = frame(f.x, f.z, ...furnaceAxis(f));
  const [hs, hq] = (f.frameSpan ?? [r * 2.97, r * 3.16]).map(d => d / 2);
  const corners = (s, q, y) => [p(-s, -q, y), p(s, -q, y), p(s, q, y), p(-s, q, y)];
  const foot = corners(hs, hq, g).map(point => groundAt(at, point));
  const top = corners(hs, hq, g + H * 0.98);
  for (let i = 0; i < 4; i++) {
    const base = foot[i], head = top[i], dia = r * 0.163;
    beam(batch, lift(base, -0.24), lift(base, 0.79), dia + 0.92, dia + 0.92, concrete);
    beam(batch, lift(base, 0.45), head, dia, dia, steel);
    const end = lift(base, 0.54);
    for (const dir of [-1, 1]) {
      const x = dir * dia * 0.39;
      beam(batch, [end[0] + x, end[1], end[2]], [head[0] + x, head[1], head[2]], 0.11, dia + 0.025,
        i % 2 ? brace : band);
    }
  }

  let last = foot;
  const levels = f.levels ?? [0.28, 0.42, 0.56, 0.69, 0.80, 0.91];
  for (const [i, level] of levels.entries()) {
    const y = g + H * level, upper = corners(hs, hq, y);
    const hole = Math.min(hs - 0.56, hq - 0.56, r * profileRadius(f, level) + 0.70);
    const es = hs + (i % 3 === 1 ? 1.26 : 0.85), eq = hq + (i % 3 === 1 ? 1.26 : 0.85);
    const edge = corners(es, eq, y + 0.06);
    const inner = corners(hole, hole, y + 0.06);
    for(const dir of [-1,1]){
      batch.routes?.rect(p,-es,es,dir*hole,dir*eq,y+.06);
      const opening=dir>0&&(f.openSkip&&level>=f.topFloor?f.bridgeWidth/2+.23:f.crane&&i===levels.length-1?f.crane.width/2+.16:0);
      if(opening)for(const k of [-1,1])batch.routes?.rect(p,hole,es,k*opening,k*hole,y+.06);
      else batch.routes?.rect(p,dir*hole,dir*es,-hole,hole,y+.06);
    }
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      const a = upper[j], b = upper[k];
      // At the skip entry the two side decks end on headers flanking
      // the tracks. A full transverse girder here cuts through the skips.
      if (j===1 && f.crane && i===levels.length-1) {
        // Portal frame above the runway. The old X-brace bisected the bucket.
        for (const sign of [-1,1]) {
          const q = sign*(f.crane.width/2+0.16);
          beam(batch,p(hs,q,y-0.35),p(hs,sign*hq,y-0.35),0.41,0.69,steel);
          beam(batch,p(hs,q,y-0.35),p(hs,sign*hq,g+H*levels[i-1]),0.25,0.32,brace);
        }
        beam(batch,p(hs,-hq,y-0.11),p(hs,hq,y-0.11),0.43,0.28,steel);
      }
      if (j===1 && f.openSkip && level>=f.topFloor) {
        const slot = f.bridgeWidth/2+0.23;
        for (const sign of [-1,1]) {
          const innerQ = sign*slot, outerQ = sign*eq;
          beam(batch,p(hs,innerQ,y-0.33),p(hs,outerQ,y-0.33),0.41,0.69,steel);
          beam(batch,p(hole,innerQ,y-0.15),p(es,innerQ,y-0.15),0.23,0.29,steel);
          const corner = p(hole,sign*hole,y+0.06);
          batch.quad(corner,p(hole,innerQ,y+0.06),p(es,innerQ,y+0.06),p(es,outerQ,y+0.06),grate);
          railing(batch,[p(es,innerQ,y+0.06),p(hole,innerQ,y+0.06)],rail);
        }
        continue;
      }
      const overHoist = f.crane && i===levels.length-1;
      if (!(overHoist && j===1)) {
        beam(batch, lift(a, -0.33), lift(b, -0.33), 0.41, 0.69, i % 2 ? brace : steel);
        beam(batch, lift(a, -0.64), lift(b, -0.64), 0.53, 0.13, steel);
        const center = mix(a, b, 0.5);
        if (i !== 0 || j % 2 === 0) {
          const mid = mix(last[j], last[k], 0.5);
          // Terminate diagonal members above the lintel at bridge entries.
          const door=f.openSkip&&((j===2&&[1,5,6].includes(i))||(j===0&&(i===4||i===5)));
          const apex=door?lift(mid,2.49):mid;
          if(door){
            beam(batch,[a[0],apex[1],a[2]],[b[0],apex[1],b[2]],.23,.29,steel);
          }
          beam(batch, apex, a, 0.23, 0.29, brace);
          beam(batch, apex, b, 0.24, 0.26, steel);
          beam(batch, mid, center, 0.24, 0.27, steel);
        }
      }
      beam(batch, lift(edge[j], -0.13), lift(edge[k], -0.13), 0.24, 0.28, steel);
      const strips = Math.ceil(span(edge[j], edge[k]) / 0.26);
      for (let t = 0; t < strips; t++) {
        const u = t / strips, v = (t + 0.65) / strips;
        batch.quad(mix(inner[j], inner[k], u), mix(edge[j], edge[k], u),
          mix(edge[j], edge[k], v), mix(inner[j], inner[k], v), grate);
      }
      for (const t of [0.16, 0.39, 0.63, 0.86]) {
        const rim = mix(edge[j], edge[k], t), root = mix(inner[j], inner[k], t);
        beam(batch, lift(root, overHoist ? -0.28 : -0.64), lift(rim, -0.14), 0.19, 0.24, steel);
        beam(detail, lift(mix(a, b, t), overHoist ? -0.31 : -0.52), lift(mix(a, b, t), -0.14), 0.49, 0.11, band);
      }
    }
    const [accessPosition, accessQ] = f.access ?? [];
    const accessS=f.openSkip ? (i===4 ? 2.71 : 4.84) : accessPosition;
    const connects = f.accessTower && accessS !== undefined && H * level < f.accessTower.height - 0.3;
    const descent = f.crane && f.downcomer && i === levels.length - 1;
    for (let j = 0; j < 4; j++) {
      const a = edge[j], b = edge[(j+1)%4];
      const gate = connects && j === (accessQ > 0 ? 2 : 0);
      if (j===1 && ((f.openSkip && level>=f.topFloor) || (f.crane && i===levels.length-2))) {
        const gap = f.openSkip ? f.bridgeWidth/2+0.23 : f.crane.width/2;
        const walk=f.openSkip && i===levels.length-2;
        const start=f.openSkip && i===4 ? p(es,-6.06,y+0.06):a;
        railing(batch,[start,p(es,walk ? -f.bridgeWidth/2-1.55 : -gap,y+0.06)],rail);
        if(f.openSkip&&i===levels.length-1){
          railing(batch,[p(es,gap,y+.06),p(es,6.34,y+.06)],rail);
          railing(batch,[p(es,7.55,y+.06),b],rail);
        }else railing(batch,[p(es,gap,y+0.06),b],rail);
      } else if (f.openSkip && j===1 && i>=1 && i<=3) {
        if(i!==3) {
          railing(batch,[p(es,-6.06,y+0.06),b],rail);
          continue;
        }
        const gate=7.21;
        railing(batch,[p(es,-6.06,y+0.06),p(es,gate-0.66,y+0.06)],rail);
        railing(batch,[p(es,gate+0.66,y+0.06),b],rail);
      } else if (f.openSkip && i >= levels.length-2 && j === 3) {
        // Both walks leave from the face diametrically opposite the skip.
        railing(batch,[a,p(-es,5.72,y+0.06)],rail);
        railing(batch,[p(-es,3.88,y+0.06),b],rail);
      } else if (f.crane && i === 3 && j === 1) {
        const center = 0.5+(f.crane.width/2+1.75)/(2*eq);
        const gap = 0.56/(2*eq);
        railing(batch,[a,mix(a,b,center-gap)],rail);
        railing(batch,[mix(a,b,center+gap),b],rail);
      } else if(f.openSkip&&j===0&&(i===3||i===4)){
        // The uptake galleries are skewed five degrees from the furnace frame.
        const gaps=i===3?[-2.56,6.12]:[-3.43];
        let left=a;
        for(const s of gaps){
          railing(batch,[left,p(s-.63,-eq,y+.06)],rail);
          left=p(s+.63,-eq,y+.06);
        }
        railing(batch,[left,b],rail);
      } else if(i===levels.length-1&&j===0){
        const slot=f.openSkip ? 6.92 : -hs+1.94;
        railing(batch,[a,p(slot-.59,-eq,y+.06)],rail);
        railing(batch,[p(slot+.59,-eq,y+.06),b],rail);
      } else if (gate || (descent && j === 2)) {
        const center = gate ? 0.5 + (j === 0 ? 1 : -1) * accessS / (2 * es) : 0.5 + .46 / (2 * es);
        const gap = 0.89 / span(a,b);
        railing(batch,[a,mix(a,b,center-gap)],rail);
        railing(batch,[mix(a,b,center+gap),b],rail);
      } else railing(batch,[a,b],rail);
    }
    last = upper;
  }
  // The side platforms carry small control rooms and the ends of the bypass pipes.
  for (const [i, level] of [0.403, 0.642, 0.766].entries()) {
    const y = g + H * level;
    const q = hq - 0.46;
    const s = -hs + (i === 1 ? 0.78 : 1.58);
    slab(batch, p, s - 0.94, s + 1.34, q - 1.30, q + 0.52, y, grate, 0.26);
    for (const side of [-1, 1]) sheetPanels(batch, (u, v, d) => p(u, q + side * (0.87 + d), v),
      s - 0.92, s + 1.2, () => y, () => y + r * 0.43, i === 1 ? blue : lining, i);
    for (const u of [s - 0.92, s + 1.2]) {
      batch.quad(p(u, q - 0.87, y), p(u, q + 0.87, y),
        p(u, q + 0.87, y + r * 0.43), p(u, q - 0.87, y + r * 0.43), band);
    }
    cover(roofs, p, s - 1.01, s + 1.27, q - 0.95, q + 0.95, () => y + r * 0.43, roof);
  }
  for (const [lo, hi, span] of f.shaftScreens ?? []) {
    const screen = hs - 0.49, shield = soot.clone().lerp(steel, 0.26);
    const y0 = g + H * lo, y1 = g + H * hi;
    sheetPanels(batch, (q, y, d) => p(screen + d, q, y), -hq * span, hq * span,
      () => y0, () => y1, shield, lo);
    for (const y of [y0 + 0.16, y1 - 0.15]) {
      beam(batch, p(screen + 0.14, -hq * span, y), p(screen + 0.14, hq * span, y), 0.14, 0.15, band);
    }
  }
  throatHouse(batch, roofs, detail, f, p, g, hs, hq);
  if (f.crane) furnaceAnnex(batch, roofs, f, p, g, hs, hq);
  if (f.openSkip) {
    shaftGalleries(batch, detail, p, f, g, hs, hq);
    const pit = at(...f.skip) + 0.77;
    const incline = (g + H*f.skipLanding - pit)/(Math.hypot(f.skip[0]-f.x, f.skip[1]-f.z) - 1.31*r);
    const railHeight = s => H*f.skipLanding - (s-1.31*r)*incline;
    skipSideStages(batch, detail, f, p, g, railHeight);
    furnaceReturns(batch,f,p,g);
    upperWorks(batch, roofs, f, p, g, hs, hq, railHeight);
  }
}

// Reconstructed elevations, in metres. A load must clear the receiving rim
// before it can discharge. Valve / gas collector height is independent of it.
function chargeLevels(f,g) {
  if (f.crane) {
    const rim = g+f.crane.deck+0.68;
    return {rim, shoulder:rim-3.72};
  }
  const rim = g+f.height*f.skipLanding-1.14;
  return {rim, shoulder:rim-3.68};
}

function throatHouse(batch, roofs, detail, f, p, g, hs, hq) {
  const H = f.height, r = f.hearth / 2, large = r >= 4.5;
  const head = g + H;
  const [length, width, height] = f.topHouse ?? [r * 2.8, r * 2.45, H * 0.101];
  const s0 = -length / 2, s1 = length / 2, q0 = -width / 2, q1 = width / 2;
  const floor = g + H * (f.topFloor ?? 0.862), eave = floor + height + H * 0.035;
  const peak = q => eave + r * 0.27 * (1 - Math.abs(q / q1));
  const cream = new Color(f.house ?? (large ? '#b0a58f' : '#a99981'));
  const coverBottom = eave - height;
  if (!f.crane || f.boxedTop) {
    for (const q of [q0, q1]) {
      const sign = Math.sign(q);
      for (const s of [s0, s0 + length * 0.48, s1]) {
        beam(batch, p(s, q, floor - 0.8), p(s, q, peak(q)), r * 0.084, r * 0.086, steel);
        beam(batch, p(s, q, floor + 0.8), p(s + 0.8, q, floor + 2.1), 0.19, 0.27, brace);
      }
      sheetPanels(batch, (u, y, d) => p(u, q + sign * d, y),
        s0, s1, () => coverBottom, () => peak(q), sign > 0 ? cream : cream.clone().lerp(blue, 0.29), sign);
      beam(batch, p(s0, q, coverBottom), p(s1, q, coverBottom), 0.27, 0.42, band);
      beam(batch, p(s0 - 0.44, q, eave), p(s1 + 0.44, q, eave), 0.26, 0.38, steel);
    }
    for (const s of [s0, s1]) {
      const sign = Math.sign(s);
      const gap = f.crane && sign > 0 ? f.crane.width / 2 : f.skip && sign > 0
        ? Math.min(q1 - 0.36, (f.bridgeWidth ?? r * 0.84) / 2 + 0.26) : 0;
      const edge = gap ? [q0, -gap, 0, gap, q1] : [q0, 0, q1];
      for (let i = 1; i < edge.length; i++) {
        const a = edge[i - 1], b = edge[i];
        sheetPanels(batch, (u, y, d) => p(s + sign * d, u, y), a, b,
          () => gap && a>=-gap && b<=gap ? (f.crane ? g+f.crane.deck+5.96 : eave-0.08) : coverBottom, peak, cream, s);
        beam(roofs, p(s, a, peak(a)), p(s, b, peak(b)), 0.18, 0.19, steel);
      }
    }
    for (const [a,b] of [[q0-0.33,0],[0,q1+0.33]]) {
      cover(roofs,p,s0-0.42,s1+0.38,a,b,peak,roof);
    }
  }
  const {rim,shoulder} = chargeLevels(f,g);
  const bell = r*0.47, lip = bell*1.05;
  const topRadius = r*profileRadius(f, (shoulder-g)/H);
  // Two enclosed bells below an open receiver. Only the skip furnace
  // has a rotary distributor, below the common funnel for both tracks.
  const casing = (lo,hi,ra,rb,fill) => shell(batch,f.x,f.z,lo,hi,ra,rb,fill,24);
  casing(shoulder,rim-2.28,topRadius,bell*0.78,band);
  casing(rim-2.28,rim-1.44,bell*0.78,bell*0.52,rust);
  casing(rim-1.44,rim-1.18,bell*0.52,bell*0.52,steel);
  if (f.openSkip) casing(rim-1.43,rim-1.22,bell*0.62,bell*0.62,usedSteel);
  casing(rim-1.18,rim,bell*0.52,lip,band);
  casing(rim-1.18,rim,bell*0.46,lip-0.1,iron);
  casing(rim-0.14,rim,lip+0.06,lip+0.06,steel);
  disc(batch,f.x,f.z,rim-1.18,bell*0.46,soot,24);
  for (const [y,rad] of [[rim-2.82,bell*0.83],[rim-1.95,bell*0.62]]) {
    casing(y,y+0.57,rad,rad*0.19,steel);
    disc(batch,f.x,f.z,y,rad,iron,24);
  }
  if (f.openSkip) {
    const terminal = r*1.31, landing = g+H*f.skipLanding;
    // The two skip mouths feed one receiver. The last rails turn upwards
    // behind the tipping edge, leaving the gravity chutes unobstructed.
    for (const sign of [-1,1]) {
      const q = sign*f.bridgeWidth*0.24;
      for (const offset of [-0.67,0.67]) {
        const a = p(terminal,q+offset,landing+0.19);
        const b = p(terminal-1.41,q+offset,landing+1.99);
        const c = p(terminal-1.69,q+offset,landing+2.92);
        beam(batch,a,b,0.11,0.17,cold);
        beam(batch,b,c,0.12,0.18,cold);
        beam(batch,p(terminal,q+offset,landing-0.22),b,0.16,0.23,brace);
      }
      const top = p(terminal-1.49,q,landing+2.15), end = p(1.26,q*0.57,rim+0.26);
      runner(batch,[top,end],1.04);
      beam(batch,p(terminal,q,landing-0.22),lift(top,-0.19),0.25,0.26,steel);
    }
  }
  const shelf = head + 1.75, valveQ = q0 - 0.64;
  grating(batch, p, -hs, hs, valveQ - 0.83, valveQ + 0.36, shelf);
  const ladderS=f.openSkip ? 6.92 : -hs+1.94, edge=-hq-.85;
  const outer=Math.min(edge,valveQ-.83);
  railing(batch,[p(-hs,valveQ-.87,shelf),p(ladderS-.59,valveQ-.87,shelf)],rail);
  railing(batch,[p(ladderS+.59,valveQ-.87,shelf),p(hs,valveQ-.87,shelf)],rail);
  grating(batch,p,ladderS-.59,ladderS+.59,outer,valveQ-.83,shelf);
  for (const s of [-hs + 0.65, 0, hs - 0.63]) {
    beam(batch, p(s, -hq + 0.42, floor - 0.13), p(s, valveQ, shelf + 0.14), 0.32, 0.32, steel);
  }
  stageLadder(batch,detail,(s,q,y)=>p(ladderS+s,outer-q,y),g+H*f.levels.at(-1)+.06,shelf);
}

function pairedRisers(batch, f, p, axis, g, head, H, r) {
  const crown = p(r * 1.7, 0, head + 1.9);
  const mergedR = r * 0.188;
  for (const dir of [-1, 1]) {
    const offset = dir * r * 1.63;
    const low = p(-r * 0.12, offset, g + H * 0.844);
    const fill = dir > 0 ? lining.clone().lerp(band, 0.57) : flue;
    for (const along of [-1, 1]) {
      const lip = p(along * r * 0.43, dir * r * 0.58, g + H * (along < 0 ? 0.75 : 0.783));
      const heel = p(along * r * 0.79, offset * 0.87, g + H * 0.803);
      const radius = r * 0.114;
      duct(batch, [lip, heel, low], radius, fill, 12);
      collar(batch, mix(lip, heel, 0.37), mix(lip, heel, 0.46), radius + 0.10, steel, 12);
    }
    const high = p(-r * 0.12, offset, head + 1.91);
    pipe(batch, [low, high], mergedR, fill, 16);
    for (const level of [0.866, 0.917, 0.962]) {
      const y = g + H * level;
      collar(batch, p(-r * 0.12, offset, y), p(-r * 0.12, offset, y + 0.19), mergedR + 0.10, iron);
    }
    duct(batch, [high, p(r * 0.71, offset, head + 2.31), crown], mergedR, band, 14);
    bleeder(batch, high, axis, r * 0.103, 0.50 * r);
  }
  if (f.hearth >= 9) bleeder(batch, crown, axis, r * 0.104, r * 0.50);
  return crown;
}

function forkedRisers(batch, p, axis, head, r) {
  const width = r * 1.39, radius = r * 0.26;
  const crown = p(-0.81, 0, head - 0.78);
  const oxidized = new Color('#865c46');
  for (const side of [-1, 1]) {
    const q = side * width;
    const start = p(-0.38, q * 0.58, head - 15.2);
    const shoulder = p(-0.88, q, head - 12.25), knee = p(-0.91, q * 0.49, head - 7.0);
    duct(batch, [start, shoulder, knee, lift(crown, -3.55)], radius, oxidized, 18);
    collar(batch, shoulder, mix(shoulder, knee, 0.16), radius + 0.15, band);
    beam(batch, p(-0.16, q, head - 11.3), p(-0.16, q, head + 1.45), 0.39, 0.38, steel);
    const valve = p(0.22, q, head + 1.3);
    pipe(batch, [p(0.13, q, head - 9.7), valve], 0.29, brace, 14);
    bleeder(batch, valve, axis, 0.28, 2.25);
  }
  collar(batch, lift(crown, -4.2), lift(crown, 0.35), radius * 1.22, rust, 18);
  bleeder(batch, crown, axis, 0.40, 3.5);
  walkway(batch, p(-0.21, -width - 0.63, head + 0.63), p(-0.21, width + 0.63, head + 0.63), 1.05, grate);
  beam(batch, p(-0.22, -width, head + 0.06), p(-0.22, width, head + 0.06), 0.34, 0.44, steel);
  return crown;
}

// Two mirrored collector trees over the throat. The near fork is
// seen end-on from the approach to the iron and slag tracks.
// The uptake on the skip side bends around the outside of both tracks.
// Seen from below, the two elbows sit to the right of the stair tower.
function skipUptake(batch,f,g,outlet,paint) {
  const frameAt=frame(f.x,f.z,...furnaceAxis(f));
  const p=(s,q,h)=>frameAt(s,q,g+h), dia=f.pipework.diameters;
  const arm=dia.uptake/2, barrel=dia.pair/2;
  const tone=paint.clone().lerp(steel,.28);
  // Rear pair on the stove side of the haul ropes. The outer elbow is
  // directly over the top of the four service stages in the 2007 low view.
  const T=p(8.14,10.14,47.81);
  const take=(a,r)=>formedDuct(batch,a.map(v=>p(...v)),r,tone,20,2.25);
  take([[-2.41,1.87,43.08],[-2.41,4.16,43.08],[4.84,5.39,44.02],
    [4.84,10.14,44.02],[4.84,10.14,45.48],[8.14,10.14,47.81]],arm);
  take([[2.41,1.87,43.08],[4.24,4.98,42.33],[12.72,5.33,41.31],
    [12.72,9.7,40.91],[12.72,9.7,45.66],[8.14,10.14,47.81]],arm);
  for(const h of [41.47,43.68,43.86,45.1])
    collar(batch,p(12.72,9.7,h),p(12.72,9.7,h+.078),arm+.063,scaledSteel,18);
  formedDuct(batch,[T,p(8.14,10.14,57.18),p(7.63,8.16,59.45),
    p(4.84,4.91,60.37),p(1.95,-1.84,60.19),outlet],barrel,tone,22,1.84);
  for(const h of [48.13,53.56,56.31])
    collar(batch,p(8.14,10.14,h),p(8.14,10.14,h+.084),barrel+.04,scaledSteel,22);
  // The narrow line on the outside cheek and its straps are visible in silhouette.
  const valve=p(9.87,9.64,57.74);
  formedDuct(batch,[p(11.5,9.4,46.13),p(10.2,10.04,47.25),
    p(9.96,10.35,53.6),valve],.185,band,10);
  bleeder(batch,valve,furnaceAxis(f),.31,1.65,.86);
  for(const h of [47.22,51.81,55.55])
    beam(batch,p(9.19,10.1,h),p(10.26,10.44,h),.11,.14,iron);
  for(const q of [8.46,11.83]){
    for(const s of [6.49,10.65]){
      beam(batch,p(s,q,45.15),p(s,q,57.33),.21,.24,steel);
      beam(batch,p(s,8.03,49.08),p(s,q,52.65),.18,.22,iron);
      beam(batch,p(s,8.36,54.18),p(s,q,56.55),.22,.25,brace);
    }
    for(const h of [51.36,56.75])beam(batch,p(5.83,q,h),p(11.02,q,h),.25,.38,iron);
  }
  // The hood covers only the far elbow, leaving a clear opening at the riser.
  const h=56.99;
  for(const [a,b,c,d]of [[5.89,6.79,7.71,12.23],[9.52,11.14,7.71,12.23],
      [6.79,9.52,7.71,8.75],[6.79,9.52,11.53,12.23]])
    slab(batch,p,a,b,c,d,h,grate,.21);
  deckEdge(batch,[p(5.89,7.71,h),p(5.89,12.23,h),p(9.54,12.23,h)],band);
  deckEdge(batch,[p(11.03,12.23,h),p(11.14,12.23,h),p(11.14,9.95,h)],band);
  for(const s of [5.91,11.09]) {
    for(const q of [7.83,12.04])beam(batch,p(s,q,56.6),p(s,q,60.4),.15,.18,iron);
    beam(batch,p(s,7.81,60.15),p(s,12.18,60.4),.24,.39,steel);
    beam(batch,p(s,10.84,56.69),p(s,12.11,54.79),.17,.22,steel);
  }
  // Roof walkway with the elbow entering from below and leaving on the furnace face.
  slab(batch,p,5.67,11.31,7.49,12.37,60.68,grate,.32);
  deckEdge(batch,[p(5.69,7.5,60.68),p(5.69,8.21,60.68)],band);
  deckEdge(batch,[p(5.69,9.28,60.68),p(5.69,12.35,60.68),
    p(9.54,12.35,60.68)],band);
  deckEdge(batch,[p(11.03,12.35,60.68),p(11.28,12.35,60.68),p(11.28,7.5,60.68)],band);
  stageLadder(batch,batch,(u,v,h)=>p(10.12+u,12.32+v,h),56.99,60.68);
  for(const s of [6.08,10.8]){
    beam(batch,p(s,10.9,56.49),p(s,12.12,56.49),.2,.21,steel);
    beam(batch,p(s,8.18,56.49),p(s,8.18,53.65),.22,.23,steel);
  }
  const bottom=f.height*f.levels.at(-1)+.06;
  grating(batch,p,4.28,10.9,6.36,8.85,bottom);
  deckEdge(batch,[p(5.51,8.83,bottom),p(10.25,8.83,bottom)],band);
  grating(batch,p,10.9,11.92,7.04,9.94,bottom);
  deckEdge(batch,[p(11.91,8.76,bottom),p(11.91,7.04,bottom),p(10.79,7.04,bottom)],band);
  grating(batch,p,11.14,11.92,8.67,9.94,h);
  stageLadder(batch,batch,(u,v,h)=>p(11.92+v,9.34+u,h),bottom,h);
  formedDuct(batch,[p(10.62,10.19,27.16),p(10.61,10.19,34.96),
    p(12.18,9.97,35.43),p(12.18,9.97,45.01),p(10.68,10.9,46.13),p(10.68,10.9,53.77)],.134,usedSteel,10);
  for(const h of [38.16,42.13,44.18,48.37,52.7]){
    const s=h>45?10.68:12.18;
    beam(batch,p(s,8.41,h),p(s,h>45?10.94:10.24,h),.12,.13,steel);
  }
}

// Foreground of the rail-side photograph. Small returns at the fork,
// a separate screened landing and a diagonal stair up to the valve stage.
function collectorStages(batch, f, p, g) {
  const P=(s,q,h)=>p(s,q,g+h);
  const low=42.35, mid=52.14, high=60.89;
  const faded=new Color('#ab9470');
  for(const [h,a,b,outer,inner] of [[low,-1.58,4.27,-15.44,-10.45],
    [mid,-4.49,8.23,-12.01,-9.55],[high,-1.44,4.08,-15.03,-13.57]]){
    grating(batch,P,a,b,outer,inner,h);
    for (const q of [outer,inner]) {
      beam(batch,P(a,q,h-0.29),P(b,q,h-0.29),0.24,0.49,steel);
      for(const s of [a+0.28,b-0.28])
        beam(batch,P(s,inner+0.11,h-2.38),P(s,q,h-0.18),0.21,0.24,iron);
    }
    const line=[P(a,outer,h),P(b,outer,h),P(b,inner,h)];
    if(h===low) line.unshift(P(a,-11.79,h));
    else line.unshift(P(a,inner,h));
    deckEdge(batch,line,h===low?faded:band);
    if (h===mid) {
      for (const [s,t] of [[a,-0.33],[3.1,b]]) {
        sheetPanels(batch,(u,y,v)=>P(u,outer-v,y),s,t,()=>mid-1.63,()=>mid-0.17,steel);
        beam(batch,P(s,outer,mid-1.62),P(t,outer,mid-1.62),0.24,0.25,iron);
        beam(batch,P(s,outer,mid-1.62),P(s,inner,mid-2.77),0.25,0.25,brace);
      }
    }
  }
  for(const s of [-1.38,4.12]){
    beam(batch,P(s,-10.68,low-2.33),P(s,-10.68,high-0.11),0.23,0.25,steel);
    for(const h of [low,mid,high]){
      beam(batch,P(s,-8.24,h-0.32),P(s,h===mid?-12:-15,h-0.32),0.24,0.34,iron);
      beam(batch,P(s,-8.24,h-2.08),P(s,-10.77,h-0.42),0.16,0.22,brace);
    }
  }
  // Leave the centre clear where the two small bleeders break through.
  grating(batch,P,-1.45,-0.51,-13.57,-10.47,high);
  grating(batch,P,1.97,2.98,-13.57,-10.47,high);
  grating(batch,P,-1.52,4.24,-10.47,-9.29,high);
  for(const s of [-1.45,2.97])
    deckEdge(batch,[P(s,-13.57,high),P(s,-10.47,high)],band);
  stairFlight(batch,P(7.16,-11.32,mid),P(4.24,-11.32,55.52),0.99);
  grating(batch,P,3.37,4.3,-11.95,-9.58,55.52);
  beam(batch,P(3.1,-10.58,54.37),P(4.16,-11.92,55.38),0.19,0.18,steel);
  stageLadder(batch,batch,(u,d,h)=>P(4.26+d,-10.05+u,h),55.52,high);
  // Short outward stair seen on the right of the fork, leading to the ring.
  const a=P(-1.55,-11.27,low), b=P(-3.71,-10.64,44.14);
  stairFlight(batch,a,b,0.93);
  grating(batch,P,-4.76,-3.70,-11.22,-10.08,44.14);
  serviceBridge(batch,[P(-4.23,-10.08,44.14),P(-4.23,-8.02,44.14)],1.06);
  beam(batch,P(-1.34,-10.77,low-0.61),lift(b,-0.24),0.2,0.21,brace);
  // Narrow lower galleries on either side of the ridge vent.
  for (const side of [-1,1]) {
    const lo=side<0?-7.51:4.68, hi=side<0?-2.67:7.02;
    const h=34.26;
    grating(batch,P,lo,hi,-14.30,-12.96,h);
    deckEdge(batch,[P(lo,-12.96,h),P(lo,-14.30,h),P(hi,-14.30,h),P(hi,-12.96,h)],faded);
    for(const s of [lo+0.27,hi-0.28]){
      beam(batch,P(s,-8.41,h-0.2),P(s,-14.25,h-0.2),0.19,0.31,iron);
      beam(batch,P(s,-8.46,h-2.7),P(s,-14.25,h-0.23),0.18,0.19,steel);
    }
    const s=side<0?hi-.65:lo+.65;
    stairFlight(batch,P(s,-12.96,h),P(s,-10.02,37.76),.96);
    serviceBridge(batch,[P(s,-10.02,37.76),P(s,side<0?-8.04:-8.86,37.76)],1.02);
  }
}

function twinCollectors(batch,f,p,g,axis) {
  const H=g+f.height, dia=f.pipework.diameters;
  const paint=new Color('#c2b298'), lip=new Color('#89785f');
  const crown=p(1.84,-12.72,H+0.94);
  skipUptake(batch,f,g,p(0,-5.9,H+1.18),paint);
  collectorStages(batch,f,p,g);
  {
    const side=-1, y=H-10.62, q=-13.46, s=1.79;
    const joint=p(s,q,y);
    for(const sign of [-1,1]) {
      const a=p(sign*2.2,side*1.6,H-14.84);
      // Return the near elbow inside the stair strings on the west face.
      const b=p(s+(sign>0 ? 4.01 : -5.83),q,H-16.73);
      const c=p(s+(sign>0 ? 3.68 : -4.55),q,y-3.82);
      const turn = sign<0 ? [p(-1.73,-11.63,H-16.73)] : [];
      formedDuct(batch,[a,...turn,b,c,joint],dia.uptake/2,paint,20,2.38);
      flangeRun(batch,b,c,dia.uptake/2,3.2);
      collar(batch,lift(b,0.27),lift(b,0.66),dia.uptake/2+0.12,lip,16);
    }
    const elbow=p(s,q,H-0.62);
    formedDuct(batch,[joint,elbow,crown],dia.pair/2,paint,24);
    for(const h of [y+.4,y+4.52,y+8.61])
      collar(batch,p(s,q,h),p(s,q,h+.057),dia.pair/2+.036,lip,24);
    // The junction has a full neck, not three open pipe ends.
    collar(batch,lift(joint,-.53),lift(joint,.42),dia.pair/2+.02,paint,24);
    const tap=p(s,q,H-2.42),valve=p(s+2.2,q*0.92,H+2.2);
    duct(batch,[tap,lift(valve,-2.24),valve],0.48,band,12);
    bleeder(batch,valve,axis,0.48,2.05,1.3);
    for(const h of [y-1.32,H-1.83]){
      beam(batch,p(s-2.36,side*7.5,h),p(s,q,h),0.29,0.38,steel);
      beam(batch,p(s+2.36,side*7.5,h),p(s,q,h),0.29,0.38,steel);
    }
  }
  duct(batch,[p(0,-5.9,H+1.18),crown],dia.pair/2,paint,18);
  bleeder(batch,crown,axis,0.53,2.17,1.37);
  return crown;
}

function collectorRisers(batch, f, g, p, axis) {
  if(f.openSkip) return twinCollectors(batch,f,p,g,axis);
  const H = f.height, head = g + H, r = f.hearth / 2;
  const { uptake, pair } = f.pipework.diameters;
  const compact = Boolean(f.crane);
  const spread = compact ? Math.max(f.crane.width/2+1.4, r*1.69) : r*(f.openSkip ? 1.32 : 1.42);
  const crown = compact ? p(-2.32, 0, head + 0.19) : p(5.4, 0, head + 2.38);
  const stem = compact ? -2.50 : -1.0;
  for (const side of [-1, 1]) {
    const q = side * spread;
    const merge = p(stem, q, head - (compact ? 9.2 : 4.38));
    const shoulder = p(stem, q, head + (compact ? -6.2 : 1.24));
    const upper = p(stem, q, head + (compact && f.boxedTop ? 4.40 : 1.80));
    const paint = compact ? redOxide : side > 0 ? gasGrey : gasGrey.clone().lerp(lining,0.24);
    for (const along of [-1, 1]) {
      const inletLevel = along < 0 ? 0.773 : compact ? 0.786 : 0.805;
      const mouth = p(along * r * 0.40, q * 0.23, g + H * inletLevel);
      const elbow = f.openSkip ? p(along*r*0.89,side*(f.frameSpan[0]/2+1.33),g+H*inletLevel+0.45)
        : p(along * r * 0.73, q * 0.76, Math.min(g + H * (inletLevel + 0.043), merge[1] - 1.15));
      const leg = f.openSkip ? p(along*r*0.76,side*(f.frameSpan[0]/2+1.33),merge[1]-0.8)
        : p(along * r * 0.57, q, merge[1] - 0.59);
      duct(batch, [mouth, elbow, leg, merge], uptake / 2, paint, 14);
      collar(batch, mix(mouth, elbow, 0.29), mix(mouth, elbow, 0.36), uptake / 2 + 0.11, band, 14);
    }
    const path = compact ? [merge, shoulder, p(stem, q * 0.51, head - 3.65), crown]
      : [merge, shoulder, p(1.65, q, head + 2.31), crown];
    duct(batch, path, pair / 2, paint, 18);
    collar(batch, lift(merge, -0.12), lift(merge, 0.12), pair / 2 + 0.13, band, 16);
    flangeRun(batch, merge, shoulder, pair / 2, 4);
    const takeoff = mix(merge, shoulder, compact ? 0.48 : 0.78);
    const reliefR = compact ? 0.39 : 0.58;
    duct(batch, [takeoff, p(stem - 1.28, q, takeoff[1] + 0.43), p(stem - 1.28, q, upper[1])],
      reliefR, paint, 12);
    const leverAxis = compact ? [-axis[1],axis[0]] : axis;
    bleeder(batch, p(stem - 1.28, q, upper[1]), leverAxis, reliefR, compact ? 2.25 : 2.1, compact ? 1.85 : 1.42);
    for (const h of [merge[1] - 1.3, shoulder[1] - 1.5]) {
      beam(batch, p(stem - 2.0, q * 0.77, h), p(stem + 1.78, q * 0.77, h), 0.26, 0.29, steel);
      beam(batch, p(stem - 1.88, q * 0.77, h), p(stem - 0.72, q, h + 0.68), 0.24, 0.23, band);
    }
  }
  const platformY = head + (compact && f.boxedTop ? 3.4 : 0.87);
  const s = stem-2.65;
  walkway(batch,p(s,-spread-0.77,platformY),p(s,spread+0.77,platformY),1.16,grate);
  beam(batch,p(s,-spread-0.72,platformY-0.28),p(s,spread+0.72,platformY-0.28),0.34,0.35,steel);
  for (const sign of [-1,1]) {
    const q = sign*spread;
    beam(batch,p(stem-1.28,q,platformY-0.27),p(s,q,platformY-0.27),0.25,0.26,steel);
    beam(batch,p(stem-1.28,q,platformY-2.41),p(s,q,platformY-0.29),0.18,0.19,brace);
    if (compact) {
      truss(batch,p(s,q,head-4.12),p(s,q,platformY-0.18),0.63,0.62,steel,1.6,0.13);
      beam(batch,p(s,q,head-3.3),p(s,q*0.49,platformY-0.27),0.16,0.18,brace);
    }
  }
  const valve = lift(crown, compact ? f.boxedTop ? 6.8 : 4.20 : 1.32);
  bleeder(batch,crown,compact ? [-axis[1],axis[0]] : axis,compact ? 0.45 : 0.55,
    valve[1]-crown[1],compact ? 1.85 : 1.76);
  return crown;
}

// The inclined gas main and the stair beside it share the saddles over the dust catcher.
function gasDescent(batch, p, upper, lower, run, radius, f, g, elbow, offset) {
  const along = (s, q, dy = 0) => {
    const t = (s - elbow) / (run - elbow);
    return p(s, q + offset * (1-t), upper[1] + (lower[1] - upper[1]) * t + dy);
  };
  const out = -radius - 0.79;
  const floor = g + f.height * f.levels.at(-1) + 0.06;
  const start = elbow + (run-elbow) * (upper[1] + 0.17 - floor) / (upper[1]-lower[1]);
  for (const s of [start + 0.29, 11.94, 14.48, run - 0.52]) {
    collar(batch, along(s - 0.09, 0), along(s + 0.09, 0), radius + 0.13, band);
    beam(batch, along(s, -radius + 0.1,-0.12), along(s, out - 0.6,-0.12), 0.18, 0.22, steel);
    beam(batch, along(s, -0.6, -0.94), along(s, out - 0.45,-0.12), 0.14, 0.15, brace);
  }
  // Leave the corner column clear and connect directly to the top grating.
  const side = frame(f.x,f.z,...furnaceAxis(f));
  const edge = f.frameSpan[1]/2 + 0.85;
  const head=along(start,out,.17), foot=along(run,out,.17);
  const [dx,dz]=direction(foot,head);
  const pad=[head[0]+dx*.91,floor,head[2]+dz*.91];
  serviceBridge(batch,[head,pad,side(-.46,edge+.94,floor),side(-.46,edge-.14,floor)],1.08);
  stairFlight(batch,foot,head,1.08);
  const y = lower[1] - 0.32, top = y + 9.6, s = run + 1.75;
  truss(batch, p(s, 0, y - 3.8), p(s, 0, top), 2.35, 2.25, steel, 2.6, 0.18);
  grating(batch, p, s - 1.62, s + 1.62, -1.58, 1.58, top);
  const landing=y+.49;
  grating(batch,p,s+1.06,s+2.43,out-.54,-.81,top);
  railing(batch, [p(s+1.06,out-.54,top),p(s+1.06,-1.58,top),p(s-1.62,-1.58,top),p(s-1.62,1.58,top),
    p(s+1.62,1.58,top),p(s+1.62,-.81,top),p(s+2.43,-.81,top)],rail);
  slab(batch,p,run,s+2.43,out-.54,out+.54,landing,grate);
  railing(batch,[p(run,out-.54,landing),p(s+2.43,out-.54,landing)],rail);
  railing(batch,[p(s+1.14,out+.54,landing),p(s+2.43,out+.54,landing)],rail);
  for(const q of [out-.54,out+.54])beam(batch,p(s+1,q,landing-1.48),p(s+2.43,q,landing-.14),.14,.18,steel);
  stageLadder(batch,batch,(u,v,h)=>p(s+2.43+v,out+u,h),landing,top);
  bleeder(batch, p(s, 0, top), direction(upper,lower), 0.30, 1.45);
}

// No. 2, seen above the two locomotives in the Chusovoy Retro photograph.
// The deck is on the gas side, opposite the apparent side in the river view.
// Keep the sloping duct between the uprights and the passage alongside it.
// End of the high bridge, viewed from the two ladle tracks. The short
// lifting post stands outboard of the tall post. The open space below
// the tip of the girder is bounded by a narrow vertical service column.
function offtakeDeck(batch, f, p, g, distance, mouth) {
  const foot=mouth[1]-5.1, floor=g+f.height*f.levels.at(-1)+0.06;
  const d=(s,q,h)=>p(distance+s,q,floor+h);
  const lo=foot-floor, inner=-4.1, edge=8.64, high=0.37;
  const upright=4.03, out=4.3;
  for (const q of [-2.65,2.65]) {
    const width=q<0?0.88:1.39;
    beam(batch,d(0,q,lo),d(0,q,high-0.26),width,width,steel);
    beam(batch,d(inner,q,high-1.29),d(edge,q,high-1.29),0.69,1.62,steel);
    for(const s of [inner,4.09])
      beam(batch,d(0,q,-5.05),d(s,q,-1.28),0.32,0.33,iron);
    for(const h of [lo+0.4,-7.1,-3.52])
      collar(batch,d(0,q,h-0.11),d(0,q,h+0.11),width*0.92,band,8);
  }
  // Across the top are unequal overhangs and a projecting trolley runway.
  for(const s of [inner,-1.5,0,2.35,upright,7.16,edge]){
    beam(batch,d(s,-4.29,high-0.32),d(s,6.06,high-0.32),0.25,0.4,iron);
    if(s>=0)beam(batch,d(s,2.65,high-1.94),d(s,5.68,high-0.32),0.18,0.18,brace);
  }
  for(const q of [-4.25,5.99])
    beam(batch,d(inner,q,high-0.30),d(edge,q,high-0.30),0.31,0.40,steel);
  slab(batch,d,inner,edge,-4.25,6.06,high,grate,0.22);
  deckEdge(batch,[d(inner,-2.17,high),d(inner,6.06,high),d(3.56,6.06,high)],band);
  deckEdge(batch,[d(4.64,6.06,high),d(6.46,6.06,high)],band);
  deckEdge(batch,[d(7.48,6.06,high),d(edge,6.06,high),d(edge,-4.25,high),d(2.14,-4.25,high)],band);
  deckEdge(batch,[d(1.16,-4.25,high),d(inner,-4.25,high),d(inner,-3.98,high)],band);
  // A single deep bridge. In the original view a second, lighter passage
  // with a short staircase runs several metres below the main truss.
  const start=8.88-distance;
  const bridge=(s,q,h)=>d(s,q-1.71*clamp((start+5.5-s)/2.4,0,1),
    h+high*clamp((s-start-3.1)/(inner-start-3.1),0,1));
  const nodes=[start,start+3.1,start+5.5,(start+5.5+inner)/2,inner];
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i];
    walkway(batch,bridge(a,-3.09,0),bridge(b,-3.09,0),1.74,grate);
    for(const q of [-3.88,-2.3]){
      const A=h=>bridge(a,q,h), B=h=>bridge(b,q,h);
      beam(batch,A(-1),B(-1),0.32,1.67,steel);
      beam(batch,A(-3.16),B(-3.16),0.38,0.44,steel);
      beam(batch,A(-3.16),A(-1.2),0.21,0.24,steel);
      beam(batch,A(i%2?-3.16:-1.31),B(i%2?-1.31:-3.16),0.19,0.24,brace);
    }
  }
  const lower=-7.27;
  for (const s of [start+3.91,start+5.6,-4.34,-0.84]) {
    for(const q of [-3.76,-2.45])
      beam(batch,d(s,q,lower-0.36),bridge(s,q,-3.28),0.115,0.13,band);
  }
  walkway(batch,d(start,-4.8,-5.16),d(start+1.1,-4.8,-5.16),1.27,grate);
  stairFlight(batch,d(start+3.32,-3.09,lower),d(start+1.1,-4.8,-5.16),1.24);
  walkway(batch,d(start+3.32,-3.09,lower),d(-0.76,-3.09,lower),1.32,grate);
  beam(batch,d(start+3.32,-3.09,lower-0.24),d(-0.76,-3.09,lower-0.24),0.52,0.39,steel);
  // Separate service ledges on the far side, reached by the same ladder.
  for (const [h,end] of [[lo+0.6,4.17],[-15.48,3.89],[lower,4.32],[-4.62,4.69],[-2.17,5.18]]){
    grating(batch,d,-0.84,end,-3.86,-1.8,h);
    for (const q of [-3.86,-1.8]) {
      beam(batch,d(0,q,h-0.16),d(end,q,h-0.16),0.18,0.24,steel);
      beam(batch,d(0,-2.65,Math.max(lo,h-1.48)),d(end-0.4,q,h-0.18),0.14,0.17,brace);
    }
    deckEdge(batch,[d(-0.84,-3.86,h),d(1.16,-3.86,h)],band);
    deckEdge(batch,[d(2.14,-3.86,h),d(end,-3.86,h),d(end,-1.8,h),d(-0.84,-1.8,h)],band);
    grating(batch,d,1.17,2.13,-4.25,-3.86,h);
  }
  stageLadder(batch,batch,(s,q,h)=>d(1.65+s,-4.25-q,h),lo+.60,high,[-15.48,lower,-4.62,-2.17]);
  for(const h of [-15.48,lower]){
    for(const q of [-2.65,2.65]){
      beam(batch,d(0,q,h-0.21),d(2.42,q,h-0.21),0.29,0.38,steel);
      beam(batch,d(0,q,h-2.63),d(2.42,q,h-0.39),0.18,0.25,brace);
    }
    beam(batch,d(2.42,-2.65,h-0.21),d(2.42,out,h-0.21),0.35,0.38,steel);
  }

  // Outboard stringers, bracing underneath and a slender inspection run
  // against the flank of the downcomer. The two posts remain visible separately.
  for(const q of [-2.89,2.95]){
    for(const h of [lo+.14,lo+4.69,-15.48,-11.32,-7.3,-4.12]){
      const top=Math.min(-2.27,h+3.76);
      if(top<h+.46)continue;
      beam(batch,d(.21,q,h),d(3.84,q,top),.11,.15,steel);
      beam(batch,d(3.84,q,h),d(.21,q,top),.13,.14,iron);
      beam(batch,d(.11,q,h),d(3.92,q,h),.19,.24,iron);
    }
    beam(batch,d(3.88,q,lo-.15),d(3.88,q,-1.42),.18,.23,steel);
    beam(batch,d(3.88,q,lo-.15),d(1.88,q,lo-3.96),.31,.34,iron);
  }
  for(const v of [2.82,3.32]){
    formedDuct(batch,[d(.45,v,lo-2.64),d(1.43,v,lo-.39),d(1.43,v,lo+6.29),
      d(.98,v,-14),d(.98,v,-8.78),d(1.26,v,-5.23),d(1.26,v,-2.1)],.142,band,9);
  }
  for(const z of [lo+.24,-20.13,-16.53,-11.32,-7.3,-4.12]){
    beam(batch,d(3.87,-2.81,z),d(3.87,3.76,z),.18,.24,steel);
    beam(batch,d(1.34,2.79,z),d(1.34,4.21,z),.17,.2,iron);
  }
  for(const s of [1.54,3.28]){
    beam(batch,d(s,-2.87,lo-.3),d(s,-2.87,lo+5.29),.16,.18,iron);
    beam(batch,d(s,-2.87,lo+5.19),d(s,2.7,lo+5.19),.21,.24,iron);
  }
  // Stairs on the free face of the separator. The original diagonal cut
  // through both platforms, the bracing and the centre of the return flight.
  const land=[lo+.53,(lo+.53-19.54)/2,-19.54,-15.48,-10.89,lower];
  for(let i=0;i<land.length;i++){
    const h=land[i], side=i%2?-1:1, q=2.38*side;
    const inside=i===3?3.89:i===5?4.32:5.26, end=7.59;
    if(i){
      const s=i%2?5.92:7;
      stairFlight(batch,d(s,-q,land[i-1]),d(s,q,h),.94,steel);
    }
    if(side<0){
      grating(batch,d,inside,end,-3.77,q,h);
      deckEdge(batch,[d(inside,-3.77,h),d(end,-3.77,h),d(end,q,h)],band);
      if(i===1)deckEdge(batch,[d(inside,q,h),d(inside,-3.77,h)],band);
    }else{
      const reach=[7.83,0,6.22,0,5.08][i];
      grating(batch,d,5.26,end,q,2.92,h);
      if(reach<end)grating(batch,d,reach,end,2.92,4.17,h);
      if(i)deckEdge(batch,[d(reach,4.17,h),d(end,4.17,h),d(end,q,h)],band);
    }
    beam(batch,d(3.88,side*2.91,h-.24),d(end,side*2.91,h-.24),.21,.33,iron);
    beam(batch,d(3.88,side*2.91,h-2.31),d(end,side*2.91,h-.36),.21,.23,steel);
  }
  // The outboard landings are over the side of the separator. Carry the
  // return to a separate braced bent, clear of its two circular platforms.
  const base=g-floor;
  for(const s of [1.96,5.67]){
    for(const q of [5.83,7.49]){
      beam(batch,d(s,q,base-.45),d(s,q,base+.58),.91,.91,concrete);
      beam(batch,d(s,q,base+.53),d(s,q,lo+.26),.34,.39,iron);
    }
    for(let i=0;i<5;i++){
      const h=base+.51+(lo-base-.51)*i/5, y=base+.51+(lo-base-.51)*(i+1)/5;
      beam(batch,d(s,5.83,h),d(s,7.49,y),.14,.16,band);
      beam(batch,d(s,5.83,y),d(s,7.49,y),.17,.19,steel);
    }
    beam(batch,d(s,7.49,lo-2.37),d(s,4.54,lo+.17),.24,.26,iron);
    beam(batch,d(s,3.16,lo+.04),d(s,7.69,lo+.04),.31,.44,steel);
  }
  for(const q of [5.83,7.49]){
    for(let i=0;i<5;i++){
      const h=base+.51+(lo-base-.51)*i/5, y=base+.51+(lo-base-.51)*(i+1)/5;
      for(const v of [1.96,5.67])beam(batch,d(v,q,h),d(v<3?5.67:1.96,q,y),.14,.19,iron);
      beam(batch,d(1.96,q,y-.18),d(5.67,q,y-.18),.26,.34,steel);
    }
  }
  for(const a of [2.66,3.13]){
    collar(batch,d(a,7.35,base+.21),d(a,7.35,lo-.23),.138,band,10);
    for(const t of [.36,.58,.81]){
      const h=base+(lo-base)*t;
      collar(batch,d(a,7.35,h),d(a,7.35,h+.16),.183,iron,12);
    }
  }
  // The thin service riser drops to the outer shoulder of the dust catcher.
  const root=d(upright,out,lo-2.19);
  duct(batch,[d(1.73,2.22,lo-3.81),d(upright,out,lo-3.81),root,
    d(upright,out,high-0.65)],.611,lining,16);
  for(const h of [lo+0.9,-19.3,-13.53,-7.26,-4.37])
    collar(batch,d(upright,out,h),d(upright,out,h+.17),.697,iron,16);
  for(const q of [3.26,5.38]){
    beam(batch,d(2.46,q,lo+0.18),d(2.46,q,high-0.35),0.19,0.19,steel);
    for(const h of [lo+0.52,-19.54,-15.48,-11.18,lower,-4.44]){
      beam(batch,d(0,2.65,h-0.22),d(2.46,q,h-0.22),0.22,0.25,iron);
      beam(batch,d(2.46,q,h-0.18),d(4.43,q,h-0.18),0.14,0.17,band);
    }
  }
  const stages=[[lo+0.53,7.83],[-19.54,6.22],[-15.48,5.10],[-10.89,5.08],[-7.27,5.47],[-4.60,5.23],[-2.15,5.23]];
  for(const [h,end] of stages){
    // The deck wraps around the vertical pipe, leaving a clear hole.
    grating(batch,d,1.44,3.31,2.92,6.06,h);
    grating(batch,d,3.31,4.75,2.92,3.59,h);
    grating(batch,d,3.31,4.75,5.01,6.06,h);
    grating(batch,d,4.75,end,2.92,6.06,h);
    for(const q of [2.96,6.02]){
      beam(batch,d(1.48,q,h-0.2),d(end,q,h-0.2),0.22,0.28,steel);
      beam(batch,d(2.46,q<4?3.26:5.02,h-(h>=-4.60&&q>4?.45:1.84)),d(end-0.49,q,h-0.24),0.17,0.21,brace);
    }
    deckEdge(batch,[d(1.45,2.92,h),d(1.45,6.06,h),d(2.68,6.06,h)],band);
    if(h===stages[0][0]||h===-19.54||h===-10.89){
      deckEdge(batch,[d(3.71,6.06,h),d(end,6.06,h),d(end,end>7.59?2.92:4.17,h)],band);
      deckEdge(batch,[d(1.45,2.92,h),d(Math.min(5.26,end),2.92,h)],band);
    }else if(h===-2.15){
      deckEdge(batch,[d(3.71,6.06,h),d(end,6.06,h)],band);
      deckEdge(batch,[d(end,4.24,h),d(end,2.92,h),d(1.45,2.92,h)],band);
    }else deckEdge(batch,[d(3.71,6.06,h),d(end,6.06,h),d(end,2.92,h),d(1.45,2.92,h)],band);
  }
  stageLadder(batch,batch,(s,q,h)=>d(3.18+s,6.06+q,h),stages[0][0],-2.15,[-19.54,-15.48,-10.89,-7.27,-4.60]);
  // The last landing continues onto the cantilever with a clear gate at both ends.
  grating(batch,d,5.23,10.61,4.24,6.06,-2.15);
  deckEdge(batch,[d(5.23,6.06,-2.15),d(6.46,6.06,-2.15)],band);
  deckEdge(batch,[d(7.48,6.06,-2.15),d(10.61,6.06,-2.15),
    d(10.61,4.24,-2.15),d(5.23,4.24,-2.15)],band);
  for(const s of [6.15,9.4])for(const q of [4.36,6.09])
    beam(batch,d(s,q,-2.33),d(s,q,high-0.37),0.17,0.19,steel);
  stageLadder(batch,batch,(s,q,h)=>d(6.97+s,6.06+q,h),-2.15,high);

  for(const q of [1.8,3.46]){
    // Hoist drum, bearing cheeks and the transverse spindle on the main deck.
    beam(batch,d(-2.92,q,high+0.38),d(-1.52,q,high+0.38),0.25,0.71,steel);
    collar(batch,d(-2.22,q-0.11,high+0.76),d(-2.22,q+0.11,high+0.76),0.43,band,14);
  }
  collar(batch,d(-2.22,1.85,high+0.78),d(-2.22,3.41,high+0.78),0.34,iron,16);
  beam(batch,d(-2.41,2.65,high+1.04),d(-0.21,2.65,7.21),0.055,0.055,soot);
  for(const dy of [2.2,4.25,5.79]){
    beam(batch,d(-0.39,2.42,dy),d(0.46,2.42,dy),0.16,0.16,band);
    collar(batch,d(0,2.65,dy-0.11),d(0,2.65,dy+0.07),0.34,iron,10);
  }
  for(const s of [2.39,4.58]){
    for(const q of [3.1,5.34])
      beam(batch,d(s,q,-7.44),d(s,q,-0.5),0.13,0.16,band);
    beam(batch,d(s,3.1,-6.96),d(s,5.34,-4.57),0.12,0.14,iron);
    beam(batch,d(s,5.34,-4.57),d(s,3.1,-2.69),0.12,0.14,iron);
  }
  // Twin posts, with a stayed jib, short crosshead, trolley and hanging hook.
  collar(batch,d(0,2.65,high),d(0,2.65,9.51),0.21,band,12);
  collar(batch,d(0,2.65,6.78),d(0,2.65,7.28),0.54,iron,10);
  for(const [s,q,h] of [[-7.49,1.81,3.26],[3.82,3.8,3.19]]){
    beam(batch,d(0,2.65,8.67),d(s,q,h),0.117,0.117,steel);
    if(s>0)beam(batch,d(s,q,h),d(s,q,high+0.13),0.046,0.046,iron);
    else {
      collar(batch,d(s,q-0.13,h),d(s,q+0.13,h),0.16,band,10);
      beam(batch,d(s,q,h-0.14),d(s,q,h-3.8),0.038,0.038,steel);
      collar(batch,d(s,q,h-3.8),d(s,q,h-4.04),0.12,iron,8);
    }
  }
  collar(batch,d(upright,out,high),d(upright,out,6.81),0.26,steel,10);
  slab(batch,d,2.69,5.32,3.18,5.46,4.14,grate,0.33);
  railing(batch,[d(3.59,5.46,4.14),d(2.69,5.46,4.14),d(2.69,3.18,4.14),
    d(5.32,3.18,4.14),d(5.32,5.46,4.14),d(4.58,5.46,4.14)],rail);
  for(const s of [2.74,5.27])beam(batch,d(s,out,3.94),d(upright,out,2.29),0.15,0.18,brace);
  beam(batch,d(upright,out,5.74),d(5.16,out,6.73),0.16,0.18,steel);
  grating(batch,d,3.59,4.64,5.46,6.06,4.14);
  stageLadder(batch,batch,(u,v,h)=>d(4.09+u,6.06+v,h),high,4.14);
  beam(batch,d(-4.61,2.74,-1.88),d(9.72,2.74,-1.88),0.58,0.19,steel);
  for(const s of [-3.96,-3.19]){
    collar(batch,d(s,2.41,-1.78),d(s,3.05,-1.78),0.28,iron,10);
    beam(batch,d(s,2.76,-2.01),d(-3.58,2.76,-4.02),0.074,0.08,iron);
  }
  pipe(batch,[d(-3.58,2.76,-3.87),d(-3.58,2.76,-4.25),d(-4.02,2.76,-4.73),
    d(-3.43,2.76,-4.96),d(-2.99,2.76,-4.57)],0.097,iron,8);
}

function furnaceGas(batch, f, g, dust, at) {
  const H = f.height, r = f.hearth / 2;
  const base = [f.x, g, f.z];
  const target = dust ? [dust.x, at(dust.x, dust.z) + dust.height - 0.18, dust.z]
    : f.downcomer ? [f.downcomer[0], g + f.downcomer[2], f.downcomer[1]] : undefined;
  const axis = target ? direction(base, target) : furnaceAxis(f);
  const p = frame(f.x, f.z, ...axis), head = g + H;
  if (f.pipework?.diameters) {
    // The three valves on No. 1 span the end of the bucket gallery.
    // The off-take leaves that row obliquely towards the dust catcher.
    // The riser pair straddles the throat obliquely, clear of the skip head.
    const angle = f.pipework.riserAzimuth;
    const riserAxis = f.crane ? furnaceAxis(f) : angle == null ? axis :
      [Math.cos(angle*Math.PI/180),Math.sin(angle*Math.PI/180)];
    const crown = collectorRisers(batch, f, g, frame(f.x, f.z, ...riserAxis), riserAxis);
    if (!target) return;
    const size = f.pipework.diameters.downcomer / 2, distance = span(base, target);
    const compact = Boolean(f.crane);
    const elbow = 7.72, offset = -1.48;
    const spur = compact ? p(elbow, offset, head + 0.16) : p(1.46,11.85,head+.32);
    const mouth = lift(target, 3.06);
    const diagonal = compact ? mix(spur,mouth,0.82) : p(distance-.22,0,g+35.32);
    const slope = compact ? [spur,diagonal] : [spur,p(10.1,7.64,g+48.88),diagonal];
    if (compact) {
      duct(batch,[crown,...slope,mouth],size,redOxide.clone().lerp(iron,.54),18);
      flangeRun(batch,mix(slope[0],slope[1],.17),mix(slope[0],slope[1],.85),size,5.2);
    } else {
      const insulated=new Color('#c1b499');
      formedDuct(batch,[crown,...slope,mouth],size,insulated,26,2.83);
      for(const [k,t]of [[0,.39],[0,.77],[1,.21],[1,.55],[1,.84]]){
        const v=slope[k],w=slope[k+1];
        collar(batch,mix(v,w,t-.002),mix(v,w,t+.002),size+.033,new Color('#978d79'),24);
      }
    }
    reducer(batch, mouth, target, size, dust ? dust.diameter * 0.126 : size, scaledSteel, 18);
    collar(batch, lift(mouth, -0.075), lift(mouth, 0.08), size + 0.12, band, 18);
    if (compact && dust) {
      gasDescent(batch, p, spur, mouth, distance, size, f, g, elbow, offset);
      return;
    }
    if (f.openSkip) return offtakeDeck(batch, f, p, g, distance, mouth);
    const rest = mix(spur, diagonal, 0.43);
    truss(batch, lift(groundAt(at, rest), 0.35), lift(rest, -size * 0.94),
      compact ? 2.18 : 2.55, 2.52, steel, 4.8, 0.27);
    return;
  }
  const crown = f.crane ? forkedRisers(batch, p, axis, head, r) : pairedRisers(batch, f, p, axis, g, head, H, r);
  if (!target) return;
  const size = r * 0.267, edge = p(r * 2.16, 0, head + (f.crane ? -5.2 : 0.12));
  const seat = lift(target, r * 0.42);
  const knee = mix(edge, seat, 0.82);
  reducer(batch, crown, edge, r * 0.222, size, band);
  duct(batch, [edge, knee, seat], size, flue, 18);
  reducer(batch, seat, target, size, dust ? Math.min(size, dust.diameter * 0.126) : size, flue, 18);
  for (const t of [0.12, 0.31, 0.51, 0.71]) {
    collar(batch, mix(edge, knee, t - 0.013), mix(edge, knee, t + 0.013), size + 0.11, band, 16);
  }
}

function skipBody(batch, p, t, q, run, fill) {
  const box = (a, b, h) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, v]) => p(t + s / run, q + v, h));
  const heel = box(1.20, 0.55, 0.64), rim = box(1.63, 0.77, 1.48);
  const opening = box(1.54, 0.68, 1.44);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    batch.quad(heel[i], heel[j], rim[j], rim[i], i === 1 ? rust : fill);
    batch.quad(rim[i], rim[j], opening[j], opening[i], band);
    beam(batch, heel[i], rim[i], 0.09, 0.09, steel);
  }
  batch.quad(...opening, dark);
  for (const s of [-0.93, 0.92]) {
    const x = t + s / run;
    for (const k of [-0.66, 0.66]) collar(batch, p(x, q + k - 0.09, 0.34), p(x, q + k + 0.09, 0.34), 0.255, iron, 10);
  }
}

// The rails sit close to the lower chord. The overhead space between
// the paired side trusses stays open, including the two turning tracks.
function openBridgeWeb(batch,P,W,run,depth,at,axis) {
  const length=Math.hypot(run,P(1,0,0)[1]-P(0,0,0)[1]);
  const n=Math.ceil(length/4.2);
  const lower=t=>-0.54-0.15*clamp((t-0.25)/0.15,0,1);
  const upper=t=>0.78+(depth-0.31)*Math.min(clamp((t-0.23)/0.2,0,1),clamp((1-t)/0.13,0,1));
  const girder=(t,q,hi)=>P(t,q,(hi ? upper : lower)(t));
  for (let i=0;i<=n;i++) {
    const t=i/n, end=(i+1)/n;
    beam(batch,girder(t,-W/2,false),girder(t,W/2,false),0.18,0.22,steel);
    for (const sign of [-1,1]) {
      const q=sign*W/2, lo=girder(t,q,false), hi=girder(t,q,true);
      beam(batch,lo,hi,0.15,0.18,steel);
      if (i===n) continue;
      const low=girder(end,q,false), high=girder(end,q,true);
      beam(batch,lo,low,0.34,0.36,iron);
      beam(batch,hi,high,0.27,0.32,steel);
      beam(batch,i%2?hi:lo,i%2?low:high,0.16,0.19,brace);
      if(t<0.32 || t>0.9)continue;
      const seam=mix(i%2?hi:lo,i%2?low:high,0.5);
      beam(batch,i%2?lo:hi,seam,0.103,0.115,steel);
      for(const point of [lo,hi])beam(batch,lift(point,-0.18),lift(point,0.18),0.37,0.43,steel);

    }
  }
  // The outer bearing is farther down the incline than the service jib.
  const seatT=0.46;
  portal(batch,P(seatT,0,lower(seatT)-0.24),axis,W,at,0.53);
  for(const q of [-W/2,W/2]) {
    const low=P(seatT,q,lower(seatT)-4.95);
    for(const t of [0.386,0.518])beam(batch,low,girder(t,q,false),0.32,0.36,steel);
  }
}

// Three offset landings on the outside of the open bridge. The ends
// facing the camera are oblique in plan, not parallel to the cross ties.
// The two cutouts take the flights outside the footprint of the next deck.
function skipStation(batch,detail,P,W,ux,uz,F,g) {
  const [x,y,z]=P(0.618,0,0), base=frame(x,z,-ux,-uz);
  // Keep the lip square to the treads. Only the outboard portions of
  // the two projecting decks sweep back towards the furnace.
  const bend=5.43;
  const p=(s,q,h)=>base(s-0.54*Math.max(0,q-bend),q,y+h);
  const low=-0.47, mid=2.87, high=6.22;
  const leg=W/2, rim=new Color('#766d58');
  const plate=(a,b,c,d,h)=>{
    const cuts=c<bend && bend<d ? [c,bend,d] : [c,d];
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i];
      grating(batch,p,a,b,lo,hi,h);
      for (const s of [a,b]) beam(batch,p(s,lo,h-0.16),p(s,hi,h-0.16),0.18,0.26,iron);
    }
    for (const q of [c,d]) beam(batch,p(a,q,h-0.19),p(b,q,h-0.19),0.16,0.25,steel);
  };
  const edge=(h,...pairs)=>deckEdge(batch,pairs.map(([a,b])=>p(a,b,h)),rim);
  plate(0.6,2.58,2.95,5.35,low);
  edge(low,[0.6,3.44],[0.6,2.95],[2.58,2.95]);
  edge(low,[2.58,4.07],[2.58,5.35],[2.24,5.35]);
  edge(low,[1.24,5.35],[0.6,5.35],[0.6,4.57]);
  plate(1.76,5.18,4.08,6.58,mid);
  plate(5.18,7.18,2.95,5.43,mid);
  edge(mid,[5.18,4.08],[1.76,4.08],[1.76,bend],[1.76,6.58],[5.18,6.58],[5.18,5.43],[7.18,5.43]);
  edge(mid,[5.18,2.95],[7.18,2.95],[7.18,5.43]);
  plate(0.68,3.21,4.05,7.27,high);
  plate(0.68,1.76,7.27,8.26,high);
  edge(high,[3.21,5.2],[3.21,bend],[3.21,7.27],[1.76,7.27],
    [1.76,8.26],[0.68,8.26],[0.68,bend],[0.68,4.05],[3.21,4.05],[3.21,4.28]);
  stairFlight(batch,p(2.58,3.51,low),p(5.18,3.51,mid),0.92);
  stairFlight(batch,p(6.02,4.74,mid),p(3.21,4.74,high),0.92);
  // Support bents land on the bridge chord. Interrupt the outboard braces
  // across the stair wells rather than running them through the treads.
  const feet=P(0,0,0), upperEnd=P(1,0,0);
  const grade=(upperEnd[1]-feet[1])/span(feet,upperEnd);
  const sill=s=>-s*grade-0.69;
  for (const [s,v,h] of [[0.87,5.27,low],[2.4,5.27,low],[1.046,6.54,mid],
      [6.95,5.35,mid],[1.04,8.16,high],[3.06,7.21,high]]) {
    const chord=p(s,leg,sill(s));
    beam(batch,chord,p(s,leg,h-0.23),0.24,0.25,steel);
    beam(batch,p(s,leg,h-0.25),p(s,v,h-0.25),0.18,0.26,iron);
    // The middle tie must start outside the lower landing's handrail.
    const heel=h===mid && s<2 ? p(s,5.3,low-0.2) : p(s,leg,Math.max(sill(s),h-2.9));
    beam(batch,heel,p(s,v-0.17,h-0.38),0.18,0.18,steel);
  }
  beam(batch,p(3.06,7.19,high-0.23),p(1.12,7.19,high-0.23),0.2,0.24,steel);
  beam(batch,p(3.06,6.46,mid-0.31),p(3.06,7.19,high-0.34),0.18,0.17,steel);
  beam(batch,p(1.05,6.47,mid-0.33),p(5.06,6.47,mid-0.33),0.24,0.29,steel);
  beam(batch,p(5.06,6.47,mid-0.33),p(6.95,5.35,mid-0.33),0.18,0.2,brace);
  // Inspection return from the gas uptake, separate from the haul ropes.
  const start=p(0.6,4,low), end=F(...skipStagePlan(3.88,.64),g+32.57);
  stairFlight(batch,start,end,0.95,steel);
  // Fit a wedge between the two handrail pairs. A straight walkway here
  // leaves its inner rail diagonally across the angled deck's entrance.
  const [ds,dz]=direction(end,start);
  const lip=w=>[end[0]-dz*w,end[1],end[2]+ds*w];
  const [a1,b1]=[.1,1.18].map(v=>F(...skipStagePlan(2.37,v),end[1]));
  batch.quad(a1,b1,lip(0.475),lip(-0.475),grate);
  batch.routes?.deck(end,mix(a1,b1,.5),1.01);
  deckEdge(batch,[a1,lip(-0.475)],band);
  deckEdge(batch,[b1,lip(0.475)],band);
  for(const t of [.12,.45,.83]){
    const a=mix(start,end,t), q=4+(10.16-4)*t, s=span(a,F(0,q,y));
    const post=F(s,leg,a[1]-2.79);
    beam(batch,post,F(s,leg,y+(span([x,y,z],F(0,0,y))-s)*grade-.7),.16,.2,steel);
    beam(batch,lift(post,2.32),lift(a,-.47),.15,.2,steel);
    beam(batch,post,lift(a,-.42),.16,.17,brace);
  }
  // The alternating treads below the bridge appear through the light gap
  // to the right of the four decks. The lower flights are behind the roof.
  // Return to the bridge through the outside edge of the lowest platform.
  {
    const V=(s,q,h)=>base(s,q,y+h), post=new Color('#403733');
    const line=(a,b,w,h,c=post)=>beam(batch,V(...a),V(...b),w,h,c);
    const end=low-2.59, start=g-y+.25, step=(end-start)/9;
    const left=-3.28,right=.24, out=2.66, inner=left-1.32;
    for(const s of [inner+.06,out-.06]){
      for(const q of [6.17,8.65]){
        line([s,q,g-y-.41],[s,q,end+.12],.21,.24);
        line([s,q,g-y-.46],[s,q,g-y+.25],.72,.74,concrete);
      }
      for(let i=0;i<9;i++){
        const a=start+step*i,b=a+step;
        line([s,6.16,a-.16],[s,8.67,a-.16],.14,.21);
        line([s,i%2?6.16:8.67,a-.25],[s,i%2?8.67:6.16,b-.25],.092,.11);
      }
    }
    for(let i=0;i<10;i++){
      const a=i%2?right:inner,b=i%2?out:left,h=start+step*i;
      const e=i%2?out:inner;
      if(i===9){
        grating(batch,V,right,1.43,7.45,8.75,h);
        grating(batch,V,right,1.64,8.75,9.95,h);
      } else grating(batch,V,a,b,6.17,8.66,h);
      for(const q of [6.16,8.67]){
        line([a,q,h-.19],[b,q,h-.19],.15,.26);
        if(i===9)continue;
        railing(detail,[V(a,q,h),V(b,q,h)],band);
      }
      if(i>0)railing(batch,[V(e,6.16,h),V(e,8.67,h)],iron);
      if(i===9)break;
      const m=i%2?6.86:7.99;
      stairFlight(batch,V(i%2?right:left,m,h),V(i%2?left:right,m,h+step),1.02,steel);
      line([i%2?right:left,m-.46,h-.12],[i%2?left:right,m-.46,h+step-.12],.10,.19,post);
      line([i%2?right:left,m+.46,h-.12],[i%2?left:right,m+.46,h+step-.12],.10,.19,post);
    }
    for(const q of [6.05,8.78]){
      for(const i of [0,2,4,6,8]){
        const h=start+step*i;
        line([inner,q,h-.26],[out,q,h-.26],.16,.27,iron);
        line([inner,q,h-.26],[out,q,h+step-.26],.10,.145,steel);
        if(i<8)line([out,q,h+step-.26],[inner,q,h+step*2-.26],.10,.145,steel);
      }
    }
    // There is room for the last flight outside the return. The upper gate
    // is kept free of the handrail belonging to the other stair.
    grating(batch,V,1.64,2.41,8.75,9.95,end);
    line([1.08,9.87,end-.2],[2.41,9.87,end-.2],.19,.24,iron);
    for(const dx of [1.13,2.35])line([dx,8.58,end-1.38],[dx,9.84,end-.29],.124,.136,iron);
    railing(batch,[V(.24,9.95,end),V(2.41,9.95,end),V(2.41,8.65,end)],band);
    stairFlight(batch,V(1.74,8.75,end),V(1.74,5.35,low),1.0,steel);
    for(const h of [start+step*6-.25,end-.26])line([inner,6.12,h],[inner,2.55,h],.22,.25,steel);
    // Narrow steel fascia under the two upper decks and on the chord.
    line([.59,3.03,low-.31],[2.61,3.03,low-.31],.13,.43,iron);
    for(const s of [1.09,2.21,3.4,4.54]){
      beam(batch,p(s,4.12,mid-.27),p(s,6.56,mid-.27),.16,.32,iron);
    }
  }
  // Light maintenance arm. The rail at the high end bends back over
  // the two outer stiles, with a single open triangular stay underneath.
  const foot=p(1.76,5.43,high), elbow=base(.67,5.62,y+13.71);
  const tip=base(-1.02,8.14,y+8.97);
  truss(batch,foot,elbow,0.48,0.38,steel,1.75,0.083);
  beam(batch,p(2.97,5.56,high),lift(elbow,-0.29),0.13,0.15,brace);
  const side=frame(0,0,ux,uz);
  const outrigger=(c,v,h)=>{
    const o=side(v,0.61*v,0);return [c[0]+o[0],c[1]+h,c[2]+o[2]];
  };
  for(const v of [-0.32,0.32]) {
    const A=outrigger(elbow,v,0),B=outrigger(tip,v,0);
    beam(batch,A,B,0.14,0.28,iron);
    const railLine=[];
    for(const t of [0,0.36,0.7,1]){
      const a=mix(A,B,t);
      beam(batch,a,lift(a,0.91),0.053,0.053,rail);
      railLine.push(lift(a,0.91));
    }
    for(let j=1;j<railLine.length;j++)beam(batch,railLine[j-1],railLine[j],0.056,0.056,rail);
    const over=h=>lift(mix(A,B,-0.13),h);
    pipe(detail,[A,over(0.19),over(0.64),lift(A,0.91)],0.031,rail,6);
  }
  const knee=mix(foot,elbow,0.36);
  beam(batch,tip,knee,0.11,0.14,steel);
  beam(batch,knee,lift(mix(tip,elbow,0.52),-0.09),0.12,0.13,steel);
  beam(batch,tip,lift(foot,0.22),0.055,0.055,iron);
  for(let j=0;j<=6;j++) {
    const a=mix(tip,elbow,j/6);
    beam(batch,outrigger(a,-0.34,0),outrigger(a,0.34,0),0.1,0.09,band);
  }
}

// Outside of the west truss. Platforms take the place of steps at
// each stop. Keep the outer handrail open only where a landing joins.
function skipWalk(batch,f,P,W,run,axis,at) {
  const q=W/2+0.94, width=0.98, inner=q-width/2, outer=q+width/2;
  // The foot is hidden behind the weigh-car trestle in the rail view.
  // Fold the approach into the strip between that trestle and the track.
  const [ox,,oz]=P(0,0,0), foot=frame(ox,oz,...axis);
  const lowQ=q+2.56, highQ=q+1.28;
  const s0=4.43, s1=6.49, turn=1.22;
  const bottom=groundAt(at,foot(s0,lowQ,0));
  const base=lift(bottom,0.105), top=P(s0/run,q,0.18)[1], halfY=(base[1]+top)/2;
  const pad=foot;
  const landing=(s0,s1,v0,v1,y,back)=>{
    grating(batch,pad,s0,s1,v0,v1,y);
    const front=back===s0?s1:s0;
    deckEdge(batch,[pad(front,v0,y),pad(back,v0,y),pad(back,v1,y),pad(front,v1,y)],band);
    for (const s of [s0+0.09,s1-0.09]) {
      beam(batch,pad(s,v0,y-0.22),pad(s,v1,y-0.22),0.19,0.32,iron);
      for (const v of [v0+0.08,v1-0.08]) {
        const a=pad(s,v,y-0.17), b=groundAt(at,a);
        beam(batch,b,lift(b,0.32),0.49,0.52,concrete);
        beam(batch,lift(b,0.26),a,0.17,0.18,steel);
      }
    }
    for(const v of [v0+0.08,v1-0.08])
      beam(batch,pad(s0+0.09,v,y-2.32),pad(s1-0.09,v,y-0.22),0.13,0.15,brace);
    deckEdge(batch,[pad(front,v0+width,y),pad(front,v1-width,y)],band);
  };
  slab(batch,pad,s0-0.79,s0+0.17,lowQ-0.67,lowQ+0.67,base[1],concrete,0.28);
  landing(s1,s1+turn,highQ-width/2,lowQ+width/2,halfY,s1+turn);
  landing(s0-turn,s0,inner,highQ+width/2,top,s0-turn);
  stairFlight(batch,base,pad(s1,lowQ,halfY),width,stairsPaint);
  stairFlight(batch,pad(s1,highQ,halfY),pad(s0,highQ,top),width,stairsPaint);

  // Anchor both stringers to the horizontal edges of each landing.
  // The rail grade is only valid at the centre of the landing.
  let from=s0/run, toe=pad(s0,q,top);
  const flight=(to,head)=>{
    stairFlight(batch,toe,head,width);
    const n=Math.ceil((to-from)*run/3.8);
    for(let i=1;i<n;i++){
      const t=from+(to-from)*i/n;
      const h=mix(toe,head,i/n)[1]-P(t,q,0)[1];
      beam(batch,P(t,W/2,h-0.54),P(t,outer,h-0.32),0.12,0.16,steel);
    }
  };
  for (const [t,left,right,reach] of [
    [0.36,-1.95,1.86,1.58],[0.603,-3.48,3.35,2.21],[0.724,-1.98,1.83,1.64]
  ]){
    const half=0.72, [x,y,z]=P(t,0,0.18), station=frame(x,z,...axis);
    const out=outer+reach, p=(s,v,h=0)=>station(s,v,y+h);
    flight(t-half/run,p(-half,q));
    toe=p(half,q);
    from=t+half/run;
    grating(batch,p,-half,half,inner,outer,0);
    grating(batch,p,left,right,outer,out,0);
    deckEdge(batch,[p(-half,inner),p(half,inner)],band);
    deckEdge(batch,[p(-half,outer),p(left,outer),p(left,out),
      p(right,out),p(right,outer),p(half,outer)],band);
    for(const s of [-0.61,0.61]){
      const foot=P(t+s/run,W/2,-0.66);
      beam(batch,foot,p(s,W/2,-0.27),0.23,0.18,steel);
      beam(batch,p(s,W/2,-0.27),p(s,out,-0.27),0.19,0.32,iron);
      beam(batch,foot,p(s,out-0.16,-0.31),0.16,0.21,brace);
    }
    for (const v of [outer+0.07,out-0.09]){
      beam(batch,p(left,v,-0.21),p(right,v,-0.21),0.21,0.31,iron);
      beam(batch,p(-0.61,v,-0.25),p(-0.61,v,-1.54),0.16,0.17,steel);
      for (const u of [left+0.15,right-0.15])
        beam(batch,p(-0.61,v,-1.52),p(u,v,-0.32),0.16,0.18,steel);
    }
    if(t!==0.603)continue;
    const post=p(2.81,5.37),head=lift(post,5.88);
    beam(batch,post,head,0.24,0.25,steel);
    beam(batch,head,p(-0.21,5.37,5.88),0.2,0.24,steel);
    beam(batch,lift(post,4.31),p(-0.18,5.37,5.77),0.15,0.16,brace);
    beam(batch,p(-0.06,5.37,5.73),p(-0.06,5.37,1.31),0.043,0.043,iron);
    collar(batch,p(-0.06,5.37,1.35),p(-0.06,5.37,1.16),0.115,steel,9);
  }
  // Meet the lip of the furnace ring. The original continuous run
  // carried on below the floor and came up through its grating.
  const edge=f.frameSpan[0]/2+0.85;
  const last=1-(edge-0.655*f.hearth)/run;
  const floor=P(1,0,0)[1]+f.height*(f.levels.at(-2)-f.skipLanding)+0.06;
  const stop=P(last,q,0);
  stop[1]=floor;
  flight(last,stop);
}

function skipBridge(batch, roofs, detail, f, g, at) {
  const r = f.hearth / 2, H = f.height;
  const incline = f.incline, [x, z] = incline?.to ?? f.skip;
  const a = groundAt(at, [x, 0, z]);
  a[1] += incline?.base ?? 0.77;
  const F = frame(f.x, f.z, ...direction([f.x, 0, f.z], a));
  const b = F(r * 1.31, 0, g + H * (incline?.landing ?? f.skipLanding ?? 0.915));
  const run = span(a, b);
  if (run < 1) return;
  const axis = direction(a, b), W = incline?.width ?? f.bridgeWidth ?? Math.max(3.25, r * 0.9);
  const [ux, uz] = axis;
  const P = (t, q, h) => {
    const p = mix(a, b, t);
    return [p[0] - uz * q, p[1] + h, p[2] + ux * q];
  };
  if (f.openSkip) skipStation(batch, detail, P, W, ux, uz, F, g);
  const depth = r * (f.openSkip ? 0.83 : 0.63);
  if (f.openSkip) {
    openBridgeWeb(batch,P,W,run,depth,at,axis);
  } else truss(batch, lift(a, 0.28), lift(b, 0.28), W, depth, steel, 3.8, r * 0.064);
  const sections = Math.ceil(run / 2.1);
  for (const side of [-1, 1]) {
    const q = side * W / 2;
    for (let i = 0; !f.openSkip && i < sections; i++) {
      const s = i / sections, t = (i + 0.984) / sections;
      const [lo, hi] = incline ? [-1.58, 0.71] : [-1.33, 0.39];
      batch.quad(P(s, q, lo), P(t, q, lo), P(t, q, hi), P(s, q, hi),
        (i % 4 === 0 ? flue : steel).clone().multiplyScalar(0.91 + 0.17 * Math.sin(i * 2.6) ** 2));
    }
    if (!incline) {
      for (const railQ of [W * 0.24 - 0.67, W * 0.24 + 0.67]) {
        beam(batch, P(0, side * railQ, 0.19), P(1, side * railQ, 0.19), 0.105, 0.17, cold);
      }
      const wire = side * W * 0.24;
      skipBody(batch, P, side > 0 ? 0.29 : 0.69, wire, run, side > 0 ? rust : flue);
      const lug = P((side>0 ? 0.29 : 0.69)+1.43/run,wire,1.14);
      const guide = f.openSkip ? F(f.frameSpan[0]/2+2.13,-side*1.24,g+H-1.32) : P(1,wire,0.86);
      beam(detail,lug,guide,0.052,0.052,iron);
    }
  }
  for (let t = 0; t < 1; t += 1.15 / run) {
    beam(batch, P(t, -W * 0.46, 0.02), P(t, W * 0.46, 0.02), 0.21, 0.26, band);
  }
  if (f.openSkip) {
    skipWalk(batch,f,P,W,run,axis,at);
  } else {
    const q = W / 2 + 0.55;
    stairFlight(batch, P(0.12, q, -0.16), P(0.998, q, -0.16), 0.93);
  }
  if (!f.openSkip) {
    const seat = P(incline?.supportAt ?? 0.27, 0, -1.39);
    portal(batch, seat, axis, W * 0.85, at, 0.43);
    const towerStation = incline?.footTowerAt ?? (incline?.footTower ? 0.36 : 0.07);
    const endTower = P(towerStation, -W * 0.94, 0);
    const t = frame(endTower[0], endTower[2], ...axis);
    const base = at(endTower[0], endTower[2]), top = base + (incline?.footTower ?? H * 0.41);
    truss(batch, t(0, 0, base), t(0, 0, top), W * 0.73, W * 0.70, steel, 3.05, 0.27);
    for (const y of [base + 5.2, top - 2.44, top]) {
      grating(batch, t, -W * 0.43, W * 0.43, -W * 0.45, W * 0.45, y);
      railing(batch, [t(-W * 0.43, -W * 0.45, y), t(W * 0.43, -W * 0.45, y),
        t(W * 0.43, W * 0.45, y)], rail);
    }
    verticalLadder(batch, detail, t, 0.35, -W * 0.45, base, top);
    if (incline?.footTower) {
      walkway(batch, t(0, 0, endTower[1] + 0.22), P(towerStation, 0, 0.22), 1.14, grate);
      bleeder(batch, t(0, 0, top), axis, 0.22, 1.85);
    }
    const m = frame(a[0], a[2], ...axis);
    const seated = incline?.seatShed;
    const shedGround = seated ? at(x, z) : base;
    const shedEave = seated ? a[1] - shedGround - depth / 2 - 0.48 : 3.5;
    if (!f.feed?.openBins) smallShed(batch, roofs, m, -8.2, seated ? 0 : -1.65, -W * 0.65, W * 0.76, shedGround, shedEave, blue);
    if (incline) return;
  }
  const drum = [P(0.006, -1.42, 1.08), P(0.006, 1.42, 1.08)];
  collar(batch, ...drum, 0.61, band);
  for (const side of [-1, 1]) {
    const q = side * W * 0.24;
    collar(batch, P(1, q - 0.14, 1.0), P(1, q + 0.14, 1.0), 0.62, band, 16);
    beam(batch, P(0.999, q, 0.16), P(0.999, q, 1.02), 0.43, 0.31, iron);
  }
}

function bucketLift(batch, detail, f, g, at) {
  const r = f.hearth / 2, H = f.height;
  const p = frame(f.x, f.z, ...furnaceAxis(f));
  const s = f.frameSpan ? f.frameSpan[0] / 2 + 1.1 : r * 1.7;
  const [x, , z] = p(s, 0.53, g), base = at(x, z), head = g + H * 0.97;
  truss(batch, [x, base, z], [x, head, z], 2.78, 2.59, steel, 3.25, 0.24);
  for (const q of [-0.93, 1.92]) beam(batch, p(s, q, base + 0.08), p(s, q, head - 0.29), 0.11, 0.14, cold);
  const tip = p(-r * 0.25, 0.53, head + 0.66);
  truss(batch, [x, head + 0.39, z], tip, 1.8, 1.06, brace, 2.5, 0.19);
  const bucket = g + H * 0.64;
  shell(batch, x, z, bucket - 0.97, bucket + 0.66, 0.64, 1.0, rust, 16);
  disc(batch, x, z, bucket + 0.47, 0.91, soot, 16);
  for (const q of [-0.33, 1.36]) beam(batch, p(s, q, bucket + 0.21), p(s, 0.53, bucket + 1.46), 0.095, 0.095, band);
  beam(detail, p(s, 0.53, bucket + 1.46), p(s, 0.53, head + 0.36), 0.04, 0.043, iron);
  const line = track([f.skip, [x, z]], at);
  if (line) laidTrack(batch, { length: line.length, point: (s, q, h) => line.point(s, q * 0.50, h) }, false);
  const staging = line?.point(line.length * 0.24);
  if (staging) {
    const [x, y, z] = staging;
    beam(batch, lift(line.point(line.length * 0.24 - 1.1), 0.32),
      lift(line.point(line.length * 0.24 + 1.1), 0.32), 1.61, 0.35, steel);
    shell(batch, x, z, y + 0.48, y + 1.87, 0.61, 0.93, band, 16);
    disc(batch, x, z, y + 1.73, 0.84, dark, 16);
  }
}

// Enclosed service bays visible against the open steelwork. Glazing is
// inset between the cladding courses so that it stays visible at a distance.
function serviceBay(batch, roofs, p, s0,s1,q0,q1, bottom,top, paint) {
  const railY = bottom + (top-bottom)*0.50, lintel = top-0.46;
  slab(batch,p,s0,s1,q0,q1,bottom,steel);
  for (const [a,b,point] of [
    [s0,s1,(s,y,d)=>p(s,q0-d,y)], [s0,s1,(s,y,d)=>p(s,q1+d,y)],
    [q0,q1,(q,y,d)=>p(s0-d,q,y)], [q0,q1,(q,y,d)=>p(s1+d,q,y)],
  ]) {
    sheetPanels(batch,point,a,b,()=>bottom,()=>railY,paint);
    batch.quad(point(a,railY,0),point(b,railY,0),point(b,lintel,0),point(a,lintel,0),new Color('#334047'));
    const count = Math.ceil((b-a)/1.25);
    for (let j=0;j<=count;j++) {
      const u = a+(b-a)*j/count;
      beam(batch,point(u,railY,0.04),point(u,lintel,0.04),0.092,0.092,band);
    }
    beam(batch,point(a,top-0.23,0.04),point(b,top-0.23,0.04),0.2,0.46,paint);
  }
  slab(roofs,p,s0-0.19,s1+0.19,q0-0.19,q1+0.19,top+0.13,roof,0.14);
}

function bridgeEquipment(batch, roofs, f, p, deck, run, side, depth) {
  const blue = new Color('#597e9b'), t = run-depth;
  // Enclosed operator's cab on the outside of the terminal tower.
  const floor = deck-6.42, edge = -side-3.05;
  // On the 2013 broadside the lower cladding stops short of both ends.
  // The open band remains above it, and the stair stays outside the load path.
  const landingS = 21.3, landingQ = side+1.47, level = deck-0.23;
  const startY = deck-f.crane.deck+f.height*f.levels[3]+0.06;
  const startS = f.frameSpan[0]/2+0.85;
  const access = p(startS,landingQ,startY);
  stairFlight(batch,access,p(landingS,landingQ,level),1.09,brace);
  for (const s of [12.1,17.24,landingS+0.48]) {
    const supportY = startY+(level-startY)*Math.min(1,(s-startS)/(landingS-startS))-0.38;
    beam(batch,p(s,side,deck-0.21),p(s,landingQ+0.49,deck-0.21),0.17,0.24,steel);
    beam(batch,p(s,landingQ+0.49,supportY),p(s,landingQ+0.49,deck-0.19),0.15,0.15,brace);
    beam(batch,p(s,landingQ-0.54,supportY),p(s,landingQ+0.58,supportY),0.14,0.16,steel);
  }
  slab(batch,p,landingS,landingS+1.48,side+0.94,landingQ+0.56,level,grate);
  railing(batch,[p(landingS,landingQ+0.56,level),p(landingS+1.48,landingQ+0.56,level),
    p(landingS+1.48,side+0.94,level)],rail);
  // Travelling tackle under the open band of the gallery.
  const trolley = run-12.45, hook = deck-4.65, railHead = deck+4.88;
  const ochre = new Color('#c07a35');
  for (const s of [trolley-1.34,trolley+1.34]) {
    beam(batch,p(s,-side+0.65,railHead+0.37),p(s,side-0.65,railHead+0.37),0.49,0.61,ochre);
    for (const sign of [-1,1]) {
      const q = sign*(side-0.54);
      collar(batch,p(s,q-0.15,railHead+0.26),p(s,q+0.15,railHead+0.26),0.26,band,12);
    }
    for (const q of [-1.05,1.05])
      beam(batch,p(s,q,railHead+0.13),p(trolley+Math.sign(s-trolley)*0.49,q,hook),0.073,0.073,iron);
  }
  collar(batch,p(trolley,-1.26,hook),p(trolley,1.26,hook),0.49,ochre,12);
  for (const q of [-1.04,1.04]) collar(batch,p(trolley,q-0.08,hook),p(trolley,q+0.08,hook),0.56,iron,14);
  pipe(batch,[[0,-0.42],[0,-1.05],[0.38,-1.43],[0.73,-1.12]].map(([s,h])=>p(trolley+s,0,hook+h)),0.12,iron,8);
  serviceBay(batch,roofs,p,t-2.27,run+2.8,edge,-side-0.08,floor,deck-2.53,blue);
  grating(batch,p,t-3.33,run+3.71,edge-1.07,edge,floor);
  railing(batch,[p(t-3.33,edge,floor),p(t-3.33,edge-1.07,floor),
    p(run+3.71,edge-1.07,floor),p(run+3.71,edge,floor)],rail);
  for (const s of [t,t+3.2,run+2.59]) {
    beam(batch,p(s,-side+0.25,floor-3.34),p(s,edge-0.77,floor-0.16),0.26,0.28,brace);
    beam(batch,p(s,-side+0.25,floor-0.21),p(s,edge-1.05,floor-0.21),0.24,0.35,steel);
  }
  const ladder=t-2.8;
  grating(batch,p,ladder-.53,ladder+.53,edge,-side-.22,floor);
  railing(batch,[p(ladder-.53,edge,floor),p(ladder-.53,-side-.965,floor)],rail);
  stageLadder(batch,batch,(u,v,h)=>p(ladder+u,-side-.965-v,h),floor,level);
  for (const q of [-side,side]) {
    beam(batch,p(6.64,q,deck-3.61),p(12.93,q,deck-1.26),0.27,0.36,brace);
    beam(batch,p(t,q,deck-5.43),p(t-6.92,q,deck-1.39),0.36,0.39,steel);
  }
}

function furnaceAnnex(batch, roofs, f, p, g, hs, hq) {
  const H = f.height, head = g+H;
  // The end wall of the top house has a dark strip under its roof.
  const front = -f.topHouse[0]/2-0.12, half = f.topHouse[1]/2;
  const sill = g+H*f.topFloor+f.topHouse[2]+H*0.035-1.1;
  beam(batch,p(front,-half,sill),p(front,half,sill),0.18,1.04,soot);
  for (let q=-half;q<=half;q+=1.25)
    beam(batch,p(front-0.11,q,sill-0.55),p(front-0.11,q,sill+0.55),0.1,0.095,steel);
  const paint = new Color('#4e7191');
  for (const [a,b,y] of [[-5.8,-1.22,0.485],[-5.65,-1.35,0.717]]) {
    const floor = g+H*y+0.06;
    serviceBay(batch,roofs,p,a,b,-hq-3.18,-hq-1.16,floor,floor+2.91,paint);
    grating(batch,p,a-0.48,b+0.44,-hq-4.04,-hq-3.18,floor);
    railing(batch,[p(a-0.48,-hq-3.18,floor),p(a-0.48,-hq-4.04,floor),
      p(b+0.44,-hq-4.04,floor),p(b+0.44,-hq-3.18,floor)],rail);
    for (const s of [a+0.24,b-0.33]) {
      beam(batch,p(s,-hq,floor-0.24),p(s,-hq-4.03,floor-0.24),0.27,0.33,steel);
      beam(batch,p(s,-hq,floor-2.63),p(s,-hq-3.66,floor-0.33),0.21,0.25,brace);
    }
  }
  // Risers, expansion joints and brackets on the face above the casting roof.
  for (const [q,d,r] of [[-3.8,2.18,0.46],[-2.55,2.04,0.31],[2.45,2.26,0.52],[3.96,2.01,0.28]]) {
    const low = g+H*0.36+2.42, hi = g+H*(q<0 ? 0.717 : 0.823)-1.53;
    const x = -hs-d;
    duct(batch,[p(-hs,q,low),p(x,q,low),p(x,q,hi),p(-hs,q,hi)],r,q<0?scaledSteel:band,12);
    for (let y=low+2.19;y<hi-1;y+=4.8) {
      collar(batch,p(x,q,y-0.14),p(x,q,y+0.12),r+0.1,iron,12);
      beam(batch,p(-hs,q,y),p(x,q,y),0.17,0.22,steel);
    }
  }
  const shelf = head-8.96;
  grating(batch,p,-hs-4.1,-hs-1.1,-1.71,1.61,shelf);
  railing(batch,[p(-hs-1.1,-1.71,shelf),p(-hs-4.1,-1.71,shelf),
    p(-hs-4.1,1.61,shelf),p(-hs-1.1,1.61,shelf)],rail);
  for (const q of [-1.5,1.4]) {
    beam(batch,p(-hs-0.91,q,shelf-2.3),p(-hs-3.95,q,shelf-0.14),0.18,0.22,brace);
    beam(batch,p(-hs,q,shelf-0.18),p(-hs-4.07,q,shelf-0.18),0.22,0.25,steel);
  }
}

// No. 2 has exposed service banks outside the shell cooling circuits.
// Tie their bends to the side galleries, leaving the centre of the skip bay open.
// No. 2. The outer bars carry the dark edge of the grating and a painted
// toe board. Break the rail at each stair, bridge and landing.
const rimPaint = new Color('#98784f');
const greyRail = new Color('#797b73');
function deckEdge(batch, line, trim = rimPaint) {
  railing(batch, line, greyRail);
  for (let i = 1; i < line.length; i++) {
    const a = line[i-1], b = line[i];
    beam(batch, lift(a,-0.15), lift(b,-0.15), 0.17, 0.25, steel);
    beam(batch, lift(a,0.08), lift(b,0.08), 0.086, 0.18, trim);
  }
}

// Side entry at each floor keeps the rungs out of the landing opening.
// The centre of the ascent is 0.61 m outboard of the edge of the grating.
function stageLadder(batch,detail,p,lo,hi,stops=[],fromYard=false,reach=.61){
  const levels=[lo,...stops,hi];
  const at=(s,q,y)=>p(-.485-q,reach+s,y);
  verticalLadder(batch,detail,at,0,0,lo,hi,.62);
  for(const s of [-.485,.485]){
    for(const y of levels){
      if(y===lo&&fromYard)continue;
      beam(batch,p(s,-.19,y-.09),p(s,reach+.36,y-.09),.09,.11,band);
      beam(batch,p(s,-.19,y+.93),p(s,reach+.36,y+.93),.07,.085,rail);
      beam(batch,p(s,-.14,y-.06),p(s,-.14,y+.96),.085,.09,rail);
      beam(batch,p(s,reach+.36,y-.1),p(s,reach+.36,y+1.01),.077,.08,rail);
    }
  }
  // A back rail is set beyond the ladder, never across an opening.
  for(const y of levels.slice(1)){
    railing(batch,[p(-.485,reach+.36,y),p(.485,reach+.36,y)],rail);
  }
  for(let i=1;i<levels.length;i++){
    const a=levels[i-1],b=levels[i];
    const approach=fromYard&&i===1?reach:-.50;
    batch.routes?.ladder([p(0,approach,a),p(0,reach,a),p(0,reach,b),p(0,-.50,b)]);
  }
}

// The 2007 view from the stove bank shows an offset vertical collector,
// a short elbow and four staggered decks on the outside of the skip bay.
// The outer flights descend to the right under the bridge in the
// low view. Wrap the returns around the corner of the shaft frame,
// leaving the visible opening above the casting-house roof.
function furnaceReturns(batch,f,p,g) {
  const ring=i=>g+f.levels[i]*f.height+0.06;
  const H=[ring(1),(ring(1)+ring(2))/2,ring(2),g+34.26,ring(3),
    (ring(3)+ring(4))/2,ring(4)];
  const a=8.51, b=10.87, near=10.62, far=15.15, outer=far+1.18;
  const P=(s,d,h)=>p(s,-d,h);
  for (const s of [a,b]) {
    // The half-landing is one flight lower at the outside end.
    // Both columns finish on the rails of their actual landings.
    beam(batch,P(s,near-1.11,H[0]-0.29),P(s,near-1.11,H[6]+1.04),0.19,0.21,steel);
    beam(batch,P(s,outer-0.08,H[1]-0.29),P(s,outer-0.08,H[5]+1.04),0.19,0.21,steel);
    beam(batch,P(8.1,8,H[0]-3.31),P(s,near-1.11,H[0]-0.33),0.25,0.26,brace);
    beam(batch,P(8.1,8,H[0]-0.33),P(s,near-1.11,H[0]-0.33),0.25,0.32,iron);
    beam(batch,P(s,near-1.11,H[0]-0.33),P(s,outer-0.08,H[1]-0.33),0.26,0.35,iron);
    for(const h of [H[2],H[4],H[6]])
      beam(batch,P(8.1,8,h-0.32),P(s,near-1.11,h-0.27),0.21,0.26,steel);
  }
  for(const [i,h] of H.entries()){
    if (i%2) {
      grating(batch,P,a,b,far,outer,h);
      deckEdge(batch,[P(a,far,h),P(a,outer,h),P(b,outer,h),P(b,far,h)],band);
    } else {
      const es=f.frameSpan[0]/2+(i===0||i===6?1.26:0.85);
      const eq=es-0.1;
      grating(batch,P,a,b,eq,near,h);
      grating(batch,P,es,b,6.06,eq,h);
      deckEdge(batch,[P(es,6.06,h),P(b,6.06,h),P(b,near,h)],band);
      deckEdge(batch,[P(a,near,h),P(a,eq,h),P(es,eq,h)],band);
      for(const d of [6.12,eq])beam(batch,P(es,d,h-0.22),P(b,d,h-0.22),0.19,0.25,steel);
      if(i===0) deckEdge(batch,[P(b,near,h),P(b-1.18,near,h)],band);
      if(i===6) deckEdge(batch,[P(a,near,h),P(a+1.18,near,h)],band);
    }
    if(i===6)continue;
    const s=i%2 ? b-0.59:a+0.59;
    stairFlight(batch,P(s,i%2 ? far:near,h),P(s,i%2 ? near:far,H[i+1]),0.94);
  }
}

// Shared by the rotated service stages and the stairhead on the bridge.
function skipStagePlan(u,v) {
  const a=.885,b=Math.sqrt(1-a*a);
  return [15+a*u+b*v,11.4-b*u+a*v];
}

// The December 2007 view from the stove bank shows a short pitched roof,
// a louvred recess and a deep riveted girder below the lowest return.
// Only their exposed faces are in shot. Seat them on the adjacent steel bay.
function underStage(batch, detail, P) {
  const A=9.18,B=14.42, L=16.51,R=20.17, K=(A+B)/2;
  const dirty=new Color('#8b7f73'), ash=new Color('#767674'), black=new Color('#252524');
  const line=(a,b,w,h,c=iron)=>beam(batch,P(...a),P(...b),w,h,c);
  const trim=(a,b,w,h,c=steel)=>beam(detail,P(...a),P(...b),w,h,c);
  const tile=(a,b,c,d,t)=>batch.quad(P(...a),P(...b),P(...c),P(...d),t);
  const pitch=u=>21.27-.9*Math.abs(u-K);
  const top=pitch(A), bottom=-.42;
  for(const s of [A+.18,B-.18]){
    for(const q of [L+.17,R-.18]){
      line([s,q,-.4],[s,q,18.77],.4,.42);
      line([s,q,-.41],[s,q,.56],.96,.96,concrete);
      line([s,q,12.35],[s===A+.18?s+2:s-2,q,14.37],.2,.21);
    }
    for(const h of [7.53,11.8,14.43]){
      line([s,L,h],[s,R,h],.2,.4);
      if(h<14)line([s,L+.16,h],[s,R-.16,h+2.71],.17,.16,brace);
    }
    const u=s<K?A:B;
    tile([u,L,bottom],[u,R,bottom],[u,R,top],[u,L,top],dirty);
    for(let h=bottom+.36;h<top;h+=.237)trim([u,L,h],[u,R,h],.029,.027,band);
    line([u,L,top-.22],[u,R,top-.22],.22,.2);
  }
  slab(batch,P,A-.18,B+.18,L-.16,R+.16,bottom,dark,.31);
  for(const q of [L,R]){
    line([A-.18,q,14.45],[B+.18,q,14.45],.39,.49);
    for(const [l,r] of [[A,K],[K,B]]){
      tile([l,q,bottom],[r,q,bottom],[r,q,pitch(r)],[l,q,pitch(l)],dirty);
    }
    for(let h=bottom+.36;h<21.23;h+=.237){
      const v=Math.min(K-A,(21.27-h)/.9);
      trim([K-v,q,h],[K+v,q,h],.033,.03,band);
    }
    line([K-.43,q,21.72],[K+.43,q,21.72],.12,.75,soot);
    for(const h of [19.5,19.66,19.84])trim([K-.43,q+.062,h],[K+.43,q+.062,h],.081,.048);
  }
  // A masonry enclosure under the steelwork, with recessed maintenance doors.
  for(const q of [L-.044,R+.044]){
    line([A,q,.45],[B,q,.45],.21,1.31,grate);
    for(const h of [5.44,10.16,14.87,17.71])line([A,q,h],[B,q,h],.12,.14,band);
    for(const u of [A+.08,B-.08])line([u,q,.66],[u,q,18.83],.23,.2,band);
    for(let j=0;j<81;j++){
      const h=.177+j*.237;
      for(let u=A+.41*(j%2)+.1;u<B-.1;u+=.82){
        trim([u,q,h-.10],[u,q,h+.1],.017,.017,band);
      }
    }
  }
  line([A-.04,L,.47],[A-.04,R,.47],.2,1.36,grate);
  line([B+.04,L,.47],[B+.04,R,.47],.2,1.36,grate);
  for(const s0 of [K-.75,K+.75]){
    line([s0-.72,R+.082,1.74],[s0+.72,R+.082,1.74],.145,3.46,flue);
    trim([s0-.66,R+.17,.32],[s0+.66,R+.17,3.19],.067,.102,iron);
  }
  line([K-1.71,R+.1,3.58],[K+1.71,R+.1,3.58],.34,.18,steel);
  for(const h of [7.46,12.21]){
    for(const u of [K-1.12,K+1.12]){
      line([u-.87,R+.069,h],[u+.87,R+.069,h],.14,1.69,grate);
      line([u-.8,R+.12,h],[u+.8,R+.12,h],.07,1.51,new Color('#384448'));
      for(const dx of [-.29,.29])trim([u+dx,R+.18,h-.8],[u+dx,R+.18,h+.81],.052,.066,steel);
      trim([u-.85,R+.18,h+.22],[u+.85,R+.18,h+.22],.052,.062,steel);
    }
  }
  for(const side of [-1,1]){
    const u=K+2.76*side;
    for(let j=0;j<9;j++){
      const a=L-.28+j*.473,b=a+.477;
      const col=ash.clone().multiplyScalar(.78+.32*Math.cos(j*3.78+side)**2);
      tile([K,a,pitch(K)],[K,b,pitch(K)],[u,b,pitch(u)],[u,a,pitch(u)],col);
      trim([K,a,pitch(K)],[u,a,pitch(u)],.054,.057,band);
      if((j+side)%3===1)trim([K+1.12*side,a+.3,pitch(K+1.12)+.018],[K+1.57*side,a+.3,pitch(K+1.57)+.018],.43,.041,grate);
    }
    line([K,R+.34,21.29],[u,R+.34,pitch(u)],.13,.164,dark);
    line([u,L-.34,pitch(u)],[u,R+.34,pitch(u)],.16,.17,iron);
  }
  line([K,L-.42,21.33],[K,R+.42,21.33],.21,.13,steel);
  // Transverse edge girder above the small roof. The near end is tied to
  // the two columns of the enclosure, the far end carries the lowest balcony.
  for(const s of [12.02,14.67]){
    line([s,19.54,21.36],[s,19.54,24.23],.26,.26,iron);
    line([s,19.54,21.53],[s,16.18,23.73],.17,.2,iron);
    for(const h of [23.42,24.43])line([s,12.42,h],[s,19.86,h],.43,.19,dark);
    line([s,12.45,23.91],[s,19.76,23.91],.16,1.04,usedSteel);
    for(let q=12.74;q<19.75;q+=.97)line([s,q,23.46],[s,q,24.48],.27,.094,iron);
    for(let q=16.61;q<19.41;q+=.19)trim([s,q,23.91],[s+.12,q,23.91],.068,.074,dark);
  }
  for(const h of [21.6,23.54,24.27])line([11.81,19.56,h],[14.83,19.56,h],.25,.22,iron);
  for(let h=21.67;h<23.32;h+=.261){
    line([11.98,19.56,h],[14.67,19.56,h],.18,.13,black);
    line([14.67,16.11,h],[14.67,19.56,h],.16,.16,black);
  }
  for(const q of [16.22,17.45,19.49])line([14.77,q,21.52],[14.77,q,23.72],.12,.13,steel);
  // A split black screen, brackets and the broad lower web of the girder.
  const l=10.04,r=17.41,q=16.26;
  line([l,q,22.65],[r,q,22.65],.38,2.64,black);
  for(let n=0;n<8;n++){
    const h=21.56+.313*n;
    line([l,q+.22,h],[r,q+.22,h],.18,.099,n%3===0?grate:iron);
  }
  for(const s of [l,12.85,15.61,r]){
    line([s,q+.31,21.31],[s,q+.31,24.04],.128,.124,steel);
    line([s,14.12,20.7],[s,16.17,21.53],.19,.21);
  }
  for(const h of [18.57,20.87,21.26])line([9.3,16.21,h],[17.38,16.21,h],.35,.22,dark);
  for(const s of [9.63,17.41]){
    line([s,15.91,-.26],[s,15.91,23.83],.47,.46,steel);
    line([s,15.91,-.29],[s,15.91,.64],1.05,1.06,concrete);
    line([s,15.91,20.27],[s,13.83,23.81],.28,.28);
    line([s,15.93,23.96],[s,12.92,23.96],.27,.47);
    line([s,15.9,20.46],[s,12.89,20.46],.31,.33,iron);
  }
  for(const h of [14.51,20.51,23.83,24.52])line([8.91,15.89,h],[17.98,15.89,h],.56,.18,iron);
  line([8.91,15.89,24.18],[17.91,15.89,24.18],.21,.64,scaledSteel);
  for(let s=9.02;s<17.96;s+=1.19)trim([s,15.95,23.83],[s,15.95,24.51],.092,.26,iron);
  for(const s of [12.79,15.27,17.4])line([s,11.91,24.16],[s,15.9,24.16],.24,.4);
}

function skipSideStages(batch, detail, f, p, g, railHeight) {
  const P = (s,q,h) => p(s,q,g+h);
  underStage(batch,detail,P);
  // In plan the front edge cuts across the corner. The four front rails
  // are approximately parallel to each other as seen from the stove bank.
  const floors=[24.86,28.36,32.57,35.5];
  const Q=(u,v,h)=>P(...skipStagePlan(u,v),h);
  const caps=[[-2.75,2.48],[-2.21,2.39],[-3.02,2.37],[-2.02,2.29]];
  const back=-1.43;
  const leg=(u,h)=>Q(u,back,h), start=24.43;
  const ochre=new Color('#bb975d');
  for(const u of [-1.39,1.34]) {
    const [,q]=skipStagePlan(u,back);
    beam(batch,P(9.15,q,start),leg(u,start),0.43,0.66,iron);
    beam(batch,P(9.15,q,23.28),leg(u,start),0.34,0.33,steel);
    beam(batch,P(9.15,q,23.28),P(9.15,q,38),0.41,0.46,steel);
    beam(batch,leg(u,start),leg(u,37.01),0.22,0.22,steel);
    beam(batch,P(10.35,q,start),leg(u,32.03),0.23,0.24,steel);
    beam(batch,P(10.21,q,34.24),leg(u,34.24),0.31,0.5,iron);
    beam(batch,P(10.31,q,31.9),leg(u,34.39),0.23,0.21,steel);
  }
  for(const s of [9.17,12.08,15.24]) {
    beam(batch,P(s,3.65,start),P(s,9.02,start),0.42,0.63,steel);
    beam(batch,P(s,3.65,37.41),P(s,8.4,37.41),0.29,0.48,steel);
  }
  // The dark return is behind the inspection platforms. It leaves the
  // vertical ladder and the low pipe at the right-hand edge in view.
  for(const u of [-1.23,-0.36,0.61,1.27])
    beam(batch,Q(u,-1.3,24.19),Q(u,-1.3,35.54),0.11,0.16,band);
  for(const i of [0,1,2]) {
    const lo=floors[i]+0.15, hi=floors[i+1]-0.41;
    sheetPanels(batch,(u,y,d)=>Q(u,-1.37+d,y),-1.36,1.28,()=>lo,()=>hi,dark,i);
    beam(batch,Q(-1.42,-1.25,hi),Q(1.42,-1.25,hi),0.16,0.18,iron);
  }
  for(const [i,h] of floors.entries()) {
    const [u0,u1]=caps[i];
    grating(batch,Q,u0,u1,back,0.1,h);
    const at=(u,v)=>Q(u,v,h);
    if (i===2) {
      // Separate the bridge gate from the fixed ladder at the right.
      deckEdge(batch,[at(u0,0.1),at(0.83,0.1),at(0.83,1.18),at(u1,1.18)],ochre);
      grating(batch,Q,0.83,u1,0.1,1.18,h);
      for(const u of [0.88,2.33])
        beam(batch,Q(u,0,h-0.87),Q(u,1.07,h-0.14),0.13,0.16,steel);
    } else deckEdge(batch,[at(u0,0.1),at(u1,0.1)],ochre);
    if (i!==3) deckEdge(batch,[at(u0,back),at(u0,0.1)],band);
    // Gate to the fixed ladder at the east end.
    deckEdge(batch,[at(u1,-0.21),at(u1,0.1)],band);
    deckEdge(batch,[at(u1,back),at(u1,-1.12)],band);
    grating(batch,Q,u1,2.64,-1.1,-0.24,h);
    for(const u of [u0+0.16,0,u1-0.16]){
      beam(batch,Q(u,back,h-0.14),Q(u,0.06,h-0.14),0.13,0.25,steel);
      // Shallow brackets above the bridge entrance, deep knees elsewhere.
      const depth=i===3 ? 0.61 : 1.12;
      beam(batch,Q(u*0.68,back,h-depth),Q(u,0.02,h-0.27),0.12,0.17,brace);
    }
    for(const v of [back,0.02])beam(batch,Q(u0,v,h-0.22),Q(u1,v,h-0.22),0.17,0.24,steel);
    if(i===1 || i===3){
      for(const u of [-0.32,0.41])
        beam(batch,at(u,0.13),Q(u,0.13,h+0.36),0.07,0.06,band);
      beam(batch,at(-0.31,0.13),at(0.4,0.13),0.09,0.45,usedSteel);
    }
  }
  for(const u of [-1.48,0.81]){
    beam(batch,Q(u,0,24.45),Q(u,0,35.63),0.09,0.09,steel);
    beam(batch,Q(u,back,24.24),Q(u,0,24.24),0.26,0.33,steel);
  }
  stageLadder(batch,detail,(u,v,h)=>Q(2.64+v,u-0.68,h),floors[0],floors[3],floors.slice(1,3));
  // Landing between the rear frame and the corner of the four service floors.
  // The approach from the tower splits before the cabin at the stair head.
  const roof=floors[3], h=37.76;
  const room=new Color('#785841'), coldPanel=new Color('#777062');
  const bars=(s,q,t,v,z,w=.23,d=.38,col=iron)=>beam(batch,P(s,q,z),P(t,v,z),w,d,col);
  const sides=[-1,1];
  const bearing=(s,q,z,t,v,w,a=.21,d=.25)=>beam(batch,P(s,q,z),P(t,v,w),a,d,steel);
  const topRail=(...run)=>deckEdge(batch,run.map(([s,q])=>P(s,q,h)),band);
  const topFloor=(a,b,c,d)=>slab(batch,P,a,b,c,d,h,grate,.22);
  topFloor(8.82,11.69,6.55,7.86);
  topFloor(10.27,11.42,7.86,11.96);
  topFloor(8.5,11.69,11.96,15.29);
  topFloor(9.24,10.27,10.43,11.96);
  topRail([8.83,6.55],[11.66,6.55],[11.42,10.6]);
  topRail([8.85,7.84],[10.26,7.84],[10.26,10.45],[9.24,10.45],[9.24,11.96],[8.5,11.96],
    [8.5,15.28],[11.67,15.28],[11.67,11.85]);
  for(const q of [6.62,7.81,10.55,12.05,15.17])bars(8.57,q,11.67,q,h-.31);
  for(const s of [8.59,10.3,11.25])bars(s,7.24,s,15.22,h-.37,.23,.41);
  for(const s of [8.67,11.49]){
    bearing(s,8.09,33.37,s,14.89,h-.62,.26,.31);
    bearing(s,8.06,35.1,s,11.25,h-.48,.2,.24);
  }
  // A short flight from the return at shaft level to the inspection stack.
  const A=P(11.41,11.39,h), B=Q(-2.02,-.66,roof);
  const toe=mix(B,A,.26);
  toe[1]=B[1];
  beam(batch,lift(B,-.1),lift(toe,-.1),1.02,.2,grate);
  batch.routes?.deck(B,toe,1.02);
  stairFlight(batch,toe,A,1.02,steel);
  for(const w of sides)beam(batch,P(11.41,11.39+w*.51,h-.38),Q(-2.02,-.66+w*.51,roof-.49),.15,.21,iron);
  // Low cabin on the tower side of the elbow, long wall facing the photographer.
  for(const q of [12.26,15.1])
    sheetPanels(batch,(s,y,v)=>P(s,q+Math.sign(q-13)*v,y),8.65,10.78,()=>h,()=>39.94,room);
  for(const s of [8.65,10.78])
    sheetPanels(batch,(q,y,v)=>P(s+Math.sign(s-9)*v,q,y),12.26,15.1,()=>h,()=>39.94,room);
  slab(batch,P,8.52,10.92,12.14,15.24,40.09,iron,.19);
  bars(9.24,12.17,10.11,12.17,38.77,.15,2.03,steel);
  bars(10.85,13.22,10.85,14.42,38.96,.14,.78,iron);
  bars(10.92,13.28,10.92,14.36,38.96,.057,.62,coldPanel);
  bars(10.97,13.81,10.97,13.89,38.96,.07,.66,iron);
  // Valve elbow rests on an open saddle. Stop the ties below the duct.
  for(const q of [8.46,10.21]) {
    for(const s of [6.59,9.38]) {
      bearing(s,q,37.5,s,q,45.98,.22,.23);
      bearing(s,q,39.95,s===6.59?9.38:6.59,q,43.72,.14,.18);
    }
    bars(6.36,q,10.06,q,46.22,.26,.39);
    bars(6.58,q,9.89,q,39.73,.19,.25);
  }
  for(const q of [8.5,10.87]){
    bars(11.42,q,14.16,q,39.83,.23,.34);
    bearing(11.59,q,35.07,14.11,q,39.66,.23,.25);
    bearing(11.48,q,39.85,11.48,q,44.56,.16,.18);
  }
  for(const s of [11.54,13.94])bars(s,8.48,s,10.91,39.92,.19,.26);
  // Lower return wall, narrow service lines and the girder below the bottom deck.
  for(const u of [-1.66,.28,1.62]){
    beam(batch,Q(u,-1.55,23.24),Q(u,-1.55,35.71),.22,.23,iron);
    beam(batch,Q(u,-1.56,24.26),P(8.03,7.78,22.98),.21,.26,steel);
  }
  for(const u of [-1.36,-1.1,-.84]){
    formedDuct(batch,[P(8.35,9.43,25.34),Q(u,-1.97,25.34),Q(u,-1.97,33.67),
      P(10.61,9.65,34.91)],.078,band,7);
  }
  for(const z of [25.04,29.76,32.97])beam(batch,leg(-1.52,z),Q(-1.54,-2.1,z),.12,.15,brace);
  // Deep post and bracing below the bridge. This steelwork appears in both
  // the low view and the track-side photo, behind the open triangular truss.
  for(const q of [-2.53,2.53]){
    for(const s of [16.1,20.86]){
      const z=railHeight(s)-.78;
      bearing(s,q,-.38,s,q,z,.44,.48);
      bearing(s,q,23.5,8.03,q,20,.32,.34);
      bearing(s,q,23.5,8.03,q,27.35,.29,.32);
      for(const y of [20.18,24.13,28.23])bars(8.16,q,s,q,y,.28,.48);
    }
    for(const [i,z]of [16.46,20.16,24.13,28.23,32.17].entries()){
      const top=Math.min(z+3.92,railHeight(20.86)-.88);
      if(top<z+.1)continue;
      bearing(i%2?20.86:16.1,q,z,i%2?16.1:20.86,q,top,.15,.19);
      bars(16.1,q,20.86,q,z,.2,.32);
    }
  }
  for(const s of [16.1,20.86]){
    bars(s,-2.62,s,2.62,20.16,.32,.44);
    bars(s,-2.62,s,2.62,railHeight(s)-.95,.32,.41);
  }
  // Tapered skirt only behind the lower galleries. Keep the bay below
  // the hoist and the central slot of the stair flights open.
  for(const s of [14.35,16.82,19.2]){
    bearing(s,3.13,19.94,s,3.13,railHeight(s)-.96,.23,.24);
  }
  sheetPanels(batch,(s,y,v)=>P(s,3.07+v,y),14.35,19.21,()=>20.19,()=>30.92,scaledSteel);
  for(const y of [20.15,24.35,27.94,30.93]){
    bars(14.24,3.21,19.36,3.21,y,.17,.26);
    bars(16.85,2.51,16.85,3.28,y,.21,.29);
  }
}

function shaftGalleries(batch,detail,p,f,g,hs,hq) {
  const darkPlate = new Color('#423e3b'), oxide = new Color('#714d3c');
  const y = i => g + f.levels[i]*f.height + 0.06;
  for (const face of [-1,1,0]) {
    const wall = (u,d,h) => face ? p(u,face*(hq+d),h) : p(-hs-d,u,h);
    const end = face===-1 ? 4.07 : face===1 ? 2.43 : 7.47;
    for (const i of [0,1,2,3,4]) {
      const bottom = y(i), top = y(i+1);
      const start = i===0 ? -5.9 : -7.4;
      const paint = i===2 ? oxide : i%2 ? darkPlate : steel;
      const edge = i===1 || i===4 ? 1.29 : 0.94;
      beam(batch,wall(start,edge,bottom-0.42),wall(end,edge,bottom-0.42),0.3,0.83,paint);
      for(let j=0;j<4;j++){
        const a=start+(end-start)*j/4, b=start+(end-start)*(j+1)/4;
        if(i!==0 && (i===4 || (i+j+(face+1))%4!==1)) {
          const sill = bottom+0.14, crown = top-(j%2 ? 1.05 : 1.84);
          const gate=face===-1&&i===3?-2.56:face===-1&&i===4?-3.43:face===1&&i===4?2.71:null;
          const cover=(l,r,lo)=>{if(r>l&&crown>lo)sheetPanels(batch,(u,h,d)=>wall(u,.21+d,h),l,r,()=>lo,()=>crown,paint,i+j)};
          if(gate==null||gate+.72<=a||gate-.72>=b)cover(a,b,sill);
          else {
            cover(a,gate-.72,sill);
            cover(gate+.72,b,sill);
            cover(Math.max(a,gate-.72),Math.min(b,gate+.72),bottom+2.36);
          }
          beam(batch,wall(a,0.34,crown),wall(b,0.34,crown),0.16,0.21,band);
        }
        beam(batch,wall(a,0.36,bottom),wall(a,0.36,top),0.2,0.25,steel);
        beam(batch,wall(a,0,bottom-1.47),wall(a,edge,bottom-0.43),0.22,0.23,brace);
      }
    }
    // Paired return headers step around the pipe banks at the corners.
    for (const [i,level] of [1,3].entries()) {
      const h=y(level)+1.72, d=3.68-i*0.22;
      const l=face === 0 ? -9.12 : -6.52, u=face === 0 ? 9.18 : end-0.38;
      for (const [z,r,tint] of [[h,0.42,scaledSteel],[h+0.95,0.27,gasGrey]]) {
        duct(batch,[wall(l,0.12,z),wall(l,d-0.63,z),wall(l+0.63,d,z),
          wall(u-0.63,d,z),wall(u,d-0.63,z),wall(u,0.12,z)],r,tint,12);
        flangeRun(batch,wall(l+0.65,d,z),wall(u-0.65,d,z),r,4.5);
      }
      for (const x of [l+1.36,0,u-1.36]) {
        beam(batch,wall(x,0.15,h-0.54),wall(x,d+0.42,h-0.54),0.22,0.26,steel);
        beam(batch,wall(x,0.15,h-2.24),wall(x,d,h-0.54),0.18,0.19,brace);
        beam(batch,wall(x,d+0.32,h-0.57),wall(x,d+0.32,h+1.39),0.13,0.16,steel);
      }
    }
    // Distinct pairs of risers; each returns to a header at its own level.
    for (const [i,u] of (face<0 ? [-5.5,-3.9,0.95,2.25] : face===1 ? [-5.2,-3.4,0.56] : [-5.2,-3.4,1.4,3.07,5.32]).entries()){
      const r = [0.65,0.38,0.51,0.32,0.24][i];
      const finish = [gasGrey,usedSteel,galv,lining,cold][i];
      const lo = y(0)+2.52+i*0.67, hi=y(i%2?3:4)+2.25-0.4*i;
      const d=1.62+r+0.35*(i%2), elbow=1.45*r;
      const a=wall(u,d,lo+elbow), b=wall(u,d,hi-elbow);
      duct(batch,[wall(u,-0.01,lo),wall(u,d-elbow,lo),a,b,wall(u,d-elbow,hi),wall(u,0,hi)],r,finish,12);
      flangeRun(batch,a,b,r,4.8);
      for (const k of [1,2,3]) {
        const h=y(k)-0.52;
        if (h<lo+elbow || h>hi-elbow) continue;
        beam(batch,wall(u,0.14,h),wall(u,d,h),0.23,0.28,steel);
        collar(batch,wall(u,d,h-0.19),wall(u,d,h+0.19),r+0.09,iron,12);
        if(i%2===0) {
          const outlet=wall(u,d,h+1.24);
          duct(detail,[outlet,wall(u+0.89,d,h+1.24),wall(u+0.89,0.15,h+1.24)],0.137,cold,8);
        }
      }
    }
  }
}

// Upper service platforms and lattice jib on the skip side of No. 2.
function upperWorks(batch, roofs, f, p, g, hs, hq, railHeight) {
  const head = g+f.height, floor = head-2.12;
  const paint = new Color('#69615a'), cabinTop = floor+3.24, cap = head+5.77;
  const end = hs+3.36, qIn = 3.45, qOut = hq-1.61;
  const a=qIn-.62,b=qOut+.65,accessY=g+f.height*f.levels.at(-1)+.06;
  // Leave the aisle between the sheaves clear. The cabin and the crane
  // bearing share the cantilever on the far side of the skip bridge.
  for (const q of [qIn,qOut]) {
    beam(batch,p(hs,q,head-5.64),p(hs,q,floor),0.32,0.38,steel);
    const knee=q===qOut ? accessY+2.32 : head-5.64;
    beam(batch,p(hs,q,knee),p(end,q,floor-.27),.27,.33,brace);
    if(q===qOut)beam(batch,p(hs,q,accessY-.14),p(hs+.82,q,knee+.22),.19,.21,brace);
    beam(batch,p(hs,q,floor-0.33),p(end,q,floor-0.33),0.34,0.43,steel);
    beam(batch,p(hs,q,accessY-.11),p(end-0.16,q,accessY-.11),0.27,0.24,steel);
    beam(batch,p(end-0.36,q,accessY-.11),p(end-0.36,q,floor-0.28),0.24,0.29,steel);
  }
  grating(batch,p,hs,end-0.12,a,b,accessY);
  railing(batch,[p(10.57,b,accessY),p(end-.12,b,accessY),p(end-.12,6.25,accessY)],rail);
  railing(batch,[p(end-.12,5.07,accessY),p(end-.12,a,accessY)],rail);
  slab(batch,p,hs-0.45,end,a,b,floor,grate,0.31);
  railing(batch,[p(end-1.16,a,floor),p(hs-0.45,a,floor),p(hs-0.45,b,floor),
    p(end,b,floor),p(end,6.25,floor)],rail);
  railing(batch,[p(end,5.07,floor),p(end,a,floor)],rail);
  serviceBay(batch,roofs,p,hs+0.15,end-1.49,qIn,qOut+0.19,floor+0.03,cabinTop,paint);
  stageLadder(batch,batch,(s,q,h)=>p(end+q,5.68+s,h),accessY,cabinTop+.27,[floor]);
  for (const h of [accessY-.07,floor-0.1]) {
    for (const s of [end-0.94,end-0.3]) beam(batch,p(s,a-0.18,h),p(s,qIn,h),0.09,0.12,steel);
  }
  grating(batch,p,hs,end-0.08,a,b,cabinTop+0.27);
  railing(batch,[p(end-1.16,a,cabinTop+.27),p(hs,a,cabinTop+.27),p(hs,b,cabinTop+.27),
    p(end-.08,b,cabinTop+.27),p(end-.08,6.25,cabinTop+.27)],rail);
  railing(batch,[p(end-.08,3.84,cabinTop+.27),p(end-.08,a,cabinTop+.27)],rail);

  grating(batch,p,end-1.08,end-0.16,a-0.18,a,cabinTop+0.27);
  const sheaveY = head-1.8;
  for (const sign of [-1,1]) {
    const q = sign*1.24;

    const discAt = (v,r,fill) => collar(batch,p(hs+1.22,q+v-0.09,sheaveY),p(hs+1.22,q+v+0.09,sheaveY),r,fill,16);
    discAt(0,1.04,band);
    for (const v of [-0.165,0.165]) discAt(v,1.13,iron);
    discAt(sign*0.32,0.35,usedSteel);
    // The haul line starts on the skip and meets this sheave in skipBridge.
    const post = sign*2.36;
    beam(batch,p(hs+0.89,post,head-5.73),p(hs+0.89,post,head+0.43),0.35,0.42,steel);
    beam(batch,p(hs+0.89,post,head-5.31),p(hs+3.23,post,head-0.08),0.19,0.26,brace);
    beam(batch,p(hs+0.87,post,head+0.25),p(hs+3.37,post,head+0.25),0.31,0.41,steel);
    sheetPanels(batch,(s,y,d)=>p(s,post+sign*d,y),hs+0.9,hs+3.29,()=>head-1.23,()=>head+0.23,paint);
  }
  collar(batch,p(hs+1.22,-2.43,sheaveY),p(hs+1.22,2.43,sheaveY),0.16,steel,12);
  cover(roofs,p,hs+0.52,hs+3.59,-2.62,2.62,q=>head+0.52-0.045*q,roof);
  // The 2007 low-angle view shows the open braced landing across the
  // head of the incline. Stay above the two haul lines, with a clear
  // centre bay between the side bents down to the tipping tracks.
  const brow=14.43, apron=53.69;
  const at=(s,q,h)=>p(s,q,g+h);
  for(const sign of [-1,1]){
    const q=sign*2.64, out=sign*3.46;
    const high=at(brow,q,apron-0.21), a=at(hs+3.32,q,58.48);
    const toe=at(brow,q,railHeight(brow)+4.6);
    beam(batch,high,toe,0.24,0.26,steel);
    beam(batch,at(hs+3.32,q,50.85),high,0.19,0.24,steel);
    beam(batch,at(hs+3.32,q,57.8),lift(toe,0.1),0.16,0.18,brace);
    beam(batch,at(hs+3.32,q,50.85),at(brow,q,50.85),0.22,0.27,iron);
    const braceFoot=brow+3.54;
    beam(batch,at(brow,q,50.85),at(braceFoot,sign*f.bridgeWidth/2,
      railHeight(braceFoot)+0.78+f.hearth*0.415-0.31),0.21,0.22,steel);
    for (const h of [0,-1.12])beam(batch,lift(a,h),lift(high,h),0.26,0.33,steel);
    for(let i=0;i<4;i++)beam(batch,mix(a,high,i/4),lift(mix(a,high,(i+1)/4),-1.12),0.135,0.15,brace);
    // Keep the girder and sheave housing on the inboard side of each flight.
    const lane=sign*3.28;
    if(sign>0){
      stairFlight(batch,at(end-.08,4.44,59.39),at(brow+.36,4.44,apron),.94);
      grating(batch,at,brow+.36,brow+1.46,2.82,5.03,apron);
      deckEdge(batch,[at(brow+.36,5.03,apron),at(brow+1.46,5.03,apron),at(brow+1.46,2.82,apron)],band);
      beam(batch,at(brow,q,apron-1.47),at(brow+1.3,4.89,apron-.15),.16,.23,brace);
      continue;
    }
    stairFlight(batch,at(hs+2.44,lane,58.63),at(brow-1.01,lane,apron),.9);
    for(const [s0,s1,h] of [[hs+1.38,hs+2.44,58.63],[brow-1.01,brow+.56,apron]]){
      const a=h===apron?3.46:2.56;
      grating(batch,at,s0,s1,sign<0?-3.80:a,sign<0?-a:3.8,h);
      railing(batch,[at(s0,sign*3.8,h),at(s1,sign*3.8,h)],rail);
      beam(batch,at(s1,q,h-.76),at(s1,sign*3.8,h-.13),.12,.16,brace);
    }
    beam(batch,at(brow-0.97,out,apron-0.27),at(brow+0.55,out,apron-0.27),0.18,0.27,iron);
    beam(batch,at(brow,q,apron-1.46),at(brow,out,apron-0.26),0.17,0.19,brace);
  }
  grating(batch,p,brow-1.01,brow+0.56,-3.46,3.46,g+apron);
  deckEdge(batch,[at(brow+.56,-3.8,apron),at(brow+.56,2.82,apron)],band);
  railing(batch,[at(brow-1,-2.31,apron),at(brow-1,2.31,apron)],greyRail);
  for(const s of [brow-0.96,brow+0.5])beam(batch,at(s,-3.46,apron-0.29),at(s,3.46,apron-0.29),0.26,0.43,iron);
  beam(batch,at(brow,-2.64,apron-1.35),at(brow,2.64,apron-1.35),0.26,0.29,steel);
  for(let i=0;i<6;i++)beam(batch,at(brow,-2.64+i*0.88,apron-1.35),at(brow+0.51,-1.76+i*0.88,apron-0.39),0.13,0.16,brace);
  // The upper jib has a level bottom chord, a tapered web and an inboard hoist.
  const c = (t,w,y) => p(-.27+t*.963+w*.2695,5.74-t*.2695+w*.963,cap+y+3.07);
  const deckY=cap+2.08;
  // The two rows of crane posts stand on headers above the top walk.
  // Keep their feet either side of the access from the stair tower.
  const seat=head-3;
  for(const s of [-1.03,2.62,6.35]){
    beam(batch,p(s,7.8,accessY-.21),p(s,7.8,seat),.26,.32,steel);
    beam(batch,p(s,7.8,seat-.15),p(s,3.45,seat-.15),.31,.36,steel);
    beam(batch,p(s,6.23,accessY-.12),p(s,3.45,seat-.22),.22,.24,brace);
  }
  for(const q of [3.65,7.82]){
    beam(batch,p(-1.19,q,seat-.19),p(6.52,q,seat-.19),.46,.41,iron);
    beam(batch,p(-1,q,seat),p(-1,q,deckY),0.35,0.4,steel);
    beam(batch,p(6.3,q,seat),p(6.3,q,deckY),0.35,0.4,steel);
    beam(batch,p(-1,q,deckY-0.33),p(6.3,q,deckY-0.33),0.39,0.66,steel);
    beam(batch,p(6.3,q,head+3),p(-1,q,deckY-0.38),0.22,0.28,brace);
  }
  slab(batch,p,-1.36,6.64,3.3,8.25,deckY,grate,0.28);
  railing(batch,[p(-1.3,3.4,deckY),p(-1.3,8.14,deckY),p(4.33,8.14,deckY)],rail);
  railing(batch,[p(5.51,8.14,deckY),p(6.55,8.14,deckY),p(6.55,3.4,deckY)],rail);
  const stage=g+60.68;
  grating(batch,p,4.32,5.52,8.25,9.28,deckY);
  for(const s of [4.32,5.52]){
    railing(batch,[p(s,8.14,deckY),p(s,9.28,deckY)],rail);
    beam(batch,p(s,7.82,deckY-1.32),p(s,9.28,deckY-.12),.13,.16,steel);
  }
  // Take access from the roof of the elbow hood, clear of the curved uptake.
  grating(batch,p,4.32,5.67,8.21,9.28,stage);
  for(const q of [8.21,9.28]){
    beam(batch,p(4.32,q,stage-.23),p(6.3,q,stage-.23),.19,.32,steel);
    beam(batch,p(4.34,q,stage-.15),p(5.91,q,stage-1.28),.13,.14,brace);
  }
  railing(batch,[p(4.32,9.28,stage),p(4.32,8.21,stage),p(5.67,8.21,stage)],rail);
  stageLadder(batch,batch,(s,q,y)=>p(4.92+s,9.28+q,y),stage,deckY);
  for (const q of [qIn,qOut]) {
    beam(batch,p(end-0.86,q,floor),p(end-0.86,q,cap+0.16),0.28,0.32,steel);
  }
  beam(batch,p(end-0.86,qOut,cap+0.1),p(end-0.86,qIn,cap+0.1),0.52,0.35,steel);
  // Overhung slewing post above the west edge of the high platform. Keep
  // the triangular jib clear of the cabin roof and the skip sheaves.
  for(const q of [4.65,6.91]){
    beam(batch,p(-1.29,q,deckY+.06),p(2.04,q,deckY+.06),.32,.26,iron);
    beam(batch,p(-1.26,q,deckY+.21),p(-.27,5.74,deckY+2.29),.18,.21,steel);
    beam(batch,p(1.98,q,deckY+.21),p(-.27,5.74,deckY+1.92),.22,.19,steel);
  }
  collar(batch,c(0,0,-1.13),c(0,0,-.33),.82,iron,16);
  collar(batch,c(0,0,-.31),c(0,0,6.73),.173,steel,12);
  for(const z of [deckY-1.06,deckY-.35]){
    beam(batch,p(-1.36,3.31,z),p(6.66,3.31,z),.22,.34,iron);
    beam(batch,p(-1.36,8.23,z),p(6.66,8.23,z),.22,.34,iron);
  }
  // Narrow service floor under the crane, connected to the valve canopy.
  const floorH=head+4.39;
  for(const a of [-.97,2.54,6.29]){
    beam(batch,p(a,-2.84,floorH-.33),p(a,6.17,floorH-.33),.28,.4,steel);
    beam(batch,p(a,3.54,deckY-.59),p(a,-2.79,floorH-.32),.13,.16,steel);
    beam(batch,p(a,1.3,head+1.36),p(a,-2.79,floorH-.41),.21,.23,iron);
  }
  slab(batch,p,-1.11,6.45,-2.95,-1.39,floorH,grate,.24);
  slab(batch,p,-1.13,.22,-1.39,3.62,floorH,grate,.24);
  railing(batch,[p(6.39,-1.4,floorH),p(6.39,-2.91,floorH),
    p(-1.11,-2.91,floorH),p(-1.11,3.41,floorH)],rail);
  stairFlight(batch,p(5.89,-1.57,floorH),p(5.89,3.31,deckY),1.04,steel);
  for(const q of [3.45,7.8]){
    for(const s of [-1.03,2.62,6.35])beam(batch,p(s,q,head-3),p(s,q,deckY-.2),.23,.26,iron);
    for(const s of [-.99,2.67]){
      beam(batch,p(s,q,head+.36),p(s+3.47,q,deckY-1.2),.19,.19,steel);
      beam(batch,p(s,q,deckY-1.2),p(s+3.47,q,head+.36),.16,.18,steel);
    }
  }
  for (const h of [0.74,2.62,5.98]) collar(batch,c(0,0,h-0.14),c(0,0,h+0.15),0.43,band,10);
  const lower = (i,w) => c(i*1.845,w,3.34);
  const upper = (i,w) => c(i*1.845,w,5.95-i*.397);
  for (const w of [-0.46,0.46]) {
    beam(batch,c(-1.97,w,0.32),lower(0,w),0.16,0.21,brace);
    beam(batch,lower(0,w),lower(5,w),0.16,0.21,steel);
    beam(batch,upper(0,w),upper(5,w),0.16,0.19,steel);
    for (let i=0;i<=5;i++) {
      beam(batch,lower(i,w),upper(i,w),0.12,0.14,band);
      if (i<5) beam(batch,lower(i,w),upper(i+1,w),0.11,0.12,brace);
      if (w>0) beam(batch,lower(i,-w),lower(i,w),0.12,0.14,steel);
    }
  }
  beam(batch,c(-1.97,-.65,.32),c(-1.97,.65,.32),.54,.41,iron);
  for (const u of [.42,.77,1.12]){
    beam(batch,c(-1.94,-.76,u),c(-1.94,.76,u),.62,.3,scaledSteel);
  }
  for (const w of [-.41,.41]){
    beam(batch,c(-1.91,w,1.16),upper(0,w),.075,.087,iron);
    for(const h of [.78,1.43,2.12,2.79])beam(batch,c(0,w,h),c(-.18,w,h),.11,.12,steel);
  }
  for (const w of [-0.26,0.26]) beam(batch,lower(2,w),c(3.72,w,-0.21),0.063,0.063,iron);
  collar(batch,c(3.72,-0.34,-0.2),c(3.72,0.34,-0.2),0.37,band,12);
  pipe(batch,[c(3.72,0,-0.44),c(3.72,0,-0.75),c(4.01,0,-0.99),c(4.28,0,-0.68)],0.094,iron,8);
  for (const q of [hq+0.16,-hq-0.16]) {
    const side = Math.sign(q);
    const y = g+f.height*f.skipLanding;
    const edge = hs+2.8;
    beam(batch,p(hs,q,y-3.68),p(edge,q,y),0.29,0.34,brace);
    beam(batch,p(hs,q,y),p(edge,q,y),0.35,0.43,steel);
    grating(batch,p,hs+0.87,edge,q>0?q-1.38:q,q>0?q:q+1.38,y+0.15);
    railing(batch,[p(hs+0.87,q,y+0.15),p(edge,q,y+0.15),p(edge,q-side*1.38,y+0.15)],rail);
  }
}

function craneSpan(batch, roofs, detail, f, g, at) {
  const cfg = f.crane, p = frame(f.x, f.z, ...furnaceAxis(f));
  const run = Math.hypot(cfg.column[0] - f.x, cfg.column[1] - f.z);
  const half = cfg.width / 2, depth = cfg.towerLength / 2;
  const base = at(...cfg.column), deck = g + cfg.deck;
  const paint = new Color(cfg.wall ?? '#4b667e');
  const liftFrame = new Color('#684a3b');
  const corners = y => [p(run - depth, -half, y), p(run + depth, -half, y),
    p(run + depth, half, y), p(run - depth, half, y)];
  const feet = corners(base).map(point => groundAt(at, point));
  const heads = corners(deck - 0.9);
  for (let i = 0; i < feet.length; i++) {
    beam(batch, lift(feet[i], -0.24), lift(feet[i], 0.96), 1.52, 1.59, concrete);
    beam(batch, lift(feet[i], 0.55), heads[i], 0.55, 0.63, liftFrame);
  }

  const y = fraction => base + (deck - 1.06 - base) * fraction;
  const floors = [0.00, 0.18, 0.36, 0.53, 0.71, 0.86, 1.00].map(y);
  let lower = feet.map(point => lift(point, 0.56));
  for (let i = 1; i < floors.length; i++) {
    const level = floors[i], upper = corners(level);
    for (let j = 0; j < upper.length; j++) {
      const next = (j + 1) % upper.length;
      beam(batch, upper[j], upper[next], 0.40, 0.62, liftFrame);
      // Portal for the narrow-gauge train on both transverse faces.
      if (i === 1 && j % 2 === 0) {
        beam(batch, mix(lower[j], upper[j], 0.67), mix(lower[next], upper[next], 0.67), 0.28, 0.32, steel);
        for (const k of [j,next])
          beam(batch, mix(lower[k],upper[k],0.67), mix(upper[j],upper[next],0.5),0.19,0.21,brace);
        continue;
      }
      beam(batch, lower[j], upper[next], 0.20, 0.25, brace);
      beam(batch, lower[next], upper[j], 0.20, 0.25, liftFrame);
    }
    // Leave the bucket shaft clear through all landings.
    for (const [u, v] of [[-half - 0.57, -1.52], [1.52, half + 0.57]]) {
      grating(batch, p, run - depth - 0.34, run + depth + 0.82, u, v, level + 0.18);
    }
    for (const [u, v] of [[-depth - 0.34, -2.62], [0.42, depth + 0.82]]) {
      grating(batch, p, run + u, run + v, -1.52, 1.52, level + 0.18);
    }
    const walk = corners(level + 0.19);
    railing(batch, walk, rail, true);
    const edge=run+depth, end=(i%2?1:-1)*(half-.81), side=Math.sign(end);
    const lane=edge+(i%2?2.74:1.60), last=i===floors.length-1;
    const h=last?deck-.23:level+.18, lip=last?-half-1.245:end+side*1.07;
    stairFlight(batch,p(lane,-end,floors[i-1]+.18),p(lane,end,h),1.08,stairsPaint);
    const inner=edge+1.02,outer=edge+3.32;
    slab(batch,p,inner,outer,Math.min(end,lip),Math.max(end,lip),h,grate,.2);
    railing(batch,[p(outer,end,h),p(outer,lip,h),p(inner,lip,h)],rail);
    if(last){
      slab(batch,p,edge+.73,inner,-half-1.245,-half-.28,h,grate,.2);
      railing(batch,[p(inner,end,h),p(inner,-half-.28,h),p(edge+.73,-half-.28,h)],rail);
    }else railing(batch,[p(inner,lip,h),p(inner,end,h)],rail);
    if(i===1)slab(batch,p,inner,outer,-half-.45,-end,floors[0]+.18,grate,.18);
    beam(batch,p(edge,side*half,level-.87),p(outer,end+side*.78,h-.19),.21,.27,steel);
    lower = upper;
  }

  // The tower has two enclosed bays and open landings between them.
  for (const [a, b, low, high] of [
    [run - depth + 0.14, run + depth - 0.1, floors[2] + 0.24, floors[3] - 0.33],
    [run - depth - 2.4, run + depth - 0.16, floors[5] - 0.59, deck - 1.42],
  ]) {
    for (const side of [-1, 1]) {
      const q = side * (half + 0.12);
      sheetPanels(batch, (s, y, d) => p(s, q + side * d, y), a, b, () => low, () => high, paint, a);
      const s = side < 0 ? a : b;
      sheetPanels(batch, (q, y, d) => p(s + side * d, q, y), -half, half, () => low, () => high, paint, s);
    }
    for (const [u, v] of [[-half - 0.18, -1.52], [1.52, half + 0.18]]) {
      cover(roofs, p, a, b, u, v, () => high + 0.06, roof);
    }
    for (const [u, v] of [[a, run - 2.62], [run + 0.42, b]]) cover(roofs, p, u, v, -1.52, 1.52, () => high + 0.06, roof);
  }

  const start = f.boxedTop ? f.topHouse[0] / 2 : -f.frameSpan[0] / 2 - 0.44;
  const end = run + depth + .86;
  const side = half + 0.28, eave = deck + 6.75, sill = deck + 2.8;
  const bridgePaint = new Color(cfg.bridgeWall ?? '#a4a193');
  const ridge = q => eave + 0.95 * (1 - Math.abs(q / side));
  // The bucket and the moving hoist need an uninterrupted opening between
  // the longitudinal girders. Cross ties run under the roof, above the trolley.
  const bays = Math.ceil((end-start)/4.45);
  for (let i=0; i<=bays; i++) {
    const a = start+(end-start)*i/bays, b = start+(end-start)*(i+1)/bays;
    beam(batch,p(a,-side,eave-0.22),p(a,side,eave-0.22),0.21,0.29,liftFrame);
    if (i===bays) break;
    for (const q of [-side,side]) {
      beam(batch,p(a,q,deck),p(b,q,deck),0.28,0.29,liftFrame);
      beam(batch,p(a,q,deck),p(a,q,deck-1.46),0.22,0.23,liftFrame);
      beam(batch,p(a,q,deck-(i%2)*1.46),p(b,q,deck-((i+1)%2)*1.46),0.17,0.18,brace);
    }
  }
  for (const sign of [-1, 1]) {
    const q = sign * side;
    sheetPanels(batch, (s, y, d) => p(s, q + sign * d, y), start, end, () => sill, () => eave, bridgePaint, sign);
    beam(batch,p(start-0.14,q,eave+0.04),p(end+0.16,q,eave+0.04),0.44,0.48,soot);
    beam(batch,p(start,q,deck-1.46),p(end,q,deck-1.46),0.31,0.43,steel);
    beam(batch, p(start, q, eave), p(end, q, eave), 0.22, 0.23, steel);
    beam(batch, p(start, q, sill), p(end, q, sill), 0.17, 0.25, band);
    for (let s = start; s < end; s += 4.45) {
      beam(batch, p(s, q, deck - 0.21), p(s, q, eave), 0.21, 0.23, liftFrame);
      beam(batch, p(s, q, deck + 0.04), p(Math.min(s + 3.1, end), q, sill), 0.11, 0.13, steel);
    }
    cover(roofs, p, start - 0.25, end + 0.25, Math.min(0, q), Math.max(0, q), ridge, roof);
    const outer = q + sign * 0.965;
    const path = s => p(s,q + sign * 0.51,deck-0.33);
    const reach=end-.12;
    beam(batch,path(start),path(reach),.91,.20,grate);
    batch.routes?.deck(lift(path(start),.1),lift(path(reach),.1),.91);
    for (const [from,to] of (sign>0 ? [[start,21.3],[22.78,reach]] : [[start,run-depth-3.38],[run-depth-2.22,reach]])) {
      railing(batch,[p(from,outer,deck-0.23),p(to,outer,deck-0.23)],rail);
      if(Math.max(10,from)<Math.min(run-10,to))sheetPanels(batch,(s,y,d)=>p(s,outer+sign*(0.06+d),y),Math.max(10,from),Math.min(run-10,to),
        ()=>deck-0.22,()=>deck+1.09,new Color('#8c9ba2'),sign);
    }
    const railQ = sign * (side - 0.54);
    // Continue the runway inside the furnace head, over the charge lock.
    const railY = deck+4.66, back = -f.topHouse[0]/2+0.36;
    beam(batch,p(back,railQ,railY),p(end,railQ,railY),0.24,0.44,steel);
    for (let i=0;i<=bays;i++) {
      const s = start+(end-start)*i/bays;
      beam(batch,p(s,q,railY-0.96),p(s,railQ,railY-0.24),0.18,0.24,brace);
    }
    beam(batch,p(back,railQ,railY-0.18),p(back,railQ,deck-0.41),0.26,0.36,steel);
  }
  bridgeEquipment(batch,roofs,f,p,deck,run,side,depth);
  for (const sign of [-1, 1]) {
    const q = sign * side;
    sheetPanels(batch, (u, y, d) => p(end + d, u, y), Math.min(0, q), Math.max(0, q),
      () => deck + 0.32, ridge, bridgePaint, end);
    beam(batch, p(start, q, deck), p(start, q, eave), 0.22, 0.23, liftFrame);
    beam(batch, p(start, q, eave), p(start, 0, ridge(0)), 0.22, 0.22, steel);
    beam(batch, p(start, q, eave - 0.71), p(start, sign * 1.85, ridge(sign * 1.85) - 0.10), 0.16, 0.19, liftFrame);
  }
  const [hs, hq] = f.frameSpan.map(w => w / 2);
  for (const s of [-hs, hs]) beam(batch, p(s, -hq, deck - 1.41), p(s, hq, deck - 1.41), 0.55, 0.81, liftFrame);
  // The curve and the wagon are visible in ZAVODFOTO 1721500, frames 013
  // and 017. The continuation along the reach of the ore cranes is inferred.
  // Cross the shunting track squarely, then turn west inside the ore yard.
  const route = cfg.route;
  const line=track(route.map(([s,q])=>{
    const [x,,z]=p(run+s,q,0);
    return [x,z];
  }),at,(_,x,z)=>{
    // Match the 0.30 m rail heads of bf-shunting across the diamond.
    const distance=Math.abs((x+185.4433)*0.5+(z+156.2083)*0.8660254);
    return at(x,z)+0.15+0.15*clamp((7-distance)/5,0,1);
  });
  const center = 5.85;
  const pos = (u,q,h) => line.point(center + u, q, h);
  // Keep the rail heads continuous around curves. Main-line sleepers and
  // ballast don't belong on the paved section of the narrow gauge.
  const road = new Color('#81786c'), railHead = new Color('#514842');
  const n=Math.ceil(line.length/0.76);
  for(let i=0;i<n;i++){
    const a=i*line.length/n,b=(i+1)*line.length/n;
    beam(batch,line.point(a-0.05,0,-0.175),line.point(b+0.05,0,-0.175),1.96,0.21,road);
    for(const q of [-0.38,0.38]) {
      const A=line.point(a-0.033,q,-0.043), Z=line.point(b+0.033,q,-0.043);
      const dist=([x,,z])=>(x+185.4433)*0.5+(z+156.2083)*0.8660254;
      const d0=dist(A), d1=dist(Z);
      if(Math.min(Math.abs(d0),Math.abs(d1))>1.65) {
        beam(batch,A,Z,0.088,0.086,railHead);
        continue;
      }
      // Leave flangeways at the two main-line rail heads.
      for (const [lo,hi] of [[-5,-0.84],[-0.60,0.60],[0.84,5]]) {
        const t0=clamp((d0-hi)/(d0-d1),0,1),t1=clamp((d0-lo)/(d0-d1),0,1);
        if(t1>t0)beam(batch,mix(A,Z,t0),mix(A,Z,t1),0.088,0.086,railHead);
      }
    }
  }
  for(const a of [0.2,line.length-0.21])
    beam(batch,line.point(a,-0.61,0.12),line.point(a,0.61,0.12),0.21,0.27,steel);
  const ochre = new Color('#bd913e'), oxide = new Color('#966050'), glass = new Color('#273337');
  for (const u of [-0.77, 0.77, 2.58, 4.99]) {
    for (const q of [-0.38, 0.38])
      collar(batch,pos(u,q-0.09,0.26),pos(u,q+0.09,0.26),0.26,iron,12);
  }
  for (const q of [-0.61,0.61]) {
    beam(batch,pos(-1.42,q,0.59),pos(1.42,q,0.59),0.23,0.19,redOxide);
    for(const u of [-0.77,0.77]){
      slab(batch,pos,u-0.20,u+0.20,q-0.12,q+0.12,0.5,steel,0.36);
      collar(detail,pos(u,q,0.32),pos(u,q*1.27,0.32),0.126,band,10);
    }
  }
  slab(batch,pos,-1.26,1.26,-0.58,0.58,0.68,band,0.14);
  beam(batch,pos(1.24,0,0.53),pos(1.84,0,0.53),0.20,0.16,iron);
  const [x,y0,z] = pos(0,0,0.68);
  for (const [a,b,r,t,c] of [[0,0.08,0.7,0.7,steel],[0.08,0.59,0.62,1.14,oxide],
    [0.59,1.55,1.14,1.14,oxide],[0.32,0.36,1.055,1.055,rust],[1.53,1.58,1.15,1.15,redOxide],
    [1.39,1.92,0.059,0.059,usedSteel],[1.92,2.01,0.127,0.127,ochre]])
    shell(batch,x,z,y0+a,y0+b,r,t,c,24);
  disc(batch,x,z,y0+0.36,1.055,steel,24);
  disc(batch,x,z,y0+1.45,1.135,soot,24);
  disc(batch,x,z,y0+2.01,0.127,ochre,12);
  for (let i=0;i<16;i++) {
    const pt=(r,h)=>pos(r*Math.cos(i*TAU/16),r*Math.sin(i*TAU/16),h+0.68);
    beam(batch,pt(1.03,0.36),pt(1.12,0.59),0.041,0.07,band);
  }
  slab(batch,pos,1.71,5.91,-0.72,0.72,0.57,oxide,0.25);
  slab(batch,pos,1.87,5.7,-0.68,0.68,1.31,ochre,0.85);
  slab(batch,pos,4.37,5.69,-0.68,0.68,2.37,ochre,1.06);
  slab(batch,pos,4.29,5.79,-0.74,0.74,2.44,yellow,0.08);
  for (const u of [4.35,5.71]) slab(batch,pos,u-0.013,u+0.013,-0.54,0.54,2.24,glass,0.67);
  for (const sign of [-1,1]) {
    for (const a of [2.58,3.64]) {
      const q=sign*0.69;
      beam(detail,pos(a-0.31,q,0.96),pos(a+0.31,q,0.96),0.04,0.13,iron);
      beam(detail,pos(a,q,0.58),pos(a,q,0.92),0.04,0.16,iron);
    }

  }
  // Cantilevers carry a single wire, clear of the hoist over the wagon.
  const hangers=[[3.4,3.6],[8.4,3.6],[15,4.35],[24,6.42],[31,6.42],
    [42,6.42],[49,4.7],[56,3.6],[line.length-center-0.75,3.6]];
  for (const [i,[u,h]] of hangers.entries()) {
    const side=i===0 ? 2.55 : u===31 ? -1.67 : 1.67;
    if(i) beam(batch,pos(u,side,-0.31),pos(u,side,h+0.46),0.115,0.125,steel);
    beam(batch,pos(u,-0.19*Math.sign(side),h+0.32),pos(u,side,h+0.32),0.092,0.105,band);
    beam(detail,pos(u,0,h+0.32),pos(u,0,h),0.078,0.078,iron);
    if (i) beam(batch,pos(hangers[i-1][0],0,hangers[i-1][1]),pos(u,0,h),0.037,0.037,iron);
  }
  for (const u of [4.29,5.78]) {
    collar(detail,pos(u-0.06,0,2.32),pos(u+0.06,0,2.32),0.093,lining,8);
    beam(detail,pos(u,0,1.56),pos(u,0,2.25),0.034,0.042,band);
  }
  for (const sign of [-1,1]) {
    const q=sign*0.66;
    beam(detail,pos(2.1,q,1.32),pos(4.25,q,1.32),0.045,0.04,yellow);
    beam(detail,pos(4.24,q,1.34),pos(4.24,q,2.32),0.04,0.04,steel);
  }
  beam(batch,pos(4.71,0,2.44),pos(6.6,0,3.58),0.052,0.06,iron);
  beam(batch,pos(6.6,-0.22,3.58),pos(6.6,0.22,3.58),0.065,0.07,steel);
}

function dustCatcher(batch, detail, d, at) {
  const r = d.diameter / 2, g = at(d.x, d.z), y = g + d.height, legs = d.legs ?? 5.5;
  const profile = [[g + legs * 0.68, r * 0.17], [g + legs + r * 0.70, r],
    [y - r * 0.81, r], [y - 0.38, r * 0.24], [y + 0.08, r * 0.24]];
  weatheredShell(batch, d.x, d.z, profile, new Color(d.color ?? '#755949'), d.x, 28);
  const a = g + legs + r * 0.71;
  for (const h of [a, a + (y - a) * 0.28, y - r * 0.82]) {
    shell(batch, d.x, d.z, h - 0.1, h + 0.14, r + 0.075, r + 0.075, band, 28);
  }
  const upper=d.id==='bf2_dust',gate=([x,,z])=>upper ?
    x>d.x&&Math.abs(z-d.z)<1.12 : z>d.z&&Math.abs(x-d.x)<1.12;
  if (upper) {
    // Small relief riser beside the inlet and its maintenance gallery.
    const p = frame(d.x,d.z,-0.46947156,-0.88294759), level = y-r*1.42;
    const [x,,z] = p(r*0.69,0,0);
    shell(batch,x,z,level,y+2.95,0.91,0.78,scaledSteel,18);
    for (const h of [y+0.4,y+2.74]) shell(batch,x,z,h,h+0.15,0.91,0.91,band,18);
    disc(batch,x,z,y+2.97,0.78,soot,18);
    platform(batch,d.x,d.z,level,r,grate,1.04,24,gate);
  }
  const points = Array.from({ length: 4 }, (_, i) => radial(d.x, d.z, a, r * 0.85, (i + 0.5) * TAU / 4));
  for (const [i, point] of points.entries()) {
    const foot = groundAt(at, point);
    beam(batch, foot, lift(foot, 0.64), 1.15, 1.15, concrete);
    beam(batch, lift(foot, 0.45), point, 0.46, 0.55, steel);
    beam(batch, lift(foot, 1.26), lift(points[(i + 1) % 4], -0.45), 0.21, 0.26, brace);
  }
  platform(batch,d.x,d.z,a+.22,r,grate,.99,20,gate);
  const p=upper ? frame(d.x,d.z,0,-1) : frame(d.x,d.z,1,0);
  stageLadder(batch,detail,(s,q,h)=>p(s,r+1+q,h),groundAt(at,p(0,r+1.61,0))[1]+.12,
    upper?y-r*1.42:a+.22,upper?[a+.22]:[],true);
  collar(batch, [d.x, g + 0.24, d.z], [d.x, g + legs * 0.69, d.z], r * 0.15, soot, 12);
  collar(batch, [d.x, y - 0.12, d.z], [d.x, y + 0.04, d.z], r * 0.30, band, 20);
}

// The ore-yard view shows different wear on each of the three jackets.
// Shade the joints and the streaks per plate. All decks still use the
// surveyed diameters and dome height, including the 7.024 m first shell.
function stoveJacket(batch, detail, s, profile, radius, g, head) {
  const n=64, mid=s.id==='bf2_stove2', far=s.id==='bf2_stove3';
  const base=new Color(mid?'#969893':far?'#84796a':'#7c7e76');
  const lime=new Color('#cec6b1'), oxide=new Color('#99532c'), scale=new Color('#403d37');
  const phase=mid?6.1:far?1.9:4.2;
  const point=(a,y,r=radius)=>radial(s.x,s.z,y,r,TAU*a/n);
  const noise=(a,b)=>Math.sin(38.27*a+8.23*b+phase*7.11)**2;
  const paint=(i,h,j,k)=>{
    const t=i*TAU/n;
    const plate=.76+noise(Math.floor((i+.4*j)/5),j)*.20;
    const streak=.26+.74*Math.sin(t*13+phase+.009*h)**6;
    const oxidation=(.08+.47*noise(i+.18,0))*streak*(far?1.4:.63);
    const c=base.clone().lerp(oxide,oxidation).multiplyScalar(plate);
    c.lerp(scale,clamp(.04+.2*noise(i,0)*Math.sin(h*.21+phase)**2+Math.max(0,h-36)*.105,0,.6));
    const worn=mid ? .38 : .082;
    return c.lerp(lime,worn*(.23+.77*noise(i,j))*(.3+.7*k));
  };
  const hi=head-g-.9;
  // Fourteen plate courses, with a thin chalky edge at the circumferential weld.
  for(let row=0;row<14;row++){
    const h=.98+(hi-.98)*row/14, end=.98+(hi-.98)*(row+1)/14;
    const breaks=[h,h+.16,end-.18,end];
    for(let i=0;i<n;i++){
      const colors=breaks.map((y,k)=>[i,i+1].map(m=>paint(m%n,y,row,k===0||k===3?.97:.08)));
      for(let j=0;j<3;j++){
        const l=g+breaks[j],u=g+breaks[j+1];
        paintedSurface(batch,[point(i,l),point(i+1,l),point(i+1,u),point(i,u)],
          [colors[j][0],colors[j][1],colors[j+1][1],colors[j+1][0]]);
      }
      if(row>0 && (i+2*row)%7===0)beam(detail,point(i,g+h,radius+.007),point(i,g+end,radius+.007),.017,.018,band);
    }
    shell(batch,s.x,s.z,g+h-.024,g+h+.017,radius+.012,radius+.012,band,48);
  }
  weatheredShell(batch,s.x,s.z,profile.slice(0,2),base,phase,32,false,band);
  weatheredShell(batch,s.x,s.z,profile.slice(2),base,phase,32,false,band);
  // Tabs and narrow oxide runs face the camera in the Commons stove-bank view.
  for(let i=0;i<64;i++){
    if(i%4===1){
      for(let j=0;j<10;j++){
        const y=g+10.74+2.67*j+(i%8===1?.19:0);
        beam(detail,point(i,y,radius-.02),point(i,y,radius+.089),.135,.065,steel);
      }
    }
    for(let j=0;j<6;j++){
      if(noise(i,j)<.19)continue;
      const l=g+1.37+j*5.94+noise(i,4.7+j)*3.2;
      const h=Math.min(head-.92,l+1.43+noise(i,2.49+j)*7.37);
      const a=i+.13+.43*noise(i,.18+j), w=.026+.156*noise(i,.78+j);
      const X=(c,y)=>point(c,y,radius+.018);
      const color=base.clone().lerp(noise(i,4.4+j)<.24?oxide:scale,.26+.44*noise(i,1.7+j));
      paintedSurface(detail,[X(a,l),X(a+w*.38,l),X(a+w,h),X(a,h)],[base,base,color,color]);
    }
  }
}

function stove(batch, detail, s, g) {
  if (s.finish === 'silver') {
    silverStove(batch, detail, s, g);
    return;
  }
  const r = s.diameter / 2;
  const cap = s.crownRing ? r * 0.94 : r * 0.75;
  const H = s.heightIncludesDome ? s.height - cap : s.height;
  const head = g + H, width = r * (s.crownRing ? 1.06 : 1.0);
  const profiles = [[g - 0.16, r], [g + 0.98, r], [head - 0.9, r], [head, width]];
  for (let i = 1; i <= 7; i++) {
    const a = i * (Math.PI / 2) / 7;
    profiles.push([head + cap * Math.sin(a), width * Math.cos(a)]);
  }
  if (s.finish === 'grey') stoveJacket(batch,detail,s,profiles,r,g,head);
  else weatheredShell(batch, s.x, s.z, profiles, new Color(s.color ?? '#6f6259'), s.x * 0.14, 32);
  shell(batch, s.x, s.z, g - 0.11, g + 0.57, r + 0.28, r + 0.22, concrete, 24);
  if (s.finish!=='grey') for (let h = 3; h < H - 0.22; h += 2.67) {
    const deep = Math.round(h / 2.67) % 3 === 0;
    shell(batch, s.x, s.z, g + h, g + h + (deep ? 0.085 : 0.042), r + 0.037, r + 0.038,
      deep ? band : usedSteel, 32);
  }
  if (s.crownRing) shell(batch, s.x, s.z, head - 1.24, head - 0.65, width + 0.13, width + 0.13, soot, 32);
  const levels = s.platforms ?? (s.finish === 'grey' ? [H - 0.40] : [H * 0.27, H * 0.67, H - 0.40]);
  for (const h of levels) {
    const open=(s.finish==='grey'||s.crownRing)&&h===H-.40?([x,,z])=>{
      const dx=x-s.x,dz=z-s.z;
      const a=s.finish==='grey'?61:60;
      const q=dx*Math.cos(a*Math.PI/180)+dz*Math.sin(a*Math.PI/180);
      if(s.finish==='grey')return q<-3.09;
      return q>2.58||q<-2.55||Math.abs(Math.abs(q)-r*.65)<.82;
    }:null;
    const ringWidth=s.walkWidth??(r>=3?1.03:.86);
    platform(batch,s.x,s.z,g+h,r,grate,open&&s.crownRing?Math.max(.91,ringWidth):ringWidth,20,open);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.11;
      beam(batch, radial(s.x, s.z, g + h - 1.45, r - 0.03, a),
        radial(s.x, s.z, g + h - 0.2, r + 0.89, a), 0.135, 0.18, steel);
    }
  }
  if (s.finish === 'grey') return;
  if (s.crownRing) {
    // Small outboard inspection stages and caged ladders (photo 1721500-009).
    const p = frame(s.x,s.z,Math.cos(Math.PI/6),-0.5);
    const h=head+cap+0.24, edge=r+1.33;
    slab(batch,p,-1.21,1.21,0.73,edge,h,grate,0.17);
    railing(batch,[p(-0.44,edge,h),p(-1.21,edge,h),p(-1.21,0.73,h),
      p(1.21,0.73,h),p(1.21,edge,h),p(0.44,edge,h)],brace);
    for(const u of [-0.92,0.92]) {
      beam(batch,p(u,1.16,h-0.57),p(u,1.16,h-0.12),0.11,0.11,iron);
      beam(batch,p(u,2.25,head+1.29),p(u,edge,h-0.12),0.14,0.15,steel);
    }
    slab(batch,p,-1.21,1.21,r+.48,edge,head-.40,grate);
    stageLadder(batch,detail,(u,v,h)=>p(u,edge+v,h),head-.4,h);
    for(const y of [head+1.5,h-0.21,h+0.85]) {
      const arc=Array.from({length:7},(_,i)=>p(.57*Math.cos(i*Math.PI/6),edge+.42+.72*Math.sin(i*Math.PI/6),y));
      pipe(detail,arc,0.033,brace,6);
    }
    for(const t of [0.25,0.5,0.75]){
      const a=p(.57*Math.cos(t*Math.PI),edge+.42+.72*Math.sin(t*Math.PI),head+1.5);
      beam(detail,a,lift(a,h+0.85-a[1]),0.04,0.04,brace);
    }
    return;
  }
  const A = Math.sin(s.x) * 0.31 - 0.87, V = [Math.cos(A), Math.sin(A)];
  const p = frame(s.x, s.z, ...V);
  // Ladders run down a side of the vessel, with a short stair to the inspection hatch.
  verticalLadder(batch, detail, p, 0.15, r + 0.88, g + 0.54, head - 0.4);
  stairFlight(batch, p(r * 0.27, r + 0.72, head - 0.42), p(r * 0.27, r * 0.35, head + cap * 0.87), 0.68);
  const hatch = p(r * 0.27, 0, head + cap * 0.89);
  collar(batch, hatch, lift(hatch, 0.39), r * 0.24, steel, 12);
  for (const q of [r * 0.43, r * 0.68]) {
    beam(batch, p(-0.6, q, head + cap * 0.7), p(-0.6, q, head + cap * 1.45), 0.105, 0.12, band);
  }
}

function silverStove(batch, detail, s, g) {
  const { x, z, height } = s, r = s.diameter / 2;
  const y = h => g + h;
  const plates = new Color(s.color ?? '#b9bdbb'), dirtyPlates = plates.clone().lerp(soot, 0.34);
  weatheredShell(batch, x, z, [
    [y(0.1), r * 0.88], [y(5.8), r * 0.94], [y(6.4), r],
    [y(height - 9.0), r], [y(height - 8.6), r * 1.04], [y(height - 5.2), r * 1.04],
    [y(height - 4.8), r * 1.13], [y(height - 1.9), r * 1.13],
    [y(height - 1.65), r * 0.91], [y(height), r * 0.25],
  ], plates, x * 0.15, 32, false, dirtyPlates);
  for (const [h, radius] of [[6.1, r], [11.8, r], [17.4, r], [height - 8.2, r * 1.04],
    [height - 5.05, r * 1.13], [height - 2.2, r * 1.13], [height - 0.75, r * 0.60]]) {
    platform(batch, x, z, y(h), radius, cold, 0.67, 18);
    for (let k = 0; k < 8; k++) {
      const angle = k * TAU / 8;
      beam(batch, radial(x, z, y(h - 0.92), radius - 0.06, angle),
        radial(x, z, y(h - 0.10), radius + 0.59, angle), 0.11, 0.16, steel);
    }
  }
  for (let h = 7.9; h < height - 9; h += 1.91) {
    shell(batch, x, z, y(h), y(h + 0.045), r + 0.027, r + 0.027, dirtyPlates, 32);
  }
  for (let k = 0; k < 12; k++) {
    const angle = k * TAU / 12, next = (k + 1) * TAU / 12, skirt = r * 1.18;
    const a = radial(x, z, y(height - 4.65), skirt, angle), b = radial(x, z, y(height - 4.65), skirt, next);
    const c = radial(x, z, y(height - 1.98), skirt, next), d = radial(x, z, y(height - 1.98), skirt, angle);
    batch.quad(a, b, c, d, plates.clone().lerp(dirtyPlates, 0.13 + 0.13 * Math.sin(1.63 * k) ** 2));
    beam(detail, a, d, 0.09, 0.07, band);
    beam(detail, mix(a, d, 0.51), mix(b, c, 0.51), 0.074, 0.065, dirtyPlates);
  }
  const p = frame(x, z, ...direction([0, 0, 0], [2.4, 0, 1]));
  for (const q of [-r * 0.83, r * 0.83]) {
    for (const s of [-r * 0.71, r * 0.71]) {
      beam(batch, p(s, q, y(-0.10)), p(s, q, y(1.30)), 0.78, 0.83, lining);
      beam(batch, p(s, q, y(1.25)), p(s, q, y(7.2)), 0.68, 0.75, concrete);
    }
    beam(batch, p(-r * 0.86, q, y(7.2)), p(r * 0.86, q, y(7.2)), 0.75, 1.05, concrete);
  }
  const top = y(height + 3.05);
  truss(batch, p(0, 0, y(height - 0.9)), p(0, 0, top), 1.16, 1.34, steel, 1.32, 0.12);
  grating(batch, p, -1.20, 1.20, -1.18, 1.18, top);
  railing(batch, [p(-1.2, -1.18, top), p(1.2, -1.18, top),
    p(1.2, 1.18, top), p(-1.2, 1.18, top)], rail, true);
  bleeder(batch, p(0, 0, y(height - 0.10)), [1, 0], 0.19, 6.21);
  beam(batch, p(0.32, 0.37, top - 1.8), p(0.32, 0.37, y(height + 5.65)), 0.095, 0.11, iron);
  verticalLadder(batch, detail, p, 0, r + 0.48, y(0.42), y(height - 2.3));
  verticalLadder(batch, detail, p, -0.28, 0.68, y(height - 0.68), top);
}

// The 12 Dec 2007 frontal view shows a continuous gangway and three
// rectangular inspection platforms, with the vertical runs in the gaps.
function stoveCrown(batch, detail, layout, walkHeight) {
  const {members, p} = layout;
  const side = 4.07, first = members[0], last = members.at(-1);
  // The continuous walkway faces the ore yard (negative local q).
  const point = (m,s,q,h=0)=>p(m.s+s,m.q-q,walkHeight(m)+h);
  for (const [i,m] of members.entries()) {
    const h=m.r*0.75+0.65, P=(s,q,y)=>point(m,s,q,y);
    const plate=new Color('#777567');
    // The small rectangular stages stand above the near edge of each dome.
    slab(batch,P,-1.67,1.67,0.45,4.71,h,grate,0.18);
    deckEdge(batch,[P(-1.29,4.71,h),P(-1.67,4.71,h),P(-1.67,0.45,h),
      P(1.67,0.45,h),P(1.67,4.71,h),P(-.22,4.71,h)],plate);
    for(const s of [-1.49,1.49]){
      beam(batch,P(s,0.94,h-0.94),P(s,0.94,h-0.11),0.15,0.17,steel);
      beam(batch,P(s,3.69,0),P(s,3.69,h-0.11),0.14,0.16,steel);
      beam(batch,P(s,3.71,0.54),P(s,1.76,h-0.22),0.13,0.16,brace);
    }
    collar(detail,P(-0.31,1.21,h),P(-0.31,1.21,h+0.2),0.45,band,12);
    stageLadder(batch,detail,(s,q,y)=>P(-.76+s,4.71+q,y),0,h);
    for(const s of [-1.68,1.68]){
      beam(batch,P(s,2.97,-1.72),P(s,side,-0.12),0.19,0.19,band);
      beam(batch,P(s,2.98,-0.24),P(s,side+0.52,-0.24),0.15,0.24,steel);
    }
    if(i===0) continue;
    const a=members[i-1],b=m;
    const mid=(a.s+b.s)/2,q=(a.q+b.q)/2;
    for (const u of [-0.94,-0.71,0.83])
      beam(detail,p(mid+u,q-3.02,a.g+0.55),p(mid+u,q-3.02,walkHeight(a)),0.076,0.076,rail);
    for(const q0 of [-2.2,2.2])
      beam(batch,point(a,2.81,q0,-0.25),point(b,-2.81,q0,-0.25),0.26,0.39,steel);
  }
  const a=point(first,-2.68,side), b=point(last,2.68,side);
  beam(batch,lift(a,-0.13),lift(b,-0.13),1.19,0.26,grate);
  batch.routes?.deck(a,b,1.19);
  let start=point(first,-2.68,side+.58);
  for(const m of members){
    railing(batch,[start,point(m,-1.29,side+.58)],rail);
    start=point(m,-.22,side+.58);
  }
  railing(batch,[start,point(last,2.68,side+.58)],rail);
}

function stoveRow(batch, detail, layout, at) {
  const { p, members } = layout;
  if (members.length < 2) return;
  const walkHeight = s => s.g + s.h - (layout.silver ? 0.75 : 0.4);
  const grey = members.every(s=>s.grey);
  if (grey) stoveCrown(batch,detail,layout,walkHeight);
  for (let i = 1; i < members.length; i++) {
    const a = members[i - 1], b = members[i], r = Math.min(a.r, b.r);
    if (Math.hypot(b.s - a.s, b.q - a.q) > 2.0 * (a.r + b.r)) continue;
    if (layout.silver) {
      const topA = p(a.s + r * 0.50, a.q, walkHeight(a)), topB = p(b.s - r * 0.50, b.q, walkHeight(b));
      walkway(batch, topA, topB, 1.38, cold);
      for (const level of [6.1, 11.8, 17.4]) {
        walkway(batch, p(a.s + r * 0.92, a.q, a.g + level), p(b.s - r * 0.92, b.q, b.g + level), 1.0, grate);
      }
      continue;
    }
    const aS = a.s + a.r * 0.76, bS = b.s - b.r * 0.76;
    if (aS >= bS) continue;
    const mid = (aS + bS) / 2,steps=[];
    for (const side of [-1, 1]) {
      const aQ = a.q + r * 0.65 * side, bQ = b.q + r * 0.65 * side;
      // The service landings in the two bays of No. 2 do not line
      // up in the lower part of the photograph (Commons 73854643).
      const tiers=grey ? (i===1
        ? [0.135,0.254,0.34,0.43,0.52,0.646,0.773,0.894,1]
        : [0.153,0.288,0.389,0.52,0.662,0.773,0.894,1])
        : r > 3.5 ? [0.13, 0.25, 0.375, 0.50, 0.625, 0.75, 0.875, 1]
        : [0.19, 0.35, 0.51, 0.67, 0.83, 1];
      for (const level of tiers) {
        const ay = a.g + (walkHeight(a) - a.g) * level, by = b.g + (walkHeight(b) - b.g) * level;
        // The close-set stoves share a continuous open landing at the crowns.
        const joined=side>0&&level===1&&a.r<2.7;
        const gates=side>0?(level===1?[-1,1]:[-1]):level===1?[-1,1]:null;
        if(joined)grating(batch,p,aS,bS,aQ-.555,bQ+.555,(ay+by)*.5);
        else walkway(batch,p(aS,aQ,ay),p(bS,bQ,by),1.11,grate,gates);
        if(side>0)steps.push((ay+by)/2);
        if(grey){
          const l=aQ+side*.55, h=(ay+by)/2;
          beam(batch,p(aS,l,ay-.18),p(bS,l,by-.18),.16,.29,iron);
          beam(batch,p(aS,aQ-side*.52,ay-.16),p(bS,bQ-side*.52,by-.16),.18,.26,dark);
          for(const off of [-1.22,1.22]){
            beam(detail,p(mid+off,l,h-.2),p(mid+off,l-side*1.64,h-.2),.15,.18,iron);
            beam(detail,p(mid+off,l,h-.2),p(mid+off,l-side*1.11,h-1.22),.112,.11,dark);
          }
          if(side<0){
            const u=mid+(i===1?.32:-.31), [x,,z]=p(u,aQ-.12,h);
            beam(batch,[x,h-.68,z],[x,h-.12,z],.075,.08,iron);
            shell(detail,x,z,h-.7,h-.55,.41,.19,iron,12);
            shell(batch,x,z,h-1.08,h-.7,.26,.336,new Color('#fff2ce'),12);
            disc(batch,x,z,h-1.08,.26,lining,12);
          }
        }
        beam(batch, p(aS - 0.34, aQ, ay - 1.23), p(mid, (aQ + bQ) / 2, (ay + by) / 2 - 0.15), 0.14, 0.18, steel);
      }
    }
    const centre=(a.q+b.q)/2,edge=centre+r*.65+.555;
    // Leave the first footing clear at the narrow end of No. 1's row.
    const stairS=mid+(a.r<2.7&&i===1 ? .19 : 0);
    const lower=groundAt(at,p(stairS,edge+.61,0)),level=steps.at(-1);
    stageLadder(batch,detail,(s,q,h)=>p(stairS+s,edge+q,h),lower[1]+.12,level,steps.slice(0,-1),true);
    walkway(batch,p(mid,centre+r*.65-.55,level),p(mid,centre-r*.65+.55,level),1.02,grate);
    walkway(batch,p(mid,centre-r*.65-.55,level),p(mid,centre-(grey?3.51:r+.06),level+(grey?0:.28)),1.02,grate);
    if (grey) continue;
    const from = p(a.s - 0.15, a.q - a.r - 0.44, walkHeight(a) + 0.28);
    const to = p(b.s + 0.15, b.q - b.r - 0.44, walkHeight(b) + 0.28);
    walkway(batch, from, to, 1.05, grate);
    beam(batch, p(a.s - 0.11, a.q - a.r * 0.90, walkHeight(a) - 1.50), lift(from, -0.15),
      0.2, 0.20, band);
    if (layout.stairTower) {
      const y = Math.min(walkHeight(a), walkHeight(b));
      const side = Math.max(a.q + a.r, b.q + b.r) + 0.95;
      const farSide = side + 4.45, base = groundAt(at, p(mid, (side + farSide) / 2, 0));
      truss(batch, base, lift(base, y - base[1]), 2.72, farSide - side, steel, 3.9, 0.21);
      const n = Math.ceil((y - base[1]) / 3.9);
      for (let j = 1; j <= n; j++) {
        const lo = base[1] + (j - 1) * (y - base[1]) / n, hi = base[1] + j * (y - base[1]) / n;
        const end = j % 2 ? side + 0.30 : farSide - 0.30;
        const start = side + farSide - end;
        stairFlight(batch, p(mid, start, lo), p(mid, end, hi), 0.94);
        grating(batch, p, mid - 1.38, mid + 1.38, end - 0.51, end + 0.51, hi);
      }
      walkway(batch, p(mid, n % 2 ? side : farSide, y), p(a.s, a.q + a.r + 0.61, walkHeight(a)), 1.02, grate);
    }
  }
}

function stoveStack(batch, detail, c, at) {
  const g = at(c.x, c.z), H = c.height, r = c.base / 2, top = c.top / 2;
  const fill = new Color(c.color ?? '#a09b91');
  const masonry = c.material === 'concrete', taper = masonry ? 4.65 : 4;
  const baseRadius = masonry ? r * 1.52 : r;
  const profile = [[g - 0.15, baseRadius], [g + taper, r], [g + H, top]];
  const seam = masonry ? fill.clone().lerp(soot, 0.34) : band;
  const patina = masonry ? fill.clone().lerp(soot, 0.26) : rust;
  if (c.skirtColor) {
    const skirt = new Color(c.skirtColor);
    shell(batch, c.x, c.z, g - 0.15, g + taper, baseRadius, r, skirt, 28);
    weatheredShell(batch, c.x, c.z, profile.slice(1), fill, c.x * 0.17, 28, masonry, patina);
    for (let k = 0; k < 8; k++) {
      const angle = k * TAU / 8;
      beam(batch, radial(c.x, c.z, g + 0.29, baseRadius + 0.07, angle),
        radial(c.x, c.z, g + taper - 0.10, r + 0.08, angle), 0.13, 0.16, iron);
    }
  } else weatheredShell(batch, c.x, c.z, profile, fill, c.x * 0.17, 28, masonry, patina);
  for (let h = masonry ? taper + 0.19 : 3; h < H - 0.16; h += masonry ? 2.36 : 2.82) {
    const rim = r + (top - r) * Math.max(0, h - taper) / (H - taper);
    shell(batch, c.x, c.z, g + h, g + h + 0.067, rim + 0.028, rim + 0.028, seam, 28);
  }
  if (masonry) {
    shell(batch, c.x, c.z, g - 0.13, g + 0.59, r * 1.60, r * 1.57, concrete, 24);
    shell(batch, c.x, c.z, g + 0.55, g + 1.29, r * 1.51, r * 1.44, seam, 28);
  }
  shell(batch, c.x, c.z, g + H - 0.12, g + H + 0.09, top + 0.10, top + 0.10, seam, 28);
  shell(batch, c.x, c.z, g + H - 1.18, g + H + 0.08, top * 0.86, top * 0.86, soot, 28);
  shell(batch, c.x, c.z, g + H + 0.06, g + H + 0.09, top * 0.86, top + 0.10, seam, 28);
  disc(batch, c.x, c.z, g + H - 1.17, top * 0.86, soot, 22);
  const p = frame(c.x, c.z, 1, 0);
  verticalLadder(batch, detail, p, 0.0, r + 0.25, g + (masonry ? taper - 0.6 : 0.23), g + H - 0.26, 0.43);
}

const signGlyphs = {
  Т: [31, 4, 4, 4, 4, 4, 4], '!': [4, 4, 4, 4, 4, 0, 4],
  А: [14, 17, 17, 31, 17, 17, 17], Б: [31, 16, 16, 30, 17, 17, 30],
  В: [30, 17, 17, 30, 17, 17, 30], Г: [31, 16, 16, 16, 16, 16, 16],
  Д: [6, 10, 10, 10, 10, 31, 17], Е: [31, 16, 16, 30, 16, 16, 31],
  З: [30, 1, 1, 14, 1, 1, 30], И: [17, 17, 19, 21, 25, 17, 17],
  Й: [10, 4, 17, 19, 21, 25, 17], Л: [7, 9, 9, 9, 9, 9, 17],
  М: [17, 27, 21, 21, 17, 17, 17], Н: [17, 17, 17, 31, 17, 17, 17],
  О: [14, 17, 17, 17, 17, 17, 14], П: [31, 17, 17, 17, 17, 17, 17],
  Р: [30, 17, 17, 30, 16, 16, 16], С: [14, 17, 16, 16, 16, 17, 14],
  У: [17, 17, 17, 15, 1, 1, 14], Х: [17, 17, 10, 4, 10, 17, 17],
  Ц: [18, 18, 18, 18, 18, 31, 1], Ы: [17, 17, 17, 29, 21, 21, 29],
  '0': [14, 17, 17, 17, 17, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '3': [30, 1, 1, 14, 1, 1, 30],
  '4': [18, 18, 18, 31, 2, 2, 2], '6': [14, 16, 16, 30, 17, 17, 14],
  '8': [14, 17, 17, 14, 17, 17, 14], '9': [14, 17, 17, 15, 1, 1, 14],
  '.': [0, 0, 0, 0, 0, 0, 4],
};

function lettering(batch, point, text, width, height, paint) {
  const w = width / (text.length * 6 - 1), h = height / 7;
  for (let i = 0; i < text.length; i++) {
    const glyph = signGlyphs[text[i]];
    if (!glyph) continue;
    for (const [row, mask] of glyph.entries()) {
      const y = (6 - row) * h;
      for (let column = 0; column < 5;) {
        if (!(mask & (16 >> column))) {
          column++;
          continue;
        }
        const start = column++;
        while (column < 5 && (mask & (16 >> column))) column++;
        const a = (i * 6 + start) * w - width / 2, b = (i * 6 + column) * w - width / 2;
        batch.quad(point(a, y), point(b, y), point(b, y + h), point(a, y + h), paint);
      }
    }
  }
}

function datedChimney(batch, detail, c, at) {
  const { x, z, height: H } = c, g = at(x, z);
  const base = c.base / 2, top = c.top / 2, radius = y => base + (top - base) * (y / H);
  const start = H * (1 - c.banded), step = (H - start) / c.bands;
  const brick = new Color(c.color), red = new Color('#8f3533'), white = new Color('#c9c5b9');
  weatheredShell(batch, x, z, [[g, base], [g + start, radius(start)]],
    brick, 9, 40, false, iron);
  for (let n = 0; n < c.bands; n++) {
    const a = start + n * step, b = a + step;
    shell(batch, x, z, g + a, g + b, radius(a), radius(b), n % 2 ? white : red, 40);
  }
  for (let y = c.hoops; y < start; y += c.hoops) {
    shell(batch, x, z, g + y, g + y + 0.075, radius(y) + 0.043, radius(y) + 0.043,
      red.clone().lerp(brick, 0.22), 40);
  }
  shell(batch, x, z, g + H - 0.18, g + H + 0.04, top + 0.10, top + 0.10, iron, 40);
  disc(batch, x, z, g + H - 0.48, top * 0.94, soot, 32);
  platform(batch, x, z, g + H - 3.83, radius(H - 3.83), red, 0.55, 18);
  const side = frame(x, z, -0.62, 0.78), ladderFace = side(0, base + 0.19, 0);
  const ladderTop = side(0, top + 0.19, 0);
  const ladder = (s, q, y) => {
    const a = mix(ladderFace, ladderTop, (y - g) / H);
    return [a[0] - 0.62 * s - 0.78 * q, y, a[2] + 0.78 * s - 0.62 * q];
  };
  verticalLadder(batch, detail, ladder, 0, 0, g + 1.5, g + H - 0.4, 0.49);
  for (const [text, offset, width, height, fill] of [
    ['МИР', step + 0.52, 1.20, 0.94, red], ['ПОБЕДИТ', 2.78, 3.05, 0.82, white],
    ['ВОЙНУ!', 1.66, 2.78, 0.83, white], ['1936 Г.', 0.27, 2.30, 0.73, white],
  ]) {
    lettering(batch, (u, v) => {
      const y = start + offset + v, r = radius(y) + 0.037;
      return radial(x, z, g + y, r, 0.22 - u / r);
    }, text, width, height, fill);
  }
}

function smallShed(batch, roofs, p, s0, s1, q0, q1, g, h, fill) {
  const eave = g + h, mid = (q0 + q1) / 2;
  const peak = q => eave + 0.76 * (1 - Math.abs(q - mid) / (q1 - mid));
  for (const q of [q0, q1]) {
    const sign = q < mid ? -1 : 1;
    sheetPanels(batch, (u, y, d) => p(u, q + sign * d, y), s0, s1, () => g - 0.27, () => eave, fill, q);
  }
  for (const s of [s0, s1]) {
    sheetPanels(batch, (u, y, d) => p(s + Math.sign(s - s0 - 0.01) * d, u, y),
      q0, q1, () => g - 0.27, peak, fill, s);
  }
  for (const [a, b] of [[q0 - 0.16, mid], [mid, q1 + 0.16]]) {
    cover(roofs, p, s0 - 0.18, s1 + 0.18, a, b, peak, roof);
  }
}

function cyclone(batch, detail, spec, stove, at) {
  const [x, z] = spec.position, g = at(x, z), r = spec.diameter / 2, H = spec.height;
  const shellGreen = new Color('#358550'), forest = new Color('#254e38');
  const stem = g + 2.32, shoulder = g + H - 0.90;
  weatheredShell(batch, x, z, [
    [stem, r * 0.23], [g + 6.07, r], [shoulder, r], [g + H, r * 0.49],
  ], shellGreen, z * 0.22, 24, false, forest);
  for (const h of [6.1, H - 1.17]) shell(batch, x, z, g + h, g + h + 0.11, r + 0.04, r + 0.04, forest, 24);
  const roof = [x, g + H, z], tube = lift(roof, 1.6);
  collar(batch, roof, tube, r * 0.44, shellGreen, 16);
  collar(batch, lift(tube, -0.18), tube, r * 0.55, forest, 16);
  const p = frame(x, z, 1, 0);
  const planes = [-r * 0.8, r * 0.8];
  for (const a of planes) {
    for (const b of planes) beam(batch, groundAt(at, p(a, b, g)), p(a, b, g + 6.13), 0.20, 0.21, steel);
    beam(batch, p(a, planes[0], g + 0.58), p(a, planes[1], g + 4.6), 0.14, 0.16, forest);
    beam(batch, p(a, planes[1], g + 0.58), p(a, planes[0], g + 4.6), 0.14, 0.16, forest);
  }
  platform(batch, x, z, g + 6.10, r, forest, 0.55, 16);
  verticalLadder(batch, detail, p, 0.21, r + 0.48, g + 0.5, g + 6.1, 0.54);
  if (!stove) return;
  const base = [stove.x, at(stove.x, stove.z), stove.z], axis = direction(base, roof);
  const joint = [x, g + H - 1.54, z], inlet = [x - axis[0] * r * 0.91, joint[1], z - axis[1] * r * 0.91];
  const s = base[1] + 20.4, rs = stove.diameter / 2;
  const a = [stove.x + axis[0] * rs * 0.94, s, stove.z + axis[1] * rs * 0.94];
  const turn = [x - axis[0] * (r + 1.35), s + 0.14, z - axis[1] * (r + 1.35)];
  const b = [turn[0], inlet[1], turn[2]];
  duct(batch, [a, turn, b, inlet], 0.64, redOxide, 16);
  flangeRun(batch, a, turn, 0.64, 7);
}

function floodlight(batch, detail, spec, at) {
  const [x, z] = spec.position, g = at(x, z), top = g + spec.height;
  const point = frame(x, z, 1, 0);
  beam(batch, [x, g - 0.2, z], [x, g + 0.46, z], 2.05, 0.66, concrete);
  truss(batch, [x, g + 0.40, z], [x, top, z], 1.43, 1.43, steel, 2.95, 0.15);
  slab(batch, point, -1.78, 1.78, -1.61, 1.61, top, grate, 0.20);
  railing(batch, [point(-1.78, -1.61, top), point(1.78, -1.61, top),
    point(1.78, 1.61, top), point(-1.78, 1.61, top)], steel, true);
  for (const side of [-1, 1]) {
    for (const x of [-1.17, 0, 1.17]) {
      beam(batch, point(x, side * 1.5, top + 0.63), point(x, side * 1.88, top + 0.80),
        0.58, 0.40, band);
      batch.quad(point(x - 0.24, side * 1.87, top + 0.64), point(x + 0.24, side * 1.87, top + 0.64),
        point(x + 0.24, side * 1.94, top + 0.93), point(x - 0.24, side * 1.94, top + 0.93), lining);
    }
  }
  verticalLadder(batch, detail, point, 0, 0.61, g + 1.22, top, 0.44);
}

function yardTrestles(batch, spec, at) {
  const route = spec.points.map(p => pipePoint(p, at));
  const secondary = [route[0], ...route.slice(1, -1).map(([x, y, z]) => [x - 0.40, y - 0.06, z - 0.67]), route.at(-1)];
  duct(batch, route, 0.27, galv, 10, cold);
  duct(batch, secondary, 0.15, usedSteel, 8);
  for (let i = 2; i < route.length; i++) {
    const a = route[i - 1], b = route[i], [ux, uz] = direction(a, b);
    const n = Math.max(1, Math.round(span(a, b) / spec.bay));
    for (let j = 0; j < n; j++) {
      const [x, y, z] = mix(a, b, (j + 0.42) / n), g = at(x, z);
      const p = frame(x, z, ux, uz);
      beam(batch, p(0, 0, g - 0.24), p(0, 0, g + 0.35), 0.91, 0.62, concrete);
      beam(batch, p(0, 0, g + 0.32), p(0, 0, y - 0.35), 0.26, 0.29, iron);
      beam(batch, p(0, -1.50, y - 0.38), p(0, 1.50, y - 0.38), 0.31, 0.24, steel);
      for (const side of [-1, 1]) {
        beam(batch, p(0, 0, y - 1.79), p(0, side * 1.36, y - 0.40), 0.12, 0.13, band);
      }
    }
  }
}

function transferCar(batch, detail, trestle, spec, at) {
  const { from, to } = trestle;
  const a = pipePoint(from, at), b = pipePoint(to, at), length = span(a, b);
  const railRise = (trestle.height ?? 4) / 2 + 0.47;
  const deck = track([from, to], at, s => a[1] + (b[1] - a[1]) * s / length + railRise);
  const s = deck.project(spec.position).s;
  if (s < 6.25 || s > length - 6.25) return;
  const [x, y, z] = deck.point(s), v = direction(a, b), p = frame(x, z, ...v);
  const P = (u, q, h) => p(u, q, y + h + (b[1] - a[1]) * u / length);
  train(detail, deck, { vehicles: ['hopper'] }, s, 'wheels');
  const cab = new Color('#c6a051'), windows = new Color('#43575a'), bin = new Color('#785843');
  slab(batch, P, -5.8, 5.8, -1.37, 1.37, 1.21, redOxide, 0.38);
  slab(batch, P, 2.35, 5.18, -1.36, 1.36, 3.54, cab, 2.37);
  cover(batch, P, 2.29, 5.24, -1.46, 1.46, () => 3.58, dark);
  for (const q of [-0.88, 0, 0.88]) {
    batch.quad(P(5.19, q - 0.30, 2.12), P(5.19, q + 0.30, 2.12),
      P(5.19, q + 0.30, 3.18), P(5.19, q - 0.30, 3.18), windows);
  }
  for (const side of [-1, 1]) {
    const q = side * 1.375;
    batch.quad(P(3.02, q, 2.18), P(4.65, q, 2.18), P(4.65, q, 3.21), P(3.02, q, 3.21), windows);
    const a = P(-5.35, side * 0.86, 1.53), b = P(1.92, side * 0.86, 1.53);
    const c = P(1.78, side * 1.38, 3.14), d = P(-5.17, side * 1.38, 3.14);
    batch.quad(a, b, c, d, bin);
    beam(batch, c, d, 0.12, 0.16, steel);
    for (let s = -4.81; s < 1.5; s += 0.91) beam(batch,
      P(s, side * 0.90, 1.53), P(s, side * 1.42, 3.14), 0.12, 0.13, band);
  }
  for (const side of [-1, 1]) {
    const s = side < 0 ? -5.21 : 1.88;
    batch.quad(P(s, -0.86, 1.53), P(s, 0.86, 1.53), P(s, 1.38, 3.14), P(s, -1.38, 3.14), bin);
    beam(batch, P(side * 5.50, 0, 1.02), P(side * 6.0, 0, 1.02), 0.24, 0.22, iron);
  }
  cover(batch, P, -5.31, 1.83, -0.85, 0.85, () => 1.51, soot);
  railing(batch, [P(5.05, -1.32, 1.22), P(5.76, -1.32, 1.22),
    P(5.76, 1.32, 1.22), P(5.05, 1.32, 1.22)], steel);
  beam(batch, P(5.21, 0, 3.27), P(5.39, 0, 3.27), 0.40, 0.28, lining);
}

// The stepped silhouette in the working panorama is registered to Z1-03.
// Its footprint is known, but the function and hidden elevations are inferred.
function greyHouse(batch, roofs, h, at) {
  const a = h.angle * Math.PI / 180, axes = frame(h.x,h.z,Math.sin(a),-Math.cos(a));
  const base = at(h.x,h.z), p = (s,q,y) => axes(s,q,base+y);
  const L = h.length/2, W = h.width/2;
  const wall = new Color('#9eaaa9'), shade = new Color('#808c91'), lip = new Color('#738187');
  const course = (a,b,u,v,lo,hi,paint) => {
    for (const q of [u,v]) {
      const side = q===u ? -1 : 1;
      sheetPanels(batch,(s,y,d)=>p(s,q+side*d,y),a,b,()=>lo,()=>hi,paint);
      beam(batch,p(a,q,hi),p(b,q,hi),0.18,0.22,lip);
    }
    for (const s of [a,b]) {
      const side = s===a ? -1 : 1;
      sheetPanels(batch,(q,y,d)=>p(s+side*d,q,y),u,v,()=>lo,()=>hi,paint);
      beam(batch,p(s,u,hi),p(s,v,hi),0.18,0.22,lip);
    }
  };
  const cap = (a,b,u,v,y) => cover(roofs,p,a,b,u,v,()=>y,lip);
  course(-L,L,-W,W,-0.85,9.1,shade);
  course(-9.8,5.8,-W,W,9.1,32.9,wall);
  cap(-L,-9.8,-W,W,9.1);
  cap(5.8,L,-W,W,9.1);
  // Two sloping shoulders and the narrower head above the square shaft.
  const slope = q => 32.9+(W-Math.abs(q))*1.38;
  for (const sign of [-1,1]) {
    const q = sign*W, inner = sign*2.85;
    cover(roofs,p,-9.8,5.8,Math.min(q,inner),Math.max(q,inner),slope,shade);
    for (const s of [-9.8,5.8]) batch.face(p(s,q,32.9),p(s,inner,32.9),p(s,inner,slope(inner)),wall);
  }
  const neck = slope(2.85);
  for (const s of [-9.8,5.8])
    batch.quad(p(s,-2.85,32.9),p(s,2.85,32.9),p(s,2.85,neck),p(s,-2.85,neck),wall);
  course(-9.8,5.8,-2.85,2.85,neck,39.3,wall);
  cap(-9.8,5.8,-2.85,2.85,39.3);
  const a0 = -9.72, b0 = -1.35, toe = W+7.5;
  const ramp = q => 26.5 - (q-W)*1.27;
  for (const s of [a0,b0]) batch.quad(p(s,W,-0.64),p(s,toe,-0.64),p(s,toe,ramp(toe)),p(s,W,ramp(W)),wall);
  sheetPanels(batch,(s,y,d)=>p(s,toe+d,y),a0,b0,()=>-0.64,()=>ramp(toe),shade);
  cover(roofs,p,a0,b0,W,toe,ramp,wall);
  for (let s=a0;s<=b0;s+=2.65) beam(batch,p(s,W,ramp(W)),p(s,toe,ramp(toe)),0.075,0.11,lip);
  const vent = p(-1.3,0,39.3);
  collar(batch,vent,lift(vent,6.6),1.01,lip);
  for (const y of [0.22,3.4,6.57]) collar(batch,lift(vent,y-0.13),lift(vent,y+0.12),1.13,steel);
  disc(batch,vent[0],vent[2],vent[1]+6.69,0.98,soot,16);
  railing(batch,[p(-9.7,-2.77,39.3),p(5.7,-2.77,39.3),p(5.7,2.77,39.3),p(-9.7,2.77,39.3)],rail,true);
  for (const q of [-2.3,2.3]) beam(batch,p(-9.1,q,39.3),p(-9.1,q,41.58),0.12,0.12,iron);
  for (const s of [-8.55,-6.25]) {
    const bottom = p(s,-W-1.24,0.25);
    collar(batch,bottom,lift(bottom,31.48),0.48,lip);
    duct(batch,[lift(bottom,31.48),p(s,-W-1.24,33.2),p(s,-2.85,36.24)],0.48,lip);
  }
  for (const y of [9.1,17.4,24.7,31.82]) {
    slab(batch,p,-9.8,5.8,-W-0.87,-W,y,grate);
    railing(batch,[p(-9.8,-W-.87,y),p(4.44,-W-.87,y)],rail);
    railing(batch,[p(5.56,-W-.87,y),p(5.8,-W-.87,y)],rail);
  }
  stageLadder(batch,batch,(s,q,h)=>p(5+s,-W-.87-q,h),.14,31.82,[9.1,17.4,24.7],true);
  for (const s of [-12.3,9,13]) {
    const face = (u,y) => p(s+u,-W-0.08,y);
    batch.quad(face(-1.22,0),face(1.22,0),face(1.22,4.4),face(-1.22,4.4),steel);
    for (const y of [5.9,7.3]) batch.quad(face(-1.3,y),face(1.3,y),face(1.3,y+0.75),face(-1.3,y+0.75),soot);
  }
  for (const q of [-2.1,2.1]) {
    const face = (u,y) => p(L+0.09,q+u,y);
    batch.quad(face(-1.56,0),face(1.56,0),face(1.56,4.9),face(-1.56,4.9),soot);
    beam(batch,p(L,q,5.12),p(L+0.44,q,5.02),3.46,0.16,lip);
  }
}

function yardBuildings(batch, roofs, detailAt, halls, at) {
  const pink = halls.find(h => h.id === 'bf1_pink_building');
  if (pink) {
    const angle = pink.angle * Math.PI / 180, p = frame(pink.x, pink.z, Math.sin(angle), -Math.cos(angle));
    const y = at(pink.x, pink.z) + pink.height + 0.24;
    const L = pink.length / 2 - 0.23, W = pink.width / 2 - 0.23, red = new Color('#804a42');
    railing(batch, [p(-L, -W, y), p(L, -W, y), p(L, W, y), p(-L, W, y)], red, true);
    smallShed(batch, roofs, p, -L + 0.73, -L + 4.32, -W + 0.38, -W + 2.65, y, 1.55, new Color(pink.wall));
    const detail = detailAt(pink.x, pink.z);
    for (const s of [-L * 0.54, L * 0.7]) {
      for (const h of [3.1, 7.6]) {
        const bottom = y - h, q = pink.width / 2 + 0.19;
        beam(detail, p(s - 0.49, q, bottom + 0.23), p(s + 0.49, q, bottom + 0.23), 0.42, 0.49, lining);
        for (let i = -3; i <= 3; i++) beam(detail, p(s + i * 0.09, q + 0.22, bottom + 0.08),
          p(s + i * 0.09, q + 0.22, bottom + 0.41), 0.035, 0.034, cold);
      }
    }
  }
}

// Ground level in the view along the two shunters. The vessel and the outer
// truss are visible in the photograph. Their depth, contents of the stores
// and the routing of the smaller services are reconstructed, not surveyed.
// Repair stock and disturbed cinder in the gaps between the two running
// tracks. The positions of loose materials vary between photographs.
function yardMaterials(batch,detail,T) {
  const ash=new Color('#554f44'), cinder=new Color('#423f39'), cast=new Color('#564237');
  const wood=new Color('#745b41'), sand=new Color('#89715b'), chrome=new Color('#999086');
  const line=(a,b,w,h,c)=>beam(batch,T(...a),T(...b),w,h,c);
  const trim=(a,b,w,h,c)=>beam(detail,T(...a),T(...b),w,h,c);
  const random=i=>{const v=Math.sin(i*123.24+1.77)*381.68;return v-Math.floor(v);};
  const smear=(s,q,w,d,h,c,j,n=12)=>{
    const pts=[];
    for(let i=0;i<n;i++){
      const t=i*TAU/n, k=.77+.39*random(j+i*1.7);
      pts.push(T(s+Math.cos(t)*w*k,q+Math.sin(t)*d*k,h));
    }
    const a=T(s,q,h+.003);
    for(let i=0;i<n;i++)batch.face(a,pts[i],pts[(i+1)%n],c);
  };
  for(let i=0;i<124;i++){
    const s=-77+70*random(i),q=-30.44+35.7*random(i+93.28);
    const w=1.16+random(i-328)*3.64, d=.18+.87*random(i+277);
    smear(s,q,w,d,.093+.025*random(i+501),i%3===1?ash:cinder,i,8);
  }
  for(const [s,q,a,b] of [[-64.7,-24.3,6.2,2.31],[-68,-9.48,3.9,1.76],[-44,-27.8,8,2.33],[-62,-3.77,3,2]]){
    smear(s,q,a,b,.124,cinder,s,14);
    for(let i=0;i<39;i++){
      const x=s+(2*random(i+s)-1)*a,v=q+(2*random(i+q)-1)*b;
      const r=.06+.18*random(i+13.3),h=.08+.13*random(i+.88);
      trim([x-r,v,.14+h*.34],[x+r,v+.14,.15+h*.5],r+.02,h,[band,scaledSteel,wood,ash][i%4]);
    }
  }
  // Low wheelsets with axle boxes on blocks and an open frame above them.
  const bogie=(s,q,frame)=>{
    for(const t of [-1,1])line([s-1.65,q+t*.76,.25],[s+1.65,q+t*.76,.25],.26,.22,wood);
    for(const d of [-.91,.91]){
      const l=s+d;
      collar(batch,T(l,q-1.39,.85),T(l,q+1.39,.85),.13,band,10);
      for(const t of [-1,1]){
        const v=q+t*.76;
        const cap=(a,b,r,c)=>pipe(batch,[T(l,v+t*a,.85),T(l,v+t*b,.85)],r,c,16,true);
        cap(-.148,-.086,.552,iron);
        cap(-.086,.115,.495,cast);
        cap(-.042,.067,.507,band);
        cap(.115,.29,.24,steel);
        if(frame)line([l,v+.28*t,1.0],[l,v+.59*t,1.0],.38,.43,dark);
      }
    }
    if(!frame)return;
    for(const t of [-1,1]){
      const v=q+1.14*t;
      line([s-1.58,v,1.26],[s+1.58,v,1.26],.32,.25,steel);
      line([s-.41,v,1.24],[s+.41,v,1.24],.44,.74,cast);
      for(const a of [-1,1])line([s+a*.4,v,1.5],[s+a*1.48,v,1.34],.23,.14,iron);
    }
    for(const a of [-1.45,-.19,.2,1.45])line([s+a,q-1.21,1.44],[s+a,q+1.21,1.44],.27,.18,band);
    const [x,y,z]=T(s,q,1.61);
    shell(batch,x,z,y-.06,y+.15,.47,.43,iron,16);disc(batch,x,z,y+.15,.43,grate,16);
  };
  bogie(-66.34,-23.26,true);
  bogie(-61.42,-24.12,false);
  bogie(-68.36,-10.27,false);
  // Uneven piles of spare castings and short timbers at the foot of the drum.
  for(const [s,q,w,n] of [[-48,-28.02,6.2,4],[-40.34,-27.06,5.65,3],[-61.6,-3.69,4.1,3],[-70.69,-6,3.1,2]]){
    for(const d of [-.32,.32])line([s+w*d,q-1.26,.25],[s+w*d,q+1.26,.25],.32,.21,wood);
    for(let i=0;i<n;i++){
      const y=.43+i*.23,a=s-w/2+random(i)*.36,b=s+w/2-.34*random(-i);
      for(let j=-2;j<=2;j++){
        const v=q+j*.455;
        line([a+random(i+j)*.25,v,y],[b,v+.11*random(j+2),y],.36,.21,i%2?cast:steel);
        trim([a,v,y+.11],[b,v+.11*random(j+2),y+.11],.09,.041,i%2?band:sand);
      }
    }
  }
  // Shallow stocks of dark and pale scrap, inside the cribbing.
  for(const [s,q,a,b,n] of [[-56.5,-25.54,2.56,1.52,34],[-42.54,-31.04,2.42,1.69,26],[-63.31,-6.47,1.67,1.13,16]]){
    for(let i=0;i<n;i++){
      const v=TAU*random(i+s), r=Math.sqrt(random(i*12.1+q));
      const x=s+Math.cos(v)*a*r, z=q+Math.sin(v)*b*r, h=(1-r*.67)*1.02;
      const tone=[cast,steel,band,chrome,usedSteel][i%5];
      const dx=.27+.28*Math.cos(v),dz=.51*Math.sin(v);
      line([x,z,.19],[x+dx,z+dz,h+.28*random(i+55)],.46,.38,tone);
      if(i%3===0)trim([x-.43,z-.35,h],[x+.44,z+.14,h+.3],.13,.09,dark);
    }
  }
}

function furnaceYard(batch, roofs, detailAt, at, vessel) {
  const axis = [0.8829476, -0.4694716];
  const origin = [-139.62684, -120.09085], datum = at(...origin);
  const plan = frame(...origin, ...axis);
  const P = (s, q, h) => plan(s, q, datum + h);
  const T = (s, q, h = 0) => lift(groundAt(at, plan(s, q, 0)), h);
  const detail = detailAt(...origin);
  const tie = new Color('#675648'), cinder = new Color('#494440');
  const plate = new Color('#796652'), sand = new Color('#bf9c69');
  const low = (s, q) => T(s, q)[1] - datum;
  const pad = (a, b, c, d, fill, h = 0.075) => {
    const n = Math.ceil((b - a) / 4), k = Math.ceil((d - c) / 3.4);
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const u = a + i * (b - a) / n, v = c + j * (d - c) / k;
      const u1 = u + (b - a) / n - 0.045, v1 = v + (d - c) / k - 0.035;
      batch.quad(T(u,v,h), T(u1,v,h), T(u1,v1,h), T(u,v1,h),
        fill.clone().multiplyScalar(0.94 + 0.115 * Math.sin(i * 7.5 + j * 13.51 + a)));
    }
  };
  pad(-63, -3, -14.3, 0.1, new Color('#625d55'));
  pad(-56, 7, 10.1, 24.4, new Color('#5a544d'));
  pad(1.2, 45, 0.15, 10, new Color('#635e57'));
  pad(-62, -49.4, -30, -21, cinder);
  pad(-36, -4.6, -34.3, -28.2, cinder);

  yardMaterials(batch, detail, T);
  // Narrow stem, dark lower cone, ochre drum and the open ribs above it.
  const [vx, vz] = vessel.position, vg = at(vx, vz);
  const V = frame(vx, vz, ...axis);
  const ring = (h,r,depth,color) => shell(batch,vx,vz,vg+h,vg+h+depth,r,r,color,24);
  const arc = (u,h,r) => radial(vx,vz,vg+h,r,u*TAU/24);
  const drum = (s,q,h)=>V(s,q,vg+h);
  ring(-.32,1.62,.98,concrete);
  disc(batch,vx,vz,vg+.66,1.62,band,24);
  // With the roof ridge as a reference the rim lies close to 18 m above the yard.
  weatheredShell(batch,vx,vz,[[vg+.61,1.4],[vg+15.49,1.4],[vg+18.19,4.15]],steel,3,24);
  ring(18.09,4.23,.21,iron);
  ring(18.3,3.49,.56,dark);
  const skin=new Color('#c1a473');
  weatheredShell(batch,vx,vz,[[vg+18.82,3.88],[vg+24.26,3.88]],skin,2.43,24,false,usedSteel);
  for(const h of [18.82,20.55,22.4,24.19])ring(h,3.913,.063,h===24.19?steel:usedSteel);
  disc(batch,vx,vz,vg+24.19,3.88,dark,24);
  for(let j=0;j<24;j++){
    if(j%2===0){
      beam(batch,arc(j,24.27,3.93),arc(j,25.84,.31),.138,.14,band);
      beam(batch,arc(j,18.21,3.61),arc(j,18.96,3.61),.17,.21,iron);
      beam(batch,arc(j,15.38,1.39),arc(j,18.06,4.09),.105,.11,iron);
      beam(detail,arc(j,18.86,3.897),arc(j,24.21,3.897),.035,.033,usedSteel);
    }
    beam(batch,arc(j,24.39,4.16),arc(j+1,24.39,4.16),.074,.08,iron);
    beam(batch,arc(j,24.97,2.4),arc(j+1,24.97,2.4),.071,.06,steel);
    beam(detail,arc(j,24.25,3.84),arc(j,24.39,4.16),.068,.082,steel);
  }
  ring(25.68,.38,.43,steel);
  disc(batch,vx,vz,vg+26.11,.38,grate,24);
  for(const h of [3.6,7.52,10.86,12.43,15.42])ring(h,1.47,.098,band);
  slab(batch,V,-1.8,1.8,1.24,2.69,vg+11.24,grate,.16);
  const foot=groundAt(at,V(2.41,2.12,0));
  stageLadder(batch,detail,(u,v,h)=>V(1.8+v,2.12+u,h),foot[1]+.12,vg+11.24,[],true);
  for(const t of [-1,1]){
    beam(batch,drum(t*.88,.49,9.4),drum(t*1.58,2.53,11.17),.12,.14,brace);
    const side=t>0 ? -.21 : -1.36;
    railing(batch,[drum(t*1.8,t>0?2.67:1.13,11.24),drum(t*1.8,2.7,11.24),drum(side,2.7,11.24)],rail);
    formedDuct(batch,[drum(-.13,t*1.14,13.89),drum(-.13,t*3.16,13.89),drum(1.95,t*3.16,13.89),drum(1.95,t*3.16,17.87)],.197,band,10);
  }
  // Sloping rungs follow the flare of the vessel, to the lip of the curved walk.
  const rise=(u,v,h)=>drum(-.78+u,2.69+v+(h-11.24)*.3,h);
  stageLadder(batch,detail,rise,11.24,18.495,[],false,1.02);
  for(const h of [12.77,14.55,16.71,18.16])
    beam(detail,drum(-1.26,1.25,h),rise(-.48,1.02,h),.087,.088,steel);
  for(let k=-2;k<2;k++){
    const l=arc(k+5,18.41,4.54), r=arc(k+6,18.41,4.54);
    beam(batch,l,r,.82,.17,grate);
    batch.routes?.deck(lift(l,.085),lift(r,.085),.82);
    beam(batch,l,arc(k+5,17.28,3.08),.15,.16,iron);
  }
  // The crossing over the ladle line stays above the rolling stock.
  duct(batch, [V(-1.55,-0.8,vg+0.1),V(-1.55,-0.8,vg+9.32),V(-1.55,4.5,vg+9.32),
    P(-15.68,-33.2,8.71),P(-15.68,-33.2,5.36)], 0.26, band, 10);
  for (const h of [2.1, 6.25, 8.6]) beam(batch, V(-0.6,-0.8,vg+h),V(-1.61,-0.8,vg+h),0.14,0.15,steel);

  // Utility trestle from the low shed to the paired towers, with an inspection walk.
  const side = 17.45;
  const grade = s => 9.45 - (s + 50) * 0.058;
  const rack = (a, b, q, H, foot) => {
    truss(batch, P(a,q,H(a)), P(b,q,H(b)), 3.38, 1.65, iron, 3.2, 0.19);
    for (const s of foot) {
      portal(batch, P(s,q,H(s)-1.06), axis, 3.36, at, 0.31);
      for (const d of [-1.68, 1.68]) beam(batch, P(s,q+d,H(s)-1.1), P(s,q+d,H(s)+0.97), 0.18, 0.20, steel);
    }
    for (const d of [-1.68, 1.68]) {
      for (let i = 1; i < foot.length; i += 2) {
        const l = foot[i-1], r = foot[i];
        beam(batch, T(l,q+d,0.39), P(r,q+d,H(r)-1.07),0.15,0.15,brace);
        beam(batch, T(r,q+d,0.39), P(l,q+d,H(l)-1.07),0.15,0.15,brace);
      }
    }
    beam(batch,P(a,q-1.14,H(a)+0.95),P(b,q-1.14,H(b)+0.95),1.08,0.13,grate);
    batch.routes?.deck(P(a,q-1.14,H(a)+1.02),P(b,q-1.14,H(b)+1.02),1.08);
    for(const d of [-1.68,-.61]){
      const end=s=>P(s,q+d,H(s)+1.02);
      if(a<0&&d< -1){
        railing(batch,[end(a),end(-18.02)],rail);
        railing(batch,[end(-16.86),end(b)],rail);
      }else railing(batch,[end(a),end(b)],rail);
    }
  };
  rack(-50,-11.7,side,grade,[-46,-37.7,-29,-20.4,-15.4]);
  rack(8.4,39,9.59,()=>8.06,[9.8,17.25,27.75,38.4]);
  for (const [d, r, fill] of [[-0.16,0.4,flue],[0.77,0.37,gasGrey],[1.4,0.175,green]]) {
    const h = 1.02 + r;
    duct(batch, [P(-50,side+d,3.5),P(-50,side+d,grade(-50)+h),P(-11.7,side+d,grade(-11.7)+h),
      P(-11.7,side+d,14.65)],r,fill,12);
    duct(batch, [P(8.7+d,14.67,12.61),P(8.7+d,14.67,8.06+h),P(8.7+d,9.59+d,8.06+h),
      P(38,9.59+d,8.06+h),P(42+d,7.2,8.06+h),P(42+d,-0.05,8.06+h)],r,fill,12);
    for (let s = -46.5; s < -12; s += 5.5) {
      collar(detail,P(s,side+d,grade(s)+h),P(s+0.12,side+d,grade(s+0.12)+h),r+0.08,band,12);
    }
  }
  portal(batch, P(42.57,5.35,8.89), [axis[1], -axis[0]], 2.13, at);
  for (const q of [side-1.68, side+1.68]) {
    beam(batch,P(-50,q,4.32),P(-50,q,grade(-50)-0.78),0.26,0.26,iron);
    beam(batch,P(-50,q,4.41),P(-46,q,grade(-46)-1),0.21,0.21,brace);
  }
  smallShed(batch,roofs,plan,-55.8,-48.6,13.8,21.45,T(-52,18)[1],4.19,conveyorSheet);
  slab(batch,P,-55.99,-55.79,15.6,19.57,3.22,iron,3.21);
  for (const s of [-54.3,-52.6,-50.9]) {
    slab(batch,P,s,s+1.47,13.66,13.81,3.48,dark,1.14);
    for (let t=0;t<3;t++) slab(detail,P,s+0.09+t*0.47,s+0.48+t*0.47,13.6,13.67,3.37,cold,0.94);
  }
  stageLadder(batch,detail,(u,v,h)=>P(-17.44+u,side-1.68-v,h),
    low(-17.44,side-2.29)+.12,grade(-17.44)+1.02,[],true);

  // Lean-to on the side of the casting house and ribs on the weathered end wall.
  const roofHeight = q => 6.63 - q * 0.34;
  cover(roofs,P,2.8,33.4,-0.08,4.84,roofHeight,conveyorSheet);
  for (let i=0;i<=6;i++) {
    const s=3+5*i;
    beam(batch,T(s,4.34),P(s,4.34,roofHeight(4.34)),0.23,0.24,steel);
    beam(batch,P(s,0.01,6.54),P(s,4.8,4.92),0.22,0.23,steel);
    beam(batch,P(s,0.09,6.54),P(s,0.09,14.74),0.18,0.2,brace);
    if (i===6 || i===1 || i===4) continue;
    sheetPanels(batch,(u,y,d)=>P(u,4.38+d,y),s,s+5,()=>-0.18,()=>3.56,redOxide,s);
    slab(batch,P,s+0.21,s+4.79,4.29,4.4,4.88,dark,1.3);
    for (let y=3.78;y<4.9;y+=0.26) beam(detail,P(s,4.46,y),P(s+5,4.46,y),0.14,0.085,band);
  }
  beam(batch,P(2.9,4.34,4.89),P(33.12,4.34,4.89),0.23,0.31,steel);
  for (const s of [3,33]) sheetPanels(batch,(u,y,d)=>P(s+d,u,y),0,4.35,()=>-0.13,roofHeight,flue,s);
  for (const s of [6.3,25.7]) {
    collar(batch,P(s,2,5.6),P(s,2,8.08),0.33,band,12);
    collar(batch,P(s,2,8.08),P(s,2,8.32),0.54,iron,12);
    pipe(batch,[P(s,2,8.32),P(s,2,8.45)],0.6,band,12,true);
  }

  for (const q of [-28.7,-21.7,-14.45,-3.5]) {
    beam(batch,P(0,q,6.67),P(-1.18,q,6.48),0.11,0.1,band);
    const [x,y,z]=P(-1.14,q,6.48);
    shell(batch,x,z,y-0.29,y,0.36,0.13,grate,10);
    disc(detail,x,z,y-0.28,0.31,sand,10);
  }

  // Repair stocks on cribbing between the spurs. Keep a clear lane to the doors.
  const sleepers = (s, q, length, width, y) => {
    for (const d of [-0.34,0.34]) {
      beam(batch,P(s+d*length,q-width/2,y+0.12),P(s+d*length,q+width/2,y+0.12),0.29,0.24,tie);
    }
  };
  for (const [s,q,len,rows] of [[-55,-11.3,10.6,3],[-40.3,-10.55,12.4,2],[-27,-1.14,9.75,2],[-37,12.59,9.9,3],[17,6.29,10,2]]) {
    const base=low(s,q)+0.09;
    sleepers(s,q,len,3.03,base);
    for (let j=0;j<rows;j++) for (let i=0;i<4-j;i++) {
      const lateral=q+(i-(3-j)*0.5)*0.71, h=base+0.57+j*0.61;
      const l=s-len/2+0.15*Math.sin(s+2*i+j), r=s+len/2-0.23*Math.cos(s+i);
      pipe(batch,[P(l,lateral,h),P(r,lateral,h)],0.344, (i+j)%2 ? flue : scaledSteel,10);
      for (const a of [l,r]) {
        const inside=a+(a===l?0.045:-0.045);
        pipe(detail,[P(a,lateral,h),P(inside,lateral,h)],0.359,usedSteel,10);
        pipe(batch,[P(inside,lateral,h),P(inside+(a===l?0.02:-0.02),lateral,h)],0.309,soot,10,true);
      }
    }
  }
  for (const [s,q] of [[-55.6,-4.96],[-50.4,-4.88],[-29.15,-10.6],[-25.36,-10.6],[-32.12,21.85]]) {
    const [x,y,z]=T(s,q,0.09);
    sleepers(s,q,2.44,2.32,y-datum);
    shell(batch,x,z,y+0.23,y+2.07,0.93,1.56,flue,14);
    shell(batch,x,z,y+0.27,y+2.07,0.84,1.46,dark,14);
    disc(batch,x,z,y+0.29,0.91,soot,14);
    shell(batch,x,z,y+1.9,y+2.14,1.62,1.62,band,14);
    shell(batch,x,z,y+1.3,y+1.59,1.42,1.49,iron,14);
    for (const d of [-1,1]) collar(batch,T(s,q+d*1.31,1.52),T(s,q+d*1.81,1.52),0.225,band,10);
  }
  for (const [s,q,length] of [[-43,-2.1,8.1],[-16.35,-1.24,6.43],[-39.53,22,7.4],[-9.8,-10.8,9.41]]) {
    const h=low(s,q)+0.08;
    sleepers(s,q,length,3.5,h);
    for (let j=0;j<4;j++) {
      const a=s-length/2+0.18*Math.sin(q+j), b=a+length, y=h+0.24+j*0.35;
      slab(batch,P,a,b,q-1.48,q+1.48,y+0.31,j%2 ? plate : steel,0.31);
      for (let i=-1.26;i<1.46;i+=0.45) beam(detail,P(a,q+i,y+0.32),P(b,q+i,y+0.32),0.17,0.046,band);
    }
  }
  for (const s of [-59.1,-57.6,-56.1,-54.6,-53.1]) {
    const h=low(s,-0.86)+0.58;
    collar(batch,P(s,-2.29,h),P(s,0.46,h),0.135,steel,10);
    for (const q of [-1.82,-0.17]) pipe(batch,[P(s,q-0.11,h),P(s,q+0.11,h)],0.5,iron,12,true);
  }
  // Small covered working bay, open on the track side.
  const canopy = q => 4.28 - Math.abs(q+9) * 0.26;
  for (const s of [-22.25,-18.36,-14.47]) {
    for (const q of [-12.36,-5.64]) {
      beam(batch,T(s,q),P(s,q,canopy(q)),0.19,0.19,steel);
      beam(batch,P(s,q,canopy(q)),P(s,-9,4.29),0.18,0.21,band);
    }
    beam(batch,P(s,-12.36,3.33),P(s,-5.64,3.33),0.12,0.18,steel);
  }
  for (const [a,b] of [[-12.67,-9],[-9,-5.33]]) cover(roofs,P,-22.62,-14.11,a,b,canopy,plate);
  sheetPanels(batch,(s,y,d)=>P(s,-5.64+d,y),-22.25,-14.47,()=>-0.1,()=>3.4,conveyorSheet);
  for (let i=0;i<5;i++) {
    const s=-21+1.33*i, [x,y,z]=T(s,-7.38,0.08);
    shell(batch,x,z,y,y+1.65,0.52,0.52,i%2 ? green : flue,10);
    disc(batch,x,z,y+1.65,0.52,steel,10);
  }
  const vehicle = (s,q,course,model,paint) => {
    const [x,,z]=T(s,q);
    addParkedVehicle(batch,{add:(pos,draw)=>draw(detailAt(pos[0],pos[2]))},at,[x,z],course,model,{paint});
  };
  vehicle(-57.4,-25.73,237,'t130','#b18d4e');
  vehicle(-24,12.37,64,'kamazDump','#a9844b');
}

function castingMachine(batch, roofs, cfg, at) {
  const yaw = cfg.angle * Math.PI / 180;
  const p = frame(cfg.x, cfg.z, Math.sin(yaw), -Math.cos(yaw));
  const g = at(cfg.x, cfg.z), L = cfg.length / 2;
  const y = s => g + 2.32 + (s + L) * 0.15;
  const low = -L, high = L;
  for (const q of [-1.16, 1.16]) {
    for (const edge of [q - 0.64, q + 0.64]) {
      beam(batch, p(low, edge, y(low)), p(high, edge, y(high)), 0.20, 0.31, steel);
      beam(batch, p(low, edge, y(low) - 0.83), p(high, edge, y(high) - 0.83), 0.19, 0.22, flue);
    }
    for (const s of [low, high]) {
      collar(batch, p(s, q - 0.70, y(s) - 0.21), p(s, q + 0.70, y(s) - 0.21), 0.52, band, 14);
    }
    for (let s = low + 0.34; s < high - 0.21; s += 0.42) {
      const left = s - 0.18, right = s + 0.18, level = y(s);
      beam(batch, p(s, q - 0.62, level + 0.02), p(s, q + 0.62, level + 0.02), 0.34, 0.19, iron);
      for (const side of [-1, 1]) {
        const v = q + side * 0.61;
        batch.quad(p(left, v, level), p(right, v, level), p(right, v, level + 0.18),
          p(left, v, level + 0.18), band);
      }
    }
  }
  for (let s = low + 0.7; s <= high; s += 5.2) {
    const cross = y(s) - 0.85;
    portal(batch, p(s, 0, cross), [Math.sin(yaw), -Math.cos(yaw)], 4.25, at, 0.29);
    for (const q of [-2.08, 2.08]) {
      const foot = groundAt(at, p(s, q, 0));
      beam(batch, lift(foot, 0.48), p(Math.min(s + 3.25, high), q, cross + 0.39), 0.16, 0.21, brace);
    }
  }
  walkway(batch, p(low + 0.78, 2.38, y(low)), p(high + 0.18, 2.38, y(high)), 1.0, grate);
  const landingY = y(high) + 0.30;
  grating(batch, p, high - 1.17, high + 2.42, -2.8, 2.9, landingY);
  railing(batch, [p(high + 2.42, -2.8, landingY), p(high + 2.42, 2.9, landingY)], rail);
  const feedY = y(low) + 0.99;
  runner(batch, [p(low - 1.58, -4.93, feedY + 1.26), p(low - 0.25, -1.16, feedY + 0.36),
    p(low + 0.62, 1.18, feedY - 0.43)], 0.76);
  const route = shopTrack(cfg.spur, at);
  const [feedX, , feedZ] = p(low - 1.58, -5.65, 0);
  train(batch, route, { vehicles: ['ladle'] }, route.project([feedX, feedZ]).s);
  const motor = p(high - 1.3, -3.13, y(high) - 0.27);
  const engine = frame(motor[0], motor[2], Math.sin(yaw), -Math.cos(yaw));
  collar(batch, engine(0, -0.83, motor[1]), engine(0, 1.42, motor[1]), 0.49, cold, 12);
  beam(batch, engine(0, -0.76, motor[1] - 0.6), engine(0, 0.35, motor[1] - 0.6), 0.89, 0.28, steel);
  const shedGround = groundAt(at, p(low - 5.5, 5.4, 0))[1];
  smallShed(batch, roofs, p, low - 10.4, low - 0.95, 3.42, 7.33, shedGround, 3.15, conveyorSheet);
}

function scrubberVessel(batch, point, r, h, at) {
  const [x, , z] = point, g = at(x, z);
  weatheredShell(batch, x, z, [[g + h * 0.19, r * 0.29], [g + h * 0.46, r], [g + h, r]], green, x * 0.31, 26);
  dome(batch, x, z, g + h, r, r * 0.29, green, 20);
  for (const y of [g + h * 0.49, g + h * 0.81, g + h - 0.17]) {
    shell(batch, x, z, y, y + 0.17, r + 0.084, r + 0.084, cold, 20);
  }
  const n = 4;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * TAU / n;
    const p = radial(x, z, g + h * 0.54, r * 0.95, t);
    const foot = groundAt(at, p);
    beam(batch, foot, lift(foot, 0.50), 0.86, 0.86, concrete);
    beam(batch, lift(foot, 0.41), p, 0.34, 0.34, steel);
    beam(batch, lift(foot, 1.3), radial(x, z, p[1], r * 0.95, t + TAU / n), 0.17, 0.19, brace);
  }
  const neck = [x, g + h + r * 0.22, z];
  collar(batch, neck, lift(neck, 0.60), r * 0.31, usedSteel, 12);
  collar(batch, lift(neck, 0.6), lift(neck, 0.77), r * 0.44, green, 12);
  return g;
}

function dirtyGasRack(batch, detail, points, radius, at, lowerPipes = true) {
  duct(batch, points, radius, scaledSteel.clone().lerp(soot, 0.32), 18);
  const route = points.slice(1, -1);
  const offset = (point, axis, q, h) => [point[0] - axis[1] * q, point[1] + h, point[2] + axis[0] * q];
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1], b = route[i], axis = direction(a, b), length = span(a, b);
    if (length < 3) continue;
    truss(batch, lift(a, -radius - 1.19), lift(b, -radius - 1.19), 4.7, 1.72, steel, 5.8, 0.23);
    walkway(batch, offset(a, axis, radius + 0.58, radius * 0.27), offset(b, axis, radius + 0.58, radius * 0.27),
      1.0, grate);
    const bays = Math.ceil(length / 12.5);
    for (let j = 0; j < bays; j++) {
      const t = (j + 0.5) / bays, p = mix(a, b, t);
      portal(batch, lift(p, -radius - 1.9), axis, 4.48, at, 0.43);
      beam(batch, offset(p, axis, -2.26, -6.39), offset(p, axis, 2.26, -6.39), 0.40, 0.43, steel);
      beam(batch, offset(p, axis, -2.21, -6.22), offset(p, axis, 2.21, -radius - 2.06), 0.18, 0.22, brace);
      collar(batch, mix(a, b, t - 0.09 / length), mix(a, b, t + 0.09 / length), radius + 0.074, band, 18);
    }
    if (length > 13) {
      compensator(batch, a, b, 0.38, radius);
      const joint = mix(a, b, 0.38);
      for (const q of [-1, 1]) {
        beam(detail, offset(joint, axis, q * (radius + 0.16), -0.39),
          offset(joint, axis, q * (radius + 0.16), 0.39), 0.067, 0.066, galv);
      }
    }
  }
  if (!lowerPipes) return;
  for (const [q, h, r, paint] of [[-1.12, -5.57, 0.81, flue], [0.75, -5.81, 0.55, band]]) {
    const lower = route.map((p, i) => offset(p,
      direction(route[Math.max(0, i - 1)], route[Math.min(route.length - 1, i + 1)]), q, h));
    if (lower.length > 1) duct(batch, lower, r, paint, 14);
  }
}

// The line leaving the shoulder of the catcher and the collector between
// the surviving pair are visible in separate photographs. The intermediate
// alignment, behind the piping, is reconstructed along the service road.
function collectorSpan(batch, detail, f, at) {
  const g=at(f.x,f.z), [tx,tz]=direction([f.x,0,f.z],[f.skip[0],0,f.skip[1]]);
  const local=frame(f.x,f.z,tx,tz), m=(s,q,h)=>local(s,q,g+h);
  const [[x,z],[x1,z1]]=site.midTowers.axes;
  const [a,b]=direction([x,0,z],[x1,0,z1]);
  const tail=frame(x1,z1,a,b), end=at(x,z)+14.76;
  const path=[m(-25.09,-1.38,17.55),m(-31.51,-3.44,17.55),m(-31.51,-3.44,27.23),
    m(-37.3,-3.44,27.23),m(-40.18,-5.83,21.67),m(-37.4,-9.09,18.14),
    tail(32.66,-7.93,end),tail(.78,-7.93,end)];
  const grey=new Color('#b8af94'), dark=new Color('#413a33');
  const bar=(l,r,w,d,c=dark)=>beam(batch,m(...l),m(...r),w,d,c);
  const flange=(i,t,r=1.14)=>{
    const a=path[i],b=path[i+1],k=.076/Math.hypot(...b.map((v,j)=>v-a[j]));
    collar(detail,mix(a,b,t-k),mix(a,b,t+k),r,band,20);
  };
  formedDuct(batch,path,1.02,grey,20,2.04,scaledSteel);
  for(const [i,t] of [[0,.32],[1,.32],[1,.68],[2,.35],[2,.65],[3,.48],[4,.43],[5,.5],[6,.19],[6,.44],[6,.65],[6,.84]])flange(i,t);
  const foot=(s,q,h,w=.42)=>{
    const t=groundAt(at,m(s,q,0));
    beam(batch,lift(t,-.25),lift(t,.64),w+.65,w+.65,concrete);
    beam(batch,lift(t,.54),m(s,q,h),w,w,iron);
  };
  // A high trestle and two cantilevered bents on the mill side leave
  // the ore-service roadway clear below the main.
  for(const q of [-4.88,-2]){
    for(const s of [-33,-35.25])foot(s,q,25.93);
    for(let h=.73;h<25;h+=5){
      bar([-33,q,h],[-35.25,q,h+5],.14,.18,steel);
      bar([-33,q,h+5],[-35.25,q,h],.14,.18,steel);
      bar([-33,q,h+5],[-35.25,q,h+5],.23,.24);
    }
  }
  for(const s of [-33,-35.25]){
    for(let h=5.73;h<=25.8;h+=5)bar([s,-4.88,h],[s,-2,h],.21,.27,steel);
    bar([s,-5.56,25.93],[s,-1.31,25.93],.42,.55);
  }
  for(const q of [-18.03,-30.02,-40.15]){
    const h=end-g-1.11;
    const s=q===-40.15?-27.61:q===-18.03?-26.26:-26.49;
    foot(s,q,h,.46);
    bar([s+.71,q,h-.13],[-30.61,q,h-.13],.46,.51);
    bar([s,q,h-3.4],[-29.86,q,h-.32],.27,.31,iron);
    bar([-29.48,q,h],[-28.48,q,h],.53,.31,steel);
  }
  // Inspection walk beneath the horizontal elbow, access on the outer face.
  for(const q of [-5.04,-1.89]){
    bar([-30.29,q,25.41],[-38.77,q,25.41],.88,.24,steel);
    bar([-30.29,q,25.16],[-38.77,q,25.16],.21,.34);
    const side=q<-3?-1:1;
    railing(detail,[m(-30.29,q+.44*side,25.53),m(-38.77,q+.44*side,25.53)],rail);
    for(const s of [-33,-35.25]){
      const r=s===-33?-30.6:-38.23;
      bar([s,q,21.87],[r,q,25.16],.17,.23,iron);
    }
  }
  bar([-30.37,-5.43,25.41],[-30.37,-1.46,25.41],.68,.23);
  for(const s of [-32.15,-31.47])bar([s,-5.57,.08],[s,-5.57,26.45],.08,.08);
  for(let h=.39;h<25.6;h+=.34)bar([-32.15,-5.57,h],[-31.47,-5.57,h],.067,.056,steel);
  for(const h of [.69,5.62,10.53,15.65,20.69,24.98])bar([-33,-4.91,h],[-31.54,-5.59,h],.14,.14);
  for(const s of [-34.45,-36.73]){
    const [x,y,z]=m(s,-3.44,28.18);
    shell(detail,x,z,y,y+.75,.134,.127,steel,10);
    disc(detail,x,z,y+.75,.168,iron,10);
  }
}

function connectedCleaning(batch, detail, f, dust, at) {
  const { scrubber, separator, exitToward } = f.pipework.cleaning;
  const dustBase = pipePoint([dust.x, dust.z, 0], at);
  const wash = pipePoint([...scrubber, 0], at), mist = pipePoint([...separator, 0], at);
  const dustR = dust.diameter / 2, washR = dustR * 0.70, mistR = dustR * 0.47;
  const washH = dust.height * 0.64, mistH = dust.height * 0.52;
  scrubberVessel(batch, wash, washR, washH, at);
  scrubberVessel(batch, mist, mistR, mistH, at);
  const nozzle = (point, toward, r, h) => {
    const [dx, dz] = direction(point, toward);
    return [point[0] + dx * (r - 0.12), point[1] + h, point[2] + dz * (r - 0.12)];
  };

  const rack = f.dirtyGas?.points?.map(point => pipePoint(point, at)) ?? [];
  const washIn = nozzle(wash, rack.at(-1) ?? dustBase, washR, washH * 0.70);
  const [dx, dz] = direction(rack.at(-1) ?? dustBase, washIn);
  const offsetFromInlet = s => [washIn[0] - dx * s, washIn[1], washIn[2] - dz * s];
  const radius = f.dirtyGas ? f.dirtyGas.diameter / 2 : 1.02;
  const inlet = offsetFromInlet(rack.length ? 5.65 : 3.56);
  const entry = nozzle(dustBase, rack[0] ?? inlet, dustR, dust.height * 0.66);
  const incoming = [entry, ...rack, inlet];
  if (rack.length) dirtyGasRack(batch, detail, incoming, radius, at, false);
  else {
    duct(batch, incoming, radius, scaledSteel, 16);
    if (f.openSkip) {
      // Straddle the cold blast main and its fuel branch with a clear span.
      const axis = direction(entry,inlet);
      for (const t of [0.16,0.76]) {
        const seat = lift(mix(entry,inlet,t),-radius-0.1);
        portal(batch,seat,axis,2.85,at);
        beam(batch,lift(seat,0.14),lift(seat,0.36),radius*1.4,0.52,band);
      }
    } else ductSupports(batch, incoming, radius, 2.85, at);
  }
  const wide = rack.length ? 0.76 : radius, waist = wide * 0.44;
  const venturi = offsetFromInlet(3.56), narrow = offsetFromInlet(2.35);
  const throat = offsetFromInlet(1.76), diffuser = offsetFromInlet(0.42);
  if (rack.length) reducer(batch, inlet, venturi, radius, wide, band, 18);
  reducer(batch, venturi, narrow, wide, waist, gasGrey, 16);
  collar(batch, narrow, throat, waist, band, 16);
  reducer(batch, throat, diffuser, waist, wide, gasGrey, 16);
  collar(batch, diffuser, washIn, wide * 1.09, band, 16);

  const a = nozzle(wash, mist, washR, washH * 0.87);
  const b = nozzle(mist, wash, mistR, mistH * 0.84);
  duct(batch, [a, b], wide * 0.88, green, 16);
  flangeRun(batch, a, b, wide * 0.88, 3.6);
  const [ux, uz] = direction(wash, mist), p = frame(wash[0], wash[2], ux, uz);
  const length = span(wash, mist), serviceY = Math.min(a[1], b[1]) - 1.75;
  const q = washR + 0.73;
  walkway(batch, p(-1.08, q, serviceY), p(length + 0.95, q, serviceY), 1.22, grate);
  for (const s of [-0.53, length]) {
    beam(batch, p(s, q, serviceY - 0.13), p(s, q - 2.17, serviceY - 1.31), 0.23, 0.25, steel);
  }
  const ladderBase=groundAt(at,p(length+1.56,q,0));
  stageLadder(batch,detail,(u,v,h)=>p(length+.95+v,q+u,h),ladderBase[1]+.12,serviceY,[],true);
  const drainY = Math.min(wash[1], mist[1]) + 0.93;
  duct(detail, [lift(wash, washH * 0.19 + 0.26), p(0, 0, drainY),
    p(0, q, drainY), p(length, q, drainY), p(length, 0, drainY), lift(mist, mistH * 0.19 + 0.22)],
    0.18, cold, 8);
  return nozzle(mist, pipePoint([...exitToward, 0], at), mistR, mistH * 0.87);
}

function gasCleaning(batch, detail, f, dust, main, at) {
  const dirty = f.dirtyGas?.points?.map(([x, z, h]) => [x, at(x, z) + h, z]);
  const hasRack = dirty?.length >= 2;
  const tail = hasRack ? dirty.at(-1) : [dust.x, 0, dust.z];
  const [ux, uz] = hasRack ? direction(dirty.at(-2), tail)
    : main?.points?.length > 1 ? direction(tail, [main.points[1][0], 0, main.points[1][1]])
      : direction([f.x, 0, f.z], tail);
  const side = -Math.sign((f.z - dust.z) * ux - (f.x - dust.x) * uz) || -1;
  const p = frame(tail[0], tail[2], ux, uz), q = side * (hasRack ? 1.5 : dust.diameter + 5.9);
  const g = at(dust.x, dust.z), h = dust.height, r = dust.diameter / 2;
  const a = p(r * 2.85, q, 0), b = p(r * 4.76, q, 0);
  const ra = r * 0.70, rb = r * 0.47, ha = h * 0.60, hb = h * 0.45;
  const ga = scrubberVessel(batch, a, ra, ha, at), gb = scrubberVessel(batch, b, rb, hb, at);
  const edge = g + h * 0.52, port = ga + ha * 0.77;
  const c = p(r * 1.6, q, port), d = p(r * 2.35, q, port);
  if (hasRack) {
    const [dx, dz] = direction([dust.x, 0, dust.z], dirty[0]);
    const start = [dust.x + dx * r * 0.69, g + h * 0.69, dust.z + dz * r * 0.69];
    const radius = (f.dirtyGas.diameter ?? 3.4) / 2;
    const mouth = p(r * 1.35, q, port + 0.25);
    dirtyGasRack(batch, detail, [start, ...dirty, mouth], radius, at);
    reducer(batch, mouth, c, radius, r * 0.232, band, 18);
  } else {
    const leg = [p(0, side * r * 0.91, edge), p(r * 0.2, q, port), c];
    duct(batch, leg, r * 0.23, band);
    ductSupports(batch, leg, r * 0.23, 2.8, at, 10);
  }
  const waist = r * 0.105, wide = r * 0.232;
  reducer(batch, c, mix(c, d, 0.38), wide, waist, cold);
  collar(batch, mix(c, d, 0.38), mix(c, d, 0.51), waist);
  reducer(batch, mix(c, d, 0.51), d, waist, wide, cold);
  pipe(batch, [d, p(r * 2.85, q, port)], wide, green, 16);
  collar(batch, mix(c, d, 0.92), mix(c, d, 0.99), wide + 0.09);
  const trunk = [p(r * 2.85 + ra - 0.15, q, ga + ha * 0.88),
    p(r * 4.76 - rb * 0.1, q, gb + hb * 0.81)];
  pipe(batch, trunk, r * 0.22, green, 16);
  collar(batch, mix(...trunk, 0.35), mix(...trunk, 0.43), r * 0.255, band);

  const serviceY = Math.min(ga + ha * 0.53, gb + hb * 0.70);
  const serviceQ = q + side * (ra + 0.56);
  const sta = p(r * 1.97, serviceQ, serviceY), end = p(r * 5.22, serviceQ, serviceY);
  walkway(batch, sta, end, 1.42, grate);
  for (const s of [r * 2.85, r * 4.76]) {
    beam(batch, p(s, serviceQ, serviceY - 0.22), p(s, q, serviceY - 1.89), 0.19, 0.24, steel);
  }
  const access = groundAt(at, p(r * 0.58, serviceQ, 0));
  stairFlight(batch, lift(access, 0.11), sta, 1.18);
  duct(batch, [p(r * 2.85, q, ga + ha * 0.22), p(r * 2.85, serviceQ + side * 1.4, ga + 1.2),
    p(r * 5.27, serviceQ + side * 1.4, gb + 1.2), p(r * 4.76, q, gb + hb * 0.21)], 0.19, cold, 10);

  if (!main || main.points.length < 2) return;
  const cleanHeight = main.height ?? 9;
  const diameters = main.pipes || [1.8, 0.8];
  const start = p(r * 4.76, q, gb + hb * 0.83);
  const centers = [start, ...main.points.slice(1).map(([x, z]) => [x, at(x, z) + cleanHeight + 0.2, z])];
  const mounted = centers.map((c, i) => i === 0 ? c : lift(c, -0.21));
  ductSupports(batch, mounted, 0, Math.max(3.5, diameters.length * 1.32), at, main.bay ?? 11);
  diameters.forEach((d, j) => {
    const offset = (j - (diameters.length - 1) / 2) * 1.29;
    const path = centers.map((c, i) => {
      const [dx, dz] = direction(centers[Math.max(0, i - 1)], centers[Math.min(centers.length - 1, i + 1)]);
      return [c[0] - dz * offset, c[1] + d / 2, c[2] + dx * offset];
    });
    duct(batch, path, d / 2, j ? cold : band, j ? 12 : 16);
    for (let i = 1; i < path.length; i++) {
      if (span(path[i - 1], path[i]) > 12) compensator(batch, path[i - 1], path[i], 0.43, d / 2);
    }
  });
}

const networkPaint = { gas: scaledSteel, air: gasGrey, steam: yellow };

function expansionLoop(points, { segment, rise }) {
  const a = points[segment], b = points[segment + 1], length = span(a, b);
  const mid = length * 0.5, half = 4.6;
  if (mid < half + 2) return points;
  const u = mix(a, b, (mid - half) / length), v = mix(a, b, (mid + half) / length);
  return [...points.slice(0, segment + 1), u, lift(u, rise), lift(v, rise), v, ...points.slice(segment + 1)];
}

function networkRack(batch, a, b, r, width, lowerDrop, at, portalOffsets) {
  const length = span(a, b), axis = direction(a, b);
  if (length < 9) return;
  const bayCount = Math.ceil(length / 17);
  const deck = -(r + 0.67);
  truss(batch, lift(a, deck), lift(b, deck), width - 0.44, 1.10, steel, 7.2, 0.19);
  // A single span straddles the two tracks outside the No. 1 casting bays.
  for (const t of portalOffsets ?? Array.from({length: bayCount}, (_, k) => (k + 0.5) / bayCount)) {
    const p = mix(a, b, t);
    portal(batch, lift(p, deck - 0.59), axis, width, at, 0.39);
    const cross = frame(p[0], p[2], ...axis);
    const lower = p[1] - lowerDrop;
    beam(batch, cross(0, -width / 2, lower), cross(0, width / 2, lower), 0.31, 0.28, steel);
    beam(batch, cross(0, -width / 2, lower), cross(0, width / 2, p[1] + deck - 0.64), 0.17, 0.17, brace);
    beam(batch, lift(p, -r - 0.18), lift(p, -r + 0.12), r * 1.45, 0.60, band);
  }
}


// West of the steel gas main. The compound concrete piers are visible
// in A. Belenkiy's frame 27. Pipe contents and fittings are schematic.
function rollingPipeRacks(batch, at) {
  const grey = new Color('#afa798'), paint = new Color('#9f9784');
  for (const { points, deck, piers } of form.network.rollingRacks) {
    const line = points.map(([x,z]) => pipePoint([x,z,deck],at));
    const paths = [[],[],[]];
    const axes = line.slice(1).map((p,i) => direction(line[i],p));
    for (let i=0; i<line.length; i++) {
      const a = axes[i-1] ?? axes[0], b = axes[i] ?? a, p = line[i];
      const div = 1 + a[0]*b[0] + a[1]*b[1];
      const cross = frame(p[0],p[2],(a[0]+b[0])/div,(a[1]+b[1])/div);
      for (const [j,off] of [-0.64,0.12,0.7].entries()) {
        paths[j].push(cross(0,off,p[1]+0.18+[0.34,0.25,0.17][j]));
      }
      if (!i) continue;
      const start=line[i-1], end=line[i];
      truss(batch, lift(start,-0.30),lift(end,-0.30),2.08,0.76,steel,4.6,0.13);
      for (const distance of piers[i-1]) {
        const c=mix(start,end,distance/span(start,end)), q=frame(c[0],c[2],...a);
        const h=c[1]-0.79, ground=at(c[0],c[2]);
        for (const s of [-0.63,0.63]) {
          for (const side of [-0.81,0.81]) {
            const top=q(s,side,h), base=groundAt(at,top);
            beam(batch,base,top,0.4,0.4,grey);
            beam(batch,base,lift(base,0.45),0.66,0.66,concrete);
          }
          for (const y of [ground+1.5,h-2.3,h-0.12])
            beam(batch,q(s,-0.96,y),q(s,0.96,y),0.36,0.38,grey);
        }
        for (const side of [-0.81,0.81]) for(const y of [ground+1.5,h-0.12])
          beam(batch,q(-0.63,side,y),q(0.63,side,y),0.36,0.38,grey);
      }
    }
    paths.forEach((path,j) => duct(batch,path,[0.34,0.25,0.17][j],[paint,rail,usedSteel][j],10,band));
  }
}

function gasAndBlastNetwork(batch, ports, at) {
  rollingPipeRacks(batch, at);
  const { nodes, lines } = form.network;
  if (!ports.size) return;
  const hasGas = ports.has('bf1.gas') || ports.has('bf2.gas');
  const hasBlast = ports.has('bf1.cold') || ports.has('bf2.cold');
  for (const line of lines) {
    if ((line.type === 'gas' && !hasGas) || (line.type === 'air' && !hasBlast)) continue;
    if (line.needs && !ports.has(line.needs)) continue;
    const points = line.points.map(point => {
      if (Array.isArray(point)) return pipePoint(point, at);
      return ports.get(point) ?? (nodes[point] && pipePoint(nodes[point], at));
    });
    if (points.some(point => point == null)) continue;
    const r = line.diameter / 2;
    const route = line.loop ? expansionLoop(points, line.loop) : points;
    const fill = line.color ? new Color(line.color) : networkPaint[line.type];
    duct(batch, route, r, fill, r >= 0.58 ? 16 : 10, line.color ? band : rust);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], length = span(a, b);
      if (line.rack === 'truss') networkRack(batch, a, b, r, line.width ?? 4.2, line.lowerDrop ?? r + 3.7, at, line.portals?.[i - 1]);
      else if (line.rack !== 'shared' || i > (line.sharedSegments ?? Infinity)) {
        // Span the lower mains on the approach to the second stove bank.
        const pier = line.piers?.[i - 1];
        ductSupports(batch, [a, b], r, pier?.width ?? line.width ?? (r * 2 + 1.4), at, 12.3, pier?.endBias);
      }
      if (line.loop?.segment === i - 1) continue;
      flangeRun(batch, a, b, r, r >= 0.58 ? 12 : 16);
      if (length >= 21 && r >= 0.53) compensator(batch, a, b, 0.31, r);
    }
  }
}

function conveyor(batch, roofs, a, b, width, at, open = false) {
  const [ux, uz] = direction(a, b), length = span(a, b);
  if (length < 1) return;
  const offset = (t, q, h) => {
    const p = mix(a, b, t);
    return [p[0] - uz * q, p[1] + h, p[2] + ux * q];
  };
  if (open) {
    beam(batch, lift(a, 0.19), lift(b, 0.19), width * 0.59, 0.31, iron);
    for (const q of [-width / 2, width / 2]) railing(batch, [offset(0, q, 0), offset(1, q, 0)], rail);
  } else {
    const roofY = 2.45;
    for (const q of [-width / 2, width / 2]) {
      batch.quad(offset(0, q, 0), offset(1, q, 0), offset(1, q, roofY), offset(0, q, roofY), conveyorSheet);
      roofs.quad(offset(0, q, roofY), offset(1, q, roofY), offset(1, 0, roofY + 0.45), offset(0, 0, roofY + 0.45), roof);
      beam(batch, offset(0, q, 0.08), offset(1, q, 0.08), 0.16, 0.18, steel);
      beam(batch, offset(0, q * 1.02, roofY - 0.41), offset(1, q * 1.02, roofY - 0.41), 0.085, 0.34, band);
      for (let m = 1.15; m < length; m += 2.25) {
        beam(batch, offset(m / length, q, 0), offset(m / length, q, roofY), 0.11, 0.12, band);
      }
    }
  }
  truss(batch, lift(a, -0.53), lift(b, -0.53), width, 0.96, steel, 3.4, 0.17);
  const n = Math.floor(length / 14.5);
  for (let i = 1; i <= n; i++) portal(batch, offset(i / (n + 1), 0, -1.03), [ux, uz], width + 0.2, at, 0.40);
}

// A.M. Yakushev, fig. 85. The upper transfer car fills storage bins.
// The lower two-pocket car meters ore into a chute at the skip pit.
// Local dimensions are reconstructed, not a survey of the original tracks.
function weighingBay(batch, detail, p, mid, g, top, outsideBin, at, pitFrame, offset) {
  const P = (u,q,h) => p(mid - q, u, top+h);
  const glass = new Color('#28373c'), paint = new Color('#b28a45');
  // Either pocket must be able to line up with either end bin.
  const reach = outsideBin+1.02+3.93+0.78;
  const start = offset-4.4-5.73;
  for (const q of [-0.76,0.76]) {
    beam(batch,P(start,q,-0.38),P(reach,q,-0.38),0.32,0.53,steel);
    beam(batch,P(start,q,-0.055),P(reach,q,-0.055),0.13,0.11,band);
  }
  // No sleepers below the bottom doors.
  for (const u of [start+0.4,offset-2.2,offset+2.2,offset+6.6,3.75,reach-0.23]) {
    beam(batch,P(u,-2.85,-0.82),P(u,u<0?1.2:2.85,-0.82),0.32,0.38,steel);
    if (u < -6 || u > 3) for (const q of [-2,2])
      beam(batch,groundAt(at,P(u,q,0)),P(u,q,-0.82),0.29,0.29,steel);
  }
  for (const q of [-1,1]) {
    beam(batch,P(-4.59,q,0.78),P(4.64,q,0.78),0.27,0.36,redOxide);
    for (const u of [-3.93,-2.57,2.57,3.93])
      collar(batch,P(u,q*0.62,0.38),P(u,q*0.91,0.38),0.38,steel,12);
    const end=3.26*q;
    slab(batch,P,end-1.21,end+1.21,-1.27,1.27,1.14,band,0.21);
    const u = q*1.02;
    const rim=(r,d,h)=>[P(u-r,-d,h),P(u+r,-d,h),P(u+r,d,h),P(u-r,d,h)];
    const low=rim(0.62,0.48,0.23), high=rim(0.98,1.34,2.88);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      batch.quad(low[j],low[k],high[k],high[j],flue);
      beam(batch,high[j],high[k],0.1,0.12,lining);
      beam(detail,low[j],high[j],0.12,0.14,rust);
    }
    slab(batch,P,u-0.62,u+0.62,-0.48,0.48,0.28,iron,0.09);
    // Receiving slot between the rails, then a divided chute to the skips.
    const a=P(u,0,-0.12), b=P(u,0,-0.65);
    const c=pitFrame(-0.34,q*1.224,g+3.95);
    beam(batch,a,b,1.35,0.98,band);
    beam(batch,b,c,1.18,0.65,flue);
    for(const sign of [-1,1]) beam(detail,P(u+sign*0.58,0,-0.38),
      pitFrame(-0.34,q*1.224+sign*0.58,g+4.03),0.085,0.52,steel);
  }
  slab(batch,P,-4.32,-2.14,-1.22,1.22,3.44,paint,2.3);
  slab(batch,P,-4.45,-2.01,-1.32,1.32,3.56,steel,0.12);
  for (const q of [-1.23,1.23])
    beam(batch,P(-4.1,q,2.67),P(-2.39,q,2.67),0.04,0.96,glass);
  for(const q of [-0.74,0,0.74])
    beam(batch,P(-4.34,q-0.29,2.65),P(-4.34,q+0.29,2.65),0.04,0.94,glass);
  slab(batch,P,2.23,4.22,-1.17,1.17,2.01,paint,0.87);
  for(const sign of [-1,1]) {
    const q=sign*1.25;
    beam(detail,P(-3.2,q,2.17),P(-3.2,q,3.16),0.045,0.058,band);
    beam(detail,P(-4.2,q,1.38),P(-2.27,q,1.38),0.06,0.06,yellow);
    collar(batch,P(-4.32,sign*0.83,1.53),P(-4.46,sign*0.83,1.53),0.13,lining,10);
  }
  railing(detail,[P(4.52,-1.13,1.14),P(4.52,1.13,1.14)],band);
}

function charging(batch, roofs, detail, f, feed, at) {
  const [x, z] = f.skip, [ux, uz] = furnaceAxis(f);
  const pitFrame = frame(x, z, ux, uz), g = at(x, z), r = f.hearth / 2;
  const large = r >= 4.5, half = Math.max(1.85, r * 0.43);
  const pit = (s, q, h) => lift(groundAt(at, pitFrame(s, q, 0)), h);
  batch.quad(pit(-4.2, -half, 0.044), pit(2.4, -half, 0.044), pit(2.4, half, 0.044), pit(-4.2, half, 0.044), dark);
  for (const q of [-half, half]) {
    beam(batch, pit(-4.35, q, 0.25), pit(2.4, q, 0.55), 0.37, 0.99, concrete);
    railing(batch, [pit(-4.2, q, 0.78), pit(2.4, q, 1.05)], rail);
    beam(batch, pit(2.37, q * 0.43, 0.14), pit(-3.65, q * 0.43, 0.83), 0.16, 0.20, steel);
  }
  beam(batch, pit(2.36, -half, 0.49), pit(2.36, half, 0.49), 0.51, 1.02, concrete);

  // The weigh car runs parallel to the yard rails. The inclined bridge is
  // skew to that line. Register both systems at the pit, not at the furnace.
  const bays = large ? 3 : 2, cell = large ? 4.4 : 3.75;
  const offset = feed?.binOffset ?? 0;
  const az = (feed?.yardAngle ?? 0)*Math.PI/180;
  const line = feed?.weighing ? frame(x,z,Math.sin(az),-Math.cos(az)) : pitFrame;
  const p = (s,q,y) => line(s,q+offset,y);
  const side = bays * cell / 2 + 0.64;
  const near = feed?.weighing ? -2.3 : 3.4, far = feed?.weighing ? 2.3 : near+(large?6.7:5.3);
  const mid = (near + far) / 2, trackY = g+6.12;
  const hi = feed?.weighing ? trackY+7.13 : g+(large ? 12.8 : 11.05), deck = hi - 0.5;
  for (let i = 0; i <= bays; i++) {
    const q = -bays * cell / 2 + i * cell;
    for (const s of [near - 0.35, far + 0.25]) {
      const a = groundAt(at, p(s, q, 0)), b = p(s, q, deck);
      beam(batch, a, lift(a, 0.62), 0.93, 0.93, concrete);
      beam(batch, lift(a, 0.48), b, 0.39, 0.42, steel);
      if (feed?.weighing) {
        beam(batch, lift(b,-0.25),p(mid,q,hi-2.37),0.21,0.24,brace);
        continue;
      }
      const other = s < mid ? far + 0.25 : near - 0.35;
      beam(batch, lift(a, 1.74), p(other, q, g + 4.75), 0.205, 0.24, brace);
    }
    beam(batch, p(near - 0.41, q, deck), p(far + 0.31, q, deck), 0.32, 0.43, steel);
    if (i === bays) continue;
    const c = q + cell / 2;
    const top = [[near, q + 0.09], [far, q + 0.09], [far, q + cell - 0.09], [near, q + cell - 0.09]];
    const low = [[mid - 0.54, c - 0.53], [mid + 0.54, c - 0.53], [mid + 0.54, c + 0.53], [mid - 0.54, c + 0.53]];
    const mouth = feed?.weighing ? trackY+4.05 : g+4.88, shoulder = hi-(feed?.weighing?1.39:3.05);
    const corner = ([s, v], y) => p(s, v, y);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      batch.quad(corner(low[j], mouth), corner(low[k], mouth), corner(top[k], shoulder), corner(top[j], shoulder), flue);
      batch.quad(corner(top[j], shoulder), corner(top[k], shoulder), corner(top[k], hi), corner(top[j], hi), band);
      beam(batch, corner(top[j], hi), corner(top[k], hi), 0.21, 0.23, steel);
      beam(batch, corner(top[j], shoulder), corner(top[j], hi), 0.16, 0.17, iron);
    }
    if (feed?.weighing) {
      slab(batch,p,mid-0.64,mid+0.64,c-0.62,c+0.62,mouth,steel,0.21);
      continue;
    }
    beam(batch, p(mid, c, mouth), p(near - 0.30, c * 0.37, g + 3.2), 0.91, 0.92, flue);
    beam(batch, p(near - 0.31, c * 0.37, g + 3.2), p(2.25, c * 0.21, g + 1.53), 0.77, 0.68, band);
  }
  if (feed?.weighing) weighingBay(batch, detail, line, mid, g, trackY, 0, at, pitFrame, offset);
  // Walkable edges and divider beams leave each of the three hoppers open.
  for (const [a, b] of [[near - 0.85, near], [far, far + 0.58]]) {
    slab(batch, p, a, b, -side, side, hi + 0.18, grate);
  }
  for (const sign of [-1, 1]) {
    const edge = sign * side;
    slab(batch, p, near, far, Math.min(edge, edge - sign * 0.64), Math.max(edge, edge - sign * 0.64), hi + 0.18, grate);
    railing(batch, [p(near - 0.85, edge, hi + 0.18), p(far + (sign < 0 ? 0.58 : -0.75), edge, hi + 0.18)], rail);
  }
  for (let i = 0; i <= bays; i++) {
    const q = (i - bays / 2) * cell;
    beam(batch, p(near, q, hi + 0.07), p(far, q, hi + 0.07), 0.22, 0.22, steel);
  }
  for (const s of [near - 0.85, far + 0.58]) {
    beam(batch, p(s, -side, deck), p(s, side, deck), 0.31, 0.39, steel);
    railing(batch, [p(s,-side,hi+.18),p(s,feed?.weighing&&s<near?side-1.26:side,hi+.18)],rail);
  }
  if (feed?.weighing) {
    const y = trackY + 0.41;
    const a=near-2.85, b=near-1.56;
    const foot=groundAt(at,p(a,-side+7.6,0));
    const h=hi+.18;
    stairFlight(batch,foot,p(a,-side+1.28,y),1.04);
    slab(batch,p,a-.59,b+.55,-side,-side+1.28,y,grate);
    railing(batch,[p(a-.59,-side+1.28,y),p(a-.59,-side,y),p(b+.55,-side,y),p(b+.55,-side+1.28,y)],rail);
    stairFlight(batch,p(b,-side+1.28,y),p(b,side-1.22,h),1.04);
    slab(batch,p,b-.57,near-.85,side-1.22,side,h,grate);
    railing(batch,[p(b-.57,side-1.22,h),p(b-.57,side,h),p(near-.85,side,h)],rail);
    for(const s of [a-.5,b+.46]){
      beam(batch,groundAt(at,p(s,-side+.15,0)),p(s,-side+.15,y-.12),.22,.22,steel);
      beam(batch,p(s,-side+.15,y-1.16),p(s,-side+1.27,y-.2),.16,.18,steel);
    }
    beam(batch,p(near-.35,side-.64,h-1.48),p(b-.45,side-.64,h-.21),.17,.21,brace);
  } else {
    const landing = p(far + 1.27, -side + 0.3, feed?.weighing ? trackY+0.41 : g+5.3);
    const foot = groundAt(at, p(far + 7.7, -side + 0.3, 0));
    stairFlight(batch, lift(foot, 0.10), landing, 1.08);
    slab(batch, p, far + 0.24, far + 1.62, -side - 0.43, -side + 2.45, landing[1], grate);
    stairFlight(batch, p(far + 1.52, -side + 1.97, landing[1]), p(far + 1.52, side - 0.22, hi + 0.18), 1.11);
    walkway(batch, p(far + 1.52, side - 0.22, hi + 0.18), p(far + 0.51, side - 0.22, hi + 0.18), 1.2, grate);
  
  }

  if (feed?.openBins) {
    // A travelling grab discharges into the open pockets from above.
    for (let i = 0; i < bays; i++) {
      const q = (i + 0.5 - bays / 2) * cell;
      const r = cell / 2 - 0.12, level = hi - [1.2, 1.8, 0.98][i];
      const tip = p(mid + (i - 1) * 0.45, q, level + 0.66);
      const rim = [p(near, q-r, level), p(far, q-r, level), p(far, q+r, level), p(near, q+r, level)];
      const paint = i === 1 ? soot : new Color('#6f4334');
      for (let j = 0; j < 4; j++) batch.quad(rim[j], rim[(j+1)%4], tip, tip, paint);
    }
    return;
  }
  const to = p(mid, 0, hi + 0.24);
  const from = feed?.from, last = feed?.to;
  let start;
  if (from && last) {
    const a = [from[0], at(from[0], from[1]) + from[2] + 1.4, from[1]];
    const b = [last[0], at(last[0], last[1]) + last[2] + 1.4, last[1]];
    const length = span(a, b), [dx, dz] = direction(a, b);
    const t = ((to[0] - a[0]) * dx + (to[2] - a[2]) * dz) / Math.max(1, length);
    start = mix(a, b, clamp(t, 0, 1));
  } else {
    const point = p(mid + (large ? 28 : 22), -side * 1.24, 0);
    start = lift(groundAt(at, point), 3.65);
  }
  const [dx, dz] = direction(start, to);
  const end = [to[0] - dx * 3.45, to[1] + 0.30, to[2] - dz * 3.45];
  conveyor(batch, roofs, start, end, large ? 3.35 : 2.92, at, feed?.open);
  conveyor(batch, roofs, end, to, large ? 3.35 : 2.92, at, feed?.open);
  beam(batch, lift(to, -0.16), lift(to, -2.75), 1.43, 1.33, dark);
}

function serviceRack(batch, a, b, at) {
  const [ux, uz] = direction(a, b), p = frame(a[0], a[2], ux, uz), length = span(a, b);
  if (length < 7) return;
  const y = s => a[1] + (b[1] - a[1]) * s / length;
  const bends = [0, length * 0.18, length * 0.77, length];
  const route = (q, h) => bends.map((s, i) => p(s, q, y(s) + h + (i === 1 || i === 2 ? 0.82 : 0)));
  for (const [q, h, r, fill] of [[-0.78, 0.39, 0.25, cold], [0, 0.27, 0.17, band], [0.6, 0.20, 0.13, usedSteel]]) {
    duct(batch, route(q, h), r, fill, 10);
  }
  const tray = route(1.38, -0.19);
  for (let i = 1; i < tray.length; i++) {
    const lo = tray[i - 1], hi = tray[i];
    const offset = (t, q, h = 0) => {
      const v = mix(lo, hi, t);
      return [v[0] - uz * q, v[1] + h, v[2] + ux * q];
    };
    for (const q of [-0.31, 0.31]) beam(batch, offset(0, q), offset(1, q), 0.085, 0.13, steel);
    const n = Math.ceil(span(lo, hi) / 0.72);
    for (let k = 0; k < n; k++) beam(batch, offset(k / n, -0.31), offset(k / n, 0.31), 0.09, 0.08, band);
    for (const q of [-0.16, 0.02, 0.16]) pipe(batch, [offset(0, q, 0.05), offset(1, q, 0.05)], 0.041, dark, 6);
  }
  ductSupports(batch, route(0.2, -0.34), 0, 3.38, at, 10.5);
}

function nearbyStoves(stoves, furnaces) {
  const groups = new Map(furnaces.map(f => [f, []]));
  for (const s of stoves) {
    let f = furnaces.find(f => s.group != null && s.group === (f.aux?.stoveGroup ?? f.id));
    f ??= furnaces.find(f => f.id && s.id?.startsWith(`${f.id}_stove`));
    if (!f) {
      let distance = Infinity;
      for (const candidate of furnaces) {
        const d = Math.hypot(candidate.x - s.x, candidate.z - s.z);
        if (d < distance) { distance = d; f = candidate; }
      }
    }
    groups.get(f)?.push(s);
  }
  return groups;
}

function fittings(items, overrides, furnaces) {
  const rows = (items ?? []).filter(row => !overrides[row.id]?.omit).map(row => {
    const override = overrides[row.id];
    if (!override) return row;
    const { add, ...tuning } = override;
    return { ...row, ...tuning };
  });
  for (const [id, { add, omit, ...row }] of Object.entries(overrides)) {
    if (!add || omit || !furnaces.some(f => id.startsWith(`${f.id}_`))) continue;
    if (!rows.some(a => a.id === id)) rows.push({ id, ...row });
  }
  return rows;
}

export function blastFurnaceLayout(plant) {
  if (!plant) return plant;
  const furnaces = (plant.furnaces ?? []).map(f => {
    const tuning = form.furnaces[f.id];
    return tuning ? { ...f, ...tuning, aux: { ...tuning.aux, ...f.aux } } : f;
  });
  const rackTuning = furnaces.some(f => f.id === 'bf2') ? form.racks : {};
  return {
    ...plant,
    furnaces,
    stoves: fittings(plant.stoves, form.stoves, furnaces),
    racks: fittings(plant.racks, rackTuning ?? {}, furnaces),
    halls: fittings(plant.halls, form.halls, furnaces),
    chimneys: fittings(plant.chimneys, form.chimneys, furnaces),
    dustCatchers: fittings(plant.dustCatchers, form.dustCatchers, furnaces),
  };
}

// Estimate the sky blocked by steelwork once, while the static geometry
// is built. At the scale of a single deck this brings out the different
// planes of the open trusses without extra meshes, lights or animation.
export function stageShade(batch, first, x, z, datum, detail) {
  const n=50, step=n*n, nY=52, cell=1.46;
  const volume=new Float32Array(step*nY);
  const positions=batch.position;
  if(!positions || !batch.colors)return;
  for(let i=first;i<positions.length;i+=9){
    const a=positions[i],b=positions[i+1],c=positions[i+2];
    const u=positions[i+3]-a, v=positions[i+4]-b,w=positions[i+5]-c;
    const p=positions[i+6]-a, q=positions[i+7]-b,r=positions[i+8]-c;
    const l=Math.floor((a-x+(u+p)/3)/cell)+25;
    const h=Math.floor((b-datum+(v+q)/3)/cell);
    const k=Math.floor((c-z+(w+r)/3)/cell)+25;
    if(l<1||l>=n-1||k<1||k>=n-1||h<0||h>=nY-1)continue;
    // Horizontal projection dominates, upright sheets occlude the low sky.
    const area=Math.abs(u*r-w*p)+.31*(Math.abs(v*r-w*q)+Math.abs(u*q-p*v));
    volume[l+k*n+h*step]+=Math.min(.55,area*.101);
  }
  for(let y=nY-2;y>=0;y--){
    for(let k=1;k<n-1;k++)for(let j=1;j<n-1;j++){
      const i=y*step+k*n+j,t=i+step;
      const sky=.39*volume[t]+.116*(volume[t+1]+volume[t-1]+volume[t+n]+volume[t-n]);
      volume[i]=1-(1-sky)/(1+volume[i]);
    }
  }
  function tone(mesh,begin){
    const a=mesh.position,b=mesh.colors;
    for(let j=begin;j<a.length;j+=3){
      const u=(a[j]-x)/cell+24.5, v=(a[j+2]-z)/cell+24.5;
      const k=Math.floor(u),l=Math.floor(v),h=Math.floor((a[j+1]-datum)/cell);
      if(k<1||l<1||k>=n-2||l>=n-2||h<0||h>=nY-3)continue;
      const i=(h+1)*step+k+l*n, t=u-k, r=v-l;
      const shade=(1-r)*((1-t)*volume[i]+t*volume[i+1])+r*((1-t)*volume[i+n]+t*volume[i+n+1]);
      const f=1-.68*shade;
      b[j]*=f; b[j+1]*=f; b[j+2]*=1-.59*shade;
    }
  }
  tone(batch,first);
  if(detail && detail!==batch && detail.position)tone(detail,0);
}

export function blastFurnaces(batch, roofs, plant, at, detailAt = () => batch, oreTrestle) {
  const { furnaces, stoves, racks, halls, chimneys: stacks, dustCatchers } = blastFurnaceLayout(plant);
  const groups = nearbyStoves(stoves, furnaces);
  const coke = plant.galleries?.find(g => g.id === 'coke_ore_trestle');
  const main = racks.find(r => r.id === 'bf_gas_main');
  const replaced = new Set(), branches = [], assigned = new Set(), ports = new Map();
  for (const f of furnaces) {
    const g = at(f.x, f.z), stoves = groups.get(f);
    const first = batch.position?.length ?? 0;
    const detail = detailAt(f.x, f.z);
    const dust = dustCatchers.find(d => d.id === `${f.id}_dust` ||
      (f.downcomer && Math.hypot(d.x - f.downcomer[0], d.z - f.downcomer[1]) < d.diameter / 2));
    const access = towerPlacement(f, stoves, at);
    furnace(batch, roofs, detail, f, g, at);
    const bustle = bustlePipe(batch, detail, f, g, access.tower);
    furnaceGas(batch, f, g, dust, at);
    accessTower(batch, roofs, f, g, bustle, access);
    if (stoves.length) {
      for (const s of stoves) {
        stove(batch, detail, s, at(s.x, s.z));
        assigned.add(s);
      }
      const mainRow = stoves.filter(s => !s.bank);
      const layout = stoveLayout(mainRow.length ? mainRow : stoves, f, at);
      const guidance = racks.find(r => r.id === `${f.id}_hot_blast` || (f.id === 'bf2' && r.id === 'hot_blast'));
      const stack = !f.pipework?.flueExit && stacks.find(s => s.id === (f.stack ?? `${f.id}_stack`));
      stoveRow(batch, detail, layout, at);
      const outlets = stoveDucts(batch, detail, layout, f, bustle, guidance, stack, at);
      if (mainRow.length) {
        for (const name of new Set(stoves.filter(s => s.bank).map(s => s.bank))) {
          const bank = stoveLayout(stoves.filter(s => s.bank === name), f, at);
          stoveRow(batch, detail, bank, at);
          stoveDucts(batch, detail, bank, f, bustle, undefined, undefined, at, outlets);
        }
      }
      if (stack) {
        stoveStack(batch, detail, stack, at);
        replaced.add(stack);
      }
      if (guidance) replaced.add(guidance);
      if (f.pipework && form.network) {
        ports.set(`${f.id}.cold`, outlets.cold);
        ports.set(`${f.id}.fuel`, outlets.fuel);
      } else {
        branches.push(layout.ends.map(s => {
          const a = layout.p(s, layout.coldQ + 0.45, 0);
          return lift(groundAt(at, a), 6.45);
        }));
      }
    }
    const house = halls.find(h => h.id === `${f.id}_casthouse`);
    if (house) {
      castingHouse(batch, roofs, detail, f, house, at);
      replaced.add(house);
    }
    if (dust && !assigned.has(dust)) {
      dustCatcher(batch, detail, dust, at);
      if (f.openSkip && f.id === 'bf2') collectorSpan(batch, detail, f, at);
      assigned.add(dust);
      const linked = main && !replaced.has(main) && main.points.length > 1 &&
        Math.hypot(main.points[0][0] - dust.x, main.points[0][1] - dust.z) <= dust.diameter * 1.5;
      if (f.pipework?.cleaning && form.network) ports.set(`${f.id}.gas`, connectedCleaning(batch, detail, f, dust, at));
      else if (linked || f.hearth >= 9 || f.dirtyGas) gasCleaning(batch, detail, f, dust, linked ? main : undefined, at);
      if (linked) replaced.add(main);
    }
    if (f.crane) {
      craneSpan(batch, roofs, detail, f, g, at);
      if (f.incline) skipBridge(batch, roofs, detail, f, g, at);
    } else if (f.skip && f.loading === 'bucket') bucketLift(batch, detail, f, g, at);
    else if (f.skip) {
      skipBridge(batch, roofs, detail, f, g, at);
      charging(batch, roofs, detail, f, f.feed ?? coke, at);
    }
    if (f.id === "bf2") stageShade(batch,first,f.x,f.z,g,detail);
  }
  for (const s of stoves) if (!assigned.has(s)) stove(batch, batch, s, at(s.x, s.z));
  for (const d of dustCatchers) if (!assigned.has(d)) dustCatcher(batch, batch, d, at);
  for (let i = 1; i < branches.length; i++) {
    const pairs = branches[i - 1].flatMap(a => branches[i].map(b => [a, b]));
    pairs.sort((a, b) => span(...a) - span(...b));
    serviceRack(batch, ...pairs[0], at);
  }
  if (form.network) gasAndBlastNetwork(batch, ports, at);
  if (main && ports.has('bf2.gas')) replaced.add(main);
  if (form.yardDetails?.railVessel && furnaces.some(f => f.id === 'bf2')) {
    furnaceYard(batch, roofs, detailAt, at, form.yardDetails.railVessel);
  }
  if (form.castingMachine && furnaces.some(f => f.id === 'bf2')) castingMachine(batch, roofs, form.castingMachine, at);
  if (furnaces.some(f => f.id === 'bf1') && form.yardDetails) {
    const { cyclones, floodlights, trestles, transferCar: car } = form.yardDetails;
    for (const spec of cyclones ?? []) {
      cyclone(batch, detailAt(...spec.position), spec, stoves.find(s => s.id === spec.stove), at);
    }
    for (const spec of floodlights ?? []) floodlight(batch, detailAt(...spec.position), spec, at);
    if (trestles) yardTrestles(batch, trestles, at);
    if (car && oreTrestle?.id === car.trestle) transferCar(batch, detailAt(...car.position), oreTrestle, car, at);
    // The detached domes are visible west of the charging bridge in both
    // panoramas. Their historical connections are not resolved.
    const domes = form.yardDetails.domes;
    if (domes?.length) {
      const detail = detailAt(domes[0].x, domes[0].z);
      for (const d of domes) stove(batch, detail, d, at(d.x, d.z));
      stoveRow(batch, detail, stoveLayout(domes, {stoveAxis: 60}, at), at);
    }
    const grey = halls.find(h => h.id === 'Z1-03');
    if (grey) {
      greyHouse(batch, roofs, grey, at);
      replaced.add(grey);
    }
    yardBuildings(batch, roofs, detailAt, halls, at);
    const brickStack = stacks.find(c => c.inscription);
    if (brickStack) {
      datedChimney(batch, detailAt(brickStack.x, brickStack.z), brickStack, at);
      replaced.add(brickStack);
    }
  }
  return { ...plant, halls: halls.filter(h => !replaced.has(h)), racks: racks.filter(r => !replaced.has(r)),
    chimneys: stacks.filter(c => !replaced.has(c)) };
}
