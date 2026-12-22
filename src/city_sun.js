// Частный сектор Чусового. Дома в Камском переулке, на Солнечной,
// Дзержинского и Толмачёва — по видам июля 2013 года. Луначарского
// и Шляпина дополнительно сверены по съёмке августа 2025 года.
import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, dome, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, tone, levels, surface, frames, flat, gable, drain, xz, mix,
  metal, zinc, glass } from './newtown_forms.js';
import { diamond } from './old_windows.js';

const homes={
  '232830065':[0,kamsky],    '402811256':[2,solnechnaya],
  '421620164':[0,dzerzhinsky], '422960732':[7,lunacharsky],
  '231497935':[6,tolmachev], '231497932':[2,tolmachevGarage],
  '402807805':[4,shlyapin],
};
export const citySunIds=new Set(Object.keys(homes));
// Register the recessed street fronts and the side passage on
// Tolmachyova by their actual walls inside the survey outlines.
export const citySunOpen=new Set(['421620164','231497935','402807805']);

const snow=paint('#f5efe0'),pearl=paint('#e5decb'),cloud=paint('#acaea9');
const concrete=paint('#9c9689'),granite=paint('#847865'),slate=paint('#54575c');
const steel=paint('#414344'),iron=paint('#392e29'),ash=paint('#6f6559');
const oak=paint('#955d33'),wood=paint('#906e4e'),pine=paint('#c09771');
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

export function citySunModel(c,key,ring){
  const [index,draw]=homes[key],{lo,hi}=levels(c.at,ring);
  const y=.5*(lo+hi),f=frames(ring,y)[index];
  draw({c,ring,f,y,lo:lo-y-.66,hi:hi-y,p:(u,d)=>pt(f,u,d)});
}

// Only the surveyed lengths of the three street fences change. Coordinates
// are the ends of the new infill, independent of any previous line splitting.
const wireEnds=[[2146.0553,1974.2036],[2129.6109,1949.8148]];
const stoneEnds=[[1443.4,1747.4],[1439.7,1743.5]];
const picketEnds=[[1085.4671,1565.9363],[1104.5192,1586.1628]];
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
export function citySunPrepare(data){
  for(const cut of [wireEnds,stoneEnds,picketEnds]){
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
function volume(s,l,r,a,b,h,col,base=.31,finish='plaster',foot=granite,solid=false){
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
function arc(b,g,x,y,rx,ry,d,angle,span,w,col,n=12){
  let u=x+rx*Math.cos(angle),v=y+ry*Math.sin(angle);
  for(let j=1;j<=n;j++){
    const t=angle+span*j/n,r=x+rx*Math.cos(t),h=y+ry*Math.sin(t);
    segment(b,g,u,v,r,h,d,w,col);u=r;v=h;
  }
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


// Fences sit on the sampled ground, including the cross slope of the
// Lunacharskogo frontage. Doorways and the paths behind them use the
// same local offsets as the posts.
function post(s,g,u,h,w,col,crown=false){
  const bottom=height(s,g,u),top=bottom+h;
  piece(s,g,u-w*.5,u+w*.5,bottom-.189,top,-w*.5,w*.5,col);
  if(crown){
    const [x,z]=pt(g,u);
    shell(s.c.b,x,z,s.y+top-.015,s.y+top+.041,.061,.05,iron,7);
    dome(s.c.b,x,z,s.y+top+.031,.081,.096,snow,8);
  }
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
function rail(s,g,y,h,color,diamondBars=true){
  const L=g.length,a=h-.062,n=Math.ceil(L/.352);
  for(const q of [.067,a])beam(s.c.b,g.point(0,y+q),g.point(L,y+q),.061,.059,color);
  for(const x of [0,L])piece(s,g,x-.035,x+.035,y-.031,y+h,-.039,.039,color);
  for(let i=0;i<n;i++){
    const l=L*i/n,r=L*(i+1)/n;
    for(const [p,t]of diamondBars?[[l,r],[r,l]]:[[(l+r)*.5,(l+r)*.5]])
      segment(s.c.b,g,p,y+.062,t,y+a,.027,.03,color);
  }
}
function wrought(s,g,h,panels,mode=0){
  const L=g.length,color=mode===1?charcoal:iron;
  for(let j=0;j<=panels;j++){
    const a=L*j/panels;
    post(s,g,a,h+.216,.092,mode===1?cloud:color,mode===1);
    if(j===panels)break;
    const b=L*(j+1)/panels,y=height(s,g,a),t=height(s,g,b),n=Math.ceil((b-a)/.245);
    const profile=(u,d=0)=>curve(y,t,u)+h+(mode===1?0:.14*Math.cos(TAU*u))+d;
    beam(s.c.b,g.point(a,y+.143),g.point(b,t+.143),.05,.05,color);
    for(let i=0;i<n;i++){
      const k=i/n,q=(i+1)/n,x=curve(a,b,k),p=curve(a,b,q),v=.5*(k+q),m=.5*(x+p);
      const u0=curve(y,t,v)+.147;
      segment(s.c.b,g,x,profile(k),p,profile(q),.024,.038,color);
      segment(s.c.b,g,m,u0,m,profile(v,.18),.029,.028,color);
      s.c.b.face(g.point(m-.045,profile(v,.146),.032),g.point(m+.045,profile(v,.146),.032),
        g.point(m,profile(v,.257),.032),color);
      s.c.detail(batch=>{
        if(i%2===0){
          const z=u0+.51;
          for(const sign of [-1,1]){
            segment(batch,g,m,z-.173,m+sign*.048,z,.04,.014,color);
            segment(batch,g,m+sign*.048,z,m,z+.173,.04,.014,color);
          }
        }
        arc(batch,g,x+.006,profile(k,.084),.078,.087,.03,.01,TAU,.018,color,9);
        if(mode===1)arc(batch,g,x+.002,profile(k,-.092),.092,.106,.03,.07,TAU,.016,color,9);
      });
    }
  }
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
function vine(s,g,l,r,y,t,d=.17){
  const foliage=['#3b5a31','#607b3a','#486738','#738641'].map(paint);
  for(let j=0;j<3;j++){
    const u=curve(l,r,.16+.341*j);
    beam(s.c.b,g.point(u,y-.122,d),g.point(u+.237,t-.128,d),.036,.051,wood);
  }
  s.c.detail(b=>{
    const n=Math.ceil((r-l)*(t-y)*47);
    for(let i=0;i<n;i++){
      const k=i*.618%1,v=(i*.347+Math.cos(i*1.782)*.039+1)%1;
      const h=curve(y,t-.113,v),u=curve(l,r,.5+(k-.505)*(.43+.539*v))+.096*Math.cos(i*.783);
      const a=.14+.053*Math.sin(i*.592),z=d+.056*Math.sin(2.54*i);
      disk(b,g,u,h,z,a,a*.789,foliage[i%4],TAU,6);
      diamond(b,g,u+.014,h-.016,z+.021,a*.97,a*1.032,foliage[(i+1)%4]);
    }
  });
}


// Камский переулок. The two pitched fascia boards have a scalloped
// lower edge pierced at regular intervals, repeated above the wicket.
function carvedEave(s,g,u,h,v,t,d,col){
  const n=Math.ceil(Math.hypot(v-u,t-h)/.178),shade=tone(col,.49);
  beam(s.c.b,g.point(u,h,d),g.point(v,t,d),.085,.121,col);
  s.c.detail(b=>{
    for(let i=0;i<n;i++){
      const k=(i+.5)/n,x=curve(u,v,k),y=curve(h,t,k);
      disk(b,g,x,y-.031,d+.047,.085,.069,col,-Math.PI,6);
      disk(b,g,x,y-.024,d+.054,.016,.016,shade,TAU,6);
    }
  });
}
function chevrons(s,g,eave,half,peak,breakX,steep,col){
  const pitch=(peak-breakX[1])/breakX[0],slope=.965;
  s.c.detail(b=>{
    for(let y=eave-half*slope;y<peak;y+=.203)for(const k of [-1,1]){
      const x=Math.max(0,(eave-y)/slope);
      const t=Math.min(half,(peak-y)/(pitch+slope),(breakX[1]+steep*breakX[0]-y)/(steep+slope));
      if(t<=x)continue;
      segment(b,g,half+k*x,y+slope*x,half+k*t,y+slope*t,.019,.013,tone(col,.57));
    }
    segment(b,g,half,eave,half,peak,.025,.02,tone(col,.72));
  });
}
function sunPattern(s,g,u,y,r){
  const b=s.c.b,colors=['#ba5735','#d5b970','#814133','#d1924d','#285448','#e6c588'].map(paint);
  const p=(i,R,d)=>g.point(u+R*Math.cos(i*TAU/24),y+R*Math.sin(i*TAU/24),d);
  disk(b,g,u,y,.071,r+.024,r+.024,cocoa,TAU,32);
  for(let i=0;i<24;i++){
    b.quad(p(i,.142,.087),p(i,r,.087),p(i+1,r,.087),p(i+1,.142,.087),colors[i%colors.length]);
  }
  disk(b,g,u,y,.098,.167,.167,umber);
  disk(b,g,u,y,.111,.147,.147,gold);
  s.c.detail(n=>{
    for(const k of [-1,1])disk(n,g,u+k*.056,y+.035,.124,.018,.012,umber,TAU,6);
    arc(n,g,u,y-.019,.062,.048,.128,Math.PI,Math.PI,.011,umber,8);
    arc(n,g,u,y,r+.029,r+.029,.127,0,TAU,.017,straw,32);
  });
}
function kamsky(s){
  const {c,f}=s,L=f.length,m=L/2,mint=paint('#5c9989'),cedar=paint('#99705c');
  const eave=2.486,knee=5.318,peak=6.326,capCol=paint('#8e3f29');
  const walls=frames(s.ring,s.y);
  for(const g of walls){
    wall(s,g,eave,cedar,.229,'b');
    siding(s,g,0,g.length,.228,eave,cedar,.175,1);
  }
  const section=[[0,eave],[.455,knee],[m,peak],[L-.455,knee],[L,eave]];
  roof(s,f,9.824,section,'#999997',mint,capCol,.286,.166);
  chevrons(s,f,eave,m,peak,[m-.455,knee],(knee-eave)/.455,mint);
  for(let i=0;i<4;i++){
    const [u,h]=section[i],[v,t]=section[i+1];
    carvedEave(s,f,u,h,v,t,.341,straw);
  }
  for(const u of [.216,L-.216])beam(c.b,f.point(u,3.83,.276),f.point(u,3.83,-10.017),.079,.081,ash);
  sunPattern(s,f,m,5.424,.492);
  piece(s,f,m-.917,m+.918,2.962,4.493,.024,.073,cocoa);
  sash(s,f,m,3.181,1.297,1.071,2,pearl,true,.072);
  c.b.face(f.point(m-.943,4.449,.067),f.point(m+.943,4.449,.067),f.point(m,4.642,.067),cocoa);
  for(const x of [m-.91,m+.91])beam(c.b,f.point(x,2.956,.083),f.point(x,4.497,.083),.052,.055,straw);
  for(const k of [-1,1])beam(c.b,f.point(m+k*.949,4.473,.09),f.point(m,4.611,.09),.055,.065,straw);
  c.detail(b=>{
    for(const k of [-1,1])for(let i=0;i<6;i++){
      arc(b,f,m+k*.803,3.231+.171*i,.048,.073,.111,-.3,5.786,.025,gold,9);
      arc(b,f,m+k*(.097+.105*i),4.476-.041*i,.051,.036,.115,.126,5.73,.019,gold,8);
    }
    for(let i=0;i<10;i++){
      const angle=.105+i*.137;
      const len=Math.min(1.156/Math.cos(angle),.989/Math.sin(angle));
      segment(b,f,m+.567,3.239,m+.567-len*Math.cos(angle),3.239+len*Math.sin(angle),.244,.017,iron);
    }
  });
  for(const [g,spots]of [[walls[1],[3.579,6.338]],[walls[3],[4.148,7.637]],[walls[2],[1.326,3.549]]])
    for(const u of spots)sash(s,g,u,.896,1.119,1.076,2,straw,true);
  const porch=volume(s,.325,L-.325,-.065,1.612,2.159,cedar,.207,'b',granite,true)[0];
  const p=porch.length*.5;
  siding(s,porch,0,porch.length,.217,2.123,cedar,.165,1);
  roof(s,porch,1.67,[[0,2.159],[p,2.764],[2*p,2.159]],'#729a97',mint,straw,.352,.29);
  chevrons(s,porch,2.159,p,2.764,[p,2.159],.278,mint);
  for(const a of [0,2*p]){
    const k=a===0?-1:1;
    carvedEave(s,porch,p,2.731,a+.327*k,2.059,.402,straw);
    piece(s,porch,a-.045,a+.052,.158,2.141,-.037,.119,straw);
  }
  const h=steps(s,porch,1.686,1.209,.129,.537,wood);
  door(s,porch,1.686,h,.902,cedar);
  // Narrow metal garage at the end of the same line of pale boards.
  const garageFront=volume(s,-7.71,-4.305,-2.867,3.014,2.189,'#96ada4',.06,'b',ash,true)[0];
  roof(s,garageFront,5.888,[[0,2.189],[1.7,2.746],[3.405,2.189]],'#9a795a','#9ab3a6',slate,.108,.524);
  garage(s,garageFront,1.698,3.166,'#89a79e');
  fill(s,[[-7.71,3.014],[-4.305,3.014],[-4.161,4.452],[-7.773,4.51]],'#928676',.031);
  const plank=paint('#cca880');
  for(const [a,b,h,col,style]of [[-4.305,-3.216,1.652,mint,0],[-3.216,1.343,1.786,plank,0],
    [1.343,2.614,1.449,mint,0],[2.614,5.813,1.778,plank,0],[5.813,10.276,1.378,plank,2]]){
    const g=front(s,a,b,3.013);
    pickets(s,g,h,col,style);
    if(col===plank&&!style)carvedEave(s,g,0,height(s,g,0)+h,g.length,height(s,g,g.length)+h,.061,straw);
  }
  fill(s,[[1.37,1.614],[2.548,1.614],[2.649,4.394],[1.284,4.411]],'#8a7e63',.033);
  for(let j=0;j<5;j++){
    const d=3.309+j*.18,y=height(s,f,2.016,d);
    piece(s,f,1.276,2.702,y+.026,y+.103,d,d+.151,j%2?ash:wood);
  }
  bed(s,f,5.94,8.72,1.37);
}


// Солнечная, 53. Каменные боковые гаражи ниже жилой части. Лоджии
// разделены кирпичной стойкой, внизу общий помост с торцевыми маршами.
function sideStairs(s,g,top){
  const w=g.length,d=.319;
  const n=Math.max(1,Math.ceil((top-height(s,g,w/2,d))/.17));
  let drop=(top-height(s,g,w/2,d*n))/(n+1);
  for(let j=1;j<=n;j++)for(const x of [0,w])
    drop=Math.min(drop,(top-height(s,g,x,j*d)-.078)/j);
  for(let j=1;j<=n;j++){
    const y=top-j*drop;
    piece(s,g,0,w,s.lo,y,(j-1)*d,j*d,concrete);
    piece(s,g,0,w,y-.031,y,d*j-.053,d*j+.023,plain);
  }
  s.c.collision.flight(g,0,w,d,d,top-drop,drop,n);
}
function solnechnaya(s){
  const {c,f}=s,L=f.length,chalk='#d3c7b3',l=3.656,r=13.543;
  const main=volume(s,l,r,-13.165,0,3.806,chalk,1.066,'brick');
  const W=r-l;
  roof(s,main[0],13.165,[[0,3.806],[2.221,6.674],[W/2,7.954],[W-2.207,6.674],[W,3.806]],
    '#868482',null,iron,.239,.277);
  for(const g of [main[0],main[2]]){
    const row=[[0,3.806],[2.221,6.674],[W/2,7.954],[W-2.207,6.674],[W,3.806]];
    for(let j=0;j<4;j++){
      const [u,h]=row[j],[v,t]=row[j+1];
      c.brick.quad(g.point(u,3.803),g.point(v,3.803),g.point(v,t),g.point(u,h),paint(chalk),
        [[u/1.94,3.803/1.48],[v/1.94,3.803/1.48],[v/1.94,t/1.48],[u/1.94,h/1.48]]);
    }
    sash(s,g,W*.5,6.963,.613,.661,1,brown);
    for(const x of [1.64,W-1.64])planeAt(s,g,x-.234,x+.234,4.789,5.168,.047,slate);
  }
  for(const [a,b]of [[0,l],[r,L]]){
    const sides=volume(s,a,b,-13.16,.006,3.341,chalk,1.067,'brick');
    flat(c,rect(s,a,b,-13.16,.006),s.y,3.358,'#817b71','#7c674e',.127);
    garage(s,sides[0],(b-a)*.507,2.849,a<1?'#343234':'#514941');
    for(const x of [.129,b-a-.123])drain(c,sides[0],x,.407,3.517,zinc);
    for(const u of [5.52,9.872])sash(s,sides[a<1?3:1],u,1.539,1.479,1.344,2,pearl,true);
    fill(s,[[a+.083,.024],[b-.268,.024],[b+.611,6.853-.008*b],[a-.451,7.113-.023*a]],'#ada28f',.032);
  }
  for(const u of [4.679,12.527])sash(s,f,u,1.951,1.51,1.42,3,pearl);
  c.detail(b=>{
    for(let i=0;i<5;i++)for(const d of [-1,1]){
      const x=3.965+.292*i;
      segment(b,f,x,2.023,x+.268*d,3.284,.156,.021,snow);
    }
  });
  const a=5.626,b=11.623,m=(a+b)*.5,projection=1.511;
  const base=volume(s,a,b,-.024,projection,4.061,chalk,1.136,'brick',granite,true)[0];
  const g=front(s,a,b,projection);
  const top=height(s,f,m,2.811)+.531,run=1.293;
  piece(s,g,0,g.length,s.lo,top,0,run,concrete);
  piece(s,g,-.054,g.length+.054,top-.073,top,.007,run+.05,plain);
  c.collision.flight(g,0,g.length,run,.3,top,.16,1);
  sideStairs(s,side(s,a,projection,projection+run),top);
  sideStairs(s,side(s,b,projection+run,projection),top);
  rail(s,back(g,.041,g.length-.041,run-.018),top,.915,brown);
  for(const u of [.562,1.591,4.371,5.398]){
    if(u<1||u>5)door(s,base,u,top,.864,brown,true);
    else sash(s,base,u,top+.344,.788,1.743,2,brown,true);
  }
  // Upper walls sit behind the guard rails. Neither bay is a painted
  // window, and the middle pier runs all the way up to the canopy.
  piece(s,f,a-.047,b+.045,3.989,4.116,.001,projection+.027,plain);
  for(const u of [a+.156,m,b-.156]){
    piece(s,f,u-.171,u+.172,4.018,6.614,.023,projection,paint(chalk));
    surface(c.brick,f,u-.171,u+.172,4.062,6.611,projection+.012,chalk,1.94,1.48);
  }
  for(const [u,v,col]of [[a+.32,m-.171,iron],[m+.171,b-.32,snow]]){
    door(s,f,u+.565,4.094,.829,pearl,true);
    sash(s,f,v-.682,4.736,1.033,1.399,2,pearl,true);
    const edge=front(s,u,v,projection-.04);
    piece(s,edge,0,edge.length,4.089,4.326,-.156,.033,paint(chalk));
    rail(s,edge,4.287,.81,col);
  }
  const canopy=front(s,a-.36,b+.36,1.88);
  shed(s,canopy,1.79,6.647,6.804,'#565354',.078);
  piece(s,canopy,-.071,canopy.length+.071,6.506,6.666,-1.836,.044,ash);
  label(s,f,4.601,4.162,'Солнечная 53',1.286,.245);
  disk(c.b,f,5.52,4.889,1.631,.292,.344,pearl);
  beam(c.b,f.point(5.56,4.563,1.372),f.point(5.509,4.889,1.633),.059,.057,metal);
  for(const u of [1.713,4.328,7.725])for(const h of [.824,4.25])
    sash(s,main[2],u,h,1.408,1.392,2,pearl,true);
  for(const x of [6.72,9.771]){
    const [X,Z]=s.p(x,-5.876);
    shell(c.b,X,Z,s.y+6.773,s.y+8.366,.071,.071,slate,8);
  }
  c.detail(batch=>{
    for(let j=0;j<12;j++){
      const [x,z]=s.p(6.274+j*.542,5.344+.252*Math.sin(j*1.382)),y=c.at(x,z);
      const r=.167+.072*Math.cos(j*.996);
      shell(batch,x,z,y-.019,y+r*.812,r,r*.637,j%2?concrete:plain,5);
      shell(batch,x,z,y+r*.811,y+r*.986,r*.639,0,cloud,5);
    }
  });
  const gate=wallFrame(...wireEnds,s.y);
  for(const [p,q,close]of [[0,5.567,0],[5.567,9.826,1],[9.826,19.164,0],
    [19.164,23.346,1],[23.346,gate.length,0]])
    meshFence(s,back(gate,p,q,0),1.347,close?charcoal:iron,!!close);
  bed(s,f,7.067,11.866,4.976);
  fill(s,[[2.772,1.726],[5.552,1.412],[5.585,2.858],[3.089,4.664]],'#ac9e89');
  fill(s,[[11.727,1.513],[14.19,1.615],[14.42,4.491],[11.802,2.844]],'#b09f87');
}


// Дзержинского, 12. Светлые арки в каменном поле уличного ризалита
// и обратный рисунок у торцевых окон под срезанными фронтонами.
const shellStone=paint('#b68e71'),peach=paint('#efd9c2'),brickCream=paint('#e6d8b9');
function rubble(s,g,l,r,y,t,d,seed){
  const c=s.c;
  surface(c.stone,g,l,r,y,t,d,shellStone,1.192,1.186);
  c.detail(b=>{
    for(let j=0;j<Math.floor((t-y)/.112);j++){
      let u=l+.039+.148*(j%2);
      const h=y+j*.112+.011;
      while(u<r-.161){
        const a=.19+.124*Math.cos(j*1.46+u+seed),p=Math.min(r-.023,u+a);
        plane(b,g,u,p,h,h+.083,d+.009,tone(shellStone,1.069+.263*Math.cos(u*47.621+j*3.984+seed)));
        u=p+.012;
      }
    }
  });
}
function brokenEdge(s,g,x,y,t,side,w=1){
  const n=Math.round((t-y)/.127);
  for(let j=0;j<n;j++){
    const a=curve(y,t,j/n),h=curve(y,t,(j+1)/n);
    const protrusion=w*(.385+.267*Math.cos(j*.683)+.217*Math.sin(2.3*j)+.085*Math.cos(j*.47));
    const u=x+side*Math.max(.14,protrusion);
    planeAt(s,g,Math.min(x,u),Math.max(x,u),a,h,.047,tone(shellStone,.91+.166*Math.sin(j*2.716)));
  }
}
function dressedWindow(s,g,u,y,invert=false){
  const w=invert?1.48:1.656,t=1.65,r=w*.5+.249,col=invert?shellStone:snow;
  if(invert){
    rubble(s,g,u-r,u+r,y-.166,y+t,.068,u);
    for(const k of [-1,1])brokenEdge(s,g,u+k*r,y-.168,y+t,k,.32);
  }else planeAt(s,g,u-r,u+r,y-.178,y+t,.042,col);
  disk(s.c.b,g,u,y+t,.067,r,.977,col,Math.PI,28);
  const z=y+t+.463;
  disk(s.c.b,g,u,z,.103,.267,.267,invert?pearl:shellStone);
  disk(s.c.b,g,u,z,.111,.203,.203,invert?plain:tone(shellStone,1.126));
  s.c.detail(b=>{
    for(let j=0;j<8;j++){
      const a=j*TAU/8;
      disk(b,g,u+.134*Math.cos(a),z+.134*Math.sin(a),.121,.046,.046,wood,TAU,6);
    }
    disk(b,g,u,z,.124,.064,.064,cocoa,TAU,8);
  });
  sash(s,g,u,y,w,t,2,cocoa,false,.099);
}
function clippedGable(s,g,depth,h,rise,roofCol,wallCol){
  const {b}=s.c,L=g.length,m=L*.5,clip=1.935,d=.432;
  const y=h+rise*.694,a=L*.347,q=L-a;
  const p=(u,H,z)=>g.point(u,H,z);
  const A=p(m,h+rise,-clip),B=p(m,h+rise,clip-depth);
  for(const [z,T]of [[0,A],[-depth,B]]){
    const o=z===0?d:-depth-d;
    b.quad(p(0,h,z),p(L,h,z),p(q,y,z),p(a,y,z),wallCol);
    b.face(p(a,y,o),p(q,y,o),T,roofCol);
    for(const [u,v]of [[-d,a],[L+d,q]])beam(b,p(u,h-.136,o),p(v,y,o),.116,.135,straw);
    beam(b,p(a,y,o),p(q,y,o),.119,.141,straw);
  }
  for(const [u,v]of [[-d,a],[L+d,q]]){
    const P=p(u,h-.136,d),Q=p(u,h-.136,-depth-d),R=p(v,y,-depth-d),S=p(v,y,d);
    b.quad(P,Q,R,S,roofCol);
    b.quad(S,R,B,A,roofCol);
    beam(b,P,Q,.127,.143,straw);
    for(const [start,end]of [[S,A],[R,B]])beam(b,start,end,.146,.113,tone(roofCol,.736));
    s.c.detail(batch=>{
      for(let k=1;k<18;k++){
        const t=k/18,M=mix(S,R,t);
        beam(batch,mix(P,Q,t),M,.021,.034,tone(roofCol,.671));
        beam(batch,M,mix(A,B,t),.021,.031,tone(roofCol,.671));
      }
    });
  }
  beam(b,A,B,.118,.163,tone(roofCol,.78));
}
function scrolls(b,g,u,y,d,w,h,col){
  for(const k of [-1,1]){
    for(const [dx,dy,rx,ry,sign]of [[.295,.151,.181,.18,1],[.342,.506,.227,.206,-1],[.107,.39,.083,.136,1]]){
      let last;
      for(let j=0;j<=14;j++){
        const t=j/14,angle=sign*TAU*(.27+1.192*t);
        const X=u+k*w*(dx+rx*(1-.796*t)*Math.cos(angle)),Y=y+h*(dy+ry*(1-.796*t)*Math.sin(angle));
        if(last)segment(b,g,last[0],last[1],X,Y,d,.0195,col);
        last=[X,Y];
      }
    }
    for(let j=0;j<9;j++){
      const x=t=>u+k*w*(.017+.456*t*t);
      const z=t=>y+h*(.026+.722*t);
      segment(b,g,x(j/9),z(j/9),x((j+1)/9),z((j+1)/9),d,.022,col);
    }
  }
}
function masonryFence(s,g,spans,gates=[]){
  const b=s.c.b;
  for(let i=0;i<spans.length;i++){
    const x=spans[i],y=height(s,g,x),h=y+1.929;
    piece(s,g,x-.173,x+.173,y-.192,h,-.181,.181,brickCream);
    surface(s.c.brick,g,x-.171,x+.171,y-.074,h,.188,brickCream,1.734,1.532);
    piece(s,g,x-.205,x+.205,h-.037,h+.068,-.212,.208,plain);
    const roofTip=g.point(x,h+.214);
    for(const [u,v,r,t]of [[-.208,-.222,.208,-.222],[.208,-.222,.208,.222],[.208,.222,-.208,.222],[-.208,.222,-.208,-.222]])
      b.face(roofTip,g.point(x+u,h+.068,v),g.point(x+r,h+.068,t),tone(plain,.867));
    if(i===0)continue;
    const l=spans[i-1]+.171,r=x-.171,m=(l+r)*.5,k=height(s,g,m);
    if(gates.includes(i)){
      const count=r-l>2.1?2:1;
      for(let j=0;j<count;j++){
        const a=curve(l,r,j/count),p=curve(l,r,(j+1)/count),u=(a+p)*.5;
        const base=Math.max(...[a,u,p].map(t=>height(s,g,t)))+.059;
        piece(s,g,a,p,base,base+.338,-.035,.035,steel);
        rail(s,back(g,a,p,0),base+.293,1.319,iron,false);
        s.c.detail(batch=>scrolls(batch,g,u,base+.429,.066,(p-a)*.893,1.58,iron));
      }
      continue;
    }
    for(const [a,p]of [[l,m],[r,m]]){
      const bot=height(s,g,a),top=bot+1.694,low=k+1.064;
      const A=g.point(a,top,.098),B=g.point(p,low,.098);
      s.c.brick.quad(g.point(a,bot-.173,.098),g.point(p,k-.173,.098),B,A,brickCream,
        [[a/1.819,(bot-.173)/1.465],[p/1.819,(k-.173)/1.465],[p/1.819,low/1.465],[a/1.819,top/1.465]]);
      beam(b,g.point(a,top,0),g.point(p,low,0),.223,.139,plain);
      beam(b,g.point(a,bot+.076,.014),g.point(p,k+.076,.014),.224,.201,concrete);
      beam(b,g.point(p,low+.089),g.point(a,top+.261),.024,.027,iron);
    }
    beam(b,g.point(m,k+1.13),g.point(m,k+2.038),.029,.034,iron);
    s.c.detail(batch=>scrolls(batch,g,m,k+1.171,.047,(r-l)*.907,1.106,iron));
  }
}
function dzerzhinsky(s){
  const {c,f}=s,L=f.length,h=6.774,roofCol=paint('#683f37');
  const main=volume(s,5.568,L,-16.198,-1.316,h,peach,.786,'plaster',granite,true);
  const R=main[3],left=main[1];
  clippedGable(s,R,L-5.568,h,2.193,roofCol,peach);
  const bay=volume(s,10.628,14.558,-2.09,0,6.888,shellStone,.718,'stone',granite,true);
  roof(s,bay[0],8.42,[[0,6.888],[1.965,8.713],[3.93,6.888]],roofCol,shellStone,straw,.361,.337);
  for(const [a,b] of [[0,.891],[3.039,3.93]])rubble(s,bay[0],a,b,.764,6.879,.015,a);
  for(const [y,t] of [[.764,1.317],[3.099,4.755],[6.535,6.886]])
    rubble(s,bay[0],.888,3.044,y,t,.015,y);
  for(const y of [1.476,4.911])dressedWindow(s,bay[0],1.965,y);
  // Separate jagged runs at each return break up the dressed corners.
  const g=main[0];
  for(const x of [0,g.length])brokenEdge(s,g,x,.77,h,x? -1:1,1.003);
  for(const [x,k]of [[5.059,-1],[8.991,1]])brokenEdge(s,g,x,1.068,5.714,k,1.119);
  sash(s,g,11.147,1.43,1.904,1.673,2,cocoa);
  const porch=steps(s,g,2.509,1.632,.462,.882,plain);
  door(s,g,2.509,porch,.975,cocoa,true);
  c.detail(b=>scrolls(b,g,2.509,porch+.921,.151,.681,1.132,pearl));
  for(const face of [left,R]){
    for(const u of [4.175,10.719]){
      for(const y of [1.468,4.913])dressedWindow(s,face,u,y,true);
      rubble(s,face,u-.593,u+.593,3.16,4.773,.057,u);
    }
    for(const x of [0,face.length])brokenEdge(s,face,x,.698,h,x?-1:1,1.216);
    const m=face.length*.5;
    for(let j=0;j<13;j++){
      const v=.22+j*.139;
      planeAt(s,face,m-v,m+v,6.147+j*.128,6.284+j*.128,.035,tone(shellStone,.879+.17*Math.cos(j*1.38)));
    }
    disk(c.b,face,m,7.371,.056,.328,.328,peach);
    disk(c.b,face,m,7.371,.069,.217,.217,shellStone);
  }
  const rear=volume(s,5.531,15.801,-17.817,-15.41,3.588,peach,.535,'plaster',granite,true);
  for(const x of [2.38,5.184,8.096])sash(s,rear[2],x,1.191,1.531,1.55,2,cocoa);
  shed(s,rear[2],2.373,3.618,3.863,brown,.205);
  for(const x of [2.525,6.814,11.082])sash(s,main[2],x,4.537,1.471,1.563,2,cocoa);
  const gar=volume(s,0,5.593,-14.376,0,3.616,peach,.664,'plaster',granite,true);
  gable(c,rect(s,0,5.593,-14.376,0),s.y,3.618,1.023,roofCol,straw,1,2.218,.368);
  garage(s,gar[0],2.958,3.052,brown,false);
  for(const u of [2.738,6.566,10.617])sash(s,gar[3],u,2.271,1.327,.727,1,umber);
  for(const U of [0,5.593])brokenEdge(s,gar[0],U,.562,3.513,U?-1:1,.89);
  for(const U of [.181,5.436])drain(c,gar[0],U,.305,3.703,brown,.168);
  for(const U of [.184,g.length-.184])drain(c,g,U,.214,6.896,brown,.177);
  for(let j=0;j<4;j++)planeAt(s,f,2.98-.367-.219*j,2.98+.367+.219*j,2.985+j*.121,3.117+j*.121,.081,shellStone);
  const corner=s.p(-.096,4.652),end=[1425.6,1762.1];
  const screen=wallFrame(corner,end,s.y);
  masonryFence(s,screen,[0,1.112,5.029,8.318,9.777,13.154,16.452,19.689,screen.length],[2,4]);
  const sideWall=wallFrame(stoneEnds[1],corner,s.y);
  masonryFence(s,sideWall,[0,sideWall.length]);
  fill(s,[[1.111,.039],[4.982,.031],[5.187,5.538],[2.521,5.328],[.658,5.719]],'#b3a494',.031);
  fill(s,[[7.152,-1.307],[9.061,-1.307],[9.771,5.497],[8.289,5.453]],'#bdaa90',.031);
  fill(s,[[5.596,.319],[5.601,-1.299],[L,-1.288],[L,3.956],[15.219,4.049],
    [12.818,2.218],[8.18,2.329]],'#bca78b');
  bed(s,f,15.547,18.386,3.337);
}


// Луначарского, 2. Крупные и мелкие ромбы повторены на досках и
// в переплётах кирпичной веранды. Ель подросла с 2013 года.
function diamonds(s,g,u,y,w,h){
  const b=s.c.b;
  diamond(b,g,u,y,.053,w,h,cocoa);
  diamond(b,g,u,y,.064,w*.813,h*.817,ash);
  diamond(b,g,u,y,.078,w*.602,h*.636,iron);
  diamond(b,g,u,y,.086,w*.23,h*.29,pine);
}
function verandaWindow(s,g,u,y,w,h){
  const l=u-w*.5,r=u+w*.5,t=y+h;
  piece(s,g,l-.075,r+.074,y-.046,t+.05,.015,.109,pearl);
  planeAt(s,g,l,r,y,t,.121,glass[0]);
  const step=w/6,a=y+.323*h,b=y+.677*h;
  for(const H of [a,b])planeAt(s,g,l,r,H-.024,H+.024,.137,snow);
  for(let j=0;j<6;j++){
    const x=l+j*step;
    if(j>0){
      planeAt(s,g,x-.019,x+.019,y,a,.142,snow);
      planeAt(s,g,x-.019,x+.019,b,t,.142,snow);
    }
    segment(s.c.b,g,x,j%2?b:a,x+step,j%2?a:b,.143,.043,snow);
    if(j<5)segment(s.c.b,g,x+step,j%2?b:a,x+step*2,j%2?a:b,.143,.032,pearl);
  }
}
function lunacharsky(s){
  const {c,f}=s,boards=paint('#847d73'),l=2.045,r=10.143,w=r-l;
  const core=volume(s,l,r,-17.941,0,3.579,boards,.434,'b');
  const g=core[0],m=w*.5;
  roof(s,g,17.94,[[0,3.579],[m,6.707],[w,3.579]],'#817e75',boards,slate,.289,.167);
  for(const face of core)siding(s,face,0,face.length,.437,3.567,boards,.165);
  for(const face of [g,core[2]]){
    c.detail(b=>{
      for(let u=.081;u<w;u+=.165){
        const top=3.579+Math.min(u,w-u)*(6.705-3.579)/m;
        plane(b,face,u-.014,u+.003,3.568,top,.013,tone(boards,.681));
        plane(b,face,u+.003,u+.029,3.567,top,.015,tone(boards,1.208));
      }
    });
    piece(s,face,-.133,w+.13,3.489,3.606,.018,.141,tone(boards,.755));
    sash(s,face,m,5.706,.698,.446,2,ash);
  }
  for(const u of [1.987,6.085]){
    sash(s,g,u,1.718,1.803,1.37,3,snow);
    for(let k=-2;k<=2;k++){
      diamonds(s,g,u+k*.38,3.343,.365,.298);
      diamonds(s,g,u+k*.38,1.46,.352,.298);
    }
    diamonds(s,g,u,1.084,.919,.476);
  }
  for(const x of [.312,.813,3.314,3.988,4.718,7.288,7.815]){
    diamonds(s,g,x,3.018,.379,.43);
    diamonds(s,g,x,1.366,.381,.399);
  }
  for(const x of [.638,3.518,4.669,7.493])diamonds(s,g,x,1.984,1.015,.552);
  for(const u of [6.19,10.222,15.92])sash(s,core[3],u,1.193,1.286,1.206,2,pearl,true);
  for(const u of [2.314,5.755])sash(s,core[2],u,1.089,1.452,1.36,2,pearl);
  const porch=volume(s,r,13.459,-17.95,0,3.083,'#c5b399',.807,'brick')[0];
  for(let i=0;i<9;i++){
    const h=.914+.243*i,redBrick=tone(terra,.878+.177*Math.cos(i));
    planeAt(s,porch,0,.653+(i%2)*.182,h,h+.117,.027,redBrick);
    planeAt(s,porch,2.432-(i%2)*.123,porch.length,h,h+.117,.028,redBrick);
    if(i<3)planeAt(s,porch,.376,2.573,h,h+.121,.023,redBrick);
  }
  verandaWindow(s,porch,1.573,1.779,1.765,1.063);
  c.b.quad(porch.point(0,3.072),porch.point(porch.length,3.072),
    porch.point(porch.length,3.342),porch.point(0,3.556),boards);
  label(s,back(porch,0,porch.length,.265),.532,3.218,'Луначарского 2',1.036,.193);
  const end=side(s,13.477,0,-17.941);
  for(let i=1;i<8;i++){
    const h=.89+i*.252;
    planeAt(s,end,0,8.764,h,h+.11,.024,tone(terra,.861));
  }
  verandaWindow(s,end,1.085,1.826,1.473,1.061);
  const y=steps(s,end,3.117,1.604,.198,1.202,wood);
  door(s,end,3.117,y,.979,cocoa);
  const apron=side(s,15.19,.249,-6.905);
  shed(s,apron,5.061,3.187,3.567,'#77756b',.221);
  for(const x of [.348,2.232,4.292,6.483]){
    const lo=height(s,apron,x);
    piece(s,apron,x-.051,x+.051,lo-.177,3.204,-.068,.068,plain);
  }
  carvedEave(s,apron,0,3.157,apron.length,3.157,.191,plain);
  shed(s,side(s,13.466,-6.918,-17.959),3.361,3.126,3.522,'#7c7772',.177);
  const lowWing=volume(s,-2.033,l,-4.682,0,2.057,'#816551',.184,'b');
  c.collision.insert([rect(s,-2.031,.017,-4.672,-.041)]);
  for(const v of [lowWing[0],lowWing[3]])siding(s,v,0,v.length,.201,2.049,wood,.191,1);
  shed(s,lowWing[3],4.083,2.145,2.946,'#924b3b',.234);
  const tail=volume(s,0,l,-17.95,-11.746,2.599,umber,.243,'b');
  shed(s,tail[3],l,2.614,3.384,'#854836');
  const [x,z]=s.p(1.126,-2.073);
  piece(s,f,.868,1.365,2.591,3.849,-2.289,-1.856,terra);
  shell(c.b,x,z,s.y+3.839,s.y+5.817,.107,.102,zinc,10);
  const [u,v]=s.p(7.266,-9.712);
  shell(c.b,u,v,s.y+5.468,s.y+6.835,.071,.068,zinc,8);
  const line=wallFrame(...picketEnds,s.y);
  const start=17.173,stop=18.322;
  for(const [a,b]of [[0,start],[stop,line.length]])pickets(s,back(line,a,b,0),1.365,'#9a8162',1);
  meshFence(s,back(line,start,stop,0),1.136,charcoal);
  fill(s,[[12.234,6.21],[13.438,6.199],[14.764,1.43],[14.924,-3.763],[13.469,-3.838],
    [13.478,-1.436],[13.702,1.172]],'#a49278',.037);
  bed(s,f,8.644,11.587,1.761);
}


// Толмачёва, 28. Narrow side walk between the house and the adjoining
// garage. The aluminium frame contains one trapezoid, four panes at
// the sill and a separate triangular light high in the timber gable.
function tolmachev(s){
  const {c,f}=s,L=f.length,l=1.583,m=(l+L)/2,w=L-l,eave=3.574,peak=7.265;
  const white=paint('#efede2'),timber=paint('#c38a4f');
  const main=volume(s,l,L,-11.188,0,eave,white,.42,'plaster',concrete,true);
  const rear=volume(s,4.114,L,-16.007,-11.179,3.136,white,.31,'plaster',concrete,true);
  const returnWing=volume(s,0,l,-11.187,-7.943,2.836,white,.416,'plaster',concrete,true);
  shed(s,rear[2],4.828,3.205,3.544,'#9f9380',.246);
  shed(s,returnWing[3],l,2.897,3.246,'#ab9d84',.157);
  for(const x of [1.819,5.478])sash(s,rear[2],x,1.167,1.124,1.43);
  for(const u of [2.743,5.858,9.259])sash(s,main[1],u,1.246,1.139,1.56);
  const walk=steps(s,main[3],5.64,1.616,.337,.797,concrete);
  door(s,main[3],5.64,walk,.971,wood,true);
  piece(s,main[3],4.766,6.516,walk+2.34,walk+2.447,.02,1.153,timber);
  for(const x of [3.473,6.131,8.782])sash(s,f,x,1.425,.959,1.565,1,white);
  roof(s,main[0],11.188,[[0,eave],[w/2,peak],[w,eave]],'#a49d8e',timber,oak,.307,.247);
  sash(s,main[2],w/2,4.385,1.911,1.354,2);
  for(const g of [main[0],main[2]]){
    c.detail(b=>{
      for(let y=eave+.058;y<peak-.086;y+=.151){
        const clip=(y-eave)/(peak-eave)*w*.5;
        plane(b,g,clip,w-clip,y,y+.014,.026,wood);
      }
    });
  }
  const p=(x,y,d=.095)=>f.point(m+x,y,d);
  const pane=paint('#52646b'),rim=paint('#ddd9cb');
  const l0=-2.512,l1=2.512,sill=3.925,t=5.126;
  c.b.quad(p(l0,sill),p(l1,sill),p(l1,t),p(l0,t),pane);
  c.b.quad(p(l0,t),p(l1,t),p(1.068,5.783),p(-1.068,5.783),paint('#7d8786'));
  c.b.face(p(-.628,5.982),p(.628,5.982),p(0,6.774),pane);
  const lines=[[l0,sill],[l1,sill],[l1,t],[1.068,5.783],[-1.068,5.783],[l0,t],[l0,sill]];
  for(const q of [lines,[[-.628,5.982],[.628,5.982],[0,6.774],[-.628,5.982]]]){
    for(let j=1;j<q.length;j++)beam(c.b,p(...q[j-1],.124),p(...q[j],.124),.108,.087,rim);
  }
  for(const x of [-.982,0,.982])beam(c.b,p(x,sill,.123),p(x,x===0?5.793:t,.123),.08,.105,rim);
  beam(c.b,p(l0,t,.123),p(l1,t,.123),.102,.073,rim);
  c.detail(b=>{
    for(const k of [-1,1]){
      b.face(p(2.446*k,5.045,.105),p(2.446*k,4.273,.105),p(1.071*k,5.045,.105),paint('#98968c'));
      for(let j=0;j<5;j++)segment(b,f,m+k*(1.164+j*.27),4.962,m+k*(1.177+j*.27),5.051,.121,.021,rim);
    }
  });
  const a=f.point(l-.238,3.88,.049),b=f.point(L+.238,3.88,.049);
  const v=f.point(l-.314,3.567,.79),q=f.point(L+.314,3.567,.79);
  c.b.quad(a,b,q,v,zinc);
  beam(c.b,v,q,.13,.152,oak);
  c.detail(batch=>{
    for(let j=0;j<=53;j++)beam(batch,mix(a,b,j/53),mix(v,q,j/53),.016,.026,pearl);
  });
  const [cx,cz]=s.p(m+1.047,-6.568);
  shell(c.b,cx,cz,s.y+6.224,s.y+7.391,.18,.175,cloud,8);
  shell(c.b,cx,cz,s.y+7.388,s.y+7.538,.243,.226,ash,8);
  const fence=front(s,.023,15.536,4.646);
  wrought(s,back(fence,0,1.269,0),1.532,1);
  wrought(s,back(fence,1.269,4.774,0),1.532,1);
  wrought(s,back(fence,4.774,fence.length,0),1.542,3);
  for(const u of [0,1.269,4.774,8.351,11.931,15.536]){
    const h=height(s,fence,u);
    arc(c.b,fence,u,h+1.785,.102,.125,.072,0,TAU,.018,iron,10);
  }
  for(const [u,v]of [[0,1.269],[1.269,4.774],[4.774,fence.length]]){
    const a=height(s,fence,u),b=height(s,fence,v),w=v-u;
    c.detail(batch=>{
      for(let x=.029;x<w-.15;x+=.157){
        const h=curve(a,b,x/w)+.158,d=curve(a,b,(x+.151)/w)+.158;
        segment(batch,fence,u+x,h,u+x+.151,d+.146,.028,.016,iron);
        segment(batch,fence,u+x,h+.146,u+x+.151,d,.028,.016,iron);
      }
    });
  }
  fill(s,[[.086,-6.798],[l-.017,-6.837],[l,.019],[4.821,.032],[4.644,4.614],[4.465,7.765],[.008,7.789]],
    '#b3a898',.033);
  fill(s,[[4.821,.031],[10.872,.029],[10.636,.96],[4.791,1.253]],'#aca492');
  for(const d of [1.969,2.658,3.292,3.914])bed(s,f,4.994+d*.216,11.372,d);
  // The wooden power pole is set outside the gate with a whitewashed foot.
  const [x,z]=s.p(5.088,5.813),base=c.at(x,z);
  shell(c.b,x,z,base-.157,base+1.135,.109,.104,plain,8);
  shell(c.b,x,z,base+1.132,base+7.919,.105,.076,ash,8);
  for(const h of [7.154,7.685]){
    const hook=f.point(5.235,base-s.y+h,5.813);
    beam(c.b,[x,base+h,z],hook,.033,.032,steel);
    shell(c.b,hook[0],hook[2],hook[1],hook[1]+.096,.047,.041,pearl,7);
    const terminal=f.point(3.483,h-2.862,.18);
    let A=hook;
    for(let j=1;j<=6;j++){
      const B=mix(hook,terminal,j/6);
      B[1]-=.34*Math.sin(j*Math.PI/6);
      beam(c.b,A,B,.012,.012,charcoal);
      A=B;
    }
  }
  beam(c.b,f.point(3.483,4.213,.177),f.point(3.483,4.872,.177),.032,.033,steel);
  for(const h of [4.289,4.823])beam(c.b,f.point(3.483,h,.013),f.point(3.483,h,.181),.029,.029,iron);
}

// Белый гараж на одном створе с калиткой. На правой створке ворот
// видна отдельная дверь. Полоса щебня стыкуется с грунтовой улицей.
function tolmachevGarage(s){
  const {f,c}=s,L=f.length,m=L*.5;
  for(const g of frames(s.ring,s.y))wall(s,g,2.719,'#eeeadd',.081,'plaster',cloud);
  shed(s,f,8.412,2.832,2.748,'#b2ad9e',.153);
  piece(s,f,-.158,L+.158,2.628,2.851,-.173,.161,pine);
  for(const g of [side(s,L,.158,-8.581),side(s,0,-8.58,.158)])
    piece(s,g,0,g.length,2.622,2.809,-.065,.138,pine);
  const sill=garage(s,f,m+.133,3.134,'#472e2b');
  const u=m-.803;
  for(const x of [u-.426,u+.43])planeAt(s,f,x-.012,x+.012,sill+.096,sill+2.086,.134,iron);
  for(const t of [.084,2.069])planeAt(s,f,u-.43,u+.432,sill+t,sill+t+.023,.134,iron);
  piece(s,f,u+.299,u+.352,sill+.871,sill+1.034,.137,.204,slate);
  const end=front(s,-4.587,-.023,.012);
  wrought(s,end,1.543,2);
  fill(s,[[.632,.113],[L-.609,.117],[L-.348,3.096],[.374,3.221]],'#8b8070',.035);
}


// Шляпина, 18. Два выноса разделяет дворик. На снимках августа
// 2025 года над эркером и основной частью уже красная кровля.
function stripes(s,g,h,accent,step=.313){
  for(let y=.564;y<h-.089;y+=step)planeAt(s,g,0,g.length,y,y+.091,.031,accent);
}
function bayWindow(s,g,u,y,wide){
  const h=1.315,r=wide*.5;
  sash(s,g,u,y,wide,h,2,snow);
  disk(s.c.b,g,u,y+h,.097,r,r,snow,Math.PI,16);
  disk(s.c.b,g,u,y+h,.131,r-.071,r-.071,glass[2],Math.PI,16);
  planeAt(s,g,u-.032,u+.032,y+h-.041,y+h+r-.023,.153,snow);
  piece(s,g,u-r-.121,u+r+.121,y-.109,y-.037,.065,.212,tone(terra,.747));
  s.c.detail(b=>{
    arc(b,g,u,y+h,r+.057,r+.057,.141,0,Math.PI,.074,tone(terra,.772),16);
    for(let j=0;j<11;j++){
      const a=j*Math.PI/10;
      segment(b,g,u+Math.cos(a)*(r+.013),y+h+Math.sin(a)*(r+.016),
        u+Math.cos(a)*(r+.122),y+h+Math.sin(a)*(r+.122),.157,.02,pine);
    }
  });
}
function redBay(s){
  const {c}=s,h=6.053,bricks=paint('#af543a'),top=[...s.p(-5.704,-8.59)];
  const apex=[top[0],s.y+6.942,top[1]];
  const ring=[[-5.983,-11.965],[-7.151,-11.443],[-7.889,-9.739],[-7.889,-7.351],
    [-7.076,-5.697],[-5.983,-5.176]].map(([u,d])=>s.p(u,d));
  c.collision.insert([ring]);
  const walls=frames(ring,s.y);
  const ridge=ring.map(([x,z])=>[x+(x-top[0])*.104,s.y+h+.023,z+(z-top[1])*.104]);
  for(const [i,g]of walls.entries()){
    const a=ridge[i],b=ridge[(i+1)%ridge.length];
    c.b.face(a,b,apex,red);
    beam(c.b,a,b,.119,.144,tone(red,.65));
    beam(c.b,b,apex,.064,.063,tone(red,1.17));
    if(i===5)continue;
    wall(s,g,h,bricks,.283,'brick');
    c.detail(b=>{
      const joint=tone(bricks,1.46);
      for(let j=0;j<55;j++){
        const y=.346+.101*j;
        plane(b,g,0,g.length,y,y+.008,.013,joint);
        for(let x=.073+.149*(j%2);x<g.length-.009;x+=.298)
          plane(b,g,x,x+.008,y+.009,y+.101,.012,joint);
      }
    });
    piece(s,g,-.023,g.length+.025,2.901,3.031,-.055,.051,tone(bricks,.912));
    piece(s,g,-.035,g.length+.032,5.832,5.967,-.09,.124,tone(bricks,.796));
    bayWindow(s,g,g.length*.5,3.756,Math.min(.873,g.length*.62));
    if(i===2)sash(s,g,g.length*.5,1.069,.944,1.402,2,snow,true);
    if(i===4){
      const y=steps(s,g,g.length*.5,1.128,.224,.599,plain);
      door(s,g,g.length*.5,y,.838,'#a97b57');
    }
  }
}
function shlyapin(s){
  const {c,f}=s,aggregate=paint('#c7bda6'),pale=paint('#d5c7a7'),stripe=paint('#ae583b');
  const a=-6.024,b=12.671,frontD=-2.713,h=3.299;
  const main=volume(s,a,b,-13.477,frontD,h,aggregate,.529,'stone',granite,true);
  const width=main[3].length,m=width/2;
  const section=[[0,h],[2.087,6.118],[m,7.473],[width-2.087,6.118],[width,h]];
  roof(s,main[3],b-a,section,red,null,tone(red,.697),.33,.228);
  for(const g of [main[3],main[1]]){
    for(let i=0;i<4;i++){
      const [l,y]=section[i],[r,t]=section[i+1];
      c.brick.quad(g.point(l,h-.014),g.point(r,h-.014),g.point(r,t),g.point(l,y),pale,
        [[l/1.92,h/1.453],[r/1.92,h/1.453],[r/1.92,t/1.453],[l/1.92,y/1.453]]);
    }
    for(const H of [3.403,5.874]){
      const x=H>5?.19*width:.13;
      planeAt(s,g,x,width-x,H,H+.103,.037,stripe);
    }
    for(const k of [-1,1]){
      const z=m+k*(m-2.176);
      segment(c.b,g,z,6.023,m,7.236,.051,.112,stripe);
    }
    planeAt(s,g,m-.221,m+.219,6.154,6.682,.035,steel);
  }
  const north=main[1];
  for(const u of [m-1.041,m+1.041]){
    planeAt(s,north,u-.777,u+.788,3.601,5.513,.049,stripe);
    sash(s,north,u,3.789,1.213,1.536,2,snow,false,.07);
    sash(s,north,u,1.08,1.143,1.416,2,pearl,true);
  }
  for(const u of [2.137,6.739,10.883,15.41])sash(s,main[2],u,.943,1.677,1.468,3,pearl,true);
  const l=-1.674,r=6.424,W=r-l,eave=6.094;
  const core=volume(s,l,r,-5.793,-2.307,eave,aggregate,.608,'stone',granite,true);
  const g=core[0];
  roof(s,g,6.13,[[0,eave],[W/2,7.675],[W,eave]],red,pale,tone(red,.71),.336,.26);
  planeAt(s,g,0,W,5.963,6.095,.042,stripe);
  planeAt(s,g,W*.5-.174,W*.5+.174,6.391,6.779,.053,steel);
  for(const x of [1.739,5.318]){
    sash(s,g,x,1.119,1.404,1.431,2,pearl);
    sash(s,g,x,3.997,1.397,1.493,2,pearl);
  }
  for(const x of [.522,2.763,4.213,6.204,7.544])planeAt(s,g,x,x+.029,.622,5.937,.029,'#9d9583');
  planeAt(s,g,0,W,3.062,3.103,.03,'#938e7a');
  const pylon=g.point(6.283,8.829,.13);
  beam(c.b,g.point(6.283,4.949,.13),pylon,.047,.046,iron);
  for(const y of [7.765,8.321])beam(c.b,g.point(5.745,y,.137),g.point(6.717,y,.137),.038,.036,metal);
  const east=volume(s,-7.875,l,-2.744,1.797,3.122,pale,.445,'brick',granite,true);
  const west=volume(s,r,b,-2.744,0,3.136,pale,.437,'brick',granite,true);
  for(const [wing,a,b,d]of [[east,-7.875,l,1.797],[west,r,12.671,0]]){
    flat(c,rect(s,a,b,-2.737,d),s.y,3.144,'#837970','#6f5142',.116);
    for(const g of wing)stripes(s,g,3.075,stripe,wing===east?.739:.36);
    const g=wing[0];
    for(const u of [1.581,4.517]){
      planeAt(s,g,u-1.155,u+1.156,.921,2.751,.043,stripe);
      sash(s,g,u,1.087,2.022,1.496,3,wing===east?pearl:paint('#b4d4c9'),true,.048);
    }
  }
  sash(s,east[1],2.452,1.106,1.652,1.43,3,pearl,true);
  sash(s,west[3],1.243,1.088,1.565,1.468,3,pearl,true);
  const south=east[3],U=south.length;
  sash(s,south,1.145,1.037,1.399,1.482,2,snow);
  const southFloor=steps(s,south,3.304,1.705,.363,.829,wood);
  door(s,south,3.304,southFloor,.945,umber);
  piece(s,south,2.253,U+.037,2.718,2.831,-.069,1.157,red);
  vine(s,south,2.157,2.802,.347,2.728,.347);
  vine(s,south,3.848,U+.078,.393,2.739,.271);
  vine(s,south,2.358,U,2.327,2.767,.446);
  vine(s,east[0],.06,.697,.317,2.674,.281);
  const entry=west[1],port=paint('#71968a');
  const top=steps(s,entry,1.299,2.359,.59,1.232,ash);
  door(s,entry,1.291,top,1.112,'#794737',true);
  piece(s,entry,-.119,2.823,2.985,3.104,-.062,1.58,red);
  for(const x of [.154,2.417]){
    piece(s,entry,x-.05,x+.05,top,3.01,1.094,1.192,port);
    rail(s,wallFrame(pt(entry,x,.07),pt(entry,x,1.093),s.y),top,.836,port,false);
  }
  drain(c,west[0],.139,.257,3.253,zinc);
  redBay(s);
  const d=3.977;
  wrought(s,front(s,-12.675,-8.617,d),1.201,2,1);
  wrought(s,front(s,-8.617,-7.433,d),1.201,1,1);
  wrought(s,front(s,-7.433,2.296,d),1.201,5,1);
  wrought(s,side(s,-12.675,-12.524,d),1.191,7,1);
  pickets(s,side(s,2.296,-2.253,d),1.183,ash,2);
  pickets(s,front(s,2.296,12.377,d),1.244,'#835440',2);
  meshFence(s,front(s,12.377,13.746,d),1.163,iron);
  pickets(s,front(s,13.746,16.998,d),1.244,'#835440',2);
  fill(s,[[-9.09,-.731],[-7.919,-.652],[-7.914,1.867],[-7.25,2.211],
    [-7.146,4.467],[-8.733,4.432],[-8.813,2.283]],'#a79a80',.033);
  fill(s,[[12.701,-2.689],[15.237,-2.745],[15.266,.512],[13.851,4.713],[12.289,4.717],[12.744,1.088]],'#b0a38c',.033);
  bed(s,f,-1.379,2.061,1.632);
  bed(s,f,2.832,5.994,2.019);
}

const plantings=[
  [1207.95,2654.61,2.5,5,15],
  [1216.41,2651.91,2.387,5,26],
  [1218.3,2651.62,1.263,6,37],
  [1218.95,2655.65,3.127,5,48],
  [1221.15,2656.95,2.193,5,59],
  [1221.84,2661.6,10.347,2,70],
  [2149.4,1966.68,6.127,2,22],
  [2138.77,1959.65,1.412,6,33],
  [2137.5,1958.94,1.34,6,44],
  [1439.62,1737.7,9.76,0,29],
  [1441.2,1740.0,2.349,5,40],
  [1424.18,1758.73,1.614,6,51],
  [1095.47,1575.7,5.458,1,36],
  [1095.96,1578.3,3.472,5,47],
  [1098.94,1582.96,2.134,6,58],
  [1098.54,1586.34,3.427,5,69],
  [1101.15,1586.11,2.118,6,80],
  [1086.44,2143.52,1.847,6,43],
  [1085.48,2142.27,2.019,6,54],
  [1088.78,2139.75,4.572,5,65],
  [1900.66,2492.23,3.127,5,50],
  [1894.31,2505.54,2.437,5,61],
  [1895.31,2504.16,1.341,6,72],
  [1901.32,2490.87,1.435,6,83],
  [1900.84,2513.78,1.877,6,94],
];
