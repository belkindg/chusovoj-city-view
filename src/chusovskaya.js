import { passengerIds } from './station_plan.js';
import * as THREE from 'three';
import { beam, disc, shell } from './plant.js';
import { hallDetails, wallText } from './plant_halls.js';
import { railStop } from './plant_site.js';
import { laidTrack, track, train, trainLength } from './plant_shops.js';
import layout from './chusovskaya.json';

const paint = hex => new THREE.Color(hex);
const C = {
  cement: paint('#b7b5a8'), band: paint('#e2d8bd'), base: paint('#73665c'),
  brick: paint('#9d6552'), shade: paint('#654e41'), plaster: paint('#c9b991'),
  steel: paint('#787c74'), blue: paint('#4f82ab'), deepBlue: paint('#3e6484'),
  roof: paint('#666d67'), zinc: paint('#a9b1ac'), white: paint('#e5e3cf'),
  signal: paint('#333c3b'), lens: paint('#7b382f'), amber: paint('#b19547'),
  glass: paint('#52666a'), dark: paint('#443f39'), bed: paint('#84745e'),
  wood: paint('#786353'), red: paint('#9f5140'), green: paint('#4a7372'),
};
const style = {
  roundhouse: [C.brick, C.band, C.red, 4.15, 1],
  wagonHall: [C.plaster, C.band, C.blue, 5.8, 2],
  locoHall: [C.cement, C.band, C.deepBlue, 5.7, 2],
  wagonOffice: [C.plaster, C.white, C.blue, 4.1, 2],
  locoOffice: [C.brick, C.band, C.steel, 4.1, 2],
  office: [C.brick, C.band, C.deepBlue, 3.45, 3],
  workshop: [C.brick, C.cement, C.steel, 4.5, 1],
  equipment: [C.plaster, C.band, C.steel, 4.35, 1],
  boiler: [C.brick, C.cement, C.deepBlue, 4.3, 2],
  shed: [C.cement, C.band, C.steel, 3.6, 1],
};
const plan = ([x, , z]) => [x, z];
const up = ([x, y, z], h) => [x, y + h, z];
const lerp = THREE.MathUtils.lerp;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const clamp = THREE.MathUtils.clamp;

function box(batch, p, width, depth, h, color) {
  beam(batch, [p[0], p[1] + h / 2, p[2] - depth / 2], [p[0], p[1] + h / 2, p[2] + depth / 2], width, h, color);
}

function pairs(flat) {
  return Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);
}

function polygon(batch, loops, surface, fill) {
  const vectors = loops.map(p => p.map(([x, z]) => new THREE.Vector2(x, z)));
  const faces = THREE.ShapeUtils.triangulateShape(vectors[0], vectors.slice(1));
  const p = loops.flat().map(([x, z]) => [x, surface(x, z), z]);
  for (const [a, b, c] of faces) batch.face(p[a], p[b], p[c], fill);
}

const edges = ring => ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const longest = ring => edges(ring).sort((a, b) => distance(...b) - distance(...a))[0];
const inArea = (loop, [x, z]) => {
  let result = false;
  for (const [[a, b], [c, d]] of edges(loop)) {
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) result = !result;
  }
  return result;
};

function face(frame, batch, from, to, bottom, top, offset, color) {
  if (to - from > 0.008 && top > bottom) {
    batch.quad(frame(from, bottom, offset), frame(to, bottom, offset),
      frame(to, top, offset), frame(from, top, offset), color);
  }
}

function windows(batch, P, from, to, y, h, trim, columns) {
  face(P, batch, from, to, y, y + h, 0.025, trim);
  face(P, batch, from + 0.061, to - 0.061, y + 0.058, y + h - 0.058, 0.037, C.glass);
  face(P, batch, from - 0.085, to + 0.085, y - 0.085, y, 0.092, trim);
  for (let k = 1; k < columns; k++) {
    const t = lerp(from, to, k / columns);
    face(P, batch, t - 0.027, t + 0.027, y, y + h, 0.043, trim);
  }
  face(P, batch, from + 0.05, to - 0.05, y + h * 0.58, y + h * 0.58 + 0.046, 0.043, trim);
}

function gate(batch, P, lo, hi, y, color, open) {
  face(P, batch, lo - 0.21, hi + 0.21, y, y + 0.34, 0.12, C.band);
  for (const s of [lo, hi]) {
    beam(batch, P(s, 0, 0.12), P(s, y + 0.13, 0.12), 0.32, 0.24, color);
  }
  if (open) {
    face(P, batch, lo + 0.15, hi - 0.15, 0.18, y - 0.15, -0.96, C.dark);
    for (const end of [lo + 0.29, hi - 0.29]) {
      face(P, batch, end - 0.2, end + 0.2, 0.11, y - 0.11, -0.18, color);
    }
    return;
  }
  face(P, batch, lo + 0.10, hi - 0.10, 0.10, y - 0.04, -0.12, color);
  for (let s = lo + 0.27; s < hi - 0.15; s += 0.34) {
    face(P, batch, s, s + 0.037, 0.22, y - 0.15, -0.108, color.clone().multiplyScalar(0.73));
  }
  face(P, batch, (lo + hi) / 2 - 0.029, (lo + hi) / 2 + 0.029, 0.10, y, -0.097, C.dark);
}

function building(batch, detail, loops, spec, ground) {
  const ring = loops[0], sides = edges(ring);
  const sum = sides.reduce((v, [[x, z], [a, b]]) => v + x * b - a * z, 0);
  const dir = Math.sign(sum);
  const center = ring.reduce(([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length], [0, 0]);
  const bottom = ground(...center), eave = spec.h;
  const [wall, trim, door, pitch, levels] = style[spec.kind];
  const roof = spec.roof ? paint(spec.roof) : C.roof;
  const gateSize = spec.kind === 'wagonHall' || spec.kind === 'locoHall' || spec.kind === 'roundhouse' ? 4.25 : 3.6;
  const primary = longest(ring);
  const walls = [];
  let perimeter = 0;
  for (const [a, b] of sides) {
    const len = distance(a, b);
    if (len < 0.10) continue;
    const u = (b[0] - a[0]) / len, v = (b[1] - a[1]) / len;
    walls.push({ a, b, u, v, len, start: perimeter });
    perimeter += len;
  }
  const topGate = Math.min(eave * 0.79, spec.kind === 'shed' ? 2.35 : 5.55);
  const gates = [];
  const wallPoint = s => {
    const t = (s + perimeter) % perimeter;
    const side = walls.find(w => t < w.start + w.len);
    return mix(side.a, side.b, (t - side.start) / side.len);
  };
  for (const point of spec.gates ?? []) {
    let near = 0.65, position;
    for (const { a, u, v, len, start } of walls) {
      const along = clamp((point[0] - a[0]) * u + (point[1] - a[1]) * v, 0, len);
      const offset = distance(point, [a[0] + u * along, a[1] + v * along]);
      if (offset >= near) continue;
      near = offset;
      position = start + along;
    }
    if (position == null) continue;
    const lo = position - gateSize / 2, hi = position + gateSize / 2;
    const a = wallPoint(lo), b = wallPoint(hi), len = distance(a, b);
    const u = (b[0] - a[0]) / len, v = (b[1] - a[1]) / len;
    const P = (s, y, q) => [a[0] + u * s + dir * v * q, bottom + y, a[1] + v * s - dir * u * q];
    const open = spec.kind === 'roundhouse' ? gates.length % 3 !== 2 : spec.gates.length > 1;
    gate(batch, P, 0, len, topGate, door, open);
    gates.push([lo, hi]);
  }
  const ranges = gates.flatMap(([lo, hi]) => {
    if (lo < 0) return [[0, hi], [lo + perimeter, perimeter]];
    if (hi > perimeter) return [[lo, perimeter], [0, hi - perimeter]];
    return [[lo, hi]];
  });
  for (const { a, b, u, v, len, start: position } of walls) {
    const P = (s, y, q = 0) => [a[0] + u * s + dir * v * q, bottom + y, a[1] + v * s - dir * u * q];
    const openings = ranges.map(([lo, hi]) => [Math.max(0, lo - position), Math.min(len, hi - position)])
      .filter(([lo, hi]) => hi > lo).sort((l, r) => l[0] - r[0]);
    let start = 0;
    for (const [lo, hi] of openings) {
      face(P, batch, start, lo, -0.45, eave, 0, wall);
      face(P, batch, lo, hi, topGate, eave, 0, wall);
      start = Math.max(start, hi);
    }
    face(P, batch, start, len, -0.45, eave, 0, wall);
    face(P, batch, 0, len, eave - 0.34, eave - 0.09, 0.15, trim);
    const width = Math.min(pitch * 0.59, eave > 8 ? 3.2 : 2.35);
    const bayCount = Math.ceil(len / pitch);
    if (len > 5.8) detail.add(P(len / 2, 0), close => {
      const windowH = spec.kind === 'roundhouse' ? 2.65 : Math.min(2.65, eave / levels * 0.52);
      for (let i = 0; i < bayCount; i++) {
        const s = (i + 0.5) * len / bayCount;
        const w = Math.min(width, len / bayCount * 0.71);
        if (s < 0.62 || s > len - 0.62 || openings.some(([a, b]) => s + w / 2 > a && s - w / 2 < b)) continue;
        face(P, close, s - len / bayCount * 0.50, s + len / bayCount * 0.50, -0.15, 0.48, 0.05, C.base);
        for (let n = 0; n < levels; n++) {
          const y = (n + 0.30) * (eave - 0.46) / levels;
          if (spec.kind === 'wagonOffice' && n === levels - 1) {
            face(P, close, s - len / bayCount * 0.50, s + len / bayCount * 0.50, y - 0.035, y + windowH + 0.045, 0.016, C.blue);
          }
          windows(close, P, s - w / 2, s + w / 2, y, windowH, trim, levels === 1 ? 4 : 3);
        }
        if (eave > 5.5 && spec.kind !== 'office' && i > 0) {
          beam(close, P(i * len / bayCount, 0.15, 0.14), P(i * len / bayCount, eave - 0.44, 0.14),
            0.23, 0.28, wall.clone().lerp(trim, 0.31));
        }
      }
      if (spec.label && a === primary[0] && b === primary[1]) {
        const name = spec.label.toLocaleUpperCase('ru');
        const unit = Math.min(0.073, (len - 2) / (name.length * 6));
        const nameW = name.length * unit * 6;
        const x = (len - nameW) / 2, y = eave - Math.max(1.23, unit * 8);
        face(P, close, x - 0.23, x + nameW + 0.23, y - 0.14, y + unit * 8.4, 0.16, C.deepBlue);
        wallText(close, (a, h) => P(x + a, y + h, 0.174), name, unit, C.white);
      }
    });
    face(P, batch, 0, len, eave, eave + 0.13, 0.11, roof);
  }
  polygon(batch, loops, () => bottom + eave, roof);
  const [a, b] = primary, length = distance(a, b);
  const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
  if (spec.kind === 'wagonHall' || spec.kind === 'locoHall' || spec.kind === 'equipment') {
    const P = (s, q, y) => [center[0] + dx * s - dz * q, bottom + eave + y, center[1] + dz * s + dx * q];
    for (let s = -length * 0.35; s < length * 0.35; s += 7.2) {
      if (![-1.25, 1.25].every(q => inArea(ring, plan(P(s + 2, q, 0))))) continue;
      beam(batch, P(s - 1.56, 0, 0.62), P(s + 1.56, 0, 0.62), 2.7, 0.85, C.zinc);
      beam(batch, P(s - 1.54, 0, 0.64), P(s + 1.54, 0, 0.64), 2.12, 0.88, C.glass);
    }
  } else if (spec.kind === 'boiler' && !spec.detachedStack) {
    const [x, z] = center;
    shell(batch, x + 2.2, z - 0.95, bottom + eave, bottom + eave + 24, 0.81, 0.59, C.brick, 16);
    shell(batch, x + 2.2, z - 0.95, bottom + eave + 23.7, bottom + eave + 24.08, 0.73, 0.71, C.steel, 16);
  }
  if (spec.kind === 'roundhouse') {
    const [cx, cz] = layout.turntable.at;
    for (let i = 0; i < 10; i++) {
      const angle = THREE.MathUtils.degToRad(153 + i * 7.2);
      const east = cx + Math.cos(angle) * 62, north = cz + Math.sin(angle) * 62;
      if (inArea(ring, [east, north])) box(batch, [east, bottom + eave + 0.02, north], 3.1, 1.56, 0.46, C.glass);
    }
  }
}

export const stationBuildingIds = new Set(Object.keys(layout.buildings));

export function stationBuildings(buildings, ground, scene, { Triangles, collision }) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const solid = new Triangles();
  // On Matrosova the brick stack stands beside the boiler house, on its own outline.
  const detachedStack = buildings.some(item => String(item[3]) === '1029931235');
  const detail = hallDetails(Triangles, scene, mat, 'Чусовская · окна, ворота и световые фонари');
  for (const item of buildings) {
    const id = String(item[3]), spec = layout.buildings[id];
    if (!spec || passengerIds.has(id)) continue;
    const rings = item[2].map(pairs);
    building(solid, detail, rings, id === '1029931234' ? { ...spec, detachedStack } : spec, ground.heightAt);
    collision.insert(rings);
  }
  const mesh = solid.mesh(mat);
  mesh.name = 'Чусовская · здания железной дороги';
  mesh.castShadow = true;
  scene.add(mesh);
  return detail.update;
}

export function cutTurntable(ground) {
  const { at: [x, z], radius } = layout.turntable;
  for (const p of ground.patches) {
    const [a, b] = p.min, [w, h] = p.size, step = p.step;
    if (x + radius < a || z + radius < b || x - radius > a + step * (w - 1) || z - radius > b + step * (h - 1)) continue;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const delta = Math.hypot(a + i * step - x, b + j * step - z);
        if (delta < radius) p.heights[j * w + i] -= Math.round(145 * clamp((radius - delta) / 2.85, 0, 1));
      }
    }
  }
}

function turntable(batch, ground) {
  const { at: [x, z], radius, heading } = layout.turntable;
  const rimY = Array.from({ length: 12 }, (_, i) => {
    const t = Math.PI * i / 6;
    return ground(x + (radius + 1) * Math.cos(t), z + (radius + 1) * Math.sin(t));
  }).sort((a, b) => a - b)[6];
  const bottom = rimY - 1.23;
  disc(batch, x, z, bottom, radius - 0.13, C.dark, 64);
  shell(batch, x, z, bottom, rimY + 0.04, radius - 0.06, radius - 0.06, C.cement, 64);
  for (let i = 0; i < 64; i++) {
    const sample = (j, q, h) => [x + (radius + q) * Math.cos(j / 64 * 2 * Math.PI), rimY + h,
      z + (radius + q) * Math.sin(j / 64 * 2 * Math.PI)];
    batch.quad(sample(i, -0.2, 0.045), sample(i, 0.55, 0.045), sample(i + 1, 0.55, 0.045), sample(i + 1, -0.2, 0.045), C.cement);
    beam(batch, sample(i, -1.4, -1.08), sample(i + 1, -1.4, -1.08), 0.085, 0.09, C.steel);
  }
  const a = THREE.MathUtils.degToRad(heading), dx = Math.sin(a), dz = -Math.cos(a);
  const P = (s, q, h) => [x + s * dx - q * dz, rimY + h, z + s * dz + q * dx];
  const D = radius - 0.15;
  beam(batch, P(-D, 0, -0.12), P(D, 0, -0.12), 3.5, 0.49, C.steel);
  for (const q of [-1.7, 1.7]) {
    beam(batch, P(-D + 0.13, q, 0.94), P(D - 0.13, q, 0.94), 0.062, 0.06, C.white);
    for (let s = -D + 0.25; s < D; s += 1.67) beam(batch, P(s, q, 0.10), P(s, q, 0.94), 0.062, 0.068, C.steel);
  }
  laidTrack(batch, track([plan(P(-D, 0, 0)), plan(P(D, 0, 0))], () => rimY), false);
  for (const line of layout.turntableFan) laidTrack(batch, track(line, ground), true);
  box(batch, P(10.3, 2.5, 0), 1.95, 1.8, 2.3, C.green);
}

function routeNear(axes, point, filter = () => true) {
  let best = null, distance = Infinity;
  for (const axis of axes) {
    if (!filter(axis)) continue;
    const match = axis.project(point);
    if (match.distance < distance) {
      best = { axis, ...match };
      distance = match.distance;
    }
  }
  return best;
}

function railLine(axis) {
  return { ...axis, point: (s, q, y = 0) => axis.point(s, q, y + 0.30) };
}

function switchDetail(batch, axes, place) {
  const candidates = axes.map(axis => ({ axis, ...axis.project(place) })).filter(x => x.distance < 0.83);
  if (candidates.length < 2) return;
  const legs = candidates.flatMap(({ axis, s }) => [-1, 1]
    .filter(side => s + side * 5.5 > 0 && s + side * 5.5 < axis.length)
    .map(side => ({ axis, s, side, point: plan(axis.point(s + side * 5.5)) })));
  if (legs.length < 2) return;
  const near = legs[0];
  const score = q => {
    const a = near.point, b = q.point;
    return (a[0] - place[0]) * (b[0] - place[0]) + (a[1] - place[1]) * (b[1] - place[1]);
  };
  const other = legs.slice(1).sort((a, b) => score(a) - score(b))[0];
  const { axis, s, side } = near;
  const B = at => clamp(s + side * at, 0, axis.length);
  beam(batch, axis.point(B(0.9), -1.33, 0.226), axis.point(B(0.9), 1.33, 0.226), 0.112, 0.092, C.steel);
  box(batch, axis.point(B(0.9), (other.side === side ? -1 : 1) * 1.44, 0.21), 0.42, 0.37, 0.24, C.signal);
  for (const q of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = i / 7, b = (i + 1) / 7;
      beam(batch, axis.point(B(a * 7.2), q * (0.48 + a * 0.29), 0.262),
        axis.point(B(b * 7.2), q * (0.48 + b * 0.29), 0.262), 0.052, 0.075, C.zinc);
    }
  }
}

function signal(batch, axis, s, reverse, ground) {
  const k = reverse ? -1 : 1, p = axis.point(s, k * 2.08);
  const [x, y, z] = p, floor = ground(x, z) - 0.04;
  shell(batch, x, z, floor, y + 4.12, 0.096, 0.075, C.zinc, 8);
  box(batch, [x, y + 3.49, z], 0.37, 0.31, 1.08, C.signal);
  const front = plan(axis.point(s - k * 1.0, k * 2.08));
  const d = distance([x, z], front) || 1;
  for (let i = 0; i < 3; i++) {
    const pe = [x + (front[0] - x) * 0.17 / d, y + 3.72 + 0.28 * i, z + (front[1] - z) * 0.17 / d];
    box(batch, pe, 0.154, 0.144, 0.13, i === 0 ? C.lens : C.dark);
  }
  box(batch, [x + 0.29, floor, z], 0.66, 0.48, 0.78, C.cement);
}

function onSpan(a, b, half) {
  const l2 = distance(a, b) ** 2;
  return (x, z) => {
    const t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2;
    return t >= -0.012 && t <= 1.012 && Math.hypot(x - lerp(a[0], b[0], t), z - lerp(a[1], b[1], t)) < half;
  };
}

function footbridge(batch, axes, ground) {
  const { points, width, height, stairs } = layout.footbridge;
  const from = points[0], end = points.at(-1);
  const midpoint = mix(from, end, 0.48);
  const level = Math.max(...[from, end, midpoint].map(p => ground(...p))) + height;
  const axis = track(points, ground, () => level), step = 3.6;
  const walkway = { layered: true, lift: 0, contains: onSpan(from, end, width / 2),
    heightAt: () => level, cableCeiling: () => level - 0.97 };
  const paths = [walkway], withRails = (line, n, interval) => {
    const edge = width * 0.5;
    for (let i = 0; i < n; i++) {
      const a = i * interval, b = (i + 1) * interval;
      beam(batch, line.point(a, 0, -0.16), line.point(b, 0, -0.16), width, 0.31, C.cement);
      for (const q of [-edge, edge]) {
        beam(batch, line.point(a, q, -0.60), line.point(b, q, -0.60), 0.145, 0.76, C.steel);
        beam(batch, line.point(a, q, 1.08), line.point(b, q, 1.08), 0.066, 0.076, C.green);
        beam(batch, line.point(a, q, 0.15), line.point(b, q, 0.15), 0.056, 0.056, C.green);
        beam(batch, line.point(a, q), line.point(a, q, 1.08), 0.08, 0.08, C.green);
        for (let j = 1; j < 6; j++) {
          const s = lerp(a, b, j / 6);
          beam(batch, line.point(s, q, 0.16), line.point(s, q, 1.04), 0.045, 0.058, C.green);
        }
      }
    }
  };
  const length = axis.length;
  const count = Math.ceil(length / step);
  withRails(axis, count, length / count);
  for (const raw of [1.7, 29.7, 54.9, 83.8, 106.7, length - 1.8]) {
    const s = [0, 1.85, -1.85, 3.95, -3.95].map(d => clamp(raw + d, 0, length))
      .find(s => routeNear(axes, plan(axis.point(s))).distance > 1.88);
    if (s === undefined) continue;
    const p = axis.point(s, 0, -0.36), y = ground(p[0], p[2]);
    beam(batch, [p[0], y - 0.29, p[2]], p, 0.75, 0.88, C.cement);
    beam(batch, axis.point(s, -1.75, -0.63), axis.point(s, 1.75, -0.63), 0.64, 0.41, C.steel);
  }
  for (const coords of stairs) {
    const a = coords[0], b = coords.at(-1), base = ground(...b) + 0.08;
    const stair = track(coords, ground, s => lerp(level, base, clamp(s / stair.length, 0, 1)));
    const n = Math.max(2, Math.ceil((level - base) / 0.185)), dist = stair.length / n;
    for (let i = 0; i < n; i++) {
      const s = i * dist, t = s + dist, delta = (level - base) / n;
      const L = stair.point(s, -1.18), R = stair.point(s, 1.18);
      batch.quad(L, R, stair.point(t, 1.18, delta), stair.point(t, -1.18, delta), C.cement);
      batch.quad(stair.point(t, -1.18), stair.point(t, 1.18), stair.point(t, 1.18, delta), stair.point(t, -1.18, delta), C.steel);
    }
    for (const q of [-1.20, 1.20]) {
      beam(batch, stair.point(0, q, 0.97), stair.point(stair.length, q, 0.97), 0.063, 0.063, C.green);
      for (let s = 0; s < stair.length; s += 1.2) beam(batch, stair.point(s, q), stair.point(s, q, 0.97), 0.058, 0.058, C.green);
    }
    paths.push({ contains: onSpan(a, b, 1.26), heightAt: (x, z) => stair.point(stair.project([x, z]).s)[1],
      layered: true, lift: 0 });
  }
  return { paths, walkway };
}

function yardDetails(batch, axes, ground) {
  const site = [
    [1123,-104],[1300,-119],[1456,-98],[1519,-21],[1638,31],[1732,186],
    [1816,263],[1947,391],[2022,409],[2141,365],[2218,440],[2358,550],[2520,671],[2777,690],[2973,598],
  ];
  for (const [x, z] of site) {
    const nearby = routeNear(axes, [x, z]);
    if (!nearby || nearby.distance < 2.1) continue;
    const floor = ground(x, z);
    shell(batch, x, z, floor, floor + 12.4, 0.12, 0.077, C.zinc, 8);
    beam(batch, [x - 0.66, floor + 12.39, z], [x + 0.66, floor + 12.39, z], 0.084, 0.092, C.steel);
    for (const q of [-0.46, 0.46]) box(batch, [x + q, floor + 12.08, z - 0.18], 0.35, 0.28, 0.18, C.white);
  }
  const yards = [[1203,-109],[1238,-111],[1280,-113],[2710,717],[2728,704],[1290,-72],[1409,-31]];
  for (const [x, z] of yards) {
    const g = ground(x, z);
    for (let i = 0; i < 7; i++) {
      box(batch, [x + i * 1.24, g + (i % 3) * 0.025, z], 0.92, 3.8, 0.46 + 0.15 * (i % 3), i % 2 ? C.wood : C.steel);
    }
  }
}

export function isStationFootbridge(points) {
  const p = layout.footbridge.points;
  return points.length >= 2 && (distance(points[0], p[0]) + distance(points.at(-1), p.at(-1)) < 1.6 ||
    distance(points.at(-1), p[0]) + distance(points[0], p.at(-1)) < 1.6);
}

export function stationRail(batch, axes, ground) {
  const [x0, z0, x1, z1] = layout.limits;
  const tracks = axes.filter(a => a.xy.some(([x, z]) => x > x0 && x < x1 && z > z0 && z < z1));
  turntable(batch, ground);
  // The former canopy line crossed the street in front of the passenger hall.
  // Its two open platforms are drawn by transport.stationPlatform.
  const bridge = footbridge(batch, tracks, ground);
  yardDetails(batch, tracks, ground);
  for (const point of layout.switches) switchDetail(batch, tracks, point);
  for (const at of layout.buffers) {
    const hit = routeNear(tracks, at);
    if (hit && hit.distance < 1.15) railStop(batch, railLine(hit.axis), hit.s, hit.s < hit.axis.length / 2 ? 1 : -1);
  }
  for (const [x, z, rev] of layout.signals) {
    const hit = routeNear(tracks, [x, z]);
    if (hit && hit.distance < 2) signal(batch, hit.axis, hit.s, rev, ground);
  }
  const wagons = [
    [[1857,254], ['tem2', ...Array(11).fill('gondola')]],
    [[1510,350], Array(12).fill('tank')],
    [[2200,426], ['tgm', ...Array(7).fill('hopper')]],
  ];
  const placed = new Set();
  for (const [at, types] of wagons) {
    const len = trainLength(types);
    const hit = routeNear(tracks, at, a => a.length > len + 20 && !placed.has(a));
    if (!hit || hit.distance > 17) continue;
    placed.add(hit.axis);
    train(batch, railLine(hit.axis), { vehicles: types }, clamp(hit.s, len / 2 + 4, hit.axis.length - len / 2 - 4));
  }
  return bridge;
}

export const stationPlaces = layout.markers.map(([title, subtitle, x, z, heading]) => ({ title, subtitle, x, z, heading }));
