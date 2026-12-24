// Гастелло — остров Закурье. OSM 230729791 задаёт ось целиком.
// На ортофото Google, Яндекса и Esri видна третья опора на кромке поймы.
// Два пролёта по ~100 м. Размеры оценены по перспективе, уровни привязаны
// к грунту у нижних ступеней. Пилон со стороны улицы — Яндекс, август 2025,
// 1418538701_645571474_23_1755784518. Настил и тросы видны на снимках
// https://autotravel.ru/otklik.php/18638
// https://bskportal.ru/travel/longrid/podvesnoj-most-chusovoj
import { Color } from 'three';
import { beam, pipe } from './plant.js';

const colour = c => new Color(c);
const cream = colour('#e0d8c5'), shadow = colour('#b2aea1'), iron = colour('#585554');
const rope = colour('#474036'), rusty = colour('#7c563c'), strap = colour('#675e51');
const sky = colour('#569eb7'), pale = colour('#8ec0ca'), dark = colour('#3f798f');
const cement = colour('#9e9788'), granite = colour('#80786b'), shade = colour('#403d35');
const board = ['#c3a77f', '#cbae8c', '#c8af8d', '#bfa786', '#cdba9a', '#bba481'].map(colour);
const slip = colour('#917b60'), lamp = colour('#f8f2dd');
const both = [-1, 1];
const mix = (a, b, t) => a + t * (b - a);
const lift = ([x, y, z], h) => [x, y + h, z];

// S по оси от улицы к острову, Q вправо при взгляде с улицы.
// Одинаковые сечения для меша, ходьбы в браузере и desktop/dump.js.
// Величина провеса самого настила меньше стрелы несущих канатов.
function profile(points, at, spec) {
  const a = points[0], b = points.at(-1);
  const [x, z] = a, length = Math.hypot(b[0] - x, b[1] - z);
  const ux = (b[0] - x) / length, uz = (b[1] - z) / length;
  const point = (s, q, y) => [x + s * ux - q * uz, y, z + s * uz + q * ux];
  const ground = (s, q) => at(x + s * ux - q * uz, z + s * uz + q * ux);
  const { landing, tread, risers, towerSpacing, baysPerSpan } = spec;
  const stairs = both.map((sign, i) => {
    const s = i * length, n = risers[i], start = s + sign * landing;
    const foot = start + sign * (n - 1) * tread;
    const low = Math.max(ground(foot, 0), ground(foot, -.87), ground(foot, .87)) + .064;
    const rise = .176, top = low + n * rise;
    return { s, start, sign, foot, top, rise, n };
  });
  const first = stairs[0], last = stairs[1];
  const pylons = [[0, first.top], [towerSpacing, (first.top + last.top) * .5 + .074], [length, last.top]];
  const flights = [], rows = [];
  const add = (s, t, y, h, half) => rows.push({ s, t, y, h, half });
  for (const e of stairs) {
    const { start, sign, n, top, rise } = e;
    for (let i = 1; i < n; i++) {
      const end = start + i * sign * tread, prev = end - sign * tread, y = top - i * rise;
      add(Math.min(prev, end), Math.max(prev, end), y, y, .79);
    }
  }
  for (const [s, y] of pylons) add(s - landing, s + landing, y, y, .85);
  for (let i = 0; i < 2; i++) {
    const [s0, h0] = pylons[i], [s1, h1] = pylons[i + 1];
    const stations = [];
    for (let j = 0; j <= baysPerSpan; j++) {
      const t = j / baysPerSpan;
      const s = mix(s0 + landing, s1 - landing, t);
      const y = mix(h0, h1, t) - 4 * spec.sag[i] * t * (1 - t);
      if (j) {
        const prev = stations[j - 1];
        add(prev.s, s, prev.y, y, .815);
      }
      stations.push({ s, y });
    }
    flights.push({ s0, s1, h0, h1, stations, sag: spec.sag[i] });
  }
  rows.sort((u, v) => u.s - v.s);
  function local(X, Z) {
    const s = (X - x) * ux + (Z - z) * uz;
    if (s < first.foot || s > last.foot) return;
    let lo = 0, hi = rows.length - 1;
    while (hi > lo) {
      const m = (lo + hi) >>> 1;
      if (s > rows[m].t) lo = m + 1;
      else hi = m;
    }
    return [rows[lo], s];
  }
  const walking = {
    lift: 0,
    contains(X, Z) {
      const q = Math.abs((Z - z) * ux - (X - x) * uz);
      if (q > .85) return false;
      const hit = local(X, Z);
      return !!hit && q <= hit[0].half;
    },
    heightAt(X, Z) {
      const [{ s, t, y, h }, p] = local(X, Z);
      return mix(y, h, (p - s) / (t - s));
    },
    spans: rows.map(({ s, t, y, h, half }) => {
      const [x0, , z0] = point(s, 0, y), [x1, , z1] = point(t, 0, h);
      // В настольной карте вдоль каждой стороны добавляется 15 см.
      return [x0, z0, y, x1, z1, h, half * 2 - .30];
    }),
  };
  return { point, ground, stairs, pylons, flights, walking };
}

// Каменные устои под пилонами и опорные плиты ниже настила.
function base(b, point, ground, s, y) {
  const low = Math.min(...both.flatMap(i => both.map(k => ground(s + i * 1.72, k * 2.1)))) - .66;
  const seat = y - .735;
  const ring = (h, r, q) => [[-r, q], [r, q], [r, -q], [-r, -q]].map(([u, v]) => point(s + u, v, h));
  const slab = (from, to, colour) => {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      b.quad(from[i], from[j], to[j], to[i], colour);
    }
  };
  const ledge = ring(seat, 1.594, 1.944);
  slab(ring(low, 2.181, 2.432), ring(seat - .222, 1.515, 1.854), granite);
  slab(ring(seat - .222, 1.594, 1.944), ledge, cement);
  b.quad(...ledge, cement);
  for (const dir of both) {
    const q = dir * 1.465;
    beam(b, point(s - 1.34, q, seat + .087), point(s + 1.34, q, seat + .087), .527, .174, shadow);
    for (const sign of both) {
      const a = s + sign * 1.094;
      beam(b, point(a - .225, q, seat + .208), point(a + .225, q, seat + .208), .42, .075, strap);
    }
  }
  for (const k of both) {
    beam(b, point(s + k * .99, -1.55, y - .373), point(s + k * .99, 1.55, y - .373), .24, .38, iron);
  }
}

function tower(batch, axis, s, y, H) {
  const { solid: b } = batch, { point, ground } = axis;
  const p = (u, q, h) => point(s + u, q, y + h);
  base(b, point, ground, s, y);
  const bottom = -.51, cap = H - .91;
  const leg = (d, sign, h) => {
    const t = (h - bottom) / (cap - bottom);
    return p(d * mix(1.094, .32, t), sign * mix(1.465, 1.09, t), h);
  };
  const levels = [bottom, 3.093, 6.628, cap];
  for (const d of both) {
    for (const side of both) {
      pipe(b, [leg(d, side, bottom), leg(d, side, cap)], .131, cream, 10);
    }
    for (let j = 1; j < levels.length; j++) {
      const h = levels[j], prev = levels[j - 1];
      pipe(b, [leg(d, -1, h), leg(d, 1, h)], .089, cream, 8);
      pipe(b, [leg(-1, d, h), leg(1, d, h)], .089, cream, 8);
      for (const side of both) {
        pipe(b, [leg(side, d, prev), leg(-side, d, h)], .074, side > 0 ? cream : shadow, 7);
      }
      // Сквозной проём на уровне пешехода. Раскосы поперёк прохода
      // начинаются только над нижним поясом.
      if (j > 1) pipe(b, [leg(d, d, prev), leg(d, -d, h)], .071, cream, 7);
    }
    const q = d * 1.09;
    beam(b, p(-.52, q, cap + .128), p(.52, q, cap + .128), .495, .298, cream);
    // Качающееся седло двух рабочих канатов.
    for (const v of [-.134, .134]) {
      const c = q + v;
      b.quad(p(-.516, c, cap + .27), p(.516, c, cap + .27),
        p(.235, c, H - .155), p(-.235, c, H - .155), cream);
    }
    pipe(b, [p(0, q - .149, H - .221), p(0, q + .149, H - .221)], .218, strap, 12, true);
    pipe(b, [p(0, q - .187, H - .221), p(0, q + .187, H - .221)], .092, shadow, 8, true);
  }
  // Провод вдоль оси и фонарь на короткой консоли.
  beam(b, p(0, -1.24, cap + .132), p(0, 1.24, cap + .132), .27, .188, shadow);
  pipe(b, [p(0, 0, cap), p(-.68, 0, H - .059)], .038, iron, 6);
  beam(b, p(-.6, 0, H - .115), p(-1.135, 0, H - .041), .21, .121, iron);
  beam(b, p(-.72, 0, H - .171), p(-1.12, 0, H - .12), .168, .045, lamp);
  batch.near(p(0, 0, 4), 108, near => {
    for (const d of both) {
      const q = d * 1.465;
      for (const s of both) for (const m of both) for (const n of both) {
        const a = s * 1.094 + m * .147, c = q + n * .145;
        pipe(near, [p(a, c, -.521), p(a, c, -.438)], .024, iron, 6, true);
      }
      const c = d * 1.30;
      beam(near, p(.073, c, 6.407), p(.073, d * 1.217, 6.651), .059, .069, shadow);
      beam(near, p(-.18, c, 6.41), p(.18, c, 6.41), .138, .08, shadow);
      pipe(near, [p(.073, c, 6.419), p(.073, c, 6.295)], .078, cream, 8, true);
      pipe(near, [p(.073, c, 6.296), p(.073, c, 6.232)], .063, shade, 8, true);
    }
  });
}

// Десять продольных досок, по бокам прижимные бруски. Под настилом
// поперечины выступают за перила, к их концам крепятся подвески.
function flooring(batch, point, a, b, width, index) {
  const { solid, road } = batch;
  const A = (q, h = 0) => point(a.s, q, a.y + h), B = (q, h = 0) => point(b.s, q, b.y + h);
  const edge = width * 5;
  solid.quad(A(-.83, -.016), A(.83, -.016), B(.83, -.016), B(-.83, -.016), shade);
  solid.quad(A(-.83, -.114), B(-.83, -.114), B(.83, -.114), A(.83, -.114), slip);
  for (let i = 0; i < 10; i++) {
    const l = width * (i - 5) + .0045, r = l + width - .009;
    const col = board[(i * 5 + Math.floor((index + i) / 3) * 7) % board.length];
    road.quad(A(l), A(r), B(r), B(l), col,
      [[l * 1.7, a.s * .073], [r * 1.7, a.s * .073], [r * 1.7, b.s * .073], [l * 1.7, b.s * .073]]);
  }
  for (const d of both) {
    const q = d * edge, e = d * .827;
    solid.quad(A(q, .055), A(e, .055), B(e, .055), B(q, .055), slip);
    solid.quad(A(q), A(q, .055), B(q, .055), B(q), granite);
    solid.quad(A(e, .055), A(e, -.12), B(e, -.12), B(e, .055), slip);
    const x = d * .914;
    solid.quad(A(x, -.049), A(x, -.272), B(x, -.272), B(x, -.049), shadow);
    solid.quad(A(x - .06, -.28), A(x + .06, -.28), B(x + .06, -.28), B(x - .06, -.28), iron);
    solid.quad(A(x - .06, -.049), A(x + .06, -.049), B(x + .06, -.049), B(x - .06, -.049), strap);
  }
  const mid = (b.s + a.s) * .5;
  batch.near(point(mid, 0, a.y), 83, near => {
    for (let j = index % 3; j < 10; j += 3) {
      const l = width * (j - 5);
      near.quad(A(l, .002), A(l + width, .002), point(a.s + .008, l + width, a.y + .002),
        point(a.s + .008, l, a.y + .002), strap);
    }
    for (const d of both) {
      const x = d * .773;
      near.quad(A(x - .012, .058), A(x + .012, .058), point(a.s + .032, x + .012, a.y + .058),
        point(a.s + .032, x - .012, a.y + .058), rusty);
    }
  });
}

function rails(batch, point, a, b, i, q = .925, post = true) {
  const { solid } = batch;
  for (const d of both) {
    const A = (h, x = q) => point(a.s, d * x, a.y + h), B = (h, x = q) => point(b.s, d * x, b.y + h);
    const patina = (i + 5 * d) % 9 === 0;
    if (post) beam(solid, A(-.16), A(1.075), .061, .05, i % 4 ? sky : pale);
    beam(solid, A(1.092), B(1.092), .074, .045, patina ? dark : sky);
    beam(solid, A(.576), B(.576), .022, .049, sky);
    beam(solid, A(.138), B(.138), .022, .036, dark);
    batch.near(A(0), 164, near => {
      for (const y of [.272, .407, .758, .922]) beam(near, A(y), B(y), .015, .015, sky);
      // Стёртая краска по ребру поручня.
      near.quad(A(1.116, q - .033), A(1.116, q + .009), B(1.116, q + .002), B(1.116, q - .033),
        patina ? rusty : i % 5 === 2 ? pale : strap);
    });
  }
}

function suspendedSpan(batch, axis, spec, flight) {
  const { point } = axis, { s0, s1, h0, h1, stations } = flight;
  const { solid } = batch, H = spec.saddleHeight;
  // Оба конца каждой пары лежат на седле. Точки задаются без
  // прибавления прогиба настила, иначе он дважды попал бы в канат.
  const cable = s => {
    const t = (s - s0) / (s1 - s0);
    return mix(h0, h1, t) + H - 4 * (H + flight.sag - 1.24) * t * (1 - t);
  };
  for (let i = 0; i < stations.length; i++) {
    const a = stations[i], b = stations[i + 1], { s, y } = a;
    beam(solid, point(s, -1.296, y - .347), point(s, 1.296, y - .347), .12, .154, strap);
    for (const d of both) {
      const q = 1.092 * d, c = cable(s);
      beam(solid, point(s, q, y - .526), point(s, q, c + .073), .024, .024, rusty);
      if (b) {
        for (const w of [-.065, .065]) {
          beam(solid, point(s, q + w, c), point(b.s, q + w, cable(b.s)), .048, .048, rope);
        }
      }
      batch.near(point(s, q, c), 107, near => {
        const tie = (h, width, v) => beam(near, point(s, q - .126, h), point(s, q + .126, h), width, .044, v);
        tie(c + .054, .099, strap);
        tie(c - .054, .099, iron);
        tie(y - .453, .075, iron);
        beam(near, point(s, q, c - .145), point(s + .055, q, c + .227), .028, .036, strap);
      });
    }
    if (!b) {
      for (const d of both) beam(solid, point(s, d * .925, y - .157), point(s, d * .925, y + 1.073), .061, .05, sky);
      continue;
    }
    flooring(batch, point, a, b, spec.plankWidth, i);
    rails(batch, point, a, b, i);
  }
  for (const d of both) {
    for (const w of [-.065, .065]) {
      const q = d * 1.092 + w;
      for (const [s, e] of [[s0, stations[0].s], [s1, stations.at(-1).s]]) {
        beam(solid, point(s, q, cable(s)), point(e, q, cable(e)), .048, .048, rope);
      }
    }
    // Две тонкие жилы над проходом питают фонари у пилонов.
    const wire = t => point(mix(s0, s1, t), .103 * d, mix(h0, h1, t) + H - .65 - 10.3 * t * (1 - t));
    for (let j = 0; j < 16; j++) beam(solid, wire(j / 16), wire((j + 1) / 16), .016, .016, iron);
  }
}

function access(batch, axis, spec, e) {
  const { solid: b } = batch, { point, ground } = axis;
  const { s, foot, start, sign, top, rise, n } = e, { tread } = spec;
  const p = (u, q, h) => point(u, q, top + h);
  // Верхняя площадка и откос металлического косоура.
  for (const d of both) {
    const q = d * .922, h = -(n - 1) * rise;
    beam(b, p(start, q, -.14), p(foot, q, h - .223), .081, .243, dark);
    beam(b, p(start, q, 1.092), p(foot, q, h + 1.092), .067, .054, sky);
    beam(b, p(start, q, .62), p(foot, q, h + .62), .034, .038, dark);
    for (const t of [0, .53, 1]) {
      const u = mix(start, foot, t);
      beam(b, p(u, q, h * t - .171), p(u, q, h * t + 1.098), .057, .058, sky);
    }
  }
  for (let k = 0; k < n - 1; k++) {
    const u = start + sign * tread * k, v = u + sign * tread;
    const y = -(k + 1) * rise;
    // Передняя кромка выступает на 16 мм над следующим подступенком.
    const lip = v + sign * .016;
    b.quad(p(u, -.924, y), p(u, .924, y), p(lip, .924, y), p(lip, -.924, y), k % 3 ? iron : strap);
    b.quad(p(u, -.924, y), p(u, .924, y), p(u, .924, y + rise), p(u, -.924, y + rise), shade);
    b.quad(p(lip, -.91, y), p(lip, .91, y), p(lip, .91, y - .032), p(lip, -.91, y - .032), shadow);
  }
  const y = -(n - 1) * rise;
  b.quad(p(foot, -.924, y), p(foot, .924, y), p(foot, .924, y - .431), p(foot, -.924, y - .431), iron);
  // У Гастелло ось существующей дорожки смещена от нижней ступени
  // примерно на метр. Расширяем её у лестницы до полной ширины входа.
  const apron = sign < 0
    ? [[1.4, -1.68, 2.02], [4.2, -1.67, 2.58], [6.8, -1.06, 3.24], [10.1, .78, 4.01]]
    : [[1.4, -1.64, 1.78], [4.2, -1.62, 1.97], [7.2, -.99, 2.12]];
  let previous;
  for (const [d, left, right] of apron) {
    const u = s + sign * d;
    const row = [left - .4, left, (left + right) / 2, right, right + .4].map((q, i) =>
      point(u, q, ground(u, q) + (i === 0 || i === 4 ? .008 : .195)));
    if (previous) for (let i = 0; i < 4; i++) {
      b.quad(previous[i], previous[i + 1], row[i + 1], row[i], i === 0 || i === 3 ? granite : cement);
    }
    previous = row;
  }
  // Растяжки к анкерным блокам на обоих берегах.
  const anchor = s + sign * 18.75;
  for (const d of both) {
    const q = d * 1.447, low = ground(anchor, q);
    beam(b, point(anchor - .537, q, low - .089), point(anchor + .537, q, low - .089), .772, .667, cement);
    for (const delta of [-.065, .065]) {
      const head = p(s, 1.092 * d + delta, spec.saddleHeight);
      const toe = point(anchor, q + delta, low + .205);
      beam(b, head, toe, .051, .051, rope);
      const clamp = t => toe.map((v, i) => mix(v, head[i], t));
      beam(b, clamp(.008), clamp(.057), .114, .114, rusty);
      beam(b, clamp(.052), clamp(.067), .142, .142, strap);
    }
  }
}

// От северного схода можно свернуть к песчаному берегу или выйти
// на покос. Тропы привязаны к ортофото, урез песка — к высотам в сцене.
function banks(batch, at, water) {
  const trail = colour('#ae9873'), wheel = colour('#a69875'), path = colour('#baa88a');
  const sand = colour('#c9b693'), wet = colour('#aa9473'), grass = colour('#aaab71');
  const uv = ([x, y, z]) => [x / 4, z / 4];
  const panel = (a, b, c, d, fill) => batch.road.quad(a, b, c, d, fill, [a,b,c,d].map(uv));
  const mark = (line, width, fill, height) => {
    let prev;
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1], [xx, zz] = line[i], size = Math.hypot(xx - x, zz - z);
      const cuts = Math.ceil(size / .67);
      const dx = (z - zz) / size, dz = (xx - x) / size;
      for (let j = prev ? 1 : 0; j <= cuts; j++) {
        const s = j / cuts, w = width * (.5 + .037 * Math.sin(z + .4 * j));
        const row = both.map(d => {
          const u = mix(x, xx, s) + dx * w * d, v = mix(z, zz, s) + dz * w * d;
          return [u, at(u, v) + height, v];
        });
        if (prev) panel(prev[0], prev[1], row[1], row[0], fill);
        prev = row;
      }
    }
  };
  mark([[-381,1180.2],[-379.34,1185.06],[-375.7,1187.7],[-366.6,1199.7]], 3.28, path, .073);
  mark([[-380,1184.2],[-384,1183.4],[-391,1181.1],[-399,1180.1],[-408,1184],[-417,1188]], 1.09, trail, .051);
  mark([[-439.4,981.4],[-440.5,977.7],[-438.7,970.8],[-433,958.2]], 3.07, path, .069);
  mark([[-439.9,978],[-444.4,984.3],[-453.8,996.1],[-470.5,1024],[-476.6,1033]], 1.04, wheel, .047);
  mark([[-440.5,976.5],[-444.2,963.3],[-449.9,948.4],[-451.4,940.2]], 1.32, wheel, .049);
  mark([[-439.6,976.45],[-434.5,979.2],[-427,986.6],[-419.7,993.9],[-401.7,1003.5],
    [-393.2,1009.6],[-380.1,1021.3],[-373.8,1031.2],[-372,1035.7]], 1.76, trail, .056);
  mark([[-431.7,982.5],[-422.4,984],[-407,986.1],[-399.4,987],[-386,985.7],[-371.8,979.3],
    [-357.3,967.7],[-347,962.1]], .94, wheel, .048);
  mark([[-440,971.1],[-427,962.7],[-415.1,949.2],[-408,934.7]], .81, wheel, .044);
  // Несколько полос вдоль берега, от тёмной мокрой кромки до луговой травы.
  const beach = (x0, x1, north) => {
    let prev;
    const across = [wet, sand, sand, sand, sand, grass];
    for (let x = x0; x <= x1; x += .59) {
      const sign = north ? -1 : 1;
      const seed = north ? 1108 : 1140;
      let z = seed;
      while (at(x, z) < water && Math.abs(z - seed) < 103) z += sign * .16;
      const frac = (x - x0) / (x1 - x0);
      const width = (north ? 6.5 : 4.4) * Math.sin(frac * Math.PI) *
        (1 + .08 * Math.sin(x) + .08 * Math.cos(.35 * x));
      const row = [0, .15, .34, .55, .74, .91, 1].map(t => {
        const d = z + sign * (t * (width + .6) - .59);
        return [x, at(x, d) + .046, d];
      });
      if (prev) for (let k = 0; k < across.length; k++) {
        panel(prev[k], row[k], row[k + 1], prev[k + 1], across[k]);
      }
      prev = row;
    }
  };
  beach(-389, -350, true);
  beach(-453, -404, false);
}

export function zakuryeBridge(batch, span, at, water, spec) {
  if (!span) return;
  const axis = profile(span.points, at, spec), { point, pylons, stairs, flights, walking } = axis;
  for (const [s, y] of pylons) {
    tower(batch, axis, s, y, spec.saddleHeight);
    const a = { s: s - spec.landing, y }, b = { s: s + spec.landing, y };
    flooring(batch, point, a, b, spec.plankWidth, 0);
    rails(batch, point, a, b, 0, .925, false);
  }
  for (const flight of flights) suspendedSpan(batch, axis, spec, flight);
  for (const end of stairs) access(batch, axis, spec, end);
  banks(batch, at, water);
  return { walking, roadPoints: [[span.road, []]] };
}
