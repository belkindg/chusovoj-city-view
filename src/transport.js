import * as THREE from 'three';
import { beam, shell } from './plant.js';
import { hallDetails, wallText } from './plant_halls.js';
import { track } from './plant_shops.js';
import { splitPlantRails } from './plant_site.js';
import { westernBridge } from './west_roads_bridge.js';
import { kalinoRail } from './west_rail.js';
import { railwayPower } from './rail_power.js';
import { riverSeat } from './mostovaya.js';
import { stationRail, isStationFootbridge } from './chusovskaya.js';
import { chusovskayaPlatform } from './station_platform.js';
import { skalnyIsland } from './skalny_pit_station.js';
import { crossingIndex, crossingRoadProfile, drawCrossingRoad } from './earthworks.js';
import lyamino from './lyamino.json';

const paint = value => new THREE.Color(value);
const C = {
  ballast: paint('#968b78'), shoulder: paint('#847967'), slab: paint('#858580'),
  asphalt: paint('#63696a'), path: paint('#b0afa7'), edge: paint('#c1bdb2'),
  concrete: paint('#a5a6a1'), soffit: paint('#6f7575'), cap: paint('#94978e'),
  zinc: paint('#afb7b6'), zincDark: paint('#6e7779'), silver: paint('#b6b6ac'),
  metal: paint('#685549'), steel: paint('#786f62'), wire: paint('#53544a'),
  rail: paint('#b8b7ae'), tie: paint('#a39d8c'), wood: paint('#746858'),
  deck: paint('#806c57'), red: paint('#ad3934'), white: paint('#e8e0cd'),
  signal: paint('#383936'), blue: paint('#3c6384'), green: paint('#5d7274'),
  rubber: paint('#454746'), gravel: paint('#b9a583'),
};

const up = ([x, y, z], h) => [x, y + h, z];
const plan = ([x, , z]) => [x, z];
const mix = THREE.MathUtils.lerp;
// 1520 mm between the gauge faces, with a head half-width of 41 mm.
const gaugeCenter = 0.801;

function box(batch, [x, y, z], width, height, depth, color) {
  beam(batch, [x, y, z - depth / 2], [x, y, z + depth / 2], width, height, color);
}

function alignment(flat) {
  const xy = [], height = [], stations = [];
  let length = 0;
  for (let i = 0; i < flat.length; i += 3) {
    const p = [flat[i], flat[i + 2]], last = xy.at(-1);
    if (last) {
      const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (d < 0.002) continue;
      length += d;
    }
    xy.push(p);
    height.push(flat[i + 1]);
    stations.push(length);
  }
  const axis = track(xy, () => 0, s => {
    let a = 0, b = stations.length - 1;
    while (b - a > 1) {
      const mid = (a + b) >> 1;
      if (stations[mid] <= s) a = mid;
      else b = mid;
    }
    return mix(height[a], height[b], THREE.MathUtils.clamp((s - stations[a]) / (stations[b] - stations[a]), 0, 1));
  });
  return { ...axis, stations, xy };
}

function railAlignment(spec, stock, fence, ground) {
  if (!fence || spec.bridge) return alignment(spec.profile);
  const flat = stock[5];
  const points = Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);
  const interior = splitPlantRails(points, fence);
  if (!interior.length) return alignment(spec.profile);
  const ends = interior.flatMap(part => [part[0], part.at(-1)]);
  const join = (x, z) => {
    const portal = ends.find(([a, b]) => {
      const gap = Math.hypot(a - x, b - z);
      return gap > 0.02 && gap <= 3.2;
    });
    return portal ? [portal[0], ground(...portal), portal[1]] : [];
  };
  const path = spec.profile;
  return alignment([...join(path[0], path[2]), ...path, ...join(path.at(-3), path.at(-1))]);
}

function skin(batch, axis, run, sections, colors) {
  let a = sections.map(([q, y]) => axis.point(run[0], q, y));
  for (const s of run.slice(1)) {
    const b = sections.map(([q, y]) => axis.point(s, q, y));
    for (let i = 1; i < a.length; i++) {
      const uv = [a[i - 1], a[i], b[i], b[i - 1]].map(([x, , z]) => [x / 5.8, z / 5.8]);
      batch.quad(a[i - 1], a[i], b[i], b[i - 1], colors[i - 1], uv);
    }
    a = b;
  }
}

function runs(axis, start, end, step = Infinity) {
  const count = Math.max(1, Math.ceil((end - start) / step));
  return [start, ...axis.stations.filter(s => s > start + 0.001 && s < end - 0.001),
    ...Array.from({ length: count - 1 }, (_, i) => mix(start, end, (i + 1) / count)), end]
    .sort((a, b) => a - b);
}

function sleeper(batch, axis, s, color, bridge) {
  const length = bridge ? 1.58 : 1.33, w = 0.112, h = 0.195;
  const a = axis.point(s - w, -length, h), b = axis.point(s - w, length, h);
  const c = axis.point(s + w, length, h), d = axis.point(s + w, -length, h);
  batch.quad(a, b, c, d, color);
  batch.quad(up(a, -0.055), up(b, -0.055), b, a, color);
  batch.quad(d, c, up(c, -0.055), up(d, -0.055), color);
  for (const side of [-gaugeCenter, gaugeCenter]) {
    const left = side - 0.106, right = side + 0.106;
    batch.quad(axis.point(s - 0.106, left, h + 0.009), axis.point(s - 0.106, right, h + 0.009),
      axis.point(s + 0.106, right, h + 0.009), axis.point(s + 0.106, left, h + 0.009), C.metal);
  }
}

function runningRails(batch, axis, spec, detail) {
  const deck = spec.bridge;
  if (!deck || deck === 'small') {
    skin(batch, axis, axis.stations, [[-2.18, 0.035], [-1.41, 0.173], [1.41, 0.173], [2.18, 0.035]],
      [C.shoulder, C.ballast, C.shoulder]);
  }
  for (const gauge of [-gaugeCenter, gaugeCenter]) {
    const shape = [[-0.070, 0.188], [-0.070, 0.212], [-0.022, 0.222], [-0.022, 0.268],
      [-0.041, 0.277], [-0.041, 0.30], [0.041, 0.30], [0.041, 0.277], [0.022, 0.268],
      [0.022, 0.222], [0.070, 0.212], [0.070, 0.188]].map(([q, y]) => [gauge + q, y]);
    skin(batch, axis, axis.stations, shape,
      [C.metal, C.steel, C.metal, C.metal, C.steel, C.rail, C.steel, C.metal, C.metal, C.steel, C.metal]);
  }
  for (let i = 1; i < axis.stations.length; i++) {
    const a = axis.stations[i - 1], b = axis.stations[i], pitch = deck ? 0.61 : 0.63;
    detail.add(axis.point((a + b) / 2), close => {
      for (let n = Math.ceil((a - 0.20) / pitch); n * pitch + 0.20 < b - 0.0001; n++) {
        const s = n * pitch + 0.20;
        if (s < 0.15 || s > axis.length - 0.15) continue;
        sleeper(close, axis, s, deck || !spec.main ? C.wood : C.tie, deck);
      }
    });
  }
}

function guard(batch, axis, from, to, q, style = 'road') {
  const path = runs(axis, from, to, 7.5);
  if (style === 'road') {
    skin(batch, axis, path, [[q, 0.58], [q + 0.12, 0.63], [q + 0.04, 0.72], [q + 0.12, 0.81], [q, 0.84]],
      [C.zincDark, C.zinc, C.zincDark, C.zinc]);
    for (let t = from + 1; t < to; t += 3.7) {
      beam(batch, axis.point(t, q, 0.1), axis.point(t, q, 0.8), 0.092, 0.123, C.zincDark);
    }
    return;
  }
  const isRail = style === 'rail';
  const floor = isRail ? 0.13 : 0.37;
  const color = style === 'screen' ? C.red : C.zinc;
  const top = floor + (style === 'screen' ? 1.65 : 1.06);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    beam(batch, axis.point(a, q, top), axis.point(b, q, top), 0.065, 0.065, color);
    beam(batch, axis.point(a, q, floor + 0.13), axis.point(b, q, floor + 0.13), 0.052, 0.055, color);
    if (style === 'screen') {
      batch.quad(axis.point(a, q, floor + 0.09), axis.point(b, q, floor + 0.09),
        axis.point(b, q, floor + 0.94), axis.point(a, q, floor + 0.94), color);
    }
  }
  const pitch = isRail ? 2.35 : style === 'screen' ? 1.24 : 0.22;
  const lower = style === 'screen' ? floor + 0.94 : floor + 0.11;
  for (let s = from + 0.09; s < to; s += pitch) {
    beam(batch, axis.point(s, q, lower), axis.point(s, q, top), isRail ? 0.055 : 0.028, 0.048, color);
  }
}

function pier(batch, axis, ground, s, width, soffit, end, columns) {
  const cap = axis.point(s, 0, soffit);
  const underside = cap[1] - (end ? 0.45 : 0.72);
  if (end) {
    const [x, , z] = cap;
    const foot = Math.min(underside - 0.4, ground(x, z) - 1.15);
    const at = (q, y) => {
      const p = axis.point(s, q);
      return [p[0], y, p[2]];
    };
    beam(batch, at(-width / 2, (cap[1] + foot) / 2), at(width / 2, (cap[1] + foot) / 2),
      1.45, cap[1] - foot, C.concrete);
    return;
  }
  beam(batch, axis.point(s, -width / 2, soffit - 0.36), axis.point(s, width / 2, soffit - 0.36),
    1.3, 0.72, C.cap);
  for (let i = 0; i < columns; i++) {
    const q = (i - (columns - 1) / 2) * width / columns;
    const [x, , z] = axis.point(s, q);
    const floor = Math.min(underside - 0.25, ground(x, z) - 0.32);
    const radius = columns === 1 ? 0.92 : 0.54;
    shell(batch, x, z, floor, underside, radius * 1.12, radius, C.concrete, 10);
    if (underside - floor > 2.4) shell(batch, x, z, floor, floor + 0.42, radius + 0.25, radius + 0.21, C.soffit, 10);
  }
}

function viaductPier(batch, axis, ground, s, soffit) {
  const [x, y, z] = axis.point(s);
  const top = y + soffit, base = Math.min(top - 1.8, ground(x, z) - 0.48);
  const ring = (height, wide, deep) => [[-deep, -wide], [deep, -wide], [deep, wide], [-deep, wide]]
    .map(([ds, q]) => axis.point(s + ds, q, height - y));
  const shaft = Math.max(base + 0.8, top - 3.4);
  const sections = [ring(base - 0.15, 1.94, 0.98), ring(base + 0.65, 1.94, 0.98),
    ring(base + 0.65, 1.51, 0.76), ring(shaft, 1.51, 0.76), ring(top - 0.34, 3.71, 1.17),
    ring(top, 4.1, 1.21)];
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i];
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      batch.quad(a[j], a[k], b[k], b[j], i === 1 ? C.soffit : C.concrete);
    }
  }
  for (const q of [-0.46, 0.46]) {
    for (const t of [-0.77, 0.77]) {
      beam(batch, axis.point(s + t, q, base + 0.72 - y), axis.point(s + t, q, shaft - y),
        0.07, 0.078, C.cap);
    }
  }
}

function bridgeRail(batch, axis, spec, ground) {
  const chusovaya = spec.bridge === 'chusovaya';
  const truss = chusovaya || spec.bridge === 'vilva';
  const width = chusovaya ? 6.07 : truss ? 5.2 : spec.bridge === 'small' ? 3.9 : 4.35;
  const half = width / 2, depth = truss ? 0.76 : spec.bridge === 'small' ? 0.76 : 1.05;
  const planks = truss ? C.deck : C.concrete;
  const arch=chusovaya?paint('#cbc9c1'):C.zincDark;
  const frame=chusovaya?paint('#dad9d3'):C.steel;
  skin(batch, axis, axis.stations, [[-half, -depth], [-half, 0.149], [half, 0.149], [half, -depth], [-half, -depth]],
    [frame, planks, frame, C.soffit]);
  if(chusovaya)for(const side of [-1,1]){
    const q=side*half;
    for(const h of [-.718,.036])skin(batch,axis,axis.stations,[[q,h],[q+side*.14,h],[q+side*.14,h-.067],[q,h-.067]],[arch,frame,C.steel]);
    for(let s=2.9;s<axis.length-2.5;s+=3.38){
      beam(batch,axis.point(s,q+side*.058,-.732),axis.point(s,q+side*.058,.05),.071,.124,arch);
      beam(batch,axis.point(s,0,-.84),axis.point(s,q,-.84),.18,.183,C.soffit);
    }
  }
  for (const q of [-half + 0.13, half - 0.13]) guard(batch, axis, 0, axis.length, q, 'rail');
  for (const [i, s] of spec.piers.entries()) {
    const start = i === 0, end = i === spec.piers.length - 1;
    if(chusovaya&&(start||end))riverSeat(batch,axis,start);
    else pier(batch, axis, ground, Math.min(s, axis.length), width + 0.55, -depth, start || end, 1);
    if (start) continue;
    const a = spec.piers[i - 1], b = Math.min(s, axis.length);
    if (truss) {
      const count = Math.max(4, Math.round((b - a) / 7.3));
      const q = half - 0.33, top = chusovaya ? 8.17 : 7.2;
      const knot = (j, side, high) => axis.point(mix(a, b, (j + (high && j === 0 ? 0.6 : high && j === count ? -0.6 : 0)) / count),
        side * (high ? q - 0.24 : q), high ? top : 0.24);
      for (let j = 0; j <= count; j++) {
        beam(batch, knot(j, -1, true), knot(j, 1, true), 0.28, 0.22, arch);
        if (j === count) break;
        for (const side of [-1, 1]) {
          beam(batch, knot(j, side, false), knot(j + 1, side, false), 0.33, 0.41, frame);
          beam(batch, knot(j, side, true), knot(j + 1, side, true), 0.31, 0.36, arch);
          beam(batch, knot(j, side, false), knot(j, side, true), 0.24, 0.28, arch);
          const diagonal = j < count / 2 ? [j, j + 1] : [j + 1, j];
          beam(batch, knot(diagonal[0], side, false), knot(diagonal[1], side, true), 0.23, chusovaya?.38:.24, arch);
        }
        if (j % 2 === 0) {
          beam(batch, knot(j, -1, true), knot(j + 1, 1, true), 0.105, 0.105, C.zincDark);
          beam(batch, knot(j, 1, true), knot(j + 1, -1, true), 0.105, 0.105, C.zincDark);
        }
      }
      for (const side of [-1, 1]) beam(batch, knot(count, side, false), knot(count, side, true), 0.27, 0.32, arch);
    }
  }
  if (truss) {
    for (const q of [-0.43, 0.43]) skin(batch, axis, axis.stations, [[q - 0.035, 0.22], [q + 0.035, 0.22]], [C.steel]);
  }
}

function roadGuard(batch, axis, width, main, first = 0, last = axis.length) {
  for (const side of [-1, 1]) guard(batch, axis, first, last, side * width, main ? 'road' : 'sidewalk');
}

function streetLight(batch, axis, s, q) {
  const [x, y, z] = axis.point(s, q);
  const top = [x, y + 7.7, z], head = axis.point(s, q - Math.sign(q) * 1.42, 8.05);
  shell(batch, x, z, y + 0.15, top[1], 0.096, 0.052, C.zincDark, 8);
  beam(batch, top, head, 0.067, 0.075, C.zincDark);
  box(batch, up(head, -0.095), 0.47, 0.079, 0.24, C.zinc);
}

function riverSign(batch, axis, s, name, side) {
  const P = (q, h, extra = 0) => axis.point(s + extra, side * (5.1 + q), h);
  const width = 3.25;
  for (const q of [0.4, width - 0.38]) beam(batch, P(q, 0.06), P(q, 2.75), 0.09, 0.09, C.zincDark);
  batch.quad(P(0, 2.1), P(width, 2.1), P(width, 3.0), P(0, 3.0), C.blue);
  wallText(batch, (q, h) => P(side > 0 ? width - 0.84 - q : 0.79 + q, h + 2.3, -0.013), name, 0.055, C.white);
}

function approachSteps(batch, axis, ground, station, side, edge) {
  const P = (s, q, h) => axis.point(station + s, side * (edge - 0.25 + q), 0.382 + h);
  const head = P(0, 0, 0);
  const tail = P(0, 11.8, 0);
  const bottom = ground(tail[0], tail[2]) + 0.12;
  if (head[1] - bottom < 0.68) return null;
  const rise = head[1] - bottom, count = Math.max(3, Math.ceil(rise / 0.16));
  const run = 11.8 - 1.16;
  const qEnd = 1.16 + run, qWidth = 1.04;
  for (let i = 0; i < count; i++) {
    const q1 = 1.16 + run * i / count, q2 = 1.16 + run * (i + 1) / count;
    const h = -rise * i / count, low = -rise * (i + 1) / count;
    batch.quad(P(-qWidth, q1, h), P(qWidth, q1, h), P(qWidth, q2, h), P(-qWidth, q2, h), C.path);
    batch.quad(P(-qWidth, q2, h), P(qWidth, q2, h), P(qWidth, q2, low), P(-qWidth, q2, low), C.concrete);
  }
  batch.quad(P(-qWidth, 0, 0), P(qWidth, 0, 0), P(qWidth, 1.16, 0), P(-qWidth, 1.16, 0), C.path);
  const height = q => -rise * THREE.MathUtils.clamp((q - 1.16) / run, 0, 1);
  for (const s of [-qWidth, qWidth]) {
    beam(batch, P(s, 0, 1), P(s, 1.16, 1), 0.055, 0.051, C.zincDark);
    beam(batch, P(s, 1.16, 1), P(s, qEnd, 1 - rise), 0.055, 0.051, C.zincDark);
    for (let q = 0.08; q < qEnd; q += 1.42) {
      beam(batch, P(s, q, height(q)), P(s, q, height(q) + 1.0), 0.05, 0.055, C.zincDark);
    }
  }
  const corners = [[-qWidth, 0], [qWidth, 0], [qWidth, qEnd], [-qWidth, qEnd]].map(([s, q]) => plan(P(s, q, 0)));
  const outward = plan(P(0, 1, 0));
  return {
    layered: true,
    contains: footprint((x, z) => inRing(corners, x, z), corners),
    heightAt: (x, z) => head[1] + height((x - head[0]) * (outward[0] - head[0]) + (z - head[2]) * (outward[1] - head[2])),
    lift: 0,
  };
}

function roadSurface(batch, asphaltBatch, lines, axis, spec, ground) {
  if(spec.west)return westernBridge(batch,asphaltBatch,lines,axis,spec,ground);
  const half = spec.width / 2, road = spec.main ? 3.5 : 3.72, profile = axis.stations;
  skin(asphaltBatch, axis, profile, [[-half, 0.179], [-road, 0.242], [0, 0.285], [road, 0.242], [half, 0.179]],
    [C.gravel, C.asphalt, C.asphalt, C.gravel]);
  for (const q of [-road + 0.15, road - 0.15]) {
    skin(lines, axis, profile, [[q - 0.057, 0.253], [q + 0.057, 0.253]], [C.white]);
  }
  for (let s = 0.5; s < axis.length - 1; s += spec.bridge ? 7 : 10.7) {
    skin(lines, axis, runs(axis, s, Math.min(s + (spec.bridge ? 6.8 : 3.4), axis.length)),
      [[-0.054, 0.297], [0.054, 0.297]], [C.white]);
  }
  if (!spec.bridge) {
    // Finish the embankment at abutments, including cells shared with a deep bridge inset.
    for (const side of [-1, 1]) {
      const crossSection = s => {
        const curb = axis.point(s, side * half, 0.181);
        const rise = Math.max(0, curb[1] - ground(curb[0], curb[2]));
        const toe = axis.point(s, side * (half + rise * 1.6 + 0.33));
        toe[1] = ground(toe[0], toe[2]) - 0.025;
        return [curb, toe, rise];
      };
      let [a, b, rise] = crossSection(profile[0]);
      for (const s of profile.slice(1)) {
        const [c, d, nextRise] = crossSection(s);
        if (Math.max(rise, nextRise) > 0.36) batch.quad(a, b, d, c, C.gravel);
        [a, b, rise] = [c, d, nextRise];
      }
    }
    if (spec.main) {
      for (let s = 8; s < axis.length; s += 23) {
        for (const side of [-1, 1]) {
          const p = axis.point(s, side * (half + 1.4));
          const base = [p[0], ground(p[0], p[2]), p[2]];
          beam(batch, base, up(base, 0.94), 0.128, 0.121, C.white);
          beam(batch, up(base, 0.64), up(base, 0.81), 0.135, 0.126, C.signal);
        }
      }
    }
    if (spec.link) {
      const s = axis.length;
      for (let k = 20; k < s - 16; k += 41) streetLight(batch, axis, k, half + 0.96);
      riverSign(batch, axis, s - 30, spec.way === 'takman-north' ? 'ТАКМАН' : 'ЧУСОВОЙ', -1);
    }
    return;
  }
  const sidewalk = spec.bridge === 'yunosti';
  const edge = half + (sidewalk ? 1.77 : 0.41);
  const girder = spec.bridge === 'vilva' ? 2.13 : sidewalk ? 0.84 : 1.19;
  const deckBottom = -0.49;
  const deckTop = sidewalk ? 0.382 : 0.19;
  skin(batch, axis, profile, [[-edge, deckBottom], [-edge, deckTop], [-half + 0.06, deckTop],
    [-half + 0.06, 0.17], [half - 0.06, 0.17], [half - 0.06, deckTop], [edge, deckTop],
    [edge, deckBottom], [-edge, deckBottom]], [C.edge, C.path, C.edge, C.concrete, C.edge, C.path, C.edge, C.soffit]);
  const amount = spec.bridge === 'vilva' ? 2 : 6;
  for (let i = 0; i < amount; i++) {
    const inset = spec.bridge === 'vilva' ? 1.62 : 0.72;
    const q = mix(-edge + inset, edge - inset, i / (amount - 1));
    const foot = deckBottom - girder;
    const color = spec.bridge === 'vilva' ? C.zincDark : C.concrete;
    skin(batch, axis, profile, [[q - 0.34, deckBottom], [q - 0.15, deckBottom - 0.1], [q - 0.15, foot + 0.16],
      [q - 0.37, foot + 0.16], [q - 0.37, foot], [q + 0.37, foot], [q + 0.37, foot + 0.16],
      [q + 0.15, foot + 0.16], [q + 0.15, deckBottom], [q + 0.34, deckBottom]],
      [color, color, C.soffit, color, C.soffit, color, C.soffit, color, color]);
  }
  for (const [i, s] of spec.piers.entries()) {
    const isEnd = i === 0 || i === spec.piers.length - 1;
    const pierWidth = sidewalk ? 2 * edge - 1.1 : spec.width - 1.3;
    if (spec.bridge === 'vilva' && !isEnd) viaductPier(batch, axis, ground, s, deckBottom - girder);
    else pier(batch, axis, ground, Math.min(axis.length, s), pierWidth, deckBottom - girder, isEnd, sidewalk ? 4 : 3);
    if (!isEnd) skin(lines, axis, [s - 0.043, s + 0.043], [[-road - 0.25, 0.304], [road + 0.25, 0.304]], [C.signal]);
  }
  if (sidewalk) {
    const a = axis.length * 0.31, b = axis.length * 0.69;
    // Each stair landing opens through the pedestrian railing on its own side.
    for (const sign of [-1, 1]) {
      const cut=sign<0 ? 3.8 : axis.length-3.8;
      for(const [lo,hi] of [[0,a],[b,axis.length]]) {
        if(cut>lo && cut<hi) {
          guard(batch,axis,lo,cut-1.06,sign*(edge-.06),'sidewalk');
          guard(batch,axis,cut+1.06,hi,sign*(edge-.06),'sidewalk');
        } else guard(batch,axis,lo,hi,sign*(edge-.06),'sidewalk');
      }
      guard(batch,axis,0,axis.length,sign*(half+.04));
    }
    for (const sign of [-1, 1]) guard(batch, axis, a, b, sign * (edge - 0.06), 'screen');
    for (const s of [7, axis.length - 7]) streetLight(batch, axis, s, edge - 0.29);
  } else {
    roadGuard(batch, axis, edge - 0.38, true);
    for (const sign of [-1, 1]) guard(batch, axis, 0, axis.length, sign * (edge + 0.012), 'parapet');
    if (spec.bridge === 'usva' || spec.bridge === 'vilva') {
      riverSign(batch, axis, 4, spec.bridge === 'usva' ? 'Р. УСЬВА' : 'Р. ВИЛЬВА', 1);
    }
    if (spec.bridge === 'vilva') {
      const across = edge - 1.62;
      for (let s = 1; s + 4.7 < axis.length; s += 4.7) {
        const next = s + 4.7, y = deckBottom - girder + 0.15;
        beam(batch, axis.point(s, -across, y), axis.point(s, across, y), 0.16, 0.19, C.zincDark);
        beam(batch, axis.point(s, -across, y), axis.point(next, across, y), 0.095, 0.115, C.steel);
        beam(batch, axis.point(s, across, y), axis.point(next, -across, y), 0.095, 0.115, C.steel);
      }
    }
  }
}

function footprint(xy, ring) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of ring) {
    bounds[0] = Math.min(bounds[0], x); bounds[1] = Math.min(bounds[1], z);
    bounds[2] = Math.max(bounds[2], x); bounds[3] = Math.max(bounds[3], z);
  }
  return (x, z) => {
    if (x < bounds[0] || x > bounds[2] || z < bounds[1] || z > bounds[3]) return false;
    return xy(x, z);
  };
}

function deckWalking(axis, width, level, layered = false, river = false) {
  const extent = axis.xy.flatMap(([x, z]) => [[x - width, z - width], [x + width, z + width]]);
  const heightAt=(x,z)=>axis.point(axis.project([x,z]).s)[1]+level;
  // The native catalogue uses straight spans. Keep each station of the
  // actual deck profile and account for Guide::surface adding 15 cm per side.
  const spans=river ? axis.xy.slice(1).map(([x,z],i)=>{
    const [u,v]=axis.xy[i];
    return [u,v,heightAt(u,v),x,z,heightAt(x,z),2*width-.30];
  }) : undefined;
  return {
    layered, spans,
    contains: footprint((x, z) => axis.project([x, z]).distance <= width, extent),
    heightAt,
    lift: 0,
  };
}

function inRing(ring, x, z) {
  let inSide = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) inSide = !inSide;
  }
  return inSide;
}

function stationPlatform(batch, spec, axis, ground, scene, Triangles) {
  if (spec.name==='Чусовская') return chusovskayaPlatform(batch,spec,ground,scene,Triangles);
  const ring = [];
  for (let i = 0; i < spec.edge.length; i += 2) ring.push([spec.edge[i], spec.edge[i + 1]]);
  const skalny = spec.name==='Скальный' && ring.length===14;
  const height = (x, z) => Math.max(ground(x, z) + 0.09, axis.point(axis.project([x, z]).s)[1] + spec.floor);
  const p = ring.map(([x, z]) => [x, height(x, z), z]);
  const vertices = ring.map(([x, z]) => new THREE.Vector2(x, z));
  const asphalt = paint('#8e9084');
  const triangles = THREE.ShapeUtils.triangulateShape(vertices, []);
  for (const [a, b, c] of triangles) {
    batch.face(p[a], p[b], p[c], asphalt);
  }
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const foot = ([x, y, z]) => [x, Math.min(y - 0.04, ground(x, z) - 0.06), z];
    batch.quad(a, b, foot(b), foot(a), C.concrete);
    beam(batch, up(a, -0.036), up(b, -0.036), 0.095, 0.081, C.white);
  }
  const [x, z] = spec.at, [u, v] = spec.along, y = height(x, z);
  const P = (s, q, h) => [x + u * s - v * q, y + h, z + v * s + u * q];
  const text = spec.name.toLocaleUpperCase('ru');
  const signWidth = Math.max(2.38, 0.215 * text.length + 0.45);
  for (const s of [-signWidth / 2 + 0.31, signWidth / 2 - 0.31]) {
    beam(batch, P(s, 0, -0.06), P(s, 0, 2.28), 0.075, 0.071, C.zincDark);
  }
  const panel = (q, flip) => {
    batch.quad(P(-signWidth / 2, q, 1.80), P(signWidth / 2, q, 1.80),
      P(signWidth / 2, q, 2.36), P(-signWidth / 2, q, 2.36), C.blue);
    // wallText already centres the lettering. On the +q side +s reads left to right.
    const label=(s,h)=>P(-flip*s,q*1.27,1.94+h);
    wallText(batch,label,text,.035,C.white);
  };
  panel(0.048, -1); panel(-0.048, 1);
  if (!skalny && spec.shelter && ring.some(([px, pz]) => Math.hypot(px - x, pz - z) > 9)) {
    const s0 = inRing(ring, ...plan(P(6.4, 0, 0))) ? 5.8 : -5.8;
    const on = (s, q) => inRing(ring, ...plan(P(s0 + s, q, 0)));
    if ([-1.83, 1.83].every(s => [-0.79, 0.79].every(q => on(s, q)))) {
      for (const s of [-1.76, 1.76]) {
        for (const q of [-0.72, 0.72]) beam(batch, P(s0 + s, q, 0), P(s0 + s, q, 2.48), 0.077, 0.077, C.green);
      }
      batch.quad(P(s0 - 1.92, -0.91, 2.48), P(s0 + 1.92, -0.91, 2.48),
        P(s0 + 1.92, 0.94, 2.69), P(s0 - 1.92, 0.94, 2.69), C.green);
      batch.quad(P(s0 - 1.76, -0.72, 0.12), P(s0 + 1.76, -0.72, 0.12),
        P(s0 + 1.76, -0.72, 1.03), P(s0 - 1.76, -0.72, 1.03), C.green);
      beam(batch, P(s0 - 1.28, -0.42, 0.44), P(s0 + 1.28, -0.42, 0.44), 0.32, 0.11, C.wood);
    }
  }
  const walkHeight = (x, z) => {
    for (const [a, b, c] of triangles) {
      const A = vertices[a], B = vertices[b], D = vertices[c];
      const den = (B.y - D.y) * (A.x - D.x) + (D.x - B.x) * (A.y - D.y);
      const u = ((B.y - D.y) * (x - D.x) + (D.x - B.x) * (z - D.y)) / den;
      const v = ((D.y - A.y) * (x - D.x) + (A.x - D.x) * (z - D.y)) / den;
      if (u >= 0 && v >= 0 && u + v <= 1) return u * p[a][1] + v * p[b][1] + (1 - u - v) * p[c][1];
    }
    return height(x, z);
  };
  const platform = { contains: footprint((x, z) => inRing(ring, x, z), ring), heightAt: walkHeight, lift: 0 };
  if (spec.name === 'Антабары' && ring.length === 4) {
    // Clip at the two short ends. The native sampler adds 15 cm to each side.
    const mid = (a, b) => a.map((q, i) => (q + b[i]) / 2);
    const xzy = ([x, y, z]) => [x, z, y];
    const width = Math.hypot(ring[0][0] - ring[3][0], ring[0][1] - ring[3][1]);
    platform.spans = [[...xzy(mid(p[0], p[3])), ...xzy(mid(p[1], p[2])), width - .30]];
  }
  if (spec.name==='145 км' && ring.length===42) {
    // Two corresponding edges, in opposite order, follow the bend of track 138.
    const axis=p.slice(0,21).map(([x,y,z],i)=>{
      const [u,h,v]=p[p.length-i-1];
      return [(x+u)/2,(z+v)/2,(y+h)/2];
    });
    const width=Math.hypot(ring[0][0]-ring.at(-1)[0],ring[0][1]-ring.at(-1)[1]);
    platform.spans=axis.slice(1).map((q,i)=>[...axis[i],...q,width-.30]);
  }
  return skalny ? skalnyIsland(batch, p, platform, axis) : platform;
}

const depotApproaches = [
  { crossing: [1316.178, -39.386], width: 4.3, points: [[1297, -53.2], [1308.0, -46.0],
    [1316.178, -39.386], [1313.843, -34.062], [1308.9, -21.5], [1307, -13]] },
  { crossing: [1372.837, -92.819], width: 5.0, points: [[1333, -114.9], [1349.9, -104.1], [1365.5, -96.3],
    [1372.837, -92.819], [1372.62, -87.74], [1369, -79], [1355, -77], [1325, -77]] },
  { crossing: [1511.835, 37.749], width: 4.5, points: [[1506.7, 32.9], [1511.835, 37.749], [1521, 44], [1530, 55]] },
  { crossing: [1164.174, -83.507], width: 4.2, points: [[1146, -63], [1159, -72], [1164.174, -83.507], [1165.1, -92], [1164, -100]] },
];

export function cityCrossingRoads(data, ground, paveAt) {
  if (!data.transport?.crossings?.length) return [];
  const protectedRows = new Set(data.transport.roads.flatMap(road => road.rows));
  const roads = [], near = crossingIndex(24), ends = crossingIndex(1);
  const add = (id, kind, width, points, stock = false) => {
    const axis = track(points, ground);
    if (!axis) return;
    const road = { id, kind, points, width, axis, stock, crossings: [] };
    roads.push(road);
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points.slice(i - 1, i + 1);
      near.add(road, [Math.min(a[0], b[0]) - 2.1, Math.min(a[1], b[1]) - 2.1,
        Math.max(a[0], b[0]) + 2.1, Math.max(a[1], b[1]) + 2.1]);
    }
    if (stock) for (const side of [0, 1]) {
      const [x, z] = side ? points.at(-1) : points[0];
      ends.add({ road, side, x, z }, [x - 0.16, z - 0.16, x + 0.16, z + 0.16]);
    }
  };
  for (const [id, [kind, width, , bridge, , flat]] of data.roads.entries()) {
    if (kind === 'rail' || bridge || protectedRows.has(id)) continue;
    add(id, kind, width, Array.from({ length: flat.length / 2 }, (_, i) => flat.slice(2 * i, 2 * i + 2)), true);
  }
  for (const approach of depotApproaches) add(`depot:${approach.crossing.join(',')}`, 'dirt', approach.width, approach.points);
  const yardRoad = lyamino.roads.find(road => road.points.some(([x, z]) => x === -5691 && z === 500));
  if (yardRoad) add('lyamino:yard-road', 'dirt', yardRoad.width, yardRoad.points);
  add('lyamino:south-road', 'dirt', 5.8, [[-5680, 823], [-5668, 822], [-5644.062, 822.994],
    [-5618, 825], [-5606, 824], [-5592.5, 812]]);
  const railways = data.transport.tracks.filter(spec => !spec.bridge).map(spec => alignment(spec.profile));
  for (const [index, spec] of data.transport.crossings.entries()) {
    const point = plan(spec.at), [x, z] = point;
    const candidates = [...new Set(near.at(x, z))].flatMap(road => {
      if ((road.kind === 'path') === spec.motor) return [];
      const { s, distance } = road.axis.project(point);
      if (distance > 1.45) return [];
      const a = road.axis.point(Math.max(0, s - 0.9)), b = road.axis.point(Math.min(road.axis.length, s + 0.9));
      const direction = Math.abs((b[0] - a[0]) * spec.road[0] + (b[2] - a[2]) * spec.road[1]) / Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (road.stock && direction < 0.57) return [];
      return [{ road, score: distance + (1 - direction) * 0.7 }];
    }).sort((a, b) => a.score - b.score);
    const road = candidates[0]?.road;
    if (!road) continue;
    let closest = 1.6, alongGrade = 0;
    for (const axis of railways) {
      const { s, distance } = axis.project(point);
      if (distance >= closest) continue;
      const a = axis.point(s - 1.5), b = axis.point(s + 1.5);
      closest = distance;
      alongGrade = (b[1] - a[1]) / 3 * Math.sign((b[0] - a[0]) * spec.rail[0] + (b[2] - a[2]) * spec.rail[1]);
    }
    road.crossings.push({ ...spec, key: `C${index}`, alongGrade });
  }
  const extend = (road, atStart, margin) => {
    if (!road.stock || margin >= 55) return [];
    const { points } = road, endpoint = atStart ? points[0] : points.at(-1);
    const inside = atStart ? points[1] : points.at(-2), [x, z] = endpoint;
    const outward = [x - inside[0], z - inside[1]], norm = Math.hypot(...outward);
    const options = [];
    for (const { road: next, side, x: u, z: v } of ends.at(x, z)) {
      if (next === road || next.crossings.length || (next.kind === 'path') !== (road.kind === 'path')
        || Math.hypot(x - u, z - v) > 0.16) continue;
      const tangent = side ? next.points.at(-2) : next.points[1];
      const score = ((tangent[0] - u) * outward[0] + (tangent[1] - v) * outward[1]) / (norm * Math.hypot(tangent[0] - u, tangent[1] - v));
      if (score > 0.59) options.push({ score, suffix: (side ? next.points.slice(0, -1).reverse() : next.points.slice(1)) });
    }
    return options.sort((a, b) => b.score - a.score)[0]?.suffix ?? [];
  };
  return roads.filter(road => road.crossings.length).map(road => {
    const stations = road.crossings.map(spec => road.axis.project(plan(spec.at)).s);
    const span = [Math.min(...stations), Math.max(...stations)];
    const choices = new Map();
    for (const s of stations) for (const delta of [-24, -12, -5, 5, 12, 24]) {
      const p = plan(road.axis.point(THREE.MathUtils.clamp(s + delta, 0, road.axis.length)));
      const paving = paveAt(...p, road.kind === 'path');
      if (paving) choices.set(paving, (choices.get(paving) ?? 0) + 1);
    }
    const style = [...choices].sort((a, b) => b[1] - a[1])[0]?.[0];
    const kind = road.kind === 'path' ? 'path' : !road.stock || style?.kind === 'gravel' || style?.kind === 'yard' ? 'dirt' : 'asphalt';
    const lift = style?.lift ?? (kind === 'path' ? 0.088 : kind === 'dirt' ? 0.050 : 0.052);
    const points = [...extend(road, true, span[0]).reverse(), ...road.points, ...extend(road, false, road.axis.length - span[1])];
    return crossingRoadProfile({ id: road.id, kind, lift, width: road.width, points, crossings: road.crossings }, ground);
  });
}

function crossingEquipment(batch, road, section, cluster, ground) {
  const spec = cluster.find(stop => stop.sign);
  if (!spec) return;
  const half = road.half, endpoints = [cluster[0], cluster.at(-1)];
  for (const [index, side] of [-1, 1].entries()) {
    const stop = endpoints[index], start = stop.s;
    const signAt = distance => THREE.MathUtils.clamp(start + side * distance, section.from + 0.2, section.to - 0.2);
    const stand = (s, q) => {
      const p = section.pointAt(s, q);
      p[1] = ground(p[0], p[2]);
      return p;
    };
    const frame = (origin, s) => {
      const [u, v] = section.tangent(s);
      return (q, h, depth = 0) => [origin[0] - v * q + u * side * depth,
        origin[1] + h, origin[2] + u * q + v * side * depth];
    };
    if (Math.abs(signAt(51) - start) >= 17) {
      const s = signAt(51), p = stand(s, -side * (half + 1.1)), plate = frame(p, s);
      const A = (q, h, depth = 0) => plate(q, h, 0.055 + depth);
      beam(batch, p, up(p, 2.79), 0.068, 0.074, C.zincDark);
      batch.face(A(-0.43, 2.25), A(0.43, 2.25), A(0, 3.00), C.red);
      batch.face(A(-0.328, 2.315, 0.011), A(0.328, 2.315, 0.011), A(0, 2.884, 0.011), C.white);
      const stroke = (x, y, u, v, width) => beam(batch, A(x, y, 0.022), A(u, v, 0.022), 0.014, width, C.signal);
      if (spec.barrier) {
        for (const q of [-0.195, -0.10, 0, 0.10, 0.195]) stroke(q, 2.36, q, 2.56, 0.027);
        for (const h of [2.42, 2.52]) stroke(-0.23, h, 0.23, h, 0.031);
      } else {
        batch.quad(A(-0.20, 2.40, 0.019), A(0.16, 2.40, 0.019), A(0.16, 2.53, 0.019), A(-0.20, 2.53, 0.019), C.signal);
        batch.quad(A(-0.16, 2.50, 0.022), A(-0.02, 2.50, 0.022), A(-0.02, 2.64, 0.022), A(-0.16, 2.64, 0.022), C.signal);
        stroke(0.13, 2.49, 0.13, 2.61, 0.045);
        for (const q of [-0.115, 0.083]) stroke(q, 2.36, q, 2.40, 0.081);
      }
    }
    const s = signAt(8.8), base = stand(s, -side * (half + 1.0)), F = frame(base, s);
    beam(batch, base, up(base, 3.04), 0.075, 0.077, C.zincDark);
    for (const slope of [-1, 1]) {
      beam(batch, F(-0.50, 2.85 + slope * 0.23), F(0.50, 2.85 - slope * 0.23), 0.059, 0.155, C.red);
      beam(batch, F(-0.437, 2.85 + slope * 0.20, 0.039), F(0.437, 2.85 - slope * 0.20, 0.039), 0.017, 0.093, C.white);
    }
    if (cluster.length > 1) for (const sign of [-1, 1]) {
      beam(batch, F(0, 2.51), F(sign * 0.41, 2.68), 0.06, 0.12, C.red);
      beam(batch, F(0, 2.51, 0.038), F(sign * 0.35, 2.66, 0.038), 0.016, 0.070, C.white);
    }
    if (spec.light) for (const q of [-0.18, 0.18]) {
      batch.quad(F(q - 0.153, 2.06, 0.054), F(q + 0.153, 2.06, 0.054), F(q + 0.153, 2.34, 0.054), F(q - 0.153, 2.34, 0.054), C.signal);
      for (let i = 0; i < 10; i++) {
        const bulb = angle => F(q + Math.cos(angle) * 0.062, 2.20 + Math.sin(angle) * 0.062, 0.078);
        batch.face(F(q, 2.20, 0.078), bulb(i * Math.PI / 5), bulb((i + 1) * Math.PI / 5), C.red);
      }
    }
    if (spec.barrier) {
      const root = stand(signAt(6.4), -side * (half + 1.29)), B = frame(root, signAt(6.4));
      box(batch, up(root, spec.mappedHut ? 0.414 : 0.04), 0.39, spec.mappedHut ? 0.86 : 0.82, 0.45, C.signal);
      for (let i = 0; i < 8; i++) {
        const arm = k => B(side * k * 0.064, 0.84 + k * 0.405);
        beam(batch, arm(i), arm(i + 1), 0.095, 0.103, i % 2 ? C.red : C.white);
      }
    }
    if (road.kind === 'asphalt') {
      const s = signAt(spec.barrier ? 11.4 : spec.light ? 13.8 : 11.2), bar = (d, q) => {
        const p = section.pointAt(s + d, q);
        return up(p, (section.heightAt(p[0], p[2]) ?? p[1]) - p[1] + 0.010);
      };
      batch.quad(bar(-0.18, 0), bar(0.18, 0), bar(0.18, -side * (half - 0.15)), bar(-0.18, -side * (half - 0.15)), C.white);
      if (!spec.light && !spec.barrier) {
        const pole = frame(stand(s, -side * (half + 0.95)), s);
        const P = (q, h, depth = 0) => pole(q, h, 0.055 + depth);
        beam(batch, pole(0, 0), pole(0, 2.42), 0.069, 0.070, C.zincDark);
        for (let i = 0; i < 8; i++) {
          const edge = (j, radius, depth) => P(radius * Math.sin((j + 0.5) * Math.PI / 4),
            2.26 + radius * Math.cos((j + 0.5) * Math.PI / 4), depth);
          batch.face(P(0, 2.26), edge(i, 0.305, 0), edge(i + 1, 0.305, 0), C.white);
          batch.face(P(0, 2.26, 0.009), edge(i, 0.279, 0.009), edge(i + 1, 0.279, 0.009), C.red);
        }
        wallText(batch, (q, h) => P(q - 0.166, 2.20 + h, 0.020), 'STOP', 0.024, C.white);
      }
    }
  }
  if (spec.barrier && !spec.mappedHut) {
    const s = Math.min(section.to - 0.25, endpoints[1].s + 10.7), p = section.pointAt(s, -road.half - 3.9);
    p[1] = ground(p[0], p[2]) - 0.04;
    const wall = paint('#ada28e');
    box(batch, p, 2.15, 2.62, 2.65, wall);
    box(batch, up(p, 2.62), 2.38, 0.16, 2.92, C.signal);
    box(batch, up(p, 0.24), 2.18, 0.23, 2.67, C.soffit);
    for (const side of [-1, 1]) box(batch, [p[0] + side * 1.077, p[1] + 1.34, p[2]], 0.037, 0.73, 1.21, C.green);
    box(batch, [p[0], p[1] + 1.35, p[2] + 1.33], 1.20, 0.72, 0.031, C.green);
  }
}

function levelCrossing(batch, spec, ground) {
  const [x, y, z] = spec.at, [u, v] = spec.rail, [a, b] = spec.road;
  const cos = u * a + v * b, sin = -u * b + v * a;
  const corner = (q, s, h) => {
    const shift = (s - q * cos) / sin;
    return [x + u * shift - v * q, y + h, z + v * shift + u * q];
  };
  const half = spec.width / 2;
  for (const [l, r, color] of [[-2.18, -0.904, C.slab], [-0.708, 0.708, C.rubber], [0.904, 2.18, C.slab]]) {
    batch.quad(corner(l, -half, -0.018), corner(l, half, -0.018), corner(r, half, -0.018),
      corner(r, -half, -0.018), spec.motor ? color : C.wood);
  }
  if (!spec.sign) return;
  for (const side of [-1, 1]) {
    const P = (s, q, h) => [x + a * s * side - b * q * side, y + h, z + b * s * side + a * q * side];
    const base = P(7.7, half + 0.8, 0);
    base[1] = ground(base[0], base[2]);
    beam(batch, base, up(base, 3.15), 0.088, 0.088, C.zincDark);
    const q = half + 0.80, bottom = base[1] - y;
    for (const sign of [-1, 1]) {
      const A = P(7.7, q - 0.42, bottom + 2.97 + sign * 0.21);
      const B = P(7.7, q + 0.42, bottom + 2.97 - sign * 0.21);
      beam(batch, A, B, 0.16, 0.16, C.red);
      beam(batch, P(7.719, q - 0.36, bottom + 2.97 + sign * 0.18),
        P(7.719, q + 0.36, bottom + 2.97 - sign * 0.18), 0.17, 0.091, C.white);
    }
    if (spec.light) {
      for (const h of [-0.23, 0.23]) {
        box(batch, P(7.77, q + h, bottom + 2.38), 0.24, 0.27, 0.23, C.signal);
        box(batch, P(7.91, q + h, bottom + 2.40), 0.082, 0.132, 0.108, C.red);
      }
    }
    if (spec.barrier) {
      const root = P(6.2, q + 0.25, bottom + 0.83);
      box(batch, up(root, -0.6), 0.41, 0.71, 0.40, C.signal);
      for (let n = 0; n < 7; n++) {
        const point = i => P(6.2, q + 0.25 - 0.10 * i, bottom + 0.83 + 0.42 * i);
        beam(batch, point(n), point(n + 1), 0.093, 0.086, n % 2 ? C.red : C.white);
      }
    }
  }
}

export function renderTransport(data, scene, ground, Triangles, asphaltMaterial, material, replaced, roads, plantFence, obstructed, crossings, crossingGround = ground) {
  const walking = [], roadRows = new Set(), railRows = new Set();
  if (!data) return { walking, roadRows, railRows, update() {} };
  const details = hallDetails(Triangles, scene, material, 'Шпалы и крепления');
  // A single mesh used to span the whole railway, including off-screen branches.
  function tiled() {
    const cells=new Map();
    function at(a) {
      const key=Math.floor(a[0]/440)*65536+Math.floor(a[2]/440);
      if(!cells.has(key)) cells.set(key,new Triangles());
      return cells.get(key);
    }
    return {cells, face(a,b,c,t,uv){at(a).face(a,b,c,t,uv);},
      quad(a,b,c,d,t,uv){at(a).quad(a,b,c,d,t,uv);}};
  }
  const structure=tiled(), paved=tiled(), lines=tiled();
  const rail=tiled(), formation=tiled(), overhead=tiled();
  const wires=[];
  const urbanDecks = [];
  for (const spec of data.roads) {
    const axis = alignment(spec.profile);
    for (const row of spec.rows) roadRows.add(row);
    // Both river and railway approaches are graded and surfaced together.
    if (spec.way === '42760175' || spec.way === '42836515') continue;
    roadSurface(structure, paved, lines, axis, spec, ground);
    const deck = deckWalking(axis, spec.width / 2 + (spec.bridge === 'yunosti' ? 1.74 : 0), 0.248,
      spec.bridge === 'yunosti' || spec.bridge === 'rail', spec.bridge === 'river');
    walking.push(deck);
    if (deck.layered) {
      const clearance = spec.bridge === 'yunosti' ? 1.71 : 2.07;
      deck.cableCeiling = (x, z) => deck.heightAt(x, z) - clearance;
      urbanDecks.push(deck);
    }
    if (spec.bridge === 'yunosti') {
      const a=axis.xy[0], b=axis.xy.at(-1);
      deck.spans=[[...a,deck.heightAt(...a),...b,deck.heightAt(...b),spec.width+3.48]];
      for (const side of [-1, 1]) {
        const access = approachSteps(structure, axis, ground, side < 0 ? 3.8 : axis.length - 3.8,
          side, spec.width / 2 + 1.74);
        if (access) walking.push(access);
      }
    }
  }
  const specs = data.tracks.map(spec => spec.way === '42760205' ? { ...spec, bridge: 'chusovaya',
    piers: [0, 92.0, 187.4, spec.piers.at(-1)] } : spec);
  const axes = specs.map(spec => railAlignment(spec, roads[spec.row], plantFence, ground));
  const station = stationRail(structure, axes, ground);
  walking.push(...station.paths);
  urbanDecks.push(station.walkway);
  for (const [i, r] of roads.entries()) {
    if (r[0] === 'path' && r[3] && isStationFootbridge(Array.from({ length: r[5].length / 2 },
      (_, k) => r[5].slice(2 * k, 2 * k + 2)))) roadRows.add(i);
  }
  const skipped = spec => replaced.has(roads[spec.row]);
  for (const [i, spec] of specs.entries()) {
    // The photo-matched rail bridge on the industrial spur already provides its own track and approaches.
    if (skipped(spec)) continue;
    railRows.add(spec.row);
    const axis = axes[i];
    runningRails(rail, axis, spec, details);
    if (spec.bridge) {
      bridgeRail(formation, axis, spec, ground);
      walking.push(deckWalking(axis, spec.bridge === 'chusovaya' ? 2.95 : spec.bridge === 'vilva' ? 2.52 : 1.98, 0.153, spec.bridge==='chusovaya'||spec.way==='121042549', spec.bridge==='river'));
    }
  }
  const clearWest=kalinoRail(structure, details, ground, walking, data.westRail, specs, axes);
  railwayPower(overhead, specs, axes, alignment, skipped, urbanDecks, ground,
    clearWest ? (x,z)=>obstructed(x,z)||clearWest(x,z) : obstructed);
  for (const platform of data.platforms) walking.push(stationPlatform(structure, platform, axes[platform.track],
    platform.name==='Чусовская'?crossingGround:ground,scene,Triangles));
  if (!crossings) for (const crossing of data.crossings) levelCrossing(structure, crossing, ground);
  else {
    const approaches = new Triangles(), decks = new Triangles();
    for (const road of crossings) for (const section of road.sections) {
      drawCrossingRoad(approaches, road, section, decks);
      const groups = [];
      for (const stop of section.stops) {
        const group = groups.at(-1);
        if (group && stop.s - group.at(-1).s <= 16) group.push(stop);
        else groups.push([stop]);
      }
      for (const cluster of groups) if (cluster.some(stop => stop.sign)) {
        details.add(cluster[0].at, batch => crossingEquipment(batch, road, section, cluster, crossingGround));
      }
    }
    for (const [batch, name] of [[approaches, 'Подходы к переездам'], [decks, 'Переездные настилы']]) {
      if (!batch.position.length) continue;
      const mesh = batch.mesh(asphaltMaterial);
      mesh.name = name;
      scene.add(mesh);
    }
  }
  for (const [name, batch, mat] of [['Обход и путепровод Юности', structure, material], ['Асфальт обхода', paved, asphaltMaterial],
    ['Разметка обхода', lines, material], ['Рельсы и балласт', rail, material],
    ['Железнодорожные пролёты', formation, material], ['Контактная сеть', overhead, material]]) {
    for(const part of batch.cells.values()) {
      const mesh=part.mesh(mat);
      mesh.name=name;
      mesh.castShadow=batch===structure || batch===formation;
      if(batch===overhead) {
        mesh.geometry.computeBoundingSphere();
        wires.push(mesh);
      }
      scene.add(mesh);
    }
  }
  return { walking, roadRows, railRows, update(x,z) {
    details.update(x,z);
    for(const mesh of wires) {
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=(center.x-x)**2+(center.z-z)**2<(radius+1400)**2;
    }
  }};
}
