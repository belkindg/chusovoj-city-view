// The same measured coordinates drive the map, collision shapes and the 3D valley.
import plan from './nw_plan.json';
export const footprints=[
  ...plan.houses.houses.map(r=>r[2]),...plan.houses.other.map(r=>r[2]),...plan.rail.bld,
];
export const mapRoads=plan.roads.map(([name,w,type,p])=>[
  type==='h'?'avenue':type==='d'?'path':'street',w,name,false,false,p
]);

import {villageBatches} from './ne_pol.js';
import {col,cottage,faceAt,foundation,hippedRoof,shed,wallBase,window} from './ne_pol_houses.js';
import {gardens} from './ne_pol_site.js';
import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {wire} from './plant_power.js';
import {drapePolygon} from './works.js';
import {station} from './nw_station.js';
import {ruralRoads} from './nw_roads.js';
export {grades} from './nw_ground.js';

const steel=col('#475154'),zinc=col('#aea998'),post=col('#99958b');
const covers={r:'#974c43',s:'#8c8981',b:'#6c8999',w:'#babcb7'};
const centre=([a,,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function workshop(c,code,p,i) {
  const y=c.at(...centre(p)),{bottom}=foundation(c.at,p,y);
  const f=faceAt(p,0,y),g=faceAt(p,1,y);
  const h=Math.max(f.length,g.length)>50?5.75:4.12;
  const paint=col(code==='r'?'#ba9e82':code==='b'?'#b8c2bd':'#9b8d79');
  for(let j=0;j<4;j++){
    const a=faceAt(p,j,y),l=a.length;
    wallBase(c,a,bottom,h,.39,code==='r'?c.brick:c.boards,paint,'#847d70',2.7);
    block(c.b,a,-.08,l+.08,h-.19,h,.015,.15,steel);
    const n=Math.max(1,Math.round(l/5.9));
    for(let k=0;k<n;k++){
      const u=l*(k+.5)/n;
      if((j===0&&k===(n>>1))||(l>24&&j%2&&k%5===1)){
        const width=Math.min(l/n-.26,h*.93);
        block(c.b,a,u-width/2,u+width/2,-.16,h-.42,.02,.084,steel);
        for(const side of [1,-1]){
          const x=u+width*.248*side;
          plane(c.detail,a,x-width*.233,x+width*.233,.018,h-.52,.092,col(i%2?'#5d716f':'#73706b'));
          for(const t of [.5,h-1.22])block(c.fine,a,x-width*.232,x+width*.232,t,t+.071,.112,.151,steel);
          beam(c.fine,a.point(x-width*.21,.54,.121),a.point(x+width*.21,h-1.2,.121),.068,.051,steel);
        }
      }else if(l>9)window(c,a,u,h-1.98,Math.min(l/n-1.1,2.62),1.17,101+i*8+k,{sashes:3,kind:'hall'});
      block(c.detail,a,k*l/n-.085,k*l/n+.069,-.06,h-.1,.081,.14,zinc);
    }
  }
  hippedRoof(c,c.polygon,p,y+h,Math.min(2.82,Math.min(f.length,g.length)*.176),
    col(covers[code]),'gable',paint,null,{edgeFaces:true});
  c.collision.insert([p]);
}

function power(cell) {
  for(const row of plan.utility){
    let prev;
    for(let j=0;j<row.length;j++){
      const [x,z,nx,nz]=row[j],c=cell(x,z),y=c.at(x,z),b=c.detail;
      const pt=(a,h)=>[x+nx*a,y+h,z+nz*a];
      const timber=!(j%4) && x<-6400,material=timber?col('#795b43'):post;
      beam(c.b,pt(0,-.24),pt(0,7.84),.152,.165,material);
      if(timber)beam(b,pt(.13,-.19),pt(.13,1.9),.174,.188,post);
      beam(b,pt(-.73,7.37),pt(.73,7.37),.072,.086,steel);
      const heads=[-.62,0,.62].map((a,k)=>{
        const h=k===1?7.98:7.59;
        beam(b,pt(a,7.37),pt(a,h),.054,.054,steel);
        beam(b,pt(a,h-.13),pt(a,h-.035),.12,.12,zinc);
        return pt(a,h);
      });
      if(j%3===1){
        beam(b,pt(0,6.46),pt(-1.38,6.92),.065,.064,steel);
        beam(b,pt(-1.25,6.86),pt(-1.81,6.89),.244,.124,zinc);
        beam(b,pt(-1.29,6.79),pt(-1.77,6.81),.21,.065,col('#ebe6d2'));
      }
      if(prev&&Math.hypot(x-prev[1][0],z-prev[1][2])<68)
        for(let k=0;k<3;k++)wire(c.detail,prev[k],heads[k],.7,.026);
      prev=heads;
    }
  }
}
function yards(cell) {
  const yardPaint=col('#ae9e81');
  for(const [[r,g],p] of plan.fields){
    if(r===173&&g===158&&p[0][1]>-2900){
      const c=cell(...p[0]);
      drapePolygon(c.loose,c.at,p,yardPaint,.026,6);
    }
  }
  // Stacks in the open storage court along Trudovaya. Each rests on its own runners.
  const colour=[col('#a3754c'),col('#c2945e'),col('#b98956'),col('#c29b68')];
  for(const [x,z,n] of [[-5782,-2440,4],[-5782,-2446,4],[-5744,-2456,4],[-5846,-2454,3],[-5677,-2443,2],[-5668,-2470,3],[-5727,-2465,2]]){
    for(let i=0;i<n;i++){
      const c=cell(x,z),a=[x+i*6.75,z-i*1.26],b=[a[0]+5.7,a[1]-1.06];
      const y=Math.max(c.at(...a),c.at(...b)),f=faceAt([a,b],0,y);
      for(const q of [.46,5.14])block(c.b,f,q,q+.23,-.7,.17,-1.9,.25,steel);
      const layers=7+(i*7)%6;
      block(c.b,f,.22,5.49,.156,.12+layers*.143,-1.66,.015,col('#76503c'));
      for(let j=0;j<layers;j++)
        block(c.detail,f,.062*(j%3),5.71,.13+j*.143,.255+j*.143,-1.75,.11,colour[(i+j)%4]);
      for(const u of [1.12,4.61])block(c.fine,f,u,u+.041,.104,.143+layers*.143,-1.76,.124,steel);
      c.collision.insert([[[0,-1.88],[5.71,-1.88],[5.71,.25],[0,.25]].map(([u,v])=>{
        const [x,,z]=f.point(u,0,v);return [x,z];
      })]);
    }
  }
}
// Low, open clumps along rural ditches and the gravel beach. Sampling points
// exclude road shoulders, paths, rails, buildings and water in the survey.
function verges(cell){
  const palettes=[['#a39753','#8b9148','#afab6a','#8c984b','#a5a566'],
    ['#778635','#8d9d43','#647936','#82953f','#97a344'],
    ['#818948','#918c46','#adab5f','#707939','#939853']].map(p=>p.map(s=>col(s)));
  const ochre=col('#d3b359'),daisy=col('#e5debf');
  let seed=22117;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(const [x,z,t] of plan.grasses){
    const c=cell(x,z),b=c.fine,y=c.at(x,z)-.084;
    const h=(.17+.29*random())*(t===2?1.52:t===1?1.1:.91),r=.12+.21*random();
    let a=random()*6.28;
    for(let k=0;k<(t?9:6);k++,a+=2.4){
      const u=Math.cos(a),v=Math.sin(a),d=r*random(),w=r*(.21+.27*random());
      const X=x+u*d,Z=z+v*d,s=(.18+.55*random())*h,H=y+h*(.57+.58*random());
      b.face([X-v*w,y,Z+u*w],[X+v*w,y,Z-u*w],[X+u*s,H,Z+v*s],palettes[t][Math.floor(random()*5)]);
    }
    if(t===1 && random()<.31) {
      const paint=random()>.43?ochre:daisy;
      for(let k=0;k<3;k++){
        const X=x+.24*random(),Z=z-.2*random(),H=y+h*(.83+.18*random());
        b.face([X-.045,H,Z],[X,H+.028,Z+.055],[X+.043,H,Z-.024],paint);
      }
    }
  }
}
export function build(ground,scene,context) {
  const {cell,finish}=villageBatches(ground,scene,context,'Долина Усьвы');
  ruralRoads(cell);
  for(const [i,[roof,room,p]] of plan.houses.houses.entries()){
    const c=cell(...p[0]);
    cottage(c,i+361,roof,c.at(...centre(p)),room,p);
  }
  for(const [i,[kind,roof,p]] of plan.houses.other.entries()){
    const c=cell(...p[0]);
    if(kind==='hall')workshop(c,roof,p,i);
    else shed(c,i,kind,roof,p);
  }
  gardens(cell,plan);
  for(const [kind,p] of plan.fences)if(kind!=='wire'){
    for(let j=1;j<p.length;j++){
      const a=p[j-1],b=p[j],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(L<.01)continue;
      const x=(b[1]-a[1])*.081/L,z=(a[0]-b[0])*.081/L;
      context.collision.insert([[[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]]]);
    }
  }
  power(cell);
  yards(cell);
  station(cell);
  verges(cell);
  return finish();
}

