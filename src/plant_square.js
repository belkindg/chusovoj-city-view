// Площадь перед ЧМЗ (codex-front, 08.12.2026): кольцо с клумбой и памятником «Сталевары», асфальтовый пояс,
// три островка с клумбами, стоянки, сквер-«линза» с Галереей трудовой славы, щитом, флагштоками, изгородями,
// ограждениями и опорой ЛЭП; зебра перед проходной. Источники: .build/plant/y-front (objects.json, GSV 07.2013,
// g2008/g2010). Данные — plant_square.json; координаты сцены (x восток, z юг), курс 0 — север.
//
// Поля plant_square.json:
//   center, bed, apron — центр и радиусы клумбы и пояса; monumentAt, course — постамент и курс фигур;
//   plaza — асфальт площади (поверх газона сцены; островки и пояс лежат выше); walk — тротуар у линзы;
//   islands[] — { ring, grass (полоса газона у бордюра), border (ширина каймы бегоний), raised (высота приподнятой
//     клумбы бархатцев), round {at, r}, stripes (индекс вершины с чёрно-белым носком), sign {at, kind} };
//   lamps[] / parkLamps[] — фонари с тремя шарами (клумба / сквер); cars[] — [x, z, курс, вариант];
//   gallery {axis, count}, board {at, course}, flags[], tower {at, height, course}, hedges[], galleryWalk,
//   railings[], benches[] [x, z, курс], bins[], zebra {at, course, width, depth}, stops[] [x, z, курс];
//   profiles — профили architecture, подменяемые в рантайме (frontProfiles); trees — [x, z, h, kind] в общий лес.
import * as THREE from 'three';
import { beam, disc, dome, pipe, shell } from './plant.js';
import { hallDetails, wallText } from './plant_halls.js';
import { addVehicle } from './vehicles.js';
import layout from './plant_square.json';

const TAU = Math.PI * 2;
const color = value => new THREE.Color(value);
const C = {
  asphalt: color('#5e6160'), apron: color('#777873'), curb: color('#e9e8e1'), curbShade: color('#c9c8c0'),
  soil: color('#4a3a2c'), lawn: color('#4f7a35'), lawnDark: color('#436b2d'), hedge: color('#3d6b2a'),
  begonia: color('#c8282d'), white: color('#f1efe6'), purple: color('#553585'), crimson: color('#a02c69'),
  marigold: color('#e9b928'), orange: color('#e08a1e'), violet: color('#4b3a7e'), black: color('#1c1c1c'),
  globe: color('#efe6c8'), granite: color('#737875'), rubble: color('#7d7266'),
  podium: color('#737771'), figure: color('#afb1a7'), figureShade: color('#666d66'), walk: color('#a8a69c'),
  steel: color('#8a8d8c'), glass: color('#2c3437'), tyre: color('#202122'), red: color('#c8282d'),
  blue: color('#2f5aa0'), foliage: color('#6f8f4a'), foliageLight: color('#a9c06a'), shrubRed: color('#6d2b2f'),
};
const CARS = ['#b9bdbc', '#e4e4de', '#6e1f24', '#2b3550', '#232425', '#c7b58c', '#3f5a48', '#8d9aa0', '#9a2b2b',
  '#d9d9d2', '#4a4f55', '#6d7b87', '#efeee8', '#7a3b2e', '#a9aeab', '#2e3c32', '#b4b8b6', '#5c2730'].map(color);

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const centroid = ring => ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);

// Local frame on the ground: s along a→b, q to the left (looking from a to b), y absolute.
function frame(a, b) {
  const length = dist(a, b) || 1, u = (b[0] - a[0]) / length, v = (b[1] - a[1]) / length;
  return { length, p: (s, y, q = 0) => [a[0] + u * s + v * q, y, a[1] + v * s - u * q] };
}

// Frame by heading (course 0 north, 90 east): forward f, left l.
function heading(x, z, course) {
  const t = course * Math.PI / 180, fx = Math.sin(t), fz = -Math.cos(t);
  return (f, y, l = 0) => [x + fx * f + fz * l, y, z + fz * f - fx * l];
}

// Polygon (with holes) draped on the ground at a constant lift; triangles split to follow the terrain.
function drape(batch, rings, lift, paint, at, step = 3) {
  const vectors = rings.map(ring => ring.map(([x, z]) => new THREE.Vector2(x, z)));
  const faces = THREE.ShapeUtils.triangulateShape(vectors[0], vectors.slice(1));
  const flat = rings.flat(), put = ([x, z]) => [x, at(x, z) + lift, z];
  const split = (a, b, c) => {
    const ab = dist(a, b), bc = dist(b, c), ca = dist(c, a), m = Math.max(ab, bc, ca);
    if (m <= step) return batch.face(put(a), put(b), put(c), paint);
    if (m === ab) { const d = mid(a, b); split(a, d, c); split(d, b, c); }
    else if (m === bc) { const d = mid(b, c); split(a, b, d); split(a, d, c); }
    else { const d = mid(c, a); split(a, b, d); split(d, b, c); }
  };
  for (const [i, j, k] of faces) split(flat[i], flat[j], flat[k]);
}

// Vertical band along a polyline (curb faces, edges of raised surfaces).
function wall(batch, line, low, high, paint, at, closed = false, step = 2.5) {
  const n = closed ? line.length : line.length - 1;
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length], k = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let j = 0; j < k; j++) {
      const p = lerp2(a, b, j / k), r = lerp2(a, b, (j + 1) / k);
      const gp = at(...p), gr = at(...r);
      batch.quad([p[0], gp + low, p[1]], [r[0], gr + low, r[1]], [r[0], gr + high, r[1]], [p[0], gp + high, p[1]], paint);
    }
  }
}

// Inset of a simple polygon (positive d moves the edges inwards), by intersecting the offset edge lines.
function inset(ring, d) {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area > 0 ? 1 : -1;
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length], len = dist(a, b), nx = -(b[1] - a[1]) / len * sign, nz = (b[0] - a[0]) / len * sign;
    return [[a[0] + nx * d, a[1] + nz * d], [b[0] + nx * d, b[1] + nz * d]];
  });
  return ring.map((_, i) => {
    const [p1, p2] = lines[(i + ring.length - 1) % ring.length], [p3, p4] = lines[i];
    const den = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
    if (Math.abs(den) < 1e-9) return p3;
    const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / den;
    return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
  });
}

const circle = ([x, z], r, n = 48, start = 0) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos(start + i / n * TAU) * r, z + Math.sin(start + i / n * TAU) * r]);

// Annulus on the ground (r0 < r1) at a lift.
function annulus(batch, center, r0, r1, lift, paint, at, n = 48, start = 0) {
  const a = circle(center, r1, n, start), b = circle(center, r0, n, start);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, P = ([x, z]) => [x, at(x, z) + lift, z];
    batch.quad(P(b[i]), P(b[j]), P(a[j]), P(a[i]), paint);
  }
}

function sphere(batch, x, y, z, r, paint, n = 8) {
  shell(batch, x, z, y - r * 0.92, y, r * 0.42, r, paint, n);
  dome(batch, x, z, y, r, r, paint, n);
}

// Letters of the 5×7 sign font that plant_halls.js does not carry.
const EXTRA = {
  'Я': [15, 17, 17, 15, 5, 9, 17], 'Ф': [4, 14, 21, 21, 14, 4, 4], 'Б': [31, 16, 16, 30, 17, 17, 30],
  'Ь': [16, 16, 16, 30, 17, 17, 30], 'Ш': [21, 21, 21, 21, 21, 21, 31], 'Ж': [21, 21, 14, 4, 14, 21, 21],
  'Ю': [18, 21, 21, 29, 21, 21, 18], '3': [30, 1, 1, 14, 1, 1, 30], '4': [2, 6, 10, 18, 31, 2, 2],
  '8': [14, 17, 17, 14, 17, 17, 14], '9': [14, 17, 17, 15, 1, 2, 12],
};

// Centered text: at(s, y) gives the point for horizontal s and height y (letters 7 units high).
function text(batch, at, line, unit, paint) {
  const letters = Array.from(line), left = -unit * (letters.length * 6 - 1) / 2;
  letters.forEach((letter, i) => {
    const x0 = left + i * 6 * unit;
    const extra = EXTRA[letter];
    if (!extra) {
      wallText(batch, (s, y) => at(x0 + 2.5 * unit + s, y), letter, unit, paint);
      return;
    }
    for (const [row, mask] of extra.entries()) {
      const y = (6 - row) * unit;
      for (let c = 0; c < 5; c++) {
        if (!(mask & (16 >> c))) continue;
        let e = c;
        while (e + 1 < 5 && (mask & (16 >> (e + 1)))) e++;
        batch.quad(at(x0 + c * unit, y), at(x0 + (e + 1) * unit, y), at(x0 + (e + 1) * unit, y + unit),
          at(x0 + c * unit, y + unit), paint);
        c = e;
      }
    }
  });
}

// ---------------------------------------------------------------- ground: plaza, apron, bed, islands
const L = { plaza: 0.1, apron: 0.24, apronCurb: 0.29, bedCurb: 0.42, bed: 0.33, island: 0.27, islandCurb: 0.3 };

function plaza(batch, at) {
  drape(batch, [layout.plaza], L.plaza, C.asphalt, at, 3.2);
  wall(batch, layout.plaza, -0.12, L.plaza, C.asphalt.clone().multiplyScalar(0.8), at, true);
  drape(batch, [layout.walk], 0.2, C.walk, at, 2.5);
  const walk = layout.walk, half = walk.length / 2;
  wall(batch, walk.slice(half), L.plaza - 0.02, 0.2, C.curbShade, at);
}

function centralCircle(batch, near, at) {
  const { center, bed, apron } = layout;
  annulus(batch, center, bed, apron - 0.22, L.apron, C.apron, at, 64);
  annulus(batch, center, apron - 0.22, apron, L.apronCurb, C.curb, at, 64);
  wall(batch, circle(center, apron, 64), L.plaza - 0.03, L.apronCurb, C.curbShade, at, true);
  wall(batch, circle(center, apron - 0.22, 64), L.apron, L.apronCurb, C.curbShade, at, true);
  // the bed: whitewashed curb, white petunia edge, crimson ring, white 12-gon line, violet field, crimson inner ring
  annulus(batch, center, bed - 0.26, bed, L.bedCurb, C.curb, at, 64);
  wall(batch, circle(center, bed, 64), L.apron - 0.02, L.bedCurb, C.curbShade, at, true);
  wall(batch, circle(center, bed - 0.26, 64), L.bed, L.bedCurb, C.curbShade, at, true);
  const bands = [
    [bed - 0.26, bed - 0.62, C.white, 64], [bed - 0.62, bed - 1.55, C.crimson, 64],
    [bed - 1.55, 7.62, C.purple, 64], [7.62, 7.32, C.white, 12], [7.32, 4.6, C.purple, 12],
    [4.6, 3.9, C.crimson, 12], [3.9, 3.62, C.white, 12], [3.62, 0, C.purple, 12],
  ];
  for (const [r1, r0, paint, n] of bands) {
    const start = n === 12 ? (layout.course + 15) * Math.PI / 180 : 0;
    if (r0 > 0) annulus(batch, center, r0, r1, L.bed + 0.012, paint, at, n, start);
    else drape(batch, [circle(center, r1, n, start)], L.bed + 0.012, paint, at, 2);
  }
  // flower clumps near by: small tufts in the colour of each band
  near.add([center[0], 0, center[1]], detail => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1500; i++) {
      const r = Math.sqrt(random()) * (bed - 0.3), a = random() * TAU;
      if (r < 3.0) continue;
      const band = bands.find(([r1, r0]) => r <= r1 && r >= r0) ?? bands[2];
      const x = center[0] + Math.cos(a) * r, z = center[1] + Math.sin(a) * r, y = at(x, z) + L.bed;
      const s = 0.11 + random() * 0.07, h = s * (0.5 + random() * 0.3), t = random() * Math.PI;
      const paint = band[2].clone().multiplyScalar(0.82 + random() * 0.32), c = Math.cos(t) * s, d = Math.sin(t) * s;
      const rim = [[x + c, y, z + d], [x - d, y, z + c], [x - c, y, z - d], [x + d, y, z - c]];
      for (let k = 0; k < 4; k++) detail.face(rim[k], rim[(k + 1) % 4], [x, y + h, z], paint.clone().multiplyScalar(k % 2 ? 0.86 : 1));
    }
  });
}

function island(batch, near, at, spec) {
  const ring = spec.ring, raised = spec.raised ?? 0, top = L.island + raised;
  const inner = inset(ring, 0.22);
  // whitewashed curb: outer face, top strip, inner face
  wall(batch, ring, L.plaza - 0.03, L.islandCurb + raised, C.curbShade, at, true);
  drape(batch, [ring, inner], L.islandCurb + raised, C.curb, at, 3);
  if (spec.stripes != null) {
    // black-and-white nose of the curb (stripes ~0.5 m) at the vertex `stripes`: top strip and outer face
    const k = spec.stripes, n = ring.length, v = ring[k], c = centroid(ring), y1 = L.islandCurb + raised + 0.006;
    for (const other of [ring[(k + 1) % n], ring[(k + n - 1) % n]]) {
      const { p, length } = frame(v, other);
      const side = dist(c, (([x, , z]) => [x, z])(p(1, 0, 0.3))) < dist(c, (([x, , z]) => [x, z])(p(1, 0, -0.3))) ? 1 : -1;
      for (let s = 0; s < Math.min(3, length); s += 1.0) {
        const corners = [p(s, 0, -0.012 * side), p(s + 0.5, 0, -0.012 * side), p(s + 0.5, 0, 0.22 * side), p(s, 0, 0.22 * side)];
        batch.quad(...corners.map(([x, , z]) => [x, at(x, z) + y1, z]), C.black);
        const [a, b] = corners;
        batch.quad([a[0], at(a[0], a[2]) + L.plaza, a[2]], [b[0], at(b[0], b[2]) + L.plaza, b[2]],
          [b[0], at(b[0], b[2]) + y1, b[2]], [a[0], at(a[0], a[2]) + y1, a[2]], C.black);
      }
    }
  }
  if (raised) {
    // raised marigold bed: violet edging, yellow-orange field
    const edge = inset(ring, 0.5);
    drape(batch, [inner, edge], top - 0.02, C.violet, at, 3);
    drape(batch, [edge], top + 0.02, C.marigold, at, 2.5);
  } else {
    const grass = inset(ring, 0.22 + spec.grass), border = inset(ring, 0.22 + spec.grass + spec.border);
    drape(batch, [inner, grass], top, C.lawn, at, 3);
    drape(batch, [grass, border], top + 0.03, C.begonia.clone().lerp(C.soil, 0.3), at, 3);
    drape(batch, [border], top + 0.025, spec.soil ? C.soil : C.foliage, at, 3);
  }
  if (spec.round) {
    const { at: c, r } = spec.round;
    if (raised) {
      annulus(batch, c, r - 0.25, r, top + 0.05, C.orange, at, 24);
    } else {
      annulus(batch, c, r * 0.72, r, top + 0.04, C.begonia, at, 32);
      annulus(batch, c, r * 0.52, r * 0.72, top + 0.04, C.white, at, 32);
      annulus(batch, c, r * 0.3, r * 0.52, top + 0.04, C.begonia, at, 24);
      drape(batch, [circle(c, r * 0.3, 16)], top + 0.04, C.foliageLight, at, 2);
    }
  }
  // tufts: begonias, foliage plants, dark red shrubs, marigolds
  const mid0 = centroid(ring);
  near.add([mid0[0], 0, mid0[1]], detail => {
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    const box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    const border = raised ? inset(ring, 0.5) : inset(ring, 0.22 + spec.grass + spec.border);
    const flowers = raised ? inset(ring, 0.25) : inset(ring, 0.22 + spec.grass);
    const inside = (x, z, poly) => {
      let hit = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, zi] = poly[i], [xj, zj] = poly[j];
        if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
      }
      return hit;
    };
    let seed = Math.round(box[0] * 13 + box[1] * 7) & 0x7fffffff || 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const area = (box[2] - box[0]) * (box[3] - box[1]);
    // low cushions (squat four-sided mounds) instead of spikes; the coloured fields below show between them
    for (let i = 0; i < Math.min(area * 1.9, 2200); i++) {
      const x = box[0] + random() * (box[2] - box[0]), z = box[1] + random() * (box[3] - box[1]);
      if (!inside(x, z, flowers)) continue;
      const core = inside(x, z, border), y = at(x, z) + top + 0.025;
      let paint, s = 0.13 + random() * 0.08, h = s * (0.45 + random() * 0.25);
      if (raised) paint = (random() < 0.12 ? C.orange : C.marigold).clone().multiplyScalar(0.85 + random() * 0.3);
      else if (!core) paint = C.begonia.clone().multiplyScalar(0.85 + random() * 0.3);
      else if (random() < 0.2) { paint = C.shrubRed.clone().multiplyScalar(0.9 + random() * 0.3); s = 0.26; h = 0.26; }
      else paint = (random() < 0.55 ? C.foliageLight : C.foliage).clone().multiplyScalar(0.85 + random() * 0.3);
      const t = random() * Math.PI, c = Math.cos(t) * s, d = Math.sin(t) * s, apex = [x, y + h, z];
      const rim = [[x + c, y, z + d], [x - d, y, z + c], [x - c, y, z - d], [x + d, y, z - c]];
      for (let k = 0; k < 4; k++) detail.face(rim[k], rim[(k + 1) % 4], apex, paint.clone().multiplyScalar(k % 2 ? 0.86 : 1));
    }
  });
  if (spec.sign) signPost(batch, at, ring[spec.sign.at], centroid(ring), spec.sign.kind, top);
}

function signPost(batch, at, vertex, middle, kind, lift) {
  const p = lerp2(vertex, middle, 1.1 / dist(vertex, middle));
  const y = at(...p) + lift, toward = Math.atan2(vertex[0] - middle[0], -(vertex[1] - middle[1])) * 180 / Math.PI;
  beam(batch, [p[0], y, p[1]], [p[0], y + 2.35, p[1]], 0.07, 0.07, color('#9aa0a0'));
  const f = heading(p[0], p[1], toward);
  if (kind === 'yield') {
    const top = y + 2.75, w = 0.45;
    batch.face(f(0.05, top, -w), f(0.05, top, w), f(0.05, top - 0.78, 0), C.red);
    batch.face(f(0.065, top - 0.1, -w + 0.17), f(0.065, top - 0.1, w - 0.17), f(0.065, top - 0.6, 0), C.white);
    batch.face(f(0.03, top, -w), f(0.03, top, w), f(0.03, top - 0.78, 0), color('#9aa0a0'));
  } else {
    const c = f(0.05, y + 2.55, 0);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, b = (i + 1) / 12 * TAU;
      batch.face(c, f(0.05, y + 2.55 + Math.sin(a) * 0.32, Math.cos(a) * 0.32),
        f(0.05, y + 2.55 + Math.sin(b) * 0.32, Math.cos(b) * 0.32), C.blue);
    }
    batch.quad(f(0.06, y + 2.66, 0.14), f(0.06, y + 2.56, 0.18), f(0.06, y + 2.38, -0.04), f(0.06, y + 2.48, -0.08), C.white);
  }
}

// ---------------------------------------------------------------- monument «Сталевары»
// ---------------------------------------------------------------- monument
const mix = THREE.MathUtils.lerp;

function stoneFacing(batch, point, paint, rows, columns, detailed, rubble = false) {
  const outline = [point(0, 0), point(1, 0), point(1, 1), point(0, 1)];
  batch.quad(...outline, detailed ? paint.clone().multiplyScalar(rubble ? 0.72 : 0.77) : paint);
  if (!detailed) return;

  let seed = 31;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < rows; row++) {
    const edges = [0];
    for (let i = 1; i < columns; i++) {
      const stagger = row % 2 ? 0.24 : -0.18;
      edges.push((i + (rubble ? stagger + (random() - 0.5) * 0.54 : 0)) / columns);
    }
    edges.push(1);
    for (let i = 0; i < columns; i++) {
      const gap = Math.min(0.007, 0.025 / columns);
      const tile = (s, t, lift = 0.004) => point(mix(edges[i] + gap, edges[i + 1] - gap, s),
        (row + mix(0.02, 0.98, t)) / rows, lift);
      const tint = paint.clone().multiplyScalar(rubble ? 0.87 + random() * 0.24 : 0.92 + random() * 0.16);
      if (rubble) {
        // One rough-hewn stone. Its outline stays inside the course and its high point casts a facet across it.
        const skew = random() * 0.14;
        const ring = [tile(0.04, 0.10), tile(0.24, 0.02 + skew), tile(0.90, 0),
          tile(1, 0.22 + skew), tile(0.98, 0.88), tile(0.68, 0.97 - skew),
          tile(0.09, 1), tile(0, 0.72 - skew)];
        const ridge = tile(0.28 + random() * 0.41, 0.4 + random() * 0.25, 0.027 + random() * 0.024);
        for (let j = 0; j < ring.length; j++) batch.face(ring[j], ring[(j + 1) % ring.length], ridge, tint);
      } else {
        batch.quad(tile(0, 0), tile(1, 0), tile(1, 1), tile(0, 1), tint);
      }
    }
  }
}

function pedestal(batch, P, base, detailed) {
  const bottom = -0.17, top = 3.48, front = 1.42, heel = -3.48, rear = -1.45;
  const width = t => mix(1.51, 1.24, t);
  const back = t => mix(heel, rear, t);
  const y = t => base + mix(bottom, top, t);
  stoneFacing(batch, (s, t, lift = 0) => P(front + lift, y(t), mix(-width(t), width(t), s)),
    C.granite, 7, 5, detailed);
  stoneFacing(batch, (s, t, lift = 0) => P(back(t) - lift, y(t), mix(width(t), -width(t), s)),
    C.rubble, 8, 5, detailed, true);

  const graniteEdge = front - 0.54, graniteBand = 0.88;
  for (const side of [-1, 1]) {
    const point = (f, t, lift) => P(f, y(t), side * (width(t) + lift));
    stoneFacing(batch, (s, t, lift = 0) => point(mix(graniteEdge, front, s), t, lift),
      C.granite, 7, 1, detailed);
    stoneFacing(batch, (s, t, lift = 0) => {
      const h = mix(graniteBand, 1, t);
      return point(mix(back(h), graniteEdge, s), h, lift);
    }, C.granite, 1, 4, detailed);
    stoneFacing(batch, (s, t, lift = 0) => {
      const h = t * graniteBand;
      return point(mix(back(h), graniteEdge, s), h, lift);
    }, C.rubble, 7, 6, detailed, true);
  }

  // Continuous low tread, then the deeper granite block carrying the two rear figures.
  const lower = top + 0.15, upper = top + 0.77;
  for (const [f0, f1, half, low, high, rows] of [
    [rear - 0.03, front + 0.03, 1.27, top, lower, 1],
    [rear - 0.07, 0.23, 1.28, lower, upper, 2],
  ]) {
    const corners = [[f1, -half], [f1, half], [f0, half], [f0, -half]];
    for (let i = 0; i < corners.length; i++) {
      const a = corners[i], b = corners[(i + 1) % corners.length];
      const nx = Math.sign(b[1] - a[1]), nz = Math.sign(a[0] - b[0]);
      stoneFacing(batch, (s, t, lift = 0) => P(mix(a[0], b[0], s) + nx * lift, base + mix(low, high, t),
        mix(a[1], b[1], s) + nz * lift), C.podium, rows, i % 2 ? 3 : 5, detailed);
    }
    batch.quad(...corners.map(([f, l]) => P(f, base + high, l)), C.podium);
  }
  return { lower: base + lower, upper: base + upper };
}

// Both LODs use the same poses. Coordinates are forward, height and left, in metres relative to the boots.
const STEELWORKERS = [
  {
    at: [-0.88, -0.43], raised: true, turn: -6, head: [0.01, 3.39, -0.05], cap: 'flat',
    jacket: [[-0.06, 1.58, 0, 0.26, 0.43], [-0.09, 1.73, 0.01, 0.26, 0.42],
      [-0.05, 2.05, 0, 0.27, 0.42], [-0.02, 2.53, -0.03, 0.31, 0.45],
      [0.01, 2.90, -0.05, 0.29, 0.47], [0.04, 3.17, -0.05, 0.16, 0.18]],
    legs: [
      [[0.03, 0.18, -0.33, 0.17], [0.02, 0.43, -0.31, 0.18], [0.12, 0.94, -0.31, 0.19],
        [0.05, 1.13, -0.27, 0.21], [-0.05, 1.63, -0.21, 0.22]],
      [[-0.32, 0.18, 0.37, 0.17], [-0.26, 0.46, 0.34, 0.18], [-0.12, 0.95, 0.29, 0.19],
        [-0.09, 1.19, 0.25, 0.20], [-0.07, 1.64, 0.20, 0.22]],
    ],
    arms: [
      [[-0.02, 2.90, -0.31, 0.23], [-0.13, 2.70, -0.51, 0.23], [-0.20, 2.38, -0.65, 0.19],
        [-0.12, 2.10, -0.51, 0.16], [0.01, 1.88, -0.42, 0.15], [0.16, 1.81, -0.30, 0.12]],
      [[-0.01, 2.90, 0.30, 0.22], [-0.15, 2.68, 0.48, 0.20], [-0.27, 2.36, 0.57, 0.18],
        [-0.18, 2.15, 0.50, 0.16], [-0.01, 1.98, 0.39, 0.15], [0.12, 1.93, 0.25, 0.12]],
    ],
  },
  {
    at: [-0.66, 0.49], raised: true, turn: 1, head: [0.10, 3.31, 0.05], cap: 'hood',
    jacket: [[-0.03, 1.69, 0, 0.26, 0.43], [-0.01, 1.85, -0.02, 0.25, 0.40],
      [0.03, 2.10, 0, 0.27, 0.39], [0.08, 2.55, 0.02, 0.30, 0.46],
      [0.10, 2.89, 0.03, 0.28, 0.48], [0.08, 3.12, 0.02, 0.15, 0.18]],
    legs: [
      [[-0.12, 0.18, -0.32, 0.17], [-0.09, 0.47, -0.29, 0.18], [0.02, 0.93, -0.28, 0.20],
        [0.03, 1.14, -0.25, 0.20], [0.01, 1.75, -0.21, 0.22]],
      [[0.02, 0.18, 0.42, 0.18], [0.02, 0.49, 0.40, 0.18], [-0.03, 1.01, 0.33, 0.19],
        [0.04, 1.21, 0.27, 0.22], [0.02, 1.76, 0.20, 0.23]],
    ],
    arms: [
      [[0.07, 2.87, -0.30, 0.23], [0.16, 2.56, -0.46, 0.21], [0.30, 2.39, -0.38, 0.19],
        [0.39, 2.37, -0.15, 0.17], [0.43, 2.44, 0.19, 0.14], [0.40, 2.50, 0.28, 0.12]],
      [[0.05, 2.88, 0.33, 0.24], [0.14, 2.63, 0.55, 0.22], [0.34, 2.54, 0.50, 0.20],
        [0.48, 2.69, 0.40, 0.18], [0.48, 2.88, 0.34, 0.15], [0.43, 3.02, 0.29, 0.14]],
    ],
    tool: [0.52, 0.29],
  },
  {
    at: [0.76, 0.07], turn: 7, head: [0.045, 3.21, -0.015], cap: 'goggles', apron: true,
    jacket: [[-0.06, 1.46, 0, 0.28, 0.43], [-0.05, 1.61, -0.01, 0.28, 0.40],
      [-0.04, 1.94, 0.02, 0.27, 0.40], [0.02, 2.42, 0.05, 0.31, 0.45],
      [0.06, 2.75, 0.03, 0.29, 0.46], [0.09, 3.00, 0, 0.15, 0.17]],
    legs: [
      [[0.00, 0.18, -0.27, 0.17], [0.01, 0.45, -0.27, 0.18], [0.16, 0.88, -0.25, 0.20],
        [0.04, 1.10, -0.23, 0.21], [-0.03, 1.57, -0.20, 0.21]],
      [[-0.34, 0.18, 0.32, 0.16], [-0.24, 0.46, 0.29, 0.17], [-0.12, 0.92, 0.26, 0.19],
        [-0.08, 1.12, 0.24, 0.20], [-0.06, 1.57, 0.20, 0.21]],
    ],
    arms: [
      [[0.04, 2.75, -0.30, 0.24], [0.18, 2.66, -0.46, 0.235], [0.38, 2.65, -0.48, 0.22],
        [0.53, 2.64, -0.29, 0.19], [0.58, 2.66, 0.055, 0.17], [0.55, 2.57, 0.19, 0.13]],
      [[0.04, 2.74, 0.31, 0.24], [0.15, 2.52, 0.48, 0.23], [0.33, 2.40, 0.42, 0.20],
        [0.51, 2.41, 0.23, 0.19], [0.60, 2.48, -0.04, 0.16], [0.63, 2.58, -0.15, 0.13]],
    ],
    tool: [0.57, 0.13],
  },
];

function sculptureLoft(batch, rings, paint, cuffs = false) {
  const bottom = rings[0], top = rings[rings.length - 1], n = bottom.length;
  const seam = cuffs ? paint.clone().multiplyScalar(0.92) : paint;
  for (let k = 1; k < rings.length; k++) {
    const a = rings[k - 1], b = rings[k];
    const fill = cuffs && k === rings.length - 2 ? seam : paint;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      batch.quad(a[i], a[j], b[j], b[i], fill);
    }
  }
  if (top === bottom) return;
  for (let i = 1; i < n - 1; i++) {
    batch.face(bottom[0], bottom[i + 1], bottom[i], paint);
    batch.face(top[0], top[i], top[i + 1], paint);
  }
}

function sculptureProfile(batch, P, sections, n, paint, cloth = false) {
  const rings = sections.map(([f, y, l, depth, half], row) => Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) * TAU / n;
    const crease = cloth ? Math.cos(t + row) * 0.035 : 0;
    return P(f + (depth + crease) * Math.cos(t), y + crease, l + half * Math.sin(t));
  }));
  sculptureLoft(batch, rings, paint);
}

function sculptureLimb(batch, P, sections, n, paint, cuffs) {
  const centers = sections.map(([f, y, l]) => new THREE.Vector3(f, y, l));
  const side = new THREE.Vector3(0, 0, 1);
  const rings = centers.map((center, k) => {
    const dir = centers[Math.min(k + 1, centers.length - 1)].clone().sub(centers[Math.max(k - 1, 0)]).normalize();
    side.addScaledVector(dir, -side.dot(dir)).normalize();
    const other = new THREE.Vector3().crossVectors(dir, side);
    return Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) * TAU / n, radius = sections[k][3];
      const p = center.clone().addScaledVector(side, radius * Math.cos(t) * 0.94)
        .addScaledVector(other, radius * Math.sin(t));
      return P(p.x, p.y, p.z);
    });
  });
  sculptureLoft(batch, rings, paint, cuffs);
}

function sculptureHead(batch, P, pose, n, paint, detailed) {
  const [f, y, l] = pose.head;
  const h = (df, dy, dl) => P(f + df, y + dy, l + dl);
  const shadow = paint.clone().multiplyScalar(0.85);
  sculptureProfile(batch, h, [[-0.03, -0.33, 0, 0.14, 0.15], [0.035, -0.22, 0, 0.17, 0.15],
    [0.014, -0.12, 0, 0.21, 0.197], [0, 0.045, 0, 0.222, 0.214],
    [-0.01, 0.16, 0, 0.205, 0.205], [-0.025, 0.22, 0, 0.155, 0.155]], detailed ? 10 : n, paint);
  if (pose.cap === 'hood') {
    const rings = [[-0.28, 0.63], [-0.19, 1], [-0.11, 0.96], [-0.08, 0.76]].map(([offset, scale]) =>
      Array.from({ length: n + 2 }, (_, i) => {
        const a = i * TAU / (n + 2), height = 0.352 * Math.sin(a) * scale;
        return h(offset + 0.54 * height, 0.065 + height, 0.325 * Math.cos(a) * scale);
      }));
    sculptureLoft(batch, rings, shadow);
  } else {
    sculptureProfile(batch, h, [[0.07, 0.095, 0, 0.301, 0.235], [0.063, 0.16, 0, 0.306, 0.245],
      [-0.018, 0.235, 0, 0.235, 0.233], [-0.04, 0.267, 0, 0.18, 0.18]], n, shadow);
  }

  if (!detailed) return;
  // Nose, cheek planes, lower lip and the lenses pushed up under the front cap.
  const nose = h(0.285, -0.049, 0);
  for (const side of [-1, 1]) {
    batch.face(h(0.199, 0.047, side * 0.036), h(0.207, -0.092, side * 0.047), nose, paint);
    batch.quad(h(0.202, 0.039, side * 0.039), h(0.175, 0.035, side * 0.165),
      h(0.172, 0.005, side * 0.156), h(0.201, 0.005, side * 0.052), shadow);
    if (pose.cap === 'goggles') {
      const lens = (yy, ll, ff) => h(ff, yy, side * ll);
      batch.quad(lens(0.128, 0.02, 0.30), lens(0.119, 0.17, 0.255),
        lens(0.055, 0.17, 0.243), lens(0.064, 0.025, 0.29), shadow);
    }
  }
  batch.face(h(0.201, -0.125, -0.074), h(0.214, -0.13, 0.068), h(0.209, -0.146, 0.004), shadow);
}

function sculptureApron(batch, P, paint, detailed) {
  const fold = [
    [-1, -0.069], [-0.64, 0.018], [-0.25, -0.032], [0.2, 0.035], [0.58, -0.013], [1, -0.084],
  ];
  const sections = [[0.27, 0.24, -0.04, 0.47], [0.37, 0.62, -0.015, 0.44],
    [0.40, 0.98, 0.01, 0.43], [0.31, 1.26, 0.02, 0.39], [0.225, 1.60, 0.02, 0.34]];
  const rings = sections.map(([f, y, l, w]) => fold.map(([s, d]) =>
    P(f + d * (detailed ? 1 : 0.65), y + s * 0.04, l + s * w)));
  for (let i = 1; i < rings.length; i++) {
    const prev = rings[i - 1], next = rings[i];
    for (let j = 1; j < next.length; j++) batch.quad(prev[j - 1], prev[j], next[j], next[j - 1], paint);
  }
}

function figure(batch, P, base, pose, paint, detailed) {
  const [x, , z] = P(pose.at[0], base, pose.at[1]);
  const poseFrame = heading(x, z, layout.course + pose.turn);
  const p = (f, y, l) => poseFrame(f, base + y, l);
  const n = detailed ? 8 : 6;
  for (const leg of pose.legs) {
    const [f, , l] = leg[0];
    sculptureProfile(batch, p, [[f + 0.09, 0.005, l, 0.283, 0.189],
      [f + 0.09, 0.095, l, 0.27, 0.182], [f, 0.23, l, 0.18, 0.164]], n, paint);
    sculptureLimb(batch, p, detailed ? leg : [leg[0], leg[2], leg[4]], n, paint, false);
  }
  const waist = pose.jacket[0][1];
  sculptureProfile(batch, p, [[-0.065, waist - 0.22, 0, 0.175, 0.29],
    [-0.065, waist + 0.065, 0, 0.24, 0.387]], n, paint);
  sculptureProfile(batch, p, detailed ? pose.jacket : [pose.jacket[0], pose.jacket[3], ...pose.jacket.slice(4)],
    n, paint, detailed);
  if (pose.apron) sculptureApron(batch, p, paint.clone().multiplyScalar(0.91), detailed);
  for (const arm of pose.arms) {
    sculptureLimb(batch, p, detailed ? arm : [arm[0], arm[2], arm[4], arm[5]], n, paint, detailed);
    if (detailed) {
      const [f, y, l] = arm[5];
      sculptureLimb(batch, p, [[f + 0.047, y - 0.035, l, 0.084],
        [f + 0.105, y + 0.048, l + 0.024, 0.049]], 6, paint, false);
    }
  }
  sculptureHead(batch, p, pose, n, paint, detailed);
  if (detailed) {
    const [f, y, l] = pose.jacket[5];
    const crease = paint.clone().multiplyScalar(0.91);
    const throat = p(f + 0.171, y - 0.30, l);
    for (const side of [-1, 1]) {
      batch.face(p(f + 0.115, y - 0.035, l + side * 0.155), p(f + 0.222, y - 0.21, l + side * 0.17),
        throat, crease);
    }
  }
  return p;
}

function monument(batch, at, detailed) {
  const [x, z] = layout.monumentAt, g = at(x, z);
  const P = heading(x, z, layout.course);
  const { lower, upper } = pedestal(batch, P, g + L.bed, detailed);
  for (const pose of STEELWORKERS) {
    const p = figure(batch, P, pose.raised ? upper : lower, pose, C.figure, detailed);
    if (!pose.tool) continue;

    const [f, l] = pose.tool, rod = C.figureShade;
    const bottom = p(f, 0.03, l);
    if (pose.raised) {
      const [rx, , rz] = bottom, rim = heading(rx, rz, 7);
      const ring = circle([0, 0], 1, detailed ? 16 : 8).map(([a, b]) => {
        const y = g + L.plaza + 9.18 + a * 0.018;
        return [rim(a * 0.241, y + b * 0.146), rim(a * 0.225, y + b * 0.13, 0.016),
          rim(a * 0.209, y + b * 0.114), rim(a * 0.225, y + b * 0.13, -0.016)];
      });
      beam(batch, bottom, rim(0, g + L.plaza + 9.05), 0.032, 0.032, rod);
      sculptureLoft(batch, [...ring, ring[0]], rod);
    } else {
      beam(batch, bottom, p(f, 2.67, l), 0.032, 0.032, rod);
    }
  }
}

// ---------------------------------------------------------------- lamps with three globes
function bedLamp(batch, x, z, y, course, detailed) {
  const f = heading(x, z, course);
  shell(batch, x, z, y - 0.075, y + 0.23, 0.19, 0.135, C.black, 8);
  shell(batch, x, z, y + 0.15, y + 3.99, 0.062, 0.047, C.black, 8);
  const globe = (l, seat, r) => {
    const [gx, , gz] = f(0, 0, l);
    shell(batch, gx, gz, y + seat - 0.085, y + seat, 0.045, 0.116, C.black, 8);
    const n = detailed ? 12 : 8;
    const profiles = [-85, -54, -26, 0, 26, 54, 85].map(angle => {
      const a = angle * Math.PI / 180, radius = r * Math.cos(a);
      return [0, y + seat + r * (1 + Math.sin(a)), l, radius, radius];
    });
    sculptureProfile(batch, f, profiles, n, C.globe);
  };
  globe(0, 3.99, 0.228);
  const curls = [[0.02, 3.52], [0.18, 3.29], [0.44, 3.17], [0.67, 3.21], [0.84, 3.37], [0.90, 3.59]];
  for (const side of [-1, 1]) {
    const points = curls.map(([l, h]) => f(0, y + h, l * side));
    pipe(batch, points, 0.019, C.black, detailed ? 6 : 4);
    globe(side * 0.90, 3.59, 0.224);
  }

  // Floodlight and its bracket. In the daylight scene the glass has a muted reflection.
  beam(batch, f(0, y + 3.46), f(-0.13, y + 3.47), 0.25, 0.25, C.black);
  beam(batch, f(-0.08, y + 3.48), f(-0.23, y + 3.53), 0.29, 0.26, C.black);
  beam(batch, f(-0.225, y + 3.529), f(-0.239, y + 3.534), 0.24, 0.19, C.glass);
  if (detailed) {
    for (const l of [-0.145, 0.145]) {
      beam(batch, f(-0.21, y + 3.33, l), f(-0.24, y + 3.68, l), 0.028, 0.028, C.black);
    }
    for (const h of [3.40, 3.46, 3.52]) {
      beam(batch, f(-0.255, y + h, -0.131), f(-0.255, y + h, 0.131), 0.014, 0.014, C.black);
    }
  }
}

function lamp(batch, x, z, y, course) {
  const f = heading(x, z, course);
  beam(batch, [x, y - 0.1, z], [x, y + 0.45, z], 0.32, 0.32, C.black);
  beam(batch, [x, y + 0.45, z], [x, y + 3.95, z], 0.11, 0.11, C.black);
  beam(batch, [x, y + 3.25, z], [x, y + 3.62, z], 0.24, 0.24, C.black);
  sphere(batch, x, y + 4.18, z, 0.22, C.globe, 9);
  shell(batch, x, z, y + 3.88, y + 3.98, 0.05, 0.12, C.black, 8);
  for (const s of [-1, 1]) {
    const pts = [[0, 3.5], [0.18, 3.28], [0.4, 3.12], [0.58, 3.16], [0.66, 3.33]];
    for (let i = 1; i < pts.length; i++) {
      beam(batch, f(0, y + pts[i - 1][1], s * pts[i - 1][0]), f(0, y + pts[i][1], s * pts[i][0]), 0.05, 0.05, C.black);
    }
    const [gx, , gz] = f(0, 0, s * 0.66);
    shell(batch, gx, gz, y + 3.3, y + 3.42, 0.05, 0.12, C.black, 8);
    sphere(batch, gx, y + 3.62, gz, 0.21, C.globe, 9);
  }
}

// ---------------------------------------------------------------- parked cars
const carModels = ['vaz2107', 'vaz2109', 'vaz2107', 'vaz2107', 'vaz2109', 'vaz2107', 'niva', 'vaz2109'];

function car(batch, near, at, [x, z, course, variant, model = carModels[variant % carModels.length]]) {
  const scale = model === 'niva' ? [1.06, 1, 0.94] : 1;
  addVehicle(batch, near, [x, at(x, z) + L.plaza, z], course, model, { paint: CARS[variant % CARS.length], scale });
}

// ---------------------------------------------------------------- lens park: gallery, board, flags, hedges, tower
function hedge(batch, line, at, height = 0.82, width = 0.9) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], k = Math.max(1, Math.ceil(dist(a, b) / 3));
    for (let j = 0; j < k; j++) {
      const p = lerp2(a, b, j / k), r = lerp2(a, b, (j + 1) / k);
      const gp = at(...p), gr = at(...r), mid0 = (gp + gr) / 2;
      const shade = C.hedge.clone().multiplyScalar(0.92 + ((i * 7 + j * 3) % 5) * 0.04);
      beam(batch, [p[0], mid0 + height / 2 - 0.05, p[1]], [r[0], mid0 + height / 2 - 0.05, r[1]], width, height + 0.1, shade);
      beam(batch, [p[0], mid0 + height + 0.02, p[1]], [r[0], mid0 + height + 0.02, r[1]], width * 0.72, 0.12,
        shade.clone().multiplyScalar(1.12));
    }
  }
}

function gallery(batch, near, at) {
  const { axis: [a, b], count } = layout.gallery, { p, length } = frame(a, b);
  const pitch = length / count, w = pitch * 1.18, H = 1.9, frameWhite = color('#eeeeea');
  const g = s => at(...lerp2(a, b, s / length));
  for (let i = 0; i < count; i++) {
    const s = (i + 0.5) * pitch, y = g(s);
    // white cube under every frame
    const cube = [[s - 0.24, -0.24], [s + 0.24, -0.24], [s + 0.24, 0.24], [s - 0.24, 0.24]];
    for (let k = 0; k < 4; k++) {
      const c0 = cube[k], c1 = cube[(k + 1) % 4];
      batch.quad(p(c0[0], y - 0.1, c0[1]), p(c1[0], y - 0.1, c1[1]), p(c1[0], y + 0.46, c1[1]), p(c0[0], y + 0.46, c0[1]),
        frameWhite.clone().multiplyScalar(k % 2 ? 0.93 : 1));
    }
    batch.quad(...cube.map(([u, q]) => p(u, y + 0.46, q)), frameWhite);
    // elongated hexagon (pointed top and bottom) of steel strip, overlapping its neighbours
    const y0 = y + 0.5, hex = [[0, 0], [w / 2, H * 0.26], [w / 2, H * 0.74], [0, H], [-w / 2, H * 0.74], [-w / 2, H * 0.26]];
    for (let k = 0; k < 6; k++) {
      const h0 = hex[k], h1 = hex[(k + 1) % 6];
      beam(batch, p(s + h0[0], y0 + h0[1], 0), p(s + h1[0], y0 + h1[1], 0), 0.07, 0.05, frameWhite);
    }
    // portrait: light card with a dark figure, on both sides
    for (const side of [-1, 1]) {
      const q = side * 0.03;
      batch.quad(p(s - 0.27, y0 + 0.58, q), p(s + 0.27, y0 + 0.58, q), p(s + 0.27, y0 + 1.32, q), p(s - 0.27, y0 + 1.32, q),
        color('#dfe3e6'));
    }
    const q = -0.04;
    batch.quad(p(s - 0.19, y0 + 0.62, q), p(s + 0.19, y0 + 0.62, q), p(s + 0.15, y0 + 0.86, q), p(s - 0.15, y0 + 0.86, q),
      color(i % 3 ? '#353a44' : '#4a4038'));
    batch.quad(p(s - 0.09, y0 + 0.88, q), p(s + 0.09, y0 + 0.88, q), p(s + 0.08, y0 + 1.12, q), p(s - 0.08, y0 + 1.12, q),
      color('#b89880'));
    batch.quad(p(s - 0.27, y0 + 1.2, q), p(s + 0.27, y0 + 1.2, q), p(s + 0.27, y0 + 1.3, q), p(s - 0.27, y0 + 1.3, q), C.blue);
  }
}

function board(batch, at) {
  const { at: [x, z], course } = layout.board, y = at(x, z), f = heading(x, z, course);
  for (const l of [-1.25, 1.25]) beam(batch, f(-0.05, y - 0.1, l), f(-0.05, y + 0.85, l), 0.16, 0.16, color('#eeeeea'));
  beam(batch, f(-0.06, y + 0.05, 0), f(-0.06, y + 0.5, 0), 0.4, 3.1, color('#eeeeea'));
  // white frame, red field, letters, red-orange chevron emblem
  const face = (l, h, d = 0) => f(0.06 + d, y + h, l);
  batch.quad(face(1.55, 0.8), face(-1.55, 0.8), face(-1.55, 3.05), face(1.55, 3.05), color('#f2f2f0'));
  batch.quad(face(1.45, 0.9, 0.01), face(-1.45, 0.9, 0.01), face(-1.45, 2.95, 0.01), face(1.45, 2.95, 0.01), C.red);
  batch.quad(f(-0.06, y + 0.8, 1.55), f(-0.06, y + 0.8, -1.55), f(-0.06, y + 3.05, -1.55), f(-0.06, y + 3.05, 1.55),
    color('#d7d6cf'));
  text(batch, (s, h) => face(s, 2.6 + h, 0.02), 'ГАЛЕРЕЯ', 0.035, C.white);
  text(batch, (s, h) => face(s, 2.3 + h, 0.02), 'ТРУДОВОЙ СЛАВЫ', 0.035, C.white);
  const orange = color('#e8792a'), dark = color('#8e1d1f');
  batch.quad(face(0.75, 2.05, 0.02), face(0.0, 1.55, 0.02), face(0.0, 1.05, 0.02), face(0.75, 1.55, 0.02), orange);
  batch.quad(face(0.0, 1.55, 0.02), face(-0.75, 2.05, 0.02), face(-0.75, 1.55, 0.02), face(0.0, 1.05, 0.02), dark);
  batch.quad(face(0.75, 2.2, 0.025), face(0.0, 1.7, 0.025), face(-0.75, 2.2, 0.025), face(0, 2.05, 0.025), color('#f4c050'));
}

function flags(batch, at) {
  const paints = [[C.white, C.blue, C.red], [C.red, C.red, C.red]];
  for (const [i, [x, z]] of layout.flags.entries()) {
    const y = at(x, z);
    beam(batch, [x, y - 0.1, z], [x, y + 8.2, z], 0.08, 0.08, color('#d8d8d4'));
    sphere(batch, x, y + 8.28, z, 0.07, color('#d8d8d4'), 6);
    const f = heading(x, z, 250);
    paints[i].forEach((paint, k) => {
      const top = y + 8.0 - k * 0.33, bottom = top - 0.33;
      const wave = s => 0.1 * Math.sin(s * 2.4);
      for (let j = 0; j < 3; j++) {
        const s0 = j * 0.5, s1 = s0 + 0.5;
        batch.quad(f(s0 + 0.05, bottom, wave(s0)), f(s1 + 0.05, bottom - 0.03 * j, wave(s1)),
          f(s1 + 0.05, top - 0.03 * j, wave(s1)), f(s0 + 0.05, top, wave(s0)), paint);
      }
    });
  }
}

function powerTower(batch, at) {
  const { at: [x, z], height: H, course } = layout.tower, y = at(x, z), f = heading(x, z, course), steel = C.steel;
  const half = h => 2.3 - 1.75 * Math.min(1, h / (H * 0.62)) - (h > H * 0.62 ? 0.1 : 0);
  const levels = [0, 4.2, 8.2, 11.8, H * 0.62, H * 0.74, H * 0.87, H];
  const corner = (h, i) => { const r = half(h), sx = i < 2 ? 1 : -1, sy = i % 3 ? 1 : -1; return f(sx * r, y + h, sy * r); };
  for (let k = 1; k < levels.length; k++) {
    const h0 = levels[k - 1], h1 = levels[k];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      beam(batch, corner(h0, i), corner(h1, i), 0.14, 0.14, steel);
      beam(batch, corner(h1, i), corner(h1, j), 0.07, 0.07, steel);
      beam(batch, corner(h0, i), corner(h1, j), 0.05, 0.05, steel);
      beam(batch, corner(h0, j), corner(h1, i), 0.05, 0.05, steel);
    }
  }
  // three cross arms (widest in the middle), insulator strings
  for (const [h, span] of [[H * 0.62, 3.4], [H * 0.74, 4.4], [H * 0.87, 2.8]]) {
    for (const s of [-1, 1]) {
      const root = half(h);
      beam(batch, f(root, y + h, s * root * 0.2), f(0, y + h, s * span), 0.1, 0.1, steel);
      beam(batch, f(-root, y + h, s * root * 0.2), f(0, y + h, s * span), 0.1, 0.1, steel);
      beam(batch, f(0, y + h + 1.0, s * root), f(0, y + h, s * span), 0.07, 0.07, steel);
      beam(batch, f(0, y + h - 0.05, s * (span - 0.2)), f(0, y + h - 1.4, s * (span - 0.2)), 0.12, 0.12, color('#7a7f7b'));
    }
  }
  beam(batch, f(0, y + H, 0), f(0, y + H + 1.6, 0), 0.1, 0.1, steel);
}

function railings(batch, at) {
  for (const line of layout.railings) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], k = Math.max(1, Math.round(dist(a, b) / 2.3));
      for (let j = 0; j < k; j++) {
        const p = lerp2(a, b, (j + 0.06) / k), r = lerp2(a, b, (j + 0.94) / k);
        const gp = at(...p) + 0.2, gr = at(...r) + 0.2;
        beam(batch, [p[0], gp, p[1]], [p[0], gp + 0.78, p[1]], 0.045, 0.045, C.black);
        beam(batch, [r[0], gr, r[1]], [r[0], gr + 0.78, r[1]], 0.045, 0.045, C.black);
        beam(batch, [p[0], gp + 0.8, p[1]], [r[0], gr + 0.8, r[1]], 0.045, 0.045, C.black);
        beam(batch, [p[0], gp + 0.38, p[1]], [r[0], gr + 0.38, r[1]], 0.03, 0.03, C.black);
      }
    }
  }
}

export function bench(batch, at, [x, z, course], lift = 0) {
  const y = at(x, z) + lift, f = heading(x, z, course), wood = color('#8a5d38'), legs = color('#3a3b3a');
  for (const l of [-0.75, 0.75]) {
    beam(batch, f(0.15, y, l), f(0.15, y + 0.42, l), 0.08, 0.08, legs);
    beam(batch, f(-0.2, y, l), f(-0.2, y + 0.85, l), 0.08, 0.08, legs);
  }
  for (const d of [-0.18, 0.0, 0.18]) beam(batch, f(d, y + 0.44, -0.95), f(d, y + 0.44, 0.95), 0.12, 0.04, wood);
  for (const h of [0.62, 0.78]) beam(batch, f(-0.24, y + h, -0.95), f(-0.24, y + h, 0.95), 0.03, 0.11, wood);
}

export function bin(batch, at, [x, z], paint = color('#2c5aa0'), lift = 0) {
  const y = at(x, z) + lift;
  shell(batch, x, z, y, y + 0.62, 0.2, 0.23, paint, 8);
  disc(batch, x, z, y + 0.62, 0.23, paint.clone().multiplyScalar(0.6), 8);
}

function zebra(batch, at) {
  const { at: [x, z], course, width, depth } = layout.zebra, f = heading(x, z, course);
  // stripes run along the road; the crossing spans the carriageway across it
  for (let l = -width / 2 + 0.25; l < width / 2; l += 1.0) {
    const corners = [f(-depth / 2, 0, l), f(depth / 2, 0, l), f(depth / 2, 0, l + 0.5), f(-depth / 2, 0, l + 0.5)];
    batch.quad(...corners.map(([px, , pz]) => [px, at(px, pz) + 0.078, pz]), C.white);
  }
  for (const s of [-1, 1]) {
    const [px, , pz] = f(s * (depth / 2 + 0.6), 0, s * (width / 2 + 0.8)), y = at(px, pz);
    beam(batch, [px, y, pz], [px, y + 2.6, pz], 0.07, 0.07, color('#9aa0a0'));
    const g = heading(px, pz, course + 90 * s);
    batch.quad(g(0.05, y + 2.3, -0.3), g(0.05, y + 2.3, 0.3), g(0.05, y + 2.9, 0.3), g(0.05, y + 2.9, -0.3), C.blue);
    batch.face(g(0.06, y + 2.38, -0.2), g(0.06, y + 2.38, 0.2), g(0.06, y + 2.8, 0), C.white);
  }
}

function busStop(batch, at, [x, z, course]) {
  const y = at(x, z), f = heading(x, z, course), frameGrey = color('#6f7579'), glassTone = color('#9fb3b8');
  for (const l of [-1.9, 1.9]) for (const d of [-0.7, 0.6]) beam(batch, f(d, y, l), f(d, y + 2.5, l), 0.08, 0.08, frameGrey);
  beam(batch, f(-0.1, y + 2.55, 0), f(-0.1, y + 2.55, 0.01), 1.9, 0.1, frameGrey);
  batch.quad(f(-0.9, y + 2.5, -2.05), f(0.85, y + 2.5, -2.05), f(0.85, y + 2.62, 2.05), f(-0.9, y + 2.62, 2.05), frameGrey);
  batch.quad(f(0.85, y + 2.5, -2.05), f(-0.9, y + 2.5, -2.05), f(-0.9, y + 2.5, 2.05), f(0.85, y + 2.5, 2.05), frameGrey);
  batch.quad(f(-0.7, y + 0.15, -1.9), f(-0.7, y + 0.15, 1.9), f(-0.7, y + 2.4, 1.9), f(-0.7, y + 2.4, -1.9), glassTone);
  for (const l of [-1.9, 1.9]) batch.quad(f(-0.7, y + 0.15, l), f(0.5, y + 0.15, l), f(0.5, y + 2.4, l), f(-0.7, y + 2.4, l), glassTone);
  beam(batch, f(-0.45, y + 0.45, -1.5), f(-0.45, y + 0.45, 1.5), 0.35, 0.06, color('#8a5d38'));
}

// ---------------------------------------------------------------- module
export function frontProfiles(architecture) {
  if (!architecture) return;
  for (const [id, profile] of Object.entries(layout.profiles ?? {})) architecture[id] = { ...architecture[id], ...profile };
  // заводоуправление: плоская кровля с парапетом (не вальма), без рекламы 2025 «РАБОТА ЕСТЬ!»
  const office = architecture['230581218'];
  if (office) {
    office.roofForm = 'flat';
    if (office.faces?.front?.signs) office.faces.front.signs = office.faces.front.signs.filter(([, , t]) => !/РАБОТА/.test(t));
  }
}

export const frontTrees = layout.trees.map(([x, z, h, kind], i) => [x, z, h, kind, i % 6]);

export { annulus, circle, drape, heading, hedge, inset, sphere, text, wall };

export function plantSquare(at, { Triangles, scene, material }) {
  const near = hallDetails(Triangles, scene, material, 'plant-square/detail');
  const meshes = [];
  const add = (draw, anchor, max = 900, shadows = false, name = 'plant-square', min = 0) => {
    const batch = new Triangles();
    draw(batch);
    if (!batch.position.length) return;
    const mesh = batch.mesh(material);
    mesh.name = name;
    mesh.castShadow = shadows;
    meshes.push({ mesh, anchor, min, max });
    scene.add(mesh);
  };
  const { center } = layout;
  add(batch => {
    plaza(batch, at);
    centralCircle(batch, near, at);
    for (const spec of layout.islands) island(batch, near, at, spec);
    zebra(batch, at);
  }, center, 1400);
  const detailRange = 350;
  for (const detailed of [true, false]) {
    add(batch => {
      monument(batch, at, detailed);
      const [mx, mz] = layout.monumentAt;
      for (const [x, z] of layout.lamps) {
        const course = Math.atan2(x - mx, mz - z) * 180 / Math.PI;
        bedLamp(batch, x, z, at(x, z) + L.bed, course, detailed);
      }
    }, layout.monumentAt, detailed ? detailRange : 1100, true,
    detailed ? 'plant-square/monument-near' : 'plant-square/monument-far', detailed ? 0 : detailRange);
  }
  add(batch => {
    for (const [i, [x, z]] of layout.parkLamps.entries()) lamp(batch, x, z, at(x, z) + 0.2, 77 + i * 3);
    gallery(batch, near, at);
    board(batch, at);
    flags(batch, at);
    powerTower(batch, at);
  }, center, 1100, true);
  add(batch => {
    for (const spec of layout.cars) car(batch, near, at, spec);
  }, center, Infinity, true);
  add(batch => {
    for (const line of layout.hedges) hedge(batch, line, at);
    drape(batch, [(() => {
      const [a, b] = layout.galleryWalk, { p } = frame(a, b), l = dist(a, b);
      return [p(0, 0, -0.9), p(l, 0, -0.9), p(l, 0, 0.9), p(0, 0, 0.9)].map(([x, , z]) => [x, z]);
    })()], 0.07, C.walk, at, 3);
    railings(batch, at);
    for (const spec of layout.stops) busStop(batch, at, spec);
  }, center, 700, true);
  near.add([center[0], 0, center[1] - 38], detail => {
    for (const spec of layout.benches) bench(detail, at, spec, 0.07);
    for (const p of layout.bins) bin(detail, at, p, color('#2c5aa0'), 0.07);
  });
  return {
    update(x, z) {
      for (const { mesh, anchor, min, max } of meshes) {
        const distance = dist([x, z], anchor);
        mesh.visible = distance >= min && distance < max;
      }
      near.update(x, z);
    },
  };
}
