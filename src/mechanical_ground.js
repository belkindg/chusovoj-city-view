// Улица Механическая. Входные координаты в метрах от угла Ленина,
// поперечное смещение положительно в сторону депо.
import { crossingRoadProfile } from './earthworks.js';

export function frameAt(x,z,a,b){
  const l=Math.hypot(a,b),u=a/l,v=b/l;
  const f=(s,t=0)=>[x+u*s-v*t,z+v*s+u*t];
  f.inv=(X,Z)=>[(X-x)*u+(Z-z)*v,(Z-z)*u-(X-x)*v];
  return f;
}
export const depotAxis=frameAt(1061.5,-303.3,82.8,-94.5);
export const worksAxis=frameAt(632.9,71.9,428.6,-375.2);
// The zero of this local frame is the centre of the recessed facade.
// The positive transverse axis points down the bank to Матросова.
export const hallAxis=frameAt(1165.5344,-417.5114,7.2656,5.3114);
const bound=t=>Math.max(0,Math.min(1,t));
function blend(t){t=bound(t);return t*t*(3-2*t);}
function lerp(a,b,t){return a+(b-a)*t;}
export const hallTop=25.46, bottomStep=20.50;
export function ledge(u){
  // Distance from the cornice line to the toe of the retaining wall.
  const stops=[[-74,5],[-59,9.9],[-44,14.02],[-32,16.94],[-25,18.12],
    [-13,18.12],[0,20.8],[14,21.1],[22,20.3],[31,17.7],[39,14.88],
    [47,11.66],[51,9.55],[56,5.6],[61,1.6],[68,-2.5]];
  for(let i=1;i<stops.length;i++)if(u<stops[i][0]){
    const [a,x]=stops[i-1],[b,y]=stops[i];
    return lerp(x,y,bound((u-a)/(b-a)));
  }
  return -2.5;
}

// The rails determine the height of each of the four decks. A bus can
// traverse the junction without tugging the approach slabs through the
// entire kerb return on Lenina. The foot deck runs on the Frunze side.
export function mechanicalCrossings(profiles){
  const near=r=>r.crossings.some(({at:[x,,z]})=>Math.hypot(x-1116.3,z+365.9)<10);
  const main=profiles.find(r=>r.kind==='asphalt' && near(r));
  if(!main)return profiles;
  const stops=main.crossings.filter(({at:[x,,z]})=>{
    const [s,q]=depotAxis.inv(x,z);
    return Math.abs(q)<.3&&s>51&&s<98;
  });
  if(stops.length!==4)return profiles;
  const rebased=(walk)=>{
    const q=walk?-5.85:0, width=walk?1.89:7.41, lift=walk ? .126 : .064;
    const points=[depotAxis(36,q),depotAxis(108,q)];
    const ends=(x,z)=>depotAxis.inv(x,z)[0]<66 ? 15.872 : 18.64;
    const crossings=stops.map(stop=>{
      const {at,rail,alongGrade=0}=stop;
      const [,v]=depotAxis.inv(at[0],at[2]),[,dy]=depotAxis.inv(1061.5+rail[0],-303.3+rail[1]);
      const off=(q-v)/dy;
      return {...stop,at:[at[0]+rail[0]*off,at[1]+off*alongGrade,at[2]+rail[1]*off],
        span:7,width,motor:!walk,sign:false,barrier:false,light:false};
    });
    const result=crossingRoadProfile({id:walk?'mechanical-foot':main.id,
      kind:walk?'path':'asphalt',width,points,crossings,lift},ends);
    return result;
  };
  return [...profiles.filter(r=>!near(r)),rebased(false),rebased(true)];
}

// Keep the original 18-m grid and cell extents. Only the small set of
// coarse insets touched by the two junctions needs a finer height field.
export function streetInset(p,gridHeight,decode){
  const [x,z]=p.min,[w,h]=p.size,s=p.step;
  if(s<1.1 || x>1246 || z> -237 || x+(w-1)*s<986 || z+(h-1)*s< -489)return p;
  const u=Math.ceil(s/(z< -341 && x+(w-1)*s>1100 ? .78 : 1.45));
  const a=(w-1)*u+1,b=(h-1)*u+1,heights=new Float32Array(a*b);
  const c=p.colors??(p.color ? decode(p.color):null);
  const colors=c?new Uint8Array(a*b*3):undefined;
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){
    const k=i+j*a;
    heights[k]=gridHeight(p.heights,w,h,0,0,u,1,i,j);
    if(!colors)continue;
    const l=Math.min(w-2,Math.floor(i/u)),t=Math.min(h-2,Math.floor(j/u));
    for(let m=0;m<3;m++){
      const o=3*(t*w+l)+m,r=i/u-l;
      colors[3*k+m]=Math.round(lerp(lerp(c[o],c[o+3],r),lerp(c[o+3*w],c[o+3*w+3],r),j/u-t));
    }
  }
  return {...p,step:s/u,size:[a,b],heights,colors};
}


// A small landing outside each shop, a constant level under the arts
// centre, and independent slopes down to both carriageways.
// Extend the two final deck sections over the shoulders as well. The main
// approach, sidewalk and grass mesh share the same invert at each joint.
export function crossingEnds(profiles){
  const foot=profiles.find(r=>r.id==='mechanical-foot');
  if(!foot)return [];
  const main=profiles.find(r=>r.sections.some(a=>a.stops.some(t=>t.key===foot.sections[0].stops[0].key))&&r!==foot);
  if(!main)return [];
  return [36,108].map((pos,i)=>{
    const [a,b]=depotAxis(pos);
    return {bounds:[a-24,b-24,a+24,b+24],spacing:.86,
      gradeGround(x,z,natural){
        const [s,q]=depotAxis.inv(x,z),run=(pos-s)*(i?1:-1);
        if(q< -11||q>9||run>16||run< -7)return;
        const weight=blend(Math.min((16-run)/4,(run+7)/4,(q+11)/3.5,(9-q)/3.66));
        if(!weight)return;
        const t=Math.max(0,run);
        const deck=main.sections[0].pointAt(i?72-t:t,0)[1];
        const path=foot.sections[0].pointAt(i?72-t:t,0)[1];
        const base=lerp(deck-.064,path-.126,blend((-q-3.74)/1.03));
        const h=base+Math.min(0,run)*(i?-.049:.072)-blend(t/5)*.127;
        return {weight,distance:-.66*weight,y:lerp(natural,h,weight)};
      }};
  });
}
export const terraceGrades=[{
  bounds:[649,-46,704,50],spacing:.956,
  gradeGround(x,z,natural){
    const [u,v]=worksAxis.inv(x,z);
    const weight=blend(Math.min((u-50)/7,(88.52-u)/3.41,(v+31)/7.06,(-v-2)/6.34));
    if(!weight)return;
    return {distance:-.44,weight,y:lerp(natural,9.228+.0117*(u-69)-.003*(v+10),weight)};
  }
},{
  bounds:[1090,-375,1146,-327],spacing:.87,
  gradeGround(x,z,natural){
    const [s,q]=depotAxis.inv(x,z);
    if(s<=65||s>=82||q<=4.75||q>=20)return;
    const weight=blend(Math.min((s-65)/6,(82-s)/3.25,(q-4.75)/2.8,(20-q)/4.25));
    if(weight>0)return {distance:-.21,weight,y:lerp(natural,17.60+.026*(s-75)-.012*(q-8),weight)};
  }
},{
  bounds:[978,-388,1120,-224],spacing:.88,
  gradeGround(x,z,natural){
    const [s,q]=depotAxis.inv(x,z);
    if(s< -63||s>44||q< -108||q>59)return;
    const cross=q-.024*Math.min(0,s);
    const length=blend(Math.min((s+63)/15,(44-s)/8));
    const along=13.13+.0713*s;
    let w=blend((12.7-Math.abs(cross))/5.2);
    let h=natural;
    let active=w;
    if(q<0){
      // Lenina rolls into the larger turnout, then levels at the car park.
      const d=s-.071*q,k=blend((28-Math.abs(d))/17)*blend((q+103)/26);
      const ramp=12.98+.044*Math.max(q,-34)+.027*Math.max(0,-q-34);
      h=lerp(h,ramp+.018*d,k);
      active=Math.max(active,k);
      // Hardstanding by the clinic. Keep water flowing away from the door.
      if(s>1&&q< -23){
        const pad=blend(Math.min((s-1)/10,(41-s)/9,(-q-23)/9,(q+82)/13));
        h=lerp(h,12.22+.021*(-45-q)+.008*(s-12),pad);
        active=Math.max(active,pad);
      }
      // Bring the two-storey building and its apron onto one terrace.
      // A hard stop at the OSM outline left triangular ridges in the grass.
      if(q< -57.5&&s<35){
        const u=-.246*(s-11.94)-.9693*(q+64.59);
        const v=.9693*(s-11.94)-.246*(q+64.59);
        const pad=blend(Math.min((u+6.48)/4.46,(30.79-u)/4.83,(v+7.04)/4.97,(22.83-v)/6.34));
        if(pad>0){
          const target=12.863+.011*u+.0033*v;
          h=lerp(h,target,pad);
          active=Math.max(active,pad);
        }
      }
      // Bend on the outside of the ramp. The sidewalk and the shoulder
      // follow the arc instead of falling across the embankment at s=20.
      if(s>0 && q< -4 && q> -40){
        const offset=Math.hypot(s-31,q+33)-26.9;
        const arch=blend((7.1-Math.abs(offset))/3.1)*blend((q+40)/7)*blend(s/5);
        const angle=Math.atan2(q+33,31-s);
        const path=11.72+3.87*bound((angle+.13)/1.8)+.018*offset;
        h=lerp(h,path,arch);
        w*=1-arch*blend((-q-5.3)/3.75);
        active=Math.max(active,arch);
        const landing=blend(Math.min((5.92-Math.abs(q+25.5))/3.46,(s-5.24)/2.98,(20-s)/4.8));
        const stair=12.72-.81*bound((s-8.77)/1.95);
        h=lerp(h,stair,landing);
        active=Math.max(active,landing);
      }
    }else if(s> -42){
      // The lower yard behind the concrete wall is on the depot level.
      const pad=blend(Math.min((s+42)/9,(29-s)/12,(q-7)/8,(58-q)/9));
      h=lerp(h,10.50+.023*Math.max(s+9,0),pad);
      active=Math.max(active,pad);
    }
    if(!active||!length)return;
    const y=lerp(h,along,w);
    return {distance:.2,weight:length*active,y:lerp(natural,y,length)};
  }
},{
  bounds:[1063,-526,1260,-325],spacing:.92,
  gradeGround(x,z,natural){
    const [u,t]=hallAxis.inv(x,z);
    if(u< -79||u>78||t< -66||t>75)return;
    const [s,q]=depotAxis.inv(x,z);
    // Street and the two sides of the railway forecourt.
    let h=natural,active=0;
    if(s>100&&s<143&&q> -63&&q<53){
      const w=blend(Math.min((s-101)/7,(143-s)/9,(q+63)/18,(53-q)/19));
      if(w>0){
        const road=19.46+Math.min(0,s-124)*.049+Math.max(0,s-124)*.018;
        const y=road-Math.min(0,q)*.049-Math.min(20,Math.max(0,q))*.039;
        h=lerp(h,y,w);
        active=w;
      }
      const yard=blend(Math.min((s-97)/6,(123.3-s)/2,(-q-14.3)/5.5,(q+70)/11));
      if(yard>0){
        h=lerp(h,21.06+.023*Math.max(-q-21,0),yard);
        active=Math.max(yard,active);
      }
    }
    const toe=ledge(u);
    const edge=blend(Math.min((u+73)/24,(66-u)/14,(t+62)/18,(toe+2.2-t)/2.9));
    if(edge>0){
      const high=hallTop-.143;
      const low=20.365-.025*(u+19)-.23*blend((u+11)/16);
      const fall=bound((t-7.65)/Math.max(1.25,toe-7.65));
      let y=lerp(high,low+.23,fall);
      if(t<7.65)y=high;
      // The brick stair cheeks retain the grass bank. Recess the mesh
      // under the treads so no triangle can cut through the last riser.
      const dist=Math.abs(u+19);
      if(dist<8.1){
        const foot=blend((8.1-dist)/1.15)*blend((t-5.7)/1.62);
        const a=bound((t-7)/7),b=bound((dist-1.75)/4.95);
        const cut=hallTop-.42-2.56*a-2.47*blend((t-11.25)/3.1)*b;
        y=lerp(y,Math.min(y,cut),foot);
      }
      // Short terrace and return steps at the Matrosova end.
      if(u>47.6&&t> -11){
        const flank=blend((u-47.6)/7)*blend((t+11)/8);
        y=lerp(y,Math.min(y,19.02+(54-u)*.055),flank);
      }
      h=lerp(h,y,edge);
      active=Math.max(active,edge);
    }
    const threshold=blend(Math.min((u+29)/2,(-9-u)/2,(t-16.9)/1.27,(22.1-t)/2.31));
    if(threshold){
      h=lerp(h,bottomStep-.135,threshold);
      active=Math.max(active,threshold);
    }
    if(active)return {distance:.16,weight:active,y:h};
  }
}];

