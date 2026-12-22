import * as THREE from 'three';
import { beam, chimney, disc, pipe, railing, shell, truss } from './plant.js';
import { detailedHall, hallDetails, wallText } from './plant_halls.js';
import { laidTrack, track, train } from './plant_shops.js';
import { dumpTruck } from './earthworks.js';
import { addVehicle } from './vehicles.js';
import layout from './works.json';

export const replacedWorks = new Set(layout.sites.flatMap(site =>
  [...site.buildings, ...(site.portals ?? [])].map(({ osm }) => osm).filter(Boolean)));

const replacedFences = new Set(layout.sites.flatMap(site => site.replaceFences ?? []).map(String));
// fenceFinishes: [{ start: [x0, z0, x1, z1], style, tone }] — перекраска ограды из city.json (стиль и тон FENCE_PAINT).
const fenceFinishes = new Map(layout.sites.flatMap(site => site.fenceFinishes ?? [])
  .map(({ start, style, tone }) => [String(start), [style, tone]]));
// Ограда city.json: null — заменена своей, иначе запись (возможно, с новой отделкой).
export function worksFence(record) {
  const key = String(record[3].slice(0, 4));
  if (replacedFences.has(key)) return null;
  const finish = fenceFinishes.get(key);
  return finish ? [finish[0], record[1], finish[1], record[3]] : record;
}
export const keepWorksFence = record => worksFence(record) !== null;
// clearings: кольца [[x, z], ...], внутри которых убираются деревья (двор, газон перед въездом).
export const worksClearings = layout.sites.flatMap(site => site.clearings ?? []);
export const worksMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

const color = value => new THREE.Color(value);
const concrete = color('#8e8b80');
const concreteLight = color('#b3aea0');
const slab = color('#9c998c');
const gravel = color('#878271');
const steel = color('#5b5b52');
const dark = color('#41443b');
const glass = color('#59696a');
const rust = color('#775c45');
const wood = color('#786e58');
const asphalt = color('#646665');
const trafficPaint = color('#d8d5c2');
const transportBlue = color('#2d62a8');
const sheetWhite = color('#e9ebea');

function frame([x, z], angle, base = 0, grade = 0) {
  const radians = THREE.MathUtils.degToRad(angle);
  const east = Math.sin(radians), south = -Math.cos(radians);
  return (s, q, h = 0) => [x + east * s - south * q, base + h + s * grade, z + south * s + east * q];
}

const xz = ([x, , z]) => [x, z];
const onTerrain = (point, at, lift = 0) => [point[0], at(point[0], point[2]) + lift, point[2]];

function block(batch, P, s, q, y, length, width, height, fill) {
  beam(batch, P(s - length / 2, q, y + height / 2), P(s + length / 2, q, y + height / 2), width, height, fill);
}

function hall(batch, details, collision, at, { at: centre, angle, sections = [{}], ...style }) {
  const origin = frame(centre, angle);
  for (const [i, section] of sections.entries()) {
    const { size: [length, width], offset = [0, 0], height, ...design } = { ...style, ...section };
    const [x, z] = xz(origin(...offset));
    const P = frame([x, z], angle);
    const contour = design.contour ?? [[-1, -1], [1, -1], [1, 1], [-1, 1]]
      .map(([s, q]) => xz(P(s * length / 2, q * width / 2)));
    const floor = Math.min(...contour.map(p => at(...p)), at(x, z)) - 0.26;
    collision.insert([contour]);
    detailedHall(batch, batch, {
      annexes: [], kind: 'hall', ...design, id: `${style.id}:${i}`, x, z, angle, length, width,
      height: height + at(x, z) - floor,
    }, floor, at, details);
    if (design.blockwork) cinderBlockJoints(details, frame([x, z], angle, at(x, z)), length, width, height);
    if(style.id==='Z05')southOffice(batch,details,frame([x,z],angle,at(x,z)),length,width,height);
  }
}

// ЖБК-5 from Yuzhnaya. Both blue gables cover the recessed, ground-level
// doors, with the paired stairwell windows above them.
function southOffice(batch,details,P,length,width,height){
  const blue=color('#2e5283'),siding=color('#b6b4ac'),light=color('#dddcd7');
  const front=-width/2,L=length/2;
  const at=(s,y,d=0)=>P(s,front-d,y);
  for(const dir of [-1,1]){
    const x=dir*length*.2738;
    for(const k of [-1,1]){
      const a=at(x,2.67,.18),b=at(x+k*2.53,.23,.18),c=at(x+k*2.53,.23,1.42),d=at(x,2.67,1.42);
      batch.quad(a,b,c,d,blue);
      beam(batch,d,c,.14,.18,blue);
      beam(batch,at(x+k*.92,.04,.14),at(x+k*.92,1.81,.14),.097,.113,blue);
      batch.face(at(x+k*.91,.09,.12),at(x+k*2.48,.15,.12),at(x+k*.91,1.96,.12),light);
    }
  }
  details.add(at(0,3.7),near=>{
    for(let y=1.08;y<height-.33;y+=.164){
      for(const [a,b] of [[-L,-12.84],[-10.83,10.83],[12.84,L]])
        beam(near,at(a,y,.031),at(b,y,.031),.023,.021,siding);
    }
    for(const x of [-4.77,4.65]){
      block(near,P,x,front-.197,1.65,.9,.36,.57,siding);
      block(near,P,x+.12,front-.398,1.71,.44,.052,.45,steel);
      for(let y=1.77;y<2.14;y+=.067)beam(near,at(x-.08,y,.44),at(x+.32,y,.44),.019,.017,light);
    }
    for(const [l,r] of [[-L+1,-.56],[.56,L-1]]){
      for(const y of [.32,.75])beam(near,at(l,height+y,-.42),at(r,height+y,-.42),.038,.038,steel);
      for(let x=l;x<=r;x+=1.91)beam(near,at(x,height,-.42),at(x,height+.76,-.42),.037,.037,steel);
      beam(near,at(r,height,-.42),at(r,height+.76,-.42),.037,.037,steel);
    }
  });
}

function cinderBlockJoints(details, P, length, width, height) {
  const mortar = color('#76766e');
  const left = -length / 2 + 0.11, right = length / 2 - 0.11, q = -width / 2 - 0.055;
  details.add(P(0, q), near => {
    for (let y = 0.47, row = 0; y < height - 0.10; y += 0.22, row++) {
      const bands = y < 2.38 ? [[left, -1.68], [1.68, right]] : [[left, right]];
      for (const [a, b] of bands) {
        near.quad(P(a, q, y), P(b, q, y), P(b, q, y + 0.016), P(a, q, y + 0.016), mortar);
        for (let s = left + (row % 2 ? 0.22 : 0.44); s < right; s += 0.44) {
          if (s < a || s + 0.013 > b || y + 0.22 > height - 0.10) continue;
          near.quad(P(s, q, y), P(s + 0.013, q, y), P(s + 0.013, q, y + 0.22), P(s, q, y + 0.22), mortar);
        }
      }
    }
  });
}

function groundPanel(batch, P, at, length, width, fill, seam = 0, lift = seam ? 0.22 : 0.09, step = 4) {
  const rows = Math.max(1, Math.ceil(length / step));
  const columns = Math.max(1, Math.ceil(width / Math.min(3.2, step)));
  const L = length / rows, W = width / columns;
  const vertex = (s, q) => onTerrain(P(s - length / 2, q - width / 2), at, lift);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < columns; j++) {
      const s = i * L, q = j * W;
      const tone = seam ? fill.clone().multiplyScalar(0.94 + ((i * 17 + j * 23) % 13) * 0.009) : fill;
      batch.quad(vertex(s + seam, q + seam), vertex(s + L - seam, q + seam),
        vertex(s + L - seam, q + W - seam), vertex(s + seam, q + W - seam), tone);
    }
  }
}

// Асфальт двора лежит чуть выше проездов (0,19) и ниже проспектов (0,26), чтобы перекрыть их без мерцания.
const ASPHALT_LIFT = 0.237;

function pad(batch, at, { at: centre, angle, size, surface, contour }) {
  if (contour) {
    drapePolygon(batch, at, contour, surface === 'asphalt' ? asphalt : surface === 'concrete' ? slab : gravel,
      surface === 'asphalt' ? ASPHALT_LIFT : 0.12);
    return;
  }
  if (surface === 'asphalt') groundPanel(batch, frame(centre, angle), at, ...size, asphalt, 0, ASPHALT_LIFT);
  else groundPanel(batch, frame(centre, angle), at, ...size, surface === 'concrete' ? slab : gravel,
    surface === 'concrete' ? 0.026 : 0);
}

export function road(batch, at, { points, width, surface }, fill = gravel, step) {
  const line = track(points, at);
  const P = (s, q) => line.point(s + line.length / 2, q);
  if (surface === 'asphalt') groundPanel(batch, P, at, line.length, width, asphalt, 0, ASPHALT_LIFT, step);
  else groundPanel(batch, P, at, line.length, width, fill, 0, undefined, step);
}

function fence(batch, details, at, { points, type, panel, posts: postPaint }) {
  if (type === 'relief') {
    reliefFence(batch, details, at, points, panel, postPaint);
    return;
  }
  const solid = type === 'concrete', step = solid ? 2.75 : 2.5;
  const posts = solid ? concreteLight : color('#a39a86');
  const iron = color('#616b60');
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [ax, az] = points[i], dx = ax - x, dz = az - z;
    const n = Math.ceil(Math.hypot(dx, dz) / step);
    const P = (u, h) => {
      const px = x + dx * u, pz = z + dz * u;
      return [px, at(px, pz) + h, pz];
    };
    for (let j = 0; j < n; j++) {
      const a = j / n, b = (j + 1) / n;
      const height = solid ? 1.95 : 1.68;
      beam(batch, P(a, 0), P(a, height + 0.12), solid ? 0.32 : 0.30, 0.31, posts);
      if (solid) {
        const fill = concrete.clone().multiplyScalar(0.91 + (j * 7 % 11) * 0.018);
        beam(batch, P(a, 0.89), P(b, 0.89), 0.14, 1.88, fill);
        beam(batch, P(a, 0.46), P(b, 0.46), 0.185, 0.065, posts);
      } else {
        for (const h of [0.29, 1.52]) beam(batch, P(a, h), P(b, h), 0.11, 0.085, iron);
        details.add(P(a, 0), near => {
          const [px, y, pz] = P(a, height);
          shell(near, px, pz, y, y + 0.13, 0.08, 0.145, posts, 8);
          shell(near, px, pz, y + 0.13, y + 0.25, 0.145, 0.09, posts, 8);
          shell(near, px, pz, y + 0.25, y + 0.28, 0.09, 0, posts, 8);
          for (let k = 1; k <= 10; k++) {
            const u = THREE.MathUtils.lerp(a, b, k / 11);
            beam(near, P(u, 0.25), P(u, 1.56), 0.045, 0.045, iron);
          }
        });
      }
    }
    beam(batch, P(1, 0), P(1, solid ? 2.07 : 1.8), 0.31, 0.31, posts);
  }
}

// Ограда из рельефных ж/б панелей (ромбы 4 × 3) между крашеными столбами; рельеф — ближним мешем.
function reliefFence(batch, details, at, points, panel = '#b8bbb7', posts = '#4a86bd') {
  const cement = color(panel), bright = cement.clone().multiplyScalar(1.08), shadow = cement.clone().multiplyScalar(0.84);
  const paint = color(posts);
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [endX, endZ] = points[i];
    const length = Math.hypot(endX - x, endZ - z);
    if (length < 0.3) continue;
    const count = Math.ceil(length / 3.15), span = length / count, dx = (endX - x) / length, dz = (endZ - z) / length;
    const P = (s, h, depth = 0) => {
      const east = x + s * dx, south = z + s * dz;
      return [east - dz * depth, at(east, south) + h, south + dx * depth];
    };
    for (let j = 0; j <= count; j++) {
      if (j < count || i === points.length - 1) beam(batch, P(j * span, -0.12), P(j * span, 2.55), 0.24, 0.24, paint);
      if (j === count) break;
      const left = j * span + 0.12, right = (j + 1) * span - 0.12;
      beam(batch, P(left, 1.16), P(right, 1.16), 0.16, 2.5, cement.clone().multiplyScalar(0.95 + (j * 7 % 5) * 0.02));
      beam(batch, P(left - 0.06, 2.44), P(right + 0.06, 2.44), 0.2, 0.1, paint);
      if (right - left < 0.65) continue;
      details.add(P((left + right) / 2, 1.1), near => {
        const cell = (right - left - 0.1) / 4;
        for (const sign of [-1, 1]) for (let col = 0; col < 4; col++) for (let row = 0; row < 3; row++) {
          const s = left + 0.05 + (col + 0.5) * cell, h = 0.42 + row * 0.7;
          const edge = [P(s - cell * 0.46, h, sign * 0.085), P(s, h + 0.32, sign * 0.085),
            P(s + cell * 0.46, h, sign * 0.085), P(s, h - 0.32, sign * 0.085)];
          const peak = P(s, h, sign * 0.15);
          for (let side = 0; side < 4; side++) near.face(edge[side], edge[(side + 1) % 4], peak, side < 2 ? bright : shadow);
        }
      });
    }
  }
}

// Откатные ворота из белого профлиста между двумя точками (рама, рельс понизу, ребра — ближним мешем).
function slidingGate(batch, details, at, { points: [[x0, z0], [x1, z1]], height = 2.2, color: sheet = '#e9ebec' }) {
  const length = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / length, dz = (z1 - z0) / length;
  const base = Math.max(at(x0, z0), at(x1, z1));
  const P = (s, h, depth = 0) => [x0 + s * dx - dz * depth, base + h, z0 + s * dz + dx * depth];
  const fill = color(sheet), frameTone = color('#9ea3a7'), rib = fill.clone().multiplyScalar(0.86);
  beam(batch, P(0.1, height / 2 + 0.12), P(length - 0.1, height / 2 + 0.12), 0.07, height - 0.1, fill);
  for (const h of [0.1, height + 0.12]) beam(batch, P(0, h), P(length, h), 0.11, 0.09, frameTone);
  for (const s of [0, length]) beam(batch, P(s, -0.1), P(s, height + 0.2), 0.12, 0.12, frameTone);
  details.add(P(length / 2, 1), near => {
    for (const side of [-1, 1]) for (let s = 0.25; s < length - 0.15; s += 0.32) {
      beam(near, P(s, height / 2 + 0.12, side * 0.045), P(s + 0.05, height / 2 + 0.12, side * 0.045), 0.02, height - 0.16, rib);
    }
  });
}

export function drapePolygon(batch, at, contour, fill, lift, step = 9) {
  const vertices = contour.map(p => new THREE.Vector2(...p));
  const place = ([x, z]) => [x, at(x, z) + lift, z];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const draw = (a, b, c) => {
    if (Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]),
      Math.hypot(a[0] - c[0], a[1] - c[1])) <= step) {
      batch.face(place(a), place(b), place(c), fill);
      return;
    }
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    draw(a, ab, ca);
    draw(ab, b, bc);
    draw(ca, bc, c);
    draw(ab, bc, ca);
  };
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(vertices, [])) draw(contour[a], contour[b], contour[c]);
}

// Разметка стоянки: count мест шагом spacing вдоль angle, глубина места depth, задняя линия.
export function parkingMarks(batch, at, { at: centre, angle, count, spacing, depth }) {
  const P = frame(centre, angle), paint = (s, q) => onTerrain(P(s, q), at, ASPHALT_LIFT + 0.04);
  const start = -count * spacing / 2;
  for (let i = 0; i <= count; i++) {
    const s = start + i * spacing;
    batch.quad(paint(s - 0.06, -depth / 2), paint(s + 0.06, -depth / 2),
      paint(s + 0.06, depth / 2), paint(s - 0.06, depth / 2), trafficPaint);
  }
  batch.quad(paint(start, -depth / 2 - 0.06), paint(-start, -depth / 2 - 0.06),
    paint(-start, -depth / 2 + 0.06), paint(start, -depth / 2 + 0.06), trafficPaint);
}

// Газон, круглые клумбы с каменным бордюром и цветами, бордюр из валунов вдоль ломаных.
function garden(batch, details, at, { lawn = [], flowers = [], stones = [] }) {
  const grass = color('#5f8840'), leaves = color('#4f7a35'), soil = color('#5b4c37'), stone = color('#c9c6be');
  for (const ring of lawn) drapePolygon(batch, at, ring, grass, 0.12);
  for (const { at: [x, z], diameter, ring = 0.26 } of [].concat(flowers)) {
    const radius = diameter / 2;
    const point = (r, theta, lift) => onTerrain([x + r * Math.cos(theta), 0, z + r * Math.sin(theta)], at, lift);
    const divisions = Math.max(12, Math.round(diameter * 4));
    for (let i = 0; i < divisions; i++) {
      const a = i * Math.PI * 2 / divisions, b = (i + 1) * Math.PI * 2 / divisions;
      batch.face(point(0, 0, 0.2), point(radius - ring, b, 0.2), point(radius - ring, a, 0.2), soil);
      batch.quad(point(radius - ring, a, 0.3), point(radius, a, 0.3), point(radius, b, 0.3), point(radius - ring, b, 0.3), stone);
      batch.quad(point(radius, a, 0.08), point(radius, b, 0.08), point(radius, b, 0.3), point(radius, a, 0.3), stone);
    }
    details.add(point(0, 0, 0), near => {
      const petals = ['#d8485a', '#f0c23a', '#efe8bc', '#c8386a'].map(color);
      const rows = Math.max(1, Math.floor((radius - ring - 0.3) / 0.75));
      for (let row = 0; row < rows; row++) {
        const r = 0.45 + row * 0.75, n = Math.max(5, Math.round(2 * Math.PI * r / 0.42));
        for (let i = 0; i < n; i++) {
          const [east, y, south] = point(r + 0.12 * Math.sin(i * 15), i * Math.PI * 2 / n, 0.2);
          shell(near, east, south, y, y + 0.26, 0.2, 0.14, leaves, 5);
          disc(near, east, south, y + 0.27, 0.11 + 0.03 * Math.sin(i * 1.3), petals[(row + i % 2) % petals.length], 5);
        }
      }
    });
  }
  for (const points of stones) {
    const edge = track(points, at);
    details.add(edge.point(edge.length / 2), near => {
      for (let i = 0.3; i < edge.length; i += 0.85 + 0.25 * Math.abs(Math.sin(7 * i))) {
        const [x, y, z] = onTerrain(edge.point(i, 0.22 * Math.sin(11 * i)), at, 0.02);
        const radius = 0.2 + 0.1 * Math.abs(Math.sin(16 * i)), tone = stone.clone().multiplyScalar(0.9 + 0.13 * Math.cos(3.7 * i));
        shell(near, x, z, y, y + radius * 0.9, radius, radius * 0.62, tone, 6);
        disc(near, x, z, y + radius * 0.9, radius * 0.62, tone, 6);
      }
    });
  }
}

// Отдельно стоящий щит (лицом к смотрящему по angle): доска, надпись по центру.
function signBoard(batch, at, { at: centre, angle, width, height, bottom, text, board = '#f4f4f2', ink = '#d52b25', posts }) {
  const base = at(...centre);
  const P = frame(centre, angle, base);
  if (posts) for (const q of [-width / 2 + 0.25, width / 2 - 0.25]) {
    beam(batch, P(0.06, q, -0.1), P(0.06, q, bottom + 0.1), 0.09, 0.09, color(posts));
  }
  block(batch, P, 0.04, 0, bottom, 0.06, width, height, color(board));
  const unit = Math.min(height * 0.7 / 7, (width - 0.25) / (text.length * 6 - 1));
  wallText(batch, (u, y) => P(-0.005, u, bottom + (height - 7 * unit) / 2 + y), text, unit, color(ink));
}

// Въездной навес КТП (Заводская, 13): плоская кровля на колоннах, фриз с табло 2018 г., знаки «4,5» и «5»,
// откатные ворота, шлагбаум, STOP, стенд. s — по ходу въезда (0 — линия фасада), q — вправо от въезжающего.
function transportPortal(batch, details, collision, at, spec) {
  const { at: centre, angle, depth, clearance, height, roof: [left, right], columns, gate, opening, panel, board } = spec;
  const datum = at(...centre) + 0.2;
  const P = frame(centre, angle, datum);
  const ground = (s, q) => at(...xz(P(s, q))) - datum;
  const width = right - left, mid = (left + right) / 2;
  // фриз может продолжаться за край кровли (по торцу соседнего корпуса): frieze = [q0, q1]
  const [fl, fr] = spec.frieze ?? [left, right], fmid = (fl + fr) / 2;
  const fascia = color('#c9cdd1'), face = color('#eef0ef'), column = color('#a7abae'), soffit = color('#73787a');
  const roofTop = color('#a9aeae'), red = color('#cf3029'), navy = color('#2b5f9e'), dark = color('#2b2d2c');
  // колонны и кровля
  for (const s of [1.0, depth - 0.7]) for (const q of columns) {
    const g = ground(s, q);
    block(batch, P, s, q, g - 0.12, 0.5, 0.5, clearance - g + 0.12, column);
    collision.insert([[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => xz(P(s + u * 0.28, q + v * 0.28)))]);
  }
  block(batch, P, depth / 2, mid, clearance, depth, width, 0.14, soffit);
  block(batch, P, depth / 2, mid, clearance + 0.14, depth - 0.1, width - 0.1, 0.22, roofTop);
  for (const s of [3.5, 7, depth - 3.5]) block(batch, P, s, mid, clearance - 0.3, 0.2, width - 0.2, 0.3, soffit);
  // фриз: фасадный короб, боковые и задний борта
  block(batch, P, -0.15, fmid, clearance - 0.05, 0.55, fr - fl + 0.2, height - clearance + 0.05, fascia);
  for (const q of [left - 0.02, right + 0.02]) block(batch, P, depth / 2, q, clearance - 0.05, depth, 0.2, 1.15, fascia);
  block(batch, P, depth + 0.05, mid, clearance - 0.05, 0.2, width + 0.2, 1.15, fascia);
  const front = (q, y, d = 0) => P(-0.44 - d, q, y);
  batch.quad(front(fl - 0.1, clearance + 0.12), front(fr + 0.1, clearance + 0.12),
    front(fr + 0.1, height - 0.1), front(fl - 0.1, height - 0.1), face);
  // табло 2018 г.: белый щит слева (логотип, «Чусовской металлургический завод»), справа красная надпись
  // The company sign visible in later panoramas cannot be dated to 2007.
  const b1 = board.lines.length ? fl + board.width : fl;
  if (board.lines.length) {
    const b0 = fl + 0.1;
    const top = height - 0.22, bottom = clearance - 0.32;
    block(batch, P, -0.52, (b0 + b1) / 2, bottom - 0.05, 0.12, b1 - b0 + 0.1, top - bottom + 0.1, fascia);
    batch.quad(front(b0, bottom, 0.15), front(b1, bottom, 0.15), front(b1, top, 0.15), front(b0, top, 0.15), color('#f6f7f5'));
    const logo = b0 + 0.85, ly = (bottom + top) / 2, half = Math.min(0.62, (top - bottom) * 0.36);
    batch.quad(front(logo - half, ly - half, 0.17), front(logo + half, ly - half, 0.17),
      front(logo + half, ly + half, 0.17), front(logo - half, ly + half, 0.17), color('#3a86c8'));
    const round = (target, q, y, r, d, fill, sides = 20) => {
      for (let n = 0; n < sides; n++) {
        const a = 2 * Math.PI * n / sides, c = 2 * Math.PI * (n + 1) / sides;
        target.face(front(q, y, d), front(q + r * Math.cos(a), y + r * Math.sin(a), d),
          front(q + r * Math.cos(c), y + r * Math.sin(c), d), fill);
      }
    };
    batch.quad(front(logo - half, ly + half * 0.15, 0.18), front(logo + half, ly - half * 0.75, 0.18),
      front(logo + half, ly - half * 0.35, 0.18), front(logo - half, ly + half * 0.55, 0.18), color('#e9eef3'));
    round(batch, logo, ly, half * 0.46, 0.19, color('#f4f5f4'));
    round(batch, logo, ly, half * 0.27, 0.2, color('#c0503e'));
    const lines = board.lines, textLeft = logo + half + 0.3, room = b1 - 0.2 - textLeft;
    const unit = Math.min((top - bottom - 0.3) / (lines.length * 7 + (lines.length - 1) * 3), room / (Math.max(...lines.map(l => l.length)) * 6 - 1));
    for (const [i, text] of lines.entries()) {
      const w = unit * (text.length * 6 - 1), y = top - 0.15 - (i + 1) * 7 * unit - i * 3 * unit;
      wallText(batch, (u, h) => front(textLeft + w / 2 + u, y + h, 0.18), text, unit, navy);
    }
  }
  const t0 = b1 + 0.4, t1 = fr - 0.3, titleUnit = Math.min(0.11, (t1 - t0) / (board.title.length * 6 - 1));
  wallText(batch, (u, h) => front((t0 + t1) / 2 + u, (clearance + height) / 2 - 3.5 * titleUnit + 0.05 + h, 0.02),
    board.title, titleUnit, red);
  // подвесные знаки «4,5» (габарит) и «5» (скорость)
  for (const [q, text] of board.signs) {
    const y = clearance - 0.78, s = -0.25;
    for (const side of [-1, 1]) beam(batch, P(s, q + side * 0.36, clearance), P(s, q, y + 0.38), 0.035, 0.035, dark);
    const disk = (target, r, d, fill) => {
      for (let n = 0; n < 20; n++) {
        const a = 2 * Math.PI * n / 20, c = 2 * Math.PI * (n + 1) / 20;
        target.face(P(s - d, q, y), P(s - d, q + r * Math.cos(a), y + r * Math.sin(a)),
          P(s - d, q + r * Math.cos(c), y + r * Math.sin(c)), fill);
      }
    };
    disk(batch, 0.37, 0.02, red);
    disk(batch, 0.3, 0.03, face);
    const u = Math.min(0.045, 0.44 / (text.length * 6 - 1));
    wallText(batch, (v, h) => P(s - 0.04, q + v, y - 3.5 * u + h), text, u, dark);
  }
  // откатные ворота (закрыты) и панель справа
  const leaf = (q0, q1, h, withRail) => {
    const s = 0.3, g = Math.max(ground(s, q0), ground(s, q1));
    block(batch, P, s, (q0 + q1) / 2, g + 0.12, 0.07, q1 - q0, h, face);
    for (const y of [g + 0.1, g + h + 0.12]) block(batch, P, s, (q0 + q1) / 2, y - 0.04, 0.11, q1 - q0, 0.08, column);
    for (const q of [q0, q1]) block(batch, P, s, q, g - 0.1, 0.12, 0.12, h + 0.3, column);
    if (withRail) block(batch, P, s - 0.12, (q0 + q1) / 2, g + 0.02, 0.12, q1 - q0, 0.06, dark);
    details.add(P(s, (q0 + q1) / 2), near => {
      const rib = face.clone().multiplyScalar(0.86);
      for (let q = q0 + 0.2; q < q1 - 0.1; q += 0.3) block(near, P, s - 0.05, q, g + 0.16, 0.03, 0.05, h - 0.08, rib);
    });
  };
  leaf(...gate, 2.15, true);
  leaf(...panel, 2.0, false);
  // шлагбаум, STOP, стенд
  const post = opening[1] - 0.35, g = ground(-0.5, post);
  block(batch, P, -0.5, post, g - 0.05, 0.4, 0.4, 1.05, color('#dd6a2a'));
  const armLength = opening[1] - opening[0] - 0.6, pieces = 12;
  for (let i = 0; i < pieces; i++) {
    const q = post - 0.25 - armLength * (i + 0.5) / pieces;
    block(batch, P, -0.5, q, g + 0.9, 0.09, armLength / pieces, 0.09, i % 2 ? face : red);
  }
  signBoard(batch, at, { at: xz(P(-0.42, post + 0.75)), angle, width: 0.62, height: 0.62, bottom: 1.25, text: 'STOP',
    board: '#cf3029', ink: '#f4f4f2', posts: '#8f9496' });
  const stand = panel[1] - 0.72, sg = ground(-0.6, stand);
  for (const q of [stand - 0.62, stand + 0.62]) beam(batch, P(-0.6, q, sg - 0.1), P(-0.6, q, sg + 2.35), 0.08, 0.08, color('#3e4a53'));
  block(batch, P, -0.6, stand, sg + 0.75, 0.07, 1.34, 1.55, color('#6f8f7a'));
  block(batch, P, -0.64, stand, sg + 0.85, 0.02, 1.15, 1.32, color('#d9dbcf'));
}

const busModels = { paz: 'paz3205', liaz: 'liaz5256' };

function worksBus(batch, details, at, { at: [x, z], heading, model, base, stripe }) {
  addVehicle(batch, details, [x, at(x, z) + ASPHALT_LIFT, z], heading, busModels[model] ?? model,
    { paint: base, stripe });
}

function worksCar(batch, details, at, { at: [x, z], heading, color: paint, lift = ASPHALT_LIFT, model }, index) {
  const kind = model ?? ['vaz2107', 'vaz2109', 'vaz2107', 'vaz2109', 'niva'][index % 5];
  const scale = kind === 'niva' ? [1.045, 1, 0.94] : 1;
  addVehicle(batch, details, [x, at(x, z) + lift, z], heading, kind, { paint, scale });
}

// Наружная стальная лестница вдоль стены: от земли к площадке на высоте top.
function outdoorStair(batch, at, { at: [x, z], angle, top, run = 7.5, width = 1.0, color: paint = '#4c4f4c' }) {
  const steel = color(paint), base = at(x, z);
  const P = frame([x, z], angle, base);
  const flights = Math.max(1, Math.round(top / 3.3));
  for (let f = 0; f < flights; f++) {
    const y0 = top * f / flights, y1 = top * (f + 1) / flights, dir = f % 2 ? -1 : 1;
    const s0 = dir > 0 ? 0 : run, s1 = dir > 0 ? run : 0, q = f % 2 ? width + 0.1 : 0;
    for (const side of [q - width / 2, q + width / 2]) {
      beam(batch, P(s0, side, y0), P(s1, side, y1), 0.06, 0.22, steel);
      beam(batch, P(s0, side, y0 + 0.95), P(s1, side, y1 + 0.95), 0.05, 0.05, steel);
    }
    const steps = Math.ceil((y1 - y0) / 0.19);
    for (let k = 0; k < steps; k++) {
      const t = (k + 0.5) / steps;
      block(batch, P, THREE.MathUtils.lerp(s0, s1, t), q, y0 + (y1 - y0) * t - 0.03, 0.26, width, 0.04, steel);
    }
    const landing = dir > 0 ? run + 0.6 : -0.6;
    block(batch, P, landing, width / 2 + 0.05, y1 - 0.08, 1.2, width * 2 + 0.2, 0.08, steel);
    beam(batch, P(landing, -width / 2, -0.1), P(landing, -width / 2, y1), 0.07, 0.07, steel);
    beam(batch, P(landing, width * 1.5 + 0.1, -0.1), P(landing, width * 1.5 + 0.1, y1), 0.07, 0.07, steel);
  }
}

const letterStrokes = {
  'Р': [[[0, 0], [0, 1], [0.58, 1], [0.72, 0.86], [0.72, 0.65], [0.58, 0.53], [0, 0.53]]],
  'М': [[[0, 0], [0, 1], [0.37, 0.43], [0.73, 1], [0.73, 0]]],
  'З': [[[0, 0.85], [0.17, 1], [0.55, 1], [0.72, 0.84], [0.65, 0.64], [0.36, 0.52], [0.64, 0.45], [0.73, 0.23], [0.57, 0], [0.16, 0], [0, 0.12]]],
  'Ж': [[[0, 1], [0.35, 0.51], [0, 0]], [[0.37, 0], [0.37, 1]], [[0.74, 1], [0.39, 0.51], [0.74, 0]]],
  'Б': [[[0.68, 1], [0, 1], [0, 0], [0.54, 0], [0.72, 0.15], [0.72, 0.37], [0.55, 0.51], [0, 0.51]]],
  'К': [[[0, 0], [0, 1]], [[0.71, 1], [0.03, 0.47], [0.73, 0]]],
  'А': [[[0, 0], [0.36, 1], [0.73, 0]], [[0.15, 0.41], [0.58, 0.41]]],
  'О': [[[0.2, 0], [0, 0.19], [0, 0.81], [0.2, 1], [0.53, 1], [0.73, 0.81], [0.73, 0.19], [0.53, 0], [0.2, 0]]],
  'У': [[[0, 1], [0.37, 0.37]], [[0.73, 1], [0.25, 0], [0.09, 0]]],
  'Л': [[[0, 0], [0.25, 1], [0.72, 1], [0.72, 0]]],
  'Э': [[[0, 0.16], [0.18, 0], [0.53, 0], [0.73, 0.19], [0.73, 0.81], [0.53, 1], [0.18, 1], [0, 0.83]], [[0.27, 0.51], [0.73, 0.51]]],
  'Н': [[[0, 0], [0, 1]], [[0, 0.51], [0.72, 0.51]], [[0.72, 0], [0.72, 1]]],
  'Е': [[[0.73, 0], [0, 0], [0, 1], [0.73, 1]], [[0, 0.52], [0.62, 0.52]]],
  'Г': [[[0, 0], [0, 1], [0.73, 1]]],
  'С': [[[0.73, 0.83], [0.55, 1], [0.18, 1], [0, 0.82], [0, 0.18], [0.18, 0], [0.55, 0], [0.73, 0.17]]],
  'В': [[[0, 0], [0, 1], [0.55, 1], [0.71, 0.85], [0.71, 0.65], [0.55, 0.51], [0, 0.51]],
    [[0.55, 0.51], [0.74, 0.37], [0.74, 0.15], [0.55, 0], [0, 0]]],
  'И': [[[0, 1], [0, 0], [0.73, 1], [0.73, 0]]],
  '-': [[[0.14, 0.49], [0.63, 0.49]]],
  '5': [[[0.71, 1], [0.07, 1], [0, 0.53], [0.55, 0.54], [0.72, 0.38], [0.72, 0.19], [0.57, 0], [0.16, 0], [0, 0.13]]],
};

function steelEntrance(batch, details, at, spec) {
  const { at: centre, angle, width, height, text } = spec;
  const metal = color(spec.steel), trim = color('#5a6551'), agedWood = color('#79756b');
  const P = frame(centre, angle, at(...centre)), L = width / 2;
  const frameHeight = height - 0.74;
  for (const s of [-L, L]) {
    const foot = onTerrain(P(s, 0), at, -0.06);
    beam(batch, foot, P(s, 0, frameHeight), 0.31, 0.34, metal);
    for (const q of [-0.20, 0.20]) {
      beam(batch, onTerrain(P(s, q), at), P(s, q, frameHeight), 0.43, 0.065, trim);
    }
  }
  beam(batch, P(-L - 0.23, 0, frameHeight), P(L + 0.23, 0, frameHeight), 0.39, 0.32, metal);
  truss(batch, P(-L - 0.12, 0, height - 0.36), P(L + 0.12, 0, height - 0.36), 0.31, 0.61, trim, 1.19, 0.085);
  const boardWidth = 6.8, boardBottom = height - 0.95;
  block(batch, P, 0, -0.25, boardBottom, boardWidth, 0.13, 0.98, color('#24476b'));
  const paint = color('#e6e4d6');
  const badge = (angle, r) => P(2.84 + Math.cos(angle) * r, -0.326, boardBottom + 0.48 + Math.sin(angle) * r);
  for (let i = 0; i < 18; i++) {
    const a = i * Math.PI / 9, b = (i + 1) * Math.PI / 9;
    batch.quad(badge(a, 0.315), badge(b, 0.315), badge(b, 0.251), badge(a, 0.251), paint);
  }
  for (const h of [0.37, 0.48, 0.59]) {
    beam(batch, P(2.70, -0.327, boardBottom + h), P(2.97, -0.327, boardBottom + h + 0.03), 0.012, 0.037, paint);
  }
  for (const [line, middle, bottom, size, advance] of [
    ['ЗАО', 0.32, boardBottom + 0.665, 0.19, 0.26],
    [text, 0.32, boardBottom + 0.204, 0.37, 0.318],
  ]) {
    for (const [i, letter] of Array.from(line).entries()) {
      const s = middle + (i - (line.length - 1) / 2) * advance;
      const point = ([x, y]) => P(-s - (x - 0.365) * size, -0.325, bottom + y * size);
      for (const stroke of letterStrokes[letter]) {
        for (let j = 1; j < stroke.length; j++) {
          beam(batch, point(stroke[j - 1]), point(stroke[j]), 0.014, size * 0.145, paint);
        }
      }
    }
  }
  const shutterWidth = 3.65, shutter = -L - shutterWidth / 2 + 0.68;
  const shutterBottom = at(...xz(P(shutter, 0.31))) - at(...centre) + 0.12;
  const shutterHeight = frameHeight - shutterBottom - 0.31;
  block(batch, P, shutter, 0.31, shutterBottom, shutterWidth, 0.14, shutterHeight, agedWood);
  for (const h of [0.10, 0.67, 2.86, shutterHeight - 0.07]) {
    block(batch, P, shutter, 0.21, shutterBottom + h, shutterWidth + 0.13, 0.11, 0.095, metal);
  }
  details.add(P(shutter, 0), near => {
    for (let s = -shutterWidth / 2 + 0.14; s < shutterWidth / 2; s += 0.165) {
      const tint = agedWood.clone().multiplyScalar(0.91 + 0.1 * Math.cos(s * 22));
      block(near, P, shutter + s, 0.221, shutterBottom + 0.04, 0.138, 0.037, shutterHeight - 0.08, tint);
    }
  });
}

function entrance(batch, details, at, spec) {
  if (spec.style === 'steelPortal') return steelEntrance(batch, details, at, spec);
  const { at: centre, angle, width, text } = spec;
  const masonry = color(spec.wall), metal = color(spec.steel);
  const P = frame(centre, angle, at(...centre));
  const L = width / 2, portal = 3.95, arch = s => portal + 0.54 * (1 - (s / L) ** 2);
  for (const s of [-L, L]) {
    const ground = at(...xz(P(s, 0))) - at(...centre);
    block(batch, P, s, 0, ground - 0.07, 0.93, 0.91, 0.61, concrete);
    block(batch, P, s, 0, ground + 0.48, 0.69, 0.72, portal - ground - 0.39, masonry);
    block(batch, P, s, 0, portal - 0.06, 0.87, 0.86, 0.18, masonry);
    const end = s - Math.sign(s) * (L - 0.45) * 0.65;
    for (const h of [0.34, 1.97]) beam(batch, P(s, 0.2, h), P(end, 2.8, h), 0.10, 0.10, metal);
    beam(batch, P(end, 2.8, 0.28), P(end, 2.8, 2.01), 0.10, 0.10, metal);
  }
  for (let k = 0; k < 8; k++) {
    const a = L * (k / 4 - 1), b = a + L / 4;
    for (const h of [0, -0.36]) beam(batch, P(a, 0, arch(a) + h), P(b, 0, arch(b) + h), 0.105, 0.09, metal);
    beam(batch, P(a, 0, arch(a)), P(b, 0, arch(b) - 0.36), 0.058, 0.058, metal);
  }
  const ink = color('#e2d7b4'), letterHeight = 0.59, stride = 0.61;
  for (const [i, letter] of Array.from(text).entries()) {
    const s = (i - (text.length - 1) / 2) * stride;
    const point = ([x, y]) => P(-s - (x - 0.36) * letterHeight, -0.12, arch(s) - 0.53 + y * letterHeight);
    for (const stroke of letterStrokes[letter]) {
      for (let j = 1; j < stroke.length; j++) beam(batch, point(stroke[j - 1]), point(stroke[j]), 0.072, 0.061, ink);
    }
  }
  const wicket = L + 2.3;
  block(batch, P, wicket, 0.59, 2.32, 2.75, 2.17, 0.14, metal);
  for (const shift of [-1.02, 1.02]) {
    beam(batch, P(wicket + shift, 0.21, 0), P(wicket + shift, 0.21, 2.35), 0.12, 0.12, metal);
  }
  details.add(P(0, 0), near => {
    for (const side of [-1, 1]) {
      for (let i = 1; i < 12; i++) {
        const t = i / 12;
        const s = side * (L - (L - 0.45) * 0.65 * t);
        beam(near, P(s, 0.2 + 2.6 * t, 0.28), P(s, 0.2 + 2.6 * t, 2.02), 0.064, 0.064, metal);
      }
    }
    for (const s of [wicket - 0.65, wicket + 0.7]) {
      block(near, P, s, 0.5, 2.13, 0.24, 0.28, 0.14, concreteLight);
    }
  });
}

function crane(batch, surfaces, details, at, spec) {
  const { at: centre, angle, span, height, runway, travel, trolley, bridge } = spec;
  const fill = color(spec.color), y = at(...centre) + 0.08, L = span / 2;
  const P = frame(centre, angle, y);
  const H = height - 0.89;
  const legBase = (s, q) => onTerrain(P(s, q), at, 0.21);
  for (const q of [-L, L]) {
    if (bridge) {
      const runwayTop = H - 1.28;
      beam(batch, P(-runway / 2, q, runwayTop), P(runway / 2, q, runwayTop), 0.65, 0.62, rust);
      beam(batch, P(-runway / 2, q, runwayTop + 0.38), P(runway / 2, q, runwayTop + 0.38), 0.23, 0.15, steel);
      const bays = Math.ceil(runway / (spec.columnBay ?? 12));
      for (let i = 0; i <= bays; i++) {
        const s = runway * (i / bays - 0.5), base = legBase(s, q);
        beam(batch, base, P(s, q, runwayTop - 0.2), 0.67, 0.79, concreteLight);
        beam(batch, legBase(s - 0.6, q), legBase(s + 0.6, q), 1.38, 0.51, concrete);
        beam(batch, P(s, q, runwayTop - 1.37), P(s - 1.1, q, runwayTop - 0.15), 0.29, 0.31, rust);
      }
    } else {
      road(surfaces, at, { points: [xz(P(-runway / 2, q)), xz(P(runway / 2, q))], width: 0.92 }, concrete);
      const line = track([xz(P(-runway / 2, q)), xz(P(runway / 2, q))], at);
      for (let s = 0; s < line.length; s += 3.6) {
        beam(batch, line.point(s, 0, -0.04), line.point(Math.min(s + 3.6, line.length), 0, -0.04), 0.15, 0.12, steel);
      }
      const top = P(travel, q, H - 0.42);
      const shift = q < 0 ? 2.0 : 1.48;
      for (const ds of [-shift, shift]) {
        const foot = legBase(travel + ds, q);
        beam(batch, foot, top, q < 0 ? 0.42 : 0.34, 0.45, fill);
        block(batch, P, travel + ds, q, foot[1] - y - 0.08, 1.18, 0.57, 0.37, steel);
      }
      details.add(top, near => {
        for (let i = 1; i <= 5; i++) {
          const t = i / 6, lower = (H - 0.62) * t, reach = shift * (1 - t);
          beam(near, P(travel - reach, q, lower), P(travel + reach, q, lower + 0.71), 0.1, 0.12, steel);
        }
        const ladder = travel - shift + 0.17;
        for (let h = 0.52; h < H - 0.25; h += 0.34) {
          const s = THREE.MathUtils.lerp(ladder, travel - 0.15, h / H);
          beam(near, P(s, q + 0.31, h), P(s, q + 0.61, h), 0.061, 0.061, steel);
        }
      });
    }
  }
  const extra = bridge ? 0.94 : 2.22;
  truss(batch, P(travel, -L - extra, H), P(travel, L + extra, H), bridge ? 1.27 : 1.59, 1.63, fill, 2.3, 0.16);
  block(batch, P, travel, trolley, H + 0.73, 1.63, 1.95, 0.47, steel);
  block(batch, P, travel + 0.65, -L + 1.35, H - 2.35, 1.78, 1.66, 1.58, fill);
  block(batch, P, travel + 0.65, -L + 1.35, H - 1.24, 1.84, 1.75, 0.31, glass);
  details.add(P(travel, 0), near => {
    for (const ds of [-0.31, 0.31]) {
      beam(near, P(travel + ds, trolley, H + 0.5), P(travel + ds, trolley, H - 3.05), 0.044, 0.044, dark);
    }
    block(near, P, travel, trolley, H - 3.25, 0.79, 0.74, 0.28, rust);
    pipe(near, [P(travel, trolley, H - 3.2), P(travel, trolley, H - 3.65),
      P(travel, trolley + 0.29, H - 3.71), P(travel, trolley + 0.39, H - 3.42)], 0.078, steel, 5);
  });
}

export function gantryCrane(batch, surfaces, details, at, spec) {
  const { at: centre, angle, span, underside, top, cantilevers, rails } = spec;
  const metal = color(spec.color), bracing = metal.clone().lerp(rust, 0.32);
  const P = frame(centre, angle, at(...centre));
  const x0 = -span / 2 - cantilevers[0], x1 = span / 2 + cantilevers[1];
  const middle = (underside + top) / 2, bayHeight = top - underside - 0.16;
  const inset = 2.1;
  truss(batch, P(x0 + inset, 0, middle), P(x1 - inset, 0, middle), 2.36, bayHeight, metal, 2.75, 0.16);
  for (const [end, sign] of [[x0, 1], [x1, -1]]) {
    const limb = end + sign * inset;
    for (const q of [-1.18, 1.18]) {
      beam(batch, P(end, q, underside + 0.08), P(limb, q, underside + 0.08), 0.16, 0.16, metal);
      beam(batch, P(end, q, underside + 0.08), P(limb, q, top - 0.08), 0.135, 0.151, metal);
    }
    beam(batch, P(end, -1.18, underside + 0.08), P(end, 1.18, underside + 0.08), 0.12, 0.14, metal);
  }
  for (const [index, [start, end]] of rails.entries()) {
    const side = index === 0 ? -1 : 1, peak = P(side * span / 2, 0, underside);
    const dx = end[0] - start[0], dz = end[1] - start[1], run = Math.hypot(dx, dz);
    const rail = (s, lift = 0.24) => {
      const x = start[0] + dx * s / run, z = start[1] + dz * s / run;
      return [x, at(x, z) + lift, z];
    };
    road(surfaces, at, { points: [xz(rail(-3.6)), end], width: 0.76 }, concrete);
    for (let s = -3.6; s < run; s += 2.4) {
      beam(batch, rail(s), rail(Math.min(s + 2.4, run)), 0.13, 0.125, metal);
    }
    if (side > 0) {
      const leg = (s, t, offset) => {
        const foot = rail(s);
        return [THREE.MathUtils.lerp(foot[0], peak[0], t) + offset,
          THREE.MathUtils.lerp(foot[1], peak[1], t), THREE.MathUtils.lerp(foot[2], peak[2], t)];
      };
      for (const offset of [-0.52, 0.52]) {
        for (const s of [-2.8, 2.8]) beam(batch, leg(s, 0, offset), leg(s * 0.2, 1, offset), 0.21, 0.24, metal);
        for (let i = 1; i <= 4; i++) {
          beam(batch, leg(-2.8 + i * 0.43, i / 5, offset),
            leg(2.8 - (i - 1) * 0.43, (i - 1) / 5, offset), 0.115, 0.12, bracing);
        }
      }
      for (const s of [-2.8, 2.8]) beam(batch, rail(s - 0.62, 0.39), rail(s + 0.62, 0.39), 0.73, 0.42, metal);
    } else {
      truss(batch, rail(0, 0.28), peak, 1.33, 1.29, metal, 2.1, 0.14);
      beam(batch, rail(-1.23, 0.37), rail(1.23, 0.37), 1.25, 0.51, metal);
      const cab = -span / 2 + 1.76;
      block(batch, P, cab, -1.03, underside - 2.72, 2.0, 1.86, 1.80, bracing);
      block(batch, P, cab, -1.03, underside - 1.67, 2.035, 1.895, 0.65, glass);
      block(batch, P, cab, -1.03, underside - 0.93, 2.20, 2.02, 0.11, metal);
      block(batch, P, cab, -1.06, underside - 2.87, 2.46, 2.35, 0.18, steel);
      details.add(peak, near => {
        for (const s of [-span / 2 - 0.48, -span / 2 - 0.99]) {
          beam(near, onTerrain(P(s, -0.74), at, 0.32), P(s, -0.74, underside), 0.048, 0.048, metal);
        }
        for (let h = 0.48; h < underside; h += 0.34) {
          beam(near, P(-span / 2 - 0.98, -0.74, h), P(-span / 2 - 0.48, -0.74, h), 0.047, 0.047, steel);
        }
        railing(near, [P(cab - 1.3, -2.04, underside - 2.71), P(cab + 1.16, -2.04, underside - 2.71)], steel);
      });
    }
  }
  const s = spec.trolley;
  block(batch, P, s, 0, underside - 0.32, 1.81, 1.73, 0.54, bracing);
  details.add(P(s, 0), near => {
    for (const q of [-0.26, 0.26]) beam(near, P(s, q, underside), P(s, q, underside - 4.08), 0.039, 0.039, metal);
    block(near, P, s, 0, underside - 4.32, 0.49, 0.65, 0.32, bracing);
    pipe(near, [P(s, 0, underside - 4.25), P(s, 0, underside - 4.68),
      P(s, 0.22, underside - 4.76), P(s, 0.34, underside - 4.55)], 0.066, steel, 5);
  });
}

function coveredRamp(batch, surfaces, at, { at: centre, angle, size: [length, width], height, clearance }) {
  const P = frame(centre, angle, at(...centre)), L = length / 2, roof = 7.2, Q = width / 2;
  const elevation = (s, q = 0) => {
    const end = at(...xz(P(Math.sign(s) * L, q))) - at(...centre) + 0.05;
    const t = Math.max(0, (Math.abs(s) - roof) / (L - roof));
    return THREE.MathUtils.lerp(height, end, t);
  };
  const ramp = (s, q, h = 0) => P(s, q, elevation(s, q) + h);
  const stations = [-L, -10.5, -roof, roof, 10.5, L];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    surfaces.quad(ramp(a, -Q), ramp(b, -Q), ramp(b, Q), ramp(a, Q), slab);
    for (const q of [-Q, Q]) {
      batch.quad(onTerrain(P(a, q), at, -0.16), onTerrain(P(b, q), at, -0.16),
        ramp(b, q), ramp(a, q), concrete);
      beam(batch, ramp(a, q, 0.14), ramp(b, q, 0.14), 0.20, 0.23, concreteLight);
    }
  }
  for (const q of [-Q, Q]) {
    beam(batch, ramp(-roof, q, clearance / 2), ramp(roof, q, clearance / 2), 0.24, clearance, concrete);
    for (const s of [-roof, -roof / 2, 0, roof / 2, roof]) {
      beam(batch, ramp(s, q), ramp(s, q, clearance + 0.18), 0.43, 0.43, concreteLight);
    }
  }
  for (const s of [-roof, roof]) beam(batch, ramp(s, -Q - 0.17, clearance), ramp(s, Q + 0.17, clearance), 0.40, 0.45, concreteLight);
  beam(batch, ramp(-roof - 0.22, 0, clearance + 0.12), ramp(roof + 0.22, 0, clearance + 0.12), width + 0.57, 0.26, color('#74716a'));
  const [u, , v] = P(1, 0).map((t, i) => t - P(0, 0)[i]);
  return (x, z) => {
    const dx = x - centre[0], dz = z - centre[1];
    const s = dx * u + dz * v, q = dz * u - dx * v;
    if (Math.abs(s) <= L && Math.abs(q) <= Q - 0.21) return at(...centre) + elevation(s, q);
  };
}

function panelTruck(batch, details, at, { at: [x, z], angle, model = 'panelTruck' }) {
  addVehicle(batch, details, [x, at(x, z), z], angle, model, { paint: '#6c8188', body: slab });
}

const tractorModels = { 'T-100': 't100', 'TDT-55': 'tdt55', 'T-130': 't130', 'MTZ-80': 'mtz80' };

function tractor(batch, details, at, { at: [x, z], angle, color: paint, type, model }) {
  addVehicle(batch, details, [x, at(x, z) + 0.10, z], angle, model ?? tractorModels[type], { paint });
}

function partsYard(batch, details, at, spec) {
  const F = frame(spec.at, spec.angle);
  for (let i = 0; i < 7; i++) {
    const s = (i % 4 - 1.5) * 3.5, q = (i < 4 ? -1.8 : 1.5);
    const ground = Math.min(at(...xz(F(s - 1.4, q))), at(...xz(F(s + 1.4, q))));
    const P = frame(xz(F(s, q)), spec.angle, ground + 0.09);
    for (const side of [-0.64, 0.64]) block(batch, P, 0, side, 0.02, 2.68, 0.19, 0.18, wood);
    block(batch, P, 0, 0, 0.16, 2.8, 1.78, 0.14, wood);
    block(batch, P, 0, 0, 0.30, 2.02, 1.20, 0.42, i % 2 ? steel : rust);
    details.add(P(0, 0), near => {
      pipe(near, [P(-0.7, 0, 0.75), P(0.7, 0, 0.75)], 0.30, steel, 10, true);
      for (const d of [-0.63, 0.60]) block(near, P, d, 0, 0.62, 0.22, 1.22, 0.52, dark);
    });
  }
}

export function pile(batch, at, { at: centre, angle, size: [length, width, height], color: fill }) {
  const P = frame(centre, angle);
  const stone = color(fill), count = 12, rings = [];
  for (const [fraction, rise] of [[1, 0.06], [0.54, height * 0.62], [0.22, height * 0.94]]) {
    rings.push(Array.from({ length: count }, (_, i) => {
      const t = 2 * Math.PI * i / count;
      const uneven = 0.86 + (i * 31 % 11) * 0.023;
      return onTerrain(P(Math.cos(t) * fraction * length * 0.5 * uneven,
        Math.sin(t) * fraction * width * 0.5 * uneven), at, rise * uneven);
    }));
  }
  const top = onTerrain(P(1.1, -0.46), at, height);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const tone = stone.clone().multiplyScalar(0.87 + (i * 73 % 13) * 0.017);
    batch.quad(rings[0][i], rings[0][j], rings[1][j], rings[1][i], tone);
    batch.quad(rings[1][i], rings[1][j], rings[2][j], rings[2][i], tone);
    batch.face(rings[2][i], rings[2][j], top, tone);
  }
}

function mixing(batch, details, at, spec) {
  const metal = color('#84857a'), cap = color('#9d9b8a');
  const crown = [];
  for (const [i, [x, z]] of spec.silos.entries()) {
    const base = at(x, z), r = 2.18, top = base + 14.7 + (i % 2) * 0.85;
    const P = frame([x, z], 152, base);
    shell(batch, x, z, base + 3.1, base + 5.7, 0.52, r, metal);
    shell(batch, x, z, base + 5.7, top - 0.75, r, r, metal);
    shell(batch, x, z, top - 0.75, top, r + 0.06, 0.61, cap);
    disc(batch, x, z, top, 0.61, cap);
    for (const [s, q] of [[1.22, 1.20], [1.22, -1.20], [-1.22, -1.20], [-1.22, 1.20]]) {
      beam(batch, P(s, q, -0.17), P(s, q, 6.15), 0.24, 0.29, steel);
      beam(batch, P(s, q, 1.1), P(-s, q, 4.95), 0.09, 0.09, steel);
    }
    crown.push([x, top + 0.45, z]);
    details.add(P(0, 0), near => {
      for (let h = 6.2; h < top - base - 1; h += 1.7) shell(near, x, z, base + h, base + h + 0.064, r + 0.047, r + 0.047, cap, 14);
      pipe(near, [P(-1.69, 2.7, 0.96), P(-1.69, 2.7, -0.15 + top - base), P(0, 0.47, top - base + 0.48)], 0.12, steel, 6);
      railing(near, [P(-1.2, -1, top - base - 0.24), P(1.4, -1, top - base - 0.24)], steel);
    });
  }
  if (spec.transfer) {
    for (let i = 1; i < crown.length; i++) beam(batch, crown[i - 1], crown[i], 1.04, 0.22, steel);
    const [from, to] = spec.transfer.map(([x, z, height]) => [x, at(x, z) + height, z]);
    beam(batch, [from[0], from[1] + 1.08, from[2]], crown[0], 0.74, 0.21, steel);
    beam(batch, from, to, 1.65, 1.84, metal);
  }
  for (const p of spec.piles) pile(batch, at, p);
  if (!spec.gallery) return;
  const [a, b] = spec.gallery.map(([x, z, h]) => [x, at(x, z) + h, z]);
  const gallery = color('#7e8072');
  beam(batch, a, b, 2.92, 2.1, gallery);
  const point = t => a.map((v, i) => THREE.MathUtils.lerp(v, b[i], t));
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz);
  const flank = (p, s, h) => [p[0] - dz / l * s, p[1] + h, p[2] + dx / l * s];
  for (const side of [-1, 1]) {
    beam(batch, flank(a, side * 1.48, -0.66), flank(b, side * 1.48, -0.66), 0.14, 0.19, steel);
    details.add(point(0.5), near => {
      for (let s = 3.2; s < l - 2.5; s += 3.4) {
        const p = point(s / l);
        beam(near, flank(p, side * 1.47, -0.72), flank(p, side * 1.47, 0.92), 0.12, 0.12, steel);
      }
    });
  }
  for (const t of [0.15, 0.49, 0.76]) {
    const top = point(t);
    const left = flank(top, -1.12, -0.8), right = flank(top, 1.12, -0.8);
    const feet = [onTerrain(flank(top, -1.47, 0), at), onTerrain(flank(top, 1.47, 0), at)];
    beam(batch, feet[0], left, 0.26, 0.36, steel);
    beam(batch, feet[1], right, 0.26, 0.36, steel);
    beam(batch, feet[0], right, 0.12, 0.12, steel);
  }
  const feed = frame(spec.feed, 88, at(...spec.feed) + 0.09);
  block(batch, feed, 0, 0, 0, 7.8, 4.45, 1.22, concrete);
  block(batch, feed, 0.62, 0, 1.25, 5.25, 3.40, 1.1, rust);
  block(batch, feed, 1.51, 0, 2.29, 3.04, 2.86, 0.32, steel);
}

function lowPipe(batch, at, { points, height, radius }) {
  const line = track(points, at);
  const top = (s) => line.point(s, 0, height - 0.3);
  const steps = Math.ceil(line.length / 3);
  const route = Array.from({ length: steps + 1 }, (_, i) => top(i / steps * line.length));
  pipe(batch, route, radius, rust, 8);
  for (let i = 0; i <= steps; i += 2) {
    beam(batch, onTerrain(route[i], at, -0.12), route[i], 0.18, 0.24, steel);
  }
}

function concreteProducts(batch, details, at, { at: centre, angle, rows }) {
  const F = frame(centre, angle);
  for (const [i, [s, q, type, number]] of rows.entries()) {
    const xz0 = xz(F(s, q)), P = frame(xz0, angle, at(...xz0) + 0.11);
    if (type === 'panels') {
      for (const end of [-2.4, 2.4]) {
        block(batch, P, end, 0, 0, 0.23, 3.7, 0.18, rust);
        beam(batch, P(end, -1.63, 0.15), P(end, -1.19, 2.31), 0.105, 0.12, steel);
        beam(batch, P(end, 1.63, 0.15), P(end, 1.19, 2.31), 0.105, 0.12, steel);
      }
      for (let k = 0; k < number; k++) {
        const across = (k - (number - 1) / 2) * 0.43;
        const tone = concreteLight.clone().multiplyScalar(0.92 + (k * 7 % 11) * 0.018);
        if (k % 3 === 1) {
          block(batch, P, 0, across, 0.14, 5.35, 0.22, 0.92, tone);
          block(batch, P, 0, across, 2.23, 5.35, 0.22, 0.55, tone);
          for (const end of [-1.72, 1.72]) block(batch, P, end, across, 1.06, 1.91, 0.22, 1.17, tone);
        } else block(batch, P, 0, across, 0.14, 5.35, 0.21, 2.63, tone);
        details.add(P(0, across), near => {
          for (const end of [-1.6, 1.6]) {
            beam(near, P(end - 0.13, across, 2.74), P(end + 0.13, across, 2.88), 0.055, 0.049, steel);
          }
        });
      }
    } else if (type === 'slabs') {
      for (let k = 0; k < number; k++) {
        const y = k * 0.26;
        block(batch, P, 0, 0, y + 0.06, 5.65 + (i % 2) * 0.55, 2.22, 0.205, k % 3 === 0 ? concreteLight : slab);
        details.add(P(0, 0), near => {
          for (const end of [-2.31, 2.31]) block(near, P, end, 0, y + 0.025, 0.21, 2.40, 0.04, wood);
        });
      }
    } else {
      for (let k = 0; k < number; k++) {
        block(batch, P, (k % 3 - 1) * 1.59, Math.floor(k / 6) * 1.2,
          Math.floor(k % 6 / 3) * 0.59 + 0.04, 1.47, 1.12, 0.55, k % 3 === 1 ? concreteLight : slab);
      }
    }
  }
}

function curing(batch, details, at, spec) {
  const F = frame(spec.at, spec.angle);
  const feed = [onTerrain(F(-8.5, 4.25), at, 0.34), onTerrain(F(8.4, 4.25), at, 0.34)];
  pipe(batch, feed, 0.155, rust, 8);
  for (let i = 0; i < 4; i++) {
    const p = xz(F((i - 1.5) * 4.4, 0)), P = frame(p, spec.angle, at(...p) + 0.08);
    for (const q of [-3.57, 3.57]) block(batch, P, 0, q, 0, 3.65, 0.32, 0.79, concreteLight);
    for (const s of [-1.69, 1.69]) block(batch, P, s, 0, 0, 0.27, 7.2, 0.81, concreteLight);
    block(batch, P, 0, 0, 0.07, 3.45, 7.05, 0.27, dark);
    const slide = i === 2 ? -0.8 : 0;
    block(batch, P, 0, slide, 0.81, 3.82, 7.5, 0.18, color(i % 2 ? '#80746a' : '#72736a'));
    for (const q of [-2.46, 0, 2.46]) block(batch, P, 0, q + slide, 0.98, 3.76, 0.12, 0.13, steel);
    details.add(P(0, 0), near => {
      for (const q of [-2.61, 2.61]) {
        pipe(near, [P(-0.3, q + slide, 1.03), P(-0.3, q + slide, 1.34), P(0.21, q + slide, 1.34), P(0.21, q + slide, 1.03)],
          0.055, steel, 5);
      }
      pipe(near, [P(1.1, 3.57, 0.5), P(1.1, 4.25, 0.67), onTerrain(P(1.1, 4.25), at, 0.34)], 0.11, rust, 6);
    });
  }
}

function railway(batch, ground, details, at, spec) {
  road(ground, at, { points: spec.points, width: 2.63 }, color('#6f6c63'));
  const line = track(spec.points, at);
  const n = Math.ceil(line.length / 72);
  for (let i = 0; i < n; i++) {
    const start = line.length * i / n, length = line.length / n;
    details.add(line.point(start + length / 2), near => {
      laidTrack(near, { length, point: (s, q, h) => line.point(start + s, q, h) }, false);
    });
  }
  const gondolas = { vehicles: ['gondola', 'gondola'] };
  const centre = line.project(spec.gondolas).s;
  train(batch, line, gondolas, centre, 'body');
  details.add(line.point(centre), near => train(near, line, gondolas, centre, 'wheels'));
  const wheelsets = { vehicles: ['gondola'] };
  for (const [i, point] of spec.flats.entries()) {
    const s = line.project(point).s, a = line.point(s - 3.844), b = line.point(s + 3.844);
    const angle = THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], a[2] - b[2]));
    const P = frame(xz(line.point(s)), angle, (a[1] + b[1]) / 2, (b[1] - a[1]) / 7.688);
    block(batch, P, 0, 0, 0.66, 12.4, 2.92, 0.30, rust);
    block(batch, P, 0, 0, 0.96, 12.1, 2.73, 0.11, wood);
    for (const end of [-1, 1]) {
      block(batch, P, end * 3.84, 0, 0.31, 2.09, 2.03, 0.37, dark);
      block(batch, P, end * 6.34, 0, 0.56, 0.54, 0.51, 0.28, steel);
      for (let layer = 0; layer < 5; layer++) {
        block(batch, P, end * 2.88, 0, 1.12 + layer * 0.245, i ? 4.89 : 5.11, 2.35, 0.20, layer % 2 ? concreteLight : slab);
      }
    }
    details.add(P(0, 0), near => {
      train(near, line, wheelsets, s, 'wheels');
      for (const end of [-5.25, -0.47, 0.48, 5.25]) {
        for (const q of [-1.4, 1.4]) beam(near, P(end, q, 0.82), P(end, q, 2.29), 0.12, 0.13, steel);
      }
    });
  }
}

export function worksMesh(ground, scene, { Triangles, collision }) {
  const material = worksMaterial;
  const at = (x, z) => ground.heightAt(x, z);
  const groups = new THREE.Group();
  groups.name = 'РМЗ, ЖБК-5, АТЦ и КамГЭС, 16';
  scene.add(groups);
  const updates = [];
  let rampHeight;
  for (const site of layout.sites) {
    const group = new THREE.Group(), near = new THREE.Group();
    group.name = site.name;
    near.name = 'Ближние детали';
    groups.add(group);
    group.add(near);
    const details = hallDetails(Triangles, near, material);
    const fixed = new Triangles(), surfaces = new Triangles();
    for (const spec of site.buildings) hall(fixed, details, collision, at, spec);
    for (const spec of site.pads) pad(surfaces, at, spec);
    for (const spec of site.drives) road(surfaces, at, spec);
    for (const spec of site.marks ?? []) parkingMarks(surfaces, at, spec);
    for (const spec of site.gardens ?? []) garden(surfaces, details, at, spec);
    for (const spec of site.fences) fence(fixed, details, at, spec);
    for (const spec of site.gates ?? []) slidingGate(fixed, details, at, spec);
    for (const spec of site.portals ?? []) transportPortal(fixed, details, collision, at, spec);
    for (const spec of site.boards ?? []) signBoard(fixed, at, spec);
    for (const spec of site.stairs ?? []) outdoorStair(fixed, at, spec);
    if (site.entrance) entrance(fixed, details, at, site.entrance);
    for (const spec of site.chimneys) chimney(fixed, spec, at(spec.x, spec.z) - 0.2);
    for (const spec of site.cranes) crane(fixed, surfaces, details, at, spec);
    if (site.gantry) gantryCrane(fixed, surfaces, details, at, site.gantry);
    if (site.coveredRamp) rampHeight = coveredRamp(fixed, surfaces, at, site.coveredRamp);
    if (site.panelTruck) panelTruck(fixed, details, at, site.panelTruck);
    for (const vehicle of site.trucks ?? []) {
      dumpTruck(fixed, at, vehicle.at, vehicle.heading, color(vehicle.color), 1,
        vehicle.cargo ? color(vehicle.cargo) : null, vehicle.livery, details);
    }
    for (const spec of site.buses ?? []) worksBus(fixed, details, at, spec);
    for (const [index, spec] of (site.cars ?? []).entries()) worksCar(fixed, details, at, spec, index);
    if (site.lowPipe) lowPipe(fixed, at, site.lowPipe);
    for (const spec of site.tractors ?? []) tractor(fixed, details, at, spec);
    for (const spec of site.partsYards ?? []) partsYard(fixed, details, at, spec);
    if (site.mixing) mixing(fixed, details, at, site.mixing);
    if (site.curing) curing(fixed, details, at, site.curing);
    if (site.stockyard) concreteProducts(fixed, details, at, site.stockyard);
    if (site.rail) railway(fixed, surfaces, details, at, site.rail);
    const solid = fixed.mesh(material), paving = surfaces.mesh(material);
    solid.name = 'Корпуса и оборудование';
    paving.name = 'Дворы и проезды';
    solid.castShadow = true;
    group.add(solid, paving);
    updates.push(details.update);
  }
  return {
    update(x, z) {
      for (const update of updates) update(x, z);
    },
    heightAt: rampHeight,
  };
}
