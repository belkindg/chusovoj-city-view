// Постройки юго-восточнее Скального. Контуры по OpenStreetMap, площадки
// по спутниковым снимкам. Видимых панорам здесь нет, проёмы условны.
import { block, plane, wallFrame } from './architecture.js';
import { beam, shell } from './plant.js';
import { entry, gable, levels, metal, mix, pad, paint, shadow, solid, tone, xz, zinc } from './newtown_forms.js';
import { popovaShed } from './city_outskirts_popova.js';

export const cityOutskirtsIds=new Set(['232717036-shed','672785608','1524347002']);

export function cityOutskirtsPrepare(data){
  // Remove generated crowns over a gravel entrance, the transformer yard
  // and the little footpath south of the shed. Keep the adjoining trees.
  data.trees=data.trees.filter(([x,z])=>!(
    x===11058.6&&z===-5365.5 || x===11057.3&&z===-5339.3 ||
    x===11557.2&&z===-5572.1 ||
    x===-153.3&&z===-2164.3 || x===-154.4&&z===-2165.1
  ));
  data.trees.push(
    [-155.7,-2165.93,1.55,6,2],[-156.47,-2165.63,1.17,6,4],
    [-151.12,-2169.07,1.04,6,5],[-153.1,-2173.36,.92,6,1],
    [-155.73,-2179.82,.87,6,3],[-156.48,-2181.87,1.13,6,0],
    [-160.85,-2189.17,1.95,6,1],[-163.76,-2189.31,1.49,6,2],
    [11033.34,-5358.26,2.11,6,3],[11036.7,-5353.51,1.97,6,1],
    [11048.42,-5341.6,2.31,6,4],[11051.61,-5337.77,2.14,6,3],
    [11066.7,-5339.45,2.04,6,5],[11073.56,-5347.67,1.73,6,2],
    [11035.9,-5395.78,6.37,1,0],[11038.38,-5394.93,3.07,6,2],
    [11051.74,-5404.24,8.85,1,4],[11055.23,-5403.07,6.42,1,0],
    [11039.91,-5399.44,9.64,1,3],[11047.1,-5402.75,10.83,1,2],[11042.8,-5401.34,4.36,1,0],
    [11534.14,-5564.38,14.51,1,3],[11531.31,-5559.3,11.81,1,0],
    [11528.34,-5567.65,15.66,1,1],[11522.43,-5563.4,13.14,1,5],
    [11551.7,-5552.24,16.09,1,2],[11555.27,-5548.71,13.45,1,4],
    [11560.71,-5553.41,11.58,1,1],[11565.62,-5549.7,14.42,1,0],
    [11537.13,-5590.47,9.74,2,1],[11544.74,-5589.14,4.38,5,4],
    [11534.11,-5589.86,2.42,6,0],[11566.5,-5563.25,1.46,6,4],
    [11530.35,-5587.04,1.78,6,2],[11533.4,-5586.41,1.56,6,1],
    [11573.86,-5559.79,1.66,6,0],[11571.7,-5554.17,2.06,6,0],[11565.35,-5577.01,1.84,6,2]
  );
}

// Floor height at a door or at a piece of equipment, relative to the wall.
function level(c,f,u,d=0){
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}
function louvre(c,f,u,h,w=1.35,height=.96){
  const a=u-w/2,r=u+w/2;
  block(c.b,f,a-.071,r+.071,h-.083,h+height+.08,-.029,.075,zinc);
  plane(c.b,f,a,r,h,h+height,.086,shadow);
  c.detail(n=>{
    for(let y=h+.057;y<h+height;y+=.12)
      plane(n,f,a,r,y,y+.054,.103,paint('#7a8582'));
  });
}

function gate(c,f,u,w,h,col){
  const a=u-w/2,r=u+w/2;
  const y=Math.max(...[a,u,r].map(v=>level(c,f,v,.2)))+.116;
  const roof=y+h;
  block(c.b,f,a-.138,r+.138,y-.08,roof+.13,-.038,.095,shadow);
  plane(c.b,f,a,r,y,roof,.123,paint(col));
  plane(c.b,f,u-.03,u+.03,y,roof,.14,shadow);
  c.detail(n=>{
    for(let i=a+.094;i<r;i+=.171)plane(n,f,i,i+.035,y+.06,roof-.06,.143,tone(col,.77));
    for(const k of [a+.08,u+.055])for(const z of [y+.16,roof-.19])
      plane(n,f,k,k+w/2-.144,z,z+.082,.159,metal);
    for(const k of [u-.178,u+.178])block(n,f,k-.027,k+.027,y+.98,y+1.34,.15,.22,zinc);
  });
  // The uphill jamb fixes the sill. The apron meets the lower corner by a wedge.
  const path=([u,d])=>f.point(u,d<.25?y:level(c,f,u,d)+.091,d);
  const [p,q,r1,s]=[[a-.21,.14],[r+.21,.14],[r+.32,3.28],[a-.32,3.28]].map(path);
  c.b.quad(p,q,r1,s,paint('#999890'));
  for(const [a,b]of [[p,s],[q,r1]])c.b.quad(a,b,[b[0],b[1]-.5,b[2]],[a[0],a[1]-.5,a[2]],paint('#736f68'));
}

// Shape the small unpaved links directly against the existing road ends.
function strip(c,points,w,color,lift){
  const edges=points.map((p,i)=>{
    const f=wallFrame(points[Math.max(i-1,0)],points[Math.min(i+1,points.length-1)],0);
    const d=Array.isArray(w)?w[i]:w;
    return [-.5,.5].map(t=>[p[0]+t*f.nx*d,p[1]+t*f.nz*d]);
  });
  for(let i=1;i<edges.length;i++){
    const [l,r]=edges[i-1],[a,b]=edges[i];
    pad(c,[l,r,b,a],color,lift);
  }
}

// Fence follows OSM way 672786287. The survey ends at the two corners
// of the switch house. Leave the other three walls accessible from outside.
function perimeter(c,front){
  const corners=[[11061.1,-5391.4],[11086.91,-5362.38],[11057.7,-5336.56],[11031.84,-5365.62],[11041.2,-5373.9]];
  const green=paint('#596961'),base=paint('#827f76'),steel=paint('#697572');
  const side=(a,b,gate=false)=>{
    const f=wallFrame(a,b,0),w=f.length,span=gate?2:Math.ceil(w/2.86);
    const pt=(u,h,d=0)=>f.point(u,level(c,f,u)+h,d);
    for(let i=0;i<=span;i++){
      const u=w*i/span;
      if(i===span&&b!==corners[4] || gate&&i===1)continue;
      beam(c.b,pt(u,-.32),pt(u,2.27),.126,.132,gate?green:base);
    }
    for(let i=0;i<span;i++){
      const l=w*i/span,r=w*(i+1)/span;
      for(const h of [.14,2.087])beam(c.b,pt(l,h),pt(r,h),.069,.072,green);
      if(gate){
        c.b.quad(pt(l+.055,.165),pt(r-.043,.165),pt(r-.043,1.28),pt(l+.055,1.28),green);
        beam(c.b,pt(l+.033,1.28),pt(r-.041,1.28),.093,.062,metal);
        beam(c.b,pt(i?l+.031:r-.031,.15),pt(i?l+.031:r-.031,2.082),.084,.082,metal);
      }
      c.detail(n=>{
        const lo=gate?1.29:.16;
        for(let u=l+.167;u<r-.044;u+=.182)
          n.quad(pt(u-.011,lo),pt(u+.011,lo),pt(u+.011,2.06),pt(u-.011,2.06),steel);
        for(let h=lo+.19;h<2.06;h+=.256)
          n.quad(pt(l,h),pt(r,h),pt(r,h+.019),pt(l,h+.019),steel);
        if(gate)for(let u=l+.124;u<r-.05;u+=.18)
          n.quad(pt(u,.18,.029),pt(u+.044,.18,.029),pt(u+.044,1.254,.029),pt(u,1.254,.029),metal);
      });
    }
    c.collision.insert([[[0,-.075],[w,-.075],[w,.075],[0,.075]].map(([u,d])=>xz(f.point(u,0,d)))]);
  };
  const [a,b,d,e,g]=corners;
  side(a,b);side(b,d);
  const from=mix(d,e,.493),to=mix(d,e,.637);
  side(d,from);side(from,to,true);side(to,e);side(e,g);
  const center=mix(from,to,.5);
  strip(c,[[11036.79,-5347.62],[11039.85,-5350.31],center,xz(front.point(31,0,16.9))],[3.54,3.91,5.09,4.46],'#a69a81',.067);
}

const cast=paint('#586363'),rail=paint('#7f8581'),enamel=paint('#bdc7bf');
function bank(c,f,u,d){
  // Paired silhouettes on separate concrete beds, each bearing on its own level.
  const y=Math.max(...[-3.3,3.3].map(i=>level(c,f,u+i,d-3.25)))+.22;
  const box=(a,b,h,k,l,r,col)=>block(c.b,f,u+a,u+b,y+h,y+k,d+l,d+r,col);
  box(-3.48,3.48,-1.29,0,-3.43,3.43,paint('#a7a59a'));
  box(-2.89,2.89,.014,.092,-2.87,2.87,paint('#777b74'));
  box(-2.36,2.36,.11,.39,-1.69,1.69,cast);
  box(-1.95,1.95,.39,3.28,-1.22,1.22,rail);
  box(-2.08,2.08,3.19,3.4,-1.34,1.34,cast);
  for(const z of [-1,1]){
    box(-1.85,1.85,.75,2.9,z*1.48-.195,z*1.48+.195,cast);
    c.detail(n=>{
      for(let i=-1.74;i<1.79;i+=.236)
        block(n,f,u+i-.037,u+i+.038,y+.74,y+2.94,d+z*1.5-.26,d+z*1.5+.26,zinc);
    });
  }
  for(const i of [-1.25,0,1.25]){
    const [x,h,z]=f.point(u+i,y+3.36,d+.34);
    shell(c.b,x,z,h,h+1.12,.205,.076,paint('#423a35'),7);
    c.detail(n=>{
      for(let j=.21;j<1;j+=.143)
        shell(n,x,z,h+j,h+j+.064,.235-j*.068,.167-j*.068,paint('#695344'),7);
    });
  }
  beam(c.b,f.point(u-1.82,y+3.96,d-.71),f.point(u+1.82,y+3.96,d-.71),.57,.58,zinc);
  for(const x of [-1.39,1.39])beam(c.b,f.point(u+x,y+3.31,d-.71),f.point(u+x,y+4,d-.71),.109,.126,cast);
  c.collision.insert([[[-3.48,-3.43],[3.48,-3.43],[3.48,3.43],[-3.48,3.43]].map(([x,z])=>xz(f.point(u+x,0,d+z)))]);
  return y;
}

function portal(c,f,u,d,w,h){
  const floor=level(c,f,u,d);
  const p=(x,y,z=0)=>f.point(u+x,floor+y,d+z);
  for(const x of [-w/2,w/2]){
    const y=level(c,f,u+x,d)-floor;
    block(c.b,f,u+x-.46,u+x+.46,floor+y-.39,floor+y+.47,d-.57,d+.57,zinc);
    for(const z of [-.24,.24])beam(c.b,p(x,y,z),p(x,h+.07,z),.168,.144,cast);
    c.detail(n=>{
      for(let k=1;k<h;k++)beam(n,p(x,k-.8,k%2?.24:-.24),p(x,k,k%2?-.24:.24),.072,.058,rail);
    });
  }
  for(const t of [h-.47,h])beam(c.b,p(-w*.56,t),p(w*.56,t),.207,.158,cast);
  for(let i=0;i<14;i++){
    const x=(i/14-.5)*w;
    beam(c.b,p(x,h-(i%2?.47:0)),p(x+w/14,h-(i%2?0:.47)),.072,.094,rail);
  }
  for(const x of [-w*.308,0,w*.308]){
    const [a,y,b]=p(x,h-.53);
    shell(c.b,a,b,y-1.31,y,.118,.115,enamel,6);
    c.detail(n=>{
      for(let j=.12;j<1.25;j+=.164)shell(n,a,b,y-j-.08,y-j,.182,.12,cast,6);
    });
  }
}

function station(c,ring){
  const Y=levels(c.at,ring).base,eave=5.24;
  const [end,front,sw,back]=solid(c,ring,Y,eave,'#d2d0bf','plaster',.53,'#87857c');
  gable(c,ring,Y,eave,1.53,'#929fa4','#c7c8bd',1,0,.36);
  gate(c,sw,5.52,3.19,3.26,'#697c83');
  entry(c,sw,1.69,-1.46,1.11,2.14,'#53666a',0,true);
  entry(c,end,4.43,-1.26,1.59,2.31,'#526169',0,false);
  for(const face of [front,back]){
    for(const u of [2.13,6.56,10.98,15.44,19.87,24.28])
      louvre(c,face,u,3.54,1.88,.91);
    for(let i=0;i<=6;i++){
      const x=.148+(face.length-.296)*i/6;
      block(c.b,face,x-.116,x+.116,.43,eave,-.029,.113,paint('#b7b6a9'));
    }
    block(c.b,face,-.096,face.length+.096,4.94,5.16,-.038,.156,paint('#7e9199'));
  }
  for(const u of [3.28,13.26,23.27]){
    entry(c,front,u,-1.62,1.64,2.37,'#63757b',0,false);
  }
  for(const face of [end,sw])louvre(c,face,face.length*.5,5.03,1.17,.57);
  const lot=(points,color,lift)=>pad(c,points.map(([u,d])=>xz(front.point(u,0,d))),color,lift);
  lot([[.16,-.12],[26.45,-.12],[28.38,3.7],[26.12,13.12],[2.14,13.86],[.41,8.03]],'#aaa897',.052);
  lot([[26.36,-9.87],[28.24,-10.96],[35.7,-10.15],[37.55,-4.66],[35.65,-.25],[26.28,-.25]],'#a89d83',.056);
  lot([[26.42,-.19],[25.53,10.44],[22.23,13.64],[23.05,18.74],[33.56,19.12],[34.27,14.18],[31.39,10.13],[30.64,-.14]],'#a99477',.071);
  // Narrow fork from the western loop to the blank end of the hall.
  strip(c,[[10998.62,-5389.4],[11004.38,-5384.81],[11012.15,-5380.43],[11018.97,-5379.97],[11028.01,-5380.17],[11033.02,-5378.97]],[3.06,3.24,3.12,3.26,4.54,5.23],'#b2a284',.072);
  perimeter(c,front);
  for(const u of [7.18,19.28]){
    const bed=bank(c,front,u,8.96);
    portal(c,front,u,3.04,8.23,5.78);
    portal(c,front,u,30.63,9.15,8.67);
    const p=(x,d,h)=>front.point(x,level(c,front,x,d)+h,d);
    for(const k of [-1,0,1]){
      const lowPole=front.point(u+k*8.23*.308,level(c,front,u,3.04)+3.94,3.04);
      const bush=front.point(u+k*1.25,bed+4.48,9.3);
      const elbow=mix(lowPole,bush,.41);elbow[1]-=.47;
      beam(c.b,lowPole,elbow,.047,.047,shadow);
      beam(c.b,elbow,bush,.047,.047,shadow);
      const x=u+k*9.15*.308;
      const low=level(c,front,x,23.1);
      block(c.b,front,x-.34,x+.34,low-.28,low+.37,22.72,23.48,zinc);
      beam(c.b,p(x,23.1,.34),p(x,23.1,2.46),.217,.243,metal);
      const [a,y,b]=p(x,23.1,2.38);
      shell(c.b,a,b,y,y+1.27,.16,.119,cast,7);
      const pole=front.point(x,level(c,front,u,30.63)+6.83,30.63),other=p(x,23.1,3.6);
      const mid=mix(pole,other,.5);mid[1]-=.67;
      beam(c.b,pole,mid,.043,.043,shadow);
      beam(c.b,mid,other,.043,.043,shadow);
    }
    beam(c.b,p(u-3.18,23.1,2.26),p(u+3.18,23.1,2.26),.123,.123,cast);
  }
}

// Only the short reach crossing the gravel access is shown. It narrows
// into the vegetation at both edges of the clearing.
function crossing(c){
  const brook=[[11530.4,-5588.1],[11534.4,-5587.54],[11537.67,-5585.68],
    [11542.72,-5583.97],[11545.98,-5583.86],[11548.13,-5583.18],[11551.77,-5582.81],
    [11555.02,-5580.16],[11557.9,-5578.04],[11561.7,-5576.82],[11565.46,-5573.82],
    [11567.25,-5569.22],[11569.96,-5566.18],[11570.37,-5561.38],[11572.83,-5559.14]];
  const widths=[.16,.87,1.07,1.42,1.08,1.26,1.67,1.33,1.29,1.84,2.04,2.29,1.75,.79,.14];
  strip(c,brook,widths.map(w=>w+.93),'#706749',.044);
  strip(c,brook,widths,'#435e59',.067);
  const axis=wallFrame([11558.7,-5586.5],[11549.7,-5570.56],0);
  const p=(u,d,h=0)=>axis.point(u,level(c,axis,u,d)+h,d);
  strip(c,[xz(p(-.65,0)),xz(p(3,0)),xz(p(7.2,0)),xz(p(11.53,0)),xz(p(15.21,0)),xz(p(17.3,0))],
    [3.47,3.38,3.31,3.45,4.09,5.08],'#aba088',.095);
  for(const side of [-1,1]){
    const track=[-.47,3.07,7.21,11.51,15.27,17.86].map((u,i)=>xz(p(u,side*(.79+i*.024))));
    strip(c,track,[.46,.56,.61,.68,.74,.53],'#9f927b',.113);
  }
  const l=5.15,r=9.7;
  // Low concrete coping at each side of the culvert. Keep the lane free.
  for(const d of [-1.82,1.82]){
    const a=p(l,d,.116),b=p(r,d,.116);
    beam(c.b,a,b,.344,.353,paint('#bab9ab'));
    const u=(l+r)/2,d1=d+Math.sign(d)*.182;
    const mid=p(u,d1,.01);
    for(let i=0;i<8;i++){
      const point=t=>[mid[0]-axis.nz*.43*Math.cos(t),mid[1]+.25*Math.sin(t),mid[2]+axis.nx*.43*Math.cos(t)];
      c.b.face(mid,point(i*Math.PI/8),point((i+1)*Math.PI/8),paint('#253437'));
    }
  }
}

function streamHouse(c,ring){
  const Y=levels(c.at,ring).base;
  const [nw,front,side,end]=solid(c,ring,Y,3.37,'#bebbb0','plaster',.56,'#747873');
  gable(c,ring,Y,3.37,1.41,'#c2c7c3','#d6d5cb',0,0,.31);
  gate(c,front,3.86,2.93,2.77,'#707e7c');
  louvre(c,front,3.41,3.37,.89,.46);
  entry(c,side,2.23,-1.07,1.05,2.07,'#5e6c68',0,true);
  louvre(c,side,6.42,2.04,1.33,.76);
  louvre(c,nw,3.27,2.14,1.54,.67);
  louvre(c,end,3.36,3.38,.76,.41);
  for(const f of [side,nw]){
    for(const u of [.123,f.length-.123])block(c.b,f,u-.076,u+.076,.448,3.35,-.041,.116,paint('#e1dece'));
    block(c.b,f,-.082,f.length+.082,3.13,3.31,-.045,.114,zinc);
  }
  // Continuous rings share their vertices across the slope of the clearing.
  const edge=[[11536.92,-5562.18],[11535.96,-5565.39],[11538.1,-5568.04],[11539.04,-5570.67],
    [11543.63,-5575.64],[11547.79,-5576.13],[11552.74,-5573.5],[11553.18,-5572.68],
    [11555.64,-5570.58],[11556.55,-5568.77],
    [11557.04,-5565.01],[11555.07,-5560.38],[11553.7,-5559.41],[11551.68,-5559.28],[11548.57,-5557.29],
    [11543.18,-5556.12],[11540.05,-5559.17]];
  const middle=[11546.2,-5566.15],gravel=paint('#a8a598');
  const at=([x,z])=>[x,c.at(x,z)+.064,z];
  let prev;
  for(let i=1;i<=4;i++){
    const loop=edge.map(p=>at(mix(middle,p,i/4)));
    for(let j=0;j<loop.length;j++){
      const k=(j+1)%loop.length;
      if(prev)c.paving.quad(prev[j],loop[j],loop[k],prev[k],gravel);
      else c.paving.face(at(middle),loop[j],loop[k],gravel);
    }
    prev=loop;
  }
  crossing(c);
}

export function cityOutskirtsModel(c,key,ring){
  if(key==='232717036-shed')popovaShed(c,ring);
  else if(key==='672785608')station(c,ring);
  else if(key==='1524347002')streamHouse(c,ring);
}
