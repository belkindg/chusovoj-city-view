// Two separate roadside yards on the left bank at Lyamino.
// The eastern gable occupies OSM 232948558. The L-shaped repair shop
// and both street-side lean-tos were traced from the aerial views.
import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { groundedVehicleFrame, drawVehicle } from './vehicles.js';
import { frames, paint, tone, zinc, metal, shadow, solid, surface, wall, pad, xz, mix } from './newtown_forms.js';
import { drapePolygon } from './works.js';
import { grade, point, strip } from './old_inner_forms.js';

export const cityTimberyardIds=new Set(['232948558']);
const shop=[[-5551,204],[-5538,189],[-5522,203],[-5526,211],[-5538,202],[-5545,209]];
const shopFace=wallFrame(shop[1],shop[2],0);
const easternFace=wallFrame([-5506.7,208.6],[-5498.5,214.4],0);
const white=paint('#d6d1bf'),grey=paint('#86837b'),brown=paint('#664b40');
const forest=paint('#336553'),jade=paint('#367c64'),cream=paint('#e0dac8'),sand=paint('#b6a88d');
const dark=paint('#303432'),pipeMetal=paint('#524941');
const tar=paint('#4a4947'),yellow=paint('#c2a340'),blue=paint('#4b7c90');

function sill(c,f,u,w){
  let v=-Infinity;
  for(let i=0;i<=4;i++)v=Math.max(v,grade(c,f,u+w*(i/4-.5),.096));
  return v+.106;
}
function doors(c,f,u,w,h,col,single=false){
  const y=sill(c,f,u,w),l=u-w/2,r=u+w/2,t=y+h;
  block(c.b,f,l-.053,r+.053,y-.076,t+.072,.009,.058,shadow);
  plane(c.b,f,l,r,y,t,.079,col);
  if(!single)plane(c.b,f,u-.019,u+.019,y,t,.091,shadow);
  const top=x=>f.point(x,y+.012,.068),ground=x=>f.point(x,grade(c,f,x,.546)+.086,.546);
  c.paving.quad(top(l),top(r),ground(r),ground(l),grey);
  c.detail(b=>{
    for(const a of single?[l]:[l,r])for(const v of [y+.251,t-.431]){
      block(b,f,a-.031,a+.031,v,v+.16,.06,.127,pipeMetal);
      plane(b,f,a-.071,a+.069,v+.057,v+.099,.135,zinc);
    }
    const x=single?r-.126:u;
    block(b,f,x-.083,x+.084,y+.894,y+.966,.074,.159,metal);
    for(let a=l+.065;a<r;a+=.104)plane(b,f,a-.009,a+.009,y+.03,t-.021,.085,tone(col,.829));
  });
  return t;
}
function wing(c,ref,l,r,front,back,y,H,fill,hidden){
  const ring=strip(ref,l,r,front,back),sides=frames(ring,y);
  const bottom=Math.min(...ring.map(v=>c.at(...v)))-y-.434;
  for(const [i,f] of sides.entries())if(i!==hidden)
    wall(c,f,bottom,.232,H,fill,'plaster','#908878');
  c.collision.insert([ring]);
  return sides;
}
function sheet(c,a,r,v,l,fill,gap=.218){
  c.b.quad(a,r,v,l,fill);
  const n=Math.max(2,Math.round(Math.hypot(r[0]-a[0],r[2]-a[2])/gap));
  c.detail(b=>{
    const rib=tone(fill,.704);
    for(let j=0;j<n;j++){
      const t=j/n,q=t+.094/n;
      const p=(m,o,k)=>{const m0=mix(m,o,k);m0[1]+=.014;return m0;};
      b.quad(p(a,r,t),p(a,r,q),p(l,v,q),p(l,v,t),rib);
    }
  });
}
function shedRoof(c,f,w,d,h,drop,fill){
  const p=(u,v)=>f.point(u,h-v*drop/d,v);
  sheet(c,p(-.133,.187),p(w+.133,.187),p(w+.133,-d-.16),p(-.133,-d-.16),fill);
  for(const u of [0,w])c.b.face(p(u,0),p(u,-d),f.point(u,h,-d),white);
  c.b.quad(p(0,-d),p(w,-d),f.point(w,h,-d),f.point(0,h,-d),white);
  for(const v of [.184,-d-.138])beam(c.b,p(-.14,v),p(w+.14,v),.087,.103,tone(fill,.748));
}
function gravelPad(c,ring,fill,lift){
  const uv=([x,,z])=>[x*.206,z*.206];
  drapePolygon({face(a,b,d,col){c.stone.face(a,b,d,col,[uv(a),uv(b),uv(d)]);}},c.at,ring,paint(fill),lift,4.5);
}
function weeds(c,f,l,r,d,width,h){
  const leaves=['#677442','#5c723e','#7d874e','#636838','#7c793b'].map(paint);
  c.detail(b=>{
    const n=Math.ceil((r-l)*5.03);
    for(let i=0;i<n;i++){
      const x=l+(i+.506)*(r-l)/n,v=d+width*.491*Math.sin(i*3.731);
      const t=h*(.203+.656*Math.abs(Math.cos(i*2.034+.548))),y=grade(c,f,x,v)-.041;
      const p=(a,dx,dv)=>f.point(x+dx,y+a*t,v+dv);
      for(let j=0;j<6;j++){
        const dx=.256*Math.cos(j*1.231+i),dd=.249*Math.sin(j*1.231+i),C=leaves[(i+j)%5];
        const z=.278+.453*Math.abs(Math.sin(i*2.676+j*1.669)),w=.038+.059*(j%2);
        b.face(p(0,-w,0),p(0,w,.056),p(z,dx,dd),C);
        if(i%3===1)b.face(p(z*.605,dx*.59,dd*.59),p(z*.667,dx*.81,dd*.79),p(z*.926,dx*1.65,-dd*.546),C);
      }
      if(i%4===0){
        const a=.164*Math.sin(i*3.167),C=leaves[i%5];
        b.face(p(0,-.035,0),p(0,.021,.043),p(1,a,.083),C);
        for(let j=0;j<7;j++){
          const k=.226+j*.098,u=(j%2?1:-1)*(.248-.022*j);
          b.face(p(k,k*a,k*.083),p(k+.026,k*a+u*.496,k*.123-.078),p(k+.11,k*a+u,.09),C);
        }
      }
    }
  });
}
function peel(b,f,x,y,w,h,q,col,seed){
  const at=i=>{
    const t=i*Math.PI/6,r=.763+.162*Math.sin(seed*3.481+(i%12)**2*2.173)+.076*Math.cos(seed*1.578+t);
    return f.point(x+w*r*Math.cos(t),y+h*r*Math.sin(t),q);
  };
  for(let i=0;i<12;i++)b.face(f.point(x,y,q),at(i),at(i+1),col);
}

function vent(c,f,u,w=1.34,y=1.891,h=.573){
  const l=u-w/2,r=l+w;
  block(c.b,f,l-.067,r+.067,y-.055,y+h+.06,.009,.049,pipeMetal);
  plane(c.b,f,l,r,y,y+h,.053,paint('#566364'));
  c.detail(b=>{
    const bar=(s,v,t,z)=>beam(b,f.point(s,y+v,.094),f.point(t,y+z,.094),.026,.028,dark);
    bar(l,h*.47,r,h*.47);
    for(let i=0;i<4;i++){
      const x=l+i*w/4;
      bar(x,.018,x+w/4,h-.018);
      bar(x,h-.018,x+w/4,.018);
    }
    block(b,f,l-.076,r+.076,y-.079,y-.028,.038,.131,grey);
  });
}
function gables(c,fs){
  const [f,side]=fs,W=f.length,L=side.length,M=W/2;
  for(const end of [f,fs[2]]){
    const peak=u=>6.401-3.124*Math.abs(u-M)/M;
    c.b.face(end.point(0,3.255),end.point(W,3.255),end.point(M,6.435),paint('#aaa795'));
    block(c.b,end,.088,W-.088,3.247,3.303,.016,.096,pipeMetal);
    block(c.b,end,M-1.817,M+1.817,4.883,4.942,.016,.079,grey);
    c.detail(b=>{
      const boards=['#b6b5ac','#a7a69e','#aea794','#b3ab9a'].map(paint),n=57;
      for(let i=0;i<n;i++){
        const l=i*W/n,r=(i+.913)*W/n;
        b.quad(end.point(l,3.302,.014),end.point(r,3.302,.014),
          end.point(r,peak(r),.014),end.point(l,peak(l),.014),boards[(i+Math.floor(i*.316))%4]);
      }
    });
  }
  // Original green fibre-cement sheets, unpainted replacements and bare patches.
  const colors=['#43816d','#4f7767','#4b776c','#3f7c67','#526b5f','#567569'].map(paint);
  const scars=['#735345','#9e9a84','#878a78','#5f584d','#b4aea0'].map(paint);
  for(const dir of [-1,1]){
    const p=(m,d,q=0)=>f.point(M+dir*(M+.304)*m,6.442-3.332*m+q,-d);
    for(let i=0;i<16;i++){
      const a=-.279+(L+.558)*i/16,b=a+(L+.558)/16;
      for(let j=0;j<4;j++){
        const s=j/4,k=s+.25,seed=i*196+j*423+i*j*17+dir*21+67;
        const col=colors[(seed+i*j)%6];
        c.b.quad(p(s,a),p(s,b),p(k,b),p(k,a),col);
        c.detail(batch=>{
          for(let t=0;t<7;t++){
            const d=a+t*(b-a)/7;
            batch.quad(p(s,d,.016),p(s,d+.027,.016),p(k,d+.027,.016),p(k,d,.016),tone(col,.696));
          }
          batch.quad(p(k-.004,a,.009),p(k-.004,b,.009),p(k,b,.009),p(k,a,.009),tone(col,.623));
          if(seed%5>2)return;
          const d=a+(b-a)*.035*(seed%16),v=s+.004*(seed%26);
          batch.quad(p(v,d,.024),p(v+.008,d+.264,.024),p(k-.025,d+.32,.024),p(k-.017,d-.024,.024),scars[(seed>>2)%5]);
          if(seed%3===1)batch.face(p(v+.008,d+.355,.027),p(v+.01,d+.395,.027),p(k,d+.397,.027),scars[3]);
        });
      }
    }
    beam(c.b,p(1,-.277),p(1,L+.277),.098,.129,white);
    for(const d of [-.27,L+.27])beam(c.b,p(0,d),p(1,d),.119,.117,tone(cream,.835));
  }
  beam(c.b,f.point(M,6.465,.33),f.point(M,6.465,-L-.33),.167,.158,tone(zinc,.781));
  // White rectangular flue is ahead of the gable, piercing the rusty lean-to.
  block(c.b,f,4.182,4.956,3.11,7.162,.219,1.027,cream);
  block(c.b,f,4.154,4.984,3.215,3.586,.197,1.063,grey);
  block(c.b,f,4.17,4.977,6.41,7.297,.205,1.055,paint('#aba793'));
  block(c.b,f,4.129,5.01,6.386,6.442,.167,1.101,pipeMetal);
  block(c.b,f,4.166,4.962,7.285,7.33,.21,1.069,tar);
  for(const u of [4.27,4.813,4.898])
    c.b.face(f.point(u,7.312,1.063),f.point(u+.068,7.303,1.063),f.point(u+.016,6.728,1.063),grey);
}
function taxiWall(c,f,y){
  const [front,e]=wing(c,f,0,12.83,4.02,0,y,2.732,'#cbc4b1',2);
  // The short return past the gable is exposed to the yard.
  const back=wallFrame(point(f,12.83,0),point(f,f.length,0),y);
  wall(c,back,-.441,.232,2.732,'#cbc4b1','plaster','#908878');
  const top=(u,d,q=0)=>f.point(u,3.335-d*.143+q,d);
  const roof=['#6a493d','#734b3e','#5a4238','#604637','#704938'].map(paint);
  for(let i=0;i<9;i++){
    const l=-.161+1.104*i,r=l+1.104;
    for(let j=0;j<2;j++){
      const a=2.124*j-.023,b=a+2.124;
      const col=[2,5,8,14].includes(2*i+j)?paint('#a39988'):roof[(3*i+2*j)%5];
      sheet(c,top(l,a),top(r,a),top(r,b),top(l,b),col,.171);
    }
  }
  for(const u of [0,9.74]){
    c.b.quad(top(u,0),top(u,4.02),f.point(u,2.726,4.02),f.point(u,2.726,0),white);
    c.detail(b=>{
      for(let i=.133;i<3.973;i+=.175)
        beam(b,f.point(u-.018,2.729,i),top(u-.018,i),.031,.026,grey);
    });
  }
  c.b.quad(top(9.74,0),top(10.04,0),f.point(10.04,2.715,0),f.point(9.74,2.715,0),white);
  block(c.b,f,9.632,12.929,2.729,2.831,-.141,4.146,brown);
  beam(c.b,top(-.178,4.171),top(9.79,4.171),.105,.117,tone(sand,.821));
  block(c.b,front,.01,12.808,2.553,2.626,.007,.071,grey);
  doors(c,e,1.978,3.381,2.393,forest);
  // Only the larger surviving lettering is legible in the 2025 panorama.
  surface(c.plaster,front,.135,5.928,.505,2.474,.015,'#bfb79e');
  plane(c.b,front,.214,2.083,.742,2.147,.028,paint('#848e8b'));
  renderSign(c.signs,front,4.939,2.143,.041,'ТАКСИ',1.842,.537,'#a7a08c','#514937','street');
  c.detail(b=>{
    for(let j=0;j<7;j++){
      const x=.314+(j%2)*2.162,h=1.974-.149*j;
      plane(b,front,x,x+1.497+(j%2)*.541,h,h+.067,.043,j%2?sand:paint('#989e94'));
    }
    for(let i=0;i<34;i++){
      const u=.31+(1+Math.sin(2.112*i))*5.931;
      peel(b,front,u,.524+.216*Math.sin(3.718*i),.247,.118,.053+.0004*i,i%3?paint('#918d80'):sand,i);
    }
    for(const u of [2.141,5.962,6.194,9.867])
      b.face(front.point(u,2.541,.035),front.point(u+.091,2.54,.035),front.point(u+.063,1.849,.035),grey);
  });
  weeds(c,front,-.451,12.883,.673,1.17,1.35);
}
// A pair of dark stencilled profiles covers the first section of wall in 2025.
// Trace the silhouettes only: the oblique view does not support fine features.
function stencil(c,f){
  const ink=paint('#514b42'),faded=paint('#75695b'),light=paint('#c3bcaa');
  const p=(x,y,q)=>f.point(.271+x*.0186,3.072-y*.0178,q);
  const panel=(batch,q,color,lines)=>{
    for(let i=1;i<lines.length;i++){
      const [y,l,r]=lines[i-1],[z,u,v]=lines[i];
      batch.quad(p(l,y,q),p(r,y,q),p(v,z,q),p(u,z,q),color);
    }
  };
  panel(c.b,.023,faded,[[1,137,170],[5,121,182],[22,109,196],[45,108,198],
    [58,116,195],[89,125,185],[108,130,183],[121,111,197],[154,108,199]]);
  panel(c.b,.023,ink,[[7,37,62],[13,23,76],[28,17,87],[65,16,88],
    [79,18,86],[94,29,77],[102,32,73],[114,13,93],[135,1,106],[156,0,106]]);
  panel(c.b,.042,light,[[19,37,59],[22,28,72],[42,24,78],[59,29,76],
    [77,28,73],[89,38,68],[94,44,61]]);
  panel(c.b,.042,light,[[40,159,173],[53,147,179],[62,135,182],
    [75,125,175],[89,135,170],[99,146,163]]);
  c.detail(b=>{
    panel(b,.058,light,[[105,26,74],[116,36,68],[139,48,52]]);
    panel(b,.063,faded,[[109,33,73],[117,45,62],[120,48,55]]);
    panel(b,.051,ink,[[51,18,86],[59,26,78],[68,32,73]]);
    for(const u of [33,58])panel(b,.067,light,[[55,u-4,u+11],[62,u-1,u+9]]);
    panel(b,.073,faded,[[75,35,62],[79,41,65],[81,47,54]]);
    panel(b,.052,ink,[[59,137,156],[70,137,145]]);
    panel(b,.049,light,[[102,133,146],[112,137,157],[146,164,167]]);
    for(let i=0;i<28;i++){
      const x=16+(i*127)%172,y=18+(i*713)%128;
      b.face(p(x,y,.079),p(x+5,y-3,.079),p(x-2,y+8,.079),sand);
    }
  });
}
function entrance(c,f){
  const u=4.66;
  const top=doors(c,f,u,1.053,2.18,paint('#415753'),true);
  const p=(a,d)=>f.point(u+.753*Math.sin(a),top+.132+.289*Math.cos(a),d);
  for(let i=0;i<10;i++){
    const a=(i/10-.5)*Math.PI,b=a+Math.PI/10;
    c.b.quad(p(a,0),p(b,0),p(b,1.079),p(a,1.079),tone(jade,.8+.174*Math.cos(a)));
    beam(c.b,p(a,1.071),p(b,1.071),.041,.042,forest);
  }
  c.detail(b=>{
    for(const x of [u-.526,u+.526]){
      beam(b,f.point(x,top-.797,.083),f.point(x,top+.118,.083),.04,.044,forest);
      for(let i=0;i<6;i++){
        const arm=v=>f.point(x,top-.775+.897*Math.sin(v*Math.PI/12),1.058-.973*Math.cos(v*Math.PI/12));
        beam(b,arm(i),arm(i+1),.043,.042,forest);
      }
      beam(b,f.point(x,top+.118,.083),f.point(x,top+.118,1.043),.045,.043,forest);
    }
  });
}
export function cityTimberyardModel(c,key,ring){
  const y=c.at(-5509,217);
  const fs=solid(c,ring,y,3.286,'#d6d1c4','plaster',.272,'#908b81');
  const [f,side,,garden]=fs;
  gables(c,fs);
  taxiWall(c,f,y);
  // All five openings are visible in 2013, before trees obscured the far end.
  for(const u of [2.081,6.452,10.723,14.71,18.377])vent(c,garden,u);
  for(const u of [7.111,10.049])vent(c,side,u);
  stencil(c,side);
  entrance(c,side);
  weeds(c,garden,-.46,20.702,.861,1.678,1.203);
  weeds(c,side,.106,3.568,.451,.826,.78);
  weeds(c,side,5.729,10.536,.421,.627,.641);
  // Courtyard garage and the recessed entry under its short return roof.
  const garage=wing(c,side,14.526,20.361,7.813,0,y,2.808,'#c1baaa',2);
  const door=garage[3];
  shedRoof(c,door,door.length,garage[0].length,2.808,.366,paint('#744d41'));
  doors(c,door,4.123,3.511,2.443,jade);
  surface(c.brick,door,5.986,7.798,.346,2.631,.009,'#ada594');
  c.detail(b=>{
    for(let i=1;i<38;i++){
      const x=6.263+.57*(1+Math.cos(2.352*i)),h=.654+.839*(1+Math.sin(7.213*i));
      peel(b,door,x,h,.197+.053*(i%4),.135+.067*((5*i)%6),.018+.0004*i,i%3===1?sand:paint('#bbb6a8'),i);
    }
  });
  doors(c,side,12.743,1.174,2.062,dark,true);
  block(c.b,side,11.031,14.534,2.424,2.641,.023,2.751,paint('#a9a99e'));
  sheet(c,side.point(10.958,2.886,0),side.point(14.564,2.886,0),
    side.point(14.564,2.645,2.839),side.point(10.958,2.645,2.839),brown);
  block(c.b,side,10.997,11.128,-.274,2.514,2.45,2.581,metal);
  c.collision.insert([strip(side,10.997,11.128,2.581,2.45)]);
  const gravel=[[10.068,-14.637],[10.068,-.044],[12.89,-.044],[12.89,5.031],
    [18.52,6.58],[22.894,4.162],[24.562,-1.655],[24.196,-10.628],[21.676,-15.016],[18.022,-15.943],[17.681,-14.482]];
  gravelPad(c,gravel.map(([u,d])=>point(f,u,d)),'#a59880',.068);
  for(const x of [13.012,14.966]){
    const dirs=[];
    for(let i=0;i<10;i++){
      const a=5.014-2.176*i;
      dirs.push([x+.806*(1+Math.cos(i*.328))+.096*Math.sin(i*3.847),a]);
    }
    gravelPad(c,[...dirs,...dirs.slice().reverse().map(([u,d])=>[u+.397+.076*Math.cos(d),d])]
      .map(([u,d])=>point(f,u,d)),'#8c846f',.086);
  }
  weeds(c,side,9.048,13.475,8.264,1.587,.64);
  weeds(c,side,4.72,8.049,6.971,1.385,.53);
  weeds(c,side,11.453,14.101,1.124,.802,.52);
  weeds(c,side,3.118,13.36,13.613,2.087,.814);
}

function openBay(c,f,l,r,height,depth,col){
  // Three return walls leave the recess open both visually and to the walker.
  const coords=[[l,0],[l,-depth],[r,-depth],[r,0]];
  const cut=coords.map(([x,v])=>point(f,x,v));
  const shade=paint('#393833'),back=paint('#242624');
  const p=(i,y)=>f.point(coords[i][0],y,coords[i][1]);
  for(let i=0;i<3;i++)c.b.quad(p(i,-.255),p(i+1,-.255),p(i+1,height),p(i,height),i===1?back:shade);
  c.b.quad(p(0,height),p(1,height),p(2,height),p(3,height),back);
  pad(c,cut,'#474642',.077);
  surface(c.plaster,f,l,r,height,4.061,0,white);
  block(c.b,f,l-.068,r+.068,height-.023,height+.063,.012,.142,pipeMetal);
  for(const x of [l,r]){
    block(c.b,f,x-.064,x+.064,-.07,height,.01,.12,pipeMetal);
    const sign=x===l?-1:1;
    const d=x===l&&l<1?1.251:.313;
    const w=Math.sqrt(((r-l)*.5)**2-d*d);
    const leaf=wallFrame(point(f,x,.154),point(f,x+w*sign,d+.154),f.point(0,0)[1]);
    const bottom=Math.max(grade(c,leaf,0),grade(c,leaf,leaf.length))+.151;
    block(c.b,leaf,0,leaf.length,bottom,height-.031,-.049,.053,col);
    c.collision.insert([strip(leaf,0,leaf.length,.061,-.056)]);
    c.detail(b=>{
      for(const dir of [-1,1]){
        const q=dir*.078;
        for(const u of [.107,leaf.length-.113])
          beam(b,leaf.point(u,bottom,q),leaf.point(u,height-.06,q),.066,.067,tone(col,.769));
        for(const y of [bottom+.07,height*.563,height-.136])
          beam(b,leaf.point(0,y,q),leaf.point(leaf.length,y,q),.061,.087,tone(col,.694));
        for(let u=.226;u<leaf.length;u+=.14)
          plane(b,leaf,u,u+.026,bottom+.038,height-.062,q,tone(col,.872));
      }
    });
  }
  c.detail(b=>{
    for(const d of [-depth+.346,-depth+3.05]){
      block(b,f,l+.068,l+.133,.042,2.915,d,d+.077,pipeMetal);
      block(b,f,l+.406,l+.478,.045,2.915,d,d+.077,pipeMetal);
    }
    for(const y of [.578,1.25,1.91,2.63]){
      block(b,f,l+.048,l+.481,y,y+.041,-depth+.312,-depth+3.096,grey);
      block(b,f,l+.083,l+.373,y+.045,y+.32,-depth+1.065,-depth+1.677,brown);
    }
    for(let i=0;i<3;i++)
      beam(b,f.point(l+.468,height-.127,-1.023-2*i),f.point(r-.469,height-.127,-1.023-2*i),.139,.072,metal);
  });
  return cut;
}
function repairShop(c,y){
  const fs=frames(shop,y),f=fs[1];
  const hips=[4.158,4.542,4.542,4.259,4.195,4.143];
  const roofPoint=i=>[shop[i][0],y+hips[i],shop[i][1]];
  for(const [i,face] of fs.entries()){
    const j=(i+1)%fs.length;
    if(i!==1)wall(c,face,-.583,.384,4.061,i===0?'#c9bfa9':'#b0a58e','brick','#898476');
    c.brick.quad(face.point(0,4.061),face.point(face.length,4.061),roofPoint(j),roofPoint(i),i===1?sand:grey,
      [[0,0],[face.length*.49,0],[face.length*.49,.24],[0,.24]]);
    beam(c.b,roofPoint(i),roofPoint(j),.171,.127,tar);
  }
  for(const [a,b,d,e] of [[0,1,4,5],[1,2,3,4]])
    sheet(c,roofPoint(a),roofPoint(b),roofPoint(d),roofPoint(e),a?paint('#a5a8a3'):paint('#878f92'),.864);
  beam(c.b,roofPoint(1),roofPoint(4),.112,.113,zinc);
  for(const [l,r] of [[0,.617],[4.236,14.793],[18.516,f.length]]){
    surface(c.stone,f,l,r,-.503,.609,0,'#aba79a');
    surface(c.plaster,f,l,r,.609,4.061,0,'#d6d3c4');
  }
  const right=openBay(c,f,.617,4.236,3.938,6.253,paint('#665146'));
  const left=openBay(c,f,14.793,18.516,3.004,5.813,blue);
  c.collision.insert([[shop[0],shop[1],...right,...left,...shop.slice(2)]]);
  surface(c.brick,f,4.289,17.396,3.176,4.473,.025,'#928269');
  surface(c.plaster,f,17.395,f.length,3.175,4.47,.025,white);
  for(const [l,r,h] of [[.377,4.657,3.968],[4.689,6.665,3.072],[10.691,14.249,3.042]])
    plane(c.b,f,l,r,h,h+(l<1?.362:.116),.082,yellow);
  for(let i=0;i<18;i++){
    const rim=j=>f.point(12.562+1.391*Math.cos(j*Math.PI/18),3.115-.928*Math.sin(j*Math.PI/18),.068);
    c.b.face(f.point(12.562,3.117,.068),rim(i),rim(i+1),yellow);
  }
  // Traces of the removed sign above the old opening survive in August 2025.
  c.detail(b=>{
    for(let i=0;i<96;i++){
      const u=4.314+13.012*i/96,d=(173*i+17)%23;
      const h=3.186+.062*Math.sin(i*2.719)+.092*Math.cos(i*.078);
      if(i%3===1)peel(b,f,u,h,.199,.142,.042+.0003*(i%17),i%2?grey:sand,i);
      if(i%9===5)plane(b,f,u,u+.031,3.24,4.328,.042,pipeMetal);
      if(i%2===0&&u<14.487){
        const y=.296+.358*(d%7)/7;
        peel(b,f,u,y,.191,.182,.026+.0003*i,tone(grey,.923+.257*Math.cos(i)),i);
      }
    }
    for(let i=0;i<5;i++){
      const u=11.419+i*.504;
      plane(b,f,u,u+.018,2.329+Math.abs(2-i)*.209,3.186,.091,tone(yellow,.613));
    }
  });
  vent(c,f,7.453,1.654,2.436,.613);
  doors(c,f,9.239,1.121,2.247,paint('#494b49'),true);
  plane(c.b,f,8.82,9.653,1.732,2.046,.097,paint('#ae8252'));
  weeds(c,f,4.331,8.591,.244,.397,.348);
  weeds(c,f,10.109,14.616,.258,.376,.501);
  for(const [u,tilt] of [[5.377,-.388],[12.782,.217]]){
    const a=f.point(u+tilt,5.922,.581),b=f.point(u+tilt+.056,5.826,.957);
    beam(c.b,f.point(u,4.387,.091),a,.062,.065,tar);
    beam(c.b,a,b,.336,.167,tar);
    beam(c.b,[a[0],a[1]-.081,a[2]],[b[0],b[1]-.081,b[2]],.275,.077,white);
  }
  c.detail(b=>{
    beam(b,f.point(.232,4.398,-.499),f.point(.232,6.265,-.499),.033,.033,metal);
    beam(b,f.point(.232,6.265,-.499),f.point(-.145,6.722,-.499),.025,.025,metal);
    for(const y of [4.678,5.054])beam(b,f.point(.051,y,-.488),f.point(.843,y,-.488),.037,.039,metal);
    for(const u of [2.01,7.667,14.113,18.916]){
      const wall=fs[0];
      beam(b,wall.point(u,2.94,.043),wall.point(u,3.96,.043),.027,.027,pipeMetal);
    }
  });
  return f;
}
function fence(c,f,l,r,d,h,col=zinc){
  const n=Math.max(1,Math.ceil((r-l)/2.327));
  for(let i=0;i<n;i++){
    const x=l+(r-l)*i/n,q=l+(r-l)*(i+1)/n;
    const y=Math.max(grade(c,f,x,d),grade(c,f,q,d));
    block(c.b,f,x,q,y+.061,y+h,d-.052,d+.043,tone(col,i%2?.926:1));
    block(c.b,f,x,x+.073,y-.161,y+h+.069,d-.119,d+.063,pipeMetal);
    c.detail(b=>{
      for(let u=x+.067;u<q-.041;u+=.132){
        for(const s of [-.065,.059])
          plane(b,f,u,u+.033,y+.061,y+h,d+s,tone(col,.699));
      }
    });
  }
  c.collision.insert([strip(f,l,r,d+.056,d-.124)]);
}
function darkShed(c,f,y){
  const [s,end,,rear]=wing(c,f,-11.76,-1.976,6.324,3.127,y,3.164,'#484744',-1);
  shedRoof(c,s,s.length,end.length,3.164,.364,paint('#85827d'));
  surface(c.plaster,end,0,end.length,.218,3.147,.012,'#b3b5a9');
  surface(c.plaster,rear,0,rear.length,.194,3.157,.012,'#9f6146');
  vent(c,rear,1.583,.722,1.608,.566);
  block(c.b,s,1.117,1.233,3.031,4.137,-1.035,-.904,brown);
  block(c.b,s,1.053,1.265,4.1,4.173,-1.093,-.841,tar);
  block(c.b,s,0,s.length,2.764,2.861,.011,.064,tar);
  c.detail(b=>{
    for(let u=.161;u<s.length;u+=.114)
      plane(b,s,u,u+.031,.226,2.716,.024,paint('#393937'));
    // Broken ochre and white spray-painted strokes in the street photograph.
    for(const [offset,col] of [[1.451,grey],[4.557,yellow],[7.409,grey]]){
      const bold=col===yellow;
      const stroke=(x,v)=>s.point(offset+x,v,.058);
      for(let i=0;i<10;i++){
        const u=i*.2,d=1.587+.337*Math.sin(2.493*i+offset),w=bold?.142:.023;
        const a=stroke(u,d),p=stroke(u-.235+.167*Math.cos(offset+i),1.065+.149*Math.sin(i));
        const q=stroke(u+.16,1.917+.18*Math.cos(i*2.163+offset));
        beam(b,a,p,w,w,col);
        beam(b,a,q,w,w,col);
        if(i%2)beam(b,p,q,w*.707,w*.708,col);
        if(bold)beam(b,stroke(u-.128,1.056),stroke(u+.068,1.021+.184*Math.sin(i)),.103,.118,blue);
      }
    }
  });
  fence(c,f,-22.78,-11.761,6.168,1.939);
  fence(c,f,-1.975,-.136,6.291,1.886);
  const leaf=wallFrame(point(f,-.098,6.148),point(f,-.405,3.661),y);
  fence(c,leaf,0,leaf.length,0,1.882);
  weeds(c,f,-23.217,-2.717,7.083,1.464,.944);
}

function vehicle(c,f,u,d,az,model,options,tow=false){
  const car=model==='vaz2109';
  const axles=car?[[-1.24,.83,.294,.19],[1.20,.83,.294,.19]]:[[-1.63,.99,.36,.30],[1.75,.96,.36,.23]];
  const ground=(x,z)=>c.at(x,z)+(d<0&&u>0?.077:.072);
  const P=groundedVehicleFrame(point(f,u,d),az,1,ground,axles);
  const frame=tow?(s,q,h)=>P(s,q,s<.88&&h>.883?.883+(h-.883)*.084:h):P;
  drawVehicle(c.b,model,frame,options);
  c.detail(b=>drawVehicle(b,model,frame,options,true));
  const front=car?2.059:2.789,back=tow?-4.811:-front,w=tow?1.103:car?.841:1.048;
  c.collision.insert([[[back,-w],[front,-w],[front,w],[back,w]].map(([s,q])=>xz(P(s,q,0)))]);
  return P;
}
function towDeck(c,P){
  const deck=paint('#676d6d'),frame=paint('#2e393e');
  for(const [a,b,h,g] of [[.833,-2.764,.985,.985],[-2.764,-4.8,.985,.365]]){
    c.b.quad(P(a,-1.08,h),P(a,1.08,h),P(b,1.08,g),P(b,-1.08,g),deck);
    for(const sign of [-1,1]){
      const q=1.062*sign;
      beam(c.b,P(a,q,h-.046),P(b,q,g-.046),.085,.161,frame);
      beam(c.b,P(a,q*.55,h-.093),P(b,q*.55,g-.093),.116,.161,tar);
      c.detail(batch=>{
        for(let i=0;i<9;i++){
          const t=(i+.5)/9,s=a*(1-t)+b*t,y=h*(1-t)+g*t;
          for(let j=0;j<3;j++){
            const v=sign*(.609+j*.147);
            batch.quad(P(s,v,y+.012),P(s,v+.04,y+.012),P(s+.049,v+.04,y+.012),P(s+.049,v,y+.012),tar);
          }
        }
      });
    }
  }
  for(const sign of [-1,1]){
    const v=sign*.979;
    beam(c.b,P(.669,v,1.014),P(.669,v*.873,2.185),.081,.086,frame);
    beam(c.b,P(-.055,v,.95),P(.669,v*.873,2.082),.06,.061,frame);
    beam(c.b,P(.345,v*.22,.994),P(.345,v*.22,1.396),.04,.041,yellow);
  }
  beam(c.b,P(.345,-.215,1.393),P(.345,.215,1.393),.046,.045,yellow);
  beam(c.b,P(.648,-.874,2.186),P(.648,.874,2.186),.079,.086,frame);
  beam(c.b,P(-4.792,-1.066,.306),P(-4.792,1.066,.306),.092,.158,tar);
  for(const v of [-.934,.934])beam(c.b,P(-4.851,v,.321),P(-4.851,v*.725,.321),.051,.088,paint('#913c32'));
  beam(c.b,P(.336,-.205,1.123),P(.336,.205,1.123),.213,.207,metal);
}
function yardVehicles(c,f){
  const pick=vehicle(c,f,20.363,2.246,131.19,'gazelleFlat',{paint:'#dddcd3',body:'#979891'});
  for(const v of [-.903,.903]){
    beam(c.b,pick(-1.29,v,2.104),pick(.743,v,2.104),.047,.049,dark);
    for(const x of [-1.29,-.311,.743])beam(c.b,pick(x,v,1.402),pick(x,v,2.104),.046,.047,dark);
    beam(c.b,pick(.719,v,1.423),pick(-.35,v,2.1),.041,.043,dark);
  }
  for(const x of [-1.29,.743])beam(c.b,pick(x,-.903,2.104),pick(x,.903,2.104),.051,.05,dark);
  const van=vehicle(c,f,6.302,5.268,218.8,'gazelleVan',{paint:'#d5d6cf',body:'#cbc9bd'});
  for(const v of [-1,1]){
    const q=1.034*v;
    c.b.quad(van(-2.76,q,1.064),van(.851,q,1.064),van(.851,q,1.374),van(-2.76,q,1.374),paint('#cbc9bd'));
    for(const u of [.062*v,.994*v])beam(c.b,van(-2.794,u,.905),van(-2.794,u,2.86),.052,.048,pipeMetal);
    beam(c.b,van(-2.823,.073*v,1.168),van(-2.823,.316*v,1.168),.063,.037,tar);
  }
  for(const h of [.916,2.843])beam(c.b,van(-2.791,-1.022,h),van(-2.791,1.022,h),.056,.056,pipeMetal);
  vehicle(c,f,1.921,4.815,225.2,'vaz2109',{paint:'#686b73'});
  const tow=vehicle(c,f,11.769,5.44,221.18,'gazelleFlat',{paint:'#28353f',body:'#343d3d'},true);
  towDeck(c,tow);
  vehicle(c,f,16.667,-3.326,41.188,'vaz2109',{paint:'#333735'});
  vehicle(c,f,-10.979,-6.399,36.4,'vaz2109',{paint:'#55616a'});
}
function offcuts(c,f,x,d){
  // Timber offcuts along the side of the yard, clear of the driveway.
  const y=grade(c,f,x,d)+.038;
  for(let k=0;k<7;k++){
    const len=2.946+.375*Math.cos(k*2.54),a=x-len/2+.163*Math.sin(k*3.11),h=y+.136*k;
    block(c.b,f,a,a+len,h,h+.124,d-.613+Math.cos(k)*.1,d+.698,paint(k%2?'#a18767':'#816347'));
    c.detail(b=>{
      for(let i=1;i<5;i++)
        plane(b,f,a+i*len/5,a+i*len/5+.026,h,h+.124,d+.711,brown);
    });
  }
  c.collision.insert([strip(f,x-1.663,x+1.663,d+.698,d-.674)]);
}
function pole(c,f,x,d,h,brace){
  const g=grade(c,f,x,d);
  const p=(a,b=0,v=0)=>f.point(x+b+a*.022,g+a,d+v);
  beam(c.b,p(-.196),p(h),.194,.193,pipeMetal);
  beam(c.b,p(-.1),p(1.951),.235,.241,grey);
  c.collision.insert([strip(f,x-.123,x+.146,d+.127,d-.134)]);
  if(brace)beam(c.b,f.point(x-1.89,c.at(...point(f,0,0))+2.656,d-.906),p(h-.351),.156,.157,brown);
  const top=p(h-2.437,0,.057),lamp=p(h-1.972,0,.957);
  beam(c.b,top,lamp,.061,.064,metal);
  beam(c.b,p(h-2.816),p(h-2.089,0,.627),.038,.039,metal);
  beam(c.b,lamp,p(h-1.919,0,1.48),.267,.134,metal);
  beam(c.b,p(h-2.046,0,1.003),p(h-1.993,0,1.452),.196,.072,cream);
  const terminals=[];
  for(const [i,offset] of [.26,.858,1.501,2.942].entries()){
    const q=i%2?.218:-.218;
    beam(c.b,p(h-offset-.153),p(h-offset-.127,q),.044,.047,tar);
    beam(c.b,p(h-offset-.153,q),p(h-offset,q),.091,.092,tar);
    terminals.push(p(h-offset,q));
  }
  return terminals;
}
function wire(c,a,b,sag){
  const p=t=>{const pt=mix(a,b,t);pt[1]-=sag*4*t*(1-t);return pt;};
  for(let j=0;j<10;j++)beam(c.b,p(j/10),p((j+1)/10),.024,.023,tar);
}
export function cityTimberyardExtras(cellAt){
  const c=cellAt(-5538,199),y=c.at(-5538,193);
  const f=repairShop(c,y);
  darkShed(c,f,y);
  const lot=[[-20.353,-13.614],[-15.295,-18.201],[-5.061,-21.598],[-.324,-20.916],
    [-.031,-15.772],[-.179,-.031],[21.27,-.051],[23.864,.947],[23.339,7.235],[22.596,11.681],
    [-.108,11.758],[-1.899,8.613],[-3.211,3.199],[-17.125,3.221],[-21.606,-4.013]];
  gravelPad(c,lot.map(([u,d])=>point(f,u,d)),'#716c66',.072);
  gravelPad(c,strip(f,-5.944,-.427,2.487,-8.651),'#877c70',.083);
  for(const [u,d,w,h] of [[2.8,6.043,2.536,4.183],[16.586,6.53,3.96,2.318],[-8.246,-4.924,2.674,1.527]]){
    const rim=[];
    for(let i=0;i<17;i++){
      const t=i*Math.PI*2/17,r=.876+.123*Math.cos(1.814*i);
      rim.push(point(f,u+w*r*Math.cos(t),d+h*r*Math.sin(t)));
    }
    gravelPad(c,rim,'#68655f',.089);
  }
  yardVehicles(c,f);
  offcuts(c,f,-4.267,-10.279);
  offcuts(c,f,-4.507,-11.896);
  const a=pole(c,f,-.586,8.072,8.964,false);
  const b=pole(c,easternFace,12.978,4.582,9.223,true);
  for(let i=0;i<a.length;i++)wire(c,a[i],b[i],.553+i*.046);
  wire(c,a[3],f.point(.382,4.761,-.291),.344);
  wire(c,b[3],easternFace.point(4.622,c.at(-5509,217)+6.418,1.078),.47);
}

export function cityTimberyardPrepare(data){
  // The original tree scatter covered roof outlines and the drive into the side yard.
  function inside(f,x,z,l,r,back,front){
    const [a,,b]=f.point(0,0),u=(a-x)*f.nz+(z-b)*f.nx,d=(x-a)*f.nx+(z-b)*f.nz;
    return u>l&&u<r&&d>back&&d<front;
  }
  data.trees=data.trees.filter(([x,z])=>x< -5573||x> -5476||z<155||z>242||
    !(inside(shopFace,x,z,-23.4,24.1,-21.4,10.28)||inside(easternFace,x,z,-1.44,23.64,-21.39,5.424)));
  const plant=(f,u,d,h,k)=>data.trees.push([...point(f,u,d),h,h<3.4?6:h>6.3&&k%2?0:k===4?5:2,k]);
  for(const [i,[u,d,h]] of [
    [-22.46,7.32,2.1],[-19.22,7.26,1.68],[-13.02,7.25,1.41],[-9.19,7.325,1.41],
    [-7.19,7.22,1.4],[-5.32,7.411,1.98],[-4.35,7.55,1.57],[-2.54,7.22,1.5],
    [-19.28,-12.82,6.68],[-16.24,-17.02,8.87],[-12.73,-19.4,4.71],[-8.107,-22.115,8.83],
    [10.45,-17.75,6.15],[13.746,-13.844,5.122],[18.961,-13.844,9.208],[23.651,-15.278,7.798]
  ].entries())plant(shopFace,u,d,h,i%6);
  for(const [i,[u,d,h]] of [
    [-12.14,-12.22,4.62],[-10.08,-8.17,8.42],[-8.5,-3.698,4.977],[-11.216,-.11,3.18],
    [-12.124,2.95,2.57],[-10.726,4.012,1.872],[-9.8,4.63,3.67],[-7.94,5.18,2.46],
    [-6.188,4.88,1.44],[-4.461,4.233,4.43],[-3.056,3.031,1.69],[-1.739,4.496,1.868],
    [-4.137,-13.46,8.247],[-8.446,-18.31,7.108],[-5.58,-20.113,4.313],
    [1.15,4.877,1.17],[2.568,4.987,1.076],[11.934,5.079,1.319],[13.574,4.031,2.041],
    [21.63,-14.53,2.742],[22.66,-13.18,4.739],[22.89,-11.039,2.461],
    [24.508,-6.113,4.554],[24.042,-1.771,4.662],[23.39,1.512,3.029],
    [4.639,-23.99,10.108],[12.221,-23.944,7.573],[19.996,-21.11,5.604],
    [-11.39,-3.589,5.419],[-6.891,-8.246,7.236],[-11.364,-15.99,9.649],[-15.443,-16.798,7.398],
    [-7.769,-15.537,5.664],[-5.964,-17.19,3.066],[-2.766,-16.88,2.878],[-3.676,-22.853,10.378],
    [-1.285,-22.887,9.668],[.807,-21.82,3.294],[2.279,-23.744,10.106],[6.998,-24.138,11.808],
    [9.168,-22.098,3.137],[11.077,-21.729,2.311],[13.409,-21.874,3.235],[16.241,-23.913,11.41],
    [18.662,-21.587,3.239],[19.373,-18.649,2.818],[22.28,-19.144,8.81],[22.198,-15.924,3.27],
    [23.662,-8.409,2.822],[23.45,-3.607,2.183],[23.037,-.577,2.922],[17.336,-12.768,1.409]
  ].entries())plant(easternFace,u,d,h,(i+2)%6);
}
