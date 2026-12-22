import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, trim, metal, pad, frames, xz, plaque, gable, mix } from './newtown_forms.js';
import { centre as p, local } from './city_clinic_plan.js';
import { blue, snow, pitch, pale, walk, pole, fence, box, point, baseOf } from './city_clinic_forms.js';

function gateLeaves(c,a,b,h,tint,vehicle=true) {
  const f=wallFrame(a,b,0);
  const bottom=Math.max(c.at(...a),c.at(...b))+.084;
  // Sliding gates sit behind the fence and leave the full lane unobstructed.
  const l=vehicle?f.length*.5+1.93:0;
  block(c.b,f,l,l+f.length,bottom,bottom+h,-.18,-.074,tint);
  c.collision.insert([box(f,l,l+f.length,-.16,-.09)]);
  for(const q of [0,f.length]){
    const y=c.at(...xz(f.point(q,0)));
    block(c.b,f,q-.075,q+.075,y-.05,bottom+h+.04,-.13,.097,metal);
  }
  c.detail(n=>{
    for(let i=l+.091;i<l+f.length;i+=.13)plane(n,f,i,i+.018,bottom,bottom+h,-.067,tone(tint,.71));
    if(!vehicle)block(n,f,.12,.22,bottom+.87,bottom+.92,.016,.093,metal);
  });
}

function fenceLine(c){
  const nw=[-7170,-410.1],ne=[-7020.1,-360],sw=[-7207.4,-294.6];
  const wicket=p(35.93,-29.35),left=p(37.18,-29.35),right=p(43.11,-29.35);
  fence(c,nw,wicket,2.08,'steel',snow);
  fence(c,right,p(90,-28.35),2.08,'steel',snow);
  fence(c,p(90,-28.35),ne,2.08,'steel',snow);
  gateLeaves(c,left,right,2.06,blue);
  gateLeaves(c,wicket,left,2.04,blue,false);
  const f=wallFrame(nw,wicket,c.at(...wicket)),s=f.length-.59;
  plaque(c,f,s,1.862,.096,'63',.42,.314,'#234478');
  plane(c.b,f,s-.32,s+.32,.798,1.46,.093,paint('#d9b548'));
  for(let i=0;i<3;i++)plane(c.b,f,s-.24,s+.24,1.32-i*.15,1.34-i*.15,.103,pitch);
  const stop1=[-7032.9,-314.3],stop2=[-7034.1,-310.3],end1=[-7048.7,-258],end2=[-7049.9,-254];
  for(const [a,b]of [[ne,stop1],[stop2,end1],[end2,[-7052.4,-245]],[[-7052.4,-245],[-7083,-252.5]],
    [[-7083,-252.5],sw],[sw,nw]])fence(c,a,b,2.34,'slab','#b2ab9e');
  gateLeaves(c,stop1,stop2,2.14,snow);
  gateLeaves(c,end1,end2,2.14,snow);
  // Interior division between the service buildings and the sport ground.
  fence(c,p(86.55,49),p(86.3,79.3),1.55,'bars','#576366');
  fence(c,p(86.55,49),p(90.24,49),1.55,'bars','#576366');
  fence(c,p(110,53),p(138,53),1.55,'bars','#576366');
}

function stop(c){
  // OSM stop 4055041716 «Больница», name predating the site's present use.
  // Three enclosed sides and a faded A on the corrugated roof, August 2025.
  const q=local(-7125.1,-423.85,1.815),r=q.rect(0,0,5.06,2.01),Y=baseOf(c,r);
  const f=frames(r,Y),rust=paint('#775347'),dull=paint('#737f7d');
  pad(c,q.rect(-.16,-1.08,5.22,2.16),'#9a9284',.094);
  for(let i=1;i<4;i++){
    const w=f[i];
    block(c.b,w,0,w.length,-.24,2.42,-.076,.034,dull);
    c.collision.insert([box(w,0,w.length,-.095,.05)]);
    block(c.b,w,0,w.length,-.26,.31,-.103,.065,pale);
    for(const s of [.051,w.length-.051])block(c.b,w,s-.05,s+.05,.25,2.5,-.13,.089,pitch);
    c.detail(n=>{
      for(let s=.16;s<w.length;s+=.115)block(n,w,s,s+.018,.31,2.33,-.084,.05,tone(dull,.68));
    });
  }
  gable(c,r,Y,2.382,.59,'#654b42','#776757',0,0,.163);
  const P=f[0].point;
  for(let j=0;j<15;j++){
    const x=.08+j*.34;
    beam(c.b,P(x,2.963,-.96),P(x,2.335,.153),.061,.04,j%2?rust:dull);
  }
  const letter=(u,d)=>P(2.48+u,2.45+d*.566,-d);
  for(const side of [-1,1])beam(c.b,letter(side*.31,.04),letter(0,.875),.062,.046,trim);
  beam(c.b,letter(-.19,.36),letter(.19,.36),.055,.055,trim);
  block(c.b,f[2],.22,4.85,.403,.5,.04,.45,paint('#655648'));
  for(const s of [.44,2.3,4.53])block(c.b,f[2],s,s+.08,-.18,.415,.16,.37,metal);
  const sign=f[0],s=-.15;
  block(c.b,sign,s-.05,s+.05,-.25,3.93,-.04,.061,metal);
  block(c.b,sign,s-.319,s+.319,2.979,3.91,.04,.102,blue);
  plane(c.b,sign,s-.27,s+.27,3.2,3.799,.123,snow);
  plane(c.b,sign,s-.216,s+.216,3.423,3.636,.136,pitch);
  for(let i=0;i<4;i++)plane(c.b,sign,s-.196+.103*i,s-.12+.103*i,3.52,3.6,.152,snow);
  for(const t of [-.144,.144])plane(c.b,sign,s+t-.033,s+t+.033,3.38,3.43,.15,pitch);
}

function bench(c,a,b){
  const f=wallFrame(a,b,baseOf(c,[a,b])),n=f.length;
  for(const s of [.18,n-.18]){
    block(c.b,f,s-.06,s+.06,-.18,.51,-.09,.34,metal);
    block(c.b,f,s-.04,s+.04,.5,.98,-.095,-.028,metal);
  }
  const timber=paint('#9d7355');
  for(let j=0;j<3;j++)block(c.b,f,0,n,.465,.53,.005+j*.145,.134+j*.145,timber);
  for(let j=0;j<2;j++)block(c.b,f,0,n,.648+j*.183,.81+j*.183,-.042,.044,timber);
}

function flowerbed(c,polygon){
  const pts=polygon.map(([u,v])=>p(u,v));
  pad(c,pts,'#856852',.06);
  walk(c,[...pts,pts[0]],.252,'#b7d3d5',.093);
  c.detail(n=>{
    const centre=pts[0].map((_,i)=>pts.reduce((s,a)=>s+a[i],0)/pts.length);
    const leaf=paint('#697a44'),blooms=['#e5bd86','#bc665a','#d79c39','#f6edc2'].map(paint);
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length];
      for(let j=0;j<16;j++){
        const x=mix(mix(a,b,(j+.42)/16),centre,.17+.21*Math.sin(j*3.7)**2);
        const [u,y,v]=point(c,x,.069),h=.166+.091*Math.cos(i*3+j);
        const top=[u,y+h+.089,v],color=blooms[(i+j*7)%4];
        for(let k=0;k<3;k++){
          const t=k*2*Math.PI/3;
          n.face([u-.06,y,v],[u+.07,y,v+.06],[u+.21*Math.cos(t),y+h,v+.21*Math.sin(t)],leaf);
          n.face(top,[u+.086*Math.cos(t),top[1]-.034,v+.086*Math.sin(t)],
            [u+.086*Math.cos(t+2.094),top[1]-.034,v+.086*Math.sin(t+2.094)],color);
        }
      }
    }
  });
}

function streetWires(c){
  const posts=[[1,-28.19],[23,-28.42],[50.1,-28.35],[78,-27.82],[109.4,-26.91]];
  const high=posts.map(([x,z])=>{
    const [a,b]=p(x,z),y=c.at(a,b);
    beam(c.b,[a,y-.17,b],[a,y+7.6,b],.187,.185,paint('#7a6c5f'));
    const P=(s,H)=>[a-s*.298,y+H,b+s*.955];
    beam(c.b,P(-.45,7.25),P(.45,7.25),.096,.081,metal);
    for(const s of [-.33,.33])beam(c.b,P(s,7.27),P(s,7.46),.085,.087,pitch);
    return P;
  });
  c.detail(n=>{
    for(let i=1;i<high.length;i++)for(const s of [-.33,.33]){
      const pos=t=>{
        const x=mix(high[i-1](s,7.46),high[i](s,7.46),t);
        x[1]-=2.4*t*(1-t);
        return x;
      };
      for(let j=0;j<8;j++)beam(n,pos(j/8),pos((j+1)/8),.022,.022,pitch);
    }
  });
}

function entranceYard(c){
  const drive='#928d82',curb='#d8ddd5';
  // Approach to the bus loop and the two internal drives. All courtyard
  // paving is draped on the same reshaped surface as the clinic.
  pad(c,[[-7128.4,-418.6],[-7123.1,-424.25],[-7116.4,-427],[-7101,-423.5],[-7090,-417.7],
    [-7078,-402.45],[-7076,-396.4],[-7116.8,-406.6],[-7129.9,-412.5]],'#888981',.079);
  pad(c,[p(17,-30.39),p(35.99,-29.98),p(35.99,-40.69),p(22.62,-38.22)],drive,.072);
  walk(c,[p(39.5,-42.28),p(40.13,-29.34),p(40.42,-4.39)],6.26,drive,.079);
  for(const u of [37.22,43])walk(c,[p(u,-41.01),p(u,-30.27),p(u,-8.05),p(u+(u<40?-1:1)*1.62,-6.9)],.19,curb,.108);
  walk(c,[p(36.02,-40.15),p(36.43,-30),p(36.68,-7.56)],1.1,'#b1a997',.082);
  walk(c,[p(37.5,-42),p(37.81,-30.03),p(37.84,-7.5)],.087,'#f0e4c8',.118);
  walk(c,[p(-3,-4.37),p(82,-4.37)],5.94,drive,.084);
  walk(c,[p(-3.6,-3.86),p(-3.6,18.27),p(-1.01,21.85),p(46,21.85),p(55.65,25.19),p(83,25.19)],5.31,drive,.056);
  for(const u of [5,75.3,40.15])pad(c,p.rect(u-3.82,-2.19,u+3.82,.01),'#c0bcb0',.097);
  pad(c,p.rect(80.4,-5.57,94.85,25.22),drive,.085);
  pad(c,p.rect(63.5,15.74,80.42,24.3),drive,.046);
  pad(c,p.rect(1,15.71,49.97,20.08),drive,.046);
  walk(c,[p(77.9,25.2),p(77.9,74.2)],1.38,'#c9c3b3',.073);
  walk(c,[p(47.96,21.7),p(47.96,40)],1.99,'#c8c1ad',.073);
  walk(c,[p(67.77,37),p(67.77,64)],1.38,'#bdb9ae',.071);
  for(const bed of [
    [[22,-19],[32,-19],[28,-14]],[[30,-13],[35,-20],[35,-10]],
    [[45,-20],[50,-13],[45,-10]],[[51,-19],[61,-19],[55,-14]],
  ])flowerbed(c,bed);
  for(const [u,v]of [[-7,-14],[4,-21],[23,-9.5],[34,-23],[46,-23],[72,-18],[92,-8],
    [92,29],[19,32],[70,35],[70,62],[23,67]])pole(c,p(u,v),v<0?1.93:-1.24);
  for(const [u,v] of [[9,25.8],[36,26.7],[17,34.9],[29.6,34.9],[10,65.2],[38,65.2],[58,65.2]])bench(c,p(u+2.5,v),p(u,v));
  streetWires(c);
}

function sportCourt(c){
  // A modest outdoor court and a running loop are visible on the later
  // aerial. No building occupies the old 290464020 outline beside them.
  const mid=40.78,depth=50.42,at=(s,q)=>p(mid+s,depth+q);
  const y=c.at(...at(0,0)),P=(s,q,h=.08)=>{const [x,z]=at(s,q);return [x,y+h,z];};
  const stroke=paint('#e0dbcd');
  const slab=(path,h,col)=>c.polygon(c.paving,[path],y+h,paint(col));
  const line=(a,b,t=.09,height=.117,col=stroke)=>beam(c.b,P(...a,height),P(...b,height),t,.019,col);
  const oval=(radius)=>{
    const pts=[];
    for(const side of [1,-1])for(let i=0;i<=18;i++){
      const angle=Math.PI*(i/18-.5);
      pts.push([side*(14.68+Math.cos(angle)*radius),side*Math.sin(angle)*radius]);
    }
    return pts;
  };
  slab(p.rect(mid-26.6,depth-11.65,mid+26.62,depth+11.65),.047,'#aca797');
  for(const [r,h,color] of [[9.97,.057,'#686c79'],[9.76,.068,'#424552'],[8.38,.079,'#727581'],[8.23,.09,'#c1b9a8']])
    slab(oval(r).map(([x,z])=>at(x,z)),h,color);
  slab(p.rect(mid-15.78,depth-7.79,mid+15.78,depth+7.79),.102,'#754d54');
  for(const x of [-14.73,0,14.73])line([x,-7.1],[x,7.1]);
  for(const z of [-7.1,7.1])line([-14.73,z],[14.73,z]);
  const arc=(x,r,a,b)=>{
    const pos=t=>[x+Math.cos(t)*r,Math.sin(t)*r];
    for(let j=0;j<24;j++)line(pos(a+(b-a)*j/24),pos(a+(b-a)*(j+1)/24),.068);
  };
  arc(0,1.79,0,Math.PI*2);
  for(const s of [-1,1]){
    for(const z of [-2.35,2.35])line([s*14.73,z],[s*9.72,z]);
    line([s*9.72,-2.35],[s*9.72,2.35]);
    arc(9.72*s,1.81,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2);
    const support=paint('#455968'),red=paint('#ab5540');
    beam(c.b,P(16.28*s,0,.05),P(16.28*s,0,3.3),.144,.144,support);
    beam(c.b,P(16.28*s,0,2.01),P(14.21*s,0,3.12),.114,.114,support);
    beam(c.b,P(16.28*s,0,3.28),P(13.97*s,0,3.28),.15,.15,support);
    beam(c.b,P(13.94*s,-.91,3.43),P(13.94*s,.91,3.43),.096,1.06,trim);
    for(const q of [-1.48,1.48]){
      beam(c.b,P(14.73*s,q,.08),P(14.73*s,q,2.08),.081,.081,snow);
      beam(c.b,P(14.73*s,q,2.08),P(15.59*s,q,.08),.061,.061,snow);
    }
    beam(c.b,P(14.73*s,-1.5,2.08),P(14.73*s,1.5,2.08),.081,.081,snow);
    c.detail(b=>{
      const rim=j=>P((13.63+.235*Math.cos(Math.PI*j/6))*s,.235*Math.sin(Math.PI*j/6),3.06);
      for(let j=0;j<12;j++)beam(b,rim(j),rim(j+1),.044,.047,red);
      beam(b,rim(0),P(s*13.95,0,3.06),.058,.051,red);
      for(let j=0;j<13;j++){
        const z=-1.48+.247*j;
        beam(b,P(14.73*s,z,2.08),P(15.59*s,z,.106),.014,.014,pale);
      }
    });
  }
  // Roofed rest spot between the court and the ward.
  const r=p.rect(22.67,24.64,31.55,30.51),base=baseOf(c,r);
  const f=frames(r,base)[0];
  pad(c,r,'#b6afa1');
  for(const x of [.15,4.47,8.71])for(const z of [-.17,-5.68])block(c.b,f,x-.076,x+.076,-.19,2.7,z-.07,z+.07,pale);
  gable(c,r,base,2.73,.42,'#e1ded1','#bab6a9',0,0,.23);
  bench(c,p(24,25.51),p(30,25.51));
}

export function clinicYard(c){
  fenceLine(c);
  stop(c);
  entranceYard(c);
  sportCourt(c);
}
