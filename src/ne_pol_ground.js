// Terraces around the old mining village. Heights are metres above Chusovoy's
// datum. The housing pads do not extend across a road or the railway embankment.
import plan from './ne_pol_plan.json';
import historic from './peak_pol_plan.json';

export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
export const mix=(a,b,t)=>a+(b-a)*t;
export const dist=([x,z],[a,b])=>Math.hypot(a-x,b-z);
const smooth=u=>(u=clamp(u),u*u*(3-2*u));
export const village=(x,z)=>[12000+x,-5500+z];
export const outline=flat=>Array.from({length:flat.length/2},(_,i)=>village(flat[2*i],flat[2*i+1]));
const crossingLevels=[[12630.58,-5370.45,199.288],[12608,-5506,197.70]];
export const tank=village(584.2,117.7);
// Separate roof between the school and running track on all three mosaics.
export const schoolWing=outline([420.7,70.4,441.9,70.9,441.7,79.8,420.5,79.3]);
export const circle=(x,z,r,n=20)=>Array.from({length:n},(_,i)=>{
  const t=i*2*Math.PI/n;
  return [x+r*Math.cos(t),z+r*Math.sin(t)];
});

function polygonDistance(x,z,p) {
  let square=Infinity,inRing=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[j],[c,d]=p[i],u=c-a,v=d-b;
    if((b>z)!==(d>z)&&x<a+(z-b)*u/v)inRing=!inRing;
    const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));
    square=Math.min(square,(x-a-u*t)**2+(z-b-v*t)**2);
  }
  return inRing?0:Math.sqrt(square);
}

// Cut one local patch per grid cell. Inside each patch, blend the influence of
// close pads before applying the outer falloff. This retains footways between
// adjacent houses on different levels without a knife edge halfway across.
export function grades(ground) {
  const tiles=new Map(),edge=24;
  function add(p,buffer,spacing,what){
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
    const left=Math.min(...xs)-buffer,right=Math.max(...xs)+buffer,
      top=Math.min(...zs)-buffer,bottom=Math.max(...zs)+buffer;
    const item={...what,left,right,top,bottom};
    for(let i=Math.floor(left/edge);i<=Math.floor(right/edge);i++){
      for(let j=Math.floor(top/edge);j<=Math.floor(bottom/edge);j++){
        const key=i*2048+j;
        let tile=tiles.get(key);
        if(!tile){
          tile={bounds:[i*edge,j*edge,(i+1)*edge,(j+1)*edge],items:[],spacing};
          tiles.set(key,tile);
        }
        tile.items.push(item);
        tile.spacing=Math.min(tile.spacing,spacing);
      }
    }
  }
  function pad(p,y,core,spread,spacing){
    add(p,core+spread,spacing,{p,y,core,spread});
  }
  for(const [id,y,p] of plan.main) {
    const civic=id===0||id===10||id===9;
    pad(p,y,civic?2.65:1.85,civic?13:11,civic?1.65:2.4);
  }
  for(const [,y,,p] of plan.cabins)pad(p,y,1.55,6.3,2.7);
  // Both eras share the terrain. Blend the earlier rows into the same
  // terraces as surviving houses so the pavement cannot slice across a sill.
  for(const [kind,y,p] of historic.homes){
    const large=dist(p[0],p[1])>18;
    const inYard=p[0][0]>12477&&p[0][0]<12562&&p[0][1]>-5502&&p[0][1]<-5375;
    pad(p,y,inYard?1.88:large?2.14:1.78,inYard?6:large?10.5:7.35,inYard?1.65:large?2.6:3);
  }
  pad(circle(...tank,2.5),ground.heightAt(...tank),.8,4.2,1.7);
  // The new slabs enclose an open west-facing courtyard and a playground.
  pad(outline([490,32,537,32,537,101,490,101]),193.36,1.5,10,1.65);
  pad(outline([423,116,439,117,440,124,423,124]),191.39,1.7,8,1.6);
  // Oval visible behind the school in the earlier winter imagery.
  // Keep the flat playing field clear of Kirova and the Soviet Street grade.
  pad(outline([408,12,453,12,455,61,408,61]),188.55,2.3,11,2.15);
  pad(schoolWing,189.34,1.97,7.6,1.7);
  pad(outline([587,155,595,155,596,160,586,160]),plan.main.find(p=>p[0]===0)[1],1.3,5,1.6);
  function line(p,kind,half,spread,spacing){
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
      if(l2<.0001)continue;
      const n=Math.ceil(Math.sqrt(l2)/39);
      for(let j=0;j<n;j++){
        const t=j/n,s=(j+1)/n;
        add([[a[0]+dx*t,a[1]+dz*t],[a[0]+dx*s,a[1]+dz*s]],half+spread,spacing,
          {kind,a,b,dx,dz,l2,half,spread});
      }
    }
  }
  for(const [,w,kind,p] of plan.roads){
    if(kind==='p'||kind==='g')continue;
    line(p,1,w/2,4.1,4.5);
  }
  for(const [,w,kind,p] of historic.roads){
    if(kind!=='p'&&kind!=='g')line(p,1,w/2,3.66,4.5);
  }
  add(plan.pond,17,2.6,{kind:2});
  for(const reach of plan.reaches)line(reach,3,1.22,6,3);
  const result=[];
  for(const {items,spacing,bounds} of tiles.values()){
    const [x0,z0,x1,z1]=bounds;
    result.push({bounds,spacing,gradeGround(x,z,natural){
      if(x<x0||x>x1||z<z0||z>z1)return;
      let yy=0,total=0,w=0,d=Infinity,padEdge=Infinity,road=0,rd=Infinity,rLevel=0,
        lake=-1,bed=-1,creek=Infinity,water=0;
      for(const o of items){
        if(x<o.left||x>o.right||z<o.top||z>o.bottom)continue;
        if(!o.kind){
          const face=polygonDistance(x,z,o.p),gap=Math.max(0,face-o.core);
          padEdge=Math.min(padEdge,face);
          if(gap>=o.spread)continue;
          const strength=1-smooth(gap/o.spread),bias=strength**3/(1+gap*gap);
          yy+=o.y*bias;total+=bias;w=Math.max(w,strength);d=Math.min(d,gap);
        }else if(o.kind===2){
          const gap=polygonDistance(x,z,plan.pond);
          if(gap>17)continue;
          lake=1-smooth((gap-2)/15);
          bed=plan.level-.085+.13*Math.min(gap,3.5)+.056*Math.max(0,gap-3.5);
        }else{
          const rx=x-o.a[0],rz=z-o.a[1],t=clamp((rx*o.dx+rz*o.dz)/o.l2);
          const gap=Math.hypot(rx-t*o.dx,rz-t*o.dz);
          if(gap>=o.half+o.spread)continue;
          if(o.kind===3){
            if(gap<creek){creek=gap;water=mix(o.a[2],o.b[2],t);}
          }else if(gap-o.half<rd){
            rd=gap-o.half;
            road=1-smooth((rd-1.38)/(o.spread-1.38));
            // A coarse DEM over long segments only provides the crossfall,
            // not a replacement straight grade along the entire street.
            const cx=o.a[0]+t*o.dx,cz=o.a[1]+t*o.dz;
            rLevel=ground.heightAt(cx,cz);
            // Taper the final few metres of Kirova and the car park into
            // the reconstructed planked railway crossings.
            for(const [px,pz,level] of crossingLevels){
              const delta=Math.hypot(px-cx,pz-cz);
              if(delta<24)rLevel=mix(level,rLevel,smooth((delta-5)/19));
            }
          }
        }
      }
      let y=total>0?mix(natural,yy/total,w):natural;
      if(lake>0){y=mix(y,bed,lake);w=Math.max(w,lake);d=Math.min(d,1-lake);}
      if(creek<7.22){
        const cut=1-smooth((creek-1.2)/6);
        y=mix(y,water-.105+.146*Math.max(0,creek-.55),cut);
        w=Math.max(w,cut);d=Math.min(d,Math.max(0,creek-1.22));
      }
      if(road){
        // Past the shoulder blend back to the nearest doorway terrace.
        road*=1-smooth(rd/1.67)*(1-smooth(padEdge/3.18));
        y=mix(y,rLevel,road);w=Math.max(w,road);d=Math.min(d,Math.max(0,rd));
      }
      // Western apron of Parkovaya 22. The DEM drops by several metres
      // toward the school. Continue the car-park threshold down the drive
      // and under the bypass, with a softer embankment outside the fence.
      if(x>12458&&x<12519&&z> -5499&&z< -5364){
        const blend=smooth((x-12458)/19)*(1-smooth((x-12504)/15))
          *smooth((z+5499)/21)*(1-smooth((z+5393)/29));
        const pad=193.36-.064*Math.max(0,12491.5-x);
        y=mix(y,pad,blend);w=Math.max(w,blend);d=Math.min(d,1-blend);
      }
      if(x>12540&&x<12568&&z> -5465&&z< -5405){
        const blend=smooth((x-12540)/6)*(1-smooth((x-12558)/10))
          *smooth((z+5465)/21)*(1-smooth((z+5425)/20));
        const pad=193.36+.083*Math.max(0,x-12550);
        y=mix(y,pad,blend);w=Math.max(w,blend);d=Math.min(d,1-blend);
      }
      // The two pre-existing gravel drives sit higher than the slab. Carry
      // a gentle apron past both the historical and recent sets of stairs.
      if(x>12471&&x<12565&&z> -5499&&z< -5365){
        const edge=smooth((x-12471)/15)*(1-smooth((x-12550)/15));
        const along=smooth((z+5499)/18)*(1-smooth((z+5381)/16));
        const south=smooth((z+5390)/8),north=1-smooth((z+5480)/14);
        const blend=edge*along*Math.max(south,north);
        const pad=193.36+.043*Math.max(0,x-12549);
        y=mix(y,pad,blend);w=Math.max(w,blend);d=Math.min(d,1-blend);
      }
      if(w>0)return {weight:w,distance:d,y};
    }});
  }
  return result;
}

// Points carry a lateral miter vector. Both edges share the exact same station
// and elevation at corners. The strip can be divided into wheel tracks or banks.
export function trace(points,step=2.1) {
  const axes=[],rows=[];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=dist(a,b);
    if(len<.01)continue;
    axes.push({a,b,len,dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len});
  }
  const miter=(u,v)=>{
    const k=Math.max(.62,1+u.dx*v.dx+u.dz*v.dz);
    return [(u.dz+v.dz)/k,-(u.dx+v.dx)/k];
  };
  let s=0;
  for(let i=0;i<axes.length;i++){
    const ax=axes[i],{a,b,len}=ax,n=Math.ceil(len/step);
    const l=miter(axes[i-1]||ax,ax),r=miter(ax,axes[i+1]||ax);
    for(let j=0;j<n+(i===axes.length-1?1:0);j++){
      const t=j/n,nx=j===0?l[0]:j===n?r[0]:ax.dz,nz=j===0?l[1]:j===n?r[1]:-ax.dx;
      rows.push({x:mix(a[0],b[0],t),z:mix(a[1],b[1],t),nx,nz,
        y:a.length>2?mix(a[2],b[2],t):0,s:s+len*t});
    }
    s+=len;
  }
  return rows;
}

export function ribbon(batch,at,rows,offsets,lift,fill){
  const spans=rows.map(r=>offsets.map(q=>{
      const x=r.x+q*r.nx,z=r.z+q*r.nz;
      return [x,at(x,z)+lift,z];
    }));
  // A diagonal can cross a break in the finer terrain grid. Raise the two
  // shared endpoints just enough for the road's gravel to clear the break.
  const adjust=(a,b)=>{
    const delta=at((a[0]+b[0])*.5,(a[2]+b[2])*.5)+.027-(a[1]+b[1])*.5;
    if(delta>0){a[1]+=delta;b[1]+=delta;}
  };
  for(let i=1;i<spans.length;i++){
    const a=spans[i-1],b=spans[i];
    for(let j=1;j<b.length;j++){
      adjust(a[j-1],b[j]);adjust(a[j-1],b[j-1]);adjust(b[j-1],b[j]);
      if(i===1)adjust(a[j-1],a[j]);
      if(j===b.length-1)adjust(a[j],b[j]);
    }
  }
  for(let i=1;i<spans.length;i++)for(let j=1;j<spans[i].length;j++){
    const a=spans[i-1],b=spans[i];
    batch.quad(a[j-1],b[j-1],b[j],a[j],fill);
  }
}
