import * as THREE from 'three';
import { wallFrame, block, plane, windowAt, doorAt, hippedRoof, renderSign } from './architecture.js';
import { worksMaterial, cladding } from './plant_finish.js';
import { hallDetails } from './plant_halls.js';
import { beam, pipe, railing, shell } from './plant.js';
import { furniture } from './municipal.js';
import { addVehicle } from './vehicles.js';
import { pavement } from './east_yards.js';
import { plan, local, azimuth, squareHeight, roadQ, stairTop, halfLanding, stairLow, floorAt, passengerIds } from './station_plan.js';

// North: 2025 upper and lower street panoramas. South: platform photographs
// by D. Sasin, Fotogoroda and FotoPlaneta from the local photo collection.
const c=v=>new THREE.Color(v);
const brick=c('#ad5237'),red=c('#8a3b29'),light=c('#c26b45'),ash=c('#aa9987'),stone=c('#dfc5a3');
const glass=c('#405662'),glass2=c('#40504d'),dark=c('#393634'),white=c('#f4eddb'),iron=c('#414e54');
const roof=c('#275954'),ridge=c('#3b7168'),zinc=c('#aab0aa'),amber=c('#e8ac39'),slate=c('#474648');
const yard=c('#898986'),path=c('#b3a89c'),road=c('#64686b'),cream=c('#ecddc3'),blue=c('#22649c');
const portalY=squareHeight+.22;
const point=(s,q,y)=>{const [x,z]=plan(s,q);return [x,y,z];};
const rect=(a,d,f,k)=>[plan(a,f),plan(d,f),plan(d,k),plan(a,k)];
const up=([x,y,z],h)=>[x,y+h,z];
const post=(b,s,q,y,h,w,tone)=>beam(b,point(s,q,y),point(s,q,h),w,w,tone);
const faces=(shape,y)=>shape.map((p,i)=>wallFrame(p,shape[(i+1)%shape.length],y));
const face=(left,right,q,y=portalY)=>wallFrame(plan(left,q),plan(right,q),y);
const line=(b,f,y,h,d,paint,l=-.04,r=f.length+.04)=>block(b,f,l,r,y,y+h,-.021,d,paint);
const sign=(g,f,x,y,d,text,w,h,back,ink)=>renderSign(g,f,x,y,d,text,w,h,back,ink,'street');
const rod=(b,a,d,r,tone)=>pipe(b,[a,d],r,tone,10,true);
const wrap=(b,f,lo,hi,tone,mat='brick',l=0,r=f.length,d=0)=>{
  const p=f.point;
  b.quad(p(l,lo,d),p(r,lo,d),p(r,hi,d),p(l,hi,d),tone,cladding(mat,l,r,lo,hi));
};
function wall(b,f,h,paint=brick,lo=-1.27,mat='brick'){
  wrap(b,f,lo,h,paint,mat);
  if(lo<.1)line(b,f,lo,.431-lo,.073,ash);
  line(b,f,h-.257,.192,.173,paint===brick?red:ash);
  line(b,f,h-.072,.11,.257,stone);
  if(paint===brick)for(let s=.184;s<f.length-.07;s+=.268)block(b,f,s-.069,s+.069,h-.436,h-.221,.017,.124,light);
}
function cap(b,f,s,base,w,rise,d,depth,tone,segments=24){
  const p=f.point;
  const curve=(theta,z,dr)=>p(s+(w/2+dr)*Math.cos(theta),base+(rise+dr)*Math.sin(theta),z);
  for(let i=0;i<segments;i++){
    const a=Math.PI*i/segments,k=Math.PI*(i+1)/segments;
    const inner=t=>curve(t,d,0),outer=t=>curve(t,d,depth);
    if(tone===roof) b.face(f.point(s,base,d-.156),curve(a,d-.156,0),curve(k,d-.156,0),brick);
    b.quad(inner(a),inner(k),outer(k),outer(a),tone);
    b.quad(outer(a),outer(k),curve(k,d-.102,depth),curve(a,d-.102,depth),tone);
  }
}
function archGlass(b,f,u,y,w,rise,d,divisions){
  const p=f.point;
  for(let i=0;i<24;i++){
    const pt=k=>p(u+w*.5*Math.cos(k*Math.PI/24),y+rise*Math.sin(k*Math.PI/24),d);
    b.face(p(u,y,d),pt(i),pt(i+1),glass2);
  }
  cap(b,f,u,y,w,rise,d+.096,.12,stone);
  for(let i=1;i<divisions;i++){
    const span=2*i/divisions-1,h=rise*Math.sqrt(1-span*span),t=i%3===0?.09:.033,x=u+w*.5*span;
    block(b,f,x-t,x+t,y-.021,y+h,d,d+.1,white);
  }
  for(const dy of [.47,1.12])if(dy<rise-.16){
    const a=w/2*Math.sqrt(1-(dy/rise)**2);
    block(b,f,u-a,u+a,y+dy,y+dy+.059,d,d+.069,white);
  }
}
function bay(b,f,u,low,h,arched=true,depth=.068,tall=false){
  const w=tall?1.74:1.418;
  plane(b,f,u-w/2-.17,u+w/2+.17,low-.147,low+h+.152,depth-.012,red);
  windowAt(b,f,u,low,w,h,depth,white,Math.floor(u*4)%3?glass2:glass,{panes:tall?3:2,sashes:3,arch:arched});
  if(arched)cap(b,f,u,low+h,w+.272,w*.44+.139,depth+.112,.093,light,14);
}
function arcade(b,f,count,groundLevel=.932){
  const step=f.length/count;
  for(let i=0;i<count;i++){
    const u=step*(i+.5);
    bay(b,f,u,groundLevel,2.72,false,.062,true);
    bay(b,f,u,4.47,1.5,true,.063,true);
    for(const d of [-1,1]){
      const x=u+d*(step/2-.125);
      block(b,f,x-.123,x+.123,.36,6.352,-.02,.247,stone);
      block(b,f,x-.15,x+.15,.51,.66,-.02,.35,ash);
    }
    cap(b,f,u,6.27,step-.478,1.096,.254,.239,stone);
    // Scalloped parapet caps the green sheet-metal eave.
    cap(b,f,u,6.35,step-.33,1.268,.297,.145,roof);
  }
}
function clockTurret(b){
  const y=portalY+.78;
  const levels=[[9.17,2.38],[12.39,2.38],[12.49,2.71],[12.73,2.71],[13.32,2.27],[13.94,1.84],[14.56,1.31],[15.03,.67],[15.19,.135]];
  const square=(h,w)=>[[-w,-w],[w,-w],[w,w],[-w,w]].map(([s,q])=>point(s,q+8.76,h+y));
  for(let j=1;j<levels.length;j++){
    const a=square(...levels[j-1]),d=square(...levels[j]);
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      b.quad(a[i],a[k],d[k],d[i],j===1?brick:j===2||j===3?white:slate,cladding(j===1?'brick':'roof',0,5,0,2));
      if(j>3)beam(b,a[i],d[i],.054,.065,zinc);
    }
  }
  post(b,0,8.76,y+15.06,y+15.47,.19,iron);
  for(const f of [face(-2.38,2.38,6.38),face(2.38,-2.38,11.14)]){
    const p=f.point,u=2.38,h=12.33;
    rod(b,p(u,h,.008),p(u,h,.169),.564,iron);
    pipe(b,[p(u,h,.176),p(u,h,.208)],.489,cream,32,true);
    for(let i=0;i<12;i++){
      const tick=(r,z)=>p(u+r*Math.sin(i*Math.PI/6),h+r*Math.cos(i*Math.PI/6),z);
      beam(b,tick(.378,.221),tick(.466,.221),.037,.031,dark);
    }
    beam(b,p(u,h,.232),p(u-.189,h+.121,.232),.044,.046,dark);
    beam(b,p(u,h,.246),p(u+.28,h+.21,.246),.033,.036,dark);
  }
}
function mainHall(b,g){
  const shape=rect(-5.85,5.85,0,16.82),ends=faces(shape,portalY);
  for(const side of [1,3])wall(b,ends[side],9.34);
  for(const i of [0,2]){
    const f=ends[i],p=f.point,u=f.length/2,platform=i===2;
    wall(b,f,9.34);
    for(const x of [.63,f.length-.63]){
      block(b,f,x-.62,x+.62,.34,9.22,-.06,.316,brick);
      for(let h=.76;h<6.91;h+=.59)block(b,f,x-.652,x+.652,h,h+.075,.29,.373,red);
      for(let j=0;j<3;j++)block(b,f,x-.69-j*.044,x+.69+j*.044,8.53+j*.232,8.685+j*.232,.287,.421+j*.079,light);
      for(const h of [2.92,5.24])beam(b,p(x,h,.3),p(x,h+.25,.764),.155,.173,zinc);
    }
    for(const x of [u-3.293,u+3.293]){
      windowAt(b,f,x,.823,1.591,4.28,.115,white,glass2,{panes:2});
      for(let y=1.53;y<5;y+=.709)line(b,f,y,.054,.21,white,x-.8,x+.8);
    }
    // Glazed doors, transoms and fanlight. A brick mullion separates
    // each side of the fanlight from the three central panes.
    wrap(b,f,.633,5.12,glass,'glass',u-1.88,u+1.88,.114);
    for(let j=-2;j<=2;j++)block(b,f,u+j*.94-.047,u+j*.94+.047,.63,5.13,.11,.248,white);
    for(const h of [.633,2.8,3.49,4.267,5.081])line(b,f,h,.067,.23,white,u-1.94,u+1.94);
    for(const s of [-1,1]){
      beam(b,p(u+s*.823,1.277,.255),p(u+s*.057,.777,.255),.062,.069,white);
      rod(b,p(u+s*.44,1.934,.214),p(u+s*.44,1.934,.251),.11,amber);
    }
    archGlass(b,f,u,6.233,8.696,1.788,.138,8);
    for(const v of [-1,1])block(b,f,u+v*2.169-.333,u+v*2.169+.333,6.1,7.79,.223,.268,brick);
    block(b,f,u-2.92,u+2.92,5.18,6.23,.11,.318,platform?cream:red);
    sign(g,f,u,5.704,.329,platform?'ЧУСОВСКАЯ':'ВОКЗАЛ',5.71,1,platform?'#f3e6cb':'#963421',platform?'#204477':'#fff6e1');
    if(!platform)sign(g,f,u,6.81,.375,'РЖД',2.103,.796,'#9a382b','#f4ebe0');
    // Segmental frontispiece and the metal arch of the porch.
    for(let j=0;j<32;j++){
      const q=t=>p(u+5.735*Math.cos(Math.PI*t/32),9.29+1.65*Math.sin(Math.PI*t/32),.164);
      b.face(p(u,9.29,.164),q(j),q(j+1),brick);
      beam(b,q(j),q(j+1),.13,.131,cream);
    }
    cap(b,f,u,6.19,9.42,2.287,.391,.32,cream,30);
    for(let j=0;j<21;j++){
      const a=j/21,k=(j+1)/21;
      const e=(a,d)=>p(u+4.84*Math.cos(Math.PI*a),6.28+2.33*Math.sin(Math.PI*a),d);
      b.quad(e(a,.35),e(a,platform?.616:1.32),e(k,platform?.616:1.32),e(k,.35),roof);
      if(!platform)beam(b,e(a,1.33),e(k,1.33),.055,.128,stone);
    }
    const front=platform?1.695:2.134;
    if(!platform){
      for(let k=0;k<5;k++)block(b,f,u-4.84,u+4.84,-.14,.679-k*.15,.05,front+k*.373,ash);
      for(const x of [u-4.42,u+4.42])railing(b,[p(x,.718,.57),p(x,.696,front),p(x,.075,3.787)],iron);
      // Accessible ramp returns along the western wing.
      const start=u+4.8,end=u+14.21;
      for(const d of [.72,2.23]){
        railing(b,[p(start,.673,d),p(end,.044,d)],iron);
        beam(b,p(start,.573,d),p(end,-.056,d),.188,.27,ash);
      }
      b.quad(p(start,.67,.72),p(end,.04,.72),p(end,.04,2.23),p(start,.67,2.23),zinc);
    }else{
      block(b,f,u-2.475,u+2.475,-1.64,.648,.023,front,ash);
      railing(b,[p(u-2.47,.653,front),p(u+2.47,.653,front)],white);
      for(const v of [-1,1]){
        for(let k=0;k<6;k++){
          const t=u+v*(2.52+k*.294);
          block(b,f,t-.17,t+.17,-1.18,.529-k*.187,.08,front,ash);
          line(b,f,.526-k*.187,.029,front+.026,amber,t-.173,t+.173);
        }
        railing(b,[p(u+v*2.44,.65,front),p(u+v*4.199,-.52,front)],white);
      }
    }
  }
  for(let i=0;i<24;i++){
    const h=(j,q)=>point(5.84*Math.cos(j*Math.PI/24),q,portalY+9.36+1.572*Math.sin(j*Math.PI/24));
    b.quad(h(i,-.168),h(i+1,-.168),h(i+1,16.982),h(i,16.982),roof,cladding('roof',i*.746,(i+1)*.746,0,16.92));
  }
  clockTurret(b);
}

function stationWings(b,g,polygon){
  // Cross-gabled ends, two low arcades and the taller eastern wing.
  const wings=[
    [-28.73,-21.4,3.24,15.57,8.23,2.45,'west'],
    [-21.41,-5.84,3.25,15.54,6.93,2.17,'low'],
    [5.84,19.11,3.58,14.72,6.93,2.17,'low'],
    [16,28.36,-1.49,16.66,8.93,2.22,'cross'],
    [28.35,40.27,-1.48,16.61,7.76,2.51,'east'],
    [40.26,48.12,-1.49,16.58,8.51,2.39,'end']
  ];
  for(const [s,t,q,k,h,rise,kind] of wings){
    const outline=rect(s,t,q,k),f=faces(outline,portalY),end=kind==='west'||kind==='end',low=kind==='low';
    for(let i=0;i<4;i++){
      const side=i%2===1,F=f[i],w=F.length;
      if(side&&!end&&kind!=='cross')continue;
      if((kind==='west'&&i===1)||(kind==='end'&&i===3))continue;
      wall(b,F,h);
      if(low){
        arcade(b,F,4,.821);
      }else if(end||side){
        const n=side?4:kind==='end'?2:1;
        for(let j=0;j<n;j++){
          const u=w*(j+.5)/n;
          for(const y of [1,4.91])bay(b,F,u,y,2.01,false,.087,n===1);
          if(i===3&&j===1)doorAt(b,F,u,.09,1.43,2.52,.179,cream,glass);
        }
        if(!side){
          const p=F.point;
          b.face(p(0,h,0),p(w/2,h+rise,0),p(w,h,0),brick);
          for(const d of [-1,1])beam(b,p(w/2+d*(w/2+.43),h-.248,.31),p(w/2,h+rise,.31),.16,.16,stone);
          rod(b,p(w/2,h+.715,.012),p(w/2,h+.715,.104),.269,red);
          rod(b,p(w/2,h+.715,.114),p(w/2,h+.715,.133),.172,dark);
        }else{
          sign(g,F,w/2,4.026,.135,'ЧУСОВСКАЯ',6.71,.85,'#f2e6cc','#214678');
        }
      }else if(kind==='cross'){
        for(let j=0;j<4;j++)for(const y of [.94,4.953])bay(b,F,w*(j+.5)/4,y,2.237,false,.063);
      }else{
        for(let j=0;j<=3;j++){
          const u=j*w/3;
          block(b,F,u-.21,u+.21,.31,6.69,0,.247,stone);
          if(j===3)break;
          for(const y of [.94,4.29])bay(b,F,u+w/6,y,2.048,y>3,.054,true);
          cap(b,F,u+w/6,6.67,w/3-.376,1.593,.243,.161,stone);
          cap(b,F,u+w/6,6.717,w/3-.258,1.645,.31,.1,roof);
        }
      }
    }
    if(end){
      for(const side of [s-.247,t+.247]){
        const u=(s+t)/2;
        const a=point(side,q-.382,portalY+h-.09),d=point(side,k+.37,portalY+h-.09);
        b.quad(a,d,point(u,k+.37,portalY+h+rise),point(u,q-.382,portalY+h+rise),roof,cladding('roof',0,k-q,0,5.27));
      }
    }else hippedRoof(b,polygon,outline,portalY+h+.025,rise,roof,'hip',brick);
    for(const x of end?[]:[s+2.77,t-3.76]){
      const z=(q+k)/2;
      beam(b,point(x-.344,z,portalY+h+1.5),point(x+.344,z,portalY+h+1.5),.83,3.58,brick);
      beam(b,point(x-.43,z,portalY+h+3.36),point(x+.43,z,portalY+h+3.36),.94,.169,iron);
    }
  }
  // The square brick vestibule projects above an open arcade on stone piers.
  const u=rect(19.1,28.36,-7.2,-1.41),ends=faces(u,portalY);
  for(const i of [0,1,3]){
    const f=ends[i];
    wall(b,f,9.18,brick,4.44);
    const n=i===0?3:1;
    for(let j=0;j<n;j++)windowAt(b,f,f.length*(j+.5)/n,5.04,i===0?1.62:2.36,3.19,.066,white,glass,{panes:3});
  }
  beam(b,point(19.02,-4.297,portalY+4.46),point(28.43,-4.297,portalY+4.46),5.913,.14,ash);
  for(const u of [19.89,27.51])for(const q of [-6.63,-2.139]){
    post(b,u,q,portalY-.34,portalY+4.73,.725,ash);
    post(b,u,q,portalY+4.03,portalY+4.33,.867,stone);
  }
  hippedRoof(b,polygon,u,portalY+9.19,2.14,roof,'hip',brick);
  const door=face(21.79,28.191,-7.243);
  block(b,door,0,6.4,4.848,8.662,0,.123,brick);
  windowAt(b,door,3.22,4.919,4.63,2.962,.173,white,glass,{panes:4});
  doorAt(b,door,3.22,4.898,1.92,2.435,.261,white,glass);
  sign(g,door,3.22,7.673,.328,'ЗАЛ ОЖИДАНИЯ',3.73,.41,'#225783','#ffffff');
}

function gallery(b,windows,g,at,collision){
  const left=21.71,right=28.26,q0=-33.39,q1=-7.24,n=16;
  const p=(s,q,h=0)=>point(s,q,floorAt(q)+h);
  for(let i=0;i<n;i++){
    const q=q0+(q1-q0)*i/n,t=q0+(q1-q0)*(i+1)/n;
    b.quad(p(left,q),p(right,q),p(right,t),p(left,t),c('#9b9387'),cladding('pavement',0,6.5,0,t-q));
    b.quad(p(left,q,-.38),p(right,q,-.38),p(right,t,-.38),p(left,t,-.38),ash);
    b.quad(p(left-.28,q,3.689),p(right+.28,q,3.689),p(right+.28,t,3.689),p(left-.28,t,3.689),white);
    for(const s of [left,right]){
      const surface=(batch,v,w,tone)=>batch.quad(p(s,q,v),p(s,t,v),p(s,t,w),p(s,q,w),tone);
      surface(b,-.38,.59,red);
      surface(windows,.59,3.486,(i%3===1)?glass2:glass);
      surface(b,3.48,3.67,white);
      beam(b,p(s,q,-.38),p(s,q,3.618),.07,.079,white);
      for(const v of [-.34,.59,1.29,2.042,2.788,3.514])beam(b,p(s,q,v),p(s,t,v),.061,.065,white);
      if(i%4===0){
        const end=q+(q1-q0)*4/n;
        beam(b,p(s,q,.59),p(s,end,3.49),.123,.117,zinc);
        beam(b,p(s,q,3.49),p(s,end,.59),.123,.117,zinc);
        post(b,s,q,floorAt(q)-.36,floorAt(q)+3.742,.143,cream);
        beam(b,p(left,q,3.535),p(right,q,3.535),.171,.156,white);
      }
    }
    if(i%4===2)beam(b,p(24.141,q,3.519),p(25.72,q,3.519),.281,.097,cream);
  }
  for(const q of [-22.75,-21.48]){
    for(const s of [22.431,27.489]){
      const foot=at(...plan(s,q));
      post(b,s,q,foot-.18,floorAt(q)-.367,.614,brick);
      post(b,s,q,foot-.26,foot+.32,.784,ash);
      collision.insert([rect(s-.32,s+.32,q-.32,q+.32)]);
    }
    beam(b,p(21.66,q,-.527),p(28.31,q,-.527),.87,.379,red);
  }
  // The upper pavilion has a clear opening onto the Matrosova sidewalk.
  const ext=rect(20.43,29.45,-39.52,-33.32),entries=faces(ext,18.17);
  for(const [i,f] of entries.entries()){
    const w=f.length;
    if(i===0||i===2){
      const gap=i===0?1.83:3.3;
      for(const [a,d] of [[0,w/2-gap],[w/2+gap,w]]){
        wrap(b,f,-.61,3.832,brick,'brick',a,d);
        if(i===0)windowAt(b,f,(a+d)/2,1.083,1.684,1.536,.086,white,glass,{panes:2});
      }
      wrap(b,f,3.048,3.832,brick,'brick',w/2-gap,w/2+gap);
      if(i===0)sign(g,f,w/2,3.396,.101,'ВОКЗАЛ',3.58,.534,'#285690','#ffffff');
    }else{
      wall(b,f,3.814,brick);
      windowAt(b,f,w*.5,1.06,2.628,1.86,.113,white,glass,{panes:3});
    }
    line(b,f,3.692,.235,.864,white);
  }
  beam(b,point(20.09,-36.44,22.13),point(29.84,-36.44,22.13),6.789,.185,roof);
  beam(b,point(20.48,-36.44,18.014),point(29.39,-36.44,18.014),6.26,.311,ash);
  for(const s of [20.53,29.29])post(b,s,-33.429,14.86,18.02,.327,red);
}


function accessStairs(b,at){
  function flight(s,w,q0,q1,h,k,n){
    const stride=(q1-q0)/n;
    for(let i=0;i<n;i++){
      const q=q0+(i+.5)*stride,y=h+(k-h)*i/n;
      beam(b,point(s-w,q,y-.327),point(s+w,q,y-.327),stride+.004,.654,i%4?path:ash);
      if(!i||i===n-1)beam(b,point(s-w,q+.106,y+.005),point(s+w,q+.106,y+.005),.096,.014,amber);
    }
    for(const side of [-1,1]){
      const u=s+side*w;
      const a=point(u,q0,h+.041),d=point(u,q1,k+.041);
      beam(b,up(a,-.26),up(d,-.26),.314,.814,white);
      railing(b,[a,d],iron);
      for(let i=1;i<n;i+=2){
        const q=q0+i*stride,y=h+(k-h)*i/n;
        post(b,u,q,y+.076,y+.627,.037,iron);
      }
    }
  }
  flight(-.55,1.66,-39.52,-32.53,stairTop,halfLanding,18);
  beam(b,point(-5.845,-31.52,halfLanding-.434),point(5.51,-31.52,halfLanding-.434),2.046,.866,path);
  for(const s of [-4.39,4.06])flight(s,1.47,-30.51,-25.01,halfLanding,stairLow,16);
  for(const [a,d,q] of [[-5.86,-2.21,-32.52],[1.11,5.53,-32.52],[-2.926,2.59,-30.51]]){
    const p=point(a,q,halfLanding),r=point(d,q,halfLanding);
    beam(b,p,r,.295,.194,white);
    railing(b,[p,r],iron);
  }
  for(const s of [-5.845,5.518]){
    const a=point(s,-32.58,halfLanding),d=point(s,-30.49,halfLanding);
    beam(b,a,d,.295,.194,white);
    railing(b,[a,d],iron);
  }
  for(const [l,r] of [[-59,-2.24],[1.16,20.4],[29.39,62]]){
    const pts=[];
    for(let j=0;j<=10;j++){
      const s=l+j*(r-l)/10,q=roadQ(s)+5.04;
      pts.push(point(s,q,at(...plan(s,q))+.177));
      if(j)beam(b,up(pts[j-1],-.106),up(pts[j],-.106),.25,.317,white);
    }
    railing(b,pts,iron);
  }
}
function stop(b,pave,g,at){
  const s=-12.43,q=roadQ(s)-6.7,y=at(...plan(s,q))+.156;
  const p=(d,t,h)=>point(s+d,q+t,y+h);
  const vivid=c('#2672aa'),sky=c('#72a4bd');
  for(const x of [-3.97,-.759,2.396,4]){
    beam(b,p(x,-.996,-.2),p(x,-.996,2.698),.121,.121,vivid);
    beam(b,p(x,-.996,2.721),p(x,1.507,2.594),.092,.085,vivid);
  }
  beam(b,p(-4.14,.2,2.674),p(4.14,.2,2.674),2.907,.119,sky);
  beam(b,p(-4.14,1.641,2.625),p(4.14,1.641,2.625),.073,.319,vivid);
  beam(b,p(-3.903,-1,1.573),p(2.419,-1,1.573),.095,1.771,c('#858d91'));
  beam(b,p(-3.82,-.47,.516),p(2.223,-.47,.516),.425,.087,vivid);
  for(const d of [-3.724,-.77,2.081])beam(b,p(d,-.47,0),p(d,-.47,.52),.072,.079,iron);
  sign(g,face(s+4.126,s-4.126,q+1.69,y),4.127,2.632,.011,'ВОКЗАЛ',2.78,.29,'#175689','#ffffff');
  for(const [d,t,type] of [[s+4.29,q+1.4,0],[-2.18,-47.896,1],[1.12,-39.945,1]]){
    const base=at(...plan(d,t));
    post(b,d,t,base,base+3.232,.075,zinc);
    for(const dir of [-1,1]){
      const f=wallFrame(plan(d,t-dir*.5),plan(d,t+dir*.5),base);
      block(b,f,.095,.905,2.39,3.202,.02,.063,type?c('#d4de40'):white);
      block(b,f,.183,.817,2.456,3.131,.065,.088,blue);
      if(type){
        b.face(f.point(.216,2.549,.089),f.point(.784,2.549,.089),f.point(.5,3.083,.089),white);
        for(const [u,h] of [[.449,2.57],[.596,2.57],[.438,2.7]])beam(b,f.point(.5,2.85,.097),f.point(u,h,.097),.024,.036,dark);
        rod(b,f.point(.515,2.885,.098),f.point(.515,2.885,.116),.031,dark);
      }else{
        plane(b,f,.224,.776,2.597,3.051,.098,white);
        plane(b,f,.281,.719,2.71,2.921,.104,iron);
        plane(b,f,.321,.689,2.791,2.898,.11,white);
      }
    }
  }
  const strip=(l,r,u,v,tone,h)=>pavement(pave,at,[plan(l,roadQ(l)+u),plan(r,roadQ(r)+u),plan(r,roadQ(r)+v),plan(l,roadQ(l)+v)],tone,h);
  for(let i=0;i<14;i++)strip(-2.312,1.131,-3.482+i*.498,-3.004+i*.498,i%2?white:amber,.139);
  strip(-68,81,-5.53,-3.54,path,.116);
  strip(-68,81,3.534,4.792,path,.124);
  strip(-17.34,-7.49,-8.192,-5.531,yard,.125);
}


function neighbours(b,g,at,polygon,collision,buildings){
  for(const [,,rings,key] of buildings){
    const id=String(key);
    if(!passengerIds.has(id)||id==='229820625-exit-1')continue;
    if(id==='229820625'){
      // Keep the lower arcade open below the first-floor concourse.
      for(const bounds of [[-28.73,-5.85,3.25,15.54],[-5.85,5.85,0,16.82],[5.85,16,3.58,14.72],[16,48.12,-1.49,16.6],[21.75,28.26,-7.24,-1.46]]){
        collision.insert([rect(...bounds)]);
      }
      continue;
    }
    const flat=rings[0],shape=Array.from({length:flat.length/2},(_,i)=>[flat[i*2],flat[i*2+1]]);
    collision.insert([shape]);
    const office=id==='229819412',counter=id==='229820621',shed=id==='1030856718',annex=id==='229820624';
    const ground=shape.map(p=>at(...p));
    const byTracks=annex||id==='229820620';
    // The door is on the uphill side. At the platform this same wing
    // exposes a lower service storey, not a solid four-metre foundation.
    const door=wallFrame(shape[0],shape[1],0);
    const landing=dx=>{
      const [x,,z]=door.point(door.length*1.5/Math.round(door.length/3.681)+dx,0,.8);
      return at(x,z);
    };
    const base=office?15.821:counter?12.13:byTracks?Math.max(landing(-1.4),landing(1.4))+.05:Math.min(...ground)*.27+Math.max(...ground)*.73;
    const fs=faces(shape,base),storeys=office?3:counter||shed?1:2;
    const paint=counter?c('#91402f'):shed?c('#d28d75'):office?c('#dfded4'):c('#dddad0');
    const h=counter?3.098:storeys*3.385+.461;
    for(const [i,f] of fs.entries()){
      const L=f.length,p=f.point;
      const bottom=Math.min(-.77,Math.min(...ground)-base-.21);
      wall(b,f,h,paint,byTracks?-.31:bottom,counter?'sheet':office?'silicate':'plaster');
      if(byTracks){
        wrap(b,f,bottom,-.3,c('#b58269'),'brick');
        const count=Math.max(1,Math.floor(L/3.67));
        for(let j=0;j<count;j++){
          const u=(j+.5)*L/count;
          if(L<2.1)continue;
          const clearance=dx=>{const [x,y,z]=p(u+dx,0,.065);return y-at(x,z);};
          const high=Math.min(clearance(-.78),clearance(.78));
          if(high<1.96)continue;
          windowAt(b,f,u,-Math.min(high-.45,2.54),1.27,high>2.68?1.19:.67,.084,white,glass2,{panes:2});
        }
      }
      if(counter){
        line(b,f,2.329,1.294,.275,red);
        if(i!==3&&i!==0)continue;
        const front=i===3;
        for(let j=0;j<(front?8:5);j++){
          const u=.447+j*.805;
          if(front&&j===5)doorAt(b,f,u,.16,.896,1.934,.124,cream,stone);
          else windowAt(b,f,u,1.671,.743,.436,.089,white,glass2,{panes:1});
        }
        if(front)sign(g,f,3.414,3.057,.294,'КАФЕ',2.64,.746,'#b4583a','#f1dcc1');
        continue;
      }
      if(L<3.8)continue;
      if(annex)line(b,f,.47,.985,.08,red);
      if(office)line(b,f,.472,.098,.086,red);
      const n=Math.max(1,Math.round(L/(office?3.127:3.681)));
      for(let j=0;j<n;j++){
        const u=L*(j+.5)/n;
        const entry=office?i===4&&(j===4||j===12):i===0&&j===1||shed&&i===7&&j===2;
        for(let k=0;k<storeys;k++){
          const v=k*3.385;
          if(!k&&entry){
            doorAt(b,f,u,.096,1.413,2.497,.133,ash,dark);
            block(b,f,u-1.449,u+1.444,-.55,.132,.019,1.575,ash);
            for(const a of [-1.336,1.336])beam(b,p(u+a,.14,1.453),p(u+a,2.798,1.453),.068,.068,iron);
            const m=office?1.857:1.428;
            b.quad(p(u-m,3.169,.07),p(u+m,3.169,.07),p(u+m,2.734,1.712),p(u-m,2.734,1.712),red);
            beam(b,p(u-m,2.729,1.708),p(u+m,2.729,1.708),.062,.197,red);
            continue;
          }
          const w=office?1.752:1.304;
          windowAt(b,f,u,v+.916,w,1.612,.073,white,(j+k)%4?glass2:glass,{panes:2});
          if(k===0&&office)for(let l=-5;l<=5;l++)beam(b,p(u+l*.154,.896,.198),p(u+l*.154,2.568,.198),.021,.022,iron);
        }
      }
    }
    if(counter||shed){
      polygon(b,[shape],base+h+.013,zinc);
      if(shed){
        const f=fs[9],u=f.length/2,p=f.point;
        b.face(p(0,h),p(u,h+1.113),p(f.length,h),paint);
        for(const x of [0,f.length])beam(b,p(x,h,.198),p(u,h+1.144,.198),.132,.162,white);
        rod(b,p(u,h+.123,.049),p(u,h+.123,.173),.484,white);
        rod(b,p(u,h+.123,.174),p(u,h+.123,.184),.358,dark);
        for(const s of [-72.91,-62.71])for(const u of [3.866,7.142]){
          const groups=s===-72.91?[-72.91,-66.74]:[-62.71,-47.13];
          const start=point(groups[0],u,base+h+.028),end=point(groups[1],u,base+h+.028);
          b.quad(start,end,point(groups[1],5.532,base+h+.636),point(groups[0],5.532,base+h+.636),zinc);
        }
      }
    }else{
      const bounds=office?[shape[0],shape[2],shape[3],shape[5]]:annex?rect(71,97.49,4.55,15.42):rect(120,143.2,-5,11.37);
      hippedRoof(b,polygon,bounds,base+h,office?1.73:1.883,office?slate:red,'hip',paint);
      if(annex)hippedRoof(b,polygon,rect(87.81,97.45,-2.377,6.68),base+h,1.415,red,'hip',paint);
      for(const s of office?[93,106,124,138]:annex?[81,93]:[125,138]){
        const q=office?-21.137:.06;
        post(b,s,q,base+h,base+h+2.403,.721,brick);
        post(b,s,q,base+h+2.371,base+h+2.463,.845,zinc);
      }
    }
  }
}

export function stationTrees(trees){
  const rows=[];
  for(const t of trees){
    const [x,z]=t;
    if(x>1832&&x<2102&&z>99&&z<356){
      const [s,q]=local(x,z);
      if(s>-79&&s<146&&q>-53&&q<21)continue;
    }
    rows.push(t);
  }
  for(let k=0;k<3;k++)for(let j=0;j<49;j++){
    const s=-79+j*4.45+k*.92+Math.sin(j*2.07);
    const q=roadQ(s)-10.427-3.31*k-Math.sin(j*.927)*1.14;
    rows.push([...plan(s,q),6.1+(j*7+k*5)%8,(j+k)%7===0?1:0,(j+k)%6]);
  }
  for(const [s,q,h,type] of [[-2,-23.46,3.96,1],[12,-24,3.197,1],[17,-24.26,2.7,1],[34,-23,5.839,0],
    [96,-11.89,8.16,0],[106,-12.084,6.71,0],[119,-13.2,6.84,0],[133,-14.309,7.329,0],
    [58,-.28,7.681,0],[65,1.681,5.621,0],[-56,-2.92,6.327,0],[-71,-4.081,5.346,0]])
    rows.push([...plan(s,q),h,type,3]);
  for(const s0 of [-57,-37,33,50])for(let k=0;k<12;k++)
    rows.push([...plan(s0+k*1.22,-27.4-2.753*Math.sin(k*1.24)**2),1.453+(.34*k)%1.712,6,k%5]);
  return rows;
}


function stationLights(b,at){
  for(const [s,q] of [[-33.27,1.37],[63.19,11.039]]){
    const y=at(...plan(s,q));
    const atCorner=(j,k)=>{
      const a=.88-.046*k;
      return point(s+[-1,1,1,-1][j]*a,q+[-1,-1,1,1][j]*a,y+1.79*k);
    };
    for(let j=0;j<4;j++){
      const l=(j+1)%4;
      post(b,s+[-1,1,1,-1][j]*.88,q+[-1,-1,1,1][j]*.88,y-.23,y+.412,.398,stone);
      beam(b,atCorner(j,0),atCorner(j,13),.104,.107,iron);
      for(let i=0;i<13;i++){
        beam(b,atCorner(j,i),atCorner(l,i+1),.055,.054,iron);
        beam(b,atCorner(l,i),atCorner(j,i+1),.055,.054,iron);
        if(i%2===0)beam(b,atCorner(j,i),atCorner(l,i),.079,.078,iron);
      }
    }
    beam(b,point(s-1.26,q,y+22.2),point(s+1.26,q,y+22.2),1.98,.153,iron);
    railing(b,rect(s-1.21,s+1.21,q-.94,q+.94).map(([x,z])=>[x,y+22.25,z]),iron,true);
    for(const u of [-1,-.36,.36,1])for(const k of [-1,1]){
      beam(b,point(s+u,q+k*.724,y+23.36),point(s+u,q+k*1.12,y+23.14),.506,.42,slate);
      beam(b,point(s+u,q+k*1.12,y+23.14),point(s+u,q+k*1.159,y+23.118),.473,.399,cream);
    }
  }
  for(const [s,q] of [[-36,-17.02],[-19,-5.063],[16.03,-6.73],[49,-19.81],[84,-17.139],[101,-5.013]]){
    const h=at(...plan(s,q));
    post(b,s,q,h-.114,h+6.474,.151,iron);
    post(b,s,q,h,h+.914,.312,slate);
    for(const d of [-1,1]){
      const p=point(s+d*.638,q,h+6.834);
      beam(b,point(s,q,h+6.21),p,.083,.079,iron);
      beam(b,up(p,.128),up(p,-.154),.347,.362,cream);
      beam(b,up(p,.143),up(p,.286),.469,.43,iron);
    }
  }
}
function forecourt(b,pave,detail,at){
  pavement(pave,at,rect(-48,56,-24.92,5.51),yard,.101);
  pavement(pave,at,[plan(-73,-18.735),plan(-48,-18),plan(-48,3.91),plan(-73,3.81)],yard,.101);
  pavement(pave,at,rect(56,85.32,-18.114,4.79),yard,.101);
  pavement(pave,at,[plan(85.32,-16.94),plan(144.47,-17.32),plan(144.47,-3.117),plan(85.32,-1.634)],yard,.101);
  pavement(pave,at,[plan(-57,-16.928),plan(54.41,-13.41),plan(54.41,-6.295),plan(-57,-10.02)],road,.125);
  pavement(pave,at,[plan(54.4,-13.41),plan(63.25,-10.427),plan(63.25,-5.242),plan(54.4,-6.298)],road,.125);
  pavement(pave,at,[plan(63.24,-10.424),plan(133.26,-11.511),plan(133.26,-7.19),plan(63.24,-5.243)],road,.125);
  for(const [s,t,q,k] of [[-29,15.97,-4.352,4],[16,48.413,-3.363,1.76],[-46.9,-40,-8.981,-7.657],[-36,-28.9,-4.358,13.88],[48.124,53,-3.415,14.116]]){
    pavement(pave,at,rect(s,t,q,k),path,.197,true);
  }
  pavement(pave,at,[plan(87,-14.281),plan(143.6,-16.691),plan(143.6,-14.79),plan(87,-12.079)],path,.188,true);
  const level=(s,q,d)=>point(s,q,at(...plan(s,q))+d);
  for(const [l,r,q] of [[-28.97,15.834,-4.34],[16.17,47.871,-3.362]]){
    for(const [a,t] of q===-4.34?[[l,-5.01],[5.023,r]]:[[l,19],[30,r]]){
      beam(b,level(a,q,.18),level(t,q,.18),.143,.159,ash);
    }
  }
  for(let j=0;j<7;j++){
    const s=-28.222+j*2.911;
    beam(b,level(s,-4.511,.143),level(s-1.912,-9.347,.143),.085,.016,amber);
  }
  for(const s of [-23.8,-18.6,9.64,34,38.88,44,107,114,122]){
    const q=s<16?-.382:s<49?-2.51:-12.59;
    const [x,z]=plan(s,q);
    furniture(b,(a,d)=>at(a,d)+.182,['plaza-bench',x,z,azimuth+180]);
    furniture(b,(a,d)=>at(a,d)+.182,['bin',...plan(s+1.614,q),azimuth]);
  }
  for(const s of [-6.973,6.686,9.294,14.936]){
    const q=-4.07,y=level(s,q,.199)[1],[x,z]=plan(s,q);
    shell(b,x,z,y,y+.553,.279,.391,ash,12);
    shell(b,x,z,y+.512,y+.67,.271,.431,roof,10);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      shell(b,x+.26*Math.cos(a),z+.26*Math.sin(a),y+.627,y+.74,.047,.092,i%2?amber:red,6);
    }
  }
  const cars=[[-49.38,-7.49,0],[-60.34,-7.752,180],[-57.53,-19.16,0],
    [30,-18.83,0],[37.431,-18.75,0],[42.135,-18.882,180],[55.82,-4.917,180],[66.89,-3.346,0],
    [78.421,-3.24,180],[90.733,-11.049,0],[100.99,-11.89,180],[112.11,-12.61,180],[125.42,-13.1,0]];
  const tones=['#f0ebde','#364858','#a83529','#4d575d','#dcdacf','#7d898d'];
  for(const [i,[s,q,a]] of cars.entries()){
    const y=level(s,q,.125);
    addVehicle(b,detail,y,azimuth+a,['vaz2109','vaz2107','niva'][i%3],{paint:tones[(i*5)%6]});
  }
}

export function stationSquare(ground,scene,{Triangles,collision,polygon},buildings){
  const group=new THREE.Group(),mat=worksMaterial(),body=new Triangles(),pave=new Triangles(),windows=new Triangles();
  const at=ground.heightAt;
  group.name='Вокзал Чусовская и Привокзальная площадь';
  const detail=hallDetails(Triangles,group,mat,'Привокзальная улица',true);
  mainHall(body,group);
  stationWings(body,group,polygon);
  gallery(body,windows,group,at,collision);
  neighbours(body,group,at,polygon,collision,buildings);
  accessStairs(body,at);
  stop(body,pave,group,at);
  forecourt(body,pave,detail,at);
  stationLights(body,at);
  const mesh=body.mesh(mat);
  mesh.castShadow=true;
  group.add(mesh,pave.mesh(mat),windows.mesh(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,transparent:true,opacity:.391,depthWrite:false})));
  scene.add(group);
  return {update:detail.update};
}

