// Изменившиеся участки на Кирова, Шибановской и Волжской. Направление
// улицы задаёт прежний контур. Новые стены и заборы стоят по панорамам
// августа 2025 г. и по сопоставлению с более ранней съёмкой.
import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, tone, levels, surface, frames, flat, drain, xz, mix,
  metal, zinc, glass } from './newtown_forms.js';

const plots={
  '403039301':[2,koltsova],
  '402836500':[2,orchard],
  '402836506':[3,sandPanels],
  '401706178':[2,brokenRoof],
  '412897535':[4,whiteHouse],
  '403031737':[2,newMansard],
  '400910233':[0,volga]
};
export const cityKirovaIds=new Set(Object.keys(plots));
// The outline can include an open forecourt, passage or yard. Each
// individual volume registers its own walls and stair approaches.
export const cityKirovaOpen=new Set(cityKirovaIds);

const snow=paint('#f5efe0'),pearl=paint('#e5decb'),cloud=paint('#acaea9');
const concrete=paint('#9c9689'),granite=paint('#847865'),slate=paint('#54575c');
const steel=paint('#414344'),iron=paint('#392e29'),ash=paint('#6f6559');
const wood=paint('#906e4e'),pine=paint('#c09771');
const umber=paint('#76442b'),terra=paint('#a35237');
const plain=paint('#cfc4ab'),straw=paint('#e2cba0'),gold=paint('#daa945');
const blue=paint('#2b5182'),leaf=paint('#5c7339');
const red=paint('#a92d23'),brown=paint('#644139'),charcoal=paint('#353d3c');
const TAU=2*Math.PI;
const pt=(g,u,d=0)=>xz(g.point(u,0,d));
const back=(g,u0,u1,d)=>wallFrame(pt(g,u0,d),pt(g,u1,d),g.point(0,0,0)[1]);
const height=(s,g,u,d=0)=>s.c.at(...pt(g,u,d))-s.y;
const curve=(a,b,t)=>a+(b-a)*t;
const cap=(v,a,b)=>Math.min(b,Math.max(a,v));
const planeAt=(s,g,l,r,y,t,d,col)=>plane(s.c.b,g,l,r,y,t,d,paint(col));
const piece=(s,g,l,r,y,t,a,b,col)=>block(s.c.b,g,l,r,y,t,a,b,paint(col));
const fill=(s,coords,col,lift=.047)=>drapePolygon(s.c.paving,s.c.at,coords.map(([u,d])=>s.p(u,d)),paint(col),lift,3.45);
const front=(s,l,r,d=0)=>back(s.f,l,r,d);
const side=(s,u,a,b)=>wallFrame(s.p(u,a),s.p(u,b),s.y);
const rect=(s,l,r,a,b)=>[s.p(l,b),s.p(r,b),s.p(r,a),s.p(l,a)];

function site(c,ring,index){
  const {lo,hi}=levels(c.at,ring),y=.5*(lo+hi),f=frames(ring,y)[index];
  return {c,ring,f,y,lo:lo-y-.71,hi:hi-y,p:(u,d)=>pt(f,u,d)};
}
export function cityKirovaModel(c,key,ring){
  const [index,draw]=plots[key];
  draw(site(c,ring,index));
}

const spans={
  cornerSide:[[2332.8759,1062.7353],[2326.6,1089.8]],
  cornerFront:[[2326.6,1089.8],[2310.3375,1085.135]],
  fenceTip:[[2802.7,1226.6],[2801.5,1229.6]],
  redPillars:[[2801.5,1229.6],[2821.4126,1236.9843]],
  gravelYard:[[2944.2,1289.5],[2966.3673,1299.064]],
  gravelSide:[[2944.2,1289.5],[2947.0051,1283.3163]],
  laneReturn:[[-1907.5,1300.7],[-1905.9,1294.8]],
  ruinFront:[[-1905.9,1294.8],[-1882.6,1298.4]],
  whiteFront:[[1266.7148,842.8268],[1291.1037,848.198]],
  brickFront:[[2401.6418,1115.5226],[2416.5,1119.8]],
  brickSide:[[2416.5,1119.8],[2420.995,1099.8441]],
  volgaFront:[[-1161.2169,1329.4191],[-1135.4029,1332.9497]]
};
function replaceSpan(record,span){
  const points=record[3],out=[];
  let tail=points.slice(0,2),changed=false;
  for(let j=2;j<points.length;j+=2){
    const x=points[j-2],z=points[j-1],u=points[j]-x,v=points[j+1]-z,L=Math.hypot(u,v);
    const gap=([a,b])=>Math.abs((a-x)*v-(b-z)*u)/L;
    if(L>.02&&gap(span[0])<.012&&gap(span[1])<.012){
      const t=span.map(([a,b])=>cap(((a-x)*u+(b-z)*v)/(L*L),0,1)).sort((a,b)=>a-b);
      if((t[1]-t[0])*L>.021){
        if(t[0]*L>.02)tail.push(x+u*t[0],z+v*t[0]);
        if(tail.length>=4)out.push(tail);
        tail=[x+u*t[1],z+v*t[1]];
        changed=true;
        if((1-t[1])*L<.02)continue;
      }
    }
    tail.push(points[j],points[j+1]);
  }
  if(!changed)return [record];
  if(tail.length>=4)out.push(tail);
  return out.map(q=>[...record.slice(0,3),q,...record.slice(4)]);
}

export function cityKirovaPrepare(data){
  for(const cut of Object.values(spans)){
    const [[a,b],[x,z]]=cut;
    data.fences=data.fences.flatMap(row=>{
      const p=row[3];
      if(p[0]<Math.min(a,x)-155||p[0]>Math.max(a,x)+155||
        p[1]<Math.min(b,z)-155||p[1]>Math.max(b,z)+155)return [row];
      return replaceSpan(row,cut);
    });
  }
  data.trees.push(...plantings);
}
// Въезд к № 152 и места новых скатов у № 140 и № 102 свободны
// от высоких деревьев на снимках 2025 года. Остальные посадки остаются.
export function cityKirovaKeepTree(x,z){
  return Math.hypot(x-2954.1,z-1293.7)>.178&&
    Math.hypot(x-2813.9,z-1206.8)>.178&&Math.hypot(x-2820.7,z-1213.2)>.178&&
    Math.hypot(x-2416,z-1100.5)>.178;
}

function wall(s,g,h,col,base=.31,finish='plaster',foot=granite){
  surface(s.c.stone,g,0,g.length,s.lo,base,0,foot);
  surface(s.c[finish],g,0,g.length,base,h,0,col,1.94,1.48);
}
function volume(s,l,r,a,b,h,col,base=.31,finish='plaster',foot=granite,solid=true){
  const ring=rect(s,l,r,a,b),v=frames(ring,s.y);
  for(const g of v)wall(s,g,h,col,base,finish,foot);
  if(solid)s.c.collision.insert([ring]);
  return v;
}
function siding(s,g,l,r,bot,top,col,step=.182,axis=0,d=.013){
  const dark=tone(col,.68),light=tone(col,1.129);
  s.c.detail(b=>{
    if(axis===0)for(let x=l+.048;x<r-.034;x+=step){
      plane(b,g,x-.012,x,bot,top,d,dark);plane(b,g,x,x+.011,bot,top,d+.001,light);
    }else for(let y=bot+.07;y<top;y+=step){
      plane(b,g,l,r,y-.014,y,d,dark);plane(b,g,l,r,y,y+.01,d+.001,light);
    }
  });
}
function label(s,g,u,y,text,w=1.161,h=.207){
  piece(s,g,u-w/2-.028,u+w/2+.028,y-h/2-.017,y+h/2+.017,.031,.086,blue);
  renderSign(s.c.signs,g,u,y,.098,text,w,h,'#2c5485','#fff9ef','street');
}
function segment(b,g,x,y,X,Y,d,w,col){
  const dx=X-x,dy=Y-y,k=w*.5/Math.max(.0001,Math.hypot(dx,dy)),a=dy*k,h=dx*k;
  b.quad(g.point(x+a,y-h,d),g.point(X+a,Y-h,d),g.point(X-a,Y+h,d),g.point(x-a,y+h,d),col);
}
function disk(b,g,x,y,d,rx,ry,col,span=TAU,n=20){
  const p=i=>g.point(x+rx*Math.cos(i*span/n),y+ry*Math.sin(i*span/n),d);
  const o=g.point(x,y,d);
  for(let i=0;i<n;i++)b.face(o,p(i),p(i+1),col);
}

// Width and depth are measured horizontally. Each pair in the section
// is the position and height of a change of pitch, including the eaves.
function roof(s,g,depth,section,material,end,fascia=pearl,over=.263,spacing=.493){
  const A=s.c.b,color=paint(material),edge=paint(fascia),bottom=section[0][1];
  const dark=tone(color,.688);
  const P=(pair,d)=>g.point(pair[0],pair[1],d);
  for(let j=0;j<section.length-1;j++){
    const p=section[j],q=section[j+1];
    const ou=j===0?-over/Math.hypot(q[0]-p[0],q[1]-p[1]):0;
    const ov=j===section.length-2?over/Math.hypot(q[0]-p[0],q[1]-p[1]):0;
    const a=mix(p,q,ou),b=mix(p,q,1+ov),D=depth+over;
    A.quad(P(a,over),P(b,over),P(b,-D),P(a,-D),color);
    for(const d of [0,-depth]){
      const trim=d===0?over:-D;
      beam(A,P(a,trim),P(b,trim),.097,.12,edge);
      if(end){
        const m=g.point(p[0],bottom-.005,d),n=g.point(q[0],bottom-.005,d);
        A.quad(m,n,P(q,d),P(p,d),paint(end));
      }
    }
    beam(A,P(a,over),P(a,-D),j?.114:.112,j?.102:.126,j?tone(color,1.13):edge);
    if(j===section.length-2)beam(A,P(b,over),P(b,-D),.105,.119,edge);
    if(spacing)s.c.detail(batch=>{
      const count=Math.ceil((depth+2*over)/spacing);
      for(let k=1;k<count;k++){
        const z=over-(depth+2*over)*k/count;
        beam(batch,P(a,z),P(b,z),.022,.031,dark);
      }
    });
  }
}
function sash(s,g,u,h,w,t,parts=2,col=snow,transom=false,d=0){
  const l=u-w/2,r=u+w/2,top=h+t,edge=paint(col);
  piece(s,g,l-.083,r+.083,h-.084,top+.073,d+.012,d+.081,charcoal);
  planeAt(s,g,l,r,h,top,d+.091,edge);
  const step=(w-.064)/parts;
  for(let i=0;i<parts;i++){
    const a=l+.064+i*step;
    planeAt(s,g,a,a+step-.064,h+.073,top-.064,d+.104,glass[(i*2+Math.floor(u+17))%6]||glass[0]);
  }
  piece(s,g,l-.114,r+.111,h-.111,h-.036,d+.013,d+.203,tone(edge,.83));
  s.c.detail(b=>{
    if(transom)plane(b,g,l,r,top-.371,top-.314,d+.123,edge);
    for(let i=1;i<parts;i++)block(b,g,l+step*i,l+step*i+.062,h,top,d+.107,d+.142,edge);
    plane(b,g,l+.089,l+.146,h+.113,top-.097,d+.116,tone(edge,.716));
  });
}
function door(s,g,u,h,w,col,glassTop=false,d=0){
  const l=u-w*.5,r=u+w*.5,t=h+2.106;
  piece(s,g,l-.079,r+.079,h-.103,t+.099,d+.015,d+.081,iron);
  planeAt(s,g,l,r,h,t,d+.099,col);
  if(glassTop)planeAt(s,g,l+.109,r-.109,h+.801,t-.118,d+.117,glass[2]);
  s.c.detail(b=>{
    block(b,g,l+.124,l+.164,h+.861,h+1.091,d+.129,d+.202,metal);
    if(!glassTop)for(let a=h+.189;a<t-.18;a+=.376)plane(b,g,l+.118,r-.119,a,a+.022,d+.111,tone(col,.68));
  });
}
function garage(s,g,u,width,col,split=true){
  const l=u-width/2,r=u+width/2;
  const sill=Math.max(...[l,u,r].map(x=>height(s,g,x,.085)))+.072;
  const top=sill+2.33;
  piece(s,g,l-.084,r+.084,s.lo+.036,top+.087,.038,.096,iron);
  planeAt(s,g,l,r,sill,top,.116,col);
  piece(s,g,l-.034,r+.034,sill-.39,sill,.106,.214,concrete);
  if(split)planeAt(s,g,u-.028,u+.028,sill,top,.127,steel);
  s.c.detail(b=>{
    if(split){
      for(const x of [l+.079,r-.079])for(const y of [.375,1.936])
        block(b,g,x-.032,x+.032,sill+y,sill+y+.172,.121,.177,tone(col,.749));
      block(b,g,u-.19,u+.037,sill+.941,sill+1.023,.132,.201,iron);
    }else for(let y=sill+.23;y<top;y+=.235)plane(b,g,l,r,y,y+.021,.124,tone(col,.672));
  });
  return sill;
}
function steps(s,g,u,w,rise=.287,run=.728,col=concrete){
  const l=u-w/2,r=u+w/2,high=d=>Math.max(...[l,u,r].map(x=>height(s,g,x,d)));
  const top=Math.max(high(0),high(run))+rise;
  const n=Math.max(1,Math.ceil((top-height(s,g,u,run))/.189)),tread=.312;
  const low=height(s,g,u,run+(n-1)*tread);
  let drop=(top-low)/n;
  for(let i=1;i<n;i++)drop=Math.min(drop,(top-high(run+tread*i)-.077)/i);
  for(let i=0;i<n;i++){
    const y=top-drop*i,a=i?run+tread*(i-1):-.029,b=run+tread*i;
    piece(s,g,l,r,Math.min(s.lo,y-.215),y,a,b,col);
    piece(s,g,l-.018,r+.018,y-.045,y,b-.05,b+.024,tone(col,1.097));
  }
  s.c.collision.flight(g,l,r,run,tread,top,drop,n);
  return top;
}


function post(s,g,u,h,w,col){
  const bottom=height(s,g,u),top=bottom+h;
  piece(s,g,u-w*.5,u+w*.5,bottom-.189,top,-w*.5,w*.5,col);
}
function pickets(s,g,h,col,style=0){
  const L=g.length,n=Math.ceil(L/(style===2?.168:.154)),pitch=L/n;
  const count=Math.ceil(L/2.27),w=pitch*(style===2?.349:.436);
  for(let i=0;i<=count;i++){
    const u=L*i/count;
    post(s,g,u,h-.066,.085,tone(col,.81));
    if(!i)continue;
    const a=L*(i-1)/count;
    for(const y of [.269,h-.218])beam(s.c.b,g.point(a,height(s,g,a)+y,-.045),g.point(u,height(s,g,u)+y,-.045),.075,.092,wood);
  }
  for(let j=0;j<n;j++){
    const u=(j+.5)*pitch,a=u-w,b=u+w,y=height(s,g,u);
    const t=y+h+(style===2?.043*Math.cos(j*1.36):0),z=t-(style?.078:.013);
    const paint0=tone(col,1+.129*Math.sin(2.41*j));
    planeAt(s,g,a,b,y-.049,z,.018,paint0);
    if(style===1){
      s.c.b.face(g.point(a,z,.018),g.point(b,z,.018),g.point(u,t+.028,.018),paint0);
    }else if(style===2)disk(s.c.b,g,u,z,.018,w,.078,paint0,Math.PI,6);
    s.c.b.quad(g.point(a,y-.049,.018),g.point(a,z,.018),g.point(a,z,-.017),g.point(a,y-.049,-.017),tone(col,.716));
  }
}
function meshFence(s,g,h,col=iron,gate=false){
  const L=g.length,count=gate?2:Math.ceil(L/2.734);
  for(let j=0;j<count;j++){
    const a=L*j/count,b=L*(j+1)/count,y=height(s,g,a),t=height(s,g,b);
    post(s,g,a,h+.027,.066,col);
    for(const dy of [.117,h])beam(s.c.b,g.point(a,y+dy),g.point(b,t+dy),.045,.042,col);
    s.c.detail(batch=>{
      const size=.153;
      for(const k of [1,-1])for(let r=-h;r<b-a+h;r+=size){
        const low=Math.max(.124,k===1?-r:r-b+a),high=Math.min(h,k===1?b-a-r:r);
        if(high<low+.011)continue;
        const p=r+low*k,q=r+high*k;
        segment(batch,g,a+p,low+curve(y,t,p/(b-a)),a+q,high+curve(y,t,q/(b-a)),0,.009,slate);
      }
    });
  }
  post(s,g,L,h+.027,.066,col);
}
function bed(s,g,l,r,d,col=leaf){
  const n=Math.max(4,Math.ceil((r-l)/.277)),points=[];
  for(let i=0;i<n;i++){
    const u=curve(l,r,(i+.5)/n),v=d+.126*Math.sin(i*1.21),[x,z]=pt(g,u,v);
    points.push([x,z,s.c.at(x,z),.364+.135*Math.sin(i*.886)]);
  }
  s.c.detail(b=>{
    for(const [i,[x,z,y,h]]of points.entries()){
      shell(b,x,z,y-.029,y+h*.687,.104,.163,col,5);
      shell(b,x,z,y+h*.687,y+h,.163,.052,tone(col,1.23),5);
      disc(b,x,z,y+h+.003,.063,[red,straw,gold,snow][i%4],6);
    }
  });
}

// Плотницкая отделка. Для покосившейся обшивки стыки досок имеют
// разные тона. Диагональные ряды обрезаются по границам каждой делянки.
const fromEnds=(s,ends)=>wallFrame(...ends,s.y);
const smallBeam=(b,g,u,y,v,h,d,w,col)=>beam(b,g.point(u,y,d),g.point(v,h,d),w,w,paint(col));
function timber(s,l,r,a,b,h,color,foot=.31,base=granite,vertical=false){
  const walls=volume(s,l,r,a,b,h,color,foot,'b',base);
  for(const g of walls)siding(s,g,0,g.length,foot,h,color,vertical?.147:.181,vertical?0:1);
  return walls;
}
function diagonal(s,g,l,r,y,t,dir,color,d=.021,pitch=.148){
  const W=r-l,steep=.94;
  s.c.detail(batch=>{
    const P=(u,z,h)=>g.point(dir>0?l+u:r-u,z,h);
    for(let j=0,z=y-W*steep;z<t;z+=pitch,j++){
      const a=cap((y-z)/steep,0,W),b=cap((t-z)/steep,0,W);
      const c=cap((y-z-pitch+.009)/steep,0,W),e=cap((t-z-pitch+.009)/steep,0,W);
      const p=P(a,cap(z+steep*a,y,t),d),q=P(b,cap(z+steep*b,y,t),d);
      const m=P(c,cap(z+steep*c+pitch-.009,y,t),d),n=P(e,cap(z+steep*e+pitch-.009,y,t),d);
      batch.quad(p,q,n,m,tone(color,1+.24*Math.sin(j*4.214+l)));
    }
  });
}
function zigzag(s,g,l,r,y,t,n,col,d=.019){
  for(let j=0;j<n;j++)diagonal(s,g,curve(l,r,j/n),curve(l,r,(j+1)/n),y,t,j%2?1:-1,col,d);
}
function doubleSash(s,g,u,h,w,t,cols=2,rows=2,casing=pearl,edge=wood,d=.012){
  const a=u-w/2,b=u+w/2,y=h+t;
  piece(s,g,a-.111,b+.112,h-.114,y+.108,d,d+.046,edge);
  planeAt(s,g,a-.041,b+.041,h-.057,y+.052,d+.055,casing);
  const m=.047;
  for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){
    const l=curve(a,b,j/cols),r=curve(a,b,(j+1)/cols);
    const c=curve(h,y,k/rows),f=curve(h,y,(k+1)/rows);
    planeAt(s,g,l+m*.5,r-m*.5,c+m*.5,f-m*.5,d+.064,glass[(j*3+k*2+Math.abs(Math.floor(u)))%glass.length]);
  }
  piece(s,g,a-.14,b+.14,h-.125,h-.061,d+.012,d+.184,casing);
  piece(s,g,a-.118,b+.116,y+.043,y+.123,d+.015,d+.145,casing);
}
function boarded(s,g,x,y,w,h,col){
  piece(s,g,x-w/2-.045,x+w/2+.045,y-.032,y+h+.057,.018,.079,pearl);
  planeAt(s,g,x-w/2,x+w/2,y,y+h,.083,col);
  siding(s,g,x-w/2,x+w/2,y,y+h,col,.118,0,.088);
  for(const t of [y+.147,y+h*.57])piece(s,g,x-w*.528,x+w*.533,t,t+.071,.083,.127,tone(col,1.39));
}
function stovepipe(s,u,d,h,bottom,col=slate,r=.108){
  const [x,z]=s.p(u,d),y=s.y;
  shell(s.c.b,x,z,y+bottom,y+h,r,r,col,9);
  shell(s.c.b,x,z,y+h-.133,y+h-.069,r*1.161,r*1.167,tone(col,.76),9);
  disc(s.c.b,x,z,y+h,r,iron,9);
}
function utility(s,u,d,h,material=ash){
  const [x,z]=s.p(u,d),y=s.c.at(x,z);
  shell(s.c.b,x,z,y-.168,y+h,.123,.082,material,7);
  disc(s.c.b,x,z,y+h,.087,material,7);
  for(const v of [h-.49,h-.79]){
    const a=s.f.point(u-.173,y-s.y+v,d),b=s.f.point(u+.173,y-s.y+v,d);
    beam(s.c.b,a,b,.033,.032,steel);
    shell(s.c.b,b[0],b[2],b[1],b[1]+.083,.051,.039,pearl,6);
  }
}
function oldRoof(s,g,depth,h,rise,col,end,edge=ash,over=.283,pitch=.42){
  roof(s,g,depth,[[0,h],[g.length*.5,h+rise],[g.length,h]],col,end,edge,over,pitch);
}
function lowerEave(s,g,y,depth,color){
  const P=(u,h,d)=>g.point(u,h,d),L=g.length;
  const a=P(-.235,y+.201,.019),b=P(L+.236,y+.201,.019);
  const q=P(L+.251,y-.079,depth),r=P(-.25,y-.079,depth);
  s.c.b.quad(a,b,q,r,paint(color));
  beam(s.c.b,r,q,.072,.111,tone(color,.768));
  for(const u of [0,L])s.c.b.face(P(u,y+.201,.018),P(u,y-.079,depth),P(u,y-.079,.018),ash);
  s.c.detail(batch=>{
    const n=Math.round(L/.347);
    for(let j=0;j<=n;j++)beam(batch,mix(a,b,j/n),mix(r,q,j/n),.023,.024,tone(color,j%3?.748:1.28));
  });
}
function switchboard(s,g,u,y){
  piece(s,g,u-.165,u+.165,y-.216,y+.213,.038,.195,cloud);
  planeAt(s,g,u-.097,u+.091,y+.032,y+.123,.202,steel);
}
function houseConnection(s,u,d,top,g,x,y,reach=.421){
  const {c,f}=s,lo=height(s,f,u,d);
  const start=f.point(u+.173,lo+top-.423,d),end=g.point(x,y,reach);
  beam(c.b,g.point(x,y,.041),end,.046,.045,steel);
  shell(c.b,end[0],end[2],end[1]-.039,end[1]+.057,.043,.041,pearl,6);
  let p=start;
  for(let i=1;i<=9;i++){
    const t=i/9,q=mix(start,end,t);
    q[1]-=.42*Math.sin(Math.PI*t);
    beam(c.b,p,q,.016,.016,charcoal);
    p=q;
  }
}
function sheet(s,g,h,col){
  const n=Math.ceil(g.length/2.42);
  for(let i=0;i<=n;i++){
    const a=i*g.length/n,b=(i+1)*g.length/n;
    post(s,g,a,h+.029,.068,tone(col,.74));
    if(i===n)continue;
    const l=height(s,g,a),r=height(s,g,b);
    s.c.b.quad(g.point(a,l-.041),g.point(b,r-.041),g.point(b,r+h),g.point(a,l+h),paint(col));
    beam(s.c.b,g.point(a,l+h),g.point(b,r+h),.047,.053,tone(col,.8));
    s.c.detail(batch=>{
      for(let p=.066;p<b-a;p+=.112){
        const y=curve(l,r,p/(b-a));
        plane(batch,g,a+p-.012,a+p+.012,y-.019,y+h,.013,tone(col,.65));
      }
    });
  }
}
function stonePatch(s,u,d,r,h,col=concrete){
  const [x,z]=s.p(u,d),y=s.c.at(x,z);
  const ring=(layer,q,H)=>Array.from({length:17},(_,j)=>{
    const angle=j*TAU/17,radius=r*q*(1+.091*Math.cos(3.487*j+layer*.827));
    return [x+radius*Math.cos(angle)+.106*H,y+h*H+.042*Math.sin(j*1.79+layer*2.489),z+.887*radius*Math.sin(angle)];
  });
  const layers=[ring(0,.987,-.111),ring(1,.895,.25),ring(2,.647,.522),ring(3,.388,.753),ring(4,.166,.941)];
  for(const [i,row]of layers.entries())for(const [j,a]of row.entries()){
    const k=(j+1)%row.length,b=row[k];
    const shade=tone(col,.938+.101*Math.sin((j+i)*1.83));
    if(i+1===layers.length)s.c.b.face(a,b,[x+.11,y+h,z-.014],shade);
    else s.c.b.quad(a,b,layers[i+1][k],layers[i+1][j],shade);
  }
}


// Небольшие луговые куртины, в просветах между травой — светлые зонтики.
function meadow(s,l,r,a,b,count,seed){
  const bunches=[];
  for(let j=1;j<=count;j++){
    const u=curve(l,r,(j*.618034+seed+.051*Math.sin(j*5.121))%1);
    const v=curve(a,b,(1+j*.442372+seed*.112+.129*Math.cos(j*2.421))%1);
    const [x,z]=s.p(u,v),y=s.c.at(x,z),h=.333+.123*Math.sin(j*2.211)+.088*Math.cos(j*1.73);
    bunches.push([x,y,z,h]);
  }
  s.c.detail(batch=>{
    for(const [j,[x,y,z,h]]of bunches.entries()){
      const col=tone(leaf,.803+.593*Math.cos(j*.598)**2);
      const w=.123+.082*Math.sin(j*.575);
      batch.face([x-w,y-.013,z],[x+w,y-.013,z],[x+.104,y+h,z+.033],col);
      batch.face([x,y-.014,z-w],[x,y-.014,z+w],[x-.021,y+h*.873,z-.083],tone(col,1.163));
      batch.face([x-w,y+.012,z-w],[x+w,y+.012,z+w],[x-.085,y+h*.84,z+.086],tone(col,1.337));
      if(j%3===0)disc(batch,x+.102,z+.033,y+h,.069,j%2?pearl:straw,5);
    }
  });
}

// Береговая, 124А. Отделка из разнонаправленной старой доски, разные
// створки первого этажа и потемневший балкон под ломаной кровлей.
function logWall(s,g,y,t,woodTone,capTone,lightEnds=true){
  const n=Math.round((t-y)/.241),h=(t-y)/n,r=h*.475,L=g.length;
  for(const u of [0,L])piece(s,g,u-.116,u+.117,y,t,-.063,.167,woodTone);
  for(let j=0;j<n;j++){
    const mid=y+h*(j+.5),z=.018+j%2*.008;
    const col=tone(woodTone,1+.164*Math.sin(j*1.435));
    s.c.b.quad(g.point(-.124,mid-r,z),g.point(L+.124,mid-r,z),
      g.point(L+.124,mid,z+.043),g.point(-.124,mid,z+.043),tone(col,.753));
    s.c.b.quad(g.point(-.124,mid,z+.043),g.point(L+.124,mid,z+.043),
      g.point(L+.124,mid+r,z),g.point(-.124,mid+r,z),tone(col,1.196));
    for(const u of [0,L]){
      disk(s.c.b,g,u,mid,.19,r,r,lightEnds?capTone:col,TAU,8);
      if(lightEnds&&j%3===1)disk(s.c.b,g,u-.011,mid+.012,.198,.026,.021,plain,TAU,6);
    }
  }
}
function dish(s,g,u,y){
  const col=paint('#eee9de');
  disk(s.c.b,g,u,y,.32,.309,.343,cloud,TAU,18);
  disk(s.c.b,g,u,y,.337,.291,.326,col,TAU,18);
  beam(s.c.b,g.point(u,y-.331,.068),g.point(u,y-.209,.333),.054,.054,metal);
  beam(s.c.b,g.point(u,y-.207,.356),g.point(u+.036,y-.064,.633),.025,.024,metal);
  disk(s.c.b,g,u+.033,y-.062,.643,.038,.04,slate,TAU,8);
}
function brickPier(s,g,x,h){
  const y=height(s,g,x);
  piece(s,g,x-.172,x+.172,y-.12,y+h,-.169,.17,terra);
  surface(s.c.brick,g,x-.167,x+.167,y-.101,y+h,.176,'#bd7854',1.938,1.427);
  piece(s,g,x-.193,x+.194,y+h-.019,y+h+.051,-.19,.194,brown);
}


// Local frames are oriented along the old building survey. From the
// street the first axis points left and the second points towards us.
function ledge(s,g,x,w,y,t,d,color){
  piece(s,g,x-w/2,x+w/2,y,t,.005,d,color);
}
function utilityBox(s,u,d,h,boxHeight,material=ash,lamp=false){
  utility(s,u,d,h,material);
  const a=height(s,s.f,u,d)+boxHeight;
  piece(s,s.f,u-.159,u+.159,a,a+.477,d+.076,d+.262,cloud);
  piece(s,s.f,u-.103,u+.014,a+.25,a+.341,d+.264,d+.285,slate);
  piece(s,s.f,u+.093,u+.123,a+.079,a+.157,d+.271,d+.289,iron);
  if(lamp){
    const p=s.f.point(u,a+h-boxHeight-2.367,d);
    const e=s.f.point(u+.217,a+h-boxHeight-1.97,d+.883);
    beam(s.c.b,p,e,.076,.073,slate);
    const y=a-boxHeight+h;
    piece(s,s.f,u+.099,u+.355,y-2.029,y-1.922,d+.729,d+1.119,cloud);
    piece(s,s.f,u+.12,u+.335,y-2.056,y-2.027,d+.809,d+1.092,pearl);
  }
}
function corrugatedGate(s,g,w,h,col){
  sheet(s,g,h,col);
  for(const u of [.06,g.length-.06,w]){
    const y=height(s,g,u);
    piece(s,g,u-.038,u+.037,y-.062,y+h+.022,-.052,.053,tone(col,.72));
    if(u===w)piece(s,g,u+.051,u+.282,y+.861,y+.913,.069,.117,iron);
  }
}
function earthenPath(s,g,x,width,start,end,col,lift=.033){
  const l=x-width/2,r=x+width/2,points=[[l,start],[r,start],[r,end],[l,end]];
  drapePolygon(s.c.paving,s.c.at,points.map(([u,d])=>pt(g,u,d)),paint(col),lift,2.2);
}

// Сухие кисти на высокой траве вдоль старых заборов. Координата
// поперёк полосы меняется вместе с линией ограды или кромкой дороги.
function highStems(s,g,l,r,d0,d1,spread,density,tall){
  const bunches=[];
  for(let j=1;j<=density;j++){
    const t=(j*.717384+.212*Math.cos(j*3.819))%1;
    const x=curve(l,r,t),d=curve(d0,d1,t)+spread*Math.sin(j*1.75);
    const y=height(s,g,x,d),h=tall*(.551+.431*Math.sin(j*1.254)**2);
    bunches.push([x,d,y,h]);
  }
  s.c.detail(batch=>{
    for(const [i,[x,d,y,h]]of bunches.entries()){
      const color=i%3?paint('#829043'):leaf;
      for(const sign of [-1,1]){
        const u=x+.114*sign+.082*Math.sin(i*1.831);
        const z=y+h*(sign>0?1:.778);
        batch.face(g.point(x-.027,y-.027,d),g.point(x+.027,y-.027,d),g.point(u,z,d+.037),color);
        const v=curve(x,u,.682);
        batch.face(g.point(v,y+.566*h,d),g.point(v+.022,y+.691*h,d+.049),g.point(u+.228*sign,z-.063,d),leaf);
        if(i%3===1)continue;
        const head=i%4?paint('#bd973e'):straw;
        batch.face(g.point(u-.038,z-.08,d+.029),g.point(u+.048,z-.11,d+.03),g.point(u,z+.052,d+.028),head);
      }
    }
  });
}


// Кирова, 94. На повороте к переулку Кольцова на месте видимого
// в июле 2013 г. сруба остался заросший двор. Подальше в переулке
// видны оранжевый торец, синяя лобовая доска и заплаты на кровле.
function koltsova(s){
  const {c,f}=s,fence=paint('#713a2c');
  const street=fromEnds(s,spans.cornerFront),lane=fromEnds(s,spans.cornerSide);
  sheet(s,street,1.917,fence);
  sheet(s,back(lane,0,2.815,0),1.865,brown);
  corrugatedGate(s,back(lane,2.815,7.535,0),2.36,1.936,'#522f29');
  sheet(s,back(lane,7.535,lane.length,0),1.916,'#532e25');
  // The side street stays gravel. Its edge is oblique to the fence.
  fill(s,[[-2.402,-21.314],[-2.152,-15.391],[-2.857,-13.859],
    [-4.214,-11.955],[-4.595,-9.264],[-4.898,-8.415],[-5.313,-14.426],
    [-5.501,-19.119],[-4.263,-20.741]],'#a4927b',.041);
  const walls=timber(s,-.045,9.142,-24.086,-17.436,3.037,'#c97a4b',.212,granite,true);
  const g=walls[0],width=g.length;
  for(const wall of walls)piece(s,wall,-.149,wall.length+.149,2.894,3.112,-.082,.147,'#365775');
  // Weathered metal on one half of the hip and a lighter replacement
  // sheet on the other. The ridge runs across the plot.
  const z=-3.313,top=4.408,metal=paint('#986142');
  const A=g.point(-.325,3.08,.327),B=g.point(width+.325,3.08,.327);
  const D=g.point(-.325,3.08,-6.951),C=g.point(width+.325,3.08,-6.951);
  const E=g.point(2.476,top,z),F=g.point(width-2.476,top,z);
  c.b.face(A,D,E,metal);c.b.face(B,F,C,granite);
  c.b.quad(C,D,E,F,ash);
  c.b.quad(A,mix(A,B,.53),mix(E,F,.51),E,metal);
  c.b.quad(mix(A,B,.53),B,F,mix(E,F,.51),plain);
  for(const [p,q]of [[A,B],[C,D],[A,D],[B,C]])beam(c.b,p,q,.101,.111,blue);
  c.detail(batch=>{
    for(let i=0;i<=48;i++){
      const t=i/48,left=t<.53,inner=t<.287?E:t>.71?F:mix(E,F,(t-.287)/.423);
      const a=mix(A,B,t);
      beam(batch,a,inner,.018,.024,left?umber:cloud);
      if(left&&i%5!==0){
        const b=mix(A,B,t+.019),u=.16+.14*Math.sin(i*3.23);
        const p=mix(a,inner,u),q=mix(b,inner,u);
        const m=mix(b,inner,u+.391),n=mix(a,inner,u+.391);
        for(const x of [p,q,m,n])x[1]+=.016;
        batch.quad(p,q,m,n,tone(terra,.834+.385*Math.sin(i)));
      }
    }
  });
  const y=steps(s,g,6.21,1.72,.177,.491);
  door(s,g,6.21,y,1.203,slate);
  piece(s,g,6.881,7.698,y+.784,y+2.085,.042,.08,plain);
  siding(s,g,6.89,7.69,y+.801,y+2.07,cloud,.136,0,.088);
  earthenPath(s,g,6.21,1.541,.612,6.715,'#a4927c');
  for(const x of [2.153,4.189,7.636])sash(s,walls[2],x,1.336,.973,1.231,2,plain);
  // No wall across the former log house.
  for(const [u,d,h,t] of [[13.219,4.379,8.049,1.443],[-1.681,4.39,7.829,1.755]])
    utilityBox(s,u,d,h,t,ash);
  highStems(s,f,-2.149,12.587,6.301,4.289,.628,81,1.112);
  meadow(s,-.922,10.819,-12.793,2.973,181,.719);
  meadow(s,-2.935,13.844,4.157,6.345,126,1.436);
  meadow(s,-3.638,-1.962,-6.131,4.061,81,4.169);
}

// Кирова, 140. Между двумя берёзами и домом в глубине нет старой
// избы. Изгородь состоит из коричневых реек на бетонном цоколе.
function orchard(s){
  const {f,c}=s;
  const lane=fromEnds(s,spans.fenceTip),fence=fromEnds(s,spans.redPillars),col=paint('#653d33');
  const piers=(g,n,skip=0)=>{
    for(let i=skip;i<=n;i++){
      const u=g.length*i/n,y=height(s,g,u),h=1.849;
      brickPier(s,g,u,h);
      c.detail(batch=>{
        for(let j=1;j<14;j++){
          const a=y+.129*j,b=a+.013;
          plane(batch,g,u-.169,u+.169,a,b,.182,tone(terra,1.679));
          if(j%2)plane(batch,g,u-.009,u+.008,b,b+.116,.181,plain);
        }
      });
      for(let j=0;j<4;j++){
        const w=.218-j*.039;
        piece(s,g,u-w,u+w,y+h+.069*j,y+h+.069*(j+1),-w,w,j%2?terra:'#d38957');
      }
    }
    for(let k=0;k<n;k++){
      const a=g.length*k/n,b=g.length*(k+1)/n;
      const section=back(g,a+.173,b-.173,0),z=height(s,g,(a+b)/2);
      piece(s,g,a,b,z-.169,z+.177,-.101,.101,concrete);
      pickets(s,section,1.729,col);
    }
  };
  piers(back(fence,fence.length,0,0),8);piers(back(lane,lane.length,0,0),1,1);
  const sidegate=side(s,8.602,-4.207,.205);
  meshFence(s,sidegate,1.481,steel,true);
  for(const x of [.019,sidegate.length-.017])
    beam(c.b,sidegate.point(x,.107,.018),sidegate.point(sidegate.length*.5,1.464,.021),.068,.046,ash);
  // The small later house sits well back from the old street frontage.
  const walls=volume(s,-2.34,5.007,-24.33,-17.729,2.736,'#e7dfc9',.34,'plaster',plain);
  const g=walls[0],edge=paint('#603634'),clay=paint('#843f35');
  oldRoof(s,walls[3],g.length,2.736,2.202,clay,'#d5cbbb',edge,.431,.203);
  for(const face of [g,walls[2]]){
    piece(s,face,-.297,face.length+.297,2.532,2.694,.189,.402,edge);
    for(let j=1;j<12;j++){
      const a=j/12;
      smallBeam(c.b,face,-.339,2.611+a*2.361,face.length+.329,2.611+a*2.361,
        .237-3.527*a,.027,tone(clay,1.123));
    }
  }
  for(const x of [1.709,5.869])sash(s,g,x,1.268,1.269,1.013,2,pearl);
  sash(s,walls[3],2.744,1.105,1.014,1.314,2,pearl);
  for(const x of [1.432,4.889])sash(s,walls[2],x,1.154,1.265,1.247,2);
  const y=steps(s,g,4.183,1.565,.224,.692);
  door(s,g,4.183,y,.827,'#503d32');
  fill(s,[[1.201,-16.472],[2.471,-16.479],[3.381,-12.859],[2.308,-12.316]],'#bba988');
  fill(s,[[2.307,-12.316],[3.381,-12.859],[8.706,-3.87],[8.407,-1.213]],'#b3a389');
  fill(s,[[8.749,-3.801],[10.47,-4.619],[10.434,-1.023],[8.596,-1.177]],'#917963');
  // Fresh soil, a low heap and the blooming strip beneath the front windows.
  fill(s,[[5.661,-4.613],[8.339,-2.018],[8.159,2.476],[4.975,2.125]],'#74583d',.026);
  stonePatch(s,7.91,-9.126,1.263,.936,'#bfab81');
  for(const d of [-14.714,-13.938])bed(s,f,-5.436,.738,d);
  bed(s,f,-9.036,-4.693,2.239);
  meadow(s,-10.457,-4.393,-11.748,1.313,102,.694);
  highStems(s,f,-8.648,2.614,1.065,1.387,.749,36,.728);
  utilityBox(s,6.901,5.029,8.816,1.981,slate,true);
  const a=f.point(6.124,height(s,f,6.124,5.716)+.021,5.716);
  const b=f.point(7.431,height(s,f,7.431,5.716)+.021,5.716);
  const q=f.point(7.153,.913,5.119),p=f.point(6.341,.908,5.119);
  c.b.quad(a,b,q,p,cloud);
  for(let j=0;j<=7;j++)beam(c.b,mix(a,p,j/7),mix(b,q,j/7),.013,.018,slate);
}


// Кирова, 152. Из трёх ракурсов определены четыре угла нового дома,
// положение двери на продольной стене и выход к щебёночному двору.
function sandPanels(s){
  const {c,f}=s;
  const light=paint('#cdaf8c'),warm=paint('#8a735e'),trim=paint('#5f5342');
  const l=12.693,r=19.949,a=-13.04,b=-2.098,H=6.684;
  const walls=volume(s,l,r,a,b,H,light,.693,'b',warm);
  for(const [i,g] of walls.entries()){
    const w=g.length;
    for(const u of [0,w-.539])
      piece(s,g,u-.012,u+.552,.685,H,-.039,.05,warm);
    piece(s,g,0,w,5.964,H,.017,.054,warm);
    c.detail(batch=>{
      // The edges of the sheets have staggered vertical joints.
      const step=.659,cols=i%2?6:4,x0=.541,W=w-x0*2;
      for(let j=0;j<8;j++){
        const y=.69+j*step;
        plane(batch,g,x0,w-x0,y,y+.012,.023,tone(warm,1.102));
        for(let v=x0+(j%2?.561:1)*W/cols;v<w-x0-.036;v+=W/cols)
          plane(batch,g,v,v+.012,y,y+step,.025,warm);
      }
    });
  }
  const g=walls[0],roofTile=paint('#8b573e');
  oldRoof(s,g,b-a,H,1.608,roofTile,warm,'#b98655',.528,.167);
  for(const [sideWall,face]of [[walls[1],0],[walls[3],1]]){
    const n=12;
    c.detail(batch=>{
      const run=(r-l)*.5+.471;
      for(let j=0;j<n;j++){
        const t=j/n,y=H-.203+(1.812*t),z=.475-run*t;
        smallBeam(batch,sideWall,-.481,y,sideWall.length+.489,y,z,.033,tone(roofTile,1.297));
      }
    });
    for(const u of [.39,sideWall.length-.43]){
      if((u>.4)!==!!face)continue;
      drain(c,sideWall,u,.354,H-.133,trim,.107);
    }
  }
  const apart=(g,u,y,w,h,n=2)=>{
    ledge(s,g,u,w+.353,y-.162,y+h+.131,.034,warm);
    sash(s,g,u,y,w,h,n,snow,false,.034);
    piece(s,g,u-w*.5-.067,u+w*.5+.069,y-.094,y-.032,.099,.291,cloud);
  };
  for(const x of [1.727,3.927])apart(g,x,4.193,1.079,1.487);
  apart(g,3.927,.986,1.079,1.491);
  for(const x of [2.757,6.078]){
    apart(walls[1],x,.973,1.011,1.486);
    apart(walls[1],x-.118,4.121,.493,1.773,1);
  }
  for(const x of [2.127,4.996])apart(walls[2],x,4.169,1.146,1.524);
  apart(walls[2],4.949,1.107,1.276,1.364);
  const entry=walls[3],u=6.172;
  apart(entry,8.929,1.738,.779,.757,1);
  apart(entry,5.249,4.642,.796,.715,1);
  const top=steps(s,entry,u,1.418,.257,.583,wood);
  door(s,entry,u,top,.973,'#514c43');
  stovepipe(s,16.771,-9.695,8.688,7.126,slate,.121);
  stovepipe(s,16.973,-9.81,8.761,7.175,steel,.092);
  const wire=g.point(2.958,6.572,.28);
  beam(c.b,g.point(2.944,6.637,.02),wire,.057,.071,slate);
  const power=f.point(-.113,7.747,8.511);
  utilityBox(s,-.113,8.511,8.475,1.593,ash);
  let last=power;
  for(let i=1;i<=13;i++){
    const next=mix(power,wire,i/13);next[1]-=.71*Math.sin(i/13*Math.PI);
    beam(c.b,last,next,.021,.019,charcoal);last=next;
  }
  for(const [x,y]of [[2.756,6.244],[3.069,6.094]]){
    disk(c.b,g,x,y,.084,.069,.063,slate);
    beam(c.b,g.point(x,y,.081),wire,.023,.022,steel);
  }
  const gravel=paint('#9c917f');
  fill(s,[[12.72,-1.485],[20.639,-1.451],[20.683,5.98],[17.318,6.575],
    [12.439,9.914],[8.381,9.787],[3.151,8.477],[2.414,3.311],
    [3.976,-7.272],[4.135,-12.684],[11.971,-13.324],[12.21,-2.583]],gravel,.029);
  fill(s,[[12.24,-13.46],[12.56,-13.162],[12.583,-2.076],[13.255,-1.482],[12.019,-1.43]],
    '#a09787',.049);
  fill(s,[[12.201,-2.048],[20.474,-2.045],[20.471,-1.428],[12.191,-1.429]],'#a6a299',.057);
  // Two low inspection covers in front of the gable.
  for(const [u,d]of [[12.89,5.94],[11.427,6.247]]){
    const [x,z]=s.p(u,d),y=c.at(x,z);
    shell(c.b,x,z,y-.029,y+.246,.675,.682,concrete,14);
    disc(c.b,x,z,y+.247,.679,plain,14);disc(c.b,x,z,y+.263,.401,paint('#657567'),14);
    disc(c.b,x,z,y+.275,.346,paint('#879387'),14);
  }
  const shedWalls=volume(s,4.346,7.82,-12.376,-8.764,2.017,'#958e7d',.051,'b');
  const shade=paint('#a5a498');
  oldRoof(s,shedWalls[0],3.612,2.017,.388,ash,shade,ash,.102,.317);
  const garageFace=shedWalls[0];
  planeAt(s,garageFace,.041,3.434,.018,2.031,.019,shade);
  for(const x of [.069,1.718,3.387])piece(s,garageFace,x-.019,x+.021,.021,2.015,.027,.082,brown);
  c.detail(batch=>{
    for(const g of shedWalls)for(let i=1;i<=29;i++){
      const x=g.length*(.04+.917*((i*.36431+Math.sin(i*2.83)*.331+1)%1)),y=i%3?.051:.019;
      const n=.068+.051*Math.cos(i*6.369);
      const base=i%3===1?1.983:y,dir=i%3===1?-1:1;
      const h=.071+.376*(1+.83*Math.sin(i*2.653))**2;
      const color=tone(terra,.967+.261*Math.sin(i*3.699));
      for(let j=-2;j<=2;j++){
        const p=x+n*j*.4,t=h*(.518+.318*Math.sin(j*1.153+i*1.21));
        plane(batch,g,p-n*.204,p+n*.199,base,base+dir*t,.044,color);
      }
    }
  });
  // Low arched shelter on the edge of the next fence. The driveway
  // remains open. Its mesh and the post are outside the road triangles.
  const A=front(s,-2.987,2.137,2.936),depth=5.014;
  for(const x of [.063,A.length-.074])for(const d of [-.131,-depth*.5,-depth+.091])
    piece(s,A,x-.042,x+.042,-.125,1.926,d-.056,d+.041,steel);
  for(let j=0;j<16;j++){
    const P=(i,d)=>A.point(A.length*i/16,1.81+.931*Math.sin(Math.PI*i/16)**.64,d);
    c.b.quad(P(j,.019),P(j+1,.019),P(j+1,-depth),P(j,-depth),tone(blue,.922+.187*Math.sin(j*.8)));
    for(const z of [.025,-depth/2,-depth])beam(c.b,P(j,z),P(j+1,z),.053,.058,metal);
  }
  const fence=front(s,-3.119,2.317,3.192);
  pickets(s,side(s,2.32,-6.345,3.196),1.673,'#5c4535');
  pickets(s,fence,1.761,'#63402e');
  const end=fromEnds(s,spans.gravelYard);
  const join=end.length-5.503;
  sheet(s,wallFrame(pt(end,join),pt(fence,fence.length),s.y),1.918,brown);
  sheet(s,back(end,end.length,join,0),1.957,brown);
  pickets(s,fromEnds(s,spans.gravelSide),1.632,'#654a3b');
  pickets(s,back(end,0,1.143,0),1.665,'#654a3b');
  stonePatch(s,1.864,8.32,1.037,.716,'#bd8550');
  meadow(s,14.553,20.166,6.713,9.514,78,.926);
  meadow(s,-2.632,.766,7.627,8.782,37,2.998);
}


// Шибановская, 41. В 2019 году была целая высокая кровля со смещённым
// коньком. В 2025-м её левый скат и часть фронтона уже отсутствуют.
// Сквозь пустой чердак видны поломанные стойки и обратная сторона ската.
function brokenRoof(s){
  const {c,f}=s,grey=paint('#6d655a'),aged=paint('#564738'),burn=paint('#3f352c');
  const faded=paint('#928a7b'),ironOxide=paint('#99543c');
  const l=-3.231,r=12.218,x0=3.778,H=2.993;
  const home=volume(s,x0,r,-6.257,.175,H,aged,.352,'b',ash);
  const pinch=volume(s,.442,x0,-6.262,.132,2.938,grey,.235,'b',ash);
  timber(s,-3.223,7.141,-8.497,-6.254,2.58,grey,.329,concrete,false);
  const face=home[0],end=home[1],left=home[2];
  logWall(s,face,.343,H,aged,ash,false);logWall(s,end,.347,H,aged,ash,false);
  logWall(s,left,.34,H,aged,ash,false);
  for(const y of [.835,1.749,2.179]){
    const u=.217+1.832*y;
    piece(s,face,u-.226,u+.319,y,y+.126,.052,.118,ash);
  }
  const casing=paint('#998d7b');
  boarded(s,face,1.58,1.167,1.191,1.264,'#7c776d');
  zigzag(s,face,.35,2.69,.211,2.832,2,ash,.076);
  planeAt(s,face,.968,2.224,1.116,2.456,.137,iron);
  piece(s,face,1.013,2.172,1.181,2.386,.143,.178,'#a79c85');
  for(let j=0;j<7;j++){
    const u=1.09+j*.143;
    piece(s,face,u-.063,u+.056,1.172,1.428+.173*Math.sin(1.62*j),.168,.191,aged);
  }
  smallBeam(c.b,face,.823,1.083,2.386,1.119,.173,.113,casing);
  smallBeam(c.b,face,.892,2.371,2.143,2.489,.186,.134,ash);
  for(const u of [4.739,7.692]){
    const shade=u>6;
    planeAt(s,face,u-.654,u+.627,1.004,2.366,.11,burn);
    planeAt(s,face,u-.486,u+.451,1.048,2.29,.122,'#353633');
    for(const x of [u-.483,u,u+.479])piece(s,face,x-.036,x+.041,1.093,2.326,.125,.166,shade?casing:grey);
    smallBeam(c.b,face,u-.493,1.897,u+.495,1.89,.169,.054,casing);
    if(!shade)smallBeam(c.b,face,u+.471,1.029,u-.41,2.345,.18,.149,wood);
  }
  doubleSash(s,end,3.465,1.197,1.243,1.181,2,2,casing,grey,.075);
  for(const u of [1.586,4.771])boarded(s,left,u,1.084,1.032,1.178,ash);
  const gate=pinch[0];
  for(const u of [.919,2.395]){
    piece(s,gate,u-.734,u+.731,.119,2.499,.029,.172,ash);
    zigzag(s,gate,u-.702,u+.702,.154,2.465,2,faded,.184);
  }
  lowerEave(s,gate,2.789,.603,grey);
  // Broken boards expose a black opening on the right-hand return.
  for(let j=0;j<7;j++){
    const y=2.654-.19*j;
    piece(s,face,-.037,.637+.192*Math.sin(j*1.46),y,y+.173,.118,.152,grey);
  }
  const bay=volume(s,l,.459,-6.253,1.749,2.779,'#d3c7aa',.348,'brick',plain);
  const frontG=bay[0],gside=bay[3];
  const sill=garage(s,frontG,1.801,2.577,'#875032');
  c.detail(batch=>{
    for(let j=0;j<28;j++){
      const u=.681+2.153*(.5+.5*Math.sin(j*3.511)),y=sill+.172+1.994*(.5+.5*Math.sin(j*5.213));
      const w=.031+.071*Math.abs(Math.sin(j*1.671));
      plane(batch,frontG,u-w,u+w,y-.041,y+.052,.137,j%3?ash:plain);
    }
    for(let j=0;j<9;j++){
      const y=.41+.185*j;
      plane(batch,gside,0,gside.length,y,y+.017,.033,plain);
    }
  });
  piece(s,gside,0,gside.length,.107,1.013,.01,.029,'#c9c4af');
  flat(c,rect(s,l,.496,-6.29,1.795),s.y,2.824,grey,grey,.141);
  for(const u of [-2.99,-2.146,-1.067,.304])
    piece(s,f,u-.079,u+.075,2.898,3.063,-3.568,1.815,wood);
  piece(s,f,l-.047,.503,2.738,2.934,1.737,1.866,slate);
  // The standing roof drops to the masonry garage across most of the width.
  const tip=7.806,top=5.718;
  const hi=u=>3.096+(u-l)*(top-3.096)/(tip-l);
  const P=(u,d,dy=0)=>f.point(u,hi(u)+dy,d);
  const backPlane=(facing,d)=>{
    const limit=facing?5.138:tip;
    const start=facing?.348:l;
    const n=Math.ceil((limit-start)/.158);
    for(let i=0;i<n;i++){
      const a=curve(start,limit,i/n),b=curve(start,limit,(i+1)/n)-.009;
      const high=hi(a)-.086;
      if(facing&&a>4.79&&i%3===1)continue;
      const low=2.924+(facing&&a>4.209?.431*Math.abs(Math.sin(i*1.93)):0);
      const col=tone(facing?grey:aged,.842+.332*Math.cos(i*2.242));
      c.b.quad(f.point(a,low,d),f.point(b,low,d),f.point(b,high,d),f.point(a,high,d),col);
    }
  };
  backPlane(true,.222);backPlane(false,-6.28);
  for(let i=0;i<7;i++){
    const u=5.119+.159*i,top=hi(u)-.102;
    const t=top-(.521+.327*Math.cos(i*1.81));
    piece(s,f,u-.064,u+.078,t,top,.173,.224,burn);
  }
  for(const [u,d,v,e]of [[8.007,-5.882,9.236,.395],[10.269,-4.055,10.119,.607],[8.067,-3.372,7.612,.324]]){
    beam(c.b,f.point(u,3.212,d),f.point(v,2.917,e),.121,.137,burn);
  }
  for(const u of [.277,3.053,5.731,7.38]){
    const y=hi(u);
    piece(s,f,u-.087,u+.085,2.922,y-.093,-6.263,-6.137,aged);
    if(u<6)piece(s,f,u-.074,u+.073,2.908,y-.091,.221,.316,aged);
  }
  for(const d of [.435,-2.264,-4.893,-6.371]){
    const u=d>0?7.846:tip;
    beam(c.b,P(l-.077,d,-.104),P(u,d,-.104),.102,.146,aged);
  }
  // Each strip breaks independently near the lost ridge. The open half
  // has only a few short lengths of twisted roofing and rafters.
  for(let i=0;i<14;i++){
    const a=-6.526+i*.514,b=a+.529,loss=[.01,.074,.349,.592,.055,.29,.038,.468,.85,.031,.274,.516,.923,.278][i];
    const edge=tip-loss;
    const color=tone(ironOxide,.729+.45*Math.abs(Math.sin(i*1.77)));
    c.b.quad(P(l-.167,a),P(l-.165,b),P(edge,b),P(edge+.104,a),color);
    beam(c.b,P(l-.164,a,.008),P(edge+.084,a,.008),.033,.035,tone(color,1.19));
    if(i%3===1){
      const end=P(edge-3.471,a,.021),right=P(edge-3.395,b,.02);
      c.b.quad(P(edge-5.32,a,.022),P(edge-5.293,b,.019),right,end,paint('#ac8061'));
    }
    if(i%3===0){
      const last=tip+.581+.663*Math.sin(.7+i);
      const p=f.point(last,top-.169-.34*Math.sin(i*1.12),a);
      beam(c.b,P(edge-.161,a,-.094),p,.116,.122,burn);
      c.b.face(P(edge-.229,a),P(edge-.167,b-.063),p,burn);
    }
  }
  for(let j=0;j<15;j++){
    const a=6.553+5.644*j/15,b=a+.366,d=.731*Math.sin(3.69*j);
    const y=H+.09*Math.sin(j*1.21),base=-6.309+.537*Math.sin(j*1.882);
    c.b.quad(f.point(a,y,base),f.point(b,y+.023,base),f.point(b,y+.06,d),f.point(a,y-.026,d),
      tone(burn,.762+.434*Math.cos(j)));
    if(j%3===1)beam(c.b,f.point(a,y+.029,-4.945),f.point(b,y+.317,.481),.089,.114,aged);
  }
  for(const [u,v,d,t]of [[7.813,7.787,-6.203,5.543],[7.014,6.861,.209,5.409],[8.329,8.217,-4.699,4.893]]){
    beam(c.b,f.point(u,2.969,d),f.point(v,t,d),.128,.148,burn);
  }
  beam(c.b,f.point(tip,top,.565),f.point(tip+.057,4.849,.703),.161,.171,burn);
  beam(c.b,f.point(8.129,3.099,.382),f.point(12.171,2.896,.56),.191,.129,aged);
  flat(c,rect(s,l,7.11,-8.55,-6.203),s.y,2.554,ash,wood,.097);
  for(const x of [1.317,4.671]){
    const v=-2.85-(x>3?1.589:0);
    stovepipe(s,x,v,hi(x)+.862,hi(x)-.592,umber,.085);
  }
  const yard=fromEnds(s,spans.ruinFront);
  // Staggered old pickets following the verge. There are missing boards
  // by the driveway. The double gates remain exposed to the lane.
  const old=back(yard,4.931,yard.length,0);
  for(let i=0;i<=9;i++)post(s,old,old.length*i/9,1.443,.096,ash);
  for(const y of [.361,1.102])
    beam(c.b,old.point(0,height(s,old,0)+y),old.point(old.length,height(s,old,old.length)+y),.071,.099,ash);
  for(let i=0;i<114;i++){
    if(i%17===6||i===8||i===9||i===75)continue;
    const x=old.length*(i+.5)/114,y=height(s,old,x);
    beam(c.b,old.point(x,y-.011),old.point(x+.079*Math.sin(i*2.271),y+1.457+.12*Math.cos(i),.045),
      .106,.041,tone(grey,.801+.471*Math.sin(i*4.31)**2));
  }
  pickets(s,back(fromEnds(s,spans.laneReturn),0,3.292,0),.846,plain);
  stonePatch(s,-1.178,3.183,.905,.694,'#baab8e');
  fill(s,[[-2.728,1.834],[-.272,1.844],[.615,2.753],[.125,5.573],
    [-1.699,6.209],[-2.853,5.364],[-2.676,4.315]],'#8d826f',.041);
  for(const x of [-2.326,-.497])
    earthenPath(s,f,x,.381,1.96,6.157,'#99917d',.057);
  utilityBox(s,4.811,6.307,8.148,1.176,ash,true);
  meadow(s,-.139,2.407,.848,4.636,56,2.613);
  highStems(s,f,1.506,17.423,5.251,6.748,.608,98,1.42);
  meadow(s,1.607,16.332,4.523,6.844,192,3.158);
  meadow(s,8.477,18.471,1.325,4.93,109,.847);
  meadow(s,-3.13,-2.478,2.208,4.323,23,1.129);
  // The open frame is visible above the weeds on the left of the plot.
  for(const u of [15.776,18.193]){
    piece(s,f,u-.041,u+.039,-.075,1.619,-3.35,-3.267,ash);
    beam(c.b,f.point(u,1.621,-3.302),f.point(16.981,1.976,-3.298),.034,.036,ash);
  }
  smallBeam(c.b,f,15.784,1.537,18.228,1.558,-3.307,.043,brown);
}


// Кирова, 24. По старым кадрам восстановлен силуэт углового двора.
// К августу 2025 появились светлая обшивка, белый металлический скат
// и тёмно-красные наличники. Справа у дороги густая живая изгородь.
function whiteHouse(s){
  const {f,c}=s;
  const ivory=paint('#efe5cf'),wine=paint('#75352f'),roofCol=paint('#dfe2de');
  const l=-4.762,r=1.948,a=-13.628,b=-4.906,h=3.251,rise=2.758;
  const walls=timber(s,l,r,a,b,h,ivory,.489,wine);
  const g=walls[0],W=g.length;
  oldRoof(s,g,b-a,h,rise,roofCol,ivory,zinc,.338,.134);
  const opening=(face,u,y=1.01)=>{
    piece(s,face,u-.516,u+.516,y-.096,y+1.501,.021,.108,wine);
    doubleSash(s,face,u,y,.748,1.329,2,1,pearl,wine,.106);
    piece(s,face,u-.523,u+.523,y-.123,y-.057,.068,.271,wine);
  };
  for(const u of [.837,2.791,4.819])opening(g,u);
  for(const u of [1.708,4.171,6.873])opening(walls[3],u);
  opening(walls[2],2.441);opening(walls[2],4.919);
  for(const face of [g,walls[2]]){
    piece(s,face,-.079,W+.082,h-.072,h+.049,-.039,.092,wine);
    c.detail(batch=>{
      for(let j=1;j<=14;j++){
        const t=j/15,y=h+t*rise,x=W*.5*t;
        plane(batch,face,x,W-x,y,y+.018,.029,paint('#c7bfae'));
      }
    });
  }
  dish(s,g,3.868,4.593);
  switchboard(s,g,3.758,1.278);
  const wing=timber(s,r,7.609,-13.534,-3.968,2.786,ivory,.482,wine);
  const aisle=wing[0],width=aisle.length;
  const A=f.point(r-.249,3.273,-3.708),B=f.point(7.812,2.872,-.646);
  const C=f.point(7.811,2.871,-13.752),D=f.point(r-.241,3.28,-13.726);
  c.b.quad(A,B,C,D,roofCol);
  for(const [p,q]of [[A,B],[B,C],[C,D]])beam(c.b,p,q,.092,.106,zinc);
  c.detail(batch=>{
    for(let j=1;j<37;j++){
      const t=j/37;
      beam(batch,mix(A,B,t),mix(D,C,t),.024,.027,cloud);
    }
  });
  c.b.quad(aisle.point(0,2.749,.004),aisle.point(width,2.749,.004),
    aisle.point(width,2.851,.004),aisle.point(0,3.247,.004),ivory);
  planeAt(s,wing[2],0,width,2.748,2.878,.015,ivory);
  c.b.face(wing[2].point(0,2.876,.015),wing[2].point(width,2.876,.015),
    wing[2].point(width,3.249,.015),ivory);
  opening(aisle,.942,.964);
  const threshold=steps(s,aisle,2.485,1.371,.219,.519);
  door(s,aisle,2.485,threshold,1.037,'#b6a982');
  piece(s,aisle,1.842,3.137,threshold+1.953,threshold+2.057,.045,.179,wine);
  for(const u of [4.347,5.431]){
    const h=3.238-.071*u,z=3.322*u/width-.229;
    piece(s,aisle,u-.048,u+.054,.081,h,z-.052,z+.051,ash);
    beam(c.b,aisle.point(u,h-.511,z),aisle.point(u-.64,h+.029,z-.291),.068,.063,ash);
  }
  const store=volume(s,7.587,11.841,-8.559,.132,2.782,'#b89561',.196,'brick',slate);
  garage(s,store[0],2.003,3.292,steel);
  flat(c,rect(s,7.535,11.855,-8.563,.139),s.y,2.833,concrete,plain,.143);
  for(let j=0;j<9;j++){
    const u=7.703+j*.478;
    piece(s,f,u-.137,u+.133,2.859,3.013,.069,.249,j%2?ash:umber);
  }
  // A side approach under a low lean-to, on the same line as the garage.
  for(const u of [3.411,7.749]){
    const d=-4.751,top=u>5?3.611:5.004;
    stovepipe(s,u,d,top,2.189,zinc,u>5?.076:.105);
  }
  fill(s,[[3.682,-3.329],[5.17,-3.218],[6.873,2.022],[5.471,2.047]],'#b29d81',.033);
  fill(s,[[7.683,.205],[11.213,.208],[11.065,3.651],[7.59,3.642]],'#ad9985',.045);
  const line=fromEnds(s,spans.whiteFront),corridor=4.753;
  pickets(s,back(line,0,corridor,0),1.81,ash);
  meshFence(s,back(line,corridor,8.613,0),1.682,iron,true);
  meshFence(s,back(line,8.612,10.907,0),1.687,iron);
  meshFence(s,back(line,10.91,12.137,0),1.769,steel);
  meshFence(s,back(line,12.137,18.346,0),1.652,steel);
  sheet(s,back(line,18.343,line.length,0),1.271,'#7d4839');
  for(const x of [corridor,8.612,10.904,12.137]){
    const y=height(s,line,x);
    piece(s,line,x-.044,x+.044,y-.041,y+1.868,-.061,.069,iron);
  }
  for(const [u,v]of [[corridor,6.747],[8.612,6.747],[10.92,12.13]])
    smallBeam(c.b,line,u,.163,v,1.687,.043,.05,iron);
  utilityBox(s,12.864,2.925,8.641,1.587,ash);
  houseConnection(s,12.864,2.925,8.641,g,2.27,4.363,.43);
  bed(s,f,-4.01,2.568,-1.12);bed(s,f,-7.918,-4.182,2.866);
  highStems(s,f,-8.343,1.758,2.61,2.101,.705,67,1.154);
  meadow(s,-8.462,2.317,.129,3.371,116,1.45);
  meadow(s,11.738,15.683,2.192,3.219,42,.318);
  for(const x of [-8.23,-7.132]){
    piece(s,f,x-.051,x+.053,-.097,1.935,-9.931,-9.837,'#d5aa4f');
    piece(s,f,x-.051,x+.053,-.097,1.935,-6.741,-6.657,'#d5aa4f');
    beam(c.b,f.point(x,1.892,-9.88),f.point(x,1.895,-6.719),.06,.056,gold);
  }
}

// Собранные у забора волнистые листы. Каждый опирается на стену.
function stackedSlate(s,x0,x1,z,base,reach,shade,n){
  const {f,c}=s,d=(x1-x0)/n;
  for(let j=0;j<n;j++){
    const u=x0+j*d-.073,t=z+.239*Math.cos(j*2.156),h=reach+.146*Math.sin(j*1.245);
    const color=tone(shade,.857+.192*Math.cos(j*2.527));
    const P=(x,upper,m=0)=>f.point(x,upper?h:height(s,f,x,t)-.024,upper?base+m:t+m);
    c.b.quad(P(u,false),P(u+d+.073,false),P(u+d+.073,true),P(u,true),color);
    c.detail(batch=>{
      for(let k=0;k<=8;k++){
        const x=u+d*k/8;
        beam(batch,P(x,false,.018),P(x,true,.02),.029,.034,tone(color,.673));
      }
    });
  }
}
// Кирова, 102. Плоские стены из красного кирпича на кадре 2019 года.
// К 2025 г. над ними появились высокий асимметричный фронтон из плит
// и тёмная крыша. Проёмы со стороны улицы пока закрыты щитами.
function newMansard(s){
  const {f,c}=s,l=2.773,r=9.777,b=-2.351,a=-10.218,H=3.453;
  const redBrick=paint('#af5d43'),chip=paint('#d6b47e'),dark=paint('#532d2f');
  const body=volume(s,l,r,a,b,H,redBrick,.532,'brick',ash);
  const g=body[0],W=g.length,ridge=1.938;
  roof(s,g,b-a,[[0,H],[ridge,7.392],[W,4.342]],dark,chip,'#674239',.36,.131);
  {
    const wall=body[1];
    piece(s,wall,0,wall.length,H-.029,4.316,.021,.062,chip);
    for(const x of [1.679,5.926])doubleSash(s,wall,x,1.587,1.133,1.399,2,1,snow,umber);
  }
  for(const face of [g,body[2]]){
    const high=u=>face===g?(u<ridge?H+u/ridge*(7.392-H):7.392-(u-ridge)/(W-ridge)*3.05):
      (W-u<ridge?H+(W-u)/ridge*(7.392-H):7.392-(W-u-ridge)/(W-ridge)*3.05);
    c.detail(batch=>{
      for(let j=0;j<6;j++){
        const x=j*1.176;
        if(high(x)<H+.022)continue;
        plane(batch,face,x,x+.013,H,high(x)-.013,.016,paint('#b99867'));
      }
      for(let j=0;j<210;j++){
        const u=.076+(W-.152)*((j*.678112+.107*Math.sin(j*1.29)+1)%1);
        const v=curve(H+.114,high(u)-.139,(.5+.496*Math.sin(j*3.932)));
        if(v<H+.074)continue;
        const color=tone(chip,j%2?.825:1.227);
        batch.face(face.point(u-.039,v,.02),face.point(u+.068,v+.028,.02),
          face.point(u-.011,v+.077*Math.sin(j*1.82),.02),color);
      }
    });
  }
  // Patched brickwork and the lighter wood of the sealed openings.
  const boardedPanel=(face,u,w,y,h)=>{
    ledge(s,face,u,w+.154,y-.073,y+h+.095,.07,brown);
    piece(s,face,u-w/2,u+w/2,y,y+h,.069,.099,chip);
    piece(s,face,u-w/2-.098,u+w/2+.105,y+h-.028,y+h+.076,.087,.146,wood);
    for(const i of [-1,1])piece(s,face,u+i*w*.5-.022,u+i*w*.5+.029,y,y+h,.097,.129,pine);
  };
  boardedPanel(g,1.836,1.887,1.452,1.447);
  boardedPanel(g,4.669,1.156,.373,2.987);
  boardedPanel(body[3],2.171,1.013,1.478,1.443);
  for(const u of [1.52,5.375])sash(s,body[2],u,1.036,1.191,1.46);
  const y=steps(s,body[2],3.503,1.481,.29,.786);
  door(s,body[2],3.503,y,1.01,ash);
  stackedSlate(s,3.024,7.891,-1.033,b+.155,1.126,cloud,6);
  const fence=fromEnds(s,spans.brickFront),cross=fromEnds(s,spans.brickSide);
  const darkBoards=paint('#69493d');
  pickets(s,back(fence,0,9.118,0),1.623,darkBoards);
  pickets(s,back(fence,9.118,10.156,0),1.674,brown,1);
  pickets(s,back(fence,10.156,fence.length,0),1.622,darkBoards);
  pickets(s,cross,1.521,darkBoards);
  const sign=back(fence,11.162,10.187,0);
  label(s,sign,.465,1.336,'102',.359,.247);
  fill(s,[[2.286,-.655],[3.245,-.594],[3.495,6.863],[2.511,6.874]],'#907c65',.031);
  fill(s,[[2.506,7.131],[3.542,7.048],[4.15,10.577],[2.462,10.563]],'#b8ac94',.036);
  meadow(s,4.06,11.925,1.234,6.823,137,1.543);
  highStems(s,f,-3.421,.541,4.844,6.537,.678,36,.982);
  meadow(s,-3.44,1.198,.18,6.398,103,.653);
  meadow(s,-3.974,-2.926,-10.376,9.89,131,1.699);
  bed(s,f,-.167,2.159,7.48);bed(s,f,6.347,10.77,7.583);
}


// Волжская, 8. Домик под очень крутой крышей стоит у правой части
// участка. Серый профлист почти полностью перекрывает нижний сруб.
// Двойное окно в торце видно поверх ограды с обеих сторон улицы.
function volga(s){
  const {f,c}=s,l=-5.379,r=.796,a=-4.118,b=2.083,H=2.137,peak=6.964;
  const sheetMetal=paint('#943d31'),tileSeam=paint('#552c29'),timberCol=paint('#c8a475');
  const body=volume(s,l,r,a,b,H,'#9a6439',.184,'b',umber);
  for(const wall of body)logWall(s,wall,.227,H,'#966339',pine);
  const g=body[0],m=g.length/2,run=m+.256,low=H-.4;
  oldRoof(s,g,b-a,H,peak-H,sheetMetal,timberCol,tileSeam,.475,0);
  for(const face of [g,body[2]]){
    const rear=face===body[2];
    const y=3.306;
    piece(s,face,m-.691,m+.698,y-.081,y+1.269,.017,.072,wood);
    doubleSash(s,face,m,y,1.173,1.142,2,1,'#856038',pine,.074);
    planeAt(s,face,m-.038,m+.028,y-.021,y+1.161,.153,umber);
    for(const [x,v]of [[.313,1.73],[2.547,1.181],[4.313,1.661]])
      if(!rear)piece(s,face,x,x+.173,v-.182,v+.118,.188,.232,brown);
    c.detail(batch=>{
      for(let j=0;j<216;j++){
        const u=.125+(m*2-.25)*((j*.647464+.107*Math.sin(j*2.41)+1)%1);
        const max=H+(1-Math.abs(u-m)/m)*(peak-H);
        if(max<H+.178)continue;
        const y=curve(H+.09,max-.115,.5+.492*Math.cos(j*3.14362));
        batch.face(face.point(u-.028,y+.015,.021),face.point(u+.031,y-.027,.021),
          face.point(u-.015,y+.061*Math.sin(j*1.83),.021),tone(timberCol,.857+.346*Math.sin(j*2.405)));
      }
      for(let i=0;i<18;i++)for(const sign of [-1,1]){
        const t=(i+.092)/18,x=m+sign*run*t,h=peak+(low-peak)*t;
        block(batch,face,x-.037,x+.047,h-.137,h-.042,.043,.418,tileSeam);
      }
    });
  }
  // Shallow horizontal steps and longitudinal seams in the stamped
  // metal roofing, with no opaque side fascia across the gable window.
  for(const [side,theta] of [[body[1],1],[body[3],-1]]){
    const point=(v,z,h=0)=>side.point(z,low+(peak-low)*v+h,run*(1-v)-m);
    c.detail(batch=>{
      for(let k=1;k<19;k++){
        const v=k/19;
        beam(batch,point(v,-.454,.006),point(v,side.length+.458,.006),.023,.022,tileSeam);
      }
      for(let k=0;k<35;k++){
        const d=-.423+k*(side.length+.841)/34;
        beam(batch,point(0,d,.017),point(1,d,.016),.033,.047,
          tone(sheetMetal,.884+.167*Math.sin(k*2.435)));
      }
    });
    if(theta>0){
      const y=steps(s,body[2],m,1.333,.179,.536);
      door(s,body[2],m,y,.916,brown);
      doubleSash(s,side,4.857,.715,1.07,.919,2,1,pine,umber,.076);
    }else{
      for(const x of [1.574,4.605])doubleSash(s,side,x,.807,1.152,.871,2,1,wood,brown,.071);
    }
  }
  const line=fromEnds(s,spans.volgaFront),steelGray=paint('#99988a');
  // The horizontal seam marks the gate. Two lower panels set back
  // from the plot edge leave room for the approach on the left.
  sheet(s,back(line,0,15.218,0),2.19,steelGray);
  corrugatedGate(s,back(line,15.221,19.351,0),2.063,2.159,steelGray);
  sheet(s,back(line,19.352,line.length,0),2.063,'#886052');
  for(const x of [15.19,19.383])post(s,line,x,2.216,.072,slate);
  utilityBox(s,-3.915,4.991,8.159,1.313,ash,true);
  fill(s,[[6.313,3.873],[9.735,3.855],[10.441,6.049],[5.626,6.042]],'#ae9c7f',.042);
  fill(s,[[1.422,-.963],[3.145,-1.005],[9.581,2.787],[9.461,3.713],
    [6.761,3.68],[1.416,.574]],'#ac9c88',.036);
  fill(s,[[1.46,-.995],[1.407,-5.322],[-2.748,-5.271],[-2.742,-6.257],
    [2.59,-6.384],[2.977,-1.049]],'#ab9982',.032);
  highStems(s,f,-6.996,3.271,4.671,4.782,.485,41,.793);
  meadow(s,-8.027,5.018,4.133,5.593,111,.346);
  meadow(s,10.938,15.856,4.254,5.721,43,1.407);
  meadow(s,1.645,8.614,-7.991,-1.267,81,.976);
}


const plantings=[
  // улица Кирова, 94
  [2323.3,1087.15,4.457,5,0],
  [2321.41,1085.31,5.629,5,5],
  [2316.28,1085.09,6.991,2,4],
  [2319.5,1080.63,6.662,3,3],
  [2312.91,1081.68,3.423,5,2],
  [2326.03,1091.3,3.209,5,1],
  [2326.86,1090.27,2.036,6,0],
  [2328.4,1088.67,1.63,6,5],
  [2324.22,1090.79,1.571,6,4],
  [2321.67,1090.09,1.097,6,3],
  [2319.17,1089.27,1.319,6,2],
  [2315.67,1087.04,1.497,6,1],
  [2314.42,1087.53,1.823,6,0],
  [2325.44,1078.16,2.361,6,5],
  [2328.44,1076.04,1.638,6,4],
  // улица Кирова, 140
  [2802.51,1225.3,10.683,2,3],
  [2804.19,1221.99,9.053,2,2],
  [2806.9,1214.72,5.631,5,1],
  [2805.17,1232.04,1.243,6,0],
  [2803.64,1231.09,1.171,6,5],
  [2815.6,1220.26,1.799,6,4],
  [2816.78,1221.05,1.515,6,3],
  [2818.26,1218.78,1.978,6,2],
  [2812.84,1215.33,1.146,6,1],
  [2822.14,1221.98,2.136,6,0],
  // улица Кирова, 152
  [2965.42,1297.08,6.603,5,0],
  [2966.71,1296.91,1.967,6,5],
  [2965.25,1271.86,4.731,5,4],
  [2966.23,1272.2,1.789,6,3],
  [2945.62,1288.99,1.221,6,2],
  // Шибановская улица, 41
  [-1890.49,1300.12,4.522,5,3],
  [-1889.97,1301.54,2.381,6,2],
  [-1890.84,1299.17,1.417,6,1],
  [-1889.53,1299.82,1.321,6,0],
  [-1891.71,1299.0,1.836,6,5],
  [-1894.36,1297.97,1.316,6,4],
  [-1896.16,1297.82,0.976,6,3],
  [-1897.91,1296.67,1.232,6,2],
  [-1887.77,1303.25,2.103,6,1],
  [-1889.15,1313.01,7.414,3,0],
  [-1885.98,1307.82,4.175,5,5],
  // улица Кирова, 24
  [1289.8,844.12,4.39,5,0],
  [1287.04,845.94,3.875,5,5],
  [1288.38,847.33,3.277,5,4],
  [1290.27,848.28,2.061,6,3],
  [1289.22,848.19,1.92,6,2],
  [1287.14,847.57,2.154,6,1],
  [1285.51,847.21,2.321,6,0],
  [1284.5,846.76,2.702,6,5],
  [1282.99,846.58,2.282,6,4],
  [1281.98,846.48,1.731,6,3],
  [1281.08,846.35,1.258,6,2],
  [1291.31,841.74,4.611,5,1],
  [1290.62,837.22,1.717,6,0],
  [1280.95,842.45,1.313,6,5],
  // улица Кирова, 102
  [2413.12,1116.53,5.012,5,3],
  [2413.66,1117.36,1.631,6,2],
  [2415.49,1116.5,3.574,5,1],
  [2418.6,1108.77,2.759,5,0],
  [2417.51,1111.31,1.494,6,5],
  [2405.55,1108.22,4.047,5,4],
  [2404.13,1110.12,3.073,5,3],
  [2404.58,1111.14,2.251,6,2],
  [2404.7,1112.66,2.168,6,1],
  [2406.4,1115.01,1.112,6,0],
  [2414.24,1118.64,1.674,6,5],
  // Волжская улица, 8
  [-1148.36,1341.05,2.818,5,0],
  [-1141.6,1338.2,2.765,5,5],
  [-1145.56,1339.11,1.975,6,4],
  [-1160.56,1341.32,2.053,6,3],
  [-1143.95,1338.74,1.073,6,2],
];
