import { block, plane } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, tone, levels, xz, solid, frames, light } from './newtown_forms.js';
import { place, pickets, site, strip, lumber, weeds } from './city_westwood_yard.js';

const wood=['#493a31','#56463a','#594237','#553c31','#6b5042','#493a31'].map(paint);
const grey=['#625951','#74685d','#797067','#665a50','#8b7d72','#53463c'].map(paint);
const beamEnd=paint('#463528'),gap=paint('#28221e'),plaster=paint('#b4a796');

// 29 Kalinina. The 2025 panorama still shows the pale infill and a strip
// of shingles above it. The eastern gable has daylight between the rafters.
export function kalininaRuin(c,ring){
  const Y=levels(c.at,ring).mean,eave=2.495;
  const F=solid(c,ring,Y,eave,'#56382d','b',.22,'#574e44');
  const b=c.b,f=F[1],w=f.length,L=F[0].length,p=f.point;
  for(const wall of F){
    for(const x of [.079,wall.length-.079])block(b,wall,x-.053,x+.053,.158,eave,-.046,.073,wood[0]);
    block(b,wall,0,wall.length,eave-.173,eave,.011,.108,beamEnd);
    c.detail(n=>{
      for(let x=.164;x<wall.length-.119;x+=.169){
        plane(n,wall,x-.083,x+.074,.211,eave-.177,.018,wood[Math.floor(x*17)%6]);
      }
      for(const y of [.29,2.152])plane(n,wall,0,wall.length,y,y+.068,.034,wood[2]);
    });
  }
  for(const [wall,u] of [[f,w*.581],[F[2],1.72],[F[0],5.11]]){
    light(c,wall,u,.604,.999,1.346,2,3,'#8a8e80',.053,true);
    block(b,wall,u-.629,u+.629,1.944,2.083,.059,.187,paint('#837b6a'));
    plane(b,wall,u-.439,u-.019,.697,1.414,.129,gap);
  }
  const cross=(u,y,d=0)=>p(u,y,-d);
  const high=3.025;
  const q=(t,z,dy=0)=>{
    const sag=.45*Math.sin(Math.PI*z/L);
    const rise=high*(1-Math.abs(2*t-1));
    return cross((w+.6)*t-.3,eave-.076-sag*.28+rise*(1-sag/high)+dy,z);
  };
  for(const z of [0,L]){
    for(const [y,l] of [[eave+.027,0],[eave+1.006,1.31]])beam(b,cross(l,y,z),cross(w-l,y,z),.169,.153,beamEnd);
    for(const t of [.23,.49,.71]){
      const u=t*(w+.6)-.3;
      beam(b,cross(u,eave-.072,z),q(t,z),.129,.137,beamEnd);
    }
    const patch=(x,v)=>cross(x,eave+v,z===0?.061:L-.06);
    b.quad(patch(.41,.083),patch(w-1.104,.049),patch(w-1.17,.919),patch(1.407,.889),plaster);
    b.quad(patch(1.681,1.07),patch(w-1.563,1.07),patch(w-2.125,1.543),patch(2.368,1.709),tone(plaster,.84));
    for(const m of [1.898,2.713,4.409,5.921])beam(b,patch(m,.143),patch(m+.081,.85),.038,.043,wood[4]);
  }
  for(const z of [-.199,1.09,2.385,3.655,4.95,6.235,7.566,8.949,L+.09]){
    for(const end of [0,1])beam(b,q(end,z),q(.5,z),.128,.143,beamEnd);
    if(z>2&&z<L)beam(b,q(.018,z,-.054),q(.981,z,-.054),.111,.106,wood[1]);
  }
  for(let i=0;i<8;i++){
    const a=i*L/8,d=(i+1)*L/8;
    beam(b,q(.5,a,-.06),q(.5,d,-.06),.186,.162,wood[0]);
    for(const t of [.11,.31,.648,.871]){
      if(t<.5&&i%4<2)continue;
      beam(b,q(t,a,-.037),q(t,d,-.037),.088,.071,grey[0]);
    }
  }
  // Patches follow the sag of the ridge. Leave holes across the nearer
  // right-hand slope and at the collapsed western end of the building.
  for(const s of [0,1])for(let row=0;row<7;row++)for(let j=0;j<10;j++){
    if(!s&&(j<4&&row<4||j===4&&row<2||j>6&&row<5||j===9))continue;
    if(s&&(row<2&&j>5||row<5&&j===8||row===4&&j===6))continue;
    const t=.5+(s?1:-1)*(7-row)/14,u=.5+(s?1:-1)*(6-row)/14;
    const z=-.291+j*(L+.5)/10,r=z+(L+.5)/10-.018;
    const v=.083+.016*Math.sin(5.65*j+row*2);
    const color=grey[(j+3*row+Math.floor(j*row/7))%6];
    b.quad(q(t,z,v),q(u,z,v-.026),q(u,r,v-.037),q(t,r,v+.009),color);
    if(j%3===2)c.detail(n=>beam(n,q(t,z,v+.015),q(t,r,v+.018),.038,.036,tone(color,.66)));
  }
  beam(b,q(.085,-.157,-.051),q(.272,1.442,-.166),.075,.093,grey[1]);
  // The stack at the road edge is particularly clear looking south-west
  // from the first 2025 camera north of the crossroads.
  lumber(c,site(-4102.95,1828.37,105.8,5.62,1.348),5);
  weeds(c,site(-4107.96,1835.42,106.8,14.61,3.94),176,true);
  weeds(c,site(-4115.68,1827.48,17.35,9.1,2.73),68);
  weeds(c,site(-4116.57,1840.52,18.43,5.13,2.617),102,true);
  weeds(c,site(-4112.23,1839.64,98.4,3.095,1.839),43);
}

function debris(c,f,l,r,d,shift,rows){
  const p=(u,v,y)=>place(c,xz(f.point(u,0,-v)),y);
  const b=c.b;
  for(let i=0;i<rows;i++){
    const z=d+.386*Math.sin(i*5.3),h=.071+i*.064;
    const a=l+.44*Math.sin(i*5.73),k=r-.49*Math.cos(i*.93);
    beam(b,p(a,z,h),p(k,z+shift+.51*Math.cos(i*4.6),h*.56+.11),.139,.085,grey[i%6]);
  }
}

// The long wing and plank lean-to beside the house used to reach the
// cross street. The later aerial shows a much smaller, broken outline.
export function collapsedWing(c,ring){
  const f=frames(ring,0)[3],b=c.b;
  const p=(u,v,h)=>place(c,xz(f.point(u,0,-v)),h);
  const line=(u,v,h,x,z,k,mat)=>beam(b,p(u,v,h),p(x,z,k),.133,.14,mat);
  line(1.607,1.972,.136,11.55,2.018,.139,wood[1]);
  line(10.751,.924,.109,10.783,6.184,.116,wood[2]);
  line(7.592,2.391,1.264,11.526,4.111,.117,wood[4]);
  for(const x of [2.104,4.374,6.482]){
    line(x,2.384,-.112,x+.128,2.235,1.412-.085*x,wood[0]);
  }
  // A leaning remnant still has individually split and missing boards.
  for(let i=0;i<26;i++){
    if(i===4||i===8||i===15||i===23)continue;
    const u=1.954+i*.188,h=1.571-.036*i+.132*Math.cos(i*7.72),v=2.31-.062*Math.sin(i*2.4);
    b.quad(p(u,v,.034),p(u+.169,v,.034),p(u+.283,v-.33,h-.059),p(u+.126,v-.33,h),grey[i%6]);
  }
  line(2.031,2.198,1.127,6.643,2.131,.647,wood[2]);
  for(let i=0;i<9;i++){
    const u=4.283+i*.57,v=.876+Math.sin(i*3)*.147;
    b.quad(p(u,2.32,v),p(u+.562,2.36,v+.03),p(u+.949,4.923,.225),p(u+.284,4.923,.147),grey[(i+2)%6]);
  }
  debris(c,f,1.026,5.311,4.267,.114,6);
  debris(c,f,6.589,11.847,3.894,-1.823,8);
  debris(c,f,9.664,12.01,5.845,-3.104,7);
  c.collision.insert([strip(f,1.87,6.884,-2.617,-1.81)]);
  weeds(c,strip(f,.084,13.64,-1.762,-.092),123,true);
  weeds(c,strip(f,10.213,13.178,-7.19,-2.964),62);
}

// By the rail crossing: a low timber trace under the trees. No complete
// roof is discernible in either recent overhead view.
export function crossingThicket(c,ring){
  const f=frames(ring,0)[0];
  const point=(u,d)=>xz(f.point(u,0,d));
  pickets(c,point(.267,1.326),point(6.381,1.326),.836,'old',{wear:2.37,broken:true,top:'square'});
  pickets(c,point(10.167,1.165),point(13.649,.91),.715,'dark',{wear:1.76,broken:true,top:'square'});
  debris(c,f,6.927,11.283,1.227,2.416,4);
  debris(c,f,3.639,6.379,4.063,-3.11,3);
  for(const [u,d,r,h] of [[.86,-4.51,.177,.471],[11.37,-1.11,.222,.552],[8.397,-5.15,.153,.324]]){
    const [x,z]=point(u,d),y=c.at(x,z);
    shell(c.b,x,z,y-.104,y+h,r*1.081,r,wood[2],7);disc(c.b,x,z,y+h,r,grey[4],7);
  }
  weeds(c,strip(f,-2.37,15.047,-1.421,3.036),221);
  weeds(c,strip(f,-1.243,13.773,-7.154,-2.217),172,true);
}