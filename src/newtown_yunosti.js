// ул. Юности и квартал Коммунистической / Космонавтов (Новый город): узнаваемые дома по разведке x-yunosti
// (objects.json, GSV 2013/2019, Яндекс 2025). Жилые дома рисует тот же architectureRenderer, что и остальной
// Новый город (фасады по секциям, лоджии, балконы, подъезды); ПУ-9 и типография — collegeMesh, остальные общественные корпуса — civicBuilding с ближними
// деталями в радиусе 350 м. Заменяемые OSM-здания исключаются из общей застройки по id (yunostiBuildingIds).
import * as THREE from 'three';
import { collegeMesh } from './newtown_yunosti_college.js';
import { civicBuilding } from './civic.js';
import { groceryAnnex } from './newtown_public.js';
import { hallDetails } from './plant_halls.js';
import { worksMaterial } from './works.js';
import layout from './newtown_yunosti.json';

const { lerp } = THREE.MathUtils;
const signedArea = ring => ring.reduce((sum, [x, z], i) => {
  const [x1, z1] = ring[(i + 1) % ring.length];
  return sum + x * z1 - x1 * z;
}, 0) / 2;
// Wall frames of architecture.js / civic.js face outward when the ring has a positive area in (x, z).
const orient = ring => (signedArea(ring) > 0 ? ring : [...ring].reverse());
const grow = (ring, d) => {
  const x = ring.reduce((s, p) => s + p[0], 0) / ring.length, z = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  return ring.map(([px, pz]) => {
    const k = d / Math.max(1, Math.hypot(px - x, pz - z));
    return [px + (px - x) * k, pz + (pz - z) * k];
  });
};
const unit = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
// Edge of an oriented ring whose outward normal is closest to `heading` (0 = north, 90 = east); longer edges win.
function edgeToward(ring, heading) {
  const h = THREE.MathUtils.degToRad(heading), want = [Math.sin(h), -Math.cos(h)];
  let best = -1, score = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (b[1] - a[1]) / length, nz = -(b[0] - a[0]) / length;
    const s = length * Math.max(0, nx * want[0] + nz * want[1]) ** 4;
    if (s > score) { score = s; best = i; }
  });
  return best;
}
// Rectangle p(s, d) = origin + dir*s + inward*d, inward = dir turned to the right; edge 0 is the front (d0).
function rect(origin, dir, s0, s1, d0, d1) {
  const n = [-dir[1], dir[0]];
  const p = (s, d) => [origin[0] + dir[0] * s + n[0] * d, origin[1] + dir[1] * s + n[1] * d];
  return [p(s0, d0), p(s1, d0), p(s1, d1), p(s0, d1)];
}
const pairs = flat => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const hash = (i, k) => ((Math.imul(i + 7, 2654435761) ^ Math.imul(k + 3, 40503)) >>> 0) % 997 / 997;

// --- residential elevations (architecture.js facadeByPhoto format) ---------------------------------------------------
function elevation(length, { plinth, frame, foundation }) {
  const face = { plinth, windowWidth: 1.4, windowHeight: 1.5, frameColor: frame, foundation, trimMode: 'plain',
    windows: [], sills: [], heights: [], widths: [], entries: [], apartmentBays: [], zones: [], balconies: [], signs: [],
    bands: [], parapets: [] };
  face.row = (positions, sill, height, width) => {
    const inside = positions.filter(u => u > 0.3 && u < length - 0.3).map(u => u / length);
    if (!inside.length) return;
    face.windows.push(inside);
    face.sills.push(sill);
    face.heights.push(height);
    face.widths.push(width);
  };
  return face;
}
const strip = face => { delete face.row; return face; };

function miraFaces(spec, section, kind, length) {
  const { rows, plinth, floor } = spec;
  const level = k => plinth + k * floor;
  const face = elevation(length, { plinth, frame: spec.stone, foundation: spec.foundation });
  const loggias = [], windows = [];
  if (kind === 'yard') {
    loggias.push(0.15 * length, 0.85 * length);
    windows.push(0.31 * length, 0.39 * length, 0.61 * length, 0.69 * length);
  } else {
    const cell = length / 3;
    for (let c = 0; c < 3; c++) {
      loggias.push(c * cell + 1.75);
      windows.push(c * cell + 4.25, c * cell + 6.35);
    }
  }
  const shops = kind === 'yunosti';
  for (let k = shops ? 1 : 0; k < rows; k++) face.row(windows, level(k) + 0.86, 1.5, 1.4);
  if (shops) {
    const cell = length / 3, fronts = [];
    for (let c = 0; c < 3; c++) fronts.push(c * cell + 1.9, c * cell + 5.9);
    face.row(fronts, level(0) - 0.35, 2.45, 3.0);
    face.bands.push([level(0) + 2.35, 0.2, 0.75, '#4d4b48']);
    for (const [at, text, paint, ink] of spec.shops.find(s => s.section === section)?.signs ?? []) {
      face.signs.push([at, level(0) + 2.95, text, Math.min(7.5, text.length * 0.62 + 1.4), 0.78, paint, ink]);
    }
  }
  for (const u of loggias) {
    const w = 3.1;
    face.zones.push([(u - w / 2 - 0.08) / length, (u + w / 2 + 0.08) / length, spec.loggia]);
    for (let k = shops ? 1 : 0; k < rows; k++) {
      face.apartmentBays.push({ at: u / length, base: level(k) + 0.02, width: w, height: floor - 0.04, depth: 0.32,
        panel: 'glazed', paint: spec.loggia, glazing: spec.glazing, railHeight: 1.0, header: 0.3 });
    }
  }
  face.parapets.push([0, 1, 0.75, spec.parapet]);
  return strip(face);
}

export function miraModels(spec = layout.mira2k1) {
  const items = [];
  const base = { wall: spec.wall, stone: spec.stone, roof: spec.roof, rows: spec.rows, eave: spec.eave,
    roofForm: 'flat', roofRise: 0.15, chimneys: 0, bearing: 0, foundationDepth: 0.8 };
  for (const [w, wing] of spec.wings.entries()) {
    const dir = unit(wing.origin, wing.toward);
    for (const [i, [s0, s1, offset]] of wing.sections.entries()) {
      const d0 = offset, d1 = wing.fixedBack ? wing.depth : wing.depth + offset, length = s1 - s0;
      const outline = rect(wing.origin, dir, s0, s1, d0, d1);
      const plain = elevation(1, { plinth: spec.plinth, frame: spec.stone, foundation: spec.foundation });
      plain.parapets.push([0, 1, 0.75, spec.parapet]);
      const edgeFaces = [miraFaces(spec, i, wing.front, length), strip({ ...plain }),
        miraFaces(spec, i, wing.back, length), strip({ ...plain })];
      // Outer ends: west end of the north wing and south end of the east wing show windows and a loggia strip.
      const endFace = d => {
        const face = elevation(d, { plinth: spec.plinth, frame: spec.stone, foundation: spec.foundation });
        for (let k = 0; k < spec.rows; k++) face.row([d * 0.3, d * 0.7], spec.plinth + k * spec.floor + 0.86, 1.5, 1.4);
        face.parapets.push([0, 1, 0.75, spec.parapet]);
        return strip(face);
      };
      if (wing.endStart && i === 0) edgeFaces[3] = endFace(d1 - d0);
      if (wing.endFinish && i === wing.sections.length - 1) edgeFaces[1] = endFace(d1 - d0);
      if (w === 1 || i > 0) edgeFaces[3].parapets = [[0, 1, 0.75, spec.parapet]];
      items.push({ outline, model: { ...base, edgeFaces } });
    }
    // Stair and lift cores on the yard side stand 1.2 m proud of the wall and 2.3 m above the roof (GSV G01).
    const yardFront = wing.front === 'yard';
    const centres = wing.stairsAt ?? wing.sections.map(([s0, s1]) => (s0 + s1) / 2);
    for (const s of centres) {
      const [, , offset] = wing.sections.find(([a, b]) => s >= a && s <= b);
      const front = yardFront ? offset : (wing.fixedBack ? wing.depth : wing.depth + offset);
      const core = yardFront ? rect(wing.origin, dir, s - 1.75, s + 1.75, front - 1.2, front + 0.5)
        : mirrorRect(wing.origin, dir, s, front);
      const face = elevation(3.5, { plinth: spec.plinth, frame: spec.stone, foundation: spec.foundation });
      for (let k = 0; k < spec.rows - 1; k++) face.row([1.75], spec.plinth + (k + 0.5) * spec.floor + 0.55, 1.25, 0.85);
      face.entries.push({ at: 0.5, width: 1.35, height: 2.15, bottom: 0.12, canopy: 'flat', paint: '#5b4636', steps: true });
      face.parapets.push([0, 1, 0.35, spec.parapet]);
      const side = elevation(1.7, { plinth: spec.plinth, frame: spec.stone, foundation: spec.foundation });
      side.parapets.push([0, 1, 0.35, spec.parapet]);
      items.push({ outline: core, model: { ...base, eave: spec.eave + 2.3,
        edgeFaces: [strip(face), strip(side), strip({ ...side }), strip({ ...side })] } });
    }
  }
  return items;
}
// Stair core on the back (d = front) side of a wing: front edge (edge 0) faces away from the wing.
function mirrorRect(origin, dir, s, d) {
  const back = [-dir[0], -dir[1]];
  const n = [-dir[1], dir[0]];
  const start = [origin[0] + dir[0] * (s + 1.75) + n[0] * (d + 1.2), origin[1] + dir[1] * (s + 1.75) + n[1] * (d + 1.2)];
  return rect(start, back, 0, 3.5, 0, 1.7);
}

// --- Коммунистическая, 13 -------------------------------------------------------------------------------------------
function kom13Model(spec) {
  const outline = spec.outline;
  const floor = (spec.eave - spec.plinth - 0.21) / spec.rows;
  const level = k => spec.plinth + k * floor;
  const edgeFaces = outline.map((a, i) => {
    const b = outline[(i + 1) % outline.length], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const face = elevation(length, { plinth: spec.plinth, frame: spec.stone, foundation: spec.foundation });
    face.windowWidth = 1.45;
    face.downpipes = [0.012, 0.988];
    if (spec.ends.includes(i)) {
      for (let k = 0; k < spec.rows; k++) face.row([length * 0.33, length * 0.67], level(k) + 0.85, 1.45, 1.2);
      return strip(face);
    }
    const n = Math.max(1, Math.round(length / spec.step)), axes = Array.from({ length: n }, (_, j) => (j + 0.5) * length / n);
    if (spec.street.includes(i)) {
      for (let k = 0; k < spec.rows; k++) face.row(axes, level(k) + 0.85, 1.45, 1.45);
      // Balcony stacks on every second axis; glazing differs from flat to flat (white and brown frames, open ones).
      axes.forEach((u, j) => {
        if (j % 2 !== 1) return;
        for (let k = 1; k < spec.rows; k++) {
          const r = hash(i * 100 + j, k);
          face.balconies.push({ at: u / length, base: level(k), width: 2.7, depth: 1.0,
            panel: r < 0.55 ? 'glazed' : r < 0.85 ? 'solid' : undefined,
            paint: spec.balconyPaints[Math.floor(hash(j, k + i) * spec.balconyPaints.length)] });
        }
      });
      return strip(face);
    }
    const doors = Array.from({ length: spec.entries }, (_, j) => {
      const target = (j + 0.5) * length / spec.entries;
      return axes.reduce((best, u) => (Math.abs(u - target) < Math.abs(best - target) ? u : best), axes[0]);
    });
    const flats = axes.filter(u => !doors.includes(u));
    for (let k = 0; k < spec.rows; k++) face.row(flats, level(k) + 0.85, 1.45, 1.45);
    for (let k = 0; k < spec.rows - 1; k++) face.row(doors, level(k) + floor * 0.5 + 0.55, 1.15, 1.2);
    for (const u of doors) {
      face.entries.push({ at: u / length, width: 1.3, height: 2.1, bottom: 0.12, canopy: 'flat', paint: '#5d4a3a', steps: true });
    }
    return strip(face);
  });
  return { outline, model: { wall: spec.wall, stone: spec.stone, roof: spec.roof, rows: spec.rows, eave: spec.eave,
    roofForm: 'flat', roofRise: 0.15, chimneys: 0, bearing: 0, edgeFaces } };
}

// --- profiles of the existing series towers, recoloured / re-outlined ------------------------------------------------
function towerModels(architecture, buildings) {
  const items = [];
  for (const spec of layout.towers) {
    const source = architecture?.[spec.profileFrom ?? spec.id];
    const record = buildings.find(b => String(b[3]) === spec.id);
    if (!source || !record) continue;
    const model = structuredClone(source);
    for (const key of ['roofSections', 'roofSectionRise', 'sidePorticos', 'edgeFaces', 'mast']) delete model[key];
    if (spec.facesFrom) {
      const other = architecture[spec.facesFrom];
      if (other?.faces) model.faces = structuredClone(other.faces);
      if (other?.template) model.template = structuredClone(other.template);
    }
    Object.assign(model, { wall: spec.wall, stone: spec.stone });
    if (spec.roofForm) Object.assign(model, { roofForm: spec.roofForm, roofRise: spec.roofRise ?? 0.15 });
    if (spec.blankEnds && model.faces) {
      for (const key of ['start', 'end']) {
        if (model.faces[key]) model.faces[key] = { ...model.faces[key], windows: model.faces[key].windows.map(() => []) };
      }
    }
    items.push({ outline: orient(spec.outline ?? pairs(record[2][0])), model });
  }
  return items;
}

// --- civic buildings (civic.js building specs) ----------------------------------------------------------------------
const muralPaints = ['#4f79a8', '#dcd6c6', '#6c9bc0', '#d9d2bf', '#b9654a', '#dcd6c6', '#3d5a7d', '#c9a45a'];

function civicSpec(item) {
  const outline = orient(item.outline);
  const spec = { id: item.id, outline, style: item.style, floors: item.floors, eave: item.eave, wall: item.wall,
    plinth: item.plinth, plinthHeight: item.plinthHeight, roof: { ...item.roof }, upper: item.upper,
    facades: {}, entries: [] };
  const lengths = outline.map((a, i) => Math.hypot(outline[(i + 1) % outline.length][0] - a[0], outline[(i + 1) % outline.length][1] - a[1]));
  for (const face of item.faces ?? []) {
    const edge = edgeToward(outline, face.heading);
    if (edge < 0) continue;
    const length = lengths[edge], treatment = spec.facades[edge] ?? {};
    const spread = (count, y, w, h, type) => Array.from({ length: count }, (_, i) => [(i + 0.5) / count, y, w, h, type]);
    if (face.windows) treatment.windows = face.windows.map(([f, y, w, h, type]) => [f, y, w, h, type]);
    for (const [y, h] of face.ribbons ?? face.rows ?? []) {
      const n = Math.max(1, Math.floor((length - 1.2) / face.step)), gap = (length - n * face.step) / 2;
      treatment.windows ??= [];
      for (let i = 0; i < n; i++) {
        const f = (gap + (i + 0.5) * face.step) / length;
        if (face.skip && f > face.skip[0] && f < face.skip[1]) continue;
        treatment.windows.push([f, y, face.width, h, 'triple']);
      }
    }
    if (face.upper) treatment.windows = [...(treatment.windows ?? []), ...spread(face.upper[0], face.upper[1], face.upper[2], face.upper[3], 'grid')];
    if (face.lower) treatment.windows = [...(treatment.windows ?? []), ...spread(face.lower[0], face.lower[1], face.lower[2], face.lower[3])];
    if (face.hall) {
      const [from, to, count] = face.hall, windows = [];
      for (let i = 0; i < count; i++) windows.push([lerp(from, to, (i + 0.5) / count), 1.35, 3.1, 4.75, 'grid']);
      const step = 3.42, n = Math.floor(face.windowsTo * length / step);
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) * step / length;
        windows.push([f, 1.04, 1.76, 1.84], [f, 4.64, 1.76, 1.84]);
      }
      treatment.windows = windows;
    }
    treatment.panels = [...(face.panels ?? [])];
    if (face.band) treatment.panels.push([0, 1, face.band[1], face.band[2], face.band[0]]);
    if (face.sign) {
      const [f, text, paint, ink] = face.sign;
      treatment.signs = [[f, face.band[2] - 0.12, Math.min(length * 0.5, text.length * 0.62 + 0.8), 0.68, [text], paint, ink]];
    }
    if (face.frieze) {
      const [paint, ink, first, second] = face.frieze;
      treatment.panels.push([0, 1, item.eave - 1.05, item.eave - 0.12, paint]);
      treatment.signs = [[0.5, item.eave - 0.16, length * 0.86, 0.82, [first, second], paint, ink]];
    }
    if (face.mural) {
      const n = Math.max(3, Math.round(length / 2.2));
      for (let i = 0; i < n; i++) {
        treatment.panels.push([i / n, (i + 1) / n, 0.55, item.eave - 0.55 - hash(i, edge) * 0.9,
          muralPaints[Math.floor(hash(i + 3, edge + 1) * muralPaints.length)]]);
      }
    }
    if (face.door) spec.entries.push({ edge, steps: 1, ...face.door });
    spec.facades[edge] = treatment;
  }
  return spec;
}

// --- exports ----------------------------------------------------------------------------------------------------------
export const yunostiBuildingIds = new Set(layout.replaces);
const civicOutlines = layout.civic.map(item => item.outline);
export const yunostiClearings = [
  ...layout.clearings,
  layout.stadium.field,
  ...civicOutlines.map(ring => grow(ring, 1.5)),
  grow(layout.kom13.outline, 1.2),
  ...layout.mira2k1.wings.map(wing => grow(rect(wing.origin, unit(wing.origin, wing.toward),
    wing.sections[0][0], wing.sections.at(-1)[1], -2, wing.depth + 2.5), 1)),
];

export function yunostiMesh(ground, scene, { Triangles, collision, polygon, terrain = ground, texture }) {
  const group = new THREE.Group();
  group.name = 'Улица Юности и квартал Коммунистической';
  scene.add(group);
  const at = ground.heightAt;
  // Жилые корпуса квартала размещаются вместе с остальными адресными моделями в reviewed_houses.js.
  const details = hallDetails(Triangles, group, worksMaterial, 'Юности: ближние детали');
  const fixed = new Triangles();
  for (const item of layout.civic) {
    if (item.id === '230729783') continue; // Юности, 3А — newtown_yunosti_east.js
    if (item.campus) continue;
    const building=civicBuilding(fixed, details, at, polygon, collision, civicSpec(item));
    if(item.id==='230723035'){
      groceryAnnex({b:fixed,paving:fixed,signs:group,collision,at:terrain.heightAt,
        detail:fn=>details.add(building.walls[3].point(14,0),fn)},building.walls);
    }
  }
  collegeMesh(group, terrain.heightAt, { Triangles, collision, polygon, details, texture });
  const solid = fixed.mesh(worksMaterial);
  solid.name = 'Юности: корпуса';
  solid.castShadow = true;
  group.add(solid);
  return details.update;
}
