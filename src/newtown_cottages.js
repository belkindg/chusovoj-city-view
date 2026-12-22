// Housing at the edges of the estates, and small service buildings in the yards.
import * as THREE from 'three';
import { block, plane, hippedRoof } from './architecture.js';
import { beam } from './plant.js';
import { gate } from './newtown_garages.js';
import { pairedHouses } from './newtown_lowrise_rows.js';
import { localBuilding } from './newtown_lowrise_shops.js';
import { lowriseYard } from './newtown_lowrise.js';
import { localHouse } from './newtown_lowrise_houses.js';
import { metalHouse } from './audit_metal_houses.js';
import { windowDetails, doorDetails, eaves, utilityDoor } from './newtown_lowrise_joinery.js';
import { solid, levels, paint, frames, clamp, tone, mix, gable, flat, xz, trim, metal, zinc, shadow,
         entry, light, plaque, pad, shaft, drain } from './newtown_forms.js';

const weather=paint('#715747'),putty=paint('#ede0bf'),wood=paint('#876046');
const doors=['#4c6057','#704a38','#435059','#684530','#555044','#395856'];
const casing=['#ebdec0','#baab8d','#dbecf3','#c2d4bb','#f5edcf','#c9d5cf'];
const pipe=paint('#677174');

// Cut the actual footprint into four roof planes. Clipping the triangles keeps
// the open parts of a concave yard clear, including the returns on Parkovaya.
export function mansard(c,r,all,ridge,H,rise,col,wall,skylights=true){
  const f=all[ridge],u=f.nx,v=f.nz;
  const q=([x,z])=>u*x+v*z;
  const limits=r.map(q),a=Math.min(...limits),b=Math.max(...limits),width=b-a;
  const t=p=>clamp((q(p)-a)/width,0,1);
  const point=(p,k=t(p))=>[p[0],f.point(0,H)[1]+rise*Math.min(k*3.45,1-Math.abs(k-.5)*.88,(1-k)*3.45),p[1]];
  const cut=(poly,k,sign)=>{
    const result=[];
    for(let i=0;i<poly.length;i++){
      const A=poly[i],B=poly[(i+1)%poly.length];
      const lo=sign*(t(A)-k),hi=sign*(t(B)-k);
      if(lo>=0)result.push(A);
      if(lo*hi<0)result.push(mix(A,B,lo/(lo-hi)));
    }
    return result;
  };
  const angle=.56/(3.45-.88),knots=[0,angle,.5,1-angle,1];
  const panels=THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(...p)),[]);
  const tone0=paint(col);
  for(const triangle of panels)for(let n=1;n<knots.length;n++){
    const poly=cut(cut(triangle.map(j=>r[j]),knots[n-1],1),knots[n],-1);
    for(let k=2;k<poly.length;k++)c.b.face(point(poly[0]),point(poly[k-1]),point(poly[k]),tone0);
  }
  const crossings=[[],[],[]];
  for(const [i,p]of r.entries()){
    const z=r[(i+1)%r.length],start=t(p),end=t(z);
    const marks=[p];
    for(const [n,y]of knots.slice(1,4).entries()){
      if((start<y)!==(end<y)){
        const hit=mix(p,z,(y-start)/(end-start));
        marks.push(hit);crossings[n].push(hit);
      }
    }
    marks.push(z);
    if(marks.length>2)marks.sort((x,y)=>(t(x)-t(y))*Math.sign(end-start));
    for(let n=1;n<marks.length;n++){
      const a=marks[n-1],b=marks[n],A=point(a),B=point(b),low=f.point(0,H)[1]-.028;
      if(Math.hypot(A[0]-B[0],A[2]-B[2])<.001)continue;
      if(A[1]>low+.06||B[1]>low+.06)c.b.quad([a[0],low,a[1]],[b[0],low,b[1]],B,A,paint(wall));
      beam(c.b,A,B,.126,.145,tone(tone0,.79));
    }
    const edge=all[i];
    if(Math.abs(end-start)>.39&&Math.min(start,end)<.45&&Math.max(start,end)>.55){
      const mid=edge.length*(.5-start)/(end-start);
      if(mid>1.1&&mid<edge.length-1.1)light(c,edge,mid,H+.49,1.26,1.2,2,i,putty,.022);
    }
    if(skylights&&edge.length>10.5&&Math.abs(start-end)<.04&&(start>.976||start<.024)){
      const count=Math.round(edge.length/6);
      for(let j=0;j<count;j++){
        const s=edge.length*(j+.5)/count;
        const pane=(x,y,offset)=>edge.point(x,H+y,-y*width/(3.45*rise)+offset);
        const plate=(w,y,h,d,k)=>c.b.quad(pane(s-w,y,d),pane(s+w,y,d),pane(s+w,h,d),pane(s-w,h,d),k);
        plate(.692,.61,2.14,.237,zinc);plate(.56,.74,2.01,.263,shadow);
        beam(c.b,pane(s,.73,.277),pane(s,2,.277),.053,.052,trim);
      }
    }
  }
  for(const pts of crossings){
    pts.sort((a,b)=>(a[0]-b[0])*v-(a[1]-b[1])*u);
    for(let j=1;j<pts.length;j+=2)beam(c.b,point(pts[j-1]),point(pts[j]),.119,.107,tone(tone0,1.16));
  }
}

function porch(c,f,x,y,shade){
  const A=f.point(x-1.47,y+2.47,.025),B=f.point(x,y+3.18,.025),D=f.point(x+1.47,y+2.47,.025);
  const E=f.point(x-1.47,y+2.47,1.59),F=f.point(x,y+3.18,1.59),G=f.point(x+1.47,y+2.47,1.59);
  c.b.quad(A,E,F,B,shade);c.b.quad(B,F,G,D,shade);c.b.face(E,F,G,wood);
  for(const P of [E,G])beam(c.b,P,F,.11,.124,trim);
  for(const s of [x-1.17,x+1.17]){
    const [a,h,z]=f.point(s,0,1.29);
    block(c.b,f,s-.072,s+.072,c.at(a,z)-h-.1,y+2.51,1.20,1.38,weather);
  }
}

export function cottage(c,r,s,key){
  const linked=lowriseYard(c,key);
  if(pairedHouses(c,r,s,key)||localBuilding(c,r,s,key)||localHouse(c,r,s,key,mansard))return;
  if(metalHouse(c,r,s,key))return;
  if(key==='231495867')s={...s,form:'wood',wall:'#5a5046',roof:'#796f65'};
  if(key==='422951511')s={...s,wall:'#d4e3e1',roof:'#6f7270'};
  // There is less than 20 cm between these three walls and the mapped
  // sidewalk. Side entries leave the footway clear for its full width.
  if(key==='232151335')s={...s,front:5};
  if(key==='232151336')s={...s,front:1};
  if(key==='232708902')s={...s,front:2};
  const {b}=c,k=Number(key)%6487;
  const allWood=s.form==='wood'||s.form==='cabin',cabin=s.form==='cabin',loft=s.form==='loft',duplex=s.form==='duplex';
  const F=s.floors,low=levels(c.at,r),y=low.base,storey=cabin?2.49:allWood?2.78:2.931;
  const H=storey*F+(cabin?.319:loft?.693:.516),finish=allWood||s.form==='modern'?'plaster':'brick';
  const all=solid(c,r,y,H,s.wall,finish,cabin?.254:.45,allWood?'#756754':'#888073');
  const ridge=all[s.ridge],roof=paint(s.roof),frame=paint(allWood?casing[k%6]:'#eeeae0');
  const across=r.map(([x,z])=>x*ridge.nx+z*ridge.nz),W=Math.max(...across)-Math.min(...across);
  const rise=clamp(W*(cabin?.281:allWood?.338:.245),1.21,3.09);
  if(loft)mansard(c,r,all,s.ridge,H,3.71,roof,weather);
  else if(s.form==='modern')flat(c,r,y,H,s.roof);
  else if(r.length===4){
    gable(c,r,y,H,rise,s.roof,allWood?s.wall:'#ac8a6d',s.ridge,s.form==='hip'?W*.374:0,.343);
    if(s.form!=='hip')for(const j of [(s.ridge+1)%4,(s.ridge+3)%4]){
      const f=all[j],u=f.length/2;
      if(f.length<2.1)continue;
      if(key==='421620163'){
        plane(b,f,u-.48,u+.48,H+.41,H+1.43,.048,weather);
        for(let k=-2;k<=2;k++)plane(b,f,u+k*.17-.077,u+k*.17+.077,H+.491,H+1.392,.063,tone(wood,.84+k*.05));
      }else light(c,f,u,H+.39,Math.min(1.02,W*.19),clamp(rise*.44,.46,1.13),2,k,frame,.031);
    }
  }else hippedRoof(b,c.polygon,r,y+H,rise,roof,'profiledGable',allWood?paint(s.wall):wood,[ridge.nx,ridge.nz]);
  if(!cabin&&ridge.length>6.1){
    const x=ridge.length*(k%2?.323:.641),depth=-W*.36;
    shaft(c,ridge,x,H+rise*.18,.581,rise*.82+(loft?1.56:.67),depth,k%2?'#aa7455':'#9d9388');
  }

  for(const [j,f]of all.entries()){
    const L=f.length,main=j===s.front;
    if(L<.61||s.blocked?.includes(j))continue;
    const stain=tone(s.wall,.68);
    if(key!=='421620163')eaves(c,f,H,cabin?.254:.45,allWood,main,k,s.wall);
    for(const a of [0,L-.126])block(b,f,a,a+.126,.462,H+.039,.012,.091,allWood?frame:stain);
    if(key==='231495867'&&main)c.detail(n=>{
      plane(n,f,.131,L-.131,.455,H-.189,.012,paint('#80947e'));
      for(let x=.164;x<L-.151;x+=.19)plane(n,f,x,x+.019,.463,H-.185,.033,stain);
    });
    else if(allWood||loft||s.form==='modern')c.detail(n=>{
      for(let t=.55;t<H;t+=allWood?.208:.293)plane(n,f,.06,L-.06,t,t+.019,.018,stain);
    });
    if(!allWood&&L>4)drain(c,f,.28,.14,H,pipe);
    const garage=main&&s.garage&&L>6.92,spaces=duplex&&L>14?2:1;
    const left=garage?4.12:.16,right=L-.16;
    const n=Math.max(1,Math.round((right-left)/(allWood?2.56:3.018))),space=(right-left)/n;
    const first=duplex?Math.floor(n*.2):garage?0:n<3?(k%2?0:n-1):k%2?1:n-2;
    if(garage){
      const [x,base,z]=f.point(2.18,0,.31);
      gate(c,f,2.18,clamp(c.at(x,z)-base,-.47,.33)+.037,3.13,2.37,k%2?'#825241':'#5d6658',false,k);
    }
    for(let z=0;z<F;z++){
      if(L<1.63)break;
      const entryHere=main&&z===0;
      const upper=garage&&z>0;
      const count=upper?Math.max(1,Math.round(L/3)):n;
      const w=upper?L/count:space;
      for(let i=0;i<count;i++){
        const x=upper?(i+.5)*w:left+(i+.5)*space;
        if(entryHere&&(i===first||(spaces===2&&i===n-1-first))){
          const floor=allWood?.397:.434;
          const peaked=!cabin&&(k%3===0||loft||allWood)&&F===1&&x>1.53&&L-x>1.53;
          entry(c,f,x,floor,1.01,1.972,doors[k%6],.01,!peaked);
          if(key!=='421620163')doorDetails(c,f,x,floor,allWood,k,doors[k%6],!peaked);
          if(peaked)porch(c,f,x,floor,roof);
          if(s.number&&L>3.19)plaque(c,f,x+(x<L-1.32?.91:-.91),2.153,.128,s.number,.573,.325);
          if(!linked&&!s.noPath&&L>2.8)pad(c,[[-.72,.21],[.72,.21],[.83,2.78],[-.83,2.78]].map(([a,d])=>xz(f.point(x+a,0,d))),'#ad9b83',.061);
          continue;
        }
        if(cabin&&!main&&j!==s.ridge && i%2!==0)continue;
        const ww=Math.min(w-.48,cabin?.93:allWood?1.086:1.456);
        if(ww<.54)continue;
        const h=allWood?1.185:1.39,top=storey*z+(cabin?.81:1.029);
        light(c,f,x,top,ww,h,allWood?2:ww>1.4?3:2,k+i+z,frame,.059,allWood||k%2===0);
        if(key!=='421620163')windowDetails(c,f,x,top,ww,h,allWood,main,k+i+z,k,frame);
        if(allWood)c.detail(n=>{
          for(const d of [-1,1]){
            const a=x+d*(ww*.5+.094);
            plane(n,f,a-.075,a+.075,top-.121,top+h+.167,.133,frame);
          }
          block(n,f,x-ww*.5-.212,x+ww*.5+.212,top+h+.101,top+h+.2,.064,.194,frame);
        });
      }
    }
  }
}

// Stand-alone substations, storage huts and workshop outbuildings.
export function service(c,r,s,key){
  lowriseYard(c,key);
  if(localBuilding(c,r,s,key))return;
  const k=Number(key)%771,sub=s.style==='sub',wood=s.style==='shed',H=wood?2.69:sub?4.42:3.53;
  const {base}=levels(c.at,r),all=solid(c,r,base,H,s.wall,wood?'plaster':'brick',.346);
  const side=all.reduce((i,f,j)=>f.length>all[i].length?j:i,0);
  if(r.length===4&&(wood||k%5===1))gable(c,r,base,H,wood?.73:1.01,s.roof,s.wall,side,0,.238);
  else flat(c,r,base,H,s.roof,pipe,.113);
  for(const [i,f]of all.entries()){
    const l=f.length,open=i===s.front;
    if(l<.52||s.blocked?.includes(i))continue;
    if(open){
      const n=Math.max(1,Math.round(l/(sub?4.08:5.7)));
      for(let j=0;j<n;j++){
        const u=(j+.5)*l/n;
        const [a,y,z]=f.point(u,0,.11),floor=c.at(a,z)-y+.035;
        if(l/n<1.54)continue;
        const tone=wood?'#655042':k%3===0?'#3c565e':sub?'#415d80':'#526854';
        const width=Math.min(l/n-.51,wood?1.515:sub?2.25:3.16),height=Math.min(wood?1.996:2.44,H-floor-.28);
        gate(c,f,u,floor,width,height,tone,false,1+k+j);
        utilityDoor(c,f,u,floor,width,height,wood,sub,k+j);
      }
    }else if(l>2.6){
      const n=Math.ceil(l/5.8);
      for(let j=0;j<n;j++){
        const x=l*(j+.5)/n;
        if(!wood&&!sub&&i!==(s.front+2)%r.length)light(c,f,x,1.39,1.162,.981,2,k+j,trim,.045);
        else{
          plane(c.b,f,x-.46,x+.46,H-1.054,H-.43,.043,shadow);
          c.detail(b=>{for(let t=.48;t<1.03;t+=.128)plane(b,f,x-.453,x+.453,H-t-.057,H-t,.063,pipe);});
        }
      }
    }
    if(wood)c.detail(b=>{for(let x=.17;x<l;x+=.274)plane(b,f,x-.012,x+.012,.39,H-.045,.019,tone(s.wall,.63));});
    else if(l>3.5)drain(c,f,.29,0,H);
  }
}

