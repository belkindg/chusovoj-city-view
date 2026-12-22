// Улица Розы Люксембург и хозяйственный проезд на юге города.
import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, shadow, entry, light} from './newtown_forms.js';
import {point, rel} from './fox_base_forms.js';
import {edge, facet, stop, path, track, timberFence, sheetRoof, garage, boards, topAt} from './city_southend_tools.js';

function planks(c,f,y,h,tint){
  c.detail(b=>{
    const ink=tone(tint,.61);
    for(let i=.145;i<f.length;i+=.154)plane(b,f,i-.016,i,y,h,.015,ink);
  });
}

function cabin(c,f,l,r,t,d,colour,rise,roof){
  const wood=paint(colour),q=topAt(c,f,l,r,t,d),s=Math.min(q+.26,topAt(c,f,l,r,d-.12,d)+.75),e=s+2.49;
  block(c.b,f,l,r,-2.01,s,t,d,paint('#786e62'));
  block(c.b,f,l,r,s,e,t,d,wood);
  sheetRoof(c,f,l,r,t,d,e,rise,roof,colour);
  const sides=[edge(f,l,r,d),facet(f,[r,d],[r,t]),edge(f,r,l,t),facet(f,[l,t],[l,d])];
  for(const i of [0,1,2,3])planks(c,sides[i],s,e,colour);
  for(const x of [l+.035,r-.035])for(const z of [d-.035,t+.035])
    block(c.b,f,x-.072,x+.072,s,e,z-.072,z+.072,tone(wood,.63));
  stop(c,f,l,r,t,d);
  return [s,...sides];
}

export function rosa(c,f){
  // С улицы виден зелёный бокс, торец избы находится за ним.
  // Бетонный гараж открывается поперёк улицы, на боковой проезд.
  const [s,front,right,,left]=cabin(c,f,2.33,8.05,-14.4,-6.48,'#796353',1.94,'#c1c4bf');
  light(c,front,1.21,s+.85,1.01,1.24,2,3,'#d3cfbd');
  light(c,front,3.47,s+.85,1.01,1.24,2,4,'#d3cfbd');
  light(c,right,4.95,s+.89,.97,1.18,2,1,'#c6c4ad');
  entry(c,left,6.25,s+.04,1.01,1.99,'#514735',0,false);
  const pipe=paint('#564942');
  beam(c.b,f.point(6.67,s+2.68,-10.2),f.point(6.67,s+5.08,-10.2),.176,.176,pipe);
  block(c.b,f,6.55,6.79,s+5.02,s+5.13,-10.32,-10.08,pipe);
  const shed=topAt(c,f,-.31,2.33,-14.41,-10.51)+2.3;
  block(c.b,f,-.31,2.33,-1.6,shed,-14.41,-10.51,paint('#746452'));
  sheetRoof(c,f,-.31,2.33,-14.41,-10.51,shed,.66,'#895345','#705342');
  stop(c,f,-.31,2.33,-14.41,-10.51);

  garage(c,edge(f,4.31,7.84,-.18),3.53,5.88,'#667d65','#637c65','#82967b',.64,3.19);
  const old=facet(f,[13.79,-4.12],[13.79,-7.71]);
  garage(c,old,3.59,4.33,'#aaa69c','#765a41','#625c52',.098,2.84);
  const u0=topAt(c,f,9.46,13.79,-12.65,-7.72)+2.13;
  block(c.b,f,9.46,13.79,-2,u0,-12.65,-7.72,paint('#685140'));
  block(c.b,f,9.34,13.94,u0-.053,u0+.072,-12.78,-7.75,paint('#5d5148'));
  planks(c,facet(f,[13.79,-7.72],[13.79,-12.65]),-.55,u0,'#685140');
  stop(c,f,9.46,13.79,-12.65,-7.72);
  c.detail(b=>{
    const y=topAt(c,old,0,3.59,0,.15)+.12;
    for(let i=0;i<22;i++){
      const x=.46+((i*29)%22)*.117,t=y+.07+(i*31%13)*.123;
      plane(b,old,x,x+.065+(i%3)*.032,t,t+.15+.067*(i%4),.062,paint(i%3?'#675036':'#5a684b'));
    }
    for(const x of [9.83,10.22,10.54])beam(b,f.point(x,rel(c,f,x,-3.32),-3.32),
      f.point(x+.27,u0-.34,-4.102),.21,.06,paint('#998168'));
  });

  track(c,f,6.02,-.21,4.04,3.38,.52);
  path(c,f,2.57,3.69,-2.79,3.84,'#ab9d7d');
  track(c,old,1.83,0,3.45,3.13,.27);
  apronLane(c,f);
  const picket=(a,b)=>timberFence(c,point(f,...a),point(f,...b),1.16,'#938575');
  timberFence(c,[-2105,1279.4],point(f,2.54,-.3),1.24,'#948574');
  picket([3.71,-.3],[4.31,-.3]);
  picket([7.84,-.3],[13.79,-.3]);
  picket([13.79,-.3],[13.79,-4.13]);
  // Деревянная опора с белёной нижней частью у бокового въезда.
  const base=rel(c,f,14.21,-2.64),pole=y=>f.point(14.21,base+y,-2.64);
  beam(c.b,pole(-.12),pole(6.48),.205,.202,paint('#6d594b'));
  beam(c.b,pole(-.09),pole(.93),.228,.229,paint('#dbd4bc'));
  stop(c,f,14.09,14.33,-2.75,-2.53);
  c.detail(b=>{
    for(const y of [5.77,6.14])beam(b,pole(y),f.point(14.21,base+y,-2.89),.054,.058,paint('#353a37'));
    beam(b,f.point(6.85,3.34,-6.63),f.point(6.85,base+3.57,-6.63),.077,.077,paint('#4c443d'));
    const wire=t=>f.point(14.21-7.36*t,base+6.17-2.72*t-1.4*t*(1-t),-2.89-3.74*t);
    for(let i=0;i<6;i++)beam(b,wire(i/6),wire((i+1)/6),.018,.019,paint('#3f403c'));
  });
  const z=rel(c,f,9.73,-2.49)+.024;
  for(let j=0;j<9;j++){
    const low=z+j*.147,oak=paint(['#9e7852','#866344','#b98e62'][j%3]);
    for(let m=0;m<5;m++){
      const x=9.36+.13*m;
      block(c.b,f,x,x+.117,low,low+.13,-3.31+.056*Math.sin(j*7+m),-2.07,oak);
    }
  }
  stop(c,f,9.36,10.01,-3.31,-2.07);
}

function apronLane(c,f){
  // Развилка проходит между двором № 6 и северным торцом соседнего здания.
  const lane=facet(f,[19.08,2.37],[15.67,2.37]);
  track(c,lane,1.76,-2.03,26,3.23,-.13);
}

export function lane(c,f){
  // На ранней съёмке виден короткий прямоугольник. На поздней
  // у него появилась светлая задняя секция под отдельным скатом.
  const w=f.length;
  const [s,front,right,,left]=cabin(c,f,.04,w-.04,-7.29,-.06,'#947458',1.24,'#968d80');
  light(c,front,3.97,s+.96,1.34,1.04,2,1,'#c4b9a1');
  light(c,right,3.78,s+1.06,1.04,.94,2,2,'#c4b9a1');
  light(c,left,3.88,s+1.06,1.04,.94,2,0,'#c4b9a1');
  entry(c,front,1.54,s+.023,1.06,1.94,'#59483a',0,true);
  const vent=paint('#4d4540');
  block(c.b,front,2.59,3.33,s+2.59,s+3.06,-.024,.042,vent);
  c.detail(b=>{
    for(let i=0;i<4;i++)plane(b,front,2.6,3.32,s+2.61+.104*i,s+2.657+.104*i,.052,paint('#857969'));
  });
  const high=topAt(c,f,.29,w-.26,-10.58,-7.3)+2.06;
  block(c.b,f,.29,w-.26,-2.2,high,-10.58,-7.29,paint('#726556'));
  sheetRoof(c,f,.29,w-.26,-10.58,-7.29,high,1.18,'#b3b6b2','#7b6652');
  stop(c,f,.29,w-.26,-10.58,-7.29);
  path(c,f,-.58,w+.71,-.07,3.2);
  track(c,f,2.65,1.82,5.45,3.46,.47);
  boards(c,f,w+2.57,-3.42,3.29,1.33,6);
  boards(c,f,w+2.37,-5.03,2.88,1.09,4);
}
