// Верхне-Городковский интернат у Загорья. Детали входов и кладки сверены
// с карточками bezbarierov.permkrai.ru/node/25441, 25445, 25446, 25447, 21663.
// План аллеи и скаты сняты со спутника. Высоты и обратные фасады оценочные.
import {block, plane, wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {detail as timberStacks} from './west_villages1.js';
import {surface} from './west_yards.js';
import {col, faceAt, foundation, hippedRoof, label, skin, steps, window as sash} from './ne_pol_houses.js';

const ivory=col('#e4e1d8'), umber=col('#87513e'), oxide=col('#aa7657');
const zinc=col('#929c9c'), iron=col('#4d595c'), stone=col('#8a847c');
const blue=col('#3a6c94'), ochre=col('#dbb454'), green=col('#396457');

function rail(c,f,u,from,to,y,h,paint=ochre){
  const pt=t=>f.point(u, y+(h-y)*t, from+(to-from)*t);
  const a=pt(0),b=pt(1);
  for(const lift of [.67,.91])
    beam(c.fine,[a[0],a[1]+lift,a[2]],[b[0],b[1]+lift,b[2]],.04,.04,paint);
  for(const t of [0,.5,1]){
    const p=pt(t);
    beam(c.detail,p,[p[0],p[1]+.92,p[2]],.048,.048,blue);
  }
}

function entry(c,f,u,y,style,title=''){
  const wide=style==='white'||style==='porch'||style==='diamonds';
  const w=wide?.77:.52, metal=style==='laundry'||style==='white';
  const ink=metal?col('#677780'):col('#4b3730');
  block(c.detail,f,u-w-.07,u+w+.07,y-.03,y+2.19,-.04,.09,metal?ivory:umber);
  plane(c.detail,f,u-w,u+w,y,y+2.12,.11,ink);
  if(wide)plane(c.fine,f,u-.016,u+.016,y,y+2.12,.127,iron);
  block(c.fine,f,u+.28,u+.323,y+.84,y+1.1,.12,.186,zinc);
  if(title)label(c,f,u,y+1.74,.146,title,title==='БАНЯ'?.45:.83,.166,'#384348');
  const porch=style==='porch', high=porch?3.23:y+2.45;
  const wing=porch?2.23:style==='laundry'?1.03:wide?1.89:1.32;
  const depth=porch?2.74:style==='laundry'?1.46:2.15;
  const paint=metal?ivory:blue;
  for(const q of [u-wing+.13,u+wing-.13])
    block(c.detail,f,q-.044,q+.044,y-.17,high+.014,depth-.19,depth-.096,paint);
  if(porch||style==='laundry'){
    const cap=porch?1.86:.72;
    for(const sign of [-1,1]){
      const a=f.point(u+sign*wing,high,depth), b=f.point(u,high+cap,depth);
      c.detail.quad(a,f.point(u+sign*wing,high,-.12),f.point(u,high+cap,-.12),b,metal?umber:ivory);
      beam(c.fine,a,b,.093,.095,ivory);
    }
    if(porch){
      c.b.face(f.point(u-wing,high,depth),f.point(u+wing,high,depth),f.point(u,high+cap,depth),ivory);
      plane(c.fine,f,u-.38,u+.38,high+.36,high+.76,depth+.024,col('#b39a72'));
      block(c.detail,f,u-wing,u+wing,high-.1,high-.02,0,depth,ivory);
    }
  }else{
    const shade=style==='diamonds'?iron:zinc;
    c.detail.quad(f.point(u-wing,high+.23),f.point(u+wing,high+.23),
                  f.point(u+wing,high,depth),f.point(u-wing,high,depth),shade);
    block(c.detail,f,u-wing,u+wing,high-.07,high,depth-.06,depth,shade);
  }
  steps(c,f,u,y,wide?2.31:1.44,depth+.5,{landing:depth-.2,deck:'#898479',
    edge:porch?'#a17355':'#b2ada1'});
  if(porch||style==='diamonds'||style==='white'){
    const a=1.37,b=porch?9.84:6.65;
    const outer=f.point(u,0,b);
    const base=c.at(outer[0],outer[2])-f.point(0,0)[1]+.06;
    const p=f.point;
    const left=u-1.85,right=u-.45;
    c.detail.quad(p(left,y,a),p(right,y,a),p(right,base,b),p(left,base,b),stone);
    for(const v of [left,right]){
      c.detail.quad(p(v,y,a),p(v,base,b),p(v,base-.16,b),p(v,y-.2,a),stone);
      rail(c,f,v,a,b,y,base);
    }
  }
}

// The orange bricks in the cream masonry form a running frieze below
// the sills and pairs of lozenges between adjacent bedroom windows.
function diamonds(c,f,centres){
  const tone=oxide;
  for(const [a,b] of [[.38,.46],[.96,1.03],[2.62,2.71]])
    plane(c.detail,f,.03,f.length-.03,a,b,.009,tone);
  for(let u=.8;u<f.length-.7;u+=1.39){
    for(const sign of [-1,1]){
      const a=u+sign*.69;
      c.fine.quad(f.point(a,.48,.014),f.point(u,.78,.014),
                  f.point(u,.89,.014),f.point(a,.59,.014),tone);
    }
  }
  for(let i=1;i<centres.length;i++){
    const a=centres[i-1],b=centres[i];
    if(b-a>4.5)continue;
    const u=(a+b)*.5;
    for(const [h,r] of [[1.86,.49],[1.86,.245]]){
      const paint=r<.4?ivory:tone,d=r<.4?.025:.019;
      c.detail.quad(f.point(u-r,h,d),f.point(u,h+r*.75,d),
                    f.point(u+r,h,d),f.point(u,h-r*.75,d),paint);
    }
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const v=u+sx*.51;
      for(let j=0;j<5;j++){
        const p=v+sx*j*.119,z=1.86+sy*(j*.113+.09);
        plane(c.fine,f,p-.09,p+.09,z-.073,z+.073,.017,oxide);
      }
    }
  }
}

function dishes(c,f,u,high,sign){
  const ac=col('#d0d1c8');
  block(c.fine,f,u-.37,u+.37,high-.54,high,.055,.41,ac);
  for(let j=0;j<5;j++)
    plane(c.fine,f,u-.27,u+.2,high-.44+j*.073,high-.4+j*.073,.416,zinc);
  if(sign){
    const centre=f.point(u-1.2,high-.17,.39);
    const pt=a=>f.point(u-1.2+.268*Math.cos(a),high-.17+.25*Math.sin(a),.43);
    for(let i=0;i<10;i++)c.fine.face(centre,pt(Math.PI*i/5),pt(Math.PI*(i+1)/5),ivory);
    beam(c.fine,f.point(u-1.2,high-.12,.04),f.point(u-1.2,high-.35,.63),.04,.04,iron);
  }
}

function building(c,b){
  const p=b.p, style=b.custom;
  const Y=p.reduce((a,v)=>a+c.at(...v),0)/4;
  const {hi,bottom}=foundation(c.at,p,Y);
  const floor=Math.max(.32,hi+.13), top=b.height+Math.max(0,floor-.41);
  const walls=p.map((_,i)=>faceAt(p,i,Y));
  const front=walls[b.front],L=front.length,brick=style!=='white'&&style!=='wing';
  const facades={
    diamonds:{count:14,doors:[.247]},
    white:{count:18,doors:[.627]},
    wing:{count:8,doors:[]},
    dining:{count:10,doors:[.22,.396]},
    porch:{count:11,doors:[.25]},
    laundry:{count:12,doors:[.774,.90]},
  };
  const {count,doors}=facades[style];
  for(const [index,f] of walls.entries()){
    const w=f.length,face=index===b.front;
    plane(c.b,f,0,w,bottom,floor,0,stone);
    skin(brick?c.brick:c.slate,f,0,w,floor,top,0,b.wall,brick?2.95:2.6,brick?2.85:3.8);
    plane(c.detail,f,0,w,top-.115,top,.034,brick?iron:ivory);
    if(style==='dining'||style==='diamonds'&&!face)
      for(const dy of [1.28,1.94])plane(c.detail,f,0,w,floor+dy,floor+dy+.105,.011,ivory);
    if(index%2)continue;
    const n=face?count:Math.max(3,Math.round(w/4.25));
    const centres=[];
    for(let j=0;j<n;j++){
      const u=w*(j+.5)/n;
      if(face&&doors.some(d=>Math.abs(u-L*d)<1.65))continue;
      if(face&&style==='dining'&&j===0)continue;
      if(!face&&style==='white'&&u>19.6&&u<34.5)continue;
      if(!face&&style==='laundry'&&j%2)continue;
      centres.push(u);
      sash(c,f,u,floor+.78,style==='white'?1.81:1.35,1.42,62*index+j,
           {trim:ivory,kind:'room',sashes:style==='white'?3:2});
    }
    if(face&&style==='diamonds'){
      diamonds(c,f,centres);
      for(const k of [.34,.608,.831])dishes(c,f,k*L,top-.33,k!==.608);
    }
    if(face&&style==='white'){
      for(const k of [.107,.411,.651])dishes(c,f,k*L,top-.36,k===.411);
    }
  }
  const gable=style==='dining'||style==='porch'?ivory:col(b.wall);
  hippedRoof(c,c.polygon,p,Y+top,b.rise,col(b.roof),'gable',gable,null,{edgeFaces:true});
  if(style==='white'){
    const end=walls[1],u=end.length*.5;
    block(c.detail,end,u-.58,u+.58,floor,floor+2.16,0,.08,green);
    steps(c,end,u,floor,2.19,1.3,{deck:'#63826a'});
    plane(c.fine,end,u-.32,u+.32,top+1.1,top+1.22,.32,zinc);
  }
  if(style==='laundry'){
    block(c.detail,front,L-1.7,L-1.45,top-.1,top+1.47,-2.2,-1.94,zinc);
    block(c.fine,front,L-1.79,L-1.37,top+1.44,top+1.51,-2.31,-1.81,iron);
  }
  for(const [n,d] of doors.entries())
    entry(c,front,L*d,floor,style,style==='laundry'?(n?'БАНЯ':'ПРАЧЕЧНАЯ'):'');
  if(style==='dining'){
    const a=.158*L,b=.448*L;
    c.detail.quad(front.point(a,2.96),front.point(b,2.96),front.point(b,2.74,2.65),
                  front.point(a,2.74,2.65),zinc);
    for(let u=a;u<=b+.001;u+=(b-a)*.25)
      block(c.detail,front,u-.046,u+.046,-.15,2.78,2.53,2.62,blue);
    for(const h of [.92,1.13])
      beam(c.detail,front.point(a,h,2.41),front.point(b,h,2.41),.045,.045,ochre);
  }
}

function shelter(c,b){
  const p=b.p,Y=p.reduce((v,q)=>v+c.at(...q),0)/4;
  const small=b.custom==='booth',H=b.height;
  const colors=['#416889','#dfbc76','#a65f4d','#dcdccb'].map(col);
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),w=f.length;
    block(c.detail,f,0,.092,-.17,H,-.1,.05,small?green:ivory);
    block(c.detail,f,0,w,H-.17,H,-.11,.03,small?green:ivory);
    if(small){
      plane(c.b,f,0,w,-.2,H-.08,0,ivory);
      sash(c,f,w/2,.94,w*.55,1.04,i,{trim:green,kind:'hall'});
      plane(c.detail,f,0,w,.08,.23,.013,green);
      continue;
    }
    if(i===0)plane(c.b,f,0,w,.06,H-.1,0,green);
    for(let j=0;j<16;j++){
      if(i===2&&j>=5&&j<11)continue;
      plane(c.detail,f,w*j/16,w*(j+1)/16-.011,.11,.93,.024,colors[(j+1)%4]);
    }
    if(i!==2)block(c.detail,f,0,w,.92,.97,-.12,.087,blue);
    if(i===0)block(c.detail,f,.3,w-.3,.45,.53,-.59,-.12,blue);
  }
  hippedRoof(c,c.polygon,p,Y+H,small?.35:.58,small?green:blue,'gable',
             small?green:ivory,null,{edgeFaces:true});
  if(!small){
    const f=faceAt(p,2,Y),u=f.length/2;
    for(const x of [u-.69,u+.69]){
      block(c.detail,f,x-.05,x+.05,.03,H,-.076,.07,ivory);
      beam(c.detail,f.point(x,H-.235,.114),f.point(u,H+.29,.114),.087,.082,blue);
    }
    for(const x of [u-1.54,u+1.5]){
      const point=t=>f.point(x+.37*Math.cos(t),.147,.59+.37*Math.sin(t));
      for(let j=0;j<10;j++)beam(c.fine,point(j*Math.PI/5),point((j+1)*Math.PI/5),.126,.178,green);
    }
  }
}

function roundShelter(c,b){
  const [x,z]=b.p[0].map((value,i)=>(value+b.p[2][i])*.5);
  const top=c.at(x,z)+b.height;
  const at=(i,r,y)=>{
    const angle=i*Math.PI/4+Math.PI/8;
    return [x+r*Math.cos(angle),y,z+r*Math.sin(angle)];
  };
  for(let i=0;i<8;i++){
    const [X,,Z]=at(i,1.78,top),bottom=c.at(X,Z);
    beam(c.detail,[X,bottom-.05,Z],[X,top,Z],.113,.113,ivory);
    beam(c.detail,at(i,1.78,top-.06),at(i+1,1.78,top-.06),.138,.128,blue);
    c.b.face(at(i+1,2.12,top),at(i,2.12,top),[x,top+1.1,z],blue);
    if(i===1)continue;
    beam(c.detail,at(i,1.77,bottom+.91),at(i+1,1.77,bottom+.91),.11,.12,green);
    beam(c.detail,at(i,1.55,bottom+.47),at(i+1,1.55,bottom+.47),.42,.08,green);
  }
}

function bench(c,x,z,sign,tint){
  const Y=c.at(x,z);
  const f=wallFrame([x,z-sign],[x,z+sign],Y),paint=col(tint);
  for(const u of [.12,1.88]){
    block(c.detail,f,u-.04,u+.04,-.11,.48,-.2,-.13,iron);
    block(c.detail,f,u-.04,u+.04,-.11,.86,.14,.22,iron);
    for(let j=0;j<6;j++){
      const arm=k=>f.point(u,.49+.24*Math.sin(k*Math.PI/6),-.27*Math.cos(k*Math.PI/6));
      beam(c.fine,arm(j),arm(j+1),.032,.032,iron);
    }
  }
  for(const d of [-.23,-.055,.12])block(c.detail,f,0,2,.43,.486,d,d+.152,paint);
  for(const y of [.58,.77])block(c.detail,f,0,2,y,y+.155,.179,.227,paint);
}

function alley(cell,plan){
  const c=cell(-41610,10585);
  const at=(x,z,y)=>[x,c.at(x,z)+y,z];
  for(const z of [10522,10542,10569,10586,10604,10618])
    bench(c,-41609,z,1,'#ad6460');
  for(const z of [10529,10567,10586,10619])bench(c,-41617.7,z,-1,'#849874');
  const pipes=[
    [[-41601,10510],[-41607,10510],[-41609,10507],[-41609,10502],[-41607,10500],[-41602,10498]],
    [[-41618,10504],[-41621,10504],[-41630,10506],[-41640,10507]],
    [[-41604,10513],[-41607,10514],[-41607,10522]],
    [[-41607,10527],[-41607,10533],[-41604,10533]],
    [[-41604,10537],[-41607,10537],[-41607,10564]],
    [[-41607,10568],[-41606,10575],[-41606,10597],[-41606,10617],[-41605,10628]]
  ];
  for(const pipe of pipes)for(let j=1;j<pipe.length;j++){
    const [a,b]=pipe[j-1],[x,z]=pipe[j];
    beam(c.detail,at(a,b,.51),at(x,z,.51),.26,.24,zinc);
    const count=Math.ceil(Math.hypot(x-a,z-b)/4.8);
    for(let k=0;k<count;k++){
      const m=a+(x-a)*k/count,n=b+(z-b)*k/count;
      beam(c.detail,at(m,n,-.09),at(m,n,.45),.28,.32,stone);
    }
  }
  for(const [x,z,h,kind] of plan.trees){
    if(x< -41620||x> -41602||z<10512||z>10628||h<9)continue;
    const y=c.at(x,z),r=(kind===1?.0183:.0208)*h;
    shell(c.fine,x,z,y-.045,y+1.18,r,r*.91,ivory,9);
  }
  const poles=plan.lamps.filter(([x,z])=>x> -41620&&x< -41617&&z>10510&&z<10627);
  for(let i=1;i<poles.length;i++){
    const [x,z,h]=poles[i-1],[u,v,H]=poles[i];
    for(let k=0;k<4;k++){
      const a=c.at(x,z)+h-.55-k*.16,b=c.at(u,v)+H-.55-k*.16;
      const p=t=>[x+(u-x)*t,a+(b-a)*t-.91*t*(1-t),z+(v-z)*t];
      for(let j=0;j<5;j++)beam(c.fine,p(j/5),p((j+1)/5),.015,.015,iron);
    }
  }
  for(let k=0;k<11;k++){
    const x=-41617.12,z=10551+k*2.12;
    for(let j=0;j<10;j++){
      const p=a=>at(x+.37*Math.cos(a),z+.37*Math.sin(a),.18);
      beam(c.fine,p(j*Math.PI/5),p((j+1)*Math.PI/5),.14,.24,k%2?green:ivory);
    }
  }
}

export function detail(cell,ground,context,plan){
  for(const b of plan.buildings){
    if(!b.custom)continue;
    const c=cell(...b.p[0]);
    if(b.custom==='shelter'||b.custom==='booth')shelter(c,b);
    else if(b.custom==='round')roundShelter(c,b);
    else building(c,b);
  }
  alley(cell,plan);
  for(const [kind,p] of plan.plots)if(kind==='court')court(cell(...p[0]),ground.west,p);
  if(plan.solids?.length)timberStacks(cell,ground,context,{buildings:[],fences:[],solids:plan.solids});
  for(const finger of plan.landings??[])jetty(cell(...finger[0]),context,finger);
}

// Мостки в устье Комарихи. Сухопутная часть следует за берегом,
// уровень плавучей части привязан к подпору Камского водохранилища.
const planks=['#96826b','#b09978','#aa9273','#ac987e','#9d886b'].map(v=>col(v));
const piles=col('#6f5945'), deckEdge=col('#645442'), roofTin=col('#d1d5d2');
function jetty(c,context,[start,tip,narrow,wide,depth,canopy]){
  // Оба участка профиля west_water под мостками (chus, komariha) имеют
  // уровень −9,60 м. Общая отметка карты относится к городу выше по течению.
  const level=-9.6;
  const f=wallFrame(start,tip,level),L=f.length,breakAt=L-depth;
  const dx=-f.nz,dz=f.nx;
  const xy=t=>[start[0]+dx*t,start[1]+dz*t];
  const ground=t=>c.at(...xy(t))-level;
  const landing=.49, top=Math.max(.13,ground(0)+.105);
  const section=(u,v,width,y,h)=>{
    const a=xy(u),b=xy(v),reach=v-u,r=width/2;
    const at=s=>y+(h-y)*Math.max(0,Math.min(1,(s-u)/reach));
    const point=(s,q,w=0)=>f.point(s,at(s)+w,q);
    context.bridges.push({a,b,width,lift:0,
      contains(x,z){
        const t=(x-a[0])*dx+(z-a[1])*dz;
        const d=(x-a[0])*dz-(z-a[1])*dx;
        return t>-.045&&t<reach+.045&&Math.abs(d)<=r;
      },
      heightAt(x,z){return level+at(u+(x-a[0])*dx+(z-a[1])*dz)}
    });
    beam(c.b,point(u,0,-.065),point(v,0,-.065),width,.104,deckEdge);
    const n=Math.ceil(reach/.179);
    for(let i=0;i<n;i++){
      const l=u+i*reach/n,m=u+(i+1)*reach/n-.009;
      c.detail.quad(point(l,-r),point(m,-r),point(m,r),point(l,r),planks[(i*7+n)%5]);
    }
    for(const side of [-1,1]){
      const q=side*(r-.105);
      beam(c.detail,point(u,q,-.19),point(v,q,-.19),.124,.17,piles);
      const count=Math.ceil(reach/3.7);
      for(let i=0;i<count;i++){
        const k=u+(i+.94)*reach/count;
        beam(c.detail,f.point(k,-1.15,q),point(k,q,.156),.142,.143,piles);
        beam(c.fine,point(k,q,.125),point(k,q,.157),.146,.15,zinc);
      }
    }
  };
  // Split the ramp at the lip of a steep bank if it crosses the straight grade.
  const samples=Math.max(3,Math.ceil(breakAt/.8));
  let m=0,bank=0,extra=.034;
  for(let i=1;i<samples;i++){
    const t=breakAt*i/samples,h=ground(t)+.11;
    const rise=h-(top+(landing-top)*i/samples);
    if(rise>extra){m=t;bank=h;extra=rise}
  }
  if(m>0){
    section(0,m,narrow,top,bank);
    section(m,breakAt,narrow,bank,landing);
  }else section(0,breakAt,narrow,top,landing);
  section(breakAt,L,wide,landing,landing);
  if(!canopy)return;
  const r=wide/2,at=(s,d,y)=>f.point(s,landing+y,d);
  const lo=breakAt-.22,hi=L+.22;
  for(const sign of [-1,1]){
    const q=sign*(r-.23);
    for(const s of [breakAt+.23,(breakAt+L)/2,L-.23]){
      beam(c.b,at(s,q,-.09),at(s,q,2.4),.138,.14,piles);
      beam(c.detail,at(s,q,1.85),at(s,q-sign*.52,2.45),.097,.11,piles);
    }
    beam(c.b,at(lo,q,2.35),at(hi,q,2.35),.17,.17,piles);
    const l=sign>0?lo:hi,t=sign>0?hi:lo;
    const e=sign*(r+.19);
    c.b.quad(at(l,0,3.41),at(t,0,3.41),at(t,e,2.34),at(l,e,2.34),roofTin);
    beam(c.detail,at(lo,e,2.315),at(hi,e,2.315),.094,.111,zinc);
    for(let i=0;i<17;i++){
      const s=lo+(hi-lo)*i/16;
      beam(c.fine,at(s,0,3.416),at(s,e,2.346),.027,.026,zinc);
    }
  }
  beam(c.detail,at(lo,0,3.432),at(hi,0,3.432),.115,.064,zinc);
  for(const end of [lo,hi]){
    beam(c.detail,at(end,-r,2.34),at(end,r,2.34),.131,.142,piles);
    c.detail.face(at(end,-r,2.38),at(end,r,2.38),at(end,0,3.38),ivory);
  }
}

// Уличная спортивная площадка к востоку от первого корпуса. Контур,
// зоны у щитов и полоса скамей сняты по ортофото 2023 года.
function court(c,grid,p){
  const f=wallFrame(p[0],p[1],0),L=f.length,W=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1]);
  const middle=W*.5,left=1.85,right=L-left,half=5.48;
  const xy=(u,v)=>{
    const [x,,z]=f.point(u,0,-v);
    return [x,z];
  };
  const at=(u,v,h=.071)=>{
    const [x,z]=xy(u,v);
    return [x,c.at(x,z)+h,z];
  };
  const mark=(a,b,tone=ivory)=>{
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.89);
    const pt=i=>at(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);
    for(let i=0;i<n;i++)beam(c.detail,pt(i),pt(i+1),.074,.018,tone);
  };
  const line=vs=>{for(let i=1;i<vs.length;i++)mark(vs[i-1],vs[i])};
  const x=L/2,a=middle-half,b=middle+half;
  surface(c,grid,p,'court',.04,'#425058');
  line([[left,a],[right,a],[right,b],[left,b],[left,a]]);
  line([[x,a],[x,b]]);
  line([[x-3.24,a],[x-3.24,b],[x+3.24,b],[x+3.24,a]]);
  const arc=Array.from({length:29},(_,j)=>[x+1.72*Math.cos(j*Math.PI/14),
                                          middle+1.72*Math.sin(j*Math.PI/14)]);
  line(arc);
  const rim=col('#bc542d'),steel=col('#7c8a8b');
  for(const sign of [1,-1]){
    const base=sign>0?left:right;
    const semicircle=Array.from({length:27},(_,j)=>{
      const q=(j/26-.5)*Math.PI;
      return [base+sign*6.05*Math.cos(q),middle+6.05*Math.sin(q)];
    });
    surface(c,grid,semicircle.map(t=>xy(...t)),'court',.052,'#99483f');
    line(semicircle);
    mark([base+sign*4.84,middle-1.79],[base+sign*4.84,middle+1.79]);
    const column=base-sign*.67,u=base+sign*.6,v=middle;
    const [X,Y,Z]=at(column,v,.059);
    const pt=(s,d,h)=>{
      const [x,z]=xy(s,d);
      return [x,Y+h,z];
    };
    beam(c.detail,[X,Y-.18,Z],[X,Y+3.56,Z],.135,.14,steel);
    beam(c.detail,pt(column,v,3.58),pt(u,v,3.58),.106,.106,steel);
    beam(c.detail,pt(column,v,2.61),pt(u,v,3.55),.081,.081,steel);
    const board=wallFrame(xy(u,v-sign*.91),xy(u,v+sign*.91),Y);
    block(c.detail,board,0,1.82,2.87,3.94,-.07,0,ivory);
    for(const t of [3.07,3.55])
      block(c.fine,board,.60,1.22,t,t+.035,.005,.019,oxide);
    for(const t of [.60,1.19])
      block(c.fine,board,t,t+.03,3.07,3.58,.005,.02,oxide);
    const hoop=t=>pt(u+sign*(.32+.226*Math.cos(t)),v+.226*Math.sin(t),3.05);
    beam(c.fine,pt(u,v,3.04),pt(u+sign*.12,v,3.04),.108,.044,rim);
    for(let i=0;i<16;i++)beam(c.fine,hoop(Math.PI*i/8),hoop(Math.PI*(i+1)/8),.029,.029,rim);
  }
  for(let j=0;j<5;j++){
    const u=6.82+j*4.93;
    const start=xy(u-.98,.94),end=xy(u+.98,.94);
    const frame=wallFrame(start,end,at(u,.94,0)[1]);
    for(const t of [.17,1.76])block(c.detail,frame,t,t+.084,-.09,.49,-.26,.21,iron);
    block(c.detail,frame,0,1.96,.46,.52,-.26,.24,ivory);
    block(c.detail,frame,0,1.96,.52,.81,.18,.23,green);
  }
}
