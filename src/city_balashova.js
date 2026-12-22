// Balashova, Chkalova, Pobedy and the replacement log frame in Lyamino.
// The seven old cadastral rings also cover two plots cleared before August 2025.
import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe } from './plant.js';
import { entry, gable, light, paint, plaque, tone } from './newtown_forms.js';
import { point, rectangle, rel } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { base, charcoal, clapboard, iron, on, patch, plot, post, scrub, shellWalls, snow, yardFence } from './city_valeria_forms.js';
import { panel, stack, fronton } from './city_balashova_forms.js';
import { pobedy, mint } from './city_balashova_brick.js';
import { veranda, izba } from './city_balashova_chkalova.js';

const sites={
  '416509451':clearing, '418212053':shuttered, '430081191':logFrame,
  '421635672':pobedy, '318318028':mint, '400852055':veranda, '400852038':izba
};
export const cityBalashovaIds=new Set(Object.keys(sites));
export const cityBalashovaOpen=cityBalashovaIds;
export function cityBalashovaModel(c,key,ring){sites[key](c,ring);}

function clearing(c,r){
  const f=plot(c,r,0);
  // The timber house and its street fence are both missing in the newer view.
  patch(c,f,[[-4.6,3.1],[-2.36,2.15],[-2.21,.87],[-3.95,-1.33],[-3.78,-2.36],[-5.76,-6.31],[-4.31,-10.2],[.53,-11.9],[2.78,-10.46],
    [6.85,-11.13],[8.6,-3.55],[7.18,.47],[7.15,2.69],[6.06,2.77],[5.58,4.36],[4.36,5.73],[3.17,10.65],[-.17,10.26],
    [.35,6.14],[-1.62,4.14]],'#82735d');
  scrub(c,f,[7.52,10.78,-9.63,5.62],.85,124);
  scrub(c,f,[-6.47,-4.08,-10.72,5.96],.93,110);
  scrub(c,f,[-5.93,9.77,-16.54,-10.69],1.11,183);
  scrub(c,f,[-4.72,7.31,-9.95,5.26],.39,120);
  scrub(c,f,[-3.65,.46,3.83,9.08],.59,47);
  scrub(c,f,[4.09,8.96,3.66,9.2],.65,49);
  c.detail(n=>{
    // Partial courses, loose bricks and two displaced joists left in the grass.
    const colors=['#9d5c43','#b07350','#955941','#a48e77','#bcab92'].map(paint);
    for(const [x,z,count]of [[-.34,-.29,6],[5.13,-.68,9],[3.76,-8.81,11],[-4.57,-5.15,7],[-3.54,-10.07,6]]){
      for(let i=0;i<count;i++){
        const u=x+.284*i,d=z+.037*Math.cos(i*4.67),v=rel(c,f,u,d);
        block(n,f,u,u+.268,v+.03,v+.174,d,d+.169,colors[i%5]);
        if(i%5<3)block(n,f,u+.117,u+.371,v+.173,v+.252,d+.01,d+.159,colors[(2*i+3)%5]);
      }
    }
    for(let i=0;i<129;i++){
      const u=1.71+5.68*Math.sin(i*17.22),d=-3.11+5.41*Math.cos(i*3.93);
      const s=.094+.08*Math.sin(i*12.93);
      beam(n,on(c,f,u,d,.08),on(c,f,u+s,d+.139*Math.cos(i*1.87),.116),.099,.107,colors[i%5]);
    }
    for(const [u,d,a,b]of [[1.21,1.63,2.21,-1.52],[-4.26,.92,-1.39,.31],[5.26,-4.6,4.36,-5.98]])
      beam(n,on(c,f,u,d,.141),on(c,f,a,b,.126),.154,.195,paint('#715139'));
  });
}

function shuttered(c,r){
  const f=plot(c,r,1),body=[0,6.62,-7.28,0],back=[0,10.03,-14.39,-7.28];
  const timber='#614838',roof='#524e48',pale='#c7b28a';
  const [g,,,side]=shellWalls(c,f,body,3.32,timber,'plaster',.24,'#665d4f');
  const [porch,,rear]=shellWalls(c,f,back,2.57,'#685341','plaster',.09);
  lean(c,rectangle(f,...back),base(f),2.57,.65,0,roof,timber);
  gable(c,rectangle(f,...body),base(f),3.32,2.69,roof,'#805f46',1,0,.34);
  stack(c,f,4.13,-5.38,4.44,6.16,.19,'#726b5f');
  for(const wall of [g,side,porch,rear])clapboard(c,wall,.27,wall===porch||wall===rear?2.56:3.3,timber,.187);
  entry(c,porch,8.28,.15,1.08,1.99,'#554437');
  for(const x of [1.63,5.67])light(c,side,x,.99,1.09,1.48,2,4,pale,0,true);
  for(const x of [2.07,6.73])light(c,rear,x,.65,1.19,1.31,2,1,pale);
  for(const x of [.12,6.5])block(c.b,g,x-.12,x+.12,.16,3.32,-.022,.108,paint('#79604b'));
  for(const x of [1.98,4.63]){
    block(c.b,g,x-.688,x+.688,1.07,2.879,-.033,.045,charcoal);
    for(const edge of [x-.635,x+.635])block(c.b,g,edge-.051,edge+.051,1.08,2.85,.046,.113,paint(pale));
    block(c.b,g,x-.723,x+.723,1.047,1.143,.041,.162,paint(pale));
    for(let i=0;i<9;i++){
      const y=1.15+i*.184,l=x-.62+.036*Math.sin(i*4.04);
      plane(c.b,g,l,l+1.244,y,y+.166,.129,tone('#b4845d',.71+.41*Math.cos(i*7.9+x)));
    }
    if(x>3)c.detail(n=>{
      for(const u of [x-.4,x-.13])block(n,g,u,u+.171,1.54,2.86,.136,.171,paint('#b79068'));
    });
  }
  // The street gable has diagonal cladding and a short, separate lower visor.
  light(c,g,3.31,4.51,.53,.61,1,3,'#94856f');
  for(const u of [-.357,6.977])beam(c.b,g.point(u,3.263,.345),g.point(3.31,6.01,.345),.174,.211,paint('#5d4730'));
  c.b.quad(g.point(-.17,3.6,.01),g.point(6.79,3.6,.01),g.point(6.79,3.14,.65),g.point(-.17,3.14,.65),paint(roof));
  plaque(c,g,.891,2.984,.137,'БАЛАШОВА  2',1.396,.233,'#25374d');
  c.detail(n=>{
    for(const s of [-1,1]){
      const ends=t=>[Math.max(0,-t),.5*(1-t)].map(x=>g.point(3.31+s*3.31*x,3.32+2.69*(x+t),.016));
      for(let i=0;i<36;i++){
        const a=ends(i/18-.999),b=ends((i+.93)/18-.999);
        n.quad(a[0],a[1],b[1],b[0],tone('#876246',.87+.23*Math.cos(i*12.11)));
      }
    }
    for(let u=-.09;u<6.72;u+=.163)beam(n,g.point(u,3.608),g.point(u,3.158,.675),.042,.039,iron);
    const pole=g.point(1.22,2.4,.452);
    const rim=a=>g.point(1.22+.322*Math.cos(a),2.4+.326*Math.sin(a),.539-.097*Math.sin(a));
    for(let i=0;i<16;i++)n.face(pole,rim(i*Math.PI/8),rim((i+1)*Math.PI/8),snow);
    beam(n,g.point(1.22,2.31),pole,.055,.059,iron);
    beam(n,rim(-Math.PI/2),g.point(1.23,2.33,.83),.037,.037,snow);
    pipe(n,[pole,g.point(1.08,1.67,.19),g.point(1.19,.96,.17),g.point(2.14,.91,.09)],.013,charcoal,5);
  });
  panel(c,f,[-7.1,8.0],[1.0,9.3],1.53,'#354e81');
  panel(c,f,[1.0,9.3],[12,9.2],1.56,'#334b7e');
  scrub(c,f,[-5.8,-.25,-6.93,7.83],.97,157);
  scrub(c,f,[.16,6.57,.13,8.87],.74,157);
  scrub(c,f,[7.14,10.24,-4.31,8.61],.83,124);
}

function logFrame(c,r){
  const f=plot(c,r,0),box=[-.87,5.38,-15.55,-8.48],wood='#735842',pine='#cc9c64';
  // New frame offset to the back of the plot. The mapped building at the fence is gone.
  const [g]=shellWalls(c,f,box,3.15,'#534236','plaster',.58,'#958e7b');
  gable(c,rectangle(f,...box),base(f),3.15,2.73,'#ad9573',pine,1,0,.337);
  fronton(c,g,3.15,2.73,pine);
  c.detail(n=>{
    const [l,h,b,q]=box;
    for(let i=0;i<12;i++){
      const y=.683+.214*i,ink=tone(wood,.79+.28*Math.cos(i*12.07));
      for(const d of [b,q])pipe(n,[f.point(l-.26,y,d),f.point(h+.26,y,d)],.119,ink,7,true);
      for(const u of [l,h]){
        const d=q+.27+.047*Math.sin(i*14.43);
        pipe(n,[f.point(u,y+.106,b-.275),f.point(u,y+.106,d)],.12,ink,7,true);
        pipe(n,[f.point(u,y+.106,d),f.point(u,y+.106,d+.012)],.115,paint('#dfb883'),7,true);
      }
    }
    for(const u of [l-.35,h+.35]){
      for(let i=0;i<=9;i++){
        const t=i*.1,x=u+(2.255-u)*t,y=3.135+2.782*t;
        beam(n,f.point(x,y,b-.44),f.point(x,y,q+.44),.079,.057,paint('#d8b380'));
      }
      const x=u+(u<0?-.685:.685);
      for(const d of [-15.42,-12.11,-8.06])beam(n,on(c,f,x,d,-.06),f.point(x,2.475,d),.092,.096,paint(pine));
      for(const v of [1.21,2.13])beam(n,f.point(x,v,-15.66),f.point(x,v,-7.92),.116,.142,paint(pine));
      beam(n,f.point(x,.54,-8.23),f.point(x,2.1,-11.92),.078,.127,paint('#a77b4f'));
      beam(n,f.point(x,2.09,-8.12),f.point(u,2.09,-8.12),.126,.12,paint(pine));
    }
  });
  yardFence(c,f,[-15,1.8],[5.58,2.09],1.25,'#ad966d',.214);
  yardFence(c,f,[6.77,2.13],[14.81,2.22],1.27,'#a6916a',.216);
  post(c,f,-4.63,2.68);
  scrub(c,f,[-12,5.37,-6.93,1.75],1.18,328);
  scrub(c,f,[6.82,14.42,-13.13,1.91],1.35,221);
  scrub(c,f,[-11.4,5.19,2.19,2.93],.92,75);
  patch(c,f,[[5.46,2.99],[5.7,-1.03],[4.23,-4.66],[3.79,-7.65],[5.05,-7.67],[6.69,-1.43],[6.47,2.97]],'#948261');
}


// Retain adjoining parcels of each surveyed fence, including the long
// polylines that formerly crossed the new buildings on Pobedy.
const frontages=[
  [[973.3,1122.9,991,1126.5]],
  [[891,1100,882.8,1099.1,872.3,1096]],
  [[-6810.8,-272.2,-6782.9,-261.6]],
  [[856.7,1287.9,921,1315.9],[880.8125,1298.4],[908.2686,1310.356]],
  [[467.9,869,394.9,867.9],[424.465,868.3455],[402.346,868.0122]]
];
function trimFront(row){
  const path=row[3];
  for(let i=0;i<path.length-2;i+=2){
    for(const [span,a=[],b=[]]of frontages){
      if(path[i]!==span[0]||!span.every((v,j)=>v===path[i+j]))continue;
      const parts=[path.slice(0,i+2).concat(a),b.concat(path.slice(i+span.length-2))];
      return parts.filter(p=>p.length>=4).map(p=>[...row.slice(0,3),p,...row.slice(4)]);
    }
  }
  return [row];
}
const plants={
  '416509451':[0,[[-5.73,-8.34,2.12,6],[-5.45,-14.61,4.13,5],[-7.05,-20.16,12.03,2],
    [-2.93,-15.54,5.42,5],[-.81,-18.77,7.39,0],[1.38,-14.23,2.56,5],[3.92,-15.77,4.01,5],
    [7.18,-17.75,10.81,2],[8.81,-12.61,4.17,5],[10.47,-16.34,8.31,0],[9.74,-4.86,3.27,5],[7.81,-6.264,2.39,6],[-4.736,-12.296,3.66,5],
    [8.04,-14.4,3.125,5],[5.997,-12.596,2.72,6],[2.823,-16.4,4.9,5],[-1.86,-12.81,1.77,6]]],
  '418212053':[1,[[9.84,-2.95,4.97,5],[9.51,1.79,3.23,5],[8.61,4.31,2.35,6],
    [-6.13,2.34,6.27,5],[-4.73,-7.51,3.43,5],[-5.56,-10.41,6.16,2],[-3.36,-13.39,2.16,6]]],
  '421635672':[0,[[-7.39,7.63,13.28,2],[-8.14,5.51,11.71,2],[-7.31,.67,4.69,5],
    [-5.33,-9.83,7.73,0],[22.42,8.27,1.39,6],[22.98,-6.46,3.26,5]]],
  '318318028':[0,[[-.638,13.62,13.341,2],[-1.376,7.893,10.12,2],[8.48,13.151,12.211,2],
    [12.726,13.057,9.68,2],[17.138,12.997,12.32,2],
    [8.982,13.516,2.345,5],[-2.113,13.91,1.392,6],[17.568,-1.574,7.782,0]]],
  '430081191':[0,[[-10.152,-8.791,3.356,5],[-9.671,-13.638,6.965,0],[-5.137,-10.738,3.243,5],
    [7.951,-12.974,4.832,5],[-3.451,-18.291,5.217,5],[3.413,-18.684,5.36,5],
    [7.446,-16.39,3.105,5],[-4.286,-5.429,2.214,6],[12.774,-6.963,2.31,6],[13.66,-3.913,3.667,5]]],
  '400852055':[1,[[.37,.156,3.067,5],[2.487,-.583,3.626,5],[7.753,-1.136,2.88,5],
    [6.061,.295,2.535,5],[-.264,4.629,3.912,5],[-1.867,5.517,2.86,5],[-2.461,7.318,3.12,5],[.836,6.312,2.61,6],[-1.017,-10.813,6.173,0]]],
  '400852038':[1,[[1.291,-1.455,3.567,5],[-.941,-1.917,3.864,5],[-1.692,4.977,1.812,6],
    [1.384,5.691,1.311,6],[15.851,-1.335,2.711,5],[16.565,-4.605,4.445,5]]]
};
export function cityBalashovaPrepare(data){
  data.fences=data.fences.flatMap(trimFront);
  for(const [,,rings,key]of data.buildings){
    const set=plants[key];
    if(!set)continue;
    const [edge,items]=set,r=rings[0],i=2*edge,j=(i+2)%r.length;
    const f=wallFrame(r.slice(i,i+2),r.slice(j,j+2),0);
    for(const [n,[u,d,h,k]]of items.entries()){
      const [x,z]=point(f,u,d);
      data.trees.push([+x.toFixed(2),+z.toFixed(2),h,k,n%6]);
    }
  }
}

