// The four parallel blocks at the end of the gravel road are the dominant
// public frontage. Window spacing and finishes are reconstructions, not
// photographed addresses. Side numbers are the edges of the OSM rings.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { newtownPane, faceTile, notices, ironDoor, callBox } from './newtown_faces.js';
import { drain, entry, flat, gable, levels, light, metal, paint,
  shaft, shadow, solid, steps, surface, tone, trim, zinc } from './newtown_forms.js';
import { face, mat, occupy, panelDoor, rect, rel, seat, slab, wallLamp } from './city_south_site.js';
import { centralColony } from './ne_central_colony.js';
import { house, dwellings, yards, distant, perimeter, sheds } from './ne_central_site.js';

const blocks = {
  // side, eaves, ridge rise, face, plinth, roof, entry paint
  431:[2,6.94,2.96,'#e1d6bd','#797370','#81a3b7','#486b73'],
  364:[0,6.90,2.86,'#d1b598','#846f62','#949795','#5a6651'],
  411:[0,6.76,2.69,'#ded1bb','#78746e','#b1aaa0','#425c69'],
  379:[2,7.15,2.29,'#e4d9c3','#877c73','#8ca3ae','#425669']
};

function glazing(c,f,u,sill,width,height,key,kind,frame) {
  const left=u-width/2, right=u+width/2, top=sill+height;
  slab(c,f,left-.09,right+.09,sill-.07,top+.08,-.02,.066,shadow);
  face(c,f,left,right,sill,top,.08,frame);
  const split=width>1.9?3:2, gap=(width-.058)/split;
  for(let j=0;j<split;j++){
    const l=left+.029+gap*j;
    newtownPane(c.glass,f,l+.037,l+gap-.037,sill+.07,top-.073,.089,key*3+j,kind);
  }
  c.detail(n=>{
    for(let j=1;j<split;j++){
      const x=left+.029+gap*j;
      block(n,f,x-.034,x+.034,sill+.02,top-.02,.065,.129,frame);
    }
    if(kind!=='room'||key%5===0)block(n,f,left,right,top-.407,top-.354,.084,.139,frame);
    else if(key%4===2)block(n,f,left,left+gap+.03,top-.427,top-.382,.084,.139,frame);
    block(n,f,left-.104,right+.104,sill-.077,sill+.009,.006,.224,zinc);
    block(n,f,left-.143,right+.143,top+.102,top+.227,.006,.096,paint('#bbb39e'));
  });
}

function porch(c,f,u,paintwork,office) {
  const doorHeight=2.12,y=office?.61:.51,w=office?1.9:1.24;
  const awning=office?2.04:1.48, top=doorHeight+y;
  steps(c,f,u,y,office?3.62:2.34,0,office?1.3:.81,true);
  panelDoor(c,f,u,y,w,doorHeight,0,paintwork,office);
  if(!office)faceTile(c.today.glass,f,u-w/2+.024,u+w/2-.024,y,top-.01,.117,ironDoor);
  else for(let i=0;i<2;i++)
    newtownPane(c.glass,f,u-w/2+i*w/2+.095,u-w/2+(i+1)*w/2-.095,y+.95,top-.095,.122,i,'entry');
  const lip=office?2.17:1.45;
  slab(c,f,u-lip,u+lip,top+.23,top+.356,-.036,awning,paintwork);
  slab(c,f,u-lip-.037,u+lip+.037,top+.356,top+.404,-.035,awning+.077,zinc);
  for(const d of [-1,1]){
    const x=u+d*(lip-.24);
    if(office)slab(c,f,x-.07,x+.07,rel(c,f,x,1.58)-.17,top+.23,1.51,1.65,paintwork);
    else beam(c.b,f.point(x,top-.37,.04),f.point(x,top+.247,awning-.16),.067,.057,metal);
  }
  wallLamp(c,f,u,top-.04);
  const post=u+w/2+.23,n=u-w/2-.81;
  slab(c.today,f,post-.1,post+.1,y+.94,y+1.32,.002,.093,metal);
  faceTile(c.today.glass,f,post-.094,post+.094,y+.96,y+1.3,.106,callBox);
  slab(c,f,n-.47,n+.47,1.34,1.99,-.014,.055,paintwork);
  faceTile(c.glass,f,n-.44,n+.44,1.37,1.96,.071,notices);
  for(const sign of [-1,1])seat(c,f,u+sign*3.91,.76,1.98,office?'#8b6950':paintwork);
}

function apartments(c,id) {
  const ring=house(id), [front,top,rise,finish,base,roof,colour]=blocks[id],office=id===379;
  const y=levels(c.at,ring).base, faces=solid(c,ring,y,top,finish,'brick',.54,base);
  occupy(c,ring);
  for(const [side,f] of faces.entries()){
    const L=f.length, long=L>24, door=side===front, mid=L*.5;
    slab(c,f,-.06,L+.06,.51,.57,-.05,.082,tone(base,1.35));
    if(id===364||office)for(const h of [3.27,6.24]) {
      surface(c.brick,f,0,L,h,h+.17,.011,tone(finish,id===364?.72:.83));
    }
    if(id===411)surface(c.brick,f,0,L,.57,.93,.013,tone(finish,.67));
    slab(c,f,-.14,L+.14,top-.28,top-.16,-.13,.17,tone(finish,.73));
    slab(c,f,-.22,L+.22,top-.16,top-.042,-.19,.23,trim);
    if(long) for(const u of [.52,L-.52]) drain(c,f,u,.15,top);
    // Pairs of rooms each side of a half-landing. End walls have a broad
    // central brick pier. Shallow concrete reveals keep their depth nearby.
    const bays=long? (door?[.069,.154,.262,.347,.417,.583,.653,.738,.846,.931]:
                             [.063,.145,.246,.341,.451,.549,.659,.754,.855,.937]):
                        (office?[.15,.36,.64,.85]:[.225,.775]);
    for(const [i,t] of bays.entries()){
      const u=t*L,k=id*7+side*19+i;
      const narrow=door && Math.abs(t-.5)<.09, wide=long&&!narrow&&((i+side)%4===1||office);
      const w=narrow?1.22:wide?1.99:1.56;
      for(let level=0;level<2;level++){
        const key=k+level*67;
        const panes=office&&side===0&&level===0&&(i===4||i===5)?c.today:c;
        glazing(panes,f,u,1.34+level*3.02,w,1.54,key,office?'hall':'room',
          key%7===0?paint('#b8a889'):key%4===0?paint('#cec8b9'):trim);
      }
      if(long&&i%2===0) {
        face(c,f,u-.33,u+.33,.22,.41,.035,shadow);
        c.detail(n=>{
          for(let j=-2;j<=2;j++)plane(n,f,u+j*.11-.012,u+j*.11+.012,.21,.42,.048,zinc);
        });
      }
    }
    if(door) {
      porch(c,f,mid,colour,office);
      glazing(c,f,mid,3.67,1.59,2.12,id,'stair',trim);
      // The short concrete apron carries the benches at the doorway.
      mat(c,rect(f,mid-5.4,mid+5.4,.05,1.28),'#afa696',.046,1.18);
    }
    if(!long)for(const u of [.26,L-.26])surface(c.brick,f,u-.21,u+.21,.57,top-.28,.036,tone(finish,.79));
    mat(c,rect(f,-.09,L+.08,0,.58),'#ada795',.034,1.35);
  }
  gable(c,ring,y,top,rise,roof,finish,0,office?5.3:6.15,.41);
  const side=faces[2], width=faces[1].length;
  for (const [j,t] of [ .255,.53,.757 ].entries()){
    for(const s of (id===431||office)?[.286,.702]:[j%2?.698:.288]) {
      const cap=top+rise*(1-2*Math.abs(s-.5));
      shaft(c,side,side.length*t,cap-.47,.82+(j%2)*.24,1.39,-width*s+.31,j%2?'#a8a89e':'#ac8a6e');
    }
  }
  c.detail(n=>{
    const p=(u,h)=>side.point(u,top+rise+h,-width/2);
    const a=side.length*.39;
    beam(n,p(a,-.32),p(a,1.94),.052,.052,metal);
    for(const h of [1.51,1.87])beam(n,p(a-.67,h),p(a+.67,h),.039,.041,metal);
  });
}

const works = {
  // side with main doors, eave, rise, walls, roof, door count, door material
  407:[2,4.65,2.19,'#d2c5ac','#a5b7bf',3,'#526775'],
  383:[0,3.76,1.49,'#c0b49e','#94a5af',2,'#5b706e'],
  360:[2,3.06,1.12,'#a28163','#877766',1,'#62584a'],
  435:[0,3.24,1.02,'#c6b8a5','#8494a4',3,'#5e5c52'],
  378:[0,3.61,1.41,'#bba997','#9d8b7c',3,'#896354'],
  455:[7,5.12,1.66,'#d0c7ae','#8795a2',3,'#3a5a60'],
  461:[0,4.37,2.34,'#d3c5b4','#aebbc6',2,'#5d7675'],
  392:[0,3.65,1.73,'#d3c9b0','#aea99d',3,'#7a6e56'],
  354:[0,3.12,1.09,'#ac8b6b','#a2adb1',1,'#66594d'],
  374:[0,3.66,1.17,'#cfc0a3','#a7aaa2',3,'#535858'],
  361:[0,2.99,1.01,'#d6c7b5','#8f8073',1,'#53636d'],
  51: [2,2.95,1.74,'#9c7c5f','#777a71',0,'#55675a'],
  417:[0,2.92,1.39,'#9c795b','#aaa89a',0,'#526b69']
};

function storeDoor(c,f,u,w,t,col,k) {
  const y=rel(c,f,u,.18)+.085,a=u-w/2,b=u+w/2;
  panelDoor(c,f,u,y,w,t-y-.17,0,col);
  mat(c,rect(f,a-.09,b+.09,0,.96),'#b2aa9b',.062,1);
  c.detail(n=>{
    for(const x of [a+.14,u+.058,u-.058,b-.14])
      block(n,f,x-.033,x+.033,y+.087,t-.24,.092,.14,tone(col,.67));
    for(const h of [y+.44,t-.63]){
      block(n,f,a+.058,b-.058,h,h+.062,.092,.14,tone(col,.72));
      for(const x of [a,b])block(n,f,x-.043,x+.043,h-.073,h+.13,.085,.16,metal);
    }
    if(k%2===0)for(let i=1;i<w/.24;i++){
      const x=a+i*.24;
      plane(n,f,x-.012,x+.012,y+.09,t-.26,.105,tone(col,.69));
    }
  });
}

function roomEnd(c,f,top,id,wood) {
  if(f.length<5)return;
  const n=wood?Math.floor(f.length/3.7):Math.floor(f.length/4.4);
  for(let j=0;j<n;j++){
    const u=f.length*(j+.5)/n;
    if(wood)glazing(c,f,u,1.12,1.33,1.26,j+id,'room',paint('#e3dac2'));
    else light(c,f,u,top-1.56,1.88,.91,3,id+j,trim,0,true);
  }
}
function workshop(c,id) {
  const ring=house(id), [side,top,rise,finish,roof,count,colour]=works[id];
  const wood=!count, y=levels(c.at,ring).base;
  const faces=solid(c,ring,y,top,finish,wood?'plaster':'brick',wood?.44:.31,'#766f63');
  occupy(c,ring);
  for(const [i,f] of faces.entries()){
    const L=f.length;
    if(i===side && count>0) {
      const bay=L/count, w=Math.min(top>4?4.21:3.34,bay*.817);
      for(let j=0;j<count;j++){
        const u=bay*(j+.5);
        const front=id===361?c.today:c;
        storeDoor(front,f,u,w,top-.22, j%2 ? colour : tone(colour,.74),j);
        if(bay>7.6||j===0)wallLamp(front,f,u,top-.34);
        if(bay>8.1)for(const s of [-1,1])
          light(front,f,u+s*(bay+w)/4,1.44,Math.min(2.46,(bay-w)*.31),1.24,3,j,trim,0,true);
        if(bay>12 && (id===407||id===455)) {
          const a=u-2.72, b=u+2.72;
          slab(c,f,a,b,top-.36,top-.24,.052,1.85,tone(roof,.72));
          for(const x of [a+.21,b-.21])beam(c.b,f.point(x,top-1.1,.076),f.point(x,top-.35,1.71),.07,.069,metal);
        }
      }
    } else if(i===side) {
      entry(c,f,L*.5,.45,1.07,2.05,colour);
      if(L>10)for(const u of [L*.184,L*.816])glazing(c,f,u,1.12,1.32,1.29,id,'room',trim);
    } else if((id===407&&i===1)||(id===455&&i===0)||(id===392&&i===3)||(id===461&&i===5)) {
      const narrow=L<11;
      storeDoor(c,f,L*.5,narrow?3.54:4.1,top-.29,colour,2);
      if(L>9)entry(c,f,narrow?L-1.33:L*.79,.27,1.1,2.07,colour);
      if(narrow)wallLamp(c,f,L*.5,top-.39);
    } else roomEnd(c,f,top,id+i,wood);
    if(L>=15)for(const u of [.29,L-.29])drain(c,f,u,.14,top);
    if(wood)c.detail(n=>{
      for(let h=.56;h<top;h+=.165)plane(n,f,.08,L-.08,h,h+.029,.012,tone(finish,.61));
      for (const u of [.09,L-.09])block(n,f,u-.11,u+.11,.42,top,-.082,.074,trim);
    });
    slab(c,f,-.102,L+.102,top-.183,top-.058,-.06,.145,tone(finish,.73));
  }
  if(id===455) {
    // Three real wings, preserving the open recess on the east.
    const [a,b,d,e,f,g,h,j]=ring;
    const extend=(p,q,t)=>p.map((v,k)=>q[k]+v-t[k]);
    const m=extend(d,a,b),n=extend(g,j,h);
    gable(c,[a,b,d,m],y,top,rise,roof,finish);
    gable(c,[m,e,f,n],y,top,1.26,roof,finish,1);
    gable(c,[n,g,h,j],y,top,rise,roof,finish);
  } else if(id===461) {
    gable(c,ring.slice(0,4),y,top,rise,roof,finish);
    gable(c,ring.slice(4),y,top,.71,roof,finish,1);
  } else gable(c,ring,y,top,rise,roof,finish,faces[0].length<faces[1].length?1:0);
  if(wood)shaft(c,faces[0],faces[0].length*.64,top+.12,.59,rise+.76,-1.3);
  if(id===407)for(let j=0;j<4;j++)shaft(c,faces[2],8+12*j,top+.73,1.35,1.55,-4.18,'#929084');
}

function shed(c,{ring,top,kind},id) {
  const steel=kind==='steel';
  const wood=['#8f7358','#766653','#a18b73','#817469','#aa8660'][id%5];
  const roof=['#777978','#696d6a','#8a6b5d','#8e9290','#88776a'][id%5];
  const y=levels(c.at,ring).base, faces=solid(c,ring,y,top,steel?'#a2a19a':wood,'plaster',.17,'#69635d');
  occupy(c,ring);
  const f=faces[0];
  if(steel){
    flat(c,ring,y,top,roof,metal,.067);
    const count=Math.max(1,Math.round(f.length/3.68)),bay=f.length/count;
    for(let j=0;j<count;j++)storeDoor(c,f,(j+.5)*bay,bay*.91,top-.03,
      ['#836154','#556c71','#946352','#695f56','#86908b'][(id+j)%5],j);
  } else {
    gable(c,ring,y,top,1.02,roof,wood,0,0,.24);
    const u=f.length*(f.length>5?.27:.5);
    panelDoor(c,f,u,rel(c,f,u,.16)+.085,1.2,1.87,0,tone(wood,.66));
    if(f.length>5)light(c,f,f.length*.74,1.05,1.2,.76,2,id);
    for (const wall of faces)c.detail(n=>{
      for(let i=.22;i<wall.length;i+=.265)
        plane(n,wall,i-.018,i+.018,.16,top,.021,tone(wood,.72));
      for(const v of [.08,wall.length-.08])block(n,wall,v-.082,v+.082,.15,top,-.067,.061,tone(wood,.67));
    });
  }
}

// The closed site is a single obstacle. Only broad exterior volumes and
// roof colours are depicted beyond the public side of the village.
function background(c) {
  occupy(c,perimeter);
  centralColony(c);
  for (const id of distant) {
    if(id===352)continue;
    const ring=house(id), y=levels(c.at,ring).base;
    const finish=id%2?'#e1dfd2':'#eee9de',roof=['#75889b','#96acb8','#a4aaa9','#6a879f'][id%4];
    const eave=[348,356,376,384,398,449,454,457].includes(id)?6.75:id===416?5.06:3.73;
    const faces=solid(c,ring,y,eave,finish,'brick',.47,'#76756e');
    if([363,404,415,425,427].includes(id))occupy(c,ring);
    for(const f of faces){
      if(f.length<5.7)continue;
      const n=Math.floor(f.length/3.83);
      for(let i=0;i<n;i++)for(let j=0;j<(eave>6?2:1);j++){
        const u=(i+.5)*f.length/n,h=1.37+j*2.98;
        face(c,f,u-.72,u+.72,h,h+1.41,.041,'#7e9fa2');
        face(c,f,u-.637,u+.637,h+.085,h+1.325,.065,'#525b5e');
        face(c,f,u-.036,u+.036,h,h+1.41,.084,trim);
      }
    }
    if(ring.length===4)gable({...c,detail(){}},ring,y,eave,1.74,roof,finish,
      faces[0].length>faces[1].length?0:1,3.6);
    else flat(c,ring,y,eave,roof);
  }
}

export function buildings(c) {
  for(const id of dwellings)apartments(c,id);
  for(const id of yards)workshop(c,id);
  sheds.forEach((annex,i)=>shed(c,annex,i));
  background(c);
}
