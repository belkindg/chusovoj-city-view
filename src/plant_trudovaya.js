import { towerYard, switchWing, cableTurn } from './plant_workshops.js';
import * as THREE from 'three';
import { beam, chimney, disc, dome, pipe, railing, shell, truss } from './plant.js';
import { hallDetails, polygonHall, wallText } from './plant_halls.js';
import { text } from './plant_square.js';
import { accessFor } from './plant_access.js';
import { drawVehicle, groundedVehicleFrame } from './vehicles.js';
import layout from './plant_trudovaya.json';
import boundary from './plant_boundary.json';
import hallSettings from './plant_halls.json';

const color = value => new THREE.Color(value);
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const lift = ([x, y, z], h) => [x, y + h, z];
const xyz = ([x, z], y) => [x, y, z];
const plan = ([x, , z]) => [x, z];
const distance = ([x, z], [u, v]) => Math.hypot(u - x, v - z);
const edges = ring => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const average = ring => ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
const STEEL = color('#443f38'), RUST = color('#624d3e'), IRON = color('#282b29');
const ALUMINIUM = color('#bec7c9'), CONCRETE = color('#aaa69a'), WHITE = color('#e5e4dc');
const TEAL = color('#688a8c'), WALK = color('#626660'), CORRUGATED = color('#a9adad');
const CREAM = color('#e8dfc7'), OCHRE = color('#ba9252'), SLATE = color('#545853');

// OSM ways 1030823627 and 1030823628. Identify by endpoints, independent
// of the order of rows in city.json. Keep the ground paths to the steps.
function joins(flat, a, b) {
  const at = (i, p) => Math.hypot(flat[i] - p[0], flat[i + 1] - p[1]) < .35;
  const end = flat.length - 2;
  return (at(0, a) && at(end, b)) || (at(end, a) && at(0, b));
}
export function isMillFootbridge(flat) {
  const { center, supports, worksSpan } = layout.south;
  return joins(flat, center, supports[1]) || joins(flat, center, worksSpan.at(-1));
}
// The cast-panel model replaces these generic fence runs, including the
// fragment at the railway gate on the eastern approach.
export function hasMillWall(flat) {
  return flat.length === 4 && (joins(flat, [363.6,264.5], [552.4,161.5]) ||
    joins(flat, [481.5,-14.3], [447.2,-73.7]) || joins(flat, [575.2,147], [573.2,143.5]));
}
// Facade colour corrections for plant halls that stand on the street line (profiles are read at render time).
for (const [id, { note, ...patch }] of Object.entries(layout.hallOverrides ?? {})) {
  if (hallSettings.halls?.[id]) Object.assign(hallSettings.halls[id], patch);
}

function facade(a, b, datum = 0, side = 1) {
  const length = distance(a, b), u = (b[0] - a[0]) / length, v = (b[1] - a[1]) / length;
  const p = (s, y, offset = 0) => [a[0] + u * s - side * v * offset, datum + y, a[1] + v * s + side * u * offset];
  const station = ([x, z]) => (x - a[0]) * u + (z - a[1]) * v;
  return { p, length, station };
}

function exterior(ring) {
  const sum = edges(ring).reduce((a, [p, q]) => a + p[0] * q[1] - p[1] * q[0], 0);
  return -Math.sign(sum);
}

function panel(batch, p, a, b, lo, hi, paint, d = 0) {
  if (b <= a || hi <= lo) return;
  batch.quad(p(a, lo, d), p(b, lo, d), p(b, hi, d), p(a, hi, d), paint);
}

function flat(batch, ring, y, paint) {
  const points = ring.map(([x, z]) => new THREE.Vector2(x, -z));
  for (const face of THREE.ShapeUtils.triangulateShape(points, [])) {
    batch.face(...face.map(i => xyz(ring[i], y)), paint);
  }
}

function solid(batch, ring, bottom, top, walls, roof = walls, id) {
  for (const [a, b] of edges(ring)) {
    batch.quad(xyz(a, bottom), xyz(b, bottom), xyz(b, top), xyz(a, top), walls);
  }
  flat(batch, ring, top, roof);
}

function footprint(p, a, b, q0, q1) {
  return [p(a, 0, q0), p(b, 0, q0), p(b, 0, q1), p(a, 0, q1)].map(plan);
}

function glass(batch, p, a, b, low, high, cols, rows, { trim = WHITE, depth = 0.07, tint = 0 } = {}) {
  const panes = ['#526268', '#6f8083', '#465453', '#657275', '#809091', '#555757'].map(color);
  panel(batch, p, a - 0.055, b + 0.055, low - 0.065, high + 0.06, color('#6b6155'), depth);
  panel(batch, p, a, b, low, high, trim, depth + 0.012);
  const w = (b - a) / cols, h = (high - low) / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = a + i * w, y = low + j * h;
      panel(batch, p, x + 0.049, x + w - 0.041, y + 0.043, y + h - 0.039,
        panes[(tint + i * 3 + j * 5) % panes.length], depth + 0.022);
    }
  }
}

function sign(batch, p, center, y, width, monochrome = false, short = false) {
  const front = (x, z) => p(center + x * width, y + z * width, 0.012);
  const red = monochrome ? IRON : color('#bc272c'), grey = monochrome ? IRON : color('#626e70');
  batch.quad(front(-0.5, 0.81), front(0.5, 0.81), front(0.5, 0.65), front(-0.5, 0.65), red);
  batch.face(front(-0.34, 0.65), front(0.34, 0.65), front(0, 0.36), red);
  batch.quad(front(-0.5, 0.60), front(-0.32, 0.60), front(0.12, 0.15), front(0, 0.01), grey);
  batch.quad(front(0.5, 0.60), front(0.32, 0.60), front(-0.12, 0.15), front(0, 0.01), grey);
  if (short) {
    wallText(batch, (s, h) => p(center + s, y - width * 0.37 + h, 0.013), 'ЧМЗ', width * 0.044, grey);
  }
}

function legend(batch, p, center, height, width) {
  for (const [i, line] of ['ЧУСОВСКОЙ', 'МЕТАЛЛУРГИЧЕСКИЙ', 'ЗАВОД'].entries()) {
    const unit = width / 100;
    wallText(batch, (s, y) => p(center + s, height + y - i * unit * 9, 0.014), line, unit, IRON);
  }
}

function grille(batch, p, a, b, lo, hi, paint = IRON, gap = 0.15) {
  panel(batch, p, a, b, lo, lo + 0.049, paint);
  panel(batch, p, a, b, hi - 0.049, hi, paint);
  const count = Math.ceil((b - a) / gap);
  for (let i = 0; i <= count; i++) {
    const x = a + (b - a) * i / count, w = i === 0 || i === count ? 0.045 : 0.02;
    panel(batch, p, x - w, x + w, lo, hi, paint, 0.004);
  }
}

function siding(batch, p, a, b, base, top, frieze) {
  const strips = [0.32, 0.87, 1.84, 2.62, 3.48, 4.04, top - frieze, top];
  let bottom = base;
  for (const [i, y] of strips.entries()) {
    const high = Math.min(y, top);
    const paint = i === 0 ? SLATE : i === strips.length - 1 ? color('#bfc6c7') : i % 2 ? OCHRE : CREAM;
    panel(batch, p, a, b, bottom, high, paint, 0.033);
    const seam = paint.clone().multiplyScalar(0.86);
    for (let h = bottom + 0.12; h < high - 0.03; h += 0.125) panel(batch, p, a, b, h, h + 0.011, seam, 0.04);
    bottom = Math.max(bottom, high);
  }
}

function centralGate(batch, near, at, spec) {
  const [a, b] = spec.front;
  const datum = at(...a);
  const { p, length } = facade(a, b, datum);
  const roof = footprint(p, 0, length, 0, -spec.depth);
  const [gateA, gateB, head] = spec.gate;
  const [e0, e1] = spec.entry, half = (e0 + e1) / 2, open = [2.71, 3.67];
  // The roof takes in the survey outline. The two rooms stop at the edge of the internal road.
  const room = line => line.map(([s, q]) => plan(p(s, 0, q)));
  const left = room([[0, 0], [open[0], 0], [open[0], -1.33], [open[1], -1.33], [open[1], 0],
    [gateA, 0], [gateA, -8.02], [2.5, -10.56], [1.55, -spec.depth], [0, -spec.depth]]);
  const right = room([[gateB, 0], [length, 0], [length, -3.72], [gateB, -5.89]]);
  const ground = Math.min(...roof.map(v => at(...v))) - 0.25;
  for (const [i, ring] of [left, right].entries()) {
    solid(batch, ring, ground, datum + head, color('#b9a585'), SLATE, `central-kpp-wing-${i + 1}`);
  }
  solid(batch, roof, datum + head, datum + spec.parapet, color('#d2d2c9'), color('#6e6c63'));
  siding(batch, p, 0, open[0], -0.24, spec.parapet, spec.frieze);
  siding(batch, p, open[1], gateA, -0.24, spec.parapet, spec.frieze);
  siding(batch, p, ...open, 3.03, spec.parapet, spec.frieze);
  siding(batch, p, gateB, length, -0.24, spec.parapet, spec.frieze);
  siding(batch, p, gateA, gateB, head, spec.parapet, spec.frieze);
  const edgePaint = color('#d4d2c8');
  for (const s of [gateA, gateB]) {
    beam(batch, p(s, 0.08, 0.02), p(s, head, 0.02), 0.14, 0.15, edgePaint);
  }
  beam(batch, p(gateA, head, 0.02), p(gateB, head, 0.02), 0.15, 0.16, edgePaint);
  const door = (s, y, q = 0) => p(s, y, 0.068 + q);
  glass(batch, door, e0, e1, 2.56, 3.02, 4, 1, { tint: 2 });
  for (const [l, r, n] of [[e0, open[0], 2], [open[1], e1, 1]]) {
    glass(batch, door, l, r, .57, 2.56, n, 1, { tint: 2 });
    panel(batch, door, l, r, .57, 1.36, WHITE, .12);
  }
  panel(batch, door, ...open, .55, 2.58, color('#454748'), -1.34);
  for (const x of [e0, open[0], open[1], e1]) {
    panel(batch, door, x - 0.026, x + 0.026, 0.57, 3.03, color('#f1efe5'), 0.135);
  }
  const lip = [e0 - 0.29, e1 + 0.29], edge = 2.0;
  near.add(p(half, 0), steps => {
    const [l, r] = lip, tread = color('#96978c'), riser = color('#7d7d72');
    for (let i = 0; i < 4; i++) {
      const front = edge + .43 - i * .29, back = i === 3 ? 0 : front - .29;
      const y = .14 * (i + 1), low = i === 0 ? -.12 : y - .14;
      steps.quad(p(l, y, front), p(r, y, front), p(r, y, back), p(l, y, back), tread);
      steps.quad(p(l, low, front), p(r, low, front), p(r, y, front), p(l, y, front), riser);
      for (const s of lip) steps.quad(p(s, -.12, front), p(s, -.12, back), p(s, y, back), p(s, y, front), riser);
    }
  });
  const h = 3.17, ridge = 4.68, blue = color('#2e4c69');
  for (const s of lip) {
    beam(batch, p(s, 0.44, edge + 0.08), p(s, h, edge + 0.08), 0.105, 0.105, WHITE);
  }
  for (const [s, paint] of [[lip[0] - 0.14, blue], [lip[1] + 0.14, color('#365875')]]) {
    batch.quad(p(s, h, -0.035), p(s, h, edge + 0.21), p(half, ridge, edge + 0.22), p(half, ridge, -0.035), paint);
    beam(batch, p(s, h, edge + 0.23), p(half, ridge, edge + 0.23), 0.084, 0.094, WHITE);
  }
  beam(batch, p(lip[0] - 0.14, h, edge + 0.21), p(lip[1] + 0.14, h, edge + 0.21), 0.135, 0.10, color('#607985'));
  batch.face(p(lip[0] - 0.12, h, edge + 0.17), p(lip[1] + 0.12, h, edge + 0.17), p(half, ridge, edge + 0.17),
    color('#365568'));
  const [l, r, top] = spec.pylon;
  solid(batch, footprint(p, l, r, -0.27, 0.42), ground, datum + top, color('#dedfdb'), WHITE);
  solid(batch, footprint(p, l + 0.21, r - 0.23, 0.42, 0.52), datum + .10, datum + top - 0.025, WHITE);
  const pyl = (s, y, q = 0) => p(s, y, q + 0.52);
  sign(batch, pyl, (l + r) / 2, top - 1.61, 1.05, false, true);
  const apron = [
    [gateA -.08, gateB + .08, -5.9], [gateA -.08, gateB + .08, 0],
    [gateA -.31, gateB + .34, 2.3], [gateA -.45, gateB + .51, 5.68],
  ].map(([l, r, q]) => [l, r].map(s => {
    const v = plan(p(s, 0, q));
    return xyz(v, at(...v) + .088);
  }));
  for (let i = 1; i < apron.length; i++) {
    batch.quad(...apron[i - 1], apron[i][1], apron[i][0], color('#666862'));
  }
  const island = [[l + .08, .58], [r + .32, .58], [r + .27, 1.62], [r - .22, 2.03],
    [l + .56, 2.06], [l + .11, 1.74]].map(([s, q]) => plan(p(s, 0, q)));
  solid(batch, island, datum -.19, datum + .14, color('#a9a79b'), color('#505845'));
  for (let i = 0; i < 9; i++) {
    const s = l + .25 + i * .32, z = 1.19 + (i % 3) * .17, [x, , worldZ] = p(s, 0, z);
    dome(batch, x, worldZ, datum + .13, .17 + (i % 2) * .05, .18, color(i % 4 === 0 ? '#b2a16e' : '#5d6a49'), 6);
  }
  near.add(p(half, 0), detail => {
    const s = open[0] + .19, y = 1.44;
    beam(detail, p(s, .53, -.79), p(s, y, -.79), .20, .19, ALUMINIUM);
    for (const [x, h, q] of [[s + .60, y + .01, -.61], [s + .52, y - .32, -1.16], [s + .46, y - .27, -.41]]) {
      beam(detail, p(s, y, -.76), p(x, h, q), .035, .035, ALUMINIUM);
    }
    for (const x of [gateA + 0.11, gateB - 0.11]) {
      const direction = x < (gateA + gateB) / 2 ? 1 : -1;
      const leaf = (s, y, q = 0) => p(x + direction * s * 0.53, y, -0.08 - s * 0.85 + q);
      grille(detail, leaf, 0, (gateB - gateA) / 2, 0.10, head - 0.17);
      for (const h of [0.66, 3.64]) {
        panel(detail, leaf, 0, 1.95, h, h + 0.055, IRON);
        for (let s = 0.19; s < 1.96; s += 0.24) {
          for (let i = 0; i < 8; i++) {
            const ring = t => leaf(s + 0.085 * Math.cos(t), h + 0.15 + 0.085 * Math.sin(t), 0.016);
            const a = i * Math.PI / 4, b = (i + 1) * Math.PI / 4;
            detail.quad(ring(a), ring(b), lift(ring(b), 0.021), lift(ring(a), 0.021), IRON);
          }
        }
      }
    }
  });
}

function railingPanels(batch, a, b, at, plinth = 0.13, height = 0.95, masonry = false) {
  const length = distance(a, b), count = Math.max(1, Math.round(length / (masonry ? 3.4 : 2.55)));
  const post = masonry ? color('#86483b') : IRON;
  for (let i = 0; i < count; i++) {
    const x = mix(a, b, i / count), z = mix(a, b, (i + 1) / count);
    const { p, length: w } = facade(x, z, (at(...x) + at(...z)) / 2);
    solid(batch, footprint(p, 0, w, -0.10, 0.10), -0.11 + p(0, 0)[1], p(0, plinth)[1], masonry ? post : CONCRETE);
    grille(batch, p, 0.06, w - 0.06, plinth, height);
    for (const s of i === 0 ? [0, w] : [w]) {
      const base = p(s, -0.16), top = p(s, height + 0.14), size = masonry ? 0.48 : 0.13;
      beam(batch, base, top, size, size, post);
      beam(batch, p(s - size * .6, height + .12), p(s + size * .6, height + .12), size * 1.2, 0.085, post);
    }
  }
}

// The common footprint includes the low room at the checkpoint (PastVu 2517030, July 2013 street view).
function officeParts(hall) {
  const [front, seat, se, sw, nw, notch, back, joint] = hall.rings[0];
  const corner = nw.map((c, i) => c + se[i] - sw[i]);
  return { ring: [corner, se, sw, nw], wing: [front, joint, back, notch, corner, seat] };
}

function office(batch, near, at, hall, spec) {
  const { ring, wing } = officeParts(hall), levels = hall.rings[0].map(v => at(...v)).sort((a, b) => a - b);
  const datum = levels[Math.floor(levels.length / 2)], bottom = levels[0] - datum - .28, h = spec.eave;
  const roof = color('#747068'), coping = color('#64564b'), lower = color('#895747');
  const upper = color('#b6966f'), stair = color('#ac7453'), plinth = color('#8a8a86');
  const units = [];
  const band = color('#9a9fa3'), seam = color('#c9b49a');
  const street = facade(ring[1], ring[0], datum), center = street.station(spec.stairBay);
  const bay0 = center - 2.24, bay1 = center + 2.24;

  function clad(f, main, facadeIndex) {
    const { p, length: w } = f, splits = main ? [0, bay0, bay1, w] : [0, w];
    panel(batch, p, 0, w, bottom, .9, plinth);
    panel(batch, p, 0, w, .9, 6.4, lower);
    panel(batch, p, 0, w, 6.4, 6.83, band, .036);
    near.add(p(w / 2, 3), detail => {
      for (let y = 1.0; y < 6.37; y += .21) {
        panel(detail, p, 0, w, y, y + .014, color('#a07661'), .012);
      }
    });
    for (let i = 1; i < splits.length; i++) {
      const a = splits[i - 1], b = splits[i], stairBay = main && i === 2;
      const top = stairBay ? h - .60 : h + .38, fill = stairBay ? stair : upper;
      panel(batch, p, a, b, 6.83, top, fill);
      panel(batch, p, a, b, top - .145, top, coping, .06);
      batch.quad(p(a, top, -.21), p(b, top, -.21), p(b, top, .064), p(a, top, .064), coping);
      const columns = Math.max(1, Math.round((b - a - .12) / (stairBay ? 1.85 : 3.12)));
      for (let j = 0; j < columns; j++) {
        const pitch = (b - a) / columns, x = a + pitch * (j + .5);
        for (let k = 0; k < 9; k++) {
          const y = 1.43 + k * 2.94;
          const y0 = Math.max(6.83, y - .57), y1 = Math.min(y + 2.32, top - .16);
          const tile = fill.clone().multiplyScalar(.91 + ((j * 11 + k * 7 + facadeIndex) % 8) * .024);
          panel(batch, p, x - pitch / 2 + .014, x + pitch / 2 - .014, y0, y1, tile, .019);
          if (w < 4.5 || main && k < 2 && Math.abs(x - center) < 4.45 ||
            k < 2 && (main && x > w - 2.4 || facadeIndex === 4 && x < 7.1)) continue;
          const hw = Math.min(pitch * (stairBay ? .28 : j % 3 === 1 ? .31 : .245), .89);
          if (x - hw < a || x + hw > b) continue;
          glass(batch, p, x - hw, x + hw, y, y + 1.39, hw > .60 ? 2 : 1, 1, { tint: (j + k * 3) % 6 });
          panel(batch, p, x - hw - .1, x + hw + .1, y - .10, y - .02, color('#c2b7a5'), .105);
          // outdoor units of split air conditioners (modernized by 2011): street side and ends, a few at the back
          const conditioner = facadeIndex === 3 ? (j * 5 + k * 3) % 11 === 0 : (j * 7 + k * 5 + facadeIndex * 3) % 6 === 0;
          if (k >= 1 && !stairBay && conditioner) units.push([p, x + hw * .45, y - .7]);
        }
        if (!stairBay && w > 6) panel(batch, p, x - .27, x + .27, top - .7, top - .46, color('#4a4540'), .04);
      }
      near.add(p((a + b) / 2, 10), detail => {
        for (let y = 6.83; y < top - .55; y += 2.94) {
          panel(detail, p, a, b, y, y + .036, seam, .026);
          for (let s = a + .14; s < b - .16; s += .38) {
            const jitter = (Math.floor(s * 133) + Math.floor(y * 81) + facadeIndex * 7) % 23;
            const high = Math.min(y + .22 + jitter * .104, top - .23);
            detail.face(p(s, high, .029), p(s + .08 + jitter * .004, high + .027, .029),
              p(s + .037, high + .105, .029), fill.clone().multiplyScalar(.82 + (jitter % 6) * .067));
          }
        }
        for (let j = 1; j < columns; j++) {
          const x = a + (b - a) * j / columns;
          panel(detail, p, x - .014, x + .014, 6.83, top - .26, seam, .028);
        }
      });
    }
  }
  flat(batch, ring, datum + h - .85, roof);
  for (const [i, [a, b]] of edges(ring).entries()) {
    clad(facade(b, a, datum), i === 0, i + 1);
  }
  for (const s of [bay0, bay1]) {
    batch.quad(street.p(s, h - .6), street.p(s, h - .6, -0.23),
      street.p(s, h + .38, -0.23), street.p(s, h + .38), coping);
  }

  const vp = street.p, a = center - 4.47, b = center + 4.47, front = 2.73, high = 6.28;
  const sill = .62, bayLeft = center - 2.76, bayRight = center + 2.76;
  const wings = [[a, bayLeft], [bayRight, b]];
  solid(batch, footprint(vp, a, b, 0, front), datum + bottom, datum + sill, plinth);
  solid(batch, footprint(vp, bayLeft - .14, bayRight + .14, .0, front + .14), datum + high - .14, datum + high + .1,
    band, roof);
  const lobby = (s, y, q = 0) => vp(s, y, front + q);
  glass(batch, lobby, bayLeft, bayRight, sill, high - .13, 4, 4, { tint: 4 });
  for (const s of [bayLeft, bayRight]) {
    const side = facade(plan(vp(s, 0, 0)), plan(vp(s, 0, front)), datum, s === bayLeft ? 1 : -1);
    glass(batch, side.p, .06, side.length - .07, sill, high - .13, 2, 4, { tint: 4 });
  }
  for (const [l, r] of wings) {
    solid(batch, footprint(vp, l, r, 0, front -.43), datum + 2.89, datum + 3.11, band, roof);
    glass(batch, (s, y, q = 0) => vp(s, y, front - .43 + q), l + .08, r - .08, sill, 2.88, 2, 2);
  }
  for (let i = 0; i < 3; i++) {
    solid(batch, footprint(vp, bayLeft - .18, bayRight + .18, front - .08, front + .91 - i * .28),
      datum - .12, datum + .18 * (i + 1), CONCRETE);
  }
  for (const [l, r] of [[0.2, a - .22], [b + .23, street.length - 2.65]]) {
    railingPanels(batch, plan(vp(l, 0, 4.5)), plan(vp(r, 0, 4.5)), at, .16);
  }
  const bank = facade(wing[0], wing[1], datum);
  solid(batch, wing, datum + bottom, datum + 6.1, color('#b9a585'), roof);
  siding(batch, bank.p, 0, bank.length, bottom, 6.1, 1.3);
  const bp = (s, y, q = 0) => bank.p(s + bank.length - 5.45, y, q);
  const blueRoof = color('#35547c');
  glass(batch, bp, 2.20, 3.63, .23, 2.42, 2, 2);
  batch.quad(bp(.3, 2.89, .042), bp(4.44, 2.89, .042),
    bp(4.44, 2.47, 1.25), bp(.3, 2.47, 1.25), blueRoof);
  beam(batch, bp(.3, 2.47, 1.25), bp(4.44, 2.47, 1.25), .12, .11, blueRoof);
  for (const s of [.39, 4.35]) beam(batch, bp(s, .03, 1.2), bp(s, 2.47, 1.2), .073, .073, WHITE);
  const mast = mix(ring[3], ring[2], .34);
  beam(batch, xyz(mast, datum + h - .84), xyz(mast, datum + h + 3.3), .062, .062, color('#767c79'));
  officeRoof(batch, ring, datum, h);
  officeRear(batch, near, at, ring, datum, h);
  near.add(xyz(average(ring), datum), detail => {
    for (const [p, x, y] of units) {
      beam(detail, p(x, y + .27, .02), p(x, y + .27, .34), .82, .56, color('#e9e9e4'));
      panel(detail, p, x - .33, x + .1, y + .06, y + .48, color('#8c9091'), .345);
      beam(detail, p(x - .3, y - .02, .1), p(x - .3, y - .02, .36), .04, .04, color('#9a9c9a'));
      beam(detail, p(x + .3, y - .02, .1), p(x + .3, y - .02, .36), .04, .04, color('#9a9c9a'));
    }
  });
}

// Flat roof behind the parapet: lift machine rooms, vent shafts, antenna masts (GSV 2013, wikimapia 2011).
function officeRoof(batch, ring, datum, h) {
  const y = datum + h - .85, centre = mix(mix(ring[0], ring[2], .5), mix(ring[1], ring[3], .5), .5);
  const length = distance(ring[0], ring[1]), width = distance(ring[1], ring[2]);
  const u = [(ring[1][0] - ring[0][0]) / length, (ring[1][1] - ring[0][1]) / length];
  const v = [(ring[2][0] - ring[1][0]) / width, (ring[2][1] - ring[1][1]) / width];
  const at = (s, q) => [centre[0] + u[0] * s + v[0] * q, centre[1] + u[1] * s + v[1] * q];
  const box = (s, q, a, b) => [at(s - a, q - b), at(s + a, q - b), at(s + a, q + b), at(s - a, q + b)];
  for (const s of [-6.2, 5.8]) solid(batch, box(s, -.6, 2.3, 1.7), y, y + 2.75, color('#a3876a'), color('#66625b'));
  for (const [s, q] of [[-14, 2.2], [-1.5, 2.6], [11.5, 2.4], [16.5, -2.4], [-17.5, -2.2]]) {
    solid(batch, box(s, q, .55, .55), y, y + 1.15, color('#9c8a74'), color('#5f5b55'));
  }
  const mast = at(.4, 3.1), steel = color('#8f9594');
  beam(batch, xyz(mast, y), xyz(mast, y + 8.4), .09, .09, steel);
  for (const k of [3.2, 5.6, 7.6]) beam(batch, xyz(mast, y + k), xyz(at(.4, 3.1 - .9), y + k), .04, .04, steel);
  for (const [s, q, t] of [[-9, 3.6, 3.4], [9.5, 3.4, 2.6], [14, -3.2, 4.2]]) {
    beam(batch, xyz(at(s, q), y), xyz(at(s, q), y + t), .05, .05, steel);
  }
  const dish = at(-3.4, 3.2);
  beam(batch, xyz(dish, y), xyz(dish, y + 1.1), .07, .07, steel);
  shell(batch, dish[0], dish[1], y + 1.05, y + 1.25, .05, .42, color('#d9dad6'), 10);
}

// Back of the office to the plant yard (macos 12.2010): long flat canopy on posts, two porches with handrails,
// doors with blue plates, downpipes.
function officeRear(batch, near, at, ring, datum, h) {
  const { p, length } = facade(ring[3], ring[2], datum), cy = 3.05, depth = 2.1;
  const ground = s => at(...plan(p(s, 0, depth))) - datum;
  batch.quad(p(1.2, cy + .22, .03), p(length - 1.2, cy + .22, .03), p(length - 1.2, cy + .12, depth), p(1.2, cy + .12, depth),
    color('#8f9396'));
  batch.quad(p(1.2, cy, .03), p(length - 1.2, cy, .03), p(length - 1.2, cy, depth), p(1.2, cy, depth), color('#6d7072'));
  panel(batch, (s, y, q = 0) => p(s, y, depth + q), 1.2, length - 1.2, cy - .05, cy + .25, color('#b9bcbd'), .01);
  for (let s = 1.5; s < length - 1; s += 4.6) beam(batch, p(s, ground(s) - .1, depth - .12), p(s, cy, depth - .12), .11, .11, color('#55595b'));
  for (const t of [.31, .69]) {
    const s = length * t, top = .62, steps = 4, rise = top / steps;
    solid(batch, footprint(p, s - 1.5, s + 1.5, 0, 1.55), datum + ground(s) - .2, datum + top, CONCRETE, color('#8d8c84'));
    for (let i = 0; i < steps - 1; i++) {
      solid(batch, footprint(p, s - 1.1, s + 1.1, 1.55, 1.55 + .32 * (steps - 1 - i)), datum + ground(s) - .2,
        datum + rise * (i + 1), CONCRETE.clone().multiplyScalar(.96), color('#8d8c84'));
    }
    panel(batch, p, s - .65, s + .65, top, top + 2.15, color('#4b4f52'), .04);
    panel(batch, p, s + .8, s + 1.25, top + 1.45, top + 1.75, color('#2f5aa0'), .05);
    for (const side of [-1.15, 1.15]) {
      railing(batch, [p(s + side, top, 1.55), p(s + side, rise * .5, 1.55 + .32 * (steps - 1))], color('#3a3d3e'));
    }
  }
  for (const s of [.35, length * .5, length - .35]) {
    beam(batch, p(s, ground(s) + .1, .16), p(s, h + .25, .16), .12, .12, color('#8e9192'));
  }
  near.add(p(length / 2, 0), detail => {
    for (let s = 1.5; s < length - 1.2; s += 1.15) beam(detail, p(s, cy + .02, .1), p(s, cy + .02, depth - .1), .05, .06, color('#5b5f61'));
  });
}

function officeOutline(batch, at, hall, spec) {
  const { ring, wing } = officeParts(hall), levels = hall.rings[0].map(v => at(...v)).sort((a, b) => a - b);
  const datum = levels[Math.floor(levels.length / 2)];
  solid(batch, wing, levels[0] - .28, datum + 6.1, color('#b9a585'), color('#747068'));
  solid(batch, ring, levels[0] - .28, datum + 6.4, color('#895747'));
  solid(batch, ring, datum + 6.4, datum + 6.83, color('#9a9fa3'));
  solid(batch, ring, datum + 6.83, datum + spec.eave + .38, color('#b49c80'), color('#747068'));
}

function pier(batch, at, p, top, width, id, depth = width, fill = RUST) {
  beam(batch, xyz(p, at(...p) - .14), xyz(p, top), width, depth, fill);
  // whitewashed foot of the column (zavodfoto 10.2013: columns of racks along the drives)
  beam(batch, xyz(p, at(...p) - .14), xyz(p, Math.min(top - .3, at(...p) + 1.5)), width + .04, depth + .04, WHITE);
}

function northGate(batch, near, at, spec) {
  const { front, clearance, depth, fascia } = spec, datum = at(...mix(...front, .5));
  const { p, length } = facade(...front, datum), top = clearance + fascia;
  const roof = footprint(p, 0, length, 0, -depth), zinc = color('#bcc4c4');
  solid(batch, roof, datum + clearance, datum + top - .23, zinc, color('#82877f'));
  solid(batch, footprint(p, 2.76, length - 2.22, .11, -.86), datum + clearance - .035, datum + top + .06, zinc);
  const signP = (s, y, d = 0) => p(s, y, d + .11);
  sign(batch, signP, length * .32, clearance + .28, .95, true);
  legend(batch, signP, length * .57, clearance + .79, 3.64);
  for (const q of [-1.08, -9.08, -depth + .93]) {
    for (const s of [.63, 7.63, length - .71]) {
      pier(batch, at, plan(p(s, 0, q)), datum + clearance, .26, 'north-gate', .34, STEEL);
    }
    beam(batch, p(.28, clearance - .10, q), p(length - .29, clearance - .10, q), .29, .31, STEEL);
  }
  const booth = footprint(p, 8.26, 11.51, -8.85, -12.35);
  const y = at(...average(booth)) - datum;
  solid(batch, booth, datum + y - .23, datum + y + 2.65, color('#d9d8ce'), SLATE, 'north-gate-booth');
  solid(batch, footprint(p, 8.13, 11.64, -8.72, -12.47), datum + y + 2.60, datum + y + 2.77, SLATE);
  glass(batch, (s, h, q = 0) => p(s, h, q - 8.85), 8.5, 11.29, y + 1.17, y + 2.26, 3, 1);
  near.add(p(length / 2, 0), detail => {
    const apron = -5.15;
    for (const s of [6.44, 12.2]) {
      const base = at(...plan(p(s, 0, apron))) - datum;
      beam(detail, p(s, base, apron), p(s, base + 1.05, apron), .24, .25, color('#bc9347'));
      for (let i = 0; i < 8; i++) {
        beam(detail, p(s - i * .68, base + .94 + i * .025, apron),
          p(s - (i + 1) * .68, base + .94 + i * .025 + .025, apron), .092, .093,
          i % 2 === 0 ? WHITE : color('#a83b2e'));
      }
    }
    for (let s = 2.89; s < length - 2.31; s += .28) {
      panel(detail, signP, s, s + .016, clearance + .025, top + .055, color('#a5adac'), .006);
    }
  });
}

function bridgeSide(batch, near, a, b, width, paint, opening = 0) {
  const { p, length } = facade(plan(a), plan(b));
  const at = (s, height, q = 0) => lift(p(s, height, q), a[1] + (b[1] - a[1]) * s / length);
  const edge = width / 2 - .11;
  const girder = color('#829c9e'), web = color('#536d70'), flange = color('#445553');
  const sleeper = color('#726556'), fastening = color('#676157');
  batch.routes.deck(a, b, width - .12);
  for (const q of [-edge, edge]) {
    const side = (s, h, offset = 0) => at(s, h, q + offset);
    // Two deep plate girders, with actual flanges and web stiffeners.
    beam(batch, side(0, -.732), side(length, -.732), .075, .936, girder);
    beam(batch, side(0, -1.19), side(length, -1.19), .344, .068, flange);
    beam(batch, side(0, -.26), side(length, -.26), .324, .061, web);
    const bays = Math.max(1, Math.round(length / 2.14));
    for (let k=0; k<=bays; k++) {
      const s = length * k / bays, offset = .052 * Math.sign(q);
      beam(batch, side(s, -1.16, offset), side(s, -.29, offset), .185, .047, web);
    }
    if (Math.sign(q) === opening) continue;
    for (const [y, size] of [[.145,.053],[.973,.051],[1.115,.069]])
      beam(batch,side(0,y),side(length,y),size,size,paint);
    batch.routes.guard(side(0,0),side(length,0));
    for (let i=0; i<=bays; i++){
      const s=length*i/bays;
      beam(batch,side(s,-.11),side(s,1.17),.072,.072,paint);
      beam(batch,side(s,1.17),side(s,1.204),.103,.103,flange);
    }
    near.add(side(length / 2, 0), detail => {
      const n = Math.max(2,Math.round(length / .171));
      for(let i=1;i<n;i++){
        const s=length*i/n;
        beam(detail,side(s,.15),side(s,.99),.028,.025,paint);
        if(i%2)beam(detail,side(s,.85),side(s,.97),.048,.049,web);
      }
      for (let k=1; k<bays; k++) {
        const s=length*k/bays, sign=Math.sign(q);
        for(const h of [-1.09,-.36]){
          const r=.038;
          beam(detail,side(s,h,.14*sign),side(s,h,.168*sign),r*1.7,r*1.7,fastening);
        }
      }
    });
  }
  beam(batch, lift(a, -.055), lift(b, -.055), width, .11, color('#746e5f'));
  const spans=Math.max(1,Math.round(length/4.3));
  for(let k=0;k<spans;k++){
    const l=k*length/spans,r=(k+1)*length/spans;
    beam(batch,at(l,-.98,-edge),at(l,-.98,edge),.14,.24,web);
    for(const dir of [-1,1])beam(batch,at(l,-.92,dir*edge),at(r,-.92,-dir*edge),.082,.085,flange);
  }
  near.add(at(length / 2, 0), detail => {
    const n=Math.ceil(length/.42);
    for(let i=0;i<n;i++){
      const s=(i+.5)*length/n;
      beam(detail,at(s,-.171,-edge-.135),at(s,-.171,edge+.135),.177,.123,sleeper);
      panel(detail,(s,q)=>at(s,.004,q),s,s+.014,-edge,edge,flange);
    }
  });
}

function stairs(batch, near, low, high, width, paint = TEAL) {
  const { p, length } = facade(plan(low), plan(high), low[1]);
  const rise = high[1] - low[1], count = Math.max(4, Math.ceil(rise / .188));
  const step = length / count, half = width / 2;
  batch.routes?.flight(low, high, width);
  for (let i = 0; i < count; i++) {
    const a = i * step, b = (i + 1) * step, y = (i + 1) * rise / count;
    beam(batch, p((a+b)/2,y-.035,-half),p((a+b)/2,y-.035,half),step+.006,.07,WALK);
    beam(batch,p(a,y-.025,-half),p(a,y-.025,half),.026,.052,ALUMINIUM);
  }
  for (const q of [-half, half]) {
    beam(batch, p(0, -.10, q), p(length, rise - .10, q), .15, .28, paint);
    railing(batch, [p(0, .08, q), p(length, rise, q)], paint);
    near.add(p(length / 2, rise / 2), detail => {
      const side = (s, y) => p(s, y + rise * s / length, q);
      grille(detail, side, .13, length - .13, .13, .99, paint, .165);
    });
  }
}

function bridgeCabin(batch, p, d, spec) {
  const { start, end, width, height } = spec, side = width / 2;
  const base = p(0, d)[1], pale = color('#d0d4cf'), cap = color('#b9c0bf');
  solid(batch, footprint(p, start, end, -side, side), base - .15, base, color('#6a706a'), WALK);
  solid(batch, footprint(p, start - .12, end + .12, -side - .13, side + .13),
    base + height - .31, base + height, cap, SLATE);
  for (const q of [-side, side]) {
    panel(batch, p, start, end, d, d + height - .21, pale, q);
    const wall = (s, y, off = 0) => p(s, y, q + Math.sign(q) * off);
    glass(batch, wall, start + .25, end - .41, d + .94, d + 2.33, 2, 2);
    beam(batch,p(start-.16,d+height-.31,q),p(end+.07,d+height-.31,q),.36,.072,SLATE);
    beam(batch, p(start, d + .15, q), p(end, d + .15, q), .11, .2, SLATE);
  }
  for (const s of [start, end]) {
    for (const q of [-side, side]) {
      beam(batch, p(s, d, q * .81), p(s, d + height - .26, q * .81), .15, .84, pale);
    }
    beam(batch, p(s, d + 2.84, -side), p(s, d + 2.84, side), .14, .67, pale);
  }
}

// Street View, September 2013, looking back at the tower from Trudovaya.
// Circular signs have a plain galvanised reverse on the bridge approach.
function approachSigns(batch,near,at,base) {
  const [x,z]=base, y=at(x,z);
  const {p}=facade(base,[x-.38,z-.925],y);
  const red=color('#b2382c'), zinc=color('#999b94');
  beam(batch,p(0,-.15),p(0,3.56),.071,.071,zinc);
  beam(batch,p(-.50,2.94),p(.50,2.94),.062,.057,zinc);
  for(const [s,h,label] of [[0,3.60,'30Т'],[-.39,2.94,''],[.39,2.94,'40']]){
    const point=(a,b,q)=>p(s+a,h+b,q);
    const arc=(i,r,d)=>point(r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12),d);
    for(let j=0;j<24;j++){
      batch.face(point(0,0,.051),arc(j,.36,.051),arc(j+1,.36,.051),zinc);
      batch.quad(arc(j,.36,.051),arc(j+1,.36,.051),arc(j+1,.36,.085),arc(j,.36,.085),zinc);
      batch.quad(arc(j,.36,.085),arc(j+1,.36,.085),arc(j+1,.293,.085),arc(j,.293,.085),red);
      batch.face(point(0,0,.085),arc(j,.293,.085),arc(j+1,.293,.085),WHITE);
    }
    near.add(point(0,0,0),detail=>{
      if(label){
        const size=label==='40' ? .036 : .029;
        text(detail,(u,v)=>point(u,v-size*3.5,.091),label,size,IRON);
      }else{
        for(const side of [-1,1]){
          const a=side*.121,paint=side<0?red:IRON;
          panel(detail,point,a-.103,a+.103,-.065,.021,paint,.091);
          panel(detail,point,a-.074,a+.074,.015,.078,paint,.091);
          panel(detail,point,a-.055,a+.055,.02,.06,WHITE,.098);
          for(const j of [-1,1])panel(detail,point,a+j*.071-.017,a+j*.071+.017,-.094,-.062,paint,.091);
        }
      }
    });
  }
}

function forecourt(batch,near,at) {
  // Centreline of the existing avenue at the overpass. Leave its surface
  // and markings intact. No strips cross from one shoulder to the other.
  const {p}=facade([364.02,274.23],[381.6,264]);
  const point=(s,q)=>plan(p(s,0,q));
  const grade=(x,z)=>at(x,z)+.049;
  const place=(s,q)=>{const a=point(s,q);return xyz(a,grade(...a))};
  for (const [lo,hi,outer] of [[-15,39,-8.24],[-6.91,15.8,10.58],[19.4,37,7.95]]) {
    const side=Math.sign(outer), curb=side*4.06;
    const bands=[curb,curb+side*.53,outer-side*.37,outer];
    const asphalt=['#77746b','#827f75','#888478'].map(color);
    const rim=(i,k)=>place(i,bands[k]-(k>=2?side*Math.max(0,1.72-Math.min(hi-i,i-lo)):0));
    const n=Math.ceil((hi-lo)/1.2);
    for(let i=0;i<n;i++){
      const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n;
      for(let j=0;j<3;j++)
        batch.quad(rim(a,j),rim(b,j),rim(b,j+1),rim(a,j+1),asphalt[j]);
    }
  }
  approachSigns(batch,near,at,point(5.55,-7.52));
  // Representative parked cars. Both flights, the pavement and the
  // carriageway remain open. The wheel plane follows the local slope.
  for(const [s,q,course,model,paint] of [
    [8.7,-6.62,239,'vaz2109','#ad3c39'], [26.8,-6.2,241,'vaz2107','#d3d2c7'],
    [-4.42,7.58,56,'vaz2107','#c5c9ca'],[1.08,7.62,32,'vaz2109','#414951'],
    [5.2,7.58,4,'niva','#64746b'], [8.74,7.57,183,'vaz2107','#c1bca4'],
    [12.36,7.68,12,'vaz2109','#643a34'],[24,6.21,61,'vaz2107','#b5bcbd']
  ]){
    const frame=groundedVehicleFrame(point(s,q),course,1,grade,[[-1.2,.83,0,.19],[1.2,.83,0,.19]]);
    drawVehicle(batch,model,frame,{paint});
    near.add(frame(0,0,0),detail=>drawVehicle(detail,model,frame,{paint},true));
  }
}

function footbridge(batch, near, at, spec, collision) {
  const { center, approach } = spec, base = at(...center), deck = at(...spec.clearanceAt) + spec.deck;
  const d = deck - base, axis = facade(center, approach, base);
  const { p } = axis, ribs = color('#aaaead');
  const section = y => {
    const t = Math.max(0, (y - .24) / (spec.top - .24));
    const a = 1.60 + 1.13 * t, b = 1.77 + 1.28 * t;
    const left = -2.18 - 1.02 * t, right = 1.94 + .88 * t;
    return [p(-a, y, left), p(-a, y, right), p(b, y, right), p(b, y, left)];
  };
  const tiers = [.24, d - 1.22, spec.top], rings = tiers.map(section);
  const pad=footprint(p,-1.72,1.89,-2.29,2.05);
  solid(batch, pad, Math.min(...pad.map(a=>at(...a))) - .22, base + .24, color('#9c9b94'), CONCRETE);
  // The ground floor of the flared tower is solid. The pedestrian level
  // runs right through it, between two glazed booths.
  const support = outline => collision?.insert(Object.assign([outline], { belowDeck: true }));
  support(pad);
  for (let m = 0; m < 4; m++) {
    const n = (m + 1) % 4;
    const face = (s, y, q = 0) => {
      const ring = section(y), [x, h, z] = mix(ring[m], ring[n], s);
      const len = distance(plan(ring[m]), plan(ring[n]));
      const a = (ring[n][0] - ring[m][0]) / len, b = (ring[n][2] - ring[m][2]) / len;
      return [x - b * q, h, z + a * q];
    };
    const isDoor = m % 2 === 0;
    batch.quad(rings[0][m], rings[0][n], rings[1][n], rings[1][m], ribs);
    if (isDoor) {
      panel(batch, face, 0, 1, tiers[1], d + .05, CORRUGATED);
      panel(batch, face, 0, .17, d + .05, spec.top, CORRUGATED);
      panel(batch, face, .83, 1, d + .05, spec.top, CORRUGATED);
      panel(batch, face, .17, .83, d + 2.77, spec.top, CORRUGATED);
      panel(batch, face, .17, .83, d + 2.52, d + 2.83, WHITE, .04);
      for (const s of [.18, .82]) {
        beam(batch, face(s, d, .03), face(s, d + 2.78, .04), .12, .12, WHITE);
      }
      const window = (s, y, q = 0) => face(.5 + s / 5.40, y, q + .026);
      glass(batch, window, -.86, .86, d + 3.11, spec.top - .53, 2, 1);
    } else {
      // Both street faces, Vladimirov (2012) and Street View (2013).
      // Keep the lettering to scale as the tower widens towards the top.
      panel(batch, face, 0, 1, tiers[1], spec.top, WHITE, .03);
      for(const edge of [0, .989]) panel(batch,face,edge,edge+.011,.25,spec.top,ALUMINIUM,.057);
      panel(batch,face,0,1,tiers[1]-.055,tiers[1],SLATE,.038);
      panel(batch,face,0,1,spec.top-.085,spec.top,ALUMINIUM,.075);
      const mark = (s, y, q = 0) => {
        const width = 3.37 + 2.41 * (y - .24) / (spec.top - .24);
        return face(.5 + s / width, y, q + .096);
      };
      sign(batch, (s,y,q)=>mark(s+.034,y-.058,q-.027), 0, spec.top-2.15,2.32,true);
      sign(batch, mark, 0, spec.top - 2.15, 2.32);
      legend(batch, mark, 0, spec.top - 2.78, 4.79);
      if (m === 1) {
        panel(batch, mark, 1.42, 2.42, spec.top - .67, spec.top - .23, IRON, .035);
        panel(batch, mark, -2.51, -2.30, spec.top - .49, spec.top - .30, IRON, .035);
      }
    }
    near.add(p(0, d), detail => {
      const count = isDoor ? 31 : 39;
      for (let i = 1; i < count; i++) {
        const s = i / count, w = .0024;
        panel(detail, face, s, s + w, .25, tiers[1], color('#7f8786'), .018);
        if (!isDoor) {
          panel(detail,face,s,s+w,tiers[1],spec.top-.085,color('#a8b0ae'),.043);
          panel(detail,face,s+w,s+w*1.83,tiers[1],spec.top-.085,color('#eceee9'),.046);
        }
        if (isDoor && (s < .16 || s > .84)) {
          panel(detail, face, s, s + w, tiers[1], spec.top - .13, color('#9ea6a5'), .019);
        }
      }
      for(const h of [1.55,3.18,4.80,d+.28,spec.top-1.26]){
        if (isDoor && h>tiers[1])continue;
        panel(detail,face,.004,.996,h,h+.018,h<tiers[1]?color('#828785'):color('#b1b4ad'),.054);
      }
    });
  }
  flat(batch, rings[2].map(plan), base + spec.top, color('#797e7b'));
  for(const [a,b] of edges(rings[2]))beam(batch,a,b,.155,.096,SLATE);
  const width = 2.65, to = v => xyz(v, deck);
  const works = [plan(p(-2.56, 0)), ...spec.worksSpan];
  const front=plan(p(2.81,0)), reach=plan(p(axis.length-1.22,0));
  bridgeSide(batch, near, to(front),to(reach),width,TEAL);
  // The flared walls recede below the doors. Bed the ends of the beams
  // on corbels instead of stopping them in front of the cladding.
  for (const side of [-1,1]) {
    const end=side===1 ? 2.81 : -2.56;
    const seat=end-side*.74;
    beam(batch,p(seat,d-1.40),p(end+side*.19,d-1.40),3.02,.23,CONCRETE);
    for (const q of [-1.215,1.215]) {
      beam(batch,p(seat,d-1.25,q),p(end+side*.16,d-1.25,q),.46,.086,SLATE);
      beam(batch,p(seat,d-.72,q),p(end,d-.72,q),.083,.93,color('#829c9e'));
      for(const h of [-1.19,-.26])
        beam(batch,p(seat,d+h,q),p(end,d+h,q),.34,.066,SLATE);
      beam(batch,p(end,d-1.19,q),p(end,d-.26,q),.26,.082,TEAL);
      beam(batch,p(seat,d-2.01,q),p(end+side*.04,d-1.48,q),.42,.24,CONCRETE);
    }
  }
  for (let i = 1; i < works.length; i++)
    bridgeSide(batch,near,to(works[i-1]),to(works[i]),width,TEAL,i===2?-1:0);
  beam(batch, lift(to(works[0]),-.095),xyz(front,deck-.095),width,.19,WALK);
  batch.routes.deck(to(works[0]),to(front),width-.27);
  for(const q of [-1,1]){
    const booth= (s,y,off=0)=>p(s,d+y,(1.36+off)*q);
    panel(batch,booth,-2.54,2.80,0,2.86,color('#dee2dc'));
    glass(batch,booth,-1.91,1.76,1.03,2.18,4,1);
    beam(batch,booth(-2.52,.12),booth(2.80,.12),.08,.24,SLATE);
  }
  beam(batch,p(-2.54,d+2.76),p(2.83,d+2.76),2.81,.133,CREAM);
  bridgeCabin(batch, p, d, spec.cabin);
  const landing = facade(approach, spec.stairs[1], deck);
  solid(batch,footprint(landing.p,-1.57,1.57,-1.65,1.55),deck-.32,deck,TEAL,WALK);
  batch.routes.deck(landing.p(-1.65,0),landing.p(1.65,0),3.16);
  railing(batch,[landing.p(-1.52,0,1.45),landing.p(1.52,0,1.45)],TEAL);
  const lamp=(y,q)=>landing.p(-1.24,y,q);
  beam(batch,lamp(-.28,1.47),lamp(3.53,1.47),.09,.09,SLATE);
  beam(batch,lamp(3.53,1.47),lamp(3.81,1.19),.082,.082,SLATE);
  beam(batch,lamp(3.81,1.19),lamp(3.87,-.08),.078,.078,SLATE);
  beam(batch,lamp(3.87,.26),lamp(3.91,-.54),.246,.134,STEEL);
  beam(batch,lamp(3.80,.21),lamp(3.83,-.46),.20,.062,CREAM);
  for (const [i, foot] of spec.stairs.entries()) {
    const f = facade(approach, foot), w = i === 0 ? 2.44 : 2.20;
    const start = plan(f.p(1.30, 0)), mid = plan(f.p(i === 0 ? 13.91 : 1.30, 0));
    const lower = xyz(foot, at(...foot) + .08);
    if (i === 0) bridgeSide(batch, near, to(start), to(mid), w, TEAL);
    stairs(batch, near, lower, to(mid), w);
  }
  const landingAt = mix(works[1],works[2],.5), end = spec.worksSpan.at(-1);
  // The top tread meets the edge of the side opening, not its centreline.
  // Otherwise the last three risers are buried under the through deck.
  const spur=facade(landingAt,spec.worksStair);
  const head=plan(spur.p(1.29,0));
  beam(batch,xyz(landingAt,deck-.07),xyz(head,deck-.07),1.88,.14,WALK);
  batch.routes.deck(to(landingAt),to(head),1.88);
  stairs(batch, near, xyz(spec.worksStair, at(...spec.worksStair) + .06), to(head), 1.85);
  const terminal = spec.terminalStair;
  stairs(batch, near, xyz(terminal, at(...terminal) + .06), to(end), 2.2);
  for (const [i,point] of spec.supports.entries()) {
    const g = at(...point), y = deck - 1.20;
    // Each trestle straddles the deck. On the works side the trestles
    // stand between the tracks, including the historic siding.
    const f = facade(point, i===0 ? center : i===1 ? spec.stairs[0] : center);
    const a = f.p(0, g - .15, -1.0), b = f.p(0, g - .15, 1.0);
    const c = f.p(0, y, -1.0), e = f.p(0, y, 1.0);
    const paint = i<2 ? color('#697f7f') : color('#655746');
    beam(batch,lift(c,-.03),lift(e,-.03),.39,.26,paint);
    for (const leg of [a,b]){
      const foot=plan(leg),h=at(...foot);
      support(footprint(facade(foot, point).p,-.26,.26,-.26,.26));
      pier(batch,at,foot,y,.214,'southeast-footbridge',.255,paint);
      beam(batch,xyz(foot,h-.11),xyz(foot,h+.36),.67,.64,CONCRETE);
      beam(batch,xyz(foot,h+.36),xyz(foot,h+.46),.43,.45,SLATE);
      beam(batch,xyz(foot,y-.28),xyz(foot,y+.07),.37,.32,paint);
    }
    beam(batch,lift(a,.66),lift(e,-.23),.096,.104,paint);
    beam(batch,lift(b,.66),lift(c,-.23),.096,.104,paint);
  }
  forecourt(batch,near,at);
}

function substation(batch, near, at, spec) {
  const frame = color('#e1ded2'), olive = color('#748455'), dark = color('#5c6750'), wall = color('#b4a68e');
  for (const [index, ring] of spec.parts.entries()) {
    const base = at(...average(ring)), h = index === 0 ? 10.35 : index === 1 ? 8.95 : 7.85;
    solid(batch, ring, Math.min(...ring.map(v => at(...v))) - .24, base + h, wall, SLATE);
    const side = exterior(ring);
    for (const [i, [a, b]] of edges(ring).entries()) {
      const { p, length } = facade(a, b, base, side);
      if (index === 2 && i<=2) {
        switchWing(batch,near,at,p,length,h,i);
        continue;
      }
      const n = Math.max(1, Math.round(length / 6));
      for (let q = 0; q < n; q++) {
        const l = length * q / n, r = length * (q + 1) / n;
        panel(batch, p, l, r, .06, h, frame, .085);
        for (const [floor, ceiling] of [[.78, h * .49 - .32], [h * .49 + .28, h - .64]]) {
          panel(batch, p, l + .31, r - .31, floor, ceiling, i % 3 === 1 ? olive : dark, .095);
          near.add(p((l + r) / 2, floor), detail => {
            for (let k = 1; k < 8; k++) {
              const x = l + .32 + k * (r - l - .65) / 9;
              const y = floor + .18 + (ceiling - floor - .45) * ((k * 19 + i * 7) % 23) / 23;
              detail.face(p(x, y, .101), p(x + .30, y + .07, .101), p(x + .13, y + .33, .101),
                wall.clone().multiplyScalar(.85 + (k % 3) * .06));
            }
            panel(detail, p, l + .33, r - .34, ceiling - .24, ceiling - .04, dark, .104);
            const x = l + (r - l) * .43;
            if (r - l > 3.4 && ceiling > h * .65) {
              panel(detail, p, x - .72, x + .74, ceiling - .76, ceiling - .39, color('#515944'), .114);
              for (let k = 0; k < 3; k++) {
                const y = ceiling - .71 + k * .10;
                panel(detail, p, x - .68, x + .70, y, y + .03, color('#8e947c'), .119);
              }
            }
          });
        }
      }
      beam(batch, p(.04, h - .13, .07), p(length - .04, h - .13, .07), .28, .35, frame);
      if (index === 0 && i === 1) {
        const top = h * .49 + .06, s = 8.05;
        panel(batch, p, s - .53, s + .59, top, top + 2.09, color('#4c5343'), .145);
        const landing = p(s, top, .73), step = p(1.39, 0, .73);
        const bottom = xyz(plan(step), at(...plan(step)) + .09);
        stairs(batch, near, bottom, p(s - .6, top, .73), .76, RUST);
        beam(batch, lift(landing, -.10), p(s + .73, top - .10, .73), 1.22, .23, RUST);
        railing(batch, [p(s - .63, top, 1.28), p(s + .69, top, 1.28), p(s + .69, top, .15)], RUST);
      }
    }
  }

  // № 478. Трудовая, июль 2013 и май 2019. Обратный ракурс 2337697-052, 22.05.2014.
  const r = spec.mansard, y = at(...average(r)), h = 12.4;
  const pale = color('#d4b475'), trim = color('#e3ded0'), roof = color('#393b3b');
  const sill = color('#867560'), infill = color('#b47e56'), bars = color('#293b36');
  const side = exterior(r);
  solid(batch, r, Math.min(...r.map(v => at(...v))) - .32, y + h, pale, roof);
  for (const [i, [a, b]] of edges(r).entries()) {
    const { p, length:w } = facade(a, b, y, side);
    const c = w / 2;
    panel(batch, p, 0, w, -.15, .32, sill, .04);
    towerYard(batch,near,at,p,w,h,i);
    for (const elev of [3.92, 7.98, h - .49])
      beam(batch, p(0, elev, .035), p(w, elev, .035), .22, elev > 10 ? .98 : .55, trim);
    const pilaster = (l, u) => solid(batch, footprint(p, l, u, -.04, .19), y - .12, y + h, trim);
    pilaster(0, .92); pilaster(w - .92, w);
    if (i === 1 || i === 3) {
      for (let j = 0; j < 4; j++) {
        const x = 1.04 + (w - 2.08) * (j + .5) / 4;
        if (j < 3) pilaster(x + .72, x + 1.20);
        panel(batch, p, x - .62, x + .62, 8.36, 11.38, j % 2 ? pale : infill, .035);
        if (i === 1) panel(batch, p, x - .63, x + .63, 4.22, 6.96, sill, .045);
      }
      if (i === 1) {
        for (const level of [4.02, 7.89]) {
          beam(batch, p(-.52, level, .52), p(w + .56, level, .52), 1.29, .18, sill);
          for (const t of [.05, .28, .5, .72, .95])
            beam(batch, p(w*t, level-.75, .11), p(w*t, level-.12, 1.03), .16, .19, trim);
        }
        railing(batch, [p(0,4.12,1.13), p(w,4.12,1.13)], STEEL);
      }
      continue;
    }
    pilaster(c - .49, c + .49);
    for (const x of [c - 1.76, c + 1.76]) {
      for (const low of [4.42, 8.64]) {
        if (i === 2 && x > c && low < 5) {
          panel(batch, p, x-.79, x+.79, 4.11, 7.08, color('#396c81'), .10);
          beam(batch, p(x,4.13,.13), p(x,7.08,.13), .044, .044, IRON);
        } else {
          glass(batch, p, x-.77, x+.77, low, low+2.47, 4, 5, { trim: bars, tint:2 });
          beam(batch, p(x-.91,low-.07,.08), p(x+.91,low-.07,.08), .27, .13, sill);
        }
      }
    }
    const x0 = i === 0 ? c + .33 : c - .26, x1 = i === 0 ? w + .33 : w - .19;
    for (const level of [4.02, 7.89])
      beam(batch, p(x0, level, .48), p(x1, level, .48), 1.17, .16, sill);
    railing(batch, [p(x0,4.11,.1), p(x0,4.11,1.02), p(x1,4.11,1.02)], STEEL);
    if (i === 0) {
      panel(batch, p, c-.14, c+1.53, .25, 3.55, infill, .05);
    }
    const e = .92, g = h + 2.32, ridge = g + .82;
    batch.quad(p(.17,h),p(w-.17,h),p(w-e,g),p(e,g),trim);
    batch.face(p(e,g),p(w-e,g),p(c,ridge),roof);
    for (const x of [c-1.89, c+1.89]) {
      panel(batch,p,x-.62,x+.62,h,h+1.48,infill,.038);
      for (let k=0;k<8;k++) {
        const arc = j => p(x+.62*Math.cos(j*Math.PI/8),h+1.48+.65*Math.sin(j*Math.PI/8),.038);
        batch.face(p(x,h+1.48,.038),arc(k),arc(k+1),infill);
      }
    }
    glass(batch,p,c-.64,c+.64,h+.03,g-.22,3,4,{trim:bars,tint:2});
    for (const f of [-1,1]) {
      beam(batch,p(c+f*(c-.17),h,.03),p(c+f*(c-e),g,.03),.14,.13,roof);
      beam(batch,p(c+f*(c-e),g,.06),p(c,ridge,.06),.19,.14,roof);
    }
  }
  const ends = [0,2].map(i=>{
    const {p,length:w}=facade(r[i],r[i+1],y,side);
    return [p(.17,h,.035),p(.92,h+2.32,.035),p(w/2,h+3.14,.035),
      p(w-.92,h+2.32,.035),p(w-.17,h,.035)];
  });
  const [front, back] = ends;
  back.reverse();
  for (let j=0;j<4;j++)
    batch.quad(front[j],back[j],back[j+1],front[j+1],j===1 || j===2 ? SLATE : roof);
  for (const [a,b] of edges(r)) beam(batch,xyz(a,y+h),xyz(b,y+h),.5,.18,roof);
  const [u,v] = [front[2], back[2]];
  for (let j=0;j<=8;j++) {
    const foot=mix(u,v,j/8);
    beam(batch,foot,lift(foot,j===0 || j===8 ? 1.07 : .44),.045,.045,IRON);
  }
  for (const dh of [.19,.43]) beam(batch,lift(u,dh),lift(v,dh),.045,.045,IRON);
}

// Короткий торец у подстанции. Виды 2337697-053/054 и панорамы Трудовой.
// Первые две точки станции задают ориентацию дворового фасада.
function compressorStation(batch, near, at, spec) {
  const { house, wing } = spec;
  const y = at(...average(house)), skin = color('#bbc3c6'), fascia = color('#858f94');
  const duct = color('#bac6cc'), blue = color('#39668a'), deck = color('#565c5d');
  const { p } = facade(house[0], house[1], y, exterior(house));
  const pt = (s, q, h) => p(s, h, -q);
  function block(a,b,l,r,low,high,paint,cap=paint) {
    solid(batch, footprint(p,a,b,-l,-r),y+low,y+high,paint,cap);
  }
  solid(batch, house, Math.min(...house.map(v => at(...v))) - .4, y + 6.94, skin, SLATE);
  for (const [i,[a,b]] of edges(house).entries()) {
    const { p: f, length } = facade(a,b,y,exterior(house));
    beam(batch,f(0,6.9),f(length,6.9),.25,.29,fascia);
    if (i === 3) continue;
    panel(batch,f,0,length,-.26,.61,CONCRETE,.04);
    const centres = i === 0 ? [7.7,13.45] : [4.1, 9.55, 15.0];
    for (const x of centres) {
      glass(batch,f,x-1.61,x+1.61,4.35,5.68,4,1,{trim:WHITE,tint:2});
      glass(batch,f,x-1.61,x+1.61,1.28,2.57,4,1,{trim:WHITE,tint:0});
    }
    near.add(f(length/2,3),detail => {
      for (let s=.25; s<length; s+=.42)
        for (const [lo,hi] of [[.62,1.22],[2.65,4.28],[5.75,6.79]])
          panel(detail,f,s,s+.025,lo,hi,ALUMINIUM,.047);
    });
  }
  for (const x of [3.35,10.57,16.57]) {
    pipe(batch,[p(x,1.72,.18),p(x,1.72,.54),p(x,1.88,.78),p(x,2.42,.83)],.29,duct);
    pipe(batch,[p(x,2.42,.83),p(x,7.42,.83)],.29,duct);
    pipe(batch,[p(x,7.42,.83),p(x,7.81,.7),p(x,8.01,.25),p(x,8.01,-1.65)],.29,duct);
    for(const level of [2.57,4.32,5.76,7.33])
      pipe(batch,[p(x,level,.83),p(x,level+.048,.83)],.315,fascia);
  }
  // Raised cooling equipment and cantilever roof. Dimensions estimated from the street.
  block(2.2,19.4,1,16.7,7.74,8.06,deck);
  for (const t of [2.65,8.2,13.7,19])
    for (const q of [1.4,7.5,16.25]) beam(batch,pt(t,q,6.93),pt(t,q,7.76),.23,.23,STEEL);
  railing(batch,[pt(2.2,1,8.05),pt(19.4,1,8.05),pt(19.4,16.7,8.05),pt(2.2,16.7,8.05)],STEEL,true);
  for(const q of [9.2,13.45]) {
    block(4.6,15.5,q-1.84,q+1.84,8.07,11.62,ALUMINIUM,fascia);
    for(let j=0;j<3;j++) {
      const h=8.3+j*.16;
      beam(batch,pt(15.54,q-1.75,h),pt(15.54,q+1.75,h),.085,.08,STEEL);
    }
    pipe(batch,[pt(15.55,q,9.56),pt(17.44,q,9.56)],1.03,blue,16,true);
    pipe(batch,[pt(17.45,q,9.56),pt(17.53,q,9.56)],.91,IRON,16,true);
    near.add(pt(17.55,q,9.56),detail=>{
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        beam(detail,pt(17.56,q,9.56),pt(17.56,q+.82*Math.cos(a),9.56+.82*Math.sin(a)),.105,.095,fascia);
      }
    });
  }
  for(const t of [5,10.8,16.6]){
    block(t-1.08,t+1.08,3.2,5.2,8.1,9.51,blue);
    for (const q of [2.1,6.26]) beam(batch,pt(t,q,8.02),pt(t,q,10.41),.1,.1,STEEL);
  }
  for (const q of [1.47,6.94])
    batch.quad(pt(2.58,q,10.35),pt(18.51,q,10.35),pt(18.51,4.2,11.29),pt(2.58,4.2,11.29),duct);

  const base = at(...average(wing)), pink = color('#b48b78'), brick = color('#a77565');
  solid(batch,wing,Math.min(...wing.map(v=>at(...v)))-.3,base+6.36,pink,SLATE);
  const {p:w,length} = facade(wing[0],wing[1],base,exterior(wing));
  beam(batch,w(0,6.29,.1),w(length,6.29,.1),.56,.24,deck);
  panel(batch,w,0,length,0,.55,CONCRETE,.05);
  for(let i=0;i<22;i++) {
    const t=(i+.5)*length/22;
    panel(batch,w,t-2.92,t+2.92,.57,6.11,i%4 ? pink : brick,.04);
    glass(batch,w,t-1.16,t+1.16,4.04,5.55,4,2,{trim:STEEL,tint:i%3,depth:.085});
  }
}

function pinkHall(batch, near, at, spec) {
  const { ring } = spec, centre = average(ring);
  const area = distance(ring[0], ring[1]) * distance(ring[1], ring[2]);
  polygonHall(batch, { id: 'trudovaya-pink-hall', rings: [ring], centre, area }, at, near);
  const chimney = mix(mix(ring[0], ring[1], .74), mix(ring[3], ring[2], .74), .56);
  const y = at(...centre);
  const brick = color('#895442'), top = color('#574941');
  beam(batch, xyz(chimney, y + 5.15), xyz(chimney, y + 8.45), .87, .79, brick);
  beam(batch, xyz(chimney, y + 8.33), xyz(chimney, y + 8.52), 1.04, .96, top);
}

function fencePanel(batch, near, a, b, at, paint, numbers, smooth, side, index, last) {
  const ya=at(...a),yb=at(...b),ym=at(...mix(a,b,.5)), datum = (ya + yb + 2*ym) / 4;
  const f = facade(a, b, datum, side), { p, length: w } = f;
  const top = 2.49, face = .115, bottom = Math.min(ya,ym,yb) - datum - .24;
  const base = color('#a5a297').multiplyScalar(.91 + ((index * 13) % 11) * .016);
  const faceColor = paint === 'kids' ? base.clone().lerp(color('#e2dccb'), .72)
    : paint === 'industrial' ? base.clone().lerp(color('#6795a6'), .64)
    : paint ? base.clone().lerp(color('#a49370'), .51) : base;
  solid(batch, footprint(p, 0, w, -face, face), datum + bottom, datum + top, faceColor);
  const trim = smooth ? faceColor.clone().multiplyScalar(1.14) : CONCRETE;
  for (const h of smooth ? [.34,1.92] : [.22,top-.14])
    beam(batch,p(.03,h),p(w-.03,h),.34,.12,trim);
  beam(batch,p(0,bottom),p(0,top+.09),.24,.35,trim);
  if (last) beam(batch,p(w,bottom),p(w,top+.09),.24,.35,trim);
  if (smooth) {
    // Narrow upper field and projecting concrete ribs on the panels
    // beside the checkpoint (2013, both directions along the street).
    beam(batch,p(0,top-.04),p(w,top-.04),.295,.08,trim);
    solid(batch,footprint(p,.02,w-.02,-.14,.14),datum+bottom,datum+.23,
      faceColor.clone().multiplyScalar(.72),faceColor);
  }
  near.add(p(w / 2, 0), detail => {
    if (paint === 'kids') kidsDrawing(detail, p, w, face + .016, index);
    else if (smooth) {
      for(const s of [-1,1]) {
        for (const h of [.265,1.844,top-.10])
          panel(detail,p,.126,w-.126,h,h+.022,color('#746f62'),s*.12);
        for(const x of [.13,w-.155])
          panel(detail,p,x,x+.025,.22,top-.08,color('#77746a'),s*.121);
        for (let i=0;i<4;i++) {
          const x=.18+((index*31+i*13)%53)/53*(w-.37);
          const h=.08+((i*7+index*5)%11)*.032;
          panel(detail,p,x,x+.034,1.85-h,1.85,faceColor.clone().multiplyScalar(.81),s*.119);
        }
      }
    } else {
      const shades = [1.17, .96, .78, .88];
      const cells = paint === 'industrial' ? ['#6d8b95', '#7b9296', '#536167', '#51595b', '#877264'] :
        ['#c09c54', '#a56c4f', '#797e82', '#64858a', '#72806d', '#bab092'];
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 3; j++) {
          const l = .12 + (w - .24) * i / 5, r = .12 + (w - .24) * (i + 1) / 5;
          const y0 = .33 + .649 * j, y1 = y0 + .649;
          const points = [p(l, y0, face + .013), p(r, y0, face + .013), p(r, y1, face + .013), p(l, y1, face + .013)];
          const apex = p(l + (r - l) * .51, y0 + .295, face + .096);
          const shade = (index * 17 + i * 7 + j * 11 + i * j) % 29;
          const painted = paint === 'industrial' ? j < 1 + (i + index) % 3 : paint && shade < 20;
          const patch = painted ? faceColor.clone().lerp(color(cells[(shade + i + index) % cells.length]), .59) : faceColor;
          edges(points).forEach(([a, b], k) => detail.face(a, b, apex, patch.clone().multiplyScalar(shades[k])));
        }
      }
    }
    if (numbers) {
      panel(detail, p, .12, w - .12, 1.0, 2.19, color('#a29c86'), .232);
      wallText(detail, (s, y) => p(w / 2 + s * side, y + 1.18, .239), '125', .108, color('#a6553f'));
    }
    for (const x of last ? [0,w] : [0]) {
      beam(detail, p(x,top-.03),p(x,top+.55,-.09),.045,.04,STEEL);
      beam(detail, p(x,top+.35,-.06),p(x+.14,top-.02),.029,.034,STEEL);
    }
    const wire = color('#645e50'), rounds = Math.max(1, Math.round(w / .66)), steps = rounds * 7;
    const coil = i => p(i * w / steps, top + .30 + .245 * Math.cos(i * 2 * Math.PI / 7), -.072 + .17 * Math.sin(i * 2 * Math.PI / 7));
    for (let i = 0; i < steps; i++) {
      const a = coil(i), b = coil(i + 1);
      detail.quad(a, b, lift(b, .017), lift(a, .017), wire);
    }
    for (const h of [top + .35, top + .54]) panel(detail, p, 0, w, h, h + .013, wire, -.062);
  });
}

// Dark brick fence with pilasters along Trudovaya (GSV 2013 K4k0); replaces the concrete plates at the boiler.
function brickFence(batch, near, at, spec) {
  const brick = color(spec.color), cap = color(spec.coping), H = spec.height, side = spec.side ?? 1;
  const pillar = (p, s, low) => {
    solid(batch, footprint(p, s - .26, s + .26, -.26, .26), p(0, low)[1], p(0, H + .22)[1], brick.clone().multiplyScalar(.9));
    solid(batch, footprint(p, s - .31, s + .31, -.31, .31), p(0, H + .22)[1], p(0, H + .32)[1], cap);
  };
  for (let i = 1; i < spec.axis.length; i++) {
    const a = spec.axis[i - 1], b = spec.axis[i], count = Math.max(1, Math.round(distance(a, b) / spec.pitch));
    for (let n = 0; n < count; n++) {
      const x = mix(a, b, n / count), z = mix(a, b, (n + 1) / count);
      const datum = (at(...x) + at(...z)) / 2, low = Math.min(at(...x), at(...z)) - datum - .2;
      const { p, length: w } = facade(x, z, datum, side), shade = brick.clone().multiplyScalar(.97 + (n % 3) * .025);
      solid(batch, footprint(p, 0, w, -.13, .13), datum + low, datum + H - .12, shade);
      solid(batch, footprint(p, -.02, w + .02, -.18, .18), datum + H - .12, datum + H, cap);
      panel(batch, p, .42, w - .42, .42, H - .4, shade.clone().multiplyScalar(.86), .134);
      pillar(p, 0, low);
      if (n === count - 1) pillar(p, w, low);
      near.add(p(w / 2, 1), detail => {
        for (let y = .3; y < H - .2; y += .32) panel(detail, p, .27, w - .27, y, y + .025, color('#8c6a5c'), .136);
      });
    }
  }
}

// Modular boiler house at the SE end of the office with a steel red-white stack (2009-2010 delta, macos 12.2010).
function boiler(batch, near, at, spec) {
  for (const [k, m] of spec.modules.entries()) {
    const g = Math.min(...m.ring.map(v => at(...v))), wall = color(m.wall);
    solid(batch, m.ring, g - .2, g + m.height, wall, color(m.roof));
    solid(batch, m.ring.map((v, i) => mix(v, average(m.ring), .04)), g + m.height, g + m.height + .18, wall.clone().multiplyScalar(.9),
      color(m.roof));
    const door = k ? facade(m.ring[3], m.ring[0], g, -1) : facade(m.ring[2], m.ring[3], g, -1);
    panel(batch, door.p, door.length / 2 - .45, door.length / 2 + .45, .05, 2.05, color('#6d7275'), .03);
    panel(batch, door.p, door.length / 2 + .7, door.length / 2 + 1.5, 1.4, 1.9, color('#4c5b63'), .03);
  }
  const c = spec.chimney, g = at(c.x, c.z), r0 = c.base / 2, r1 = c.top / 2;
  solid(batch, [[c.x - .9, c.z - .9], [c.x + .9, c.z - .9], [c.x + .9, c.z + .9], [c.x - .9, c.z + .9]], g - .2, g + .3, CONCRETE);
  chimney(batch, c, g + .3);
  const [fa, fb] = spec.flue, top = Math.min(...spec.modules[0].ring.map(v => at(...v))) + spec.modules[0].height;
  pipe(batch, [xyz(fa, top - .55), xyz(fb, top - .55)], .24, color('#9c9d99'), 8);
  // cage ladder on the yard side
  const out = [Math.cos(2.4), Math.sin(2.4)], across = [-out[1], out[0]], steel = color('#5b5e5c');
  const rung = (y, s) => { const r = r0 + (r1 - r0) * (y / c.height) + .28; return [c.x + out[0] * r + across[0] * s, g + .3 + y, c.z + out[1] * r + across[1] * s]; };
  for (const s of [-.22, .22]) beam(batch, rung(2.2, s), rung(c.height - .7, s), .045, .045, steel);
  near.add([c.x, g, c.z], detail => {
    for (let y = 2.4; y < c.height - .8; y += .5) beam(detail, rung(y, -.22), rung(y, .22), .03, .03, steel);
  });
}

// Children's drawings on a fence section (zavodfoto 07.2012): sky and grass bands, sun, houses, trees, flowers.
function kidsDrawing(batch, p, w, q, index) {
  const P = (s, y) => p(s, y, q), k = index % 4;
  const box = (s0, s1, y0, y1, c) => batch.quad(P(s0, y0), P(s1, y0), P(s1, y1), P(s0, y1), color(c));
  const fan = (s, y, r, c, n = 10) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
      batch.face(P(s, y), P(s + Math.cos(a) * r, y + Math.sin(a) * r), P(s + Math.cos(b) * r, y + Math.sin(b) * r), color(c));
    }
  };
  box(.14, w - .14, 1.5, 2.36, '#a9d2ec');
  box(.14, w - .14, .28, .72, '#72b04c');
  const sun = k % 2 ? w - .62 : .62;
  fan(sun, 2.0, .26, '#f2c62e');
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    batch.face(P(sun + Math.cos(a) * .3, 2.0 + Math.sin(a) * .3), P(sun + Math.cos(a + .12) * .46, 2.0 + Math.sin(a + .12) * .46),
      P(sun + Math.cos(a - .12) * .46, 2.0 + Math.sin(a - .12) * .46), color('#f2c62e'));
  }
  const mid = w / 2 + (k % 2 ? -.35 : .35);
  if (k === 0 || k === 2) {
    box(mid - .5, mid + .5, .72, 1.55, k ? '#e98a3a' : '#e7d15a');
    batch.face(P(mid - .65, 1.55), P(mid + .65, 1.55), P(mid, 2.1), color(k ? '#3b6fc0' : '#c8322d'));
    box(mid - .18, mid + .18, 1.05, 1.35, '#7cc1e8');
  } else {
    box(mid - .07, mid + .07, .72, 1.35, '#7a4e2c');
    fan(mid, 1.6, .42, '#3f8f3a', 12);
    fan(mid + .8, 1.05, .13, '#d9433d');
    box(mid + .76, mid + .84, .72, 1.0, '#3f8f3a');
  }
  for (let i = 0; i < 5; i++) fan(.4 + i * (w - .8) / 4, .58, .09, ['#e0443c', '#f2c62e', '#c34fb0', '#ffffff', '#3b6fc0'][(i + k) % 5], 6);
}

function concreteFence(batch, near, at, spec, collision) {
  let station = 0, index = 0;
  for (let i = 1; i < spec.axis.length; i++) {
    const a = spec.axis[i - 1], b = spec.axis[i], length = distance(a, b), count = Math.max(1, Math.round(length / 3.74));
    collision?.insert([footprint(facade(a,b).p,0,length,-.14,.14)]);
    for (let n = 0; n < count; n++) {
      const s = station + length * (n + .5) / count;
      const paint = spec.paint?.find(([start, end]) => s >= start && s < end)?.[2];
      fencePanel(batch, near, mix(a, b, n / count), mix(a, b, (n + 1) / count),
        at, paint, index === spec.jubilee, s >= (spec.smoothAfter ?? Infinity), spec.side ?? -1, index++,
        i===spec.axis.length-1 && n===count-1);
    }
    station += length;
  }
}

// Lower, open industrial fencing at the railway and river. Follow the
// ground at each individual post instead of bridging dips in the terrain.
function steelFence(batch,near,at,axis,collision) {
  const iron=color('#5d6057'),mesh=color('#686b62'),brace=color('#746955');
  for(let i=1;i<axis.length;i++){
    const a=axis[i-1], b=axis[i], {p,length}=facade(a,b);
    const count=Math.max(1,Math.round(length/3.18));
    collision?.insert([footprint(p,0,length,-.056,.056)]);
    let last;
    for(let j=0;j<=count;j++){
      const foot=mix(a,b,j/count), point=xyz(foot,at(...foot));
      if(j<count || i===axis.length-1)
        beam(batch,lift(point,-.16),lift(point,2.19),.116,.116,iron);
      if(j) {
        const from=last;
        for (const y of [.24,1.93])
          beam(batch,lift(from,y),lift(point,y),.064,.068,iron);
        if(j===1 || j===count || j%6===0)
          beam(batch,lift(from,.26),lift(point,1.9),.05,.05,brace);
        near.add(point,detail=>{
          const n=Math.max(1,Math.round(length/count/.19));
          for(let k=1;k<n;k++){
            const t=k/n, x=mix(from,point,t-.004), y=mix(from,point,t+.004);
            detail.quad(lift(x,.24),lift(y,.24),lift(y,1.97),lift(x,1.97),mesh);
          }
          for(const h of [.75,1.31,2.13])
            detail.quad(lift(from,h),lift(point,h),lift(point,h+.018),lift(from,h+.018),iron);
        });
      }
      last=point;
    }
  }
}

// Keep culling local even on the long, uninterrupted reach by the river.
function wallSections(draw) {
  for (const {axis,style} of boundary.runs) {
    let points=[axis[0]], metres=0;
    for(let i=1;i<axis.length;i++){
      const a=axis[i-1], b=axis[i], length=distance(a,b), count=Math.ceil(length/150);
      for(let j=1;j<=count;j++) {
        points.push(mix(a,b,j/count));
        metres+=length/count;
        if(metres>=125 || (i===axis.length-1 && j===count)) {
          draw(points,style);
          points=[points.at(-1)];
          metres=0;
        }
      }
    }
  }
}

function routePoint(points, point) {
  let nearest = null, gap = Infinity;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], frame = facade(plan(a), plan(b));
    const t = Math.max(0, Math.min(1, frame.station(point) / frame.length));
    const current = mix(a, b, t), d = distance(plan(current), point);
    if (d >= gap) continue;
    nearest = { current, a, b };
    gap = d;
  }
  return nearest;
}

function conduit(batch, points, pipes, ends, id) {
  for (const { q, h, r, paint } of pipes) {
    const route = points.map((point, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(i + 1, points.length - 1)];
      const [x, y, z] = point, v = facade(plan(a), plan(b));
      const edge = v.p(0, 0, q);
      return [x + edge[0] - a[0], y + h, z + edge[2] - a[2]];
    });
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i];
      const len = Math.hypot(...b.map((v, j) => v - a[j])), laps = Math.ceil(len / 5.1);
      for (let j = 0; j < laps; j++) {
        const start = mix(a, b, j / laps), end = mix(a, b, (j + 1) / laps);
        pipe(batch, [start, end], r, paint, 8);
        if (i === 1 && j === 0 || j > 0 || i === route.length - 1) {
          pipe(batch, [start, mix(start, end, Math.min(.5, .09 * laps / len))], r + .037,
            paint.clone().multiplyScalar(.77), 8);
        }
      }
    }
    for (const [i, j] of [[0, 1], [route.length - 1, route.length - 2]]) {
      const a = route[i], b = route[j], len = Math.hypot(...a.map((v, k) => v - b[k]));
      const socket = mix(a, b, -.29 / len);
      pipe(batch, [socket, a], r + .052, STEEL, 8, true);
    }
  }
}

function gallery(batch, at, spec) {
  const lower = at(...spec.roadCenter) + spec.clearance, trussDepth = 2.45;
  const profile = [6.48, 8.9, 9.65, 10.7, 11.35, null, null, null, 13.06, 13.04];
  const points = spec.axis.map((v, i) => xyz(v, profile[i] == null ? lower + trussDepth + .14 : at(...v) + profile[i]));
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], deep = i > 4 ? trussDepth : 1.42;
    if (i === points.length - 1) break;
    truss(batch, lift(a, -deep / 2), lift(b, -deep / 2), 2.49, deep, STEEL, 3.25, .13);
    const frame = facade(plan(a), plan(b));
    for (const q of [-1.09, 1.09]) {
      const [dx, , dz] = frame.p(0, 0, q);
      railing(batch, [[dx, a[1], dz], [dx + b[0] - a[0], b[1], dz + b[2] - a[2]]], STEEL);
    }
    beam(batch, lift(a, -.04), lift(b, -.04), .91, .11, WALK);
  }
  const roofIntake = points.at(-1);
  beam(batch, lift(roofIntake, -.56), lift(roofIntake, .70), 1.99, 1.92, color('#797a6d'));
  beam(batch, lift(roofIntake, .72), lift(roofIntake, .86), 2.21, 2.12, SLATE);
  const catwalk = facade(spec.axis[6], spec.axis[7], lower + trussDepth + .14);
  solid(batch, footprint(catwalk.p, -1.33, 2.04, -.92, 2.49), lower + trussDepth, lower + trussDepth + .20, STEEL, WALK);
  railing(batch, [catwalk.p(-1.33, .06, 1.14), catwalk.p(-1.33, .06, 2.49),
    catwalk.p(2.04, .06, 2.49), catwalk.p(2.04, .06, 1.14)], STEEL);
  truss(batch, catwalk.p(-1.67, -1.19, 1.05), catwalk.p(-1.42, -.13, 2.31), .33, .30, RUST, 1.05, .087);
  for (const p of spec.supports) {
    const { current, a, b } = routePoint(points, p), g = at(...p), y = current[1] - 1.12;
    const w = p[0] >= 186 ? 2.26 : 1.22;
    const frame = facade(plan(a), plan(b));
    const tip = (u, v, height) => {
      const q = frame.p(u, height, v);
      return [p[0] + q[0] - a[0], height, p[1] + q[2] - a[2]];
    };
    const feet = [-1, 1].flatMap(u => [-1, 1].map(v => [u, v]));
    for (const [u, v] of feet) {
      const root = tip(u * w / 2, v * w / 2, g - .19);
      pier(batch, at, plan(root), g + .39, .51, 'trudovaya-gallery', .48, CONCRETE);
      beam(batch, root, tip(u * .46, v * .49, y), .15, .15, STEEL);
    }
    truss(batch, xyz(p, g + .82), xyz(p, y - .1), w * .66, w * .66, STEEL, 2.5, .105);
    beam(batch, tip(-1.52, 0, y), tip(1.52, 0, y), .24, .27, STEEL);
  }
  conduit(batch, points, [
    { q: -.55, h: .31, r: .26, paint: color('#504b42') },
    { q: .0, h: .37, r: .31, paint: color('#696d63') },
    { q: .65, h: .28, r: .22, paint: color('#816452') },
  ], spec.ends, 'trudovaya-gallery');
}

function streetRack(batch, at, spec) {
  const points = spec.axis.map(([x, z, h]) => xyz([x, z], at(x, z) + h));
  for (const p of spec.supports) {
    const { current, a, b } = routePoint(points, p), frame = facade(plan(a), plan(b));
    const [x, y, z] = current;
    for (const q of [-.68, .68]) {
      const offset = frame.p(0, 0, q);
      const foot = [x + offset[0] - a[0], z + offset[2] - a[2]];
      pier(batch, at, foot, y - .37, .17, 'trudovaya-street-rack', .21);
    }
    const offset = frame.p(0, 0, .92);
    const dx = offset[0] - a[0], dz = offset[2] - a[2];
    beam(batch, [x - dx, y - .4, z - dz], [x + dx, y - .4, z + dz], .24, .17, RUST);
  }
  conduit(batch, points, [
    { q: -.52, h: .03, r: .32, paint: color('#969b95') },
    { q: .12, h: -.13, r: .22, paint: color('#615a4d') },
    { q: .58, h: .09, r: .17, paint: color('#766452') },
  ], spec.ends, 'trudovaya-street-rack');
}

function pipeBridge(batch, at, spec) {
  const top = at(...spec.roadCenter) + spec.clearance + .96;
  const [first, last] = spec.span;
  const points = spec.axis.map((v, i) => {
    const terminal = i === 0 || i === spec.axis.length - 1;
    return xyz(v, i >= first && i <= last ? top : at(...v) + (terminal ? 4.75 : 5.52));
  });
  for (const p of spec.supports) {
    const { current } = routePoint(points, p);
    pier(batch, at, plan(current), current[1] - .40, .29, 'trudovaya-pipe-bridge', .41);
  }
  points[2][0]=407.4;
  cableTurn(batch,at,points);
  for (let i = 3; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (i > first && i <= last) truss(batch, lift(a, -.64), lift(b, -.64), 1.73, .61, RUST, 2.9, .112);
    else beam(batch, lift(a, -.49), lift(b, -.49), 1.48, .15, RUST);
  }
  conduit(batch, points.slice(2), [
    { q: -.43, h: 0, r: .39, paint: ALUMINIUM },
    { q: .53, h: .44, r: .36, paint: ALUMINIUM.clone().multiplyScalar(.87) },
  ], spec.ends, 'trudovaya-pipe-bridge');
  const marker = facade(spec.axis[first], spec.axis[first + 1], top);
  const post = marker.length * .27;
  beam(batch, marker.p(post - .48, -.30), marker.p(post + .48, -.30), 2.06, .88, RUST);
  const sign = center => {
    const v = facade(spec.axis[first], spec.axis[first + 1], top, center);
    const p = (x, y, q = 0) => v.p(post + x * center, y - .30, 1.039 + q);
    const dot = (r, fill, q) => {
      for (let i = 0; i < 28; i++) {
        const edge = k => p(r * Math.cos(k * Math.PI / 14), r * Math.sin(k * Math.PI / 14), q);
        batch.face(p(0, 0, q), edge(i), edge(i + 1), fill);
      }
    };
    dot(.42, color('#a63832'), 0);
    dot(.35, WHITE, .009);
    wallText(batch, (x, y) => p(x, y - .115, .016), '5', .048, IRON);
    batch.face(p(-.072, .243, .016), p(.072, .243, .016), p(0, .32, .016), IRON);
    batch.face(p(-.073, -.209, .016), p(.073, -.209, .016), p(0, -.287, .016), IRON);
  };
  sign(1);
  sign(-1);
}

export function plantTrudovaya(standingHalls, at, { Triangles, scene, material, collision }) {
  const near = hallDetails(Triangles, scene, material, 'plant-trudovaya/detail');
  const localMeshes = [];
  const batch = (draw, anchor, { max = 680, min = 0, shadows = !anchor } = {}) => {
    const far = new Triangles();
    draw(far);
    if (!far.position.length) return;
    const mesh = far.mesh(material);
    mesh.name = 'plant-trudovaya/structure';
    mesh.castShadow = shadows;
    if (anchor) localMeshes.push({ mesh, anchor, max, min });
    scene.add(mesh);
  };
  const custom = {
    [layout.office.id]: hall => {
      batch(far => office(far, near, at, hall, layout.office), hall.centre, { max: 620, shadows: true });
      batch(far => officeOutline(far, at, hall, layout.office), hall.centre, { min: 620, max: 2650 });
    },
    [layout.south.id]: () => batch(far => {
      far.routes = accessFor(scene);
      footbridge(far, near, at, layout.south, collision);
    }, layout.south.center, { max: 1500, shadows: true }),
    [layout.substation.id]: hall => batch(far => substation(far, near, at, layout.substation), hall.centre),
    '1030582281': () => {},
  };
  for (const hall of standingHalls.values()) custom[hall.id]?.(hall);
  batch(far => centralGate(far, near, at, layout.central), layout.central.front[0], { max: 720, shadows: true });
  batch(far => northGate(far, near, at, layout.north), average(layout.north.front));
  batch(far => pinkHall(far, near, at, layout.pinkHall), average(layout.pinkHall.ring));
  batch(far => gallery(far, at, layout.gallery), layout.gallery.roadCenter, { max: 720 });
  batch(far => streetRack(far, at, layout.streetRack), [224, -452]);
  batch(far => pipeBridge(far, at, layout.pipeBridge), layout.pipeBridge.roadCenter);
  for (const fence of layout.fences)
    batch(far=>concreteFence(far,near,at,fence,collision),average(fence.axis),{max:910,shadows:true});
  wallSections((axis,style) => batch(far => {
    if(style==='steel') steelFence(far,near,at,axis,collision);
    else concreteFence(far,near,at,{axis,smoothAfter:0},collision);
  },average(axis),{max:840,shadows:style==='panel'}));
  if (layout.brickFence) batch(far => brickFence(far, near, at, layout.brickFence), average(layout.brickFence.axis));
  if (layout.streetRailing) batch(far => railingPanels(far, ...layout.streetRailing, at, .16), average(layout.streetRailing));
  batch(far => compressorStation(far, near, at, layout.compressor), average(layout.compressor.house), { max: 1250, shadows: true });
  if (layout.boiler) batch(far => boiler(far, near, at, layout.boiler), [layout.boiler.chimney.x, layout.boiler.chimney.z],
    { max: 1600, shadows: true });
  for (const [a, b] of layout.cityFences) {
    batch(far => railingPanels(far, a, b, at, .64, 1.22, true), mix(a, b, .5));
  }
  return {
    replaces: id => Object.hasOwn(custom, id),
    update(x, z) {
      for (const part of localMeshes) {
        const d = distance([x, z], part.anchor);
        part.mesh.visible = d >= part.min && d < part.max;
      }
      near.update(x, z);
    },
  };
}
