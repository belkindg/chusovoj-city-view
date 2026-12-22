// Улицы старого Чусового, Лямино и Нового города. Пропорции и отделка
// со снимков 2013 и 2019 гг., на Кирова и Шибановской добавлена съёмка
// августа 2025 г. Оси фасадов из исходных контуров. Участки вытянуты
// вдоль этих осей, высота крылец и заборов следует за рельефом.
import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, tone, levels, surface, frames, flat, drain, xz, mix,
  metal, zinc, glass } from './newtown_forms.js';
import { diamond } from './old_windows.js';

const plots={
  '402632002':[1,beregovaya],
  '232950773':[3,kalinskaya],
  '430195546':[2,musinskaya],
  '428578517':[0,naberezhnaya],
  '430209475':[7,shkolnaya],
  '402836502':[6,kirova],
  '401708643':[1,shibanovskaya],
  '425795030':[2,pobedy],
};
export const cityShoreIds=new Set(Object.keys(plots));
// The outline can include an open forecourt, passage or yard. Each
// individual volume registers its own walls and stair approaches.
export const cityShoreOpen=new Set(cityShoreIds);

const snow=paint('#f5efe0'),pearl=paint('#e5decb'),cloud=paint('#acaea9');
const concrete=paint('#9c9689'),granite=paint('#847865'),slate=paint('#54575c');
const steel=paint('#414344'),iron=paint('#392e29'),ash=paint('#6f6559');
const wood=paint('#906e4e'),pine=paint('#c09771');
const cocoa=paint('#613c2c'),umber=paint('#76442b'),terra=paint('#a35237');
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
export function cityShoreModel(c,key,ring){
  const [index,draw]=plots[key];
  draw(site(c,ring,index));
}

const riverFence=[[-6080.7,-335.6],[-6105.9,-355.1]];
const schoolFence=[[-6354.3286,-329.5438],[-6325.8,-327.3]];
const schoolSide=[[-6325.8,-327.3],[-6323.4,-314.4]];
const kirovGate=[[2866.5,1255.2],[2853.4454,1249.6115]];
const kirovWall=[[2870.7,1257.1],[2886.759,1264.2625]];
const shibanFence=[[-1838.7488,1288.7491],[-1864.5052,1286.8391]];
const fanFence=[[1119.8,1854.1],[1123.7,1868.8]];
const fanSide=[[1123.7,1868.8],[1103.1817,1873.9296]];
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
export function cityShorePrepare(data){
  for(const cut of [riverFence,schoolFence,schoolSide,kirovGate,kirovWall,shibanFence,fanFence,fanSide]){
    const [[a,b],[x,z]]=cut;
    data.fences=data.fences.flatMap(row=>{
      const p=row[3];
      if(p[0]<Math.min(a,x)-85||p[0]>Math.max(a,x)+85||
        p[1]<Math.min(b,z)-85||p[1]>Math.max(b,z)+85)return [row];
      return replaceSpan(row,cut);
    });
  }
  data.trees.push(...plantings);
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
function shed(s,f,depth,top,low,col,over=.189){
  const L=f.length,a=f.point(-over,top,over),b=f.point(L+over,top,over),
    c=f.point(-over,low,-depth-over),e=f.point(L+over,low,-depth-over);
  s.c.b.quad(a,b,e,c,paint(col));
  for(const [p,q]of [[a,b],[c,e],[a,c],[b,e]])beam(s.c.b,p,q,.1,.102,tone(col,.67));
  const v=over/(depth+2*over),y=Math.min(top,low)-.119;
  const H=curve(top,low,v),T=curve(low,top,v);
  for(const u of [0,L]){
    s.c.b.quad(f.point(u,y,0),f.point(u,y,-depth),f.point(u,T,-depth),f.point(u,H,0),ash);
  }
  planeAt(s,f,0,L,y,H,-.022,ash);
  s.c.detail(batch=>{
    for(let i=.147;i<L;i+=.213)beam(batch,mix(a,b,i/L),mix(c,e,i/L),.026,.029,tone(col,.753));
  });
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
function trimPosts(s,g,xs,y,h,w,col){
  for(const x of xs){
    piece(s,g,x-w*.5,x+w*.5,y,h,-.042,.083,col);
    planeAt(s,g,x-w*.46,x-w*.332,y,h,.088,tone(col,.81));
  }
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
function vent(s,g,u,h){
  piece(s,g,u-.226,u+.226,h-.175,h+.175,.016,.067,concrete);
  planeAt(s,g,u-.191,u+.191,h-.141,h+.141,.075,charcoal);
  for(let j=0;j<4;j++)planeAt(s,g,u-.19,u+.19,h-.097+j*.058,h-.084+j*.058,.084,ash);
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
function hipped(s,g,depth,h,rise,col,edge=ash,over=.312){
  const L=g.length,b=s.c.b;
  const p=(u,v,q)=>g.point(u,v,q),y=h-.128;
  const trim=Math.min(L*.471,depth*.496);
  const A=p(-over,y,over),B=p(L+over,y,over),C=p(L+over,y,-depth-over),D=p(-over,y,-depth-over);
  const E=p(trim,h+rise,-depth*.5),F=p(L-trim,h+rise,-depth*.5);
  b.quad(A,B,F,E,paint(col));b.quad(C,D,E,F,paint(col));
  b.face(B,C,F,paint(col));b.face(D,A,E,paint(col));
  for(const [a,z]of [[A,B],[B,C],[C,D],[D,A]])beam(b,a,z,.116,.166,paint(edge));
  for(const [a,z]of [[A,E],[B,F],[C,F],[D,E],[E,F]])beam(b,a,z,.103,.099,tone(col,1.157));
  // Parallel ribs stop at the hip of the adjoining roof plane.
  s.c.detail(batch=>{
    for(const [a,z,r,t,n]of [[A,B,E,F,L],[D,C,E,F,L],[A,D,E,E,depth],[B,C,F,F,depth]]){
      const count=Math.ceil(n/.22),cut=(r===t?.5:(trim+over)/(L+2*over));
      for(let j=1;j<count;j++){
        const u=j/count,P=mix(a,z,u);
        const Q=u<cut?mix(a,r,u/cut):u>1-cut?mix(z,t,(1-u)/cut):r===t?r:mix(r,t,(u-cut)/(1-2*cut));
        beam(batch,P,Q,.018,.028,tone(col,.714));
      }
    }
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
function wiredGate(s,g,h,col,posts=true){
  const a=height(s,g,0),z=height(s,g,g.length);
  if(posts)for(const u of [0,g.length])post(s,g,u,h+.038,.073,col);
  for(const q of [.114,h-.133])beam(s.c.b,g.point(0,a+q),g.point(g.length,z+q),.061,.063,paint(col));
  const count=Math.ceil(g.length/.153);
  for(let i=0;i<count;i++){
    const v=(i+.5)/count,u=g.length*v,y=curve(a,z,v);
    planeAt(s,g,u-.014,u+.014,y+.047,y+h-.031,.019,col);
    s.c.b.face(g.point(u-.04,y+h-.053,.019),g.point(u+.04,y+h-.053,.019),
      g.point(u,y+h+.037,.019),paint(col));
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
function groundBoard(s,g,a,b,d,w,mat){
  const y=height(s,g,(a+b)*.5,d);
  piece(s,g,a,b,y+.024,y+.082,d-w*.5,d+w*.5,mat);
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
function beregovaya(s){
  const {c,f}=s,L=f.length,l=8.547,m=(L-l)*.5,depth=12.158;
  const base=.311,eave=3.408,knee=6.318,peak=7.721;
  const rust=paint('#874838'),board=paint('#b08665'),faded=paint('#8e7461');
  const body=volume(s,l,L,-depth,0,eave,faded,base,'b');
  const g=body[0],W=g.length;
  zigzag(s,g,0,W,base,eave-.433,8,board);
  siding(s,g,0,W,eave-.439,eave,wood,.167,0);
  roof(s,g,depth,[[0,eave],[1.374,knee],[m,peak],[W-1.374,knee],[W,eave]],
    rust,board,brown,.292,.903);
  for(const face of [g,body[2]]){
    // Scribe the upper planks against the two changing roof slopes.
    c.detail(batch=>{
      for(let x=.098;x<W;x+=.152){
        const u=Math.min(x,W-x),t=u<1.374?curve(eave,knee,u/1.374):curve(knee,peak,(u-1.374)/(m-1.374));
        plane(batch,face,x-.056,x+.058,eave,t-.046,.012,tone(faded,.964+.246*Math.cos(x*4.114)));
        plane(batch,face,x-.076,x-.063,eave,t-.046,.017,tone(faded,.655));
      }
    });
  }
  // Two separate strips of chevron panelling flank the upper opening.
  for(const k of [-1,1]){
    const l=k<0?m-2.184:m+1.116;
    zigzag(s,g,l,l+1.068,eave+.063,6.081,2,k<0?faded:board,.027);
    smallBeam(c.b,g,m+k*1.087,3.73,m+k*1.087,6.253,.068,.083,wood);
  }
  piece(s,g,m-1.153,m+1.153,3.719,5.909,.033,.106,ash);
  doubleSash(s,g,m,4.602,2.085,1.092,4,2,ash,iron,.109);
  piece(s,g,m-1.433,m+1.433,3.746,3.868,.108,.63,brown);
  piece(s,g,m-1.369,m+1.369,3.845,4.588,.521,.591,ash);
  siding(s,g,m-1.371,m+1.371,3.859,4.591,ash,.142,0,.598);
  for(const x of [m-1.361,m,m+1.361])
    piece(s,g,x-.031,x+.031,3.853,4.894,.513,.606,iron);
  piece(s,g,m-1.412,m+1.412,4.849,4.927,.513,.613,iron);
  lowerEave(s,g,3.456,.939,'#894f3f');
  for(let j=0;j<10;j++){
    const x=.161+j*.806;
    if(j%3!==1)continue;
    c.b.quad(g.point(x,3.667,.021),g.point(x+.646,3.667,.021),
      g.point(x+.646,3.389,.941),g.point(x,3.389,.941),j===4?zinc:ash);
  }
  const left=W*.743,right=W*.296;
  boarded(s,g,left,1.154,.978,1.562,'#6e4437');
  piece(s,g,left-.55,left+.516,1.233,1.283,.121,.145,pine);
  piece(s,g,left-.533,left+.528,2.01,2.067,.119,.142,wood);
  sash(s,g,right,1.152,1.073,1.55,2,snow,true);
  for(const x of [left,right]){
    piece(s,g,x-.569,x+.57,.321,1.079,.026,.059,wood);
    siding(s,g,x-.567,x+.566,.338,1.066,wood,.119,0,.073);
  }
  for(const wall of [body[1],body[2]]){
    siding(s,wall,0,wall.length,.32,eave,faded,.172,1);
    for(const x of [.263,.657])sash(s,wall,x*wall.length,1.112,1.027,1.326,2,plain,true);
  }
  piece(s,f,14.277,14.889,5.679,7.981,-7.514,-6.897,'#a3916d');
  piece(s,f,14.219,14.949,7.931,8.123,-7.582,-6.855,iron);
  const wing=timber(s,5.781,l,-depth,0,2.993,faded,.313,granite,true);
  shed(s,wing[3],l-5.781,3.062,3.596,'#b1aea4',.161);
  const walk=steps(s,wing[0],1.298,1.793,.254,.654,wood);
  door(s,wing[0],1.298,walk,1.493,ash);
  zigzag(s,wing[0],.574,2.022,walk+.118,walk+2.012,2,'#6e5b4a',.153);
  doubleSash(s,wing[0],1.296,2.408,1.67,.296,3,1,cloud,wood);
  const yard=volume(s,.042,5.796,-depth,-.059,2.071,'#b7b2a5',.214,'plaster');
  shed(s,yard[3],5.76,2.16,3.063,'#86796a',.152);
  for(let i=0;i<3;i++){
    const x=.258+i*1.864;
    planeAt(s,yard[0],x,x+1.446,.645,1.79,.018,i===1?'#a09f96':'#c0baad');
    planeAt(s,yard[0],x+.033,x+1.419,.671,1.771,.022,'#aaa99e');
  }
  c.detail(batch=>{
    const edge=yard[0];
    for(let x=.071;x<edge.length-.056;x+=.154){
      const top=2.183+x*.147;
      plane(batch,edge,x-.054,x+.075,2.069,top,.019,tone(ash,.852+.247*Math.sin(x*12.631)));
    }
  });
  const aux=steps(s,yard[3],7.972,1.227,.126,.611,concrete);
  door(s,yard[3],7.972,aux,.942,ash);
  const fence=front(s,-5.184,20.046,15.398);
  for(const [u,v,h,col] of [[0,9.431,1.652,ash],[9.431,10.726,1.459,wood],[10.726,fence.length,1.611,'#54473e']])
    pickets(s,back(fence,u,v,0),h,col);
  pickets(s,side(s,-5.181,-7.835,15.418),1.578,ash);
  fill(s,[[6.207,.049],[7.645,.044],[7.117,5.403],[5.738,11.99],[5.319,15.363],
    [4.199,15.363],[4.793,12.046],[6.189,5.127]],'#8b8165',.03);
  meadow(s,7.52,19.347,.82,14.771,255,3.189);
  meadow(s,-4.337,4.964,.863,14.521,192,1.513);
}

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
function logs(s,g,u0,u1,d0,rows,r){
  const [x,z]=pt(g,(u0+u1)/2,d0),base=s.c.at(x,z)-s.y;
  for(let k=0;k<rows;k++){
    for(let j=0;j<4-k;j++){
      const y=base+r+k*r*1.759,d=d0+(j+k*.5)*2.073*r;
      const a=u0+.238*Math.sin(j*3.333+k),b=u1+.259*Math.cos(j*6.483+k);
      const col=[wood,ash,cocoa,pine,umber][(j+k*3)%5];
      const rim=(u,i)=>g.point(u,y+r*Math.sin(i*TAU/8),d+r*Math.cos(i*TAU/8));
      for(let i=0;i<8;i++){
        s.c.b.quad(rim(a,i),rim(b,i),rim(b,i+1),rim(a,i+1),tone(col,.921+.154*Math.cos(i)));
        for(const p of [a,b])s.c.b.face(g.point(p,y,d),rim(p,i),rim(p,i+1),pine);
      }
    }
  }
}

// Калинская, 5. Сруб с белёными торцами брёвен. Две крыши разной
// высоты сходятся перед окном в тёмной пристройке у поворота дороги.
function kalinskaya(s){
  const {c,f}=s,L=f.length,w=8.291,D=6.984,logsColor=paint('#634f42');
  const main=volume(s,0,w,-D,0,3.744,logsColor,.939,'b',slate);
  for(const g of main)logWall(s,g,.933,3.746,logsColor,snow);
  const silver=paint('#b8b8b3'),ridge=6.476;
  oldRoof(s,main[3],w,3.744,ridge-3.744,silver,wood,slate,.382,.144);
  for(const g of [main[3],main[1]]){
    for(let j=0;j<12;j++)planeAt(s,g,.3+j*.267,g.length-.299-j*.267,
      3.766+j*.219,3.788+j*.219,.013,tone(wood,.694));
  }
  for(const u of [1.718,3.979,6.374])sash(s,main[0],u,1.528,1.093,1.737,2,pearl,false,.056);
  for(const u of [1.359,4.725])sash(s,main[3],u,1.516,1.075,1.684,2,snow,false,.058);
  for(const u of [2.193,5.791])sash(s,main[2],u,1.47,1.039,1.473,2,pearl,true,.066);
  label(s,main[0],7.926,3.018,'Калинская 5',.718,.208);
  stovepipe(s,5.471,-2.453,7.435,5.379,ash,.106);
  // Металлическая лестница на солнечном скате.
  const R=(u,v)=>f.point(u,4.537+v*1.996,-.958-v*2.549);
  for(const u of [4.481,4.968])beam(c.b,R(u,0),R(u,1),.054,.071,ash);
  for(let k=0;k<10;k++)beam(c.b,R(4.43,k/9),R(5.02,k/9),.061,.064,wood);
  const join=timber(s,w,L,-D,-.046,2.942,'#5d5149',.182,granite,true);
  oldRoof(s,join[3],L-w,2.942,1.966,'#715c52','#675545',ash,.246,.781);
  const shedG=join[0];
  siding(s,shedG,0,shedG.length,.185,2.942,ash,.113,0,.027);
  doubleSash(s,shedG,.934,1.678,.821,.455,1,1,snow,iron,.055);
  const step=steps(s,shedG,3.255,1.68,.147,.338,wood);
  door(s,shedG,3.255,step,1.293,'#436e60');
  siding(s,shedG,2.611,3.903,step,step+2.096,'#426358',.169,0,.121);
  piece(s,shedG,4.035,4.39,1.249,1.751,.057,.179,'#5d878b');
  for(const u of [5.543,8.67])piece(s,shedG,u-.056,u+.056,.191,2.886,-.018,.087,ash);
  const out=join[1];
  planeAt(s,out,1.592,4.932,.151,2.523,.053,'#665648');
  siding(s,out,1.594,4.932,.158,2.515,ash,.154,0,.069);
  const end=front(s,-1.946,8.104,3.386);
  meshFence(s,end,1.171,ash);
  meshFence(s,side(s,8.092,.053,3.378),1.17,ash);
  pickets(s,side(s,-1.95,-7.651,3.371),1.244,ash,1);
  fill(s,[[10.376,.039],[12.325,.042],[12.973,1.631],[9.855,3.259]],'#958672',.039);
  bed(s,f,.377,7.678,1.871);bed(s,f,.546,6.328,2.758);
  logs(s,f,.775,5.657,4.206,3,.146);
  for(let j=0;j<4;j++)groundBoard(s,f,6.005+.132*j,7.854+j*.079,3.586+j*.198,.165,j%2?ash:pine);
  for(const u of [1.147,6.483]){
    const y=height(s,f,u,.871);
    piece(s,f,u-.063,u+.063,y-.03,1.02,.844,.931,ash);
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
function paneGrid(s,g,u,y,width,h,n=4,diamonds=false,casing=pearl){
  const l=u-width*.5,r=u+width*.5;
  piece(s,g,l-.11,r+.11,y-.101,y+h+.098,.026,.069,blue);
  planeAt(s,g,l-.063,r+.066,y-.055,y+h+.066,.081,casing);
  planeAt(s,g,l,r,y,y+h,.088,glass[1]);
  for(let i=0;i<n;i++){
    const x=curve(l,r,i/n),z=curve(l,r,(i+1)/n);
    if(i)planeAt(s,g,x-.021,x+.021,y,y+h,.103,casing);
    if(diamonds){
      for(let j=0;j<2;j++){
        const a=y+j*.5*h,b=a+.5*h;
        for(const k of [-1,1]){
          const X=(x+z)*.5+k*(z-x)*.5,Y=(a+b)*.5;
          segment(s.c.b,g,(x+z)*.5,a,X,Y,.116,.036,casing);
          segment(s.c.b,g,X,Y,(x+z)*.5,b,.116,.036,casing);
        }
      }
    }
  }
  if(!diamonds){
    for(const h0 of [.317,.674])planeAt(s,g,l,r,y+h*h0-.023,y+h*h0+.023,.111,casing);
  }
  piece(s,g,l-.141,r+.143,y-.11,y-.066,.037,.147,tone(casing,.817));
}
function woodpile(s,g,u,v,d,depth,h){
  const n=Math.ceil((v-u)/1.945);
  const cuts=['#a68d72','#715f52','#866a51','#765b43','#b19977'].map(paint);
  for(let i=0;i<n;i++){
    const a=curve(u,v,i/n),b=curve(u,v,(i+1)/n),y=height(s,g,(a+b)*.5,d);
    const size=h*(.933+.051*Math.sin(i*4.61));
    piece(s,g,a+.079,b-.069,y-.069,y+size*.865,d+.026,d+depth-.154,cocoa);
    s.c.detail(batch=>{
      for(let j=0;j<15;j++){
        const l=a+.127*Math.sin(j*2.346+i),r=b+.119*Math.cos(i*4.708+j*2.549);
        const z=d+depth+.092*Math.sin(i*2.231+j*3.46),k=y+size*j/15;
        const col=cuts[(i+j*3+Math.floor(Math.sin(2.43*i+j)*11)+25)%5];
        const Q=k+.032*Math.cos(i+j*2.233),Z=z+.142*Math.cos(j*5.222+i);
        const frontL=g.point(l,k,z),frontR=g.point(r,Q,Z);
        const lo=g.point(l,k-size*.061,z),ro=g.point(r,Q-size*.06,Z);
        batch.quad(frontL,frontR,g.point(r,Q,d+.03),g.point(l,k,d),col);
        batch.quad(frontL,frontR,ro,lo,tone(col,.762));
        batch.quad(frontR,ro,g.point(r,Q-size*.061,d+.03),g.point(r,Q,d+.03),pine);
        batch.quad(frontL,lo,g.point(l,k-size*.061,d),g.point(l,k,d),wood);
      }
    });
  }
}
// Мусинская, 49. На стыке малиновой и бурой крыш находится вынесенная
// вперёд веранда. За ней в тени — двустворчатый вход с узкой фрамугой.
function musinskaya(s){
  const {c,f}=s,L=f.length,l=10.473,b=-1.491,a=-9.599,eave=4.012;
  const trim=paint('#20538a'),claret=paint('#a43843'),ivory=paint('#e4dfcd');
  const dark=paint('#714d40'),honey=paint('#c99d54');
  const home=timber(s,l,L,a,b,eave,ivory,1.307,dark,true);
  const frontWall=home[0],W=frontWall.length;
  for(const g of home){
    siding(s,g,0,g.length,.126,1.298,dark,.153,1,.014);
    planeAt(s,g,0,g.length,3.565,3.763,.031,honey);
    piece(s,g,-.067,g.length+.071,3.731,3.999,-.053,.166,trim);
    piece(s,g,-.119,g.length+.123,3.851,3.941,-.063,.213,'#3c6a91');
    trimPosts(s,g,[.091,g.length-.091],1.307,3.615,.229,straw);
  }
  oldRoof(s,home[1],W,eave,2.778,claret,'#46718d',trim,.425,.165);
  const end=home[1],w=end.length;
  lowerEave(s,back(end,.279,w-.279,0),4.042,.539,'#a9553f');
  doubleSash(s,end,w*.5,5.099,.662,.877,2,2,pearl,trim);
  c.detail(batch=>{
    for(let t=.077;t<w;t+=.158){
      const y=eave+Math.min(t,w-t)*2.778/(w*.5);
      plane(batch,end,t-.013,t+.011,eave,y,.013,tone(trim,.684));
    }
    // Rows of the profiled steel tiles meet at the main ridge.
    for(let j=0;j<13;j++){
      const a=(j+.5)/13;
      smallBeam(batch,frontWall,-.402,3.811+2.995*a,W+.384,3.811+2.995*a,
        .306-a*(.306+w*.5),.031,tone(claret,1.349));
    }
  });
  for(const u of [2.045,5.618,8.313]){
    doubleSash(s,frontWall,u,1.692,1.004,1.573,2,1,pearl,wood);
    vent(s,frontWall,u,.861);
  }
  for(const u of [2.576,5.527])doubleSash(s,end,u,1.678,1.213,1.604,2,1,snow,wood);
  for(const u of [2.479,5.318,8.027])sash(s,home[2],u,1.679,1.19,1.562,2,pearl);
  dish(s,frontWall,4.607,2.815);
  label(s,frontWall,4.489,3.379,'Мусинская 49',1.084,.197);
  const shedFront=-.398;
  const store=timber(s,.049,l,-9.496,shedFront,3.492,'#706052',.155,granite,true);
  oldRoof(s,store[3],l-.049,3.492,2.971,'#905342','#796053',ash,.331,.664);
  const barn=store[0];
  piece(s,barn,.016,barn.length,2.841,2.952,-.024,.081,wood);
  doubleSash(s,barn,4.104,1.836,1.046,.463,2,1,pearl,ash);
  const gate=7.411,y=steps(s,barn,gate,2.146,.187,.51,wood);
  for(const u of [gate-.493,gate+.493]){
    piece(s,barn,u-.492,u+.492,y,y+2.143,.024,.097,'#683a2e');
    siding(s,barn,u-.486,u+.487,y,y+2.139,umber,.132,0,.108);
  }
  paneGrid(s,barn,gate,y+2.185,1.892,.356,5,false,wood);
  switchboard(s,barn,6.052,1.479);
  const veranda=timber(s,8.639,11.567,-1.54,.801,3.164,'#75483c',.193,granite,true);
  oldRoof(s,veranda[0],2.323,3.164,.435,'#8c5a48',wood,cocoa,.182,.522);
  for(const x of [.776,2.134])paneGrid(s,veranda[0],x,1.554,1.214,1.369);
  paneGrid(s,veranda[1],1.248,1.549,1.748,1.364,5);
  vent(s,veranda[0],1.934,.674);switchboard(s,veranda[0],.484,1.131);
  fill(s,[[6.287,-.389],[8.421,-.389],[8.507,2.938],[5.485,3.052]],'#98856c',.033);
  pickets(s,front(s,-4.418,3.528,.904),1.411,ash,0);
  pickets(s,front(s,20.164,28.695,1.744),1.139,'#81745d',1);
  pickets(s,side(s,20.16,1.751,-1.483),1.136,ash,1);
  utility(s,19.474,2.019,8.533,wood);
  houseConnection(s,19.474,2.019,8.533,frontWall,5.268,3.561,.398);
  woodpile(s,f,13.654,19.017,1.245,.976,1.282);
  stonePatch(s,11.769,1.821,.974,1.391,concrete);
  meadow(s,20.783,27.984,-8.524,1.329,155,2.865);
}

function gardenTent(s){
  const {c}=s,l=5.645,r=8.956,a=4.787,b=8.432;
  const green=paint('#527866'),light=paint('#a2b7a5'),L=2.288;
  const ring=rect(s,l,r,a,b),tops=ring.map(([x,z])=>[x,s.y+L-.533,z]);
  const apex=s.f.point((l+r)/2,L+.187,(a+b)/2);
  for(const [i,g]of frames(ring,s.y).entries()){
    const [x,z]=ring[i],y=c.at(x,z);
    beam(c.b,[x,y-.059,z],tops[i],.05,.051,pearl);
    c.b.face(tops[i],tops[(i+1)%4],apex,i%2?green:light);
    beam(c.b,tops[i],tops[(i+1)%4],.079,.101,green);
    const w=g.length,t=L-.571;
    const base=height(s,g,w*.5);
    for(let j=0;j<18;j++){
      const a=w*j/18,b=w*(j+1)/18,h=(j<4||j>13)?base+.093:t-.155;
      planeAt(s,g,a,b,h,t,.021,j%2?pearl:green);
    }
    if(i===0||i===3){
      planeAt(s,g,w*.225,w*.775,base+.35,t-.141,.009,'#a1a8a2');
      const Y=base+.377,A=(t-Y)*.565,R=w*.273;
      for(let k=0;k<3;k++)planeAt(s,g,w*(.369+k*.13),w*(.369+k*.13)+.024,Y,t-.142,.016,pearl);
      for(let j=0;j<16;j++){
        const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
        segment(c.b,g,w*.5+R*Math.cos(a),Y+A+.586*Math.sin(a),
          w*.5+R*Math.cos(b),Y+A+.586*Math.sin(b),.022,.043,pearl);
      }
      for(const H of [Y+.047,Y+A])planeAt(s,g,w*.228,w*.772,H,H+.034,.027,pearl);
    }
  }
}

// Набережная, 85. Тёмная полоса внизу сруба, голубая «ёлочка» и
// светлые накладки на углах. Палатка в огороде видна на снимках 2013 г.
function naberezhnaya(s){
  const {f}=s,L=f.length,W=8.794,base=.127,eave=3.391;
  const azure=paint('#6898bf'),stripe=paint('#205386'),trim=paint('#4578ac');
  const home=volume(s,0,W,-8.734,0,eave,azure,base,'b',slate);
  hipped(s,home[0],8.734,eave,2.507,'#a59c8e',ash,.413);
  for(const g of home){
    const w=g.length;
    zigzag(s,g,.068,w-.057,.799,3.159,8,azure);
    piece(s,g,-.026,w+.027,.208,.864,-.014,.043,stripe);
    piece(s,g,-.024,w+.026,3.028,3.293,.008,.079,'#506e84');
    trimPosts(s,g,[.215,w-.211],.063,3.299,.365,trim);
    for(const x of [.223,w-.219]){
      for(const t of [-1,1])planeAt(s,g,x+t*.145-.013,x+t*.145+.013,.253,3.105,.092,cloud);
      for(const y of [1.219,2.381])diamond(s.c.b,g,x,y,.102,.172,y>2?.854:.216,pearl);
      planeAt(s,g,x-.154,x+.149,1.573,1.601,.105,plain);
    }
  }
  for(const [g,xs]of [[home[0],[1.957,4.52,6.955]],[home[3],[1.792,4.439,6.827]],[home[2],[2.332,5.607]]])
    for(const u of xs)doubleSash(s,g,u,1.037,1.056,1.605,1,1,pearl,trim);
  trimPosts(s,home[0],[5.778],.21,3.076,.294,trim);
  label(s,home[0],5.78,2.754,'85',.328,.286);
  const wing=timber(s,W,L,-8.731,-.127,2.63,'#635249',.166,granite,true);
  shed(s,wing[1],L-W,2.683,3.381,'#736457',.22);
  const landing=steps(s,wing[0],2.313,1.527,.338,.868,wood);
  door(s,wing[0],2.313,landing,1.036,'#475969',true);
  const store=timber(s,L+.056,14.738,-6.312,.915,2.173,'#745843',.14,granite,true);
  oldRoof(s,store[0],7.238,2.173,.561,'#8b4637',wood,ash,.168,.407);
  const y=steps(s,store[0],1.24,1.139,.086,.431,wood);
  door(s,store[0],1.24,y,.937,ash);
  piece(s,f,2.965,3.572,5.049,6.196,-4.649,-4.065,ash);
  piece(s,f,2.904,3.652,6.061,6.21,-4.735,-3.983,slate);
  const line=fromEnds(s,riverFence);
  pickets(s,back(line,0,4.746,0),1.228,ash,1);
  pickets(s,back(line,4.746,6.107,0),1.364,wood,1);
  pickets(s,back(line,6.107,line.length,0),1.192,'#847564',1);
  fill(s,[[10.25,-.107],[11.763,-.115],[12.167,4.209],[11.639,9.742],[11.355,11.81],
    [9.984,12.233],[10.027,9.423],[10.531,4.071]],'#a0957c',.037);
  gardenTent(s);
  meadow(s,-8.975,5.143,.597,9.774,340,.828);
  meadow(s,-6.644,-1.143,-11.213,.563,111,.742);
  bed(s,f,.724,5.406,1.828);
}


// Школьная, 12. Три окна в синей раме, кирпично-красная веранда и
// примыкающий низкий двор. На обоих снимках сверху крыша уже красная.
function shkolnaya(s){
  const {c,f}=s,l=3.391,r=f.length,gableH=3.609;
  const dark=paint('#3f5146'),azure=paint('#225f97'),cedar=paint('#955134');
  const main=timber(s,l,r,-7.343,0,gableH,dark,.369,ash,true);
  oldRoof(s,main[3],r-l,gableH,2.371,'#9c372f','#a47855',ash,.279,.233);
  for(const g of main){
    piece(s,g,-.083,g.length+.096,3.372,3.602,-.077,.166,ash);
    trimPosts(s,g,[.185,g.length-.188],.254,3.428,.34,'#35463c');
    planeAt(s,g,.065,g.length-.057,2.922,2.963,.038,iron);
  }
  for(const u of [1.568,4.27,6.947,9.246]){
    const g=main[0];
    piece(s,g,u-.617,u+.617,1.169,2.973,.029,.07,azure);
    c.b.face(g.point(u-.626,2.957,.081),g.point(u+.626,2.957,.081),g.point(u,3.103,.083),azure);
    doubleSash(s,g,u,1.341,.901,1.477,2,1,snow,azure,.087);
    planeAt(s,g,u-.474,u+.476,2.432,2.476,.173,snow);
    piece(s,g,u-.647,u+.647,1.183,1.256,.076,.198,azure);
  }
  for(const [wall,us]of [[main[1],[1.442,3.738,5.855]],[main[2],[2.117,6.394]]]){
    for(const u of us)doubleSash(s,wall,u,1.299,.99,1.55,2,2,pearl,azure);
  }
  piece(s,f,5.452,5.957,4.083,6.319,-3.192,-2.787,umber);
  piece(s,f,5.423,6.006,6.297,6.416,-3.246,-2.748,iron);
  stovepipe(s,8.562,-4.262,6.423,5.287,ash,.084);
  label(s,f,3.869,3.038,'Школьная 12',.749,.154);
  const wing=timber(s,0,l,-7.362,0,3.087,cedar,.467,wood);
  shed(s,wing[3],l,3.178,3.818,'#90897a',.213);
  paneGrid(s,wing[0],1.472,1.633,1.956,1.171,4,true);
  const landing=steps(s,wing[3],5.652,1.457,.28,.927,wood);
  door(s,wing[3],5.652,landing,.908,ash,true);
  const add=timber(s,-4.817,0,-9.802,-3.371,2.349,'#785f4c',.153,wood,true);
  const tail=timber(s,0,2.458,-9.808,-7.334,2.349,'#7c624d',.153,wood,true);
  hipped(s,front(s,-4.823,2.469,-3.365),6.445,2.36,1.327,'#755049',umber,.26);
  doubleSash(s,add[0],2.019,1.519,1.479,.389,4,1,ash,wood);
  doubleSash(s,tail[2],1.081,1.307,.974,.537,2,1,ash,wood);
  const line=fromEnds(s,schoolFence),boards=paint('#b69170');
  const m=11.612,w=1.047;
  for(const [a,b]of [[0,m-w*.5],[m+w*.5,line.length]])pickets(s,back(line,a,b,0),1.921,boards);
  for(let k=0;k<8;k++){
    const u=m-w/2+k*w/8,y=height(s,line,u);
    piece(s,line,u,u+w/8-.007,y+.077,y+1.693+.089*Math.sin((k+.5)*Math.PI/8),-.029,.036,
      tone(boards,.771+.132*Math.sin(k*1.3)));
  }
  piece(s,line,m-.449,m-.365,height(s,line,m)+.899,height(s,line,m)+.968,.019,.115,iron);
  pickets(s,fromEnds(s,schoolSide),1.874,boards);
  fill(s,[[-2.19,-2.232],[-.041,-2.191],[-.036,-.58],[-.971,.338],[-.921,7.614],
    [-1.933,7.609]],'#968770',.037);
  fill(s,[[.921,5.527],[9.163,5.56],[10.711,7.568],[1.154,7.649]],'#aa9e88',.034);
  for(const d of [6.283,6.524,6.759,6.988])groundBoard(s,f,-1.921,-.845,d,.213,wood);
  bed(s,f,2.157,9.832,1.465);
  meadow(s,10.071,14.804,.495,4.663,81,2.941);
}

function ridgeFan(s,g,h,rise,col){
  const n=78,m=g.length*.5;
  s.c.detail(batch=>{
    for(let i=0;i<n;i++){
      const t=i/(n-1),x=t*g.length,y=h+Math.min(t,1-t)*2*rise;
      segment(batch,g,m,h+.018,x,y-.017,.021,.021,tone(col,.729+.37*Math.sin(4.13*i)));
    }
  });
}
function brickPier(s,g,x,h){
  const y=height(s,g,x);
  piece(s,g,x-.172,x+.172,y-.12,y+h,-.169,.17,terra);
  surface(s.c.brick,g,x-.167,x+.167,y-.101,y+h,.176,'#bd7854',1.938,1.427);
  piece(s,g,x-.193,x+.194,y+h-.019,y+h+.051,-.19,.194,brown);
}

// Кирова, 144. Высокий гараж доведён до ограды, рядом за кирпичными
// столбиками остаётся узкий проход. Во дворе жилая часть и тёмные сени.
function kirova(s){
  const {c,f}=s,L=f.length,l=2.831,eave=3.719,ridge=6.268;
  const warm=paint('#ab683c'),old=paint('#835634'),capRed=paint('#b43a30');
  const home=volume(s,l,L,-10.536,0,eave,old,.272,'b',granite);
  for(const [j,g]of home.entries()){
    zigzag(s,g,0,g.length,1.318,eave-.228,j%2?10:8,warm);
    siding(s,g,0,g.length,.274,1.324,old,.133,0);
    piece(s,g,0,g.length,1.258,1.359,.029,.078,'#6b422f');
    trimPosts(s,g,[.093,g.length-.092],.287,3.624,.171,wood);
  }
  const g=home[0],m=g.length*.5;
  oldRoof(s,g,10.537,eave,ridge-eave,capRed,'#a27847',iron,.346,.214);
  ridgeFan(s,g,eave,ridge-eave,wood);
  lowerEave(s,g,eave+.103,.827,capRed);
  piece(s,g,m-.297,m+.294,4.499,5.329,.038,.108,plain);
  planeAt(s,g,m-.246,m+.242,4.556,5.263,.117,glass[1]);
  for(const x of [1.819,5.641]){
    doubleSash(s,g,x,1.673,1.663,1.408,2,1,snow,pearl);
    planeAt(s,g,x-.827,x+.825,2.692,2.742,.104,snow);
  }
  for(const u of [3.521,8.362])doubleSash(s,home[1],u,1.559,1.268,1.429,1,1,snow,wood);
  for(const u of [1.791,4.877])sash(s,home[2],u,1.317,1.224,1.485,2,plain,true,.041);
  dish(s,g,g.length-.631,3.057);
  drain(c,g,g.length-.173,.163,3.616,plain,.207);
  const gl=steps(s,home[1],5.823,1.318,.289,.686,wood);
  door(s,home[1],5.823,gl,.872,'#684736',true);
  stovepipe(s,7.983,-6.534,6.324,4.825,slate);
  stovepipe(s,7.314,-8.241,6.744,5.266,plain);
  const warmWing=timber(s,.017,l,-10.54,-.217,3.182,'#939288',.229,slate,true);
  shed(s,warmWing[3],l,3.228,3.557,'#80685a',.144);
  const floor=steps(s,warmWing[0],1.472,1.411,.187,.694,wood);
  door(s,warmWing[0],1.472,floor,1.113,'#696561');
  doubleSash(s,warmWing[0],1.473,2.581,.924,.284,1,1,pearl,wood);
  const rear=timber(s,-4.056,1.017,-17.159,-5.258,2.977,'#6e5b4e',.121,ash,true);
  oldRoof(s,rear[2],11.928,2.977,.947,'#77473a',wood,ash,.178,.314);
  sash(s,rear[2],2.617,1.412,1.31,.747,2,plain);
  const gar=timber(s,-4.078,.059,-5.29,5.086,3.084,'#706255',.124,iron,true);
  shed(s,gar[0],10.39,3.149,3.197,'#776861',.177);
  const street=gar[0],M=street.length*.5;
  const doorH=garage(s,street,M,3.835,'#a79c8d');
  for(let j=0;j<2;j++){
    const u=.223+j*1.912;
    planeAt(s,street,u,u+1.821,doorH+.074,doorH+1.105,.123,j?'#a17c6a':'#b9997e');
    planeAt(s,street,u,u+1.837,doorH+1.151,doorH+2.324,.122,j?'#c0b3a5':'#a98c7b');
    planeAt(s,street,u+.072,u+1.53,doorH+.964,doorH+1.097,.125,'#b1aba1');
  }
  piece(s,street,.043,street.length-.036,2.638,3.112,.024,.143,ash);
  siding(s,street,.081,street.length-.074,2.653,3.068,wood,.162,0,.148);
  const fence=fromEnds(s,kirovGate);
  for(const u of [.253,1.917])brickPier(s,fence,u,1.784);
  wiredGate(s,back(fence,.433,1.743,0),1.452,steel);
  wiredGate(s,back(fence,2.097,fence.length,0),1.448,steel);
  for(let x=4.27;x<fence.length;x+=2.164)post(s,fence,x,1.485,.079,iron);
  fill(s,[[.522,-.208],[2.216,-.207],[2.318,5.247],[2.121,10.628],[.629,10.418]],'#b9b09d',.049);
  fill(s,[[-4.083,5.114],[.053,5.129],[.188,10.604],[-4.372,10.318]],'#9b8b74',.037);
  for(const x of [-3.264,-1.259]){
    fill(s,[[x-.34,5.206],[x+.346,5.205],[x+.292,9.651],[x-.267,9.665]],'#b1a794',.064);
  }
  bed(s,f,3.048,11.732,2.233);
  bed(s,f,6.381,12.527,3.661);
  meadow(s,7.074,13.756,1.008,4.836,109,2.745);
}


// Остановка «п. Кирова» и соседний белый дом. На снимке 2013 года за
// остановкой был свободный участок. Обе стороны новой крыши и окна
// на торцах видны с трёх точек съёмки августа 2025 года.
function kirovHouse(s){
  const {c}=s,l=-18.69,r=-7.022,b=-.536,a=-12.855,H=5.628,peak=8.159;
  const wash=paint('#e2ddcc'),shade=paint('#bbb8a9'),capCol=paint('#383331');
  const walls=volume(s,l,r,a,b,H,wash,.419,'plaster',ash),g=walls[0];
  oldRoof(s,walls[3],r-l,H,peak-H,capCol,wash,'#714537',.458,.203);
  for(const i of [1,3]){
    const face=walls[i],m=face.length*.5;
    for(const u of [m-1.736,m+1.679]){
      sash(s,face,u,4.874,1.157,1.698,1,brown);
      piece(s,face,u-.71,u+.713,6.644,6.707,.047,.092,slate);
    }
    c.detail(batch=>{
      for(let j=0;j<15;j++){
        const y=3.196+j*.256;
        const x0=Math.max(0,(y+.24-H)/(peak-H)*m);
        for(let u=x0+.026+j%2*.255;u<face.length-x0-.531;u+=.549){
          const v=Math.cos(j*8.447+u*3.779+Math.sin(j*1.347+u*21.274)*3.691);
          if(v<-.66)continue;
          plane(batch,face,u,u+.514,y,y+.224,.011,tone(shade,.915+.247*v));
        }
      }
    });
    drain(c,face,.179,.319,5.746,brown,.162);
    drain(c,face,face.length-.174,.32,5.746,ash,.17);
  }
  for(const face of [g,walls[2]]){
    piece(s,face,-.131,face.length+.129,5.374,5.602,-.046,.173,wood);
    for(const [i,u]of [1.968,5.808,9.636].entries()){
      if(face===walls[2]&&i===1)continue;
      sash(s,face,u,.908,i===1?1.121:.823,1.794,1,iron);
    }
    sash(s,face,5.808,3.088,1.118,2.071,1,iron);
    c.detail(batch=>{
      for(let j=0;j<18;j++){
        const h=.498+.269*j;
        plane(batch,face,0,face.length,h,h+.012,.012,shade);
        for(let x=.119+j%2*.252;x<face.length-.013;x+=.569)
          plane(batch,face,x,x+.013,h,h+.258,.013,shade);
      }
    });
  }
  const floor=steps(s,walls[2],5.83,1.72,.311,.823);
  door(s,walls[2],5.83,floor,1.086,wood);
  sheet(s,fromEnds(s,kirovWall),1.889,'#955039');
  fill(s,[[l-.167,-.432],[r+.174,-.437],[r+.313,.598],[l-.271,.627]],'#b6ad99',.03);
  meadow(s,-17.962,-12.965,5.937,8.523,63,1.596);
}
function busPavilion(s){
  const {c}=s,l=-12.127,r=-7.889,near=8.294,far=6.342;
  const face=front(s,l,r,near),blueSteel=paint('#225696'),skin=paint('#5d6366');
  const h=Math.max(...rect(s,l,r,far,near).map(p=>c.at(...p)))-s.y+.093;
  const top=h+2.397,depth=near-far,L=r-l;
  piece(s,face,-.054,L+.059,s.lo,h,-depth-.032,.064,concrete);
  piece(s,face,-.038,L+.038,h,top-.082,-depth-.025,-depth+.069,skin);
  c.collision.insert([rect(s,l,r,far-.029,far+.094)]);
  for(const x of [0,L]){
    const A=face.point(x,h,-depth),B=face.point(x,h,0);
    const P=face.point(x,top,.448),Q=face.point(x,top-.102,-depth);
    c.b.quad(A,B,P,Q,tone(blueSteel,.786));
    for(const [a,b]of [[A,Q],[B,P],[P,Q]])beam(c.b,a,b,.074,.079,blueSteel);
    c.collision.insert([rect(s,l+x-.053,l+x+.057,far,near+.043)]);
    c.detail(batch=>{
      for(let j=0;j<13;j++){
        const d=j/13;
        beam(batch,mix(A,B,d),mix(Q,P,d),.034,.051,tone(blueSteel,.623));
      }
    });
  }
  const A=face.point(-.089,top,.501),B=face.point(L+.089,top,.501);
  const P=face.point(-.089,top-.11,-depth-.14),Q=face.point(L+.089,top-.11,-depth-.14);
  c.b.quad(A,B,Q,P,blueSteel);
  beam(c.b,A,B,.079,.105,blueSteel);
  c.detail(batch=>{
    for(let j=0;j<=30;j++)beam(batch,mix(A,B,j/30),mix(P,Q,j/30),.063,.062,tone(zinc,1.117));
    for(let j=1;j<30;j++)plane(batch,face,L*j/30-.019,L*j/30+.019,h,top-.088,-depth+.081,steel);
  });
  for(const y of [.632,1.544])piece(s,face,.02,L-.02,h+y,h+y+.053,-depth+.04,-depth+.135,slate);
  piece(s,face,.31,L-.31,h+.416,h+.471,-depth+.109,-depth+.497,blueSteel);
  c.collision.insert([rect(s,l+.312,r-.312,far+.104,far+.497)]);
  for(const x of [.388,L*.5,L-.391])
    piece(s,face,x-.041,x+.041,h,h+.432,-depth+.302,-depth+.383,steel);
  // Двусторонний знак с силуэтом автобуса, читаемый вдоль улицы.
  const sign=side(s,l+.141,near+.181,near-.449),m=sign.length/2;
  piece(s,sign,m-.027,m+.027,top-.323,top+.238,-.026,.021,steel);
  piece(s,sign,0,sign.length,top+.055,top+.969,-.027,.023,blueSteel);
  for(const d of [-1,1]){
    planeAt(s,sign,.061,sign.length-.061,top+.202,top+.893,d*.035,pearl);
    planeAt(s,sign,.122,sign.length-.116,top+.432,top+.655,d*.043,steel);
    for(let j=0;j<4;j++)planeAt(s,sign,.141+j*.093,.208+j*.093,top+.517,top+.625,d*.049,pearl);
    for(const u of [.211,.421])disk(c.b,sign,u,top+.428,d*.054,.044,.047,steel,TAU,8);
  }
  fill(s,[[l-.285,near+.076],[r+.333,near+.079],[r+1.077,10.412],[l-1.047,9.971]],'#ad9d87',.038);
  utility(s,-13.039,6.849,8.251,granite);
}
export function cityShoreExtras(cellAt){
  const ring=[[2863.8,1236.7],[2872.4,1240.7],[2875.2,1234.7],[2879.8,1236.8],
    [2870.5,1257],[2866.7,1255.3],[2868.9,1250.7],[2859.4,1246.3]];
  const s=site(cellAt(...ring[0]),ring,6);
  kirovHouse(s);busPavilion(s);
}


function laceWindow(s,g,x,y,trim){
  const cap=paint('#79a1a9'),w=1.107,t=y+1.442;
  piece(s,g,x-.671,x+.671,y-.102,t+.143,.033,.077,cap);
  doubleSash(s,g,x,y,w,1.439,2,1,pearl,cap,.061);
  planeAt(s,g,x-w*.5,x+w*.5,t-.467,t-.411,.147,snow);
  s.c.b.face(g.point(x-.628,t+.116,.149),g.point(x+.625,t+.116,.149),
    g.point(x,t+.358,.149),cap);
  for(const k of [-1,1]){
    smallBeam(s.c.b,g,x,t+.352,x+.643*k,t+.117,.149,.046,trim);
    for(let i=0;i<3;i++)diamond(s.c.b,g,x+k*(.084+.113*i),t+.167,.158,.079,.085,trim);
  }
}
function scallop(s,g,y,col){
  const n=Math.ceil(g.length/.134);
  s.c.detail(batch=>{
    for(let i=0;i<n;i++){
      const x=(i+.5)*g.length/n;
      disk(batch,g,x,y,.093,.068,.079,col,-Math.PI,5);
      disk(batch,g,x,y+.007,.102,.013,.014,ash,TAU,5);
    }
  });
}

// Шибановская, 36. Низкий сруб за домом и резные наличники видны на
// съёмке 2019 г. К августу 2025 г. фасады получили зелёную окраску.
function shibanovskaya(s){
  const {f,c}=s,W=f.length,D=9.152,H=3.539;
  const green=paint('#318351'),yellow=paint('#dda939'),old=paint('#705943'),roofCol=paint('#655f57');
  const main=timber(s,.028,W,-D,0,H,green,.506,'#6c7262',true);
  hipped(s,main[0],D,H,2.927,roofCol,ash,.397);
  for(const g of main){
    const w=g.length;
    piece(s,g,-.041,w+.046,2.853,3.289,-.014,.076,yellow);
    scallop(s,g,2.884,straw);
    piece(s,g,-.06,w+.062,3.277,3.516,-.076,.173,'#594333');
    trimPosts(s,g,[.306,w-.306],.333,3.341,.557,yellow);
    planeAt(s,g,.108,w-.11,.487,.598,.043,'#386347');
  }
  for(const x of [1.946,4.152,6.499,8.821])laceWindow(s,main[0],x,1.103,pearl);
  for(const x of [2.946,4.904,6.928])laceWindow(s,main[3],x,1.099,pearl);
  for(const x of [1.973,4.009])laceWindow(s,main[1],x,1.094,pearl);
  trimPosts(s,main[3],[1.862],.47,3.32,.217,yellow);
  planeAt(s,main[3],1.048,1.511,2.357,2.511,.073,steel);
  label(s,main[0],1.127,2.992,'Шибановская 36',1.291,.211);
  const rear=volume(s,.066,7.332,-17.663,-D,2.227,old,.197,'b',ash);
  for(const g of [rear[2],rear[3]])logWall(s,g,.184,2.228,old,ash,false);
  shed(s,rear[2],8.526,2.269,3.717,'#6d6052',.361);
  doubleSash(s,rear[2],4.757,1.359,1.191,.459,3,1,wood,ash);
  const veranda=timber(s,7.327,10.946,-14.373,-D,2.891,'#a1a08b',.473,slate,true);
  shed(s,veranda[1],3.644,2.939,3.526,'#7b796e',.261);
  for(const x of [1.303,3.756])doubleSash(s,veranda[1],x,1.379,2.187,1.115,5,2,plain,ash);
  const entrance=steps(s,main[1],7.097,1.672,.356,.811,wood);
  door(s,main[1],7.097,entrance,1.022,'#4d7965',true);
  piece(s,main[1],5.997,8.751,entrance+2.347,entrance+2.414,-.069,1.032,ash);
  const tail=timber(s,7.324,12.684,-18.116,-14.365,2.166,'#66584c',.264,ash,true);
  oldRoof(s,tail[1],5.338,2.171,.732,roofCol,old,ash,.196,.353);
  const line=fromEnds(s,shibanFence);
  const gate=21.165;
  for(const [a,b,h]of [[0,gate,1.243],[gate,gate+1.179,1.309],[gate+1.179,line.length,1.273]])
    pickets(s,back(line,a,b,0),h,'#897e6a',2);
  utility(s,1.071,3.628,7.616,ash);
  houseConnection(s,1.071,3.628,7.616,main[0],.363,3.245,.519);
  fill(s,[[-8.732,-14.339],[-.452,-15.817],[-.443,-.739],[-1.435,2.301],[-8.773,2.301]],'#705643',.034);
  fill(s,[[10.966,-7.876],[12.391,-7.926],[12.433,6.801],[11.028,6.758]],'#ad9a81',.046);
  c.detail(batch=>{
    for(let i=0;i<12;i++){
      const u=-8.418+i*.647;
      const [x,z]=s.p(u,-1.238),[p,q]=s.p(u,-12.591);
      const a=c.at(x,z)+.061,b=c.at(p,q)+.061;
      beam(batch,[x,a,z],[p,b,q],.086,.066,tone(wood,.733));
    }
  });
  const [x,z]=s.p(-1.396,-9.841),ground=c.at(x,z);
  shell(c.b,x,z,ground-.047,ground+.636,.227,.226,terra,8);
  disc(c.b,x,z,ground+.634,.211,iron,8);
  bed(s,f,.827,6.582,1.636);
  meadow(s,6.761,10.802,.152,2.559,52,3.174);
  stovepipe(s,3.658,-7.341,6.064,4.116,slate,.089);
}

function fanlight(s,g,m,y,r){
  const c=s.c;
  disk(c.b,g,m,y,.046,r+.087,r+.082,wood,Math.PI,28);
  disk(c.b,g,m,y,.076,r,r,glass[0],Math.PI,26);
  piece(s,g,m-r-.133,m+r+.135,y-.062,y+.034,.026,.17,pine);
  for(let i=0;i<7;i++){
    const a=Math.PI*(i+1)/8;
    segment(c.b,g,m,y,m+r*Math.cos(a),y+r*Math.sin(a),.094,.039,straw);
  }
  for(let i=0;i<22;i++){
    const a=Math.PI*i/22,t=Math.PI*(i+1)/22;
    segment(c.b,g,m+.366*Math.cos(a),y+.366*Math.sin(a),m+.366*Math.cos(t),y+.366*Math.sin(t),.099,.031,pine);
  }
}
function pearlFrame(s,g,u,y){
  const t=y+1.397;
  piece(s,g,u-.77,u+.765,y-.127,t+.136,.015,.071,'#608878');
  doubleSash(s,g,u,y,1.113,1.386,1,1,snow,pearl,.084);
  s.c.detail(b=>{
    for(const k of [-1,1]){
      const p=u+.674*k;
      for(let i=0;i<10;i++)diamond(b,g,p,y+.054+i*.146,.142,.093,.123,pearl);
      for(let j=0;j<5;j++)diamond(b,g,u+.145*j*k,t+.086,.211,.106,.07,metal);
    }
  });
}

// Победы, 38. Окно-веер под красным коньком. При движении со стороны
// Калинина открываются стеклянная боковина веранды, калитка и гараж.
function pobedy(s){
  const {c,f}=s,W=f.length,H=4.052,rise=3.109;
  const white=paint('#efece2'),coral=paint('#a44738'),roofCol=paint('#b72c2a'),pink=paint('#b78982');
  const main=timber(s,.018,W,-8.821,0,H,coral,.878,ash,true);
  const g=main[0],w=g.length;
  oldRoof(s,g,8.821,H,rise,roofCol,white,roofCol,.314,.201);
  for(const face of [g,main[2]]){
    piece(s,face,-.161,w+.167,H-.147,H+.029,-.039,.124,roofCol);
    c.detail(batch=>{
      for(let j=1;j<23;j++){
        const a=H+j*.132,x=(a-H)/rise*w*.5;
        plane(batch,face,x,w-x,a,a+.014,.027,cloud);
      }
    });
    fanlight(s,face,w*.5,H+1.763,.752);
  }
  planeAt(s,g,0,w*.366,.772,H-.148,.047,white);
  trimPosts(s,g,[.157,w*.366,w-.165],.776,H-.16,.156,pearl);
  for(const u of [1.789,4.703,7.234])pearlFrame(s,g,u,1.666);
  for(const u of [1.912,4.594,7.168])doubleSash(s,main[2],u,1.068,1.176,1.435,2,1,pearl,white);
  for(const u of [.163,2.503,4.72,6.974,8.612])trimPosts(s,main[1],[u],.816,3.897,.124,white);
  lowerEave(s,g,H-.054,.364,roofCol);
  const veranda=timber(s,-8.086,0,-8.871,-.095,3.548,white,.591,cloud);
  shed(s,veranda[2],8.784,3.609,3.894,roofCol,.201);
  for(const x of [1.71,5.019,7.206])sash(s,veranda[2],x,1.261,1.236,1.33,2,pearl);
  const wing=volume(s,-8.101,-.076,-.136,4.962,3.674,white,.796,'plaster',cloud);
  const street=wing[0],glassSide=wing[1];
  flat(c,rect(s,-8.099,-.077,-.141,4.967),s.y,3.688,roofCol,roofCol,.208);
  for(const side of [street,glassSide]){
    for(const h of [3.564,3.702,3.807])piece(s,side,-.133,side.length+.138,h,h+.076,.032,.156,roofCol);
  }
  const sill=garage(s,street,3.234,3.547,pink);
  for(const x of [1.524,4.932]){
    piece(s,street,x-.061,x+.063,sill+.388,sill+.488,.166,.217,slate);
    piece(s,street,x-.061,x+.063,sill+1.803,sill+1.915,.166,.217,slate);
  }
  const y=steps(s,street,6.966,1.218,.085,.336,concrete);
  door(s,street,6.967,y,1.057,pink);
  switchboard(s,street,5.933,y+.957);
  label(s,street,5.153,3.381,'ул. Победы 38',1.523,.218);
  for(const x of [1.32,3.727])doubleSash(s,glassSide,x,1.739,2.047,1.462,3,1,snow,white);
  planeAt(s,glassSide,.317,4.702,2.762,2.819,.108,white);
  const line=fromEnds(s,fanFence);
  pickets(s,line,1.141,'#8f8273',2);
  pickets(s,fromEnds(s,fanSide),1.134,'#877d70',2);
  const grey=paint('#b6b3a1');
  fill(s,[[-6.645,4.969],[-2.856,4.967],[-2.728,13.509],[-6.961,13.447]],grey,.041);
  for(let k=0;k<6;k++){
    const a=5.253+1.377*k;
    for(const x of [-1.167,-.511])fill(s,[[x-.306,a],[x+.306,a],[x+.306,a+1.354],[x-.306,a+1.354]],grey,.052);
  }
  for(let j=0;j<6;j++)groundBoard(s,f,.118,1.325,8.461+j*.179,.161,j%2?wood:ash);
  woodpile(s,f,.487,4.592,5.467,.781,1.088);
  stonePatch(s,13.927,6.842,.963,.577,plain);
  utility(s,14.164,9.435,8.627,wood);
  houseConnection(s,14.164,9.435,8.627,g,8.296,3.703,.618);
  rankGarden(s);
  stovepipe(s,-4.171,-4.866,5.124,3.383,zinc,.086);
}
function rankGarden(s){
  for(const d of [1.274,2.369,3.587])bed(s,s.f,1.424,8.039,d);
  meadow(s,2.027,13.358,7.461,10.967,111,.527);
}


// Мягкая ложбина в траве на Береговой и короткий кювет под кустами
// у Победы. Край проезжей части, въезды и основания домов не затронуты.
function hollow(a,b,from,to,offset,width,drop){
  const g=wallFrame(a,b,0),p=[pt(g,from,offset),pt(g,to,offset)];
  const x=p.map(q=>q[0]),z=p.map(q=>q[1]),pad=width+1.44;
  return {
    bounds:[Math.min(...x)-pad,Math.min(...z)-pad,Math.max(...x)+pad,Math.max(...z)+pad],
    spacing:.86,
    gradeGround(x,z,y){
      const u=-(x-a[0])*g.nz+(z-a[1])*g.nx,d=(x-a[0])*g.nx+(z-a[1])*g.nz;
      if(u<from||u>to)return;
      const t=Math.abs(d-offset-.247*Math.sin(u*.41))/width;
      if(t>1)return;
      const weight=Math.min(1,(u-from)/2,(to-u)/2)*(.5+.5*Math.cos(t*Math.PI));
      return {distance:0,weight,y:y-drop*weight};
    }
  };
}
export const cityShoreGrade=[
  hollow([3804.4,1793.7],[3791.7,1803.7],-4.216,19.769,5.691,2.069,.253),
  hollow([1114.9,1855.2],[1117.1,1864],.774,13.107,9.159,1.296,.259)
];

const plantings=[
  // Береговая улица, 124А
  [3807.54,1800.3,3.99,5,0],
  [3808.07,1803.4,1.74,6,5],
  [3806.21,1793.84,2.68,5,4],
  [3810.34,1796.02,2.02,6,3],
  [3792.98,1808.11,1.827,6,2],
  [3794.73,1810.98,2.457,6,1],
  [3798.85,1811.52,1.056,6,0],
  [3798.61,1803.94,1.148,6,5],
  // Калинская улица, 5
  [-2023.93,555.48,1.216,6,3],
  [-2026.39,552.36,1.493,6,2],
  [-2027.02,549.19,1.029,6,1],
  [-2015.01,547.44,3.821,5,0],
  // Мусинская улица, 49
  [-6829.44,-488.31,1.227,6,0],
  [-6836.45,-492.42,2.637,5,5],
  // Набережная улица, 85
  [-6102.97,-331.55,11.486,7,3],
  [-6106.02,-328.65,8.814,2,2],
  [-6085.31,-333.21,12.314,2,1],
  [-6083.99,-333.18,9.415,2,0],
  [-6089.05,-340.5,1.397,6,5],
  [-6094.0,-335.02,1.108,6,4],
  [-6096.06,-338.11,0.829,6,3],
  [-6097.37,-343.55,1.144,6,2],
  // Школьная улица, 12
  [-6327.97,-326.03,13.297,2,0],
  [-6326.9,-326.17,11.487,2,5],
  [-6326.54,-318.24,13.887,2,4],
  [-6329.38,-326.2,5.113,5,3],
  [-6330.08,-324.93,2.3,6,2],
  [-6332.34,-325.04,1.691,6,1],
  [-6349.5,-325.76,3.726,5,0],
  // улица Кирова, 144
  [2863.85,1252.62,3.837,5,3],
  [2863.15,1252.61,1.458,6,2],
  [2857.58,1249.57,1.591,6,1],
  [2856.51,1249.34,1.231,6,0],
  [2856.23,1246.43,11.976,2,5],
  [2854.32,1247.36,8.599,2,4],
  [2881.33,1264.08,1.173,6,3],
  // Шибановская улица, 36
  [-1856.19,1286.52,6.735,5,0],
  [-1854.7,1286.76,2.787,5,5],
  [-1852.09,1286.7,1.974,6,4],
  [-1849.19,1286.4,0.973,6,3],
  [-1860.71,1279.89,3.258,5,2],
  // улица Победы, 38
  [1123.52,1855.2,1.328,6,3],
  [1124.68,1856.69,1.654,6,2],
  [1125.35,1858.12,1.053,6,1],
  [1125.13,1859.98,1.391,6,0],
  [1125.65,1861.33,1.057,6,5],
  [1126.44,1863.13,1.814,6,4],
  [1127.3,1864.6,1.522,6,3],
  [1114.19,1869.87,4.563,5,2],
  [1119.44,1843.18,1.641,6,1],
];
