import { stackSkin } from './plant_workshops.js';
import { workshopYards, stackGroup } from './plant_yards.js';
import { worksMaterial } from './plant_finish.js';
// Чусовской металлургический завод с действующими домнами (~2005–2014).
// Объекты из tools/plant.json. Размеры в метрах, x на восток, z на юг.
// Необязательные поля:
//   stoves[].group — общий идентификатор ряда кауперов (строка или число).
//   halls[].roof: "shed" — односкатная (высокий карниз справа по angle), "hip" — вальмовая.
//     rise задаёт подъём от нижнего карниза до верхней точки кровли.
//   chimneys[].hoops — бандажи кирпичной трубы: true (шаг 2,24 м) или шаг от 1 м.
//   halls[].bands — цветные пояса фасада [[y, высота, '#цвет'], ...] по всей длине стены.
//   halls[].windows — ряды отдельных окон [[y, высота, ширина, шаг], ...] на всех стенах.
//   piles[] — штабели: x, z, length, width, angle, height, color.
//   gantries[] — козловые краны: x, z, angle (вдоль путей), length, span, height, cranes [s...], overhang, color.
//   kilns[] — вращающиеся печи: from [x,z,y], to [x,z,y] (y над землёй), diameter, color.
//   towers[] — x, z, diameter, height (до основания купола); дополнительно color,
//     top: "dome" (по умолчанию) или "cone", rise, platforms (высоты от земли),
//     stairs: true (с востока) или азимут в градусах (0 — север, 90 — восток).
import * as THREE from 'three';
import { detailedHall, hallDetails, polygonHall, historicLinks, renderHallFootprint } from './plant_halls.js';
import {accessFor} from './plant_access.js';
import { blastFurnaces, weatheredShell, formedDuct, stairFlight, stageShade } from './plant_bf.js';
import { duplexLayout, oreTrestleSpec, plantShops } from './plant_shops.js';
import { plantSite } from './plant_site.js';
import { plantSquare } from './plant_square.js';
import { plantAmenities } from './plant_amenities.js';
import { plantTrudovaya } from './plant_trudovaya.js';
import { plantYard, yardSite, yardReplaces } from './plant_yard.js';
import { worksConveyor } from './plant_conveyors.js';
import { unloading } from './plant_unloading.js';
import site from './plant_site.json';

const TAU = Math.PI * 2;
const col = c => new THREE.Color(c);
const RUST = '#4f3e35', STEEL = '#625a54', BRICK = '#8a4636', CONCRETE = '#b5b1a8', RED = '#b8342b', WHITE = '#e9e6df';
const FRAME = '#5a483d', GRATING = '#61564c', RAIL = '#857c70';
const circle = (x, z, y, r, t) => [x + Math.cos(t) * r, y, z + Math.sin(t) * r];
const lift = (p, dy) => [p[0], p[1] + dy, p[2]];
const along = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const xz = p => [p[0], p[2]];

export function shell(batch, x, z, y0, y1, r0, r1, fill, n = 18) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU;
    const lo = circle(x, z, y0, r0, a), next = circle(x, z, y0, r0, b);
    if (r1 === 0) batch.face(lo, next, [x, y1, z], fill);
    else batch.quad(lo, next, circle(x, z, y1, r1, b), circle(x, z, y1, r1, a), fill);
  }
}

export function disc(batch, x, z, y, r, fill, n = 18) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU;
    batch.face([x, y, z], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], fill);
  }
}

export function dome(batch, x, z, y, r, rise, fill, n = 18) {
  const steps = 5;
  for (let k = 0; k < steps; k++) {
    const t0 = k / steps * Math.PI / 2, t1 = (k + 1) / steps * Math.PI / 2;
    const r1 = k === steps - 1 ? 0 : Math.cos(t1) * r;
    shell(batch, x, z, y + Math.sin(t0) * rise, y + Math.sin(t1) * rise, Math.cos(t0) * r, r1, fill, n);
  }
}

export function platform(batch, x, z, y, r, fill, width = 1.1, n = 18, open) {
  const rim = [], inner = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * TAU;
    rim.push(circle(x, z, y, r + width, t));
    inner.push(circle(x, z, y, r - 0.04, t));
  }
  if(open)for(let i=0;i<n;i++){
    const mid=k=>circle(x,z,y,r+width*.5,k/n*TAU);
    batch.routes?.deck(mid(i),mid(i+1),width);
  }
  platformDeck(batch,rim,inner,fill,open);
}

// box between two points (any direction), cross-section w x h
export function beam(batch, a, b, w, h, fill) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  if (len < 1e-6) return;
  const u = d.map(v => v / len);
  let side = [u[2], 0, -u[0]];
  const sl = Math.hypot(...side);
  side = sl < 1e-6 ? [1, 0, 0] : side.map(v => v / sl);
  const up = [u[1] * side[2] - u[2] * side[1], u[2] * side[0] - u[0] * side[2], u[0] * side[1] - u[1] * side[0]];
  const off = (p, s, t) => [p[0] + side[0] * s + up[0] * t, p[1] + side[1] * s + up[1] * t, p[2] + side[2] * s + up[2] * t];
  const corners = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  for (let i = 0; i < 4; i++) {
    const [s0, t0] = corners[i], [s1, t1] = corners[(i + 1) % 4];
    batch.quad(off(a, s0, t0), off(a, s1, t1), off(b, s1, t1), off(b, s0, t0), fill);
  }
  batch.quad(...corners.map(([s, t]) => off(a, s, t)), fill);
  batch.quad(...corners.map(([s, t]) => off(b, s, t)), fill);
}

export function railing(batch, points, fill, closed = false) {
  const post = p => beam(batch, p, lift(p, 1.05), 0.08, 0.08, fill);
  const edges = closed ? points.length : points.length - 1;
  for (let i = 0; i < edges; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    batch.routes?.guard(a,b);
    const bays = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2.8));
    beam(batch, lift(a, 1.05), lift(b, 1.05), 0.085, 0.085, fill);
    beam(batch, lift(a, 0.55), lift(b, 0.55), 0.06, 0.06, fill);
    for (let k = 0; k < bays; k++) post(along(a, b, k / bays));
  }
  if (!closed) post(points[points.length - 1]);
}

// Annular or rectangular service platform with an opening for the vessel.
function platformDeck(batch, rim, inner, fill, open) {
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    batch.quad(inner[i], inner[j], rim[j], rim[i], fill);
    batch.quad(rim[i], rim[j], lift(rim[j], -0.19), lift(rim[i], -0.19), fill);
  }
  if(!open)railing(batch,rim,col(RAIL),true);
  else for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    if(!open(along(a,b,.5)))railing(batch,[a,b],col(RAIL));
  }
}

export function walkway(batch, a, b, width, fill, openSides) {
  const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
  if (len < 1e-6) return;
  batch.routes?.deck(a,b,width);
  beam(batch, lift(a, -0.1), lift(b, -0.1), width, 0.2, fill);
  for (const side of [-1, 1]) {
    const off = p => [p[0] + dz / len * side * width / 2, p[1], p[2] - dx / len * side * width / 2];
    if(openSides?.includes(side)){
      if(len>1.17)for(const dir of [0,1])railing(batch,[off(dir?b:a),off(along(a,b,.5+(dir-.5)*1.12/len))],col(RAIL));
    }else railing(batch, [off(a), off(b)], col(RAIL));
  }
}

export function pipe(batch, points, radius, fill, sides = 12, capped = false) {
  const controls = points.map(p => new THREE.Vector3(...p));
  const path = controls.length === 2 ? new THREE.LineCurve3(...controls) : new THREE.CatmullRomCurve3(controls);
  const steps = controls.length === 2 ? 1 : (controls.length - 1) * 5;
  const frames = path.computeFrenetFrames(steps);
  let previous;
  for (let i = 0; i <= steps; i++) {
    const center = path.getPointAt(i / steps), ring = [];
    for (let j = 0; j < sides; j++) {
      const t = j / sides * TAU;
      const p = center.clone().addScaledVector(frames.normals[i], Math.cos(t) * radius)
        .addScaledVector(frames.binormals[i], Math.sin(t) * radius);
      ring.push(p.toArray());
    }
    if (previous) {
      for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides;
        batch.quad(previous[j], previous[k], ring[k], ring[j], fill);
      }
    }
    if (capped && (i === 0 || i === steps)) {
      const p = center.toArray();
      for (let j = 0; j < sides; j++) batch.face(p, ring[j], ring[(j + 1) % sides], fill);
    }
    previous = ring;
  }
}

// open steel truss between two points: 4 chords + diagonals (skip bridge, towers)
export function truss(batch, a, b, w, h, fill, bay = 3, chord = 0.22) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  if (len < 1e-6) return;
  const u = d.map(v => v / len);
  let side = [u[2], 0, -u[0]];
  const sl = Math.hypot(...side);
  side = sl < 1e-6 ? [1, 0, 0] : side.map(v => v / sl);
  const up = [u[1] * side[2] - u[2] * side[1], u[2] * side[0] - u[0] * side[2], u[0] * side[1] - u[1] * side[0]];
  const at = (t, s, q) => [a[0] + d[0] * t + side[0] * s + up[0] * q, a[1] + d[1] * t + side[1] * s + up[1] * q,
    a[2] + d[2] * t + side[2] * s + up[2] * q];
  const cs = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  for (const [s, q] of cs) beam(batch, at(0, s, q), at(1, s, q), chord, chord, fill);
  const n = Math.max(1, Math.round(len / bay));
  const brace = chord * 0.55;
  for (let k = 0; k <= n; k++) {
    const t0 = k / n, t1 = (k + 1) / n;
    for (let i = 0; i < 4; i++) {
      const [s0, q0] = cs[i], [s1, q1] = cs[(i + 1) % 4];
      beam(batch, at(t0, s0, q0), at(t0, s1, q1), brace, brace, fill);
      if (k < n) {
        const [from, to] = k % 2 ? [t1, t0] : [t0, t1];
        beam(batch, at(from, s0, q0), at(to, s1, q1), brace, brace, fill);
      }
    }
  }
}

export function chimney(batch, c, g, detail = null) {
  const H = c.height, r0 = (c.base ?? H / 18) / 2, r1 = (c.top ?? H / 32) / 2;
  const radius = y => r0 + (r1 - r0) * (y / H);
  const material = c.material || 'concrete';
  const body = col(c.color || (material === 'brick' ? BRICK : material === 'steel' ? RUST : CONCRETE));
  const coat=stackSkin(batch,detail,c,g,radius);
  let unpainted = H;
  if (c.bands) {                      // red-white aviation marking: alternating bands over the top part
    const n = c.bands, top = H * (c.banded ?? 0.4), start = H - top, step = top / n;
    unpainted = start;
    coat(0,start,body);
    for (let k = 0; k < n; k++) {
      const y0 = start + k * step, y1 = y0 + step;
      coat(y0,y1,col(c.dipped?(k%2?'#b0947a':'#80392e'):c.fadedPaint?(k%2?'#d4c3a6':'#953c30'):(k%2?WHITE:RED)));
    }
  } else {
    coat(0,H,body);
  }
  const spacing = c.hoops === true ? 2.24 : c.hoops;
  if (material === 'brick' && Number.isFinite(spacing) && spacing >= 1) {
    const hoop = col('#684c42'), thickness = 0.105;
    for (let y = spacing; y + thickness < unpainted - 0.6; y += spacing) {
      shell(batch, c.x, c.z, g + y, g + y + thickness, radius(y) + 0.048, radius(y + thickness) + 0.048, hoop);
    }
  }
  shell(batch, c.x, c.z, g + H - 0.6, g + H, r1 + 0.18, r1 + 0.18, col(material === 'brick' ? '#5d3329' : '#7d7a74'));
  disc(batch, c.x, c.z, g + H - 0.3, r1 * 0.8, col('#1e1c1b'));
  for (const y of c.platforms || []) platform(batch, c.x, c.z, g + y, radius(y), col(STEEL));
}

function tower(batch, t, g, ground) {
  const r = t.diameter / 2, H = t.height, rise = t.rise ?? r * 0.67;
  const fill = col(t.color || '#685044'), rim = col(GRATING), n = 24;
  shell(batch, t.x, t.z, g, g + H, r, r, fill, n);
  const dark = fill.clone().multiplyScalar(0.75);
  for (const level of [0.24, 0.48, 0.73]) {
    const y = g + H * level;
    shell(batch, t.x, t.z, y, y + 0.38, r + 0.11, r + 0.11, dark, n);
  }
  shell(batch, t.x, t.z, g + H * 0.89, g + H * 0.94, r + 0.061, r + 0.061, fill.clone().lerp(col(BRICK), 0.36), n);
  shell(batch, t.x, t.z, g + H * 0.94, g + H * 0.982, r + 0.15, r + 0.15, dark, n);
  if (t.top === 'cone') shell(batch, t.x, t.z, g + H, g + H + rise, r, 0, fill, n);
  else dome(batch, t.x, t.z, g + H, r, rise, fill, n);
  const levels = t.platforms ?? [H * 0.31, H * 0.61, H - 0.25];
  for (const y of levels) platform(batch, t.x, t.z, g + y, r, rim, 1.1, n);
  if (t.stairs === true || Number.isFinite(t.stairs)) towerStairs(batch, t, g, ground, levels);
}

function towerStairs(batch, t, g, ground, levels) {
  const theta = (t.stairs === true ? 90 : t.stairs) * Math.PI / 180;
  const ux = Math.sin(theta), uz = -Math.cos(theta);
  const r = t.diameter / 2, width = Math.max(1.8, Math.min(2.8, r * 0.64));
  const offset = r + 1.45 + width / 2;
  const x = t.x + ux * offset, z = t.z + uz * offset;
  const P = (s, q, y) => [x + ux * s - uz * q, y, z + uz * s + ux * q];
  const base = ground(x, z), steel = col(FRAME), steps = col(GRATING);
  const stops = levels.map(h => g + h).filter(y => y > base).sort((a, b) => a - b);
  if (!stops.length) stops.push(g + t.height - 0.25);
  const top = stops[stops.length - 1];
  if (top <= base) return;
  truss(batch, P(0, 0, base), P(0, 0, top + 0.25), width, width, steel, 3.4, 0.25);
  const floors = [base];
  for (const y of stops) {
    const lo = floors[floors.length - 1], bays = Math.max(1, Math.ceil((y - lo) / 3.2));
    for (let k = 1; k <= bays; k++) floors.push(lo + (y - lo) * k / bays);
    if (levels.length) walkway(batch, P(-width / 2 - 0.5, 0, y), P(0, 0, y), width * 0.48, steps);
  }
  for (let i = 1; i < floors.length; i++) {
    const y0 = floors[i - 1], y1 = floors[i], sign = i % 2 ? 1 : -1;
    const half = width * 0.41, count = Math.max(1, Math.ceil((y1 - y0) / 0.26));
    const a = P(-sign * half, 0, y0), b = P(sign * half, 0, y1);
    beam(batch, lift(a, -0.15), lift(b, -0.15), 0.35, 0.18, steel);
    for (let k = 1; k <= count; k++) {
      const s = sign * half * (2 * k / count - 1), y = y0 + (y1 - y0) * k / count;
      beam(batch, P(s, -width * 0.22, y), P(s, width * 0.22, y), 2 * half / count + 0.04, 0.09, steps);
    }
    beam(batch, P(sign * half, -width / 2, y1), P(sign * half, width / 2, y1), 0.42, 0.17, steps);
    railing(batch, [P(-sign * half, width * 0.22, y0), P(sign * half, width * 0.22, y1)], col(RAIL));
  }
}

function hall(batch, roofs, h, g, ground, details) {
  detailedHall(batch, roofs, h, g, ground, details);
}

function rack(batch, r, ground) {      // pipe rack: T-frames every `bay` m, pipes on top
  const pts = r.points;
  const pipes = r.pipes || [1.0, 0.6, 0.4];
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / (r.bay ?? 9)));
    const nx = -(z1 - z0) / len, nz = (x1 - x0) / len;
    for (let k = 0; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, gy = ground(x, z);
      beam(batch, [x, gy, z], [x, gy + r.height, z], 0.45, 0.45, col(STEEL));
      beam(batch, [x - nx * 1.6, gy + r.height, z - nz * 1.6], [x + nx * 1.6, gy + r.height, z + nz * 1.6], 0.35, 0.35, col(STEEL));
    }
    pipes.forEach((d, j) => {
      const o = (j - (pipes.length - 1) / 2) * 1.0;
      const y0 = ground(x0, z0) + r.height + d / 2 + 0.2, y1 = ground(x1, z1) + r.height + d / 2 + 0.2;
      beam(batch, [x0 + nx * o, y0, z0 + nz * o], [x1 + nx * o, y1, z1 + nz * o], d, d, col(r.color || '#8a8178'));
    });
  }
}

function annulus(batch, x, z, y, r0, r1, fill, n) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU;
    batch.quad(circle(x, z, y, r0, a), circle(x, z, y, r0, b), circle(x, z, y, r1, b), circle(x, z, y, r1, a), fill);
  }
}

// Open radial clarifier (радиальный отстойник, 08.12.2026, снимки 2008/2010/2013): low concrete ring wall with the
// peripheral collecting launder, dark sludge water, a steel inlet baffle round the central drive column and the
// rotating scraper bridge (truss with a grated walkway) from the column to a carriage running on the wall crest.
// tanks[].kind "clarifier": height = crest above the highest ground at the rim, bridge / outlet = headings, deg.
function clarifier(batch, t, at) {
  const { x, z } = t, r = t.diameter / 2, n = 48;
  const ground = Array.from({ length: 12 }, (_, i) => {
    const p = circle(x, z, 0, r + 0.6, i / 12 * TAU);
    return at(p[0], p[2]);
  });
  const top = Math.max(...ground) + (t.height ?? 1.2), low = Math.min(...ground) - 0.4;
  const conc = col(t.color || '#9c988f'), inner = conc.clone().multiplyScalar(0.72), water = col(t.water || '#2f3335');
  const froth = col('#575a56'), steel = col(t.steel || '#58605f'), grate = col(GRATING), motor = col('#4d5a4a');
  const wall = 0.35, lr = r - wall - 0.75, level = top - 0.45;
  shell(batch, x, z, low, top, r, r, conc, n);
  annulus(batch, x, z, top, r - wall, r, conc, n);
  shell(batch, x, z, top - 0.95, top, r - wall, r - wall, inner, n);
  annulus(batch, x, z, top - 0.62, lr, r - wall, water, n);           // launder
  shell(batch, x, z, level - 0.2, top - 0.14, lr, lr, inner, n);      // weir wall of the launder
  annulus(batch, x, z, top - 0.14, lr - 0.2, lr, conc, n);
  annulus(batch, x, z, level, 2.3, lr - 0.2, water, n);
  disc(batch, x, z, level + 0.02, 2.3, froth, 16);                    // turbulent feed inside the baffle
  shell(batch, x, z, level - 0.3, top + 0.1, 2.3, 2.3, steel, 16);
  shell(batch, x, z, level, top + 0.6, 0.8, 0.8, conc, 10);
  const h = (t.bridge ?? 0) * Math.PI / 180, ux = Math.sin(h), uz = -Math.cos(h);
  const P = (s, q, y) => [x + ux * s - uz * q, y, z + uz * s + ux * q];
  const deck = top + 1.2;
  shell(batch, x, z, top + 0.6, deck - 0.2, 0.62, 0.5, steel, 10);    // drive head on the column
  beam(batch, P(-1.25, 0, deck - 0.1), P(1.25, 0, deck - 0.1), 2.5, 0.2, grate);
  railing(batch, [P(0.95, -1.25, deck), P(-1.25, -1.25, deck), P(-1.25, 1.25, deck), P(0.95, 1.25, deck)], col(RAIL));
  truss(batch, P(1.2, 0, top + 0.62), P(r - 0.45, 0, top + 0.62), 1.0, 0.9, steel, 1.9, 0.11);
  walkway(batch, P(1.25, 0, deck), P(r + 0.25, 0, deck), 0.9, grate);
  for (let s = 3; s < r - 1.5; s += 3) {                              // scraper hangers down into the water
    for (const q of [-0.45, 0.45]) beam(batch, P(s, q, top + 0.2), P(s, q, level - 0.1), 0.08, 0.08, steel);
  }
  const rail = r - wall / 2;
  beam(batch, P(rail, -1.05, top + 0.42), P(rail, 1.05, top + 0.42), 0.75, 0.7, steel);   // carriage on the crest
  for (const q of [-0.8, 0.8]) shell(batch, ...xz(P(rail, q, 0)), top, top + 0.3, 0.2, 0.2, steel, 8);
  beam(batch, P(rail - 0.55, 0.55, deck + 0.3), P(rail - 0.55, 1.15, deck + 0.3), 0.55, 0.5, motor);
  // outlet chamber at the launder and the pipe into the ground; a short steel stair up to the crest beside it
  const o = (t.outlet ?? 180) * Math.PI / 180, ox = Math.sin(o), oz = -Math.cos(o);
  const Q = (s, q, y) => [x + ox * s - oz * q, y, z + oz * s + ox * q];
  const cg = at(...xz(Q(r + 1.1, 0, 0)));
  beam(batch, Q(r + 1.1, 0, cg - 0.3), Q(r + 1.1, 0, top + 0.05), 1.9, 2.1, conc);
  const pg = at(...xz(Q(r + 3.0, 0, 0)));
  pipe(batch, [Q(r + 1.9, 0, top - 0.8), Q(r + 3.3, 0, top - 0.8)], 0.3, steel, 10, true);
  pipe(batch, [Q(r + 3.0, 0, top - 0.5), Q(r + 3.0, 0, pg - 0.4)], 0.3, steel, 10, true);
  shell(batch, ...xz(Q(r + 3.0, 0, 0)), pg - 0.05, pg + 0.18, 0.75, 0.62, conc, 10);
  for (let k = 0; k < 5; k++) {
    const f = k / 5, sx = r + 1.6 - f * 1.1, sq = 2.2 + f * 0.1;
    const sg = at(...xz(Q(sx, sq, 0)));
    const y = sg + (top - sg) * (k + 1) / 5;
    beam(batch, Q(sx, sq, y - 0.06), Q(sx, sq + 0.9, y - 0.06), 0.3, 0.06, grate);
  }
  railing(batch, [Q(r + 1.75, 3.25, top - 0.4), Q(r + 0.25, 3.25, top)], col(RAIL));
}

function tank(batch, t, g, at) {
  if (t.kind === 'clarifier') return clarifier(batch, t, at);
  const r = t.diameter / 2, fill = col(t.color || '#9b968c');
  shell(batch, t.x, t.z, g, g + t.height, r, r, fill, 24);
  dome(batch, t.x, t.z, g + t.height, r, t.rise ?? r * 0.15, fill, 24);
}

// stockpile: ridge prism with sloped ends (ore, coke, sinter, limestone)
function pile(batch, p, at) {
  const t = (p.angle || 0) * Math.PI / 180, ux = Math.sin(t), uz = -Math.cos(t), vx = -uz, vz = ux;
  const L = p.length / 2, W = p.width / 2, H = p.height ?? W * 0.75, R = Math.max(0, L - W * 0.9);
  const fill = col(p.color || '#5d4a3e');
  const P = (s, q, y) => { const x = p.x + ux * s + vx * q, z = p.z + uz * s + vz * q; return [x, at(x, z) + y, z]; };
  const a = P(-L, -W, -0.3), b = P(L, -W, -0.3), c = P(L, W, -0.3), d = P(-L, W, -0.3), r0 = P(-R, 0, H), r1 = P(R, 0, H);
  batch.quad(a, b, r1, r0, fill); batch.quad(c, d, r0, r1, fill);
  batch.face(b, c, r1, fill); batch.face(d, a, r0, fill);
}

// gantry cranes on a runway: legs at both rails, double girder with overhangs, cab
export function gantry(batch, g, at) {
  const t = (g.angle || 0) * Math.PI / 180, ux = Math.sin(t), uz = -Math.cos(t), vx = -uz, vz = ux;
  const L = g.length / 2, S = g.span / 2, H = g.height, O = g.overhang ?? 12;
  const steel = col(g.color || '#8a6a32'), rail = col(STEEL);
  const P = (s, q, y) => { const x = g.x + ux * s + vx * q, z = g.z + uz * s + vz * q; return [x, at(x, z) + y, z]; };
  for (const q of [-S, S]) beam(batch, P(-L, q, 0.3), P(L, q, 0.3), 0.6, 0.6, rail);
  for (const s of g.cranes || [0]) {
    for (const q of [-S, S]) {
      const top = P(s, q, H);
      beam(batch, P(s - 5, q, 0.6), top, 0.9, 0.9, steel); beam(batch, P(s + 5, q, 0.6), top, 0.9, 0.9, steel);
      beam(batch, P(s - 5, q, 0.6), P(s + 5, q, 0.6), 1.0, 1.0, steel);
    }
    for (const d of [-1.6, 1.6]) beam(batch, P(s + d, -S - O, H + 1.5), P(s + d, S + O, H + 1.5), 1.2, 3.0, steel);
    beam(batch, P(s, -S * 0.2, H - 1.2), P(s, -S * 0.2 + 4, H - 1.2), 3.0, 2.4, col('#c9b27a'));
  }
}

// inclined rotary kiln on piers with riding rings
function kiln(batch, k, at) {
  const a = [k.from[0], at(k.from[0], k.from[1]) + k.from[2], k.from[1]];
  const b = [k.to[0], at(k.to[0], k.to[1]) + k.to[2], k.to[1]];
  const r = k.diameter / 2, shellFill = col(k.color || '#5b4c42'), ring = col(STEEL), conc = col(CONCRETE);
  pipe(batch, [a, b], r, shellFill, 16, true);
  for (const f of [0.18, 0.5, 0.82]) {
    const c = along(a, b, f), dl = 0.5 / Math.hypot(b[0] - a[0], b[2] - a[2]);
    pipe(batch, [along(a, b, f - dl), along(a, b, f + dl)], r + 0.35, ring, 16, true);
    beam(batch, [c[0], at(c[0], c[2]) - 0.3, c[2]], [c[0], c[1] - r - 0.3, c[2]], 2.6, 1.6, conc);
  }
}

export function plantMesh(plant, ground, scene, { Triangles, standingHalls = [], roads, railDeck, collision }) {
  if (!plant) return;
  plant = duplexLayout(plant);
  // Between the rolling shops the 2008–2017 images show only five large tanks.
  if (site.removeTanks?.length) {
    plant = { ...plant, tanks: (plant.tanks ?? []).filter(t => !site.removeTanks.includes(t.id)) };
  }
  // The reconstructed bays and canopy replace the narrow T16-b2 roof.
  if (site.rollingSouth) plant = { ...plant, halls: plant.halls.filter(h => h.id !== 'T16-b2') };
  // Northern yard. Roof outlines from June 2008 and August 2010, stack from the survey.
  const north = site.northSurvey;
  if (north) plant = {
    ...plant,
    halls: plant.halls.map(h => north.halls[h.id] ? { ...h, ...north.halls[h.id] } : h),
    chimneys: (plant.chimneys || []).map(c => north.chimneys[c.id] ? { ...c, ...north.chimneys[c.id] } : c)
  };
  if (site.westernCraneYards) plant = {
    ...plant, halls: plant.halls.filter(h => h.id !== 'Z7-15' && h.id !== 'Z7-34')
  };
  const station = site.oxygenStation;
  if (station) plant = {
    ...plant,
    halls: plant.halls.filter(h => !h.id?.startsWith('ka5_')),
    tanks: [...plant.tanks.filter(t => !t.id?.startsWith('ka5_receiver')), ...station.tanks]
  };
  const batch = new Triangles(), roofs = new Triangles();
  const details = [];
  const at = (x, z) => ground.heightAt(x, z);
  const material = worksMaterial();
  const hallParts = hallDetails(Triangles, scene, material);
  const trudovaya = plantTrudovaya(standingHalls, at, { Triangles, scene, material, collision });
  const square = plantSquare(at, { Triangles, scene, material });
  const amenities = plantAmenities(at, { Triangles, scene, material });
  if (site.removeRacks?.length) {
    const removed = new Set(site.removeRacks);
    plant = { ...plant, racks: (plant.racks ?? []).filter(rack => !removed.has(rack.id)) };
  }
  // The west bridge at KA-5 is already in the pipe network (loop407-main).
  // Keep the ore yard's own rail trestle for plantShops.
  if (site.conveyors) plant = { ...plant, galleries: [
    ...(plant.galleries ?? []).filter(g => g.id !== 'Z5-l2' && g.id !== 'Z7-l1'), ...site.conveyors
  ] };
  const updateSite = plantSite(plant, yardSite(site), at, roads, { Triangles, scene, material, standingHalls, railDeck });
  const oreTrestle = oreTrestleSpec(plant);
  const routes=accessFor(scene);
  batch.routes=routes;
  plant = plantShops(batch, plant, at, roads, site.managedNetworks ? site.tracks : null);
  const detailAt = (x, z) => {
    const batch = new Triangles();
    batch.routes=routes;
    details.push({ x, z, batch });
    return batch;
  };
  plant = blastFurnaces(batch, roofs, plant, at, detailAt, oreTrestle);
  batch.routes=null;
  plant = plantYard(batch, roofs, plant, at, detailAt, hallParts, collision);
  for (const c of plant.chimneys || []) chimney(batch, c, at(c.x, c.z),hallParts);
  // Only the section at roof level and above is visible. The plant records give no flue routes.
  for (const c of north?.roofStacks ?? []) {
    const sill = 16;
    chimney(batch, { ...c, height: c.height - sill }, at(c.x, c.z) + sill);
  }
  for (const t of plant.towers || []) tower(batch, t, at(t.x, t.z), at);
  for (const h of plant.halls || []) {
    // walls reach down to the lowest ground under the footprint (no floating on slopes); roof stays at centre ground + height
    const t = (h.angle || 0) * Math.PI / 180, ux = Math.sin(t), uz = -Math.cos(t), L = h.length / 2, W = h.width / 2;
    if (h.collidable) {
      const rim = [[-L, -W], [L, -W], [L, W], [-L, W]].map(([s, q]) =>
        [h.x + ux * s - uz * q, h.z + uz * s + ux * q]);
      for (const boundary of h.walkRings ?? [rim]) collision?.insert([boundary]);
    }
    const samples = [[0, 0], [L, W], [L, -W], [-L, W], [-L, -W], [L, 0], [-L, 0], [0, W], [0, -W]]
      .map(([s, q]) => at(h.x + ux * s - uz * q, h.z + uz * s + ux * q));
    const centre = samples[0], low = Math.min(...samples) - 0.4;
    if (h.ground != null) hall(batch, roofs, h, h.ground, null, hallParts);
    else hall(batch, roofs, { ...h, height: h.height + (centre - low) }, low, at, hallParts);
  }
  for (const building of standingHalls.values()) {
    if (!trudovaya.replaces(building.id) && !yardReplaces(building.id)) polygonHall(batch, building, at, hallParts);
  }
  historicLinks(batch, at, hallParts);
  const stored = hallDetails(Triangles, scene, material, 'Workshop yards', true);
  workshopYards(batch, hallParts, at, collision, plant.tanks, stored);
  stackGroup(batch,hallParts,at,north?.roofStacks);
  if (site.unloading) unloading(batch, hallParts, at, site);
  for (const annex of [...(site.eastSpurBuildings ?? []), ...(site.historicBuildings ?? [])]) {
    renderHallFootprint(batch, annex.ring, at, hallParts, annex.style);
    collision?.insert([annex.ring]);
  }
  if (station) oxygenStation(batch, at, collision, station);
  if (site.westernCraneYards) westernCraneYards(batch, at, collision, site.westernCraneYards);
  batch.routes=routes;
  pairedTowers(batch, at, detailAt, collision);
  batch.routes=null;
  waterIntakeGate(batch, scene, at);
  if (site.rollingSouth) {
    for (const bay of site.rollingSouth.bays)
      renderHallFootprint(batch, bay.ring, at, hallParts, bay.style);
    rollingCanopy(batch, site.rollingSouth.canopy, at);
  }
  westCheckpoint(batch, site.roadGates.find(g => g.id === 'northwest'), at);
  for (const c of plant.galleries || []) worksConveyor(batch, hallParts, at, c);
  for (const r of plant.racks || []) rack(batch, r, at);
  for (const t of plant.tanks || []) tank(batch, t, at(t.x, t.z), at);
  for (const p of plant.piles || []) pile(batch, p, at);
  for (const g of plant.gantries || []) gantry(batch, g, at);
  for (const k of plant.kilns || []) kiln(batch, k, at);
  for (const b of [batch, roofs]) {
    if (!b.position.length) continue;
    const mesh = b.mesh(material);
    mesh.castShadow = true;
    scene.add(mesh);
  }
  const closeMeshes = details.filter(({ batch }) => batch.position.length).map(({ x, z, batch }) => {
    const mesh = batch.mesh(material);
    mesh.visible = false;
    scene.add(mesh);
    return { x, z, mesh };
  });
  // near-detail switching of the merged v3 modules: blast furnaces (bf3), hall facades (aux), territory (site)
  return (x, z, y) => {
    for (const part of closeMeshes) part.mesh.visible = (part.x - x) ** 2 + (part.z - z) ** 2 < 350 ** 2;
    hallParts.update?.(x, z);
    stored.update(x, z);
    trudovaya.update(x, z);
    square.update(x, z);
    amenities.update(x, z);
    updateSite?.(x, z, y);
  };
}

// July 2013 panoramas on Chelyuskintsev. The inscriptions are dated in the atlas.
function waterIntakeGate(batch, scene, at) {
  const y = at(543, 418.4);
  const point = (u,v,h) => [543 - 0.882*u + 0.471*v, y+h, 418.4 + 0.471*u + 0.882*v];
  const bar = (a,b,w,h,c) => beam(batch,point(...a),point(...b),w,h,col(c));
  const panel = (s,t,v,h,z,c,depth=0.08) => bar([s,v,h],[t,v,h],depth,z,c);
  const light = '#c0c1b8', gray = '#9caaa7', iron = '#555e58', white = '#eceae0';
  // Guard room, kiosk window, concrete apron and the gate posts.
  panel(-3.72,-.55,1.37,1.05,2.87,white,2.75);
  panel(-3.92,-.39,1.35,2.55,.17,iron,3.07);
  panel(-2.47,-1.36,-.06,1.36,1.22,light);
  panel(-2.37,-1.46,-.11,1.36,1.06,'#3f5557');
  panel(-2.37,-1.46,-.16,1.53,.05,white);
  for (const u of [-.52,.58,2.83,5.08]) {
    bar([u,0,-.56],[u,0,2.74],.14,.15,iron);
    panel(u-.09,u+.09,0,2.76,.07,iron,.18);
  }
  for (const [a,b] of [[-.45,.51],[.67,2.77],[2.9,5.01]]) {
    panel(a,b,0,.81,1.43,gray);
    for (let u=a+.075;u<b;u+=.14) bar([u,0,1.51],[u,0,2.45],.028,.028,light);
    for (const h of [1.52,2.27,2.45]) panel(a,b,0,h,.048,light);
  }
  // The panels return towards the brick wall on the left and follow the lane on the right.
  const edge = [[5.08,0],[9.3,0],[9.3,-1.8]];
  const lane = [[-3.72,2.74],[-3.72,5.8],[-1.5,10.0]];
  for (const line of [edge,lane]) for (let i=1;i<line.length;i++) {
    const [u,v]=line[i-1], [a,b]=line[i], n=Math.ceil(Math.hypot(u-a,v-b)/2.4);
    for(let j=0;j<n;j++) {
      const foot = t=>[u+(a-u)*t/n,v+(b-v)*t/n];
      const p=foot(j), q=foot(j+1);
      bar([...p,0.8],[...q,0.8],.10,2.05,'#848d81');
      bar([...p,1.84],[...q,1.84],.15,.06,iron);
      bar([...q,-.23],[...q,1.92],.14,.14,iron);
    }
  }
  const pavement=(u,v)=>{
    const [x,,z]=point(u,v,0);
    return [x,at(x,z)+.06,z];
  };
  const apron=col('#807d77');
  for(let i=-12;i<10;i++) {
    const left=j=>.16+Math.max(0,-j-2)*.91;
    const right=j=>5+Math.min(1,Math.max(0,-j-1)/4)*6.6;
    const edgeAt=(j,t)=>pavement(left(j)+(right(j)-left(j))*t/5,j);
    for (let t=0;t<5;t++) batch.quad(edgeAt(i,t),edgeAt(i,t+1),edgeAt(i+1,t+1),edgeAt(i+1,t),apron);
  }
  const canvas = document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#232939';ctx.fillRect(0,0,512,465);
  ctx.strokeStyle='#e2e3de';ctx.lineWidth=4;ctx.strokeRect(12,12,488,441);
  ctx.textAlign='center';ctx.fillStyle='#f3f0e7';
  for (const [s,h,size] of [['ОАО   ЧМЗ',94,41],['ГАЗОВЫЙ ЦЕХ',190,59],['УЧАСТОК',287,39],['ТЕХВОДОСНАБЖЕНИЯ',351,33]]) {
    ctx.font='bold '+size+'px Arial';ctx.fillText(s,256,h,473);
  }
  ctx.beginPath();ctx.arc(768,256,222,0,2*Math.PI);ctx.fillStyle='#f4f4e8';ctx.fill();
  ctx.lineWidth=47;ctx.strokeStyle='#b72d2b';ctx.stroke();
  ctx.fillStyle='#171d1f';ctx.font='bold 290px Arial';ctx.fillText('5',768,355);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshBasicMaterial({map:texture,alphaTest:.45,side:THREE.DoubleSide});
  for (const [u,h,w,z,index] of [[0,2.28,.83,.75,0],[1.73,1.24,.72,.72,1]]) {
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,z),mat);
    const uv=mesh.geometry.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(index+uv.getX(j))*.5,index?uv.getY(j):.092+.908*uv.getY(j));
    mesh.rotation.y=Math.atan2(-.471,-.882);
    mesh.position.set(...point(u,-.128,h));scene.add(mesh);
  }
}

// The vehicle opening stays on the mapped approach. See panoramas in atlas item 189.
function westCheckpoint(batch, gate, at) {
  const [x,z]=gate.at, g=at(x,z), a=gate.course*Math.PI/180;
  const u=Math.cos(a), v=Math.sin(a), b=gate.width*.5+.33;
  const p=(q,s,h)=>[x+u*q+v*s, g+h, z+v*q-u*s];
  const rust=col('#493733'), edge=col('#413a39'), wall=col('#7f756d');
  const bar=(i,j,w=.055,h=w,c=rust)=>beam(batch,p(...i),p(...j),w,h,c);
  for(const q of [-b,b,b+4.9])bar([q,0,-.48],[q,0,5.35],.22,.21);
  bar([-b-.27,0,5.1],[b+.17,0,5.1],.25,.36);
  bar([b,0,4.9],[b+5.05,0,4.9],.2,.27);
  for (const q of [-b,b]) {
    for (const y of [.24,1.63,2.3])bar([q,0,y],[q,2.55,y],.085);
    for(let i=.15;i<2.56;i+=.16)bar([q,i,.24],[q,i,2.3],.029);
    bar([q,0,.24],[q,2.55,2.3]);
  }
  for(const h of [.1,2.27,3.99])bar([b,0,h],[b+4.9,0,h],.09);
  for(let i=.2;i<4.9;i+=.21)bar([b+i,0,.08],[b+i,0,4],.037);
  bar([b,0,.71],[b+4.9,0,.71],.08,1.47,wall);
  bar([-b-2.05,1.51,1.35],[-b-.13,1.51,1.35],2.85,3.53,wall);
  bar([-b-2.18,1.50,3.19],[-b+.02,1.50,3.19],3.22,.18,edge);
  for (const q of [-b-1.54,-b-.63]){
    bar([q-.39,.036,2.02],[q+.39,.036,2.02],.09,1.13,edge);
    bar([q-.33,-.02,2.02],[q+.33,-.02,2.02],.05,1.01,col('#34464b'));
  }
  bar([-b-1.92,-.09,1.95],[-b-1.17,-.09,1.95],.05,.5,col('#dad6ca'));
  bar([-b-.11,.41,2.02],[-b-.11,1.67,2.02],.13,1.07,col('#34464b'));
}

// Reconstruct the canopy separately so the unloading track has no wall across it.
function rollingCanopy(batch, [a,b,c,d], at) {
  const level = at(...a) + 11.5;
  const p = (s,t,h) => [a[0]+(b[0]-a[0])*s+(d[0]-a[0])*t,level+h,a[1]+(b[1]-a[1])*s+(d[1]-a[1])*t];
  const iron=col('#574a40'), roof=col('#675f59');
  for(let i=0;i<=4;i++) {
    const t=i/4;
    for(const s of [.035,.965]) {
      const head=p(s,t,0);
      beam(batch,[head[0],at(head[0],head[2])-.26,head[2]],head,.38,.38,iron);
    }
    beam(batch,p(.02,t,-.1),p(.98,t,-.1),.31,.34,iron);
    for(let j=0;j<10;j++)beam(batch,p(j/10,t,j%2===0?0:.99),p((j+1)/10,t,j%2===0?.99:0),.13,.13,iron);
  }
  beam(batch,p(0,.5,1.15),p(1,.5,1.15),Math.hypot(a[0]-d[0],a[1]-d[1]),.18,roof);
  beam(batch,p(0,1,1),p(1,1,1),.2,.36,iron);
}


// Две башни у розового корпуса. План по съёмкам 2008–2014 годов,
// наружные площадки и верхние отводы по кадрам 19, 24, 28 от 22.05.2014.
function pairedTowers(batch, at, detailAt, collision) {
  const { axes, radius } = site.midTowers;
  const [[x,z],[x1,z1]] = axes, length = Math.hypot(x1-x,z1-z);
  const a=(x1-x)/length, b=(z1-z)/length;
  const datum=at(x,z), close=detailAt(x,z), first=batch.position?.length ?? 0;
  const p=(u,q,h)=>[x+a*u-b*q,datum+h,z+b*u+a*q];
  // Diameters and plan retained from the overhead survey. The 2014 obliques
  // show closed head casings, a common service floor and two drop legs onto
  // a transverse main. The approach photo predates the cut in that main.
  const zinc=col('#878781'), grey=col('#676c6a'), rim=col('#454340');
  const bent=col('#806051'), dark=col('#403b36'), rust=col('#704837');
  const shade=col('#302f2d'), steam=col('#bdbda1'), old=col('#59524a');
  const span=(m,n,w,d,c=dark)=>beam(batch,p(...m),p(...n),w,d,c);
  const bar=(m,n,w,d,c=dark)=>beam(close,p(...m),p(...n),w,d,c);
  const run=(line,r,c)=>formedDuct(batch,line.map(m=>p(...m)),r,c,r<.5?10:18,2.0,old);
  const deck=(u,v,q,y,w)=>walkway(close,p(u,q,y),p(v,q,y),w,rim);
  const railLine=(...pts)=>railing(close,pts.map(q=>p(...q)),rim);
  const beamLine=(k,t,q,h,hh=.35)=>span([k,q,h-hh/2],[t,q,h-hh/2],.18,hh);
  const seam=(from,to,r,c=old)=>pipe(close,[p(...from),p(...to)],r,c,14,true);
  for(const u of [0,length]){
    const [cx,,cz]=p(u,0,0);
    const base=at(cx,cz)-.55;
    collision?.insert([Array.from({length:16},(_,j)=>xz(circle(cx,cz,0,radius,j*TAU/16)))]);
    shell(batch,cx,cz,base,datum+1.7,radius+.35,radius+.35,col(CONCRETE));
    disc(batch,cx,cz,datum+1.7,radius+.35,rim);
    const ring=(h,r,d,c,n=20)=>shell(batch,cx,cz,datum+h-d,datum+h,r,r,c,n);
    weatheredShell(batch,cx,cz,[[datum+1.7,radius],[datum+26.8,radius],[datum+27.8,3.66]],
      grey,1.4+u,20,false,zinc);
    // Faceted sheeted head, the dark lower lip, stiffeners and two lines of joints.
    for(let j=0;j<10;j++){
      const a=TAU*j/10,b=TAU*(j+1)/10;
      const P=(h,r,t=a)=>circle(cx,cz,datum+h,r,t);
      const tone=zinc.clone().multiplyScalar(.81+.23*Math.sin(j*2.1+u)**2);
      batch.quad(P(27.8,3.66),P(27.8,3.66,b),P(30.7,3.66,b),P(30.7,3.66),tone);
      beam(batch,P(27.66,3.67),P(30.8,3.67),.10,.12,rim);
      beam(close,P(29.2,3.67),P(29.2,3.67,b),.064,.08,old);
      beam(close,P(26.65,3.02),P(27.7,3.66),.13,.12,shade);
      beam(close,P(30.69,3.67),P(31.95,1.32),.12,.13,old);
    }
    shell(batch,cx,cz,datum+30.7,datum+31.78,3.66,1.32,grey,10);
    ring(32.7,1.32,.92,shade,14);
    disc(batch,cx,cz,datum+32.7,1.32,rim);
    ring(27.93,3.74,.24,shade,10);
    ring(30.78,3.72,.16,rim,10);
    for(const h of [6.2,9.45,13.4,17.4,21.8,25.2]){
      ring(h+.08,radius+.09,.18,rim);
      if(h===9.45||h===17.4)continue;
      const w=h===21.8?1.1:.92;
      platform(batch,cx,cz,datum+h,radius,old,w,16);
      ring(h-.12,radius+w,.24,shade,16);
      for(let j=0;j<10;j++){
        const t=TAU*j/10;
        beam(close,circle(cx,cz,datum+h-1.05,radius,t),circle(cx,cz,datum+h-.28,radius+w-.1,t),.1,.14,rim);
      }
    }
    for(let h=3.45;h<26;h+=1.64)ring(h,3.115,.043,old);
    // Valve spindle and open balconies. One roof walk links the two lower crowns.
    platform(batch,cx,cz,datum+32.35,1.22,grey,1.1,12);
    for(const off of [-.42,.42])span([u+off,0,32.3],[u+off,0,39.45],.16,.15,rim);
    span([u-.71,0,39.4],[u+.71,0,39.4],.19,.16);
    span([u,0,32.7],[u,0,36],.49,.48,rim);
    deck(u-1.71,u+1.71,0,36.1,2.62);
    for(const sign of [-1,1]){
      railLine([u+sign*1.71,-1.31,36.1],[u+sign*1.71,1.31,36.1]);
      beamLine(u-1.71,u+1.71,sign*1.26,36.03);
      span([u,0,34.07],[u+sign*1.54,sign*1.17,35.9],.15,.18);
      span([u+sign*.46,0,31.47],[u+sign*1.74,sign*1.03,32.24],.13,.16);
    }
    for(const dx of [-.32,.32])bar([u+dx,-1.83,32.38],[u+dx,-1.28,36.83],.065,.065);
    for(let j=0;j<12;j++)bar([u-.32,-1.8+.044*j,32.6+.31*j],[u+.32,-1.8+.044*j,32.6+.31*j],.055,.055);
    for(const sign of [-1,1]){
      for(const dx of [-.32,.32])bar([u+dx,sign*3.23,2],[u+dx,sign*3.23,20.2],.07,.07,rim);
      for(let y=2.4;y<20;y+=.43)bar([u-.32,sign*3.23,y],[u+.32,sign*3.23,y],.062,.062,rim);
    }
    // At the shed the pair of parallel runs enter two round curb sleeves in the roof.
    run([[u,2.54,21.25],[u,19.8,21.25],[u,19.8,15.45]],1.02,u?bent:steam);
    const [rx,,rz]=p(u,19.8,0);
    shell(batch,rx,rz,datum+13.4,datum+16.3,1.64,1.64,old,18);
    disc(batch,rx,rz,datum+16.3,1.64,grey,18);
    for(const q of [3.9,7.6,11.84,12.3,16.9])seam([u,q-.064,21.25],[u,q+.064,21.25],1.09,q>10?grey:old);
    for(const dx of [-1.22,1.22])span([u+dx,12,13.65],[u+dx,12,20.3],.22,.22);
    span([u-1.46,12,20.15],[u+1.46,12,20.15],.28,.32);
    span([u-1.22,12,14.46],[u+1.22,12,19.85],.1,.12);
    // A narrower inclined riser joins the shoulder and the line beyond the deck.
    run([[u,1.12,31.5],[u,5.86,27.36],[u,5.86,21.1]],.51,old);
    seam([u,5.86,23.59],[u,5.86,23.75],.6,shade);
    for(const h of [22.8,25.85])span([u,2.89,h],[u,5.87,h],.11,.18);
    // Two inward elbows, each accessible from the shared dark service staging.
    run([[u,-2.55,20.08],[u,-7.93,20.08],[u,-7.93,14.73]],.9,old);
    run([[u,-2.58,10.22],[u,-7.93,10.22],[u,-7.93,14.74]],.82,bent);
    for(const h of [10.22,20.08]){
      for(const q of [-3.4,-5.71])seam([u,q-.06,h],[u,q+.06,h],h>15?1.02:.93,shade);
    }
    for(const q of [-5.34,-4.38])for(const dx of [-1.48,1.48])
      span([u+dx,q,17.7],[u+dx,q,20.42],.17,.19);
  }
  for(const h of [6.2,13.4,21.8,25.2,32.35]){
    const r=h>30?2.14:3.7;
    deck(r,length-r,0,h,1.26);
    for(const q of [-.63,.63])beamLine(r,length-r,q,h-.07,.25);
  }
  const legs=[-1.8,length/2,length+.55];
  for(const u of legs){
    const q=-8;
    for(const t of [-1.86,1.86]){
      const pt=p(u,q+t,0);
      beam(batch,[pt[0],at(...xz(pt))-.4,pt[2]],p(u,q+t,14),.4,.42,rim);
      span([u,q+t,7],[u,q-t,13.6],.15,.18);
    }
    for(const h of [7,13.6])span([u,q-2.35,h],[u,q+2.35,h],.39,.5);
    for(const h of [9.3,13.78,18.39]){
      span([u,-9.7,h],[u,-3.33,h],.21,.39,rim);
      span([u,-6.14,h-2.17],[u,-3.52,h],.2,.2,old);
    }
    span([u,-6.14,13.59],[u,-6.14,18.46],.26,.22,rim);
    span([u,-3.84,13.75],[u,-3.84,18.5],.21,.24,rim);
    span([u,-6.14,13.93],[u,-3.84,18.39],.14,.16,rim);
  }
  // From the collector beneath the drop legs towards the hall. A smaller service
  // line and the walk share the bent across the drive.
  run([[length+.78,-7.93,14.76],[-8.1,-7.93,14.76],[-8.1,11.32,14.76],[-8.1,11.32,11.7]],1.02,grey);
  run([[length+5.06,-7.93,12.47],[-6.44,-7.93,12.47],[-6.44,11.32,12.47],[-6.44,11.32,11.7]],.44,bent);
  seam([length+4.99,-7.93,12.47],[length+5.1,-7.93,12.47],.55,old);
  run([[length,-7.93,12.47],[length,-7.93,14.29]],.44,bent);
  seam([length+.72,-7.93,14.76],[length+.91,-7.93,14.76],1.13,old);
  for(const s of [-4.7,-1.31,1.4,5.74,7.64])seam([s,-7.93,14.76],[s+.117,-7.93,14.76],1.1,old);
  for(const q of [-4,-.11,3.35,7.62])seam([-8.1,q,14.76],[-8.1,q+.104,14.76],1.068,rim);
  for(const q of [-9.78,-6.22])deck(-2.35,length+.85,q,14.05,1.35);
  for(const h of [5,9,13.9,18.65]){
    const l=-3.6,r=length+2.82;
    if(h===18.65||h===9){
      // Partial floors under the ducts, with open aisles along the shells.
      span([l,-4.9,h-.13],[r,-4.9,h-.13],2.58,.24,rim);
      for(const q of [-6.16,-3.65])beamLine(l,r,q,h,.48);
      for(const u of [l,l+5,r-5,r])bar([u,-6.24,h-.1],[u,-3.58,h-.1],.16,.23,old);
      railLine([l,-3.64,h],[l,-6.15,h],[-1.1,-6.15,h]);
      railLine([1.1,-6.15,h],[length-1.1,-6.15,h]);
      railLine([length+1.1,-6.15,h],[r,-6.15,h],[r,-3.64,h]);
    }else deck(-1.7,length+.58,-4.68,h,1.52);
    for(const u of legs){
      span([u,-6.14,h-.2],[u,-3.75,h-.2],.23,.28,rim);
      span([u,-6.14,h-1.8],[u,-4.16,h-.2],.17,.16,rim);
    }
    for(const u of [-3.57,length+2.78])span([u,-5.88,h-.34],[u<0?-1.8:length+.55,-6.14,h-2.54],.14,.17,shade);
  }
  // Inclined stair flights sit on the far side of the collector frame.
  // From the tracks their overlapping edges appear as a run of dark shelves.
  const xEnd=length+4.79;
  for(const h of [5,9,13.9,18.65,21.8,25.2]){
    const end=h<=18.65?-5.36:-3.42;
    span([length+.43,end-.03,h-.15],[xEnd+1.52,end-.03,h-.15],1,.3,rim);
    span([xEnd+1.37,end,h-.25],[length+2.1,end,h-2.4],.13,.16);
    railLine([xEnd+1.52,end+.55,h],[xEnd+1.52,end-.55,h],[length+2.82,end-.55,h]);
  }
  // Turn towards the shells at mid-flight. This keeps the incoming main clear.
  for(const [lo,hi,x0,x1] of [[.12,5,-.34,.81],[5,9,-.34,.81],[9,13.9,-.34,.81],[13.9,18.65,-.34,.81]]){
    const mid=(lo+hi)/2;
    span([xEnd-1.07,-1.19,mid-.17],[xEnd+1.43,-1.19,mid-.17],1.10,.34);
    close.routes?.rect(p,xEnd-1.07,xEnd+1.43,-1.74,-.64,mid);
    close.routes?.rect(p,length+.43,xEnd+1.52,-5.88,-4.89,hi);
    railLine([xEnd-1.07,-1.77,mid],[xEnd-1.07,-.63,mid],[xEnd+1.43,-.63,mid],[xEnd+1.43,-1.77,mid]);
    stairFlight(close,p(xEnd+x0,-4.89,lo),p(xEnd+x0,-1.74,mid),1,old);
    stairFlight(close,p(xEnd+x1,-1.74,mid),p(xEnd+x1,-4.89,hi),1,old);
    span([xEnd+1.36,-5.8,lo],[xEnd+1.36,-1.18,mid-.28],.13,.17);
  }
  for(const t of [-5.83,-.73]){
    const base=p(xEnd+1.41,t,0);
    beam(batch,[base[0],at(...xz(base))-.22,base[2]],p(xEnd+1.41,t,18.5),.24,.24,shade);
  }
  const u=xEnd-1.53;
  for(const h of [18.65,21.8,25.2]){
    span([u-.45,-5.44,h-.16],[u-.45,-3.36,h-.16],1.11,.3,rim);
    span([u+.52,-4.93,h-.16],[u+.52,-3.45,h-.16],.93,.31,rim);
  }
  for(const off of [-.34,.34])bar([u+.51+off,-3.03,18.48],[u+.51+off,-3.03,26.16],.076,.065);
  for(let y=18.85;y<25.32;y+=.33)bar([u+.17,-3.03,y],[u+.85,-3.03,y],.061,.066);
  // Hoist guards and the short vertical lines down from the two operating heads.
  for(const u of [0,length]){
    for(const h of [19.6,21.05,22.05,22.7])bar([u-1.26,-3.41,h],[u+1.26,-3.41,h],.11,.13,rim);
    for(const dx of [-1.25,1.25])bar([u+dx,-3.41,18.5],[u+dx,-3.41,22.7],.128,.14,rim);
    run([[u,-.84,32],[u-1.4,-3.81,30.6],[u-1.4,-3.81,19.9],[u-1.4,-4.9,18.86],[u-1.4,-4.9,13.89]],.14,grey);
    for(const q of [-9.7,-6.3]){
      for(const h of [9.8,11.7,13.55])bar([u-1.15,q,h],[u+1.15,q,h],.096,.11);
      for(const dx of [-1.15,0,1.15])bar([u+dx,q,9.8],[u+dx,q,13.55],.11,.115,rim);
    }
  }
  // Carry the elbow over the lane to the pink hall. The outer bent
  // sits beside the tower plinth, not in the middle of the carriageway.
  for(const q of [-3,2.7]) {
    for(const u of [-9.4,-6.8]){
      const pt=p(u,q,0);
      beam(batch,[pt[0],at(...xz(pt))-.4,pt[2]],p(u,q,13.7),.29,.3,rim);
    }
    span([-9.6,q,13.7],[-6.6,q,13.7],.37,.32,rim);
    if (q > 0) for(let j=0;j<4;j++){
      const i=j%2===0 ? -9.4 : -6.8;
      span([i,q,0.3+j*3.33],[-16.2-i,q,3.63+j*3.33],.145,.16,rim);
    }
  }
  // Stiffening of the outer collector frame visible between both vessels.
  for (const q of [-9.86,-6.14]) {
    for(const [u,v] of [[-1.8,length/2],[length/2,length+.55]]) {
      for(const y of [0.3,7]) {
        span([u,q,y],[v,q,y+6.5],.13,.15,dark);
        span([v,q,y],[u,q,y+6.5],.13,.15,dark);
      }
    }
  }
  railing(close,[p(-9.2,10.35,14.9),p(28.5,10.35,14.9),p(28.5,24,14.9),p(-9.2,24,14.9)],rim,true);
  stageShade(batch,first,x,z,datum,close);
}

// The 2008–14 aerials place the low three-storey frontage and its four
// square shafts on the south. Dimensions along the facade run west to east.
function oxygenStation(batch, at, collision, plan) {
  const [x, z] = plan.origin, [dx, dz] = plan.axis;
  const ground = at(x + 46*dx - 17*dz, z + 46*dz + 17*dx);
  const pt = (s,q,y) => [x + s*dx - q*dz, ground + y, z + s*dz + q*dx];
  const box = (s,q,y,l,w,h,paint) => beam(batch,pt(s-l/2,q,y+h/2),pt(s+l/2,q,y+h/2),w,h,paint);
  const blue = col('#30638e'), light = col('#e0dfd5'), gray = col('#999994');
  const glass = col('#404e56'), steel = col('#56504b'), sill = col('#b7bec0');
  const floor = Math.min(-.55, ...plan.corners.map(([a,b]) => at(a,b)-ground-.4));
  collision?.insert([plan.corners]);
  collision?.insert([plan.platform]);
  function block(s,q,l,w,h,c,roof,y=floor) {
    box(s,q,y,l,w,h-y,c);
    box(s,q,h,l+.06,w+.06,.14,roof);
    for (const i of [-1,1]) {
      box(s,q+i*(w/2-.08),h+.14,l,.16,.16,gray);
      box(s+i*(l/2-.08),q,h+.14,.16,w-.35,.16,gray);
    }
  }
  block(15.5,12.5,31,25,23,light,col('#817e75'));
  box(15.5,12.5,20.25,31.05,25.05,2.73,blue);
  block(61.5,12.5,61,25,15.2,blue,col('#665e59'));
  for (let i=0;i<4;i++) {
    box(26.4,4.6+i*5.3,23.14,1.16,1.16,.75,steel);
    box(26.4,4.6+i*5.3,23.89,1.44,1.44,.15,light);
  }
  block(46,29.5,92,9,12.6,blue,col('#898278'));
  block(89.95,29.55,3.8,8.1,16.1,light,col('#79736c'),12.75);
  box(81.5,34.025,0,21,.08,12.59,light);
  box(81.5,34.092,4.05,21,.07,1.94,blue);
  box(81.5,34.092,8.08,21,.07,1.82,blue);
  box(89.8,34.14,0,4.4,.06,10.7,blue);
  box(92.04,29.5,10.7,.09,9,1.87,light);
  const win = (s,y,w,h) => {
    box(s,34.185,y,w,.13,h,sill);
    box(s,34.267,y+.095,w-.19,.055,h-.19,glass);
    box(s,34.306,y+.08,.052,.04,h-.16,gray);
  };
  for (let i=0;i<30;i++) {
    const s=2.2+3*i;
    if (i<5 || i===9 || i===10 || i===14 || i===24) {
      if ([1,9,14,24].includes(i)) box(s,34.19,0,1.76,.17,2.88,col('#773f31'));
      if ([3,10].includes(i)) box(s,34.19,0,3.36,.17,4.04,steel);
    } else if (i<15 || i>24 && i<29) win(s,1.65,1.48,1.92);
    if (i!==24 && i!==25) win(s,6.21,1.68,1.71);
    if (i<29) win(s,10.04,1.63,1.72);
  }
  for (let i=0;i<10;i++) {
    box(34.5+6*i,-.03,8.7,4.8,.14,3.58,glass);
    box(34.5+6*i,-.11,10.37,4.8,.06,.11,sill);
  }
  // The truss enters the wall left of the four shafts in the book photo.
  for (const s of [28.4,29.6]) {
    for (const y of [5.45,6.43]) beam(batch,pt(s,34,y),pt(s,52,y),.13,.14,steel);
    beam(batch,pt(s,52,floor),pt(s,52,6.45),.2,.21,steel);
    for (let j=0;j<12;j++) {
      const q = 34 + j * 1.5;
      beam(batch,pt(s,q,j%2?6.43:5.45),pt(s,q+1.5,j%2?5.45:6.43),.09,.09,steel);
    }
  }
  beam(batch,pt(29,34,5.82),pt(29,52,5.82),.5,.5,gray);
  // Overhanging hoods, horizontal seams and common raised platform in the book photo.
  box(60,36.05,1.06,24,4.1,.46,gray);
  for (const s of plan.shafts) {
    box(s,36,floor,1.88,1.88,1.06-floor,steel);
    box(s,35.86,1.52,2.02,2.02,12.66,col('#c3bdb0'));
    for (const h of [2.6,5.15,7.7,10.25,12.8]) box(s,35.86,h,2.08,2.08,.082,steel);
    box(s,35.86,14.18,1.83,1.83,.55,steel);
    box(s,35.86,14.73,2.93,2.93,.31,light);
    box(s,35.86,15.04,2.65,2.65,.1,gray);
  }
  for (let i=0;i<=12;i++) box(48+2*i,38.05,1.52,.07,.07,1.08,sill);
  for (const y of [2.02,2.57]) box(60,38.05,y,24,.075,.075,sill);
}

// West of the duplex. Axes from OSM 230485754 and the 19 July 2013 rail survey.
// The transverse roofs span the rails. No solid wall across the four mapped openings.
function westernCraneYards(batch, at, collision, survey) {
  const [x,z] = survey.origin, [ux,uz] = survey.axis;
  const xy = (s,q) => [x + ux*s - uz*q, z + uz*s + ux*q];
  const steel = col('#514640'), rail = col('#82796d'), dark = col('#37383a');
  const blue = col('#55758c'), trim = col('#b3b7b4'), wall = col('#775849');
  const glass = col('#434f56'), deck = col('#7c6a5b'), red = col('#964a34');
  let datum = at(x,z);
  const p = (s,q,h) => { const [a,b] = xy(s,q); return [a,datum+h,b]; };
  const bar = (a,b,w,h,c) => beam(batch,p(...a),p(...b),w,h,c);
  const box = (s,q,y,l,w,h,c) => bar([s-l/2,q,y+h/2],[s+l/2,q,y+h/2],w,h,c);
  const bottom = (s,q) => at(...xy(s,q))-datum-.45;
  function block(s,q,l,w) {
    collision?.insert([[[s-l/2,q-w/2],[s+l/2,q-w/2],[s+l/2,q+w/2],[s-l/2,q+w/2]].map(v=>xy(...v))]);
  }
  function roof(a,b,n,f,h,rise,c) {
    const q = (n+f)/2;
    for (const edge of [n-.22,f+.22]) {
      bar([a-.25,edge,h],[b+.25,edge,h],.24,.29,steel);
      batch.quad(p(a-.25,edge,h),p(b+.25,edge,h),p(b+.25,q,h+rise),p(a-.25,q,h+rise),c);
      for (const s of [a,b]) bar([s,edge,h],[s,q,h+rise],.18,.22,steel);
    }
    bar([a-.25,q,h+rise],[b+.25,q,h+rise],.18,.13,trim);
  }
  const ground = Math.min(-.5, ...survey.portalFloors.map(v=>at(...v)-datum-.42));
  for (const q of [-17.04,16.32]) {
    box(-3.36,q,ground,26.96,.34,14.2-ground,wall);
    box(-3.36,q,14.2,26.96,.34,7.82,blue);
    box(-3.36,q,16.4,27,.39,2.47,glass);
    for (let i=0;i<=9;i++) box(-16.68+2.96*i,q,16.4,.105,.46,2.5,trim);
    for (let s=-16.65;s<=10;s+=6.61) box(s,q,ground,.34,.55,22-ground,steel);
    block(-3.36,q,27,.46);
  }
  for (const [s,n,f] of [[-16.84,-11,12.9],[10.14,-12,12.5]]) {
    const clear=7.3;
    for (const [a,b] of [[-17,n-3],[n+3,f-3],[f+3,16.4]]) {
      box(s,(a+b)/2,ground,.36,b-a,clear-ground,wall);
      block(s,(a+b)/2,.46,b-a);
    }
    box(s,-.32,clear,.36,33.7,14.2-clear,wall);
    box(s,-.32,14.2,.36,33.7,7.84,blue);
    batch.face(p(s,-17.2,22),p(s,16.56,22),p(s,-.32,24.26),blue);
    for (const q of [n,f]) {
      for (const edge of [q-3,q+3]) box(s,edge,ground,.72,.22,clear-ground,trim);
      box(s,q,clear,.76,6.3,.29,trim);
    }
    for(let i=0;i<8;i++)box(s,-14.2+i*4,16.45,.46,3.55,2.2,glass);
  }
  roof(-16.84,10.14,-17.05,16.41,22,2.26,col('#a6acaf'));
  // Open runways. The bridges are shown in one representative position.
  function runway(a,b,n,f,h,count,bridges) {
    const mid=(f+n)/2, span=f-n;
    for (const q of [n,f]) {
      for(let j=0;j<=count;j++) {
        const s=a+(b-a)*j/count, y=bottom(s,q);
        box(s,q,y,1.28,1.28,.96,deck);
        box(s,q,y,.52,.55,h-y,steel);
        bar([s,q,h-1.9],[s+(j<count?1.52:-1.52),q,h-.8],.21,.18,steel);
        block(s,q,1.25,1.25);
        if ((j===1||j===count-2)&&j<count) {
          const next=s+(b-a)/count;
          bar([s,q,.4],[next,q,h-1],.16,.15,steel);
          bar([s,q,h-1],[next,q,.4],.16,.15,steel);
        }
      }
      box((a+b)/2,q,h-1,b-a,.6,1,steel);
      box((a+b)/2,q,h,b-a,.18,.21,rail);
    }
    for (const [s,t,paint] of bridges) {
      for(const off of [-1.45,1.45]) box(s+off,mid,h+.24,.68,span+1.35,1.39,paint);
      for (const edge of [n,f]) box(s,edge,h+.16,4.72,1.04,.6,dark);
      box(s,t,h+1.65,4.6,3.52,.53,steel);
      box(s,t,h+2.18,2.85,2,.79,paint);
      box(s,f-2.5,h-1.83,2.11,1.94,2.05,paint);
      box(s,f-2.5,h-.98,2.18,2,1.06,glass);
      for (const off of [-.56,.56]) bar([s+off,t,h+1.6],[s+off,t,6.7],.072,.072,dark);
      box(s,t,6.44,1.5,.76,.43,dark);
    }
  }
  runway(-89,-17.4,-15.5,17.72,11.8,12,[[-75,-1,red],[-56,5,deck],[-27,-5,rail]]);
  for(const q of [-5,5])box(-54,q,bottom(-54,q),65,.59,1.77,deck);
  datum=at(...xy(161,16));
  runway(120,198,3.1,28.4,10.6,13,[[144,23,steel]]);
  roof(171.5,179.8,3.1,28.4,14.5,.67,col('#a56351'));
  for(const s of [171.7,179.6]) {
    for (const q of [3.1,28.4])box(s,q,9.72,.32,.34,4.8,steel);
    box(s,15.75,14.1,.33,25.5,.45,steel);
  }
}
