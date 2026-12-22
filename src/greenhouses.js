// Тепличный комплекс «Пермский», Молодёжная, 18 — дельта 2019–2021 на месте леса и поля (данные greenhouses.json).
// Площадка: одна терраса site.level с откосами 1 : (1 / site.slope); сетка рельефа, покрытие и heightAt согласованы
// (greenhouseTerrain правит узлы 18-метровой сетки и добавляет одну мелкую вставку 3 м под подъезд по откосу).
// Теплицы Venlo: дальний вид — пилообразная кровля и фасады одним батчем, ближняя деталь (стойки, фермы, жалюзи,
// гряды и лампы за стеклом) — только ближними ячейками.
import * as THREE from 'three';
import { beam, disc, pipe, railing, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { worksMaterial } from './works.js';
import { hallDetails } from './plant_halls.js';
import { addVehicle } from './vehicles.js';
import layout from './greenhouses.json';

const { site, glass: GL, corridor } = layout;
const Y = site.level, K = site.slope;
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const color = value => new THREE.Color(value);
const decode = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));

export const greenhouseBuildingIds = new Set(layout.osm.map(String));
export const greenhouseClearings = [site.clearing];

function inside(x, z, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) hit = !hit;
  }
  return hit;
}

function segment(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], lengthSq = dx * dx + dz * dz;
  const t = lengthSq ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / lengthSq, 0, 1) : 0;
  return [Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), t];
}

function ringDistance(x, z, ring) {
  if (inside(x, z, ring)) return 0;
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) best = Math.min(best, segment(x, z, ring[i], ring[(i + 1) % ring.length])[0]);
  return best;
}

function lineNearest(x, z, points) {
  let best = { d: Infinity, s: 0 }, run = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [d, t] = segment(x, z, a, b);
    if (d < best.d) best = { d, s: run + t * length };
    run += length;
  }
  return { ...best, total: run };
}

const boxOf = (rings, pad = 0) => {
  const points = rings.flat();
  return [Math.min(...points.map(p => p[0])) - pad, Math.min(...points.map(p => p[1])) - pad,
    Math.max(...points.map(p => p[0])) + pad, Math.max(...points.map(p => p[1])) + pad];
};
const siteBox = boxOf([site.terrace]);
const walkBox = boxOf([site.walk, site.approach.points], site.approach.half);

// Walking inside the fence and along the access road (the complex lies outside the city walk outline).
export function greenhouseWalkable(x, z) {
  if (x < walkBox[0] || x > walkBox[2] || z < walkBox[1] || z > walkBox[3]) return false;
  return inside(x, z, site.walk) || lineNearest(x, z, site.approach.points).d < site.approach.half;
}

// OSM paving that lies wholly on the terrace (the inner road through the vestibule, the end of the access road)
// is replaced by the complex's own surfaces.
export function keepGreenhousePaving(tile) {
  const text = tile?.[2];
  if (!text) return true;
  const head = new DataView(decode(text.slice(0, 12)).buffer);
  const x = head.getFloat32(0, true), z = head.getFloat32(4, true);
  if (x < siteBox[0] || x > siteBox[2] || z < siteBox[1] || z > siteBox[3]) return true;
  const flat = new Float32Array(decode(text).buffer);
  for (let i = 0; i < flat.length; i += 2) if (!inside(flat[i], flat[i + 1], site.terrace)) return true;
  return false;
}

// ---------------------------------------------------------------- terrain: one terrace, cut and fill slopes, ramp

function gridAt(values, width, depth, ox, oz, step, scale, x, z) {
  const sx = clamp((x - ox) / step, 0, width - 1.000001), sz = clamp((z - oz) / step, 0, depth - 1.000001);
  const i = Math.floor(sx), j = Math.floor(sz), t = sx - i, u = sz - j, a = j * width + i;
  if (t + u <= 1) return (values[a] * (1 - t - u) + values[a + 1] * t + values[a + width] * u) * scale;
  return (values[a + width + 1] * (t + u - 1) + values[a + 1] * (1 - u) + values[a + width] * (1 - t)) * scale;
}

let grading = null;

function tint(colors, k, { y, h, dT }, x, z) {
  const n = 0.5 + 0.22 * Math.sin(x * 0.047 + z * 0.013) + 0.14 * Math.sin(x * 0.113 - z * 0.071)
    + 0.1 * Math.sin(x * 0.29 + z * 0.23);
  let target, weight;
  if (dT < 0.01) {                       // mown lawn on the terrace (2023–2025)
    target = [114 + 24 * n, 126 + 18 * n, 70 + 12 * n];
    weight = 0.84;
  } else if (Math.abs(y - h) > 0.2) {    // sown grass on the cut and fill slopes
    target = [128 + 26 * n, 138 + 16 * n, 84 + 12 * n];
    weight = 0.7 * Math.min(1, Math.abs(y - h) / 1.2);
  } else return;
  for (let c = 0; c < 3; c++) colors[k + c] = Math.round(lerp(colors[k + c], target[c], weight));
}

// Called from groundData before the patch index is built: edits the 18 m node heights in place (decimetres) and
// returns the fine inset (3 m) under the access ramp.
export function greenhouseTerrain(terrain, heights) {
  const [nx, nz] = terrain.size, [x0, z0] = terrain.min, step = terrain.step;
  const original = heights.slice();
  const h0 = (x, z) => gridAt(original, nx, nz, x0, z0, step, 0.1, x, z);
  const { points, half } = site.ramp;
  const top = h0(...points[0]);
  const shape = (x, z) => {
    const h = h0(x, z), dT = ringDistance(x, z, site.terrace);
    let y = clamp(h, Y - K * dT, Y + K * dT);
    if (dT > 0) {
      const near = lineNearest(x, z, points);
      if (near.d < half + 60) {
        const r = lerp(top, Y, near.s / near.total), dR = Math.max(0, near.d - half);
        y = clamp(y, r - K * dR, r + K * dR);
      }
    }
    return { y, h, dT };
  };
  const box = boxOf([site.terrace, points], 75);
  const nodes = [Math.max(0, Math.floor((box[0] - x0) / step)), Math.max(0, Math.floor((box[1] - z0) / step)),
    Math.min(nx - 1, Math.ceil((box[2] - x0) / step)), Math.min(nz - 1, Math.ceil((box[3] - z0) / step))];
  for (let j = nodes[1]; j <= nodes[3]; j++) {
    for (let i = nodes[0]; i <= nodes[2]; i++) {
      const { y, h } = shape(x0 + i * step, z0 + j * step);
      if (Math.abs(y - h) > 0.004) heights[j * nx + i] = Math.round(y * 10);
    }
  }
  grading = { terrain, shape, nodes };
  const [fx0, fz0, fx1, fz1] = site.fine;
  const i0 = Math.round((fx0 - x0) / step), j0 = Math.round((fz0 - z0) / step);
  const i1 = Math.round((fx1 - x0) / step), j1 = Math.round((fz1 - z0) / step);
  const resolution = 6, spacing = step / resolution;
  const width = (i1 - i0) * resolution + 1, depth = (j1 - j0) * resolution + 1;
  const fine = new Float32Array(width * depth), colors = new Uint8Array(width * depth * 3);
  const base = decode(terrain.color);
  for (let r = 0; r < depth; r++) {
    for (let c = 0; c < width; c++) {
      const x = x0 + i0 * step + c * spacing, z = z0 + j0 * step + r * spacing, k = r * width + c;
      const info = shape(x, z);
      const edge = r === 0 || c === 0 || r === depth - 1 || c === width - 1;
      fine[k] = (edge ? gridAt(heights, nx, nz, x0, z0, step, 0.1, x, z) : info.y) * 100;
      const gi = i0 + Math.floor(c / resolution), gj = j0 + Math.floor(r / resolution);
      const fu = (c % resolution) / resolution, fv = (r % resolution) / resolution;
      for (let channel = 0; channel < 3; channel++) {
        const a = (gj * nx + gi) * 3 + channel;
        const at = (di, dj) => base[a + (dj * nx + di) * 3];
        colors[k * 3 + channel] = lerp(lerp(at(0, 0), at(fu > 0 ? 1 : 0, 0), fu),
          lerp(at(0, fv > 0 ? 1 : 0), at(fu > 0 ? 1 : 0, fv > 0 ? 1 : 0), fu), fv);
      }
      tint(colors, k * 3, info, x, z);
    }
  }
  return [{ id: 'greenhouses-ramp', cells: [i0, j0, i1, j1], min: [x0 + i0 * step, z0 + j0 * step],
    size: [width, depth], step: spacing, heights: fine, colors }];
}

export function tintGreenhouses(terrain, colors) {
  if (!grading || grading.terrain !== terrain) return colors;
  const [nx] = terrain.size, [x0, z0] = terrain.min, step = terrain.step, [ia, ja, ib, jb] = grading.nodes;
  for (let j = ja; j <= jb; j++) {
    for (let i = ia; i <= ib; i++) {
      const x = x0 + i * step, z = z0 + j * step;
      tint(colors, (j * nx + i) * 3, grading.shape(x, z), x, z);
    }
  }
  return colors;
}

// ---------------------------------------------------------------- small geometry helpers

function detailCells(Triangles, group, material, size, range, name) {
  const cells = new Map();
  return {
    add([x, , z], draw) {
      const i = Math.floor(x / size), j = Math.floor(z / size), key = `${i}:${j}`;
      if (!cells.has(key)) cells.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, draw: [] });
      cells.get(key).draw.push(draw);
    },
    update(x, z) {
      for (const cell of cells.values()) {
        const visible = (x - cell.x) ** 2 + (z - cell.z) ** 2 <= range ** 2;
        if (visible && !cell.mesh) {
          const batch = new Triangles();
          for (const draw of cell.draw) draw(batch);
          cell.mesh = batch.mesh(material);
          cell.mesh.name = name;
          cell.draw = [];
          group.add(cell.mesh);
        }
        if (cell.mesh) cell.mesh.visible = visible;
      }
    },
  };
}

const P = ([x, z], h) => [x, Y + h, z];

function flatRing(batch, ring, h, fill, scale = 0) {
  const vectors = ring.map(([x, z]) => new THREE.Vector2(x, z));
  for (const tri of THREE.ShapeUtils.triangulateShape(vectors, [])) {
    batch.face(...tri.map(i => P(ring[i], h)), fill, tri.map(i => scale ? [ring[i][0] * scale, ring[i][1] * scale] : [0.5, 0.5]));
  }
}

function rect([[x0, z0], [x1, z1]]) {
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
}

function roundedRect([[x0, z0], [x1, z1]], r, n = 4) {
  if (!r) return rect([[x0, z0], [x1, z1]]);
  r = Math.min(r, (x1 - x0) / 2, (z1 - z0) / 2);
  const ring = [];
  for (const [cx, cz, start] of [[x1 - r, z0 + r, -Math.PI / 2], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, Math.PI / 2],
    [x0 + r, z0 + r, Math.PI]]) {
    for (let k = 0; k <= n; k++) {
      const t = start + k / n * Math.PI / 2;
      ring.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]);
    }
  }
  return ring;
}

// side walls of a prism between heights lo and hi (ring in plan)
function prism(batch, ring, lo, hi, fill, roof = fill) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    batch.quad(P(a, lo), P(b, lo), P(b, hi), P(a, hi), fill);
  }
  if (roof) flatRing(batch, ring, hi, roof);
}

// Wall frame along a polygon edge: at(s, y, depth) — s along the wall (to the viewer's right), depth outwards.
function wallFrame(a, b, ring) {
  const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
  const ux = dx / length, uz = dz / length;
  let nx = uz, nz = -ux;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  if (inside(mx + nx * 0.4, mz + nz * 0.4, ring)) [nx, nz] = [-nx, -nz];
  const rx = nz, rz = -nx;                        // the viewer's right when facing the wall
  const flip = ux * rx + uz * rz < 0;
  const start = flip ? b : a;
  return {
    length, normal: [nx, nz],
    at: (s, y, depth = 0) => [start[0] + rx * s + nx * depth, Y + y, start[1] + rz * s + nz * depth],
    project: ([x, z]) => (x - start[0]) * rx + (z - start[1]) * rz,
  };
}

function panel(batch, at, s0, s1, y0, y1, fill, depth = 0.03, uv) {
  if (s1 - s0 < 1e-4 || y1 - y0 < 1e-4) return;
  batch.quad(at(s0, y0, depth), at(s1, y0, depth), at(s1, y1, depth), at(s0, y1, depth), fill, uv);
}

function label(batch, at, s, y, text, height, ink, depth = 0.06) {
  wallText(batch, (u, v, off) => at(s + u, y + v, depth + (off ?? 0)), text, height / 7, color(ink));
}

function quadUp(batch, a, b, c, d, fill, uv) {
  const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
  if (uz * vx - ux * vz < 0) batch.quad(a, d, c, b, fill, uv && [uv[0], uv[3], uv[2], uv[1]]);
  else batch.quad(a, b, c, d, fill, uv);
}

function box(batch, [x, z], [sx, sz], angle, lo, hi, fill, top = fill) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + c * u * sx / 2 - s * v * sz / 2,
    z + s * u * sx / 2 + c * v * sz / 2]);
  prism(batch, ring, lo, hi, fill, top);
  return ring;
}

function paneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 64, 64);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(1, '#e9eef1');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#a9b0b3';
  ctx.fillRect(0, 0, 64, 3);
  ctx.fillRect(0, 0, 3, 64);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

// ---------------------------------------------------------------- Venlo glasshouses

function corridorX(z) {
  const [[xa, za], [xb, zb]] = corridor.axis;
  return lerp(xa, xb, (z - za) / (zb - za));
}

function glasshouse(block, out) {
  const [A, B, C, D] = block.corners;                 // NW, NE, SE, SW
  const at = (u, v, h) => [
    (1 - u) * (1 - v) * A[0] + u * (1 - v) * B[0] + u * v * C[0] + (1 - u) * v * D[0], Y + h,
    (1 - u) * (1 - v) * A[1] + u * (1 - v) * B[1] + u * v * C[1] + (1 - u) * v * D[1]];
  const plan = (u, v) => { const p = at(u, v, 0); return [p[0], p[2]]; };
  const width = (Math.hypot(B[0] - A[0], B[1] - A[1]) + Math.hypot(C[0] - D[0], C[1] - D[1])) / 2;
  const depth = (Math.hypot(D[0] - A[0], D[1] - A[1]) + Math.hypot(C[0] - B[0], C[1] - B[1])) / 2;
  const g = GL.gutter, r = GL.ridge;
  const zMid = (A[1] + B[1] + C[1] + D[1]) / 4, xW = (A[0] + D[0]) / 2, xE = (B[0] + C[0]) / 2;
  const uc = (corridorX(zMid) - xW) / (xE - xW), uh = corridor.width / 2 / (xE - xW);
  const parts = uc - uh > 0.02 && uc + uh < 0.98 ? [[0, uc - uh], [uc + uh, 1]] : [[0, 1]];
  const zN = (A[1] + B[1]) / 2, zS = (C[1] + D[1]) / 2;
  const vs = [0, ...block.split.map(z => (z - zN) / (zS - zN)), 1];
  const roof = color(GL.roof), wash = color(GL.whitewash), facade = color(GL.facade), frame = color(GL.frame);
  const louvre = color(GL.louvreColor), plinth = color(GL.plinthColor), crop = color(GL.crop), cropSide = color(GL.cropSide);
  const whitewash = new Set(block.whitewash.map(([p, c]) => `${p}:${c}`));
  const bays = [];
  parts.forEach(([u0, u1], pi) => {
    const n = Math.max(1, Math.round((u1 - u0) * width / GL.bay)), du = (u1 - u0) / n;
    for (let k = 0; k < n; k++) bays.push([u0 + k * du, u0 + (k + 1) * du, pi]);
  });
  const paneV = GL.pane / depth;
  // roof: two glazed slopes per bay, tinted per compartment; light gutter strips between bays
  for (const [ua, ub, pi] of bays) {
    const um = (ua + ub) / 2;
    for (let ci = 1; ci < vs.length; ci++) {
      const va = vs[ci - 1], vb = vs[ci];
      const base = whitewash.has(`${pi}:${ci - 1}`) ? wash : roof;
      const tone = base.clone().multiplyScalar(0.985 + 0.03 * Math.sin(pi * 3.1 + ci * 1.7));
      const uv = [[0, va / paneV], [1, va / paneV], [1, vb / paneV], [0, vb / paneV]];
      quadUp(out.roof, at(ua, va, g), at(um, va, r), at(um, vb, r), at(ua, vb, g), tone, uv);
      quadUp(out.roof, at(ub, va, g), at(um, va, r), at(um, vb, r), at(ub, vb, g), tone, uv);
    }
    const w = 0.16 / width;
    quadUp(out.frames, at(ua - w, 0, g + 0.04), at(ua + w, 0, g + 0.04), at(ua + w, 1, g + 0.04), at(ua - w, 1, g + 0.04), frame);
    quadUp(out.frames, at(um - w * 0.5, 0, r + 0.03), at(um + w * 0.5, 0, r + 0.03), at(um + w * 0.5, 1, r + 0.03),
      at(um - w * 0.5, 1, r + 0.03), frame);
  }
  // facades: plinth, lower glazing, louvre band, upper glazing, gutter beam; gables on the north and south ends
  const outline = [A, B, C, D];
  const sides = [
    { from: [0, 0], to: [1, 0], name: 'N', gable: 0 }, { from: [1, 0], to: [1, 1], name: 'E' },
    { from: [1, 1], to: [0, 1], name: 'S', gable: 1 }, { from: [0, 1], to: [0, 0], name: 'W' },
  ];
  const [lv0, lv1] = GL.louvre;
  for (const side of sides) {
    if (block.skip?.includes(side.name)) continue;
    const frameAt = wallFrame(plan(...side.from), plan(...side.to), outline);
    const L = frameAt.length, v = side.gable, sAt = u => frameAt.project(plan(u, v));
    // spans along this wall (the corridor end on the gable walls is a solid white wall)
    let spans = [[0, L]];
    const corridorSpan = v !== undefined && parts.length > 1
      ? [sAt(parts[0][1]), sAt(parts[1][0])].sort((p, q) => p - q) : null;
    if (corridorSpan) spans = [[0, corridorSpan[0]], [corridorSpan[1], L]];
    for (const [s0, s1] of spans) {
      const uvGlass = (y0, y1) => [[s0 / 1.25, y0 / 1.6], [s1 / 1.25, y0 / 1.6], [s1 / 1.25, y1 / 1.6], [s0 / 1.25, y1 / 1.6]];
      panel(out.frames, frameAt.at, s0, s1, -0.3, GL.plinth, plinth, 0.05);
      panel(out.glass, frameAt.at, s0, s1, GL.plinth, lv0, facade, 0, uvGlass(GL.plinth, lv0));
      panel(out.frames, frameAt.at, s0, s1, lv0, lv1, louvre, 0.02);
      panel(out.glass, frameAt.at, s0, s1, lv1, g, facade, 0, uvGlass(lv1, g));
      panel(out.frames, frameAt.at, s0, s1, g - 0.22, g + 0.06, frame, 0.06);
      panel(out.frames, frameAt.at, s0, s1, lv1 - 0.06, lv1 + 0.06, frame, 0.04);
      // crop mass behind the glass (behind the near rows on the east and west walls)
      panel(out.frames, frameAt.at, s0 + 1.2, s1 - 1.2, 0, 3.3, cropSide, v === undefined ? -16.5 : -1.4);
    }
    if (corridorSpan) {
      const [c0, c1] = corridorSpan;
      const white = color(corridor.wall);
      panel(out.solid, frameAt.at, c0, c1, -0.3, corridor.height, white, 0.02);
      panel(out.solid, frameAt.at, c0 + 4.5, c1 - 4.5, 0, 3.6, color('#7d868b'), 0.06);
      panel(out.solid, frameAt.at, c0, c1, corridor.height - 0.4, corridor.height, color('#3aaa35'), 0.05);
    }
    // vertical posts (far), every bay on the gable walls and every 4.8 m on the side walls
    const posts = [];
    if (v !== undefined) {
      for (const [ua] of bays) posts.push(sAt(ua));
      posts.push(sAt(1));
    } else {
      const n = Math.round(L / GL.bay);
      for (let k = 0; k <= n; k++) posts.push(k * L / n);
    }
    for (const s of posts) {
      if (corridorSpan && s > corridorSpan[0] + 0.5 && s < corridorSpan[1] - 0.5) continue;
      panel(out.frames, frameAt.at, s - 0.09, s + 0.09, GL.plinth, g, frame, 0.07);
    }
    // gables, detail anchors
    if (v !== undefined) {
      for (const [ua, ub] of bays) {
        const um = (ua + ub) / 2, p = at(ua, v, g), q = at(ub, v, g), m = at(um, v, r);
        out.glass.face(p, q, m, facade, [[sAt(ua) / 1.25, g / 1.6], [sAt(ub) / 1.25, g / 1.6], [sAt(um) / 1.25, r / 1.6]]);
      }
    }
    const step = 4 * GL.bay;
    for (let s0 = 0; s0 < L - 0.1; s0 += step) {
      const s1 = Math.min(L, s0 + step);
      out.near.add(frameAt.at((s0 + s1) / 2, 0), batch => facadeDetail(batch, frameAt, s0, s1, v, bays, at, corridorSpan));
    }
  }
  // crop canopy top and greenhouse floor
  for (const [u0, u1] of parts) {
    const e = 1.4 / width, f = 1.4 / depth;
    quadUp(out.frames, at(u0 + e, f, 3.3), at(u1 - e, f, 3.3), at(u1 - e, 1 - f, 3.3), at(u0 + e, 1 - f, 3.3), crop);
  }
  flatRing(out.cover, [plan(0, 0), plan(1, 0), plan(1, 1), plan(0, 1)], 0.05, color(GL.floor));
  out.collision.insert([[plan(0, 0), plan(1, 0), plan(1, 1), plan(0, 1)]]);
  out.labels.push({ ring: [plan(0, 0), plan(1, 0), plan(1, 1), plan(0, 1)], block });
}

// Close detail of one 19 m piece of a glasshouse wall: posts, mullions, gable rafters, louvre slats, the crop rows,
// trusses and lamps seen through the glass.
function facadeDetail(batch, wall, s0, s1, gable, bays, at, corridorSpan) {
  const g = GL.gutter, r = GL.ridge, [lv0, lv1] = GL.louvre;
  const alu = color(GL.frame), dark = color('#2c3135'), slat = color('#6d757b'), steel = color('#d4d8da');
  const path = color('#c9cec7'), leaf = color('#557a3f'), leafDark = color('#3c5a31'), lamp = color('#e6dcc0');
  const skip = s => corridorSpan && s > corridorSpan[0] - 0.2 && s < corridorSpan[1] + 0.2;
  const out = wall.at;
  for (let s = Math.ceil(s0 / 1.2) * 1.2; s < s1; s += 1.2) {           // mullions
    if (skip(s)) continue;
    panel(batch, out, s - 0.035, s + 0.035, GL.plinth, lv0, alu, 0.04);
    panel(batch, out, s - 0.035, s + 0.035, lv1, g - 0.2, alu, 0.04);
  }
  for (let s = Math.ceil(s0 / 2.4) * 2.4; s < s1; s += 2.4) {           // louvre blades and their frames
    if (skip(s)) continue;
    const e = Math.min(s + 2.4, s1);
    beam(batch, out(s, lv0, 0.06), out(s, lv1, 0.06), 0.07, 0.07, alu);
    for (let y = lv0 + 0.18; y < lv1 - 0.1; y += 0.27) panel(batch, out, s + 0.05, e - 0.05, y, y + 0.06, slat, 0.05);
  }
  for (let s = Math.ceil(s0 / GL.bay) * GL.bay; s < s1; s += GL.bay) {   // main posts
    if (skip(s)) continue;
    beam(batch, out(s, 0, 0.09), out(s, g, 0.09), 0.16, 0.16, alu);
  }
  beam(batch, out(s0, g - 0.1, 0.1), out(s1, g - 0.1, 0.1), 0.22, 0.25, alu);
  beam(batch, out(s0, GL.plinth, 0.06), out(s1, GL.plinth, 0.06), 0.06, 0.08, alu);
  beam(batch, out(s0, 1.55, 0.05), out(s1, 1.55, 0.05), 0.04, 0.05, alu);
  if (gable !== undefined) {                                            // gable rafters and ridge posts
    const v = gable, sOf = u => { const p = at(u, v, 0); return wall.project([p[0], p[2]]); };
    for (const [ua, ub] of bays) {
      const um = (ua + ub) / 2, sm = sOf(um);
      if (sm < s0 || sm >= s1 || skip(sm)) continue;
      const lift = p => [p[0] + wall.normal[0] * 0.05, p[1], p[2] + wall.normal[1] * 0.05];
      beam(batch, lift(at(ua, v, g)), lift(at(um, v, r)), 0.07, 0.07, alu);
      beam(batch, lift(at(um, v, r)), lift(at(ub, v, g)), 0.07, 0.07, alu);
      beam(batch, lift(at(um, v, g)), lift(at(um, v, r)), 0.045, 0.045, alu);
    }
  }
  // interior: crop rows run east–west from the corridor (row ends behind the east and west walls), light paths,
  // trusses at the gutter, lamp rows under them
  const end = gable === undefined;
  for (let s = Math.ceil(s0 / 1.6) * 1.6 + 0.4; s < s1 - 0.3; s += 1.6) {
    if (skip(s)) continue;
    if (end) {
      beam(batch, out(s, 1.65, -2.6), out(s, 1.65, -16), 0.62, 3.1, (Math.round(s / 1.6) % 3) ? leaf : leafDark);
      panel(batch, out, s + 0.36, s + 1.24, 0.02, 0.06, path, -1.4);
    } else {
      panel(batch, out, s, s + 0.9, 0.25, 3.25, Math.round(s / 1.6) % 2 ? leaf : leafDark, -1.38);
    }
  }
  for (let s = Math.ceil(s0 / 4.5) * 4.5; s < s1; s += 4.5) {
    if (skip(s)) continue;
    if (end) {
      beam(batch, out(s, g - 0.35, -0.3), out(s, g - 0.35, -18), 0.08, 0.6, steel);
      for (let d = -1.6; d > -17; d -= 2.4) {
        beam(batch, out(s - 1.2, g - 1.05, d), out(s + 1.2, g - 1.05, d), 0.32, 0.16, lamp);
      }
    }
  }
  if (!end) {
    for (const d of [-4.5, -9, -13.5]) {
      beam(batch, out(s0, g - 0.35, d), out(s1, g - 0.35, d), 0.08, 0.6, steel);
      for (let s = Math.ceil(s0 / 2.4) * 2.4 + 1.2; s < s1; s += 2.4) {
        if (!skip(s)) beam(batch, out(s, g - 1.05, d - 0.6), out(s, g - 1.05, d + 0.6), 0.32, 0.16, lamp);
      }
    }
  }
  beam(batch, out(s0, 0.12, -1.0), out(s1, 0.12, -1.0), 0.08, 0.08, dark);
}

// ---------------------------------------------------------------- service building, energy centre, tank

function serviceBuilding(batch, collision, spec) {
  const c = Object.fromEntries(Object.entries(spec.colors).map(([k, v]) => [k, color(v)]));
  const [o0, o1, o2, o3, o4, o5] = spec.outline;
  const wing = [o0, o1, o2, [o0[0] - 0.5, o2[1] + 0.3]];
  const main = [[o5[0] + 0.4, o3[1] + 0.4], o3, o4, o5];
  prism(batch, wing, -0.4, spec.wingHeight, c.wall, c.roof);
  prism(batch, main, -0.4, spec.height, c.wall, c.roof);
  collision.insert([spec.outline]);
  const parapet = (ring, h) => {
    for (let i = 0; i < ring.length; i++) {
      const f = wallFrame(ring[i], ring[(i + 1) % ring.length], ring);
      panel(batch, f.at, 0, f.length, h - 0.25, h + 0.05, color('#e4e7e4'), 0.06);
    }
  };
  parapet(wing, spec.wingHeight);
  parapet(main, spec.height);
  // wing: green, with the complex's name and three doors towards the east yard
  {
    const f = wallFrame(o1, o2, wing);
    panel(batch, f.at, 0, f.length, 0, spec.wingHeight, c.green, 0.04);
    panel(batch, f.at, 0, f.length, 5.0, 5.6, c.wall, 0.06);
    label(batch, f.at, f.length / 2, 6.3, 'ТЕПЛИЧНЫЙ КОМПЛЕКС ПЕРМСКИЙ', 1.6, '#e9ec7a', 0.08);
    for (const s of [f.length * 0.25, f.length * 0.5, f.length * 0.75]) {
      panel(batch, f.at, s - 1.9, s + 1.9, 0, 4.0, c.wall, 0.08);
      panel(batch, f.at, s - 1.5, s + 1.5, 0, 3.6, color('#d9dcdc'), 0.1);
      panel(batch, f.at, s - 2.2, s + 2.2, 4.0, 4.3, c.wall, 0.6);
    }
    const n = wallFrame(o0, o1, wing);
    panel(batch, n.at, 0, n.length, 0, spec.wingHeight, c.green, 0.04);
    panel(batch, n.at, 2, n.length - 2, 6.6, 7.3, color('#6c8590'), 0.06);
  }
  // main east front: docks, the «Спелые» sign, the orange-red stripe, office end with the glass stair and the logo
  {
    const f = wallFrame(o3, o4, main), L = f.length;   // s from south (viewer's left) to north
    const sOf = z => f.project([lerp(o4[0], o3[0], (o4[1] - z) / (o4[1] - o3[1])), z]);
    panel(batch, f.at, 0, L, 3.0, 3.6, c.green, 0.05);
    panel(batch, f.at, L * 0.3, L, 7.51, 8.28, c.stripe, 0.05);
    panel(batch, f.at, 0, L * 0.3, 8.1, spec.height, c.green, 0.05);
    panel(batch, f.at, L * 0.31, L, 6.95, 7.46, c.green, 0.05);
    for (let s = L * 0.35; s < L - 1; s += 1.67) {
      panel(batch, f.at, s, Math.min(s + 1.55, L - 0.38), 5.49, 6.42, c.glass, 0.07);
    }
    const [st0, st1] = spec.stair.map(sOf).sort((p, q) => p - q);
    for (const y of [1.0, 5.35]) {
      for (let s = 1.2; s < st0 - 5.5; s += 3.6) panel(batch, f.at, s, s + 2.6, y, y + 1.5, c.glass, 0.05);
      for (let s = st1 + 1.5; s < st1 + 10; s += 3.6) panel(batch, f.at, s, s + 2.6, y, y + 1.5, c.glass, 0.05);
    }
    for (const s of [0.5, st0 - 5.0, st1 + 11.5]) panel(batch, f.at, s - 0.5, s + 0.5, 0, spec.height, c.green, 0.07);
    panel(batch, f.at, st0 - 0.4, st1 + 0.4, 0, spec.height, c.green, 0.5);
    panel(batch, f.at, st0, st1, 0.3, 7.5, c.stairGlass, 0.55);
    for (let s = st0 + 1.3; s < st1; s += 1.3) panel(batch, f.at, s - 0.05, s + 0.05, 0.3, 7.5, c.green, 0.57);
    for (let y = 1.5; y < 7.4; y += 1.6) panel(batch, f.at, st0, st1, y - 0.04, y + 0.04, c.green, 0.57);
    panel(batch, f.at, st0 - 4.4, st0 - 0.6, 0, 3.4, c.green, 0.06);
    panel(batch, f.at, st0 - 4.0, st0 - 1.0, 0, 2.7, color('#33414a'), 0.08);
    // logo: orange house outline with ТКП above the glass stair
    const lx = (st0 + st1) / 2, ly = 7.85;
    panel(batch, f.at, lx - 3.0, lx + 3.0, ly, ly + 1.9, c.green, 0.53);
    panel(batch, f.at, lx - 2.8, lx + 2.8, ly + 0.1, ly + 0.25, c.logo, 0.55);
    panel(batch, f.at, lx - 2.8, lx - 2.65, ly + 0.1, ly + 1.4, c.logo, 0.55);
    panel(batch, f.at, lx + 2.65, lx + 2.8, ly + 0.1, ly + 1.4, c.logo, 0.55);
    batch.face(f.at(lx - 3.0, ly + 1.35, 0.55), f.at(lx + 3.0, ly + 1.35, 0.55), f.at(lx, ly + 2.3, 0.55), c.logo);
    label(batch, f.at, lx, ly + 0.35, 'ТКП', 0.95, '#e2572b', 0.57);
    // sign
    const signS = sOf(4413);
    label(batch, f.at, signS, 8.53, 'СПЕЛЫЕ', 1.42, spec.colors.ink, 0.12);
    // docks
    for (const z of spec.docks) {
      const s = sOf(z);
      const frame = color('#343c42');
      panel(batch, f.at, s - 1.66, s + 1.66, 0.82, 4.31, c.dock, 0.17);
      for (let y = 1.34; y < 4.2; y += 0.55) panel(batch, f.at, s - 1.65, s + 1.65, y - 0.016, y + 0.016, color('#9ca1a4'), 0.2);
      panel(batch, f.at, s - 0.43, s + 0.43, 3.19, 3.49, frame, 0.23);
      for (const u of [s - 1.78, s + 1.78]) beam(batch, f.at(u, 2.56, 0), f.at(u, 2.56, 0.69), 0.37, 3.52, frame);
      beam(batch, f.at(s - 2.02, 4.4, 0.36), f.at(s + 2.02, 4.4, 0.36), 0.75, 0.46, frame);
      beam(batch, f.at(s - 1.96, 0.45, 0.4), f.at(s + 1.96, 0.45, 0.4), 0.85, 0.86, color('#74797b'));
      const foot = u => { const [x, , z] = f.at(u, 0, 0.43); return [x, z]; };
      barrier(collision, foot(s - 1.96), foot(s + 1.96), 0.85);
    }
  }
  // south and north faces of the main volume
  {
    const f = wallFrame(o4, o5, main), L = f.length;
    panel(batch, f.at, 0, L, 3.0, 3.6, c.green, 0.05);
    panel(batch, f.at, 0, L, 8.1, spec.height, c.green, 0.05);
    for (const y of [1.0, 4.6]) for (let s = 3; s < L - 3; s += 5) panel(batch, f.at, s, s + 3.2, y, y + 1.5, c.glass, 0.05);
    for (const s of [0.6, L - 0.6]) panel(batch, f.at, s - 0.6, s + 0.6, 0, spec.height, c.green, 0.07);
    const n = wallFrame(o2, o3, main);
    panel(batch, n.at, 0, n.length, 3.0, 3.6, c.green, 0.05);
    panel(batch, n.at, 0, n.length, 8.2, 8.8, c.stripe, 0.05);
    panel(batch, n.at, 3, n.length - 3, 6.6, 7.2, c.glass, 0.05);
  }
  // roof plant
  for (const [x, z, sx, sz] of [[-3895, 4410, 8, 4], [-3870, 4430, 6, 3], [-3858, 4402, 4, 4], [-3905, 4440, 5, 3]]) {
    box(batch, [x, z], [sx, sz], 0, spec.height, spec.height + 1.6, color('#c9cccb'), color('#aeb2b2'));
  }
}

function energyCentre(batch, collision, spec, coolers) {
  const c = Object.fromEntries(Object.entries(spec.colors).map(([k, v]) => [k, color(v)]));
  const ring = spec.outline, H = spec.height;
  prism(batch, ring, -0.4, H, c.wall, c.roof);
  collision.insert([ring]);
  for (let i = 0; i < ring.length; i++) {
    const f = wallFrame(ring[i], ring[(i + 1) % ring.length], ring), L = f.length;
    panel(batch, f.at, 0, L, -0.3, 0.8, c.plinth, 0.04);
    panel(batch, f.at, 0, L, H - 0.3, H + 0.6, color('#dfe2e1'), 0.06);
    for (let y = 2.4; y < H - 1; y += 1.2) panel(batch, f.at, 0, L, y - 0.02, y + 0.02, color('#d2d5d4'), 0.045);
    const louvres = Math.floor(L / 9.5);
    for (let k = 0; k < louvres; k++) {
      const s = (k + 0.5) * L / louvres;
      panel(batch, f.at, s - 2.2, s + 2.2, 6.0, 9.6, c.louvre, 0.06);
      for (let y = 6.25; y < 9.5; y += 0.35) panel(batch, f.at, s - 2.2, s + 2.2, y - 0.04, y + 0.04, color('#8b9196'), 0.08);
      if (k % 2 === 0) panel(batch, f.at, s - 2.0, s + 2.0, 0.1, 4.2, color('#c3c7c8'), 0.06);
    }
  }
  // ten engine-room units on the roof, each with its exhaust stack
  for (const [x, z] of spec.units) {
    box(batch, [x, z], [4.2, 7.2], 0, H, H + 2.4, c.unit, c.grille);
    for (let k = -1; k <= 1; k++) box(batch, [x, z + k * 2.2], [3.6, 0.12], 0, H + 2.42, H + 2.48, color('#6b7176'));
    shell(batch, x + 1.2, z + 3.0, H + 2.4, H + 9.5, 0.48, 0.42, c.stack, 10);
    shell(batch, x + 1.2, z + 3.0, H + 9.5, H + 9.9, 0.52, 0.52, color('#5d6366'), 10);
    beam(batch, [x + 1.2, Y + H + 0.4, z + 3.0], [x + 1.2, Y + H + 2.5, z + 3.0], 0.9, 0.9, color('#7b8184'));
  }
  for (const x of [-4134, -4120]) beam(batch, [x, Y + H + 1.0, 4342], [x, Y + H + 1.0, 4412], 0.5, 0.5, color('#b9bfc1'));
  for (const spec of coolers) {
    const [[x0, z0], , [x1, z1]] = spec.corners, frame = color(spec.frame), fans = color(spec.fans);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) beam(batch, [x, Y, z], [x, Y + spec.height, z], 0.25, 0.25, frame);
    box(batch, [(x0 + x1) / 2, (z0 + z1) / 2], [x1 - x0, z1 - z0], 0, spec.height - 1.0, spec.height, frame, color('#c8cbcb'));
    box(batch, [(x0 + x1) / 2, (z0 + z1) / 2], [x1 - x0 - 1.2, z1 - z0 - 1.2], 0, 0.3, 1.2, color('#7d8386'));
    for (let x = x0 + 1.9; x < x1 - 1; x += 3.4) {
      for (let z = z0 + 1.9; z < z1 - 1; z += 3.4) disc(batch, x, z, Y + spec.height + 0.04, 1.35, fans, 12);
    }
    collision.insert([spec.corners]);
  }
}

function heatTank(batch, collision, spec, containers) {
  const [x, z] = spec.center, R = spec.diameter / 2, H = spec.height;
  const [b0, b1] = spec.band;
  shell(batch, x, z, Y - 0.3, Y + b0, R, R, color(spec.wall), 36);
  shell(batch, x, z, Y + b0, Y + b1, R + 0.02, R + 0.02, color(spec.bandColor), 36);
  shell(batch, x, z, Y + b1, Y + H, R, R, color(spec.wall), 36);
  shell(batch, x, z, Y - 0.3, Y + 0.6, R + 0.05, R + 0.05, color('#b9b8b0'), 36);
  shell(batch, x, z, Y + H - 0.25, Y + H, R + 0.05, R + 0.05, color('#d7dad8'), 36);
  shell(batch, x, z, Y + H, Y + H + 1.7, R + 0.15, 0, color(spec.roof), 36);
  const rim = Array.from({ length: 37 }, (_, i) => {
    const t = i / 36 * Math.PI * 2;
    return [x + Math.cos(t) * (R - 0.3), Y + H + 0.08, z + Math.sin(t) * (R - 0.3)];
  });
  railing(batch, rim, color('#d8dbdc'), false);
  const steel = color('#9aa0a3');
  for (let k = 0; k < 18; k++) {                          // stair around the shell
    const t0 = -0.6 + k * 0.075, t1 = t0 + 0.075;
    const p = t => [x + Math.cos(t) * (R + 0.7), Y + 0.5 + (t + 0.6) / 1.35 * (H - 0.5), z + Math.sin(t) * (R + 0.7)];
    beam(batch, p(t0), p(t1), 1.0, 0.12, steel);
  }
  disc(batch, x, z, Y + 0.12, R + 1.6, color('#bfbcb4'), 36);
  collision.insert([Array.from({ length: 16 }, (_, i) => [x + Math.cos(i / 8 * Math.PI) * (R + 0.4), z + Math.sin(i / 8 * Math.PI) * (R + 0.4)])]);
  for (const item of containers) {
    const [[x0, z0], , [x1, z1]] = item.corners;
    if (item.vessel) {
      const h = item.height / 2;
      beam(batch, [x0 + 0.6, Y + h, (z0 + z1) / 2], [x1 - 0.6, Y + h, (z0 + z1) / 2], z1 - z0 - 1.2, item.height - 0.4, color(item.color));
      for (const s of [x0 + 2, x1 - 2]) beam(batch, [s, Y, (z0 + z1) / 2], [s, Y + 1.0, (z0 + z1) / 2], 0.4, z1 - z0 - 1.6, color('#77736b'));
    } else {
      box(batch, [(x0 + x1) / 2, (z0 + z1) / 2], [x1 - x0, z1 - z0], 0, 0, item.height, color(item.color));
    }
    collision.insert([item.corners]);
  }
}

// ---------------------------------------------------------------- site: roads, lawns, ponds, small buildings

const mixXZ = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// Cross-sections share both endpoints, including the four bends of the perimeter lane.
function laneParts({ kind, points, width, bend }) {
  const axis = [];
  if (bend) {
    for (let i = 0; i < points.length; i++) {
      const c = points[i];
      const tangent = p => mixXZ(c, p, bend / Math.hypot(p[0] - c[0], p[1] - c[1]));
      const a = tangent(points[(i + points.length - 1) % points.length]), b = tangent(points[(i + 1) % points.length]);
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        axis.push(mixXZ(mixXZ(a, c, t), mixXZ(c, b, t), t));
      }
    }
  } else axis.push(...points);
  const sections = axis.map((p, i) => {
    const a = axis[i - 1] ?? (bend ? axis.at(-1) : p), b = axis[i + 1] ?? (bend ? axis[0] : p);
    const dx = b[0] - a[0], dz = b[1] - a[1], k = width / (2 * Math.hypot(dx, dz));
    return [[p[0] - dz * k, p[1] + dx * k], [p[0] + dz * k, p[1] - dx * k]];
  });
  if (bend) sections.push(sections[0]);
  return sections.slice(1).map(([a, b], i) => ({ kind, ring: [sections[i][0], a, b, sections[i][1]] }));
}

function paving({ cover, solid }, curb) {
  const lanes = layout.roads.flatMap(laneParts), pads = lanes.concat(layout.yards);
  const surfaces = { asphalt: ['#797879', 0.07], gravel: ['#aa9d88', 0.05], concrete: ['#c2bdb1', 0.1], pavers: ['#b0ada8', 0.14] };
  for (const { ring, kind } of pads) {
    const [tint, height] = surfaces[kind];
    if (kind === 'pavers' || kind === 'concrete') prism(solid, ring, 0, height, curb, null);
    flatRing(cover, ring, height, color(tint));
  }
  // Clip the kerb at every junction, especially the two gate lanes and the dock apron.
  for (const lane of lanes) {
    if (lane.kind !== 'asphalt') continue;
    for (const [p, q] of [[lane.ring[0], lane.ring[1]], [lane.ring[2], lane.ring[3]]]) {
      const dx = q[0] - p[0], dz = q[1] - p[1], cuts = [0, 1];
      for (const pad of pads) {
        if (pad === lane) continue;
        for (let i = 0; i < pad.ring.length; i++) {
          const a = pad.ring[i], b = pad.ring[(i + 1) % pad.ring.length];
          const ux = b[0] - a[0], uz = b[1] - a[1], det = dx * uz - dz * ux;
          if (Math.abs(det) < 1e-8) continue;
          const t = ((a[0] - p[0]) * uz - (a[1] - p[1]) * ux) / det;
          const v = ((a[0] - p[0]) * dz - (a[1] - p[1]) * dx) / det;
          if (t > 0 && t < 1 && v >= 0 && v <= 1) cuts.push(t);
        }
      }
      cuts.sort((a, b) => a - b);
      for (let k = 1; k < cuts.length; k++) {
        const t = cuts[k - 1], u = cuts[k], mid = mixXZ(p, q, (t + u) / 2);
        if ((u - t) * Math.hypot(dx, dz) < 0.08 || pads.some(s => s !== lane && inside(...mid, s.ring))) continue;
        beam(solid, P(mixXZ(p, q, t), 0.096), P(mixXZ(p, q, u), 0.096), 0.17, 0.195, curb);
      }
    }
  }
}

function curbedLawn(cover, solid, ring, lawn, curb) {
  flatRing(cover, ring, 0.17, lawn);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    solid.quad(P(a, 0.02), P(b, 0.02), P(b, 0.18), P(a, 0.18), curb);
    beam(solid, P(a, 0.155), P(b, 0.155), 0.16, 0.08, curb);
  }
}

function pond(cover, solid, spec, colors, collision) {
  const [[ox0, oz0], [ox1, oz1]] = spec.outer, [[wx0, wz0], [wx1, wz1]] = spec.water;
  const ring = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const outer = ring(ox0, oz0, ox1, oz1);
  const crestOut = ring(ox0 + 2.2, oz0 + 2.2, ox1 - 2.2, oz1 - 2.2);
  const crestIn = ring(ox0 + 3.6, oz0 + 3.6, ox1 - 3.6, oz1 - 3.6);
  const water = ring(wx0, wz0, wx1, wz1);
  const bank = color(colors.bank), crest = color(colors.crest), liner = color(colors.liner);
  const H = 2.1, W = 0.55;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    solid.quad(P(outer[i], -0.1), P(outer[j], -0.1), P(crestOut[j], H), P(crestOut[i], H), bank);
    solid.quad(P(crestOut[i], H), P(crestOut[j], H), P(crestIn[j], H), P(crestIn[i], H), crest);
    solid.quad(P(crestIn[i], H), P(crestIn[j], H), P(water[j], W - 0.2), P(water[i], W - 0.2), liner);
  }
  flatRing(cover, water, W, color(spec.color ?? colors.water));
  collision.insert([outer]);
}

function ktpBox(batch, [x, z], spec, facing) {
  const [sx, sz, h] = spec.size;
  const wall = color(spec.wall), trim = color(spec.trim);
  const ring = box(batch, [x, z], [sx, sz], 0, -0.2, h, wall, color('#d9dcd9'));
  box(batch, [x, z], [sx + 0.5, sz + 0.5], 0, h, h + 0.3, trim);
  const f = wallFrame(...(facing > 0 ? [ring[2], ring[3]] : [ring[0], ring[1]]), ring);
  for (const s of [2.2, 5.0, 7.8]) {
    panel(batch, f.at, s - 0.6, s + 0.6, 0, 2.2, color('#dfe3df'), 0.04);
    panel(batch, f.at, s - 0.5, s + 0.5, 0.05, 2.1, color('#8d9690'), 0.06);
  }
  panel(batch, f.at, 0, f.length, 2.6, 2.8, trim, 0.04);
  return ring;
}

// Use thin collision strips, never a solid polygon around the whole enclosure.
function barrier(collision, a, b, width = 0.075) {
  const dx = b[0] - a[0], dz = b[1] - a[1], k = width / (2 * Math.hypot(dx, dz));
  const side = (p, s) => [p[0] + s * dz * k, p[1] - s * dx * k];
  collision.insert([[side(a, 1), side(b, 1), side(b, -1), side(a, -1)]]);
}

function checkpointPorch(batch, collision, f) {
  const { at, length } = f, steel = color('#b6bec2'), red = color('#93564b'), edge = color('#b88473');
  const frame = { point: (s, h, d) => at(length - s, h, d) };
  const ground = (s, d) => { const [x, , z] = at(s, 0, d); return [x, z]; };
  const deck = (s, t, front, back, lo, hi, paint) =>
    box(batch, ground((s + t) / 2, (front + back) / 2), [back - front, t - s], 0, lo, hi, paint, edge);
  const guard = (s, d, end, depth, base, h) => {
    const a = at(s, base, d), b = at(end, h, depth);
    railing(batch, [a, b], steel);
    beam(batch, [a[0], a[1] + 0.3, a[2]], [b[0], b[1] + 0.3, b[2]], 0.035, 0.035, steel);
    barrier(collision, ground(s, d), ground(end, depth));
  };
  // The first flight lands in front of the window. Turn right on the terrace for the short flight to the door.
  // Register the upper flight first, as its footprint is part of the full-width lower landing.
  function stairs(left, right, landing, bottom, n) {
    const tread = 0.33, rise = 0.15, top = bottom + n * rise, reach = landing + (n - 1) * tread;
    collision.flight?.(frame, length - right, length - left, landing, tread, top, rise, n);
    for (let i = 1; i < n; i++) deck(left, right, landing + (i - 1) * tread, landing + i * tread, bottom, top - i * rise, red);
    for (const u of [left, right]) guard(u, landing, u, reach, top, bottom + rise);
    return top;
  }
  const upper = stairs(7.35, 10.64, 1.43, 0.74, 3);
  deck(7.35, 10.64, 0, 1.43, 0.74, upper, red);
  const terrace = stairs(1.44, 6.61, 3.64, 0.14, 4);
  deck(0.11, 10.89, 0, 3.64, 0.06, terrace, color('#bdbeb7'));
  collision.flight?.(frame, 0.11, length - 0.11, 3.64, 0.3, terrace, 0, 1);
  for (const u of [0.14, 10.86]) guard(u, 0.08, u, 3.63, terrace, terrace);
  guard(0.14, 3.63, 1.44, 3.63, terrace, terrace);
  guard(6.61, 3.63, 10.86, 3.63, terrace, terrace);
  collision.flight?.(frame, 0, length, 5.18, 0.3, 0.14, 0, 1);
}

function kpp({ solid: batch, collision }, spec) {
  const [x, z] = spec.center, [sx, sz] = spec.size, H = spec.height;
  const green = color(spec.wall), white = color(spec.trim), glass = color('#445560'), plinth = color('#858c90');
  const ring = box(batch, [x, z], [sx, sz], 0, -0.3, H, color('#e3e9e5'), white);
  box(batch, [x, z], [sx + 0.28, sz + 0.28], 0, H, H + 0.12, white);
  collision.insert([ring]);
  for (let i = 0; i < 4; i++) {
    const f = wallFrame(ring[i], ring[(i + 1) % 4], ring), { at, length: L } = f;
    panel(batch, at, 0, L, H - 0.68, H, green, 0.05);
    panel(batch, at, 0, L, -0.3, 0.94, plinth, 0.04);
    for (const s of [0.19, L - 0.19]) panel(batch, at, s - 0.19, s + 0.19, 0.95, H, green, 0.06);
    const windows = (s, end, n, low, high, split) => {
      panel(batch, at, s - 0.09, end + 0.09, low - 0.1, high + 0.1, white, 0.1);
      for (let k = 0; k < n; k++) {
        const a = lerp(s, end, k / n), b = lerp(s, end, (k + 1) / n);
        panel(batch, at, a + 0.045, b - 0.045, low, high, glass, 0.12);
        if (split) panel(batch, at, a, b, low + 0.85, low + 0.93, white, 0.13);
      }
    };
    if (f.normal[0] > 0.7) {
      panel(batch, at, 0.42, 3.64, 0.9, H - 0.8, white, 0.06);
      panel(batch, at, 3.75, 7.19, 1.0, H - 0.65, green, 0.07);
      windows(4.09, 6.81, 3, 2.16, 3.54, false);
      panel(batch, at, 8.02, 10.07, 1.18, 3.68, white, 0.12);
      panel(batch, at, 8.17, 8.61, 2.2, 3.54, glass, 0.15);
      panel(batch, at, 8.77, 9.91, 2.2, 3.54, glass, 0.15);
      panel(batch, at, 8.66, 8.72, 1.2, 3.64, plinth, 0.15);
      panel(batch, at, 8.82, 8.88, 1.94, 2.42, plinth, 0.18);
      box(batch, [x + sx / 2 + 1.41, z - 3.53], [2.96, 4.15], 0, 3.87, 4.22, green, white);
      for (const s of [7.3, 10.73]) beam(batch, at(s, 0.74, 2.04), at(s, 3.9, 2.04), 0.11, 0.11, white);
      checkpointPorch(batch, collision, f);
    } else if (f.normal[1] < -0.7) {
      windows(0.9, L - 0.9, 6, 1.66, 3.91, true);
      for (const s of [0.59, L - 0.59]) panel(batch, at, s - 0.12, s + 0.12, 0.95, 4.65, green, 0.1);
    } else if (f.normal[0] < -0.7) {
      windows(1.1, 5.2, 4, 1.69, 3.9, true);
      panel(batch, at, 7.1, 9.34, 0.18, 3.32, green, 0.09);
      panel(batch, at, 7.26, 9.18, 0.23, 3.16, glass, 0.12);
      box(batch, [x - sx / 2 - 0.96, z + 2.7], [2.12, 3.45], 0, 3.51, 3.74, green);
    }
  }
}

function entranceGates({ solid: batch, mesh, collision }, { gate, post, height }) {
  const frame = color(post), sill = color('#bfc3bd'), orange = color('#e17824');
  for (let i = 0; i < 4; i++) {
    const a = gate[i], b = [a[0] - 2.02, a[1] + (i % 2 ? -0.18 : 0.18)];
    collision.insert([box(batch, a, [0.154, 0.154], 0, 0, height + 0.1, frame)]);
    for (const h of [0.19, height]) beam(batch, P(a, h), P(b, h), 0.083, 0.081, frame);
    beam(batch, P(b, 0.19), P(b, height), 0.078, 0.078, frame);
    beam(batch, P(a, 0.2), P(b, height), 0.044, 0.044, frame);
    mesh.quad(P(a, 0.19), P(b, 0.19), P(b, height), P(a, height), frame);
    weldedBars(batch, a, b, Y, Y, height, frame);
    barrier(collision, a, b);
  }
  // Boom drives are on the narrow island, not across the public forecourt.
  for (const [a, b] of [[gate[1], gate[0]], [gate[2], gate[3]]]) {
    const x = a[0] + 6.5, z = a[1] + Math.sign(a[1] - b[1]) * 0.36;
    collision.insert([box(batch, [x, z], [0.36, 0.36], 0, 0.11, 1.19, orange)]);
    box(batch, [x, z], [0.39, 0.39], 0, 1.17, 1.27, sill);
    for (let k = 0; k < 10; k++) {
      const at = t => P([x - 0.17, lerp(z, b[1], t)], 1.03);
      beam(batch, at(k / 10), at((k + 1) / 10), 0.08, 0.11, color(k % 2 ? '#f6f4ee' : '#d76650'));
    }
    barrier(collision, [x - 0.17, z], [x - 0.17, b[1]]);
  }
}

function weldedBars(batch, a, b, y, h, top, fill) {
  const point = (t, rise) => [lerp(a[0], b[0], t), lerp(y, h, t) + rise, lerp(a[1], b[1], t)];
  const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.135);
  for (let i = 1; i < count; i++) {
    const lo = (i - 0.04) / count, hi = (i + 0.04) / count;
    batch.quad(point(lo, 0.18), point(hi, 0.18), point(hi, top), point(lo, top), fill);
  }
  for (let j = 0.21; j < top; j += 0.21) batch.quad(point(0, j), point(1, j), point(1, j + 0.011), point(0, j + 0.011), fill);
}

// The shelter stands against the cut slope, open towards the gate. The orange roof is visible on the orthophoto.
function terminal({ solid: b, collision, vehicles, vehicleDetails }, spec) {
  const [x, z] = spec.shelter, dark = color(spec.panel), frame = color('#343f3e'), roof = color(spec.roof);
  const white = color('#f1eeea'), timber = color('#976746'), zinc = color('#aab3b1');
  const block = (cx, cz, w, d, bottom, top, fill) =>
    collision.insert([box(b, [cx, cz], [w, d], 0, bottom, top, fill)]);
  box(b, [x, z], [3.3, 6.3], 0, 0.04, 0.15, color('#bdb7ae'));
  block(x + 1.04, z, 0.1, 5.4, 0.15, 2.31, dark);
  const arch = (i, q) => [x + (i / 4 - 1) * 1.29, Y + 2.29 + 0.39 * Math.sin(i * Math.PI / 8), z + q];
  for (const side of [-1, 1]) {
    const end = z + 2.65 * side;
    block(x + 0.04, end, 2.1, 0.1, 0.15, 2.31, dark);
    for (const u of [-1, 1]) beam(b, P([x + u, end], 0.15), P([x + u, end], 2.4), 0.065, 0.1, frame);
    for (let i = 0; i < 8; i++) b.face(arch(i, side * 2.7), arch(i + 1, side * 2.7), P([x, end + side * 0.05], 2.28), white);
  }
  for (let i = 0; i < 8; i++) {
    quadUp(b, arch(i, -2.84), arch(i + 1, -2.84), arch(i + 1, 2.84), arch(i, 2.84), roof);
    for (const u of [-2.84, 0, 2.84]) beam(b, arch(i, u), arch(i + 1, u), 0.04, 0.054, roof);
  }
  for (const u of [-1.26, 1.26]) beam(b, P([x + u, z - 2.84], 2.28), P([x + u, z + 2.84], 2.28), 0.08, 0.11, roof);
  for (const u of [-1.82, 0, 1.82]) beam(b, P([x + 0.6, z + u], 0.15), P([x + 0.6, z + u], 0.57), 0.085, 0.085, frame);
  for (let i = 0; i < 3; i++) box(b, [x + 0.43 + i * 0.17, z], [0.15, 4.57], 0, 0.56, 0.63, timber);
  for (const h of [0.91, 1.11]) box(b, [x + 0.93, z], [0.07, 4.57], 0, h, h + 0.17, timber);
  barrier(collision, [x + 0.62, z - 2.3], [x + 0.62, z + 2.3], 0.53);
  // Destination board on the wall facing the passengers.
  const at = (s, h, d) => [x + 0.98 - d, Y + h, z + s];
  panel(b, at, -1.71, 1.71, 1.5, 1.99, white, 0.024);
  label(b, at, 0, 1.61, '1  ПЛОЩАДЬ ЧМЗ', 0.24, '#244350', 0.042);
  // Portable cabin and a green refuse bin on the light concrete strip at the north end.
  const [cx, cz] = spec.wc, teal = color('#276165');
  block(cx, cz, 1.18, 1.23, 0.09, 2.24, teal);
  box(b, [cx, cz], [1.28, 1.33], 0, 2.24, 2.38, white);
  box(b, [cx - 0.6, cz], [0.055, 1], 0, 0.19, 2.13, color('#477b7b'));
  box(b, [cx - 0.64, cz + 0.39], [0.055, 0.07], 0, 0.94, 1.21, zinc);
  for (let i = 0; i < 4; i++) box(b, [cx - 0.64, cz], [0.03, 0.59], 0, 1.8 + i * 0.07, 1.83 + i * 0.07, frame);
  block(cx, cz - 1.62, 0.95, 1.18, 0.13, 1.2, color('#446a45'));
  box(b, [cx, cz - 1.62], [1.07, 1.29], 0, 1.2, 1.3, color('#355336'));
  for (const [tx, tz] of spec.trailers) {
    addVehicle(vehicles, vehicleDetails, [tx, Y + 0.07, tz], 180, 'reefer',
      { paint: '#167770', body: '#edeeeb', text: 'ТЕСО' });
    collision.insert([rect([[tx - 1.25, tz - 6.6], [tx + 1.25, tz + 9.6]])]);
  }
}

function utilityPad({ solid: b, collision }, [[x0, z0], [x1, z1]]) {
  const slab = color('#bfbdaf'), green = color('#387f62'), pipework = color('#94a5a1'), lid = color('#5a7862');
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  box(b, [x, z], [x1 - x0, z1 - z0], 0, 0, 0.16, slab);
  for (let i = 0; i < 7; i++) {
    const at = z0 + 1.95 + 4.25 * i;
    shell(b, x, at, Y + 0.16, Y + 0.35, 0.86, 0.86, green, 12);
    disc(b, x, at, Y + 0.35, 0.86, lid, 12);
    if (i % 2 === 0) {
      collision.insert([box(b, [x - 1.55, at], [0.55, 1], 0, 0.16, 1.88, green, pipework)]);
      box(b, [x - 1.255, at], [0.05, 0.62], 0, 1.08, 1.29, color('#d4d6cd'));
    }
    pipe(b, [P([x - 1, at], 0.17), P([x - 1, at], 0.68), P([x, at], 0.68), P([x, at], 0.32)], 0.055, pipework, 6);
  }
  pipe(b, [P([x - 1, z0 + 0.4], 0.68), P([x - 1, z1 - 0.4], 0.68)], 0.072, pipework, 6);
}

function hangar(batch, collision, spec) {
  const [[x0, z0], , [x1, z1]] = spec.corners, fill = color(spec.color), shade = fill.clone().multiplyScalar(0.94);
  const zm = (z0 + z1) / 2;
  const ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  prism(batch, ring, -0.3, spec.wall, fill, null);
  for (const x of [x0, x1]) batch.face([x, Y + spec.wall, z0], [x, Y + spec.wall, z1], [x, Y + spec.ridge, zm], fill);
  batch.quad([x0, Y + spec.wall, z0], [x1, Y + spec.wall, z0], [x1, Y + spec.ridge, zm], [x0, Y + spec.ridge, zm], fill);
  batch.quad([x0, Y + spec.wall, z1], [x0, Y + spec.ridge, zm], [x1, Y + spec.ridge, zm], [x1, Y + spec.wall, z1], shade);
  for (let x = x0 + 5; x < x1; x += 5) {
    beam(batch, [x, Y + spec.wall, z0 - 0.05], [x, Y + spec.ridge + 0.05, zm], 0.15, 0.12, shade);
    beam(batch, [x, Y + spec.wall, z1 + 0.05], [x, Y + spec.ridge + 0.05, zm], 0.15, 0.12, shade);
  }
  const f = wallFrame([x1, z0], [x1, z1], ring);
  panel(batch, f.at, f.length / 2 - 4, f.length / 2 + 4, 0, 4.6, color('#c9ccc9'), 0.05);
  collision.insert([ring]);
}

function storageYard(batch, area) {
  const [[x0, z0], [x1, z1]] = area;
  const pallet = color('#9c8466'), wrap = color('#d8dad6'), blue = color('#3f6c9a'), rust = color('#b0582f');
  let seedValue = 7;
  const random = () => (seedValue = (seedValue * 16807) % 2147483647) / 2147483647;
  for (let x = x0 + 4; x < x0 + 42; x += 2.0) {
    for (let z = z0 + 4; z < z1 - 6; z += 2.0) {
      if (random() < 0.3) continue;
      const h = 0.4 + Math.floor(random() * 3) * 0.55;
      box(batch, [x, z], [1.2, 1.2], 0, 0, 0.15, pallet);
      box(batch, [x, z], [1.15, 1.15], 0, 0.15, h + 0.15, random() < 0.5 ? wrap : pallet);
    }
  }
  for (const [x, z, tone] of [[x1 - 12, z0 + 8, blue], [x1 - 12, z0 + 12, rust], [x1 - 12, z0 + 16, blue], [x1 - 26, z1 - 8, wrap]]) {
    box(batch, [x, z], [6.1, 2.45], 0, 0, 2.6, tone);
  }
}

const parkingModels = ['vaz2107', 'vaz2109', 'vaz2107', 'niva', 'vaz2109', 'vaz2107', 'uaz469', 'vaz2107'];

function car(batch, details, [x, z], angle, paint, model) {
  const course = 90 + THREE.MathUtils.radToDeg(angle);
  const scale = model === 'uaz469' ? [1, 1, 0.91] : model === 'niva' ? [1.06, 1, 1] : [1, 1, 1.085];
  addVehicle(batch, details, [x, Y + 0.075, z], course, model, { paint, scale });
}

// ---------------------------------------------------------------- the complex

export function greenhousesMesh(ground, scene, { Triangles, collision }) {
  const group = new THREE.Group();
  group.name = 'Тепличный комплекс «Пермский»';
  scene.add(group);
  const pane = paneTexture();
  const roofMaterial = new THREE.MeshPhongMaterial({ vertexColors: true, map: pane, specular: 0x8f989d, shininess: 60,
    side: THREE.DoubleSide });
  const glassMaterial = new THREE.MeshPhongMaterial({ vertexColors: true, map: pane, specular: 0x6b7378, shininess: 50,
    side: THREE.DoubleSide, transparent: true, opacity: 0.66, depthWrite: false });
  const coverMaterial = worksMaterial.clone();
  coverMaterial.polygonOffset = true;
  coverMaterial.polygonOffsetFactor = -1;
  coverMaterial.polygonOffsetUnits = -4;
  const meshMaterial = new THREE.MeshLambertMaterial({ color: layout.fence.mesh, transparent: true, opacity: 0.2,
    side: THREE.DoubleSide, depthWrite: false });
  const out = {
    roof: new Triangles(), glass: new Triangles(), frames: new Triangles(), solid: new Triangles(),
    cover: new Triangles(), mesh: new Triangles(), collision, labels: [],
    near: detailCells(Triangles, group, worksMaterial, 96, 235, 'Теплицы · ближние детали'),
    mid: detailCells(Triangles, group, worksMaterial, 160, 520, 'Тепличный комплекс · ограда и мелочи'),
    vehicles: new Triangles(),
    vehicleDetails: hallDetails(Triangles, group, worksMaterial, 'Тепличный комплекс · детали транспорта'),
  };
  for (const block of layout.blocks) glasshouse(block, out);
  // corridor: light flat roof through both blocks, a white box between the seedling block and the service building
  {
    const [[xa, za], [xb, zb]] = corridor.axis, h = corridor.height, half = corridor.width / 2;
    const roofTone = color(corridor.roof), wall = color(corridor.wall);
    const strip = (z0, z1) => [[corridorX(z0) - half, z0], [corridorX(z0) + half, z0], [corridorX(z1) + half, z1], [corridorX(z1) - half, z1]];
    for (const [z0, z1] of [[za, 4306], [4334, 4492], [4518, zb]]) {
      flatRing(out.solid, strip(z0, z1), h, roofTone);
      for (let z = z0 + 3; z < z1 - 1; z += 6) {
        flatRing(out.frames, [[corridorX(z) - half + 0.5, z], [corridorX(z) + half - 0.5, z], [corridorX(z) + half - 0.5, z + 0.25],
          [corridorX(z) - half + 0.5, z + 0.25]], h + 0.04, color('#c7cfd2'));
      }
    }
    const middle = strip(4334, 4492);
    for (let i = 0; i < 4; i++) {
      const a = middle[i], b = middle[(i + 1) % 4];
      out.solid.quad(P(a, -0.3), P(b, -0.3), P(b, h), P(a, h), wall);
    }
    const w = wallFrame(middle[3], middle[0], middle);
    panel(out.solid, w.at, 0, w.length, h - 0.5, h, color('#3aaa35'), 0.04);
    for (let s = 6; s < w.length - 4; s += 12) panel(out.solid, w.at, s, s + 5, 2.4, 3.6, color('#7f97a6'), 0.04);
  }
  for (const spec of layout.vestibules) {
    const green = color('#4cbf58'), trim = color('#f2f4f2');
    prism(out.solid, spec.corners, -0.3, spec.height, green, green.clone().multiplyScalar(1.05));
    for (let i = 0; i < 4; i++) {
      const f = wallFrame(spec.corners[i], spec.corners[(i + 1) % 4], spec.corners);
      panel(out.solid, f.at, 0, f.length, spec.height - 0.5, spec.height + 0.1, trim, 0.05);
      panel(out.solid, f.at, 0, f.length, -0.3, 0.4, trim, 0.05);
      if (f.length > 20) panel(out.solid, f.at, f.length / 2 - 2.5, f.length / 2 + 2.5, 0, 4.0, color('#e6eae6'), 0.06);
    }
    collision.insert([spec.corners]);
  }
  serviceBuilding(out.solid, collision, layout.service);
  energyCentre(out.solid, collision, layout.energy, layout.coolers);
  heatTank(out.solid, collision, layout.tank, layout.containers);
  kpp(out, layout.kpp);
  entranceGates(out, layout.fence);
  terminal(out, layout.terminal);
  utilityPad(out, layout.terminal.pad);
  hangar(out.solid, collision, layout.hangar);
  storageYard(out.solid, layout.storage.area);
  for (const center of layout.ktp.centers) {
    const ring = ktpBox(out.solid, center, layout.ktp, center[1] > 4400 && center[1] < 4700 || center[1] < 4100 ? -1 : 1);
    collision.insert([ring]);
  }
  // surfaces
  const lawn = color('#7b9245'), curb = color('#dfe0d8');
  paving(out, curb);
  for (const spec of layout.lawns) {
    const ring = spec.ring ?? roundedRect(spec.box, spec.r);
    if (spec.notch) {
      // Turning head on the east side of the service yard, between the first two lawns.
      const [a, b, d] = spec.notch, x = spec.box[0][0];
      ring.splice(-5, 0, [x, b + 6], [x + 2, b + 2], [x + 6, b], [x + d, b],
        [x + d, a], [x + 6, a], [x + 2, a - 2], [x, a - 6]);
    }
    curbedLawn(out.cover, out.solid, ring, lawn, curb);
  }
  {
    const [tx, tz] = layout.tank.center;
    const ringOf = (r, n = 40) => Array.from({ length: n }, (_, i) => [tx + Math.cos(i / n * Math.PI * 2) * r, tz + Math.sin(i / n * Math.PI * 2) * r]);
    curbedLawn(out.cover, out.solid, ringOf(19), lawn, curb);
  }
  // garden south of the service building: fountain, light paths with ring motifs
  {
    const { fountain: [fx, fz], radius, rings, paths, shrubs } = layout.garden, paving = color('#cfcfcb');
    // Short conifers below the dock footpath in the 2025 panorama. Keep the rest of this field open.
    for (let i = 0; i <= 11; i++) {
      const [x, z] = mixXZ(...shrubs, i / 11), size = 0.94 + Math.sin(i * 16.1) * 0.12;
      const shade = color(i % 3 === 0 ? '#3f6238' : '#446639');
      shell(out.solid, x, z, Y, Y + 0.24, 0.06, 0.05, color('#604838'), 5);
      shell(out.solid, x, z, Y + 0.14, Y + size * 0.82, size * 0.5, 0.13, shade, 8);
      shell(out.solid, x, z, Y + 0.44, Y + size * 1.17, size * 0.39, 0, color('#537442'), 8);
    }
    flatRing(out.cover, roundedRect([[-3918, 4464], [-3836, 4500]], 6), 0.12, lawn);
    for (const line of paths) {
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const nx = -(b[1] - a[1]) / length * 1.2, nz = (b[0] - a[0]) / length * 1.2;
        flatRing(out.cover, [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], 0.2, paving);
      }
    }
    for (const [cx, cz, r] of [...rings, [fx, fz, radius + 2.2]]) {
      const n = 28;
      for (let i = 0; i < n; i++) {
        const t0 = i / n * Math.PI * 2, t1 = (i + 1) / n * Math.PI * 2;
        const p = (t, q) => [cx + Math.cos(t) * q, cz + Math.sin(t) * q];
        flatRing(out.cover, [p(t0, r - 1.1), p(t1, r - 1.1), p(t1, r + 1.1), p(t0, r + 1.1)], 0.21, paving);
      }
    }
    shell(out.solid, fx, fz, Y, Y + 0.55, radius, radius, color('#e8e8e4'), 28);
    disc(out.solid, fx, fz, Y + 0.55, radius + 0.25, color('#e8e8e4'), 28);
    disc(out.roof, fx, fz, Y + 0.58, radius - 0.3, color('#3d6f7c'), 28);
    shell(out.solid, fx, fz, Y + 0.5, Y + 1.6, 0.35, 0.2, color('#e8e8e4'), 10);
    // In July 2025 the open frame on the north lawn already had green cladding and a pitched roof.
    const booth = box(out.solid, [-3728, 4373.5], [19, 7.4], 0, 0.12, 3.32, color('#387848'), null);
    collision.insert([booth]);
    const sign = wallFrame(booth[1], booth[2], booth);
    panel(out.solid, sign.at, 1.11, 6.29, 0.45, 2.96, color('#f1efed'), 0.05);
    label(out.solid, sign.at, 3.7, 1.47, 'СПЕЛЫЕ', 0.69, '#9b3c2a', 0.09);
    for (const u of [-1, 1]) {
      const x = -3728 + u * 9.5;
      out.solid.face(P([x, 4369.8], 3.32), P([x, 4377.2], 3.32), P([x, 4373.5], 4.95), color('#60675f'));
      const z = 4373.5 + u * 4.03;
      quadUp(out.solid, P([-3738, 4373.5], 4.96), P([-3718, 4373.5], 4.96),
        P([-3718, z], 3.18), P([-3738, z], 3.18), color('#8f9492'));
    }
    {
      const [gx, gz] = [-3893, 4488];
      for (let k = 0; k < 6; k++) {
        const t = k / 6 * Math.PI * 2;
        beam(out.solid, [gx + Math.cos(t) * 2.6, Y, gz + Math.sin(t) * 2.6], [gx + Math.cos(t) * 2.6, Y + 2.4, gz + Math.sin(t) * 2.6], 0.14, 0.14, color('#7a4a32'));
      }
      shell(out.solid, gx, gz, Y + 2.4, Y + 3.9, 3.4, 0, color('#3d8f4a'), 6);
      disc(out.solid, gx, gz, Y + 0.12, 3.0, color('#a98f74'), 6);
    }
  }
  for (const spec of layout.ponds) pond(out.cover, out.solid, spec, layout.pondColors, collision);
  // parking: stall lines, cars, refrigerated trucks
  {
    const paint = color('#eeeeea');
    const palette = ['#d9dadb', '#2b2e33', '#8d9196', '#f2f2ef', '#6b2a2a', '#2f4a6b', '#b8bcc0', '#4b5a4b', '#c7c2b3'];
    let seedValue = 11;
    const random = () => (seedValue = (seedValue * 48271) % 2147483647) / 2147483647;
    // Consume the stall occupancy draws first, then the heading/color draws in the old cell order.
    const carCells = new Map();
    for (const lot of layout.parking) {
      for (const [ax, az, bx, bz] of lot.rows) {
        const length = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / length, uz = (bz - az) / length;
        for (let d = 0; d <= length; d += 2.7) {
          const x = ax + ux * d, z = az + uz * d, nx = -uz, nz = ux;
          flatRing(out.cover, [[x - ux * 0.05 - nx * 2.6, z - uz * 0.05 - nz * 2.6], [x + ux * 0.05 - nx * 2.6, z + uz * 0.05 - nz * 2.6],
            [x + ux * 0.05 + nx * 2.6, z + uz * 0.05 + nz * 2.6], [x - ux * 0.05 + nx * 2.6, z - uz * 0.05 + nz * 2.6]], 0.12, paint);
          if (d + 2.7 <= length && random() < 0.72) {
            const cx = x + ux * 1.35, cz = z + uz * 1.35;
            const key = `${Math.floor(cx / 160)}:${Math.floor(cz / 160)}`;
            if (!carCells.has(key)) carCells.set(key, []);
            carCells.get(key).push([cx, cz, Math.atan2(nz, nx)]);
          }
        }
      }
      for (const [x, z, paint] of lot.buses ?? []) {
        addVehicle(out.vehicles, out.vehicleDetails, [x, Y + 0.07, z], 0, 'liaz5256', { paint, stripe: '#388559' });
        collision.insert([rect([[x - 1.27, z - 5], [x + 1.27, z + 5]])]);
      }
    }
    let index = 0;
    for (const positions of carCells.values()) for (const [x, z, angle] of positions) {
      const course = angle + (random() < 0.5 ? 0 : Math.PI);
      const paint = palette[Math.floor(random() * palette.length)];
      car(out.vehicles, out.vehicleDetails, [x, z], course, paint, parkingModels[index++ % parkingModels.length]);
      const [rx, rz] = Math.abs(Math.sin(course)) < 0.5 ? [2.06, 0.82] : [0.82, 2.06];
      collision.insert([rect([[x - rx, z - rz], [x + rx, z + rz]])]);
    }
  }
  // lamps along roads and facades
  {
    const { height, spacing, lines } = layout.lamps, pole = color(layout.lamps.pole), head = color(layout.lamps.head);
    for (const [a, b] of lines) {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(length / spacing));
      const ux = (b[0] - a[0]) / length, uz = (b[1] - a[1]) / length;
      for (let k = 0; k <= n; k++) {
        const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n);
        out.mid.add([x, 0, z], batch => {
          beam(batch, [x, Y - 0.2, z], [x, Y + height, z], 0.2, 0.2, pole);
          beam(batch, [x, Y, z], [x, Y + 0.44, z], 0.34, 0.34, color('#929594'));
          beam(batch, [x, Y + height - 0.28, z], [x - uz * 0.34, Y + height + 0.07, z + ux * 0.34], 0.1, 0.1, pole);
          beam(batch, [x - uz * 0.34, Y + height + 0.07, z + ux * 0.34], [x - uz * 1.6, Y + height + 0.25, z + ux * 1.6], 0.1, 0.1, pole);
          beam(batch, [x - uz * 1.4, Y + height + 0.2, z + ux * 1.4], [x - uz * 2.1, Y + height + 0.2, z + ux * 2.1], 0.32, 0.14, head);
        });
      }
    }
  }
  // fence: 3D welded mesh panels on posts, a gate by the checkpoint
  {
    const { height, lines } = layout.fence, post = color(layout.fence.post);
    for (const line of lines) {
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        barrier(collision, a, b);
        const n = Math.max(1, Math.round(length / 2.5));
        for (let k = 0; k < n; k++) {
          const p = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)], q = [lerp(a[0], b[0], (k + 1) / n), lerp(a[1], b[1], (k + 1) / n)];
          const gp = ground.heightAt(...p), gq = ground.heightAt(...q);
          out.mesh.quad([p[0], gp + 0.05, p[1]], [q[0], gq + 0.05, q[1]], [q[0], gq + height, q[1]], [p[0], gp + height, p[1]], post);
          if (p[0] > -3690 && p[1] > 4350 && p[1] < 4515) {
            out.near.add(P(p, 0), batch => weldedBars(batch, p, q, gp, gq, height, post));
          }
          if (k % 4 === 0) {
            out.mid.add([p[0], 0, p[1]], batch => {
              for (let j = k; j < Math.min(n, k + 4); j++) {
                const s = [lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)], t = [lerp(a[0], b[0], (j + 1) / n), lerp(a[1], b[1], (j + 1) / n)];
                const gs = ground.heightAt(...s), gt = ground.heightAt(...t);
                beam(batch, [s[0], gs - 0.1, s[1]], [s[0], gs + height + 0.05, s[1]], 0.07, 0.07, post);
                if (j === n - 1 && i === line.length - 1) beam(batch, [t[0], gt - 0.1, t[1]], [t[0], gt + height + 0.05, t[1]], 0.07, 0.07, post);
                for (const h of [0.6, 1.6]) beam(batch, [s[0], gs + h, s[1]], [t[0], gt + h, t[1]], 0.035, 0.09, post);
                beam(batch, [s[0], gs + height, s[1]], [t[0], gt + height, t[1]], 0.035, 0.035, post);
              }
            });
          }
        }
      }
    }
  }
  const finish = (batch, material, name, castShadow, tweak) => {
    if (!batch.position.length) return null;
    const mesh = batch.mesh(material);
    mesh.name = name;
    mesh.castShadow = castShadow;
    tweak?.(mesh);
    group.add(mesh);
    return mesh;
  };
  finish(out.roof, roofMaterial, 'Теплицы · стеклянная кровля', false, mesh => {
    // soften the bright/dark striping of the east and west slopes: glass roofs read almost uniform from afar
    const normal = mesh.geometry.attributes.normal;
    for (let i = 0; i < normal.count; i++) {
      const v = new THREE.Vector3(normal.getX(i), normal.getY(i), normal.getZ(i));
      if (v.y < 0) v.negate();
      v.multiplyScalar(0.5).add(new THREE.Vector3(0, 0.5, 0)).normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
    }
  });
  finish(out.glass, glassMaterial, 'Теплицы · фасадное стекло', false, mesh => { mesh.renderOrder = 2; });
  finish(out.frames, worksMaterial, 'Теплицы · цоколь, жалюзи, каркас', false);
  finish(out.solid, worksMaterial, 'Тепличный комплекс · корпуса', true);
  finish(out.cover, coverMaterial, 'Тепличный комплекс · дороги и газоны', false);
  finish(out.mesh, meshMaterial, 'Тепличный комплекс · сетка ограды', false, mesh => { mesh.renderOrder = 1; });
  finish(out.vehicles, worksMaterial, 'Тепличный комплекс · автомобили', true);
  const counts = Object.fromEntries(['roof', 'glass', 'frames', 'solid', 'cover', 'mesh', 'vehicles'].map(k => [k, out[k].position.length / 9]));
  group.userData.triangles = counts;
  return (x, z) => {
    out.near.update(x, z);
    out.mid.update(x, z);
    out.vehicleDetails.update(x, z);
  };
}
