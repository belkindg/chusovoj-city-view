// У насосной в створе дороги видна зелёная ограда с двумя створками
// и белый торец машинного зала с узкими высокими окнами.
// С другой стороны проезда остаётся невысокая служебная постройка.
import layout from './water_works.json';
import {wallFrame, block, plane} from './architecture.js';
import {beam, disc, shell} from './plant.js';
import {paint, solid, flat, drain, trim, shaft, metal, levels} from './newtown_forms.js';
import {gate} from './newtown_garages.js';
import {windowBay, strip, grade} from './newtown_yunosti_east_parts.js';

const site=layout.yun5;
const green=paint('#356958'),post=paint('#307265'),pedestal=paint('#b4ae9e');

function fence(c) {
  const b=c.b;
  for(const {height,points} of site.fences)for(let i=1;i<points.length;i++){
    const f=wallFrame(points[i-1],points[i],0), n=Math.ceil(f.length/2.85), pitch=f.length/n;
    for(let j=0;j<n;j++){
      const a=pitch*j,d=a+pitch,L=grade(c,f,a),R=grade(c,f,d);
      beam(b,f.point(a,L-.16),f.point(a,L+height+.076),.084,.084,post);
      for(const h of [.2,height-.142])beam(b,f.point(a,L+h),f.point(d,R+h),.052,.056,green);
      c.detail(m=>{
        const bars=Math.round(pitch/.135);
        for(let k=1;k<bars;k++){
          const u=a+k*pitch/bars, y=L+(R-L)*k/bars;
          plane(m,f,u-.018,u+.018,y+.113,y+height,0,green);
        }
      });
    }
  }
  for(const {span:[a,d]} of site.gates){
    const f=wallFrame(a,d,Math.max(c.at(...a),c.at(...d))+.122),n=f.length/2;
    for(const x of [0,f.length]){
      block(b,f,x-.108,x+.108,-.54,2.185,-.108,.108,post);
      block(b,f,x-.135,x+.135,2.185,2.24,-.135,.135,green);
    }
    for(let j=0;j<2;j++){
      const l=j*n+.085, r=(j+1)*n-.085;
      for(const u of [l,r])block(b,f,u-.041,u+.041,0,1.903,-.056,.056,green);
      for(const y of [.078,.917,1.831])block(b,f,l,r,y-.046,y+.046,-.05,.05,post);
      beam(b,f.point(j?l:r,.078),f.point(j?r:l,1.831),.044,.054,green);
      for(let u=l+.138;u<r-.056;u+=.134)plane(b,f,u-.018,u+.018,.059,1.861,.003,green);
    }
    block(b,f,n-.185,n+.203,.86,1.02,-.08,.09,metal);
  }
}

function stationBuilding(c,bld) {
  const {outline:r,height:h,roofColor,id}=bld, y=levels(c.at,r).base;
  c.collision.insert([r]);
  const small=id==='shed', fs=solid(c,r,y,h,small?'#b7b8a8':'#dfddce','brick',small ? .34 : .69,'#787b71');
  flat(c,r,y,h,roofColor,metal,.128);
  if(small){
    gate(c,fs[0],6.55,.054,3.27,2.415,green);
    for(const u of [2.1,5.18])windowBay(c,fs[1],u,1.454,1.284,.753,2,4);
    return;
  }
  for(const [i,f] of fs.entries()){
    const short=i%2===1;
    const n=short?5:10;
    block(c.b,f,-.025,f.length+.025,h-.483,h-.179,-.04,.124,trim);
    for(let k=0;k<n;k++){
      const u=f.length*(k+.5)/n;
      if(i===2&&k===7){
        gate(c,f,u,.085,2.647,3.094,green);
        block(c.b,f,u-1.658,u+1.658,3.36,3.55,-.04,.98,metal);
        continue;
      }
      windowBay(c,f,u,1.316,short?1.253:1.696,3.89,2,i*10+k,'hall',0,.62);
      if(!short)block(c.b,f,u+1.324,u+1.529,.656,h-.386,-.02,.11,pedestal);
    }
    if(!short)for(const u of [.17,f.length-.194])drain(c,f,u,0,h);
  }
  for(const u of [5.1,18.55,26.4])shaft(c,fs[0],u,h,.91,.768,-2.55,metal);
}

export function yunostiStation(c){
  for(const bld of site.buildings)stationBuilding(c,bld);
  fence(c);
  // Первый отрезок от Юности уже есть в OSM. Прежняя дублирующая
  // насыпь +24 см упиралась в середину проезжей части.
  for(const [i,[w,line]] of site.roads.entries()){
    const rows=line.slice(i?0:1).map((p,j,pts)=>{
      const a=pts[Math.max(0,j-1)],d=pts[Math.min(pts.length-1,j+1)];
      const dx=d[0]-a[0],dz=d[1]-a[1], t=w*.5/Math.hypot(dx,dz);
      return [[p[0]-dz*t,p[1]+dx*t],[p[0]+dz*t,p[1]-dx*t]];
    });
    strip(c,rows,i?'#a39e8b':'#8f8d83',i ? .052 : .064,!!i);
  }
  strip(c,[[[442.1,1722.722],[453.14,1719.62]],[[440.96,1717.43],[451.31,1714.48]]],'#9c978e',.07);
  strip(c,[[[443.12,1756.9],[453.95,1755.2]],[[442.5,1750.3],[455.69,1747.8]],[[448.34,1743],[457.47,1748.44]]],'#a69983',.048,true);
  // Два небольших люка в траве за линией деревьев.
  for(const [x,z] of [[393.32,1705.7],[395.63,1708.55]]){
    const y=c.at(x,z);
    shell(c.b,x,z,y-.41,y+.127,.613,.592,pedestal,12);
    disc(c.b,x,z,y+.127,.592,pedestal,12);
    disc(c.b,x,z,y+.142,.411,metal,12);
  }
}
