import { block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { mix, paint, tone, trim, shadow } from './newtown_forms.js';
import { church } from './skalny_center_plan.js';
import { bed, bench, context, pane, padShape } from './skalny_center_finish.js';

const ochre=paint('#ddbc51'),teal=paint('#427560'),wood=paint('#765e48'),iron=paint('#383d35');

function fence(c,A,B,h,yellow=false) {
  const len=Math.hypot(B[0]-A[0],B[1]-A[1]),count=Math.ceil(len/2.46),col=yellow?ochre:paint('#7b7765');
  for(let i=0;i<=count;i++){
    const [u,v]=mix(A,B,i/count);
    beam(c.b,c.g(u,v,-.168),c.g(u,v,h+.08),yellow?.082:.117,yellow?.078:.123,tone(col,.79));
    if(i===0)continue;
    const a=mix(A,B,(i-1)/count),z=[u,v];
    for(const t of [.29,h-.242])beam(c.b,c.g(...a,t),c.g(...z,t),.046,.071,tone(col,.72));
    c.detail(n=>{
      const total=yellow?18:14;
      for(let j=0;j<total;j++){
        const [x,w]=mix(a,z,(j+.5)/total),k=i*total+j;
        const at=c.g(x,w,.104),top=c.g(x,w,h+(yellow?0:.112*Math.sin(k*2.71)));
        const p=mix(at,top,.92),lean=yellow?0:.063*Math.sin(8.91*k);
        const width=yellow?.048:.093;
        const d=(B[0]-A[0])/len,r=(B[1]-A[1])/len;
        const shift=(q,t)=>[q[0]+(lean+t)*d,q[1],q[2]+(lean+t)*r];
        const fill=tone(col,.83+.152*Math.cos(k*4.32));
        n.quad([at[0]-width*d*.5,at[1],at[2]-width*r*.5],[at[0]+width*d*.5,at[1],at[2]+width*r*.5],
          shift(p,width*.5),shift(p,-width*.5),fill);
        n.face(shift(p,-width*.5),shift(p,width*.5),shift(top,0),fill);
        if(yellow)beam(n,shift(p,0),shift(top,0),.021,.024,teal);
      }
    });
  }
}
function tower(c) {
  const [x,z]=church.p(3,5.65),y=c.Y;
  const p=(i,t,r)=>[x+Math.cos(i*Math.PI/4)*r,y+t,z+Math.sin(i*Math.PI/4)*r];
  for(let j=0;j<8;j++){
    const a=p(j,7.6,1.614),b=p(j+1,7.6,1.614);
    for(let k=0;k<8;k++){
      const q=mix(a,b,(k+.45)/8);
      beam(c.b,q,[q[0],q[1]+.748,q[2]],.038,.044,wood);
    }
    beam(c.b,p(j,8.324,1.61),p(j+1,8.324,1.61),.108,.092,tone(wood,.71));
    beam(c.b,p(j,9.54,1.65),p(j+1,9.178,1.639),.104,.093,wood);
    beam(c.b,p(j,12.035,.27),p(j,9.675,2.117),.055,.067,teal);
    for(const h of [5.39,5.76,6.133,6.529,6.916,7.232])
      beam(c.b,p(j,h,1.762),p(j+1,h,1.762),.06,.131,paint('#554635'));
  }
  for(const [dx,r,t] of [[-.648,.285,8.635],[.376,.438,8.455]]) {
    shell(c.b,x+dx,z,y+t,y+t+.175,r,r*.68,iron,10);
    shell(c.b,x+dx,z,y+t+.175,y+9.212,r*.68,r*.54,paint('#817552'),10);
    beam(c.b,[x+dx,y+9.16,z],[x+dx,y+9.514,z],.053,.055,iron);
  }
}
function churchWindows(c) {
  const f=c.frame;
  const list=[
    [f(5,0,21.2,0),4.35],[f(21.2,11.3,5,11.3),4.35],
    [f(0,1.7,5.8,1.7),3.65],[f(5.8,9.6,0,9.6),3.65],
    [f(20.8,1.28,25,1.28),3.45],[f(25,1.28,25,10.02),3.45],[f(25,10.02,20.8,10.02),3.45],
  ];
  for(const [index,[wall,h]] of list.entries()){
    for(const x of wall.length>12?[.33,.8]:[.54]) {
      const u=x*wall.length;
      pane(c,wall,u,1.237,.89,1.27,2,index+22,'room','#cbbea0',.173,.704);
      block(c.b,wall,u-.623,u+.623,2.556,2.676,.129,.317,paint('#6a5644'));
      for(const i of [-1,1])block(c.b,wall,u+i*.522-.044,u+i*.522+.044,1.15,2.606,.124,.24,wood);
    }
    c.detail(n=>{
      for(let y=.48;y<h-.11;y+=.25)for(const u of [.067,wall.length-.067]){
        const p=(a,r)=>wall.point(u+Math.sin(a)*r,y+Math.cos(a)*r,.191);
        for(let j=0;j<7;j++)n.face(p(0,0),p(j*Math.PI*2/7,.12),p((j+1)*Math.PI*2/7,.12),trim);
      }
    });
  }
  // Западное крыльцо под колокольней.
  const west=f(0,9.6,0,1.7),s=west.length/2;
  block(c.b,west,s-.645,s+.645,.068,2.324,.013,.187,wood);
  plane(c.b,west,s-.489,s+.489,.08,2.163,.197,shadow);
  for(const y of [.234,1.232])for(const x of [s-.44,s+.036])
    block(c.b,west,x,x+.398,y,y+.755,.183,.222,paint('#705541'));
  block(c.b,west,s-.773,s+.773,-.268,.147,.015,.883,paint('#91887a'));
  block(c.b,west,s-.981,s+.981,2.587,2.724,.01,1.291,teal);
  for(const x of [s-.822,s+.822])beam(c.b,west.point(x,0,1.066),west.point(x,2.617,1.066),.114,.131,wood);
}
export function tatiana(spec,ctx) {
  ctx.church(ctx.batch,ctx.details,ctx.at,ctx.polygon,spec);
  const c=context(ctx,church,Math.max(...spec.corners.map(v=>ctx.at(...v)))+.07);
  roofFinish(c);
  churchWindows(c);
  tower(c);
  // Первый пролёт к дороге — жёлтая решётка, далее старый штакетник.
  // Калитка и подход вынесены с проезжей части Ленина к северной стене.
  for(const [a,b] of [[-11.3,-4.87],[-1.876,14.81]])fence(c,[27.13,a],[27.13,b],1.179,true);
  fence(c,[27.13,14.81],[11.16,14.81],1.166,true);
  fence(c,[11.16,14.81],[-5.91,14.81],1.367);
  fence(c,[-5.91,14.81],[-5.91,-11.3],1.392);
  fence(c,[-5.91,-11.3],[27.13,-11.3],1.38);
  const f=c.frame(27.13,-4.87,27.13,-1.876);
  for(const u of [-.024,3.028]){
    block(c.b,f,u-.068,u+.068,-.675,1.205,-.09,.086,teal);
    block(c.b,f,u-.083,u+.083,1.194,1.284,-.105,.11,ochre);
  }
  c.pad(-2.91,26.23,-4.351,-2.477,'#a09782',.047,1.47);
  c.pad(-2.93,-1.04,-2.49,6.54,'#a09782',.049,1.39);
  c.pad(-1.062,.162,4.748,6.564,'#958e80',.044,1.32);
  padShape(c,[[26.19,-4.62],[29.44,-4.87],[29.39,-1.886],[26.19,-2.19]],'#a8a097',.062,1.1);
  for(let j=0;j<8;++j){
    const u=27.308+j*.199;
    const p=c.g(u,-4.51,.083),q=c.g(u,-2.2,.083);
    beam(c.b,p,q,.184,.069,tone(wood,.834+.132*Math.cos(j)));
  }
  bench(c,13.66,-4.849,2.16);
  bed(c,17.31,-1.044,3.922,.851,'#9c9083',['#e5b85a','#be7651','#f6d591']);
  bed(c,9.914,-1.044,3.293,.852,'#9c9083',['#b2594d','#e1b65e','#ae5940']);
}

function roofFinish(c){
  const over=.31/Math.hypot(8.1,5.65),a=5-8.1*over,b=21.2+8.1*over;
  const dark=paint('#1d5a43'),rib=paint('#4a956c');
  for(const side of [-1,1]){
    const pt=(u,t,h=0)=>c.xyz(u,5.65+side*5.65*(1+over)*(1-t),4.35+3.38*t+h);
    beam(c.b,pt(a,0),pt(b,0),.127,.146,dark);
    for(const u of [a,b])beam(c.b,pt(u,0),pt(u,1),.109,.119,trim);
    c.detail(n=>{
      for(let u=a+.112;u<b-.1;u+=.308)n.quad(pt(u,0,.017),pt(u+.024,0,.017),pt(u+.024,1,.017),pt(u,1,.017),rib);
      for(let t=.051;t<1;t+=.048)n.quad(pt(a,t,.021),pt(b,t,.021),pt(b,t+.006,.021),pt(a,t+.006,.021),dark);
    });
  }
  for(const [u,w]of [[.096,5.8],[21.2,25]]){
    const near=u>20,v=near?1.28:1.7,h=near?3.45:3.65;
    for(const d of [v-.23,11.3-v+.23])beam(c.b,c.xyz(u-.11,d,h-.04),c.xyz(w+.11,d,h-.04),.126,.117,dark);
    if(near)for(const d of [v-.23,11.3-v+.23]) {
      beam(c.b,c.xyz(25.106,d,3.46),c.xyz(23.008,5.65,5.58),.077,.079,rib);
    }
  }
}
