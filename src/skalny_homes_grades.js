// В кварталах Скального перепад на одном доме доходит до четырёх метров.
// Подошва дома выравнивается, земля уходит к естественной поверхности за
// оградой. Соседние откосы смешиваем, чтобы граница двух усадеб не была
// ступенькой. Школьные площадки и пути получают приоритет в crossingTerrain.
import layout from './skalny_town.json';

const multi=new Set(['wood-apartments','brick-apartments','barracks']);
const gradeTypes=new Set([...multi,'izba','garage','bathhouse','shed']);
const size=54;
export function grades(ground,data) {
  if(ground.colors&&data?.terrain)lawns({...data.terrain,colors:ground.colors});
  const cells=new Map(), at=ground.heightAt;
  for (const {kind,corners} of layout.buildings) {
    if (!gradeTypes.has(kind)) continue;
    const block=multi.has(kind), garage=kind==='garage', house=kind==='izba';
    const levels=corners.map(p=>at(...p)), lo=Math.min(...levels), hi=Math.max(...levels);
    const range=hi-lo;
    if (!block && range<(house?.52:.74)) continue;
    const base=levels.reduce((sum,h)=>sum+h,0)/levels.length;
    const [a,b]=corners, dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
    const x=dx/length, z=dz/length;
    const along=corners.map(([u,v])=>u*x+v*z), across=corners.map(([u,v])=>v*x-u*z);
    const s0=Math.min(...along),s1=Math.max(...along),t0=Math.min(...across),t1=Math.max(...across);
    const lip=block?1.8:house?1.08:.76;
    const fade=Math.min(11.6,(block?6.35:3.6)+range*1.75), reach=lip+fade;
    const pad={base,x,z,s0,s1,t0,t1,lip,fade,soft:garage?.21:block?.104:.136};
    const ix=corners.map(p=>p[0]), iz=corners.map(p=>p[1]);
    for(let i=Math.floor((Math.min(...ix)-reach)/size);i<=Math.floor((Math.max(...ix)+reach)/size);i++){
      for(let j=Math.floor((Math.min(...iz)-reach)/size);j<=Math.floor((Math.max(...iz)+reach)/size);j++){
        const key=i+','+j;
        if(!cells.has(key))cells.set(key,{i,j,pads:[],spacing:3.6});
        const cell=cells.get(key);
        cell.pads.push(pad);
        if(block||range>2.32)cell.spacing=2.25;
        else if(house)cell.spacing=Math.min(cell.spacing,3);
      }
    }
  }
  return Array.from(cells.values(), ({i,j,pads,spacing})=> {
    const left=i*size,north=j*size,right=left+size,south=north+size;
    return { bounds:[left,north,right,south],spacing,gradeGround(X,Z,y) {
      if(X<left||Z<north||X>=right||Z>=south)return;
      let level=0,den=0,weight=0;
      for(const {base,x,z,s0,s1,t0,t1,lip,fade,soft} of pads){
        const s=X*x+Z*z,t=Z*x-X*z;
        const a=Math.max(0,s0-s,s-s1),b=Math.max(0,t0-t,t-t1);
        if(a>fade+lip||b>fade+lip)continue;
        const dist=Math.sqrt(a*a+b*b);
        const d=Math.max(0,dist-lip)/fade;
        if(d>=1)continue;
        const w=1-d*d*(3-2*d),blend=w*w/(1+dist*dist*1.44);
        level+=(base+Math.max(-.31,Math.min(.31,(y-base)*soft)))*blend;
        den+=blend;
        weight=Math.max(weight,w);
      }
      if (den>0) return {weight,distance:0,y:y+(level/den-y)*weight};
    }};
  });
}

// Грядки и ограды лежат на своей земле. Подкрашиваем узлы того же DEM,
// чтобы газон не проходил сквозь лестницы и садовые тропинки.
const gardens=new Map(layout.yards.map(y=>[y.house,y.corners]));
const sites=layout.buildings.flatMap(({kind,corners,id})=>{
  if(kind!=='izba'&&!multi.has(kind))return [];
  const garden=gardens.get(id);
  const outline=garden||corners;
  const [[x,z],[tx,tz],,[bx,bz]]=outline;
  const length=Math.hypot(tx-x,tz-z),depth=Math.hypot(bx-x,bz-z);
  const dx=(tx-x)/length,dz=(tz-z)/length;
  const margin=garden?3:kind==='brick-apartments'?24:kind==='izba'?12:13;
  const X=outline.map(v=>v[0]),Z=outline.map(v=>v[1]);
  return [{x,z,dx,dz,length,depth,margin,
    left:Math.min(...X)-margin,right:Math.max(...X)+margin,
    top:Math.min(...Z)-margin,bottom:Math.max(...Z)+margin}];
});
function lawns({min:[x,z],size:[nx,nz],step,colors}){
  const strength=new Map();
  const east=x+(nx-1)*step,south=z+(nz-1)*step;
  for(const p of sites){
    if(x>p.right||z>p.bottom||east<p.left||south<p.top)continue;
    const l=Math.max(0,Math.ceil((p.left-x)/step)),e=Math.min(nx-1,Math.floor((p.right-x)/step));
    const a=Math.max(0,Math.ceil((p.top-z)/step)),b=Math.min(nz-1,Math.floor((p.bottom-z)/step));
    for(let j=a;j<=b;j++)for(let i=l;i<=e;i++){
      const u=x+i*step-p.x,v=z+j*step-p.z;
      const s=u*p.dx+v*p.dz,t=v*p.dx-u*p.dz;
      const d=Math.hypot(Math.max(0,-s,s-p.length),Math.max(0,-t,t-p.depth));
      if(d>p.margin)continue;
      const q=Math.min(1,1.62*(1-d/p.margin)),off=j*nx+i;
      strength.set(off,Math.max(strength.get(off)??0,q*q*(3-2*q)*.87));
    }
  }
  for(const [k,w]of strength) {
    const a=x+(k%nx)*step,b=z+Math.floor(k/nx)*step;
    const h=6*Math.sin(.137*a-.111*b)+4.8*Math.sin(.069*a+.158*b)
      +3.5*Math.cos(.584*a+.28*b);
    const rgb=[120+h,132+h,83+.78*h];
    for(let j=0;j<3;j++)colors[k*3+j]=Math.round(colors[k*3+j]*(1-w)+rgb[j]*w);
  }
}
// Мелкая сетка для посадки зданий появляется после grades. Плавный
// переход по ней сохраняет и зелень палисадника, и грунтовую обочину.
export function tint(ground) {
  for(const patch of ground.patches){
    if(patch.sub)continue;
    const [x,z]=patch.min,[nx,nz]=patch.size;
    if(x>10020||z>-6600||x+(nx-1)*patch.step<8370||z+(nz-1)*patch.step<-8840)continue;
    if(!patch.colors&&patch.color)patch.colors=Uint8Array.from(atob(patch.color),s=>s.charCodeAt(0));
    if(patch.colors)lawns(patch);
  }
}
