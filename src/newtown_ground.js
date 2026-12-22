// Earthworks below the apartment districts. Coordinates in metres, elevations
// relative to the same origin as the city's height field. The source DEM only
// samples the town every 18 m. Keep it between lots and on public carriageways.
import { reviewedHouses, houseSections } from './reviewed_houses.js';
import blocks from './newtown_blocks.json';
import {metalPlots} from './kosm_garages.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>t*t*(3-2*t);

// Visually estimated levels. The southern ends of the Sivkova blocks stand on
// a grass bank above the street. Their higher, northern ends sit in a cutting.
// Levels for stepped houses identify the FIRST section, before its grade offset.
const landings={
  'Мира, 8':60.17, 'Мира, 10':61.05,
  '50 лет ВЛКСМ, 10':60.38, '50 лет ВЛКСМ, 14':56.05, '50 лет ВЛКСМ, 20':42.65,
  // The north and south blocks meet at their blind gables. Balance the cut
  // and fill at that junction, not at the centroids of the two courtyards.
  '50 лет ВЛКСМ, 29Б':39.04, '50 лет ВЛКСМ, 29Б/4':37.13,
  'Сивкова, 2':93.38, 'Сивкова, 4':90.89, 'Сивкова, 6':88.50, 'Сивкова, 8':85.54,
  'Сивкова, 8А':84.45, 'Сивкова, 10':79.04, 'Сивкова, 12':77.18, 'Сивкова, 14':73.64,
  'Сивкова, 16':69.14
};
// Also cover the larger existing public buildings on the same slopes. The
// hospital, park, clinic and railway already have surveyed inset terrain.
const publicPlots=new Set(['229833516','224884403','221998359','230740688',
  '229814950','230740690','230740694','224479944','229884020','229883985']);

// The telephone exchange consists of four touching outlines. An independent
// level per footprint used to put the service wing one floor below the main hall.
const adjoining={'54961064':62.15,'54961064-top':62.15,'54961064-wing':62.15,
  '54961064-annex':62.15,'402871436':29.27}; // Лысьвенская, 10

function plots(city,at){
  const out=[],seen=new Set();
  function site(r,datum,cut=0,small=false,inset,east=false){
    let lo=Infinity,hi=-Infinity,sum=0,n=0;
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    const edge=[];
    for(let i=0;i<r.length;i++){
      const [x,z]=r[i],[a,b]=r[(i+1)%r.length],dx=a-x,dz=b-z;
      const l2=dx*dx+dz*dz;
      if(l2<.0001)continue;
      x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
      edge.push({x,z,dx,dz,inv:1/l2});
      const m=Math.ceil(Math.sqrt(l2)/4);
      for(let j=0;j<m;j++){
        const y=at(x+dx*j/m,z+dz*j/m);
        lo=Math.min(lo,y);hi=Math.max(hi,y);sum+=y;n++;
      }
    }
    if(n<3 || (datum==null && hi-lo<(small ? .72 : .34)))return;
    const y=datum??(sum/n-cut*Math.min(1,(hi-lo)/2.1));
    const reach=small?9:clamp(12+Math.max(hi-y,y-lo)*3,14,26);
    out.push({x0:x0-reach,x1:x1+reach,z0:z0-reach,z1:z1+reach,y,reach,edge,small,inset,east});
  }
  for(const house of reviewedHouses){
    const [x,z]=house.wings[0].outline[0];
    if(x<-1610||x>1950||z<1040||z>3670)continue;
    const level=landings[house.address];
    const cut=house.address.startsWith('Чайковского, ')? .42:
              house.address.startsWith('Мира, ')? .30: .10;
    for(const wing of houseSections(house)){
      seen.add(wing.key);
      site(wing.outline,level==null?null:level+(wing.grade||0),cut,false,null,wing.east);
    }
  }
  for(const [,,rings,id] of city.buildings){
    const key=String(id),s=blocks[key];
    if(s?.pitch)site(s.pitch,82.01);
    if(seen.has(key)||(!s&&!publicPlots.has(key)&&adjoining[key]==null))continue;
    if(s && (s.kind==='park'||s.kind==='garages'&&!s.gradeLane||s.kind==='shed'||s.noGrade))continue;
    const flat=rings[0],r=[];
    for(let j=0;j<flat.length;j+=2)r.push([flat[j],flat[j+1]]);
    site(r,adjoining[key]??s?.level,.13,s?.kind==='cottage'||s?.kind==='service',s?.inset);
  }
  // Each steel garage rests on its own short shelf just above the lane.
  // Place the cut at the back, leaving a gentle approach at the gate.
  for(const {ring,at:point,d} of metalPlots){
    const level=.76*at(...point(0,d/2))+.24*at(...point(0,0));
    site(ring,level,0,true,null,true);
  }
  return out;
}

// Use the distance to the actual outline, including the re-entrant corners of
// U-shaped houses. Opposite blocks never level the whole block between them.
export function distance(x,z,edges){
  let inside=false,d2=Infinity;
  for(const e of edges){
    const u=x-e.x,v=z-e.z;
    if((v<0)!==(v<e.dz) && u<e.dx*v/e.dz)inside=!inside;
    const t=clamp((u*e.dx+v*e.dz)*e.inv,0,1);
    const a=u-t*e.dx,b=v-t*e.dz;
    d2=Math.min(d2,a*a+b*b);
  }
  return inside?0:Math.sqrt(d2);
}

// Cap the influence at arterial roads. The same undisturbed road profile is
// used by paving, the crossing meshes and the ground on either side.
function preserveRoads(roads,visit,cover,limit){
  for(const [kind,width,name,,,p] of roads){
    if(kind!=='avenue' && kind!=='street')continue;
    const main=kind==='avenue'||(name&&width>=4.5);
    const r=width/2+.6;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i],b=p[i+1],dx=a-x,dz=b-z;
      const l2=dx*dx+dz*dz;
      if(l2<.01)continue;
      const count=Math.ceil(Math.sqrt(l2)/46);
      for(let j=0;j<count;j++){
        const x0=x+dx*j/count,z0=z+dz*j/count,x1=x0+dx/count,z1=z0+dz/count;
        const m=r+10;
        visit(Math.min(x0,x1)-m,Math.min(z0,z1)-m,Math.max(x0,x1)+m,Math.max(z0,z1)+m,(s,t,k)=>{
          const u=clamp(((s-x)*dx+(t-z)*dz)/l2,0,1);
          const d=Math.hypot(s-x-u*dx,t-z-u*dz);
          if(main)cover[k]=Math.min(cover[k],smooth(clamp((d-r)/10,0,1)));
          // Unnamed accesses may rise towards the doors, but the transition
          // to an adjoining terrace should be on the grass, off the roadway.
          limit[k]=Math.min(limit[k],.105+.30*smooth(clamp((d-r-1.25)/5,0,1)));
        });
      }
    }
  }
}

// Relax neighbouring samples of the same road bed together. Clamp each
// component of the fall. At a building it is the outside bank that can move,
// while the edge of an existing inset and the main street remain fixed.
function gradeDrives(cover,field,mobility,limit,n,h,sample,x0,z0){
  const edges=[],caps=[];
  const stock=new Float32Array(cover.length);
  for(let k=0;k<cover.length;k++)if(cover[k]){
    stock[k]=sample(x0+(k%n)*h,z0+Math.floor(k/n)*h);
    field[k]=stock[k]+field[k]*cover[k];
    mobility[k]*=clamp(cover[k]*4,.12,1);
  }
  const link=(k,l)=>{
    if(!cover[k]&&!cover[l])return;
    if(!cover[k])stock[k]=field[k]=sample(x0+(k%n)*h,z0+Math.floor(k/n)*h);
    if(!cover[l])stock[l]=field[l]=sample(x0+(l%n)*h,z0+Math.floor(l/n)*h);
    const slope=Math.min(limit[k],limit[l]);
    // At the edge of an inset, retain pre-existing steeper street profiles.
    edges.push(k,l);caps.push(Math.max(slope*h,Math.abs(stock[k]-stock[l])));
  };
  for(let k=n+1;k<cover.length;k++){
    link(k,k-1);link(k,k-n);
  }
  relaxGrades(field,mobility,edges,caps);
  for(let k=0;k<cover.length;k++)if(cover[k]){
    field[k]-=stock[k];
  }
}

export function relaxGrades(field,mobility,edges,caps){
  for(let it=0;it<48;it++){
    let peak=0;
    for(let i=0;i<caps.length;i++){
      const j=it%2 ? caps.length-i-1:i;
      const a=edges[j*2],b=edges[j*2+1],dy=field[b]-field[a];
      const error=dy-clamp(dy,-caps[j],caps[j]);
      if(Math.abs(error)<.001)continue;
      const part=mobility[a]/(mobility[a]+mobility[b]);
      peak=Math.max(peak,Math.abs(error));
      field[a]+=1.32*error*part;field[b]-=1.32*error*(1-part);
    }
    if(peak<.004)break;
  }
}

// Cells are selected on the original grid. Thus all three sides of a change
// (stock ground, the new inset and a neighbouring inset) retain matching edges.
export function neighbourhoodGround(city,heights,existing,gridHeight){
  const {size:[nx,nz],min:[ox,oz],step}=city.terrain;
  const sample=(x,z)=>gridHeight(heights,nx,nz,ox,oz,step,.1,x,z);
  const sites=plots(city,sample);
  if(!sites.length)return [];
  const left=Math.floor((Math.min(...sites.map(p=>p.x0))-ox)/step)-1;
  const top=Math.floor((Math.min(...sites.map(p=>p.z0))-oz)/step)-1;
  const right=Math.ceil((Math.max(...sites.map(p=>p.x1))-ox)/step)+1;
  const bottom=Math.ceil((Math.max(...sites.map(p=>p.z1))-oz)/step)+1;
  const x0=ox+left*step,z0=oz+top*step;
  const sub=9,h=step/sub,w=right-left,d=bottom-top,n=w*sub+1,m=d*sub+1;
  const cover=new Float32Array(n*m),sum=new Float32Array(n*m),weight=new Float32Array(n*m);
  const mobility=new Float32Array(n*m).fill(1),limit=new Float32Array(n*m).fill(.38);
  function visit(a,b,c,f,fn){
    const i0=Math.max(0,Math.ceil((a-x0)/h)),i1=Math.min(n-1,Math.floor((c-x0)/h));
    const j0=Math.max(0,Math.ceil((b-z0)/h)),j1=Math.min(m-1,Math.floor((f-z0)/h));
    if(i1<i0||j1<j0)return;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)fn(x0+h*i,z0+h*j,i+n*j);
  }
  for(const s of sites){
    if(s.inset){
      // The hut north of the service station is inside an existing 3 m
      // terrain patch. Work on its own samples, keeping the edge fixed.
      const patch=existing.find(p=>p.id===s.inset);
      if(patch){
        const [w,h]=patch.size;
        for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
          const x=patch.min[0]+i*patch.step,z=patch.min[1]+j*patch.step;
          const t=.9*smooth(clamp((12-distance(x,z,s.edge))/8,0,1));
          if(t>0)patch.heights[i+j*w]=Math.round(patch.heights[i+j*w]*(1-t)+s.y*100*t);
        }
        continue;
      }
    }
    const apron=s.small?2.5:4;
    visit(s.x0,s.z0,s.x1,s.z1,(x,z,k)=>{
      const dist=distance(x,z,s.edge);
      if(dist>=s.reach)return;
      const blend=smooth(Math.min(1,(s.reach-dist)/(s.reach-apron)));
      // Keep a slight fall across a yard. Interpolate across the party wall
      // instead of leaving a vertical crack between unequal landings.
      const dy=sample(x,z)-s.y;
      const target=-dy+(s.east?clamp(.035*dy,-.08,.08):clamp(.13*dy,-.32,.13));
      const v=blend/(1+(dist/2.85)**2);
      weight[k]+=v;sum[k]+=target*v;
      mobility[k]=Math.min(mobility[k],.015+.985*smooth(clamp((dist-.8)/3.4,0,1)));
      cover[k]=Math.max(cover[k],blend);
    });
  }
  preserveRoads(city.roads,visit,cover,limit);
  // Give the access lanes to 29Б/4, 50 лет ВЛКСМ 6 and the west end of
  // Мира 10 room for a continuous approach beyond the individual terraces.
  for(const [x,z] of [[-18.6,1457.4],[-195.5,2155.8],[-301,2300]]){
    visit(x-22,z-22,x+22,z+22,(a,b,k)=>{
      const t=smooth(clamp((22-Math.hypot(x-a,z-b))/11,0,1));
      if(t>0 && !weight[k]){weight[k]=1;cover[k]=t;}
    });
  }
  for(const p of existing){
    const [i,j,a,b]=p.cells;
    if(a<=left||i>=right||b<=top||j>=bottom)continue;
    const x=ox+i*step,z=oz+j*step,r=ox+a*step,s=oz+b*step;
    visit(x-10,z-10,r+10,s+10,(u,v,k)=>{
      const edge=Math.hypot(Math.max(0,x-u,u-r),Math.max(0,z-v,v-s));
      cover[k]=Math.min(cover[k],smooth(Math.min(1,edge/10)));
    });
  }
  // A changed sample on a cell boundary belongs to BOTH cells. Shared
  // vertices are written once before the raster is divided for frustum culling.
  for(let k=0;k<cover.length;k++){
    if(cover[k]>.00001)sum[k]/=weight[k];
    else {cover[k]=0;mobility[k]=0;}
  }
  gradeDrives(cover,sum,mobility,limit,n,h,sample,x0,z0);
  const marked=new Uint8Array(w*d);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const k=j*n+i;
    if(!cover[k])continue;
    const delta=sum[k];
    sum[k]=Math.abs(delta)<.008?0:delta;
    if(!sum[k])continue;
    const x=Math.floor(i/sub),z=Math.floor(j/sub);
    marked[x+w*z]=1;
    if(i%sub===0)marked[x-1+w*z]=1;
    if(j%sub===0)marked[x+w*(z-1)]=1;
    if(i%sub===0&&j%sub===0)marked[x-1+w*(z-1)]=1;
  }
  const result=[];
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){
    if(!marked[i+j*w])continue;
    let a=i+1,b=j+1;
    while(a<w&&a<i+10&&marked[a+w*j])a++;
    rows:while(b<d&&b<j+10){
      for(let l=i;l<a;l++)if(!marked[l+b*w])break rows;
      b++;
    }
    for(let row=j;row<b;row++)marked.fill(0,i+row*w,a+row*w);
    const cols=(a-i)*sub+1,rows=(b-j)*sub+1;
    const fine=new Float32Array(cols*rows),min=[x0+i*step,z0+j*step];
    for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
      const k=(v+j*sub)*n+i*sub+u;
      fine[u+v*cols]=100*(sample(min[0]+u*h,min[1]+v*h)+(cover[k]?sum[k]:0));
    }
    result.push({id:'town-'+i+'-'+j,sub,cells:[left+i,top+j,left+a,top+b],min,
      step:h,size:[cols,rows],heights:fine});
  }
  return result;
}

// Interpolate the existing land-cover colours, after local park and industrial tints.
export function plotColours(p,colors,nx){
  const [w,h]=p.size,[i0,j0]=p.cells,sub=p.sub;
  const out=new Uint8Array(w*h*3);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=i/sub,z=j/sub,a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;
    const k=((j0+b)*nx+i0+a)*3;
    for(let c=0;c<3;c++){
      const s=k+c,t=s+3*nx;
      out[(i+j*w)*3+c]=Math.round((colors[s]*(1-u)+colors[s+3]*u)*(1-v)+(colors[t]*(1-u)+colors[t+3]*u)*v);
    }
  }
  return out;
}

