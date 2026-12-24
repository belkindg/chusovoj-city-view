import * as THREE from 'three';
import { beam, shell } from './plant.js';
import layout from './chusovskaya.json';

const metal = new THREE.Color('#727d79');
const oldSteel = new THREE.Color('#59534e');
const concrete = new THREE.Color('#aaa99e');
const contact = new THREE.Color('#535448');
const messenger = new THREE.Color('#686d61');
const ceramics = new THREE.Color('#615953');
const up = ([x, y, z], h) => [x, y + h, z];
const xy = ([x, , z]) => [x, z];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const unit = (a, b) => {
  const x = b[0] - a[0], z = b[1] - a[1], len = Math.hypot(x, z);
  return [x / len, z / len];
};
const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const contactLevel = 5.89;
const carrierLevel = 7.10;

// Join electrically continuous stock rails through the nearly straight leg of a turnout.
function wireRuns(axes, tracks, alignment, skip) {
  const slots = [], ends = new Map();
  for (const [i, spec] of tracks.entries()) {
    if (!spec.electric || skip(spec)) continue;
    const axis = axes[i], points = axis.stations.map(s => axis.point(s));
    const id = slots.length;
    slots.push({ points, spec, neighboring: [null, null] });
    if (spec.bridge) continue;
    for (const end of [0, 1]) {
      const s = end ? axis.length : 0;
      const p = xy(axis.point(s)), v = xy(axis.point(end ? Math.max(0, s - 4) : Math.min(4, axis.length)));
      const key = p.map(a => Math.round(a * 10)).join(',');
      if (!ends.has(key)) ends.set(key, []);
      ends.get(key).push({ id, end, direction: unit(p, v) });
    }
  }
  for (const endsHere of ends.values()) {
    const pairs = [];
    for (const [i, a] of endsHere.entries()) {
      for (const b of endsHere.slice(i + 1)) {
        const score = dot(a.direction, b.direction);
        if (a.id !== b.id && score < -0.965) pairs.push({ a, b, score });
      }
    }
    for (const { a, b } of pairs.sort((x, y) => x.score - y.score)) {
      if (slots[a.id].neighboring[a.end] || slots[b.id].neighboring[b.end]) continue;
      slots[a.id].neighboring[a.end] = b;
      slots[b.id].neighboring[b.end] = a;
    }
  }
  const remaining = new Set(slots.map((_, i) => i)), wires = [];
  function entrance(id) {
    const visited = new Set([id]);
    let incoming = 0;
    while (slots[id].neighboring[incoming]) {
      const { id: next, end } = slots[id].neighboring[incoming];
      if (visited.has(next)) break;
      visited.add(next);
      id = next;
      incoming = 1 - end;
    }
    return [id, incoming];
  }
  for (const start of remaining) {
    const [id, end] = entrance(start);
    let i = id, incoming = end;
    const path = [];
    while (remaining.has(i)) {
      remaining.delete(i);
      const slot = slots[i];
      const pts = incoming ? [...slot.points].reverse() : slot.points;
      path.push(...pts.slice(path.length ? 1 : 0));
      const next = slot.neighboring[1 - incoming];
      if (!next) break;
      i = next.id;
      incoming = next.end;
    }
    const axis = alignment(path.flat());
    wires.push({ axis, rows: [], bridge: slots[id].spec.bridge, initialSide: slots[id].spec.poleSide ?? 1 });
  }
  return wires;
}

function mast(batch, p, head, ground, lattice) {
  const [x, , z] = p, floor = ground(x, z) - 0.13;
  const foot = [x, floor, z];
  beam(batch, foot, up(foot, 0.38), 0.81, 0.79, concrete);
  if (!lattice) {
    shell(batch, x, z, floor + 0.2, head, 0.165, 0.090, concrete, 10);
    return;
  }
  const n = Math.max(4, Math.ceil((head - floor) / 1.35));
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const r = 0.25 - 0.10 * i / n;
    const y = floor + (head - floor) * i / n;
    return [[-r, -r], [-r, r], [r, r], [r, -r]].map(([a, b]) => [x + a, y, z + b]);
  });
  for (let k = 0; k < 4; k++) {
    beam(batch, rings[0][k], rings[n][k], 0.068, 0.074, oldSteel);
    const next = (k + 1) % 4;
    for (let i = 1; i <= n; i++) {
      beam(batch, rings[i - 1][k], rings[i][next], 0.046, 0.048, metal);
      beam(batch, rings[i][k], rings[i][next], 0.045, 0.043, oldSteel);
    }
  }
}

function insulator(batch, a, b) {
  beam(batch, a, b, 0.05, 0.05, oldSteel);
  for (let i = 1; i < 5; i++) {
    beam(batch, mixed(a, b, (i - 0.18) / 5), mixed(a, b, (i + 0.18) / 5), 0.145, 0.145, ceramics);
  }
}

import { kalinoYardRows } from './west_rail.js';
const yardRows = [
  ...kalinoYardRows,
  // Antabary: carry all four wires over the fan with a shared crossbeam.
  { start: [-3948.5,-6651.4],end: [-3554.6,-5836.8],half:25,step:54,first:38 },
  { start: [-1218, 1440], end: [-1145, 1443.2], half: 16, step: 51.5, local: true },
  { start: [-3774, 2002], end: [-3712, 1938], half: 16, step: 63, local: true },
  { start: [-4025, 2256], end: [-4000, 2230], half: 16, step: 56, local: true },
  { start: [1404, -144], end: [2465, 564], half: 87, step: 56 },
  { start: [2478, 595], end: [2875, 664], half: 51, step: 51 },
  { start: [2862, 672], end: [3091, 529], half: 46, step: 49 },
  { start: [1137, -304], end: [1372, -148], half: 39, step: 49 },
  { start: [1035, -121], end: [1393, -124], half: 27, step: 48 },
];

function intersections(run, center, along, normal, reach) {
  const { xy, stations } = run.axis;
  const hits = [];
  let a = xy[0], da = dot([a[0] - center[0], a[1] - center[1]], along);
  for (let j = 1; j < xy.length; j++) {
    const b = xy[j], db = dot([b[0] - center[0], b[1] - center[1]], along);
    if ((da <= 0) !== (db <= 0) && Math.abs(dot(unit(a, b), along)) > 0.70) {
      const t = da / (da - db), p = mixed(a, b, t);
      const q = dot([p[0] - center[0], p[1] - center[1]], normal);
      const s = THREE.MathUtils.lerp(stations[j - 1], stations[j], t);
      if (Math.abs(q) < reach && s > 1.2 && s < run.axis.length - 1.2) hits.push({ run, q, s });
    }
    a = b;
    da = db;
  }
  return hits;
}

function rack(batch, a, b, y, diff, ground, width, local) {
  const rigid = width < 40;
  const head = y + (rigid ? 0.96 : 2.7);
  for (const p of [a, b]) mast(batch, p, head + 0.25, ground, true);
  const sideTo = t => mixed(a, b, t);
  const level = ([x, , z], h) => [x, h, z];
  if (rigid) {
    for (const y_ of [y, head]) beam(batch, level(a, y_), level(b, y_), 0.17, 0.17, metal);
    const n = Math.ceil(width / 2.1);
    for (let i = 0; i < n; i++) {
      const aa = sideTo(i / n), bb = sideTo((i + 1) / n);
      beam(batch, level(aa, i % 2 ? head : y), level(bb, i % 2 ? y : head), 0.10, 0.09, metal);
    }
  } else {
    let previous = level(a, head);
    for (let i = 1; i <= 14; i++) {
      const t = i / 14, next = level(sideTo(t), head - 4 * t * (1 - t) * 2.25);
      beam(batch, previous, next, 0.031, 0.03, messenger);
      beam(batch, next, [next[0], y - 0.02, next[2]], 0.023, 0.023, messenger);
      previous = next;
    }
    beam(batch, level(a, y - 0.02), level(b, y - 0.02), 0.034, 0.027, messenger);
  }
  for (const { run, s } of diff) {
    const wire = run.axis.point(s, 0, contactLevel);
    const hook = run.axis.point(s, 0, carrierLevel);
    insulator(batch, [hook[0], y, hook[2]], up(hook, 0.035));
    beam(batch, hook, up(wire, 0.012), 0.026, 0.026, metal);
    if (local) (run.localRows ??= []).push(s);
    else run.rows.push(s);
  }
}

function stationRacks(batch, wires, ground, avoid, railClearance) {
  for (const spec of yardRows) {
    const along = unit(spec.start, spec.end), normal = [-along[1], along[0]];
    const length = Math.hypot(spec.end[0] - spec.start[0], spec.end[1] - spec.start[1]);
    for (let s = spec.first??14; s < length; s += spec.step) {
      const p = [spec.start[0] + s * along[0], spec.start[1] + s * along[1]];
      const hits = wires.flatMap(run => run.bridge ? [] : intersections(run, p, along, normal, spec.half))
        .sort((a, b) => a.q - b.q);
      let group = [];
      const place = () => {
        if (group.length < 2 || group.some(({ run, s }) => run.rows.some(r => Math.abs(r - s) < 23))) return;
        const as = q => [p[0] + q * normal[0], 0, p[1] + q * normal[1]];
        const offsets = p[0] < -9600 ? [2.75,3.4,4.3,5.6,6.83,7.68] : [2.75,3.4,4.3,5.6];
        const side = (q, sign) => offsets.map(d => as(q + sign * d))
          .find(v => !avoid(v[0], v[2]) && railClearance(...xy(v)) > 2.12);
        const a = side(group[0].q, -1), b = side(group.at(-1).q, 1);
        if (!a || !b || group.at(-1).q - group[0].q > 94) return;
        const height = Math.max(...group.map(({ run, s }) => run.axis.point(s)[1])) + 7.77;
        rack(batch, a, b, height, group, ground, Math.hypot(a[0] - b[0], a[2] - b[2]), spec.local);
      };
      for (const current of hits) {
        const last = group.at(-1);
        if (last && current.q - last.q > 14.0) {
          place();
          group = [];
        }
        if (!last || current.q - last.q > 1.6) group.push(current);
      }
      place();
    }
  }
}

function railSpace(axes) {
  const cells = new Map(), step = 38;
  for (const axis of axes) {
    for (let i = 1; i < axis.xy.length; i++) {
      const a = axis.xy[i - 1], b = axis.xy[i];
      for (let z = Math.floor((Math.min(a[1], b[1]) - 8) / step); z <= Math.floor((Math.max(a[1], b[1]) + 8) / step); z++) {
        for (let x = Math.floor((Math.min(a[0], b[0]) - 8) / step); x <= Math.floor((Math.max(a[0], b[0]) + 8) / step); x++) {
          const key = x + ',' + z;
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push([a, b]);
        }
      }
    }
  }
  return (x, z) => {
    let best = 20;
    const points = cells.get(Math.floor(x / step) + ',' + Math.floor(z / step));
    for (const [a, b] of points ?? []) {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const t = THREE.MathUtils.clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      best = Math.min(best, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
    }
    return best;
  };
}

function bracket(batch, run, s, sway, railClearance, avoid, ground, i) {
  const { axis } = run;
  const at = axis.point(s, sway, contactLevel);
  const top = axis.point(s, sway, carrierLevel);
  if (run.bridge === 'vilva' || run.bridge === 'chusovaya') {
    beam(batch, axis.point(s, -2.12, carrierLevel + 0.29), axis.point(s, 2.12, carrierLevel + 0.29), 0.095, 0.105, metal);
    beam(batch, top, up(top, 0.30), 0.038, 0.033, metal);
    return;
  }
  const options = [1, -1].flatMap(side => [3.28, 4.6].map(d => axis.point(s, side * run.initialSide * d)));
  const p = options.find(q => !avoid(q[0], q[2]) && railClearance(...xy(q)) > 2.11);
  if (!p) return;
  const bracketTop = p[1] + 7.32;
  const A = [p[0], bracketTop, p[2]], B = up(top, -0.11);
  mast(batch, p, bracketTop + 0.36, ground, i % 6 === 3);
  insulator(batch, A, mixed(A, B, 0.23));
  beam(batch, mixed(A, B, 0.23), B, 0.052, 0.053, metal);
  beam(batch, up(A, -1.52), B, 0.044, 0.046, metal);
  beam(batch, B, up(at, 0.058), 0.026, 0.031, oldSteel);
  if (i % 9 === 5) {
    const base = ground(p[0], p[2]);
    const counter = [p[0] + 0.25, base + 2.8, p[2] + 0.27];
    beam(batch, counter, [counter[0], bracketTop - 0.22, counter[2]], 0.019, 0.024, messenger);
    for (let j = 0; j < 5; j++) {
      beam(batch, up(counter, j * 0.105), up(counter, j * 0.105 + 0.085), 0.29, 0.27, concrete);
    }
  }
}

function overhead(batch, run, decks, avoid, ground, railClearance) {
  const { axis } = run;
  const atSite = s => {
    const [x, , z] = axis.point(s), [x0, z0, x1, z1] = layout.limits;
    return x >= x0 && x <= x1 && z >= z0 && z <= z1;
  };
  const rows = [0, ...run.rows.sort((a, b) => a - b), axis.length];
  const positions = [0];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    const span = Math.max(1, Math.ceil((b - a) / (run.bridge ? 42 : atSite((a + b) / 2) ? 61 : 52)));
    for (let j = 1; j <= span; j++) positions.push(THREE.MathUtils.lerp(a, b, j / span));
  }
  // At Shibanovo and Lyamino, substitute the nearest existing supports.
  // Re-dividing a whole through line would also move masts kilometres away.
  for (const s of run.localRows ?? []) {
    const i = positions.findIndex(t => t >= s);
    const nearest = s - positions[i - 1] < positions[i] - s ? i - 1 : i;
    if (nearest > 0 && nearest < positions.length - 1) {
      positions[nearest] = s;
      run.rows.push(s);
    }
  }
  const cap = p => {
    for (const d of decks) if (d.contains(...xy(p))) p[1] = Math.min(p[1], d.cableCeiling(...xy(p)));
    return p;
  };
  for (const [i, s] of positions.entries()) {
    const q = (i % 2 ? -1 : 1) * 0.19;
    if (s > 0.75 && (i < positions.length - 1 || !run.bridge) &&
        !run.rows.some(t => Math.abs(s - t) < 0.01) && !avoid(...xy(axis.point(s)))) {
      bracket(batch, run, s, q, railClearance, avoid, ground, i);
    }
    if (i === positions.length - 1) break;
    const next = positions[i + 1], len = next - s;
    const a = cap(axis.point(s, q, contactLevel)), b = cap(axis.point(next, -q, contactLevel));
    beam(batch, a, b, 0.017, 0.014, contact);
    let prev = cap(up(a, carrierLevel - contactLevel));
    const pieces = Math.max(2, Math.ceil(len / 4.25));
    for (let j = 1; j <= pieces; j++) {
      const t = j / pieces, p = mixed(a, b, t);
      const node = cap(up(p, carrierLevel - contactLevel - Math.min(0.94, len * 0.018) * 4 * t * (1 - t)));
      beam(batch, prev, node, 0.016, 0.016, messenger);
      if (j % 2 && j < pieces) beam(batch, p, node, 0.011, 0.011, messenger);
      prev = node;
    }
  }
}

export function railwayPower(batch, specs, axes, alignment, skipped, decks, ground, obstructed) {
  const runs = wireRuns(axes, specs, alignment, skipped);
  const clearance = railSpace(axes);
  const avoid = (x, z) => obstructed(x, z) || decks.some(d => d.contains(x, z));
  stationRacks(batch, runs, ground, avoid, clearance);
  for (const run of runs) overhead(batch, run, decks, avoid, ground, clearance);
}
