// Paired houses on Parkovaya and Shlyapina. The entrance wing and the
// central living rooms often have different roof lines on the same outline.
// Sources: dec18-newtown/frames.json, shots named by OSM way below. Heights
// and rear elevations are estimates. "u" runs to the left as seen from the
// road, "v" runs from the mapped front towards the back of the building.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { gate } from './newtown_garages.js';
import { solid, levels, paint, tone, mix, trim, zinc, shadow, xz,
         entry, light, plaque, shaft, drain, surface } from './newtown_forms.js';

const ash=paint('#827360'), fascia=paint('#53493b');
const park={
  // central attic [left and right limits on the u axis, depth of the rear
  // wall], lower attics [u0,u1,v0,v1], garage and walk-in door [wall,u].
  '422944983':{main:[0,16.64,14.71], ends:[[-2.46,0,3.29,14.71],[16.64,21.87,1.46,10.97]],
    roof:['#276287','#8c4937'], wall:'#b8a47d', garage:[11,2.74], door:[8,1.71]},
  '422944984':{main:[4.8,20.35,15.23], ends:[[0,4.8,3.1,15.22],[20.35,23.34,3.1,15.22]],
    roof:['#a34b3a','#4183a2'], wall:'#d0ac91', garage:[2,2.02], door:[2,4.37]},
  '422944985':{main:[.6,17.87,13.31], ends:[[-3.46,.6,6.25,13.29],[17.87,24.63,1.89,9.29]],
    roof:['#844a40','#775342'], wall:'#bca999', garage:[5,1.96], door:[5,5.25]},
  '422944986':{main:[4.82,19.82,13.81], ends:[[0,4.82,3.06,13.81],[19.82,23.14,3.08,13.81]],
    roof:['#c49951','#b97840'], wall:'#d2bcaa', garage:[2,2.03], door:[2,4.36], roller:true},
  '422944987':{main:[3.3,18.63,14.93], ends:[[0,3.3,2.86,14.93],[18.63,21.61,2.86,14.93]],
    roof:['#417f50','#397662'], wall:'#cab69a', door:[2,1.57]},
  '422944988':{main:[4.87,20.61,14.47], ends:[[0,4.87,2.84,14.45],[20.61,24.1,2.9,14.45]],
    roof:['#884637','#a55237'], wall:'#cebda1', garage:[2,2.01], door:[2,4.37]},
  '422944977':{main:[0,17.01,14.03], ends:[[-3.27,0,2.91,14.03],[17.01,20.08,3.49,14.03]],
    roof:['#984935','#9a4937'], wall:'#b9806b', door:[3,15.75]},
  '421646753':{main:[4.7,20.46,14.68], ends:[[0,4.7,3.06,14.68],[20.46,24.32,3.04,14.68]],
    roof:['#707e87','#677683'], wall:'#ad8569', garage:[0,1.96], door:[0,4.35]}
};
const rows={
  // The smaller L-shaped wings face the service lane. A doorway in
  // the middle of the four windows would lead into the flower bed.
  '402807826':{main:[-7.98,21.84,14.92], wall:'#b4a38c', roof:['#787671','#a8acaa'],
    garage:[1,3.11],second:[3,18.34],door:[3,13.97],width:10.56,patch:'#8abdb9'},
  '402807822':{main:[.02,21.25,13.31], wall:'#c2b9a4', roof:['#85837d','#827d76'],
    garage:[2,2.52],door:[0,1.72]},
  '402807815':{main:[-6.89,12.73,14.01], wall:'#54a598', roof:['#8a8270','#a29e8d'],
    garage:[0,2.88],door:[2,10.94]},
  '402807797':{main:[.1,26.15,12.88], wall:'#dec379', roof:['#305e53','#315f52'],
    garage:[5,3.64],door:[3,16.91],broken:true}
};

// Model an actual opening in the lower roof plane. The vertical window
// is recessed behind two cheeks and the sill runs out to the gutter.
function inset(c,f,x,w,eave,v0,slope,rise) {
  const lo=.14,hi=.86,left=x-w/2,right=x+w/2;
  const p=(u,t,deep=t)=>f.point(u,eave+t*rise,-v0-slope*deep);
  c.b.quad(p(left,lo),p(right,lo),p(right,lo,hi),p(left,lo,hi),zinc);
  for(const u of [left,right])c.b.face(p(u,lo),p(u,hi),p(u,lo,hi),fascia);
  const y=eave+lo*rise,d=-v0-slope*hi,h=(hi-lo)*rise;
  plane(c.b,f,left,right,y,y+h,d,ash);
  light(c,f,x,y+.1,w-.28,h-.26,2,3,trim,d+.012);
  beam(c.b,p(left,lo),p(right,lo),.092,.073,fascia);
}

function pitched(c,f,house,lo,hi,start,end,h,main,broken) {
  const half=(end-start)/2,m=(hi+lo)/2;
  const rise=broken?(main?3.48:2.46):2.08;
  const run=broken?Math.min(half*.45,main?1.94:1.61):half+.27;
  const lift=broken?rise*.753:rise;
  const lines=broken?[[start-.27,0],[start+run-.27,lift],[start+half,rise],[end-run+.27,lift],[end+.27,0]]:
    [[start-.27,0],[start+half,rise],[end+.27,0]];
  const pt=(u,[v,y])=>f.point(u,h+y,-v);
  for(const u of [lo,hi]){
    const left=u===lo;
    const endFace=left?wallFrame(xz(pt(u,[end,0])),xz(pt(u,[start,0])),f.point(0,h)[1]):
      wallFrame(xz(pt(u,[start,0])),xz(pt(u,[end,0])),f.point(0,h)[1]);
    const color=left?ash:tone(ash,.88);
    for(let i=1;i<lines.length;i++) {
      const a=lines[i-1],b=lines[i],l=pt(u,a),r=pt(u,b);
      const l0=pt(u,[a[0],-.06]),r0=pt(u,[b[0],-.06]);
      c.b.quad(l0,r0,r,l,color);
      beam(c.b,l,r,.115,.143,fascia);
      c.detail(batch=>{
        const n=Math.ceil((b[0]-a[0])/.224);
        for(let j=0;j<n;j++){
          const k=(j+.5)/n,v=a[0]+(b[0]-a[0])*k;
          const pos=left?end-v:v-start;
          plane(batch,endFace,pos-.014,pos+.014,0,a[1]+(b[1]-a[1])*k,.022,fascia);
        }
      });
    }
    if(broken)light(c,endFace,half,main?.73:.36,main?1.33:1.08,main?1.44:1.15,2,1,zinc,.039,true);
  }
  for(const [a,b,color]of [[lo,m,house.roof[0]],[m,hi,house.roof[1]]]){
    const roof=paint(color),seam=tone(roof,.66);
    for(let i=1;i<lines.length;i++){
      const l=lines[i-1],r=lines[i],x=(a+b)/2;
      const face=(u,v,g,k,col=roof)=>c.b.quad(pt(u,g),pt(v,g),pt(v,k),pt(u,k),col);
      const gap=main&&broken&&(i===1||i===lines.length-1);
      if(gap){
        const w=(b-a)*.24;
        face(a,x-w/2,l,r);face(x+w/2,b,l,r);
        face(x-w/2,x+w/2,l,mix(l,r,.14));face(x-w/2,x+w/2,mix(l,r,.86),r);
        const front=i===1?f:wallFrame(xz(f.point(hi,0,-end)),xz(f.point(lo,0,-end)),f.point(0,0)[1]);
        inset(c,front,i===1?x:hi-x,w,h,i===1?start-.27:-.27,run,lift);
      }else face(a,b,l,r);
      c.detail(batch=>{
        // Thin strips follow the slope. Leave both recesses fully open.
        const count=Math.ceil((b-a)/.324);
        for(let j=1;j<count;j++){
          const u=a+j*(b-a)/count;
          if(gap&&Math.abs(u-x)<(b-a)*.124)continue;
          const lip=(u,p)=>pt(u,[p[0],p[1]+.024]);
          batch.quad(lip(u,l),lip(u+.033,l),lip(u+.033,r),lip(u,r),seam);
        }
      });
    }
  }
  for(const line of [lines[0],lines[broken?2:1],lines.at(-1)])beam(c.b,pt(lo,line),pt(hi,line),.126,.132,fascia);
}

function shutter(c,f,x,key,roll=false){
  const [a,h,b]=f.point(x,0,.14);
  const w=Math.min(f.length-.57,3.012);
  gate(c,f,x,c.at(a,b)-h+.05,w,2.48,key,roll,6);
  block(c.b,f,x-w*.5-.14,x+w*.5+.14,2.85,2.95,-.025,.51,zinc);
}

function face(c,f,l,r,split,patch,colour,high,serial){
  const band=paint('#dbcab6'),wall=paint(colour);
  // Paired frame groups with smaller centre lights, rough aggregate
  // wall panels and a strip of brickwork immediately under the eaves.
  const L=r-l;
  for(const t of [0,.285,.5,.715,1]){
    const u=l+t*L;
    plane(c.b,f,u-.048,u+.048,.52,high-.33,.027,band);
  }
  for(const y of [.741,2.631,high-.35])plane(c.b,f,l,r,y,y+.079,.026,band);
  if(!patch)surface(c.brick,f,l,r,high-.341,high,.045,tone(wall,.87));
  if(patch)plane(c.b,f,split,f.length,.49,high,.05,paint(patch));
  for(const [i,t] of [.143,.374,.626,.857].entries()){
    const x=l+t*L,w=Math.min(L*.134,i===0||i===3?1.84:1.205);
    light(c,f,x,.981,w,1.49,w>1.53?3:2,i+serial,trim,.076);
    const corner=x-w*.5;
    plane(c.b,f,corner+.099,corner+.215,1.086,2.359,.158,paint('#908875'));
    if(i===0||i===3)plane(c.b,f,x-.25,x+.25,.209,.35,.035,shadow);
  }
}

export function pairedHouses(c,r,s,key){
  const house=park[key]||rows[key];
  if(!house)return false;
  const paired=!!park[key],h=paired?3.44:3.29;
  const {base}=levels(c.at,r),all=solid(c,r,base,h,house.wall,'plaster',.496,'#726e67');
  const f=all[s.front],[lo,hi,end]=house.main;
  // A separate flat lean-to covers any remainder of the measured outline.
  c.polygon(c.b,[r],base+h,paint('#797569'));
  pitched(c,f,house,lo,hi,0,end,h+.034,true,paired||house.broken);
  for(const [a,b,x,y]of house.ends||[])pitched(c,f,house,a,b,x,y,h+.034,false,true);
  if(!paired)shaft(c,f,hi-(hi-lo)*.47,h+1.57,.664,1.51,-end*.45,'#965d43');
  for(const [i,g]of all.entries()){
    const w=g.length;
    if(s.blocked?.includes(i))continue;
    block(c.b,g,-.025,w+.025,h-.059,h+.066,-.05,.243,zinc);
    if(i===s.front){
      const x=paired?lo+.33:key==='402807826'?.28:.29;
      const y=paired?hi-.33:house.width||w;
      const fieldStart=key==='402807822'?3.05:x;
      const fieldEnd=key==='402807815'?9.81:key==='402807797'?15.2:key==='422944977'?14.46:y;
      face(c,g,fieldStart,fieldEnd,y,house.patch,house.wall,h,Number(key)%7);
      if(house.second){
        shutter(c,g,house.second[1],'#777e89');
        light(c,g,12.26,1.06,.91,1.4,1,3,trim,.084);
      }
      if(house.patch)drain(c,g,y-.04,.05,h);
      else if(key==='422944986'){
        // Faded horizontal bands on the unfinished blockwork at no. 24.
        for(let v=2.81;v<h-.09;v+=.224)plane(c.b,g,x,y,v,v+.092,.058,paint('#b38874'));
      }
    }
    if(house.garage?.[0]===i){
      const x=house.garage[1];
      const fill=key==='422944984'?'#743e35':key==='422944986'?'#573a30':'#444548';
      if(i!==s.front){
        surface(c.brick,g,.01,w-.01,.072,h-.06,.012,key==='402807826'?'#ccc9b9':'#a6a191');
        if(key==='402807826'){
          // Red soldier course above a half-round garage vent.
          const u=6.63;
          for(let j=0;j<10;j++){
            const p=(k,r)=>g.point(u+Math.cos(k*Math.PI/10)*r,1.98+Math.sin(k*Math.PI/10)*r,.067);
            c.b.face(p(0,0),p(j,.51),p(j+1,.51),shadow);
            c.b.quad(p(j,.51),p(j+1,.51),p(j+1,.73),p(j,.73),paint('#9f5547'));
          }
        }
      }
      shutter(c,g,x,fill,house.roller);
    }else if(i!==s.front&&i!==house.door[0]&&w>4.03){
      const rear=w>17.5,small=paired&&!rear;
      const count=Math.max(1,Math.floor(w/(small?5.8:3.36)));
      for(let j=0;j<count;j++)light(c,g,w*(j+.5)/count,small?1.99:1.01,small?.96:1.38,small?.52:1.38,2,j+i,trim,.048);
    }
    if(house.door[0]===i){
      const u=house.door[1];
      entry(c,g,u,.42,1.02,2.04,paired?'#624133':'#586371',.046,false);
      const x=Math.max(.64,Math.min(w-.64,u+(u>w/2?.89:-.89)));
      plaque(c,g,x,2.741,.12,s.number,.83,.294);
    }
    if(w>9&&i!==s.front)drain(c,g,.27,.12,h);
  }
  return true;
}
