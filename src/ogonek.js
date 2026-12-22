// СШОР «Огонёк» (Ударника, 28) на 2005–2008 гг.: горнолыжная база спортшколы олимпийского резерва.
// Главный склон (трассы №1–4) и просеки могула/акробатики без леса, с островками ельника по снимкам 2008/2021;
// два бугельных подъёмника; деревянная санная трасса 1974 г. с виражами и петлёй 360° (мост над собой);
// корпуса базы по фото (шале, учебный корпус, спортзалы, гараж, гостиницы №1–4, прокат, домики трассы),
// портал «ОГОНЕК», аэромат (delta 2010-х), «Мальчик на камне», щит-схема. Данные — ogonek.json
// (собирается tools/make_json.py из .build/plant/z-ogonek/objects.json). Мелочь — ближними мешами (~350 м).
import * as THREE from 'three';
import { beam, disc, dome, pipe, shell, truss } from './plant.js';
import { hallDetails, wallText } from './plant_halls.js';
import { frame } from './lyamino.js';
import { worksMaterial } from './works.js';
import layout from './ogonek.json';

const color = value => new THREE.Color(value);
const srgb = ([r, g, b], k = 1) => new THREE.Color().setRGB(r / 255 * k, g / 255 * k, b / 255 * k, THREE.SRGBColorSpace);
const { lerp, clamp, smoothstep, degToRad } = THREE.MathUtils;
const TAU = Math.PI * 2;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const glass = color('#39434a'), dark = color('#2c2a27'), steel = color('#6f7579'), white = color('#ebe9e2');
const wood = color('#6a5038'), concrete = color('#a9a59b'), rope = color('#2d2d2b');

function inside([x, z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) hit = !hit;
  }
  return hit;
}

function segment([x, z], a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1) : 0;
  return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
}

function edgeDistance(p, ring, closed = true) {
  let best = Infinity;
  const n = closed ? ring.length : ring.length - 1;
  for (let i = 0; i < n; i++) best = Math.min(best, segment(p, ring[i], ring[(i + 1) % ring.length]));
  return best;
}

const bounds = (points, pad = 0) => [Math.min(...points.map(p => p[0])) - pad, Math.min(...points.map(p => p[1])) - pad,
  Math.max(...points.map(p => p[0])) + pad, Math.max(...points.map(p => p[1])) + pad];

// smooth value noise from a few sines (no textures): 0…1
const noise = (x, z) => 0.5 + 0.22 * Math.sin(x * 0.131 + z * 0.071) + 0.16 * Math.sin(x * 0.307 - z * 0.233 + 1.3)
  + 0.12 * Math.sin(x * 0.713 + z * 0.529 + 2.1);
const hash = n => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Polygon with holes as one even-odd loop (zero-width bridges cancel out): tree clearings stay simple rings.
function keyhole(outer, holes) {
  let ring = [...outer];
  for (const hole of holes) {
    let best = [Infinity, 0, 0];
    ring.forEach((p, i) => hole.forEach((h, j) => {
      const d = dist(p, h);
      if (d < best[0]) best = [d, i, j];
    }));
    const [, i, j] = best;
    ring = [...ring.slice(0, i + 1), ...hole.slice(j), ...hole.slice(0, j), hole[j], ring[i], ...ring.slice(i + 1)];
  }
  return ring;
}

// Offset strips along a polyline in pieces (a loop crossing itself must not cancel its own clearing).
function corridors(line, half, piece = 24) {
  const rings = [];
  for (let start = 0; start < line.length - 1; start += piece) {
    const part = line.slice(start, Math.min(line.length, start + piece + 1));
    const left = [], right = [];
    part.forEach(([x, z], i) => {
      const a = part[Math.max(0, i - 1)], b = part[Math.min(part.length - 1, i + 1)], l = dist(a, b) || 1;
      const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
      left.push([x + nx * half, z + nz * half]);
      right.push([x - nx * half, z - nz * half]);
    });
    rings.push([...left, ...right.reverse()]);
  }
  return rings;
}

function rectangle([x, z], angle, [length, width], pad = 0) {
  const p = frame([x, z], angle, 0), L = length / 2 + pad, W = width / 2 + pad;
  return [[-L, -W], [L, -W], [L, W], [-L, W]].map(([s, q]) => {
    const [px, , pz] = p(s, q, 0);
    return [px, pz];
  });
}

function partRectangle(origin, angle, [s0, s1], [q0, q1], pad = 0) {
  const p = frame(origin, angle, 0);
  return [[s0 - pad, q0 - pad], [s1 + pad, q0 - pad], [s1 + pad, q1 + pad], [s0 - pad, q1 + pad]].map(([s, q]) => {
    const [x, , z] = p(s, q, 0);
    return [x, z];
  });
}

const padRing = pad => pad.poly ?? partRectangle(pad.frame.slice(0, 2), pad.frame[2], pad.s, pad.q);

// ---------------------------------------------------------------- the luge track: axis, profile, grading

const luge = layout.luge;
const STEP = 1.25;
let track = null;

function smoothAxis(points, step) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const n = Math.ceil(curve.getLength() / step);
  return curve.getSpacedPoints(n).map(v => [v.x, v.z]);
}

// Chute bottom along the track: best monotone (non-increasing) fit to the ground down to the lowest point of the
// hairpin, then the uphill run-out to the finish follows the ground. The first pass over the 360° loop is raised
// `clearance` above the second one (OSM bridge, layer 2). Terrain is graded to the chute (cut on crests, fill
// where the trestles would exceed 5 m) by ogonekTerrainSections.
function lugeTrack(at) {
  if (track) return track;
  const points = smoothAxis(luge.axis, STEP), n = points.length;
  const s = points.map((_, i) => i * STEP);
  const ground = points.map(p => at(...p));
  const lowWindow = points.map((_, i) => i).filter(i => Math.abs(s[i] - luge.lowest) < 70);
  const low = lowWindow.reduce((best, i) => ground[i] < ground[best] ? i : best, lowWindow[0]);
  // pool-adjacent-violators: non-increasing least-squares fit over 0…low
  const blocks = [];
  for (let i = 0; i <= low; i++) {
    blocks.push({ sum: ground[i], count: 1 });
    while (blocks.length > 1 && blocks.at(-2).sum / blocks.at(-2).count < blocks.at(-1).sum / blocks.at(-1).count) {
      const top = blocks.pop();
      blocks.at(-1).sum += top.sum;
      blocks.at(-1).count += top.count;
    }
  }
  const y = [];
  for (const block of blocks) for (let k = 0; k < block.count; k++) y.push(block.sum / block.count + 0.15);
  for (let i = low + 1; i < n; i++) y.push(ground[i] + 0.15);
  // the self-crossing of the loop
  const mid = [(luge.crossing[0][0] + luge.crossing[1][0]) / 2, (luge.crossing[0][1] + luge.crossing[1][1]) / 2];
  const near = points.map(p => dist(p, mid));
  const up = near.reduce((best, d, i) => (d < near[best] ? i : best), 0);
  let down = -1;
  near.forEach((d, i) => {
    if (Math.abs(i - up) > 40 && (down < 0 || d < near[down])) down = i;
  });
  const [first, second] = up < down ? [up, down] : [down, up];
  const monotone = values => {
    for (let i = low - 1; i >= 0; i--) values[i] = Math.max(values[i], values[i + 1]);
  };
  for (let pass = 0; pass < 4; pass++) {
    // the 360° loop descends evenly from the upper pass (bridge) to the lower one
    const top = Math.max(y[first], y[second] + luge.clearance);
    for (let i = first; i <= second; i++) y[i] = lerp(top, y[second], (s[i] - s[first]) / (s[second] - s[first]));
    // no deeper cutting than luge.cut: on counter-slopes the chute rises onto trestles instead
    for (let i = 0; i <= low; i++) if (Math.abs(i - second) > 10) y[i] = Math.max(y[i], ground[i] - luge.cut);
    monotone(y);
  }
  // gentle smoothing (a moving average keeps the profile monotone), then the clearance over the lower pass
  const smooth = y.map((_, i) => {
    let sum = 0, count = 0;
    for (let k = Math.max(0, i - 4); k <= Math.min(n - 1, i + 4); k++) { sum += y[k]; count++; }
    return sum / count;
  });
  const short = smooth[second] + luge.clearance - smooth[first];
  if (short > 0) for (let i = 0; i < n; i++) smooth[i] += short * (1 - smoothstep(Math.abs(s[i] - s[first]), 6, 34));
  monotone(smooth);
  // tangents, curvature (positive = turning left), banking 0…1
  const tangent = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], l = dist(a, b) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  const turn = tangent.map((t, i) => {
    const a = tangent[Math.max(0, i - 2)], b = tangent[Math.min(n - 1, i + 2)];
    return (a[0] * b[1] - a[1] * b[0]) / (4 * STEP) * -1;
  });
  const curvature = turn.map((_, i) => {
    let sum = 0, count = 0;
    for (let k = Math.max(0, i - 3); k <= Math.min(n - 1, i + 3); k++) { sum += turn[k]; count++; }
    return sum / count;
  });
  const bank = curvature.map(k => smoothstep(Math.abs(k), 1 / 48, 1 / 14));
  const free = points.map((_, i) => Math.abs(i - first) < 12);   // the bridge span: no grading under it
  track = { points, s, y: smooth, tangent, curvature, bank, first, second, free, low };
  return track;
}

export function ogonekTerrainSections(ground) {
  const t = lugeTrack(ground.heightAt);
  const sections = [];
  const core = 2.4, blend = 5.5, deepest = 5.0;
  for (let start = 0; start < t.points.length - 1; start += 30) {
    const idx = [];
    for (let i = Math.max(0, start - 2); i <= Math.min(t.points.length - 1, start + 32); i++) if (!t.free[i]) idx.push(i);
    if (!idx.length) continue;
    sections.push({
      bounds: bounds(idx.map(i => t.points[i]), core + blend),
      gradeGround(x, z, y) {
        let best = Infinity, at = -1;
        for (const i of idx) {
          const d = (t.points[i][0] - x) ** 2 + (t.points[i][1] - z) ** 2;
          if (d < best) { best = d; at = i; }
        }
        const d = Math.sqrt(best), weight = 1 - smoothstep(d, core, core + blend);
        if (weight <= 0) return;
        const target = clamp(y, t.y[at] - deepest, t.y[at] - 0.17);
        if (Math.abs(target - y) < 0.01) return;
        return { distance: d, weight, y: lerp(y, target, weight) };
      },
    });
  }
  for (const pad of layout.pads) {
    const ring = padRing(pad);
    sections.push({
      bounds: bounds(ring, pad.blend),
      gradeGround(x, z, y) {
        const d = inside([x, z], ring) ? 0 : edgeDistance([x, z], ring);
        const weight = 1 - smoothstep(d, 0, pad.blend);
        if (weight > 0) return { distance: d, weight, y: lerp(y, pad.y, weight) };
      },
    });
  }
  return sections;
}

// ---------------------------------------------------------------- exports for world.js

const houseIds = [...layout.houses.map(h => h.osm), layout.gym.osm, layout.garage.osm].filter(Boolean);
export const ogonekBuildingIds = new Set(layout.replaces ?? houseIds);

const footprints = [
  ...layout.houses.map(h => rectangle(h.at, h.angle, h.size, 2.5)),
  ...layout.gym.parts.map(p => partRectangle(layout.gym.origin, layout.gym.angle, p.s, p.q, 3)),
  ...layout.garage.parts.map(p => partRectangle(layout.garage.origin, layout.garage.angle, p.s, p.q, 3)),
  rectangle(layout.hockey.at, layout.hockey.angle, layout.hockey.size, 3),
  rectangle(layout.startHouse.at, layout.startHouse.angle, layout.startHouse.size, 3),
  rectangle(layout.wagon.at, layout.wagon.angle, layout.wagon.size, 3),
  rectangle(layout.portal.at, layout.portal.angle, [layout.portal.span, layout.portal.depth], 3),
  rectangle(layout.board.at, layout.board.angle, [layout.board.width, 1], 2.5),
  rectangle(layout.boy.at, 0, [5, 5], 1),
];
const aeromat = layout.aeromat;
const lugeLine = smoothAxis(luge.axis, 4);
// tree-free areas: slopes with their spruce islands kept, the luge and lift corridors, building plots and pads
export const ogonekClearings = [
  ...layout.slopes.map(slope => keyhole(slope.contour, slope.keep ?? [])),
  ...corridors(lugeLine, 4.2),
  ...layout.lifts.flatMap(lift => corridors(lift.axis, 5.5)),
  ...footprints,
  ...layout.pads.map(pad => padRing(pad)),
  ...corridors(aeromat.ramp, 4),
  rectangle(aeromat.bag, 117, [aeromat.bagSize[0] + 6, aeromat.bagSize[1] + 6]),
  rectangle(luge.loopHut.at, luge.loopHut.angle, luge.loopHut.size, 2),
];

// Meadow on the slopes (summer): lighter, yellower grass than the forest floor; islands keep the forest tone.
export function ogonekTerrainColors({ min: [x0, z0], size: [nx, nz], step }, colors) {
  const [l, t, r, b] = layout.box, { color: meadow, edge } = layout.meadow;
  for (let j = Math.max(0, Math.floor((t - z0) / step)); j < Math.min(nz, Math.ceil((b - z0) / step)); j++) {
    for (let i = Math.max(0, Math.floor((l - x0) / step)); i < Math.min(nx, Math.ceil((r - x0) / step)); i++) {
      const p = [x0 + i * step, z0 + j * step];
      let weight = 0;
      for (const slope of layout.slopes) {
        if (!inside(p, slope.contour) || slope.keep?.some(hole => inside(p, hole))) continue;
        const d = Math.min(edgeDistance(p, slope.contour), ...(slope.keep ?? []).map(hole => edgeDistance(p, hole)));
        weight = Math.max(weight, smoothstep(d, -2, edge));
      }
      if (!weight) continue;
      const v = (noise(p[0], p[1]) - 0.5) * 16, k = (j * nx + i) * 3;
      for (let c = 0; c < 3; c++) colors[k + c] = Math.round(lerp(colors[k + c], meadow[c] + v * (c === 2 ? 0.6 : 1), weight));
    }
  }
  return colors;
}

const lugeBox = bounds(luge.axis, 4);
// The flat 2.9 m path that stood for the track (city paving 'trail') gives way to the chute: triangles along the
// axis are dropped, the records keep their places (paving is referenced by index elsewhere).
export function ogonekPaving(tiles) {
  if (!tiles?.length) return tiles;
  const axis = smoothAxis(luge.axis, 3);
  return tiles.map(tile => {
    if (tile[0] !== 'trail' || !tile[2]) return tile;
    const bytes = atob(tile[2]);
    const flat = new Float32Array(Uint8Array.from(bytes, c => c.charCodeAt(0)).buffer);
    let touches = false;
    for (let i = 0; i < flat.length && !touches; i += 2) {
      touches = flat[i] > lugeBox[0] && flat[i] < lugeBox[2] && flat[i + 1] > lugeBox[1] && flat[i + 1] < lugeBox[3];
    }
    if (!touches) return tile;
    const keep = [];
    for (let i = 0; i < flat.length; i += 6) {
      const c = [(flat[i] + flat[i + 2] + flat[i + 4]) / 3, (flat[i + 1] + flat[i + 3] + flat[i + 5]) / 3];
      let near = false;
      for (let k = 1; k < axis.length && !near; k++) {
        const a = axis[k - 1];
        if (Math.abs(a[0] - c[0]) > 8 || Math.abs(a[1] - c[1]) > 8) continue;
        near = segment(c, a, axis[k]) < 2.2;
      }
      if (!near) for (let k = 0; k < 6; k++) keep.push(flat[i + k]);
    }
    if (keep.length === flat.length) return tile;
    const out = new Uint8Array(new Float32Array(keep).buffer);
    let text = '';
    for (let i = 0; i < out.length; i += 8192) text += String.fromCharCode(...out.subarray(i, i + 8192));
    return [tile[0], tile[1], keep.length ? btoa(text) : '', ...tile.slice(3)];
  });
}

// The OSM bridge of the track over itself (path, layer 2) is drawn by the chute: hidden at render time.
const [bridgeA] = luge.crossing;
export const ogonekRoad = road => !(road[3] && road[0] === 'path' && road[5]?.length >= 4
  && Math.hypot(road[5][0] - bridgeA[0], road[5][1] - bridgeA[1]) < 1.5);
export const ogonekRoads = roads => roads.map(road => ogonekRoad(road) ? road : [...road.slice(0, 5), [], ...road.slice(6)]);

// ---------------------------------------------------------------- draped ground cover with terrain normals

function drapeLayer(ground, terrain) {
  const { min: [ox, oz], step } = terrain;
  const patchOf = new Map();
  for (const p of ground.patches ?? []) {
    const [i0, j0, i1, j1] = p.cells;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) patchOf.set(`${i},${j}`, p);
  }
  const normals = new Map();
  const normalAt = (x, z, h) => {
    const key = `${Math.round(x * 10)},${Math.round(z * 10)},${h}`;
    let n = normals.get(key);
    if (!n) {
      const at = ground.heightAt;
      const dx = (at(x + h, z) - at(x - h, z)) / (2 * h), dz = (at(x, z + h) - at(x, z - h)) / (2 * h);
      const l = Math.hypot(dx, 1, dz);
      n = [-dx / l, 1 / l, -dz / l];
      normals.set(key, n);
    }
    return n;
  };
  const cellTriangles = (i, j) => {
    const p = patchOf.get(`${i},${j}`), x = ox + i * step, z = oz + j * step;
    const quads = [];
    if (!p) quads.push([x, z, step]);
    else {
      const k = Math.round(step / p.step);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) quads.push([x + a * p.step, z + b * p.step, p.step]);
    }
    return quads.flatMap(([qx, qz, h]) => {
      const A = [qx, qz], B = [qx + h, qz], C = [qx, qz + h], D = [qx + h, qz + h];
      return [[A, B, C, h], [B, D, C, h]];
    });
  };
  const position = [], normal = [], colors = [];
  const clip = (poly, a, b, sign) => {
    const out = [];
    const side = p => sign * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    return out;
  };
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  function emit(v, tri, lift, paint) {
    const [A, B, C, h] = tri, total = area(A, B, C);
    const wa = area(v, B, C) / total, wb = area(A, v, C) / total, wc = 1 - wa - wb;
    const na = normalAt(...A, h), nb = normalAt(...B, h), nc = normalAt(...C, h);
    position.push(v[0], ground.heightAt(v[0], v[1]) + lift, v[1]);
    normal.push(na[0] * wa + nb[0] * wb + nc[0] * wc, na[1] * wa + nb[1] * wb + nc[1] * wc, na[2] * wa + nb[2] * wb + nc[2] * wc);
    const c = paint(v[0], v[1]);
    colors.push(c.r, c.g, c.b);
  }
  return {
    // rings: outer ring + holes; paint(x, z) → THREE.Color; one convex piece per DEM triangle
    add(rings, paint, lift = 0.05) {
      const vectors = rings.map(ring => ring.map(([x, z]) => new THREE.Vector2(x, z)));
      const flat = rings.flat();
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(vectors[0], vectors.slice(1))) {
        const piece = [flat[a], flat[b], flat[c]];
        const [l, t, r, btm] = bounds(piece);
        for (let j = Math.floor((t - oz) / step); j <= Math.floor((btm - oz) / step); j++) {
          for (let i = Math.floor((l - ox) / step); i <= Math.floor((r - ox) / step); i++) {
            for (const tri of cellTriangles(i, j)) {
              const [A, B, C] = tri;
              if (Math.max(A[0], B[0], C[0]) < l || Math.min(A[0], B[0], C[0]) > r
                || Math.max(A[1], B[1], C[1]) < t || Math.min(A[1], B[1], C[1]) > btm) continue;
              const sign = Math.sign(area(A, B, C));
              let poly = piece;
              for (const [p, q] of [[A, B], [B, C], [C, A]]) {
                poly = clip(poly, p, q, sign);
                if (poly.length < 3) break;
              }
              if (poly.length < 3) continue;
              const up = area(poly[0], poly[1], poly[2]) < 0;     // keep the faces wound towards +y
              for (let k = 2; k < poly.length; k++) {
                const f = up ? [poly[0], poly[k - 1], poly[k]] : [poly[0], poly[k], poly[k - 1]];
                if (Math.abs(area(...f)) < 1e-5) continue;
                for (const v of f) emit(v, tri, lift, paint);
              }
            }
          }
        }
      }
    },
    mesh(material) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(position.length / 3 * 2), 2));
      const mesh = new THREE.Mesh(geometry, material);
      mesh.receiveShadow = true;
      return mesh;
    },
  };
}

// ---------------------------------------------------------------- houses

function windowSlots(spec, length) {
  const [, , w] = spec;
  const where = spec[3];
  if (Array.isArray(where)) return where;
  if (where === 'one') return [length / 2];
  if (where === 'pair') return [length * 0.3, length * 0.7];
  const n = Math.max(1, Math.floor((length - 1.6) / (w + 1.9)));
  const gap = (length - 1.6) / n;
  return Array.from({ length: n }, (_, i) => 0.8 + gap * (i + 0.5));
}

// A rectangular house with a two-pitch roof (ridge along s, optionally off-centre and with unequal eaves).
function house(batch, near, at, collision, spec, style = {}) {
  const h = { ...style, ...spec };
  const [L, W] = h.size, Lh = L / 2, Wh = W / 2;
  const datum = h.datum ?? at(...h.at);
  const P = (s, q, y) => frame(h.at, h.angle, datum)(s, q, y);
  const [eA, eB] = h.eaves, H = h.ridge, rq = h.ridgeQ ?? 0;
  const roofY = q => (q <= rq ? eA + (q + Wh) / (rq + Wh) * (H - eA) : eB + (Wh - q) / (Wh - rq) * (H - eB));
  const wall = color(h.wall), roof = color(h.roof), trim = color(h.trim ?? '#d8d4ca');
  const plinth = color(h.plinth ?? '#8a867e'), plinthHeight = h.plinthHeight ?? 0.4;
  if (collision) collision.insert([rectangle(h.at, h.angle, h.size)]);
  const legs = h.legs ?? 0;
  const sides = {
    's+': [[Lh, Wh], [Lh, -Wh], [1, 0]], 's-': [[-Lh, -Wh], [-Lh, Wh], [-1, 0]],
    'q+': [[-Lh, Wh], [Lh, Wh], [0, 1]], 'q-': [[Lh, -Wh], [-Lh, -Wh], [0, -1]],
  };
  const side = name => {
    const [a, b, n] = sides[name], length = dist(a, b), d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const sq = u => [a[0] + d[0] * u, a[1] + d[1] * u];
    return {
      name, length, n, sq,
      at: (u, y, off = 0) => P(a[0] + d[0] * u + n[0] * off, a[1] + d[1] * u + n[1] * off, y),
      top: u => (n[0] ? roofY(sq(u)[1]) : name === 'q+' ? eB : eA),
      toe: u => {
        const [x, , z] = P(...sq(u), 0);
        return Math.min(legs, at(x, z) - datum) - 0.3;
      },
    };
  };
  const overStone = sill => (h.stone && sill < h.stone.height ? 0.075 : 0);   // openings in front of the masonry
  const quad = (f, u0, u1, y0, y1, fill, off, target = batch) =>
    target.quad(f.at(u0, y0, off), f.at(u1, y0, off), f.at(u1, y1, off), f.at(u0, y1, off), fill);
  for (const name of Object.keys(sides)) {
    const f = side(name), L2 = f.length;
    const cuts = [0, L2];
    if (f.n[0]) cuts.splice(1, 0, f.name === 's+' ? Wh - rq : Wh + rq);
    for (let k = 1; k < cuts.length; k++) {
      const u0 = cuts[k - 1], u1 = cuts[k];
      const lo = legs ? legs : null;
      batch.quad(f.at(u0, lo ?? f.toe(u0)), f.at(u1, lo ?? f.toe(u1)), f.at(u1, f.top(u1)), f.at(u0, f.top(u0)), wall);
    }
    if (!legs) {
      if (h.stone) {
        quad(f, -0.05, L2 + 0.05, Math.min(f.toe(0), f.toe(L2)), h.stone.height, color(h.stone.color), 0.07);
        near.add(f.at(L2 / 2, 2), target => stoneCourses(target, f, L2, h.stone, Math.min(f.toe(0), f.toe(L2)), h.id));
      } else {
        plinthBand(batch, f, plinth, plinthHeight);
      }
    }
    // openings
    for (const row of h.windows?.[name] ?? []) {
      const [sill, height, width] = row;
      for (const u of windowSlots(row, L2)) {
        if (u - width / 2 < 0.35 || u + width / 2 > L2 - 0.35) continue;
        if (sill + height > Math.min(f.top(u - width / 2), f.top(u + width / 2)) - 0.35) continue;
        windowAt(batch, near, f, u, sill, width, height, trim, h.shutters ? color(h.shutters) : null, overStone(sill));
      }
    }
    for (const [u0, width, height] of h.doors?.[name] ?? []) {
      const u = u0 === 'mid' ? L2 / 2 : u0;
      quad(f, u - width / 2 - 0.1, u + width / 2 + 0.1, 0, height + 0.1, trim, 0.05 + overStone(0));
      quad(f, u - width / 2, u + width / 2, 0.02, height, color(h.door ?? '#5b4433'), 0.08 + overStone(0));
    }
    for (const [u0, width, height] of h.gates?.[name] ?? []) {
      const u = u0 === 'mid' ? L2 / 2 : u0;
      quad(f, u - width / 2 - 0.15, u + width / 2 + 0.15, 0, height + 0.15, color('#8f8f8a'), 0.05);
      quad(f, u - width / 2, u + width / 2, 0.02, height, color(h.gate ?? '#9a6a44'), 0.08);
      near.add(f.at(u, 1), target => {
        for (let y = 0.35; y < height; y += 0.38) quad(f, u - width / 2, u + width / 2, y, y + 0.05, color('#7a5236'), 0.1, target);
      });
    }
  }
  // roof planes, fascia and verge boards, ridge
  const [eaveOver, gableOver] = h.overhang ?? [0.5, 0.6];
  const slopeA = (H - eA) / (rq + Wh), slopeB = (H - eB) / (Wh - rq);
  const s0 = -Lh - gableOver, s1 = Lh + gableOver;
  const qa = -Wh - eaveOver, ya = eA - eaveOver * slopeA, qb = Wh + eaveOver, yb = eB - eaveOver * slopeB;
  const roofs = h.roofBatch ?? batch;
  roofs.quad(P(s0, qa, ya), P(s1, qa, ya), P(s1, rq, H + 0.05), P(s0, rq, H + 0.05), roof);
  roofs.quad(P(s1, qb, yb), P(s0, qb, yb), P(s0, rq, H + 0.05), P(s1, rq, H + 0.05), roof.clone().multiplyScalar(0.94));
  const fascia = color(h.fascia ?? h.trim ?? '#5e4a3a');
  const board = 0.24;
  batch.quad(P(s0, qa, ya - board), P(s1, qa, ya - board), P(s1, qa, ya), P(s0, qa, ya), fascia);
  batch.quad(P(s0, qb, yb - board), P(s1, qb, yb - board), P(s1, qb, yb), P(s0, qb, yb), fascia);
  for (const sEnd of [s0, s1]) {
    batch.quad(P(sEnd, qa, ya - board), P(sEnd, rq, H + 0.05 - board), P(sEnd, rq, H + 0.05), P(sEnd, qa, ya), fascia);
    batch.quad(P(sEnd, rq, H + 0.05 - board), P(sEnd, qb, yb - board), P(sEnd, qb, yb), P(sEnd, rq, H + 0.05), fascia);
  }
  beam(batch, P(s0, rq, H + 0.1), P(s1, rq, H + 0.1), 0.26, 0.12, roof.clone().multiplyScalar(0.8));
  if (legs) {
    for (const [s, q] of [[-Lh + 0.2, -Wh + 0.2], [Lh - 0.2, -Wh + 0.2], [Lh - 0.2, Wh - 0.2], [-Lh + 0.2, Wh - 0.2]]) {
      const top = P(s, q, legs), [x, , z] = top;
      beam(batch, [x, at(x, z) - 0.2, z], top, 0.2, 0.2, wood);
    }
    batch.quad(P(-Lh, -Wh, legs), P(Lh, -Wh, legs), P(Lh, Wh, legs), P(-Lh, Wh, legs), wood);
  }
  for (const [s, q, w, d, paint] of h.chimneys ?? []) {
    const y0 = roofY(q) - 0.4, y1 = Math.max(H + 0.8, roofY(q) + 1.3);
    beam(batch, P(s, q, y0), P(s, q, y1), w, d, color(paint));
    beam(batch, P(s, q, y1), P(s, q, y1 + 0.15), w + 0.15, d + 0.15, color('#5a5650'));
  }
  return { P, side, datum, roofY };
}

function plinthBand(batch, f, fill, height) {
  const toe = Math.min(f.toe(0), f.toe(f.length));
  batch.quad(f.at(-0.03, toe, 0.04), f.at(f.length + 0.03, toe, 0.04), f.at(f.length + 0.03, height, 0.04),
    f.at(-0.03, height, 0.04), fill);
}

function windowAt(batch, near, face, u, sill, width, height, trim, shutter, inset = 0) {
  const f = inset ? { ...face, at: (s, y, off = 0) => face.at(s, y, off + inset) } : face;
  const l = u - width / 2, r = u + width / 2;
  batch.quad(f.at(l - 0.09, sill - 0.09, 0.04), f.at(r + 0.09, sill - 0.09, 0.04), f.at(r + 0.09, sill + height + 0.09, 0.04),
    f.at(l - 0.09, sill + height + 0.09, 0.04), trim);
  const pane = glass.clone().multiplyScalar(0.85 + hash(u * 13.1 + sill * 7.3) * 0.35);
  batch.quad(f.at(l, sill, 0.06), f.at(r, sill, 0.06), f.at(r, sill + height, 0.06), f.at(l, sill + height, 0.06), pane);
  if (shutter) {
    for (const [a, b] of [[l - 0.1 - width / 2, l - 0.1], [r + 0.1, r + 0.1 + width / 2]]) {
      batch.quad(f.at(a, sill, 0.07), f.at(b, sill, 0.07), f.at(b, sill + height, 0.07), f.at(a, sill + height, 0.07), shutter);
    }
  }
  near.add(f.at(u, sill), target => {
    const bar = (a, b, y0, y1) => target.quad(f.at(a, y0, 0.075), f.at(b, y0, 0.075), f.at(b, y1, 0.075), f.at(a, y1, 0.075), trim);
    bar(u - 0.035, u + 0.035, sill, sill + height);
    bar(l, r, sill + height * 0.68, sill + height * 0.68 + 0.06);
    target.quad(f.at(l - 0.12, sill - 0.05, 0.02), f.at(r + 0.12, sill - 0.05, 0.02), f.at(r + 0.12, sill - 0.05, 0.2),
      f.at(l - 0.12, sill - 0.05, 0.2), concrete);
  });
}

// rubble masonry of the chalet's ground floor (photo lj-50467): irregular grey and ochre stones in courses
function stoneCourses(target, f, length, stone, toe, id) {
  const base = color(stone.color);
  let k = 0;
  for (let y = Math.max(toe, -0.6); y < stone.height - 0.15; y += 0.36) {
    for (let u = (k % 2) * 0.25; u < length - 0.2; k++) {
      const w = 0.35 + hash(k * 3.7 + id.length) * 0.4, hgt = 0.24 + hash(k * 5.1) * 0.08;
      const tone = base.clone().multiplyScalar(0.8 + hash(k * 1.9) * 0.4);
      if (hash(k * 2.3) > 0.86) tone.lerp(color('#a58b6a'), 0.5);
      target.quad(f.at(u, y, 0.08), f.at(Math.min(length, u + w), y, 0.08), f.at(Math.min(length, u + w), y + hgt, 0.105),
        f.at(u, y + hgt, 0.105), tone);
      u += w + 0.05;
    }
    k += 7;
  }
}

function balcony(batch, near, f, u0, u1, y, depth, paint) {
  const fill = color(paint);
  beam(batch, f.at(u0, y - 0.09, depth / 2), f.at(u1, y - 0.09, depth / 2), depth, 0.18, fill.clone().multiplyScalar(0.8));
  const top = y + 1.0;
  batch.quad(f.at(u0, y, depth), f.at(u1, y, depth), f.at(u1, top, depth), f.at(u0, top, depth), fill);
  for (const u of [u0, u1]) batch.quad(f.at(u, y, 0), f.at(u, y, depth), f.at(u, top, depth), f.at(u, top, 0), fill);
  near.add(f.at((u0 + u1) / 2, y), target => {
    beam(target, f.at(u0, top + 0.04, depth), f.at(u1, top + 0.04, depth), 0.12, 0.08, fill.clone().multiplyScalar(0.7));
    for (let u = u0 + 0.15; u < u1; u += 0.3) {
      target.quad(f.at(u, y + 0.1, depth + 0.02), f.at(u + 0.04, y + 0.1, depth + 0.02), f.at(u + 0.04, top - 0.05, depth + 0.02),
        f.at(u, top - 0.05, depth + 0.02), fill.clone().multiplyScalar(0.72));
    }
  });
}

function chalet(batch, near, at, collision, spec) {
  const { side, P } = house(batch, near, at, collision, spec);
  for (const [name, u0, u1, y, depth] of spec.balconies) balcony(batch, near, side(name), u0, u1, y, depth, '#5d4630');
  // entrance gallery with a red roof (lj-50467, pv-979255)
  const c = spec.canopy, f = side(c.side), red = color(c.color);
  for (const u of [c.from, c.to]) beam(batch, f.at(u, 0, c.depth - 0.15), f.at(u, c.height, c.depth - 0.15), 0.16, 0.16, wood);
  beam(batch, f.at(c.from, c.height, c.depth - 0.15), f.at(c.to, c.height, c.depth - 0.15), 0.18, 0.2, wood);
  batch.quad(f.at(c.from - 0.3, c.height + 0.15, c.depth + 0.3), f.at(c.to + 0.3, c.height + 0.15, c.depth + 0.3),
    f.at(c.to + 0.3, c.height + 0.9, 0), f.at(c.from - 0.3, c.height + 0.9, 0), red);
  // banner on the car-park gable (2023) and the satellite dish on the ridge
  const b = spec.banner, g = side(b.side);
  near.add(g.at((b.from + b.to) / 2, b.y0), target => {
    target.quad(g.at(b.from, b.y0, 1.06), g.at(b.to, b.y0, 1.06), g.at(b.to, b.y1, 1.06), g.at(b.from, b.y1, 1.06), color('#e4ebef'));
    const mid = (b.from + b.to) / 2;
    target.quad(g.at(mid - 1.4, b.y0 + 0.5, 1.08), g.at(mid + 0.6, b.y0 + 0.4, 1.08), g.at(mid + 0.9, b.y1 - 0.6, 1.08),
      g.at(mid - 0.8, b.y1 - 0.4, 1.08), color('#7fa6c4'));
    target.quad(g.at(b.to - 1.9, b.y1 - 0.55, 1.08), g.at(b.to - 0.3, b.y1 - 0.55, 1.08), g.at(b.to - 0.3, b.y1 - 0.3, 1.08),
      g.at(b.to - 1.9, b.y1 - 0.3, 1.08), color('#3b6ea8'));
  });
  const dishAt = P(spec.dish.s, spec.ridgeQ ?? 0, spec.ridge + 0.6);
  beam(batch, P(spec.dish.s, spec.ridgeQ ?? 0, spec.ridge), dishAt, 0.08, 0.08, steel);
  const facing = P(spec.dish.s + 0.6, (spec.ridgeQ ?? 0) - 0.3, spec.ridge + 1.0);
  pipe(batch, [dishAt.map((v, i) => v + (facing[i] - v) * 0.1), dishAt.map((v, i) => v + (facing[i] - v) * 0.22)], 0.75, white, 14, true);
}

function hotelStair(batch, near, side, spec) {
  const st = spec.stair, f = side(st.side), level = st.level, u = f.length - 1.6;
  beam(batch, f.at(u - 0.8, level - 0.1, 0.7), f.at(u + 0.8, level - 0.1, 0.7), 1.4, 0.16, wood);
  for (const du of [-0.7, 0.7]) beam(batch, f.at(u + du, -0.2, 1.3), f.at(u + du, level, 1.3), 0.12, 0.12, wood);
  beam(batch, f.at(u - 3.8, 0.1, 0.7), f.at(u - 0.8, level, 0.7), 1.0, 0.14, wood);
  const fill = color(spec.trim);
  batch.quad(f.at(u - 0.8, level, 1.4), f.at(u + 0.8, level, 1.4), f.at(u + 0.8, level + 1.0, 1.4), f.at(u - 0.8, level + 1.0, 1.4), fill);
  near.add(f.at(u, level), target => {
    for (let k = 1; k < 10; k++) {
      const t = k / 10;
      beam(target, f.at(u - 3.8 + 3 * t, level * t + 0.12, 0.25), f.at(u - 3.8 + 3 * t, level * t + 0.12, 1.15), 0.24, 0.05, fill);
    }
    beam(target, f.at(u - 3.8, 1.0, 1.2), f.at(u - 0.8, level + 1.0, 1.2), 0.06, 0.06, fill);
  });
  const door = f.at(u, level, 0.06);
  void door;
  batch.quad(f.at(u - 0.5, level, 0.07), f.at(u + 0.5, level, 0.07), f.at(u + 0.5, level + 2.0, 0.07), f.at(u - 0.5, level + 2.0, 0.07),
    color('#5b4433'));
}

function school(batch, near, at, collision, spec) {
  const { side, P } = house(batch, near, at, collision, spec);
  const p = spec.porch, f = side(p.side);
  const [x, , z] = f.at(p.at, 0, p.depth / 2);
  const heading = THREE.MathUtils.radToDeg(Math.atan2(...(() => {
    const [ax, , az] = f.at(p.at, 0, 0), [bx, , bz] = f.at(p.at, 0, 1);
    return [bx - ax, -(bz - az)];
  })()));
  house(batch, near, at, null, {
    id: `${spec.id}-porch`, at: [x, z], angle: heading, size: [p.depth, p.width], datum: spec.datum, eaves: [p.eave, p.eave],
    ridge: p.ridge, overhang: [0.3, 0.3], wall: spec.wall, roof: spec.roof, trim: spec.trim, plinth: spec.plinth,
    doors: { 's+': [['mid', 1.6, 2.2]] },
  });
  for (const [name, u, width, depth] of spec.canopies) {
    const g = side(name);
    for (const du of [-width / 2, width / 2]) beam(batch, g.at(u + du, 0, depth - 0.1), g.at(u + du, 2.6, depth - 0.1), 0.1, 0.1, steel);
    batch.quad(g.at(u - width / 2 - 0.2, 2.65, depth + 0.1), g.at(u + width / 2 + 0.2, 2.65, depth + 0.1),
      g.at(u + width / 2 + 0.2, 2.95, 0), g.at(u - width / 2 - 0.2, 2.95, 0), color(spec.roof));
  }
  // lattice lighting/radio mast at the west front (photo wm-1788872)
  const m = spec.mast, base = P(m.s, m.q, -0.2);
  near.add(base, target => truss(target, base, P(m.s, m.q, m.height), 0.9, 0.9, steel, 1.6, 0.07));
  beam(batch, base, P(m.s, m.q, m.height), 0.35, 0.35, steel);
}

function complexHall(batch, near, at, collision, spec) {
  const plan = frame(spec.origin, spec.angle, 0);
  const sides = [];
  for (const part of spec.parts) {
    const [s0, s1] = part.s, [q0, q1] = part.q;
    const [x, , z] = plan((s0 + s1) / 2, (q0 + q1) / 2, 0);
    const result = house(batch, near, at, collision, {
      id: `${spec.id}-${s0}`, at: [x, z], angle: spec.angle, size: [s1 - s0, q1 - q0], datum: spec.datum,
      eaves: part.eaves, ridge: part.ridge, overhang: [0.5, 0.45], wall: spec.wall, roof: part.roof ?? spec.roof,
      trim: spec.trim, plinth: spec.plinth, plinthHeight: 0.6, windows: part.windows, doors: part.doors, gates: part.gates,
    });
    sides.push([part, result]);
  }
  for (const [part, { side }] of sides) {
    if (!part.panel) continue;
    const p = part.panel, f = side(p.side);
    // painted panel with a freestyle skier on the north gable (photo wm-1788855, 2011)
    batch.quad(f.at(p.from, p.y0, 0.06), f.at(p.to, p.y0, 0.06), f.at(p.to, p.y1, 0.06), f.at(p.from, p.y1, 0.06), color('#cfe0ea'));
    near.add(f.at((p.from + p.to) / 2, p.y0), target => {
      const m = (p.from + p.to) / 2, y = (p.y0 + p.y1) / 2;
      const q = (a, b, c, d, fill) => target.quad(f.at(a[0], a[1], 0.08), f.at(b[0], b[1], 0.08), f.at(c[0], c[1], 0.08),
        f.at(d[0], d[1], 0.08), color(fill));
      q([m - 4, y - 1.6], [m + 3.5, y + 0.4], [m + 3.3, y + 0.8], [m - 4.2, y - 1.2], '#2f5fa8');
      q([m - 0.6, y - 0.6], [m + 0.6, y - 0.2], [m + 0.9, y + 1.6], [m - 0.3, y + 1.4], '#c8463c');
      q([m - 0.1, y + 1.6], [m + 0.7, y + 1.7], [m + 0.7, y + 2.2], [m - 0.1, y + 2.1], '#e9c9a8');
      q([m - 5.5, y - 2.2], [m + 5.5, y - 2.2], [m + 5.5, y - 2.0], [m - 5.5, y - 2.0], '#2f5fa8');
    });
  }
}

function startHouse(batch, near, at, collision, spec) {
  // small start hut with a butterfly (V) roof — the red chevron at the top of the slope (S-now)
  const [L, W] = spec.size, datum = spec.datum;
  const P = frame(spec.at, spec.angle, datum);
  collision.insert([rectangle(spec.at, spec.angle, spec.size)]);
  const wall = color(spec.wall), roof = color(spec.roof);
  const outer = spec.ridge, valley = spec.valley;
  const top = q => lerp(valley, outer, Math.abs(q) / (W / 2));
  for (const s of [-L / 2, L / 2]) {
    for (const [q0, q1] of [[-W / 2, 0], [0, W / 2]]) batch.quad(P(s, q0, -0.4), P(s, q1, -0.4), P(s, q1, top(q1)), P(s, q0, top(q0)), wall);
  }
  for (const q of [-W / 2, W / 2]) batch.quad(P(-L / 2, q, -0.4), P(L / 2, q, -0.4), P(L / 2, q, outer), P(-L / 2, q, outer), wall);
  for (const sign of [-1, 1]) {
    batch.quad(P(-L / 2 - 0.6, 0, valley + 0.05), P(L / 2 + 0.6, 0, valley + 0.05),
      P(L / 2 + 0.6, sign * (W / 2 + 0.7), outer + 0.2), P(-L / 2 - 0.6, sign * (W / 2 + 0.7), outer + 0.2), roof);
  }
  const f = (s, q, y, off) => P(s, q, y);
  void f;
  const frameColor = color('#6a5240');
  for (let s = -L / 2 + 1.4; s < L / 2 - 0.8; s += 2.2) {
    for (const q of [-W / 2 - 0.05, W / 2 + 0.05]) {
      batch.quad(P(s - 0.65, q, 0.95), P(s + 0.65, q, 0.95), P(s + 0.65, q, 2.25), P(s - 0.65, q, 2.25), frameColor);
      batch.quad(P(s - 0.55, q * 1.003, 1.05), P(s + 0.55, q * 1.003, 1.05), P(s + 0.55, q * 1.003, 2.15), P(s - 0.55, q * 1.003, 2.15), glass);
    }
  }
  for (const q of [-W / 4, W / 4]) {
    batch.quad(P(-L / 2 - 0.05, q - 0.6, 1.0), P(-L / 2 - 0.05, q + 0.6, 1.0), P(-L / 2 - 0.05, q + 0.6, 2.1), P(-L / 2 - 0.05, q - 0.6, 2.1), glass);
  }
  batch.quad(P(L / 2 + 0.05, -0.5, 0), P(L / 2 + 0.05, 0.5, 0), P(L / 2 + 0.05, 0.5, 2.1), P(L / 2 + 0.05, -0.5, 2.1), color('#5b4433'));
}

function wagon(batch, near, at, collision, spec) {
  const [L, W] = spec.size, P = frame(spec.at, spec.angle, spec.datum + 0.45);
  collision.insert([rectangle(spec.at, spec.angle, spec.size)]);
  const wall = color(spec.wall), roof = color(spec.roof);
  beam(batch, P(-L / 2, 0, spec.height / 2), P(L / 2, 0, spec.height / 2), W, spec.height, wall);
  batch.quad(P(-L / 2 - 0.1, -W / 2 - 0.1, spec.height), P(L / 2 + 0.1, -W / 2 - 0.1, spec.height),
    P(L / 2 + 0.1, 0, spec.height + 0.3), P(-L / 2 - 0.1, 0, spec.height + 0.3), roof);
  batch.quad(P(L / 2 + 0.1, W / 2 + 0.1, spec.height), P(-L / 2 - 0.1, W / 2 + 0.1, spec.height),
    P(-L / 2 - 0.1, 0, spec.height + 0.3), P(L / 2 + 0.1, 0, spec.height + 0.3), roof);
  for (const s of [-L / 2 + 0.6, L / 2 - 0.6]) for (const q of [-W / 2 + 0.3, W / 2 - 0.3]) {
    beam(batch, P(s, q, -0.6), P(s, q, 0), 0.4, 0.4, concrete);
  }
  for (const s of [-2.2, 1.2]) {
    batch.quad(P(s - 0.55, W / 2 + 0.02, 1.0), P(s + 0.55, W / 2 + 0.02, 1.0), P(s + 0.55, W / 2 + 0.02, 1.9), P(s - 0.55, W / 2 + 0.02, 1.9), glass);
  }
  batch.quad(P(3.0, W / 2 + 0.02, 0.05), P(3.9, W / 2 + 0.02, 0.05), P(3.9, W / 2 + 0.02, 2.1), P(3.0, W / 2 + 0.02, 2.1), color('#6c6f6c'));
  beam(batch, P(3.0, W / 2 + 0.6, -0.15), P(3.9, W / 2 + 0.6, -0.15), 1.0, 0.1, steel);
}

// ---------------------------------------------------------------- luge chute

function chuteMesh(batch, near, at, t) {
  const c = Object.fromEntries(Object.entries(luge.colors).map(([k, v]) => [k, color(v)]));
  const n = t.points.length;
  // cross-section (lateral to the left, height above the chute bottom): left top → right top
  // the floor 1.3 m with rounded fillets, walls ~0.6 m (photos 2019); in curves the whole section is sheared up
  // towards the outer side (banking) and the outer wall grows a little
  const section = i => {
    const b = t.bank[i], sign = t.curvature[i] < 0 ? 1 : -1, tilt = b * 0.5;
    const wallPts = outer => (outer ? [[0.86 + 0.12 * b, 0.62 + 0.45 * b], [0.78, 0.2]] : [[0.84, 0.58], [0.78, 0.18]]);
    const L = wallPts(sign > 0), R = wallPts(sign < 0).map(([w, h]) => [-w, h]);
    return [...L, [0.62, 0], [-0.62, 0], R[1], R[0]].map(([w, h]) => [w, h + (sign * w + 0.9) * tilt]);
  };
  const place = (i, lat, h) => {
    const [x, z] = t.points[i], [tx, tz] = t.tangent[i];
    return [x + tz * lat, t.y[i] + h, z - tx * lat];
  };
  const inner = i => section(i).map(([w, h]) => place(i, w, h));
  const outer = i => {
    const sec = section(i);
    const L = sec[0], R = sec[5];
    return [place(i, L[0] + 0.1, L[1] + 0.03), place(i, 0.9, -0.16), place(i, -0.9, -0.16), place(i, R[0] - 0.1, R[1] + 0.03)];
  };
  const innerTone = [c.wall, c.wall.clone().multiplyScalar(0.96), c.floor, c.wall.clone().multiplyScalar(0.96), c.wall];
  let prevIn = inner(0), prevOut = outer(0);
  for (let i = 1; i < n; i++) {
    const nextIn = inner(i), nextOut = outer(i);
    const wear = 0.94 + hash(i * 0.37) * 0.1;
    for (let k = 0; k < 5; k++) {
      batch.quad(prevIn[k], nextIn[k], nextIn[k + 1], prevIn[k + 1], innerTone[k].clone().multiplyScalar(wear));
    }
    batch.quad(prevIn[0], prevOut[0], nextOut[0], nextIn[0], c.cap);
    batch.quad(prevIn[5], nextIn[5], nextOut[3], prevOut[3], c.cap);
    for (let k = 0; k < 3; k++) batch.quad(prevOut[k], prevOut[k + 1], nextOut[k + 1], nextOut[k], c.outside);
    prevIn = nextIn;
    prevOut = nextOut;
  }
  // ribs outside the walls (drone 2019): near detail
  for (let i = 1; i < n - 1; i += 2) {
    const o = outer(i);
    near.add(o[0], target => {
      beam(target, place(i, 0.9, -0.17), o[0], 0.1, 0.12, c.rib);
      beam(target, place(i, -0.9, -0.17), o[3], 0.1, 0.12, c.rib);
      beam(target, place(i, 0.9, -0.2), place(i, -0.9, -0.2), 0.12, 0.12, c.rib);
    });
  }
  // supports where the chute stands above the ground; none inside the other pass of the loop
  const otherPass = i => (Math.abs(i - t.first) < 6 ? t.second : Math.abs(i - t.second) < 6 ? t.first : -1);
  for (let i = 0; i < n; i += 2) {
    const [x, z] = t.points[i], g = at(x, z), rise = t.y[i] - 0.17 - g;
    if (rise < 0.3) continue;
    const other = otherPass(i);
    for (const lat of [0.72, -0.72]) {
      const top = place(i, lat, -0.17), [px, , pz] = top;
      if (other >= 0 && dist([px, pz], t.points[other]) < 1.6) continue;
      beam(batch, [px, at(px, pz) - 0.15, pz], top, 0.15, 0.15, c.post);
    }
    if (rise > 1.6 && i % 4 === 0) {
      const a = place(i, 0.72, -0.25), b = place(i, -0.72, -0.25);
      const ga = at(a[0], a[2]), gb = at(b[0], b[2]);
      beam(batch, [a[0], ga + 0.3, a[2]], b, 0.08, 0.1, c.post);
      beam(batch, [b[0], gb + 0.3, b[2]], a, 0.08, 0.1, c.post);
    }
  }
  // the bridge span over the second pass: two stringers and a deck under the upper chute
  for (let i = t.first - 8; i <= t.first + 8; i += 1) {
    if (i <= 0 || i >= n) continue;
    beam(batch, place(i - 1, 0.75, -0.3), place(i, 0.75, -0.3), 0.22, 0.3, c.rib);
    beam(batch, place(i - 1, -0.75, -0.3), place(i, -0.75, -0.3), 0.22, 0.3, c.rib);
  }
}

function lugeStructures(batch, near, at, collision) {
  const hut = luge.loopHut;
  house(batch, near, at, collision, {
    id: 'loop-hut', at: hut.at, angle: hut.angle, size: hut.size, eaves: [2.4, 2.4], ridge: 3.9, overhang: [0.4, 0.5],
    wall: '#d8cbb5', roof: '#c8463c', trim: '#6a5240', windows: { 'q-': [[0.9, 1.0, 0.9, 'one']] }, doors: { 's-': [['mid', 0.9, 2.0]] },
  });
  // start shelter over the top of the chute
  const t = track, i0 = 3, i1 = 9;
  const pts = [i0, i1].flatMap(i => [0.95, -0.95].map(lat => {
    const [x, z] = t.points[i], [tx, tz] = t.tangent[i];
    return [x + tz * lat, z - tx * lat, t.y[i]];
  }));
  for (const [x, z, y] of pts) beam(batch, [x, at(x, z) - 0.1, z], [x, y + 2.6, z], 0.14, 0.14, wood);
  const top = pts.map(([x, z, y]) => [x, y + 2.6, z]);
  batch.quad(top[0], top[2], top[3], top[1], color('#7d4a3c'));
  void near;
}

// ---------------------------------------------------------------- T-bar lifts

function liftLine(batch, near, at, spec) {
  const axis = spec.axis, towerColor = color(spec.color);
  const segs = [];
  let total = 0;
  for (let i = 1; i < axis.length; i++) {
    const l = dist(axis[i - 1], axis[i]);
    segs.push({ a: axis[i - 1], b: axis[i], s0: total, l });
    total += l;
  }
  const point = s => {
    const seg = segs.find(g => s <= g.s0 + g.l + 1e-6) ?? segs.at(-1);
    const t = clamp((s - seg.s0) / seg.l, 0, 1);
    const d = [(seg.b[0] - seg.a[0]) / seg.l, (seg.b[1] - seg.a[1]) / seg.l];
    return { p: [seg.a[0] + (seg.b[0] - seg.a[0]) * t, seg.a[1] + (seg.b[1] - seg.a[1]) * t], d };
  };
  const count = Math.max(2, Math.round(total / spec.spacing));
  const stations = Array.from({ length: count + 1 }, (_, k) => {
    const s = total * k / count, { p, d } = point(s);
    return { s, p, d, h: k === 0 || k === count ? 3.8 : spec.height, end: k === 0 ? 'drive' : k === count ? 'return' : null };
  });
  // raise towers until the rope clears the ground by 4 m everywhere
  for (let pass = 0; pass < 6; pass++) {
    for (let k = 1; k < stations.length; k++) {
      const A = stations[k - 1], B = stations[k];
      const ya = at(...A.p) + A.h, yb = at(...B.p) + B.h;
      let worst = 0;
      for (let u = 0.05; u < 1; u += 0.05) {
        const x = lerp(A.p[0], B.p[0], u), z = lerp(A.p[1], B.p[1], u);
        worst = Math.max(worst, at(x, z) + 4.0 - lerp(ya, yb, u));
      }
      if (worst > 0) {
        if (!A.end) A.h = Math.min(11, A.h + worst);
        if (!B.end) B.h = Math.min(11, B.h + worst);
      }
    }
  }
  const half = spec.gauge / 2;
  const lateral = (st, w) => [st.p[0] - st.d[1] * w, st.p[1] + st.d[0] * w];   // + w = left of the uphill direction
  const sheave = (st, w) => {
    const [x, z] = lateral(st, w);
    return [x, at(...st.p) + st.h - 0.35, z];
  };
  for (const st of stations) {
    const g = at(...st.p);
    if (st.end) {
      // bullwheel on a cantilever boom: two-leg mast behind the wheel (downhill at the bottom, uphill at the top),
      // motor and gearbox on the mast of the drive station, counterweight under the return station
      const away = st.end === 'drive' ? -1 : 1, wheelY = g + st.h - 0.35, [x, z] = st.p;
      const mast = [x + st.d[0] * away * 2.6, z + st.d[1] * away * 2.6], mg = at(...mast);
      shell(batch, x, z, wheelY - 0.1, wheelY + 0.1, half + 0.1, half + 0.1, steel, 22);
      shell(batch, x, z, wheelY - 0.1, wheelY + 0.1, half - 0.06, half - 0.06, steel, 22);
      for (let k = 0; k < 4; k++) {
        const angle = k / 4 * Math.PI;
        beam(batch, [x - Math.cos(angle) * half, wheelY, z - Math.sin(angle) * half],
          [x + Math.cos(angle) * half, wheelY, z + Math.sin(angle) * half], 0.07, 0.07, steel);
      }
      beam(batch, [x, wheelY - 0.15, z], [x, wheelY + 0.5, z], 0.2, 0.2, steel);
      for (const w of [-0.55, 0.55]) {
        const [lx, lz] = lateral({ p: mast, d: st.d }, w);
        beam(batch, [lx, at(lx, lz) - 0.3, lz], [mast[0], wheelY + 0.75, mast[1]], 0.26, 0.26, towerColor);
      }
      beam(batch, [mast[0], wheelY + 0.5, mast[1]], [x, wheelY + 0.5, z], 0.32, 0.4, towerColor);
      beam(batch, [mast[0], mg - 0.2, mast[1]], [mast[0], mg + 0.35, mast[1]], 1.6, 1.0, concrete);
      if (st.end === 'drive') {
        const [mx, mz] = [mast[0] + st.d[0] * away * 0.3, mast[1] + st.d[1] * away * 0.3];
        beam(batch, [mx, wheelY + 0.8, mz], [mx, wheelY + 1.35, mz], 0.9, 0.7, color('#41627f'));
        beam(batch, [x, wheelY + 0.62, z], [x, wheelY + 1.05, z], 0.55, 0.55, color('#41627f'));
      } else {
        const [wx, wz] = [mast[0] + st.d[0] * 1.3, mast[1] + st.d[1] * 1.3];
        beam(batch, [wx, mg - 0.2, wz], [wx, wheelY + 0.6, wz], 0.22, 0.22, towerColor);
        beam(batch, [wx, mg + 0.4, wz], [wx, mg + 1.5, wz], 1.0, 1.0, concrete);
      }
      continue;
    }
    const top = g + st.h;
    if (spec.tower === 'portal') {
      for (const w of [half + 0.45, -half - 0.45]) {
        const [x, z] = lateral(st, w);
        beam(batch, [x, at(x, z) - 0.3, z], [x, top + 0.1, z], 0.24, 0.24, towerColor);
      }
      const [ax, az] = lateral(st, half + 0.6), [bx, bz] = lateral(st, -half - 0.6);
      beam(batch, [ax, top, az], [bx, top, bz], 0.3, 0.3, towerColor);
    } else {
      const [x, z] = st.p;
      beam(batch, [x, g - 0.3, z], [x, top + 0.15, z], 0.32, 0.32, towerColor);
      const [ax, az] = lateral(st, half + 0.45), [bx, bz] = lateral(st, -half - 0.45);
      beam(batch, [ax, top, az], [bx, top, bz], 0.26, 0.26, towerColor);
      beam(batch, [x, top - 1.6, z], [ax, top - 0.15, az], 0.1, 0.1, towerColor);
      beam(batch, [x, top - 1.6, z], [bx, top - 0.15, bz], 0.1, 0.1, towerColor);
    }
    for (const w of [half, -half]) {
      const s0 = sheave(st, w);
      beam(batch, [s0[0] - st.d[0] * 0.7, s0[1], s0[2] - st.d[1] * 0.7], [s0[0] + st.d[0] * 0.7, s0[1], s0[2] + st.d[1] * 0.7],
        0.14, 0.26, steel);
    }
    near.add([st.p[0], top, st.p[1]], target => {
      if (spec.tower === 'portal') return;
      const [x, z] = st.p, [lx, lz] = [x + st.d[0] * 0.25, z + st.d[1] * 0.25];
      for (let y = g + 1.5; y < top - 0.3; y += 0.4) {
        beam(target, [lx - st.d[1] * 0.2, y, lz + st.d[0] * 0.2], [lx + st.d[1] * 0.2, y, lz - st.d[0] * 0.2], 0.03, 0.03, steel);
      }
    });
  }
  // haul rope: two strands with a slight sag; hangers with retracted T-bars every 15 m (summer, the lift idle)
  for (const w of [half, -half]) {
    const anchors = stations.map(st => sheave(st, w));
    const ropePoints = [];
    for (let k = 1; k < anchors.length; k++) {
      const A = anchors[k - 1], B = anchors[k], span = dist([A[0], A[2]], [B[0], B[2]]), sag = span * span / 5200;
      for (let u = k === 1 ? 0 : 1; u <= 8; u++) {
        const t = u / 8;
        ropePoints.push([lerp(A[0], B[0], t), lerp(A[1], B[1], t) - sag * 4 * t * (1 - t), lerp(A[2], B[2], t)]);
      }
    }
    for (let k = 1; k < ropePoints.length; k++) beam(batch, ropePoints[k - 1], ropePoints[k], 0.04, 0.04, rope);
    let next = 9;
    let run = 0;
    for (let k = 1; k < ropePoints.length; k++) {
      const a = ropePoints[k - 1], b = ropePoints[k], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      while (run + l >= next) {
        const t = (next - run) / l, p = a.map((v, i) => v + (b[i] - v) * t);
        const d = stations[1].d;
        near.add(p, target => {
          beam(target, [p[0], p[1] - 0.05, p[2]], [p[0], p[1] - 0.6, p[2]], 0.2, 0.2, color('#c9472f'));
          beam(target, [p[0], p[1] - 0.6, p[2]], [p[0], p[1] - 1.45, p[2]], 0.035, 0.035, rope);
          const bar = 0.55;
          beam(target, [p[0] - d[1] * bar, p[1] - 1.5, p[2] + d[0] * bar], [p[0] + d[1] * bar, p[1] - 1.5, p[2] - d[0] * bar],
            0.06, 0.06, color('#d9d6cc'));
        });
        next += 15;
      }
      run += l;
    }
  }
}

// ---------------------------------------------------------------- small structures

function hockeyBox(batch, near, at, spec, cover) {
  const [L, W] = spec.size, r = 3.0, P = frame(spec.at, spec.angle, spec.datum);
  const path = [];
  const corners = [[L / 2 - r, W / 2 - r, 0], [-L / 2 + r, W / 2 - r, 90], [-L / 2 + r, -W / 2 + r, 180], [L / 2 - r, -W / 2 + r, 270]];
  for (const [cs, cq, a0] of corners) {
    for (let k = 0; k <= 4; k++) {
      const a = degToRad(a0 + k * 22.5);
      path.push([cs + Math.cos(a) * r, cq + Math.sin(a) * r]);
    }
  }
  const boards = color(spec.colors.boards), rail = color(spec.colors.rail);
  for (let i = 0; i < path.length; i++) {
    const a = path[i], b = path[(i + 1) % path.length];
    batch.quad(P(a[0], a[1], -0.2), P(b[0], b[1], -0.2), P(b[0], b[1], spec.boards), P(a[0], a[1], spec.boards), boards);
    beam(batch, P(a[0], a[1], spec.boards), P(b[0], b[1], spec.boards), 0.12, 0.12, rail);
  }
  cover.add([path.map(([s, q]) => {
    const [x, , z] = P(s, q, 0);
    return [x, z];
  })], (x, z) => srgb([128, 131, 124], 0.9 + noise(x, z) * 0.1), 0.06);
  near.add(P(0, 0, 0), target => {
    for (const s of [-L / 2 + 0.4, L / 2 - 0.4]) {
      beam(target, P(s, -0.9, 0), P(s, -0.9, 1.2), 0.08, 0.08, color('#c8463c'));
      beam(target, P(s, 0.9, 0), P(s, 0.9, 1.2), 0.08, 0.08, color('#c8463c'));
      beam(target, P(s, -0.9, 1.2), P(s, 0.9, 1.2), 0.08, 0.08, color('#c8463c'));
    }
  });
}

function portal(batch, near, at, spec) {
  const g = at(...spec.at), P = frame(spec.at, spec.angle, g);
  const blue = color('#2d5ba3'), half = spec.span / 2, p = spec.pillar, d = spec.depth;
  for (const s of [-half + p / 2, half - p / 2]) beam(batch, P(s, 0, -0.3), P(s, 0, spec.height - 1.9), p, spec.height - 1.6, blue);
  beam(batch, P(-half, 0, spec.height - 1.0), P(half, 0, spec.height - 1.0), d, 2.0, blue);
  beam(batch, P(-half - 0.25, 0, spec.height + 0.05), P(half + 0.25, 0, spec.height + 0.05), d + 0.5, 0.12, color('#4a4a46'));
  // banner both ways: «ОГОНЕК» and the logo — three parallelograms white/blue/red (wm-1788855)
  for (const sign of [1, -1]) {
    const at2 = (u, y, off = 0) => P(sign * u, sign * (d / 2 + 0.04 + off), y);
    const y0 = spec.height - 2.55, y1 = spec.height - 0.15;
    batch.quad(at2(-half + 0.35, y0), at2(half - 0.35, y0), at2(half - 0.35, y1), at2(-half + 0.35, y1), color('#eef0f0'));
    const logo = [['#f6f6f2', -1.55], ['#2f6fc0', -0.35], ['#e0302a', 0.85]];
    for (const [fill, u] of logo) {
      batch.quad(at2(u, y1 - 1.3, 0.01), at2(u + 1.0, y1 - 1.3, 0.01), at2(u + 1.25, y1 - 0.3, 0.01), at2(u + 0.25, y1 - 0.3, 0.01), color(fill));
    }
    batch.quad(at2(-1.6, y1 - 1.32, 0.005), at2(-0.6, y1 - 1.32, 0.005), at2(-0.35, y1 - 0.28, 0.005), at2(-1.35, y1 - 0.28, 0.005), color('#9aa3a8'));
    wallText(batch, (u, y, off) => at2(u, y0 + 0.28 + y, 0.02 + off), 'ОГОНЕК', 0.115, color('#2f6fc0'));
  }
  near.add(P(0, 0, spec.height), target => {
    for (const s of [-half + p / 2, half - p / 2]) {
      for (let k = -2; k <= 2; k++) {
        beam(target, P(s + k * 0.24, d / 2 + 0.02, 0), P(s + k * 0.24, d / 2 + 0.02, spec.height - 2.6), 0.05, 0.04, blue.clone().multiplyScalar(0.8));
        beam(target, P(s + k * 0.24, -d / 2 - 0.02, 0), P(s + k * 0.24, -d / 2 - 0.02, spec.height - 2.6), 0.05, 0.04, blue.clone().multiplyScalar(0.8));
      }
    }
    // lamp on a bracket and the service ladder (photo)
    beam(target, P(0, 0, spec.height + 0.1), P(0, 0, spec.height + 1.0), 0.06, 0.06, steel);
    shell(target, ...(() => { const [x, y, z] = P(0, 0, spec.height + 1.0); return [x, z, y, y + 0.3]; })(), 0.18, 0.1, white, 8);
    for (let y = 0.4; y < spec.height - 2.2; y += 0.6) beam(target, P(-half - 0.35, -0.3, y), P(-half - 0.35, 0.3, y), 0.04, 0.04, wood);
    for (const q of [-0.3, 0.3]) beam(target, P(-half - 0.35, q, 0), P(-half - 0.35, q, spec.height - 2.0), 0.06, 0.06, wood);
  });
}

function aeromatMesh(batch, near, at, spec) {
  const [a, b] = spec.ramp, l = dist(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const w = spec.width / 2, c = spec.colors;
  const side = (s, q, h) => [a[0] + d[0] * s - d[1] * q, h, a[1] + d[1] * s + d[0] * q];
  const deck = s => {
    const [x, z] = [a[0] + d[0] * s, a[1] + d[1] * s], g = at(x, z), t = s / l;
    return g + 0.8 + Math.max(0, (t - 0.82) / 0.18) ** 2 * 2.2;
  };
  const steps = 16;
  for (let k = 0; k < steps; k++) {
    const s0 = l * k / steps, s1 = l * (k + 1) / steps, y0 = deck(s0), y1 = deck(s1);
    batch.quad(side(s0, -w, y0), side(s1, -w, y1), side(s1, w, y1), side(s0, w, y0), color(c.deck));
    for (const q of [-w, w]) {
      batch.quad(side(s0, q, y0 - 0.9), side(s1, q, y1 - 0.9), side(s1, q, y1 + 1.0), side(s0, q, y0 + 1.0), color(c.ramp));
    }
    for (const q of [-w + 0.1, w - 0.1]) {
      const [x, , z] = side(s0, q, 0);
      beam(batch, [x, at(x, z) - 0.2, z], [x, y0 - 0.1, z], 0.14, 0.14, wood);
    }
  }
  // inflated landing bag (oranje with a blue landing zone), the kicker points at it
  const [bx, bz] = spec.bag, [L, W] = spec.bagSize, H = spec.bagHeight;
  const g = at(bx, bz), angle = THREE.MathUtils.radToDeg(Math.atan2(d[0], -d[1]));
  const P = frame([bx, bz], angle, g);
  // the bag lies on the slope: every corner keeps its own height above the ground
  const ring = (inset, y) => [[-L / 2 + inset, -W / 2 + inset], [L / 2 - inset, -W / 2 + inset], [L / 2 - inset, W / 2 - inset],
    [-L / 2 + inset, W / 2 - inset]].map(([s, q]) => {
    const [x, , z] = P(s, q, 0);
    return [x, at(x, z) + y, z];
  });
  const lo = ring(0, -0.3), mid = ring(0, H * 0.7), hi = ring(0.9, H);
  const bag = color(c.bag);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    batch.quad(lo[i], lo[j], mid[j], mid[i], bag.clone().multiplyScalar(0.92));
    batch.quad(mid[i], mid[j], hi[j], hi[i], bag);
  }
  batch.quad(hi[0], hi[1], hi[2], hi[3], bag.clone().multiplyScalar(1.05));
  const blue = ring(3.2, H + 0.03);
  batch.quad(blue[0], blue[1], blue[2], blue[3], color(c.top));
  void near;
}

function boyOnStone(batch, near, at, spec) {
  const [x, z] = spec.at, g = at(x, z), P = frame(spec.at, spec.angle, g);
  const stone = color('#c4beb2');
  // limestone boulder ~3.2 × 2.1 × 1.5 m (lj-50466); the boy faces the path to the square
  const rings = [[0, 1.5, 1.0], [0.6, 1.62, 1.08], [1.3, 1.4, 0.92], [1.68, 0.95, 0.62], [1.78, 0.3, 0.2]];
  const pts = rings.map(([y, rx, rz], k) => Array.from({ length: 10 }, (_, i) => {
    // squarish limestone block: superellipse section with jittered corners
    const a = i / 10 * TAU + 0.3, j = 0.9 + hash(i * 3.1 + k * 7.7) * 0.18;
    const c = Math.cos(a), sn = Math.sin(a), box = (Math.abs(c) ** 4 + Math.abs(sn) ** 4) ** -0.25;
    return P(c * box * rx * j, sn * box * rz * j, y - 0.25);
  }));
  for (let k = 1; k < pts.length; k++) {
    for (let i = 0; i < 10; i++) {
      batch.quad(pts[k - 1][i], pts[k - 1][(i + 1) % 10], pts[k][(i + 1) % 10], pts[k][i], stone.clone().multiplyScalar(0.86 + hash(k * 10 + i) * 0.2));
    }
  }
  near.add(P(0, 0, 1.5), target => {
    // seated boy: knees up, arms spread with open palms
    const bronze = color('#4d3b2b'), top = 1.5;
    beam(target, P(-0.12, 0, top + 0.04), P(-0.08, 0, top + 0.6), 0.34, 0.2, bronze);
    for (const side of [-1, 1]) {
      const hip = P(-0.08, side * 0.1, top + 0.1), knee = P(0.32, side * 0.17, top + 0.5);
      beam(target, hip, knee, 0.13, 0.13, bronze);
      beam(target, knee, P(0.46, side * 0.14, top - 0.02), 0.1, 0.1, bronze);
      const shoulder = P(-0.08, side * 0.17, top + 0.56), elbow = P(0.1, side * 0.36, top + 0.36);
      beam(target, shoulder, elbow, 0.08, 0.08, bronze);
      beam(target, elbow, P(0.3, side * 0.52, top + 0.36), 0.07, 0.07, bronze);
    }
    const [hx, hy, hz] = P(-0.06, 0, top + 0.78);
    dome(target, hx, hz, hy - 0.1, 0.11, 0.14, bronze, 8);
    dome(target, hx, hz, hy - 0.1, 0.11, -0.1, bronze, 8);
  });
}

function schemeBoard(batch, near, at, spec) {
  const [x, z] = spec.at, g = at(x, z), P = frame(spec.at, spec.angle, g);
  const half = spec.width / 2, y0 = spec.bottom, y1 = spec.bottom + spec.height;
  for (const s of [-half + 0.3, -half / 3, half / 3, half - 0.3]) beam(batch, P(s, 0, -0.3), P(s, 0, y1 + 0.1), 0.1, 0.1, color('#3f5f8c'));
  beam(batch, P(-half, 0.06, (y0 + y1) / 2), P(half, 0.06, (y0 + y1) / 2), 0.08, spec.height, color('#7fb3d9'));
  near.add(P(0, 0, y1), target => {
    const face = (s0, s1, a, b, fill) => target.quad(P(s0, -0.03, a), P(s1, -0.03, a), P(s1, -0.03, b), P(s0, -0.03, b), color(fill));
    face(-half + 0.2, half - 0.2, y1 - 0.35, y1 - 0.1, '#e9eef2');
    face(-1.6, 0.6, y0 + 0.4, y1 - 0.5, '#f3f4f2');
    face(-half + 0.3, -1.8, y0 + 0.3, y1 - 0.6, '#5a8f66');
    face(0.8, half - 0.3, y0 + 0.3, y1 - 0.6, '#5a8f66');
    face(-0.3, -0.15, y0 + 0.4, y1 - 0.5, '#c8463c');
    face(-1.1, -0.2, y0 + 0.2, y0 + 0.5, '#c8463c');
    face(0.9, 1.9, y0 + 0.25, y0 + 0.5, '#c8463c');
  });
}

// ---------------------------------------------------------------- ground cover

function groundCover(cover) {
  const meadow = layout.meadow.color;
  // mogul and aerials clearings: grass worn to soil along the fall line
  for (const id of ['O11', 'O12']) {
    const slope = layout.slopes.find(s => s.id === id);
    cover.add([slope.contour], (x, z) => {
      const n = noise(x * 1.7, z * 1.7), soil = smoothstep(n, 0.62, 0.85) * 0.35;
      return srgb([lerp(meadow[0] + 6, 142, soil), lerp(meadow[1] + 4, 124, soil), lerp(meadow[2] - 2, 92, soil)], 0.93);
    }, 0.05);
  }
  for (const run of layout.runs) {
    for (const ring of corridors(run.points, run.width / 2, 60)) {
      cover.add([ring], (x, z) => srgb([143 + noise(x, z) * 7, 158 + noise(x, z) * 6, 95], 0.95), 0.06);
    }
  }
  for (const ring of layout.bare) {
    cover.add([ring], (x, z) => {
      const n = noise(x * 2.3, z * 2.3);
      return srgb([lerp(176, 150, n), lerp(166, 152, n), lerp(136, 104, n)], 0.92);
    }, 0.08);
  }
  // the skiers' uphill tracks under both lifts
  for (const lift of layout.lifts) {
    const half = lift.gauge / 2, line = lift.axis.map(([x, z], i, all) => {
      const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], l = dist(a, b);
      return [x - (b[1] - a[1]) / l * half, z + (b[0] - a[0]) / l * half];
    });
    for (const ring of corridors(line, 1.0, 60)) {
      cover.add([ring], (x, z) => srgb([146, 144, 106], 0.88 + noise(x * 3, z * 3) * 0.1), 0.1);
    }
  }
}

// ---------------------------------------------------------------- assembly

export function ogonekMesh(ground, scene, { Triangles, collision, terrain }) {
  const at = ground.heightAt;
  const group = new THREE.Group();
  group.name = 'СШОР «Огонёк»';
  const near = hallDetails(Triangles, group, worksMaterial, 'Огонёк: ближние детали');
  const add = (name, draw, castShadow = true) => {
    const batch = new Triangles();
    draw(batch);
    const mesh = batch.mesh(worksMaterial);
    mesh.castShadow = castShadow;
    mesh.name = name;
    group.add(mesh);
    return mesh;
  };
  const coverMaterial = worksMaterial.clone();
  coverMaterial.polygonOffset = true;
  coverMaterial.polygonOffsetFactor = -1;
  coverMaterial.polygonOffsetUnits = -4;
  const cover = drapeLayer(ground, terrain);
  add('Огонёк: корпуса базы', batch => {
    for (const spec of layout.houses) {
      if (spec.id === 'O01') chalet(batch, near, at, collision, spec);
      else if (spec.id === 'O03') school(batch, near, at, collision, spec);
      else {
        const { side } = house(batch, near, at, collision, spec);
        if (spec.stair) hotelStair(batch, near, side, spec);
      }
    }
    complexHall(batch, near, at, collision, layout.gym);
    complexHall(batch, near, at, collision, layout.garage);
    startHouse(batch, near, at, collision, layout.startHouse);
    wagon(batch, near, at, collision, layout.wagon);
  });
  const t = lugeTrack(at);
  add('Огонёк: санная трасса', batch => {
    chuteMesh(batch, near, at, t);
    lugeStructures(batch, near, at, collision);
  });
  add('Огонёк: бугельные подъёмники', batch => {
    for (const spec of layout.lifts) liftLine(batch, near, at, spec);
  });
  add('Огонёк: малые формы', batch => {
    hockeyBox(batch, near, at, layout.hockey, cover);
    portal(batch, near, at, layout.portal);
    aeromatMesh(batch, near, at, aeromat);
    boyOnStone(batch, near, at, layout.boy);
    schemeBoard(batch, near, at, layout.board);
  });
  groundCover(cover);
  const coverMesh = cover.mesh(coverMaterial);
  coverMesh.name = 'Огонёк: покрытие склонов';
  group.add(coverMesh);
  scene.add(group);
  return near.update;
}
