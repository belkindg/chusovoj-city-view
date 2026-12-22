// Парк истории реки Чусовой (Этнографический парк Л. Д. Постникова, ул. Ударника, 30) — 09.12.2026.
// Музей под открытым небом в долине ручья Архиповки: церковь Георгия Победоносца с иконными воротами, часовня-музей
// Ермака, «Трапезная», Никольская часовня, улица срубов (лавка, гостевые дома, крестьянский дом, пожарное депо,
// касса, чайные, кузница, хоздвор), пруд с беседкой на сваях и стругом, водяная мельница с колесом, крытый мост,
// портал трубы Архиповки под ж/д, памятники и экспозиции. Данные — museum.json (контуры и высоты —
// .build/plant/z-ogonek/objects.json). Срубы — вершинными цветами (тёмный низ и светлый верх венца, светлые торцы),
// мелочь (торцы брёвен, переплёты, наличники, перила, камни берегов) — ближними мешами (~350 м).
// Правило эпохи: модернизированное — в новом облике (главы церкви серебристые, кровля крестьянского дома синяя,
// карусель разноцветная), снятое колесо мельницы показано рабочим.
import * as THREE from 'three';
import { beam, disc, pipe, railing, shell } from './plant.js';
import { hallDetails, wallText } from './plant_halls.js';
import { frame } from './lyamino.js';
import { worksMaterial } from './works.js';
import layout from './museum.json';

const TAU = Math.PI * 2;
const { lerp, smoothstep, degToRad } = THREE.MathUtils;
const color = value => new THREE.Color(value);
const tint = (c, k) => c.clone().multiplyScalar(k);
const blend = (a, b, t) => a.clone().lerp(b, t);
const WHITE = color('#ece8dd'), GLASS = color('#2d3639'), DARK = color('#2c2824'), IRON = color('#34332f');
const WOOD = color('#a9875c'), OLD_WOOD = color('#7a6a58'), STONE = color('#9a958c'), GREY = color('#8c8a86');
const BRICK = color('#8a4a3a'), GRASS = color('#6f7f4e');

// --- plan helpers ---------------------------------------------------------------------------------------------------
const rectangle = ([x, z], heading, length, width, pad = 0) => {
  const p = frame([x, z], heading, 0);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
    const [u, , v] = p(a * (length / 2 + pad), b * (width / 2 + pad), 0);
    return [u, v];
  });
};
function insideRing(x, z, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) hit = !hit;
  }
  return hit;
}
function segmentDistance(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
  return Math.hypot(ax + dx * t - x, az + dz * t - z);
}
const ringDistance = (x, z, ring) => Math.min(...ring.map((a, i) => segmentDistance(x, z, a, ring[(i + 1) % ring.length])));
const lineDistance = (x, z, line) => Math.min(...line.slice(1).map((b, i) => segmentDistance(x, z, line[i], b)));
const signedDistance = (x, z, ring) => (insideRing(x, z, ring) ? -1 : 1) * ringDistance(x, z, ring);
const boundsOf = (points, pad = 0) => [Math.min(...points.map(p => p[0])) - pad, Math.min(...points.map(p => p[1])) - pad,
  Math.max(...points.map(p => p[0])) + pad, Math.max(...points.map(p => p[1])) + pad];
function densify(points, spacing) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / spacing));
    for (let k = 1; k <= n; k++) out.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]);
  }
  return out;
}
// left/right offsets of a polyline (joins share the averaged direction)
function sides(line, half) {
  return line.map(([x, z], i) => {
    const [px, pz] = line[Math.max(0, i - 1)], [nx, nz] = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(nx - px, nz - pz) || 1, vx = -(nz - pz) / l, vz = (nx - px) / l;
    return [[x - vx * half, z - vz * half], [x + vx * half, z + vz * half]];
  });
}
// Chaikin corner cutting (organic pond shore from the 4-corner OSM outline)
function chaikin(ring, n) {
  let out = ring;
  for (let k = 0; k < n; k++) out = out.flatMap((a, i) => {
    const b = out[(i + 1) % out.length];
    return [[lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)], [lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)]];
  });
  return out;
}
const pondRing = chaikin(layout.pond.contour, 3);
const corridor = (line, half) => {
  const s = sides(line, half);
  return [...s.map(([a]) => a), ...s.map(([, b]) => b).reverse()];
};

// --- exported plan data for world.js ----------------------------------------------------------------------------------
export const museumBuildingIds = new Set(layout.replaces);
const special = [layout.church && rectangle(layout.church.at, layout.church.heading, 27.5, 13),
  rectangle(layout.ermak.at, layout.ermak.heading, layout.ermak.length + 3, layout.ermak.width + 3),
  rectangle(layout.refectory.at, layout.refectory.heading, layout.refectory.length + 3, layout.refectory.width + 3),
  rectangle(layout.nikolskaya.at, layout.nikolskaya.heading, layout.nikolskaya.length + 3, layout.nikolskaya.width + 3),
  rectangle(layout.katyusha.at, layout.katyusha.heading, layout.katyusha.length + 2, layout.katyusha.width + 2),
  rectangle(layout.tradeRows.at, 0, 14, 7), rectangle(layout.parus.at, layout.parus.heading, 32, 22),
  rectangle(layout.carousel.at, 0, 9, 9), rectangle(layout.fireCanopy.at, 0, 8, 6),
  rectangle(layout.monuments.chmz.at, 0, 24, 24), rectangle(layout.iconGate.at, layout.iconGate.heading, 7, 5)];
export const museumClearings = [
  ...layout.clearings,
  ...layout.houses.map(h => rectangle(h.at, h.heading, h.length, h.width, 1.6)),
  ...special,
  ...layout.street.pads.map(p => p.ring),
  corridor(layout.stream.line, 4.2),
  corridor(layout.street.line, 4.5),
  ...layout.street.branches.map(line => corridor(line, 2.6)),
];

// --- terrain: the pit under the pond, the pond basin, the church terrace, the stream channel -----------------------------
function hat(dx, dz) {
  if (dx < -1 || dx > 1 || dz < -1 || dz > 1) return 0;
  if (dx >= 0 && dz >= 0) return Math.max(0, 1 - dx - dz);
  if (dx < 0 && dz >= 0) { const t = dx + 1, u = dz; return t + u <= 1 ? t : 1 - u; }
  if (dx >= 0 && dz < 0) { const t = dx, u = dz + 1; return t + u <= 1 ? u : 1 - t; }
  const t = dx + 1, u = dz + 1;
  return t + u <= 1 ? 0 : t + u - 1;
}
const churchPlan = () => {
  const { at, heading } = layout.church, p = frame(at, heading, 0);
  return { p, local: (x, z) => {
    const t = degToRad(heading), ux = Math.sin(t), uz = -Math.cos(t);
    return [(x - at[0]) * ux + (z - at[1]) * uz, (x - at[0]) * -uz + (z - at[1]) * ux];
  } };
};
const streamWidth = i => (i < layout.stream.wideUntil ? layout.stream.width[0] : layout.stream.width[1]);

export function museumTerrainSections(ground) {
  const { pit, pond, churchTerrace: terrace, stream } = layout;
  const [nx, nz] = pit.node, delta = pit.height - ground.heightAt(nx, nz);
  const { local } = churchPlan();
  const sections = [{
    bounds: [2936, -2066, 2994, -2002],
    gradeGround(x, z, y) {
      let h = y + delta * hat((x - nx) / pit.step, (z - nz) / pit.step);
      const [s, q] = local(x, z);
      const box = Math.max(Math.max(-14.2 - s, s - 11.4), Math.abs(q) - 4.6);
      if (box < terrace.pad + terrace.blend) h = lerp(terrace.level, h, smoothstep(box, terrace.pad, terrace.pad + terrace.blend));
      const d = signedDistance(x, z, pondRing);
      if (d < pond.blend) {
        if (d <= 0.15) h = pond.level - 0.25 - pond.depth * smoothstep(-d, 0, 3.5);
        else h = lerp(pond.level + pond.bank, h, smoothstep(d, 1.2, pond.blend));
      }
      if (Math.abs(h - y) > 1e-4) return { distance: 0, weight: 1, y: h };
    },
  }];
  const line = stream.line;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], half = streamWidth(i - 1) / 2, reach = half + stream.bank;
    sections.push({
      bounds: boundsOf([a, b], reach),
      gradeGround(x, z, y) {
        const d = segmentDistance(x, z, a, b);
        if (d >= reach) return;
        return { distance: d, weight: 1, y: y - stream.cut * (1 - smoothstep(d, half * 0.55, reach)) };
      },
    });
  }
  return sections;
}

// --- geometry toolkit (building frame p(s, q, h): s along heading, q to its right, h above the datum) ---------------------
function box(batch, p, s0, s1, q0, q1, h0, h1, fill, top = true, bottom = false) {
  const c = [[s0, q0], [s1, q0], [s1, q1], [s0, q1]];
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i + 1) % 4];
    batch.quad(p(a[0], a[1], h0), p(b[0], b[1], h0), p(b[0], b[1], h1), p(a[0], a[1], h1), fill);
  }
  if (top) batch.quad(...c.map(([s, q]) => p(s, q, h1)), fill);
  if (bottom) batch.quad(...c.map(([s, q]) => p(s, q, h0)), fill);
}
const post = (batch, p, s, q, h0, h1, w, fill) => beam(batch, p(s, q, h0), p(s, q, h1), w, w, fill);

export function logTone(base) {
  const c = color(base);
  return { base: c, light: tint(c, 1.17), dark: tint(c, 0.72), end: blend(c, color('#d6bf94'), 0.5), seam: tint(c, 0.48) };
}

// One log wall from plan point a to b; logs run past both corners by `ext` (corner "в чашу").
export function logWall(batch, p, a, b, h0, h1, tone, ext = 0.28, course = 0.27) {
  const n = Math.max(1, Math.round((h1 - h0) / course)), step = (h1 - h0) / n;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const A = [a[0] - d[0] * ext, a[1] - d[1] * ext], B = [b[0] + d[0] * ext, b[1] + d[1] * ext];
  for (let i = 0; i < n; i++) {
    const y = h0 + i * step, m = y + step * 0.42;
    batch.quad(p(A[0], A[1], y), p(B[0], B[1], y), p(B[0], B[1], m), p(A[0], A[1], m), tone.dark);
    batch.quad(p(A[0], A[1], m), p(B[0], B[1], m), p(B[0], B[1], y + step), p(A[0], A[1], y + step), tone.light);
  }
}

function logBox(batch, near, p, s0, s1, q0, q1, h0, h1, tone, ext = 0.28, course = 0.27, skip = '') {
  const walls = { l: [[s0, q0], [s1, q0]], a: [[s1, q0], [s1, q1]], r: [[s1, q1], [s0, q1]], b: [[s0, q1], [s0, q0]] };
  for (const [side, [a, b]] of Object.entries(walls)) if (!skip.includes(side)) logWall(batch, p, a, b, h0, h1, tone, ext, course);
  if (!near || ext <= 0.05) return;
  near.add(p((s0 + s1) / 2, (q0 + q1) / 2, h0), batch => {
    const n = Math.max(1, Math.round((h1 - h0) / course)), step = (h1 - h0) / n, r = Math.min(0.14, step * 0.55);
    for (const [cs, cq, ds, dq] of [[s0, q0, -1, -1], [s1, q0, 1, -1], [s1, q1, 1, 1], [s0, q1, -1, 1]]) {
      for (let i = 0; i < n; i++) {
        const y = h0 + i * step + step * 0.5, k = i % 2 ? 1.05 : 0.93, end = tint(tone.end, k);
        // end grain of the log running along s and of the one running along q
        batch.quad(p(cs + ds * ext, cq - r, y - r), p(cs + ds * ext, cq + r, y - r), p(cs + ds * ext, cq + r, y + r),
          p(cs + ds * ext, cq - r, y + r), end);
        batch.quad(p(cs - r, cq + dq * ext, y - r), p(cs + r, cq + dq * ext, y - r), p(cs + r, cq + dq * ext, y + r),
          p(cs - r, cq + dq * ext, y + r), end);
      }
    }
  });
}

function boardBox(batch, near, p, s0, s1, q0, q1, h0, h1, fill, skip = '') {
  const c = [[s0, q0], [s1, q0], [s1, q1], [s0, q1]], names = 'labr';
  for (let i = 0; i < 4; i++) {
    if (skip.includes(names[i])) continue;
    const a = c[i], b = c[(i + 1) % 4];
    batch.quad(p(a[0], a[1], h0), p(b[0], b[1], h0), p(b[0], b[1], h1), p(a[0], a[1], h1), fill);
  }
  near?.add(p((s0 + s1) / 2, (q0 + q1) / 2, h0), batch => {
    const seam = tint(fill, 0.7);
    for (let i = 0; i < 4; i++) {
      if (skip.includes(names[i])) continue;
      const a = c[i], b = c[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], out = [n[0] * -0.025, n[1] * -0.025];
      const dir = (s0 + s1) / 2 - (a[0] + b[0]) / 2, flip = dir * out[0] + ((q0 + q1) / 2 - (a[1] + b[1]) / 2) * out[1] > 0 ? -1 : 1;
      for (let u = 0.6; u < len - 0.3; u += 0.6) {
        const t = u / len, s = lerp(a[0], b[0], t) + out[0] * flip, q = lerp(a[1], b[1], t) + out[1] * flip;
        beam(batch, p(s, q, h0 + 0.05), p(s, q, h1 - 0.05), 0.05, 0.03, seam);
      }
    }
  });
}

// Wall faces of a rectangle |s| <= L/2, |q| <= W/2: at(u, h, off) with u from the wall centre, off outwards.
function face(p, L, W, side, s0 = -L / 2, s1 = L / 2, q0 = -W / 2, q1 = W / 2) {
  const sm = (s0 + s1) / 2, qm = (q0 + q1) / 2;
  const [cs, cq, ns, nq, len] = { a: [s1, qm, 1, 0, q1 - q0], b: [s0, qm, -1, 0, q1 - q0], r: [sm, q1, 0, 1, s1 - s0],
    l: [sm, q0, 0, -1, s1 - s0] }[side];
  const ds = -nq, dq = ns;
  return { len, at: (u, h, off = 0) => p(cs + ns * off + ds * u, cq + nq * off + dq * u, h) };
}
const panel = (batch, F, u0, u1, h0, h1, off, fill) =>
  batch.quad(F.at(u0, h0, off), F.at(u1, h0, off), F.at(u1, h1, off), F.at(u0, h1, off), fill);

// Window with a trim frame; near: sashes, sill, carved crown (carved) and shutters.
function windowAt(batch, near, F, u, sill, w, h, trim, { carved = false, accent = null, lattice = false } = {}) {
  panel(batch, F, u - w / 2 - 0.12, u + w / 2 + 0.12, sill - 0.12, sill + h + 0.14, 0.04, trim);
  panel(batch, F, u - w / 2, u + w / 2, sill, sill + h, 0.06, GLASS);
  near.add(F.at(u, sill), batch => {
    const bar = tint(trim, 0.92);
    panel(batch, F, u - 0.025, u + 0.025, sill, sill + h, 0.075, bar);
    panel(batch, F, u - w / 2, u + w / 2, sill + h * 0.68, sill + h * 0.68 + 0.05, 0.075, bar);
    if (lattice) {
      for (let k = 1; k < 4; k++) {
        panel(batch, F, u - w / 2 + k * w / 4 - 0.015, u - w / 2 + k * w / 4 + 0.015, sill, sill + h, 0.072, bar);
        panel(batch, F, u - w / 2, u + w / 2, sill + k * h / 4 - 0.015, sill + k * h / 4 + 0.015, 0.072, bar);
      }
    }
    // sill board
    batch.quad(F.at(u - w / 2 - 0.2, sill - 0.12, 0.04), F.at(u + w / 2 + 0.2, sill - 0.12, 0.04),
      F.at(u + w / 2 + 0.2, sill - 0.1, 0.2), F.at(u - w / 2 - 0.2, sill - 0.1, 0.2), trim);
    if (carved) {
      const top = sill + h + 0.14, peak = top + 0.42;
      batch.face(F.at(u - w / 2 - 0.26, top, 0.07), F.at(u + w / 2 + 0.26, top, 0.07), F.at(u, peak, 0.07), trim);
      if (accent) batch.face(F.at(u - w / 4, top + 0.06, 0.085), F.at(u + w / 4, top + 0.06, 0.085), F.at(u, peak - 0.1, 0.085), accent);
      panel(batch, F, u - w / 2 - 0.22, u + w / 2 + 0.22, sill - 0.42, sill - 0.12, 0.06, trim);
      if (accent) panel(batch, F, u - w / 4, u + w / 4, sill - 0.34, sill - 0.2, 0.075, accent);
      for (const k of [-1, 1]) panel(batch, F, u + k * (w / 2 + 0.14) - 0.02, u + k * (w / 2 + 0.14) + 0.02, sill, sill + h,
        0.07, accent ?? tint(trim, 0.85));
    }
  });
}

function doorAt(batch, near, F, u, w, h, fill, frame = DARK, base = 0) {
  panel(batch, F, u - w / 2 - 0.1, u + w / 2 + 0.1, base, base + h + 0.1, 0.04, frame);
  panel(batch, F, u - w / 2, u + w / 2, base + 0.02, base + h, 0.06, color(fill));
  near.add(F.at(u, base), batch => {
    const seam = tint(color(fill), 0.7);
    for (let k = 1; k < Math.round(w / 0.25); k++) panel(batch, F, u - w / 2 + k * 0.25 - 0.012, u - w / 2 + k * 0.25 + 0.012, base + 0.05, base + h - 0.03, 0.068, seam);
  });
}

// Gable roof with the ridge along s at q = 0; returns the eave height of the overhang.
function gableRoof(batch, p, s0, s1, half, eave, ridge, fill, over = 0.5, end = 0.45, qc = 0) {
  const slope = (ridge - eave) / half, qe = half + over, he = eave - over * slope;
  const a = s0 - end, b = s1 + end, edge = tint(fill, 0.55), t = 0.13;
  for (const k of [-1, 1]) {
    batch.quad(p(a, qc + k * qe, he), p(b, qc + k * qe, he), p(b, qc, ridge), p(a, qc, ridge), fill);
    batch.quad(p(a, qc + k * qe, he - t), p(b, qc + k * qe, he - t), p(b, qc + k * qe, he), p(a, qc + k * qe, he), edge);
    for (const s of [a, b]) batch.quad(p(s, qc + k * qe, he - t), p(s, qc, ridge - t), p(s, qc, ridge), p(s, qc + k * qe, he), edge);
  }
  return he;
}
// Seams of a metal or board roof (near detail).
function roofSeams(batch, p, s0, s1, half, eave, ridge, fill, over = 0.5, end = 0.45, step = 0.6, qc = 0) {
  const slope = (ridge - eave) / half, qe = half + over, he = eave - over * slope, seam = tint(fill, 0.82);
  for (const k of [-1, 1]) {
    for (let s = s0 - end + step / 2; s < s1 + end; s += step) {
      beam(batch, p(s, qc + k * qe, he + 0.04), p(s, qc, ridge + 0.04), 0.045, 0.035, seam);
    }
  }
  beam(batch, p(s0 - end, qc, ridge + 0.05), p(s1 + end, qc, ridge + 0.05), 0.2, 0.1, tint(fill, 0.75));
}

function hipRoof(batch, p, s0, s1, half, eave, ridge, fill, over = 0.5) {
  const sm = (s0 + s1) / 2, L = s1 - s0, slope = (ridge - eave) / half;
  const he = eave - over * slope, qe = half + over, se = L / 2 + over, r = Math.max(0, L / 2 - half);
  const E = (s, q, dh = 0) => p(sm + s, q, he + dh), R0 = p(sm - r, 0, ridge), R1 = p(sm + r, 0, ridge);
  batch.quad(E(-se, -qe), E(se, -qe), R1, R0, fill);
  batch.quad(E(se, qe), E(-se, qe), R0, R1, fill);
  batch.face(E(se, -qe), E(se, qe), R1, fill);
  batch.face(E(-se, qe), E(-se, -qe), R0, fill);
  const edge = tint(fill, 0.55), c = [[-se, -qe], [se, -qe], [se, qe], [-se, qe]];
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i + 1) % 4];
    batch.quad(E(a[0], a[1], -0.13), E(b[0], b[1], -0.13), E(b[0], b[1]), E(a[0], a[1]), edge);
  }
}

// Four-sided tent (pyramid) on the frame, base half-size `half`, from h0 to h1 (truncated at `tip`).
function pyramid(batch, p, s, q, half, h0, h1, fill, tip = 0) {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i + 1) % 4];
    if (tip > 0) batch.quad(p(s + a[0] * half, q + a[1] * half, h0), p(s + b[0] * half, q + b[1] * half, h0),
      p(s + b[0] * tip, q + b[1] * tip, h1), p(s + a[0] * tip, q + a[1] * tip, h1), fill);
    else batch.face(p(s + a[0] * half, q + a[1] * half, h0), p(s + b[0] * half, q + b[1] * half, h0), p(s, q, h1), fill);
  }
}

// Lathe in world coordinates: profile [[radius, height]] from y up.
function lathe(batch, x, z, y, profile, fill, n = 12) {
  for (let k = 1; k < profile.length; k++) {
    const [r0, h0] = profile[k - 1], [r1, h1] = profile[k];
    shell(batch, x, z, y + h0, y + h1, r0, r1, fill, n);
  }
}
const ONION = [[0.6, 0], [0.9, 0.24], [1.0, 0.5], [0.93, 0.8], [0.72, 1.08], [0.42, 1.36], [0.18, 1.6], [0.06, 1.8], [0, 1.88]];
const onion = (batch, x, z, y, r, fill, n = 12) => lathe(batch, x, z, y, ONION.map(([a, b]) => [a * r, b * r]), fill, n);
const HELMET = [[1.0, 0], [0.98, 0.3], [0.86, 0.58], [0.6, 0.82], [0.3, 0.95], [0, 1.0]];

// Orthodox cross (three bars, the lower one slanted), facing the direction `turn` (radians in the xz plane).
function cross(batch, x, y, z, h, fill, turn = 0) {
  const ux = Math.cos(turn), uz = Math.sin(turn), w = Math.max(0.035, h * 0.03);
  const P = (u, v) => [x + ux * u, y + v, z + uz * u];
  beam(batch, P(0, 0), P(0, h), w, w, fill);
  beam(batch, P(-h * 0.13, h * 0.86), P(h * 0.13, h * 0.86), w, w, fill);
  beam(batch, P(-h * 0.27, h * 0.7), P(h * 0.27, h * 0.7), w, w, fill);
  beam(batch, P(-h * 0.17, h * 0.36), P(h * 0.17, h * 0.44), w, w, fill);
}

// Triangulated, subdivided and draped polygon (ground surfaces).
function drapePolygon(batch, ring, at, lift, fill, maxEdge = 3) {
  const shape = ring.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(shape, []);
  const emit = (a, b, c, depth) => {
    const ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(b[0] - c[0], b[1] - c[1]), ca = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (Math.max(ab, bc, ca) <= maxEdge || depth > 7) {
      batch.face(...[a, b, c].map(([x, z]) => [x, at(x, z) + lift, z]), fill);
      return;
    }
    const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    const mab = m(a, b), mbc = m(b, c), mca = m(c, a);
    emit(a, mab, mca, depth + 1);
    emit(mab, b, mbc, depth + 1);
    emit(mca, mbc, c, depth + 1);
    emit(mab, mbc, mca, depth + 1);
  };
  for (const [i, j, k] of tris) emit(ring[i], ring[j], ring[k], 0);
}
function drapeRibbon(batch, line, at, width, lift, fill, spacing = 2) {
  const dense = densify(line, spacing), edges = sides(dense, width / 2);
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = edges[i - 1], [c, d] = edges[i];
    batch.quad(...[a, c, d, b].map(([x, z]) => [x, at(x, z) + lift, z]), fill);
  }
}

// Low-poly boulder.
function boulder(batch, x, y, z, r, h, fill, seed = 1) {
  const n = 6, rng = k => 0.78 + 0.32 * Math.abs(Math.sin(seed * 12.9898 + k * 78.233));
  const base = [], mid = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * TAU + seed;
    base.push([x + Math.cos(t) * r * rng(i), y - 0.15, z + Math.sin(t) * r * rng(i)]);
    mid.push([x + Math.cos(t + 0.4) * r * 0.82 * rng(i + 7), y + h * 0.55, z + Math.sin(t + 0.4) * r * 0.82 * rng(i + 7)]);
  }
  const apex = [x + r * 0.1, y + h, z - r * 0.08];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, shadeK = 0.86 + 0.2 * rng(i + 3);
    batch.quad(base[i], base[j], mid[j], mid[i], tint(fill, shadeK));
    batch.face(mid[i], mid[j], apex, tint(fill, shadeK * 1.06));
  }
}

// Simple standing figure (statues), height h, facing `turn`.
function figure(batch, x, y, z, h, fill, turn = 0, { coat = true } = {}) {
  const ux = Math.cos(turn), uz = Math.sin(turn), k = h / 1.8;
  const P = (u, v, w) => [x + ux * u - uz * w, y + v * k, z + uz * u + ux * w];
  for (const w of [-0.11, 0.11]) beam(batch, P(0, 0, w), P(0, 0.85, w), 0.16 * k, 0.18 * k, fill);
  beam(batch, P(0, coat ? 0.55 : 0.85, 0), P(0, 1.45, 0), (coat ? 0.36 : 0.32) * k, 0.48 * k, fill);
  for (const w of [-0.29, 0.29]) beam(batch, P(0, 1.42, w), P(0.05, 0.9, w * 1.08), 0.12 * k, 0.12 * k, fill);
  beam(batch, P(0, 1.45, 0), P(0, 1.52, 0), 0.1 * k, 0.1 * k, fill);
  const [hx, hy, hz] = P(0, 1.63, 0);
  shell(batch, hx, hz, hy - 0.11 * k, hy, 0.07 * k, 0.11 * k, fill, 7);
  shell(batch, hx, hz, hy, hy + 0.13 * k, 0.11 * k, 0.03 * k, fill, 7);
}

// --- generic log house -----------------------------------------------------------------------------------------------
function site(at, xz, heading, L, W, plinth = 0.35) {
  const ring = rectangle(xz, heading, L, W);
  const heights = [...ring, xz].map(([x, z]) => at(x, z));
  const gmin = Math.min(...heights), gmax = Math.max(...heights), datum = gmax + plinth;
  return { p: frame(xz, heading, datum), ring, datum, gmin, gmax };
}

function porch(batch, near, p, F, u, width, depth, floor, roofColor, stepsDown, rail = WOOD) {
  const deck = tint(WOOD, 0.95);
  const B = (u0, u1, o0, o1, h0, h1, fill) => {
    const c = [F.at(u0, 0, o0), F.at(u1, 0, o0), F.at(u1, 0, o1), F.at(u0, 0, o1)];
    const lift = (pt, h) => [pt[0], pt[1] + h, pt[2]];
    for (let i = 0; i < 4; i++) batch.quad(lift(c[i], h0), lift(c[(i + 1) % 4], h0), lift(c[(i + 1) % 4], h1), lift(c[i], h1), fill);
    batch.quad(...c.map(pt => lift(pt, h1)), fill);
  };
  B(u - width / 2, u + width / 2, 0, depth, floor - 1.2, floor, deck);
  const steps = Math.max(1, Math.ceil(stepsDown / 0.19));
  for (let k = 0; k < steps; k++) B(u - 0.6, u + 0.6, depth + k * 0.28, depth + (k + 1) * 0.28, floor - stepsDown - 0.3,
    floor - (k + 1) * stepsDown / (steps + 0.001), deck);
  if (!roofColor) return;
  const top = floor + 2.45, fill = color(roofColor);
  for (const k of [-1, 1]) beam(batch, F.at(u + k * (width / 2 - 0.1), floor, depth - 0.12), F.at(u + k * (width / 2 - 0.1), top, depth - 0.12), 0.12, 0.12, rail);
  const half = width / 2 + 0.25, rise = 0.7;
  for (const k of [-1, 1]) batch.quad(F.at(u + k * half, top, depth + 0.3), F.at(u + k * half, top, -0.05),
    F.at(u, top + rise, -0.05), F.at(u, top + rise, depth + 0.3), fill);
  batch.face(F.at(u - half, top, depth + 0.3), F.at(u + half, top, depth + 0.3), F.at(u, top + rise, depth + 0.3), tint(WOOD, 0.85));
  near.add(F.at(u, floor, depth), batch => {
    for (const k of [-1, 1]) railing(batch, [F.at(u + k * (width / 2 - 0.08), floor, 0.1), F.at(u + k * (width / 2 - 0.08), floor, depth - 0.1)], rail);
  });
}

function house(batch, near, at, collision, spec) {
  const L = spec.length, W = spec.width, plinth = spec.plinth ?? 0.35;
  const { p, ring, datum, gmin } = site(at, spec.at, spec.heading, L, W, plinth);
  collision.insert([ring]);
  const tone = logTone(spec.logs ?? '#5b5048'), roofFill = color(spec.roofColor ?? '#7d7a74');
  const eave = spec.eave, ridge = spec.ridge, trim = color(spec.trim ?? '#e9e5da');
  const accent = spec.accent ? color(spec.accent) : null;
  box(batch, p, -L / 2 - 0.05, L / 2 + 0.05, -W / 2 - 0.05, W / 2 + 0.05, gmin - datum - 0.35, 0.02, tint(STONE, 0.78), false);
  // walls
  const stalls = spec.stalls ?? '';
  if (spec.open) {
    logBox(batch, near, p, -L / 2, L / 2, -W / 2, W / 2, 0, 1.05, tone, 0.22);
    for (const [s, q] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) post(batch, p, s, q, 1.0, eave, 0.2, tone.base);
  } else if (spec.walls === 'boards') boardBox(batch, near, p, -L / 2, L / 2, -W / 2, W / 2, 0, eave, color(spec.wallColor), stalls);
  else logBox(batch, near, p, -L / 2, L / 2, -W / 2, W / 2, 0, eave, tone, 0.28, 0.27, stalls);
  if (stalls) {
    const F = face(p, L, W, stalls), bays = Math.max(2, Math.round(F.len / 3.2));
    panel(batch, F, -F.len / 2, F.len / 2, 0, eave, -1.6, tint(tone.base, 0.35));
    for (let k = 0; k <= bays; k++) {
      const u = -F.len / 2 + k * F.len / bays;
      beam(batch, F.at(u, 0, -0.1), F.at(u, eave, -0.1), 0.18, 0.18, tone.base);
    }
    beam(batch, F.at(-F.len / 2, eave - 0.15, -0.1), F.at(F.len / 2, eave - 0.15, -0.1), 0.18, 0.25, tone.base);
    near.add(F.at(0, 0), batch => {
      for (let k = 0; k < bays; k++) {
        const u = -F.len / 2 + (k + 0.5) * F.len / bays;
        panel(batch, F, u - 1.2, u + 1.2, 0.45, 0.55, -0.1, tone.light);
        panel(batch, F, u - 1.2, u + 1.2, 0.95, 1.05, -0.1, tone.light);
      }
    });
  }
  if (spec.floors === 2) {
    for (const side of 'lrab') {
      const F = face(p, L, W, side);
      panel(batch, F, -F.len / 2 - 0.3, F.len / 2 + 0.3, eave / 2 - 0.06, eave / 2 + 0.16, 0.06, tint(trim, 0.8));
    }
  }
  // roof and gables
  const half = W / 2;
  if (spec.roof === 'hip') hipRoof(batch, p, -L / 2, L / 2, half, eave, ridge, roofFill, 0.55);
  else if (spec.twin) {
    for (const k of [-1, 1]) gableRoof(batch, p, -L / 2, L / 2, W / 4, eave, ridge - 1.2, roofFill, 0.35, 0.4, k * W / 4);
  } else gableRoof(batch, p, -L / 2, L / 2, half, eave, ridge, roofFill, spec.over ?? 0.5, 0.45);
  if (spec.roof !== 'hip') {
    const gableKind = spec.gable ?? 'logs';
    const halves = spec.twin ? [[-W / 2, 0, ridge - 1.2], [0, W / 2, ridge - 1.2]] : [[-W / 2, W / 2, ridge]];
    for (const s of [-L / 2, L / 2]) {
      for (const [q0, q1, top] of halves) {
        const side = s > 0 ? 'a' : 'b', qm = (q0 + q1) / 2;
        const painted = gableKind === 'painted' && (spec.gableSides ?? 'ab').includes(side);
        if (gableKind === 'logs' && !spec.open && spec.walls !== 'boards') {
          const n = Math.max(2, Math.round((top - eave) / 0.27)), step = (top - eave) / n;
          for (let i = 0; i < n; i++) {
            const w0 = (q1 - q0) / 2 * (1 - i / n), w1 = (q1 - q0) / 2 * (1 - (i + 1) / n), y = eave + i * step;
            batch.quad(p(s, qm - w0, y), p(s, qm + w0, y), p(s, qm + w1, y + step), p(s, qm - w1, y + step), i % 2 ? tone.light : tone.dark);
          }
        } else {
          const fill = painted ? color(spec.gableColor) : color(spec.gableColor ?? spec.wallColor ?? '#8a7560');
          batch.face(p(s, q0, eave), p(s, q1, eave), p(s, qm, top), fill);
        }
        near.add(p(s, qm, eave), batch => {
          const out = s > 0 ? 0.05 : -0.05;
          if (gableKind !== 'logs' || spec.walls === 'boards') {
            const fill = color(spec.gableColor ?? spec.wallColor ?? '#8a7560'), seam = tint(fill, 0.72);
            for (let q = q0 + 0.3; q < q1 - 0.2; q += 0.3) {
              const hTop = top - (top - eave) * Math.abs(q - qm) / ((q1 - q0) / 2);
              beam(batch, p(s + out, q, eave + 0.05), p(s + out, q, hTop - 0.05), 0.02, 0.04, seam);
            }
          }
          if (painted) {   // painted gable: white carved cornice and red-yellow flowers on dark blue (photo wm-2617122)
            const k = (top - eave) / ((q1 - q0) / 2);
            for (const dir of [-1, 1]) beam(batch, p(s + out * 2, qm + dir * (q1 - q0) / 2, eave + 0.05), p(s + out * 2, qm, top + 0.05), 0.18, 0.22, trim);
            beam(batch, p(s + out * 2, q0, eave), p(s + out * 2, q1, eave), 0.12, 0.3, trim);
            const flowers = [['#c8352b', 0, 0.38, 0.55], ['#e3b23c', -1.3, 0.22, 0.38], ['#e3b23c', 1.3, 0.22, 0.38],
              ['#c8352b', -2.4, 0.12, 0.3], ['#c8352b', 2.4, 0.12, 0.3], ['#e8e2d0', -0.7, 0.55, 0.22], ['#e8e2d0', 0.7, 0.55, 0.22]];
            for (const [c, dq, hk, r] of flowers) {
              const y = eave + 0.3 + (top - eave - 0.3) * hk, q = qm + dq;
              if (Math.abs(dq) * k + 0.4 > top - y) continue;
              for (let i = 0; i < 6; i++) {
                const a0 = i / 6 * TAU, a1 = (i + 1) / 6 * TAU;
                batch.face(p(s + out * 3, q, y), p(s + out * 3, q + Math.cos(a0) * r, y + Math.sin(a0) * r),
                  p(s + out * 3, q + Math.cos(a1) * r, y + Math.sin(a1) * r), color(c));
              }
            }
          }
        });
      }
    }
  }
  near.add(p(0, 0, ridge), batch => {
    if (spec.roof === 'hip') return;
    if (spec.twin) for (const k of [-1, 1]) roofSeams(batch, p, -L / 2, L / 2, W / 4, eave, ridge - 1.2, roofFill, 0.35, 0.4, 0.6, k * W / 4);
    else roofSeams(batch, p, -L / 2, L / 2, half, eave, ridge, roofFill, spec.over ?? 0.5, 0.45);
  });
  // openings
  for (const [side, count, w, h, sill, from = 0.12, to = 0.88] of spec.windows ?? []) {
    const F = face(p, L, W, side);
    for (let k = 0; k < count; k++) {
      const t = count === 1 ? (from + to) / 2 : from + (to - from) * (k + 0.5) / count;
      windowAt(batch, near, F, (t - 0.5) * F.len, sill, w, h, trim, { carved: spec.carved, accent });
    }
  }
  for (const side of spec.gableWindows ?? []) {
    const F = face(p, L, W, side);
    windowAt(batch, near, F, 0, eave + 0.7, 1.3, 1.0, trim);
  }
  for (const [side, t, w, h, fill] of spec.doors ?? []) doorAt(batch, near, face(p, L, W, side), (t - 0.5) * face(p, L, W, side).len, w, h, fill);
  for (const [side, t, w, d, lift, roofColor] of spec.porches ?? []) {
    const F = face(p, L, W, side), u = (t - 0.5) * F.len, [x, , z] = F.at(u, 0, d + 0.6);
    porch(batch, near, p, F, u, w, d, 0, roofColor ?? spec.roofColor, Math.max(0.2, datum - at(x, z)));
  }
  if (spec.balcony) {
    const [side, t, w, d, hb] = spec.balcony, F = face(p, L, W, side), u = (t - 0.5) * F.len;
    const deck = tint(WOOD, 0.92);
    batch.quad(F.at(u - w / 2, hb, 0), F.at(u + w / 2, hb, 0), F.at(u + w / 2, hb, d), F.at(u - w / 2, hb, d), deck);
    batch.quad(F.at(u - w / 2, hb - 0.2, d), F.at(u + w / 2, hb - 0.2, d), F.at(u + w / 2, hb, d), F.at(u - w / 2, hb, d), deck);
    panel(batch, F, u - w / 2, u + w / 2, hb, hb + 1.0, d - 0.04, color('#c99a5a'));
    for (const k of [-1, 1]) {
      const [x, , z] = F.at(u + k * (w / 2 - 0.1), 0, d - 0.1);
      beam(batch, [x, at(x, z) - 0.1, z], F.at(u + k * (w / 2 - 0.1), eave, d - 0.1), 0.16, 0.16, tint(WOOD, 0.8));
    }
    near.add(F.at(u, hb, d), batch => {
      for (let k = 0; k <= Math.round(w / 0.18); k++) panel(batch, F, u - w / 2 + k * 0.18 - 0.03, u - w / 2 + k * 0.18 + 0.03, hb + 0.05, hb + 0.95, d - 0.01, tint(WOOD, 0.7));
    });
  }
  if (spec.sign) {
    const [side, t, w, h, y, fill] = spec.sign, F = face(p, L, W, side), u = (t - 0.5) * F.len;
    panel(batch, F, u - w / 2, u + w / 2, y, y + h, 0.08, color(fill));
    near.add(F.at(u, y), batch => panel(batch, F, u - w / 2 + 0.08, u + w / 2 - 0.08, y + 0.08, y + h - 0.08, 0.09, tint(color(fill), 0.75)));
  }
  if (spec.chimney) {
    const [s, q] = spec.chimney;
    box(batch, p, s - 0.35, s + 0.35, q - 0.35, q + 0.35, eave, ridge + 0.6, BRICK);
  }
  if (spec.dormer) {   // mezzanine gable over the long wall
    const [side, t, w, h] = spec.dormer, sgn = side === 'r' ? 1 : -1, s = (t - 0.5) * L, slope = (ridge - eave) / half;
    const qOut = sgn * half, qIn = sgn * (half - 2.4), top = eave + h, wall = color(spec.gableColor ?? '#c9a46e');
    const fq = (q, k) => p(s + k * w / 2, q, 0);
    batch.quad(p(s - w / 2, qOut, eave - 0.2), p(s + w / 2, qOut, eave - 0.2), p(s + w / 2, qOut, top), p(s - w / 2, qOut, top), wall);
    batch.face(p(s - w / 2 - 0.2, qOut, top), p(s + w / 2 + 0.2, qOut, top), p(s, qOut, top + w / 2 * 0.8), wall);
    for (const k of [-1, 1]) {
      batch.quad(p(s + k * (w / 2 + 0.25), qOut + sgn * 0.3, top - 0.05), p(s + k * (w / 2 + 0.25), qIn, top - 0.05),
        p(s, qIn, top + w / 2 * 0.8 + 0.1), p(s, qOut + sgn * 0.3, top + w / 2 * 0.8 + 0.1), roofFill);
      batch.quad(p(s + k * w / 2, qOut, eave - 0.2), p(s + k * w / 2, qOut, top), p(s + k * w / 2, qIn, top),
        p(s + k * w / 2, qIn, Math.max(eave, top - (half - Math.abs(qIn)) * 0)), wall);
    }
    void fq; void slope;
    windowAt(batch, near, face(p, 2 * s + 0.001, 2 * Math.abs(qOut), side, s - w / 2, s + w / 2, -half, half), 0, eave + 0.35, 0.9, 0.9, trim);
  }
  if (spec.tower) {
    const t = spec.tower, top = t.top - t.lookout - t.roof, wall = color(t.color), s = t.s, hs = t.half;
    boardBox(batch, near, p, s - hs, s + hs, -hs, hs, ridge - 1.4, top, wall);
    box(batch, p, s - hs - 0.15, s + hs + 0.15, -hs - 0.15, hs + 0.15, top, top + 0.12, tint(wall, 0.8));
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) post(batch, p, s + a * (hs - 0.05), b * (hs - 0.05), top, top + t.lookout, 0.12, wall);
    box(batch, p, s - hs, s + hs, -hs, hs, top + 0.12, top + 0.75, tint(wall, 0.92), false);
    pyramid(batch, p, s, 0, hs + 0.35, top + t.lookout, top + t.lookout + t.roof, color(t.roofColor));
  }
  if (spec.forge) {   // open smithy shed at the b end with a brick forge and an anvil
    const s0 = -L / 2 - 4.2, s1 = -L / 2;
    for (const [s, q] of [[s0 + 0.15, -W / 2 + 0.15], [s0 + 0.15, W / 2 - 0.15], [s1 - 0.1, -W / 2 + 0.15], [s1 - 0.1, W / 2 - 0.15]]) post(batch, p, s, q, gmin - datum - 0.1, eave - 0.2, 0.18, tone.base);
    gableRoof(batch, p, s0, s1, W / 2, eave - 0.2, ridge - 0.5, roofFill, 0.4, 0.3);
    box(batch, p, s0 + 0.6, s0 + 1.8, -1.0, 0.4, gmin - datum, 0.9, BRICK);
    box(batch, p, s0 + 1.0, s0 + 1.4, -0.6, 0.0, 0.9, 3.0, BRICK);
    box(batch, p, s0 + 2.6, s0 + 3.0, 0.6, 0.9, gmin - datum, 0.75, IRON);
  }
  return { p, datum, gmin };
}

// --- churches ------------------------------------------------------------------------------------------------------------
// Keel-free kokoshnik: half-ellipse arch over a short base, on the wall face F, tympanum + white outline.
function kokoshnik(batch, F, u, h, w, rise, tympanum, rim, off = 0.03) {
  const n = 9, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = Math.PI * i / n;
    pts.push([u - Math.cos(t) * w / 2, h + 0.18 + Math.sin(t) * rise]);
  }
  for (let i = 0; i < n; i++) batch.face(F.at(u, h, off), F.at(pts[i][0], pts[i][1], off), F.at(pts[i + 1][0], pts[i + 1][1], off), tympanum);
  batch.quad(F.at(u - w / 2, h, off), F.at(u + w / 2, h, off), F.at(u + w / 2, h + 0.18, off), F.at(u - w / 2, h + 0.18, off), tympanum);
  const k = 0.13;
  for (let i = 0; i < n; i++) {
    const t0 = Math.PI * i / n, t1 = Math.PI * (i + 1) / n;
    const o = (t, e) => [u - Math.cos(t) * (w / 2 + e), h + 0.18 + Math.sin(t) * (rise + e)];
    const [a, b, c, d] = [o(t0, 0), o(t1, 0), o(t1, k), o(t0, k)];
    batch.quad(F.at(a[0], a[1], off + 0.03), F.at(b[0], b[1], off + 0.03), F.at(c[0], c[1], off + 0.03), F.at(d[0], d[1], off + 0.03), rim);
  }
  for (const e of [-1, 1]) panel(batch, F, u + e * (w / 2 + k / 2) - k / 2, u + e * (w / 2 + k / 2) + k / 2, h, h + 0.18, off + 0.03, rim);
}

function church(batch, near, at, collision) {
  const c = layout.church, { apse, quad, refectory, tower, narthex } = c.parts;
  const T = layout.churchTerrace.level, P = c.plinth, p = frame(c.at, c.heading, T);
  const tone = logTone(c.logs), white = color(c.white), roofs = Object.fromEntries(Object.entries(c.roofs).map(([k, v]) => [k, color(v)]));
  const drums = color(c.drums), domes = color(c.domes), crossFill = color(c.crosses), belfry = color(c.belfry);
  const world = (s, q, h) => p(s, q, h), turn = degToRad(c.heading);
  const parts = [[apse[0], apse[1], apse[2]], [quad[0], quad[1], quad[2]], [refectory[0], refectory[1], refectory[2]],
    [tower[0], tower[1], tower[2]], [narthex[0], narthex[1], narthex[2]]];
  const outline = [];
  for (const [s0, s1, h] of parts) outline.push(rectangle(p(( s0 + s1) / 2, 0, 0).filter((_, i) => i !== 1), c.heading, s1 - s0, 2 * h));
  for (const r of outline) collision.insert([r]);
  const low = Math.min(...outline.flat().map(([x, z]) => at(x, z))) - T - 0.4;
  for (const [s0, s1, h] of parts) box(batch, p, s0 - 0.04, s1 + 0.04, -h - 0.04, h + 0.04, low, P, white, false);
  near.add(p(0, 0, P), batch => {
    for (const [s0, s1, h] of parts) box(batch, p, s0 - 0.1, s1 + 0.1, -h - 0.1, h + 0.1, P - 0.08, P + 0.02, tint(white, 0.86), false);
  });
  // apse (east): low log volume with a hipped silver roof
  logBox(batch, near, p, apse[0], apse[1], -apse[2], apse[2], P, apse[3], tone, 0.2);
  hipRoof(batch, p, apse[0] - 0.4, apse[1], apse[2], apse[3], apse[3] + 1.25, roofs.apse, 0.35);
  // quadrangle with four kokoshniks a side, low roof behind them, five domes
  const [q0, q1, qh, qe] = quad, qm = (q0 + q1) / 2;
  logBox(batch, near, p, q0, q1, -qh, qh, P, qe, tone, 0.24);
  for (const side of 'lrab') {
    const F = face(p, q1 - q0, 2 * qh, side, q0, q1, -qh, qh), n = 4, w = F.len / n;
    for (let k = 0; k < n; k++) kokoshnik(batch, F, -F.len / 2 + (k + 0.5) * w, qe, w - 0.08, 1.05, tone.dark, white);
  }
  const plateau = qe + 1.25;
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v], i, all) => [all[i], all[(i + 1) % 4]])) {
    batch.quad(p(qm + a[0] * (qh * 0.98), a[1] * qh * 0.98, qe + 0.05), p(qm + b[0] * (qh * 0.98), b[1] * qh * 0.98, qe + 0.05),
      p(qm + b[0] * 1.25, b[1] * 1.25, plateau), p(qm + a[0] * 1.25, a[1] * 1.25, plateau), roofs.quad);
  }
  batch.quad(p(qm - 1.25, -1.25, plateau), p(qm + 1.25, -1.25, plateau), p(qm + 1.25, 1.25, plateau), p(qm - 1.25, 1.25, plateau), roofs.quad);
  const domeAt = (s, q, base, r, drumH, rd, crossH) => {
    const [x, y, z] = world(s, q, base);
    shell(batch, x, z, y - 0.4, y + drumH, r, r, drums, 12);
    shell(batch, x, z, y + drumH, y + drumH + 0.14, r + 0.07, r + 0.07, drums, 12);
    disc(batch, x, z, y + drumH + 0.14, r + 0.07, drums, 12);
    onion(batch, x, z, y + drumH + 0.12, rd, domes, 14);
    cross(batch, x, y + drumH + 0.12 + rd * 1.8, z, crossH, crossFill, turn);
    near.add([x, y, z], batch => {
      for (let i = 0; i < 8; i++) {   // dark window slits and ornament of the drums
        const t = i / 8 * TAU;
        const px = x + Math.cos(t) * (r + 0.01), pz = z + Math.sin(t) * (r + 0.01);
        beam(batch, [px, y + drumH * 0.3, pz], [px, y + drumH * 0.75, pz], r * 0.22, 0.02, tint(GLASS, 1.2));
      }
      shell(batch, x, z, y + drumH * 0.88, y + drumH * 0.92, r + 0.015, r + 0.015, color('#8ba4b4'), 12);
    });
  };
  domeAt(qm, 0, plateau, 0.8, 1.9, 1.0, 2.2);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) domeAt(qm + a * (qh - 0.75), b * (qh - 0.75), qe + 0.55, 0.42, 1.25, 0.55, 1.35);
  // refectory
  const [r0, r1, rh, re, rr] = refectory;
  logBox(batch, near, p, r0, r1, -rh, rh, P, re, tone, 0.22);
  gableRoof(batch, p, r0, r1, rh, re, rr, roofs.refectory, 0.45, 0.05);
  near.add(p((r0 + r1) / 2, 0, rr), batch => roofSeams(batch, p, r0, r1, rh, re, rr, roofs.refectory, 0.45, 0.05, 0.55));
  // tower with the octagonal open belfry
  const [t0, t1, th, tt] = tower, tm = (t0 + t1) / 2;
  logBox(batch, near, p, t0, t1, -th, th, P, tt, tone, 0.2);
  box(batch, p, t0 - 0.35, t1 + 0.35, -th - 0.35, th + 0.35, tt, tt + 0.22, roofs.tower);
  for (const k of [-1, 1]) batch.quad(p(t0 - 0.35, k * (th + 0.35), tt), p(t1 + 0.35, k * (th + 0.35), tt), p(t1, k * th, tt - 0.5), p(t0, k * th, tt - 0.5), roofs.tower);
  for (const k of [-1, 1]) batch.quad(p(k > 0 ? t1 + 0.35 : t0 - 0.35, -th - 0.35, tt), p(k > 0 ? t1 + 0.35 : t0 - 0.35, th + 0.35, tt), p(k > 0 ? t1 : t0, th, tt - 0.5), p(k > 0 ? t1 : t0, -th, tt - 0.5), roofs.tower);
  {
    const [x, y, z] = world(tm, 0, tt + 0.22);
    shell(batch, x, z, y, y + 1.0, 1.2, 1.2, belfry, 8);
    disc(batch, x, z, y + 1.0, 1.2, tint(belfry, 0.8), 8);
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8 * TAU;
      beam(batch, [x + Math.cos(t) * 1.08, y + 1.0, z + Math.sin(t) * 1.08], [x + Math.cos(t) * 1.08, y + 2.55, z + Math.sin(t) * 1.08], 0.13, 0.13, WHITE);
    }
    shell(batch, x, z, y + 2.5, y + 2.75, 1.3, 1.3, belfry, 8);
    disc(batch, x, z, y + 2.5, 1.3, tint(belfry, 0.75), 8);
    lathe(batch, x, z, y + 2.75, HELMET.map(([a, b]) => [a * 1.32, b * 1.05]), domes, 12);
    shell(batch, x, z, y + 3.75, y + 4.05, 0.16, 0.12, domes, 8);
    cross(batch, x, y + 4.0, z, 1.9, crossFill, turn);
    near.add([x, y, z], batch => {
      shell(batch, x, z, y + 1.25, y + 1.95, 0.32, 0.45, color('#5c4a2a'), 10);   // bell
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU, b = (i + 1) / 8 * TAU;
        beam(batch, [x + Math.cos(a) * 1.15, y + 1.6, z + Math.sin(a) * 1.15], [x + Math.cos(b) * 1.15, y + 1.6, z + Math.sin(b) * 1.15], 0.06, 0.06, WHITE);
      }
    });
  }
  // narthex (west) with the light blue roof and a cross on its gable
  const [n0, n1, nh, ne, nr] = narthex;
  logBox(batch, near, p, n0, n1, -nh, nh, P, ne, tone, 0.22);
  gableRoof(batch, p, n0, n1, nh, ne, nr, roofs.narthex, 0.45, 0.4);
  for (const [s0, s1, h, e, r] of [[r0, r1, rh, re, rr], [n0, n1, nh, ne, nr]]) {
    for (const s of [s0, s1]) {
      const n = Math.round((r - e) / 0.27), step = (r - e) / n;
      for (let i = 0; i < n; i++) {
        const w0 = h * (1 - i / n), w1 = h * (1 - (i + 1) / n), y = e + i * step;
        batch.quad(p(s, -w0, y), p(s, w0, y), p(s, w1, y + step), p(s, -w1, y + step), i % 2 ? tone.light : tone.dark);
      }
    }
  }
  near.add(p((n0 + n1) / 2, 0, nr), batch => roofSeams(batch, p, n0, n1, nh, ne, nr, roofs.narthex, 0.45, 0.4, 0.55));
  {
    const [x, y, z] = world(n0 - 0.45, 0, nr);
    cross(batch, x, y - 0.05, z, 1.5, crossFill, turn);
  }
  // windows (white trims, lattice) and icons
  const trim = white;
  const W = (s0, s1, h, side) => face(p, s1 - s0, 2 * h, side, s0, s1, -h, h);
  for (const side of 'lr') {
    windowAt(batch, near, W(q0, q1, qh, side), 0, P + 1.6, 0.9, 1.4, trim, { lattice: true });
    windowAt(batch, near, W(r0, r1, rh, side), 0, P + 1.5, 1.0, 1.3, trim, { lattice: true });
    windowAt(batch, near, W(n0, n1, nh, side), 1.2, P + 1.3, 0.8, 1.1, trim, { lattice: true });
    windowAt(batch, near, W(apse[0], apse[1], apse[2], side), 0, P + 1.4, 0.7, 1.1, trim, { lattice: true });
  }
  windowAt(batch, near, W(apse[0], apse[1], apse[2], 'a'), 0, P + 1.4, 0.7, 1.1, trim, { lattice: true });
  const icon = (F, u, y, w, h) => {
    panel(batch, F, u - w / 2 - 0.08, u + w / 2 + 0.08, y - 0.08, y + h + 0.08, 0.05, color('#c9a650'));
    panel(batch, F, u - w / 2, u + w / 2, y, y + h, 0.07, color('#7a3a2a'));
    near.add(F.at(u, y), batch => {
      panel(batch, F, u - w * 0.3, u + w * 0.3, y + h * 0.15, y + h * 0.55, 0.08, color('#e9e4d8'));
      panel(batch, F, u - w * 0.12, u + w * 0.12, y + h * 0.6, y + h * 0.85, 0.08, color('#d8b46a'));
    });
  };
  icon(W(t0, t1, th, 'l'), 0, P + 4.2, 1.0, 1.3);
  icon(W(n0, n1, nh, 'b'), 0, ne + 0.35, 0.8, 1.0);
  // entrance (objects.json M52: «высокая деревянная лестница-всход с юго-запада»; photos from the pond show it at
  // the west end): door in the west face of the narthex, a landing across it and the stair down to the street on
  // its south half. Stair frame: a — out from the west face, v — across (q of the church).
  const sp = (a, v, h) => p(n0 - a, v, h), { width: sw } = c.stair, land = 1.6, vc = nh - sw / 2 - 0.1;
  doorAt(batch, near, W(n0, n1, nh, 'b'), 0, 1.1, 2.1, '#6b4a30', DARK, P);
  const floor = P, run = 0.3, deck = tint(WOOD, 0.9);
  const foot = sp(land + c.stair.run, vc, 0);
  const drop = Math.max(0.4, floor - (at(foot[0], foot[2]) - T));
  const steps = Math.ceil(drop / 0.18);
  box(batch, sp, 0, land, -nh, nh, low, floor, deck);
  for (let k = 0; k < steps; k++) {
    const a0 = land + k * run, top = floor - (k + 1) * drop / steps;
    box(batch, sp, a0, a0 + run, vc - sw / 2, vc + sw / 2, top - 0.25, top, deck);
  }
  const aEnd = land + steps * run;
  for (const k of [-1, 1]) {
    const v = vc + k * (sw / 2 + 0.05);
    beam(batch, sp(land, v, floor + 1.0), sp(aEnd, v, floor - drop + 1.0), 0.1, 0.12, deck);
    beam(batch, sp(land, v, floor - 0.1), sp(aEnd, v, floor - drop - 0.1), 0.08, 0.3, tint(deck, 0.8));
    post(batch, sp, land, v, floor, floor + 1.0, 0.1, deck);
    post(batch, sp, aEnd - 0.1, v, floor - drop, floor - drop + 1.0, 0.1, deck);
  }
  for (const v of [-nh, nh]) beam(batch, sp(0.05, v, floor + 1.0), sp(land, v, floor + 1.0), 0.1, 0.12, deck);
  beam(batch, sp(land, -nh, floor + 1.0), sp(land, vc - sw / 2 - 0.05, floor + 1.0), 0.1, 0.12, deck);
  near.add(sp(land, vc, floor), batch => {
    for (const k of [-1, 1]) {
      const v = vc + k * (sw / 2 + 0.05);
      for (let i = 1; i < steps; i += 2) {
        const a = land + i * run, top = floor - i * drop / steps;
        beam(batch, sp(a, v, top), sp(a, v, top + 1.0), 0.06, 0.06, deck);
      }
    }
    for (let v = -nh + 0.25; v < vc - sw / 2 - 0.1; v += 0.3) beam(batch, sp(land, v, floor), sp(land, v, floor + 1.0), 0.05, 0.05, deck);
  });
  return T;
}

function iconGate(batch, near) {
  const g = layout.iconGate, at = g.ground, p = frame(g.at, g.heading, at);
  const tone = logTone('#5b5048'), roof = color('#7d7a74'), half = g.span / 2 + g.post;
  for (const k of [-1, 1]) {
    const s0 = k * g.span / 2, s1 = k * (g.span / 2 + g.post);
    logBox(batch, near, p, Math.min(s0, s1), Math.max(s0, s1), -g.post / 2, g.post / 2, -0.3, g.height, tone, 0.16, 0.24);
    for (const side of 'lr') {
      const F = face(p, g.post, g.post, side, Math.min(s0, s1), Math.max(s0, s1), -g.post / 2, g.post / 2);
      panel(batch, F, -0.32, 0.32, 0.9, 1.9, 0.05, color('#c9a650'));
      panel(batch, F, -0.26, 0.26, 0.96, 1.84, 0.07, color(k > 0 ? '#b0402e' : '#3a5c8c'));
    }
  }
  beam(batch, p(-half - 0.3, 0, g.height + 0.15), p(half + 0.3, 0, g.height + 0.15), 0.3, 0.3, tone.base);
  gableRoof(batch, p, -half - 0.1, half + 0.1, 0.9, g.height + 0.35, g.height + 1.15, roof, 0.3, 0.2);
  // the steep central gable facing the path, with an icon cross
  const pf = frame(g.at, g.heading + 90, at), top = g.top;
  gableRoof(batch, pf, -1.25, 1.25, 1.05, g.height + 0.6, top, roof, 0.2, 0.1);
  for (const s of [-1.25, 1.25]) batch.face(pf(s, -1.05, g.height + 0.6), pf(s, 1.05, g.height + 0.6), pf(s, 0, top), tone.base);
  for (const s of [-1.3, 1.3]) {
    batch.quad(pf(s, -0.35, g.height + 1.0), pf(s, 0.35, g.height + 1.0), pf(s, 0.35, g.height + 1.8), pf(s, -0.35, g.height + 1.8), color('#c9a650'));
  }
  const [x, y, z] = pf(0, 0, top);
  cross(batch, x, y, z, 0.9, color('#d8d4c8'), degToRad(g.heading));
}

// Часовня-музей Ермака: сруб; над алтарём поднятый прируб под поперечным щипцом с главой на «гонтовом» барабане,
// над входом восьмигранная звонница с шатром.
function ermak(batch, near, at, collision) {
  const e = layout.ermak, L = e.length, W = e.width;
  const { p, ring, datum, gmin } = site(at, e.at, e.heading, L, W, 0.45);
  collision.insert([ring]);
  const tone = logTone(e.logs), roof = color(e.roofColor), shingle = color(e.shingle), wood = color(e.belfry);
  const turn = degToRad(e.heading);
  box(batch, p, -L / 2, L / 2, -W / 2, W / 2, gmin - datum - 0.3, 0.02, tint(STONE, 0.8), false);
  logBox(batch, near, p, -L / 2, L / 2, -W / 2, W / 2, 0, e.eave, tone);
  gableRoof(batch, p, -L / 2, L / 2, W / 2, e.eave, e.ridge, roof, 0.55, 0.5);
  for (const s of [-L / 2, L / 2]) {
    const n = Math.round((e.ridge - e.eave) / 0.27), step = (e.ridge - e.eave) / n;
    for (let i = 0; i < n; i++) {
      const w0 = W / 2 * (1 - i / n), w1 = W / 2 * (1 - (i + 1) / n), y = e.eave + i * step;
      batch.quad(p(s, -w0, y), p(s, w0, y), p(s, w1, y + step), p(s, -w1, y + step), i % 2 ? tone.light : tone.dark);
    }
  }
  near.add(p(0, 0, e.ridge), batch => roofSeams(batch, p, -L / 2, L / 2, W / 2, e.eave, e.ridge, roof, 0.55, 0.5, 0.5));
  // altar tier (south, s+): raised log box under a cross gable facing east and west (photos pv-609159 1996,
  // yt-OclySYXDDhc-78 2022), the shingled drum and onion on its ridge
  const a0 = 2.3, a1 = 5.7, ah = 2.15, aEave = 6.55, aRidge = 7.75, am = (a0 + a1) / 2, ahs = (a1 - a0) / 2;
  logBox(batch, near, p, a0, a1, -ah, ah, 4.6, aEave, tone, 0.18);
  const [ax, , az] = p(am, 0, 0), pa = frame([ax, az], e.heading + 90, datum);
  gableRoof(batch, pa, -ah, ah, ahs, aEave, aRidge, roof, 0.4, 0.35);
  for (const s of [-ah, ah]) {
    const n = Math.round((aRidge - aEave) / 0.27), step = (aRidge - aEave) / n;
    for (let i = 0; i < n; i++) {
      const w0 = ahs * (1 - i / n), w1 = ahs * (1 - (i + 1) / n), y = aEave + i * step;
      batch.quad(pa(s, -w0, y), pa(s, w0, y), pa(s, w1, y + step), pa(s, -w1, y + step), i % 2 ? tone.light : tone.dark);
    }
  }
  {
    const [x, y, z] = p(am, 0, aRidge - 0.25);
    shell(batch, x, z, y, y + 0.75, 0.62, 0.62, shingle, 8);
    shell(batch, x, z, y + 0.75, y + 0.9, 0.7, 0.55, tint(shingle, 0.85), 8);
    onion(batch, x, z, y + 0.85, 0.78, shingle, 12);
    cross(batch, x, y + 0.85 + 0.78 * 1.8, z, 1.25, color('#5a5650'), turn);
  }
  // belfry over the north (entrance) end (photo yt-OclySYXDDhc-78, lj-50686): square log tier on the ridge under a
  // cross gable, open octagon of light wood with a balustrade, tall grey tent, small onion
  {
    const R = e.ridge, bs = -4.5, bh = 1.4;
    logBox(batch, near, p, bs - bh, bs + bh, -bh, bh, R - 1.6, R + 0.5, tone, 0.2);
    const [cx, , cz] = p(bs, 0, 0), pc = frame([cx, cz], e.heading + 90, datum);
    gableRoof(batch, pc, -bh - 0.05, bh + 0.05, bh, R + 0.5, R + 1.45, roof, 0.4, 0.35);
    for (const s of [-bh, bh]) batch.face(pc(s, -bh, R + 0.5), pc(s, bh, R + 0.5), pc(s, 0, R + 1.45), tone.dark);
    const [x, y0, z] = p(bs, 0, 0), y = y0 + R + 1.15, r = 1.12;
    shell(batch, x, z, y - 0.3, y, r * 0.95, r * 0.95, tone.base, 8);
    disc(batch, x, z, y, r + 0.08, tint(wood, 0.8), 8);
    shell(batch, x, z, y, y + 0.7, r, r, wood, 8);                         // balustrade
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8 * TAU;
      beam(batch, [x + Math.cos(t) * (r - 0.08), y + 0.7, z + Math.sin(t) * (r - 0.08)], [x + Math.cos(t) * (r - 0.08), y + 1.85, z + Math.sin(t) * (r - 0.08)], 0.13, 0.13, wood);
    }
    shell(batch, x, z, y + 1.85, y + 2.1, r + 0.12, r + 0.12, wood, 8);
    disc(batch, x, z, y + 1.85, r + 0.12, tint(wood, 0.7), 8);
    shell(batch, x, z, y + 2.1, y + 5.3, r + 0.4, 0.17, roof, 8);
    onion(batch, x, z, y + 5.15, 0.3, shingle, 10);
    cross(batch, x, y + 5.15 + 0.55, z, 1.05, color('#5a5650'), turn);
    near.add([x, y, z], batch => {
      shell(batch, x, z, y + 1.0, y + 1.6, 0.24, 0.34, color('#4a3a24'), 10);
      for (let i = 0; i < 24; i++) {
        const t = i / 24 * TAU;
        beam(batch, [x + Math.cos(t) * (r + 0.02), y + 0.05, z + Math.sin(t) * (r + 0.02)], [x + Math.cos(t) * (r + 0.02), y + 0.66, z + Math.sin(t) * (r + 0.02)], 0.06, 0.03, tint(wood, 0.75));
      }
      for (let i = 0; i < 4; i++) {   // shingle courses of the tent
        const h = y + 2.4 + i * 0.7, rr = lerp(r + 0.4, 0.17, (h - y - 2.1) / 3.2) + 0.02;
        shell(batch, x, z, h, h + 0.05, rr, rr - 0.01, tint(roof, 0.82), 8);
      }
    });
  }
  // porch at the north end and windows
  const Fb = face(p, L, W, 'b');
  doorAt(batch, near, Fb, 0, 1.0, 2.0, '#4e3a2a');
  porch(batch, near, p, Fb, 0, 2.4, 1.6, 0, e.roofColor, Math.max(0.3, datum - at(...[Fb.at(0, 0, 2.2)].map(v => [v[0], v[2]])[0])));
  for (const side of 'lr') {
    const F = face(p, L, W, side);
    for (const u of [-3.2, 0, 3.2]) windowAt(batch, near, F, u, 1.15, 0.8, 1.15, color('#9e958a'));
  }
}

// Выставочный зал «Трапезная»: длинный сруб, низкий прируб-притвор с красной дверью, звонница на коньке, две главки.
function refectoryHall(batch, near, at, collision) {
  const e = layout.refectory, L = e.length, W = e.width;
  const { p, ring, datum, gmin } = site(at, e.at, e.heading, L, W, 0.4);
  collision.insert([ring]);
  const tone = logTone(e.logs), roof = color(e.roofColor), turn = degToRad(e.heading), crossFill = color('#9d9a92');
  const m0 = -L / 2 + 3.75, m1 = L / 2, mh = W / 2, me = 3.5, mr = 6.4;
  const n0 = -L / 2, nh = 2.6, ne = 2.7, nr = 4.5;
  box(batch, p, -L / 2, L / 2, -W / 2, W / 2, gmin - datum - 0.3, 0.02, tint(STONE, 0.8), false);
  logBox(batch, near, p, m0, m1, -mh, mh, 0, me, tone);
  logBox(batch, near, p, n0, m0, -nh, nh, 0, ne, tone, 0.22);
  gableRoof(batch, p, m0, m1, mh, me, mr, roof, 0.55, 0.45);
  gableRoof(batch, p, n0, m0, nh, ne, nr, roof, 0.45, 0.4);
  for (const [s, h, e0, r] of [[m0, mh, me, mr], [m1, mh, me, mr], [n0, nh, ne, nr]]) {
    const n = Math.round((r - e0) / 0.27), step = (r - e0) / n;
    for (let i = 0; i < n; i++) {
      const w0 = h * (1 - i / n), w1 = h * (1 - (i + 1) / n), y = e0 + i * step;
      batch.quad(p(s, -w0, y), p(s, w0, y), p(s, w1, y + step), p(s, -w1, y + step), i % 2 ? tone.light : tone.dark);
    }
  }
  near.add(p(0, 0, mr), batch => {
    roofSeams(batch, p, m0, m1, mh, me, mr, roof, 0.55, 0.45, 0.5);
    roofSeams(batch, p, n0, m0, nh, ne, nr, roof, 0.45, 0.4, 0.5);
  });
  // square open belfry on the ridge near the entrance
  const bs = m0 + 1.35, bh = 0.95;
  logBox(batch, near, p, bs - bh, bs + bh, -bh, bh, mr - 1.2, 7.1, tone, 0.14);
  box(batch, p, bs - bh - 0.1, bs + bh + 0.1, -bh - 0.1, bh + 0.1, 7.1, 7.22, tint(tone.base, 0.9));
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) post(batch, p, bs + a * (bh - 0.08), b * (bh - 0.08), 7.22, 8.55, 0.12, tone.light);
  box(batch, p, bs - bh, bs + bh, -bh, bh, 7.22, 7.75, tint(tone.base, 1.05), false);
  pyramid(batch, p, bs, 0, bh + 0.3, 8.55, 9.75, roof);
  {
    const [x, y, z] = p(bs, 0, 9.7);
    cross(batch, x, y, z, 1.25, crossFill, turn);
  }
  for (const [s, h] of [[m1 - 0.3, mr], [n0 + 0.3, nr]]) {
    const [x, y, z] = p(s, 0, h - 0.1);
    shell(batch, x, z, y, y + 0.55, 0.2, 0.2, tone.base, 8);
    onion(batch, x, z, y + 0.5, 0.36, color('#77736c'), 10);
    cross(batch, x, y + 0.5 + 0.36 * 1.8, z, 0.85, crossFill, turn);
  }
  const Fb = face(p, L, W, 'b', n0, m0, -nh, nh);
  doorAt(batch, near, Fb, 0, 1.05, 2.0, e.door);
  panel(batch, Fb, -0.25, 0.25, 2.25, 2.6, 0.06, color('#c9a650'));
  const [x, , z] = Fb.at(0, 0, 1.4);
  porch(batch, near, p, Fb, 0, 2.0, 1.1, 0, null, Math.max(0.25, datum - at(x, z)));
  for (const side of 'lr') {
    const F = face(p, m1 - m0, W, side, m0, m1, -mh, mh);
    for (const u of [-3.6, -0.6, 2.6]) windowAt(batch, near, F, u, 1.2, 0.8, 1.1, color('#8f8a80'));
  }
}

// Никольская часовня (2001–2007): на сваях с обходной галереей, крутая голубая кровля, «бочка» над входом, шатёр с главкой.
function nikolskaya(batch, near, at, collision) {
  const e = layout.nikolskaya, L = e.length, W = e.width, hs = e.stilts;
  const { p, ring, datum, gmin } = site(at, e.at, e.heading, L, W, 0);
  collision.insert([ring]);
  const wood = color(e.wood), blue = color(e.blue), tone = logTone(e.wood), turn = degToRad(e.heading);
  const crossFill = color('#e8e6de');
  for (const s of [-L / 2 + 0.3, -L / 4, 0, L / 4, L / 2 - 0.3]) {
    for (const q of [-W / 2 + 0.3, 0, W / 2 - 0.3]) post(batch, p, s, q, gmin - datum - 0.3, hs, 0.24, tint(wood, 0.85));
  }
  for (const q of [-W / 2 + 0.3, W / 2 - 0.3]) {
    for (const s of [-L / 2 + 0.3, L / 2 - 0.3]) beam(batch, p(s, q, gmin - datum + 0.05), p(s * 0.6, q, hs - 0.1), 0.14, 0.14, tint(wood, 0.8));
  }
  box(batch, p, -L / 2, L / 2, -W / 2, W / 2, hs - 0.18, hs, tint(wood, 0.9), true, true);
  const ie = 4.4, ce = 4.05, cr = 7.6;
  logBox(batch, near, p, -2.9, 3.4, -2.15, 2.15, hs, ie, tone, 0.2);
  for (let k = 0; k <= 10; k++) {
    const s = -L / 2 + 0.12 + k * (L - 0.24) / 10;
    for (const q of [-W / 2 + 0.12, W / 2 - 0.12]) post(batch, p, s, q, hs, ce, 0.13, wood);
  }
  for (let k = 0; k <= 6; k++) {
    const q = -W / 2 + 0.12 + k * (W - 0.24) / 6;
    post(batch, p, L / 2 - 0.12, q, hs, ce, 0.13, wood);
    if (Math.abs(q) > 0.8) post(batch, p, -L / 2 + 0.12, q, hs, ce, 0.13, wood);
  }
  for (const side of 'lrab') {
    const F = face(p, L - 0.24, W - 0.24, side);
    panel(batch, F, -F.len / 2, F.len / 2, hs + 0.82, hs + 0.95, 0, tint(wood, 1.05));
    if (side === 'b') {
      panel(batch, F, -F.len / 2, -0.8, hs, hs + 0.15, 0, tint(wood, 0.9));
      panel(batch, F, 0.8, F.len / 2, hs, hs + 0.15, 0, tint(wood, 0.9));
    } else panel(batch, F, -F.len / 2, F.len / 2, hs, hs + 0.15, 0, tint(wood, 0.9));
    near.add(F.at(0, hs), batch => {
      for (let u = -F.len / 2 + 0.15; u < F.len / 2; u += 0.22) {
        if (side === 'b' && Math.abs(u) < 0.8) continue;
        beam(batch, F.at(u, hs + 0.15, 0), F.at(u, hs + 0.82, 0), 0.07, 0.07, tint(wood, 0.95));
      }
    });
  }
  gableRoof(batch, p, -L / 2, L / 2, W / 2, ce, cr, blue, 0.45, 0.35);
  batch.face(p(L / 2, -2.15, ie), p(L / 2, 2.15, ie), p(L / 2, 0, cr - 0.5), tone.dark);
  for (const s of [-L / 2, L / 2]) batch.face(p(s, -W / 2, ce), p(s, W / 2, ce), p(s, 0, cr), tint(wood, 0.92));
  // "bochka" keel gable over the entrance (north end), half as wide as the roof, rising over its ridge
  const s = -L / 2 - 0.3, kh = 1.75, base = ce + 1.25, peak = cr + 0.95, pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, q = -kh + t * kh;
    const rise = t < 0.75 ? Math.sin(t / 0.75 * Math.PI / 2) * 0.78 : 0.78 + 0.22 * ((t - 0.75) / 0.25) ** 1.6;
    pts.push([q, base + (peak - base) * rise]);
  }
  const keel = [...pts, ...pts.slice(0, -1).reverse().map(([q, h]) => [-q, h])];
  for (let i = 1; i < keel.length; i++) batch.face(p(s, 0, base), p(s, keel[i - 1][0], keel[i - 1][1]), p(s, keel[i][0], keel[i][1]), wood);
  for (let i = 1; i < keel.length; i++) {
    const [q0, h0] = keel[i - 1], [q1, h1] = keel[i];
    batch.quad(p(s - 0.02, q0, h0), p(s - 0.02, q1, h1), p(s + 2.2, q1 * 0.92, h1 - 0.1), p(s + 2.2, q0 * 0.92, h0 - 0.1), blue);
  }
  {
    const [x, y, z] = p(s - 0.05, 0, peak);
    cross(batch, x, y, z, 1.4, crossFill, turn);
    near.add([x, y, z], batch => {
      const F = face(p, L + 0.95, W, 'b');
      panel(batch, F, -0.1, 0.1, base + 0.55, base + 2.1, 0.18, color('#d8b46a'));
      panel(batch, F, -0.45, 0.45, base + 1.55, base + 1.7, 0.18, color('#d8b46a'));
    });
  }
  // tall blue tent with an onion over the south part
  const ts = 1.3, th = 1.15;
  box(batch, p, ts - th, ts + th, -th, th, cr - 1.6, cr + 0.9, tint(wood, 0.95));
  pyramid(batch, p, ts, 0, th + 0.4, cr + 0.9, cr + 1.3, blue, th + 0.05);
  pyramid(batch, p, ts, 0, th + 0.05, cr + 1.3, cr + 4.2, blue, 0.18);
  {
    const [x, y, z] = p(ts, 0, cr + 4.15);
    onion(batch, x, z, y, 0.42, blue, 12);
    cross(batch, x, y + 0.76, z, 1.35, crossFill, turn);
  }
  near.add(p(0, 0, cr), batch => roofSeams(batch, p, -L / 2, L / 2, W / 2, ce, cr, blue, 0.45, 0.35, 0.5));
  // row of memorial crosses (golubtsy) along the east side
  for (let k = 0; k < 5; k++) {
    const [x, , z] = p(-3.2 + k * 1.6, -W / 2 - 1.3, 0), g = at(x, z);
    cross(batch, x, g - 0.2, z, 2.0, color('#8a6440'), turn + Math.PI / 2);
    const pf = frame([x, z], e.heading, g);
    gableRoof(batch, pf, -0.25, 0.25, 0.32, 1.85, 2.1, color('#6a5440'), 0.05, 0.02);
  }
}

// --- small forms --------------------------------------------------------------------------------------------------------
function canopy(batch, near, at, collision, xz, heading, L, W, eave, ridge, roofColor, postColor = WOOD) {
  const { p, datum, gmin } = site(at, xz, heading, L, W, 0.15);
  for (const s of [-L / 2 + 0.15, 0, L / 2 - 0.15]) for (const q of [-W / 2 + 0.15, W / 2 - 0.15]) post(batch, p, s, q, gmin - datum, eave, 0.18, postColor);
  for (const q of [-W / 2 + 0.15, W / 2 - 0.15]) beam(batch, p(-L / 2, q, eave - 0.1), p(L / 2, q, eave - 0.1), 0.18, 0.22, postColor);
  const fill = color(roofColor);
  gableRoof(batch, p, -L / 2, L / 2, W / 2, eave, ridge, fill, 0.35, 0.35);
  for (const s of [-L / 2, L / 2]) batch.face(p(s, -W / 2, eave), p(s, W / 2, eave), p(s, 0, ridge), tint(postColor, 0.9));
  near.add(p(0, 0, ridge), batch => roofSeams(batch, p, -L / 2, L / 2, W / 2, eave, ridge, fill, 0.35, 0.35, 0.5));
  box(batch, p, -L / 2, L / 2, -W / 2, W / 2, gmin - datum - 0.1, 0.0, tint(GREY, 1.15));
  return { p, datum };
}

function katyusha(batch, near, at, collision) {
  const k = layout.katyusha;
  const { p } = canopy(batch, near, at, collision, k.at, k.heading, k.length, k.width, 3.1, 4.3, k.roofColor);
  const olive = color('#4f5b3a'), dark = color('#262722'), wheel = color('#1f1f1d');
  // ZIS-6 with the BM-13 launcher, nose to the south (s+)
  box(batch, p, -3.2, 3.3, -0.85, 0.85, 0.55, 0.85, dark);
  box(batch, p, 1.7, 3.3, -0.55, 0.55, 0.85, 1.55, olive);                 // bonnet
  box(batch, p, 0.5, 1.7, -1.0, 1.0, 0.85, 2.3, olive);                    // cab
  box(batch, p, 0.55, 1.68, -0.95, 0.95, 1.6, 2.15, tint(GLASS, 1.3), false);
  for (const s of [2.6, -1.4, -2.6]) {
    for (const q of [-0.95, 0.95]) {
      const [x, y, z] = p(s, q, 0.48), [x2, , z2] = p(s, q + Math.sign(q) * 0.3, 0.48);
      pipe(batch, [[x, y, z], [x2, y, z2]], 0.48, wheel, 10, true);
    }
  }
  box(batch, p, -3.2, 0.4, -1.1, 1.1, 0.85, 1.1, olive);                    // platform
  const rail = s => p(s, 0, 1.3 + (0.4 - s) * 0.3);
  for (let i = 0; i < 8; i++) {
    const q = -0.9 + i * 1.8 / 7;
    beam(batch, [rail(0.2)[0] + 0, rail(0.2)[1], rail(0.2)[2]].map((v, j) => v + (j === 0 ? 0 : 0)), rail(0.2), 0.01, 0.01, olive);
    beam(batch, p(0.2, q, 1.35), p(-3.6, q, 2.55), 0.1, 0.16, olive);
  }
  beam(batch, p(-0.2, -1.0, 1.15), p(-0.2, 1.0, 1.15), 0.2, 0.3, olive);
  beam(batch, p(-2.8, -1.0, 2.25), p(-2.8, 1.0, 2.25), 0.15, 0.15, olive);
  for (const q of [-0.8, 0.8]) beam(batch, p(-2.8, q, 1.1), p(-2.8, q, 2.25), 0.12, 0.12, olive);
  void collision;
}

function fireCanopy(batch, near, at, collision) {
  const k = layout.fireCanopy;
  const { p } = canopy(batch, near, at, collision, k.at, k.heading, k.length, k.width, 2.5, 3.9, '#7d7a74');
  const red = color('#d0392b'), blue = color('#2c6fb5');
  const [a, b] = [p(-1.3, 0, 1.15), p(1.3, 0, 1.15)];
  pipe(batch, [a, b], 0.6, red, 12, true);
  beam(batch, p(-1.6, 0, 0.55), p(2.6, 0, 0.55), 0.9, 0.12, blue);
  for (const s of [-1.0, 1.0]) for (const q of [-0.75, 0.75]) {
    const [x, y, z] = p(s, q, 0.55), [x2, , z2] = p(s, q + Math.sign(q) * 0.1, 0.55);
    pipe(batch, [[x, y, z], [x2, y, z2]], 0.5, blue, 10, true);
  }
  beam(batch, p(1.4, 0, 1.2), p(1.4, 0, 1.75), 0.3, 0.3, red);
}

function carousel(batch, near, at) {
  const c = layout.carousel, [x, z] = c.at, g = at(x, z), r = c.radius, n = c.segments.length;
  const red = color('#c8352b'), yellow = color('#e8c030');
  shell(batch, x, z, g - 0.3, g + 0.55, r + 0.15, r + 0.15, red, n);
  near.add([x, g, z], batch => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n * TAU;
      beam(batch, [x + Math.cos(t) * (r + 0.17), g + 0.12, z + Math.sin(t) * (r + 0.17)], [x + Math.cos(t) * (r + 0.17), g + 0.45, z + Math.sin(t) * (r + 0.17)], 0.7, 0.02, yellow);
    }
    for (let i = 0; i < 6; i++) {   // seats/horses
      const t = i / 6 * TAU;
      box(batch, frame([x + Math.cos(t) * 2.2, z + Math.sin(t) * 2.2], i * 60, g), -0.5, 0.5, -0.2, 0.2, 0.55, 1.2, color(c.segments[i * 2]));
    }
  });
  disc(batch, x, z, g + 0.55, r + 0.15, color('#b08a5a'), n);
  for (let i = 0; i < n; i++) {
    const t = i / n * TAU;
    beam(batch, [x + Math.cos(t) * (r - 0.1), g + 0.55, z + Math.sin(t) * (r - 0.1)], [x + Math.cos(t) * (r - 0.1), g + c.eave, z + Math.sin(t) * (r - 0.1)], 0.14, 0.14, color('#e8e2d0'));
  }
  shell(batch, x, z, g + 0.55, g + c.eave + 0.4, 0.2, 0.2, yellow, 8);
  shell(batch, x, z, g + c.eave, g + c.eave + 0.45, r + 0.3, r + 0.3, red, n);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU, rr = r + 0.3;
    batch.face([x + Math.cos(a) * rr, g + c.eave + 0.45, z + Math.sin(a) * rr], [x + Math.cos(b) * rr, g + c.eave + 0.45, z + Math.sin(b) * rr],
      [x, g + c.top - 0.5, z], color(c.segments[i]));
  }
  shell(batch, x, z, g + c.top - 0.55, g + c.top, 0.22, 0.04, yellow, 8);
}

function tradeRows(batch, near, at, collision) {
  const t = layout.tradeRows, n = t.stalls, step = t.length / n;
  const { p, datum, gmin } = site(at, t.at, t.heading, t.length, t.width, 0.1);
  const awning = color('#f1efe8'), wood = color('#b08a5a');
  for (let i = 0; i < n; i++) {
    const s0 = -t.length / 2 + i * step + 0.15, s1 = s0 + step - 0.3, sm = (s0 + s1) / 2;
    for (const [s, q] of [[s0, -t.width / 2 + 0.2], [s1, -t.width / 2 + 0.2], [s0, t.width / 2 - 0.2], [s1, t.width / 2 - 0.2]]) post(batch, p, s, q, gmin - datum, 2.2, 0.1, wood);
    box(batch, p, s0, s1, 0.4, 1.2, gmin - datum, 0.95, tint(wood, 0.9));
    const pf = frame(p(sm, 0, 0).filter((_, j) => j !== 1), t.heading + 90, datum);
    gableRoof(batch, pf, -t.width / 2, t.width / 2, step / 2 - 0.1, 2.2, 3.3, awning, 0.15, 0.25);
    void pf;
  }
  void near; void collision;
}

function stringerBridge(batch, near, at, [a, b], width, deckLift, { roof = null, wood = WOOD, rail = null } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), heading = THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], a[1] - b[1]));
  const level = Math.max(at(...a), at(...b)) + deckLift;
  const p = frame([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], heading, level), half = width / 2, deck = tint(wood, 0.92);
  box(batch, p, -len / 2 - 0.6, len / 2 + 0.6, -half, half, -0.12, 0, deck);
  for (const q of [-half + 0.15, half - 0.15]) beam(batch, p(-len / 2 - 0.6, q, -0.3), p(len / 2 + 0.6, q, -0.3), 0.22, 0.3, tint(wood, 0.7));
  for (const s of [-len / 2, -len / 6, len / 6, len / 2]) {
    for (const q of [-half + 0.15, half - 0.15]) {
      const [x, , z] = p(s, q, 0);
      beam(batch, [x, at(x, z) - 0.6, z], p(s, q, -0.3), 0.2, 0.2, tint(wood, 0.6));
    }
  }
  const posts = Math.max(2, Math.round(len / 1.8));
  for (let k = 0; k <= posts; k++) {
    const s = -len / 2 - 0.5 + k * (len + 1) / posts;
    for (const q of [-half, half]) post(batch, p, s, q, 0, roof ? 2.35 : 1.0, rail ? 0.06 : 0.11, rail ?? wood);
  }
  for (const q of [-half, half]) {
    beam(batch, p(-len / 2 - 0.5, q, 1.0), p(len / 2 + 0.5, q, 1.0), rail ? 0.07 : 0.1, rail ? 0.07 : 0.12, rail ?? wood);
    beam(batch, p(-len / 2 - 0.5, q, 0.5), p(len / 2 + 0.5, q, 0.5), 0.06, 0.08, rail ?? wood);
  }
  if (roof) {
    const fill = color(roof);
    for (const q of [-half, half]) beam(batch, p(-len / 2 - 0.5, q, 2.35), p(len / 2 + 0.5, q, 2.35), 0.14, 0.18, wood);
    gableRoof(batch, p, -len / 2 - 0.5, len / 2 + 0.5, half, 2.42, 3.5, fill, 0.35, 0.25);
    for (const s of [-len / 2 - 0.5, len / 2 + 0.5]) batch.face(p(s, -half, 2.42), p(s, half, 2.42), p(s, 0, 3.5), tint(wood, 0.85));
    near.add(p(0, 0, 3.5), batch => roofSeams(batch, p, -len / 2 - 0.5, len / 2 + 0.5, half, 2.42, 3.5, fill, 0.35, 0.25, 0.5));
  }
  near.add(p(0, 0, 0), batch => {
    for (let s = -len / 2 - 0.5; s < len / 2 + 0.5; s += 0.25) beam(batch, p(s, -half + 0.05, 0.012), p(s, half - 0.05, 0.012), 0.02, 0.01, tint(wood, 0.7));
  });
  return { p, level };
}

// Водяная мельница: две клети на сваях по обоим берегам (контур M12, ось 133°), подливное колесо Ø3,5 у юго-восточной
// клети, пешеходный мост с красными перилами выше по течению, дощатый настил вдоль берега.
function mill(batch, near, at, collision, group, wheels) {
  const m = layout.mill, logs = logTone(m.logs), roof = color(m.roofColor);
  // footbridge with red steel handrails upstream of the mill (OSM 725469902; photos are taken from it)
  stringerBridge(batch, near, at, m.line, 1.8, 0.7, { rail: color('#a0342c') });
  drapeRibbon(batch, m.walk, at, 1.1, 0.16, tint(WOOD, 0.9), 1.5);   // plank walk along the bank to the wheel
  const levels = [];
  for (const [i, [x, z, heading]] of m.barns.entries()) {
    const L = 4.0, W = 3.5, { p, ring, datum, gmin } = site(at, [x, z], heading, L, W, 0.6);
    collision.insert([ring]);
    for (const s of [-L / 2 + 0.2, L / 2 - 0.2]) for (const q of [-W / 2 + 0.2, W / 2 - 0.2]) post(batch, p, s, q, gmin - datum - 0.8, 0, 0.26, tint(logs.base, 0.6));
    logBox(batch, near, p, -L / 2, L / 2, -W / 2, W / 2, 0, 2.35, logs, 0.24);
    gableRoof(batch, p, -L / 2, L / 2, W / 2, 2.35, 3.9, roof, 0.45, 0.4);
    for (const s of [-L / 2, L / 2]) batch.face(p(s, -W / 2, 2.35), p(s, W / 2, 2.35), p(s, 0, 3.9), color('#c9a46e'));
    near.add(p(0, 0, 3.9), batch => roofSeams(batch, p, -L / 2, L / 2, W / 2, 2.35, 3.9, roof, 0.45, 0.4, 0.4));
    const F = face(p, L, W, 'b');
    doorAt(batch, near, F, 0, 0.9, 1.8, '#6a4a30');
    windowAt(batch, near, face(p, L, W, i ? 'l' : 'r'), 0, 0.9, 0.55, 0.55, color('#c9a46e'));
    // terrace with a railing over the stream on the second barn (photo lj-50755)
    if (i === 1) {
      box(batch, p, -L / 2, L / 2 + 1.6, -W / 2 - 1.4, -W / 2, -0.12, 0, tint(WOOD, 0.95));
      near.add(p(0, -W / 2 - 1.4, 0), batch => railing(batch, [p(-L / 2, -W / 2 - 1.35, 0), p(L / 2 + 1.55, -W / 2 - 1.35, 0), p(L / 2 + 1.55, -W / 2, 0)], tint(WOOD, 0.85)));
    }
    levels.push({ p, datum, x, z, heading });
  }
  // the wheel turns in the stream between the barns, axle along the barn's q axis
  const barn = levels[0], [wx, , wz] = barn.p(0, layout.mill.wheelOffset ?? 2.7, 0);
  const r = m.wheel / 2, water = at(wx, wz) + 0.1, axle = water + r - 0.15;
  const t = degToRad(barn.heading), ax = Math.cos(t), az = Math.sin(t);   // axle direction (q axis of the barn)
  const pivot = new THREE.Group();
  pivot.position.set(wx, axle, wz);
  pivot.rotation.y = Math.atan2(-az, ax);
  const spin = new THREE.Group();
  pivot.add(spin);
  const wheel = new (batch.constructor)(), fill = color(m.wheelColor), rim = tint(fill, 1.15);
  const W = (u, a, rr) => [u, Math.sin(a) * rr, Math.cos(a) * rr];
  const segs = 16;
  for (const u of [-0.42, 0.42]) {
    for (let i = 0; i < segs; i++) {
      const a = i / segs * TAU, b = (i + 1) / segs * TAU;
      beam(wheel, W(u, a, r - 0.08), W(u, b, r - 0.08), 0.1, 0.16, rim);
      beam(wheel, W(u, a, r * 0.62), W(u, b, r * 0.62), 0.07, 0.1, fill);
    }
    for (let i = 0; i < 8; i++) beam(wheel, W(u, i / 8 * TAU, 0.2), W(u, i / 8 * TAU, r - 0.1), 0.08, 0.1, fill);
  }
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * TAU;
    beam(wheel, W(-0.47, a, r - 0.25), W(0.47, a, r - 0.25), 0.04, 0.42, tint(fill, 0.9));
  }
  pipe(wheel, [[-0.9, 0, 0], [0.9, 0, 0]], 0.13, IRON, 8, true);
  const mesh = wheel.mesh(worksMaterial);
  mesh.castShadow = true;
  mesh.name = 'Этнопарк: мельничное колесо';
  spin.add(mesh);
  group.add(pivot);
  wheels.push({ spin, speed: 0.55 });
  // undershot wheel (photos 2021-2023: no flume): axle bearing posts only
  for (const u of [-0.75, 0.75]) beam(batch, [wx + ax * u, water - 0.4, wz + az * u], [wx + ax * u, axle + 0.1, wz + az * u], 0.18, 0.18, tint(fill, 0.8));
}

function coveredBridge(batch, near, at) {
  const b = layout.coveredBridge;
  stringerBridge(batch, near, at, b.line, b.width, 0.85, { roof: '#7d7a74', wood: color('#a9875c') });
}

// Портал водопропускной трубы Архиповки под ж/д: побелённая бутовая кладка, арка с замковым камнем, откосные стенки.
function portal(batch, near, at) {
  const c = layout.portal, [x, z] = c.at, g = at(x, z) - 0.45, p = frame([x, z], c.heading, g);
  const fill = color(c.color), shade = tint(fill, 0.82), dark = color('#2a2a27');
  const W = c.width / 2, H = c.height, R = c.arch / 2, spring = c.arch * 0.42, depth = 1.0;
  const outline = [[-W, 0], [W, 0], [W, H], [-W, H]].map(([q, h]) => new THREE.Vector2(q, h));
  const hole = [];
  for (let i = 0; i <= 12; i++) {
    const t = Math.PI * i / 12;
    hole.push(new THREE.Vector2(Math.cos(t) * R, spring + Math.sin(t) * R));
  }
  hole.push(new THREE.Vector2(-R, 0), new THREE.Vector2(R, 0));
  const tri = THREE.ShapeUtils.triangulateShape(outline, [hole]), pts = [...outline, ...hole];
  for (const s of [0, -depth]) for (const [i, j, k] of tri) batch.face(...[pts[i], pts[j], pts[k]].map(v => p(s, v.x, v.y)), s ? shade : fill);
  box(batch, p, -depth - 0.1, 0.25, -W - 0.2, W + 0.2, H, H + 0.4, fill);
  for (const k of [-1, 1]) batch.quad(p(0, k * W, 0), p(-depth, k * W, 0), p(-depth, k * W, H), p(0, k * W, H), shade);
  // barrel of the culvert going into the embankment
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12;
    const A = [Math.cos(a) * R, spring + Math.sin(a) * R], B = [Math.cos(b) * R, spring + Math.sin(b) * R];
    batch.quad(p(0.01, A[0], A[1]), p(0.01, B[0], B[1]), p(-9, B[0], B[1]), p(-9, A[0], A[1]), i % 2 ? dark : tint(dark, 1.2));
  }
  for (const k of [-1, 1]) batch.quad(p(0.01, k * R, 0), p(0.01, k * R, spring), p(-9, k * R, spring), p(-9, k * R, 0), dark);
  batch.quad(p(0.01, -R, 0.05), p(0.01, R, 0.05), p(-9, R, 0.05), p(-9, -R, 0.05), tint(dark, 1.5));
  // keystone and arch ring
  box(batch, p, -0.05, 0.12, -0.25, 0.25, spring + R - 0.1, spring + R + 0.55, tint(fill, 1.03));
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12, rr = R + 0.45;
    batch.quad(p(0.06, Math.cos(a) * R, spring + Math.sin(a) * R), p(0.06, Math.cos(b) * R, spring + Math.sin(b) * R),
      p(0.06, Math.cos(b) * rr, spring + Math.sin(b) * rr), p(0.06, Math.cos(a) * rr, spring + Math.sin(a) * rr), tint(fill, 0.95));
  }
  // splayed wing walls
  for (const k of [-1, 1]) {
    const a = [0, k * W], b = [3.8, k * (W + 2.6)];
    const ga = H, gb = Math.max(0.6, at(...p(b[0], b[1], 0).filter((_, i) => i !== 1)) - g + 0.4);
    batch.quad(p(a[0], a[1], 0), p(b[0], b[1], 0), p(b[0], b[1], gb), p(a[0], a[1], ga), fill);
    batch.quad(p(a[0], a[1] + k * 0.6, 0), p(b[0], b[1] + k * 0.6, 0), p(b[0], b[1] + k * 0.6, gb), p(a[0], a[1] + k * 0.6, ga), shade);
    batch.quad(p(a[0], a[1], ga), p(b[0], b[1], gb), p(b[0], b[1] + k * 0.6, gb), p(a[0], a[1] + k * 0.6, ga), tint(fill, 1.02));
  }
  near.add(p(0, 0, 0), batch => {   // masonry courses
    for (let h = 0.45; h < H; h += 0.45) {
      for (const k of [-1, 1]) panel(batch, face(p, 0.001, 2 * W, 'a'), k > 0 ? R + 0.5 : -W, k > 0 ? W : -R - 0.5, h, h + 0.03, 0.01, shade);
    }
  });
}

// Клуб-кафе «Алый парус»: высокий щипец с витражом и каменным столбом-дымоходом, двойной A-фронтон, красная кровля;
// к 2020-м фасад-фахверк (белый + тёмно-коричневые брусья) и роспись «Ассоль».
function parus(batch, near, at, collision) {
  const c = layout.parus, red = color('#c8463c'), white = color('#f1efe8'), brown = color('#4a3328'), stone = color('#8e8a82');
  const glass = color('#5d7d96');
  const g = Math.max(...[[-14, -6], [-1, -6], [-1, 6], [-14, 6], [13, -9], [13, 8]].map(([s, q]) => {
    const [x, , z] = frame(c.at, c.heading, 0)(s, q, 0);
    return at(x, z);
  })) + 0.2;
  const p = frame(c.at, c.heading, g), low = Math.min(...[[-14, -6], [13, 8], [-14, 6], [13, -9]].map(([s, q]) => {
    const [x, , z] = p(s, q, 0);
    return at(x, z);
  })) - g - 0.3;
  collision.insert([rectangle(p(-7.5, 0, 0).filter((_, i) => i !== 1), c.heading, 13, 12.5)]);
  collision.insert([rectangle(p(6, -0.5, 0).filter((_, i) => i !== 1), c.heading, 14, 16.5)]);
  // A: two-storey white volume, tall gable facing s- (SSW)
  const a0 = -14, a1 = -1, ah = 6.25, ae = 4.6, ar = 11.2;
  box(batch, p, a0, a1, -ah, ah, low, 0.9, stone, false);
  box(batch, p, a0, a1, -ah, ah, 0.9, ae, white, false);
  for (const s of [a0, a1]) batch.face(p(s, -ah, ae), p(s, ah, ae), p(s, 0, ar), white);
  gableRoof(batch, p, a0, a1, ah, ae, ar, red, 0.5, 0.6);
  near.add(p(a0, 0, 4), batch => roofSeams(batch, p, a0, a1, ah, ae, ar, red, 0.5, 0.6, 0.55));
  const Fa = face(p, a1 - a0, 2 * ah, 'b', a0, a1, -ah, ah);
  // glazed gable (grid) and windows of the ground floor
  for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
    const y = ae + 0.25 + r * 1.35, w = (ar - y - 1.2) / (ar - ae) * ah;
    if (Math.abs(k) * 1.15 + 0.55 > w) continue;
    panel(batch, Fa, k * 1.15 - 0.5, k * 1.15 + 0.5, y, y + 1.15, 0.05, glass);
  }
  for (const u of [-4, -1.4, 1.4, 4]) panel(batch, Fa, u - 0.7, u + 0.7, 2.1, 3.8, 0.05, glass);
  panel(batch, Fa, -0.65, 0.65, 0.9, 2.1, 0.05, brown);
  near.add(Fa.at(0, 3), batch => {   // fachwerk beams and the mural "Assol"
    for (const u of [-ah, -2.7, 2.7, ah]) panel(batch, Fa, u - 0.11, u + 0.11, 0.9, ae, 0.07, brown);
    for (const y of [0.9, 2.0, 4.0, ae]) panel(batch, Fa, -ah, ah, y - 0.1, y + 0.1, 0.07, brown);
    for (const k of [-1, 1]) {
      batch.quad(Fa.at(k * ah, ae, 0.08), Fa.at(k * ah * 0.55, ae, 0.08), Fa.at(0.2 * k, ar - 0.6, 0.08), Fa.at(0.35 * k, ar - 0.6, 0.08), brown);
    }
    panel(batch, Fa, -2.4, 2.4, 0.95, 1.95, 0.075, color('#3f78b8'));
    batch.face(Fa.at(-0.6, 1.15, 0.09), Fa.at(0.5, 1.15, 0.09), Fa.at(-0.1, 1.9, 0.09), color('#d22a22'));
    batch.face(Fa.at(0.55, 1.15, 0.09), Fa.at(1.3, 1.15, 0.09), Fa.at(0.6, 1.8, 0.09), color('#d22a22'));
    // emblem disc with a sailing ship
    const ey = ar - 1.7;
    for (let i = 0; i < 12; i++) {
      const t0 = i / 12 * TAU, t1 = (i + 1) / 12 * TAU;
      batch.face(Fa.at(0, ey, 0.1), Fa.at(Math.cos(t0) * 0.7, ey + Math.sin(t0) * 0.7, 0.1), Fa.at(Math.cos(t1) * 0.7, ey + Math.sin(t1) * 0.7, 0.1), color('#2b2b2b'));
    }
  });
  // stone chimney column at the east corner of the gable
  box(batch, p, a0 + 0.2, a0 + 1.4, ah + 0.1, ah + 1.3, low, ar + 0.6, stone);
  // B: double A-frame with glazed triangles facing the same way
  for (const qc of [-4.5, 3.8]) {
    const b0 = -1, b1 = 13, bh = 4.0, be = 0.9, br = 8.0;
    box(batch, p, b0, b1, qc - bh, qc + bh, low, be, stone, false);
    gableRoof(batch, p, b0, b1, bh, be, br, red, 0.3, 0.5, qc);
    near.add(p(b0, qc, 4), batch => roofSeams(batch, p, b0, b1, bh, be, br, red, 0.3, 0.5, 0.55, qc));
    for (const s of [b0 + 0.6, b1]) {
      batch.face(p(s, qc - bh, be), p(s, qc + bh, be), p(s, qc, br), s < 0 ? glass : white);
    }
    near.add(p(b0, qc, 3), batch => {
      for (const k of [-2, -1, 0, 1, 2]) beam(batch, p(b0 + 0.66, qc + k * 1.3, be), p(b0 + 0.66, qc + k * 1.3, br - Math.abs(k) * 1.3 * (br - be) / bh), 0.08, 0.08, white);
      for (const y of [2.6, 4.6, 6.4]) {
        const w = (br - y) / (br - be) * bh;
        beam(batch, p(b0 + 0.66, qc - w, y), p(b0 + 0.66, qc + w, y), 0.08, 0.08, white);
      }
    });
  }
}

function platforms(batch, near, at) {
  const pl = layout.platforms, concrete = color('#bdbab3'), edge = color('#e2c640');
  for (const key of ['west', 'east']) {
    const { line, side } = pl[key], dense = densify(line, 2.5), s = sides(dense, 1);
    const inner = s.map(([l, r]) => (side > 0 ? r : l)).map(([x, z], i) => {
      const [cx, cz] = dense[i];
      return [cx + (x - cx) * pl.gap, cz + (z - cz) * pl.gap];
    });
    const outer = s.map(([l, r]) => (side > 0 ? r : l)).map(([x, z], i) => {
      const [cx, cz] = dense[i];
      return [cx + (x - cx) * (pl.gap + pl.width), cz + (z - cz) * (pl.gap + pl.width)];
    });
    for (let i = 1; i < dense.length; i++) {
      const top = k => at(...dense[k]) + 0.3 + pl.height;
      const P = ([x, z], k) => [x, top(k), z];
      batch.quad(P(inner[i - 1], i - 1), P(inner[i], i), P(outer[i], i), P(outer[i - 1], i - 1), concrete);
      batch.quad([inner[i - 1][0], at(...inner[i - 1]) - 0.1, inner[i - 1][1]], [inner[i][0], at(...inner[i]) - 0.1, inner[i][1]], P(inner[i], i), P(inner[i - 1], i - 1), tint(concrete, 0.8));
      batch.quad([outer[i - 1][0], at(...outer[i - 1]) - 0.2, outer[i - 1][1]], [outer[i][0], at(...outer[i]) - 0.2, outer[i][1]], P(outer[i], i), P(outer[i - 1], i - 1), tint(concrete, 0.8));
      near.add(P(inner[i], i), batch => {
        const a = P(inner[i - 1], i - 1), b = P(inner[i], i), mid = (u, v, t) => u.map((w, j) => lerp(w, v[j], t));
        const o = [(outer[i][0] - inner[i][0]) * 0.1, (outer[i][1] - inner[i][1]) * 0.1];
        batch.quad([a[0], a[1] + 0.01, a[2]], [b[0], b[1] + 0.01, b[2]], [b[0] + o[0], b[1] + 0.01, b[2] + o[1]], [a[0] + o[0], a[1] + 0.01, a[2] + o[1]], edge);
        void mid;
      });
    }
  }
  // name board "Земля Постникова" on two posts
  const [sx, sz] = pl.sign, g = at(sx, sz) + 0.85;
  const p = frame([sx, sz], 0, g);
  for (const s of [-1.1, 1.1]) post(batch, p, s, 0, -0.9, 2.6, 0.08, GREY);
  box(batch, p, -1.3, 1.3, -0.04, 0.04, 1.85, 2.5, color('#c8102e'));
  near.add(p(0, 0, 2), batch => {
    box(batch, p, -1.2, 1.2, -0.06, 0.06, 1.93, 2.42, color('#f2f2ee'), false);
  });
  // stair from the low platform down into the park
  const [[x0, z0], [x1, z1]] = pl.stair, y0 = at(x0, z0) + 0.85, y1 = at(x1, z1);
  const steps = Math.max(3, Math.round((y0 - y1) / 0.17)), hd = THREE.MathUtils.radToDeg(Math.atan2(x1 - x0, z0 - z1));
  const ps = frame([x0, z0], hd, 0), len = Math.hypot(x1 - x0, z1 - z0);
  for (let k = 0; k < steps; k++) {
    const s0 = k * len / steps, s1 = (k + 1) * len / steps, top = lerp(y0, y1, (k + 1) / steps);
    box(batch, ps, s0, s1, -0.75, 0.75, top - 0.6, top, concrete);
  }
  for (const q of [-0.8, 0.8]) beam(batch, ps(0, q, y0 + 0.95), ps(len, q, y1 + 0.95), 0.06, 0.06, IRON);
}

function struga(batch, near, level) {
  const s = layout.struga, p = frame(s.at, s.heading, level - 0.15), L = s.length / 2, B = s.width / 2;
  const white = color('#f1efe8'), stripe = color('#2f6fc0'), deck = color('#b08a5a');
  const sections = [[-L, 0.15, 1.15], [-L * 0.6, 0.85, 0.95], [0, 1.0, 0.9], [L * 0.55, 0.85, 0.95], [L, 0.12, 1.35]];
  for (let i = 1; i < sections.length; i++) {
    const [s0, w0, h0] = sections[i - 1], [s1, w1, h1] = sections[i];
    for (const k of [-1, 1]) {
      batch.quad(p(s0, 0, -0.3), p(s1, 0, -0.3), p(s1, k * w1 * B, h1 * 0.55), p(s0, k * w0 * B, h0 * 0.55), white);
      batch.quad(p(s0, k * w0 * B, h0 * 0.55), p(s1, k * w1 * B, h1 * 0.55), p(s1, k * w1 * B * 1.02, h1 * 0.75), p(s0, k * w0 * B * 1.02, h0 * 0.75), stripe);
      batch.quad(p(s0, k * w0 * B * 1.02, h0 * 0.75), p(s1, k * w1 * B * 1.02, h1 * 0.75), p(s1, k * w1 * B, h1), p(s0, k * w0 * B, h0), white);
    }
    batch.quad(p(s0, -w0 * B * 0.95, h0 * 0.8), p(s1, -w1 * B * 0.95, h1 * 0.8), p(s1, w1 * B * 0.95, h1 * 0.8), p(s0, w0 * B * 0.95, h0 * 0.8), deck);
  }
  post(batch, p, 0.4, 0, 0.6, s.mast, 0.12, deck);
  beam(batch, p(0.4, -1.3, s.mast - 0.4), p(0.4, 1.3, s.mast - 0.4), 0.08, 0.08, deck);
  batch.quad(p(0.48, -1.25, s.mast - 0.45), p(0.48, 1.25, s.mast - 0.45), p(0.48, 1.25, 2.0), p(0.48, -1.25, 2.0), white);
  near.add(p(0, 0, 3), batch => {   // red sun emblem on the sail (2022)
    for (let i = 0; i < 12; i++) {
      const t0 = i / 12 * TAU, t1 = (i + 1) / 12 * TAU, c = [0.52, 0, s.mast - 1.9];
      batch.face(p(c[0], 0, c[2]), p(c[0], Math.cos(t0) * 0.45, c[2] + Math.sin(t0) * 0.45), p(c[0], Math.cos(t1) * 0.45, c[2] + Math.sin(t1) * 0.45), color('#d43a2a'));
      batch.face(p(c[0], Math.cos(t0) * 0.5, c[2] + Math.sin(t0) * 0.5), p(c[0], Math.cos((t0 + t1) / 2) * 0.8, c[2] + Math.sin((t0 + t1) / 2) * 0.8),
        p(c[0], Math.cos(t1) * 0.5, c[2] + Math.sin(t1) * 0.5), color('#e8b030'));
    }
  });
}

function pond(batch, near, at, water, waterBatch) {
  const pd = layout.pond, level = pd.level, ring = pondRing;
  // water surface (same shader as the rivers)
  const shape = ring.map(([x, z]) => new THREE.Vector2(x, z));
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(shape, [])) waterBatch.face(...[ring[i], ring[j], ring[k]].map(([x, z]) => [x, level, z]), GRASS);
  // stone apron along the shore
  const shore = densify([...ring, ring[0]], 1.2), stone = color('#b9b2a4');
  const ss = sides(shore, 1);
  const centre = [ring.reduce((a, [x]) => a + x, 0) / ring.length, ring.reduce((a, [, z]) => a + z, 0) / ring.length];
  for (let i = 1; i < shore.length; i++) {
    const pick = ([l, r]) => (Math.hypot(l[0] - centre[0], l[1] - centre[1]) > Math.hypot(r[0] - centre[0], r[1] - centre[1]) ? [r, l] : [l, r]);
    const [in0, out0] = pick(ss[i - 1]), [in1, out1] = pick(ss[i]);
    batch.quad([in0[0], level - 0.25, in0[1]], [in1[0], level - 0.25, in1[1]], [out1[0], at(...out1) + 0.06, out1[1]], [out0[0], at(...out0) + 0.06, out0[1]], tint(stone, 0.95));
  }
  near.add([centre[0], level, centre[1]], batch => {
    for (let i = 0; i < shore.length - 1; i++) {
      const [x, z] = shore[i], j = (i * 7919) % 13;
      boulder(batch, x + (j - 6) * 0.04, Math.max(level, at(x, z)) - 0.05, z + (j % 5 - 2) * 0.06, 0.32 + j * 0.02, 0.28 + (j % 4) * 0.06, tint(stone, 0.85 + (j % 3) * 0.07), i);
    }
  });
  // gazebo on piles and the boardwalk to the east bank
  const gz = pd.gazebo, [gx, gzz] = gz.at, deck = level + gz.deck, wood = color('#b08a5a'), roof = color('#7d7a74');
  for (let i = 0; i < 6; i++) {
    const t = i / 6 * TAU;
    beam(batch, [gx + Math.cos(t) * (gz.radius - 0.15), level - 1.3, gzz + Math.sin(t) * (gz.radius - 0.15)], [gx + Math.cos(t) * (gz.radius - 0.15), deck + gz.eave, gzz + Math.sin(t) * (gz.radius - 0.15)], 0.16, 0.16, wood);
  }
  shell(batch, gx, gzz, deck - 0.18, deck, gz.radius, gz.radius, tint(wood, 0.9), 6);
  disc(batch, gx, gzz, deck, gz.radius, tint(wood, 0.95), 6);
  shell(batch, gx, gzz, deck, deck + 0.95, gz.radius - 0.1, gz.radius - 0.1, tint(wood, 1.05), 6);
  shell(batch, gx, gzz, deck + gz.eave - 0.1, deck + gz.eave + 0.15, gz.radius + 0.05, gz.radius + 0.05, wood, 6);
  shell(batch, gx, gzz, deck + gz.eave + 0.1, deck + gz.top - 0.9, gz.radius + 0.55, 0.25, roof, 6);
  shell(batch, gx, gzz, deck + gz.top - 0.95, deck + gz.top - 0.75, 0.25, 0.2, roof, 6);
  onion(batch, gx, gzz, deck + gz.top - 0.8, 0.3, roof, 8);
  const [w0, w1] = gz.walk, wl = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]), wh = THREE.MathUtils.radToDeg(Math.atan2(w1[0] - w0[0], w0[1] - w1[1]));
  const pw = frame(w0, wh, deck);
  box(batch, pw, gz.radius - 0.2, wl, -0.65, 0.65, -0.12, 0, tint(wood, 0.95));
  for (let s = gz.radius + 0.6; s < wl; s += 1.8) for (const q of [-0.6, 0.6]) post(batch, pw, s, q, -1.4, 0, 0.12, tint(wood, 0.7));
  near.add([gx, deck, gzz], batch => {
    for (const q of [-0.62, 0.62]) railing(batch, [pw(gz.radius - 0.1, q, 0), pw(wl, q, 0)], tint(wood, 0.85));
    for (let i = 0; i < 30; i++) {
      const t = i / 30 * TAU;
      beam(batch, [gx + Math.cos(t) * (gz.radius - 0.08), deck, gzz + Math.sin(t) * (gz.radius - 0.08)], [gx + Math.cos(t) * (gz.radius - 0.08), deck + 0.95, gzz + Math.sin(t) * (gz.radius - 0.08)], 0.05, 0.05, tint(wood, 0.8));
    }
    for (let k = 0; k < 6; k++) {   // shingle courses of the tent
      const h = deck + gz.eave + 0.25 + k * 0.45, r = lerp(gz.radius + 0.55, 0.25, (h - deck - gz.eave - 0.1) / (gz.top - 1.0 - gz.eave));
      shell(batch, gx, gzz, h, h + 0.05, r + 0.03, r + 0.02, tint(roof, 0.82), 6);
    }
  });
  // sturgeon on a rock
  const [fx, fz, fh] = pd.fish, ft = degToRad(fh), ux = Math.sin(ft), uz = -Math.cos(ft);
  boulder(batch, fx, level - 0.2, fz, 1.05, 0.75, color('#8f8a80'), 3);
  const body = [[-1.1, 0.0], [-0.6, 0.22], [0.2, 0.28], [0.9, 0.16], [1.35, 0.03]];
  for (let i = 1; i < body.length; i++) {
    const [a, ra] = body[i - 1], [b, rb] = body[i];
    const A = [fx + ux * a, level + 0.75 + (a + 1.1) * 0.3, fz + uz * a], B = [fx + ux * b, level + 0.75 + (b + 1.1) * 0.3, fz + uz * b];
    pipe(batch, [A, B], (ra + rb) / 2 + 0.02, color('#5f605c'), 7);
  }
  for (const k of [-1, 1]) batch.face([fx - ux * 1.1, level + 0.75, fz - uz * 1.1], [fx - ux * 1.55 - uz * 0.35 * k, level + 0.75 + 0.1 + 0.3 * k, fz - uz * 1.55 + ux * 0.35 * k], [fx - ux * 1.3, level + 0.68, fz - uz * 1.3], color('#5f605c'));
  struga(batch, near, level);
}

function stream(batch, near, at, waterBatch) {
  const st = layout.stream, dense = densify(st.line, 1.6);
  // water level along the axis: carved terrain + depth, smoothed
  const raw = dense.map(([x, z]) => at(x, z) + st.depth);
  const level = raw.map((_, i) => {
    let sum = 0, n = 0;
    for (let k = Math.max(0, i - 4); k <= Math.min(raw.length - 1, i + 4); k++) { sum += raw[k]; n++; }
    return sum / n;
  });
  const seg = dense.map(([x, z]) => {
    let best = 0, d = Infinity;
    for (let i = 1; i < st.line.length; i++) {
      const e = segmentDistance(x, z, st.line[i - 1], st.line[i]);
      if (e < d) { d = e; best = i - 1; }
    }
    return best;
  });
  const edges = dense.map((point, i) => sides([dense[Math.max(0, i - 1)], point, dense[Math.min(dense.length - 1, i + 1)]], streamWidth(seg[i]) / 2 + 0.6)[1]);
  for (let i = 1; i < dense.length; i++) {
    const [a, b] = edges[i - 1], [c, d] = edges[i];
    waterBatch.quad([a[0], level[i - 1], a[1]], [c[0], level[i], c[1]], [d[0], level[i], d[1]], [b[0], level[i - 1], b[1]], GRASS);
  }
  // pebbles and boulders along the banks (near)
  near.add([dense[0][0], level[0], dense[0][1]], batch => {
    const rock = color('#a49d90');
    for (let i = 0; i < dense.length; i += 2) {
      if (i > dense.length * 0.62) break;
      for (const [k, e] of [[0, edges[i][0]], [1, edges[i][1]]]) {
        const j = (i * 31 + k * 17) % 11, [x, z] = e;
        boulder(batch, x, Math.max(level[i], at(x, z)) - 0.05, z, 0.22 + j * 0.03, 0.18 + j * 0.02, tint(rock, 0.8 + j * 0.03), i + k);
      }
    }
  });
}

// --- monuments ----------------------------------------------------------------------------------------------------------
function monuments(batch, near, at, collision) {
  const M = layout.monuments, granite = color('#a9a6a0'), white = color('#dedcd6'), green = color('#3f7d3a');
  const rust = color('#6e4a36'), steel = color('#c8ccd0');
  const P = ({ at: xz, heading = 0 }, lift = 0) => frame(xz, heading, at(...xz) + lift);
  // M03 Постников: stepped grey plinth, relief slab, steel sailing ship with rib sails
  {
    const p = P(M.postnikov);
    for (let k = 0; k < 3; k++) box(batch, p, -2.4 + k * 0.35, 2.4 - k * 0.35, -1.6 + k * 0.3, 1.6 - k * 0.3, -0.4 + k * 0.25, k * 0.25 + 0.25, tint(granite, 1 - k * 0.04));
    box(batch, p, -0.2, 1.6, -0.25, 0.25, 0.75, 3.1, granite);
    near.add(p(0, 0, 1), batch => {
      const F = face(p, 0.5, 1.8, 'l', -0.25, 0.25, -0.2, 1.6);
      void F;
      box(batch, p, 0.4, 1.3, -0.33, -0.25, 1.6, 2.8, tint(granite, 1.08));
    });
    // ship: hull and three masts with rib sails
    box(batch, p, -1.8, 0.3, -0.12, 0.12, 0.75, 1.15, steel);
    for (const [s, h] of [[-1.4, 3.8], [-0.75, 4.6], [-0.1, 3.9]]) {
      post(batch, p, s, 0, 1.1, h, 0.05, steel);
      for (let k = 0; k < 4; k++) {
        const y = 1.6 + k * (h - 1.9) / 4;
        batch.quad(p(s - 0.02, -0.55 + k * 0.05, y), p(s - 0.02, 0.55 - k * 0.05, y), p(s - 0.02, 0.5 - k * 0.05, y + 0.45), p(s - 0.02, -0.5 + k * 0.05, y + 0.45), steel);
      }
    }
    collision.insert([rectangle(M.postnikov.at, M.postnikov.heading, 4.8, 3.2)]);
  }
  // M08 площадка ЧМЗ: octagon of grey pavers, green railing, Lenin, the yellow mine locomotive with a red ladle,
  // the converter frame with a wheel
  {
    const m = M.chmz, [cx, cz] = m.at, g = at(cx, cz), ring = [];
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8 * TAU;
      ring.push([cx + Math.cos(t) * m.radius, cz + Math.sin(t) * m.radius]);
    }
    drapePolygon(batch, ring, at, 0.09, GREY);
    near.add([cx, g, cz], batch => {
      const pts = ring.map(([x, z]) => [x, at(x, z) + 0.09, z]);
      railing(batch, [...pts.slice(1), pts[0]], green);
    });
    const p = frame(m.at, m.heading, g + 0.09);
    box(batch, p, -0.7, 0.7, -0.7, 0.7, -0.2, 1.3, color('#7f7d78'));
    figure(batch, ...p(0, 0, 1.3), 2.5, white, degToRad(m.heading + 90));
    // locomotive and ladle
    box(batch, p, 3.0, 7.4, 1.6, 3.0, -0.1, 0.45, color('#3a3a36'));
    box(batch, p, 3.2, 5.0, 1.65, 2.95, 0.45, 2.0, color('#e6cf3a'));
    box(batch, p, 5.0, 5.6, 1.75, 2.85, 0.45, 1.3, color('#e6cf3a'));
    const [lx, ly, lz] = p(6.6, 2.3, 0.45);
    shell(batch, lx, lz, ly, ly + 1.4, 0.95, 1.25, color('#b0473a'), 12);
    shell(batch, lx, lz, ly + 1.4, ly + 1.55, 1.3, 1.3, color('#8f3a30'), 12);
    // converter frame: two posts and a triangle with a wheel
    for (const q of [-0.25, 0.25]) post(batch, p, -4.0, q - 2.2, 0, 2.7, 0.22, rust);
    beam(batch, p(-4.0, -4.6, 4.5), p(-4.0, 0.2, 4.5), 0.2, 0.25, rust);
    beam(batch, p(-4.0, -4.6, 4.5), p(-4.0, -2.2, 2.6), 0.18, 0.2, rust);
    beam(batch, p(-4.0, 0.2, 4.5), p(-4.0, -2.2, 2.6), 0.18, 0.2, rust);
    const [wx, wy, wz] = p(-4.05, -2.2, 3.6);
    near.add([wx, wy, wz], batch => {
      const t = degToRad(m.heading), ux = Math.cos(t), uz = Math.sin(t);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU, b = (i + 1) / 12 * TAU;
        beam(batch, [wx + ux * Math.cos(a) * 0.7, wy + Math.sin(a) * 0.7, wz + uz * Math.cos(a) * 0.7], [wx + ux * Math.cos(b) * 0.7, wy + Math.sin(b) * 0.7, wz + uz * Math.cos(b) * 0.7], 0.06, 0.06, color('#a0542e'));
      }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU;
        beam(batch, [wx, wy, wz], [wx + ux * Math.cos(a) * 0.95, wy + Math.sin(a) * 0.95, wz + uz * Math.cos(a) * 0.95], 0.05, 0.05, color('#a0542e'));
      }
    });
    box(batch, p, -4.3, -3.7, -1.2, 0.8, 0, 1.4, color('#c9c9c4'));
  }
  // M09 въездной знак «Парк истории реки Чусовой»
  {
    const p = P(M.entrySign), wood = color('#8a6a48');
    for (const q of [-2.1, 2.1]) post(batch, p, 0, q, -0.3, 3.2, 0.24, wood);
    box(batch, p, -0.06, 0.06, -2.3, 2.3, 2.0, 2.9, color('#6a4a30'));
    gableRoof(batch, p, -0.5, 0.5, 2.5, 3.1, 3.7, color('#7d7a74'), 0.05, 0.05);
    void face;
    for (const turn of [90, -90]) {   // the name on both faces of the board
      const pf = frame(M.entrySign.at, M.entrySign.heading + turn, at(...M.entrySign.at));
      near.add(pf(0, 0, 2.4), batch => {
        wallText(batch, (s, y) => pf(s, 0.075, 2.5 + y), 'ПАРК ИСТОРИИ', 0.05, color('#efe3c0'));
        wallText(batch, (s, y) => pf(s, 0.075, 2.08 + y), 'РЕКИ ЧУСОВОЙ', 0.05, color('#efe3c0'));
      });
    }
  }
  // M11 первый ратрак Урала на постаменте
  {
    const p = P(M.ratrak);
    boulder(batch, ...p(0, 0, 0), 2.4, 0.9, color('#a39c8e'), 5);
    const blade = color(steel);
    batch.quad(p(-2.6, -1.2, 0.8), p(2.6, -1.2, 0.8), p(2.8, -1.4, 1.5), p(-2.8, -1.4, 1.5), blade);
    batch.quad(p(-2.6, -1.2, 0.8), p(2.6, -1.2, 0.8), p(2.6, 0.9, 0.95), p(-2.6, 0.9, 0.95), tint(blade, 0.85));
    box(batch, p, -1.1, 1.1, -0.8, 0.9, 0.95, 2.2, color('#d22a22'));
    box(batch, p, -1.05, 1.05, -0.85, 0.2, 1.65, 2.15, tint(GLASS, 1.3), false);
    box(batch, p, -1.2, 1.2, -0.9, 1.0, 2.2, 2.3, color('#b52320'));
  }
  // M14 памятник А. Грину: white figure on a rock by the stream
  {
    const p = P(M.grin);
    boulder(batch, ...p(0, 0, 0), 1.5, 1.0, color('#b5afa4'), 9);
    figure(batch, ...p(0, 0, 0.75), 2.2, white, degToRad(M.grin.heading + 90));
    box(batch, p, 0.2, 0.9, 0.4, 0.95, 0.6, 2.2, tint(white, 0.95));
  }
  // M26 указатель под шатровой кровелькой
  {
    const [x, z] = M.signpost.at, p = frame([x, z], 0, at(x, z)), wood = color('#8a6a48');
    post(batch, p, 0, 0, -0.3, 3.0, 0.18, wood);
    for (const [h, t] of [[1.7, 30], [2.1, 150], [2.5, 260]]) {
      const pa = frame([x, z], t, at(x, z));
      box(batch, pa, 0.1, 1.1, -0.03, 0.03, h, h + 0.25, color('#c9a46e'));
    }
    pyramid(batch, p, 0, 0, 0.45, 2.95, 3.55, color('#6a5440'));
  }
  // M38 сквер героев: stele "Альфа", memorial stones, a red star, a gun
  {
    const p = P(M.heroes);
    drapePolygon(batch, rectangle(M.heroes.at, 90, 11, 11), at, 0.08, color('#b6b2a8'));
    box(batch, p, -0.5, 0.5, -0.15, 0.15, 0, 3.2, color('#2e2e2c'));
    for (const [s, q, r] of [[-3.5, -3, 0.7], [3.4, -3.2, 0.6], [-3.2, 3.4, 0.65]]) boulder(batch, ...p(s, q, 0), r, r * 0.9, color('#a8a39a'), s * 7);
    const [sx, sy, sz] = p(0, 2.8, 0.6);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - Math.PI / 2, b = (i + 0.5) / 5 * TAU - Math.PI / 2, c = (i - 0.5) / 5 * TAU - Math.PI / 2;
      const t = degToRad(M.heroes.heading), ux = Math.cos(t), uz = Math.sin(t);
      const pt = (ang, r) => [sx + ux * Math.cos(ang) * r, sy + 0.8 - Math.sin(ang) * r, sz + uz * Math.cos(ang) * r];
      batch.face([sx, sy + 0.8, sz], pt(c, 0.28), pt(a, 0.7), color('#c8352b'));
      batch.face([sx, sy + 0.8, sz], pt(a, 0.7), pt(b, 0.28), color('#c8352b'));
    }
    box(batch, p, -0.15, 0.15, 2.65, 2.95, -0.2, 0.75, granite);
    const gun = color('#3d4632');
    pipe(batch, [p(2.4, 2.4, 1.0), p(4.6, 2.9, 1.35)], 0.09, gun, 8, true);
    box(batch, p, 1.8, 2.7, 1.8, 3.0, 0.4, 1.05, gun);
    for (const q of [1.75, 3.05]) {
      const [x, y, z] = p(2.2, q, 0.5), [x2, , z2] = p(2.2, q + (q > 2 ? 0.1 : -0.1), 0.5);
      pipe(batch, [[x, y, z], [x2, y, z2]], 0.5, color('#2a2a26'), 10, true);
    }
  }
  // M39 знак походу Ермака: boulder with the face of Ermak, iron frame of a strug with standards
  {
    const p = P(M.ermakSign), iron = color('#33322f');
    boulder(batch, ...p(-1.6, 0, 0), 1.0, 1.5, color('#b3ab9c'), 11);
    panel(batch, face(p, 2, 2, 'l', -2.6, -0.6, -0.95, 0.95), -0.3, 0.3, 0.45, 1.2, 0.08, color('#2f4f8f'));
    // standing iron frame of a strug: two rails, spears and three round shields (photo wm-8384466)
    for (const h of [0.35, 0.95]) beam(batch, p(-0.3, 0, h), p(2.7, 0, h + (h > 0.5 ? 0.25 : 0)), 0.07, 0.07, iron);
    for (const s of [-0.3, 2.7]) post(batch, p, s, 0, -0.1, 1.3, 0.08, iron);
    for (const [s, h] of [[0.3, 2.1], [0.9, 2.5], [1.5, 2.3], [2.1, 2.0]]) post(batch, p, s, 0, 0.35, h, 0.04, iron);
    for (const s of [0.6, 1.2, 1.8]) {
      const [x, y, z] = p(s, -0.06, 1.45), t = degToRad(M.ermakSign.heading), ux = Math.sin(t), uz = -Math.cos(t);
      for (let i = 0; i < 10; i++) {
        const a0 = i / 10 * TAU, a1 = (i + 1) / 10 * TAU;
        batch.face([x, y, z], [x + ux * Math.cos(a0) * 0.22, y + Math.sin(a0) * 0.28, z + uz * Math.cos(a0) * 0.22],
          [x + ux * Math.cos(a1) * 0.22, y + Math.sin(a1) * 0.28, z + uz * Math.cos(a1) * 0.22], tint(iron, 1.6));
      }
    }
    for (const [s, q, h] of [[0.6, -0.4, 6.0], [1.4, 0.4, 5.6], [2.1, 0, 4.2]]) {
      post(batch, p, s, q, 0, h, 0.06, iron);
      const flag = h > 5 ? [color('#f2f2ee'), color('#2f5fb0'), color('#c8352b')] : [color('#c8352b'), color('#c8352b'), color('#c8352b')];
      for (let k = 0; k < 3; k++) batch.quad(p(s, q, h - 0.2 - k * 0.3), p(s, q + 1.1, h - 0.3 - k * 0.3), p(s, q + 1.1, h - 0.6 - k * 0.3), p(s, q, h - 0.5 - k * 0.3), flag[k]);
    }
    collision.insert([rectangle(M.ermakSign.at, M.ermakSign.heading, 5.5, 3)]);
  }
  // M44 велосипед Артамонова на постаменте
  {
    const p = P(M.bicycle), iron = color('#2b2b2b');
    box(batch, p, -1.6, 1.6, -0.35, 0.35, -0.2, 0.25, color('#c9a46e'));
    const wheel = (s, h, r) => {
      const t = degToRad(M.bicycle.heading), ux = Math.sin(t), uz = -Math.cos(t), [cx, cy, cz] = p(s, 0, h);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU, b = (i + 1) / 16 * TAU;
        beam(batch, [cx + ux * Math.cos(a) * r, cy + Math.sin(a) * r, cz + uz * Math.cos(a) * r], [cx + ux * Math.cos(b) * r, cy + Math.sin(b) * r, cz + uz * Math.cos(b) * r], 0.05, 0.05, iron);
      }
      near.add([cx, cy, cz], batch => {
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU;
          beam(batch, [cx, cy, cz], [cx + ux * Math.cos(a) * r, cy + Math.sin(a) * r, cz + uz * Math.cos(a) * r], 0.015, 0.015, iron);
        }
      });
    };
    wheel(0.4, 1.15, 0.9);
    wheel(-1.2, 0.6, 0.35);
    beam(batch, p(0.4, 0, 2.05), p(-1.2, 0, 0.6), 0.06, 0.06, iron);
    box(batch, p, 0.1, 0.6, -0.12, 0.12, 2.1, 2.25, color('#4a3020'));
  }
  // M45 камень Суворову, M46 знак «Ассоль», M50 крест под кровелькой
  {
    const p = P(M.suvorov);
    boulder(batch, ...p(0, 0, 0), 1.2, 1.3, color('#bbb4a7'), 13);
    box(batch, p, -0.45, 0.45, -0.95, -0.9, 0.45, 1.0, color('#2a2a2a'));
  }
  {
    const p = P(M.assol), iron = color('#2e2a26');
    post(batch, p, 0, 0, -0.2, 4.4, 0.16, iron);
    beam(batch, p(0, 0, 3.6), p(0, -1.7, 4.6), 0.1, 0.1, iron);
    beam(batch, p(0, 0, 4.2), p(0, 1.2, 3.3), 0.08, 0.08, iron);
    batch.face(p(0.02, -0.2, 3.8), p(0.02, -1.6, 4.5), p(0.02, -1.4, 3.1), tint(iron, 1.3));
    const [bx, by, bz] = p(0, 1.0, 2.6);
    shell(batch, bx, bz, by, by + 0.55, 0.32, 0.16, color('#5a4a2a'), 10);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * TAU;
      post(batch, p, Math.cos(t) * 1.6, Math.sin(t) * 1.6, -0.1, 0.8, 0.06, color('#6a5440'));
    }
  }
  {
    const [x, z] = M.cross.at, g = at(x, z), t = degToRad(M.cross.heading);
    cross(batch, x, g - 0.3, z, 3.8, color('#8f8a82'), t);
    const pf = frame([x, z], M.cross.heading + 90, g);
    gableRoof(batch, pf, -0.15, 0.15, 0.75, 3.15, 3.75, color('#8f8a82'), 0.05, 0.05);
  }
  // Каменский: frame-board with an aeroplane in a ring
  {
    const p = P(M.kamensky), white2 = color('#e8e8e2');
    for (const q of [-1.6, 1.6]) post(batch, p, 0, q, -0.2, 3.6, 0.12, white2);
    for (const h of [0.6, 3.6]) beam(batch, p(0, -1.6, h), p(0, 1.6, h), 0.1, 0.12, white2);
    near.add(p(0, 0, 2.1), batch => {
      const t = degToRad(M.kamensky.heading + 90), ux = Math.cos(t), uz = Math.sin(t), [cx, cy, cz] = p(0, 0, 2.1);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU, b = (i + 1) / 16 * TAU;
        beam(batch, [cx + ux * Math.cos(a) * 1.35, cy + Math.sin(a) * 1.35, cz + uz * Math.cos(a) * 1.35], [cx + ux * Math.cos(b) * 1.35, cy + Math.sin(b) * 1.35, cz + uz * Math.cos(b) * 1.35], 0.05, 0.05, color('#9a9a96'));
      }
      beam(batch, [cx - ux * 1.2, cy, cz - uz * 1.2], [cx + ux * 1.2, cy, cz + uz * 1.2], 0.05, 0.3, color('#d8dde2'));
      beam(batch, [cx, cy - 0.15, cz], [cx, cy + 0.3, cz], 0.6, 0.12, color('#5a7896'));
    });
  }
  // well with a sweep (журавль) by the peasant house, millstone by the mill
  {
    const [x, z] = M.well.at, g = at(x, z), p = frame([x, z], 0, g), wood = color('#6f5c48');
    logBox(batch, null, p, -0.6, 0.6, -0.6, 0.6, -0.1, 0.9, logTone('#6f6050'), 0.12, 0.2);
    post(batch, p, 1.6, 0, -0.2, 3.0, 0.2, wood);
    beam(batch, p(1.6, 0, 3.0), p(-0.2, 0, 5.2), 0.1, 0.1, wood);
    beam(batch, p(1.6, 0, 3.0), p(3.6, 0, 1.6), 0.14, 0.14, wood);
    beam(batch, p(-0.2, 0, 5.2), p(-0.2, 0, 1.4), 0.03, 0.03, wood);
  }
  {
    const [x, z] = M.millstone.at, g = at(x, z);
    shell(batch, x, z, g, g + 0.28, 0.65, 0.65, color('#a9a49a'), 14);
    disc(batch, x, z, g + 0.28, 0.65, color('#b4afa5'), 14);
    shell(batch, x, z, g + 0.28, g + 0.6, 0.05, 0.05, IRON, 6);
  }
}

function apples(batch, at) {
  const ring = layout.apples.ring, [x0, z0, x1, z1] = boundsOf(ring), trunk = color('#5a4636'), leaf = color('#5f7f38');
  let k = 0;
  for (let x = x0 + 2; x < x1 - 1; x += 3.4) for (let z = z0 + 2; z < z1 - 1; z += 3.2) {
    const jx = x + Math.sin(k * 2.1) * 0.5, jz = z + Math.cos(k * 1.7) * 0.5, g = at(jx, jz), r = 1.25 + 0.2 * Math.sin(k * 3.3);
    beam(batch, [jx, g - 0.1, jz], [jx, g + 1.3, jz], 0.16, 0.16, trunk);
    shell(batch, jx, jz, g + 1.0, g + 2.1, 0.4, r, tint(leaf, 0.92 + 0.08 * Math.sin(k)), 7);
    shell(batch, jx, jz, g + 2.1, g + 3.3, r, 0.15, tint(leaf, 1.05), 7);
    k++;
  }
}

function grounds(batch, at) {
  const st = layout.street, gravel = color('#c6bca7'), path = color('#c0b59d');
  drapeRibbon(batch, st.line, at, st.width, 0.07, gravel, 2);
  for (const line of st.branches) drapeRibbon(batch, line, at, st.branchWidth, 0.065, path, 2);
  for (const pad of st.pads) drapePolygon(batch, pad.ring, at, 0.06, color(pad.color), 2.5);
  // church terrace grass is the terrain; a gravel apron along the church and to the gate
  const c = layout.church;
  drapePolygon(batch, rectangle(c.at, c.heading, 25.5, 9.6), at, 0.05, color('#bdb3a0'), 2.5);
}

// --- assembly ----------------------------------------------------------------------------------------------------------
export function museumMesh(ground, scene, { Triangles, collision, water }) {
  const at = ground.heightAt, group = new THREE.Group();
  group.name = 'Парк истории реки Чусовой';
  const near = hallDetails(Triangles, group, worksMaterial, 'Этнопарк: ближние детали');
  const add = (name, draw, castShadow = true) => {
    const batch = new Triangles();
    draw(batch);
    if (!batch.position.length) return batch;   // the stream puts everything into the water and near batches
    const mesh = batch.mesh(worksMaterial);
    mesh.name = name;
    mesh.castShadow = castShadow;
    group.add(mesh);
    return batch;
  };
  const wheels = [];
  add('Этнопарк: срубы улицы', batch => {
    for (const spec of layout.houses) house(batch, near, at, collision, spec);
  });
  add('Этнопарк: храмы и часовни', batch => {
    church(batch, near, at, collision);
    layout.iconGate.ground = at(...layout.iconGate.at);
    iconGate(batch, near);
    ermak(batch, near, at, collision);
    refectoryHall(batch, near, at, collision);
    nikolskaya(batch, near, at, collision);
  });
  add('Этнопарк: малые формы', batch => {
    katyusha(batch, near, at, collision);
    fireCanopy(batch, near, at, collision);
    carousel(batch, near, at);
    tradeRows(batch, near, at, collision);
    parus(batch, near, at, collision);
    mill(batch, near, at, collision, group, wheels);
    coveredBridge(batch, near, at);
    portal(batch, near, at);
    platforms(batch, near, at);
    monuments(batch, near, at, collision);
    apples(batch, at);
  });
  const waterBatch = new Triangles();
  add('Этнопарк: пруд, берега', batch => pond(batch, near, at, water, waterBatch));
  add('Этнопарк: Архиповка', batch => stream(batch, near, at, waterBatch), false);
  add('Этнопарк: улица и площадки', batch => grounds(batch, at), false);
  const surface = waterBatch.mesh(water);
  surface.name = 'Этнопарк: вода пруда и Архиповки';
  surface.receiveShadow = false;
  group.add(surface);
  scene.add(group);
  return {
    update: near.update,
    move(time) {
      for (const { spin, speed } of wheels) spin.rotation.x = -time * speed;
    },
  };
}
