// River approach, photographed August 2025 and 2013–2019. The permanent
// geometry is modelled without the temporary lane closures for repair works.
import * as THREE from 'three';
import {beam,shell} from './plant.js';
import {wallFrame,block} from './architecture.js';
import {streetBoards,plate} from './newtown_stops_boards.js';
import {metalShelter} from './newtown_stops_shelters.js';
import {asphalt,planPoint,width,pavement,roadHeight,roadX,station,mix,clamp} from './newtown_yunosti_grade.js';

const col=k=>new THREE.Color(k);
const zinc=col(0xb5b6af),iron=col(0x444c4c),post=col(0x908f84),rim=col(0xc9c9c1);
const cold=col(0xcfcbbd),dark=col(0x464c48),blue=col(0x28588e),light=col(0xf1ecda),reed=col(0x67794c);
const rise=([x,y,z],h)=>[x,y+h,z];
function frame(x,y,z,face){
  const a=face*Math.PI/180;
  return wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],y);
}
function direction(c,Triangles,texture){
  const tex=texture((ctx,n)=>{
    // Each of these two boards has its own lettering visible in the views
    // towards the bridge and towards the New Town respectively.
    ctx.fillStyle='#f8f8ee';ctx.fillRect(0,0,n,n);
    for(let i=0;i<2;i++){
      const lines=i?['ЛЫСЬВА','КУНГУР']:['ГОРНОЗАВОДСК','ПЕРМЬ','СОЛИКАМСК'];
      const base=i*525,h=i?453:486,m=lines.length===2?235:296;
      ctx.fillStyle='#252d36';ctx.fillRect(5,base+3,1012,4);ctx.fillRect(7,base+m,1010,6);
      ctx.fillRect(4,base+h-8,1012,5);
      ctx.textAlign='left';ctx.textBaseline='middle';
      function write(text,x,y,w,h){
        ctx.fillStyle='#1254a4';ctx.fillRect(x,base+y,w,h);
        ctx.fillStyle='#fff';ctx.font='bold '+(h*.86)+'px Arial';
        ctx.fillText(text,x+12,base+y+h*.54,w-22);
      }
      const lh=(m-25)/lines.length;
      lines.forEach((s,j)=>write(s,175,14+j*lh,Math.min(800,s.length*lh*.68+25),lh+1));
      if(i)write('В. ЧУСОВСКИЕ ГОРОДКИ',163,m+27,840,136);
      else{write('ВЕРХНЕЧУСОВСКИЕ',163,m+15,814,81);write('ГОРОДКИ',163,m+96,460,79);}
      ctx.fillStyle='#1d2225';ctx.font='bold 180px Arial';ctx.textAlign='center';
      ctx.fillText('↑',81,base+m*.44);ctx.fillText(i?'→':'←',83,base+(m+h)/2,156);
    }
  },1024);
  const batch=new Triangles();
  for(const [i,z,q,face,w,h]of [[0,1036.7,9.94,179,3.42,1.7],[1,888.2,-7.9,358,3.25,1.33]]){
    const [x,v]=planPoint(z,q),f=frame(x,roadHeight(z),v,face);
    const lo=1.43,hi=lo+h;
    block(c.b,f,-w/2,w/2,lo,hi,-.078,.016,zinc);
    for(const k of [-1,0,1]){
      const u=k*w*.414,[a,,d]=f.point(u,0,-.1);
      beam(c.b,[a,c.at(a,d)-.29,d],f.point(u,hi+.06,-.10),.078,.075,post);
      for(const y of [lo+.15,hi-.15])beam(c.b,f.point(-w*.49,y,-.135),f.point(w*.49,y,-.135),.068,.054,iron);
    }
    const l=i?.052:.526,r=i?.484:.999;
    batch.quad(f.point(w/2,lo,.023),f.point(-w/2,lo,.023),f.point(-w/2,hi,.023),f.point(w/2,hi,.023),
      light,[[.001,l],[.999,l],[.999,r],[.001,r]]);
  }
  const obj=batch.mesh(new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide}));
  obj.name='Указатели у поворота в Заозёрную';c.signs.add(obj);
}

function shelter(c,sign,x,z,level,face,w,kind,along=1){
  // Leave the passing pedestrian a clear strip between the cabin and curb.
  const f=frame(x,level,z,face);
  const base=frame(x,level-.183,z,face);
  const top=(u,q)=>f.point(u,0,q);
  const a=w+.28;
  block(c.b,f,-a,a,-.23,0,-1.24,1.24,cold);
  const low=([x,y,z])=>[x,Math.min(y-.24,c.at(x,z)-.035),z];
  for(const [u,v,l,r] of [[-a,-1.23,a,-1.23],[a,-1.23,a,1.23],[-a,1.23,-a,-1.23]]){
    const h=top(u,v),k=top(l,r);c.b.quad(h,k,low(k),low(h),post);
  }
  metalShelter({...c,at:()=>level-.16},base,w,kind,sign);
  const [u,,v]=f.point(along*(w+.66),0,1.27);
  pole(c,sign,u,v,face-90,'bus',level,2.71);
  // The shadow line at the front lip also meets the graded approach where
  // the slope changes under a stop. Avoid a floating front edge.
  for(let i=-a;i<a-.001;i+=.52){
    const k=top(i,1.239),d=top(Math.min(i+.52,a),1.239);
    c.b.quad(k,d,low(d),low(k),post);
  }
}
function pole(c,sign,x,z,face,type,y=c.at(x,z),height=2.63){
  const f=frame(x,y,z,face);
  const k=type==='bus',r=k?.55:.78,h=k?.84:.78;
  beam(c.b,[x,Math.min(c.at(x,z)-.19,y-.15),z],f.point(0,height+.032),.067,.067,zinc);
  beam(c.b,f.point(0,-.03),f.point(0,.224),.113,.12,iron);
  plate(c,f,0,height,sign,type,r,h);
  if(k||type==='cross')plate(c,frame(x,y,z,face+180),0,height,sign,k?'bus':'reverse',r,h);
}
function lantern(c,x,z,y,face,ht,chain){
  const f=frame(x,y,z,face),b=c.b;
  const bottom=Math.min(c.at(x,z),y)-.18;
  shell(b,x,z,bottom,y+ht,.145,.098,post,8);
  block(b,f,-.147,.147,-.03,.31,-.148,.148,iron);
  for(const t of [ht-1.1,ht-.49]){
    block(b,f,-.127,.127,t,t+.084,-.125,.125,dark);
  }
  const elbow=f.point(0,ht+.25,.44),tip=f.point(0,ht+.66,1.86);
  beam(b,f.point(0,ht-.69),elbow,.061,.06,iron);
  beam(b,elbow,tip,.061,.06,iron);
  beam(b,f.point(0,ht-1),f.point(0,ht+.37,.89),.035,.035,zinc);
  block(b,f,-.185,.185,ht+.56,ht+.705,1.65,2.44,iron);
  block(b,f,-.153,.153,ht+.517,ht+.56,1.68,2.41,light);
  beam(b,f.point(0,ht-.21,-.82),f.point(0,ht-.21,.83),.055,.065,iron);
  for(const d of [-.74,.02,.77]){
    block(b,f,-.051,.051,ht-.17,ht-.02,d-.053,d+.053,dark);
    block(b,f,-.075,.075,ht-.106,ht-.062,d-.074,d+.074,rim);
  }
  if(chain)chain.push(f);
}
function wires(c,poles){
  for(let i=1;i<poles.length;i++)for(const d of [-.74,.02,.77]){
    const a=poles[i-1].point(0,8.1,d),b=poles[i].point(0,8.1,d);
    let p=a;
    const sag=Math.min(.86,Math.hypot(a[0]-b[0],a[2]-b[2])*.015);
    for(let j=1;j<=8;j++){
      const t=j/8,q=a.map((x,k)=>mix(x,b[k],t));q[1]-=4*sag*t*(1-t);
      beam(c.b,p,q,.023,.023,iron);p=q;
    }
  }
}
// OSM stair alignments 403078804/5 and 403235665/8. Each flight is
// measured down to the footpath on the lower street, not down to river level.
function stairs(c,walks,z,start,x1,z1){
  const [x,y,v]=asphalt(z,start,.135);
  const width=1.57,dx=x1-x,dz=z1-v,L=Math.hypot(dx,dz);
  const lo=c.at(x1,z1)+.095,drop=y-lo;
  if(L<1.6||drop<.32)return;
  const n=Math.max(2,Math.ceil(drop/.175));
  const cap=.65,len=Math.max(L,cap+n*.262);
  const point=(s,q,h)=>[x+(s*dx-q*dz)/L,y+h,v+(s*dz+q*dx)/L];
  const depth=s=>drop*clamp((s-cap)/(len-cap));
  function slab(u,k,h){
    const a=point(u,-width/2,h),b=point(u,width/2,h),m=point(k,-width/2,h),v=point(k,width/2,h);
    c.b.quad(a,b,v,m,cold);
    beam(c.b,rise(m,-.014),rise(v,-.014),.044,.04,light);
    c.b.quad(m,v,riseAt(v),riseAt(m),post);
    function riseAt(p){return [p[0],p[1]-drop/n-.025,p[2]];}
    for(const q of [-width/2,width/2]){
      const p=point(u,q,h),r=point(k,q,h);
      const toe=([a,b,d])=>[a,Math.min(b-.34,c.at(a,d)-.05),d];
      c.b.quad(p,r,toe(r),toe(p),post);
    }
  }
  slab(-.1,cap,0);
  for(let i=0;i<n;i++)slab(mix(cap,len,i/n),mix(cap,len,(i+1)/n),-drop*(i+1)/n);
  for(const q of [-.73,.73]){
    const count=Math.ceil(len/1.39);
    for(let i=0;i<=count;i++){
      const s=len*i/count,foot=point(s,q,-depth(s));
      beam(c.b,rise(foot,-.13),rise(foot,.98),.051,.053,iron);
      if(i<count){
        const t=len*(i+1)/count;
        for(const h of [.52,.98])beam(c.b,point(s,q,h-depth(s)),point(t,q,h-depth(t)),.054,.052,h>.9?rim:iron);
      }
    }
  }
  const coord=(u,r)=>[((u-x)*dx+(r-v)*dz)/L,((r-v)*dx-(u-x)*dz)/L];
  walks.push({lift:0,contains(u,r){const [i,q]=coord(u,r);return i>=0&&i<len&&Math.abs(q)<=width/2;},
    heightAt(u,r){return y-depth(coord(u,r)[0]);}});
}

export function approachObjects(c,scene,{Triangles,texture,collision,sideLevel}){
  const walks=[],b=c.b;
  c.collision=collision;c.detail=fn=>fn(c.b);c.signs=scene;
  const boards=streetBoards(c),sign=boards.sign;
  direction(c,Triangles,texture);
  for(const [s,side,add,k,w]of [[850.5,-1,2.42,'blue',2.21],[882.5,1,2.65,'blue',2.27],[1060.5,1,2.61,'blue',2.08]]){
    const q=side*(width(s,side)+add),[x,h,z]=asphalt(s,q,.165);
    shelter(c,sign,x,z,h,side>0?274:94,w,k,-side);
  }
  // At Gastello the blue shelter faces the red-roofed workshop.
  shelter(c,sign,169.6,847.6,c.at(169.6,847.6)+.21,151,2.5,'blue');
  for(const z of [857.7,1028.1,1255.7]){
    for(const d of [-1,1]){
      const s=z+d*2.37,q=d*(width(s,d)+pavement(s,d)+.28),[x,h,v]=asphalt(s,q);
      pole(c,sign,x,v,d<0?355:175,'cross',h);
    }
  }
  for(const [x,z,a,type]of [[206.1,836.6,233,'cross'],[214.16,845.99,53,'cross'],[182.6,915,165,'priority'],
    [269.3,986.4,260,'yield'],[281.85,946.7,357,'priority'],[300.82,1018.5,179,'priority'],
    [295.9,1368,176,'priority'],[292.87,1386.2,226,'yield'],[310.2,1382,180,'40']]){
    const [s,q]=station(x,z);
    pole(c,sign,x,z,a,type,Math.abs(q)<11&&s>833?roadHeight(s):c.at(x,z));
  }
  // The stacked plates face the driver leaving the red gabled house.
  const warning=frame(224, c.at(224,837.5),837.5,234);
  beam(b,warning.point(0,-.22),warning.point(0,3.89),.086,.087,iron);
  for(const [k,h,r]of [['40',2.04,.75],['passing',2.9,.75],['bend',3.81,.89]])
    plate(c,warning,0,h,sign,k,r,r);
  const feeder=[];
  for(const [x,z]of [[196.8,910.7],[193.4,888.6],[192.1,872.6],[221.8,840.26],[252.9,816.3]]){
    const f=frame(x,c.at(x,z),z,70);
    beam(b,f.point(0,-.21),f.point(0,8.52),.15,.15,post);
    beam(b,f.point(-.88,8.09),f.point(.88,8.09),.061,.078,iron);
    for(const u of [-.74,.02,.77])block(b,f,u-.056,u+.056,8.08,8.23,-.06,.06,zinc);
    feeder.push(f);
  }
  wires(c,feeder);
  const line=[];
  for(const z of [836.3,880,916.1,951.6]){
    const [x,h,v]=asphalt(z,-width(z,-1)-.92,.02);
    lantern(c,x,v,h,94,8.12,line);
  }
  wires(c,line);line.length=0;
  for(const z of [1033.4,1082,1127,1174,1218,1261]){
    const d=1,[x,h,v]=asphalt(z,d*(width(z,d)+pavement(z,d)+.22));
    lantern(c,x,v,h,270,8.12,line);
  }
  wires(c,line);line.length=0;
  for(const [x,z,a]of [[157,856.73,156],[194,843,149],[226.68,822.77,143],[252.8,802.8,150]]){
    lantern(c,x,z,c.at(x,z),a,8.12,line);
  }
  wires(c,line);
  for(const [z,d,x,v]of [[857.8,-1,254.07,858.53],[857.8,1,303.86,856.76],
    [1028.2,-1,279.4,1035.1],[1028.2,1,313.5,1025.5],[1103.95,1,315.14,1106.76]]){
    stairs(c,walks,z,d*(width(z,d)+pavement(z,d)-.04),x,v);
  }
  boards.finish();
  return walks;
}
