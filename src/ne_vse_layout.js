import lot from './ne_vse_map.json';
import {axes, corners, clamp, fade} from './ne_vse_geometry.js';

// The compounds facing Dorozhnaya use period buildings in peak_colony.
// Both eras share the graded terraces beneath them.
const later=new Set([289938355,289938359,289938365,289938382,289938430,289938433,289938443,289938445]);
export const sites=lot.buildings.map(b=>({s:b,ring:b.ring||corners(b.box),later:later.has(b.id)}));
export const footprints=sites.filter(b=>!b.later).map(b=>b.ring);
export const modernFootprints=sites.filter(b=>b.later).map(b=>b.ring);
export const {trees,clearings}=lot;
export const mapRoads=[
  ...lot.streets.map(([,kind,w,name,,p])=>[kind,w,name,false,false,p.flat()]),
  ...lot.paths.filter(([w,,p])=>w>=1.3&&p.length>1).map(([w,,p])=>['path',w,'',false,false,p.flat()])
];
const place=(title,subtitle,x,z,heading,pitch,fov,aliases)=>({
  title,subtitle,x,z,heading,pitch,fov,aliases:'Всесвятская '+aliases,walk:true
});
export const places=[
  place('Всесвятская · клуб','Спорта, 2 · библиотека и почта',15145.6,-7019.5,49,5,51,'Дом быта почта 618232 Спорта 2 библиотека'),
  place('Всесвятская · школа-сад','70 лет Октября, 2А · школьный двор',15154,-6750.6,293,5,50,'начальная школа детский сад стадион 70 лет Октября 2а'),
  place('Всесвятская · улица Спорта','Двухэтажные дома на центральной улице',15241,-6641,340,4,68,'жилой квартал Спорта 9 10 11 12'),
  place('Всесвятская · Молодёжная','Цветные кровли, палисадники и огороды',14954.4,-6615.7,46,4,68,'Молодежная дома с участками'),
  place('Всесвятская · двор','Площадка между улицами Спорта и 70 лет Октября',15194.5,-6587.6,343,1,66,'двор детская площадка'),
  place('Всесвятская · Набережная','Дом у старой тропы к Школьной',15085,-7019.4,299,3,68,'Набережная 2 Школьная')
];

// Distances from the edge of a cut are measured on the oriented footprint,
// not on a square enclosing the whole block. Irregular factory halls keep
// their true outline even where a road or a neighbouring roof is very close.
function edgeDistance(x,z,ring){
  let d=Infinity,inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,c]=ring[j],[b,e]=ring[i], dx=b-a,dz=e-c;
    const u=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1));
    d=Math.min(d,(x-a-u*dx)**2+(z-c-u*dz)**2);
    if((z>c)!==(z>e)&&x<a+(z-c)*dx/dz)inside=!inside;
  }
  return inside?0:Math.sqrt(d);
}
function bounds(r,pad) {
  const xx=r.map(p=>p[0]),zz=r.map(p=>p[1]);
  return [Math.min(...xx)-pad,Math.min(...zz)-pad,Math.max(...xx)+pad,Math.max(...zz)+pad];
}
function terrace(box,level,pad,slope,spacing,ring=null,priority=0) {
  const {uv,l,w}=axes(box),r=ring||corners(box);
  return {
    bounds:bounds(r,pad+slope),spacing,
    gradeGround(x,z,y){
      const [s,t]=uv(x,z);
      const d=ring?edgeDistance(x,z,ring):Math.hypot(Math.max(0,Math.abs(s)-l/2),Math.max(0,Math.abs(t)-w/2));
      if(d>=pad+slope)return;
      const weight=fade((pad+slope-d)/slope);
      return {y:y+(level-y)*weight,distance:d+priority,weight};
    }
  };
}
export const sports=[15154.5,-6811.5,50,35,77.6];
export const court=[15185,-6621.6,52.8,15.4,79];
export const preschool=[15170,-6759,16,13,78];

// The rail decks in ne_rail have the following top marks. Carry the paths
// just under the decking and climb back down to the terrain at each end.
const gradeCrossing=(x,z,nx,nz,y,w)=>({x,z,nx,nz,y,w});
export const railDrive=gradeCrossing(15172.113,-7216.909,.827,-.562,238.842,2.35);
export const railWalk=gradeCrossing(14941.608,-7025.768,.915,.403,238.212,.74);
function crossingFall(x,z,c){
  const d=Math.abs((x-c.x)*c.nx+(z-c.z)*c.nz);
  return fade((12-d)/8.75);
}
export const deck=(c,lift)=>(x,z,ground)=>{
  const base=ground+lift;
  if(!c||Math.abs(x-c.x)>15||Math.abs(z-c.z)>15)return base;
  return base+(c.y-.030-base)*crossingFall(x,z,c);
};
function crossingCut(c){
  const v=c===railDrive?.135:.075;
  return {
    bounds:[c.x-16,c.z-16,c.x+16,c.z+16],spacing:1.55,
    gradeGround(x,z,y){
      const d=Math.abs((x-c.x)*c.nz-(z-c.z)*c.nx);
      const weight=crossingFall(x,z,c)*fade((c.w+6.4-d)/4.8);
      if(weight>0)return {distance:d<=c.w+.8?-.58:d-c.w-.85,weight,y:y+(c.y-.03-v-y)*weight};
    }
  };
}

function gradeStreet(list,at,w,p) {
  const sample=[];
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[a,c]=p[i],n=Math.ceil(Math.hypot(a-x,c-z)/9);
    for(let k=i===1?0:1;k<=n;k++){
      const u=x+(a-x)*k/n,v=z+(c-z)*k/n;
      sample.push([u,v,at(u,v)]);
    }
  }
  for(let i=0;i<sample.length;i++){
    const h=j=>sample[clamp(j,0,sample.length-1)][2];
    sample[i].push((h(i-2)+2*h(i-1)+5*h(i)+2*h(i+1)+h(i+2))/11);
  }
  for(let j=1;j<sample.length;j+=7) {
    const line=sample.slice(j-1,j+7),pad=w/2+.45;
    list.push({
      bounds:bounds(line,pad+5),spacing:4.8,
      gradeGround(x,z,y){
        let d=pad+5,height=y;
        for(let k=1;k<line.length;k++){
          const [a,b,,h0]=line[k-1],[c,e,,h1]=line[k],dx=c-a,dz=e-b;
          const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));
          const r=Math.hypot(a+dx*t-x,b+dz*t-z);
          if(r<d){d=r;height=h0+(h1-h0)*t;}
        }
        if(d>=pad+5)return;
        const weight=fade((pad+5-d)/5);
        return {distance:Math.max(.08,d-pad+.18),weight,y:y+(height-y)*weight};
      }
    });
  }
}
export function gradeBuilding(ground,b){
  const at=(x,z)=>ground.heightAt(x,z);
  const {box,kind,ring,id}=b;
  const [x,z]=box;
  const light=kind==='glass'||kind==='shed'||kind==='shelter';
  if(light){
    const levels=corners(box).map(p=>at(...p));
    if(Math.max(...levels)-Math.min(...levels)<.16)return;
  }
  // Rail entrances and the three additions to the long warehouse share
  // their levels with their adjoining elements.
  const adjacentTrack=id===684882449?242.04:kind==='shed'&&x===15276&&z===-6928?235.61:null;
  const main=adjacentTrack??(id===289938459?240.00:id===289938462?232.40:
    id===289938353?231.6:kind==='annex'&&z<-7000?at(15202.5,-7060.98):at(x,z));
  const house=['flat','low','twin','house','club','school','shop','office'].includes(kind);
  const large=kind==='hall'||kind==='yard'||kind==='power';
  const pad=kind==='school'?4.9:house||kind==='garage'?2.25:light?1.05:1.67;
  const spacing=house?1.8:large&&id!==289938462?3.3:2.24;
  const cut=terrace(box,main,pad,large?10:house?6.8:light?3.1:4.4,spacing,ring);
  if(kind!=='school')return cut;
  // Carry the three paved walks down the whole verge. If the school
  // terrace and road grade meet abruptly, the level loses 80 cm in 2 m.
  const {uv,xy,w}=axes(box),base=cut.gradeGround;
  cut.spacing=1.16;
  cut.gradeGround=(x,z,y)=>{
    const [u,v]=uv(x,z),d=-v-w/2;
    if(d<0||d>8.6||u< -21||u>15)return base(x,z,y);
    const t=clamp((d-2.16)/6.44),s=fade((u+21)/5)*fade((15-u)/5);
    const along=main+(at(...xy(u,-w/2-8.6))-main)*(.84*t+.16*fade(t));
    const prev=base(x,z,y)?.y??y;
    return {distance:-.04,weight:1,y:prev+(along-prev)*s};
  };
  return cut;
}
export function grades(ground){
  const at=(x,z)=>ground.heightAt(x,z);
  const list=[crossingCut(railDrive),crossingCut(railWalk)];
  list.push(terrace([15079.53,-7228.4,143.88,93.13,79.31],240,1.2,11,2.6,lot.traction,-.17));
  for(const b of lot.buildings){
    const site=gradeBuilding(ground,b);
    if(site)list.push(site);
  }
  for(const r of [sports,court,preschool])list.push(terrace(r,at(r[0],r[1]),1.1,5.6,2.25));
  for(const [id,kind,width,,,line] of lot.streets){
    if(id===289938471||!id||kind==='track'||kind==='path')continue;
    if(kind==='service'&&line.length<3)continue;
    gradeStreet(list,at,width,line);
  }
  return list;
}

