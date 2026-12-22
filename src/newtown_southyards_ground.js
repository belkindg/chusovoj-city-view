// The court plans use metres. Their long axis goes from east towards south.
// Rigid fittings use a level frame. Foundations always read the ground locally.
import { beam } from './plant.js';
import { paint, tone } from './newtown_forms.js';
import { drawVehicle, groundedVehicleFrame } from './vehicles.js';

export function local(at,x,z,angle,lift=0){
  const a=angle*Math.PI/180,dx=Math.cos(a),dz=Math.sin(a);
  const y=at(x,z)+lift;
  const p=(u,v,h=0)=>[x+u*dx-v*dz,y+h,z+u*dz+v*dx];
  p.soil=(u,v,h=0)=>{
    const [X,,Z]=p(u,v);
    return [X,at(X,Z)+h,Z];
  };
  p.foot=(u,v,h=0)=>p.soil(u,v,h+lift);
  return p;
}

export function obstacle(c,p,l,r,t,d){
  c.collision.insert([[[l,t],[r,t],[r,d],[l,d]].map(([u,v])=>{
    const [x,,z]=p(u,v,0);
    return [x,z];
  })]);
}

// Keep the long and short grid counts independent, even on the narrow parking strips.
export function patch(batch,p,width,depth,colour,lift,corner=0,step=1.47){
  const n=Math.max(1,Math.ceil(width/step)),m=Math.max(1,Math.ceil(depth/step));
  const x=width/2,z=depth/2;
  const face=paint(colour),edge=tone(face,.7);
  const points=i=>{
    const v=depth*i/m-z;
    const cut=Math.max(0,corner+Math.abs(v)-z);
    return Array.from({length:n+1},(_,j)=>p.soil((x-cut)*(2*j/n-1),v,lift));
  };
  const down=([x,y,z])=>[x,y-lift-.063,z];
  const border=(a,b)=>batch.quad(a,b,down(b),down(a),edge);
  let row=points(0);
  for(let i=1;i<=m;i++){
    const next=points(i);
    for(let j=0;j<n;j++){
      batch.quad(row[j],next[j],next[j+1],row[j+1],face);
      if(i===1)border(row[j+1],row[j]);
      if(i===m)border(next[j],next[j+1]);
    }
    border(row[0],next[0]);
    border(next[n],row[n]);
    row=next;
  }
}

// Worn sand in front of the slide, under the swings and around the goal mouths.
// Both contours are sampled on the terrain. No flat discs jut out of the slope.
export function scuff(b,p,x,z,w,d,colour){
  const outer=paint(colour),inner=tone(outer,.886);
  const point=(i,r)=>{
    const a=i*Math.PI/6;
    const size=r*(.934+.031*Math.sin(7*a+x)+.051*Math.cos(5*a+z));
    return p.foot(x+w*Math.cos(a)*size,z+d*Math.sin(a)*size,.015);
  };
  const mid=p.foot(x,z,.016);
  for(let i=0;i<12;i++){
    const a=point(i,1),b1=point(i+1,1),u=point(i,.61),v=point(i+1,.61);
    b.quad(a,u,v,b1,outer);
    b.face(u,mid,v,inner);
  }
}

const groundTones=['#b6a381','#959185','#a5a297'].map(paint);
export function footway(c,[width,type,route,layer=0,fine=false]){
  const {at}=c,b=type===0?c.sand:c.paving;
  const base=groundTones[type],verge=tone(base,.83);
  const y=[.024,.036,.054][type]+layer*.007;
  // On the few routes which cross sharp changes of grade, sample the width
  // as well as the length. Otherwise a diagonal can disappear into a bank.
  const spans=fine?Math.ceil(width/.41):1;
  const seed=route[0][0]*4.7+route[0][1]*.29;
  const axis=(a,d)=>{
    const dx=d[0]-a[0],dz=d[1]-a[1],length=Math.hypot(dx,dz);
    return [-dz/length,dx/length,length];
  };
  let last;
  // Use one mitre at a bend. An overlapping pair of quads flickers from a low camera.
  const corner=(prev,next)=>{
    const n=Math.max(1.25,1+prev[0]*next[0]+prev[1]*next[1]);
    return [(prev[0]+next[0])/n,(prev[1]+next[1])/n];
  };
  for(let i=1;i<route.length;i++){
    const a=route[i-1],d=route[i],v=axis(a,d);
    const start=i>1?corner(axis(route[i-2],a),v):v;
    const end=i<route.length-1?corner(v,axis(d,route[i+1])):v;
    const n=Math.ceil(v[2]/(fine ? .41 : 1.2));
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,x=a[0]+(d[0]-a[0])*t,z=a[1]+(d[1]-a[1])*t;
      const [u,w]=j===0?start:j===n?end:v;
      const place=s=>{
        const X=x+u*s,Z=z+w*s;
        return [X,at(X,Z)+y,Z];
      };
      const half=width*.5;
      const row=[];
      if(type===0)row.push(place(-half*(1+.08*Math.sin(j*1.7+seed))));
      for(let k=0;k<=spans;k++){
        row.push(place(half*(type===0 ? 1.54*k/spans-.78 : 2*k/spans-1)));
      }
      if(type===0)row.push(place(half*(1+.11*Math.cos(j*1.43+seed))));
      if(last){
        for(let k=1;k<row.length;k++){
          b.quad(last[k-1],last[k],row[k],row[k-1],type===0&&(k===1||k===row.length-1)?verge:base);
        }
        if(type!==0){
          const down=([X,Y,Z])=>[X,Y-y-.05,Z];
          for(const k of [0,spans])b.quad(last[k],row[k],down(row[k]),down(last[k]),verge);
        }
      }
      last=row;
    }
  }
}

export function parking(c,[x,z,angle,count,kind]){
  const p=local(c.at,x,z,angle),b=c.paving;
  if(kind===3){
    // Parallel gravel shoulders by houses 16 and 20 on Чайковского.
    const [X,,Z]=p(0,-.205);
    patch(c.sand,local(c.at,X,Z,angle),5.84,3.01,'#948d7e',.067,.261,1.1);
    return;
  }
  const width=count*2.89,d=width/2;
  // The extra 58 cm form a lip towards the carriageway, keeping the verge clear behind.
  const [X,,Z]=p(0,-.29);
  patch(b,local(c.at,X,Z,angle),width,5.88,['#817e76','#89867f','#938d7f'][kind],.067,.18,1.22);
  const back=paint(kind===1?'#c1b8a1':'#aba897'),stop=paint('#656764');
  for(let i=0;i<count;i++){
    const u=-d+2.89*i;
    for(let k=0;k<2;k++)beam(b,p.soil(u+k*1.445,2.59,.087),p.soil(u+(k+1)*1.445-.025,2.59,.087),.172,.18,back);
    if(kind===1&&i<count-1){
      for(let k=0;k<4;k++){
        const v=k*1.06-2.27;
        b.quad(p.soil(u+2.84,v,.086),p.soil(u+2.94,v,.086),p.soil(u+2.94,v+1.06,.086),p.soil(u+2.84,v+1.06,.086),back);
      }
    }
    if(kind===0&&i%2===0)beam(b,p.soil(u+.75,2.11,.117),p.soil(u+2.17,2.11,.117),.16,.105,stop);
  }
}

const chassis={
  vaz2107:[[-1.24,.83,.299,.19],[1.2,.83,.299,.19]],
  vaz2109:[[-1.24,.83,.294,.19],[1.2,.83,.294,.19]],
  niva:[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]],
  uaz469:[[-1.23,.9,.39,.23],[1.16,.9,.39,.23]],
  uaz452:[[-1.18,.935,.38,.24],[1.21,.935,.38,.24]],
};
const paints=['#d7d4c7','#394858','#6e3434','#868d94','#456459','#e7dfd1','#a8a8a6','#384959','#526779','#57606a','#524c4a','#31363f'];

export function motor(c,[x,z,a,colour,i,lift=.067]){
  const name=['niva','vaz2107','vaz2109','vaz2109','vaz2107','uaz469','uaz452'][i];
  const at=c.at;
  const p=groundedVehicleFrame([x,z],a+90,1,(X,Z)=>at(X,Z)+lift,chassis[name]);
  const options={paint:paints[colour]};
  drawVehicle(c.b,name,p,options);
  c.detail(n=>drawVehicle(n,name,p,options,true));
  if(i===6)obstacle(c,p,-2.22,2.12,-.9,.9);
  else if(i===5)obstacle(c,p,-2.03,2.01,-.87,.87);
  else obstacle(c,p,-1.98,1.94,-.79,.79);
}
