// Industrial yard of Skalnaya 1, at the close of the 1958–66 expansion.
// All buildings here belong to the historical layer. Compass bearings and
// local metres follow the old pit survey. The service street stays in place.
import {basis,sketch,tint} from './peak_life_mesh.js';
import {wallText} from './plant_halls.js';
import {beam} from './plant.js';
import pit from './skalny_mine.json';

const front='q+', back='q-';
const door=(side,at,width,height,color,extra={})=>({side,at,width,height,color,...extra});
const windows=[[1.18,1.67,1.34,3.43]];
const low=[[1.03,1.26,1.1,2.88]];
const green='#466051',claret='#854831',slate='#53625e';
const concrete='#a09884',pine='#7c6247';
const hall=(x,z,angle,length,width,height,wall,style={})=>({
  x,z,angle,length,width,height,wall,kind:'hall',material:'silicate',masonry:true,
  roof:'flat',parapet:.14,roofColor:'#65615b',trim:'#c9bda5',plinth:'#928b7e',
  plinthHeight:.49,frame:'#d3cebb',ribbons:[],damage:0,infill:0,windowDatum:true,
  vents:[],ladders:[],pilasters:false,bay:4,windows,...style
});
const roof=(x,z,angle,length,width,height,rise)=>({x,z,angle,length,width,height,rise,open:true});

export const blocks={
  // The lamp issuing room is on the public side of the wash / changing block.
  lamps:hall(9709.3,-7735.2,89,24,11.7,7.57,'#e2dbc7',{
    bay:3.45,windows:[[1.32,1.48,1.4,3.45],[4.64,1.7,1.47,3.45]],
    facades:{'q+':{windows:[[4.64,1.7,1.47,3.45]]},'s+':{windows:[[4.64,1.7,1.45,3.45]]}},
    gates:[door(front,.127,1.75,2.67,green,{canopy:1.18}),door('s-',.72,1.36,2.4,green),
      ...[-2.22,2.11,5.36].map(s=>door(front,.5-s/24,2.48,2.82,green,{open:1,interior:true}))],
    bands:[[.62,.11,'#a79a82'],[3.75,.15,'#c2b5a0'],[7.31,.14,'#c6b7a1']]
  }),
  laundry:hall(9712.6,-7744.3,89,15,6.4,4.53,'#c1b69d',{
    gates:[door(back,.73,1.8,2.4,slate)],windows:[[1.54,1.68,1.62,3.49]],
    facades:{'q+':{windows:[]}},roof:'shed',rise:.74,gutters:false
  }),
  link:hall(9724.314,-7732.31,75,7.14,3.65,3.47,'#d0c6b2',{
    windows:low,facades:{'s-':{windows:[]},'s+':{windows:[]}}
  }),
  buffet:{x:9686.65,z:-7736.3,angle:97,length:6.3,width:4.45,height:3.33,kiosk:true},
  // Two masonry workshops with a covered space for mine cars between shifts.
  mechanics:hall(9657.26,-7749.31,81,28.23,12.1,7.32,'#a3624a',{
    material:'brick',bay:4.7,frame:'#bbb9a5',trim:'#b69b82',plinth:'#85796b',pilasters:true,
    windows:[[1.35,2.7,2.41,4.7],[4.28,1.68,2.41,4.7]],roof:'gable',rise:1.47,
    gates:[door(front,.69,3.54,3.85,green,{open:.7}),door(front,.15,3.85,4.12,green),
      door('s+',.56,2.98,3.36,green)],bands:[[6.54,.14,'#c29d80']]
  }),
  forge:hall(9632.35,-7745.4,81,12.8,11.7,5.6,'#a4755b',{
    material:'brick',bay:4.24,roof:'gable',rise:1.38,gates:[door(front,.49,3.92,3.76,claret,{open:.83})],
    windows:[[1.4,2.42,1.75,4.1]],trim:'#b1977f',roofColor:'#514f4a'
  }),
  stock:hall(9641,-7746.8,81,4.84,9.45,3.99,'#b1a186',{
    windows:[],gates:[door(front,.5,1.73,2.43,green)]
  }),
  gantry:roof(9656.91,-7739.47,81,15.6,6.6,4.39,.91),
  // Low gables, whitewashed brick and green sliding doors in the mine yard footage.
  hangar:hall(9586.3,-7741.6,85,17.6,10.4,5.03,'#dbd4ba',{
    bay:5.86,roof:'gable',rise:1.53,roofColor:'#6f6551',windows:[[1.6,1.72,1.6,3.35]],
    gates:[.17,.50,.83].map((u,i)=>door(front,u,4.31,3.71,i===1?'#37604a':'#496451',i===1?{open:.62}:{})),
    facades:{'q+':{windows:[]}}
  }),
  storeA:hall(9549.52,-7740.93,85,13,7.5,3.69,'#ae8666',{
    windows:[],roof:'gable',rise:1.45,material:'brick',roofColor:'#6f5c50',
    gates:[door(front,.7,3.05,2.53,pine),door(front,.24,3.2,2.67,pine)]
  }),
  storeB:hall(9562.48,-7742.07,85,13,7.5,3.99,'#c1aa88',{
    windows:low,roof:'gable',rise:1.45,material:'brick',roofColor:'#766452',
    gates:[door(front,.64,2.64,2.73,claret)]
  }),
  motor:hall(9537,-7684.5,90,14.4,6.5,4.32,'#c8c0a9',{
    bay:4.8,windows:low,roof:'shed',rise:.95,roofColor:'#815846',
    gates:[.17,.5,.83].map((u,i)=>door(back,u,3.39,3.42,i===2?'#47686a':'#536355')),
    facades:{'q-':{windows:[]}}
  }),
  // Timber is brought in on the broad gauge. Cross-cutting, lengthwise sawing
  // and delivery to mine cars occupy the flat yard on the crane's south side.
  saw:hall(9609,-7522,66,25.4,10.5,5.69,'#b89c73',{
    bay:5.08,material:'brick',roof:'gable',rise:1.89,roofColor:'#705542',
    windows:[[1.56,2.2,1.74,4.75]],gates:[door(back,.25,3.28,3.64,green),
      door(back,.76,3.43,3.75,green,{open:.76}),door('s-',.5,3.36,3.26,pine,{open:.82})]
  }),
  foreman:hall(9570,-7578.6,112,8.4,5.5,3.29,'#d8c9a3',{
    roof:'hip',rise:1.15,roofColor:'#875645',windows:low,plinth:concrete,
    gates:[door(front,.25,1.18,2.19,slate,{canopy:1.18})]
  }),
  cutoff:roof(9586,-7512,66,18,8.2,4.16,1.38),
  bundles:roof(9568.2,-7551,66,10,5.6,3.48,1.05),
  sorting:roof(9605.7,-7564.74,112,9.6,5.4,3.64,.97)
};
const {at:[x,z],angle,size:[length,width],lift}=pit.ventilation.cooling;
export const basin={x,z,angle,length,width,lift};
export const access=[
  [3.2,[[9541,-7719],[9543,-7729],[9546.4,-7733.4],[9555,-7734.9],[9570,-7736.3],[9572.5,-7736.4],[9572.55,-7728.35],[9582,-7729.2],[9587,-7732.7],[9592,-7725.3]]],
  [3.35,[[9530.5,-7700],[9531,-7693.4],[9541.5,-7693.7],[9543,-7698]]],
  [4.2,[[9620,-7727],[9626.3,-7733.4],[9635,-7735],[9641.5,-7735.7],[9647,-7731.1],[9665,-7733.1],[9671,-7736.8],[9677.7,-7734.3],[9680.3,-7722.5]]],
  [1.9,[[9686.8,-7721.2],[9686,-7730.1],[9691,-7728],[9695,-7725.9],[9718.5,-7725.84],[9726,-7723.2],[9731.1,-7717.1]]],
  [1.8,[[9686,-7730.1],[9686.3,-7733.8]]],
  [2.7,[[9701,-7725.6],[9701.3,-7719]]],
  [2.2,[[9717.25,-7725.8],[9717.9,-7729.45]]],
  [3.34,[[9569.8,-7638.91],[9561.3,-7640.4],[9552.9,-7633.5],[9549,-7619],[9547.7,-7598.5],[9554,-7587],[9559.9,-7574],[9558.9,-7552.6],[9566.9,-7537],[9574,-7524.1],[9580,-7519.5],[9597,-7524.84],[9617,-7533.64]]],
  [2.45,[[9559.9,-7574],[9574.1,-7571],[9585.5,-7574],[9591.8,-7574.4],[9606.7,-7569.3]]],
  [1.74,[[9568.7,-7572.5],[9571.1,-7575.3]]]
];
export const xz=([x,,z])=>[x,z];
export function ring(p,a,b,l,r){
  return [[a,l],[b,l],[b,r],[a,r]].map(([s,q])=>xz(p(s,q)));
}
export const contour=({x,z,angle,length:l,width:w})=>ring(basis([x,0,z],angle),-l/2,l/2,-w/2,w/2);

// One coordinate system for bespoke roof trusses, footings and workplace fittings.
// Absolute points at an apron follow the ground, even when its building is level.
export function work(c,site,above=0){
  const {x,z,angle}=site, y=c.at(x,z)+above;
  const p=basis([x,y,z],angle);
  function floor(s,q,dy=0) {
    const [a,,b]=p(s,q);
    return c.at(a,b)-y+dy;
  }
  const foot=(s,q,dy=.057)=>p(s,q,floor(s,q,dy));
  const block=(a,b,l,r)=>c.collision.insert([ring(p,a,b,l,r)]);
  const bar=(a,b,w,h,color)=>beam(c.near,p(...a),p(...b),w,h,tint(color));
  const sign=(text,s,q,h,u,color='#f5e4b9',dir=1)=>
    wallText(c.near,(du,dh)=>p(s+du*dir,q,h+dh),text,u,tint(color));
  return {p,angle,y,floor,foot,block,bar,sign,far:sketch(c.shell,p),n:sketch(c.near,p)};
}
