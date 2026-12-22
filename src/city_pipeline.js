// КамГЭС, Керченский, Лямино и угол Киевского. Полевые ракурсы и план
// кровель для этих четырёх контуров собраны в dec19-city/pipeline.
import {block,plane,renderSign,wallFrame} from './architecture.js';
import {beam,chimney,pipe} from './plant.js';
import {flat,frames,gable,levels,light,metal,mix,paint,shadow,solid,steps,surface,tone,trim} from './newtown_forms.js';
import {band,doors,floorAt,lean} from './old_rail_forms.js';
import {apron,pitched,point,rectangle} from './fox_base_forms.js';
import {drapePolygon} from './works.js';

const sites={
  '232975334':kamges,
  '418251798':kerch,
  '290464012':lyamino,
  '418318145':gasHouse
};
export const cityPipelineIds=new Set(Object.keys(sites));
export function cityPipelineModel(c,key,ring){sites[key](c,ring);}

export function cityPipelinePrepare(city){
  // The corner at the gas house is open on both streets in August 2025.
  // Move just this corner before the neighbouring yards are clipped.
  for(const fence of city.fences){
    const q=fence[3];
    if(q[0]===1400.7&&q[1]===1009.8&&q[2]===1422.5&&q[3]===1013&&q[4]===1433.5){
      fence[3]=[1425.78,1030.11,...q.slice(4),1409.3,1011.06];
      city.fences.push([1,1.67,0,[1409.3,1011.06,1409.1,1030.3,1425.78,1030.11]]);
      break;
    }
  }
  city.trees.push(
    [2604.4,1930.4,13.6,2,3],[2606.1,1933.9,2.3,6,2],[2601.9,1949.7,11.3,1,1],
    [2584.8,1950.9,14.1,1,4],[2579.1,1950.4,12.4,1,2],[2595.9,1953.3,15.3,1,5],
    [2600.9,1922.2,1.15,6,0],[2597.6,1917.7,1.08,6,1],
    [1047.2,885.4,3.4,6,2],[1049.3,882.8,3.1,6,0],[1050.8,871.2,6.3,0,3],
    [-7106.2,352.1,7.4,2,2],[-7104.3,344.5,5.2,0,3],[-7098.6,338.7,10.3,2,2],
    [-7096.2,382.4,8.1,2,0],[-7092.1,388.8,6.3,2,2],[-7054,383.1,3.3,6,3],
    [1425.8,1027.9,3.2,6,4],[1425.4,1030.6,4.5,0,0],[1423.9,1010,6.9,2,1],
    [1410.6,1014,3.4,6,3],[1411.7,1017.8,5.5,0,2],[1410.9,1023.9,2.9,6,0]
  );
}
// The two later approach surveys include bushes in the concrete path.
export function cityPipelineKeepTree(x,z){
  return !(x>1422.2&&x<1425.2&&z>1015.8&&z<1025.4 || x>2574&&x<2578&&z>1940&&z<1945);
}

const steel=paint('#575952'),zinc=paint('#a5a59c'),rust=paint('#673f32');
function threshold(c,f,u,w,d=.15){
  return Math.max(...[-.5,0,.5].map(s=>floorAt(c,f,u+s*w,d)))+.114;
}

// Short sloping concrete entrance joining the local threshold to both
// sides of the unlevelled yard. The northern gate and end gate differ in height.
function ramp(c,f,u,w,y,d){
  const l=u-w/2,r=u+w/2,p=f.point;
  const a=p(l,y,.2),b=p(r,y,.2),q=p(r+.12,floorAt(c,f,r+.12,d)+.083,d),
    s=p(l-.12,floorAt(c,f,l-.12,d)+.083,d),down=([x,h,z])=>[x,h-.39,z];
  // Divide the crossfall into narrow walkable strips. At the high jamb
  // one mean height for the whole ramp would be almost underground.
  const n=Math.max(1,Math.ceil(Math.abs(q[1]-s[1])/.064));
  for(let i=0;i<n;i++){
    const j=i/n,k=(i+1)/n,A=mix(s,q,j),B=mix(s,q,k);
    c.stone.quad(mix(a,b,j),mix(a,b,k),B,A,paint('#c3bdb2'),[[j,0],[k,0],[k,1],[j,1]]);
    const rise=a[1]-(A[1]+B[1])*.5;
    if(rise>.06)c.collision.flight(f,l+w*j,l+w*k,.2,(d-.2)/12,y,rise/12,13);
  }
  for(const [i,j]of [[a,s],[s,q],[q,b]])c.b.quad(i,j,down(j),down(i),paint('#817b72'));
}

function hood(c,f,u,w,y,d,drop,col){
  const a=u-w/2,r=u+w/2,p=f.point,t=y-drop,k=paint(col),edge=tone(k,.59);
  c.b.quad(p(a,y,-.03),p(r,y,-.03),p(r,t,d),p(a,t,d),k);
  beam(c.b,p(a,t,d),p(r,t,d),.08,.09,edge);
  for(const s of [a+.08,r-.08]){
    beam(c.b,p(s,y,0),p(s,t,d),.072,.1,edge);
    beam(c.b,p(s,t-.37,.028),p(s,y-drop*.85-.022,d*.85),.054,.054,steel);
  }
  c.detail(b=>{
    for(let x=a+.24;x<r;x+=.31)beam(b,p(x,y,0),p(x,t,d),.023,.023,tone(k,1.15));
  });
}

function leaf(c,f,u,w,h,y,col){
  const a=u-w*.5,r=u+w*.5,t=y+h,k=paint(col);
  block(c.b,f,a-.067,r+.067,y-.07,t+.069,-.016,.06,tone(k,.63));
  plane(c.b,f,a,r,y,t,.082,k);
  block(c.b,f,a-.1,r+.1,y-.4,y+.007,0,.33,paint('#a39c8f'));
  c.detail(n=>{
    for(const k of [y+.31,t-.32])block(n,f,r-.038,r+.045,k,k+.121,.08,.124,steel);
    block(n,f,a+.09,a+.13,y+.91,y+1.06,.08,.13,steel);
    block(n,f,a+.093,a+.24,y+.976,y+1.01,.109,.173,zinc);
  });
}

// Remnants of the lower coat and broken streaks of runoff at the cornice.
function flake(c,f,u,v,w,h,col,d=.019){
  c.detail(b=>{
    const n=Math.max(7,Math.ceil(w/.061)),phase=u*1.73+v*2.71;
    for(let i=0;i<n;i++){
      const j=i/n-.5,k=phase+1.791*i,t=Math.sin(k*2.48);
      if(t<-.74)continue;
      const x=u+j*w,amp=h*(.15+.5*(.5-Math.abs(j))+.138*Math.sin(k));
      const y=v+h*(.13*Math.sin(k*.57)+.17*Math.sin(phase+5*j));
      plane(b,f,x,x+w/n*(.77+.23*t),y-amp*(.82+.61*t),y+amp*.75,d,tone(col,1.04+.064*t));
    }
  });
}

function screened(c,f,u,y,w,h,col){
  const a=u-w*.5,r=u+w*.5,t=y+h,k=paint(col);
  block(c.b,f,a-.055,r+.055,y-.049,t+.05,-.013,.053,shadow);
  surface(c.stone,f,a,r,y,t,.075,k);
  c.detail(b=>{
    for(let i=1;i<6;i++){
      const s=a+w*i/6;
      plane(b,f,s-.013,s+.013,y,t,.09,tone(k,.64));
    }
    block(b,f,a-.066,r+.066,y-.055,y+.006,.038,.134,steel);
  });
}

function kamges(c,r){
  // A single upper edge on the west. The white front and its openings date
  // from the earlier photo, the metal slope and timber infill from 2025.
  const Y=levels(c.at,r).mean,h=4.46;
  const [front,east,,west]=solid(c,r,Y,h,'#eeeae2','plaster',.32,'#cac6b8');
  lean(c,r,Y,h,1.57,3,'#a8adaa','#8e6d4e',.37);
  surface(c.stone,west,0,west.length,h-1.07,h,.014,'#62554a');
  surface(c.plaster,west,0,west.length,.33,h-1.07,.013,'#dac9b4');
  surface(c.stone,east,0,east.length,h-.57,h-.08,.012,'#756a5d');
  band(c,front,.356,.078,'#d5d2c8',.088);
  for(const u of [8.08,10.81])screened(c,front,u,1.95,1.59,1.21,'#8f6450');
  screened(c,front,1.47,1.13,.88,1.34,'#857266');
  screened(c,east,1.54,.68,.67,1.05,'#80725e');
  // An open blue leaf rests against the jamb. A dark reveal closes the
  // doorway without inventing an interior behind the surveyed footprint.
  const u=3.92,y=Math.max(.424,threshold(c,front,u,1.05));
  steps(c,front,u,y,1.88,0,.69);
  block(c.b,front,u-.493,u+.493,y,2.64,-.05,.071,paint('#393e3e'));
  plane(c.b,front,u-.394,u+.394,y+.012,2.573,.087,paint('#202425'));
  const door=wallFrame(point(front,u-.48,.1),point(front,u-1.285,.427),Y);
  block(c.b,door,0,door.length,y+.031,2.61,-.027,.036,paint('#2f505a'));
  block(c.b,door,door.length-.128,door.length-.063,y+.992,y+1.094,.021,.086,zinc);
  const bay=5.74,w=4.24,sill=threshold(c,west,bay,w)+.055;
  doors(c,west,bay,w,3.24,'#79503a',{y:sill});
  ramp(c,west,bay,w+.37,sill+.014,2.62);
  hood(c,west,bay,5.38,3.96,2.18,.59,'#765345');
  for(const [a,t,l,d]of [[.38,2.35,.7,.72],[2.1,1.71,.55,1.3],[8.86,1.58,.84,1.23],
    [9.5,1.81,.42,.63],[11.23,.83,1.34,.62],[12.42,2.57,.49,.95],[15.63,1.91,.65,1.36],[17.49,.93,.84,.66]]){
    flake(c,west,a,t,l,d,'#bf9a84',.032);
  }
  for(const [a,v,l,d]of [[.3,3.42,.41,.62],[4.9,3.37,.82,.17],[9.23,3.6,.61,.19],
    [11.72,3.56,.46,.12],[18.7,3.92,.41,.3],[14.5,.43,.53,.2]])flake(c,front,a,v,l,d,'#c4bdb0');
  c.detail(b=>{
    for(let s=.1;s<front.length;s+=.43){
      const end=h+1.57*(1-s/front.length)-.13;
      if(end>h)plane(b,front,s,s+.025,h,end,.012,paint('#71573f'));
    }
    for(const i of [.13,front.length-.13]){
      const p=front.point;
      block(b,front,i-.075,i+.075,h-.81,h-.49,.018,.153,metal);
      beam(b,p(i,h-.56,.11),p(i,h-.27,.32),.042,.043,metal);
      block(b,front,i-.108,i+.108,h-.306,h-.16,.246,.39,trim);
    }
  });
  // Visible joints in the concrete apron and the bend from the gravel drive.
  for(let i=0;i<7;i++)for(let j=0;j<2;j++){
    const a=i*2.782;
    apron(c,rectangle(front,a,a+2.737,j*2.06,j*2.06+2.017),['#a4a097','#b2aca1','#9d9a91'][(i+2*j)%3],.071);
  }
  const gravel={face(a,b,d,k){c.stone.face(a,b,d,k,[a,b,d].map(([x,,z])=>[x/4.6,z/4.6]));}};
  drapePolygon(gravel,c.at,[[2573.65,1906.82],[2578.65,1908.14],[2581.07,1919.03],[2584.45,1922.46],
    r[0],r[3],[2578.25,1945.75],[2573.71,1944.1],[2576.4,1926.7],[2576.16,1917.52]],paint('#ad9e85'),.096,2.8);
  apron(c,[point(front,0,4.12),point(front,15.5,4.12),point(front,15.6,5.16),
    point(front,5.45,6.12),point(front,-.53,5.57)],'#a9997e',.058);
}

// West wall of the Kerch lane workshop. The later aerial already shows
// the red gable over the last bays that were roofless in the street photo.
function kerch(c,r){
  const Y=levels(c.at,r).mean,h=4.49;
  const [north,east,south,front]=solid(c,r,Y,h,'#e4daca','brick',.13,'#938878');
  gable(c,r,Y,h,1.87,'#9f4538','#a57b54',1,0,.42);
  // Plaster stops unevenly below the exposed header courses.
  surface(c.plaster,front,0,11.5,.125,3.06,.018,'#d7c6b3');
  surface(c.plaster,front,11.5,21,.125,3.74,.018,'#bbb09e');
  surface(c.plaster,front,21,front.length,.12,4.05,.018,'#908c83');
  surface(c.plaster,south,0,south.length,.12,3.05,.018,'#dbcec0');
  for(const f of [north,east])surface(c.plaster,f,0,f.length,.12,4.05,.017,'#a29d91');
  for(const [f,a,b,y,k]of [[front,0,11.5,3.06,'#d7c6b3'],[south,0,south.length,3.05,'#dbcec0']]){
    const n=Math.ceil((b-a)/.27);
    for(let j=0;j<n;j++){
      const x=a+(b-a)*j/n,p=a+(b-a)*(j+1)/n;
      const t=.21+.117*Math.sin(1.63*x)+.066*Math.cos(5.25*x);
      surface(c.plaster,f,x,p,y,y+t,.018,k);
    }
  }
  // A former window was filled in with the same light brick as the parapet.
  plane(c.b,south,5.28,6.96,.96,2.96,.045,paint('#87796a'));
  surface(c.brick,south,5.38,6.89,1.035,2.88,.068,'#e5d7bf');
  for(const [u,w,col]of [[13.92,4.32,'#733f31'],[19.25,4.33,'#8d5c45']]){
    const y=threshold(c,front,u,w),top=doors(c,front,u,w,3.32,col,{y,wicket:true});
    block(c.b,front,u-w*.5-.27,u+w*.5+.27,top+.11,top+.46,-.1,.097,paint('#938675'));
    c.detail(n=>{
      for(let i=1;i<22;i++){
        const t=i/22,x=u+w*(t-.5),b=y+.15+.88*(1+Math.sin(15*t+u));
        plane(n,front,x,x+.044+.033*Math.cos(i),b,top-.037,.105,i%2?rust:tone(col,1.28));
      }
    });
  }
  const woodY=threshold(c,front,7.81,3.36);
  doors(c,front,7.81,3.36,2.67,'#726353',{y:woodY});
  block(c.b,front,5.84,9.74,woodY+2.77,woodY+3.065,-.02,.124,paint('#898378'));
  c.detail(n=>{
    const p=(s,y)=>front.point(7.81+s,woodY+y,.116);
    for(const dir of [-1,1])for(let h=-1.46;h<2.66;h+=.192){
      const start=Math.max(.065,.09-h),end=Math.min(1.59,2.59-h);
      if(end>start)beam(n,p(dir*start,h+start),p(dir*end,h+end),.016,.025,paint('#544b40'));
    }
  });
  const blueY=threshold(c,front,2.12,1.05);
  leaf(c,front,2.12,1.03,2.21,blueY,'#365984');
  block(c.b,front,1.28,2.97,blueY+2.295,blueY+2.49,-.021,.12,paint('#998673'));
  const smallY=threshold(c,front,29.32,1);
  leaf(c,front,29.32,.98,2.13,smallY,'#4b5458');
  light(c,front,29.17,smallY+2.32,1.22,1.06,1,3,trim,0,true);
  block(c.plaster,front,27.79,28.19,.03,h,-.018,.24,paint('#938f85'));
  const eave=paint('#ad8050');
  for(const f of [front,east])block(c.b,f,-.31,f.length+.31,h-.258,h-.064,-.042,.441,eave);
  c.detail(b=>{
    for(const f of [north,south])for(let a=.18;a<f.length;a+=.163){
      const t=h+1.87*(1-Math.abs(a*2/f.length-1))-.039;
      if(t>h)plane(b,f,a,a+.018,h,t,.021,paint('#775239'));
    }
  });
  // Narrow block annex under its own lean-to and insulated flue.
  const ext=rectangle(north,0,4.57,-.014,3.54);
  const out=frames(ext,Y);
  for(const i of [0,1,3])surface(c.brick,out[i],0,out[i].length,-.41,3.61,0,'#ddd9cd',4.81,5.34);
  lean(c,ext,Y,3.61,.44,1,'#8b4838','#ae8058',.214);
  for(const i of [0,3]){
    const f=out[i],u=f.length*.51;
    light(c,f,u,2.07,.95,.383,1,1,trim);
    block(c.b,f,u-.744,u+.753,2.53,2.589,-.03,.12,steel);
  }
  const p=(t)=>north.point(1.55,t,1.31);
  pipe(c.b,[p(3.55),p(6.66)],.103,zinc,9,true);
  pipe(c.b,[p(6.52),p(6.72)],.154,steel,9,true);
  c.collision.insert([ext]);
  apron(c,[point(front,.03,0),point(front,front.length+3.6,0),point(front,front.length+3.7,3.54),
    point(front,22,3.02),point(front,11,2.9),point(front,-.82,3.4)],'#a6967d',.061);
  const px=10.33,py=floorAt(c,front,px,1.56);
  pipe(c.b,[front.point(px,py-.11,1.56),front.point(px,py+6.84,1.56)],.123,paint('#817668'),9,true);
  block(c.stone,front,px-.137,px+.137,py-.1,py+1.44,1.586,1.818,paint('#a2a198'));
  c.collision.insert([rectangle(front,px-.152,px+.152,1.41,1.82)]);
}

function lyamino(c,r){
  const Y=levels(c.at,r).mean,h=4.94,chalk='#e1cdc2';
  const [,east,end,west]=solid(c,r,Y,h-.43,chalk,'plaster',-.48,'#9d9185');
  const L=west.length;
  // Three breaks in the membrane, including a short higher cross-bay
  // over the side doors. The last strip by the forest is lower.
  const cut=u=>[mix(r[3],r[0],u/L),mix(r[2],r[1],u/L)];
  const spans=[[0,17.45,h],[17.45,23.44,h+.87],[23.44,37.82,h],[37.82,L,h-.43]];
  for(const [a,b,e]of spans){
    const [l,s]=cut(a),[q,t]=cut(b);
    if(e>h-.43){
      surface(c.plaster,west,a,b,h-.43,e,0,chalk);
      surface(c.plaster,east,L-b,L-a,h-.43,e,0,chalk);
    }
    pitched(c,[s,l,q,t],Y,e,.38,e>h?'#5c5a58':'#66625f',chalk,1,1.27);
    if(a===0)surface(c.plaster,end,0,end.length,h-.43,h,0,chalk);
    for(const [A,B,delta]of [[s,l,a===17.45?.87:0],[q,t,b===23.44?.87:b===37.82?.43:0]]){
      if(!delta)continue;
      const step=wallFrame(A,B,Y);
      surface(c.plaster,step,0,step.length,e-delta,e,0,chalk);
    }
  }
  for(const [f,u,w,H,d]of [[end,8.14,3.15,3.04,3.35],[west,20.33,3.54,3.57,2.67]]){
    const sill=threshold(c,f,u,w)+.092;
    const top=doors(c,f,u,w,H,'#696e68',{y:sill});
    hood(c,f,u,w+.53,top+.415,1.025,.226,'#633d31');
    ramp(c,f,u,w+.31,sill+.017,d);
    flake(c,f,u+.54,sill+1.59,.26,.68,'#805642',.105);
  }
  const vent=(f,u,y,w,filled)=>{
    if(filled)surface(c.stone,f,u-w*.5-.079,u+w*.5+.079,y-.39,y+.58,.017,'#b5ae9d');
    light(c,f,u,y,w,filled?.45:.826,2,0,filled?'#c4c1ab':'#6d6760',.016);
  };
  for(const u of [3.51,11.46])vent(end,u,2.88,1.45,true);
  for(const [u,fill]of [[5.18,1],[8.52,1],[10.92,0],[14.1,0],[25.81,1],[30.93,1]])
    vent(west,u,fill?2.74:2.39,1.39,fill);
  for(const [u,h]of [[1.3,2.39],[28.6,3.91],[35.54,2.54],[39.7,1.77]])flake(c,west,u,h,.58,.92,'#c5b0a6');
  flake(c,end,8.36,4.38,.71,.89,'#ae9d8c');
  flake(c,end,13.32,1.27,1.06,1.48,'#c6afa3');
  plane(c.b,end,1.09,2.04,2.38,2.625,.027,paint('#a3afaf'));
  for(const [u,d]of [[9.4,4.2],[30.71,5.4],[32.87,9.72]]){
    const p=h=>west.point(u,h,-d);
    pipe(c.b,[p(4.92),p(5.71)],.21,steel,9);
    pipe(c.b,[p(5.64),p(5.79)],.34,shadow,10,true);
  }
  // Freestanding stack visible from the 2013 and 2019 road runs.
  const x=-7098.5,z=347.5,y=c.at(x,z);
  chimney(c.b,{x,z,height:13.68,base:2.13,top:1.08,material:'brick',hoops:2.34,color:'#9e503b'},y-.23);
  c.collision.insert([Array.from({length:12},(_,i)=>[x+1.06*Math.cos(i*Math.PI/6),z+1.06*Math.sin(i*Math.PI/6)])]);
  apron(c,[point(west,37.9,1.32),point(west,L,1.4),[x+.2,z+2.96],[-7101.08,350.9]],'#a5967e',.066);
}

const yellow=paint('#d89d29'),dark=paint('#343335');
// Yellow openwork enclosures with a pair of bent risers and blue valves.
function valveYard(c,f,u,d,w,t,high){
  const r=rectangle(f,u-w/2,u+w/2,d-t/2,d+t/2);
  const base=levels(c.at,r).hi,top=high,rail=frames(r,base);
  for(const a of rail){
    const p=a.point,L=a.length;
    block(c.b,a,-.034,.034,floorAt(c,a,0)-.093,top+.089,-.033,.033,yellow);
    for(const v of [.19,top-.13])beam(c.b,p(0,v,0),p(L,v,0),.035,.048,yellow);
    c.detail(b=>{
      const n=Math.ceil(L/.169);
      for(let i=1;i<n;i++){
        const x=i*L/n;
        plane(b,a,x-.012,x+.012,.138,top+.04,.012,yellow);
      }
      for(const v of [.18,top-.14])beam(b,p(0,top-v,0),p(L,v,0),.027,.026,yellow);
    });
  }
  const frame=rail[0],p=(s,v,a=0)=>frame.point(w*.5+s,v,-t*.5+a);
  const y=top*.56;
  for(const side of [-1,1]){
    const a=side*.50;
    pipe(c.b,[p(a,-.19),p(a,y-.18),p(.415*side,y-.027),p(.27*side,y)],.105,yellow,8);
    pipe(c.b,[p(.29*side,y),p(.189*side,y)],.18,zinc,9,true);
  }
  const blue=paint('#344769');
  pipe(c.b,[p(-.196,y),p(.196,y)],.185,blue,9,true);
  pipe(c.b,[p(0,y),p(0,y+.338)],.086,blue,8,true);
  beam(c.b,p(-.24,y+.35),p(.24,y+.35),.048,.042,rust);
  c.collision.insert([r]);
}

function gasHouse(c,r){
  const Y=levels(c.at,[r[0],r[1]]).mean,h=4.13,blue='#9ac7cc';
  const [front,east,,west]=solid(c,r,Y,h,'#f4eee0','plaster',.406,blue);
  flat(c,r,Y,h,'#504e49','#403e38',.071);
  for(const f of [front,east,west,wallFrame(r[2],r[3],Y)]){
    band(c,f,h-.054,.096,blue,.272);
    band(c,f,h-.297,.144,'#a6c5c2',.051);
  }
  for(let u=.24;u<front.length;u+=.88)beam(c.b,front.point(u,h+.021,-.15),front.point(u,h+.021,-9.48),.026,.023,steel);
  const u=5.655,y=threshold(c,front,u,1.23);
  leaf(c,front,u,1.205,2.46,y,'#888b88');
  light(c,east,5.78,1.62,1.65,1.43,1,3,'#848881',0,true);
  plane(c.b,east,1.79,2.364,.38,.577,.022,shadow);
  for(const [s,v,d]of [[1.56,4.68,1.59],[5.48,4.83,3.57]]){
    const p=t=>east.point(s,t,-d);
    pipe(c.b,[p(h),p(v)],.119,shadow,9);
    pipe(c.b,[p(v-.044),p(v+.34)],.198,zinc,10,true);
  }
  for(const [s,R,D]of [[1.755,.118,.92],[2.502,.061,.747]]){
    const p=(v,d)=>front.point(s,v,d),k=1.18;
    pipe(c.b,[p(-.23,D),p(.438,D)],R,dark,9);
    pipe(c.b,[p(.427,D),p(k-.25,D),p(k-.067,D-.061),p(k,D-.19),p(k,-.018)],R,yellow,9);
    pipe(c.b,[p(k,-.018),p(k,.094)],R*1.52,zinc,10,true);
  }
  c.collision.insert([rectangle(front,1.584,2.63,0,1.073)]);
  for(const s of [2.699,2.915]){
    const p=(v,d)=>front.point(s,v,d);
    pipe(c.b,[p(3.32,.006),p(3.34,.175),p(3.47,.258),p(3.62,.258)],.037,yellow,7);
    pipe(c.b,[p(3.62,.258),p(6.69,.258)],.037,yellow,7);
    pipe(c.b,[p(6.68,.258),p(6.742,.258)],.098,steel,8,true);
  }
  c.detail(b=>{
    for(const x of [3.67,7.03]){
      plane(b,front,x-.076,x+.076,1.89,2.141,.025,paint('#346258'));
      plane(b,front,x-.025,x+.024,1.996,2.104,.034,trim);
    }
    for(const [v,h,k]of [[1.29,.289,'#a94c3c'],[1.66,.281,'#f9f3df'],[2,.257,'#d8ac36'],[2.27,.153,'#ede8df']])
      plane(b,front,u-.18,u+.18,v,v+h,.101,paint(k));
    for(const x of [u-.133,u+.13])beam(b,front.point(x,2.03,.111),front.point(u,2.232,.111),.015,.015,dark);
    beam(b,front.point(u-.14,2.032,.11),front.point(u+.14,2.032,.11),.015,.015,dark);
    const p=east.point;
    beam(b,p(7.93,2.75,.081),p(7.93,5.018,.081),.046,.046,metal);
    for(const v of [2.78,3.54,4.04])beam(b,p(7.93,v,.083),p(7.93,v,-.024),.043,.045,metal);
  });
  if(c.signs)for(const s of [2.69,7.42]){
    renderSign(c.signs,east,s,2.102,.032,'ОГНЕОПАСНО',.821,.146,'rgba(0,0,0,0)','#a5563e','street');
    renderSign(c.signs,east,s,1.961,.032,'ГАЗ',.307,.151,'rgba(0,0,0,0)','#a5563e','street');
  }
  for(const [f,s,v,w,t]of [[front,.81,3.61,1.1,.32],[front,3.57,3.71,.61,.25],
    [east,4.65,3.76,.58,.31],[east,7.19,.417,.71,.226]])flake(c,f,s,v,w,t,'#b7a887',.025);
  apron(c,rectangle(east,-.74,east.length+.76,.013,1.09),'#c6baa5',.074);
  apron(c,rectangle(front,4.69,6.55,.074,.957),'#bbaf9e',.066);
  apron(c,[point(front,5.35,.957),point(front,6.34,.957),[1421.32,1011.8],[1423.07,1006.72],
    [1422.18,1006.62],[1420.47,1011.31]],'#9f906f',.041);
  valveYard(c,front,2.64,6.93,2.56,2.17,1.58);
  valveYard(c,front,-2.84,9.17,1.865,1.67,1.243);
  const post=front.point(5.144,0,8.04);
  pipe(c.b,[[post[0],c.at(post[0],post[2])-.105,post[2]],front.point(5.144,1.023,8.04)],.067,yellow,8,true);
}
