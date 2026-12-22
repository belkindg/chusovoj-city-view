// Водоканал Чусового на 2005–2008 гг. (08.12.2026): ОСК «Шибаново» в рабочем состоянии (отстойники и аэротенки с
// водой), береговой водозабор «Усьва», НФС на Калаповской 15а с ПС 35/6 кВ «Насосная», насосная II подъёма на
// Юности 5. Данные и уровни доверия — water_works.json (.build/plant/y-city/objects.json); мелочь — ближними мешами.
import * as THREE from 'three';
import { beam, disc, pipe, railing, shell, truss, walkway } from './plant.js';
import { hallDetails, renderHallFootprint } from './plant_halls.js';
import { portal, transformer, wire } from './plant_power.js';
import { worksMaterial } from './works.js';
import layout from './water_works.json';

const { osk, intake, nfs, yun5 } = layout;
const sites = { osk, intake, nfs, yun5 };
const color = value => new THREE.Color(value);
const { lerp, smoothstep } = THREE.MathUtils;
const conc = color('#b3afa0'), coping = color('#c6c2b4'), inner = color('#89877a');
const steel = color('#626969'), dark = color('#343833'), rail = color('#7f8580'), grate = color('#63645a');
const water = color('#49504a'), aerated = color('#45443a'), ditchWater = color('#4b5248');
const gravel = color('#b2a78e'), shoulder = color('#9f987b');
const black = color('#242725'), white = color('#e2e0d3');
const tau = Math.PI * 2;
const square = ([x0, z0, x1, z1]) => [[x0,z0], [x1,z0], [x1,z1], [x0,z1]];
const bounds = points => [Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1])),
  Math.max(...points.map(p => p[0])), Math.max(...points.map(p => p[1]))];
const contains = ([l, t, r, b], x, z) => l <= x && x <= r && t <= z && z <= b;
const extend = ([l, t, r, b], distance) => [l - distance, t - distance, r + distance, b + distance];
const elevate = ([x, y, z], h) => [x, y + h, z];
const between = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ring = ([x, z], radius, n) => Array.from({ length: n }, (_, i) =>
  [x + radius * Math.cos(i * tau / n), z + radius * Math.sin(i * tau / n)]);
const bankBounds = ({ center: [x, z], size: [w, d] }) => [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
const onCircle = (x, z, y, r, a) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function annulus(batch, x, z, y, r0, r1, fill, n) {
  for (let i = 0; i < n; i++) {
    const a = i / n * tau, b = (i + 1) / n * tau;
    batch.quad(onCircle(x, z, y, r0, a), onCircle(x, z, y, r0, b), onCircle(x, z, y, r1, b), onCircle(x, z, y, r1, a), fill);
  }
}

// Водоприёмный ковш — кольцо для общей речной воды (waterMesh в world.js), тот же материал, что у Усьвы.
function channelRing({ line, width }) {
  const half = width / 2, left = [], right = [];
  line.forEach(([x, z], i) => {
    const [px, pz] = line[Math.max(0, i - 1)], [nx, nz] = line[Math.min(line.length - 1, i + 1)];
    const length = Math.hypot(nx - px, nz - pz), vx = -(nz - pz) / length, vz = (nx - px) / length;
    left.push([x + vx * half, z + vz * half]);
    right.push([x - vx * half, z - vz * half]);
  });
  return [[...left, ...right.reverse()]];
}
export const waterWorksWater = [channelRing(intake.channel)];

export const waterWorksBuildingIds = new Set(Object.values(sites).flatMap(site =>
  site.buildings.map(b => b.osm).filter(Boolean)));
const removedFences = new Set(layout.fencesToRemove.map(String));
export const keepWaterWorksFence = ([, , , points]) => !removedFences.has(String(points.slice(0, 4)));
export const keepWaterWorksWater = ([outer]) => !outer.every(([x, z]) => contains(osk.replaceWater, x, z));

export function waterWorksTerrainColors({ min: [x0, z0], size: [width, depth], step }, colors) {
  const [l, t, r, b] = osk.turf, edge = 32;
  for (let j = Math.max(0, Math.floor((t - edge - z0) / step)); j < Math.min(depth, (b + edge - z0) / step); j++) {
    const z = z0 + j * step;
    for (let i = Math.max(0, Math.floor((l - edge - x0) / step)); i < Math.min(width, (r + edge - x0) / step); i++) {
      const x = x0 + i * step, weight = smoothstep(Math.min(x - l, r - x, z - t, b - z), -edge, 12);
      const variation = 3 * Math.sin(i * 2.64 + j * 1.34) + 3 * Math.sin(x / 34) * Math.cos(z / 38);
      const k = (j * width + i) * 3;
      colors[k] = Math.round(lerp(colors[k], 133 + variation, weight));
      colors[k + 1] = Math.round(lerp(colors[k + 1], 146 + variation, weight));
      colors[k + 2] = Math.round(lerp(colors[k + 2], 98 + variation, weight));
    }
  }
  return colors;
}

export function waterWorksTerrainSections(waterLevel, distanceToEdge) {
  const { line, width, bankWidth } = intake.channel, half = width / 2;
  const segments = line.slice(1).map((point, i) => [line[i], point]);
  const [head, next] = line;
  const dx = next[0] - head[0], dz = next[1] - head[1], length = Math.hypot(dx, dz);
  const sections = [{
    bounds: extend(bounds(line), half + bankWidth),
    gradeGround(x, z, y) {
      const beforeHead = ((x - head[0]) * dx + (z - head[1]) * dz) / length;
      if (beforeHead < -3) return;
      const distance = Math.min(...segments.map(([a, b]) => distanceToEdge(x, z, a, b)[0]));
      const weight = (1 - smoothstep(distance, half + 0.9, half + bankWidth)) * smoothstep(beforeHead, -3, 0);
      if (weight) return { distance: 0, weight, y: lerp(y, Math.min(y, waterLevel - 0.82), weight) };
    },
  }];
  for (const reservoir of [...nfs.reservoirs, ...yun5.reservoirs]) {
    const [l, t, r, b] = bankBounds(reservoir);
    sections.push({
      bounds: [l, t, r, b],
      gradeGround(x, z, y) {
        const weight = smoothstep(Math.min(x - l, r - x, z - t, b - z), 0, 7.5);
        if (weight) return { distance: 0, weight, y: y + reservoir.rise * weight };
      },
    });
  }
  // На Юности, 5 перепад исходной сетки под машинным залом превышает 4 м.
  // Принятые отметки площадок — по середине склона. Откос плавно сходит
  // на нет до дороги, не затрагивая обваловку соседних резервуаров.
  for (const {outline, landing} of yun5.buildings) {
    const [a,b,,d] = outline;
    const w = Math.hypot(b[0]-a[0],b[1]-a[1]), h = Math.hypot(d[0]-a[0],d[1]-a[1]);
    const dx = (b[0]-a[0])/w, dz = (b[1]-a[1])/w, reach = w > 20 ? 16 : 9;
    sections.push({
      bounds: extend(bounds(outline), reach), spacing: 1.8,
      gradeGround(x,z,y) {
        const u = (x-a[0])*dx + (z-a[1])*dz, v = (z-a[1])*dx - (x-a[0])*dz;
        const distance = Math.hypot(Math.max(-u,0,u-w),Math.max(-v,0,v-h));
        const weight = 1 - smoothstep(distance, 2, reach);
        if (weight) return {distance, weight, y: lerp(y,landing,weight)};
      }
    });
  }
  return sections;
}

export const waterWorksClearings = [
  ...Object.values(sites).flatMap(site => site.buildings.map(b => square(extend(bounds(b.outline), 1.5)))),
  ...osk.clarifiers.map(t => ring(t.center, t.diameter / 2 + 1.4, 18)),
  ...osk.smallTanks.map(t => ring(t.center, t.diameter / 2 + 0.8, 12)),
  square(extend(osk.aeration.bounds, 1.8)),
  ...osk.beds.map(b => square(extend(b.bounds, -3))),
  ...[...nfs.reservoirs, ...yun5.reservoirs].map(r => square(bankBounds(r))),
  square(extend(bounds(nfs.substation.outline), 3)),
  intake.apron,
  [[-3398,-3377],[-3382,-3389],[-3346,-3427],[-3329,-3440],[-3316,-3429],[-3328,-3409],[-3375,-3364]],
];

// Наивысшая точка рельефа внутри прямоугольника (шаг 3 м): вода и борт чаши не должны уходить под бугор DEM.
function highest(at, [l, t, r, b], step = 3) {
  let best = -Infinity;
  for (let z = t; z <= b + 1e-6; z += Math.min(step, b - t || step)) {
    for (let x = l; x <= r + 1e-6; x += Math.min(step, r - l || step)) best = Math.max(best, at(x, z));
  }
  return best;
}

function random(seed) {
  let state = seed >>> 0;
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Сетка с цветом в вершинах (плавные переходы воды/пены и травы на обваловке); пишет в те же массивы, что Triangles.face.
function shadedGrid(batch, nx, nz, point, paint) {
  const p = [], c = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { p.push(point(i / nx, j / nz)); c.push(paint(i / nx, j / nz)); }
  const k = (i, j) => j * (nx + 1) + i;
  const face = (a, b, d) => {
    batch.position.push(...p[a], ...p[b], ...p[d]);
    for (const v of [a, b, d]) batch.colors.push(c[v].r, c[v].g, c[v].b);
    batch.uv.push(0, 0, 0, 0, 0, 0);
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    face(k(i, j), k(i + 1, j), k(i + 1, j + 1));
    face(k(i, j), k(i + 1, j + 1), k(i, j + 1));
  }
}

function pad(batch, at, [l, t, r, b], spacing, paint, lift = 0.12) {
  const nx = Math.ceil((r - l) / spacing), nz = Math.ceil((b - t) / spacing);
  const point = (i, j) => {
    const x = lerp(l, r, i / nx), z = lerp(t, b, j / nz);
    return [x, at(x, z) + lift, z];
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    batch.quad(point(i,j), point(i,j+1), point(i+1,j+1), point(i+1,j), paint(i / nx, j / nz));
  }
}

function renderBuilding(batch, at, details, collision, key, entry) {
  const { outline, id, height, facade, roofColor, floors = 1, roof = 'flat', rise } = entry;
  const style = {
    id: 'water-' + key + '-' + id, height, roof, rise, roofColor, material: 'silicate',
    wall: '#dedbd0', trim: '#aaa79a', plinth: '#827e70', frame: '#c5c6b8', parapet: 0.16,
    infill: 0, damage: 0.012, bay: 5.5,
  };
  if (facade === 'glazed') {
    Object.assign(style, {
      wall: key === 'intake' ? '#ccc6b2' : '#dedbd2',
      ribbons: [[height * 0.51, height * 0.25]], bay: 5.4,
      gates: [{ side: 'q+', at: 0.24, width: 3.1, height: 3.0, color: '#606862', canopy: 0.85 }],
    });
  } else if (facade === 'booth') {
    // Проходная НФС по панораме 2013 г. (h5W-94): западный фасад ≈6,6 м, окно в белой раме по центру, синяя
    // табличка над ним, красная дверь у южного угла; плоская кровля с карнизом из двух рядов кирпича.
    Object.assign(style, {
      angle: 180, wall: '#e6e4dc', trim: '#c9c6bb', plinth: '#b9b6ab', parapet: 0.22, pilasters: false,
      windows: [], vents: [], gutters: false, damage: 0, plinthHeight: 0.25,
      gates: [{ side: 'q+', at: 0.22, width: 1.05, height: 2.12, color: '#8c2a27' }],
      endGlazing: [{ side: 'q+', at: 0.48, width: 0.9, height: 1.48, bottom: 0.85 }],
      signs: [{ side: 'q+', at: 0.48, width: 0.8, height: 0.42, bottom: 2.62, text: ' ', board: '#4d6c8c', ink: '#d6dbe0' }],
    });
  } else {
    const office = facade === 'office' || facade === 'renovated';
    style.windows = Array.from({ length: floors }, (_, i) =>
      [Math.min(1.25, height * 0.26) + i * height / floors, office ? 1.52 : 1.24, office ? 1.68 : 1.33, office ? 3.43 : 3.56]);
    style.gates = [{ side: 'q+', at: 0.31, width: office ? 1.36 : 1.85, height: 2.25, color: '#667168',
      canopy: office ? 0.76 : 0 }];
    style.pilasters = false;
    if (facade === 'renovated') Object.assign(style, { wall: '#e3e0d6', trim: '#aaaead', plinth: '#727972', damage: 0.005 });
  }
  collision.insert([outline]);
  renderHallFootprint(batch, outline, at, details, style);
}

function steelFence(batch, details, at, { points, height }) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.ceil(length / 2.9);
    const p = (s, h) => {
      const [x, z] = between(a, b, s / length);
      return [x, at(x, z) + h, z];
    };
    for (let k = 0; k < count; k++) {
      const l = k * length / count, r = (k + 1) * length / count;
      beam(batch, p(l, -0.17), p(l, height + 0.06), 0.076, 0.076, black);
      for (const h of [0.28, height - 0.18]) beam(batch, p(l, h), p(r, h), 0.046, 0.066, dark);
      details.add(p((l + r) / 2, 0), near => {
        for (let u = l + 0.15; u < r - 0.055; u += 0.17) {
          near.quad(p(u - 0.018, 0.19), p(u + 0.018, 0.19), p(u + 0.018, height), p(u - 0.018, height), black);
          near.face(p(u - 0.018, height), p(u + 0.018, height), p(u, height + 0.09), black);
        }
      });
    }
    beam(batch, p(length, -0.13), p(length, height + 0.06), 0.08, 0.08, black);
  }
}

function driveGate(batch, details, at, { span: [a, b], portal: top, checks, rows: checkRows, cell = 0.48, height: leaf }) {
  const base = Math.max(at(...a), at(...b));
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]], length = Math.hypot(dx, dz);
  const p = (s, h, q = 0) => [a[0] + (dx * s - dz * q) / length, base + h, a[1] + (dz * s + dx * q) / length];
  const height = leaf ?? (top ? 1.86 : 1.78);
  for (const s of [0, length]) beam(batch, p(s, Math.min(at(...a), at(...b)) - base - 0.18), p(s, top ?? height + 0.17),
    top ? 0.136 : 0.15, top ? 0.136 : 0.15, black);
  if (top) beam(batch, p(-0.10, top), p(length + 0.10, top), 0.13, 0.13, black);
  const columns = Math.max(2, Math.round(length / cell / 2)), rows = checkRows ?? (top ? 3 : 4), bottom = 0.12,
    upper = height - (top ? 0.35 : 0.11);
  for (let leaf = 0; leaf < 2; leaf++) {
    const left = leaf * length / 2 + 0.075, right = (leaf + 1) * length / 2 - 0.075;
    for (const u of [left, right]) beam(batch, p(u, bottom), p(u, height), 0.071, 0.069, black);
    for (const h of [bottom, upper, height]) beam(batch, p(left, h), p(right, h), 0.072, 0.067, black);
    if (checks) {
      for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
        const l = lerp(left, right, i / columns), r = lerp(left, right, (i + 1) / columns);
        const y = lerp(bottom, upper, j / rows), h = lerp(bottom, upper, (j + 1) / rows);
        batch.quad(p(l, y), p(r, y), p(r, h), p(l, h), (i + j + leaf * columns) % 2 ? white : black);
      }
    } else {
      details.add(p((left + right) / 2, 0), near => {
        for (let s = left + 0.16; s < right - 0.1; s += 0.16) beam(near, p(s, bottom), p(s, height), 0.036, 0.040, black);
      });
    }
  }
}

function drawBoothDetails(batch, at, { outline, height }) {
  const [l, t, r, b] = bounds(outline), y = Math.max(...outline.map(p => at(...p))) + height;
  const mast = [l + (r - l) * 0.55, t + (b - t) * 0.62];   // антенна на кровле (панорама 2013 г.)
  beam(batch, [mast[0],y-0.15,mast[1]], [mast[0],y+2.7,mast[1]], 0.05, 0.05, dark);
  for (const h of [1.9, 2.5]) beam(batch, [mast[0],y+h,mast[1]-0.45], [mast[0],y+h,mast[1]+0.45], 0.04, 0.04, rail);
  const door = b - (b - t) * 0.22, foot = at(l, door), sign = color('#d8c27a'), step = color('#a29e90');
  beam(batch, [l-0.38,foot+0.05,door-0.75], [l-0.38,foot+0.05,door+0.75], 0.76, 0.16, step);
  const panel = (w, bottom, h, z, fill) => batch.quad([l-0.06,foot+bottom,z-w/2], [l-0.06,foot+bottom,z+w/2],
    [l-0.06,foot+bottom+h,z+w/2], [l-0.06,foot+bottom+h,z-w/2], fill);
  panel(0.5, 1.45, 0.3, door, sign);                       // объявления на двери
  panel(0.5, 1.05, 0.3, door, sign);
  shell(batch, l - 0.12, door - 0.95, foot + 2.45, foot + 2.62, 0.07, 0.11, dark, 6);   // фонарь у двери
}

function openTank(batch, at, collision, { center, diameter, rim = 0.8, cover }, radial = false) {
  const [x, z] = center, r = diameter / 2, n = radial ? 48 : 24;
  const footprint = ring(center, r, n), heights = [...footprint.map(p => at(...p)), highest(at, [x - r, z - r, x + r, z + r])];
  const top = Math.max(...heights) + rim, low = Math.min(...heights) - 0.36;
  collision.insert([footprint]);
  shell(batch, x, z, low, top, r, r, conc, n);
  const wall = radial ? 0.34 : 0.23, edge = r - wall;
  annulus(batch, x, z, top, edge, r, coping, n);
  shell(batch, x, z, top - 0.66, top, edge, edge, inner, n);
  if (cover) {
    disc(batch, x, z, top - 0.09, edge, color('#aaa89b'), n);
    beam(batch, [x - edge,top - 0.06,z], [x + edge,top - 0.06,z], 0.23, 0.12, coping);
    return top;
  }
  const level = top - 0.40;
  disc(batch, x, z, level, edge, water, n);
  if (radial) {
    const lip = r - 1.03;
    shell(batch, x, z, level, top - 0.105, lip, lip, inner, n);
    annulus(batch, x, z, top - 0.105, lip - 0.19, lip, coping, n);
    shell(batch, x, z, level - 0.18, top + 0.1, 1.55, 1.55, steel, 20);
    disc(batch, x, z, level + 0.017, 1.54, color('#64685a'), 20);
    shell(batch, x, z, level, top + 0.86, 0.64, 0.64, coping, 12);
    disc(batch, x, z, top + 0.86, 0.64, grate, 12);
  }
  return top;
}

function scraper(batch, detail, radius) {
  const deck = 0.92, end = radius - 0.20;
  beam(batch, [-1.04,deck-0.10,0], [end,deck-0.10,0], 1.06, 0.19, grate);
  beam(batch, [end-0.10,0.36,-0.72], [end-0.10,0.36,0.72], 0.50, 0.54, steel);
  truss(detail, [0.68,0.45,0], [end-0.32,0.45,0], 0.91, 0.58, steel, 1.9, 0.075);
  for (const side of [-0.55, 0.55]) railing(detail, [[-0.97,deck,side], [end,deck,side]], rail);
  railing(detail, [[-0.97,deck,-0.55], [-0.97,deck,0.55]], rail);
  for (let p = 2.3; p < end - 0.55; p += 2.85) {
    beam(detail, [p,0.25,0], [p,-0.46,0], 0.062, 0.064, steel);
  }
  beam(detail, [end-0.65,1.15,-0.21], [end-0.24,1.15,-0.21], 0.34, 0.35, color('#485d4d'));
}

function serviceStair(batch, at, x, z, top) {
  const y = at(x, z - 2.2), end = [x, top, z];
  const bottom = [x, y, z - 2.2];
  for (const side of [-0.49, 0.49]) {
    beam(batch, [x+side,y-0.09,z-2.2], [x+side,top-0.10,z], 0.088, 0.16, steel);
    railing(batch, [[x+side,y,z-2.2], [x+side,top,z]], rail);
  }
  const steps = Math.max(3, Math.ceil((top - y) / 0.21));
  for (let j = 1; j <= steps; j++) {
    const [px, py, pz] = between(bottom, end, j / steps);
    beam(batch, [px-0.49,py,pz], [px+0.49,py,pz], 0.23, 0.072, grate);
  }
}

function aerationBlock(batch, details, at, collision, { bounds: [l,t,r,b], divides, endLaunder, footbridges }) {
  const outline = square([l,t,r,b]);
  const base = Math.min(...outline.map(p => at(...p))) - 0.24;
  const top = highest(at, [l, t, r, b]) + 0.84;
  const y = top - 0.37, ends = [t + endLaunder, b - endLaunder];
  const flat = (x0, z0, x1, z1, paint) => batch.quad([x0,y,z0], [x0,y,z1], [x1,y,z1], [x1,y,z0], paint);
  const wall = (x, z, u, v, width, low, hi) =>
    beam(batch, [x,(low+hi)/2,z], [u,(low+hi)/2,v], width, hi-low, conc);
  collision.insert([outline]);
  for (const x of [l, r]) wall(x, t - 0.23, x, b + 0.23, 0.48, base, top);
  for (const z of [t, b]) wall(l, z, r, z, 0.48, base, top);
  for (const z of ends) {
    wall(l, z, r, z, 0.34, y - 0.25, top - 0.12);
    flat(l + 0.23, z === ends[0] ? t + 0.23 : z, r - 0.23, z === ends[0] ? z : b - 0.23, ditchWater);
  }
  for (const x of divides) wall(x, ends[0], x, ends[1], 0.37, y - 0.25, top);
  const boundaries = [l, ...divides, r];
  // Рабочий аэротенк (снимок до 2014 г.): бурая иловая смесь; вдоль одной стенки коридора — полоса аэрации
  // (кипение над фильтросными трубами, светлая пена), к другой стенке — пятнистая гладь. Сетка ячеек ~1,5 м
  // с вершинными цветами видна издали; клочья пены — ближняя мелочь.
  const foam = color('#c9c4b2'), froth = color('#8f8a74');
  for (let i = 1; i < boundaries.length; i++) {
    const a = boundaries[i - 1] + 0.20, c = boundaries[i] - 0.20, rng = random(2885 + i);
    const side = i % 2 ? a : c, inward = i % 2 ? 1 : -1, width = c - a;
    const base = aerated.clone().multiplyScalar(0.95 + 0.03 * (i % 3));
    const nz = Math.round((ends[1] - ends[0]) / 1.45), noise = Array.from({ length: (nz + 1) * 7 }, () => rng());
    shadedGrid(batch, 6, nz, (u, v) => [side + inward * u * width, y, lerp(ends[0], ends[1], v)], (u, v) => {
      const j = Math.round(v * nz), n = noise[j * 7 + Math.round(u * 6)];
      const band = 1 - smoothstep(u, 0.1, 0.4);
      const boil = band * (0.5 + 0.5 * Math.abs(Math.sin(j * 1.7 + i))) + (n > 0.84 ? 0.3 : 0);
      return base.clone().lerp(froth, Math.min(1, boil * 1.2)).lerp(foam, Math.max(0, boil - 0.5) * 1.5)
        .multiplyScalar(0.95 + n * 0.1);
    });
    const pipeX = side + inward * 0.15;
    pipe(batch, [[pipeX, top + 0.22, ends[0] - 0.2], [pipeX, top + 0.22, ends[1] + 0.2]], 0.13, steel, 6, true);
    details.add([(a+c)/2,y,(t+b)/2], near => {
      // клочья пены: неправильные пятиугольники, гуще у полосы аэрации
      const count = Math.round(width * (ends[1] - ends[0]) / 4.5);
      for (let k = 0; k < count; k++) {
        const u = rng() ** 1.8, x = side + inward * (0.3 + u * (width - 0.6)), z = lerp(ends[0]+0.4,ends[1]-0.4,rng());
        const r0 = 0.18 + rng() * 0.45 * (1 - u * 0.6), tone = foam.clone().lerp(froth, u * 0.8 + rng() * 0.2);
        const points = Array.from({ length: 5 }, (_, m) => {
          const t = m / 5 * tau + rng() * 0.5, rr = r0 * (0.6 + rng() * 0.6);
          return [x + Math.cos(t) * rr, y + 0.02, z + Math.sin(t) * rr * 1.3];
        });
        for (let m = 1; m < 4; m++) near.face(points[0], points[m], points[m + 1], tone);
      }
      for (let z = ends[0] + 2.5; z < ends[1] - 1; z += 4.6) {     // стояки воздуховодов к фильтросам
        beam(near, [pipeX, top + 0.22, z], [pipeX, y - 0.1, z], 0.11, 0.11, steel);
        shell(near, pipeX, z, top + 0.1, top + 0.36, 0.17, 0.17, dark, 6);
      }
    });
  }
  for (const z of footbridges) {
    beam(batch, [l-0.72,top+0.11,z], [r+0.59,top+0.11,z], 1.16, 0.23, grate);
    details.add([(l+r)/2,top,z], near => {
      for (const side of [-0.55,0.55]) railing(near, [[l-0.72,top+0.23,z+side], [r+0.59,top+0.23,z+side]], rail);
    });
  }
  details.add([l,top,footbridges[0]], near => {
    walkway(near, [l-1.36,at(l-1.36, footbridges[0] + 2.6)+0.10,footbridges[0]+2.6],
      [l-1.36,top+0.23,footbridges[0]], 0.95, grate);
  });
}

function sludgeBed(batch, at, { bounds: box, tone, wet }, i) {
  const [l,t,r,b] = box, margins = [0, 2.3, 5.4, 8.0];
  const turf = ['#82925b', '#8d9a65', '#768453'].map(color);
  const rng = random(11392 + i), mud = color(tone), silt = color('#888168'), sludge = color('#3a3932');
  const point = ([x,z], j) => [x, at(x,z) + [0.035, 1.20, 1.33, 0.15][j], z];
  const corners = margins.map(m => square(extend(box, -m)));
  for (let side = 0; side < 4; side++) {
    const next = (side + 1) % 4, count = Math.ceil(Math.hypot(corners[0][side][0]-corners[0][next][0],
      corners[0][side][1]-corners[0][next][1]) / 4.6);
    for (let n = 0; n < count; n++) for (let j = 1; j < margins.length; j++) {
      const p = (row, k) => point(between(corners[row][side],corners[row][next],k/count),row);
      batch.quad(p(j-1,n), p(j-1,n+1), p(j,n+1), p(j,n), turf[(j + Math.floor(rng()*3)) % 3]);
    }
  }
  pad(batch, at, [l+7.9,t+7.9,r-7.9,b-7.9], 4.3, (u, v) => {
    const m = Math.sin(u*8 + i*2.3) * Math.cos(v*6.7 - i) * 0.32 + Math.sin(u*14-v*17) * 0.20;
    const variation = m + (rng() - 0.5) * 0.18;
    return mud.clone().lerp(variation > wet - 0.55 ? silt : sludge, Math.abs(variation + 0.19) * 0.92);
  }, 0.14);
}

function services(batch, details, at, { pipes, launders }, { ribbon, drape }) {
  for (const [width, points] of launders) {
    const line = drape(points, 3.5);
    ribbon(batch, line, width, (x, z) => at(x, z) + 0.19, ditchWater);
    for (const side of [-1, 1]) ribbon(batch, line, 0.25, (x, z) => at(x, z) + 0.43, coping, side * (width + 0.23) / 2);
  }
  for (const [radius, count, points] of pipes) {
    for (const [i, p] of points.entries()) {
      const [x, z] = p, [a,b] = points[Math.max(0, i-1)], [c,d] = points[Math.min(points.length-1, i+1)];
      const length = Math.hypot(c-a, d-b);
      const off = (count - 1) * 0.42;
      beam(batch, [x,at(x,z)-0.1,z], [x,at(x,z)+0.53,z], 0.58 + off, 0.54 + off, inner);
      if (i === points.length - 1) continue;
      const [u,v] = points[i+1], end = [u,at(u,v)+radius+0.51,v];
      for (let j = 0; j < count; j++) {
        const s = (j-(count-1)/2)*(radius*2 + 0.14);
        const shift = (p) => [p[0] + (d-b)/length*s, p[1], p[2] - (c-a)/length*s];
        pipe(batch, [shift([x,at(x,z)+radius+0.51,z]),shift(end)], radius, j ? steel : dark, 8, true);
      }
      details.add([(x+u)/2,end[1],(z+v)/2], near => {
        const spans = Math.ceil(Math.hypot(u-x, v-z) / 5.2);
        for (let k = 1; k < spans; k++) {
          const [px, pz] = between([x,z], [u,v], k / spans), y = at(px,pz);
          beam(near, [px,y-0.08,pz], [px,y+0.48,pz], 0.39 + off, 0.42 + off, inner);
        }
      });
    }
  }
}

function riverIntake(batch, details, at, collision, level, { edges, drape }) {
  const { line, width } = intake.channel;
  // Вода ковша — общий речной waterMesh (waterWorksWater); здесь только оголовок у насосной и пирс в устье.
  collision.insert(waterWorksWater[0]);
  const sides = edges(drape(line, 3), width / 2, () => level + 0.025);
  const [a,b] = sides[0], cap = level + 1.85;
  beam(batch, elevate(a, 0.63), elevate(b, 0.63), 0.62, 2.02, inner);
  beam(batch, [a[0],cap,a[2]], [b[0],cap,b[2]], 0.82, 0.42, conc);
  for (const end of [a,b]) {
    beam(batch, [end[0],level-0.6,end[2]], [end[0],cap+0.18,end[2]], 0.94, 0.98, conc);
  }
  const n = 5;                                       // сороудерживающие решётки в пазах оголовка
  for (let i = 1; i < n; i++) {
    const p = between(a, b, i / n);
    beam(batch, [p[0], level - 0.4, p[2]], [p[0], cap - 0.1, p[2]], 0.34, 0.5, conc);
  }
  details.add(a, near => {
    railing(near, [[a[0], cap+0.20, a[2]], [b[0], cap+0.20, b[2]]], rail);
    for (let i = 0; i < n; i++) {
      const p = between(a, b, (i + 0.5) / n), q = between(a, b, (i + 0.5) / n + 0.06);
      beam(near, [p[0], level + 0.1, p[2]], [q[0], level + 0.1, q[2]], 0.08, 0.6, grate);
      for (let k = -2; k <= 2; k++) {
        const r = between(a, b, (i + 0.5 + k * 0.12) / n);
        beam(near, [r[0], level - 0.2, r[2]], [r[0], cap - 0.3, r[2]], 0.05, 0.05, dark);
      }
    }
  });
  const { line: [start, end], width: pierWidth } = intake.pier;
  const top = level + 0.95, low = level - 1.4;
  const span = (p, h) => [p[0], h, p[1]];
  beam(batch, span(start, (top+low)/2), span(end, (top+low)/2), pierWidth, top-low, color('#9f9c8f'));
  beam(batch, span(start, top), span(end, top), pierWidth+0.1, 0.18, color('#b9b5a6'));
  details.add(span(start, top), near => {
    const d = Math.hypot(end[0]-start[0],end[1]-start[1]), side = [(start[1]-end[1])/d,(end[0]-start[0])/d];
    for (let i = 1; i < 5; i++) {
      const [x,z] = between(start,end,i/5);
      beam(near, [x+side[0]*1.94,top+0.10,z+side[1]*1.94], [x-side[0]*1.94,top+0.10,z-side[1]*1.94], 0.04, 0.014, inner);
    }
    for (const s of [0.18, 0.5, 0.85]) for (const q of [-1.6, 1.6]) {
      const [x,z] = between(start,end,s);
      shell(near, x+side[0]*q, z+side[1]*q, top, top+0.45, 0.13, 0.15, dark, 8);
    }
  });
}

// Подземный обвалованный резервуар (РЧВ): холм — грейдинг рельефа (waterWorksTerrainSections), сверху люки
// и грибовидные вентиляционные оголовки. Расположение и размер — оценка по объёму (2000/3000 м³).
function buriedReservoir(batch, details, at, { center: [x,z], size: [w, d] }, surface) {
  // скошенная трава на обваловке: верх светлее, откосы темнее — читается форма холма
  const [l, t, r, b] = [x - w / 2, z - d / 2, x + w / 2, z + d / 2], mown = color('#8d9c5f'), bank = color('#6f7f48');
  shadedGrid(surface, Math.ceil(w / 2), Math.ceil(d / 2), (u, v) => {
    const px = lerp(l, r, u), pz = lerp(t, b, v);
    return [px, at(px, pz) + 0.12, pz];
  }, (u, v) => {
    const edge = Math.min(u * w, (1 - u) * w, v * d, (1 - v) * d);
    return bank.clone().lerp(mown, smoothstep(edge, 2.5, 7.5)).multiplyScalar(0.97 + 0.06 * Math.sin(u * 17 + v * 11));
  });
  const hatch = (u, v) => {
    const y = at(u, v);
    beam(batch, [u-0.85,y+0.12,v], [u+0.85,y+0.12,v], 1.6, 0.5, conc);
    beam(batch, [u-0.55,y+0.4,v], [u+0.55,y+0.4,v], 1.0, 0.06, steel);
  };
  hatch(x - w * 0.22, z + d * 0.18);
  hatch(x + w * 0.22, z - d * 0.18);
  for (const [fu, fv] of [[-0.25,-0.25],[0.25,-0.25],[-0.25,0.25],[0.25,0.25],[0,0]]) {
    const u = x + w * fu, v = z + d * fv, y = at(u, v);
    shell(batch, u, v, y - 0.1, y + 0.35, 0.42, 0.38, conc, 8);
    shell(batch, u, v, y + 0.35, y + 1.15, 0.16, 0.16, steel, 6);
    shell(batch, u, v, y + 1.15, y + 1.35, 0.42, 0.1, dark, 8);
  }
  details.add([x, at(x, z), z], near => {
    for (const [u, v] of [[x - w * 0.22, z + d * 0.18], [x + w * 0.22, z - d * 0.18]]) {
      const y = at(u, v);
      railing(near, [[u - 0.8, y + 0.4, v - 0.8], [u + 0.8, y + 0.4, v - 0.8], [u + 0.8, y + 0.4, v + 0.8]], rail);
    }
  });
}

function substation(batch, details, at, { outline, bearing, portals, transformers, bus }) {
  pad(batch, at, bounds(outline), 4, () => color('#a39f92'));
  steelFence(batch, details, at, { height: 1.79, points: [...outline, outline[0]] });
  const terminals = portals.map(([x,z,height]) => portal(batch, at, [x,z], height, bearing, 4.3));
  const inputs = transformers.map(p => transformer(batch, at, p, bearing + 90));
  for (const [a,b] of bus) {
    details.add([(portals[a][0]+portals[b][0])/2,0,(portals[a][1]+portals[b][1])/2], near => {
      for (let phase = 0; phase < 3; phase++) wire(near, terminals[a][phase], terminals[b][phase], 0.51, 0.038);
    });
  }
  for (const [i,p] of inputs.entries()) {
    const targets = [-1.47,0,1.47].map(s => p(s,-0.45,5.68));
    details.add(targets[1], near => {
      for (let phase = 0; phase < 3; phase++) wire(near, terminals[i][phase], targets[phase], 0.24, 0.041);
    });
  }
}

export function waterWorksMesh(ground, scene, { Triangles, collision, waterLevel, drape, edges, ribbon }) {
  const at = ground.heightAt, group = new THREE.Group();
  group.name = 'water-works';
  const details = hallDetails(Triangles, group, worksMaterial, 'water-works-details');
  const bridges = [];
  const add = (batch, parent, name, shadow = true) => {
    const mesh = batch.mesh(worksMaterial);
    mesh.name = name;
    mesh.castShadow = shadow;
    parent.add(mesh);
    return mesh;
  };
  for (const [key, site] of Object.entries(sites)) {
    const structures = new Triangles(), surface = new Triangles();
    // The gate, station and surfaced yard on Yunosti use the district finishes in newtown_yunosti_east.js.
    if (key !== 'yun5') {
      for (const entry of site.buildings) renderBuilding(structures, at, details, collision, key, entry);
      for (const fence of site.fences ?? []) steelFence(structures, details, at, fence);
      for (const gate of site.gates ?? []) driveGate(structures, details, at, gate);
      for (const [width, points] of site.roads) {
        const line = drape(points, 2.9);
        ribbon(surface, line, width + 0.91, (x,z) => at(x,z) + 0.14, shoulder);
        ribbon(surface, line, width, (x,z) => at(x,z) + 0.244, gravel);
      }
    }
    for (const reservoir of site.reservoirs ?? []) buriedReservoir(structures, details, at, reservoir, surface);
    if (key === 'osk') {
      for (const t of osk.clarifiers) {
        const [x,z] = t.center, r = t.diameter / 2;
        const y = openTank(structures, at, collision, t, true);
        const pivot = new THREE.Group(), deck = new Triangles(), equipment = new Triangles();
        pivot.position.set(x,y,z);
        scraper(deck,equipment,r);
        add(deck,pivot,'water-scraper',false);
        const near = add(equipment,pivot,'water-scraper-details',false);
        group.add(pivot);
        bridges.push({ pivot, near, ...t });
        details.add([x,y,z-r], batch => serviceStair(batch, at, x, z-r+0.04, y));
      }
      aerationBlock(structures, details, at, collision, osk.aeration);
      for (const { bounds: box, color: tone } of osk.pads ?? []) pad(surface, at, box, 4, () => color(tone), 0.2);
      for (const tank of osk.smallTanks) {
        const y = openTank(structures, at, collision, tank), [x,z] = tank.center;
        if (!tank.cover) {
          // мостик с перилами поперёк и центральная труба; на снимке — 2–3 параллельные полосы через чашу
          const r = tank.diameter / 2, u = [Math.cos(0.38), Math.sin(0.38)];
          for (const q of [-0.55, 0.55]) {
            const o = [-u[1] * q, u[0] * q];
            beam(structures, [x-u[0]*(r-0.05)+o[0],y-0.03,z-u[1]*(r-0.05)+o[1]], [x+u[0]*(r-0.05)+o[0],y-0.03,z+u[1]*(r-0.05)+o[1]], 0.16, 0.24, inner);
          }
          beam(structures, [x-u[0]*(r-0.05),y+0.08,z-u[1]*(r-0.05)], [x+u[0]*(r-0.05),y+0.08,z+u[1]*(r-0.05)], 0.95, 0.05, grate);
          shell(structures,x,z,y-0.40,y+0.15,0.41,0.41,conc,10);
          disc(structures,x,z,y+0.15,0.41,coping,10);
          details.add([x,y,z], near => {
            for (const q of [-0.5, 0.5]) {
              const o = [-u[1] * q, u[0] * q];
              railing(near, [[x-u[0]*(r-0.1)+o[0],y+0.1,z-u[1]*(r-0.1)+o[1]], [x+u[0]*(r-0.1)+o[0],y+0.1,z+u[1]*(r-0.1)+o[1]]], rail);
            }
            for (let k = 0; k < 3; k++) {                  // радиальные лотки/скребки «веером»
              const t = 0.38 + Math.PI / 2 + (k - 1) * 0.55, e = r - 0.3;
              beam(near, [x + Math.cos(t) * 0.6, y - 0.36, z + Math.sin(t) * 0.6], [x + Math.cos(t) * e, y - 0.36, z + Math.sin(t) * e], 0.14, 0.12, inner);
            }
          });
        }
      }
      osk.beds.forEach((bed, i) => sludgeBed(surface, at, bed, i));
      services(structures, details, at, osk, { ribbon, drape });
    }
    if (key === 'intake') {
      pad(surface, at, bounds(intake.apron), 4.2, () => color('#9d9882'));
      riverIntake(structures, details, at, collision, waterLevel, { edges, drape });
    }
    if (key === 'nfs') {
      const booth = nfs.buildings.find(entry => entry.facade === 'booth');
      const [bx, bz] = booth.outline[0];
      details.add([bx,at(bx,bz),bz], batch => drawBoothDetails(batch, at, booth));
      substation(structures, details, at, nfs.substation);
    }
    add(structures,group,'water-' + key);
    add(surface,group,'water-' + key + '-ground',false);
  }
  scene.add(group);
  return {
    update(x,z) {
      details.update(x,z);
      for (const { near, center: [u,v] } of bridges) near.visible = (x-u)**2 + (z-v)**2 <= 350**2;
    },
    move(time) {
      for (const { pivot, heading, turnSeconds } of bridges) {
        pivot.rotation.y = Math.PI / 2 - heading * Math.PI / 180 - time * tau / turnSeconds;
      }
    },
  };
}
