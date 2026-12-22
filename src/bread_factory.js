// Чусовской хлебокомбинат (Севастопольская ул., 41А) — работающий комбинат 2005–2008 гг.
// Корпуса A–G и башни D, E строит фасадный генератор цехов (detailedHall), поверх — обшивка зала с севера,
// верхняя дверь башни E и четыре силоса муки с галереей на отметке её порога. Вокруг — проходная,
// ворота, заборы, АБК со столовой, гаражные ряды, стоянка и хлебные фургоны. Данные — bread_factory.json.
// Новые необязательные поля частей (parts[].style): infills — закладки окон { сторона: [[ряд, № окна, цвет]] },
// patches — пятна побелки { сторона: [[доля вдоль стены, y, ширина, высота, цвет]] }.
import * as THREE from 'three';
import { beam, disc, pipe, railing, shell } from './plant.js';
import { detailedHall, hallDetails, wallText } from './plant_halls.js';
import { frame, yardFence, yardGate } from './lyamino.js';
import { addVehicle } from './vehicles.js';
import layout from './bread_factory.json';

export const breadBuildingIds = new Set(layout.replaces);
// tree-free strips (the drive from the east gate)
export const breadClearings = layout.clearings ?? [];

const [dropWest, dropNorth, dropEast, dropSouth] = layout.westFenceDrop;
// OSM fences replaced by the drawn west entrance (the gate, the gatehouse and their fences).
export const keepBreadFence = ([, , , points]) => {
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i], z = points[i + 1];
    if (x < dropWest || x > dropEast || z < dropNorth || z > dropSouth) return true;
  }
  return false;
};

const TAU = Math.PI * 2;
const color = value => new THREE.Color(value);
const rubber = color('#2c2d2b'), steel = color('#5d605d'), glass = color('#3f4b50'), concrete = color('#a5a197');
const axis = layout.frame.angle;
const radians = THREE.MathUtils.degToRad(axis);
const U = [Math.sin(radians), -Math.cos(radians)], V = [-U[1], U[0]];
const [OX, OZ] = layout.frame.origin;
// Complex frame: s along U (east-north-east), q along V (south-south-east), metres from the hall's NW corner.
const plan = (s, q) => [OX + U[0] * s + V[0] * q, OZ + U[1] * s + V[1] * q];
const local = ([x, z]) => [(x - OX) * U[0] + (z - OZ) * U[1], (x - OX) * V[0] + (z - OZ) * V[1]];
const P = (s, q, y) => {
  const [x, z] = plan(s, q);
  return [x, y, z];
};
const pairs = flat => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const lift = (p, dy) => [p[0], p[1] + dy, p[2]];
const hash = n => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function quad(batch, at, u0, u1, y0, y1, fill, off) {
  batch.quad(at(u0, y0, off), at(u1, y0, off), at(u1, y1, off), at(u0, y1, off), fill);
}

// straight pipe runs with simple joints (pipe() smooths three and more points)
function run(batch, points, radius, fill, sides = 8) {
  for (let i = 1; i < points.length; i++) pipe(batch, [points[i - 1], points[i]], radius, fill, sides);
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y, z] = points[i];
    shell(batch, x, z, y - radius * 1.25, y + radius * 1.25, radius * 1.25, radius * 1.25, fill, sides);
  }
}

function partFrame(spec) {
  const [s0, s1] = spec.s, [q0, q1] = spec.q;
  const [x, z] = plan((s0 + s1) / 2, (q0 + q1) / 2);
  const alongV = spec.ridge === 'v';
  return { x, z, angle: axis + (alongV ? 90 : 0), length: alongV ? q1 - q0 : s1 - s0, width: alongV ? s1 - s0 : q1 - q0 };
}

// A wall of a detailedHall rectangle, parametrised like renderHall's edges (u from the edge start, outward offset).
function hallEdge(f, datum, side) {
  const t = THREE.MathUtils.degToRad(f.angle), ux = Math.sin(t), uz = -Math.cos(t);
  const L = f.length / 2, W = f.width / 2;
  const [a, b, n] = {
    'q-': [[-L, -W], [L, -W], [0, -1]], 's+': [[L, -W], [L, W], [1, 0]],
    'q+': [[L, W], [-L, W], [0, 1]], 's-': [[-L, W], [-L, -W], [-1, 0]],
  }[side];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return {
    length,
    at: (u, y, off = 0) => {
      const s = a[0] + d[0] * u + n[0] * off, q = a[1] + d[1] * u + n[1] * off;
      return [f.x + ux * s - uz * q, datum + y, f.z + uz * s + ux * q];
    },
  };
}

function windowRow(edge, [y, height, width, step]) {
  if (step <= 0 || edge.length < width + 2) return [];
  const n = Math.floor((edge.length - Math.max(2.4, width + 0.2)) / step) + 1;
  return Array.from({ length: n }, (_, i) => ({ mid: (edge.length - (n - 1) * step) / 2 + i * step, y, height, width }));
}

// Bricked-up and whitewashed window bays (seen on blocks C and F on the 2013 panoramas).
function infills(batch, near, f, datum, style) {
  for (const [side, list] of Object.entries(style.infills ?? {})) {
    const edge = hallEdge(f, datum, side);
    const rows = style.facades?.[side]?.windows ?? style.windowsBySide?.[side] ?? style.windows ?? [];
    for (const [row, index, paint] of list) {
      const spot = rows[row] && windowRow(edge, rows[row])[index];
      if (!spot) continue;
      const { mid, y, height, width } = spot, fill = color(paint);
      const left = mid - width / 2 - 0.06, right = mid + width / 2 + 0.06;
      quad(batch, edge.at, left, right, y - 0.06, y + height + 0.06, fill, 0.105);
      if (paint === '#d6d2c8') quad(batch, edge.at, mid - 0.55, mid + 0.55, y + 0.5, y + 1.75, color('#d8d6cf'), 0.112);
      near.add(edge.at(mid, y), batch => {
        const mortar = fill.clone().lerp(color('#c8c0b0'), 0.45);
        for (let h = y + 0.25; h < y + height; h += 0.27) quad(batch, edge.at, left, right, h, h + 0.02, mortar, 0.11);
        if (paint === '#d6d2c8') {
          quad(batch, edge.at, mid - 0.49, mid + 0.49, y + 0.56, y + 1.69, glass, 0.118);
          quad(batch, edge.at, mid - 0.02, mid + 0.02, y + 0.56, y + 1.69, color('#e4e2dc'), 0.122);
        }
      });
    }
  }
  for (const [side, list] of Object.entries(style.patches ?? {})) {
    const edge = hallEdge(f, datum, side);
    for (const [at, y, width, height, paint] of list) {
      const mid = at * edge.length;
      quad(batch, edge.at, mid - width / 2, mid + width / 2, y, y + height, color(paint), 0.07);
    }
  }
}

function drawPart(batch, at, details, collision, spec) {
  const f = partFrame(spec);
  const datum = at(f.x, f.z);
  const [s0, s1] = spec.s, [q0, q1] = spec.q;
  collision.insert([[plan(s0, q0), plan(s1, q0), plan(s1, q1), plan(s0, q1)]]);
  detailedHall(batch, batch, {
    id: `bread-${spec.id}`, ...f, height: spec.height, kind: 'hall', gates: [], ladders: [], annexes: [],
    ribbons: [], damage: 0.006, ...spec.style,
  }, datum, at, details);
  infills(batch, details, f, datum, spec.style);
  return datum;
}

// Profiled-sheet cladding of the hall's street front (2013): yellow fields with windows, brown pilaster strips
// and brown entrance vestibules.
function northCladding(batch, near, at, spec, datum, c) {
  const [s0, s1] = spec.s, q = spec.q[0], top = spec.height - 0.2;
  const yellow = color(c.yellow), brown = color(c.brown), frameFill = color(c.frame), pane = color(c.glass);
  const face = (s, y, off = 0) => P(s, q - off, datum + y);
  const toe = s => at(...plan(s, q)) - datum - 0.22;
  const panel = (target, a, b, y0, y1, fill, off) => target.quad(face(a, y0 ?? toe(a), off), face(b, y0 ?? toe(b), off),
    face(b, y1, off), face(a, y1, off), fill);
  const half = c.stripe / 2, pitch = c.pitch;
  for (let k = 0; k <= c.fields.length; k++) {
    const mid = s0 + k * pitch;
    panel(batch, Math.max(s0 - 0.06, mid - half), Math.min(s1 + 0.06, mid + half), null, top, brown, 0.075);
  }
  for (const [k, kind] of c.fields.entries()) {
    const a = s0 + k * pitch + half, b = s0 + (k + 1) * pitch - half, mid = (a + b) / 2;
    const fill = yellow.clone().multiplyScalar(0.96 + hash(k) * 0.07);
    panel(batch, a, b, null, top, fill, 0.06);
    if (kind === 'w') {
      const { bottom, top: head, width, sashes } = c.window, l = mid - width / 2, r = mid + width / 2;
      panel(batch, l - 0.08, r + 0.08, bottom - 0.08, head + 0.08, frameFill, 0.075);
      const step = width / sashes;
      for (let i = 0; i < sashes; i++) {
        panel(batch, l + i * step + 0.07, l + (i + 1) * step - 0.07, bottom + 0.08, head - 0.08,
          pane.clone().multiplyScalar(0.88 + hash(k * 7 + i) * 0.28), 0.085);
      }
      panel(batch, l - 0.14, r + 0.14, bottom - 0.16, bottom - 0.06, brown, 0.13);
      near.add(face(mid, bottom), target => {
        for (let i = 0; i < sashes; i++) {
          const x = l + (i + 0.5) * step;
          panel(target, x - 0.025, x + 0.025, bottom + 0.1, head - 0.1, frameFill, 0.092);
        }
        panel(target, l + 0.07, r - 0.07, bottom + 0.62, bottom + 0.68, frameFill, 0.092);
      });
    }
    if (kind === 'd') {
      const t = c.tambour, l = mid - t.width / 2, r = mid + t.width / 2, depth = t.depth, h = t.height;
      panel(batch, a, b, null, h + 0.25, brown, 0.07);
      // vestibule box with a flat roof, a steel door and a concrete step
      const g = Math.min(toe(l), toe(r)), side = brown.clone().multiplyScalar(0.85);
      batch.quad(face(l, g, depth), face(r, g, depth), face(r, h, depth), face(l, h, depth), brown);
      batch.quad(face(l, g, 0.07), face(l, g, depth), face(l, h, depth), face(l, h, 0.07), side);
      batch.quad(face(r, g, 0.07), face(r, g, depth), face(r, h, depth), face(r, h, 0.07), side);
      batch.quad(face(l - 0.1, h, 0.07), face(r + 0.1, h, 0.07), face(r + 0.1, h, depth + 0.12), face(l - 0.1, h, depth + 0.12),
        color('#3c3631'));
      // yellow flashing on the vestibule corners and along its canopy (photo WPS7GtvW)
      for (const e of [l, r]) panel(batch, e - 0.07, e + 0.07, g, h, yellow, depth + 0.01);
      panel(batch, l - 0.1, r + 0.1, h - 0.12, h, yellow, depth + 0.13);
      const [dw, dh] = t.door;
      const floor = at(...plan(mid, q - depth)) - datum;
      panel(batch, mid - dw / 2 - 0.07, mid + dw / 2 + 0.07, floor, floor + dh + 0.07, color('#2f2925'), depth + 0.02);
      panel(batch, mid - dw / 2, mid + dw / 2, floor + 0.02, floor + dh, color('#6a3f31'), depth + 0.035);
      batch.quad(face(mid - dw, floor + 0.03, depth), face(mid + dw, floor + 0.03, depth),
        face(mid + dw, floor + 0.03, depth + 1.1), face(mid - dw, floor + 0.03, depth + 1.1), concrete);
    }
  }
  // ribs of the profiled sheet
  near.add(face((s0 + s1) / 2, 4), target => {
    const shade = yellow.clone().multiplyScalar(0.8), crown = yellow.clone().multiplyScalar(1.16);
    const brownRib = brown.clone().multiplyScalar(0.72);
    for (let s = s0 + 0.12; s < s1 - 0.1; s += 0.36) {
      const stripe = Math.abs(s - (s0 + Math.round((s - s0) / pitch) * pitch)) < half;
      const kind = c.fields[Math.min(c.fields.length - 1, Math.max(0, Math.floor((s - s0) / pitch)))];
      if (stripe) {
        panel(target, s, s + 0.05, null, top, brownRib, 0.083);
        continue;
      }
      const low = kind === 'd' ? c.tambour.height + 0.25 : null;
      const segments = kind === 'w' && Math.abs(s - (s0 + (Math.floor((s - s0) / pitch) + 0.5) * pitch)) < c.window.width / 2 + 0.1
        ? [[low, c.window.bottom - 0.1], [c.window.top + 0.1, top]] : [[low, top]];
      for (const [y0, y1] of segments) {
        panel(target, s, s + 0.06, y0, y1, shade, 0.066);
        panel(target, s + 0.06, s + 0.1, y0, y1, crown, 0.068);
      }
    }
  });
}

// Upper door of tower E onto the silo gallery and the other openings of its south face.
function towerOpenings(batch, near, datums) {
  const plaster = color('#d8d2c5'), dark = color('#1d1f1e');
  const south = (part, s, y, off) => {
    const spec = layout.parts.find(p => p.id === part);
    return P(s, spec.q[1] + off, datums[part] + y);
  };
  const box = (s, y0, y1, width, off, fill) => batch.quad(south('E', s - width / 2, y0, off), south('E', s + width / 2, y0, off),
    south('E', s + width / 2, y1, off), south('E', s - width / 2, y1, off), fill);
  const d = layout.door, top = d.sill + d.height;
  box(d.s, d.sill - 0.18, top + d.frame, d.width + 2 * d.frame, 0.045, plaster);
  box(d.s, d.sill, top, d.width, 0.06, dark);
  // frame reveals and a concrete sill slab
  for (const side of [-1, 1]) {
    const s = d.s + side * (d.width / 2 + d.frame);
    batch.quad(south('E', s, d.sill - 0.18, 0), south('E', s, d.sill - 0.18, 0.045),
      south('E', s, top + d.frame, 0.045), south('E', s, top + d.frame, 0), plaster.clone().multiplyScalar(0.86));
  }
  beam(batch, south('E', d.s - d.width / 2 - 0.25, d.sill - 0.08, 0.09), south('E', d.s + d.width / 2 + 0.25, d.sill - 0.08, 0.09),
    0.2, 0.16, concrete);
  beam(batch, south('E', d.s - d.width / 2 - 0.3, top + d.frame + 0.08, 0.06), south('E', d.s + d.width / 2 + 0.3, top + d.frame + 0.08, 0.06),
    0.14, 0.16, concrete);
  for (const o of layout.towerOpenings) {
    const y0 = o.bottom, y1 = o.bottom + o.height;
    box(o.s, y0 - 0.12, y1 + 0.12, o.width + 0.24, 0.04, plaster);
    if (o.kind === 'void') box(o.s, y0, y1, o.width, 0.05, dark);
    if (o.kind === 'door') box(o.s, y0 + 0.02, y1, o.width, 0.05, color('#5a3528'));
    if (o.kind === 'window') {
      box(o.s, y0, y1, o.width, 0.05, color('#e2ded4'));
      box(o.s, y0 + 0.07, y1 - 0.07, o.width - 0.14, 0.06, glass);
    }
    if (o.kind === 'louver') {
      box(o.s, y0, y1, o.width, 0.05, dark);
      near.add(south('E', o.s, y0, 0), target => {
        for (let y = y0 + 0.08; y < y1 - 0.05; y += 0.16) {
          target.quad(south('E', o.s - o.width / 2, y, 0.06), south('E', o.s + o.width / 2, y, 0.06),
            south('E', o.s + o.width / 2, y + 0.09, 0.12), south('E', o.s - o.width / 2, y + 0.09, 0.12), color('#7d7f7a'));
        }
      });
    }
  }
}

// Four ХЕ-160А type flour silos along the south face of tower E, a gallery at the door sill, the ladder,
// the pneumatic filling line from the truck connection and the discharge conveyor into the tower.
function silos(batch, near, collision, at, datum) {
  const spec = layout.silos, R = spec.radius, n = 22;
  const silver = color(spec.shell), rust = color(spec.rust), dark = color(spec.steel), rail = color(spec.rail);
  const centers = spec.centers.map(local);
  const roofAt = r => datum + spec.top + (spec.crown - spec.top) * Math.max(0, 1 - r / R);
  const g = spec.gallery, level = datum + g.level;
  const tilt = Math.atan2(U[1], U[0]);
  const ring = (x, z, r, k, count) => [x + Math.cos(tilt + k / count * TAU) * r, z + Math.sin(tilt + k / count * TAU) * r];
  const qMid = (centers.reduce((sum, [, q]) => sum + q, 0)) / centers.length;
  // common foundation slab
  const slabGround = Math.min(...centers.map(([s, q]) => at(...plan(s, q))));
  beam(batch, P(centers.at(-1)[0] - R - 0.25, qMid, (slabGround + datum + 0.15) / 2 - 0.2),
    P(centers[0][0] + R + 0.25, qMid, (slabGround + datum + 0.15) / 2 - 0.2), 2 * R + 0.3, datum - slabGround + 0.75, concrete);
  for (const [i, [s, q]] of centers.entries()) {
    const [x, z] = plan(s, q);
    const tint = silver.clone().multiplyScalar([1, 0.955, 1.03, 0.985][i % 4]);
    const footprint = Array.from({ length: 16 }, (_, k) => ring(x, z, R, k, 16));
    collision.insert([footprint]);
    // legs and ring girder
    for (let k = 0; k < 4; k++) {
      const [lx, lz] = ring(x, z, R * 0.9, k + 0.5, 4);
      beam(batch, [lx, datum - 0.1, lz], [lx, datum + spec.cone + 0.25, lz], 0.17, 0.17, dark);
    }
    shell(batch, x, z, datum + spec.cone - 0.12, datum + spec.cone + 0.12, R + 0.05, R + 0.05, dark, n);
    shell(batch, x, z, datum + spec.legs, datum + spec.cone, spec.outlet, R, tint.clone().multiplyScalar(0.86), n);
    // cylinder in welded courses with a slight change of tone
    const courses = 6, span = (spec.top - spec.cone) / courses;
    for (let k = 0; k < courses; k++) {
      const tone = tint.clone().multiplyScalar(k % 2 ? 0.975 : 1.012);
      shell(batch, x, z, datum + spec.cone + k * span, datum + spec.cone + (k + 1) * span, R, R, tone, n);
    }
    shell(batch, x, z, datum + spec.top - 0.08, datum + spec.top + 0.06, R + 0.045, R + 0.045, dark, n);
    shell(batch, x, z, datum + spec.top + 0.05, datum + spec.crown, R + 0.04, 0.34, tint.clone().multiplyScalar(0.92), n);
    disc(batch, x, z, datum + spec.crown, 0.34, tint.clone().multiplyScalar(0.92), 10);
    // bag filter and level gauge on the roof
    const [fx, fz] = plan(s, q + 1.0), fy = roofAt(1.0);
    shell(batch, fx, fz, fy - 0.05, fy + 1.05, 0.3, 0.3, silver.clone().multiplyScalar(0.9), 10);
    shell(batch, fx, fz, fy + 1.05, fy + 1.3, 0.33, 0.08, dark, 10);
    const [gx, gz] = plan(s + 0.7, q + 0.35);
    shell(batch, gx, gz, roofAt(0.79) - 0.05, roofAt(0.79) + 0.42, 0.08, 0.08, dark, 6);
    near.add([x, datum + 7, z], target => {
      // seams, rust streaks, outlet feeder and bracing
      for (let y = datum + spec.cone + span; y < datum + spec.top - 0.2; y += span) {
        shell(target, x, z, y - 0.025, y + 0.025, R + 0.012, R + 0.012, tint.clone().multiplyScalar(0.8), n);
      }
      for (let k = 0; k < 9; k++) {
        const a = tilt + (k + hash(i * 13 + k) * 0.8) / 9 * TAU, w = 0.035 + hash(i * 31 + k) * 0.05;
        const y0 = datum + spec.top - 0.12 - hash(i * 7 + k) * 2.5, y1 = y0 - 1.2 - hash(i * 17 + k) * 4.8;
        const at2 = (t, y, r = R + 0.014) => [x + Math.cos(a + t) * r, y, z + Math.sin(a + t) * r];
        const streak = rust.clone().lerp(tint, 0.3 + hash(k + i) * 0.35);
        target.quad(at2(-w / R, y0), at2(w / R, y0), at2(w * 0.25 / R, y1), at2(-w * 0.25 / R, y1), streak);
      }
      for (let k = 0; k < 7; k++) {
        const a = tilt + hash(i * 5 + k * 3) * TAU, y0 = datum + spec.cone + 0.1 + hash(i + k * 9) * 1.4;
        const at2 = (t, y) => [x + Math.cos(a + t) * (R + 0.014), y, z + Math.sin(a + t) * (R + 0.014)];
        target.quad(at2(-0.03, y0), at2(0.03, y0), at2(0.012, y0 - 0.6 - hash(k) * 0.9),
          at2(-0.012, y0 - 0.6 - hash(k) * 0.9), rust.clone().lerp(tint, 0.45));
      }
      shell(target, x, z, datum + spec.legs - 0.42, datum + spec.legs + 0.02, spec.outlet * 0.7, spec.outlet * 0.7, dark, 8);
      const feeder = P(s, q, datum + spec.legs - 0.62);
      beam(target, lift(feeder, -0.18), lift(feeder, 0.18), 0.42, 0.36, color('#5f6a6c'));
      for (let k = 0; k < 4; k++) {
        const [ax, az] = ring(x, z, R * 0.9, k + 0.5, 4), [bx, bz] = ring(x, z, R * 0.9, k + 1.5, 4);
        beam(target, [ax, datum + 0.35, az], [bx, datum + spec.cone - 0.25, bz], 0.05, 0.05, dark);
        beam(target, [bx, datum + 0.35, bz], [ax, datum + spec.cone - 0.25, az], 0.05, 0.05, dark);
        beam(target, [ax, datum + 0.3, az], [bx, datum + 0.3, bz], 0.09, 0.09, dark);
      }
      // filling branch from the gallery line into the roof
      run(target, [P(s, g.q[1] + 0.45, level + 0.35), P(s, g.q[1] + 0.45, roofAt(0.6) + 0.04)], spec.pipe, dark);
      shell(target, ...plan(s - 0.45, q), roofAt(0.45) - 0.02, roofAt(0.45) + 0.18, 0.28, 0.28, dark, 8);
    });
  }
  // gallery: grating deck at the door sill over the crowns, landing to the door, supports and railings
  const towerFace = layout.parts.find(p => p.id === 'E').q[1] + 0.04;
  const grating = color('#5b5650');
  const deckY = level - 0.07, [gs0, gs1] = g.s, [gq0, gq1] = g.q, [ls0, ls1] = g.landing;
  beam(batch, P(gs0, (gq0 + gq1) / 2, deckY), P(gs1, (gq0 + gq1) / 2, deckY), gq1 - gq0, 0.14, grating);
  beam(batch, P((ls0 + ls1) / 2, towerFace, deckY), P((ls0 + ls1) / 2, gq0, deckY), ls1 - ls0, 0.14, grating);
  for (const q of [gq0, gq1]) beam(batch, P(gs0, q, level - 0.2), P(gs1, q, level - 0.2), 0.1, 0.2, rail);
  for (const [s] of centers) {
    for (const q of [gq0 + 0.08, gq1 - 0.08]) {
      const r = Math.abs(q - qMid);
      for (const ds of [-0.75, 0.75]) beam(batch, P(s + ds, q, roofAt(Math.hypot(r, ds)) - 0.02), P(s + ds, q, level - 0.14), 0.08, 0.08, rail);
    }
  }
  railing(batch, [P(gs0, gq1, level), P(gs1, gq1, level)], rail);
  railing(batch, [P(gs1, gq0, level), P(ls1, gq0, level), P(ls1, towerFace + 0.06, level)], rail);
  railing(batch, [P(ls0, towerFace + 0.06, level), P(ls0, gq0, level), P(gs0, gq0, level), P(gs0, gq1, level)], rail);
  // caged ladder up the east silo to the east end of the gallery
  const [es, eq] = centers[0], ls = es + R + 0.2;
  const bottom = datum + 2.5, ladderTop = level + 1.05;
  for (const dq of [-0.24, 0.24]) beam(batch, P(ls, eq + dq, bottom), P(ls, eq + dq, ladderTop), 0.06, 0.06, rail);
  near.add(P(ls, eq, level), target => {
    for (let y = bottom + 0.15; y < level; y += 0.3) beam(target, P(ls, eq - 0.24, y), P(ls, eq + 0.24, y), 0.028, 0.028, rail);
    for (let y = bottom + 0.4; y < level; y += 2.2) beam(target, P(ls, eq, y), P(es + R - 0.02, eq, y), 0.05, 0.05, rail);
    const hoop = Array.from({ length: 7 }, (_, k) => {
      const a = -Math.PI / 2 + k / 6 * Math.PI;
      return [0.05 + Math.cos(a) * 0.4, Math.sin(a) * 0.38];
    });
    for (let y = bottom + 2.1; y <= level + 0.95; y += 1.0) {
      for (let k = 1; k < hoop.length; k++) {
        beam(target, P(ls + hoop[k - 1][0], eq + hoop[k - 1][1], y), P(ls + hoop[k][0], eq + hoop[k][1], y), 0.035, 0.035, rail);
      }
    }
    for (const k of [1, 3, 5]) {
      beam(target, P(ls + hoop[k][0], eq + hoop[k][1], bottom + 2.1), P(ls + hoop[k][0], eq + hoop[k][1], level + 0.95), 0.03, 0.03, rail);
    }
  });
  // pneumatic filling line Ø114 from the truck connection at the east end, along the gallery
  const [rs, rq] = spec.receiver, line = level + 0.35;
  const rg = at(...plan(rs, rq));
  beam(batch, P(rs, rq, rg + 0.75), P(rs, rq, rg + 1.35), 0.62, 0.42, color('#6a7475'));
  beam(batch, P(rs, rq, rg - 0.1), P(rs, rq, rg + 0.6), 0.1, 0.1, dark);
  run(batch, [P(rs, rq, rg + 1.3), P(rs, rq, line), P(rs - 0.4, gq1 + 0.45, line), P(centers.at(-1)[0] - 0.3, gq1 + 0.45, line)],
    spec.pipe, dark);
  pipe(batch, [P(rs, rq, rg + 1.0), P(rs + 0.45, rq, rg + 1.0)], 0.07, dark, 8, true);
  // discharge: feeders under the cones into a screw conveyor and up into tower E
  const conveyorY = datum + 1.25, west = centers.at(-1)[0] - 0.35;
  run(batch, [P(centers[0][0] + 0.4, qMid, conveyorY), P(west, qMid, conveyorY), P(west, towerFace + 0.35, conveyorY),
    P(west, towerFace + 0.35, datum + 2.5), P(west, towerFace - 0.05, datum + 2.5)], 0.15, color('#6a7072'));
  for (const [s, q] of centers) run(batch, [P(s, q, datum + spec.legs - 0.75), P(s, q, conveyorY + 0.1)], 0.1, color('#6a7072'));
}

function ovenStacks(batch, near, datums) {
  const stacks = layout.ovenStacks, part = layout.parts.find(p => p.id === stacks.part);
  const roof = datums[part.id] + part.height, soot = color('#3a3a38'), zinc = color('#8e9396');
  for (const [i, s] of stacks.s.entries()) {
    const [x, z] = plan(s, stacks.q + (i % 2) * 1.6), r = stacks.radius, top = roof + stacks.rise + (i % 3) * 0.4;
    shell(batch, x, z, roof - 0.1, roof + 0.55, r + 0.35, r + 0.08, steel, 10);
    shell(batch, x, z, roof + 0.4, top, r, r * 0.92, i % 2 ? soot : zinc.clone().multiplyScalar(0.8), 10);
    shell(batch, x, z, top + 0.32, top + 0.62, r * 2.3, 0.06, soot, 10);
    near.add([x, top, z], target => {
      for (let k = 0; k < 3; k++) {
        const a = k / 3 * TAU;
        beam(target, [x + Math.cos(a) * r * 0.9, top - 0.05, z + Math.sin(a) * r * 0.9],
          [x + Math.cos(a) * r * 1.9, top + 0.36, z + Math.sin(a) * r * 1.9], 0.04, 0.04, soot);
        const anchor = [x + Math.cos(a + 0.5) * 3.2, roof + 0.05, z + Math.sin(a + 0.5) * 3.2];
        beam(target, [x, top - 1.4, z], anchor, 0.018, 0.018, steel);
      }
      shell(target, x, z, roof + 1.6, roof + 1.72, r + 0.03, r + 0.03, soot, 10);
    });
  }
  const deflect = layout.deflectors, roofPart = layout.parts.find(p => p.id === deflect.part);
  const y = datums[roofPart.id] + roofPart.height;
  for (const [s, q] of deflect.points) {
    const [x, z] = plan(s, q);
    shell(batch, x, z, y - 0.05, y + 1.1, 0.24, 0.24, zinc, 8);
    shell(batch, x, z, y + 1.1, y + 1.65, 0.46, 0.46, zinc.clone().multiplyScalar(1.08), 10);
    shell(batch, x, z, y + 1.72, y + 1.98, 0.5, 0.05, zinc.clone().multiplyScalar(0.9), 10);
  }
}

function sitePipes(batch, near, datums) {
  const gas = layout.gasPipe, yellow = color(gas.color), base = datums.C1;
  const points = gas.points.map(([s, q]) => P(s, q, base + gas.height));
  run(batch, points, 0.065, yellow, 8);
  near.add(points[0], target => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]], length = Math.hypot(b[0] - a[0], b[2] - a[2]);
      for (let t = 0; t <= length; t += 3) {
        const p = a.map((v, k) => v + (b[k] - v) * t / Math.max(length, 1e-6));
        beam(target, lift(p, -0.08), lift(p, -0.5), 0.05, 0.05, yellow);
      }
    }
  });
  for (const spec of layout.roofPipes) {
    const B = layout.parts.find(p => p.id === 'B'), roof = datums.B + B.height + spec.lift;
    const pts = spec.points.map(([s, q]) => P(s, q, roof));
    run(batch, pts.slice(0, 2), spec.radius, steel, 8);
    for (let t = 0; t <= 1.0001; t += 0.125) {
      const p = pts[0].map((v, k) => v + (pts[1][k] - v) * t);
      beam(batch, lift(p, -0.1), lift(p, -spec.lift - 0.05), 0.08, 0.08, steel);
    }
  }
}

function dock(batch, near, at, datums) {
  const d = layout.dock, part = layout.parts.find(p => p.id === d.part);
  const s0 = part.s[1], s1 = s0 + d.depth, [q0, q1] = d.q, y = datums[part.id] + d.height;
  const g = Math.min(at(...plan(s1, q0)), at(...plan(s1, q1))) - 0.2;
  beam(batch, P((s0 + s1) / 2, q0, (y + g) / 2), P((s0 + s1) / 2, q1, (y + g) / 2), d.depth, y - g, concrete);
  beam(batch, P(s1 + 0.04, q0, y - 0.25), P(s1 + 0.04, q1, y - 0.25), 0.1, 0.3, color('#3c3a37'));
  for (let k = 0; k < 4; k++) {
    const h = y - (k + 1) * (y - g - 0.2) / 4.5;
    beam(batch, P((s0 + s1) / 2, q1 + 0.15 + k * 0.3, (h + g) / 2), P((s0 + s1) / 2, q1 + 0.45 + k * 0.3, (h + g) / 2), d.depth, h - g, concrete);
  }
  const roof = datums[part.id] + d.canopy;
  batch.quad(P(s0, q0 - 0.3, roof + 0.25), P(s0, q1 + 0.3, roof + 0.25), P(s1 + 0.4, q1 + 0.3, roof), P(s1 + 0.4, q0 - 0.3, roof),
    color('#5e5f5b'));
  near.add(P(s1, (q0 + q1) / 2, y), target => {
    for (let q = q0; q <= q1 + 0.01; q += (q1 - q0) / 3) beam(target, P(s0, q, roof - 0.6), P(s1 + 0.3, q, roof - 0.02), 0.08, 0.08, steel);
    railing(target, [P(s0 + 0.15, q0, y), P(s1 - 0.1, q0, y)], steel);
  });
}

function gasCabinet(batch, near, at) {
  const c = layout.gasCabinet, yellow = color(c.color);
  const [x, z] = plan(c.s, c.q), g = at(x, z);
  const p = frame([x, z], axis, g);
  beam(batch, p(-0.75, 0, 0.9), p(0.75, 0, 0.9), 1.0, 1.8, yellow);
  beam(batch, p(-0.82, 0, 1.86), p(0.82, 0, 1.86), 1.12, 0.1, yellow.clone().multiplyScalar(0.8));
  near.add([x, g, z], target => {
    const corners = [[-1.9, -1.3], [1.9, -1.3], [1.9, 1.3], [-1.9, 1.3]];
    const ring = corners.map(([s, q]) => p(s, q, 0));
    for (let k = 0; k < 4; k++) {
      const a = ring[k], b = ring[(k + 1) % 4];
      beam(target, lift(a, 0.05), lift(b, 0.05), 0.04, 0.04, yellow);
      beam(target, lift(a, 1.5), lift(b, 1.5), 0.04, 0.04, yellow);
      beam(target, a, lift(a, 1.52), 0.05, 0.05, yellow);
      for (let t = 0.1; t < 1; t += 0.1) {
        const m = a.map((v, j) => v + (b[j] - v) * t);
        beam(target, lift(m, 0.05), lift(m, 1.5), 0.012, 0.012, yellow);
      }
    }
    const s = c.s - 1.2;
    run(target, [p(-0.75, 0, 0.6), P(s, c.q, g + 0.6), P(s, -0.25, g + 0.6), P(s, -0.25, g + 3.2)], 0.05, yellow, 6);
  });
}

function brickFence(batch, near, at, { points, height, color: paint }) {
  const fill = color(paint), cap = fill.clone().multiplyScalar(0.86);
  for (let i = 1; i < points.length; i++) {
    const [x0, z0] = points[i - 1], [x1, z1] = points[i], length = Math.hypot(x1 - x0, z1 - z0);
    const count = Math.max(1, Math.round(length / 3));
    for (let k = 0; k < count; k++) {
      const a = [x0 + (x1 - x0) * k / count, z0 + (z1 - z0) * k / count];
      const b = [x0 + (x1 - x0) * (k + 1) / count, z0 + (z1 - z0) * (k + 1) / count];
      const ga = at(...a), gb = at(...b), base = Math.min(ga, gb) - 0.25, top = Math.max(ga, gb) + height;
      beam(batch, [a[0], (base + top) / 2, a[1]], [b[0], (base + top) / 2, b[1]], 0.26, top - base, fill.clone().multiplyScalar(0.95 + hash(k + i * 7) * 0.08));
      beam(batch, [a[0], top + 0.05, a[1]], [b[0], top + 0.05, b[1]], 0.34, 0.1, cap);
      const post = [a[0], ga - 0.2, a[1]];
      beam(batch, post, [a[0], top + 0.18, a[1]], 0.42, 0.42, fill.clone().multiplyScalar(0.9));
    }
    const [ex, ez] = points.at(-1), ge = at(ex, ez);
    beam(batch, [ex, ge - 0.2, ez], [ex, ge + height + 0.18, ez], 0.42, 0.42, fill.clone().multiplyScalar(0.9));
  }
  near.add([points[0][0], at(...points[0]), points[0][1]], target => {
    for (let i = 1; i < points.length; i++) {
      const [x0, z0] = points[i - 1], [x1, z1] = points[i], length = Math.hypot(x1 - x0, z1 - z0);
      const ux = (x1 - x0) / length, uz = (z1 - z0) / length;
      for (let t = 0.4; t < length - 0.5; t += 0.55) {
        const x = x0 + ux * t, z = z0 + uz * t, g = at(x, z);
        for (const side of [-0.136, 0.136]) {
          for (let y = 0.2; y < height - 0.1; y += 0.31) {
            if (hash(t * 13 + y * 7 + side) > 0.3) continue;
            const p = (u, h) => [x + ux * u - uz * side, g + y + h, z + uz * u + ux * side];
            target.quad(p(0, 0), p(0.25, 0), p(0.25, 0.07), p(0, 0.07), cap);
          }
        }
      }
    }
  });
}

function sheetFence(batch, at, { points, height, color: paint }) {
  const fill = color(paint);
  for (let i = 1; i < points.length; i++) {
    const [x0, z0] = points[i - 1], [x1, z1] = points[i];
    const g0 = at(x0, z0), g1 = at(x1, z1);
    batch.quad([x0, g0 - 0.15, z0], [x1, g1 - 0.15, z1], [x1, g1 + height, z1], [x0, g0 + height, z0], fill);
    for (const [x, z, g] of [[x0, z0, g0], [x1, z1, g1]]) beam(batch, [x, g - 0.2, z], [x, g + height + 0.05, z], 0.12, 0.12, steel);
  }
}

function westGate(batch, near, at) {
  const { span: [a, b], height, color: paint } = layout.westGate, fill = color(paint);
  yardGate(batch, at, { span: [a, b], height: 2.15, open: 0.12, color: paint });
  const ga = at(...a), gb = at(...b), top = Math.max(ga, gb) + height;
  for (const [[x, z], g] of [[a, ga], [b, gb]]) pipe(batch, [[x, g - 0.3, z], [x, top + 0.1, z]], 0.11, fill, 10, true);
  pipe(batch, [[a[0], top, a[1]], [b[0], top, b[1]]], 0.1, fill, 10, true);
  pipe(batch, [[a[0], top - 0.75, a[1]], [b[0], top - 0.75, b[1]]], 0.07, fill, 8, true);
  near.add([a[0], top, a[1]], target => {
    const n = 6;
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n;
      const p0 = [a[0] + (b[0] - a[0]) * t0, top - 0.75, a[1] + (b[1] - a[1]) * t0];
      const p1 = [a[0] + (b[0] - a[0]) * t1, top, a[1] + (b[1] - a[1]) * t1];
      beam(target, k % 2 ? lift(p0, 0.75) : p0, k % 2 ? lift(p1, -0.75) : p1, 0.04, 0.04, fill);
    }
  });
}

// Garage rows: OSM footprints at one storey, boxes with steel doors on the given sides, flat felt roofs.
function garages(batch, near, collision, at, buildings) {
  const byId = new Map(buildings.map(building => [String(building[3]), building]));
  const walls = ['#cfcac0', '#9a5544', '#b7b3a8', '#a65f47', '#d6d2c9', '#9d9b94'].map(color);
  const doors = ['#5a6a5e', '#6b4636', '#4f5e6b', '#7a7a72', '#5e4a3a', '#61705f', '#8a5a3c'].map(color);
  const felt = color('#4c4b47'), lintel = color('#8e8c85');
  for (const [index, spec] of layout.garages.entries()) {
    const building = byId.get(spec.id);
    if (!building) continue;
    const ring = pairs(building[2][0]);
    collision.insert([ring]);
    let area = 0;
    for (let i = 0; i < ring.length; i++) {
      const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % ring.length];
      area += x0 * z1 - x1 * z0;
    }
    const sign = Math.sign(area);
    const grade = ring.map(p => at(...p));
    const tops = grade.map(g => g + spec.height);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length, [x0, z0] = ring[i], [x1, z1] = ring[j];
      const length = Math.hypot(x1 - x0, z1 - z0);
      if (length < 0.05) continue;
      // outward normal (x east, z south)
      const nx = (z1 - z0) / length * sign, nz = -(x1 - x0) / length * sign;
      const along = t => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
      const roofY = t => tops[i] + (tops[j] - tops[i]) * t;
      const front = length > 4.5 && spec.doors.some(([dx, dz]) => dx * nx + dz * nz > 0.75);
      const count = front ? Math.max(1, Math.floor(length / 3.6)) : 1;
      for (let k = 0; k < count; k++) {
        const t0 = k / count, t1 = (k + 1) / count, [ax, az] = along(t0), [bx, bz] = along(t1);
        const tone = walls[Math.floor(hash(index * 31 + i * 7 + k) * walls.length)];
        const fill = spec.wall ? color(spec.wall).multiplyScalar(0.94 + hash(i * 3 + k) * 0.1) : front ? tone
          : walls[(index + i) % 3 === 0 ? 0 : 2];
        batch.quad([ax, at(ax, az) - 0.25, az], [bx, at(bx, bz) - 0.25, bz], [bx, roofY(t1), bz], [ax, roofY(t0), az], fill);
        if (spec.band) {
          const n = 0.05;
          batch.quad([ax + nx * n, roofY(t0) - spec.band[1], az + nz * n], [bx + nx * n, roofY(t1) - spec.band[1], bz + nz * n],
            [bx + nx * n, roofY(t1) - 0.02, bz + nz * n], [ax + nx * n, roofY(t0) - 0.02, az + nz * n], color(spec.band[0]));
        }
        if (!front) continue;
        const mid = (t0 + t1) / 2, [mx, mz] = along(mid), g = at(mx, mz);
        const ux = (x1 - x0) / length, uz = (z1 - z0) / length, half = Math.min(1.3, length / count / 2 - 0.4);
        const point = (u, y, off) => [mx + ux * u + nx * off, g + y, mz + uz * u + nz * off];
        const paint = doors[Math.floor(hash(index * 17 + i * 5 + k * 3) * doors.length)];
        batch.quad(point(-half - 0.08, 0, 0.03), point(half + 0.08, 0, 0.03), point(half + 0.08, 2.36, 0.03), point(-half - 0.08, 2.36, 0.03), lintel);
        batch.quad(point(-half, 0.02, 0.05), point(half, 0.02, 0.05), point(half, 2.25, 0.05), point(-half, 2.25, 0.05), paint);
        batch.quad(point(-0.02, 0.05, 0.06), point(0.02, 0.05, 0.06), point(0.02, 2.22, 0.06), point(-0.02, 2.22, 0.06), paint.clone().multiplyScalar(0.6));
        near.add(point(0, 1, 0), target => {
          const rib = paint.clone().multiplyScalar(0.8);
          for (let u = -half + 0.25; u < half - 0.1; u += 0.42) {
            target.quad(point(u, 0.1, 0.065), point(u + 0.04, 0.1, 0.065), point(u + 0.04, 2.15, 0.065), point(u, 2.15, 0.065), rib);
          }
          target.quad(point(-half - 0.1, 2.36, 0.03), point(half + 0.1, 2.36, 0.03), point(half + 0.1, 2.58, 0.2),
            point(-half - 0.1, 2.58, 0.2), lintel);
          beam(target, point(0.35, 1.05, 0.08), point(0.55, 1.05, 0.08), 0.04, 0.04, steel);
        });
      }
      // roof fascia
      batch.quad([x0 + nx * 0.08, tops[i] - 0.22, z0 + nz * 0.08], [x1 + nx * 0.08, tops[j] - 0.22, z1 + nz * 0.08],
        [x1 + nx * 0.08, tops[j] + 0.06, z1 + nz * 0.08], [x0 + nx * 0.08, tops[i] + 0.06, z0 + nz * 0.08], felt.clone().multiplyScalar(0.85));
    }
    const shape = ring.map(([x, z]) => new THREE.Vector2(x, z));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(shape, [])) {
      const corner = k => [ring[k][0], tops[k] + 0.04, ring[k][1]];
      batch.face(corner(a), corner(b), corner(c), felt.clone().multiplyScalar(0.95 + hash(index + a) * 0.1));
    }
  }
}

function clipConvex(points, [x0, z0, x1, z1]) {
  let poly = points;
  const planes = [[p => p[0] - x0, 0], [p => x1 - p[0], 0], [p => p[1] - z0, 1], [p => z1 - p[1], 1]];
  for (const [side] of planes) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], da = side(a), db = side(b);
      if (da >= 0) out.push(a);
      if (da * db < 0) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    poly = out;
    if (poly.length < 3) return [];
  }
  return poly;
}

// Asphalt-and-gravel yard surface: convex polygons cut into 3 m cells that follow the terrain.
function lots(batch, at) {
  const cell = 3;
  for (const [index, { points, color: paint }] of layout.lots.entries()) {
    const fill = color(paint);
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    for (let x = Math.floor(Math.min(...xs) / cell) * cell; x < Math.max(...xs); x += cell) {
      for (let z = Math.floor(Math.min(...zs) / cell) * cell; z < Math.max(...zs); z += cell) {
        const piece = clipConvex(points, [x, z, x + cell, z + cell]);
        if (piece.length < 3) continue;
        const n = hash(x * 0.37 + z * 1.91 + index);
        const tone = fill.clone().multiplyScalar(0.965 + n * 0.06);
        if (n > 0.93) tone.lerp(color('#6c6b67'), 0.22);
        const vertices = piece.map(([px, pz]) => [px, at(px, pz) + 0.07, pz]);
        for (let k = 2; k < vertices.length; k++) batch.face(vertices[0], vertices[k], vertices[k - 1], tone);
      }
    }
  }
}

const breadVehicles = { gazelle: 'gazelleVan', gaz3307: 'gaz3307Van', uaz: 'uaz452', flour: 'flour' };

function vehicle(batch, near, at, spec) {
  const [x, z] = plan(spec.s, spec.q);
  const y = at(x, z);
  addVehicle(batch, near, [x, y, z], spec.heading, spec.model ?? breadVehicles[spec.type], {
    paint: spec.cab ?? spec.body, body: spec.box ?? spec.tank, text: spec.text,
  });
  if (spec.type !== 'flour') return;
  const p = frame([x, z], spec.heading, y);
  // unloading hose to the silo connection
  const [rs, rq] = layout.silos.receiver, [rx, rz] = plan(rs + 0.45, rq), ry = at(rx, rz) + 1.0;
  const start = p(-3.95, -0.5, 1.15);
  pipe(batch, [start, [start[0] * 0.65 + rx * 0.35, Math.min(start[1], ry) - 0.7, start[2] * 0.65 + rz * 0.35],
    [start[0] * 0.25 + rx * 0.75, Math.min(start[1], ry) - 0.75, start[2] * 0.25 + rz * 0.75], [rx, ry, rz]], 0.06, rubber, 8);
}

function pylon(batch, at) {
  const c = layout.pylon, [x, z] = c.at, g = at(x, z);
  const p = frame([x, z], c.angle, g);
  const fill = color(c.color), ink = color(c.ink);
  beam(batch, p(-c.width / 2, 0, (c.height - 0.3) / 2), p(c.width / 2, 0, (c.height - 0.3) / 2), c.depth, c.height + 0.3, fill);
  const unit = 0.095, step = unit * 8.6, letters = Array.from(c.text);
  // north face (−q) reads towards −s, west face (−s) reads towards +q
  const faces = [
    (u, y, off = 0) => p(-u, -c.depth / 2 - 0.012 - off, y),
    (u, y, off = 0) => p(-c.width / 2 - 0.012 - off, u, y),
  ];
  for (const face of faces) {
    for (const [k, letter] of letters.entries()) {
      const y0 = c.height - 0.55 - (k + 1) * step;
      wallText(batch, (u, y, off) => face(u, y0 + y, off), letter, unit, ink);
    }
  }
}

export function breadFactoryMesh(buildings, ground, scene, { Triangles, collision }) {
  const at = ground.heightAt;
  const group = new THREE.Group();
  group.name = 'Чусовской хлебокомбинат';
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const near = hallDetails(Triangles, group, material, 'Хлебокомбинат: ближние детали');
  const add = (name, draw, castShadow = true) => {
    const batch = new Triangles();
    draw(batch);
    const mesh = batch.mesh(material);
    mesh.castShadow = castShadow;
    mesh.name = name;
    group.add(mesh);
  };
  const datums = {};
  add('Хлебокомбинат: корпуса', batch => {
    for (const spec of layout.parts) datums[spec.id] = drawPart(batch, at, near, collision, spec);
    for (const spec of layout.offices) {
      const [x, z] = spec.at, datum = at(x, z), t = THREE.MathUtils.degToRad(spec.angle);
      const ux = Math.sin(t), uz = -Math.cos(t), L = spec.length / 2, W = spec.width / 2;
      collision.insert([[[-L, -W], [L, -W], [L, W], [-L, W]].map(([s, q]) => [x + ux * s - uz * q, z + uz * s + ux * q])]);
      detailedHall(batch, batch, { id: `bread-${spec.id}`, x, z, angle: spec.angle, length: spec.length, width: spec.width,
        height: spec.height, kind: 'hall', ladders: [], annexes: [], ribbons: [], damage: 0.006, ...spec.style }, datum, at, near);
    }
    northCladding(batch, near, at, layout.parts.find(p => p.id === layout.northCladding.part), datums.A, layout.northCladding);
    towerOpenings(batch, near, datums);
    ovenStacks(batch, near, datums);
    sitePipes(batch, near, datums);
    pylon(batch, at);
    dock(batch, near, at, datums);
  });
  add('Хлебокомбинат: силосы муки', batch => silos(batch, near, collision, at, datums.E));
  add('Хлебокомбинат: гаражи', batch => garages(batch, near, collision, at, buildings));
  add('Хлебокомбинат: ограды и ворота', batch => {
    for (const spec of layout.fences) {
      if (spec.style === 'brick') brickFence(batch, near, at, spec);
      else if (spec.style === 'sheet') sheetFence(batch, at, spec);
      else yardFence(batch, at, spec);
    }
    const east = layout.eastGate;
    yardGate(batch, at, { span: east.span, height: 2.3, open: east.open, color: east.color });
    westGate(batch, near, at);
    gasCabinet(batch, near, at);
  });
  add('Хлебокомбинат: транспорт', batch => {
    for (const spec of layout.vehicles) vehicle(batch, near, at, spec);
  });
  add('Хлебокомбинат: стоянка и двор', batch => lots(batch, at), false);
  scene.add(group);
  return near.update;
}
