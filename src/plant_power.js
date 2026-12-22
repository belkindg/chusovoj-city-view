import * as THREE from 'three';
import { beam, pipe, shell, truss } from './plant.js';
import data from './plant_power.json';

export const powerYardBoundaries = data.yards.map(yard => yard.pad);

const steel = new THREE.Color('#74776b');
const zinc = new THREE.Color('#a5a99e');
const concrete = new THREE.Color('#a49c88');
const ceramic = new THREE.Color('#725345');
const cable = new THREE.Color('#515851');
const gravel = new THREE.Color('#939284');
const mix = (a, b, t) => a.map((v, i) => THREE.MathUtils.lerp(v, b[i], t));
const key = p => p.slice(0, 2).join(',');
const lift = (p, dy) => [p[0], p[1] + dy, p[2]];

function frame([x, z], bearing, ground) {
  const angle = THREE.MathUtils.degToRad(bearing);
  const dx = Math.sin(angle), dz = -Math.cos(angle), y = ground(x, z);
  return (s, q, h) => [x + s * dx - q * dz, y + h, z + s * dz + q * dx];
}

function insulator(batch, [x, y, z], height, radius) {
  shell(batch, x, z, y, y + height, radius * 0.6, radius * 0.6, ceramic, 8);
  for (let i = 1; i <= 4; i++) {
    const plate = y + i * height / 5;
    shell(batch, x, z, plate - 0.08, plate, radius * 1.18, radius * 0.64, ceramic, 8);
  }
}

export function transformer(batch, ground, at, bearing) {
  const p = frame(at, bearing, ground);
  beam(batch, p(-3.3, 0, 0.12), p(3.3, 0, 0.12), 4.3, 0.26, concrete);
  beam(batch, p(-2.58, 0, 1.82), p(2.58, 0, 1.82), 2.65, 2.75, zinc);
  beam(batch, p(-2.74, 0, 3.32), p(2.74, 0, 3.32), 2.9, 0.24, steel);
  for (const q of [-1.66, 1.66]) {
    for (let s = -2.18; s < 2.3; s += 0.33) beam(batch, p(s, q, 1.2), p(s, q, 2.92), 0.53, 0.105, zinc);
    beam(batch, p(-2.32, q, 1.2), p(2.32, q, 1.2), 0.23, 0.23, steel);
    beam(batch, p(-2.32, q, 2.92), p(2.32, q, 2.92), 0.23, 0.23, steel);
  }
  pipe(batch, [p(-2.1, 0.75, 4.40), p(2.10, 0.75, 4.40)], 0.53, zinc, 12, true);
  for (const s of [-1.47, 0, 1.47]) insulator(batch, p(s, -0.45, 3.38), 2.3, 0.23);
  return p;
}

export function portal(batch, ground, at, height, bearing, halfSpan = 4.15) {
  const p = frame(at, bearing, ground);
  for (const s of [-halfSpan, halfSpan]) {
    const b = p(s, 0, 0.21);
    beam(batch, lift(b, -0.52), lift(b, 0.55), 1.2, 1.2, concrete);
    truss(batch, lift(b, 0.30), p(s, 0, height), 0.63, 0.63, steel, 1.85, 0.13);
    beam(batch, p(s, 0, height), p(s, 0, height + 2.8), 0.11, 0.11, steel);
  }
  truss(batch, p(-halfSpan - 0.3, 0, height), p(halfSpan + 0.3, 0, height), 0.65, 0.78, steel, 1.8, 0.11);
  const phase = halfSpan * (2.5 / 4.15);
  for (const s of [-phase, 0, phase]) insulator(batch, p(s, 0, height - 1.24), 0.96, 0.19);
  return [-phase, 0, phase].map(s => p(s, 0, height - 1.24));
}

export function wire(batch, a, b, sag, width) {
  let start = a;
  const count = Math.max(3, Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 19));
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const end = lift(mix(a, b, t), -4 * sag * t * (1 - t));
    beam(batch, start, end, width, width, cable);
    start = end;
  }
}

function yard(batch, ground, spec, connectors) {
  const flat = spec.pad.map(([x, z]) => new THREE.Vector2(x, z));
  for (const face of THREE.ShapeUtils.triangulateShape(flat, [])) {
    const points = face.map(i => [flat[i].x, ground(flat[i].x, flat[i].y) + 0.12, flat[i].y]);
    batch.face(...points, gravel);
  }
  for (let i = 1; i < spec.fence.length; i++) {
    const [a, b] = [spec.fence[i - 1], spec.fence[i]];
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3.9);
    for (let j = 0; j < n; j++) {
      const [x, z] = mix(a, b, j / n), [x2, z2] = mix(a, b, (j + 1) / n);
      const y = ground(x, z), y2 = ground(x2, z2);
      beam(batch, [x, y + 1.20, z], [x2, y2 + 1.20, z2], 0.16, 2.36, concrete);
      beam(batch, [x, y - 0.1, z], [x, y + 2.57, z], 0.26, 0.26, zinc);
    }
  }
  for (const [x, z, h] of spec.portals) {
    const ends = portal(batch, ground, [x, z], h, spec.bearing);
    connectors.set(key([x, z]), ends);
    if (h > 9) continue;
    const p = frame([x, z], spec.bearing, ground);
    for (const s of [-2.5, 0, 2.5]) {
      beam(batch, p(s, 2.55, 0), p(s, 2.55, 1.95), 0.28, 0.38, concrete);
      insulator(batch, p(s, 2.55, 1.9), 1.63, 0.22);
      wire(batch, p(s, 0, h - 1.24), p(s, 2.55, 3.53), 0.15, 0.048);
    }
  }
  for (const at of spec.transformers) {
    const p = transformer(batch, ground, at, spec.bearing + 90);
    connectors.set(key(at), [-1.47, 0, 1.47].map(s => p(s, -0.45, 5.68)));
  }
  for (const path of [spec.bus, ...spec.branches]) {
    for (let i = 1; i < path.length; i++) {
      const a = connectors.get(key(path[i - 1])), b = connectors.get(key(path[i]));
      for (let phase = 0; phase < 3; phase++) wire(batch, a[phase], b[phase], 0.56, 0.049);
    }
  }
}

// The overhead runs, including the four approach spans, share one network in power_lines.js.
export function plantPower(ground, scene, Triangles) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const connections = new Map(), groundAt = ground.heightAt;
  const add = (batch, name) => {
    const mesh = batch.mesh(material);
    mesh.name = name;
    scene.add(mesh);
  };
  for (const spec of data.yards) {
    const batch = new Triangles();
    yard(batch, groundAt, spec, connections);
    add(batch, spec.id);
  }
}
