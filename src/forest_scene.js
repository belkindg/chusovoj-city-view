import original from './forest_plan.json';
import {buildKryazh,footprints as villageFootprints,mapRoads as villageRoads} from './west_kryazh.js';
export {prepare,grades,tint} from './west_kryazh_ground.js';
import {stationSlope} from './stantsionnaya.js';
import {villageBatches} from './ne_pol.js';
import {col,cottage,shed} from './ne_pol_houses.js';
import {gardens,roads} from './ne_pol_site.js';
import {beam} from './plant.js';
import {fragment,outcrops,generator} from './forest_rocks.js';

// Replace the old, incomplete footprints of Kryazh. Keep the original
// survey IDs elsewhere, including in Shipitsino. The track starting at
// (-8006,795) already has its original road and paving in the city data.
const keep=([[x,z]])=>x< -9290||x> -7900||z<730||z>1310;
const plan={...original,
  roads:original.roads.filter(r=>keep(r[3])),
  paths:original.paths.filter(r=>keep(r[1])),
  fences:original.fences.filter(r=>keep(r[1]))
};
export const footprints=plan.houses.concat(plan.other).map(v=>v[2]).filter(keep).concat(villageFootprints);
export const mapRoads=plan.roads.map(([name,width,type,path])=>[
  type==='a'?'avenue':type==='d'||type==='p'?'path':'street',width,name,false,false,path
]).concat(villageRoads);

function forestFloor(cell,path){
  const random=generator(738);
  const grass=['#5d7237','#73804a','#808851','#819645','#729044','#546637','#a3a15c'].map(col);
  const stalks=['#b39a68','#a59a68','#989353'].map(col);
  const leaves=['#657940','#538047','#7c9a43','#86904c','#718738','#719334'].map(col);
  function turf(c,x,z,w,h,straw=0) {
    const b=c.fine,at=c.at;
    for(let j=0;j<7;j++){
      const q=6.28*random(),u=Math.cos(q),v=Math.sin(q);
      const X=x+w*(random()-.5),Z=z+w*(random()-.5),Y=at(X,Z);
      const k=h*(.43+.61*random()),reach=k*(.27+.5*random());
      const r=h*.062+.012;
      const color=straw?stalks[j%3]:grass[Math.floor(7*random())];
      b.face([X+v*r,Y-.056,Z-u*r],[X-v*r,Y-.056,Z+u*r],[X+u*reach,Y+k,Z+v*reach],color);
    }
  }
  function fern(c,x,z,size){
    const base=c.at(x,z)-.02;
    for(let k=0;k<8;k++){
      const theta=2.4*k+x,dx=Math.cos(theta),dz=Math.sin(theta);
      const L=size*(.63+.41*random()),H=L*(1.12-.054*k),B=c.fine;
      const point=(q,t)=>[x+dx*q*L+dz*t,base+(1.87*q-1.28*q*q)*H,z+dz*q*L-dx*t];
      B.face(point(0,.014),point(.93,0),point(0,-.014),grass[3]);
      for(let j=1;j<=5;j++){
        const a=.128*j+.08,w=(.05+.093*Math.sin(Math.PI*a))*L;
        const paint=leaves[(k+j)%leaves.length];
        for(const side of [-1,1])B.face(point(a,0),point(a+.091,0),point(a+.122,w*side),paint);
      }
    }
  }
  function log(x,z,X,Z,r){
    const c=cell(x,z),t=c.at,b=c.detail;
    const a=[x,t(x,z)+r*.69,z],p=[X,t(X,Z)+r*.72,Z];
    const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
    const bark=['#564937','#61513c','#786044','#584931','#7c6b53','#625344'].map(col);
    const split=col('#b89a72');
    const trunk=u=>{
      const off=r*.77*Math.sin(u*4.86);
      return [x+(X-x)*u+dz*off,a[1]+(p[1]-a[1])*u+.17*Math.sin(u*Math.PI),z+(Z-z)*u-dx*off];
    };
    let last;
    for(let j=0;j<=8;j++){
      const u=j/8,m=trunk(u),ring=[];
      for(let k=0;k<9;k++){
        const angle=k*Math.PI*2/9,w=r*(.92+.16*random())*(1.14-.69*u),v=Math.cos(angle)*w;
        const chip=(!j||j===8)?r*(random()-.5):0;
        ring.push([m[0]+v*dz+dx*chip,m[1]+Math.sin(angle)*w,m[2]-v*dx+dz*chip]);
      }
      for(let k=0;k<9;k++){
        const l=(k+1)%9;
        if(last)b.quad(last[k],last[l],ring[l],ring[k],bark[(k+Math.floor(random()*1.25))%6]);
        if(!j)b.face(m,ring[l],ring[k],split);
        if(j===8)b.face(m,ring[k],ring[l],split);
      }
      last=ring;
    }
    for(let i=0;i<9;i++){
      const u=.15+i*.1+.04*random(),q=trunk(u);
      const side=(i%2?1:-1)*(.21+.75*random()),reach=.16+.36*random();
      const end=[q[0]+reach*dx+side*dz,q[1]+.04+.32*random(),q[2]+reach*dz-side*dx];
      beam(c.fine,q,end,r*.39,r*.41,bark[i%6]);
      if(i%3!==1){
        const tip=[end[0]+.3*dx+.13*dz,end[1]+random()*.22,end[2]+.3*dz-.13*dx];
        beam(c.fine,end,tip,r*.15,r*.15,bark[1]);
      }
    }
  }
  for(const [k,border] of plan.basins.entries()){
    const [cx,cz,h]=k?[8437.17,2526.59,12.44]:[10745,2544,9.28];
    const c=cell(cx,cz);
    for(let i=0;i<border.length;i++){
      const p=border[i],q=border[(i+1)%border.length];
      const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*5.8);
      for(let j=0;j<n;j++){
        const t=(j+random())/n,X=p[0]+(q[0]-p[0])*t,Z=p[1]+(q[1]-p[1])*t;
        const d=Math.hypot(X-cx,Z-cz),nx=(X-cx)/d,nz=(Z-cz)/d;
        if(nx<-.75)continue;
        const r=.055+.51*random()**3,offset=2.55*random()**2.33;
        const x=X+nx*offset,z=Z+nz*offset,y=c.at(x,z);
        if(y>h-.32&&y<h+1.8)fragment(c.detail,x,z,y-.05*r,r,r*(.34+.61*random()),r*.7,t*6.28,random,.33);
        if(y>h+.05&&y<h+1.86&&random()<.56)turf(c,x,z,.47,.19+.36*random());
        if(random()<.125&&y>h+.18)fern(c,x,z,.36+.49*random());
      }
    }
    const rad=k?13:21;
    for(let i=0;i<(k?270:626);i++){
      let x=cx+rad*(random()*2-1),z=cz+rad*(random()*2-1);
      const y=c.at(x,z);
      if(y<h+.12||(k===0&&x>10740&&z>2550&&z<2557))continue;
      turf(c,x,z,.76,.27+.43*random());
      if(random()<.14)fern(c,x,z,.35+.69*random());
    }
  }
  // Ferns follow the two damp sides of the depression up to the ledge.
  for(const sign of [-1,1])for(let j=0;j<87;j++){
    const u=sign*(2.05+3.74*random()),v=1.4+random()*7.9;
    const x=8476.08+.9231*u-.3844*v,z=2493.41+.3844*u+.9231*v;
    const c=cell(x,z);
    if(random()<.62)fern(c,x,z,.45+1.08*random());
    else turf(c,x,z,.61,.71*random()+.26);
  }
  log(10751.5,2534.3,10757.6,2537.9,.162);
  log(10734.6,2556.7,10736.3,2551.8,.104);
  log(8434.1,2520.8,8442.4,2521.9,.126);
  // Snag in the karst bowl and an old fire ring in the recorded campsite.
  const c=cell(10745,2544),rind=col('#604c34');
  beam(c.detail,[10739.6,9.92,2551.5],[10742.8,9.1,2547.7],.13,.13,rind);
  beam(c.fine,[10741.5,9.42,2549.28],[10742.22,9.68,2549.17],.053,.062,rind);
  for(let k=0;k<17;k++){
    const u=k*6.283/17,x=10783.91+.65*Math.cos(u),z=2584.78+.65*Math.sin(u);
    fragment(c.fine,x,z,c.at(x,z),.144,.096,.153,u,random,.07);
  }
  for(let k=0;k<8;k++){
    const x=10783.5+.08*k,z=2584.37+random()*.67;
    beam(c.fine,[x,c.at(x,z)+.036,z],[x+.4,c.at(x+.4,z+.24)+.052,z+.24],.082,.089,col('#473d35'));
  }
  log(10785.94,2583.02,10784.82,2587.16,.148);
  // Low growth follows the moisture line of the two springs and the talus at Arkhipovka.
  for(const [cx,cz,r,n] of [[10778,2593,31,686],[10773,2565,23,462],[10676,2564,36,768],[8439,2531,32,655],
    [2505,338,34,542],[2640,399,48,730],[1074,-868,79,1252],[3205,1004,67,614],[6786,3588,39,293]]){
    const b=cell(cx,cz);
    for(let i=0;i<n;i++){
      const x=cx+(random()-.5)*2*r,z=cz+(random()-.5)*2*r;
      const y=b.at(x,z);
      if(y<(cx>10400?3.27:cx>8300?2.07:.9))continue;
      if(cx>10400&&(x<10679||x<10759&&z<2554||x>10768&&x<10786&&z>2562&&z<2608))continue;
      if(cx===8439&&x<8445&&z<2531&&z>2521)continue;
      turf(b,x,z,.61,.29+.46*random(),cx<4000&&random()<.45);
    }
  }
}
function trackside(cell) {
  // Marker posts at the approaches to the bridge over the Lysva.
  for(const [x,z,dx,dz] of [[-8780.57,601.2,-.902,-.435],[-8723.9,633.9,.891,.453]]){
    for(let j=0;j<4;j++)for(const sign of [-1,1]){
      const u=x+dx*(4+j*11)+dz*4.19*sign,v=z+dz*(4+j*11)-dx*4.19*sign;
      const c=cell(u,v),y=c.at(u,v);
      beam(c.detail,[u,y-.18,v],[u,y+.93,v],.135,.142,col('#d4d3c4'));
      beam(c.fine,[u,y+.56,v],[u,y+.81,v],.151,.156,col('#514f47'));
    }
  }
}

export function build(ground,scene,context) {
  const {cell,finish}=villageBatches(ground,scene,context,'Леса Чусовой и Лысьвы');
  for(const row of plan.roads)roads(cell(...row[3][0]),{roads:[row],paths:[]});
  roads(cell(-8501,861),{roads:[],paths:plan.paths});
  for(const [i,[cover,h,p]] of plan.houses.entries()){
    if(!keep(p))continue;
    const c=cell(...p[0]);
    cottage(c,1871+i,cover,c.at((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2),h,p);
  }
  for(const [i,[style,cover,p]] of plan.other.entries())if(keep(p))shed(cell(...p[0]),1976+i,style,cover,p);
  gardens(cell,plan);
  for(const [,p] of plan.fences){
    const [[x,z],[a,b]]=p,d=Math.hypot(a-x,b-z);
    if(d<.34)continue;
    const u=(b-z)*.077/d,v=(x-a)*.077/d;
    context.collision.insert([[[x+u,z+v],[a+u,b+v],[a-u,b-v],[x-u,z-v]]]);
  }
  buildKryazh(cell);
  trackside(cell);
  forestFloor(cell);
  // Retain the neighbouring outcrops. The two mapped edges and the
  // intervening ribs on Station Hill now share their own relief.
  const resurveyed=new Set([1118648749,1118648392,2,3,4,5]);
  const rocks=outcrops(ground,scene,context,plan.cliffs.filter(r=>!resurveyed.has(r.id)));
  const slope=stationSlope(ground,scene,context,cell);
  const detail=finish();
  return (x,z,y)=>{rocks(x,z);slope(x,z);detail(x,z,y);};
}
