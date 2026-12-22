import courts from './plant_courts.json';
import * as THREE from 'three';
import { drawVerge } from './plant_walkways.js';
import { surfaceBand, surfaceUV, crossingFinish, yardMaterial } from './plant_surfaces.js';
import { beam, disc, dome, pipe, railing, shell, truss, walkway } from './plant.js';
import { track, train, trainLength } from './plant_shops.js';
import { crossingRoadProfile, drawCrossingRoad } from './earthworks.js';
import shops from './plant_shops.json';
import layout from './plant_site.json';
import { drawVehicle } from './vehicles.js';
import blast from './plant_bf.json';

const CELL = 240;
const FAR_LIMIT = 400000;
const GROUND_LIMIT = 260000;                 // draped ground (surfaces, pads, roads, ballast) has its own budget
const DETAIL_LIMIT = 600000;
const NEAR = 400;
const { clamp, lerp } = THREE.MathUtils;
const palette = {
  ballast: '#9a8e7d', ties: '#766957', rail: '#a09f93', railWeb: '#514d48',
  brick: '#925b48', cream: '#ada48d', concrete: '#a6a294', roof: '#6e6c65', tar: '#514c43',
  steel: '#534e46', rust: '#775548', dark: '#3c3d37', zinc: '#b9bab3', glass: '#425050',
  asphalt: '#75756c', slabs: '#a19c88', grit: '#958570', path: '#a2937a',
  coal: '#4c4942', slag: '#766858', ore: '#866254', sand: '#a99a7b', oil: '#4e4a40', water: '#606d65',
};
const C = Object.fromEntries(Object.entries(palette).map(([k, color]) => [k, new THREE.Color(color)]));
const point = (a, y) => [a[0], y, a[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const shift = (a, b, d = 1) => [a[0] + b[0] * d, a[1] + b[1] * d];
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const length = v => Math.hypot(v[0], v[1]);
const dist = (a, b) => length(sub(a, b));
const unit = v => shift([0, 0], v, 1 / (length(v) || 1));
const normal = ([x, z]) => [-z, x];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const plan = p => [p[0], p[2]];
const lift = (p, y) => [p[0], p[1] + y, p[2]];
const centre = points => points.reduce((sum, p) => shift(sum, p, 1 / points.length), [0, 0]);
const edges = points => points.slice(1).map((p, i) => [points[i], p]);
const outline = points => edges([...points, points[0]]);
const clean = points => points.filter((p, i) => i === 0 || dist(p, points[i - 1]) > 0.001);
const flatPairs = flat => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);
const axis = angle => [Math.sin(angle * Math.PI / 180), -Math.cos(angle * Math.PI / 180)];
const PLANT_AXIS = axis(63);
const crossingScenes = new WeakMap();
const finishes = new Map(layout.paved.map(r => [r.id, r.surface]));
const slabGrey = new THREE.Color('#a49f92'), edgeGrey = new THREE.Color('#b5ad99');
const paintWhite = new THREE.Color('#d1cdc0'), oxide = new THREE.Color('#96382a');
const mineral = new THREE.Color('#867665'), worn = new THREE.Color('#827e73');

// City paving is a separate triangulated layer. Only the listed in-plant triangles are replaced.
export function plantPaving(tiles) {
  if (!tiles?.length || !layout.omitCityPaving) return tiles;
  return tiles.flatMap((tile, index) => {
    const omitted = layout.omitCityPaving[index];
    if (omitted === true) return [];
    if (!omitted?.length) return [tile];
    const bytes = atob(tile[2]), keep = new Set(omitted);
    const parts = [];
    for (let i = 0; i < bytes.length / 24; i++) {
      if (!keep.has(i)) parts.push(bytes.slice(i * 24, (i + 1) * 24));
    }
    return parts.length ? [[tile[0], tile[1], btoa(parts.join(''))]] : [];
  });
}

function random(key) {
  let state = 2166136261;
  for (const char of String(key)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function bounds(points, gap = 0) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of points) {
    x0 = Math.min(x0, x);
    z0 = Math.min(z0, z);
    x1 = Math.max(x1, x);
    z1 = Math.max(z1, z);
  }
  return [x0 - gap, z0 - gap, x1 + gap, z1 + gap];
}

function inside(p, border) {
  let hit = false;
  for (let i = 0, j = border.length - 1; i < border.length; j = i++) {
    const [ax, az] = border[i], [bx, bz] = border[j];
    if ((az > p[1]) !== (bz > p[1]) && p[0] < ax + (bx - ax) * (p[1] - az) / (bz - az)) hit = !hit;
  }
  return hit;
}

function intersection(a, b, c, d) {
  const ab = sub(b, a), cd = sub(d, c), ac = sub(c, a);
  const det = cross(ab, cd);
  if (Math.abs(det) < 1e-6) return null;
  const t = cross(ac, cd) / det, u = cross(ac, ab) / det;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null;
}

function projection(p, a, b) {
  const v = sub(b, a);
  return mix(a, b, clamp(dot(sub(p, a), v) / (dot(v, v) || 1), 0, 1));
}

const edgeGap = (p, a, b) => dist(p, projection(p, a, b));
const segmentGap = (a, b, c, d) => intersection(a, b, c, d) !== null ? 0
  : Math.min(edgeGap(a, c, d), edgeGap(b, c, d), edgeGap(c, a, b), edgeGap(d, a, b));

// Split exactly at the fence, including ways whose two vertices are outside.
export function splitPlantRails(points, polygon, keepInside = true) {
  if (!polygon?.length) return keepInside ? [] : [points];
  const [x0, z0, x1, z1] = bounds(polygon);
  const [px0, pz0, px1, pz1] = bounds(points);
  if (px1 < x0 || px0 > x1 || pz1 < z0 || pz0 > z1) return keepInside ? [] : [points];
  const fenceEdges = outline(polygon), pieces = [];
  let part = [];
  for (const [a, b] of edges(points)) {
    if (dist(a, b) < 0.001) continue;
    const cuts = [0, 1];
    for (const [c, d] of fenceEdges) {
      const t = intersection(a, b, c, d);
      if (t > 1e-7 && t < 1 - 1e-7) cuts.push(t);
    }
    cuts.sort((u, v) => u - v);
    for (const [lo, hi] of edges(cuts)) {
      if (hi - lo < 1e-7) continue;
      if (inside(mix(a, b, (lo + hi) / 2), polygon) === keepInside) {
        if (!part.length) {
          part = [mix(a, b, lo)];
          pieces.push(part);
        }
        part.push(mix(a, b, hi));
      } else part = [];
    }
  }
  return pieces;
}

class ExtentIndex {
  cells = new Map();

  *keys(box) {
    const [x0, z0, x1, z1] = box.map(value => Math.floor(value / 60));
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) yield `${x}:${z}`;
    }
  }

  add(item, box) {
    for (const key of this.keys(box)) {
      if (!this.cells.has(key)) this.cells.set(key, []);
      this.cells.get(key).push(item);
    }
  }

  near(points, gap = 0) {
    const found = new Set();
    for (const key of this.keys(bounds(points, gap))) {
      for (const item of this.cells.get(key) ?? []) found.add(item);
    }
    return found;
  }
}

function rectangle(p, dir, l, w) {
  const side = normal(dir);
  return [[-l, -w], [l, -w], [l, w], [-l, w]]
    .map(([s, q]) => shift(shift(p, dir, s / 2), side, q / 2));
}

function addFootprint(index, polygon) {
  if (polygon?.length >= 3) index.add({ polygon, edges: outline(polygon) }, bounds(polygon));
}

function overlaps(index, a, b = a, gap = 0) {
  for (const item of index.near([a, b], gap)) {
    if (inside(a, item.polygon) || inside(b, item.polygon)) return true;
    if (item.edges.some(([c, d]) => segmentGap(a, b, c, d) <= gap)) return true;
  }
  return false;
}

function addCorridor(index, points, width, kind, owner) {
  for (const [a, b] of edges(points)) index.add({ a, b, width, kind, owner }, bounds([a, b], width));
}

function nearCorridor(index, p, gap, kinds) {
  for (const { a, b, width, kind } of index.near([p], gap)) {
    if ((!kinds || kinds.includes(kind)) && edgeGap(p, a, b) < width + gap) return true;
  }
  return false;
}

function freeFootprint(polygon, fence, footprints, corridors, gap = 0.8) {
  if (!polygon.every(p => inside(p, fence))) return false;
  for (const [a, b] of outline(polygon)) {
    if (overlaps(footprints, a, b, gap)) return false;
    for (const item of corridors.near([a, b], gap)) {
      if (segmentGap(a, b, item.a, item.b) < item.width + gap) return false;
    }
  }
  for (const item of footprints.near(polygon)) if (inside(item.polygon[0], polygon)) return false;
  for (const item of corridors.near(polygon)) if (inside(item.a, polygon)) return false;
  return true;
}

function offsetPath(points, width) {
  return points.map((p, i) => {
    const before = i > 0 ? normal(unit(sub(p, points[i - 1]))) : null;
    const after = i < points.length - 1 ? normal(unit(sub(points[i + 1], p))) : null;
    const n = before && after ? unit(shift(before, after)) : before ?? after;
    return shift(p, n, width / Math.max(0.55, dot(n, before ?? after)));
  });
}

function densify(points, step) {
  const dense = [points[0]];
  for (const [a, b] of edges(points)) {
    const n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let i = 1; i <= n; i++) dense.push(mix(a, b, i / n));
  }
  return dense;
}

function meshes(Triangles, scene, material, at, nearDistance) {
  const groundMaterial = yardMaterial(material);
  const cells = new Map();
  let farCount = 0, groundCount = 0;
  const count = batch => batch.position.length / 9;
  function cell(p) {
    const x = Math.floor(p[0] / CELL), z = Math.floor(p[1] / CELL), key = `${x}:${z}`;
    if (!cells.has(key)) cells.set(key, { key, p: [(x + 0.5) * CELL, (z + 0.5) * CELL], jobs: [] });
    return cells.get(key);
  }
  function append(batch, build, remaining) {
    const before = count(batch);
    build(batch);
    const added = count(batch) - before;
    if (added <= remaining) return added;
    batch.position.length = batch.colors.length = before * 9;
    batch.uv.length = before * 6;
    return 0;
  }
  function attach(batch, kind, key) {
    const mesh = batch.mesh(kind === 'ground' ? groundMaterial : material);
    mesh.name = `plant-site/${kind}/${key}`;
    mesh.castShadow = kind === 'structure';
    scene.add(mesh);
    return mesh;
  }
  return {
    far(p, build, surface = false) {
      const section = cell(p), kind = surface ? 'ground' : 'structure';
      section[kind] ??= new Triangles();
      const added = append(section[kind], build, surface ? GROUND_LIMIT - groundCount : FAR_LIMIT - farCount);
      if (surface) groundCount += added;
      else farCount += added;
      return added > 0;
    },
    near(p, build) {
      cell(p).jobs.push(build);
    },
    finish() {
      for (const section of cells.values()) {
        for (const kind of ['ground', 'structure']) {
          if (section[kind]?.position.length) attach(section[kind], kind, section.key);
          delete section[kind];
        }
      }
      const detail = [...cells.values()].filter(section => section.jobs.length);
      return (x, z, y = at(x, z)) => {
        const candidates = [];
        for (const section of detail) {
          if (section.mesh) section.mesh.visible = false;
          const d = Math.hypot(x - section.p[0], z - section.p[1], y - at(...section.p));
          if (d <= nearDistance) candidates.push({ section, d });
        }
        candidates.sort((a, b) => a.d - b.d);
        let active = 0;
        for (const { section } of candidates) {
          if (!section.mesh) {
            const batch = new Triangles();
            for (const build of section.jobs) append(batch, build, DETAIL_LIMIT - count(batch));
            section.mesh = attach(batch, 'detail', section.key);
            section.triangles = count(batch);
            section.jobs.length = 0;
          }
          section.mesh.visible = active + section.triangles <= DETAIL_LIMIT;
          if (section.mesh.visible) active += section.triangles;
        }
      };
    },
  };
}

function railRoutes(site, roads, fence, at, railDeck) {
  const routes = [];
  const make = (id, points, ground, kind = 'track', spec = {}) => {
    const line = track(points, ground);
    if (line?.length > 0.5) routes.push({ id, line, points, ground, narrow: kind === 'narrow',
      ends: spec.ends, osm: spec.osm, deck: spec.deck, crossings: spec.crossings,
      outsidePlant: spec.outsidePlant, bank: spec.maxGrade ? at : null });
  };
  if (site.managedNetworks) {
    for (const spec of site.tracks ?? []) {
      const points = clean(spec.points), osm = roads[spec.osm];
      if (points.length < 2) continue;
      const base = spec.deck ? rampGround(points, at, spec.deck)
        : osm?.[3] && railDeck ? railDeck(flatPairs(osm[5]), osm[4])
          : spec.maxGrade ? gradedRailGround(points, at, spec.maxGrade) : at;
      make(spec.id, points, base, spec.kind, spec);
    }
    return routes;
  }
  for (const [i, [kind, , , bridge, suspension, flat]] of roads.entries()) {
    if (kind !== 'rail') continue;
    const points = clean(flatPairs(flat));
    const parts = splitPlantRails(points, fence);
    const ground = bridge && parts.length ? railDeck?.(points, suspension) ?? at : at;
    parts.forEach((part, j) => make(`osm-${i}-${j}`, part, ground));
  }
  for (const spec of site.tracks ?? []) {
    const points = clean(spec.points);
    if (points.length < 2) continue;
    const count = Math.max(1, Math.floor(spec.count ?? 1));
    for (let lane = 0; lane < count; lane++) {
      const offset = (lane - (count - 1) / 2) * (spec.spacing ?? 4.8);
      const shifted = offsetPath(points, offset);
      splitPlantRails(shifted, fence).forEach((part, j) => make(`${spec.id}-${lane}-${j}`, part, at, spec.kind));
    }
  }
  return routes;
}

export function preparePlantCrossings(scene, site, roads, fence, at, railDeck) {
  if (!site.managedNetworks || !fence?.length) return { roads: [], outside: [] };
  const tracks = railRoutes(site, roads, fence, at, railDeck);
  const rails = new Map(tracks.map(route => [route.id, route]));
  const streets = new Map((site.paved ?? []).filter(spec => spec.points?.length > 1).map(spec => [spec.id, {
    id: spec.id, points: clean(spec.id === 'south-loop' && dist(spec.points[0], [217.501, 346.647]) < 0.15
      ? [[216.363, 344.421], ...spec.points] : spec.points), width: spec.width ?? 5.7, lift: 0.135,
    band: spec.surface === 'flags' || spec.kind === 'slabs' ? surfaceBand.slabs
      : surfaceBand[spec.kind] ?? surfaceBand.asphalt,
    finish: crossingFinish,
    tint: spec.kind === 'road' ? C.asphalt : spec.kind === 'path'
      ? (spec.surface === 'flags' ? slabGrey : C.path) : spec.kind === 'dirt' ? mineral : null,
    kind: spec.kind === 'dirt' ? 'dirt' : spec.kind === 'path' ? 'path' : spec.kind === 'slabs' ? 'concrete' : 'asphalt',
    crossings: [],
  }]));
  const outside = new Map();
  const crossingAt = (route, p, key) => {
    const { line } = route, s = line.project(p).s;
    const a = line.point(Math.max(0, s - 1)), b = line.point(Math.min(line.length, s + 1));
    return { at: line.point(s), rail: unit(sub(plan(b), plan(a))), gauge: 0.76,
      alongGrade: (b[1] - a[1]) / Math.max(0.001, dist(plan(a), plan(b))), key, span: 9 };
  };
  for (const [index, declaration] of (site.roadCrossings ?? []).entries()) {
    const road = streets.get(declaration.road), rail = rails.get(declaration.rail);
    if (road && rail && !rail.deck && !rail.narrow) road.crossings.push(crossingAt(rail, declaration.at, `P${index}`));
  }
  for (const route of tracks) for (const declaration of route.crossings ?? []) {
    const row = roads[declaration.osmRoad];
    if (!row || row[3]) continue;
    if (!outside.has(declaration.osmRoad)) {
      const [kind, width, , , , flat] = row;
      outside.set(declaration.osmRoad, { id: declaration.osmRoad, points: clean(flatPairs(flat)), width,
        kind: kind === 'path' ? 'path' : 'dirt', lift: 0.05, crossings: [] });
    }
    outside.get(declaration.osmRoad).crossings.push(crossingAt(route, declaration.at, `X:${route.id}`));
  }
  const profiles = [...streets.values()].filter(road => road.crossings.length).map(road => crossingRoadProfile(road, at));
  const result = { tracks, roads: profiles, outside: [...outside.values()].map(road => crossingRoadProfile(road, at)) };
  crossingScenes.set(scene, result);
  return result;
}

export function gradedRailGround(points, at, maxGrade) {
  const axis = track(points, at), n = Math.ceil(axis.length / 3), step = axis.length / n;
  const heights = Array.from({ length: n + 1 }, (_, i) => at(...plan(axis.point(i * step))));
  for (let i = 1; i <= n; i++) heights[i] = Math.max(heights[i], heights[i - 1] - maxGrade * step);
  for (let i = n - 1; i >= 0; i--) heights[i] = Math.max(heights[i], heights[i + 1] - maxGrade * step);
  return (x, z) => {
    const s = axis.project([x, z]).s / step, i = Math.min(n - 1, Math.floor(s));
    return lerp(heights[i], heights[i + 1], s - i);
  };
}

function rampGround(points, at, deck) {
  const axis = track(points, at);
  const a = at(...points[0]) + deck[0], b = at(...points.at(-1)) + deck[1];
  return (x, z) => lerp(a, b, axis.project([x, z]).s / axis.length);
}

function strips(points, sections, at) {
  return sections.map(([q, y]) => offsetPath(points, q).map(p => point(p, at(...p) + y)));
}

function paintStrips(draw, points, sections, colors, at, finish) {
  const rows = strips(points, sections, at);
  let station = finish?.start ?? 0;
  for (let i = 1; i < points.length; i++) {
    const p = mix(points[i - 1], points[i], 0.5);
    const from = station;
    if (finish) station += dist(points[i-1], points[i]);
    const to = station;
    draw(p, batch => {
      for (let j = 1; j < rows.length; j++) {
        batch.quad(rows[j - 1][i - 1], rows[j][i - 1], rows[j][i], rows[j - 1][i], colors[j - 1],
          finish && surfaceUV(finish.band, finish.half, sections[j-1][0], sections[j][0], from, to));
      }
    });
  }
}

function drawRail({ far, near }, route) {
  const { points, line, narrow, ground } = route;
  const gauge = narrow ? 0.375 : 0.76, w = narrow ? 0.74 : 1.24;
  const road = densify(points, 5.2), draw = (p, draw) => far(p, draw, true);
  if (route.bank) {
    for (const side of [-1, 1]) {
      const shoulders = offsetPath(road, side * (w + 0.62)), toes = offsetPath(road, side * (w + 2.20));
      for (let i = 1; i < road.length; i++) {
        const edge = j => point(shoulders[j], ground(...shoulders[j]) + 0.085);
        const foot = j => point(toes[j], route.bank(...toes[j]) + 0.04);
        const rise = j => ground(...shoulders[j]) - route.bank(...shoulders[j]);
        if (Math.max(rise(i - 1), rise(i)) <= 0.07) continue;
        draw(mix(road[i - 1], road[i], 0.5), batch =>
          batch.quad(foot(i - 1), edge(i - 1), edge(i), foot(i), C.ballast.clone().multiplyScalar(0.69)));
      }
    }
  }
  paintStrips(draw, road, [[-w - 0.67, 0.07], [-w, 0.196], [w, 0.196], [w + 0.67, 0.07]],
    [C.ballast, C.ties, C.ballast], ground);
  for (const q of [-gauge, gauge]) {
    const left = [q - 0.047, 0.30], right = [q + 0.047, 0.30];
    paintStrips(draw, road, [left, right], [C.rail], ground);
    paintStrips(near, road, [[q - 0.065, 0.21], left], [C.railWeb], ground);
    paintStrips(near, road, [right, [q + 0.065, 0.21]], [C.railWeb], ground);
  }
  const ties = [C.tar, C.ties.clone().multiplyScalar(0.82), C.ballast.clone().multiplyScalar(0.76)];
  for (let s = 0.43, i = 0; s < line.length - 0.25; s += narrow ? 0.74 : 0.88, i++) {
    const a = line.point(s, -w + 0.05, -0.071), b = line.point(s, w - 0.05, -0.071);
    near(plan(line.point(s)), batch => beam(batch, a, b, 0.23, 0.105, ties[i % ties.length]));
  }
}

export function drawGradedRail(batch, points, terrain, maxGrade) {
  const ground = gradedRailGround(points, terrain, maxGrade);
  const draw = (_point, paint) => paint(batch);
  drawRail({ far:draw, near:draw }, { points, line:track(points, ground), ground, bank:terrain });
}

// The slag spur uses the same track gauge as the yard. Its running rails are
// continuous across the ballast, bridge timbers and both abutments.
export function drawSlagTrack({ solid, near }, axis, start, end) {
  const stations = [...axis.sample(0, start, 2.8), ...axis.sample(start, end, 5).slice(1),
    ...axis.sample(end, axis.length, 2.8).slice(1)];
  for (const q of [-0.76, 0.76]) {
    for (const [a, b] of edges(stations)) {
      const p = (s, w, h) => axis.point(s, q + w, h);
      solid.quad(p(a, -0.065, 0), p(a, 0.065, 0), p(b, 0.065, 0), p(b, -0.065, 0), C.rail);
      near(axis.point((a + b) / 2), 175, batch => {
        batch.quad(p(a, -0.035, -0.105), p(a, -0.049, 0), p(b, -0.049, 0), p(b, -0.035, -0.105), C.railWeb);
        batch.quad(p(a, 0.049, 0), p(a, 0.035, -0.105), p(b, 0.035, -0.105), p(b, 0.049, 0), C.railWeb);
      });
    }
  }
  const timber = [C.ties, C.tar, C.ties.clone().lerp(C.tar, 0.35)];
  for (let s = 0.36, i = 0; s < axis.length - 0.3; s += 0.72, i++) {
    near(axis.point(s), 165, batch => {
      const w = s > start && s < end ? 1.26 : 1.17;
      beam(batch, axis.point(s, -w, -0.135), axis.point(s, w, -0.135), 0.24, 0.093, timber[i % timber.length]);
    });
  }
  for (const [a, b] of edges(axis.sample(start - 1.8, end + 1.8, 4.6))) {
    near(axis.point((a + b) / 2), 155, batch => {
      for (const sign of [-1, 1]) {
        const guard = s => sign * 0.465 * THREE.MathUtils.smoothstep(Math.min(s - start, end - s) + 1.8, 0, 3.0);
        beam(batch, axis.point(a, guard(a), -0.061), axis.point(b, guard(b), -0.061), 0.066, 0.082, C.railWeb);
      }
    });
  }
}

function drawSwitches({ far, near }, routes, corridors) {
  const used = new Set();
  for (const branch of routes) {
    if (branch.line.length < 8) continue;
    for (const [side, [s, step]] of [[0, 1], [branch.line.length, -1]].entries()) {
      const declared = branch.ends?.[side];
      if (branch.ends && declared?.kind !== 'switch') continue;
      const end = plan(branch.line.point(s));
      const direction = unit(sub(plan(branch.line.point(s + step * 6)), end));
      for (const item of corridors.near([end], 2)) {
        const main = item.owner;
        if (!main || main === branch || branch.narrow !== main.narrow || edgeGap(end, item.a, item.b) > 1.25) continue;
        if (declared && main.id !== declared.target) continue;
        const { s: t, distance } = main.line.project(end);
        if (declared && (distance > 0.25 || Math.abs(main.line.point(t)[1] - branch.line.point(s)[1]) > 0.35)) continue;
        const mainDir = declared ? unit(sub(plan(main.line.point(t + 0.6)), plan(main.line.point(t - 0.6))))
          : unit(sub(item.b, item.a));
        if (Math.abs(dot(direction, mainDir)) < 0.80) continue;
        const scale = dot(direction, mainDir) > 0 ? 1 : -1;
        if (t + scale * 6 < 0 || t + scale * 6 > main.line.length) continue;
        const spread = sub(plan(branch.line.point(s + step * 6)), plan(main.line.point(t + scale * 6)));
        const q = dot(spread, normal(mainDir));
        if (Math.abs(q) < 0.45 || Math.abs(q) > 3.3) continue;
        const key = (declared ? [main.id, Math.round(t / 2)] : end.map(v => Math.round(v / 4))).join(':');
        if (used.has(key)) break;
        used.add(key);
        const gauge = branch.narrow ? 0.375 : 0.76;
        const a = main.line.point(t + scale * 0.3, Math.sign(q) * (gauge - 0.11), -0.007);
        const b = branch.line.point(s + step * 6, -Math.sign(q) * scale * gauge, -0.007);
        const c = main.line.point(t + scale * 5.7, Math.sign(q) * (gauge - 0.21), -0.015);
        far(end, batch => {
          beam(batch, a, b, 0.08, 0.07, C.rail);
          beam(batch, a, c, 0.07, 0.055, C.railWeb);
        }, true);
        near(end, batch => {
          const motor = main.line.point(t + scale * 2.1, -Math.sign(q) * 1.55, 0.01);
          beam(batch, lift(motor, -0.22), lift(motor, 0.15), 0.63, 0.42, C.dark);
        });
        break;
      }
    }
  }
}

export function drawRailBranches(mesh, routes, connections = []) {
  const corridors = new ExtentIndex();
  for (const route of [...routes, ...connections]) {
    addCorridor(corridors, route.points, route.narrow ? 1.42 : 1.92, 'rail', route);
  }
  for (const route of routes) drawRail(mesh, route);
  drawSwitches(mesh, routes, corridors);
}

export function railStop(batch, line, s, inward = -1) {
  const a = line.point(s, -0.9, 0.50), b = line.point(s, 0.9, 0.50);
  for (const q of [-0.72, 0.72]) {
    const foot = line.point(s, q, -0.23), knee = line.point(s, q, 0.48);
    beam(batch, foot, knee, 0.24, 0.26, C.steel);
    beam(batch, line.point(s + inward * 1.16, q, -0.22), knee, 0.19, 0.21, C.rust);
  }
  beam(batch, a, b, 0.25, 0.31, C.concrete);
  beam(batch, line.point(s, -0.42, 0.67), line.point(s, 0.42, 0.67), 0.26, 0.12, C.rust);
}

function drawRailTerminals({ far }, route) {
  for (const [i, end] of (route.ends ?? []).entries()) {
    if (!['buffer', 'loading', 'scale'].includes(end?.kind)) continue;
    const s = i ? route.line.length - 0.59 : 0.59;
    const p = plan(route.line.point(s));
    far(p, batch => railStop(batch, route.line, s, i ? -1 : 1));
  }
}

function drawRailRamp({ far }, route, at, corridors, footprints) {
  const { line, points, ground } = route;
  if (!route.deck) return;
  const dense = densify(points, 5);
  paintStrips((p, build) => far(p, build), dense, [[-1.95, -0.19], [1.95, -0.19]], [C.concrete], ground);
  for (let s = 5; s < line.length - 5; s += 9) {
    const p = plan(line.point(s)), g = at(...p), top = ground(...p);
    if (top - g < 0.35) continue;
    const blocked = nearCorridor(corridors, p, 1.1, ['road','footway'])
      || [...corridors.near([p], 2)].some(r => r.kind === 'rail' && r.owner !== route
        && edgeGap(p, r.a, r.b) < r.width + 1.1)
      || overlaps(footprints, p, p, 1.1);
    if (blocked) continue;
    far(p, batch => beam(batch, point(p, g - 0.15), point(p, top - 0.18), 1.5, 1.4, C.concrete));
  }
}

function occupiedPlant(plant, standingHalls) {
  const footprints = new ExtentIndex(), halls = [];
  for (const h of plant.halls ?? []) {
    if (![h.x, h.z, h.length, h.width].every(Number.isFinite)) continue;
    const p = [h.x, h.z], dir = axis(h.angle ?? 0), polygon = rectangle(p, dir, h.length, h.width);
    halls.push({ id: h.id, p, dir, polygon, length: h.length, width: h.width });
  }
  for (const h of standingHalls.values()) {
    const polygon = h.rings[0], dir = longAxis(polygon), side = normal(dir);
    const [s0, q0, s1, q1] = bounds(polygon.map(p => [dot(p, dir), dot(p, side)]));
    halls.push({ id: h.id, p: h.centre ?? centre(polygon), dir, polygon, length: s1 - s0, width: q1 - q0 });
  }
  for (const h of halls) addFootprint(footprints, h.polygon);
  for (const record of [...(plant.furnaces ?? []), ...(plant.stoves ?? []), ...(plant.dustCatchers ?? []),
    ...(plant.chimneys ?? []), ...(plant.tanks ?? []), ...(plant.towers ?? [])]) {
    const size = record.diameter ?? record.hearth ?? (record.radius ? record.radius * 2 : 6);
    addFootprint(footprints, rectangle([record.x, record.z], PLANT_AXIS, size + 2, size + 2));
  }
  for (const g of plant.gantries ?? []) {
    addFootprint(footprints, rectangle([g.x, g.z], axis(g.angle), g.length, g.span));
  }
  for (const gallery of plant.galleries ?? []) {
    const a = gallery.from.slice(0, 2), b = gallery.to.slice(0, 2);
    addFootprint(footprints, rectangle(mix(a, b, 0.5), unit(sub(b, a)), dist(a, b), gallery.width ?? 4));
  }
  return { footprints, halls };
}

function longAxis(polygon) {
  const [[a, b]] = outline(polygon).sort(([a, b], [c, d]) => dist(c, d) - dist(a, b));
  return unit(sub(b, a));
}

// A* runs only when the direct run and the two bends along the plant axes are blocked.
function findPath(start, end, clear, valid) {
  if (clear(start, end)) return [start, end];
  const p = shift(start, PLANT_AXIS, dot(sub(end, start), PLANT_AXIS));
  const q = shift(start, normal(PLANT_AXIS), dot(sub(end, start), normal(PLANT_AXIS)));
  for (const turn of [p, q]) if (valid(turn) && clear(start, turn) && clear(turn, end)) return [start, turn, end];

  const step = 11, grid = p => p.map(v => Math.round(v / step));
  const world = ([i, j]) => [i * step, j * step];
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  const seen = new Map(), queue = [];
  const visit = (ij, p, cost, from) => {
    const key = ij.join(':');
    if (cost >= (seen.get(key)?.cost ?? Infinity)) return;
    const node = { ij, p, cost, from, key, estimate: cost + dist(p, end) };
    seen.set(key, node);
    let i = queue.length;
    queue.push(node);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (queue[parent].estimate <= node.estimate) break;
      queue[i] = queue[parent];
      i = parent;
    }
    queue[i] = node;
  };
  const take = () => {
    const first = queue[0], last = queue.pop();
    if (queue.length) {
      let i = 0, child = 1;
      while (child < queue.length) {
        if (child + 1 < queue.length && queue[child + 1].estimate < queue[child].estimate) child++;
        if (queue[child].estimate >= last.estimate) break;
        queue[i] = queue[child];
        i = child;
        child = i * 2 + 1;
      }
      queue[i] = last;
    }
    return first;
  };

  const [ix, iz] = grid(start);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const ij = [ix + dx, iz + dz], p = world(ij);
      if (valid(p) && clear(start, p)) visit(ij, p, dist(start, p), null);
    }
  }
  while (queue.length) {
    const node = take();
    if (seen.get(node.key) !== node) continue;
    if (dist(node.p, end) < step * 3 && clear(node.p, end)) {
      const path = [end];
      for (let tail = node; tail; tail = tail.from) path.push(tail.p);
      path.push(start);
      path.reverse();
      const straight = [path[0]];
      for (let i = 0, j = path.length - 1; i < path.length - 1; j = path.length - 1) {
        while (j > i + 1 && !clear(path[i], path[j])) j--;
        straight.push(path[j]);
        i = j;
      }
      return clean(straight);
    }
    for (const dir of moves) {
      const next = shift(node.ij, dir), p = world(next), cost = node.cost + dist(node.p, p);
      if (cost < (seen.get(next.join(':'))?.cost ?? Infinity) && valid(p) && clear(node.p, p)) visit(next, p, cost, node);
    }
  }
  return null;
}

function hallPorts(hall, valid, preferred) {
  if (!hall) return [];
  const ports = [];
  for (const [a, b] of outline(hall.polygon)) {
    if (dist(a, b) < 5) continue;
    const wall = mix(a, b, 0.5), n = normal(unit(sub(b, a)));
    const outward = inside(shift(wall, n, 0.25), hall.polygon) ? -1 : 1;
    const p = shift(wall, n, outward * 4.8);
    if (valid(p)) ports.push({ p, wall });
  }
  return ports.sort((a, b) => dist(a.p, preferred) - dist(b.p, preferred));
}

function rackNetwork(plant, site, tracks, fence, footprints, corridors, halls) {
  if (site.managedNetworks) return site.racks ?? [];
  const racks = [], legacy = plant.racks ?? [], rackIndex = new ExtentIndex();
  for (const rack of legacy) addCorridor(rackIndex, rack.points, 2, 'rack', rack);
  const fenceEdges = outline(fence);
  const valid = p => inside(p, fence) && !overlaps(footprints, p, p, 2.65);
  const clear = (a, b) => inside(mix(a, b, 0.5), fence) && !overlaps(footprints, a, b, 2.65)
    && !fenceEdges.some(([c, d]) => intersection(a, b, c, d) !== null);
  const path = (a, b) => valid(a) && valid(b) ? findPath(a, b, clear, valid) : null;
  const add = (rack, points) => {
    if (points.length < 2) return;
    const result = { ...rack, points };
    racks.push(result);
    addCorridor(rackIndex, points, (rack.width ?? 3) * 0.5, 'rack', result);
  };
  function nearby(p, gap) {
    let best = null, distance = gap;
    for (const { a, b, owner } of rackIndex.near([p], gap)) {
      const target = projection(p, a, b), d = dist(target, p);
      if (d < distance && valid(target)) {
        distance = d;
        best = { p: target, height: owner.height };
      }
    }
    return best;
  }
  function splice(waypoints) {
    const points = [waypoints[0]];
    for (const [a, b] of edges(waypoints)) {
      const span = path(a, b);
      if (!span) return null;
      points.push(...span.slice(1));
    }
    return clean(points);
  }
  for (const record of site.racks ?? []) {
    const points = clean(record.points);
    if (points.length < 2) continue;
    // Leave good surveyed vertices alone. A blocked hand trace is routed around the footprint.
    const anchors = points.filter(valid);
    const routed = anchors.length >= 2 ? splice(anchors) : null;
    if (routed) add(record, routed);
  }

  const legacyEnd = id => {
    const rack = legacy.find(r => r.id === id);
    const p = rack && densify(rack.points, 7).reverse().find(valid);
    return p ? { p, height: rack.height } : null;
  };
  const hallAt = (p, min = 30) => halls.filter(h => h.length >= min)
    .sort((a, b) => dist(a.p, p) - dist(b.p, p))[0];
  const byId = id => halls.find(h => h.id === id);
  const terminal = (p, height) => ({ p, height });
  const duplex = byId('duplex_main'), rolling = hallAt([-132, 145], 72);
  const mainGas = plant.furnaces?.find(f => f.id === 'bf2') ?? plant.furnaces?.[0];
  const furnace = mainGas && (nearby(mainGas.downcomer?.slice(0, 2) ?? [mainGas.x, mainGas.z], 65)
    ?? terminal([mainGas.x + 17, mainGas.z + 17], 9));
  const f5 = byId('Z2-03') ?? hallAt([-85, -55]);
  const energy = byId('Z3-02') ?? hallAt([145, -360]);
  const oxygen = legacyEnd('ka5_oxygen_line');
  const west = nearby([-510, -188], 75), east = hallAt([173, -124], 40);
  const services = [
    { id: 'gas-energy', from: furnace, to: f5, height: 10, width: 4.6, pipes: 5 },
    { id: 'gas-rolling', from: west ?? furnace, to: rolling, height: 9.0, width: 4.4, pipes: 5 },
    { id: 'oxygen-duplex', from: oxygen, to: duplex, height: 7.5, width: 3.2, pipes: 3 },
    { id: 'steam', from: legacyEnd('bf_gas_main') ?? furnace, to: energy, height: 8.0, width: 3.8, pipes: 4 },
    { id: 'water', from: nearby([-144, -95], 95), to: east, height: 7.4, width: 3.6, pipes: 4,
      via: [[-37, -145], [50, -180], [113, -180], [179, -142]] },
    { id: 'gas-west', from: furnace, target: west, height: 9.2, width: 4.9, pipes: 6,
      via: [[-154, -206], [-219, -188], [-280, -163], [-390, -177]] },
  ];
  for (const { from, to, target, via = [], ...spec } of services) {
    if (!from) continue;
    const ports = target ? [target] : hallPorts(to, valid, from.p).slice(0, 4);
    for (const end of ports) {
      if (dist(from.p, end.p) < 8) continue;
      const points = splice([from.p, ...via.filter(valid), end.p]);
      if (!points) continue;
      add({ ...spec, sourceHeight: from.height, endHeight: end.height, wall: end.wall }, points);
      break;
    }
  }

  // Reconstruct continuous trunk sections on the free shoulder of the main railway approaches.
  const candidates = tracks.filter(r => !r.narrow && r.line.length >= 265)
    .sort((a, b) => b.line.length - a.line.length);
  let trunks = 0;
  for (const r of candidates) {
    if (trunks >= 8) break;
    const nodes = [];
    const usable = Math.min(r.line.length - 18, 660);
    const offset = r.line.length * 0.5 - usable * 0.5;
    for (const side of [1, -1]) {
      const way = [];
      for (let s = 4; s <= usable; s += Math.min(125, usable / 3)) {
        for (const q of [20, 29, 41, 56]) {
          const p = plan(r.line.point(s + offset, q * side));
          if (!valid(p) || nearCorridor(corridors, p, 3, ['rail']) || nearby(p, 21)) continue;
          way.push(p);
          break;
        }
      }
      if (way.length > nodes.length) nodes.splice(0, nodes.length, ...way);
    }
    if (nodes.length < 3) continue;
    const first = nearby(nodes[0], 100), last = nearby(nodes.at(-1), 90);
    const head = first && dist(first.p, nodes[0]) > 12 ? [first.p] : [];
    const tail = last && dist(last.p, nodes.at(-1)) > 12 ? [last.p] : [];
    const points = splice([...head, ...nodes, ...tail]);
    if (!points) continue;
    // The rolling shops' loading apron continues past the north ends of the T16 sheds.
    const apron = [47, 127], shoulder = [52, 103];
    for (const [i, [a, b]] of edges(points).entries()) {
      const foot = projection(apron, a, b);
      if (dist(apron, foot) < 6 && Math.min(dist(foot, a), dist(foot, b)) > 19
        && valid(shoulder) && clear(a, shoulder) && clear(shoulder, b)) {
        points.splice(i + 1, 0, shoulder);
        break;
      }
    }
    const spec = { id: `main-${r.id}`, height: 6.8 + trunks % 3 * 0.7, width: 3.6, pipes: 4,
      sourceHeight: head.length ? first.height : null, endHeight: tail.length ? last.height : null };
    add(spec, points);
    trunks++;
  }

  // An industrial yard has many short takeoffs, even on present-day standing shop footprints.
  const served = [];
  for (const h of halls.filter(h => h.length > 46).sort((a, b) => b.length - a.length)) {
    if (served.some(p => dist(p, h.p) < 53)) continue;
    const source = nearby(h.p, 140);
    if (!source) continue;
    for (const port of hallPorts(h, valid, source.p).slice(0, 3)) {
      if (dist(port.p, source.p) < 8 || dist(port.p, source.p) > 107) continue;
      const points = path(source.p, port.p);
      if (!points || edges(points).reduce((l, [a, b]) => l + dist(a, b), 0) > 1.6 * dist(source.p, port.p) + 12) continue;
      add({ id: `drop-${h.id}`, height: 6.1, width: 2.4, pipes: 2, sourceHeight: source.height, wall: port.wall }, points);
      served.push(h.p);
      break;
    }
  }
  return racks;
}

// Crossed plates keep slender angle braces visible from both sides at distance.
function brace(batch, a, b, width, color) {
  const [dx, dy, dz] = b.map((v, i) => v - a[i]);
  const u = new THREE.Vector3(dx, dy, dz).normalize();
  const side = new THREE.Vector3(dz, 0, -dx);
  if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
  side.normalize();
  const up = new THREE.Vector3().crossVectors(u, side);
  for (const direction of [side, up]) {
    const offset = direction.multiplyScalar(width / 2).toArray();
    const corner = (p, sign) => p.map((v, i) => v + sign * offset[i]);
    batch.quad(corner(a, -1), corner(a, 1), corner(b, 1), corner(b, -1), color);
  }
}

function lattice(batch, p, y, h, base, top, bays, color, chord = 0.15) {
  const rim = (t, i) => {
    const width = lerp(base, top, t) / 2;
    const [x, z] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4];
    return [p[0] + x * width, y + h * t, p[1] + z * width];
  };
  for (let i = 0; i < 4; i++) beam(batch, rim(0, i), rim(1, i), chord, chord, color);
  for (let j = 0; j < bays; j++) {
    for (let i = 0; i < 4; i++) {
      const lo = j / bays, hi = (j + 1) / bays;
      brace(batch, rim(lo, i), rim(lo, i + 1), chord * 0.66, color);
      brace(batch, rim(lo, i + (j % 2)), rim(hi, i + 1 - (j % 2)), chord * 0.72, color);
    }
  }
}

function anchorLeg(batch, p, dir, ground, y, color) {
  const Q = (t, side) => point(shift(p, dir, side * lerp(0.54, 0.31, t)), lerp(ground, y, t));
  for (const side of [-1, 1]) beam(batch, Q(0, side), Q(1, side), 0.14, 0.14, color);
  for (let i = 0; i < 3; i++) {
    const a = i / 3, b = (i + 1) / 3, side = i % 2 ? 1 : -1;
    brace(batch, Q(a, -1), Q(a, 1), 0.105, color);
    brace(batch, Q(a, side), Q(b, -side), 0.112, color);
  }
}

function crossingTruss(batch, a, b, width, color) {
  const span = dist(plan(a), plan(b)), bays = Math.max(1, Math.round(span / 4.8));
  const side = normal(unit(sub(plan(b), plan(a))));
  const at = (t, q, dy) => point(shift(mix(plan(a), plan(b), t), side, q * width / 2), lerp(a[1], b[1], t) + dy);
  for (const q of [-1, 1]) {
    for (const h of [-0.40, 0.23]) beam(batch, at(0, q, h), at(1, q, h), 0.14, 0.16, color);
    for (let i = 0; i < bays; i++) {
      const [lo, hi] = i % 2 ? [i + 1, i] : [i, i + 1];
      brace(batch, at(lo / bays, q, -0.40), at(hi / bays, q, 0.23), 0.115, color);
      brace(batch, at(i / bays, q, -0.40), at(i / bays, q, 0.23), 0.105, color);
    }
  }
}

function crossings(points, corridors) {
  const intervals = [];
  let station = 0;
  for (const [a, b] of edges(points)) {
    const len = dist(a, b), dir = unit(sub(b, a));
    for (const c of corridors.near([a, b], 3)) {
      if (!['rail', 'road'].includes(c.kind)) continue;
      const sin = Math.abs(cross(dir, unit(sub(c.b, c.a))));
      const t = intersection(a, b, c.a, c.b);
      if (sin < 0.30 || t === null) continue;
      const s = station + t * len, w = Math.min(18, (c.width + 1.8) / sin);
      intervals.push([s - w, s + w]);
    }
    station += len;
  }
  const merged = [];
  for (const [a, b] of intervals.sort((left, right) => left[0] - right[0])) {
    const last = merged.at(-1);
    if (last && a < last[1] + 5) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  return merged;
}

// Portal bents where a narrow T support would be in the middle of a road
// or a track. The stored dimensions are station and transverse offsets (m).
function pipePortal({far, near}, rack, at, route, rail, direction, station, offsets) {
  const p=plan(route.point(station)), n=normal(direction(station));
  const Y=at(...p)+rail(station), Q=(q,h)=>point(shift(p,n,q),Y+h);
  const left=Math.min(-rack.width*.58,...offsets)-.32, right=Math.max(rack.width*.58,...offsets)+.32;
  const depth=clamp((right-left)*.079,.48,1.05);
  const steel=C.steel, dark=C.tar;
  far(p,batch=>{
    // The two flange plates carry the stringers, including at offset road portals.
    beam(batch,Q(-rack.width*.51,-.13),Q(rack.width*.51,-.13),.39,.26,steel);
    beam(batch,Q(left,-.28),Q(right,-.28),.50,.13,steel);
    beam(batch,Q(left,-depth-.22),Q(right,-depth-.22),.43,.095,steel);
    if (right-left>6) {
      const count=Math.ceil((right-left)/1.42);
      for(let i=0;i<count;i++) {
        const a=lerp(left,right,i/count), b=lerp(left,right,(i+1)/count);
        const h=i%2?-.28:-depth-.22;
        beam(batch,Q(a,h),Q(b,-depth-.5-h),.1,.1,C.rust);
      }
    } else beam(batch,Q(left,-.22-depth*.5),Q(right,-.22-depth*.5),.17,depth,steel);
    for(const q of offsets) {
      const x=shift(p,n,q), y0=at(...x)-.1, frame=offsets.length===2;
      const F=h=>point(x,y0+h);
      beam(batch,F(0),F(.65),1.02,1.02,C.concrete);
      beam(batch,F(.65),F(1.86),.68,.68,paintWhite);
      if (rack.id === 'air-casting') {
        // Lattice stanchions in the two views of the foundry end.
        const head=Y-y0-.30, step=(head-1.75)/7;
        const peg=(side,h)=>point(shift(x,n,side*.335),y0+h);
        for(const side of [-1,1])beam(batch,peg(side,1.7),peg(side,head),.14,.17,paintWhite);
        for(let i=0;i<7;i++){
          const side=i%2===0?1:-1;
          beam(batch,peg(side,1.75+step*i),peg(-side,1.75+step*(i+1)),.09,.11,steel);
        }
      } else beam(batch,F(1.84),Q(q,-.27),.64,.64,C.concrete);
      beam(batch,Q(q,-depth-.39),Q(q,-depth-.23),.85,.85,dark);
      for(const side of [-1,1]) {
        const reach=side<0?q-left:right-q;
        if(reach<1.02)continue;
        const q1=q+side*Math.min(frame?1.65:2.2,reach-.14);
        beam(batch,Q(q,-depth-1.87),Q(q1,-depth-.24),.21,.23,steel);
      }
    }
  });
  near(p,batch=>{
    for(const q of offsets) {
      for(const d of [-.26,.26])beam(batch,Q(q+d,-depth-.25),Q(q+d,-.22),.54,.055,C.rust);
    }
  });
}

// Side platforms sit on the actual bents. Each staircase has an opening
// between the two upper rails, a bottom landing and handrails on both strings.
function rackAccess({far,near},rack,at,sample,route,[s0,s1,side,up]) {
  const w=rack.width/2, center=side*(w+.88), length=s1-s0;
  const s=up>0?s0:s1, t=up>0?s1:s0;
  const p=plan(route.point(s)), v=unit(sub(plan(route.point(t)),p)), n=normal(v);
  const run=rack.height*.83;
  const A=sample(s,center,.18), B=sample(t,center,.18), base=shift(plan(A),v,-run);
  const top=A[1], floor=at(...base)+.18, rise=top-floor, steps=Math.ceil(rise/.205);
  const P=(l,q,h)=>point(shift(shift(base,v,l),n,q),floor+h);
  const S=(u,q,h)=>P(run*u,q,rise*u+h);
  const W=(u,q,h)=>point(shift(mix(plan(A),plan(B),u),n,q),lerp(A[1],B[1],u)+h);
  const paint=C.rust, rail=new THREE.Color('#bc8950'), dark=C.steel;
  far(p,batch=>{
    beam(batch,W(0,0,-.12),W(1,0,-.12),1.18,.21,dark);
    for(const a of [s,t]) {
      beam(batch,sample(a,side*(w-.32),-.15),sample(a,side*(w+1.54),-.15),.21,.28,paint);
      beam(batch,sample(a,side*(w-.30),-1.7),sample(a,side*(w+1.34),-.21),.12,.14,paint);
      beam(batch,sample(a,side*(w-.30),-1.7),sample(a,side*(w-.30),-.15),.13,.14,paint);
    }
    beam(batch,P(-1.17,0,-.24),P(.17,0,-.24),1.47,.48,C.concrete);
    for(const q of [-.52,.52]){
      beam(batch,S(0,q,-.08),S(1,q,-.08),.10,.23,paint);
      beam(batch,S(0,q,1.03),S(1,q,1.03),.052,.056,rail);
      beam(batch,W(0,q,1.03),W(1,q,1.03),.052,.056,rail);
      for(let i=0;i<5;i++)beam(batch,S(i/5,q,-.08),S(i/5,q,1.03),.061,.061,paint);
      const m=Math.ceil(length/2.3);
      for(let i=0;i<=m;i++)beam(batch,W(i/m,q,-.08),W(i/m,q,1.03),.062,.062,paint);
    }
    beam(batch,W(1,-.52,1.03),W(1,.52,1.03),.055,.055,rail);
    beam(batch,S(0,0,-.105),S(1,0,-.105),.98,.035,dark);
  });
  near(p,batch=>{
    for (let i=1;i<=steps;i++) {
      const a=(i-1)/steps,b=i/steps, y=rise*b;
      beam(batch,P(run*a-.035,0,y-.034),P(run*b,0,y-.034),.97,.068,dark);
      if (i%5===1 || i===steps)beam(batch,P(run*a-.036,-.48,y),P(run*a-.036,.48,y),.045,.025,rail);
    }
    for(const q of [-.52,.52]){
      beam(batch,S(0,q,.54),S(1,q,.54),.04,.04,paint);
      beam(batch,W(0,q,.54),W(1,q,.54),.04,.04,paint);
      beam(batch,W(0,q,.08),W(1,q,.08),.04,.16,paint);
    }
    beam(batch,W(1,-.52,.54),W(1,.52,.54),.04,.04,paint);
  });
}


// Weathered cladding and short identifying bands at take-offs and wall sleeves.
const serviceFinish = Object.fromEntries(Object.entries({
  heat: ['#b6afa1','#963c2f'], return: ['#9c9b91','#385d74'],
  steam: ['#cdcac0','#b0513b'], condensate: ['#8e7c69','#3f6958'],
  fuel: ['#66564b','#282b29'], trace: ['#ae9f8c','#a14837'],
  process: ['#928d81','#65605a'], aux: ['#817469','#5c554c'],
  air: ['#87969b','#416997'], water: ['#74847e','#357358'], warm: ['#907360','#698446']
}).map(([service, colors]) => [service, colors.map(c=>new THREE.Color(c))]));

function drawRack({ far, near }, rack, at, corridors, footprints, junctions) {
  const { points, height = 7.8, width = 3.5 } = rack, route = track(points, at);
  const pipes = rack.diameters?.length ?? clamp(Math.round(rack.pipes ?? 4), 2, 6);
  const seed = random(rack.id), color = seed() > 0.53 ? C.steel : C.rust;
  const concreteColor = C.concrete.clone().multiplyScalar(0.73);
  const bridge = crossings(points, corridors), rise = Math.max(0, 7.85 - height);
  const bend = [0], frames = [];
  for (const [a, b] of edges(points)) {
    const from = bend.at(-1), len = dist(a, b), bays = Math.max(1, Math.round(len / (8 + seed() * 3)));
    for (let i = 1; i < bays; i++) frames.push(from + len * i / bays);
    bend.push(from + len);
  }
  const arch = s => rack.fixedSupports ? 0 : bridge.reduce((h, [a, b]) => Math.max(h, rise * clamp(1 - Math.max(a - s, s - b, 0) / 5, 0, 1)), 0);
  const rail = s => {
    const start = (rack.ends?.[0]?.height ?? rack.sourceHeight ?? height) - height;
    const end = (rack.ends?.[1]?.height ?? rack.endHeight ?? height) - height;
    const reach = Math.min(14, route.length / 2);
    if (rack.levels) {
      for (const [[a,y],[b,z]] of edges(rack.levels)) {
        if (s >= a && s <= b) return lerp(y,z,(s-a)/(b-a));
      }
    }
    return height + arch(s) + start * clamp(1 - s / reach, 0, 1) + end * clamp(1 - (route.length - s) / reach, 0, 1);
  };
  const sample = (s, q = 0, h = 0) => route.point(s, q, rail(s) + h - 0.3);
  const direction = s => unit(sub(plan(route.point(Math.min(route.length, s + 0.7))), plan(route.point(Math.max(0, s - 0.7)))));
  const anchors = [...bend];
  for (let s = 57 + seed() * 15; s < route.length - 7; s += 66) anchors.push(s);
  const ramp = bridge.flatMap(([a, b]) => [a - 5, a, b, b + 5]).filter(s => s > 0 && s < route.length);
  // Stop a sloping terminal at its nominal height. Keep even short wall take-offs seated.
  const reach = Math.min(14, route.length / 2);
  const steps = rack.fixedSupports
    ? [...rack.portals.map(([s])=>s), ...(rack.levels ?? []).map(([s])=>s)]
    : [...frames, ...ramp, ...anchors];
  const stations = [...new Set([...bend, ...steps, reach, route.length - reach])]
    .sort((a, b) => a - b).filter((s,i,all) => !i || s-all[i-1] > .001);
  const clearFoot = p => !nearCorridor(corridors, p, .91, ['rail', 'road', 'footway', 'footing'])
    && !overlaps(footprints, p, p, .64);
  const bearings = [0];
  let lastSupport = -Infinity;
  for (const s of rack.fixedSupports ? [] : stations) {
    const anchor = anchors.includes(s), inCrossing = bridge.some(([a, b]) => s > a + 0.4 && s < b - 0.4);
    if (inCrossing || s - lastSupport < (anchor ? 3.9 : 6.4) || rail(s)<2.6
        || (rack.ends && (s < 1.6 || s > route.length-1.6))) continue;
    const p = plan(route.point(s)), tangent = direction(s), dir = normal(tangent), y = at(...p) + rail(s) - 0.19;
    let portal = anchor || seed() > 0.44;
    const pair = [-width * .49, width * .49].map(q => shift(p, dir, q));
    const canPair = pair.every(clearFoot) && (!anchor || pair.every(q => [-.56,.56].every(d => clearFoot(shift(q,tangent,d)))));
    if (portal && !canPair) portal = false;
    if (!portal && (!clearFoot(p) || (anchor && ![-.56,.56].every(d => clearFoot(shift(p,tangent,d)))))) {
      if (!canPair) continue;
      portal = true;
    }
    const feet = portal ? pair : [p];
    for (const foot of feet) addCorridor(corridors, [foot,shift(foot,tangent,.01)], .47, 'footing');
    bearings.push(s);
    lastSupport = s;
    far(p, batch => {
      const b = shift(p, dir, -width * 0.58), c = shift(p, dir, width * 0.58);
      beam(batch, point(b, y + 0.03), point(c, y + 0.03), 0.40, 0.39, color);
      if (pipes >= 5) beam(batch, point(b, y - 0.97), point(c, y - 0.97), 0.24, 0.27, color);
      for (const foot of feet) {
        const ground = at(...foot) - 0.12, concrete = !anchor && seed() > 0.60;
        if (anchor) anchorLeg(batch, foot, tangent, ground, y, color);
        else beam(batch, point(foot, ground), point(foot, y), concrete ? 0.55 : 0.31, concrete ? 0.53 : 0.31,
          concrete ? concreteColor : color);
        // Whitewashed column bases on the works drives follow the actual piers.
        const white = nearCorridor(corridors, foot, 8, ['road','footway']);
        beam(batch, point(foot, ground), point(foot, ground + .61), anchor ? 1.31 : .87,
          anchor ? 1.31 : .82, white ? paintWhite : C.concrete);
        if (white && !anchor) beam(batch,point(foot,ground+.58),point(foot,ground+1.65),
          concrete ? .58 : .34,concrete ? .56 : .34,paintWhite);
      }
    });
    near(p, batch=>{
      for (const f of feet) {
        const g=at(...f);
        if(!anchor) {
          beam(batch,point(f,g+.46),point(f,g+.56),.7,.7,C.tar);
          for (const q of [-1,1]) for(const j of [-1,1]) {
            const b=shift(shift(f,dir,.31*q),tangent,.31*j);
            beam(batch,point(b,g+.5),point(b,g+.64),.061,.061,C.steel);
          }
        }
        const top=point(f,y);
        beam(batch,lift(top,-.52),lift(top,-.42),.65,.65,C.steel);
      }
      if (portal) {
        // Cross ties seen on the tall concrete supports of the works.
        for (const level of [2.65,4.95]) {
          const low=Math.max(...feet.map(f=>at(...f)))+level;
          if (low>y-1.18 || !clearFoot(p)) continue;
          beam(batch,point(feet[0],low),point(feet[1],low),.20,.29,color);
        }
      }
    });
    if (portal) near(p, batch => {
      for (const foot of feet) {
        const top = shift(foot, unit(sub(p, foot)), 0.87);
        beam(batch, point(foot, y - 1.3), point(top, y), 0.14, 0.14, color);
      }
    });
  }

  // Span between the bearings that actually exist. A road, track or footpath can
  // displace both bents from the theoretical limits of the bridge.
  for (const [s,legs] of rack.portals ?? []) {
    pipePortal({far,near},rack,at,route,rail,direction,s,legs);
    bearings.push(s);
  }
  for (const deck of rack.decks ?? []) rackAccess({far,near},rack,at,sample,route,deck);
  bearings.push(route.length);
  bearings.sort((a,b)=>a-b);
  for (const [left, right] of edges(bearings)) {
    const spine = rack.width >= 2.05 && right-left > 5 && rail(left)>5.4 && rail(right)>5.4;
    const long = right-left > 13 || bridge.some(([a,b]) => a<right && b>left);
    const stops = [left,...stations.filter(s=>s>left+.02 && s<right-.02),right];
    for (const [a,b] of edges(stops)) {
      if (b-a < .02) continue;
      const p=sample(a,0,-.36), q=sample(b,0,-.36);
      if (spine && b-a>.45) near(plan(p), batch=>{
        const q0=-width*.38;
        for (const d of [-.105,.105])
          beam(batch,sample(a,q0+d,-.94),sample(b,q0+d,-.94),.097,.087,C.tar);
        const count=Math.ceil((b-a)/3.5);
        for(let k=0;k<count;k++){
          const s=a+(b-a)*k/count;
          beam(batch,sample(s,q0,-.12),sample(s,q0,-1.03),.062,.065,C.steel);
          beam(batch,sample(s,q0-.22,-1.025),sample(s,q0+.22,-1.025),.067,.076,C.steel);
        }
      });
      far(plan(p),batch=>{
        if (long || spine) crossingTruss(batch,p,q,width*.86,color);
        else for (const side of [-1,1]) beam(batch,sample(a,side*width*.43,-.16),
          sample(b,side*width*.43,-.16),.16,.24,color);
        if (bend.includes(a) || ((long || spine) && b-a>5)) {
          beam(batch,sample(a,-width*.52,-.08),sample(a,width*.52,-.08),.23,.19,color);
        }
      });
    }
  }
  const sizes = rack.diameters ?? [1.60, 0.82, 0.62, 0.45, 0.34, 0.24].slice(0, pipes);
  const gap = 0.16;
  const rawWidth = sizes.reduce((sum, d) => sum + d, 0);
  const dia = sizes.map(d => Math.max(0.20, d * Math.min(1, (width - gap * (pipes - 1)) / rawWidth)));
  const insulated = C.zinc.clone().multiplyScalar(0.67);
  const lead = /water|steam|oxygen/.test(rack.id) || seed() > 0.68 ? insulated : C.rust;
  const metal = rack.services ? rack.services.map(id => serviceFinish[id][0]) : [lead, C.zinc.clone().multiplyScalar(0.83), C.steel, insulated, C.rust, C.zinc];
  let lateral = -(dia.reduce((sum, d) => sum + d + gap, -gap)) / 2;
  for (const [i, d] of dia.entries()) {
    const q = lateral + d / 2, r = d / 2, lowerTier = pipes >= 5 && i >= pipes - 2;
    const h = r + (lowerTier ? -1.02 : 0.18) + (i === 0 && pipes > 3 ? 0.34 : 0);
    lateral += d + gap;
    const loops = [...(rack.expansion ?? [])];
    if (i < 2 && (!rack.ends || ['T06-p8','T05-p1','T16-p6','T15-p2'].includes(rack.id))) {
      for (let s = 46 + i * 11; s < route.length - 12; s += 103) {
        if (bend.some(b => Math.abs(b - s) < 12) || bridge.some(([a, b]) => s + 12 >= a && s - 7 <= b)) continue;
        loops.push(s);
      }
    }
    const samples = [...new Set([...stations, ...loops.flatMap(s => [s, s + 1.8, s + 5.5, s + 7.3])])].sort((a, b) => a - b);
    const centerline = samples.map(s => plan(route.point(s))), parallel = offsetPath(centerline, q);
    const conduit = samples.map((s, k) => {
      const p = parallel[k], extra = loops.reduce((v, t) =>
        Math.max(v, clamp(Math.min(s - t, t + 7.3 - s) / 1.8, 0, 1) * (1.7 + d * 0.58)), 0);
      return point(p, at(...centerline[k]) + rail(s) + h + extra);
    });
    // Leave room for the actual tee or pair of raised take-offs. The support
    // beam still continues to the centre of the parent trestle.
    for (const [side,end] of (rack.ends ?? []).entries()) {
      if (!end?.trim) continue;
      const j=side ? conduit.length-1 : 0, p=conduit[j], q=conduit[j+(side?-1:1)];
      const t=Math.min(.82,end.trim/dist(plan(p),plan(q)));
      conduit[j]=p.map((v,k)=>lerp(v,q[k],t));
    }
    // A common ring at each station closes the outside of a bend and keeps
    // the pipes parallel through offsets and changes of gradient.
    const n = d > .55 ? 10 : 7;
    const rim = conduit.map((p,k)=>{
      const next = centerline[Math.min(k+1,centerline.length-1)];
      const prev = centerline[Math.max(k-1,0)];
      const incoming = unit(sub(centerline[k],prev)), outgoing = unit(sub(next,centerline[k]));
      const u = unit(shift(incoming,outgoing)), v=normal(u);
      const radius=r/Math.max(.58, dot(u,k ? incoming : outgoing));
      return Array.from({length:n},(_,i)=>{
        const t=i*2*Math.PI/n;
        return point(shift(plan(p),v,radius*Math.cos(t)),p[1]+r*Math.sin(t));
      });
    });
    // Retain the as-drawn pipe axes at shared bends, including their actual
    // offset and rise. Branches meet a pipe, not the centre of the trestle.
    for (const s of bend) {
      const index = samples.findIndex(t => Math.abs(t-s) <= .001);
      const key = centerline[index].map(x=>x.toFixed(2)).join(',');
      if (junctions.has(key)) junctions.get(key).push({rack:rack.id, p:conduit[index], prev:conduit[index-1],
        next:conduit[index+1], metal:metal[i], r, i});
    }
    for (let k = 1; k < conduit.length; k++) {
      const a = conduit[k-1], b = conduit[k];
      const elbow = bend.includes(samples[k]) && k < conduit.length-1;
      far(mix(plan(a),plan(b),.5),batch=>{
        for (let j=0;j<n;j++) {
          const next=(j+1)%n;
          batch.quad(rim[k-1][j],rim[k-1][next],rim[k][next],rim[k][j],metal[i]);
        }
        if (bearings.includes(samples[k]) && k < conduit.length-1) {
          const seat=sample(samples[k],q,.03);
          if (b[1]-r>seat[1]) beam(batch,seat,lift(b,.035-r),.21,.22,C.steel);
        }
      });

      if (bearings.includes(samples[k]) && k < conduit.length-1 && d>.31 && !lowerTier) {
        const s=samples[k];
        near(plan(b),batch=>{
          const p=sample(s,q,.10);
          if (b[1]-r>p[1]+.39)return;
          beam(batch,lift(b,-r-.09),lift(b,-r+.06),d+.16,.32,C.steel);
          const n=normal(direction(s));
          let prev=null;
          for(let m=0;m<=6;m++) {
            const t=Math.PI*m/6;
            const pt=point(shift(plan(b),n,(r+.027)*Math.cos(t)),b[1]+(r+.027)*Math.sin(t));
            if(prev)beam(batch,prev,pt,.047,.037,C.steel);
            if(m===0||m===6)beam(batch,pt,point(plan(pt),b[1]-r-.08),.048,.04,C.steel);
            prev=pt;
          }
        });
      }
      if ((elbow || k % 3 === 0) && d >= 0.38) near(plan(b), batch => {
        const f = Math.min(0.025, 0.13 / Math.max(0.001, dist(plan(a), plan(b))));
        const joint = a.map((v, j) => lerp(v, b[j], 1 - f));
        pipe(batch, [joint, b], r + 0.04, C.steel, 8);
      });
    }
    for (const [side, end] of (rack.ends ?? []).entries()) {
      if (!end) continue;
      const a = side ? conduit.at(-1) : conduit[0], b = side ? conduit.at(-2) : conduit[1];
      const length = Math.hypot(...b.map((v, i) => v - a[i]));
      const joint = a.map((v, i) => lerp(v, b[i], Math.min(0.38, 0.36 / length)));
      if (rack.services && length > 1.15) near(plan(a), batch => {
        const along = s => a.map((v,j)=>lerp(v,b[j],s/length));
        pipe(batch,[along(.48),along(.85)],r+.016,serviceFinish[rack.services[i]][1],9);
        pipe(batch,[along(.94),along(1)],r+.027,C.steel,9);
      });
      far(plan(a), batch => {
        if (end.kind === 'ground') {
          const down=point(plan(a),at(...plan(a))-.18);
          pipe(batch,[a,down],r,metal[i],9,true);
          beam(batch,down,lift(down,.43),d+.22,d+.22,C.concrete);
          if (end.buried) {
            const path=offsetPath([plan(a),...end.buried],q);
            const below=path.map(p=>point(p,at(...p)-1.9));
            pipe(batch,[down,...below],r,metal[i],7);
            for (const level of [.65,1.05]) pipe(batch,[lift(down,level),lift(down,level+.13)],r+.07,C.steel,9);
          }
        } else if (end.kind === 'wall') {
          const socket = a.map((x,j)=>x+(x-joint[j])*1.42);
          pipe(batch,[socket,a],r,metal[i],9,true);
        }
        pipe(batch, [a, joint], r + (end.kind === 'tee' ? .085 : .1), C.steel, 9);
      });
    }
    if (rack.wall && i < 3) {
      const a = conduit.at(-1), b = point(rack.wall, a[1]);
      if (!overlaps(footprints, plan(a), mix(plan(a), rack.wall, 0.86), 0.05)) {
        far(plan(a), batch => pipe(batch, [a, b], r, metal[i], 8, true));
      }
    }
  }
  if (pipes >= 4) {
    for (let s = 13 + seed() * 17; s + 15 < route.length; s += 76) {
      const end = s + 15;
      if (bend.some(t => t > s && t < end)) continue;
      const a = sample(s, width * 0.58, 0.12), b = sample(end, width * 0.58, 0.12);
      far(plan(a), batch => beam(batch, a, b, 1.05, 0.17, color));
      near(plan(a), batch => walkway(batch, lift(a, 0.16), lift(b, 0.16), 1.03, C.tar));
    }
  }
}

function drawBlastWallFlanges({ far }, at) {
  const { nodes, lines } = blast.network ?? {};
  for (const line of lines ?? []) {
    for (const [side, end] of (line.ends ?? []).entries()) {
      if (end?.kind !== 'wall') continue;
      const get = value => Array.isArray(value) ? value : nodes[value];
      const a = get(line.points[side ? line.points.length - 1 : 0]);
      const b = get(line.points[side ? line.points.length - 2 : 1]);
      if (!a || !b) continue;
      const [x, z, h] = a;
      const start = point([x, z], at(x, z) + h);
      const [nx, nz, nh] = b, next = point([nx, nz], at(nx, nz) + nh);
      const d = Math.hypot(...next.map((v, i) => v - start[i]));
      if (d < .02) continue;
      const flange = start.map((v, i) => lerp(v, next[i], Math.min(.6, .23 / d)));
      far([x, z], batch => pipe(batch, [start, flange], line.diameter / 2 + .16, C.steel, 12));
    }
  }
}

function drape(batch, polygon, at, y, color, maxEdge = 17, course) {
  const vectors = polygon.map(([x, z]) => new THREE.Vector2(x, -z));
  const emit = (a, b, c) => {
    const triangle = [a, b, c], size = [dist(a, b), dist(b, c), dist(c, a)];
    const i = size.indexOf(Math.max(...size));
    if (size[i] > maxEdge) {
      const start = triangle[i], end = triangle[(i + 1) % 3], other = triangle[(i + 2) % 3];
      const m = mix(start, end, 0.5);
      emit(start, m, other);
      emit(m, end, other);
        } else {
      const uv=course && triangle.map(([x,z])=>[course[0]*8,course[1]]);
      batch.face(...triangle.map(p => point(p, at(...p) + y)), color,uv);
    }
  };
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(vectors, [])) emit(polygon[a], polygon[b], polygon[c]);
}

// Tiles digitized from the Google Earth imagery (site.digitized = [[x0, z0, x1, z1], ...], written by site_merge.py):
// there the generator does not invent yards, booths, yard lights or trains — the digitized data stands as is.
function digitizedAt(site) {
  const boxes = site.digitized ?? [];
  return p => boxes.some(([x0, z0, x1, z1]) => p[0] >= x0 && p[0] < x1 && p[1] >= z0 && p[1] < z1);
}

// Ground cover digitized from the imagery (site.surface): [colour, lift above the terrain]. Below pads (0.16) and roads.
const surfaceKinds = {   // tones checked against the 2008 colour imagery: the plant ground is dark grey-brown
  grass: ['#66704a', 0.06], shrubs: ['#58603f', 0.065], trees: ['#4d5537', 0.065], bare: ['#716658', 0.06],
  rubble: ['#7a7369', 0.075], coal: ['#3a3833', 0.075], slag: ['#6d6863', 0.075], sand: ['#8e8270', 0.075],
  concrete: ['#8e8c85', 0.09], asphalt: ['#5f605b', 0.09], water: ['#62777c', 0.1],
};

function drawSurface({ far }, spec, at) {
  const polygon = clean(spec.polygon ?? []);
  if (polygon.length < 3) return;
  const [hex, lift] = surfaceKinds[spec.kind] ?? ['#7a6d5c', 0.06];
  const seed = random(spec.id ?? polygon.flat().join());
  const color = new THREE.Color(hex).multiplyScalar(0.92 + seed() * 0.16);
  try {
    far(centre(polygon), batch => drape(batch, polygon, at, lift, color, 12), true);
  } catch {
    // a self-intersecting outline from the digitizer: skip it rather than break the plant
  }
}

function groundRoad({ far }, points, width, at, kind = 'road', id, start = 0) {
  const path = kind === 'path', flags = finishes.get(id) === 'flags' || kind === 'slabs';
  const dirt = kind === 'dirt', dense = densify(points, path ? 2.4 : 4), w = width / 2;
  const color = flags ? slabGrey : path ? C.path : dirt ? mineral : C.asphalt;
  const edge = flags ? edgeGrey : path ? mineral : dirt ? C.grit : worn;
  const rim = path ? .32 : .57;
  const finish = {start, half:w, band: flags ? surfaceBand.slabs : surfaceBand[kind] ?? surfaceBand.asphalt};
  const profile = [[-w-rim,.085],[-w,.135],[w,.135],[w+rim,.085]], colors = [edge,color,edge];
  paintStrips((p, build) => far(p, build, true), dense, profile, colors, at, finish);
}

function crossingFurniture({near},site,at) {
  for (const [x,z,course] of site.markers ?? []) {
    const p=[x,z], d=axis(course), y=at(x,z);
    near(p,batch=>{
      const from=h=>point(p,y+h);
      beam(batch,from(-.08),from(.87),.135,.135,paintWhite);
      beam(batch,from(.52),from(.69),.147,.147,C.tar);
      const q=shift(p,d,-.09);
      beam(batch,point(q,y+.72),point(q,y+.80),.085,.08,oxide);
    });
  }
  for (const [a,b] of site.pedestrianRails ?? []) {
    near(a,batch=>railing(batch,[a,b].map(p=>point(p,at(...p)+.08)),C.steel));
  }
}

function drawLevelCrossing({ far }, street, a, b, crossing, at) {
  const centreline = [a, b], edge = offsetPath(street.points, street.width / 2);
  const other = offsetPath(street.points, -street.width / 2);
  const bounds = [...edge, ...other.reverse()];
  const clip = (start, end) => {
    const cuts = [0, 1, ...outline(bounds).map(([u, v]) => intersection(start, end, u, v)).filter(t => t !== null)];
    cuts.sort((x, y) => x - y);
    return edges(cuts).filter(([u, v]) => v - u > 0.001 && inside(mix(start, end, (u + v) / 2), bounds))
      .map(([u, v]) => [mix(start, end, u), mix(start, end, v)]);
  };
  const strips = [[-2.45, -1.24, 0.17, 0.254], [-1.24, -0.89, .254, .269],
    [-0.63, 0.63, .269, .269], [0.89, 1.24, .269, .254], [1.24, 2.45, .254, .17]];
  const nearest = spans => spans.sort(([a, b], [c, d]) => edgeGap(crossing, a, b) - edgeGap(crossing, c, d))[0];
  const deck = strips.map(([l, r, h0, h1]) => ({
    left: nearest(clip(...offsetPath(centreline, l))),
    right: nearest(clip(...offsetPath(centreline, r))),
    h0, h1,
  }));
  if (!deck[2].left || !deck[2].right) return false;
  return far(crossing, batch => {
    for (const { left, right, h0, h1 } of deck) {
      if (!left || !right) continue;
      const [[a, b], [c, d]] = [left, right];
      const segments = Math.max(1, Math.ceil(Math.max(dist(a, b), dist(c, d)) / 1.7));
      for (let i = 0; i < segments; i++) {
        const [t0, t1] = [i / segments, (i + 1) / segments];
        const vert = (u, v, t, h) => { const p = mix(u, v, t); return point(p, at(...p) + h); };
        batch.quad(vert(a, b, t0, h0), vert(c, d, t0, h1), vert(c, d, t1, h1), vert(a, b, t1, h0),
          i % 2 ? C.concrete : C.slabs);
      }
    }
  }, true);
}

function drawRoadCrossings(mesh, roads, routes, declarations, at) {
  const streets = new Map(roads.map(road => [road.id, road]));
  const rails = new Map(routes.map(route => [route.id, route]));
  for (const crossing of declarations) {
    const road = streets.get(crossing.road), rail = rails.get(crossing.rail);
    if (!road || !rail || rail.deck || rail.narrow) continue;
    const p = crossing.at, station = rail.line.project(p).s;
    const a = plan(rail.line.point(Math.max(0, station - 18)));
    const b = plan(rail.line.point(Math.min(rail.line.length, station + 18)));
    drawLevelCrossing(mesh, road, a, b, p, at);
  }
}

function drawRailCrossingsOutsidePlant(mesh, routes, cityRoads, at) {
  for (const route of routes) {
    for (const crossing of route.crossings ?? []) {
      const [, width, , , , flat] = cityRoads[crossing.osmRoad];
      const points = flatPairs(flat), p = crossing.at;
      const station = route.line.project(p).s;
      const a = plan(route.line.point(station - 15)), b = plan(route.line.point(station + 15));
      if (!drawLevelCrossing(mesh, { points, width }, a, b, p, route.ground)) continue;
      const street = track(points, at), centre = street.project(p).s;
      const approach = [7.5, 4];
      const samples = densify([plan(street.point(centre - approach[0])), p, plan(street.point(centre + approach[1]))], 0.9);
      const ramp = (x, z) => {
        const offset = street.project([x, z]).s - centre;
        const fade = Math.max(0, 1 - Math.abs(offset) / approach[Number(offset > 0)]);
        return at(x, z) + (route.ground(...p) - at(...p)) * fade;
      };
      paintStrips((p, draw) => mesh.far(p, draw, true), samples, [[-width / 2, 0.151], [width / 2, 0.151]],
        [C.asphalt.clone().lerp(C.grit, 0.24)], ramp);
    }
  }
}

function drawRoadGates({ far }, gates, at) {
  for (const gate of gates) {
    if (gate.visual === false) continue;
    const side = normal(axis(gate.course));
    far(gate.at, batch => {
      for (const q of [-1, 1]) {
        const p = shift(gate.at, side, q * (gate.width / 2 + 0.33)), y = at(...p);
        beam(batch, point(p, y - 0.1), point(p, y + 1.85), .42, .45, C.concrete);
        const leaf = shift(p, axis(gate.course), 2.15);
        beam(batch, point(p, y + 1.38), point(leaf, y + 1.38), .10, .11, C.steel);
        beam(batch, point(p, y + .45), point(leaf, y + .45), .10, .11, C.steel);
        beam(batch, point(p, y + .45), point(leaf, y + 1.38), .08, .09, C.steel);
      }
    });
  }
}

function groundPad({ far, near }, polygon, at, color = C.slabs, height = 0.16, seams = true) {
  const p = centre(polygon);
  far(p, batch => drape(batch, polygon, at, height, color), true);
  if (!seams) return;
  const dir = longAxis(polygon), side = normal(dir);
  const local = polygon.map(p => [dot(p, dir), dot(p, side)]);
  const [s0, q0, s1, q1] = bounds(local), edges = outline(local);
  const from = ([s, q]) => shift(shift([0, 0], dir, s), side, q);
  near(p, batch => {
    const seam = (a, b) => {
      const cuts = [0, 1];
      for (const [c, d] of edges) {
        const t = intersection(a, b, c, d);
        if (t !== null) cuts.push(t);
      }
      cuts.sort((a, b) => a - b);
      for (let i = 1; i < cuts.length; i++) {
        if (cuts[i] - cuts[i - 1] < 0.001 || !inside(mix(a, b, (cuts[i - 1] + cuts[i]) / 2), local)) continue;
        const points = densify([from(mix(a, b, cuts[i - 1])), from(mix(a, b, cuts[i]))], 5);
        paintStrips((_p, draw) => draw(batch), points, [[-0.032, height + 0.030], [0.032, height + 0.030]], [C.tar], at);
      }
    };
    for (let s = s0 + 2.2; s < s1; s += 5.2) seam([s, q0], [s, q1]);
    for (let q = q0 + 1.8; q < q1; q += 3.7) seam([s0, q], [s1, q]);
  });
}

function drawBuilding({ far, near }, spec, at) {
  let [a, b, c, d] = spec.corners;
  if (dist(a, b) < dist(b, c)) [a, b, c, d] = [b, c, d, a];
  const kind = spec.kind, p = centre(spec.corners), long = dist(a, b), wide = dist(a, d);
  const grade = at(...p), y0 = Math.min(...spec.corners.map(p => at(...p))) - 0.19;
  const eave = grade + (spec.height ?? 4.1), seed = random(spec.id);
  const redOffice = spec.id === 'T15-b1';
  const red = redOffice && new THREE.Color('#a33b3b');
  const brick = redOffice ? new THREE.Color('#dbc69e') : seed() > 0.72 ? C.cream : C.brick.clone().multiplyScalar(0.84 + seed() * 0.24);
  const roof = seed() < 0.39 ? C.tar : C.roof;
  const apron = spec.kind === 'substation';
  const open = kind === 'canopy' || kind === 'bunker';
  const shed = kind === 'shed' || kind === 'canopy';
  const fill = kind === 'bunker' ? C.concrete : shed ? C.zinc.clone().multiplyScalar(0.63) : brick;
  const split = apron ? 0.62 : 1;
  const corners = [a, mix(a, b, split), mix(d, c, split), d];
  const roofKind = spec.roof ?? (kind === 'booth' ? 'gable' : 'flat');
  const ramp = Math.min(1.9, Math.max(0.47, wide * 0.14));
  const pan = corners.map((q, i) => point(q, eave + (roofKind === 'shed' && i > 1 ? ramp : 0)));
  const view = (s, q) => mix(mix(a, b, s), mix(d, c, s), q);
  far(p, batch => {
    drape(batch, spec.corners, at, 0.145, C.slabs);
    if (kind === 'canopy') {
      for (const q of [0, 1]) {
        const steps = Math.max(1, Math.ceil(long / 6));
        for (let i = 0; i <= steps; i++) {
          const foot = view(i / steps, q);
          beam(batch, point(foot, at(...foot) - 0.09), point(foot, eave + (q ? ramp : 0)), 0.26, 0.26, C.steel);
        }
      }
    } else {
      for (let i = 0; i < 4; i++) {
        if (kind === 'bunker' && i === 0) continue;
        const j = (i + 1) % 4;
        batch.quad(point(corners[i], y0), point(corners[j], y0), pan[j], pan[i], fill);
        if (kind === 'bunker') beam(batch, pan[i], pan[j], 0.42, 0.38, C.concrete);
      }
    }
    if (kind === 'bunker') {
      const chute = view(0.68, 0.68), [x, z] = chute, r = Math.min(wide * 0.21, 1.9);
      shell(batch, x, z, grade + 0.65, eave + 0.1, r * 0.45, r, C.steel, 8);
      disc(batch, x, z, eave + 0.1, r * 0.94, C.dark, 8);
    } else if (redOffice) {
      const ridge = s => point(view(s, .5), eave + 2.7);
      const u = ridge(.22), v = ridge(.78);
      batch.quad(pan[0], u, v, pan[1], red);
      batch.quad(u, pan[3], pan[2], v, red);
      batch.face(pan[0], pan[3], u, red);
      batch.face(pan[1], v, pan[2], red);
      beam(batch, u, v, .19, .14, red);
      for (const t of [.28, .34, .56, .63, .72]) {
        beam(batch, ridge(t), lift(ridge(t), 1.2), .54, .62, C.concrete);
      }
    } else if (roofKind === 'gable') {
      const u = point(mix(corners[0], corners[3], 0.5), eave + ramp);
      const v = point(mix(corners[1], corners[2], 0.5), eave + ramp);
      batch.quad(pan[0], u, v, pan[1], roof);
      batch.quad(u, pan[3], pan[2], v, roof);
      if (!open) {
        batch.face(pan[0], pan[3], u, fill);
        batch.face(pan[1], v, pan[2], fill);
      }
      beam(batch, u, v, 0.15, 0.11, C.zinc);
    } else batch.quad(pan[0], pan[3], pan[2], pan[1], roof);
    if (apron) {
      const t = view(0.81, 0.49), [x, z] = t, y = at(x, z);
      beam(batch, point(t, y), point(t, y + 1.9), Math.min(wide * 0.56, 3.3), Math.min(long * 0.30, 3.1), C.steel);
      for (const q of [0.31, 0.50, 0.69]) {
        const [x, z] = view(0.81, q);
        shell(batch, x, z, y + 1.82, y + 2.66, 0.16, 0.12, C.rust, 7);
      }
      beam(batch, point(view(0.62, 0.1), y + 2.8), point(view(0.98, 0.1), y + 2.8), 0.19, 0.19, C.steel);
    }
  });
  near(p, batch => {
    if (kind === 'bunker') return;
    if (apron) {
      const y = grade + 0.36;
      railing(batch, [view(0.64, 0.07), view(0.98, 0.07), view(0.98, 0.94), view(0.64, 0.94)].map(p => point(p, y)),
        C.steel, false);
      for (let s = 0.71; s < 0.94; s += 0.032) {
        const a = view(s, 0.23), b = view(s, 0.77);
        beam(batch, point(a, y + 0.9), point(b, y + 0.9), 0.09, 1.02, C.zinc.clone().multiplyScalar(0.62));
      }
    }
    if (!open) {
      const facade = (u, v) => {
        const n = normal(unit(sub(v, u))), outward = inside(shift(mix(u, v, 0.5), n, 0.25), corners) ? -1 : 1;
        const F = (t, h, depth = 0.035) => point(shift(mix(u, v, t), n, outward * depth), grade + h);
        const panel = (s0, s1, h0, h1, paint, depth) =>
          batch.quad(F(s0, h0, depth), F(s1, h0, depth), F(s1, h1, depth), F(s0, h1, depth), paint);
        const l = dist(u, v);
        if (redOffice) {
          // Both short ends are visible from the two directions along the works lane.
          const end = l < 30, frame = new THREE.Color('#eee5cf');
          const slots = end ? [.22, .42, .59, .76] : Array.from({length: 13}, (_, i) => (i + .95) / 13.9);
          panel(0, 1, -.08, .44, C.concrete);
          panel(0, 1, 10.04, 10.33, frame);
          if (end) {
            for (const s of [.42, .59]) panel(s - .046, s + .046, .46, 7.1, red);
          } else {
            panel(0, 1, 3.05, 3.68, red);
            panel(.11, .11 + 1.6/l, .03, 2.38, C.tar, .08);
          }
          for (const [i, t] of slots.entries()) {
            const w = .78 / l;
            for (let row = 0; row < 3; row++) {
              if ((!end && i === 1 && !row) || (end && i === 0 && row === 1)) continue;
              const h = .96 + row * 3.17;
              panel(t-w-.003, t+w+.003, h-.09, h+1.72, frame, .071);
              panel(t-w, t+w, h, h+1.62, C.glass, .094);
              beam(batch, F(t,h,.115), F(t,h+1.62,.115), .065, .065, frame);
            }
          }
          return;
        }
        if (!shed) {
          panel(0.005, 0.995, 0.035, 0.33, C.concrete.clone().multiplyScalar(0.75), 0.023);
          const mortar = brick.clone().lerp(C.cream, 0.26);
          for (let dy = 0.44; dy < eave - grade - 0.09; dy += 0.142) {
            panel(0.002, 0.998, dy, dy + 0.017, mortar, 0.015);
          }
        }
        const door = l > 5 ? Math.min(0.26, (shed ? 3.6 : 1.45) / l) : 0.28;
        panel(0.12, 0.12 + door, 0.04, shed ? 3.5 : 2.37, C.tar);
        if (!apron) {
          for (let s = 0.53; s < 0.91; s += Math.max(0.16, 3.1 / l)) {
            const half = Math.min(0.075, 0.66 / l);
            panel(s - half, s + half, 1.35, 2.57, C.glass);
            beam(batch, F(s, 1.35), F(s, 2.57), 0.067, 0.067, C.cream);
            beam(batch, F(s - half, 1.35), F(s + half, 1.35), 0.13, 0.08, C.concrete);
          }
        }
      };
      facade(corners[0], corners[1]);
      facade(corners[2], corners[3]);
      if (redOffice || kind === 'booth' || kind === 'pump') {
        facade(corners[1], corners[2]);
        facade(corners[3], corners[0]);
      }
      if (kind === 'booth' || kind === 'pump') {
        const [x, z] = view(0.72, 0.52);
        shell(batch, x, z, eave, eave + ramp + 0.62, 0.19, 0.16, C.rust, 7);
      }
    }
    if (shed) {
      const n = Math.max(3, Math.floor(long / 1.35));
      for (let i = 1; i < n; i++) {
        const s = i / n, a = point(view(s, 0), eave + 0.041), b = point(view(s, 1), eave + (roofKind === 'flat' ? 0.041 : ramp + 0.041));
        if (roofKind === 'gable') {
          const top = point(view(s, 0.5), eave + ramp + 0.041);
          beam(batch, a, top, 0.045, 0.046, C.zinc);
          beam(batch, top, lift(b, -ramp), 0.045, 0.046, C.zinc);
        } else beam(batch, a, b, 0.045, 0.046, C.zinc);
      }
    }
  });
}

function drawVessel({ far, near }, spec, at) {
  const p = spec.center, [x, z] = p, r = spec.diameter / 2;
  const y = at(x, z), h = spec.height ?? ({ thickener: 2.8, silo: r * 2.23, tank: r * 1.28 }[spec.kind] ?? r);
  const open = spec.kind === 'thickener', silo = spec.kind === 'silo';
  const top = y + h, color = silo ? C.zinc : open ? C.concrete : C.steel.clone().lerp(C.zinc, 0.42);
  far(p, batch => {
    shell(batch, x, z, y - 0.26, top, silo ? r * 0.84 : r, r, color, 16);
    if (open) {
      shell(batch, x, z, top - 0.47, top, r * 0.89, r * 0.94, C.steel, 16);
      disc(batch, x, z, top - 0.47, r * 0.9, C.water, 16);
      beam(batch, [x - r, top + 0.18, z], [x + r, top + 0.18, z], 0.66, 0.34, C.steel);
    } else dome(batch, x, z, top, r, Math.min(1.6, r * 0.17), color, 16);
  });
  near(p, batch => {
    for (const dy of open ? [-0.08] : [-0.07, -h * 0.44, -h * 0.83]) {
      shell(batch, x, z, top + dy - 0.065, top + dy + 0.065, r + 0.04, r + 0.04, C.steel, 16);
    }
    const d = [normal(PLANT_AXIS), PLANT_AXIS];
    for (const side of [-1, 1]) {
      const t = shift(shift(p, d[0], r + 0.08), d[1], side * 0.25);
      beam(batch, point(t, y), point(t, top + 0.23), 0.056, 0.061, C.zinc);
    }
    for (let k = 0.42; k < h; k += 0.37) {
      const atRim = shift(p, d[0], r + 0.08);
      beam(batch, point(shift(atRim, d[1], -0.25), y + k), point(shift(atRim, d[1], 0.25), y + k), 0.045, 0.043, C.zinc);
    }
  });
}

const mastHeight = m => m.height ?? ({ floodlight: 29, power: 22, pole: 11.8, water_tower: 17 }[m.kind] ?? 14);

function drawMast({ far, near }, spec, at) {
  const p = spec.at, [x, z] = p, y = at(x, z), h = mastHeight(spec), type = spec.kind;
  far(p, batch => {
    if (type === 'pole') {
      shell(batch, x, z, y - 0.16, y + h, 0.23, 0.12, C.concrete, 7);
      return;
    }
    if (type === 'water_tower') {
      lattice(batch, p, y - 0.18, h - 4.5, 3.5, 2.6, 5, C.steel);
      shell(batch, x, z, y + h - 5.3, y + h - 4.1, 1.45, 2.63, C.steel, 14);
      shell(batch, x, z, y + h - 4.1, y + h, 2.63, 2.63, C.roof, 14);
      dome(batch, x, z, y + h, 2.63, 0.63, C.zinc, 14);
    } else {
      const flood = type === 'floodlight';
      lattice(batch, p, y - 0.17, h + 0.17, flood ? 2.55 : 3.3, flood ? 0.72 : 0.96,
        Math.round(h / 2.6), C.steel, flood ? 0.16 : 0.18);
      if (flood) {
        beam(batch, [x, y + h - 0.14, z - 1.18], [x, y + h - 0.14, z + 1.18], 2.32, 0.24, C.steel);
        for (const q of [-0.76, 0, 0.76]) {
          beam(batch, [x + q, y + h - 0.04, z - 0.80], [x + q, y + h + 0.46, z - 1.06], 0.43, 0.33, C.dark);
          beam(batch, [x + q, y + h + 0.36, z - 1.12], [x + q, y + h + 0.36, z - 1.21], 0.37, 0.24, C.cream);
        }
        for (const q of [-0.66, 0.55]) {
          beam(batch, [x + q, y + h, z + 0.72], [x + q, y + h + 0.61, z + 1.08], 0.42, 0.31, C.dark);
        }
      }
    }
  });
  if (type !== 'floodlight') return;
  near(p, batch => {
    const deck = rectangle(p, PLANT_AXIS, 2.32, 2.27).map(p => point(p, y + h));
    railing(batch, deck, C.steel, true);
    for (let dy = 1.2; dy < h; dy += 0.45) {
      const z0 = z + lerp(1.29, 0.40, dy / h), gauge = 0.26;
      beam(batch, [x - gauge, y + dy, z0], [x + gauge, y + dy, z0], 0.050, 0.052, C.steel);
    }
    for (const sign of [-1, 1]) {
      beam(batch, [x + sign * 0.26, y + 1, z + 1.29], [x + sign * 0.26, y + h, z + 0.40], 0.075, 0.068, C.steel);
    }
  });
}

function drawLine({ far, near }, poles, at) {
  const line = poles.map(m => m.at);
  const side = offsetPath(line, 1).map((p, i) => sub(p, line[i]));
  const arms = poles.map((m, i) => {
    const p = m.at, y = at(...p) + mastHeight(m), lattice = m.kind === 'power', w = lattice ? 2.75 : 1.4;
    return [[-w, -2.05], [0, -0.28], [w, -2.05]].map(([q, dy]) => point(shift(p, side[i], q), y + dy));
  });
  for (const [i, end] of arms.entries()) {
    const p = poles[i].at, y = at(...p) + mastHeight(poles[i]);
    far(p, batch => {
      beam(batch, end[0], end[2], 0.22, 0.24, C.steel);
      for (const k of [0, 2]) beam(batch, point(p, y - 3.3), end[k], 0.14, 0.16, C.steel);
    });
    near(p, batch => {
      for (const peg of end) {
        for (let h = 0.12; h < 0.61; h += 0.12) {
          shell(batch, peg[0], peg[2], peg[1] - h, peg[1] - h + 0.075, 0.12, 0.10, C.rust, 7);
        }
      }
    });
    if (!i) continue;
    const d = dist(p, poles[i - 1].at), sag = clamp(d * 0.031, 0.23, 6.0), n = Math.ceil(d / 12);
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n;
      const s = t => sag * (Math.cosh((t - 0.5) * 2.2) - Math.cosh(1.1)) / (Math.cosh(1.1) - 1);
      far(mix(poles[i - 1].at, p, (a + b) / 2), batch => {
        for (let j = 0; j < 3; j++) {
          const start = arms[i - 1][j], finish = end[j];
          const at = t => lift(start.map((v, k) => lerp(v, finish[k], t)), s(t) - 0.57);
          beam(batch, at(a), at(b), 0.034, 0.034, C.dark);
        }
      });
    }
  }
}

function scatterGround({ far }, p, dir, length, width, at, color, seed, height = 0.11) {
  const n = 7 + Math.floor(seed() * 4);
  const polygon = Array.from({ length: n }, (_, i) => {
    const t = i / n * Math.PI * 2, r = 0.73 + seed() * 0.31;
    return shift(shift(p, dir, Math.cos(t) * length * r / 2), normal(dir), Math.sin(t) * width * r / 2);
  });
  far(p, batch => drape(batch, polygon, at, height, color, 13), true);
}

function mound(batch, p, dir, l, w, h, fill, seed, at) {
  const n = 8, foot = [], shoulder = [], side = normal(dir), y = at(...p);
  const crown = point(shift(p, dir, (seed() - 0.48) * l * 0.33), y + h);
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2;
    const f = shift(shift(p, dir, Math.cos(t) * l * (0.39 + seed() * 0.12)),
      side, Math.sin(t) * w * (0.38 + seed() * 0.14));
    const u = mix(p, f, 0.38 + seed() * 0.32);
    foot.push(point(f, at(...f) - 0.01));
    shoulder.push(point(u, at(...u) + h * (0.47 + seed() * 0.35)));
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, color = fill.clone().multiplyScalar(0.75 + seed() * 0.31);
    batch.quad(foot[i], foot[j], shoulder[j], shoulder[i], color);
    batch.face(shoulder[i], shoulder[j], crown, color);
  }
}

function equipment(batch, p, dir, at, type, paint, detail) {
  const y = at(...p) + 0.07, n = normal(dir);
  const scale = type === 'belaz' ? [1.1, 1.28, 0.85] : type === 'truck' ? [0.90, 1.08, 0.86] : [1, 1, 1];
  const F = (s, q, h) => point(shift(shift(p, dir, s * scale[0]), n, q * scale[1]), y + h * scale[2]);
  drawVehicle(batch, type === 'truck' ? 'kamazFlat' : type, F, { paint, cabSide: -1 }, detail);
}

function coil(batch, p, dir, y, w, r, fill) {
  const n = normal(dir), z = y + r;
  const rim = (i, s, r) => {
    const t = i * Math.PI / 5;
    return point(shift(shift(p, dir, s), n, Math.sin(t) * r), z + Math.cos(t) * r);
  };
  for (let i = 0; i < 10; i++) {
    batch.quad(rim(i, -w / 2, r), rim(i + 1, -w / 2, r), rim(i + 1, w / 2, r), rim(i, w / 2, r), fill);
    for (const s of [-w / 2, w / 2]) {
      batch.quad(rim(i, s, r), rim(i + 1, s, r), rim(i + 1, s, r * 0.41), rim(i, s, r * 0.41), C.steel);
    }
  }
  pipe(batch, [point(shift(p, dir, -w / 2), z), point(shift(p, dir, w / 2), z)], r * 0.41, C.dark, 10);
}

function storedMaterials({ far, near }, p, dir, kind, at, seed) {
  const y = at(...p) + 0.09, n = normal(dir), F = (s, q, h) => point(shift(shift(p, dir, s), n, q), y + h);
  const l = 5.3 + seed() * 6, w = 1.65 + seed() * 1.85;
  const color = seed() > 0.43 ? C.steel : C.rust;
  if (kind === 'containers') {
    const color = [new THREE.Color('#805641'), new THREE.Color('#626854'), new THREE.Color('#55656d')][Math.floor(seed() * 3)];
    const size = seed() > 0.64 ? 10.5 : 6.05, stack = seed() > 0.73 ? 2 : 1;
    far(p, batch => {
      for (let i = 0; i < stack; i++) beam(batch, F(-size / 2, 0, 1.28 + i * 2.63), F(size / 2, 0, 1.28 + i * 2.63), 2.44, 2.56, color);
    });
    near(p, batch => {
      for (let level = 0; level < stack; level++) {
        for (let s = -size / 2 + 0.24; s < size / 2 - 0.15; s += 0.32) {
          for (const q of [-1.23, 1.23]) beam(batch, F(s, q, level * 2.63 + 0.13), F(s, q, level * 2.63 + 2.47), 0.044, 0.037, C.steel);
        }
        for (const q of [-0.89, -0.37, 0.37, 0.89]) {
          const s = size / 2 + 0.02;
          beam(batch, F(s, q, level * 2.63 + 0.34), F(s, q, level * 2.63 + 2.27), 0.045, 0.05, C.zinc);
        }
      }
    });
    return;
  }
  if (kind === 'stock') {
    const variant = Math.floor(seed() * 3);
    far(p, batch => {
      for (const q of [-1.62, 0, 1.62]) {
        for (const s of variant === 2 ? [0] : [-0.95, 0.95]) {
          const pt = shift(shift(p, dir, s), n, q), [x, z] = pt, y = at(x, z) + 0.12;
          if (variant === 0) coil(batch, pt, dir, y, 1.41, 0.73, color);
          else if (variant === 1) {
            const c = point(pt, y);
            beam(batch, c, lift(c, 1.19), 1.60, 1.53, C.steel);
            beam(batch, lift(c, 1.19), lift(c, 1.33), 1.73, 1.65, C.rust);
            disc(batch, x, z, y + 1.335, 0.61, C.dark, 8);
          } else {
            shell(batch, x, z, y, y + 1.32, 0.63, 0.91, C.rust, 10);
            shell(batch, x, z, y + 0.33, y + 1.32, 0.47, 0.77, C.dark, 10);
            disc(batch, x, z, y + 0.34, 0.49, C.dark, 10);
          }
        }
      }
    });
    return;
  }
  const layers = 3 + Math.floor(seed() * 6), rows = Math.max(3, Math.round(w / 0.64)), height = 0.25;
  far(p, batch => {
    for (let j = 0; j < layers; j++) {
      const end = l / 2 - 0.06 * j;
      const offset = (j % 2 ? 1 : -1) * (0.21 + seed() * 0.18), h = (j + 0.5) * height;
      beam(batch, F(-end + offset, 0, h), F(end + offset, 0, h), w - 0.032 * j, height * 0.86, j % 3 ? color : C.rust);
    }
  });
  near(p, batch => {
    for (let j = 0; j < rows; j++) {
      const q = (j + 0.5) / rows * w - w / 2;
      beam(batch, F(-l / 2 + 0.10, q, layers * height - 0.005), F(l / 2 - 0.12, q, layers * height - 0.005),
        0.041, 0.024, C.dark);
    }
  });
}

function drawYard(mesh, yard, at, free) {
  const { polygon, kind, id } = yard, dir = longAxis(polygon), n = normal(dir);
  const seed = random(id);
  const bulk = ['scrap', 'coal', 'ore', 'slag', 'sand'].includes(kind);
  const fill = { slag: C.slag, coal: C.coal, ore: C.ore, sand: C.sand, scrap: C.rust }[kind];
  const ground = (bulk ? C.grit.clone().lerp(fill, 0.41) : kind === 'parking' ? C.asphalt : C.slabs)
    .clone().multiplyScalar(0.85 + seed() * 0.17);
  if (yard.inferred) ground.lerp(C.tar, 0.32 + seed() * 0.24);
  groundPad(mesh, polygon, at, ground, 0.117 + seed() * 0.009, !bulk);
  const local = polygon.map(p => [dot(p, dir), dot(p, n)]), [s0, q0, s1, q1] = bounds(local);
  const get = (s, q) => shift(shift([0, 0], dir, s), n, q);
  const border = outline(polygon), occupied = [];
  const permit = (p, gap) => inside(p, polygon) && !border.some(([a, b]) => edgeGap(p, a, b) < gap)
    && free(p, gap);
  for (let q = q0 + 5.9; q < q1 - 2.7; q += kind === 'parking' ? 9 : 9.6) {
    for (let s = s0 + 6.8; s < s1 - 4.0; s += bulk ? 15.6 : 13.7) {
      const p = get(s + (seed() - 0.5) * 2.1, q + (seed() - 0.5) * 1.55);
      if (seed() < (kind === 'parking' ? 0.62 : 0.17) || !permit(p, 4.7)) continue;
      occupied.push(p);
      if (!bulk && kind !== 'parking') {
        storedMaterials(mesh, p, dir, kind, at, seed);
        continue;
      }
      if (!bulk) {
        mesh.far(p, batch => equipment(batch, p, dir, at, 'truck', C.zinc, false));
        continue;
      }
      const l = 9.1 + seed() * 7.4, w = 5.5 + seed() * 4.0, h = 1.25 + seed() * (kind === 'slag' ? 4.5 : 3.36);
      mesh.far(p, batch => mound(batch, p, dir, l, w, h, fill, seed, at));
      if (kind !== 'scrap') continue;
      const y = at(...p);
      for (let i = 0; i < 9; i++) {
        const a = shift(shift(p, dir, (seed() - 0.5) * l * 0.59), n, (seed() - 0.5) * w * 0.55);
        const b = shift(a, [seed() - 0.5, seed() - 0.5], 7.3);
        const start = point(a, y + h * (0.43 + seed() * 0.37)), end = point(b, start[1] + (seed() - 0.38) * 1.8);
        const draw = batch => beam(batch, start, end, 0.13 + i % 3 * 0.11, 0.10 + i % 2 * 0.15, i % 2 ? C.steel : C.rust);
        if (i < 5) mesh.far(p, draw);
        else mesh.near(p, draw);
      }
    }
  }
  if (kind !== 'parking' && occupied.length) {
    const vehicle = kind === 'slag' ? 'belaz' : bulk ? (seed() > 0.49 ? 'loader' : 'truck')
      : (seed() > 0.63 ? 'crane' : 'truck');
    const p = [[0.71, 0.50], [0.44, 0.48], [0.66, 0.72], [0.26, 0.56]]
      .map(([s, q]) => get(lerp(s0, s1, s), lerp(q0, q1, q)))
      .find(p => permit(p, vehicle === 'crane' ? 9.5 : 5.15) && occupied.every(q => dist(p, q) > 8.2));
    if (p) {
      const color = kind === 'stock' ? C.rust : new THREE.Color(vehicle === 'truck' ? '#637065' : '#a68243');
      mesh.far(p, batch => equipment(batch, p, dir, at, vehicle, color, false));
      mesh.near(p, batch => equipment(batch, p, dir, at, vehicle, color, true));
    }
  }
  for (let i = 0; i < (bulk ? 8 : 5); i++) {
    const p = get(lerp(s0, s1, seed()), lerp(q0, q1, seed()));
    if (permit(p, 1.4)) scatterGround(mesh, p, dir, 4 + seed() * 9, 1.2 + seed() * 3, at,
      [C.oil, C.grit, C.water, C.slag][i % 4], seed, 0.15 + i * 0.002);
  }
}

const wagonKinds = {
  mould_cars: ['mould_car'], wagons: ['gondola', 'gondola', 'hopper', 'dumpcar'], gondolas: ['gondola'],
  tank_cars: ['tank'], hoppers: ['hopper'], ladles: ['ladle'], slag_pots: ['slag'], loco: ['tem2', 'tgm'],
};

function rollingStock(mesh, site, routes, at, footprints) {
  const occupancy = new ExtentIndex(), digitized = digitizedAt(site);
  const main = routes.filter(r => !r.narrow), legacy = new Map();
  for (const [name, points] of Object.entries(shops.rail?.spurs ?? {})) {
    legacy.set(name, track(points, at));
  }
  if (site.managedNetworks) {
    for (const route of routes) {
      if (route.id.startsWith('shop-')) legacy.set(route.id.slice(5), route.line);
    }
    for (const spec of site.roadCrossings ?? []) {
      const p = spec.at;
      addCorridor(occupancy, [p, shift(p, PLANT_AXIS, 0.2)], 5, 'crossing');
    }
  }
  const nearestTrack = (points, limit, lines = main.map(r => r.line)) => {
    let best, cost = limit;
    for (const route of lines) {
      const projections = points.map(p => route.project(p));
      const distance = projections.reduce((sum, p) => sum + p.distance, 0) / points.length;
      if (distance >= cost) continue;
      best = { line: route, s: route.project(centre(points)).s };
      cost = distance;
    }
    return best;
  };
  const reserve = (line, s, span) => {
    const [a, b] = [s - span / 2, s + span / 2];
    const n = Math.max(1, Math.ceil(span / 9));
    const strip = Array.from({ length: n + 1 }, (_, i) => plan(line.point(lerp(a, b, i / n))));
    addCorridor(occupancy, strip, 1.7, 'stock');
  };
  for (const record of shops.rail?.consists ?? []) {
    const line = legacy.get(record.on);
    const selected = line ? { line, s: line.project(record.anchor).s } : nearestTrack([record.anchor], 4);
    if (selected) reserve(selected.line, selected.s, trainLength(record.vehicles) + 9);
  }
  function place(line, s, vehicles, reverse = false, cargo) {
    const span = trainLength(vehicles);
    if (s - span / 2 <= 0.38 || s + span / 2 >= line.length - 0.38) return false;
    let last = plan(line.point(s - span / 2));
    for (let d = 0; d <= span + 6; d += 6) {
      const p = plan(line.point(s - span / 2 + Math.min(d, span)));
      if (overlaps(footprints, last, p, 1.65) || nearCorridor(occupancy, p, 1.7)) return false;
      last = p;
    }
    const p = plan(line.point(s)), consist = { vehicles, reverse, cargo };
    if (!mesh.far(p, batch => train(batch, line, consist, s, 'body'))) return false;
    mesh.near(p, batch => train(batch, line, consist, s, 'wheels'));
    reserve(line, s, span + 2);
    return true;
  }
  for (const spec of site.stock ?? []) {
    const points = clean(spec.points), line = points.length >= 2 ? track(points, at) : null;
    if (!line) continue;
    const seed = random(spec.id), kinds = wagonKinds[spec.kind] ?? wagonKinds.wagons;
    const count = clamp(Math.floor(spec.count ?? 1), 1, Math.max(1, Math.ceil(line.length / 7) + 2));
    const types = Array.from({ length: count }, (_, i) => kinds[(i + Math.floor(seed() * kinds.length)) % kinds.length]);
    const target = nearestTrack(points, 6.5, [...main.map(r => r.line), ...legacy.values()]);
    if (target) {
      let s = target.s;
      while (types.length && trainLength(types) + 0.8 > target.line.length) types.pop();
      const margin = trainLength(types) / 2 + 0.41;
      s = clamp(s, margin, target.line.length - margin);
      if (types.length) place(target.line, s, types, seed() > 0.5, spec.cargo);
    } else if (!site.managedNetworks) {
      while (types.length && trainLength(types) + 0.8 > line.length) types.pop();
      if (types.length && place(line, line.length / 2, types, seed() > 0.5)) {
        drawRail(mesh, { points, line, ground: at, narrow: false });
      }
    }
  }

  const parks = [...main].sort((a, b) => a.id.startsWith('T') === b.id.startsWith('T')
    ? b.line.length - a.line.length : a.id.startsWith('T') ? -1 : 1);
  const clusters = new ExtentIndex();
  let consists = 0;
  for (const { id, line } of parks) {
    if (consists >= 28 || line.length < 54) continue;
    const seed = random(id);
    for (let s = Math.min(line.length / 2, 54 + seed() * 70); s < line.length - 22; s += 182 + seed() * 170) {
      const p = plan(line.point(s));
      if (nearCorridor(clusters, p, 24) || digitized(p)) continue;
      const heat = p[0] > -620 && p[0] < -62 && p[1] > -218 && p[1] < 61;
      const mix = heat ? ['slag', 'ladle', 'gondola', 'hopper'] : ['gondola', 'hopper', 'tank', 'dumpcar'];
      const type = mix[Math.floor(seed() * mix.length)], n = 2 + Math.floor(seed() * (heat ? 4 : 6));
      const cars = Array.from({ length: n }, () => seed() > 0.18 ? type : mix[Math.floor(seed() * mix.length)]);
      if (seed() < 0.31) cars[0] = seed() > 0.48 ? 'tgm' : 'tem2';
      while (cars.length > 2 && trainLength(cars) / 2 + 2 > Math.min(s, line.length - s)) cars.pop();
      if (!place(line, s, cars, seed() > 0.5)) continue;
      addCorridor(clusters, [p, shift(p, PLANT_AXIS, 1)], 10, 'stock');
      consists++;
      if (consists >= 28) break;
    }
  }
}

const isCore = ([x, z]) => x >= -830 && x <= 380 && z >= -580 && z <= 330;

function supplementalBuildings(site, halls, tracks, fence, footprints, corridors, addBuilding, addPaving) {
  for (const p of [[174, -198], [180, -206], [171, -191]]) {
    const dir = normal(PLANT_AXIS), corners = rectangle(p, dir, 12.6, 8.5);
    if (addBuilding({ id: 'office-view-service-house', kind: 'booth', roof: 'gable', height: 4.2, corners })) break;
  }
  const used = [], digitized = digitizedAt(site);
  for (const h of halls) {
    if (!isCore(h.p) || digitized(h.p) || h.length < 34 || used.some(p => dist(p, h.p) < 28)) continue;
    const { p, dir, width, length } = h, n = normal(dir), seed = random(h.id);
    const side = seed() > 0.48 ? -1 : 1;
    const kind = h.length >= 63 ? 'substation' : seed() > 0.54 ? 'canopy' : 'shed';
    for (const t of [side, -side]) {
      const c = shift(shift(p, dir, t * (length / 2 + 14)), n, t * Math.min(7, width / 4));
      if (addBuilding({ id: `end-${h.id}`, kind, roof: kind === 'substation' ? 'flat' : 'shed',
        corners: rectangle(c, dir, kind === 'substation' ? 13 : 15, kind === 'substation' ? 7.5 : 9),
        height: 3.9 + seed() * 1.4 })) {
        used.push(p);
        break;
      }
    }
    // Frontage and footpaths run parallel to the long sides, leaving rail approaches open.
    for (const t of [side, -side]) {
      const shoulder = shift(p, n, t * (width / 2 + 6.5)), cut = Math.min(length / 2 + 7, 83), shape = [];
      const flush = () => {
        if (shape.length >= 3) addPaving(shape.slice(), t === side ? 5.8 : 2.0, t === side ? 'slabs' : 'path');
        shape.length = 0;
      };
      for (let s = -cut; s < cut + 3.7; s += 7.5) {
        const pt = shift(shoulder, dir, s), gap = t === side ? 3.2 : 1.4;
        if (inside(pt, fence) && !overlaps(footprints, pt, pt, gap) && !nearCorridor(corridors, pt, gap, ['rail', 'road'])) {
          shape.push(pt);
        } else flush();
      }
      flush();
    }
  }
  const booths = (site.buildings ?? []).filter(b => b.kind === 'booth').map(b => centre(b.corners));
  for (const { id, line, narrow } of tracks) {
    if (narrow || line.length < 115) continue;
    const s = 17 + random(id)() * 37, dir = unit(sub(plan(line.point(s + 4)), plan(line.point(s))));
    for (const q of [-9, 9, -14, 14]) {
      const p = plan(line.point(s, q));
      if (!isCore(p) || digitized(p) || booths.some(b => dist(p, b) < 108)) continue;
      if (addBuilding({ id: `signal-${id}`, kind: 'booth', roof: 'gable', height: 3.45, corners: rectangle(p, dir, 6.6, 4.9) })) {
        booths.push(p);
        break;
      }
    }
  }
}

function fillYards(site, mesh, fence, footprints, corridors, at) {
  const lots = new ExtentIndex(), records = [], digitized = digitizedAt(site);
  const free = (p, gap) => inside(p, fence) && !overlaps(footprints, p, p, gap) && !nearCorridor(corridors, p, gap);
  for (const yard of site.yards ?? []) {
    if (yard.polygon.length < 3 || !inside(centre(yard.polygon), fence)) continue;
    addFootprint(lots, yard.polygon);
    records.push(yard);
  }
  if (site.managedNetworks) {
    for (const yard of records) drawYard(mesh, yard, at, free);
    return;
  }
  const goods = (x, z) => x < -460
    ? ['slag', 'scrap', 'ore', 'stock', 'scrap', 'sand']
    : z > 18 ? ['billets', 'stock', 'billets', 'containers', 'parking', 'stock']
      : x > -40 ? ['stock', 'scrap', 'containers', 'parking', 'billets', 'stock']
        : ['scrap', 'coal', 'stock', 'ore', 'billets', 'sand'];
  const along = PLANT_AXIS, across = normal(along);
  for (let u = -980; u < 555; u += 55) {
    for (let v = -566; v < 540; v += 41) {
      const grid = shift(shift([0, 0], along, u), across, v);
      if (!isCore(grid) || digitized(grid)) continue;
      const id = `lot-${u}-${v}`, seed = random(id);
      for (const [ds, dq] of [[0, 0], [-11, 5], [13, 7], [-9, -10], [12, -10]]) {
        const p = shift(shift(grid, along, ds + (seed() - 0.5) * 7), across, dq + (seed() - 0.5) * 6);
        if (!free(p, 9) || overlaps(lots, p, p, 10)) continue;
        const kind = goods(...p)[Math.floor(seed() * 6)];
        const extent = 39 + seed() * 15, width = 18 + seed() * 9;
        const dir = seed() > 0.83 ? across : along;
        const large = rectangle(p, dir, extent, width), small = rectangle(p, dir, extent * 0.67, width * 0.76);
        const polygon = [large, small].find(poly => freeFootprint(poly, fence, footprints, corridors, 1.8)
          && outline(poly).every(([a, b]) => !overlaps(lots, a, b, 2)));
        if (!polygon) continue;
        const rough = ['slag', 'ore', 'coal', 'sand', 'scrap'].includes(kind);
        const shape = rough ? outline(polygon).flatMap(([a, b]) => {
          const x = mix(a, b, 0.10 + seed() * 0.18), y = mix(a, b, 0.72 + seed() * 0.16);
          return [mix(x, p, seed() * 0.14), mix(y, p, seed() * 0.14)];
        }) : polygon;
        addFootprint(lots, shape);
        records.push({ id, polygon: shape, kind, inferred: true });
        const edge = polygon[0], right = polygon[1], offset = normal(unit(sub(right, edge)));
        if (dist(edge, right) > 30 && seed() > 0.38) {
          const side = inside(shift(mix(edge, right, 0.5), offset, 1), polygon) ? -1 : 1;
          const lane = [shift(edge, offset, side * 2.1), shift(right, offset, side * 2.1)];
          if (densify(lane, 8).every(p => free(p, 2.1))) groundRoad(mesh, lane, 3.3 + seed() * 1.1, at, 'dirt');
        }
        break;
      }
    }
  }
  for (const yard of records) drawYard(mesh, yard, at, free);
  const entrances = records.map(({ polygon }) => {
    const edges = outline(polygon).sort(([a, b], [c, d]) => dist(c, d) - dist(a, b));
    return edges.slice(0, 2).map(([a, b]) => mix(a, b, 0.5));
  });
  const clearLane = (a, b) => !overlaps(footprints, a, b, 1.65) && !overlaps(lots, mix(a, b, 0.14), mix(a, b, 0.86));
  for (let i = 0; i < entrances.length; i++) {
    for (const a of entrances[i]) {
      let target, gap = 42;
      for (const { a: c, b: d, kind } of corridors.near([a], gap)) {
        if (kind !== 'road') continue;
        const p = projection(a, c, d), distance = dist(a, p);
        if (distance > 4.5 && distance < gap && clearLane(a, p)) [target, gap] = [p, distance];
      }
      for (let j = 0; j < i; j++) {
        for (const p of entrances[j]) {
          const distance = dist(a, p);
          if (distance > 4.5 && distance < gap && clearLane(a, p)) [target, gap] = [p, distance];
        }
      }
      if (target) groundRoad(mesh, [a, target], 3.2, at, 'dirt');
    }
  }
}

function siteMasts(site, tracks, fence, footprints, corridors, mesh, at) {
  const masts = [], digitized = digitizedAt(site);
  const free = (p, gap) => inside(p, fence) && !overlaps(footprints, p, p, gap)
    && !nearCorridor(corridors, p, gap);
  const add = mast => {
    const p = mast.at, extent = mast.kind === 'water_tower' ? 4.7 : mast.kind === 'pole' ? 0.8 : 3.4;
    addFootprint(footprints, rectangle(p, PLANT_AXIS, extent, extent));
    masts.push(mast);
    drawMast(mesh, mast, at);
    return mast;
  };
  for (const spec of site.masts ?? []) {
    if (free(spec.at, spec.kind === 'pole' ? 0.6 : 2.4)) add(spec);
  }
  for (const line of site.power ?? []) {
    const path = clean(line.points);
    if (path.length < 2) continue;
    const points = densify(path, 192), chain = [];
    for (const [i, p] of points.entries()) {
      let mast = masts.find(m => ['power', 'pole'].includes(m.kind) && dist(p, m.at) <= 6);
      if (!mast) {
        const dir = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(0, i - 1)]));
        const kind = !line.poleHeight && i % 3 === 0 ? 'power' : 'pole';
        // Concrete 35 kV poles on this line use the taller crossarm level of the steel towers.
        const positions = [p, ...[-5, 5, -9, 9, -15, 15].map(q => shift(p, normal(dir), q))];
        const point = positions.find(p => free(p, kind === 'power' ? 2.1 : 0.85));
        if (point) mast = add({ id: `${line.id}-${i}`, at: point, kind, height: line.poleHeight ?? (kind === 'power' ? 22 : 18.5) });
      }
      if (mast && chain.at(-1) !== mast) chain.push(mast);
    }
    if (chain.length > 1) drawLine(mesh, chain, at);
  }
  const lights = masts.filter(m => m.kind === 'floodlight');
  // A mast visible just south of the office sightline on photo 055.
  const officePark = [[209, -226], [205, -222], [208, -216]];
  const visibleLight = officePark.find(p => free(p, 3.4) && lights.every(m => dist(m.at, p) >= 115));
  if (visibleLight) lights.push(add({ id: 'office-park-light', at: visibleLight, kind: 'floodlight', height: 25.5 }));
  for (const { id, line } of [...tracks].sort((a, b) => b.line.length - a.line.length)) {
    if (line.length < 125) continue;
    const seed = random(id);
    for (let s = 25 + seed() * 83; s < line.length - 10; s += 149 + 34 * seed()) {
      const side = seed() > 0.5 ? 1 : -1;
      for (const q of [16 * side, -16 * side, 24 * side, -24 * side, 39 * side, -39 * side]) {
        const p = plan(line.point(s, q));
        if (!free(p, 3.4) || digitized(p) || lights.some(m => dist(m.at, p) < 128)) continue;
        lights.push(add({ id: `yard-light-${id}-${Math.round(s)}`, at: p, kind: 'floodlight', height: 25.6 + seed() * 8.6 }));
        break;
      }
    }
  }
}

export function plantSite(plant, site, at, roads, { Triangles, scene, material, standingHalls = new Map(), railDeck }) {
  const fence = plant.ground?.polygon;
  if (!fence?.length) return undefined;
  const crossings = crossingScenes.get(scene);
  const tracks = crossings?.tracks ?? railRoutes(site, roads ?? [], fence, at, railDeck);
  const corridors = new ExtentIndex();
  for (const route of tracks) addCorridor(corridors, route.points, route.narrow ? 1.42 : 1.92, 'rail', route);
  if (site.managedNetworks) {
    for (const spec of site.paved ?? []) {
      if (spec.points?.length > 1) addCorridor(corridors, spec.points, (spec.width ?? 5.7) / 2,
        spec.kind === 'path' ? 'footway' : 'road');
    }
  } else {
    for (const points of Object.values(shops.rail?.spurs ?? {})) addCorridor(corridors, points, 1.92, 'rail');
    for (const [kind, width, , bridge, , flat] of roads ?? []) {
      if (bridge || kind === 'rail' || kind === 'path') continue;
      for (const points of splitPlantRails(flatPairs(flat), fence)) addCorridor(corridors, points, width / 2, 'road');
    }
  }
  const { footprints, halls } = occupiedPlant(plant, standingHalls);
  const mesh = meshes(Triangles, scene, material, at, site.managedNetworks ? 350 : NEAR);
  for (const spec of site.surface ?? []) drawSurface(mesh, spec, at);
  // Storehouse hardstandings stop short of the running tracks and roads.
  for (const [polygon, band, course, hex, height] of courts.pads) {
    const color=new THREE.Color(hex);
    mesh.far(centre(polygon),b=>drape(b,polygon,at,height,color,5,[band,course]),true);
  }
  for (const ring of site.vegetation?.verges ?? []) {
    const p = centre(ring);
    const turf = new THREE.Color('#6c744a').multiplyScalar(.87 + random(p.join(','))() * .14);
    mesh.far(p,batch => drape(batch,ring,at,.082,turf,5),true);
  }
  const buildings = [], vessels = [], paving = [];
  const addBuilding = spec => {
    if (spec.corners?.length !== 4 || !freeFootprint(spec.corners, fence, footprints, corridors)) return false;
    addFootprint(footprints, spec.corners);
    buildings.push(spec);
    return true;
  };
  for (const spec of site.buildings ?? []) addBuilding(spec);
  for (const spec of site.round ?? []) {
    const polygon = rectangle(spec.center, PLANT_AXIS, spec.diameter, spec.diameter);
    if (!freeFootprint(polygon, fence, footprints, corridors)) continue;
    addFootprint(footprints, polygon);
    vessels.push(spec);
  }
  const addPaving = (points, width, kind, id) => {
    if (points.length < 2) return;
    if (!site.managedNetworks && kind !== 'path') addCorridor(corridors, points, width / 2, 'road');
    paving.push({ points, width, kind, id });
  };
  for (const spec of site.paved ?? []) {
    if (spec.points?.length > 1) addPaving(clean(spec.points), spec.width ?? 5.7, spec.kind, spec.id);
    if (spec.polygon?.length >= 3) groundPad(mesh, spec.polygon, at);
  }
  const racks = rackNetwork(plant, site, tracks, fence, footprints, corridors, halls);
  for (const rack of [...(plant.racks ?? []), ...racks]) addCorridor(corridors, rack.points, (rack.width ?? 3.4) / 2, 'rack');
  siteMasts(site, tracks.filter(route => !route.outsidePlant), fence, footprints, corridors, mesh, at);
  if (!site.managedNetworks) supplementalBuildings(site, halls, tracks, fence, footprints, corridors, addBuilding, addPaving);
  for (const route of tracks) {
    drawRail(mesh, route);
    drawRailTerminals(mesh, route);
    drawRailRamp(mesh, route, at, corridors, footprints);
  }
  drawSwitches(mesh, tracks, corridors);
  const junctions = new Map(), branches = [];
  for (const rack of racks) for (const [side,end] of (rack.ends ?? []).entries()) {
    if (end?.kind !== 'tee' && end?.kind !== 'rack') continue;
    const p = rack.points.at(-side), key = p.map(x => x.toFixed(2)).join(',');
    if (!junctions.has(key)) junctions.set(key, []);
    if (!branches.some(b => b.key === key && b.to === rack.id && b.from === end.target))
      branches.push({key, p, from: rack.id, to: end.target, match: end.match, takeoff: end.takeoff});
  }
  for (const rack of racks) drawRack(mesh, rack, at, corridors, footprints, junctions);
  for (const {key,p,from,to,match,takeoff} of branches) {
    const ends = junctions.get(key), outlets = ends.filter(a=>a.rack === to);
    for (const a of ends.filter(v=>v.rack === from)) {
      // Explicit pipe indices keep steam separate from supply and return.
      const b = match ? outlets.find(v=>v.i===match[a.i])
        : outlets.sort((b,c) => Math.abs(b.r-a.r)-Math.abs(c.r-a.r)).shift();
      if (!b || Math.hypot(...a.p.map((x,j)=>x-b.p[j])) < .02) continue;
      const r=Math.min(a.r,b.r);
      let path=[b.p,a.p];
      if (takeoff) {
        // Pull the two taps apart on the parent, rise above the adjacent pipe,
        // then drop onto the branch. Both runs retain their own medium.
        const delta=takeoff[a.i], neighbor=(delta<0 ? b.prev : b.next) ?? b.p;
        const k=Math.min(.95,Math.abs(delta)/Math.max(.01,dist(plan(b.p),plan(neighbor))));
        const tap=b.p.map((v,j)=>lerp(v,neighbor[j],k));
        const y=Math.max(tap[1],a.p[1])+1.23;
        const u=unit(sub(plan(a.p),plan(a.next)));
        path=[tap,point(plan(tap),y),point(shift(plan(a.p),u,.9),y),a.p];
      }
      mesh.far(p,batch=>{
        pipe(batch,path,r,a.metal,10,true);
        if (takeoff) pipe(batch,[lift(path[0],b.r+.07),lift(path[0],b.r+.22)],r+.062,C.steel,10);
      });
    }
  }
  if (site.managedNetworks && plant.furnaces?.length) drawBlastWallFlanges(mesh, at);
  for (const spec of buildings) drawBuilding(mesh, spec, at);
  for (const spec of vessels) drawVessel(mesh, spec, at);
  const profiles = new Map(crossings?.roads.map(profile => [profile.id, profile]));
  for (const road of paving) {
    const profile = profiles.get(road.id);
    if (!profile) {
      groundRoad(mesh, road.points, road.width, at, road.kind, road.id);
      continue;
    }
    const { axis, sections } = profile;
    const rest = (from, to) => {
      if (to - from < 0.001) return;
      let s = 0;
      const points = profile.points.filter((p, i, all) => {
        if (i) s += dist(p, all[i - 1]);
        return from < s && s < to;
      });
      groundRoad(mesh, clean([plan(axis.point(from)), ...points, plan(axis.point(to))]), road.width, at, road.kind, road.id, from);
    };
    let start = 0;
    for (const section of sections) {
      rest(start, section.from);
      mesh.far(plan(axis.point((section.from + section.to) / 2)), batch => drawCrossingRoad(batch, profile, section), true);
      start = section.to;
    }
    rest(start, axis.length);
  }
  if (site.managedNetworks) {
    if (!crossings) drawRoadCrossings(mesh, paving, tracks, site.roadCrossings ?? [], at);
    drawRoadGates(mesh, site.roadGates ?? [], at);
    crossingFurniture(mesh, site, at);
    drawVerge(mesh, site, at, profiles);
  }
  if (!crossings) drawRailCrossingsOutsidePlant(mesh, tracks, roads, at);
  fillYards(site, mesh, fence, footprints, corridors, at);
  rollingStock(mesh, site, tracks.filter(route => !route.outsidePlant), at, footprints);
  return mesh.finish();
}
