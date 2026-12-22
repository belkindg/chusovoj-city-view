import * as THREE from 'three';
import { epochLayer } from './peak_layers.js';
import { block, doorAt, hippedRoof, plane, stairs, wallFrame, windowAt } from './architecture.js';
import { logTone, logWall } from './museum.js';
import { beam, chimney, disc, pipe, railing, shell, truss } from './plant.js';
import { hallDetails, wallCladding, wallText } from './plant_halls.js';
import { streetLamps } from './street-features.js';
import { road, worksMaterial } from './works.js';
import layout from './skalny_town.json';
import { residential } from './skalny_homes.js';
import { finishBatch } from './skalny_homes_forms.js';
import { centerPlan, centerBuilding, centerCourt } from './skalny_center.js';
import { skalnyEducation } from './skalny_education.js';

export const skalnyReplacements = new Set(layout.buildings.flatMap(spec => spec.replacesOsm ? [spec.replacesOsm] : []));
export const skalnyTrees = layout.trees;
export { grades,tint } from './skalny_homes_grades.js';
const modernOnly = b => ['culture','memorial','church','shop'].includes(b.kind) ||
  ['smirnova-7','smirnova-3a','d3-13'].includes(b.id);
export const footprints = layout.buildings.filter(b=>b.floors&&!modernOnly(b)).map(b=>centerPlan(b).corners);
export const modernFootprints = layout.buildings.filter(b=>b.floors&&modernOnly(b)).map(b=>centerPlan(b).corners);
export { mapRoads } from './skalny_homes_blocks.js';
export const places = [
  {title:'Двухэтажки Гагарина',subtitle:'Скальный · ул. Гагарина, 1–4',x:8979.66,z:-8335.97,heading:340.00,pitch:6.7,fov:55,walk:true,aliases:'кирпичные дома Гагарина 1 2 3 4'},
  {title:'Деревянные двухэтажки',subtitle:'Скальный · улица Зелёная',x:8748.3,z:-7608.55,heading:151.00,pitch:6.5,fov:55,walk:true,aliases:'Зеленая деревянные дома бараки'},
  {title:'Пятиэтажки у почты',subtitle:'Скальный · ул. Гагарина, 10 и 11',x:9082.55,z:-7955.42,heading:312.00,pitch:9.2,fov:50,walk:true,aliases:'Гагарина 10 Гагарина 11 Сбербанк почта 618230'},
  {title:'Двор на Гагарина, 8',subtitle:'Скальный · квартал у Лесной, 27',x:9040.78,z:-8364.37,heading:134.60,pitch:11.6,fov:55,walk:true,aliases:'Гагарина 5 6 7 8 Лесная 27'},
  {title:'Палисадники на Лесной',subtitle:'Скальный · усадьбы и огороды',x:9348.4,z:-8025.4,heading:265.00,pitch:2,fov:52,walk:true,aliases:'Лесная калитки частные дома'},
  {title:'Бараки на Ленина',subtitle:'Скальный · улица Ленина',x:9249.5,z:-7695,heading:131.00,pitch:2.6,fov:53,walk:true,aliases:'бараки улица Ленина'},
  {title:'Улица Парковая',subtitle:'Скальный · дома у склона',x:9402,z:-7215.6,heading:259.00,pitch:1,fov:53,walk:true,aliases:'Парковая избы'},
  {title:'Жилые кварталы Скального',subtitle:'Скальный · вид с севера',x:8989,z:-8475,heading:167.00,pitch:-33,fov:49,fly:88,aliases:'Скальный панорама пятиэтажки Гагарина'},
];

const [west, north, east, south] = layout.settlementBounds;
const cellSize = 120;
const clearingCells = new Map();
for (const rings of layout.clearings) {
  const xs = rings[0].map(([x]) => x), zs = rings[0].map(([, z]) => z);
  const box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
  for (let a = Math.floor(box[0] / cellSize); a <= Math.floor(box[2] / cellSize); a++) {
    for (let b = Math.floor(box[1] / cellSize); b <= Math.floor(box[3] / cellSize); b++) {
      const key = `${a},${b}`;
      if (!clearingCells.has(key)) clearingCells.set(key, []);
      clearingCells.get(key).push({ box, rings });
    }
  }
}

export function skalnyClearsTree(x, z, inside) {
  if (x < west || x > east || z < north || z > south) return false;
  return clearingCells.get(`${Math.floor(x / cellSize)},${Math.floor(z / cellSize)}`)?.some(({ box, rings }) =>
    x >= box[0] && x <= box[2] && z >= box[1] && z <= box[3] && inside(x, z, rings[0]) &&
    !rings.slice(1).some(hole => inside(x, z, hole))) ?? false;
}

const color = value => new THREE.Color(value);
const granite = color('#77756d'), footing = color('#66625a'), trim = color('#dbd7c7');
const iron = color('#4c4b42'), asphalt = color('#7d7b72'), wood = color('#775e47');
const warmWhite = color('#e7e1d2'), blueRail = color('#426b91');
const glass = ['#455052', '#515958', '#5b696b', '#626c6a'].map(color);
const { degToRad, lerp } = THREE.MathUtils;
const xz = ([x, , z]) => [x, z];
const centre = ring => ring.reduce(([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length], [0, 0]);
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const along = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

const windows = {
  izba: [2.9, 0.94, 1.24, 0.89], 'wood-apartments': [3.1, 1.26, 1.51, 0.87],
  barracks: [3.35, 1.16, 1.32, 0.9], 'brick-apartments': [3.12, 1.35, 1.50, 0.95],
  culture: [4.35, 1.71, 1.92, 1.15], shop: [3.8, 1.71, 1.55, 0.72],
  boiler: [6.3, 1.95, 1.68, 1.48], service: [4.6, 1.1, 1.25, 0.95],
};

function frontWall(walls, bearing) {
  if (bearing === undefined) return walls.reduce((a, b) => a.length >= b.length ? a : b);
  const angle = degToRad(bearing), dx = Math.sin(angle), dz = -Math.cos(angle);
  const score = w => w.length * Math.max(0, dx * w.nx + dz * w.nz) ** 5;
  return walls.reduce((a, b) => score(a) >= score(b) ? a : b);
}

function buildingShell(batch, at, outline, eave, fill, datum) {
  const walls = outline.map((a, i) => wallFrame(a, outline[(i + 1) % outline.length], datum));
  for (const wall of walls) {
    const a = at(...xz(wall.point(0, 0))) - datum;
    const b = at(...xz(wall.point(wall.length, 0))) - datum;
    const plinth = Math.max(a, b) + 0.33;
    let low=Math.min(a,b);
    const count=Math.ceil(wall.length/1.2);
    for(let i=1;i<count;i++)low=Math.min(low,at(...xz(wall.point(wall.length*i/count,0)))-datum);
    batch.quad(wall.point(0, low - 0.24), wall.point(wall.length, low - 0.24),
      wall.point(wall.length, plinth), wall.point(0, plinth), footing);
    plane(batch, wall, 0, wall.length, plinth, eave, 0, fill);
  }
  return walls;
}

function simpleWindow(batch, wall, u, y, w, h, shade, clay = trim, depth = 0.045) {
  plane(batch, wall, u - w / 2 - 0.075, u + w / 2 + 0.075, y - 0.07, y + h + 0.07, depth, clay);
  plane(batch, wall, u - w / 2, u + w / 2, y, y + h, depth + 0.01, shade);
  plane(batch, wall, u - 0.026, u + 0.026, y, y + h, depth + 0.018, clay);
}

function door(batch, at, wall, u, width, finish, roof, canopy) {
  const base = wall.point(u, 0)[1];
  const grade = at(...xz(wall.point(u, 0, 0.85))) - base;
  const sill = Math.max(grade + 0.14, 0.07), half = width / 2 + 0.21;
  const h = sill - grade;
  doorAt(batch, wall, u, sill, width, 1.97, 0.055, finish, iron);
  const fromGrade = { point: (s, y, d) => wall.point(s, grade + y, d) };
  stairs(batch, fromGrade, u - half, u + half, h, 0, Math.min(6, Math.ceil(h / 0.18)), granite,-.45);
  if (canopy) {
    block(batch, wall, u - half - 0.17, u + half + 0.17, sill + 2.10, sill + 2.24, -0.06, 1.12, roof);
    for (const side of [-1, 1]) beam(batch, wall.point(u + side * half, sill, 0.89),
      wall.point(u + side * half, sill + 2.10, 0.89), 0.11, 0.11, finish);
  }
}

function lettering(batch, wall, u, y, rows, panel, ink, width, height) {
  plane(batch, wall, u - width / 2, u + width / 2, y - height / 2, y + height / 2, 0.093, panel);
  for (const [i, line] of rows.entries()) {
    const step = height / rows.length;
    const unit = Math.min(step / 10, width * 0.92 / (line.length * 6));
    wallText(batch, (s, h) => wall.point(u - s, y + height / 2 - (i + 0.5) * step - 3.5 * unit + h, 0.108),
      line, unit, ink);
  }
}

function garageDoors(batch, wall, roof) {
  const count = Math.max(1, Math.round(wall.length / 3.25));
  const step = wall.length / count;
  for (let i = 0; i < count; i++) {
    const a = i * step + 0.19, b = (i + 1) * step - 0.13;
    plane(batch, wall, a, b, 0.14, 2.24, 0.047, roof.clone().lerp(i % 3 ? iron : granite, 0.38));
    plane(batch, wall, (a + b) / 2 - 0.018, (a + b) / 2 + 0.018, 0.15, 2.23, 0.06, iron);
  }
}

function balcony(batch, wall, u, y, glazed) {
  const w = 1.02;
  block(batch, wall, u - w, u + w, y - 0.17, y, -0.07, 0.87, granite);
  if (glazed) {
    block(batch, wall, u - w, u + w, y, y + 1.02, 0.81, 0.87, color('#968e7d'));
    for (const side of [-1, 1]) simpleWindow(batch, wall, u + side * w * 0.47, y + 0.98,
      w * 0.83, 1.12, glass[side + 1], trim, 0.87);
  } else {
    const rail = [wall.point(u - w, y, 0.12), wall.point(u - w, y, 0.85),
      wall.point(u + w, y, 0.85), wall.point(u + w, y, 0.12)];
    railing(batch, rail, iron);
  }
}

function houseFacade(batch, details, at, wall, front, spec, fill, roof, timberTone) {
  const setup = windows[spec.kind];
  const frontage = wall === front;
  const U = wall.length;
  const isBrick = spec.kind === 'brick-apartments';
  const isTimber = timberTone && ((spec.id.charCodeAt(spec.id.length - 1) % 4) !== 0 || spec.kind === 'wood-apartments');
  const eave = spec.eave;
  if (spec.kind === 'garage' && frontage) garageDoors(batch, wall, roof);
  if (!setup || U < 3.2) return;
  const [spacing, width, height, sill] = setup;
  const short = U < 14;
  const bays = Math.max(1, Math.round((U - 0.5) / (isBrick && short ? 4.8 : spacing)));
  const pitch = (eave - 0.44) / spec.floors;
  const doorBays = new Set();
  if (frontage) {
    const step = isBrick && U > 24 ? Math.max(4, Math.round(17 / (U / bays))) : bays + 1;
    for (let i = step > bays ? Math.floor(bays / 2) : Math.floor(step / 2); i < bays; i += step) doorBays.add(i);
  }
  const openings = [];
  for (let i = 0; i < bays; i++) {
    const u = (i + 0.5) * U / bays;
    for (let row = 0; row < spec.floors; row++) {
      if (row === 0 && doorBays.has(i)) continue;
      const y = sill + row * pitch, tint = glass[(i + row * 3) % glass.length];
      const hw = Math.min(width, U / bays * 0.72) / 2;
      const h = Math.min(height, eave - y - 0.16);
      if (h <= 0.45) continue;
      plane(batch, wall, u - hw, u + hw, y, y + h, 0.033, tint);
      openings.push({ u, y, w: hw * 2, h, tint, i, row });
    }
  }
  for (const i of doorBays) {
    const u = (i + 0.5) * U / bays;
    const posts = isTimber ? color('#885c43') : fill.clone().lerp(trim, 0.33);
    door(batch, at, wall, u, spec.kind === 'culture' ? 1.9 : 1.03,
      posts, roof, isTimber || isBrick);
  }

  details.add(wall.point(U / 2, 0), near => {
    if (isTimber) {
      const p = (s, d, y) => wall.point(s, y, d + 0.011);
      const foundation = Math.max(at(...xz(wall.point(0, 0))), at(...xz(wall.point(U, 0)))) - wall.point(0, 0)[1];
      logWall(near, p, [0, 0], [U, 0], foundation + 0.36, eave - 0.035, timberTone, 0.07, 0.28);
    } else if (timberTone) {
      const seam = fill.clone().multiplyScalar(0.69);
      for (let u = 0.25; u + 0.02 < U; u += 0.24) plane(near, wall, u, u + 0.018, 0.36, eave - 0.03, 0.015, seam);
    }
    if (isBrick || spec.kind === 'culture') {
      plane(near, wall, 0, U, eave - 0.26, eave - 0.10, 0.022, fill.clone().lerp(trim, 0.46));
      plane(near, wall, 0, U, 0.49, 0.58, 0.026, granite);
    }
    if (spec.kind === 'wood-apartments') {
      plane(near, wall, 0, U, eave / 2 - 0.05, eave / 2 + 0.06, 0.027, fill.clone().multiplyScalar(0.72));
    }
    for (const { u, y, w, h, tint, i, row } of openings) {
      const edging = isTimber && spec.kind === 'izba' ? trim.clone().lerp(fill, 0.25) : trim;
      if (isTimber && frontage) windowAt(near, wall, u, y, w, h, 0.065, edging, tint);
      else simpleWindow(near, wall, u, y, w, h, tint, edging);
      if (isBrick && row > 0 && !short && (i + (frontage ? 0 : 1)) % 5 === 1) {
        balcony(near, wall, u, y - 0.48, spec.floors >= 5 && (i + row) % 3 !== 0);
      }
    }
    if (frontage && spec.sign) lettering(near, wall, U / 2, eave - 0.43, [spec.sign], color('#6c7b74'), trim,
      Math.min(U * 0.63, 6.5), 0.53);
  });
}

function addHouse(batch, details, at, polygon, spec) {
  const { corners, roof, kind } = spec;
  const datum = Math.max(...corners.map(p => at(...p))) + 0.015;
  const fill = color(spec.wallColor), covering = color(roof.color);
  const walls = buildingShell(batch, at, corners, spec.eave, fill, datum);
  const front = frontWall(walls, spec.frontBearing);
  const isWood = ['izba', 'wood-apartments', 'barracks'].includes(kind);
  const tone = isWood ? logTone(spec.wallColor) : null;
  for (const wall of walls) houseFacade(batch, details, at, wall, front, spec, fill, covering, tone);
  if (spec.axis) polygon(batch, [corners], datum + spec.eave, covering);
  hippedRoof(batch, polygon, spec.axis ?? corners, datum + spec.eave, roof.rise, covering, roof.type, fill);
  if (kind === 'izba' || kind === 'bathhouse' || kind === 'wood-apartments' || kind === 'brick-apartments') {
    const [a, b, c, d] = corners;
    const spineStart = along(a, d, 0.5), spineEnd = along(b, c, 0.5);
    const flues = (kind === 'brick-apartments' || length(a, b) > 18) ? [0.26, 0.72] : [0.59];
    for (const t of flues) {
      const [x, z] = along(spineStart, spineEnd, t), y = datum + spec.eave + roof.rise;
      beam(batch, [x, y - 0.85, z], [x, y + 0.63, z], 0.49, 0.48, color('#8a6c57'));
    }
  }
}

function localFrame(outline) {
  const [a, b, , d] = outline;
  const L = length(a, b), W = length(a, d);
  return {
    L, W,
    point(s, q) {
      return [a[0] + (b[0] - a[0]) * s / L + (d[0] - a[0]) * q / W,
        a[1] + (b[1] - a[1]) * s / L + (d[1] - a[1]) * q / W];
    },
  };
}

function section(batch, at, polygon, plan, base, fill, roof, eave, rise, form, gable = fill) {
  const walls = buildingShell(batch, at, plan, eave, fill, base);
  hippedRoof(batch, polygon, plan, base + eave, rise, roof, form, gable);
  return walls;
}

function station(batch, details, at, polygon, spec) {
  const { L, W, point: p } = localFrame(spec.axis);
  const base = Math.max(...spec.corners.map(v => at(...v))) + 0.14;
  const fill = color(spec.wallColor), covering = color(spec.roof.color);
  const shape = (s0, s1, q0, q1) => [p(s0, q0), p(s1, q0), p(s1, q1), p(s0, q1)];
  const lowerEave = spec.eave - 0.52, highEave = spec.eave + 0.08;
  const body = section(batch, at, polygon, shape(0, L, 0, W - 1.05), base, fill, covering, lowerEave, 2.92, 'gable');
  const wing = section(batch, at, polygon, shape(0.4, 7.55, -0.1, W + 0.26), base, fill, covering,
    highEave, 1.93, 'gable', color('#c0dbdd'));
  const south = body[2], gable = wing[2], side = body[1];
  for (const [wall, eave] of [[south, lowerEave], [gable, highEave]]) {
    plane(batch, wall, 0, wall.length, eave - 0.18, eave - 0.055, 0.049, warmWhite);
  }
  const fittings = [[gable, gable.length * 0.49, 0.52, 1.61, 2.13], [south, 4.12, 0.64, 1.31, 1.76],
    [south, 7.04, 0.64, 1.31, 1.76], [side, side.length * 0.51, 0.65, 1.26, 1.67]];
  for (const [wall, u, y, w, h] of fittings) simpleWindow(batch, wall, u, y, w, h, glass[0], warmWhite);
  const u = 1.16;
  const grade = at(...xz(south.point(u, 0, 2.2))) - base;
  const height = Math.max(0.3, -grade + 0.12);
  const approach = { point: (s, y, d) => south.point(s, y + grade, d) };
  const steps = Math.min(9, Math.ceil(height / 0.19));
  stairs(batch, approach, -0.25, 2.45, height, 0.17, steps, granite);
  for (const s of [-0.21, 2.39]) {
    railing(batch, [approach.point(s, height - 0.03, 0.16), approach.point(s, 0.06, steps * 0.33 + 0.16)], blueRail);
  }
  const terrace = [south.point(2.56, 0, 3.6), south.point(10.54, 0, 3.6), gable.point(6.8, 0, 2.5)].map(xz);
  for (let i = 1; i < terrace.length; i++) {
    const [a, b] = [terrace[i - 1], terrace[i]];
    const y = at(...a), rise = at(...b) - y, face = wallFrame(a, b, y);
    batch.quad(face.point(0, 0.06), face.point(face.length, rise + 0.06),
      face.point(face.length, rise + 0.48), face.point(0, 0.48), granite);
  }
  doorAt(batch, side, side.length * 0.28, 0.12, 1.05, 2.05, 0.05, warmWhite, blueRail);
  details.add(south.point(4.8, 0), near => {
    for (const [wall, eave] of [[south, lowerEave], [gable, highEave], [side, lowerEave]]) {
      wallCladding(near, { detail: (_p, draw) => draw(near), material: 'silicate', datum: 0,
        spec: { name: spec.name, masonry: true }, palette: { mortar: fill.clone().multiplyScalar(0.86) },
      }, wall.point, 0.018, wall.length - 0.018, 0.4, eave - 0.23, fill, `${spec.id}:${wall.length}`);
    }
    lettering(near, south, 5.66, 2.56, ['СТ. СКАЛЬНЫЙ', 'СВЕРДЛОВСКАЯ Ж.Д.'], blueRail, warmWhite, 1.63, 0.46);
    for (const [wall, u, y, w, h] of fittings) {
      windowAt(near, wall, u, y, w, h, 0.075, warmWhite, glass[0], { tall: true });
      for (const t of [-0.38, -0.19, 0, 0.22, 0.40]) {
        beam(near, wall.point(u - w * 0.33, y + 0.06, 0.146), wall.point(u + t * w, y + h * 0.64, 0.146),
          0.025, 0.024, warmWhite);
      }
    }
  });
}

function cross(batch, x, y, z, h) {
  const paint = color('#a89b74');
  beam(batch, [x, y, z], [x, y + h, z], 0.053, 0.053, paint);
  beam(batch, [x - h * 0.34, y + h * 0.7, z], [x + h * 0.34, y + h * 0.7, z], 0.052, 0.052, paint);
  beam(batch, [x - h * 0.21, y + h * 0.28, z], [x + h * 0.21, y + h * 0.4, z], 0.045, 0.045, paint);
}

function onion(batch, [x, z], y, r, roof) {
  const outline = [[0, 0.31], [0.32, 0.81], [0.68, 1], [1.02, 0.64], [1.33, 0.12]];
  for (let i = 1; i < outline.length; i++) {
    const [[a, s], [b, t]] = outline.slice(i - 1, i + 1);
    shell(batch, x, z, y + a * r, y + b * r, s * r, t * r, roof, 10);
  }
  cross(batch, x, y + 1.32 * r, z, Math.max(0.65, r * 1.28));
}

function church(batch, details, at, polygon, spec) {
  const { L, W, point: p } = localFrame(spec.corners);
  const base = Math.max(...spec.corners.map(v => at(...v))) + 0.07;
  const fill = color(spec.wallColor), roof = color(spec.roof.color), tone = logTone(spec.wallColor);
  const shape = (s0, s1, q0, q1) => [p(s0, q0), p(s1, q0), p(s1, q1), p(s0, q1)];
  const main = section(batch, at, polygon, shape(5, L - 3.8, 0, W), base, fill, roof, spec.eave, 3.38, 'gable');
  const west = section(batch, at, polygon, shape(0, 5.8, 1.7, W - 1.7), base, fill, roof, 3.65, 1.68, 'hip');
  const east = section(batch, at, polygon, shape(L - 4.2, L, 1.28, W - 1.28), base, fill, roof, 3.45, 2.12, 'hip');
  for (const [walls, h] of [[main, spec.eave], [west, 3.65], [east, 3.45]]) {
    for (const [index, wall] of walls.entries()) {
      const span = wall.length;
      for (const u of span > 12 ? [span * 0.33, span * 0.8] : [span * 0.54]) {
        if (index % 2 === 0 || walls === east) simpleWindow(batch, wall, u, 1.25, 0.85, 1.23, glass[1], wood);
      }
      details.add(wall.point(span / 2, 0), near => {
        const f = (s, d, y) => wall.point(s, y, d + 0.012);
        logWall(near, f, [0, 0], [span, 0], 0.38, h, tone, 0.12, 0.24);
        const finish = color('#c6bfb0');
        for (let y = 0.46; y < h - 0.06; y += 0.25) {
          for (const u of [0.05, span - 0.05]) plane(near, wall, u - 0.13, u + 0.13, y - 0.077, y + 0.09, 0.154, finish);
        }
      });
    }
  }
  const [x, z] = p(3.0, W / 2), top = base + 9.68;
  shell(batch, x, z, base + 3.77, base + 7.34, 1.74, 1.72, fill, 8);
  shell(batch, x, z, base + 7.34, base + 7.6, 1.86, 1.86, footing, 8);
  disc(batch, x, z, base + 7.61, 1.86, footing, 8);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4, px = x + Math.cos(angle) * 1.65, pz = z + Math.sin(angle) * 1.65;
    beam(batch, [px, base + 7.56, pz], [px, top - 0.17, pz], 0.19, 0.19, wood);
  }
  shell(batch, x, z, top - 0.23, top, 2.13, 2.13, fill, 8);
  shell(batch, x, z, top, base + 12.03, 2.09, 0.26, color('#609d70'), 8);
  const metal = color('#626b5d');
  onion(batch, [x, z], base + 12.03, 0.48, metal);
  onion(batch, p(L * 0.53, W / 2), base + 7.73, 0.72, metal);
  onion(batch, p(L - 1.8, W / 2), base + 5.48, 0.41, metal);
  door(batch, at, west[3], west[3].length / 2, 0.98, wood, roof, false);
}

function equipment(batch, details, at, spec) {
  const [x, z] = centre(spec.corners), y = at(x, z);
  const c = color(spec.wallColor), h = spec.height;
  if (spec.kind === 'chimney') {
    chimney(batch, { x, z, height: h, base: 1.93, top: 1.05, material: 'brick', color: spec.wallColor }, y);
  } else if (spec.kind === 'water-tower') {
    shell(batch, x, z, y - 0.18, y + h - 4.0, 1.76, 1.39, c, 12);
    shell(batch, x, z, y + h - 4, y + h - 2.75, 1.39, 2.34, c, 12);
    shell(batch, x, z, y + h - 2.75, y + h - 0.82, 2.34, 2.34, color('#796c5f'), 12);
    shell(batch, x, z, y + h - 0.82, y + h, 2.42, 0.4, iron, 12);
    disc(batch, x, z, y + h, 0.4, iron, 12);
    details.add([x, y, z], near => {
      const wall = wallFrame([x - 1.5, z + 1.77], [x + 1.5, z + 1.77], y);
      doorAt(near, wall, 1.55, 0.15, 0.82, 1.76, 0.08, c, iron);
    });
  } else {
    const [a, b] = spec.corners, wall = wallFrame(a, b, y);
    const u = wall.length / 2;
    block(batch, wall, 0, wall.length, -0.12, 0.43, -1.45, 0.1, granite);
    block(batch, wall, u - 0.5, u + 0.5, 0.43, h, -1.04, -0.48, c);
    plane(batch, wall, u - 0.345, u + 0.345, 1.68, 2.43, -0.462, iron);
  }
}

function logPile(batch, details, at, spec) {
  const { L, W, point: p } = localFrame(spec.corners);
  const [x, z] = p(L / 2, W / 2);
  const base = Math.max(...spec.corners.map(v => at(...v)));
  const fill = color(spec.wallColor), face = color('#927252');
  const wall = wallFrame(p(0, 0), p(L, 0), base);
  block(batch, wall, 0, L, Math.min(...spec.corners.map(v => at(...v))) - base - 0.03, spec.eave, -W, 0, fill);
  const groundPoint = (s, q, y) => { const [x, z] = p(s, q); return [x, base + y, z]; };
  const count = Math.ceil(L / 0.62);
  for (let i = 0; i < count; i++) {
    const a = L * i / count, b = L * (i + 0.55) / count;
    batch.quad(groundPoint(a, 0, spec.eave + 0.025), groundPoint(b, 0, spec.eave + 0.025),
      groundPoint(b, W, spec.eave + 0.025), groundPoint(a, W, spec.eave + 0.025), i % 3 ? face : wood);
  }
  details.add([x, base, z], near => {
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) {
        const s = L * (i + (j % 2 ? 0.34 : 0.61)) / count, h = spec.eave - j * 0.47 - 0.18;
        for (const q of [0, W]) pipe(near, [groundPoint(s, q - 0.085, h), groundPoint(s, q + 0.085, h)],
          0.146, i % 4 ? face : wood, 5, true);
      }
    }
  });
}

function heatLine(batch, at, { points, truss: spans }) {
  const p = ([x, z, h], offset = 0) => [x, at(x, z) + h, z + offset];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    for (const offset of [-0.18, 0.18]) pipe(batch, [p(a, offset), p(b, offset)], 0.126, iron, 7);
    if (spans.includes(i - 1)) {
      const under = v => { const [x, y, z] = p(v); return [x, y - 0.49, z]; };
      truss(batch, under(a), under(b), 0.76, 0.78, iron, 1.65, 0.067);
    }
    const support = v => beam(batch, p([v[0], v[1], -0.18]), p(v), 0.26, 0.26, granite);
    if (a[0] === b[0] && a[1] === b[1]) support(a[2] > b[2] ? a : b);
    else if (a[2] < 2 && b[2] < 2) {
      const n = Math.max(1, Math.ceil(length(a, b) / 9.5));
      for (let j = 0; j < n; j++) support(a.map((v, k) => lerp(v, b[k], j / n)));
    }
  }
}

function crossingPaint(batch, at, { points: [a, b], width }) {
  const wide = length(a, b);
  const n = Math.ceil(wide / 0.9), color = warmWhite;
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const P = (p, d) => {
    const x = p[0] + Math.sin(angle) * d, z = p[1] - Math.cos(angle) * d;
    return [x, at(x, z) + 0.279, z];
  };
  for (let i = 0; i < n; i++) {
    const u = along(a, b, (i + 0.1) / n), v = along(a, b, (i + 0.62) / n);
    batch.quad(P(u, -width / 2), P(v, -width / 2), P(v, width / 2), P(u, width / 2), color);
  }
}

function utilityLine(batch, at, { points, heights }) {
  const tops = points.map(([x, z], i) => {
    const y = at(x, z), top = [x, y + heights[i], z];
    beam(batch, [x, y - 0.14, z], top, 0.22, 0.23, wood);
    return top;
  });
  const [a, b] = tops;
  for (const d of [0.09, 0.41]) {
    pipe(batch, [a.map((v, i) => i === 1 ? v - d : v),
      b.map((v, i) => i === 1 ? v - d : v)], 0.014, iron, 4);
  }
}

export function skalnyTownMesh(ground, scene, { Triangles, collision, polygon }) {
  const at=ground.heightAt;
  const group=new THREE.Group();
  group.name='Посёлок Скальный';
  scene.add(group);
  function district({scene:root,collision},name) {
    const details=hallDetails(Triangles,root,worksMaterial,name);
    const sections=new Map();
    const batchFor=key=>{
      if(!sections.has(key)){
        const b=new Triangles();
        b.flight=collision.flight;
        sections.set(key,b);
      }
      return sections.get(key);
    };
    const flush=()=>{
      for(const [key,batch] of sections){
        if(!batch.position.length)continue;
        const mesh=finishBatch(batch,worksMaterial);
        mesh.name=`Скальный · ${key}`;
        mesh.castShadow=true;
        root.add(mesh);
      }
    };
    return {at,group:root,Triangles,polygon,collision,batchFor,details,flush};
  }
  const main=district({scene:group,collision},'Скальный · ближние детали');
  const modern=district(epochLayer(group,collision,'modern'),'Скальный · прежний центр');
  const historic=district(epochLayer(group,collision,'historic'),'Скальный · 1960-е');
  const homes=residential({...main,modern,historic});
  for(const source of layout.buildings){
    const spec=centerPlan(source);
    const zone=modernOnly(spec)?modern:main;
    const {batchFor,details}=zone;
    const batch=batchFor(spec.quarter);
    zone.collision.insert([spec.corners]);
    if(spec.kind==='school'||spec.kind==='kindergarten')continue;
    if(zone===main&&homes.build(spec,batch))continue;
    if(centerBuilding(spec,{...zone,batch,addHouse,station,church,equipment}))continue;
    if(spec.kind==='station')station(batch,details,at,polygon,spec);
    else if(spec.kind==='church')church(batch,details,at,polygon,spec);
    else if(spec.kind==='log-pile')logPile(batch,details,at,spec);
    else if(!spec.floors)equipment(batch,details,at,spec);
    else addHouse(batch,details,at,polygon,spec);
  }
  const {batchFor,details}=main;
  skalnyEducation(group,details,at,Triangles,collision,batchFor);
  centerCourt(main);
  centerCourt(modern);
  homes.finish();
  for(const line of layout.utilityPoles)utilityLine(batchFor('D1'),at,line);
  for(const path of layout.stockAccess)road(batchFor('N3'),at,path,color('#8a806a'));
  for(const route of layout.heating)heatLine(batchFor('Теплотрасса'),at,route);
  crossingPaint(batchFor('Теплотрасса'),at,layout.crosswalk);
  for(const zone of [main,modern,historic])zone.flush();
  const lamps=new THREE.Group();
  lamps.name='Скальный · фонари';
  streetLamps(layout.lamps,ground,lamps);
  group.add(lamps);
  return (x,z,y)=>{
    details.update(x,z,y);
    (collision.era==='modern'?modern:historic).details.update(x,z,y);
  };
}
