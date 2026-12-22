import * as THREE from 'three';
import { beam, pipe, truss } from './plant.js';
import { hallDetails } from './plant_halls.js';
import { worksMaterial } from './works.js';
import layout from './peninsula.json';

const { field, forest, clearing, traces, yard, plant } = layout;
export const peninsulaBuildingIds = new Set(layout.buildings.filter(b => b.osm).map(b => b.osm));

const color = value => new THREE.Color(value);
const plan = ([x, , z]) => [x, z];
const xyz = ([x, z], y) => [x, y, z];
const lerp = THREE.MathUtils.lerp;
const terrainBox = [-1990, -665, -1188, 88];
const distance = ([x, z], [a, b]) => Math.hypot(x - a, z - b);
const segment = (p, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = THREE.MathUtils.clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return distance(p, [a[0] + dx * t, a[1] + dz * t]);
};
const pathDistance = (p, points) => {
  let nearest = Infinity;
  for (let i = 1; i < points.length; i++) nearest = Math.min(nearest, segment(p, points[i - 1], points[i]));
  return nearest;
};

function inside([x, z], polygon) {
  let value = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[i], [c, d] = polygon[j];
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) value = !value;
  }
  return value;
}

function eachTerrainPoint({ min: [x0, z0], size: [nx, nz], step }, box, visit) {
  const [west, north, east, south] = box;
  for (let j = Math.max(0, Math.ceil((north - z0) / step)); j <= Math.min(nz - 1, Math.floor((south - z0) / step)); j++) {
    for (let i = Math.max(0, Math.ceil((west - x0) / step)); i <= Math.min(nx - 1, Math.floor((east - x0) / step)); i++) {
      visit([x0 + i * step, z0 + j * step], j * nx + i);
    }
  }
}

export function raisePeninsulaCrest(terrain, heights) {
  eachTerrainPoint(terrain, [-1960, -550, -1785, -35], (p, i) => {
    if (heights[i] < 12) return;
    const d = pathDistance(p, field.crest);
    const edge = Math.min(1, distance(p, field.crest[0]) / 38, distance(p, field.crest.at(-1)) / 34);
    heights[i] += Math.round(Math.max(0, 1 - d / field.crestWidth) * field.crestRise * 10 * edge);
  });
}

export function tintPeninsula(terrain, colors) {
  const slag = [...field.polygon, field.polygon[0]];
  eachTerrainPoint(terrain, terrainBox, (p, i) => {
    const [x, z] = p;
    const variation = 0.53 + 0.19 * Math.sin(x * 0.042 + z * 0.011) +
      0.13 * Math.sin(x * 0.085 - z * 0.056) + 0.10 * Math.sin(x * 0.19 + z * 0.138);
    let target, weight;
    if (inside(p, field.polygon)) {
      const rim = Math.max(0, 1 - pathDistance(p, field.crest) / 29);
      target = field.palette[0].map((value, c) => lerp(value, field.palette[1][c], variation - rim * 0.22));
      weight = Math.min(1, 0.27 + pathDistance(p, slag) / 17);
    } else if (inside(p, yard.polygon) || inside(p, plant.polygon)) {
      target = [111, 107, 96].map(v => v + (variation - 0.5) * 32);
      weight = 0.87;
    } else if (forest.areas.some(area => inside(p, area))) {
      target = [68, 77, 51].map(v => v + (variation - 0.5) * 18);
      weight = 0.77;
    } else {
      return;
    }
    for (let c = 0; c < 3; c++) colors[i * 3 + c] = Math.round(lerp(colors[i * 3 + c], target[c], weight));
  });
  return colors;
}

const within = ([x, z]) => x >= terrainBox[0] && z >= terrainBox[1] && x <= terrainBox[2] && z <= terrainBox[3];
const pairs = flat => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);
const forestAt = p => forest.areas.some(poly => inside(p, poly));

export function peninsulaTrees(data, ground) {
  const roads = data.roads.map(([kind, width, , , , flat]) => ({
    width: kind === 'rail' ? 5.3 : width / 2 + 2.3, points: pairs(flat),
  })).filter(({ points }) => points.some(within));
  const sheds = layout.buildings.filter(b => b.corners).map(b => b.corners);
  const blocks = [...sheds, ...yard.sheds.map(b => b.corners)];
  const clear = p => pathDistance(p, clearing.route) < 8.7 || inside(p, clearing.turning) ||
    roads.some(({ points, width }) => pathDistance(p, points) < width) ||
    blocks.some(poly => inside(p, poly) || pathDistance(p, [...poly, poly[0]]) < 3.6);
  const result = data.trees.filter(p => !within(p) || !(forestAt(p) || inside(p, field.polygon) ||
    inside(p, yard.polygon) || inside(p, plant.polygon) || clear(p)));
  let state = forest.seed;
  const random = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const plantAt = ([x, z], h, kind) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10,
    Math.round(h * 10) / 10, kind, Math.floor(random() * 6)];
  const aboveWater = ([x, z]) => ground.heightAt(x, z) > data.waterLevel + 0.65;
  const { step, height: [low, high], birchShare } = forest;
  for (let z = -565; z < -44; z += step) {
    for (let x = -1662; x < -1197; x += step) {
      const p = [x + (random() - 0.5) * step * 0.91, z + (random() - 0.5) * step * 0.91];
      if (!forestAt(p) || clear(p) || !aboveWater(p) || inside(p, yard.polygon)) continue;
      // nature.py uses kind 2 for birch and kind 0 for aspen and other broadleaves.
      result.push(plantAt(p, lerp(low, high, random()), random() < birchShare ? 2 : 0));
    }
  }
  for (const line of field.shrubLines) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], n = Math.max(1, Math.floor(distance(a, b) / 11));
      for (let j = 0; j < n; j++) {
        const p = a.map((v, k) => lerp(v, b[k], (j + random()) / n) + (random() - 0.5) * 9);
        if (aboveWater(p) && !clear(p) && !forestAt(p)) result.push(plantAt(p, lerp(0.9, 2.45, random()), 6));
      }
    }
  }
  return result;
}

function frame([x, z], angle, y) {
  const a = angle * Math.PI / 180, e = Math.sin(a), s = -Math.cos(a);
  return (u, v, h = 0) => [x + e * u - s * v, y + h, z + s * u + e * v];
}

function flatRoof(batch, points, height, fill) {
  const vertices = points.map(([x, z]) => new THREE.Vector2(x, z));
  for (const indices of THREE.ShapeUtils.triangulateShape(vertices, [])) {
    batch.face(...indices.map(i => xyz(points[i], height)), fill);
  }
}

function signedArea(a, b, p) {
  return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
}

function clipAgainstEdge(polygon, a, b) {
  const result = [];
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i], q = polygon[(i + 1) % polygon.length];
    const dp = signedArea(a, b, p), dq = signedArea(a, b, q);
    if (dp >= 0) result.push(p);
    if ((dp >= 0) !== (dq >= 0)) result.push(p.map((v, k) => lerp(v, q[k], dp / (dp - dq))));
  }
  return result;
}

function drapedSurface(batch, at, { min: [originX, originZ], step }) {
  // Clip to the same two planes in each DEM cell that ground.heightAt uses.
  return (polygon, fill, lift) => {
    const xs = polygon.map(p => (p[0] - originX) / step), zs = polygon.map(p => (p[1] - originZ) / step);
    for (let i = Math.floor(Math.min(...xs)); i <= Math.floor(Math.max(...xs)); i++) {
      for (let j = Math.floor(Math.min(...zs)); j <= Math.floor(Math.max(...zs)); j++) {
        const x = originX + i * step, z = originZ + j * step;
        const a = [x, z], b = [x + step, z], c = [x, z + step], d = [x + step, z + step];
        for (const [p, q, r] of [[a, b, c], [b, d, c]]) {
          const patch = clipAgainstEdge(clipAgainstEdge(clipAgainstEdge(polygon, p, q), q, r), r, p);
          for (let k = 2; k < patch.length; k++) {
            const tri = [patch[0], patch[k - 1], patch[k]];
            if (Math.abs(signedArea(...tri)) > 0.00001) batch.face(...tri.map(v => xyz(v, at(...v) + lift)), fill);
          }
        }
      }
    }
  };
}

function lane(draw, points, widths, fill, rut, lift, rutWidth, rutOffset) {
  const tints = [0.89, 0.94, 1, 1.06].map(t => fill.clone().multiplyScalar(t));
  const rows = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], n = Math.ceil(distance(a, b) / 4.4);
    for (let j = i === 1 ? 0 : 1; j <= n; j++) {
      const t = j / n;
      rows.push({ p: a.map((x, k) => lerp(x, b[k], t)), width: lerp(widths[i - 1], widths[i], t) });
    }
  }
  const edges = rows.map(({ p, width }, i) => {
    const a = rows[Math.max(0, i - 1)].p, b = rows[Math.min(rows.length - 1, i + 1)].p;
    const length = distance(a, b);
    const drift = Math.sin(i * 0.44) * 0.09;
    const left = width * (0.5 + 0.045 * Math.sin(i * 0.64 - 2));
    const right = width * (0.5 + 0.045 * Math.sin(i * 0.64 + 2));
    const half = rutWidth / 2;
    return [-left, drift - rutOffset - half, drift - rutOffset + half, drift + rutOffset - half, drift + rutOffset + half, right].map(q => {
      const x = p[0] - (b[1] - a[1]) * q / length, z = p[1] + (b[0] - a[0]) * q / length;
      return [x, z];
    });
  });
  for (let i = 1; i < edges.length; i++) {
    const tone = tints[Math.floor(2 + 1.85 * Math.sin(i * 0.53))];
    for (let j = 1; j < edges[i].length; j++) {
      draw([edges[i - 1][j - 1], edges[i - 1][j], edges[i][j], edges[i][j - 1]], j % 2 ? tone : rut, lift);
    }
  }
}

function mound(batch, at, { at: centre, angle, size: [length, width, rise], color: tint }) {
  const P = frame(centre, angle, 0), fill = color(tint), sides = 12;
  const rings = [1, 0.62, 0.25].map((scale, row) => Array.from({ length: sides }, (_, i) => {
    const theta = i * Math.PI * 2 / sides, n = 1 + 0.14 * Math.sin(i * 4.1 + centre[0] + row);
    const p = plan(P(Math.cos(theta) * length / 2 * scale * n, Math.sin(theta) * width / 2 * scale * n));
    return xyz(p, at(...p) + rise * [0.015, 0.50, 0.85][row]);
  }));
  const top = xyz(centre, at(...centre) + rise);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const tone = fill.clone().multiplyScalar(0.79 + (i * 7 % 11) * 0.037);
    for (let row = 1; row < rings.length; row++) batch.quad(rings[row - 1][i], rings[row][i], rings[row][j], rings[row - 1][j], tone);
    batch.face(rings[2][i], top, rings[2][j], tone);
  }
}

function shed(batch, details, collision, at, { corners, height, roof, wall, roofEnd }) {
  collision.insert([corners]);
  const levels = corners.map(p => at(...p));
  const top = levels.reduce((sum, y) => sum + y, 0) / levels.length + height;
  const floor = Math.min(...levels) - 0.24;
  const fill = color(wall), metal = color(roof);
  const [a, b] = corners.reduce(([a, b], p, i) => {
    const q = corners[(i + 1) % corners.length];
    return distance(p, q) > distance(a, b) ? [p, q] : [a, b];
  }, [corners[0], corners[1]]);
  flatRoof(batch, corners, top, metal);
  if (roofEnd) {
    const { fromX } = roofEnd;
    const end = [];
    for (const [i, p] of corners.entries()) {
      const q = corners[(i + 1) % corners.length];
      if (p[0] >= fromX) end.push(p);
      if ((p[0] < fromX) !== (q[0] < fromX)) end.push([fromX, lerp(p[1], q[1], (fromX - p[0]) / (q[0] - p[0]))]);
    }
    flatRoof(batch, end, top + 0.028, color(roofEnd.color));
  }
  for (let i = 0; i < corners.length; i++) {
    const p = corners[i], q = corners[(i + 1) % corners.length];
    const shade = fill.clone().multiplyScalar(0.88 + (i * 7 % 5) * 0.036);
    batch.quad(xyz(p, floor), xyz(q, floor), xyz(q, top), xyz(p, top), shade);
  }
  const length = distance(a, b), n = Math.max(1, Math.ceil(length / 19));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.49) / n;
    const p = a.map((v, k) => lerp(v, b[k], u));
    const grade = at(...p), delta = b.map((x, k) => (x - a[k]) / length);
    const edge = s => p.map((x, k) => x + delta[k] * s);
    beam(batch, xyz(edge(-1.32), grade + 1.1), xyz(edge(1.32), grade + 1.1), 0.16, 2.18, color('#5e584e'));
    details.add(xyz(p, grade), near => {
      for (let x = -1.15; x < 1.24; x += 0.29) {
        beam(near, xyz(edge(x), grade + 0.04), xyz(edge(x), grade + 2.16), 0.18, 0.023, metal);
      }
    });
  }
}

function timberStacks(batch, details, at, { at: centre, angle, grid: [columns, rows], kind, length, levels, rowOffsets }) {
  const bark = color('#76624d'), endgrain = color('#c6a779'), lumber = color('#b99b70');
  const origin = frame(centre, angle, 0);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const row = rowOffsets?.[j] ?? (j - (rows - 1) / 2) * 5.15;
      const p = plan(origin((i - (columns - 1) / 2) * (length + 2.3), row + (i % 2) * 0.72));
      const P = frame(p, angle, at(...p) + 0.18);
      const depth = length * (0.95 + (i * 7 + j * 3) % 7 * 0.019);
      for (let row = 0; row < levels; row++) {
        const h = 0.28 + row * 0.44, width = 3.0 - row * 0.28;
        const shade = (kind === 'logs' ? bark.clone().lerp(endgrain, 0.42) : lumber.clone())
          .multiplyScalar(0.95 + (row * 3 + i % 3) % 7 * 0.046);
        beam(batch, P(-depth / 2, 0, h), P(depth / 2, 0, h), width, 0.36, shade);
        for (const side of [-1, 1]) {
          const u = side * (depth / 2 + 0.024);
          batch.quad(P(u, -width / 2, h - 0.18), P(u, width / 2, h - 0.18),
            P(u, width / 2, h + 0.18), P(u, -width / 2, h + 0.18), endgrain);
        }
        details.add(P(0, 0), near => {
          if (kind === 'boards') {
            for (const q of [-width / 2, width / 2]) {
              beam(near, P(-depth / 2, q, h - 0.08), P(depth / 2, q, h - 0.08), 0.036, 0.045, bark);
              beam(near, P(-depth / 2, q, h + 0.06), P(depth / 2, q, h + 0.06), 0.036, 0.042, bark);
            }
          } else {
            for (const sign of [-1, 1]) {
              for (let q = -width / 2 + 0.17; q < width / 2 - 0.13; q += 0.32) {
                const u = sign * (depth / 2 + row * 0.027 + 0.036);
                pipe(near, [P(u - sign * 0.14, q, h), P(u + sign * 0.065, q, h)], 0.145, endgrain, 6, true);
              }
            }
          }
        });
      }
    }
  }
}

function hopper(batch, at, { at: centre, angle, size: [length, width, height], color: tint }) {
  const P = frame(centre, angle, at(...centre)), steel = color(tint), steelDark = color('#4c504b');
  const ring = (s, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => P(x * length * s / 2, z * width * s / 2, h));
  const throat = ring(0.33, height - 3.55), rim = ring(1, height), floor = ring(0.24, height - 3.46);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    batch.quad(throat[i], throat[j], rim[j], rim[i], steel);
    batch.face(rim[i], rim[j], floor[j], steelDark);
    batch.face(rim[i], floor[j], floor[i], steelDark);
    beam(batch, rim[i], rim[j], 0.22, 0.22, steelDark);
  }
  batch.quad(...floor, steelDark);
  beam(batch, P(0, 0, height - 3.63), P(0.58, 0, height - 5.45), width * 0.27, length * 0.25, steel);
  const legs = ring(0.84, height - 1.03);
  legs.forEach((p, i) => {
    beam(batch, xyz(plan(p), at(...plan(p)) - 0.15), p, 0.28, 0.29, steelDark);
    const q = legs[(i + 1) % legs.length];
    beam(batch, [p[0], p[1] - 3.0, p[2]], [q[0], q[1] - 0.35, q[2]], 0.16, 0.14, steel);
  });
}

function conveyor(batch, details, at, { ends, width }) {
  const [a, b] = ends.map(([x, z, h]) => [x, at(x, z) + h, z]);
  const run = distance(plan(a), plan(b)), dx = (b[0] - a[0]) / run, dz = (b[2] - a[2]) / run;
  const path = (t, q = 0, h = 0) => [lerp(a[0], b[0], t) - dz * q, lerp(a[1], b[1], t) + h, lerp(a[2], b[2], t) + dx * q];
  const steel = color('#636759'), belt = color('#414643'), rusty = color('#7b6c52');
  truss(batch, path(0, 0, -0.41), path(1, 0, -0.41), width, 0.76, steel, 2.6, 0.11);
  beam(batch, a, b, width * 0.83, 0.13, belt);
  for (const q of [-width / 2, width / 2]) beam(batch, path(0, q, 0.08), path(1, q, 0.08), 0.11, 0.18, rusty);
  beam(batch, path(0.95, width * 0.58, -0.19), path(0.99, width * 0.86, -0.19), 0.44, 0.44, rusty);
  const supports = Math.max(2, Math.ceil(run / 13));
  for (let i = 0; i < supports; i++) {
    const t = (i + 0.27) / supports;
    const feet = [-1, 1].map(k => {
      const tip = path(t, k * width * 0.48, -0.55), p = plan(path(t, k * width * 0.69));
      const foot = xyz(p, at(...p) - 0.16);
      beam(batch, foot, tip, 0.20, 0.19, steel);
      return foot;
    });
    beam(batch, [feet[0][0], feet[0][1] + 0.6, feet[0][2]], path(t, width * 0.48, -0.74), 0.125, 0.12, steel);
  }
  details.add(path(0.5), near => {
    for (let s = 0.55; s < run; s += 1.03) {
      beam(near, path(s / run, -width * 0.46, -0.085), path(s / run, width * 0.46, -0.085), 0.13, 0.16, rusty);
    }
  });
}

export function peninsulaMesh(data, ground, scene, { Triangles, collision }) {
  const group = new THREE.Group(), nearby = new THREE.Group();
  group.name = 'Полуостров за КА-5';
  nearby.name = 'Ближние детали';
  scene.add(group);
  group.add(nearby);
  const details = hallDetails(Triangles, nearby, worksMaterial);
  const solid = new Triangles(), surfaces = new Triangles(), at = ground.heightAt;
  const drawSurface = drapedSurface(surfaces, at, data.terrain);
  const sand = color('#a69779'), rut = color('#91856b');
  lane(drawSurface, clearing.route, clearing.width, sand, rut, 0.10, 0.74, 1.08);
  if (yard.approach?.length > 1) {
    lane(drawSurface, yard.approach, yard.approach.map(() => 4.8), color('#87816e'), rut, 0.09, 0.47, 0.94);
  }
  drawSurface(clearing.turning, sand, 0.085);
  for (const { points, width } of traces) {
    lane(drawSurface, points, points.map(() => width), color('#696862'), color('#565754'), 0.082, 0.52, 1.02);
  }
  for (const spec of [...field.ridges, ...plant.piles]) mound(solid, at, spec);
  for (const spec of plant.hoppers) hopper(solid, at, spec);
  for (const spec of plant.conveyors) conveyor(solid, details, at, spec);
  const mapped = new Map(data.buildings.filter(([, , , id]) => peninsulaBuildingIds.has(String(id)))
    .map(([, , rings, id]) => [String(id), pairs(rings[0])]));
  for (const spec of [...layout.buildings, ...yard.sheds]) {
    const corners = spec.corners ?? mapped.get(spec.osm);
    if (corners) shed(solid, details, collision, at, { ...spec, corners });
  }
  for (const spec of yard.stacks) timberStacks(solid, details, at, spec);
  const surfaceMaterial = worksMaterial.clone();
  // The thin draped strips share the DEM planes. Keep them distinct at aerial camera distances too.
  surfaceMaterial.polygonOffset = true;
  surfaceMaterial.polygonOffsetFactor = -1;
  surfaceMaterial.polygonOffsetUnits = -5;
  const equipment = solid.mesh(worksMaterial), groundCover = surfaces.mesh(surfaceMaterial);
  equipment.name = 'Сооружения и склады полуострова';
  groundCover.name = 'Просека и следы на отвале';
  equipment.castShadow = true;
  group.add(equipment, groundCover);
  return details.update;
}
