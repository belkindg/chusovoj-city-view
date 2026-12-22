// Антабары, линия Чусовская — Няр. План путей и контуры OSM.
// Размеры проёмов и цвета по фотографии от 10.08.2009
// https://railwayz.info/photolines/photo/117667
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drapePolygon} from './works.js';
import {sphere} from './plant_square.js';
import {lettering} from './old_materials.js';
import {faceAt,col,wallBase,skin,window} from './ne_pol_houses.js';
import {ribbon,trace} from './ne_pol_ground.js';
import plan from './nw_plan.json';

const zinc=col('#aaa99e'),iron=col('#475052'),snow=col('#ece9d8'),blue=col('#124782');
const groundPoint=([x,,z])=>[x,z];

function dispatch(c,p) {
  const Y=c.at(...p[4]),b=c.b,d=c.detail,v=c.fine,wall=col('#b2eae0'),plinth=col('#9c9890');
  const f=faceAt(p,4,Y),L=f.length,W=6.32,H=3.89;
  const P=(s,y,n)=>f.point(L-s,y,n);
  const box=(batch,s,t,y,h,r,q,color)=>block(batch,f,L-t,L-s,y,h,r,q,color);
  const q=[P(0,0,0),P(0,0,-W),P(L,0,-W),P(L,0,0)].map(groundPoint);
  const end=faceAt(q,0,Y);
  for(let i=0;i<4;i++){
    const a=faceAt(q,i,Y);
    wallBase(c,a,-.78,H,.45,c.brick,wall,plinth,2.5);
    block(d,a,-.08,a.length+.08,H-.14,H-.09,0,.089,col('#98c9bd'));
    block(d,a,-.12,a.length+.12,H-.095,H-.012,0,.13,col('#b1e9d2'));
    block(d,a,-.04,a.length+.04,.38,.46,0,.06,zinc);
  }
  // Two tall casements face the line, with an opening fanlight above each.
  for(const s of [2.77,7.61]){
    const u=L-s;
    window(c,f,u,1.39,1.35,1.90,94+Math.round(s),{trim:'#d4d9c9',kind:'hall',sashes:2});
    block(v,f,u-.68,u+.68,2.88,2.936,.08,.16,snow);
    for(const a of [-.645,0,.645])block(v,f,u+a-.021,u+a+.021,2.92,3.29,.09,.14,snow);
    block(d,f,u-.79,u+.79,1.288,1.38,.016,.245,snow);
    if(s<4)for(let i=-1;i<=1;i++){
      const x=u+i*.31;
      block(v,f,x-.102,x+.102,1.39,1.51,.1,.256,col('#5a5045'));
      for(let j=0;j<3;j++){
        const t=x+(j-1)*.056,h=1.65+((i+j+2)%3)*.045;
        beam(v,f.point(x,1.51,.18),f.point(t,h,.19),.032,.032,col('#508136'));
        block(v,f,t-.036,t+.036,h-.022,h+.03,.14,.22,col(i===1?'#db4581':'#bb6aac'));
      }
    }
  }
  for(const s of [2.1,5.1,8.1])window(c,faceAt(q,1,Y),s,1.47,1.05,1.68,111+s|0);
  const mid=L*.50;
  block(d,f,mid-.93,mid+.93,2.95,3.56,.04,.09,snow);
  block(d,f,mid-.935,mid+.935,2.92,3.12,.09,.103,blue);
  lettering(c.letters,f,'АНТАБАРЫ',mid,3.34,.112,1.66,.308,'#123c86');
  lettering(c.letters,f,'СВЕРДЛ. Ж.Д.',mid,3.02,.128,1.51,.118);
  const wood=col('#9b634d'),roof=col('#b8b5a7'),ridge=H+2.04;
  for(const s of [0,L]){
    b.face(P(s,H,.05),P(s,H,-W-.05),P(s,ridge,-W/2),wood);
    const r=s?L+.006:-.006;
    for(let a=.09;a<W;a+=.142){
      const h=H+(ridge-H)*Math.min(a,W-a)*2/W;
      if(h>H+.04)beam(v,P(r,H,-a),P(r,h,-a),.012,.014,col('#76503e'));
    }
    beam(d,P(s,H,-W-.38),P(s,H,.38),.13,.135,wood);
  }
  for(const edge of [.41,-W-.41]){
    const point=(s,t)=>P(s,H-.078+(ridge-H+.078)*t,edge-(W/2+edge)*t);
    c.slate.quad(point(-.44,0),point(L+.44,0),point(L+.44,1),point(-.44,1),roof,
      [[0,0],[4.54,0],[4.54,1.7],[0,1.7]]);
    beam(b,point(-.47,0),point(L+.47,0),.138,.162,wood);
    for(const s of [-.44,L+.44])beam(d,point(s,0),point(s,1),.068,.09,zinc);
    for(const t of [.4,.78])beam(v,point(-.44,t),point(L+.44,t),.028,.039,zinc);
  }
  beam(d,P(-.52,ridge,-W/2),P(L+.53,ridge,-W/2),.121,.11,col('#998472'));
  beam(d,P(.84,ridge-.2,-W/2),P(.84,ridge+4.4,-W/2),.071,.071,col('#6888a3'));
  const vestibule=col('#c2deb8');
  block(b,end,3.23,6.13,-.34,.42,0,1.95,plinth);
  block(b,end,3.23,6.13,.42,2.62,0,1.95,vestibule);
  skin(c.boards,end,3.23,6.13,.42,2.68,1.962,vestibule);
  for(const r of [3.23,6.13])b.face(end.point(r,2.61,0),end.point(r,3.25,0),end.point(r,2.62,1.95),vestibule);
  const cover=end.point;
  c.slate.quad(cover(3.04,3.25,-.07),cover(6.29,3.25,-.07),cover(6.29,2.6,2.17),cover(3.04,2.6,2.17),roof,
    [[0,0],[1.3,0],[1.3,.8],[0,.8]]);
  block(d,end,3.17,3.227,.39,2.49,.18,1.55,col('#184556'));
  // The blue door opens towards the timber deck. Include both faces and its metal handle.
  const leaf=wallFrame(groundPoint(cover(3.21,0,.24)),groundPoint(cover(2.09,0,.11)),Y);
  block(d,leaf,0,leaf.length,.42,2.47,-.033,.036,col('#078fcc'));
  for(const t of [-.084,.083])block(v,leaf,.93,1.006,1.36,1.51,Math.min(0,t),Math.max(0,t),iron);
  for(const s of [.11,1.61])block(d,end,3.15,3.23,.39,2.53,s,s+.064,col('#0d75a8'));
  block(d,end,3.15,3.22,2.475,2.538,.10,1.68,col('#0d75a8'));
  block(d,end,4.18,4.63,1.66,2.26,1.96,1.99,snow);
  for(let k=0;k<8;k++)block(v,end,4.219,4.593,1.77+.052*k,1.782+.052*k,1.986,1.999,zinc);
  block(b,end,.06,3.31,-.53,.414,.02,1.9,col('#946d4c'));
  for(let t=.16;t<3.2;t+=.181)block(v,end,t,t+.168,.402,.435,.06,1.91,col('#b39570'));
  for(let j=0;j<3;j++){
    const a=-.02-.316*j;
    block(d,end,a-.323,a+.018,-.32,.32-.13*j,.09,1.65,plinth);
  }
  const seat=col('#a9cf7d');
  for(let i=0;i<4;i++)block(d,end,3.81,5.94,.5+i*.14,.611+i*.14,1.969,2.04,seat);
  for(const i of [3.91,5.83])block(d,end,i-.064,i+.064,-.32,.52,2.02,2.42,iron);
  block(d,end,3.78,5.97,.414,.50,2,2.48,seat);
  // Old corrugated vestibule cap and a lilac at the end of the bench.
  for(const k of [3.04,6.29])beam(v,cover(k,3.23,0),cover(k,2.57,2.17),.092,.08,zinc);
  for(let i=0;i<28;i++){
    const k=3.08+i*.117;
    beam(v,cover(k,3.26,-.055),cover(k,2.617,2.17),.034,.034,snow);
  }
  for(let t=.15;t<2.64;t+=.142)
    sphere(v,...cover(3.34+.135*Math.sin(4*t),t,2.034),.127+.048*Math.sin(t*3),col('#66874b'),5);
  for(const [start,count,width] of [[.42,15,.47],[3.87,10,.31],[7.83,24,.52],[10.1,11,.25]]){
    const ix=start+count*.104;
    for(let i=0;i<count;i++){
      const m=start+i*.104,r=.165+.161*Math.abs(Math.sin(i*.914)),y=.43-r*.3-.16*((m-ix*.95)/3)**2;
      const t=f.point(m,y,.71+width*Math.sin(i*2.42));
      sphere(v,...t,r,col(i%2?'#67833a':'#799444'),5);
      if(i%3)for(let k=0;k<4;k++)sphere(v,t[0]+.113*Math.cos(1.6*k),
        t[1]+r*.81,t[2]+.105*Math.sin(1.6*k),.061,start===.42?snow:col('#d68388'),4);
    }
  }
  for(let t=.13;t<1.98;t+=.174)block(v,end,t,t+.156,.419,.446,.11,1.86,col('#aa9278'));
  c.collision.insert([q]);
  c.collision.insert([[cover(3.2,0,0),cover(3.2,0,2.01),cover(6.13,0,2.01),cover(6.13,0,0)].map(groundPoint)]);
}

function utility(c,p,i) {
  const Y=c.at(...p[0]),H=i===1?2.68:2.18;
  const id=p.length===4?3:7,paint=col(i===1?'#97b6b7':'#9a9384');
  for(let j=0;j<p.length;j++){
    const a=faceAt(p,j,Y);
    skin(c.boards,a,0,a.length,-1,H,0,paint);
    if(j===id){
      const u=a.length*.33;
      block(c.detail,a,u-.47,u+.47,.045,2.09,0,.04,col('#4e6568'));
      if(a.length>4)window(c,a,a.length*.73,.978,.94,.89,i+6);
    }
    block(c.detail,a,-.11,a.length+.11,H-.09,H+.13,-.15,.18,iron);
  }
  c.polygon(c.b,[p],Y+H+.09,zinc);
  c.collision.insert([p]);
}

export function waiting(c,p,name='') {
  const f=faceAt(p,3,Math.max(...p.map(a=>c.at(...a)))+.09),L=f.length,
    D=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);
  const edge=col('#27739c'),pale=col('#c6d7d8'),b=c.b,d=c.detail;
  block(b,f,-.15,L+.15,-.78,0,-D-.15,.31,zinc);
  block(b,f,0,L,0,2.38,-D,-D+.06,pale);
  for(const u of [0,L-.088])block(d,f,u,u+.088,0,2.41,-D,-.2,pale);
  for(const u of [0,L])for(const r of [-D,-.06])block(d,f,u-.04,u+.04,0,2.46,r-.047,r+.047,edge);
  block(b,f,-.21,L+.21,2.39,2.51,-D-.19,.36,edge);
  block(d,f,-.18,L+.18,2.24,2.437,.29,.36,edge);
  for(let i=.12;i<L;i+=.18)block(c.fine,f,i,i+.012,.07,2.33,-D+.062,-D+.075,col('#a8c5c6'));
  for(const s of [.4,L-.4])block(d,f,s-.06,s+.06,.03,.51,-D+.19,-D+.62,iron);
  for(let i=0;i<3;i++)block(d,f,.29,L-.3,.47,.556,-D+.2+i*.16,-D+.338+i*.16,col('#996e4e'));
  if(name)lettering(c.letters,f,name,L*.5,2.37,.378,L*.72,.227);
  else {
    block(d,f,.61,1.2,.99,1.83,-D+.073,-D+.092,snow);
    for(let i=0;i<7;i++)plane(c.fine,f,.66,1.13,1.62-i*.071,1.636-i*.071,-D+.105,blue);
  }
  const a=f.point;
  c.collision.insert([[a(0,0,-D),a(L,0,-D),a(L,0,-D+.125),a(0,0,-D+.125)].map(groundPoint)]);
}


export function station(cell) {
  const {bld,platform,axis,stop,signals}=plan.rail;
  const c=cell(...bld[0][0]),steel=col('#635e58'),paint=col('#efd07a'),red=col('#b62120');
  dispatch(c,bld[0]);
  for(let i=1;i<bld.length;i++)if(i===2)waiting(c,bld[i]);else utility(c,bld[i],i);
  const [a,b,e,f]=platform;
  const [dx,dz]=axis,away=(p,u,v)=>[p[0]+dx*u+dz*v,p[1]+dz*u-dx*v];
  const on=(p,h)=>[p[0],10.359+h,p[1]];
  for(let i=0;i<30;i++){
    const u=i*.998;
    c.detail.quad(on(away(a,u,.86),.535),on(away(a,u+.943,.86),.535),
      on(away(a,u+.943,.973),.535),on(away(a,u,.973),.535),paint);
    beam(c.fine,on(away(a,u,.02),.527),on(away(a,u,3.34),.527),.017,.006,iron);
  }
  for(const u of [2,15,28]){
    const [x,z]=away(f,u,.34),b=cell(x,z).detail,y=c.at(x,z);
    const v=away([x,z],0,-1.43);
    beam(b,[x,y-.18,z],[x,y+5.23,z],.135,.135,iron);
    beam(b,[x,y+5.2,z],[v[0],y+5.45,v[1]],.081,.081,iron);
    beam(b,[v[0],y+5.44,v[1]],[v[0]-.48*dz,y+5.44,v[1]+.48*dx],.29,.137,snow);
  }
  // Register the same short treads for pedestrian motion as for the visible platform.
  // Wrap the southern flight around the end where the path turns towards the post.
  function steps(start,end,corner=false) {
    const frame=wallFrame(start,end,10.359);
    for(let j=0;j<3;j++){
      const run=(j+1)*.346,h=.365-.15*j;
      const right=frame.length+(corner?run:0);
      block(c.b,frame,0,right,-.41,h,0,run,zinc);
      c.collision.flight(frame,0,right,run,run,h,0,1);
    }
  }
  steps(away(f,1.08,0),away(f,5.6,0));
  steps(away(f,23.36,0),e,true);
  steps(e,b);
  const walkway=[away(f,25.6,1),[-3784.6,-6338],[-3782,-6331.94],[-3773.34,-6328.22],[-3769.3,-6328.25]];
  ribbon(c.loose,c.at,trace(walkway,1.15),[-.89,0,.89],.079,col('#b8ad90'));
  drapePolygon(c.loose,c.at,[[-3790,-6344.6],[-3782,-6345],[-3775,-6333],[-3782,-6331.5]],col('#ada58a'),.054,1.72);
  for(const [[x,z],[u,v]] of signals) {
    const c=cell(x,z),y=c.at(x,z);
    const f=wallFrame([x+v*.5,z-u*.5],[x-v*.5,z+u*.5],y);
    block(c.b,f,.432,.568,-.17,3.97,-.07,.07,zinc);
    block(c.detail,f,.266,.734,3.06,4.43,0,.145,col('#292d2c'));
    for(let j=0;j<3;j++){
      const y=3.35+j*.399;
      block(c.detail,f,.396,.604,y-.1,y+.1,.145,.194,j===1?red:iron);
      block(c.detail,f,.35,.65,y+.126,y+.147,.12,.321,iron);
    }
    block(c.fine,f,.355,.645,2.92,3.16,0,.12,snow);
  }
  const [[x,z],[u,v]]=stop;
  const s=wallFrame([x+v*1.31,z-u*1.31],[x-v*1.31,z+u*1.31],c.at(x,z));
  const t=cell(x,z);
  for(const q of [.51,2.11])beam(t.b,s.point(q,.16,1.37),s.point(q,1.26,0),.165,.192,steel);
  block(t.b,s,0,2.62,.95,1.36,-.14,.16,red);
  for(let i=0;i<3;i++)block(t.detail,s,.14+i, .45+i,.95,1.362,.16,.172,snow);
}

