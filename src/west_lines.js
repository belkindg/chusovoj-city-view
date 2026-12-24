// Kalino–Kutamysh, the western seam, Nikiforovo, Syola and Komarikha.
// The generator keeps OSM support centres. Heights, cable sag, equipment
// and materials are a visual reconstruction. See tools/west_lines.py.
import * as THREE from 'three';
import {beam,shell} from './plant.js';
import data from './west_lines.json';

export const westMasts=data.masts;

// Use each building's own foundation sample. The two small antennas in
// Verkhnechusovskie Gorodki sit on the respective roof ridges, not the slope.
export function westRoofs(ground){
  return [
    {site:'Мичурино',x:-9773.6,z:-2844.2,y:ground.heightAt(-9779.11,-2850.37)+5.4,
     h:13.6,frame:true,base:.68,tip:.39,rows:2,pair:true,angle:37,dishes:2},
    {site:'Верхнечусовские Городки · 27',x:-40433.97,z:14223.97,
     y:ground.heightAt(-40439.73,14227.96)+8.318,h:5.8,angle:42,rows:1,pair:true,dishes:1},
    {site:'Верхнечусовские Городки · 25',x:-40443.83,z:14106.9,
     y:ground.heightAt(-40453.455,14089.36)+9.438,h:6.85,angle:8,rows:1,pair:true,dishes:1},
  ];
}

export function extendWestLines(network){
  const key=([x,z,kv])=>[x,z,kv].join(',');
  const old=new Map(network.nodes.map((p,i)=>[key(p),i]));
  const anchors=data.anchors.map(p=>old.get(key(p)));
  const retired=data.retire.map(p=>old.get(key(p)));
  // Reuse the six obsolete cut-off tower slots. Other regions and transformer
  // yards keep their original indices. The old short stub spans disappear.
  network.links=network.links.filter(([a,b])=>!retired.includes(a)&&!retired.includes(b));
  const refs=data.nodes.map((p,i)=>{
    const id=retired[i]??network.nodes.length;
    network.nodes[id]=p;
    return id;
  });
  const ref=i=>i<0?anchors[-1-i]:refs[i];
  for(const [a,b,...wire] of data.links)network.links.push([ref(a),ref(b),...wire]);
  const stations=[data.station,...data.southStations];
  network.stations=network.stations.concat(stations.map(([name,ring,units])=>
    [name,ring,units.map(([i,x,z])=>[ref(i),x,z])]));
}

const paint=s=>new THREE.Color(s);
const rail=paint('#636c66'),zinc=paint('#979b91'),block=paint('#ada999');
const scoria=paint('#908c7d'),stone=paint('#bab7a8'),red=paint('#844d3f');
const coat=paint('#597073'),lead=paint('#404641'),warning=paint('#dec364');

// The incoming portals, their strings and the two transformers use the shared
// network renderer. This adds the road-side bay, enclosure and secondary gear.
export function westSwitchyard(batch,at,name,ring,collision){
  const site=data.southStations.find(([key])=>key===name);
  if(site)return southernYard(batch,at,site,collision);
  if(name!==data.station[0])return;
  const a=39.7*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  function point(u,v,h=0){
    const x=ring[5][0]+u*c-v*s,z=ring[5][1]+u*s+v*c;
    return [x,at(x,z)+h,z];
  }
  const bar=(p,q,w,h,color)=>beam(batch,p,q,w,h,color);
  const solid=ps=>collision.insert([ps.map(([x,,z])=>[x,z])]);

  function pad(u,v,x,z,h,color){
    const n=Math.ceil((x-u)/2.8),m=Math.ceil((z-v)/2.8);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const l=u+(x-u)*i/n,r=u+(x-u)*(i+1)/n,b=v+(z-v)*j/m,t=v+(z-v)*(j+1)/m;
      batch.quad(point(l,b,h),point(l,t,h),point(r,t,h),point(r,b,h),color);
    }
  }
  // Gravel path from the mapped service spur to the two leaves of the gate.
  for(let i=0;i<8;i++){
    const end=(k,r)=>point(-15.1+2*k,Math.min(22.35,17.55+k*.92)+r,.097);
    batch.quad(end(i,-1.68),end(i,1.68),end(i+1,1.68),end(i+1,-1.68),scoria);
  }
  pad(.85,20.68,4.65,24.03,.095,scoria);
  pad(4.65,12.2,26.7,31.7,.084,stone);
  for(const v of [20.68,24.04,30.2])bar(point(4.78,v,.092),point(26.6,v,.092),.042,.014,scoria);

  // Leave the north-west notch to the control house (OSM 669055036).
  // Along the road, the gate continues the fence instead of blocking the spur.
  function fence(start,end,gate=false){
    const [x,z]=start,dx=end[0]-x,dz=end[1]-z,len=Math.hypot(dx,dz);
    const bays=gate?2:Math.ceil(len/3.4);
    function p(t,h,side=0){
      const u=x+t*dx-side*dz/len,v=z+t*dz+side*dx/len;
      return [u,at(u,v)+h,v];
    }
    solid([p(0,0,.095),p(1,0,.095),p(1,0,-.095),p(0,0,-.095)]);
    for(let i=0;i<=bays;i++){
      const l=i/bays,r=(i+1)/bays;
      const w=gate?.145:.103;
      bar(p(l,-.14),p(l,2.18),w,w,rail);
      if(i===bays)break;
      if(!gate)bar(p(l,.095),p(r,.095),.145,.28,block);
      for(const h of [.35,1.96])bar(p(l,h),p(r,h),.065,.071,rail);
      if(gate){
        bar(p(l,1.15),p(r,1.15),.058,1.55,coat);
        bar(p(l,.39,.051),p(r,1.91,.051),.036,.085,zinc);
        if(!i){
          const plaque=(t,h)=>p(t,h,.095);
          batch.face(plaque(.175,1.26),plaque(.325,1.26),plaque(.25,1.72),warning);
          bar(plaque(.257,1.57),plaque(.239,1.43),.018,.038,lead);
        }
      }else{
        for(let j=1;j<8;j++){
          const t=l+(r-l)*j/8;
          bar(p(t,.21),p(t,2),.028,.028,zinc);
        }
      }
    }
  }
  const edge=v=>[point(.2,v)[0],point(.2,v)[2]];
  fence(ring[1],edge(20.1));
  fence(edge(20.1),edge(24.65),true);
  fence(edge(24.65),ring[0]);
  for(let i=4;i<ring.length;i++)fence(ring[i],ring[(i+1)%ring.length]);

  // Short rows of disconnectors on the secondary side and metal-clad bays.
  for(const u of [9.75,22.36]){
    for(const v of [25.5,28.2]){
      for(const t of [-2,2])bar(point(u+t,v,.04),point(u+t,v,2.63),.18,.18,rail);
      bar(point(u-2.5,v,2.63),point(u+2.5,v,2.63),.22,.17,rail);
      for(const t of [-1.47,0,1.47]){
        const [x,y,z]=point(u+t,v,2.71);
        shell(batch,x,z,y,y+.84,.085,.085,red,6);
        for(const h of [.18,.36,.54,.72])shell(batch,x,z,y+h,y+h+.078,.177,.085,red,6);
        if(v===25.5)bar(point(u+t,v,3.55),point(u+t,28.2,3.55),.054,.069,lead);
      }
    }
    bar(point(u-2.33,30,.26),point(u+2.33,30,.26),1.38,.42,block);
    for(let j=-2;j<=2;j++){
      const m=u+j*.885;
      bar(point(m-.435,30,1.34),point(m+.435,30,1.34),1.09,1.88,coat);
      bar(point(m-.36,30.56,1.34),point(m+.36,30.56,1.34),.035,1.71,zinc);
      bar(point(m-.18,30.59,1.74),point(m+.18,30.59,1.74),.041,.187,lead);
    }
    bar(point(u-2.34,30,2.35),point(u+2.34,30,2.35),1.37,.126,rail);
    solid([point(u-2.32,29.32),point(u+2.32,29.32),point(u+2.32,30.68),point(u-2.32,30.68)]);
  }
}

// Site frames and lengths in the same east/south axes as the feeder portals.
function frame(at,x,z,deg){
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),y=at(x,z);
  return (u,v,h=0)=>[x+c*u-s*v,y+h,z+s*u+c*v];
}
const flat=points=>points.map(([x,,z])=>[x,z]);
const rectangle=(p,l,t,r,b)=>[p(l,t),p(r,t),p(r,b),p(l,b)];

// Gate centres are distances along the surveyed edges. Model closed gates
// flush with the enclosure, so neither leaf can reach across the entrance road.
function enclosure(batch,at,collision,ring,gates,openwork=false){
  const bar=(...args)=>beam(batch,...args);
  for(let k=0;k<ring.length;k++){
    const [x,z]=ring[k],[ex,ez]=ring[(k+1)%ring.length];
    const n=Math.hypot(ex-x,ez-z),dx=(ex-x)/n,dz=(ez-z)/n;
    function p(s,h,v=0){
      const a=x+s*dx-v*dz,b=z+s*dz+v*dx;
      return [a,at(a,b)+h,b];
    }
    collision.insert([flat([p(0,0,-.09),p(n,0,-.09),p(n,0,.09),p(0,0,.09)])]);
    const top=openwork?1.92:2.24;
    function piece(l,r,gate){
      const m=gate?2:Math.ceil((r-l)/3.45);
      for(let j=0;j<m;j++){
        const a=l+(r-l)*j/m,b=l+(r-l)*(j+1)/m;
        const w=openwork?.085:gate?.177:.21;
        bar(p(a,-.16),p(a,top+.11),w,w,gate||openwork?rail:stone);
        if(gate){
          bar(p(a,.55*top),p(b,.55*top),.072,.84*top,coat);
          bar(p(a,.15*top,-.061),p(b,.94*top,-.061),.045,.083,zinc);
          if(!j){
            const mid=(a+b)*.5;
            batch.face(p(mid-.19,1.23,-.078),p(mid+.19,1.23,-.078),p(mid,1.62,-.078),warning);
            bar(p(mid+.03,1.52,-.097),p(mid-.03,1.34,-.097),.026,.044,lead);
          }
        }else if(openwork){
          for(const h of [.19,top])bar(p(a,h),p(b,h),.052,.052,rail);
          bar(p(a,.19),p(b,top),.033,.033,zinc);
          bar(p(a,top),p(b,.19),.033,.033,zinc);
          for(let j=1;j<6;j++){
            const u=a+(b-a)*j/6;
            bar(p(u,.19),p(u,top),.024,.024,zinc);
          }
        }else{
          bar(p(a,1.04),p(b,1.04),.135,2.26,block);
          for(const h of [.3,2.1])bar(p(a,h),p(b,h),.17,.13,stone);
        }
      }
    }
    if(gates[k]){
      const [mid,width]=gates[k],l=mid-width/2,r=mid+width/2;
      piece(0,l,false);piece(l,r,true);piece(r,n,false);
    }else piece(0,n,false);
  }
}

function southernYard(batch,at,[name,ring,units],collision){
  const bar=(...args)=>beam(batch,...args);
  const blue=paint('#465e84'),siding=paint('#b9bcba'),brick=paint('#a2755d');
  function apron(p,l,t,r,b,h=.078,color=scoria){
    const corner=(u,v)=>{const [x,,z]=p(u,v);return [x,at(x,z)+h,z];};
    const n=Math.ceil((r-l)/3),m=Math.ceil((b-t)/3);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=l+(r-l)*i/n,z=t+(b-t)*j/m,e=x+(r-l)/n,f=z+(b-t)/m;
      batch.quad(corner(x,z),corner(x,f),corner(e,f),corner(e,z),color);
    }
  }
  function control(x,z,a,w,d,h,wall=siding,roof=blue){
    const p=frame(at,x,z,a),r=w/2,v=d/2;
    collision.insert([flat(rectangle(p,-r,-v,r,v))]);
    bar(p(-r-.07,0,.04),p(r+.07,0,.04),d+.14,.68,rail);
    bar(p(-r,0,(h+.31)/2),p(r,0,(h+.31)/2),d,h-.31,wall);
    bar(p(-r-.13,0,h-.052),p(r+.13,0,h-.052),d+.27,.096,lead);
    const peak=h+d*.058;
    bar(p(-r-.22,0,peak),p(r+.22,0,peak),.095,.061,roof);
    for(const side of [-1,1]){
      const edge=side*(v+.19),q=side*(r+.17);
      batch.quad(p(-r-.21,edge,h),p(-r-.21,0,peak),p(r+.21,0,peak),p(r+.21,edge,h),roof);
      batch.face(p(q,-v,h),p(q,v,h),p(q,0,peak),roof);
      bar(p(-r-.21,edge,h-.02),p(r+.21,edge,h-.02),.09,.14,zinc);
      bar(p(side*(r-.24),edge,.25),p(side*(r-.24),edge,h-.02),.1,.11,zinc);
      const end=side*(r+.028);
      bar(p(end,-.61,h-.68),p(end,.61,h-.68),.062,.69,rail);
      for(let k=-1;k<=1;k++)bar(p(end+side*.05,-.54,h-.67+k*.16),p(end+side*.05,.54,h-.67+k*.16),.08,.062,zinc);
    }
    const bays=Math.max(1,Math.round(w/3.65));
    for(let i=0;i<bays;i++){
      const u=w*((i+.5)/bays-.5);
      if(i%2===0){
        bar(p(u-.57,-v-.025,h-.79),p(u+.57,-v-.025,h-.79),.061,.62,rail);
        for(let k=-1;k<=1;k++)bar(p(u-.5,-v-.072,h-.79+k*.15),p(u+.5,-v-.072,h-.79+k*.15),.078,.068,zinc);
      }
      if(i===0||i===2){
        bar(p(u-.92,v+.025,1.28),p(u+.92,v+.025,1.28),.058,2.4,lead);
        for(const t of [-.43,.43]){
          bar(p(u+t-.42,v+.067,1.26),p(u+t+.42,v+.067,1.26),.043,2.28,coat);
          for(const y of [.44,.56,.68])bar(p(u+t-.29,v+.097,y),p(u+t+.29,v+.097,y),.028,.054,zinc);
        }
        bar(p(u-1.03,v+.24,2.58),p(u+1.03,v+.24,2.58),.72,.09,roof);
      }else{
        bar(p(u-.71,v+.026,1.89),p(u+.71,v+.026,1.89),.063,1.04,rail);
        for(let j=-2;j<=2;j++)bar(p(u-.64,v+.076,1.89+j*.17),p(u+.64,v+.076,1.89+j*.17),.08,.064,zinc);
      }
    }
  }
  function ceramic(p,u,v,h){
    const [x,y,z]=p(u,v,h);
    shell(batch,x,z,y,y+.81,.087,.087,red,6);
    for(const k of [.16,.36,.56,.76])shell(batch,x,z,y+k,y+k+.064,.173,.087,red,6);
  }
  function disconnectors(p,a,b){
    apron(p,-2.75,a-.55,2.75,b+.55,.092,stone);
    for(const v of [a,b]){
      for(const u of [-1.96,1.96]){
        bar(p(u,v,.08),p(u,v,2.58),.19,.19,rail);
        bar(p(u,v,.08),p(u,v,.41),.54,.54,block);
        collision.insert([flat(rectangle(p,u-.27,v-.27,u+.27,v+.27))]);
      }
      bar(p(-2.48,v,2.59),p(2.48,v,2.59),.26,.16,rail);
      for(const u of [-1.47,0,1.47])ceramic(p,u,v,2.66);
    }
    for(const u of [-1.47,0,1.47]){
      bar(p(u,a,3.48),p(u,b,3.48),.065,.073,lead);
      bar(p(u,a,3.47),p(u,a+.95,3.79),.062,.076,zinc);
    }
  }
  if(name==='Комарихинская'){
    // Small fenced transformer below the station track. No transmission
    // circuit continues to this service enclosure.
    enclosure(batch,at,collision,ring,{2:[2.31,2.14]},true);
    const p=frame(at,-40180.76,21706.05,-25);
    apron(p,-2.2,-2.89,2.2,2.89);
    collision.insert([flat(rectangle(p,-1.62,-.95,1.62,.95))]);
    for(const u of [-1.36,1.36])bar(p(u,0,-.24),p(u,0,6.15),.28,.28,stone);
    for(const h of [1.72,5.83])bar(p(-1.72,0,h),p(1.72,0,h),h<2?1.71:.26,.22,rail);
    bar(p(-.86,0,2.62),p(.86,0,2.62),1.04,1.59,zinc);
    bar(p(-.97,0,3.44),p(.97,0,3.44),1.25,.11,rail);
    for(const v of [-.61,.61])for(let i=-4;i<=4;i++)bar(p(i*.17,v,2.01),p(i*.17,v,3.16),.22,.062,rail);
    for(const u of [-.57,0,.57]){
      ceramic(p,u,0,3.46);ceramic(p,u*1.72,0,5.9);
      bar(p(u,0,4.27),p(u*1.72,0,5.72),.034,.034,lead);
    }
    return;
  }
  if(name==='Сёла'){
    enclosure(batch,at,collision,ring,{0:[19.8,4.65],2:[28.35,3.85]});
    apron(frame(at,-32545.91,14979.8,-3.31),-1.87,-19.68,1.87,19.66);
    control(-32560,14979.5,-89.2,16.1,5.8,3.58);
    control(-32558,14962.4,.8,6.6,3.1,2.84);
    control(-32529,14965.21,.8,12.6,8.3,4.01);
  }else if(name==='Комариха'){
    enclosure(batch,at,collision,ring,{3:[12.42,3.78]});
    control(-40557.1,22544.05,-80,8.9,3.8,3.26,brick,paint('#72584d'));
    apron(frame(at,-40554.6,22537.32,10),-4.65,-1.55,4.43,1.55);
  }
  // Nikiforovo has its own fence, entrance and two sheds in the village plan.
  for(const [i,x,z] of units){
    const p=frame(at,x,z,data.nodes[i][4]);
    apron(p,-3.8,-2.44,3.8,2.44);
    if(name==='Никифорово')disconnectors(p,-9.9,-5.45);
    if(name==='Сёла')disconnectors(p,-17.55,-10.45);
    if(name==='Комариха')disconnectors(p,-5.67,-3.17);
  }
  if(name==='Никифорово'){
    const gate=frame(at,-36049.6,10014.35,60.25);
    // Meet the village gravel apron just inside the gate.
    apron(gate,-1.71,7.38,1.71,10.95);
    apron(gate,3.02,3.1,13.55,6.32);
    apron(gate,9.77,6.32,13.55,10.44);
    const p=frame(at,-36053.8,10040.45,-29.75);
    disconnectors(p,-1.8,1.8);
  }
}

// Equipment shelters visible beside the lattice mast bases.
// Use the mast's existing far/near batches, no independent meshes or updates.
export function westCabinet({s,b,d,x,z,y,at,collision}){
  if(!s.cabinet)return;
  if(s.fenced){
    const p=frame(at,x,z,-45);
    enclosure(b,at,collision,flat(rectangle(p,-5.1,-5.1,5.1,5.1)),{2:[5.1,2.6]},true);
  }
  const [dx,dz,az,w]=s.cabinet,angle=az*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
  const zinc=new THREE.Color('#d0d1c9'),edge=new THREE.Color('#838987');
  const steel=new THREE.Color('#656a66'),stone=new THREE.Color('#ada797');
  const xy=(u,v)=>[x+dx+co*u-si*v,z+dz+si*u+co*v];
  const r=w/2;
  const pad=[xy(-r-.1,-1.15),xy(r+.1,-1.15),xy(r+.1,1.15),xy(-r-.1,1.15)];
  const heights=pad.map(p=>at(...p)),top=Math.max(...heights)+.2;
  const low=Math.min(...heights)-top-.18;
  function p(u,v,h){
    const [i,j]=xy(u,v);
    return [i,top+h,j];
  }
  collision.insert([pad]);
  beam(b,p(-r-.1,0,low/2),p(r+.1,0,low/2),2.3,-low,stone);
  beam(b,p(-r,0,1.15),p(r,0,1.15),2.08,2.3,zinc);
  beam(b,p(-r-.075,0,2.35),p(r+.075,0,2.35),2.25,.13,edge);
  beam(b,p(-1.08,1.07,1.03),p(-.16,1.07,1.03),.07,2.06,edge);
  beam(d,p(-.36,1.124,.95),p(-.23,1.124,.95),.05,.038,steel);
  beam(d,p(.29,1.204,1.54),p(1.17,1.204,1.54),.36,.67,zinc);
  for(let i=0;i<6;i++)beam(d,p(.36,1.394,1.31+i*.09),p(1.1,1.394,1.31+i*.09),.024,.04,steel);
  for(const u of [-r+.04,r-.04])beam(d,p(u,1.054,0),p(u,1.054,2.32),.054,.067,edge);
  beam(d,[x,y+1.68,z],p(0,0,1.68),.16,.079,steel);
}
