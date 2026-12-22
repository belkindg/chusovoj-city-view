import * as THREE from 'three';
import { beam, chimney, disc, pipe, railing, shell, truss } from './plant.js';
import { hallDetails } from './plant_halls.js';
import { portal, transformer, wire } from './plant_power.js';
import { track, train } from './plant_shops.js';
import { frame, renderBuilding, yardFence, yardGate } from './lyamino.js';
import { addParkedVehicle } from './vehicles.js';
import layout from './lyamino_south.json';

export const southBuildingReplacements = new Set(Object.values(layout).flatMap(site =>
  site.buildings.filter(building => building.replaces).map(building => building.replaces)));

const color = value => new THREE.Color(value);
const concrete = color('#a6a091');
const steel = color('#696e65');
const rust = color('#745c4d');
const roof = color('#77776e');
const tan = color('#a69c86');
const position = ([x, , z]) => [x, z];
const bearing = ([x, z], [a, b]) => THREE.MathUtils.radToDeg(Math.atan2(a - x, z - b));

function post(batch, ground, top, width, fill) {
  const [x, , z] = top;
  beam(batch, [x, ground(x, z) - 0.12, z], top, width, width, fill);
}

function siloBank(batch, ground, collision, { span:[a, b], width, height, cells }) {
  const base = (ground(...a) + ground(...b)) * 0.5;
  const point = frame(a, bearing(a, b), base);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const half = width / 2;
  const corners = [[0, -half], [length, -half], [length, half], [0, half]];
  const bottom = Math.min(...corners.map(([s, q]) => ground(...position(point(s, q, 0))))) - base - 0.2;
  collision.insert([corners.map(([s, q]) => position(point(s, q, 0)))]);
  const cell = length / cells;
  const walls = ['#b6ae9c', '#ada695', '#b0a999', '#b9b0a1'].map(color);
  const rib = color('#9e9685');
  for (const q of [-half, half]) {
    for (let i = 0; i < cells; i++) {
      const s = i * cell, e = s + cell;
      const tint = walls[(i * 7 + (q > 0 ? 1 : 0)) % walls.length];
      batch.quad(point(s,q,bottom), point(e,q,bottom), point(e,q,height), point(s,q,height), tint);
      beam(batch, point(s,q,0), point(s,q,height), 0.24, 0.46, rib);
    }
    for (const h of [1.3, height - 0.42]) beam(batch, point(0,q,h), point(length,q,h), 0.24, 0.22, rib);
  }
  for (const s of [0, length]) {
    batch.quad(point(s,-half,bottom), point(s,half,bottom), point(s,half,height), point(s,-half,height), walls[1]);
  }
  beam(batch, point(0,0,height), point(length,0,height), width + 0.45, 0.28, roof);
  beam(batch, point(0,0,height + 1.5), point(length,0,height + 1.5), 4.24, 2.9, walls[0]);
  beam(batch, point(0,0,height + 3.04), point(length,0,height + 3.04), 4.52, 0.23, roof);
  for (let s = 3.1; s < length - 1; s += cell) {
    for (const q of [-2.13, 2.13]) beam(batch, point(s - 0.9,q,height + 1.75), point(s + 0.9,q,height + 1.75),
      0.06, 0.78, color('#58615e'));
  }
}

function gallery(batch, ground, a, b, height) {
  const level = Math.max(ground(...a), ground(...b)) + height;
  const a3 = [a[0], level, a[1]], b3 = [b[0], level, b[1]];
  beam(batch, a3, b3, 3.8, 3.05, color('#9a9d92'));
  beam(batch, [a[0], level + 1.59, a[1]], [b[0], level + 1.59, b[1]], 4.03, 0.22, roof);
  const point = frame(a, bearing(a, b), level);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let s = 1.5; s < length - 0.9; s += 2.1) for (const q of [-1.93, 1.93]) {
    beam(batch, point(s,q,0.48), point(s + 1.2,q,0.48), 0.047, 0.58, color('#626f6b'));
  }
}

function canopy(batch, ground, a, b, width, height, span = 6) {
  const level = (ground(...a) + ground(...b)) * 0.5;
  const point = frame(a, bearing(a, b), level);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.ceil(length / span), half = width / 2;
  const eave = height - width * 0.10, ridge = height + width * 0.05;
  for (const q of [-half, half]) {
    batch.quad(point(-0.25,q,eave), point(length + 0.25,q,eave),
      point(length + 0.25,0,ridge), point(-0.25,0,ridge), roof);
    beam(batch, point(0,q,eave - 0.16), point(length,q,eave - 0.16), 0.21, 0.24, rust);
  }
  for (let i = 0; i <= count; i++) {
    const s = i / count * length;
    for (const q of [-half + 0.30, half - 0.30]) post(batch, ground, point(s,q,eave), 0.28, steel);
    truss(batch, point(s,-half,eave - 0.36), point(s,half,eave - 0.36), 0.21, 0.49, rust, 1.8, 0.10);
  }
}

function mill(batch, ground, collision, spec, details) {
  for (const store of spec.silos) siloBank(batch, ground, collision, store);
  gallery(batch, ground, [-4573, 2462], [-4509, 2436], 24.0);
  gallery(batch, ground, [-4565, 2458], [-4559, 2499], 9.9);
  canopy(batch, ground, [-4530, 2500], [-4453, 2466], 4.6, 4.8, 7.8);
  chimney(batch, { x:-4613, z:2414, height:25, base:3.25, top:1.64,
    material:'brick', color:'#9a674e', bands:4, banded:0.52, hoops:4.4 }, ground(-4613, 2414));
  const line = track(spec.track, ground);
  train(batch, line, { vehicles:['tem2','hopper','hopper','hopper','hopper'] }, line.length * 0.56);
  addParkedVehicle(batch, details, ground, [-4472, 2379], 65, 'kamazDump', { paint: '#737b6b', scale: 0.84 });
}

function tank(batch, ground, collision, [x, z, radius, height], i) {
  const n = radius < 3 ? 18 : 30;
  const base = ground(x, z) + 0.18;
  const rim = (k, r, y) => [x + Math.cos(k / n * Math.PI * 2) * r, y, z + Math.sin(k / n * Math.PI * 2) * r];
  const footprint = Array.from({ length:n }, (_, k) => position(rim(k, radius, 0)));
  const toe = Math.min(...footprint.map(([a, b]) => ground(a, b))) - 0.22;
  collision.insert([footprint]);
  const walls = ['#c2c2b6', '#b1b6b0', '#ceccc0', '#bcbaae', '#acb1ad'];
  const skin = color(walls[i % walls.length]), seam = skin.clone().multiplyScalar(0.82);
  const top = base + height, rise = radius * 0.145 + 0.20;
  shell(batch, x, z, toe, base + 0.15, radius + 0.42, radius + 0.38, concrete, n);
  shell(batch, x, z, base + 0.12, top, radius, radius, skin, n);
  const roofPaint = skin.clone().lerp(color('#766f60'), i % 6 === 5 ? 0.41 : 0.15);
  shell(batch, x, z, top, top + rise, radius + 0.11, 0.22, roofPaint, n);
  disc(batch, x, z, top + rise, 0.23, rust, 10);
  for (let h = 1.25; h < height - 0.28; h += 1.43) {
    shell(batch, x, z, base + h, base + h + 0.034, radius + 0.027, radius + 0.027, seam, n);
  }
  if (radius > 3.0) {
    for (let k = 0; k < n; k += 3) {
      beam(batch, rim(k,0.24,top + rise + 0.014), rim(k,radius,top + 0.033), 0.025, 0.027, seam);
    }
  }
  const step = Math.floor(n * 0.23);
  const ladder = (side, y) => rim(step + side * 0.26, radius + 0.17, y);
  for (const side of [-1, 1]) beam(batch, ladder(side, toe), ladder(side, top + 0.95), 0.074, 0.112, rust);
  for (let y = base + 0.21; y <= top + 0.7; y += 0.34) {
    beam(batch, ladder(-1, y), ladder(1, y), 0.05, 0.06, steel);
  }
  if (radius > 5.1) {
    const edge = Array.from({ length:7 }, (_, k) => rim(step - 3 + k, radius + 0.18, top + 0.05));
    railing(batch, edge, color('#8d8a77'));
  }
}

function earthBund(batch, ground, ring) {
  const clay = color('#8e896c'), crest = color('#9a926e');
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const point = frame(a, bearing(a, b), 0);
    const p = (s, q, height) => {
      const [x, , z] = point(s,q,0);
      return [x, ground(x,z) + height, z];
    };
    const count = Math.ceil(length / 3.2);
    for (let j = 0; j < count; j++) {
      const s = j / count * length, e = (j + 1) / count * length;
      batch.quad(p(s,-0.48,0.87), p(e,-0.48,0.87), p(e,0.48,0.87), p(s,0.48,0.87), crest);
      for (const q of [-1, 1]) batch.quad(p(s,q * 1.85,0.025),p(e,q * 1.85,0.025),
        p(e,q * 0.48,0.87),p(s,q * 0.48,0.87),clay);
    }
  }
}

function oil(batch, ground, collision, spec) {
  for (const points of spec.fences) yardFence(batch, ground, { points, style:'plain', height:2.28, panel:3.10 });
  yardGate(batch, ground, spec.gate);
  spec.tanks.forEach((size, i) => tank(batch, ground, collision, size, i));
  for (const ring of spec.bunds) earthBund(batch, ground, ring);
  canopy(batch, ground, [-5600, 2936], [-5532, 2923], 5.4, 5.7, 7.8);
  const line = track(spec.track, ground);
  train(batch, line, { vehicles:['tgm','tank','tank','tank','tank'] }, line.length * 0.79);
}

function crawler(batch, details, ground, at, angle, excavator) {
  addParkedVehicle(batch, details, ground, at, angle, excavator ? 'excavator' : 't130');
}

function pmk(batch, ground, _collision, spec, details) {
  for (const points of spec.fences) yardFence(batch, ground, { points, style:'plain', height:0.83, panel:3.2 });
  yardGate(batch, ground, spec.gate);
  for (const [x,z,angle,tint] of [
    [-5646,2671,198,'#687c71'],[-5638,2673,195,'#7a815b'],[-5629,2676,199,'#a27d54'],
    [-5709,2653,110,'#74765d'],[-5716,2647,112,'#9a7961'],[-5671,2700,293,'#718082'],
  ]) addParkedVehicle(batch, details, ground, [x, z], angle, 'kamazDump', { paint: tint, scale: 0.86 });
  crawler(batch, details, ground, [-5703,2692], 88, true);
  crawler(batch, details, ground, [-5690,2687], 105, false);
  const p = frame([-5723,2676], 109, ground(-5723,2676));
  for (const q of [-2.95, 2.95]) {
    beam(batch,p(-3,q,0.08),p(3,q,1.05),0.61,0.22,steel);
    beam(batch,p(3,q,1.05),p(6,q,1.05),0.61,0.22,steel);
    post(batch, ground, p(3,q,0.98), 0.25, rust);
    post(batch, ground, p(5.8,q,0.98), 0.25, rust);
  }
  canopy(batch, ground, [-5755, 2661], [-5736, 2667], 7.6, 5.1);
  for (const [x, z] of [[-5747,2683],[-5741,2685],[-5735,2687]]) {
    const at = frame([x,z],110,ground(x,z));
    for (let i = 0; i < 4; i++) beam(batch, at(-2.32,0,0.17 + i * 0.30), at(2.32,0,0.17 + i * 0.30),
      2.02, 0.26, i % 2 ? concrete : tan);
  }
}

function kalino(batch, ground, _collision, spec) {
  for (const points of spec.fences) yardFence(batch, ground, { points, style:'plain', height:2.35, panel:3.05 });
  yardGate(batch, ground, spec.gate);
  canopy(batch, ground, [-7099.4,2101.7], [-7084.5,2121.2], 14.7, 6.1);
  for (const { at, angle, length, width, spacing, rows } of spec.yards) {
    const plan = frame(at, angle, 0);
    for (const [q, height] of rows) {
      let previous;
      const count = Math.floor(length / spacing);
      for (let i = 0; i <= count; i++) {
        const s = (i - count * 0.5) * spacing;
        const place = position(plan(s,q,0));
        const ends = portal(batch, ground, place, height - i % 3 * 0.65, angle + 90, height >= 17 ? 9.2 : 6.9);
        if (previous) ends.forEach((end, k) => wire(batch, previous[k], end, 0.85, 0.063));
        previous = ends;
        if (i % 2 === 1 && q > -30) transformer(batch, ground, position(plan(s + 6,q + (q < 30 ? -12 : 12),0)), angle);
      }
    }
    for (const q of [-width * 0.43, width * 0.43]) for (const s of [-length * 0.45, length * 0.45]) {
      const [x, , z] = plan(s,q,0);
      beam(batch, [x,ground(x,z),z], [x,ground(x,z) + 13.5,z], 0.22, 0.22, steel);
    }
  }
  const eastFrames = frame([-6749,2326],138,0);
  for (const [q, span, height] of [[-20,9.5,16.5],[9,8.7,11.2]]) {
    let previous;
    for (const s of [-31,-5,22,48,75,103,130]) {
      const ends = portal(batch, ground, position(eastFrames(s,q,0)), height, 228, span);
      if (previous) ends.forEach((end,i) => wire(batch, previous[i], end, 0.66, 0.052));
      previous = ends;
    }
  }
  // Approaches to the yard and phase masts are drawn by power_lines.js.
}

function entranceSign(batch, scene, ground, at, angle, text, width) {
  const p = frame(at, angle, ground(...at));
  const height = text.length > 1 ? 1.08 : 0.66;
  const center = 1.96;
  for (const s of [-width * 0.39, width * 0.39]) post(batch, ground, p(s,0,center + height * 0.36), 0.105, steel);
  beam(batch, p(-width / 2,0,center), p(width / 2,0,center), 0.09, height, rust);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = text.length > 1 ? 180 : 118;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#695044';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle = '#d1c1a6';
  ctx.lineWidth = 4;
  ctx.strokeRect(9,9,canvas.width - 18,canvas.height - 18);
  ctx.fillStyle = '#e4dac4';
  ctx.font = 'bold 53px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  text.forEach((line, i) => ctx.fillText(line, 256, (i + 0.5) / text.length * canvas.height + 2, 472));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.982, height * 0.95),
    new THREE.MeshBasicMaterial({ map }));
  plate.rotation.y = -THREE.MathUtils.degToRad(angle - 90);
  plate.position.set(...p(0,0.052,center));
  scene.add(plate);
}

const sites = [
  ['mill','Чусовской мелькомбинат',mill,[-4510,2350],272,['ЧУСОВСКОЙ','МЕЛЬКОМБИНАТ'],3.1],
  ['oil','Чусовская нефтебаза',oil,[-5365,2846],36,['НЕФТЕБАЗА'],2.35],
  ['kalino','Подстанция «Калино»',kalino],
  ['pmk','Площадка ПМК-7',pmk],
];

export function lyaminoSouthMesh(ground, scene, { Triangles, collision }) {
  const at = ground.heightAt;
  const material = new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide });
  const facades = hallDetails(Triangles, scene, material, 'Фасады промышленных зданий Лямино');
  for (const [id, name, draw, sign, angle, title, width] of sites) {
    const spec = layout[id];
    const batch = new Triangles();
    for (const building of spec.buildings) renderBuilding(batch, at, facades, collision, building);
    draw(batch, at, collision, spec, facades);
    if (sign) entranceSign(batch, scene, at, sign, angle, title, width);
    const mesh = batch.mesh(material);
    mesh.name = name;
    mesh.castShadow = true;
    scene.add(mesh);
  }
  return facades.update;
}
