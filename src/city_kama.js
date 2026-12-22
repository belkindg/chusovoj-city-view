// КамГЭС. Google street panoramas (July 2013), Vantor WV03 (6 June 2021),
// Google and Yandex roof surveys. Unseen walls and parked stock are indicative.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {drapePolygon} from './works.js';
import {atHeight,drain,entry,flat,light,metal,mix,paint,shadow,solid,surface,tone,trim,xz} from './newtown_forms.js';
import {lean,doors} from './old_rail_forms.js';
import {at,bay,pitched,point,rectangle,rel,ribs} from './fox_base_forms.js';
import {motor,works,pasture,ruin,office,millDrive,sideTrack,retain,terraces,driveEnds} from './city_kama_ground.js';
import {haulRoad,gravelQuad} from './city_kama_road.js';
import workshops from './works.json';

const depotId='232834131',millId='232834154',slabId='232975339',farmId='232975342';
const checkpointId='231491353',hutId='231491355',bayId='231491356';
export const cityKamaIds=new Set([depotId,millId,slabId,farmId,checkpointId,hutId,bayId]);
export const cityKamaOpen=new Set([slabId]);
export function cityKamaExtras(cellAt){
  haulRoad(cellAt);
  serviceYard(cellAt(2350,1741));
  track(cellAt(2950,1996),[[2902.4,1983.65],[2920.1,1987.85],[2943.8,1993.49],
    [2966.5,1998.3],[2989,2003.7],[2998.6,2006]],[2.73,2.52,2.34,2.32,2.66,3.45],
    '#bdb19c','#ada18c');
}
export function cityKamaGround(city,heights,patches){terraces(patches);}
export function cityKamaKeepTree(x,z){return retain(x,z);}

export function cityKamaPrepare(data){
  driveEnds(data);
  // August 2025, looking along the fence from both ends of the workshop.
  // The spruce is between the birch at the office and the truck doors.
  for(const [u,v,h,k,b] of [[30.3,-.71,12.4,2,2],[52.44,-.85,13.3,1,4],
    [51.6,-.61,1.32,6,3],[54.3,-.68,1.34,6,1],[63.5,-.56,.91,6,3],
    [66.8,-.58,1.14,6,4],[81.7,-.82,8.9,2,1],[84.6,-.76,5.4,0,3],
    [94.3,-.65,1.19,6,4],[95.2,-.77,1.6,6,2],[97.5,-.64,2.1,6,1]]){
    data.trees.push([...office.at(u,v),h,k,b]);
  }
  data.trees.push([2302.6,1710.5,10.4,2,1],[2301.5,1711.1,1.81,6,4],[2298.8,1711.9,1.3,6,3]);
  // The cleared site is behind a belt of trees on the inside of the bend.
  // The original vegetation pass left this whole stretch of scrub empty.
  for(let i=0;i<37;i++){
    const x=2930+((17*i)%19),z=2118+((i*23)%56);
    data.trees.push([x,z,4.7+(i*7%11)*.66,i%4===0?1:2,i%6]);
  }
  for(let i=0;i<24;i++){
    const p=ruin.at(i%2===0?17.9+i%5:-6-i%7,(i*5.61)%41-3);
    if(p[0]<2903&&p[1]<2151)continue;
    data.trees.push([...p,1.34+(i%5)*.41,6,i%6]);
  }
  for(const [x,z,h,k]of [[2901,1817,11.8,1],[2898,1814,6.1,2],[2899,1818,2.7,6],
    [2898.1,1816.3,14.6,1],[2899.7,1816.4,5.7,5],[2905.5,1821.6,6.4,2],
    [2907.9,1822.4,1.65,6],[2917,1788,6.8,2],[2919,1790.2,3.4,5],
    [2873,1802,6.8,2],[2903,1822,2.1,6],[2906,1819,1.6,6],[2904,1823,4.61,2],
    [2920,1774,10,1],[2916,1775,7.6,2],[2919,1778,4.9,2],[2922,1783,12,1],
    [2901,2118,6.2,2],[2908,2122,8.4,2],[2917,2119,7.85,1],[2930,2178,7,2],
    [2890,2164,5.5,2],[2896,2175,9,1],[2899,2170,6.5,2],[2914,2173,11,1],[2908,2171,8.4,2],[2891,2120,8,2],
    [2878,2112,6,2],[2884,2136,5.9,0],[2886,2142,2.9,6],[2890,2158,2.1,6],
    [2913,2121,3.2,5],[2921,2127,2.4,6],[2917,2175,4.4,0],
    [3009.4,1989,7.1,2],[3011,1992,5.6,2],[3042,2015,6.1,2],
    [3009.4,1996.4,4.8,2],[3010.2,1994,2.2,6],[3010.9,1982.1,2.3,6],
    [3010.6,1974.2,2.6,6],[3016.9,1949,6.4,2],[3021.4,1940,6.1,0],
    [3016,1937,7.3,2],[3022,1926,8.1,2],[3026,1919,6.7,0],
    // The bank between the two drives, and the birches behind the sawmill.
    [3011.4,2027.3,6.5,0],[3010.7,2033.1,5.9,2],[3019.9,2035,6.5,2],
    [3014.2,2039.2,5.2,7],[3023.2,2029.3,5.9,0],[3028.7,2020,6.1,2],
    [3035.1,2014,8.4,1],[3048.8,2004.8,9.3,2],[3051,2002.1,6.4,0],
    [3038,2048.8,7.6,2],[3041,2054,9.3,0],[3056,2056,9.2,2],
    [3058,1994.5,7.6,1],[3061,1991,8.5,2],[3068,1986,5.6,2],[3088,1964,9,1]])
    data.trees.push([x,z,h,k,2]);

  for(const [a,b,n] of [
    [[3009,2021],[3009.4,2039.6],8],[[3011,2040.2],[3019.2,2043.4],5],
    [[3014.3,2028.6],[3036.7,2015.4],9],[[3031.2,2013],[3058.1,1993.8],10],
    [[3010.3,1969.1],[3009,1999.6],9],[[2914.1,2122.5],[2930,2126.3],6],
    [[2928,2131.3],[2916.8,2167.3],11],[[2882,2139.5],[2887.4,2155.1],6]
  ])for(let i=0;i<n;i++){
    const [x,z]=mix(a,b,i/(n-1));
    data.trees.push([x+Math.cos(i*4.17)*.69,z+Math.sin(i*3.78)*.93,1.36+(i*5%7)*.32,6,i%6]);
  }
}

export function cityKamaModel(c,key,ring){
  if(key===checkpointId)checkpoint(c,ring);
  if(key===hutId||key===bayId)serviceShed(c,ring,key===bayId);
  if(key===depotId)motorYard(c,ring);
  if(key===millId)upperShop(c,ring);
  if(key===slabId)cleared(c,ring);
  if(key===farmId)farm(c,ring);
}

const framePaint=paint('#514b42'),oxide=paint('#735441'),iron=paint('#515555');
const yard=(s,points)=>points.map(p=>s.at(...p));
const rect=(s,l,r,a,b)=>yard(s,[[l,a],[r,a],[r,b],[l,b]]);
const uv=([x,,z])=>[x/4.3,z/4.3];

// The former "house" on the service drive is a checkpoint. The grey
// corrugated canopy continues past the booth, over the truck lane.
function checkpoint(c,r){
  const Y=c.at(...r[0]),steel=paint('#596168');
  const [lane,rear,west,street]=solid(c,r,Y,4.43,'#deddd2','plaster',.43,'#87837a');
  const p=(u,v,h)=>lane.point(u,h,v);
  light(c,street,2.42,1.14,2.91,1.67,4,3,'#d0cebf',0,true);
  light(c,street,7.72,1.02,2.24,1.47,3,2,steel,0,true);
  entry(c,street,5.65,.13,1.14,2.18,'#72665a',0,false,true);
  light(c,lane,2.13,1.11,3.56,1.37,4,4,steel,0,true);
  entry(c,lane,4.91,.33,1.07,2.11,'#756057',0,false,true);
  light(c,lane,9.1,1.66,2.82,1.35,3,0,trim);
  for(const u of [2.4,6.91])light(c,rear,u,1.82,1.63,1.27,2,1);
  for(const u of [3.53,8.21])light(c,west,u,1.73,1.37,1.08,2,3);
  block(c.b,lane,-.38,12.66,4.42,4.66,-9.91,8.73,paint('#b0b2ac'));
  for(const u of [-.32,12.61]){
    block(c.b,lane,u-.066,u+.066,4.05,4.69,-9.94,8.79,steel);
    beam(c.b,p(u,-9.96,4.73),p(u,8.81,4.73),.086,.09,metal);
  }
  for(const v of [-9.73,.15,8.45]){
    block(c.b,lane,-.31,12.63,4.02,4.65,v-.11,v+.11,steel);
    for(const u of [.04,11.92]){
      const [x,,z]=p(u,v,0),low=c.at(x,z)-Y;
      block(c.b,lane,u-.143,u+.143,low-.21,4.23,v-.145,v+.145,steel);
      block(c.b,lane,u-.231,u+.231,low-.19,low+.21,v-.236,v+.236,framePaint);
      c.collision.insert([rectangle(lane,u-.2,u+.2,v-.2,v+.2)]);
    }
  }
  c.detail(n=>{
    for(let v=-9.8;v<8.73;v+=.173)
      beam(n,p(-.395,v,4.06),p(-.395,v,4.68),.028,.035,paint('#858c8d'));
    for(let u=1.45;u<11.6;u+=2.16)
      beam(n,p(u,0,4.33),p(u,8.5,4.33),.101,.123,steel);
  });
  // The narrow wrought-iron panels on the entrance side feature paired
  // arches. The gate opening follows the old street axis.
  const rails=[[2305.6,1710.3],[2289.6,1715.1]];
  fence(c,rails,'rail',1.38);
  fence(c,[[2286,1716.1],[2282.7,1717.1]],'rail',1.38);
  const f=wallFrame(...rails,0),step=f.length/6;
  for(let i=0;i<6;i++)for(const h of [1.17,1.35]){
    const arch=t=>at(c,point(f,step*(i+t),0),h+1.11*t*(1-t));
    for(let j=0;j<6;j++)beam(c.b,arch(j/6),arch((j+1)/6),.034,.043,framePaint);
  }
  surfacePatch(c,rectangle(lane,-.55,12.84,.11,8.34),'#a9a89d',.081,2.34);
}

function serviceShed(c,r,long){
  const Y=c.at(...r[0]);
  if(!long){
    const [front,end]=solid(c,r,Y,3.07,'#c8c4b6','brick',.52,'#777166');
    pitched(c,r,Y,3.07,.52,'#3665a1','#c8c4b6');
    entry(c,front,1.35,.11,1.08,2.06,'#495c75');
    light(c,front,4.09,1.1,1.55,1.34,2,1,metal);
    light(c,end,2.72,1.2,1.32,1.09,2,0);
    return;
  }
  const axis=wallFrame(r[0],r[1],Y);
  const row=[point(axis,11.9,0),r[1],r[2],point(axis,11.9,-5.39)];
  const [front,,back]=solid(c,row,Y,3.92,'#c8c4b6','brick',.69,'#777166');
  flat(c,row,Y,3.92,'#767571','#67635e',.14);
  for(const u of [3.1,8.3,13.48])doors(c,front,u,4.28,2.51,'#626e75',{wicket:u<4,ribbed:true});
  for(const u of [3,9,14])light(c,back,u,2.32,1.85,.73);
  const wing=rectangle(axis,0,11.9,-5.39,6.73);
  const [outside]=solid(c,wing,Y,4.18,'#e1e1d8','plaster',.43,'#777673');
  pitched(c,wing,Y,4.18,.94,'#3067ab','#d7dbd8');
  for(const u of [2.93,8.97])doors(c,outside,u,4.46,3.37,'#42618b',{wicket:u<4,ribbed:true});
  c.collision.insert([wing]);
}

function serviceYard(c){
  // The satellite view shows one continuous pale apron around the workshop.
  // Join cross-sections instead of projecting one flat polygon over the slope.
  const rows=[
    [[2270.1,1739],[2319.9,1729]],[[2275.5,1761.3],[2331.2,1727.6]],
    [[2278.7,1775.1],[2357.6,1743.1]],[[2298.4,1800.7],[2396.1,1766.7]],
    [[2328.1,1835.3],[2415.3,1801]],[[2349.8,1856.4],[2431.2,1834.4]],
    [[2374.8,1878.9],[2447.1,1860.9]],[[2403.2,1891.3],[2447.1,1873.6]],
    [[2417.2,1890.9],[2438.2,1884.6]],
  ];
  let prev;
  for(let i=1;i<rows.length;i++){
    const [a,b]=rows[i-1],[d,e]=rows[i];
    const steps=Math.ceil(Math.max(Math.hypot(a[0]-d[0],a[1]-d[1]),Math.hypot(b[0]-e[0],b[1]-e[1]))/4.5);
    for(let j=i===1?0:1;j<=steps;j++){
      const l=mix(a,d,j/steps),r=mix(b,e,j/steps);
      const row=Array.from({length:23},(_,k)=>at(c,mix(l,r,k/22),.043));
      if(prev)for(let k=0;k<22;k++){
        gravelQuad(c,prev[k],prev[k+1],row[k+1],row[k],tone('#bcb49f',.965+((k*5+j*9)%11)*.007),.043);
      }
      prev=row;
    }
  }
  surfacePatch(c,[[2288.6,1719.3],[2297.8,1722.8],[2314.3,1733.5],[2321.1,1738.4],
    [2309.7,1752.2],[2287.5,1744.6],[2280.8,1733.9]],'#999993',.077,4.3);
  // Narrow concrete strip below the upper windows, outside the wooden fence.
  surfacePatch(c,rect(office,0,25,-.79,.08),'#b6b5ad',.074,2.5);
  fence(c,[[2327.7,1723.1],[2352,1737.2],[2378.7,1753],[2397.7,1764.2]],'boards',1.72);

  const site=workshops.sites.find(q=>q.buildings.some(b=>b.id==='atc-garage'));
  const admin=site.buildings.find(b=>b.id==='atc-office');
  const wall=wallFrame(office.at(0,0),office.at(25,0),c.at(...admin.at));
  block(c.b,wall,.13,24.92,2.94,3.02,.043,.138,paint('#ddd9c8'));
  block(c.b,wall,-.13,25.1,admin.height-.08,admin.height+.12,.021,.246,paint('#225491'));
  c.detail(n=>{
    for(const u of [4.21,5.17]){
      block(n,wall,u-.421,u+.421,3.05,3.63,.05,.42,paint('#cecbbd'));
      plane(n,wall,u-.368,u+.112,3.11,3.57,.426,iron);
      for(let j=0;j<9;j++)
        plane(n,wall,u-.369,u+.112,3.12+j*.049,3.135+j*.049,.432,paint('#aaa99c'));
      beam(n,wall.point(u+.31,3.1,.22),wall.point(u+.31,2.48,.094),.027,.024,iron);
    }
  });

  // Blue replacement sheets cover only the middle part of the vault.
  // Reuse the 16 roof facets of plant_halls.js so the edges lie flush.
  const hall=site.buildings.find(b=>b.id==='atc-garage');
  const [x,z]=hall.at,angle=hall.angle*Math.PI/180,dx=Math.sin(angle),dz=-Math.cos(angle);
  const h=c.at(x,z)+hall.height,w=hall.size[1]/2,r=(w*w+hall.rise**2)/(2*hall.rise);
  const P=(s,q,y)=>[x+dx*s-dz*q,y,z+dz*s+dx*q];
  const roof=(s,q)=>P(s,q,h+hall.rise-r+Math.sqrt(r*r-q*q)+.041);
  for(let i=0;i<16;i++){
    const a=-w+i*w/8,b=a+w/8;
    c.b.quad(roof(-26,a),roof(-26,b),roof(11,b),roof(11,a),paint('#3468ac'));
    beam(c.b,roof(-hall.size[0]/2,a),roof(-hall.size[0]/2,b),.185,.131,paint('#235790'));
  }
  const post=office.at(26.12,-.87);
  beam(c.b,at(c,post,-.24),at(c,post,8.14),.18,.18,paint('#948b81'));
  // Two rows of parked vehicles stand clear of the turning lane. The
  // markings on individual vehicles cannot be read in the aerial view.
  park(c,[2312.8,1794.1],51,'kamazFlat','#486481','#646b66',8.08,2.54,.044);
  park(c,[2316.1,1798.2],51,'kamazDump','#bc6d39','#935336',8.08,2.54,.044);
  park(c,[2424.2,1826.4],244,'kamazFlat','#ded6c1','#616875',8.08,2.54,.044);
  park(c,[2328.9,1739.8],314,'gazelleVan','#e1e2da','#bfc1b8',5.56,2.01,.044);
}

function surfacePatch(c,points,col,lift=.044,step=6){
  const drape={face:(a,b,q,ink)=>c.stone.face(a,b,q,ink,[uv(a),uv(b),uv(q)])};
  drapePolygon(drape,c.at,points,paint(col),lift,step);
}

// The width of the worn strip changes independently of the wheel spacing.
// Where the lane runs along the bank, grass survives between the ruts.
function track(c,route,widths,soil='#c9b796',rut='#ae9d83',grass=false){
  route=route.map(([x,z],i)=>[x,z,widths[i]]);
  // Round the bends before offsetting the two wheel marks.
  route=route.flatMap((p,i)=>{
    if(!i||i===route.length-1)return [p];
    const a=mix(p,route[i-1],.21),b=mix(p,route[i+1],.21);
    return [a,mix(p,mix(a,b,.5),.5),b];
  });
  let length=0;
  const sections=route.map(([x,z,w],i)=>{
    if(i)length+=Math.hypot(x-route[i-1][0],z-route[i-1][1]);
    const f=wallFrame(route[Math.max(0,i-1)],route[Math.min(route.length-1,i+1)],0);
    return [x,z,f.nx,f.nz,w,length];
  });
  const s=paint(soil),r=paint(rut),green=paint('#929061');
  for(let i=1;i<route.length;i++){
    const a=sections[i-1],b=sections[i],steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.32);
    const row=t=>{
      const [x,z,nx,nz,w,l]=mix(a,b,t);
      const shift=.105*Math.sin(l*.53),d=.9+.045*Math.cos(l*.62);
      const tire=.29+.06*Math.sin(l*.88);
      const offsets=[-w+.12*Math.sin(l*1.36),shift-d-tire,shift-d+tire,
        shift+d-tire,shift+d+tire,w+.15*Math.cos(l*.91)];
      return offsets.map(v=>at(c,[x+nx*v,z+nz*v],.068));
    };
    let prev=row(0);
    for(let j=1;j<=steps;j++){
      const next=row(j/steps),fade=i===route.length-1?j/steps:0;
      const l=a[5]+(b[5]-a[5])*j/steps;
      const tire=r.clone().lerp(s,Math.max(fade,.19+.13*Math.sin(l*.8)));
      const verge=tone(s,.95+.04*Math.cos(l*.53));
      const middle=grass?s.clone().lerp(green,.42+.29*Math.sin(l*.31)):s;
      for(let t=0;t<5;t++){
        const p=[prev[t],prev[t+1],next[t+1],next[t]];
        gravelQuad(c,...p,t%2?tire:t===2?middle:verge,.068);
      }
      prev=next;
    }
  }
}

function park(c,pos,angle,model,color,body,length,width,lift){
  const axles=[-1,1].map(i=>[i*length*.314,width*.47,width*.179,width*.126]);
  const p=groundedVehicleFrame(pos,angle,1,(x,z)=>c.at(x,z)+lift,axles);
  const style={paint:color,body};
  const footprint=[[-.47,-.43],[.48,-.43],[.48,.43],[-.47,.43]].map(([i,j])=>xz(p(i*length,j*width,0)));
  surfacePatch(c,footprint,'#81796c',lift+.012,3);
  drawVehicle(c.b,model,p,style);
  c.detail(b=>drawVehicle(b,model,p,style,true));
  if(model==='flour'){
    const tank=paint(body);
    pipe(c.b,[p(-3.815,0,2.06),p(1.96,0,2.06)],1.087,tank,16,true);
    c.detail(n=>{
      for(const x of [-3.52,-1.01,1.6])pipe(n,[p(x,0,2.06),p(x+.082,0,2.06)],1.108,tone(tank,.73),16);
      pipe(n,[p(-3.82,0,2.06),p(-3.88,0,2.06)],.94,tone(tank,1.08),16,true);
      for(const z of [-.52,-.16])beam(n,p(-4,z,1),p(-4,z,3.13),.039,.039,iron);
      for(let j=0;j<7;j++)beam(n,p(-4,-.52,1.09+j*.3),p(-4,-.16,1.09+j*.3),.038,.037,iron);
    });
  }
  c.collision.insert([[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>xz(p(i*length/2,j*width/2,0)))]);
}

// Rails follow the bank. Leave the access openings free of fence collisions.
function fence(c,points,kind='rail',h=1.68){
  const timber=kind==='boards',sheet=kind==='sheet',rail=kind==='rail';
  const post=timber?paint('#624d39'):rail?paint('#594036'):framePaint;
  for(let i=1;i<points.length;i++){
    const f=wallFrame(points[i-1],points[i],0),L=f.length,n=Math.ceil(L/3);
    const p=(u,y)=>at(c,point(f,u,0),y);
    c.collision.insert([rectangle(f,0,L,-.067,.067)]);
    for(let j=0;j<=n;j++){
      const u=j*L/n,r=(j+1)*L/n;
      if(j||i===1)beam(c.b,p(u,-.14),p(u,h+.09),.109,.109,post);
      if(j===n)break;
      for(const y of [.28,h-.19])beam(c.b,p(u,y),p(r,y),.067,.083,post);
      if(kind==='paddock')continue;
      if(sheet){
        c.b.quad(p(u,.05),p(r,.05),p(r,h),p(u,h),tone('#8a7160',.88+(j%3)*.09));
        c.detail(b=>{
          for(let q=u+.09;q<r-.035;q+=.197){
            const y=rel(c,f,q);
            for(const side of [-.022,.022])plane(b,f,q,q+.025,y+.08,y+h-.008,side,oxide);
          }
        });
      }else{
        // Real gaps and dark rails remain visible from across the road.
        const count=Math.round((r-u)/.172),pitch=(r-u)/count;
        for(let k=0;k<count;k++){
          const q=u+(k+.5)*pitch,d=timber?(pitch-.019)*.5:.016;
          const seed=(k*7+j*11+i*3)%13;
          const y=h+(timber?(seed-6)*.008:-.027);
          const ink=timber?tone('#715540',.75+seed*.035):tone('#493d37',.86+seed*.021);
          c.b.quad(p(q-d,.072),p(q+d,.072),p(q+d,y),p(q-d,y),ink);
        }
      }
    }
  }
}

function leaf(c,a,b,h,color){
  const f=wallFrame(a,b,0),l=f.length,y=Math.max(rel(c,f,0),rel(c,f,l),rel(c,f,l*.5))+.106;
  block(c.b,f,0,l,y,y+h,-.059,.059,paint(color));
  for(const u of [0,l])block(c.b,f,u-.052,u+.052,rel(c,f,u)-.14,y+h+.11,-.072,.072,framePaint);
  for(const k of [y,y+h])block(c.b,f,0,l,k-.032,k+.032,-.076,.076,iron);
  c.collision.insert([rectangle(f,0,l,-.08,.08)]);
  c.detail(n=>{
    for(let u=.14;u<l-.083;u+=.124)for(const d of [-.069,.069])
      plane(n,f,u,u+.022,y,y+h,d,tone(color,.73));
    beam(n,f.point(0,y,-.091),f.point(l,y+h,-.091),.051,.071,iron);
  });
}

function vent(c,p,y,w,h,col){
  const [x,z]=p,f=wallFrame([x-w/2,z],[x+w/2,z],y);
  block(c.b,f,0,w,-.28,h,-w*.45,w*.45,paint(col));
  block(c.b,f,-.07,w+.07,h,h+.09,-w*.52,w*.52,iron);
  plane(c.b,f,.08,w-.08,h-.23,h-.04,w*.45+.019,shadow);
}

function rubble(c,p,s,h,color){
  const [x,z]=p,radius=[1.03,.93,1,.89,1,.83,.97],top=at(c,[x+s*.11,z-s*.21],h);
  const pts=radius.map((r,i)=>{
    const a=i*2*Math.PI/7;
    return at(c,[x+r*s*Math.cos(a),z+r*s*.73*Math.sin(a)],-.075);
  });
  const rim=pts.map((q,i)=>mix(q,top,.49+.12*Math.sin(i*4.18)));
  for(let j=0;j<7;j++){
    const i=(j+1)%7;
    const shade=.91+(j%3)*.11;
    c.b.quad(pts[j],pts[i],rim[i],rim[j],tone(color,shade));
    c.b.face(rim[j],rim[i],top,tone(color,shade+.13));
  }
  if(h>.4)c.detail(g=>{
    for(let i=0;i<14;i++){
      const q=mix(pts[i%7],top,.22+(i*5%9)*.073),d=s*.053;
      g.face([q[0]-d,q[1],q[2]],[q[0]+d,q[1],q[2]+d],[q[0],q[1]+d,q[2]],tone(color,.7+(i%3)*.26));
    }
  });
}


// No. 43В. The three arms and two projections follow the thirteen edges of
// the mapped footprint. Keep the brick gable visible above the low extension.
function motorYard(c,r){
  const P=motor.at,Y=c.at(...P(17,39)),brick='#a65f46',buff='#bdb49f';
  const a=mix(r[5],r[4],.20545),b=mix(r[6],r[7],.209);
  const d=mix(r[11],r[10],.731);
  const rear=[r[5],r[6],b,a],left=[a,r[12],r[0],r[4]],corner=[r[3],r[0],r[1],r[2]];
  const right=[r[11],b,r[7],d],annex=[d,r[8],r[9],r[10]];
  const [north,,end]=solid(c,rear,Y,5.21,'#b6afa2','stone',.46,'#806d5c');
  pitched(c,[r[6],b,a,r[5]],Y,5.21,.53,'#72777f','#aaa294');
  for(const u of [18.76,24.6])doors(c,end,u,4.01,3.91,'#726d65',{wicket:u>20});
  for(let i=0;i<8;i++)light(c,north,2.68+5.07*i,2.89,2.12,1.2,3,i,framePaint,0,true);
  for(const u of [11.92,29.6])drain(c,north,u,.17,5.15);

  const [,westInside,,west]=solid(c,left,Y,4.17,'#b8ad97','plaster',.51,'#75695c');
  flat(c,left,Y,4.17,'#544f4d','#615a52',.129);
  for(let i=0;i<5;i++){
    const u=4.43+i*9.05;
    doors(c,westInside,u,3.28,3.25,['#626966','#8d796b','#544c45'][i%3],{wicket:i===1});
    if(i<4)light(c,westInside,u+4.49,1.37,1.59,1.44,2,i,trim,0,true);
    light(c,west,u,2.32,2.11,.87,3,i+1,framePaint);
  }
  for(const v of [18,31,39,47])vent(c,P(5.5,v),Y+4.17,.58,.54,'#9f9b87');
  const [,watch,watchFront]=solid(c,corner,Y,3.42,'#c9c1ae','plaster',.44);
  flat(c,corner,Y,3.42,'#686664','#686252',.108);
  for(const u of [1.68,4.32])light(c,watchFront,u,1.02,1.42,1.53,2,1);
  light(c,watch,2,1.06,1.51,1.5,2,5);
  entry(c,watch,5.7,.127,1.09,2.09,'#657b76',0,true);

  const [,east,,high]=solid(c,right,Y,5.92,brick,'brick',.46,'#72635a');
  pitched(c,right,Y,5.92,.74,'#4c4949',brick,1,2.04);
  for(let i=0;i<6;i++){
    const u=3.8+i*7.44;
    doors(c,high,u,3.89,4.1,['#5c6c72','#775b4a','#696f71','#765549'][i%4],{wicket:i===2});
    light(c,high,u,4.57,3.62,.72,5,i,framePaint);
    light(c,east,u,2.79,2.6,1.74,4,i,framePaint,0,true);
    for(const f of [high,east]){
      block(c.b,f,u-3.65,u-3.33,.31,5.85,-.014,.133,tone(brick,.81));
      if(i%2===0)drain(c,f,u+3.11,.23,5.89);
    }
  }
  for(const v of [22,35]){
    const rooflight=wallFrame(P(32.2,v),P(34.69,v),Y+6.57);
    block(c.b,rooflight,0,rooflight.length,-.2,.18,-.75,.75,iron);
    block(c.b,rooflight,.08,rooflight.length-.08,.18,.221,-.67,.67,paint('#9cacb0'));
  }
  const [,side,front,short]=solid(c,annex,Y,3.47,buff,'stone',.42,'#837464');
  pitched(c,annex,Y,3.47,.36,'#76797d',buff);
  for(const x of [2.35,5.65,12,18.89])light(c,front,x,1.17,1.26,1.22,2,2,framePaint);
  entry(c,front,9.04,.16,1.23,2.13,'#547b90',0,false);
  doors(c,front,15.31,2.36,2.44,'#726653',{wicket:true});
  for(const u of [3.4,7.8,12.68])light(c,short,u,1.21,1.43,1.32,2,4);
  for(const u of [2.5,8,13.5])light(c,side,u,1.23,1.78,1.28);
  for(const u of [1.08,7.09,13.69,19.92])block(c.b,front,u-.043,u+.043,.39,3.39,0,.054,tone(buff,.69));
  drain(c,front,.36,.2,3.41);
  c.detail(n=>{
    for(const u of [2.35,5.65,12,18.89]){
      for(let j=-2;j<=2;j++)plane(n,front,u+j*.18-.012,u+j*.18+.012,1.21,2.35,.137,framePaint);
    }
    for(const y of [2.75,2.84])beam(n,front.point(1.08,y,.109),front.point(19.9,y,.109),.032,.032,oxide);
  });

  surfacePatch(c,rect(motor,11.12,25.96,11.8,74.1),'#c5b9a8',.042,9);
  surfacePatch(c,yard(motor,[[4,66],[11.29,66],[11.29,74],[41,74],[40,97],[16.78,100],[8,82]]),'#c1b9aa',.051,7);
  track(c,[[3004,2011.8],[3011.5,2006.6],[3017.5,2003.1],P(26,96),P(23,87)],
    [3.49,2.87,3.86,2.76,2.54],'#beb9aa','#a89e8b');
  track(c,sideTrack,[2.33,1.91,1.86,2.15,2.5,2.12,1.95,2.24,2.72],'#b8b19f','#ccc6b8',true);
  // Blue steel leaves open towards the yard. The pedestrian wicket is separate.
  const blue='#203e83';
  fence(c,yard(motor,[[-.4,57.5],[-.6,65],[6.3,80],[18.85,105.6],[21.42,105.6]]));
  leaf(c,P(21.42,105.6),P(23.62,101.91),2.06,blue);
  leaf(c,P(30,105.6),P(28.08,101.73),2.06,blue);
  leaf(c,P(30.14,105.6),P(31.44,105.6),1.65,blue);
  fence(c,yard(motor,[[31.54,105.6],[39,105.6],[44.81,95],[46.7,73.55]]));
  const kerb=wallFrame(P(31.64,105.59),P(38.68,105.59),0);
  for(const u of [2.39,6.97]){
    const foot=point(kerb,u,0),y=c.at(...foot);
    block(c.b,kerb,u-.1,u+.1,y-.21,y+1.97,-.105,.105,paint('#b8b3a8'));
    block(c.b,kerb,u-.123,u+.123,y-.16,y+.14,-.14,.14,paint('#898577'));
  }
  beam(c.b,at(c,P(31.66,106.03),.12),at(c,P(34,106.03),.12),.34,.25,paint('#ada698'));
  // Short apron crossing the gate opening. Do not extend it over the haul road.
  surfacePatch(c,rect(motor,21.42,31.52,103.67,106.26),'#bbb6ad',.094,1.82);
  const chimney=P(24.59,75.04),top=at(c,chimney,10.8);
  pipe(c.b,[at(c,chimney,-.1),top],.192,paint('#403c3b'),10,true);
  c.collision.insert([rect(motor,24.35,24.84,74.8,75.28)]);
  const poles=[P(18.61,104.74),P(23.66,72.9),P(23.81,23.38)];
  for(const p of poles){
    beam(c.b,at(c,p,-.12),at(c,p,8.3),.172,.186,paint('#8a8172'));
    const [u,v]=motor.local(...p);
    c.collision.insert([rect(motor,u-.09,u+.09,v-.09,v+.09)]);
  }
  c.detail(n=>{
    for(const [x,z]of poles){
      const y=c.at(x,z)+7.73;
      beam(n,[x-.67,y,z-.46],[x+.67,y,z+.46],.097,.107,iron);
      beam(n,[x-.04,y-.62,z],[x-.82,y-.49,z+.42],.19,.155,trim);
    }
    for(const off of [-.5,0,.5])for(let i=1;i<poles.length;i++){
      const a=at(c,poles[i-1],7.79),b=at(c,poles[i],7.79);
      const sag=t=>[a[0]+(b[0]-a[0])*t+.82*off,a[1]+(b[1]-a[1])*t-3.1*t*(1-t),a[2]+(b[2]-a[2])*t+.57*off];
      for(let j=0;j<6;j++)beam(n,sag(j/6),sag((j+1)/6),.022,.023,iron);
    }
  });
  park(c,P(22.44,62.1),34.5,'flour','#948c73','#dcc685',8.3,2.22,.046);
  park(c,P(14.81,60.3),214.5,'gazelleVan','#87423e','#e1dfd5',5.56,2.01,.046);
  park(c,P(11.6,77.49),127,'vaz2107','#687581',undefined,4.2,1.66,.051);
  park(c,P(36.36,93.86),305,'kamazFlat','#486674','#73756b',8.08,2.54,.05);
  for(const [u,v,s]of [[32,84.3,2.33],[37,82.4,2.8]])rubble(c,P(u,v),s,s*.51,'#807d74');
}


// Upper terrace. Three differently lit zinc roofs and an eastern extension
// are visible in the 2021 image as well as the more recent satellite layer.
function upperShop(c,r){
  const P=works.at,Y=c.at(...P(31,2));
  const a=mix(r[5],r[0],.3615),b=mix(r[5],r[0],.892),d=mix(r[2],r[1],.829);
  const first=[r[5],a,r[3],r[4]],middle=[a,b,d,r[2]],last=[b,P(80.3,0),P(80.3,20.56),d];
  c.collision.insert([[r[0],last[1],last[2],r[1]]]);
  const bays=[
    [first,4.83,1.69,'#c5c5ba','#afb9ba',[6.5,16.4]],
    [middle,5.7,1.82,'#acb4ae','#9ca7aa',[6.25,19.18,31.81]],
    [last,4.66,1.34,'#beb9ac','#a9b4b7',[8.23]],
  ];
  for(const [i,[q,h,rise,wall,roof,positions]]of bays.entries()){
    const [front,east,rear,west]=solid(c,q,Y,h,wall,'plaster',.59,'#81796a');
    pitched(c,[q[1],q[2],q[3],q[0]],Y,h,rise,roof,wall,1,.98);
    for(const f of [front,rear]){
      block(c.b,f,0,f.length,h-.27,h+.012,.01,.213,tone(roof,.72));
      for(const u of [.38,f.length-.36])drain(c,f,u,.17,h);
      ribs(c,f,h-.28,wall,0,h-.82,.217);
    }
    for(const [j,u]of positions.entries()){
      const w=i===1?4.42:3.95,top=i===1?4.36:3.85;
      bay(c,front,u,w,top,j===0?'#5a6867':'#675749',i===1);
      if(i===1)light(c,front,u,4.71,4.03,.56,6,j,iron);
      for(const x of [u-w*.5-.3,u+w*.5+.3])
        block(c.b,front,x-.135,x+.135,.52,h-.22,-.017,.192,tone(wall,.76));
      const centre=u+4.45;
      if(centre<front.length-1.9)light(c,front,centre,1.56,1.81,1.68,3,j,metal,0,true);
    }
    const windows=Math.floor(rear.length/5.6);
    for(let j=0;j<windows;j++)light(c,rear,rear.length*(j+.5)/windows,2.33,2.76,1.28,4,i+j,iron,0,true);
    if(i===0){
      entry(c,front,1.98,.16,1.17,2.1,'#584f47');
      for(const u of [4.02,8.81,13.49])light(c,west,u,1.3,2.06,1.73,3,1,metal,0,true);
      doors(c,west,20.08,4.14,3.89,'#536365',{wicket:true,ribbed:true});
      plane(c.b,west,12.26,13.86,5.01,5.74,.041,iron);
    }
    if(i===2){
      doors(c,east,9.86,4.51,3.87,'#795c48');
      for(const u of [3.22,16.69])light(c,east,u,1.66,2.17,1.54,3,2,iron,0,true);
    }
  }
  const stackFrame=wallFrame(P(0,0),P(80,0),Y);
  track(c,millDrive,[3.68,3.45,3.08,2.83,3.22,2.76,2.95],'#c7b396','#b0957a');
  // The discarded concrete footing marks the green wedge at the fork.
  const slab=wallFrame([3008.3,2041.9],[3010.4,2042.3],c.at(3009.3,2042.1));
  block(c.b,slab,0,slab.length,-.47,.25,-.61,.61,paint('#b3ac9a'));
  block(c.b,slab,.54,1.47,.15,.82,-.32,.25,paint('#9a9285'));
  c.collision.insert([rectangle(slab,0,slab.length,-.61,.61)]);
  for(const [x,z,s]of [[3008,2038,.54],[3008.6,2040,.27],[3012.4,2044.5,.71],
    [3014.2,2046,.48],[3017.8,2046.9,.51],[3019.3,2045.8,.79],[3022.2,2042,.36]])
    rubble(c,[x,z],s,s*.85,'#ada897');
  surfacePatch(c,rect(works,0,80.72,-7.27,.19),'#cbb899',.042,7);
  // The western turnaround spans the break in slope where the ramp meets
  // the slab. Keep the short cross sections on the same grade as the sill.
  surfacePatch(c,yard(works,[[-6,-7.27],[.08,-7.27],[.08,10.01],[-4.09,10.46],[-9.6,-1.55]]),'#cbb899',.059,1.26);
  // Timber is stored in two directions. Leave the strip along the loading
  // doors free for the turn from the hillside drive.
  for(const [u,v,n]of [[18,15,8],[26,17,12],[33,20,11],[40,21,7],[47,22,10],[54,23,10],[76,17,9]]){
    const y=rel(c,stackFrame,u,v);
    for(const x of [u-2.25,u+2.25])block(c.b,stackFrame,x-.09,x+.09,y-.08,y+.115,v-1.07,v+1.07,oxide);
    const base=y+.108,top=base+n*.202;
    c.collision.insert([rectangle(stackFrame,u-2.93,u+2.93,v-1,v+1)]);
    block(c.b,stackFrame,u-2.93,u+2.93,base,top,v-1,v+1,paint('#bf915f'));
    const bundles=[wallFrame(P(u-2.93,-v+1),P(u+2.93,-v+1),Y),
      wallFrame(P(u+2.93,-v-1),P(u-2.93,-v-1),Y),
      wallFrame(P(u-2.93,-v-1),P(u-2.93,-v+1),Y),
      wallFrame(P(u+2.93,-v+1),P(u+2.93,-v-1),Y)];
    c.detail(g=>{
      for(let i=0;i<bundles.length;i++){
        const side=bundles[i],w=side.length;
        const ink=paint(i<2?'#614834':'#876447');
        for(let j=0;j<n;j++){
          const h=base+j*.202;
          plane(g,side,0,w,h+.009,h+.052,-.017,ink);
        }
        if(i>=2)for(let q=.234;q<w-.1;q+=.241)plane(g,side,q,q+.016,base,top,-.018,ink);
      }
      for(const x of [u-1.91,u+1.91])block(g,stackFrame,x-.035,x+.035,y+.088,top+.032,v-1.034,v+1.034,iron);
      for(let q=v-.92;q<v+.98;q+=.242)block(g,stackFrame,u-2.93,u+2.93,top,top+.017,q,q+.014,oxide);
    });
  }
  for(const [u,v]of [[86,7.1],[91,5.88],[87,-5.6]]){
    const level=c.at(...P(u,v));
    c.collision.insert([rect(works,u-1.73,u+1.73,v-3.28,v+3.28)]);
    for(let j=0;j<4;j++)for(let k=0;k<8-j;k++){
      const x=u+(k-(7-j)*.5)*.424,low=level+.206+j*.369;
      const start=atHeight(P(x,v-3.14+(k%3)*.123),low);
      const stop=atHeight(P(x,v+3.11-(k%2)*.157),low);
      pipe(c.b,[start,stop],.207,paint(['#72543f','#7f624b','#876c52'][(k+j)%3]),7,true);
      c.detail(g=>pipe(g,[stop,mix(stop,start,-.003)],.173,paint('#d3b17e'),7,true));
    }
  }
  for(const [u,v,s]of [[84,-14,3.7],[78,-22.7,2.79]])rubble(c,P(u,v),s,s*.42,'#c49d62');
  // Fence ends at either side of the bend. The entrance remains driveable.
  fence(c,yard(works,[[-13.3,-9.3],[-11,-11],[1,-13.1],[21,-24.39],[43,-30]]),'boards',1.93);
  fence(c,yard(works,[[-13.3,-.4],[-7.1,16],[-5,26],[1,29.6],[27,29.1]]),'sheet',1.94);
  leaf(c,P(-13.3,-9.3),P(-9.66,-9.5),1.94,'#7c543f');
  leaf(c,P(-13.3,-.4),P(-9.61,.18),1.94,'#79543e');
}


// The farm lane ends at a whitewashed single-storey wall. The small windows
// and the bales to the right are visible from the junction in July 2013.
function farm(c,r){
  const P=pasture.at,Y=c.at(...P(19,19)),white='#e7e2d1';
  const a=mix(r[0],r[5],.268),b=mix(r[0],r[5],.825),d=mix(r[3],r[4],.761);
  const hall=[a,r[3],d,b],leanTo=[r[0],r[1],r[2],a],aisle=[b,d,r[4],r[5]];
  const [,front,,back]=solid(c,hall,Y,4.06,white,'plaster',.61,'#625548');
  pitched(c,[r[3],d,b,a],Y,4.06,.66,'#a7b2b4',white);
  const [,outer]=solid(c,leanTo,Y,2.83,'#bcb49e','plaster',.31);
  lean(c,leanTo,Y,2.83,.89,2,'#726863','#b1a288');
  const [,end,south]=solid(c,aisle,Y,2.93,'#d6cdb3','plaster',.36);
  lean(c,aisle,Y,2.93,.89,0,'#837d70','#b9ad92');

  for(const u of [2.06,5.21,13.03,16.02])light(c,front,u,.96,1.21,1.53,2,2,trim,0,true);
  doors(c,front,9.22,3.09,2.84,'#664c38',{wicket:true});
  for(const [l,r,y,h]of [[.03,3.42,2.91,.27],[.17,1.03,2.76,.18],[3.38,4.63,.56,.49],
    [6.78,12.5,3.56,.27],[15.8,17.04,.55,.27],[15,16.44,2.92,.16]])
    surface(c.brick,front,l,r,y,y+h,.023,'#ab7961');
  block(c.b,front,-.05,front.length+.05,3.93,4.068,-.14,.126,tone(white,.72));
  for(const u of [.21,front.length-.27])drain(c,front,u,.1,4.01);
  entry(c,outer,4.39,.14,1.18,2.04,'#736151',0,false);
  light(c,end,2.68,1.09,1.39,1.07);
  for(let j=0;j<6;j++)light(c,south,2.17+j*4.23,1.52,1.47,.73,2,j,framePaint);
  doors(c,back,7.74,3.49,2.93,'#665748');
  for(const v of [7.67,14.87,19.08])vent(c,P(v,16.3),Y+4.65,.54,.62,'#a5a69d');
  track(c,[[2920.9,1841.2],[2918.05,1832.61],[2914.6,1825.4],[2905.97,1814.54],[2896.74,1802.57],[2888.7,1792.76],[2881.42,1788.64]],
    [1.76,1.98,2.1,2.34,2.58,3.33,2.06],'#ccbaa3','#b7aa94');
  surfacePatch(c,rect(pasture,20.5,37.7,-.9,8.24),'#b19d7b',.045,4.5);
  surfacePatch(c,rect(pasture,25.6,53.6,8.22,29.64),'#c2ad91',.048,5.7);
  surfacePatch(c,yard(pasture,[[0,1],[0,30.8],[-10,30.7],[-16,24],[-21,12],[-24,-.8]]),'#886f58',.053,3.6);
  fence(c,yard(pasture,[[1,-.74],[25,-.25],[29.6,-5.13],[45,-6.51]]),'boards',1.86);
  for(const v of [0,30.8])fence(c,yard(pasture,[[0,v],[-9,v+.8],[-21,v-1.04]]),'paddock',1.33);
  fence(c,yard(pasture,[[5,33.6],[25,35.39],[53,41.6],[68,46]]),'boards',1.46);
  park(c,P(37.4,25.32),144,'vaz2109','#45618a',undefined,4.02,1.69,.05);
  // Staggered round bales: axis out towards the lane. Each row follows the
  // gentle rise across the yard, including both ends of every cylinder.
  const straw=['#be955e','#ab804d','#c29b68','#b99056'];
  for(let row=0;row<3;row++)for(let i=0;i<8-row;i++){
    const u=41.38+(i+row*.5)*1.464,v=10.34+.185*((i+row)%3);
    const h=.702+row*1.261,A=at(c,P(u,v-1.51),h),B=at(c,P(u,v+1.52),h);
    const col=paint(straw[(i+row*3)%4]);
    pipe(c.b,[A,B],.738,col,11,true);
    c.detail(g=>{
      for(const t of [.18,.67])pipe(g,[mix(A,B,t),mix(A,B,t+.014)],.751,tone(col,.72),11);
      for(let j=0;j<3;j++){
        const a=1+j*.004;
        pipe(g,[mix(A,B,a),mix(A,B,a+.004)],.58-j*.205,tone(col,[.961,1.028,.928][j]),10,true);
      }
      for(let j=0;j<10;j++){
        const angle=j*.6283,r=.712;
        const tip=[B[0]+Math.cos(angle)*r*.918,B[1]+Math.sin(angle)*r,B[2]+Math.cos(angle)*r*.396];
        beam(g,tip,[tip[0]-.069,tip[1]-.129,tip[2]+.072],.031,.026,tone(col,1.14));
      }
    });
  }
  c.collision.insert([rect(pasture,40.63,52.39,8.77,12.23)]);
  for(let i=0;i<10;i++)rubble(c,P(43+i*2,34+.72*i+(i%2)*.72),.38+(i%3)*.156,.29+(i%4)*.11,'#aca899');
}

// No. 42. Yandex shows the old roof, the June 2021 World Imagery tile a
// partially uncovered building and Google only the cleared rectangular base.
function cleared(c,r){
  const P=ruin.at,Y=c.at(...P(7,15)),f=wallFrame(r[0],r[1],Y);
  const patch=(a,b,v,w,col,lift)=>surfacePatch(c,rect(ruin,a,b,v,w),col,lift,5);
  track(c,[[2860,2107.4],[2874.24,2116.29],[2884.7,2122.83],[2896.6,2130.2],[2899.8,2137.5],[2896.8,2145.5],[2894.2,2154.8]],
    [1.98,1.66,1.56,1.81,2.03,1.64,1.53],'#b9ae93','#cfc0a2',true);
  surfacePatch(c,yard(ruin,[[-7.3,1.1],[-2.5,-2.3],[.22,2.7],[.22,27],[-4,28.92],[-7.83,25],[-8.63,8.5]]),'#b8a988',.036,4);
  surfacePatch(c,r,'#c2ad8a',.027,5);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    if((i*8+j*5)%7<3)continue;
    const a=.27+j*3.49,v=.41+i*5.93;
    patch(a,a+3.45,v,v+5.87,i%2?'#cfc6b0':'#bfb9a9',.063);
  }
  function fragment(u,v,w,d,h,col){
    block(c.b,f,u,u+w,-.09,h,-v-d,-v,paint(col));
    if(h>.32)c.collision.insert([rect(ruin,u,u+w,v,v+d)]);
  }
  for(const [u,v,l]of [[.1,.26,5.6],[6.9,.16,6.6],[.35,29.69,6.31],[8.7,29.56,4.95]])
    fragment(u,v,l,.42,.18,'#908576');
  for(const v of [2,12.8,20.3])fragment(13.73,v,.49,6.28,.228,'#8d8171');
  fragment(1.31,6.92,7.74,.44,.49,'#6c5747');
  for(const [u,v]of [[2.7,13.7],[5.46,15.2],[10.8,19.66],[4.1,21.02],[12.6,25.2]]){
    rubble(c,P(u,v),1.71,.52,'#98856c');
    for(let j=0;j<3;j++)fragment(u-.69+j*.39,v-.46+j*.37,.72,.52,.48+j*.12,j%2?'#b48867':'#b8b3a5');
  }
  for(let i=0;i<31;i++){
    const u=.41+(i*3.766)%12.74,v=.83+(i*12.411)%28.21;
    const w=.19+(i%4)*.127;
    fragment(u,v,w,w*.69,.11+(i%4)*.057,['#a88b68','#b6ad99','#897d68'][i%3]);
  }
  for(const u of [4.72,6.8,9.03,11.62]){
    const p=P(u,25.6);
    pipe(c.b,[at(c,p,-.13),at(c,p,.44)],.53,oxide,9,true);
    pipe(c.b,[at(c,p,.438),at(c,p,.464)],.43,shadow,9,true);
    c.collision.insert([rect(ruin,u-.5,u+.5,25.11,26.11)]);
  }
  c.detail(n=>{
    for(let i=0;i<111;i++){
      const u=i%4===0?14.8:(i*5.91)%15.6-.75,v=i%5===0?-1.1:i*14.77%32;
      const base=at(c,P(u,v),.041);
      for(let k=0;k<4;k++){
        const a=k*1.571+i*.14;
        const tip=[base[0]+Math.cos(a)*.173,base[1]+.27+(i+k)%6*.067,base[2]+Math.sin(a)*.173];
        n.face(base,[base[0]-.092*Math.sin(a),base[1],base[2]+.092*Math.cos(a)],tip,paint(i%3?'#798047':'#a39059'));
      }
    }
  });
}
