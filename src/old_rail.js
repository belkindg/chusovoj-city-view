// Railway service buildings of the Old Town, metres in the city coordinate system.
// The platform and crossing machinery are owned by transport.js.
// Photo locations, OSM references and elevation surveys: .build/dec18-fox/oldrail.
import {block,plane,wallFrame,renderSign} from './architecture.js';
import {beam} from './plant.js';
import {paint,mix,xz,frames,levels,solid,light,entry,gable,flat,trim,metal,shadow,zinc,clamp,pad} from './newtown_forms.js';
import {lean,band,bars,doors,steel,blue,red,floorAt} from './old_rail_forms.js';
import {wagonYard,energyYard,riverYard} from './old_rail_yards.js';

const models={
  '231919131':post, '1028993062':privy,
  '229951774':shelter, '230586274':riverCrossing, '171795315':northCrossing,
  '229819439':wagonYard, '229819413':transformer,
  '229820609':energyYard, '230729780':energyYard, '229820616':energyYard, '229820619':energyYard,
  '230729749':riverYard, '230729753':riverYard, '230729776':riverYard,
  '230729746':riverYard, '230729765':riverYard, '230729748':riverYard,
  '230729784':riverYard, '290453836':riverYard,
  '1029931235':brickStack, '1030919391':switchbox
};
export const oldRailIds=new Set(Object.keys(models));
export function oldRailModel(c,key,ring){models[key](c,ring,key);}

// Stop the raised curbs at the gates and the six-bay apron.
export const oldRailWalkMasks=[
  [[2513.3,724.28],[2526.33,729.96],[2520.8,742.6],[2507.79,736.92]],
  [[2695.15,773.92],[2746,769.27],[2746.5,777.55],[2695.7,784.5]],
  [[2669.7,756],[2680,758.5],[2680.7,769.2],[2670.1,766.4]]
];

export function prepareOldRail(data){
  const ids=new Set(data.buildings.map(b=>String(b[3])));
  if(ids.has('229951774'))for(const stop of data.transport.platforms){
    if(stop.name==='130 км' && stop.track===14)stop.shelter=false;
  }
  for(const pass of data.transport.crossings){
    const [x,,z]=pass.at;
    if(ids.has('171795315') && Math.hypot(x-17.465,z+1647.325)<.4){
      pass.light=true;
      pass.mappedHut=true;
    }
    if(ids.has('230586274') && Math.hypot(x-798.902,z-230.76)<.4)pass.mappedHut=true;
  }
  // Keep the approach to the two small utility buildings, the platform
  // railing and garage apron free of procedurally placed trees.
  const clear=data.treeClearings??=[];
  for(const [k,x,z,w,d] of [
    ['1028993062',1923.2,-5405.5,.86,.96],['229951774',815,200.3,1.16,1.02],
    ['229951774',814,211.65,1.87,4.04],['1030919391',2353.8,521.3,1.05,1.05],
    ['229820616',2480.4,725.12,1.07,2.71]
  ]){
    if(ids.has(k))clear.push([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]);
  }
  // The two panels at the electrical service entrance are corrugated steel.
  // Retain the rest of the original fence all the way along the railway.
  if(ids.has('229820619') && data.fences){
    data.fences=data.fences.filter(([,,,p])=>p.join(',')!=='2519.9,738.3,2517.9,741.8,2498.8,736.4');
    for(const [,,,p] of data.fences){
      if(p.slice(-4).join(',')==='2535.3,711.5,2523.2,732.5')p.splice(-2,2,2526.65,726.5);
    }
  }
  // Along Grebeshok the original brick wall entered the mapped asphalt by up
  // to 0.49 m. Retain the centre line and the common east corner of the annex.
  for(const [,,rings,id] of data.buildings){
    const r=rings[0];
    if(String(id)==='230729753' && r[5]===748.5)r.splice(4,4,2608,747.64,2587.7,743.04);
    if(String(id)==='230729776' && r[9]===749.3)r.splice(8,2,2610.02,748.32);
  }
}

const fade=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
// The two yards sit above the river. Blend the apron into the bank rather
// than following the coarse DEM through the garage doors. Preserve the siding
// (q=2..4.25 west of the end wall) and the two public approaches.
export const oldRailGrade=[{
  bounds:[2388,657,2543,765],spacing:3,
  gradeGround(x,z,y){
    const s=(x-2461)*.8723+(z-683.2)*.489,q=(z-683.2)*.8723-(x-2461)*.489;
    const rail=fade((q-6.35)/4+Math.max(0,s)/8);
    const weight=rail*fade((s+61)/8)*fade((91-s)/12)*fade((q+7)/6)*fade((40-q)/9);
    if(!weight)return;
    const h=5.36+.012*clamp(s+14,0,34)-.023*clamp(q-12,0,19)+.035*clamp(9-q,0,7)-.081*clamp(s-59,0,19);
    return {weight,distance:0,y:y+(h-y)*weight};
  }
},{
  bounds:[2691,771,2755,831],spacing:3,
  gradeGround(x,z,y){
    const s=(x-2700)*.9946-(z-782.8)*.1036,q=(z-782.8)*.9946+(x-2700)*.1036;
    const weight=fade((s+8)/7)*fade((49-s)/6)*fade((q+6)/4)*fade((48-q)/6)
      *Math.max(fade((26-q)/7),fade((s-9)/8));
    if(!weight)return;
    const h=7.08+.008*s-.019*clamp(q,0,40);
    return {weight,distance:0,y:y+(h-y)*weight};
  }
}];

const white='#eeeae1',brick='#deceaf';
function post(c,r){
  // Ermak. The short service path terminates at the projecting east entrance.
  const Y=levels(c.at,r).base,top=6.31;
  const all=solid(c,r,Y,top,brick,'brick',.51,'#9a8c7d');
  const q=mix(r[6],r[5],.86),main=[r[0],r[1],q,r[6]];
  gable(c,main,Y,top,1.86,'#91423b','#d1bfa5',1,3.6,.39);
  flat(c,[r[2],r[3],r[5],q],Y,top,'#95544a','#773c38',.065);
  for(const i of [0,1,5,6]){
    const f=all[i],n=[4,2,0,0,0,4,5][i];
    for(let j=0;j<n;j++){
      const u=(j+.5)*f.length/n;
      if(i!==6||j%2===0)light(c,f,u,.99,1.13,1.39,2,j);
      light(c,f,u,3.87,i===6?1.92:1.36,1.62,i===6?3:2,j+2,trim,0,true);
    }
    band(c,f,3.17,.073,'#b0775b',.115);
  }
  const door=wallFrame(r[3],r[5],Y);
  entry(c,door,door.length/2,.32,1.12,2.18,'#655850');
  light(c,door,door.length/2,3.45,1.12,1.9,2,4);
  for(const f of all)band(c,f,top,.121,'#e7d9c5',.22);
}
function privy(c,r){
  const Y=levels(c.at,r).base,q=[r[0],r[1],r[3],r[4]];
  const fs=solid(c,q,Y,2.32,'#c5c7ba','plaster',.24);
  lean(c,q,Y,2.32,.32,1,'#a3afb0','#c5c7ba');
  entry(c,fs[1],1.52,.18,.88,1.91,'#727565',0,false);
  for(const u of [1.2,2.83])plane(c.b,fs[3],u-.29,u+.29,1.8,2.09,.025,metal);
  block(c.b,fs[3],.48,.61,1.12,3.11,-.09,.16,steel);
}

function shelter(c,r){
  // The measured platform edge is at 9.05..9.09 along this footprint.
  const Y=Math.max(9.08,...r.map(p=>c.at(...p)+.085));
  const f=wallFrame(r[2],r[1],Y),L=f.length,d=4.73;
  const panel=(a,b,q,w,h,t)=>{
    block(c.b,f,a,b,h,t,q,w,paint(white));
    c.collision.insert([[[a,q],[b,q],[b,w],[a,w]].map(([u,v])=>xz(f.point(u,0,v)))]);
  };
  block(c.b,f,0,L,-.61,0,0,d,paint('#a19c90'));
  c.collision.flight(f,0,L,d,.27,0,0,1);
  panel(0,L,0,.21,-.05,2.91);
  plane(c.brick,f,.23,L-.23,.8,2.84,.218,paint('#b9b9ae'));
  const H=v=>2.85+v*.139;
  for(const u of [0,L-.34]){
    panel(u,u+.34,.19,d,0,2.87);
    for(const z of [u,u+.34])c.b.quad(f.point(z,2.84,0),f.point(z,2.84,d),f.point(z,H(d),d),f.point(z,H(0),0),paint(white));
    for(const z of [u-.012,u+.352]){
      c.b.quad(f.point(z,0,0),f.point(z,0,d),f.point(z,.72,d),f.point(z,.72,0),paint('#aaa6a1'));
      c.b.quad(f.point(z,.71,0),f.point(z,.71,d),f.point(z,.80,d),f.point(z,.80,0),red);
    }
  }
  for(const u of [L/3,2*L/3])panel(u-.174,u+.174,d-.29,d,0,2.64);
  block(c.b,f,0,L,2.57,H(d),d-.29,d,paint('#c5cfca'));
  for(const v of [-.014,.219]){
    plane(c.b,f,0,L,0,.72,v,paint('#ada9a3'));plane(c.b,f,0,L,.71,.80,v,red);
  }
  const roof=(u,v,h=0)=>f.point(u,H(v)+h,v);
  const q=[[-.37,-.33],[L+.37,-.33],[L+.37,d+.57],[-.37,d+.57]];
  c.b.quad(...q.map(p=>roof(...p,.11)),paint('#d6d4cd'));
  c.b.quad(...q.map(p=>roof(...p)),paint('#c8c9c0'));
  for(let i=0;i<4;i++)beam(c.b,roof(...q[i],.04),roof(...q[(i+1)%4],.04),.126,.15,steel);
  for(let j=0;j<3;j++){
    const centre=(j+.5)*L/3;
    for(const u of [centre-1.38,centre+1.38])block(c.b,f,u-.065,u+.065,0,.455,.34,.82,metal);
    for(const v of [.38,.54,.70])block(c.b,f,centre-1.67,centre+1.67,.43,.51,v,v+.145,paint('#926647'));
    block(c.b,f,centre-.59,centre+.59,3.052,3.15,2.10,2.28,trim);
    c.collision.insert([[[centre-1.67,.23],[centre+1.67,.23],[centre+1.67,.85],[centre-1.67,.85]].map(([u,v])=>xz(f.point(u,0,v)))]);
  }
  block(c.b,f,.56,.99,0,.76,.29,.71,steel);
  block(c.b,f,.60,.95,.76,.765,.33,.67,shadow);
  // Railing along the access from the crossing, following the platform curve.
  const edge=[[812.15,Y,204.32],[807.29,Y,203.23],[806.59,9.09,207.21],[805.16,9.11,214.4],[803.71,9.12,223.99]];
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.185);
    const p=(s,h)=>{const [x,y,z]=mix(a,b,s);return [x,y+h,z];};
    for(const v of [.09,1.043])beam(c.b,p(0,v),p(1,v),.053,.057,v>1?red:steel);
    c.detail(t=>{for(let j=0;j<=n;j++)beam(t,p(j/n,j%12?.09:-.03),p(j/n,1.02),.022,.023,steel);});
  }
}

// The two rows of short edge posts sit outside the pavement. The active
// signals and lifting barriers are still registered by crossingEquipment.
function approach(c,x,z,dx,dz,start,end,offset,back,distances){
  const p=(s,q)=>[x+dx*s-dz*q,z+dz*s+dx*q];
  pad(c,[p(start,back),p(end,back),p(end,offset),p(start,offset)],'#9e9586',.044);
  for(const s of distances){
    const [x,z]=p(s,offset),P=h=>[x,c.at(x,z)+h,z];
    beam(c.b,P(-.17),P(.81),.102,.106,trim);
    if(back<0)beam(c.b,P(.72),P(.84),.108,.112,shadow);
    else{
      beam(c.b,P(.52),P(.71),.109,.112,shadow);
      beam(c.b,P(.58),P(.659),.113,.071,trim);
    }
  }
}
function riverCrossing(c,r){
  const Y=levels(c.at,r).hi-.08,h=3.26;
  const end=mix(r[5],r[4],.719),main=[r[0],r[1],end,r[5]],porch=[r[2],r[3],r[4],end];
  const fs=solid(c,main,Y,h,white,'brick',.22,'#a8a79c');
  gable(c,main,Y,h,1.77,'#8c8980','#909c9e',0,0,.32);
  for(const f of fs)band(c,f,h,.288,'#aab0aa',.23);
  // West gable against the track. Across the north wall two sets of three.
  bars(c,fs[3],4.07,.82,2.74,2.08,3);
  bars(c,fs[3],1.88,.82,.86,2.08,1);
  for(const u of [1.61,4.16])bars(c,fs[0],u,.82,2.34,2.08,3);
  bars(c,fs[1],2.04,.81,1.03,1.29,1);
  const side=solid(c,porch,Y,2.22,'#dedbd2','brick',.18);
  lean(c,porch,Y,2.22,.36,3,'#787e7d','#d9dad3');
  entry(c,side[1],1.19,.16,.95,1.91,'#475450',0,false);
  approach(c,798.902,230.76,.995,-.102,2.05,11.57,2.97,4.96,[2.52,3.62,4.72,5.82,6.92,8.02,9.12,10.22,11.32]);
  block(c.b,fs[0],6.14,7.51,-.17,.74,.03,.79,paint('#a56353'));
  block(c.b,fs[0],6.10,7.55,.72,.795,.01,.815,paint('#ad6d5c'));
  c.detail(b=>{
    const f=fs[0];block(b,f,.22,.38,2.59,2.8,.08,.24,metal);
    for(let u=.25;u<fs[3].length;u+=.12)plane(b,fs[3],u,u+.027,3.30,3.30+.47*Math.min(u,fs[3].length-u),.044,steel);
  });
}

function northCrossing(c,r){
  const corner=mix(r[5],r[0],.224);
  const Y=c.at(...r[0]),h=4.25,main=[r[0],r[1],r[2],corner];
  const fs=solid(c,main,Y,h,'#dacfbb','brick',.42,'#a59e91');
  for(const f of fs)band(c,f,h,.31,'#22588b',.29);
  for(const i of [0,3]){
    const f=fs[i];
    plane(c.brick,f,0,f.length,.4,2.31,.018,paint('#ab6667'));
    plane(c.brick,f,0,f.length,2.045,2.15,.025,trim);
    band(c,f,2.34,.102,'#a36263',.103);
    light(c,f,f.length/2,2.385,f.length-.16,1.43,6,i,trim,0,true);
  }
  const f=fs[2],u=f.length-1.05;
  light(c,f,2.46,2.375,1.99,1.44,2,3);
  light(c,fs[1],2.73,2.4,1.72,1.39,2,4);
  block(c.b,f,.012,.57,.30,h,.014,.107,blue);
  block(c.b,f,3.58,3.93,.51,h,.014,.087,blue);
  plane(c.b,f,u-.49,u+.49,1.39,3.53,.038,paint('#205482'));
  gable(c,main,Y,h,1.51,'#783a50','#23547d',0,2.61,.46);
  // The screened steel stair occupies the recess at the eastern corner.
  const p=f.point,a=u-.88,b=u+.89,top=1.42,run=.41,tread=.204,n=7;
  const floor=Math.max(...[u-.5,u+.5].map(v=>floorAt(c,f,v,run+(n-1)*tread)));
  const rise=(top-floor)/n;
  block(c.b,f,a,b,top-.095,top,0,run,steel);
  for(let j=1;j<n;j++)block(c.b,f,a+.13,b-.13,top-rise*j-.064,top-rise*j,run+(j-1)*tread,run+j*tread,steel);
  for(const x of [a,b]){
    beam(c.b,p(x,top-.09,run),p(x,floor-.048,1.65),.074,.122,blue);
    for(const v of [.06,1.67])beam(c.b,p(x,floorAt(c,f,x,v)-.08,v),p(x,3.95,v),.073,.071,blue);
    for(const y of [1.58,3.76])beam(c.b,p(x,y,.03),p(x,y,1.68),.068,.068,blue);
    c.detail(t=>{for(let k=-4;k<8;k++){
      const l=Math.max(0,-k*.41),r=Math.min(1.65,3.5-k*.41);
      if(l<r)beam(t,p(x,.27+k*.41+l,l),p(x,.27+k*.41+r,r),.022,.021,blue);
    }});
  }
  for(const y of [1.63,3.76])beam(c.b,p(a,y,1.67),p(b,y,1.67),.063,.059,blue);
  c.b.quad(p(a-.17,4.23,.03),p(b+.17,4.23,.03),p(b+.17,3.87,1.91),p(a-.17,3.87,1.91),paint('#75404c'));
  beam(c.b,p(a-.17,3.86,1.91),p(b+.17,3.86,1.91),.096,.11,blue);
  const low=floorAt(c,f,1.24,.52);
  block(c.b,f,.76,1.59,low+.09,low+1.59,.14,.68,zinc);
  block(c.b,f,.75,1.6,low+.64,low+.74,.129,.69,red);
  for(const x of [.86,1.49])beam(c.b,p(x,low-.18,.45),p(x,low+.14,.45),.075,.075,steel);
  approach(c,17.465,-1647.325,.895,-.446,2.43,12.51,-4.12,-6.27,[2.98,4.04,5.1,6.16,7.22,8.28,9.34,10.4,11.46,12.48,-3.11,-4.17,-5.23]);
  const wall=fs[0];
  for(let i=0;i<10;i++){
    const u=.24+i*.51;
    block(c.b,wall,u,u+.51,.54,.61,.06,.133,i%2?trim:red);
  }
  block(c.b,wall,.52,.8,1.29,1.66,.048,.23,zinc);
}


function transformer(c,r){
  const Y=levels(c.at,r).hi-.07,h=4.66;
  const fs=solid(c,r,Y,h,'#ece7db','brick',.29,'#948e81');
  lean(c,r,Y,h,.91,3,'#995745','#e6e4db',.29);
  const f=fs[1];
  for(const [u,w] of [[2.08,2.44],[6.3,3.02],[10.77,2.44]]){
    doors(c,f,u,w,2.68,'#9e4c43');
    const h=3.22;
    plane(c.b,f,u-.65,u+.65,h,h+.51,.035,paint('#674640'));
    c.detail(b=>{
      for(let j=0;j<7;j++)plane(b,f,u-.65,u+.65,h+j*.074,h+j*.074+.018,.06,paint('#ab6c5a'));
      const sign=(a,y)=>f.point(u-.43+a,y,.163);
      b.face(sign(-.123,1.61),sign(.123,1.61),sign(0,1.843),paint('#edc34d'));
      for(const [a,y,q,v] of [[.017,1.78,-.03,1.708],[-.03,1.708,.032,1.722],[.032,1.722,-.01,1.65]])beam(b,sign(a,y),sign(q,v),.015,.016,shadow);
    });
  }
  renderSign(c.signs,fs[2],2.92,2.96,.033,'3',.58,.95,'rgba(0,0,0,0)','#86504b');
  const p=fs[2];
  block(c.b,p,3.6,4.59,-.26,1.74,.01,.41,paint('#86483f'));
  c.detail(b=>{
    for(const v of [2.08,2.28])plane(b,p,2.36,3.4,v,v+.035,.05,steel);
    for(const u of [2.42,3.29])plane(b,p,u,u+.037,1.24,2.33,.046,steel);
  });
}
function switchbox(c,r){
  const Y=levels(c.at,r).hi+.12,h=2.41;
  const fs=frames(r,Y);
  for(const f of fs){
    block(c.b,f,0,f.length,0,h,-.16,0,paint('#7b8793'));
    band(c,f,h+.02,.07,'#717b85',.16);
    band(c,f,.16,.062,'#606b77',.14);
    const n=f.length>3.45?4:3;
    for(let j=0;j<n;j++){
      const a=j*f.length/n,b=(j+1)*f.length/n;
      plane(c.b,f,a+.024,b-.024,.24,h-.23,.034,paint('#89929b'));
      if(f.length>3.45){
        const u=a+(b-a)*(j%2?.19:.81);
        block(c.b,f,u-.024,u+.024,1,1.21,.04,.092,metal);
        c.detail(batch=>{
          for(let k=0;k<5;k++)plane(batch,f,a+.16,b-.16,.42+k*.051,.44+k*.051,.057,steel);
          plane(batch,f,a+.27,b-.27,1.83,1.92,.061,trim);
        });
      }
    }
    for(const u of [.31,f.length-.31])block(c.b,f,u-.136,u+.136,floorAt(c,f,u)-.15,.02,-.32,-.035,paint('#a79f92'));
  }
  flat(c,r,Y,h,'#737d88','#66717e',.09);
  c.polygon(c.b,[r],Y,metal);
}

function brickStack(c,r){
  // The 3 m footprint, brick courses, two upper white bands, pale foot and
  // projecting head are visible from both directions on Matrosova (May 2019).
  const x=r.reduce((s,p)=>s+p[0],0)/r.length,z=r.reduce((s,p)=>s+p[1],0)/r.length;
  const Y=c.at(x,z),N=24,angle=2*Math.PI/N;
  const point=(a,h,R)=>[x+R*Math.cos(a),Y+h,z+R*Math.sin(a)];
  const R=h=>1.424-.0307*h;
  const ring=(b,low,high,r1,r2,color)=>{
    for(let i=0;i<N;i++){
      const p=angle*i,q=p+angle,s=i*4/N,t=(i+1)*4/N;
      b.quad(point(p,low,r1),point(q,low,r1),point(q,high,r2),point(p,high,r2),paint(color),
        [[s,low/1.92],[t,low/1.92],[t,high/1.92],[s,high/1.92]]);
    }
  };
  const scarlet='#c54643',ivory='#e6e0d4',iron='#6f3a35';
  ring(c.brick,-.33,.79,1.51,1.51,'#a43833');
  ring(c.b,.79,.98,1.56,1.56,red);
  ring(c.b,.98,.98,1.56,R(.98),red);
  for(const [a,b,col] of [[.98,3.47,ivory],[3.47,13.03,scarlet],[13.03,16.32,ivory],
      [16.32,18.61,scarlet],[18.61,21.02,ivory],[21.02,23.34,scarlet]]){
    ring(c.brick,a,b,R(a),R(b),col);
  }
  ring(c.b,23.34,23.54,R(23.34),.795,'#a23535');
  ring(c.brick,23.54,24,.795,.773,'#9e3f38');
  ring(c.b,24,24.13,.785,.785,iron);
  ring(c.b,24.13,24.13,.785,.545,iron);
  ring(c.b,24.13,22.35,.545,.545,shadow);
  for(let i=0;i<N;i++)c.b.face(point(i*angle,22.35,.545),point((i+1)*angle,22.35,.545),point(0,22.35,0),shadow);
  // Iron belts, ladder set into the brick and its safety cage on the east.
  const az=.528;
  const P=(h,d=0,w=0)=>point(az,h,R(h)+d).map((v,j)=>v+(j===0?-Math.sin(az)*w:j===2?Math.cos(az)*w:0));
  for(const s of [-1,1])beam(c.b,P(1.55,.15,s*.206),P(23.98,.15,s*.206),.033,.035,paint(iron));
  beam(c.b,P(22.9,.225),P(25.17,.225),.036,.038,metal);
  c.detail(b=>{
    for(let h=1.48;h<23.3;h+=1.49)ring(b,h,h+.039,R(h)+.017,R(h)+.017,iron);
    for(let h=1.58;h<23.9;h+=.32)beam(b,P(h,.15,-.21),P(h,.15,.21),.024,.025,metal);
    const loop=(h,j)=>P(h,.144+.52*Math.sin(j*Math.PI/8),.375*Math.cos(j*Math.PI/8));
    for(let h=1.52;h<23.68;h+=1.96){
      for(let j=0;j<8;j++)beam(b,loop(h,j),loop(h,j+1),.028,.029,paint(iron));
      for(const w of [-.37,.37])beam(b,P(h,-.03,w),P(h,.147,w),.035,.037,paint(iron));
    }
    for(const j of [1,3,5,7])beam(b,loop(1.52,j),loop(23.1,j),.017,.019,metal);
  });
}

