import * as THREE from 'three';
import { beam, chimney, disc, gantry, pipe, shell } from './plant.js';
import { detailedHall, hallDetails, wallText } from './plant_halls.js';
import { track, train } from './plant_shops.js';
import { addParkedVehicle } from './vehicles.js';
import layout from './lyamino.json';

const color = value => new THREE.Color(value);
const steel = color('#646862');
const rust = color('#67544a');
const concrete = color('#a8a394');
const timber = color('#ad8c59');
const freshCut = color('#ccb384');
const bark = ['#625444', '#735d43', '#69513a', '#81674c', '#6d614d'].map(color);
const palettes = {
  brick: { material:'brick', wall:'#98715b', roofColor:'#66605a', roof:'gable', bay:6, infill:0.10 },
  panel: { material:'concrete', wall:'#aaa79b', roofColor:'#696b67', roof:'gable', bay:6, infill:0.07, tiers:2 },
  boiler: { material:'concrete', wall:'#b0a698', roofColor:'#6d6760', roof:'flat', bay:6, tiers:2, infill:0.03 },
  shed: { material:'silicate', wall:'#a49d8c', roofColor:'#6b6c62', roof:'gable', bay:6, infill:0.23 },
  gate: { material:'brick', wall:'#8f5b48', roofColor:'#63584e', roof:'flat', bay:3.5, infill:0 },
};

export function frame([x, z], angle, y) {
  const t = THREE.MathUtils.degToRad(angle), ux = Math.sin(t), uz = -Math.cos(t);
  return (s, q, h) => [x + ux * s - uz * q, y + h, z + uz * s + ux * q];
}

export function renderBuilding(batch, at, details, collision, { id, span: [a, b], width, height, type, style, endCladding }) {
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
  const angle = THREE.MathUtils.radToDeg(Math.atan2(dx, -dz));
  const floor = at(x, z) - 0.30, point = frame([x, z], angle, floor);
  const footprint = [[-length / 2, -width / 2], [length / 2, -width / 2],
    [length / 2, width / 2], [-length / 2, width / 2]].map(([s, q]) => {
    const [px, , pz] = point(s, q, 0);
    return [px, pz];
  });
  collision.insert([footprint]);
  detailedHall(batch, batch, {
    ...palettes[type], id: `lyamino-${id}`, x, z, angle, length, width, height, rise: Math.min(2.8, width * 0.075),
    kind: type === 'shed' ? 'shed' : 'hall', damage: 0.014,
    annexes: [],
    gates: length > 27 ? [{ side:'q+', at:0.24, width:Math.min(4.7, length / 6), height:Math.min(4.8, height * 0.67), open:0.63 }] : [],
    cladEnd: endCladding ? 's-' : undefined,
    ...style,
  }, floor, at, details);
  if (endCladding) {
    const count = Math.ceil(width / 0.41);
    const panels = ['#8a9293', '#858d8f', '#909797', '#8d9496'].map(color);
    const s = -length / 2 - 0.08, half = width / 2;
    const top = q => height + (style.rise ?? 0) * (1 - Math.abs(q) / half);
    const toe = q => {
      const [x, , z] = point(s,q,0);
      return Math.min(floor, at(x,z) - 0.20) - floor;
    };
    for (let i = 0; i < count; i++) {
      const u = i / count * width - half, v = (i + 1) / count * width - half;
      batch.quad(point(s,u,toe(u)),point(s,v,toe(v)),point(s,v,top(v)),point(s,u,top(u)),panels[i % panels.length]);
      beam(batch, point(s,u,0), point(s,u,top(u)), 0.025, 0.031, steel);
    }
    for (const y of [0.25,3.42]) beam(batch, point(s,-half,y), point(s,half,y), 0.053, 0.10, steel);
  }
}

function log(batch, point, s, q, y, length, radius, tone) {
  const a = point(s - length / 2, q, y), b = point(s + length / 2, q, y);
  pipe(batch, [a, b], radius, tone, 7);
  pipe(batch, [a, point(s - length / 2 - 0.017, q, y)], radius * 0.99, freshCut, 7, true);
  pipe(batch, [b, point(s + length / 2 + 0.017, q, y)], radius * 0.99, freshCut, 7, true);
}

function yardBays(ground, spec, gap, draw) {
  const plan = frame(spec.at, spec.angle, 0);
  for (let row = 0; row < spec.rows; row++) {
    for (let bay = 0; bay < spec.bays; bay++) {
      const [x, , z] = plan((bay - (spec.bays - 1) / 2) * gap[0], (row - (spec.rows - 1) / 2) * gap[1], 0);
      draw(frame([x, z], spec.angle, ground(x, z) + 0.03), row, bay);
    }
  }
}

export function logYard(batch, ground, spec) {
  yardBays(ground, spec, [8.5, 6.0], (at, row, bay) => {
    const n = spec.seed + row * 23 + bay * 11;
    const levels = 4 + n % 3, length = 5.1 + (n % 7) * 0.32;
    for (let level = 0; level < levels; level++) {
      const count = 9 - level;
      for (let q = 0; q < count; q++) {
        const mix = n + q * 13 + level * 17;
        log(batch, at, ((mix % 11) - 5) * 0.062, (q - (count - 1) / 2) * 0.39,
          0.22 + level * 0.35, length - 0.10 * (mix % 6), 0.18 + (mix % 7) * 0.008, bark[mix % bark.length]);
      }
    }
  });
}

function stockPad(batch, ground, spec, gap, tones) {
  const plan = frame(spec.at, spec.angle, 0);
  const l = (spec.bays - 1) * gap[0] + gap[0] * 0.95;
  const w = (spec.rows - 1) * gap[1] + gap[1] * 0.92;
  const columns = Math.ceil(l / 4), rows = Math.ceil(w / 4);
  const p = (column, row) => {
    const [x, , z] = plan((column / columns - 0.5) * l, (row / rows - 0.5) * w, 0);
    return [x, ground(x, z) + 0.07, z];
  };
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
    batch.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), tones[(i * 11 + j * 7) % tones.length]);
  }
}

function plankYard(batch, ground, spec) {
  yardBays(ground, spec, [7.5, 4.5], (at, row, bay) => {
    const half = 2.35 + (bay + row) % 4 * 0.31;
    for (const s of [-half * 0.74, half * 0.74]) beam(batch, at(s, -1.10, 0.12), at(s, 1.10, 0.12), 0.19, 0.23, rust);
    const count = 4 + (bay + row) % 4;
    for (let k = 0; k < count; k++) {
      const y = 0.35 + k * 0.29;
      const tone = k % 3 ? timber : freshCut;
      beam(batch, at(-half, 0, y), at(half, 0, y), 2.12, 0.24, tone);
      for (const q of [-0.66, 0.67]) {
        beam(batch, at(-half - 0.024, q, y + 0.11), at(half + 0.024, q, y + 0.11), 0.07, 0.032, rust);
      }
    }
  });
}

function timberTruck(batch, details, ground, at, angle, paint) {
  addParkedVehicle(batch, details, ground, at, angle, 'timber', { paint });
}

function kilnServices(batch, ground) {
  const world = ([x, z, y]) => [x, ground(x, z) + y, z];
  const run = [[-5590, 460, 7.25], [-5553, 466, 7.25], [-5514, 472, 8.2], [-5478, 454, 8.2], [-5435, 448, 8.2]];
  for (const offset of [0, 1.25]) pipe(batch, run.map(([x, z, y]) => world([x, z + offset, y])), 0.32, rust, 10);
  for (const [x, z, y] of run.slice(1, -1)) {
    for (const q of [-1.4, 2.55]) beam(batch, world([x,z + q,-0.12]), world([x,z + q,y - 0.39]), 0.56, 0.55, concrete);
    beam(batch, world([x,z - 1.6,y - 0.39]), world([x,z + 2.7,y - 0.39]), 0.40, 0.51, rust);
  }
  for (const [x, z, h] of [[-5571, 396, 12], [-5565, 389, 10.4], [-5539, 389, 9.7]]) {
    const y = ground(x, z);
    shell(batch, x, z, y + 2.0, y + 5.2, 0.47, 2.12, steel, 14);
    shell(batch, x, z, y + 5.2, y + h, 2.12, 2.12, steel, 14);
    shell(batch, x, z, y + h, y + h + 0.77, 2.12, 0.37, steel, 14);
    disc(batch, x, z, y + h + 0.77, 0.37, rust, 14);
    for (const dx of [-1.56, 1.56]) for (const dz of [-1.56, 1.56]) {
      beam(batch, world([x + dx,z + dz,-0.18]), world([x + dx,z + dz,5.46]), 0.18, 0.18, rust);
    }
  }
}

export function yardFence(batch, ground, { points, style, height = 2.35, panel = 3.15 }) {
  const isTimber = style === 'slats';
  const faces = (isTimber ? ['#696258','#6b6358','#776e62','#655f58'] : ['#acada7','#b0b1aa','#b7b7b0','#a8aaa2']).map(color);
  const trim = color(isTimber ? '#5a534b' : '#969a95');
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [u, v] = points[i];
    const length = Math.hypot(u - x, v - z);
    const count = Math.max(1, Math.round(length / panel));
    const point = frame([x,z], THREE.MathUtils.radToDeg(Math.atan2(u - x, z - v)), 0);
    for (let k = 0; k < count; k++) {
      const a = k * length / count, b = (k + 1) * length / count;
      const [px, , pz] = point(a,0,0), [qx, , qz] = point(b,0,0);
      const base = Math.max(ground(px,pz), ground(qx,qz));
      const p = (s, q, h) => point(s, q, base + h);
      const groundPost = (s, lo) => beam(batch, point(s,0,lo - 0.12), p(s,0,height + 0.1), 0.23, 0.27, trim);
      groundPost(a, ground(px,pz));
      if (k === count - 1) groundPost(b, ground(qx,qz));
      const toe = Math.min(ground(px,pz),ground(qx,qz)) - base + 0.045;
      const center = (toe + height) * 0.5;
      beam(batch, p(a,0,center), p(b,0,center), 0.14, height - toe, faces[(i + k * 3) % faces.length]);
      beam(batch, p(a,0,height - 0.06), p(b,0,height - 0.06), 0.20, 0.14, trim);
      if (isTimber) {
        for (let h = 0.20; h < height - 0.06; h += 0.165) {
          beam(batch, p(a,0,h), p(b,0,h), 0.149, 0.023, trim);
        }
      } else if (style === 'diamond') {
        const inset = (b - a - 0.30) / 4;
        for (const side of [-1, 1]) for (let row = 0; row < 2; row++) for (let column = 0; column < 4; column++) {
          const s = a + 0.15 + (column + 0.5) * inset, h = (row + 0.5) * (height - 0.16) / 2;
          const peak = p(s, side * 0.12, h);
          const corners = [p(s - inset / 2,side * 0.074,h), p(s,side * 0.074,h + 0.43),
            p(s + inset / 2,side * 0.074,h), p(s,side * 0.074,h - 0.43)];
          corners.forEach((corner, j) => batch.face(corner, corners[(j + 1) % 4], peak, faces[j]));
        }
      } else if (height > 1.8) beam(batch, p(a,0,height - 0.53), p(b,0,height - 0.53), 0.16, 0.075, trim);
    }
  }
}

export function yardGate(batch, ground, { span:[a, b], name, height = 2.45, open = 0.88, color:paint = '#676c5c', sunburst = false }) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const level = Math.max(ground(...a), ground(...b));
  const angle = THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], a[1] - b[1]));
  const p = frame(a,angle,level), fill = color(paint);
  for (const [s, side, column] of [[0,1,a],[width,-1,b]]) {
    beam(batch, p(s,0,ground(...column) - level - 0.21), p(s,0,name ? 5.8 : height + 0.34), 0.20, 0.22, fill);
    const reach = width / 2 - 0.08;
    const leaf = (t, h) => p(s + side * t * reach * Math.cos(open), -t * reach * Math.sin(open), h);
    if (sunburst) {
      for (const h of [.10, height-.26, height]) beam(batch,leaf(0,h),leaf(1,h),.06,.065,fill);
      beam(batch,leaf(1,.10),leaf(1,height),.067,.064,fill);
      const gold=color('#caa243'), green=color('#58876e'), centre=height*.46;
      const circle=t=>leaf(.5+.12*Math.cos(t)/reach,centre+.12*Math.sin(t));
      for (let i=0;i<12;i++) {
        const a=i*Math.PI/6;
        const edge=Math.min(.47*reach/Math.max(.0001,Math.abs(Math.cos(a))),
          (Math.sin(a)>0 ? height-.28-centre : centre-.12)/Math.max(.0001,Math.abs(Math.sin(a))));
        beam(batch,circle(a),leaf(.5+edge*Math.cos(a)/reach,centre+edge*Math.sin(a)),.027,.029,i%3===1 ? green : gold);
        beam(batch,circle(a),circle(a+Math.PI/6),.028,.030,gold);
      }
      for (let i=0;i<4;i++) {
        beam(batch,leaf(i/4,height-.25),leaf((i+.5)/4,height-.04),.028,.027,gold);
        beam(batch,leaf((i+.5)/4,height-.04),leaf((i+1)/4,height-.25),.028,.027,gold);
      }
      continue;
    }
    for (const h of [0.20, 0.80, height - 0.12]) {
      beam(batch, leaf(0,h), leaf(1,h), 0.07, 0.082, fill);
    }
    beam(batch, leaf(0,0.47), leaf(1,0.47), 0.082, 0.53, fill);
    beam(batch, leaf(0,0.83), leaf(1,height - 0.15), 0.051, 0.062, fill);
    const bars = Math.ceil(reach / 0.30);
    for (let k = 1; k <= bars; k++) {
      beam(batch, leaf(k/bars,0.77), leaf(k/bars,height + (k % 2) * 0.1), 0.04, 0.041, fill);
    }
  }
  if (!name) return;
  for (const h of [4.83, 5.58]) beam(batch, p(0,0,h), p(width,0,h), 0.12, 0.11, fill);
  beam(batch, p(width * 0.19,0,5.21), p(width * 0.81,0,5.21), 0.17, 0.83, color('#3f5e4c'));
  wallText(batch, (s, y) => p(width * 0.5 + s,0.094,4.97 + y), name, 0.073, color('#dbd8b7'));
}

function industrialGallery(batch, ground, { span:[a,b], height, width, skin }) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const level = Math.max(ground(...a), ground(...b)) + height;
  const p = frame(a, THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], a[1] - b[1])), level);
  beam(batch, p(0,0,0), p(length,0,0), width, 2.75, color(skin));
  beam(batch, p(-0.15,0,1.43), p(length + 0.15,0,1.43), width + 0.25, 0.18, steel);
  for (const q of [-width / 2, width / 2]) {
    beam(batch, p(0,q,-1.42), p(length,q,-1.42), 0.15, 0.16, rust);
    for (let s = 1.9; s < length - 0.55; s += 3.0) {
      beam(batch, p(s,q,0.27), p(s + 1.06,q,0.27), 0.05, 0.68, color('#576462'));
      beam(batch, p(s - 0.22,q,-1.35), p(s - 0.22,q,1.40), 0.05, 0.10, steel);
    }
  }
}

export function lyaminoMesh(ground, scene, { Triangles, collision }) {
  const at = ground.heightAt;
  const group = new THREE.Group();
  group.name = 'Ляминский домостроительный комбинат';
  const material = new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide });
  const facades = hallDetails(Triangles, group, material, 'Фасады Ляминского комбината');
  const add = (name, draw, castShadow = true) => {
    const batch = new Triangles();
    draw(batch);
    const mesh = batch.mesh(material);
    mesh.castShadow = castShadow;
    mesh.name = name;
    group.add(mesh);
  };
  add('Корпуса и котельная', batch => {
    for (const building of layout.halls) renderBuilding(batch, at, facades, collision, building);
    for (const { at:[x, z], height, radius, bands } of layout.chimneys) {
      chimney(batch, { x, z, height, base:radius * 2, top:radius * 0.93, material:'brick', color:'#935c45',
        bands:bands ? 8 : 0, banded:0.49, hoops:3.5, platforms:[height * 0.51, height * 0.94] }, at(x, z));
    }
    kilnServices(batch, at);
    for (const spec of layout.fences) yardFence(batch, at, spec);
    yardGate(batch, at, { ...layout.eastGate, open:1.22 });
    for (const spec of layout.galleries) industrialGallery(batch, at, spec);
  });
  add('Площадки хранения', batch => {
    const logs = ['#a5977b', '#a7987b', '#aa9a7c'].map(color);
    const boards = ['#9b9989', '#9e9a89', '#9d9b8a'].map(color);
    for (const spec of layout.logYards) stockPad(batch, at, spec, [8.5, 6.0], logs);
    for (const spec of layout.boardYards) stockPad(batch, at, spec, [7.5, 4.5], boards);
  }, false);
  for (const spec of layout.logYards) add('Штабели круглого леса', batch => logYard(batch, at, spec));
  for (const spec of layout.boardYards) add('Штабели пиломатериалов', batch => plankYard(batch, at, spec));
  add('Погрузка древесины', batch => {
    for (const { at:[x, z], angle, span, run } of layout.cranes) {
      gantry(batch, { x, z, angle, span, length:run, height:13, overhang:4.6, color:'#987440' }, at);
      const p = frame([x, z], angle, at(x, z));
      const q = 1.6 - span * 0.1;
      for (const s of [-0.68, 0.68]) beam(batch, p(s, q, 10.8), p(s, q, 5.6), 0.044, 0.044, steel);
      beam(batch, p(-0.91, q, 5.65), p(0.91, q, 5.65), 0.24, 0.27, rust);
      for (const s of [-0.75, 0.75]) for (const side of [-1, 1]) {
        beam(batch, p(s, q, 5.53), p(s, q + side * 0.52, 4.74), 0.11, 0.14, rust);
      }
      for (const d of [-0.33, 0, 0.33]) log(batch, p, 0, q + d, 4.85, 5.4, 0.15, bark[1]);
    }
    const line = track(layout.loadingTrack, at);
    train(batch, line, { vehicles:['tem2', 'timber', 'timber', 'timber', 'timber'] }, line.length * 0.54);
    timberTruck(batch, facades, at, [-5327, 476], 299, color('#777862'));
    timberTruck(batch, facades, at, [-6211, 208], 317, color('#70827d'));
    const pathSurface = (x, z) => at(x, z) + 0.15;
    timberTruck(batch, facades, pathSurface, [-5856, 591], 140, color('#9a784b'));
    timberTruck(batch, facades, at, [-5782, 755], 141, color('#7a8054'));
  });
  scene.add(group);
  return facades.update;
}
