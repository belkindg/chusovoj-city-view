// Береговая 4, расписной дом на Гастелло, Гастелло 5 и Кирова 2А.
// The survey follows each wall in plan order, right to left from the road.
import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe } from './plant.js';
import { frames, light, mix, pad, paint, plaque, surface, tone, xz } from './newtown_forms.js';

export const cityCarvingIds=new Set(['412878354','400887428','400852066','412880612']);
export const cityCarvingOpen=new Set(['412880612']);

const bankEdge=[[967.4,636.6],[1002.9,631.5563]];
const gardenEdge=[[-187.35,1105.376],[-173.43,1093.89]];
const kirovEdge=[[921.1,785.6],[952.4,788.2]];
const sideGateEnd=[700.7,690.15];

// Split just the surveyed road frontages. Keep the side return at Береговая
// and both neighbouring runs on Гастелло for the district yard pass.
export function cityCarvingPrepare(data){
  data.fences=data.fences.flatMap(f=>{
    const line=f[3],part=points=>[...f.slice(0,3),points];
    if(line[0]===967.4 && line[1]===636.6 && line[2]===1022.3 && line[3]===628.8)
      return [part([...bankEdge[1],...line.slice(2)])];
    if(line.at(-4)===-217.8 && line.at(-3)===1130.5 && line.at(-2)===-169.2 && line.at(-1)===1090.4)
      return [part([...line.slice(0,-2),...gardenEdge[0]]),part([...gardenEdge[1],...line.slice(-2)])];
    if(line[0]===698.1 && line[1]===690.8 && line[2]===742.9 && line[3]===679.6)
      return [part([...sideGateEnd,...line.slice(2)])];
    if(line.length===4 && line[0]===921.1 && line[1]===785.6 && line[2]===952.4 && line[3]===788.2)return [];
    return [f];
  });
}

export function cityCarvingKeepTree(x,z){
  return !(x>-181 && x<-176 && z>1102 && z<1116 || x>696.8 && x<700.1 && z>692 && z<695.5);
}

export function cityCarvingModel(c,key,ring){
  switch(key){
    case '412878354':return beregovaya(c,ring);
    case '400887428':return paintedHouse(c,ring);
    case '400852066':return gastello(c,ring);
    case '412880612':return kirova(c,ring);
  }
}

const ash=paint('#514840'), soot=paint('#2b2b2b'), iron=paint('#585754'), zinc=paint('#9da5a3');
const cream=paint('#f3eee0'), pearl=paint('#eeefec'), pine=paint('#66523f'), gold=paint('#dca655');
const linen=paint('#d6d2bd'), brick=paint('#9e4e3f');
const rotate=(r,i)=>r.slice(i).concat(r.slice(0,i));
const raise=([x,y,z],h)=>[x,y+h,z];
const ground=(c,f,u,d=0)=>{const [x,y,z]=f.point(u,0,d);return c.at(x,z)-y;};
const minY=(c,ring,Y)=>Math.min(...ring.map(p=>c.at(...p)))-Y-.29;
const xy=(f,u,d)=>xz(f.point(u,0,d));
const split=([a,b,d,e],l,r)=>[mix(a,b,l),mix(a,b,r),mix(e,d,r),mix(e,d,l)];
const across=([a,b,d,e],l,r)=>[mix(a,e,l),mix(b,d,l),mix(b,d,r),mix(a,e,r)];
const waver=[.89,1.03,.98,1.09,.95,1.02,.92,.99,1.07];

function walls(c,q,Y,sill,top,fill,base,omit=-1){
  const sides=frames(q,Y),lo=minY(c,q,Y);
  sides.forEach((f,i)=>{
    if(i===omit)return;
    surface(c.stone,f,0,f.length,lo,sill,0,base);
    surface(c.b,f,0,f.length,sill,top,0,fill);
  });
  return sides;
}

function boards(c,f,low,top,fill,vertical=false,d=.012,step=.166){
  const w=f.length;
  plane(c.b,f,0,w,low,top,d,paint(fill));
  c.detail(b=>{
    const L=vertical?w:top-low,n=Math.max(1,Math.round(L/step));
    const edge=tone(fill,.57);
    for(let j=0;j<n;j++){
      const a=L*j/n,r=L*(j+1)/n,hue=tone(fill,waver[j%9]);
      if(vertical){
        plane(b,f,a,r,low,top,d+.006,hue);
        plane(b,f,a,a+.012,low,top,d+.011,edge);
      }else{
        plane(b,f,0,w,low+a,low+r,d+.006,hue);
        plane(b,f,0,w,low+a,low+a+.013,d+.011,edge);
      }
    }
  });
}

// Corrugations parallel to the fall of the sheet, cut at the inclined hips.
// Span of the upper edge in fractions of the lower edge is [l,r].
function sheet(c,a,b,d,e,colour,l=0,r=1){
  const fill=paint(colour),w=Math.hypot(b[0]-a[0],b[2]-a[2]);
  if(d===e)c.b.face(a,b,d,fill);else c.b.quad(a,b,d,e,fill);
  c.detail(n=>{
    const strips=Math.ceil(w/.142),rim=tone(fill,.63),lit=tone(fill,1.22);
    const at=t=>t<l?mix(a,e,t/l):t>r?mix(b,d,(1-t)/(1-r)):l===r?e:mix(e,d,(t-l)/(r-l));
    for(let i=1;i<strips;i++){
      const t=i/strips,v=t+.026/w;
      const A=raise(mix(a,b,t),.009),B=raise(at(t),.009);
      const C=raise(at(v),.017),D=raise(mix(a,b,v),.017);
      n.quad(A,B,C,D,i%7?rim:tone(fill,.44));
      n.quad(C,D,raise(mix(a,b,v+.019/w),.009),raise(at(v+.019/w),.009),lit);
    }
    for(const t of [.36,.71]){
      const p=s=>raise(mix(a,e,s),.022),q=s=>raise(mix(b,d,s),.022);
      n.quad(p(t),q(t),q(t+.009),p(t+.009),rim);
    }
  });
}

function roof(c,ring,Y,eave,rise,colour,fascia,hip=.37,far=hip,over=.46,dutch=false){
  const [a,b,d,e]=ring, w=Math.hypot(a[0]-b[0],a[1]-b[1]),h=Math.hypot(a[0]-e[0],a[1]-e[1]);
  const P=(u,v,y)=>{const [x,z]=mix(mix(a,b,u),mix(e,d,u),v);return [x,Y+y,z];};
  const l=-over/w,r=1+over/w,u=-over/h,v=1+over/h;
  const A=P(l,u,eave),B=P(r,u,eave),D=P(r,v,eave),E=P(l,v,eave);
  const M=P(hip,.5,eave+rise),N=P(far?1-far:r,.5,eave+rise);
  const edge=paint(fascia),cap=tone(colour,1.16),F=c.b;
  const m=(hip-l)/(r-l),n=far?(1-far-l)/(r-l):1;
  for(const [p,q]of [[A,B],[B,D],[D,E],[E,A]]){
    beam(F,p,q,.118,.135,edge);
    const i=raise(p,-.128),j=raise(q,-.128);
    F.quad(i,j,raise(j,-.106),raise(i,-.106),tone(edge,.71));
  }
  F.quad(raise(A,-.16),raise(B,-.16),raise(D,-.16),raise(E,-.16),tone(edge,.55));
  beam(F,M,N,.135,.12,cap);
  if(dutch){
    // Raised triangular end over the half hip at the west, full gable at the garage.
    const t=.78,p=P(hip,u+(.5-u)*t,eave+rise*t),q=P(hip,v+(.5-v)*t,eave+rise*t);
    sheet(c,A,E,q,p,colour,t/2,1-t/2);
    F.face(p,q,M,linen);
    for(const [a,b]of [[A,p],[E,q],[p,M],[M,q],[p,q]])beam(F,a,b,.116,.104,cap);
    for(const [a,b,k]of [[A,B,p],[E,D,q]]){
      const end=mix(b,N,t);
      sheet(c,a,b,end,k,colour,m,1);
      sheet(c,k,end,N,M,colour);
    }
  }else{
    sheet(c,A,B,N,M,colour,m,n);
    sheet(c,E,D,N,M,colour,m,n);
    sheet(c,A,E,M,M,colour,.5,.5);
    for(const side of [A,E])beam(F,side,M,.091,.093,cap);
  }
  if(far)sheet(c,B,D,N,N,colour,.5,.5);
  else F.face(P(1,0,eave-.18),P(1,1,eave-.18),P(1,.5,eave+rise),edge);
  for(const side of [B,D])beam(F,side,N,.093,.093,cap);
  return P;
}

function cornice(c,f,y,colour){
  const w=f.length,col=paint(colour);
  block(c.b,f,-.12,w+.12,y-.29,y-.17,-.022,.19,tone(col,.83));
  block(c.b,f,-.21,w+.21,y-.19,y-.094,-.016,.293,col);
  c.detail(n=>{
    block(n,f,-.075,w+.075,y-.326,y-.281,.043,.146,tone(col,1.17));
    for(let s=.035;s<w;s+=.106)n.face(f.point(s-.047,y-.313,.124),f.point(s+.047,y-.313,.124),f.point(s,y-.416,.124),col);
  });
}

// A sloping enclosure, with side cladding assembled from the actual upper outline.
function leanTo(c,q,Y,heights,wall,colour,open=-1){
  const low=minY(c,q,Y),sides=frames(q,Y);
  for(let i=0;i<4;i++){
    if(i===open)continue;
    const f=sides[i],w=f.length,a=heights[i],b=heights[(i+1)%4];
    c.b.quad(f.point(0,low),f.point(w,low),f.point(w,b),f.point(0,a),paint(wall));
    c.detail(n=>{
      const k=Math.ceil(w/.193);
      for(let j=0;j<k;j++){
        const t=j/k,h=a+(b-a)*t,col=tone(wall,waver[(j+i)%9]);
        n.quad(f.point(t*w,low,.007),f.point((t+1/k)*w,low,.007),f.point((t+1/k)*w,h+(b-a)/k,.007),f.point(t*w,h,.007),col);
        plane(n,f,t*w,t*w+.015,low,h,.013,tone(wall,.62));
      }
    });
  }
  const corners=q.map(([x,z],i)=>[x,Y+heights[i],z]);
  const [a,b,d,e]=corners.map((p,i)=>mix(mix(p,corners[i^1],-.019),corners[3-i],-.025));
  if(heights[0]===heights[1])sheet(c,a,b,d,e,colour);
  else sheet(c,b,d,e,a,colour);
  for(const [p,q]of [[a,b],[b,d],[d,e],[e,a]])beam(c.b,p,q,.114,.123,tone(colour,.69));
  return sides;
}


// Applied cutwork, coloured inlays and open scrolls. Dimensions in wall coordinates.
function diamond(b,f,u,y,a,h,d,col){
  const at=f.point;
  b.quad(at(u-a,y,d),at(u,y+h,d),at(u+a,y,d),at(u,y-h,d),paint(col));
}
function rosette(b,f,x,y,r,d,petal,eye,count=8,oval=1){
  const p=(t,s)=>f.point(x+r*s*Math.cos(t),y+r*s*oval*Math.sin(t),d);
  for(let i=0;i<count;i++){
    const t=i*Math.PI*2/count;
    b.quad(p(t,.1),p(t-.32,.57),p(t,1),p(t+.32,.57),paint(petal));
  }
  diamond(b,f,x,y,.25*r,.25*r*oval,d+.006,eye);
}
function curl(b,f,x,y,w,h,d,col,turn=1){
  const pos=(i,r)=>{
    const t=i/15*turn*Math.PI*2;
    return f.point(x+w*r*Math.cos(t),y+h*r*Math.sin(t),d);
  };
  for(let i=0;i<15;i++){
    const r=1-(turn===1?0:i/22),s=r-(turn===1?0:1/22),line=turn===1?.2:.224;
    b.quad(pos(i,r),pos(i+1,s),pos(i+1,s-line),pos(i,r-line),paint(col));
  }
}
const blue=paint('#265d89'), cornflower=paint('#54a1d9'), azure=paint('#458ab9');
const mint=paint('#86b396'), verdigris=paint('#539c8d'), petal=paint('#ad4934');
const shades=['#34424b','#53616a','#465255','#454648','#6f797c','#3b464e'].map(paint);

function sash(c,f,x,y,w,h,kind,index=0,closed=false){
  const modern=kind==='white',plain=modern||kind==='blue',garden=kind==='mint',bank=kind==='bank';
  const trim=modern?pearl:garden?paint('#a6c9c0'):bank?blue:kind==='blue'?azure:cornflower;
  const l=x-w/2,r=x+w/2,t=y+h,edge=modern?.162:plain?.115:.142;
  const d=bank?.165:.083;
  const pane=shades[index%6],frame=modern?pearl:index%3===1?linen:cream,b=c.b;
  plane(b,f,l-edge-.029,r+edge+.029,y-.166,t+(plain?.164:.209),d,soot);
  plane(b,f,l-edge,r+edge,y-.134,t+.136,d+.011,trim);
  plane(b,f,l-.052,r+.052,y-.053,t+.056,d+.024,frame);
  plane(b,f,l,r,y,t,d+.04,closed?paint('#477a98'):pane);
  if(!plain){
    plane(b,f,l-edge-.023,r+edge+.023,t+.057,t+.264,d+.058,trim);
    b.face(f.point(l-edge,t+.26,d+.059),f.point(r+edge,t+.26,d+.059),f.point(x,t+.387,d+.059),trim);
  }else if(modern)block(b,f,l-.276,r+.276,t+.014,t+.186,d,d+.098,pearl);
  c.detail(n=>{
    const q=f.point,transom=y+.704*h;
    const ink=tone(trim,.47);
    if(!closed){
      // Separate top lights and an extra low rail on the older paired sashes.
      const tint=tone(pane,index%2?1.33:.77);
      plane(n,f,l+.019,l+w*.46,y+.035,t-.035,d+.044,tint);
      if(index%6===4 || modern && index%3===0){
        const fabric=modern?paint('#b8c2c3'):paint('#cdc4b0');
        const a=modern?l:r-w*.34,s=modern?r-.25:r;
        n.quad(q(a,y,d+.05),q(s,y,d+.05),q(s,t-.021,d+.05),q(a+(modern?.03:.141),t-.021,d+.05),fabric);
        for(let u=a+.152;u<s;u+=.082)plane(n,f,u,u+.018,y+.046,t-.107,d+.055,tone(fabric,.8));
      }
      if(!modern){
        plane(n,f,x-.033,x+.033,y,transom,d+.066,frame);
        plane(n,f,l,r,transom-.029,transom+.029,d+.071,frame);
        plane(n,f,l,r,y+h*.163,y+h*.163+.039,d+.071,frame);
        if(garden || index%3===0)for(const a of [l+w*.27,r-w*.27])plane(n,f,a-.019,a+.019,transom,t,d+.066,frame);
      }
    }
    for(const u of [l-edge,r])block(n,f,u,u+edge,y-.13,t+.116,d-.012,d+.084,trim);
    block(n,f,l-edge-.046,r+edge+.046,y-.129,y-.056,d-.014,d+.166,tone(trim,1.09));
    if(plain)return;
    block(n,f,l-edge-.093,r+edge+.093,t+.205,t+.277,d+.033,d+.142,trim);
    const z=d+.158,rose=garden?petal:cream;
    // The blue and white fronts on Кирова have a white ogee below the blue comb.
    if(kind==='kirov'){
      const a=w*.48,arc=(i,v)=>q(x+(i-6)*(w+.208)/12,t+.052+.126*Math.sin(Math.PI*i/12)+v,z);
      for(let i=0;i<12;i++)n.quad(arc(i,0),arc(i+1,0),arc(i+1,.084),arc(i,.084),pearl);
      diamond(n,f,x,t+.213,.055,.039,z+.011,blue);
      for(const s of [-1,1]){
        const u=x+s*(a-.038);
        rosette(n,f,u,t+.143,.076,z+.012,cream,ink,5);
        diamond(n,f,x+s*(a+.081),t+.175,.064,.071,z+.014,pearl);
        diamond(n,f,x+s*(a+.081),t+.175,.038,.043,z+.021,blue);
      }
    }
    for(const s of [-1,1]){
      const u=x+s*(w*.5+edge*.5),top=t+.298;
      const accent=garden?gold:cream;
      diamond(n,f,u,y-.138,.098,.115,d+.117,trim);
      diamond(n,f,u,y-.122,.067,.073,d+.121,accent);
      diamond(n,f,u,y-.119,.031,.039,d+.126,ink);
      if(bank){
        diamond(n,f,u,transom,.06,.203,d+.112,cream);
        diamond(n,f,u,transom,.028,.097,d+.119,blue);
        diamond(n,f,u,y+.18,.046,.133,d+.112,cream);
      }else{
        const height=garden?transom-.12:transom;
        plane(n,f,u-.024,u+.024,y+.04,t-.04,d+.112,accent);
        rosette(n,f,u,height,.076,d+.122,rose,gold,6,1.42);
      }
      // Cut ends and two small spiral scrolls rising to a central finial.
      diamond(n,f,u,t+.138,.073,.093,z,rose);
      for(let j=0;j<2;j++){
        const v=x+s*(.18+j*.225),a=top-j*.052;
        curl(n,f,v,a,s*.132,.107,z+.006,trim,1.18);
        diamond(n,f,v,a,.047,.062,z+.011,garden?petal:ink);
      }
      diamond(n,f,x+s*.24,t+.179,.077,.032,z+.014,ink);
    }
    rosette(n,f,x,t+.32,.134,z+.013,garden?gold:trim,rose);
    if(garden){
      diamond(n,f,x,y-.193,.444,.104,z,verdigris);
      rosette(n,f,x,y-.171,.116,z+.026,petal,gold);
      rosette(n,f,x,y-.455,.192,.095,petal,gold,10,1.08);
      diamond(n,f,x,y-.456,.048,.056,.111,gold);
    }else{
      diamond(n,f,x,y-.119,.17,.055,d+.171,cream);
      diamond(n,f,x,y-.12,.106,.031,d+.18,trim);
    }
  });
}

// Alternating directions of the narrow diagonal boards. Each strip stops
// at both boundaries of its bay, including the first and last short pieces.
function chevron(c,f,bottom,top,divisions,col){
  plane(c.b,f,0,f.length,bottom,top,.014,paint(col));
  c.detail(b=>{
    const p=f.point,h=top-bottom;
    for(let k=1;k<divisions.length;k++){
      const u=divisions[k-1],w=divisions[k]-u,up=k%2===1;
      const Q=(v,t,d)=>p(u+(up?v:w-v),bottom+t+v,d);
      for(let i=0,t=-w;t<h;i++,t+=.188){
        const l=Math.max(0,-t),r=Math.min(w,h-t);
        if(r-l<.027)continue;
        const a=Math.max(0,-t-.158),z=Math.max(0,Math.min(w,h-t-.158));
        b.quad(Q(l,t,.021),Q(r,t,.021),Q(z,t+.158,.021),Q(a,t+.158,.021),tone(col,waver[(i+3*k)%9]));
        b.quad(Q(l,t,.028),Q(r,t,.028),Q(r,t+.017,.028),Q(l,t+.017,.028),tone(col,.57));
      }
    }
  });
}


function panelDoor(c,f,u,w,h,fill,edge,double=false){
  const a=u-w/2,r=u+w/2;
  const y=Math.max(...[a,u,r].map(k=>ground(c,f,k,.177)))+.074,t=y+h;
  const trim=paint(edge),wood=paint(fill);
  block(c.b,f,a-.082,r+.082,y-.2,t+.086,.014,.11,trim);
  plane(c.b,f,a,r,y,t,.125,wood);
  if(double)plane(c.b,f,u-.016,u+.016,y,t,.135,tone(fill,.48));
  c.detail(n=>{
    const dark=tone(fill,.71);
    for(let k=a+.14;k<r;k+=.14)plane(n,f,k,k+.011,y,t,.139,dark);
    for(const side of [a,r]){
      const d=side===a?1:-1;
      if(!double && d<0)continue;
      for(const s of [y+.33,t-.32])block(n,f,side+(d>0?0:-.29),side+(d>0?.29:0),s-.023,s+.023,.12,.16,iron);
    }
    const v=double?u+.118:r-.118;
    block(n,f,v-.023,v+.023,y+.86,y+1.086,.133,.21,soot);
  });
  const route=[xy(f,a-.04,.09),xy(f,r+.04,.09),xy(f,r+.04,.42),xy(f,a-.04,.42)];
  pad(c,route,'#9a9283',.047);
  return y;
}

function edgeBarrier(c,f,width=.07){
  const [a,b]=[0,f.length];
  c.collision.insert([[[a,-width],[b,-width],[b,width],[a,width]].map(([s,d])=>xy(f,s,d))]);
}

function fence(c,a,b,h,material,kind='picket'){
  const f=wallFrame(a,b,0),w=f.length,post=tone(material,.73);
  const p=(x,y,d=0)=>f.point(x,ground(c,f,x)+y,d);
  const gate=kind==='gate',solid=kind==='panel'||gate,old=kind==='grey';
  edgeBarrier(c,f);
  const n=Math.ceil(w/2.4);
  for(let i=0;i<=n;i++){
    const x=w*i/n,t=(i-1)*w/n;
    beam(c.b,p(x,-.13),p(x,h+.023),.092,.095,post);
    if(i)for(const j of [.218,.755])beam(c.b,p(t,h*j,-.039),p(x,h*j,-.039),.049,.087,post);
  }
  const count=Math.max(2,Math.round(w/(solid?.157:old?.182:.158)));
  const step=w/count,e=.5*step*(solid?.961:old?.613:.787);
  for(let j=0;j<count;j++){
    const x=step*(j+.5),height=h+(gate?0:old?.072*Math.sin(4.2*j):.026*Math.cos(1.93*j));
    const s=old?.067*Math.sin(j*.45):solid?0:.012*Math.sin(j*1.63);
    const fill=tone(material,waver[j%9]);
    const l=p(x-e,.052),r=p(x+e,.052),u=p(x+e+s,height),v=p(x-e+s,height);
    c.b.quad(l,r,u,v,fill);
    if(!solid){
      if(old)c.b.face(u,p(x+s,height+.068),v,fill);
      else c.b.quad(u,p(x+s+.024,height+.039),p(x+s-.024,height+.039),v,fill);
    }
  }
  if(gate){
    beam(c.b,p(.081,.26,.026),p(w-.075,h-.21,.026),.041,.091,post);
    beam(c.b,p(w-.16,.91,.072),p(w-.16,1.08,.072),.061,.046,iron);
    for(const y of [.22,h-.22])beam(c.b,p(0,y,.049),p(.33,y,.049),.038,.044,iron);
  }
  return f;
}

function rail(c,a,b,h,metal,wicket=false){
  const f=wallFrame(a,b,0),w=f.length,fill=paint(metal);
  const p=(x,y)=>f.point(x,ground(c,f,x)+y);
  const count=Math.max(1,Math.round(w/2.49));
  edgeBarrier(c,f);
  for(let i=0;i<=count;i++){
    const s=w*i/count,t=w*(i-1)/count,u=(s+t)/2;
    beam(c.b,p(s,-.13),p(s,h+.098),.083,.083,fill);
    if(!i)continue;
    for(const y of [.135,h])beam(c.b,p(t,y),p(s,y),.042,.046,fill);
    c.detail(n=>{
      const num=Math.max(5,Math.round((s-t)/.143));
      for(let j=1;j<num;j++){
        const x=t+j*(s-t)/num,g=ground(c,f,x);
        plane(n,f,x-.012,x+.012,g+.123,g+h,.01,fill);
      }
      for(const dx of [-.146,0,.146])curl(n,f,u+dx,ground(c,f,u+dx)+h*.542,.079,.085,.025,fill);
      for(const side of [-1,1]){
        for(let j=0;j<2;j++){
          const x=u+side*(.1+.185*j);
          curl(n,f,x,ground(c,f,x)+h+.081-.034*j,side*.105,.086,.022,gold,1.16);
        }
      }
      if(wicket){
        beam(n,p(s-.15,.9),p(s-.15,1.03),.062,.056,iron);
        for(let j=0;j<9;j++){
          const y=t=>h+.179*Math.sin(Math.PI*t);
          beam(n,p(t+(s-t)*j/9,y(j/9)),p(t+(s-t)*(j+1)/9,y((j+1)/9)),.038,.037,fill);
        }
      }
    });
  }
}

function walk(c,from,to,width,fill='#b4a999'){
  const f=wallFrame(from,to,0),w=f.length;
  pad(c,[[0,-1],[w,-1],[w,1],[0,1]].map(([s,t])=>xy(f,s,t*width/2)),fill,.039);
}
function mailbox(c,f,u,y,d){
  block(c.b,f,u-.212,u+.212,y-.25,y+.157,d,d+.136,zinc);
  block(c.b,f,u-.25,u+.25,y+.154,y+.196,d-.025,d+.19,iron);
  plane(c.b,f,u-.159,u+.159,y+.071,y+.1,d+.145,soot);
}

// Low garden plants are batched with the small details, including the
// white flowers in the narrow beds between the two gates at Гастелло 5.
function planting(c,a,b,width,h,count,flowers=false){
  const f=wallFrame(a,b,0);
  c.detail(n=>{
    const leaf=['#586e32','#637838','#486232','#3e5834','#738442'].map(paint);
    for(let i=0;i<count;i++){
      const x=f.length*(i+.37)/count,d=width*.437*Math.cos(i*12.217);
      const y=ground(c,f,x,d),height=h*(.63+.38*Math.cos(i*2.18)**2);
      const p=(v,l,z)=>f.point(x+v,y+l*height,d+z);
      for(let k=0;k<9;k++){
        const t=k*2.397+i*.342,r=width*(.13+.19*Math.cos(t+2)**2);
        const q=(u,v,a=0)=>p(Math.cos(t+a)*r*u,v,Math.sin(t+a)*r*u);
        n.quad(q(0,-.082),q(1,.326,-.52),q(1.24,.62+.293*Math.sin(t)**2),q(1,.293,.5),leaf[(k+i)%5]);
      }
      if(flowers && i%3!==2){
        const col=i%4?cream:gold;
        for(let j=0;j<3;j++){
          const dx=(j-1)*.085,top=.879-.136*Math.sin(i+j);
          n.quad(p(dx,.26,0),p(dx+.012,.26,0),p(dx+.016,top,0),p(dx,top,0),leaf[1]);
          rosette(n,f,x+dx,y+height*top,.043,d+.012,col,gold,5);
        }
      }
    }
  });
}


// Береговая 4. The 2025 pass shows a newly boarded vestibule and three
// open window frames on the street. The centre west opening remains closed.
function beregovaya(c,ring){
  const Y=Math.max(c.at(...ring[0]),c.at(...ring[1]));
  const home=split(ring,0,.673),store=split(ring,.673,1);
  const y=3.79,wood=paint('#8e7763'),eave=paint('#615142');
  const sides=walls(c,home,Y,.37,y-.08,'#4d4137','#696055');
  const [front,,rear,west]=sides;
  for(let i=0;i<4;i++){
    const f=sides[i],w=f.length,step=.255;
    cornice(c,f,y,eave);
    c.detail(n=>{
      // Cylindrical logs with light end grain at the crossed corners and
      // the projecting heads of the partition between the first two lights.
      const end=(x,t,d)=>{
        const p=(k,r)=>f.point(x+r*Math.cos(k*Math.PI/5),t+r*Math.sin(k*Math.PI/5),d);
        for(let j=0;j<10;j++){
          n.face(f.point(x,t,d+.003),p(j,.117),p(j+1,.117),j%3?linen:paint('#c1ae91'));
        }
        diamond(n,f,x,t,.018,.032,d+.009,tone(wood,.8));
      };
      for(let j=0;j<13;j++){
        const t=.43+step*j+(i%2)*.122;
        const fill=tone(wood,waver[(i*4+3*j)%9]);
        pipe(n,[f.point(-.19,t),f.point(w+.19,t)],.133,fill,10);
        for(const x of [0,w])end(x,t+(i%2?-.122:.122),.195);
        if(i===0 || i===2){
          const u=i===0?w*.656:w*.344;
          pipe(n,[f.point(u,t+.12,-.14),f.point(u,t+.12,.212)],.124,fill,9);
          end(u,t+.12,.216);
        }
      }
    });
  }
  for(const [f,xs]of [[front,[.203,.427,.786]],[west,[.235,.471,.738]],[rear,[.143,.506,.791]]]){
    xs.forEach((s,j)=>sash(c,f,f.length*s,1.34,.81,1.446,'bank',f===front?4-j:j,f===west&&j===1));
  }
  roof(c,home,Y,y,2.626,'#776e61',eave,.434,.434,.49);
  block(c.b,front,3.03,3.564,5.03,6.437,-4.98,-4.55,paint('#8b503a'));
  block(c.b,front,2.982,3.616,6.381,6.49,-5.032,-4.501,soot);
  if(c.signs)plaque(c,front,front.length-.28,2.179,.233,'4',.231,.216);
  c.detail(n=>{
    for(const a of [.51,.98]){
      const y=s=>a+.39*s;
      beam(n,west.point(1.034,y(0),.259),west.point(5.48,y(1),.259),.056,.066,pine);
    }
    for(let i=0;i<=9;i++){
      const s=i/9,u=1.034+4.446*s;
      beam(n,west.point(u,.48+.39*s,.26),west.point(u,1.01+.39*s,.26),.049,.065,ash);
    }
    for(let i=0;i<5;i++){
      const u=1.13-i*.153;
      beam(n,west.point(u-.25,ground(c,west,u,.59),.59),west.point(u,1.84+.4*Math.cos(2.23*i),.21),.069,.149,tone(wood,.74+.1*i));
    }
  });
  const face=leanTo(c,store,Y,[3.495,2.324,2.324,3.495],'#a9794d','#756653',0)[0];
  const W=face.length,h=u=>3.495-1.171*u/W;
  plane(c.b,face,0,W,minY(c,store,Y),2.236,.012,paint('#bf8753'));
  for(let i=0;i<4;i++){
    const a=W*i/4,r=a+W/4,top=h(r)-.054;
    block(c.b,face,a,a+.086,2.123,h(a),-.035,.09,pine);
    plane(c.b,face,a,r,2.187,top,.029,paint(i%2?'#bf8753':'#c08e58'));
    c.detail(n=>{
      for(let t=.034;t<top;t+=.162)plane(n,face,a,r,t,t+.013,.041,tone('#996437',.78));
    });
  }
  panelDoor(c,face,2.055,1.015,2.07,'#b57946','#a76c3d');
  const [left,right]=bankEdge,at=s=>mix(left,right,s);
  // Near the bend the old straight fence cuts the asphalt by 17 cm.
  // Join the side run a little beyond its tip, back on the verge.
  fence(c,mix([966.5,636.8],[974.1,662.4],.025),at(.154),1.44,'#664a40');
  fence(c,at(.154),at(.755),1.44,'#664a40');
  fence(c,at(.755),at(.789),1.444,'#674a3a','gate');
  fence(c,at(.789),at(.859),1.44,'#644939');
  fence(c,at(.859),right,1.655,'#9c8d77','panel');
  walk(c,at(.772),xy(face,2.055,.14),.96);
  planting(c,[978,636],[983.95,635.27],1.205,1.03,16);
  // Small light-door shed west of the log house, visible from the cross lane.
  const shed=[[977.2,644.3],[976.81,641.37],[982.19,640.59],[982.56,643.53]];
  const sy=Math.max(c.at(...shed[0]),c.at(...shed[1]));
  const g=walls(c,shed,sy,.11,2.114,'#948168','#726556')[0];
  c.collision.insert([shed]);
  panelDoor(c,g,1.445,2.356,1.93,'#b4b1a4','#725744',true);
  const a=g.point(-.25,2.11,.27),b=g.point(g.length+.25,2.11,.27);
  const apex=g.point(g.length/2,2.735,.27);
  const shift=p=>[p[0]-g.nx*5.89,p[1],p[2]-g.nz*5.89];
  c.b.face(a,b,apex,wood);c.b.face(shift(a),shift(b),shift(apex),wood);
  for(const p of [a,b]){
    sheet(c,p,shift(p),shift(apex),apex,'#a4a094');
    beam(c.b,p,apex,.087,.123,ash);
  }
}


// Painted facade as in May 2019. The side view in 2025 shows green garage doors
// and simpler ochre trim in place of the coloured rosettes.
function paintedHouse(c,ring){
  const q=rotate(ring,3),house=split(q,0,.568),entry=split(q,.568,.824),store=split(q,.824,1);
  const Y=Math.max(c.at(...q[0]),c.at(...q[1])),top=3.764;
  const saffron=paint('#cc9d44'),wood=paint('#7bb58d'),red=paint('#914c37'),edge=paint('#427557');
  const faces=walls(c,house,Y,.419,top-.072,wood,red);
  const [front,,rear,west]=faces;
  for(const [f,columns,lights]of [
    [front,[.071,.38,.681],[.221,.45,.835]],
    [west,[.066,.935],[.212,.788]],
    [rear,[.063,.905],[.224,.508,.803]]
  ]){
    const w=f.length;
    boards(c,f,.412,top-.12,f===west?'#52a672':wood,true);
    cornice(c,f,top,edge);
    block(c.b,f,-.017,w+.017,.397,.465,.013,.112,red);
    for(const j of columns){
      const s=j*w,r=j===.38?.118:.179;
      block(c.b,f,s-r,s+r,.424,top-.23,.019,.123,tone(saffron,.96));
      plane(c.b,f,s-r+.046,s+r-.046,.449,top-.299,.128,wood);
      c.detail(n=>{
        for(const t of [.615,2.16,3.258]){
          diamond(n,f,s,t,r*.693,t===2.16?.182:.091,.146,saffron);
          diamond(n,f,s,t,r*.378,t===2.16?.115:.06,.162,petal);
        }
        for(const sign of [-1,1])for(let i=0;i<3;i++)diamond(n,f,s+sign*r*.57,2.738+i*.127,.019,.036,.157,petal);
      });
    }
    lights.forEach((t,i)=>sash(c,f,w*t,1.496,.851,1.36,'mint',i+1));
  }
  for(const u of [1.58,4.643]){
    block(c.b,front,u-.2,u+.2,.468,.694,.031,.065,tone(saffron,.79));
    c.detail(n=>{
      for(let j=-2;j<=2;j++)plane(n,front,u+j*.068-.013,u+j*.068+.013,.507,.656,.076,iron);
    });
  }
  roof(c,house,Y,top,2.192,'#998d7d',edge,.314,0,.377,true);

  const hall=leanTo(c,entry,Y,[3.19,2.314,2.314,3.19],wood,'#767663')[0];
  const door=.667,garage=2.582;
  panelDoor(c,hall,door,.868,2.07,red,saffron);
  plane(c.b,hall,door-.474,door+.474,2.118,2.533,.151,saffron);
  plane(c.b,hall,door-.387,door+.387,2.178,2.447,.167,soot);
  const y=panelDoor(c,hall,garage,2.325,2.086,red,saffron,true);
  if(c.signs)plaque(c,front,front.length-.46,2.789,.119,'ул. Гастелло',.628,.139);
  c.detail(n=>{
    diamond(n,hall,garage,y+1.298,.966,.43,.157,saffron);
    diamond(n,hall,garage,y+1.298,.881,.378,.167,wood);
    rosette(n,hall,garage,y+1.298,.227,.174,petal,gold,8);
    for(const sign of [-1,1])for(let j=0;j<3;j++){
      diamond(n,hall,garage+sign*(.347+j*.149),y+1.298,.05,.068,.185,gold);
    }
    plane(n,hall,garage-.013,garage+.013,y+.841,y+1.76,.19,tone(red,.69));
  });
  const side=walls(c,store,Y,.17,2.16,red,'#6d5043')[0],s=side.length;
  boards(c,side,.17,2.19,red,true);
  light(c,side,s*.642,1.02,.446,.438,1,2,'#8db5af',.041);
  const tip=side.point(s*.49,3.665,.256),back=p=>[p[0]-side.nx*9.13,p[1],p[2]-side.nz*9.13];
  const a=side.point(-.16,2.159,.256),b=side.point(s+.184,2.159,.256);
  c.b.face(a,b,tip,wood);c.b.face(back(a),back(b),back(tip),red);
  for(const [i,pt]of [a,b].entries()){
    sheet(c,pt,back(pt),back(tip),tip,i?'#9b9185':'#81655a');
    beam(c.b,pt,tip,.12,.167,paint('#99bbbe'));
  }

  // The low glazed lean-to follows the west wall, behind the two-colour wicket.
  const glasshouse=[xy(west,.39,.536),xy(west,.39,2.81),xy(west,6.355,2.81),xy(west,6.355,.536)];
  const frame=leanTo(c,glasshouse,Y,[1.619,1.335,1.335,1.619],'#596547','#98a698');
  c.collision.insert([glasshouse]);
  for(const f of frame.slice(0,3)){
    const w=f.length,num=Math.ceil(w/.77);
    for(let i=0;i<num;i++)light(c,f,w*(i+.5)/num,.249,w/num-.116,.875,1,i+1,'#9dafa2',.038,true);
  }
  const gate=wallFrame(xy(west,west.length,.085),xy(west,west.length,2.966),Y);
  edgeBarrier(c,gate);
  for(const j of [.267,1.071])block(c.b,gate,0,gate.length,j,j+.088,-.027,.042,azure);
  block(c.b,gate,0,.924,.185,1.164,-.031,.082,paint('#74a5a3'));
  diamond(c.b,gate,.46,.687,.374,.454,.086,linen);
  for(let u=1;u<gate.length;u+=.14)diamond(c.b,gate,u,.698,.062,.595,.048,u%2<1.5?azure:mint);

  const [l,r]=gardenEdge,g=t=>mix(l,r,t);
  const left=.751,right=.817,wicket=g((left+right)*.5);
  const rods=paint('#53896d');
  rail(c,l,g(left),1.343,rods);
  rail(c,g(left),g(right),1.328,rods,true);
  fence(c,g(right),r,1.427,'#8a604e','gate');
  rail(c,g(left),xy(hall,.086,.4),1.18,rods);
  walk(c,wicket,xy(hall,door,.154),1.035);
  walk(c,g(.909),xy(hall,garage,.172),2.176,'#ae9b83');
  walk(c,wicket,[-178.209,1093.559],.988);
  for(let j=0;j<3;j++){
    const d=1.59+j*1.79;
    planting(c,xy(front,.293,d),xy(front,7.679,d),1.49,.428+j*.074,23,true);
  }
  planting(c,g(.124),g(.362),.62,.559,12,true);
  // Two pale garden figures share a short plinth opposite the middle window.
  const [x,z]=xy(front,4.372,2.458),base=c.at(x,z)-Y;
  block(c.b,front,3.86,4.867,base-.088,base+.146,2.15,2.656,ash);
  c.detail(n=>{
    const statue=paint('#9ea19b'),p=(u,h,d)=>front.point(u,base+h,d);
    for(const [a,scale] of [[4.136,.943],[4.592,.725]]){
      pipe(n,[p(a,.129,2.39),p(a+.044,.727*scale,2.38)],.181,statue,7,true);
      pipe(n,[p(a+.044,.644*scale,2.38),p(a-.042,1.116*scale,2.396)],.112,statue,7,true);
      pipe(n,[p(a-.024,1.07*scale,2.394),p(a-.138,1.021*scale,2.51)],.139,linen,7,true);
      for(const sign of [-1,1])beam(n,p(a+sign*.094,.211,2.534),p(a+sign*.083,.677*scale,2.455),.075,.081,statue);
    }
  });
}


// Гастелло 5, July 2013. A change of both sash type and trim exactly at
// the middle pilaster. The chevrons stop at the band of nested lozenges.
function diamondWall(c,f,kind){
  const w=f.length,front=kind==='front',west=kind==='west';
  const gray=paint('#514a48'),dark=paint('#3b3736'),silver=paint('#807878');
  const mid=front?w*.482:null;
  boards(c,f,.713,2.663,gray,true);
  const sections=Array.from({length:11},(_,j)=>j*w/10);
  chevron(c,f,3.298,5.713,sections,'#514b4a');
  const pilasters=front?[.265,mid,w-.265]:[.265,w-.265];
  plane(c.b,f,0,w,2.637,3.32,.045,dark);
  for(const y of [2.572,3.304,5.605])block(c.b,f,-.08,w+.082,y,y+.077,.047,.138,tone(gray,.79));
  for(const u of pilasters){
    block(c.b,f,u-.217,u+.217,.421,5.767,.019,.151,tone(gray,.81));
    for(const y of [2.477,3.276,5.514])block(c.b,f,u-.261,u+.261,y,y+.133,.065,.192,gray);
  }
  c.detail(n=>{
    for(const u of pilasters)for(const k of [-2,-1,0,1,2]){
      const a=u+k*.074;
      for(const [x,y]of [[.551,2.438],[3.436,5.478]]){
        plane(n,f,a-.017,a+.017,x,y,.159,k%2?silver:dark);
        plane(n,f,a+.014,a+.023,x,y,.167,tone(dark,.52));
      }
    }
    for(let i=1;i<pilasters.length;i++){
      const left=pilasters[i-1]+.202,right=pilasters[i]-.202,w0=right-left;
      const count=front?5:Math.round(w0/.857),span=w0/count;
      for(let j=0;j<count;j++){
        const s=left+(j+.5)*span,y=2.982;
        const palette=[silver,dark,gray,tone(dark,.69),j%2?silver:gray,soot];
        for(let k=0;k<6;k++){
          const r=1-k*.159;
          diamond(n,f,s,y,.508*r*span,.326*r,.061+.009*k,palette[k]);
        }
        for(const sign of [-1,1]){
          const dx=span*.505;
          n.face(f.point(s,y+sign*.31,.119),f.point(s-dx,y,.119),f.point(s,y+sign*.253,.119),tone(gray,1.29));
          for(const side of [-1,1]){
            const p=(x,t)=>f.point(s+side*dx*x,y+sign*t,.073);
            n.quad(p(.108,.324),p(.989,.043),p(.989,.164),p(.466,.324),tone(gray,.95));
            n.face(p(.556,.324),p(.989,.324),p(.989,.196),tone(gray,1.31));
          }
        }
      }
    }
  });
  for(const [i,t]of (front?[.166,.368,.596,.795]:[.181,.393,.598,.819]).entries()){
    const modern=front?i>=2:!west;
    const x=w*t;
    for(const [j,y]of [.99,3.59].entries()){
      sash(c,f,x,y,modern?.876:.851,j?1.469:1.336,modern?'white':'blue',i+2*j+(front?2:0));
    }
  }
  cornice(c,f,6.016,'#473e34');
}

function metalGate(c,front){
  const x=front.length,b=xy(front,x,.021),d=xy(front,x+1.267,.021),e=xy(front,x+4.719,.021);
  const red=paint('#914636'),roof=paint('#935447');
  fence(c,b,d,2.016,red,'gate');
  fence(c,d,e,2.016,red,'panel');
  fence(c,e,sideGateEnd,1.969,red,'panel');
  const f=wallFrame(b,e,0),p=(u,h,v)=>f.point(u,ground(c,f,u)+h,v);
  for(const u of [0,1.267,f.length])beam(c.b,p(u,-.08,0),p(u,2.967,0),.103,.096,red);
  // The canopy has a rolled front lip and a daylight slot above the boards.
  const curve=(u,t)=>p(u,2.738+.238*Math.cos(t),.592*Math.sin(t));
  for(let j=0;j<10;j++){
    const a=Math.PI*(j/10-.5),r=a+Math.PI/10;
    c.b.quad(curve(-.116,a),curve(f.length+.115,a),curve(f.length+.115,r),curve(-.116,r),j%2?roof:tone(roof,.92));
  }
  c.detail(n=>{
    for(let u=.16;u<f.length;u+=.897)for(let j=0;j<10;j++){
      const a=Math.PI*(j/10-.5),r=a+Math.PI/10;
      n.quad(curve(u,a),curve(u+.031,a),curve(u+.031,r),curve(u,r),iron);
    }
  });
  walk(c,xy(f,.63,0),xy(f,.63,3.094),.898,'#817463');
  // Low rust-coloured steel shed immediately beyond the return of the gate.
  const shed=[e,xy(front,x+9.545,.021),xy(front,x+9.545,-2.662),xy(front,x+4.719,-2.662)];
  const Y=Math.max(...shed.map(v=>c.at(...v)));
  const faces=walls(c,shed,Y,.066,1.923,'#894938','#614538');
  c.collision.insert([shed]);
  panelDoor(c,faces[0],2.54,3.63,1.76,'#906043','#704736',true);
  const roofAt=faces[0].point,w=faces[0].length;
  for(const z of [.166,-2.773]){
    const left=roofAt(-.138,1.942,z),right=roofAt(w+.138,1.942,z);
    const l=roofAt(-.138,2.396,-1.323),r=roofAt(w+.138,2.396,-1.323);
    sheet(c,left,right,r,l,'#965947');
    beam(c.b,left,right,.081,.112,iron);
  }
  for(const s of [0,w])c.b.face(roofAt(s,1.9,0),roofAt(s,1.9,-2.67),roofAt(s,2.396,-1.323),red);
}

function wireGate(c,front){
  // The leaf on the west is open towards the narrow side path.
  const a=xy(front,0,0),b=xy(front,-1.346,.02),end=mix([683.5,694.4],[684.9,699.6],.564);
  const fill=paint('#389a99');
  for(const [l,r]of [[b,end],[a,xy(front,-.147,-1.197)]]){
    const f=wallFrame(l,r,0),w=f.length,h=1.684;
    const p=(u,y)=>f.point(u,ground(c,f,u)+y);
    edgeBarrier(c,f,.042);
    for(const u of [0,w])beam(c.b,p(u,-.073),p(u,h),.064,.063,fill);
    for(const y of [.086,h])beam(c.b,p(0,y),p(w,y),.055,.046,fill);
    c.detail(n=>{
      for(let u=-h;u<w;u+=.149){
        const l=Math.max(0,u),r=Math.min(w,u+h-.118);
        if(r-l<.012)continue;
        for(const dir of [1,-1]){
          const q=(s,y)=>p(s,(dir===1?.104:h-.031)+dir*(s-u)+y);
          n.quad(q(l,0),q(r,0),q(r,.012),q(l,.012),zinc);
        }
      }
    });
  }
  walk(c,xy(front,-.841,1.967),xy(front,-.841,-11.427),.677,'#8c867b');
}

function gastello(c,ring){
  const q=rotate(ring,3),Y=Math.max(c.at(...q[0]),c.at(...q[1]));
  const house=across(q,0,.734),extension=across(q,.734,1);
  const sides=walls(c,house,Y,.609,5.938,'#514746','#8a8374');
  const [front,east,,west]=sides;
  for(const [f,kind]of [[front,'front'],[east,'east'],[west,'west']]){
    boards(c,f,minY(c,house,Y),.713,'#8b8376',false,.016,.223);
    diamondWall(c,f,kind);
  }
  const P=roof(c,rotate(house,1),Y,6.016,2.194,'#9ea6a7','#867867',.346,.346,.68);
  const vent=P(.51,.273,6.614);
  pipe(c.b,[vent,raise(vent,1.892)],.094,iron,10,true);
  pipe(c.b,[raise(vent,1.874),raise(vent,1.965)],.133,soot,10,true);
  for(const f of [east,west]){
    const p=f.point;
    beam(c.b,p(-.497,5.751,.591),p(f.length+.499,5.751,.591),.121,.11,zinc);
    c.detail(n=>{
      for(let u=.228;u<f.length;u+=1.183){
        beam(n,p(u,5.69,.071),p(u,5.756,.574),.038,.061,iron);
      }
    });
  }
  if(c.signs){
    plaque(c,front,front.length*.482,3.167,.237,'ул. Гастелло 5',1.461,.261,'#344569');
    plaque(c,front,front.length-.26,2.229,.211,'1',.186,.221,'#efebe0','#343434');
  }
  for(const u of [.277,front.length-.277])mailbox(c,front,u,1.126,.173);
  const out=leanTo(c,extension,Y,[5.677,5.677,5.065,5.065],'#6f6156','#81766b',0);
  for(const i of [1,3]){
    const f=out[i],u=i===1?1.253:f.length-1.253;
    const base=panelDoor(c,f,u,.994,2.006,'#624132','#544637');
    if(i===1)sash(c,f,u,3.609,.714,1.093,'blue',3);
    block(c.b,f,u-.816,u+.816,base+2.146,base+2.242,-.014,.994,iron);
    for(const s of [-1,1])beam(c.b,f.point(u+s*.671,base+1.74,.072),f.point(u+s*.671,base+2.147,.864),.075,.064,ash);
  }
  for(const u of [2.021,6.77])light(c,out[2],u,3.448,.823,1.031,2,4,'#8d8f89',.035,true);
  wireGate(c,front);
  metalGate(c,front);
  planting(c,xy(front,.177,.82),xy(front,front.length-.215,.871),1.55,.906,39,true);
}


// Кирова 2А. A group of three windows and a fourth beyond the decorated
// pilaster. The narrow entrance beside the brick garages is kept walkable.
function blueWall(c,f,xs,stiles){
  const w=f.length,deck=paint('#4595c9'),emerald=paint('#287b48');
  boards(c,f,.298,1.668,deck,false,.024,.177);
  chevron(c,f,1.672,3.902,Array.from({length:xs.length*2+1},(_,i)=>w*i/(xs.length*2)),emerald);
  block(c.b,f,-.056,w+.056,1.615,1.717,-.014,.088,paint('#265e85'));
  cornice(c,f,4.057,'#285f3a');
  xs.forEach((x,i)=>sash(c,f,x*w,1.904,.826,1.332,'kirov',i+1));
  for(const u of stiles.map(t=>t*w)){
    block(c.b,f,u-.231,u+.231,.288,3.793,.012,.124,azure);
    plane(c.b,f,u-.181,u+.181,.376,3.722,.136,paint('#295b74'));
    c.detail(n=>{
      for(const [j,h]of [.68,1.308,1.942,2.597,3.274].entries()){
        const ornament=j%2?paint('#88d1cb'):paint('#60afcb');
        diamond(n,f,u,h,.174,.302,.144,ornament);
        diamond(n,f,u,h,.132,.242,.151,tone(blue,.77));
        rosette(n,f,u,h,.137,.16,ornament,linen,8,1.4);
        for(const sign of [-1,1])diamond(n,f,u+sign*.115,h+.226,.041,.076,.159,ornament);
      }
    });
  }
}

function shrub(c,x,z,h,r,fill){
  const Y=c.at(x,z);
  const n=11,p=(i,j)=>{
    const t=2*Math.PI*i/n+.34*j,s=[.45,.91,1,.812,.542,.113][j]*r*waver[(i+4*j)%9];
    return [x+s*Math.cos(t),Y+h*(.18*j+.04+.026*Math.sin(i*3+j)),z+s*Math.sin(t)];
  };
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,col=tone(fill,waver[(i+j)%9]*(.68+.11*j));
    c.b.quad(p(i,j),p(k,j),p(k,j+1),p(i,j+1),col);
    if(j===4)c.b.face(p(i,j+1),p(k,j+1),[x,Y+h,z],col);
  }
  c.detail(b=>{
    for(let j=0;j<5;j++)for(let i=0;i<n;i++){
      const a=p(i,j),q=p(i,j+1),z0=mix(p(i,j+1),p((i+1)%n,j+1),.57);
      const peak=[x+1.22*(q[0]-x),q[1]-.045*h,z+1.22*(q[2]-z)];
      b.face(a,peak,z0,tone(fill,waver[(i*3+j)%9]*1.17));
      b.face(q,peak,z0,tone(fill,.68));
    }
  });
}

function rowboat(c){
  const f=wallFrame([945.76,789.21],[949.978,789.545],0);
  const Y=Math.max(...[.843,3.231].flatMap(u=>[-.64,.64].map(v=>ground(c,f,u,v))));
  const p=(x,h,d)=>f.point(x,Y+h,d),steel=paint('#c1c2ba'),rim=paint('#807d74');
  for(const u of [.843,3.231]){
    for(const d of [-.62,.62])block(c.b,f,u-.126,u+.126,ground(c,f,u,d)-.061,Y+.138,d-.156,d+.156,pine);
    pipe(c.b,[p(u,.202,-.954),p(u,.202,.954)],.107,ash,9,true);
  }
  const ribs=[[0,.535,.758],[.75,.687,.796],[1.75,.738,.824],[2.61,.723,.835],[3.34,.553,.823],[3.96,.312,.792],[4.215,.008,.714]];
  const at=(i,s,j)=>{
    const [x,r,h]=ribs[i];
    return p(x-(i===6?.188:0)*j/3,[.295,.36,h-.088,h][j],s*r*[1,.967,.754,.457][j]);
  };
  for(let i=1;i<ribs.length;i++){
    for(const s of [-1,1])for(let j=0;j<3;j++){
      c.b.quad(at(i-1,s,j),at(i,s,j),at(i,s,j+1),at(i-1,s,j+1),j?steel:rim);
    }
    c.b.quad(at(i-1,-1,3),at(i,-1,3),at(i,1,3),at(i-1,1,3),steel);
    beam(c.b,mix(at(i-1,-1,3),at(i-1,1,3),.5),mix(at(i,-1,3),at(i,1,3),.5),.054,.041,rim);
  }
  for(const i of [0,6])for(let j=0;j<3;j++)c.b.quad(at(i,-1,j),at(i,1,j),at(i,1,j+1),at(i,-1,j+1),steel);
  c.collision.insert([ribs.map(([x,r])=>xy(f,x,r)).concat(ribs.map(([x,r])=>xy(f,x,-r)).reverse())]);
}

function kirova(c,ring){
  const Y=Math.max(c.at(...ring[0]),c.at(...ring[1]));
  const rear=mix(ring[7],ring[6],.431),shed=[rear,ring[3],ring[4],ring[6]];
  const q=[mix(ring[0],ring[1],.135),ring[1],ring[2],mix(rear,ring[2],.135)];
  c.collision.insert([q]);c.collision.insert([[rear,...ring.slice(2,7)]]);
  const [f,west,,east]=walls(c,q,Y,.347,4.009,'#336950','#765242');
  blueWall(c,f,[.139,.386,.582,.773],[.024,.266,.971]);
  blueWall(c,west,[.178,.481,.781],[.028,.972]);
  blueWall(c,east,[.271,.557,.814],[.031,.973]);
  const R=roof(c,q,Y,4.057,2.417,'#9e9588','#3a5238',.391,.391,.547);
  const stack=R(.246,.683,5.274);
  pipe(c.b,[stack,raise(stack,1.153)],.083,zinc,8,true);
  const out=leanTo(c,shed,Y,[2.986,2.986,2.536,2.536],'#69503f','#726052');
  const g=out[0];
  panelDoor(c,g,.791,1.058,2.02,'#4b6f52','#53765f');
  boards(c,g,2.05,2.976,'#385a45',true,.048);
  for(const i of [1,2,3])boards(c,out[i],.137,2.405,'#77614c');
  c.detail(n=>{
    for(let y=.33;y<1.99;y+=.201)plane(n,g,g.length-4.599,g.length,y,y+.028,.043,tone(pine,.54));
    // Clothesline along the timber service wing.
    const a=g.length-4.141,b=g.length-.334;
    for(const x of [a,b])beam(n,g.point(x,ground(c,g,x,1.085),1.085),g.point(x,1.743,1.085),.078,.062,pine);
    beam(n,g.point(a,1.639,1.085),g.point(b,1.639,1.085),.017,.018,ash);
    for(const [i,col]of [cream,paint('#8d789c'),linen,cream].entries()){
      const u=a+.317+i*.728;
      plane(n,g,u,u+.577,1.022+.172*Math.sin(i),1.645,1.094,col);
    }
    // Dish and short bracket on the west corner.
    const u=.419,at=west.point;
    beam(n,at(u,2.85,.071),at(u,3.176,.638),.068,.062,iron);
    const p=i=>at(u+.384*Math.cos(i*Math.PI/8),3.225+.385*Math.sin(i*Math.PI/8),.676-.095*Math.sin(i*Math.PI/8));
    for(let i=0;i<16;i++)n.face(p(i),p(i+1),at(u,3.225,.592),linen);
    beam(n,p(12),at(u,3.161,.985),.032,.036,iron);
    const x=.846;
    for(const v of [x-.215,x+.217])beam(n,at(v+.66,.019,.99),at(v,3.169,.177),.051,.061,pine);
    for(let i=0;i<8;i++){
      const t=i/8,u=x+.66*(1-t),y=.019+3.15*t,d=.99-.813*t;
      beam(n,at(u-.216,y,d),at(u+.216,y,d),.048,.052,pine);
    }
  });
  const [left,right]=kirovEdge,from=mix(left,right,.946),to=mix(left,right,.987);
  fence(c,left,from,1.117,'#827666','grey');
  const wicket=fence(c,from,to,1.059,'#887c6f','grey');
  const y=ground(c,wicket,wicket.length-.1);
  block(c.b,wicket,wicket.length-.22,wicket.length-.026,y+.87,y+.932,-.056,.054,iron);
  const post=fence(c,to,right,1.307,'#466652','panel');
  mailbox(c,post,.213,ground(c,post,.213)+1.134,.073);
  walk(c,mix(from,to,.5),xy(g,.791,.248),.908);
  walk(c,mix(from,to,.5),[951.179,792.042],1.246,'#a59683');
  planting(c,[933.34,785.752],[948.536,786.78],1.153,.69,42,true);
  shrub(c,941.899,784.953,3.703,.671,'#406037');
  shrub(c,949.418,786.676,2.519,.871,'#5a763b');
  rowboat(c);
  const x=943.863,z=788.238,h=c.at(x,z),p=(u,y,d)=>[x+u,h+y,z+d];
  pipe(c.b,[p(0,-.12,0),p(.04,7.971,.054)],.119,paint('#8a745a'),9,true);
  c.collision.insert([[[x-.142,z-.142],[x+.142,z-.142],[x+.142,z+.142],[x-.142,z+.142]]]);
  c.detail(n=>{
    beam(n,p(.04,6.171,0),p(-.63,6.978,.392),.081,.082,zinc);
    beam(n,p(-.562,6.94,.339),p(-.948,7.048,.622),.23,.118,iron);
    beam(n,p(-.562,6.888,.339),p(-.948,6.996,.622),.205,.061,linen);
    for(let j=0;j<3;j++){
      const H=7.322+.27*j;
      beam(n,p(0,H,0),p(.163,H,.209),.085,.084,iron);
      const a=p(.163,H,.209),b=f.point(1.253+.119*j,3.756,.396),mid=raise(mix(a,b,.5),-.212);
      beam(n,a,mid,.014,.017,soot);beam(n,mid,b,.014,.017,soot);
    }
  });
}

