// Лысьвенская, 99, южный вход. Пропорции по фотографиям крыльца
// https://bezbarierov.permkrai.ru/node/24545 и панораме августа 2025.
import {block,plane} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {paint,xz,pad,surface} from './newtown_forms.js';
import {newtownPane,faceTile,notices} from './newtown_faces.js';

const pale=paint('#e0e1d9'),steel=paint('#b4b9b9'),slate=paint('#8c9192');
const dark=paint('#454744'),yellow=paint('#cda85d'),painted=paint('#555967');

export function lysvenskayaEntry(c,f,base,labels,x){
  const b=c.b,y=c.at(...xz(f.point(x,0,.35)))-base+.951;
  const point=(s,h,d)=>f.point(x+s,y+h,d);
  const q={point};
  const patch=[[ -11,.04],[12,.04],[12,5.61],[4.91,8.15],[-5.47,8.15],[-11,6.26]].map(([u,v])=>xz(point(u,0,v)));
  pad(c,patch,'#8e8d86',.066);
  const bay=f.length/23;
  for(let i=-2;i<=2;i++){
    const u=i*bay;
    block(b,q,u-bay*.5+.028,u+bay*.5-.028,-1.54,2.76,.028,.099,slate);
    if(!i)continue;
    const a=u-.913,r=u+.913;
    plane(b,q,a-.077,r+.077,1.179,2.235,.115,pale);
    newtownPane(c.panes,q,a,r,1.25,2.164,.131,7*i,'hall');
    block(b,q,u-.035,u+.035,1.25,2.17,.12,.167,pale);
  }
  for(let i=-2.5;i<=2.5;i++){
    const u=i*bay;
    const h=i===2.5||i===-2.5?.035:2.72;
    block(b,q,u-.264,u+.264,h,9.609,.094,.245,paint('#ad997c'));
    surface(c.brick,q,u-.269,u+.269,h,9.618,.256,'#b8a687');
  }
  // Cable brackets and steel tracks over the door, within the soffit.
  for(const s of [-1,1]){
    const u=3.42*s;
    block(b,q,u-.443,u+.443,3.128,3.219,.903,1.144,pale);
  }
  block(b,q,-.88,.88,-.08,2.357,.069,.146,pale);
  block(b,q,-.79,.79,.001,2.285,.128,.181,paint('#4b413b'));
  block(b,q,-.344,-.298,.02,2.286,.166,.211,dark);
  faceTile(c.panes,q,.345,.706,1.358,1.729,.195,notices);
  beam(b,point(.154,.836,.252),point(.154,1.325,.252),.029,.046,dark);
  for(const h of [.87,1.29])beam(b,point(.154,h,.184),point(.154,h,.253),.03,.031,dark);
  const D=1.97,w=4.138,step=.332;
  block(b,q,-w,w,-1.52,0,.019,D,dark);
  const rise=(y-(c.at(...xz(point(0,0,D+5*step)))-base+.095))/5;
  for(let i=0;i<5;i++){
    const h=-rise*i,d=D+i*step;
    block(b,q,-w,w,-1.56,h,d,d+step,paint('#626363'));
    block(b,q,-w+.064,w-.064,h-.067,h+.003,d+step-.029,d+step+.008,yellow);
  }
  c.collision.flight?.(f,x-w,x+w,D+step,step,y,rise,5);
  for(const u of [-4.025,-1.31,1.31,4.025]){
    function rail(t,h){return point(u,h-rise*Math.max(0,t/step),D+t);}
    for(const t of [-.79,.054,.833,1.627])
      beam(b,rail(t,-.03),rail(t,.958),.042,.042,steel);
    for(const h of [.254,.682,.953]){
      beam(b,rail(-.84,h),rail(0,h),.039,.042,steel);
      beam(b,rail(0,h),rail(1.71,h),.039,.042,steel);
    }
    beam(b,rail(1.71,.684),rail(1.71,.959),.041,.042,steel);
  }
  // Side ramp follows the existing approach and terminates within the yard.
  const drop=y-(c.at(...xz(point(11.49,0,1.07)))-base+.083);
  const ramp=(s,v,h)=>point(w+s,h-drop*s/(11.49-w),v);
  const end=11.49-w;
  b.quad(ramp(0,.29,0),ramp(0,1.43,0),ramp(end,1.43,0),ramp(end,.29,0),slate);
  const approach={point:(u,h,d)=>point(w+d,h,-u)};
  c.collision.flight?.(approach,-1.43,-.29,end/30,end/30,0,drop/29,30);
  for(const v of [.29,1.43]){
    b.quad(ramp(0,v,-1.07),ramp(0,v,.001),ramp(end,v,.001),ramp(end,v,-.42),slate);
    for(let j=0;j<=6;j++)beam(b,ramp(end*j/6,v,0),ramp(end*j/6,v,.928),.036,.042,steel);
    for(const h of [.28,.675,.911])beam(b,ramp(0,v,h),ramp(end,v,h),.041,.045,steel);
  }
  for(const side of [-1,1]){
    const u=4.78*side;
    block(b,q,u-.117,u+.117,-1.198,3.353,1.792,2.069,slate);
    const [px,,pz]=point(u,0,3.066),H=c.at(px,pz)+.068;
    shell(b,px,pz,H,H+.325,.24,.303,paint('#c9c3b6'),12);
    disc(b,px,pz,H+.329,.298,paint('#594639'),12);
    for(let j=0;j<6;j++){
      const z=pz+.143*Math.sin(j*1.047),x=px+.143*Math.cos(j*1.047);
      shell(b,x,z,H+.321,H+.493,.125,.02,paint('#516934'),6);
    }
  }
  block(b,q,-5.95,5.95,3.22,3.714,.012,2.98,painted);
  for(let j=0;j<5;j++)block(b,q,-5.99,5.99,3.25+j*.098,3.327+j*.098,2.963,3.02,steel);
  labels.print(q,'school13',-1.714,1.714,3.274,3.66,3.061);
  const pole=(u,h)=>point(2.787+u,3.716+h,2.59);
  beam(b,pole(0,0),pole(0,1.58),.035,.036,steel);
  for(let j=0;j<3;j++){
    const edge=(i,k)=>pole(-i*.205,.865+.205*k-.062*Math.sin(.987*i));
    for(let i=0;i<5;i++)
      b.quad(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),paint(['#ab3543','#355991','#f8f5ef'][j]));
  }
}
