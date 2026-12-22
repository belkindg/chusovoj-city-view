// Polovinka, restored mining-period housing. Unit widths come from the local
// plan. Larger dwellings have two stairs and an attic over each section.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {col,skin,faceAt,foundation,steps,window,wallBase,roofWindow,chimney,hippedRoof} from './ne_pol_houses.js';
import {dist,clamp} from './ne_pol_ground.js';
import {civicBuilding} from './peak_pol_public.js';

const logWalls=['#b48a52','#a67143','#9f744d','#b47846','#ae8459','#885f3f','#be9360','#926349','#ac7850'];
const clapboard=['#9ba886','#dcc698','#d3b08a','#b5b796','#85a095','#769398','#c99364','#cbb888','#a69c7c'];
const casing=['#f2e6c5','#c6dcca','#efe1bd','#d5e6dc','#f4efd8','#c9e6db','#edd7b7'];
const doors=['#377679','#357994','#715545','#60774a','#8d5042','#367367','#58787b','#745344'];
const slate=['#8c8e86','#78817e','#827e71','#777876','#737876','#8b8579','#706d64','#8c6050'];
const dark=col('#514737'),mist=col('#cbc4a9'),shade=col('#67584a'),steel=col('#626662'),
  chalk=col('#ece5cc'),ash=col('#a19d91'),soot=col('#393d3d'),glass=col('#556b74');

// One seat per threshold. A front plane shared by the sill, stairs and
// door avoids disconnected porches on the sharp diagonal west of the stream.
function threshold(c,f,u,top,room,seed,trim,paint,shared,flat){
  const b=c.detail,k=c.fine,half=flat?.73:.49,d=flat?.135:.106,high=flat?2.28:2.04;
  const h=top+high,width=shared?2.08:1.55;
  const {landing}=steps(c,f,u,top,width,room,{
    landing:flat?1.16:shared?1.01:.86,tread:flat?.312:.29,
    deck:flat?'#918c80':'#79654d',edge:flat?'#c6bca7':'#ae936a'
  });
  block(b,f,u-half-.109,u+half+.109,top-.065,h+.14,-.027,d,trim);
  plane(b,f,u-half,u+half,top,h,d+.019,paint);
  if(flat){
    for(const a of [u-.65,u+.041]){
      plane(b,f,a,a+.61,top+.17,top+.92,d+.027,shade);
      plane(b,f,a,a+.61,top+1.04,h-.12,d+.027,glass);
      for(let j=0;j<2;j++)plane(k,f,a,a+.61,top+1.38+.36*j,top+1.41+.36*j,d+.035,trim);
    }
    plane(b,f,u-.021,u+.021,top,h,d+.045,trim);
  }else{
    const lighter=col(seed%2?'#917357':'#496d6d');
    for(const q of [-1,1]){
      const a=u+q*.205;
      plane(k,f,a-.172,a+.172,top+.14,top+.87,d+.028,lighter);
      plane(k,f,a-.172,a+.172,top+1.04,h-.16,d+.03,seed%4?glass:lighter);
      if(seed%4)plane(k,f,a-.18,a+.18,h-.46,h-.428,d+.038,paint);
    }
  }
  block(k,f,u+half-.144,u+half-.106,top+.89,top+1.12,d+.049,d+.123,soot);
  const depth=Math.min(room,landing+.37),cap=h+.27,span=shared?1.23:.96,lid=col(slate[seed%slate.length]);
  if(!shared&&seed%3!==1){
    for(const sign of [-1,1]){
      b.quad(f.point(u,cap+.39),f.point(u+span*sign,cap),f.point(u+span*sign,cap,depth),f.point(u,cap+.39,depth),lid);
      beam(k,f.point(u,cap+.39,depth),f.point(u+span*sign,cap,depth),.082,.091,trim);
    }
    b.face(f.point(u-span,cap,depth-.02),f.point(u+span,cap,depth-.02),f.point(u,cap+.39,depth-.02),paint);
  }else{
    b.quad(f.point(u-span,cap+.23),f.point(u+span,cap+.23),f.point(u+span,cap,depth),f.point(u-span,cap,depth),lid);
    block(b,f,u-span,u+span,cap-.11,cap,depth-.08,depth,trim);
  }
  for(const q of [-1,1]){
    const x=u+q*(width*.5-.088);
    if(shared||seed%2)beam(b,f.point(x,cap-.56,.1),f.point(x,cap-.013,depth-.09),.079,.073,dark);
    else{
      block(b,f,x-.046,x+.046,top,cap+.094,landing-.17,landing-.08,trim);
      plane(k,f,x-.081,x+.081,cap-.33,cap-.18,landing-.064,paint);
    }
  }
  if(flat||seed%3===0){
    const x=u-(flat?1.13:.86);
    block(k,f,x-.164,x+.164,top+.99,top+1.32,.01,.132,col('#36526b'));
    plane(k,f,x-.119,x+.119,top+1.244,top+1.267,.14,chalk);
  }
}

function sash(c,f,u,y,w,h,seed,trim,paint,front){
  const b=c.detail,k=c.fine,l=u-w/2,r=u+w/2,t=y+h;
  // From a distance the dark inset stays readable even as trim disappears.
  plane(c.b,f,l-.055,r+.055,y-.048,t+.05,.018,glass);
  plane(b,f,l-.139,r+.139,y-.1,t+.118,.036,trim);
  newtownPane(c.glass,f,l,r,y,t,.056,seed,seed%3?'room':'hall');
  plane(b,f,u-.022,u+.022,y,t,.07,trim);
  plane(b,f,l,r,y+h*.68,y+h*.68+.046,.073,trim);
  if(!front)return;
  plane(k,f,l-.18,r+.18,y-.13,y-.055,.119,paint);
  k.quad(f.point(l-.17,y-.05),f.point(r+.17,y-.05),f.point(r+.17,y-.05,.13),f.point(l-.17,y-.05,.13),trim);
  for(const a of [l-.166,r+.1]){
    plane(k,f,a,a+.067,y-.17,t+.164,.091,paint);
    k.face(f.point(a-.028,y-.144,.109),f.point(a+.092,y-.144,.109),f.point(a+.035,y-.253,.109),trim);
  }
  plane(b,f,l-.21,r+.21,t+.077,t+.163,.119,paint);
  k.face(f.point(l-.199,t+.164,.108),f.point(r+.199,t+.164,.108),f.point(u,t+.314,.108),trim);
  const rosette=(x,bottom,size,fill)=>{
    k.quad(f.point(x-size,bottom,.123),f.point(x,bottom+size,.123),
      f.point(x+size,bottom,.123),f.point(x,bottom-size,.123),fill);
  };
  rosette(u,t+.232,.059,paint);
  for(const x of [l+.13,r-.13])rosette(x,t+.119,.04,trim);
}

function gable(c,f,h,rise,trim,accent){
  const b=c.detail,u=f.length/2;
  const P=(x,y,d=.337)=>f.point(x,h+y,d);
  for(const sign of [-1,1]){
    const edge=u+sign*(u+.28);
    beam(b,P(u,rise),P(edge,.002),.098,.126,trim);
    const inner=u+sign*(u-.32);
    c.fine.quad(P(u,rise-.268),P(inner,.04),P(inner,.111),P(u,rise-.198),accent);
  }
  const l=u-.51,r=u+.51,top=Math.min(1.25,rise*.62);
  plane(b,f,l-.084,r+.084,h+.214,h+top+.097,.352,trim);
  plane(b,f,l,r,h+.307,h+top,.367,glass);
  plane(b,f,u-.022,u+.022,h+.304,h+top,.392,trim);
  plane(c.fine,f,l,r,h+top*.74,h+top*.74+.039,.393,trim);
  for(let i=-1;i<=1;i++)plane(c.fine,f,u+i*.184-.031,u+i*.184+.031,h+.045,h+.16,.395,accent);
}

function balcony(c,f,x,h,trim,seed){
  const k=c.fine,l=x-1.065,r=x+1.065,t=h+.97;
  block(c.detail,f,l,r,h-.13,h,.012,1.032,ash);
  plane(k,f,l,r,h+.08,t-.13,1.009,col(seed%2?'#6b8575':'#96705c'));
  for(const a of [l,r]){
    beam(k,f.point(a,h,1.015),f.point(a,t,1.015),.046,.047,steel);
    beam(k,f.point(a,t,.03),f.point(a,t,1.015),.044,.054,steel);
    beam(k,f.point(a,h-.56,.05),f.point(a,h-.11,.81),.056,.054,steel);
  }
  for(let j=1;j<8;j++)plane(k,f,l+j*.266-.014,l+j*.266+.014,h+.04,t,1.025,trim);
  beam(k,f.point(l,t,1.02),f.point(r,t,1.02),.047,.046,steel);
}
const workshops=new Set(['stock','mill','store']);
const collective=new Set(['wood','miner','long']);
const domestic=new Set(['family','hut','two','gable']);
export function house(c,J,row){
  const [kind,y,p,entrances]=row;
  // On a steep slope the datum stays flat. Small high spots near a footway
  // can reveal more of the downhill foundation, never part of a window.
  const footing=foundation(c.at,p,y);
  const lift=Math.max(0,footing.hi-.22);
  const Y=y+lift,bottom=footing.bottom-lift;
  if(workshops.has(kind))return workshop(c,Y,p,bottom,kind);
  if(!collective.has(kind)&&!domestic.has(kind))return civicBuilding(c,J,kind,Y,p,bottom,entrances);
  const id=(J*47+19),flat=kind==='miner',timber=kind==='wood',pair=kind==='two',
    shared=collective.has(kind),two=timber||flat;
  const log=!shared&&(id%5<3||kind==='gable'),paint=col(flat?['#dec29a','#d5ae7e','#ccbe99'][id%3]
    :log?logWalls[id%logWalls.length]:clapboard[(id+2)%clapboard.length]);
  const trim=col(casing[(id>>1)%casing.length]),accent=col(doors[(id>>2)%doors.length]);
  const cover=col(slate[(id>>3)%slate.length]);
  const front=faceAt(p,0,Y),W=front.length,D=dist(p[1],p[2]);
  const level=flat?.51:shared?.44:.37,stage=flat?3.2:shared?3.04:2.83;
  const eave=level+stage*(two?2:1)+(id%3)*.057+.04;
  const faceGable=kind==='gable'||(!shared&&W<D*1.11&&!pair);
  const roofMode=flat||timber&&id%3===1?'hip':'gable';
  const rise=Math.min(shared?3.35:3.07,Math.min(W,D)*(shared?.263:.326));
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length,b=c.detail,k=c.fine,main=i===0;
    const wt=flat?c.plaster:log?c.log:c.boards;
    wallBase(c,f,bottom,eave,level-.036,wt,paint,flat?'#827568':'#675c4e',log?2.44:2.19);
    plane(b,f,.01,L-.01,eave-.221,eave-.13,.064,trim);
    for(const a of [0,L-.177]){
      plane(b,f,a,a+.177,level-.061,eave-.17,.055,flat?chalk:trim);
      // The end grain is exposed at alternate courses on a hewn log wall.
      if(log&&main)for(let j=0;j<7;j++)plane(k,f,a-.048,a+.23,level+.405*j,level+.16+.405*j,.087,shade);
    }
    if(two)plane(b,f,0,L,level+stage-.20,level+stage-.11,.037,trim);
    if(flat){
      block(b,f,-.027,L+.027,eave-.35,eave-.22,.01,.16,trim);
      for(const a of [.34,L-.34])block(b,f,a-.055,a+.055,.45,eave-.15,.09,.205,steel);
    }
    const doorList=main?entrances.map(([t,room])=>[L*(t+.5),room]):[];
    for(const [u,room]of doorList){
      threshold(c,f,u,level,room,id,trim,accent,shared,flat);
      if(two){
        window(c,f,u,3.07,1.25,2.26,id+13,{trim,kind:'stair',civic:flat});
        for(let j=1;j<=2;j++)plane(k,f,u-.61,u+.61,3.07+j*.693,3.122+j*.693,.089,trim);
      }
    }
    const spans=[],half=shared?1.42:1.087;
    let start=.27;
    for(const [u] of doorList){spans.push([start,u-half]);start=u+half;}
    spans.push([start,L-.27]);
    const endWall=i%2===1;
    const pitch=shared?endWall?3.84:2.92:main?2.34:endWall?3.8:3.24;
    const sashH=flat?1.62:shared?1.48:1.29;
    for(const [l,r]of spans){
      const num=Math.max(1,Math.round((r-l)/pitch));
      for(let j=0;j<num;j++){
        const u=l+(r-l)*(j+.5)/num,seed=id+11*i+j+Math.floor(u)*13;
        if(!main&&!shared&&((i===2&&j===num-1&&id%3!==1)||(endWall&&j===1&&(i+id)%3===0)))continue;
        for(let h=0;h<(two?2:1);h++){
          const balconyDoor=flat&&h===1&&i===2&&j%4===1;
          const y0=level+stage*h+(balconyDoor?.062:shared?.815:.774);
          const w=flat?1.46:shared?1.26:1.005;
          if(flat){
            window(c,f,u,y0,w,balconyDoor?2.38:sashH,seed+h*37,{trim,kind:endWall?'hall':'room'});
            if(balconyDoor)balcony(c,f,u,level+stage,trim,id+j);
            if(main)plane(k,f,u-.95,u+.95,y0+sashH+.076,y0+sashH+.18,.098,trim);
          }else sash(c,f,u,y0,w,sashH,seed+h*37,trim,accent,main);
        }
        if(shared&&j%3===1)plane(k,f,u-.17,u+.17,.11,.294,.043,soot);
      }
    }
    if(roofMode==='gable'&&((i%2===0)===faceGable))gable(c,f,eave,rise,trim,accent);
  }
  hippedRoof(c,c.polygon,p,Y+eave,rise,cover,roofMode,paint,[front.nx,front.nz,faceGable?'across':'along'],{edgeFaces:true});
  const chimneys=shared&&W>20?[.19,.5,.82]:pair?[.24,.73]:[faceGable?.48:.36];
  for(const t of chimneys)chimney(c,front,t*W,eave-.06,-D*(faceGable?.59:.45),rise+.58,id%2?'#945943':'#a5765a');
  if(shared&&W>16)for(const t of W>27?[.32,.68]:[.5])roofWindow(c,front,W*t,eave+.49,3.02,cover);
  c.collision.insert([p]);
}

function workshop(c,Y,p,bottom,kind){
  const W=dist(p[0],p[1]),D=dist(p[1],p[2]),t=kind==='mill'?5.82:kind==='store'?4.5:3.5;
  const paint=col(kind==='mill'?'#b28b5a':'#9b805f');
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length;
    wallBase(c,f,bottom,t,.22,c.boards,paint,'#726b5c');
    const n=Math.max(1,Math.floor(L/4.7));
    for(let j=0;j<n;j++){
      const x=L*(j+.5)/n;
      if(!i&&(j%3===0||kind==='stock')){
        const lintel=Math.min(t-.43,3.55),b=c.detail;
        plane(b,f,x-1.96,x+1.96,.039,lintel,.027,soot);
        for(const sign of [-1,1]){
          const u=x+sign*.946;
          skin(c.boards,f,u-.925,u+.925,.073,lintel-.028,.064,kind==='mill'?'#627565':'#745640');
          for(const a of [.29,lintel-.29])plane(b,f,u-.926,u+.926,a,a+.083,.091,shade);
          beam(c.fine,f.point(x+sign*.09,.38,.1),f.point(x+sign*1.81,lintel-.30,.1),.085,.08,shade);
        }
      }else if(kind!=='stock')window(c,f,x,t-1.97,1.85,1.21,j+i*5,{kind:'hall',trim:mist,sashes:3});
      if(!i||i===2)block(c.detail,f,L*j/n,L*j/n+.16,.23,t-.12,.018,.109,shade);
    }
  }
  const cover=col('#6b6e65');
  hippedRoof(c,c.polygon,p,Y+t,D*.21,cover,'gable',paint,null,{edgeFaces:true});
  if(kind==='mill')for(const u of [W*.21,W*.53])chimney(c,faceAt(p,0,Y),u,t,-D*.55,D*.21+1.08);
  c.collision.insert([p]);
}

// The cold frames on existing gardens keep their mapped footprint. Their
// steep glazed sashes and timber rafters belong to the earlier scene.
export function frameHouse(c,p){
  const f0=faceAt(p,0,0),f1=faceAt(p,1,0);
  const side=f0.length<f1.length?0:1;
  const Y=c.at(...p[0])+.5*(c.at(...p[2])-c.at(...p[0]));
  const {bottom,hi}=foundation(c.at,p,Y),eave=Math.max(1.17,hi+1.03);
  const W=dist(p[side],p[side+1]),D=dist(p[(side+1)%4],p[(side+2)%4]);
  const f=faceAt(p,side,Y),panes=col('#a9c0af'),ridge=eave+.35*W;
  for(let i=0;i<4;i++){
    const a=faceAt(p,i,Y),w=a.length,n=Math.max(2,Math.floor(w/1.2));
    plane(c.b,a,0,w,bottom,eave,.008,panes);
    for(let j=0;j<n;j++)plane(c.fine,a,j*w/n,j*w/n+.068,bottom,eave,.023,chalk);
    plane(c.detail,a,0,w,eave-.072,eave,.036,trimWood);
  }
  for(const sign of [-1,1]){
    const a=W*.5*(1+sign),point=(u,y,d)=>f.point(u,y,-d);
    c.b.quad(point(a,eave,0),point(a,eave,D),point(W/2,ridge,D),point(W/2,ridge,0),panes);
    for(const d of [0,D])c.b.face(point(0,eave,d),point(W,eave,d),point(W/2,ridge,d),panes);
    for(let j=0;j<=Math.floor(D);j++){
      const d=j*D/Math.floor(D);
      beam(c.fine,point(a,eave+.02,d),point(W/2,ridge+.02,d),.046,.046,chalk);
    }
  }
  c.collision.insert([p]);
}
const trimWood=col('#ae895c');

export function yardBuilding(c,id,row){
  const [kind,p]=row,fire=kind==='banya',long=kind==='row';
  const x=(p[0][0]+p[2][0])*.5,z=(p[0][1]+p[2][1])*.5,Y=c.at(x,z);
  const {bottom,hi}=foundation(c.at,p,Y),t=Math.max(.02,hi)+(long?2.37:fire?2.34:2.09);
  const wall=col(logWalls[(id*3+7)%logWalls.length]),lid=col(slate[(id+2)%slate.length]);
  const front=faceAt(p,0,Y),D=dist(p[1],p[2]);
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length;
    skin(fire?c.log:c.boards,f,0,L,bottom,t,0,wall);
    plane(c.detail,f,0,L,t-.13,t,.025,shade);
    if(i===0){
      const count=long?Math.round(L/2.94):1;
      for(let j=0;j<count;j++){
        const u=L*(j+.5)/count,left=u-(long?.78:.57),right=u+(long?.78:.57);
        const [x,,z]=f.point(u,0,.12),base=c.at(x,z)-Y;
        const h=Math.min(t-.107,base+1.875);
        plane(c.detail,f,left-.069,right+.069,base-.131,h+.073,.027,dark);
        plane(c.detail,f,left,right,base-.06,h,.046,col(doors[(id+j*2)%doors.length]));
        for(const y of [base+.13,h-.176])plane(c.fine,f,left,right,y,y+.087,.069,shade);
        c.fine.quad(f.point(left+.02,base+.19,.079),f.point(right-.015,h-.13,.079),
          f.point(right-.015,h-.027,.079),f.point(left+.02,base+.293,.079),shade);
        if(long)plane(c.fine,f,u-.023,u+.023,base,h,.084,dark);
      }
    }else if(fire&&i===1){
      plane(c.detail,f,L*.5-.397,L*.5+.397,t-.96,t-.38,.024,mist);
      plane(c.detail,f,L*.5-.337,L*.5+.337,t-.907,t-.44,.048,glass);
    }
  }
  const rise=fire?1.38:long?.83:.97;
  hippedRoof(c,c.polygon,p,Y+t,rise,lid,'gable',wall);
  if(fire)chimney(c,front,front.length*.29,t,-D*.51,rise+.56);
  c.collision.insert([p]);
}

