// Vehicle coordinates in metres: s forward, q right, h above the wheels' contact plane.
// The call sites own the placement, paint and material. The near pass adds trim to the base mesh.
import * as THREE from 'three';
import { beam, pipe } from './plant.js';
import { wallText } from './plant_halls.js';

const { lerp, degToRad } = THREE.MathUtils;
const color = value => value?.isColor ? value : new THREE.Color(value);
const rubber = color('#242627'), tread = color('#343636'), framePaint = color('#353739');
const glass = color('#435761'), sideGlass = color('#36464b');
const zinc = color('#a9aba5'), black = color('#252929'), chrome = color('#c5c8c5'), hubShade = color('#646a68');
const headlight = color('#eee8c7'), taillight = color('#a32f2b'), indicator = color('#c87122');
const white = color('#eeede0'), rust = color('#665145');

export function vehicleFrame([x, y, z], course, scale = 1) {
  const angle = degToRad(course), u = Math.sin(angle), v = -Math.cos(angle);
  const [length, width, height] = Array.isArray(scale) ? scale : [scale, scale, scale];
  return (s, q, h) => [x + u * s * length - v * q * width, y + h * height, z + v * s * length + u * q * width];
}

export function groundedVehicleFrame([x, z], course, scale, ground, axles, contactHeight = 0) {
  const [length, width, height] = Array.isArray(scale) ? scale : [scale, scale, scale];
  const level = vehicleFrame([x, 0, z], course, scale);
  const axleHeights = ([s, outer, , treadWidth]) => {
    const q = outer - treadWidth / 2;
    return [-q, q].map(side => {
      const [px, , pz] = level(s, side, 0);
      return ground(px, pz);
    });
  };
  const rear = axles[0], front = axles.at(-1);
  const [rearLeft, rearRight] = axleHeights(rear), [frontLeft, frontRight] = axleHeights(front);
  const pitch = (frontLeft + frontRight - rearLeft - rearRight) / (2 * (front[0] - rear[0]) * length);
  const roll = ((rearRight - rearLeft) / (2 * rear[1] - rear[3])
    + (frontRight - frontLeft) / (2 * front[1] - front[3])) / (2 * width);
  const angle = degToRad(course), u = Math.sin(angle), v = -Math.cos(angle);
  const forward = new THREE.Vector3(u, pitch, v).normalize();
  const right = new THREE.Vector3(-v, roll, u);
  right.addScaledVector(forward, -right.dot(forward)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward);
  forward.multiplyScalar(length);
  right.multiplyScalar(width);
  up.multiplyScalar(height);

  let y = 0;
  const frame = (s, q, h) => [x + s * forward.x + q * right.x + h * up.x,
    y + s * forward.y + q * right.y + h * up.y, z + s * forward.z + q * right.z + h * up.z];
  // Hold the rigid frame above every tread, including the middle axle of a tandem.
  let support = -Infinity;
  for (const [s, outer, radius, treadWidth] of axles) {
    const patch = radius * Math.sin(Math.PI / 5);
    for (const r of [s - patch, s, s + patch]) {
      for (const q of [-outer, treadWidth - outer, outer - treadWidth, outer]) {
        const [px, py, pz] = frame(r, q, contactHeight);
        support = Math.max(support, ground(px, pz) - py);
      }
    }
  }
  y = support;
  return frame;
}

function quad(batch, P, a, b, c, d, paint) {
  batch.quad(P(...a), P(...b), P(...c), P(...d), paint);
}

// A horizontal section is [rear, front, half width, height]. The shell between two sections
// supplies the faces onto which window, trim and door geometry is projected.
function shell(batch, P, low, high, paint, cap = true, corner = 0) {
  const ring = ([a, b, w, h]) => corner
    ? [[a, -w, h], [b - corner, -w, h], [b, -w + corner, h], [b, w - corner, h], [b - corner, w, h], [a, w, h]]
    : [[a, -w, h], [b, -w, h], [b, w, h], [a, w, h]];
  const a = ring(low), b = ring(high);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad(batch, P, a[i], a[j], b[j], b[i], paint);
  }
  if (cap) roundPanel(batch, i => P(...b[i]), b.length, paint);
}

function box(batch, P, a, b, w, y0, y1, paint) {
  shell(batch, P, [a, b, w, y0], [a, b, w, y1], paint);
}

function flank(P, low, high, side) {
  return (u, v, offset = 0.009) => P(lerp(lerp(low[0], low[1], u), lerp(high[0], high[1], u), v),
    side * (lerp(low[2], high[2], v) + offset), lerp(low[3], high[3], v));
}

function end(P, low, high, direction) {
  const i = direction > 0 ? 1 : 0;
  return (u, v, offset = 0.009) => P(lerp(low[i], high[i], v) + direction * offset,
    (u * 2 - 1) * lerp(low[2], high[2], v), lerp(low[3], high[3], v));
}

function fascia(P, low, high, direction) {
  const i = direction > 0 ? 1 : 0;
  return (q, h, offset = 0.009) => {
    const v = Math.max(0, Math.min(1, (h - low[3]) / (high[3] - low[3])));
    return P(lerp(low[i], high[i], v) + direction * offset, q, h);
  };
}

function panel(batch, face, a, b, low, high, paint, offset) {
  batch.quad(face(a, low, offset), face(b, low, offset), face(b, high, offset), face(a, high, offset), paint);
}

function axisBox(batch, P, a, b, q, h, width, height, paint) {
  beam(batch, P(a, q, h), P(b, q, h), width, height, paint);
}

function shortBar(batch, a, b, width, paint) {
  beam(batch, a, b, width, width, paint);
}

function mirror(batch, P, s, half, y, size) {
  for (const side of [-1, 1]) {
    const inside = side * half, outside = side * (half + size * 0.58);
    shortBar(batch, P(s - size * 0.12, inside, y - size * 0.25), P(s, outside, y), size * 0.12, black);
    axisBox(batch, P, s - size * 0.17, s + size * 0.13, outside, y, size * 0.55, size, black);
    quad(batch, P, [s - size * 0.174, outside - size * 0.21, y - size * 0.41],
      [s - size * 0.174, outside + size * 0.21, y - size * 0.41],
      [s - size * 0.174, outside + size * 0.21, y + size * 0.41],
      [s - size * 0.174, outside - size * 0.21, y + size * 0.41], zinc);
  }
}

function plate(batch, face, height, width = 0.13) {
  panel(batch, face, 0.5 - width / 2, 0.5 + width / 2, height, height + 0.13, white, 0.021);
  for (let i = 0; i < 6; i++) {
    const u = 0.5 - width * 0.36 + i * width * 0.132;
    panel(batch, face, u, u + width * 0.067, height + 0.035, height + 0.092, black, 0.026);
  }
}

function windscreenWipers(batch, face, lo) {
  for (const u of [0.23, 0.59]) {
    batch.quad(face(u - 0.012, lo + 0.03, 0.019), face(u + 0.20, lo + 0.11, 0.019),
      face(u + 0.20, lo + 0.092, 0.019), face(u - 0.012, lo + 0.012, 0.019), black);
  }
}

function roundPanel(batch, rim, sides, paint) {
  const a = rim(0);
  for (let i = 1; i < sides - 1; i++) batch.face(a, rim(i), rim(i + 1), paint);
}

function wheel(batch, P, s, q, r, width, detail, sides, hub = zinc) {
  // Flat bottom for both polygons. The finer tire covers the coarse one when the near mesh appears.
  const n = detail ? 14 : sides, side = Math.sign(q), step = 2 * Math.PI / n;
  const phase = n % 2 === 0 ? 0.5 : 0;
  const radius = r / Math.cos(step / 2);
  const outer = q + side * (detail ? 0.02 : 0);
  const inner = q - side * width;
  const rim = (i, y, size) => P(s + Math.sin((i + phase) * step) * r * size,
    y, r + Math.cos((i + phase) * step) * radius * size);
  for (let i = 0; i < n; i++) {
    batch.quad(rim(i, inner, 1), rim(i + 1, inner, 1), rim(i + 1, outer, 1), rim(i, outer, 1), rubber);
  }
  const wheelFace = i => rim(i, outer, 1);
  roundPanel(batch, wheelFace, n, tread);
  const disc = outer + side * 0.009;
  if (detail) {
    roundPanel(batch, i => rim(i, disc, 0.62), n, hub);
    roundPanel(batch, i => rim(i, disc + side * 0.006, 0.50), n, hubShade);
    roundPanel(batch, i => rim(i, disc + side * 0.010, 0.21), n, hub);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5, offset = disc + side * 0.015;
      const x = s + r * 0.34 * Math.sin(a), h = r + r * 0.34 * Math.cos(a), d = r * 0.058;
      quad(batch, P, [x - d, offset, h - d], [x + d, offset, h - d], [x + d, offset, h + d], [x - d, offset, h + d], black);
    }
  } else {
    quad(batch, P, [s, disc, r + r * 0.52], [s + r * 0.52, disc, r],
      [s, disc, r - r * 0.52], [s - r * 0.52, disc, r], hub);
  }
}

function wheels(batch, P, axles, detail, sides = 5) {
  for (const [s, q, radius, width, hub] of axles) {
    for (const side of [-1, 1]) wheel(batch, P, s, side * q, radius, width, detail, sides, hub);
  }
}

function arches(batch, P, axles, sill, belt, paint) {
  for (const [s, , r] of axles) for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 8, b = (i + 1) * Math.PI / 8;
      const p = (t, width) => {
        const h = Math.min(belt[3], Math.max(sill[3], r + Math.sin(t) * (r + width)));
        const q = lerp(sill[2], belt[2], (h - sill[3]) / (belt[3] - sill[3]));
        return P(s + Math.cos(t) * (r + width), side * (q + 0.016), h);
      };
      batch.quad(p(a, 0.015), p(b, 0.015), p(b, 0.067), p(a, 0.067), paint);
    }
  }
}

function lampsAndBumpers(batch, front, rear, width, { low, high, bumper, grille, grilleTop = high, round, metal, upright }, detail) {
  const bumperTop = low - bumper * 0.23;
  const bumperPaint = metal ? chrome : framePaint;
  if (detail) {
    for (const face of [front, rear]) {
      plate(batch, (u, v, off) => face((u - 0.5) * 2 * width, low - bumper + v * bumper * 3.1, off + 0.061), 0.058, 0.25);
      batch.quad(face(-width, bumperTop, 0.064), face(width, bumperTop, 0.064),
        face(width * 0.96, bumperTop, 0.001), face(-width * 0.96, bumperTop, 0.001), metal ? zinc : framePaint);
    }
    for (const side of [-1, 1]) {
      const lamp = side * width * 0.73;
      panel(batch, rear, lamp - width * 0.19, lamp + width * 0.19, low, lerp(low, high, 0.32), indicator, 0.021);
    }
    if (metal) {
      for (const h of [low, grilleTop - 0.011]) panel(batch, front, -width * grille, width * grille, h, h + 0.011, zinc, 0.022);
    }
    for (let i = 1; i <= (upright ? 6 : 3); i++) {
      if (upright) {
        const q = width * grille * (i / 3.5 - 1);
        panel(batch, front, q, q + 0.019, low + 0.016, grilleTop - 0.012, zinc, 0.028);
      } else {
        const h = lerp(low, grilleTop, i / 4);
        panel(batch, front, -width * grille * 0.91, width * grille * 0.91, h, h + (grilleTop - low) * 0.065, zinc, 0.028);
      }
    }
    if (round) for (const side of [-1, 1]) {
      const cy = (low + high) / 2, radius = (high - low) * 0.48;
      const rim = i => front(side * width * 0.73 + Math.cos(i * Math.PI / 6) * radius,
        cy + Math.sin(i * Math.PI / 6) * radius, 0.024);
      roundPanel(batch, rim, 12, headlight);
    }
    return;
  }
  for (const face of [front, rear]) {
    panel(batch, face, -width, width, low - bumper, bumperTop, bumperPaint, 0.064);
  }
  panel(batch, front, -width * grille, width * grille, low, grilleTop, black, 0.016);
  for (const side of [-1, 1]) {
    const lamp = side * width * 0.73, h = (low + high) / 2;
    if (round) {
      const r = (high - low) * 0.43;
      batch.quad(front(lamp - r, h), front(lamp, h + r), front(lamp + r, h), front(lamp, h - r), headlight);
    } else panel(batch, front, lamp - width * 0.20, lamp + width * 0.20, low, high, headlight);
    panel(batch, rear, lamp - width * 0.19, lamp + width * 0.19, low, high, taillight);
  }
}

function cabin(batch, P, low, roof, paint, { windows = 2, split = false, rear = true, frontBottom = 0.12,
  endTop = 0.88, sideStart = 0.05, sideEnd = 0.95, cap = true, corner = 0 } = {}) {
  shell(batch, P, low, roof, paint, cap, corner);
  const front = end(P, low, roof, 1);
  const inset = corner ? 0.105 : 0.065;
  if (split) {
    panel(batch, front, inset, 0.483, frontBottom, endTop, glass);
    panel(batch, front, 0.517, 1 - inset, frontBottom, endTop, glass);
  } else panel(batch, front, inset, 1 - inset, frontBottom, endTop, glass);
  if (rear) panel(batch, end(P, low, roof, -1), 0.15, 0.85, 0.15, endTop, glass);
  for (const side of [-1, 1]) {
    const face = flank(P, low, roof, side), margin = windows > 3 ? 0.012 : 0.028;
    for (let i = 0; i < windows; i++) {
      panel(batch, face, lerp(sideStart, sideEnd, i / windows) + margin, lerp(sideStart, sideEnd, (i + 1) / windows) - margin,
        0.12, 0.86, sideGlass);
    }
  }
}

const passenger = {
  vaz2107: {
    sill: [-2.09, 2.08, 0.77, 0.27], belt: [-2.14, 2.13, 0.82, 0.76],
    cabin: [-1.38, 0.91, 0.77, 0.76], roof: [-0.85, 0.33, 0.70, 1.43],
    wheels: [[-1.24, 0.83, 0.299, 0.19], [1.20, 0.83, 0.299, 0.19]],
    face: { low: 0.52, high: 0.70, bumper: 0.15, grille: 0.47, metal: true, upright: true },
  },
  vaz2109: {
    sill: [-1.99, 1.97, 0.77, 0.28], belt: [-2.00, 2.04, 0.82, 0.78],
    cabin: [-1.91, 0.94, 0.78, 0.78], roof: [-1.32, 0.28, 0.69, 1.40],
    wheels: [[-1.24, 0.83, 0.294, 0.19], [1.20, 0.83, 0.294, 0.19]],
    face: { low: 0.50, high: 0.67, bumper: 0.18, grille: 0.51 },
  },
  niva: {
    sill: [-1.78, 1.86, 0.77, 0.35], belt: [-1.86, 1.91, 0.81, 0.91],
    cabin: [-1.82, 0.77, 0.77, 0.91], roof: [-1.52, 0.40, 0.70, 1.63],
    wheels: [[-1.06, 0.83, 0.356, 0.21], [1.13, 0.83, 0.356, 0.21]],
    face: { low: 0.62, high: 0.84, bumper: 0.16, grille: 0.71, round: true },
  },
  uaz469: {
    sill: [-1.98, 1.98, 0.80, 0.42], belt: [-2.04, 2.01, 0.87, 1.14],
    cabin: [-1.96, 0.64, 0.81, 1.14], roof: [-1.82, 0.49, 0.75, 1.99],
    wheels: [[-1.23, 0.90, 0.39, 0.23], [1.16, 0.90, 0.39, 0.23]],
    face: { low: 0.76, high: 1.04, bumper: 0.27, grille: 0.49, round: true, upright: true },
    softTop: true,
  },
};

function passengerCar(batch, P, spec, options, detail) {
  const paint = color(options.paint ?? '#c4c2ae');
  const { sill, belt, cabin: glassLine, roof, wheels: axles, face, softTop } = spec;
  const cabinPaint = softTop ? color('#59594b') : paint;
  const front = end(P, glassLine, roof, 1);
  const shoulder = [belt[0], belt[1], belt[2], belt[3] - 0.084];
  const bonnet = [belt[0] + 0.045, belt[1] - 0.064, belt[2] - 0.035, belt[3]];
  wheels(batch, P, axles, detail);
  lampsAndBumpers(batch, fascia(P, sill, shoulder, 1), fascia(P, sill, shoulder, -1), belt[2], face, detail);
  if (detail) {
    arches(batch, P, axles, sill, shoulder, paint.clone().multiplyScalar(0.45));
    mirror(batch, P, glassLine[1] - 0.18, glassLine[2] + 0.003, glassLine[3] + 0.20, 0.145);
    windscreenWipers(batch, front, 0.12);
    for (const side of [-1, 1]) {
      const at = flank(P, sill, shoulder, side);
      for (const u of softTop ? [0.29, 0.57] : [0.43, 0.67]) {
        panel(batch, at, u, u + 0.034, 0.83, 0.875, chrome);
        panel(batch, at, u - 0.018, u - 0.014, 0.14, 0.98, paint.clone().multiplyScalar(0.49));
      }
      panel(batch, at, 0.032, 0.975, 0.58, 0.63, framePaint);
    }
    if (softTop) pipe(batch, [P(-2.025, 0.17, 1.01), P(-2.197, 0.17, 1.01)], 0.31, rubber, 12);
    return;
  }
  shell(batch, P, sill, shoulder, paint, false);
  shell(batch, P, shoulder, bonnet, paint);
  cabin(batch, P, glassLine, roof, cabinPaint, { split: softTop, sideStart: 0.045 });
  if (softTop) {
    const rim = i => P(-2.18, 0.17 + Math.sin(i * Math.PI / 4) * 0.31, 1.01 + Math.cos(i * Math.PI / 4) * 0.31);
    roundPanel(batch, rim, 8, rubber);
    roundPanel(batch, i => P(-2.198, 0.17 + Math.sin(i * Math.PI / 4) * 0.13, 1.01 + Math.cos(i * Math.PI / 4) * 0.13), 8, hubShade);
  }
}

function bus(batch, P, spec, options, detail) {
  const { rings, axles, windows, doors, face, lowStripe } = spec;
  const [sill, belt, brow, roof] = rings;
  const paint = color(options.paint ?? spec.paint), stripe = color(options.stripe ?? spec.stripe);
  const front = end(P, belt, brow, 1);
  wheels(batch, P, axles, detail);
  lampsAndBumpers(batch, fascia(P, sill, belt, 1), fascia(P, sill, belt, -1), belt[2], face, detail);
  if (detail) {
    arches(batch, P, axles, sill, belt, framePaint);
    mirror(batch, P, belt[1] - 0.16, belt[2] - 0.025, belt[3] + 0.43, 0.19);
    windscreenWipers(batch, front, 0.13);
    const door = flank(P, sill, belt, 1);
    const doorWindow = flank(P, belt, brow, 1);
    for (const u of doors) {
      for (const edge of [u - 0.041, u, u + 0.041]) panel(batch, door, edge, edge + 0.002, 0.08, 1, black, 0.022);
      panel(batch, doorWindow, u - 0.043, u + 0.043, 0.07, 0.89, paint, 0.018);
      for (const edge of [u - 0.037, u + 0.004]) panel(batch, doorWindow, edge, edge + 0.032, 0.105, 0.86, sideGlass, 0.024);
      for (const edge of [u - 0.012, u + 0.012]) {
        shortBar(batch, door(edge, 0.53, 0.042), door(edge, 0.72, 0.042), 0.027, zinc);
      }
    }
    return;
  }
  shell(batch, P, sill, belt, paint, false);
  cabin(batch, P, belt, brow, paint, { windows, split: true, endTop: 0.83, cap: false });
  shell(batch, P, brow, roof, paint);
  for (const side of [-1, 1]) {
    panel(batch, flank(P, sill, belt, side), 0, 1, 0.77, 0.94, stripe);
    if (lowStripe) panel(batch, flank(P, sill, belt, side), 0.005, 0.995, 0.3, 0.41, stripe);
  }
  panel(batch, end(P, sill, belt, 1), 0.02, 0.98, 0.77, 0.94, stripe);
  panel(batch, front, 0.345, 0.655, 0.86, 0.975, black);
}

const busSpecs = {
  paz3205: {
    rings: [[-3.49, 3.46, 1.22, 0.49], [-3.49, 3.46, 1.24, 1.83],
      [-3.32, 3.17, 1.21, 2.63], [-3.16, 3.04, 1.03, 2.94]],
    axles: [[-1.90, 1.25, 0.46, 0.37], [1.91, 1.25, 0.46, 0.27]], windows: 5, doors: [0.88],
    face: { low: 0.97, high: 1.25, bumper: 0.40, grille: 0.43, round: true, metal: true },
    paint: '#e3dbbc', stripe: '#2d62a8',
  },
  liaz5256: {
    rings: [[-5, 5, 1.265, 0.50], [-4.99, 4.98, 1.275, 1.78],
      [-4.93, 4.82, 1.25, 2.68], [-4.82, 4.74, 1.13, 2.97]],
    axles: [[-2.58, 1.28, 0.47, 0.42], [2.77, 1.28, 0.47, 0.31]], windows: 7, doors: [0.14, 0.47, 0.91],
    face: { low: 0.91, high: 1.16, bumper: 0.39, grille: 0.46 },
    paint: '#e9e9e1', stripe: '#2d62a8', lowStripe: true,
  },
  liaz677: {
    rings: [[-4.90, 4.91, 1.19, 0.61], [-4.98, 4.99, 1.25, 1.93],
      [-4.86, 4.65, 1.23, 2.66], [-4.67, 4.46, 1.02, 2.96]],
    axles: [[-2.53, 1.25, 0.48, 0.40], [2.61, 1.25, 0.48, 0.31]], windows: 6, doors: [0.14, 0.88],
    face: { low: 1.08, high: 1.39, bumper: 0.43, grille: 0.48, round: true, metal: true },
    paint: '#e8dcc1', stripe: '#ad6735', lowStripe: true,
  },
  uaz452: {
    rings: [[-2.14, 2.11, 0.87, 0.44], [-2.19, 2.18, 0.95, 1.36],
      [-2.14, 1.94, 0.92, 1.89], [-2.03, 1.80, 0.77, 2.16]],
    axles: [[-1.18, 0.935, 0.38, 0.24], [1.21, 0.935, 0.38, 0.24]], windows: 3, doors: [0.58],
    face: { low: 0.88, high: 1.14, bumper: 0.33, grille: 0.48, round: true },
    paint: '#b5a270',
  },
};

function van452(batch, P, spec, options, detail) {
  const [sill, belt, brow, roof] = spec.rings, paint = color(options.paint ?? spec.paint);
  wheels(batch, P, spec.axles, detail);
  lampsAndBumpers(batch, fascia(P, sill, belt, 1), fascia(P, sill, belt, -1), belt[2], spec.face, detail);
  if (detail) {
    arches(batch, P, spec.axles, sill, belt, paint.clone().multiplyScalar(0.45));
    windscreenWipers(batch, end(P, belt, brow, 1), 0.12);
    mirror(batch, P, 1.69, 0.89, 1.49, 0.18);
    for (const side of [-1, 1]) {
      const face = flank(P, sill, belt, side);
      for (const u of [0.58, 0.73]) {
        panel(batch, face, u, u + 0.035, 0.80, 0.84, zinc);
        panel(batch, face, u - 0.02, u - 0.015, 0.03, 1, framePaint);
      }
    }
    return;
  }
  shell(batch, P, sill, belt, paint, false, 0.11);
  cabin(batch, P, belt, brow, paint, { windows: 3, split: true, cap: false, corner: 0.11 });
  shell(batch, P, brow, roof, paint, true, 0.11);
}

const truckSpecs = {
  gaz51: {
    rails: [-2.92, 2.74, 0.47, 0.52, 0.78], load: [-2.9, 0.28, 1.02, 0.99, 1.53],
    cab: [[0.30, 1.68, 0.88, 0.65], [0.32, 1.74, 0.91, 1.68], [0.43, 1.4, 0.78, 2.27]],
    hood: [[1.63, 2.77, 0.52, 0.71], [1.59, 2.71, 0.45, 1.47]],
    face: { low: 0.99, high: 1.40, bumper: 0.30, grille: 0.48, round: true, upright: true, metal: true },
    axles: [[-1.49, 0.90, 0.45, 0.35], [1.81, 0.86, 0.45, 0.22]], paint: '#68715a',
  },
  gazelle: {
    rails: [-2.76, 2.65, 0.50, 0.49, 0.79], load: [-2.76, 0.86, 1.02, 0.89, 2.84],
    cab: [[0.91, 2.27, 0.93, 0.53], [0.91, 2.23, 0.97, 1.50], [0.96, 1.75, 0.84, 2.36]],
    hood: [[2.10, 2.74, 0.92, 0.65], [2.04, 2.64, 0.88, 1.30]],
    face: { low: 0.96, high: 1.22, bumper: 0.34, grille: 0.44 },
    axles: [[-1.63, 0.99, 0.36, 0.30], [1.75, 0.96, 0.36, 0.23]], paint: '#d9dcd8',
  },
  gaz3307: {
    rails: [-3.26, 3.17, 0.56, 0.66, 0.95], load: [-3.26, 0.95, 1.17, 1.13, 3.30],
    cab: [[0.99, 2.54, 1.06, 0.88], [0.99, 2.48, 1.07, 1.98], [1.05, 2.20, 1.00, 2.77]],
    hood: [[2.43, 3.28, 1.02, 0.98], [2.43, 3.20, 0.72, 1.82]],
    face: { low: 1.21, high: 1.57, bumper: 0.27, grille: 0.54, round: true, metal: true },
    axles: [[-1.99, 1.14, 0.47, 0.37], [2.32, 1.11, 0.47, 0.27]], paint: '#5b7f9a',
  },
  flour: {
    rails: [-3.96, 4.18, 0.52, 0.70, 1.05], load: [-3.8, 1.95, 1.08, 0.97, 3.32],
    cab: [[2.18, 3.40, 1.08, 0.89], [2.18, 3.36, 1.08, 1.98], [2.27, 3.11, 0.98, 2.77]],
    hood: [[3.29, 4.25, 1.05, 0.95], [3.27, 4.18, 0.75, 1.85]],
    face: { low: 1.22, high: 1.55, bumper: 0.31, grille: 0.54, round: true, metal: true },
    axles: [[-2.75, 1.06, 0.50, 0.36], [-1.55, 1.06, 0.50, 0.36], [3.45, 1.09, 0.50, 0.28]], paint: '#c9cdcf',
  },
  kamaz: {
    rails: [-4.15, 3.69, 0.65, 0.67, 1.09], load: [-4.12, 0.93, 1.24, 1.40, 2.64],
    cab: [[1.26, 3.81, 1.20, 1.20], [1.28, 3.77, 1.26, 2.28], [1.32, 3.51, 1.19, 3.17]],
    face: { low: 1.38, high: 1.65, bumper: 0.23, grille: 0.53, grilleTop: 1.90 },
    axles: [[-3.11, 1.30, 0.60, 0.44], [-1.75, 1.30, 0.60, 0.44], [2.60, 1.28, 0.60, 0.32]],
    paint: '#cb7731',
  },
  reefer: {
    rails: [4.42, 9.57, 0.65, 0.63, 1.10], load: [-6.6, 6.6, 1.25, 1.19, 4.10],
    cab: [[7.22, 9.60, 1.18, 0.78], [7.25, 9.58, 1.22, 2.19], [7.28, 9.28, 1.16, 3.14]],
    face: { low: 0.97, high: 1.25, bumper: 0.31, grille: 0.54, grilleTop: 1.66 },
    axles: [[-4.84, 1.24, 0.51, 0.39], [-3.61, 1.24, 0.51, 0.39],
      [5.13, 1.24, 0.52, 0.40], [8.38, 1.23, 0.51, 0.29]], paint: '#d9dde0',
  },
  panelTruck: {
    rails: [-6.50, 6.50, 0.72, 0.54, 1.07], load: [-4.97, 1.23, 1.12, 1.13, 3.29],
    cab: [[3.35, 6.37, 1.19, 0.94], [3.40, 6.34, 1.23, 2.11], [3.48, 6.10, 1.18, 2.94]],
    face: { low: 1.17, high: 1.45, bumper: 0.42, grille: 0.54, grilleTop: 1.74 },
    axles: [[-4.92, 1.28, 0.51, 0.43], [-3.66, 1.28, 0.51, 0.43],
      [2.76, 1.28, 0.51, 0.43], [5.47, 1.25, 0.51, 0.31]], paint: '#6c8188',
  },
  timber: {
    rails: [-4.80, 3.69, 0.70, 0.70, 1.08], load: [-4.57, 1.12, 1.26, 1.16, 3.13],
    cab: [[1.30, 3.52, 1.19, 1.03], [1.31, 3.49, 1.24, 2.14], [1.39, 3.29, 1.18, 3.00]],
    face: { low: 1.22, high: 1.52, bumper: 0.31, grille: 0.54, grilleTop: 1.76 },
    axles: [[-3.39, 1.40, 0.54, 0.38], [-2.13, 1.40, 0.54, 0.39], [2.63, 1.34, 0.54, 0.29]],
    paint: '#777862',
  },
};

function truckTrim(batch, P, spec, detail, paint, stripe) {
  const [sill, belt, roof] = spec.cab, [rear, , width, floor] = spec.load;
  const front = end(P, belt, roof, 1);
  const nose = fascia(P, ...(spec.hood ?? [sill, belt]), 1);
  const tail = (q, h, off = 0.009) => P(rear - off, q, floor - spec.face.high + h + 0.045);
  lampsAndBumpers(batch, nose, tail, Math.min(1.29, Math.max(width, belt[2])), spec.face, detail);
  if (detail) {
    const rearBarY = floor - (spec.face.high - spec.face.low) - spec.face.bumper * 0.59 + 0.045;
    axisBox(batch, P, rear - 0.057, rear + 0.30, 0, rearBarY, width * 1.75, 0.105, framePaint);
    for (const q of [-0.51, 0.51]) {
      shortBar(batch, P(rear + 0.09, q, rearBarY), P(rear + 0.42, q, floor + 0.02), 0.11, framePaint);
    }
    arches(batch, P, [spec.axles.at(-1)], sill, belt, framePaint);
    mirror(batch, P, belt[1] - 0.22, belt[2] - 0.056, lerp(belt[3], roof[3], 0.39), 0.21);
    windscreenWipers(batch, front, 0.12);
    for (const side of [-1, 1]) {
      const door = flank(P, sill, belt, side);
      panel(batch, door, 0.29, 0.38, 0.82, 0.88, chrome);
      panel(batch, door, 0.24, 0.25, 0.15, 1, paint.clone().multiplyScalar(0.60));
      shortBar(batch, door(0.26, 0.01, 0.08), door(0.64, 0.01, 0.08), 0.055, framePaint);
      shortBar(batch, door(0.34, 0.19, 0.045), door(0.34, 0.55, 0.045), 0.029, zinc);
    }
    return;
  }
  shell(batch, P, sill, belt, paint, false);
  if (spec.hood) {
    shell(batch, P, ...spec.hood, paint);
    if (spec.face.round) {
      const nose = spec.hood[0][1];
      const a = spec.hood[0][0] - 0.17, b = nose - 0.053, h = spec.face.low + 0.21;
      for (const side of [-1, 1]) {
        const q = side * 1.09, edge = side * 0.74;
        quad(batch, P, [a, q, h], [b, q, h], [b, edge, h + 0.04], [a, edge, h + 0.04], paint);
        quad(batch, P, [b, q, h - 0.24], [b, edge, h - 0.24], [b, edge, h + 0.04], [b, q, h], paint);
      }
    }
  }
  cabin(batch, P, belt, roof, paint, { windows: 1, split: !spec.hood, rear: false, sideStart: 0.10 });
  if (stripe) {
    for (const side of [-1, 1]) panel(batch, flank(P, sill, belt, side), 0.004, 0.996, 0.68, 0.9, stripe);
    panel(batch, end(P, sill, belt, 1), 0.005, 0.995, 0.68, 0.9, stripe);
  }
}

function vanBody(batch, P, [back, front, width, floor, roof], fill, options, detail, cold) {
  const seam = fill.clone().multiplyScalar(0.67);
  const section = [[back, front, width, floor], [back, front, width, roof]];
  if (detail) {
    const rear = end(P, ...section, -1);
    panel(batch, rear, 0.497, 0.503, 0.052, 0.95, seam);
    for (const u of [0.12, 0.44, 0.56, 0.89]) {
      panel(batch, rear, u, u + 0.012, 0.09, 0.90, zinc);
      for (const h of [0.14, 0.82]) panel(batch, rear, u - 0.028, u + 0.027, h, h + 0.036, zinc, 0.022);
    }
    for (const side of [-1, 1]) {
      const face = flank(P, ...section, side);
      for (const h of [0.031, 0.94]) panel(batch, face, 0, 1, h, h + 0.027, chrome);
      if (options.text) {
        const unit = cold ? 0.155 : Math.min(0.111, (roof - floor) * 0.057);
        const ink = color(cold ? '#2f5b9a' : '#a8281f');
        wallText(batch, (s, h) => P((back + front) / 2 + side * s, side * (width + 0.024), floor + (roof - floor) * 0.35 + h),
          options.text, unit, ink);
      }
    }
    if (cold) {
      const at = end(P, ...section, 1);
      axisBox(batch, P, front - 0.01, front + 0.134, 0, roof - 0.32, width * 0.98, 0.54, white);
      for (let i = 0; i < 6; i++) panel(batch, at, 0.282, 0.718, 0.83 + i * 0.017, 0.835 + i * 0.017, black, 0.145);
    }
    return;
  }
  box(batch, P, back, front, width, floor, roof, fill);
  if (cold) {
    shell(batch, P, [back + 0.10, front - 0.05, 0.47, 0.88], [back + 0.10, front - 0.05, 0.47, 1.20], framePaint, false);
  } else for (const side of [-1, 1]) {
    panel(batch, flank(P, ...section, side), 0, 1, 0.13, 0.225, color('#b23a2e'));
  }
}

function bulkBody(batch, P, [back, front, width, floor, top], fill, cargo, detail, flat) {
  const low = flat ? [back, front, width, floor] : [back + 0.15, front - 0.22, width - 0.22, floor];
  const high = [back, front, width, top];
  if (detail) {
    const rib = fill.clone().multiplyScalar(0.61);
    for (const side of [-1, 1]) {
      const face = flank(P, low, high, side);
      panel(batch, face, 0, 1, 0.945, 1.0, flat ? rib : rust);
      if (flat) panel(batch, face, 0, 1, 0.42, 0.48, rib);
      for (const u of [0.07, 0.26, 0.49, 0.73, 0.93]) {
        panel(batch, face, u, u + 0.022, 0.05, 0.96, rib);
      }
    }
    const gate = end(P, low, high, -1);
    for (const u of [0.175, 0.79]) panel(batch, gate, u, u + 0.035, 0.05, 0.96, rust);
    return;
  }
  shell(batch, P, low, high, fill, false);
  quad(batch, P, [low[0], -low[2], floor + 0.01], [low[1], -low[2], floor + 0.01],
    [low[1], low[2], floor + 0.01], [low[0], low[2], floor + 0.01], flat ? fill.clone().multiplyScalar(0.64) : rust);
  if (!flat) {
    quad(batch, P, [front - 0.20, -width, top], [front + 0.55, -width, top + 0.31],
      [front + 0.55, width, top + 0.31], [front - 0.20, width, top], fill);
    if (cargo) {
      const tone = color(cargo), a = back + 0.35, b = front - 0.34, w = width - 0.12;
      const ridge = [lerp(a, b, 0.38), -w * 0.12, top + 0.11];
      const corners = [[a, -w, top - 0.36], [b, -w, top - 0.28], [b, w, top - 0.31], [a, w, top - 0.29]];
      for (let i = 0; i < corners.length; i++) {
        batch.face(P(...corners[i]), P(...corners[(i + 1) % corners.length]), P(...ridge), tone.clone().multiplyScalar(1 - i * 0.045));
      }
    }
  }
}

function flourTank(batch, P, [back, front, radius, , roof], fill, detail) {
  if (detail) {
    for (const s of [-3.0, -1.1, 0.9]) pipe(batch, [P(s, 0, roof - 0.24), P(s, 0, roof)], 0.30, zinc, 8, true);
    shortBar(batch, P(back + 0.26, -0.28, roof - 0.12), P(front - 0.35, -0.28, roof - 0.12), 0.045, framePaint);
    for (let h = 1.14; h < 2.77; h += 0.23) shortBar(batch, P(front + 0.09, 0.63, h), P(front + 0.09, 0.98, h), 0.035, zinc);
    for (const q of [0.63, 0.98]) shortBar(batch, P(front + 0.09, q, 1.13), P(front + 0.09, q, 2.78), 0.037, zinc);
    return;
  }
  pipe(batch, [P(back, 0, 2.06), P(front, 0, 2.06)], radius, fill, 6, true);
}

function panelLoad(batch, P, [back, front, width, floor, roof], fill, detail) {
  if (detail) {
    for (const s of [back + 0.17, front - 0.27]) for (const side of [-1, 1]) {
      shortBar(batch, P(s, side * width, floor), P(s, 0, roof), 0.12, rust);
    }
    for (const side of [-1, 1]) for (const h of [1.64, 2.33, 2.83]) {
      shortBar(batch, P(back + 0.04, side * width * (roof - h) / (roof - floor), h),
        P(front - 0.04, side * width * (roof - h) / (roof - floor), h), 0.032, zinc);
    }
    return;
  }
  shell(batch, P, [back, front, width, floor], [back, front, 0.12, roof - 0.08], fill);
}

const bark = ['#625444', '#735d43', '#69513a', '#81674c', '#6d614d'].map(color);
const endWood = ['#bca579', '#a8916a', '#c1aa84'].map(color);

function timberLoad(batch, P, [back, front, width, floor, top], detail) {
  if (detail) {
    for (const s of [-4.10, -2.45, 0.60]) for (const side of [-1, 1]) {
      shortBar(batch, P(s, side * (width - 0.07), floor + 0.04), P(s, side * (width - 0.07), top), 0.13, framePaint);
    }
    for (const [s, side] of [[back, -1], [front, 1]]) {
      for (let row = 0; row < 4; row++) for (let col = 0; col < 6 - row; col++) {
        const q = (col - (5 - row) / 2) * 0.36, h = 1.52 + row * 0.32, r = 0.175;
        const rim = i => P(s + side * 0.023, q + Math.sin(i * Math.PI / 4) * r, h + Math.cos(i * Math.PI / 4) * r);
        roundPanel(batch, rim, 8, endWood[(row + col) % endWood.length]);
      }
    }
    const logs = [[1.49, 1.04], [1.78, 1.04], [2.06, 0.93], [2.36, 0.71]];
    for (const side of [-1, 1]) for (const [i, [h, q]] of logs.entries()) {
      for (let j = 0; j < 4; j++) {
        const p = (s, t) => P(s, side * (q + Math.cos(t) * 0.14), h + Math.sin(t) * 0.15);
        const a = j * Math.PI / 4 - Math.PI / 2, b = a + Math.PI / 4;
        batch.quad(p(back, a), p(front, a), p(front, b), p(back, b), bark[(i + j) % bark.length]);
      }
    }
    return;
  }
  box(batch, P, back, front, width, floor - 0.04, floor + 0.14, rust);
  const sections = [[-1.08, 1.34], [-1.06, 1.88], [-0.56, 2.57], [0, 2.71], [0.56, 2.57], [1.06, 1.88], [1.08, 1.34]];
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i];
    quad(batch, P, [back, ...a], [front, ...a], [front, ...b], [back, ...b], bark[(i - 1) % bark.length]);
    for (const s of [back, front]) batch.face(P(s, 0, floor + 0.18), P(s, ...a), P(s, ...b), endWood[i % endWood.length]);
  }
}

function truck(batch, P, spec, body, options, detail) {
  const paint = color(options.livery?.cab ?? options.paint ?? spec.paint);
  const fill = color(options.body ?? options.paint ?? '#e5e3d9');
  const stripe = options.livery?.stripe ? color(options.livery.stripe) : null;
  wheels(batch, P, spec.axles, detail);
  truckTrim(batch, P, spec, detail, paint, stripe);
  if (!detail) box(batch, P, ...spec.rails, framePaint);
  if (body === 'van' || body === 'reefer') vanBody(batch, P, spec.load, fill, options, detail, body === 'reefer');
  else if (body === 'flour') flourTank(batch, P, spec.load, fill, detail);
  else if (body === 'panel') panelLoad(batch, P, spec.load, fill, detail);
  else if (body === 'timber') timberLoad(batch, P, spec.load, detail);
  else bulkBody(batch, P, spec.load, fill, options.cargo, detail, body === 'flat');
}

const trackSpecs = {
  tdt55: { length: 2.02, half: 1.18, deck: 0.96, height: 2.37, cab: -0.23, hood: 1.9, lift: 0.18, winch: true },
  t100: { length: 2.25, half: 1.32, deck: 1.17, height: 2.64, cab: -1.04, hood: 2.07, lift: 0.20 },
  t130: { length: 2.09, half: 1.42, deck: 1.17, height: 3.27, cab: -0.99, hood: 2.32, lift: 0.26, blade: true },
  excavator: { length: 2.04, half: 1.42, deck: 1.48, height: 3.27, cab: -1.04, hood: 1.84, lift: 0.30, arm: true },
};

const trackWidth = 0.57, trackContact = 0.04;

function tracks(batch, P, length, half, detail) {
  const h = half > 1.35 ? 1.045 : 0.81;
  const shape = [[-length * 0.86, trackContact], [length * 0.85, trackContact], [length, h * 0.55],
    [length * 0.91, h], [-length * 0.82, h], [-length, h * 0.53]];
  for (const side of [-1, 1]) {
    const a = side * (half - trackWidth), b = side * half;
    if (detail) {
      for (let i = 0; i < 7; i++) {
        const s = lerp(-length * 0.81, length * 0.81, i / 6);
        const r = (i === 0 || i === 6 ? 0.35 : 0.24) * h / 0.81;
        roundPanel(batch, k => P(s + Math.sin(k * Math.PI / 5) * r, b + side * 0.012, h * 0.52 + Math.cos(k * Math.PI / 5) * r), 10, hubShade);
        roundPanel(batch, k => P(s + Math.sin(k * Math.PI / 4) * r * 0.53, b + side * 0.022,
          h * 0.52 + Math.cos(k * Math.PI / 4) * r * 0.53), 8, framePaint);
      }
      for (let i = 0; i < 13; i++) {
        const s = lerp(-length * 0.78, length * 0.88, i / 12);
        quad(batch, P, [s, a, h + 0.01], [s + 0.054, a, h + 0.01], [s + 0.054, b, h + 0.01], [s, b, h + 0.01], zinc);
      }
      continue;
    }
    for (let i = 0; i < shape.length; i++) {
      const [s, y] = shape[i], [t, top] = shape[(i + 1) % shape.length];
      quad(batch, P, [s, a, y], [t, a, top], [t, b, top], [s, b, y], rubber);
    }
    roundPanel(batch, i => P(shape[i][0], b, shape[i][1]), shape.length, tread);
  }
}

function tracked(batch, P, spec, options, detail) {
  const { length, half, deck, height, cab, hood, lift, arm, blade, winch } = spec;
  const paint = color(options.paint ?? '#a18754');
  const q = arm ? 0.38 : 0, F = (s, t, h) => P(s, q + t, h);
  const low = [cab - 0.69, cab + 0.72, arm ? 0.66 : 0.88, lerp(deck, height, 0.51)];
  const top = [cab - 0.72, cab + 0.68, low[2] * 0.96, height];
  tracks(batch, P, length, half, detail);
  if (detail) {
    windscreenWipers(batch, end(F, low, top, 1), 0.12);
    for (const side of [-1, 1]) {
      shortBar(batch, F(cab + 0.48, side * low[2], deck), F(cab + 0.48, side * low[2], low[3] + 0.11), 0.051, zinc);
      panel(batch, flank(F, [low[0], low[1], low[2], deck], low, side), 0.44, 0.54, 0.82, 0.88, chrome);
    }
    if (arm) {
      pipe(batch, [P(1.18, 0.23, 2.38), P(2.98, 0.23, 4.94)], 0.082, zinc, 8, true);
    } else {
      const engine = end(P, [cab + 0.46, hood, 0.63, deck], [cab + 0.45, hood, 0.56, low[3] + lift], 1);
      panel(batch, engine, 0.09, 0.91, 0.23, 0.84, black);
    }
    return;
  }
  box(batch, P, -length, length * 0.92, half - 0.23, deck - 0.50, deck + 0.02, paint);
  box(batch, F, low[0], low[1], low[2], deck, low[3], paint);
  cabin(batch, F, low, top, paint, { windows: 1 });
  if (arm) {
    beam(batch, P(0.82, 0, 1.84), P(3.42, 0, 5.71), 0.43, 0.54, paint);
    beam(batch, P(3.42, 0, 5.69), P(5.44, 0, 0.93), 0.35, 0.42, paint);
    axisBox(batch, P, 5.04, 5.88, 0, 0.60, 1.03, 0.69, rust);
  } else {
    shell(batch, P, [cab + 0.46, hood, 0.63, deck], [cab + 0.45, hood, 0.56, low[3] + lift], paint);
    axisBox(batch, P, hood * 0.47, hood * 0.47 + 0.09, -0.36, low[3] + lift + 0.21, 0.10, 0.65, framePaint);
    if (winch) axisBox(batch, P, -length, -1.08, 0, deck + 0.12, 1.42, 0.29, framePaint);
    if (blade) {
      for (const side of [-1, 1]) beam(batch, P(0.51, side * 1.04, 0.96), P(2.99, side * 1.04, 0.66), 0.19, 0.22, zinc);
      shell(batch, P, [3.07, 3.38, 1.73, 0.14], [2.98, 3.14, 1.73, 1.16], rust);
    }
  }
}

function mtz80(batch, P, options, detail) {
  const paint = color(options.paint ?? '#446982');
  const axles = [[-0.96, 0.98, 0.72, 0.36], [1.38, 0.84, 0.43, 0.22]];
  const low = [-1.66, -0.31, 0.76, 1.65], top = [-1.57, -0.38, 0.71, 2.77];
  wheels(batch, P, axles, detail);
  if (detail) {
    mirror(batch, P, -0.49, 0.76, 2.40, 0.18);
    windscreenWipers(batch, end(P, low, top, 1), 0.12);
    for (const side of [-1, 1]) {
      shortBar(batch, P(-0.83, side * 0.87, 0.94), P(-0.83, side * 0.87, 1.65), 0.035, zinc);
      panel(batch, flank(P, low, top, side), 0.51, 0.61, 0.052, 0.082, chrome);
    }
    return;
  }
  box(batch, P, -1.83, 2.01, 0.43, 0.49, 0.92, framePaint);
  box(batch, P, -1.70, -0.29, 0.76, 0.92, low[3], paint);
  shell(batch, P, [-0.35, 2.01, 0.43, 0.89], [-0.36, 1.95, 0.41, 1.60], paint);
  cabin(batch, P, low, top, paint, { windows: 1 });
  const face = fascia(P, [-0.35, 2.01, 0.43, 0.89], [-0.36, 1.95, 0.41, 1.60], 1);
  for (const side of [-1, 1]) {
    axisBox(batch, P, -1.59, -0.34, side * 0.82, 1.49, 0.33, 0.09, paint);
    panel(batch, face, side * 0.27, side * 0.40, 1.19, 1.38, headlight, 0.019);
  }
  panel(batch, face, -0.39, 0.39, 1.0, 1.54, black);
  axisBox(batch, P, 0.52, 0.64, -0.31, 1.95, 0.10, 0.79, black);
}

const belazAxles = [[-2.18, 1.79, 0.82, 0.66], [2.4, 1.54, 0.82, 0.44]];

function belaz(batch, P, options, detail) {
  const paint = color(options.paint ?? '#bd8d48'), steel = color('#797c72');
  const low = [0.31, 2.48, 0.61, 3.04], top = [0.35, 2.34, 0.58, 3.98];
  const F = (s, q, h) => P(s, q + (options.cabSide ?? 1) * 0.90, h);
  wheels(batch, P, belazAxles.map(axle => [...axle, paint]), detail);
  bulkBody(batch, P, [-3.96, 0.76, 1.54, 1.69, 2.86], paint, options.cargo, detail, false);
  if (detail) {
    windscreenWipers(batch, end(F, low, top, 1), 0.12);
    mirror(batch, F, 2.17, 0.63, 3.50, 0.32);
    for (const s of [2.68, 3.11]) shortBar(batch, P(s, -1.24, 1.48), P(s, -1.24, 2.71), 0.055, steel);
    for (let h = 1.55; h < 2.66; h += 0.23) shortBar(batch, P(2.68, -1.24, h), P(3.11, -1.24, h), 0.052, steel);
    return;
  }
  box(batch, P, -3.58, 3.23, 1.17, 0.98, 1.47, steel);
  box(batch, P, 0.33, 3.50, 1.38, 1.49, 2.70, paint);
  box(batch, F, low[0], low[1], low[2], 2.69, low[3], paint);
  cabin(batch, F, low, top, paint, { windows: 1, rear: false });
  const face = end(P, [0.33, 3.50, 1.38, 1.49], [0.33, 3.50, 1.38, 2.70], 1);
  panel(batch, face, 0.33, 0.72, 0.17, 0.81, black);
  for (const u of [0.14, 0.81]) panel(batch, face, u, u + 0.074, 0.23, 0.40, headlight);
}

function yardMachine(batch, P, options, detail, crane) {
  const paint = color(options.paint), length = crane ? 7.4 : 5.8, w = crane ? 1.275 : 1.43;
  const r = crane ? 0.48 : 0.71, deck = r * 1.44 + 0.23, s = crane ? 2.29 : -0.17;
  const axles = [[-length * 0.34, w + r * 0.41, r, r * 0.82], [length * 0.32, w + r * 0.41, r, r * 0.82]];
  const low = [s - 0.69, s + 0.69, w - 0.125, deck + 0.91];
  const top = [s - 0.72, s + 0.55, w - 0.14, deck + 1.81];
  wheels(batch, P, axles, detail);
  if (detail) {
    mirror(batch, P, s + 0.60, low[2], low[3] + 0.49, 0.19);
    windscreenWipers(batch, end(P, low, top, 1), 0.12);
    if (crane) shortBar(batch, P(length * 1.37, 0.10, 6.67), P(length * 1.37, 0.10, 3.60), 0.054, zinc);
    return;
  }
  box(batch, P, -length / 2, length / 2, w * 0.91, deck - 0.35, deck + 0.09, framePaint);
  box(batch, P, low[0], low[1], low[2], deck, low[3], paint);
  cabin(batch, P, low, top, paint, { windows: 1 });
  if (crane) {
    axisBox(batch, P, -2.65, -0.16, 0, deck + 0.42, w * 1.42, 0.84, zinc);
    const a = P(-length * 0.31, 0.10, deck + 0.8), b = P(length * 0.61, 0.10, 5.05), c = P(length * 1.37, 0.10, 6.65);
    beam(batch, a, b, 0.49, 0.50, paint);
    beam(batch, b, c, 0.30, 0.33, zinc);
  } else {
    axisBox(batch, P, -2.56, -0.80, 0, deck + 0.58, w * 1.44, 1.15, paint);
    for (const q of [-0.68, 0.68]) beam(batch, P(0.18, q, deck + 0.5), P(length * 0.66, q, 0.52), 0.25, 0.24, paint);
    shell(batch, P, [length * 0.70, length * 0.83, w * 1.14, 0.06],
      [length * 0.57, length * 0.68, w * 1.14, 0.98], zinc, false);
  }
}

const models = {
  vaz2107: (b, p, o, d) => passengerCar(b, p, passenger.vaz2107, o, d),
  vaz2109: (b, p, o, d) => passengerCar(b, p, passenger.vaz2109, o, d),
  niva: (b, p, o, d) => passengerCar(b, p, passenger.niva, o, d),
  uaz469: (b, p, o, d) => passengerCar(b, p, passenger.uaz469, o, d),
  uaz452: (b, p, o, d) => van452(b, p, busSpecs.uaz452, o, d),
  gaz51: (b, p, o, d) => truck(b, p, truckSpecs.gaz51, 'flat', o, d),
  gazelleVan: (b, p, o, d) => truck(b, p, truckSpecs.gazelle, 'van', o, d),
  gazelleFlat: (b, p, o, d) => truck(b, p, { ...truckSpecs.gazelle, load: [-2.76, 0.86, 1.02, 0.89, 1.42] }, 'flat', o, d),
  gaz3307Van: (b, p, o, d) => truck(b, p, truckSpecs.gaz3307, 'van', o, d),
  gaz3307Flat: (b, p, o, d) => truck(b, p, { ...truckSpecs.gaz3307, load: [-3.26, 0.95, 1.17, 1.13, 1.83] }, 'flat', o, d),
  flour: (b, p, o, d) => truck(b, p, truckSpecs.flour, 'flour', o, d),
  kamazDump: (b, p, o, d) => truck(b, p, truckSpecs.kamaz, 'dump', o, d),
  kamazFlat: (b, p, o, d) => truck(b, p, { ...truckSpecs.kamaz, load: [-4.12, 0.93, 1.24, 1.35, 2.10] }, 'flat', o, d),
  reefer: (b, p, o, d) => truck(b, p, truckSpecs.reefer, 'reefer', o, d),
  panelTruck: (b, p, o, d) => truck(b, p, truckSpecs.panelTruck, 'panel', o, d),
  timber: (b, p, o, d) => truck(b, p, truckSpecs.timber, 'timber', o, d),
  paz3205: (b, p, o, d) => bus(b, p, busSpecs.paz3205, o, d),
  liaz5256: (b, p, o, d) => bus(b, p, busSpecs.liaz5256, o, d),
  liaz677: (b, p, o, d) => bus(b, p, busSpecs.liaz677, o, d),
  tdt55: (b, p, o, d) => tracked(b, p, trackSpecs.tdt55, o, d),
  t100: (b, p, o, d) => tracked(b, p, trackSpecs.t100, o, d),
  t130: (b, p, o, d) => tracked(b, p, trackSpecs.t130, o, d),
  mtz80,
  excavator: (b, p, o, d) => tracked(b, p, trackSpecs.excavator, o, d),
  belaz,
  loader: (b, p, o, d) => yardMachine(b, p, o, d, false),
  crane: (b, p, o, d) => yardMachine(b, p, o, d, true),
};

export function drawVehicle(batch, model, frame, options = {}, detail = false) {
  models[model](batch, frame, options, detail);
}

function batchVehicle(batch, details, P, model, options) {
  drawVehicle(batch, model, P, options);
  details?.add(P(0, 0, 0), near => drawVehicle(near, model, P, options, true));
}

export function addVehicle(batch, details, position, course, model, options = {}) {
  batchVehicle(batch, details, vehicleFrame(position, course, options.scale), model, options);
}

const parkedAxles = { gaz51: truckSpecs.gaz51.axles, kamazDump: truckSpecs.kamaz.axles,
  timber: truckSpecs.timber.axles, belaz: belazAxles };

export function addParkedVehicle(batch, details, ground, at, course, model, options = {}) {
  const track = trackSpecs[model];
  const axles = track ? [-0.86, 0, 0.85].map(s => [s * track.length, track.half, 0, trackWidth]) : parkedAxles[model];
  const P = groundedVehicleFrame(at, course, options.scale ?? 1, ground, axles, track ? trackContact : 0);
  batchVehicle(batch, details, P, model, options);
}
