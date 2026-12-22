// Сарай во дворе Попова, 26. С переулка хорошо видны оба торца и длинная
// стена (июль 2013). Низкую дворовую часть продолжаем по контуру крыши.
import { beam } from './plant.js';
import { block, plane, wallFrame } from './architecture.js';
import { frames, levels, pad, paint, shadow, tone, xz } from './newtown_forms.js';

const boards=['#625344','#776656','#483e37','#716357','#634e3e','#554b42'].map(paint);
const stones=['#524f4c','#494749','#5f5a57','#625f5c','#595553','#4e4b47'].map(paint);

// The short red brick inserts and the patched hatch break up the grey blockwork.
function blocks(c,f,a,b,top,repairs){
  plane(c.stone,f,a,b,-.69,top,0,paint('#736d64'));
  c.detail(n=>{
    const course=.207;
    for(let r=0;r<16;r++){
      const y=top-(r+1)*course;
      const id=r*13;
      let i=0;
      for(let l=a-(r%2)*.205;l<b;l+=.415){
        const x=Math.max(l+.007,a),z=Math.min(l+.403,b);
        if(z-x>.032)plane(n,f,x,z,y+.008,y+course-.006,.017,stones[(id+i*5+Math.floor(i*r*.31))%6]);
        i++;
      }
    }
    for(const [u,r] of repairs){
      const low=top-(r+1)*course;
      plane(n,f,u,u+.087,low+.012,low+course-.01,.028,paint('#9c5439'));
    }
  });
}
function planks(c,f,l,r,low,start,end=start){
  const count=Math.ceil((r-l)/.186);
  const top=i=>start+(end-start)*i/count;
  const x=i=>l+(r-l)*i/count;
  const p=(i,y,d)=>f.point(x(i),y,d);
  c.b.quad(p(0,low,0),p(count,low,0),p(count,end,0),p(0,start,0),shadow);
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const d=.022+.004*(i%3),a=x(i)+.006,b=x(i+1)-.005;
      n.quad(f.point(a,low,d),f.point(b,low,d),f.point(b,top(i+1),d),f.point(a,top(i),d),boards[(i*7+Math.floor(i*.6))%6]);
    }
  });
}

// Patched corrugated sheets. The main pitch falls towards the lane. An
// independent, lower lean-to slopes the other way into the courtyard.
function roof(c,f,l,r,a,b,y0,y1,colors){
  const point=(u,d,h=0)=>f.point(u,y0+(y1-y0)*(d-a)/(b-a)+h,-d);
  const width=(r-l)/colors.length;
  for(let i=0;i<colors.length;i++){
    const u=l+i*width,v=u+width,col=paint(colors[i]);
    c.b.quad(point(u,a),point(v,a),point(v,b),point(u,b),col);
    c.detail(n=>{
      for(let j=u+.052;j<v;j+=.145){
        n.quad(point(j-.026,a),point(j+.036,a,.028),point(j+.036,b,.028),point(j-.026,b),tone(col,1.14));
        n.quad(point(j+.036,a,.028),point(j+.074,a),point(j+.074,b),point(j+.036,b,.028),tone(col,.74));
      }
      for(let d=a+1.27;d<b;d+=1.27){
        n.quad(point(u,d-.021,.032),point(v,d-.021,.032),point(v,d+.014,.032),point(u,d+.014,.032),tone(col,.58));
      }
    });
  }
  for(const d of [a,b])beam(c.b,point(l,d,-.068),point(r,d,-.068),.113,.133,boards[2]);
  for(const u of [l+.077,r-.077])beam(c.b,point(u,a,-.075),point(u,b,-.075),.108,.143,boards[3]);
}

function lumber(c,f){
  const w=f.length,plank=(u,d,y)=>f.point(u,y,d);
  const front=[w-2.85,w-.12];
  const [a,b]=front;
  for(const u of front)beam(c.b,plank(u,1.95,-.26),plank(u,1.95,1.86),.112,.12,boards[2]);
  c.b.quad(plank(a-.18,-.02,2.44),plank(b+.21,-.02,2.44),plank(b+.21,2.13,1.77),plank(a-.18,2.13,1.77),paint('#503e35'));
  beam(c.b,plank(a-.17,2.08,1.72),plank(b+.19,2.08,1.72),.12,.15,boards[5]);
  block(c.b,f,a+.07,b-.07,-.61,1.02,.02,1.68,boards[2]);
  c.detail(n=>{
    for(let i=0;i<15;i++){
      const end=1.71+(i*7%9)*.038,y=.11+i*.085;
      block(n,f,a+.04+i%4*.059,b-.21+.072*(i%5),y,y+.059,.13,end,boards[(i*5)%6]);
    }
    beam(n,plank(a+.27,.02,2.57),plank(a+1.61,2.41,1.81),.175,.066,boards[3]);
    beam(n,plank(a+1.45,.22,2.46),plank(a+1.03,2.56,1.69),.145,.056,boards[1]);
    for(let i=0;i<6;i++){
      const u=a+.12+i*.23;
      beam(n,plank(u,.24,2.405),plank(u+.13*(i-2),2.32,1.78),.186,.051,boards[(i+1)%6]);
    }
  });
  c.collision.insert([[[a,0],[b,0],[b,2],[a,2]].map(([u,d])=>xz(plank(u,d,0)))]);
}

function pickets(c,f){
  const start=xz(f.point(2.68,0,4.48)),end=xz(f.point(7.65,0,4.68));
  const fence=wallFrame(start,end,0);
  const pt=(u,h,s=0)=>{
    const [x,,z]=fence.point(u,0,s);
    return [x,c.at(x,z)+h,z];
  };
  const len=fence.length;
  for(const u of [0,2.7,len])beam(c.b,pt(u,-.12),pt(u+.074,1.15,-.075),.092,.09,boards[2]);
  for(const y of [.26,.72])beam(c.b,pt(0,y),pt(len,y),.071,.082,boards[5]);
  for(let i=0;i<29;i++){
    if(i===4||i===23)continue;
    const u=i*len/29;
    beam(c.b,pt(u,.034,.063),pt(u+Math.sin(i*.63)*.083, .95+Math.cos(i*2.13)*.068, .068-.083*Math.sin(i*.51)),.123,.041,boards[(i*5)%6]);
  }
  c.collision.insert([[[0,-.075],[len,-.075],[len,.075],[0,.075]].map(([u,d])=>xz(fence.point(u,0,d)))]);
}

function undergrowth(c,lane,south){
  c.detail(b=>{
    const colors=['#536b38','#637b3b','#777b42','#44582f','#839253'].map(paint);
    for(const [f,n] of [[lane,72],[south,19]]){
      for(let i=0;i<n;i++){
        const u=(i+.3)*f.length/n;
        if(f===lane&&u>8.18&&u<9.56)continue;
        const d=.24+.47*(.5+.5*Math.sin(i*1.29));
        const [x,,z]=f.point(u,0,d),y=c.at(x,z)-.014;
        const h=.49+.21*Math.sin(i*4.36)+.164*Math.cos(i*.36);
        for(let j=0;j<4;j++){
          const phi=i*2.45+j*1.57,dx=Math.cos(phi),dz=Math.sin(phi);
          b.face([x-.096*dz,y,z+.096*dx],[x+.096*dz,y,z-.096*dx],
            [x+.247*dx,y+h*(1-j*.15),z+.247*dz],colors[(i*3+j)%5]);
        }
      }
    }
  });
}

export function popovaShed(c,ring){
  const y=levels(c.at,ring).hi-.087;
  const [lane,south,back,north]=frames(ring,y);
  const w=south.length,L=lane.length,main=3.97,eave=2.44,high=3.76;
  planks(c,lane,0,1.85,-.52,eave);
  blocks(c,lane,1.85,7.71,eave,[[2.35,1],[2.63,5],[3.69,8],[4.03,7],[4.55,6],[5,5],[5.4,4],[6.82,7],[7.32,6]]);
  blocks(c,lane,10.04,L,eave,[[10.26,3],[10.72,1],[12.19,6],[14.84,3],[15.28,5],[16.89,3],[16.93,4]]);
  blocks(c,south,0,main,eave,[[.23,4],[.29,5],[.39,6],[.21,1],[1.69,6]]);
  planks(c,south,0,main,eave,eave,high);
  planks(c,south,main,w,-.67,2.41,1.78);
  planks(c,north,0,w-main,-.67,1.78,2.41);
  planks(c,north,w-main,w,-.52,high,eave);
  planks(c,back,0,back.length,-.67,1.8);
  const upper=wallFrame(xz(north.point(w-main,0)),xz(south.point(main,0)),y);
  planks(c,upper,0,upper.length,2.28,high);
  for(const u of [1.27,5.12,9.41,13.91]) {
    plane(c.b,back,u,u+1.02,-.29,1.59,.055,boards[2]);
    for(const h of [.17,1.21])plane(c.b,back,u,u+1.02,h,h+.067,.077,boards[4]);
  }
  // Dark brown corrugated insert in the lane elevation.
  const steel=paint('#543e35');
  block(c.b,lane,7.705,10.045,-.28,eave,-.12,.027,steel);
  c.detail(n=>{
    for(let u=7.735;u<10.03;u+=.116)plane(n,lane,u,u+.029,-.12,eave,.049,paint('#6e5548'));
    block(n,lane,3.03,3.57,.82,1.15,.025,.084,boards[2]);
    plane(n,lane,3.105,3.49,.893,1.073,.099,shadow);
    plane(n,lane,3.139,3.435,.912,1.039,.113,paint('#8c5136'));
    for(const u of [1.81,7.73,10.03,L-.052])beam(n,lane.point(u,.03,.064),lane.point(u,eave,.064),.064,.057,boards[2]);
  });
  roof(c,lane,-.36,L+.36,-.46,main+.31,2.341,3.921,['#8a5f4e','#855e4e','#716964','#756d5f','#8b877a','#766f65','#755948','#8b7667','#97948e','#827e74','#7d786b','#736d64','#807c71','#766c60']);
  roof(c,lane,-.15,L+.125,main-.07,w+.24,2.506,1.768,['#5c554d','#6c6155','#60564f','#635850','#594e44']);
  lumber(c,north);
  pickets(c,south);
  undergrowth(c,lane,south);
  pad(c,[[-1.48,2.23],[-1.46,3.91],[.89,3.48],[2.3,3.2],[6.75,2.9],[6.67,1.78],[2.15,2.01]].map(([u,d])=>xz(south.point(u,0,d))),'#a4977b');
}
