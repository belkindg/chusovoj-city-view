// Шахтный двор начинается на плоской части подъездного пути. На краях
// полка уходит в естественный склон. Отвал — невысокая площадка в западной
// части вырубки. Не заменяем существующий склон высокой горой.
import { MathUtils } from 'three';
import { cladding } from './plant_finish.js';
import { boundary, color, drives, grade, uv, xz, stock } from './ne_mine_layout.js';

const {smoothstep,lerp} = MathUtils;
const apron = [
  [-10,-30,245,8], [72,4,248,42], [-42,-191,261,-23],
  [58,-212,225,-164], [223,-156,285,-27], [237,-19,321,27],
];
const distanceToApron = (u,v) => {
  let d = Infinity;
  for (const [u0,v0,u1,v1] of apron) {
    const du = Math.max(u0-u,u-u1,0), dv = Math.max(v0-v,v-v1,0);
    d = Math.min(d,du*du+dv*dv);
  }
  return Math.sqrt(d);
};

function shoulder(u,v) {
  const lobes = Math.cos(v*.19+1) * 3.8 + Math.cos(v*.34+u*.05) * 2;
  const edge = 389 + lobes - .007*(v+8)**2;
  const low = -46 + Math.max(0,(u-328)*.14) - 3*Math.sin(.13*u);
  const high = 32 - Math.max(0,(u-343)*.11) + Math.sin(.17*u)*2;
  return Math.max(307-u,u-edge,low-v,v-high);
}

const xs = boundary.map(p=>p[0]), zs = boundary.map(p=>p[1]);
const bounds = [Math.min(...xs)-15, Math.min(...zs)-15, Math.max(...xs)+15, Math.max(...zs)+15];
export function grades() {
  return [{bounds,spacing:3.4,gradeGround(x,z,natural) {
    const [u,v] = uv(x,z);
    if (u < -72 || u > 432 || v < -245 || v > 80) return;
    const d = distanceToApron(u,v), weight = 1-smoothstep(d,0,25);
    const tail = shoulder(u,v);
    if (!weight && tail>22) return;
    // Разница площадок менее 10 см, точно выйти на подъезд со стороны Половинки.
    const road = .09*smoothstep(-v,157,197);
    let y = lerp(natural,grade+road,weight);
    if (tail<22) {
      const tip = smoothstep(u,320,386);
      const ridge = smoothstep(u,345,382)*smoothstep(Math.abs(v-10),4,18)*
        (.25+.56*Math.cos(v*.36+u*.065));
      const level = grade+tip*.54+ridge - Math.max(0,tail)*.57;
      y = Math.max(y,lerp(y,level,1-smoothstep(tail,9,22)));
    }
    return {weight:1,distance:d,y};
  }}];
}

// Окраска самих вершин рельефа сохраняет грани откосов. Второе полотно
// поверх отвала пересекалось бы с сеткой в местах перегиба.
export function tint(ground) {
  const lots = [
    [-32,-151,259,-28], [43,-194,145,-132], [141,-177,217,-135],
    [239,-112,289,-47], [239,-23,325,29], [126,-42,247,38], [105,-32,169,38],
  ];
  for (const patch of ground.patches) {
    const [x0,z0]=patch.min, [w,h]=patch.size, step=patch.step;
    if (!patch.colors || x0>bounds[2] || z0>bounds[3] ||
        x0+step*w<bounds[0] || z0+step*h<bounds[1]) continue;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
      const [u,v]=uv(x0+i*step,z0+j*step);
      const grain=Math.cos(.39*u-.24*v)*.33+Math.sin(v*.145-u*.17)*.51+Math.sin(.11*u+v*.094)*.32;
      const ridge=1.8*Math.cos(v*.052+u*.08)+grain;
      let d=Infinity;
      for(const [a,b,c,e] of lots)
        d=Math.min(d,Math.max(a-u,u-c,b-v,v-e));
      const yard=1-smoothstep(d+ridge,-3.5,7);
      const ash=1-smoothstep(Math.min(
        Math.max(-7-u,u-244,-29-v,v-6), Math.max(80-u,u-230,-27-v,v-40))+ridge,-3,7);
      const rock=1-smoothstep(shoulder(u,v)+ridge,1.5,14);
      const alpha=Math.max(yard,ash,rock);
      if (alpha<=0) continue;
      let tone=7*grain-11*(1-alpha);
      if(ash>0) {
        tone-=24*ash*(1-smoothstep(Math.abs(v),0,7));
        for(const [x,z,l,b] of stock) {
          const d2=((u-x)/(.57*l))**2+((v-z)/(.62*b))**2;
          tone-=ash*41*(1-smoothstep(d2,.64,2.38));
        }
      }
      if(rock>0) tone+=rock*(5*grain+6*Math.sin(u*.13+v*.38));
      const k=(w*j+i)*3;
      const surface=[156,141,119], cinder=[125,115,102], slate=[93,78,67];
      for(let c=0;c<3;c++) {
        const dest=lerp(lerp(surface[c],cinder[c],ash),slate[c],rock)+tone;
        patch.colors[k+c]=Math.round(lerp(patch.colors[k+c],dest,alpha));
      }
    }
  }
}

const gravel = color('#998d79'), tracks = color('#aba38d'), cinders = color('#756d60');
const slab = color('#aaa08f'), seam = color('#81796b');
function paving(batch,at,u,v,width,length,paint,h) {
  const p=(u,v)=>{const [x,z]=xz(u,v);return [x,at(x,z)+h,z];};
  batch.quad(p(u,v),p(u+width,v),p(u+width,v+length),p(u,v+length),paint,
    cladding('pavement',u,u+width,v,v+length));
}

// Пара тёплых колей на серой щебёнке. В поворотах обе стороны сходятся по
// биссектрисе, край осыпается ниже поверхности грунта.
function driveway(batch,at,[width,line,kind],idx) {
  const w=width/2, offset=idx===0 ? .155 : .126-idx*.004;
  const section = [[-w-.22,-.08],[-w,0],[-1.08,0],[-.67,0],[.67,0],[1.08,0],[w,0],[w+.22,-.08]];
  const paint = [cinders,gravel,tracks,gravel,tracks,gravel,cinders];
  const normal=(i)=>{
    const [u,v]=line[i], [a,b]=line[i+1], d=Math.hypot(a-u,b-v);
    return [(v-b)/d,(a-u)/d];
  };
  const side=line.map((_,i)=>{
    const [x,z]=normal(Math.max(i-1,0)), [a,b]=normal(Math.min(i,line.length-2));
    const k=1+x*a+z*b;
    return [(x+a)/k,(z+b)/k];
  });
  let last;
  for(let i=0;i<line.length-1;i++) {
    const [u,v]=line[i], [a,b]=line[i+1];
    const n=Math.ceil(Math.hypot(a-u,b-v)/2.55);
    for(let j=(i?1:0);j<=n;j++) {
      const t=j/n;
      const along=lerp(v,b,t), end=kind==='trail' ? smoothstep(along,116,201) : 0;
      // Поперечный настил у переезда доходит до головок рельсов без ступеньки.
      const raise=kind==='crossing'?.275*(1-smoothstep(Math.abs(along),1.66,6.52)):0;
      const row=section.map(([s,h])=>{
        s*=1-end*.57;
        const [x,z]=xz(lerp(u,a,t)+s*lerp(side[i][0],side[i+1][0],t),
          lerp(v,b,t)+s*lerp(side[i][1],side[i+1][1],t));
        return [x,at(x,z)+(h || offset+raise-.114*end**3),z];
      });
      if(last) for(let k=0;k<paint.length;k++) batch.quad(last[k],row[k],row[k+1],last[k+1],paint[k]);
      last=row;
    }
  }
}

export function hardscape(batch,at) {
  paving(batch,at,53,-189,49,10,seam,.059);
  for(let i=0;i<16;i++)for(let j=0;j<5;j++) {
    const u=53.5+3*i,v=-189+j*2;
    paving(batch,at,u+.022,v+.024,2.951,1.95,slab,.078);
  }
  drives.forEach((lane,i)=>driveway(batch,at,lane,i));
}
