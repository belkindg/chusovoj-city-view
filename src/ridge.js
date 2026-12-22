// Вильва, северная развилка и малые остановочные пункты Свердловской ж. д.
// The fine terrain already includes the crossfall and the cut at the three mouths.
// Build only the surface once; the analytical plan uses the same centre lines.
import plan from './ridge.json';
import {villageBatches} from './ne_pol.js';
import {col,faceAt,wallBase,window,steps,shed,label,foundation,chimney} from './ne_pol_houses.js';
import {trace,ribbon} from './ne_pol_ground.js';
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {outcrops} from './forest_rocks.js';
import {floor} from './ne_pol_site.js';

export const footprints=plan.houses.map(h=>h[1]);
export const streamLines=plan.stream.filter((line,i)=>i!==1); // second reach is a culvert
export const mapRoads=plan.roads.map(([name,w,p])=>['avenue',w,name,false,false,p.map(([x,z])=>[x,z])])
  .concat(plan.paths.map(([w,kind,p])=>['path',w,'',false,false,p]));
export function prepare(data){
  data.waterLevels[data.water.length]=9.52;
  data.water.push(plan.water);
  data.transport.platforms.push(plan.halt);
}
const zinc=col('#828685'), cream=col('#eee9dd'),dark=col('#444744'),post=col('#e2dfd2');

function waymark(c,row,w,side,title){
  const {x,z,nx,nz}=row, q=(w+2.54)*side, a=x+q*nx,b=z+q*nz,y=c.at(a,b);
  // The near face looks towards approaching traffic.
  const front=wallFrame([a+nx*side,b+nz*side],[a-nx*side,b-nz*side],y);
  beam(c.detail,[a,y-.16,b],[a,y+2.44,b],.087,.087,zinc);
  block(c.detail,front,.018,1.982,1.89,2.51,.01,.067,cream);
  label(c,front,1,2.20,.079,title,1.861,.535,'#215497');
}
function highway(cell,index,width,path){
  const rows=trace(path,2.29),w=width/2,c=cell(rows[0].x,rows[0].z),length=rows.at(-1).s;
  const gap=(index===0||index===2||index===4)?42:24;
  const lift=.163+.005*index,tarmac=col('#747570'),pebbles=col('#a39680');
  const paint=col('#dedccc');
  ribbon(c.street,c.at,rows,[-w,-w*.5,0,w*.5,w],lift,tarmac);
  for(const side of [-1,1]){
    ribbon(c.loose,c.at,rows,side<0?[-w-1.68,-w-.63,-w+.25]:[w-.25,w+.63,w+1.68],.104,pebbles);
    const ends=rows.filter(({s})=>(s>gap||index===0)&&(length-s>gap||index===4||index===2));
    const mark=side*(w-.35);
    ribbon(c.b,c.at,ends,[mark-.073,mark+.073],lift+.023,paint);
    let next=63;
    for(const r of ends){
      if(r.s<next||length-r.s<53)continue;
      const x=r.x+r.nx*side*(w+1.46),z=r.z+r.nz*side*(w+1.46),b=cell(x,z),y=c.at(x,z);
      beam(b.detail,[x,y-.08,z],[x,y+.91,z],.14,.134,post);
      beam(b.fine,[x,y+.63,z],[x,y+.82,z],.15,.147,dark);
      beam(b.fine,[x,y+.68,z],[x,y+.76,z],.161,.158,side===1?post:col('#cc5338'));
      next=r.s+58;
    }
  }
  // Keep centre-line stripes away from the joins.
  for(let i=1;i<rows.length;i+=6){
    const span=rows.slice(i,i+3);
    if(span.length===3&&span[0].s>22&&length-span.at(-1).s>22)
      ribbon(c.b,c.at,span,[-.071,.071],lift+.025,paint);
  }
  if(index===0||index===4||index===2||index===5){
    const row=rows[Math.floor(rows.length*(index===0?.83:index===4?.29:.58))];
    waymark(cell(row.x,row.z),row,w,index===0||index===5?-1:1,plan.roads[index][0]);
  }
}
function trails(cell){
  for(const [idx,[width,kind,path]] of plan.paths.entries()){
    const c=cell(...path[0]),rows=trace(path,2.45),w=width*.5;
    const lift=.065+.003*(idx%7);
    if(kind!=='rut')ribbon(c.loose,c.at,rows,[-w,0,w],lift,col(kind==='trail'?'#a39976':'#998869'));
    if(kind==='earth'||kind==='rut'){
      const d=Math.min(.86,w*.58),r=kind==='rut'?.232:.29;
      for(const q of [-d,d])ribbon(c.loose,c.at,rows,[q-r,q+r],lift+.026,
        col(kind==='rut'?'#95845c':'#b29f7b'));
    }
  }
}
// Leave room for pipes beneath the three roads crossing the upper reach.
function brooks(cell){
  const pipes=[[10152.13,-7569.45,4.8],[8286.42,-6051.76,3.25],[9529.4,-7261.77,5.25]];
  for(const [id,line] of streamLines.entries()){
    const rows=trace(line,2.83),c=cell(...line[0]),bank=col('#887f60');
    const bed=col(id===1?'#658680':'#617e6e'),width=[.79,1.33,.54][id];
    let start=0;
    for(let i=0;i<=rows.length;i++){
      const row=rows[i];
      if(i===rows.length||(!id&&pipes.some(([x,z,w])=>Math.hypot(row.x-x,row.z-z)<w))){
        if(i>start+1){
          const p=rows.slice(start,i);
          ribbon(c.loose,c.at,p,[-width-.43,0,width+.43],.046,bank);
          ribbon(c.b,c.at,p,[-width,0,width],.087,bed);
        }
        start=i+1;
      }
    }
  }
}


function dispatch(c,p){
  const y=c.at(6258,-6166),{bottom}=foundation(c.at,p,y),gable=col('#a44738'),wall=col('#e1cea3');
  const top=3.96;
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,y),L=f.length;
    wallBase(c,f,bottom,top,.32,c.plaster,wall,'#817669');
    plane(c.detail,f,0,L,top-.29,top-.15,.033,cream);
    for(const u of [0,L-.17])plane(c.detail,f,u,u+.17,.31,top-.28,.041,cream);
    if(i===0){
      for(const u of [1.42,3.58,L-3.58,L-1.42])window(c,f,u,1.21,1.23,1.67,110+Math.round(u),{civic:true});
      const mid=L/2,pt=f.point;
      block(c.detail,f,mid-.82,mid+.82,.36,2.8,.01,.095,cream);
      plane(c.detail,f,mid-.69,mid+.69,.38,2.7,.119,col('#5b4937'));
      for(const u of [mid-.6,mid+.025])plane(c.detail,f,u,u+.567,1.31,2.57,.15,col('#586765'));
      beam(c.fine,pt(mid+.135,1.09,.18),pt(mid+.135,1.43,.18),.036,.041,cream);
      steps(c,f,mid,.4,2.28,2.54,{rails:'#53534c'});
      for(const d of [-1,1])beam(c.detail,pt(mid+d*.99,2.12,.04),pt(mid+d*.99,2.84,1.25),.068,.086,zinc);
      block(c.detail,f,mid-1.22,mid+1.22,2.83,2.94,0,1.54,gable);
      label(c,f,mid,3.36,.148,'АРХИПОВКА',4.05,.556,'#2c4e74');
    }else if(L>2.72){
      const n=Math.max(1,Math.floor(L/2.64));
      for(let j=0;j<n;j++)window(c,f,L*(j+.5)/n,1.24,1.36,1.61,i*67+j,{civic:true});
      if(i===9)label(c,f,L*.5,3.36,.12,'АРХИПОВКА',3.69,.51,'#2c4e74');
    }
  }
  // Keep the surveyed footprint of the two small rear extensions.
  const f=faceAt(p,0,y),roof=(u,d,h)=>f.point(u,top+h,-d);
  const L=f.length,D=11.14;
  for(const [a,b,h] of [[-.37,D/2,'front'],[D+.37,D/2,'back']]){
    const v=h==='front'?0:1;
    const slope=(u,d)=>roof(u,d,(v?D-d:d)*.356+.03);
    const q=[slope(-.41,a),slope(L+.41,a),slope(L+.41,b),slope(-.41,b)];
    c.slate.quad(...q,gable,[[0,0],[3.8,0],[3.8,2],[0,2]]);
    beam(c.detail,q[0],q[1],.14,.142,cream);
    for(const u of [-.41,L+.41])beam(c.detail,slope(u,a),slope(u,b),.114,.126,cream);
  }
  for(const u of [0,L]){
    c.b.face(roof(u,0,-.07),roof(u,D,-.07),roof(u,D/2,2.024),wall);
    const b=faceAt(p,u===L?1:9,y);
    const a=b.length/2;
    plane(c.detail,b,a-.47,a+.47,top+.14,top+1.08,.06,cream);
    plane(c.detail,b,a-.36,a+.36,top+.24,top+.96,.073,dark);
    for(let j=0;j<7;j++)plane(c.fine,b,a-.36,a+.36,top+.25+j*.1,top+.29+j*.1,.089,zinc);
  }
  for(const [u,d,w,l] of [[L-.02,8.37,1.94,3.02],[7.29,D-.02,4.46,1.92]]){
    const coords=[[u,d],[u+w,d],[u+w,d+l],[u,d+l]];
    c.slate.quad(...coords.map(([a,b])=>roof(a,b,.077)),gable,[[0,0],[1,0],[1,1],[0,1]]);
  }
  beam(c.detail,roof(-.45,D/2,2.027),roof(L+.45,D/2,2.027),.155,.167,col('#8c4439'));
  chimney(c,f,L*.78,top,-D*.55,2.71);
  c.collision.insert([p]);
}
function cistern(c,p){
  const x=p.reduce((s,q)=>s+q[0],0)/p.length,z=p.reduce((s,q)=>s+q[1],0)/p.length,y=c.at(x,z);
  const pt=(i,h,r=1)=>[x+(p[i][0]-x)*r,y+h,z+(p[i][1]-z)*r];
  const gray=col('#a6a8a0'), band=col('#6e7970');
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length;
    c.b.quad(pt(i,-.23),pt(j,-.23),pt(j,3.72),pt(i,3.72),gray);
    c.b.face(pt(j,3.72),pt(i,3.72),[x,y+4.24,z],zinc);
    for(const h of [.23,1.47,2.59,3.62])
      c.detail.quad(pt(i,h,1.019),pt(j,h,1.019),pt(j,h+.104,1.019),pt(i,h+.104,1.019),band);
  }
  for(const k of [0,.49])beam(c.detail,[x+k,y,z+3.28],[x+k,y+4.48,z+3.28],.048,.049,band);
  for(let i=1;i<=13;i++)beam(c.fine,[x,y+i*.299,z+3.28],[x+.49,y+i*.299,z+3.28],.044,.044,band);
  c.collision.insert([p]);
}
function service(c,p){
  const y=c.at(...p[0]),{bottom}=foundation(c.at,p,y);
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,y),u=f.length/2;
    wallBase(c,f,bottom,3.08,.21,c.brick,'#b67858');
    if(i===4){
      plane(c.detail,f,u-.73,u+.73,.01,2.39,.03,dark);
      for(const k of [-.31,.31])plane(c.detail,f,u+k-.282,u+k+.282,.04,2.31,.058,zinc);
    }else if(u>1.3)window(c,f,u,1.38,1.42,1.07,31+i);
  }
  c.polygon(c.b,[p],y+3.08,zinc);
  c.collision.insert([p]);
}
function station(cell){
  for(const [id,p] of plan.houses){
    const c=cell(...p[0]);
    if(id==='1028734562')dispatch(c,p);
    else if(id==='1028734566')cistern(c,p);
    else if(id==='1028734567')service(c,p);
    else shed(c,Number(id)%1972,'shed',id==='1028734563'?'r':'s',p);
  }
  const c=cell(6245,-6184);
  floor(c,[6246,-6172,6250,-6179,6265,-6179,6269,-6173,6260,-6167],'#b0a48d',.066,2.1);
  floor(c,[6218,-6286,6235,-6287,6239,-6278,6224,-6272,6219,-6273],'#a2997b',.056,2.32);
  for(const [x,z,sgn] of [[6240,-6212,-1],[6248.5,-6177,1],[6267,-6168,-1],[3692,-7232,-1]]){
    const y=c.at(x,z);
    beam(c.detail,[x,y-.28,z],[x,y+5.83,z],.132,.144,zinc);
    beam(c.detail,[x,y+5.26,z],[x+.97*sgn,y+5.85,z],.059,.062,dark);
    beam(c.detail,[x+.69*sgn,y+5.8,z],[x+1.31*sgn,y+5.8,z],.295,.15,cream);
  }
}
export function build(ground,scene,context){
  const {cell,finish}=villageBatches(ground,scene,context,'Вильва и станция Архиповка');
  plan.roads.forEach(([,width,p],i)=>highway(cell,i,width,p));
  trails(cell);brooks(cell);station(cell);
  const rock=outcrops(ground,scene,context,plan.cliffs.map(q=>({...q,reverse:true})));
  const detail=finish();
  return (x,z,y)=>{rock(x,z);detail(x,z,y);};
}

