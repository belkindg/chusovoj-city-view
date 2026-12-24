// Close-range joinery for the New Town shops and public buildings.
// Like the balcony fronts, the shop glazing is a separate plane in front of
// the display. The changing reflection is shared by WebGL and Direct3D.
import * as THREE from 'three';
import { glaze } from './kosm10/glazing.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, metal, zinc, trim, shadow, light as opening, steps, xz } from './newtown_forms.js';
import { newtownPane, faceTile, condenser, notices } from './newtown_faces.js';

const clear=paint('#edf4f8'),bronze=paint('#b4a98e');
const panels=new WeakMap(),sheet=new THREE.PlaneGeometry(1,1),capacity=192;
export function glass(c,f,l,r,y,t,d,tint=clear){
  if(r-l<.07||t-y<.07)return;
  let inst=panels.get(c.signs);
  if(!inst||inst.count===capacity){
    inst=new THREE.InstancedMesh(sheet,glaze,capacity);
    inst.count=0;
    inst.name='Новый город · остекление витрин';
    panels.set(c.signs,inst);
    c.signs.add(inst);
  }
  const m=new THREE.Matrix4().makeRotationY(Math.atan2(f.nx,f.nz));
  m.scale(new THREE.Vector3(r-l,t-y,1)).setPosition(...f.point((l+r)/2,(y+t)/2,d));
  inst.setMatrixAt(inst.count,m);
  inst.setColorAt(inst.count++,tint);
}

// Keep the original numbered lights, sills and opening positions. Glass
// receives light behind the jambs. Toplights and lower panes differ.
export function light(c,f,u,y,w,h,n=2,seed=0,col=trim,d=0,cross=false){
  opening(c,f,u,y,w,h,n,seed,col,d,cross);
  if(!c.panes||w<.58||h<.63)return;
  const edge=Math.min(.088,w*.089),l=u-w/2,r=u+w/2,t=y+h;
  const kind=c.use==='shop'&&y<2?'shop':c.use==='residence'?'room':'stair';
  const k=Math.trunc((u+1.2*y)*91)+seed*7;
  for(let j=0;j<n;j++){
    const a=l+(r-l)*j/n+(j?.022:edge),v=l+(r-l)*(j+1)/n-(j+1===n?edge:.022);
    if(v-a<.14)continue;
    newtownPane(c.panes,f,a,v,y+edge,t-(cross?h*.31+.015:edge),d+.085,k+j,kind);
    if(cross)newtownPane(c.panes,f,a,v,t-h*.31+.015,t-edge,d+.086,k+j+4,'stair');
  }
  if(y<3.1 && h>=1 && w>=1 && c.use==='shop')glass(c,f,l+edge,r-edge,y+edge,t-edge,d+.089);
}

// The landing uses the same five support samples as the neighbouring flats.
// A wide public staircase has a single walkable flight shared by both leaves.
export function entry(c,f,u,y,w=1.31,h=2.15,color='#4c605e',d=0,hood=true,glazed=false,shared=false){
  const a=u-w/2,r=u+w/2;
  for(const [x,z,lip] of [[a,.145,.113],[u,.145,.113],[r,.145,.113],[a-.375,.787,.035],[r+.375,.787,.035]]){
    const [X,Y,Z]=f.point(x,0,d+z);
    y=Math.max(y,c.at(X,Z)-Y+lip);
  }
  const b=c.b,t=y+h,leaves=w>=1.37?2:1,leaf=w/leaves,fill=paint(color);
  const casing=glazed?tone(fill,1.41):tone(fill,.61),frame=glazed?trim:tone(fill,1.2);
  block(b,f,a-.093,r+.093,y-.015,t+.096,d-.009,d+.131,shadow);
  plane(b,f,a-.048,r+.048,y,t+.05,d+.143,casing);
  for(let i=0;i<leaves;i++){
    const l=a+leaf*i+.016,g=l+leaf-.032;
    plane(b,f,l,g,y+.036,t-.024,d+.153,fill);
    if(glazed){
      const A=l+.069,B=g-.069,Y=y+.287,T=t-.094;
      plane(b,f,l+.032,g-.032,y+.25,t-.052,d+.164,frame);
      plane(b,f,A,B,Y,T,d+.172,metal);
      if(c.panes)newtownPane(c.panes,f,A,B,Y,T,d+.183,i+Math.trunc(u*9),'stair');
      glass(c,f,A,B,Y,T,d+.196);
    }
    c.detail(n=>{
      const v=i===0?g-.128:l+.128,s=i===0?l+.01:g-.01;
      if(glazed){
        plane(n,f,l+.033,g-.033,y+.689,y+.755,d+.205,frame);
        // Pale safety band with a contrasting inset at hand level.
        plane(n,f,l+.057,g-.057,y+1.296,y+1.333,d+.206,bronze);
        const handle=leaf>.86?metal:trim;
        block(n,f,v-.022,v+.022,y+.805,y+1.308,d+.268,d+.315,handle);
        for(const at of [y+.862,y+1.236])block(n,f,v-.021,v+.021,at,at+.038,d+.186,d+.29,handle);
      }else{
        for(const [lo,hi] of [[y+.219,y+.694],[y+1.181,t-.132]]){
          plane(n,f,l+.104,g-.104,lo,hi,d+.169,tone(fill,.61));
          plane(n,f,l+.132,g-.13,lo+.037,hi-.026,d+.179,tone(fill,1.12));
        }
        block(n,f,v-.037,v+.038,y+.826,y+1.068,d+.151,d+.181,metal);
        block(n,f,v-.085,v+.092,y+.988,y+1.021,d+.175,d+.267,bronze);
      }
      for(const z of [y+.29,t-.428])block(n,f,s-.019,s+.018,z,z+.137,d+.143,d+.202,zinc);
    });
  }
  if(!shared){
    const [x,base,z]=f.point(u,0,d+.787);
    const handrails=glazed && y+base-c.at(x,z)>.328;
    steps(c,f,u,y,w+.75,d,.787,handrails);
    if(handrails)c.detail(n=>{
      for(const x of [a-.315,r+.315]){
        beam(n,f.point(x,y,d+.158),f.point(x,y+.914,d+.158),.043,.048,metal);
        for(const h of [.46,.90])beam(n,f.point(x,y+h,d+.158),f.point(x,y+h,d+.787),.042,.054,metal);
      }
    });
  }
  if(hood)block(b,f,a-.39,r+.39,t+.16,t+.316,d-.027,d+1.4,fill);
  c.detail(n=>{
    block(n,f,a-.062,r+.062,y+.004,y+.037,d+.094,d+.235,zinc);
    if(!hood)return;
    block(n,f,a-.42,r+.42,t+.266,t+.341,d+1.355,d+1.431,tone(fill,.68));
    for(const x of [a-.19,r+.19])beam(n,f.point(x,t-.29,d+.033),f.point(x,t+.159,d+1.23),.047,.046,metal);
    block(n,f,u-.234,u+.234,t+.116,t+.171,d+.476,d+.67,trim);
  });
  return y;
}

// Large glazing is split on the real mullion grid. The shelves and blinds
// behind it are illustrative. The ground-floor stock is only built nearby.
const stock=['#6e7061','#987952','#914342','#cec287','#638089','#b08060','#997161','#aa8d52'].map(paint);
export function displayPane(c,f,l,r,y,t,d,seed,kind){
  if(r-l<.12||t-y<.17)return;
  const show=kind==='shop' && y<1.61;
  if(c.panes&&(show||kind==='stair'||kind==='hall'))newtownPane(c.panes,f,l,r,y,t,d+.058,seed,kind);
  glass(c,f,l,r,y,t,d+.094,kind==='blue'?paint('#a1bfec'):clear);
  if(!show || t-y<.69 || r-l<.62 || seed%4===0)return;
  c.detail(b=>{
    const k=Math.abs(seed|0),high=Math.min(1.74,t-.12);
    if(high-y<.33)return;
    const n=Math.min(7,Math.max(2,Math.floor((r-l)/.197))),delta=(r-l-.14)/n;
    const shelf=y+Math.min(.247,(high-y)*.26);
    for(let i=0;i<n;i++){
      const a=l+.074+i*delta,w=delta*(.58+.067*((i+seed)%5));
      const h=Math.min(high-shelf,.177+.047*((k+i*3)%4));
      const color=stock[(i+k*3)%stock.length];
      plane(b,f,a,a+w,shelf,shelf+h,d+.075,color);
      plane(b,f,a+.012,a+w-.012,shelf+h*.46,shelf+h*.66,d+.082,tone(color,1.6));
    }
    block(b,f,l+.027,r-.026,shelf-.052,shelf,d+.046,d+.086,tone(trim,.52));
  });
}

export function unit(c,f,u,y,d=.12){
  const a=u-.437,r=u+.437;
  block(c.b,f,a,r,y,y+.556,d,d+.414,paint('#d8d6c9'));
  if(c.panes)faceTile(c.panes,f,a+.019,r-.021,y+.016,y+.536,d+.426,condenser);
  c.detail(n=>{
    for(const x of [u-.267,u+.267]){
      block(n,f,x-.025,x+.025,y-.081,y+.014,d-.077,d+.436,metal);
      beam(n,f.point(x,y-.232,d-.041),f.point(x,y-.055,d+.312),.034,.037,metal);
    }
    beam(n,f.point(r-.064,y+.038,d+.14),f.point(r+.147,y-.28,d-.035),.031,.037,trim);
  });
}
export function board(c,f,x,y,d,w=.664){
  block(c.b,f,x-w/2-.032,x+w/2+.032,y-.245,y+.241,d-.03,d+.061,metal);
  if(c.panes)faceTile(c.panes,f,x-w/2,x+w/2,y-.214,y+.213,d+.073,notices);
}

// A sloping walk parallel to the wall. Start at the side of the upper
// landing and sample the pavement at the lower end. The porch height
// lookup in the web viewer uses shallow slices of this same slope.
export function sideRamp(c,f,start,end,deck,back,front){
  const a=f.point(start,deck,start<end?front:back),v=f.point(start,deck,start<end?back:front);
  const frame=wallFrame(xz(a),xz(v),a[1]),pt=frame.point,width=frame.length;
  const run=Math.abs(end-start),low=Math.max(...[0,.5,1].map(t=>{
    const [x,Y,z]=pt(width*t,0,run);
    return c.at(x,z)-Y+.081;
  }));
  const b=c.b,n=Math.ceil(run/.101),N=Math.ceil(run/1.471),slab=paint('#afa599'),hand=paint('#8f9797');
  b.quad(pt(0,low,run),pt(width,low,run),pt(width,0,0),pt(0,0,0),slab);
  for(const u of [0,width]){
    b.quad(pt(u,0,0),pt(u,low,run),pt(u,low-.36,run),pt(u,low-.36,0),tone(slab,.786));
    const x=u?u-.042:.042;
    for(let i=0;i<=N;i++){
      const t=i/N;
      beam(b,pt(x,t*low-.034,t*run),pt(x,t*low+.941,t*run),.043,.047,hand);
    }
    for(const h of [.061,.678,.936])beam(b,pt(x,h,0),pt(x,low+h,run),.049,.052,hand);
    c.detail(q=>{
      for(const h of [.333,.506])beam(q,pt(x,h,0),pt(x,h+low,run),.024,.028,metal);
      for(let j=1;j<N;j++){
        const t=j/N;
        block(q,frame,x-.054,x+.054,t*low-.023,t*low+.046,t*run-.058,t*run+.058,metal);
      }
    });
  }
  plane(b,frame,0,width,low-.364,low,run,slab);
  c.collision.flight(frame,0,width,run/n,run/n,0,-low/(n-1),n);
}
