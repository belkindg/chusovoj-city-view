// Улица Механическая, привокзальный переезд и площадь у ДКЖ.
import plan from './mechanical.json';
import { mechanicalFronts } from './mechanical_fronts.js';
import { dkzh,flight } from './dkzh.js';
import { depotAxis } from './mechanical_ground.js';
import { flushPrints,guard,barrier } from './old_street_art.js';
import { carpet, oldStreetHeight } from './old_courtyards.js';
import { leafFence } from './mechanical_walls.js';
import { motor } from './newtown_southyards_ground.js';
import { paint,tone,mix } from './newtown_forms.js';
import { beam } from './plant.js';
import { roadSign, lightRows, depotCrossing } from './mechanical_equipment.js';

const paintRoad=hex=>['b',.089,hex,false,true,.78];
const materials={
  car:['asphalt',.064,'#707172',false,false,1.54],
  yard:['asphalt',.06,'#8c8981'],lot:['asphalt',.068,'#797a76',false,false,1.58],
  concrete:['asphalt',.065,'#a19c91'],slab:['asphalt',.066,'#9a978e',false,false,1.62],
  tile:['asphalt',.139,'#b5aea2',true,false,1.31],foot:['asphalt',.13,'#a8a597',true,false,1.44],
  walk:['asphalt',.111,'#a09d94',true,false,1.32],
  packed:['sand',.052,'#b79d7f'],grit:['sand',.046,'#a59b8c'],rim:['sand',.057,'#978d7b'],
  rough:['sand',.046,'#978c7c'],stone:['sand',.054,'#938f85'],
  scar:paintRoad('#4b4c4a'),stripe:paintRoad('#f0eee2'),warn:paintRoad('#ffce4d'),
  patch:['asphalt',.082,'#626361',false,true,.82],line:paintRoad('#d5d5c9'),
  mark:paintRoad('#e1e0d8'),oldline:paintRoad('#b6b2a1')
};

// Drape the kerb as a connected strip. The top descends to the road
// over each ramp. Slab joints appear only in the close-up batch.
export function curb(c,path,width=.17,lift=.156){
  const concrete=paint('#b9b5aa'),front=tone(concrete,.78),joint=tone(concrete,.68);
  const edge=[];
  for(let k=1;k<path.length;k++){
    const a=path[k-1],d=path[k],l=Math.hypot(d[0]-a[0],d[1]-a[1]);
    if(l<.012)continue;
    const n=Math.max(1,Math.round(l/.98));
    for(let i=0;i<n;i++)edge.push(mix(a,d,i/n));
  }
  edge.push(path[path.length-1]);
  let prev=null;
  const b=c.b;
  for(let n=0;n<edge.length;n++){
    const [x,z]=edge[n],a=edge[Math.max(0,n-1)],d=edge[Math.min(edge.length-1,n+1)];
    const dx=d[0]-a[0],dz=d[1]-a[1],m=.5*width/Math.max(.01,Math.hypot(dx,dz));
    const h=c.at(x,z)+oldStreetHeight(x,z,lift);
    const v=[x+dz*m,h,z-dx*m],w=[x-dz*m,h,z+dx*m],q=p=>[p[0],h-.231,p[2]];
    const p=q(v),r=q(w);
    if(prev){
      const [u,t,j,l]=prev;
      b.quad(u,v,w,t,concrete);
      b.quad(j,p,v,u,front);
      b.quad(l,t,w,r,front);
      if(n===edge.length-1)b.quad(v,p,r,w,front);
    }else b.quad(w,r,p,v,front);
    prev=[v,w,p,r];
  }
  c.detail(b=>{
    for(let i=1;i<edge.length-1;i++){
      const [x,z]=edge[i],u=edge[i-1],v=edge[i+1];
      const dx=v[0]-u[0],dz=v[1]-u[1],m=.494*width/Math.max(.01,Math.hypot(dx,dz));
      if(Math.hypot(x-u[0],z-u[1])<.46)continue;
      const h=c.at(x,z)+oldStreetHeight(x,z,lift)+.002;
      beam(b,[x-dz*m,h,z+dx*m],[x+dz*m,h,z-dx*m],.012,.009,joint);
    }
  });
}
function parapet(c,row,high){
  const col=paint(high?'#b3afa2':'#a7a59c'),edge=tone(col,.86),top=tone(col,1.14);
  for(let i=1;i<row.length;i++){
    const a=row[i-1],d=row[i],dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz);
    const n=Math.max(1,Math.round(l/(high?1.56:2.64)));
    const pos=(p,t,h)=>[p[0]+dz*t/l,h,p[1]-dx*t/l];
    for(let k=0;k<n;k++){
      const u=mix(a,d,k/n),v=mix(a,d,(k+1)/n);
      const h=p=>Math.max(c.at(...p),...[-1.2,1.2].map(t=>{const [x,,z]=pos(p,t,0);return c.at(x,z);}))+(high?.18:1.83);
      const h0=h(u),h1=h(v),spot=(p,y)=>pos(p,0,y);
      beam(c.b,spot(u,h0),spot(v,h1),high?.38:.217,.115,top);
      beam(c.b,spot(u,h0+.02),spot(u,h0-(high?2.92:2.47)),high?.31:.24,.26,edge);
      for(const t of [-1,1]){
        const x=(high?.128:.062)*t;
        c.b.quad(pos(u,x,h0-3.4),pos(v,x,h1-3.4),pos(v,x,h1-.034),pos(u,x,h0-.034),col);
        if(!high)for(const y of [.84,1.59])beam(c.b,pos(u,x,h0-y),pos(v,x,h1-y),.037,.04,edge);
      }
    }
    barrier(c,a,d,high?.15:.102);
  }
}
const coal=paint('#262832'),ivory=paint('#f3efe5'),red=paint('#b53728');
function crossingFence(c,row,bold){
  for(let i=1;i<row.length;i++){
    const a=row[i-1],d=row[i],n=Math.max(1,Math.round(Math.hypot(d[0]-a[0],d[1]-a[1])/1.94));
    let prev=null;
    for(let k=0;k<=n;k++){
      const [x,z]=mix(a,d,k/n),y=c.at(x,z)+.04;
      const p=h=>[x,y+h,z];
      if(i===1||k)for(let j=0;j<5;j++)beam(c.b,p(j?.208*j:-.18),p((j+1)*.208),.144,.146,j%2?ivory:coal);
      if(prev)for(const h of [.205,.732])for(let j=0;j<5;j++){
        const t=j%2===0?(bold?red:coal):ivory;
        beam(c.b,mix(prev(h),p(h),j/5),mix(prev(h),p(h),(j+1)/5),.075,.073,t);
      }
      prev=p;
    }
    barrier(c,a,d);
  }
}

export function mechanicalStreet(site){
  for(const t of plan.tiles)carpet(site(t[1]+32,t[2]+32),t,materials);
  for(const pts of plan.curbs)curb(site(...pts[0]),pts);
  for(const row of plan.cars)motor(site(row[0],row[1]),row);
  for(const [kind,...p]of plan.railings){
    const c=site(...p[0]);
    if(kind==='green')leafFence(c,p,1.064,'#327064');
    else if(kind==='ledge'||kind==='precast')parapet(c,p,kind==='ledge');
    else if(kind==='rail'||kind==='striped')crossingFence(c,p,kind==='striped');
    else{
      const col=({blue:'#6e9da9',black:'#434449',white:'#dfdace',galv:'#9da19d'})[kind];
      guard(c,p,kind==='galv'?1.053:.93,col,.086,2.32,[.21,.65,1],true);
    }
  }
  for(const p of plan.fixtures)roadSign(site(p[1],p[2]),p);
  lightRows(site,plan.poles||[]);
  depotCrossing(site);
  flight(site(...depotAxis(9,-25.5)),[8.62,-25.5],[10.78,-25.5],2.4,12.849,12.026,5,true,depotAxis);
  mechanicalFronts(site);
  dkzh(site);
  flushPrints();
}
