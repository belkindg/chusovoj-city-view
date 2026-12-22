// Two long houses on the outer side of the bend; compact homesteads
// on the inner side and at the north end of the vegetable plots.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { newtownPane } from './newtown_faces.js';
import { gable, levels, light, metal, paint, shadow, solid, steps, tone, zinc } from './newtown_forms.js';
import { face, mat, occupy, panelDoor, rect, slab } from './city_south_site.js';
import { houses, backs } from './peak_central_site.js';

const chalk=paint('#f4e7cf');
const palettes=[
  // boards, boards in the gables, joinery, roof, eave height, ridge rise
  ['#b99065','#997751','#437b80','#7c817c',3.52,2.45],
  ['#946246','#a57150','#537569','#97634e',3.28,2.21],
  ['#739688','#6c8070','#376170','#6a7778',3.37,2.02],
  ['#b18c60','#856546','#51785c','#888782',3.52,2.04],
  ['#907356','#76573e','#486f81','#807d79',3.57,2.19],
  ['#ad7e54','#876443','#52868d','#8a7063',3.42,2.27],
  ['#956b4a','#784f32','#4c6b54','#737a79',3.29,2.08]
];

function boards(c,f,height,tint,log) {
  const L=f.length;
  const pitch=log?.247:.184;
  const seam=tone(tint,log?.4:.66),light=tone(tint,1.17);
  for(let i=0,y=.4;y<height-.015;i++,y+=pitch) {
    const end=Math.min(y+pitch-.012,height);
    plane(c.b,f,0,L,y,y+.027,.012,seam);
    c.detail(n=>{
      const q=log?.051:.016,h=y+.066;
      if(end>h) {
        n.quad(f.point(0,y+.017,.01),f.point(L,y+.017,.01),
          f.point(L,h,q),f.point(0,h,q),tone(tint,log?.78:1.05));
        n.quad(f.point(0,h,q),f.point(L,h,q),f.point(L,end,.007),f.point(0,end,.007),
          i%4===1?tone(light,.89):light);
      }
      // Staggered blackened log ends show at the corners of the unlined houses.
      if(log&&i%2===0)for(const u of [0,L])block(n,f,u-.108,u+.108,y,y+.207,-.14,.167,tone(tint,.75));
    });
  }
  if(!log)for(const x of [.08,L-.08]){
    slab(c,f,x-.105,x+.105,.37,height,-.032,.076,tone(chalk,.86));
    face(c,f,x-.06,x+.06,.39,height,.084,tone(tint,.69));
  }
  slab(c,f,-.155,L+.155,height-.18,height-.048,-.025,.115,tone(tint,.76));
  slab(c,f,-.172,L+.172,height-.094,height-.04,.11,.15,tone(chalk,.79));
}

function casement(c,f,u,sill,w,h,ink,key,shutters) {
  const a=u-w/2,b=u+w/2,t=sill+h;
  slab(c,f,a-.084,b+.084,sill-.058,t+.092,.016,.087,shadow);
  face(c,f,a,b,sill,t,.099,chalk);
  for(let i=0;i<2;i++){
    const v=a+i*w/2;
    newtownPane(c.glass,f,v+.05,v+w/2-.05,sill+.077,t-.067,.117,key*2+i,'room');
  }
  for(const x of [a,b])slab(c,f,x-.071,x+.071,sill-.087,t+.169,.079,.172,ink);
  slab(c,f,a-.153,b+.153,sill-.138,sill+.007,.04,.257,chalk);
  slab(c,f,a-.14,b+.14,t+.024,t+.202,.061,.191,ink);
  slab(c,f,a-.183,b+.183,t+.193,t+.245,.04,.244,chalk);
  const cross=t-h*.31;
  face(c,f,u-.03,u+.03,sill+.034,t-.042,.131,chalk);
  face(c,f,a+.02,b-.02,cross-.029,cross+.029,.132,chalk);
  if(shutters)for(const side of [-1,1]){
    const x=u+side*(w/2+.372);
    slab(c,f,x-.254,x+.254,sill+.033,t-.012,.038,.106,tone(ink,1.14));
    for(const y of [sill+.154,t-.205])slab(c,f,x-.24,x+.24,y,y+.077,.101,.148,ink);
    for(const j of [-1,0,1])face(c,f,x+j*.121-.012,x+j*.121+.012,sill+.038,t-.01,.117,tone(ink,.65));
  }
  c.detail(n=>{
    for(const x of [a,b]){
      plane(n,f,x-.025,x+.025,sill-.012,t+.194,.177,chalk);
      block(n,f,x-.069,x+.069,t+.235,t+.314,.088,.188,ink);
    }
    for(const x of [u-.23,u,u+.23]){
      const p=(dx,dy)=>f.point(x+dx,t+.109+dy,.199);
      n.quad(p(-.083,0),p(0,.061),p(.083,0),p(0,-.061),chalk);
    }
    if(shutters){
      const q=t+.405;
      n.face(f.point(a-.14,t+.218,.181),f.point(b+.14,t+.218,.181),f.point(u,q,.181),ink);
      for(const x of [a-.14,b+.14])beam(n,f.point(x,t+.226,.19),f.point(u,q,.19),.053,.058,chalk);
    }
    for(const s of [-1,1])block(n,f,u+s*.26-.04,u+s*.26+.04,sill-.208,sill-.121,.058,.172,ink);
  });
}

function doorway(c,f,u,ink,vestibule,seed) {
  const y=.498,t=2.66,depth=vestibule?.838:.097, r=vestibule?1.14:.995;
  const pale=tone(chalk,.89);
  if(vestibule){
    slab(c,f,u-r,u+r,-.36,t+.19,.025,depth,tone(ink,1.08));
    occupy(c,rect(f,u-r,u+r,.02,depth));
    for(let j=-5;j<=5;j++){
      const x=u+j*.207;
      face(c,f,x-.012,x+.012,.17,t+.17,depth+.008,tone(ink,.66));
    }
    for(const x of [u-.903,u+.903]){
      slab(c,f,x-.147,x+.147,1.44,2.41,depth,depth+.051,pale);
      for(let i=0;i<2;i++)face(c,f,x-.101,x+.101,1.49+.454*i,1.90+.454*i,depth+.068,'#384547');
    }
  }
  // The flight dimensions are also used by walking collision on the landings.
  steps(c,f,u,y,1.77,depth,.89,false);
  panelDoor(c,f,u,y,1.02,2.035,depth,tone(ink,.72),true);
  for(const x of [u-.563,u+.563])slab(c,f,x-.055,x+.055,y,t-.043,depth+.04,depth+.147,pale);
  slab(c,f,u-.635,u+.635,t-.12,t+.004,depth+.05,depth+.168,pale);
  for(const s of [-1,1]){
    const x=u+s*.816;
    slab(c,f,x-.056,x+.056,y,t+.108,depth+.7,depth+.814,ink);
    slab(c,f,x-.046,x+.046,y+.703,y+.805,depth+.085,depth+.812,pale);
    c.detail(n=>{
      for(let k=1;k<=4;k++)block(n,f,x-.022,x+.022,y,y+.757,depth+.153*k,depth+.153*k+.047,ink);
      beam(n,f.point(x,t-.43,depth+.79),f.point(x,t+.145,depth+.151),.071,.078,ink);
    });
  }
  for(const side of [-1,1]){
    const p=(x,h,d)=>f.point(u+side*x,t+h,d);
    c.b.quad(p(r+.176,.081,.05),p(r+.176,.081,depth+1.09),
      p(0,.577,depth+1.09),p(0,.577,.05),zinc);
    c.b.face(p(r+.176,.081,depth+1.075),p(0,.081,depth+1.075),p(0,.573,depth+1.075),ink);
    beam(c.b,p(r+.21,.081,depth+1.103),p(0,.59,depth+1.103),.083,.106,chalk);
    beam(c.b,p(r+.128,.06,.022),p(r+.128,.06,depth+1.103),.137,.123,ink);
  }
  const box=u+1.27;
  slab(c,f,box-.143,box+.143,1.54,1.872,.054,.174,seed%2?'#53728a':'#9f5445');
  face(c,f,box-.11,box+.11,1.766,1.81,.187,shadow);
  mat(c,rect(f,u-1.11,u+1.11,depth+.073,depth+2.14),'#a49378',.061,1.04);
}

function stove(c,f,u,s,rise,depth) {
  const y=s+rise*.48, q=-depth*.397;
  const h=y+rise*.49+.855;
  slab(c,f,u-.25,u+.25,y,h,q-.347,q+.347,'#9f5440');
  slab(c,f,u-.291,u+.291,h-.161,h,q-.391,q+.391,'#d3b598');
  slab(c,f,u-.172,u+.172,h-.041,h+.116,q-.243,q+.243,shadow);
  c.detail(n=>{
    for(let j=y+.08;j<h-.177;j+=.137)plane(n,f,u-.251,u+.251,j,j+.017,q+.35,tone(chalk,.59));
    for(const v of [u-.184,u+.184])for(const d of [q-.29,q+.29])
      block(n,f,v-.017,v+.017,h,h+.31,d-.016,d+.016,metal);
    block(n,f,u-.276,u+.276,h+.297,h+.356,q-.367,q+.367,metal);
  });
}

function home(c,p) {
  const {ring,index,barrack,doors,depth}=p;
  const [body,gablePaint,joinery,roof,eave,rise]=palettes[index], ink=paint(joinery);
  const log=[1,5,6].includes(index),base=levels(c.at,ring).mean;
  const faces=solid(c,ring,base,eave,body,'plaster',.39,'#6d6355');
  occupy(c,ring);
  for(const [side,f] of faces.entries()){
    const L=f.length,short=side%2===1;
    boards(c,f,eave,body,log);
    if(side===0)for(const u of doors)doorway(c,f,u+L/2,ink,barrack||index===0,index);
    const positions=short?[.265,.735]:side===0?
      barrack?[.068,.159,.338,.44,.56,.662,.841,.932]:L>10?[.108,.289,.711,.892]:[.225,.775]:
      Array.from({length:barrack?9:4},(_,i)=>(i+.5)/(barrack?9:4));
    for(const [i,t] of positions.entries()){
      const show=short&&!barrack||side===0&&!barrack&&L<10;
      casement(c,f,t*L,1.19,barrack?1.09:1.235,barrack?1.35:1.29,ink,index*31+i+side*7,show);
    }
    if(short) {
      const m=L/2;
      light(c,f,m,eave+.42,1.04,.739,2,index,chalk,.012,true);
      c.detail(n=>{
        for(let i=.19;i<L-.15;i+=.212){
          const h=rise*(1-2*Math.abs(i-m)/L)-.04;
          if(h>.03)plane(n,f,i-.008,i+.008,eave-.03,eave+h,.012,tone(gablePaint,.57));
        }
      });
    }
  }
  gable(c,ring,base,eave,rise,roof,gablePaint,0,0,.42);
  for(const u of (barrack?[.19,.54,.819]:[.315]))stove(c,faces[0],u*p.width,eave,rise,depth);
  if(index===0||index===4||index===5){
    const f=faces[0],p=(q,h)=>f.point(f.length*.726+q,eave+rise+h,-depth*.5);
    beam(c.b,p(0,-.157),p(0,2.279),.048,.048,metal);
    for(const h of [1.85,2.19])beam(c.b,p(-.827,h),p(.827,h),.034,.034,metal);
  }
}

function utility(c,p) {
  const {ring,width,depth,index,kind}=p, bath=kind==='bath';
  const wood=['#86684b','#927357','#9c7a5e','#816749'][index%4];
  const y=levels(c.at,ring).mean,eave=bath?2.49:2.27;
  const faces=solid(c,ring,y,eave,wood,'plaster',.19,'#756b5e'),f=faces[0];
  occupy(c,ring);
  for(const side of faces){
    if(bath)for(let h=.21;h<eave;h+=.235)face(c,side,0,side.length,h,h+.037,.016,tone(wood,.58));
    else c.detail(n=>{
      for(let i=.146;i<side.length;i+=.183)plane(n,side,i-.022,i,.23,eave,.013,tone(wood,.49));
    });
    for(const x of [.075,side.length-.075])slab(c,side,x-.071,x+.071,.086,eave,-.081,.067,tone(wood,.66));
  }
  const n=Math.max(1,Math.floor(width/3.23));
  for(let j=0;j<n;j++){
    const u=width*(.5+j)/n;
    panelDoor(c,f,u,.186,bath?.928:1.55,1.83,.024,tone(wood,.66));
    if(!bath)beam(c.b,f.point(u-.694,.231,.141),f.point(u+.678,1.953,.141),.074,.08,paint(wood));
  }
  if(bath){
    light(c,faces[1],depth*.5,1.217,.846,.55,2,index,chalk,.033,true);
    stove(c,f,width*.71,eave,.971,depth);
  }
  gable(c,ring,y,eave,.971,bath?'#787a76':'#735f53',wood,0,0,.236);
}

export function oldHouses(c) {
  for(const p of houses)home(c,p);
  for(const p of backs)utility(c,p);
}
