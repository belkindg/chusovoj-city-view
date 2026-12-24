// Overhead lines digitised from OpenStreetMap ways around Chusovoy. The data
// include a rim outside the walking boundary so that spans continue uphill.
// power_lines.json: [east,south,kV,construction,arm bearing,height,circuits],
// then [support A,B,phases,A branch,B branch,sag]. Values are visual estimates.
import * as THREE from 'three';
import {beam,shell} from './plant.js';
import {transformer,wire} from './plant_power.js';
import {support,conductors,cablePoint} from './power_spans.js';
import city from './power_lines.json';
import east from './ne_power.json';
import west from './nw_power.json';
import valley from './forest_power.json';
import ridge from './ridge_power.json';

// Negative references point to the existing boundary towers. Preserve the original
// indices for the city and bind the new spans to the same physical insulators.
const join = (lines,start) => {
  const index=i=>i<0 ? -1-i : start+i;
  return lines.links.map(([a,b,...span])=>[index(a),index(b),...span]);
};
export const powerLines = {
  nodes: city.nodes.concat(east.nodes,west.nodes,valley.nodes,ridge.nodes),
  links: city.links.concat(join(east,city.nodes.length),join(west,city.nodes.length+east.nodes.length),
    join(valley,city.nodes.length+east.nodes.length+west.nodes.length),
    join(ridge,city.nodes.length+east.nodes.length+west.nodes.length+valley.nodes.length)),
  stations: city.stations
};
import { extendWestLines, westSwitchyard } from './west_lines.js';
extendWestLines(powerLines);
const network=powerLines;

export const distributionPads=network.stations.map(([,p])=>p);

const paint=s=>new THREE.Color(s);
const steel=paint('#616662'),dark=paint('#494e4b'),light=paint('#919792'),oxide=paint('#775e50');
const foot=paint('#a49c86'),concrete=paint('#8e8b80'),disc=paint('#40625d'),edge=paint('#74958c');
const phase=paint('#414645'),guard=paint('#767770');
const shift=([x,y,z],v)=>[x,y+v,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

function structure(t,at,bar,mesh,register){
  const {x,z,p,base,h,kv,kind,arm,heads,chain}=t;
  const metal=(Math.floor(Math.abs(x/z*17+x))%9===2&&kv<=110)?oxide:steel;
  const large=kv>=220,w=large?.212:kv===35?.126:.153;
  function pier(u,v,size){
    const point=p(u,0,v);
    const [a,,b]=point,level=at(a,b);
    const top=[a,level+.38,b];
    if(mesh){
      bar([a,level-.44,b],top,size,size,foot);
      bar(shift(top,-.03),shift(top,.105),size*.78,size*.78,dark);
    }
    if(register){
      const d=size/2;
      register.insert([[[a-d,b-d],[a+d,b-d],[a+d,b+d],[a-d,b+d]]]);
    }
    return top;
  }
  function girder(a,b,rise,width,ink=metal){
    if(!mesh){bar(a,b,width,rise,ink);return;}
    const count=Math.max(2,Math.ceil(Math.hypot(...a.map((v,i)=>b[i]-v))/1.35));
    let last=a;
    bar(a,b,width,width,ink);bar(shift(a,rise),shift(b,rise),width*.86,width*.86,ink);
    for(let i=1;i<=count;i++){
      const q=mix(a,b,i/count);
      bar(shift(last,i%2?0:rise),shift(q,i%2?rise:0),width*.6,width*.6,ink);
      last=q;
    }
  }
  // Four separate shoes, each set at its own local ground height.
  function shaft(stages){
    let lo;
    for(let k=0;k<stages.length;k++){
      const [y,r,u=0]=stages[k];
      const hi=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([l,v])=>k?p(u+l,y,v):pier(u+l,v,kv===35?.8:1.03));
      if(lo)for(let i=0;i<4;i++){
        const j=(i+1)%4;
        bar(lo[i],hi[i],w,w,metal);
        bar(hi[i],hi[j],w*.61,w*.61,metal);
        if(mesh||i%2===0)bar(lo[i],hi[j],w*.51,w*.51,metal);
        if(mesh&&!((k+i)%3===0&&k>4))bar(lo[j],hi[i],w*.47,w*.47,metal);
      }
      lo=hi;
    }
  }
  if(t.portal){
    const d=arm+(kv===500?2.27:1.18);
    for(const side of [-d,d]){
      const n=Math.ceil(h/2.3);
      const end=pier(side,0,1.06);
      if(mesh){
        const y0=end[1]-t.y;
        for(const sign of [-1,1])bar(p(side+.32*sign,y0),p(side+.32*sign,h),.13,.14,metal);
        for(let i=0;i<n;i++){
          const a=y0+(h-y0)*i/n,b=y0+(h-y0)*(i+1)/n;
          bar(p(side-.32,a),p(side+.32,b),.077,.077,metal);
          bar(p(side+.32,a),p(side-.32,b),.077,.077,metal);
        }
      }else bar(end,p(side,h),.39,.39,metal);
      bar(p(side,h),p(side,h+1.9),.086,.088,steel);
    }
    girder(p(-d-.24,h),p(d+.24,h),.68,.14);
  }else if(t.pole){
    const a=pier(0,0,.93),e=p(0,h);
    if(mesh){
      shell(mesh,x,z,a[1]-.05,e[1]-.53,kv===35?.32:.42,.196,concrete,9);
      for(const y of [1.21,1.37,h-1.7])bar(p(0,y),p(0,y+.082),y>4?.49:.66,y>4?.49:.66,dark);
      bar(p(0,h-.56),e,.18,.18,steel);
    }else bar(a,e,.4,.4,concrete);
  }else if(kind==='gate'){
    const m=arm*.69;
    for(const side of [-1,1]){
      const u=m*side;
      shaft(Array.from({length:9},(_,i)=>[i*(h-4)/8,1.03-.55*i/8,u]));
      bar(p(u,h-4),p(u,h),.26,.26,metal);
      for(const d of [-1,1]){
        const stake=pier(u+side*4,d*12,.62);
        bar(stake,p(u,h-5.1),.046,.046,dark);
      }
    }
    girder(p(-arm-.8,h-4),p(arm+.8,h-4),1.52,.19);
  }else if(kind==='fork'||kind==='delta'||kind==='mono'){
    const half=kind==='mono'?2.3:arm*.69,split=h-(kind==='mono'?10:14);
    const end=kind==='mono'?.71:1;
    const n=Math.ceil(split/3.42);
    shaft(Array.from({length:n+1},(_,i)=>[split*i/n,base+(end-base)*i/n]));
    for(const sign of [-1,1]){
      const start=p(sign*end,split),stop=p(sign*half,h-4);
      girder(start,stop,.62,.18);bar(p(sign*end,split-.37),p(sign*(half-.97),h-4),.17,.17,metal);
      if(kind!=='mono')bar(stop,p(sign*half,h),.19,.19,metal);
      const tip=kind==='mono'?half:arm+.45;
      bar(p(sign*tip,h-4),p(sign*half,h-.6),.12,.13,metal);
    }
    const edge=kind==='mono'?half+.14:arm+.49;
    girder(p(-edge,h-4),p(edge,h-4),kind==='mono'?.64:1.26,.17);
    if(kind==='mono'){
      for(const sign of [-1,1])bar(p(sign*half,h-4),p(0,h),.154,.154,steel);
    }
  }else{
    const lower=heads.at(-1)[1]+chain;
    const n=Math.max(3,Math.ceil(lower/3.18)),r=kind==='shore'?.73:kv===35?.54:.64;
    const stages=Array.from({length:n+1},(_,i)=>[lower*i/n,r+(base-r)*(1-i/n)]);
    for(let y=lower+2.45;y<h-.6;y+=2.45)stages.push([y,r-(r-.21)*(y-lower)/(h-lower)]);
    stages.push([h,.16]);shaft(stages);
  }

  for(const [u,y]of heads){
    const top=y+chain;
    if(!t.gantry&&kind!=='mono'&&!t.portal){
      const sign=Math.sign(u),tip=p(u,top);
      if(t.pole){
        bar(p(-.15*sign,top),p(u+.14*sign,top),.137,.108,dark);
        bar(p(0,top-.94),p(u*.81,top),.063,.08,dark);
      }else{
        const root=p(.35*sign,top);
        const dy=Math.min(h-top-.22,Math.abs(u)*.4);
        bar(root,tip,.142,.134,metal);
        bar(p(.33*sign,top+dy),tip,.083,.108,metal);
        if(mesh)for(let i=1;i<=4;i++){
          const s=.35*sign+(u-.35*sign)*i/5;
          bar(p(s,top),p(s,top+dy*(1-i/5)),.057,.058,metal);
          bar(p(s,top+dy*(1-i/5)),p(s-(u-.35*sign)/5,top),.05,.049,metal);
        }
      }
    }
    const socket=p(u,y);
    bar(socket,p(u,top),.077,.071,disc);
    if(mesh){
      const count=Math.max(4,Math.round(chain/.155));
      for(let i=1;i<=count;i++){
        const v=socket[1]+chain*(i-.4)/(count+1),r=large?.177:.146;
        shell(mesh,socket[0],socket[2],v,v+.071,r,.073,i%2?disc:edge,7);
      }
      bar(p(u,y,-.19),p(u,y,.19),.125,.09,dark);
    }
  }
}

function drawSpan(routes,kv,bar,detail){
  for(const line of routes){
    const [a,b,,guardWire]=line;
    const len=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.max(5,Math.ceil(len/12));
    const w=guardWire?.034:kv>=220?.069:.046;
    let last=a;
    for(let i=1;i<=count;i++){
      const tip=cablePoint(line,i/count);
      bar(last,tip,w,w,guardWire?guard:phase);
      if(detail&&kv===500&&!guardWire&&len>43){
        for(const sign of [-1,1]){
          const shiftWire=q=>[q[0]+sign*.217*(b[2]-a[2])/len,q[1]-.304,q[2]-sign*.217*(b[0]-a[0])/len];
          bar(shiftWire(last),shiftWire(tip),.038,.038,phase);
          if(i%5===0)bar(tip,shiftWire(tip),.04,.04,light);
          if(i===1)bar(last,shiftWire(last),.044,.044,dark);
          if(i===count)bar(tip,shiftWire(tip),.044,.044,dark);
        }
      }
      last=tip;
    }
  }
}

// The fine members and strings are generated only when approaching a line.
// A continuous one-pixel trace also survives at street and valley distances,
// where a physical cable is narrower than a pixel.
export function transmission(scene,terrain,Triangles,collision){
  const at=terrain.heightAt,nodes=network.nodes.map(q=>{
    const tower=support(q,at);
    // The two existing gantries at Скальная have a different crossarm pitch.
    if(q[7])tower.heads.forEach((pin,i)=>pin[0]=(i-1)*q[7]);
    return tower;
  });
  const cells=new Map(),step=312;
  const model=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  for(const [name,ring,units] of network.stations){
    const batch=new Triangles();
    westSwitchyard(batch, at, name, ring, collision);
    for(const [i,x,z]of units){
      const n=nodes[i],angle=network.nodes[i][4];
      const machine=transformer(batch,at,[x,z],angle+90);
      collision.insert([[[-3.42,-2.15],[3.42,-2.15],[3.42,2.15],[-3.42,2.15]].map(([u,v])=>{
        const [a,,b]=machine(u,v,0);return [a,b];
      })]);
      for(let j=0;j<n.heads.length;j++){
        const [s,h]=n.heads[j];
        wire(batch,n.p(s,h),machine((j%3-1)*1.47,-.45,5.68),.25,.054);
      }
    }
    if(name==='Чунжино')for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/3.4);
      for(let j=0;j<n;j++){
        const [x,z]=mix(a,b,j/n),[u,v]=mix(a,b,(j+1)/n);
        beam(batch,[x,at(x,z)+1,z],[u,at(u,v)+1,v],.13,2.06,concrete);
      }
    }
    const mesh=batch.mesh(model);mesh.name='Подстанция · '+name;
    scene.add(mesh);
  }
  const strokes=[.77,.48,.29,.13].map(opacity=>new THREE.LineBasicMaterial({
    vertexColors:true,transparent:true,opacity,depthWrite:false,toneMapped:false
  }));
  function tile(x,z){
    const ix=Math.floor(x/step),iz=Math.floor(z/step),key=ix+':'+iz;
    if(!cells.has(key))cells.set(key,{x:(ix+.5)*step,z:(iz+.5)*step,posts:[],spans:[]});
    return cells.get(key);
  }
  for(const node of nodes)if(node.kind!=='yard')tile(node.x,node.z).posts.push(node);
  for(const link of network.links){
    const a=nodes[link[0]],b=nodes[link[1]];
    tile((a.x+b.x)/2,(a.z+b.z)/2).spans.push([conductors(nodes,link),a.kv]);
  }
  function build(cell,batch){
    const coords=[],colors=[];
    const rod=batch?((a,b,w,d,ink)=>beam(batch,a,b,w,d,ink)):((a,b,w,d,ink)=>{
      coords.push(...a,...b);
      colors.push(ink.r,ink.g,ink.b,ink.r,ink.g,ink.b);
    });
    for(const post of cell.posts)structure(post,at,rod,batch,batch?null:collision);
    for(const [runs,kv] of cell.spans)drawSpan(runs,kv,rod,Boolean(batch));
    if(batch){
      cell.mesh=batch.mesh(model);cell.mesh.name='ЛЭП · опоры и провода';
      cell.mesh.castShadow=true;
      scene.add(cell.mesh);
    }else{
      const lines=new THREE.BufferGeometry();
      lines.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
      lines.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      cell.trace=new THREE.LineSegments(lines,strokes[1]);
      cell.trace.name='ЛЭП · дальние пролёты';
      scene.add(cell.trace);
    }
  }
  for(const c of cells.values())build(c,null);
  return (x,z)=>{
    for(const c of cells.values()){
      const d=(c.x-x)**2+(c.z-z)**2,close=d<468**2;
      c.trace.visible=d<2700**2;
      c.trace.material=strokes[d<620**2?0:d<1150**2?1:d<1780**2?2:3];
      if(close&&!c.mesh)build(c,new Triangles());
      if(c.mesh){
        c.mesh.visible=close;
        if(d>1200**2){
          c.mesh.geometry.dispose();
          scene.remove(c.mesh);c.mesh=null;
        }
      }
    }
  };
}

// Cut the canopy, leaving the understory through the clearings. Keep the
// wider strip corresponding to the horizontal arrangement of the 500 kV line.
export function transmissionVerge(){
  const grid=new Map(),step=74;
  const key=(i,j)=>i+j*1024;
  for(const [a,b,n] of network.links){
    const [x,z,v]=network.nodes[a],[x2,z2]=network.nodes[b];
    const u=x2-x,d=z2-z,l2=u*u+d*d;
    const r=v===500?(n===1?8:22):v===220?14:v===110?10.75:7.5;
    const line={x,z,u,d,l2,r};
    for(let j=Math.floor((Math.min(z,z2)-r)/step);j<=Math.floor((Math.max(z,z2)+r)/step);j++){
      for(let i=Math.floor((Math.min(x,x2)-r)/step);i<=Math.floor((Math.max(x,x2)+r)/step);i++){
        const k=key(i,j);
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(line);
      }
    }
  }
  return tree=>{
    const [x,z,h,,v]=tree;
    const hits=grid.get(key(Math.floor(x/step),Math.floor(z/step)));
    if(!hits)return tree;
    let cap=h;
    for(const q of hits){
      const a=x-q.x,b=z-q.z;
      const t=Math.max(0,Math.min(1,(a*q.u+b*q.d)/q.l2));
      const dist=Math.hypot(a-q.u*t,b-q.d*t);
      if(dist>=q.r)continue;
      if((t<.02||t>.98)&&dist<4.8)return null;
      cap=Math.min(cap,1.35+.21*(v%6)+Math.max(0,dist/q.r-.6)*6.4);
    }
    return cap===h?tree:[x,z,Math.round(cap*10)*.1,6,v];
  };
}
