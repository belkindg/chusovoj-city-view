import * as THREE from 'three';
import { beam, pipe, shell } from './plant.js';
import { track } from './plant_shops.js';
import { drawSlagTrack } from './plant_site.js';
import { zakuryeBridge } from './suspension.js';
import layout from './bridges.json';

const { clamp, lerp } = THREE.MathUtils;
const CHUS = '42760193', USVA = '42768530', SLAG = '229826105';
const paint = hex => new THREE.Color(hex);
const C = {
  asphalt: paint('#777d7b'), marking: paint('#ded8c4'), joint: paint('#535653'),
  curb: paint('#bebfb1'), sidewalk: paint('#a8aaa0'), white: paint('#d9dacf'),
  soffit: paint('#999b90'), concrete: paint('#b5b6a9'), wet: paint('#878d81'),
  iron: paint('#272a2a'), zinc: paint('#b5b8b0'), shadeZinc: paint('#929a93'),
  lamp: paint('#438781'), gas: paint('#c8a74f'), dirt: paint('#928570'), grass: paint('#828b62'),
  steel: paint('#373a39'), web: paint('#41413e'), rust: paint('#5e4b40'), ballast: paint('#8e8679'),
  planks: paint('#71695e'), edgePlanks: paint('#8b8170'),
};
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plan = ([x, , z]) => [x, z];
const level = ([x, , z], y) => [x, y, z];
const pairs = flat => Array.from({ length: flat.length / 2 }, (_, i) => flat.slice(i * 2, i * 2 + 2));
const segments = values => values.slice(1).map((value, i) => [values[i], value]);
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// Use the railway line's projection for both the geometry stations and the walking surface.
function alignment(points, height) {
  const { length, project, point: center } = track(points, null, () => 0);
  const knots = [0];
  for (const [a, b] of segments(points)) knots.push(knots.at(-1) + distance(a, b));
  function point(s, q = 0, h = 0) {
    let [x, , z] = center(s);
    if (q) {
      const [ax, , az] = center(s - 0.02);
      const [bx, , bz] = center(s + 0.02);
      const ux = (x - ax) / 0.02, uz = (z - az) / 0.02;
      const vx = (bx - x) / 0.02, vz = (bz - z) / 0.02;
      const scale = q / (1 + ux * vx + uz * vz);
      x -= (uz + vz) * scale;
      z += (ux + vx) * scale;
    }
    return [x, height(s, x, z) + h, z];
  }
  function sample(from, to, step = 4) {
    const edges = [from, ...knots.filter(s => s > from + 1e-6 && s < to - 1e-6), to];
    const stations = [from];
    for (const [a, b] of segments(edges)) {
      const count = Math.max(1, Math.ceil((b - a) / step));
      for (let i = 1; i <= count; i++) stations.push(lerp(a, b, i / count));
    }
    return stations;
  }
  function walking(halfWidth, walkHeight = height) {
    const margin = Math.max(...knots.map(halfWidth));
    const xs = points.map(([x]) => x), zs = points.map(([, z]) => z);
    const west = Math.min(...xs) - margin, east = Math.max(...xs) + margin;
    const north = Math.min(...zs) - margin, south = Math.max(...zs) + margin;
    return {
      points,
      contains(x, z) {
        if (x < west || x > east || z < north || z > south) return false;
        const hit = project([x, z]);
        return hit.distance <= halfWidth(hit.s);
      },
      heightAt(x, z) {
        const hit = project([x, z]);
        return walkHeight(hit.s, x, z, hit.distance);
      },
      lift: 0,
    };
  }
  return { length, knots, project, point, sample, walking };
}

function bridgeWay(roads, kind, ends, suspension = false) {
  const matches = (a, b) => distance(a, ends[0]) < 0.2 && distance(b, ends[1]) < 0.2;
  for (const road of roads) {
    if (road[0] !== kind || !road[3] || !!road[4] !== suspension) continue;
    const points = pairs(road[5]);
    if (points.length < 2) continue;
    if (matches(points[0], points.at(-1))) return { road, points };
    if (matches(points.at(-1), points[0])) return { road, points: points.reverse() };
  }
}

function approach(roads, kind, end, reach) {
  for (const road of roads) {
    if (road[0] !== kind || road[3]) continue;
    const points = pairs(road[5]);
    if (points.length < 2) continue;
    const reversed = distance(points.at(-1), end) < 0.08;
    if (reversed) points.reverse();
    if (distance(points[0], end) >= 0.08) continue;
    let run = 0;
    for (let k = 1; k < points.length; k++) {
      const span = distance(points[k - 1], points[k]);
      if (run + span > reach) {
        const t = (reach - run) / span;
        const cut = points[k - 1].map((v, i) => lerp(v, points[k][i], t));
        const remainder = [cut, ...points.slice(k)];
        return { road, points: [...points.slice(0, k), cut], reach,
          remainder: reversed ? remainder.reverse() : remainder };
      }
      run += span;
    }
  }
}

function withApproaches(roads, kind, spec) {
  const span = bridgeWay(roads, kind, spec.ends);
  if (!span) return;
  const a = approach(roads, kind, span.points[0], spec.approaches[0]);
  const b = approach(roads, kind, span.points.at(-1), spec.approaches[1]);
  if (!a || !b) return;
  return { span, a, b, points: [...a.points.slice().reverse(), ...span.points.slice(1), ...b.points.slice(1)] };
}

function addBatches(id, scene, Triangles, asphaltMaterial, material) {
  const group = new THREE.Group();
  group.name = `bridge/${id}`;
  const solid = new Triangles(), road = new Triangles(), markings = new Triangles();
  const details = new Map();
  const attach = (batch, surface, name, shadow = false) => {
    if (!batch.position.length) return;
    const mesh = batch.mesh(surface);
    mesh.name = name;
    mesh.castShadow = shadow;
    group.add(mesh);
    return mesh;
  };
  return {
    solid, road, markings,
    near(point, range, build) {
      const [x, y, z] = point;
      const cx = Math.floor(x / 48), cz = Math.floor(z / 48);
      const key = `${cx}/${cz}/${range}`;
      if (!details.has(key)) details.set(key, { x: (cx + 0.5) * 48, y, z: (cz + 0.5) * 48, range, batch: new Triangles() });
      build(details.get(key).batch);
    },
    finish() {
      attach(solid, material, 'structure', true);
      attach(road, asphaltMaterial, 'wearing course');
      attach(markings, material, 'road markings');
      for (const [key, detail] of details) {
        detail.mesh = attach(detail.batch, material, `detail/${key}`);
        if (detail.mesh) detail.mesh.visible = false;
        delete detail.batch;
      }
      scene.add(group);
      return (x, z, y) => {
        for (const cell of details.values()) {
          if (cell.mesh) cell.mesh.visible = Math.hypot(cell.x - x, cell.z - z, cell.y - y) < cell.range;
        }
      };
    },
  };
}

function strip(batch, point, stations, q0, y0, q1, y1, color, texture = false) {
  const value = (q, s) => typeof q === 'function' ? q(s) : q;
  let a, b;
  for (const s of stations) {
    const c = point(s, value(q0, s), value(y0, s)), d = point(s, value(q1, s), value(y1, s));
    if (a) batch.quad(a, b, d, c, color, texture ? [a, b, d, c].map(([x, , z]) => [x / 8, z / 8]) : undefined);
    a = c;
    b = d;
  }
}

function sweep(batch, point, stations, section, colors, caps = false) {
  let previous, first;
  for (const s of stations) {
    const row = section.map(([q, h]) => point(s, q, h));
    if (previous) {
      for (let i = 0; i < row.length; i++) {
        const j = (i + 1) % row.length;
        batch.quad(previous[i], previous[j], row[j], row[i], colors[i % colors.length]);
      }
    }
    first ??= row;
    previous = row;
  }
  if (caps) {
    for (let i = 1; i < section.length - 1; i++) {
      batch.face(first[0], first[i + 1], first[i], colors[0]);
      batch.face(previous[0], previous[i], previous[i + 1], colors[0]);
    }
  }
}

function rectangle(halfLength, west, east = west) {
  return [[-halfLength, -east], [-halfLength, west], [halfLength, west], [halfLength, -east]];
}

function pier(batch, axis, s, levels, colors) {
  let previous;
  for (const [y, outline, course] of levels) {
    const row = outline.map(([u, q]) => level(axis.point(s + u, q), y));
    if (previous) {
      for (let i = 0; i < row.length; i++) {
        const j = (i + 1) % row.length;
        const tint = course ?? colors[(i + 1) % colors.length];
        batch.quad(previous[i], row[i], row[j], previous[j], tint);
      }
    }
    previous = row;
  }
  for (let i = 1; i < previous.length - 1; i++) batch.face(previous[0], previous[i], previous[i + 1], colors[0]);
}

function girder(batch, axis, stations, q, top, depth, flange, web, color, inner) {
  const center = axis.point;
  const foot = top - depth;
  const t = Math.min(0.19, depth / 5);
  const pieces = [
    [flange, top, top - t, color],
    [web, top - t, foot + t * 1.3, inner],
    [flange * 0.94, foot + t * 1.3, foot, color],
  ];
  for (const [w, hi, lo, tint] of pieces) {
    sweep(batch, (s, d, h) => center(s, q + d, h), stations,
      [[-w / 2, hi], [w / 2, hi], [w / 2, lo], [-w / 2, lo]], [tint], true);
  }
}

function roadPaint(batch, axis, carriage, from, to) {
  for (let s = from + 1; s < to; s += 11) {
    strip(batch, axis.point, axis.sample(s, Math.min(s + 3.6, to)), -0.056, 0.019, 0.056, 0.019, C.marking);
  }
  for (const sign of [-1, 1]) {
    const edge = s => sign * (carriage(s) - 0.25);
    strip(batch, axis.point, axis.sample(from, to), s => edge(s) - 0.048, 0.016,
      s => edge(s) + 0.048, 0.016, C.marking);
  }
}

function embankment(batch, axis, from, to, half, at, ratio, slabs = false) {
  const run = axis.sample(from, to, slabs ? 2.02 : 4);
  for (const sign of [-1, 1]) {
    const ridge = run.map(s => axis.point(s, sign * half(s), -0.045));
    const toe = run.map((s, i) => {
      const [x, y, z] = ridge[i], rise = Math.max(0.12, y - at(x, z));
      const f = slabs ? s - Math.max(0, 7.6 * (1 - (s - from) / 9)) : s;
      const [px, , pz] = axis.point(f, sign * (half(s) + ratio * rise));
      return [px, at(px, pz) - 0.045, pz];
    });
    for (let i = 1; i < run.length; i++) {
      const a = ridge[i - 1], b = ridge[i], c = toe[i], d = toe[i - 1];
      batch.quad(a, d, c, b, slabs ? C.soffit : i % 4 ? C.grass : C.grass.clone().lerp(C.dirt, 0.18));
      if (!slabs) continue;
      const interpolate = (u, v) => a.map((_, k) => lerp(lerp(a[k], b[k], u), lerp(d[k], c[k], u), v) + (k === 1 ? 0.035 : 0));
      const courses = 4;
      for (let j = 0; j < courses; j++) {
        const lo = (j + 0.018) / courses, hi = (j + 0.982) / courses;
        const tint = C.concrete.clone().multiplyScalar(0.86 + ((i * 3 + j * 5) % 7) * 0.026);
        batch.quad(interpolate(0.012, lo), interpolate(0.012, hi),
          interpolate(0.988, hi), interpolate(0.988, lo), tint);
      }
    }
  }
}

function abutment(batch, axis, s, half, at, depth) {
  const p = axis.point(s);
  const bottom = Math.min(at(p[0], p[2]) - 0.42, p[1] - depth - 0.45);
  pier(batch, axis, s, [[bottom, rectangle(1.3, half - 0.28)], [p[1] - 0.17, rectangle(1.25, half - 0.20)]],
    [C.concrete, C.soffit]);
}

function framePier(batch, axis, s, at) {
  const top = axis.point(s)[1] - 1.63;
  for (const q of [-5.95, -3.57, -1.19, 1.19, 3.57, 5.95]) {
    const [x, , z] = axis.point(s, q);
    const y = at(x, z);
    if (y > top - 0.56) continue;
    const column = rectangle(0.46, 0.39).map(([u, v]) => [u, v + q]);
    pier(batch, axis, s, [[y - 0.28, column], [top, column]], [C.curb, C.concrete, C.white]);
  }
  pier(batch, axis, s, [[top - 0.68, rectangle(0.88, 6.45)], [top + 0.20, rectangle(0.89, 6.62)]],
    [C.concrete, C.soffit]);
}

function chusPier({ solid, near }, axis, s, at, water, river) {
  const [x, deck, z] = axis.point(s);
  const ground = at(x, z);
  const base = river ? water + 3.45 : Math.max(water + 3.45, ground + 0.33);
  const floor = Math.min(ground - 0.48, base - 1.12);
  const body = river
    ? [[-5.55, -10.1], [-5.55, 7.7], [-4.2, 10.9], [4.2, 10.9],
      [5.55, 7.7], [5.55, -10.1], [3.4, -15.7], [0, -18.5], [-3.4, -15.7]]
    : rectangle(4.5, 6.55);
  const scale = f => body.map(([u, q]) => [u * f, q * f]);
  const lip = river ? water + 0.39 : floor + 0.31;
  pier(solid, axis, s, [[floor, scale(1.07)], [lip, scale(1.07), C.wet], [lip + 0.16, body],
    [base - 0.49, body], [base, scale(0.94)]], [C.concrete, C.curb, C.concrete]);
  const wall = rectangle(1.23, 5.15);
  pier(solid, axis, s, [[base - 0.04, wall], [deck - 2.02, wall], [deck - 1.93, rectangle(1.3, 5.22)]],
    [C.curb, C.concrete, C.soffit]);
  if (river) near(axis.point(s), 140, batch => {
    const seam = scale(1.002);
    pier(batch, axis, s, [[lip + 1.02, seam], [lip + 1.055, seam, C.soffit]], [C.concrete]);
    const ladder = (u, h) => level(axis.point(s + u, 11.02), h);
    for (const u of [-0.19, 0.19]) beam(batch, ladder(u, lip + 0.16), ladder(u, base), 0.035, 0.04, C.shadeZinc);
    for (let y = lip + 0.22; y < base; y += 0.281) {
      beam(batch, ladder(-0.22, y), ladder(0.22, y), 0.027, 0.027, C.shadeZinc);
    }
  });
  return base;
}

function chusArches(batches, axis, at, water, seats, riverSeats, spec) {
  const { solid, near } = batches, steel = paint(spec.steel.color);
  const web = steel.clone().multiplyScalar(0.73);
  const edge = steel.clone().multiplyScalar(1.11);
  const ribSpacing = spec.steel.ribCenters / 2;
  const soffit = -0.62, girderBottom = soffit - spec.steel.girderDepth;
  const feet = seats.map(s => chusPier(batches, axis, s, at, water, riverSeats.has(s)));
  for (const [i, [a, b]] of segments(seats).entries()) {
    const start = a + 3.15, end = b - 3.15;
    const ribSamples = axis.sample(start, end, 3.25);
    const depth = spec.steel.ribDepth, radius = spec.steel.ribWidth / 2;
    const crown = axis.point((a + b) / 2)[1] + girderBottom - depth / 2 + 0.035;
    const spring = water + spec.steel.springAboveWater;
    const y0 = Math.max(spring, feet[i] + 0.22), y1 = Math.max(spring, feet[i + 1] + 0.22);
    const ribY = s => {
      const t = (s - start) / (end - start);
      return lerp(y0, y1, t) + (crown - (y0 + y1) / 2) * 4 * t * (1 - t);
    };
    for (const q of [-ribSpacing, ribSpacing]) {
      girder(solid, axis, axis.sample(a + 0.07, b - 0.07, 12), q, soffit + 0.08,
        spec.steel.girderDepth, 0.74, 0.14, steel, web);
      const ribPoint = (s, offset, h) => level(axis.point(s, q + offset), ribY(s) + h);
      sweep(solid, ribPoint, ribSamples,
        [[-radius, depth / 2], [radius, depth / 2], [radius, -depth / 2], [-radius, -depth / 2]],
        [edge, steel, web, steel], true);
      for (const [s, y] of [[start, feet[i]], [end, feet[i + 1]]]) {
        const [x, , z] = axis.point(s, q);
        beam(solid, [x, y - 0.05, z], [x, y + 0.33, z], 1.64, 1.6, web);
      }
      for (let s = start + 6.5; s < end - 2; s += 8.3) {
        near(axis.point(s), 130, batch => {
          const side = Math.sign(q) * (radius + 0.026);
          for (const d of [-0.13, 0.13]) {
            beam(batch, ribPoint(s + d, side, -depth / 2 + 0.086),
              ribPoint(s + d, side, depth / 2 - 0.056), 0.042, 0.048, edge);
          }
        });
      }
    }
    const count = Math.round((end - start) / spec.steel.postStep);
    const frames = Array.from({ length: count + 1 }, (_, k) => lerp(start, end, k / count));
    for (const [k, s] of frames.entries()) {
      const rib = ribY(s), top = axis.point(s)[1] + girderBottom + 0.10;
      const lower = q => level(axis.point(s, q), rib + depth / 2 - 0.06);
      const upper = q => level(axis.point(s, q), top);
      const draw = batch => {
        for (const q of [-ribSpacing, ribSpacing]) {
          if (top - rib > depth / 2 + 0.08) beam(batch, lower(q), upper(q), 0.31, 0.27, steel);
        }
        beam(batch, upper(-ribSpacing), upper(ribSpacing), 0.30, 0.42, web);
      };
      if (k % 2 === 0) draw(solid);
      else near(axis.point(s), 275, draw);
      near(axis.point(s), 275, batch => {
        beam(batch, lower(-ribSpacing), lower(ribSpacing), 0.23, 0.27, steel);
        if (k) {
          const prev = frames[k - 1];
          const previous = q => level(axis.point(prev, q), ribY(prev) + depth / 2 - 0.06);
          beam(batch, previous(-ribSpacing), lower(ribSpacing), 0.15, 0.17, web);
          beam(batch, previous(ribSpacing), lower(-ribSpacing), 0.15, 0.17, web);
          const previousGirder = q => axis.point(prev, q, girderBottom + 0.16);
          beam(batch, previousGirder(-ribSpacing), upper(ribSpacing), 0.14, 0.13, web);
          beam(batch, previousGirder(ribSpacing), upper(-ribSpacing), 0.14, 0.13, web);
        }
      });
    }
    for (let s = a + 1.25; s < b - 0.65; s += 1.53) {
      near(axis.point(s), 205, batch => {
        for (const q of [-ribSpacing, ribSpacing]) {
          const side = q + Math.sign(q) * 0.15;
          beam(batch, axis.point(s, side, soffit - 0.10),
            axis.point(s, side, girderBottom + 0.12), 0.23, 0.105, steel);
        }
      });
    }
  }
}

function stroke(batch, point, path, width, color) {
  let previous;
  for (let i = 0; i < path.length; i++) {
    const [u, v] = path[i], a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], f = (width / 2) / Math.hypot(dx, dy);
    const row = [point(u - dy * f, v + dx * f), point(u + dy * f, v - dx * f)];
    if (previous) batch.quad(previous[0], previous[1], row[1], row[0], color);
    previous = row;
  }
}

const scrollHalf = [[0, 0], [0.054, -0.066], [0.108, -0.105], [0.161, -0.103], [0.201, -0.070],
  [0.208, -0.025], [0.184, 0.012], [0.147, 0.017], [0.128, -0.008]];
const scrollControls = [...scrollHalf.slice(1).reverse().map(([u, v]) => [-u, -v]), ...scrollHalf];
const scroll = new THREE.SplineCurve(scrollControls.map(([x, y]) => new THREE.Vector2(x, y)))
  .getPoints(24).map(point => point.toArray());

function castParapet(batches, axis, from, to, half, spec, ends = []) {
  const run = axis.sample(from, to, 3), count = Math.round((to - from) / spec.panel);
  const frieze = 0.949;
  for (const sign of [-1, 1]) {
    const edge = s => sign * (half(s) - 0.37);
    for (const [y, w, h] of [[0.188, 0.092, 0.072], [frieze, 0.070, 0.055], [0.14 + spec.height - 0.035, 0.105, 0.073]]) {
      sweep(batches.solid, (s, q, dy) => axis.point(s, edge(s) + q, dy), run,
        [[-w / 2, y + h / 2], [w / 2, y + h / 2], [w / 2, y - h / 2], [-w / 2, y - h / 2]], [C.iron]);
    }
    for (let k = 0; k <= count; k++) {
      const s = lerp(from, to, k / count), q = edge(s);
      if (ends.some(end => Math.abs(s - end) < 0.62)) continue;
      beam(batches.solid, axis.point(s, q, 0.14), axis.point(s, q, 0.14 + spec.height), 0.149, 0.149, C.iron);
      batches.near(axis.point(s, q), 105, batch => {
        const [x, y, z] = axis.point(s, q, 0.14 + spec.height - 0.015);
        shell(batch, x, z, y - 0.034, y + 0.02, 0.119, 0.087, C.iron, 8);
        shell(batch, x, z, y + 0.011, y + 0.074, 0.067, 0.097, C.iron, 8);
        shell(batch, x, z, y + 0.074, y + 0.144, 0.097, 0.072, C.iron, 8);
        shell(batch, x, z, y + 0.144, y + 0.174, 0.072, 0, C.iron, 8);
      });
    }
    for (let k = 0; k < count; k++) {
      const a = lerp(from, to, k / count), b = lerp(from, to, (k + 1) / count);
      const middle = (a + b) / 2, width = b - a - 0.195;
      batches.near(axis.point(middle, edge(middle)), 105, batch => {
        const p = (u, v) => axis.point(middle + u, edge(middle + u), v);
        const lunette = u => 0.223 + 0.66 * Math.sqrt(Math.max(0, 1 - (2 * u / width) ** 2));
        const arch = Array.from({ length: 15 }, (_, i) => {
          const u = Math.cos((1 - i / 14) * Math.PI) * width / 2;
          return [u, lunette(u)];
        });
        stroke(batch, p, arch, 0.061, C.iron);
        for (let i = -5; i <= 5; i++) {
          const u = i * width / 12.4;
          stroke(batch, p, [[u, 0.216], [u, lunette(u)]], 0.032, C.iron);
        }
        for (let i = -2; i <= 2; i++) {
          stroke(batch, p, scroll.map(([u, v]) => [i * width / 5 + u * width / 2.32, 1.099 + v]),
            0.034, C.iron);
        }
        for (const sign of [-1, 1]) {
          const corner = Array.from({ length: 11 }, (_, i) => {
            const angle = i * Math.PI / 5;
            return [sign * width * 0.376 + 0.042 * Math.cos(angle), frieze - 0.068 + 0.042 * Math.sin(angle)];
          });
          stroke(batch, p, corner, 0.025, C.iron);
        }
      });
    }
  }
}

function chusGuardrails(batches, axis, carriage, from, to) {
  const run = axis.sample(from, to);
  const fold = [[0, 0.43], [0.048, 0.48], [0.097, 0.53], [0.016, 0.609],
    [0.106, 0.69], [0.052, 0.745], [0, 0.793]];
  for (const sign of [-1, 1]) {
    const edge = s => sign * (carriage(s) + 0.039);
    for (const [i, [[q0, y0], [q1, y1]]] of segments(fold).entries()) {
      strip(batches.solid, axis.point, run, s => edge(s) + sign * q0, y0,
        s => edge(s) + sign * q1, y1, i % 3 === 1 ? C.shadeZinc : C.zinc);
    }
    for (let s = from + 0.6; s < to; s += 3.93) {
      const q = edge(s) + sign * 0.145;
      beam(batches.solid, axis.point(s, q, 0.12), axis.point(s, q, 0.75), 0.112, 0.122, C.shadeZinc);
    }
  }
}

function chusStreetFurniture(batches, axis, from, start, to, half, at, spec) {
  const west = s => half(s) - 1.27;
  for (let s = from + 7.2; s < to - 2; s += spec.lampStep) {
    ledLamp(batches.solid, axis, s, west(s), -1, C.lamp);
  }
  const [last, first] = spec.gasOnTurn.map(distance => start - distance);
  const pipeline = axis.sample(first, last, 3.5);
  const pipePoint = (s, q, h) => axis.point(s, half(s) + 0.35 + q, 1.28 + h);
  const pipeProfile = Array.from({ length: 8 }, (_, i) => {
    const angle = -i * Math.PI / 4;
    return [0.107 * Math.cos(angle), 0.107 * Math.sin(angle)];
  });
  sweep(batches.solid, pipePoint, pipeline, pipeProfile, [C.gas]);
  for (const [s, dir] of [[first, -1], [last, 1]]) {
    const elbow = pipePoint(s + dir * 0.72, 0.27, -0.93);
    const bottom = level(elbow, at(elbow[0], elbow[2]) - 0.15);
    pipe(batches.solid, [pipePoint(s, 0, 0), pipePoint(s + dir * 0.45, 0.13, -0.19), elbow, bottom],
      0.107, C.gas, 8, true);
  }
  for (let s = first + 2; s < last; s += 4.8) {
    beam(batches.solid, axis.point(s, half(s) - 0.23, 0.70), pipePoint(s, 0, -0.09),
      0.077, 0.087, C.iron);
  }
}

function ledLamp(batch, axis, s, q, side, finish) {
  const [x, y, z] = axis.point(s, q, 0.13), top = 9.55;
  shell(batch, x, z, y, y + top, 0.127, 0.067, finish, 8);
  beam(batch, [x, y + top, z], axis.point(s, q + 1.56 * side, 10.12), 0.09, 0.094, finish);
  beam(batch, axis.point(s, q + 1.49 * side, 10.11),
    axis.point(s, q + 2.13 * side, 10.15), 0.27, 0.10, C.zinc);
}

function chusRoad(batches, roads, overpasses, at, water, spec) {
  const main = overpasses.find(o => o.way === CHUS);
  const north = overpasses.find(o => o.way === spec.northWay);
  const south = overpasses.find(o => o.way === spec.southWay);
  if (!main || !north || !south) return;
  // 42760175 also has a transport profile. Its old ramp used to cover a
  // second, independent road, blocking the turn at Zaozyornaya. End this
  // mesh at the abutment. Yunosti continues it at the full deck width.
  const n = pairs(north.flat).reverse(), m = pairs(main.flat);
  const points = [...n.slice(0, -1), ...m];
  const heights = [...north.heights.slice(1).reverse(), ...main.heights];
  const from = n.length - 1, to = from + m.length - 1;
  // Keep bridgeDeck's +0.22 and the avenue lift +0.26 on the existing bridge.
  const northCorrection = at(...points[0]) - (heights[0] + 0.48);
  const easing = correction => 12 + 9 * Math.abs(correction);
  const height = s => {
    const i = Math.max(1, axis.knots.findIndex(k => k >= clamp(s, 0, axis.length)));
    const t = clamp((s - axis.knots[i - 1]) / (axis.knots[i] - axis.knots[i - 1]), 0, 1);
    const design = lerp(heights[i - 1], heights[i], t) + 0.48;
    // Join the approach to the new ground without following its cross-slope at the railway formation.
    const endN = northCorrection * smooth(1 - s / easing(northCorrection));
    return design + endN;
  };
  const axis = alignment(points, height), start = axis.knots[from], end = axis.knots[to];
  const viaduct = start - spec.northSpans.at(-1);
  const half = s => lerp(6.22, spec.width / 2, smooth(s / 28));
  const carriage = s => lerp(north.width / 2, spec.carriageway / 2, smooth(s / 28));
  const curbHeight = s => 0.14 * smooth(s / 12);
  const run = axis.sample(0, axis.length, 3);
  strip(batches.road, axis.point, run, s => -carriage(s), 0, carriage, 0, C.asphalt, true);
  roadPaint(batches.markings, axis, carriage, 0, axis.length);
  for (const sign of [-1, 1]) {
    strip(batches.solid, axis.point, run, s => sign * carriage(s), 0, s => sign * carriage(s), curbHeight, C.curb);
    strip(batches.road, axis.point, run, s => sign * carriage(s), curbHeight, s => sign * (carriage(s) + spec.sidewalk
      * smooth(s / 28)), curbHeight, C.sidewalk, true);
    strip(batches.solid, axis.point, run, s => sign * Math.min(half(s), carriage(s) + spec.sidewalk *
      smooth(s / 28)), curbHeight, s => sign * half(s), curbHeight, C.curb);
    strip(batches.solid, axis.point, axis.sample(viaduct, end), sign * (spec.width / 2), 0.14,
      sign * (spec.width / 2), -0.22, C.white);
    strip(batches.solid, axis.point, axis.sample(viaduct, end), sign * (spec.width / 2), -0.22,
      sign * (spec.width / 2 - 0.34), -0.60, C.concrete);
  }
  strip(batches.solid, axis.point, axis.sample(viaduct, end), spec.width / 2 - 0.34, -0.60,
    -spec.width / 2 + 0.34, -0.60, C.soffit);
  const zToStation = z => {
    const i = m.findIndex(([, mz]) => mz >= z);
    if (i <= 0) return i === 0 ? start : end;
    const t = (z - m[i - 1][1]) / (m[i][1] - m[i - 1][1]);
    return lerp(axis.knots[from + i - 1], axis.knots[from + i], t);
  };
  const archZ = [...spec.steel.spanStartsZ, spec.mainSpansZ.at(-4)];
  const arches = archZ.map(zToStation);
  chusArches(batches, axis, at, water, arches, new Set(spec.riverPiersZ.map(zToStation)), spec);
  const northFrames = [...spec.northSpans.slice(0, -1).reverse().map(s => start - s), start,
    ...spec.mainSpansZ.slice(1, 3).map(zToStation)];
  const southFrames = spec.mainSpansZ.slice(-3, -1).map(zToStation);
  const concreteSpans = [...segments([viaduct, ...northFrames, arches[0]]),
    ...segments([arches.at(-1), ...southFrames, end])];
  for (const [a, b] of concreteSpans) {
    const stations = axis.sample(a + 0.048, b - 0.048, 7.5);
    for (const q of [-5.95, -3.57, -1.19, 1.19, 3.57, 5.95]) {
      girder(batches.solid, axis, stations, q, -0.58, 1.08, 0.70, 0.31, C.concrete, C.soffit);
    }
  }
  for (const s of [...northFrames, ...southFrames]) {
    framePier(batches.solid, axis, s, at);
  }
  abutment(batches.solid, axis, viaduct, spec.width / 2, at, 1.8);
  abutment(batches.solid, axis, end + 0.7, spec.width / 2, at, 2);
  embankment(batches.solid, axis, 0, viaduct, half, at, 1.42);
  const blocks = [end + 0.61];
  castParapet(batches, axis, viaduct - 6, end + 1.4, half, spec.parapet, blocks);
  for (const sign of [-1, 1]) {
    const q = sign * (half(end) - 0.38);
    for (const [lo, hi, width, depth, color] of [[0.14, 1.26, 0.74, 1.54, C.white],
      [0.16, 0.33, 0.86, 1.7, C.curb], [1.21, 1.39, 0.87, 1.69, C.white]]) {
      beam(batches.solid, axis.point(blocks[0], q, lo), axis.point(blocks[0], q, hi), width, depth, color);
    }
  }
  chusGuardrails(batches, axis, carriage, 9, end);
  chusStreetFurniture(batches, axis, viaduct - 11, start, end - 1, half, at, spec);
  const duplicate = bridgeWay(roads, 'path', spec.duplicateWalkway.ends);
  const walking = axis.walking(half, (s, x, z, q) => height(s, x, z) + (q > carriage(s) ? curbHeight(s) : 0));
  // Gastello runs under the last spans. Let pedestrians stay on that level.
  walking.layered = true;
  walking.spans = segments(m).map(([a,b])=>[...a, height(start), ...b, height(end), spec.width]);
  return {
    walking,
    replaced: [main, north, south], roadPoints: duplicate ? [[duplicate.road, []]] : [],
  };
}

function rounded(halfLength, halfWidth) {
  return [-1, 1].flatMap(sign => Array.from({ length: 7 }, (_, i) => {
    const t = (6 - i) * Math.PI / 6;
    return [sign * halfLength * Math.cos(t), sign * (halfWidth - halfLength + halfLength * Math.sin(t))];
  }));
}

function usvaPier(batches, axis, s, at, depth) {
  const [x, y, z] = axis.point(s);
  const capTop = y - 0.45 - depth - 0.05, top = capTop - 0.91;
  const base = rounded(1.24, 4.92), shaft = rounded(0.99, 4.46);
  const floor = Math.min(at(x, z), ...base.map(([u, q]) => at(...plan(axis.point(s + u, q))))) - 0.48;
  const plinth = Math.min(top - 0.71, Math.max(at(x, z), floor + 0.84));
  pier(batches.solid, axis, s, [[floor, base], [plinth, base, C.wet], [plinth + 0.13, shaft], [top, shaft]],
    [C.concrete]);
  batches.near(axis.point(s), 230, batch => {
    const hem = rounded(1.009, 4.481);
    for (let y = plinth + 0.56; y < top - 0.10; y += 0.66) {
      pier(batch, axis, s, [[y, hem], [y + 0.036, hem]], [C.soffit]);
    }
    for (const q of [-5.45, -3.27, -1.09, 1.09, 3.27, 5.45]) {
      const foot = absolute => level(axis.point(s, q), absolute);
      beam(batch, foot(capTop - 0.08), foot(capTop + 0.12), 0.58, 0.68, C.shadeZinc);
    }
  });
  pier(batches.solid, axis, s, [[top - 0.10, rectangle(1.11, 4.51)],
    [capTop - 0.44, rectangle(1.43, 5.95)], [capTop - 0.32, rectangle(1.49, 6.01), C.soffit],
    [capTop, rectangle(1.49, 6.01)]],
  [C.concrete, C.curb, C.soffit]);
}

function usvaRailings(batches, axis, from, to, half, color) {
  const run = axis.sample(from, to, 5), intervals = Math.round((to - from) / 2.7);
  for (const sign of [-1, 1]) {
    const q = sign * (half - 0.19);
    for (const [y, scale] of [[0.305, 0.055], [0.615, 0.045], [1.09, 0.089]]) {
      sweep(batches.solid, axis.point, run,
        [[q - scale, y + 0.032], [q + scale, y + 0.032], [q + scale, y - 0.032], [q - scale, y - 0.032]],
        [color]);
    }
    for (let i = 0; i <= intervals; i++) {
      const s = lerp(from, to, i / intervals);
      beam(batches.solid, axis.point(s, q, 0.14), axis.point(s, q, 1.12), 0.104, 0.103, color);
      if (i === 0) continue;
      batches.near(axis.point(s, q), 165, batch => {
        for (let k = 1; k < 4; k++) {
          const u = s - (to - from) / intervals * k / 4;
          beam(batch, axis.point(u, q, 0.315), axis.point(u, q, 1.06), 0.039, 0.042, color);
        }
      });
    }
  }
}

function usvaRoad(batches, roads, at, water, spec) {
  const way = withApproaches(roads, 'avenue', spec);
  if (!way) return;
  const { span, a, b, points } = way;
  const from = a.reach, to = from + track(span.points, at).length;
  const weight = s => s < from ? smooth(s / from) : s > to ? smooth(1 - (s - to) / b.reach) : 1;
  const height = (s, x, z) => {
    const t = clamp((s - from) / (to - from), 0, 1);
    const deck = water + spec.aboveWater + 0.18 * 4 * t * (1 - t);
    return lerp(at(x, z) + 0.033, deck, weight(s));
  };
  const axis = alignment(points, height);
  const half = s => lerp(span.road[1] / 2 + 0.40, spec.width / 2, weight(s));
  const carriage = s => lerp(span.road[1] / 2, spec.carriageway / 2, weight(s));
  const h = s => 0.13 * weight(s), run = axis.sample(0, axis.length, 2.7), deck = axis.sample(from, to);
  strip(batches.road, axis.point, run, s => -carriage(s), 0, carriage, 0, C.asphalt, true);
  roadPaint(batches.markings, axis, carriage, 0, axis.length);
  for (const sign of [-1, 1]) {
    strip(batches.solid, axis.point, run, s => sign * carriage(s), 0, s => sign * carriage(s), h, C.curb);
    strip(batches.road, axis.point, run, s => sign * carriage(s), h, s => sign * half(s), h, C.sidewalk, true);
    strip(batches.solid, axis.point, deck, sign * half(from), 0.13, sign * half(from), -0.27, C.concrete);
    strip(batches.solid, axis.point, deck, sign * half(from), -0.27, sign * (half(from) - 0.34), -0.46, C.curb);
  }
  strip(batches.solid, axis.point, deck, half(from) - 0.34, -0.46, -(half(from) - 0.34), -0.46, C.soffit);
  const seats = Array.from({ length: spec.spanCount + 1 }, (_, i) => lerp(from, to, i / spec.spanCount));
  for (const s of seats.slice(1, -1)) usvaPier(batches, axis, s, at, spec.girderDepth);
  for (const end of [from, to]) abutment(batches.solid, axis, end, half(end), at, 2.1);
  for (const [a, b] of segments(seats)) {
    const ribs = axis.sample(a + 0.10, b - 0.10, 7.5);
    for (const q of [-5.45, -3.27, -1.09, 1.09, 3.27, 5.45]) {
      girder(batches.solid, axis, ribs, q, -0.445, spec.girderDepth, 0.71, 0.27, C.concrete, C.soffit);
    }
    for (const s of [a + 1.25, (a + b) / 2, b - 1.25]) {
      beam(batches.solid, axis.point(s, -5.47, -1.20), axis.point(s, 5.47, -1.20), 0.43, 0.96, C.soffit);
    }
    strip(batches.markings, axis.point, [a, a + 0.070], -carriage(a), 0.022, carriage(a), 0.022, C.joint);
  }
  usvaRailings(batches, axis, from + 0.27, to - 0.27, half(from), paint(spec.railing));
  for (let i = 0; i < spec.lamps; i++) {
    ledLamp(batches.solid, axis, lerp(from, to, (i + 0.5) / spec.lamps),
      half(from) - 0.68, -1, C.shadeZinc);
  }
  embankment(batches.solid, axis, 0, from, half, at, 1.58);
  embankment(batches.solid, axis, to, axis.length, half, at, 1.58);
  return { walking: axis.walking(half, (s, x, z, q) => height(s, x, z) + (q > carriage(s) ? h(s) : 0)),
    roadPoints: [[span.road, []]] };
}

function slagPier(batch, axis, s, at, water, girderBottom) {
  const [x, y, z] = axis.point(s);
  const floor = Math.min(at(x, z) - 0.46, water - 0.63);
  const body = rounded(0.96, 2.69);
  const footing = rounded(1.54, 4.36).map(([u, q]) => [u, q - 1.48]);
  const shaftBottom = water + 0.91, top = y + girderBottom - 0.35;
  pier(batch, axis, s, [[floor, footing], [shaftBottom - 0.23, footing, C.wet],
    [shaftBottom, body], [top, body]], [C.concrete]);
  pier(batch, axis, s, [[top - 0.02, rectangle(1.04, 2.55)], [top + 0.33, rectangle(1.21, 2.86)]],
    [C.concrete, C.curb, C.soffit]);
}

function slagRail(batches, roads, at, water, spec) {
  const way = withApproaches(roads, 'rail', spec);
  if (!way) return;
  const { span, a, b, points } = way;
  const from = a.reach, to = from + track(span.points, at).length;
  const weight = s => s < from ? smooth(s / from) : s > to ? smooth(1 - (s - to) / b.reach) : 1;
  const height = (s, x, z) => lerp(at(x, z) + 0.30, water + spec.railAboveWater, weight(s));
  const axis = alignment(points, height);
  const seats = spec.seats.map(p => axis.project(p).s);
  const start = seats[0], end = seats.at(-1), half = spec.width / 2;
  const beamTop = -0.38, beamBottom = beamTop - spec.girderDepth;
  for (const s of seats.slice(1, -1)) slagPier(batches.solid, axis, s, at, water, beamBottom);
  for (const s of [start, end]) abutment(batches.solid, axis, s, half + 0.85, at, -beamBottom);
  for (const [a, b] of segments(seats)) {
    for (const q of [-1.12, 1.12]) {
      girder(batches.solid, axis, [a + 0.095, b - 0.095], q, beamTop, spec.girderDepth, 0.48, 0.13, C.steel, C.web);
    }
    for (let s = a + 0.63; s < b - 0.3; s += 2.91) {
      batches.near(axis.point(s), 235, batch => {
        beam(batch, axis.point(s, -1.75, -0.31), axis.point(s, 1.75, -0.31), 0.25, 0.16, C.steel);
        for (const q of [-1.12, 1.12]) {
          const side = q + Math.sign(q) * 0.097;
          beam(batch, axis.point(s, side, beamTop - 0.14), axis.point(s, side, beamBottom + 0.15), 0.16, 0.102, C.steel);
          beam(batch, axis.point(s - 0.67, side, beamBottom + 0.31),
            axis.point(Math.min(s + 0.57, b - 0.12), side, beamBottom + 0.31), 0.071, 0.032, C.rust);
        }
      });
    }
  }
  const run = axis.sample(start, end, 5);
  sweep(batches.solid, axis.point, run, [[-half, -0.185], [half, -0.185], [half, -0.421], [-half, -0.421]],
    [C.planks, C.edgePlanks, C.steel, C.edgePlanks], true);
  for (const sign of [-1, 1]) {
    const q = sign * (half - 0.092);
    for (let k = 0; k < 3; k++) {
      const edge = sign * (1.22 + k * 0.20);
      strip(batches.solid, axis.point, run, edge, -0.168, edge + sign * 0.187, -0.168,
        k === 1 ? C.edgePlanks : C.planks.clone().lerp(C.edgePlanks, 0.45));
    }
    for (const [a, b] of segments(run)) beam(batches.solid, axis.point(a, q, 0.65), axis.point(b, q, 0.65), 0.057, 0.060, C.steel);
    for (let s = start + 0.32; s < end; s += 2.68) {
      beam(batches.solid, axis.point(s, q, -0.22), axis.point(s, q, 0.66), 0.061, 0.069, C.steel);
    }
  }
  const bed = s => lerp(span.road[1] / 2, half, weight(s));
  for (const [a, b] of [[0, start], [end, axis.length]]) {
    const stations = axis.sample(a, b, 2.7);
    strip(batches.solid, axis.point, stations, s => -bed(s), -0.075, bed, -0.075, C.ballast);
    embankment(batches.solid, axis, a, b, bed, at, 1.48);
  }
  drawSlagTrack(batches, axis, start, end);
  return { walking: axis.walking(bed, (s, x, z) => height(s, x, z) - lerp(0.30, 0.172, weight(s))),
    roadPoints: [[span.road, []], [a.road, a.remainder], [b.road, b.remainder]] };
}

export function rebuildBridges({ roads, overpasses, at, water, scene, Triangles, asphaltMaterial, material }) {
  const roadPoints = new Map(), replaced = new Set(), walkways = [], updates = [];
  const builders = [
    [CHUS, (batch, spec) => chusRoad(batch, roads, overpasses, at, water, spec)],
    [USVA, (batch, spec) => usvaRoad(batch, roads, at, water, spec)],
    [SLAG, (batch, spec) => slagRail(batch, roads, at, water, spec)],
    ['230729791', (batch, spec) => zakuryeBridge(batch, bridgeWay(roads, 'path', spec.ends, true), at, water, spec)],
  ];
  for (const [id, build] of builders) {
    const spec = layout[id];
    if (!spec) continue;
    const batch = addBatches(id, scene, Triangles, asphaltMaterial, material);
    const bridge = build(batch, spec);
    if (!bridge) continue;
    for (const [road, points] of bridge.roadPoints) roadPoints.set(road, points);
    for (const overpass of bridge.replaced ?? []) replaced.add(overpass);
    walkways.push({ ...bridge.walking, id });
    updates.push(batch.finish());
  }
  return { roadPoints, replaced, walkways, update(x, z, y) {
    for (const show of updates) show(x, z, y);
  } };
}
