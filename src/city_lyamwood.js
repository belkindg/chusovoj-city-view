// Лямино. Границы домов сняты с контуров. Отсчёт вдоль фасада слева
// направо при взгляде с улицы, z растёт в глубь двора. Размеры в метрах.
// Источники и границы реконструкции в .build/dec19-city/lyamwood/views.json.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { diamond } from './old_windows.js';
import { paint, tone, mix, xz, pad, solid, levels, plaque, entry as putDoor, drain, steps, trim, metal, shadow } from './newtown_forms.js';

const homes={
  '428760694':kirpichnaya,
  '429821858':pionerskaya,
  '428461399':sadovaya,
  '428743421':gagarina,
  '428602734':novoselov
};
export const cityLyamwoodIds=new Set(Object.keys(homes));
// Веранду на углу Гагарина оставляем проходимой до двери.
export const cityLyamwoodOpen=new Set(['428743421']);
export function cityLyamwoodModel(c,key,ring){homes[key](c,ring);}

const kirGate=[-4162.4,1262.7],kirTurn=[-4165.2,1262.9],kirEnd=[-4178.7,1272.9];
const pioStart=[-4917.8,898.2],pioEnd=[-4939.1,919.4];
const sadStart=[-4169.9,1723.5],sadEnd=[-4177.2,1743.1];
const gaStart=[-4302.112,1345.326],gaCorner=[-4268.9,1366.9],gaEnd=[-4254.28,1349.118];
const novStart=[-4012.9,1104.4],novCorner=[-4026.2,1118.7],novEnd=[-4005.838,1136.557];

// Разрезы по конкретным звеньям исходных ломаных. Координаты концов
// общие с новыми секциями, вся остальная часть ограды остаётся у соседей.
export function cityLyamwoodPrepare(data){
  const cuts=[
    [kirGate,kirEnd,null,null],
    [pioEnd,pioStart,null,pioStart],
    [sadEnd,sadStart,sadEnd,sadStart],
    [[-4225.9,1314.6],[-4341.1,1320],gaEnd,gaStart],
    [novStart,[-3975.8,1162.9],null,novEnd]
  ];
  data.fences=data.fences.flatMap(item=>{
    const [kind,h,shade,p]=item;
    const find=a=>p.findIndex((v,i)=>i%2===0&&v===a[0]&&p[i+1]===a[1]);
    for(const [from,to,left,right] of cuts){
      const i=find(from);
      if(i<0)continue;
      const j=find(to);
      if(j<=i)continue;
      const parts=[];
      if(left)parts.push([...p.slice(0,left===from?i:i+2),...left]);
      if(right)parts.push([...right,...p.slice(right===to?j+2:j)]);
      return parts.filter(a=>a.length>=4).map(a=>[kind,h,shade,a]);
    }
    return [item];
  });
}

export function cityLyamwoodKeepTree(x,z){
  return !(x===-4922.4&&z===904.8);
}

const white=paint('#f2f1e6'),iron=paint('#37363a'),sun=paint('#d4a447');
function reverse(f){
  return {...f,point:(x,y,d=0)=>f.point(f.length-x,y,d)};
}
// Регистратор ступеней в world.js восстанавливает нормаль из двух
// точек. Возвращаем ему исходное направление ребра контура.
const entry=(c,f,u,...args)=>putDoor(c,reverse(f),f.length-u,...args);
const face=(a,b,Y)=>reverse(wallFrame(b,a,Y));
const area=(f,a,b,l,r)=>[[a,l],[b,l],[b,r],[a,r]].map(([x,z])=>xz(f.point(x,0,z)));
const cover=(b,f,l,r,y,t,d,color)=>plane(b,f,l,r,y,t,d,paint(color));
const rod=(b,a,z,w,h,col)=>beam(b,a,z,w,h,paint(col));
function site(c,r,i){
  const Y=levels(c.at,r).base,f=face(r[(i+1)%r.length],r[i],Y);
  const q=(x,z)=>xz(f.point(x,0,-z));
  const rect=(l,r,a,h)=>area(f,l,r,-a,-h);
  const surface=(l,r,a,h,col,lift=.061)=>pad(c,rect(l,r,a,h),col,lift);
  const walls=(ring,h,col,cap=.28,base='#837a6b',mat='b',obstacle=false)=>{
    if(obstacle)c.collision.insert([ring]);
    return solid(c,ring,Y,h,col,mat,cap,base).map(reverse);
  };
  const box=(l,r,a,t,...args)=>walls(rect(r,l,a,t),...args);
  const wall=(l,r,z)=>face(q(l,z),q(r,z),Y);
  return {Y,f,q,rect,surface,walls,box,wall};
}

// Узкие резные тяги и завитки, видимые вблизи. Рисуем полосой,
// не создавая отдельную объёмную деталь на каждый поворот.
function stroke(b,f,points,d,w,col){
  const p=f.point;
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    const a=u-x,h=v-y,s=.5*w/Math.hypot(a,h),dx=h*s,dy=-a*s;
    b.quad(p(x-dx,y-dy,d),p(x+dx,y+dy,d),p(u+dx,v+dy,d),p(u-dx,v-dy,d),paint(col));
  }
}
function oval(b,f,x,y,d,w,h,col,thick=.02,n=10){
  const pts=[];
  for(let j=0;j<=n;j++)pts.push([x+w*.5*Math.cos(j*2*Math.PI/n),y+h*.5*Math.sin(j*2*Math.PI/n)]);
  stroke(b,f,pts,d,thick,col);
}
function rose(b,f,x,y,d,r,col){
  oval(b,f,x,y,d,r*1.8,r*1.8,col,.015,16);
  oval(b,f,x,y,d,r*.87,r*.87,col,.02,12);
  for(let i=0;i<12;i++){
    const p=(a,s)=>f.point(x+Math.cos(a)*s*r,y+Math.sin(a)*s*r,d+.002);
    const a=i*Math.PI/6;
    b.quad(p(a,.36),p(a-.165,.71),p(a,1.18),p(a+.165,.71),paint(col));
  }
}
function panels(c,f,col,bottom,top,l=0,r=f.length,span=.162){
  const n=Math.round((r-l)/span),shades=[.9,.98,1.06,.94,1.02].map(v=>tone(col,v));
  c.detail(b=>{
    for(let i=0;i<n;i++){
      const a=l+i*(r-l)/n,u=l+(i+1)*(r-l)/n;
      cover(b,f,a,u,bottom,top,.007,shades[(i*7+Math.floor(i/5))%5]);
      cover(b,f,a,a+.011,bottom,top,.014,tone(col,.64));
    }
  });
}
function windowAt(c,f,x,y,w,h,frame=white,pattern='pair',glass='#40505a'){
  const l=x-w*.5,r=x+w*.5,t=y+h,sash=paint('#edece0'),rim=paint(frame);
  block(c.b,f,l-.066,r+.066,y-.068,t+.072,.018,.093,rim);
  cover(c.b,f,l,r,y,t,.1,sash);
  cover(c.b,f,l+.054,r-.054,y+.066,t-.059,.11,glass);
  c.detail(b=>{
    const H=t-h*.31;
    if(pattern!=='single'){
      if(pattern==='loft'){
        for(const u of [x-w/6,x+w/6])cover(b,f,u-.028,u+.028,y,H,.137,sash);
        cover(b,f,x-.023,x+.023,H,t,.137,sash);
      }else{
        const p=pattern==='vent'?x-w*.16:x;
        cover(b,f,p-.03,p+.03,y,t,.138,sash);
        if(pattern==='vent')cover(b,f,l,p,H-.024,H+.024,.143,sash);
      }
      if(['six','loft','four'].includes(pattern))cover(b,f,l,r,H-.028,H+.028,.145,sash);
      if(pattern==='six')cover(b,f,l,r,y+.19*h,y+.19*h+.04,.145,sash);
    }
    if(h>1.09){
      const curtain=paint('#a69e8f');
      b.quad(f.point(l+.058,y+.069,.116),f.point(l+w*.21,y+.069,.116),f.point(l+.104,t-.065,.116),f.point(l+.058,t-.065,.116),curtain);
      cover(b,f,r-.109,r-.055,y+.072,t-.061,.118,tone(curtain,.73));
    }
    block(b,f,l-.096,r+.096,y-.083,y-.025,.022,.192,sash);
  });
}
function sheets(c,a,b,d,e,col,pitch=.171,rust=false){
  c.b.quad(a,b,e,d,paint(col));
  const L=Math.hypot(...d.map((x,i)=>x-a[i]));
  const point=(p,q,t,h)=>{const v=mix(p,q,t);v[1]+=h;return v;};
  c.detail(n=>{
    const N=Math.max(1,Math.round(L/pitch));
    for(let i=0;i<N;i++){
      const fill=tone(col,i%8===0?.54:.71);
      const t=i/N,u=(i+.22)/N;
      n.quad(point(a,d,t,.012),point(b,e,t,.012),point(b,e,u,.012),point(a,d,u,.012),fill);
      if(i%2===0)n.quad(point(a,d,u,.016),point(b,e,u,.016),point(b,e,u+.13/N,.016),point(a,d,u+.13/N,.016),tone(col,1.2));
      if(rust&&(Math.abs(t-.423)<.093||i%19===4)){
        const section=(x,s)=>mix(point(a,d,x,.021),point(b,e,x,.021),s);
        const h=.286+.24*Math.sin(i*8.36),stop=.931-.094*Math.cos(i*7.14);
        n.quad(section(t,h),section(t,stop),section(t+.62/N,stop),section(t+.14/N,h),paint(i%3?'#885743':'#a48068'));
      }
    }
    if(rust){
      const at=(s,t)=>mix(point(a,d,s,.017),point(b,e,s,.017),t);
      n.quad(at(0,.44),at(0,.451),at(1,.451),at(1,.44),tone(col,.59));
    }
  });
}
// Профиль конька и изломов задаётся в сечении торца дома.
function roof(c,f,length,h,profile,col,end,{fascia=trim,over=.32,side=.34,boards=true,rust=false,lace=false,lower=null}={}){
  const p=f.point,w=f.length,knots=[[0,h],...profile,[w,h]];
  for(let i=1;i<knots.length;i++){
    const [a,y]=knots[i-1],[z,t]=knots[i],s=(t-y)/(z-a);
    const from=a===0?a-side:a,to=z===w?z+side:z,at=u=>y+(u-a)*s;
    const A=p(from,at(from),over),B=p(to,at(to),over),D=p(from,at(from),-length-over),E=p(to,at(to),-length-over);
    const steep=!!lower&&Math.abs(s)>1;
    sheets(c,A,B,D,E,steep?lower:col,.168,steep&&rust);
    for(const d of [0,-length]){
      const fill=paint(end);
      if(y>h)c.b.face(p(a,h,d),p(z,h,d),p(a,y,d),fill);
      if(t>h)c.b.face(p(z,h,d),p(z,t,d),p(a,y,d),fill);
      if(boards)c.detail(b=>{
        const n=Math.ceil((z-a)/.157);
        for(let j=0;j<n;j++){
          const x=a+(z-a)*(j+.083)/n,u=a+(z-a)*(j+.988)/n,off=d?d-.011:.011;
          b.quad(p(x,h,off),p(u,h,off),p(u,at(u),off),p(x,at(x),off),tone(end,[.89,1.1,.97,.94,1.14][j%5]));
          cover(b,f,x,x+.01,h,at(x),off+(d?-.004:.004),tone(end,.6));
        }
      });
    }
    rod(c.b,A,B,.123,.147,fascia);
    rod(c.b,D,E,.115,.133,tone(fascia,.83));
    rod(c.b,A,D,.122,.118,tone(col,.86));
    if(i===knots.length-1)rod(c.b,B,E,.114,.142,tone(col,.71));
    if(lace)c.detail(b=>{
      const n=Math.ceil(Math.hypot(to-from,at(to)-at(from))/.136);
      for(let j=0;j<n;j++){
        const x=from+(to-from)*(j+.5)/n,dx=(to-from)*.47/n;
        const q=u=>p(u,at(u)-.058,over+.067);
        b.face(q(x-dx),q(x+dx),p(x+s*.054,at(x)-.15,over+.067),white);
      }
    });
  }
}
function lean(c,f,len,h1,h2,fill,tin,over=.17){
  const w=f.length,p=f.point;
  const H=u=>h1+(h2-h1)*u/w;
  for(const d of [0,-len]){
    if(h2>h1)c.b.face(p(0,h1,d),p(w,h1,d),p(w,h2,d),paint(fill));
    if(h1>h2)c.b.face(p(0,h1,d),p(w,h2,d),p(0,h2,d),paint(fill));
  }
  const l=h1>h2?-.03:-over,r=h2>h1?w+.03:w+over;
  const A=p(l,H(l),over),B=p(r,H(r),over),D=p(l,H(l),-len-over),E=p(r,H(r),-len-over);
  sheets(c,A,B,D,E,tin);
  rod(c.b,A,B,.105,.146,fill);
  rod(c.b,D,E,.103,.127,fill);
  rod(c.b,h1>h2?B:A,h1>h2?E:D,.134,.14,tone(tin,.74));
  if(h1!==h2)cover(c.b,f,h1>h2?0:w-.05,h1>h2?.05:w,Math.min(h1,h2),Math.max(h1,h2),.023,fill);
}
function lip(c,f,h,col,depth=.58,drop=.27){
  const p=f.point,a=-.059,r=f.length+.059;
  sheets(c,p(a,h+drop,0),p(a,h,depth),p(r,h+drop,0),p(r,h,depth),col,.153);
  rod(c.b,p(a,h,depth),p(r,h,depth),.093,.089,tone(col,.66));
}
function flue(c,f,x,z,y,t,col,w=.34){
  block(c.b,f,x-w/2,x+w/2,y,t,-z-w/2,-z+w/2,paint(col));
  block(c.b,f,x-w*.67,x+w*.67,t,t+.073,-z-w*.67,-z+w*.67,metal);
  if(w>.3)c.detail(b=>{
    for(let v=y+.12;v<t;v+=.118)cover(b,f,x-w/2,x+w/2,v,v+.012,-z+w/2+.009,tone(col,.6));
  });
}

// Один и тот же профиль грунта под рейками, стойками и створками.
function fenceFrame(c,a,b){
  const f=face(a,b,0),n=Math.ceil(f.length/1.05),levels=[];
  for(let j=0;j<=n;j++)levels.push(c.at(...xz(f.point(f.length*j/n,0))));
  const point=(x,y,d=0)=>{
    const t=Math.max(0,Math.min(n,x*n/f.length)),i=Math.min(n-1,Math.floor(t));
    return f.point(x,y+levels[i]+(levels[i+1]-levels[i])*(t-i),d);
  };
  c.collision.insert([area(f,0,f.length,-.048,.048)]);
  return {...f,point};
}
function boards(c,a,b,h,col,kind='flat'){
  const f=fenceFrame(c,a,b),L=f.length,p=f.point;
  const solid=kind==='sheet'||kind==='closed',tin=kind==='sheet',picket=kind==='rounded';
  const count=Math.ceil(L/(picket?.208:solid?.153:.173)),w=L/count;
  const shades=[.73,.94,.82,1,.91,1.09,.89].map(s=>tone(col,s));
  for(const y of [.29,h-.23])rod(c.b,p(0,y,-.042),p(L,y,-.042),.065,.083,tone(col,.63));
  const posts=Math.ceil(L/2.45);
  for(let j=0;j<=posts;j++){
    const x=L*j/posts;
    block(c.b,f,x-.042,x+.042,-.063,h-.048,-.09,.023,tone(col,.74));
  }
  if(solid){
    const count=Math.ceil(L/1.5);
    for(let i=0;i<count;i++)cover(c.b,f,L*i/count,L*(i+1)/count,.012,h,.029,col);
  }
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const x=(i+.5)*w,r=(solid?.47:picket?.399:.263)*w;
      const H=h+(tin?0:Math.sin(i*19.03)*.018),fill=shades[(i*5+Math.floor(i/7))%7];
      if(tin){
        cover(n,f,x-r,x-.017,.024,H,.047,tone(col,.63));
        cover(n,f,x-.017,x+.005,.024,H,.06,tone(col,1.17));
        continue;
      }
      const shift=picket?.038*Math.sin(i*.82):0,y=picket?H-.036:H;
      n.quad(p(x-r,.018,.04),p(x+r,.018,.04),p(x+r+shift,y,.04),p(x-r+shift,y,.04),fill);
      if(picket)n.quad(p(x-r+shift,y,.04),p(x+r+shift,y,.04),p(x+r*.58+shift,H,.04),p(x-r*.58+shift,H,.04),fill);
      if(!picket&&i%3===0)cover(n,f,x+.007,x+.016,.02,y,.045,tone(fill,.74));
    }
  });
  return f;
}
function wrought(c,a,b,h,col,gate=false){
  const f=fenceFrame(c,a,b),p=f.point,L=f.length,n=Math.ceil(L/(gate?1.81:2.45));
  const fill=paint(col);
  for(let i=0;i<=n;i++){
    const x=L*i/n;
    block(c.b,f,x-.038,x+.038,-.072,h+.047,-.05,.05,fill);
    diamond(c.b,f,x,h+.06,.015,.11,.16,fill);
  }
  for(let i=0;i<n;i++){
    const a=L*i/n,r=L*(i+1)/n;
    for(const y of [.09,h-.11])rod(c.b,p(a,y),p(r,y),.055,.047,fill);
    if(gate)block(c.b,f,a+.048,r-.048,.215,h-.296,-.018,.021,fill);
    c.detail(b=>{
      const count=Math.round((r-a)/.158);
      for(let j=0;j<count;j++){
        const x=a+(r-a)*(j+.5)/count;
        cover(b,f,x-.012,x+.012,.078,h-.026,.025,fill);
        diamond(b,f,x,h-.022,.031,.061,.102,fill);
        if(gate||j%2===0)oval(b,f,x,h-.2,.033,.135,.139,fill,.016,8);
      }
      if(gate){
        const mid=(a+r)*.5;
        for(const side of [-1,1]){
          const pts=[[mid,.276],[mid+side*.25,.352],[mid+side*.344,.517],[mid+side*.243,.609],[mid+side*.169,.544]];
          stroke(b,f,pts,.043,.026,tone(col,1.8));
        }
      }
    });
  }
  return f;
}
function paving(c,a,b,w,col='#afa28d',paired=false){
  const f=face(a,b,0),n=Math.ceil(f.length/.624);
  for(let j=0;j<n;j++){
    const l=f.length*j/n,r=f.length*(j+1)/n-.027;
    const lanes=paired?[[-w*.5,-w*.5+.49],[w*.5-.49,w*.5]]:[[-w*.5,w*.5]];
    for(const [left,right] of lanes)pad(c,area(f,l,r,left,right),tone(col,.945+.051*(j%3)),.07);
  }
}
function flowers(c,a,b,w,count,seed,colour=true){
  const f=face(a,b,0);
  if(colour)pad(c,area(f,0,f.length,-w*.5,w*.5),'#74603f',.055);
  let state=seed;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const petals=['#e8a6bf','#a42b48','#f4e2cb','#d97930','#c578ac','#f0d557'].map(paint);
  const leaves=['#52672c','#777f2e','#55783b','#6a8b39'].map(paint);
  c.detail(n=>{
    for(let j=0;j<count;j++){
      const x=f.length*random(),z=w*(random()-.5),y=c.at(...xz(f.point(x,0,z)))+.018;
      const H=(colour?.24:.56)+random()*(colour?.48:.92),r=H*.37;
      const p=(u,v,d)=>f.point(x+u,y+v,z+d);
      const leaf=(k,up)=>p(Math.cos(k*Math.PI/3)*r*(up?.63:1),H*(up?.78:.389),Math.sin(k*Math.PI/3)*r*(up?.63:1));
      for(let k=0;k<6;k++){
        const v=leaf(k,false),u=leaf(k+1,false),high=leaf(k,true);
        n.face(p(0,0,0),v,u,leaves[k%4]);
        n.face(v,u,high,leaves[(k+2)%4]);
        if(!colour){
          n.face(high,u,leaf(k+1,true),leaves[k%4]);
          n.face(high,leaf(k+1,true),p(.06,H,.01),leaves[(k+1)%4]);
        }
      }
      if(colour){
        const col=petals[Math.floor(random()*petals.length)];
        const d=.059+random()*.041,u=r*.29;
        n.quad(p(u-.013,H*.251,0),p(u+.014,H*.251,0),p(u+.007,H,0),p(u-.008,H,0),paint('#54692d'));
        const petal=a=>p(u+d*Math.cos(a),H+d*Math.sin(a),d*.51*Math.sin(a));
        for(let m=0;m<5;m++){
          const a=m*2*Math.PI/5;
          n.face(p(u,H,0),petal(a-.5),petal(a+.5),col);
        }
        n.face(p(u-.027,H,d*.125),p(u+.028,H,d*.125),p(u,H+.036,d*.119),sun);
      }
    }
  });
}
function tunnel(c,a,b,w,h){
  const f=face(a,b,0),L=f.length;
  c.collision.insert([area(f,0,L,-w*.5,w*.5)]);
  const p=(x,t,dy=0)=>{
    const q=f.point(x,0,Math.cos(t)*w/2);
    q[1]=c.at(...xz(q))+Math.sin(t)*h+dy;
    return q;
  };
  for(let j=0;j<7;j++){
    const t=Math.PI*j/7,s=Math.PI*(j+1)/7;
    c.b.quad(p(0,t),p(L,t),p(L,s),p(0,s),paint(['#919c8f','#acb9ab','#c2c6b9','#d6d6c6','#c0cec4','#9daea0','#809588'][j]));
    for(const x of [0,L])c.b.face(p(x,t),p(x,s),mix(p(x,0),p(x,Math.PI),.5),paint('#a6b6ac'));
  }
  c.detail(n=>{
    const intervals=Math.ceil(L/.92);
    for(let i=0;i<=intervals;i++){
      const x=L*i/intervals;
      for(let j=0;j<7;j++){
        const u=Math.PI*j/7,v=Math.PI*(j+1)/7;
        n.quad(p(x-.02,u,.022),p(x+.02,u,.022),p(x+.02,v,.022),p(x-.02,v,.022),metal);
      }
    }
  });
}
function dish(c,f,x,y,diameter){
  const r=diameter*.5,p=f.point;
  rod(c.b,p(x,y-.24,.044),p(x,y,.44),.047,.042,metal);
  c.detail(b=>{
    const edge=t=>p(x+r*Math.cos(t),y+r*Math.sin(t),.46-r*.36*Math.sin(t));
    for(let i=0;i<14;i++)b.face(edge(i*Math.PI/7),edge((i+1)*Math.PI/7),p(x,y,.367),trim);
    rod(b,p(x,y-r,.55),p(x,y-.06,.76),.025,.031,metal);
    block(b,f,x-.044,x+.044,y-.09,y+.01,.718,.787,white);
  });
}

// Кирпичная, 3. Лиловая обшивка, охристые ромбы на углах и синие
// наличники сохранились на обеих съёмках (2013 и август 2025).
function kirWindow(c,f,x,y,w,h,attic=false){
  const sea=paint('#3295ae'),p=f.point,l=x-w*.5-.085,r=x+w*.5+.085,t=y+h;
  windowAt(c,f,x,y,w,h,'#428ca9',attic?'six':'single',attic?'#2a353c':'#475760');
  block(c.b,f,l-.068,r+.068,t+.015,t+.179,.035,.127,sea);
  c.b.face(p(l+.019,t+.17,.124),p(x,t+.362,.124),p(r-.019,t+.17,.124),sea);
  c.detail(b=>{
    block(b,f,l-.149,r+.149,t+.174,t+.227,.08,.215,sun);
    for(const u of [l,r]){
      cover(b,f,u-.044,u+.044,y-.199,t+.16,.133,sea);
      diamond(b,f,u,y-.228,.144,.135,.188,sea);
      for(let i=0;i<9;i++)diamond(b,f,u+(u===l?-.06:.06),y+h*i/8,.137,.063,.106,sea);
      for(let i=0;i<3;i++)diamond(b,f,u+(u===l?-.074:.074),t-.055+i*.082,.143,.117,.143,sea);
    }
    stroke(b,f,[[l-.06,t+.187],[x-.33,t+.19],[x,t+.381],[x+.33,t+.19],[r+.06,t+.187]],.174,.047,sun);
    diamond(b,f,x,t+.137,.153,.158,.108,sun);
    for(let i=0;i<5;i++)oval(b,f,l+(r-l)*(i+.5)/5,y-.108,.167,(r-l)/5,.157,sea,.032,8);
    for(const a of [l+.066,r-.066])cover(b,f,a-.009,a+.009,y,t,.151,sun);
  });
}
function kirpichnaya(c,r){
  const s=site(c,r,0),{q,walls}=s,H=3.64,violet='#8474ae',deep='#62518f';
  const [front,left,back,right]=walls(r,H,violet,.284,'#dedad0');
  const w=front.length,d=left.length;
  roof(c,front,d,H,[[w/2,6.63]],'#8d989e','#63528f',{fascia:white,side:.415});
  lip(c,front,3.592,'#99a6ae',.61,.56);
  flue(c,front,2.03,4.75,5.14,6.63,'#ac7758',.434);
  for(const f of [front,left,right,back]){
    cover(c.b,f,0,f.length,.285,1.32,.016,deep);
    block(c.b,f,-.02,f.length+.02,3.34,H,-.023,.115,paint('#574682'));
    c.detail(b=>{
      for(let y=.351;y<1.3;y+=.13)cover(b,f,0,f.length,y,y+.012,.025,'#504276');
    });
  }
  for(const x of [.263,w-.263]){
    block(c.b,front,x-.232,x+.232,.28,3.364,.028,.121,sun);
    cover(c.b,front,x-.154,x+.154,.324,3.316,.129,deep);
    cover(c.b,front,x-.185,x+.185,1.377,1.492,.133,sun);
    for(const [y,h] of [[.88,.59],[1.97,.56],[2.46,.153],[2.89,.49]])diamond(c.b,front,x,y,.141,h<.2?.161:.135,h,sun);
  }
  for(const f of [left,right])for(const x of [.111,7.19,f.length-.118]){
    block(c.b,f,x-.111,x+.111,.284,3.364,.009,.088,sun);
    cover(c.b,f,x-.079,x+.079,.285,3.348,.107,deep);
    for(const y of [.96,1.976,2.816])diamond(c.b,f,x,y,.115,.11,.64,sun);
  }
  for(const x of [2.024,4.423])kirWindow(c,front,x,1.41,.871,1.328);
  kirWindow(c,front,w*.5,4.523,.687,1.064,true);
  for(const x of [1.78,5.19])kirWindow(c,right,x,1.41,.876,1.328);
  kirWindow(c,left,d-3.76,1.41,.84,1.31);
  windowAt(c,back,2.1,1.36,1.11,1.263,white,'pair');
  windowAt(c,back,4.77,1.36,.887,1.263,white,'pair');
  windowAt(c,back,3.21,4.43,.68,.82,white,'four');
  dish(c,right,3.19,2.55,.686);
  plaque(c,front,.47,3.17,.192,'Кирпичная 3',.677,.152,'#3a3546');
  c.detail(b=>{
    const p=front.point;
    for(const side of [-1,1])rod(b,p(w/2-side*.354,6.313,.415),p(w/2+side*.22,6.83,.415),.077,.076,white);
    const beige=paint('#cabfae');
    for(let j=0;j<2;j++){
      const a=.6+j*3.13;
      block(b,front,a,a+.315,.087,.214,.028,.067,beige);
      cover(b,front,a+.046,a+.267,.126,.191,.073,shadow);
    }
  });
  // Низкие кирпичные сени между домом и гаражом Кирпичной, 3.
  // Соседний гараж 428760654 имеет собственный контур.
  const [porch]=s.box(-2.103,.015,2.15,8.73,2.67,'#b5846d',.208,'#7d6959','brick',true);
  lean(c,porch,6.58,2.67,3.244,'#82594b','#865047',.082);
  entry(c,porch,1.48,.305,.813,1.992,'#382d2c',0,false);
  block(c.b,porch,.089,.827,.323,2.046,.017,.09,paint('#88533b'));
  c.detail(b=>{
    for(let i=0;i<8;i++)cover(b,porch,.093,.823,.33+i*.213,.352+i*.213,.108,'#693d2b');
    for(let i=0;i<3;i++)cover(b,porch,1.951-i*.111,2.083,2.36+i*.099,2.454+i*.099,.026,'#824834');
  });
  const drive=wrought(c,kirGate,kirTurn,1.36,'#2f2e31',true);
  const latch=mix(kirTurn,kirEnd,.079);
  wrought(c,kirTurn,mix(kirTurn,q(.249,-1.802),.99),1.332,'#38333a');
  wrought(c,latch,kirEnd,1.338,'#34313a');
  paving(c,q(-.925,-9.854),q(-.92,-2.14),2.07,'#b3a794',true);
  paving(c,q(.89,-9.784),q(.89,-2.1),.881);
  paving(c,q(.89,-2.1),q(-.65,.42),.861);
  s.surface(-2.182,-.018,-1.98,2.17,'#a79784');
  flowers(c,q(1.84,-2.173),q(6.1,-2.23),.829,39,341);
  flowers(c,q(8.04,-2.23),q(11.64,-2.42),.89,16,812,false);
  block(c.b,drive,drive.length-.467,drive.length-.106,.596,.917,.061,.193,paint('#575758'));
}

// Крыльцо с гнутым козырьком на металлических дугах.
function canopy(c,f,u,w,y,col,depth=1.237){
  const p=(i,d)=>f.point(u+(i/8-.5)*w,y+.243*Math.sin(i*Math.PI/8),d);
  for(let i=0;i<8;i++){
    c.b.quad(p(i,0),p(i+1,0),p(i+1,depth),p(i,depth),paint(col));
    c.detail(b=>rod(b,p(i,depth),p(i+1,depth),.042,.042,iron));
  }
  for(const i of [0,8])rod(c.b,p(i,.047),p(i,depth),.046,.048,iron);
}
function pioCarving(c,f,x){
  const brown='#765045';
  block(c.b,f,x-.214,x+.214,.287,3.105,.046,.119,paint('#dcc9a7'));
  c.detail(b=>{
    for(const u of [x-.19,x+.19])cover(b,f,u-.015,u+.015,.332,3.1,.14,brown);
    rose(b,f,x,2.816,.147,.181,brown);
    for(const side of [-1,1]){
      const pts=[[x,2.251],[x+.113*side,2.466],[x+.05*side,2.563],[x,2.504],
                 [x-.112*side,2.293],[x-.105*side,2.178],[x,2.112]];
      stroke(b,f,pts,.151,.05,brown);
      diamond(b,f,x+side*.067,1.64,.157,.095,.428,paint(brown));
      diamond(b,f,x+side*.068,1.106,.157,.096,.49,paint(brown));
      oval(b,f,x+.072*side,2.01,.153,.116,.19,brown,.038,9);
    }
    diamond(b,f,x,1.829,.148,.206,.144,paint(brown));
    diamond(b,f,x,2.279,.159,.195,.383,paint(brown));
  });
}
function pionerskaya(c,r){
  // На панораме 2025 видны утепление левой части и ещё открытые
  // крепления. Количество окон и форма резьбы сверены также по 2013.
  const s=site(c,r,3),{q,walls}=s,w=s.f.length,t=5.16/w;
  const m=mix(r[0],r[3],t),n=mix(r[1],r[2],t);
  const H=3.385,col='#e2d3aa',roofCol='#693d3e';
  const [main,,rear,right]=walls([r[3],m,n,r[2]],H,col,.34,'#8d837c');
  const [side,left,back,gable]=walls([m,r[0],r[1],n],2.989,'#dec6a4',.31,'#8c7b66');
  roof(c,right,main.length,H,[[right.length*.5,5.87]],roofCol,'#9a7952',{over:.261,side:.33});
  roof(c,gable,side.length,2.989,[[gable.length*.5,5.145]],'#74433c','#c9ac87',{over:.12,side:.348});
  flue(c,main,.986,3.19,5.115,6.281,'#999482',.138);
  for(const f of [main,side,right,rear,back,left]){
    const h=[side,back,left].includes(f)?2.989:H;
    block(c.b,f,-.068,f.length+.068,h-.207,h+.018,-.029,.128,paint('#b8a682'));
    if(f!==right&&f!==left)block(c.b,f,-.116,f.length+.091,h-.369,h-.207,.287,.37,white);
  }
  panels(c,main,col,.34,3.155,4.328,main.length,.154);
  panels(c,right,col,.34,3.155);
  panels(c,rear,col,.34,3.155);
  c.detail(b=>{
    for(const [f,l,r] of [[side,0,side.length],[main,0,4.335]]){
      const h=f===side?2.782:3.169;
      for(let j=0;j<5;j++){
        const low=.347+j*(h-.347)/5,top=low+(h-.347)/5;
        for(let a=l-(j%2)*.54;a<r;a+=1.08){
          const x=Math.max(l,a),u=Math.min(r,a+1.08);
          cover(b,f,x+.009,u-.009,low+.008,top-.008,.012,'#eed2ad');
          for(const pos of [x+.04,u-.04])diamond(b,f,pos,top-.042,.027,.043,.044,paint('#685443'));
        }
      }
    }
    const p=main.point;
    stroke(b,main,[[.31,3.19],[5.41,3.089],[9.621,3.007],[11.852,3.132]],.173,.022,iron);
    rod(b,p(.182,2.717,.202),p(.182,3.49,.202),.083,.078,metal);
  });
  for(const [x,width] of [[.892,.478],[3.043,1.654],[6.603,1.038],[9.849,1.042]])
    windowAt(c,main,x,1.34,width,1.409,white,width>1.46?'pair':'single',x<3?'#304047':'#4a575c');
  for(const x of [4.627,main.length-.3])pioCarving(c,main,x);
  for(const x of [1.596,5.574])windowAt(c,right,x,1.355,1.067,1.345,white,'single');
  windowAt(c,right,3.812,4.308,.47,.493,'#886945','single','#282522');
  for(const x of [2.14,5.623,9.254])windowAt(c,rear,x,1.33,1.128,1.326,white,'pair');
  windowAt(c,back,1.425,1.13,.89,1.1,white,'pair');
  plaque(c,main,1.672,2.729,.145,'Пионерская',.872,.172,'#542d2f');
  plaque(c,main,1.672,2.566,.146,'17',.353,.201,'#542d2f');
  entry(c,side,3.34,.398,1.015,1.994,'#452d29',0,false);
  canopy(c,side,3.34,1.896,2.55,'#5e4b44');
  drain(c,side,4.982,.051,3.221);
  // На линии ограды стоит низкий гараж из блоков.
  const [garage,,gaBack,gaSide]=s.box(-1.531,2.437,-5.716,-.669,2.415,'#c0894f',.124,'#716051','plaster',true);
  roof(c,garage,gaSide.length,2.415,[[garage.length/2,3.292]],'#70423d','#8b7a66',{over:.206,side:.17});
  block(c.b,garage,.398,3.588,.056,2.238,.01,.094,paint('#633932'));
  cover(c.b,garage,1.961,2.008,.09,2.231,.125,iron);
  block(c.b,gaSide,2.441,3.281,.087,2.057,.005,.057,paint('#563930'));
  for(const y of [.57,1.711])for(const x of [.428,3.437])
    block(c.b,garage,x,x+.185,y,y+.064,.093,.132,iron);
  block(c.b,gaBack,.16,3.812,2.267,2.398,.073,.208,paint(roofCol));
  s.surface(-1.536,2.45,-9.151,-5.61,'#9d9080');
  const leftPost=mix(pioStart,pioEnd,.2),rightPost=mix(pioStart,pioEnd,.255);
  boards(c,mix(pioStart,pioEnd,.1325),leftPost,1.589,'#65372f','sheet');
  boards(c,rightPost,pioEnd,1.589,'#63362e','sheet');
  const wicket=boards(c,rightPost,q(5.446,-2.593),1.726,'#896a5b','sheet');
  block(c.b,wicket,1.263,1.351,.804,.874,.064,.142,metal);
  const post=face(rightPost,pioEnd,0);
  const y=c.at(...xz(post.point(.86,0)));
  block(c.b,post,.692,1.003,y+1.175,y+1.477,.066,.159,paint('#42627e'));
  cover(c.b,post,.73,.966,y+1.394,y+1.422,.174,iron);
  paving(c,q(5.041,-8.59),q(5.041,-3.35),1.063);
  paving(c,q(5.041,-3.35),q(3.32,-1.093),1.028);
  for(const x of [7.153,9.518,11.883]){
    const [a,b]=q(x,-4.52),y=c.at(a,b)-s.Y;
    c.detail(n=>{
      for(let j=0;j<14;j++){
        const v=(i,h)=>s.f.point(x+.383*Math.cos(i*Math.PI/7),y+h,4.52+.383*Math.sin(i*Math.PI/7));
        n.quad(v(j,.008),v(j+1,.008),v(j+1,.276),v(j,.276),j%4?iron:sun);
      }
    });
    flowers(c,q(x-.21,-4.521),q(x+.209,-4.517),.235,4,Math.round(x*100),false);
  }
  flowers(c,q(13.04,-4.304),q(16.134,-4.288),.62,21,317);
  tunnel(c,q(20.411,2.013),q(20.411,8.808),2.56,1.861);
}

// Садовая, 21. Узкая изба смещена влево относительно дворовой части.
// Три ската читаются с правой стороны улицы на снимке июля 2013.
function sadovaya(c,r){
  const s=site(c,r,2),{q,walls}=s,green='#219887',ochre='#dca836',H=3.044;
  const a=q(5.311,9.451),b=q(8.332,9.451);
  const [front,left,,,side]=walls([r[2],r[3],r[4],a,r[1]],H,green,.263,'#867969');
  const [rearFront,,rear,right]=walls([b,r[5],r[6],r[7]],2.584,'#776150',.231,'#645644');
  const [porch,,,edge]=walls([r[0],r[1],a,b],2.158,'#736358',.205,'#635953');
  const W=front.length;
  roof(c,front,left.length,H,[[W/2,5.283]],'#888780',ochre,{fascia:ochre});
  roof(c,rearFront,right.length,2.584,[[2.47,4.97]],'#817d76','#796357',{fascia:'#594f43',side:.232});
  lean(c,porch,edge.length,3.196,2.158,'#978270','#888c89',.213);
  lip(c,front,3.011,'#c39328',.369,.303);
  for(const f of [front,left,side])panels(c,f,green,.27,H,0,f.length,.19);
  for(const f of [right,rear])panels(c,f,'#756054',.26,2.56);
  for(const x of [0,W-.57])block(c.b,front,x,x+.57,.262,H,.018,.066,paint(ochre));
  for(const [f,x] of [[side,0],[left,left.length-.274]])cover(c.b,f,x,x+.274,.272,H,.029,ochre);
  windowAt(c,front,3.132,1.117,.934,1.276,'#c4b8a1','six','#394d4e');
  windowAt(c,front,W*.5,4.084,.71,.547,'#bfbaa6','pair','#272a2c');
  windowAt(c,side,3.413,1.099,.837,1.216,'#c7c6af','six','#384648');
  plaque(c,front,W-.306,2.72,.131,'21',.355,.241,'#274976');
  flue(c,front,2.14,6.876,4.49,5.539,'#a0684e',.412);
  flue(c,front,5.79,4.914,2.947,4.027,'#423c36',.103);
  // Боковые сени под общим односкатным выносом и старый водосток.
  block(c.b,porch,-.007,1.182,.236,2.627,.011,.071,paint('#897e70'));
  windowAt(c,porch,.565,1.131,.598,.782,'#80938b','four','#44625a');
  entry(c,porch,2.064,.186,.859,1.785,'#463327',0,false);
  for(const x of [.047,1.153,porch.length-.045]){
    const h=3.106-1.035*x/porch.length;
    block(c.b,porch,x-.061,x+.061,-.091,h,.091,.219,paint('#796656'));
  }
  const p=porch.point;
  rod(c.b,p(0,2.992,.253),p(porch.length,1.974,.253),.082,.326,'#9b8770');
  c.detail(n=>{
    for(let j=0;j<19;j++){
      const u=porch.length*(j+.5)/19;
      cover(n,porch,u,u+.013,2.824-.334*u,3.147-.334*u,.302,'#655842');
    }
    rod(n,side.point(-.23,2.641,.366),side.point(4.603,2.919,.367),.128,.133,'#b1b9a9');
    rod(n,side.point(-.23,2.641,.366),side.point(-.073,2.371,.366),.127,.133,'#a4a995');
    rod(n,left.point(.08,2.825,.38),left.point(left.length-.06,2.521,.38),.091,.124,'#9aad98');
  });
  for(const x of [1.834,5.404])block(c.b,right,x-.048,x+.048,.171,2.557,.023,.089,paint('#584739'));
  block(c.b,rear,.491,2.845,.213,2.182,.024,.08,paint('#695442'));
  const A=mix(sadStart,sadEnd,.81),B=mix(sadStart,sadEnd,.884);
  boards(c,sadStart,A,1.465,'#759283','rounded');
  boards(c,B,sadEnd,1.423,'#657b72','rounded');
  const gate=boards(c,B,q(7.734,-1.391),1.438,'#6e7c6f','rounded');
  rod(c.b,gate.point(.09,.295,.078),gate.point(gate.length-.045,1.198,.078),.069,.084,'#948572');
  paving(c,q(7.214,-5.795),q(7.214,3.638),.879,'#a69274');
  flowers(c,q(-1.929,.087),q(-2.426,7.539),1.421,64,792);
  flowers(c,q(-7.717,-3.877),q(-.718,-3.536),.441,32,232,false);
  tunnel(c,q(-5.869,9.51),q(-5.869,15.881),2.694,1.954);
}

function gagarina(c,r){
  const s=site(c,r,2),{q,box}=s,W=s.f.length,D=13.923;
  const green='#4c9c65',dark='#287652',blue='#4676a0',H=3.756;
  const [front,,rear,side]=box(3.106,17.248,0,D,H,'#c8b8aa',.631,'#deddd4','stone',true);
  const [lf,ll,lb]=box(0,3.106,0,D,3.121,dark,.254,'#928879','b',true);
  const [rf,,,rr]=box(17.248,W,0,8.835,3.124,green,.214,'#998677','b',true);
  const [,,rb,rside]=box(17.248,W,12.233,D,3.124,'#bcaea3',.603,'#d6d6ca','stone',true);
  // Две половины дома. У каждой своя рама, веранда и выход в сад.
  roof(c,front,D,H,[[front.length*.5,6.881]],'#918b80','#764f39',{fascia:'#564237',side:.187});
  lean(c,lf,D,3.121,3.615,dark,'#84756a');
  lean(c,rf,D,3.615,3.124,green,'#929085');
  lip(c,front,3.569,'#72655b',.609,.223);
  for(const f of [lf,ll,lb,rf,rr])panels(c,f,f===rf||f===rr?green:dark,.268,3.113);
  const p=front.point;
  for(const x of [.109,front.length/2,front.length-.108])
    block(c.b,front,x-.085,x+.085,.598,3.657,.015,.071,paint('#ece6d7'));
  for(const [j,u]of [1.63,5.237,8.967,12.498].entries()){
    windowAt(c,front,u,1.303,1.423,1.482,j<2?dark:blue,j<2?'pair':'four',j%2?'#53626a':'#425052');
    windowAt(c,rear,front.length-u,1.27,1.166,1.371,j<2?dark:blue,'pair');
  }
  const mid=front.length*.5;
  block(c.b,front,mid-.412,mid+.412,3.867,5.647,.019,.06,paint('#584839'));
  cover(c.b,front,mid-.325,mid+.325,3.896,5.548,.07,'#865b40');
  c.detail(b=>{
    for(let j=0;j<47;j++){
      const x=.242+j*.29,t=Math.min(x,front.length-x);
      cover(b,front,x,x+.029,3.87,3.87+t*.29,.02,'#503c30');
    }
    rod(b,p(.14,3.183,.149),p(13.86,3.292,.152),.042,.041,'#936d55');
    for(const x of [.53,13.54])rod(b,p(x,3.238,.15),p(x,2.811,.148),.038,.038,'#866850');
  });
  windowAt(c,lf,1.73,1.334,.926,1.349,white,'single');
  for(const x of [.712,2.101])windowAt(c,rf,x,2.156,.911,.418,blue,'single','#65757b');
  for(let j=0;j<4;j++)windowAt(c,rr,5.291+j*.916,1.17,.787,1.608,blue,'six',j%2?'#6b7d80':'#49616f');
  windowAt(c,rside,.811,1.259,1.093,1.306,blue,'pair');
  windowAt(c,rb,1.377,1.276,.997,1.293,blue,'pair');
  for(const x of [3.539,8.173])windowAt(c,ll,x,1.198,.955,1.354,white,'pair');
  flue(c,front,12.827,2.642,3.947,5.783,'#a3a5a2',.205);
  flue(c,front,.358,1.517,3.536,5.109,'#aaabab',.174);
  // Западное крыльцо выходит на цветник.
  entry(c,ll,ll.length-1.027,.599,.999,2.052,'#643e2b',0,false);
  const A=s.wall(-2.417,.033,.042),a=A.point;
  sheets(c,a(0,2.705,.314),a(A.length,3.008,.314),a(0,2.705,-2.613),a(A.length,3.008,-2.613),'#794737');
  for(const x of [.087,1.959]){
    block(c.b,A,x-.055,x+.055,-.285,2.688+.121*x,-.08,.041,paint('#775033'));
    block(c.b,A,x-.049,x+.049,-.285,2.688+.121*x,-2.309,-2.189,paint('#775033'));
  }
  for(const h of [.387,1.032])rod(c.b,a(.068,h,.055),a(1.96,h+.416,.055),.097,.086,dark);
  dish(c,lf,.226,3.432,.564);
  // Восточная веранда с проёмом под навесом, четырьмя высокими
  // переплётами и голубой рамой крыльца.
  block(c.b,side,10.473,11.577,.472,2.675,.004,.098,paint('#344432'));
  cover(c.b,side,10.552,11.496,.481,2.552,.116,'#426856');
  cover(c.b,side,10.671,11.375,1.533,2.461,.129,'#485658');
  steps(c,reverse(side),side.length-11.034,.485,1.893,0,W-17.248);
  const porch=face(q(W,8.835),q(W,12.233),s.Y),pl=porch.length;
  block(c.b,porch,-.123,pl+.092,2.823,3.052,-.122,.096,paint(blue));
  for(const x of [.035,1.242,pl-.051])block(c.b,porch,x-.065,x+.065,-.312,2.965,-.065,.086,paint(blue));
  block(c.b,porch,0,1.22,-.335,.644,-.21,.013,paint(green));
  block(c.b,porch,0,1.22,1.457,1.514,-.05,.053,paint(blue));
  for(let j=0;j<7;j++)diamond(c.b,porch,.151+.158*j,1.047,.018,.152,.897,paint('#87ba90'));
  s.surface(17.226,20.301,8.86,10.081,'#877d66');
  const split=mix(gaStart,gaCorner,.4127),hinge=mix(gaStart,gaCorner,.099),post=mix(gaStart,gaCorner,.138);
  wrought(c,gaStart,hinge,1.044,'#723e35');
  wrought(c,hinge,q(-2.064,-6.083),1.052,'#723e35');
  wrought(c,post,split,1.044,'#723e35');
  boards(c,split,q(10.168,-.028),1.119,'#a48461');
  boards(c,split,gaCorner,1.261,'#a6774a');
  const corner=mix(gaCorner,gaEnd,.581),far=mix(gaCorner,gaEnd,.743);
  boards(c,gaCorner,corner,1.251,'#a6774a');
  boards(c,mix(gaCorner,gaEnd,.805),gaEnd,1.238,'#a6774a');
  boards(c,far,q(34.101,10.009),1.153,'#8f7e67','rounded');
  // Металлический гараж с пологой кровлей у второй калитки.
  const out=face(corner,far,s.Y),L=out.length;
  const ring=area(out,L,0,0,-5.089);
  const [bay]=s.walls(ring,1.956,'#56392f',.13,'#524439','b',true);
  roof(c,bay,5.089,1.956,[[L/2,2.18]],'#7e493a','#4f362e',{fascia:'#4b362d',side:.067,over:.083});
  block(c.b,bay,.113,L-.113,.051,1.887,.014,.055,paint('#935f4b'));
  for(const x of [.157,L*.5,L-.157])cover(c.b,bay,x-.039,x+.039,.054,1.884,.079,'#513729');
  for(const y of [.361,1.312,1.856])cover(c.b,bay,.13,L-.13,y,y+.045,.084,'#5f4233');
  for(const x of [0,L])for(const y of [.472,1.389])block(c.b,bay,x-.08,x+.08,y,y+.056,.049,.122,iron);
  paving(c,q(-1.469,-8.44),q(-1.478,1.251),1.456,'#d7bcab');
  paving(c,q(21.118,10.931),q(34.264,10.592),.974,'#ac9780');
  for(let i=0;i<4;i++)flowers(c,q(.282,-1.085-1.693*i),q(9.467,-1.092-1.69*i),1.441,78,1773+i);
  for(let i=0;i<3;i++)tunnel(c,q(22.391,-2.843+2.51*i),q(29.422,-2.843+2.51*i),1.918,1.036);
}

// Новосёлов, 15. Каждая полоса «ёлочки» ограничена своей парой
// стоек. На мансарде торцы досок подрезаны по наклону кровли.
function chevrons(c,f,low,top,bays,knee=0){
  const colours=(knee?
    ['#7e583e','#856449','#956e4d','#614732','#9a775c','#664934','#a78263','#69503d']:
    ['#bc9472','#966f50','#b38260','#997558','#ba8b67','#95725a','#c39874','#ae8462']).map(paint);
  const clip=(poly,dist)=>{
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],d=dist(a),e=dist(b);
      if(d>=0)out.push(a);
      if(d*e<0)out.push(mix(a,b,d/(d-e)));
    }
    return out;
  };
  c.detail(b=>{
    const W=f.length/bays;
    for(let j=0;j<bays;j++){
      const l=W*j,r=W*(j+1),h=.142;
      for(let k=0;k*h<top-low+W;++k){
        const y=low+k*h-W,a=j%2?y+W:y,t=j%2?y:y+W;
        let poly=[[l,a],[r,t],[r,t+h-.011],[l,a+h-.011]];
        poly=clip(clip(poly,p=>p[1]-low),p=>top-p[1]);
        if(knee){
          const slope=knee/(top-low);
          poly=clip(clip(poly,p=>p[0]-(p[1]-low)*slope),p=>f.length-p[0]-(p[1]-low)*slope);
        }
        const verts=poly.map(([x,y])=>f.point(x,y,.017));
        for(let i=2;i<verts.length;i++)b.face(verts[0],verts[i-1],verts[i],colours[(k*5+j*3+Math.floor(k/4))%8]);
      }
    }
  });
}
function carving(c,f,x,y,w,h,loft=false){
  const l=x-w/2-.089,r=x+w/2+.089,t=y+h,ink=paint('#f1eee1');
  windowAt(c,f,x,y,w,h,loft?'#684c38':'#608f86',loft?'loft':'vent',loft?'#363535':'#506167');
  c.detail(b=>{
    for(const u of [l,r]){
      const n=Math.round(h/.111);
      for(let i=0;i<n;i++){
        const q=y+(i+.5)*h/n;
        oval(b,f,u,q,.142,.091,h/n+.017,ink,.024,8);
        diamond(b,f,u+(u===l?-.058:.058),q,.145,.047,.076,ink);
      }
      cover(b,f,u-.015,u+.015,y,t,.15,ink);
    }
    for(let i=-6;i<=6;i++){
      const u=x+i*(r-l)/13,crest=.101-.015*Math.abs(i);
      oval(b,f,u,t+.093+crest*.51,.164,.122,.084+crest,ink,.023,9);
      diamond(b,f,u,t+.151+crest,.173,.073,.061,ink);
      if(Math.abs(i)<6)oval(b,f,u,y-.085,.166,.121,.108,ink,.027,9);
    }
    for(const v of [-1,1]){
      stroke(b,f,[[x,t+.2],[x+v*.122,t+.269],[x+v*.263,t+.161],[x+v*.37,t+.172]],.178,.029,ink);
    }
  });
}
function scallops(c,f,y,h,col){
  block(c.b,f,0,f.length,y,y+h,.019,.091,paint(col));
  c.detail(b=>{
    const N=Math.ceil(f.length/.109),p=f.point;
    for(let i=0;i<N;i++){
      const l=f.length*i/N,r=f.length*(i+1)/N;
      b.face(p(l,y,.085),p((l+r)*.5,y-.068,.085),p(r,y,.085),paint(col));
    }
  });
}
function firewood(c,f,x,d){
  c.detail(b=>{
    for(let j=0;j<5;j++){
      for(let i=0;i<12-j;i++){
        const u=x+(i+j*.49)*.176,y=c.at(...xz(f.point(u,0,d)))-f.point(u,0,d)[1]+.091+j*.161;
        const fill=paint(['#9a6d47','#72482f','#835938','#9f7a57'][(j+i)%4]);
        const p=f.point;
        const stop=d+.066*Math.sin(i*8.3+j);
        rod(b,p(u,y,d-.681),p(u,y,stop),.165,.154,fill);
        diamond(b,f,u,y,stop+.004,.146,.137,tone(fill,1.52));
      }
    }
  });
}
function novoselov(c,r){
  const s=site(c,r,1),{q,walls}=s,H=3.133,green='#31715b';
  const a=mix(r[1],r[0],12.91/21.741),b=mix(r[2],r[3],12.91/15.936);
  const [front,left,,right]=walls([r[1],r[2],b,a],H,'#735139',.374,'#6e6055');
  const w=front.length,knee=1.345,kneeH=5.853;
  const shape=[[knee,kneeH],[w/2,6.839],[w-knee,kneeH]];
  roof(c,front,12.91,H,shape,'#847972','#6a4b35',
    {fascia:white,side:.158,over:.267,lace:true,boards:false,rust:true,lower:'#b6b8b7'});
  const p=front.point;
  c.b.face(p(knee,kneeH,.023),p(w/2,6.839,.023),p(w-knee,kneeH,.023),paint('#62816b'));
  chevrons(c,front,H,kneeH,6,knee);
  for(const f of [front,left,right]){
    chevrons(c,f,.383,2.565,f===front?6:12);
    scallops(c,f,2.581,.296,f===left?'#688b7a':green);
    cover(c.b,f,0,f.length,.336,.428,.021,'#63513f');
  }
  lip(c,front,2.971,'#83543f',.299,.168);
  carving(c,front,w/2,3.71,1.576,1.168,true);
  for(const x of [2.241,4.691])carving(c,front,x,1.022,1.344,1.399);
  dish(c,front,w-.232,2.232,.515);
  c.detail(n=>{
    rose(n,front,w/2,6.166,.055,.211,white);
    for(let i=0;i<21;i++){
      const x=knee+.102+i*.194;
      n.face(p(x-.09,kneeH,.031),p(x+.09,kneeH,.031),p(x,kneeH-.066,.031),paint('#5c806d'));
    }
  });
  // Крыльцо видно с поперечной улицы. Малое окно выделяется
  // ромбовидным переплётом, большое повторяет уличные наличники.
  carving(c,left,7.032,.983,1.369,1.442);
  windowAt(c,left,2.813,1.071,.805,1.229,white,'single','#38454b');
  c.detail(n=>stroke(n,left,[[2.813,1.147],[2.46,1.666],[2.813,2.251],[3.169,1.666],[2.813,1.147]],.167,.05,white));
  entry(c,left,1.392,.522,1.028,2.009,'#454645',0,false);
  canopy(c,left,1.392,1.924,2.509,'#a5a29a');
  for(const x of [.48,2.314]){
    block(c.b,left,x-.036,x+.036,-.21,2.511,1.109,1.183,metal);
    rod(c.b,left.point(x,.899,1.796),left.point(x,1.416,.49),.038,.05,iron);
  }
  for(const x of [2.711,7.732])windowAt(c,right,x,.977,1.075,1.336,'#719483','vent');
  flue(c,front,1.229,5.38,5.119,6.672,'#897565',.191);
  const [,,,rear]=walls([a,b,r[3],r[4],r[5],r[0]],2.405,'#705641',.155,'#544b3c');
  const barn=s.wall(.046,7.025,12.91),annex=face(r[4],r[3],s.Y);
  roof(c,barn,8.866,2.405,[[3.408,3.976]],'#7c7368','#78604b',{fascia:'#5a4736',over:.207,side:.178});
  lean(c,annex,rear.length,2.405,2.431,'#745438','#87857a');
  panels(c,rear,'#736454',.162,2.386);
  panels(c,annex,'#84604b',.171,2.389);
  block(c.b,rear,2.645,3.769,.179,2.107,.015,.038,paint('#564031'));
  windowAt(c,annex,1.03,1.3,.701,.642,'#9a988a','four');
  flue(c,barn,1.077,4.873,2.701,3.931,'#664a37',.126);
  firewood(c,rear,3.871,1.026);
  // В 2013 и 2019 был острый штакетник. Для ограды взята
  // фотография 2025 года с широкими вертикальными досками.
  const a0=mix(novStart,novCorner,.149),a1=mix(novStart,novCorner,.226);
  boards(c,novStart,a0,1.468,'#877563','closed');
  boards(c,a1,novCorner,1.618,'#8b7a67','closed');
  boards(c,novCorner,novEnd,1.573,'#8b7863','closed');
  boards(c,a0,q(-2.013,12.678),1.342,'#736555','rounded');
  paving(c,q(-7.116,11.994),q(-1.183,11.541),1.137,'#968775');
  flowers(c,q(-2.39,1.733),q(-2.073,9.919),1.391,33,598,false);
  flowers(c,q(-1.664,-1.766),q(2.206,-1.66),1.181,22,421,false);
  flowers(c,q(7.768,-2.106),q(14.564,-2.012),1.125,27,114,false);
}
