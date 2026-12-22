// Отдельные калитки, въезды и палисадники Чунжино и жилой улицы КамГЭС.
// Вызываются при построении ближнего двора. Все высоты отсчитываются от местной земли.
import { block, wallFrame } from './architecture.js';
import { paint, tone } from './newtown_forms.js';
import { beam } from './plant.js';

const iron=paint('#413d37'),rust=paint('#713c30'),wheat=paint('#c7ad85'),
  lime=paint('#dfdcd1'),chip=paint('#a4563b'),wine=paint('#882d2b'),
  stone=paint('#b57d5e'),cap=paint('#83413d'),blue=paint('#37658a');

// Distance along the panel and local elevation, including both ends of a leaf.
function panel(at,a,d){
  const f=wallFrame(a,d,0);
  function p(x,h,off=0){
    const v=f.point(x,h,off);
    v[1]+=at(v[0],v[2]);
    return v;
  }
  p.len=f.length;
  p.f=f;
  return p;
}
function post(b,p,u,h,col,w=.07){
  beam(b,p(u,-.075),p(u,h),w,w,col);
}
function masonry(b,p,u,h,col,roof,width=.36,peeling=false){
  const f=p.f,y=p(u,0)[1],a=width*.5;
  block(b,f,u-a,u+a,y-.12,y+h,-a,a,col);
  block(b,f,u-a-.044,u+a+.044,y+h-.035,y+h+.045,-a-.044,a+.044,col);
  block(b,f,u-a-.013,u+a+.013,y+h+.043,y+h+.109,-a-.013,a+.013,roof);
  if(peeling){
    for(const [off,v,wide]of [[-.053,.73,.2],[.05,.795,.21],[-.075,.864,.131],[-.089,.46,.128]]){
      const x=u+off,g=y+h*v;
      b.quad(f.point(x-wide*.5,g,a+.004),f.point(x+wide*.5,g,a+.004),
        f.point(x+wide*.49,g+.068,a+.004),f.point(x-wide*.32,g+.067,a+.004),chip);
    }
  }
}
// Thin wires stay double-sided, with solid steel only on the welded frame.
function rail(b,p,l,r,y,w,col){
  b.quad(p(l,y),p(r,y),p(r,y+w),p(l,y+w),col);
}
function ring(b,p,u,y,r,col,half=false){
  const end=half?6:10;
  let a=p(u+r,y),c=p(u+r-.014,y);
  for(let j=1;j<=end;j++){
    const angle=Math.PI*j/(half?6:5),dx=Math.cos(angle),dy=Math.sin(angle);
    const d=p(u+dx*r,y+dy*r),e=p(u+dx*(r-.014),y+dy*(r-.014));
    b.quad(a,d,e,c,col);a=d;c=e;
  }
}
function grid(b,p,h,col,step=.169,scroll=false){
  const n=Math.max(2,Math.round(p.len/step)),g=p.len/n;
  for(const u of [0,p.len])post(b,p,u,h,col,.043);
  for(const v of [.1,h-.055])beam(b,p(0,v),p(p.len,v),.034,.039,col);
  for(let i=1;i<n;i++){
    const x=g*i;
    b.quad(p(x-.011,.106),p(x+.011,.106),p(x+.011,h-.053),p(x-.011,h-.053),col);
  }
  for(let y=.28;y<h-.12;y+=.215)rail(b,p,0,p.len,y,.012,col);
  if(scroll)for(let i=0;i<n;i+=2)ring(b,p,(i+.5)*g,h-.184,.071,col);
}
function crest(b,p,n,h,col){
  for(let i=0;i<=n;i++)post(b,p,p.len*i/n,h+.086,col,.065);
  for(let i=0;i<n;i++){
    const a=p.len*i/n,d=p.len*(i+1)/n;
    beam(b,p(a,.146),p(d,.146),.042,.039,col);
    const count=Math.round((d-a)/.178),step=(d-a)/count;
    let prior=h-.034;
    for(let j=1;j<=count;j++){
      const x=a+step*j,top=h-.034+.148*Math.sin(j/count*Math.PI);
      b.quad(p(x-step,prior),p(x,top),p(x,top+.038),p(x-step,prior+.038),col);
      b.quad(p(x-step,prior-.229),p(x,top-.229),p(x,top-.207),p(x-step,prior-.207),col);
      if(j<count)b.quad(p(x-.011,.153),p(x+.011,.153),p(x+.011,top+.087),p(x-.011,top+.087),col);
      ring(b,p,x-step*.5,top-.137,.073,col);
      if(j%3===1)ring(b,p,x-step*.5,.234,.072,col);
      prior=top;
    }
  }
}
function sheet(b,p,l,r,h,col,edge){
  b.quad(p(l,.058),p(r,.058),p(r,h),p(l,h),col);
  const sh=tone(col,.77);
  for(let u=l+.114;u<r-.03;u+=.17)
    b.quad(p(u,.068,.009),p(u+.036,.068,.009),p(u+.036,h-.014,.009),p(u,h-.014,.009),sh);
  for(const u of [l,r])post(b,p,u,h+.048,edge,.067);
  for(const t of [.068,h])beam(b,p(l,t),p(r,t),.045,.054,edge);
}
function box(b,p,u,y,col=blue){
  let z=p(u,y)[1];
  block(b,p.f,u-.128,u+.128,z-.14,z+.147,-.011,.135,col);
  block(b,p.f,u-.15,u+.15,z+.142,z+.179,-.031,.16,tone(col,1.27));
  block(b,p.f,u-.091,u+.091,z+.059,z+.081,.134,.139,iron);
}

function kamGarden(b,at){
  // The gate to the garage and the narrower wicket are two separate openings.
  const p=panel(at,[2857.38,1877.46],[2864.25,1879.33]);
  for(const [i,u] of [-11.27,-8.69,-6.1,-3.51,-.953,.953,3.04,5.066,9.17].entries()){
    const h=[4,5,7,8].includes(i)?1.61:1.26;
    masonry(b,p,u,h,lime,lime,.36,i===4||i===5||i===7);
  }
  for(const [l,r]of [[-11.27,-.953],[.953,5.066]]){
    for(const y of [.48,.85,1.26])rail(b,p,l,r,y,.016,iron);
    for(let u=l+.41;u<r-.17;u+=.4)ring(b,p,u,1.255,.13,iron,true);
  }
  grid(b,panel(at,[2858.19,1877.68],[2857.92,1878.87]),1.65,iron,.154,true);
  grid(b,panel(at,[2862.4,1878.83],[2861.92,1880.48]),1.69,iron,.17,true);
  grid(b,panel(at,[2866.1,1879.83],[2865.75,1881.55]),1.69,iron,.17,true);
}
function kamTen(b,at){
  const f=panel(at,[2620.48,1824.03],[2630.20,1810.43]);
  crest(b,f,6,1.31,wheat);
  crest(b,panel(at,[2631.08,1809.2],[2631.52,1808.58]),1,1.38,wheat);
  crest(b,panel(at,[2631.06,1809.22],[2632.01,1810.01]),1,1.48,wheat);
}
function kamSeven(b,at){
  const p=panel(at,[2606.72,1841.61],[2607.81,1842.28]);
  grid(b,p,1.21,iron,.145,true);
  box(b,p,.58,.87,paint('#a9a298'));
  // Small metal number plate 7-1 on the open wicket.
  const y=p(.58,.86)[1];
  for(const [x,r,h,v]of [[.5,.563,.044,.059],[.548,.563,-.041,.045],[.572,.606,-.01,.003],[.639,.652,-.041,.05]])
    block(b,p.f,x,r,y+h,y+v,.136,.142,iron);
}
function kamFortyOne(b,at){
  const p=panel(at,[2817.24,1858.6],[2818.7,1858.94]);
  post(b,p,0,1.36,iron,.089);post(b,p,p.len,1.36,iron,.089);
  box(b,p,-.17,.973);
  grid(b,panel(at,[2817.28,1858.56],[2817.58,1857.36]),1.074,wheat,.098);
}
function kamTwentyNine(b,at){
  grid(b,panel(at,[2781.08,1962.15],[2787.08,1963.95]),.93,rust,.188);
  const f=panel(at,[2788.55,1964.38],[2797.8,1967.12]);
  for(const [a,d]of [[0,1.04],[1.04,3.29],[3.29,5.54],[5.54,7.68],[7.68,f.len]])
    sheet(b,f,a,d,1.69,paint('#959e9e'),rust);
  box(b,f,.51,1.146,iron);
  sheet(b,panel(at,[2787.05,1963.96],[2786.74,1965.19]),0,1.25,1.69,paint('#949d9b'),rust);
  sheet(b,panel(at,[2797.8,1967.12],[2797.8,1968.5]),0,1.38,1.69,paint('#949d9b'),rust);
}
function sunnyBed(b,at){
  // In front of the cream cottage the wire disappears behind tall yellow flowers.
  const p=panel(at,[1362.75,862.81],[1380.04,866.61]);
  for(let y=.17;y<.9;y+=.134)rail(b,p,0,p.len,y,.012,paint('#888f84'));
  grid(b,panel(at,[1362.72,862.78],[1363,861.62]),1.04,paint('#9ba296'),.115);
  const leaves=[paint('#537139'),paint('#6d803e'),paint('#738d42')],blooms=[paint('#dd9a1e'),paint('#e4b51e'),paint('#facb2a')];
  for(let i=0;i<94;i++){
    const x=.14+i*.069,h=.62+.53*Math.abs(Math.sin(x*.74))+.077*Math.cos(i*3.7),d=-.48+.22*Math.sin(i*5.2);
    b.face(p(x-.137,.054,d),p(x+.139,.054,d-.064),p(x,h,d+.068),leaves[i%3]);
    b.face(p(x-.112,h*.63,d),p(x+.148,h*.62,d),p(x,h+.038,d-.055),leaves[(i+1)%3]);
    for(let j=0;j<3;j++){
      const a=x+.063*Math.cos(j*2.37+i),v=h+.089*Math.sin(i*5.73+j);
      b.quad(p(a-.046,v,d),p(a,v+.049,d+.031),p(a+.046,v,d),p(a,v-.031,d-.015),blooms[(i+j)%3]);
    }
  }
}
function kirovaFifty(b,at){
  // The red leaves are recessed down a pair of ruts. Both blue returns stop at the hinges.
  for(const [a,d]of [[[1673.75,920.16],[1674.13,918.33]],[[1677.61,921.08],[1678.08,919.27]]]){
    const f=panel(at,a,d);
    sheet(b,f,0,f.len,1.7,paint('#9b392e'),wine);
  }
  const p=panel(at,[1656.41,929.09],[1670.90,932.41]);
  block(b,p.f,13.52,14.31,p(13.9,1.36)[1],p(13.9,1.55)[1],-.066,-.035,paint('#8c392d'));
}
function balashova(b,at){
  const teal=paint('#247479'),f=panel(at,[1820.24,1344.62],[1826.63,1346.49]);
  masonry(b,f,4.89,1.93,chip,cap,.326);
  for(const [a,d]of [[[1820.31,1344.65],[1819.67,1346.73]],[[1824.69,1345.95],[1824.17,1348.05]],
    [[1826.57,1346.48],[1826.21,1347.66]]]){
    const p=panel(at,a,d);
    sheet(b,p,0,p.len,1.84,teal,tone(teal,.66));
  }
}
// The gate at Береговая 47 is a low wall with a red iron crest and a gabled hood.
function brickFront(b,p,l,r,h,red){
  const n=Math.ceil((r-l)/3.38),fill=red?paint('#d5b47b'):paint('#c5a66e');
  const top=red?cap:paint('#726358');
  for(let j=0;j<=n;j++){
    const u=l+(r-l)*j/n;
    masonry(b,p,u,h+.395,fill,top,.346);
    if(!j)continue;
    const x=l+(r-l)*(j-1)/n;
    for(const off of [-.116,.116]){
      b.quad(p(x,-.084,off),p(u,-.084,off),p(u,.346,off),p(x,.346,off),stone);
      b.quad(p(x,.345,off),p(u,.345,off),p(u,h,off),p(x,h,off),fill);
      for(let y=.41;y<h;y+=.092){
        const t=off*1.043;
        b.quad(p(x,y,t),p(u,y,t),p(u,y+.009,t),p(x,y+.009,t),tone(fill,.72));
      }
    }
    for(const y of [.36,h,h+.325])beam(b,p(x,y),p(u,y),y>h?.034:.27,.046,top);
    const count=Math.max(3,Math.round((u-x)/.211));
    for(let i=1;i<count;i++){
      const t=x+(u-x)*i/count;
      b.quad(p(t-.012,h),p(t+.012,h),p(t+.012,h+.448),p(t-.012,h+.448),top);
      ring(b,p,t,h+.162,.071,top);
    }
  }
}
function bereg47(b,at){
  const p=panel(at,[2208.5,954.3],[2207,961.1]);
  brickFront(b,p,0,1.51,1.047,true);
  brickFront(b,p,3.46,p.len,1.047,true);
  for(const u of [1.51,3.46])post(b,p,u,2.342,wine,.13);
  let h=Math.max(p(1.51,2.311)[1],p(3.46,2.311)[1]);
  for(const sign of [-1,1]){
    const v=(u,x,y)=>p.f.point(u,h+y,x);
    const edge=-1.7+sign*1.99;
    b.quad(v(.91,edge,0),v(6.38,edge,0),v(6.38,-1.7,.613),v(.91,-1.7,.613),wine);
    beam(b,v(.91,edge,0),v(6.38,edge,0),.076,.092,cap);
    for(const u of [.91,6.38])beam(b,v(u,edge,0),v(u,-1.7,.613),.087,.103,cap);
  }
}
function bereg70(b,at){
  const p=panel(at,[2730.3,1093.4],[2749.2,1099.4]);
  brickFront(b,p,0,16.69,1.284,false);
  brickFront(b,p,18.64,p.len,1.284,false);
}
export function eastFences(b,at,id){
  switch(String(id)){
    case '401903426':kamGarden(b,at);break;
    case '401903448':kamTen(b,at);break;
    case '401903428':kamSeven(b,at);break;
    case '401903419':{
      const p=panel(at,[2696.59,1836.53],[2720.55,1848.23]);
      for(let y=.19;y<=.91;y+=.106)rail(b,p,0,p.len,y,.014,rust);
      break;
    }
    case '401903458':kamFortyOne(b,at);break;
    case '401903437':kamTwentyNine(b,at);break;
    case '412897950':sunnyBed(b,at);break;
    case '412635533':kirovaFifty(b,at);break;
    case '318318051':balashova(b,at);break;
    case '403039297':bereg47(b,at);break;
    case '403031770':bereg70(b,at);break;
  }
}

