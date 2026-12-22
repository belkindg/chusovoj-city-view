import * as THREE from 'three';
import { doorAt } from './architecture.js';
import { beam, chimney, disc, pipe, railing, shell, truss } from './plant.js';
import { stairFlight, verticalLadder } from './plant_bf.js';
import { detailedHall, hallDetails } from './plant_halls.js';
import { drawRailBranches, gradedRailGround, railStop } from './plant_site.js';
import { hopperBin, track, train } from './plant_shops.js';
import { transformer, wire } from './plant_power.js';
import { frame, logYard, yardFence, yardGate } from './lyamino.js';
import { gantryCrane, pile } from './works.js';
import { cladding as panelUV, worksMaterial as workshopFinish } from './plant_finish.js';
import { headframeDetails, mineYard } from './skalny_yard.js';
import { stationGrade, stationWorks, shelterFootprint, stationPaving } from './skalny_pit_station.js';
import { historicCourtyard, courtyardGrade, lowerFootprint, pitGate } from './skalny_pit_court.js';
import { crossingHut, minePoints } from './skalny_pit_tracks.js';
import { addParkedVehicle } from './vehicles.js';
import layout from './skalny_mine.json';

const { lerp, smoothstep, radToDeg } = THREE.MathUtils;
const color = value => new THREE.Color(value);
const steel = color('#4c534e'), seam = color('#65645a'), iron = color('#363a36');
const rust = color('#6e584b'), concrete = color('#a9a08d'), grit = color('#797269');
const glass = color('#60757a'), sill = color('#b4afa0'), timber = color('#77634b');
const lime = color('#cbc4af'), cladding = color('#87867b'), zinc = color('#777b6c');
const loadingRoof = 9.98;
const xz = ([x, , z]) => [x, z];
const bearing = ([a,b], [x,z]) => radToDeg(Math.atan2(x - a, b - z));
const planLength = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
const mixPoint = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const lift = ([x,y,z], height) => [x, y + height, z];
const noise = (i, seed) => {
  const value = Math.sin(i * 127.1 + seed * 78.2) * 43758.5453;
  return value - Math.floor(value);
};
const corners = (p, length, width, y = 0) =>
  [[-length, -width], [length, -width], [length, width], [-length, width]].map(([s,q]) => p(s / 2, q / 2, y));

export const skalnyMineBuildingIds = new Set(layout.replaces);
export const skalnyMineClearings = [layout.boundary];
export const skalnyMineTrees = layout.trees;
export const footprints = [
  ...Object.values(layout.buildings).map(b => corners(frame(b.at,b.angle,0),b.length,b.width).map(xz)),
  lowerFootprint, shelterFootprint,
];
export const mapRoads = [
  ...layout.roads.map(({points,width}) => [width<2.6?'path':'street',width,'',false,false,points]),
  ...['main','storage','third','timberBroad'].map(key => ['rail',2.5,'',false,false,layout.rail[key]]),
  ...[layout.dump.track,layout.timber.shaftTrack].map(points => ['rail',1.38,'',false,false,points]),
  // Keep the approach on the mine side of both the nameboard posts and
  // the lattice mast standing on the island.
  ['path',2,'',false,false,[[9622.2,-7785.77],[9625.12,-7777.16],[9627.05,-7777.73],[9644,-7784.35],
    [9651.726,-7786.956],[9657.42,-7789.342],[9667.31,-7795.22],[9677.57,-7799.76]]],
];
export const clearings = [...stationPaving,shelterFootprint];
export const trees = [
  [9614.4,-7796.2,6.72,2,2],[9618.45,-7798.6,7.12,0,3],[9629.2,-7801.3,5.81,0,0],
  [9611.8,-7792.4,1.63,6,1],[9613.4,-7792.6,1.42,6,0],[9615.2,-7793.1,1.29,6,3],
  [9627.8,-7794.8,1.41,6,0],[9629.6,-7795.4,1.32,6,2],[9631.3,-7796.3,1.74,6,4],
];
export const places = [
  {title:'Проходная шахты «Скальная»',subtitle:'Скальный · западный въезд на промплощадку',x:9508,z:-7718,
    heading:87,pitch:1,fov:60,walk:true,aliases:'шахта Скальная 1 проходная промдвор'},
  {title:'Платформа Скального',subtitle:'Островная платформа и переход к вокзалу',x:9625.2,z:-7777.25,
    heading:336,pitch:-6,fov:60,walk:true,aliases:'станция ж д вокзал перрон электричка'},
  {title:'Переезд в Скальном',subtitle:'Железнодорожная улица · западная стрелка',x:9503.1,z:-7755,
    heading:130,pitch:0,fov:61,walk:true,aliases:'переезд ж д будка'},
  {title:'Панно с шахтёрами',subtitle:'Скальная · двор у бытового корпуса',x:9728.6,z:-7677.8,
    heading:52,pitch:4.5,fov:51,walk:true,aliases:'АБК бытовой комбинат мотоциклы'},
  {title:'Копёр и погрузка',subtitle:'Скальная · пути к угольному бункеру',x:9777,z:-7760,
    heading:126,pitch:-2,fov:53,fly:11,aliases:'шахта уголь погрузка вагонетки железная дорога'},
];
export const skalnyMineSmoke = {
  position: [layout.stack.x, layout.stack.z, layout.stack.height], type: 'flue', intensity: 0.47, width: 2.65,
};
const loadingPickFrame = frame(layout.rail.loader, 93.3, 0);
export const skalnyMineLabelOverrides = {
  'skalny-mine-loading': {
    facts: ['Крытая галерея подаёт уголь из сортировки. Два затвора разгружают его в полувагоны.'],
    basis: 'Погрузочная ветка на VHS 1998 года. Положение и разрез бункера восстановлены по снимкам и справочнику 1959 года.',
    shape: { poly: corners((s,q,y) => loadingPickFrame(s,q-3.1,y), 8, 12).map(xz) },
    top: loadingRoof,
  },
  'skalny-mine-siding': {
    facts: ['Два пути проходят под бункером. Третий служит для отстоя вагонов. От станции проложен отдельный тупик к лесоскладу.'],
    shape: { line:layout.rail.main, width:26 },
  },
};

function bounds(points, margin = 0) {
  return [Math.min(...points.map(p => p[0])) - margin, Math.min(...points.map(p => p[1])) - margin,
    Math.max(...points.map(p => p[0])) + margin, Math.max(...points.map(p => p[1])) + margin];
}

function over([a,b,c,d], x, z) {
  return a <= x && x <= c && b <= z && z <= d;
}

const yardBounds = bounds(layout.boundary);
const groundBounds = bounds(layout.boundary, 24);
const dumpBounds = bounds(layout.dump.plateau, 35);
const timberBounds = bounds(layout.timber.yard, 8);

// Positive distance inside the ring. Outside, use the nearest edge to blend to the surrounding terrain.
function signedDistance(x, z, ring, distanceToEdge) {
  let inside = false, distance = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j], b = ring[i];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    distance = Math.min(distance, distanceToEdge(x, z, a, b)[0]);
  }
  return inside ? distance : -distance;
}

// The same polygon clips just the drawn paving, including tiles shared with the village.
const boundary = layout.boundary.map(([x,z]) => new THREE.Vector2(x,z));
export const skalnyMinePavingMasks = THREE.ShapeUtils.triangulateShape(boundary, []).map(face => {
  const ring = face.map(index => layout.boundary[index]);
  const [[a,b],[c,d],[x,z]] = ring;
  return (c - a) * (z - b) < (d - b) * (x - a) ? ring.reverse() : ring;
}).concat(stationPaving);

const railPlan = track(layout.rail.main, () => 0);
const loadingPlans = [railPlan, ...['storage', 'third'].map(id => track(layout.rail[id], () => 0))];
const timberPlan = track(layout.rail.timberBroad, () => 0);
// Both frogs belong to the second station track, OSM 289940531. The old
// opposing blades crossed each other; the approach to the timber yard now
// leaves west of the loading turnout. Keep each frog at the railhead level
// of that track and make the descent after the two gauges have separated.
function stationLevel(x) {
  const profile = layout.rail.stationProfile;
  for (let i=1; i<profile.length; i++) {
    const [a,h] = profile[i-1], [b,k] = profile[i];
    if (x<=b) return lerp(h,k,Math.max(0,(x-a)/(b-a)));
  }
  return profile.at(-1)[1];
}
const railGrade = distance => {
  const target=layout.rail.stationGrade - layout.rail.fallPerMeter * distance;
  return distance>=64 ? target : lerp(stationLevel(railPlan.point(distance)[0]),target,smoothstep(distance,18,64));
};
const railGround = (x, z) => railGrade(railPlan.project([x,z]).s);
const railBounds = bounds([...layout.rail.main, ...layout.rail.storage, ...layout.rail.third], 19);
const timberRailBounds = bounds(layout.rail.timberBroad, 12);
const timberDatum = [9608, -7585];
const timberLevel = (x, at) => at(...timberDatum) + (x - timberDatum[0]) * 0.002;
const timberGrade = (x, s, at) => {
  const target=lerp(layout.rail.stationGrade, timberLevel(x, at), Math.min(1, s / (timberPlan.length - 31)));
  return s>=51 ? target : lerp(stationLevel(x),target,smoothstep(s,15,51));
};

export function skalnyMineTerrainSections(ground, distanceToEdge) {
  const at = ground.heightAt;
  const bathGrade=courtyardGrade(at);
  const { plateau, datum, drop, rise, heap } = layout.dump;
  const top = at(...datum) + rise;
  const pads = Object.values(layout.buildings).map(({ at: [x,z], angle, length, width }) => {
    const t = THREE.MathUtils.degToRad(angle), u = Math.sin(t), v = -Math.cos(t);
    return { x, z, u, v, length: length / 2 + 1.8, width: width / 2 + 1.8, level: at(x,z) };
  });
  const hoist = layout.buildings.aux, angle = THREE.MathUtils.degToRad(hoist.angle);
  const hoistLevel = at(...hoist.at);
  const [apronX, , apronZ] = frame(hoist.at,hoist.angle,0)(0,hoist.width/2+3.3,0);
  pads.push({ x:apronX, z:apronZ, u:Math.sin(angle), v:-Math.cos(angle),
    length:13.6, width:4.0, level:hoistLevel });
  const access = layout.roads.find(road => road.id === 'auxAccess');
  const accessLine = track(access.points, () => 0);
  const accessBounds = bounds(access.points, 7);
  for (const { at: [x,z], tiers } of Object.values(layout.headframes)) {
    const [, length, width] = tiers[0];
    const radius = Math.max(length,width) / 2 + 2.5;
    pads.push({ x, z, u:1, v:0, length:radius, width:radius, level:at(x,z) });
  }

  return [{ bounds: groundBounds, gradeGround(x, z, original) {
    if (!over(groundBounds, x, z)) return null;
    let y = original;
    if (over(dumpBounds, x, z)) {
      const d = -signedDistance(x, z, plateau, distanceToEdge);
      const batter = smoothstep(z, -7707, -7673);
      // Flat-topped spoil bank with several finger-like tipping ridges visible
      // in frames 63–71. Preserve the approach road and the electric haulage track.
      const active = smoothstep(x,9921,9955)*(1-smoothstep(d,-9,5))*
        smoothstep(z,-7734,-7718)*(1-smoothstep(z,-7641,-7624));
      const offset = z+7671-(x-9960)*.138;
      const shoulder = smoothstep(Math.abs(offset),6,16);
      const lobe = .5+.5*Math.sin((x-9960)*.153+Math.sin(z*.155));
      const endRidge = smoothstep(x,10018,10065)*(1-smoothstep(x,10078,10094));
      const ridges = active*shoulder*(.65+1.88*lobe+.58*Math.sin(z*.32)+1.38*endRidge);
      const level = top + (datum[1] - z) * 0.008 + ridges - Math.min(drop, Math.max(0, d * 0.72)) * batter;
      y = lerp(y, level, 1 - smoothstep(d, 14 * batter, 34));
    }
    if (over(timberBounds, x, z)) {
      const edge = signedDistance(x, z, layout.timber.yard, distanceToEdge);
      y = lerp(y, timberLevel(x, at), smoothstep(edge, -6, 10));
    }
    for (const pad of pads) {
      const dx = x - pad.x, dz = z - pad.z;
      if (Math.abs(dx) > 32 || Math.abs(dz) > 32) continue;
      const s = Math.max(0, Math.abs(dx * pad.u + dz * pad.v) - pad.length);
      const q = Math.max(0, Math.abs(dz * pad.u - dx * pad.v) - pad.width);
      y = lerp(y, pad.level, 1 - smoothstep(Math.hypot(s,q), 0, 6.5));
    }
    if (over(accessBounds,x,z)) {
      const { s, distance } = accessLine.project([x,z]);
      const grade = lerp(access.entryGrade,hoistLevel,Math.min(1,s/(accessLine.length-6)));
      y = lerp(y,grade,1-smoothstep(distance,access.width/2+0.2,6.8));
    }
    if (over(railBounds, x, z)) {
      const [main, ...sidings] = loadingPlans.map(line => line.project([x,z]));
      const distance = Math.min(main.distance, ...sidings.map(siding => siding.distance));
      const weight = (1 - smoothstep(distance, 3.6, 15)) * smoothstep(main.s, 0, 17);
      y = lerp(y, railGrade(main.s), weight);
    }
    if (over(timberRailBounds, x, z)) {
      const { s, distance } = timberPlan.project([x,z]);
      const weight = (1 - smoothstep(distance, 2.8, 10.5)) * smoothstep(s, 0, 12);
      y = lerp(y, timberGrade(x, s, at), weight);
    }
    const mound = Math.hypot(x - heap.at[0], z - heap.at[1]) / (heap.diameter / 2);
    if (mound < 1) y += heap.height * (1 - smoothstep(mound, 0.13, 1));
    if(x>=9725 && x<=9788 && z>=-7709 && z<=-7656) y=bathGrade(x,z,y);
    return y === original ? null : { y, weight: 1, distance: 0 };
  } }, stationGrade(ground)];
}

export function tintSkalnyMine(terrain, ground, decode, distanceToEdge) {
  const yard = [111, 106, 97], rock = [79, 77, 74], timber = [131, 116, 95], coal = [68, 66, 61], grass = [113,112,78];
  const recolor = (min, size, step, colors) => {
    const [x0,z0] = min, [nx,nz] = size, [left,top,right,bottom] = yardBounds;
    const i0 = Math.max(0, Math.ceil((left - x0) / step)), i1 = Math.min(nx - 1, Math.floor((right - x0) / step));
    const j0 = Math.max(0, Math.ceil((top - z0) / step)), j1 = Math.min(nz - 1, Math.floor((bottom - z0) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + i * step, z = z0 + j * step, offset = (j * nx + i) * 3;
      const edge = smoothstep(signedDistance(x, z, layout.boundary, distanceToEdge), 0, 18);
      if (!edge) continue;
      let spoil = 0, logs = 0, stock = 0, verge = 0;
      if (over(dumpBounds, x, z)) spoil = smoothstep(signedDistance(x, z, layout.dump.plateau, distanceToEdge), -24, 3);
      if (over(timberBounds, x, z)) logs = smoothstep(signedDistance(x, z, layout.timber.yard, distanceToEdge), -5, 11);
      const heapDistance = Math.hypot(x - layout.dump.heap.at[0], z - layout.dump.heap.at[1]);
      spoil = Math.max(spoil, 1 - smoothstep(heapDistance, 10, 19));
      if (over([9835,-7765,9970,-7696], x, z)) {
        stock = 1 - smoothstep(Math.hypot((x - 9892) / 65, (z + 7720) / 24), 0.41, 1.2);
      }
      if (over([9690,-7715,9805,-7676], x, z)) {
        verge = 0.92 * (1 - smoothstep(Math.hypot((x - 9751) / 47, (z + 7697) / 11), 0.29, 1.15));
      }
      if (over([9750,-7772,9843,-7712], x, z)) {
        const shoulder = Math.hypot((x - 9800) / 43, (z + 7740) / 25);
        verge = Math.max(verge, 0.72 * (1 - smoothstep(shoulder, 0.13, 1)));
      }
      // Reclaimed edges alongside the loading sidings and around the lumber yard.
      const border = signedDistance(x,z,layout.boundary,distanceToEdge);
      const fringe = 1-smoothstep(border+5*Math.sin(x*.1+z*.07),5,36);
      const back = Math.hypot((x-9782)/122,(z+7591)/66);
      const left = Math.hypot((x-9608)/64,(z+7665)/40);
      verge=Math.max(verge,.87*fringe,.91*(1-smoothstep(Math.min(back,left),.18,1.3)));
      if (over(railBounds,x,z)) {
        const coarse=railPlan.project([x,z]).distance;
        verge=Math.max(verge,.77*(1-smoothstep(Math.abs(coarse-10),3,9)));
      }
      const variation = (5.9+spoil*10) * Math.sin(x * 0.138 + z * 0.043) * Math.cos(z * 0.207 - x * 0.079)
        + 6 * Math.sin(x * 0.031 - z * 0.126) + (spoil*16+4)*(noise(i,j)-.5);
      for (let k = 0; k < 3; k++) {
        const fill = lerp(lerp(lerp(lerp(yard[k], grass[k], verge), timber[k], logs), rock[k], spoil), coal[k], stock);
        colors[offset + k] = Math.round(lerp(colors[offset + k], fill + variation, edge));
      }
    }
    return colors;
  };
  recolor(terrain.min, terrain.size, terrain.step, ground.colors);
  for (const patch of ground.patches) {
    // Graded plots inherit the freshly tinted base colours in terrainMesh.
    if(patch.sub)continue;
    const [x,z] = patch.min;
    if (x > yardBounds[2] || z > yardBounds[3] || x + (patch.size[0] - 1) * patch.step < yardBounds[0]
      || z + (patch.size[1] - 1) * patch.step < yardBounds[1]) continue;
    patch.colors = recolor(patch.min, patch.size, patch.step, patch.colors ?? decode(patch.color));
  }
}

function buildings(batch, details, at, collision) {
  for (const [id, { at: centre, raised = 0, ...spec }] of Object.entries(layout.buildings)) {
    const y = at(...centre) + raised;
    const p = frame(centre, spec.angle, y);
    const outline = corners(p, spec.length, spec.width).map(xz);
    if (!raised) collision.insert([outline]);
    detailedHall(batch, batch, {
      id: `skalny-mine-${id}`, x: centre[0], z: centre[1], kind: 'hall',
      material: 'silicate', masonry: true, roofColor: '#636059', frame: '#c9c3b4',
      ribbons: [], damage: 0.006, infill: 0, windowDatum: true, vents: [], ...spec,
      ...(raised ? { ground: true, height: spec.height - raised } : {}),
    }, y, at, details);
    if (!raised) continue;
    deck(batch, p, spec.length - 0.24, spec.width - 0.24, -0.16, concrete);
    for (const s of [-spec.length / 2 + 0.55, 0, spec.length / 2 - 0.55]) {
      for (const side of [-1, 1]) {
        const q = side * (spec.width / 2 - 0.66);
        footing(batch, p(s, q, -0.12), at, 0.70, concrete, collision);
        beam(batch, p(s, q, -1.06), p(s, q, -0.12), 1.08, 1.08, concrete);
      }
      beam(batch, p(s, -spec.width / 2, -0.43), p(s, spec.width / 2, -0.43), 0.77, 0.59, concrete);
    }
  }
}

function deck(batch, p, length, width, height, paint) {
  beam(batch, p(-length / 2, 0, height), p(length / 2, 0, height), width, 0.26, paint);
}

function footing(batch, top, at, size = 0.25, paint = steel, collision = null) {
  const [x,y,z] = top, g = at(x,z);
  if (y <= g + 0.06) return;
  beam(batch, [x,g-0.18,z], [x,g+0.28,z], size+0.37, size+0.37, concrete);
  beam(batch, [x,g+0.26,z], top, size, size, paint);
  if (collision) collision.insert([corners(frame([x,z], 0, g), size+0.30, size+0.30).map(xz)]);
}

function portFrame([id, side, position, height], at) {
  const { at: centre, angle, length, width, raised = 0 } = layout.buildings[id];
  const p = frame(centre, angle, at(...centre) + raised + height);
  const l = length / 2, w = width / 2, offset = 2 * position - 1;
  const [s, q, facing] = {
    's+': [l, w * offset, angle], 's-': [-l, -w * offset, angle + 180],
    'q+': [-l * offset, w, angle + 90], 'q-': [l * offset, -w, angle - 90],
  }[side];
  return frame(xz(p(s,q,0)), facing, p(s,q,0)[1]);
}

function anchorPoint(anchor, at) {
  if (typeof anchor[0] === 'string') return portFrame(anchor, at)(0, 0, 0);
  const [x,z,y] = anchor;
  return [x, at(x,z) + y, z];
}

function sheave(batch, p, q, axis, radius) {
  const point = (t,r,side) => p(0.18 + Math.cos(t) * r, q + side, axis + Math.sin(t) * r);
  const segments = 28, rim = 0.125, width = 0.14;
  for (let k = 0; k < segments; k++) {
    const a = k * Math.PI * 2 / segments, b = (k + 1) * Math.PI * 2 / segments;
    batch.quad(point(a,radius,-width), point(b,radius,-width), point(b,radius,width), point(a,radius,width), iron);
    for (const side of [-width, width]) {
      batch.quad(point(a,radius,side), point(b,radius,side), point(b,radius-rim,side), point(a,radius-rim,side), steel);
    }
  }
  for (let k = 0; k < 9; k++) {
    const t = k * Math.PI * 2 / 9;
    beam(batch, point(t,0.18,0), point(t,radius - 0.04,0), 0.10, 0.11, steel);
  }
  pipe(batch, [point(0,0,-0.34), point(0,0,0.34)], 0.24, seam, 12, true);
}

function lattice(batch, at, p, levels, entrance = false) {
  const tiers = levels.map(([y,l,w]) => corners(p, l, w, y));
  for (const foot of tiers[0]) {
    const [x, y, z] = foot, ground = at(x,z);
    beam(batch, [x,ground-0.16,z], [x,Math.max(y,ground)+0.23,z], 0.94, 0.92, concrete);
    foot[1] = Math.max(y,ground) + 0.16;
  }
  for (let k = 1; k < tiers.length; k++) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, a = tiers[k - 1], b = tiers[k];
    beam(batch, a[i], b[i], entrance ? 0.31 : 0.24, entrance ? 0.33 : 0.25, steel);
    beam(batch, b[i], b[j], 0.16, 0.22, steel);
    // The two transverse faces leave a passage aligned with the shaft-house door.
    if (entrance && k === 1 && i % 2 === 1) continue;
    beam(batch, a[i], b[j], 0.095, 0.138, steel);
    beam(batch, a[j], b[i], 0.095, 0.138, seam);
  }
}

function landing(batch, p, deck, length, width) {
  beam(batch, p(-length/2,0,deck-0.12), p(length/2,0,deck-0.12), width, 0.24, iron);
  railing(batch, corners(p, length - 0.14, width - 0.14, deck), seam, true);
}

function crownFrame(batch, p, deck, height, crown) {
  const [length, breadth] = crown;
  const foot = corners(p, length, breadth, deck), rim = corners(p, length, breadth, height - 0.12);
  for (let i = 0; i < 4; i++) {
    beam(batch, foot[i], rim[i], 0.16, 0.22, steel);
    beam(batch, rim[i], rim[(i+1)%4], 0.18, 0.24, steel);
    if (i % 2 === 0) {
      const middle = rim[i].map((v,k) => lerp(v, foot[i][k], 0.56));
      beam(batch, foot[(i+1)%4], middle, 0.095, 0.13, steel);
      beam(batch, middle, rim[(i+1)%4], 0.095, 0.13, steel);
    }
  }
  for (const q of [-breadth * 0.235, breadth * 0.235]) {
    beam(batch, p(-length/2,q,height-0.24), p(length/2,q,height-0.24), 0.19, 0.29, steel);
  }
}

function mainHeadframe(batch, near, at, spec, hoist) {
  const { at: centre, height, wheelAxis, wheelRadius, deck, crown, tiers, strut, enclosure } = spec;
  const p = frame(centre, bearing(centre, hoist.at), at(...centre));
  lattice(batch, at, p, tiers, true);
  const [bottom, top] = enclosure;
  beam(batch, p(-0.98,0,(bottom+top)/2), p(0.92,0,(bottom+top)/2), 2.1, top-bottom, color('#60625a'));
  for (const y of [bottom + 0.22, 9.4, 13.0, top-0.14]) {
    beam(batch, p(-1.03,0,y), p(0.97,0,y), 2.19, 0.12, seam);
  }
  const heels = [-2.63,2.63].map(q => {
    const [x, , z] = p(strut,q,0), y = at(x,z);
    beam(batch, [x,y-0.18,z], [x,y+0.44,z], 1.28, 1.31, concrete);
    return [x,y+0.43,z];
  });
  const heads = [-1,1].map(side => p(1.82,side * 1.99,deck - 0.14));
  for (let i = 0; i < 2; i++) truss(batch, heels[i], heads[i], 0.49, 0.61, steel, 2.92, 0.11);
  const support = (i,t) => heels[i].map((v,k) => lerp(v, heads[i][k], t));
  for (let k = 0; k < 4; k++) {
    beam(batch, support(0,k/4), support(1,(k+1)/4), 0.105, 0.14, steel);
    beam(batch, support(1,k/4), support(0,(k+1)/4), 0.105, 0.14, seam);
  }

  const [lower, l, w] = tiers[1];
  landing(batch, p, lower, l + 0.42, w + 0.36);
  const [length, breadth] = crown, deckLength = length + 0.85, deckWidth = breadth + 0.92;
  for (const s of [-1,1]) {
    beam(batch, p(s * (deckLength / 2 - 0.27), -deckWidth/2, deck-0.10),
      p(s * (deckLength / 2 - 0.27), deckWidth/2, deck-0.10), 0.53, 0.21, iron);
  }
  for (const q of [-deckWidth * 0.44, 0, deckWidth * 0.44]) {
    beam(batch, p(-deckLength/2,q,deck-0.10), p(deckLength/2,q,deck-0.10), 0.68, 0.21, iron);
  }
  railing(batch, corners(p, deckLength - 0.17, deckWidth - 0.18, deck), seam, true);
  crownFrame(batch, p, deck, height, crown);
  headframeDetails(batch,near,p,spec);
  const starY = height + 0.64, starS = -length / 2 - 0.045;
  const star = Array.from({ length: 10 }, (_, k) => {
    const angle = k * Math.PI / 5, r = k % 2 ? 0.44 : 0.98;
    return p(starS,r * Math.sin(angle),starY + r * Math.cos(angle));
  });
  const red = color('#c53321');
  beam(batch,p(starS,0,height-0.36),p(starS,0,starY),0.094,0.11,iron);
  for (let i = 0; i < star.length; i++) batch.face(p(starS,0,starY), star[i], star[(i+1)%star.length], red);
  beam(batch, p(0.18,-breadth/2,wheelAxis), p(0.18,breadth/2,wheelAxis), 0.21, 0.21, iron);

  const h = frame(hoist.at, hoist.angle, at(...hoist.at)), wall = -hoist.width / 2;
  for (const q of [-breadth * 0.235, breadth * 0.235]) {
    sheave(batch, p, q, wheelAxis, wheelRadius);
    for (const s of [-0.65,1.05]) {
      beam(batch, p(s,q,deck-1.63), p(0.18,q,wheelAxis), 0.18, 0.22, seam);
    }
    const receiver = h(-q, wall - 0.22, 6.2), axle = p(0.18,q,wheelAxis);
    const run = Math.hypot(receiver[0] - axle[0], receiver[2] - axle[2]);
    const rise = receiver[1] - axle[1];
    const tangent = Math.atan2(rise, run) + Math.acos(wheelRadius / Math.hypot(run, rise));
    beam(batch, receiver, h(-q,wall+0.08,6.2), 0.32, 0.40, iron);
    wire(batch, p(0.18 + wheelRadius * Math.cos(tangent), q, wheelAxis + wheelRadius * Math.sin(tangent)),
      receiver, 0.12, 0.044);
    beam(batch, p(0.18-wheelRadius,q,wheelAxis), p(0.18-wheelRadius,q,0.66), 0.034, 0.034, iron);
  }
  near.add(p(0,0,0), close => {
    stairFlight(close, p(2.55,2.25,0.25), p(-2.03,2.25,lower/2), 0.71);
    stairFlight(close, p(-2.03,1.39,lower/2), p(2.17,1.39,lower), 0.71);
    verticalLadder(close, close, p, 1.68, -1.89, lower - 0.08, deck);
  });
}

function auxiliaryHoistGeometry(at) {
  const head = layout.headframes.aux, hall = layout.buildings.aux;
  const course = bearing(head.at,hall.at);
  const p = frame(head.at,course,at(...head.at));
  const room = frame(hall.at,course,at(...hall.at));
  const machine = (s,q,y) => room(s-3.05,q,y);
  const axis = 2.12, radius = 1.28;
  const ropes = [-1.06,1.06].map(q => {
    const wheel = p(0.18,q,head.wheelAxis), drum = machine(0,q,axis);
    const run = planLength(wheel,drum), rise = drum[1]-wheel[1];
    // Common upper tangent to the guide sheave and winding drum.
    const tangent = Math.atan2(rise,run) + Math.acos((head.wheelRadius-radius)/Math.hypot(run,rise));
    const start = p(0.18+head.wheelRadius*Math.cos(tangent),q,head.wheelAxis+head.wheelRadius*Math.sin(tangent));
    const end = machine(radius*Math.cos(tangent),q,axis+radius*Math.sin(tangent));
    const wall = room(-hall.width/2,q,0);
    const inlet = mixPoint(start,end,planLength(start,wall)/planLength(start,end));
    return { q, wheel, drum, start, inlet, end };
  });
  return { head, hall, p, room, machine, axis, radius, ropes };
}

function auxiliaryHeadframe(batch, near, at, { head, p, ropes }) {
  const { height, wheelAxis, wheelRadius, crown, tiers, deck } = head;
  lattice(batch, at, p, tiers);
  const [lower, lowerLength, lowerWidth] = tiers[2], [, length, width] = tiers.at(-1);
  landing(batch,p,lower,lowerLength+0.30,lowerWidth+0.38);
  landing(batch,p,deck,length+0.45,width+0.56);
  crownFrame(batch,p,deck,height,crown);
  beam(batch,p(-0.50,0,12.65),p(0.85,0,12.65),1.53,8.75,color('#7a7e71'));
  beam(batch,p(0.18,-1.78,wheelAxis),p(0.18,1.78,wheelAxis),0.19,0.21,iron);
  for (const { q, wheel, start, inlet, end } of ropes) {
    sheave(batch,p,q,wheelAxis,wheelRadius);
    for (const s of [-0.64,0.98]) beam(batch,p(s,q,deck+0.05),wheel,0.17,0.21,steel);
    beam(batch,start,end,0.052,0.052,iron);
    beam(batch,p(0.18-wheelRadius,q,wheelAxis),p(0.18-wheelRadius,q,0.64),0.043,0.043,iron);
    const mount = mixPoint(inlet,start,0.34/planLength(inlet,start));
    beam(batch,mount,inlet,0.37,0.33,steel);
  }
  near.add(p(0,0,0), close => {
    verticalLadder(close,close,p,-1.81,-2.48,0.47,lower);
    verticalLadder(close,close,p,-1.66,-2.17,lower,deck);
  });
}

function auxiliaryHoist(batch, near, { hall, room, machine: m, axis, radius, ropes }) {
  const ochre = color('#958047'), drumPaint = color('#706652'), motor = color('#68756f');
  const shaft = (q,y = axis) => m(0,q,y);
  deck(batch,room,hall.width-0.25,hall.length-0.30,0.065,sill);
  beam(batch,room(-hall.width/2-0.57,0,0.10),room(-hall.width/2+0.19,0,0.10),4.65,0.20,sill);
  beam(batch,m(-1.93,0,0.30),m(1.83,0,0.30),5.45,0.42,concrete);
  pipe(batch,[shaft(-3.09),shaft(3.87)],0.15,iron,16,true);
  for (const q of [-2.64,0,2.64]) {
    beam(batch,m(-0.42,q,0.49),m(0.42,q,0.49),0.57,0.24,steel);
    beam(batch,shaft(q,0.57),shaft(q,axis),0.40,0.63,steel);
    pipe(batch,[shaft(q-0.26),shaft(q+0.26)],0.33,iron,14,true);
  }
  for (const { q } of ropes) {
    pipe(batch,[shaft(q-0.78),shaft(q+0.78)],radius,drumPaint,26,true);
    for (const edge of [q-0.79,q+0.79]) {
      pipe(batch,[shaft(edge-0.068),shaft(edge+0.068)],1.48,ochre,26,true);
      pipe(batch,[shaft(edge-0.088),shaft(edge+0.088)],1.37,iron,26);
    }
    const brake = q-Math.sign(q)*0.79;
    beam(batch,m(-1.43,brake,0.47),m(-1.43,brake,1.87),0.27,0.42,steel);
    pipe(batch,[m(-1.40,brake,1.53),m(-1.40,brake,2.24)],0.13,rust,10,true);
    near.add(shaft(q), close => {
      for (let index = -8; index <= 8; index++) {
        const ring = q+index*0.082;
        pipe(close,[shaft(ring-0.015),shaft(ring+0.015)],radius+0.014,iron,22);
      }
    });
  }
  beam(batch,m(-0.54,3.43,0.58),m(0.54,3.43,0.58),1.12,0.66,motor);
  beam(batch,m(-0.48,3.43,1.11),m(0.48,3.43,1.11),0.72,1.18,motor);
  pipe(batch,[shaft(3.03),shaft(3.92)],0.54,motor,16,true);
  beam(batch,m(-0.51,4.68,0.51),m(0.51,4.68,0.51),1.55,0.27,steel);
  beam(batch,m(-0.46,4.68,1.13),m(0.46,4.68,1.13),1.17,1.22,motor);
  pipe(batch,[shaft(3.95),shaft(5.55)],0.63,motor,20,true);
  for (let q = 4.05; q <= 5.42; q += 0.18) {
    pipe(batch,[shaft(q-0.028),shaft(q+0.028)],0.668,steel,16);
  }
  pipe(batch,[shaft(5.46),shaft(5.75)],0.58,iron,18,true);
  beam(batch,m(-2.39,-3.74,0.67),m(-1.61,-3.74,0.67),1.10,1.03,motor);
  beam(batch,m(-2.27,-4.27,1.23),m(-2.02,-3.22,1.33),0.62,0.12,iron);
  for (const q of [-3.97,-3.70,-3.44]) {
    pipe(batch,[m(-2.19,q,1.27),m(-2.13,q,1.48)],0.035,steel,8,true);
    pipe(batch,[m(-2.13,q,1.47),m(-2.115,q,1.49)],0.057,ochre,8,true);
  }
}

function corridorSections(points) {
  const lateral = (a, b) => {
    const length = planLength(a,b);
    return [(a[2]-b[2])/length, (b[0]-a[0])/length];
  };
  return points.map(([x,y,z], i) => {
    const a = i ? lateral(points[i-1], points[i]) : lateral(points[i], points[i+1]);
    const b = i < points.length-1 ? lateral(points[i], points[i+1]) : a;
    const divisor = 1 + a[0]*b[0] + a[1]*b[1];
    const dx = (a[0]+b[0])/divisor, dz = (a[1]+b[1])/divisor;
    return (q,h) => [x+dx*q, y+h, z+dz*q];
  });
}

function mineRoad(batch, at, { points, width }) {
  const path = points.map(([x,z]) => [x,0,z]);
  const sections = corridorSections(path);
  const columns = Math.ceil(width / 1.3);
  for (let i = 1; i < path.length; i++) {
    const rows = Math.ceil(planLength(path[i-1],path[i]) / 1.8);
    const row = t => Array.from({ length:columns+1 }, (_, j) => {
      const q = width * (j/columns-0.5);
      const [x, , z] = mixPoint(sections[i-1](q,0),sections[i](q,0),t);
      return [x,at(x,z)+0.093,z];
    });
    let previous = row(0);
    for (let k = 1; k <= rows; k++) {
      const next = row(k/rows);
      for (let j = 1; j <= columns; j++) {
        batch.quad(previous[j-1],next[j-1],next[j],previous[j],grit);
      }
      previous = next;
    }
  }
}

function coveredGallery(batch, near, at, collision, points, { width, height, supportSpans }, warm) {
  const sections = corridorSections(points), half = width / 2;
  const wall = warm ? lime : cladding, rail = warm ? zinc : steel;
  const windowSill = warm ? 0.78 : height * 0.57;
  const windowTop = height - 0.41;
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i-1], b = sections[i];
    const length = planLength(a(0,0), b(0,0));
    const u = (t,q,h) => mixPoint(a(q,h), b(q,h), t);
    const face = (from, to, low, high, paint) =>
      batch.quad(a(from,low), b(from,low), b(to,high), a(to,high), paint,
        panelUV(from !== to ? 'roof' : paint===glass ? 'glass' : warm ? 'plaster' : 'sheet',
          0,length,low,low+Math.hypot(from-to,high-low)));
    face(-half, half, -0.17, -0.17, iron);
    face(-half, half, 0, 0, sill);
    for (const s of [-1,1]) {
      const q = s * half;
      face(q, q, -0.19, windowSill, wall);
      face(q, q, windowSill, windowTop, glass);
      face(q, q, windowTop, height, wall);
      face(q+s*0.16, 0, height, height+0.18, seam);
      beam(batch, a(q,windowSill-0.02), b(q,windowSill-0.02), 0.145, 0.12, rail);
      beam(batch, a(q,windowTop-0.01), b(q,windowTop-0.01), 0.12, 0.11, rail);
      if (!warm) {
        truss(batch, a(q*0.82,-0.49), b(q*0.82,-0.49), 0.17, 0.47, steel, 3.6, 0.075);
        beam(batch, a(q*0.52,0.20), b(q*0.52,0.20), 0.15, 0.14, iron);
      }
    }
    const count = Math.max(1, Math.round(length / (warm ? 2 : 2.45)));
    near.add(u(0.5,0,0), close => {
      const transom = lerp(windowSill, windowTop, 0.58);
      for (let j = 0; j <= count; j++) for (const s of [-1,1]) {
        const q = s * (half+0.023), t = j/count;
        beam(close, u(t,q,windowSill-0.02), u(t,q,windowTop+0.05), 0.075, 0.083, rail);
        if (j < count) {
          beam(close, u(t,q,transom), u((j+1)/count,q,transom), 0.047, 0.045, sill);
          const offset = s*0.018;
          close.quad(u((j+0.14)/count,q+offset,transom+0.07), u((j+0.80)/count,q+offset,transom+0.07),
            u((j+0.80)/count,q+offset,windowTop-0.07), u((j+0.14)/count,q+offset,windowTop-0.07),
            j % 3 === 1 ? glass : color('#718085'));
        }
      }
    });
    const spans = supportSpans?.length ?? Math.max(1, Math.round(length / 11));
    for (let j = 0; j < spans; j++) {
      const t = (j+0.5)/spans;
      if (length < 6) continue;
      const portalSpan = supportSpans?.[j];
      const supportHalf = portalSpan == null ? half - 0.19 : portalSpan / 2;
      const headHeight = warm ? -0.25 : -0.67;
      const heads = [-supportHalf, supportHalf].map(q => u(t,q,headHeight));
      const feet = heads.map(([x,,z]) => [x,at(x,z)+0.25,z]);
      beam(batch, ...heads, 0.32, 0.39, steel);
      for (const head of heads) footing(batch, head, at, warm ? 0.31 : 0.26, steel, collision);
      if (portalSpan != null) {
        for (const side of [-1, 1]) {
          beam(batch, u(t, side*supportHalf, headHeight-0.8),
            u(t, side*(supportHalf-0.78), headHeight), 0.11, 0.15, steel);
        }
        continue;
      }
      if (Math.min(heads[0][1]-feet[0][1], heads[1][1]-feet[1][1]) < 1.3) continue;
      beam(batch, feet[0], heads[1], 0.11, 0.15, steel);
      if (!warm) beam(batch, feet[1], heads[0], 0.11, 0.14, steel);
    }
  }
}

function dockDoor(batch, anchor, at, width) {
  const p = portFrame(anchor, at);
  doorAt(batch, { point: (q,y,d = 0) => p(d,-q,y) }, 0, 0.04, width - 0.30, 2.03, 0.037, steel, zinc);
}

function loadingHoppers(batch, near, at, collision, routes) {
  const pos = layout.rail.loader, s = railPlan.project(pos).s;
  const course = bearing(xz(railPlan.point(s-1)), xz(railPlan.point(s+1)));
  const p = frame(pos, course, railGround(...pos));
  const tracks = routes.slice(0, 2).map((route, i) => {
    const target = route.line.project(xz(p(0,-6.3*i,0))).s;
    const point = route.line.point(target), [qx,,qz] = p(0,1,0);
    return { point, q: (point[0]-pos[0])*(qx-pos[0]) + (point[2]-pos[1])*(qz-pos[1]) };
  });
  const left = tracks[1].q - 2.68, right = tracks[0].q + 2.68;
  const piers = [left, (tracks[1].q+tracks[0].q)/2, right];
  const half = 3.65, floor = 7.35;
  const windowSill = floor + 0.70, windowTop = loadingRoof - 0.58;
  for (const s of [-half, half]) {
    for (const q of piers) {
      const cap = p(s,q,floor+0.32);
      footing(batch, cap, at, 0.60, concrete, collision);
      beam(batch, p(s,q,floor-1.12), cap, 0.72, 0.72, concrete);
    }
    truss(batch, p(s,left-0.22,floor-0.14), p(s,right+0.22,floor-0.14), 0.49, 0.54, steel, 2.9, 0.12);
    for (const [low, high, paint] of [[floor,windowSill,cladding],[windowSill,windowTop,glass],[windowTop,loadingRoof,cladding]]) {
      batch.quad(p(s,left-0.26,low), p(s,right+0.26,low),
        p(s,right+0.26,high), p(s,left-0.26,high), paint);
    }
    near.add(p(s,(left+right)/2,windowSill), close => {
      for (let q = left+0.32; q < right; q += 1.16) {
        beam(close, p(s+Math.sign(s)*0.026,q,windowSill), p(s+Math.sign(s)*0.026,q,windowTop), 0.075, 0.08, sill);
      }
    });
  }
  for (const q of [left-0.27,right+0.27]) {
    const wallMid = (floor + loadingRoof) / 2, windowMid = (windowSill + windowTop) / 2;
    beam(batch, p(-half,q,wallMid), p(half,q,wallMid), 0.13, loadingRoof-floor, cladding);
    beam(batch, p(-half,q,windowMid), p(half,q,windowMid), 0.17, windowTop-windowSill, glass);
  }
  beam(batch, p(-half-0.18,(left+right)/2,loadingRoof), p(half+0.18,(left+right)/2,loadingRoof),
    right-left+0.90, 0.25, seam);
  for (const { point,q } of tracks) {
    const h = frame(xz(point), course, point[1]);
    hopperBin(batch, h, 0, 0, 5.18, floor-0.11, 5.1, 4.0, 1.10, 1.25, rust);
    beam(batch, h(-0.67,0,5.10), h(0.67,0,5.10), 1.35, 0.22, iron);
    hopperBin(batch, h, 0, 0, 4.68, 5.08, 1.34, 1.32, 0.84, 0.73, steel);
    beam(batch, p(-half,q-1.9,floor+0.14), p(half,q-1.9,floor+0.14), 0.27, 0.40, steel);
    beam(batch, p(-half,q+1.9,floor+0.14), p(half,q+1.9,floor+0.14), 0.27, 0.40, steel);
  }
  const catwalk = q => [p(half+0.12,q,floor-0.19), p(half+1.21,q,floor-0.19)];
  beam(batch, p(half+0.65,left,floor-0.28), p(half+0.65,right,floor-0.28), 1.18, 0.17, steel);
  railing(batch, [catwalk(left)[0], catwalk(left)[1], catwalk(right)[1], catwalk(right)[0]], steel);
  near.add(p(half+0.5,right,floor), close => {
    verticalLadder(close, close, p, half+0.69, right-0.24, 0.5, floor-0.18);
  });
  return p(0,right-0.44,floor+0.07);
}

function coalAndPeople(batch, near, at, collision, loading) {
  const { galleries, stackers, buildings: { sorter } } = layout;
  for (const [id, spec] of Object.entries(galleries)) {
    const a = portFrame(spec.start,at)(-1.10,0,0);
    const b = id === 'loading' ? loading : portFrame(spec.end,at)(-1.10,0,0);
    const positions = [xz(a), ...(spec.bends ?? []), xz(b)];
    const lengths = positions.map((p,i) => i === 0 ? 0 : Math.hypot(p[0]-positions[i-1][0],p[1]-positions[i-1][1]));
    const total = lengths.reduce((sum,v) => sum + v,0);
    let advance = 0;
    const points = positions.map(([x,z],i) => [x,lerp(a[1],b[1],(advance += lengths[i])/total),z]);
    const warm = id === 'warm';
    coveredGallery(batch, near, at, collision, points, spec, warm);
    if (warm) {
      dockDoor(batch, spec.start, at, spec.width);
      dockDoor(batch, spec.end, at, spec.width);
    }
  }
  const side = frame(sorter.at, sorter.angle, at(...sorter.at));
  const platform = corners((s,q,h) => side(s+4.8,q+sorter.width/2+0.64,h),
    5.10,1.32,sorter.raised+0.12);
  batch.quad(...platform,concrete);
  railing(batch, platform.slice(0,3), steel);
  near.add(side(4.8,0,0), close => {
    const top = side(7.25,sorter.width/2+0.66,sorter.raised+0.11);
    const foot = side(13.5,sorter.width/2+0.66,0);
    foot[1] = at(...xz(foot))+0.14;
    stairFlight(close,foot,top,0.92);
  });
  dockDoor(batch, ['sorter','q+',0.22,0.10], at, 1.48);
  for (const spec of stackers) stockBelt(batch,near,at,spec);
  for (const spec of layout.coalPiles) pile(batch, at, spec);
}

function stockBelt(batch, near, at, { start, end, width }) {
  const a = anchorPoint(start,at), b = anchorPoint(end,at), length = planLength(a,b);
  const p = frame(xz(a),bearing(xz(a),xz(b)),0);
  const point = (s,q,y) => p(s,q,y+lerp(a[1],b[1],s/length));
  truss(batch, lift(a,-0.36), lift(b,-0.36), width+0.09,0.54,steel,3.45,0.094);
  beam(batch, a, b, width,0.14,iron);
  for (const q of [-width/2,width/2]) {
    beam(batch, point(0,q,0.10), point(length,q,0.1), 0.095,0.26,zinc);
  }
  for (const s of [0.34,length-0.33]) {
    pipe(batch,[point(s,-width/2-0.11,0.02),point(s,width/2+0.11,0.02)],0.20,iron,10,true);
  }
  hopperBin(batch, p, length-0.2, 0, b[1]-0.94,b[1]+0.08,1.17,width+0.33,0.74,0.80,steel);
  for (const s of [length*0.39,length*0.79]) {
    const left = point(s,-width/2,-0.59), right = point(s,width/2,-0.59);
    for (const head of [left,right]) footing(batch, head, at, 0.20, steel);
    const foot = [left[0],at(...xz(left))+0.25,left[2]];
    beam(batch, foot, right, 0.09, 0.13, steel);
  }
  near.add(point(length*0.58,0,0), close => {
    for (let s = 1.2; s < length-0.5; s += 1.65) {
      beam(close,point(s,-width/2-0.04,-0.09),point(s,width/2+0.04,-0.09),0.11,0.11,zinc);
    }
    const q = width / 2 + 0.51;
    beam(close,point(length*0.62,q,-0.19),point(length+0.27,q,-0.19),0.88,0.14,steel);
    railing(close,[point(length*0.62,q+0.39,-0.12),point(length+0.27,q+0.39,-0.12)],steel);
  });
}

function railRoutes(at) {
  const { main, storage, third, timberBroad, stationRail } = layout.rail;
  const dump = layout.dump.track, timber = layout.timber.shaftTrack;
  const dumpGround = gradedRailGround(dump, at, 0.051);
  const narrowPlan = track(timber, () => 0);
  const narrowGrade = gradedRailGround(timber, at, 0.045);
  const switchY = dumpGround(...timber[0]) - narrowGrade(...timber[0]);
  const timberGround = (x,z) => narrowGrade(x,z)
    + switchY * (1 - smoothstep(narrowPlan.project([x,z]).s,0,18));
  const timberBroadGround = (x,z) => timberGrade(x,timberPlan.project([x,z]).s,at);
  const switchTo = target => ({ kind:'switch', target });
  const route = (id, points, ground, narrow, start) => ({
    id, points, line: track(points,ground), ground, bank: at, narrow, ends:[start,{kind:'buffer'}],
  });
  const routes = [
    route('main',main,railGround,false,switchTo('station')),
    route('storage',storage,railGround,false,switchTo('main')),
    route('third',third,railGround,false,switchTo('storage')),
    route('timberBroad',timberBroad,timberBroadGround,false,switchTo('station')),
    route('dump',dump,dumpGround,true,{kind:'start'}),
    route('timberNarrow',timber,timberGround,true,switchTo('dump')),
  ];
  const station = { id:'station', points:stationRail, line:track(stationRail,stationLevel), narrow:false };
  return { routes, station };
}

function narrowCar(batch, near, line, center, kind, tip = 0) {
  const p = (s,q,y) => line.point(center+s,q,y);
  const paint = kind === 'engine' ? color('#636e55') : rust;
  const length = kind === 'engine' ? 4.18 : kind === 'timber' ? 3.9 : 2.87;
  const width = kind === 'engine' ? 1.21 : 1.08;
  beam(batch,p(-length/2,0,0.46),p(length/2,0,0.46),width,0.29,iron);
  for (const sign of [-1,1]) {
    const s = sign * (length/2+0.07);
    beam(batch,p(s,0,0.37),p(s+sign*0.23,0,0.37),0.28,0.25,steel);
  }
  if (kind === 'engine') {
    beam(batch,p(-1.99,0,0.94),p(1.94,0,0.94),1.13,0.71,paint);
    beam(batch,p(-1.41,0,1.48),p(-0.19,0,1.48),1.22,1.88,paint);
    beam(batch,p(-1.52,0,2.47),p(-0.08,0,2.47),1.39,0.13,iron);
    for (const q of [-0.62,0.62]) {
      beam(batch,p(-1.23,q,1.94),p(-0.33,q,1.94),0.015,0.62,iron);
      beam(batch,p(-1.19,q*1.025,1.95),p(-0.37,q*1.025,1.95),0.024,0.49,glass);
      beam(batch,p(-2.02,q,0.65),p(1.97,q,0.65),0.031,0.11,color('#b09657'));
    }
    for (const s of [-1.42,-0.18]) {
      beam(batch,p(s, -0.42,1.95),p(s,0.42,1.95),0.03,0.55,glass);
    }
    pipe(batch,[p(1.97,0,1.25),p(2.02,0,1.25)],0.17,sill,10,true);
  } else if (kind === 'timber') {
    const bark = color('#826b4d'), wood = color('#bca078');
    for (const s of [-1.48,1.48]) for (const q of [-0.55,0.55]) {
      beam(batch,p(s,q,0.50),p(s,q,1.52),0.11,0.12,steel);
    }
    for (const [row,num] of [[0,4],[1,3],[2,2]]) for (let i = 0; i < num; i++) {
      const q = (i-(num-1)/2)*0.235, y = 0.71+row*0.196;
      const l = 1.8-0.10*((i+row)%3);
      pipe(batch,[p(-l,q,y),p(l,q,y)],0.125,bark,6);
      for (const side of [-1,1]) pipe(batch,[p(side*l,q,y),p(side*(l+0.024),q,y)],0.124,wood,6,true);
    }
  } else {
    const tilt = (s,q,y) => p(s,q*Math.cos(tip)+(y-0.60)*Math.sin(tip),0.60+(y-0.60)*Math.cos(tip)-q*Math.sin(tip));
    hopperBin(batch, tilt, 0, 0, 0.57,1.43,2.57,1.20,1.73,0.73,paint);
    for (const side of [-1,1]) {
      beam(batch,tilt(-1.29,side*0.60,1.43),tilt(1.29,side*0.60,1.43),0.08,0.10,steel);
    }
    const load = tip ? iron : grit;
    batch.quad(tilt(-1.18,-0.53,tip ? 0.77 : 1.31),tilt(1.18,-0.53,tip ? 0.77 : 1.31),
      tilt(1.18,0.53,tip ? 0.77 : 1.36),tilt(-1.18,0.53,tip ? 0.77 : 1.36),load);
  }
  near.add(p(0,0,0), close => {
    for (const s of [-length*0.29,length*0.29]) {
      beam(close,p(s,-0.48,0.23),p(s,0.48,0.23),0.10,0.10,iron);
      for (const q of [-0.376,0.376]) {
        pipe(close,[p(s,q-0.065,0.231),p(s,q+0.065,0.231)],0.229,iron,10,true);
        pipe(close,[p(s,q,0.23),p(s,q+Math.sign(q)*0.098,0.23)],0.11,zinc,6,true);
      }
    }
  });
}

function contactLine(batch, near, at, route, engineS) {
  const { line, points } = route, height = 3.64;
  const stations = [5.0,...points.slice(1,-1).map(p => line.project(p).s),line.length-3.4];
  const knots = [stations[0]];
  for (let i = 1; i < stations.length; i++) {
    if (stations[i] <= knots.at(-1)) continue;
    const start = knots.at(-1), spans = Math.ceil((stations[i]-start)/18.5);
    for (let j = 1; j <= spans; j++) knots.push(lerp(start,stations[i],j/spans));
  }
  const sag = 0.042;
  for (let i = 0; i < knots.length; i++) {
    const s = knots[i], contact = line.point(s,0,height);
    if (i) wire(batch,line.point(knots[i-1],0,height),contact,sag,0.029);
    if (i !== 0 && i !== knots.length-1 && knots[i+1]-s < 6.6) continue;
    const top = lift(line.point(s,-1.94,height),0.69), anchor = lift(contact,0.34);
    footing(batch,top,at,0.16,steel);
    beam(batch,top,anchor,0.105,0.13,steel);
    beam(batch,lift(top,-0.82),anchor,0.075,0.08,steel);
    beam(batch,anchor,contact,0.055,0.055,rust);
    near.add(top,close => pipe(close,[lift(anchor,-0.05),lift(anchor,-0.14)],0.105,concrete,6,true));
  }
  const bow = engineS - 0.76;
  const j = knots.findIndex(s => s >= bow);
  const t = (bow-knots[j-1])/(knots[j]-knots[j-1]);
  const contact = lift(mixPoint(line.point(knots[j-1],0,height),line.point(knots[j],0,height),t),-4*sag*t*(1-t));
  const p = (s,q,y) => line.point(engineS+s,q,y);
  for (const side of [-1,1]) {
    const head = line.point(bow,side*0.31,contact[1]-line.point(bow)[1]-0.045);
    beam(batch,p(-1.15,side*0.18,2.52),p(-0.16,side*0.22,3.04),0.062,0.057,steel);
    beam(batch,p(-0.16,side*0.22,3.04),head,0.059,0.054,steel);
    beam(batch,head,contact,0.075,0.066,iron);
  }
  return line.point(knots[2],0,height);
}

function trackDeck(batch, { line, narrow }, { at: centre, span }, ground) {
  const { s } = line.project(centre);
  const half = narrow ? 1.23 : 1.84;
  const gauge = narrow ? 0.375 : 0.76;
  const gap = 0.084;
  const boards = [[-half,-gauge-gap],[-gauge+gap,gauge-gap],[gauge+gap,half]];
  const start = s - span/2, end = s + span/2;
  for (let a = start; a < end; a += 0.23) {
    for (const [left,right] of boards) {
      beam(batch,line.point(a,left,-0.054),line.point(a,right,-0.054),0.213,0.073,timber);
    }
  }
  for (const side of [-1,1]) {
    const approach = (station, offset) => {
      const [x,y,z] = line.point(station,side*(half+offset),-0.02);
      if (offset === 0) return [x,y,z];
      const base = ground(x,z)+0.112;
      return [x,lerp(Math.max(y,base),base,offset/3.3),z];
    };
    for (let a = start; a < end; a += 1.1) {
      const b = Math.min(a+1.1,end);
      for (const [left,right] of [[0,1.1],[1.1,2.2],[2.2,3.3]]) {
        batch.quad(approach(a,left),approach(b,left),approach(b,right),approach(a,right),grit);
      }
    }
  }
}

function siding(batch, near, at, routes, station) {
  const byId = new Map(routes.map(r => [r.id,r]));
  drawRailBranches({
    far: (_point, draw) => draw(batch),
    near: ([x,z], draw) => near.add([x,0,z], draw),
  }, routes.map(r => r.ends[0].target==='station'
    ? {...r, ends:[{kind:'start'},r.ends[1]]} : r), [station]);
  minePoints(batch,near,routes,station);
  for (const { line } of routes) railStop(batch, line, line.length-0.31);
  for (const { track: id, at: centre, vehicles, empty } of layout.rail.consists) {
    const { line } = byId.get(id), s = line.project(centre).s;
    const consist = empty ? { vehicles } : { vehicles, cargo:'#343331' };
    train(batch, line, consist, s, 'body');
    near.add(line.point(s), close => train(close, line, consist, s, 'wheels'));
  }
  const dump = byId.get('dump'), d = dump.line, end = d.length;
  const engineS = end - 19.8;
  const feed = contactLine(batch,near,at,dump,engineS);
  narrowCar(batch,near,d,engineS,'engine');
  for (const s of [end-15.9,end-12.5,end-9.15]) narrowCar(batch,near,d,s,'rock');
  narrowCar(batch,near,d,end-3.18,'rock',0.58);
  const tip = (s,q,y) => d.point(end+s,q,y);
  beam(batch,tip(-6,1.23,-0.18),tip(0.25,1.23,-0.18),0.66,0.27,concrete);
  beam(batch,tip(-4.52,0.94,-0.03),tip(-3.22,3.04,-0.88),2.10,0.13,steel);
  railing(batch,[tip(-5.93,1.56,0),tip(-4.31,1.56,0)],steel);
  railing(batch,[tip(-2.54,1.56,0),tip(0.19,1.56,0),tip(0.19,-1.05,0)],steel);
  const wood = byId.get('timberNarrow').line;
  for (const s of [wood.length-10.6,wood.length-15.0,10.2]) narrowCar(batch,near,wood,s,'timber');
  for (const crossing of layout.timber.deckCrossings) {
    trackDeck(batch,byId.get(crossing.track),crossing,at);
  }
  return feed;
}

function pipeRacks(batch, near, at) {
  const supports = new Set();
  for (const [kind,runs] of Object.entries(layout.pipes)) {
    if (kind === 'flue') {
      pipe(batch, runs.map(p => anchorPoint(p,at)),0.79,seam,10);
      continue;
    }
    const sections = kind === 'heat' ? [[-0.10,0.209],[0.28,0.144]] : [[0.19,0.108]];
    for (const run of runs) {
      const points = run.map(p => anchorPoint(p,at));
      for (const [height,radius] of sections) {
        for (let i = 1; i < points.length; i++) {
          const a = lift(points[i-1],height), b = lift(points[i],height);
          pipe(batch,[a,b],radius,seam,8);
          if (i === 1 || i === points.length-1) {
            const end = i === 1 ? a : b, next = i === 1 ? b : a;
            pipe(batch,[end,mixPoint(end,next,0.085/planLength(end,next))],radius+0.075,iron,10,true);
          }
          near.add(mixPoint(a,b,0.5),close => {
            const length = planLength(a,b);
            for (let s = 5.3; s < length-0.36; s += 8.8)
              pipe(close,[mixPoint(a,b,s/length),mixPoint(a,b,(s+0.085)/length)],radius+0.038,rust,7);
          });
        }
      }
      for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i], length = planLength(a,b);
        if (length < 5.2) continue;
        const count = Math.ceil(length/11.7), course = bearing(xz(a),xz(b));
        for (let j = 0; j <= count; j++) {
          if (!j && (i !== 1 || typeof run[0][0] === 'string')) continue;
          if (j === count && i === points.length-1 && typeof run.at(-1)[0] === 'string') continue;
          const point = mixPoint(a,b,j/count), key = xz(point).map(v => Math.round(v/1.8)).join(',');
          if (supports.has(key)) continue;
          supports.add(key);
          const p = frame(xz(point),course,point[1]-0.38);
          const ends = [p(0,-1.04,0),p(0,1.04,0)];
          beam(batch,...ends,0.23,0.24,steel);
          for (const end of ends) footing(batch,end,at,0.18,steel);
          beam(batch,p(0,-0.84,-0.49),p(0,-0.42,0),0.10,0.12,steel);
          beam(batch,p(0,0.84,-0.49),p(0,0.42,0),0.10,0.12,steel);
          beam(batch,p(0,0,-0.06),p(0,0,0.70),0.16,0.14,steel);
        }
      }
      for (const [i, point] of points.entries()) {
        if (typeof run[i][0] === 'string') continue;
        for (const [height,radius] of sections) {
          shell(batch,point[0],point[2],point[1]+height-radius,point[1]+height+radius,radius,radius,seam,8);
        }
      }
    }
  }
}

function airPlant(batch, near, at) {
  const { intake, exhaust, diffusers, cooling } = layout.ventilation;
  const duct = (anchors, width, height) => {
    const points = anchors.map(p => anchorPoint(p,at)), sections = corridorSections(points);
    for (let i = 1; i < sections.length; i++) {
      const a = sections[i-1], b = sections[i], w = width/2, h = height/2;
      batch.quad(a(-w,h),b(-w,h),b(w,h),a(w,h),concrete);
      for (const q of [-w,w]) batch.quad(a(q,-h),b(q,-h),b(q,h),a(q,h),sill);
      const foot = b(0,-h);
      footing(batch,foot,at,0.48,concrete);
    }
  };
  duct(intake,1.68,1.31);
  duct(exhaust,2.05,1.43);
  for (const [origin,end,height] of diffusers) {
    duct([origin,end],1.58,1.27);
    const p = frame(end.slice(0,2),268,at(end[0],end[1]));
    const inlet = corners(p,1.47,1.54,1.22);
    const lip = corners((s,q,y) => p(s+0.62,q,y),2.16,2.48,height);
    const inner = corners((s,q,y) => p(s+0.62,q,y),1.87,2.19,height-0.04);
    for (let i = 0; i < inlet.length; i++) {
      const j = (i+1)%inlet.length;
      batch.quad(inlet[i],inlet[j],lip[j],lip[i],zinc);
      batch.quad(lip[i],lip[j],inner[j],inner[i],sill);
    }
    batch.quad(...inner.map(p => lift(p,-0.58)),iron);
    near.add(p(0,0,0),close => {
      for (let q = -0.98; q <= 0.99; q += 0.29)
        beam(close,p(-0.40,q,height-0.18),p(1.60,q,height-0.18),0.062,0.09,iron);
      verticalLadder(close,close,p,-0.80,0.99,0.25,height-0.28);
    });
  }
  const p = portFrame(['heater','q+',0.33,2.27],at);
  for (const offset of [-1.0,1.0]) {
    beam(batch,p(0.080,offset-0.78,0.38),p(0.080,offset+0.78,0.38),0.15,1.53,iron);
    for (let y = -0.24; y < 1.05; y += 0.18) {
      beam(batch,p(0.162,offset-0.71,y),p(0.162,offset+0.71,y),0.115,0.056,zinc);
    }
  }
  // Position this basin between the pipe bents and the compressor house.
  // The water clears the uphill bank. The foot reaches the downhill bank.
  const pool = frame(cooling.at,cooling.angle,at(...cooling.at)+cooling.lift);
  const [l,w] = cooling.size, rim = corners(pool,l,w,-0.215);
  for (let i = 0; i < rim.length; i++) beam(batch,rim[i],rim[(i+1)%rim.length],0.27,1.99,concrete);
  batch.quad(...corners(pool,l-0.21,w-0.21,0.46),color('#526b6a'));
  const p0 = anchorPoint(cooling.from_,at);
  const join = pool(-2.1,-w/2,1.11);
  for (const s of [0,0.35]) pipe(batch,[lift(p0,s),lift(join,s),pool(-2.1,0.12,1.11+s)],0.105,steel,8);
  for (const s of [-4.4,0,4.4]) {
    pipe(batch,[pool(s,-w/2,0.98),pool(s,w/2,0.98)],0.063,steel,6);
    for (const q of [-2,0,2]) shell(batch,pool(s,q,0)[0],pool(s,q,0)[2],pool(s,q,1.03)[1],pool(s,q,1.20)[1],
      0.11,0.058,sill,6);
  }
}

function powerYard(batch, near, at, feed) {
  const { yard, transformers, incoming, outgoing } = layout.power;
  yardFence(batch,at,{ points:[...yard,yard[0]], height:1.7,panel:3.15 });
  const units = transformers.map(position => transformer(batch, at, position, 22));
  const bus = units[0], poles = new Map();
  for (const [i, run] of [incoming,...outgoing].entries()) {
    let prior;
    for (const [j, anchor] of run.entries()) {
      const p = anchorPoint(anchor,at), [x,y,z] = p, key = `${x},${z}`;
      const first = j===0, last = j===run.length-1;
      let pins;
      let pole = false;
      if (typeof anchor[0] === 'string') {
        const end = portFrame(anchor,at);
        pins = [-0.55,0,0.55].map(q => end(0.19,q,0));
        beam(batch,...[pins[0],pins[2]],0.17,0.16,steel);
      } else if ((i === 0 && last) || (i === 1 && first)) {
        pins = [-1.47,0,1.47].map(s => bus(s,-0.45,5.65));
      } else if (poles.has(key)) {
        pins = poles.get(key);
      } else {
        const next = anchorPoint(run[last ? j-1 : j+1],at);
        const post = frame([x,z],bearing(xz(p),xz(next)),y);
        shell(batch,x,z,at(x,z)-0.2,y+0.21,i===0 ? 0.22 : 0.18,0.105,timber,7);
        beam(batch,post(0,-1.29,-0.18),post(0,1.29,-0.18),0.20,0.21,steel);
        pins=[-1.02,0,1.02].map(q => post(0,q,0.18));
        poles.set(key,pins);
        pole=true;
      }
      if (pole || typeof anchor[0] === 'string') {
        near.add(p,close => {
          for (const [x,y,z] of pins) shell(close,x,z,y-0.28,y+0.05,0.12,0.085,sill,7);
        });
      }
      if (prior) for (let k = 0; k < pins.length; k++)
        wire(batch,prior[k],pins[k],i===0 ? 0.62 : 0.37,i===0 ? 0.037 : 0.026);
      if (last && i===outgoing.length) wire(batch,pins[1],feed,0.12,0.039);
      prior = pins;
    }
  }
  const receiver = portFrame(['substation','s+',0.57,3.05],at);
  const a = bus(-1.47,-0.45,5.65), b = receiver(0.09,0,0.04);
  wire(batch,a,b,0.14,0.04);
  for (const [i, unit] of units.entries()) {
    if (!i) continue;
    wire(batch,bus(1.47,-0.45,5.65),unit(1.47,-0.45,5.65),0.12,0.039);
  }
}


// The two end-wall panels were traced from a small, oblique photograph.
// Interpolate the boundaries of the ochre and charcoal shapes between
// adjacent samples, instead of enlarging each sample into a square tile.
function panelContours(batch, point, rows, paints) {
  const w=rows[0].length, h=rows.length;
  const sample=(i,j)=>Number(rows[j]?.[i]??0);
  const field=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>[
    (i+.5)/w,(j+.5)/h,.76*sample(i,j)+.06*(sample(i-1,j)+sample(i+1,j)+sample(i,j-1)+sample(i,j+1)),
  ]));
  const level=(vertices,z,sign)=>{
    const polygon=[];
    for(let i=0;i<vertices.length;i++) {
      const a=vertices[i],b=vertices[(i+1)%vertices.length];
      if((a[2]-z)*sign>=0)polygon.push(a);
      if((a[2]-z)*(b[2]-z)<0)polygon.push(mixPoint(a,b,(z-a[2])/(b[2]-a[2])));
    }
    return polygon;
  };
  const triangle=(a,b,c)=>{
    const low=Math.max(1,Math.round(Math.min(a[2],b[2],c[2])));
    const high=Math.round(Math.max(a[2],b[2],c[2]));
    for(let k=low;k<=high;k++) {
      const region=level(level([a,b,c],k-.5,1),k+.5,-1).map(([x,y])=>point(x,y,.15));
      for(let i=2;i<region.length;i++)batch.face(region[0],region[i-1],region[i],paints[k]);
    }
  };
  for(let j=1;j<h;j++)for(let i=1;i<w;i++) {
    const a=field[j-1][i-1], b=field[j-1][i], c=field[j][i], d=field[j][i-1];
    if(Math.abs(a[2]-c[2])<Math.abs(b[2]-d[2])) {
      triangle(a,b,c); triangle(a,c,d);
    } else {
      triangle(a,b,d); triangle(b,c,d);
    }
  }
}

function bathFront(batch, near, at) {
  const { at: centre, angle, length, width } = layout.buildings.bath;
  const p = frame(centre, angle, at(...centre));
  const paints = ['#2a241e','#443628','#624d33','#97754c','#c19b66'].map(color);
  const panelWidth = 2.6, panelHeight = 4.35, panelBottom = 1.38;
  for (const { across, rows } of layout.bathPanels) {
    const point = (x, y, offset) => p(-length/2-offset,
      across + panelWidth*(x-0.5), panelBottom + panelHeight*(1-y));
    batch.quad(point(0,0,0.14), point(1,0,0.14), point(1,1,0.14), point(0,1,0.14), paints[0]);
    near.add(point(.5,.5,.15), close => panelContours(close,point,rows,paints));
  }

  const position = xz(p(-length/2+.8, width/2+3.5, 0));
  const [x,z] = position, ground = at(x,z);
  pipe(batch, [[x,ground,z],[x,ground+9.25,z]], 0.069, steel, 8, true);
  const post = (s, q) => {
    const [u,v] = xz(p(s,q,0));
    return [u,at(u,v)+0.17,v];
  };
  railing(batch, [
    post(-length/2-.25,width/2+3.55),
    post(-length/2+1.0,width/2+3.55),
    post(-length/2+2.55,width/2+3.55),
  ], steel);
}

function serviceYard(batch, near, at, collision) {
  bathFront(batch, near, at);
  historicCourtyard(batch,near,at,collision);
  const c = layout.stack;
  chimney(batch, c, at(c.x,c.z));
  for (const points of layout.fences) yardFence(batch, at, { points, height: 2.12, panel: 4.1 });
  yardGate(batch, at, { span: layout.gate, height:2.13, open: Math.PI/2 });
  pitGate(batch,near,at,collision);
  for (const span of layout.serviceGates) {
    yardGate(batch, at, { span, height:2.04, open: Math.PI/2 });
  }
  for (const [x,z,angle] of layout.lamps) {
    const y = at(x,z), p = frame([x,z], radToDeg(angle), y);
    shell(batch, x,z,y-0.09,y+5.68,0.105,0.059,steel,7);
    const end = p(1.18,0,6.02);
    pipe(batch, [p(0,0,5.58), p(0.52,0,6.12), end], 0.046, steel, 5);
    shell(batch, end[0],end[2],end[1]-0.19,end[1]+0.02,0.23,0.07,seam,10);
    disc(batch, end[0],end[2],end[1]-0.195,0.17,concrete,10);
  }
  for (const { at: centre, angle, ...options } of layout.vehicles) {
    addParkedVehicle(batch, near, at, centre, angle, 'gaz51', options);
  }
}

function yardDetails(near, at) {
  const timber = color('#79674e');
  const verge = [color('#787c4c'), color('#8b8650'), color('#716c49')];
  const hoist = layout.buildings.hoist, apron = frame(hoist.at, hoist.angle, 0);
  near.add(apron(0,10,0), close => {
    for (const [s,q,angle,r] of [[13,-3,33,0.83],[14,-6,52,0.67],[12.7,-1,24,0.54]]) {
      const [x,z] = xz(apron(s,q,0));
      const p = frame([x,z], angle, at(x,z) + r);
      pipe(close, [p(-0.42,0,0),p(0.42,0,0)], r * 0.73, iron, 16, true);
      for (const s of [-0.43,0.43]) {
        pipe(close, [p(s-0.062,0,0),p(s+0.062,0,0)], r, timber, 16, true);
        pipe(close, [p(s-0.085,0,0),p(s+0.085,0,0)], r * 0.17, seam, 10, true);
      }
    }
    for (let i = 0; i < 180; i++) {
      const [x,z] = xz(apron(35 * (noise(i,1) - 0.5), 7.7 + 5.2 * noise(i,2), 0));
      const y = at(x,z) + 0.022, h = 0.16 + noise(i,3) * 0.29, shade = verge[i % 3];
      close.face([x-0.075,y,z],[x+0.073,y,z],[x+0.17,y+h,z+0.055],shade);
      close.face([x,y,z-0.08],[x,y,z+0.077],[x-0.075,y+h*0.88,z-0.17],shade);
    }
  });
  const shards = [color('#59544e'), color('#484742'), color('#66615a')];
  const edge = layout.dump.plateau.slice(4,8);
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1], b = edge[i], p = frame(a, bearing(a,b), 0);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    near.add(p(length/2,-5,0), close => {
      for (let j = 0; j < Math.ceil(length) * 4; j++) {
        const [x, , z] = p(noise(j,i+7)*length, -16.7 * noise(j,8), 0);
        const r = 0.17 + 0.51 * noise(j,9), shade = shards[j % 3];
        const base = [[x-r,z-r*0.55],[x+r*0.7,z-r*0.76],[x+r*0.31,z+r]].map(([u,v]) => [u,at(u,v)+0.018,v]);
        const tip = [x-r*0.13,at(x,z)+r*0.53,z+r*0.19];
        for (let k = 0; k < 3; k++) close.face(base[k],base[(k+1)%3],tip,shade);
      }
    });
  }
}

export function skalnyMineMesh(ground, scene, { Triangles, collision }) {
  const at = ground.heightAt, group = new THREE.Group();
  group.name = 'Шахта «Скальная», 1965';
  scene.add(group);
  const worksMaterial = workshopFinish();
  const near = hallDetails(Triangles, group, worksMaterial, 'Скальная · детали до 350 м');
  const surfaces = new Triangles();
  const add = (name, draw, shadows = true) => {
    const batch = new Triangles();
    draw(batch);
    const mesh = batch.mesh(worksMaterial);
    mesh.name = name;
    mesh.castShadow = shadows;
    group.add(mesh);
  };
  const { routes, station } = railRoutes(at);
  let feed;
  add('Стволы, подъёмные и кирпичные корпуса', batch => {
    buildings(batch, near, at, collision);
    mainHeadframe(batch, near, at, layout.headframes.main, layout.buildings.hoist);
    const hoist = auxiliaryHoistGeometry(at);
    auxiliaryHeadframe(batch,near,at,hoist);
    auxiliaryHoist(batch,near,hoist);
  });
  add('Путевой двор и подвижной состав', batch => {
    feed = siding(batch, near, at, routes, station);
    stationWorks(batch,near,collision);
    crossingHut(batch,near,at,collision);
  });
  add('Конвейеры, погрузка и тёплый переход', batch => {
    const loading = loadingHoppers(batch, near, at, collision, routes);
    coalAndPeople(batch, near, at, collision, loading);
  });
  add('Воздух, тепло и электроснабжение', batch => {
    airPlant(batch, near, at);
    pipeRacks(batch, near, at);
    powerYard(batch, near, at, feed);
  });
  add('Лесосклад, котельная и ограда', batch => {
    serviceYard(batch, near, at, collision);
    const { crane, stacks } = layout.timber;
    gantryCrane(batch, surfaces, near, at, { ...crane, color:'#535b50' });
    const aux = layout.auxCrane, p = frame(aux.at, aux.angle, 0);
    const rails = [-aux.span / 2, aux.span / 2].map(s => [xz(p(s,0,0)), xz(p(s,aux.run,0))]);
    gantryCrane(batch, surfaces, near, at, { ...aux, rails, color:'#535b50' });
    for (const spec of stacks) {
      const [x,z] = spec.at, p = frame(spec.at, spec.angle, at(x,z));
      const row = (spec.rows - 1) * 6 / 2;
      for (let q = -row; q <= row; q += 6) {
        for (let i = 0; i < spec.bays; i++) {
          const s = (i - (spec.bays-1)/2) * 8.5;
          const [a, , b] = p(s,q,0), sub = frame([a,b], spec.angle, at(a,b));
          beam(batch, sub(-2.35,0,0.55), sub(2.35,0,0.55), 1.58, 0.91, grit);
        }
      }
      near.add([x,0,z], close => logYard(close, at, spec));
    }
  });
  add('Надшахтный двор, крепёжный лес и породный отвал', batch => {
    mineYard(batch, surfaces, near, at, collision, routes);
  });
  for (const spec of layout.roads) mineRoad(surfaces,at,spec);
  const apron = surfaces.mesh(worksMaterial);
  apron.name = 'Проезды из шлака и щебня';
  group.add(apron);
  yardDetails(near, at);
  return near.update;
}
