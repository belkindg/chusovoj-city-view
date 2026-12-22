// Малые формы ЧМЗ (codex-front, 09.12.2026): двор за заводоуправлением, стенд «Золотой фонд ЧМЗ», сквер к ЗЮЗ
// (партер с живой изгородью, аллея с молодыми деревьями и фонарями, беседка-курилка, низкий трубопровод, мурал),
// фронт управления доменного цеха (плитка, розовый кирпичный парапет, кованые секции, стенды), по каталогу —
// побелённые низы колонн у проездов, андреевские кресты у переездов, стела «ЛИТЕЙНЫЙ», красные козырьки ворот.
// Источники: .build/plant/y-front (photos.json, SUMMARY.md), g2008/g2010; данные — plant_amenities.json
// (генерирует .build/plant/codex-front/make_amenities.py с проверкой мест по сцене).
//
// Поля plant_amenities.json (координаты сцены, x восток, z юг, курс 0 — север):
//   goldenFund {at, course} — стенд, course — куда смотрит лицевая сторона;
//   tiles[] {ring} — плитка; curbs[] — линии побелённого бордюра; lawns[] {ring, hedge} — газон, hedge — высота
//   стриженой изгороди по контуру (0 — без неё); benches[] [x, z, курс взгляда]; bins[], bollards[] — [x, z];
//   parkLamps[] [x, z]; youngTrees[] [x, z, h]; gazebo {at, radius, lawn}; pipeline {truss, trussHeight, low,
//   lowHeight}; mural {a, b, bottom, top, offset} — участок стены, наружу слева от a→b;
//   bfFront {a, b, door, lawn, parapet, walk, hedge, stands[{s, kind}], spruce} — вдоль стены a→b, наружу слева;
//   crossSigns[] [x, z, курс лица]; stele {at, course, text};
//   redCanopies {color, share} — доля козырьков ворот цехов (plant_halls.json gates[].canopy), красимых в color.
import * as THREE from 'three';
import { beam, disc, dome, pipe, shell, truss } from './plant.js';
import { hallDetails } from './plant_halls.js';
import hallSettings from './plant_halls.json';
import { bench, bin, drape, heading, hedge, inset, sphere, text, wall } from './plant_square.js';
import layout from './plant_amenities.json';

const color = value => new THREE.Color(value);
const C = {
  tile: color('#9b9a93'), lawn: color('#5a863a'), hedge: color('#3b5f2b'), curb: color('#e7e5dc'),
  white: color('#eeede6'), black: color('#1e1f1f'), red: color('#b8322c'), gold: color('#c9a43a'),
  goldDark: color('#8f6f22'), board: color('#f1efe6'), frame: color('#7a5b2a'), grating: color('#8c8f8e'),
  steel: color('#7d8382'), insulation: color('#b9b8b0'), gas: color('#d9b12a'), trunk: color('#5b4a3a'),
  leaves: color('#7ea24a'), spruce: color('#2f4f2e'), brick: color('#9f605c'), brickCap: color('#b25e58'),
  muralBlue: color('#3b69a5'), muralDark: color('#284a7c'), skin: color('#d9b08c'), orange: color('#e07a26'),
  wear: color('#2f4a78'), helmet: color('#f2f0e8'), metal: color('#3b3e40'), roofRed: color('#ad2f28'),
};
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const hash = text => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Wall-side frame: s along a→b, q outward = to the left of a→b (seen from above, x east / z south), y absolute.
function side(a, b) {
  const length = dist(a, b), u = (b[0] - a[0]) / length, v = (b[1] - a[1]) / length;
  return { length, p: (s, y, q = 0) => [a[0] + u * s + v * q, y, a[1] + v * s - u * q] };
}

// Box with faces along a frame P(l, y, d).
function block(batch, P, l0, l1, y0, y1, d0, d1, paint) {
  const c = [[l0, d0], [l1, d0], [l1, d1], [l0, d1]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [c[i], c[(i + 1) % 4]];
    batch.quad(P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(b[0], y1, b[1]), P(a[0], y1, a[1]), paint.clone().multiplyScalar(i % 2 ? 0.9 : 1));
  }
  batch.quad(...c.map(([l, d]) => P(l, y1, d)), paint);
}

// Vertical rectangle in a frame p(s, y, q).
function plate(batch, p, s0, s1, y0, y1, paint, q = 0) {
  batch.quad(p(s0, y0, q), p(s1, y0, q), p(s1, y1, q), p(s0, y1, q), paint);
}

// Vertical disc / ring in a frame p(s, y, q) (golden order, wrought rings).
function roundel(batch, p, s, y, r, paint, q = 0, n = 16, r0 = 0) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
    const o = (t, k) => p(s + Math.cos(t) * k, y + Math.sin(t) * k, q);
    if (r0 > 0) batch.quad(o(a, r0), o(b, r0), o(b, r), o(a, r), paint);
    else batch.face(p(s, y, q), o(a, r), o(b, r), paint);
  }
}

// ---------------------------------------------------------------- red canopies over hall gates (catalogue)
function paintCanopies(spec) {
  if (!spec) return;
  const visit = (node, id) => {
    if (Array.isArray(node)) return node.forEach((child, i) => visit(child, `${id}/${i}`));
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if (key === 'gates' && Array.isArray(value)) {
        value.forEach((gate, i) => {
          if (gate?.canopy && !gate.canopyColor && hash(`${id}/${i}`) % 1000 < spec.share * 1000) gate.canopyColor = spec.color;
        });
      } else if (value && typeof value === 'object') visit(value, `${id}/${key}`);
    }
  };
  for (const [id, hall] of Object.entries(hallSettings.halls ?? {})) visit(hall, id);
}
paintCanopies(layout.redCanopies);

// ---------------------------------------------------------------- ground: tiles, lawns with hedges, curbs
function grounds(batch, at) {
  for (const { ring, note } of layout.tiles) {
    const garden = note === 'parterre path' || note === 'gazebo path';
    drape(batch, [ring], garden ? .165 : .085, C.tile, at, garden ? 1.1 : 3);
  }
  for (const { ring, hedge: h } of layout.lawns) {
    drape(batch, [ring], .195, C.lawn, at, 1.1);
    wall(batch, [...ring], -.05, .21, C.curb, at, true);
    if (h > 0) {
      const line = inset(ring, 0.42);
      hedge(batch, [...line, line[0]], at, h, 0.55);
    }
  }
  for (const line of layout.curbs) wall(batch, line, -0.05, 0.16, C.curb, at);
}

// ---------------------------------------------------------------- «ЗОЛОТОЙ ФОНД ЧМЗ» (macos 12.2010)
function goldenFund(batch, near, at) {
  const { at: [x, z], course } = layout.goldenFund, g = at(x, z), f = heading(x, z, course);
  // s — to the viewer's right when facing the stand, d — towards the viewer
  const P = (s, y, d = 0) => f(d, g + y, s);
  // grey grating behind
  for (const s of [-3.6, -1.2, 1.2, 3.6]) beam(batch, P(s, -0.1, -0.9), P(s, 1.95, -0.9), 0.07, 0.07, C.grating);
  for (const y of [0.15, 1.9]) beam(batch, P(-3.6, y, -0.9), P(3.6, y, -0.9), 0.05, 0.05, C.grating);
  // red slanted sails: narrow pair on the left, two posts and a big trapezoid on the right
  const sail = (pts, d) => {
    batch.quad(...pts.map(([s, y]) => P(s, y, d)), C.red);
    batch.quad(...pts.map(([s, y]) => P(s, y, d - 0.08)), C.red.clone().multiplyScalar(0.8));
  };
  sail([[-3.45, 0], [-2.9, 0], [-2.75, 3.75], [-3.3, 3.2]], -0.25);
  sail([[-2.75, 0], [-2.45, 0], [-2.3, 4.05], [-2.6, 3.9]], -0.3);
  sail([[0.95, 0], [1.2, 0], [1.25, 4.15], [1.0, 4.1]], -0.3);
  sail([[1.3, 0], [1.55, 0], [1.6, 4.0], [1.35, 3.95]], -0.3);
  sail([[1.75, 0], [4.65, 0], [4.65, 2.95], [1.75, 4.05]], -0.4);
  // boards: left small, centre with the title, right large
  const boards = [[-3.25, -1.75, 1.45, 2.45], [-1.05, 0.75, 1.2, 2.65], [1.65, 4.3, 1.05, 2.9]];
  for (const [s0, s1, y0, y1] of boards) {
    for (const s of [s0 + 0.15, s1 - 0.15]) beam(batch, P(s, -0.05, -0.05), P(s, y0, -0.05), 0.08, 0.08, C.grating);
    plate(batch, P, s0 - 0.05, s1 + 0.05, y0 - 0.05, y1 + 0.05, C.frame, 0.0);
    plate(batch, P, s0, s1, y0, y1, C.board, 0.02);
    plate(batch, P, s0, s1, y1 - 0.14, y1, C.frame, 0.025);
  }
  text(batch, (s, y) => P(-0.15 + s, 2.2 + y, 0.035), 'ЗОЛОТОЙ', 0.032, C.red);
  text(batch, (s, y) => P(-0.15 + s, 1.9 + y, 0.035), 'ФОНД ЧМЗ', 0.032, C.red);
  // golden order on a post above the title
  beam(batch, P(-0.15, 2.6, -0.06), P(-0.15, 3.0, -0.06), 0.1, 0.1, C.grating);
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2, b = a + Math.PI / 12, c = a - Math.PI / 12;
    batch.face(P(-0.15 + Math.cos(b) * 0.5, 3.55 + Math.sin(b) * 0.5, 0.02), P(-0.15 + Math.cos(a) * 0.82, 3.55 + Math.sin(a) * 0.82, 0.02),
      P(-0.15 + Math.cos(c) * 0.5, 3.55 + Math.sin(c) * 0.5, 0.02), C.goldDark);
  }
  roundel(batch, P, -0.15, 3.55, 0.58, C.gold, 0.04, 18);
  roundel(batch, P, -0.15, 3.55, 0.3, C.red, 0.05, 14);
  // flags on thin poles behind the title board
  for (const [i, s] of [0.15, 0.45, 0.75].entries()) {
    const top = 4.55 - i * 0.2;
    beam(batch, P(s, 0, -0.55), P(s, top, -0.55), 0.04, 0.04, C.grating);
    batch.quad(P(s, top - 0.05, -0.55), P(s + 0.8, top - 0.18, -0.55), P(s + 0.8, top - 0.62, -0.55), P(s, top - 0.55, -0.55), C.red);
  }
  near.add([x, g, z], detail => {
    // portraits: two rows of five on the side boards, medals under the title
    for (const [s0, s1, y0, y1] of [boards[0], boards[2]]) {
      const w = (s1 - s0) / 5, h = (y1 - y0 - 0.2) / 2;
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
        const a = s0 + w * (c + 0.2), b = s0 + w * (c + 0.8), lo = y0 + 0.06 + h * (r + 0.12), hi = y0 + 0.06 + h * (r + 0.88);
        plate(detail, P, a, b, lo, hi, color('#d8cdb6'), 0.03);
        plate(detail, P, a + (b - a) * 0.3, b - (b - a) * 0.3, lo + (hi - lo) * 0.35, hi - (hi - lo) * 0.12, color('#6e5a4a'), 0.034);
      }
    }
    for (const s of [-0.75, -0.35, 0.05, 0.45]) roundel(detail, P, s - 0.15, 1.45, 0.11, C.gold, 0.035, 8);
    for (let s = -3.5; s < 3.55; s += 0.22) beam(detail, P(s, 0.15, -0.9), P(s, 1.9, -0.9), 0.025, 0.025, C.grating);
  });
}

// ---------------------------------------------------------------- garden: young trees, park lamps, gazebo
function youngTree(batch, at, [x, z, h]) {
  const g = at(x, z), k = hash(`${x},${z}`) % 5;
  beam(batch, [x, g - 0.1, z], [x, g + h * 0.5, z], 0.13, 0.13, C.trunk);
  const crown = C.leaves.clone().multiplyScalar(0.86 + k * 0.05);
  sphere(batch, x, g + h * 0.72, z, h * 0.2, crown, 7);
  sphere(batch, x + 0.18, g + h * 0.92, z - 0.12, h * 0.15, crown.clone().multiplyScalar(1.08), 7);
}

function parkLamp(batch, [x, z], g) {
  beam(batch, [x, g - 0.1, z], [x, g + 0.5, z], 0.24, 0.24, C.black);
  beam(batch, [x, g + 0.5, z], [x, g + 3.85, z], 0.09, 0.09, C.black);
  shell(batch, x, z, g + 3.82, g + 3.95, 0.05, 0.12, C.black, 8);
  sphere(batch, x, g + 4.2, z, 0.25, color('#efe9d2'), 9);
}

function bollard(batch, [x, z], g) {
  beam(batch, [x, g - 0.05, z], [x, g + 0.78, z], 0.13, 0.13, C.white);
  sphere(batch, x, g + 0.95, z, 0.15, color('#f4f1e4'), 7);
}

function gazebo(batch, at) {
  const { at: [x, z], radius: r, lawn } = layout.gazebo, g = at(x, z);
  const turn = k => (layout.gazebo.entrance ?? Math.PI/6) + (k - .5) * Math.PI / 3;
  const hex = k => [x + Math.cos(turn(k)) * r, z + Math.sin(turn(k)) * r];
  const eave = k => [x + Math.cos(turn(k)) * (r + 0.45), z + Math.sin(turn(k)) * (r + 0.45)];
  // round lawn with a whitewashed curb, tiled floor
  drape(batch, [Array.from({ length: 24 }, (_, i) => [x + Math.cos(i / 24 * Math.PI * 2) * lawn, z + Math.sin(i / 24 * Math.PI * 2) * lawn])],
    0.12, C.lawn, at, 3);
  wall(batch, Array.from({ length: 24 }, (_, i) => [x + Math.cos(i / 24 * Math.PI * 2) * lawn, z + Math.sin(i / 24 * Math.PI * 2) * lawn]),
    -0.05, 0.15, C.curb, at, true);
  disc(batch, x, z, g + 0.2, r + 0.35, C.tile, 6);
  shell(batch, x, z, g - 0.1, g + 0.2, r + 0.35, r + 0.35, C.tile.clone().multiplyScalar(0.8), 6);
  for (let k = 0; k < 6; k++) {
    const [px, pz] = hex(k), [qx, qz] = hex(k + 1);
    beam(batch, [px, g + 0.2, pz], [px, g + 2.45, pz], 0.12, 0.12, color('#6b4a32'));
    if (k !== 0) {   // rail and a bench on five sides, the sixth is the entrance
      beam(batch, [px, g + 0.95, pz], [qx, g + 0.95, qz], 0.06, 0.08, color('#6b4a32'));
      const inner = t => [x + (px + (qx - px) * t - x) * 0.82, z + (pz + (qz - pz) * t - z) * 0.82];
      const [ax, az] = inner(0.12), [bx, bz] = inner(0.88);
      beam(batch, [ax, g + 0.62, az], [bx, g + 0.62, bz], 0.36, 0.05, color('#8a5d38'));
    }
  }
  // red pyramid roof
  const apex = [x, g + 3.75, z];
  for (let k = 0; k < 6; k++) {
    const [ax, az] = eave(k), [bx, bz] = eave(k + 1);
    batch.face([ax, g + 2.42, az], [bx, g + 2.42, bz], apex, C.roofRed.clone().multiplyScalar(k % 2 ? 0.92 : 1));
    batch.face([ax, g + 2.3, az], [bx, g + 2.3, bz], [x, g + 2.45, z], color('#6b4a32'));
    batch.quad([ax, g + 2.3, az], [bx, g + 2.3, bz], [bx, g + 2.42, bz], [ax, g + 2.42, az], C.roofRed.clone().multiplyScalar(0.7));
  }
  beam(batch, [x, g + 3.7, z], [x, g + 4.05, z], 0.06, 0.06, C.black);
}

// ---------------------------------------------------------------- low pipeline: truss over the yard, then T-supports
function pipeline(batch, at) {
  const { truss: path, trussHeight: H, low, lowHeight: h } = layout.pipeline;
  const top = Math.max(...path.map(p => at(...p))) + H;
  // Второй пролёт пересекает пути. Стойки стоят за пределами колеи.
  for (let i = 1; i < path.length; i++) {
    const a = path[i-1], b = path[i], d = dist(a,b), ux = (b[0]-a[0])/d, uz = (b[1]-a[1])/d;
    truss(batch, [a[0], top - 0.4, a[1]], [b[0], top - 0.4, b[1]], 0.85, 0.75, C.steel, 2.6, 0.08);
    for (const t of i === 1 ? [0, 0.5, 1] : [0.5, 1]) {
      const [x, z] = lerp2(a, b, t), g = at(x, z);
      for (const o of [-0.45, 0.45]) beam(batch, [x - uz * o, g - 0.1, z + ux * o], [x - uz * o, top - 0.78, z + ux * o], 0.16, 0.16, C.steel);
    }
  }
  const lines = [[0.2, 0.17, C.insulation], [-0.22, 0.07, C.gas]];
  for (const [o, r, paint] of lines) {
    const points = path.map(([x,z],i) => {
      const p = path[Math.max(0,i-1)], q = path[Math.min(path.length-1,i+1)], d = dist(p,q);
      return [x - (q[1]-p[1])*o/d, top+r-0.02, z + (q[0]-p[0])*o/d];
    });
    const [x,,z] = points[0], [bx,,bz] = points[points.length-1];
    points.unshift([x, at(x,z)+0.3, z]);
    points.push([bx, at(bx,bz)+h+r, bz]);
    for (let i=1; i<points.length; i++) pipe(batch, [points[i-1],points[i]], r, paint, 8);
  }
  // low run: sample every ~6 m, T-supports under each sample
  const samples = [];
  for (let i = 1; i < low.length; i++) {
    const p = low[i - 1], q = low[i], n = Math.max(1, Math.round(dist(p, q) / 6));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) samples.push(lerp2(p, q, k / n));
  }
  for (const [o, r, paint] of lines) {
    const points = samples.map((s, i) => {
      const next = samples[Math.min(i + 1, samples.length - 1)], prev = samples[Math.max(i - 1, 0)];
      const dd = dist(prev, next) || 1, nx = -(next[1] - prev[1]) / dd, nz = (next[0] - prev[0]) / dd;
      return [s[0] + nx * o, at(...s) + h + r, s[1] + nz * o];
    });
    for (let i = 1; i < points.length; i++) pipe(batch, [points[i - 1], points[i]], r, paint, 8);
    const end = points[points.length - 1];
    pipe(batch, [end, [end[0], at(end[0], end[2]) - 0.2, end[2]]], r, paint, 8);
  }
  for (const [i, s] of samples.entries()) {
    if (i === 0) continue;
    const g = at(...s), prev = samples[i - 1], dd = dist(prev, s), nx = -(s[1] - prev[1]) / dd, nz = (s[0] - prev[0]) / dd;
    beam(batch, [s[0], g - 0.1, s[1]], [s[0], g + h - 0.02, s[1]], 0.12, 0.12, C.steel);
    beam(batch, [s[0] - nx * 0.4, g + h - 0.02, s[1] - nz * 0.4], [s[0] + nx * 0.4, g + h - 0.02, s[1] + nz * 0.4], 0.1, 0.08, C.steel);
  }
}

// ---------------------------------------------------------------- mural of workers on T11-b5
function mural(batch, at) {
  const { a, b, bottom, top, offset } = layout.mural, { p, length } = side(a, b);
  const g = Math.min(at(...a), at(...b)), P = (s, y, q = offset) => p(s, g + y, q);
  plate(batch, P, 0, length, bottom, top, C.muralBlue);
  plate(batch, P, 0, length, bottom, bottom + 0.45, C.muralDark, offset + 0.005);
  const figures = 6, w = length / figures, H = (top - bottom) * 0.86;
  for (let i = 0; i < figures; i++) {
    const s = w * (i + 0.5), y0 = bottom + 0.12, q = offset + 0.01, body = i % 2 ? C.orange : C.wear;
    plate(batch, P, s - w * 0.16, s - w * 0.03, y0, y0 + H * 0.42, C.wear.clone().multiplyScalar(0.8), q);
    plate(batch, P, s + w * 0.03, s + w * 0.16, y0, y0 + H * 0.42, C.wear.clone().multiplyScalar(0.8), q);
    plate(batch, P, s - w * 0.22, s + w * 0.22, y0 + H * 0.42, y0 + H * 0.78, body, q);
    plate(batch, P, s - w * 0.3, s - w * 0.22, y0 + H * 0.45, y0 + H * 0.76, body.clone().multiplyScalar(0.85), q);
    plate(batch, P, s + w * 0.22, s + w * 0.3, y0 + H * 0.45, y0 + H * 0.76, body.clone().multiplyScalar(0.85), q);
    plate(batch, P, s - w * 0.1, s + w * 0.1, y0 + H * 0.79, y0 + H * 0.92, C.skin, q);
    plate(batch, P, s - w * 0.15, s + w * 0.15, y0 + H * 0.91, y0 + H, i % 3 ? C.helmet : C.orange, q + 0.003);
  }
}

// ---------------------------------------------------------------- BF office front (zavodfoto 10.2013)
// Office garden, ZAVODFOTO 1721500, frame 020. The paving follows the
// facade rather than the world grid. Keep fine ironwork in the near cell.
function officeGarden(batch,p,G,at,length,spec,runs,q1,q2,q3) {
  const ground=(s,q,h)=>{const [x,,z]=p(s,0,q);return p(s,at(x,z)+h,q);};
  const steel=color('#35302e'), lead=color('#4b4d45');
  let state=1964;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const tiles=['#b6b4a9','#acada4','#aca99f','#a7a69c','#b0b0a6','#bab8ac'].map(color);
  const brick=['#c88280','#c47c75','#d58887','#c8817d','#c07675','#d78b84'].map(color);
  for(let row=0;row<21;row++) {
    const w=(q3-q2)/21, a=q2+row*w+.004, b=q2+(row+1)*w-.004;
    for(let x=-(row%2)*.135;x<length;x+=.27) {
      const l=Math.max(x+.005,0),r=Math.min(x+.265,length),height=.118+rand()*.003;
      if(r-l>.03)batch.quad(ground(l,a,height),ground(r,a,height),ground(r,b,height),ground(l,b,height),tiles[Math.floor(rand()*6)]);
    }
  }
  for (const [s0,s1] of runs) {
    for(let s=s0;s<s1-.01;s+=2.5) {
      const e=Math.min(s+2.5,s1), y=Math.min(G(s),G(e));
      const step=((s*7)|0)%3===0 ? .1 : 0, h=spec.parapet+step;
      const Q=(u,v,q=q2+.008)=>p(u,y+v,q);
      for(let i=1;i<=5;i++) {
        const a=h-i*.088;
        if(a<.02)continue;
        for(let x=s-(i%2)*.14;x<e;x+=.28) {
          const l=Math.max(x+.006,s),r=Math.min(x+.274,e);
          if (r-l>.03)plate(batch,Q,l,r,a+.004,a+.084,brick[Math.floor(rand()*6)],q2+.008);
        }
      }
      const a=s+.15,b=e-.15,q=(q1+q2)/2;
      if (b-a<.56 || spec.stands.some(t=>Math.abs((a+b)*.5-t.s)<(t.kind==='pride'?1.8:1.13)))continue;
      const H=t=>h+.39+.09*(2*t-1)**2;
      const point=(t,v)=>Q(a+(b-a)*t,v,q);
      beam(batch,point(0,h+.083),point(1,h+.083),.044,.034,steel);
      for(const t of [0,1]) {
        beam(batch,point(t,h),point(t,H(t)+.014),.054,.055,steel);
        roundel(batch,Q,a+(b-a)*t,H(t)+.025,.047,steel,q,8);
      }
      const n=Math.round((b-a)/.215);
      for(let k=0;k<n;k++) {
        const t=k/n,u=(k+1)/n;
        beam(batch,point(t,H(t)),point(u,H(u)),.05,.046,steel);
        beam(batch,point(t,h+.08),point(u,H(u)),.021,.023,steel);
        beam(batch,point(t,H(t)),point(u,h+.08),.021,.023,steel);
      }
    }
    // Irregular leaf clusters break up the clipped outside face of the hedge.
    const shades=['#4b672e','#5b7735','#76823f','#496732','#637a39','#79863d'].map(color);
    for(let s=s0+.36;s<s1-.3;s+=.067) {
      const q=q3+.12+rand()*.62;
      for (let n=0;n<3;n++) {
        const v=n===0?q:q3+.09+rand()*.13, h=n===0 ? .83+rand()*.12:.40+rand()*.45;
        const r=.065+rand()*.105, shade=shades[Math.floor(rand()*shades.length)];
        const [x,y,z]=ground(s,v,h);
        const P=(u,d,k)=>[x+r*u,y+r*d,z+r*k];
        batch.face(P(-.9,-.3,-.2),P(.8,-.42,-.6),P(.45,.85,.2),shade);
        batch.face(P(-.9,-.3,-.2),P(.45,.85,.2),P(-.42,-.19,.9),shade);
        batch.face(P(-.42,-.19,.9),P(.45,.85,.2),P(.8,-.42,-.6),shade);
      }
    }
  }
  // Wrought hoops, finials, scrolls and rails behind the enamel boards.
  for(const {s,kind} of spec.stands) {
    const y=G(s),q=spec.lawn*.5,S=(u,v,d=q)=>p(s+u,y+v,d);
    const w=kind==='pride'?1.98:kind==='history'?1.05:.78;
    const Z=kind==='rings'?2.08:2.48;
    const rod=(a,b,c=.035)=>beam(batch,S(...a),S(...b),c,c,steel);
    for(const side of [-1,1]) {
      const r=w*side;
      rod([r,.18],[r,Z+.12],.047);
      rod([0,Z+.35],[r,Z+.04]);
      for (const k of [.32,.98,Z-.04])
        rod([r,k],[r,k+.08],.08);
      for(const [x,cy,dir]of [[r-side*.075,Z+.145,side],[side*.088,Z+.21,-side]]) {
        let last=[x-dir*.11,cy-.01];
        for(let i=0;i<=13;i++){
          const t=i*.42, radius=.11-i*.006;
          const b=[x-dir*radius*Math.cos(t),cy+radius*Math.sin(t)];
          rod(last,b,.023);last=b;
        }
      }
    }
    rod([0,Z+.18],[0,Z+.51],.03);
    rod([-w,Z-.04],[w,Z-.04],.032);
    if(kind==='pride') {
      for(const u of [-1.3,0,1.3]){
        roundel(batch,S,u,1.68,.78,steel,q-.025,32,.751);
        for(const offset of [-.485,.485])rod([u+offset,1.09,q+.024],[u+offset,2.26,q+.024],.024);
      }
      for(let j=0;j<12;j++){
        const x=-.48+j*.08, height=.11+rand()*.29;
        plate(batch,S,x,x+.079,1.1,1.1+height,color('#aeaba1'),q+.029);
      }
      for(const x of [-.18,.05,.14])plate(batch,S,x,x+.038,1.1,1.56,lead,q+.034);
    } else if(kind==='history') {
      for(const v of [1.2,2.27])rod([-w,v],[w,v]);
      for(let i=0;i<19;i++) {
        roundel(batch,S,-.95+i*.106,2.25,.046,steel,q,10,.03);
        roundel(batch,S,-.95+i*.106,1.23,.046,steel,q,10,.03);
      }
    } else for(const u of [-.5,.5])roundel(batch,S,u,1.5,.47,steel,q-.04,24,.445);
  }
}


function bfFront(batch, near, at) {
  const spec = layout.bfFront, { p, length } = side(spec.a, spec.b);
  const G = s => at(...lerp2(spec.a, spec.b, Math.max(0, Math.min(1, s / length))));
  const ring = (s0, s1, q0, q1) => [p(s0, 0, q0), p(s1, 0, q0), p(s1, 0, q1), p(s0, 0, q1)].map(([x, , z]) => [x, z]);
  const { door, southDoor, lawn, parapet: ph, walk, hedge: hh } = spec;
  const q0 = 0.05, q1 = lawn, q2 = lawn + 0.25, q3 = q2 + walk;
  drape(batch, [ring(0, length, q0, q1)], 0.13, C.lawn, at, 3);
  drape(batch, [ring(0, length, q1, q3)], 0.085, color('#797872'), at, 3);
  for (const s of [door, southDoor]) {
    drape(batch, [ring(s - 1.1, s + 1.1, q0, q2)], 0.14, C.tile, at, 3);
    drape(batch, [ring(s - 1.1, s + 1.1, q3, q3+1.32)], 0.12, C.tile, at, 2);
  }
  // pink brick parapet in runs, broken at the door
  const runs = [[0, door - 1.1], [door + 1.1, southDoor - 1.1], [southDoor + 1.1, length]];
  for (const [s0, s1] of runs) {
    for (let s = s0; s < s1 - 0.01; s += 2.5) {
      const e = Math.min(s + 2.5, s1), y = Math.min(G(s), G(e));
      const step = ((s * 7) | 0) % 3 === 0 ? 0.1 : 0;   // the parapet steps with the ground
      for (const [qa, qb] of [[q1, q2]]) {
        const base = ring(s, e, qa, qb);
        for (let k = 0; k < 4; k++) {
          const m = base[k], n = base[(k + 1) % 4];
          batch.quad([m[0], y - 0.1, m[1]], [n[0], y - 0.1, n[1]], [n[0], y + ph + step, n[1]], [m[0], y + ph + step, m[1]],
            C.brick.clone().multiplyScalar(k % 2 ? 0.9 : 1));
        }
        batch.quad(...base.map(([x, z]) => [x, y + ph + step + 0.04, z]), C.brickCap);
      }
    }
  }
  for (const [s0,s1] of runs) {
    const row = [s0+.18,s1-.18].map(s => {const [x,,z] = p(s,0,q3+.5);return [x,z];});
    hedge(batch,row,at,hh,.8);
  }
  // door with a small canopy
  const gd = G(door), D = (s, y, q) => p(s, gd + y, q);
  plate(batch, D, door - 0.75, door + 0.75, 0.15, 2.35, color('#4e5a5c'), 0.04);
  batch.quad(D(door - 1.1, 2.75, 0.03), D(door + 1.1, 2.75, 0.03), D(door + 1.1, 2.55, 1.2), D(door - 1.1, 2.55, 1.2), C.steel);
  // stands on the lawn strip
  const qs = lawn * 0.5;
  for (const { s, kind } of spec.stands) {
    const g = G(s), S = (u, y, q = qs) => p(s + u, g + y, q);
    if (kind === 'pride') {
      for (const u of [-2.0, 2.0]) beam(batch, S(u, -0.1), S(u, 2.55), 0.07, 0.07, C.black);
      beam(batch, S(-2.0, 2.45), S(2.0, 2.45), 0.05, 0.05, C.black);
      for (const [i, u] of [-1.3, 0, 1.3].entries()) {
        plate(batch, S, u - 0.48, u + 0.48, 1.1, 2.25, C.board, qs + 0.02);
        if (i === 1) {
          text(batch, (a, y) => S(-a, 1.95 + y, qs + 0.03), 'ГОРДОСТЬ', 0.018, C.red);
          text(batch, (a, y) => S(-a, 1.76 + y, qs + 0.03), 'ЦЕХА', 0.018, C.red);
        } else {
          plate(batch,S,u-.475,u+.475,1.79,1.855,C.red,qs+.03);
          const ribbon=(t,h)=>S(u+Math.sign(u)*(.464-.928*t),1.18+.435*t*t+h,qs+.031);
          for(let j=0;j<10;j++) {
            const t=j/10, v=(j+1)/10;
            batch.quad(ribbon(t,0),ribbon(v,0),ribbon(v,.089),ribbon(t,.089),C.red);
            batch.quad(ribbon(t,.105),ribbon(v,.105),ribbon(v,.168),ribbon(t,.168),C.grating);
          }
        }
        beam(batch, S(u, 0, qs - 0.05), S(u, 1.1, qs - 0.05), 0.06, 0.06, C.black);
      }
    } else if (kind === 'history') {
      for (const u of [-1.05, 1.05]) beam(batch, S(u, -0.1), S(u, 2.75, qs), 0.07, 0.07, C.black);
      plate(batch, S, -0.98, 0.98, 1.3, 2.18, color('#3b3d3c'), qs + 0.02);
      text(batch, (a, y) => S(-a, 1.85 + y, qs + 0.03), 'ДОМЕННЫЙ ЦЕХ', 0.019, color('#d8d6cf'));
      text(batch, (a, y) => S(-a, 1.55 + y, qs + 0.03), 'ОСНОВАН В 1894 ГОДУ', 0.012, color('#c9c7c0'));
    } else {
      for (const u of [-0.5, 0.5]) {
        beam(batch, S(u, -0.1), S(u, 1.15), 0.05, 0.05, C.black);
        plate(batch, S, u - 0.26, u + 0.26, 1.15, 1.85, C.board, qs + 0.02);
      }
    }
  }
  // spruce near the south end
  const [sx, , sz] = p(spec.spruce, 0, qs), sg = at(sx, sz);
  beam(batch, [sx, sg - 0.1, sz], [sx, sg + 0.5, sz], 0.14, 0.14, C.trunk);
  for (const [y, r, h] of [[.21,.63,1.24],[.59,.61,1.32],[1.05,.52,1.19],[1.46,.4,1.12],[1.85,.31,1.05]]) shell(batch, sx, sz, sg + y, sg + y + h, r, 0, C.spruce, 9);
  near.add(p(length / 2, G(length / 2), 2), detail => {
    officeGarden(detail,p,G,at,length,spec,runs,q1,q2,q3);
  });
}

// ---------------------------------------------------------------- catalogue: whitewash, crossing crosses, stele
function crossSign(batch, at, [x, z, course]) {
  const g = at(x, z), f = heading(x, z, course), P = (l, y, d) => f(d, g + y, l);
  for (let k = 0; k < 5; k++) beam(batch, P(0, -0.1 + k * 0.5, -0.04), P(0, 0.4 + k * 0.5, -0.04), 0.09, 0.09, k % 2 ? C.black : C.white);
  for (const t of [Math.PI / 6.2, -Math.PI / 6.2]) {
    const ux = Math.cos(t), uy = Math.sin(t), L = 0.8, W = 0.085;
    const corner = (a, b, d, grow) => P(ux * a * (L + grow) - uy * b * (W + grow), 2.35 + uy * a * (L + grow) + ux * b * (W + grow), d);
    batch.quad(corner(-1, -1, 0.02, 0.05), corner(1, -1, 0.02, 0.05), corner(1, 1, 0.02, 0.05), corner(-1, 1, 0.02, 0.05), C.red);
    batch.quad(corner(-1, -1, 0.04, -0.02), corner(1, -1, 0.04, -0.02), corner(1, 1, 0.04, -0.02), corner(-1, 1, 0.04, -0.02), C.white);
  }
}

function stele(batch, at) {
  const { at: [x, z], course, text: line } = layout.stele, g = at(x, z), f = heading(x, z, course);
  const P = (l, y, d) => f(d, g + y, l);
  block(batch, P, -0.7, 0.7, -0.1, 0.25, -0.45, 0.45, CONCRETE);
  block(batch, P, -0.5, 0.5, 0.25, 4.6, -0.14, 0.14, C.metal);
  const letters = Array.from(line), unit = 0.07, pitch = 0.5;
  letters.forEach((letter, i) => {
    const y = 4.2 - i * pitch;
    text(batch, (s, h) => P(s, y - 0.25 + h, 0.15), letter, unit, color('#d9d6cc'));
  });
}
const CONCRETE = color('#aaa69a');

// ---------------------------------------------------------------- module entry
export function plantAmenities(at, { Triangles, scene, material }) {
  const near = hallDetails(Triangles, scene, material, 'plant-amenities/detail');
  const parts = [];
  const add = (name, draw, anchor, max, shadows) => {
    const batch = new Triangles();
    draw(batch);
    if (!batch.position.length) return;
    const mesh = batch.mesh(material);
    mesh.name = `plant-amenities/${name}`;
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    scene.add(mesh);
    parts.push({ mesh, anchor, max });
  };
  add('ground', batch => grounds(batch, at), [230, -300], 900, false);
  add('forms', batch => {
    if (layout.goldenFund) goldenFund(batch, near, at);
    if (layout.gazebo) gazebo(batch, at);
    if (layout.pipeline) pipeline(batch, at);
    if (layout.mural) mural(batch, at);
    if (layout.bfFront) bfFront(batch, near, at);
    for (const t of layout.youngTrees ?? []) youngTree(batch, at, t);
    for (const l of layout.parkLamps ?? []) parkLamp(batch, l, at(...l));
    for (const b of layout.bollards ?? []) bollard(batch, b, at(...b));
  }, [230, -300], 900, true);
  if (layout.stele) add('stele', batch => stele(batch, at), layout.stele.at, 900, true);
  near.add([230, at(230, -300), -300], detail => {
    for (const b of layout.benches ?? []) bench(detail, at, b, 0.085);
    for (const b of layout.bins ?? []) bin(detail, at, b, undefined, 0.085);
  });
  for (const sign of layout.crossSigns ?? []) near.add([sign[0], at(sign[0], sign[1]), sign[1]], detail => crossSign(detail, at, sign));
  return {
    update(x, z) {
      for (const { mesh, anchor, max } of parts) mesh.visible = dist([x, z], anchor) < max;
      near.update(x, z);
    },
  };
}
