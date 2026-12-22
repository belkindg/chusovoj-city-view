// Старый город. Вынесенные тротуары, угловые площадки, дворовые проезды и стоянки.
// The two viewers share the same ground sampler, ramp locations and walking faces.
import plan from './old_approaches.json';
import { carpet, oldStreetHeight } from './old_courtyards.js';
import { motor } from './newtown_southyards_ground.js';
import { paint, mix } from './newtown_forms.js';
import { barrier, guard, sign } from './old_street_art.js';
import { beam } from './plant.js';
import { curb } from './mechanical.js';
import { roadSign } from './mechanical_equipment.js';
import { wallFrame } from './architecture.js';

const top = (color,h=.052,dip=false,over=.023)=>['b',h,color,dip,true,.73,over];
const paving={
  walk:['asphalt',.135,'#aaa69d',true,false,1.58],
  step:['asphalt',.135,'#b6b09f',true,false,1.11],
  alley:['asphalt',.106,'#a6a398',true,false,1.76],
  concrete:['asphalt',.101,'#b4b0a4',true,false,1.66],
  path:['asphalt',.084,'#99948a',true,false,1.84],
  tow:['sand',.055,'#ab967b'],
  loose:['sand',.053,'#a49883'],
  crush:['sand',.056,'#928c7e'],
  worn:['sand',.046,'#a69172'],
  drive:['asphalt',.062,'#797974',false,false,2.04],
  parking:['asphalt',.069,'#83817c',false,false,1.55],
  marked:['asphalt',.07,'#807d77',false,false,1.53],
  bay:['sand',.057,'#998d78'],
  bare:['sand',.051,'#938267'],
  lip:['asphalt',.093,'#ada99d',true],
  verge:['sand',.038,'#928778'],
  bank:['sand',.043,'#998b74'],
  apron:['asphalt',.066,'#908d87'],
  cycle:top('#e7e4db',.135,true,.016),
  bus:top('#e3bf65',.135,true,.017),
  park:top('#eeebdf',.07,false,.017),palace:top('#eeebdf',.09,false,.018),
  bump:top('#d5b84a',.135,true,.016),
  chalk:top('#e2ded0'),stripe:top('#f4f1df'),ochre:top('#f2c647')
};
const edges={
  road:[.177,.194],soft:[.093,.115],tile:[.128,.152],back:[.101,.149],
  hard:[.171,.169],city:[.134,.152],brick:[.138,.151],alley:[.096,.119],
  pale:[.112,.137],lot:[.151,.144]
};
const joint=paint('#817e75'),white=paint('#efeadd');
function stripe(b,c,x,z,x1,z1,w,lift,ink,gap){
  const d=Math.hypot(x1-x,z1-z);
  if(d<.001)return;
  const dx=(x1-x)*w*.5/d,dz=(z1-z)*w*.5/d,n=Math.max(1,Math.ceil(d/.82));
  let last;
  for(let i=0;i<=n;i++){
    const u=x+(x1-x)*i/n,v=z+(z1-z)*i/n;
    const spot=(j,k)=>[j,c.at(j,k)+oldStreetHeight(j,k,lift)+gap,k];
    const a=spot(u+dz,v-dx),r=spot(u-dz,v+dx);
    if(last)b.quad(last[0],last[1],r,a,ink);
    last=[a,r];
  }
}
function bicycle(c,[x,z,a]){
  const rad=a*Math.PI/180,t=Math.cos(rad),s=Math.sin(rad);
  const p=(u,v)=>[x+t*u-s*v,z+s*u+t*v];
  const line=(a,b,w=.055)=>stripe(c.b,c,...p(...a),...p(...b),w,.135,white,.018);
  for(const u of [-.48,.48]){
    let v;
    for(let j=0;j<=14;j++){
      const ang=j*Math.PI/7,q=[u+.293*Math.cos(ang),.09+.245*Math.sin(ang)];
      if(v)line(v,q,.044);
      v=q;
    }
  }
  const frame=[[-.48,.09],[-.173,-.18],[0,.09],[-.48,.09],[0,.09],[.337,-.18],[-.173,-.18],[-.26,-.32]];
  for(let k=1;k<frame.length;k++)line(frame[k-1],frame[k]);
  line([-.36,-.32],[-.11,-.32],.065);
  line([.48,.09],[.28,-.337]);
  line([.25,-.337],[.462,-.337]);
}
function park(c,[,x,z,angle]){
  const a=angle*Math.PI/180;
  const f=wallFrame([x,z],[x-Math.sin(a),z+Math.cos(a)],c.at(x,z));
  beam(c.b,f.point(0,-.15,0),f.point(0,2.66,0),.072,.072,paint('#747776'));
  sign(c,f,0,2.36,.072,'P',.71,.73,'#19468b','#fffff9',true);
}
function crashBarrier(c,points){
  const b=c.b,steel=paint('#838883'),grey=paint('#a7aaa5'),top=paint('#bcbeba'),red=paint('#af2d24');
  // The safety beam follows the slope above the railway, pressed ribs towards the road.
  for(let i=1;i<points.length;i++){
    const a=points[i-1],r=points[i],dx=r[0]-a[0],dz=r[1]-a[1],L=Math.hypot(dx,dz);
    if(L<.03)continue;
    const n=Math.max(1,Math.round(L/3.17));
    let prev;
    for(let j=0;j<=n;j++){
      const x=a[0]+dx*j/n,z=a[1]+dz*j/n,y=c.at(x,z);
      const p=(h,d=0)=>[x+dz*d/L,y+h,z-dx*d/L];
      if(j||i===1)beam(b,p(-.1),p(.76),.1,.132,steel);
      if(prev){
        for(const [lo,hi,s,t,tint]of [[.48,.574,.071,.146,grey],[.574,.65,.146,.073,steel],[.65,.725,.073,.146,grey],[.725,.802,.146,.069,top]])
          b.quad(prev(lo,s),prev(hi,t),p(hi,t),p(lo,s),tint);
        if(j===n&&i%2===1)beam(b,p(.588,.159),p(.698,.159),.064,.046,red);
      }
      prev=p;
    }
    barrier(c,a,r,.114);
  }
}
function rail(c,points,type){
  if(type==='beam')return crashBarrier(c,points);
  const gold=type==='ochre',court=type==='court'||gold,iron=paint(gold?'#977337':court?'#969b9c':'#959e9f');
  const h=court?1.08:.89,dy=gold?.058:court?.13:.156;
  guard(c,points,h,gold?'#b18738':court?'#929b98':'#9fa9a8',dy,court?2.45:2.08,court?[.093,1]:[.24,.78,1],true);
  // Thin welded intermediate infill sits in the short-range batch.
  c.detail(b=>{
    for(let i=1;i<points.length;i++){
      const p=points[i-1],d=points[i],dist=Math.hypot(d[0]-p[0],d[1]-p[1]);
      const n=Math.max(1,Math.round(dist/(court?2.45:2.08)));
      const at=t=>{const [x,z]=mix(p,d,t),y=c.at(x,z)+dy;return u=>[x,y+u*h,z];};
      for(let k=0;k<n;k++){
        if(court){
          const left=at(k/n),r=at((k+1)/n);
          for(let j=1;j<9;j++){
            const t=j/9;
            beam(b,mix(left(.093),r(.093),t),mix(left(1),r(1),t),.024,.022,iron);
          }
        }else{
          const a=at((k+.095)/n),b0=at((k+.905)/n);
          for(const col of [a,b0])beam(b,col(.24),col(.78),.028,.028,iron);
          for(const lev of [.37,.65])beam(b,a(lev),b0(lev),.026,.03,iron);
        }
      }
    }
  });
}
export function oldApproaches(site){
  for(const tile of plan.tiles)carpet(site(tile[1]+32,tile[2]+32),tile,paving);
  for(const [type,path]of plan.curbs)curb(site(...path[0]),path,...edges[type]);
  for(const row of plan.cars)motor(site(row[0],row[1]),row);
  for(const [type,points]of plan.guards)rail(site(...points[0]),points,type);
  for(const row of plan.signs){
    const c=site(row[1],row[2]);
    if(row[0]==='parking')park(c,row);else roadSign(c,row);
  }
  for(const row of plan.cycle)bicycle(site(row[0],row[1]),row);
  for(const [type,x,z,u,v]of plan.joints){
    const c=site(x,z);
    c.detail(b=>stripe(b,c,x,z,u,v,.024,paving[type][1],joint,.008));
  }
}
