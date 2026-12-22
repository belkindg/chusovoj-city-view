import { stationNotes } from './station_plan.js';
import { Raycaster, Vector2 } from 'three';
import catalog from './plant_labels.json';
import quarryRoutes from './quarry_routes.json';
import { municipalLabels } from './municipal.js';
import { eastLabels } from './east_sites.js';

const labels = [...catalog, ...stationNotes, ...eastLabels, ...municipalLabels,
  {
    id:'white-stone-haul', name:'Карьер «Белый камень» → ДСФ', kind:'track', top:1.9,
    shape:{ line:quarryRoutes.whiteStone.haul.points, width:quarryRoutes.whiteStone.haul.width },
    facts:['Самосвалы везут породу с рабочего уступа к приёмному бункеру. От бункера порода идёт на дробление.'],
    basis:'Ось проезда на снимке 2013 года и карте. Разгрузочная площадка реконструирована.',
  },
  {
    id:'kamges-haul', name:'Карьер КамГЭС → ДСК', kind:'track', top:1.9,
    shape:{ line:quarryRoutes.kamges.haul.points, width:quarryRoutes.kamges.haul.width },
    facts:['БелАЗы поднимаются от забоя на выездную дорогу и разгружаются у приёмного бункера ДСК.'],
    basis:'Съезды и дорога прослежены по снимкам и карте. Профиль в сцене восстановлен по рельефу.',
  },
  {
    id:'kamges-129', name:'Ветка ДСК к остановочному пункту «129 км»', kind:'track', top:3,
    shape:{ line:quarryRoutes.kamges.rail, width:6.0 },
    facts:['Подъездной путь от погрузки щебня соединён с Горнозаводской линией у 129-го км.'],
    basis:'Оси двух сохранившихся насыпей и точка примыкания по карте.',
  },
];

const CELL = 20;
const STEP = 1.75;
const REACH = 900;
const POLL_INTERVAL = 125;
const HOVER_DELAY = 200;
const equipment = new Set(['furnace', 'stove', 'dust', 'tower', 'chimney', 'tank', 'crane', 'kiln', 'mast', 'wagon']);

function bounds(points, padding = 0) {
  let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity;
  for (const [x, z] of points) {
    west = Math.min(west, x);
    east = Math.max(east, x);
    north = Math.min(north, z);
    south = Math.max(south, z);
  }
  return [west - padding, north - padding, east + padding, south + padding];
}

function inPolygon(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) inside = !inside;
  }
  return inside;
}

function footprint(shape) {
  if (shape.circle) {
    const [cx, cz, radius] = shape.circle;
    const radiusSquared = radius * radius;
    return {
      box: [cx - radius, cz - radius, cx + radius, cz + radius],
      contains: (x, z) => (x - cx) ** 2 + (z - cz) ** 2 <= radiusSquared,
    };
  }
  if (shape.poly) {
    const { poly, holes = [] } = shape;
    return {
      box: bounds(poly),
      contains: (x, z) => inPolygon(x, z, poly) && !holes.some(hole => inPolygon(x, z, hole)),
    };
  }
  const half = shape.width / 2;
  const segments = shape.line.slice(1).map(([x1, z1], i) => {
    const [x, z] = shape.line[i], dx = x1 - x, dz = z1 - z;
    return { x, z, dx, dz, lengthSquared: dx * dx + dz * dz, box: bounds([[x, z], [x1, z1]], half) };
  });
  return {
    box: bounds(shape.line, half),
    boxes: segments.map(segment => segment.box),
    contains(x, z) {
      for (const s of segments) {
        if (x < s.box[0] || x > s.box[2] || z < s.box[1] || z > s.box[3]) continue;
        const dx = x - s.x, dz = z - s.z;
        const t = s.lengthSquared ? Math.max(0, Math.min(1, (dx * s.dx + dz * s.dz) / s.lengthSquared)) : 0;
        if ((dx - s.dx * t) ** 2 + (dz - s.dz * t) ** 2 <= half * half) return true;
      }
      return false;
    },
  };
}

function priority(kind) {
  if (equipment.has(kind)) return 0;
  if (kind === 'track' || kind === 'yard') return 3;
  return kind === 'hall' ? 2 : 1;
}

export function createPlantPicker(heightAt, entries = labels, parkMatches=()=>true) {
  const volumes = entries.map(entry => {
    const volume = footprint(entry.shape);
    const [west, north, east, south] = volume.box;
    return { entry, ...volume, size: (east - west) * (south - north), rank: priority(entry.kind) };
  }).filter(volume => volume.box.every(Number.isFinite));
  if (!volumes.length) return () => null;
  volumes.sort((a, b) => a.rank - b.rank || a.size - b.size || b.entry.top - a.entry.top);
  const west = Math.floor(Math.min(...volumes.map(v => v.box[0])) / CELL);
  const north = Math.floor(Math.min(...volumes.map(v => v.box[1])) / CELL);
  const east = Math.floor(Math.max(...volumes.map(v => v.box[2])) / CELL);
  const south = Math.floor(Math.max(...volumes.map(v => v.box[3])) / CELL);
  const stride = east - west + 1;
  const cells = [];
  for (const volume of volumes) {
    for (const [x0, z0, x1, z1] of volume.boxes || [volume.box]) {
      for (let z = Math.floor(z0 / CELL); z <= Math.floor(z1 / CELL); z++) {
        for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++) {
          const index = x - west + (z - north) * stride;
          const bucket = cells[index] ||= [];
          if (bucket.at(-1) !== volume) bucket.push(volume);
        }
      }
    }
  }

  function pick({ x: x0, y: y0, z: z0 }, { x: dx, y: dy, z: dz }) {
    // Reject rays that never reach the grid. For the rest, test the terrain on the way there too.
    let near = 0, far = REACH;
    for (const [start, direction, min, max] of [[x0, dx, west, east], [z0, dz, north, south]]) {
      const lo = min * CELL, hi = (max + 1) * CELL;
      if (direction === 0) {
        if (start < lo || start >= hi) return null;
      } else {
        const a = (lo - start) / direction, b = (hi - start) / direction;
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      }
    }
    if (near > far) return null;
    for (let d = STEP / 2; d <= far; d += STEP) {
      const x = x0 + dx * d, z = z0 + dz * d;
      const aboveGround = y0 + dy * d - heightAt(x, z);
      if (aboveGround <= 0) return null;
      if (d < near) continue;
      const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL);
      if (ix < west || ix > east || iz < north || iz > south) continue;
      const bucket = cells[ix - west + (iz - north) * stride];
      if (!bucket) continue;
      for (const volume of bucket) {
        const { entry, box } = volume;
        if(entry.park&&!parkMatches(entry.park))continue;
        if (aboveGround > entry.top || aboveGround < (entry.bottom ?? 0)) continue;
        if (x >= box[0] && x <= box[2] && z >= box[1] && z <= box[3] && volume.contains(x, z)) return entry;
      }
    }
    return null;
  }

  // Prime the terrain and grid lookups during scene setup so the first hover does not pay that cost.
  const x = west * CELL, z = (north + south + 1) * CELL / 2;
  pick({ x, y: heightAt(x, z) + 120, z }, { x: 1, y: 0, z: 0 });
  const roundObject = volumes.find(volume => volume.entry.shape.circle)?.entry;
  if (roundObject) {
    const [cx, cz] = roundObject.shape.circle;
    pick({ x: cx, y: heightAt(cx, cz) + roundObject.top + STEP, z: cz }, { x: 0, y: -1, z: 0 });
  }
  return pick;
}

export function createPlantLabels(world, tooltip, overrides = world.plantLabelOverrides) {
  const entries = overrides ? labels.map(entry => overrides[entry.id] ? { ...entry, ...overrides[entry.id] } : entry) : labels;
  const pick = createPlantPicker(world.heightAt, entries,world.parkMatches);
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  raycaster.setFromCamera(ndc, world.camera);
  const heading = tooltip.querySelector('strong');
  const facts = tooltip.querySelector('.plant-facts');
  const basis = tooltip.querySelector('.plant-basis');
  const photo=document.createElement('img');
  photo.hidden=true;
  basis.before(photo);
  const minimap = tooltip.parentElement.querySelector('.map-card');
  let pointer;
  let candidate = null;
  let lastPoll = -Infinity;
  let since = 0;
  let width, height, mapBox;

  function hide() {
    candidate = null;
    tooltip.hidden = true;
  }

  function clear() {
    pointer = undefined;
    hide();
  }

  function show(entry) {
    heading.textContent = entry.name;
    facts.textContent = entry.facts.join('\n');
    facts.hidden = !entry.facts.length;
    photo.hidden=!entry.photo;
    if(entry.photo){
      photo.alt='Снимок из архива ПКиО. '+entry.name;
      photo.src=entry.photo;
    }
    basis.textContent = entry.basis;
    tooltip.hidden = false;
    width = tooltip.offsetWidth;
    height = tooltip.offsetHeight;
    mapBox = minimap?.getBoundingClientRect();
  }

  function update(now, locked) {
    if (!locked && !pointer) return;
    const x = locked ? innerWidth / 2 : pointer.x;
    const y = locked ? innerHeight / 2 : pointer.y;
    if (now - lastPoll >= POLL_INTERVAL) {
      lastPoll = now;
      ndc.set(2 * x / innerWidth - 1, 1 - 2 * y / innerHeight);
      raycaster.setFromCamera(ndc, world.camera);
      const entry = pick(raycaster.ray.origin, raycaster.ray.direction);
      if (entry !== candidate) {
        candidate = entry;
        since = now;
        tooltip.hidden = true;
      }
    }
    if (!candidate || now - since < HOVER_DELAY) return;
    if (tooltip.hidden) show(candidate);
    const top = y + 15 + height <= innerHeight - 8 ? y + 15 : Math.max(8, y - height - 12);
    const rightEdge = x + 14 + width;
    const overMap = mapBox && rightEdge > mapBox.left && top < mapBox.bottom && top + height > mapBox.top;
    const beside = overMap || rightEdge > innerWidth - 8 ? x - width - 14 : x + 14;
    const centre=locked&&(!candidate.photo||innerWidth<2*width+48);
    const left = Math.max(8, Math.min(centre ? x - width / 2 : beside, innerWidth - width - 8));
    const position = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    if (tooltip.style.transform !== position) tooltip.style.transform = position;
  }

  return { update, clear, hide, point: (x, y) => { pointer = { x, y }; } };
}
