// Openings in the surveyed apartment walls. All coordinates are in a wall's
// local axes. Keep the glass, reveals and sill even when detail cells are off.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { newtownPane, faceTile, callBox, condenser, notices, numberSlot, ironDoor } from './newtown_faces.js';
import { paint, tone, surface, entry, shadow, metal, zinc, trim } from './newtown_forms.js';

// Sweep horizontal courses around the windows, including through the joints of
// prefabricated panels. Use the wall origin for the UVs of every cut fragment.
export function course(batch,f,a,r,y,t,d,fill){
  const holes=f.openings.filter(([l,h,b,u])=>l<r&&a<h&&b<t&&y<u);
  if(!holes.length){surface(batch,f,a,r,y,t,d,fill);return;}
  const cuts=new Set([y,t]);
  for(const [,,b,u] of holes){
    if(b>y)cuts.add(b);
    if(u<t)cuts.add(u);
  }
  holes.sort((a,b)=>a[0]-b[0]);
  let start=y;
  for(const end of Array.from(cuts).sort((a,b)=>a-b)){
    if(end-start<.0001)continue;
    let x=a;
    for(const [l,h,b,u]of holes)if(b<end&&u>start){
      if(l-x>.0001)surface(batch,f,x,l,start,end,d,fill);
      x=Math.max(h,x);
    }
    if(r-x>.0001)surface(batch,f,x,r,start,end,d,fill);
    start=end;
  }
}

export function glazing(c,f,u,y,w,h,n,seed,frame,d,kind,cross=false){
  const a=u-w/2,r=u+w/2,t=y+h,post=n>3?.046:.069,edge=Math.min(.078,w*.108);
  const stride=(w-2*edge+post)/n;
  plane(c.b,f,a,r,y,t,d,paint(frame));
  for(let i=0;i<n;i++){
    const x=a+edge+stride*i;
    // Adjacent leaves in a large glazed loggia share one view of the sky,
    // with occasional blinds or curtains behind individual panes.
    newtownPane(c.panes,f,x,x+stride-post,y+edge,t-edge,d+.014,seed*233+i*71,kind);
  }
  if(cross)plane(c.b,f,a+edge,r-edge,t-h*.289-.026,t-h*.289+.026,d+.031,paint(frame));
}

export function room(c,f,u,y,w,h,n,seed,frame,cross=false,kind='room'){
  const p=f.point,b=c.b,a=u-w*.5,r=u+w*.5,t=y+h,d=kind==='stair'?-.185:-.143;
  f.openings.push([a,r,y,t]);
  // The opening widens slightly towards the outside. A separate sloping metal
  // sill closes the lower reveal and casts a short shadow under the drip edge.
  const angle=.027;
  for(const [x,k]of [[a,1],[r,-1]]){
    b.quad(p(x,y),p(x,t),p(x+k*angle,t-angle,d),p(x+k*angle,y,d),f.jamb);
  }
  b.quad(p(a,t),p(r,t),p(r-angle,t-angle,d),p(a+angle,t-angle,d),f.lintel);
  b.quad(p(a,y,d),p(r,y,d),p(r+.024,y-.034,.086),p(a-.024,y-.034,.086),tone(frame,.83));
  plane(b,f,a-.024,r+.024,y-.073,y-.034,.086,paint(frame));
  glazing(c,f,u,y,w-2*angle,h-angle,n,seed,frame,d,kind,cross);
  c.detail(q=>{
    plane(q,f,a-.014,r+.014,y-.115,y-.062,.009,f.lintel);
    if(y<2.4&&kind==='room'&&seed%9===1){
      const col=paint('#505355');
      for(let x=a+.121;x<r-.095;x+=.14)plane(q,f,x-.012,x+.012,y+.01,t,.018,col);
      for(const v of [y+.18,t-.19])plane(q,f,a-.015,r+.015,v-.018,v+.018,.03,col);
    }
  });
}

// Match the shared thresholds on sloping approach slabs. The door skin and
// the light under its canopy have to move together with the two jambs.
export function porch(c,f,u,y,w,h,colour,d,old,blue,board){
  const a=u-w/2,r=u+w/2,b=c.b;
  for(const x of [a,u,r,a-.375,r+.375]){
    const edge=x<a||x>r;
    const [px,py,pz]=f.point(x,0,d+(edge?.787:.145));
    y=Math.max(y,c.at(px,pz)-py+(edge?.035:.113));
  }
  entry(c,f,u,y,w,h,colour,d,true);
  const t=y+h,iron=paint(colour),dark=tone(iron,.6);
  const hood=blue?paint('#476a80'):old?paint('#938474'):zinc;
  const l=a-.41,v=r+.41;
  // Slim sheet-metal edging over the concrete slab.
  plane(b,f,l,v,t+.213,t+.334,d+1.425,hood);
  b.quad(f.point(l,t+.334,d+1.425),f.point(v,t+.334,d+1.425),f.point(v,t+.431,d+.006),f.point(l,t+.431,d+.006),tone(hood,1.08));
  for(const x of [l,v]){
    b.quad(f.point(x,t+.213,d+1.425),f.point(x,t+.334,d+1.425),f.point(x,t+.431,d+.006),f.point(x,t+.213,d+.006),hood);
  }
  for(const [left,right]of w>1.23?[[a,u-.024],[u+.024,r]]:[[a,r]]){
    faceTile(c.panes,f,left+.024,right-.024,y+.024,t-.018,d+.166,ironDoor,tone(iron,1.425));
  }
  if(board){
    const x=a-.398;
    block(b,f,x-.274,x+.274,y+1.172,y+1.563,-.003,.084,metal);
    faceTile(c.panes,f,x-.255,x+.255,y+1.188,y+1.545,.099,notices);
  }
  if(!old)faceTile(c.panes,f,u-.255,u-.091,y+.913,y+1.231,d+.244,callBox);
  c.detail(q=>{
    for(const x of [a-.07,r+.07]){
      plane(q,f,x-.039,x+.039,y+.009,t+.068,d+.158,dark);
      for(const v of [y+.26,t-.28])plane(q,f,x-.021,x+.022,v-.075,v+.075,d+.177,zinc);
    }
    for(const x of [a-.19,r+.19]){
      block(q,f,x-.06,x+.06,t-.38,t-.152,-.009,d+.094,metal);
    }
    // Canopy lamp with a dark weather cover, wiring and access panel.
    block(q,f,u-.168,u+.168,t+.038,t+.115,d+.112,d+.21,metal);
    plane(q,f,u-.128,u+.128,t+.042,t+.098,d+.221,paint('#f0d6a0'));
    if(!old)block(q,f,u-.265,u-.08,y+.904,y+1.24,d+.162,d+.226,metal);
    plane(q,f,l,v,t+.16,t+.192,d+1.41,shadow);
    if(blue)for(const x of [a-.235,r+.235]){
      beam(q,f.point(x,y-.03,d+.68),f.point(x,t+.168,d+.68),.068,.068,hood);
    }
  });
  return y;
}

export function gasLine(c,f,h,drop){
  // The stairwell panes are half a storey out of phase. Route the line
  // above their heads instead of across the glass. Resolve the cuts now,
  // before the hall detail batch is assembled on demand.
  const lifts=f.openings.filter(([a,r,y,t])=>y<h+.082&&t>h-.082&&r-a<2.31).sort((a,b)=>a[0]-b[0]);
  c.detail(q=>{
    const color=paint('#b7a373'),end=drop?f.length-.632:f.length;
    let start=-.12;
    for(const [a,r,,t]of lifts){
      const l=a-.139,v=r+.139,y=t+.179;
      block(q,f,start,l,h-.036,h+.036,.094,.158,color);
      for(const x of [l,v])block(q,f,x-.036,x+.036,h-.036,y+.036,.094,.158,color);
      block(q,f,l,v,y-.036,y+.036,.094,.158,color);
      start=v;
    }
    block(q,f,start,end+(drop?0:.12),h-.036,h+.036,.094,.158,color);
    for(let u=.63;u<end-.09;u+=3.85){
      if(lifts.some(([a,r])=>a-.20<u&&u<r+.2))continue;
      block(q,f,u-.024,u+.024,h-.06,h+.053,0,.172,metal);
    }
    if(drop){
      const [x,y,z]=f.point(end,0,.136);
      const low=Math.min(h-.21,c.at(x,z)-y);
      block(q,f,end-.036,end+.036,low,h+.023,.094,.161,color);
      block(q,f,end-.058,end+.058,low+.85,low+1.032,.07,.19,metal);
    }
  });
}

// The street number reuses the same glyphs as the taller panel blocks.
export function address(c,f,x,y,text){
  const w=text.length*.165+.091,l=x-w/2,r=x+w/2;
  block(c.b,f,l-.017,r+.017,y-.153,y+.153,0,.098,paint('#244861'));
  for(const [k,ch]of [...text].entries()){
    const u=r-.0455-.165*k;
    faceTile(c.panes,f,u-.165,u,y-.134,y+.134,.113,numberSlot(ch),undefined,false,1);
  }
}

export function airUnit(c,f,x,y,back=.02){
  const r=x+.434,l=x-.434,d=back+.35;
  block(c.b,f,l,r,y,y+.634,back,d,trim);
  faceTile(c.panes,f,l+.022,r-.022,y+.021,y+.613,d+.016,condenser);
  c.detail(q=>{
    for(const u of [x-.298,x+.298])block(q,f,u-.023,u+.023,y-.053,y+.021,0,d,metal);
    beam(q,f.point(r-.053,y-.02,back+.113),f.point(r+.196,y-.063,.018),.027,.026,zinc);
  });
}

export function dish(c,f,u,y,d){
  c.detail(b=>{
    const p=f.point,centre=p(u,y,d+.36);
    const edge=v=>p(u+.335*Math.cos(v),y+.354*Math.sin(v),d+.448-.114*Math.sin(v));
    for(let k=0;k<14;k++)b.face(centre,edge(k*Math.PI/7),edge((k+1)*Math.PI/7),paint('#d3d0c6'));
    beam(b,p(u,y-.24,d),centre,.058,.05,metal);
    beam(b,edge(-Math.PI/2),p(u,y-.12,d+.728),.026,.024,metal);
    block(b,f,u-.046,u+.046,y-.148,y-.063,d+.691,d+.779,zinc);
  });
}

// Flower box on the end joinery at Победы, 74 (Google 07.2013).
export function flowers(c,f,x,y,d){
  c.detail(q=>{
    block(q,f,x-.543,x+.543,y,y+.195,d,d+.234,paint('#8c4930'));
    block(q,f,x-.561,x+.561,y+.167,y+.225,d-.014,d+.245,paint('#573f2e'));
    for(let i=0;i<19;i++){
      const u=x-.486+.054*i,v=y+.29+.046*(i*3%5),off=d+.123+.098*Math.sin(i*7.34);
      const p=(s,t)=>f.point(u+s,v+t,off);
      q.face(p(-.074,.014),p(.096,.059),f.point(u,y+.185,d+.128),paint(i%2?'#64723f':'#4c592e'));
      if(i%3===1)q.quad(p(-.05,-.043),p(.046,-.031),p(.056,.047),p(-.028,.061),paint(i%2?'#b74634':'#d66847'));
    }
  });
}
