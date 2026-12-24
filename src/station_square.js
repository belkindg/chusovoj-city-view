import * as THREE from 'three';
import { wallFrame, block, plane, windowAt, doorAt, hippedRoof, renderSign } from './architecture.js';
import { worksMaterial, cladding } from './plant_finish.js';
import { hallDetails } from './plant_halls.js';
import { beam, pipe, railing, shell, disc } from './plant.js';
import { furniture } from './municipal.js';
import { addVehicle } from './vehicles.js';
import { pavement } from './east_yards.js';
import { mainHall } from './station_hall.js';
import { brickUV, finishStationBatch, tileUV } from './station_finish.js';
import { plan, local, azimuth, entrance as portalY, stationPaverLevel, roadQ, stairTop, stairEntry, halfLanding, upperWalks, upperWalkLevel, sidingProfile, sidingEdge, platformLevel, stairLow, floorAt, passengerIds } from './station_plan.js';

// North: 2025 upper and lower street panoramas. South: platform photographs
// by D. Sasin, Fotogoroda and FotoPlaneta from the local photo collection.
const c=v=>new THREE.Color(v);
const brick=c('#bf6549'),red=c('#894332'),light=c('#cc7855'),ash=c('#aa9987'),stone=c('#e4daca');
const glass=c('#405662'),glass2=c('#40504d'),dark=c('#393634'),white=c('#f4eddb'),iron=c('#414e54');
const roof=c('#32766d'),ridge=c('#3b7168'),zinc=c('#aab0aa'),amber=c('#e8ac39'),slate=c('#474648');
const yard=c('#898986'),path=c('#b3a89c'),road=c('#64686b'),cream=c('#ecddc3'),blue=c('#22649c');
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
  const layer=mat==='brick'?b.brick:b;
  layer.quad(p(l,lo,d),p(r,lo,d),p(r,hi,d),p(l,hi,d),tone,
    mat==='brick'?brickUV(l,r,lo,hi):cladding(mat,l,r,lo,hi));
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
    if(tone===roof){
      const back=d<0?d-.156:.011;
      const uv=t=>[(s+w*.5*Math.cos(t))/4.16,(base+rise*Math.sin(t))/2.464];
      b.brick.face(p(s,base,back),curve(a,back,0),curve(k,back,0),brick,[[s/4.16,base/2.464],uv(a),uv(k)]);
    }
    b.quad(inner(a),inner(k),outer(k),outer(a),tone);
    b.quad(outer(a),outer(k),curve(k,d-.102,depth),curve(a,d-.102,depth),tone);
  }
}
function bay(b,f,u,low,h,arched=true,depth=.068,tall=false){
  const w=tall?1.74:1.418;
  plane(b,f,u-w/2-.17,u+w/2+.17,low-.147,low+h+.152,depth-.012,red);
  windowAt(b,f,u,low,w,h,depth,white,Math.floor(u*4)%3?glass2:glass,{panes:tall?3:2,sashes:3,arch:arched});
  if(arched)cap(b,f,u,low+h,w+.272,w*.44+.139,depth+.112,.093,light,14);
}
function marblePillar(b,f,x,w,lo,hi,d=.287,back=.019){
  const p=f.point,a=x-w/2,k=x+w/2;
  block(b,f,a,k,lo,hi,back,d-.01,white);
  b.marble.quad(p(a,lo,d),p(k,lo,d),p(k,hi,d),p(a,hi,d),white,
    [[a/2,lo/2],[k/2,lo/2],[k/2,hi/2],[a/2,hi/2]]);
  for(const y of [lo+.423,lo+1.317,lo+2.136,lo+4.089])
    if(y<hi-.14)plane(b,f,a,k,y,y+.126,d+.011,zinc);
}

function arcade(b,f,n,platform,west){
  const p=f.point,w=f.length,step=w/n;
  if(platform){
    // С путей под одной скатной кровлей видна совсем другая разбивка окон.
    const mid=w/2;
    for(let j=0;j<n;j++){
      const x=(j+.5)*step;
      windowAt(b,f,x,.131,1.548,2.784,.077,white,j%2?glass:glass2,{panes:2,sashes:3});
      plane(b,f,x-.767,x+.767,1.036,1.086,.126,white);
      windowAt(b,f,x,3.531,1.526,.288,.082,white,glass,{panes:2,sashes:2,arch:true});
      cap(b,f,x,3.82,1.879,.855,.176,.138,light,16);
    }
    for(let j=0;j<=n;j++){
      const x=j*step;
      block(b,f,x-.144,x+.144,-.087,5.684,.004,.181,light);
      for(const h of [4.923,5.13,5.438])block(b,f,x-.236,x+.236,h,h+.11,.034,.237,red);
    }
    for(let u=.094;u<w;u+=.279)block(b,f,u-.061,u+.061,5.713,5.92,.082,.19,light);
    line(b,f,5.955,.143,.189,red);
    cap(b,f,mid,6.133,5.496,1.449,.553,.164,roof);
    cap(b,f,mid,6.142,5.496,1.448,.592,.109,white);
    rod(b,p(mid,6.623,.43),p(mid,6.623,.586),.198,red);
    rod(b,p(mid,6.623,.59),p(mid,6.623,.611),.118,dark);
    for(const k of [-1,1]){
      const x=mid+k*w*.316;
      cap(b,f,x,6.939,1.971,.757,-1.224,.128,roof,16);
      cap(b,f,x,6.936,1.953,.745,-1.165,.094,stone,16);
      for(let j=0;j<12;j++){
        const at=i=>p(x+.879*Math.cos(i*Math.PI/12),6.939+.671*Math.sin(i*Math.PI/12),-1.211);
        const shell=(i,z)=>p(x+1.108*Math.cos(i*Math.PI/12),6.939+.884*Math.sin(i*Math.PI/12),z);
        b.roof.quad(shell(j,-1.224),shell(j+1,-1.224),shell(j+1,-4.87),shell(j,-4.87),roof,
          [[j/12,0],[(j+1)/12,0],[(j+1)/12,1],[j/12,1]]);
        b.face(p(x,6.939,-1.211),at(j),at(j+1),glass);
      }
      block(b,f,x-1.092,x+1.092,6.37,6.945,-1.438,-1.224,ash);
      block(b,f,x-.03,x+.03,6.932,7.597,-1.238,-1.169,white);
    }
    return;
  }
  for(let j=0;j<n;j++){
    const x=step*(j+.5),arched=!west||j>0&&j<n-1;
    windowAt(b,f,x,.997,1.329,1.927,.065,white,glass2,{panes:2,sashes:2});
    if(west){
      for(let j=-3;j<=3;j++)plane(b,f,x+j*.171-.012,x+j*.171+.012,.961,2.973,.167,iron);
      for(const h of [1.424,2.465])plane(b,f,x-.632,x+.632,h,h+.019,.167,iron);
    }
    if(!arched){
      cap(b,f,x,3.967,1.315,.538,.096,.074,red,12);
      continue;
    }
    windowAt(b,f,x,4.088,1.334,1.005,.082,white,glass,{panes:2,sashes:2,arch:true});
    plane(b,f,x-.688,x+.688,4.677,4.727,.172,white);
    cap(b,f,x,5.107,1.599,.699,.157,.101,red,14);
    cap(b,f,x,5.316,step-.537,.899,.307,.228,white,18);
    cap(b,f,x,5.316,step-.113,1.091,.292,.052,roof,18);
  }
  for(let j=west?1:0;j<=n-(west?1:0);j++)
    marblePillar(b,f,Math.max(.138,Math.min(w-.138,j*step)),.537,.358,5.389);
}

// Листовая кровля огибает каждую арку и выравнивается только у конька.
// Прежний прямой свес проходил сквозь остекление и светлые архивольты.
function scallopedRoof(b,f,width,base,rise,step,n,skip,ridgeHeight,reach,out){
  const p=f.point,offset=(f.length-step*n)/2;
  const section=(u,h)=>{
    const y=base+h;
    return [[u,y,out],[u,y+(ridgeHeight-y)*.43,-reach*.43],[u,ridgeHeight,-reach]];
  };
  const strips=(a,d)=>{
    const vt=([x,y,z])=>p(x,y,z),uv=([x,y,z])=>[x/3.061,z/3.148];
    for(let i=0;i<2;i++){
      const ps=[a[i],d[i],d[i+1],a[i+1]];
      b.roof.quad(...ps.map(vt),roof,ps.map(uv));
    }
    beam(b,vt(a[0]),vt(d[0]),.089,.076,roof);
  };
  const flat=(a,d)=>{if(d-a>.001)strips(section(a,0),section(d,0));};
  flat(0,offset);
  for(let i=0;i<n;i++){
    const mid=offset+(i+.5)*step,l=mid-step/2,r=mid+step/2;
    if(skip&&(i===0||i===n-1)){flat(l,r);continue;}
    flat(l,mid-width);
    const sample=t=>section(mid-width*Math.cos(t),rise*Math.sin(t));
    for(let j=0;j<18;j++)strips(sample(j*Math.PI/18),sample((j+1)*Math.PI/18));
    flat(mid+width,r);
  }
  flat(f.length-offset,f.length);
  beam(b,p(0,ridgeHeight,-reach),p(f.length,ridgeHeight,-reach),.094,.092,ridge);
}

function lowArcade(b,f,n,west,platform,height,run){
  if(platform){
    const left=west?1.927:.626;
    const rear={length:f.length-left,point:(u,h,d)=>f.point(u+left,h,d)};
    arcade(b,rear,n,true,west);
    scallopedRoof(b,rear,2.896,6.168,1.608,5.792,1,false,height,run,.547);
    // Короткий возврат стены до угла перрона. У западного крыла этот
    // участок шире. Контур путей под ним оставляет характерную выемку.
    const depth=west?1.31:1.897;
    wrap(b,f,-.879,6.069,brick,'brick',0,left,depth);
    for(const x of [0,left]){
      const a=f.point(x,0,0),d=f.point(x,0,depth);
      wall(b,wallFrame([a[0],a[2]],[d[0],d[2]],portalY),6.068);
    }
    block(b,f,0,left,-.951,.363,-.027,depth+.08,ash);
    block(b,f,-.065,left+.089,5.9,6.153,-.098,depth+.17,roof);
    for(let j=0;j<7;j++)block(b,f,.014,left-.018,.597+j*.483,.636+j*.483,depth,depth+.043,red);
    const p=f.point;
    const pts=[[0,6.162,.444],[left,6.162,.444],[left,height,-run],[0,height,-run]];
    b.roof.quad(...pts.map(v=>p(...v)),roof,pts.map(([x,y,z])=>[x/3.061,z/3.148]));
  }else{
    arcade(b,f,n,false,west);
    const step=f.length/n;
    scallopedRoof(b,f,step*.5-.026,5.351,1.14,step,n,west,height,run,.314);
  }
}


function westEnd(b,f){
  // Восточный и западный торцы не зеркальны. Со стороны перехода через
  // первый путь — три окна и две двери, над средней осью узкий фронтон.
  const w=f.length,p=f.point,mid=w*.5;
  for(let i=0;i<3;i++){
    const x=w*(i+.5)/3;
    if(i===1){
      wrap(b,f,.17,8.29,brick,'brick',x-1.639,x+1.639,.163);
      for(const k of [-1,1])block(b,f,x+k*1.62-.097,x+k*1.62+.097,.014,8.19,.001,.219,red);
      for(let j=0;j<2;j++){
        const l=j===0?x-1.82:x,r=j===0?x:x+1.82;
        b.face(p(l,8.109,.156),p(r,8.109,.156),p(x,9.548,.156),brick);
        beam(b,p(x+(j?1:-1)*1.928,8.059,.342),p(x,9.62,.342),.173,.152,stone);
        const a=[[x+(j?1:-1)*1.94,8.099],[x,9.684]];
        const at=(i,d)=>p(...a[i],d);
        b.roof.quad(at(0,.36),at(1,.36),at(1,-2.91),at(0,-2.91),roof,[[0,0],[0,.82],[1,.82],[1,0]]);
      }
      rod(b,p(x,8.512,.161),p(x,8.512,.259),.217,red);
      rod(b,p(x,8.512,.26),p(x,8.512,.275),.133,dark);
      cap(b,f,x,6.416,1.423,.516,.251,.071,red,14);
    }else{
      for(let j=0;j<6;j++)line(b,f,.454+j*.639,.057,.049,red,x-w/6,x+w/6);
    }
    windowAt(b,f,x,4.698,1.308,1.756,i===1?.206:.069,white,glass,{panes:2,sashes:2});
    if(i===0)continue;
    const depth=i===1?.261:.112;
    block(b,f,x-.649,x+.649,-.462,1.957,depth-.021,depth+.081,white);
    for(const a of [x-.494,x+.494])block(b,f,a-.046,a+.046,-.497,1.993,depth,depth+.11,zinc);
    block(b,f,x-.553,x-.497,.421,.62,depth+.067,depth+.16,iron);
    plane(b,f,x-1.624,x-.789,1.347,1.601,depth+.118,red);
    for(const y of [1.407,1.501])plane(b,f,x-1.489,x-.906,y,y+.017,depth+.125,stone);
  }
  for(const x of [.117,w-.117])rod(b,p(x,-.492,.164),p(x,8.292,.164),.069,roof);
}

function passengerCanopy(b){
  const f=face(24.803,18.053,17.589),p=f.point,w=f.length;
  for(const s of [18.053,24.803])wrap(b,wallFrame(plan(s,17.589),plan(s,16.571),portalY),-.957,3.287,brick);
  wrap(b,f,-.906,3.372,brick);
  for(const x of [1.829,4.938]){
    windowAt(b,f,x,.432,1.99,2.4,.044,white,glass,{panes:3,sashes:2});
    doorAt(b,f,x,-.289,1.41,2.373,.171,white,glass2);
    block(b,f,x-1.017,x+1.017,-.76,-.302,.073,.536,ash);
  }
  block(b,f,-.683,w+.683,3.094,3.437,-1.061,.961,white);
  for(const x of [-.419,w+.419]){
    marblePillar(b,f,x,.438,-.543,3.087,.894,.456);
    block(b,f,x-.252,x+.252,2.94,3.125,-.065,.939,white);
  }
  for(let j=0;j<7;j++){
    const x=-.39+j*1.275;
    beam(b,p(x,3.079,-.916),p(x,3.079,.953),.065,.093,zinc);
  }
}

function wingRoof(b,s,t,q,k,h,rise,gable){
  const base=h+.019,rim=gable?.385:.294;
  const r=s-rim,l=t+rim,m=q-rim,n=k+rim,mid=(s+t)/2,axis=(q+k)/2;
  const ridge= Math.min((t-s)*.357,(k-q)*.364);
  const gableRoof=gable||k-q>t-s+3.44;
  const corners=[[r,m,base],[l,m,base],[l,n,base],[r,n,base]];
  const ends=gableRoof?[[mid,m+(gable?0:ridge),base+rise],[mid,n-(gable?0:ridge),base+rise]]:
    [[r+ridge,axis,base+rise],[l-ridge,axis,base+rise]];
  const at=([x,z,y])=>point(x,z,portalY+y);
  for(let i=0;i<4;i++){
    const side=i%2===1;
    if(!side&&gable)continue;
    const a=corners[i],d=corners[(i+1)%4];
    const p=ends[gableRoof?(i>=2?1:0):(i===1||i===2?1:0)];
    const v=ends[gableRoof?(i===1||i===2?1:0):(i<2?1:0)];
    const uv=([x,z,y])=>[(side?z:x)/3.17,(side?x:z)/3.237];
    if(p===v)b.roof.face(at(a),at(d),at(p),roof,[uv(a),uv(d),uv(p)]);
    else b.roof.quad(at(a),at(d),at(v),at(p),roof,[uv(a),uv(d),uv(v),uv(p)]);
    beam(b,at(a),at(d),.128,.115,roof);
    beam(b,at(a),at(p),.095,.114,c('#488278'));
  }
  beam(b,...ends.map(at),.12,.142,c('#488278'));
}


function stationWings(b,g,polygon){
  // Cross-gabled ends, two low arcades and the taller eastern wing.
  const wings=[
    [-28.73,-21.4,3.24,15.57,8.23,2.45,'west'],
    [-21.41,-5.84,3.25,15.54,6.135,2.237,'low'],
    [5.84,16.01,3.58,14.72,6.135,2.237,'low'],
    [16,28.36,-1.49,16.66,8.93,2.22,'cross'],
    [28.35,40.27,-1.48,16.61,7.76,2.51,'east'],
    [40.26,48.12,-1.49,16.58,8.51,2.39,'end']
  ];
  for(const [s,t,q,k,h,rise,kind] of wings){
    const outline=rect(s,t,q,k),f=faces(outline,portalY),end=kind==='west'||kind==='end',low=kind==='low';
    for(let i=0;i<4;i++){
      const side=i%2===1,F=f[i],w=F.length,p=F.point;
      if(side&&!end&&kind!=='cross')continue;
      if((kind==='west'&&i===1)||(kind==='end'&&i===3)||(kind==='cross'&&i===1))continue;
      if(kind==='east'||low&&i===0){
        wrap(b,F,-1.274,low?5.408:6.744,brick);
        line(b,F,-1.272,1.693,.067,ash);
      }else wall(b,F,h);
      if(low){
        lowArcade(b,F,s<0?6:4,s<0,i===2,h+rise,(k-q)/2);
      }else if(kind==='west'&&side){
        westEnd(b,F);
      }else if(kind==='cross'&&side){
        const x=w-2.728;
        windowAt(b,F,x,4.614,1.429,2.947,.108,white,glass,{panes:2,sashes:2,tall:true});
        doorAt(b,F,x,.071,1.481,2.339,.135,white,glass2);
        block(b,F,x-1.134,x+1.134,2.365,2.594,.047,.779,ash);
        rod(b,p(w-.209,.197,.184),p(w-.209,h,.184),.086,roof);
      }else if(end){
        const n=side?4:2;
        for(let j=0;j<n;j++){
          const u=w*(j+.5)/n;
          for(const y of [.997,4.736])bay(b,F,u,y,2.069,false,.087);
        }
        if(!side){
          b.brick.face(p(0,h,0),p(w/2,h+rise,0),p(w,h,0),brick,[[0,0],[w/8.32,rise/2.464],[w/4.16,0]]);
          for(const d of [-1,1])beam(b,p(w/2+d*(w/2+.43),h-.248,.31),p(w/2,h+rise,.31),.16,.16,stone);
          rod(b,p(w/2,h+.715,.012),p(w/2,h+.715,.104),.227,red);
          rod(b,p(w/2,h+.715,.114),p(w/2,h+.715,.133),.132,dark);
          for(let j=0;j<11;j++)line(b,F,.449+j*.371,.029,.044,red);
          for(const x of [.118,w-.118])rod(b,p(x,-.491,.113),p(x,h-.144,.113),.071,roof);
        }
      }else if(kind==='cross'){
        for(let j=0;j<4;j++)for(const y of [.94,4.953])bay(b,F,w*(j+.5)/4,y,2.237,false,.063);
      }else{
        scallopedRoof(b,F,w/6-.036,6.746,1.739,w/3,3,false,h+rise,(k-q)/2,.326);
        for(let j=0;j<=3;j++){
          const u=j*w/3;
          marblePillar(b,F,u,.504,.31,6.69,.247);
          if(j===3)break;
          for(const y of [.94,4.29])bay(b,F,u+w/6,y,2.048,y>3,.054,true);
          cap(b,F,u+w/6,6.67,w/3-.376,1.593,.243,.161,stone);
          cap(b,F,u+w/6,6.717,w/3-.258,1.645,.31,.1,roof);
        }
      }
    }
    if(!low&&kind!=='east')wingRoof(b,s,t,q,k,h,rise,end);
    for(const x of end?[]:[s+2.77,t-3.76]){
      const z=(q+k)/2;
      beam(b,point(x-.344,z,portalY+h+1.5),point(x+.344,z,portalY+h+1.5),.83,3.58,low?roof:brick);
      beam(b,point(x-.43,z,portalY+h+3.36),point(x+.43,z,portalY+h+3.36),.94,.169,iron);
    }
  }
  passengerCanopy(b);

  // The square brick vestibule projects above an open arcade on stone piers.
  const u=rect(19.1,28.36,-7.2,-1.41),ends=faces(u,portalY);
  for(const i of [0,1,3]){
    const f=ends[i];
    if(i===0){
      wrap(b,f,4.44,9.18,brick,'brick',0,2.61);
      wrap(b,f,4.44,9.18,brick,'brick',9.16,f.length);
      wrap(b,f,8.385,9.18,brick,'brick',2.61,9.16);
      windowAt(b,f,1.299,5.124,1.471,2.906,.088,white,glass,{panes:2});
    }else{
      wall(b,f,9.18,brick,4.44);
      windowAt(b,f,f.length/2,5.04,2.36,3.19,.066,white,glass,{panes:3});
    }
  }
  beam(b,point(19.02,-4.297,portalY+4.46),point(28.43,-4.297,portalY+4.46),5.913,.14,ash);
  for(const u of [19.89,27.51])for(const q of [-6.63,-2.139]){
    post(b,u,q,portalY-.34,portalY+4.73,.725,ash);
    post(b,u,q,portalY+4.03,portalY+4.33,.867,stone);
  }
  hippedRoof(b,polygon,u,portalY+9.19,2.14,roof,'hip',brick);
  // За застеклённым пролётом продолжается верхняя площадка. Дверь
  // и край пешеходного пути совпадают со стеной основного корпуса.
  const door=face(21.79,28.191,-1.517);
  beam(b,point(19.093,-4.379,17.199),point(28.36,-4.379,17.199),5.714,.354,ash);
  beam(b,point(19.093,-4.379,20.942),point(28.36,-4.379,20.942),5.714,.137,cream);
  for(const x of [21.705,28.249]){
    beam(b,point(x,-7.24,19.1),point(x,-1.54,19.1),.083,3.566,stone);
    for(const h of [17.55,18.324,20.806])beam(b,point(x,-7.24,h),point(x,-1.54,h),.111,.058,ash);
  }
  for(const q of [-6.162,-3.658])beam(b,point(23.94,q,20.841),point(26.133,q,20.841),.295,.113,white);
  block(b,door,0,6.4,4.848,8.662,0,.123,brick);
  windowAt(b,door,3.22,4.919,4.63,2.962,.173,white,glass,{panes:4});
  doorAt(b,door,3.22,4.898,1.92,2.435,.261,white,glass);
  sign(g,door,3.22,7.673,.328,'ЗАЛ ОЖИДАНИЯ',3.73,.41,'#225783','#ffffff');
}

function lobbyWindow(b,windows,f,l,r,width,lo,hi){
  const u=(l+r)/2,a=u-width/2,d=u+width/2,p=f.point;
  wrap(b,f,-.612,lo,brick,'brick',l,r);
  wrap(b,f,hi,3.856,brick,'brick',l,r);
  for(const [x,z] of [[l,a],[d,r]])wrap(b,f,lo,hi,brick,'brick',x,z);
  windows.quad(p(a,lo,0),p(d,lo,0),p(d,hi,0),p(a,hi,0),glass);
  for(const x of [a,u,d])block(b,f,x-.036,x+.036,lo-.021,hi+.041,-.068,.071,white);
  for(const h of [lo,lo+(hi-lo)*.684,hi])block(b,f,a,d,h-.033,h+.033,-.068,.071,white);
  block(b,f,a-.091,d+.091,lo-.109,lo-.033,-.133,.158,stone);
}

function gallery(b,windows,at,collision){
  const left=21.71,right=28.26,q0=-33.39,q1=-7.24,n=32;
  const p=(s,q,h=0)=>point(s,q,floorAt(q)+h);
  for(let i=0;i<n;i++){
    const q=q0+(q1-q0)*i/n,t=q0+(q1-q0)*(i+1)/n;
    b.marble.quad(p(left,q),p(right,q),p(right,t),p(left,t),stone,
      [[0,q/2.46],[2.691,q/2.46],[2.691,t/2.46],[0,t/2.46]]);
    b.quad(p(left,q,-.38),p(right,q,-.38),p(right,t,-.38),p(left,t,-.38),ash);
    b.quad(p(left-.28,q,3.689),p(right+.28,q,3.689),p(right+.28,t,3.689),p(left-.28,t,3.689),white);
    for(const s of [left,right]){
      const surface=(batch,v,w,tone)=>batch.quad(p(s,q,v),p(s,t,v),p(s,t,w),p(s,q,w),tone);
      surface(b,-.38,.48,red);
      surface(windows,.48,3.486,(i%3===1)?glass2:glass);
      surface(b,3.48,3.67,white);
      beam(b,p(s,q,-.38),p(s,q,3.618),.041,.048,white);
      for(const v of [-.331,.48,1.212,1.964,2.716,3.514])beam(b,p(s,q,v),p(s,t,v),.048,.048,white);
      if(i%8===0){
        const end=q+(q1-q0)*8/n;
        const x=s+(s===left?.163:-.163);
        for(const h of [.613,.907])beam(b,p(x,q,h),p(x,end,h),.053,.05,zinc);
        for(let j=0;j<4;j++){
          const z=q+(end-q)*j/4;
          beam(b,p(x,z,.042),p(x,z,.914),.046,.046,zinc);
        }
        beam(b,p(s,q,.59),p(s,end,3.49),.123,.117,zinc);
        beam(b,p(s,q,3.49),p(s,end,.59),.123,.117,zinc);
        post(b,s,q,floorAt(q)-.36,floorAt(q)+3.742,.143,cream);
        beam(b,p(left,q,3.535),p(right,q,3.535),.171,.156,white);
      }
    }
    if(i%8===4)beam(b,p(24.141,q,3.519),p(25.72,q,3.519),.281,.097,cream);
  }
  {
    const q=-22.084;
    for(const s of [22.431,27.489]){
      const foot=at(...plan(s,q));
      const f=face(s,s+1,q,foot);
      block(b,f,-.453,.453,-.18,floorAt(q)-foot-.413,-.378,.378,brick);
      for(const k of [-1,1])wrap(b,f,.091,floorAt(q)-foot-.435,brick,'brick',-.453,.453,k*.38);
      post(b,s,q,foot-.26,foot+.32,.784,ash);
      collision.insert(Object.assign([rect(s-.453,s+.453,q-.378,q+.378)],{belowDeck:true}));
    }
    beam(b,p(21.66,q,-.527),p(28.31,q,-.527),.87,.379,red);
  }
  // Невысокий павильон у остановки, белый навес по трём сторонам
  // на гнутых кронштейнах. Средняя часть открыта к переходу.
  const ext=rect(20.43,29.45,-38.51,-33.32),entries=faces(ext,18.17);
  for(const s of [20.43,29.45])collision.insert([rect(s-.033,s+.033,-38.51,-33.32)]);
  for(const [a,d] of [[20.43,23.109],[26.771,29.45]])collision.insert([rect(a,d,-38.578,-38.455)]);
  for(const [i,f] of entries.entries()){
    const w=f.length,p=f.point;
    if(i===0||i===2){
      const gap=i===0?1.83:3.3;
      for(const [a,d] of [[0,w/2-gap],[w/2+gap,w]]){
        if(i===0)lobbyWindow(b,windows,f,a,d,1.393,1.041,2.454);
        else wrap(b,f,-.61,3.852,brick,'brick',a,d);
      }
      wrap(b,f,3.048,3.832,brick,'brick',w/2-gap,w/2+gap);
      if(i===0){
        for(const x of [.185,w/2-gap-.177,w/2+gap+.177,w-.185])
          block(b,f,x-.177,x+.177,-.44,3.175,0,.171,brick);
        wrap(b,f,3.799,4.201,brick);
      }
    }else{
      lobbyWindow(b,windows,f,0,w,1.791,1.119,2.611);
    }
    const out=i===0?1.137:.719;
    if(i!==2){
      for(const x of i===0?[.185,w/2-2.016,w/2+2.016,w-.182]:[.204,w-.21]){
        const pt=(u,h)=>p(x,h,.135+u*(out-.215));
        pipe(b,[pt(.017,2.102),pt(.16,2.647),pt(.572,2.989),pt(1,3.113)],.044,roof,6);
        beam(b,pt(.04,2.073),pt(.04,3.171),.082,.059,roof);
        beam(b,pt(.03,3.105),pt(1,3.105),.066,.066,roof);
      }
      for(let j=0;j<4;j++)
        block(b,f,-.716,w+.716,3.148+j*.149,3.291+j*.149,-.077,out,white);
    }
  }
  beam(b,point(19.714,-36.151,21.546),point(30.17,-36.151,21.546),6.958,.489,cream);
  beam(b,point(20.435,-35.94,18.004),point(29.435,-35.94,18.004),5.31,.303,ash);
  b.marble.quad(point(20.43,-38.54,18.17),point(29.45,-38.54,18.17),
    point(29.45,-33.377,18.17),point(20.43,-33.377,18.17),stone,[[0,0],[3.701,0],[3.701,2.1],[0,2.1]]);
  for(const s of [20.434,29.446])retaining(b,s,s,-33.298,-38.49,18.079,18.079,brick);
  retaining(b,20.432,29.449,-33.321,-33.321,17.801,17.801,brick);
  // Площадка соединяется с верхней улицей без борта у дверей.
  const atRoad=s=>point(s,roadQ(s)+3.532,18.167);
  b.pavers.quad(atRoad(20.43),atRoad(29.45),point(29.45,-38.536,18.169),point(20.43,-38.536,18.169),zinc,
    [tileUV(20.43,-39.84),tileUV(29.45,-39.79),tileUV(29.45,-38.536),tileUV(20.43,-38.536)]);
  for(const s of [20.43,29.45])beam(b,up(atRoad(s),-.117),point(s,-38.536,18.036),.089,.243,ash);
  beam(b,up(atRoad(20.43),-.122),up(atRoad(29.45),-.122),.119,.255,path);
}

function stairRailing(b,a,d){
  const pitch=Math.ceil(Math.hypot(a[0]-d[0],a[2]-d[2])/1.389);
  const pt=(u,h)=>up(a.map((x,i)=>x+(d[i]-x)*u/pitch),h);
  for(let i=0;i<=pitch;i++)beam(b,pt(i,.011),pt(i,1.008),.044,.043,zinc);
  for(const h of [.164,.48,.748,1])beam(b,up(a,h),up(d,h),.044,h===1?.048:.029,zinc);
}

function retaining(b,s,t,q,k,h,y,tone){
  const a=point(s,q,h),d=point(t,k,y),u=Math.hypot(t-s,k-q);
  const level=Math.min(h,y)-4.18;
  b.brick.quad(point(s,q,level),point(t,k,level),d,a,tone,[[0,0],[u/4.16,0],[u/4.16,(y-level)/2.464],[0,(h-level)/2.464]]);
  beam(b,up(a,-.018),up(d,-.018),.134,.096,tone===white?white:light);
}

function upperPavement(b,at){
  for(const section of upperWalks){
    for(let i=1;i<section.length;i++){
      const [s,q]=section[i-1],[t,k]=section[i];
      const a=upperWalkLevel(s),d=upperWalkLevel(t);
      const l=roadQ(s)+3.532,r=roadQ(t)+3.532;
      const pts=[[s,l],[t,r],[t,k],[s,q]];
      b.pavers.quad(...pts.map(([u,v])=>point(u,v,upperWalkLevel(u))),zinc,pts.map(([x,z])=>tileUV(x,z)));
      retaining(b,s,t,q,k,a,d,brick);
      stairRailing(b,point(s,q,a),point(t,k,d));
      beam(b,point(s,l,a-.107),point(t,r,d-.107),.115,.232,path);
    }
    for(const [s,q]of [section[0],section.at(-1)]){
      const a=upperWalkLevel(s),d=roadQ(s)+4.77;
      retaining(b,s,s,q,d,a,a,brick);
      if(s===1.14||s===39.6)stairRailing(b,point(s,q,a),point(s,d,a));
    }
  }
  for(const [l,r] of [[-59,-2.24],[39.61,62]]){
    const pts=[];
    for(let j=0;j<=10;j++){
      const s=l+j*(r-l)/10,q=roadQ(s)+5.037;
      pts.push(point(s,q,at(...plan(s,q))+.177));
      if(j)beam(b,up(pts[j-1],-.106),up(pts[j],-.106),.25,.317,white);
    }
    railing(b,pts,iron);
  }
}

function stairBed(b,at){
  const dirt=c('#86664d'),green=c('#7c8d3b'),fern=c('#a2ac51');
  const bed=(s,q)=>{
    const u=Math.max(0,Math.min(1,(-q-24.874)/5.535));
    const earth=s<3?12.563+.728*u+1.246*(u*(s+.158)/2.773)**2:12.458;
    return Math.max(earth,at(...plan(s,q))+.113);
  };
  function garden(s,t,l,r,rows,n){
    const corner=(i,j)=>{const x=s+i*(t-s)/n,q=l+j*(r-l)/rows;return point(x,q,bed(x,q));};
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const a=corner(i,j),d=corner(i+1,j),k=corner(i+1,j+1),v=corner(i,j+1);
      b.asphalt.quad(a,d,k,v,dirt,[a,d,k,v].map(([x,y,z])=>[x*.322,z*.322]));
      if(!j)beam(b,up(a,.018),up(d,.018),.186,.215,white);
      if(j>0||i%2)continue;
      const x=s+(i+.514)*(t-s)/n,q=l-.386-(i%3)*.134;
      const [xx,zz]=plan(x,q),y=bed(x,q);
      for(let m=0;m<5;m++){
        const u=xx+.177*Math.cos(m*2.345),w=zz+.153*Math.sin(m*2.343),h=.167+.071*(m%3);
        shell(b,u,w,y-.074,y+h*.411,.08,.143,m%2?roof:green,6);
        shell(b,u,w,y+h*.411,y+h,.143,.023,m%2?green:fern,6);
      }
    }
  }
  // Под площадкой лестницы белая кладка с неровными рядами камня.
  const f=face(2.582,-2.909,-30.391,halfLanding);
  block(b,f,-.025,f.length+.025,-3.566,.082,-.41,.041,stone);
  for(let j=0;j<7;j++){
    const y=-(j+1)*.359;
    for(let i=0;i<7;i++){
      const x=.033+(i-.51*(j%2))*.936;
      if(x>f.length-.118)continue;
      block(b,f,Math.max(.044,x),Math.min(f.length-.051,x+.897),y+.013,y+.336,.024,.086+(i*13+j*7)%9*.004,white);
    }
  }
  block(b,f,-.115,f.length+.117,-.194,.104,-.47,.184,white);
  garden(-2.932,2.609,-24.874,-30.409,9,16);
  for(const x of [-2.931,2.602])beam(b,point(x,-24.883,12.525),point(x,-30.268,halfLanding),.147,.193,white);

  // Низкая подпорная стенка с цветником справа от нижнего марша.
  garden(5.584,11.816,-24.966,-27.324,5,19);
  retaining(b,5.531,11.81,-27.321,-27.321,13.911,13.911,brick);
  retaining(b,11.81,11.81,-27.32,-24.842,13.911,12.47,brick);
  beam(b,point(11.81,-27.32,13.937),point(11.81,-24.842,12.48),.234,.117,white);
  for(const s of [14.61,18.399,30.713]){
    const q=-23.727,y=at(...plan(s,q))+.109;
    const f=face(s,s+1,q,y);
    for(const x of [-.842,.842])block(b,f,x-.114,x+.114,-.033,.392,-.288,.288,dark);
    for(let i=0;i<5;i++)block(b,f,-1.021,1.021,.382,.487,-.286+i*.117,-.181+i*.117,c('#975633'));
    block(b,f,1.463,1.845,-.036,.671,-.193,.184,slate);
    block(b,f,1.445,1.864,.663,.717,-.217,.214,dark);
  }
}

function accessStairs(b,at,collision){
  function flight(s,w,q0,q1,h,k,n){
    const stride=(q1-q0)/n;
    for(let i=0;i<n;i++){
      const q=q0+(i+.5)*stride,y=h+(k-h)*i/n;
      beam(b,point(s-w,q,y-.327),point(s+w,q,y-.327),stride+.004,.654,i%4?path:ash);
      beam(b,point(s-w,q+stride/2,y-.015),point(s+w,q+stride/2,y-.015),.053,.041,stone);
    }
    for(const side of [-1,1]){
      const u=s+side*w;
      const a=point(u,q0,h+.057),d=point(u,q1,k+.057);
      beam(b,up(a,-.27),up(d,-.27),.26,.826,white);
      const x=u+side*.125;
      b.quad(point(x,q0,h),point(x,q1,k),point(x,q1,k-2.542),point(x,q0,h-2.542),white);
      stairRailing(b,up(a,.147),up(d,.147));
    }
  }
  const upper=(s,q)=>point(s,q,stairEntry(q));
  b.quad(upper(-2.21,-40.31),upper(1.11,-40.31),upper(1.11,-39.52),upper(-2.21,-39.52),path);
  flight(-.55,1.66,-39.52,-32.53,stairTop,halfLanding,18);
  beam(b,point(-5.845,-31.52,halfLanding-.434),point(5.51,-31.52,halfLanding-.434),2.046,.866,path);
  for(const s of [-4.39,4.06])flight(s,1.47,-30.51,-25.01,halfLanding,stairLow,16);
  for(const [a,d,q] of [[-5.86,-2.21,-32.52],[1.11,5.53,-32.52],[-2.926,2.59,-30.51]]){
    const p=point(a,q,halfLanding),r=point(d,q,halfLanding);
    beam(b,p,r,.295,.194,white);
    stairRailing(b,up(p,.091),up(r,.091));
  }
  for(const s of [-5.845,5.518]){
    const a=point(s,-32.58,halfLanding),d=point(s,-30.49,halfLanding);
    beam(b,a,d,.295,.194,white);
    b.quad(a,d,up(d,-2.364),up(a,-2.364),white);
    stairRailing(b,up(a,.091),up(d,.091));
  }
  // Между ограждениями общий марш разделяется на два. Оставляем проход
  // по промежуточной площадке, не даём срезать его через подпорную стену.
  for(const [s,q,k] of [[-2.21,-39.52,-32.53],[1.11,-39.52,-32.53],
    [-5.861,-32.51,-25.012],[5.531,-32.51,-25.012],[-2.925,-30.51,-25.012],[2.59,-30.51,-25.012]])
    collision.insert([rect(s-.074,s+.074,q,k)]);
  for(const [l,r,q] of [[-5.861,-2.21,-32.52],[1.11,5.53,-32.52],[-2.924,2.595,-30.51],[5.53,11.81,-27.321]])
    collision.insert([rect(l,r,q-.072,q+.072)]);
  stairBed(b,at);
  upperPavement(b,at);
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
  strip(-68,1.14,3.534,4.792,path,.124);
  strip(39.6,81,3.534,4.792,path,.124);
  strip(-17.34,-7.49,-8.192,-5.531,yard,.125);
}


function neighbours(b,g,at,polygon,collision,buildings){
  for(let i=1;i<sidingProfile.length;i++){
    const l=sidingProfile[i-1][0],r=sidingProfile[i][0];
    const x=(l+r)/2,{face,top}=sidingEdge(x);
    if(top-platformLevel(x,face)<.355)continue;
    const p=(s,w)=>plan(s,sidingEdge(s).face+w);
    collision.insert([[p(l,-.048),p(r,-.048),p(r,.048),p(l,.048)]]);
  }
  for(const [,,rings,key] of buildings){
    const id=String(key);
    if(!passengerIds.has(id)||id==='229820625-exit-1')continue;
    if(id==='229820625'){
      // Keep the lower arcade open below the first-floor concourse.
      for(const bounds of [[-28.73,-5.85,3.25,15.54],[-5.85,5.85,0,16.82],[5.85,16,3.58,14.72],[16,48.12,-1.49,16.6],[18.053,24.803,16.53,17.589],
        [-7.768,-5.84,15.527,16.85],[15.384,16.01,14.61,16.612]]){
        collision.insert([rect(...bounds)]);
      }
      for(const s of [19.89,27.51])for(const q of [-6.63,-2.139])
        collision.insert(Object.assign([rect(s-.366,s+.366,q-.366,q+.366)],{belowDeck:true}));
      for(const s of [-4.204,4.204])collision.insert([rect(s-.302,s+.302,-1.915,-1.296)]);
      for(const s of [17.634,25.222])collision.insert([rect(s-.219,s+.219,18.045,18.483)]);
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
  for(const [s,q,h,type] of [[-.16,-26.974,3.642,1],[9.87,-29.611,1.582,1],[34,-23,5.839,0],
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
  for(const [s,q] of [[-36,-17.02],[-18.554,-23.434],[17.885,-24.182],[49,-19.81],[84,-17.139],[101,-5.013]]){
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
function pavedSquare(b,pave,at){
  const overlay={
    quad(a,k,p,t,shade){
      const uv=[a,k,p,t].map(([x,,z])=>[x/8.67,z/8.67]);
      b.asphalt.quad(a,k,p,t,shade,uv);
    }
  };
  const grey=c('#cbc7bd'),tile=c('#e9e8e8');
  pavement(overlay,at,rect(-48,56,-24.92,5.51),grey,.101);
  pavement(pave,at,[plan(-73,-18.735),plan(-48,-18),plan(-48,3.91),plan(-73,3.81)],yard,.101);
  pavement(pave,at,rect(56,85.32,-18.114,4.79),yard,.101);
  pavement(pave,at,[plan(85.32,-16.94),plan(144.47,-17.32),plan(144.47,-3.117),plan(85.32,-1.634)],yard,.101);
  pavement(pave,at,[plan(-57,-16.928),plan(-48,-16.643),plan(-48,-9.719),plan(-57,-10.02)],road,.125);
  pavement(pave,at,[plan(56,-12.878),plan(63.25,-10.427),plan(63.25,-5.242),plan(56,-6.111)],road,.125);
  pavement(pave,at,[plan(63.24,-10.424),plan(133.26,-11.511),plan(133.26,-7.19),plan(63.24,-5.243)],road,.125);
  pavement(pave,at,rect(-46.9,-40,-8.981,-7.657),path,.197,true);
  pavement(pave,at,[plan(87,-14.281),plan(143.6,-16.691),plan(143.6,-14.79),plan(87,-12.079)],path,.188,true);

  // Одна непрерывная полоса брусчатки от главного входа к обоим торцам.
  // У торцов она опускается до перрона без ступеньки и полосы газона.
  const walk=(s,q)=>point(s,q,stationPaverLevel(s,q));
  const side=(a,d)=>b.quad(a,d,up(d,-.552),up(a,-.552),ash);
  function area(l,r,a,d){
    const n=Math.ceil((r-l)/2.12),m=Math.ceil((d-a)/1.13);
    const mix=(a,d,j,n)=>j===n?d:a+(d-a)*j/n;
    for(let j=0;j<n;j++){
      const s=mix(l,r,j,n),t=mix(l,r,j+1,n);
      for(let h=0;h<m;h++){
        const q=mix(a,d,h,m),k=mix(a,d,h+1,m);
        const x=walk(s,q),z=walk(t,q),v=walk(t,k),p=walk(s,k);
        b.pavers.quad(x,z,v,p,tile,[tileUV(s,q),tileUV(t,q),tileUV(t,k),tileUV(s,k)]);
        if(h===0){
          side(x,z);
          if(!((s>=-37.3&&t< -29.7)||(s>=49.2&&t<52.8)))
            beam(b,up(x,-.044),up(z,-.044),.146,.119,slate);
        }
        if(j===0)side(x,p);
        if(j===n-1)side(z,v);
        if(h===m-1)side(p,v);
      }
    }
  }
  area(-38.8,-28.73,-5.54,11.315);
  area(-28.73,16,-5.54,3.589);
  area(16,48.11,-3.42,-1.461);
  area(48.11,53,-3.42,12.947);
  // Узкая решётка ливневого водоотвода пересекает асфальт вдоль вокзала.
  const drain=(s,t,y)=>point(s,-12.94+t,at(...plan(s,-12.94+t))+y);
  for(let s=-43;s<43;s+=2){
    const a=drain(s,0,.107),d=drain(s+2,0,.107);
    beam(b,a,d,.331,.011,dark);
    for(const t of [-.149,0,.149])beam(b,drain(s,t,.119),drain(s+2,t,.119),.019,.01,slate);
    for(let j=1;j<=10;j++){
      const x=s+j/5;
      b.quad(drain(x,-.154,.119),drain(x+.036,-.154,.119),drain(x+.036,.154,.119),drain(x,.154,.119),zinc);
    }
  }
  for(const [s,q]of [[-8.711,-18.14],[11.06,-8.467],[35.14,-9.939]]){
    const [x,z]=plan(s,q),h=at(x,z)+.106;
    disc(b,x,z,h+.005,.473,iron,20);
    disc(b,x,z,h+.012,.372,slate,20);
    for(let j=-2;j<=2;j++)beam(b,point(s-.241,q+j*.115,h+.013),point(s+.241,q+j*.115,h+.013),.031,.011,slate);
  }
}

function entranceObjects(b){
  const wood=c('#995835');
  for(const x of [-6.693,6.729]){
    const f=face(x,x+1,-3.254);
    block(b,f,-.215,.215,-.025,.546,-.2,.2,dark);
    block(b,f,-.235,.235,.743,.803,-.214,.214,dark);
    for(const d of [-.206,.206])block(b,f,d-.033,d+.033,.529,.755,-.204,.204,dark);
    for(const y of [-1,1])for(let i=0;i<6;i++){
      const u=i*.061-.183;
      block(b,f,u,u+.055,.046,.526,y*.201,y*.209,wood);
    }
  }
  for(let i=0;i<8;i++){
    const [x,z]=plan(-6.213-i*1.232,-2.677);
    shell(b,x,z,portalY-.026,portalY+.081,.121,.086,white,9);
    shell(b,x,z,portalY+.072,portalY+.158,.092,.167,white,9);
    disc(b,x,z,portalY+.157,.168,dark,9);
  }
  // Невысокий зелёный свод у восточного крыла и полукруглая площадка.
  const f=face(11.612,12.612,2.157),p=f.point;
  block(b,f,-1.087,1.087,-.03,.498,-1.432,.109,ash);
  for(let j=0;j<18;j++){
    const at=(u,d)=>p(1.142*Math.cos(Math.PI*u/18),.499+.662*Math.sin(Math.PI*u/18),d);
    b.face(p(0,.498,.14),at(j,.14),at(j+1,.14),c('#194036'));
    b.quad(at(j,.134),at(j+1,.134),at(j+1,-1.427),at(j,-1.427),roof);
    if(j%3===0)beam(b,at(j,.148),at(j,-1.437),.028,.031,iron);
  }
  const [x,z]=plan(10.291,1.72);
  shell(b,x,z,portalY-.024,portalY+.216,.895,.895,stone,24);
  disc(b,x,z,portalY+.217,.895,stone,24);
  disc(b,x,z,portalY+.222,.767,ash,24);
}

function forecourt(b,pave,detail,at){
  pavedSquare(b,pave,at);
  entranceObjects(b);
  const level=(s,q,d)=>point(s,q,at(...plan(s,q))+d);
  for(const s of [34,38.88,44,107,114,122]){
    const q=s<49?-2.51:-12.59;
    const [x,z]=plan(s,q);
    furniture(b,(a,d)=>at(a,d)+.182,['plaza-bench',x,z,azimuth+180]);
    furniture(b,(a,d)=>at(a,d)+.182,['bin',...plan(s+1.614,q),azimuth]);
  }
  const cars=[[-49.38,-7.49,0],[-60.34,-7.752,180],[-57.53,-19.16,0],
    [48.111,-18.212,180],[55.82,-4.917,180],[66.89,-3.346,0],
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
  const finishes=['brick','pavers','marble','roof','shingle','clock','asphalt'];
  for(const kind of finishes)body[kind]=new Triangles();
  mainHall(body,group);
  stationWings(body,group,polygon);
  gallery(body,windows,at,collision);
  neighbours(body,group,at,polygon,collision,buildings);
  accessStairs(body,at,collision);
  stop(body,pave,group,at);
  forecourt(body,pave,detail,at);
  stationLights(body,at);
  const mesh=body.mesh(mat);
  mesh.castShadow=true;
  group.add(mesh,pave.mesh(mat),windows.mesh(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,transparent:true,opacity:.391,depthWrite:false})));
  for(const kind of finishes)finishStationBatch(group,body[kind],kind);
  scene.add(group);
  return {update:detail.update};
}

