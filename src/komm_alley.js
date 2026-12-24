// Берёзовая аллея между Коммунистической и дворами 6 и 12.
// Периметр читается на снимке сверху. Высота и чередование стоек
// восстановлены приближённо с дороги (57.800208, 58.272667, август 2025).
import {beam} from './plant.js';
import {youthPlay} from './komm_play.js';
import {point,paths} from './komm_boulevard.js';
import {block,wallFrame,renderSign} from './architecture.js';
import {paint} from './newtown_forms.js';
import {drapePolygon} from './works.js';
import {trace,ribbon} from './ne_pol_ground.js';

const rim=[[-436.1,2174.68],[-435.18,2171.54],[-433.33,2167.75],[-432.01,2165.98],
  [-430.77,2165.11],[-429.16,2165.79],[-427.85,2167.14],[-427.1,2169.49],
  [-425.18,2170.98],[-423.94,2172.74],[-420.05,2183.92],[-421.24,2184.67],
  [-434.25,2178.15],[-435.52,2176.95]];
const warm=paint('#d9d6cb'),wine=paint('#974756'),rimWhite=paint('#f2f2eb');
const seat=paint('#956142'),metal=paint('#353639'),post=paint('#272a2c'),iron=paint('#5b5d5b');
const soil=paint('#5a493a'),steel=paint('#95958c'),timber=paint('#997354'),bark=paint('#855e42');
const along=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const sd=(s,d,h)=>{const [x,z]=point(s,d);return [x,h,z]};
const ground=(c,s,d,dy=0)=>sd(s,d,c.at(...point(s,d))+dy);
const rect=(s,d,h,w)=>[[s-h,d-w],[s+h,d-w],[s+h,d+w],[s-h,d+w]].map(p=>point(...p));
const limit=(c,s,d,h,w)=>c.collision.insert([rect(s,d,h,w)]);

// Two different islands. The middle court faces the brick corner of 6/1,
// the southern court has a red surface opposite the shopping centre.
function installation(c,s0,d0,red){
  const b=c.b,y=c.at(...point(s0,d0));
  const put=(s,d,scale=1)=>point(s0+s*scale*(red?1:-.87),d0+d*scale*(red?1:.9));
  const A=(p,h=0)=>[p[0],y+h,p[1]];
  const outline=rim.map(([x,z])=>[.3134*(x+428.26)+.9496*(z-2174.96),.9496*(x+428.26)-.3134*(z-2174.96)]);
  const ring=k=>outline.map(([s,d])=>put(s,d,k));
  const wall=(k,t,h0,h1,colour)=>{
    const p=ring(k),q=ring(t);
    p.forEach((a,i)=>{
      const j=(i+1)%p.length;
      b.quad(A(a,h0),A(p[j],h0),A(q[j],h1),A(q[i],h1),colour);
    });
  };
  const pad=(scale,h,col)=>drapePolygon(c.paving,c.at,ring(scale),col,h,1.79);
  pad(1.215,.217,red?wine:paint('#65533d'));
  wall(1,1,-.215,.621,warm);
  wall(.614,.614,.22,.634,paint('#bab8ab'));
  wall(1,.614,.628,.63,rimWhite);
  pad(.62,.263,red?paint('#a0475b'):paint('#768147'));
  c.collision.insert([ring(1)]);
  const edge=(b,p,q,k,t,dy,w,h,colour)=>{
    const m=along(p,q,t);
    const a=put(...m,k),g=put(...m,k-.089);
    beam(b,A(a,dy),A(g,dy),w,h,colour);
  };
  const source=ring(1);
  outline.forEach((a,i)=>{
    if(![1,2,8,9,11,12].includes(i))return;
    const next=(i+1)%outline.length,p=source[i],q=source[next],v=outline[next];
    const steps=Math.floor(Math.hypot(p[0]-q[0],p[1]-q[1])/.154);
    const l=[.986,...(i===9||i===11?[.713]:[])];
    for(const k of l){
      beam(b,A(put(...a,k-.046),.652),A(put(...v,k-.046),.652),.481,.044,bark);
    }
    c.detail(n=>{
      for(const k of l)for(let j=0;j<steps;j++)
        edge(n,a,v,k,(j+.5)/steps,.696,k>.8?.128:.092,.05,j%3?seat:timber);
    });
  });
  // Three staggered rows of white diffusers on graphite bases.
  for(const [a,v,count,h]of [
    [[-5,-.1],[-1.18,2.14],5,3.48],[[.32,-3.46],[4.11,.84],6,3.81],
    [[-2.78,-3.09],[-.91,-.03],5,2.62]
  ]){
    for(let i=0;i<count;i++){
      const p=put(...along(a,v,i/(count-1))),rise=h-(h>3?.99:.751);
      beam(b,A(p,.217),A(p,rise),.154,.154,post);
      beam(b,A(p,rise),A(p,h),.165,.165,rimWhite);
      beam(b,A(p,h),A(p,h+.025),.171,.171,metal);
      beam(b,A(p,.258),A(p,.459),.201,.201,metal);
    }
  }
}

function seatBox(c,s,d,w=3){
  const b=c.b,h=c.at(...point(s,d)),L=w*.5;
  const p=(u,v,y)=>sd(s+u,d+v,h+y);
  for(const u of [-L+.052,L-.052]){
    beam(b,ground(c,s+u,d,-.19),p(u,0,.51),.069,.593,metal);
  }
  for(let i=-2;i<=2;i++){
    beam(b,p(-L,.122*i,.531),p(L,.122*i,.531),.113,.09,i%3?seat:bark);
  }
  limit(c,s,d,L,.3);
}

function basket(c,s,d){
  const h=c.at(...point(s,d)),p=(a,r,dh)=>sd(s+Math.cos(a)*r,d+Math.sin(a)*r,h+dh);
  const b=c.b;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,u=a+Math.PI/6;
    beam(b,p(a,.22,.092),p(a,.22,.967),.101,.095,i%3?seat:bark);
    b.face(p(a,.217,.909),p(u,.217,.909),p(0,0,.909),metal);
  }
  limit(c,s,d,.228,.228);
}

function streetLight(c,s,d,t){
  const b=c.b,p=(q,h)=>sd(s,d+t*q,c.at(...point(s,d))+h);
  beam(b,p(0,-.17),p(0,4.563),.098,.098,metal);
  beam(b,p(0,.09),p(0,.48),.147,.147,iron);
  beam(b,p(0,4.5),p(1.56,4.813),.109,.119,post);
  beam(b,p(.497,4.554),p(1.537,4.763),.106,.027,rimWhite);
  limit(c,s,d,.064,.064);
}

// Paired, slatted entrance portal. The main opening remains unobstructed.
function portal(c,s,d){
  const b=c.b,h=c.at(...point(s,d)),p=(u,v,z)=>sd(s+u,d+v,h+z);
  const plank=paint('#b89a79'),inner=paint('#d9bf99');
  for(const t of [-1,1]){
    const u=t*1.973,v=t*5.036;
    beam(b,p(u,v,-.389),p(u,v,5.883),.247,.345,plank);
    beam(b,p(u,-v,-.389),p(u,-v,5.883),.247,.345,plank);
    beam(b,p(u,-v,5.872),p(u,v,5.872),.239,.241,plank);
    for(let i=0;i<6;i++)beam(b,p(-1.96,v,.78+i*.882),p(1.96,v,1.19+i*.882),.165,.179,plank);
    const a=wallFrame(point(s+u,d+v),point(s+u,d-v),h);
    block(b,a,-.062,1.896,-.388,5.78,-.112,.127,timber);
    c.detail(n=>{
      for(let i=0;i<51;i++)block(n,a,-.09,1.921,i*.118-.291,i*.118-.183,-.131,.157,
        i%5===0?bark:i%3?timber:plank);
    });
    limit(c,s+u,d+v-t*.91,.195,1.06);
    limit(c,s+u,d-v,.174,.175);
  }
  for(let i=-3;i<=3;i++){
    const v=i*1.29;
    beam(b,p(-2,v,5.847),p(2,v+(i%2?.54:-.54),5.847),.185,.191,plank);
    beam(b,p(-1.97,v,5.742),p(1.97,v+(i%2?.54:-.54),5.742),.092,.031,inner);
  }
  for(const v of [-1,1]){
    beam(b,p(-2,5.023*v,5.872),p(2,5.023*v,5.872),.271,.263,plank);
    limit(c,s,d+5.023*v,2,.122);
  }
  const front=wallFrame(point(s-1.973,d-2.807),point(s-1.973,d-5.08),h);
  renderSign(c.signs,front,1.309,4.968,.18,'Аллея',1.432,.59,'#8e6b4c','#f4eee3','street');
  renderSign(c.signs,front,1.309,4.51,.18,'МОЛОДЁЖИ',1.39,.273,'#8e6b4c','#f4eee3','street');
}


// Narrow planted strips break up the central footway. Every section follows
// the actual grade so that there is no gap below a long bed on the slope.
function border(c,l,r,d,tint){
  const b=c.b,edge=paint('#c9c6bd'),stem=paint('#546332'),leaf=paint('#697a34');
  const flowers=tint.map(paint);
  const p=(s,k,h)=>ground(c,s,d+k,h);
  const sections=Math.ceil((r-l)/2.1);
  for(let j=0;j<sections;j++){
    const a=l+(r-l)*j/sections,v=l+(r-l)*(j+1)/sections;
    for(const e of [-1,1]){
      beam(b,p(a,e*.95,.216),p(v,e*.95,.216),.139,.371,edge);
      beam(b,p(a,e*.95,.409),p(v,e*.95,.409),.149,.038,warm);
    }
    b.quad(p(a,-.91,.34),p(v,-.91,.34),p(v,.91,.34),p(a,.91,.34),soil);
    for(const s of [a+.34,(a+v)*.5,v-.34]){
      const h=.53+.07*Math.sin(s*13);
      for(const k of [-.49,.27]){
        b.face(p(s-.36,k-.28,.332),p(s+.39,k-.17,.35),p(s,k+.16,h+.06),leaf);
        b.face(p(s-.32,k+.411,.342),p(s+.29,k+.35,.337),p(s,k-.09,h),stem);
        const color=flowers[Math.abs(Math.round(s*11+k))%flowers.length];
        b.quad(p(s-.159,k+.04,h),p(s,k-.14,h+.03),p(s+.151,k,h+.071),p(s,k+.136,h),color);
      }
    }
  }
  for(const s of [l,r])beam(b,p(s,-1,.23),p(s,1,.23),.145,.392,edge);
  limit(c,(l+r)/2,d,(r-l)/2,1);
  c.detail(n=>{
    for(let i=0;i<(r-l)*13;i++){
      const s=l+.19+((i*.8138)%(r-l-.38)),k=.736*Math.sin(i*3.3287);
      const h=.538+.108*Math.sin(i*2.051);
      const col=flowers[(i*37+Math.floor(s*.94))%flowers.length];
      const a=p(s,k,h);
      const side=(dt,dk,y)=>sd(s+dt,d+k+dk,a[1]+y);
      n.face(side(-.172,0,-.183),side(.119,-.135,-.227),a,leaf);
      n.face(side(.009,.18,-.159),side(.117,-.121,-.231),a,stem);
      n.quad(side(-.063,-.048,.011),side(.057,-.058,.02),side(.076,.056,-.007),side(-.054,.059,.037),col);
      n.face(side(0,-.067,-.052),side(0,.065,.029),side(0,-.057,.073),col);
    }
  });
}

function shelter(c,s,d,turn){
  const b=c.b,h=c.at(...point(s,d)),p=(u,v,y)=>sd(s+u,d+turn*v,h+y);
  const dark=paint('#494340');
  for(const e of [-1,1]){
    for(const w of [-1,1])beam(b,p(e*1.82,w*1.63,-.27),p(e*1.82,w*1.63,3.06),.176,.176,dark);
    beam(b,p(-1.98,e*1.63,3.06),p(1.98,e*1.63,3.06),.202,.175,dark);
    for(let i=0;i<10;i++){
      const k=-1.56+i*.342;
      beam(b,p(e*1.81,k,-.17),p(e*1.81,k,2.993),.136,.087,timber);
    }
    limit(c,s+e*1.8,d,.13,1.71);
  }
  for(let i=-8;i<=8;i++)beam(b,p(i*.238,-1.86,3.163),p(i*.238,1.86,3.163),.182,.166,timber);
  for(const e of [-1,1])for(const k of [-.57,.06])beam(b,p(e*1.19,0,3.02),p(e*1.19,k,.633),.031,.031,metal);
  for(let i=0;i<6;i++){
    beam(b,p(-1.32,-.57+i*.12,.627),p(1.32,-.57+i*.12,.627),.102,.078,seat);
    beam(b,p(-1.32,-.58-i*.016,.68+i*.101),p(1.32,-.58-i*.016,.68+i*.101),.088,.09,timber);
  }
  limit(c,s,d-turn*.267,1.39,.385);
}

export function birchAlley(site){
  const cell=(s,d)=>site(...point(s,d));
  paths.forEach(([width,points],i)=>{
    const c=site(...points[points.length>>1]),n=Math.ceil(width/1.24);
    ribbon(c.paving,c.at,trace(points,1.29),Array.from({length:n+1},(_,i)=>width*(i/n-.5)),i===8?.075:.093+.008*(i%6),i<2?paint('#aaa89e'):paint('#adac9d'));
  });
  // Hard-standing at the north stairs, the seating terrace and the portal.
  for(const [s,d,L,w]of [[11.3,-19.3,5.52,5.9],[65.14,-9.36,11.64,11.18],
    [189.32,-3.8,7.5,4.96],[208.64,-12.21,3.76,4.82],[188,14.54,4.2,4.3],
    [378.14,6.62,17.32,3.98],[440,1.64,5,6.31]]){
    const c=cell(s,d);
    drapePolygon(c.paving,c.at,rect(s,d,L,w),paint('#aaa59a'),.144,1.67);
  }
  // Shallow ramp by the second zebra. End the rails before the side walk.
  for(const offset of [-1.68,1.68]){
    const c=cell(258,-26),p=(k,h)=>ground(c,258.96-.051*k+offset,-32.17+k,h);
    const count=7,len=11.32;
    for(let j=0;j<=count;j++){
      const x=len*j/count;
      beam(c.b,p(x,-.09),p(x,.969),.047,.047,metal);
      if(j)for(const height of [.646,.951])
        beam(c.b,p(len*(j-1)/count,height),p(x,height),.043,.044,metal);
    }
    const k=258.96+offset;
    c.collision.insert([[[k-.04,-32.17],[k+.04,-32.17],[k-.54,-20.85],[k-.62,-20.85]].map(a=>point(...a))]);
  }
  installation(cell(377,-8),377.48,-8.28,true);
  installation(cell(234,-10),234.6,-10.12,false);
  portal(cell(440,2),440,1.64);
  youthPlay(cell(124,-9),point);
  const white=['#f6efd5','#edece2','#d3d6c0'],orange=['#f79b26','#d04c32','#b22d24','#d99526'],violet=['#7f5c9c','#625294','#7568ad'];
  for(const [l,r,d,col]of [[158,182,4.08,white],[212,234,4.04,orange],[236,257,4.04,orange],
    [276,317,4.02,white],[398,435,3.46,violet]]) border(cell((l+r)/2,d),l,r,d,col);
  for(const [s,d]of [[188.32,14.04],[210.13,-12.49],[358.51,-5.21]])shelter(cell(s,d),s,d,d>0?-1:1);
  for(const [s,d,len]of [[177,9.02,3],[204,-1.21,3],[217,-1.09,3],[242,8.87,3],[263,-1.12,3],
    [283,9.03,3],[296,9.06,3],[309,9.03,3],[347,-1.07,4],[371,9.52,3],[392,9.52,4],
    [405,-1.63,3.36],[411,-1.63,3.36],[425,-1.63,3.36],[429,8.39,3.7]]){
    const c=cell(s,d);
    seatBox(c,s,d,len);
    if(s%2===1)basket(c,s+len*.5+.679,d);
  }
  for(const s of [54.3,75.4]){
    const c=cell(s,-10);
    for(const d of [-15.15,-6.5]){
      const h=c.at(...point(s,d));
      for(let j=0;j<5;j++){
        const k=(s<60?1:-1)*.131*j;
        beam(c.b,sd(s+k,d-3.52,h+.55),sd(s+k,d+3.52,h+.55),.122,.14,seat);
      }
      for(const k of [-3.31,0,3.31])beam(c.b,ground(c,s,d+k,-.22),sd(s,d+k,h+.501),.751,.249,steel);
      limit(c,s+(s<60?.27:-.27),d,.36,3.52);
    }
  }
  for(let s=16;s<435;s+=19.6){
    const d=s<100?6.41:8.938;
    if(s<350||s>395)streetLight(cell(s,d),s,d,-1);
    if((s<48||s>77)&&s>33&&Math.abs(s-212)>5)streetLight(cell(s,-1.51),s+1.1,-1.51,1);
  }
}
