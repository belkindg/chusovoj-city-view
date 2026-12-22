// The sixteen remaining large outlines in Old Chusovoy. Geometry is tied
// to the city rings. Keep the source order, including the re-entrant corners.
// Where trees or other buildings conceal the walls the openings are estimates.
// Roof photographs, camera positions and uncertainties are in inner/source.json,
// inner/angles.json, inner/follow.json and inner/notes.md in the working archive.
import { block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { groundedVehicleFrame, drawVehicle } from './vehicles.js';
import { drapePolygon } from './works.js';
import { paint, trim, metal, tone, mix, light, pad, entry, gable, flat, shaft } from './newtown_forms.js';
import { datum, grade, point, strip, walls, apron, door, bay, canopy, panes, pilasters, gutters, vent, eaves, felt, pitched } from './old_inner_forms.js';
import { sport } from './old_inner_sport.js';
import { timberHouse } from './old_inner_home.js';

const cream=paint('#dfd6be'),slate=paint('#616565');
const brown=paint('#80614f');
function press(c,f,l,r,lo,hi,fill,spacing=.255){
  c.detail(b=>{
    for(let x=l;x<r-.02;x+=spacing)plane(b,f,x,x+.02,lo,hi,.025,paint(fill));
  });
}
function seams(c,f,top,positions,width=1.27){
  c.detail(b=>{
    const color=paint('#918e82');
    for(let y=top-width;y>.94;y-=width)plane(b,f,0,f.length,y-.017,y+.019,.03,color);
    for(const x of positions)plane(b,f,x-.024,x+.024,.59,top-.09,.03,color);
  });
}
function safety(c,f,positions,d,color='#8c6447'){
  for(const u of positions){
    const y=grade(c,f,u,d);
    block(c.b,f,u-.098,u+.098,y-.092,y+.81,d-.081,d+.081,paint(color));
    block(c.b,f,u-.103,u+.103,y+.51,y+.649,d-.087,d+.087,trim);
  }
}

// 1098. The dark, almost square deck has a centre seam, a patched strip
// and a small roof shaft on the side of the access lane.
function square(c,r){
  const Y=datum(c,r),h=6.14;
  const f=walls(c,r,Y,h,'#bbaa91','brick','#71675c',.62);
  felt(c,r,Y,h,'#545154','#676463');
  eaves(c,f,h,'#969087');
  const front=f[1];
  apron(c,front,-.38,23.83,5.37,'#a29a8c');
  bay(c,front,7.08,4.22,4.07,'#576568',1);
  bay(c,front,13.04,4.04,4.07,'#66584d');
  door(c,front,18.56,'#555d63');
  panes(c,front,[2.39,21.74],2.58,2.19,1.26,3);
  canopy(c,front,4.2,15.77,4.72,1.99,'#838882');
  gutters(c,front,[.58,23.89],h);
  safety(c,front,[4.47,10.03,15.57],.55);
  pilasters(c,f[0],[.2,6.54,12.95,19.31,25.66],h,'#c9b595');
  panes(c,f[0],[3.37,9.73,16.13],3.12,3.47,1.61,4,'#d0c5af');
  door(c,f[0],22.59,'#704f44',1.12,false);
  apron(c,f[0],19.43,25.96,4.6);
  for(const u of [3.21,12.37,20.94])vent(c,f[3],u,4.16);
  gutters(c,f[3],[.53,23.78],h);
  block(c.b,f[0],11.98,12.38,h,h+.084,-24.18,-.24,slate);
  shaft(c,f[0],19.44,h-.02,.94,.98,-9.1,'#747473');
  shaft(c,f[1],5.93,h-.03,.51,1.07,-2.76,'#888886');
}

// 1099. The two roof colours change at the long western wall of the
// footprint. The replacement red wing is visible beyond that line in 2022.
function paired(c,r){
  const Y=datum(c,r),h=5.37;
  const f=walls(c,r,Y,h,['#b4b9b1','#bfb5a5',null,'#a8aaaa'],'plaster','#7a7870');
  pitched(c,r,Y,h,.96,.52,['#93989a','#a7abad'],'#c3beb0',.19);
  press(c,f[0],.01,24.35,.67,h-.08,'#92948e');
  bay(c,f[1],7.1,4.54,3.92,'#636b68',2);
  door(c,f[1],2.42,'#455859',1.08,false);
  panes(c,f[0],[3.05,7.41,11.77,16.13],2.72,2.6,1.5,3);
  door(c,f[0],21.45,'#584e45');
  apron(c,f[0],.05,24.54,3.2,'#aea695');
  gutters(c,f[0],[.37,23.83],h);
  const a=r[3],b=point(f[0],27.38,-13.02);
  const west=[a,b,point(f[0],27.38,-26.57),point(f[0],.01,-26.57)];
  c.collision.insert([west]);
  const z=datum(c,west),roof=6.54;
  const g=walls(c,west,z,roof,'#c1b8a4','plaster','#877f70',.57);
  pitched(c,west,z,roof,1.92,.48,['#b44835','#ad4634'],'#ac4d39',.22);
  bay(c,g[1],6.38,5.03,4.6,'#835448',1);
  panes(c,g[1],[2,11.4],2.71,1.61,1.84,2);
  canopy(c,g[1],3.12,9.72,5.14,1.28,'#974b3e');
  apron(c,f[1],-.18,f[1].length+.04,7.27,'#a19a88');
  apron(c,g[1],-.07,g[1].length,4.54,'#a8a08f',.074);
  safety(c,g[1],[3.38,9.34],.8);
  panes(c,g[2],[3.3,8.44,13.6,18.76,23.93],3.94,3.58,1.34,4,'#d3d2c3');
  gutters(c,g[2],[.46,26.83],roof);
  eaves(c,[g[2],g[3]],roof,'#ac4c3d');
}

// 1101. The ridge is parallel to the long southern wall. A short return
// on the north side accounts for the step in the measured outline.
function scarlet(c,r){
  const Y=datum(c,r),h=5.94,f=walls(c,r,Y,h,'#ded0af','plaster','#8a8071',.57);
  const A=r[1],B=r[2],D=mix(r[2],r[3],.765),E=r[0];
  gable(c,[A,B,D,E],Y,h,2.75,'#ad4237','#d49568',0,5.24,.31);
  const lower=[r[5],D,r[3],r[4]];
  const q=(i,y)=>[lower[i][0],Y+y,lower[i][1]];
  c.b.quad(q(0,h+.4),q(1,h+.4),q(2,h),q(3,h),paint('#9e3f37'));
  for(const i of [0,1])c.b.face(q(i,h+.4),q(i,h),q(3-i,h),paint('#d9c79e'));
  eaves(c,f,h,'#ede2ca');
  panes(c,f[1],[2.46,5.96,9.46,21.18,24.68,28.18],1.53,2.31,1.86,3);
  pilasters(c,f[1],[.2,11.61,19.05,30.59],h,'#d4bf9d',.31);
  door(c,f[1],15.29,'#5a6c6c',1.63,false,true,.31);
  canopy(c,f[1],12.42,18.19,3.42,1.92,'#9a4537',true);
  apron(c,f[1],-.05,31.21,3.69);
  gutters(c,f[1],[.65,30.29],h);
  bay(c,f[2],11.09,3.82,3.54,'#745547',1);
  door(c,f[2],5.68,'#675b52',1.06);
  panes(c,f[2],[2.43,14.89],2.08,1.76,1.62,2);
  apron(c,f[2],-1.18,16.86,6.58,'#a19a89');
  panes(c,f[0],[3,6.55,10.17],2.73,1.81,1.22,2);
  canopy(c,f[0],.1,5.38,3.45,2.37,'#4c6481',true);
  door(c,f[0],1.31,'#595448',.96,false);
  vent(c,f[5],8.33,3.84);
  gutters(c,f[3],[.42,14.22],h);
}

// 1128. Looking southwest from Dekabristov one sees the four paired
// upper windows, centre porch, dormer and turquoise plaster. No shop names.
function turquoise(c,r){
  const Y=datum(c,r),h=7.65;
  const green=paint('#72b6a3'),band=paint('#91c5af'),frame=paint('#d8c9a9'),roof=paint('#786f67');
  const f=walls(c,r,Y,h,green,'plaster','#6e675c',.72);
  gable(c,r,Y,h,2.66,roof,green,0,7.12,.49);
  for(const s of f){
    block(c.b,s,-.06,s.length+.06,4.31,4.48,-.035,.164,band);
    block(c.b,s,-.07,s.length+.07,h-.29,h-.098,-.072,.276,band);
    block(c.b,s,0,s.length,h-.39,h-.32,.002,.12,tone(green,.84));
  }
  const front=f[3],mid=front.length/2;
  const top=[2.49,5.19,10.51,13.21];
  panes(c,front,top,4.62,1.169,1.82,2,frame,true,2);
  const entryY=Math.max(.55,grade(c,front,mid)+.49);
  entry(c,front,mid,entryY,1.78,2.62,'#846f5c',0,false,false);
  for(const u of [mid-1.26,mid+1.26]){
    const y=grade(c,front,u);
    block(c.b,front,u-.067,u+.065,y-.03,3.31,1.54,1.678,metal);
    beam(c.b,front.point(u,.58,.14),front.point(u,.58,1.54),.047,.062,metal);
  }
  const p=(x,h,d)=>front.point(mid+x,h,d);
  for(const s of [-1,1]){
    c.b.quad(p(0,4.06,.02),p(0,4.06,1.96),p(1.54*s,3.34,1.96),p(1.54*s,3.34,.02),paint('#376f60'));
    beam(c.b,p(1.54*s,3.34,1.96),p(0,4.06,1.96),.131,.139,metal);
    const a=mid+s*4.53,half=s<0?2.57:2.13,lo=s<0?1.31:3.47;
    block(c.b,front,a-half,a+half,lo,4.11,.004,.104,tone(green,.62));
    plane(c.b,front,a-half+.061,a+half-.061,lo+.055,4.04,.117,paint(s<0?'#bdb8a2':'#c6c0b6'));
    if(s<0){
      plane(c.b,front,a-half+.061,a+half-.061,3.47,4.04,.128,paint('#934e43'));
      plane(c.b,front,a-half+.061,a+half-.061,1.36,1.55,.128,paint('#858e80'));
    }else{
      for(const x of [a-1.04,a+1.51])plane(c.b,front,x-.61,x+.61,2.39,2.88,.033,tone(green,.85));
    }
  }
  c.b.face(p(-1.46,3.34,1.94),p(1.46,3.34,1.94),p(0,4.03,1.94),paint('#426e62'));
  const lot=[[-1.27,-.07],[18.1,-.07],[18.1,7.91],[14.66,10.52],[10.24,14.96],[7.9,20.28],[7.21,25.7],[-1.07,21.11]];
  pad(c,lot.map(([u,d])=>point(front,u,d)),'#a19b8f',.069);
  // Opposite parking directions in the 2013 view. The models are approximate.
  for(const [u,d,angle,model,paint]of [[13.61,3.22,249,'vaz2109','#dddcd2'],[3.45,3.95,61,'vaz2107','#38544d']]){
    const frame=groundedVehicleFrame(point(front,u,d),angle,1,(x,z)=>c.at(x,z)+.07,
      [[-1.24,.83,.299,.19],[1.2,.83,.299,.19]]);
    drawVehicle(c.b,model,frame,{paint});
    c.detail(b=>drawVehicle(b,model,frame,{paint},true));
    c.collision.insert([[[-2,-.8],[2,-.8],[2,.8],[-2,.8]].map(([s,q])=>{
      const [x,,z]=frame(s,q,0);return [x,z];
    })]);
  }
  // Vertical dormer on the hipped end and a small gable in the south slope.
  block(c.b,front,mid-.917,mid+.917,h+.55,h+1.88,-4.84,-1.568,brown);
  light(c,front,mid,h+.785,1.018,.878,2,0,'#857967',-1.568);
  block(c.b,front,mid-1.16,mid+1.16,h+1.87,h+2.013,-5.13,-1.28,slate);
  const a=f[0].length*.54,q=(u,y,d)=>f[0].point(a+u,y,d);
  for(const s of [-1,1]){
    c.b.face(q(s*1.52,h,.24),q(0,h+1.12,.24),q(0,h+1.12,-3.15),roof);
    beam(c.b,q(s*1.52,h,.241),q(0,h+1.12,.241),.123,.124,trim);
  }
  c.b.face(q(-1.52,h,.22),q(0,h+1.12,.22),q(1.52,h,.22),green);
  for(const i of [0,2]){
    const seq=[2.37,5.89,9.41,13.01,16.54,20.06];
    panes(c,f[i],seq,4.63,1.21,1.81,2,frame,true,i+1);
    panes(c,f[i],i===0?[2.37,5.89,16.54,20.06]:[5.89,9.41,16.54],1.65,1.23,1.66,2,frame,true,i+3);
    gutters(c,f[i],[.37,f[i].length-.37],h,'#7a9381');
  }
  panes(c,f[1],top,4.63,1.15,1.81,2,frame,true,2);
  panes(c,f[1],[2.49,5.19],1.64,1.16,1.68,2,frame);
  door(c,f[1],10.51,'#495c50',1.27,true,false,.43);
  apron(c,f[1],7.66,13.67,3.52);
}


// 1132. Narrow lane on the long northeast face. Put the wide access at the
// end of the block, with only a shallow pedestrian landing along the lane.
function narrow(c,r){
  const Y=datum(c,r),h=4.32,f=walls(c,r,Y,h,'#c6b8a5','brick');
  pitched(c,r,Y,h,1.18,.505,['#655e5a','#726a62'],'#b49c83');
  panes(c,f[0],[2.2,5.64,9.08,15.74,19.18,22.03],1.68,1.69,1.6,2);
  door(c,f[0],12.27,'#554d43',1.22,true,false,.193);
  apron(c,f[0],.06,23.74,1.64,'#b5ab98');
  gutters(c,f[0],[.43,23.36],h);
  bay(c,f[1],6.96,4.02,3.34,'#5e7270',1);
  light(c,f[1],2.53,2.29,1.45,1.22,2,0,trim,0,true);
  vent(c,f[1],11.19,2.8);
  apron(c,f[1],-.28,12.47,5.34,'#afa596');
  canopy(c,f[2],3.27,18.61,3.39,1.54,'#8c867a',true);
  for(const [j,u]of [5.22,10.87,16.56].entries())bay(c,f[2],u,2.53,2.57,j===1?'#746452':'#756f5f',1);
  apron(c,f[2],1.69,21.31,3.35,'#ad9f8b');
  vent(c,f[3],5.96,3.46,1.36,.54);
}

// 1138. The short west return is tight against a mapped fence. Its
// opposite end faces the yard in the overhead survey.
function longLow(c,r){
  const Y=datum(c,r),h=4.67,f=walls(c,r,Y,h,'#b49d86','brick','#796753');
  felt(c,r,Y,h,'#474546','#5c5953');
  eaves(c,[f[0],f[1],f[2]],h,'#836f5f');
  vent(c,f[3],5.49,3.48,1.49);
  bay(c,f[1],3.88,4.21,3.58,'#5d6459',1);
  door(c,f[1],8.38,'#3f6259',1.19);
  apron(c,f[1],-1.96,12.05,6.25,'#aa9e8d');
  panes(c,f[0],[3.73,8.67,13.61,18.55,23.49],2.42,2.31,1.18,3,'#938e73');
  for(const u of [4.08,10.87,16.95])bay(c,f[2],u,3.01,2.83,'#665849',2);
  canopy(c,f[2],13.13,23.42,3.72,2.15,'#688375',true);
  door(c,f[2],21.42,'#345f50',1.22,false);
  apron(c,f[2],-.18,23.7,3.87,'#948c7e');
  gutters(c,f[2],[.44,26.96],h);
  shaft(c,f[0],16.35,h-.05,.77,.79,-1.39,'#918579');
}

// 1156. Two distinct spans adjacent to the railway, with a lower back
// section. Keep the loading apron and the walk-in entrance away from rails.
function besideRail(c,r){
  const a=mix(r[0],r[1],.432),b=mix(r[3],r[2],.432);
  const short=[r[0],a,b,r[3]],long=[a,r[1],r[2],b];
  const Y=datum(c,short),Z=datum(c,long),H=6.8;
  const f=walls(c,short,Y,5.26,'#bda188','brick');
  const g=walls(c,long,Z,H,'#c8c1ac','plaster','#898175',.63);
  pitched(c,short,Y,5.26,.79,.52,['#5e5856','#625e5a'],'#b29279',.08);
  pitched(c,long,Z,H,.92,.48,['#464849','#505150'],'#999588',.09);
  const ends=[.23,5.52,11.36,16.62];
  pilasters(c,f[2],ends,5.26,'#b18d74');
  panes(c,f[2],[2.87,8.37,14.04],2.88,2.86,1.44,4,'#cbc2ac');
  panes(c,f[0],[2.87,8.37],2.36,2.73,1.83,3);
  door(c,f[0],13.23,'#53594f');
  apron(c,f[0],9.57,16.86,2.33,'#928876');
  gutters(c,f[0],[.33,16.36],5.26);
  vent(c,f[3],6.61,3.34,1.49,.72);
  vent(c,f[3],14.17,3.34,1.49,.72);
  shaft(c,f[3],11.94,5.82,.92,.87,-4.07,'#716661');
  const divisions=[.26,5.71,11.2,16.68,21.86];
  for(const s of [g[0],g[2]]){
    seams(c,s,H,divisions,1.24);
    pilasters(c,s,divisions,H,'#b2ad9d');
    panes(c,s,[2.98,8.44,13.92,19.28],3.69,3.81,1.85,4,'#908b7e',true);
    gutters(c,s,[.7,21.39],H);
  }
  const front=g[1];
  bay(c,front,4.76,4.64,4.46,'#475865',1);
  bay(c,front,11.26,4.59,4.46,'#566468',0);
  door(c,front,16.96,'#694e42',1.22);
  panes(c,front,[3.81,8.32,12.83,17.34],5.47,2.16,.77,3,'#c9c1af',false);
  canopy(c,front,1.66,14.52,5.22,2.37,'#777977',false);
  drapePolygon(c.paving,c.at,strip(front,-1,19.37,-.1,8.48),paint('#ac9f87'),.083,1.26);
  safety(c,front,[2.02,7.98,14.1],.53);
  eaves(c,[g[1],g[2]],H,'#969384');
}

// 1169. Distinct light metal roof, and rings stacked in the northeastern yard.
function ringsYard(c,r){
  const Y=datum(c,r),H=5.69,f=walls(c,r,Y,H,'#d2d0c5','plaster','#85867d');
  pitched(c,r,Y,H,1.11,.5,['#939ea0','#a8b3b1'],'#afb7b2',.32);
  for(const i of [0,2]){
    press(c,f[i],.06,25.68,.66,H,'#adaea8',.236);
    gutters(c,f[i],[.32,25.47],H);
  }
  panes(c,f[0],[3.82,11.37,18.92],3.77,3.88,1.15,4,'#a4a49d',false);
  for(const v of [4.37,11.07,17.78])bay(c,f[2],v,4.41,4.18,'#788986',2);
  door(c,f[2],23.09,'#516468',1.17);
  apron(c,f[2],-.31,24.66,5.38,'#b8ab96');
  apron(c,f[1],-.42,8.43,4.31,'#ad9d8b');
  vent(c,f[1],6.21,4.79,1.15,.47,'#585f5c');
  const p=f[0];
  apron(c,p,.27,26.49,9.85,'#a7a091');
  // Keep the first two stacks clear of the tree at [453.9, -309.3].
  const stacks=[
    [1.3,4.06,2,.78],[3.02,4.06,1,.78],
    [5.61,6.6,2,.83],[7.49,6.6,2,.84],[5.64,8.49,2,.85],[7.54,8.54,1,.8],
    [14.7,3.57,1,.71],[16.55,3.67,2,.69],[18.28,3.42,1,.76],[20.25,3.11,1,.89]
  ];
  for(const [u,d,n,rad]of stacks){
    const [x,z]=point(p,u,d),level=c.at(x,z);
    c.collision.insert([Array.from({length:12},(_,j)=>[x+rad*Math.cos(j*Math.PI/6),z+rad*Math.sin(j*Math.PI/6)])]);
    for(let i=0;i<n;i++){
      const lo=level+i*.81,hi=lo+.794;
      shell(c.b,x,z,lo,hi,rad,rad,paint(i?'#c1bfb1':'#afad9f'),12);
      shell(c.b,x,z,lo,hi,rad-.127,rad-.127,slate,12);
      for(let j=0;j<12;j++){
        const pt=(t,w)=>[x+w*Math.cos(t*Math.PI/6),hi,z+w*Math.sin(t*Math.PI/6)];
        c.b.quad(pt(j,rad),pt(j+1,rad),pt(j+1,rad-.127),pt(j,rad-.127),cream);
      }
    }
  }
}

// Чапаева, 8. Three interlocking roof blocks, a patched northern roof
// and a small eastern return. The street-side kiosk is a different outline.
function chapaeva(c,r){
  const Y=datum(c,r),h=5.16;
  const north=[r[7],r[8],r[9],r[6]],front=walls(c,north,Y,h,'#bd987f','brick','#7b6755');
  const central=[mix(r[6],r[9],.1464),mix(r[6],r[9],.792),r[11],r[4]];
  const south=[r[13],r[0],r[1],r[2],r[3],r[4],r[11],r[12]];
  const mid=walls(c,central,Y,6.57,['#baac93','#bcb198','#b9ad99','#b9ad99']);
  const low=walls(c,south,Y,4.72,'#c2ac92','brick');
  pitched(c,north,Y,h,.94,.49,['#876057','#7e5a52'],'#b09478',.17);
  for(const [i,f]of [[0,front[0]],[1,front[2]]]){
    const p=(x,t)=>f.point(x,h+.97*Math.min(1,t/4.79)+.051,-t);
    for(let j=0;j<9;j++){
      if((i===1&&j===6)||(i===0&&j===2))continue;
      const x=1.34+2.8*j;
      c.b.quad(p(x,.49),p(x+1.15,.49),p(x+1.15,3.51),p(x,3.51),tone('#ac9484',1+(j%3)*.08));
    }
  }
  panes(c,front[0],[2.17,5.58,8.99,15.81,19.22,22.63],1.34,1.84,1.93,3);
  door(c,front[0],12.41,'#6e5447',1.44,true,true,.31);
  apron(c,front[0],9.67,15.53,3.42);
  bay(c,front[1],4.66,3.96,3.52,'#756457',1);
  apron(c,front[1],-.13,9.48,4.36);
  panes(c,front[3],[2.23,5.06,7.81],1.39,1.64,1.81,2);
  gutters(c,front[0],[.43,24.86],h);
  felt(c,central,Y,6.57,'#565354','#686762');
  panes(c,mid[1],[2.36,5.79,9.27],3.37,2.2,1.79);
  panes(c,mid[3],[2.1,8.87],2.84,2.26,1.92);
  door(c,mid[3],5.36,'#435451',1.47,true);
  apron(c,mid[3],-.22,11.48,4.26,'#aaa492');
  shaft(c,mid[1],8.37,6.54,.76,.94,-4.72,'#9f8c79');
  flat(c,south,Y,4.72,'#575254','#746866',.18);
  const flank=low[2];
  for(let i=3.11;i<31.22;i+=5.61)vent(c,flank,i,3.27,1.22,.62);
  bay(c,low[1],6.31,3.88,3.42,'#576465',1);
  door(c,low[3],5.26,'#765b48',1.23,false);
  apron(c,low[3],-.31,10.16,3.39);
  panes(c,low[0],[2.46,6.34],1.51,1.71,1.65,2);
  panes(c,low[4],[2.1],1.54,1.76,1.65,2);
  panes(c,low[6],[2.05],1.54,1.76,1.65,2);
  gutters(c,flank,[.43,16.87,33.6],4.72);
}


// 1341. The long dark, shallow roof survives in both overhead surveys.
// The facing service yard has concrete strips. Vegetation hides the back.
function longYard(c,r){
  const Y=datum(c,r),h=5.23;
  pad(c,[[1192.8,85.7],[1212.6,60.2],[1236,76],[1251,89],[1256,98],[1249,116],[1211,99.8]],'#a39885',.052);
  const f=walls(c,r,Y,h,'#bdb6aa','plaster','#817c75',.59);
  felt(c,r,Y,h,'#47474a','#6f6c64');
  const front=f[0];
  const cuts=[.23,6.8,13.4,20,26.6,33.2,39.54];
  for(const s of [front,f[2]]){
    seams(c,s,h,cuts,1.16);
    pilasters(c,s,cuts,h,'#b1a897',.32);
  }
  for(const [j,u]of [10.1,16.7,29.9,36.39].entries())
    bay(c,front,u,4.31,3.79,['#5a6d66','#6b6056','#575e59','#796253'][j],j%2);
  panes(c,front,[3.41,23.31],2.88,3.04,1.35,4,'#b3a894');
  door(c,front,24.68,'#5a5149',1.04,false);
  for(const u of [5.82,15.97,31.14])vent(c,f[2],u,3.48,1.47,.59);
  for(const [i,v]of [[3.23,5.17],[21.6,4.32],[29.18,7.95]])
    shaft(c,front,i,h-.061,.52,.6,-v,'#938775');
  gutters(c,front,[.77,20.72,39.11],h);
  apron(c,front,.19,40.21,6.94,'#aca490');
  for(let i=0;i<16;i++){
    const l=1.42+2.36*i;
    apron(c,front,l,l+2.307,5.94,i%4?'#c2b9a5':'#b2a991',.09,.52);
  }
  vent(c,f[1],2.88,3.69);
  bay(c,f[3],7.88,3.32,3.52,'#6e726c',1);
  apron(c,f[3],4.98,10.63,4.08,'#a19781');
}

// Ударника 31Б. A 550 m² listing at this address records a second floor
// of two. The bright blue covering turns down over the southern end bay.
function ultramarine(c,r){
  const Y=datum(c,r),H=7.97,wall='#d1d1c7';
  const main=[r[0],mix(r[0],r[1],.768),mix(r[3],r[2],.768),r[3]];
  const lower=[main[1],r[1],r[2],main[2]];
  const f=walls(c,main,Y,H,wall,'plaster','#636c70',.62);
  const sky=paint('#2e558e'),dark=paint('#385475');
  pitched(c,main,Y,H,1.35,.5,['#23458a','#274b91'],'#b9c3c1',.25);
  eaves(c,f,H,sky,.19);
  const front=f[0];
  for(const s of [front,f[2]]){
    press(c,s,.12,s.length-.12,.83,H-.27,'#a6aba6',.283);
    block(c.b,s,-.056,s.length+.045,4.39,4.59,-.02,.126,dark);
    panes(c,s,[2.23,6.57,10.91,15.25,19.59],5.03,2.62,1.86,3,'#eff0e6',true);
    gutters(c,s,[.37,s.length-.37],H);
  }
  bay(c,front,5.38,4.29,3.84,'#536779',2);
  bay(c,front,12.13,4.29,3.84,'#4a6070',2);
  door(c,front,18.61,'#405576',1.41,true,true,.233);
  apron(c,front,.03,28.61,10.91,'#b2a693');
  apron(c,front,6.49,27.31,7.4,'#a59988',.079);
  safety(c,front,[2.68,8.69,14.71],.81,'#9b793c');
  panes(c,f[2],[4.45,8.82,13.19],1.82,2.27,1.53,3,'#cedeec');
  vent(c,f[3],5.15,3.84,1.65,.77);
  vent(c,f[3],14.04,3.84,1.65,.77);
  const g=walls(c,lower,Y,3.94,wall,'plaster','#6d7275');
  const q=(i,h)=>[lower[i][0],Y+h,lower[i][1]];
  c.b.quad(q(0,5.13),q(1,3.93),q(2,3.93),q(3,5.13),sky);
  c.b.face(q(0,5.13),q(0,3.92),q(1,3.92),cream);
  c.b.face(q(3,5.13),q(3,3.92),q(2,3.92),cream);
  beam(c.b,q(1,3.93),q(2,3.93),.186,.189,dark);
  c.detail(b=>{
    for(let i=0;i<=25;i++){
      const p=i/25;
      beam(b,mix(q(0,5.13),q(3,5.13),p),mix(q(1,3.93),q(2,3.93),p),.041,.061,tone(sky,1.18));
    }
  });
  panes(c,g[1],[2.07,5.42,13.97,17.32],1.36,2.01,1.64,3);
  panes(c,f[1],[2.07,5.42,9.68,13.97,17.32],5.51,2.04,1.46,3);
  door(c,g[1],9.68,'#42649a',1.73,false,true,.297);
  canopy(c,g[1],7.84,11.48,3.23,1.82,'#36568b',true,.286);
  apron(c,g[1],1.07,20.15,5.65,'#aa9f8f');
  apron(c,g[1],7.36,11.99,4.04,'#bab4a6',.088);
  for(const u of [2.42,5.78])vent(c,g[0],u-.91,2.93,.86,.42);
  // Compacted yard to the east. The existing fence follows its far edge.
  pad(c,[[1044,-2185],[1066,-2184],[1066,-2134],[1045,-2131]],'#a59b87',.048);
  pad(c,[[1041.44,-2153.25],[1053.25,-2152.5],[1066.88,-2132.7],[1054.97,-2132.5],[1040.96,-2147.36]],'#b2a693',.067);
}

// 2626. A masonry flue through a hipped ridge, and a short, shallower
// end bay. A separate timber house appears in the distant street panorama.
function underTrees(c,r){
  const Y=datum(c,r),h=4.03;
  const back=[r[0],r[1],mix(r[1],r[2],.854),mix(r[0],r[3],.854)];
  const short=[back[3],back[2],r[2],r[3]];
  const f=walls(c,back,Y,h,'#b9a183','plaster','#766958',.57);
  gable(c,back,Y,h,2.83,'#817e77','#b59f7e',1,4.75,.37);
  const front=f[3];
  panes(c,front,[2.67,5.76,8.86,15.38,18.72],1.36,1.46,1.6,2,'#e2e0cd');
  panes(c,f[1],[2.41,6.53,11.55,17.16],1.68,1.36,1.59,2,'#dacdb8');
  panes(c,f[0],[2.68,6.42,10.53],1.39,1.51,1.62,2,'#d8cdaf');
  eaves(c,[front,f[0],f[1]],h,'#776449',.22);
  gutters(c,front,[.37,20.65],h);
  door(c,front,12.29,'#514e45',1.11,false,false,.44);
  canopy(c,front,11.08,13.49,3.24,1.68,'#696c65',true);
  drapePolygon(c.paving,c.at,strip(front,10.84,13.87,-.11,4.71),paint('#a39680'),.082,.82);
  shaft(c,f[1],11.33,h+2.13,1.25,2.13,-4.81,'#9d7661');
  const a=walls(c,short,Y,3.25,'#a49781','brick','#716b5f');
  felt(c,short,Y,3.25,'#8b857d');
  door(c,a[2],4.14,'#596457',1.05);
  panes(c,a[2],[8.59,11.09],1.42,1.29,1.26,2);
  apron(c,a[2],2.44,6.15,3.64,'#948971');
  vent(c,a[1],1.88,2.42,.82,.44);
}

// Бажова, 8. A short northern strip, flat dark roof and patched channels.
// Garage doors face the yard on the west. Leave the eastern side blind.
function bazhova(c,r){
  const a=mix(r[0],r[3],.306),b=mix(r[1],r[2],.306);
  const back=[r[0],r[1],b,a],front=[a,b,r[2],r[3]];
  const Y=datum(c,r),H=5.92;
  const f=walls(c,front,Y,H,'#b39c87','brick','#746957',.59);
  const lower=walls(c,back,Y,4.27,'#b89d82','brick','#837366');
  felt(c,front,Y,H,'#504d51','#696262');
  felt(c,back,Y,4.27,'#686363','#6d6964');
  for(const s of [f[3],f[2]])eaves(c,[s],H,'#baa791');
  bay(c,f[3],3.7,4.32,4.06,'#716052',1);
  bay(c,f[3],10.04,4.51,4.06,'#596364',0);
  apron(c,f[3],.05,13.88,4.42,'#968b79');
  door(c,lower[3],3.12,'#534e40',1.18,false);
  apron(c,lower[3],-.24,6.01,4.09,'#a59982');
  panes(c,lower[0],[6.44,10.71,14.98,19.25],1.67,2.09,1.47);
  for(const u of [2.4,8.07,13.74,19.41,23.72])vent(c,f[2],u,4.21,1.51,.66);
  pilasters(c,f[2],[.25,6.22,12.57,18.89,24.84],H,'#b28d73');
  shaft(c,f[1],8.21,H-.021,.92,.94,-2.78);
  shaft(c,lower[0],13.32,4.23,.59,.87,-1.66,'#9b8e81');
  gutters(c,f[2],[.86,24.22],H,'#887a6f');
}

// 2844. The current overhead view separates four roof surfaces. Use the
// steps along the northeast side to place the two lower end extensions.
function steppedYard(c,r){
  const a=mix(r[0],r[1],.598),b=mix(r[7],r[6],.455);
  const d=mix(r[7],r[6],.759),e=mix(r[7],r[6],.887);
  const west=[r[0],a,b,r[7]],east=[a,r[1],d,b],mid=[r[2],r[3],e,d],end=[r[4],r[5],r[6],e];
  const Y=datum(c,west),Z=datum(c,east);
  const f=walls(c,west,Y,5.46,'#b29e87','brick','#7b7067');
  felt(c,west,Y,5.46,'#504d50');
  eaves(c,[f[0],f[3]],5.46,'#baa28b');
  pilasters(c,f[0],[.34,7.45,14.81,21.84],5.46,'#c4ae93');
  bay(c,f[0],4.04,4.25,3.83,'#5a675f',1);
  bay(c,f[0],11.13,4.12,3.83,'#706155');
  panes(c,f[0],[17.07,20.02],2.78,1.77,1.56,3);
  door(c,f[0],17.09,'#615649',1.04,false);
  canopy(c,f[0],1.57,13.67,4.53,1.59,'#8d8578',false,.24);
  gutters(c,f[0],[.91,21.28],5.46);
  vent(c,f[3],6.1,3.71);
  shaft(c,f[2],12.87,5.4,.67,.79,-2.75,'#918979');
  const g=walls(c,east,Z,6.04,'#c6c6be','plaster','#78786e');
  pitched(c,east,Z,6.04,.68,.54,['#b6bfc1','#aab1b1'],'#adaeab',.11);
  bay(c,g[0],4.32,4.78,4.43,'#5f7884',2);
  door(c,g[0],9.14,'#426072',1.09);
  light(c,g[0],12.16,2.47,2.44,1.67,3,3,trim,0,true);
  gutters(c,g[0],[.45,14.29],6.04);
  press(c,g[0],.12,14.51,.72,5.66,'#a2adaa');
  for(const s of [f[2],g[2]])vent(c,s,s.length*.56,3.54,1.4,.72);
  const k=walls(c,mid,Z,4.04,'#a7aaa3','plaster','#756e67');
  felt(c,mid,Z,4.04,'#59707a','#647480');
  bay(c,k[0],3.24,3.83,3.32,'#556875',1);
  const low=walls(c,end,Z,3.39,'#aa7c60','brick');
  felt(c,end,Z,3.39,'#82584d','#754b3f');
  door(c,low[1],3.73,'#544b43',1.09);
  vent(c,low[0],2.43,2.27,.83,.39);
  apron(c,f[0],-.45,36.7,7.12,'#aba08f');
  apron(c,k[0],-.17,5.86,4.24,'#a39b8e');
  apron(c,low[1],1,6.94,2.22);
}

const models={
  '230573954':square,     '230574589':paired,      '402297597':scarlet,
  '229836253':sport,      '230167126':turquoise,   '230167106':narrow,
  '230167111':longLow,    '230167081':besideRail,  '1030443066':ringsYard,
  '230607471':chapaeva,   '230620072':longYard,    '231448151':timberHouse,
  '229836256':ultramarine,'231283279':underTrees, '230620071':bazhova,
  '230620080':steppedYard
};
export const oldInnerIds=new Set(Object.keys(models));
export function oldInnerModel(c,key,ring){ models[key](c,ring); }


// Isolated gaps in the street tree data. Preserve the open driveway and
// the pedestrian gate under the twin gables. Kinds follow plantParts().
export const oldInnerTrees=[
  [410.28,329.82,7.4,2,0],[405.35,332.14,2.42,5,1],[401.21,334.66,1.78,6,2],
  [394.9,338.89,.94,6,3],[387.7,342.4,1.12,6,4],[384.97,343.75,1.33,6,5],
  [417.65,321.43,9.46,2,0],[413.24,314.92,1.82,5,1],
  [356.72,-711.42,9.86,0,2],[362.27,-713.11,12.51,2,3],[365.87,-717.28,9.61,0,4],
  [370.84,-718.95,8.74,4,5],[375.26,-722.28,12.46,2,0],[363.84,-713.22,2.18,6,1],
  [365.35,-715.2,1.92,6,2],[371.35,-719.87,2.23,6,3],[373.94,-721.19,1.81,6,4],
  [698.05,-425.55,9.34,2,5],[673.08,-404.36,1.32,6,0],[179.16,-871.04,7.83,0,1],
  [616.41,-475.14,13.06,0,2],[610.48,-480.87,11.36,0,3],[611.44,-485,14.7,2,4],
  [618.96,-486.17,10.67,4,1],[627.44,-482.03,13.62,0,2],[634.54,-478.21,9.75,4,3],
  [661.35,-465.47,14.56,2,0],
  [1173.25,103.02,9.17,2,2],[1182.02,112.15,8.61,0,3],[1189.38,114.31,2.05,5,4],
  [1194.57,118.42,8.33,2,5],[1233.45,136.15,8.54,4,0],[1224.11,129.78,7.18,2,1],
  [1217.87,126.51,10.17,0,2],[1280.72,129.01,11.48,0,3]
];
