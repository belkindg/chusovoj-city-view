import * as THREE from 'three';
import { beam, pipe, railing, shell, truss, walkway } from './plant.js';
import { detailedHall, hallDetails, renderHallFootprint } from './plant_halls.js';
import { laidTrack, track, train } from './plant_shops.js';
import { gradedRailGround } from './plant_site.js';
import { addParkedVehicle, addVehicle, drawVehicle, groundedVehicleFrame, vehicleFrame } from './vehicles.js';
import layout from './earthworks.json';
import routes from './quarry_routes.json';
import faces from './quarry_faces.json';

export const earthworkBuildingIds = new Set(layout.replacedBuildings);

const color = value => new THREE.Color(value);
const steel = color('#797c72');
const rust = color('#594b41');
const concrete = color('#a9a194');
const limestone = color('#cfbf9e');
const slag = color('#534b42');
const rubber = color('#252624');
const cream = color('#cfc1a5');
const orange = color('#cb7731');
const red = color('#964c3c');
const white = color('#deded5');
const gravelLift = 0.11;
const up = (p, height) => [p[0], p[1] + height, p[2]];
const mix = (a, b, u) => a.map((v, i) => THREE.MathUtils.lerp(v, b[i], u));

const { clamp, lerp } = THREE.MathUtils;
const smooth = t => t * t * (3 - 2 * t);
const xy = ([x, , z]) => [x, z];
const envelope = (points, margin = 0) => [Math.min(...points.map(p => p[0])) - margin,
  Math.min(...points.map(p => p[1])) - margin, Math.max(...points.map(p => p[0])) + margin,
  Math.max(...points.map(p => p[1])) + margin];

export function crossingIndex(size = 18) {
  const cells = new Map();
  const each = ([left, top, right, bottom], add) => {
    for (let j = Math.floor(top / size); j <= Math.floor(bottom / size); j++) {
      for (let i = Math.floor(left / size); i <= Math.floor(right / size); i++) add(`${i}:${j}`);
    }
  };
  return {
    add(item, extent) {
      each(extent, key => {
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(item);
      });
    },
    at(x, z) { return cells.get(`${Math.floor(x / size)}:${Math.floor(z / size)}`) ?? []; },
    in(extent) {
      const items = new Set();
      each(extent, key => { for (const item of cells.get(key) ?? []) items.add(item); });
      return items;
    },
  };
}

function profileCurve(stops, s) {
  const end = stops.findIndex(stop => stop.s >= s);
  if (end === 0) return stops[0].y;
  if (end < 0) return stops.at(-1).y;
  const from = stops[end - 1], to = stops[end], run = to.s - from.s;
  const ease = Math.min(run * 0.19, 6), step = clamp(s - from.s, 0, run);
  const distance = step < ease ? step ** 2 / (2 * ease) : step > run - ease
    ? run - ease - (run - step) ** 2 / (2 * ease) : step - ease / 2;
  return lerp(from.y, to.y, distance / (run - ease));
}

function segmentGrade(run, rise) {
  return Math.abs(rise) / Math.max(0.001, run - Math.min(run * 0.19, 6));
}

function surfacePoint(triangle, x, z) {
  const [a, b, c] = triangle;
  const determinant = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (Math.abs(determinant) < 1e-9) return undefined;
  const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / determinant;
  const v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / determinant;
  if (u < -1e-7 || v < -1e-7 || u + v > 1.0000001) return undefined;
  return a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v;
}

export function crossingRoadProfile(road, ground) {
  const { points, width, crossings, kind, lift } = road;
  const axis = track(points, ground), half = width / 2;
  const shoulder = kind === 'path' ? 0.32 : 0.57;
  const limit = kind === 'dirt' || kind === 'path' ? 0.10 : 0.08;
  const stops = crossings.map(spec => ({ ...spec, s: axis.project(xy(spec.at)).s, y: spec.at[1] + 0.004 }))
    .sort((a, b) => a.s - b.s);
  const base = s => { const p = xy(axis.point(s)); return ground(...p) + lift; };
  const ranges = [];
  const tie = (stop, side) => {
    const available = side < 0 ? stop.s : axis.length - stop.s;
    const maximum = Math.min(available, 150);
    const minimum = Math.min(maximum, 46);
    let run = minimum;
    while (run < maximum && segmentGrade(run, base(stop.s + side * run) - stop.y) > limit * 0.94) {
      run = Math.min(maximum, run + 5);
    }
    if (segmentGrade(run, base(stop.s + side * run) - stop.y) <= limit * 0.94) {
      const s = stop.s + side * run;
      return { s, y: base(s), trimmed: 0 };
    }
    const s = stop.s + side * minimum, gradeRoom = (minimum - Math.min(minimum * 0.19, 6)) * limit * 0.92;
    const y = clamp(base(s), stop.y - gradeRoom, stop.y + gradeRoom);
    return { s, y, trimmed: Math.abs(y - base(s)) };
  };
  for (const stop of stops) {
    const start = tie(stop, -1), end = tie(stop, 1), last = ranges.at(-1);
    if (last && start.s <= last.end.s) {
      last.stops.push(stop);
      if (end.s > last.end.s) last.end = end;
    } else ranges.push({ start, end, stops: [stop] });
  }
  const vertices = [0];
  for (let i = 1; i < points.length; i++) {
    vertices.push(vertices.at(-1) + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const tangent = s => {
    const a = axis.point(Math.max(0, s - 0.04)), b = axis.point(Math.min(axis.length, s + 0.04));
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    return [(b[0] - a[0]) / length, (b[2] - a[2]) / length];
  };
  const offset = (s, q) => {
    const [x, , z] = axis.point(s), [u, v] = tangent(s);
    return [x - v * q, z + u * q];
  };
  const sections = ranges.map(({ start, end, stops }) => {
    const from = start.s, to = end.s;
    const knots = [start, ...stops, end].filter((node, i, all) =>
      node.at || (!all[i - 1]?.at || node.s - all[i - 1].s > 0.001)
      && (!all[i + 1]?.at || all[i + 1].s - node.s > 0.001));
    const step = Math.max(1, Math.ceil((to - from) / 1.35));
    const stations = [from, to, ...vertices.filter(s => from < s && s < to), ...stops.map(stop => stop.s),
      ...Array.from({ length: step - 1 }, (_, i) => lerp(from, to, (i + 1) / step))]
      .sort((a, b) => a - b).filter((s, i, all) => !i || s - all[i - 1] > 0.00001);
    const centre = s => profileCurve(knots, s);
    const pointAt = (s, q) => {
      const [x, z] = offset(s, q);
      let bank = 0, weight = 0;
      for (const stop of stops) {
        const distance = Math.abs(s - stop.s), span = stop.span ?? 6;
        if (distance >= span) continue;
        const w = smooth(1 - distance / span);
        if (w > weight) {
          const [cx, cz] = offset(s, 0);
          bank = (stop.alongGrade ?? 0) * ((x - cx) * stop.rail[0] + (z - cz) * stop.rail[1]) * w;
          weight = w;
        }
      }
      const margin = Math.max(0, Math.abs(q) - half);
      return [x, centre(s) + bank - margin * 0.04, z];
    };
    const surface = stations.map(s => [-half - shoulder, -half, 0, half, half + shoulder].map(q => pointAt(s, q)));
    const faces = crossingIndex(5);
    for (let i = 1; i < surface.length; i++) {
      for (let j = 1; j < surface[i].length; j++) {
        const a = surface[i - 1][j - 1], b = surface[i - 1][j], c = surface[i][j], d = surface[i][j - 1];
        for (const triangle of [[a, b, c], [a, c, d]]) faces.add(triangle, envelope(triangle.map(xy)));
      }
    }
    const heightAt = (x, z) => {
      for (const triangle of faces.at(x, z)) {
        const y = surfacePoint(triangle, x, z);
        if (y !== undefined) return y;
      }
      return undefined;
    };
    const centreline = stations.map(s => offset(s, 0));
    const local = track(centreline, ground);
    const maxRise = Math.max(...stations.map(s => Math.abs(base(s) - centre(s))));
    const batter = Math.max(3.6, 2.7 * maxRise + 1.5), platform = half + shoulder + 2.45;
    const rings = [from, ...vertices.filter(s => from < s && s < to), to].map(s =>
      [offset(s, -half - shoulder), offset(s, half + shoulder)]);
    const masks = rings.slice(1).map(([left, right], i) => [rings[i][0], left, right, rings[i][1]]);
    return { from, to, stations, surface, stops, pointAt, tangent, heightAt, masks,
      bounds: envelope(centreline, platform + batter),
      gradeGround(x, z, natural) {
        const { s, distance } = local.project([x, z]);
        if (distance >= platform + batter) return null;
        const run = from + s;
        const lateral = 1 - smooth(clamp((distance - platform) / batter, 0, 1));
        const endFade = smooth(Math.min(1, s / 5, (local.length - s) / 5));
        const blendAt = s < local.length / 2 ? start : end;
        const blendDistance = s < local.length / 2 ? s : local.length - s;
        const blend = blendAt.trimmed > 0.001 ? 1 - endFade : 0;
        const capFade = 1 - smooth(clamp((distance - half - shoulder) / (2.9 + 2.7 * blendAt.trimmed), 0, 1));
        const weight = lateral * endFade + capFade * blend;
        if (weight <= 0) return null;
        const bed = (heightAt(x, z) ?? centre(run)) - lerp(lift, Math.max(lift, 0.10) + 0.09, endFade);
        return { y: lerp(natural, bed, weight), weight, distance: distance / platform + (blendDistance < 0.001 ? 0.1 : 0) };
      },
    };
  });
  return { ...road, half, shoulder, axis, sections };
}

function cutPlane(polygon, distance) {
  const inside = [], outside = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i], b = polygon[(i + 1) % polygon.length], l = distance(a), r = distance(b);
    (l >= 0 ? inside : outside).push(a);
    if ((l >= 0) !== (r >= 0)) {
      const middle = mix(a, b, l / (l - r));
      inside.push(middle);
      outside.push(middle);
    }
  }
  return [inside, outside];
}

export function outsideCrossingMasks(triangle, masks) {
  let remaining = [triangle];
  for (const ring of masks) {
    const next = [];
    const planes = ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length];
      return p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    });
    for (let polygon of remaining) {
      if (planes.some(plane => polygon.every(p => plane(p) <= 0))) {
        next.push(polygon);
        continue;
      }
      for (const plane of planes) {
        if (polygon.length < 3) break;
        const [interior, exterior] = cutPlane(polygon, plane);
        if (exterior.length >= 3) next.push(exterior);
        polygon = interior;
      }
    }
    remaining = next;
    if (!remaining.length) break;
  }
  return remaining;
}

export function crossingPavingMasks(profiles, omitted = []) {
  const index = crossingIndex(12);
  for (const ring of [...profiles.flatMap(road => road.sections.flatMap(section => section.masks)), ...omitted]) {
    index.add(ring, envelope(ring));
  }
  return index;
}

const crossingColors = {
  asphalt: color('#636767'), concrete: color('#a5a399'), dirt: color('#a69e8a'),
  path: color('#b9ab90'), shoulder: color('#958571'), rubber: color('#484846'),
  seams: color('#575450'), wood: color('#85745f'), channels: color('#524d44'),
};

export function drawCrossingRoad(batch, road, section, deckBatch = batch) {
  const { surface, stops } = section;
  let row, strip, activeStop, flangeway;
  const emit = (target, poly, fill) => {
    for (let i = 2; i < poly.length; i++) {
      const triangle = [poly[0], poly[i - 1], poly[i]];
      if (Math.abs((triangle[1][0] - triangle[0][0]) * (triangle[2][2] - triangle[0][2])
        - (triangle[1][2] - triangle[0][2]) * (triangle[2][0] - triangle[0][0])) < 1e-7) continue;
      target.face(...triangle, fill, triangle.map(([x, , z]) => [x / 3.6, z / 3.6]));
      road.finish?.(target, triangle, road, section, row, strip, activeStop, flangeway);
    }
  };
  for (let i = 1; i < surface.length; i++) {
    for (let j = 1; j < surface[i].length; j++) {
      const a = surface[i - 1][j - 1], b = surface[i - 1][j], c = surface[i][j], d = surface[i][j - 1];
      row=i; strip=j;
      const fill = j === 1 || j === surface[i].length - 1 ? crossingColors.shoulder : road.tint ?? crossingColors[road.kind];
      for (const triangle of [[a, b, c], [a, c, d]]) {
        let base = [triangle];
        for (const stop of stops) {
          if (Math.abs(section.stations[i] - stop.s) > (stop.span ?? 6) + 3) continue;
          const [x, , z] = stop.at, [u, v] = stop.rail, gauge = stop.gauge ?? 0.801;
          const q = p => (p[2] - z) * u - (p[0] - x) * v;
          const edges = [-2.12, -gauge - 0.112, -gauge + 0.097, gauge - 0.097, gauge + 0.112, 2.12];
          const parts = [];
          for (const poly of base) {
            const [inlet, low] = cutPlane(poly, p => q(p) - edges[0]);
            if (low.length >= 3) parts.push(low);
            let tail = inlet;
            for (let edge = 1; edge < edges.length && tail.length >= 3; edge++) {
              const [head, board] = cutPlane(tail, p => q(p) - edges[edge]);
              const wooden = stop.wood ?? road.kind === 'path';
              const channel = edge === 2 || edge === 4;
              const shade = channel ? crossingColors.channels : wooden ? crossingColors.wood
                : edge === 3 ? crossingColors.rubber : crossingColors.seams;
              activeStop=stop; flangeway=channel;
              emit(deckBatch, channel ? board.map(p => up(p, -0.065)) : board, shade);
              tail = head;
            }
            if (tail.length >= 3) parts.push(tail);
          }
          base = parts;
        }
        activeStop=null; flangeway=false;
        for (const poly of base) emit(batch, poly, fill);
      }
    }
  }
}

function point(ground, [x, z, height = 0]) {
  return [x, ground(x, z) + height, z];
}

function local([x, y, z], heading) {
  const angle = THREE.MathUtils.degToRad(heading);
  const ux = Math.sin(angle), uz = -Math.cos(angle);
  return (s, q, h) => [x + s * ux - q * uz, y + h, z + s * uz + q * ux];
}

function box(batch, p, length, width, height, fill) {
  beam(batch, [p[0] - length / 2, p[1] + height / 2, p[2]],
    [p[0] + length / 2, p[1] + height / 2, p[2]], width, height, fill);
}

function gravelYard(batch, ground, ring) {
  const boundary = ring.map(([x, z]) => new THREE.Vector2(x, z));
  const subdivide = (a, b, c, depth) => {
    if (!depth) {
      const fill = limestone.clone().multiplyScalar(0.88 + 0.07 * Math.sin(a.x * 1.9 + c.y * 3.1));
      batch.face(...[a, b, c].map(p => point(ground, [p.x, p.y, gravelLift])), fill);
      return;
    }
    const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
    subdivide(a, ab, ca, depth - 1);
    subdivide(ab, b, bc, depth - 1);
    subdivide(ca, bc, c, depth - 1);
    subdivide(ab, bc, ca, depth - 1);
  };
  for (const face of THREE.ShapeUtils.triangulateShape(boundary, [])) {
    subdivide(...face.map(i => boundary[i]), 5);
  }
}

function rockPile(batch, ground, [x, z, a, b, height], fill) {
  const rings = [1, 0.63, 0.23].map((radius, level) => Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6;
    const edge = radius * (1 + 0.16 * Math.sin(i * 13 + x * 0.14 + level));
    const px = x + a * edge * Math.cos(angle), pz = z + b * edge * Math.sin(angle);
    const y = level ? ground(x, z) + height * (level === 1 ? 0.52 : 0.91) : ground(px, pz) - 0.16;
    return [px, y, pz];
  }));
  const top = [x + a * 0.13, ground(x, z) + height, z + b * 0.2];
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12;
    const shade = fill.clone().multiplyScalar(0.78 + (i % 5) * 0.078);
    batch.quad(rings[0][i], rings[0][j], rings[1][j], rings[1][i], shade);
    batch.quad(rings[1][i], rings[1][j], rings[2][j], rings[2][i], shade);
    batch.face(rings[2][i], rings[2][j], top, shade);
  }
}

function brokenLimestone(batch, ground, areas, route) {
  const tones = ['#d0bc94','#beac8d','#cbbb9d','#a79371','#ded1b5','#a39988'].map(color);
  let seed = 20471;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (const [x0, z0, rx, rz, size, count] of areas) {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, spread = Math.sqrt(random());
      const x = x0 + rx * spread * Math.cos(angle), z = z0 + rz * spread * Math.sin(angle);
      if (route.project([x,z]).distance < 9.5) continue;
      const span = size * (0.14 + random() ** 2 * 1.12);
      const h = span * (0.30 + random() * 0.65), y = ground(x,z);
      const turn = random() * Math.PI, rim = [], shoulder = [];
      for (let k = 0; k < 5; k++) {
        const t = turn + k / 5 * Math.PI * 2, r = span * (0.66 + random() * 0.45);
        const u = Math.cos(t) * r, v = Math.sin(t) * r * 0.69;
        rim.push([x + u, Math.min(y - h * 0.16, ground(x + u,z + v) - 0.05), z + v]);
        shoulder.push([x + u * 0.69, y + h * (0.48 + random() * 0.30), z + v * 0.73]);
      }
      const top = [x + span * 0.18,y + h,z - span * 0.15];
      for (let k = 0; k < 5; k++) {
        const j = (k + 1) % 5;
        batch.quad(rim[k],rim[j],shoulder[j],shoulder[k],tones[(i + k * 3) % tones.length]);
        batch.face(shoulder[k],shoulder[j],top,tones[(i + k + 1) % tones.length]);
      }
    }
  }
}

function limestoneFaces(batch, ground, route) {
  const layers = ['#a48d6f','#c5b08c','#b29f84','#d3c0a1','#ab957a','#c6b79d'].map(color);
  const bands = [0,0.24,0.33,0.53,0.71,0.79,1];
  for (let z = -3400; z < -2965; z += 5.2) for (let x = 120; x < 590; x += 5.2) {
    const phase = Math.sin(x * 0.143 + z * 0.218);
    const px = x + phase * 1.24, pz = z - phase * 1.45, step = 2.55;
    const dx = ground(px + step,pz) - ground(px - step,pz);
    const dz = ground(px,pz + step) - ground(px,pz - step);
    const steepness = Math.hypot(dx,dz);
    if (steepness < 4.13 || route.project([px,pz]).distance < 13) continue;
    const nx = dx / steepness, nz = dz / steepness;
    const sample = (s, q) => [px + nx * s - nz * q, pz + nz * s + nx * q];
    const head = ground(...sample(2.57,0)), toe = ground(...sample(-2.58,0));
    if (head - toe < 3.45) continue;
    const width = 1.07 + (phase + 1) * 0.49;
    const section = bands.map((t,i) => {
      const s = THREE.MathUtils.lerp(-2.49,0.91,t) - Math.sin(i * 3.26 + phase) * 0.46;
      const projections = [-width, -0.15 * phase, width * 0.93];
      return projections.map((q,k) => {
        const [x,z] = sample(s - (k === 1 ? 0.61 : 0), q);
        return [x, THREE.MathUtils.lerp(toe - 0.16,head + 0.44,t) + phase * (k - 1) * 0.37, z];
      });
    });
    for (let i = 1; i < section.length; i++) {
      const a = section[i - 1], b = section[i], tone = (i + Math.floor((phase + 1) * 2)) % layers.length;
      batch.quad(a[0],a[1],b[1],b[0],layers[tone]);
      batch.quad(a[1],a[2],b[2],b[1],layers[(tone + 2) % layers.length]);
    }
    const high = section.at(-1);
    const cap = q => point(ground, [...sample(3.2,q),0.12]);
    batch.quad(high[0],high[1],cap(0),cap(-width),layers[3]);
    batch.quad(high[1],high[2],cap(width*0.93),cap(0),layers[2]);
  }
}

// Each digitised bench is broken into short sections. Anchor their edges
// inside the terrain so a pinched or eroded face cannot float over a ramp.
function outcrops(batch, ground, lines, stone) {
  const beds = (stone ? ['#b6aa99','#c6bdaf','#a89d90','#d0bfa7','#b6a898','#cabfb0'] :
    ['#9d8e7b','#ab9c89','#908372','#b2a189','#968877','#ab9980']).map(color);
  let seed=9217;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const line of lines){
    let prev=null;
    for(let i=0;i<line.length*2-1;++i){
      const a=line[i>>1], b=line[(i+1)>>1], u=i%2?.29+.42*random():0;
      const x=a[0]+(b[0]-a[0])*u, z=a[1]+(b[1]-a[1])*u;
      if(!stone&&x<3430&&z<2735){prev=null;continue;}
      const dx=ground(x+2.65,z)-ground(x-2.65,z),dz=ground(x,z+2.65)-ground(x,z-2.65);
      const run=Math.hypot(dx,dz);
      if(run<2.75){prev=null;continue;}
      const nx=dx/run,nz=dz/run;
      const strength=(i===0||i===line.length*2-2||!prev)?0:Math.pow(random(),.65);
      const point=(dist,height)=>{
        const X=x+nx*dist,Z=z+nz*dist;
        return [X,ground(X,Z)+height*strength-.14,Z];
      };
      const section=[
        point(-4.1,0),
        point(-3.7+random()*1.55,.62+random()*.91),
        point(-1.88+random()*1.38,1.17+random()*1.2),
        point(-.26+random()*1.01,.61+random()*1.05),
        point(1.01+random()*1.29,.82+random()*.87),
        point(3.27,0)
      ];
      if(prev){
        for(let j=1;j<section.length;++j){
          const mid=(j+Math.floor(6*random()))%6;
          batch.face(prev[j-1],section[j-1],prev[j],beds[mid]);
          batch.face(prev[j],section[j-1],section[j],beds[(mid+1)%6]);
        }
        if(random()<.34){
          const q=point(-4.4,.04),size=.27+random()*.75;
          const p=[q[0],q[1]+size*.81,q[2]];
          const ring=[];
          for(let k=0;k<5;k++){
            const angle=k*1.257,rad=size*(.6+random()*.8);
            const X=q[0]+rad*Math.cos(angle),Z=q[2]+rad*Math.sin(angle);
            ring.push([X,ground(X,Z)-.09,Z]);
          }
          for(let k=0;k<5;k++)batch.face(ring[k],ring[(k+1)%5],p,beds[k]);
        }
      }
      prev=section;
    }
  }
}

function hopper(batch, p, width, depth, height, fill) {
  const rim = (w, d, y) => [[-w, -d], [w, -d], [w, d], [-w, d]]
    .map(([s, t]) => [p[0] + s / 2, p[1] + y, p[2] + t / 2]);
  const base = rim(width * 0.36, depth * 0.4, 0), top = rim(width, depth, height);
  batch.quad(...base, rust);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    batch.quad(base[i], base[j], top[j], top[i], fill);
    beam(batch, top[i], top[j], 0.18, 0.22, steel);
  }
}

function support(batch, ground, top, width, fill) {
  const low = [top[0], ground(top[0], top[2]) - 0.3, top[2]];
  if (low[1] + 0.2 > top[1]) return;
  beam(batch, low, top, width, width, fill);
}

function truckReceiver(batch, ground, feed, haul) {
  const end = haul.points.at(-1);
  const angle = THREE.MathUtils.radToDeg(Math.atan2(feed[0] - end[0], end[1] - feed[1]));
  const level = ground(...end);
  const approach = local([end[0],level,end[1]], angle);
  const distance = Math.hypot(feed[0] - end[0], feed[1] - end[1]);
  const mouth = local([feed[0],level,feed[1]], angle);
  const sum = 4.2;
  beam(batch, point(ground, [end[0],end[1],0.13]), mouth(-3.22,0,0.13), 9.4, 0.25, concrete);
  const corners = [[-3.2,-sum],[3.1,-sum],[3.1,sum],[-3.2,sum]];
  const lower = corners.map(([s,q]) => mouth(s * 0.35,q * 0.32,-2.80));
  const lip = corners.map(([s,q]) => mouth(s,q,0.25));
  batch.quad(...lower, rust);
  for (let i = 0; i < corners.length; i++) {
    const next = (i + 1) % corners.length;
    batch.quad(lower[i],lower[next],lip[next],lip[i],rust);
    beam(batch, lip[i],lip[next],0.27,0.34,steel);
  }
  for (let s = -3.0; s < 3.05; s += 0.34) beam(batch, mouth(s,-sum,0.25),mouth(s,sum,0.25),0.15,0.16,steel);
  for (const q of [-4.84,4.84]) {
    beam(batch, approach(-9.3,q,0.71), approach(distance + 2,q,0.71), 0.55, 1.01, concrete);
    for (let s = -8; s < distance + 1; s += 2.6) {
      support(batch, ground, approach(s,q,0.78), 0.26, concrete);
    }
    railing(batch, [mouth(-2.84,q,1.2),mouth(3.15,q,1.2)],steel);
  }
  beam(batch,mouth(-3.58,-3.32,0.34),mouth(-3.58,3.32,0.34),0.41,0.49,rust);
}

function belt(batch, ground, { from, to, cover, separator, supports }, width = 1.55) {
  const a = point(ground, from), b = point(ground, to);
  const dx = b[0] - a[0], dz = b[2] - a[2], length = Math.hypot(dx, dz);
  const edge = (p, side, h = 0) => [p[0] + dz / length * side, p[1] + h, p[2] - dx / length * side];
  truss(batch, up(a, -0.58), up(b, -0.58), width, 1.0, rust, 3.2, 0.09);
  beam(batch, a, b, width * 0.67, 0.13, rubber);
  for (const t of supports ?? [0.16, 0.47, 0.77, 0.96]) {
    const p = mix(a, b, t);
    for (const sign of [-1, 1]) support(batch, ground, edge(p, sign * width * 0.53, -0.55), 0.24, steel);
    beam(batch, edge(p, -width * 0.64, -0.52), edge(p, width * 0.64, -0.52), 0.22, 0.22, steel);
  }
  if (cover) {
    const skin = color(cover);
    beam(batch, up(a, 1.01), up(b, 1.01), width * 1.42, 0.25, skin);
    for (const sign of [-1, 1]) {
      beam(batch, edge(a, sign * width * 0.68, 0.45), edge(b, sign * width * 0.68, 0.45), 0.09, 1.1, skin);
    }
  } else {
    box(batch, up(a, -0.3), 1.15, width * 1.18, 0.95, cream);
    box(batch, up(b, -0.3), 1.15, width * 1.18, 0.95, cream);
  }
  if (separator) {
    const p = mix(a, b, 0.63);
    pipe(batch, [edge(p, -1.1, 0.95), edge(p, 1.1, 0.95)], 0.62, cream, 10, true);
  }
}

export function dumpTruck(batch, ground, at, heading, fill = orange, scale = 1, cargo = null, livery, details) {
  addVehicle(batch, details, point(ground, at), heading, 'kamazDump', { paint: fill, scale, cargo, livery });
}

function belaz(batch, details, ground, at, heading, loaded) {
  addParkedVehicle(batch, details, ground, at, heading, 'belaz', { cargo: loaded ? limestone : null });
}

function shovel(batch, ground, at, heading) {
  const length = 3.2, span = 1.84, width = 1.1, center = 0.65, thickness = 1.25;
  const axles = [-length, 0, length].map(s => [s, span + width / 2, 0, width]);
  const p = groundedVehicleFrame(at, heading, 1, ground, axles, center - thickness / 2);
  for (const q of [-span, span]) {
    beam(batch, p(-length, q, center), p(length, q, center), width, thickness, rubber);
    for (let s = -2.8; s <= 3; s += 0.7) {
      beam(batch, p(s, q - 0.58, 1.29), p(s, q + 0.58, 1.29), 0.11, 0.17, steel);
    }
  }
  beam(batch, p(-2.44, 0, 1.17), p(2.35, 0, 1.17), 3.7, .62, steel);
  beam(batch, p(-2.12, 0, 1.48), p(1.87, 0, 1.48), 3.44, .36, rubber);
  beam(batch, p(-3, 0, 2.9), p(1.7, 0, 2.9), 4.5, 2.8, cream);
  beam(batch, p(-3.04,0,1.91),p(1.73,0,1.91),4.57,.39,orange);
  for(const side of [-1,1]){
    const q = side*2.27;
    for(let j=0;j<6;j++){
      const h=2.57+j*.16;
      beam(batch,p(-2.58,q,h),p(-.49,q,h),.083,.085,steel);
    }
    beam(batch,p(-2.9,q,4.31),p(1.58,q,4.31),.102,.138,steel);
    beam(batch,p(-2.9,q,5.06),p(.07,q,5.06),.065,.071,steel);
    for(const s of [-2.9,-1.42,.07])beam(batch,p(s,q,4.31),p(s,q,5.06),.063,.068,steel);
    beam(batch,p(9.59,side*.33,3.25),p(9.88,side*.76,2.12),.28,.31,rust);
  }
  beam(batch,p(9.68,-.85,2.41),p(9.68,.85,2.41),.27,.33,steel);
  beam(batch, p(0.5, 1.63, 4.25), p(1.91, 1.63, 4.25), 1.45, 1.9, orange);
  const glazing=color('#33464d');
  beam(batch, p(1.78, 1.63, 4.76), p(1.99, 1.63, 4.76), 1.19, 0.67, glazing);
  beam(batch,p(.67,2.364,4.76),p(1.81,2.364,4.76),.05,.67,glazing);
  beam(batch,p(.45,1.63,5.25),p(2.04,1.63,5.25),1.57,.11,cream);
  truss(batch, p(0.75, 0, 3), p(7.2, 0, 11.5), 0.95, 1.02, cream, 2.1, 0.14);
  beam(batch, p(3.4, 0, 6.4), p(9.7, 0, 3.2), 0.72, 0.74, rust);
  beam(batch, p(7.2, 0, 11.5), p(9.7, 0, 3.2), 0.07, 0.07, rubber);
  beam(batch, p(9.1, 0, 1.82), p(11.0, 0, 1.61), 2.0, 1.25, rust);
  for (let q = -0.8; q <= 0.81; q += 0.4) beam(batch, p(10.8, q, 1.16), p(11.6, q, 0.96), 0.14, 0.20, steel);
}

function loadingBunker(batch, ground, line, chutes = 22) {
  const p = (s, q, h) => line.point(s, q, h);
  const length = line.length;
  const cladding = color('#8b9290');
  const dark = color('#657376');
  for (let n = 0; n < 4; n++) {
    const a = 0.4 + n * (length - 0.8) / 4, b = 0.4 + (n + 1) * (length - 0.8) / 4;
    const h = [8.8, 10.4, 10.1, 8.3][n];
    for (const q of [-3.7, 3.7]) {
      batch.quad(p(a, q, 5.1), p(b, q, 5.1), p(b, q, h), p(a, q, h), cladding);
      batch.quad(p(a, q, h), p(b, q, h), p(b, 0, h + 1.35), p(a, 0, h + 1.35), dark);
      beam(batch, p(a, q, 5.14), p(b, q, 5.14), 0.22, 0.22, steel);
      for (let s = a + 0.35; s < b; s += 1.22) beam(batch, p(s, q * 1.005, 5.2), p(s, q * 1.005, h), 0.06, 0.07, dark);
    }
    for (const s of [a, b]) {
      batch.quad(p(s, -3.7, 5.1), p(s, 3.7, 5.1), p(s, 3.7, h), p(s, -3.7, h), cladding);
      batch.face(p(s, -3.7, h), p(s, 3.7, h), p(s, 0, h + 1.35), dark);
    }
  }
  for (let i = 0; i <= 8; i++) {
    const a = 0.6 + i * (length - 1.2) / 8;
    for (const q of [-3.25, 3.25]) {
      support(batch, ground, p(a, q, 5.4), 0.32, rust);
      if (i < 8) {
        const b = a + (length - 1.2) / 8;
        beam(batch, p(a, q, 0.5), p(b, q, 5.1), 0.13, 0.14, rust);
        beam(batch, p(a, q, 5.1), p(b, q, 0.5), 0.13, 0.14, rust);
      }
    }
    beam(batch, p(a, -3.65, 4.95), p(a, 3.65, 4.95), 0.29, 0.37, rust);
  }
  for (let i = 0; i < chutes; i++) {
    const s = (i + 0.5) / chutes * length;
    hopper(batch, p(s, 0, 4.05), 2.0, 2.05, 1.18, rust);
  }
  walkway(batch, p(0.6, 4.45, 5.14), p(length - 0.6, 4.45, 5.14), 1.15, steel);
}

function bankedTrack(batch, line, ground, fill) {
  laidTrack(batch, line, true);
  const segments = Math.ceil(line.length / 3.4);
  const toe = ([x, , z]) => [x, ground(x, z) + 0.02, z];
  for (let i = 1; i <= segments; i++) {
    const a = (i - 1) / segments * line.length, b = i / segments * line.length;
    for (const side of [-1, 1]) {
      const edge = s => line.point(s, side * 1.22, -0.14);
      batch.quad(edge(a), edge(b), toe(line.point(b, side * 3.3)), toe(line.point(a, side * 3.3)), fill);
    }
  }
}

function crusher(batch, ground, at, { width, length, deck, height, skin }) {
  const p = point(ground, at);
  const corners = [[-1,-1], [1,-1], [1,1], [-1,1]]
    .map(([s, q]) => [p[0] + s * length * 0.45, p[1] + deck, p[2] + q * width * 0.45]);
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i + 1) % 4];
    support(batch, ground, a, 0.42, steel);
    beam(batch, up(a, -deck * 0.83), b, 0.18, 0.19, steel);
  }
  box(batch, up(p, deck), length, width, height, skin);
  box(batch, up(p, deck + height), length + 0.45, width + 0.45, 0.33, steel);
  for (let s = -length / 2 + 0.8; s < length / 2; s += 1.28) {
    for (const side of [-1, 1]) {
      const base = [p[0] + s, p[1] + deck + 0.08, p[2] + side * (width / 2 + 0.025)];
      beam(batch, base, up(base, height - 0.13), 0.056, 0.093, steel);
    }
  }
  walkway(batch, up(corners[0], -0.08), up(corners[1], -0.08), 1.2, rust);
  const stair = corners[0];
  const toe = point(ground, [stair[0] - deck * 0.83, stair[2], 0.2]);
  const rise = stair[1] - toe[1];
  if (rise > 0.4) {
    const steps = Math.ceil(rise / 0.25);
    for (let i = 0; i < steps; i++) {
      const tread = mix(toe, stair, (i + 0.5) / steps);
      box(batch, tread, (stair[0] - toe[0]) / steps + 0.025, 0.92, 0.11, rust);
    }
    for (const side of [-0.47, 0.47]) {
      railing(batch, [toe, stair].map(([x, y, z]) => [x, y, z + side]), steel);
    }
  }
}

function mobileLine(batch, ground, { feed, screen, outputs }, fill, stock) {
  const a = point(ground, [...feed, 0.6]), b = point(ground, [...screen, 0.62]);
  box(batch, a, 8, 3.2, 0.72, rubber);
  box(batch, up(a, 0.73), 6.6, 3.3, 1.9, fill);
  hopper(batch, up(a, 2.35), 4.2, 3.35, 1.0, steel);
  box(batch, b, 8.4, 3.0, 3.5, fill);
  belt(batch, ground, { from: [...feed, 2.2], to: [...screen, 4.35] }, 1.18);
  for (const at of outputs) {
    belt(batch, ground, { from: [...screen, 3.58], to: [...at, 5.5] }, 1.05);
    rockPile(batch, ground, [...at, 7, 5.6, 3.9], stock);
  }
}

function quarry(batch, ground, details, collision) {
  const spec = layout.quarry;
  gravelYard(batch, ground, spec.yard);
  for (const {ring,style} of spec.westHalls) {
    renderHallFootprint(batch,ring,ground,details,style);
    collision.insert([ring]);
  }
  const [ax,az]=spec.dormerAt;
  const levels=spec.westHalls[0].ring.map(v=>ground(...v)).sort((a,b)=>a-b);
  const A=local([ax,levels[2]+9.4,az],29.563);
  for(const s of [-10.7,10.7]) {
    const edge=-6.74, roof=color('#475c80'), brick=color('#cbb5a7');
    batch.face(A(s-2.7,edge,0),A(s+2.7,edge,0),A(s,edge,2.13),brick);
    for (const side of [-1,1]) {
      batch.quad(A(s-0.04*side,edge-.16,2.21),A(s+2.98*side,edge-.16,-.03),
                 A(s+2.98*side,-6.55,-.03),A(s-.04*side,-.76,2.21),roof);
      beam(batch,A(s,edge-.17,2.2),A(s+2.96*side,edge-.17,-.03),.12,.15,steel);
    }
  }
  const [tx,tz]=spec.stoneTank, ty=ground(tx,tz);
  const base=spec.tankRing.map(p=>ground(...p));
  shell(batch,tx,tz,Math.min(...base)-.3,ty+.48,4,4,concrete,24);
  shell(batch,tx,tz,ty+.46,ty+3.7,2.0,2.0,steel,24);
  shell(batch,tx,tz,ty+3.7,ty+4.1,2.06,.03,steel,24);
  collision.insert([spec.tankRing]);
  loadingBunker(batch, ground, track(spec.loadingTrack, ground));
  crusher(batch, ground, spec.crusher, { length: 15, width: 12, deck: 7.8, height: 11.0, skin: color('#537065') });
  crusher(batch, ground, spec.transfer, { length: 11.4, width: 12.6, deck: 4.5, height: 4.3, skin: color('#807e74') });
  crusher(batch, ground, spec.lower, { length: 8.4, width: 7.5, deck: 4, height: 4.8, skin: color('#847f72') });
  truckReceiver(batch, ground, spec.feed, routes.whiteStone.haul);
  const haul = track(routes.whiteStone.haul.points, ground);
  brokenLimestone(batch, ground, spec.debris, haul);
  limestoneFaces(batch, ground, haul);
  outcrops(batch, ground, faces.white, true);
  spec.belts.forEach(item => belt(batch, ground, item, item.cover ? 2.35 : 1.45));
  for (const item of spec.stocks) rockPile(batch, ground, item, limestone);
  for (const item of spec.spoil) rockPile(batch, ground, item, limestone);
  for (const item of [[895, -3466, 13, 9.5, 3.4], [919, -3414, 9.2, 7.4, 2.5],
    [912, -3170, 12, 9.5, 2.9], [947, -3239, 10, 8, 3.1], [909, -2912, 12, 9, 2.2]]) {
    rockPile(batch, ground, item, limestone);
  }
  for (const [x, z] of [[-340, -3318], [-338, -3332], [-383, -3331]]) {
    const a = point(ground, [x - 5, z, 0.8]), b = point(ground, [x + 5, z, 0.8]);
    beam(batch, a, b, 0.58, 1.9, concrete);
  }
  const [x, y, z] = point(ground, [-428, -3321]);
  shell(batch, x, z, y, y + 17.8, 0.57, 0.37, steel, 12);
  shovel(batch, ground, [264, -3260], 245);
  shovel(batch, ground, [410,-3100], 320);
  shovel(batch, ground, [285,-3317], 176);
  addParkedVehicle(batch, details, ground, [562, -3079], 318, 'kamazDump', { paint: orange, scale: 1.12, cargo: limestone });
  const gravel = (x, z) => ground(x, z) + gravelLift;
  addParkedVehicle(batch, details, gravel, [-353, -3310], 215, 'kamazDump', { paint: orange, scale: 0.88 });
  mobileLine(batch, ground, spec.mobile, color('#3b6492'), limestone);
}

function kamgesDsk(batch, ground, details) {
  const spec = layout.kamges.dsk;
  for (const { center: [x, z], ...style } of spec.buildings) {
    const floor = ground(x, z) - 0.36;
    detailedHall(batch, batch, { ...style, x, z, kind: 'hall', roof: 'gable', annexes: [] }, floor, ground, details);
  }
  for (const { at, skin, ...tower } of spec.towers) {
    crusher(batch, ground, at, { ...tower, skin: color(skin) });
  }
  crusher(batch, ground, spec.transfer, { width: 6.5, length: 7, deck: 11.8, height: 4.9, skin: steel });
  truckReceiver(batch, ground, spec.feed, routes.kamges.haul);
  spec.belts.forEach(item => belt(batch, ground, item, item.cover ? 2.32 : 1.42));
  const crushed = color('#b7aa91');
  for (const pile of spec.stocks) rockPile(batch, ground, pile, crushed);
  const grade = gradedRailGround(routes.kamges.rail, ground, 0.03);
  const lead = track(routes.kamges.rail, grade), siding = track(spec.siding, grade);
  // The lead is rendered with the common rail network and shares this profile with the siding.
  bankedTrack(batch, siding, ground, crushed);
  loadingBunker(batch, ground, track(spec.loading, grade), 8);
  train(batch, lead, { vehicles: ['tem2', 'gondola', 'gondola', 'gondola', 'gondola'] }, lead.project([3230, 1725]).s);
  const stop = (q, y) => lead.point(lead.length - 0.45, q, y);
  for (const q of [-0.76,0.76]) beam(batch, stop(q,-0.02),stop(q,0.88),0.23,0.27,rust);
  beam(batch, stop(-1.05,0.74),stop(1.05,0.74),0.20,0.28,rust);
  belaz(batch, details, ground, [3155, 1741], 75, true);
  addParkedVehicle(batch, details, ground, [3291, 1707], 43, 'kamazDump', { paint: '#a06b43' });
  addParkedVehicle(batch, details, ground, [3086, 1698], 129, 'kamazDump', { paint: '#737956', scale: 0.91 });
  const lamps = [[3054, 1663], [3137, 1728], [3315, 1753]];
  for (const at of lamps) {
    const mast = point(ground, at);
    truss(batch, mast, up(mast, 20), 1.2, 1.2, steel, 2.7, 0.10);
    const [x, y, z] = up(mast, 19.5);
    beam(batch, [x - 1.5, y, z], [x + 1.5, y, z], 0.21, 0.18, steel);
    for (const dx of [-1.1, -0.35, 0.35, 1.1]) box(batch, [x + dx, y - 0.13, z - 0.22], 0.34, 0.47, 0.26, cream);
  }
}

function kamgesMine(batch, ground, details) {
  const spec = layout.kamges.mine;
  const brokenRock = color('#a99b85');
  outcrops(batch,ground,faces.kamges,false);
  brokenLimestone(batch,ground,[
    [3588,3121,11,7,1.45,34],[3847,2969,14,6,1.37,28],[3951,4178,13,9,1.62,32],
    [3522,3056,24,12,1.81,45],[3736,3201,16,14,1.93,32],[3964,4400,19,11,1.48,29]
  ],track(routes.kamges.haul.points,ground));
  for (const pile of spec.spoil) rockPile(batch, ground, pile, brokenRock);
  for (const [x, z, heading] of spec.shovels) shovel(batch, ground, [x, z], heading);
  for (const [x, z, heading] of spec.trucks) {
    belaz(batch, details, ground, [x, z], heading, true);
  }
}

// Five 2004 footprints from the register. Long axis runs roughly north/south.
// Wall details and heights are estimates. The elevated cabins follow KRIT-TV views.
function slagBuildings(batch, ground, collision) {
  const siding = color('#b8b6a5'), iron = color('#535759'), blue = color('#486271');
  const dark = color('#373d41'), brick = color('#955e45'), trim = color('#e0d8bf');
  for (const spec of layout.slag.buildings) {
    const { ring, kind, dx, dz, angle, length, width, height:H, rise } = spec;
    collision?.insert([ring]);
    const L = length/2, W = width/2, y = ground(dx,dz), P = local([dx,y,dz],angle);
    const lo = Math.min(...ring.map(([x,z]) => ground(x,z)-y)) - .18;
    const post = kind === 'post', work = kind === 'shop', power = kind === 'power';
    const wall = post ? red : power ? brick : work ? color('#a29d89') : siding;
    const paint = post ? rust : work ? color('#777b73') : color('#716d61');
    const across = (q,y,s0,s1,t,h,c) => beam(batch,P(s0,q,y),P(s1,q,y),t,h,c);
    const bar = (s,q,low,high,w,c) => beam(batch,P(s,q,low),P(s,q,high),w,w,c);
    function glass(q,s,w,b,h,panes) {
      const sign = Math.sign(q);
      across(q,b+h/2,s-w/2,s+w/2,.065,h,blue);
      for (let i=0;i<=panes;i++) bar(s-w/2+i*w/panes,q+sign*.044,b,b+h,.066,trim);
      for (const z of [b,b+h]) across(q+sign*.04,z,s-w/2-.06,s+w/2+.06,.11,.08,trim);
    }
    for (const side of [-1,1]) {
      const q=side*W, s=side*L;
      across(q,(lo+H)/2,-L,L,.10,H-lo,wall);
      across(q+side*.055,.14,-L,L,.14,.39,concrete);
      beam(batch,P(s,-W,(lo+H)/2),P(s,W,(lo+H)/2),.10,H-lo,wall);
      if (rise) batch.face(P(s,-W,H),P(s,0,H+rise),P(s,W,H),wall);
      if (post) {
        glass(q+side*.09,0,2.1,H-1.57,1.14,3);
        beam(batch,P(s+side*.09,-W+.19,H-1),P(s+side*.09,W-.19,H-1),.08,1.13,blue);
        for (const offset of [-W+.18,0,W-.18]) bar(s+side*.145,offset,H-1.59,H-.42,.072,trim);
        across(q,3.04,-L,L,.23,.16,rust);
      } else if (power) {
        for(let j=0;j<3;j++) {
          const pos=(j-1)*2.65;
          across(q+side*.08,1.52,pos-.98,pos+.98,.11,2.7,iron);
          for(let l=0;l<7;l++) across(q+side*.14,2.1+l*.09,pos-.7,pos+.7,.06,.04,dark);
          bar(pos,q+side*.14,.22,2.85,.05,steel);
        }
      } else {
        const n = work ? 5 : 13;
        for(let j=0;j<n;j++) {
          const pos=-L+length*(j+.5)/n;
          if(!work && side>0 && (j===3 || j===10)) {
            across(q+.11,1.42,pos-.68,pos+.68,.13,2.52,iron);
            across(q+.77,2.78,pos-1.22,pos+1.22,1.54,.13,paint);
            across(q+.62,.17,pos-1.08,pos+1.08,1.22,.31,concrete);
          } else glass(q+side*.105,pos,work?3.88:1.7,work?4.61:1.19,work?1.62:1.44,work?5:2);
        }
        for(let j=0;j<=n;j++) bar(-L+length*j/n,q+side*.062,.32,H,.111,paint);
      }
      const edge=side*(W+.21), cover=post?rust:paint;
      batch.quad(P(-L-.18,0,H+rise),P(L+.18,0,H+rise),P(L+.18,edge,H),P(-L-.18,edge,H),cover);
      across(edge,H,-L-.22,L+.22,.13,.16,iron);
      for (let j=-L;j<L;j+=1.28) beam(batch,P(j,0,H+rise+.018),P(j,edge,H+.018),.042,.044,steel);
      if(work) for(const c of [-4.06,4.06]) {
        beam(batch,P(s+side*.117,c-2.49,2.57),P(s+side*.117,c+2.49,2.57),.14,4.97,iron);
        for (const j of [-2.49,0,2.49]) bar(s+side*.195,c+j,.11,5.1,.09,dark);
        beam(batch,P(s+side*.4,c-2.72,5.23),P(s+side*.4,c+2.72,5.23),.93,.18,steel);
      }
    }
    if (post) {
      across(0,H+.02,-L-.32,L+.32,width+.65,.18,rust);
      across(0,3.08,-L-.56,L+.56,width+1.12,.18,steel);
      const edge=[[-L-.53,-W-.53],[L+.53,-W-.53],[L+.53,W+.53],[-L-.53,W+.53]];
      railing(batch,edge.map(([s,q])=>P(s,q,3.18)),steel,true);
      for (const s of [-L-.5,L+.5]) for(const q of [-W-.5,W+.5]) support(batch,ground,P(s,q,3.07),.13,iron);
      across(W+.09,1.42,-.52,.52,.14,2.43,rust);
    }
  }
  const [x,z] = layout.slag.well, y=ground(x,z);
  box(batch,[x,y-.21,z],1.65,1.65,.45,concrete);
  pipe(batch,[[x,y+.2,z],[x,y+.86,z]],.27,iron,10,true);
}

// Shift only the blind end of the existing spur, preserving the connection south of 64B.
export function fitSlagSpur(roads) {
  const line=roads.find(r=>r[0]==='rail' && Math.hypot(r[5][0]+1239.4,r[5][1]+2562.3)<1);
  if(!line) return;
  const p=line[5], tail=[];
  for(let i=0;i<p.length;i+=2) {
    if(p[i+1]<-2189) continue;
    const t=Math.max(0,Math.min(1,(-p[i+1]-2125)/64));
    tail.push(p[i]-5.9*t,p[i+1]);
  }
  line[5]=[...layout.slag.spur.flat(),...tail];
}

function slagWorks(batch, ground, details, collision) {
  slagBuildings(batch, ground, collision);
  const spec = layout.slag;
  const feed = point(ground, [...spec.feed, 1.2]);
  hopper(batch, feed, 8.4, 6.6, 2.7, rust);
  for (const dx of [-2.9, 2.9]) for (const dz of [-2.25, 2.25]) {
    support(batch, ground, [feed[0] + dx, feed[1] + 2.43, feed[2] + dz], 0.42, steel);
  }
  crusher(batch, ground, spec.screen, { length: 9.6, width: 6.5, deck: 3, height: 3.2, skin: rust });
  spec.belts.forEach(item => belt(batch, ground, item));
  for (const item of spec.stocks) rockPile(batch, ground, item, slag);
  shovel(batch, ground, [-1184, -2362], 129);
  addParkedVehicle(batch, details, ground, [-1225, -2431], 73, 'kamazDump', { paint: orange });
  addParkedVehicle(batch, details, ground, [-1158, -2368], 228, 'kamazDump', { paint: orange });
  const sidingGrade = gradedRailGround(spec.siding, ground, 0.035);
  const siding = track(spec.siding, sidingGrade);
  bankedTrack(batch, siding, ground, slag);
  train(batch, siding, { vehicles: ['tem2', 'slag', 'slag', 'slag'], reverse: true }, siding.length - 25);
  const end = siding.point(siding.length);
  beam(batch, end, up(end, 0.92), 0.35, 0.35, rust);
  const mast = point(ground, [-1194, -2382]);
  truss(batch, mast, up(mast, 22), 1.52, 1.52, steel, 3, 0.13);
  const head = local(up(mast, 20.8), 296);
  beam(batch, head(-1.45, 0, 0), head(1.45, 0, 0), 0.36, 0.32, steel);
  for (const s of [-1.03, -0.52, 0.52, 1.03]) box(batch, head(s, 0.22, -0.26), 0.4, 0.45, 0.4, white);
}

function television(batch, ground) {
  const [x, y, z] = point(ground, [1676, -3606]);
  for (let i = 0; i < 14; i++) {
    const a = i * 13.25, b = (i + 1) * 13.25;
    shell(batch, x, z, y + a, y + b, 1.72 - a * 0.0045, 1.72 - b * 0.0045, i % 2 ? white : red, 14);
  }
  shell(batch, x, z, y + 185.5, y + 192.5, 0.47, 0.31, red, 10);
  shell(batch, x, z, y + 178.8, y + 181.1, 2.2, 2.2, steel, 14);
  for (const [level, radius] of [[63, 75], [117, 117], [169, 164]]) {
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3 + 0.42;
      const anchor = point(ground, [x + radius * Math.cos(angle), z + radius * Math.sin(angle), 0.85]);
      box(batch, up(anchor, -1.14), 2.7, 2.7, 1.44, concrete);
      pipe(batch, [[x, y + level, z], anchor], 0.075, steel, 5);
    }
  }
  const newer = point(ground, [1691.4, -3612.7]);
  for (let i = 0; i < 8; i++) {
    const a = i * 12.5, b = (i + 1) * 12.5, width = 8.5 - i * 0.91;
    truss(batch, up(newer, a), up(newer, b), width, width, i % 2 ? white : red, 3.15, 0.18);
  }
}

export function earthworksMesh(ground, scene, Triangles, collision) {
  const at = ground.heightAt;
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const makeMesh = (name, batch) => {
    const mesh = batch.mesh(material);
    mesh.name = name;
    mesh.castShadow = true;
    return mesh;
  };
  const dsk = new THREE.Group();
  dsk.name = 'КамГЭС · дробильно-сортировочный комплекс';
  const details = hallDetails(Triangles, dsk, material, 'Фасады ДСК и детали транспорта карьеров');
  for (const [name, draw] of [['White Stone quarry', quarry], ['Slag processing', slagWorks],
    ['Broadcast towers', television], ['KamGES quarry equipment', kamgesMine]]) {
    const batch = new Triangles();
    draw(batch, at, details, collision);
    scene.add(makeMesh(name, batch));
  }
  const batch = new Triangles();
  kamgesDsk(batch, at, details);
  dsk.add(makeMesh('Корпуса, конвейеры и погрузка', batch));
  scene.add(dsk);
  const trucks = [
    { haul:routes.whiteStone.haul, phase:0.16, speed:7.8, fill:orange },
    { haul:routes.whiteStone.haul, phase:0.69, speed:8.5, fill:color('#8d805a') },
    { haul:routes.kamges.haul, phase:0.25, speed:7.5, heavy:true },
    { haul:routes.kamges.haul, phase:0.83, speed:7.5, heavy:true },
  ].map(spec => {
    const model = spec.heavy ? 'belaz' : 'kamazDump';
    const P = vehicleFrame([0, 0, 0], 0);
    const makeBody = (cargo, detail = false) => {
      const body = new Triangles();
      drawVehicle(body, model, P, { paint: spec.fill, cargo }, detail);
      return body.mesh(material).geometry;
    };
    const bodies = [makeBody(null), makeBody(limestone)];
    const mesh = new THREE.Mesh(bodies[0], material), trim = new THREE.Mesh(makeBody(null, true), material);
    mesh.name = spec.heavy ? 'БелАЗ' : 'Карьерный самосвал';
    mesh.castShadow = true;
    trim.name = 'Детали самосвала';
    trim.visible = false;
    trim.receiveShadow = true;
    mesh.add(trim);
    scene.add(mesh);
    return { ...spec, mesh, trim, bodies, route:track(spec.haul.points, (_s,x,z) => at(x,z) + 0.10) };
  });
  return {
    update: details.update,
    move(time, x, z) {
      for (const { phase,speed,mesh,trim,route,bodies } of trucks) {
        const cycle = (time * speed / route.length + phase) % 2, forward = cycle <= 1;
        const s = (forward ? cycle : 2 - cycle) * route.length;
        const motion = forward ? 1 : -1;
        const lane = motion * 2.64 * Math.min(1, s / 8, (route.length - s) / 8);
        const p = route.point(s,lane), tip = route.point(Math.min(route.length,s+3),lane);
        const tail = route.point(Math.max(0,s-3),lane);
        const distance = Math.hypot(p[0] - x, p[2] - z);
        mesh.visible = distance < 1650;
        trim.visible = distance <= 350;
        if (!mesh.visible) continue;
        mesh.geometry = bodies[forward ? 1 : 0];
        mesh.position.set(...p);
        mesh.rotation.y = -Math.atan2((tip[0] - tail[0]) * motion,(tail[2] - tip[2]) * motion);
      }
    },
  };
}
