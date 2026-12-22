import * as THREE from 'three';
import { block, doorAt, hippedRoof, plane, stairs, wallFrame, windowAt } from './architecture.js';
import { schoolDoorHardware } from './education_faces.js';
import { frame, yardGate } from './lyamino.js';
import { beam, chimney, disc, pipe, platform, railing, shell, truss } from './plant.js';
import { stairFlight, verticalLadder } from './plant_bf.js';
import { hallDetails, wallCladding, wallText } from './plant_halls.js';
import { road, worksMaterial } from './works.js';
import { civicLayout as layout } from './hospital.js';
import { reviewedBuildingIds } from './reviewed_houses.js';

const sites = [layout.hospital, layout.boiler];
export const civicReplacements = new Set(sites.flatMap(site => [
  ...site.buildings.flatMap(spec => spec.osm ? [spec.osm] : []), ...(site.extraReplacements ?? []),
]));
// Trees are cleared from yards, drives and a 1.2 m strip around every rebuilt wall; `clearTrees` lists single
// trees ([x, z, half-size]) that stand on a drive or hide a landmark seen on the 2013 panoramas.
const grow = (ring, d) => {
  const x = ring.reduce((sum, p) => sum + p[0], 0) / ring.length, z = ring.reduce((sum, p) => sum + p[1], 0) / ring.length;
  return ring.map(([px, pz]) => {
    const k = d / Math.max(1, Math.hypot(px - x, pz - z));
    return [px + (px - x) * k, pz + (pz - z) * k];
  });
};
export const civicTrees = sites.flatMap(site => site.trees ?? []);
export const civicClearings = sites.flatMap(site => [
  ...site.clearings, ...site.buildings.map(spec => grow(spec.outline, 1.2)),
  ...(site.clearTrees ?? []).map(([x, z, r = 1.6]) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]),
]);

const color = value => new THREE.Color(value);
const { degToRad, radToDeg, lerp } = THREE.MathUtils;
const bearing = (a, b) => radToDeg(Math.atan2(b[0] - a[0], a[1] - b[1]));
const xz = ([x, , z]) => [x, z];
const steel = color('#535a56');
const iron = color('#292b2b');
const blue = color('#2e8fb5');
const rust = color('#674938');
const concrete = color('#9b9991');
const asphalt = color('#82817b');
const sidewalk = color('#a3a094');
const white = color('#e5e6dc');
const glass = ['#52616a', '#647479', '#46535a', '#72818a'].map(color);
const profiles = {
  hospital: { step: 3.2, width: 1.40, height: 1.70, sill: 1.15, material: 'plaster' },
  brickClinic: { step: 3.65, width: 1.38, height: 1.80, sill: 1.13, material: 'brick' },
  brickLow: { step: 3.15, width: 1.22, height: 1.85, sill: 1.3, material: 'brick', window: 'arch' },
  service: { step: 4.35, width: 1.25, height: 0.97, sill: 1.45, material: 'plaster' },
  gatehouse: { material: 'silicate' },
  boiler: { step: 6.55, width: 2.52, height: 1.78, sill: 1.05, material: 'brick', window: 'steel' },
  workshop: { step: 4.65, width: 1.94, height: 1.46, sill: 1.05, material: 'brick', window: 'steel' },
  sheet: { material: 'sheet' },
  shop: { material: 'sheet' },
  school: { step: 3.42, width: 1.76, height: 1.84, sill: 1.04, material: 'silicate' },
  preschool: { step: 2.95, width: 1.67, height: 1.60, sill: 1.07, material: 'brick' },
  offices: { step: 2.75, width: 1.45, height: 1.58, sill: 0.94, material: 'plaster' },
  modern: { step: 3.35, width: 1.63, height: 1.77, sill: 1.02, material: 'panel' },
};

function sign(batch, wall, u, high, depth, width, height, lines, fill, ink = white) {
  plane(batch, wall, u - width / 2, u + width / 2, high - height, high, depth, fill);
  const row = height / lines.length;
  lines.forEach((text, i) => {
    const unit = Math.min(row * 0.67 / 7, width * 0.91 / (text.length * 6 - 1));
    const y = high - row * (i + 0.5) - unit * 3.5;
    wallText(batch, (s, h) => wall.point(u - s, y + h, depth + 0.012), text, unit, ink);
  });
}

function windowsFor(spec, profile, length) {
  if (!profile.step || length < 2.8) return [];
  const count = Math.max(1, Math.round((length - 0.55) / profile.step));
  const spacing = (length - (count - 1) * profile.step) / 2;
  const pitch = (spec.eave - 0.25) / spec.floors;
  return Array.from({ length: spec.floors }, (_, row) => Array.from({ length: count }, (_, i) =>
    [(spacing + i * profile.step) / length, profile.sill + row * pitch, profile.width, profile.height, profile.window],
  )).flat();
}

function window(batch, near, wall, u, y, w, h, type, tint, trim) {
  const industrial = type === 'steel' || type === 'board', boarded = type === 'board';
  const framePaint = industrial ? color('#68685d') : trim;
  const pane = boarded ? color('#77736b') : tint;
  const left = u - w / 2, right = u + w / 2;
  if (type === 'round') {
    const centre = wall.point(u, y + h / 2, .050);
    for (let i=0;i<18;i++) {
      const rim=(n,r,d)=>wall.point(u+w*r*Math.cos(n*Math.PI/9),y+h*(.5+r*Math.sin(n*Math.PI/9)),d);
      batch.face(centre,rim(i,.50,.050),rim(i+1,.50,.050),trim);
      batch.face(wall.point(u,y+h/2,.059),rim(i,.40,.059),rim(i+1,.40,.059),pane);
    }
    return;
  }
  if (type === 'loggia') {
    plane(batch, wall, left, right, y, y + h, .053, color('#6c665c'));
    const plaster=color('#a39c8d');
    block(batch, wall, left-.09, right+.09, y-.09, y+.08, 0, .35, plaster);
    block(batch, wall, left-.10, left+.11, y, y+h, 0, .29, plaster);
    block(batch, wall, right-.09, right+.11, y, y+h, 0, .29, plaster);
    windowAt(near,wall,u+w*.14,y+.62,w*.48,h-.77,.070,trim,tint);
    for (const s of [left+.18,u,right-.18]) {
      beam(near,wall.point(s,y+.08,.30),wall.point(s,y+.71,.30),.035,.036,trim);
    }
    for (const dy of [.13,.68]) beam(near,wall.point(left,y+dy,.31),wall.point(right,y+dy,.31),.034,.039,trim);
    return;
  }
  plane(batch, wall, left - 0.085, right + 0.085, y - 0.095, y + h + 0.06, 0.039, framePaint);
  plane(batch, wall, left, right, y, y + h, 0.056, pane);
  if (type === 'door') {
    doorAt(near, wall, u, y, w, h, 0.045, framePaint, color('#6c7b7b'));
    return;
  }
  windowAt(near, wall, u, y, w, h, 0.039, framePaint, pane,
    { tall: industrial, arch: type === 'arch', panes: type === 'triple' ? 3 : 2 });
  if (type === 'grid') {
    beam(near,wall.point(left,y+h*.71,.096),wall.point(right,y+h*.71,.096),.046,.047,framePaint);
    if (w>3.0) {
      for (const f of [-.33,-.165,.165,.33]) {
        const s=u+w*f;
        beam(near,wall.point(s,y,.096),wall.point(s,y+h,.096),.043,.043,framePaint);
      }
    }
  }
  if (type === 'grill') {
    for (let d = left + 0.15; d < right; d += 0.19) {
      beam(near, wall.point(d, y, 0.16), wall.point(d, y + h, 0.16), 0.027, 0.030, iron);
    }
    beam(near, wall.point(left, y + h * 0.46, 0.16), wall.point(right, y + h * 0.46, 0.16), 0.028, 0.03, iron);
  }
}

function entryPortal(batch, details, wall, grade, spec, at) {
  const { width, height, depth, post, fascia, paint, lining, text } = spec;
  const u = at * wall.length, a = u - width / 2, b = u + width / 2;
  const high = grade + height, low = high - fascia;
  const finish = color(paint), inside = color(lining);
  block(batch, wall, a, b, low, high, -.03, depth, concrete);
  plane(batch, wall, a, b, low, high, depth + .012, finish);
  for (const [left, right] of [[a, a + post], [b - post, b]]) {
    block(batch, wall, left, right, grade - .12, low, -.02, depth, inside);
    plane(batch, wall, left, right, grade - .06, low, depth + .013, finish);
    plane(batch, wall, left, right, grade, grade + .53, depth + .019, color('#a8bdcb'));
  }
  details.add(wall.point(u, high, depth), near =>
    sign(near, wall, u, high - .055, depth + .022, width - post * 2, fascia - .10, [text], finish));
}

function entry(batch, near, wall, base, at, spec) {
  const u = wall.length * spec.at;
  const a = u - spec.width / 2, b = u + spec.width / 2;
  const grade = at(...xz(wall.point(u, 0, 0.35))) - base;
  const stepRise = spec.steps ? spec.steps * 0.16 : (spec.threshold ?? 0.06);
  const bottom = grade + stepRise;
  const finish = spec.solid ? color(spec.solid) : color('#aeb8ad');
  if (spec.solid) {
    const jamb = spec.framePaint ? .26 : .11;
    block(batch, wall, a - jamb, b + jamb, bottom - 0.04, bottom + spec.height + jamb, -0.045, 0.056,
      spec.framePaint ? color(spec.framePaint) : iron);
    plane(batch, wall, a, b, bottom, bottom + spec.height, 0.071, finish);
    beam(near, wall.point(b - 0.23, bottom + 0.93, 0.13), wall.point(b - 0.14, bottom + 0.93, 0.13), 0.045, 0.035, iron);
  } else {
    doorAt(batch, wall, u, bottom, spec.width, spec.height, 0.032, white, finish);
  }
  if (spec.porch) {
    const { width, depth, offset = 0, split = 0, railPaint, sideSteps } = spec.porch;
    const centre = u + offset, left = centre - width / 2, right = centre + width / 2;
    const landing = { point: (s, y, d) => wall.point(s, y + grade, d) };
    block(batch, wall, left, right, grade - .23, bottom, 0, depth, concrete);
    if (sideSteps) {
      const { side, parapet } = sideSteps;
      const rim = color(parapet), edge = side < 0 ? left : right, end = edge + side * .33 * spec.steps;
      const top = stepRise + .71, outer = depth - .20;
      const flight = { point: (s, y, d) => landing.point(edge + side * d, y, s) };
      stairs(batch, flight, 0, outer, stepRise, 0, spec.steps, concrete);
      block(batch, landing, left, right, -.23, top, outer, depth, rim);
      for (const d of [outer,depth]) {
        batch.quad(landing.point(edge,-.23,d),landing.point(end,-.23,d),
          landing.point(end,.43,d),landing.point(edge,top,d),rim);
      }
      batch.quad(landing.point(edge,top,outer),landing.point(end,.43,outer),
        landing.point(end,.43,depth),landing.point(edge,top,depth),rim);
      batch.quad(landing.point(end,-.23,outer),landing.point(end,-.23,depth),
        landing.point(end,.43,depth),landing.point(end,.43,outer),rim);
    } else if (split) {
      const innerLeft = centre - split / 2, innerRight = centre + split / 2;
      const end = depth + .33 * spec.steps;
      stairs(batch, landing, left, innerLeft, stepRise, depth, spec.steps, white);
      stairs(batch, landing, innerRight, right, stepRise, depth, spec.steps, white);
      const rail = color(railPaint);
      for (const s of [left + .08, right - .08]) {
        railing(batch, [landing.point(s, stepRise, .20), landing.point(s, stepRise, depth),
          landing.point(s, .10, end - .11)], rail);
        for (let n=1;n<=7;n++) {
          const t=n/8, y=lerp(stepRise,.10,t), d=lerp(depth,end-.11,t);
          beam(batch,landing.point(s,y+.12,d),landing.point(s,y+1.03,d),.030,.030,rail);
        }
      }
      railing(batch, [landing.point(innerLeft, stepRise, depth), landing.point(innerRight, stepRise, depth)], rail);
      for (let n=1;n<=8;n++) {
        const s=lerp(innerLeft,innerRight,n/9);
        const paint=color(['#558781','#b39a4b','#52718b'][n%3]);
        beam(batch,landing.point(s,stepRise+.12,depth),landing.point(s,stepRise+1.04,depth),.031,.031,paint);
      }
      block(batch, landing, innerLeft, innerRight, -.10, .26, depth + .11, end - .08, color('#628a48'));
      block(batch, landing, innerLeft + .09, innerRight - .09, .255, .31, depth + .20, end - .17, color('#445c37'));
    } else if (spec.steps) {
      stairs(batch, landing, left, right, stepRise, depth, spec.steps, concrete);
      if (railPaint) {
        const rail=color(railPaint), end=depth+.33*spec.steps;
        for (const s of [left+.10,right-.10]) {
          railing(batch,[landing.point(s,stepRise,.17),landing.point(s,stepRise,depth),
            landing.point(s,.08,end-.08)],rail);
        }
      }
      if (spec.porch.ramp) {
        const { length, width:track, side }=spec.porch.ramp;
        const start=side<0 ? left : right, end=start+side*length;
        const near=depth-track-.12, far=depth-.12;
        const p=(s,h,d)=>landing.point(s,h,d);
        batch.quad(p(start,stepRise,near),p(start,stepRise,far),p(end,.035,far),p(end,.035,near),concrete);
        for (const d of [near,far]) {
          batch.quad(p(start,0,d),p(start,stepRise,d),p(end,.035,d),p(end,0,d),concrete);
          railing(batch,[p(start,stepRise,d),p(end,.035,d)],color(railPaint));
        }
      }
    }
  } else if (spec.steps && !spec.sharedLanding) {
    block(batch, wall, a - 0.58, b + 0.58, grade - 0.25, bottom, 0, 0.66, concrete);
    const landing = { point: (s, y, d) => wall.point(s, y + grade, d) };
    stairs(batch, landing, a - 0.58, b + 0.58, stepRise, 0.66, spec.steps, concrete);
  }
  if (spec.canopy) {
    const [width, depth, clearance] = spec.canopy, y = grade + clearance;
    block(batch, wall, u - width / 2, u + width / 2, y, y + 0.29, -0.05, depth, concrete);
    const support = spec.driveThrough ? color('#aebcaa') : color('#b5b8ad');
    if (spec.gable) {
      // Small pitched roof over a porch (north entrance of the red-brick corps, GSV wW6 2013).
      const top = y + 0.29, rise = Math.min(1.1, width * 0.3), a0 = u - width / 2 - 0.12, b0 = u + width / 2 + 0.12;
      const P = (s, h, d) => wall.point(s, h, d), paint = color(spec.gable);
      batch.quad(P(a0, top, 0), P(a0, top, depth + 0.1), P(u, top + rise, depth + 0.1), P(u, top + rise, 0), paint);
      batch.quad(P(b0, top, depth + 0.1), P(b0, top, 0), P(u, top + rise, 0), P(u, top + rise, depth + 0.1), paint);
      batch.face(P(a0 + 0.12, top, depth), P(b0 - 0.12, top, depth), P(u, top + rise - 0.1, depth), white);
    }
    for (const q of spec.driveThrough ? [0.45, depth - 0.35] : [depth - 0.33]) {
      for (const s of [u - width / 2 + 0.38, u + width / 2 - 0.38]) {
        const top = wall.point(s, y, q), foot = [top[0], at(...xz(top)) - 0.07, top[2]];
        beam(batch, foot, top, 0.39, 0.42, support);
      }
    }
  }
  if (spec.archCanopy) {
    const [width,depth,y,rise,hex]=spec.archCanopy, paint=color(hex);
    const p=(i,d)=>{const t=i/6-1;return wall.point(u+width*t*.5,grade+y+rise*(1-t*t),d);};
    for (let i=0;i<12;i++) {
      batch.quad(p(i,-.04),p(i,depth),p(i+1,depth),p(i+1,-.04),paint);
      beam(batch,p(i,depth),p(i+1,depth),.052,.046,steel);
      beam(batch,p(i,depth),p(i,-.04),.036,.033,steel);
    }
    const left=wall.point(u-width*.5,grade+y-.16,depth),right=wall.point(u+width*.5,grade+y-.16,depth);
    beam(batch,left,right,.063,.074,steel);
    for (const [i,s] of [[0,-1],[12,1]]) {
      beam(batch,wall.point(u+s*(width*.5-.29),grade,depth-.17),
        wall.point(u+s*(width*.5-.29),grade+y,depth-.17),.095,.095,steel);
      beam(batch,p(i,depth),p(i,-.04),.048,.055,steel);
    }
    if (spec.canopyFlag) {
      const top=grade+y+rise, d=depth-.275;
      beam(batch,wall.point(u,top,d),wall.point(u,top+1.52,d),.037,.036,steel);
      for (const [i,paint] of ['#ad534c','#5072a0','#e9e5d9'].entries()) {
        const h=top+.91+i*.186;
        batch.quad(wall.point(u,h,d),wall.point(u-.94,h+.08,d+.04),
          wall.point(u-.94,h+.265,d+.04),wall.point(u,h+.185,d),color(paint));
      }
    }
  }
  if (spec.sign) {
    const width = Math.max(0.62, Math.max(...spec.sign.map(s => s.length)) * 0.092 + 0.15);
    const centre = spec.sign.length > 1 ? Math.max(width / 2 + 0.08, a - width / 2 - 0.19) : u;
    const top = spec.sign.length > 1 ? bottom + 2.16 : bottom + spec.height + 0.40;
    sign(near, wall, centre, top, 0.12, width, 0.235 * spec.sign.length, spec.sign, color('#733f43'));
  }
}

// Shop fronts by GSV 2013 (hCSn 355, Kvth 345): the green "Фасоль" pavilion and the lower car-parts kiosk east of it.
function shopFace(near, wall, kind, eave) {
  const length = wall.length;
  if (kind === 'auto') {
    plane(near, wall, 0.15, length - 0.15, eave - 0.98, eave - 0.12, 0.07, color('#d8d2bd'));
    plane(near, wall, 0.15, length - 0.15, eave - 1.06, eave - 0.98, 0.075, color('#4f86b8'));
    sign(near, wall, length * 0.38, eave - 0.24, 0.08, length * 0.6, 0.5, ['АВТОЗАПЧАСТИ'], color('#d8d2bd'), color('#6a3f7e'));
    plane(near, wall, length * 0.73, length * 0.92, eave - 0.9, eave - 0.2, 0.085, color('#8fb2cc'));
    plane(near, wall, length * 0.76, length * 0.89, eave - 0.72, eave - 0.48, 0.095, color('#3e4c5c'));
    return;
  }
  const top = eave - 0.04, white = color('#f0eee6'), banner = color('#f4f1e7');
  plane(near, wall, 0, length, top - 0.94, top, 0.04, white);
  plane(near, wall, 0, length, top - 0.99, top - 0.94, 0.049, color('#c2463a'));
  sign(near, wall, length * 0.36, top - 0.14, 0.052, 4.9, 0.66, ['ФАСОЛЬ'], white, color('#c8342b'));
  sign(near, wall, length * 0.8, top - 0.3, 0.052, 7.6, 0.4, ['МАГАЗИН ПРОДУКТОВ'], white, color('#2f8a3c'));
  const logo = length * 0.36 + 2.75;
  plane(near, wall, logo, logo + 0.62, top - 0.78, top - 0.2, 0.062, color('#5aa83c'));
  plane(near, wall, logo + 0.1, logo + 0.52, top - 0.66, top - 0.42, 0.07, white);
  // The picture strip under the fascia: light boards with fruit and bakery photographs.
  const produce = ['#c9472f', '#e39b2d', '#7aa83a', '#d9c24c', '#a5552f', '#7d3f2c', '#f0d9a0'].map(color);
  for (let i = 0, left = 0.25; left + 2.25 < length; i++, left += 2.42) {
    plane(near, wall, left, left + 2.3, top - 2.5, top - 1.1, 0.052, banner);
    for (let k = 0; k < 6; k++) {
      const c0 = left + 0.22 + (k % 3) * 0.66, low = k < 3 ? top - 2.32 : top - 1.82;
      plane(near, wall, c0, c0 + 0.52, low + (k % 2) * 0.08, low + 0.4 + (k % 2) * 0.08, 0.06,
        produce[(i * 6 + k) % produce.length]);
    }
  }
}

function panoramicWing(batch, details, wall, at, spec, base) {
  const [span, depth, height] = spec.size;
  const width = Math.min(span, wall.length - 0.22);
  const u = width / 2, centre = wall.length * spec.at;
  const arch = t => depth - 0.8 * t * t;
  const P = (t,y) => wall.point(centre + t*u,y,arch(t));
  const fill = color(spec.color), plinth = color('#688aa3'), mullion = color('#c7c7b9');
  const grade = at(...xz(P(0,0))) - base;
  const bottom = grade + .59, ceiling = grade + height;
  const panels = 16;
  for (let i=0;i<panels;i++) {
    const a=i*2/panels-1,b=(i+1)*2/panels-1;
    batch.quad(P(a,bottom),P(b,bottom),P(b,ceiling),P(a,ceiling),glass[i%glass.length]);
    batch.quad(P(a,grade-.12),P(b,grade-.12),P(b,bottom),P(a,bottom),plinth);
    batch.quad(P(a,ceiling-.12),P(b,ceiling-.12),P(b,ceiling+.57),P(a,ceiling+.57),fill);
    batch.quad(P(a,ceiling+.57),P(b,ceiling+.57),wall.point(centre+b*u,ceiling+.57),
      wall.point(centre+a*u,ceiling+.57),fill);
    beam(batch,P(a,bottom),P(a,ceiling),.061,.073,mullion);
    beam(batch,P(a,bottom+1.19),P(b,bottom+1.19),.051,.071,mullion);
  }
  for (const t of [-1,1]) {
    batch.quad(P(t,grade-.13),wall.point(centre+t*u,grade-.13),
      wall.point(centre+t*u,ceiling+.57),P(t,ceiling+.57),plinth);
  }
  const entrance = { point:(s,h,d=0) => wall.point(centre+s,grade+h,depth+d) };
  stairs(batch,entrance,-Math.min(3.9,u*.6),Math.min(3.9,u*.6),.62,0,4,concrete);
  details.add(P(0,ceiling),near => {
    doorAt(near,entrance,0,.62,3.45,2.55,.042,mullion,glass[0]);
    const unit=Math.min(.073,width*.50/(spec.sign.length*6));
    wallText(near,(s,h)=>wall.point(centre-s,ceiling+.016+h,arch(s/u)+.045),spec.sign,unit,color('#83aed1'));
  });
}

function roofSection(batch, polygon, outline, base, rise, paint, form, wall) {
  if (form === 'barrel' && outline.length === 4) {
    const [a, b, c, d] = outline;
    const across = (p, q, t) => [
      lerp(p[0], q[0], t), base + rise * Math.sin(t * Math.PI), lerp(p[1], q[1], t),
    ];
    const count = 12;
    for (let i = 0; i < count; i++) {
      const t = i / count, next = (i + 1) / count;
      const ends = [across(a, b, t), across(a, b, next), across(d, c, next), across(d, c, t)];
      batch.quad(...ends, paint);
      for (const [u, v] of [[ends[0], ends[1]], [ends[2], ends[3]]]) {
        batch.quad([u[0], base, u[2]], [v[0], base, v[2]], v, u, wall);
      }
    }
    return;
  }
  if (form === 'dome') {
    const centre = [outline.reduce((sum,p) => sum + p[0], 0) / outline.length,
      outline.reduce((sum,p) => sum + p[1], 0) / outline.length];
    let ring = outline.map(([x,z]) => [x,base,z]);
    for (let level = 1; level <= 6; level++) {
      const angle = level * Math.PI * 0.46 / 6;
      const next = outline.map(([x,z]) =>
        [lerp(centre[0],x,Math.cos(angle)),base+rise*Math.sin(angle),lerp(centre[1],z,Math.cos(angle))]);
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        batch.quad(ring[i], ring[j], next[j], next[i], paint);
      }
      ring = next;
    }
    polygon(batch,[ring.map(xz)],ring[0][1],paint);
    return;
  }
  hippedRoof(batch,polygon,outline,base,rise,paint,form,wall);
}

function roofDormer(batch, wall, centre, y, width, height, depth, wallPaint, roofPaint) {
  const n = 12, step = Math.PI / n;
  const P = (i, d = 0) => wall.point(centre + Math.cos(i*step) * width/2,
    y + Math.sin(i*step) * height, depth + d);
  const bottom = wall.point(centre, y, depth);
  for (let i = 0; i < n; i++) {
    batch.face(bottom,P(i),P(i+1),wallPaint);
    batch.quad(P(i),P(i+1),P(i+1,-1.22),P(i,-1.22),roofPaint);
  }
  for (const [offset,tall] of [[-.217,.53],[0,.79],[.217,.53]]) {
    windowAt(batch,wall,centre+width*offset,y+.11,width*.177,height*tall,depth+.015,white,glass[2]);
  }
}

function externalStair(batch,wall,base,ground,[fraction,storey,direction,options = {}]) {
  const { halfLanding: side = 1.05, run = storey * 1.73, landingBack, paint }=options;
  const landing=wall.length*fraction, w=1.18, metal=paint ? color(paint) : steel;
  const low=landing+direction*(run+side), grade=ground(...xz(wall.point(low,0,.95)))-base;
  const P=(s,q,y)=>wall.point(s,y,q), count=16;
  if (landingBack !== undefined) {
    block(batch,wall,landing-side,landing+side,storey-.18,storey,landingBack,1.62,metal);
    const end=landing-direction*side;
    beam(batch,P(end,1.61,storey+.99),P(end,.12,storey+.99),.052,.052,metal);
  } else {
    beam(batch,P(landing-side,1.02,storey-.07),P(landing+side,1.02,storey-.07),w,.20,metal);
  }
  const start=landing+direction*side;
  for (let i=0;i<count;i++) {
    const a=lerp(start,low,i/count),b=lerp(start,low,(i+1)/count),h=lerp(storey,grade,(i+.5)/count);
    beam(batch,P(a,1.05,h),P(b,1.05,h),w,.087,metal);
  }
  for (const q of [.50,1.61]) {
    beam(batch,P(start,q,storey-.10),P(low,q,grade-.10),.085,.16,metal);
    beam(batch,P(start,q,storey+1.02),P(low,q,grade+1.02),.051,.052,metal);
    for (let i=0;i<=4;i++) {
      const s=lerp(start,low,i/4),h=lerp(storey,grade,i/4);
      beam(batch,P(s,q,h),P(s,q,h+1.04),.043,.043,metal);
    }
    if (landingBack === undefined || q===1.61) {
      beam(batch,P(landing-direction*side,q,storey+.99),P(start,q,storey+.99),.052,.052,metal);
    }
  }
  for (const s of [landing-side+.11,landing+side-.11]) {
    const foot=xz(P(s,1.55,0));
    beam(batch,[foot[0],ground(...foot),foot[1]],P(s,1.55,storey+.98),.105,.11,metal);
  }
}

function measuredRoof(batch, roof, level, wallPaint) {
  const p = ([x,z,y]) => [x,level+y,z], paints = new Map();
  for (const [hex,a,b,c] of roof.faces) {
    if (!paints.has(hex)) paints.set(hex,color(hex));
    batch.face(p(a),p(b),p(c),paints.get(hex));
  }
  const edgePaint=roof.sideColor ? color(roof.sideColor) : wallPaint;
  for (const [a,b,c,d] of roof.sides ?? []) batch.quad(p(a),p(b),p(c),p(d),edgePaint);
  for (const [paint,a,b] of roof.seams ?? []) {
    beam(batch,p([a[0],a[1],a[2]+.027]),p([b[0],b[1],b[2]+.027]),.092,.039,color(paint).multiplyScalar(.77));
  }
}

function facadeMark(batch, wall, [at,y,size,mode]) {
  const u=at*wall.length, r=size/2, paint=color(mode==='cross' ? '#ad5048' : '#9b6754');
  if (mode==='cross') {
    plane(batch,wall,u-r,u+r,y-r,y+r,.057,white);
    plane(batch,wall,u-r*.78,u+r*.78,y-r*.25,y+r*.25,.062,paint);
    plane(batch,wall,u-r*.25,u+r*.25,y-r*.78,y+r*.78,.065,paint);
    return;
  }
  const rim=[[u-r,y],[u,y+r],[u+r,y],[u,y-r]];
  for (const [i,[x,z]] of rim.entries()) {
    const [a,b]=rim[(i+1)%rim.length];
    beam(batch,wall.point(x,z,.067),wall.point(a,b,.067),.066,.074,paint);
  }
  plane(batch,wall,u-r*.19,u+r*.19,y-r*.06,y+r*.06,.068,paint);
  plane(batch,wall,u-r*.06,u+r*.06,y-r*.19,y+r*.19,.070,paint);
}

function building(batch, details, ground, polygon, collision, spec, school) {
  const { outline, roof, eave, style } = spec;
  const profile = spec.profile ? { ...profiles[style], ...spec.profile } : profiles[style];
  const levels = outline.map(p => ground(...p)).sort((a, b) => a - b);
  // `datum: 'high'` - the floor is level with the highest corner (street front of a pavilion on a slope).
  const base = spec.datumAt ? ground(...spec.datumAt)
    : spec.datum === 'high' ? levels.at(-1) : levels[Math.floor((levels.length - 1) * 0.45)];
  const wallPaint = color(spec.wall), roofPaint = color(roof.color);
  const plinth = color(spec.plinth ?? '#555750'), plinthHeight=spec.plinthHeight ?? .53;
  const trim = profile.window === 'steel' ? color('#828179') : white;
  const rings = [outline, ...(spec.holes ?? [])];
  collision.insert(rings);
  const walls = rings.flatMap(loop => loop.map((a,i)=>wallFrame(a,loop[(i+1)%loop.length],base)));
  for (const [i, wall] of walls.entries()) {
    const { length } = wall;
    if (length < 0.035) continue;
    const treatment = spec.facades?.[i] ?? {};
    const fill = treatment.paint ? color(treatment.paint) : wallPaint;
    const toe = u => ground(...xz(wall.point(u, 0))) - base;
    const a = toe(0), b = toe(length);
    const upper = spec.upper?.[1] ?? eave;
    const face=school ? (type,...args)=>school.surface(type,batch,...args) : (_,...args)=>batch.quad(...args);
    face('concrete',wall.point(0, a - 0.63), wall.point(length, b - 0.63),
      wall.point(length, b + plinthHeight), wall.point(0, a + plinthHeight), plinth,
      spec.cladding?.('concrete',0,length,a-.63,b+plinthHeight,b-.63,a+plinthHeight));
    face(profile.material,wall.point(0, a + plinthHeight), wall.point(length, b + plinthHeight),
      wall.point(length, upper), wall.point(0, upper), fill,
      spec.cladding?.(profile.material,0,length,a+plinthHeight,upper,b+plinthHeight));
    if (spec.upper) plane(batch, wall, 0, length, upper, eave, 0, color(spec.upper[0]));
    const margin = style === 'boiler' ? 0.20 : 0.11;
    block(batch, wall, 0, length, eave - margin, eave + 0.015, -0.05, 0.14, roofPaint);
    if (roof.overhang) {
      block(batch,wall,-.16,length+.16,eave-.15,eave+.03,-.04,roof.overhang,roofPaint);
    }
    if (roof.guard) {
      for (const h of [.22,.53]) {
        beam(batch,wall.point(0,eave+h,-.33),wall.point(length,eave+h,-.33),.030,.026,steel);
      }
      for (let t=.45;t<length;t+=1.82) {
        beam(batch,wall.point(t,eave-.02,-.33),wall.point(t,eave+.54,-.33),.030,.027,steel);
      }
    }
    if (roof.parapet) {
      block(batch,wall,0,length,eave,eave+roof.parapet,-.19,.06,wallPaint);
      block(batch,wall,0,length,eave+roof.parapet-.035,eave+roof.parapet+.015,-.24,.11,roofPaint);
    }
    for (const [y, h, tone] of spec.bands ?? []) plane(batch, wall, 0, length, y, y + h, 0.027, color(tone));
    for (const [left, right, lo, hi, tone] of treatment.panels ?? []) {
      plane(batch, wall, left * length, right * length, lo, hi, 0.036, color(tone));
    }
    for (const mark of treatment.marks ?? []) facadeMark(batch,wall,mark);
    const doors = (spec.entries ?? []).filter(door => door.edge === i && spec.panoramicWing?.edge !== i);
    for (const door of doors) {
      if(school){
        school.door(wall,door,ground,base);
        // Крыльцо должно участвовать в движении ещё до появления ближнего слоя.
        if(!door.sharedLanding&&!door.porch?.sideSteps)entry(batch,batch,wall,base,ground,door);
      }
      if (door.portal) entryPortal(batch, details, wall, toe(door.at * length), door.portal, door.at);
    }
    const allWindows = treatment.windows ?? windowsFor(spec, profile, length);
    if (treatment.externalStair) externalStair(batch,wall,base,ground,treatment.externalStair);
    for (const [f, y, w, h, d = .14] of treatment.dormers ?? []) {
      roofDormer(batch,wall,f*length,y,w,h,d,fill,roofPaint);
    }
    details.add(wall.point(length / 2, 0), near => {
      wallCladding(near, {
        detail: (_where, draw) => draw(near), material: profile.material, datum: 0,
        palette: { mortar: fill.clone().lerp(concrete, 0.48) }, spec: { masonry: profile.material !== 'plaster' },
      }, wall.point, 0.015, length - 0.015, Math.max(a, b) + plinthHeight + .01, upper - 0.13, fill, `${spec.id}:${i}`);
      for (const [index, [f, y, width, height, type]] of allWindows.entries()) {
        const u = f * length;
        if (type === 'round' || y + height > eave - 0.23 || doors.some(door =>
          y < door.height + 0.65 && Math.abs(door.at * length - u) < (door.width + width) / 2 + 0.24)) continue;
        window(near, near, wall, u, y, width, height, type, glass[(index + i) % glass.length], trim);
      }
      // Small fittings, lettering and stone lintels share the nearby facade mesh.
      // Signs in a gable stand proud of the roof overhang.
      for (const [f, y, w, h, lines, paint, ink] of treatment.signs ?? []) {
        sign(near, wall, f * length, y, y - h > eave - 0.3 ? 0.42 : 0.15, w, h, lines, color(paint), ink ? color(ink) : white);
      }
      if (treatment.banner) {
        const [f, y, w, h] = treatment.banner, u = f * length;
        plane(near, wall, u - w / 2, u + w / 2, y, y + h, 0.1, color('#d5dbd8'));
        plane(near, wall, u - w * 0.48, u + w * 0.48, y + h * 0.49, y + h * 0.57, 0.117, color('#6896a9'));
        near.face(wall.point(u - w * 0.48, y + h * 0.51, 0.125), wall.point(u + w * 0.48, y + h * 0.61, 0.125),
          wall.point(u + w * 0.48, y + h * 0.48, 0.125), color('#b7cdd4'));
      }
      for (const door of doors) {
        if(!school||door.sharedLanding||door.porch?.sideSteps)entry(near,near,wall,base,ground,door);
        if(school)schoolDoorHardware(near,wall,door,base,ground);
      }
    });
    // Major panes and door surrounds also read from outside the detail range.
    for (const [index, [f, y, w, h, type]] of allWindows.entries()) {
      const u = f * length;
      if (y + h > eave - 0.23 || doors.some(door =>
        y < door.height + 0.65 && Math.abs(door.at * length - u) < (door.width + w) / 2 + 0.24)) continue;
      if (type === 'round') {
        window(batch,batch,wall,u,y,w,h,type,glass[(index+i)%glass.length],trim);
        continue;
      }
      school?.panes(wall,u,y,w,h,type,Math.round(base*19)+index*37+i*7,style==='preschool');
      const pane=type === 'board' ? color('#77736b') : type === 'loggia' ? color('#6c665c') : glass[(index+i)%glass.length];
      plane(batch, wall, u - w / 2, u + w / 2, y, y + h, treatment.panels?.length ? 0.043 : 0.032,pane);
    }
    if (treatment.shop) details.add(wall.point(length / 2, 2), near => shopFace(near, wall, treatment.shop, eave));
  }
  const firstRoof = batch.position.length;
  if (roof.faces) {
    measuredRoof(batch,roof,base+eave,wallPaint);
  } else if (roof.wings) {
    const [x, z, angle] = roof.frame;
    const p = frame([x, z], angle, 0);
    for (const [s, q, end, far, rise] of roof.wings) {
      const wing = [p(s, q, 0), p(end, q, 0), p(end, far, 0), p(s, far, 0)].map(xz);
      hippedRoof(batch, polygon, wing, base + eave, rise, roofPaint, roof.form, wallPaint);
    }
  } else if (spec.holes || roof.sections) {
    polygon(batch,rings,base+eave+roof.rise,roofPaint);
  } else {
    roofSection(batch, polygon, outline, base + eave, roof.rise, roofPaint, roof.form, wallPaint);
  }
  for (const section of roof.sections ?? []) {
    roofSection(batch,polygon,section.outline,base+eave+(section.offset ?? roof.rise),
      section.rise,color(section.color ?? roof.color),section.form,wallPaint);
  }
  spec.roofFinish?.(batch,firstRoof);
  if (spec.flag) {
    const [x,z]=spec.flag, top=base+eave+roof.rise;
    beam(batch,[x,top-.03,z],[x,top+1.51,z],.041,.041,steel);
    for (const [i,paint] of ['#a74743','#47628b','#dddcd2'].entries()) {
      const y=top+1.0+i*.146;
      batch.quad([x,y,z],[x+.89,y-.08,z+.15],[x+.89,y+.065,z+.15],[x,y+.146,z],color(paint));
    }
  }
  if (spec.panoramicWing) panoramicWing(batch,details,walls[spec.panoramicWing.edge],ground,spec.panoramicWing,base);
  for (const [x,z,y,h,w=.46,d=.44,paint='#8b7b6b'] of roof.stacks ?? []) {
    const p=frame([x,z],roof.course ?? 0,base+eave+y);
    beam(batch,p(-d/2,0,h*.50-.08),p(d/2,0,h*.50-.08),w,h+.16,color(paint));
    beam(batch,p(-d*.63,0,h),p(d*.63,0,h),w+.09,.079,roofPaint);
  }
  for (const [x, z] of spec.vents ?? []) {
    const top = base + eave + roof.rise * 0.77 + 0.76;
    const fill = profile.material === 'brick' ? roofPaint : color('#89624e');
    beam(batch, [x, base + eave - 0.3, z], [x, top, z], 0.52, 0.65, fill);
    beam(batch, [x, top - 0.03, z], [x, top + 0.075, z], 0.65, 0.78, steel);
  }
  return { base, eave, walls };
}

// Welded bar fence: posts and two rails in the far mesh, the bars only near. A line is either a point list or
// { points, braced } - braced bays carry X diagonals like the panels in front of the hospital gatehouse.
function fence(batch, details, ground, line, paint, tall) {
  const { points, braced = false, arches = false, height = tall ? 2.0 : 1.78 } = Array.isArray(line) ? { points: line } : line;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const p = frame(a, bearing(a, b), 0);
    const onGrade = (s, y) => {
      const [x, , z] = p(s, 0, 0);
      return [x, ground(x, z) + y, z];
    };
    const count = Math.ceil(length / (tall ? 2.75 : 2.58));
    for (let n = 0; n < count; n++) {
      const lo = n * length / count, hi = (n + 1) * length / count;
      if (n === 0 && i === 1) beam(batch, onGrade(lo, -0.11), onGrade(lo, height + 0.09), 0.105, 0.105, paint);
      beam(batch, onGrade(hi, -0.11), onGrade(hi, height + 0.09), 0.105, 0.105, paint);
      for (const y of [0.22, height - 0.14]) beam(batch, onGrade(lo, y), onGrade(hi, y), 0.064, 0.067, paint);
      if (braced) {
        for (const [u, v] of [[lo, hi], [hi, lo]]) beam(batch, onGrade(u, 0.25), onGrade(v, height - 0.17), 0.045, 0.05, paint);
      }
      details.add(onGrade((lo + hi) / 2, 0), near => {
        const step = tall ? 0.125 : 0.18, half = tall ? 0.013 : 0.018;
        for (let s = lo + step; s < hi - 0.05; s += step) {
          near.quad(onGrade(s - half, 0.18), onGrade(s + half, 0.18),
            onGrade(s + half, height - 0.02), onGrade(s - half, height - 0.02), paint);
        }
        if (arches) {
          const count=Math.max(1,Math.round((hi-lo)/.50));
          const span=(hi-lo)/count;
          for (let j=0;j<count;j++) {
            const middle=lo+(j+.5)*span;
            const vertex=k=>onGrade(middle-.5*span*Math.cos(k*Math.PI/6),height-.13+.22*Math.sin(k*Math.PI/6));
            for (let k=0;k<6;k++) beam(near,vertex(k),vertex(k+1),.022,.022,paint);
          }
        }
      });
    }
  }
}

function circleRing(x, z, radius, sides = 24) {
  return Array.from({ length: sides }, (_, i) => {
    const a = i * Math.PI * 2 / sides;
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)];
  });
}

function waterTower(batch, details, ground, collision, spec) {
  const { center: [x, z], diameter, headDiameter, shoulder, roofEdge, top } = spec;
  const g = ground(x, z), r = diameter / 2, head = headDiameter / 2, n = 28;
  const brick = color('#9a4a32'), cornice = color('#884631'), metal = color('#3b3b3b');
  const ring = (a, b, r0, r1, fill = brick) => shell(batch, x, z, g + a, g + b, r0, r1, fill, n);
  ring(-0.48, 0.92, r + 0.26, r + 0.26, brick.clone().multiplyScalar(0.9));
  ring(0.92, 1.08, r + 0.32, r + 0.02, color('#a39d92'));
  ring(1.06, shoulder, r, r - 0.17);
  ring(shoulder, shoulder + 1.35, r - 0.17, head - 0.11);
  ring(shoulder + 1.35, shoulder + 1.58, head - 0.03, head - 0.03, cornice);
  ring(shoulder + 1.58, roofEdge - 0.44, head - 0.10, head);
  ring(roofEdge - 0.44, roofEdge, head + 0.08, head + 0.16, cornice);
  ring(roofEdge, top, head + 0.30, 0, metal);
  beam(batch, [x, g + top - 0.07, z], [x, g + top + 0.45, z], 0.08, 0.08, steel);
  const facade = (angle, radius) => {
    const a = degToRad(angle), p = frame([x + Math.sin(a) * radius, z - Math.cos(a) * radius], angle - 90, g);
    return { point: (u, h, d = 0) => p(u, d, h) };
  };
  details.add([x, g, z], near => {
    const recess = color('#3e3330');
    const door = facade(spec.doorBearing ?? 298, r + 0.025);
    block(near, door, -0.73, 0.73, 0.08, 2.43, -0.12, 0.08, color('#a09985'));
    plane(near, door, -0.54, 0.54, 0.09, 2.19, 0.098, recess);
    plane(near, door, -0.51, 0.51, 1.22, 1.33, 0.12, color('#7d6b57'));
    for (const [angle, h, w, height] of [[112, 7.46, 0.75, 1.42], [116, 13.31, 0.70, 1.30],
      ...Array.from({ length: 8 }, (_, i) => [i * 45 + 9, 24.65, 0.61, 0.55])]) {
      const radius = h > shoulder ? head : lerp(r, r - 0.17, h / shoulder);
      const wall = facade(angle, radius + 0.017);
      block(near, wall, -w * 0.56, w * 0.56, h - 0.08, h + height + 0.07, -0.04, 0.048, cornice);
      plane(near, wall, -w / 2, w / 2, h, h + height, 0.064, recess);
    }
    const mortar = brick.clone().lerp(concrete, 0.24);
    for (let y = 0.95; y < roofEdge - 0.41; y += 0.26) {
      const r0 = y < shoulder ? lerp(r, r - 0.17, y / shoulder)
        : y < shoulder + 1.58 ? lerp(r - 0.17, head - 0.11, (y - shoulder) / 1.58)
          : lerp(head - 0.10, head, (y - shoulder - 1.58) / (roofEdge - shoulder - 2.02));
      shell(near, x, z, g + y, g + y + 0.014, r0 + 0.006, r0 + 0.008, mortar, n);
    }
  });
  collision.insert([circleRing(x, z, r)]);
}

function hospitalEquipment(batch, details, ground, collision, site) {
  waterTower(batch, details, ground, collision, site.tower);
  const [x, z] = site.noEntry, y = ground(x, z);
  beam(batch, [x, y, z], [x, y + 2.78, z], 0.066, 0.065, steel);
  pipe(batch, [[x, y + 2.63, z], [x + 0.056, y + 2.63, z]], 0.31, color('#9a6557'), 16, true);
  pipe(batch, [[x + 0.056, y + 2.63, z], [x + 0.068, y + 2.63, z]], 0.256, color('#c8c7b8'), 16, true);
}

function fireEscape(batch, model, spec) {
  const wall = model.walls[spec.edge], lo = spec.fromM, hi = spec.toM, lane = 0.93;
  const p = (u, y) => wall.point(u, y, lane);
  const levels = spec.levels ?? [0.42, 4.25, 8.22];
  for (let i = 0; i < levels.length - 1; i++) {
    const y = levels[i], next = levels[i + 1], u = i % 2 ? hi : lo, v = i % 2 ? lo : hi;
    stairFlight(batch, p(u, y), p(v, next), 1.18, rust);
    const a = v - 0.59, b = v + 0.59;
    block(batch, wall, a, b, next - 0.14, next, 0.02, 1.58, rust);
    railing(batch, [wall.point(a, next, 1.54), wall.point(b, next, 1.54)], steel);
    beam(batch, wall.point(v, next - 0.14, 1.51), wall.point(v, next - 0.98, 0.04), 0.105, 0.10, rust);
  }
}

function boilerStack(batch, details, ground, collision, spec) {
  const { center: [x, z], height, diameters: [base, top], platform: walk } = spec;
  const y = ground(x, z), r = h => lerp(base / 2, top / 2, h / height);
  chimney(batch, { x, z, height, base, top, material: 'brick', color: spec.color ?? '#7c4536' }, y);
  shell(batch, x, z, y - 0.33, y + 0.53, base / 2 + 0.42, base / 2 + 0.42, concrete);
  shell(batch, x, z, y + 0.53, y + 3.1, base / 2 + 0.3, base / 2 + 0.18, color('#6e3f33'));
  shell(batch, x, z, y + 3.1, y + 3.32, base / 2 + 0.24, base / 2 + 0.24, iron);
  for (let h = 2.08; h < height - 0.7; h += 2.08) {
    shell(batch, x, z, y + h, y + h + 0.076, r(h) + 0.047, r(h + 0.076) + 0.047, rust);
  }
  platform(batch, x, z, y + walk, r(walk), steel, 0.77, 12);
  const locate = frame([x, z], 88, y);
  const ladder = (s, q, h) => locate(s, q + r(h), h);
  details.add([x, y, z], near => {
    verticalLadder(near, near, ladder, 0, 0.28, 1.45, walk + 0.14, 0.55);
    const arc = (a, h) => ladder(Math.sin(a) * 0.46, 0.39 + Math.cos(a) * 0.46, h);
    for (let h = 2.65; h < walk - 0.4; h += 1.72) {
      for (let i = -2; i < 2; i++) beam(near, arc(i * 0.8, h), arc((i + 1) * 0.8, h), 0.038, 0.047, rust);
    }
    for (const a of [-1.6, -0.8, 0, 0.8, 1.6]) beam(near, arc(a, 2.65), arc(a, walk - 0.25), 0.035, 0.047, rust);
  });
  for (const angle of [8, 123, 244]) {
    const p = frame([x, z], angle, y + walk);
    const a = p(r(walk) + 0.63, 0, 0), b = p(r(walk) + 0.63, 0, 2.30);
    beam(batch, a, b, 0.052, 0.052, steel);
    beam(batch, p(r(walk) + 0.80, 0.08, 0.49), p(r(walk) + 0.80, 0.08, 2.02), 0.23, 0.17, white);
    const [u, v, w] = p(r(walk) + 0.53, -0.15, 2.35);
    shell(batch, u, w, v, v + 0.18, 0.103, 0.095, color('#d44437'), 8);
  }
  collision.insert([circleRing(x, z, base / 2 + 0.23)]);
}

function steelStack(batch, ground, collision, spec, tones) {
  const { center: [x, z], height, diameter, anchors = [] } = spec;
  const y = ground(x, z), radius = diameter / 2;
  shell(batch, x, z, y - 0.18, y + 0.38, radius + 0.35, radius + 0.35, concrete, 14);
  const bands = [0, 1.8, height * 0.40, height * 0.72, height - 0.31, height];
  bands.slice(1).forEach((h, i) => {
    shell(batch, x, z, y + bands[i], y + h, radius, radius, color(tones[i % tones.length]), 14);
  });
  disc(batch, x, z, y + height - 0.19, radius * 0.92, iron, 14);
  const join = height * 0.72;
  shell(batch, x, z, y + join - 0.06, y + join + 0.06, radius + 0.048, radius + 0.048, steel, 14);
  for (const [a, z0] of anchors) {
    const g = ground(a, z0), dist = Math.hypot(a - x, z0 - z), t = radius / dist;
    beam(batch, [lerp(x, a, t), y + join, lerp(z, z0, t)], [a, g + 0.35, z0], 0.031, 0.031, steel);
    beam(batch, [a, g - 0.13, z0], [a, g + 0.26, z0], 0.55, 0.67, concrete);
  }
  collision.insert([circleRing(x, z, radius + 0.35, 14)]);
}

function flueDuct(batch, ground, spec) {
  const [x, z] = spec.points.at(-1), g = ground(x, z), radius = spec.diameter / 2;
  const points = spec.points.map(([a, b, h]) => [a, g + h, b]);
  const zinc = color(spec.color ?? '#9a9d98'), joint = color('#6b6c66'), rusty = color('#7b4d36');
  pipe(batch, points, radius, zinc, 14);
  for (let i = 1; i < points.length; i++) {
    const a = points[i], b = points[i - 1];
    pipe(batch, [a, a.map((v, j) => lerp(v, b[j], 0.038))], radius + 0.055, joint, 14);
  }
  for (const [a, y, b] of points.slice(1, -1)) {
    truss(batch, [a, ground(a, b) - 0.12, b], [a, y - radius * 0.84, b], 1.6, 0.72, rust, 1.65, 0.105);
  }
  // Rusty rectangular duct: leaves the stack base on the north-west side and drops to a fan box (GSV c5o, ED2).
  const [ex, ez] = spec.elbow ?? [x - 4.2, z - 1.2], h = spec.elbowHeight ?? 5.2;
  beam(batch, [x, g + h, z], [ex, g + h, ez], 1.25, 1.25, rusty);
  beam(batch, [ex, g + h + 0.62, ez], [ex, g + 0.4, ez], 1.25, 1.25, rusty);
  beam(batch, [ex, g - 0.1, ez], [ex, g + 1.1, ez], 1.9, 1.7, color('#5d5f5a'));
}

function heatBridge(batch, details, ground, spec) {
  const [a, b] = spec.span, heading = bearing(a, b), length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const line = frame(a, heading, 0);
  let high = -Infinity;
  // Include the shoulders and the full width of the casing in the road clearance.
  for (let s = spec.roadSpan[0]; s <= spec.roadSpan[1] + 0.01; s += 0.20) {
    for (const q of [-0.94, 0, 0.94]) high = Math.max(high, ground(...xz(line(s, q, 0))));
  }
  const level = high + 0.28 + spec.clearance, p = frame(a, heading, level);
  const zinc = color('#a0a09a'), tray = color('#91938d');
  beam(batch, p(0, 0, 0.10), p(length, 0, 0.10), 1.85, 0.20, tray);
  for (const side of [-1, 1]) {
    pipe(batch, [p(0, side * 0.43, 0.52), p(length, side * 0.43, 0.52)], spec.diameter / 2, zinc, 10, true);
    beam(batch, p(0, side * 0.88, 0.56), p(length, side * 0.88, 0.56), 0.07, 0.98, zinc);
  }
  beam(batch, p(0, 0, 1.07), p(length, 0, 1.07), 1.86, 0.06, tray);
  for (const s of spec.supports) {
    beam(batch, p(s, -1.08, 0.02), p(s, 1.08, 0.02), 0.24, 0.25, steel);
    for (const q of [-0.77, 0.77]) {
      const top = p(s, q, 0), [x, , z] = top;
      truss(batch, [x, ground(x, z) - 0.16, z], top, 0.29, 0.42, steel, 1.68, 0.095);
    }
  }
  details.add(p(spec.bannerAt, 0, 0), near => {
    for (const side of [-1, 1]) {
      const wall = { point: (s, y, d) => p(spec.bannerAt - side * s, side * d, y) };
      sign(near, wall, 0, 0.86, 0.95, spec.bannerWidth ?? 7.45, 0.62, ['ФАНЕРА'], color('#a8352c'));
      for (let s = 2.6; s < length; s += 4.25) {
        near.quad(p(s, side * 0.925, 0.09), p(s + 0.034, side * 0.925, 0.09),
          p(s + 0.034, side * 0.925, 1.02), p(s, side * 0.925, 1.02), steel);
      }
    }
  });
}

function tanks(batch, details, ground, collision, spec) {
  const radius = spec.diameter / 2, height = spec.height, n = 22;
  for (const [i, [x, z]] of spec.centers.entries()) {
    const y = ground(x, z), paint = color(i ? '#6b705f' : '#777363');
    shell(batch, x, z, y - 0.40, y + 0.43, radius + 0.16, radius + 0.16, concrete, n);
    shell(batch, x, z, y + 0.40, y + height - 0.51, radius, radius, paint, n);
    shell(batch, x, z, y + height - 0.51, y + height, radius + 0.04, 0, paint.clone().multiplyScalar(1.13), n);
    for (const h of [0.78, 2.59, 4.38, height - 0.59]) {
      shell(batch, x, z, y + h, y + h + 0.049, radius + 0.025, radius + 0.025, rust, n);
    }
    shell(batch, x, z, y + height - 0.09, y + height + 0.28, 0.37, 0.37, steel, 10);
    disc(batch, x, z, y + height + 0.28, 0.40, steel, 10);
    details.add([x, y, z], near => {
      const p = frame([x, z], 73, y);
      verticalLadder(near, near, p, 0.25, radius + 0.33, 0.73, height - 0.3);
    });
    collision.insert([circleRing(x, z, radius, n)]);
  }
}

function gasLine(batch, ground, spec) {
  const yellow = color('#e3c21f'), radius = spec.diameter / 2;
  const points = spec.points.map(([x, z, h]) => [x, ground(x, z) + h, z]);
  for (let i = 1; i < points.length; i++) pipe(batch, points.slice(i - 1, i + 1), radius, yellow, 9, true);
  for (const [x, y, z] of points.slice(2, -1)) {
    beam(batch, [x, ground(x, z) - 0.07, z], [x, y - radius, z], 0.065, 0.065, color('#aa9450'));
  }
  const a = points[3];
  pipe(batch, [a, [a[0] + 0.23, a[1], a[2]]], radius * 1.6, steel, 10, true);
}

function boilerEquipment(batch, details, ground, collision, site, buildings) {
  const model = buildings.get(site.fireEscape.building);
  details.add(model.walls[site.fireEscape.edge].point(site.fireEscape.fromM, 0), near => fireEscape(near, model, site.fireEscape));
  const { center, angle, size: [length, width], height } = site.roofHatch;
  const p = frame(center, angle, model.base + model.eave);
  const brick = color('#8e4935');
  beam(batch, p(-length / 2, 0, height / 2 - 0.15), p(length / 2, 0, height / 2 - 0.15), width, height, brick);
  beam(batch, p(-length / 2 - 0.12, 0, height - 0.09), p(length / 2 + 0.12, 0, height - 0.09), width + 0.24, 0.15, steel);
  boilerStack(batch, details, ground, collision, site.brickStack);
  steelStack(batch, ground, collision, site.steelStack, ['#7d7767', '#8a8880', '#969b95', '#a0a7a7', '#777c75']);
  steelStack(batch, ground, collision, site.whiteStack, ['#b9b8b0', '#cacdc8', '#d6d8d5', '#bfc4c1', '#888980']);
  flueDuct(batch, ground, site.flue);
  heatBridge(batch, details, ground, site.heatBridge);
  tanks(batch, details, ground, collision, site.tanks);
  gasLine(batch, ground, site.gasPipe);
}

function siteMesh(scene, ground, { Triangles, collision, polygon }, site, name, equipment, fencePaint) {
  const group = new THREE.Group();
  group.name = name;
  const details = hallDetails(Triangles, group, worksMaterial, 'Ближние детали');
  const fixed = new Triangles(), paving = new Triangles();
  const buildings = new Map(site.buildings.filter(spec => !reviewedBuildingIds.has(spec.osm)).map(spec => [spec.id, building(fixed, details, ground, polygon, collision, spec)]));
  for (const drive of site.approaches) road(paving, ground, drive, drive.surface === 'walk' ? sidewalk : asphalt);
  for (const points of site.fences) fence(fixed, details, ground, points, fencePaint, site === layout.boiler);
  for (const gate of site.gates) {
    details.add([gate.span[0][0], 0, gate.span[0][1]], near =>
      yardGate(near, ground, { ...gate, height: site === layout.boiler ? 2.0 : 1.78, color: `#${fencePaint.getHexString()}` }));
    // Brick pillars at the wicket in front of the red-brick corps (GSV wW6 215).
    for (const [x, z] of gate.pillars ? gate.span : []) {
      const y = ground(x, z);
      beam(fixed, [x, y - 0.1, z], [x, y + 2.05, z], 0.48, 0.48, color('#7e3c2e'));
      beam(fixed, [x, y + 2.05, z], [x, y + 2.17, z], 0.58, 0.58, concrete);
    }
  }
  equipment(fixed, details, ground, collision, site, buildings);
  site.finish?.(fixed, details, ground, collision, buildings, paving, site);
  const solid = fixed.mesh(site.material?.() ?? worksMaterial);
  solid.name = 'Корпуса и сооружения';
  solid.castShadow = true;
  const surfaces = paving.mesh(worksMaterial);
  surfaces.name = 'Асфальт и тротуары';
  group.add(solid, surfaces);
  scene.add(group);
  return details.update;
}

export function civicMesh(ground, scene, support) {
  const hospital = siteMesh(scene, ground.heightAt, support, layout.hospital,
    'Городская больница', hospitalEquipment, iron);
  const boiler = siteMesh(scene, ground.heightAt, support, layout.boiler,
    'Котельная № 1 (РТС)', boilerEquipment, blue);
  return (x, z) => {
    hospital(x, z);
    boiler(x, z);
  };
}

export { building as civicBuilding, fence as civicFence };
