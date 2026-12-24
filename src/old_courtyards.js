// Старый город. Surveyed lane axes and yard entrances, in the city metre grid.
// Source positions are reconciled with the final collision rings and planting.
// Only the removed gates, openings and tree points are changed in the base plan.
import layout from './old_courtyards.json';
import { atCut, fitTop, fitRim } from './old_banks.js';
import avenue from './mechanical.json';
import frenchPlan from './french_plan.json';
import approaches from './old_approaches.json';
import paving from './old_paving.json';
import { paint, tone } from './newtown_forms.js';
import { local, obstacle, motor, patch } from './newtown_southyards_ground.js';
import { fitting, garden, barrier } from './newtown_southyards_small.js';
import { playground } from './newtown_southyards_play.js';
import { beam } from './plant.js';

const defaults = {
  // material, height over the fitted terrain, tint
  j:['asphalt',.078,'#787772'], u:['asphalt',.13,'#aaa69a'],
  d:['asphalt',.062,'#767572'], g:['sand',.057,'#a29987'],
  p:['asphalt',.067,'#898781'], r:['sand',.048,'#a28d71'],
  h:['sand',.048,'#8b775f'], w:['asphalt',.109,'#aca99f',true],
  f:['asphalt',.123,'#c3bfb1',true], e:['asphalt',.084,'#b2afa3',true],
  v:['sand',.047,'#ae997b'], t:['sand',.048,'#b9a180'],
  l:['sand',.054,'#cab089'], a:['asphalt',.063,'#949189']
};
const limit=(x,z)=>Math.floor(x/12)*8192+Math.floor(z/12);
const gaps=new Map();
for(const r of [...layout.drops,...avenue.drops,...frenchPlan.drops,...approaches.drops]){
  const [x,z]=r;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const k=limit(x+i*12,z+j*12);
    if(!gaps.has(k))gaps.set(k,[]);
    gaps.get(k).push(r);
  }
}
export function oldStreetHeight(x,z,lift) {
  if(x< -1200||x>3300||z< -3400||z>935)return lift;
  const local=gaps.get(limit(x,z));
  if(!local||lift<=.071)return lift;
  let weight=1;
  for(const [a,b,r]of local)weight=Math.min(weight,Math.max(0,(Math.hypot(x-a,z-b)-r)*.76));
  return .071+(lift-.071)*weight*weight*(3-2*weight);
}

export function oldGardenAccess(fences){
  const replace=new Map([...layout.gates.changes,...approaches.gates].map(([p,rows])=>[p.flat().join(','),rows]));
  return fences.flatMap(row=>{
    const [kind,h,c,flat,...others]=row;
    const q=replace.get(flat.join(','));
    return q?q.map(r=>[kind,h,c,r.flat(),...others]):[row];
  });
}

const treeKey=(x,z)=>Math.round(Math.fround(x)*10)*100000+Math.round(Math.fround(z)*10);
export function oldPlanting(cells,plant){
  const remove=new Set([...layout.clear,...approaches.clear,...(avenue.clear||[])].map(([x,z])=>treeKey(x,z)));
  for(const cell of cells.values()){
    const [x,z,list]=cell;
    if(x< -1800||x>3750||z< -3670||z>1400)continue;
    cell[2]=list.filter(([x,z])=>!remove.has(treeKey(x,z)));
  }
  for(const row of layout.trees)if(!remove.has(treeKey(...row)))plant(row);
  for(const row of avenue.trees||[])plant(row);
  for(const row of approaches.trees)plant(row);
}

export function carpet(c,[kind,x0,z0,xy,faces],styles=defaults){
  const [material,lift,rgb,dips=false,painted=false,span=2.79,offset=0]=styles[kind], b=c[material],at=c.at;
  const maxEdge=span*span,epsilon=painted||span<2?.009:.025;
  const tint=paint(rgb),rim=tone(tint,.76);
  const spot=(x,z)=>[x,at(x,z)+(dips?oldStreetHeight(x,z,lift):lift)+offset,z];
  const points=[];
  for(let i=0;i<xy.length;i+=2)points.push(spot(x0+.01*xy[i],z0+.01*xy[i+1]));
  const edges=new Map(),n=points.length;
  function side(i,j){
    const key=i<j?i*n+j:j*n+i;
    if(!edges.delete(key))edges.set(key,[i,j]);
  }
  function refine(a,d,e){
    // Longest-edge bisection preserves the plan at re-entrant corners. Use
    // the same samples as walking and subdivide again where the slope breaks.
    const l=(a[0]-d[0])**2+(a[2]-d[2])**2;
    const m=(e[0]-d[0])**2+(e[2]-d[2])**2;
    const r=(a[0]-e[0])**2+(a[2]-e[2])**2;
    if(m>l&&m>=r){refine(d,e,a);return;}
    if(r>l&&r>m){refine(e,a,d);return;}
    if(l>.62||l>maxEdge){
      const mid=spot(.5*(a[0]+d[0]),.5*(a[2]+d[2]));
      if(l>maxEdge||Math.abs(mid[1]-.5*(a[1]+d[1]))>epsilon){
        refine(a,mid,e);refine(mid,d,e);return;
      }
    }
    b.face(a,d,e,tint);
  }
  const fittedLimit=Math.min(1.75**2,maxEdge),error=Math.min(.014,epsilon);
  const draw=(a,d,e)=>b.face(a,d,e,tint);
  for(let i=0;i<faces.length;i+=3){
    let j=faces[i],k=faces[i+1],l=faces[i+2];
    const a=points[j],u=points[k],v=points[l];
    const cross=(u[0]-a[0])*(v[2]-a[2])-(u[2]-a[2])*(v[0]-a[0]);
    if(Math.abs(cross)<1e-6)continue;
    if(cross>0)[k,l]=[l,k];
    if(atCut(a[0],a[2])||atCut(u[0],u[2])||atCut(v[0],v[2])){
      fitTop(a,points[k],points[l],fittedLimit,spot,draw,error);
    }else refine(a,points[k],points[l]);
    if(kind!=='h'&&!painted){side(j,k);side(k,l);side(l,j);}
  }
  const drop=([x,y,z])=>[x,y-lift-.042,z];
  const face=(a,d)=>b.quad(a,drop(a),drop(d),d,rim);
  for(const [i,j]of edges.values()){
    const a=points[i],d=points[j];
    if((a[0]===d[0]&&a[0]%64===0)||(a[2]===d[2]&&a[2]%64===0))continue;
    if(atCut(a[0],a[2])||atCut(d[0],d[2]))fitRim(a,d,fittedLimit,spot,face,error);
    else face(a,d);
  }
}


// Narrow runs between the garage rows on Shkolnaya are kept open. Each
// box has a separate datum. Low posts and the plinth run into the slope.
const tin=['#657274','#858276','#794c3f','#60705c','#936b53','#647e8b','#8a8c83','#8d624c'].map(paint);
const wood=['#6b5943','#89745b','#594938','#816853','#756452'].map(paint);
function garage(c,[kind,x,z,w,d,angle,id,j]){
  const b=c.b,m=kind==='b',index=id*23+j*19,t=m?tin:wood;
  const body=t[index%t.length],door=t[(index*3+3)%t.length];
  const left=-w*.5,right=-left,f=d*.5,l=-f;
  const p=local(c.at,x,z,angle),eave=(m?2.48:2.16)+.04*(index%4);
  const top=paint(m?'#5c6363':'#605b53'),frame=tone(door,.65),dark=paint('#403c34');
  const height=q=>eave+q*(m?.044:.071);
  const wall=(u,v,k,n,tint)=>b.quad(p.soil(u,v,-.16),p.soil(k,n,-.16),p(k,n,height(n)),p(u,v,height(v)),tint);
  wall(left,f,right,f,body);wall(right,f,right,l,body);wall(right,l,left,l,tone(body,.81));wall(left,l,left,f,body);
  for(const a of [-1,1]){
    const u=a*(right+.065);
    beam(b,p(u,l-.15,height(l)),p(u,f+.15,height(f)),.1,.135,top);
  }
  for(const v of [l-.16,f+.16])beam(b,p(left-.106,v,height(v)),p(right+.106,v,height(v)),.143,.128,top);
  const corner=(u,v)=>p(u,v,height(v)+.067);
  b.quad(corner(left-.11,l-.18),corner(left-.11,f+.18),corner(right+.11,f+.18),corner(right+.11,l-.18),tone(top,1.24));
  const width=m?Math.min(right-.102,1.462):.634;
  const floor=Math.max(p.soil(-width,f,0)[1],p.soil(width,f,0)[1])-p(0,0)[1]+.06;
  const lintel=height(f)-.22;
  for(const sign of [-1,1]){
    const a=sign===1?.022:-width,k=sign===1?width:-.022;
    b.quad(p(a,f+.024,floor),p(k,f+.024,floor),p(k,f+.024,lintel),p(a,f+.024,lintel),sign<0?door:tone(door,.92));
    beam(b,p(sign*width,f+.044,floor),p(sign*width,f+.044,lintel),.068,.075,frame);
  }
  beam(b,p(-width,f+.042,lintel),p(width,f+.042,lintel),.071,.086,frame);
  b.quad(p(-width,f+.03,floor+.012),p(width,f+.03,floor+.012),p.soil(width,f+.52,.068),p.soil(-width,f+.52,.068),tone(top,1.18));
  c.detail(q=>{
    beam(q,p(0,f+.039,floor),p(0,f+.039,lintel),.067,.053,frame);
    for(const side of [-width,width])for(const y of [floor+.31,lintel-.36])
      beam(q,p(side,f+.087,y),p(side,f+.087,y+.17),.088,.081,dark);
    beam(q,p(-.22,f+.043,1.04),p(.24,f+.043,1.04),.072,.088,dark);
    beam(q,p(.04,f+.094,.94),p(.04,f+.094,1.12),.102,.078,tone(top,1.24));
    if(m&&j%3){
      for(const v of [floor+.18,lintel-.17])beam(q,p(-width,f+.045,v),p(width,f+.045,v),.046,.069,frame);
    }else{
      for(let u=left+.14;u<right-.04;u+=m?.216:.156)
        beam(q,p.soil(u,f+.047,.132),p(u,f+.047,lintel-.035),.022,.032,frame);
    }
  });
  obstacle(c,p,left,right,l,f);
}

export function oldCourtyards(site,lamps){
  for(const t of paving)carpet(site(t[1]+32,t[2]+32),t);
  for(const r of layout.sheds)garage(site(r[1],r[2]),r);
  for(const [x,z,a,l,w,kind]of layout.beds){
    const c=site(x,z);
    patch(c.sand,local(c.at,x,z,a),l,w,kind?'#b8a78c':'#c5ac83',.061,Math.min(w,l)*.123);
  }
  for(const [type,x,z,angle,v,lift]of layout.props){
    const c=site(x,z),p=local(c.at,x,z,angle,lift);
    if(!fitting(c,p,type,v))playground(c,p,type,v);
  }
  for(const row of layout.rails)barrier(site(row[0],row[1]),row);
  for(const bed of layout.gardens)garden(site(bed[0],bed[1]),bed);
  for(const car of layout.cars)motor(site(car[0],car[1]),car);
  for(const [a,b]of layout.gates.gates){
    const c=site(...a),w=paint('#514f46');
    for(const [x,z]of [a,b]){
      const y=c.at(x,z);
      beam(c.b,[x,y-.18,z],[x,y+1.88,z],.118,.123,w);
    }
  }
  lamps.push(...layout.lamps);
}
