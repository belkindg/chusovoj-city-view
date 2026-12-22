import { openBay } from './plant_bay_plan.js';
import { joinMeltWalls } from './plant_melt_plan.js';
import { millCrane, foundryGable, foundryWing, workshopDetails, repairFront } from './plant_workshops.js';
import { metric, cladding } from './plant_finish.js';
import * as THREE from 'three';
import { transformer } from './plant_power.js';
import { pipe, beam, disc, shell, truss } from './plant.js';
import { laidTrack, track } from './plant_shops.js';
import { conveyorSpan } from './plant_conveyors.js';
import settings from './plant_halls.json';

const AUXILIARY_WAYS = new Set(settings.auxiliaryWays);
const EPSILON = 1e-5;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
const lerp = (a, b, t) => a + (b - a) * t;
const color = value => new THREE.Color(value);

export function hallDetails(Triangles, scene, material, name = 'Plant hall details', castShadow = false) {
  const cells = new Map(), size = 144, range = 350;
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
          cell.mesh.castShadow = castShadow;
          cell.draw = [];
          scene.add(cell.mesh);
        }
        if (cell.mesh) cell.mesh.visible = visible;
      }
    },
  };
}

function buildingRandom(id) {
  let state = 2166136261;
  for (const letter of String(id)) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function measureRing(ring) {
  let twiceArea = 0, x = 0, z = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j], b = ring[i], cross = a[0] * b[1] - b[0] * a[1];
    twiceArea += cross;
    x += (a[0] + b[0]) * cross;
    z += (a[1] + b[1]) * cross;
  }
  return { area: twiceArea / 2, centre: [x / (3 * twiceArea), z / (3 * twiceArea)] };
}

function footprintCentre(rings) {
  let total = 0, x = 0, z = 0;
  for (let i = 0; i < rings.length; i++) {
    const { area, centre } = measureRing(rings[i]);
    if (Math.abs(area) < EPSILON) continue;
    const weight = Math.abs(area) * (i ? -1 : 1);
    total += weight;
    x += centre[0] * weight;
    z += centre[1] * weight;
  }
  return total > EPSILON ? { area: total, centre: [x / total, z / total] } : null;
}

export function selectPlantHalls(buildings, fence, { pairs, inside, distanceToEdge }) {
  // Key by building record because one OSM way can yield multiple scene polygons.
  const selected = new Map();
  if (!fence?.length) return selected;
  for (const building of buildings) {
    const [kind, mappedHeight, flatRings, id] = building;
    const profile = settings.ways[id];
    if (kind !== 'works' && kind !== 'industrial' && !AUXILIARY_WAYS.has(String(id)) && !profile) continue;
    const rings = profile?.historicRing ? [profile.historicRing] : flatRings.map(pairs);
    const footprint = footprintCentre(rings);
    if (!footprint) continue;
    const [x, z] = footprint.centre;
    const nearFence = inside(x, z, fence) || fence.some((a, i) =>
      distanceToEdge(x, z, a, fence[(i + 1) % fence.length])[0] <= 30);
    if (nearFence || profile?.outsideFence) selected.set(building, { rings, id, mappedHeight, kind, overhead: !!profile?.overhead, walkRings: profile?.walkRings, ...footprint });
  }
  return selected;
}

function compassAxis(angle) {
  const radians = angle * Math.PI / 180;
  return [Math.sin(radians), -Math.cos(radians)];
}

function localFrame([x, z], [ux, uz]) {
  return {
    toLocal: ([a, b]) => [(a - x) * ux + (b - z) * uz, (b - z) * ux - (a - x) * uz],
    point: (s, q, y) => [x + ux * s - uz * q, y, z + uz * s + ux * q],
  };
}

function localBounds(ring) {
  const s = ring.map(p => p[0]), q = ring.map(p => p[1]);
  return [Math.min(...s), Math.max(...s), Math.min(...q), Math.max(...q)];
}

function buildingAxis(ring, centre) {
  // Weight orthogonal wall directions together, then pick the longer of the two axes.
  let east = 0, north = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
    const phase = 4 * Math.atan2(dz, dx);
    east += length * Math.cos(phase);
    north += length * Math.sin(phase);
  }
  const angle = Math.atan2(north, east) / 4, axis = [Math.cos(angle), Math.sin(angle)];
  const { toLocal } = localFrame(centre, axis);
  const [s0, s1, q0, q1] = localBounds(ring.map(toLocal));
  return s1 - s0 >= q1 - q0 ? axis : [-axis[1], axis[0]];
}

function roofShape(h, [s0, s1, q0, q1], eave) {
  const length = s1 - s0, width = q1 - q0;
  const type = h.roof ?? 'gable';
  const ridgeRise = h.rise ?? Math.min(3.5, width * 0.06);
  if (type === 'hip') {
    const half = Math.min(length, width) / 2;
    const height = (s, q) => eave + ridgeRise * Math.max(0, Math.min(s - s0, s1 - s, q - q0, q1 - q) / half);
    return { type, ridgeRise, height, eave, slopes: [], steps: [], lanterns: [] };
  }
  const count = h.spans ?? (width >= 43 && length >= 45 && type !== 'shed' ? Math.min(3, Math.round(width / 24)) : 1);
  const weights = Array.isArray(count) ? count : Array.from({ length: count }, () => 1);
  const sum = weights.reduce((total, value) => total + value, 0);
  const monitor = type === 'monitor' || (type === 'gable' && width >= 27 && length >= 39);
  const slopes = [], steps = [], lanterns = [];
  let lowest = Infinity;
  let edge = q0;
  for (const [i, weight] of weights.entries()) {
    const span = width * weight / sum, end = edge + span, mid = edge + span * (h.ridgeAt ?? 0.5);
    const kind = h.spanRoofs?.[i] ?? type;
    const base = eave + (h.spanSteps?.[i] ?? 0);
    const rise = h.rise ?? Math.min(3.5, span * 0.06);
    const peak = base + (kind === 'flat' ? 0 : rise);
    const prior = slopes.at(-1);
    lowest = Math.min(lowest, base);
    if (prior && Math.abs(prior.y1 - base) > EPSILON) steps.push([edge, prior.y1, base]);
    const add = (lo, hi, y0, y1) => slopes.push({ lo, hi, y0, y1, span: i });
    if (kind === 'flat' || kind === 'shed') add(edge, end, base, peak);
    else if (kind === 'vault') {
      const half = span / 2, radius = (half ** 2 + rise ** 2) / (2 * rise);
      const height = t => peak - radius + Math.sqrt(radius ** 2 - ((2 * t - 1) * half) ** 2);
      const divisions = 16;
      for (let j = 0; j < divisions; j++) {
        const a = j / divisions, b = (j + 1) / divisions;
        add(lerp(edge, end, a), lerp(edge, end, b), height(a), height(b));
      }
    } else {
      add(edge, mid, base, peak);
      add(mid, end, peak, base);
    }
    const lanternWidth = h.lanternWidths?.[i] ?? (monitor ? h.monitor?.width ?? Math.min(7.2, span * 0.26) : 0);
    if (lanternWidth > 0) {
      lanterns.push({
        mid, width: Math.min(lanternWidth, span * 0.85),
        top: peak + (h.monitor?.height ?? clamp(span * 0.1, 1.5, 3.2)),
        inset: h.monitor?.inset ?? 6, shape: h.monitor?.shape ?? (i % 2 ? 'm' : 'p'),
      });
    }
    edge = end;
  }
  const height = (_, q) => slopeY(slopes.find(slope => q <= slope.hi) ?? slopes.at(-1), q);
  return { type, height, eave: lowest, slopes, steps, lanterns };
}

const slopeY = ({ lo, hi, y0, y1 }, q) => lerp(y0, y1, clamp((q - lo) / (hi - lo), 0, 1));

function clipAcross(points, q, direction) {
  const clipped = [];
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[j], b = points[i];
    const sideA = direction * (a[1] - q), sideB = direction * (b[1] - q);
    if (sideA * sideB < 0) clipped.push([lerp(a[0], b[0], (q - a[1]) / (b[1] - a[1])), q]);
    if (sideB >= 0) clipped.push(b);
  }
  return clipped;
}

function roofCover(batch, hall) {
  const { roof, point, rings, bounds, eave, palette } = hall;
  if (roof.type === 'hip') {
    const [s0, s1, q0, q1] = bounds, half = Math.min(s1 - s0, q1 - q0) / 2;
    const long = s1 - s0 >= q1 - q0, sMid = (s0 + s1) / 2, qMid = (q0 + q1) / 2;
    const a = point(s0, q0, eave), b = point(s1, q0, eave);
    const c = point(s1, q1, eave), d = point(s0, q1, eave);
    const r0 = point(long ? s0 + half : sMid, long ? qMid : q0 + half, eave + roof.ridgeRise);
    const r1 = point(long ? s1 - half : sMid, long ? qMid : q1 - half, eave + roof.ridgeRise);
    if (Math.abs((s1 - s0) - (q1 - q0)) < EPSILON) {
      for (const [from, to] of [[a, d], [d, c], [c, b], [b, a]]) batch.face(from, to, r0, palette.roof);
      return;
    }
    if (long) {
      batch.face(a, d, r0, palette.roof);
      batch.face(b, r1, c, palette.roof);
      batch.quad(a, r0, r1, b, palette.roofLight);
      batch.quad(r0, d, c, r1, palette.roofDark);
    } else {
      batch.face(a, r0, b, palette.roof);
      batch.face(c, r1, d, palette.roof);
      batch.quad(a, d, r1, r0, palette.roofLight);
      batch.quad(b, r0, r1, c, palette.roofDark);
    }
    return;
  }
  const vectors = rings.map(ring => ring.map(([s, q]) => new THREE.Vector2(s, q)));
  const faces = THREE.ShapeUtils.triangulateShape(vectors[0], vectors.slice(1));
  const vertices = vectors.flat().map(({ x, y }) => [x, y]);
  for (const slope of roof.slopes) {
    const { lo, hi, y0, y1, span } = slope;
    const base = palette.spans[span] ?? palette.roof;
    const fill = base.clone().multiplyScalar(y1 === y0 ? 1 : y1 > y0 ? 1.13 : 0.88);
    const onSlope = ([s, q]) => point(s, q, slopeY(slope, q));
    for (const face of faces) {
      const strip = clipAcross(clipAcross(face.map(index => vertices[index]), lo, 1), hi, -1);
      for (let k = 2; k < strip.length; k++) {
        const [a, b, c] = [strip[0], strip[k - 1], strip[k]];
        const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (Math.abs(cross) < EPSILON) continue;
        const corners=cross>0?[a,c,b]:[a,b,c];
        batch.face(...corners.map(onSlope), fill, corners.map(v=>metric('roof',v[0],v[1])));
      }
    }
  }
  for (const [q, y0, y1] of roof.steps) {
    for (const [s0, s1] of fullWidthRuns(rings, q - 0.01, q + 0.01)) {
      batch.quad(point(s0, q, y0), point(s1, q, y0), point(s1, q, y1), point(s0, q, y1), palette.columnShade);
    }
  }
}

function intervalsAt(rings, q) {
  const hits = [];
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j], b = ring[i];
      if ((a[1] > q) !== (b[1] > q)) hits.push(lerp(a[0], b[0], (q - a[1]) / (b[1] - a[1])));
    }
  }
  hits.sort((a, b) => a - b);
  const intervals = [];
  for (let i = 1; i < hits.length; i += 2) {
    if (hits[i] - hits[i - 1] > EPSILON) intervals.push([hits[i - 1], hits[i]]);
  }
  return intervals;
}

function fullWidthRuns(rings, lo, hi) {
  // Intersect usable runs at both sides and either side of every silhouette break.
  // Between breaks the endpoints move linearly. This also excludes courtyard holes.
  const sections = [hi];
  for (const ring of rings) {
    for (const [, q] of ring) {
      if (q > lo && q < hi) sections.push(Math.max(lo, q - EPSILON), Math.min(hi, q + EPSILON));
    }
  }
  let runs = intervalsAt(rings, lo);
  for (const q of sections) {
    const overlap = [];
    for (const [a, b] of intervalsAt(rings, q)) {
      for (const [s0, s1] of runs) {
        const start = Math.max(a, s0), end = Math.min(b, s1);
        if (end - start > EPSILON) overlap.push([start, end]);
      }
    }
    runs = overlap;
    if (!runs.length) break;
  }
  return runs;
}

function hipRoofRibs(hall) {
  const { bounds: [s0, s1, q0, q1], point, roof, palette, detail } = hall;
  if (s1 - s0 < q1 - q0) return;
  const half = (q1 - q0) / 2;
  const crest = palette.roof.clone().multiplyScalar(1.16), trough = palette.roof.clone().multiplyScalar(0.86);
  detail(point((s0 + s1) / 2, (q0 + q1) / 2, roof.eave), batch => {
    const onRoof = (s, q, h = 0.013) => point(s, q, roof.height(s, q) + h);
    for (let s = s0 + 0.8; s < s1 - 0.7; s += 0.65) {
      const run = Math.min(half, s - s0, s1 - s) - 0.12;
      for (const [a, b] of [[q0 + 0.08, q0 + run], [q1 - run, q1 - 0.08]]) {
        batch.quad(onRoof(s - 0.065, a), onRoof(s - 0.065, b), onRoof(s, b, 0.052), onRoof(s, a, 0.052), crest);
        batch.quad(onRoof(s, a, 0.052), onRoof(s, b, 0.052), onRoof(s + 0.066, b), onRoof(s + 0.066, a), trough);
      }
    }
  });
}

function roofSeams(batch, hall) {
  const { roof, point, rings, palette, area, detail } = hall;
  if (area < 85) return;
  if (roof.type === 'hip') {
    hipRoofRibs(hall);
    return;
  }
  const random = buildingRandom(hall.spec.id + ':roof');
  for (const slope of roof.slopes) {
    const { lo, hi, y0, y1, span } = slope;
    const baseColor = palette.spans[span] ?? palette.roof;
    const top = (s, q, lift = 0.032) => point(s, q, slopeY(slope, q) + lift);
    const patch = (target, s0, s1, q0, q1, fill) =>
      target.quad(top(s0, q0), top(s0, q1), top(s1, q1), top(s1, q0), fill);
    for (const fraction of hall.spec.roofJoints ?? []) {
      const s = lerp(hall.bounds[0], hall.bounds[1], fraction);
      for (const [start, end] of fullWidthRuns(rings, lo + 0.01, hi - 0.01)) {
        if (s - 0.25 > start && s + 0.25 < end) {
          patch(batch, s - 0.25, s + 0.25, lo, hi, baseColor.clone().multiplyScalar(0.56));
        }
      }
    }
    const peaked = y0 !== y1;
    if (peaked && roof.type !== 'vault') {
      const crest = y1 > y0 ? hi : lo;
      const q0 = Math.max(lo + 0.02, crest - 0.15), q1 = Math.min(hi - 0.02, crest + 0.15);
      if (q1 > q0) for (const [a, b] of fullWidthRuns(rings, q0, q1)) patch(batch, a + 0.02, b - 0.02, q0, q1, palette.ridge);
    }
    if (hi - lo < 1.5) continue;
    const q0 = lo + 0.21, q1 = hi - 0.21;
    for (const [s0, s1] of fullWidthRuns(rings, q0, q1)) {
      const length = s1 - s0;
      if (length < 3) continue;
      const stride = peaked ? (hall.spec.name ? 1.12 : 1.39) : 5.45;
      const segment = Math.min(110, 65 * stride);
      const shade = baseColor.clone().multiplyScalar(0.78), highlight = baseColor.clone().multiplyScalar(1.24);
      for (let start = s0 + 0.31; start < s1 - 0.4; start += segment) {
        const end = Math.min(s1 - 0.4, start + segment);
        detail(top((start + end) / 2, (q0 + q1) / 2), detailBatch => {
          for (let s = start; s < end; s += stride) {
            const ridge = peaked ? 0.085 : 0.037;
            detailBatch.quad(top(s - 0.075, q0, 0.012), top(s - 0.075, q1, 0.012), top(s, q1, ridge), top(s, q0, ridge), highlight);
            detailBatch.quad(top(s, q0, ridge), top(s, q1, ridge), top(s + 0.078, q1, 0.012), top(s + 0.078, q0, 0.012), shade);
          }
        });
      }
      for (let s = s0 + 6 + random() * 12; s < s1 - 2; s += 13 + random() * 22) {
        const width = 0.34 + random() * 1.7;
        const fill = baseColor.clone().multiplyScalar(random() < 0.62 ? 1.22 : 0.76);
        patch(batch, s, Math.min(s1 - 0.08, s + width), q0, q1, fill);
      }
    }
  }
}

function glaze(batch, at, start, end, low, high, palette, random, offset, damage, detail, format = 'steel') {
  const width = end - start, height = high - low;
  if (width < 0.4 || height < 0.32) return;
  const columns = format === 'sash' || format === 'transom' ? 2 : Math.max(1, Math.round(width / (format === 'office' ? 0.86 : 1.13)));
  const rows = format === 'office' ? 1 : clamp(Math.round(height / 0.82), 1, 4);
  wallPanel(batch, at, start - 0.072, end + 0.072, low - 0.07, high + 0.07, palette.reveal, offset - 0.012);
  wallPanel(batch, at, start, end, low, high, palette.frame, offset);
  const dx = width / columns, dy = height / rows;
  const muntin = format === 'office' ? 0.061 : 0.042, glassOffset = offset + 0.010;
  const glassPanes = [palette.darkGlass, palette.glass, palette.glass, palette.lightGlass];
  const infill = random() < damage * 1.4;
  const seed = random();
  for (let i = 0; i < columns; i++) {
    const x0 = start + i * dx + muntin, x1 = x0 + dx - 2 * muntin;
    const y0=low+muntin, y1=high-muntin;
    batch.quad(at(x0,y0,glassOffset),at(x1,y0,glassOffset),at(x1,y1,glassOffset),at(x0,y1,glassOffset),
      infill && i===0 ? palette.board : glassPanes[Math.floor(random()*4)], cladding('glass',x0,x1,y0,y1));
  }
  if (!detail) return;
  detail(at((start + end) / 2, low), detailBatch => {
    const panes = buildingRandom(seed), front = glassOffset + 0.012;
    if (format === 'transom') {
      wallPanel(detailBatch, at, start + dx, end, high - 0.34, high - 0.28, palette.frame, front);
      return;
    }
    for (let j = 1; j < rows; j++) {
      wallPanel(detailBatch, at, start, end, low + j * dy - muntin, low + j * dy + muntin, palette.frame, front);
    }
    for (let i = 0; i < columns; i++) {
      const x0 = start + i * dx + muntin, x1 = x0 + dx - 2 * muntin;
      for (let j = 0; j < rows; j++) {
        const y0 = low + j * dy + muntin, y1 = y0 + dy - 2 * muntin, value = panes();
        if (value < damage * 0.22) {
          wallPanel(detailBatch, at, x0, x1, y0, y1, palette.void, front);
          detailBatch.face(at(x0, y0, front + 0.009), at(x1, y0, front + 0.009),
            at(lerp(x0, x1, 0.36), lerp(y0, y1, 0.46), front + 0.009), palette.glass);
        } else if (value < damage * 1.4) {
          wallPanel(detailBatch, at, x0, x1, y0, y1, value < damage * 0.8 ? palette.board : palette.paintGlass, front);
        } else if (j > 0 && value > 0.59 || format === 'office' && i === 0 && value > 0.62) {
          wallPanel(detailBatch, at, x0, x1, y0, y1, glassPanes[Math.floor(value * 4)], front);
        }
      }
    }
  });
}

function roofLanterns(batch, hall) {
  const { point, roof, rings, palette, random, detail, spec } = hall;
  const glass = { ...palette, frame: color('#787970'), glass: color('#4d6366'), lightGlass: color('#778586') };
  const [minS, maxS] = hall.bounds;
  const gaps = spec.monitor?.gaps ?? [];
  const lengths = [0, ...gaps.flat(), 1].map(t => lerp(minS, maxS, t));
  const kept = Array.from({ length: gaps.length + 1 }, (_, i) => [lengths[2 * i], lengths[2 * i + 1]]);
  for (const { mid, width, top, inset, shape } of roof.lanterns) {
    const lo = mid - width / 2, hi = mid + width / 2, overhang = 0.17;
    const runs = fullWidthRuns(rings, lo - overhang, hi + overhang);
    const sections = gaps.length ? runs.flatMap(([start, end]) => kept.map(([a, b]) =>
      [Math.max(start, a), Math.min(end, b)])) : runs;
    for (const [start, end] of sections) {
      const margin = Math.min(inset, (end - start) * 0.17);
      const s0 = start + margin, s1 = end - margin;
      if (s1 - s0 < Math.max(10, width * 2)) continue;
      const base = roof.height(s0, lo) - 0.04;
      if (shape === 'hipped-vent') {
        // Two sloping cheek sheets and a narrower shallow gable. In the
        // winter photo a dark continuous vent is visible below each pitch.
        const seat=top-1.28, stop=top-.12, c=palette.cap, seam=color('#573c34');
        for(const [q,side] of [[lo,1],[hi,-1]]){
          const a=q+side*1.39, b=q-side*.13;
          batch.quad(point(s0,q,base),point(s1,q,base),point(s1,q,seat),point(s0,q,seat),palette.void);
          batch.quad(point(s0,b,seat),point(s1,b,seat),point(s1,a,stop),point(s0,a,stop),c,cladding('roof',s0,s1,0,2.04));
          batch.quad(point(s0,a,stop),point(s1,a,stop),point(s1,mid,top+.22),point(s0,mid,top+.22),palette.capLight,cladding('roof',s0,s1,0,2.07));
          for(const s of [s0,s1]){
            batch.quad(point(s,q,base),point(s,mid,base),point(s,mid,seat),point(s,q,seat),c);
            batch.quad(point(s,b,seat),point(s,mid,seat),point(s,mid,top+.22),point(s,a,stop),c);
          }
          for(const [k,y] of [[b,seat],[a,stop]])beam(batch,point(s0,k,y),point(s1,k,y),.11,.106,seam);
          for(let x=s0;x<s1-.06;x+=3.16){
            beam(batch,point(x,q,base),point(x,b,seat),.126,.132,seam);
            beam(batch,point(x,b,seat),point(x,a,stop),.068,.068,seam);
          }
        }
        continue;
      }
      for (const [q, side] of [[lo, -1], [hi, 1]]) {
        batch.quad(point(s0, q, base), point(s1, q, base), point(s1, q, top), point(s0, q, top), palette.lantern);
        const at = (s, y, offset) => point(s, q + side * offset, y);
        const count = Math.ceil((s1 - s0) / 12), span = (s1 - s0) / count;
        for (let i = 0; i < count; i++) {
          const left = s0 + span * i, right = left + span;
          const low = top - Math.min(2.25, (top - base) * 0.74), high = top - 0.32;
          if (spec.monitor?.louvers === true || i % 5 === 2) {
            wallPanel(batch, at, left + 0.24, right - 0.24, low, high, palette.void, 0.035);
            for (let y = low + 0.09; y < high - 0.08; y += 0.28) {
              wallPanel(batch, at, left + 0.28, right - 0.28, y, y + 0.115, palette.louver, 0.06);
            }
          } else {
            glaze(batch, at, left + 0.29, right - 0.29, low, high, glass, random, 0.045, 0.045, detail);
          }
        }
      }
      const cap = shape === 'm' ? [[lo, 0], [lerp(lo, mid, 0.45), 0.64], [mid, 0.08], [lerp(mid, hi, 0.55), 0.64], [hi, 0]]
        : [[lo, 0], [mid, 0.25], [hi, 0]];
      for (let i = 1; i < cap.length; i++) {
        const [a, y0] = cap[i - 1], [b, y1] = cap[i];
        const left = i === 1 ? a - overhang : a, right = i === cap.length - 1 ? b + overhang : b;
        batch.quad(point(s0 - overhang, left, top + y0), point(s0 - overhang, right, top + y1),
          point(s1 + overhang, right, top + y1), point(s1 + overhang, left, top + y0), y1 > y0 ? palette.capLight : palette.cap,
          [metric('roof',s0,left),metric('roof',s0,right),metric('roof',s1,right),metric('roof',s1,left)]);
        for (const s of [s0, s1]) {
          batch.quad(point(s, a, top - 0.04), point(s, b, top - 0.04), point(s, b, top + y1), point(s, a, top + y0), palette.lantern);
        }
      }
      for (const s of [s0, s1]) {
        batch.quad(point(s, lo, base), point(s, hi, base), point(s, hi, top), point(s, lo, top), palette.lantern);
      }
    }
  }
}

function wallPanel(batch, at, start, end, low, high, fill, offset = 0.025) {
  if (end - start < EPSILON || high - low < EPSILON) return;
  batch.quad(at(start, low, offset), at(end, low, offset), at(end, high, offset), at(start, high, offset), fill);
}

function pilaster(batch, at, start, end, low, high, depth, fill, side) {
  const a = at(start, low, depth), b = at(end, low, depth);
  const c = at(end, high, depth), d = at(start, high, depth);
  batch.quad(a, b, c, d, fill);
  batch.quad(at(start, low, 0), a, d, at(start, high, 0), side);
  batch.quad(b, at(end, low, 0), at(end, high, 0), c, side);
  batch.quad(d, c, at(end, high, 0), at(start, high, 0), fill);
}

function gate(batch, hall, at, door) {
  const { middle: mid, left, right, bottom, top, rail, open } = door;
  const { palette } = hall, width = right - left;
  const jamb = rail ? 0.38 : 0.26, projection = rail ? 0.46 : 0.29;
  const frame = door.frame ? color(door.frame) : palette.column;
  const frameShade = door.frame ? frame.clone().multiplyScalar(0.66) : palette.columnShade;
  pilaster(batch, at, left - jamb, left, bottom, top, projection, frame, frameShade);
  pilaster(batch, at, right, right + jamb, bottom, top, projection, frame, frameShade);
  beam(batch, at(left - jamb, top, projection / 2), at(right + jamb, top, projection / 2),
    projection, 0.36, frame);
  if (door.craneBay) return;
  const stall=door.rail && door.side==='s-' &&
    (hall.spec.id==='depot-north' || hall.spec.id==='depot-link');
  const recess = door.interior ? 0.32 : open > 0 ? (rail ? stall?15.6:5.4 : 2.4) : 0.15;
  const back = -recess;
  if (!door.interior) wallPanel(batch, at, left - 0.02, right + 0.02, bottom - 0.16, top + 0.02, palette.void, back);
  for (const x of [left, right]) {
    batch.quad(at(x, bottom - 0.14, back), at(x, bottom - 0.14), at(x, top), at(x, top, back), stall?palette.void:palette.columnShade);
  }
  batch.quad(at(left, top, back), at(right, top, back), at(right, top), at(left, top), palette.void);
  const paint = door.color ? color(door.color) : palette.gate;
  const leaf = width * (1 - open) / 2;
  for (const [a, b] of [[left + 0.035, left + leaf - 0.032], [right - leaf + 0.032, right - 0.035]]) {
    wallPanel(batch, at, a, b, bottom + 0.065, top - 0.16, paint, 0.068);
    for (let x = a + 0.27; x < b - 0.09; x += 0.48) {
      wallPanel(batch, at, x, x + 0.064, bottom + 0.098, top - 0.20, palette.gateRib, 0.085);
    }
    wallPanel(batch, at, a, b, bottom + 0.27, bottom + 0.39, palette.gateRib, 0.091);
  }
  const shelter = door.canopyColor ? { ...palette, roof: color(door.canopyColor), eave: color(door.canopyColor).multiplyScalar(0.78) }
    : palette;
  if (door.canopy) doorCanopy(batch, at, mid, width + 0.95, top + 0.46, door.canopy, shelter, door.canopyRise);
  if (!rail || !hall.ground || door.reach === 0) return;
  const reach = door.reach ?? 12, inside = Math.min(5.1, recess * 0.95);
  const steps = Math.ceil((reach + inside) / 3);
  const route = Array.from({ length: steps + 1 }, (_, i) => {
    const [x, , z] = at(mid, 0, lerp(-inside, reach, i / steps));
    return [x, z];
  });
  const line = track(route, hall.ground);
  if (line) laidTrack(batch, line, true);
}

function doorCanopy(batch, at, mid, width, bottom, depth, palette, rise) {
  const front = Math.max(0.65, depth), left = mid - width / 2, right = mid + width / 2;
  if (rise) {
    const height = t => bottom + rise * Math.sin(Math.PI * t);
    for (let i = 0; i < 12; i++) {
      const a = i / 12, b = (i + 1) / 12, x = lerp(left, right, a), y = lerp(left, right, b);
      const low = height(a), high = height(b);
      batch.quad(at(x, low, 0.02), at(y, high, 0.02), at(y, high, front), at(x, low, front), palette.roof);
      batch.quad(at(x, low - 0.13, front), at(y, high - 0.13, front), at(y, high, front), at(x, low, front), palette.eave);
    }
    for (const u of [left, right]) beam(batch, at(u, bottom, 0.06), at(u, bottom, front), 0.066, 0.07, palette.drain);
    return;
  }
  const top = bottom + 0.22;
  batch.quad(at(left, top + 0.23, 0.04), at(right, top + 0.23, 0.04), at(right, top, front), at(left, top, front), palette.roof);
  batch.quad(at(left, bottom + 0.23, 0.04), at(right, bottom + 0.23, 0.04), at(right, bottom, front), at(left, bottom, front), palette.columnShade);
  wallPanel(batch, at, left, right, bottom, top, palette.eave, front);
  for (const u of [left + 0.2, right - 0.2]) {
    beam(batch, at(u, bottom - 0.69, 0.05), at(u, bottom, front - 0.09), 0.075, 0.075, palette.drain);
  }
}

// Stencilled plant signs, drawn in the same vertex-colour batch as the wall.
const signLetters = {
  'Ё': [10, 0, 31, 16, 30, 16, 31], 'Ф': [4, 14, 21, 21, 14, 4, 4],
  'А': [14, 17, 17, 31, 17, 17, 17], 'Д': [6, 10, 10, 10, 10, 31, 17],
  'Е': [31, 16, 16, 30, 16, 16, 31], 'З': [30, 1, 1, 14, 1, 1, 30],
  'Й': [10, 4, 17, 19, 21, 25, 17], 'К': [17, 18, 20, 24, 20, 18, 17],
  'М': [17, 27, 21, 21, 17, 17, 17], 'Н': [17, 17, 17, 31, 17, 17, 17],
  'О': [14, 17, 17, 17, 17, 17, 14], 'П': [31, 17, 17, 17, 17, 17, 17],
  'Р': [30, 17, 17, 30, 16, 16, 16], 'С': [14, 17, 16, 16, 16, 17, 14],
  'Т': [31, 4, 4, 4, 4, 4, 4], 'Х': [17, 17, 10, 4, 10, 17, 17],
  'В': [30, 17, 17, 30, 17, 17, 30], 'Г': [31, 16, 16, 16, 16, 16, 16], 'И': [17, 17, 19, 21, 25, 17, 17],
  'Л': [7, 9, 9, 9, 9, 9, 17], 'У': [17, 17, 17, 15, 1, 1, 14],
  'Ц': [18, 18, 18, 18, 18, 31, 1], 'Ч': [17, 17, 17, 15, 1, 1, 1],
  'Ы': [17, 17, 17, 29, 21, 21, 29], 'Б': [31, 16, 16, 30, 17, 17, 30], 'Я': [15, 17, 17, 15, 5, 9, 17],
  'Ш': [21, 21, 21, 21, 21, 21, 31], 'Ь': [16, 16, 16, 30, 17, 17, 30], 'Ъ': [24, 8, 8, 14, 9, 9, 14],
  '6': [14, 16, 16, 30, 17, 17, 14], '№': [18, 26, 22, 22, 18, 18, 19],
  '7': [31, 1, 2, 4, 8, 8, 8], '8': [14, 17, 17, 14, 17, 17, 14],
  'Ю': [18, 21, 21, 29, 21, 21, 18], 'Э': [14, 17, 1, 15, 1, 17, 14],
  'Щ': [21, 21, 21, 21, 21, 31, 1], 'Ж': [21, 21, 14, 4, 14, 21, 21],
  '/': [1, 1, 2, 4, 8, 16, 16], '.': [0, 0, 0, 0, 0, 0, 4],
  '4': [2, 6, 10, 18, 31, 2, 2], ',': [0, 0, 0, 0, 0, 4, 8],
  'S': [15, 16, 16, 14, 1, 1, 30], 'T': [31, 4, 4, 4, 4, 4, 4],
  'O': [14, 17, 17, 17, 17, 17, 14], 'P': [30, 17, 17, 30, 16, 16, 16],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [30, 1, 1, 14, 1, 1, 30], '9': [14, 17, 17, 15, 1, 1, 14],
  '5': [31, 16, 16, 30, 1, 17, 14], '-': [0, 0, 0, 31, 0, 0, 0],
};

function wallSign(batch, edge, bottom, { at, text, width, height = 0.72, board = '#c4bcaa', ink = '#463f37' }) {
  const mid = at * edge.length;
  const [x, , z] = edge.at(mid, 0), [a, , b] = edge.at(mid + 1, 0), [u, , v] = edge.at(mid, 0, 1);
  const direction = (a - x) * (v - z) - (b - z) * (u - x) < 0 ? -1 : 1;
  const front = (s, y, depth) => edge.at(mid + direction * s, y, depth);
  const unit = Math.min(height / 7, (width - 0.45) / (text.length * 6 - 1));
  wallPanel(batch, front, -width / 2, width / 2, bottom - 0.12, bottom + unit * 7 + 0.14, color(board), 0.19);
  wallText(batch, (s, y) => front(s, y + bottom, 0.215), text, unit, color(ink));
}

export function wallText(batch, at, text, unit, paint) {
  const left = -unit * (text.length * 6 - 1) / 2;
  for (const [i, letter] of Array.from(text).entries()) {
    const strokes = signLetters[letter];
    if (!strokes) continue;
    for (const [row, mask] of strokes.entries()) {
      const y = (6 - row) * unit;
      for (let column = 0; column < 5;) {
        if (!(mask & (16 >> column))) {
          column++;
          continue;
        }
        const start = column++;
        while (column < 5 && (mask & (16 >> column))) column++;
        wallPanel(batch, at, left + (i * 6 + start) * unit, left + (i * 6 + column) * unit,
          y, y + unit, paint, 0);
      }
    }
  }
}

function fireLadder(batch, at, u, bottom, top, palette) {
  const offset = 0.47, half = 0.29;
  for (const s of [u - half, u + half]) {
    beam(batch, at(s, bottom, offset), at(s, top + 0.9, offset), 0.088, 0.088, palette.drain);
    for (let y = bottom + 0.32; y < top; y += 2.8) {
      beam(batch, at(s, y, 0.035), at(s, y, offset), 0.079, 0.069, palette.columnShade);
    }
  }
  for (let y = bottom + 0.18; y < top + 0.30; y += 0.38) {
    wallPanel(batch, at, u - half, u + half, y - 0.033, y + 0.033, palette.drain, offset);
    batch.quad(at(u - half, y, offset - 0.027), at(u - half, y, offset + 0.027),
      at(u + half, y, offset + 0.027), at(u + half, y, offset - 0.027), palette.drain);
  }
  if (top - bottom < 7.6) return;
  const cage = [[-0.30, 0.47], [-0.41, 0.62], [-0.29, 0.92], [0.29, 0.92], [0.41, 0.62], [0.30, 0.47]];
  const first = bottom + 2.15, last = top + 0.42;
  for (const [s, off] of cage.slice(2, 4)) {
    beam(batch, at(u + s, first, off), at(u + s, last, off), 0.054, 0.051, palette.drain);
  }
  for (let y = first; y <= last; y += 1.65) {
    for (let i = 1; i < cage.length; i++) {
      const [a, aOff] = cage[i - 1], [b, bOff] = cage[i];
      batch.quad(at(u + a, y - 0.031, aOff), at(u + b, y - 0.031, bOff),
        at(u + b, y + 0.031, bOff), at(u + a, y + 0.031, aOff), palette.drain);
    }
  }
}

function roofEdge(batch, hall, a, b, at, length, gutter) {
  const { eave, roof, palette } = hall;
  const cuts = [0, 1];
  if (Math.abs(b[1] - a[1]) > EPSILON) {
    for (const { hi } of roof.slopes) {
      const t = (hi - a[1]) / (b[1] - a[1]);
      if (t > EPSILON && t < 1 - EPSILON) cuts.push(t);
    }
  }
  cuts.sort((x, y) => x - y);
  for (let i = 1; i < cuts.length; i++) {
    const t0 = cuts[i - 1], t1 = cuts[i], start = length * t0, end = length * t1;
    const mid = lerp(a[1], b[1], (t0 + t1) / 2);
    const slope = roof.slopes.find(section => mid <= section.hi + EPSILON) ?? roof.slopes.at(-1);
    const low = t => slope ? slopeY(slope, lerp(a[1], b[1], t)) : roof.height(lerp(a[0], b[0], t), lerp(a[1], b[1], t));
    const y0 = low(t0), y1 = low(t1);
    if (Math.max(y0, y1) - eave > EPSILON) {
      batch.quad(at(start, eave, 0), at(end, eave, 0), at(end, y1, 0), at(start, y0, 0), palette.gable,
        cladding(hall.material,start,end,eave-hall.datum,y1-hall.datum,eave-hall.datum,y0-hall.datum));
    }
    const fat = gutter ? 0.26 : 0.15, drop = gutter ? 0.34 : 0.23, raise = hall.spec.parapet ?? 0.05;
    batch.quad(at(start, y0 - drop, fat), at(end, y1 - drop, fat), at(end, y1 + raise, fat), at(start, y0 + raise, fat), palette.eave);
    batch.quad(at(start, y0 + raise, -0.18), at(end, y1 + raise, -0.18), at(end, y1 + raise, fat), at(start, y0 + raise, fat), palette.roof);
    if (raise > 0.05) {
      batch.quad(at(start, y0 - 0.02, -0.18), at(end, y1 - 0.02, -0.18), at(end, y1 + raise, -0.18), at(start, y0 + raise, -0.18), palette.eave);
    }
    batch.quad(at(start, y0 - drop, 0), at(end, y1 - drop, 0), at(end, y1 - drop, fat), at(start, y0 - drop, fat), palette.eave);
  }
}

export function wallCladding(batch, hall, at, start, end, low, high, fill, seed) {
  if (end - start < 0.8 || high - low < 0.55) return;
  const { palette, detail, material } = hall;
  if (material === 'sheet' && hall.spec.sheetPitch) {
    detail(at((start + end) / 2, low), near => {
      const shade = fill.clone().multiplyScalar(0.78), crown = fill.clone().multiplyScalar(1.25);
      const pitch = hall.spec.sheetPitch;
      const rib = pitch ? pitch * 0.22 : 0.055, edge = pitch ? pitch * 0.37 : 0.09;
      for (let x = start + (pitch ? pitch * 0.59 : 0.32); x < end - (pitch || 0.2); x += pitch || 0.54) {
        wallPanel(near, at, x, x + rib, low, high, shade, 0.020);
        wallPanel(near, at, x + rib, x + edge, low, high, crown, 0.022);
      }
    });
    return;
  }
  if (material === 'concrete') {
    const pitch = 2.65, first = Math.floor((low - hall.datum) / pitch);
    for (let row = first; hall.datum + row * pitch < high; row++) {
      const y0 = hall.datum + row * pitch, y1 = y0 + pitch;
      if (y1 < high - 0.13) wallPanel(batch, at, start, end, y1, y1 + 0.037, palette.joint, 0.014);
      for (let x = start + (row % 2 ? 2.8 : 3.1); x < end - 0.20; x += 3.15) {
        wallPanel(batch, at, x, x + 0.033, Math.max(y0, low), Math.min(y1, high), palette.joint, 0.014);
      }
    }
    return;
  }
  // Projecting eaves leave a shaded strip. Brick and rib relief is in the
  // surface map, so a 100 m side no longer needs thousands of imitation blocks.
  if (high-low>1 && end-start>1.25) {
    const strip=fill.clone().multiplyScalar(.71);
    wallPanel(batch,at,start,end,high-.19,high,strip,.012);
  }
}

function facadeEdge(point, a, b, outward, court) {
  const ds = b[0] - a[0], dq = b[1] - a[1], length = Math.hypot(ds, dq);
  if (length < EPSILON) return null;
  const ns = dq / length * outward, nq = -ds / length * outward;
  const local = (u, off = 0) => [a[0] + ds * u / length + ns * off, a[1] + dq * u / length + nq * off];
  const at = (u, y, off = 0) => point(...local(u, off), y);
  const side = Math.abs(ns) > Math.abs(nq) ? (ns > 0 ? 's+' : 's-') : (nq > 0 ? 'q+' : 'q-');
  return { a, b, at, local, length, side, court, long: Math.abs(ds) >= length * 0.92,
    gates: [], annexes: [], signs: [], ladders: [], endGlazing: [] };
}

function assignFacadeFeatures(hall, edges) {
  const { spec, eave, datum, area, length, random, rectangular } = hall;
  const place = (features, field) => {
    for (const feature of features) {
      const required = (feature.width ?? feature.length ?? 2) + 1.1;
      const candidates = edges.filter(edge => !edge.court && edge.length >= required && (!feature.side || edge.side === feature.side));
      let edge = candidates.reduce((best, current) => !best || current.length > best.length ? current : best, null);
      let t = feature.at ?? 0.5;
      if (feature.anchor) {
        let distance = Infinity;
        for (const current of candidates) {
          const [x, , z] = current.at(0, 0), [endX, , endZ] = current.at(current.length, 0);
          const dx = feature.anchor[0] - x, dz = feature.anchor[1] - z;
          const fraction = clamp((dx * (endX - x) + dz * (endZ - z)) / current.length ** 2, 0, 1);
          const [cx, , cz] = current.at(fraction * current.length, 0);
          const candidate = (cx - feature.anchor[0]) ** 2 + (cz - feature.anchor[1]) ** 2;
          if (candidate < distance) {
            [edge, t, distance] = [current, fraction, candidate];
          }
        }
      }
      if (edge) edge[field].push({ ...feature, at: clamp(t, required / (2 * edge.length), 1 - required / (2 * edge.length)) });
    }
  };
  const hasWindows = Boolean(spec.windows);
  const height = eave - datum;
  const gates = spec.gates ?? (hasWindows || height < 4.6 || area < 95 ? [] : [{
    side: length > 28 && random() < 0.65 ? 's+' : 'q+', at: 0.30 + random() * 0.42,
    width: area > 450 ? 3.9 : 2.7, height: area > 450 ? 3.95 : 2.9, open: random() < 0.36 ? 0.72 : 0,
    canopy: area > 450 ? 1.0 : 0,
  }, ...(area > 450 && random() < 0.60 ? [{
    side: 'q-', at: 0.17 + random() * 0.5, width: 1.22, height: 2.24, canopy: 0.85,
  }] : [])]);
  const ladders = spec.ladders ?? (area > 260 && height > 6.8 && !hasWindows ? [{
    side: length > 42 && random() < 0.52 ? 'q+' : 's-', at: 0.12 + random() * 0.11,
  }] : []);
  const annexes = spec.annexes ?? (rectangular && spec.kind === 'hall' && area > 1100 && height > 11 && random() < 0.20 ? [{
    side: random() < 0.53 ? 'q+' : 'q-', at: 0.28 + random() * 0.43, length: 13 + random() * 13,
    depth: 4.4 + random() * 2, floors: height > 18 && random() < 0.44 ? 3 : 2,
  }] : []);
  place(gates, 'gates');
  place(annexes, 'annexes');
  place(spec.signs ?? [], 'signs');
  place(ladders, 'ladders');
  place(spec.endGlazing ?? [], 'endGlazing');
}

// East end at the rail spur, I. Yagubkov, 2 April 2014 (35, 55)
// and May 2014 (2). The return and the depth of the tower are estimates.
function rollingYardEnd(batch, hall, edge) {
  const { datum, palette, random, detail } = hall;
  const L = edge.length;
  const p = (u, h, d = 0) => edge.at(edge.a[1] > edge.b[1] ? u : L-u, datum+h, d);
  const steel = color('#52423e'), blue = color('#37618b'), rust = color('#825342');
  const panel = (a,b,y,t,c,d=.12) => wallPanel(batch,p,a,b,y,t,c,d);
  const strut = (a,h,b,t,w=.086,d=.21,c=steel) => beam(batch,p(a,h,d),p(b,t,d),w,w,c);
  const peak = hall.eave - datum;
  batch.face(p(0,peak,.064),p(L,peak,.064),p(L/2,peak+hall.spec.rise,.064),color('#483b39'));
  panel(.02,L-.02,5.8,8.95,color('#c1a799'));
  panel(.14,5.45,5.84,8.93,blue,.16);
  for (const [x0,x1] of [[.14,2.79],[2.79,5.45]]) {
    strut(x0,5.85,x1,8.86);
    strut(x1,5.87,x1,8.91);
  }
  for (const h of [5.87,6.41,8.9]) strut(.08,h,5.5,h);
  const frame = {...palette, frame: steel, glass: color('#42464a'), lightGlass: color('#626568')};
  glaze(batch,p,6.44,16.28,7.26,8.94,frame,random,.17,.01,detail,'steel');
  for (let x=6.9;x<16.26;x+=.46) strut(x,7.23,x,8.96,.032,.20);
  strut(5.5,7.25,16.35,7.25);
  strut(6.44,8.06,16.28,8.06,.05,.21);
  strut(5.5,5.91,L,5.91,.128);
  for (let i=0;i<6;i++) strut(5.5+i*1.8,i%2?5.94:7.26,7.3+i*1.8,i%2?7.26:5.94);
  strut(L-3.35,5.91,L-.3,8.81,.11);
  for (let i=0;i<10;i++) {
    const a=8.01+1.72*i;
    panel(a,a+1.685,.3,5.78,color(i%3===1?'#7b8181':'#888c8c'),.09);
    strut(a,.32,a,5.76,.055,.14);
  }
  panel(8.29,10.45,.29,3.3,color('#484644'),.16);
  strut(8.08,3.46,10.67,3.46,.19,.35);
  // Narrow, pale projection against the north jamb, clear of the rails.
  const box = (l,r,back,front,lo,hi,paint) => {
    const a=p(l,lo,back),b=p(r,lo,back),c=p(r,lo,front),d=p(l,lo,front);
    const A=p(l,hi,back),B=p(r,hi,back),C=p(r,hi,front),D=p(l,hi,front);
    for(const face of [[a,b,B,A],[b,c,C,B],[c,d,D,C],[d,a,A,D],[A,B,C,D]])batch.quad(...face,paint);
  };
  const cream=color('#c5bba7');
  box(L,L+4.55,-4.7,.13,-.6,13.74,color('#a49780'));
  box(L-.06,L+4.62,-4.77,.24,8.49,13.78,cream);
  box(L-.13,L+4.73,-4.89,.36,13.78,13.95,steel);
  panel(L+2.03,L+3.80,8.03,8.47,steel,.26);
  strut(L-.16,8.05,L+2.3,5.86,.19,.35);
  detail(p(L,8),near=>{
    for (let i=0;i<21;i++) {
      const x=L+.06+i*.217;
      wallPanel(near,p,x,x+.04,8.55+(i%5)*.86,13.76,i%3===2?rust:color('#af9680'),.28);
    }
  });
}

function hallFacade(batch, hall, edge) {
  const { eave, floor, datum, palette, spec } = hall;
  if (spec.cladEnd === edge.side) return;
  const { a, b, at, local, length, long, court } = edge;
  const facade = spec.facades?.[edge.side] ?? {};
  const wall = facade.wall ? color(facade.wall) : palette.wall;
  const random = buildingRandom(`${spec.id}:${a[0]}:${a[1]}`);
  const terrain = u => {
    const [x, , z] = at(u, 0);
    return hall.ground ? hall.ground(x, z) : datum;
  };
  const grade = u => Math.min(eave - 0.55, terrain(u));
  const toe = u => Math.min(floor, terrain(u) - 0.26);
  const roofAt = u => hall.roof.height(...local(u, -0.01));
  const windowLimit = (left, right) => {
    const q0 = local(left)[1], q1 = local(right)[1], heights = [roofAt(left), roofAt(right)];
    const lo = Math.min(q0, q1), hi = Math.max(q0, q1);
    for (const slope of hall.roof.slopes) {
      if (lo < slope.lo && slope.lo < hi) heights.push(slope.y0);
      if (lo < slope.hi && slope.hi < hi) heights.push(slope.y1);
    }
    return Math.min(...heights) - 0.25;
  };
  const wallHeight = eave - datum;
  const bay = facade.bay ?? hall.bay, count = Math.max(1, Math.floor((length + 2) / bay));
  const margin = (length - (count - 2) * bay) / 2;
  const joints = [0];
  for (let i = 1; i < count; i++) joints.push(margin + (i - 1) * bay);
  joints.push(length);
  const gutter = !edge.gates.some(g=>g.throughBay) && !court && long && length > 13 && (facade.gutters ?? spec.gutters) !== false;
  roofEdge(batch, hall, a, b, at, length, gutter);
  if (facade.open) {
    const top = s => roofAt(s) - 0.27;
    const post = s => {
      const foot = grade(s), head = top(s);
      beam(batch, at(s, foot - 0.16), at(s, foot + 0.52), 0.64, 0.62, palette.plinth);
      beam(batch, at(s, foot + 0.44), at(s, head), 0.29, 0.31, palette.column);
    };
    for (const s of joints.slice(0, -1)) post(Math.max(0.19, s));
    for (let i = 1; i < joints.length; i++) {
      const left = joints[i - 1], right = joints[i];
      const start = Math.min(left + 1.39, right - 0.28);
      beam(batch, at(left, top(left)), at(right, top(right)), 0.23, 0.4, palette.columnShade);
      if (start > left + 0.25) {
        beam(batch, at(left, top(left) - 1.37), at(start, top(start)), 0.14, 0.18, palette.column);
      }
    }
    return;
  }
  const doors = edge.gates.map(feature => {
    const middle = length * feature.at, half = (feature.width ?? 3.6) / 2, bottom = grade(middle) + 0.03 + (feature.sill ?? 0);
    return { ...feature, middle, left: middle - half, right: middle + half, bottom,
      top: Math.min(eave - 0.53, bottom + (feature.height ?? 3.8)), open: feature.open ?? (feature.rail ? 0.85 : 0) };
  }).filter(door => door.top - door.bottom >= 2.05);
  const intersectsDoor = (left, right, y) => doors.some(door => door.left - 0.16 < right && door.right + 0.16 > left && door.top + 0.26 > y);
  if (hall.brick && length > 16 && wallHeight >= 7) {
    for (const offset of [0.43, 0.62, 0.81]) {
      wallPanel(batch, at, 0, length, eave - offset, eave - offset + 0.057, palette.mortar, 0.019);
    }
  }

  for (let i = 0; i < count; i++) {
    const left = joints[i], right = joints[i + 1], width = right - left, mid = (left + right) / 2;
    const fill = wall.clone().multiplyScalar(0.94 + random() * 0.14);
    const seed = random(), cuts = [left, right];
    for (const door of doors) {
      for (const edge of [door.left, door.right]) if (edge > left && edge < right) cuts.push(edge);
    }
    cuts.sort((a, b) => a - b);
    for (let j = 1; j < cuts.length; j++) {
      const x0 = cuts[j - 1], x1 = cuts[j], centre = (x0 + x1) / 2;
      const opening = doors.find(door => centre > door.left && centre < door.right);
      const plinth = u => Math.min(eave - 0.12, grade(u) + (spec.plinthHeight ?? Math.min(1, wallHeight * 0.14)));
      const low = opening?.top ?? plinth(x0), high = opening?.top ?? plinth(x1);
      if (opening?.sill) batch.quad(at(x0, toe(x0)), at(x1, toe(x1)), at(x1, opening.bottom), at(x0, opening.bottom), fill);
      if (!opening) batch.quad(at(x0, toe(x0)), at(x1, toe(x1)), at(x1, high), at(x0, low), palette.plinth,
        cladding('concrete',x0,x1,toe(x0)-datum,high-datum,toe(x1)-datum,low-datum));
      batch.quad(at(x0, low), at(x1, high), at(x1, eave), at(x0, eave), fill,
        cladding(hall.material,x0,x1,low-datum,eave-datum,high-datum));
      wallCladding(batch, hall, at, x0 + 0.015, x1 - 0.015, Math.max(low, high), eave - 0.24, fill, seed);
    }
    if ((facade.pilasters ?? spec.pilasters) !== false && i > 0 && width > 1.25 && !intersectsDoor(left - 0.43, left + 0.43, -Infinity)) {
      const hw = Math.min(bay * 0.07, 0.39), depth = bay === 12 ? 0.38 : 0.29;
      pilaster(batch, at, left - hw, left + hw, Math.min(toe(left), grade(left)), eave - 0.08,
        depth, palette.column, palette.columnShade);
    }

    const inset = Math.min(width * 0.16, bay === 12 ? 0.78 : 0.57);
    const ribbons = facade.ribbons ?? (edge.endGlazing.length ? [] : hall.ribbons);
    for (const [tier, [y, height]] of ribbons.entries()) {
      const low = (facade.ribbons || spec.ribbons ? hall.windowBase : datum) + y;
      if (intersectsDoor(left + inset, right - inset, low)) continue;
      const top = Math.min(low + height, windowLimit(left + inset, right - inset));
      if (tier === 0 && hall.ribbons.length > 1 && hall.brick && random() < hall.infill) {
        const insetFill = fill.clone().multiplyScalar(0.83);
        wallPanel(batch, at, left + inset, right - inset, low, top, insetFill, 0.051);
        for (let y = low + 0.32; y < top - 0.11; y += 0.32) {
          wallPanel(batch, at, left + inset + 0.08, right - inset - 0.08, y, y + 0.042, palette.mortar, 0.055);
        }
      } else {
        glaze(batch, at, left + inset, right - inset, low, top, palette, random, 0.054, hall.damage, hall.detail);
      }
      wallPanel(batch, at, left + inset - 0.09, right - inset + 0.09, low - 0.11, low, palette.sill, 0.106);
    }

    if (spec.stains !== false && width > 1.7 && !intersectsDoor(left, right, eave - 3.6) && random() < 0.22) {
      const x = right - width * (0.12 + random() * 0.25);
      const y = eave - 0.31 - random() * 0.45, drop = Math.min(wallHeight * 0.53, 1 + random() * 3.2);
      batch.face(at(x - 0.18, y, 0.040), at(x + 0.22, y - 0.06, 0.040),
        at(x + 0.03, y - drop, 0.040), palette.stain);
      batch.face(at(x - 0.05, y, 0.043), at(x + 0.09, y - 0.10, 0.043),
        at(x + 0.02, y - drop * 0.8, 0.043), palette.rust);
    }
  }

  if(!doors.some(d=>d.throughBay))for (const [y, height, c] of facade.bands ?? spec.bands ?? []) {
    let spans=[[0,length]];
    for(const d of doors)if(d.interior&&d.top>hall.windowBase+y&&d.bottom<hall.windowBase+y+height){
      spans=spans.flatMap(([a,b])=>[[a,Math.min(b,d.left)],[Math.max(a,d.right),b]].filter(([u,v])=>v>u+.01));
    }
    for(const [a,b]of spans)wallPanel(batch, at, a, b, hall.windowBase + y, hall.windowBase + y + height, color(c), 0.041);
  }
  if (spec.sheetTop && !doors.some(d=>d.throughBay)) {
    const { bottom, color: fill } = spec.sheetTop;
    const low = datum + bottom, paint = color(fill);
    wallPanel(batch, at, 0, length, low, eave - 0.18, paint, 0.052);
    hall.detail(at(length / 2, low), near => {
      const shade = paint.clone().multiplyScalar(0.84);
      for (let s = 0.16; s < length - 0.08; s += 0.32) {
        wallPanel(near, at, s, s + 0.035, low, eave - 0.18, shade, 0.058);
      }
    });
  }
  for (const [y, height, width, step] of facade.windows ?? spec.windowsBySide?.[edge.side] ?? spec.windows ?? []) {
    if (step <= 0 || length < width + 2) continue;
    const n = Math.floor((length - Math.max(2.4, width + 0.2)) / step) + 1;
    for (let i = 0; i < n; i++) {
      const mid = (length - (n - 1) * step) / 2 + i * step, low = hall.windowBase + y;
      if (intersectsDoor(mid - width / 2, mid + width / 2, low)) continue;
      glaze(batch, at, mid - width / 2, mid + width / 2, low, low + height, palette, random,
        0.086, hall.damage, hall.detail, facade.windowFormat ?? spec.windowFormat ?? 'office');
      wallPanel(batch, at, mid - width / 2 - 0.12, mid + width / 2 + 0.12, low - 0.105, low, palette.sill, 0.112);
      if (spec.masonry) {
        const half = width / 2 + 0.16, head = low + height;
        pilaster(batch, at, mid - half, mid + half, head + 0.02, head + 0.20, 0.085,
          palette.column, palette.columnShade);
      }
    }
  }
  for (const [start, end, bottom, height] of facade.glazing ?? []) {
    const left = start * length, right = end * length, low = hall.windowBase + bottom;
    const high = Math.min(low + height, windowLimit(left, right));
    if (!intersectsDoor(left, right, low)) {
      glaze(batch, at, left, right, low, high, palette, random, 0.092, hall.damage, hall.detail, facade.windowFormat);
    }
  }
  for (const door of doors) if(!door.throughBay)gate(batch, hall, at, door);
  for (const window of edge.endGlazing) {
    const u = window.at * length, left = u - window.width / 2, right = u + window.width / 2;
    const low = datum + window.bottom, top = Math.min(low + window.height, windowLimit(left, right));
    if (!intersectsDoor(left, right, low)) glaze(batch, at, left, right, low, top, palette, random, 0.15, hall.damage, hall.detail);
  }
  for (const sign of edge.signs) wallSign(batch, edge, datum + sign.bottom, sign);
  for (const ladder of edge.ladders) {
    const u = ladder.at * length, bottom = grade(u) + 1.75, top = roofAt(u);
    if (!intersectsDoor(u - 0.85, u + 0.85, bottom) && top - bottom > 3) {
      hall.detail(at(u, bottom), near => fireLadder(near, at, u, bottom, top, palette));
    }
  }

  if (gutter) {
    const stride = 2 + Math.floor(random() * 2);
    for (let i = 1; i < joints.length; i += stride) {
      const u = Math.min(length - 0.37, joints[i] + 0.38);
      if (intersectsDoor(u - 0.34, u + 0.34, -Infinity)) continue;
      const [x, , z] = at(u, 0, 0.29);
      const top = roofAt(u) - 0.34;
      if (top - grade(u) < 1) continue;
      const bottom = grade(u) + 0.37;
      hall.detail(at(u, bottom), near => {
        shell(near, x, z, bottom, top, 0.115, 0.115, palette.drain, 6);
        beam(near, at(u, bottom + 0.14, 0.29), at(u, bottom - 0.12, 0.53), 0.21, 0.21, palette.drain);
        beam(near, at(u, top - 0.13, 0.29), at(u, top + 0.19, 0.17), 0.21, 0.21, palette.drain);
      });
    }
  }
}

function roofVents(batch, hall) {
  const { area, bounds, point, roof, rings, palette, random } = hall;
  if (hall.spec.vents) {
    const [start, end, left, right] = bounds;
    for (const vent of hall.spec.vents) {
      const s = lerp(start, end, vent.along), q = lerp(left, right, vent.across), size = vent.width ?? 0.72;
      const base = roof.height(s, q) - 0.18, top = base + (vent.height ?? 1.15);
      if (vent.roundTop) {
        const [x,,z]=point(s,q,0), r=size/2;
        const body=color('#584740'), rim=color('#473a36');
        shell(batch,x,z,base-.32,top,r,r,body,16);
        shell(batch,x,z,top-.17,top+.05,r+.13,r+.13,rim,16);
        disc(batch,x,z,top+.05,r+.13,body,16);
        for(const y of [base+1.32,top-.52])shell(batch,x,z,y,y+.094,r+.042,r+.042,rim,16);
        const t=vent.roundTop;
        shell(batch,x,z,top,top+t,.31,.31,rim,10);
        shell(batch,x,z,top+t-.06,top+t+.04,.379,.379,rim,10);
        disc(batch,x,z,top+t+.035,.309,color('#242021'),10);
        continue;
      }
      beam(batch, point(s - size / 2, q, (base + top) / 2), point(s + size / 2, q, (base + top) / 2), size, top - base,
        color(vent.color ?? '#776252'));
      beam(batch, point(s - size * 0.62, q, top), point(s + size * 0.62, q, top), size * 1.24, 0.16, palette.drain);
    }
    return;
  }
  const count = Math.min(11, Math.floor(Math.sqrt(area) / 14 + random()));
  const [, , q0, q1] = bounds;
  for (let i = 0; i < count; i++) {
    const q = lerp(q0, q1, (i + 0.2 + random() * 0.6) / count);
    if (roof.lanterns.some(lantern => Math.abs(lantern.mid - q) < lantern.width / 2 + 1.35)) continue;
    const run = fullWidthRuns(rings, q - 1.0, q + 1.0).find(([a, b]) => b - a > 5);
    if (!run) continue;
    const s = lerp(run[0] + 2, run[1] - 2, random());
    const base = Math.min(roof.height(s - 0.72, q - 0.68), roof.height(s + 0.72, q + 0.68)) - 0.11;
    const top = roof.height(s, q) + 0.9 + random() * 0.78;
    if (random() < 0.44) {
      beam(batch, point(s - 0.65, q, (base + top) / 2), point(s + 0.65, q, (base + top) / 2),
        1.1, top - base, palette.drain);
      beam(batch, point(s - 0.77, q, top - 0.2), point(s + 0.77, q, top - 0.2), 1.21, 0.15, palette.frame);
      beam(batch, point(s - 0.84, q, top + 0.075), point(s + 0.84, q, top + 0.075), 1.38, 0.16, palette.cap);
    } else {
      const [x, , z] = point(s, q, base), r = 0.3 + random() * 0.26;
      shell(batch, x, z, base, top, r, r, palette.drain, 8);
      shell(batch, x, z, top - 0.12, top + 0.1, r * 1.51, r * 1.51, palette.frame, 8);
      shell(batch, x, z, top + 0.1, top + 0.4, r * 1.51, r * 0.52, palette.cap, 8);
      disc(batch, x, z, top + 0.4, r * 0.52, palette.cap, 8);
    }
  }
}

function sideAnnex(batch, hall, edge, { length, depth, floors, at, ...style }, details) {
  const mid = at * edge.length, L = length / 2, W = depth / 2;
  const point = (s, q, y) => edge.at(mid + s, y, q + W - 0.13);
  const ring = [[-L, -W], [L, -W], [L, W], [-L, W]];
  const { ground } = hall;
  const grade = (s, q) => {
    const [x, , z] = point(s, q, 0);
    return ground ? ground(x, z) : hall.datum;
  };
  const datum = grade(0, 0), floor = Math.min(...ring.map(([s, q]) => grade(s, q))) - 0.24;
  const storey = style.storey ?? 3.1, height = style.height ?? floors * storey + 0.42;
  const config = {
    id: `${hall.spec.id}:${edge.side}:${mid}:annex`, kind: 'annex', roof: 'flat', parapet: 0.26,
    material: 'silicate', wall: '#aca18a', roofColor: '#6f706a', frame: '#bdb8ab', bay: 12, damage: 0.014,
    windows: Array.from({ length: floors }, (_, i) => [0.97 + i * storey, 1.5, 1.53, 3.12]),
    gates: [{ side: 'q+', at: 0.78, width: 1.35, height: 2.36, canopy: 1.15, color: style.doorColor }],
    ...style,
  };
  renderHall(batch, config, { rings: [ring], point, area: length * depth, ground, floor, datum, eave: datum + height, details });
}

const wallColors = {
  brick: ['#9c5e48', '#8f5142', '#9f694e', '#a76653'],
  silicate: ['#beb7a3', '#aea895', '#c0b39d', '#a1a396'],
  concrete: ['#a9a79e', '#b3a999', '#a5a59a', '#92968e'],
  sheet: ['#929b9c', '#7e9098', '#86968c', '#a3a49b'],
};

const roofColors = {
  grey: ['#6e7471', '#7d7d75', '#697476', '#746e69'], light: ['#98998e', '#969c9d', '#a3a197'],
  'light grey': ['#8c989a', '#8c8f88'], dark: ['#514f4b', '#54585a'], red: ['#956156', '#a1634f', '#84584c'],
  brown: ['#7e6e60', '#755b50'], blue: ['#547890', '#537182'], green: ['#5b7164', '#5b6d56'],
  'green grey': ['#77877e', '#707d71'], tan: ['#9e9178'], white: ['#adafa8'],
};

const takeColor = (options, random) => options[Math.floor(random() * options.length)];

function renderHall(batch, spec, { rings, point, area, ground, floor, datum, eave, windowBase = datum, rectangular = false, details }) {
  const bounds = localBounds(rings[0]), [s0, s1, q0, q1] = bounds;
  const length = s1 - s0, width = q1 - q0, random = buildingRandom(spec.id);
  if (q1 - q0 < EPSILON || length < EPSILON) return;
  const detail = (where, draw) => details ? details.add(where, draw) : draw(batch);
  const families = spec.kind === 'shed' || area < 280
    ? ['sheet', 'sheet', 'concrete', 'silicate', 'brick'] : ['brick', 'brick', 'silicate', 'concrete', 'concrete', 'sheet'];
  const family = spec.brick == null ? takeColor(families, random) : spec.brick ? 'brick' : 'concrete';
  const material = spec.material ?? family;
  const brick = material === 'brick' || material === 'silicate';
  const wall = color(spec.wall ?? takeColor(wallColors[material] ?? wallColors.concrete, random));
  const roof = color(spec.roofColor ?? takeColor(roofColors[spec.roofTone] ?? roofColors.grey, random));
  const cap = spec.monitor?.roofColor ? color(spec.monitor.roofColor) : roof.clone().lerp(color('#7d786f'), 0.60);
  const mix = (c, t) => wall.clone().lerp(color(c), t);
  const roofGeometry = roofShape(spec, bounds, eave);
  const palette = {
    wall, roof,
    roofLight: roof.clone().multiplyScalar(1.12), roofDark: roof.clone().multiplyScalar(0.83),
    spans: roofGeometry.slopes.map(({ span }) => span).filter((span, i, spans) => i === spans.indexOf(span))
      .map(i => spec.spanRoofColors?.[i] ? color(spec.spanRoofColors[i]) : roof.clone().multiplyScalar(0.84 + 0.28 * random())),
    cap, capLight: cap.clone().multiplyScalar(1.18),
    ridge: roof.clone().lerp(color('#a9a59b'), 0.37),
    lantern: color('#625d54'), louver: color('#8c8578'), eave: spec.trim ? color(spec.trim) : mix('#55554f', 0.51),
    plinth: spec.plinth ? color(spec.plinth) : mix('#53514a', 0.59),
    gable: color(spec.gable ?? wall).multiplyScalar(spec.gable ? 1 : 0.88),
    column: spec.columns ? color(spec.columns) : mix(brick ? '#b29177' : '#c6c2b3', 0.51), columnShade: mix('#53504a', 0.48),
    joint: mix('#535955', 0.54), mortar: mix('#b5a48c', 0.27), sill: mix('#c5bfac', 0.49),
    frame: color(spec.frame ?? (spec.windows ? '#b0a89a' : '#918c7d')), reveal: mix('#454942', 0.48),
    drain: color(spec.drain ?? '#66655d'), void: color('#282a28'),
    glass: color('#434e51'), darkGlass: color('#313837'), lightGlass: color('#718084'),
    board: color('#8b7b63'), paintGlass: color('#a1a294'),
    gate: color(random() < 0.55 ? '#58625c' : '#655c52'), gateRib: color('#444641'),
    stain: mix('#8a5137', 0.47), rust: mix('#733b27', 0.63),
  };
  const height = roofGeometry.eave - datum;
  const warehouse = spec.kind === 'shed' || area < 270;
  const tiers = spec.tiers ?? (height >= 18 && random() < 0.45 ? 3 : height >= 11 && !warehouse ? 2 : 1);
  const ribbons = spec.ribbons ?? (spec.windows ? [] : [
    [[height * (warehouse ? 0.58 : 0.43), Math.min(height * 0.23, 2.35)]],
    [[height * 0.21, Math.min(height * 0.20, 2.75)], [height * 0.61, Math.min(height * 0.21, 3.45)]],
    [[height * 0.15, 2.35], [height * 0.41, 1.85], [height * 0.65, Math.min(height * 0.18, 3.45)]],
  ][tiers - 1] ?? []);
  const hall = {
    spec, bounds, area, rings, point, ground, floor, datum, eave: roofGeometry.eave, windowBase,
    palette, random, length, brick, ribbons, material, detail, rectangular,
    bay: spec.bay ?? (length > 65 && width > 19 && random() < 0.54 ? 12 : 6),
    damage: spec.damage ?? (rectangular ? 0.045 : 0.027), infill: spec.infill ?? (warehouse ? 0.25 : 0.11),
    roof: roofGeometry,
  };
  roofCover(batch, hall);
  // Eastern slope and south hip above the two-storey wing, photo 059, April 2014.
  if (spec.hipLights) {
    const [a, b, c, d] = bounds;
    const light = (s, q, ds, dq) => {
      const base = roofGeometry.height(s, q);
      const pt = (u, v, h) => point(s + ds*v - dq*u, q + dq*v + ds*u, base + h);
      const left = pt(-1.12,0,-.045), right = pt(1.12,0,-.045);
      const peak = pt(0,0,1.06), back = pt(0,3.3,1.06);
      batch.face(left, right, peak, color('#46352f'));
      batch.face(left, peak, back, palette.roofDark);
      batch.face(right, back, peak, palette.roofLight);
      beam(batch,left,peak,.09,.09,palette.roof);
      beam(batch,right,peak,.09,.09,palette.roof);
    };
    light((a+b)/2,c+2.8,0,1);
    light(b-2.8,(c+d)/2,-1,0);
  }
  roofSeams(batch, hall);
  roofLanterns(batch, hall);
  const edges = [];
  for (let i = 0; i < rings.length; i++) {
    const ring = rings[i], outward = Math.sign(measureRing(ring).area) * (i ? -1 : 1);
    for (let j = 0; j < ring.length; j++) {
      const edge = facadeEdge(point, ring[j], ring[(j + 1) % ring.length], outward, i !== 0);
      if (edge) edges.push(edge);
    }
  }
  assignFacadeFeatures(hall, edges);
  for (const edge of edges) {
    if(edge.side==='s+' && (spec.id==='Z6-03-lantern'||spec.id==='Z6-03-brick')){
      foundryGable(batch,hall,edge,spec.id==='Z6-03-lantern');
      continue;
    }
    joinMeltWalls(hall,edge);
    openBay(hall,edge);
    hallFacade(batch, hall, edge);
    if (edge.gates.some(d=>d.throughBay)) edge.gates=edge.gates.filter(d=>!d.throughBay);
    if (spec.id==='Z6-03-lantern' && edge.side==='q+') foundryWing(batch,hall,edge);
    workshopDetails(batch,hall,edge);
    if (spec.rollingYardEnd && edge.side === 's+') rollingYardEnd(batch, hall, edge);
  }
  roofVents(batch, hall);
  for (const edge of edges) for (const annex of edge.annexes) sideAnnex(batch, hall, edge, annex, details);
}

function estimatedHeight(kind, length, width, random) {
  if (kind === 'shed' || kind === 'annex' || width < 11 || length * width < 275) return 6 + Math.floor(random() * 7) * 0.5;
  if (length >= 46 && width >= 16) return Math.round(clamp(12 + length * 0.039 + width * 0.082 + random() * 2.0, 14, 22) * 2) / 2;
  return Math.round((9 + width * 0.135 + random() * 1.4) * 2) / 2;
}

function spanOffsets(spec, width, length, random) {
  if (spec.spanSteps || !['gable', 'monitor', 'flat'].includes(spec.roof) || width < 43 || length < 45) return spec;
  const count = Array.isArray(spec.spans) ? spec.spans.length : spec.spans ?? Math.min(3, Math.round(width / 24));
  return { ...spec, spanSteps: Array.from({ length: count }, (_, i) => i === 0 ? 0 : -(1 + Math.floor(random() * 5) * 0.5)) };
}

export function detailedHall(batch, roofs, h, base, ground, details) {
  const profile = settings.halls?.[h.id];
  if (profile?.parts) {
    renderHallParts(batch, { kind: 'works', mappedHeight: h.height }, ground ?? (() => base), details, profile);
    return;
  }
  if (h.id == null || String(h.id).startsWith('ka5_') && !profile) {
    plainHall(batch, roofs, h, base);
    return;
  }
  const { point, toLocal } = localFrame([h.x, h.z], compassAxis(h.angle ?? 0));
  const L = h.length / 2, W = h.width / 2;
  const rings = h.contour ? [h.contour.map(toLocal)] : [[[-L, -W], [L, -W], [L, W], [-L, W]]];
  const terrain = h.ground == null ? ground : null;
  const datum = terrain ? terrain(h.x, h.z) : base;
  const survey = settings.survey?.[h.id];
  const random = buildingRandom(h.id + ':survey');
  const fittedHeight = h.height + (base - datum);
  const height = profile?.height ?? survey?.height ?? (survey ? estimatedHeight(survey.kind, h.length, h.width, random) : fittedHeight);
  const roof = survey?.roof ?? (survey && h.roof === 'flat' && h.width >= 14 && random() < 0.68 ? 'gable' : h.roof);
  const spec = spanOffsets(survey ? { id: h.id, rise: h.rise, ...survey, roof, ...profile } : { ...h, ...profile }, h.width, h.length, random);
  renderHall(batch, spec, {
    rings, point, area: h.contour ? Math.abs(measureRing(rings[0]).area) : h.length * h.width, ground: terrain, floor: base,
    datum, eave: datum + height, windowBase: survey || profile || h.windowDatum ? datum : base, rectangular: !h.contour, details,
  });
}

function renderPolygonHall(batch, building, ground, details, override) {
  const { centre, rings, area, id, mappedHeight, kind } = building;
  const axis = override.angle == null ? buildingAxis(rings[0], centre) : compassAxis(override.angle);
  const { point, toLocal } = localFrame(centre, axis);
  const local = rings.map(ring => ring.map(toLocal));
  const [s0, s1, q0, q1] = localBounds(local[0]), length = s1 - s0, width = q1 - q0;
  const levels = rings[0].map(([x, z]) => ground(x, z)).sort((a, b) => a - b);
  const datum = levels[Math.floor(levels.length / 2)];
  const suspended = override.baseOffset != null;
  const floor = suspended ? datum + override.baseOffset : levels[0] - 0.29;
  const tagged = (kind === 'works' || kind === 'industrial') && mappedHeight > 0 && mappedHeight !== 7.4;
  const random = buildingRandom(id + ':survey');
  const use = area < 470 ? 'shed' : 'hall';
  const height = override.height ?? (tagged ? mappedHeight : estimatedHeight(use, length, width, random));
  const roof = area < 470 ? (random() < 0.55 ? 'flat' : 'shed') : 'gable';
  const spec = spanOffsets({ id, kind: use, roof, roofTone: settings.standingRoofTones?.[id], ...override }, width, length, random);
  renderHall(batch, spec, {
    rings: local, point, area, ground: suspended ? () => floor + 0.26 : ground,
    floor, datum, eave: datum + height, details,
  });
}

// Eastern transverse bay of 230485729. Archive frame ZAVODFOTO 2199615-056.
// The roof gaps follow June 2008. The larger opening seen in 2010–14 is later.
function rollingStoreBay(batch, ring, ground, details) {
  const [a,b,c,d] = [ring[4],ring[3],ring[1],ring[2]];
  const length=Math.hypot(c[0]+d[0]-a[0]-b[0],c[1]+d[1]-a[1]-b[1])/2;
  const base=ring.map(([x,z])=>ground(x,z)).sort((l,r)=>l-r)[3];
  // u runs from the north-west end, v across the bay, 0..1.
  const p=(u,v,y)=>{
    const mix=i=>lerp(lerp(a[i],b[i],v),lerp(c[i],d[i],v),u/length);
    return [mix(0),base+y,mix(1)];
  };
  const iron=color('#554e49'), shade=color('#3d3a38'), zinc=color('#847d75'),
    sheet=color('#716761'), light=color('#968c82'), weather=color('#6b5144');
  const line=(u,v,y,U,V,Y,w,h,col)=>beam(batch,p(u,v,y),p(U,V,Y),w,h,col);
  const H=v=>15.9+1.5*(1-Math.abs(2*v-1));
  const bays=28, step=length/bays;
  for(let i=0;i<=bays;i++){
    const u=i*step;
    for(const v of [.021,.979]){
      const [x,,z]=p(u,v,0);
      line(u,v,Math.min(0,ground(x,z)-base)-.45,u,v,15.95,.48,.52,iron);
      line(u,v,Math.min(0,ground(x,z)-base)-.48,u,v,1.05,.89,.9,zinc);
      if(i<bays && [2,8,16,22,26].includes(i)){
        line(u,v,1.1,u+step,v,11.4,.17,.18,shade);
        line(u,v,11.4,u+step,v,1.1,.17,.18,shade);
      }
    }
    line(u,0,14.16,u,1,14.16,.26,.27,iron);
    for(let j=0;j<2;j++) line(u,j/2,H(j/2),u,(j+1)/2,H((j+1)/2),.28,.19,shade);
    if(i===bays)continue;
    for(let j=0;j<8;j++){
      if((i===2 && j>0) || (i===3 && (j===1 || j===2))) continue;
      const v=j/8,t=(j+1)/8;
      batch.quad(p(u,v,H(v)),p(u+step,v,H(v)),p(u+step,t,H(t)),p(u,t,H(t)),i<2?zinc:(i+j*3)%13===2?weather:sheet,
        cladding('roof',u,u+step,v*22.8,t*22.8));
    }
  }
  for (const v of [.055,.945]) {
    line(0,v,11.52,length,v,11.52,.61,.86,iron);
    line(0,v,12,length,v,12,.17,.14,light);
  }
  // Surviving metal skirt along the eaves. The end under the truss is open.
  for (const v of [0,1]) {
    for (const [lo,hi,at] of [[0,10.7,12.9],[10.7,length,15.05]]) {
      batch.quad(p(lo,v,at),p(hi,v,at),p(hi,v,15.92),p(lo,v,15.92),v?zinc:sheet,cladding('sheet',lo,hi,at,15.92));
    }
  }
  millCrane(batch,details,p,step,length);
  details.add(p(0,.5,15),b=>{
    for (let i=0;i<=bays;i++){
      const u=i*step;
      for(let j=0;j<12;j++){
        const v=j/12,t=(j+1)/12;
        beam(b,p(u,v,j%2?14.16:H(v)),p(u,t,j%2?H(t):14.16),.135,.12,iron);
      }
    }
    for(let j=1;j<8;j++)beam(b,p(step*2,j/8,H(j/8)-.14),p(step*4,j/8,H(j/8)-.14),.13,.2,iron);
    for(let j=0;j<18;j++)beam(b,p(j*.58,1.002,12.96),p(j*.58,1.002,15.88),.053,.06,j%4?light:weather);
    // Bearings under the crane rails, with the knees clear of the walkway.
    for(let i=0;i<=bays;i++){
      for(const v of [.021,.979]){
        const a=v<.5?.069:.931;
        beam(b,p(step*i,v,10.98),p(step*i,a,10.98),.48,.24,iron);
        beam(b,p(step*i,v,10),p(step*i,a,10.93),.22,.26,shade);
      }
    }
  });
}

// The 2008 roof pair east of the steam station. The east roof is open
// in I. Yagubkov's 2 April 2014 view (2199615-059).
function transformerShelter(batch, ground, details, spec) {
  const { point } = localFrame(spec.origin, compassAxis(spec.bearing));
  const [x,z]=spec.origin, y=ground(x,z);
  const P=(s,q,h)=>point(s,-q,y+h);
  const steel=color('#545852'), dark=color('#434943'), roof=color('#8f8b7d');
  const top=q=>8.0-.105*q;
  const run=(a,b,w,h,c=steel)=>beam(batch,P(...a),P(...b),w,h,c);
  for (const s of [-9.45,0,9.45]) {
    for (const q of [-4.05,4.05]) {
      const [i,,j]=P(s,q,0);
      beam(batch,[i,ground(i,j)-.3,j],P(s,q,.45),.76,.72,color('#a39d91'));
      truss(batch,P(s,q,.28),P(s,q,top(q)-.2),.35,.35,dark,1.35,.066);
    }
    run([s,-4.49,top(-4.49)-.19],[s,4.49,top(4.49)-.19],.17,.27);
  }
  for(const q of [-4.08,0,4.08]) run([-9.85,q,top(q)-.32],[9.85,q,top(q)-.32],.19,.24);
  run([0,-4.5,top(-4.5)],[0,4.5,top(4.5)],19.8,.14,roof);
  for(const s of [-4.7,4.7]){
    const [a,,b]=P(s,0,0);
    transformer(batch,ground,[a,b],spec.bearing);
  }
  for (const s of [-4.7,4.7]) {
    run([s,-10,5.1],[s,-2.75,5.1],.62,.28,dark);
    run([s,-4.1,.05],[s,-4.1,5.02],.13,.13);
  }
  details.add(P(0,0,0),near=>{
    for(let s=-9.7;s<9.8;s+=.54) beam(near,P(s,-4.48,top(-4.48)+.088),P(s,4.48,top(4.48)+.088),.042,.04,steel);
    for (const s of [-10.28,10.28]) {
      for(let q=-9.96;q<=5.4;q+=.29)beam(near,P(s,q,-.14),P(s,q,2.08),.046,.046,dark);
      for(const h of [.18,1.94])beam(near,P(s,-9.96,h),P(s,5.4,h),.074,.075,dark);
    }
    for(let s=-10.28;s<=10.28;s+=.29)beam(near,P(s,5.4,-.14),P(s,5.4,2.08),.046,.046,dark);
    for(const h of [.18,1.94])beam(near,P(-10.28,5.4,h),P(10.28,5.4,h),.074,.075,dark);
  });
}

function renderHallParts(batch, building, ground, details, override) {
  if (override.transformerRoof) transformerShelter(batch, ground, details, override.transformerRoof);
  const { parts, ...parent } = override;
  for (const { id, ring, inherit, ...style } of parts) {
    const rings = [ring];
    if (style.rollingStore) { rollingStoreBay(batch, ring, ground, details); continue; }
    const footprint = footprintCentre(rings);
    renderPolygonHall(batch, { ...building, ...footprint, id, rings }, ground, details,
      { ...(inherit ? parent : {}), ...style });
  }
}

// 1923 mechanical hall. The front ridge is fixed by views from Trudovaya.
// The 2008 roof is dark. The anniversary shield visible in 2013 is omitted.
function mechanicalHall(batch, building, ground, details) {
  const [a, b, c, d] = building.rings[0];
  const x = (c[0]+d[0])/2, z = (c[1]+d[1])/2;
  const dx = (a[0]+b[0])/2-x, dz = (a[1]+b[1])/2-z;
  const len = Math.hypot(dx,dz), ux = dx/len, uz = dz/len;
  const w = Math.hypot(c[0]-d[0], c[1]-d[1])/2;
  const g = ground(x,z), low = Math.min(...building.rings[0].map(([i,j]) => ground(i,j))) - g - .4;
  const p = (s, y, depth=0) => [x-s*uz-depth*ux,g+y,z+s*ux-depth*uz];
  const brick=color('#a25945'), trim=color('#e0d8c6'), cap=color('#503e38'), roof=color('#674f4c');
  // Terminal point of the rmc-door spur, measured from the centre of the gable.
  const axis=(369.55-x)*(-uz)+(-52.94-z)*ux;
  const outline = [[-w,8.2],[-6.6,9.95],[-6.6,12.9],[0,14.55],[6.6,12.9],[6.6,9.95],[w,8.2]];
  for(let i=1; i<outline.length; i++) {
    const [l,h]=outline[i-1], [r,t]=outline[i];
    batch.quad(p(l,h),p(r,t),p(r,t,-len),p(l,h,-len),l===r?brick:roof,cladding(l===r?'brick':'roof',l,r,0,len));
    if(l===r) continue;
    for (const q of [0,-len]) {
      // The entrance has a real return to the inside face. Keep the full
      // vertical clearance down to the rail heads.
      const cuts=q===0?[l,...[axis-2.64,axis+2.64].filter(v=>v>l&&v<r),r]:[l,r];
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1], b=cuts[j], top=u=>h+(u-l)*(t-h)/(r-l);
        const foot=q===0&&a>=axis-2.64&&b<=axis+2.64?5.25:low;
        batch.quad(p(a,foot,q),p(b,foot,q),p(b,top(b),q),p(a,top(a),q),brick,
          cladding('brick',a,b,foot,top(b),foot,top(a)));
      }
    }
    batch.quad(p(l,h-.65,.035),p(r,t-.65,.035),p(r,t+.21,.035),p(l,h+.21,.035),trim);
    beam(batch,p(l,h+.21),p(r,t+.21),.28,.14,cap);
  }
  for(const u of [-w,w]) batch.quad(p(u,low),p(u,8.2),p(u,8.2,-len),p(u,low,-len),brick,cladding('brick',low,8.2,0,len));
  const iron=color('#453d39'), glass=color('#526369');
  // Upper side windows above the east roof, Trudovaya, July 2013 and September 2014.
  // The end frames follow the recorded 1–17 axes. Bay widths are approximate.
  for (let i = 0; i < 16; i++) {
    const left = (i + .07) * len / 16, right = (i + .93) * len / 16;
    const f = (u, h, off = 0) => p(-6.65 - off, h, -u);
    batch.quad(f(left,10.27),f(right,10.27),f(right,12.38),f(left,12.38),glass);
    for (let j = 0; j <= 5; j++) {
      const u = left + (right-left) * j/5;
      beam(batch,f(u,10.25,.036),f(u,12.42,.036),.08,.09,iron);
    }
    beam(batch,f(left,11.55,.038),f(right,11.55,.038),.08,.08,iron);
    beam(batch,f(left,10.23,.03),f(right,10.23,.03),.14,.14,trim);
    beam(batch,f(left,12.45,.03),f(right,12.45,.03),.12,.14,iron);
    const pier = left - .07 * len / 16;
    beam(batch,f(pier,10.05,.04),f(pier,12.6,.04),.35,.12,trim);
  }
  repairFront(batch,details,p,w,low,ground,axis);
  details.add(p(0,0), b => {
    const panel=(l,r,h,t,f,o=.07)=>wallPanel(b,p,l,r,h,t,f,o);
    for(const u of [-w+.26,-6.6,6.6,w-.26]){
      const top=Math.abs(u)<7?13.04:8.3;
      panel(u-.36,u+.36,0,top,trim,.1);
      for(const h of [.85,6.1]) panel(u-.17,u+.17,h,h===.85?5.45:top-1,brick,.12);
    }
    for(const u of [-10.6,-4.35,0,4.35,10.6]){
      const side=Math.abs(u)>6, top=side?5.25:9.84, wide=side?1.55:1.22;
      panel(u-wide,u+wide,top-3.45,top,side?color('#924f40'):glass);
      for(let j=-5;j<5;j++){
        const y=k=>top+.27*(1-(k/5)**2),r=k=>u+wide*k/5;
        b.quad(p(r(j),y(j),.085),p(r(j+1),y(j+1),.085),p(r(j+1),y(j+1)+.35,.085),p(r(j),y(j)+.35,.085),trim);
      }
      if(side) continue;
      for(let j=-2;j<=2;j++) panel(u+j*.59-.04,u+j*.59+.04,top-3.45,top+.09,iron,.11);
      for(const h of [0,.78,1.65,2.55,3.41]) panel(u-wide,u+wide,top-h,top-h+.076,iron,.12);
      panel(u-wide-.13,u+wide+.13,top-3.56,top-3.45,trim);
    }
    for(const s of [-1,1]) b.quad(p(0,10.86,.08),p(4.95*s,10.86,.08),p(4.95*s,11.54,.08),p(0,13.33,.08),trim);
    wallText(b,(s,h)=>p(s-1.77,11.14+h,.17),'19',.18,brick);
    wallText(b,(s,h)=>p(s+1.77,11.14+h,.17),'23',.18,brick);

    panel(-4.95,-3.63,2.01,2.6,iron,.1);
    wallText(b,(s,h)=>p(s-4.29,2.09+h,.14),'РМЦ',.055,trim);
  });
}

// Переход между корпусами ЦАР. Оба торца заданы по реальным кромкам соседних
// корпусов. Высота, членение остекления и опоры оценочные. Под пролётом идёт путь.
function springGallery(batch, building, ground) {
  const [a, b, c, d] = building.rings[0];
  const point = (s, t, y) => [lerp(lerp(a[0], b[0], s), lerp(d[0], c[0], s), t),
    y, lerp(lerp(a[1], b[1], s), lerp(d[1], c[1], s), t)];
  const level = Math.max(...[0, .25, .5, .75, 1].flatMap(s => [0, .5, 1].map(t => {
    const [x,,z] = point(s, t, 0);
    return ground(x,z);
  })));
  const p = (s, t, h) => point(s, t, level + h);
  const concrete = color('#a9a294'), wall = color('#b2937a'), roof = color('#625653');
  const iron = color('#615348'), dark = color('#464444'), glass = color('#3e5156'), trim = color('#d3c2a7');
  const across = (s, h, w, r, paint) => beam(batch, p(s, .012, h), p(s, .988, h), w, r, paint);
  const along = (t, h, w, r, paint) => beam(batch, p(0, t, h), p(1, t, h), w, r, paint);
  for (const s of settings.ways[building.id].bents) {
    across(s, 6.13, .55, .58, concrete);
    for (const t of [.065, .935]) {
      const [x,,z] = p(s,t,0), foot = ground(x,z);
      beam(batch,[x,foot-.28,z],p(s,t,5.95),.47,.5,concrete);
      beam(batch,[x,foot-.16,z],[x,foot+.38,z],.97,.94,dark);
      beam(batch,p(s,t,4.88),p(s,t<.5 ? .21:.79,5.94),.21,.22,iron);
    }
  }
  for (const t of [.04,.335,.665,.96]) along(t,6.46,.24,.42,iron);
  for (let n=0;n<=12;n++) across(n/12,6.56,.14,.25,iron);
  batch.quad(p(0,0,6.67),p(1,0,6.67),p(1,1,6.67),p(0,1,6.67),concrete);
  for (const t of [0,1]) {
    const sign=t?1:-1;
    const panel=(h1,h2,paint)=>batch.quad(p(0,t,h1),p(1,t,h1),p(1,t,h2),p(0,t,h2),paint);
    panel(6.67,7.65,wall);
    panel(7.65,9.21,glass);
    panel(9.21,9.76,wall);
    along(t,6.78,.23,.28,concrete);
    along(t,7.61,.19,.11,trim);
    along(t,9.22,.18,.11,trim);
    along(t,8.78,.11,.055,trim);
    for (let i=0;i<=30;i++) {
      const pier=i%5===0, w=pier ? .28:.072;
      beam(batch,p(i/30,t,pier?6.76:7.62),p(i/30,t,pier?9.75:9.24),w,w,pier?concrete:trim);
    }
    const e=t+sign*.033;
    batch.quad(p(0,e,9.72),p(1,e,9.72),p(1,.5,10.46),p(0,.5,10.46),roof);
    along(e,9.68,.14,.18,iron);
    for (let n=1;n<24;n++) beam(batch,p(n/24,e,9.73),p(n/24,.5,10.47),.04,.045,iron);
  }
  along(.5,10.45,.23,.15,iron);
  const bents=settings.ways[building.id].bents;
  for(const s of bents){
    for(const t of [.065,.935]){
      const [x,,z]=p(s,t,0),foot=ground(x,z);
      beam(batch,[x,foot+.34,z],[x,foot+1.23,z],.52,.54,color('#756253'));
      for(let j=0;j<3;j++){
        const y=foot+.47+j*.26;
        beam(batch,[x,y,z],[x,y+.111,z],.53,.55,color('#d6a94b'));
      }
    }
    for(const t of [0,1])beam(batch,p(s,t,6.13),p(s+(s<.5?.047:-.047),t,6.48),.19,.145,iron);
  }
  for(const t of [.016,.974]){
    for(let n=0;n<24;n++){
      const y=n%2?6.32:5.91;
      beam(batch,p(n/24,t,y),p((n+1)/24,t,n%2?5.91:6.32),.096,.082,iron);
    }
    along(t,5.89,.176,.147,dark);
  }
  for(const s of [.175,.5,.825]){
    beam(batch,p(s,.38,6.27),p(s,.62,6.27),.36,.19,dark);
    beam(batch,p(s,.39,6.16),p(s,.61,6.16),.29,.102,trim);
  }
  for(const v of [.224,.792]){
    const V=t=>p(t,v,6.05);
    pipe(batch,[V(0),V(1)],.083,iron,7,true);
  }
}

// Восстановленные по историческим снимкам надземные связи.
// Координаты по кромкам стен. Высоты, фермы, остекление и отделка оценочные.
function elevatedLink(batch, ground, spec, details) {
  const { ring:[a,b,c,d], bottom, height, bays, kind } = spec;
  const point = (u, v) => [0,1].map(i => lerp(lerp(a[i],b[i],u),lerp(d[i],c[i],u),v));
  const base = Math.max(...[0,.25,.5,.75,1].flatMap(u => [0,.5,1].map(v => ground(...point(u,v)))));
  const p = (u,v,h=0) => {
    const [x,z] = point(u,v);
    return [x,base+lerp(bottom[0],bottom[1],u)+h,z];
  };
  if (kind==='ore') return conveyorSpan(batch,details,ground,p,spec);
  const steel=color('#503f35'), deck=color('#676056'), trim=color('#aca08c');
  // Трудовая, 13. Коридор второго этажа над проездом, четыре окна со стороны улицы.
  if (kind==='admin') {
    const side=color(spec.wall), roof=color(spec.roof), frame=color('#dedad1'), glass=color('#485259');
    batch.quad(p(0,0),p(0,1),p(1,1),p(1,0),deck);
    for (const v of [0,1]) {
      const sign=v?1:-1, lip=v+sign*.024;
      batch.quad(p(0,v),p(1,v),p(1,v,height),p(0,v,height),side);
      batch.quad(p(0,lip,height),p(1,lip,height),p(1,.5,height+.25),p(0,.5,height+.25),roof);
      beam(batch,p(0,lip,height),p(1,lip,height),.14,.15,roof);
      beam(batch,p(0,v,.07),p(1,v,.07),.12,.14,trim);
      const y=v+sign*.009;
      for (let i=0;i<bays;i++) {
        const a=(i+.16)/bays, b=(i+.84)/bays;
        batch.quad(p(a,y,1.08),p(b,y,1.08),p(b,y,2.65),p(a,y,2.65),glass);
        for (let j=0;j<=3;j++) {
          const u=lerp(a,b,j/3);
          beam(batch,p(u,y,1.05),p(u,y,2.68),.075,.075,frame);
        }
        for (const z of [1.05,2.68]) beam(batch,p(a,y,z),p(b,y,z),.11,.08,frame);
      }
    }
    for (const u of [.08,.92]) for (const v of [.08,.92]) {
      const [x,z]=point(u,v);
      beam(batch,[x,ground(x,z)-.1,z],p(u,v),.62,.62,side);
    }
    return;
  }
  const side=color(spec.wall), roof=color(spec.roof), glass=color('#435158');
  const strip=(v,h,w,t,paint)=>beam(batch,p(0,v,h),p(1,v,h),w,t,paint);
  const panel=(v,h,l,paint)=>batch.quad(p(0,v,h),p(1,v,h),p(1,v,l),p(0,v,l),paint);
  batch.quad(p(0,0),p(0,1),p(1,1),p(1,0),deck);
  for (const v of [0,1]) {
    const sign=v?1:-1;
    const outside=v+sign*.014, eave=v+sign*.026;
    if (kind==='spring') {
      panel(v,0,.98,side);
      panel(v,.98,height-.47,glass);
      panel(v,height-.47,height,side);
      strip(outside,.99,.09,.1,trim);
      strip(outside,height-.48,.09,.09,trim);
    } else panel(v,0,height,side);
    batch.quad(p(0,eave,height),p(1,eave,height),p(1,.5,height+.22),p(0,.5,height+.22),roof);
    strip(eave,height,.16,.16,deck);
    strip(v,.13,.23,.28,steel);
    for (let i=0;i<=bays;i++) {
      const u=i/bays;
      beam(batch,p(u,outside,.16),p(u,outside,height),.12,.1,trim);
      beam(batch,p(u,eave,height+.015),p(u,.5,height+.24),.055,.055,deck);
    }
  }
  strip(.5,height+.22,.16,.09,deck);
  for (let i=1;i<bays;i++) beam(batch,p(i/bays,0,.02),p(i/bays,1,.02),.18,.13,steel);
  for (const u of spec.bents || []) {
    beam(batch,p(u,.02),p(u,.98),.42,.4,deck);
    for (const v of [.09,.91]) {
      const [x,z]=point(u,v), y=ground(x,z);
      beam(batch,[x,y-.15,z],p(u,v),.36,.36,deck);
      beam(batch,[x,y-.16,z],[x,y+.42,z],.76,.76,deck);
      beam(batch,p(u,v,-1.14),p(u,v<.5 ? .38:.62,-.1),.15,.15,steel);
    }
  }
}

export function historicLinks(batch,ground,details) {
  for (const spec of settings.links) elevatedLink(batch,ground,spec,details);
}

export function polygonHall(batch, building, ground, details) {
  if (settings.ways[building.id]?.link) return elevatedLink(batch, ground, settings.ways[building.id].link, details);
  if (String(building.id) === '230581193') return springGallery(batch, building, ground);
  if (String(building.id) === '230568322') return mechanicalHall(batch, building, ground, details);
  const override = settings.ways[building.id] || {};
  if (override.parts) renderHallParts(batch, building, ground, details, override);
  else renderPolygonHall(batch, building, ground, details, override);
}

export function renderHallFootprint(batch, outline, ground, details, style) {
  const rings = [outline];
  const footprint = footprintCentre(rings);
  if (footprint) renderPolygonHall(batch, { ...footprint, rings, id: style.id, kind: 'works' }, ground, details, style);
}

function plainHall(batch, roofs, h, g) {
  // Length runs along the compass heading `angle`.
  const t = h.angle * Math.PI / 180, ux = Math.sin(t), uz = -Math.cos(t), vx = -uz, vz = ux;
  const L = h.length / 2, W = h.width / 2, H = h.height;
  const P = (s, q, y) => [h.x + ux * s + vx * q, g + y, h.z + uz * s + vz * q];
  const wall = color(h.wall || '#7d756c'), roof = color(h.roofColor || '#4d4a46'), dark = color('#2c2d2f');
  const rise = h.roof === 'flat' ? 0.4 : (h.rise ?? Math.min(3.5, W * 0.12));
  const wallTop = q => h.roof === 'shed' ? H + rise * (q + W) / (2 * W) : H;
  const sides = [[[-L, -W], [L, -W]], [[L, -W], [L, W]], [[L, W], [-L, W]], [[-L, W], [-L, -W]]];
  for (const [[s0, q0], [s1, q1]] of sides) {
    batch.quad(P(s0, q0, 0), P(s1, q1, 0), P(s1, q1, wallTop(q1)), P(s0, q0, wallTop(q0)), wall);
    const a = P(s0, q0, 0), b = P(s1, q1, 0), len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    let nx = (a[0] + b[0]) / 2 - h.x, nz = (a[2] + b[2]) / 2 - h.z;
    const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    const k = Math.min(0.45, 1.2 / len);                         // 1.2 m blank at the corners
    const at = (t, y, o = 0.06) => [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + y, a[2] + (b[2] - a[2]) * t + nz * o];
    for (const [y, height, c] of h.bands || []) {                // coloured facade bands over the whole wall
      batch.quad(at(0, y, 0.04), at(1, y, 0.04), at(1, y + height, 0.04), at(0, y + height, 0.04), color(c));
    }
    for (const [y, height] of h.ribbons || []) {                 // window ribbons, slightly proud of the wall
      batch.quad(at(k, y), at(1 - k, y), at(1 - k, y + height), at(k, y + height), dark);
    }
    for (const [y, height, w, step] of h.windows || []) {        // separate windows in a row
      const n = Math.floor((len - 2.4) / step) + 1;
      if (n < 1 || len < w + 2) continue;
      const first = 0.5 - (n - 1) * step / len / 2, hw = w / 2 / len;
      for (let i = 0; i < n; i++) {
        const c = first + i * step / len;
        batch.quad(at(c - hw, y, 0.08), at(c + hw, y, 0.08), at(c + hw, y + height, 0.08), at(c - hw, y + height, 0.08), dark);
      }
    }
  }
  const e = 0.3;
  if (h.roof === 'shed') {
    roofs.quad(P(-L - e, -W - e, wallTop(-W - e)), P(-L - e, W + e, wallTop(W + e)),
      P(L + e, W + e, wallTop(W + e)), P(L + e, -W - e, wallTop(-W - e)), roof);
    return;
  }
  if (h.roof === 'hip') {
    const long = Math.max(L, W), short = Math.min(L, W), ridge = long - short;
    const Q = L >= W ? P : (s, q, y) => P(q, -s, y);
    const eave = H - e * rise / short;
    const a = Q(-long - e, -short - e, eave), b = Q(long + e, -short - e, eave);
    const c = Q(long + e, short + e, eave), d = Q(-long - e, short + e, eave);
    const r0 = Q(-ridge, 0, H + rise), r1 = Q(ridge, 0, H + rise);
    roofs.face(a, d, r0, roof);
    roofs.face(c, b, r1, roof);
    if (ridge > 0) {
      roofs.quad(b, a, r0, r1, roof);
      roofs.quad(d, c, r1, r0, roof);
    } else {
      roofs.face(b, a, r0, roof);
      roofs.face(d, c, r0, roof);
    }
    return;
  }
  roofs.quad(P(-L - e, -W - e, H), P(L + e, -W - e, H), P(L + e, 0, H + rise), P(-L - e, 0, H + rise), roof);
  roofs.quad(P(L + e, W + e, H), P(-L - e, W + e, H), P(-L - e, 0, H + rise), P(L + e, 0, H + rise), roof);
  for (const s of [-L, L]) roofs.face(P(s, -W, H), P(s, W, H), P(s, 0, H + rise), wall);
  if (h.roof === 'monitor') {         // light-and-aeration lantern along the ridge
    const mw = (h.monitor?.width ?? Math.min(12, W)) / 2, mh = h.monitor?.height ?? 3.2, ml = L - (h.monitor?.inset ?? 6);
    const base = H + rise * (1 - mw / W);
    for (const q of [-mw, mw]) {
      batch.quad(P(-ml, q, base), P(ml, q, base), P(ml, q, H + rise + mh), P(-ml, q, H + rise + mh), wall);
      batch.quad(P(-ml + 0.5, q * 1.002, base + 0.4), P(ml - 0.5, q * 1.002, base + 0.4),
        P(ml - 0.5, q * 1.002, H + rise + mh - 0.5), P(-ml + 0.5, q * 1.002, H + rise + mh - 0.5), dark);
    }
    roofs.quad(P(-ml - e, -mw - e, H + rise + mh), P(ml + e, -mw - e, H + rise + mh), P(ml + e, 0, H + rise + mh + 0.8), P(-ml - e, 0, H + rise + mh + 0.8), roof);
    roofs.quad(P(ml + e, mw + e, H + rise + mh), P(-ml - e, mw + e, H + rise + mh), P(-ml - e, 0, H + rise + mh + 0.8), P(ml + e, 0, H + rise + mh + 0.8), roof);
    for (const s of [-ml, ml]) batch.quad(P(s, -mw, base), P(s, mw, base), P(s, mw, H + rise + mh), P(s, -mw, H + rise + mh), wall);
  }
}
