// Запад долины Чусовой. Контуры уточнены по аэрофотоснимкам.
// Фасады без точных привязок передают характер застройки ближайшей улицы.
// Копально. Виды Клубной, Молодёжной и Заручейской:
// https://perm.n1.ru/view/118879639/  https://perm.n1.ru/view/105313759/
// https://perm.n1.ru/view/117833064/  https://perm.n1.ru/view/107962207/
// Библиотека № 11 — https://chuslib.ru/o-biblioteke/biblioteki-filialy/kopalinskaya-biblioteka
// Лещёвка — https://perm.n1.ru/view/113639357/ и https://uralstalker.com/pdf/2018/1802.pdf#page=38
// Нижнее Калино — https://uralstalker.com/pdf/2017/1709.pdf#page=34 и https://uralstalker.com/uarch/us/2017/12/10/
// Подбор места старого деревянного дома и бывшей больницы приближённый.
// Мульково — https://bezbarierov.permkrai.ru/node/24587 и https://bezbarierov.permkrai.ru/node/20920
// Мостовая в Казаево — https://perm.cian.ru/sale/suburban/337702079/ и план строений.
// В Брусуне удалось проверить только вид сверху. Назначение штабелей предположительное.
// Высоты карнизов и детали дворов оценочные.
// Снимки храма до ремонта — https://sobory.ru/article/?object=46114
// Остальные фотоссылки находятся у точек в west_villages2_views.json.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {lettering} from './old_materials.js';
import {chimney, col, faceAt, foundation, label, skin, steps} from './ne_pol_houses.js';

const white = col('#e7e4d6'), dark = col('#4b4540'), glass = col('#4d6269');
const zinc = col('#95958c'), wood = col('#75614e'), iron = col('#51585b');

// Local u follows the first eave, v runs into the footprint. These are the
// same rectangles as the collision and grading plan, including the porch.
function survey(c, b, edge = 0) {
  const y = b.p.reduce((sum, p) => sum + c.at(...p), 0) / b.p.length;
  const {bottom} = foundation(c.at, b.p, y);
  const f = faceAt(b.p, edge, y);
  const at = (u, v, h) => f.point(u, h, -v);
  const xz = (u, v) => {
    const [x, , z] = at(u, v, 0);
    return [x, z];
  };
  const rect = (a, e, l, r) => {
    const p = [xz(a,l), xz(e,l), xz(e,r), xz(a,r)];
    return p.map((v, i) => wallFrame(v, p[(i+1)%4], y));
  };
  return {at, rect, y, bottom, width:f.length, depth:faceAt(b.p,(edge+1)%b.p.length,y).length};
}

function shell(c, s, box, h, base, finish, paint, foot, skip = []) {
  const fs = s.rect(...box);
  for (const [i, f] of fs.entries()) {
    if (skip.includes(i)) continue;
    skin(c.plaster, f, 0, f.length, s.bottom, base, 0, foot);
    skin(c[finish], f, 0, f.length, base, h, 0, paint, finish === 'brick' ? 3.15 : 2.83,
      finish === 'boards' ? 2.27 : 2.43);
  }
  return fs;
}

function roof(c, s, box, base, rise, color, gable, hip = 0, over = .3) {
  const [a, e, l, r] = box;
  const p = s.at, m = (l+r)/2, t = base+rise, left = a-over, right = e+over;
  const k = Math.min(hip, (e-a)*.46), body = col(color), edge = col('#5f5b54');
  const ra = p(k ? a+k : left,m,t), rb = p(k ? e-k : right,m,t);
  const x = (right-left)/3.1, y = Math.hypot((r-l)*.5+over, rise)/3.1;
  for (const v of [l-over,r+over]) {
    const a1 = p(left,v,base), b1 = p(right,v,base);
    c.slate.quad(a1,b1,rb,ra,body,[[0,0],[x,0],[x-k/3.1,y],[k/3.1,y]]);
    c.b.quad(a1,b1,p(right,v,base-.12),p(left,v,base-.12),edge);
    if (over > .01) {
      const z = v < m ? l : r;
      c.detail.quad(p(left,v,base-.12),p(right,v,base-.12),p(right,z,base-.12),p(left,z,base-.12),wood);
    }
  }
  for (const [u,v,ridge] of [[a,left,ra],[e,right,rb]]) {
    const end0 = p(v,l-over,base), end1 = p(v,r+over,base);
    if (k) {
      c.slate.face(end0,end1,ridge,body,[[0,0],[2*y,0],[y,Math.hypot(k,rise)/3.1]]);
      c.b.quad(end0,end1,p(v,r+over,base-.12),p(v,l-over,base-.12),edge);
    } else {
      c.boards.face(p(u,l,base-.04),p(u,r,base-.04),p(u,m,t),col(gable),[[0,0],[(r-l)/2.6,0],[(r-l)/5.2,rise/2.4]]);
      for (const end of [end0,end1]) beam(c.detail,end,ridge,.1,.14,edge);
    }
  }
  beam(c.detail,ra,rb,.15,.1,body);
}

function pane(c, f, u, y, w, h, d = 0, parts = 2, trim = white, kind = 'hall') {
  const a = u-w/2, b = u+w/2, top = y+h;
  plane(c.b,f,a-.106,b+.106,y-.092,top+.093,d+.023,trim);
  plane(c.b,f,a,b,y,top,d+.047,glass);
  newtownPane(c.glass,f,a,b,y,top,d+.067,Math.round(u*30+y*117),kind);
  for (let i=1;i<parts;i++) {
    const v = a+i*w/parts;
    plane(c.detail,f,v-.031,v+.031,y,top,d+.085,trim);
  }
  plane(c.detail,f,a,b,y+h*.69,y+h*.69+.055,d+.091,trim);
  block(c.fine,f,a-.17,b+.17,y-.12,y-.066,d,d+.19,zinc);
}

function entry(c, f, u, floor, w, h, paint, trim, room = 2.4, rails) {
  const a = u-w/2, b = u+w/2, top = floor+h;
  plane(c.b,f,a-.14,b+.14,floor-.032,top+.15,.027,col(trim));
  block(c.detail,f,a,b,floor,top,.028,.088,col(paint));
  if (w>1.33) plane(c.detail,f,u-.018,u+.018,floor+.01,top,.102,dark);
  for (const x of (w>1.33 ? [u-.119,u+.119] : [a+.15]))
    block(c.fine,f,x-.021,x+.021,floor+.86,floor+1.16,.093,.169,zinc);
  steps(c,f,u,floor,w+.63,room,{landing:.84,tread:.31,rails});
}

// Arched opening with a recessed fanlight. The apse has three rectangular
// lights in the upper storey and two lower round-headed windows.
function arch(c, f, u, y, w, h, rise, trim, d = 0) {
  const r = w/2, sill = y+h-rise, p = f.point;
  pane(c,f,u,y,w,sill-y,d,2,trim,'stair');
  const arc = (t,rad,up,depth) => p(u+rad*Math.cos(t),sill+up*Math.sin(t),d+depth);
  for (let i=0;i<14;i++) {
    const a = Math.PI*i/14, b = Math.PI*(i+1)/14;
    const l = arc(a,r,rise,.065), q = arc(b,r,rise,.065);
    c.b.face(p(u,sill,d+.065),l,q,glass);
    c.detail.quad(l,q,arc(b,r+.113,rise+.11,.065),arc(a,r+.113,rise+.11,.065),trim);
    if (i>0 && (i%4===0 || i===7))
      beam(c.fine,p(u,sill,d+.082),arc(a,r,rise,.082),.031,.033,trim);
  }
  plane(c.detail,f,u-r-.08,u+r+.08,sill-.025,sill+.029,d+.096,trim);
  for (const x of [u-r-.07,u+r+.07])
    block(c.fine,f,x-.032,x+.032,y-.06,sill,d+.053,d+.125,trim);
}

function timberChurch(c, b) {
  const s = survey(c,b), L = s.width, D = s.depth;
  const charcoal = '#535657', casing = col('#d3ccba'), corner = col('#6c5241');
  const aged = col('#7d6753');
  const porch = [0,2.89,D*.161,D*.839];
  const west = [2.89,8.14,D*.133,D*.867], east = [L-6.87,L,D*.084,D*.916];
  const hall = [8.14,L-6.87,0,D];
  const trim = (f,h) => {
    for (const a of [0,f.length-.26]) {
      block(c.detail,f,a,a+.26,.31,h-.23,-.012,.103,corner);
      plane(c.fine,f,a+.045,a+.202,.69,h-.44,.109,aged);
    }
    for (const [h0,h1,d] of [[.26,.39,.113],[h-.4,h-.28,.102],[h-.26,h-.11,.178]])
      block(c.detail,f,-.036,f.length+.036,h0,h1,.018,d,corner);
  };
  for (const [isEast,box,h] of [[false,west,8.64],[true,east,9.57]]) {
    const fs = shell(c,s,box,h,.29,'boards',isEast ? '#a39885':'#978876','#756b5e');
    roof(c,s,box,h,.64,charcoal,b.wall,0,.41);
    for (const [i,f] of fs.entries()) {
      const w = f.length, mid = w/2;
      trim(f,h);
      block(c.detail,f,0,w,4.65,4.82,.01,.116,corner);
      // Dark vertical boards below the surviving upper windows.
      for (let a=.27,n=0;a<w-.28;a+=.161,n++)
        plane(c.detail,f,a,Math.min(a+.155,w-.26),4.82,5.83,.017,
          n%3===0 ? col('#72665c') : n%3===1 ? col('#7e7063') : col('#75675b'));
      if (i===0 || i===2) {
        arch(c,f,mid,1.06,1.04,2.61,.53,white);
        if (isEast) pane(c,f,mid,5.98,1,1.42,.033,2,casing);
        else {
          arch(c,f,mid,5.4,1.09,2.07,.56,aged);
          for (let k=-3;k<=3;k++)
            plane(c.detail,f,mid+k*.152-.073,mid+k*.152+.073,5.37,6.93,.135,wood);
        }
      } else if (isEast && i===1) {
        for (const v of [.295,.705]) arch(c,f,w*v,1.02,1.09,2.73,.555,white);
        for (const v of [.237,.5,.763]) pane(c,f,w*v,5.73,1.22,1.45,.037,3,casing);
        for (let a=0;a<16;a++) {
          const q = j => f.point(mid+Math.cos(j*Math.PI/16)*1.51,7.18+Math.sin(j*Math.PI/16)*.98,.093);
          beam(c.detail,q(a),q(a+1),.081,.11,aged);
        }
        for (const x of [mid-1.51,mid+1.51])
          block(c.detail,f,x-.048,x+.048,5.78,7.28,.032,.114,aged);
      }
    }
  }
  const main = shell(c,s,hall,5.21,.31,'boards','#8f8271','#716b62');
  for (const f of [main[0],main[2]]) {
    trim(f,5.21);
    const w = f.length;
    for (let i=0;i<4;i++) {
      const a = w*i/4, e = a+w/4;
      // Remnants of the darker herringbone cladding under the windows.
      for (let j=0;j<9;j++) {
        const low = .42 + j*.16;
        const v = (e-a)*.5*(1-j/9);
        for (const sign of [-1,1]) {
          const x = (a+e)*.5;
          c.detail.quad(f.point(x,low,.023),f.point(x+sign*v,low,.023),
            f.point(x+sign*Math.max(0,v-.1),low+.146,.023),f.point(x,low+.146,.023),
            j%3 ? aged:corner);
        }
      }
      arch(c,f,(a+e)/2,1.01,.98,2.72,.51,casing,.026);
    }
    for (const x of [.057,.5,.943])
      block(c.detail,f,x*w-.12,x*w+.12,.35,5.02,.02,.2,corner);
  }
  roof(c,s,hall,5.21,1.21,charcoal,'#826f5f',0,.35);
  const entrance = shell(c,s,porch,4.68,.3,'boards','#8d715b','#6e655c');
  roof(c,s,porch,4.68,1.37,'#655b53','#826249',0,.37);
  const f = entrance[3], m = f.length/2;
  trim(f,4.68);
  for (const v of [.21,.79]) pane(c,f,v*f.length,2.16,.76,1.22,.02,2,casing);
  entry(c,f,m,.65,1.54,2.24,'#706d64','#614c3b',2.76,'#584537');
  label(c,f,m,3.58,.062,'ПОКРОВСКИЙ ХРАМ',2.02,.38,'#674d36');
  for (const x of [m-1.43,m+1.43])
    block(c.detail,f,x-.105,x+.105,.3,4.54,0,.128,corner);
  beam(c.detail,f.point(m,5.48,.38),f.point(.03,4.51,.38),.12,.17,corner);
  beam(c.detail,f.point(m,5.48,.38),f.point(f.length-.03,4.51,.38),.12,.17,corner);
}

function oldSchool(c, b) {
  const s = survey(c,b), L = s.width, D = s.depth;
  const strip = [0,L,0,D];
  const fs = shell(c,s,strip,5.2,1.18,'brick','#9c654e','#ddd8c9');
  const brick = col('#854d3c'), light = col('#ac7055'), frame = col('#d3d5c7');
  const front = fs[2];
  for (const [i,f] of fs.entries()) {
    const w = f.length;
    for (const [y,h,out] of [[1.15,.11,.085],[4.59,.082,.095],[4.88,.13,.14],[5.05,.11,.22]])
      block(c.detail,f,0,w,y,y+h,.01,out,y===1.15 ? frame : brick);
    for (let x=.31;x<w-.34;x+=.49)
      plane(c.fine,f,x,x+.264,4.69,4.86,.047,light);
    for (const x of [.02,w-.44]) {
      skin(c.brick,f,x,x+.42,1.22,4.61,.046,'#925740',3.15,2.43);
      plane(c.detail,f,x-.05,x+.47,1.07,1.29,.068,frame);
    }
    for (const x of (i%2 ? [.297,.697] : [.064,.172,.277,.417,.583,.723,.828,.936])) {
      const a = w*x;
      arch(c,f,a,1.65,1.41,2.14,.159,frame);
      for (let j=0;j<7;j++) {
        const x0 = (j-3.5)/3.5, x1 = (j-2.5)/3.5;
        const left = a+x0*.914, right = a+x1*.914;
        const h = q => 3.95-.192*q*q;
        c.fine.quad(f.point(left,h(x0),.05),f.point(right-.012,h(x1),.05),
          f.point(right-.012,h(x1)+.139,.05),f.point(left,h(x0)+.139,.05),j%2?brick:light);
      }
      block(c.fine,f,a-.87,a+.87,1.46,1.552,.044,.19,frame);
      if (x===.828 || (i===0 && x===.172)) {
        pane(c,f,a,.17,1.17,.68,.012,2,frame,'stair');
        plane(c.detail,f,a-.66,a+.66,.925,1,.081,dark);
      } else {
        plane(c.detail,f,a-.57,a+.57,.48,.88,.056,col('#cdc8b9'));
      }
    }
  }
  const m = front.length/2;
  entry(c,front,m,.415,2.01,2.79,'#68747c','#705a46',1.87);
  plane(c.detail,front,m-1.01,m+1.01,3.17,3.72,.07,col('#745338'));
  label(c,front,m,3.18,.112,'КЛУБНАЯ 11',1.17,.322,'#d4c3a5','#524739');
  for (const [u,y,w,h,paint] of [[m+.53,2.45,.89,.38,'#384c75'],
    [m+1.68,2.37,.35,.59,'#d8d4c5'],[m-4.85,2.93,.86,.38,'#682f29']]) {
    block(c.fine,front,u-w*.5,u+w*.5,y-h*.5,y+h*.5,.09,.126,col(paint));
    for (let i=-1;i<=1;i++) {
      const k=i===1?.21:.34;
      plane(c.fine,front,u-k*w,u+k*w,y+i*.067,y+i*.067+.015,.133,w<.5?dark:white);
    }
  }
  block(c.detail,front,m-.194,m+.194,4.22,4.42,.023,.247,iron);
  plane(c.detail,front,m-.14,m+.14,4.238,4.38,.253,white);
  roof(c,s,strip,5.2,1.87,b.roof,b.wall,3.6,.42);
}

function schoolWing(c,b) {
  const s=survey(c,b), L=s.width, D=s.depth;
  const h=b.height;
  const fs=shell(c,s,[0,L,0,D],h,.57,'boards',b.wall,'#80756b');
  for (const [i,f] of fs.entries()) {
    if (i===1) continue;
    for (const fraction of [.25,.75]) pane(c,f,f.length*fraction,1.16,1.13,1.42,.018,2);
    block(c.detail,f,0,f.length,h-.31,h-.17,.01,.133,white);
  }
  roof(c,s,[0,L,0,D],h,1.16,b.roof,b.wall,0,.21);
}

// The plan and entrance photographs at bezbarierov.permkrai.ru/node/26525
// show three low projecting vestibules and exposed aggregate wall panels.
function sharedCentre(c, b) {
  const s = survey(c,b), w = s.width, d = s.depth;
  const h = 6.87, depth = d-2.79;
  const body = [0,w,0,depth];
  const fs = shell(c,s,body,h,.36,'plaster',b.wall,'#82745e');
  const seam = col('#978d7d'), edge = col('#d6ccbb');
  const porch = [0,w/2-2.19,w-4.38];
  for (const [i,f] of fs.entries()) {
    const n = i%2 ? 5 : 12;
    for (let j=1;j<n;j++) {
      const u = j*f.length/n;
      plane(c.detail,f,u-.037,u+.037,.36,h,.009,seam);
      plane(c.detail,f,u+.037,u+.067,.36,h,.011,edge);
    }
    for (const level of [.46,3.32,6.43]) {
      plane(c.b,f,0,f.length,level,level+.15,.012,edge);
      plane(c.detail,f,0,f.length,level+.164,level+.198,.016,seam);
    }
    block(c.detail,f,0,f.length,h-.18,h,-.015,.151,seam);
    for (let j=0;j<n;j++) {
      const u = (j+.5)*f.length/n;
      for (let floor=0;floor<2;floor++) {
        const abovePorch = i===2 && porch.some(a => u>a-.24 && u<a+4.62);
        if (!floor && abovePorch) continue;
        if (i%2 && (j===0 || j===n-1)) continue;
        const large = i%2 ? j===2 : j%3===2;
        const old = floor && (j+2*i)%5;
        pane(c,f,u,1.1+3.09*floor,large ? 2.13:1.52,1.56,0,large ? 3:2,old?col('#887c6a'):white,old?'stair':'hall');
      }
    }
  }
  roof(c,s,body,h,1.58,b.roof,'#918a80',0,.24);
  for (let j=0;j<3;j++) {
    const a = porch[j], e = a+4.38;
    const doors = shell(c,s,[a,e,depth,d],3.07,.19,'plaster','#b9b19f','#807665',[0]);
    const front = doors[2], side = doors[j===0?1:j===2?3:2], u = side.length/2;
    block(c.b,front,-.19,4.56,2.95,3.15,-3.02,.28,iron);
    block(c.detail,front,-.14,4.51,3.11,3.25,-2.99,.24,zinc);
    for (const f of doors.slice(1)) {
      plane(c.detail,f,0,f.length,2.57,2.76,.015,edge);
      plane(c.detail,f,f.length/2-.04,f.length/2+.04,.19,2.6,.018,seam);
    }
    entry(c,side,u,.226,j===1?1.41:1.07,2.11,'#463934','#786d61',1.48);
    if (j===0) {
      label(c,side,u,1.53,.11,'САД',.34,.147,'#d7d5c4','#363531');
      label(c,fs[2],5.97,2.63,.078,'ДЕТСКИЙ САД',1.13,.48,'#cc9b38','#5e4427');
    } else if (j===1) {
      label(c,front,2.18,2.625,.137,'ПОЧТА РОССИИ',3.05,.51,'#205898');
      block(c.detail,front,.27,.96,.841,1.61,.016,.30,col('#235192'));
      plane(c.detail,front,.331,.905,1.419,1.494,.312,iron);
      lettering(c.letters,front,'ПОЧТА',.612,1.145,.319,.494,.171);
    } else {
      plane(c.detail,front,2.049,2.423,1.947,2.319,.039,edge);
      label(c,front,.59,1.58,.042,'21',.58,.56,'#315d53');
    }
  }
}

function entranceArch(c, f, u, width, back, front) {
  // Curved sheet-metal hood set outside the timber gallery.
  const rib = col('#84392e'), metal = col('#9f4939'), r = width*.5;
  const p = (j,d) => f.point(u+r*Math.cos(j*Math.PI/16),2.29+.83*Math.sin(j*Math.PI/16),d);
  for (let i=0;i<16;i++) {
    c.b.quad(p(i,back),p(i+1,back),p(i+1,front),p(i,front),metal);
    for (const d of [back,(back+front)/2,front])
      beam(c.detail,p(i,d),p(i+1,d),.052,.062,rib);
  }
  for (const side of [-1,1]) {
    const x = u+side*(r-.14);
    for (const d of [back,(back+front)/2,front])
      block(c.detail,f,x-.042,x+.042,-.21,2.44,d-.044,d+.044,rib);
    for (const y of [.41,.93,2.31])
      beam(c.detail,f.point(x,y,back),f.point(x,y,front),.063,.067,rib);
    for (let i=0;i<4;i++) {
      const a = back+(front-back)*i/4, b = back+(front-back)*(i+1)/4;
      beam(c.fine,f.point(x,.43,a),f.point(x,.91,b),.032,.038,rib);
      beam(c.fine,f.point(x,.91,a),f.point(x,.43,b),.032,.038,rib);
    }
  }
}

function cafe(c,b) {
  const s=survey(c,b,2), L=s.width, D=16.06;
  const red='#a13931', timber=col('#684431'), beamRed=col('#87382a');
  const main=[0,L,3.47,12.07];
  const fs=shell(c,s,main,4.26,.31,'brick','#bf8a60','#8e5344');
  const rear=shell(c,s,[-3.1,15.05,12.07,D],3.0,.32,'brick','#c88a60','#975943',[0]);
  shell(c,s,[-3.1,0,3.47,12.07],3.0,.32,'brick','#c88a60','#975943',[1]);
  roof(c,s,main,4.26,1.25,red,'#a46f46',0,.35);
  roof(c,s,[-3.1,15.05,12.07,D],3.0,.68,red,'#a26942',0,.24);
  roof(c,s,[-3.1,0,3.47,12.07],3.0,.65,red,'#a26942',0,.24);
  const f=fs[0];
  for (const v of [4.87,8.16,11.45,14.64]) pane(c,f,v,1.08,2.34,1.38,0,3,col('#ede1c8'),'shop');
  for (const v of [2.37,5.95]) pane(c,fs[1],v,1.03,1.87,1.5,.023,2,white,'shop');
  for (const v of [3.71,6.56,12.53,15.37]) pane(c,rear[2],v,1,1.03,1.2,0,2,white);
  entry(c,f,1.66,.286,1.26,2.18,'#ece6da','#6e4731',1.02);
  plane(c.detail,f,1.19,2.11,1.19,2.326,.115,glass);
  label(c,f,1.65,1.63,.127,'ВХОД',.48,.23,'#f0edcb','#372f27');
  // The covered deck occupies the north part of the mapped footprint.
  block(c.b,f,.08,L,.057,.28,.03,3.42,col('#836650'));
  for (let z=.21;z<3.42;z+=.22)
    plane(c.fine,f,.08,L,.28,.293,z,timber);
  const roofPoint=(u,d)=>f.point(u,3.63-.18*d,d);
  c.slate.quad(roofPoint(-.22,.02),roofPoint(L+.32,.02),roofPoint(L+.32,3.8),
    roofPoint(-.22,3.8),col(red),[[0,0],[6,0],[6,1.5],[0,1.5]]);
  beam(c.b,roofPoint(-.22,3.75),roofPoint(L+.32,3.75),.158,.18,beamRed);
  for (const u of [.16,3.26,6.57,9.86,13.14,L-.17]) {
    block(c.b,f,u-.105,u+.105,.28,3.06,3.02,3.23,timber);
    beam(c.detail,roofPoint(u,.02),roofPoint(u,3.75),.15,.138,timber);
    for (const sign of [-1,1]) {
      if (u+sign*.61<-.2 || u+sign*.61>L+.19) continue;
      beam(c.detail,f.point(u,2.28,3.12),f.point(u+sign*.61,2.96,3.12),.139,.139,timber);
    }
  }
  for (const y of [.52,.87,1.24]) block(c.detail,f,3.28,L-.07,y,y+.1,3.18,3.28,timber);
  entranceArch(c,f,1.66,3.13,1.15,4.91);
  const stair=s.rect(.16,3.1,.05,1.8)[0];
  steps(c,stair,stair.length/2,.28,2.56,1.39,{landing:.54,tread:.37});
  // Silhouette letters at the ridge and the smaller sign under the side gable.
  const m=L*.51;
  for (const u of [m-2.45,m,m+2.45])
    block(c.detail,f,u-.035,u+.035,5.12,6.06,-4.12,-4.04,iron);
  for (const y of [5.56,5.965]) block(c.detail,f,m-3.48,m+3.48,y,y+.043,-4.14,-4.05,iron);
  lettering(c.letters,f,'КАФЕ ВИТЯЗЬ',m,5.838,-4.02,6.96,.73,'#b52c23');
  label(c,fs[1],4.3,4.51,.054,'КАФЕ',3.31,.81,'#ece9d5','#285084');
}

// ФАП на Молодёжной. Восточный торец, навес и въезд со стороны развилки.
// Фотографии входной группы — bezbarierov.permkrai.ru/node/26927
function clinic(c, b) {
  const s=survey(c,b), h=b.height, L=s.width, D=s.depth;
  const fs=shell(c,s,[0,L,0,D],h,.205,'plaster',b.wall,'#41536a');
  const f=fs[3], m=f.length*.5, p=f.point;
  const blue=col('#274c93'), accent=col('#244581'), silver=col('#c6c6c1'), yellow=col('#efc831');
  roof(c,s,[0,L,0,D],h,1.02,b.roof,'#31569b',0,.3);
  for (const [i,g] of fs.entries()) {
    const w=g.length;
    for (let x=0;x<w-.04;x+=.154)
      plane(c.fine,g,x,x+.013,.223,h,.008,col('#b5bdbf'));
    for (const a of [0,w-.155]) block(c.detail,g,a,a+.155,.09,h+.02,-.012,.086,accent);
    for (const y of [.18,h-.114]) block(c.detail,g,.01,w,y,y+.105,.01,.114,blue);
    if (i%2) continue;
    for (const v of [.147,.53,.822])
      pane(c,g,v*w,1.36,1.39,1.23,.019,2,white);
    for (const v of [.326,.672])
      block(c.detail,g,v*w-.056,v*w+.056,.193,h,.01,.092,accent);
    for (const x of [.25,w-.26]) {
      block(c.detail,g,x-.046,x+.046,.26,h-.136,.114,.214,blue);
      beam(c.fine,g.point(x,.264,.164),g.point(x,.148,.332),.086,.086,blue);
    }
  }
  const level=(u,d) => {
    const [x,y,z]=p(u,0,d);
    return c.at(x,z)-y;
  };
  const top=Math.max(.39,.386+level(m,2.14)), toe=level(-1.25,.94)+.058;
  const landing=1.69;
  block(c.detail,f,m-.848,m+.848,top,top+2.28,.022,.102,blue);
  for (const x of [m-.93,m+.85]) block(c.fine,f,x,x+.08,top,top+2.36,.05,.15,white);
  plane(c.fine,f,m-.28,m-.259,top,top+2.27,.119,accent);
  block(c.fine,f,m-.085,m+.114,top+.91,top+.957,.102,.187,dark);
  const stops=steps(c,f,m,top,2.41,2.64,{landing,tread:.328,edge:'#325eb2',deck:'#274692'});
  block(c.detail,f,m-1.13,m+1.13,top+.006,top+.018,1.29,1.61,yellow);
  for (let j=1;j<stops.n;j++) {
    const d=landing+j*.328, height=top-j*(top-level(m,stops.run))/stops.n;
    block(c.fine,f,m-1.159,m+1.159,height+.003,height+.019,d-.065,d+.01,yellow);
  }
  for (const x of [m-1.144,m+1.144]) {
    for (const d of [landing,stops.run]) {
      const y=d===landing ? top : level(m,stops.run)+.07;
      beam(c.detail,p(x,y-.09,d),p(x,y+.89,d),.047,.047,silver);
    }
    for (const y of [.57,.89])
      beam(c.detail,p(x,top+y,landing),p(x,level(m,stops.run)+y+.07,stops.run),.051,.051,silver);
  }
  // The side ramp meets the landing directly. Only the two outside edges have rails.
  const start=m-1.196, end=-1.25, z0=.194, z1=1.62;
  c.detail.quad(p(start,top,z0),p(start,top,z1),p(end,toe,z1),p(end,toe,z0),blue);
  for (const z of [z0,z1]) {
    beam(c.detail,p(start,top-.051,z),p(end,toe-.051,z),.075,.123,accent);
    for (const y of [.61,.88]) beam(c.detail,p(start,top+y,z),p(end,toe+y,z),.042,.042,silver);
    for (let j=0;j<=4;j++) {
      const x=start+(end-start)*j/4, t=top+(toe-top)*j/4;
      beam(c.fine,p(x,level(x,z),z),p(x,t+.88,z),.042,.042,silver);
    }
  }
  const foot=z=>{const [x,,v]=p(start,0,z);return [x,v];};
  const ramp=wallFrame(foot(z0),foot(z1),s.y);
  c.collision.flight(ramp,0,ramp.length,(start-end)/12,(start-end)/12,top,(top-toe)/12,12);
  const a=m-1.665, e=m+1.665;
  c.slate.quad(p(a,3.341,0),p(e,3.341,0),p(e,3.063,2.24),p(a,3.063,2.24),blue);
  for (const x of [a,e]) {
    block(c.detail,f,x-.049,x+.049,-.12,3.078,2.032,2.132,blue);
    beam(c.detail,p(x,3.338,.024),p(x,3.071,2.23),.084,.121,blue);
  }
  block(c.detail,f,a,e,2.96,3.075,2.177,2.249,accent);
  label(c,f,m+1.61,2.134,.047,'ФАП',1.116,.594,'#2f5496');
  label(c,f,m-2.15,1.94,.048,'КОПАЛЬНО',1.15,.417,'#9f413f');
  for (let k=0;k<4;k++) plane(c.fine,f,m-.31,m+.31,h+.173+k*.088,h+.225+k*.088,.049,white);
  // Benches, the reserved parking bay and its access aisle.
  for (const x of [2.15,8.48]) {
    const z=6.14, y=level(x,z)+.044;
    for (const u of [x-.84,x+.84]) {
      block(c.detail,f,u-.046,u+.046,y-.09,y+.44,z-.24,z+.24,iron);
      block(c.fine,f,u-.03,u+.03,y+.44,y+.93,z+.216,z+.268,iron);
    }
    block(c.detail,f,x-1.08,x+1.08,y+.42,y+.513,z-.22,z+.22,wood);
    for (const t of [.64,.81]) block(c.fine,f,x-1.05,x+1.05,y+t,y+t+.143,z+.174,z+.23,col('#af844d'));
  }
  const flat=(a,d)=>p(a,level(a,d)+.066,d);
  for (const x of [-2.9,1.04,4.03])
    c.detail.quad(flat(x,7.63),flat(x+.105,7.63),flat(x+.105,11.63),flat(x,11.63),white);
  c.detail.quad(flat(-2.9,7.63),flat(4.14,7.63),flat(4.14,7.72),flat(-2.9,7.72),white);
  const pole=level(-2.62,7.76);
  block(c.detail,f,-2.66,-2.59,pole-.14,pole+2.4,7.71,7.79,zinc);
  label(c,f,-2.62,pole+2.24,7.82,'Р',.49,.54,'#285795');
}


// Each split in the plan was measured on a separate roof. On houses built
// in stages, a low side room and the main log cabin often share a wall.
function canopy(c, f, mid, width, y, depth, color, frame = dark) {
  const a = mid-width/2, e = mid+width/2, p = f.point;
  const b = y-depth*.17;
  c.slate.quad(p(a,y,0),p(e,y,0),p(e,b,depth),p(a,b,depth),col(color));
  plane(c.detail,f,a,e,b-.094,b,depth,frame);
  for (const u of [a+.083,e-.083]) {
    beam(c.detail,p(u,y-.05,0),p(u,b-.05,depth),.068,.095,frame);
    beam(c.fine,p(u,y-.69,0),p(u,b-.03,depth*.86),.047,.064,frame);
  }
}

function duplex(c, b) {
  const s = survey(c,b), L=s.width, D=s.depth, h=b.height;
  const [portion,second,step] = b.breakRoof, cut=portion*L;
  const trim=col(b.trim), accent=trim.clone().multiplyScalar(.76);
  const gable=b.gable??b.wall, rise=b.rise;
  const first=h-Math.max(0,step);
  const fs=s.rect(0,L,0,D);
  for (const [a,e,top,paint,join] of [[0,cut,first,b.roof,1],[cut,L,first+step,second,3]]) {
    const box=[a,e,0,D], span=e-a;
    const body=shell(c,s,box,top,.38,b.finish,b.wall,'#787365',[join]);
    roof(c,s,box,top,rise,paint,gable,0,.125);
    for (const i of [0,2]) {
      const f=body[i];
      for (const x of [0,span-.103]) plane(c.detail,f,x,x+.103,.36,top-.08,.019,trim);
      const reserved=b.front===i;
      const n=span>8.1 ? 3 : span>4.35 ? 2 : 1;
      for (let k=0;k<n;k++) {
        const u=(k+.5)*span/n;
        const nearSeam=Math.abs((i===0?a+u:e-u)-cut);
        if (reserved && nearSeam<1.65) continue;
        pane(c,f,u,.99,Math.min(1.15,span/n-.66),Math.min(1.37,top-1.18),0,2,trim);
      }
      plane(c.detail,f,0,span,top-.2,top-.115,.021,accent);
    }
    const end=join===1?3:1, f=fs[end];
    const n= b.streetSide===end ? 3 : 2;
    for (let i=0;i<n;i++) {
      const u=D*(i+.5)/n;
      if (b.front!==end || Math.abs(u-D/2)>1.48) pane(c,f,u,1.05,1.11,Math.min(top-1.25,1.35),0,2,trim);
    }
    plane(c.detail,f,0,D,top-.17,top-.055,.058,trim);
    if (b.attic!=='blind') {
      if (b.attic==='vent') plane(c.detail,f,D*.5-.24,D*.5+.24,top+.48,top+.72,.032,dark);
      else pane(c,f,D*.5,top+.33,.76,.84,0,2,trim);
    }
    if (span>5.2)
      chimney(c,fs[0],a+span*.62,top+rise-.91,-D*.47,1.43,join===1?'#87553d':'#9d8d79');
  }
  const f=fs[b.front], u=b.front%2 ? D/2 : b.front===2 ? L-cut : cut;
  entry(c,f,u,.365,1,1.99,'#675345',b.trim,b.stairRoom??1.49);
  canopy(c,f,u,1.89,2.67,.9,second,accent);
}

// Vertical boarding, a lower strip of alternating diagonals and projecting
// window crowns are conspicuous on the old houses on both sides of the river.
function verticalSiding(c,f,a,e,paint){
  const p=f.point,w=f.length,u=w/2.65,v=(e-a)/2.43;
  c.boards.quad(p(0,a,.009),p(w,a,.009),p(w,e,.009),p(0,e,.009),col(paint),
    [[0,0],[0,u],[v,u],[v,0]]);
}

function oldCarpentry(c, f, base, eave, paint, pale) {
  const w=f.length, flat=col(paint), shade=flat.clone().multiplyScalar(.65);
  const count=Math.round(w/.204);
  const low=base+.69;
  verticalSiding(c,f,low,eave,flat);
  for (let j=0;j<count;j++){
    const a=w*j/count, e=w*(j+1)/count;
    plane(c.fine,f,a,a+.024,low,eave,.016,shade);
    if (!(j%3)) plane(c.fine,f,a+.024,e-.015,low,eave,.013,flat);
  }
  for (const [y,h] of [[base,.105],[low,.102],[eave-.15,.11]]) {
    block(c.detail,f,-.03,w+.03,y,y+h,0,.131,shade);
    plane(c.fine,f,0,w,y+h-.024,y+h+.012,.138,pale);
  }
  const n=Math.ceil(w/1.45);
  for(let i=0;i<n;i++){
    const a=w*i/n, d=w/n;
    for(let j=0;j<6;j++){
      const p=a+(j+.15)*d/6, e=p+.64;
      const end=Math.min(a+d,e), t=(end-p)/.64;
      beam(c.fine,f.point(p,i%2?base+.1:low,.057),
        f.point(end,i%2?base+.1+.575*t:low-.575*t,.057),.04,.045,shade);
    }
  }
}

function woodenFront(c,b){
  const old=b.village==='Лещёвка', s=survey(c,b), L=s.width,D=s.depth,h=b.height;
  const box=[0,L,0,D], fs=shell(c,s,box,h,.42,'boards',b.wall,'#827061');
  const casing=col(old?'#dbd4bc':'#d4cbb5'), board=col(old?'#756352':'#64452f');
  roof(c,s,box,h,old?2.49:2.73,b.roof,old?'#887665':'#694e39',0,.49);
  for (const [i,f] of fs.entries()) {
    const w=f.length;
    for(const x of [0,w-.31]) {
      block(c.detail,f,x,x+.31,.32,h-.05,0,.125,board);
      plane(c.fine,f,x+.065,x+.24,.5,h-.28,.136,col(b.wall));
    }
    if(i===2){
      oldCarpentry(c,f,.55,h-.11,b.wall,col(old?'#beb39c':'#a68c66'));
      const positions=old?[.135,.37,.59,.819]:[.108,.228,.348,.601,.759,.878];
      for(const part of positions){
        const u=w*part;
        if(old){
          arch(c,f,u,1.395,1.22,1.76,.147,casing,.046);
          const ochre=col('#c5a06c');
          for(let j=0;j<9;j++){
            const a=(j-4.5)/4.5, e=(j-3.5)/4.5;
            const y=v=>3.37-v*v*.18;
            c.fine.quad(f.point(u+a*.885,y(a),.139),f.point(u+e*.885,y(e),.139),
              f.point(u+e*.885,y(e)+.146,.139),f.point(u+a*.885,y(a)+.146,.139),j%2?ochre:board);
          }
          for(const k of [-1,1])block(c.detail,f,u+k*.83-.073,u+k*.83+.073,3.035,3.515,.081,.202,board);
        }else{
          pane(c,f,u,1.415,1.124,1.574,.041,2,casing);
          block(c.detail,f,u-.765,u+.765,3.081,3.203,.032,.154,board);
          for(const dy of [.29,.68])plane(c.fine,f,u-.55,u+.55,1.4+dy,1.436+dy,.152,casing);
        }
      }
      for (const j of old?[.245]:[.434,.501])
        block(c.detail,f,j*w-.125,j*w+.125,.37,h,.01,.178,board);
    } else if(i%2){
      if(old && i===3) entry(c,f,w*.53,.39,1.08,2.14,'#66533e','#927f69',1.55);
      else for(const x of [.28,.675])pane(c,f,x*w,1.4,1.01,1.46,.03,2,casing);
      pane(c,f,w*.51,h+.42,.67,.73,.026,2,casing);
    } else if (!old) {
      for (const x of [.23,.77])entry(c,f,w*x,.412,1.03,2.04,'#74563d','#a88e73',1.29);
      for(const x of [.106,.366,.58,.9])pane(c,f,w*x,1.28,1.14,1.425,.031,2,casing);
    } else for (const x of [.18,.512,.78])pane(c,f,w*x,1.3,1.16,1.455,.031,2,casing);
  }
  chimney(c,fs[0],L*.34,h+1.34,-D*.49,1.83);
  if(!old)chimney(c,fs[0],L*.73,h+1.29,-D*.52,2.04);
}

// Копально, Заручейская, 10. Tall plinth, pale boarded frieze and
// blue-green architraves under a deep hipped roof.
function zaruchie(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height,box=[0,L,0,D];
  const fs=shell(c,s,box,h,1.12,'boards',b.wall,'#d1c6aa');
  const blue=col('#578b95'),warm=col('#ece0c0'),plank=col('#a29674');
  roof(c,s,box,h,2.38,b.roof,b.wall,3.97,.58);
  for(const [i,f]of fs.entries()){
    const w=f.length, front=i===3;
    for(const x of [0,w-.33])block(c.detail,f,x,x+.33,.97,h,-.013,.149,warm);
    for(const y of [1.02,1.77,h-.3])plane(c.detail,f,.12,w-.12,y,y+.075,.06,plank);
    for(let k=0;k<w-.97;k+=.235)
      beam(c.fine,f.point(k+.26,1.09,.021),f.point(k+.91,1.75,.021),.032,.04,warm);
    verticalSiding(c,f,1.815,h-.24,b.wall);
    for(let k=.47;k<w-.45;k+=.214)plane(c.fine,f,k,k+.018,1.88,h-.26,.026,plank);
    const points=front?[.174,.512,.837]:i===1?[.237,.707]:[.381,.734];
    for(const t of points){
      const x=w*t;
      plane(c.b,f,x-.699,x+.699,1.924,3.644,.04,blue);
      pane(c,f,x,2.087,1.008,1.408,.04,2,white);
      block(c.detail,f,x-.736,x+.736,3.638,3.734,.051,.124,warm);
    }
    if(i===0||i===2){
      pane(c,f,w*.54,.327,.94,.345,.014,2,blue);
      pane(c,f,w*.121,2.432,.462,.445,.038,1,blue);
    }
  }
  entry(c,fs[1],D*.49,.513,1.09,2.165,'#b7aa8f','#e4d8bc',1.91);
  canopy(c,fs[1],D*.49,1.932,3.023,1.23,'#67615b');
  chimney(c,fs[0],L*.59,h+1.22,-D*.44,1.594);
}

// Клубная. Free-standing silicate brick building on the bend.
function clubCorner(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height,box=[0,L,0,D];
  const fs=shell(c,s,box,h,.32,'brick',b.wall,'#887d68');
  const paint=col('#536468');
  roof(c,s,box,h,2.21,b.roof,'#645c56',0,.29);
  for(const [i,f]of fs.entries()){
    const w=f.length;
    plane(c.detail,f,0,w,h-.183,h-.064,.038,col('#8f6d55'));
    for(const x of (i%2?[.29,.691]:[.142,.361,.674,.875]))
      pane(c,f,x*w,1.09,1.22,1.583,.017,2,paint);
  }
  entry(c,fs[0],L*.517,.387,1.255,2.179,'#865638','#6a5140',1.61);
  canopy(c,fs[0],L*.517,2.043,2.974,1.224,'#3e8297',col('#416d78'));
  chimney(c,fs[0],L*.858,h+1.22,-D*.5,1.62);
}


// The half-gable porch and the low red lean-to fit inside the measured
// building, so the steps do not protrude into the next unit of the row.
function mintEntry(c,b){
  const s=survey(c,b), L=s.width,D=s.depth,h=b.height;
  const e=L-2.38, body=[0,e,0,D];
  const fs=shell(c,s,body,h,.395,'brick','#cbc4b0','#908273');
  roof(c,s,body,h,2.55,b.roof,'#604d3f',0,.12);
  for(const i of [0,2]) {
    for(const t of [.242,.589])pane(c,fs[i],t*e,1.09,1.12,1.41,.01,2);
  }
  pane(c,fs[3],D*.46,1.22,1.26,1.34,.03,2);
  for (let x=.51;x<D-.51;x+=.188) {
    const v=1-Math.abs(x-D/2)/(D/2);
    plane(c.fine,fs[1],x,x+.036,h,h+2.28*v,.021,col('#493f39'));
  }
  plane(c.detail,fs[1],D*.5-.323,D*.5+.323,h+1.131,h+1.444,.047,dark);
  const turn=D*.639;
  const porch=shell(c,s,[e,L,D-turn,D],2.788,.39,'boards','#8ec6ad','#998d7b',[3]);
  const front=porch[1];
  pane(c,front,turn*.303,1.253,1.219,1.118,.014,3,col('#d2dfcf'));
  entry(c,front,turn-.976,.45,1.016,1.994,'#71b6aa','#428474',1.65);
  verticalSiding(c,front,.42,2.743,'#8ec6ad');
  for (let x=.081;x<turn-.03;x+=.134)
    plane(c.fine,front,x,x+.013,.44,2.72,.012,col('#5e9986'));
  const rusty=col('#854636'), lean=shell(c,s,[e,L,0,D-turn],2.104,.143,'metal','#905443','#6f5c4d',[2,3])[1];
  plane(c.detail,lean,.093,lean.length-.086,.187,2.066,.043,rusty);
  plane(c.fine,lean,lean.length*.5-.029,lean.length*.5+.029,.185,2.07,.063,dark);
  for (const [a,g,y,t] of [[D-turn,D,3.14,2.785],[0,D-turn,2.681,2.11]]) {
    const at=s.at;
    c.slate.quad(at(e-.03,a,y),at(e-.03,g,y),at(L+.176,g,t),at(L+.176,a,t),col('#736960'));
    for (const v of [a,g])
      c.detail.face(at(e,v,y),at(L,v,t),at(e,v,t),a?wood:rusty);
  }
  const pipe=fs[0];
  block(c.detail,pipe,2.28,2.47,h+.96,h+3.5,-D*.51,-D*.51+.18,zinc);
}

// Лещёвка. A steep modern gable, twin upper windows, triangular braces
// and a group of flues carried up the left corner above the roof.
function steepCottage(c,b){
  const s=survey(c,b,1), L=s.width,D=s.depth,h=b.height;
  const body=[0,L,0,D], dark=col('#4c3734'), rim=col('#796559');
  const fs=shell(c,s,body,h,.31,'brick',b.wall,'#684538');
  roof(c,s,body,h,3.52,b.roof,b.wall,0,.42);
  for(const [i,f] of fs.entries()){
    const w=f.length;
    for(const a of [0,w-.11])plane(c.detail,f,a,a+.11,.29,h,.032,dark);
    if(i%2){
      for(const t of [.324,.677]){
        pane(c,f,w*t,h+.087,1.354,1.495,.025,2,dark);
        block(c.fine,f,w*t-.849,w*t+.849,h-.118,h-.034,.047,.173,dark);
      }
    }else{
      for(const t of [.217,.716])pane(c,f,w*t,1.295,1.266,1.289,.024,2,dark);
    }
  }
  const f=fs[1], x=D*.718;
  pane(c,f,D*.266,.941,1.377,1.524,.016,2,dark);
  pane(c,fs[3],D*.324,1.018,1.19,1.431,.02,2,dark);
  entry(c,f,x,.443,1.121,2.128,'#533e37','#372d2c',2.19);
  const l=x-1.163, r=x+1.136, p=f.point;
  block(c.detail,f,l,r,.33,.454,.028,1.409,rim);
  for(const a of [l,r]) {
    block(c.detail,f,a-.06,a+.06,.279,2.763,1.334,1.45,dark);
    beam(c.detail,p(a,1.26,.046),p(a,1.26,1.4),.081,.093,dark);
    for(const t of [0,1])
      beam(c.detail,p(a,.497+t*.703,.072),p(a,1.2-t*.703,1.372),.055,.061,dark);
  }
  canopy(c,f,x,2.596,3.049,1.601,b.roof,dark);
  for(const [i,t] of [.178,.463,.73].entries()){
    const x=D-t;
    const y=1.763+i*.239, end=h+3.062+i*.137;
    beam(c.detail,p(x,y,0),p(x,y,.35),.079,.089,zinc);
    beam(c.detail,p(x,y,.345),p(x,end,.345),.12,.12,white);
    for(let a=y+.36;a<end;a+=.95)
      block(c.fine,f,x-.079,x+.079,a,a+.043,.265,.42,zinc);
    block(c.detail,f,x-.102,x+.102,end,end+.095,.244,.443,iron);
  }
}

// Нижнее Калино. Former red brick infirmary photographed in 2017.
// The site is inferred from the isolated old hip roof on the river road.
function oldInfirmary(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height,box=[0,L,0,D];
  const fs=shell(c,s,box,h,.24,'brick',b.wall,'#94644e'), lip=col('#975c45');
  roof(c,s,box,h,2.254,b.roof,b.wall,4.42,.56);
  for(const [i,f]of fs.entries()){
    const w=f.length;
    for (const y of [3.028,3.524,h-.427,h-.24])block(c.detail,f,0,w,y,y+.083,.015,.119,lip);
    for(const x of [.026,w-.532]){
      skin(c.brick,f,x,x+.508,.39,h-.22,.052,'#ad6c4c',3.15,2.43);
      for(let t=.704;t<h-.58;t+=.52)plane(c.fine,f,x,x+.527,t,t+.043,.064,lip);
    }
    const lights=i===1?[.151,.377,.606,.832]:i===2?[.233,.77]:[.153,.38,.609,.841];
    for(const t of lights){
      const mid=w*t;
      for(const y of [1.023,4.316]){
        arch(c,f,mid,y,1.025,1.548,.119,white,.012);
        for(const a of [-.589,.589])plane(c.detail,f,mid+a-.078,mid+a+.078,y,y+1.478,.082,white);
        block(c.detail,f,mid-.716,mid+.716,y-.143,y-.056,.017,.169,lip);
      }
    }
  }
  entry(c,fs[2],L/2,.348,1.343,2.309,'#685748','#d3cab1',1.464);
  chimney(c,fs[0],L*.508,h+1.207,-D*.498,1.626,'#955739');
  block(c.detail,fs[0],1.19,1.74,h+.44,h+.67,-1.22,-.723,dark);
}

// Казаево. Separate garage eaves follow the notch in the two Mostovaya
// Street plans. The houses on either side have different numbers of floors.
function mostovaya(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height;
  const two=b.levels===2;
  const split=two?6.57:9.356;
  const main=[split,L,0,D], garage=[0,split,0,D-(two?1.508:1.14)];
  const fs=shell(c,s,main,h,.397,'brick',b.wall,'#938478');
  roof(c,s,main,h,two?2.88:3.394,b.roof,b.wall,two?3.51:1.23,.272);
  const g= shell(c,s,garage,2.965,.18,'brick',two?'#bcb5ab':'#beae9f','#807870',[1]);
  roof(c,s,garage,2.965,1.375,two?'#6f7580':'#9a8e88','#817969',0,.199);
  const door=g[2], m=door.length/2;
  for(const t of (two?[m]:[m-.243*split,m+.243*split])){
    const paint=col(two?'#535860':'#66554c');
    skin(c.metal,door,t-1.46,t+1.46,.085,2.488,.033,paint);
    for(let k=0;k<11;k++)plane(c.fine,door,t-1.456,t+1.456,.182+k*.204,.21+k*.204,.052,iron);
    plane(c.detail,door,t-.16,t+.16,.762,.836,.074,dark);
  }
  for (const [i,f]of fs.entries()){
    const w=f.length;
    for(const x of [.018,w-.224])plane(c.detail,f,x,x+.202,.33,h,.037,white);
    if(two)plane(c.detail,f,0,w,3.075,3.224,.037,col('#ad9987'));
    for(let k=0;k<b.levels;k++){
      if (!k&&i===3) continue;
      for(const part of [.172,.506,.814]){
        if(i===2&&!k&&part===.506)continue;
        pane(c,f,part*w,1.019+2.927*k,1.519,1.436,.016,2,white);
      }
    }
  }
  const front=fs[2];
  entry(c,front,front.length*.506,.364,1.207,2.239,'#654f44','#e5dccc',1.788);
  canopy(c,front,front.length*.506,2.48,2.984,1.439,two?'#666c73':'#98635c');
  chimney(c,fs[0],(L-split)*.535,h+1.958,-D*.492,two?1.405:2.014);
}


// Мульково. The little club has a boarded front, a high glazed transom
// above the painted gates and a second door on the whitewashed gable.
function mulkovoClub(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height;
  const body=[0,L,1.03,D], fs=shell(c,s,body,h,.159,'plaster',b.wall,'#90897f');
  const a=L*.252,e=L*.722, blue=col('#578da6');
  const lobby=shell(c,s,[a,e,0,1.03],h,.126,'boards','#8d897d','#706a61',[2]);
  roof(c,s,[0,L,0,D],h,2.082,b.roof,'#706557',0,.437);
  const f=lobby[0],w=e-a,m=w/2;
  for (const [x,y]of [[.073,m-.554],[m+.554,w-.073]]){
    skin(c.boards,f,x,y,.145,2.422,.041,blue,2.31,2.22);
    plane(c.b,f,x,y,2.43,3.069,.044,glass);
    for(let i=0;i<5;i++){
      const u=x+i*(y-x)/4;
      plane(c.detail,f,u-.04,u+.04,2.395,3.116,.071,wood);
    }
    for (const h of [.296,1.57,2.369])plane(c.fine,f,x,y,h,h+.063,.084,col('#437797'));
  }
  entry(c,f,m,.164,1.01,2.242,'#91afc0','#95bacd',1.173);
  plane(c.detail,f,m-.691,m-.648,.146,2.43,.061,col('#a189a3'));
  block(c.detail,f,0,w,3.035,3.168,.041,.191,wood);
  for(const u of [0,.18,.38,.58,.78,.98]){
    const x=.042+u*(w-.078);
    beam(c.fine,f.point(x,3.141,.042),f.point(x,h+.143,.024),.073,.125,dark);
  }
  for(const i of [1,3]){
    const side=fs[i];
    plane(c.detail,side,0,side.length,h-.13,h-.042,.032,wood);
    plane(c.detail,side,side.length*.5-.216,side.length*.5+.216,h+.24,h+.56,.071,dark);
  }
  entry(c,fs[3],fs[3].length*.33,.281,1.072,2.125,'#638798','#c1cbc4',1.46);
  for(const x of [L*.22,L*.641])pane(c,fs[2],x,1.309,1.175,1.236,.018,2,col('#b8b9b5'));
}

function longBrickWing(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height;
  const fs=shell(c,s,[0,L,0,D],h,.14,'brick','#b6b4a5','#7b7670');
  const front=fs[2], cut=L*.49;
  roof(c,s,[0,cut,0,D],h,1.84,'#8195a8','#978d82',0,.22);
  roof(c,s,[cut,L,0,D],h+.092,1.79,'#865d55','#958578',0,.215);
  for (const [i,f]of fs.entries()){
    const w=f.length;
    skin(c.brick,f,0,w,.148,.824,.019,i===2?'#6ca5bf':'#a8a393',3.15,2.43);
    skin(c.brick,f,0,w,.824,2.685,.017,i===2?'#d9d8d2':'#c1bfb1',3.15,2.43);
    plane(c.detail,f,0,w,h-.12,h-.036,.044,iron);
    if(i%2)continue;
    for(let j=0;j<12;j++){
      const u=(j+.5)*w/12;
      if(i===2 && (j===3||j===9)){
        entry(c,f,u,.368,1.032,2.156,'#8b9496','#cccabe',1.671);
        plane(c.fine,f,u-.289,u+.289,1.77,1.927,.105,iron);
      }else if(j!==0 && j!==11)
        pane(c,f,u,1.043,j%3===2?1.747:1.418,1.381,.027,2,j%4?white:col('#8a8779'));
    }
  }
  const plaque=L*3.5/12-1.002;
  plane(c.detail,front,plaque-.197,plaque+.197,1.376,1.863,.074,col('#934537'));
  for(let i=0;i<4;i++)
    plane(c.fine,front,plaque-.136,plaque+.136,1.517+i*.071,1.532+i*.071,.08,col('#e8ceaa'));
  block(c.detail,front,L*.48,L*.535,h+.95,h+2.82,-D*.478,-D*.348,zinc);
  block(c.detail,front,L*.47,L*.545,h+2.803,h+2.964,-D*.491,-D*.338,iron);
  chimney(c,fs[0],L*.79,h+1.26,-D*.56,1.123);
}

// The long row over the southern lane has four different sheet roofs.
function mulkovoRow(c,b){
  const s=survey(c,b),L=s.width,D=s.depth;
  const colors=['#a94536','#b34d3f','#879aa9','#406f9f'];
  const edges=[0,.221,.446,.71,1].map(t=>t*L);
  for(let i=0;i<4;i++){
    const a=edges[i],e=edges[i+1],box=[a,e,0,D],w=e-a,h=b.height+[.12,0,.23,.16][i];
    const paint=i<2?'#bfa588':i===2?'#c5c6b2':'#abbfc3';
    const fs=shell(c,s,box,h,.404,'brick',paint,'#837b72',
      i===0?[1]:i===3?[3]:[1,3]);
    roof(c,s,box,h,2.28,colors[i],paint,0,.122);
    const facing=fs[0], u=w*.218;
    entry(c,facing,u,.383,1.044,2.092,'#655748','#e6dccb',b.stairRoom??1.696);
    canopy(c,facing,u,1.75,2.82,1.05,colors[i]);
    for(const x of [.492,.794])pane(c,facing,w*x,1.078,1.314,1.486,.02,2,white);
    for(const x of [.253,.654])pane(c,fs[2],w*x,1.19,1.31,1.39,.023,2,white);
    if(i===0||i===3) {
      const side=fs[i===0?3:1];
      for(const x of [.23,.59,.79])pane(c,side,x*D,1.159,1.202,1.369,.016,2,white);
      pane(c,side,D*.511,h+.37,.759,.703,.017,2,white);
    }
    chimney(c,facing,w*.62,h+1.302,-D*.51,1.382);
  }
}

// Long, low individual packs of timber, on runners, with ventilation gaps
// at each layer. All points stay inside the stockyard footprints.
function timberStock(c,b){
  const s=survey(c,b),L=s.width,D=s.depth;
  const f=s.rect(0,L,0,D)[0], weathered=b.roof==='#4a443f';
  const colors=(weathered?['#504a41','#595142','#625646']:['#b49d77','#c5a878','#a78c69']).map(col);
  const n=Math.max(1,Math.round(L/6.4)), span=L/n;
  const lanes=Math.max(1,Math.round(D/3.44));
  for(let i=0;i<n;i++){
    const a=i*span+.12,e=(i+1)*span-.12;
    for(let j=0;j<lanes;j++){
      const v0=-D*(j+1)/lanes+.129,v1=-D*j/lanes-.129;
      const top=b.height-((i+j)%3)*.113;
      for(const u of [a+.53,e-.53])block(c.b,f,u-.116,u+.116,s.bottom,.213,v0,v1,wood);
      for(let k=0;k<3;k++){
        const h=.2+(top-.2)*k/3;
        block(c.b,f,a,e,h,h+(top-.2)/3-.04,v0,v1,colors[(i+j+k)%3]);
      }
      for(const v of [(v0*2+v1)/3,(v1*2+v0)/3])
        plane(c.fine,f,a,e,top-.084,top-.054,v,wood);
      for(const u of [a+.75,e-.75])block(c.fine,f,u-.035,u+.035,.2,top-.036,v0-.012,v1+.012,iron);
    }
  }
}

// Former school wing on Klubnaya. Exposed silicate brick above the old
// whitewash and a low walled stoop at the second-floor library entrance.
function library(c,b){
  const s=survey(c,b),L=s.width,D=s.depth,h=b.height;
  const body=[0,L,0,D], fs=shell(c,s,body,h,.31,'brick',b.wall,'#897965');
  roof(c,s,body,h,2.05,b.roof,b.wall,1.837,.262);
  for(const [i,f]of fs.entries()){
    const w=f.length;
    skin(c.brick,f,0,w,.32,3.34,.014,'#d8d4c7',3.15,2.43);
    block(c.detail,f,0,w,3.312,3.442,.016,.092,col('#b5ad9b'));
    block(c.detail,f,0,w,h-.18,h-.09,.012,.154,wood);
    const n=i%2?4:9;
    for (let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      if(i===0&&j===1){
        entry(c,f,x,.688,1.26,2.345,'#9a6637','#c4b697',2.367);
        for(const a of [x-1.345,x+1.095]) {
          block(c.detail,f,a,a+.25,-.266,1.01,.037,1.854,col('#bcbaae'));
          block(c.fine,f,a-.051,a+.301,1.015,1.086,0,1.906,zinc);
        }
        label(c,f,x+1.126,1.923,.083,'БИБЛИОТЕКА',.725,.313,'#863c30');
        label(c,f,x+1.126,1.653,.083,'№ 11',.725,.236,'#863c30');
      }else if(i!==3&&!(i===0&&j===0))
        pane(c,f,x,1.089,1.487,1.536,.023,3,col('#9d927c'));
      if (i!==3||j===0||j===3)
        pane(c,f,x,4.125,1.535,1.57,.015,3,j%2?white:col('#928773'));
    }
  }
}


const models = {
  '1028671640':mostovaya, '1028671641':mostovaya,
  v2kpc825x958:woodenFront, v2kpc527x986:clubCorner, v2kpc646x672:mintEntry,
  v2kpn802x575:zaruchie, v2lsw1272x355:woodenFront, v2lsw433x225:steepCottage,
  v2nk1366x680:oldInfirmary, v2mlw1883x74:mulkovoClub, v2mlw2127x617:mulkovoRow,
  v2mlw2180x193:longBrickWing,
  '487499809':sharedCentre, '1238033205':cafe,
  v2kpc332x782:clinic, v2kpt574x272:timberChurch, v2kpt411x294:oldSchool,
  v2kpt356x382:library, v2kpt483x267:schoolWing, v2kpt319x337:schoolWing
};

export function detail(cell,ground,context,plan) {
  for (const b of plan.buildings) {
    if (!b.custom) continue;
    const model=b.breakRoof?duplex:b.id.startsWith('a2brs')?timberStock:models[b.id];
    if (model) model(cell(...b.p[0]),b);
  }
}
