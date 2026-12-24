// Грунтовки, межи, дрова и огороды Кряжа.
import {plane,wallFrame,block} from './architecture.js';
import {beam} from './plant.js';
import {drapePolygon} from './works.js';
import {trace,ribbon} from './ne_pol_ground.js';
import {col,faceAt,skin} from './ne_pol_houses.js';

const wood=col('#77634c'),endgrain=col('#c89e68'),gravel=col('#b7aa8e'),earth=col('#98856f');
const steel=col('#5c625d'),ash=col('#b2afa2');
const tints=['#8b7660','#98876d','#826654','#9a8a72','#8d7b68','#a99d83'];
const boards=['#ad9974','#928472','#a3957e','#9a866a','#98897b','#ad9d7c'];
const herbs=['#71823c','#61783f','#718c47','#84953f','#6c803c','#8f904e'].map(col);

// Узкие полосы травы у палисадников. Промежутки у ворот оставляем
// свободными, низкие пучки доходят только до края самой секции.
function verge(c,f,index,dense=false){
  const n=Math.floor((f.length-.77)/(dense?.34:1.86));
  for(let i=0;i<n;i++){
    const t=index*2.42+i*2.136,u=.35+(i+.52+.33*Math.sin(t))*(f.length-.72)/n;
    const v=.27*Math.cos(t*3.1);
    const h=(dense?.245:.16)+.1*Math.sin(t*2.41);
    for(let j=0;j<4;j++){
      const w=t+j*2.4,dx=Math.cos(w),dz=Math.sin(w),r=h*.25;
      const [x,,z]=f.point(u+dx*.132,0,v+dz*.084),y=c.at(x,z);
      c.fine.face([x-r*dz,y-.035,z+r*dx],[x+r*dz,y-.035,z-r*dx],
        [x+.19*dx,y+h*(1+j*.089),z+.19*dz],herbs[(index+i+j)%6]);
    }
  }
}

// Влажный грунт на майских видах. Небольшие пятна между колеями и
// тёмная кайма вдоль ям остаются частью поверхности дороги.
function hollows(cell){
  const spots=[
    [-8307.16,934.8,1.46,.52,21],[-8313.55,926.15,1.44,.68,70],
    [-8300.05,938.97,1.79,.69,174],[-8297.21,937.59,.74,.51,163],
    [-8293.59,937.2,1.67,.54,176],[-8281.8,939.36,1.01,.44,169],
    [-8318.13,954.37,1.92,.62,158],[-8320.84,957.58,1.15,.52,162],
    [-8324.42,956.91,1.29,.53,165],[-8332.81,959.63,1.51,.43,148],
    [-8347.45,965.41,.83,.47,154],[-8363.38,972.46,1.43,.72,160],
    [-8371.33,976.02,1.22,.51,161],[-8398.18,984.61,.91,.43,160],
    [-8381.54,826.68,1.28,.51,146],[-8404.71,836.64,1.16,.68,155],
    [-8280.34,1030.49,1.54,.81,76],[-8278.06,1037.05,1.12,.48,72],
    [-8278.16,1039.61,1.71,.62,75],[-8274.03,1047.74,.84,.37,71],
    [-8271.88,1056.58,.92,.39,76],[-8272.49,1059.7,1.65,.61,77],
    [-8266.93,1074.53,.94,.32,75],[-8251.9,1128.73,1.38,.42,76]
  ];
  for(const [i,[x,z,w,d,theta]]of spots.entries()){
    const c=cell(x,z),a=theta*Math.PI/180;
    const vertex=(k,r,h)=>{
      const t=k*Math.PI/6,u=r*w*Math.cos(t)*(1+.083*Math.cos(t*5+i)),
        v=r*d*Math.sin(t)*(1+.124*Math.cos(t*3+i));
      const X=x+u*Math.cos(a)-v*Math.sin(a),Z=z+u*Math.sin(a)+v*Math.cos(a);
      return [X,c.at(X,Z)+h,Z];
    };
    const center=vertex(0,0,.127);
    for(let j=0;j<12;j++){
      const u=vertex(j,.68,.123),v=vertex(j+1,.68,.123);
      c.loose.quad(u,v,vertex(j+1,1,.118),vertex(j,1,.118),col('#786753'));
      c.loose.face(center,u,v,col(i%3?'#827b6b':'#89877a'));
    }
  }
}

// The two branches of Kalinina enter Centralnaya on opposite sides of a
// small forecourt. A broad dust apron joins the ruts on both sides.
export function lanes(cell,plan){
  for(const [kind,p]of plan.pads){
    const c=cell(...p[0]),large=kind==='yard';
    const tint=large?'#aeaaa0':kind==='grit'?'#b4a78a':'#a29275';
    if(kind==='turn')drapePolygon(c.street,c.at,p,col('#676967'),.074,1.94);
    else drapePolygon(c.loose,c.at,p,col(tint),large?.081:.051,large?6.3:3.1);
  }
  for(const [index,[,width,type,p]]of plan.roads.entries()){
    const c=cell(...p[0]),a=width*.5;
    const road=type==='a',dirt=type==='e',trail=type==='p',ruts=type==='t';
    // На Береговой колея заканчивается у границы асфальтовой развилки.
    const line=index===2?[...p.slice(0,-1),[-8371.4,818.94]]:p;
    const rows=trace(line,trail?1.18:ruts?2.67:road?1.79:2.21);
    if(dirt||ruts){
      const end=rows.at(-1).s;
      for(const r of rows){
        const factor=Math.min(1,r.s*.13,(end-r.s)*.13);
        const drift=factor*(.077*Math.sin(r.s*.31+index)+.06*Math.sin(r.s*.12));
        const width=1+factor*(.052*Math.cos(r.s*.277)+.034*Math.sin(r.s*.51+index));
        r.x+=r.nx*drift;r.z+=r.nz*drift;r.nx*=width;r.nz*=width;
      }
    }
    const lift=(road?.093:trail?.068:ruts?.058:dirt?.086:.081)+(index%5)*.001;
    const tint=road?col('#6d6e69'):dirt?earth:trail?col('#b2a07e'):ruts?col('#838456'):gravel;
    if(road||dirt){
      for(const u of [-1,1])ribbon(c.loose,c.at,rows,
        [u*(a-.16),u*(a+(road?.41:.23))],lift-.026,col(road?'#a9a28a':'#958567'));
    }
    ribbon(road?c.street:c.loose,c.at,rows,trail?[-a,a]:road?[-a,-a*.5,0,a*.5,a]:[-a,0,a],lift,tint);
    if(dirt||ruts){
      const d=Math.min(.87,a*.65),half=ruts?.245:.324;
      for(const u of [-d,d]){
        ribbon(c.loose,c.at,rows,[u-half,u+half],lift+.018,col(ruts?'#b2a17c':index===1?'#887562':'#a59277'));
      }
    }
  }
  // Keep the original paving beneath the south-road wheel tracks. It owns
  // the side-road junctions and is recoloured during prepareEast.
  const edge=cell(...plan.south[0]);
  const field=trace(plan.south,2.34);
  for(const u of [-.87,.87])
    ribbon(edge.loose,edge.at,field,[u-.34,u+.34],.085,col('#ae9776'));

  for(const [i,[width,path]]of plan.paths.entries()){
    const c=cell(...path[0]),w=width*.5,drive=w>1.34;
    const tag=plan.homes[i]?.[0];
    const rows=trace(tag==='К10'?path.slice(0,4):path,1.64);
    ribbon(c.loose,c.at,rows,drive?[-w,0,w]:[-w,w],drive?.054:.051,col(drive?'#ac987b':'#b09e7c'));
    if(drive&&rows.at(-1).s>3.02){
      const d=Math.min(w*.59,.833);
      for(const u of [-d,d])ribbon(c.loose,c.at,rows,[u-.222,u+.222],.073,col('#947e65'));
    }
    if(tag==='Ц14'||tag==='Ц16'||tag==='Ц21'||tag==='Ц22'){
      // Короткий дощатый переезд через обочину.
      const a=path.at(-2),b=path.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(L<=4)continue;
      const f=wallFrame(a,b,0);
      const board=(u,v,h)=>{
        const [x,,z]=f.point(u,0,v);
        return [x,c.at(x,z)+h,z];
      };
      for(const v of [-.41,-.15,.11,.37]){
        beam(c.detail,board(L-3.86,v,.082),board(L-.96,v,.09),.235,.094,wood);
      }
      for(const x of [L-3.81,L-1.05])beam(c.fine,board(x,-.54,.091),board(x,.54,.091),.079,.064,steel);
    }
  }
  hollows(cell);
  // Обочины шоссе у остановки. Разрыв у правого поворота к Береговой.
  for(const [s,p] of [[1,[[-8464,765.6],[-8386.9,804.5],[-8367,813.6],[-8159.7,750.8],[-8126.3,734.6]]],
    [-1,[[-8464,765.6],[-8386.9,804.5]]],[-1,[[-8351,808.7],[-8180,756.94]]]]){
    const a=cell(...p[0]),rows=trace(p,1.83);
    ribbon(a.street,a.at,rows,[3.25*s,3.346*s],.079,col('#c0bfae'));
    ribbon(a.loose,a.at,rows,[3.44*s,3.93*s],.048,col('#9f9881'));
  }
}

export function thinObstacle(c,a,b,width=.123){
  const f=wallFrame(a,b,0);
  const p=(u,v)=>{const [x,,z]=f.point(u,0,v);return [x,z];};
  c.collision.insert([[p(0,width*.5),p(f.length,width*.5),p(f.length,-width*.5),p(0,-width*.5)]]);
}

function boundary(c,index,kind,a,b){
  const f=wallFrame(a,b,0),L=f.length,wire=kind==='F',simple=kind==='R'||wire;
  const picket='PSCHT'.includes(kind),metal=kind==='M',works=kind==='W',lattice=kind==='H';
  if(picket||kind==='D')verge(c,f,index);
  const tall=kind==='T';
  const high=works?2.13:tall?1.55:simple?.96:lattice?1.22:picket?1.07+.052*(index%3):metal?1.62:1.39+.092*(index%4);
  const fill=col(works?'#a3b0af':metal?'#496483':tall?'#6f574a':lattice?'#7b906c':kind==='S'?'#c8b695':(picket?boards:tints)[index%6]);
  const at=(u,d=0)=>{
    const [x,,z]=f.point(u,0,d);
    return [x,c.at(x,z),z];
  };
  const up=(p,h)=>[p[0],p[1]+h,p[2]];
  const m=Math.ceil(L/(simple?4.15:works?3.16:2.81));
  const paint=works||metal||wire||lattice?steel:wood;
  for(let i=0;i<=m;i++){
    const x=L*i/m,left=at(x);
    const batch=works?c.b:c.detail;
    const post=simple?.074:.112;
    if(works||metal){
      beam(batch,up(left,-.146),up(left,high+.064),post,post,paint);
    }else{
      // Two planes keep the narrow post visible from either end of a run.
      const half=post*.55,y=left[1]-.146,h=left[1]+high+.064;
      plane(batch,f,x-half,x+half,y,h,.031,paint);
      batch.quad(f.point(x,y,-half),f.point(x,y,half),f.point(x,h,half),f.point(x,h,-half),paint);
    }
    if(i===m)break;
    const t=L*(i+1)/m,right=at(t);
    if(wire){
      for(const h of [.27,.48,.69,.9])batch.quad(up(left,h),up(right,h),up(right,h+.014),up(left,h+.014),steel);
    }else if(simple||picket){
      for(const y of [.31,high-.26]){
        const h=picket?.075:.061;
        batch.quad(up(left,y),up(right,y),up(right,y+h),up(left,y+h),paint);
        if(picket)batch.quad(up(at(x,-.067),y+h),up(at(t,-.067),y+h),up(right,y+h),up(left,y+h),paint);
      }
      if(simple)continue;
      if(lattice)batch.quad(up(left,.06),up(right,.06),up(right,.18),up(left,.18),col('#85524a'));
      const n=Math.max(1,Math.floor((t-x)/(kind==='C'?.242:lattice?.216:tall?.149:.174)));
      for(let j=0;j<n;j++){
        const u=x+(j+.5)*(t-x)/n,q=(u-x)/(t-x);
        const y=left[1]+q*(right[1]-left[1]);
        const h=y+high+(tall?.042:.017)*Math.sin((j+index)*3.37);
        const color=kind==='C'?col((i*n+j)%2?'#e4e4d9':'#698d72'):fill;
        if(tall){
          const shift=.045*Math.sin((j+i+index)*.51),v=u+shift;
          const bark=(i+2*j)%7===0?col('#857469'):color;
          c.detail.quad(f.point(u-.059,y+.034,.029),f.point(u+.059,y+.034,.029),
            f.point(v+.059,h-.04,.029),f.point(v-.059,h-.04,.029),bark);
          c.fine.face(f.point(v-.059,h-.04,.029),f.point(v+.059,h-.04,.029),f.point(v,h+.021,.029),bark);
          continue;
        }
        plane(c.detail,f,u-.054,u+.054,y+.048,h-.035,.029,color);
        if(lattice)c.fine.quad(f.point(u-.104,h-.16,.038),f.point(u-.054,h-.18,.038),
          f.point(u+.104,h+.012,.038),f.point(u+.05,h+.03,.038),color);
        else c.fine.face(f.point(u-.054,h-.035,.029),f.point(u+.054,h-.035,.029),f.point(u,h+.028,.029),color);
      }
    }else{
      // Folded metal and grey unpainted boards follow the ground. Rotate
      // the plank UV to stand the boards vertically along each panel.
      const panel=works||metal?c.slate:c.fence;
      const uv=works||metal?[[0,0],[2,0],[2,1],[0,1]]:[[0,0],[0,(t-x)/2],[1,(t-x)/2],[1,0]];
      panel.quad(up(left,-.067),up(right,-.067),up(right,high),up(left,high),fill,uv);
      if(works)beam(c.detail,up(left,high),up(right,high),.124,.075,steel);
    }
  }
  thinObstacle(c,a,b);
}

const gateTints={'Ц1':'#765544','Ц3':'#3768a0','Ц4':'#734739','Ц6':'#725b42',
  'Ц12':'#874c43','Ц14':'#995637','Ц15':'#88ada6','Ц16':'#785d46','Ц18':'#847767',
  'Ц7':'#b1a28c','Ц19':'#8b7862','Ц21':'#a29c87','Ц22':'#90463c'};
function portal(c,index,tag,a,b){
  const y=(c.at(...a)+c.at(...b))*.5;
  const f=wallFrame(a,b,y),w=f.length*.5;
  const color=col(gateTints[tag]||['#795549','#657167','#716353','#786853'][index%4]);
  const h=1.57+(index%4)*.064;
  for(const sign of [-1,1]){
    const x=w+sign*(w*.5+.017),u=x-w*.5+.042,v=x+w*.5-.042;
    skin(c.boards,f,u,v,-.08,h,0,color);
    for(const height of [.22,h-.14])plane(c.detail,f,u,v,height,height+.055,.031,steel);
    beam(c.detail,f.point(u,sign===1?.25:h-.11,.031),f.point(v,sign===1?h-.11:.25,.031),.055,.044,steel);
    for(const t of [u,v])plane(c.detail,f,t-.038,t+.038,-.09,h+.03,.03,steel);
  }
  for(const u of [0,w*2])beam(c.detail,f.point(u,-.28),f.point(u,h+.133),.137,.137,steel);
  thinObstacle(c,a,b,.15);
}

// Створка распахнута вдоль забора. Коллизия остаётся у самой секции.
function folded(c,tag,a,b){
  const f=wallFrame(a,b,c.at(...a)),L=f.length,h=tag==='Ц23'?1.39:1.57;
  const color=col(gateTints[tag]||'#7a6653');
  for(const side of [-.084,.084]){
    skin(c.boards,f,.05,L,-.045,h,side,color);
    plane(c.detail,f,.055,L,h-.15,h-.076,side*1.15,steel);
    plane(c.detail,f,.055,L,.21,.284,side*1.15,steel);
    const d=side*1.23;
    c.fine.quad(f.point(.07,.26,d),f.point(L,h-.17,d),f.point(L,h-.096,d),f.point(.07,.334,d),steel);
  }
  beam(c.detail,f.point(0,-.17),f.point(0,h+.147),.137,.154,steel);
}

function pile(c,[x,z,w,d,angle,h],id){
  const t=angle*Math.PI/180,dx=w*.5*Math.cos(t),dz=w*.5*Math.sin(t);
  const base=c.at(x,z),f=wallFrame([x-dx,z-dz],[x+dx,z+dz],base);
  const a=c.at(x-dx,z-dz),b=c.at(x+dx,z+dz);
  const at=(u,y,v)=>f.point(u,a+(b-a)*u/w-base+y,v);
  const half=d*.5;
  // Напротив красного кирпичного дома лежат крупные нерасколотые берёзовые стволы.
  if(id===8){
    for(let k=0;k<3;k++)for(let j=0;j<4-k;j++){
      const v=(j-(3-k)/2)*.374,Y=.167+k*.338;
      const trunk=(s,t)=>at(s,Y+.205*Math.cos(t*Math.PI/4),v+.204*Math.sin(t*Math.PI/4));
      const a=.172*Math.cos(13*j+k),b=w+.159*Math.sin(9*k+j);
      for(let t=0;t<8;t++){
        const bark=col(['#d3ccba','#bdbaa9','#c0bcae','#b4ab99'][(j+k+t)%4]);
        c.detail.quad(trunk(a,t),trunk(a,t+1),trunk(b,t+1),trunk(b,t),bark);
        for(const s of [a,b])c.detail.face(trunk(s,t),trunk(s,t+1),at(s,Y,v),endgrain);
      }
      for(let t=0;t<17;t++){
        const s=.16+t*(w-.49)/17,theta=(t*7.83+j*.73)%8;
        c.fine.quad(trunk(s,theta),trunk(s,theta+.65),trunk(s+.054,theta+.65),trunk(s+.077,theta),wood);
      }
    }
    thinObstacle(c,[x-dx,z-dz],[x+dx,z+dz],d);
    return;
  }
  for(const v of [-half,half]){
    c.log.quad(at(0,-.15,v),at(w,-.15,v),at(w,h,v),at(0,h,v),wood,[[0,0],[2.5,0],[2.5,(h+.15)/2],[0,(h+.15)/2]]);
  }
  for(const u of [0,w]){
    c.detail.quad(at(u,-.13,-half),at(u,-.13,half),at(u,h,half),at(u,h,-half),wood);
    for(let j=0;j<Math.floor(h/.19);j++){
      for(let i=0;i<Math.floor(d/.21);i++){
        const off=.023*Math.sin(i*2.44-j+.9*id);
        const v=-half+.128+i*.21+(j%2)*.035,y=.113+.19*j-.5*off,n=u===0?-.032-off:w+.032+off;
        const fill=(i+j+id)%3?endgrain:col('#ad8058');
        const p=(t,z)=>at(n,y+t,v+z+off*.65);
        c.fine.quad(p(-.081,-.06),p(-.072,.061),p(.076,.051),p(.082,-.061),fill);
        c.fine.face(p(-.081,-.06),p(.082,-.061),p(0,-.107),fill);
        c.fine.face(p(-.072,.061),p(.004,.1),p(.076,.051),fill);
      }
    }
  }
  for(let v=.102-half;v<half;v+=.192){
    const t=.068*Math.cos(v*9+id),s=.11*Math.cos(v*16.2+id*4);
    beam(c.detail,at(-.04+s,h-.045+t,v),at(w-.03+s,h-.032,v),.182,.187,
      t>0?wood:col('#987e5f'));
  }
  if(h>1.16){
    for(let v=.24-half;v<half-.14;v+=.195){
      const t=.21*Math.cos(v*7+id);
      beam(c.fine,at(.54+t,h+.105,v),at(w-.49-t,h+.096,v),.178,.182,wood);
    }
  }
  thinObstacle(c,[x-dx,z-dz],[x+dx,z+dz],d);
}

// У крайнего двухэтажного дома со стороны поля видны пустотные плиты.
// Небольшие смещения торцов сохраняют читаемый шов в каждой стопке.
function slabStack(c,p){
  const y=Math.max(...p.map(a=>c.at(...a))),f=faceAt(p,0,y),w=f.length;
  const d=faceAt(p,1,y).length;
  for(const x of [.36,w-.54])block(c.detail,f,x,x+.18,-.24,.105,-d,0,wood);
  for(let i=0;i<3;i++){
    const X=.075*(i%2),floor=.11+i*.251;
    for(let j=0;j<=1;j++){
      const a=j*d*.5,b=a+d*.5-.042;
      const z=floor+.112,end=w-X;
      block(c.detail,f,-X,end,floor,floor+.213,-b,-a,col(i%2?'#b2afa2':'#c9c8bd'));
      const hole=u=>f.point(end+.009,z,-u);
      for(let k=0;k<5;k++){
        const u=a+.124+k*.207;
        const mid=hole(u);
        for(let ix=0;ix<6;ix++){
          const edge=t=>f.point(end+.009,z+.072*Math.sin(t*Math.PI/3),-.077*Math.cos(t*Math.PI/3)-u);
          c.fine.face(mid,edge(ix),edge(ix+1),steel);
        }
      }
    }
    if(i<2)for(const x of [.38,w-.56])block(c.detail,f,x,x+.12,floor+.2,floor+.256,-d,-.052,wood);
  }
  thinObstacle(c,[(p[0][0]+p[3][0])*.5,(p[0][1]+p[3][1])*.5],
    [(p[1][0]+p[2][0])*.5,(p[1][1]+p[2][1])*.5],d);
}

// Палисадник Центральной, 21. За тремя клумбами из шин прямо у проволоки
// стоит деревянная скамья. У торца оставлен проход по настилу к дому.
function frontGarden(c){
  const a=[-8227.21,1219.03],b=[-8227.59,1217.26];
  const f=wallFrame(a,b,(c.at(...a)+c.at(...b))*.5),w=f.length;
  for(const x of [.153,w-.153]){
    for(const d of [-.16,.16])block(c.detail,f,x-.042,x+.042,-.23,d<0?.829:.446,d-.043,d+.043,wood);
    block(c.detail,f,x-.057,x+.057,.355,.416,-.19,.19,wood);
  }
  for(const d of [-.19,-.032,.126])block(c.detail,f,0,w,.416,.461,d,d+.145,col('#9e836a'));
  for(const h of [.559,.728])block(c.detail,f,0,w,h,h+.139,-.146,-.107,col('#92755f'));
  thinObstacle(c,a,b,.41);
  const rubber=col('#4d4c48'),dirt=col('#776747');
  for(let i=0;i<3;i++){
    const x=-8228.24+i*.253,z=1218+i*1.21,y=c.at(x,z);
    const edge=(j,d,h)=>[x+d*Math.sin(j*Math.PI/6),y+h,z+d*Math.cos(j*Math.PI/6)];
    for(let j=0;j<12;j++){
      c.detail.quad(edge(j,.365,-.094),edge(j+1,.365,-.094),edge(j+1,.365,.134),edge(j,.365,.134),rubber);
      c.detail.quad(edge(j,.365,.134),edge(j+1,.365,.134),edge(j+1,.232,.151),edge(j,.232,.151),steel);
      c.detail.face([x,y+.154,z],edge(j,.232,.151),edge(j+1,.232,.151),dirt);
      if(i===1)continue;
      c.fine.face(edge(j,.17,.149),edge(j+1,.17,.149),edge(j,.207,.274+.034*Math.sin(j)),herbs[j%6]);
    }
  }
}

function plot(c,p,id){
  const f=faceAt(p,0,0),w=f.length,d=faceAt(p,1,0).length;
  const n=Math.max(2,Math.min(11,Math.floor(w/1.25)));
  const spacing=w/n;
  const ends=(u,l)=>{
    const [x,,z]=f.point(u,0,-l);
    return [x,z];
  };
  const rows=trace([ends(w/2,0),ends(w/2,d)],2.54);
  ribbon(c.loose,c.at,rows,[-w/2,-w/4,0,w/4,w/2],.048,col(id%3?'#80664b':'#8c724c'));
  const shades=['#657941','#798a46','#7c8f47','#936f4e','#536b3b'].map(col);
  for(let i=0;i<n;i++){
    const u=spacing*(i+.5),width=spacing*.294;
    const line=trace([ends(u,.28),ends(u,d-.28)],1.96);
    ribbon(c.b,c.at,line,[-width,width],.079,shades[(Math.floor(i/3)+id)%shades.length]);
    if(id%4===0)continue;
    for(let j=0;j<line.length;j++){
      const {x,z}=line[j];
      const y=c.at(x,z)+.066;
      c.fine.face([x-.15,y,z-.03],[x+.15,y,z+.03],[x+.08,y+.227,z-.03],shades[4]);
      c.fine.face([x-.01,y,z-.23],[x+.01,y,z+.23],[x-.11,y+.236,z],shades[1]);
    }
  }
}
export function yards(cell,plan){
  plan.fences.forEach(([kind,a,b],i)=>boundary(cell(...a),i,kind,a,b));
  plan.open.forEach(([tag,a,b])=>folded(cell(...a),tag,a,b));
  plan.gates.forEach(([tag,a,b],i)=>portal(cell(...a),i,tag,a,b));
  for(let i=1;i<plan.perimeter.length;i++){
    const a=plan.perimeter[i-1],b=plan.perimeter[i];
    boundary(cell(...a),i,'W',a,b);
  }
  plan.beds.forEach((p,i)=>plot(cell(...p[0]),p,i));
  plan.logs.forEach((r,i)=>pile(cell(r[0],r[1]),r,i));
  slabStack(cell(...plan.slabs[0]),plan.slabs);
  frontGarden(cell(-8227.4,1218.14));
  plan.grass.forEach(([a,b],i)=>verge(cell(...a),wallFrame(a,b,0),i,true));
}
