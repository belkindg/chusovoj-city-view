import { eastFences } from './city_east_fences.js';
import valley from './arkhipovka.json';
import parcels from './city_yards.json';
import { yardColor, heightOfFence, observedFence } from './city_fences.js';
import streets from './city_streetprep.json';
import cover from './city_grasscover.json';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, clamp } from './newtown_forms.js';
import { diamond } from './old_windows.js';
import layout from './old_courts.json';
import operations from './old_streetprep.json';

// Plots marked absent in both rounds of the Old Town outline review.
const omitted=new Set(['229952954','230572903','230604663','230620065','231283292','231283314','231448148','232717030','232717050']);
export function prepareOldStreets(data){
  data.buildings=data.buildings.filter(b=>!omitted.has(String(b[3])));
  const changes=new Map(operations.edit.map(row=>[row[0],row]));
  data.fences=data.fences.flatMap((item,index)=>{
    const [kind,h,v,p]=item;
    if(p[0]===-3251.2&&p[1]===-1515.9&&p[2]===-3259.2){
      p[0]=-3253.2;p[1]=-1536.1; // Калаповская, 11. Здесь штакетник с калиткой.
    }
    const row=changes.get(index);
    if(!row||row[1]!==p[0]||row[2]!==p[1])return [item];
    return row[3].map(pts=>[kind,h,v,pts]);
  });
  const removed=new Set(operations.cut.map(p=>p.join(',')));
  data.trees=data.trees.filter(([x,z])=>x< -4390||x>3780||z< -5100||z>1330||!removed.has(x+','+z));
  data.trees.push(...operations.plant);
}

// The fence fragments have already been clipped to the old quarters.
// Match by the original span, so an edited list cannot cut another lot.
export function prepareCityStreets(data){
  // Preserve the mine and ski resort outline. The old limits cut the roads
  // leading to Кордон and the last houses along Спортивная and Седова.
  const outline=data.walkOutline;
  function extend(x,z,points){
    const i=outline.findIndex((v,k)=>!(k%2)&&v===x&&outline[k+1]===z);
    if(i!==-1)outline.splice(i,2,...points);
  }
  extend(-7450,-1350,[-5630,-1350,-5630,-2240,-6290,-2240,-6290,-1350,-7450,-1350,
    -7450,-740,-7800,-740,-7800,-190,-7450,-190]);
  // The same 7 m approach on each side and the greenhouse grounds as
  // greenhouses.json. The desktop walk mesh also uses this perimeter.
  extend(-7450,3370,[-7450,3370,-3230,3370,
    -3230,4046.03,-3275.26,4055.65,-3275.35,4055.67,-3518.86,4111.15,-3556.37,4118.64,-3556.98,4118.78,-3560.43,4119.8,-3560,4100,-3640,4010,-3760,3868,-4215,3868,-4215,4925,-3745,4925,-3655,4840,-3650,4600,-3570,4560,-3560.75,4134.49,-3553.32,4132.3,-3516.03,4124.86,-3515.85,4124.83,-3272.29,4069.34,-3230,4060.35,
    -3230,4560,-2190,4560,-2190,3370]);
  extend(4487.9,5240.8,[490,5240.8,490,5550,1350,5550,1350,5240.8,4487.9,5240.8,
    4487.9,3970,5980,3970,5980,2460,4487.9,2460]);
  extend(10800,-6450,[9640,-6450,9640,-5060,11710,-5060,11710,-6450,10800,-6450]);
  data.bounds[2]=Math.max(data.bounds[2],11710);
  data.bounds[3]=Math.max(data.bounds[3],5550);
  const spanKey=p=>p[0]+','+p[1]+','+p[p.length-2]+','+p[p.length-1];
  const gaps=new Map(streets.edit.map(([p,parts])=>[spanKey(p),parts]));
  data.fences=data.fences.flatMap(item=>{
    const [kind,h,v,p]=item,parts=gaps.get(spanKey(p));
    return parts?parts.map(pts=>[kind,h,v,pts]):[item];
  });
  const cut=new Set(streets.cut.map(([x,z])=>x+','+z));
  data.trees=data.trees.filter(([x,z])=>!cut.has(x+','+z));
  data.trees.push(...streets.plant);
}

// Only the residential ground class is changed. Keep industrial yards,
// quarry faces and the palette of individual fine insets intact.
export function gardenColours({size},colors){
  if(size.some((n,i)=>n!==cover.size[i]))return;
  for(const [level,vertices] of Object.entries(cover.cells)){
    const f=Number(level)/10;
    for(const v of vertices){
      const k=v*3;
      if(colors[k]-colors[k+1]!==3||colors[k+1]-colors[k+2]!==29)continue;
      colors[k]-=Math.round(f*46);
      colors[k+1]-=Math.round(f*13);
      colors[k+2]-=Math.round(f*50);
    }
  }
}

const grey=paint('#545655'),warm=paint('#dddbbf'),wood=paint('#85735b');
const tones=['#856f58','#847460','#a48e6f','#796759','#7e7865','#665945','#476b66','#6b887a','#5a8087','#41644f','#536c78','#997c66'].map(paint);
const gates=['#814838','#637464','#4d6c81','#8f6549','#636d67','#974833'].map(paint);
const point=(at,p,q,t,dy=0)=>{
  const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;
  return [x,at(x,z)+dy,z];
};
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const walk=['#b2a285','#b29d80','#ab997b','#968772','#a69b86'].map(paint);
const picketColors={134:'#46786d',288:'#6d6252',368:'#898476',539:'#8b4a36',540:'#608273',771:'#8c8473',1030:'#7e8063',1620:'#81684b',1764:'#706352',2068:'#89765b'};
function footpath(b,at,row,s){
  const [width,...path]=row;
  const id=s.id,gar=s.code[0]==='G'||s.id>=3001&&width>2,paved='BPMW'.includes(s.code[0])||id%7===5;
  const color=paved?paint('#a39d8e'):walk[id%walk.length];
  for(let i=2;i<path.length;i+=2){
    const a=path.slice(i-2,i),r=path.slice(i,i+2);
    const l=span(a,r);
    if(l<.04)continue;
    const u=(r[0]-a[0])/l,v=(r[1]-a[1])/l;
    const runs=gar&&id%3!==1?[[-width*.36,-width*.18],[width*.18,width*.36]]:[[-width/2,width/2]];
    const steps=Math.ceil(l/(paved?.73:.837));
    for(let j=0;j<steps;j++){
      const d0=j/steps,d1=(j+1)/steps;
      for(const [left,right]of runs){
        const corner=(t,d,h)=>{
          const x=a[0]+u*t*l+v*d,z=a[1]+v*t*l-u*d;
          return [x,at(x,z)+h,z];
        };
        const end=paved?Math.max(d0,d1-.024/l):d1;
        const step=paved?tone(color,.92+.04*((id+j)%4)):color;
        const lift=paved?.052:.034;
        b.quad(corner(d0,left,lift),corner(d0,right,lift),corner(end,right,lift),corner(end,left,lift),step);
        if(!paved)for(const [side,ext]of [[left,-1],[right,1]]){
          const x0=side+ext*(.11+.059*Math.sin(id+j)),x1=side+ext*(.11+.059*Math.sin(id+j+1));
          b.quad(corner(d0,side,lift),corner(end,side,lift),corner(d1,x1,.011),corner(d0,x0,.011),tone(color,.81));
        }
      }
    }
  }
}
function panel(b,at,a,r,h,id,col,type){
  const l=span(a,r);
  if(l<.17)return;
  const count=Math.ceil(l/2.46),density=Math.ceil(l/.178);
  const p=(t,y)=>point(at,a,r,t,y);
  if(observedFence(b,p,l,h,col,type,id))return;
  for(let i=0;i<count;i++){
    for(const y of [h*.25,h*.74])beam(b,p(i/count,y),p((i+1)/count,y),.052,.085,wood);
    beam(b,p(i/count,-.069),p(i/count,h+.072),.097,.107,grey);
  }
  beam(b,p(1,-.069),p(1,h+.041),.085,.101,grey);
  const boards=[.946,.983,1,.917,1.07].map(k=>tone(col,k));
  for(let i=0;i<density;i++){
    const lo=(i+.09)/density,hi=(i+.91)/density,cut=id%3?.041:.009;
    const ht=h+.027*Math.sin(i*137+id)+(id%5===1?.076*Math.cos(i/3):0);
    const color=boards[(i*3+id)%5];
    b.quad(p(lo,.052),p(hi,.052),p(hi,ht-cut),p(lo,ht-cut),color);
    if(cut>.04)b.face(p(lo,ht-cut),p((hi+lo)/2,ht+.023),p(hi,ht-cut),color);
  }
}
function gate(b,at,data,s){
  const [x,z,r,q,original,kind,tint]=data;
  const a=[x,z],d=[r,q],width=span(a,d);
  const h=heightOfFence(s.enclosure,clamp(original,.98,1.78))+(s.id%4)*.031;
  const p=(u,y)=>point(at,a,d,u/width,y);
  const passage=Math.min(1.494,width);
  const metal='miclIJ'.includes(s.enclosure[0])||kind===0||s.id%4===1;
  const finish=yardColor(s.enclosure[3])||yardColor(s.enclosure[1]);
  const shade=finish||(s.id===539||s.id===134||s.id===1361?paint('#3e735b'):metal?gates[tint%6]:tones[(s.id+1)%tones.length]);
  const edge=tone(shade,.61);
  for(const u of (width>2?[0,passage,width]:[0,width])){
    beam(b,p(u,-.134),p(u,h+.122),.139,.143,edge);
    beam(b,p(u,h+.109),p(u,h+.155),.189,.184,grey);
  }
  // Leave a real gap. The wicket leaf folds in along the approach, out of the
  // user's path. Its posts and crossbar follow the individual ground levels.
  const h0=Math.max(p(0,0)[1],p(passage,0)[1]);
  const frame=wallFrame(a,d,0);
  // A detached garage may have only a vehicle gate. Use the surveyed
  // direction of its wicket when there is no pedestrian door to aim at.
  let side=data[7]===-1?-1:1;
  if(s.door>=0){
    const t=s.frames[s.door].point(s.doorU,0);
    side=((t[0]-x)*frame.nx+(t[2]-z)*frame.nz)>0?1:-1;
  }
  const leaf=(t,y)=>{
    const [u,,v]=frame.point(.04+t*.16,0,side*t);
    return [u,at(u,v)+y,v];
  };
  const end=Math.min(1.09,passage-.18);
  for(let j=0;j<7;j++){
    const a=end*(j+.055)/7,r=end*(j+.945)/7;
    b.quad(leaf(a,.085),leaf(r,.085),leaf(r,h-.045),leaf(a,h-.045),j%3?shade:tone(shade,.88));
  }
  for(const y of [.18,h-.16])beam(b,leaf(0,y),leaf(end,y),.034,.065,edge);
  if(s.id%3===1||s.id===134||s.id===1361){
    const lintel=h0+2.145;
    for(const u of [0,passage])beam(b,p(u,h),frame.point(u,lintel),.132,.13,edge);
    block(b,frame,-.147,passage+.147,lintel-.096,lintel,-.162,.162,shade);
    for(const offset of [-.37,.37])b.quad(frame.point(-.206,lintel,offset),frame.point(passage+.206,lintel,offset),
      frame.point(passage+.206,lintel+.127),frame.point(-.206,lintel+.127),s.roof);
  }
  if(width>2.5){
    const sections=[passage,(passage+width)/2,width];
    for(let i=0;i<2;i++){
      const l=sections[i]+.024,r=sections[i+1]-.024;
      b.quad(p(l,.063),p(r,.063),p(r,h),p(l,h),shade);
      for(let u=l+.115;u<r;u+=.162)b.quad(p(u,.087),p(u+.025,.087),p(u+.025,h-.025),p(u,h-.025),tone(shade,.86));
      for(const y of [.128,h-.053])beam(b,p(l,y),p(r,y),.058,.065,edge);
      if(!metal)beam(b,p(i?r:l,.163),p(i?l:r,h-.076),.044,.093,edge);
      if(s.id%5===1||s.id===539)for(const sign of [1,-1]){
        const u=(l+r)/2,y=p(u,h*.55)[1];
        diamond(b,frame,u,y,sign*.034,.453,.59,warm);
        diamond(b,frame,u,y,sign*.042,.357,.46,s.id===539?paint('#43839d'):shade);
      }
    }
    beam(b,p(sections[1],.073),p(sections[1],h),.065,.079,edge);
  }
  const m=passage+.164,level=p(passage,Math.min(h-.22,1.13))[1];
  if(width>2&&s.id%4!==2){
    block(b,frame,m-.152,m+.152,level-.087,level+.158,-.071,.076,s.id%2?paint('#446786'):grey);
    block(b,frame,m-.17,m+.17,level+.153,level+.184,-.092,.097,warm);
  }
}
function gardenBed(batch,at,row,id){
  const f=wallFrame([row[0],row[1]],[row[2],row[3]],0);
  const p=(u,v,h)=>{const [x,,z]=f.point(u,0,v);return [x,at(x,z)+h,z];};
  const soil=paint('#68553c'),foliage=paint('#657834');
  const color=paint(['#b85840','#e6ae44','#b7758d','#e9d989'][id%4]);
  const segments=Math.ceil(f.length/.64);
  for(let i=0;i<segments;i++){
    const a=i*f.length/segments,d=(i+1)*f.length/segments;
    batch.quad(p(a,-.29,.061),p(d,-.29,.061),p(d,.29,.061),p(a,.29,.061),soil);
    for(const v of [-.303,.303])beam(batch,p(a,v,.054),p(d,v,.054),.047,.117,wood);
    for(let j=0;j<3;j++){
      const t=a+(d-a)*(j+.47)/3;
      const v=.146*Math.sin(i*3+j+id),h=.245+.084*Math.cos(i+j*5+id);
      batch.face(p(t-.101,v,.061),p(t+.094,v,.061),p(t,v,h),foliage);
      batch.face(p(t,v-.12,.061),p(t,v+.127,.061),p(t,v,h+.054),foliage);
      batch.face(p(t-.057,v,h),p(t+.061,v,h+.067),p(t,v+.071,h+.126),color);
    }
  }
}
export function drawGarden(c,s,id){
  const yard=valley.courts[id]??layout[id]??parcels[id];if(!yard)return;
  const [road,entry,panels,flowers,driveways]=yard;
  const color=yardColor(s.enclosure[1])||(picketColors[s.id]?paint(picketColors[s.id]):tones[(s.id*7)%tones.length]);
  const h=heightOfFence(s.enclosure,.93+(s.id%6)*.082);
  c.detail(b=>{
    if(road)footpath(b,c.at,road,s);
    for(const lane of driveways||[])footpath(b,c.at,lane,s);
    if(entry)gate(b,c.at,entry,s);
    for(const pts of panels||[])for(let i=2;i<pts.length;i+=2)
      panel(b,c.at,[pts[i-2],pts[i-1]],[pts[i],pts[i+1]],h,s.id,color,s.enclosure[0]);
    if(flowers)gardenBed(b,c.at,flowers,s.id);
    eastFences(b,c.at,id);
  });
}
