// Ancillary rooms in their actual footprints. Local (s,q) always follows
// the walls and the tunnel/gate centre used by the outside model.
import {axes} from './plant_melt_plan.js';
import shops from './plant_shops.json';
const filter=shops.duplex.filter;
const area=(name,x,z,a,y,l,w,h)=>({...axes(x,z,a,y),name,l,w,h,gates:[]});
export const cleaner=area('Газоочистка дуплекс-цеха',filter.x,filter.z,filter.angle,6.3,filter.end,filter.width/2,.12);
export const twins=area('Два пролёта подготовки составов',-444.4,128.2,60.9,5.7,46.3,26.5,.28);
export const red=area('Высокий кирпичный корпус',-562.5,-16,155.8,6.19776,12.35,10.35,.43);
export const wash=area('Корпус у парных башен',-115.469,-87.753,61.64,6.053,19.385,7.125,.19);
export const gatesOfFilter=[
  {s:cleaner.l,q:-4.94,ns:1,nq:0,w:1.41},
  {s:-cleaner.l,q:4.62,ns:-1,nq:0,w:1.06}
];
cleaner.gates=gatesOfFilter;
const frames={'Z4-03':twins,'Z7-30':red};
// The lower rooms are separate polygons of the same stepped building.
// Limits are measured in the axis of the main roof, including both sides of each seam.
wash.rooms=[[-19.38,-7.12,19.38,7.13],[19.38,-3.61,35.34,7.13],[35.34,-.19,38.76,7.13],
  [22.23,-21.18,29.64,-3.61],[13.87,-19.09,22.23,-14.34]];
wash.walls=[];
const openings={
  'main:s-':[3.96,2.65,3.57,true],'main:s+':[3.46,3.46,4.19],
  'low:s-':[3.46,3.46,4.19],'low:s+':[3.46,3.05,3.86],'east:s-':[3.46,3.05,3.86],
  'east:s+':[3.46,2.1,3.2],'end:s-':[3.46,2.1,3.2],'end:s+':[3.46,2.14,3.14,true],
  'low:q-':[25.67,3.06,3.9],'north:q+':[25.67,3.06,3.9],
  'north:s-':[-16.56,1.91,2.87],'join:s+':[-16.56,1.91,2.87]
};
function joinWash(key,edge){
  const {at,length:L,side}=edge;
  const local=t=>{const [x,,z]=at(t,0);return wash.local(x,z)};
  const [s,q]=local(0),[a,b]=local(L);
  const wall={s,q,ds:(a-s)/L,dq:(b-q)/L,L};
  const gap=openings[key.slice(6)+':'+side];
  if(gap){
    const [u,width,height,outer]=gap;
    const along=Math.abs(wall.ds)>.5?(u-s)/wall.ds:(u-q)/wall.dq;
    const open=outer?.902:1;
    edge.gates.push({at:along/L,width,height,interior:true,throughBay:!outer,reach:0,open,color:'#5c665c'});
    wall.mid=along;wall.w=width*open*.5;
  }
  if(!wash.walls.some(d=>Math.abs(d.s-s)+Math.abs(d.q-q)<.02&&Math.abs(d.ds-wall.ds)+Math.abs(d.dq-wall.dq)<.01))wash.walls.push(wall);
}
export function openBay(hall,edge){
  const key=hall.spec.id,f=key?.startsWith("Z2-06-")?wash:frames[key];
  if(key?.startsWith('Z2-06-')){joinWash(key,edge);if(!openings[key.slice(6)+':'+edge.side]?.[3])return;}
  if(!f)return;
  if(f===twins&&edge.side==='q-'){
    const [x,,z]=edge.at(0,0);
    edge.gates.push({at:(16.42-twins.local(x,z)[0])/edge.length,width:2.03,height:3.18,
      interior:true,link:true,color:'#537061'});
  }
  const {at,length:L}=edge;
  for(const g of edge.gates){
    g.interior=true;g.reach=0;g.open=g.rail?.966:f===wash?.902:.88;
    const [x,,z]=at(g.at*L,0),[u,,v]=at(g.at*L,0,1);
    const [s,q]=f.local(x,z),[a,b]=f.local(u,v);
    const gate={s,q,ns:a-s,nq:b-q,w:g.width*g.open*.5,rail:g.rail,link:g.link};
    if(!f.gates.some(d=>Math.hypot(d.s-s,d.q-q)<.01))f.gates.push(gate);
  }
}