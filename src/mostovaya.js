import * as THREE from 'three';
import { beam } from './plant.js';
import { wallFrame, plane, block } from './architecture.js';

const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
const mix=THREE.MathUtils.lerp;
const west=591.76,east=1005.731,low=805.067;
const angle=-5.5*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
const lot=(u,v)=>[830+cos*u-sin*v,361+sin*u+cos*v];
const plan=[[-12.8,-6.1],[1.1,-6.1],[1.1,-15.8],[12.8,-15.8],[12.8,6.1],[-12.8,6.1]];
export const blueRoof=plan.map(([u,v])=>lot(u,v));
const floor=8.54;
function pad(x,z) {
  const u=(x-830)*cos+(z-361)*sin,v=(z-361)*cos-(x-830)*sin;
  const r=Math.min(Math.hypot(Math.max(0,Math.abs(u)-12.8),Math.max(0,Math.abs(v)-6.1)),
    Math.hypot(Math.max(0,Math.abs(u-6.95)-5.85),Math.max(0,Math.abs(v+10.95)-4.85)));
  return 1-smooth(2.1,7.8,r);
}
export function onBlueRoof(x,z){
  return x>809&&x<853&&z>337&&z<377&&pad(x,z)>.22;
}
// The embankment carries the main line, not the riverside industrial track.
// Anchor the valley curve on the existing longitudinal profile on either side.
function bed(x) {
  return 3.15+(x<low?4.188*(1-smooth(west,low,x)):2.551*smooth(low,east,x));
}

// Keep the elevation at the house walls, even where the bank is narrow.
function plotMargin(city) {
  const lots=city.buildings.filter(b=>['231448647','231284859','231284864','400868913','400868925'].includes(String(b[3]))).map(b=>{
    const ring=b[2][0],xs=ring.filter((_,k)=>!(k%2)),zs=ring.filter((_,k)=>k%2);
    return {ring,l:Math.min(...xs)-5,r:Math.max(...xs)+5,t:Math.min(...zs)-5,b:Math.max(...zs)+5};
  });
  return (x,z)=>{
    let reach=5;
    for(const lot of lots){
      if(x<lot.l||x>lot.r||z<lot.t||z>lot.b)continue;
      let inside=false;
      const p=lot.ring;
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
        const u=p[i]-p[j],v=p[i+1]-p[j+1],a=x-p[j],b=z-p[j+1];
        const t=Math.min(1,Math.max(0,(a*u+b*v)/(u*u+v*v||1)));
        reach=Math.min(reach,Math.hypot(a-t*u,b-t*v));
        if((p[i+1]>z)!==(p[j+1]>z)&&a<b*u/v)inside=!inside;
      }
      if(inside)return 0;
    }
    return smooth(1.6,4.6,reach);
  };
}

function abutment(x,z,y,south,floor) {
  const u=(x-803)/280.10,v=(z-390.3)/280.10;
  const q=Math.abs(275.6*u-50*v);
  if(q>36)return y;
  const s=south?280.10-50*u-275.6*v:50*u+275.6*v;
  if(s<-.65||s>80)return y;
  const top=south?8.29:10.134;
  // The lidar/DEM crest under the approach is the bridge itself. Cut it
  // down to the bank, retaining the ground *behind* the masonry only.
  const wing=top-.46-(south?5.96:7.04)*Math.max(0,(s-1.12)/4.58);
  const face=mix(1-smooth(.15,2.1,s),THREE.MathUtils.clamp((wing-floor)/(top-floor),0,1),smooth(2.4,3.55,q));
  const bank=floor-smooth(17,55,s)*(floor+.28);
  const target=mix(bank,top,face);
  const fade=(1-smooth(12,36,q))*smooth(-.65,.35,s)*(1-smooth(57,80,s));
  return mix(y,Math.min(y,target),fade);
}

export function mostovayaCut(city,patches,decode) {
  const line=city.transport?.tracks.find(t=>t.way==='1030064260');
  if(!line)return;
  const profile=line.profile;
  const margin=plotMargin(city);
  for(let i=0;i<profile.length;i+=3){
    const x=profile[i];
    if(x>west&&x<east)profile[i+1]=bed(x);
  }
  const position=x=>{
    let i=0,j=profile.length/3-1;
    while(j-i>1){
      const k=(i+j)>>1;
      if(profile[3*k]>x)i=k;else j=k;
    }
    const t=(x-profile[i*3])/(profile[j*3]-profile[i*3]);
    return [mix(profile[i*3+2],profile[j*3+2],t),mix(profile[i*3+1],profile[j*3+1],t)];
  };
  for(const pass of city.transport.crossings) {
    const [x,,z]=pass.at;
    if(x<west||x>east)continue;
    const [zc,h]=position(x);
    if(Math.abs(z-zc)<.5)pass.at[1]=h+.30;
  }
  // Leave the neighbouring foot crossing on its own 3 m sampling grid.
  // The first three 18 m cells end before the western tie-in of this cut.
  const tile=patches.find(p=>p.id==='transport-564-534');
  if(tile&&tile.step===3&&tile.size[0]===37){
    const [left,top,right,bottom]=tile.cells,[n,m]=tile.size;
    const rgb=tile.colors??decode(tile.color),h=tile.heights;
    for(const [a,b] of [[0,18],[18,36]]){
      const w=b-a+1,heights=new Float32Array(w*m),colors=new Uint8Array(w*m*3);
      for(let k=0;k<m;k++){
        const from=n*k+a;
        heights.set(h.subarray(from,from+w),k*w);
        colors.set(rgb.subarray(3*from,3*(from+w)),3*k*w);
      }
      const part={...tile,id:a?tile.id+'-river':'bank-footpath',cells:[left+a/6,top,right-(36-b)/6,bottom],
        min:[tile.min[0]+3*a,tile.min[1]],size:[w,m],heights,colors};
      if(a)patches.push(part);
      else patches[patches.indexOf(tile)]=part;
    }
  }
  for(const patch of patches) {
    const [ox,oz]=patch.min,[n,m]=patch.size,step=patch.step;
    const south=oz>=515 && oz<674 && ox>=734 && ox<925;
    if(!patch.id?.startsWith('transport-')||(!south&&(ox>east||ox+(n-1)*step<west||oz>465||oz+(m-1)*step<333)))continue;
    // Subdivide the native triangles, including the colour grid. Outside the
    // right of way this is an exact refinement (same diagonal and normals).
    const w=(n-1)*step+1,d=(m-1)*step+1;
    const h=new Float32Array(w*d),colors=new Uint8Array(w*d*3),rgb=patch.colors??decode(patch.color);
    for(let i=0;i<w;i++){
      const x=ox+i,ix=Math.min(n-2,Math.floor(i/step)),u=i/step-ix;
      const [centre,level]=position(x);
      for(let j=0;j<d;j++){
        const z=oz+j,iz=Math.min(m-2,Math.floor(j/step)),v=j/step-iz;
        const k=j*w+i,first=iz*n+ix,t=u+v<=1,corner=first+(t?0:n+1);
        const a=t?1-u-v:u+v-1,b=t?u:1-v,c=t?v:1-u;
        const sample=(data,stride=1,ch=0)=>data[corner*stride+ch]*a+data[(first+1)*stride+ch]*b+data[(first+n)*stride+ch]*c;
        const original=sample(patch.heights)*.01;
        let y=original;
        let ballast=0;
        if(south){
          // Beregovaya passes below the last span on the other bank.
          const axis=654.9+(831.3-x)*(x<831.3?8.9/47.5:10.3/90.2);
          const r=(z-axis)*.988,inner=Math.abs(x-851);
          const fill=smooth(768,807,x)*(1-smooth(881,920,x));
          const limit=r>0?mix(12.1,18,smooth(5,26,inner)):35;
          const strength=fill*(1-smooth(5.25,limit,Math.abs(r)));
          const grade=2.65+.00028*(x-850.6)**2-.009*Math.abs(r);
          y=mix(y,grade,strength);
          y=abutment(x,z,y,true,grade);
        }else if(x>=west&&x<=east){
          const side=(z-centre)*.975,r=Math.abs(side);
          const start=smooth(west,west+18,x)*(1-smooth(east-17,east,x));
          // Taper before adjacent house plots. Preserve a broad, low shelf
          // on the river side and the raised approach behind the north seat.
          const span=1-smooth(5,18,Math.abs(x-803));
          const street=smooth(711,781,x)*(1-smooth(908,949,x));
          const edge=mix(10,30,street);
          const grade=side<0?mix(edge,9.7,span):Math.min(36,414.9-centre+Math.max(0,847.35-x)*1.9);
          const reach=Math.max(7,grade);
          const amount=(1-smooth(3.65,reach,r))*start;
          const shelf=level-.002-Math.min(.16,Math.max(0,r-2.75)*.043);
          y=mix(y,shelf,amount);
          y=abutment(x,z,y,false,shelf);
          if(x>809&&x<853&&z>335&&z<379)y=mix(y,floor,pad(x,z));
          ballast=start*(1-smooth(2.15,3.8,r));
        }
        h[k]=mix(original,y,margin(x,z))*100;
        for(let ch=0;ch<3;ch++)colors[3*k+ch]=Math.round(mix(sample(rgb,3,ch),[136,127,109][ch],ballast));
      }
    }
    Object.assign(patch,{heights:h,colors,step:1,size:[w,d]});
  }
}

const C=t=>new THREE.Color(t);
const stone=['#9b9991','#797d77','#87867b','#a5a293','#8e8d85'].map(C);
const cap=C('#c9c5b9'),steel=C('#68655b'),white=C('#eee9dd'),joint=C('#766d60');
export function riverSeat(batch,axis,north) {
  const sign=north?1:-1,start=north?0:axis.length;
  const p=(u,v,h)=>axis.point(start+sign*u,v,h);
  // Abutment, masonry courses and skew wing walls behind the two
  // separate transport corridors. The ends of the tracks stay on top.
  const drop=north?7.04:5.96,front=2.76;
  const line=(u,a,b,y,w,h,c)=>beam(batch,p(u,a,y),p(u,b,y),w,h,c);
  line(.69,-3.77,3.77,-(drop+1.22)*.5,4.12,drop-1.22,stone[1]);
  line(.79,-4.02,4.02,-1.04,4.42,.56,cap);
  for(let j=0;j<12;j++){
    const y=-1.35-j*.50;
    for(let k=0;k<7;k++){
      const a=Math.max(-3.76,-3.77+1.29*k-(j%2)*.63);
      const b=Math.min(3.76,-3.77+1.29*(k+1)-(j%2)*.63);
      if(b>a+.07)line(front,a+.014,b-.014,y-.25,.07,.476,stone[(j+2*k)%5]);
    }
  }
  for(const side of [-1,1]){
    const q=side*3.74;
    for(let k=0;k<6;k++) {
      const u=k/6,v=(k+1)/6;
      const pt=(t,s)=>p(1.4+t*4.55+s*.14,q+side*(s*7.9+t*.63),-.32-t*drop-s*.41);
      batch.quad(pt(u,0),pt(v,0),pt(v,1),pt(u,1),stone[(k+1)%3]);
      beam(batch,pt(u,0),pt(u,1),.055,.045,joint);
      if(!k)beam(batch,pt(0,0),pt(0,1),.29,.26,cap);
    }
    for(const k of [0,1])beam(batch,p(1.4+.14*k,q+side*7.9*k,-.27-k*.41),
      p(5.95+.14*k,q+side*(7.9*k+.63),-.32-drop-k*.41),.19,.2,cap);
    for(let k=0;k<=4;k++){
      const t=side*(3.89+k*1.84),y=-.32-k*.09;
      beam(batch,p(1,t,y-.24),p(1,t,y+.91),.085,.089,white);
      if(k)for(const h of [.42,.92])beam(batch,p(1,t-side*1.84,y+h+.09),p(1,t,y+h),.083,.079,white);
    }
    beam(batch,p(1.25,side*2.6,-.9),p(2.72,side*2.6,-.9),.47,.3,steel);
  }
}

// The pedestrian deck has a two-sided transverse grade. Stop its terrain
// blend at the edge of the ballast rather than burying the sleepers.
export const shoreCrossing={
  bounds:[857,386,873,395],
  gradeGround(x,z,y){
    if(x<857||x>873)return;
    const centre=390.311-(x-865.124)*.2024;
    const q=Math.abs(z-centre);
    const weight=(1-smooth(1.75,3.45,q))*(1-smooth(5.6,7.8,Math.abs(x-865)));
    return {distance:-weight,weight,y:mix(y,bed(x),weight)};
  }
};

// In low flight, stay on the same level through the two shore spans.
// High flights and landings from above retain the normal upper deck.
export function riverFlightFloor(x,z,y){
  if(x<790||x>865||z<391||z>665)return;
  const s=((x-803)*50+(z-390.3)*275.6)/280.1;
  if((s>4.5&&s<40||s>240&&s<275.4)&&y<9.36-s*.00658)return -Infinity;
}

function windowPane(batch,f,u,sill,w,height,trim) {
  const a=u-w/2,b=u+w/2;
  block(batch,f,a-.1,b+.1,sill-.08,sill+height+.1,-.02,.056,trim);
  plane(batch,f,a,b,sill,sill+height,.069,C('#40535b'));
  for(const k of [1,2])plane(batch,f,a+k*w/3-.034,a+k*w/3+.034,sill,sill+height,.083,trim);
  plane(batch,f,a,b,sill+height*.68,sill+height*.68+.062,.087,trim);
  block(batch,f,a-.14,b+.14,sill-.11,sill-.04,0,.17,white);
}

export function riversideBrick(batch,ring,grade) {
  const walls=ring.map((a,i)=>wallFrame(a,ring[(i+1)%4],grade));
  const f=walls[0],L=f.length,d=walls[1].length,brick=C('#c8b899'),red=C('#a55238');
  block(batch,f,0,L,-1.1,.49,-d,0,white);
  block(batch,f,0,L,.47,5.49,-d,0,brick);
  block(batch,f,-.13,L+.13,5.49,5.64,-d-.13,.13,steel);
  for(const [i,w] of walls.entries()){
    const count=Math.round(w.length/3.1),s=w.length/count;
    block(batch,w,0,w.length,3.58,3.7,.01,.13,stone[2]);
    for(const high of [4,5.14])plane(batch,w,0,w.length,high,high+.115,.022,red);
    for(let k=0;k<count;k++){
      const a=k*s,b=a+s*.5;
      // Brick meander below the parapet on the Chelyuskintsev side.
      plane(batch,w,a,a+s*.76,4.75,4.9,.024,red);
      plane(batch,w,a+s*.68,a+s*.76,4.46,4.9,.026,red);
      plane(batch,w,a+s*.26,a+s,4.34,4.49,.024,red);
      plane(batch,w,a+s*.26,a+s*.33,4.34,4.69,.026,red);
      if(i===2&&k===Math.floor(count/2)){
        block(batch,w,b-1.25,b+1.25,.08,3.34,.01,.1,C('#553933'));
        block(batch,w,b-.041,b+.041,.1,3.34,.09,.16,steel);
        block(batch,w,b-1.51,b+1.51,3.34,3.52,.02,1.02,stone[2]);
      }else if((i===2&&k>1&&k<count-1)||(i===0&&k%2))windowPane(batch,w,b,1.6,1.68,1.07,steel);
    }
    for(let k=0;k<4;k++)plane(batch,w,.01,w.length-.01,3.87+k*.38,3.89+k*.38,.036,stone[0]);
  }
  for(let k=0;k<2;k++)beam(batch,f.point(1.3+k*.46,.26,.13),f.point(1.3+k*.46,6,.13),.054,.06,steel);
  for(let k=0;k<19;k++)beam(batch,f.point(1.3,.3+k*.31,.13),f.point(1.76,.3+k*.31,.13),.042,.046,steel);
}

export function riverHouse(batch,collision,at) {
  collision.insert([blueRoof]);
  const pale=C('#e9e6dd'),blue=C('#375683'),iron=C('#3a6e7e');
  const walls=blueRoof.map((a,i)=>wallFrame(a,blueRoof[(i+1)%blueRoof.length],floor));
  for(const [i,f] of walls.entries()){
    plane(batch,f,0,f.length,-.33,.36,0,stone[2]);
    plane(batch,f,0,f.length,.35,3.95,0,pale);
    const count=[2,1,2,3,4,1][i];
    for(let k=0;k<count;k++){
      const u=f.length*(k+.5)/count;
      if(i===3&&k===1){
        block(batch,f,u-.64,u+.64,.04,2.59,.02,.08,blue);
        plane(batch,f,u-.48,u+.48,1.29,2.42,.09,steel);
        block(batch,f,u-.92,u+.92,-.055,.13,.01,.74,stone[2]);
      }else windowPane(batch,f,u,1.41,i===3?2.08:1.65,1.32,white);
    }
    for(const x of [.11,f.length-.11])block(batch,f,x-.073,x+.073,.4,3.93,-.025,.09,cap);
  }
  const p=(u,v,h)=>{const [x,z]=lot(u,v);return [x,floor+h,z];};
  for(const [i,ridge] of [[0,(u,v,h)=>p(u,v,h)],[1,(u,v,h)=>p(6.95+v,-u,h)]]){
    const l=i?0:-13.35,r=i?16.39:13.35,half=i?6.32:6.59;
    for(const side of [-1,1]){
      const q=half*side;
      batch.quad(ridge(l,0,6.68),ridge(r,0,6.68),ridge(r,q,3.74),ridge(l,q,3.74),blue);
      beam(batch,ridge(l,q,3.68),ridge(r,q,3.68),.17,.16,white);
      for(let u=l+.22;u<r;u+=.68)beam(batch,ridge(u,0,6.683),ridge(u,q,3.756),.046,.038,C('#466691'));
    }
    for(const u of i?[15.8]:[-12.8,12.8]){
      batch.face(ridge(u,-half+.48,3.91),ridge(u,half-.48,3.91),ridge(u,0,6.65),pale);
      for(const q of [-half,half])beam(batch,ridge(u+Math.sign(u)*.56,0,6.6),ridge(u+Math.sign(u)*.56,q,3.68),.157,.18,white);
      for(let j=0;j<5;j++){
        const h=4.84+j*.1;
        beam(batch,ridge(u+Math.sign(u)*.04,-.36,h),ridge(u+Math.sign(u)*.04,.36,h),.068,.063,cap);
      }
    }
  }
  const apron=(x,z,h)=>[x,at(x,z)+h,z];
  for(let x=843;x<861;x++){
    for(let z=356;z<360;z++)batch.quad(apron(x,z,.057),apron(x+1,z,.057),apron(x+1,z+1,.057),apron(x,z+1,.057),stone[4]);
  }
  for(const z of [355.9,360.1])beam(batch,apron(849,z,-.08),apron(849,z,2.37),.13,.13,iron);
  for(let j=0;j<2;j++){
    const a=355.9+j*2.1,b=a+2.1;
    for(const h of [.3,1.04,2.05])beam(batch,apron(849,a,h),apron(849,b,h),.066,.071,iron);
    for(let u=a;u<a+2.1;u+=.22)beam(batch,apron(849,u,.36),apron(849,u,2.05),.035,.043,iron);
    batch.quad(apron(849,a,.24),apron(849,b,.24),apron(849,b,1),apron(849,a,1),iron);
  }
  collision.insert([[[848.91,355.9],[849.1,355.9],[849.1,360.1],[848.91,360.1]]]);
}
