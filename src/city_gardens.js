// Centres and bearings are in world metres. Roof and bed outlines come
// from overhead imagery. Vegetation and joinery are approximate.
import valley from './arkhipovka.json';
import parcels from './city_gardens.json';
import { beam } from './plant.js';
import { paint, tone } from './newtown_forms.js';
import { tunnel } from './old_yard_life.js';

const soils=['#726147','#69563f','#655039','#795f47','#806b51'].map(paint);
const greens=['#657838','#819748','#586a37','#67823b','#73873f','#82914e','#608047'].map(paint);
const planks=['#785c45','#736355','#69533d','#857761','#735845','#917354'].map(paint);
const roofs={r:'#964939',b:'#456584',s:'#918e85',d:'#494845'};
const iron=paint('#48473f'),wood=paint('#998669'),shade=paint('#534833');

function vegetables(c,ground,l,w,seed,field){
  const soil=soils[seed%soils.length],rows=Math.max(2,Math.round(w/(field?.91:1.33)));
  const pitch=w/rows,half=pitch*(field?.393:.349),segments=Math.ceil(l/2.1);
  const plant=j=>greens[(seed+(field?0:Math.floor(j/2)))%greens.length];
  const bare=j=>field?seed%5===1:(j+seed)%6===3;
  // Sample both the longitudinal grade and the cross slope.
  for(let j=0;j<rows;j++){
    const t=(j+.5)*pitch-w/2,d=pitch*.5;
    const h=bare(j)?.065:field?.147:.125;
    for(let i=0;i<segments;i++){
      const u=l*(i/segments-.5),v=l*((i+1)/segments-.5);
      const col=bare(j)?tone(soil,1.18):tone(plant(j),.91+.071*((i+j+seed)%3));
      const a=ground(u,t-half,h),b=ground(v,t-half,h),e=ground(v,t+half,h),f=ground(u,t+half,h);
      c.b.quad(a,f,e,b,col);
      c.b.quad(ground(u,t-d,.041),a,b,ground(v,t-d,.041),soil);
      c.b.quad(f,ground(u,t+d,.041),ground(v,t+d,.041),e,soil);
    }
  }
  c.detail(b=>{
    for(let j=0;j<rows;j++){
      const t=(j+.5)*pitch-w/2;
      if(!field&&(seed+j)%3!==0){
        for(const s of [-1,1]){
          const z=t+s*half;
          for(let a=-l/2;a<l/2;a+=1.6)beam(b,ground(a,z,.095),ground(Math.min(a+1.6,l/2),z,.095),.047,.152,wood);
        }
      }
      if(bare(j))continue;
      const color=plant(j),bright=tone(color,1.45),low=tone(color,.75);
      for(let i=0,u=.25-l/2;u<l/2-.12;i++,u+=field?.58:.48){
        const f=seed+i*7+j*16,z=t+half*.38*Math.sin(f);
        const [x,y,q]=ground(u,z,.1),root=[x,y,q];
        const scale=.86+.24*Math.sin(f*4.7),radius=.157*scale;
        for(let k=0;k<4;k++){
          const a=f+k*1.64,dx=radius*Math.cos(a),dz=radius*Math.sin(a);
          const h=y+scale*(.126+.027*k);
          const left=[x+dx*.61+dz*.52,h,q+dz*.61-dx*.52];
          const right=[x+dx*.61-dz*.52,h,q+dz*.61+dx*.52];
          const tip=[x+dx*1.38,h+.038*Math.cos(f+k),q+dz*1.38];
          b.face(root,right,left,k===0?low:color);
          b.face(left,right,tip,k%2?bright:color);
        }
      }
    }
  });
}

function shed(c,kind,p,ground,l,w,seed){
  const a=l/2,d=w/2,h=2.11+seed%4*.092,wall=planks[seed%planks.length];
  const ridge=h+Math.min(1.24,.33*d+.12),roof=tone(roofs[kind],.92+seed%5*.034);
  const e=a+.116,r=d+.121;
  for(const sign of [-1,1]){
    const x=a*sign,z=d*sign;
    c.boards.quad(ground(-a,z,-.18),ground(a,z,-.18),p(a,z,h),p(-a,z,h),wall,[[0,0],[l/2,0],[l/2,1],[0,1]]);
    c.boards.quad(ground(x,-d,-.18),ground(x,d,-.18),p(x,d,h),p(x,-d,h),wall,[[0,0],[w/2,0],[w/2,1],[0,1]]);
    c.b.face(p(x,-d,h),p(x,0,ridge),p(x,d,h),tone(wall,.95));
    c.slate.quad(p(-e,0,ridge),p(e,0,ridge),p(e,r*sign,h-.043),p(-e,r*sign,h-.043),
      roof,[[0,0],[l/2,0],[l/2,1],[0,1]]);
  }
  c.detail(b=>{
    for(const s of [-1,1]){
      const z=s*d;
      for(const t of [-1,1]){
        beam(b,ground(t*a,z,-.067),p(t*a,z,h),.082,.074,wood);
        beam(b,p(t*e,0,ridge),p(t*e,s*r,h-.05),.073,.091,shade);
      }
      beam(b,p(-e,r*s,h-.063),p(e,r*s,h-.063),.073,.116,shade);
    }
    const x=-a-.024,Y=Math.max(ground(x,0)[1],ground(x,-.5)[1],ground(x,.5)[1]);
    const bottom=Y-p(x,0,0)[1]+.068,top=Math.min(h-.09,bottom+1.92);
    b.quad(p(x,-.48,bottom),p(x,.48,bottom),p(x,.48,top),p(x,-.48,top),tone(wall,.58));
    for(const v of [-.49,.49])beam(b,p(x,v,bottom),p(x,v,top),.095,.081,wood);
    for(const v of [bottom+.17,top-.16])beam(b,p(x-.046,-.4,v),p(x-.046,.4,v),.071,.093,wall);
    beam(b,p(x-.04,-.39,bottom+.21),p(x-.04,.39,top-.22),.068,.075,wall);
    beam(b,p(x-.095,.31,bottom+.94),p(x-.095,.31,bottom+1.12),.044,.061,iron);
    beam(b,p(-e,0,ridge+.025),p(e,0,ridge+.025),.072,.066,iron);
  });
}

export function allotment(c,id){
  const before=valley.clear.includes(id)?null:parcels[id];
  const extra=valley.gardens[id];
  const items=before&&extra?[...before,...extra]:before||extra;
  if(!items)return;
  for(const [kind,x,z,dx,dz,l,w] of items){
    const xy=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v];
    const ground=(u,v,h=0)=>{
      const [X,Z]=xy(u,v);
      return [X,c.at(X,Z)+h,Z];
    };
    const seed=Math.abs(Math.round(173*x-83*z));
    if('vhp'.includes(kind)){
      vegetables(c,ground,l,w,seed,kind==='p');
      continue;
    }
    const a=l/2,d=w/2;
    const heights=[-a,0,a].flatMap(u=>[-d,0,d].map(v=>ground(u,v)[1]));
    const high=Math.max(...heights),low=Math.min(...heights);
    if(kind==='t'){
      // Break a long tunnel into stepped bays on a steep hillside.
      const rise=heights[7]-heights[1];
      const n=Math.min(Math.max(1,Math.floor(l/2.6)),1+Math.floor(Math.abs(rise)/.83));
      for(let j=0;j<n;j++){
        const center=l*((j+.5)/n-.5);
        const local=(u,v,h)=>ground(center+u,v,h);
        const base=local(0,0)[1]+.07;
        const grade=Math.min(.079,Math.max(-.079,rise/l));
        const p=(u,v,h)=>{
          const [X,Z]=xy(center+u,v);
          return [X,base+grade*u+h,Z];
        };
        tunnel({b:c.b,detail:c.detail,p,ground:local,l:l/n,w,h:1.94+.102*w});
      }
    }else{
      // Leave the roof level. On a bank, put the door at the uphill end.
      const flip=high-low>.44&&heights[7]>heights[1]?-1:1;
      const local=(u,v,h)=>ground(flip*u,flip*v,h);
      const p=(u,v,h)=>{
        const [X,Z]=xy(flip*u,flip*v);
        return [X,high-.095+h,Z];
      };
      shed(c,kind,p,local,l,w,seed);
    }
    c.collision.insert([[xy(-a,-d),xy(a,-d),xy(a,d),xy(-a,d)]]);
  }
}
