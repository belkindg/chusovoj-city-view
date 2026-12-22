// Terraces outside the New Town inset. The survey in house_sites.json holds
// one local ground level per property (metres above the map datum). Only
// cells touching a graded plot are refined. Match the 3 m transport tiles.
import levels from './house_sites.json';
import {reviewedHouses} from './reviewed_houses.js';
import settlement from './skalny_town.json';
import {distance,relaxGrades} from './newtown_ground.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function smooth(x){
  const t=clamp(x,0,1);
  return t*t*(3-2*t);
}

// Short level approaches on steep crossfalls. The coordinates mark the
// downhill corner at the foot of the stairs, followed by the approach level.
// Fill only the hollow and share the correction across adjacent mesh tiles.
export function fillApproaches(patches){
  const landings=[
    [789.96,-463.44,15.6], [143.71,-1294.19,36.73], // Ленина 7, 38
    [2503.96,613.58,15.09], [2185.2,276.17,38.36], // Матросова 34а, Электродеповская 16
    [809.08,-660.57,25.44], [862.67,2737.92,94.93], // Фрунзе 13в, Лысьвенская 72
    [9954.9,-6976.25,186.42], [-45.09,2207.88,64.3]
  ];
  for(const {min:[x,z],step:h,size:[w,d],heights} of patches){
    for(const [a,b,level] of landings){
      if(x>a+5||z>b+5||x+(w-1)*h<a-5||z+(d-1)*h<b-5)continue;
      for(let j=Math.max(0,Math.ceil((b-5-z)/h));j<d&&z+j*h<b+5;j++)
        for(let i=Math.max(0,Math.ceil((a-5-x)/h));i<w&&x+i*h<a+5;i++){
          const f=smooth((5-Math.hypot(x+i*h-a,z+j*h-b))/3);
          const k=i+w*j;
          heights[k]+=Math.round(clamp(100*level-heights[k],0,36)*f);
        }
    }
  }
}

// Preserve the bank below the long facade on Lenina 41, the high basement
// on Lenina 19 and the rise to the upper road at Elektrodepo 16. The change
// in ground is continuous under the house, while the window rows stay level.
function fall(id,x,z,delta,small){
  switch(id){
    case '230572791':return clamp((179-x)*.017-(z+1221)*.012,-.43,.63);
    case '230586276':return clamp((x-537)*.027-(z+730)*.015,-.39,.49);
    case '230167076':return clamp((x-2181)*.037-(z-262)*.06,-.58,.57);
    case '230167062':return clamp((x-1834)*.014-(z-11)*.014,-.42,.08);
    case '230729769':return clamp((x-1882)*.027-(z+94)*.034,-.39,.21);
    case '231283187':return clamp(delta*.035,-.17,.09);
    case 'e2-40':case 'e4-34':case 'a1-23':return clamp(delta*.05,-.17,.1);
    case '231559774':return clamp(delta*.39,-.61,.32); // Ударника, 1
    case '332896106':return clamp((x+239)*.032-(z+1813)*.008,-.49,.21);
    default:return small?clamp(delta*.28,-.57,.29):clamp(delta*.15,-.36,.20);
  }
}

function sites(city,add){
  for(const h of reviewedHouses){
    if(levels[h.id]==null)continue;
    for(const w of h.wings)add(h.id,w.outline,false,w.grade||0);
    if(h.id==='230167062'){
      // The paved forecourt at all three entrances is on a single bench.
      const r=h.wings[0].outline;
      add(h.id,[r[1],[1836.4,-5.2],[1865.4,15.5],r[11],r[2]],false);
    }
    if(h.id==='230167076'){
      add(h.id,[[2166.8,237.2],[2209.4,268.3],[2196.9,286.5],[2154.1,255.5]],false);
    }
    if(h.id==='231283187'){
      // Aprons at the two levels of the railway clinic.
      add(h.id,[[1448,-378],[1478,-355],[1472,-348],[1445,-370]],false);
      add(h.id,[[1516,-331],[1550,-320],[1546,-307],[1512,-321]],false,-4);
    }
    if(h.id==='230604657')add(h.id,[[806,-669],[817,-664],[814,-658],[803,-661]],false,-.95);
  }
  for(const [,,rings,key] of city.buildings){
    const id=String(key);
    if(levels[id]==null||reviewedIds.has(id))continue;
    const flat=rings[0],r=[];
    for(let i=0;i<flat.length;i+=2)r.push([flat[i],flat[i+1]]);
    add(id,r,!city.architecture[id]||city.architecture[id].use==='Частный дом');
  }
  for(const b of settlement.buildings)if(levels[b.id]!=null)
    add(b.id,b.corners,b.floors===1&&b.kind!=='culture');
}
const reviewedIds=new Set(reviewedHouses.map(h=>String(h.id)));

export function houseGround(city,heights,existing,gridHeight){
  const {min:[ox,oz],size:[nx,nz],step}=city.terrain;
  const sub=6,h=step/sub,stride=(nx-1)*sub+1;
  const tiles=new Map(),cell=(i,j)=>j*(nx-1)+i;
  for(const p of existing){
    const [l,t,r,b]=p.cells;
    for(let j=t;j<b;j++)for(let i=l;i<r;i++)if(!tiles.has(cell(i,j)))tiles.set(cell(i,j),p);
  }
  const stock=(x,z)=>gridHeight(heights,nx,nz,ox,oz,step,.1,x,z);
  // Reserve sparse grid nodes, including a one-sample border for blending.
  const index=new Map(),keys=[],shapes=[];
  function visit(a,b,c,d,fn){
    const left=Math.ceil((a-ox)/h),right=Math.floor((c-ox)/h);
    const top=Math.ceil((b-oz)/h),bottom=Math.floor((d-oz)/h);
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)fn(i+j*stride,ox+i*h,oz+j*h);
  }
  sites(city,(id,ring,small,offset=0)=>{
    const level=levels[id]+offset;
    const edges=[];
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity,drop=0;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-x,dz=v-z;
      if(dx*dx+dz*dz<.0001)continue;
      edges.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz)});
      drop=Math.max(drop,Math.abs(level-stock(x,z)));
      l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z);
    }
    if(!edges.length)return;
    const reach=id==='332896106'?31:clamp((small?7:11)+drop*2.7,small?9:14,24);
    const box=[l-reach,t-reach,r+reach,b+reach];
    shapes.push({box,edges,id,small,reach,level});
    visit(box[0]-h,box[1]-h,box[2]+h,box[3]+h,k=>{
      if(!index.has(k)){index.set(k,keys.length);keys.push(k);}
    });
  });
  const N=keys.length;
  if(!N)return [];
  const data=()=>new Float32Array(N);
  const original=data(),target=data(),weight=data(),cover=data(),free=data().fill(1);
  const mask=data().fill(1),limit=data().fill(.40),edgeDist=data().fill(100);
  // The same vertex can belong to two or four transport tiles. Keep one
  // height and write it to every owner. Do not move a different-resolution
  // inset along the seam (rail yards, town blocks and quarries).
  function owners(i,j,fn){
    const a=Math.floor(i/sub),b=Math.floor(j/sub);
    for(let v=b-(j%sub?0:1);v<=b;v++)for(let u=a-(i%sub?0:1);u<=a;u++)
      fn(tiles.get(cell(u,v)),u,v);
  }
  function local(p,i,j){return i-p.cells[0]*sub+(j-p.cells[1]*sub)*p.size[0];}
  for(let k=0;k<N;k++){
    const i=keys[k]%stride,j=Math.floor(keys[k]/stride);
    let y=stock(ox+i*h,oz+j*h);
    owners(i,j,p=>{
      if(!p)return;
      if(p.step!==h){mask[k]=0;return;}
      y=p.heights[local(p,i,j)]*.01;
    });
    original[k]=y;
  }
  for(const {box,edges,id,small,reach,level} of shapes){
    visit(...box,(key,x,z)=>{
      const d=distance(x,z,edges);
      if(d>=reach)return;
      const k=index.get(key),dy=original[k]-level;
      const taper=smooth((reach-d)/(reach-(small?2.45:3.7)));
      const w=taper/(1+(d/2.3)**2);
      target[k]+=(fall(id,x,z,dy,small)-dy)*w;
      weight[k]+=w;
      cover[k]=Math.max(cover[k],taper);
      edgeDist[k]=Math.min(edgeDist[k],d);
    });
  }
  // A falling street is not a terrace. Keep its carriageway and the rail
  // formation fixed. Inside a courtyard allow the access to meet the step.
  for(const [type,width,name,,,points] of city.roads){
    if(type==='path')continue;
    const main=type==='rail'||type==='avenue'||(name&&width>=4);
    const r=type==='rail'?Math.max(3,width/2+.9):width/2+.35;
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],z=points[i-1],dx=points[i]-x,dz=points[i+1]-z;
      const l2=dx*dx+dz*dz;
      if(l2<.01)continue;
      const count=Math.ceil(Math.sqrt(l2)/36),m=r+7;
      for(let j=0;j<count;j++){
        const a=x+dx*j/count,b=z+dz*j/count,c=a+dx/count,d=b+dz/count;
        visit(Math.min(a,c)-m,Math.min(b,d)-m,Math.max(a,c)+m,Math.max(b,d)+m,(key,u,v)=>{
          const k=index.get(key);
          if(k===undefined||!cover[k])return;
          const t=clamp(((u-x)*dx+(v-z)*dz)/l2,0,1);
          const gap=Math.hypot(u-x-t*dx,v-z-t*dz)-r;
          if(gap>=7)return;
          // The narrow uphill lane at Shevchenko shares its grade with the
          // garage apron. The 18 m DEM puts its two ends on opposite banks.
          const corner=(name==='улица Шевченко'||name==='улица Орджоникидзе')&&
            u>-275&&u<-200&&v>-1850&&v<-1785;
          if(main&&!corner)mask[k]=Math.min(mask[k],smooth(gap/(type==='rail'?6:clamp(edgeDist[k]*1.75+1.4,2,7))));
          limit[k]=Math.min(limit[k],.13+.27*smooth((gap-1.3)/4.3));
        });
      }
    }
  }
  const edges=[],caps=[];
  for(let k=0;k<N;k++){
    const t=cover[k]*mask[k],d=edgeDist[k];
    target[k]=original[k]+(t>1e-5?target[k]*t/weight[k]:0);
    free[k]=t>1e-5?(.012+.988*smooth((d-.7)/3.75))*clamp(t*4,.09,1):0;
    for(const off of [1,stride]){
      const l=index.get(keys[k]-off);
      if(l===undefined||(!free[k]&&!free[l]))continue;
      const maxRise=Math.min(limit[k],limit[l])*h;
      edges.push(k,l);
      caps.push(Math.max(maxRise,Math.abs(original[k]-original[l])));
    }
  }
  relaxGrades(target,free,edges,caps);

  // First finish all shared vertices. Do not tile the empty space between
  // settlements. A boundary vertex of a changed patch also owns its neighbour.
  const marked=new Set();
  for(let k=0;k<N;k++){
    if(!free[k]||Math.abs(target[k]-original[k])<.009)continue;
    const i=keys[k]%stride,j=Math.floor(keys[k]/stride);
    const y=Math.round(target[k]*100);
    owners(i,j,(p,u,v)=>{
      if(!p)marked.add(cell(u,v));
      else if(p.step===h){p.heights[local(p,i,j)]=y;p.graded=true;}
    });
  }
  const result=[];
  for(const key of [...marked].sort((a,b)=>a-b)){
    if(!marked.has(key))continue;
    const i=key%(nx-1),j=Math.floor(key/(nx-1));
    let a=i+1,b=j+1;
    while(a<i+9&&marked.has(cell(a,j)))a++;
    rows:while(b<j+9){
      for(let u=i;u<a;u++)if(!marked.has(cell(u,b)))break rows;
      b++;
    }
    for(let v=j;v<b;v++)for(let u=i;u<a;u++)marked.delete(cell(u,v));
    const cols=(a-i)*sub+1,rows=(b-j)*sub+1,min=[ox+i*step,oz+j*step];
    const fine=new Float32Array(cols*rows);
    for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
      const k=index.get(i*sub+u+(j*sub+v)*stride);
      fine[v*cols+u]=k!==undefined&&free[k]&&Math.abs(target[k]-original[k])>=.009?
        Math.round(100*target[k]):stock(min[0]+u*h,min[1]+v*h)*100;
    }
    result.push({id:'plot-'+key,sub,step:h,min,cells:[i,j,a,b],size:[cols,rows],heights:fine});
  }
  return result;
}
