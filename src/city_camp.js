// Лямино, восточная часть посёлка. У малых контуров на Гагарина метки
// university относятся к срубам, сараям и гаражу в частных дворах.
// Постройка на Матросова, 22 видна из-за штакетника с улицы Калинина.
import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe } from './plant.js';
import { light, paint, tone } from './newtown_forms.js';
import { apron, point, rectangle, rel, ribs } from './fox_base_forms.js';
import { at, body, boards, dark, datum, flue, inlet, iron, lean, logs, obstacle, pitch, pole, slate, span, timber, verge } from './city_camp_forms.js';
import { workshop } from './city_camp_workshop.js';
import { vacant, westEnd } from './city_camp_kirpichnaya.js';

const sheds={
  '428482243':workshop,
  '428747183':westEnd,
  '428615024':vacant,
  '428743387':pushkina,
  '428743386':garage,
  '428743371':whiteGable,
  '428743399':store,
  '428743389':plankShed,
  '428743395':greenGate,
  '428743398':novoselov,
  '428760664':matrosova,
};
export const cityCampIds=new Set(Object.keys(sheds));
// Each solid wall group registers its own occupied area. This leaves the
// loading canopy, the gaps between outbuildings and the cleared plots open.
export const cityCampOpen=cityCampIds;
export function cityCampModel(c,key,ring){
  sheds[key](c,ring);
}

function plankBox(c,f,box,h,wall){
  const faces=body(c,f,box,h,wall);
  for(const face of faces)boards(c,face,h,wall,.12);
  return faces;
}
function firewood(c,f,x,d,len){
  const y=rel(c,f,x,d)+.104;
  c.detail(n=>{
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const u=x-.27+.181*j,v=y+i*.163;
      pipe(n,[f.point(u,v,d-len+.086*Math.sin(i)),f.point(u,v,d+.063*Math.sin(j+3*i))],
        .08,tone('#896344',.81+.21*Math.cos(i+2*j)),7,true);
    }
  });
  obstacle(c,f,x-.36,x+.36,d-len,d+.06);
}

function pushkina(c,r){
  // The low log store in 2013 has a broad timber loft by August 2025.
  const f=datum(c,r,2),box=[.09,7.42,-10.52,-.14];
  const [face,,back]=plankBox(c,f,box,4.37,'#61493b');
  lean(c,f,box,4.37,.48,'#69645a','#b29672',.12);
  for(const g of [face,back]){
    plane(c.b,g,0,g.length,2.47,4.41,.028,paint('#b5976e'));
    c.detail(n=>{
      for(let h=2.51;h<4.39;h+=.15)plane(n,g,0,g.length,h,h+.018,.04,paint('#6c5541'));
    });
  }
  light(c,face,5.52,3.02,1.38,.78,1,3,'#715943');
  light(c,face,2.14,2.82,.81,1.21,1,0,'#83664e');
  inlet(c,face,2.27,1.2,2.08,'#614737');
  block(c.b,face,.14,7.19,2.36,2.48,.025,.31,paint('#7e674b'));
  for(const u of [.28,3.56,6.98])block(c.b,face,u-.059,u+.059,-.071,2.38,.035,.156,paint(timber));
  firewood(c,f,6.5,1.29,1.26);
  const near=pole(c,f,.53,1.84),lamp=pole(c,f,-3.82,3.91,true);
  span(c,near,lamp);
  c.detail(n=>beam(n,near[0],f.point(.41,4,-.05),.022,.022,iron));
  verge(c,f,[3.69,5.72,.23,2.06],.66,27,384);
  verge(c,f,[-4.55,-1.58,.68,4.68],.89,67,618);
}

function garage(c,r){
  const f=datum(c,r,3),box=[.08,5.08,-4.47,-.44];
  const [face]=body(c,f,box,2.35,'#8c614f');
  pitch(c,f,box,2.35,.52,'#979790','#944345',true,.114,.18);
  const bottom=Math.max(...[.4,2.54,4.8].map(x=>rel(c,f,x,-.22)))+.056;
  block(c.b,face,.28,4.66,bottom-.04,bottom+2.12,.02,.064,dark);
  plane(c.b,face,.35,2.44,bottom,bottom+2.03,.091,paint('#684438'));
  plane(c.b,face,2.5,4.59,bottom,bottom+2.03,.091,paint('#a15e39'));
  block(c.b,f,.01,5.21,0,1.62,-.07,.012,paint('#654133'));
  for(const x of [.025,2.57,5.16])block(c.b,f,x-.055,x+.055,-.06,1.71,-.11,.04,iron);
  c.detail(n=>{
    for(let j=.12;j<5.1;j+=.13)plane(n,f,j,j+.021,0,1.62,.019,paint('#815646'));
  });
  obstacle(c,f,0,5.2,-.083,.035);
  apron(c,rectangle(f,.28,4.87,.02,3.79),'#a4977a',.058);
  verge(c,f,[-1.61,.14,.38,2.82],.67,35,107);
}
function whiteGable(c,r){
  const f=datum(c,r,2),box=[1.38,7.77,-3.61,-.04];
  const walls=body(c,f,box,2.32,'#684d37');
  logs(c,walls,2.32,'#8b6b4b',3);
  pitch(c,f,[.13,7.77,-3.61,-.04],2.32,1.93,'#bbb9ad','#ded9c9',false,.235,.153);
  inlet(c,walls[3],1.86,1.07,1.97,'#a56239');
  flue(c,f,5.46,-1.03,2.98,4.67,true);
  block(c.b,f,.09,1.39,-.14,.109,-3.64,-.04,paint('#8d8071'));
  for(const d of [-3.48,-.19])beam(c.b,at(c,f,.23,d,.04),f.point(.23,2.32,d),.108,.11,paint('#8f6541'));
  block(c.b,f,.18,.28,2.14,2.28,-3.66,-.02,paint('#e2dfcf'));
  block(c.b,f,.16,1.39,.11,1.38,-.186,-.053,paint('#845333'));
  obstacle(c,f,.13,1.39,-.186,-.04);
  verge(c,f,[1.55,7.73,.19,.72],.41,20,196);
}
function store(c,r){
  const f=datum(c,r,1),a=[.14,4.39,-10.62,-3.36],b=[4.56,8.48,-6.45,-1.97];
  const [wall]=plankBox(c,f,a,2.34,'#82634c');
  lean(c,f,a,2.34,.59,'#776355',timber);
  inlet(c,wall,2.09,1.48,1.96,'#795a43');
  plankBox(c,f,b,2.24,'#675143');
  lean(c,f,b,2.24,.39,'#766753',timber);
  // Lean-to and the wire run on the road side of the two timber stores.
  const col=paint('#786453'),mesh=paint('#625f54');
  lean(c,f,[4.57,8.49,-1.98,-.08],1.69,.49,'#81776c',timber,.083);
  for(const u of [.14,2.34,4.56,6.6,8.52])beam(c.b,at(c,f,u,-.09,-.08),f.point(u,u<4?1.35:1.72,-.09),.097,.093,col);
  for(const h of [.17,1.36])beam(c.b,f.point(.13,h,-.086),f.point(8.57,h,-.086),.068,.084,col);
  c.detail(n=>{
    for(let j=0;j<38;j++){
      const x=.14+j*.216;
      for(const s of [-1,1]){
        const a=Math.max(.14,x+(s<0?.79:0)),b=Math.min(8.48,x+(s>0?.79:0));
        beam(n,f.point(a,.17,-.076),f.point(b,1.34,-.076),.014,.014,mesh);
      }
    }
    for(const x of [4.61,5.38,6.34,7.44,8.29])beam(n,f.point(x,1.7,-.03),f.point(x,2.21,-2.03),.06,.06,col);
  });
  obstacle(c,f,.13,8.56,-.14,-.035);
  firewood(c,f,5.38,-.39,1.47);
  verge(c,f,[.16,4.49,-3.14,-.46],.87,78,181);
}
function plankShed(c,r){
  const f=datum(c,r,3),a=[3.65,7.97,-5.09,-.1],b=[.08,3.66,-4.94,-.095];
  const walls=body(c,f,a,2.19,timber);
  logs(c,walls,2.19,'#785643');
  pitch(c,f,a,2.19,1.57,slate,'#675042',false,.195,.146);
  const [low]=plankBox(c,f,b,2.01,'#80563e');
  lean(c,f,b,2.01,.32,'#968e7e','#8b664c');
  inlet(c,low,.74,1.12,1.84,'#776656');
  verge(c,f,[.02,7.94,.32,1.03],.25,46,112);
}
function greenGate(c,r){
  const f=datum(c,r,1);
  const a=[3.46,7.21,-5.81,-.16],b=[.16,3.12,-9.35,-.43];
  const walls=body(c,f,a,2.17,'#735343','b',.081);
  logs(c,walls,2.17,'#84614a');
  pitch(c,f,a,2.17,1.69,slate,'#69412d',true,.164,.164);
  const face=walls[0];
  inlet(c,face,3.04,1.01,1.98,'#68462e');
  block(c.b,face,1.27,2.34,2.19,3.11,.012,.069,paint('#563d2e'));
  plane(c.b,face,1.32,2.29,2.24,3.07,.082,paint('#70492f'));
  block(c.b,face,-.16,3.89,2.12,2.22,-.07,.185,paint('#9b7959'));
  const [green]=body(c,f,b,2.12,'#32705a','b',.063);
  pitch(c,f,b,2.12,1.26,'#999384','#663d2e',true,.154,.19);
  ribs(c,green,2.1,'#347a5a',0,.08,.143);
  plane(c.b,green,1.46,1.5,.063,2.12,.043,dark);
  const tail=[3.12,4.75,-9.29,-5.87];
  plankBox(c,f,tail,1.73,'#65584c');
  lean(c,f,tail,1.73,.48,slate,timber);
  verge(c,f,[-.18,7.43,.23,1.02],.58,58,142);
}
function novoselov(c,r){
  const f=datum(c,r,0),a=[.04,5.6,-10.18,-.1],b=[5.6,13.71,-7.42,-.04],d=[13.76,19.62,-7.36,-.26];
  const [front]=plankBox(c,f,a,2.1,'#71675e');
  lean(c,f,a,2.1,1.08,'#64544a','#685747');
  inlet(c,front,2.36,2.42,1.89,'#6b6058');
  c.detail(n=>{
    for(const x of [.61,2.1,3.81]){
      const p=(a,q)=>f.point(a,2.171-(q+.1)*.107,q);
      n.quad(p(x,-1.26),p(x+.95,-1.19),p(x+1.04,-2.63),p(x+.07,-2.67),paint('#aea797'));
      for(let i=0;i<6;i++)beam(n,p(x+i*.174,-1.22),p(x+.07+i*.174,-2.64),.039,.038,paint('#c0bdb3'));
    }
  });
  const extra=[5.6,8.29,-10.19,-7.42];
  plankBox(c,f,extra,2.03,'#6e6354');
  lean(c,f,extra,2.03,.49,slate,timber);
  plankBox(c,f,b,2.53,'#766d61');
  pitch(c,f,b,2.53,1.09,'#87847e','#746858',false,.15,.17);
  block(c.b,f,11.31,11.79,3.11,4.21,-3.56,-3.16,paint('#897568'));
  const [store]=plankBox(c,f,d,2.2,'#61625d');
  pitch(c,f,d,2.2,1.72,'#614b43','#777f76',false,.17,.34);
  inlet(c,store,4.42,1.14,1.94,'#5f6a62');
  firewood(c,f,.62,2.18,1.77);
  verge(c,f,[5.74,15.15,.47,2.71],.99,128,410);
}
function matrosova(c,r){
  const f=datum(c,r,0),box=[.068,8.23,-6.02,-.07];
  const walls=body(c,f,box,2.33,'#754831');
  logs(c,walls,2.33,'#8d583d',0);
  boards(c,walls[0],2.33,'#8e5335');
  pitch(c,f,box,2.33,1.87,'#929086','#754b30',false,.244,.141);
  light(c,walls[0],4.91,1.31,.68,.58,2,0,'#999686');
  inlet(c,walls[3],2.22,1.05,1.89,'#6d482f');
  flue(c,f,2.26,-3.46,3.56,4.67);
  pole(c,f,.14,4.27);
  verge(c,f,[.25,8.1,.52,1.97],.54,73,412);
}

// Specific groups of saplings and shrubs seen on the former building plots.
// Each tuple is an offset along and across its street wall, height, plant type.
const groups={
  '428747183':[1,[[.38,-3.7,5,0],[3,-1.21,3.1,6],[10,1.2,3.4,6],[12,-4,5.2,5],[17.6,-3,2.7,6],
    [18.6,-9.6,6.2,2],[21.9,-.68,5,5],[24.7,-4.81,6.6,2],[23.66,1.17,2.7,6],[19,1.8,1.9,6],
    [12.6,-11.6,2.3,6],[7.54,-7.26,2.3,6],[34.8,2.09,1.5,6],[38.34,2.34,1.31,6],
    [41.6,.57,1.66,6],[42.83,2.18,1.38,6],[43.49,.18,1.59,6],[40.87,3.13,1.53,6]]],
  '428615024':[1,[[2.6,-5.6,3.1,6],[7.9,-4.93,4.3,5],[10.32,-9.64,4.9,2],[16.04,-4.4,3.1,6],
    [17.75,.46,1.83,6],[20.32,-4.48,6.4,0],[22.47,-1.78,3.34,6],[23.78,-7.3,3.92,5],[26.7,1.9,2.1,6],
    [31.25,-2.32,5.24,2],[29.32,2.22,2.8,6],[32.4,1.25,2.1,6],[14.2,-15.4,6.4,0],[38.54,-11.4,4.4,5]]],
  '428743387':[2,[[-3.49,1.41,10.28,2],[-2.29,3.36,1.88,6],[-3.27,2.7,2.09,6],[8.76,1.83,2.12,6]]],
  '428743386':[3,[[-2.17,.65,3.81,5]]],
  '428743399':[1,[[1.18,-1.62,1.38,6],[2.99,-2.1,1.43,6]]],
  '428743395':[1,[[-1.27,-1.44,1.45,6],[-.46,.54,1.47,6]]],
  '428743398':[0,[[-.95,.236,10.59,2],[13.89,1.09,6.28,0],[10.1,1.41,1.43,6]]],
  '428760664':[0,[[9.21,-.37,2.63,6]]],
};
export function cityCampPrepare(data){
  for(const [,,rings,id] of data.buildings){
    const group=groups[id];
    if(!group)continue;
    const [i,plants]=group,line=rings[0],a=2*i,b=(a+2)%line.length;
    const f=wallFrame(line.slice(a,a+2),line.slice(b,b+2),0);
    plants.forEach(([u,d,h,k],j)=>{
      const [x,z]=point(f,u,d);
      data.trees.push([+x.toFixed(2),+z.toFixed(2),h,k,j%6]);
    });
  }
  // The two plank walls on Новосёлов stand directly along the street.
  // Terminate the mapped fence at the jambs instead of across the gates.
  const index=data.fences.findIndex(([,,,p])=>p[0]===-4103.1&&p[1]===1068.2&&p[2]===-4090.8&&p[3]===1078.3);
  if(index>=0){
    const [kind,h,v,p]=data.fences[index];
    data.fences.splice(index,1,[kind,h,v,[...p.slice(0,4),-4091.54,1079.30]],
      [kind,h,v,[-4077.03,1092.45,-4075.66,1091.57,...p.slice(4)]]);
  }
}
export function cityCampExtras(cellAt){
  // The four timber poles follow the lower lane, clear of the road surface.
  let last;
  for(const [a,b,u,d] of [
    [[-4438.6,1259.3],[-4445.3,1255.1],.32,.42],
    [[-4403.8,1279.8],[-4411.2,1275.3],4.21,.56],
    [[-4372,1300.1],[-4378.9,1295.9],-1.03,.51],
    [[-4341.3,1319.8],[-4347.7,1316.1],-.86,.61],
  ]){
    const c=cellAt(...a),f=wallFrame(a,b,c.at(...a)),top=pole(c,f,u,d);
    if(last)span(c,last,top);
    last=top;
  }
}
