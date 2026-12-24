import * as THREE from 'three';
import {kommPorch,kommCurb} from './komm_entries.js';
import {kommFinish} from './komm_finish.js';
import {kommBalcony} from './komm_joinery.js';
import {kommDistant,kommFacade} from './komm_facades.js';
import {apartmentAddress, fitJoinery, newtownWindow, roomDoor, entryLeaf, entranceDetails,
  balconyContents, balconyApron, balconyGlass, canopySign} from './newtown_faces_detail.js';

export { frontOf, wallOpenings, block, doorAt, hippedRoof, plane, stairs, wallFrame, windowAt };

const color = value => new THREE.Color(value);
const metal = color('#484e49');
const glass = color('#414f51');
const shadow = color('#454543');
const sill = color('#d8d3bb');
const glassTints = ['#536265', '#4a6265', '#63706b', '#48595a', '#667476'].map(color);

function wallFrame(a, b, base) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / length;
  const dz = (b[1] - a[1]) / length;
  return {
    length, nx: dz, nz: -dx,
    point(u, y, depth = 0) {
      return [a[0] + dx * u + dz * depth, base + y, a[1] + dz * u - dx * depth];
    },
  };
}

function plane(batch, frame, start, stop, low, high, depth, fill) {
  batch.quad(
    frame.point(start, low, depth), frame.point(stop, low, depth),
    frame.point(stop, high, depth), frame.point(start, high, depth), fill,
    [[start / 5, low / 5], [stop / 5, low / 5], [stop / 5, high / 5], [start / 5, high / 5]],
  );
}

function block(batch, frame, start, stop, low, high, back, front, fill) {
  const at = frame.point;
  plane(batch, frame, start, stop, low, high, front, fill);
  plane(batch, frame, stop, start, low, high, back, fill);
  batch.quad(at(start, low, back), at(start, low, front), at(start, high, front), at(start, high, back), fill);
  batch.quad(at(stop, low, front), at(stop, low, back), at(stop, high, back), at(stop, high, front), fill);
  batch.quad(at(start, high, front), at(stop, high, front), at(stop, high, back), at(start, high, back), fill);
  batch.quad(at(start, low, back), at(stop, low, back), at(stop, low, front), at(start, low, front), fill);
}

function arch(batch, frame, u, base, radius, rise, depth, fill) {
  const at = frame.point;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 12;
    const b = Math.PI * (i + 1) / 12;
    batch.face(at(u, base, depth), at(u + Math.cos(a) * radius, base + Math.sin(a) * rise, depth),
      at(u + Math.cos(b) * radius, base + Math.sin(b) * rise, depth), fill);
  }
}

function windowAt(batch, frame, u, y, w, h, depth, trim, shade, options = {}) {
  const left = u - w / 2;
  const right = u + w / 2;
  const top = y + h;
  const edging = options.arch ? 0.145 : 0.074;
  plane(batch, frame, left, right, y, top, depth + 0.025, shade);
  for (const [a, b, low, high] of [
    [left - edging, left, y - edging, top + edging * 0.4],
    [right, right + edging, y - edging, top + edging * 0.4],
    [left, right, y - edging, y], [left, right, top, top + edging * 0.4],
  ]) {
    block(batch, frame, a, b, low, high, depth + 0.01, depth + 0.072, trim);
  }
  if (options.sashes) {
    for (let i=0;i<options.panes;i++) {
      const pane=w/options.panes;
      const tint=shade.clone().multiplyScalar([1.1,.87,1.3,.96,1.07,.77][(i+options.sashes)%6]);
      plane(batch,frame,left+i*pane,left+(i+1)*pane,y,top,depth+.033,tint);
    }
  }
  if (options.arch) {
    arch(batch, frame, u, top, w / 2 + edging, w * 0.44 + 0.13, depth + 0.018, trim);
    arch(batch, frame, u, top, w / 2, w * 0.44, depth + 0.027, shade);
  }
  if (options.decorated) {
    arch(batch, frame, u, top + 0.07, w / 2 + 0.14, w * 0.23, depth + 0.014, trim);
  }
  block(batch, frame, left - 0.11, right + 0.11, y - 0.13, y - 0.066, depth, depth + 0.15, trim);
  const panes = options.panes ?? 2;
  for (let i = 1; i < panes; i++) {
    const shift = w * (i / panes - .5);
    plane(batch, frame, u + shift - 0.023, u + shift + 0.023, y,
      top + (options.arch ? w * 0.43 : 0), depth + 0.04, trim);
  }
  if (h > 1.35 && !options.clearTop) {
    const transom = y + h * (options.arch ? 0.95 : 0.66);
    plane(batch, frame, left, right, transom - 0.023, transom + 0.023, depth + 0.04, trim);
  }
  if (options.tall) {
    for (const x of [u - w / 3, u + w / 3]) {
      plane(batch, frame, x - 0.02, x + 0.02, y, top, depth + 0.041, trim);
    }
    plane(batch, frame, left, right, y + h * 0.36, y + h * 0.36 + 0.06, depth + 0.041, trim);
  }
}

function doorAt(batch, frame, u, y, w, h, depth, trim, fill) {
  plane(batch, frame, u - w / 2 - 0.11, u + w / 2 + 0.11, y, y + h + 0.13, depth + 0.025, trim);
  plane(batch, frame, u - w / 2, u + w / 2, y, y + h, depth + 0.038, fill);
  plane(batch, frame, u - w / 2 + 0.13, u + w / 2 - 0.13, y + h * 0.52, y + h - 0.17, depth + 0.046, glass);
  plane(batch, frame, u - 0.027, u + 0.027, y, y + h, depth + 0.055, trim);
}

function cornice(batch, frame, eave, stone, w = frame.length, depth = 0) {
  block(batch, frame, -0.06, w + 0.06, eave - 0.48, eave - 0.37, depth - 0.08, depth + 0.19, stone);
  block(batch, frame, -0.12, w + 0.12, eave - 0.28, eave - 0.17, depth - 0.08, depth + 0.26, stone);
  block(batch, frame, -0.22, w + 0.22, eave - 0.16, eave, depth - 0.08, depth + 0.37, stone);
}

function rails(batch, frame, start, stop, y, depth) {
  block(batch, frame, start, stop, y + 0.88, y + 0.938, depth - 0.028, depth + 0.028, metal);
  block(batch, frame, start, stop, y + 0.105, y + 0.15, depth - 0.020, depth + 0.02, metal);
  for (let x = start + 0.09; x < stop; x += 0.24) {
    block(batch, frame, x - 0.012, x + 0.012, y + 0.12, y + 0.9, depth - 0.012, depth + 0.012, metal);
  }
}

function balcony(batch, frame, u, y, width, stone) {
  const a = u - width / 2;
  const b = u + width / 2;
  block(batch, frame, a, b, y - 0.18, y, -0.08, 0.9, stone);
  rails(batch, frame, a, b, y, 0.87);
  for (const x of [a, b]) block(batch, frame, x - 0.03, x + 0.03, y + 0.86, y + 0.93, 0, 0.85, metal);
}

// Free-standing lattice radio mast (telephone exchange yards): square tapering tower of flat
// steel ribbons - legs, horizontal belts and X-bracing every `step` metres, panel antennas on top.
function latticeMast(batch, m, ground) {
  const H = m.height, w0 = (m.base ?? 4) / 2, w1 = (m.top ?? 1.2) / 2, step = m.step ?? 3;
  const steel = color(m.color || '#c3c7c9');
  const half = y => w0 + (w1 - w0) * Math.min(1, y / H);
  const at = (x, y, z) => [m.x + x, ground + y, m.z + z];
  const lift = (p, d) => [p[0], p[1] + d, p[2]];
  const side = (p, dx, dz) => [p[0] + dx, p[1], p[2] + dz];
  const corners = (h, y) => [at(-h, y, -h), at(h, y, -h), at(h, y, h), at(-h, y, h)];
  for (let y = 0; y < H - 0.01; y += step) {
    const y2 = Math.min(H, y + step);
    const lo = corners(half(y), y), hi = corners(half(y2), y2);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      batch.quad(lo[i], hi[i], side(hi[i], 0.16, 0), side(lo[i], 0.16, 0), steel);   // leg, two flanges
      batch.quad(lo[i], hi[i], side(hi[i], 0, 0.16), side(lo[i], 0, 0.16), steel);
      batch.quad(lo[i], lo[j], lift(lo[j], 0.1), lift(lo[i], 0.1), steel);            // belt
      batch.quad(lo[i], hi[j], lift(hi[j], 0.07), lift(lo[i], 0.07), steel);          // X-bracing
      batch.quad(lo[j], hi[i], lift(hi[i], 0.07), lift(lo[j], 0.07), steel);
    }
  }
  const frame = wallFrame([m.x, m.z], [m.x + 1, m.z], ground);
  const w = w1 + 0.15;
  block(batch, frame, -w - 0.3, w + 0.3, H - 0.12, H, -w - 0.3, w + 0.3, metal);   // top platform
  for (const [u0, u1, d0, d1] of [[-w - 0.35, -w - 0.1, -0.35, 0.35], [w + 0.1, w + 0.35, -0.35, 0.35],
    [-0.35, 0.35, -w - 0.35, -w - 0.1], [-0.35, 0.35, w + 0.1, w + 0.35]]) {
    block(batch, frame, u0, u1, H - 4.2, H - 1.6, d0, d1, steel);                    // panel antennas
  }
  block(batch, frame, -0.06, 0.06, H, H + 3.5, -0.06, 0.06, steel);                   // lightning rod
}

function stairs(batch, frame, start, stop, y, firstDepth, stepCount, finish, foot=-.22) {
  batch.flight?.(frame,start,stop,firstDepth+.33,.33,y,y/stepCount,stepCount);
  for (let i = 1; i <= stepCount; i++) {
    block(batch, frame, start, stop, foot, y * (1 - (i - 1) / stepCount),
      firstDepth + (i - 1) * 0.33, firstDepth + i * 0.33, finish);
  }
}

function column(batch, frame, u, y, depth, height, radius, fill, foot) {
  const rings = [[0, radius * 1.12], [height * 0.04, radius], [height * 0.35, radius * 0.98],
    [height * 0.91, radius * 0.82], [height, radius * 0.92]];
  const at = (h, r, angle) => frame.point(u + Math.sin(angle) * r, y + h, depth + Math.cos(angle) * r);
  const segments = 16;
  for (let row = 1; row < rings.length; row++) {
    for (let i = 0; i < segments; i++) {
      const a = 2 * Math.PI * i / segments;
      const b = 2 * Math.PI * (i + 1) / segments;
      batch.quad(at(...rings[row - 1], a), at(...rings[row - 1], b), at(...rings[row], b), at(...rings[row], a), fill);
    }
  }
  block(batch, frame, u - radius * 1.33, u + radius * 1.33, y, y + 0.17, depth - radius * 1.33, depth + radius * 1.33, foot);
  block(batch, frame, u - radius, u + radius, y + height - 0.24, y + height - 0.08, depth - radius, depth + radius, fill);
  block(batch, frame, u - radius * 1.24, u + radius * 1.24, y + height - 0.08, y + height + 0.08,
    depth - radius * 1.24, depth + radius * 1.24, fill);
}

function gableOverOutline(batch, outline, base, rise, fill, wall, [nx,nz], model) {
  const position = ([x,z]) => x*nx+z*nz;
  const bounds = outline.map(position);
  const crest = (Math.min(...bounds)+Math.max(...bounds))*.5;
  const half = (Math.max(...bounds)-Math.min(...bounds))*.5;
  const above = ([x,z]) => [x,base+rise*(1-Math.abs(position([x,z])-crest)/half),z];
  const mix = (a,b,t) => [THREE.MathUtils.lerp(a[0],b[0],t),THREE.MathUtils.lerp(a[1],b[1],t)];
  for (const side of [1,-1]) {
    const slope = [];
    for (const [i,a] of outline.entries()) {
      const b=outline[(i+1)%outline.length];
      const d=side*(position(a)-crest),e=side*(position(b)-crest);
      if (d>=0) slope.push(a);
      if (d*e<0) slope.push(mix(a,b,d/(d-e)));
    }
    const points=slope.map(([x,z])=>new THREE.Vector2(x,z));
    for (const [a,b,c] of THREE.ShapeUtils.triangulateShape(points,[])) {
      batch.face(above(slope[a]),above(slope[b]),above(slope[c]),fill);
    }
  }
  for (const [i,a] of outline.entries()) {
    const b=outline[(i+1)%outline.length];
    const d=position(a)-crest,e=position(b)-crest;
    let segment=d*e<0?[a,mix(a,b,d/(d-e)),b]:[a,b];
    if (model?.atticRecess?.includes(i)) {
      const bay=model.edgeFaces[i].apartmentBays.at(-1);
      const frame=wallFrame(a,b,base), gap=bay.width/2/frame.length;
      const left=mix(a,b,bay.at-gap),right=mix(a,b,bay.at+gap);
      const back=([x,y,z])=>[x-frame.nx*bay.inset,y,z-frame.nz*bay.inset];
      for(let j=1;j<segment.length;j++){
        const p=above(segment[j-1]),q=above(segment[j]);
        const extend=([x,y,z])=>[x+frame.nx*.4,y,z+frame.nz*.4];
        const lip=pt=>{const v=extend(pt);v[1]-=.13;return v;};
        batch.quad(p,q,extend(q),extend(p),fill);
        batch.quad(extend(p),extend(q),lip(q),lip(p),fill);
      }
      for(const pt of [left,right]){
        const high=above(pt),low=[pt[0],base,pt[1]];
        batch.quad(high,low,back(low),back(high),wall);
      }
      const deck=[left[0],base,left[1]],other=[right[0],base,right[1]];
      batch.quad(deck,other,back(other),back(deck),wall);
      const center=segment[1];
      for(const [p,q] of [[left,center],[center,right]]) {
        const P=above(p),Q=above(q);
        batch.quad(back([p[0],base,p[1]]),back([q[0],base,q[1]]),back(Q),back(P),wall);
        batch.quad(P,Q,back(Q),back(P),fill);
      }
      segment=[a,left,right,b];
    }
    for (let j=1;j<segment.length;j++) {
      if(j===2 && segment.length===4)continue;
      const p=segment[j-1],q=segment[j];
      batch.quad([p[0],base,p[1]],[q[0],base,q[1]],above(q),above(p),wall);
    }
  }
}

function hippedRoof(roofBatch, polygon, outline, base, rise, fill, mode, wall, ridgeTo = null, model=null) {
  if(mode==='shed'){
    const side=model.highSide;
    const h=i=>base+((i===side || i===(side+1)%4)?rise:0);
    const pts=outline.map(([x,z],i)=>[x,h(i),z]);
    roofBatch.quad(...pts,fill);
    for(let i=0;i<4;i++){
      const j=(i+1)%4, f=wallFrame(outline[i],outline[j],base);
      const a=pts[i],b=pts[j],c=f.point(0,h(i)-base,.23),d=f.point(f.length,h(j)-base,.23);
      if(h(i)>base || h(j)>base)roofBatch.quad(f.point(0,0),f.point(f.length,0),b,a,wall);
      roofBatch.quad(a,b,d,c,fill);
      roofBatch.quad(c,d,[d[0],d[1]-.09,d[2]],[c[0],c[1]-.09,c[2]],fill);
    }
    return;
  }
  if (rise <= 0.25) {
    polygon(roofBatch, [outline], base + rise, fill);
    return;
  }
  if (mode === 'profiledGable' && ridgeTo) {
    gableOverOutline(roofBatch,outline,base,rise,fill,wall,ridgeTo,model);
    return;
  }
  const x = outline.reduce((sum, p) => sum + p[0], 0) / outline.length;
  const z = outline.reduce((sum, p) => sum + p[1], 0) / outline.length;
  const eaves = outline.map(([px, pz]) => {
    const overhang = 0.31 / Math.max(1, Math.hypot(px - x, pz - z));
    return [px + (px - x) * overhang, pz + (pz - z) * overhang];
  });
  if (model?.edgeFaces && outline.length===4) {
    // Offset both adjacent wall planes. Scaling radially almost removes the
    // drip edge on the long sides of a narrow block.
    for(let i=0;i<4;i++){
      const p=outline[i],before=wallFrame(outline[(i+3)%4],p,base),after=wallFrame(p,outline[(i+1)%4],base);
      const factor=.29/(1+before.nx*after.nx+before.nz*after.nz);
      eaves[i]=[p[0]+factor*(before.nx+after.nx),p[1]+factor*(before.nz+after.nz)];
    }
    const pt=([x,z],dy)=>[x,base+dy,z];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      roofBatch.quad(pt(eaves[i],0),pt(eaves[j],0),pt(eaves[j],-.10),pt(eaves[i],-.10),fill);
      roofBatch.quad(pt(outline[i],-.10),pt(outline[j],-.10),pt(eaves[j],-.10),pt(eaves[i],-.10),wall);
    }
  }
  let ridge;
  if (outline.length === 4) {
    // The ridge follows the longer axis of the mapped building.
    let [a, b, c, d] = eaves;
    const length = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (ridgeTo) {
      // Ridge direction set by observation: [nx, nz] of the street wall and 'along' | 'across'.
      const [nx, nz, how] = ridgeTo;
      const across = (p, q) => Math.abs((q[0] - p[0]) * nx + (q[1] - p[1]) * nz) / Math.max(1e-6, length(p, q));
      const abAcross = across(a, b) > across(b, c);
      if (abAcross !== (how === 'across')) [a, b, c, d] = [b, c, d, a];
    } else if (length(a, b) < length(b, c)) [a, b, c, d] = [b, c, d, a];
    const t = Math.min(0.43, length(b, c) * 0.41 / length(a, b));
    const m = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2];
    const n = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    const peak = f => [THREE.MathUtils.lerp(m[0], n[0], f), base + rise, THREE.MathUtils.lerp(m[1], n[1], f)];
    const ground = p => [p[0], base, p[1]];
    const gabled = mode === 'gable';
    const first = peak(gabled ? 0 : t);
    const last = peak(gabled ? 1 : 1 - t);
    roofBatch.quad(ground(a), ground(b), last, first, fill);
    const end = gabled ? wall : fill.clone().multiplyScalar(0.91);
    roofBatch.face(ground(b), ground(c), last, end);
    roofBatch.quad(ground(c), ground(d), first, last, fill);
    roofBatch.face(ground(d), ground(a), first, end);
    return;
  }
  ridge = outline.map(([px, pz]) => [x + (px - x) * 0.72, z + (pz - z) * 0.72]);
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    roofBatch.quad([eaves[i][0], base, eaves[i][1]], [eaves[j][0], base, eaves[j][1]],
      [ridge[j][0], base + rise, ridge[j][1]], [ridge[i][0], base + rise, ridge[i][1]], fill);
  }
  polygon(roofBatch, [ridge], base + rise, fill);
}

function frontOf(frames, bearing) {
  const angle = bearing * Math.PI / 180;
  const x = Math.sin(angle);
  const z = -Math.cos(angle);
  return frames.reduce((best, frame) => {
    const alignment = Math.max(0, frame.nx * x + frame.nz * z);
    const score = frame.length * Math.pow(alignment, 6);
    return score > best.score ? { frame, score } : best;
  }, { frame: frames[0], score: 0 }).frame;
}

function houseWindows(batch, frame, model, stone, isFront) {
  const { length } = frame;
  const { eave, rows, shape } = model;
  const columns = isFront && model.bays
    ? Math.min(model.bays, Math.max(1, Math.floor(length / 1.65)))
    : Math.max(1, Math.round((length - 0.7) / 3.1));
  const spacing = length / columns;
  if (spacing < 1.1) return;
  for (let i = 0; i < columns; i++) {
    const pos = (i + 0.5) * spacing;
    const entry = isFront && Math.abs(i - (columns - 1) / 2) < 0.6;
    const wide = model.form === 'schoolblock' || model.form === 'industrial';
    const width = Math.min(wide ? 2.45 : 1.40, spacing * (wide ? 0.65 : 0.51));
    const floor = (eave - 0.81) / rows;
    for (let row = 0; row < rows; row++) {
      if (row > 0 && entry && model.portal === 'arch' && rows === 2) continue;
      const y = 0.85 + row * floor;
      const tint = glassTints[(i + 3 * row) % glassTints.length];
      const shopfront = (shape === 'shops' || model.shops || model.form === 'retail') && row === 0 && isFront;
      const decorated = row === 0 && (shape === 'redHouse' || shape === 'blueBelt');
      if (row === 0 && entry) {
        doorAt(batch, frame, pos, 0.25, shape === 'clinic' ? 1.8 : 1.15, 2.1, 0, stone, shadow);
        if (shape === 'clinic') block(batch, frame, pos - 2.2, pos + 2.2, 2.48, 2.72, -0.04, 1.5, stone);
      } else {
        windowAt(batch, frame, pos, y, shopfront ? spacing * 0.74 : width, Math.min(floor * 0.56, 1.97),
          0, stone, tint, { decorated, tall: wide });
      }
      if (row === rows - 1 && row > 0 && isFront &&
          (shape === 'redHouse' || shape === 'blueBelt' || shape === 'loggiaHouse') &&
          (i === 1 || i === columns - 2)) {
        balcony(batch, frame, pos, y - 0.50, Math.min(spacing * 0.72, 2.15), stone);
      }
    }
  }
}

function recess(batch, frame, left, right, bottom, top, depth, wall, openAbove = false) {
  const at = frame.point;
  const jamb = wall.clone().multiplyScalar(0.78);
  const lintel = wall.clone().multiplyScalar(0.60);
  batch.quad(at(left, bottom), at(left, bottom, depth), at(left, top, depth), at(left, top), jamb);
  batch.quad(at(right, bottom, depth), at(right, bottom), at(right, top), at(right, top, depth), jamb);
  if (!openAbove) batch.quad(at(left, top), at(left, top, depth), at(right, top, depth), at(right, top), lintel);
  batch.quad(at(left, bottom), at(right, bottom), at(right, bottom, depth), at(left, bottom, depth), wall);
}

function timberPanel(batch, frame, left, right, low, high, seam) {
  const spacing = 0.205;
  for (let y = Math.ceil(low / spacing) * spacing; y + 0.019 <= high; y += spacing) {
    plane(batch, frame, left, right, y, y + 0.019, 0.007, seam);
  }
}

function residentialFace(plaster, details, frame, model, wall, trim, roof, foundation, isFront) {
  const { length } = frame;
  const { eave, rows, facade } = model;
  const timber = facade === 'timber';
  const classical = facade === 'classical';
  const modern = facade === 'modern';
  const cottage = timber && rows === 1;
  const plinth = cottage ? 0.41 : 0.53;
  const baseColor = wall.clone().multiplyScalar(timber ? 0.54 : 0.48);
  plane(plaster, frame, 0, length, foundation, plinth, 0, baseColor);
  if (length < 2.8) {
    plane(plaster, frame, 0, length, plinth, eave, 0, wall);
    return;
  }

  const dims = isFront ? model.bays : undefined;
  const spacing = model.baySpacing * (isFront ? 1 : 1.19);
  const columns = Math.min(Math.max(1, Math.floor(length / 1.45)), dims || Math.max(1, Math.round(length / spacing)));
  const pitch = length / columns;
  const doors = isFront ? Math.min(model.entrances, columns) : 0;
  const balconyRows = isFront && (modern || (classical && rows >= 3 && doors > 1));
  const entryBays = new Set(Array.from({ length: doors }, (_, i) => Math.floor(columns * (i + 0.5) / doors)));
  const story = (eave - plinth) / rows;
  const depth = timber ? -0.105 : -0.185;
  const seam = wall.clone().multiplyScalar(0.72);
  const wash = wall.clone().multiplyScalar(0.93);
  const field = (left, right, low, high, fill) => {
    if (right - left < 0.005 || high - low < 0.005) return;
    plane(plaster, frame, left, right, low, high, 0, fill);
    if (timber) timberPanel(details, frame, left, right, low, high, seam);
  };

  for (let row = 0; row < rows; row++) {
    const low = plinth + row * story;
    const high = low + story;
    for (let bay = 0; bay < columns; bay++) {
      const from = bay * pitch;
      const to = from + pitch;
      const middle = from + pitch * 0.5;
      const isDoor = row === 0 && entryBays.has(bay);
      const isBalcony = balconyRows && row > 0 && !entryBays.has(bay) && (bay + 1) % 3 === 0;
      const stairsWindow = !timber && row > 0 && entryBays.has(bay) && !model.portal;
      const wideWindow = cottage && columns <= 4;
      const width = Math.min(pitch * (isDoor ? 0.60 : 0.55), isDoor ? 1.38 : wideWindow ? 1.41 : modern ? 1.64 : 1.30);
      const bottom = isDoor ? low : low + (isBalcony ? 0.12 : stairsWindow ? 0.48 : cottage ? 0.50 : 0.61);
      const rise = isDoor ? 1.98 : isBalcony ? 2.04 : cottage ? 1.17 : stairsWindow ? 1.76 : 1.49;
      const top = Math.min(high - 0.30, bottom + rise);
      const left = middle - width / 2;
      const right = middle + width / 2;
      const colorOnBay = (row === 0 && classical) || ((bay + row * 3) % 7 === 5) ? wash : wall;
      field(from, left, low, high, colorOnBay);
      field(right, to, low, high, colorOnBay);
      field(left, right, top, high, colorOnBay);
      field(left, right, low, bottom, colorOnBay);
      recess(details, frame, left, right, bottom, top, depth, wall);
      if (isDoor) {
        doorAt(details, frame, middle, bottom, width, top - bottom, depth, trim, shadow);
        if (!model.portal) {
          const span = Math.min(pitch - 0.24, width + (timber ? 0.80 : 1.13));
          if (timber && columns > 1) {
            entrancePorch(details, frame, middle, span, top + 0.29, trim, roof);
          } else {
            block(details, frame, middle - span / 2, middle + span / 2, top + 0.12, top + 0.27, -0.02, 0.94, roof);
            stairs(details, frame, middle - span / 2, middle + span / 2, plinth, 0.08, 3, baseColor);
          }
        }
      } else {
        const tint = glassTints[(bay * 3 + row * 2 + columns) % glassTints.length];
        windowAt(details, frame, middle, bottom, width, top - bottom, depth, trim, tint,
          { tall: stairsWindow || isBalcony });
        if (timber) {
          const frameTop = top + 0.072;
          block(details, frame, left - 0.14, right + 0.14, frameTop, frameTop + 0.087, -0.012, 0.088, trim);
          for (const side of [left, right]) {
            block(details, frame, side - 0.040, side + 0.040, bottom - 0.052, frameTop, -0.016, 0.064, trim);
          }
        } else if (classical && isFront) {
          block(details, frame, left - 0.10, right + 0.10, top + 0.055, top + 0.133, 0, 0.098, trim);
        }
        if (isBalcony) {
          balcony(details, frame, middle, low + 0.09, Math.min(2.2, pitch * 0.76), trim);
        }
      }
    }
    if (classical && row > 0) {
      block(details, frame, -0.032, length + 0.032, low - 0.085, low + 0.016, 0, 0.105, trim);
    }
    if (modern && row > 0) {
      plane(details, frame, 0, length, low - 0.018, low + 0.014, 0.011, wash);
    }
  }
  if (isFront && length > 5.5) {
    const pipe = roof.clone().multiplyScalar(0.78);
    for (const end of [0.23, length - 0.23]) {
      block(details, frame, end - 0.032, end + 0.032, 0.49, eave - 0.16, 0.08, 0.151, pipe);
    }
  }
}

// Each photographed elevation supplies the positions of its own openings and trim.
// A porch projects downhill or uphill from the wall. Size its flight at the
// outer tread, and seat both edges of the concrete base into the slope.
export function fitEntrance(entry,frame,ground,base,plinth){
  const bottom=entry.bottom??plinth;
  if(bottom>2.2||entry.bay)return entry;
  const u=entry.at*frame.length,half=(entry.width??1.2)/2+.38;
  const grade=(offset,d)=>{
    const [x,,z]=frame.point(u+offset,0,d);
    return ground.heightAt(x,z)-base;
  };
  if(entry.terraceDoor||entry.steps===false&&(entry.width>3.1||bottom-grade(0,.39)<.24))return entry;
  let count=1,level,low=Infinity,delta=.18;
  const run=entry.run??.72,tread=entry.tread??.31;
  // Fit the downhill side of the footing as well as the uphill edge of
  // every tread. In particular a sloping lane can bury just one corner.
  for(;;count++){
    const d=run+tread*(count-1);
    const h=[grade(-half-(entry.leftReturn?tread*(count-1):0),d),grade(0,d),grade(half,d)];
    low=Math.min(low,...h);level=Math.max(...h);
    if(count>1)delta=Math.min(delta,(bottom-level-.03)/(count-1));
    if(bottom-level<=count*.175 || count===18)break;
  }
  const rise=Math.max(.06,Math.min(delta,(bottom-level)/count));
  return {...entry,stepGround:bottom-count*rise,stepCount:count,
    stepFloor:Math.min(low,grade(-half,0),grade(half,0))-.25};
}

function wallOpenings(face, model, length) {
  const base = face.plinth ?? 0.47;
  const floor = (model.eave - base - 0.21) / model.rows;
  const width = face.windowWidth ?? 1.12;
  const height = face.windowHeight ?? 1.55;
  const clear = x => face.glazed?.some(value => Math.abs(value - x) < 0.01);
  const windows = face.windows.flatMap((positions, row) => positions.map((position, index) => {
    const sill = face.sills?.[row] ?? base + floor * (row + 0.24);
    const tall = clear(position);
    // `wide`: axes with wider (three-sash) windows of `wideWidth`, as in typical-series apartment blocks
    const wide = face.wide?.some(value => Math.abs(value - position) < 0.002);
    // `widths`: per-row window width (small stair-landing windows, attic vents of series blocks)
    const widths=face.widths?.[row];
    const rowWidth = face.axisWidths?.find(([at])=>Math.abs(at-position)<.001)?.[1] ?? (Array.isArray(widths)?widths[index]:widths);
    const arch6=row===0 && face.arched6?.includes(position);
    const half = ((arch6?face.archWidth6:null) ?? rowWidth ?? (wide ? face.wideWidth ?? width * 1.5 : width)) * (tall ? 0.78 : 0.5);
    return { u: position * length, bottom: sill, top: sill + (arch6?1.31:face.heights?.[row] ?? height) + (tall ? 0.15 : 0),
      half, radius: arch6 ? Math.min(.93,half*.89) : face.archRows?.includes(row) ? half * 0.88 : 0, row, index, kind: 'window' };
  }));
  const doors = (face.entries || []).map(entry => {
    const bottom = entry.bottom ?? base;
    const top = bottom + (entry.height ?? 2.04);
    return { u: entry.at * length, bottom, top, half: (entry.width ?? 1.20) / 2,
      radius: entry.arc || 0, depth: entry.deepArch ? -.84 : entry.arc ? -0.55 : -0.17,
      outline: entry, kind: 'door' };
  });
  const recesses = (face.apartmentBays || []).filter(bay => bay.inset).map(bay => ({
    u: bay.at * length, bottom: bay.base, top: bay.openAbove ? model.eave : bay.base + bay.height,
    half: bay.width / 2, radius: 0, kind: 'loggia', outline: bay,
  }));
  const balconyDoors = (face.apartmentBays || []).filter(bay => bay.access && !bay.inset).map(bay => ({
    u: bay.at * length, bottom: bay.base + .035, top: bay.base + Math.min(2.16, bay.height - .08),
    half: Math.min(2.12, bay.width - .20) / 2, radius: 0, kind: 'balconyAccess',
  }));
  const passages = (face.passages || []).map(passage => ({
    u: passage.at * length, bottom: -4, top: passage.height,
    half: passage.width / 2, radius: passage.arc || 0, kind: 'through',
  }));
  // The cut behind the corner library is a shopfront set back at ground level.
  if(face.komm?.recess)passages.push({...face.komm.recess,bottom:-4,radius:0,kind:'through'});
  return [...windows, ...doors, ...recesses, ...balconyDoors, ...passages];
}

function gapAt(opening, y) {
  const t = opening.radius && y > opening.top ? Math.min(1, (y - opening.top) / opening.radius) : 0;
  return opening.half * Math.sqrt(Math.max(0, 1 - t * t));
}

function traceWall(batch, frame, bottom, top, position, gap, gaps, fill, depth = 0, limits) {
  const openings = gaps.filter(g => g.bottom <= position && g.top + g.radius > position)
    .sort((a, b) => a.u - b.u);
  const at = frame.point;
  const [fromLow, stopLow, fromHigh, stopHigh] = limits || [0, frame.length, 0, frame.length];
  let low = fromLow;
  let high = fromHigh;
  for (const hole of openings) {
    const leftLow = Math.min(stopLow, hole.u - gapAt(hole, bottom) - gap);
    const leftHigh = Math.min(stopHigh, hole.u - gapAt(hole, top) - gap);
    if (leftLow > low || leftHigh > high) {
      batch.quad(at(low, bottom, depth), at(Math.max(low, leftLow), bottom, depth),
        at(Math.max(high, leftHigh), top, depth), at(high, top, depth), fill);
    }
    low = Math.min(stopLow, Math.max(low, hole.u + gapAt(hole, bottom) + gap));
    high = Math.min(stopHigh, Math.max(high, hole.u + gapAt(hole, top) + gap));
  }
  if (low < stopLow || high < stopHigh) {
    batch.quad(at(low, bottom, depth), at(stopLow, bottom, depth),
      at(stopHigh, top, depth), at(high, top, depth), fill);
  }
}

function exposedPlaster(batch, frame, holes, marks, base, eave) {
  for (const [index, [center, y, width, height, paint]] of marks.entries()) {
    const bottom = Math.max(base + 0.011, y - height / 2);
    const top = Math.min(eave - 0.20, y + height / 2);
    if (top <= bottom) continue;
    const edge = y => {
      const t = (y - bottom) / (top - bottom);
      const taper = 0.25 + 0.75 * Math.sin(Math.PI * t) ** 0.6;
      const u = center * frame.length + Math.sin(t * 17 + index) * width * 0.09;
      const reach = width * taper * (0.43 + 0.08 * Math.cos(t * 21 + index));
      return [THREE.MathUtils.clamp(u - reach, 0, frame.length), THREE.MathUtils.clamp(u + reach, 0, frame.length)];
    };
    const cuts = new Set(Array.from({ length: 9 }, (_, i) => bottom + (top - bottom) * i / 8));
    for (const hole of holes) {
      for (const edge of [hole.bottom, hole.top, hole.top + hole.radius]) {
        if (edge > bottom && edge < top) cuts.add(edge);
      }
    }
    const steps = [...cuts].sort((a, b) => a - b);
    const fill = color(paint);
    for (let i = 1; i < steps.length; i++) {
      const a = steps[i - 1], b = steps[i];
      traceWall(batch, frame, a, b, (a + b) / 2, 0.028, holes, fill,
        0.014 + (index % 7) * 0.001, [...edge(a), ...edge(b)]);
    }
  }
}

function stoneCorners(batch, frame, base, eave, stone) {
  const colorDark = stone.clone().multiplyScalar(0.91);
  for (let y = base, i = 0; y < eave - 0.22; y += 0.44, i++) {
    const width = i % 2 === 0 ? 0.61 : 0.46;
    const end = Math.min(eave - 0.19, y + 0.406);
    block(batch, frame, 0.013, width, y, end, 0, 0.075, i % 3 === 0 ? colorDark : stone);
    block(batch, frame, frame.length - width, frame.length - 0.013, y, end, 0, 0.075,
      i % 3 === 0 ? colorDark : stone);
  }
}

function archTrim(batch, frame, u, y, radius, height, trim, offset = 0) {
  const at = frame.point;
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * i / 13;
    const b = Math.PI * (i + 1) / 13;
    batch.quad(at(u + radius * Math.cos(a), y + height * Math.sin(a), offset + 0.045),
      at(u + radius * Math.cos(b), y + height * Math.sin(b), offset + 0.045),
      at(u + (radius + 0.17) * Math.cos(b), y + (height + 0.14) * Math.sin(b), offset + 0.09),
      at(u + (radius + 0.17) * Math.cos(a), y + (height + 0.14) * Math.sin(a), offset + 0.09), trim);
  }
}

function roundWindow(batch, frame, u, height, r, depth, stone) {
  arch(batch, frame, u, height, r + 0.075, r + 0.075, depth, stone);
  arch(batch, frame, u, height, r + 0.075, -(r + 0.075), depth, stone);
  arch(batch, frame, u, height, r, r, depth + 0.012, glass);
  arch(batch, frame, u, height, r, -r, depth + 0.012, glass);
  plane(batch, frame, u - 0.018, u + 0.018, height - r, height + r, depth + 0.023, stone);
}

function atticDormer(batch, frame, item, model, wall, roof, trim) {
  const center = item.at * frame.length;
  const width = item.width;
  const low = model.eave + model.roofRise * 0.35;
  const high = low + (item.height || 0.87);
  const depth = -(item.depth || 2.35);
  const back = depth - 1.12;
  block(batch, frame, center - width / 2, center + width / 2, item.seat6 ? model.eave : low, high, back, depth, wall);
  windowAt(batch, frame, center, low + 0.10, width * 0.72, Math.min((high - low) * 0.68, 0.60),
    depth, trim, shadow);
  if (item.kind === 'gable') {
    const peak = high + Math.min(0.67, width * 0.44);
    batch.face(frame.point(center - width / 2, high, depth), frame.point(center + width / 2, high, depth),
      frame.point(center, peak, depth), wall);
    const at = frame.point;
    batch.quad(at(center - width * 0.57, high, depth + 0.13), at(center, peak, depth + 0.13),
      at(center, peak, back), at(center - width * 0.57, high, back), roof);
    batch.quad(at(center, peak, depth + 0.13), at(center + width * 0.57, high, depth + 0.13),
      at(center + width * 0.57, high, back), at(center, peak, back), roof);
  } else {
    block(batch, frame, center - width * 0.58, center + width * 0.58, high, high + 0.085, back, depth + 0.19, roof);
  }
}

function balconyAccess(batch, frame, u, bottom, width, height, depth, trim, wall) {
  if(frame.joinery)return roomDoor(frame,u,bottom,width,height,depth,trim);
  const leaf = Math.min(width, .81);
  const sideWindow = width - leaf;
  plane(batch, frame, u - width / 2, u + width / 2, bottom, bottom + height, depth, wall);
  doorAt(batch, frame, u - sideWindow / 2, bottom, leaf - .12, height - .13, depth + .004, trim, glass);
  if (sideWindow > .25) {
    windowAt(batch, frame, u + leaf / 2, bottom + .69, sideWindow - .18, height - .82, depth + .004, trim, glass);
  }
}

function windowRecess(details, frame, hole, wall, stone, face) {
  const { u, half, bottom, top, radius } = hole;
  const depth = hole.depth ?? -0.18;
  recess(details, frame, u - half, u + half, bottom, top, depth, wall);
  if (hole.kind === 'balconyAccess') {
    balconyAccess(details, frame, u, bottom, half * 2, top - bottom, depth, stone, wall);
    return;
  }
  if (hole.kind === 'window') {
    if(face.vacant){
      plane(details,frame,u-half,u+half,bottom,top,depth,color('#151519'));
      if(!hole.row&&face.boarded?.includes(hole.index)){
        for(let y=bottom;y<top;y+=.248)block(details,frame,u-half,u+half,y,Math.min(top,y+.23),-.12,-.05,color('#978775'));
      }
      return;
    }
    const position = u / frame.length;
    const blank = face.blanked?.find(([row, at]) => hole.row === row && Math.abs(at - position) < 0.01);
    if(frame.joinery&&!blank&&!radius)return newtownWindow(frame,hole);
    const tint = glassTints[(hole.index * 2 + hole.row) % glassTints.length].clone();
    const variant=Math.round(317*position+hole.row*3+u)%11;
    if (face.surveyWindows) tint.lerp(color(variant%3 ? '#b4c2cb' : '#dbcfb6'),[.28,.11,.35,.04,.18,.19,.46,.13,.26,.39,.08][variant]);
    if (blank) {
      plane(details, frame, u - half, u + half, bottom, top, depth + 0.05, color(blank[2]));
    } else {
      if (face.surveyWindows && half>.55 && top-bottom>1 && variant%3===0) {
        const x=variant%2 ? u-half : u+half*.55;
        plane(details,frame,x,x+half*.45,bottom+.04,top-.02,depth+.037,color(variant===6?'#b4aa99':'#c9c7c2'));
      }
      if (face.surveyWindows && top-bottom<.28) {
        plane(details,frame,u-half,u+half,bottom,top,depth+.02,shadow);
        return;
      }
      if (face.photoPanes) {
        // The outer frame sits on the reveal. A trim outside the opening is hidden by the wall.
        const rail=.052;
        plane(details,frame,u-half,u-half+rail,bottom,top,depth+.078,stone);
        plane(details,frame,u+half-rail,u+half,bottom,top,depth+.078,stone);
        plane(details,frame,u-half,u+half,bottom,bottom+rail,depth+.078,stone);
        plane(details,frame,u-half,u+half,top-rail,top,depth+.078,stone);
        block(details,frame,u-half-.06,u+half+.06,bottom-.065,bottom,depth,.078,stone);
      }
      windowAt(details, frame, u, bottom, half * 2, top - bottom, depth, stone, tint,
          face.photoPanes ? {arch:Boolean(radius),clearTop:face.surveyWindows&&top-bottom<1.60,panes:half>=.94?3:half<.49?1:2,sashes:1+(hole.index+hole.row*3)%6} : {arch:Boolean(radius)});
    }
    if (face.trimMode === 'plain') return;
    const width = half + (face.windowTrim === 'wood' ? 0.12 : 0.09);
    const topColor = face.frameColor ? color(face.frameColor) : stone;
    const hasArch = radius || face.windowTrim === 'arch' || face.archWindows?.some(value => Math.abs(value - position) < 0.012);
    const lintel = hasArch ? 0.14 : 0.075;
    if (!radius) plane(details, frame, u - width, u + width, top + 0.01, top + lintel, 0.071, topColor);
    if (hasArch) archTrim(details, frame, u, top + (radius ? 0 : 0.05), half, radius || half * 0.53, stone);
    if (face.windowPediments?.some(([row, at]) => row === hole.row && Math.abs(at - position) < 0.012)) {
      pediment(details, frame, top + 0.05, u - width, u + width, 0.26, stone, stone);
    }
    if (face.windowTrim === 'wood') {
      for (const side of [u - half, u + half]) {
        block(details, frame, side - 0.059, side + 0.059, bottom - 0.065, top + lintel, 0.014, 0.075, topColor);
      }
    }
    block(details, frame, u - width, u + width, bottom - 0.082, bottom - 0.012, -0.040, 0.14, stone);
    return;
  }

  const entry = hole.outline;
  if (radius) {
    const back = wall.clone().multiplyScalar(0.51);
    plane(details, frame, u - half, u + half, bottom, top, depth, back);
    arch(details, frame, u, top, half, radius, depth, back);
    for (let step = 0; step < 12; step++) {
      const a = Math.PI * step / 12;
      const b = Math.PI * (step + 1) / 12;
      const at = frame.point;
      const edge = angle => [u + half * Math.cos(angle), top + radius * Math.sin(angle)];
      const p = edge(a);
      const q = edge(b);
      details.quad(at(...p), at(...p, depth), at(...q, depth), at(...q), back);
    }
    archTrim(details, frame, u, top, half, radius, stone);
    for (const side of [u - half, u + half]) {
      block(details, frame, side - 0.10, side + 0.10, bottom, top, 0.01, 0.14, stone);
    }
  }
  if (entry.passage) {
    if (face.fireFlights || face.metalSteps) doorAt(details,frame,u,bottom,half*2,Math.min(2.12,top-bottom),depth,stone,entry.paint?color(entry.paint):shadow);
    return;
  }
  const doorWidth = radius ? half * 1.40 : half * 2;
  if(entry.bay){
    const paint=color(entry.paint);
    block(details,frame,u-half-.07,u+half+.07,bottom,top+.06,.018,.091,metal);
    for(let j=0;j<10;j++){
      const y=bottom+(top-bottom)*j/10;
      plane(details,frame,u-half,u+half,y,y+(top-bottom)/10-.017,.104,paint);
    }
    block(details,frame,u-half-.12,u+half+.12,top+.048,top+.177,.02,.27,stone);
    return;
  }
  const doorHeight = entry.leaf || Math.min(top - bottom, 2.13);
  if(entry.komm&&frame.joinery)return kommPorch(details,frame,hole,entryLeaf,doorHeight);
  if(frame.joinery&&!radius)entryLeaf(frame,hole,doorHeight);
  else doorAt(details, frame, u, bottom, doorWidth, doorHeight, depth, stone,
    entry.paint ? color(entry.paint) : shadow);
  if (entry.transom) {
    windowAt(details, frame, u, entry.transom[0], entry.transom[1], entry.transom[2], depth,
      stone, glass);
  }
  if (entry.canopy === 'hip') {
    const cover = half + 0.31;
    const y = top + 0.13;
    const at = frame.point;
    const cap = color(entry.canopyColor || '#65574b');
    details.face(at(u - cover, y, 0.92), at(u + cover, y, 0.92), at(u, y + 0.49, 0.34), cap);
    details.face(at(u - cover, y, 0), at(u - cover, y, 0.92), at(u, y + 0.49, 0.34), cap);
    details.face(at(u + cover, y, 0.92), at(u + cover, y, 0), at(u, y + 0.49, 0.34), cap);
  } else if (entry.canopy) {
    block(details, frame, u - half - 0.32, u + half + 0.32, top + 0.18, top + 0.29, 0, 1.1, stone);
  }
  if (entry.stepGround != null) {
    const rise=bottom-entry.stepGround;
    const count=entry.stepCount??Math.max(1,Math.ceil(rise/.165));
    const run=entry.run??.72,tread=entry.tread??.31;
    details.flight?.(frame,u-half-.38,u+half+.38,run,tread,bottom,rise/count,count);
    for (let i=0;i<count;i++) {
      const front=run+i*tread, top=bottom-i*rise/count;
      // Side approach. Wrap the tread round the corner and give its return the
      // same height in both viewers, so the lane meets the lowest riser first.
      const left=u-half-.38-(entry.leftReturn?i*tread:0);
      const foot=entry.stepFloor??entry.stepGround-.34;
      block(details,frame,left,u+half+.38,foot,top,i?front-tread:0,front,stone);
      if(entry.leftReturn&&i){
        block(details,frame,left,left+tread,foot,top,0,front-tread,stone);
        details.flight?.(frame,left,left+tread,front,tread,top,rise/count,count-i);
      }
      if (count>3) for (const side of entry.leftReturn?[u+half+.32]:[u-half-.32,u+half+.32]) {
        block(details,frame,side-.026,side+.026,top,top+.86,front-.045,front+.01,metal);
        const v=frame.point;
        const k=i?tread:run, delta=i ? rise/count : 0;
        details.quad(v(side,top+.85,front),v(side,top+.85+delta,front-k),
          v(side,top+.91+delta,front-k),v(side,top+.91,front),metal);
      }
    }
  } else if (entry.steps !== false) stairs(details, frame, u - half - 0.21, u + half + 0.21, bottom, 0.02, 3, stone);
}

function riverMural(batch, frame, eave, roofRise) {
  const y0 = 0.86;
  const height = eave - y0 + roofRise * 0.82;
  let layer = 0.02;
  function patch(points, paint) {
    layer += 0.005;
    const shell = points.map(([x, y]) => new THREE.Vector2(x, y));
    const triangles = THREE.ShapeUtils.triangulateShape(shell, []);
    const vertices = points.map(([x, y]) => frame.point(frame.length * x, y0 + height * y, layer));
    const fill = color(paint);
    for (const [i, j, k] of triangles) batch.face(vertices[i], vertices[j], vertices[k], fill);
  }
  patch([[.105,0],[.914,0],[.914,.74],[.50,.977],[.105,.74]], '#256786');
  patch([[.105,.45],[.105,.67],[.25,.68],[.313,.78],[.409,.71],[.5,.89],[.575,.74],[.704,.83],[.914,.63],[.914,.50]], '#5997a0');
  patch([[.322,.77],[.409,.71],[.50,.89],[.552,.78],[.478,.81],[.416,.728]], '#d5dfcb');
  patch([[.546,.735],[.704,.83],[.79,.74],[.699,.765],[.630,.70]], '#c5d2bf');
  patch([[.105,.36],[.105,.62],[.245,.53],[.373,.61],[.454,.50],[.554,.57],[.725,.55],[.832,.62],[.914,.534],[.914,.29]], '#43846a');
  patch([[.105,.27],[.225,.42],[.404,.48],[.533,.42],[.475,.34],[.321,.32],[.444,.17],[.605,.09],[.59,0],[.252,0],[.298,.16],[.155,.18]], '#5f9555');
  patch([[.557,.48],[.785,.57],[.914,.47],[.914,0],[.593,0],[.66,.16],[.625,.34]], '#467848');
  patch([[.105,.0],[.105,.245],[.154,.252],[.286,.242],[.32,.13],[.236,.0]], '#648b42');
  patch([[.421,.537],[.541,.481],[.508,.391],[.365,.36],[.436,.29],[.548,.271],[.667,.212],[.693,.142],[.814,.099],[.864,0],[.695,0],[.677,.056],[.556,.109],[.523,.177],[.346,.228],[.289,.317],[.328,.4],[.456,.43]], '#4ba8af');
  patch([[.449,.43],[.496,.405],[.451,.381],[.343,.351],[.372,.31],[.34,.31],[.317,.339],[.334,.379]], '#b3d2bf');
  patch([[.714,.028],[.803,.073],[.822,.066],[.861,.028],[.866,0],[.787,0]], '#487a92');
  patch([[.137,.09],[.223,.18],[.210,.077],[.267,.027],[.254,0],[.12,0]], '#ad8b4e');
  patch([[.690,.402],[.801,.464],[.83,.426],[.781,.386],[.743,.292],[.678,.27]], '#91a25b');
  patch([[.772,.23],[.83,.282],[.868,.294],[.903,.241],[.903,.118],[.827,.148]], '#aa9e4e');
  patch([[.541,.176],[.575,.202],[.609,.195],[.634,.15],[.609,.134]], '#b89c48');
}

// Light sheet fixed to the wall above an individual balcony. Its drip edge
// and side brackets stop below the main eave, even on the uppermost floor.
function balconyHood(batch,frame,lo,hi,depth,y,brackets) {
  const at=frame.point;
  const fill=color('#878886'),edge=color('#686a69');
  const z=depth+.095, h=y+.14;
  const a=lo-.045,b=hi+.045;
  batch.quad(at(a,h,0),at(b,h,0),at(b,y,z),at(a,y,z),fill);
  block(batch,frame,a,b,y-.048,y+.009,z-.028,z+.01,edge);
  block(batch,frame,a,b,h-.015,h+.06,.002,.026,edge);
  for(const x of [a,b]){
    batch.quad(at(x,h-.05,0),at(x,h,0),at(x,y,z),at(x,y-.05,z),edge);
    if(brackets)batch.quad(at(x,h-.54,0),at(x,h-.47,0),at(x,y-.01,z*.84),at(x,y-.08,z*.84),metal);
  }
}

// Use the same openings for the wall returns, roof polygon and metal edging.
function roofNotches(face, length) {
  return (face?.apartmentBays || []).filter(b => b.openAbove).sort((a,b) => a.at-b.at)
    .map(b => [b.at*length-b.width/2, b.at*length+b.width/2, -b.inset]);
}

function apartmentBay(details, frame, bay, wall, stone, eave) {
  const u = bay.at * frame.length;
  const left = bay.corner === 'start' ? 0 : u - bay.width / 2;
  const right = bay.corner === 'end' ? frame.length : u + bay.width / 2;
  const low = bay.base;
  const high = bay.openAbove ? eave : low + bay.height;
  const front = Math.max(0, bay.depth);
  const back = bay.inset ? -bay.inset : 0;
  const trim = bay.paint ? color(bay.paint) : stone;
  const glazingTint = bay.glazing ? color(bay.glazing) : glass;
  const parapet = low + (bay.railHeight ?? .83);
  const glazingTop = high - (bay.header ?? .075);
  const at = frame.point;
  if (bay.inset) {
    recess(details, frame, left, right, low, high, back, wall, bay.openAbove);
    plane(details, frame, left, right, low, high, back, wall.clone().multiplyScalar(.69));
    if (bay.access) {
      balconyAccess(details, frame, u, low + .035, Math.min(bay.width - .20, 2.28), bay.height - .18,
        back + .012, stone, wall.clone().multiplyScalar(.69));
      if (bay.roomLights) {
        for(const sign of [-1,1]) windowAt(details,frame,u+sign*bay.width*.34,low+.7,1.03,1.34,
          back+.012,stone,glass,{panes:2,clearTop:true});
      }
    } else {
      windowAt(details, frame, u + bay.width * .09, low + .39, bay.width * .64, high - low - .62,
        back + .012, stone, glass, { tall: true });
    }
  }
  const frameColor = bay.frame ? color(bay.frame) : trim;
  if (bay.curved || bay.bevel) {
    // A straight run turns through a quarter circle at one jamb on Mira 2.
    // The central balcony on Mira 14 instead has two straight diagonal cheeks.
    const radius = Math.min(front * .92, bay.width * .35);
    const path = [];
    if (bay.bevel) {
      path.push([left,.28], [left+1.08,front], [right-1.08,front], [right,.28]);
    } else {
      const start = bay.roundSide === 'start';
      const sign = start ? 1 : -1, end = start ? left : right;
      for (let i = 0; i <= 6; i++) {
        const theta = i * Math.PI / 12;
        path.push([end + sign*radius*(1-Math.cos(theta)), front-radius*(1-Math.sin(theta))]);
      }
      path.push([start ? right : left,front]);
      if (!start) path.reverse();
    }
    const glazed = bay.panel === 'glazed';
    for (let i=1; i<path.length; i++) {
      const [a,d] = path[i-1], [b,e] = path[i];
      const cap = y => details.quad(at(a,y,0),at(b,y,0),at(b,y,e),at(a,y,d),trim);
      cap(low-.16);
      cap(low);
      details.quad(at(a,low-.16,d),at(b,low-.16,e),at(b,parapet,e),at(a,parapet,d),trim);
      if (glazed) {
        cap(high);
        details.quad(at(a,parapet,d),at(b,parapet,e),at(b,glazingTop,e),at(a,glazingTop,d),glazingTint);
        details.quad(at(a,glazingTop,d),at(b,glazingTop,e),at(b,high,e),at(a,high,d),trim);
        const n=Math.max(1,Math.round(Math.hypot(b-a,e-d)/.66));
        for(let j=0;j<n;j++) {
          if (i%2===0 && b-a<.4) continue;
          const x=a+(b-a)*j/n, depth=d+(e-d)*j/n;
          block(details,frame,x-.024,x+.024,parapet,glazingTop,depth-.03,depth+.03,frameColor);
        }
      }
    }
    for (const [edge,depth] of [path[0],path.at(-1)]) {
      const side=(y,h,c)=>details.quad(at(edge,y,0),at(edge,y,depth),at(edge,h,depth),at(edge,h,0),c);
      side(low-.16,parapet,trim);
      if (glazed) {
        side(parapet,glazingTop,glazingTint);
        side(glazingTop,high,trim);
      }
    }
    return;
  }
  if(frame.joinery?.face.komm?.survey||frame.joinery?.face.survey){
    kommBalcony(frame,bay,eave,false);
    return;
  }
  if(frame.joinery)balconyContents(frame,bay,left,right,low,high,front);
  if (bay.depth > .02) block(details, frame, left, right, low - .16, low, -.025, front + .07, trim);
  if (bay.cover==='canopy') balconyHood(details,frame,left,right,front,high-.19,true);
  if (bay.panel === 'rail') {
    rails(details, frame, left, right, low, front - .025);
    if (bay.screen) {
      for (const x of [left,right-bay.width*.31]) {
        block(details,frame,x,x+bay.width*.31,low+.08,low+.87,front,front+.035,color(bay.screen));
      }
    }
    for (const side of [left, right]) {
      block(details, frame, side - .023, side + .023, low + .86, low + .923, 0, front, metal);
      if(bay.cover==='open'){
        block(details,frame,side-.02,side+.02,low+.10,low+.14,0,front,metal);
        for(let d=.09;d<front;d+=.19)block(details,frame,side-.014,side+.014,low+.12,low+.9,d-.014,d+.014,metal);
      }
    }
    return;
  }
  const parapetDepth = Math.max(front, .016);
  if(frame.joinery)balconyApron(frame,bay,left,right,low,parapet,parapetDepth,trim);
  else block(details, frame, left, right, low, parapet, parapetDepth - .08, parapetDepth, trim);
  if (bay.metalRail) {
    block(details,frame,left,right,low+.89,low+.94,front-.04,front+.02,metal);
    for (const x of [left,u,right]) block(details,frame,x-.023,x+.023,parapet,low+.92,front-.04,front,metal);
    for (const x of [left,right]) block(details,frame,x-.023,x+.023,low+.89,low+.94,0,front,metal);
  }
  const closedSides = [left, right].filter(edge => !bay.corner || edge !== (bay.corner === 'start' ? left : right));
  for (const side of closedSides) {
    details.quad(at(side, low, 0), at(side, low, parapetDepth),
      at(side, parapet, parapetDepth), at(side, parapet, 0), trim);
  }
  if (bay.panel === 'glazed') {
    const glazing = parapetDepth - .015;
    const top = glazingTop;
    if(frame.joinery)balconyGlass(frame,bay,left,right,parapet+.025,top,glazing,closedSides,frameColor);
    else windowAt(details, frame, u, parapet + .025, bay.width - .095, top - parapet, glazing, frameColor, glazingTint,
        { panes: bay.panes ?? Math.max(2, Math.round(bay.width / .62)), sashes:bay.frame && 1+Math.round(low*7+u)%6 });
    for (const side of closedSides) {
      if(!frame.joinery)details.quad(at(side, parapet, 0), at(side, parapet, glazing), at(side, top, glazing), at(side, top, 0), glazingTint);
    }
    if (bay.cover==='awning') {
      // Glazed infill tapers up to the flashing. There is no concrete slab at the top.
      for (const x of closedSides) details.face(at(x,top,0),at(x,top+.14,0),at(x,top,glazing),frameColor);
      balconyHood(details,frame,left,right,front,top,false);
    } else if (front > .02) block(details, frame, left, right, top, high, -.024, front + .04, trim);
  }
}

function cornerBalconies(batch, frames, elevations, stone,model) {
  if (!elevations) return;
  for (const [i, frame] of frames.entries()) {
    const next = (i + 1) % frames.length;
    const adjacent = elevations[next]?.apartmentBays;
    if (!adjacent?.some(bay => bay.corner === 'start')) continue;
    for (const bay of elevations[i]?.apartmentBays || []) {
      if (bay.customCorner || bay.corner !== 'end' || !adjacent.some(other => other.corner === 'start' && other.base === bay.base)) continue;
      const anchor = y => frame.point(frame.length, y);
      const left = y => frame.point(frame.length, y, bay.depth);
      const right = y => frames[next].point(0, y, bay.depth);
      const bottom = bay.base;
      const rail = bottom + bay.railHeight;
      const top = bottom + bay.height;
      const head = top - bay.header;
      const paint = color(bay.paint);
      const tint = color(bay.glazing);
      batch.face(anchor(bottom - .16), right(bottom - .16), left(bottom - .16), paint);
      batch.face(anchor(bottom), left(bottom), right(bottom), paint);
      for (const [a,b,fill] of [[bottom-.16,rail,paint],[rail,head,tint],[head,top,paint]]) {
        batch.quad(left(a), right(a), right(b), left(b), fill);
      }
      batch.face(anchor(top), left(top), right(top), paint);
      if (bay.cover==='corner' && model.cornerParapet) {
        // Continue both wall faces and the short diagonal return above the glass.
        const other=adjacent.find(b=>b.corner==='start' && b.base===bottom);
        const edge=model.eave+.27,wall=color(model.wall),cap=color(model.roof);
        const path=[
          y=>frame.point(frame.length-bay.width,y),
          y=>frame.point(frame.length-bay.width,y,bay.depth),
          left,right,
          y=>frames[next].point(other.width,y,other.depth),
          y=>frames[next].point(other.width,y)
        ];
        for(let k=1;k<path.length;k++){
          const a=path[k-1],b=path[k];
          batch.quad(a(top),b(top),b(edge),a(edge),wall);
          batch.quad(a(edge),b(edge),b(edge+.046),a(edge+.046),cap);
        }
        // Three panels form the two returns and the bevel. Keep rear faces
        // inside the footprint to avoid drawing a rectangle over the courtyard.
        const [a,b,c,d,e,f]=path.map(point=>point(edge+.046));
        const p=anchor(edge+.046);
        batch.quad(a,b,c,p,cap);
        batch.face(p,c,d,cap);
        batch.quad(p,d,e,f,cap);
      }
      const u = frame.length;
      block(batch, frame, u-.027, u+.027, rail, head, bay.depth-.02, bay.depth+.02, stone);
      block(batch, frames[next], -.027, .027, rail, head, bay.depth-.02, bay.depth+.02, stone);
    }
  }
}

// Exposed switchback landings on 50 let VLKSM and the metal flight on Yunosti 18.
function exteriorStairs(batch,frame,face,model,wall,foundation) {
  const flight=face.fireFlights;
  const rail=color('#514e4b'),slab=color('#bbb4a5'),at=frame.point;
  function run(x1,x2,y1,y2,z,depth,n,fill) {
    const dx=(x2-x1)/n,dy=(y2-y1)/n;
    for(let j=0;j<n;j++){
      const a=x1+dx*j,b=a+dx,h=y1+dy*(j+1);
      block(batch,frame,Math.min(a,b)-.01,Math.max(a,b)+.01,h-.065,h,z,z+depth,fill);
      if(j%3===0)block(batch,frame,a-.02,a+.02,h-.03,h+.91,z+depth-.035,z+depth,rail);
    }
    for(const d of [z,z+depth])for(const h of [-.12,.85]){
      batch.quad(at(x1,y1+h,d),at(x2,y2+h,d),at(x2,y2+h+.07,d),at(x1,y1+h+.07,d),rail);
    }
  }
  if (flight) {
    const {width,step,base,levels}=flight,x=flight.at*frame.length,a=x-width/2,b=x+width/2;
    for(const side of [a,b])block(batch,frame,side-.11,side+.11,foundation,model.eave-.75,0,1.89,wall);
    for(let j=0;j<levels;j++) {
      const y=base+step*j,dir=j%2?1:-1;
      block(batch,frame,a,b,y-.14,y,0,1.88,slab);
      if(j>0){
        block(batch,frame,a,b,y,y+.69,1.805,1.875,slab);
        rails(batch,frame,a,b,y,1.895);
        if(flight.screen&&j<levels-1){
          for(let r=a+.14;r<b-.1;r+=.13)block(batch,frame,r-.012,r+.012,y+.69,y+step-.12,1.82,1.845,rail);
        }
      }
      if(j+1<levels)run(x+dir*1.59,x-dir*1.59,y,y+step,.44,.93,16,slab);
    }
    block(batch,frame,a-.11,b+.11,model.eave-.89,model.eave-.74,0,1.97,slab);
  }
  if (face.shopRamp) {
    // Landing against the shop return, down to the pavement before the arch.
    const start=.05,end=Math.min(7.85,frame.length*.61);
    block(batch,frame,start,1.14,.47,.61,.02,1.37,slab);
    for(const d of [.16,1.32]) {
      batch.quad(at(1.14,.61,d),at(end,0,d),at(end,-.13,d),at(1.14,.48,d),slab);
      for(let j=0;j<=6;j++){
        const x=1.14+(end-1.14)*j/6,y=.61*(1-j/6);
        block(batch,frame,x-.026,x+.026,y-.03,y+.94,d-.026,d+.026,rail);
      }
      for(const h of [.46,.91])batch.quad(at(1.14,.61+h,d),at(end,h,d),at(end,h+.046,d),at(1.14,.656+h,d),rail);
    }
    batch.quad(at(1.14,.61,.16),at(1.14,.61,1.32),at(end,0,1.32),at(end,0,.16),slab);
  }
  if(face.metalSteps){
    const x=frame.length*.334,y=face.plinth;
    block(batch,frame,x-.81,x+.81,y-.11,y,0,1.28,rail);
    rails(batch,frame,x-.81,x+.81,y,1.27);
    for (const a of [x-.77,x+.77])block(batch,frame,a-.045,a+.045,foundation,y-.04,1.13,1.22,rail);
    const bottom=Math.min(-.04,foundation+.56);
    run(x-4.6,x-.74,bottom,y,.19,1.04,Math.max(6,Math.ceil((y-bottom)/.18)),rail);
  }
  for(const u of face.fins||[]) {
    const x=frame.length*u;
    block(batch,frame,x-.16,x+.16,foundation,model.eave-.69,0,.74,color('#d6cdbf'));
    block(batch,frame,x-.21,x+.21,2.63,model.eave-.64,0,.99,color('#ede9db'));
  }
}


function facadeByPhoto(plaster, details, frame, model, face, wall, stone, roof, foundation, ground) {
  const base = face.plinth ?? 0.47;
  const holes = wallOpenings(face, model, frame.length);
  const paint = face.paint ? color(face.paint) : wall;
  const lower = face.belt?.paint ? color(face.belt.paint) : paint;
  const beltY = face.belt?.height || base;
  const foundationColor = face.foundation ? color(face.foundation) : paint.clone().multiplyScalar(0.56);
  const cuts = new Set([base, model.eave, beltY]);
  for (const hole of holes) {
    cuts.add(hole.bottom);
    cuts.add(hole.top);
    for (let i = 1; i <= 10 && hole.radius; i++) cuts.add(hole.top + hole.radius * Math.sin(Math.PI * i / 20));
  }
  const slabs = [...cuts].filter(y => y >= base && y <= model.eave).sort((a, b) => a - b);
  if(frame.joinery&&holes.some(h=>h.kind==='door'&&h.bottom<base)){
    // The foundation band often rises above a stair threshold. Stop the
    // masonry at the jamb so the bottom of the metal door remains visible.
    const rise=[...new Set([foundation,base,...holes.filter(h=>h.kind==='door'&&h.bottom<base&&h.bottom>foundation).map(h=>h.bottom)])].sort((a,b)=>a-b);
    for(let i=1;i<rise.length;i++)traceWall(plaster,frame,rise[i-1],rise[i],(rise[i-1]+rise[i])*.5,0,holes,foundationColor);
  } else if (face.passages?.length || face.komm?.recess) {
    traceWall(plaster, frame, foundation, base, (foundation + base) / 2, 0, holes, foundationColor);
  } else plane(plaster, frame, 0, frame.length, foundation, base, 0, foundationColor);
  for (let slab = 1; slab < slabs.length; slab++) {
    const low = slabs[slab - 1], high = slabs[slab];
    const middle = (low + high) * 0.5;
    traceWall(plaster, frame, low, high, middle, 0, holes, middle < beltY ? lower : paint);
  }
  // Coloured masonry on the infill sections continues round the reveals.
  for(const [a,b,lo,hi,fill,d=.014] of face.komm?.panels||[]){
    const span=[a*frame.length,b*frame.length];
    const target=face.komm.num==='6'&&face.komm.section===4&&d>=.013&&plaster.brickFacing||plaster;
    const start=target.position.length;
    const cuts=[lo,...slabs.filter(y=>lo<y&&y<hi),hi];
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i];
      traceWall(target,frame,l,r,(l+r)/2,.004,holes,color(fill),d,[...span,...span]);
    }
    if(target!==plaster)wallTexture(target,start,frame,frame.point(0,0)[1]);
  }
  // `zones`: vertical colour bands [from, to, colour] (painted sections, white stair/balcony columns)
  for (const [from, to, fill] of face.zones || []) {
    const span = [from * frame.length, to * frame.length];
    const tone = color(fill);
    for (let slab = 1; slab < slabs.length; slab++) {
      const low = slabs[slab - 1], high = slabs[slab];
      traceWall(details, frame, low, high, (low + high) * 0.5, 0, holes, tone, 0.006, [...span, ...span]);
    }
  }
  if (face.exposed) exposedPlaster(details, frame, holes, face.exposed, base, model.eave);
  for (const [from, to, low, high, fill] of face.cladding || []) {
    const span = [from * frame.length, to * frame.length];
    const levels = [...new Set([low, high, ...slabs.filter(y => y > low && y < high)])].sort((a, b) => a - b);
    const panel = color(fill);
    for (let i = 1; i < levels.length; i++) {
      const a = levels[i - 1], b = levels[i];
      traceWall(details, frame, a, b, (a + b) / 2, 0.027, holes, panel, 0.027, [...span, ...span]);
    }
    const seam = panel.clone().multiplyScalar(0.86);
    for (let y = low + 0.135; y + 0.014 < high; y += 0.135) {
      traceWall(details, frame, y, y + 0.012, y, 0.030, holes, seam, 0.029, [...span, ...span]);
    }
  }
  if (face.siding === 'brick' && !(frame.joinery&&plaster.aggregate==='silicate')) {
    const mortar = paint.clone().multiplyScalar(0.72);
    for (let y = base + 0.095; y < model.eave - 0.13; y += 0.095) {
      traceWall(details, frame, y, y + 0.008, y, 0.01, holes, mortar, 0.008);
    }
  }
  if (face.mural) riverMural(details, frame, model.eave, model.roofRise);
  if (face.siding === 'logs' || face.siding === 'lap') {
    const seam = paint.clone().multiplyScalar(0.68);
    for (let y = base + 0.15; y < model.eave - 0.06; y += face.siding === 'logs' ? 0.22 : 0.155) {
      traceWall(details, frame, y, y + 0.024, y, 0.025, holes, seam, 0.012);
    }
  }
  if (face.siding === 'boards') {
    const seam = paint.clone().multiplyScalar(0.68);
    for (let u = 0.08; u < frame.length; u += 0.185) {
      let y = base;
      for (const hole of holes.filter(h => Math.abs(h.u - u) <= h.half + 0.02).sort((a, b) => a.bottom - b.bottom)) {
        if (hole.bottom > y) plane(details, frame, u, u + 0.018, y, hole.bottom, 0.013, seam);
        y = Math.max(y, hole.top + hole.radius);
      }
      if (model.eave > y) plane(details, frame, u, u + 0.018, y, model.eave, 0.013, seam);
    }
  }
  if (face.joints) {
    // Panel / large-block joints: vertical seams at fractions `u`, horizontal seams at heights `y`.
    const seam = face.joints.color ? color(face.joints.color) : paint.clone().multiplyScalar(0.78);
    const joint=face.joints.width??(frame.joinery?.tower ? .054 : .03);
    for (const y of face.joints.y || []) traceWall(details, frame, y, y + joint, y, 0.012, holes, seam, 0.01);
    for (const fraction of face.joints.u || []) {
      const u = fraction * frame.length;
      let y = base;
      for (const hole of holes.filter(h => Math.abs(h.u - u) <= h.half + 0.02).sort((a, b) => a.bottom - b.bottom)) {
        if (hole.bottom > y) plane(details, frame, u - joint/2, u + joint/2, y, hole.bottom, 0.012, seam);
        y = Math.max(y, hole.top + hole.radius);
      }
      if (model.eave > y) plane(details, frame, u - joint/2, u + joint/2, y, model.eave, 0.012, seam);
    }
  }
  for (const hole of holes) {
    if (hole.kind !== 'loggia' && hole.kind !== 'through') windowRecess(details, frame, hole, paint, stone, face);
  }
  if(model.oldTown) districtFace(details,frame,face,model,stone,roof,paint);
  if(frame.joinery)entranceDetails(frame,holes,face);
  if(frame.joinery&&face.komm)kommFacade(frame,face,model,holes,ground);
  if(frame.joinery)face.survey?.detail?.(frame,face,model,holes,ground,false);
  if(model.secondSurvey) secondSurvey(details,frame,face,model,holes,stone,roof,paint);
  if(model.review1) historicTrim(details,frame,face,model,holes,stone,roof,paint);
  if (face.fireFlights || face.metalSteps || face.fins || face.shopRamp) exteriorStairs(details,frame,face,model,paint,foundation);
  for (const bay of face.apartmentBays || []) {
    apartmentBay(details, frame, bay, paint, stone, model.eave);
    if(!face.survey&&!face.komm?.survey&&(face.komm?.aprons||bay.brickApron)){
      const u=bay.at*frame.length;
      plane(plaster,frame,u-bay.width/2,u+bay.width/2,bay.base,bay.base+bay.railHeight-.036,
        bay.depth+.046,color(bay.paint));
    }
  }
  if (face.quoins) stoneCorners(details, frame, base, model.eave, stone);
  for (const fraction of face.pilasters || []) {
    const u = frame.length * fraction;
    for (let y = base; y < model.eave - 0.55; y += 0.39) {
      block(details, frame, u - 0.23, u + 0.23, y, y + 0.374, 0.006, 0.12, stone);
    }
  }
  if (face.belt) {
    const edgeColor = face.belt.trim ? color(face.belt.trim) : stone;
    traceWall(details, frame, beltY - 0.03, beltY + 0.095, beltY, 0.02, holes, edgeColor, 0.095);
  }
  for (const [y, thickness, reach, tone] of face.bands || []) {
    traceWall(details, frame, y, y + thickness, y, 0.018, holes, tone ? color(tone) : stone, reach);
  }
  if (model.roofEdge) {
    const rim=model.eave+model.roofRise;
    function rimRun(a,b,d) {
      block(details,frame,a,b,model.eave-.01,rim,d-.16,d+.01,paint);
      if(!face.endWall) block(details,frame,a-.025,b+.025,rim-.026,rim+.043,d-.14,d+.075,roof);
    }
    let start=0;
    for(const [l,r,d] of roofNotches(face,frame.length)) {
      rimRun(start,l,0);
      rimRun(l,r,d);
      for(const [a,b] of [[l-.12,l],[r,r+.12]]) {
        block(details,frame,a,b,model.eave-.01,rim,d,0,paint);
        block(details,frame,a-.024,b+.024,rim-.026,rim+.043,d-.14,.075,roof);
      }
      start=r;
    }
    rimRun(start,frame.length,0);
    if(face.endWall) {
      // The transverse masonry wall continues above the roof on both
      // sides. Its flashing projects over the brick face and into the roof.
      const [rise,tone,trim]=face.endWall, head=rim+rise;
      const width=Math.min(.34,frame.length*.8);
      block(details,frame,0,frame.length,rim-.003,head,-width,.01,color(tone));
      block(details,frame,-.058,frame.length+.058,head,head+.067,-width-.065,.085,color(trim));
      if(rise>.88) {
        block(details,frame,.012,frame.length-.012,rim+.06,rim+.09,-.018,.028,color('#b7a995'));
      }
    }
    if(face.well) {
      const [span,finish,thick]=face.well;
      // Narrow outer lintel only. The roof polygon stops at the back wall.
      block(details,frame,0,frame.length,rim-1.04,rim+.14,span-thick,span,color(finish));
      block(details,frame,0,frame.length,rim+.14,rim+.19,span-thick-.03,span+.038,roof);
      for(let v=.94;v<frame.length;v+=1.84)plane(details,frame,v-.063,v+.063,rim-.53,rim-.40,span+.006,shadow);
    }
    if (face.roofRail) {
      block(details,frame,0,frame.length,rim+.44,rim+.48,-.125,-.08,metal);
      for(let x=.23;x<frame.length;x+=2.15)block(details,frame,x-.017,x+.017,rim,rim+.45,-.12,-.09,metal);
    }
    if(face.atticBand){
      block(details,frame,0,frame.length,model.eave-.54,model.eave-.05,.015,.041,color('#c7bca5'));
      for(let x=.30;x<frame.length-.10;x+=.38)plane(details,frame,x-.064,x+.064,model.eave-.37,model.eave-.21,.046,shadow);
    }
  }
  for (const [from, to, height, tone] of face.parapets || []) {
    block(details, frame, from * frame.length, to * frame.length, model.eave - .032,
      model.eave + height, -.29, .08, tone ? color(tone) : roof);
    if(model.roofEdge && height>model.roofRise) block(details,frame,from*frame.length,to*frame.length,
      model.eave+height,model.eave+height+.046,-.31,.108,roof);
  }
  if (model.rest1===17 || model.shop1!==undefined) { /* fascia built together with shopfront */ } else if (face.trimMode === 'plain') {
    if(!model.roofEdge && !face.recessedGable) block(details, frame, 0, frame.length, model.eave - .15, model.eave, 0, .095, roof);
  } else if(model.review5&&face.muralSide5){ /* painted gable without a cornice */ } else if (face.eave === 'wood') {
    block(details, frame, -0.12, frame.length + 0.12, model.eave - 0.16, model.eave, -0.04, 0.19, roof);
  } else {
    cornice(details, frame, model.eave, stone);
  }
  for (const element of face.balconies || []) {
    const u = element.at * frame.length;
    const w = element.width || 2.08;
    const edge = element.base;
    const trim = element.paint ? color(element.paint) : stone;
    if (element.panel === 'solid' || element.panel === 'glazed') {
      const depth = element.depth ?? 0.86;
      const top = edge + 0.65;
      block(details, frame, u - w / 2, u + w / 2, edge - 0.18, top, 0, depth, trim);
      if (element.panel === 'glazed') {
        const elevation = top + 1.23;
        windowAt(details, frame, u, top + 0.055, w - 0.18, 1.08, depth, trim, glass, { tall: true });
        block(details, frame, u - w / 2, u + w / 2, elevation, elevation + 0.11, -0.04, depth + 0.075, trim);
        const at = frame.point;
        for (const side of [u - w / 2, u + w / 2]) {
          details.quad(at(side, top, 0), at(side, top, depth), at(side, elevation, depth), at(side, elevation, 0), glass);
        }
      }
    } else {
      balcony(details, frame, u, edge, w, trim);
    }
  }
  for (const item of face.gables || []) {
    const u = item.at * frame.length;
    const infill = item.paint ? color(item.paint) : paint;
    raisedGable(details, frame, u, item.width, model.eave - 0.035, item.height, infill, roof, stone);
    if (item.roundWindow) roundWindow(details, frame, u, model.eave + item.height * 0.39,
      Math.min(0.27, item.height * 0.25), 0.14, stone);
  }
  for (const item of face.dormers || []) atticDormer(details, frame, item, model, paint, roof, stone);
  // A window in the gable triangle above this wall (typical of Ural log and boarded houses).
  for (const item of [face.atticWindow].flat().filter(Boolean)) {
    const u = (item.at ?? 0.5) * frame.length;
    const w = item.width ?? 0.7;
    const h = item.height ?? 0.8;
    const y = model.eave + (item.y ?? Math.max(0.25, model.roofRise * 0.22));
    const trim = item.trim ? color(item.trim) : stone;
    if (item.kind === 'round') {
      roundWindow(details, frame, u, y + w / 2, w / 2, 0.36, trim);
    } else {
      windowAt(details, frame, u, y, w, h, 0.34, trim, glass, { arch: item.kind === 'fan' });
    }
  }
  for (const item of face.loggias || []) {
    const center = item.at * frame.length;
    const from = center - item.width / 2;
    const to = center + item.width / 2;
    const roofY = model.eave - 0.22;
    for (const y of [base, item.upper, roofY]) {
      block(details, frame, from - 0.19, to + 0.19, y - 0.19, y, -0.04, item.depth + 0.21, stone);
    }
    for (const u of [from, to]) {
      block(details, frame, u - 0.2, u + 0.2, base, roofY, item.depth - 0.18, item.depth + 0.18, stone);
    }
    for (const y of item.closedBase ? [item.upper] : [base, item.upper]) {
      rails(details, frame, from, to, y, item.depth - 0.055);
    }
    if (item.closedBase) {
      block(details, frame, from + 0.2, to - 0.2, base, item.upper - 0.19, 0, item.depth, paint);
      doorAt(details, frame, center, base, 1.26, 1.98, item.depth + 0.015, stone, shadow);
    }
  }
  if (face.awning) {
    const { at, width, y, depth, rise, paint } = face.awning;
    const center = at * frame.length;
    const left = center - width / 2;
    const right = center + width / 2;
    const cap = color(paint);
    const height = t => y + rise * Math.sin(t * Math.PI);
    for (const u of [left + 0.17, right - 0.17]) {
      block(details, frame, u - 0.063, u + 0.063, base, y + 0.08, depth - 0.20, depth - 0.08, metal);
    }
    for (let i = 0; i < 12; i++) {
      const a = left + width * i / 12;
      const b = left + width * (i + 1) / 12;
      const ha = height(i / 12);
      const hb = height((i + 1) / 12);
      details.quad(frame.point(a, ha, 0), frame.point(b, hb, 0), frame.point(b, hb, depth), frame.point(a, ha, depth), cap);
      details.quad(frame.point(a, ha - 0.09, depth), frame.point(b, hb - 0.09, depth),
        frame.point(b, hb, depth), frame.point(a, ha, depth), cap);
    }
  }
  for (const ornament of face.medallions || []) {
    const u = ornament.at * frame.length;
    arch(details, frame, u, ornament.y, 0.23, 0.23, 0.084, stone);
    arch(details, frame, u, ornament.y, 0.23, -0.23, 0.084, stone);
  }
  for (const fraction of face.downpipes || []) {
    const u = frame.length * fraction;
    block(details, frame, u - 0.031, u + 0.031, base, model.eave - 0.15, 0.083, 0.145,
      color(face.pipe ?? '#62594c'));
  }
  if (face.servicePipe) {
    const y = face.servicePipe;
    block(details, frame, 0, frame.length, y, y + 0.052, 0.08, 0.17, color(frame.joinery?.tower?'#b29453':'#6c7359'));
  }
}

function raisedGable(batch, frame, center, width, eave, rise, wall, roof, stone) {
  const a = center - width * 0.5;
  const b = center + width * 0.5;
  const at = frame.point;
  pediment(batch, frame, eave, a, b, rise, wall, stone);
  const depth = -Math.min(3.6, width * 0.5);
  batch.quad(at(a, eave, 0.09), at(center, eave + rise, 0.11), at(center, eave + rise, depth), at(a, eave, depth), roof);
  batch.quad(at(center, eave + rise, 0.11), at(b, eave, 0.09), at(b, eave, depth), at(center, eave + rise, depth), roof);
}

function entrancePorch(batch, frame, center, width, y, fill, roof) {
  const start = center - width / 2;
  const stop = center + width / 2;
  const deep = 1.27;
  stairs(batch, frame, start - 0.12, stop + 0.12, 0.38, 0.67, 3, shadow);
  for (const u of [start + 0.13, stop - 0.13]) {
    block(batch, frame, u - 0.085, u + 0.085, 0.35, y, deep - 0.18, deep - 0.02, fill);
  }
  block(batch, frame, start - 0.15, stop + 0.15, y, y + 0.16, -0.05, deep + 0.17, roof);
}

function catalogDetails(batch, frame, model, wall, stone, roof, isFront) {
  const w = frame.length;
  if (w < 2.5) return;
  if (model.form === 'timber' && !model.facade) {
    for (let y = 0.38, k = 0; y < model.eave - 0.20; y += 0.19, k++) {
      plane(batch, frame, 0, w, y, y + 0.027, 0.01, wall.clone().multiplyScalar(k % 3 === 0 ? 0.63 : 0.80));
    }
  }
  if (!isFront) return;
  if (model.trimBand) {
    block(batch, frame, 0, w, model.eave - 0.78, model.eave - 0.48, 0, 0.13, color(model.trimBand));
  }
  for (const f of model.pediments || []) {
    raisedGable(batch, frame, w * f, Math.min(7.0, w * 0.29), model.eave,
      THREE.MathUtils.clamp(model.roofRise * 0.66, 0.6, 1.6), wall, roof, stone);
  }
  for (const f of model.balconies || []) {
    for (let row = 1; row < model.rows; row++) {
      balcony(batch, frame, w * f, 0.12 + row * (model.eave - 0.8) / model.rows,
        Math.min(2.55, w * 0.15), stone);
    }
  }
  if (model.pilasters) {
    for (const f of [0.11, 0.35, 0.65, 0.89]) {
      const u = w * f;
      block(batch, frame, u - 0.16, u + 0.16, 0.44, model.eave - 0.45, -0.03, 0.16, stone);
    }
  }
  if (model.portal === 'arch') {
    const u = w * 0.5;
    const span = Math.min(1.35, w * 0.11);
    const y = Math.min(model.eave * 0.79, 5.34);
    for (const edge of [u - span, u + span]) {
      block(batch, frame, edge - 0.16, edge + 0.16, 0.34, y + 0.1, -0.03, 0.24, stone);
    }
    arch(batch, frame, u, y, span + 0.19, span * 0.55, 0.22, stone);
    arch(batch, frame, u, y, span - 0.04, span * 0.43, 0.225, wall);
    if (model.rows === 2) windowAt(batch, frame, u, 3.65, Math.min(span * 1.27, 1.5),
      1.24, 0.09, stone, glass, { arch: true });
    doorAt(batch, frame, u, 0.34, Math.min(span * 1.55, 1.45), 2.14, 0.13, stone, shadow);
    stairs(batch, frame, u - span, u + span, 0.38, 0.13, 3, shadow);
  } else if (model.entrance || model.portal === 'slab') {
    const span = model.entrance === 'awning' ? Math.min(13, w * 0.72) : Math.min(5.2, w * 0.40);
    entrancePorch(batch, frame, w * 0.5, span, 2.75, stone, roof);
  }
  if (model.portico) {
    const u = w * model.portico;
    entrancePorch(batch, frame, u, Math.min(3.1, w * 0.21), 2.62, stone, roof);
  }
}

function cinemaFront(batch, frame, model, wall, stone, roof) {
  const w = frame.length;
  const entrance = w * 0.5;
  const width = Math.min(2.6, w * 0.31);
  const eave = model.eave;
  raisedGable(batch, frame, entrance, w * 0.94, eave, Math.min(model.roofRise, 3.2), wall, roof, stone);
  doorAt(batch, frame, entrance, 0.39, width, 2.2, 0.08, stone, shadow);
  stairs(batch, frame, entrance - width * 0.82, entrance + width * 0.82, 0.39, 0.09, 3, shadow);
  for (const f of [0.14, 0.86]) {
    const u = w * f;
    block(batch, frame, u - 0.14, u + 0.14, 0.42, eave, 0.02, 0.14, stone);
  }
  for (const f of [0.32, 0.68]) {
    windowAt(batch, frame, w * f, 3.3, Math.min(0.9, w * 0.12), 2.16, 0.01, stone, glass);
  }
}

function stationFront(batch, frame, model, wall, stone, roof) {
  const w = frame.length;
  const center = w * 0.62;
  const half = Math.min(5.9, w * 0.27);
  const below = model.eave - 0.20;
  const top = model.eave + 3.85;
  // The entrance pavilion rises above the long wings of the current station.
  block(batch, frame, center - half, center + half, 0.03, top - 0.75, -8.2, 0.66, wall);
  const portal = Math.min(half * 1.42, 9.5);
  windowAt(batch, frame, center, 4.78, portal, 2.85, 0.67, stone, glass, { arch: true, tall: true });
  doorAt(batch, frame, center, 0.42, Math.min(portal * 0.51, 3.0), 3.31, 0.67, stone, metal);
  for (const u of [center - half + 0.3, center + half - 0.3]) {
    block(batch, frame, u - 0.19, u + 0.19, 0.42, top - 0.64, 0.65, 0.90, stone);
  }
  block(batch, frame, center - half - 0.34, center + half + 0.34, top - 0.74, top - 0.46, -8.5, 0.96, stone);
  block(batch, frame, center - half - 0.28, center + half + 0.28, top - 0.47, top - 0.34, -8.48, 0.89, roof);
  stairs(batch, frame, center - half * 0.64, center + half * 0.64, 0.44, 0.79, 3, stone);
  for (const f of [0.12, 0.29, 0.85, 0.96]) {
    const u = w * f;
    if (Math.abs(u - center) < half) continue;
    windowAt(batch, frame, u, 1.3, Math.min(1.6, w * 0.07), 3.65, 0.005, stone, glass,
      { arch: true, tall: true });
  }
  block(batch, frame, 0, w, below - 0.54, below - 0.39, 0.03, 0.17, stone);

  const ring = (y, radius) => Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) * Math.PI / 4;
    return frame.point(center + Math.cos(a) * radius, y, -4.1 + Math.sin(a) * radius);
  });
  const rings = [ring(top - 0.35, 2.6), ring(top + 0.65, 2.6), ring(top + 1.68, 1.86), ring(top + 2.4, 0.41)];
  for (let level = 1; level < rings.length; level++) {
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      batch.quad(rings[level - 1][i], rings[level - 1][j], rings[level][j], rings[level][i], level === 1 ? wall : roof);
    }
  }
}

function pediment(batch, frame, eave, start, stop, rise, wall, stone) {
  const center = (start + stop) * 0.5;
  batch.face(frame.point(start, eave - 0.08, 0.035), frame.point(stop, eave - 0.08, 0.035),
    frame.point(center, eave + rise, 0.035), wall);
  for (const [a, b] of [[start, center], [center, stop]]) {
    const ya = a === center ? eave + rise : eave;
    const yb = b === center ? eave + rise : eave;
    batch.quad(frame.point(a, ya - 0.16, 0.13), frame.point(b, yb - 0.16, 0.13),
      frame.point(b, yb + 0.1, 0.13), frame.point(a, ya + 0.1, 0.13), stone);
  }
}

function historicDetails(batch, frame, model, wall, stone, isFront) {
  const w = frame.length;
  const eave = model.eave;
  if (w < 1.4) return;
  if (model.shape === 'blueHouse' && w < 18) {
    pediment(batch, frame, eave, 0.24, w - 0.24, 1.66, stone, stone);
    arch(batch, frame, w * 0.5, eave + 0.16, 0.54, 0.36, 0.16, shadow);
  }
  if (model.shape === 'blueBelt' && isFront) {
    pediment(batch, frame, eave, w * 0.40, w * 0.60, 1.12, stone, stone);
  }
  if (model.shape === 'porticoHouse' && isFront) {
    const midpoint = w * (model.porticoAt ?? (frame.point(0, 0)[2] > frame.point(w, 0)[2] ? 0.26 : 0.74));
    const dx = Math.min(w * 0.19, 3.8);
    for (const u of [midpoint - dx, midpoint + dx]) {
      block(batch, frame, u - 0.30, u + 0.30, 2.8, eave - 0.52, -0.04, 0.50, stone);
      block(batch, frame, u - 0.40, u + 0.40, eave - 0.89, eave - 0.53, -0.05, 0.64, stone);
    }
    block(batch, frame, midpoint - dx - 0.55, midpoint + dx + 0.55, eave - 0.50, eave,
      -0.12, 0.75, stone);
    pediment(batch, frame, eave, midpoint - dx - 0.65, midpoint + dx + 0.65, 1.24, stone, stone);
  }
  if (model.shape === 'loggiaHouse' && isFront) {
    const atNorth = frame.point(0, 0)[2] < frame.point(w, 0)[2];
    const span = Math.min(w * 0.20, 4.1);
    const from = atNorth ? 0.28 : w - span - 0.28;
    const to = from + span;
    const projection = 1.35;
    for (const y of [0.21, 3.18, eave - 0.24]) {
      block(batch, frame, from - 0.18, to + 0.18, y - 0.18, y, -0.13, projection + 0.09, stone);
    }
    for (const u of [from, to]) {
      block(batch, frame, u - 0.19, u + 0.19, 0.0, eave - 0.24, projection - 0.2, projection + 0.12, stone);
    }
    rails(batch, frame, from, to, 0.21, projection - 0.10);
    rails(batch, frame, from, to, 3.18, projection - 0.10);
    plane(batch, frame, from + 0.22, to - 0.22, 0.48, 2.85, 0.07, wall.clone().multiplyScalar(0.53));
    plane(batch, frame, from + 0.22, to - 0.22, 3.40, 6.21, 0.07, wall.clone().multiplyScalar(0.53));
    for (const y of [1.0, 3.97]) windowAt(batch, frame, (from + to) / 2, y, 1.4, 1.44, 0.08, stone, glass);
  }
}

function schoolFace(batch, frame, model, stone) {
  const w = frame.length;
  const margin = w * 0.175;
  const bays = 7;
  const bay = (w - 2 * margin) / bays;
  for (let i = 0; i < bays; i++) {
    const center = margin + (i + 0.5) * bay;
    if (i < bays - 1) {
      const p = center + bay / 2;
      plane(batch, frame, p - 0.22 * bay, p + 0.22 * bay, 3.04, model.eave - 0.41, 0.02, stone);
    }
    windowAt(batch, frame, center, 6.79, bay * 0.64, 3.16, 0.027, stone, glassTints[i % 5], { tall: true });
    windowAt(batch, frame, center, 4.03, bay * 0.64, 1.66, 0.027, stone, glassTints[(i + 2) % 5], { tall: true });
    if (i !== 3) windowAt(batch, frame, center, 0.92, bay * 0.63, 1.67, 0.031, stone, glass);
  }
  const a = margin + 1.18 * bay;
  const b = margin + 5.65 * bay;
  doorAt(batch, frame, w * 0.5, 0.43, 2.0, 2.26, 0, stone, metal);
  for (const u of [a, b]) block(batch, frame, u - 0.07, u + 0.07, -0.32, 2.76, 2.04, 2.19, metal);
  const roof = color('#624639');
  for (let i = 0; i < 12; i++) {
    const u = a + (b - a) * i / 12;
    const v = a + (b - a) * (i + 1) / 12;
    const height = x => 2.75 + 0.84 * Math.sin(Math.PI * (x - a) / (b - a));
    batch.quad(frame.point(u, height(u), 0), frame.point(v, height(v), 0),
      frame.point(v, height(v), 2.28), frame.point(u, height(u), 2.28), roof);
  }
  stairs(batch, frame, a, b, 0.44, 0.8, 3, shadow);
}

function palaceFace(batch, frame, model, red, stone) {
  const w = frame.length;
  const depth = -2.54;
  const top = model.eave;
  const columnTop = top - 1.57;
  const columnBase = 0.94;
  const portico = color('#3b3836');
  for (const u of [0, w]) {
    batch.quad(frame.point(u, -0.1, depth), frame.point(u, -0.1, 0), frame.point(u, top, 0), frame.point(u, top, depth), red);
  }
  block(batch, frame, -0.8, w + 0.8, -0.28, columnBase, depth - 0.12, 0.6, portico);
  block(batch, frame, -0.58, w + 0.58, columnTop, top - 0.57, depth, 0.47, red);
  cornice(batch, frame, top, stone, w, 0.47);
  for (let u = 0.18; u < w; u += 0.66) {
    block(batch, frame, u, u + 0.19, top - 0.48, top - 0.21, 0.52, 0.78, stone);
  }
  for (let i = 0; i < 8; i++) {
    const u = 0.79 + (w - 1.58) * i / 7;
    column(batch, frame, u, columnBase, -0.21, columnTop - columnBase, 0.61, stone, portico);
  }
  stairs(batch, frame, 1.32, w - 1.32, columnBase, 0.59, 6, color('#8b4433'));
  for (let i = 0; i < 7; i++) {
    const u = 0.79 + (w - 1.58) * (i + 0.5) / 7;
    if (i >= 2 && i <= 4) {
      doorAt(batch, frame, u, columnBase, 1.65, 2.95, depth, stone, color('#725441'));
    } else {
      windowAt(batch, frame, u, 1.42, 1.28, 2.16, depth, stone, glass);
    }
    windowAt(batch, frame, u, 5.71, 1.63, 2.22, depth, stone, glass, { arch: true });
    windowAt(batch, frame, u, 11.18, 1.82, 1.98, depth, stone, glassTints[i % 5]);
  }
  for(let t=0;t<8;t++){
    const x=.79+(w-1.58)*t/7;
    for(const [v,r]of [[.24,.77],[.49,.71],[.69,.66]])
      block(batch,frame,x-r,x+r,columnTop-v,columnTop-v+.126,-.21-r,-.21+r,stone);
  }
  block(batch,frame,-.69,w+.69,top-.29,top+.024,-.04,.94,stone);
  block(batch,frame,.19,w-.19,top+model.roofRise,top+model.roofRise+.21,-14,-.23,color('#70453a'));
  block(batch,frame,w*.5-.043,w*.5+.043,top+model.roofRise,top+model.roofRise+2.42,-1.09,-1,metal);
  for(const [n,tone]of ['#bb392d','#2f5497','#f3f1df'].entries())
   block(batch,frame,w*.5,w*.5+1.46,top+model.roofRise+1.39+n*.32,top+model.roofRise+1.71+n*.32,-1.08,-1.01,color(tone));
  // The elevated red volume behind the white cornice.
  block(batch, frame, 0.45, w - 0.45, top - 0.02, top + model.roofRise, -13.8, -0.48, red.clone().multiplyScalar(0.90));
}

function porticoPolygons(outline, sidePorticos) {
  const strip = new Set();
  const porticos = [];
  for (const flat of sidePorticos ?? []) {
    const path = [];
    for (let i = 0; i < flat.length; i += 2) path.push([flat[i], flat[i + 1]]);
    const matches = (a, b) => a[0] === b[0] && a[1] === b[1];
    const first = outline.findIndex(p => matches(p, path[0]));
    if (first < 0) continue;
    if (!matches(outline[(first + 1) % outline.length], path[1])) path.reverse();
    for (const point of path.slice(1, -1)) strip.add(point.join(','));
    porticos.push(path);
  }
  return { shell: outline.filter(p => !strip.has(p.join(','))), porticos };
}

function curvedPortico(batch, roofBatch, polygon, outline, base, wall, stone, roof) {
  const upper = 8.6;
  const lower = 6.34;
  const plinth = color('#3b3836');
  for (let i = 1; i < outline.length; i++) {
    const frame = wallFrame(outline[i - 1], outline[i], base);
    if (frame.length < 0.15) continue;
    plane(batch, frame, 0, frame.length, -0.42, lower + 0.45, -0.95, wall);
    plane(batch, frame, 0, frame.length, lower + 0.45, upper, 0.03, wall);
    block(batch, frame, 0, frame.length, -0.35, 0.45, -1.0, 0.04, plinth);
    block(batch, frame, 0, frame.length, lower - 0.42, lower + 0.45, -0.95, 0.12, wall);
    cornice(batch, frame, lower + 0.56, stone);
    cornice(batch, frame, upper, stone);
    if (frame.length >= 2.0) {
      column(batch, frame, frame.length / 2, 0.45, -0.10, lower - 0.9, 0.25, stone, plinth);
      windowAt(batch, frame, frame.length / 2, lower + 0.73, Math.min(1.58, frame.length * 0.65),
        1.12, 0.03, stone, glass);
    }
  }
  polygon(roofBatch, [outline], base + upper, roof);
}

export function renderSign(group, frame, u, y, depth, text, width, height, background, ink, large=false) {
  const canvas = document.createElement('canvas');
  const letter = text.length===1 && width/height<1;
  canvas.width = letter ? 112 : large==='street' ? Math.min(1536,Math.round(128*width/height)) : 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, 128);
  ctx.fillStyle = ink;
  ctx.font = letter ? '600 102px Segoe UI' : text==='МАГНИТ' ? 'bold italic 80px Segoe UI' : large ? 'bold 71px Segoe UI, sans-serif' : '600 34px Segoe UI, sans-serif';
  if(large==='street') ctx.font='bold 87px Segoe UI, sans-serif';
  if(large==='carved') ctx.font='bold 132px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width/2, 64, canvas.width-12);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshLambertMaterial({ map, transparent: true }));
  mesh.position.set(...frame.point(u, y, depth));
  mesh.rotation.y = Math.atan2(frame.nx, frame.nz);
  group.add(mesh);
  return mesh;
}

// Facade cells are constructed and consumed one at a time by the desktop
// exporter. Provide the image promise there so a newly created plane cannot
// be exported before its texture is decoded.
function paintedFacade(image,onTexture){
  if(!globalThis.bakeMode)return new THREE.TextureLoader().load(image,onTexture);
  const map=new THREE.Texture();
  map.userData.wallImage=new THREE.ImageLoader().loadAsync(image);
  return map;
}

function reviewedDetails(group, batch, frames, base, foundation, { extras, passages, mural, onTexture }) {
  for (const { at:[x,y,z], size:[w,h,d], color:paint, rotation=0 } of extras || []) {
    const angle = THREE.MathUtils.degToRad(rotation);
    const direction = [Math.cos(angle)*w/2,-Math.sin(angle)*w/2];
    const edge = wallFrame([x-direction[0],z-direction[1]],[x+direction[0],z+direction[1]],base);
    block(batch, edge, 0, w, y-h/2, y+h/2, -d/2, d/2, color(paint));
  }
  const lining = color('#82786b');
  const soffit = color('#706c64');
  const xyz = ([x,z],y) => [x,base+y,z];
  for (const { ends:[[a,b],[c,d]], height, arc } of passages || []) {
    batch.quad(xyz(a,foundation),xyz(c,foundation),xyz(c,height),xyz(a,height),lining);
    batch.quad(xyz(d,foundation),xyz(b,foundation),xyz(b,height),xyz(d,height),lining);
    if(arc){
      const at=(a,b,t)=>xyz(a.map((v,k)=>v+(b[k]-v)*(.5-.5*Math.cos(t))),height+arc*Math.sin(t));
      for(let j=0;j<20;j++){
        const t=j*Math.PI/20,u=(j+1)*Math.PI/20;
        batch.quad(at(a,b,t),at(c,d,t),at(c,d,u),at(a,b,u),soffit);
      }
    }else batch.quad(xyz(a,height),xyz(c,height),xyz(d,height),xyz(b,height),soffit);
  }
  if (!mural) return;
  const { low, high, image, edge } = mural;
  const frame = frames[edge];
  const map = paintedFacade(image, onTexture);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(frame.length - .035, high - low), new THREE.MeshLambertMaterial({ map }));
  mesh.position.set(...frame.point(frame.length/2, (low+high)/2, .023));
  mesh.rotation.y = Math.atan2(frame.nx, frame.nz);
  group.add(mesh);
}

// Cast aggregate and painted panels use two scales of grain. In world units
// the grain stays continuous across the individual strips cut around windows.
export function concreteFinish(coarse, brick=false, tile=false) {
  const size=256;
  const pixels=new Uint8Array(size*size*4);
  let seed=139;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grain=Float32Array.from({length:size*size},random);
  for (let y=0; y<size; y++) for(let x=0; x<size; x++) {
    const i=x+y*size;
    const mottle=(grain[(x>>2)+(y>>2)*64]-.5)*.46+(grain[(x>>4)+(y>>4)*16]-.5)*.26;
    let v=Math.min(255,Math.round(255-(coarse?68:31)*(.53+mottle+grain[i]-.5)));
    if(tile){
      // Square ceramic cladding. Keep the two bevels on opposite edges.
      const edge=Math.min(x%32,y%32);
      v-=32*grain[(x>>5)+(y>>5)*8];
      if(edge<2)v*=.55;
      else if(edge===2)v=Math.min(255,v*1.09);
      else if(x%32===31||y%32===31)v*=.91;
    }
    if (brick) {
      // Eight bricks with staggered vertical joints and 24 courses per repeat.
      const row=Math.floor(y*24/size), u=(x+16*(row%2))%size;
      v=Math.min(255,v-22*grain[row*8+(u>>5)]);
      if(u%32===0 || (y*24)%size<26) v*=.69;
    }
    pixels.set([v,v,v,255],4*i);
  }
  const map=new THREE.DataTexture(pixels,size,size);
  map.userData.masonry=tile?'ceramic':brick?'brick':coarse?'concrete':'stucco';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map});
}

// The walk keeps complete collision data independently of the visual cells.
// Build full façades only near the observer. The gallery always uses full detail.
export function cityArchitecture(scene, helpers) {
  const cells=new Map(), size=115, finishes=new Map();
  function add(outline, model, ground, placement) {
    const [x,z]=outline[0], key=Math.floor(x/size)+':'+Math.floor(z/size);
    if(!cells.has(key)) cells.set(key,{bounds:new THREE.Box2(),items:[]});
    const c=cells.get(key);
    for(const [u,v] of outline) c.bounds.expandByPoint(new THREE.Vector2(u,v));
    c.items.push([outline,model,ground,placement]);
  }
  function start(cell, simple) {
    const group=new THREE.Group();
    const renderer=architectureRenderer(group,helpers,simple,finishes);
    let index=0;
    return function advance() {
      if(index<cell.items.length) {
        renderer.add(...cell.items[index++]);
        return false;
      }
      renderer.finish();
      group.visible=false;
      scene.add(group);
      if(simple) cell.far=group;
      else cell.close=group;
      return true;
    };
  }
  const viewer=new THREE.Vector2(), pending=[];
  function update(x,z,height) {
    viewer.set(x,z);
    pending.length=0;
    for(const cell of cells.values()) {
      const distance=Math.hypot(cell.bounds.distanceToPoint(viewer), Math.max(0,height-40));
      const near=distance < (cell.close?.visible ? 310 : 265);
      if(!cell.close && distance<365) {
        cell.advance ??= start(cell,false);
        // On a jump to another district the nearest buildings must be ready
        // immediately. During travel stage one wing at a time ahead of view.
        if(distance<145) {
          while(!cell.advance()) {}
          cell.advance=null;
        } else {
          cell.distance=distance;
          pending.push(cell);
        }
      }
      if(!(near && cell.close) && !cell.far) {
        const build=start(cell,true);
        while(!build()) {}
      }
      if(cell.close) cell.close.visible=near;
      if(cell.far) cell.far.visible=!near || !cell.close;
    }
    pending.sort((a,b)=>b.distance-a.distance);
  }
  function stage() {
    const cell=pending.at(-1);
    if(!cell || !cell.advance()) return;
    pending.pop();
    cell.advance=null;
    if(cell.distance<265) {
      cell.close.visible=true;
      cell.far.visible=false;
    }
  }
  return {add,update,stage};
}

function wallTexture(batch,start,frame,base){
  const size=batch.aggregate==='silicate'?0:batch.aggregate==='ceramic'?3.8:4;
  const [x0,,z0]=frame.point(0,0);
  for(let i=start,j=start/3*2;i<batch.position.length;i+=3,j+=2){
    batch.uv[j]=((batch.position[i]-x0)*-frame.nz+(batch.position[i+2]-z0)*frame.nx)/(size||2.08);
    batch.uv[j+1]=(batch.position[i+1]-base)/(size||2.35);
  }
}

export function architectureRenderer(group, { Triangles, polygon, flight, yunostiHomes }, simple=false, finishes=new Map()) {
  const towers=simple?null:yunostiHomes?.(group,flight);
  const chunks = new Map();
  function add(outline, model, ground, placement) {
    if(towers?.add(placement,ground))return;
    const [x, z] = outline[0];
    const finish = model.oldTown && !simple && !model.barrels && !model.cinemaMore && model.shape!=='palace' ? model.finish : null;
    const address=!simple&&apartmentAddress(placement,model);
    // On complete brick wings use continuous bonded masonry instead of
    // drawing every horizontal mortar bed separately across every jamb.
    const baseFinish=address?.tower?'coarse':address&&model.edgeFaces.every(f=>!f||f.siding==='brick')?'silicate':model.aggregate;
    const blockNo=address && model.edgeFaces.find(e=>e?.komm)?.komm.num;
    const aggregate=blockNo==='2'?'komTile':(blockNo==='6'||blockNo==='12')&&baseFinish==='coarse'?'komStone':baseFinish;
    const tile = simple ? "distant" : `${Math.floor(x / 150)},${Math.floor(z / 150)},${finish || aggregate || ""}`;
    if (!chunks.has(tile)) chunks.set(tile, [new Triangles(), new Triangles(), new Triangles()]);
    const [plaster, details, roofBatch] = chunks.get(tile);
    if(!simple)details.flight=flight;
    const start=plaster.position.length;
    if(finish) [plaster,details,roofBatch].forEach((batch,i)=>{batch.surface=finish;batch.part=i;});
    if(!simple) plaster.aggregate=aggregate;
    // A single footprint spans the panel-built 6/2 and the brick 6/1.
    // Only the painted returns of the latter use the bonded finish.
    if(blockNo==='6'&&model.edgeFaces.some(e=>e?.komm?.section===4)&&!plaster.brickFacing){
      const facing=new Triangles();
      facing.aggregate='silicate';
      plaster.brickFacing=facing;
      chunks.set(tile+'-brick',[facing]);
    }
    const { shell, porticos } = porticoPolygons(outline, model.sidePorticos);
    const elevations = outline.map(([x, z]) => ground.heightAt(x, z)).sort((a, b) => a - b);
    const base = placement?.base ?? elevations[Math.floor((elevations.length - 1) * 0.35)];
    const foundation = placement?.foundation ?? elevations[0] - base - (model.foundationDepth ?? .65);
    const wall = color(model.wall);
    const stone = color(model.stone);
    const roof = color(model.roof);
    const frames = shell.map((a, i) => wallFrame(a, shell[(i + 1) % shell.length], base)).filter(f => f.length > 0.10);
    if(address){
      fitJoinery(address,placement,model,frames,chunks.get(tile),Triangles,block,plane);
      for(const f of frames)if(f.joinery?.face.komm?.num==='6')f.joinery.group=group;
    }
    if(!simple&&model.southWorkshop)southWorkshop(details,frames,model);
    if (!simple && placement?.gableArt5) leninaMural(group,frames[0],model,placement);
    if (!simple && placement) reviewedDetails(group, details, frames, base, foundation, placement);
    if(placement?.passages?.length && Array.isArray(model.edgeFaces) && model.edgeFaces.some(f=>f?.komm))
      for(const {ends}of placement.passages)kommCurb(details,ends,ground.heightAt);
    if(model.cornerPorch) cornerPorch(details,model,base,stone,wall,roof);
    if(placement && model.supplement) {
      if (!simple) profileDetails(group,details,frames,model,base,wall,stone,roof);
      else {
        // Fill gables and roof upstands in the distant silhouette too.
        const edge=([x,y,z],bottom=false)=>[x,base+model.eave+(bottom?0:y),z];
        for(const [u,v] of model.endPanels||[]) details.quad(edge(u,true),edge(v,true),edge(v),edge(u),wall);
        for(const [loop,tone] of model.mainRoof||[]){
          for(let i=2;i<loop.length;i++)roofBatch.face(edge(loop[0]),edge(loop[i-1]),edge(loop[i]),color(tone));
        }
      }
      if(model.cinemaMore||model.barrels||model.hallVolume) districtMass(group,details,frames,model,placement,roof,wall,stone);
    }
    if(!simple) cornerBalconies(details, frames, model.edgeFaces, stone,model);
    const front = frontOf(frames, model.bearing);
    const observed = new Map();
    if (model.faces) {
      observed.set(front, model.faces.front);
      if (model.faces.start) observed.set(frontOf(frames, model.bearing - 90), model.faces.start);
      if (model.faces.end) observed.set(frontOf(frames, model.bearing + 90), model.faces.end);
      if (model.faces.back) observed.set(frontOf(frames, model.bearing + 180), model.faces.back);
    }
    for (const [edge, frame] of frames.entries()) {
      const isFront = frame === front;
      const mainPalace = isFront && model.shape === 'palace';
      const depth = mainPalace ? -2.54 : 0;
      const length = frame.length;
      let elevation = frame.joinery?.face ?? model.edgeFaces?.[edge] ?? observed.get(frame);
      if (simple) {
        const finish=elevation?.paint ? color(elevation.paint) : wall;
        const top=model.eave+(model.roofEdge ? model.roofRise : 0);
        if((elevation?.komm||elevation?.survey)&&elevation.passages?.length){
          // Угловые вставки зданий Нового города. В дальнем
          // варианте тоже оставляем открытыми проезды во двор.
          const spans=wallOpenings({windows:[],passages:elevation.passages},model,length);
          const head=Math.max(...spans.map(s=>s.top));
          traceWall(plaster,frame,foundation,head,head*.5,0,spans,finish,depth);
          plane(plaster,frame,0,length,head,top,depth,finish);
        }else plane(plaster,frame,0,length,foundation,top,depth,finish);
        if(elevation?.endWall) plane(plaster,frame,0,length,top,top+elevation.endWall[0],depth,finish);
        if(elevation?.komm||elevation?.survey){
          const surveyed=elevation.survey||elevation.komm?.survey;
          kommDistant(frame,elevation,model,plaster,block,plane,surveyed&&wallOpenings(elevation,model,length));
          if(surveyed)continue;
        }
        // Keep the observed window and balcony axes in the distant silhouette.
        for(const [j,row] of (elevation?.windows || []).entries()) {
          const y=elevation.sills?.[j] ?? .9+j*(model.eave/(model.rows||elevation.windows.length));
          const h=elevation.heights?.[j] ?? elevation.windowHeight ?? 1.55;
          if(h<.45) continue;
          const w=elevation.widths?.[j] ?? elevation.windowWidth ?? 1.4;
          for(const [k,t] of row.entries()) {
            const half=(Array.isArray(w)?w[k]:w)*.5;
            if(half>0) plane(plaster,frame,t*length-half,t*length+half,y,y+h,.075,glass);
          }
        }
        for(const b of elevation?.apartmentBays || []) {
          const u=b.at*length, l=u-b.width/2, r=u+b.width/2;
          const d=Math.max(.09,b.depth);
          plane(plaster,frame,l,r,b.base,b.base+.85,d,b.paint?color(b.paint):stone);
          plane(plaster,frame,l,r,b.base+.85,b.base+b.height,b.panel==='glazed'?d:.06,glass);
        }
        continue;
      }
      if(model.archR!==undefined){plane(plaster,frame,0,length,foundation,model.eave,0,wall);continue;}
      if (!elevation && model.template && length > 2.4) {
        // Typical-series block: walls without an explicit facade (wings of L/U-shaped outlines,
        // short returns) get evenly spaced window axes of the series on every floor.
        const t = model.template;
        const n = Math.max(1, Math.round(length / t.axisStep));
        const axes = Array.from({ length: n }, (_, i) => (i + 0.5) / n);
        elevation = { ...t, windows: t.sills.map(() => axes) };
        if (t.jointStep) {
          const k = Math.max(1, Math.round(length / t.jointStep));
          elevation.joints = { u: Array.from({ length: k - 1 }, (_, i) => (i + 1) / k), y: t.jointY };
        }
      }
      if (elevation) {
        if (placement?.fitSteps && elevation.entries) {
          if (elevation.stoops6) elevation={...elevation,stoops6:elevation.stoops6.map(s=>{
            const [u,b,sign,width,depth]=s;
            let foot=0;
            for(let j=0;j<3;j++){
              const run=.307*Math.ceil((b-foot)/.165);
              const [x,,z]=frame.point(u*length+sign*(width/2+run),0,depth/2);
              foot=Math.min(b-.14,ground.heightAt(x,z)-base);
            }
            return [...s,foot];
          })};
          elevation={...elevation,entries:elevation.entries.map(entry=>{
            if(entry.komm)return {...entry,atGrade:ground.heightAt};
            if((entry.pharmacy||placement.cottage||model.oldTown&&(!model.supplement||entry.stepGround!=null))&&
              !entry.passage&&!elevation.stoops6&&!elevation.fireFlights&&!elevation.metalSteps){
              return fitEntrance(entry,frame,ground,base,elevation.plinth??.47);
            }
            if (entry.steps===false || (model.oldTown && entry.stepGround==null)) return entry;
            const u=entry.at*length;
            const grade=reach=>{
              const [x,,z]=frame.point(u,0,reach);
              return ground.heightAt(x,z)-base;
            };
            const reach=.72+.31*Math.max(0,Math.ceil((entry.bottom-grade(.72))/.165)-1);
            return {...entry,stepGround:Math.min(entry.bottom-.07,grade(reach))};
          })};
        }
        const first=plaster.position.length;
        facadeByPhoto(plaster, details, frame, model, elevation, wall, stone, roof, foundation, ground);
        const tiled=plaster.aggregate==='ceramic';
        const surveyed=plaster.aggregate==='komTile'||plaster.aggregate==='komStone';
        if(plaster.aggregate==='silicate'||tiled||surveyed)wallTexture(plaster,first,frame,base);
        if (isFront && model.shape === 'porticoHouse') historicDetails(details, frame, model, wall, stone, true);
        if(placement?.east)eastTrim(details,frame,elevation,model,placement.east,edge);
        for (const [position, y, text, width, height, paint, ink, depthOverride] of elevation.signs || []) {
          const shop=elevation.awnings?.find(([a,b])=>a<=position&&position<=b&&y<3.45);
          const offset=elevation.survey||elevation.komm?.survey?depthOverride:undefined;
          const depth=offset??(shop?shop[3]+.055:model.streetSigns?.205:.12);
          const fascia=offset==null&&frame.joinery&&!shop&&text.length>2&&canopySign(frame,position,y,width,height,paint);
          renderSign(group, frame, position * length, fascia?fascia[0]:y, fascia?fascia[2]:depth, text, width, fascia?fascia[1]:height, paint, ink,
            (model.streetSigns||address&&text.length>2) && 'street');
        }
        continue;
      }
      if (model.facade) {
        residentialFace(plaster, details, frame, model, wall, stone, roof, foundation, isFront);
        if (length > 1.4) {
          if (model.facade === 'classical') cornice(details, frame, model.eave, stone);
          else block(details, frame, -0.06, length + 0.06, model.eave - 0.15, model.eave, -0.025, 0.18,
            model.facade === 'timber' ? stone : roof);
        }
        catalogDetails(details, frame, model, wall, stone, roof, isFront);
        continue;
      }
      plane(plaster, frame, 0, length, foundation, model.eave, depth, wall);
      plane(details, frame, 0, length, foundation - 0.1, model.shape === 'porticoHouse' ? 0.86 : 0.32,
        depth + 0.012, shadow);
      if (!mainPalace && length > 1.4) cornice(details, frame, model.eave, stone);
      if (model.lower) {
        const belt = model.rows === 1 ? model.eave * 0.32 : model.eave / model.rows;
        plane(plaster, frame, 0, length, 0.32, belt, depth + 0.008, color(model.lower));
        block(details, frame, 0, length, belt - 0.055, belt + 0.025, depth, depth + 0.063, stone);
      }
      if (model.shape === 'blueBelt') {
        plane(plaster, frame, 0, length, 0.33, 2.9, 0.008, color('#4c929c'));
      }
      if (model.weathered && length > 2.2) {
        for (const u of [0.05, length - 0.55]) {
          for (let y = 0.38, i = 0; y < model.eave - 0.36; y += 0.38, i++) {
            block(details, frame, u, u + (i % 2 === 0 ? 0.48 : 0.35), y, y + 0.344, 0, 0.05, stone);
          }
        }
      }
      if (mainPalace) {
        palaceFace(details, frame, model, wall, stone);
        renderSign(group, frame, 0.30 * length, 1.21, 0.08, 'УЛ. ЛЕНИНА, 45', 1.06, 0.28, '#eeeece', '#333630');
      } else if (isFront && model.shape === 'school') {
        schoolFace(details, frame, model, stone);
        renderSign(group, frame, 0.92 * length, 7.55, 0.033, 'ШКОЛА ИСКУССТВ', length * 0.14, 0.66, '#b25348', '#ede8de');
      } else if (isFront && model.form === 'station') {
        stationFront(details, frame, model, wall, stone, roof);
      } else if (isFront && model.form === 'cinema') {
        cinemaFront(details, frame, model, wall, stone, roof);
      } else {
        if(model.correction===40)palaceWing(details,frame,model,wall,stone,roof);else houseWindows(details, frame, model, stone, isFront);
        historicDetails(details, frame, model, wall, stone, isFront);
      }
      if (model.shape === 'porticoHouse') {
        block(details, frame, 0, length, 2.77, 2.93, -0.04, 0.13, stone);
      }
      catalogDetails(details, frame, model, wall, stone, roof, isFront);
    }
    const eave = base + model.eave;
    const perimeter = model.openLoggias ? shell.flatMap((a,i) => {
      const frame = frames[i], points = [a];
      for (const [l,r,d] of roofNotches(model.edgeFaces[i],frame.length)) {
        for(const [u,depth] of [[l,0],[l,d],[r,d],[r,0]]) {
          const [x,,z]=frame.point(u,0,depth);
          points.push([x,z]);
        }
      }
      return points;
    }) : shell;
    if(model.pitchFaces) {
      for(const [loop,tone] of model.pitchFaces){
        const nodes=loop.map(([x,h,z])=>[x,eave+h,z]);
        const fill=color(tone);
        const triangles=THREE.ShapeUtils.triangulateShape(nodes.map(([x,,z])=>new THREE.Vector2(x,z)),[]);
        if(nodes.length===3&&!triangles.length)triangles.push([0,1,2]);
        for(const [a,b,c] of triangles) roofBatch.face(nodes[c],nodes[b],nodes[a],fill);
        for(const [j,a] of nodes.entries()){
          const b=nodes[(j+1)%nodes.length];
          const offset=(v,h)=>[v[0],v[1]+h,v[2]];
          if(a[1]===eave&&b[1]===eave)roofBatch.quad(a,b,offset(b,-.12),offset(a,-.12),fill);
          else if(!model.barrack&&(a[0]<b[0]||a[0]===b[0]&&a[2]<b[2])){
            const mid=fill.clone().multiplyScalar(1.19),len=Math.hypot(a[0]-b[0],a[2]-b[2])||1;
            for(let sign of [-.055,.055]){
              const q=v=>[v[0]+sign*(b[2]-a[2])/len,v[1]-.017,v[2]-sign*(b[0]-a[0])/len];
              roofBatch.quad(offset(a,.049),offset(b,.049),q(b),q(a),mid);
            }
          }
        }
      }
    } else (model.roofSections || [perimeter]).forEach((wing, i) => {
      // secondary wings (annexes) get a lower hipped roof so the house keeps one main ridge
      const scale = model.roofSectionRise?.[i] ?? 1;
      hippedRoof(roofBatch, polygon, wing, eave, model.shape === 'palace' ? 0.0 : model.roofRise * scale,
        roof, i > 0 && scale < 1 ? 'hip' : model.roofForm, model.gablePaint ? color(model.gablePaint) : wall,
        model.ridge && i === 0 ? [front.nx, front.nz, model.ridge] : null, placement ? model : null);
    });
    if(simple) return;
    for (const portico of porticos) (model.correction===40?roundGallery:curvedPortico)(details, roofBatch, polygon, portico, base, wall, stone, roof);
    const flues = model.chimneys ?? (model.weathered && model.shape !== 'porticoHouse' ? 2 : 0);
    if (front.length >= 4.5) {
      for (let i = 1; i <= flues; i++) {
        const x = front.length * i / (flues + 1);
        // `flueDepth`: vent shafts of series blocks stand right behind the street wall (panoramas)
        const depth = -(model.flueDepth ?? Math.min(4.9, front.length * 0.20, model.planDepth ? model.planDepth * 0.40 : Infinity));
        const baseY = model.eave + (model.facade || model.faces ? -0.10 : 0.56);
        const topY = model.eave + model.roofRise + (model.flueHeight || 0.58);
        const width = model.flueWidth || 0.54;
        const flueColor = model.flueColor ? color(model.flueColor) : stone.clone().multiplyScalar(0.83);
        block(details, front, x - width / 2, x + width / 2, baseY, topY,
          depth, depth + 0.57, flueColor);
        if (model.facade || model.faces) block(details, front, x - width / 2 - 0.05, x + width / 2 + 0.05, topY - 0.065, topY + 0.028,
          depth - 0.042, depth + 0.613, roof);
      }
    }
    if (finish) {
      oldTrim(details,frames,placement);
      for (let i=start,j=start/3*2;i<plaster.position.length;i+=3,j+=2) {
        plaster.uv[j]=plaster.position[i+1]-base;
        plaster.uv[j+1]=eave-plaster.position[i+1];
      }
    }
    if (model.mast) latticeMast(details, model.mast, ground.heightAt(model.mast.x, model.mast.z));
  }
  function finish() {
    towers?.finish();
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    for (const batches of chunks.values()) {
      for (const batch of batches) {
        if (!batch.position.length) continue;
        if (batch.aggregate) {
          const surveyed=batch.aggregate==='komTile'||batch.aggregate==='komStone';
          if(!surveyed&&batch.aggregate!=='silicate'&&batch.aggregate!=='ceramic') for (let i=0,j=0;i<batch.position.length;i+=3,j+=2) {
            batch.uv[j]=(batch.position[i]+batch.position[i+2])/5;
            batch.uv[j+1]=batch.position[i+1]/5;
          }
          if (!finishes.has(batch.aggregate)) finishes.set(batch.aggregate,surveyed?kommFinish(batch.aggregate):concreteFinish(batch.aggregate==='coarse',batch.aggregate==='silicate',batch.aggregate==='ceramic'));
        }
        let key=batch.aggregate;
        if(batch.surface) {
          key='old:'+batch.part+':'+(batch.part===0 ? batch.surface : '');
          if(!finishes.has(key)) finishes.set(key,oldSurface(batch.part,batch.surface));
        }
        const mesh = batch.mesh(batch.finish || finishes.get(key) || material);
        if(batch.finish)mesh.name='Новый город · '+(batch.finish.transparent?'остекление лоджий и окон':'переплёты и отделка');
        mesh.castShadow = !batch.finish?.transparent;
        group.add(mesh);
      }
    }
    chunks.clear();
  }
  return { add, finish };
}

function historicTrim(batch,frame,face,model,holes,stone,roof,paint){
 const w=frame.length,top=model.eave,p=frame.point;
 const bar=(a,b,lo,hi,z=.115,c=stone,d=0)=>block(batch,frame,a,b,lo,hi,d,z,c);
 if(face.surround) for(const {kind,u,half,bottom,top:y,radius} of holes){
  if(kind!=='window'||radius||y-bottom<.5)continue;
  const left=u-half,right=u+half, fancy=face.surround==='key',wood=face.surround==='wood',r=wood?.115:.082;
  if(face.surround!=='lintel'){
   bar(left-r,left,bottom,y,.073);bar(right,right+r,bottom,y,.073);
   bar(left-r-.06,right+r+.06,bottom-.089,bottom,.14);
  }
  bar(left-r,right+r,y,y+.115,.115);
  if(fancy||wood||face.surround==='lintel'){
   bar(left-r-.081,right+r+.081,y+.115,y+.175,.167);
   if(fancy)bar(u-.105,u+.105,y-.012,y+.25,.193);
   if(wood)for(let x=left;x<right;x+=.18)bar(x,x+.08,y+.168,y+.23,.13);
  }
 }
 if(face.dentils){
  const count=Math.round(w/(face.surround==='wood'?.59:.39));
  for(let i=0;i<count;i++){
   const d=w*(i+.5)/count;
   bar(d-.068,d+.068,top-.465,top-.235,face.surround==='wood'?.42:.212,face.surround==='wood'?paint:stone);
  }
 }
 if(face.rustication)for(let h=.68;h<face.rustication;h+=.39)
   traceWall(batch,frame,h,h+.021,h,0,holes,stone.clone().multiplyScalar(.62),.033);
 if(face.pavilion){
  const c=w*face.pavilion,deck=3.54;
  bar(c-5.2,c+5.2,deck-.34,deck,2.15);
  for(let dx of [-4.76,-3.36,3.36,4.76]){
   const x=c+dx;
   bar(x-.319,x+.319,deck,top,1.93,stone,1.32);
   for(let y of [deck,top-.72])bar(x-.435,x+.435,y,y+.35,2.05,stone,1.19);
   bar(x-.392,x+.392,.04,deck,1.98,stone,1.25);
   bar(x-.48,x+.48,deck-.57,deck-.3,2.04,stone,1.18);
  }
  if(face.atlasPortico){
   for(const dx of [-4.05,4.05]){
    bar(c+dx-1.48,c+dx+1.48,top-.55,top+.09,2.28);
    bar(c+dx-1.55,c+dx+1.55,top+.08,top+.22,2.34,roof);
   }
  }else{
  bar(c-5.33,c+5.33,top-.4,top+.06,2.24);
  bar(c-5.35,c+5.35,top+.04,top+.18,2.29,roof);
  }
  if(!face.atlasPortico){
  raisedGable(batch,frame,c,10.44,top+.09,2.26,paint,roof,stone);
  batch.face(p(c-5.15,top+.16,2.21),p(c,top+2.35,2.21),p(c+5.15,top+.16,2.21),stone);
  for(const dx of [-5.15,5.15])batch.quad(p(c+dx,top+.16,2.24),p(c,top+2.38,2.24),p(c,top+2.38,0),p(c+dx,top+.16,0),roof);
  if(face.archedTop){
   arch(batch,frame,c,top-.15,3.16,1.21,2.26,shadow);
   archTrim(batch,frame,c,top-.15,3.16,1.21,stone,2.263);
   bar(c-3.74,c+3.74,top+.49,top+1.62,2.232,stone,.05);
   bar(c-3.82,c+3.82,top+1.61,top+1.72,2.262,roof,-.04);
  }
  for(let j=0;j<24&&!face.archedTop;j++){
   const a=j/12-1,b=(j+1)/12-1,k=t=>p(c+3.21*t,top+.81-1.28*t*t,2.3);
   const A=k(a),B=k(b);batch.quad(A,B,[B[0],B[1]+.23,B[2]],[A[0],A[1]+.23,A[2]],stone);
  }
  }
  rails(batch,frame,c-3.19,c+3.19,deck,2.08);
 }
 if(face.atticCrown){
  const y=top+.79;
  bar(-.06,w+.06,top-.14,y,.48,stone,-.3);
  bar(-.1,w+.1,y,y+.14,.58,stone,-.34);
  raisedGable(batch,frame,w*.5,w*.65,y,1.81,stone,roof,stone);
  arch(batch,frame,w/2,y+.18,.66,.54,.34,shadow);
  arch(batch,frame,w/2,y+.18,.53,.42,.37,stone);
  bar(w*.5-1,w*.5+1,y+.05,y+.19,.41);
 }
 if(face.accentDoor){
  const c=w/2;
  for(const x of [c-1.23,c+1.23])bar(x-.075,x+.075,3.21,top-.27,.199);
  for(let j=0;j<20;j++){
   const arc=(k,r)=>p(c+r*Math.cos(k*Math.PI/20),top-.27+r*.76*Math.sin(k*Math.PI/20),.39);
   batch.quad(arc(j,1.16),arc(j+1,1.16),arc(j+1,1.3),arc(j,1.3),stone);
  }
 }
 if(face.archAccent){
  const c=w*face.archAccent;
  for(let j=0;j<16;j++){
   const arc=(k,r)=>p(c+r*Math.cos(k*Math.PI/16),top-.77+r*Math.sin(k*Math.PI/16),.245);
   batch.quad(arc(j,.77),arc(j+1,.77),arc(j+1,.91),arc(j,.91),stone);
  }
 }
 if(face.galleryPiers) for(let x of [.106,w/2,w-.106])bar(x-.106,x+.106,0,top,.364,color('#99493b'));
 if(face.porch){
  const x=w*face.porch;
  for(const dx of [-.995,.995])bar(x+dx-.17,x+dx+.17,.06,3.08,.58);
  bar(x-1.26,x+1.26,3.04,3.24,.79);
 }
 if(face.shopSteps)for(const portal of face.entries){
  const x=w*portal.at;
  for(const dx of [-1,1])for(let j=0;j<6;j++){
   const a=x+dx*(1.07+j*.31);
   bar(a-.155,a+.155,0,portal.bottom*(1-j/6),1.2,stone);
  }
 }
}


function cornerPorch(batch,model,base,stone,wall,roof) {
 const {path:[A,P,B,C],style}=model.cornerPorch;
 const left=wallFrame(A,P,base),right=wallFrame(P,B,base);
 const h=model.eave,deck=h*.5,lo=.45;
 for(const y of [lo,deck,h]){
   const p=(pt,d)=>[pt[0],base+y+d,pt[1]];
   batch.quad(p(A,0),p(P,0),p(B,0),p(C,0),stone);
   batch.quad(p(C,-.18),p(B,-.18),p(P,-.18),p(A,-.18),stone);
 }
 for(const f of [left,right]){
   const w=f.length;
   block(batch,f,0,w,-.55,lo,-.28,.06,stone);
   for(const y of [lo,deck,h]){
     block(batch,f,0,w,y-.19,y,-.33,.09,stone);
     block(batch,f,-.06,w+.06,y-.06,y+.05,-.33,.16,stone);
   }
   for(const x of [.2,w-.2]){
     if(x>w/2 && f===left)continue;
     block(batch,f,x-.234,x+.234,lo,h,-.445,.028,stone);
     for(const y of [lo,deck,h-.34])block(batch,f,x-.305,x+.305,y,y+.245,-.495,.09,stone);
   }
   for(const y of [lo,deck]){
    if(style==='bottom'&&y===lo){
      block(batch,f,.3,w-.3,lo,deck,-.18,-.05,wall);
      for(let x=.54;x<w-.4;x+=.127)block(batch,f,x,x+.022,lo+.15,deck-.4,-.06,.01,metal);
    } else if(style==='top'&&y===deck){
      block(batch,f,.28,w-.28,deck,h,-.23,-.03,color('#d5cb96'));
      const n=Math.round(w/.91);
      for(let i=0;i<n;i++)windowAt(batch,f,.39+(i+.5)*(w-.78)/n,deck+.85,(w-.78)/n-.14,1.62,0,stone,glass);
    } else {
      rails(batch,f,.36,w-.36,y,-.068);
      for(let x=.65;x<w-.7;x+=.59){
       const pt=k=>f.point(x+.181*Math.cos(k),y+.49+.254*Math.sin(k),-.036);
       for(let k=0;k<12;k++){
        const a=pt(k*Math.PI/6),b=pt((k+1)*Math.PI/6);
        batch.quad(a,b,[b[0],b[1]+.022,b[2]],[a[0],a[1]+.022,a[2]],metal);
       }
      }
    }
   }
 }
}
function secondSurvey(batch,frame,face,model,holes,stone,roof,paint){
 if(model.review5) sixthDetails(batch,frame,face,model,holes,stone,roof,paint);
 if(model.review5) fifthDetails(batch,frame,face,model,holes,stone,roof,paint);
 if(model.review4) fourthDetails(batch,frame,face,model,holes,stone,roof,paint);
 thirdDetails(batch,frame,face,model,holes,stone,roof,paint);
 const w=frame.length,h=model.eave,p=frame.point;
 const bar=(a,b,y,Y,z=.093,c=stone,d=0)=>block(batch,frame,a,b,y,Y,d,z,c);
 if(face.wrap){
  const [a,b,d]=face.wrap;
  const y=3.29,t=a<1?a-d:a,r=a<1?b:b+d;
  bar(t,r,y-.19,y,d,stone,-.02);rails(batch,frame,t,r,y,d-.04);
  for(let x of [t,r])bar(x-.023,x+.023,y+.88,y+.933,d,metal);
 }
 if(face.portalTrim){
  const entry=face.entries[0],x=w*entry.at,y=entry.bottom+entry.height,r=entry.width/2;
  archTrim(batch,frame,x,y,r+.17,entry.arc+.14,stone,.08);
  for(const u of [x-r-.119,x+r+.119]){
   bar(u-.105,u+.105,entry.bottom,y,.137);
   bar(u-.184,u+.184,y-.21,y-.015,.238);
   bar(u-.16,u+.16,0,.55,.15);
  }
  bar(x-.138,x+.138,y+entry.arc-.061,y+entry.arc+.389,.244);
  bar(x-r+.04,x+r-.04,entry.bottom+2.16,entry.bottom+2.34,-.652,stone,-.846);
 }
 if(face.spandrels)for(const o of holes){
  if(o.kind!=='window')continue;
  bar(o.u-o.half-.02,o.u+o.half+.02,o.bottom-.762,o.bottom-.078,.025,color('#ae6751'));
 }
 if(face.veranda){
  const x=w*.575;
  bar(0,x,0,2.99,1.52,paint);bar(-.03,x+.03,2.98,3.12,1.71,roof);
  for(let i=0;i<9;i++)windowAt(batch,frame,(i+.5)*x/9,1,x/9-.146,1.53,1.52,stone,glass);
 }
 for(const t of face.lunettes||[]){
  const x=t*w,y=face.sills[0]+face.windowHeight+.035;
  arch(batch,frame,x,y,.707,.495,.082,paint.clone().multiplyScalar(.82));
  archTrim(batch,frame,x,y,.702,.49,stone,.093);
  bar(x-.952,x+.952,y-.06,y+.06,.212);
 }
 for(const t of face.bayTrim||[]){
  const x=t*w;
  for(const u of [x-1.76,x+1.76]){
   for(let y=.51;y<h-.24;y+=.38)bar(u-.166,u+.166,y,y+.366,.12);
  }
  arch(batch,frame,x,h-.022,1.21,.92,.171,stone);
  arch(batch,frame,x,h-.026,1.04,.762,.186,paint);
  bar(x-1.44,x+1.44,h-.132,h+.031,.242);
 }
 if(face.stepEnd){
  bar(-.06,w+.06,h-.24,h+.76,.49,stone,-.31);
  bar(-.1,w+.1,h+.76,h+.91,.55,roof,-.34);
  bar(.177*w,.823*w,h+.87,h+1.36,.398,stone,-.31);
  raisedGable(batch,frame,w/2,.665*w,h+1.35,1.53,stone,roof,stone);
  archTrim(batch,frame,w*.5,h+.78,.631,.69,shadow,.566);
  archTrim(batch,frame,w*.5,h+.78,.623,.675,stone,.615);
  bar(w*.5-.99,w*.5+.99,h+.643,h+.785,.73);
 }
 if(face.timberPorch){
  const [u,width,d]=face.timberPorch,x=w*u,a=x-width*.5,b=x+width*.5,y=h*.5;
  const timber=color('#5c4a3b'),timber2=color('#76654e');
  bar(a,b,.14,y,d,timber);
  for(let k=0;k<3;k++){
   const u=a+(k+.5)*width/3;
   if(face.boardedBase===false)windowAt(batch,frame,u,.94,width/3-.36,1.52,d,stone,glass);
   else{
    bar(u-.65,u+.65,.71,2.34,d+.015,timber2,d);
    for(let v=.75;v<2.31;v+=.22)bar(u-.66,u+.66,v,v+.033,d+.03,timber,d);
   }
  }
  bar(a,b,y-.16,y+.024,d+.1,timber2);
  for(let s=a;s<b;s+=.144)bar(s,s+.13,y,y+1.04,d+.04,timber2,d-.06);
  for(let k=0;k<=4;k++){let s=a+k*width/4;bar(s-.071,s+.071,y,h-.03,d+.078,timber,d-.12)}
  bar(a,b,h-.24,h,d+.08,timber);
  const out={point:(i,j,z=0)=>p(i,j,z+d+.09)};
  raisedGable(batch,out,x,width+.48,h,1.36,timber,roof,timber2);
  for(const v of [-.45,.45])windowAt(batch,out,x+v,h+.056,.5,.53,.14,timber2,shadow);
 }
}

function thirdDetails(batch,frame,face,model,holes,stone,roof,paint){
 const w=frame.length,h=model.eave,p=frame.point;
 const bar=(a,b,y,Y,d,D,c)=>block(batch,frame,a,b,y,Y,d,D,c);
 const side=(x,d,D,y,z=0)=>{
  const a=p(x,0,d),b=p(x,0,D);
  rails(batch,wallFrame([a[0],a[2]],[b[0],b[2]],a[1]),0,D-d,y,z);
 };
 if(face.ridgeStacks){
  for(const x of [w*.314,w*.689]){
   const y=h+model.roofRise+.49;
   bar(x-.225,x+.225,h+.12,y,-5.16,-4.64,stone);
   bar(x-.276,x+.276,y-.113,y+.04,-5.21,-4.59,roof);
  }
 }
 if(face.decks){
  const {at,width,depth:d,style}=face.decks,x=w*at,a=x-width/2,b=x+width/2;
  for(const y of [.47,h/2]){
   bar(a,b,y-.19,y,0,d,stone);
   const high=y>1,closed=high&&style==='top',low=!high&&style==='bottom';
   if(closed||low){
    const t=closed?h-.18:y+1.02,c=color(closed?'#d0be91':'#696969');
    bar(a,b,y,t,d-.122,d,c);
    for(let u=a+.15;u<b;u+=.176)bar(u-.011,u+.011,y,t,d,d+.012,c.clone().multiplyScalar(.73));
    for(const u of [a+.06,b-.06])bar(u-.06,u+.06,y,t,.01,d,c);
    if(closed){
     for(let j=0;j<4;j++)windowAt(batch,frame,a+.762+(width-1.524)*(j+.5)/4,y+.92,(width-1.524)/4-.166,1.41,d+.036,stone,glass);
    }else{
     for(let u=a+.24;u<b;u+=.198)bar(u-.015,u+.015,t,h/2-.16,d-.07,d-.04,metal);
    }
   }else{
    rails(batch,frame,a+.07,b-.07,y,d-.076);
    for(const u of [a+.094,b-.094])side(u,.026,d-.064,y);
   }
  }
  for(const u of [a+.364,b-.364]){
   bar(u-.331,u+.331,.01,h-.14,d-.665,d-.003,stone);
   for(const y of [.46,h/2-.14,h-.32])bar(u-.383,u+.383,y-.161,y+.065,d-.721,d+.05,stone);
  }
  bar(a-.102,b+.102,h-.402,h-.144,-.025,d+.104,stone);
  bar(a-.21,b+.21,h-.166,h-.074,-.025,d+.208,stone);
  bar(a-.082,b+.082,h/2-.265,h/2-.153,-.025,d+.086,stone);
  const A=p(a-.24,h-.075,d+.26),B=p(b+.24,h-.075,d+.26),
    C=p(b+.24,h-.075,-.38),D=p(a-.24,h-.075,-.38),E=p(a+1.22,h+.72,-1.67),F=p(b-1.22,h+.72,-1.67);
  batch.quad(A,B,F,E,roof);batch.face(A,E,D,roof);batch.face(B,C,F,roof);batch.quad(C,D,E,F,roof);
 }
 if(face.pedimentCap){
  const [span,r,dep]=face.pedimentCap,x=w/2;
  pediment(batch,frame,h,x-span/2,x+span/2,r,paint,stone);
  for(const s of [-1,1]){
   const u=x+s*(span/2+.16);
   batch.quad(p(u,h-.052,.26),p(x,h+r+.068,.26),p(x,h+r+.068,-dep),p(u,h-.052,-dep),roof);
  }
  roundWindow(batch,frame,x,h+r*.413,.342,.127,stone);
 }
 if(face.cornerGlass!=null){
  const a=face.cornerGlass?w-3.27:0,b=a+3.27,c=color(face.shutters?'#665345':'#908777');
  for(const y of [0,h/2]){
   bar(a,b,y,y+h/2-.05,.013,.082,c);
   for(let u=a+.12;u<b;u+=.174)bar(u-.012,u+.012,y,y+h/2-.05,.081,.093,c.clone().multiplyScalar(.72));
   if(!face.shutters) for(let j=0;j<4;j++)windowAt(batch,frame,a+.53+j*.736,y+.903,.612,1.49,.11,stone,glass);
   bar(a,b,y+.71,y+.79,.082,.147,stone);
  }
 }
 if(face.cornerWing!=null){
  const k=face.cornerWing,t=Math.tan(Math.PI/8)*.995,a=k===1?w-3.02:0,b=k===0?3.02:w,y=3.36;
  bar(a,b,y-.175,y,-.018,1,stone);
  for(const u of [a,b]){
   if((k===0&&u===b)||(k===1&&u===a)){side(u,0,.97,y);continue;}
   const v=u+(u===a?-t:t);
   batch.face(p(u,y),p(u,y,1),p(v,y,1),stone);
   batch.face(p(u,y-.175),p(v,y-.175,1),p(u,y-.175,1),stone);
   bar(Math.min(u,v),Math.max(u,v),y-.175,y,.977,1,stone);
  }
  rails(batch,frame,k===1?a:a-t,k===0?b:b+t,y,.969);
 }
 if(face.redCorners){
  const brick=color('#9b533c');
  for(const x of [0,w-1.52])for(let y=.3;y<h-.3;y+=.529)bar(x,x+1.52,y,y+.425,0,.074,brick);
  for(const o of holes)if(o.kind==='window')bar(o.u-o.half-.19,o.u+o.half+.19,o.top+.097,o.top+.27,.01,.156,brick);
 }
 if(face.capStone)bar(w/2-.242,w/2+.242,5.98,6.36,.017,.146,stone);
 for(const d of face.entries||[])if(d.hood){
  entrancePorch(batch,frame,d.at*w,2.67,d.height+d.bottom+.14,stone,metal);
 }
 if(face.endGallery)for(const x of [w*.46-2.85,w*.46+2.85])bar(x-.12,x+.12,.12,h,-.05,.41,paint);
}

function fourthDetails(batch,frame,face,model,holes,stone,roof,paint){
 const w=frame.length,h=model.eave,p=frame.point;
 const bar=(a,b,y,Y,d,D,c=stone)=>block(batch,frame,a,b,y,Y,d,D,c);
 const slab=(a,b,y,d,c=stone)=>bar(a,b,y-.11,y,-.02,d,c);
 const apex=(x,width,rise,depth,fill,edge=.14,level=h,boards=false)=>{
  const half=width*.5;
  batch.face(p(x-half,level-.03,edge),p(x+half,level-.03,edge),p(x,level+rise,edge),fill);
  if(boards)for(let u=-half+.098;u<half;u+=.148){
   const y=level+rise*(1-Math.abs(u)/half);
   bar(x+u-.014,x+u+.014,level-.01,y,edge,edge+.014,color('#563b2b'));
  }
  for(const sign of [-1,1]){
   const u=x+sign*(half+.13),a=level-.05,b=level+rise+.025;
   batch.quad(p(x,b,edge+.16),p(u,a,edge+.16),p(u,a,-depth),p(x,b,-depth),roof);
   batch.quad(p(x,b,edge+.16),p(u,a,edge+.16),p(u,a-.117,edge+.16),p(x,b-.117,edge+.16),roof);
  }
 };
 if(face.timberPeak){
  const [at,width,rise,d]=face.timberPeak;
  apex(at*w,width,rise,d,color('#825238'),.21,h,true);
 }
 if(face.shafts){
  const [xs,depth]=face.shafts;
  for(const t of xs){
   const x=w*t,y=h+model.roofRise+.38;
   bar(x-.54,x+.54,h-.01,y,-depth-.31,-depth+.31,stone);
   bar(x-.62,x+.62,y-.103,y+.05,-depth-.396,-depth+.396,roof);
  }
 }
 if(face.panelBlock){
  if(face.panelBase)for(let t=2.31;t<w-.45;t+=5.62){
   bar(t-.37,t+.37,.29,.58,.015,.078,metal);
   for(let j=0;j<3;j++)bar(t-.39,t+.39,.3+j*.102,.331+j*.102,.076,.1,shadow);
  }
  if(face.pipeRail)bar(0,w,3.18,3.257,.054,.136,color('#be9551'));
  if(face.landing){
   const x=w*face.landing,d=1.73,pl=color('#b1b1a6');
   bar(x-.991,x+.991,-.36,2.48,-.1,d,pl);
   bar(x-.567,x+.567,.07,2.184,d,d+.063,color('#4b382e'));
   bar(x-.469,x-.424,1.031,1.12,d+.056,d+.119,metal);
   bar(x-1.237,x+1.237,2.435,2.57,-.04,d+.306,shadow);
   bar(x-1.32,x+1.32,2.565,2.67,-.05,d+.37,roof);
   for(const s of [-1,1]){
    const u=x+s*.993;
    batch.quad(p(u,.94,.38),p(u,.94,1.25),p(u,1.76,1.25),p(u,1.76,.38),glass);
    bar(u-.023,u+.023,1.281,1.322,.364,1.26,stone);
   }
   bar(x-.793,x+.793,-.36,.119,d,d+.45,pl);
  }
  if(face.grille){
   const [a,b]=face.grille;
   for(let u=a;u<b;u+=.154)bar(u,u+.021,1.823,3.459,.291,.313,stone);
   for(const y of [1.85,2.63,3.4])bar(a,b,y,y+.04,.292,.328,stone);
  }
 }
 if(face.guard||face.panelBlock&&w>6){
  for(let x=.15;x<w;x+=1.85)bar(x-.021,x+.021,h-.025,h+.602,-.145,-.105,metal);
  for(const y of [h+.188,h+.575])bar(0,w,y,y+.027,-.153,-.099,metal);
 }
 if(face.brickPeaks)for(const t of face.brickPeaks){
  const x=t*w;
  apex(x,7.07,1.39,4.71,paint,.057,h-.022);
  for(let q=.062;q<1.37;q+=.108){
   const u=3.52*(1-q/1.39);
   bar(x-u,x+u,h+q,h+q+.013,.058,.077,color('#614134'));
  }
 }
 if(face.historicEave){
  bar(-.05,w+.05,h-.307,h-.181,0,.324);
  bar(-.05,w+.05,h-.146,h-.013,0,.414);
  for(let u=.24;u<w-.12;u+=.596)bar(u-.082,u+.082,h-.563,h-.304,.005,.26);
  for(const o of holes)if(o.kind==='window'&&o.row>0){
   const u=o.u,a=o.half+.152;
   bar(u-a,u+a,o.bottom-.207,o.bottom-.123,.006,.217);
  }
 }
 if(face.atlasPortico){
  const x=w*face.pavilion,depth=2.25,top=h;
  for(const s of [-1,1]){
   const l=x+s*5.16;
   bar(l-.191,l+.191,h-.17,h+.69,.02,depth);
   bar(l-.249,l+.249,h+.685,h+.79,-.08,depth+.13,roof);
   bar(x+s*3.63-.32,x+s*3.63+.32,h-.07,h+1.08,1.91,depth+.053);
  }
  // Elevated masonry arch, open underneath, with a curved inner soffit.
  for(let i=0;i<32;i++){
   const a=i/16-1,b=(i+1)/16-1;
   const q=(t,back=false,upper=false)=>p(x+t*3.59,h+(upper?3.07-1.13*Math.abs(t):-.34+1.49*Math.sqrt(Math.max(0,1-t*t))),back?-.22:depth+.083);
   batch.quad(q(a),q(b),q(b,false,true),q(a,false,true),stone);
   batch.quad(q(a),q(b),q(b,true),q(a,true),stone.clone().multiplyScalar(.68));
   batch.quad(q(a,false,true),q(b,false,true),q(b,true,true),q(a,true,true),roof);
  }
  archTrim(batch,frame,x,h-.321,3.575,1.49,stone,depth+.115);
  for(const s of [-1,1]){
   const u=x+3.59*s;
   bar(u-.146,u+.146,h+.09,h+1.926,-.214,depth+.083);
   batch.quad(p(x,h+3.104,depth+.172),p(u,h+1.971,depth+.172),p(u,h+1.972,-.29),p(x,h+3.104,-.29),roof);
   batch.quad(p(x,h+3.101,depth+.174),p(u,h+1.972,depth+.174),p(u,h+1.882,depth+.174),p(x,h+3.011,depth+.174),roof);
  }
 }
 if(face.end43){
  const x=w/2,cream=color('#d8c6aa');
  bar(-.02,w+.02,h-.306,h+.88,-.24,.19,cream);
  bar(-.12,w+.12,h+.871,h+.978,-.36,.277,roof);
  bar(.174*w,.826*w,h+.97,h+1.51,-.22,.212,cream);
  apex(x,.652*w,1.96,.31,cream,.224,h+1.51);
  arch(batch,frame,x,h+1.14,.663,.75,.297,shadow);
  arch(batch,frame,x,h+1.16,.542,.622,.307,cream);
  archTrim(batch,frame,x,h+1.132,.776,.845,stone,.342);
  bar(x-.987,x+.987,h+.964,h+1.157,.22,.497,stone);
  for(const u of [.178*w,.822*w])bar(u-.115,u+.115,h+.15,h+1.52,.193,.318,cream);
 }
 if(face.patchRoof){
  const y=(z)=>h+2.54*(.42-z)/7.825+.029;
  for(let n=0;n<41;n++){
   const a=.24+n*.858,b=a+.824,shade=['#775a49','#866856','#765745','#6c5247','#826355'][n%5];
   const c=n===4||n===15||n===16||n===31?'#b2a991':shade;
   batch.quad(p(a,y(.39),.39),p(b,y(.39),.39),p(b,y(-7.37),-7.37),p(a,y(-7.37),-7.37),color(c));
  }
 }
 if(face.shopPeak){
  const x=face.shopPeak*w;
  apex(x,7.76,2.20,6.97,paint,.26,h);
  for(const u of [x-1.65,x+1.65])bar(u-.11,u+.11,.04,2.94,1,1.22);
  slab(x-2.07,x+2.07,2.99,1.43);
  arch(batch,frame,x,h+.35,.448,.396,.296,shadow);
 }
}

function fifthDetails(batch,frame,face,model,holes,stone,roof,paint){
 const w=frame.length,h=model.eave,p=frame.point;
 const bar=(a,b,y,Y,d,D,c=stone)=>block(batch,frame,a,b,y,Y,d,D,c);
 for(const [t,width,r] of face.cross5||[]){
  const x=w*t,a=x-width/2,b=x+width/2,reach=8.17;
  pediment(batch,frame,h,a,b,r,paint,stone);
  for(const sign of [-1,1]){
   const u=x+sign*(width*.5+.17);
   batch.quad(p(u,h-.026,.623),p(x,h+r+.084,.623),p(x,h+r+.084,-reach),p(u,h-.026,-reach),roof);
   batch.quad(p(u,h-.147,.624),p(x,h+r-.035,.624),p(x,h+r+.084,.624),p(u,h-.026,.624),roof);
  }
  if(!face.portal5||face.oculus6)roundWindow(batch,frame,x,h+r*.386,.304,.138,stone);
 }
 for(const [t,width,kind] of face.bay5||[]){
  const x=t*w,a=x-width/2,b=x+width/2,cap=kind==='upper';
  const y=cap?6.72:face.sills[1]-.655,Y=cap?h-.116:face.sills[2]-.574;
  const pts=[[a,-.025],[a+.88,1.186],[b-.88,1.186],[b,-.025]];
  const c=cap?stone:paint.clone().lerp(stone,.72);
  for(let j=0;j<3;j++){
   const A=p(pts[j][0],0,pts[j][1]),B=p(pts[j+1][0],0,pts[j+1][1]);
   const fr=wallFrame([A[0],A[2]],[B[0],B[2]],A[1]),l=fr.length;
   block(batch,fr,0,l,y,Y,-.056,0,c);
   const s=cap?[8.12,11.31]:[face.sills[1]];
   for(const low of s) windowAt(batch,fr,l/2,low,l*(j===1?.779:.596),1.69,.022,stone,glass,{panes:j===1?3:1,clearTop:true});
   for(const hi of [y+.14,Y-.017,...(cap?[10.16]:[])]){
    block(batch,fr,-.069,l+.07,hi-.136,hi,-.06,.086,stone);
    block(batch,fr,-.047,l+.05,hi-.217,hi-.137,-.042,.038,stone);
   }
   if(cap&&j===1)for(const z of [7.52,10.72]){
    block(batch,fr,-.049,l+.049,z-.09,z,0,.267,stone);
    rails(batch,fr,0,l,z,.242);
   }
   for(const hi of [y,Y])batch.face(p(x,hi,0),fr.point(0,hi),fr.point(l,hi),stone);
  }
 }
 if(face.risalit5){
  const [t,width,dep]=face.risalit5,x=t*w;
  bar(x-width/2,x+width/2,.23,h,.002,dep,paint);
  for(const y of face.sills)windowAt(batch,frame,x,y,2.17,1.67,dep,stone,glass,{panes:3,clearTop:true});
  bar(x-width/2-.12,x+width/2+.12,3.26,3.42,.01,dep+.09);
 }
 if(face.apron5){
  for(const u of face.windows[0]){
   const x=w*u;
   for(const y of face.sills)bar(x-.685,x+.685,y-.676,y-.095,.001,.034,color('#f1dfbc'));
   bar(x-.38,x+.38,.35,.71,.012,.065,shadow);
  }
 }
 if(face.portal5){
  const x=w/2,s=2.235;
  archTrim(batch,frame,x,3.62,s+.13,1.81,stone,.22);
  for(const u of [x-s-.129,x+s+.129]){
   bar(u-.128,u+.128,0,3.65,.008,.246);
   bar(u-.2,u+.2,3.49,3.68,.011,.306);
   bar(u-.194,u+.194,.016,.52,.01,.27);
  }
  bar(x-.21,x+.21,5.16,5.71,.01,.33);
 }
 if(face.attic5){
  bar(-.23,w+.23,h-.18,h+.79,-.43,.21);
  bar(-.32,w+.32,h+.76,h+.94,-.46,.32,roof);
  pediment(batch,frame,h+.88,-.04,w+.04,.71,stone,stone);
 }
}
// The actual panel on Lenina 11 is mapped from five points on the street panorama.
function leninaMural(group,frame,model,placement){
 const map=paintedFacade(placement.gableArt5,placement.onTexture);
 map.colorSpace=THREE.SRGBColorSpace;
 const w=frame.length,h=model.eave;
 const pts=[[w*.065,.82,451,320],[w*.935,.82,247,327],[w*.935,h-.22,232,110],[w*.5,h+1.72,344,67],[w*.065,h-.22,452,118]];
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pts.flatMap(([x,y])=>frame.point(x,y,.093)),3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(pts.flatMap(([,,x,y])=>[x/640,1-y/403]),2));
 geo.setIndex([0,1,2,2,3,4,2,4,0]);
 group.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide})));
}

function sixthDetails(batch,frame,face,model,holes,stone,roof,paint){
 const w=frame.length,h=model.eave,p=frame.point;
 const bar=(a,b,y,Y,d,D,c=stone)=>block(batch,frame,a,b,y,Y,d,D,c);
 if(face.corner6)for(const x of [0,w-.56])bar(x,x+.56,.36,h-.12,.005,.082);
 if(face.cornerRust6){
  for(let y=.44;y<7.28;y+=.35){
   if(y<6.82&&y+.334>face.sills[1]){
    for(const a of [0,w*.5+.83])bar(a,a+w*.5-.83,y,y+.334,.002,.082);
   }else bar(-.01,w+.01,y,y+.334,.002,.082);
  }
  bar(-.04,w+.04,7.28,7.42,.01,.123);
 }
 for(const [u,b,dir,width,depth,canopy,ht,foot=0] of face.stoops6||[]){
  const x=w*u,a=x-width/2,z=x+width/2,edge=dir>0?z:a,N=Math.ceil((b-foot)/.165),step=.307;
  const steel=color(canopy?'#753d32':'#474e50'),deck=canopy?steel:color('#bba996');
  bar(a,z,b-.147,b,0,depth,deck);
  for(const U of [a+.049,z-.049])for(const d of [.145,depth-.08])bar(U-.05,U+.05,Math.min(foot,0)-1,b-.1,d-.05,d+.05,steel);
  rails(batch,frame,a,z,b,depth-.04);
  const ramp=(x1,y1,x2,y2,d,t)=>{
   for(const side of [-.027,.027]) batch.quad(p(x1,y1,d+side),p(x2,y2,d+side),p(x2,y2+t,d+side),p(x1,y1+t,d+side),steel);
   batch.quad(p(x1,y1+t,d-.027),p(x1,y1+t,d+.027),p(x2,y2+t,d+.027),p(x2,y2+t,d-.027),steel);
  };
  for(let i=0;i<N;i++){
   const X=edge+dir*i*step,Y=b-(b-foot)*i/N;
   bar(Math.min(X,X+dir*step),Math.max(X,X+dir*step),Y-.075,Y,.126,depth,deck);
   if(i%2===0||i===N-1)for(const d of [.18,depth-.04])bar(X-.025,X+.025,Y-.1,Y+.94,d-.025,d+.025,steel);
  }
  for(const d of [.18,depth-.04]){
   for(const y of [.43,.897,-.165])ramp(edge,b+y,edge+dir*step*N,foot+y,d,y<0?.122:.057);
  }
  if(canopy){
   const H=b+ht+.21;
   bar(a-.49,z+.49,H,H+.118,.004,depth+.33,steel);
   bar(a-.49,z+.49,H-.159,H+.03,depth+.29,depth+.36,steel);
   for(const X of [a,z])bar(X-.04,X+.04,b,H,depth-.07,depth,steel);
  }
 }
 for(const u of face.oriels6||[]){
  const x=w*u,y=4.03,Y=face.sills[3]-.58;
  const pts=[[x-2.09,-.019],[x-1.19,1.193],[x+1.19,1.193],[x+2.09,-.019]];
  for(let j=0;j<3;j++){
   const A=p(pts[j][0],0,pts[j][1]),B=p(pts[j+1][0],0,pts[j+1][1]);
   const fr=wallFrame([A[0],A[2]],[B[0],B[2]],A[1]),l=fr.length;
   block(batch,fr,0,l,y,Y,-.059,0,paint);
   for(const low of face.sills.slice(1,3))windowAt(batch,fr,l/2,low,l*(j===1?.838:.623),1.69,.012,stone,glass,{panes:j===1?3:1,clearTop:true});
   for(const hi of [y+.099,7.43,Y]){
    block(batch,fr,-.049,l+.05,hi-.135,hi,-.048,.092,stone);
    block(batch,fr,-.035,l+.035,hi-.212,hi-.139,-.043,.049,stone);
   }
   for(const hi of [y,Y])batch.face(p(x,hi,0),fr.point(0,hi),fr.point(l,hi),stone);
  }
 }
 if(face.order6){
  const n=face.order6,span=w/n;
  for(let j=0;j<=n;j++){
   const x=j===0?.24:j===n?w-.24:span*j;
   bar(x-.23,x+.23,3.44,h-.64,.002,.114);
   bar(x-.29,x+.29,h-.75,h-.57,.006,.18);
   bar(x-.29,x+.29,3.45,3.62,.006,.152);
   for(const u of [x-.15,x+.15])bar(u-.026,u+.026,3.63,h-.76,.103,.14);
  }
  bar(-.1,w+.1,h-.56,h-.4,.01,.21);
  bar(-.19,w+.19,h-.29,h-.11,-.04,.337);
  for(let j=0;j<n;j++){
   const x=(j+.5)*span;
   bar(x-.45,x+.45,h-.397,h-.29,.02,.18);
  }
 }
 if(face.attic6){
  const L=face.attic6;
  bar(-.115,L,h-.24,h+.97,-.46,.151);
  bar(-.195,L+.13,h+.857,h+1.03,-.54,.238,roof);
  pediment(batch,frame,h+1.02,0,L,1.19,stone,stone);
  for(const x of [0,L]){
   for(const d of [-.47,.147])batch.face(p(0,h+1,d),p(L,h+1,d),p(L/2,h+2.21,d),stone);
   batch.quad(p(x,h+1.05,-.58),p(x,h+1.05,.26),p(L/2,h+2.28,.26),p(L/2,h+2.28,-.58),roof);
  }
 }
 if(face.vent6){
  const x=w*.5;
  pediment(batch,frame,h,x-2.4,x+2.4,.973,roof,stone);
  bar(x-.414,x+.414,h,h+.68,-.096,.116,shadow);
  for(let y=h+.102;y<h+.674;y+=.138)bar(x-.409,x+.409,y,y+.029,.107,.145,metal);
  for(const u of [x-2.52,x+2.52])batch.quad(p(u,h,.28),p(x,h+1.09,.28),p(x,h+1.09,-2.44),p(u,h,-2.44),roof);
 }
}

// Old Town gallery finishes. UVs carry the height above base and below eave per vertex.
const common=`
varying vec2 vHeight;varying vec3 vPlace;
varying vec3 vAxis;
float hsh(vec2 t) {
 vec3 a=fract(vec3(t.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise2(vec2 p) {
 vec2 f=fract(p); f=f*f*(3.-2.*f); vec2 a=floor(p);
 return mix(mix(hsh(a),hsh(a+vec2(1.,0.)),f.x),mix(hsh(a+vec2(0.,1.)),hsh(a+vec2(1.)),f.x),f.y);
}
`;
const coat=`
vec3 n=normalize(vAxis);
vec3 p=vPlace;
vec2 across=normalize(vec2(-n.z,n.x)+vec2(.000001));
vec2 st=vec2(dot(p.xz,across),p.y);
float grain=noise2(st*94.);
float weather=.47*noise2(st*.86)+.32*noise2(st*3.6)+.21*noise2(st*14.);
float darken=.98+.24*(weather-.5)+.13*(grain-.5);
if(abs(n.y)<.05) {
 #if PART==0
  darken*=.70+.30*smoothstep(.03,.66,vHeight.x);
  darken*=.78+.22*smoothstep(0.,.83,vHeight.y);
  #ifdef IS_BLOCK
   vec2 g=st/vec2(.54,.245);
   g.x+=.5*mod(floor(g.y),2.);
   vec2 q=abs(fract(g)-.5);
   float m=max(smoothstep(.434,.496,q.y),smoothstep(.466,.5,q.x));
   darken*=.82+.34*hsh(floor(g))-.42*m*(1.-smoothstep(.03,.19,fwidth(p.y)));
  #endif
  #ifdef IS_BRICK
   vec2 grid=st/vec2(.258,.083);
   grid.x+=mod(floor(grid.y),2.)*.5;
   float coverage=1.-smoothstep(.018,.080,fwidth(p.y));
   vec2 q=abs(fract(grid)-.5);
   float seam=smoothstep(.425,.493,q.y)+smoothstep(.465,.50,q.x);
   float tile=hsh(floor(grid));
   diffuseColor.rgb=mix(diffuseColor.rgb*(.83+.32*tile),vec3(.32,.27,.23),min(.55,seam*.37)*coverage);
  #endif
  #ifdef IS_TIMBER
   vec2 wood=st*vec2(1.4,66.);
   float band=fract(p.y/.215);
   darken*=.71+.24*sin(band*3.14159)+.11*noise2(wood)+.08*hsh(vec2(floor(p.y/.215)));
  #endif
  darken*=1.-.08*noise2(st*vec2(7.,.23));
 #else
  vec3 tint=diffuseColor.rgb;
  if(tint.b>tint.r*1.13 && tint.g>tint.r*1.09 && tint.r<.31) {
   vec3 ray=normalize(cameraPosition-p);
   vec3 refl=reflect(-ray,n);
   float cloud=noise2(refl.xz*5.+refl.y*3.);
   float sky=smoothstep(-.055,.14,refl.y-.09*noise2(refl.xz*37.));
   vec3 outside=mix(vec3(.088,.102,.073),vec3(.34,.49,.65)+cloud*.28,sky);
   float blinds=.5+.5*sin(36.*st.x+noise2(st*vec2(5.,.5))*3.);
   diffuseColor.rgb=mix(tint*(.42+.21*blinds),outside,.16+.34*pow(1.-abs(dot(n,ray)),3.));
  }
 #endif
} else if(abs(n.y)>.56) {
 #if PART==2
  float s=dot(p.xz,across)/.58;
  float seam=abs(fract(s)-.5);
  darken=.86+.18*noise2(p.xz*1.7)+.10*noise2(p.xz*37.)+.055*noise2(p.xz*.29);
  darken+=((smoothstep(.415,.46,seam)-smoothstep(.46,.49,seam))*.23-.22*smoothstep(.46,.5,seam))*(1.-smoothstep(.04,.52,fwidth(s)));
 #endif
}
diffuseColor.rgb*=darken;`;
function oldSurface(kind,type) {
 const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 mat.defines={PART:kind};
 if(type==='blockwork')mat.defines.IS_BLOCK=1;
 if(type==='brick')mat.defines.IS_BRICK=1;
 if(type==='timber')mat.defines.IS_TIMBER=1;
 mat.onBeforeCompile=s=>{
  
  s.vertexShader='varying vec2 vHeight;varying vec3 vPlace;varying vec3 vAxis;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHeight=uv; vPlace=position; vAxis=normal;');
  s.fragmentShader=common+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+coat);
 };
 return mat;
}

function oldTrim(tr,frames,wing){
 const a=wing.profile,cap=color('#656159'),alu=color('#7e7b70'),gold=color(a.stone);
 const rad=a.bearing*Math.PI/180;
 const score=f=>f.length*Math.max(0,f.nx*Math.sin(rad)-f.nz*Math.cos(rad))**6;
 const front=frames.reduce((f,g)=>score(f)>score(g)?f:g);
 const top=a.eave;
 for(const [j,f]of frames.entries()){
  if(f.length<4.2||a.shop1!==undefined||a.archR!==undefined)continue;
  const isFront=f===front;
  const fc=a.edgeFaces?.[j] || (isFront?a.faces?.front:null);
  const classical=fc && fc.trimMode!=='plain' && a.finish!=='timber';
  if(wing.gableArt5 && j===0)continue;
  if(a.roofRise>.24 && a.finish!=='timber' && !(a.revisionMore3===76&&j===0)) {
   const d=classical?.415:.235;
   block(tr,f,0,f.length,top-.15,top-.037,d-.074,d+.036,cap);
   if(f.length>9){
    for(const x of (fc?.avoidPipes||fc?.downpipes?.length?[]:[.42,f.length-.42])){
     if((fc?.entries||[]).some(e=>Math.abs(x-e.at*f.length)<1.05))continue;
     const dep=classical?.177:.13;
     for(let i=0;i<10;i++){
      const s=2*Math.PI*i/10,t=s+Math.PI/5;
      const at=(v,y,z=dep)=>f.point(x+.071*Math.cos(v),y,z+.071*Math.sin(v));
      for(const [y,h,b,c]of [[.18,.35,dep+.18,dep],[.35,top-.52,dep,dep],[top-.52,top-.126,dep,d-.02]]){
       tr.quad(at(s,y,b),at(t,y,b),at(t,h,c),at(s,h,c),alu);
      }
     }
     for(let y=.72;y<top-.4;y+=2.28)block(tr,f,x-.076,x+.076,y,y+.038,-.016,dep+.076,cap);
    }
   }
  }
  if(classical && isFront && a.rows>1) {
   const count=Math.max(2,Math.round(f.length/.64));
   for(let i=0;i<count;i++){
    const x=(i+.5)/count*f.length;
    block(tr,f,x-.073,x+.073,top-.625,top-.33,0,.195,gold);
   }
  }
 }

}

// Facade details use the same local wall axes and base as the window cut-outs.
function districtFace(batch,f,face,a,stone,roof,paint){
 const l=f.length,h=a.eave,p=f.point,x=l/2, dark=color('#494541');
 const bar=(s,t,b,y,d,c=stone,z=0)=>block(batch,f,s,t,b,y,z,d,c);
 if(face.sheet1){for(let x=.07;x<l;x+=.318)bar(x,x+.043,face.plinth,h,.063,paint.clone().multiplyScalar(.82))}
 if(face.timberMore){
  for(const u of [.13,l-.13])bar(u-.105,u+.105,.35,h,.104,color('#b8a589'));
  bar(-.09,l+.09,h-.17,h,.27,stone);
  for(const [n,us]of face.windows.entries())for(const u of us){
   const b=face.sills[n],w=face.windowWidth/2+.095,r=u*l;
   if(r-w<.14||r+w>l-.14)continue;
   for(const dir of [-1,1])bar(r+w*dir-.05,r+w*dir+.05,b-.11,b+face.windowHeight+.08,.078);
   bar(r-w-.075,r+w+.075,b+face.windowHeight+.085,b+face.windowHeight+.19,.132);
  }
 }
 if(face.landingMore) {
  bar(x-1.23,x+1.23,2.78,2.95,1.5,roof);
  for(const t of [x-1.12,x+1.12])bar(t-.065,t+.065,0,2.8,1.36,dark,1.23);
 }
 if(face.panelsMore){
  for(let t=0;t<l;t+=l/(l>20?12:3))bar(t,t+.029,.33,h,.012,color('#8b8884'));
  for(const y of [3.21,6.31])bar(0,l,y,y+.036,.017,color('#7a7166'));
 }
 if(face.clockMore){
  for(const u of [.34,l-.34,x-1.24,x+1.24])bar(u-.18,u+.18,3.73,h-.21,.236);
  bar(x-2.14,x+2.14,.35,3.05,1.58,color('#a4b3ae'));
  for(const u of [x-1.55,x+1.55])windowAt(batch,f,u,1.04,.92,1.77,1.6,stone,glass,{panes:2});
  doorAt(batch,f,x,.4,1.91,2.51,1.61,stone,glass);
  for(const s of [-1,1]){
   const u=x+2.45*s;
   batch.quad(p(x,3.91,1.92),p(u,3.09,1.92),p(u,3.09,0),p(x,3.91,0),roof);
   for(let i=0;i<3;i++)bar(x-2.29-i*.12,x+2.29+i*.12,0,.41-i*.13,2.1+i*.31,stone,1.57);
  }
  pediment(batch,wallFrame([p(0,0,1.87)[0],p(0,0,1.87)[2]],[p(l,0,1.87)[0],p(l,0,1.87)[2]],p(0,0)[1]),3.08,x-2.38,x+2.38,.81,stone,stone);
  for(let i=0;i<36;i++){
   const point=(i,r,z)=>p(x+r*Math.cos(i*Math.PI/18),h+.82+r*Math.sin(i*Math.PI/18),z);
   for(const [r,z,c]of [[.64,.23,dark],[.55,.246,stone]])batch.face(point(i,0,z),point(i,r,z),point(i+1,r,z),c);
   if(i%3===0)batch.face(point(i,.38,.25),point(i,.51,.25),point(i+.7,.51,.25),dark);
  }
  bar(x-.021,x+.021,h+.82,h+1.24,.27,dark,.25);bar(x-.28,x+.017,h+.794,h+.841,.27,dark,.25);
 }
 if(face.hallMore){
  for(let n=0;n<=6;n++){const u=n*l/6;bar(u-.22,u+.22,.37,h-.34,.39,paint);bar(u-.29,u+.29,h-.59,h-.37,.49,stone)}
  bar(-.32,l+.32,h-.38,h,.64,stone);bar(-.41,l+.41,h,h+.16,.78,roof);
 }
 if(face.plaquesMore){
  for(const u of face.windows.at(-1)){
   const c=u*l;
   for(const y of [3.44,6.94])bar(c-.73,c+.73,y-.24,y+.24,.058,color('#ecd7bb'));
  }
 }
 if(face.colorMore)for(const [i,c]of ['#4296ad','#e2b726','#ad3937'].entries())bar(l*.073,l*.118,3.1*i+.6,3.1*i+3.68,.084,color(c));
 if(face.shopMore||a.fasciaMore)bar(-.064,l+.064,h-.79,h+.16,.235,color(a.fasciaMore||'#dadbd5'));
 if(face.factoryMore||face.monitorMore){
  const n=Math.max(1,Math.round(l/5.9));
  for(let j=0;j<=n;j++){
   const u=j*l/n;
   if((face.doorsMore||[]).some(([t,w])=>Math.abs(u-l*t)<w/2+.16))continue;
   if(face.windows.some(us=>us.some(t=>Math.abs(t*l-u)<(face.windowWidth||1.2)/2+.08)))continue;
   bar(u-.105,u+.105,.09,h-.14,.169,paint.clone().multiplyScalar(.78));
  }
  bar(-.14,l+.14,h-.23,h,.275,roof);
 }
 if(face.monitorMore){
  const L=l*.16,R=l*.84;
  bar(L,R,h+.22,h+3.33,-2.45,paint,-6.11);
  for(let t=L+.84;t<R-.65;t+=1.58)windowAt(batch,f,t,h+2.21,1.39,.88,-2.43,metal,glass,{panes:2});
  bar(L-.22,R+.22,h+3.34,h+3.55,-2.21,roof,-6.31);
 }
 for(const [u,width,height]of face.doorsMore||[]){
  const c=u*l,L=c-width/2,R=c+width/2,y=face.dockMore?.62:.054;
  bar(L-.14,R+.14,y,y+height+.13,.12,dark);
  bar(L,R,y,y+height,.15,color(face.gatePaint||'#687779'));
  for(let i=1;i<13;i++)bar(L+i*width/13-.015,L+i*width/13+.015,y,y+height,.173,dark,.15);
  bar(L-.36,R+.36,y+height+.12,y+height+.25,face.dockMore?2.35:.41,roof);
  if(face.dockMore)bar(L-.58,R+.58,0,.61,2.32,color('#90867a'));
 }
}
function districtMass(group,batch,frames,model,wing,roof,wall,stone){
 if(model.hallVolume){
  const f=frames[8],w=f.length,h=model.eave;
  block(batch,f,0,w,h-.13,h+1.17,-18,-3,wall);
  block(batch,f,-.15,w+.15,h+1.17,h+1.36,-18.15,-2.82,roof);
 }
 if(model.cinemaMore){
  const f=frames[0],p=f.point,w=f.length,H=model.eave;
  const tex=paintedFacade(wing.paintedEnd,wing.onTexture);tex.colorSpace=THREE.SRGBColorSpace;
  const g=new THREE.BufferGeometry();
  // Photo taken from the right. The five control points are the two floor
  // corners, the two spring points and the ridge of the painted gable.
  const pts=[[0,0,579,386],[w,0,388,406],[w,H,386,85],[w/2,H+model.roofRise,493,62],[0,H,573,132]];
  g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flatMap(([x,y])=>p(x,y,.11)),3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(pts.flatMap(([,,u,v])=>[u/720,1-v/480]),2));
  g.setIndex([0,1,2,0,2,3,0,3,4]);
  group.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide})));
  for(const [i,d]of model.correction===39?[]:[[1,2.25],[3,3.26]]){
   const a=frames[i],len=a.length;
   for(const [b,t,h]of [[.45,7,3.47],[7,len-5.4,6.65],[len-5.4,len,4.34]]){
    const u=i===1?b:len-t,v=i===1?t:len-b;
    block(batch,a,u,v,-.26,h,-.05,d,wall);
    block(batch,a,u-.16,v+.17,h,h+.16,0,d+.25,roof);
    if(h<4)doorAt(batch,a,(u+v)/2,.18,1.37,2.17,d+.035,wall,metal);
   }
   for(let n=0;n<4;n++)block(batch,a,8+n*4.65,9.1+n*4.65,6.66,H,0,.19,stone);
  }
 }
 for(const [index,[back,side,front]] of (model.barrels||[]).entries()){
  const f=frames[front],p=f.point,w=f.length,h=model.roofRise,D=frames[side].length;
  const at=(i,z,r=0)=>p(w/2+(w/2+r)*Math.cos(i*Math.PI/32),.36+(h+r)*Math.sin(i*Math.PI/32),z);
  for(let i=0;i<32;i++){
   batch.quad(at(i,.21),at(i+1,.21),at(i+1,-D-.18),at(i,-D-.18),roof);
   for(const z of [0,-D])batch.face(p(w*.5,.36,z),at(i,z),at(i+1,z),wall);
   for(let z=0;z>-D;z-=1.72)batch.quad(at(i,z,.055),at(i+1,z,.055),at(i+1,z-.058,.055),at(i,z-.058,.055),metal);
  }
  if(model.barrels.length===1){
   const m=frames[back],x=m.length/2;
   block(batch,m,x-2.19,x+2.19,0,4.12,0,.105,metal);
   block(batch,m,x-2.04,x+2.04,.04,3.97,.106,.14,color('#839093'));
   for(let i=1;i<=12;i++)block(batch,m,x-2.04,x+2.04,.31*i,.31*i+.025,.14,.165,metal);
   block(batch,m,x-2.29,x+2.29,4.12,4.23,.04,.62,roof);
   doorAt(batch,m,x+3.03,.04,1.1,2.2,.08,stone,metal);
  }
  if(model.barrels.length>1){
   block(batch,f,w*.22,w*.78,.16,3.72,0,.067,stone);
   doorAt(batch,f,w*.5,.13,2.58,2.75,.09,stone,glass);
   for(const u of [.312,.688])windowAt(batch,f,u*w,.44,1.8,2.25,.111,stone,glass,{panes:2});
   for(let n=0;n<7;n++)windowAt(batch,f,w*(.26+n*.08),2.87,.84,.75,.11,stone,glass,{panes:1});
   renderSign(group,f,w*.5,4.61,.15,model.barrelSigns?.[index]??'СКЛАД',4.74,.79,'#792d38','#ffeded',true);
  }
 }
}

// Weathered concrete bays, a continuous strip of industrial glazing and a
// short boiler-room wing face the pavement at Yuzhnaya 10K.
function southWorkshop(batch,frames,m){
  const [end,f]=frames,L=f.length,h=m.eave;
  const zinc=color('#797771'),tube=color('#9f8233'),pale=color('#ccc6b4'),dark=color('#676355');
  block(batch,f,-.1,L+.1,h-.16,h+.05,0,.24,zinc);
  block(batch,end,-.1,end.length+.1,h-.16,h+.05,0,.22,zinc);
  for(let i=0;i<10;i++){
    const a=i*L*.08,b=a+L*.08;
    const glass=color(i%3===1?'#666458':'#696b5f');
    const head=i<7?3.54:3.91;
    plane(batch,f,a+.14,b-.14,head,5.06,.068,glass);
    for(let j=1;j<5;j++){
      const u=a+(b-a)*j/5;
      block(batch,f,u-.024,u+.024,head,5.09,.07,.101,dark);
    }
    for(const y of [head,4.51,5.06])block(batch,f,a+.07,b-.07,y,y+.042,.07,.113,zinc);
    block(batch,f,a-.068,a+.068,.16,h-.14,.035,.138,pale);
    for(const y of [1.43,2.74,5.56])plane(batch,f,a+.06,b-.06,y,y+.021,.045,zinc);
    if(i%3===0)plane(batch,f,a+.07,a+.23,5.47,h-.19,.047,color('#aba692'));
  }
  const x=L*.846;
  block(batch,f,x-.34,x+.34,.07,h+.69,.021,.29,zinc);
  for(const d of [-.23,0,.23]){
    block(batch,f,x+d-.066,x+d+.066,.27,h+1.11,.29,.42,dark);
    block(batch,f,x+d-.096,x+d+.096,h+1.09,h+1.14,.255,.456,zinc);
  }
  block(batch,f,L*.809,L*.842,.22,.28,.12,.202,tube);
  block(batch,f,L*.809,L*.81,.24,3.1,.11,.185,tube);
  for(const d of [1,8.5,15.5,22.8])block(batch,end,d,d+.19,.07,h-.1,0,.175,pale);
  block(batch,end,0,end.length,4.85,5.03,0,.116,pale);
  const u=end.length*.28;
  block(batch,end,u-1.97,u+1.97,-.09,3.76,0,.13,color('#4f7161'));
  for(let s=-1.96;s<1.97;s+=.28)block(batch,end,u+s,u+s+.036,.02,3.75,.137,.158,color('#42574b'));
  block(batch,end,u-2.13,u+2.13,3.76,3.94,0,.57,zinc);
}

// Local geometry that needs vertical panels or curved architectural members.
function profileDetails(group,batch,frames,m,base,wall,stone,roof){
 if(m.southernShed){
   for(const f of frames.slice(0,3)){
     const L=f.length,h=m.eave,dark=color('#57382d');
     for(let i=1;i<L/.322;i++){
       const x=i*.322;
       const fill=color(['#a97558','#985f44','#784637','#ac7151','#8f5945','#755044'][i%6]);
       const low=.55+Math.sin(i*17)**2*.7;
       plane(batch,f,x,x+.18,low,h-.31,.028,fill);
       if(i%7===1)plane(batch,f,x+.06,x+.14,1.1,h-.31,.037,color('#b0896c'));
     }
     for(const x of [.07,L-.07])block(batch,f,x-.074,x+.074,-.04,h,.035,.154,dark);
     block(batch,f,0,L,h-.58,h-.47,0,.129,dark);
     block(batch,f,0,L,.52,.61,.016,.111,dark);
   }
 }
 if(m.counterRail){
   const f=frames[0],L=f.length;
   for(let x=.31;x<L;x+=2.99)block(batch,f,x-.033,x+.033,-.21,.76,.61,.68,stone);
   block(batch,f,.17,L-.13,.72,.795,.593,.692,color('#e6cf85'));
   for(const t of m.edgeFaces[0].windows[0]){
     const x=t*L;
     for(let i=-3;i<=3;i++)block(batch,f,x+i*.24-.014,x+i*.24+.014,1.05,2.57,.105,.157,metal);
     for(const y of [1.11,1.62,2.49])block(batch,f,x-.89,x+.89,y,y+.034,.114,.16,metal);
   }
 }
 revisionTwo(group,batch,frames,m,wall,stone,roof);
 revisionThree(group,batch,frames,m,wall,stone,roof);
 revisionFour(group,batch,frames,m,wall,stone,roof);
 if(m.frontR!=null||m.shop1!=null||m.archR!=null||m.tower2||m.wing2||m.gable3||m.end3||m.baysR||m.rest1!=null){
   restDetails(group,batch,frames,m,wall,stone,roof);
   reviewRest1(group,batch,frames,m,wall,stone,roof);
   reviewRest2(group,batch,frames,m,wall,stone,roof);
   reviewRest3(group,batch,frames,m,wall,stone,roof);
 }
 const h=m.eave,i=m.correction;
 const at=([x,y,z],dy=0)=>[x,base+h+y+dy,z];
 const panelColor=m.barrack?wall.clone().multiplyScalar(1.27):wall;
 for(const [a,b] of m.endPanels||[]){
   const lo=[a[0],0,a[2]],hi=[b[0],0,b[2]];
   batch.quad(at(lo,-.04),at(hi,-.04),at(b),at(a),panelColor);
   if(m.barrack){
     const f=wallFrame([a[0],a[2]],[b[0],b[2]],base+h);
     for(let x=.09;x<f.length;x+=.169){
       const top=a[1]+x/f.length*(b[1]-a[1]);
       if(top>.11)block(batch,f,x-.009,x+.009,0,top,-.018,.018,wall);
     }
   }
 }
 for(const [a,b]of m.ribs1||[])batch.quad(at(a),at(b),at(b,-.133),at(a,-.133),m.barrack?color('#675042'):roof);
 if(m.barrack){
   // Vertical aprons along the eaves, folded flashing over each break.
   for(const [v,w]of m.ribs1){
    batch.quad(at(v,-.158),at(w,-.158),at(w,-.102),at(v,-.102),color('#35251f'));
   }
   const used=new Set(),tilts=new Map();
   const edgeId=(a,b)=>[a.join(),b.join()].sort().join('/');
   for(const [loop] of m.pitchFaces){
    const u=loop[0],p=new THREE.Vector3(...u),d=new THREE.Vector3(...loop[1]).sub(p);
    let n;
    for(const q of loop.slice(2)){
      n=d.clone().cross(new THREE.Vector3(...q).sub(p));
      if(n.lengthSq()>1e-9)break;
    }
    if(!n||n.lengthSq()<1e-10)continue;
    n.normalize();
    loop.forEach((v,j)=>{
     const key=edgeId(v,loop[(j+1)%loop.length]);
     if(!tilts.has(key))tilts.set(key,[]);
     tilts.get(key).push(n);
    });
   }
   for(const [loop] of m.pitchFaces)for(let j=0;j<loop.length;j++){
    const v=loop[j],w=loop[(j+1)%loop.length],dx=w[0]-v[0],dz=w[2]-v[2],l=Math.hypot(dx,dz);
    if(l<.27||v[1]<.04||Math.abs(v[1]-w[1])>.002)continue;
    const tag=[v.join(),w.join()].sort().join('/');
    const slopes=tilts.get(tag);if(used.has(tag)||slopes?.length!==2||Math.abs(slopes[0].dot(slopes[1]))>.995)continue;
    used.add(tag);
    for(const s of [-1,1]){
     const edge=q=>[q[0]+s*.095*dz/l,h+base+q[1]-.024,q[2]-s*.095*dx/l];
     batch.quad(at(v,.062),at(w,.062),edge(w),edge(v),roof.clone().multiplyScalar(.68));
    }
   }
   if(m.chusovaya){
    const wood=color('#4c3731'),trim=color('#796151'),tin=color('#6a473d'),baseboard=color('#2e2422');
    for(const [t,f]of frames.entries()){
     const l=f.length;
     for(const u of [.052,l-.052])block(batch,f,u-.068,u+.068,.48,h,-.01,.103,trim);
     if(l<1)continue;
     for(const y of [2.86,3.03,6.21])block(batch,f,0,l,y,y+.075,0,.053,baseboard);
     if([0,8,9,23].includes(t)){
       for(let u=.1;u<l;u+=.142)block(batch,f,u,u+.012,2.92,3.2,.0,.053,trim);
     }
    }
    for(const t of [2,6]){
     const f=frames[t],x=f.length/2;
     windowAt(batch,f,x,h+.34,1.39,.52,.063,trim,glass,{panes:3});
     block(batch,f,x-.71,x+.71,h+.566,h+.605,.085,.164,wood);
     for(const y of [.89,4.0]){
      block(batch,f,x-1.088,x+1.088,y+1.78,y+1.868,0,.14,trim);
      block(batch,f,x-1.094,x+1.094,y-.115,y-.03,0,.15,trim);
     }
    }
    for(const t of [0,8,9,23]){
     if(i===13&&t===9)continue;
     const f=frames[t],x=f.length*(t===9||t===23?.57:.5);
     const paint=t===9&&i===12?color('#5d9494'):t===23&&i===14?color('#c7c5be'):color('#7c4b39');
     const side=t===9||t===23;
     const b=side?.94:1.01,d=side?1.42:1.21;
     for(const dir of [-1,1]){
      const u=x+b*dir;
      block(batch,f,u-.054,u+.054,.55,2.69,d-.1,d+.03,paint);
      block(batch,f,u-.045,u+.045,.55,1.384,.0,d,paint);
      block(batch,f,u-.077,u+.077,1.369,1.448,.0,d+.058,trim);
      for(let z=.05;z<d;z+=.125)block(batch,f,u-.052,u+.052,.59,1.36,z,z+.014,wood);
      if(t===23&&i===14){
       block(batch,f,u-.04,u+.04,1.41,2.65,.05,d,glass);
       block(batch,f,u-.062,u+.062,1.4,2.74,d/2,d/2+.038,paint);
      }
     }
     const P=f.point;
     for(const dy of [0,-.08])batch.quad(P(x-b-.12,3.087+dy,0),P(x+b+.12,3.087+dy,0),P(x+b+.12,2.727+dy,d+.27),P(x-b-.12,2.727+dy,d+.27),tin);
     block(batch,f,x-b-.12,x+b+.12,2.641,2.74,d+.204,d+.28,tin);
     // The landing and risers share the fitted door flight. Retain only
     // the original timber posts, panelling and canopy around it.
    }
   }
   for(const f of frames){
    const l=f.length;
    block(batch,f,-.11,l+.11,h-.13,h+.015,-.065,.123,wall.clone().multiplyScalar(.77));
    if(l<6)continue;
    const g=frames.indexOf(f),a=frames[(g+1)%frames.length];
    const y=Math.max(0,...m.endPanels.flatMap(([v,b])=>[v,b]).filter(([x,y,z])=>{
       const [x0,,z0]=f.point(0,0);return Math.abs((x-x0)*f.nx+(z-z0)*f.nz)<.02
        &&Math.hypot(x-x0,z-z0)<l+.04;
    }).map(v=>v[1]));
    if(y>1.12&&l<13.4&&[10,16,17,18,29,31].includes(i)){
     const c=l*.5,w=i===29?2.04:.84,b=h+(i===29?1.2:.39),top=b+(i===29?1.51:.64);
     block(batch,f,c-w/2-.064,c+w/2+.064,b-.07,top+.07,.013,.081,wall);
     for(let k=0;k<8;k++)block(batch,f,c-w/2+w*k/8,c-w/2+w*(k+1)/8-.018,b,top,.08,.116,color('#937459'));
     block(batch,f,c-.031,c+.031,b,top,.11,.139,wall);
    }
   }
 }
 if(m.rail){
  const f=frames[0],l=f.length;
  for(const a of frames) {
   block(batch,a,-.09,a.length+.09,h-.23,h+.015,0,.26,stone);
   block(batch,a,-.04,a.length+.04,.42,.58,.0,.079,color('#757976'));
  }
  if(m.rail==='gable'){
   pediment(batch,f,h-.1,-.16,l+.16,1.42,wall,roof,stone);
   for(const x of [.17,l-.17])block(batch,f,x-.23,x+.23,.5,h,0,.22,wall);
  }
  if(m.rail==='center'){
   for(let b=0;b<=6;b++){
    const u=b*l/6;
    block(batch,f,u-.224,u+.224,.43,h-.3,-.02,.4,wall);
    block(batch,f,u-.31,u+.31,h-.54,h-.3,0,.48,stone);
    if(b<6)block(batch,f,u+.48,u+2.52,3.5,4.53,0,.031,color('#748f8c'));
   }
   block(batch,f,-.33,l+.33,h-.31,h+.06,.0,.68,stone);
  }
  if(m.rail==='hall'){
   const f=frames[2];doorAt(batch,f,f.length*.5,.33,2.29,2.71,.079,stone,metal);
   stairs(batch,f,f.length*.5-1.72,f.length*.5+1.72,.35,.08,3,stone);
  }
 }
 const lip=(t,u,v,y,d,fill)=>block(batch,frames[t],u,v,y,y+.22,0,d,fill);
 if(i===40){
  const front=frames.find(f=>f.length>26&&f.length<28);
  const f=front;
  // Raised centre ridge, rear stage and lines of roof vents.
  for(const [face,tone]of m.mainRoof){
   const s=face.map(v=>at(v,.032));
   for(let k=2;k<s.length;k++)batch.face(s[0],s[k-1],s[k],color(tone));
  }
  block(batch,f,4.21,26.52,h-.13,h+2.27,-79.66,-72,wall);
  block(batch,f,4,26.74,h+2.24,h+2.47,-79.86,-71.84,roof);
  for(let z=17;z<=67;z+=8.2){
   for(const x of [3.8,23.4]){
    block(batch,f,x-.34,x+.34,h+.71,h+2.45,-z-.41,-z+.41,color('#773e37'));
    block(batch,f,x-.41,x+.41,h+2.45,h+2.574,-z-.51,-z+.51,metal);
   }
  }
 }
 if(i===38||i==null)return;
 const red=color('#a93833'),blue=color('#35668d'),grey=color('#6b6b65');
 if(i===39){
  for(const t of [1,3]){
   const f=frames[t];
   for(let n=0;n<4;n++){
    const x=t===1?6.72+n*5.43:f.length-6.72-n*5.43;
    block(batch,f,x-.49,x+.49,6.82,h,.0,.17,stone);
   }
   for(const c of [1,2,3])block(batch,f,7.1*c,7.1*c+.6,h+.24,h+1.08,-1.16,-.58,grey);
  }
 }
 if(i===49){
  const f=frames[10],x=f.length*.5;
  pediment(batch,f,h-.09,x-6.18,x+6.18,2.43,wall,roof,stone);
  for(let n of [-1,1])block(batch,f,x+n*5.86-.26,x+n*5.86+.26,.37,h,.0,.31,stone);
 }
 if(i===57){
  const f=frames[6],x=f.length/2;
  block(batch,f,x-2.31,x+2.31,1.49,5.11,.0,1.45,stone);
  block(batch,f,x-2.67,x+2.67,5.05,5.36,.0,1.96,grey);
  doorAt(batch,f,x,1.53,2.48,2.88,1.485,stone,glass);
  stairs(batch,f,x-2.36,x+2.36,1.54,1.56,10,grey);
  for(const s of [-1,1])for(let n=0;n<10;n++){
   const c=x+s*2.34;
   block(batch,f,c-.16,c+.16,.0,1.91-.151*n,1.45+n*.31,1.79+n*.31,stone);
  }
 }
 if(i===63){
  const f=frames[0],x=f.length*.5,y=h+m.roofRise,z=-5.08;
  block(batch,f,x-.079,x+.079,y-.25,y+1.4,z-.071,z+.071,metal);
  for(const [u,d]of [[.91,.51],[1.223,.28],[.46,.27]])block(batch,f,x-d,x+d,y+u-.056,y+u+.056,z-.065,z+.065,metal);
 }
 if(i===69){
  const f=frames[2],l=f.length;
  for(let k=0;k<4;k++)for(let s=0;s<5;s++){
   const x=l*(.055+k*.234+s*.032);
   block(batch,f,x,x+l*.032,3.59,h-.17,.02,.15,color(['#8e2427','#be4930','#cc652c','#e88f2b','#efa938'][s]));
  }
  renderSign(group,f,.46*l,h-.92,.22,'МЕРКУРИЙ',12.56,1.52,'#eae7e1','#ac2926');
 }
 if(i===76){
  const f=frames[3],x=f.length*.535;
  renderSign(group,f,x,5.77,.31,'ДОЛИНА РОЗ',15.61,2.39,'#d6d8cb','#913235');
  for(let u=x-10;u<=x+10;u+=20)block(batch,f,u-.21,u+.21,.3,h+.27,0,.47,stone);
 }
 if(i===77)for(const f of frames)for(const y of [3.42,7.06])block(batch,f,0,f.length,y,y+.41,.085,.151,red);
 if(i===81){
  const f=frames[8],l=f.length;
  block(batch,f,0,l,h-.09,h+1.82,-.2,.19,wall);
  block(batch,f,l*.3,l*.7,h+1.81,h+2.48,-.25,.25,wall);
  lip(8,0,l,h+.13,.43,red);
  for(const u of [.13,l-.13])block(batch,f,u-.16,u+.16,.04,h+.06,1.24,1.59,blue);
  block(batch,f,-.15,l+.15,h-.52,h-.31,0,1.81,blue);
 }
 if(i===84)renderSign(group,frames[3],frames[3].length/2,2.33,.13,'САНТЕХНИКА',8.2,.97,'#eac14b','#a6392c');
 if(i===93){
  const f=frames[0],l=f.length;
  block(batch,f,.7,l-.72,h+2.28,h+3.57,-12.4,-8.69,wall);
  for(let x=1.77;x<l-1.37;x+=1.62)windowAt(batch,f,x,h+2.69,1.36,.69,-8.63,metal,glass,{panes:2});
  block(batch,f,.41,l-.44,h+3.56,h+3.77,-12.62,-8.49,roof);
 }
 if(i===123){
  const f=frames[0];block(batch,f,f.length/2-.48,f.length/2+.48,h+.63,h+1.18,.0,.045,metal);
 }
 if([60,62,123].includes(i))for(const f of frames){
  const y=i===123?4.62:h-1.11;
  block(batch,f,-.06,f.length+.06,y,y+(i===123?.28:.55),.0,.093,i===60?red:blue);
 }
}
function palaceWing(batch,f,m,red,stone){
 const l=f.length,h=m.eave;
 if(l<1.4)return;
 const n=l>36?10:l>21?5:l>12?2:0;
 for(let t=0;t<n;t++){
  const x=(t+.5)*l/n;
  windowAt(batch,f,x,1.31,1.56,2.67,.043,stone,glass,{panes:3,sashes:2});
  windowAt(batch,f,x,6.12,1.68,2.17,.038,stone,glass,{arch:true,panes:2});
  windowAt(batch,f,x,10.96,1.84,2.06,.044,stone,glass,{panes:3});
  block(batch,f,x-1.13,x+1.13,13.14,13.35,.0,.151,stone);
 }
 if(l>19){
  for(let t=0;t<=n;t++){
   const x=t*l/n;
   block(batch,f,x-.15,x+.15,.63,h-.65,0,.101,red);
  }
 }
 for(let x=.28;x<l;x+=.64)block(batch,f,x-.104,x+.104,h-.66,h-.35,.125,.57,stone);
 block(batch,f,0,l,.0,.71,.0,.16,color('#4a3734'));
 for(let x=.14;x<l;x+=1.16)block(batch,f,x-.023,x+.023,h,h+.56,0,.049,metal);
 for(const y of [h+.21,h+.52])block(batch,f,0,l,y,y+.036,.0,.044,metal);
}
function roundGallery(batch,roofBatch,polygon,path,base,wall,stone,roof){
 // True arc between the two end pilasters. The glazed gallery is set back
 // behind the balcony rail, with the open colonnade at street level.
 const f=wallFrame(path[0],path.at(-1),base),r=f.length/2;
 const mid=f.point(r,0),deep=path.reduce((s,[x,z])=>s+(x-mid[0])*f.nx+(z-mid[2])*f.nz,0)>0?1:-1;
 const arc=(t,s=0)=>{const [x,,z]=f.point(r-(r+s)*Math.cos(t*Math.PI),0,deep*(r*.932+s)*Math.sin(t*Math.PI));return [x,z]};
 const pt=(t,s,y)=>{const [x,z]=arc(t,s);return [x,base+y,z]};
 const level=(y,s)=>Array.from({length:37},(_,k)=>arc(k/36,s));
 const dark=color('#493634');
 for(const [y,s,c]of [[.86,.19,dark],[9.86,.3,stone],[10.18,.43,stone],[12.91,-.32,roof],[9.16,.02,wall]])
  polygon(roofBatch,[level(y,s)],base+y,c);
 const ring=(y,h,r,c)=>{
  for(let t=0;t<36;t++)batch.quad(pt(t/36,r,y),pt((t+1)/36,r,y),pt((t+1)/36,r,h),pt(t/36,r,h),c);
 };
 ring(-.37,.86,.19,dark);ring(.86,.97,.24,stone);
 ring(9.16,9.94,.08,wall);ring(9.94,10.18,.43,stone);ring(10.18,12.85,-.48,stone);
 ring(12.77,12.94,-.32,stone);
 for(let t=0;t<6;t++){
  const a=(t+.5)/6;
  const col=wallFrame(arc(a-.01,-.41),arc(a+.01,-.41),base);
  column(batch,col,col.length/2,.92,0,8.31,.409,stone,stone);
 }
 for(let t=0;t<18;t++){
  const u=t/18,v=(t+1)/18;
  const win=wallFrame(arc(u,-.474),arc(v,-.474),base);
  windowAt(batch,win,win.length*.5,10.71,win.length-.135,1.74,deep*.06,stone,glass,{panes:1});
  const sl=wallFrame(arc(u,.02),arc(v,.02),base);
  block(batch,sl,0,sl.length,1.76,1.895,-.093,.1,stone);
  block(batch,sl,0,sl.length,10.81,10.86,-.05,.05,metal);
  block(batch,sl,-.027,.027,10.16,10.83,-.05,.05,metal);
  block(batch,sl,0,.26,9.71,9.95,0,.32,stone);
  for(let k=0;k<4;k++){
    const x=sl.length*(k+.5)/4;
    block(batch,sl,x-.046,x+.046,.9,1.78,-.051,.052,stone);
    block(batch,sl,x-.071,x+.071,1.16,1.39,-.075,.075,stone);
  }
 }
}

// Additional facade details for the second review. Lengths are in metres.
function revisionTwo(group,batch,frames,m,wall,stone,roof){
 const i=m.revisionMore2,h=m.eave,red=color('#b3262c'),blue=color('#275884'),light=color('#e6e1d9'),dark=color('#4b4b4b');
 const box=(f,u,v,y,z,d,c,b=0)=>block(batch,f,u,v,y,z,b,d,c);
 const beam=(f,y,dy,c,d=.086)=>box(f,0,f.length,y,y+dy,d,c);
 const strip=(f,x,a,b,w,c,d=.112)=>box(f,x-w*.5,x+w*.5,a,b,d,c);
 const cap=(f,x,w,y,d,c,r=.58)=>{
  const p=f.point,a=x-w/2,b=x+w/2;
  batch.quad(p(a,y,0),p(a,y,d),p(x,y+r,d),p(x,y+r,0),c);
  batch.quad(p(x,y+r,0),p(x,y+r,d),p(b,y,d),p(b,y,0),c);
  batch.face(p(a,y,d),p(b,y,d),p(x,y+r,d),c);
  for(const s of [a+.13,b-.13])box(f,s-.065,s+.065,.01,y+.04,d-.18,c,d-.31);
 };
 const attic=(f,x,y,w,r,d,c)=>{
  const p=f.point;
  batch.face(p(x-w/2,y,d),p(x,y+r,d),p(x+w/2,y,d),c);
  for(const s of [-1,1]){
   const j=x+s*w/2;
   batch.quad(p(j,y,d),p(x,y+r,d),p(x,y+r,-4.28),p(j,y,-4.28),roof);
  }
 };
 if(m.portal2){
  const f=frames[0],x=f.length/2,p=f.point;
  const lintel=color('#928b80');
  for(let s of [-1,1]){
   box(f,x+s*3.68-1.08,x+s*3.68+1.08,.12,h+.26,.67,wall);
   for(let y=.94;y<h;y+=.83)box(f,x+s*3.68-1.09,x+s*3.68+1.09,y,y+.03,.68,lintel);
  }
  for(let u=0;u<6;u++){
   const l=x-2.54+u*.847,r=l+.847,y=5.45;
   const z=v=>y+1.04*(1-Math.abs(v-x)/2.54);
   batch.quad(p(l,1.12,.15),p(r,1.12,.15),p(r,z(r),.15),p(l,z(l),.15),glass);
   strip(f,l,1.12,z(l),.08,light,.216);
   batch.quad(p(l,z(l),.15),p(r,z(r),.15),p(r,z(r)+.16,.15),p(l,z(l)+.16,.15),stone);
  }
  box(f,x-2.58,x+2.58,3.71,3.82,.24,light);
  doorAt(batch,f,x,1.12,1.96,2.56,.24,light,glass);
  stairs(batch,f,x-3.1,x+3.1,1.14,.51,7,lintel);
  box(f,x-2.19,x+2.19,6.79,7.57,.19,dark);
 }
 if(m.clinic2){
  for(const f of frames)beam(f,h-.27,.18,stone,.24);
  if(m.rows===3){
   for(const f of frames){
    for(let x=.14;x<f.length;x+=1.57)strip(f,x,h,h+.71,.047,metal,.066);
    for(const y of [h+.29,h+.64])beam(f,y,.041,metal,.066);
    for(const s of [.19,f.length-.19])strip(f,s,.22,h,.136,color('#943532'),.15);
   }
  }
 }
 if(m.marketWing){
  const f=frames[0],x=f.length*.5;
  box(f,0,f.length,h-.16,h+1.54,.35,wall);
  box(f,x-1.72,x+1.72,h+1.52,h+2.52,.35,wall);
  box(f,0,f.length,h-.17,h+.95,.36,red,.336);
  box(f,-.11,f.length+.11,h-.48,h-.31,1.5,blue);
  for(const u of [.16,f.length-.16])box(f,u-.15,u+.15,0,h-.39,1.47,blue,1.14);
  renderSign(group,f,x,h+.43,.397,'ПРОДУКТЫ',5.09,.87,'#ab2a27','#f5ecd5');
 }
 if(!i)return;
 if(i===29){
  for(const f of [frames[1],frames[3]]){
   const x=f.length/2;
   box(f,x-1.26,x+1.26,h+.81,h+2.53,.07,color('#573a28'));
   for(let j=0;j<12;j++){
    const b=x-1.16+j*.194;
    box(f,b,b+.176,h+.9,h+2.47,.11,color(j%2?'#896846':'#876344'));
   }
   for(const side of [-1,1])for(const y of [h+1.06,h+2.22])box(f,x+.56*side-.51,x+.56*side+.51,y,y+.116,.17,color('#604934'));
  }
 }
 if(i===43){
  for(const t of [13,12]){
   const f=frames[t],w=f.length;
   const peach=color('#ad715d');
   for(const u of m.edgeFaces[t].windows[1]){
    const x=u*w;
    box(f,x-1.07,x+1.07,7.41,8.39,.089,peach);
    box(f,x-.86,x+.86,7.52,8.27,.107,stone);
    for(const a of [-1,1])strip(f,x+a*1.21,4.1,11.07,.134,stone);
   }
  }
 }
 if(i===49){
  const f=frames[10],x=f.length/2;
  attic(f,x,h,11.03,2.17,.24,wall);
  roundWindow(batch,f,x,h+.68,.358,.31,stone);
  archTrim(batch,f,x,5.79,.85,.57,stone,.065);
  for(const u of [x-1.22,x+1.22])strip(f,u,1.07,h,.24,stone,.27);
 }
 if(i===56){
  const f=frames[3],x=f.length*.824;
  box(f,x-1.77,x+1.77,3.24,3.46,1.72,color('#8b816d'));
  renderSign(group,f,x,3.76,.16,'СТОЛОВАЯ',3.11,.57,'#284674','#f2eddb');
 }
 if(i===50){
  const f=frames[7],x=f.length*.505;
  for(const u of [.111,.904]){
   strip(f,u*f.length,4.02,6.38,1.59,red);
   strip(f,u*f.length,6.38,8.83,1.59,color('#e6bd34'));
  }
  for(const y of [3.75,6.78,9.79])beam(f,y,.045,color('#a9a59e'),.041);
  for(const u of [-1,1])strip(f,x+u*1.54,1.12,4.12,.23,red);
  cap(f,x,4.16,4.06,2.36,blue,.53);
 }
 if(i===54){
  const f=frames[6],x=f.length/2;
  cap(f,x,3.64,3.42,2.02,light,1.47);
  for(const k of [0,4,8,10]){
   const e=frames[k];
   for(const u of [.16,e.length-.16])for(let n=0;n<14;n++){
    const w=n%2?.35:.57;box(e,u-w/2,u+w/2,.58+.461*n,.999+.461*n,.113,color('#dfccb0'));
   }
  }
 }
 if(i===57){
  for(const [j,f] of frames.entries()){
   const xs=m.edgeFaces[j].windows[3];
   const clay=color('#a9694a');
   beam(f,h-.64,.43,clay,.117);
   for(const u of xs.slice(1,-1)){
    const x=f.length*u;
    for(const s of [-1,1])strip(f,x+1.21*s,11.05,14,.25,clay);
    box(f,x-1.36,x+1.36,11.05,11.26,.121,clay);
   }
   const e=m.edgeFaces[j];
   for(let y=1.18;y<7.49;y+=.564){
    let lines=[[0,f.length]];
    for(let n=0;n<2;n++)if(y>e.sills[n]-.135&&y<e.sills[n]+1.83)
     for(const t of e.windows[n]){
      const x=f.length*t;lines=lines.flatMap(([a,b])=>[[a,Math.min(x-.91,b)],[Math.max(a,x+.91),b]].filter(([l,r])=>r>l));
     }
    for(const [l,r]of lines)box(f,l,r,y,y+.028,.05,color('#817b72'));
   }
  }
 }
 if(i===62){
  const f=frames[4],x=.82*f.length;
  cap(f,x,4.14,3.02,2.21,blue,.61);
  for(const e of frames){
   beam(e,.12,.52,blue);
   if(e===f){
    for(const [a,b]of [[0,.059],[.176,.232],[.344,.401],[.52,.591],[.722,.854],[.97,1]])box(e,e.length*a,e.length*b,5.12,5.86,.093,blue);
   }else beam(e,6.15,.69,blue);
  }
  renderSign(group,f,x-.64,4.57,.146,'СТОЛОВАЯ',3.57,.62,'#eee4c7','#235184');
 }
 if(i===65){
  // Four steep, tiled faces with full-height interruptions in front of the windows.
  for(let t=0;t<4;t++){
   const f=frames[t],l=f.length,p=f.point,gap=t%2?3.19:1.64,lo=l*.5-gap,hi=l*.5+gap;
   const edge=(s,z)=>s===0?-.15-z:s===l?l+.15+z:s;
   const pt=(u,v,w=0)=>p(edge(u,1.02*(1-v)),6.37+2.89*v,1.17-1.02*v+w);
   for(const [a,b] of [[0,lo],[hi,l]]){
    batch.quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1),roof);
    batch.quad(pt(a,0),pt(b,0),p(b,6.37,0),p(a,6.37,0),dark);
    for(const u of [a,b]){
     batch.quad(p(u,6.37,.0),pt(u,0),pt(u,1),p(u,9.26,.0),roof);
    }
    const n=Math.ceil((b-a)/.283);
    for(let q=0;q<n;q++){
     const u=a+(b-a)*q/n;
     batch.quad(pt(u,0,.02),pt(u+.029,0,.02),pt(u+.029,1,.02),pt(u,1,.02),color('#254936'));
    }
    for(let q=0;q<9;q++){
     const v=q/9;
     batch.quad(pt(a,v,.022),pt(b,v,.022),pt(b,v+.012,.022),pt(a,v+.012,.022),color('#28513a'));
    }
   }
   box(f,lo,hi,9.05,9.24,.42,roof);
  }
  const f=frames[3],x=.633*f.length;
  cap(f,x,3.32,3.07,2.41,roof,.91);
  renderSign(group,f,.233*f.length,3.42,.16,'СТОЛОВАЯ',2.87,.51,'#8e4632','#ebda9f');
  renderSign(group,f,.182*f.length,2.74,.16,'САУНА',1.83,.45,'#8e4632','#ebda9f');
 }

 if(i===69||i===96){
  for(const t of i===69?[2,1]:[0]){
   const f=frames[t],l=f.length,y=i===69?3.48:3.21;
   for(let n=0;n<l/1.45-1;n++){
    if(Math.abs(n*1.45-l/2)<4)continue;
    const s=[.29,1.05,.42,.24,.57,.36,.74][n%7];
    const x=.8+1.45*n,z=y+(n%3)*.29;
    box(f,x,x+s,z,z+s,.12,n%3===1||n%7===2?red:dark);
   }
  }
  const f=i===69?frames[2]:frames[0],x=f.length*(i===69?.5:.56);
  cap(f,x,6.01,3.11,1.9,dark,.67);
  if(i===69)renderSign(group,f,x,5.21,.176,'МЕРКУРИЙ',8.7,1.4,'#e9e6db','#a8232d');
 }
 if(i===72){
  for(const t of [1,3]){
   const f=frames[t],x=f.length*.49;
   box(f,x-4.41,x+4.41,h-.08,h+2.25,.022,wall,-4.15);
   for(const u of [x-2.22,x+2.22])windowAt(batch,f,u,h+.31,1.23,1.44,.08,dark,glass);
   attic(f,x,h+2.25,9.23,1.41,.38,wall);
  }
  renderSign(group,frames[0],9.36,3.51,.86,'ОХОТА И РЫБАЛКА',7.65,.75,'#734738','#ede0ca');
 }
 if(i===73){
  const f=frames[0],x=f.length*.717;
  for(const e of frames){beam(e,.04,.44,red);beam(e,1.9,.22,red)}
  doorAt(batch,f,x,.29,1.54,2.31,.13,red,red);
  renderSign(group,f,.337*f.length,2.87,.132,'МАГНИТ',5.49,.88,'#f6efdf','#b71f22');
  cap(f,x,2.84,2.69,1.17,red,.31);
 }
 if(i===76){
  const f=frames[3],l=f.length;
  for(const [a,b,y]of [[0,.25,.36],[.25,.55,1.24],[.55,.79,.72],[.79,1,.37]]){
   box(f,a*l,b*l,h-.05,h+y,.23,wall,-.19);
   strip(f,a*l,1.05,h+y,.193,stone,.22);
  }
  renderSign(group,f,l*.35,5.71,.31,'ДОЛИНА РОЗ',9.86,1.7,'#ceccc3','#366039');
  renderSign(group,f,l*.724,5.68,.31,'ТОРГОВЫЙ ЦЕНТР',12.22,1.51,'#ceccc3','#972e39');
 }
 if(i===77){
  for(const f of frames){
   for(const y of [3.4,6.53])beam(f,y,.62,red,.19);
   for(let y=3.99;y<h-.11;y+=.171)if(y<4.5||y>5.98)beam(f,y,.019,color('#908c84'),.061);
  }
  renderSign(group,frames[0],14.87,3.76,.243,'МЕБЕЛЬ  •  СТРОЙМАТЕРИАЛЫ',11.66,.58,'#ab2929','#faebd0');
 }
 if(i===87){
  const f=frames[0];cap(f,13.58,8.78,2.66,2.44,color('#873c2f'),.32);
  beam(f,.17,.29,color('#8f654d'));
 }
 if(i===89){
  const f=frames[3],l=f.length;
  box(f,.11,l-.11,4.98,h-.14,.141,color('#344a56'));
  for(let k=0;k<8;k++){
   const x=l*(.065+.121*k);
   box(f,x-1.93,x+1.93,5.26,5.83,.157,color(['#4c7975','#768f9a','#526477','#729d83'][k%4]));
  }
  renderSign(group,f,l*.55,5.82,.224,'ДАВ-АВТО',7.55,1.05,'#33414b','#f3f0dc');
 }
 if(i===93){
  const f=frames[0],l=f.length;
  box(f,.09,l-.09,h+.57,h+2.43,-7.82,wall,-13.11);
  const p=f.point;
  for(const s of [-1,1])batch.quad(p(-.17,h+2.43,-10.43+s*2.94),p(l+.17,h+2.43,-10.43+s*2.94),p(l+.17,h+3.24,-10.43),p(-.17,h+3.24,-10.43),roof);
  for(let x=1;x<l-.71;x+=1.27){
   windowAt(batch,f,x,h+1.23,1.04,1,-7.78,metal,glass,{panes:2});
   const b=frames[2];windowAt(batch,b,x,h+1.23,1.04,1,-7.72,metal,glass,{panes:2});
  }
  box(f,-.21,l+.21,h+2.36,h+2.57,-7.52,roof,-13.49);
  for(const t of [1,3]){
   const e=frames[t],x=e.length/2;
   batch.face(e.point(x-2.94,h+2.43,.09),e.point(x,h+3.24,.09),e.point(x+2.94,h+2.43,.09),wall);
   box(e,x-2.78,x+2.78,h+.67,h+2.43,.07,wall,-.38);
  }
 }
 if(i===96||i===103||i===104){
  for(const f of frames)beam(f,h-.18,.23,i===103?color('#855744'):roof,.216);
 }
 if(i===102){
  for(const f of [frames[0],frames[2]]){
   for(const x of [f.length*.19,f.length*.5,f.length*.81])strip(f,x,.62,h,.19,color('#8e8d82'));
   box(f,f.length*.5-.47,f.length*.5+.47,h+.49,h+1.16,.08,dark);
  }
 }
 if(i===106){
  const f=frames[2];box(f,17.41,32.88,h-.13,h+.08,.85,roof);
 }
 if(i===118){
  const f=frames[0];
  beam(f,.18,.37,color('#795042'));
  for(const v of [.047,.537,.956])strip(f,v*f.length,.52,h,.19,color('#743c2e'));
 }
}

// Additional facade details for the third review. Lengths are in metres.
function revisionThree(group,batch,frames,m,wall,stone,roof){
 const i=m.revisionMore3,h=m.eave,red=color('#b3262c'),blue=color('#275884'),light=color('#e6e1d9'),dark=color('#4b4b4b');
 const box=(f,u,v,y,z,d,c,b=0)=>block(batch,f,u,v,y,z,b,d,c);
 const beam=(f,y,dy,c,d=.086)=>box(f,0,f.length,y,y+dy,d,c);
 const strip=(f,x,a,b,w,c,d=.112)=>box(f,x-w*.5,x+w*.5,a,b,d,c);

 const f=frames[0],l=f.length,ink=color('#393c41');
 const sign=(e,x,y,d,s,w,bg,fg,sy=1.51)=>renderSign(group,e,x,y,d,s,w,sy,bg,fg);
 const letters=(x,y,line,w,b,paint,lift=0,slope=0)=>{
  const c=document.createElement('canvas');
  c.width=1024;c.height=320;
  const g=c.getContext('2d');
  g.font='bold 144px Georgia';g.textBaseline='middle';g.textAlign='center';
  g.shadowColor='rgba(0,0,0,.65)';g.shadowOffsetY=7;g.shadowOffsetX=3;g.shadowBlur=3;
  for(const [j,ch] of Array.from(line).entries()){
   const t=(j+.5)/line.length,dx=t-.5;
   g.save();g.translate(1024*t,160+(lift*(4*dx*dx-.46)-slope*dx)*320/b);
   g.scale(1024/line.length/133,320/b/110);
   g.rotate(Math.atan((8*lift*dx-slope)/w));g.fillStyle=paint;
   g.fillText(ch,0,0,116);g.restore();
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,b),new THREE.MeshLambertMaterial({map,transparent:true,depthWrite:false}));
  mesh.position.set(...f.point(x,y,.385));mesh.rotation.y=Math.atan2(f.nx,f.nz);group.add(mesh);
 };
 if(i===69||m.revPart==='porch'){
  const front=i===69;
  for(const e of (front?[f,frames[3]]:[f])){
   const end=front&&e===f?31.8:e.length;
   for(let x=.5,j=0;x<end-.48;x+=1.08,j++){
    const porch=!front&&Math.abs(x-l*.5)<3.36;
    for(let t=0;t<3;t++){
     const ix=(j*9+t*7+j*t*3)%17;
     if((porch||ix>6)&&ix!==10)continue;
     if(!porch)box(e,x-.49,x+.49,3.28+t*.99,4.2+t*.99,.095,ix<3?red:ix<5?ink:color('#969797'));
    }
    if(front)windowAt(batch,e,x,1.34,.91,1.46,.037,light,glass,{panes:1});
   }
   beam(e,h-.12,.17,light,.146);
  }
  if(!front){
   const x=l*.5;
   doorAt(batch,f,x,.08,3.91,2.66,.18,light,ink);
   sign(f,x,5.62,.24,'МЕРКУРИЙ',7.69,'#cccac7','#ac2018',1.94);
   for(let n=0;n<16;n++){
    const p=f.point,u=-Math.PI/2+n*Math.PI/16,v=u+Math.PI/16;
    const pt=(t,d)=>p(x+3.6*Math.sin(t),2.85+Math.cos(t)*1.69,d);
    batch.quad(pt(u,0),pt(u,3.65),pt(v,3.65),pt(v,0),red);
   }
   for(const s of [-1,1])box(f,x+s*3.54-.07,x+s*3.54+.07,0,2.94,3.51,ink,3.36);
  }
 }
 if(m.revPart==='bands'){
  for(const e of [f,frames[1]]){
   for(let j=0;j<23;j++){
    const w=e.length/23;
    box(e,j*w,(j+1)*w,3.52,h-.15,.091,color(['#c13525','#e5541f','#f79516','#f3ba0b','#ef8821','#d43918'][j%6]));
    if(e===f&&Math.abs(j-11)<2)continue;
    windowAt(batch,e,(j+.5)*w,.71,w-.18,2.5,.07,light,glass,{panes:2});
   }
  }
  box(f,l/2-3.34,l/2+3.34,3.51,h-.03,.14,light);
  sign(f,l/2,5.77,.153,'М',2.1,'#e4e4df','#3c6f90',3.03);
  doorAt(batch,f,l/2,.18,3.74,2.72,.12,light,ink);
  box(f,l/2-3.61,l/2+3.61,3.12,3.57,1.68,color('#6a4735'));
 }
 if(i===72){
  sign(f,l*.341,3.23,1.01,'ОХОТА И РЫБАЛКА',7.54,'#56435d','#ede5d0',1.05);
  letters(l*.785,3.68,'АВТОЗАПЧАСТИ',9.53,1.02,'#822620');
  for(let x=.26;x<l;x+=.68)strip(f,x,.98,h-.21,.017,color('#ac9c89'),.013);
 }
 if(i===76){
  for(const [u,v,z]of [[0,.16,2.19],[.16,.474,3.47],[.474,.65,2.37],[.65,.824,1.46],[.824,1,.4]]){
   box(f,u*l,v*l,h-.04,h+z,.153,wall,-.18);
   strip(f,u*l,1.13,h+z,.24,color('#918f8c'),.203);
   box(f,u*l,v*l,h+z-.1,h+z+.05,.224,stone,-.22);
  }
  for(let x=.01;x<l;x+=3.1)strip(f,x,.12,h,.048,color('#a7a5a4'),.073);
  letters(.322*l,7.25,'ДОЛИНА',8.76,3.5,'#174b26',.86,1.18);
  letters(.318*l,5.36,'РОЗ',3.46,2.24,'#9a1837');
  letters(.664*l,6.54,'ТОРГОВЫЙ',11.11,3.92,'#9e192b',.97,1.24);
  letters(.593*l,5.14,'ЦЕНТР',5.64,2.08,'#19582a');
  const petal=(x,y,r,c)=>{
   for(let j=0;j<14;j++){
    const a=j*Math.PI/7,b=a+Math.PI/7;
    batch.face(f.point(x,y,.396),f.point(x+r*Math.cos(a),y+r*Math.sin(a),.396),f.point(x+r*Math.cos(b),y+r*Math.sin(b),.396),color(c));
   }
  };
  for(const [x,y,r,c] of [[9.75,5.52,.32,'#397041'],[9.04,5.09,.33,'#427443'],[9.18,5.93,.39,'#8b1a30'],[8.7,6.05,.42,'#b51a44'],[8.94,6.38,.42,'#c42742'],[8.99,6.19,.23,'#891435']])petal(x,y,r,c);
  box(f,.08,l*.151,4.84,5.86,.235,color('#387e35'));
  sign(f,l*.912,5.44,.265,'Fix Price',5.39,'#9db735','#f6f3db',1.17);
  for(let y=.55;y<6.18;y+=.56)box(f,0,l,y,y+.022,.018,color('#a3a59f'));
  for(const door of m.edgeFaces[0].entries){
   const x=l*door.at,a=x-door.width/2,r=x+door.width/2;
   const white=color('#e3e0d5');
   box(f,a-.21,r+.21,.14,2.92,.128,white,.08);
   const n=door.width>3?4:2,w=door.width/n;
   for(let j=0;j<n;j++){
    const u=a+j*w;
    box(f,u+.049,u+w-.049,.89,2.48,.16,color(j%2?'#394244':'#344450'),.132);
    box(f,u-.025,u+.025,.19,2.66,.172,stone,.136);
   }
   box(f,a-.35,r+.35,2.84,2.94,.39,white,.02);
   for(const s of [-1,1])box(f,x+s*.132-.024,x+s*.132+.024,1.03,1.52,.245,ink,.17);
  }
 }
 if(i===81){
  const e=frames[4],x=e.length*.5;
  box(e,0,e.length,h-.15,6.37,.21,wall,-.19);
  box(e,x-2.57,x+2.57,6.31,7.78,.21,wall,-.19);
  box(e,-.35,e.length+.35,3.57,3.87,2.27,light);
  for(const u of [.21,4.33,9.23,13.32])box(e,u-.15,u+.15,.06,3.61,2.12,blue,1.82);
  beam(e,3.25,.32,blue,2.2);
  sign(e,x,4.93,.247,'ПРОДУКТЫ    ЕРМОЛИНО',13.32,'#ae3837','#f6e4cd',1.4);
 }
 if(i===93){
  for(const t of [0,2]){
   const e=frames[t],g=m.edgeFaces[t];
   for(const [j,y]of g.sills.entries())for(const u of g.windows[j]){
    const x=u*e.length;
    for(let d=.36;d<g.heights[j]-.1;d+=.367)box(e,x-.74,x+.74,y+d,y+d+.038,.147,ink,.106);
    for(const s of [-.376,0,.376])strip(e,x+s,y,y+g.heights[j],.039,ink,.152);
   }
   for(let x=.18;x<e.length;x+=1.21)box(e,x-.049,x+.049,h+1.32,h+2.64,-4.78,ink,-4.91);
   for(let x=.16;x<e.length;x+=1.24)batch.quad(e.point(x,h+1.29,-4.82),e.point(x+.045,h+1.29,-4.82),e.point(x+.045,h+4.5,-8.19),e.point(x,h+4.5,-8.19),dark);
  }
  box(frames[1],.04,7.33,4.07,4.93,.099,red);
 }
 if(i===95){
  const e=frames[4],x=e.length*.5,p=e.point;
  for(const s of [-1,1])batch.quad(p(x,h+2.64,-2.18),p(x+.96*s,h+1.95,-2.18),p(x+.96*s,h+1.95,-5.51),p(x,h+2.64,-5.51),roof);
  batch.face(p(x-.96,h+1.95,-2.18),p(x,h+2.64,-2.18),p(x+.96,h+1.95,-2.18),dark);
  box(e,x-.89,x+.89,h+.95,h+1.95,-2.19,dark,-4.19);
  for(let y=h+1.25;y<h+1.93;y+=.136)box(e,x-.77,x+.77,y,y+.053,-2.14,stone,-2.19);
 }
 if(i===98){
  for(const t of [0,2]){
   const e=frames[t];for(let n=0;n<42;n++){
    const x=(n+.5)/42,u=t===0?1-x:x,v=u<.057?.26+.74*u/.057:1-.88*(u-.057)/.943;
    box(e,e.length*n/42,e.length*(n+1)/42,h-.11,h+1.18*v,.068,color('#2a456d'));
   }
  }
 }
 if(i===99){
  for(const t of [0,4])beam(frames[t],h-1.1,1.18,color('#233e64'),.202);
  for(const [e,v]of [[f,.5],[frames[4],.433]]){
   const x=e.length*v;
   for(const s of [-1,1])strip(e,x+s*2.43,.02,h-1.08,1.03,color('#895332'),.206);
   box(e,x-2.96,x+2.96,2.92,4.41,.207,color('#895332'));
   sign(e,x,3.62,.232,m.streetBrand??'ИНСТРУМЕНТ',5.67,'#815037','#f2e1ce',1.21);
  }
 }
 if(i===102){
  for(const e of frames)beam(e,.18,.42,color('#655c54'));
  for(const e of [f,frames[2]])for(const u of [.19,.5,.81])strip(e,e.length*u,.61,h,.18,color('#9f9e92'));
 }
 if(i===106){
  const e=frames[2];box(e,17.41,32.88,h-.13,h+.08,.85,roof);
  for(const e of frames)beam(e,3.06,.29,color('#8c5745'));
 }
 if(i===116){
  for(const e of [f,frames[2]]){
   for(let x=.12;x<e.length-.08;x+=.163){
    const dy=1.63*(1-Math.abs(2*x/e.length-1));
    box(e,x-.078,x+.078,h-.047,h+dy,.066,color(x%1<.5?'#826c56':'#74614e'));
   }
   beam(e,h-.14,.16,color('#364358'),.142);
  }
  for(const x of [l/2-.92,l/2+.92]){
   const p=f.point,y=h+.58;
   for(const [w,z,c]of [[.284,.102,light],[.218,.121,ink]])batch.quad(p(x-w,y,z),p(x,y+w,z),p(x+w,y,z),p(x,y-w,z),c);
  }
  box(f,.56,4.11,.92,2.75,.067,color('#9b7470'));
  box(f,.49,4.18,.85,.93,.127,stone);
  const e=frames[2];beam(e,.09,h-.33,color('#984b36'),.098);
  doorAt(batch,e,e.length*.5,.03,1.49,2.23,.15,light,dark);
  box(e,.07,e.length-.07,2.57,2.7,1.49,roof);
 }
}

function revisionFour(group,batch,frames,m,wall,stone,roof){
 const i=m.revisionMore4,h=m.eave;
 if(!i&&!m.corner4)return;
 const light=color('#f9f7ef'),shadow=color('#686156'),dark=color('#3b362d'),blue=color('#325687');
 const box=(f,u,v,y,z,d,c,b=0)=>block(batch,f,u,v,y,z,b,d,c);
 const beam=(f,y,dy,c,d=.086)=>box(f,0,f.length,y,y+dy,d,c);
 const strip=(f,x,a,b,w,c,d=.112)=>box(f,x-w*.5,x+w*.5,a,b,d,c);
 const sign=(e,x,y,d,s,w,bg,fg,sy=1.51)=>renderSign(group,e,x,y,d,s,w,sy,bg,fg);
 function circle(f,x,y,r,c,d,half=false,hole=0){
  const a=(t,s)=>f.point(x+Math.cos(t)*s,y+Math.sin(t)*s,d);
  for(let k=0;k<24;k++){
   const t=k*Math.PI/12,v=(k+1)*Math.PI/12;
   if(half&&k===12)break;
   if(hole)batch.quad(a(t,hole),a(t,r),a(v,r),a(v,hole),c);
   else batch.face(f.point(x,y,d),a(t,r),a(v,r),c);
  }
 }
 if(i===46||m.corner4){
  for(const f of frames){
   const l=f.length;
   for(let n=0;n<4;n++){
    for(let x=(n%2?-.325:0);x<l;x+=.65){
     let u=Math.max(0,x+.01),v=Math.min(x+.636,l);
     const entry=i===46&&f===frames[3]?l*.407:-9;
     if(u<entry+.82&&v>entry-.82){
      if(u<entry-.82)v=entry-.82;
      else if(v>entry+.82)u=entry+.82;
      else continue;
     }
     if(v>u)box(f,u,v,n*.202+.012,n*.202+.198,.065,color(['#aa9e90','#a19286','#ab9a8b','#a09587'][(Math.round(x*4)+n+8)%4]));
    }
   }
   const lo=(f===frames[3]&&i===46)?f.length*.407:-5;
   for(const [u,v]of [[0,lo-.81],[Math.max(0,lo+.81),l]])if(v>u)box(f,u,v,.8,.86,.112,shadow);
   beam(f,h-.29,.18,stone,.34);beam(f,h-.12,.14,light,.45);
   if(m.corner4){
    beam(f,3.51,.16,stone,.22);beam(f,3.95,.11,shadow,.25);
    for(let x=.2;x<l;x+=.49)box(f,x-.052,x+.052,3.64,3.98,.129,stone);
    continue;
   }
   beam(f,h-.94,.07,stone,.13);beam(f,h-.86,.55,color('#e6e0d2'),.059);
   for(let x=.68;x<l-.36;x+=1.37){
    circle(f,x,h-.589,.15,stone,.103);circle(f,x,h-.589,.12,color('#c5bfb2'),.108,false,.082);
    circle(f,x,h-.589,.043,light,.115);
    for(const u of [-.47,-.37,.37,.47])strip(f,x+u,h-.81,h-.373,.044,stone,.087);
   }
  }
  if(m.corner4)return;
  const f=frames[3],l=f.length,x=l*.407;
  for(const s of [-1,1])strip(f,x+s*.754,.05,2.43,.235,light,.146);
  box(f,x-.88,x+.88,2.25,2.45,.141,light);
  box(f,x-1.38,x+1.38,3.15,3.32,1.08,stone);
  box(f,x-1.46,x+1.46,3.33,3.4,1.18,shadow);
  box(f,x-.97,x+.97,.003,.072,.72,stone);
  box(f,x+1.05,x+1.66,2.26,2.71,.102,color('#183a56'));
  box(f,x-.594,x+.594,.084,2.213,.053,color('#3c3028'));
  box(f,x+.39,x+.421,.955,1.214,.108,light,.053);
  box(f,x-.416,x+.416,2.627,2.914,.065,stone);
  circle(f,x,2.765,.092,color('#bba473'),.075);
  for(const [u,y]of [[x-1.25,2.54],[l*.13,3.69]]){
   box(f,u-.415,u+.415,y,y+.526,.39,light);
   circle(f,u-.067,y+.26,.209,shadow,.397);
   for(const r of [.053,.093,.137,.176])circle(f,u-.067,y+.26,r,light,.401,false,r-.011);
  }
  for(const v of m.edgeFaces[3].windows[0]){
   const u=l*v,iron=color('#837665');
   box(f,u-1.07,u+1.07,4.295,4.41,.19,light);
   box(f,u-1.1,u+1.1,4.398,4.451,.227,shadow);
   for(let k=-4;k<=4;k++)strip(f,u+k*.235,1.303,3.08,.018,iron,.169);
   for(let k=-3;k<=3;k+=2){
    circle(f,u+k*.235,2.774,.235,iron,.185,true,.21);
    strip(f,u+k*.235,1.43,2.77,.027,iron,.186);
   }
   for(let t of [1.41,2.42,2.77])box(f,u-.974,u+.974,t,t+.022,.18,iron,.146);
  }
 }
 if(i===69){
  const f=frames[0],x=58.91,shade=color('#713e2c');
  // The storefront spans the left-hand bay behind the forecourt.
  box(f,41.6,75.9,h-.12,7.86,.16,light,-.33);
  for(const [a,b]of [[41.6,x-3.27],[x+3.27,75.9]]){
   const count=Math.round((b-a)/1.21),w=(b-a)/count;
   for(let j=0;j<count;j++){
    const u=a+j*w;
    windowAt(batch,f,u+w/2,.81,w-.127,2.87,.048,light,glass,{panes:1});
    box(f,u,u+w,3.96,7.61,.205,color(['#aa201b','#d43811','#ea6317','#e79a16','#e95d0e','#c42b18'][j%6]));
   }
   box(f,a,b,2.97,3.04,.164,light);
   box(f,a,b,7.61,7.78,.21,shade);
  }
  box(f,x-3.27,x+3.27,3.97,7.7,.21,light);
  for(const s of [-1,1])strip(f,x+s*3.08,.05,4.21,.56,shade,.73);
  box(f,x-3.46,x+3.46,3.49,4.41,1.37,shade);
  for(const s of [-1,1])doorAt(batch,f,x+s*1.31,.13,2.47,2.27,.17,light,color('#e1dfd9'));
  windowAt(batch,f,x,2.63,5.19,.71,.12,light,glass,{panes:4});
  sign(f,x,6.05,.249,'М',2.71,'#faf7ed','#235385',2.97);
  circle(f,x,6.08,1.19,color('#d19636'),.284,false,1.127);
  sign(f,69.52,7.06,.232,'ТОРГОВЫЙ ЦЕНТР    МЕРКУРИЙ',12.33,'#f7f3e9','#ac2018',1.02);
  for(let z=1;z<41;z+=2.55)strip(f,z,.35,h,.046,color('#b1aca2'),.041);
  box(f,41.48,41.71,h,h+.13,-.23,stone,-31.42);
  for(const u of [41.8,48.6,55.4,62.2,69,75.66]) {
   box(f,u-.076,u+.076,h+.01,h+1.74,-.335,shadow,-.5);
   const p=f.point;
   batch.quad(p(u,h+1.63,-.42),p(u,h+1.75,-.42),p(u,h+.17,-2.24),p(u,h+.03,-2.24),shadow);
  }
 }
 if(i===81){
  for(const t of [0,8]){
   const f=frames[t],x=f.length*.5;
   beam(f,h-.14,.17,stone,.27);
   for(let y=.57;y<h-.21;y+=.144)beam(f,y,.018,color('#b79f7b'),.028);
   for(let s of [-1,1]){
    const p=f.point;const a=x+s*(x+.3);
    batch.quad(p(a,h,.32),p(x,h+3.33,.32),p(x,h+3.133,.32),p(a,h-.2,.32),stone);
   }
   circle(f,x,h+.59,.798,light,.071,true);
   circle(f,x,h+.59,.705,dark,.081,true);
   strip(f,x,h+.6,h+1.296,.062,stone,.109);
   box(f,x-.85,x+.85,h+.514,h+.59,.136,light);
  }
  const e=frames[4],x=e.length*.5;
  box(e,0,e.length,h-.15,6.37,.21,wall,-.19);
  box(e,x-2.57,x+2.57,6.31,7.78,.21,wall,-.19);
  box(e,-.35,e.length+.35,3.57,3.87,2.27,light);
  for(const u of [.21,4.33,9.23,13.32])box(e,u-.15,u+.15,.06,3.61,2.12,blue,1.82);
  beam(e,3.25,.32,blue,2.2);
  sign(e,x,4.93,.247,'ПРОДУКТЫ    ЕРМОЛИНО',13.32,'#ae3837','#f6e4cd',1.4);
 }
}

function siteSign(group,...args){renderSign(group,...args,true)}
function restDetails(group,batch,frames,m,wall,stone,roof){
 const i=m.restIndex,h=m.eave,F=frames,f=F[m.frontR??0],L=f.length;
 const white=color('#fcfcf6'),dark=color('#353b41'),red=color('#9f3328'),pave=color('#acaba2'),steel=color('#a1aaad'),navy=color('#184085'),grey=color('#69716d');
 const box=(f,u,v,y,z,d,c,b=0)=>block(batch,f,u,v,y,z,b,d,c);
 const sign=(f,x,y,d,s,w,bg,fg,sy)=>siteSign(group,f,x,y,d,s,w,sy,bg,fg);
 const strip=(e,x,y,z,depth,c,w=.08)=>box(e,x-w/2,x+w/2,y,z,depth,c);
 function grate(e,x,y,w,a,d=.17){
  for(let j=-3;j<=3;j++)strip(e,x+j*w/7,y,y+a,d,dark,.025);
  for(let j=1;j<=3;j++)box(e,x-w/2,x+w/2,y+a*j/4,y+a*j/4+.026,d+.008,metal);
 }
 function hood(e,x,y,w,d,c){
  box(e,x-w/2,x+w/2,y,y+.115,d,c);
  for(let s of [-1,1]){let u=x+s*(w/2-.16);box(e,u-.045,u+.045,0,y,d-.12,metal,d-.21)}
 }
 function disc(e,x,y,r,d,c){for(let j=0;j<32;j++){
   const p=n=>e.point(x+r*Math.cos(Math.PI*n/16),y+r*Math.sin(Math.PI*n/16),d);batch.face(e.point(x,y,d),p(j),p(j+1),c)
 }}
 for(const [t,us,w,y,paint]of m.baysR||[]){
  const e=F[t];for(const q of us){
   let x=e.length*q,a=x-w/2,b=x+w/2;
   box(e,a-.127,b+.127,.02,y+.13,.085,dark);
   box(e,a,b,.067,y,.109,color(paint));
   for(let v=.3;v<y;v+=.32)box(e,a,b,v,v+.031,.119,grey,.108);
   box(e,a-.2,b+.2,y+.12,y+.205,.29,steel);
   box(e,x-.17,x+.17,.38,.46,.14,dark)
  }
 }
 if(m.stallR!==undefined){
  const r=m.stallR,cc=['#b1a06b','#805a51','#25888e','#8a6733','#47679a','#688684'][r];
  box(f,-.02,L+.02,2.52,h+.19,.26,color(cc));box(f,0,L,2.42,2.52,.62,white);
  for(let u of [.12,L-.12])strip(f,u,0,2.53,.16,white,.128);
  box(f,0,L,.008,.058,1.81,pave);
  if(r===2)sign(f,L*.5,2.98,.275,'ЖЕЛАНИЕ',4.67,cc,'#fff5dd',.59);
 }
 if(i===undefined)return;
 if([0,1,2,3,4,7,8,12,13,14,15,16].includes(i))box(f,-.38,L+.38,.005,.046,i===12?5.82:i===6?6.3:1.95,pave);
 if(m.archR!==undefined){
   let side=F[m.archR],end=F[(m.archR+1)%4],W=end.length;
   for(let u=1;u<side.length-.5;u+=2.3){
    const pt=(x,n)=>side.point(x,h+(m.archRiseR+.045)*Math.sin(Math.PI*n/24),.119-(W+.22)*(.5-.5*Math.cos(Math.PI*n/24)));
    for(let n=0;n<24;n++)batch.quad(pt(u,n),pt(u+.055,n),pt(u+.055,n+1),pt(u,n+1),steel)
   }
   if(i===30)box(f,L*.5-2.41,L*.5+2.41,4.62,5.29,.14,navy);
   if(i===71)for(let q=0;q<5;q++)windowAt(batch,f,L*.5+1.36*(q-2),4.73,1.22,.83,.087,metal,glass);
   if(i===81){
    for(let q=0;q<6;q++)windowAt(batch,f,L*.5+1.41*(q-2.5),2.73,1.28,1.03,.091,white,glass);
    for(let q of [.22,.77])windowAt(batch,f,L*q,.81,2.1,1.33,.103,white,glass);
    doorAt(batch,f,L*.5,.11,1.7,2.14,.11,white,metal)
   }
   box(f,-.21,L+.21,.009,.044,4.76,pave);
 }else if(i===36){
   for(let e of F){
    box(e,0,e.length,0,.76,.061,navy);box(e,0,e.length,6.46,7,.044,color('#5881a0'));
    box(e,0,e.length,h-.14,h+.14,.172,dark);
    box(e,0,e.length,h+.67,h+.717,-.19,metal,-.238);
    for(let u=.29;u<e.length;u+=2.01)box(e,u-.022,u+.022,h,h+.69,-.19,metal,-.236);
   }
   for(let j=0;j<4;j++){
    let x=L*(j+.5)/12;box(f,x-.69,x+.69,.83,2.74,.12,steel);
    for(let k=0;k<13;k++)box(f,x-.68,x+.68,.87+k*.14,.886+k*.14,.13,grey)
   }
   sign(f,L-5.63,6.65,.18,'ЧУСОВСКИЕ ЭЛЕКТРИЧЕСКИЕ СЕТИ',10.11,'#20417a','#ffffff',1.34);
   box(f,-.47,L+.47,.009,.051,2.75,pave);
 }else if(i===48){
   sign(f,L*.65,5.34,.159,'МЕТАЛЛОБАЗА',15.32,'#e8d271','#1e2533',1.28);
 }else if(i===54){
   let e=F[0];for(let q of [.31,.49,.9])strip(e,e.length*q,.32,h,.08,red,1.52);
   for(let u=.33;u<L;u+=1.52)strip(f,u,.24,h,.021,steel,.031);
   sign(f,L*.592,5.95,.161,'САМОДЕЛКИН',13.24,'#c4c4c2','#b62624',1.91);
   sign(f,L*.262,3.83,.16,'СТРОИТЕЛЬНЫЕ МАТЕРИАЛЫ',11.61,'#c4c4c2','#1b4b88',.84);
   box(f,-.26,L+.26,.009,.042,5.26,pave);
   for(let x of [3,5.1,18,20.1,25])for(let u=0;u<5;u++)box(f,x,x+1.89,.061+u*.217,.254+u*.217,4.12,u%2?color('#db612a'):color('#f0954c'),3.06)
 }else if(i===55||i===73||i===90){
   for(let e of F){
    for(let y=1.44;y<h-.51;y+=1.42)plane(batch,e,0,e.length,y,y+.027,.016,grey);
    box(e,0,e.length,h-.145,h,.106,grey);
    if(i===73)box(e,0,e.length,.06,2.31,.04,white)
   }
   if(i===73)for(let j=0;j<8;j++)windowAt(batch,f,(j+.5)*L/8,.77,1.26,.89,.091,white,glass);
   if(i===55)for(let x of [.119,.189,.945])windowAt(batch,f,L*x,2.34,1.39,1.31,.093,white,glass);
   box(f,-.44,L+.44,.011,.048,i===55?5.98:1.72,pave)
 }else if(i===0){
  hood(f,L*.4,3.02,6.69,2.14,red);
  sign(f,L*.40,4.25,.16,'ДОБРОЦЕН',9.37,'#d33123','#fffdee',1.39);
  for(let x=1;x<L;x+=7.6)strip(f,x,0,5.46,.17,steel,.13);
 }else if(i===1){
  let x=L*.933;
  for(let n=0;n<16;n++){
   const p=(n,d)=>f.point(x+1.56*Math.cos(n*Math.PI/16),2.73+.69*Math.sin(n*Math.PI/16),d);
   batch.quad(p(n,0),p(n+1,0),p(n+1,1.68),p(n,1.68),red);
  }
  for(let q of [-1,1])box(f,x+q*1.55-.06,x+q*1.55+.06,0,2.76,1.64,metal,1.51);
  sign(f,x,3.86,.32,'КАФЕ',3.78,'#f9f7ee','#b6211c',.81);
  sign(f,6.41,2.42,.13,'КРАСНЫЙ КВАДРАТ',8.47,'#354b72','#ffede0',1.78);
  box(f,0,24.9,.05,.106,2.41,pave);
 }else if(i===2){
  // Вывески, витрины и картинки магазина у проходной в french_shop.js.
  for(let e of F)box(e,-.12,e.length+.12,2.91,4.09,.187,navy);
 }else if(i===3){
  for(let e of [F[1],F[3]]){disc(e,e.length*.51,3.893,.58,.14,dark);disc(e,e.length*.51,3.893,.485,.149,white)}
  for(let e of F)box(e,-.06,e.length+.06,4.42,4.56,.16,dark);
  sign(f,L*.536,3.44,2.92,'ВХОД',2.5,'#e1c386','#a52f28',.54);
  box(f,.1,L,.008,.059,4.56,pave,2.76);
  box(f,3.98,5.91,2.42,2.52,3.69,red,2.77);
 }else if(i===4){
  const x=L*.50;
  for(let s of [-1,1]){
   const p=(u,d)=>f.point(x+s*1.86*u,4.42-1.54*u,d);
   batch.quad(p(0,-2.69),p(1,-2.69),p(1,1.43),p(0,1.43),roof);
   batch.face(p(0,1.425),p(1,1.425),f.point(x,2.88,1.425),white);
  }
  box(f,x-1.86,x+1.86,2.78,2.89,1.447,white);
  sign(f,x+2.74,4.21,.2,'МТС',3.97,'#d7212b','#ffffff',1.02);
  sign(f,1.57,4.22,.2,'TELE2',3.25,'#1f2328','#ffffff',1);
  for(let u of [x-.96,x+.96])strip(f,u,0,2.81,.23,white,.17);
 }else if(i===6){
  box(f,L*.5-.62,L*.5+.62,5.64,6.43,.081,dark);
  for(let a=0;a<7;a++)box(f,L*.5-.61,L*.5+.61,5.67+a*.107,5.71+a*.107,.12,steel);
  for(let e of F)box(e,0,e.length,0,.6,.048,color('#a67157'));
  for(let u=.3;u<L;u+=1.17)strip(f,u,.62,h,.023,steel,.031);
 }else if(i===7){
  for(let e of F)box(e,-.08,e.length+.08,2.76,3.78,.16,color('#417b99'));
  sign(f,L/2,3.28,.178,'КОЛЕР-САЛОН     HELIOS',L-.15,'#317da7','#fff5bb',.91);
  for(let q of [.34,.64])grate(f,L*q,1.04,1.7,1.3);
 }else if(i===8){
  box(f,0,L,2.53,2.94,.125,navy);
 }else if(i>=9&&i<=11){
  const big=i===11,blue=i===10;
  const col=big?color('#c61d29'):blue?color('#1b347a'):color('#edb928');
  const left=big?1.7:blue?-19.07:.07,right=big?31.7:blue?.4:38.7;
  const d=big?22.85:.07,b=big?11.65:blue?-10.32:-9.81,H=big?5.12:blue?4.74:4.58;
  const q=(x,X,y,Y,z,Z,c)=>box(f,x,X,y,Y,Z,c,z);
  q(blue?left-1.85:-1.85,blue?9.48:right+2,.001,.044,blue?-12.9:b-3,d+3.4,color('#aba99f'));
  q(left,right,H,H+.29,b,d,white);
  q(left-.07,right+.07,H+.27,H+(big?1.41:.96),b-.07,d+.07,col);
  q(left+.14,right-.14,H+.91+(big?.45:0),H+(big?1.45:1.01),b+.14,d-.14,steel);
  q(left-.075,right+.075,H+.28,H+.36,b-.078,d+.078,big?red:dark);
  if(big){
   q(8.52,14.12,H,H+.36,-.02,b+.045,white);
   q(8.52,14.12,H+.36,H+.91,-.02,b+.045,col);
   for(let x of [9.2,13.45])q(x-.18,x+.18,0,H,1.8,2.24,white);
   sign(f,7.49,H+.86,d+.087,'ЛУКОЙЛ',8.52,'#c61d29','#ffffff',1.08);
   sign(f,26,H+.86,d+.087,'ЛУКОЙЛ',8.52,'#c61d29','#ffffff',1.08);
   for(let x of [18.8,20.25,21.7]){
    q(x,x+.078,0,7.8,d+2.21,d+2.29,steel);q(x+.047,x+.99,5.07,7.79,d+2.21,d+2.27,col);
   }
  }else if(blue){
   sign(f,right-2,H+.63,d+.08,'V&V',3.01,'#1a3274','#ffeeaa',.62);
   for(let u=0;u<2;u++)for(let n=0;n<12;n++){
    const p=(v,offset)=>f.point(left+.31+u*.58+1.48*v,H+.28+.676*v*v+offset,d+.09);
    batch.quad(p(n/12,0),p(n/12,.043),p((n+1)/12,.043),p((n+1)/12,0),white)
   }
  }
  for(let e of F)box(e,0,e.length,h-.21,h+.18,.161,col);
  const islands=big?[6.7,16.7,26.7]:blue?[-13.42,-4.63]:[9.4,17.75,26.11,34.44];
  for(let x of islands){
   let z=(d+b)/2;
   q(x-.84,x+.84,.04,.218,b+.82,d-.82,col);q(x-.78,x+.78,.21,.26,b+.89,d-.89,pave);
   for(let s of [-1,1]){
    let v=z+s*2.22;
    q(x-.27,x+.27,.24,H,v-.33,v+.33,big?white:col);
    q(x-.35,x+.35,.25,.71,v-.42,v+.42,steel);
    q(x-.36,x+.36,3.74,3.98,v-.36,v+.36,col);
    q(x-.51,x+.51,H-.045,H,v-.7,v+.7,white)
   }
   q(x-.44,x+.44,.26,2.13,z-.66,z+.66,white);
   q(x-.47,x+.47,.28,.98,z-.67,z+.67,col);
   q(x-.49,x+.49,1.31,1.79,z-.57,z+.57,dark);
   q(x-.51,x+.51,2,2.17,z-.76,z+.76,col);
   for(let s of [-1,1])for(let a=0;a<3;a++){
    let u=x+s*(.475+.062*a),v=z-.37+a*.34;
    q(u-.036,u+.036,.57,1.21,v-.04,v+.04,metal);
    q(u-.054,u+.054,1.08,1.29,v-.05,v+.05,[red,navy,color('#3e7547')][a]);
   }
   for(let off of [-1,1])q(x+off*2.54,x+off*2.54+.08,.047,.05,b+.41,d-.41,white);
  }
 }else if(i===12){
  for(let u of [.32,L*.5,L-.32])strip(f,u,0,h,.19,white,.69);
  box(f,0,L,3.89,5.26,.153,white);
  sign(f,L*.50,4.56,.22,'КИТ   ТРАНСПОРТНАЯ КОМПАНИЯ',9.04,'#2381ac','#ffffff',1.26);
  box(f,L-.2,L+4.3,.002,.046,6.19,pave);
 }else if(i===17){
  grate(f,.765*L,.975,1,1.37);grate(F[2],F[2].length/2,.98,1.17,1.62);
  for(let e of [F[0],F[2]]){
   batch.face(e.point(0,h,.016),e.point(e.length,h,.016),e.point(e.length/2,h+1.33,.016),white);
   for(let y=.12;y<1.1;y+=.156)box(e,y*1.14,e.length-y*1.14,h+y,h+y+.018,.027,steel)
  }
  for(let n=0;n<19;n++)box(f,L*.294-.59,L*.294+.59,.022,.174-n*.0065,.18+n*.182,color(n%3?'#938271':'#827263'),n*.182);
  box(F[1],.1,1.96,.44,2.54,.057,white);
 }
}

function reviewRest1(group,batch,F,m,wall,stone,roof){
 const i=m.rest1,h=m.eave,f=F[m.frontR??0],L=f.length;
 if(i==null&&m.shop1==null&&m.boxes1==null)return;
 const C=color,white=C('#f5f4e9'),iron=C('#504e49'),slate=C('#807d75'),grey=C('#b6b1a9'),red=C('#a44135'),brass=C('#95664a'),timber=C('#694534'),black=C('#242829'),sage=C('#588475');
 const bar=(f,x,X,y,Y,d,c,b=0)=>block(batch,f,x,X,y,Y,b,d,c);
 const sign=(e,x,y,d,s,w,bg,fg,sy)=>siteSign(group,e,x,y,d,s,w,sy,bg,fg);
 const dot=(e,x,y,r,d,c)=>{let p=n=>e.point(x+r*Math.cos(n*Math.PI/14),y+r*Math.sin(n*Math.PI/14),d);
  for(let n=0;n<28;n++)batch.face(e.point(x,y,d),p(n),p(n+1),c)};
 function glazed(e,x,y,w,h,grid=false,trim=white,depth=.105){
  windowAt(batch,e,x,y,w,h,depth,trim,C('#617378'),{panes:3});
  bar(e,x-w/2,x+w/2,y+h*.76,y+h*.76+.053,depth+.063,trim,depth+.025);
  if(grid){
   let k=Math.ceil(w/.21);
   for(let j=0;j<k;j++){
    const X=x-w/2+(j+.5)*w/k;
    bar(e,X-.012,X+.012,y,y+h,depth+.116,sage,depth+.09)
   }
   for(let d of [.14,.5,.9])bar(e,x-w/2,x+w/2,y+h*d,y+h*d+.027,depth+.119,sage,depth+.1);
  }
 }
 if(m.shop1!==undefined){
  let n=m.shop1,cc=['#8c3840','#055947','#46797b','#91764f','#445876','#913b3e'][n];
  let panel=C(cc);
  bar(f,-.066,L+.065,2.49,h+.32,.36,white);
  bar(f,0,L,h+.28,h+.37,.395,slate);
  bar(f,0,L,.01,.082,2.17,grey);
  for(let u=.08;u<L;u+=.178)bar(f,u,u+.025,2.52,h+.28,.38,grey,.35);
  for(let u of [.13,L-.13])bar(f,u-.112,u+.112,.07,2.54,.186,panel);
  let dz=n===3?.38:n===2?.83:.58;
  bar(f,0,L,2.4,2.51,dz,panel);
  if(n===0||n===2||n===4){
   let txt=['МЯСНОЙ','','ЖЕЛАНИЕ','','ОВОЩИ И ФРУКТЫ'][n];
   sign(f,L*.5,(h+2.85)/2,.399,txt,L*.79,cc,'#ffffff',h-2.26);
   for(let z of [n===0?.19:.185,n===0?.76:.827]){
    let x=L*z;
    bar(f,x-.89,x+.89,.35,.85,.278,panel);
    for(let j=0;j<5;j++)bar(f,x-.81+j*.331,x-.52+j*.331,.89,1.16+.08*(j%2),.135,[red,brass,white,sage,grey][(j+n)%5],.12)
   }
  }else{
   if(n===1)sign(f,L*.5,h-.21,.398,'ХЛЕБ',3.21,cc,'#f8e6c0',.73);
   for(let y=.78;y<2.22;y+=.105)bar(f,L*.76-.93,L*.76+.93,y,y+.097,.19,grey,.124)
  }
  let x=L*(n===2||n===4?.68:.45);bar(f,x-.82,x+.82,2.31,2.44,.97,slate);
 }
 if(i===1){
  const x=L*.889;for(let e of F)bar(e,0,e.length,0,.43,.05,slate);
  for(let k=0;k<16;k++){
    let p=(n,d)=>f.point(x+1.26*Math.cos(n*Math.PI/16),2.38+.55*Math.sin(n*Math.PI/16),d);
    batch.quad(p(k,0),p(k+1,0),p(k+1,1.28),p(k,1.28),C('#6b3531'))
  }
  sign(f,x,3.064,.126,'К А Ф Е',2.32,'#f0ede4','#b22926',.48);
  sign(f,4.15,1.92,.126,'КРАСНЫЙ КВАДРАТ',6.59,'#2e4760','#ffebdf',1.95);
  bar(f,-.24,L+.24,.006,.061,2.84,grey)
 }
 if(i===3){
  const W=6.48,x=L/2,a=x-W/2,b=x+W/2;
  const p=(u,y,d)=>f.point(u,y,-d);
  bar(f,a,b,2.89,4.97,-1.06,timber,-7.08);
  for(let u=a;u<b;u+=.154)bar(f,u,u+.023,3.4,4.88,-1.035,iron,-1.063);
  for(let d=1.06;d<7.07;d+=.151)bar(f,a-.022,b+.022,3.33,4.91,-d,iron,-d-.018);
  let corners=[[a-.67,.39],[b+.67,.39],[b+.67,7.78],[a-.67,7.78]];
  for(let k=0;k<4;k++){
   let v=corners[k],w=corners[(k+1)%4],A=p(v[0],4.94,v[1]),B=p(w[0],4.94,w[1]),top=p(x,7.76,4.08);
   batch.face(A,B,top,roof);
   batch.quad(A,B,p(w[0],4.8,w[1]),p(v[0],4.8,v[1]),iron);
   for(let n=1;n<10;n++){
    let q=z=>p(v[0]+(w[0]-v[0])*z,4.955,v[1]+(w[1]-v[1])*z);
    batch.face(q(n/10),q(n/10+.005),top,timber)
   }
  }
  glazed(f,x,3.62,.93,1.014,false,slate,-1.03);
  bar(f,b-.15,b-.06,4.14,4.31,-.774,slate,-1.062);dot(f,b-.11,4.22,.53,-.785,white);dot(f,b-.11,4.22,.079,-.73,slate);
  bar(f,x-1.19,x+1.19,.14,2.38,.93,C('#485456'));
  for(let u of [-1.17,-.64,0,.64,1.17])bar(f,x+u-.046,x+u+.046,.14,2.37,.99,white,.91);
  for(let y of [.2,.99,2.16])bar(f,x-1.19,x+1.19,y,y+.071,.987,white,.918);
  for(let d of [-1,1])bar(f,x+d*1.19-.04,x+d*1.19+.04,.14,2.37,.96,white);
  bar(f,x-1.52,x+1.52,2.37,3.26,1.053,white);sign(f,x,2.818,1.066,'Пивная • Точка',2.92,'#f4efdf','#433733',.83);
  for(let d of [-1,1])sign(f,x+d*3.07,1.47,.093,d>0?'Светлое':'Тёмное',3.61,d>0?'#dedcd5':'#48362d',d>0?'#393332':'#ffffff',2.52);
  for(let n=0;n<3;n++)bar(f,x-1.31,x+1.31,0,.162-n*.052,1.18+n*.21,slate,1+n*.21-.04);
 }
 if(i===4){
  for(let x=0;x<L;x+=.21)batch.quad(f.point(x,2.89,.215),f.point(x+.021,2.89,.215),f.point(x+.021,3.884,-.655),f.point(x,3.884,-.655),C('#c35c45'));
  let x=L*.5;for(let s of [-1,1]){
   const p=(u,d)=>f.point(x+s*1.68*u,4.225-1.67*u,d);
   batch.quad(p(0,-1.61),p(1,-1.61),p(1,1.13),p(0,1.13),roof);
   batch.face(p(0,1.11),p(1,1.11),f.point(x,2.555,1.11),white)
  }
  bar(f,x-1.68,x+1.68,2.46,2.56,1.135,white);
  for(let x of [.4,3.83,7.44,10.95,15.96])bar(f,x,x+.069,3.49,4.86,-.38,iron,-.443);
  sign(f,2.129,4.496,-.347,'TELE2',3.78,'#242128','#ffffff',1.14);
  sign(f,5.823,4.496,-.344,'СВЯЗНОЙ',3.65,'#50515c','#edca76',1.14);
  sign(f,13.87,4.496,-.339,'МТС',6.33,'#c62928','#ffffff',1.14);
  bar(f,-.79,4.49,2.31,2.726,1.21,slate);
  bar(f,-.8,4.54,.01,.078,2.26,grey);
  for(let y=.89;y<2.19;y+=.106)bar(f,.96,3.48,y,y+.096,1.129,C('#d0ccc4'),1.056)
 }
 if(i===17){
  glazed(f,.744*L,.94,1.15,1.43,true);glazed(F[2],F[2].length*.5,.839,1.31,1.88,true);
  bar(F[1],.09,2.08,.44,2.54,.076,white);
  sign(F[2],F[2].length/2,3,.14,'БЕЛЫЙ КАМЕНЬ',1.93,'#eee1bc','#353431',.279);
  for(let k=0;k<17;k++)bar(f,L*.314-.57,L*.314+.57,0,.17-k*.007,.201+k*.217,k%3?brass:timber,k*.217);
 }
 if(i===73||i===90){
  for(let e of F){
   bar(e,0,e.length,h-.17,h,.188,i===90?brass:iron);
   bar(e,0,e.length,i===73?5.68:3.47,i===73?5.818:3.61,.056,i===73?brass:C('#946756'));
   bar(e,0,e.length,.02,i===73?2.58:.57,.069,i===73?white:iron);
   for(let u of [.16,e.length-.19])bar(e,u,u+.071,.18,h-.044,.165,slate,.089)
  }
 }
 if(i===73){
  const e=F[2];for(let x of [.77]){
   glazed(e,x*e.length,3.41,2.32,1.63);glazed(e,x*e.length,6.41,2.32,1.63)
  }
  for(let u of [.154,.76])glazed(e,u*e.length,.67,u>.5?2.22:1.07,1.33,true);
  doorAt(batch,e,e.length*.443,.135,1.19,2.03,.112,slate,C('#b4b1a8'));
  for(let q of [F[0],e])batch.face(q.point(0,h,.037),q.point(q.length,h,.037),q.point(q.length/2,h+2.33,.037),grey);
  for(let u of [.141,.229,.316,.403])glazed(f,L*u,.68,1.92,1.53,true);
  bar(f,0,L*.49,.013,.085,1.36,grey);
  {
   const v=(u,d)=>f.point(L*(.431+.392*u),.064+2.49*u,d);
   batch.quad(v(0,.05),v(0,3.2),v(1,3.2),v(1,.05),C('#858f57'));
   batch.face(v(0,3.2),v(1,3.2),f.point(L*.823,.021,3.2),C('#697d4b'));
   bar(f,L*.823,L,.038,2.56,3.26,C('#868f59'));
   bar(f,L*.824,L*.955,2.56,2.62,3.25,grey);
  }
  doorAt(batch,f,L*.888,2.747,2.36,2.46,.137,iron,black);
  bar(f,L*.888-2.53,L*.888+2.53,5.318,5.54,2.51,slate);
  for(let n=0;n<16;n++)bar(f,L*.888-2.17,L*.888+2.17,.077,2.751-n*.171,2.97+n*.268,grey);
  for(let x of [L*.888-2.25,L*.888+2.25])bar(f,x-.08,x+.08,.051,5.437,2.226,iron,2.076);
  bar(e,e.length*.86,e.length*.922,5.18,5.61,.412,white);
 }else if(i===90){
  for(let q of [.12,.319,.525,.727,.92])bar(f,L*q-1.11,L*q+1.11,6.073,6.201,.121,white);
  for(let y of [3.267,3.798])bar(f,0,L,y,y+.064,.062,red);
  for(let u of [.05,.954])bar(f,L*u-.18,L*u+.18,.46,h-.23,.16,wall);
  let e=F[0];for(let u of [.255,.58,.9])bar(e,u*e.length,u*e.length+.109,0,3.72,2.07,iron,1.96);
  bar(e,.255*e.length,.9*e.length,3.69,3.8,2.08,iron,1.96);
 }
 if([21,32,47,101,103].includes(i)){
  for(let e of F){
   for(let y=.54;y<h-.1;y+=.194)plane(batch,e,0,e.length,y,y+.022,.019,timber);
   for(let u of [.082,e.length-.082])bar(e,u-.078,u+.078,.28,h,.103,i===103?white:timber)
  }
 }
 if(i===25)sign(f,L*.363,3.01,.238,'ВЕТ ОПТ ТОРГ',6.51,'#236358','#ffffff',.7);
 if(i===38)sign(f,L*.442,4.19,.24,'СИРИУС',7.73,'#305088','#ffffff',.79);
 if(i===107)bar(f,L*.465,L*.535,2.92,3.71,.14,grey);
 if(i===42)for(let q of [.176,.504,.816])bar(f,L*q-4.18,L*q+4.18,2.67,2.85,1.62,sage);
 if(i===65)for(let e of F)for(let u=.27;u<e.length;u+=6.06)bar(e,u-.13,u+.13,.33,h,.163,grey);
 if([19,20,25,26,27,33,38,39,40,42,43,45,46,49,51,53,56,58,59,60,62,65,68,72,75,84,85,87,89,91,99].includes(i)){
   bar(f,0,L,.005,.052,[19,20,39,42,43,91].includes(i)?4.55:2.32,grey)
 }
 if(i===106){
   const q=(a,b,y,Y,z,Z,c)=>bar(f,a,b,y,Y,-z,c,-Z);
   q(13.98,44.05,.006,.058,-.14,17.82,C('#97a275'));
   q(28,30.7,.058,.093,0,17.89,grey);
   q(14,44,.058,.093,14.57,16.01,grey);
   for(let x of [15.83,34.9]){
    q(x,x+8.11,.05,.112,2.1,13.6,C('#baad8a'));
    q(x,x+8,.115,.235,2.1,5.52,brass);
    q(x,x+8,.235,2.11,5.41,5.52,C('#ded4b4'));
    for(let j=0;j<5;j++)q(x+j*1.96,x+j*1.96+.1,.216,2.15,2.14,2.25,C('#c89944'));
    for(let j=0;j<9;j++)q(x+j*.89,x+j*.89+.885,.26,.91,2.25,2.34,j%2?white:C('#4b87a5'));
    q(x-.2,x+8.2,2.11,2.32,1.98,5.86,slate);
    q(x+.76,x+3.47,.117,.33,8.68,11.41,C('#447292'));
    q(x+.86,x+3.37,.33,.358,8.78,11.31,C('#e0c186'));
    for(let j of [7.67,10.32])q(x+5.93,x+6.06,.12,1.98,j,j+.124,red);
    q(x+5.93,x+6.06,1.97,2.12,7.67,10.43,red);
    for(let j of [8.37,9.58])q(x+5.965,x+6.025,.69,1.99,j,j+.054,iron);
    q(x+5.68,x+6.32,.557,.69,8.28,9.67,sage)
   }
 }
}
function reviewRest2(group,batch,F,m,wall,stone,roof){
 const i=m.rest2,h=m.eave,f=F[m.frontR??0],L=f.length;
 if(i==null&&!m.tower2&&!m.wing2)return;
 const C=color,W=C('#f6f1e4'),B=C('#436780'),D=C('#555653'),R=C('#9d4c3d'),G=C('#b7b6ad'),glass=C('#526874');
 const bar=(e,x,X,y,Y,d,c,b=0)=>block(batch,e,x,X,y,Y,b,d,c);
 const band=(e,y,Y,c,d=.076)=>bar(e,-.018,e.length+.018,y,Y,d,c);
 const pane=(e,x,y,w,H,d=.085,c=W)=>windowAt(batch,e,x,y,w,H,d,c,glass,{panes:3});
 function each(t,fn){
  const g=m.edgeFaces?.[t],e=F[t];if(!g?.windows)return;
  g.windows.forEach((row,j)=>row.forEach(v=>fn(e,v*e.length,g.sills[j],g.windowWidth/2,g.windowHeight)));
 }
 if(i===13||i===66||m.wing2){
  F.forEach((e,t)=>{
   band(e,h-.27,h-.11,W,.114);
   for(let y of i===13?[3.06]:[3.29,6.64])band(e,y,y+.153,W);
   for(let x of [0,e.length-.376])bar(e,x,x+.376,.36,h-.26,.092,W);
   each(t,(e,x,y,w,H)=>{
    bar(e,x-w-.153,x+w+.153,y+H,y+H+.152,.128,W);
    bar(e,x-w-.087,x+w+.087,y-.11,y,.115,W);
    if(i===13)for(let u of [x-w-.09,x+w])bar(e,u,u+.09,y,y+H,.077,W);
    else bar(e,x-.134,x+.134,y+H-.028,y+H+.247,.15,W)
   });
  });
 }
 if(m.tower2||i===16){
  for(let e of F){band(e,2.97,3.049,W);band(e,h-.243,h-.076,R)}
  if(i===16){
   const blue=C('#426f86');
   for(let z of [3.38,6.18]){
    for(let x of [-5.73,-.9,3.86])bar(f,x,x+.18,.03,7.15,z+.18,blue,z);
    bar(f,-5.93,4.32,6.82,7.12,z+.18,blue,z);
    for(let y of [3.31,4.24])bar(f,-5.97,4.14,y,y+.064,z+.124,R,z+.042);
    for(let x=-5.84;x<4.1;x+=1.08)bar(f,x,x+.056,3.33,4.24,z+.13,R,z+.05)
   }
   bar(f,-5.99,4.19,3.17,3.35,6.41,blue,3.17);bar(f,-6.18,4.5,7.12,7.29,6.72,blue,3.15)
  }
 }
 if(i===90)for(let e of F){band(e,3.5,3.66,R);band(e,h-.18,h-.05,D)}
 if(i===23)F.forEach((e,t)=>each(t,(e,x,y,w)=>bar(e,x-w-.1,x+w+.1,y-.092,y,.128,W)));
 if(i===39||i===65)for(let t of [0,2]){
  const e=F[t];
  each(t,(e,x,y,w,H)=>{
   for(let dx of [-.5,0,.5])bar(e,x+w*dx-.032,x+w*dx+.032,y,y+H,.179,D,.025);
   bar(e,x-w,x+w,y+H*.48,y+H*.48+.071,.18,D,.022)
  });
  if(i===65){
   for(let v of [.016,.186,.344,.506,.66,.816,.984])bar(e,v*e.length-.158,v*e.length+.158,.21,h,.203,G);
   band(e,h-.273,h-.053,G,.214)
  }
 }
 if(i===46){
  for(let j=0;j<7;j++){
   const x=L*(j+.5)/7,w=L/7-.67;
   pane(f,x,3.16,w,1.58,.106,D);
   for(let k=1;k<8;k++){let u=x-w/2+w*k/8;bar(f,u-.037,u+.037,3.16,4.74,.188,D,.064)}
   bar(f,x-w/2,x+w/2,4.12,4.191,.189,D,.064)
  }
  band(f,4.78,4.92,B);band(f,3.01,3.13,B)
 }
 if(i===49){
  for(let e of F){
   band(e,3.76,4.26,B);band(e,6.98,7.45,B);
   for(let x of [.097,e.length-.28])bar(e,x,x+.182,.31,h,.146,G)
  }
  const e=F[2],x=e.length*.51;
  bar(e,x-.066,x+.066,4.34,7.02,.51,D,.105);bar(e,x-.077,x+.077,4.29,4.45,.52,D);
  const pt=(a)=>e.point(x+1.01*Math.cos(a),6.25+1.07*Math.sin(a),.79+.28*Math.sin(a));
  for(let j=0;j<24;j++)batch.face(e.point(x,6.25,.49),pt(j*Math.PI/12),pt((j+1)*Math.PI/12),W);
  bar(e,x-.064,x+.064,6.19,6.32,1.27,G,.41)
 }
 if(i===85){
  for(let e of F){band(e,2.26,2.47,W);band(e,4.85,5.06,W);band(e,h-.23,h-.09,W)}
  for(let t of [5,6,7]){
   const e=F[t],n=t===6?5:4;
   for(let j=1;j<n;j++){
    let x=e.length*j/n;
    if(t===6&&Math.abs(x-e.length*.5)<1.41)continue;
    bar(e,x-.61,x+.61,2.56,4.71,.039,W);
    let v=(u,y)=>e.point(x+u,3.64+y,.052);
    batch.quad(v(-.475,0),v(0,-.87),v(.475,0),v(0,.87),R)
   }
  }
  each(6,(e,x)=>{if(Math.abs(x-e.length*.5)>2.14)pane(e,x,.88,1.2,.87)});
  const p=(x,y)=>f.point(x,y,.044);
  batch.face(p(.19,h-.03),p(L-.19,h-.03),p(L/2,h+2.48),G);
  for(let y=h+.32;y<h+1.49;y+=.126)bar(f,L*.5-.52,L*.5+.52,y,y+.087,.113,D)
 }
 if(i===107){
  F.forEach((e,t)=>{
   const k=t%2?e.length*.23:e.length;
   bar(e,0,e.length,h-.057,h+.25,.077,wall,-.18);
   bar(e,0,e.length,h+.25,h+.31,.101,D,-.199);
   if(t!==2){let x=t===3?e.length-k:0;bar(e,x,x+k,h+.31,h+.71,.077,wall,-.18);bar(e,x,x+k,h+.71,h+.78,.108,D,-.198)}
  })
 }
 if(i===77){
  for(let e of F){
   band(e,.27,.93,R);band(e,5.65,5.98,R);band(e,h-.19,h-.04,R);
   for(let j=0;j<=Math.ceil(e.length/6);j++){
    let x=.15+(e.length-.3)*j/Math.ceil(e.length/6);
    if(e===F[1]&&Math.abs(x-e.length/2)<2.53)continue;
    bar(e,x-.139,x+.139,.7,h,.094,R)
   }
  }
  for(let x of [3.16,3.79])bar(f,x,x+.059,.53,h+.43,.31,D,.232);
  for(let y=.69;y<h+.37;y+=.314)bar(f,3.16,3.84,y,y+.041,.313,D,.237);
  for(let y of [.64,3.22,6.24])bar(f,3.16,3.84,y,y+.057,.28,D);
  doorAt(batch,F[1],2.18,.11,1.29,2.3,.127,D,glass)
 }
 if(i===79)siteSign(group,f,L*.382,2.896,.186,'КАФЕ',3.76,.734,'#743b2e','#fff6dc');
 if(i===94){
  let x=L*.5;
  bar(f,x-2.02,x+2.02,h-.42,h+1.54,.48,wall,-4.59);
  batch.face(f.point(x-2.02,h+1.54,.481),f.point(x+2.02,h+1.54,.481),f.point(x,h+2.84,.481),wall);
  pane(f,x,h+.024,1.94,1.41,.534);
  bar(f,x-2.27,x+2.27,h-.37,h-.18,.57,W);
  for(let d of [-2.26,2.26])batch.quad(f.point(x,h+2.94,.69),f.point(x+d,h+1.48,.69),f.point(x+d,h+1.48,-4.63),f.point(x,h+2.94,-7.41),roof)
 }
 if(i===83){
  let x=L*.5;
  for(let dx of [-2.08,2.08])bar(f,x+dx-.21,x+dx+.21,.09,3.46,1.26,W,.786);
  bar(f,x-2.63,x+2.63,3.41,3.72,1.46,G);
  bar(f,x-2.48,x+2.48,3.72,h,1.24,wall);
  pane(f,x,4.43,3.73,1.93,1.282);
  bar(f,x-2.61,x+2.61,h-.15,h+.056,1.42,W);
  for(let z of [1.36,-1.9])batch.face(f.point(x-2.61,h,z),f.point(x+2.61,h,z),f.point(x,h+1.34,z),W);
  for(let d of [-2.72,2.72])batch.quad(f.point(x,h+1.43,1.48),f.point(x+d,h+.015,1.48),f.point(x+d,h+.015,-3.51),f.point(x,h+1.43,-3.51),roof)
 }
}
function reviewRest3(group,batch,F,m,wall,stone,roof){
 const i=m.rest3,h=m.eave;
 if(i==null && !m.end3 && !m.gable3)return;
 const C=color,w=C('#f7edd8'),p=C('#d3c4ae'),iron=C('#434441'),wood=C('#756052'),glass=C('#516268'),grey=C('#938d80'),steel=C('#626c6a');
 const box=(e,x,X,y,Y,d,c,b=0)=>block(batch,e,x,X,y,Y,b,d,c);
 const band=(e,y,Y,c,d=.082)=>box(e,-d*.72,e.length+d*.72,y,Y,d,c);
 function win(e,x,y,W,H,opt={},c=w,d=.048){windowAt(batch,e,x,y,W,H,d,c,glass,{panes:3,...opt})}
 function each(t,fn){
  let g=m.edgeFaces[t],e=F[t];g.windows.forEach((a,j)=>a.forEach(u=>fn(e,u*e.length,g.sills[j],g.windowWidth/2,g.windowHeight,j)))
 }
 function fence(e,x,X,y,d,H,c){
  for(let a of [y+.13,y+H])box(e,x,X,a,a+.056,d+.046,c,d-.021);
  let n=Math.ceil((X-x)/.182);
  for(let j=0;j<=n;j++){let u=x+j*(X-x)/n;box(e,u-.018,u+.018,y,y+H,d+.036,c,d)}
 }
 if(i===39){
  function glassRun(t,from,to,n){
   const e=F[t],x=e.length*from,X=e.length*to,dx=(X-x)/n;
   box(e,x-.04,X+.04,8.28,10.53,.04,iron);
   const shades=['#515653','#4e5759','#364145','#3c4747','#5a6260','#454949','#30373a','#485255'].map(v=>C(v));
   for(let j=0;j<n;j++){
    let a=x+dx*j;
    plane(batch,e,a+.042,a+dx-.042,8.38,10.44,.055,shades[(j*5+t)%8]);
    box(e,a-.038,a+.038,8.31,10.5,.104,j%5?steel:grey,.035)
   }
   for(let y of [8.27,10.48])box(e,x-.08,X+.08,y,y+.079,.129,grey)
  }
  glassRun(0,.026,.997,48);glassRun(1,.329,.654,5);glassRun(2,.06,.949,44);
  for(let e of F){
   for(let y of [1.35,2.88,4.41,5.94,7.47,11.57]) {
    let a=(e===F[0]&&y<4.6)?.86:1;
    if(e===F[1]&&y<4.55)continue;
    if(e===F[0]&&y<2.8){plane(batch,e,0,e.length*.21,y,y+.028,.018,grey);plane(batch,e,e.length*.28,e.length*a,y,y+.028,.018,grey)}
    else plane(batch,e,0,e.length*a,y,y+.028,.018,grey)
   }
   band(e,h-.07,h+.11,steel);
   if(e.length<20)for(let x of [.16,e.length-.16])box(e,x-.14,x+.14,.18,h,.115,wood)
  }
  box(F[0],0,F[0].length,.01,.066,5.2,grey)
 }
 if(i===47){
  for(let e of F){
   band(e,3.36,3.53,wood);band(e,h-.26,h-.071,p);
   for(let x of [.105,e.length-.105])box(e,x-.082,x+.082,.28,h,.092,p)
  }
  for(let t of [6,8]){
   let e=F[t],axes=t===6?[.594]:[.256,.533,.799];
   for(let u of axes)win(e,e.length*u,h+.76,1.03,1.21,{panes:2});
  }

  for(let x of [6,15.5,26.7,39]){
   box(F[7],x,x+.59,h+3.53,h+5.06,-10.27,C('#895747'),-10.96);
   box(F[7],x-.07,x+.66,h+5.04,h+5.2,-10.21,iron,-11.02)
  }
 }
 if(i===66||m.gable3){
  F.forEach((e,t)=>{
   for(let [y,z,d,c] of [[4.79,4.91,.146,p],[4.91,5.03,.202,w],[5.03,5.11,.238,grey],[h-.62,h-.5,.089,w],[h-.5,h-.19,.193,p],[h-.19,h-.07,.32,w],[h-.07,h,.357,iron]])band(e,y,z,c,d);
   for(let y=1.15;y<4.78;y+=.398){
    for(let x=0;x<e.length-.18;x+=.28) {
     const g=m.edgeFaces[t];
     if(g.windows[0].some(u=>y>1.82&&y<3.89&&Math.abs(u*e.length-x-.14)<.82)||g.entries?.some(q=>y<3.42&&Math.abs(q.at*e.length-x-.14)<.91))continue;
     plane(batch,e,x,Math.min(x+.28,e.length),y,y+.022,.024,wood)
    }
   }
   each(t,(e,x,y,v,H,j)=>{
    if(j===1){
     box(e,x-v-.152,x+v+.152,y+H,y+H+.165,.106,w);
     for(let a of [x-v-.145,x+v])box(e,a,a+.148,y,y+H,.116,w)
    }
    box(e,x-v-.113,x+v+.113,y-.112,y,.139,j===2?grey:p)
   });
  });
  if(m.gable3){
   let e=F[m.gable3],x=e.length*.5;
   for(let a=.02;a<e.length-.09;a+=.176){
    const z=2.68*(1-Math.abs(a+.088-x)/x);
    box(e,a,a+.173,h,h+z,.049,C(['#716258','#84756b','#69594c','#706255'][Math.floor(a/.176)%4]))
   }
   win(e,x,h+.453,1.04,1.23,{panes:2},wood,.101);
   if(m.gable3===3){
    let f=F[2],u=f.length*.73;
    box(f,u-1.54,u+1.56,3.54,3.696,2.31,iron);
    for(let a of [u-1.46,u+1.47])box(f,a-.04,a+.04,.06,3.58,2.26,steel,2.173);
    box(f,u-1.49,u+1.5,.02,.775,1.28,grey);
    fence(f,u-1.42,u-.81,.78,1.242,.98,steel);fence(f,u+.81,u+1.47,.78,1.242,.98,steel);
    
   }
  }
  if(i===66){
   let e=F[2];for(let u of [.239,.76]){
    let x=e.length*u;box(e,x-.974,x+.974,8.82,8.958,1.07,wood);
    box(e,x-.581,x+.58,8.96,9.3,.069,glass);
    fence(e,x-.925,x+.925,8.957,1.02,.912,iron);
    for(let a of [x-.929,x+.931])for(let y of [9.07,9.87])box(e,a-.027,a+.027,y,y+.054,1.065,iron)
   }
  }
 }
 if(i===79){
  let f=F[1],x=f.length/2,c=C('#305947');
  box(f,-.12,f.length+.12,3.17,4.33,.481,c);
  siteSign(group,f,x,3.755,.504,'К А Ф Е',f.length-.33,.878,'#ded4ab','#584432');
  box(f,-.133,f.length+.119,2.84,2.95,1.01,c);
  box(f,-.086,f.length*.62,.08,.368,.104,c);box(f,f.length*.887,f.length+.08,.08,.368,.104,c);
  for(let u of [.09,f.length-.09])box(f,u-.058,u+.058,.145,3.26,.145,c);
  box(F[2],.061,9.11,.012,.079,11.94,grey)
 }
 if(i===83||m.end3){
  F.forEach((e,t)=>{
   band(e,h-.273,h-.187,p,.185);band(e,h-.187,h-.043,w,.309);band(e,h-.048,h+.018,grey,.337);
   const door=m.edgeFaces[t].entries?.[0],x=door?.at*e.length;
   const baseStrip=(a,b)=>{
    box(e,a,b,.873,.968,.082,p);
    for(let y of [.27,.558,.827])plane(batch,e,a,b,y,y+.018,.016,steel);
   };
   if(door){baseStrip(0,x-door.width*.5-.085);baseStrip(x+door.width*.5+.085,e.length)}
   else baseStrip(0,e.length);
   if(!m.end3){
    band(e,h-.819,h-.766,p);
    for(let x=.24;x<e.length-.17;x+=.66)box(e,x-.063,x+.063,h-.743,h-.318,.083,w)
   }

   each(t,(e,x,y,v,H,j)=>{
    box(e,x-v-.099,x+v+.099,y-.125,y,.144,p);
    if(!j){
     for(let u=x-v+.06;u<x+v;u+=.178)box(e,u-.014,u+.014,y,y+H,.155,steel,.129);
     for(let z of [y+.251,y+H-.23])box(e,x-v,x+v,z,z+.027,.166,steel,.134)
    }
   })
  });
  if(m.end3){
   const f=F[m.end3],x=f.length*.5;
   for(let t of [m.end3,0,2]){
    const e=F[t];band(e,4.24,4.43,p,.128);band(e,4.43,4.58,grey,.232);
    for(let x=.18;x<e.length;x+=.433)box(e,x-.057,x+.057,4.08,4.35,.162,w);
   }
   for(let u of [x-1.68,x+1.68]){
    box(f,u-.187,u+.187,4.56,h-.21,.13,w);
    for(let y=4.89;y<h-.23;y+=.311)box(f,u-.197,u+.197,y,y+.023,.151,p)
   }
   if(m.end3===3)box(f,x+.97,x+2.46,2.597,2.74,.91,iron);
  }else{
   const f=F[2],x=f.length*.5;
   win(f,x,4.86,1.31,2.55,{panes:2});
   for(let u of [x-1.032,x+1.032])box(f,u-.123,u+.123,.095,2.73,.233,w);
   box(f,x-1.16,x+1.16,2.596,3.596,.204,w);box(f,x-1.493,x+1.493,3.549,3.713,.85,grey);
   box(f,x-1.31,x+1.31,.012,.164,2.13,p);
   box(f,x-1.31,x+1.31,.01,.083,8.65,grey,2.13);
   for(let u of [x-1.37,x+1.37])box(f,u-.077,u+.077,.028,.176,8.66,w,2.12)
  }
 }
 if(i===94){
  for(let t of [0,3,2,1]){
   let e=F[t],x=e.length*.5;
   band(e,h-.187,h-.013,wood);
   let u=t===3?x+.77:x;
   win(e,u,h+.85,2.76,.324,{arch:true},p);
   if(t===0){
    box(e,x-2.75,x+2.75,h-.907,h-.293,.222,C('#c8a957'));
    let q=e.length*.19;box(e,q-1.22,q+1.22,2.61,2.744,.918,iron)
   }
   if(t===3){
    let q=x-2.12;
    doorAt(batch,e,q,h+.137,1.26,2.06,.062,wood,iron);
    box(e,q-.942,q+1.02,h+.031,h+.138,1.297,iron);
    fence(e,q-.883,q+.987,h+.126,1.238,.945,iron);
    for(let j=0;j<34;j++){
     let a=q-.998-j*.16,y=(h+.134)*(1-(j+1)/34);
     box(e,a-.171,a+.023,y-.051,y+.026,1.263,iron,.23);
     if(j%3===0)box(e,a-.043,a+.018,y,y+.892,1.24,steel,1.186)
    }
    for(let d of [.23,1.239])for(let y of [-.13,.908]){
     let u=q-.932;
     batch.quad(e.point(u,h+y,d),e.point(u-5.49,y,d),e.point(u-5.49,y+.121,d),e.point(u,h+y+.121,d),iron)
    }
   }
  }
 }
}

function eastTrim(batch,f,face,m,key,i){
  const L=f.length,H=m.eave,at=f.point;
  const solid=(a,b,lo,hi,d,e,tone)=>block(batch,f,a,b,lo,hi,d,e,color(tone));
  const post=(x,lo,hi,d,w,tone)=>solid(x-w/2,x+w/2,lo,hi,d-w/2,d+w/2,tone);
  if(face.eastShopDetail)return face.eastShopDetail({batch,f,face,m,key,i,solid,post});
  if(m.rows>=4&&m.roofForm==='hip'){
    // Low snow rail set back from the drip edge, including the short ends.
    for(const y of [H+.22,H+.5])solid(0,L,y,y+.028,-.19,-.16,'#574e44');
    const count=Math.ceil(L/2.8);
    for(let j=0;j<=count;j++)post(.17+(L-.34)*j/count,H,H+.52,-.17,.034,'#635e53');
  }
  if(m.rows>=4&&!face.survey?.ownTrim){
    for(let x=1.98;x<L-1.2;x+=5.72){
      if(face.entries.some(e=>Math.abs(e.at*L-x)<1.5)||face.awnings)continue;
      solid(x-.31,x+.31,.25,.5,.006,.039,'#554f47');
      for(const h of [.32,.405])solid(x-.32,x+.32,h,h+.014,.042,.058,'#a69e8f');
    }
    if(face.servicePipe)for(const e of face.entries){
      const x=e.at*L;
      solid(x-.75,x+.75,2.54,2.75,.04,.34,'#625e55');
      solid(x-.22,x+.22,2.58,2.68,.35,.37,'#e7d5a8');
      solid(x+.78,x+1.11,1.41,1.68,.026,.077,'#2a5060');
      post(x+1.34,.64,face.servicePipe+.023,.107,.048,'#9e894e');
    }
  }
  for(const [a,b,tone,reach] of face.awnings||[]){
    const l=a*L,r=b*L;
    solid(l,r,2.84,2.94,0,reach,'#d4cfc2');
    solid(l,r,2.82,3.34,reach-.063,reach+.022,tone);
    batch.quad(at(l,3.38),at(r,3.38),at(r,3.32,reach),at(l,3.32,reach),color(tone));
    for(const x of [l+.093,r-.093]){
      solid(x-.035,x+.035,2.86,3.33,0,reach,tone);
      if(reach>1.5)post(x,-.35,2.88,reach-.15,.092,tone);
    }
  }
  if(key==='Ч2'&&i===0){
    solid(L*.17,L*.89,H-.2,H+1.06,-13,-6,'#80766a');
    solid(L*.16,L*.90,H+1.04,H+1.17,-13.15,-5.91,'#5c5753');
  }
  if(key==='Ч21'&&i===6){
    const x=face.entries[0].at*L;
    const wing=5.4;
    for(const side of [-1,1]){
      const u=x+side*wing;
      post(u,-.74,3.67,2.94,.32,'#d5cdba');
      solid(u-.17,u+.17,-.48,3.71,.14,.49,'#ded8c8');
      batch.quad(at(u,3.61,0),at(u,3.61,3.44),at(x,4.61,3.44),at(x,4.61,0),color('#777467'));
      batch.face(at(u,3.61,3.44),at(x,4.61,3.44),at(x,3.61,3.44),color('#d7d1bd'));
    }
    solid(x-wing-.1,x+wing+.1,3.42,3.63,0,3.45,'#898176');
    solid(x-7,x+7,H-.1,H+1.05,-20,-8,'#b0a287');
  }
  if(key==='Ч17Б'&&i===5||key==='Ч23'&&i===6){
    const x=face.entries[0].at*L;
    solid(x-2.33,x+2.33,3.16,3.42,0,1.98,'#ab3126');
    for(const dx of [-2.04,2.04])post(x+dx,-.44,3.28,1.78,.087,'#606265');
    for(let u=.22;u<L;u+=3.84)post(u,.2,H,.048,.043,'#6e716b');
  }
}
