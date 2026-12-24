// Куликово, Заозерье, Косогор, Пеньки и Черемшанка.
// Старый дебаркадер и фронтоны Заозерья — «Уральский следопыт», 2018, № 11,
// https://uralstalker.com/pdf/2018/1811.pdf#page=44 . Лестница и дом в
// Куликово на с. 45–46. Избы на фотографиях служат образцами для местных
// дворов. Привязка именно к этим домам предположительная.
// Положение старой пристани определено по снимкам 2007 и 2015 годов.
// Габариты частных мостков и хозяйственных площадок сняты с вида сверху.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {chimney,col,faceAt,foundation,hippedRoof,label,skin,steps,window as sash} from './ne_pol_houses.js';
import {casement,storeDoor} from './west_joinery.js';
import {newtownPane} from './newtown_faces.js';

const oak=col('#74563d'),cut=col('#967a58'),dark=col('#423931'),post=col('#655242');
const zinc=col('#acada6'),white=col('#e4e3d7'),steel=col('#555956'),glass=col('#43545b');
const boards=['#a79171','#9f8868','#a49480','#b19f84','#a0896c'].map(col);
const KU=(x,z)=>[x-49200,z+14400], ZA=(x,z)=>[x-52600,z+15000];
const PE=(x,z)=>[x-45800,z+15900], CH=(x,z)=>[x-49900,z+16100];
const flat=([x,,z])=>[x,z];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));

// Columns use the first long wall as a local east axis. The southern wall
// is on the street in both of the surveyed courtyards.
function lot(c,b){
  const p=b.p,y=p.reduce((a,v)=>a+c.at(...v),0)/p.length;
  const axis=faceAt(p,0,y),w=axis.length,d=faceAt(p,1,y).length;
  const {bottom,hi}=foundation(c.at,p,y);
  const at=(u,v,h)=>axis.point(u,h,-v);
  const xy=(u,v)=>flat(at(u,v,0));
  function room(x0,x1,z0=0,z1=d){
    const ring=[xy(x0,z0),xy(x1,z0),xy(x1,z1),xy(x0,z1)];
    return {ring,faces:ring.map((_,i)=>faceAt(ring,i,y))};
  }
  return {y,w,d,bottom,base:Math.max(.36,hi+.14),at,room,axis};
}

function walls(c,s,room,eave,paint,material='log',skip=-1){
  for(const [i,f] of room.faces.entries()){
    if(i===skip)continue;
    const n=f.length;
    skin(c.plaster,f,0,n,s.bottom,s.base,0,'#777065');
    skin(c[material],f,0,n,s.base,eave,0,paint,2.81,material==='log'?2.88:2.61);
    plane(c.b,f,0,n,s.base-.085,s.base+.031,.018,post);
    block(c.detail,f,-.082,n+.082,eave-.176,eave-.06,.027,.127,dark);
    for(const v of [.12,n-.12]){
      if(material==='log'){
        for(let k=0;s.base+.24*k<eave-.18;k++){
          const h=s.base+.24*k;
          block(c.detail,f,v-.112,v+.112,h,h+.207,.01,k%2?.134:.185,
            k%3===1?cut:oak);
          plane(c.fine,f,v-.094,v+.094,h+.014,h+.193,k%2?.14:.191,
            k%3===1?oak:cut);
        }
      }else block(c.detail,f,v-.089,v+.089,s.base,eave,.01,.088,oak);
    }
  }
}

function cottageWindow(c,f,u,base,w,h,trim,seed,style=2){
  const y=base+.79,accent=col('#697d71');
  plane(c.b,f,u-w/2-.091,u+w/2+.091,y-.11,y+h+.13,.012,trim);
  plane(c.b,f,u-w/2,u+w/2,y,y+h,.017,glass);
  sash(c,f,u,y,w,h,seed,{trim});
  casement(c,f,u,y,w,h,style,trim,accent);
}

function door(c,f,u,base,paint,trim){
  const top=base+2.04,w=.49;
  block(c.detail,f,u-w-.118,u+w+.118,base-.06,top+.14,.018,.093,trim);
  skin(c.boards,f,u-w,u+w,base,top,.11,paint);
  for(let i=-2;i<=2;i++)plane(c.fine,f,u+i*.166,u+i*.166+.011,base,top,.119,dark);
  block(c.detail,f,u-.39,u-.348,base+.85,base+1.028,.117,.185,steel);
  for(const v of [base+.33,top-.27])plane(c.fine,f,u+.27,u+.48,v,v+.04,.126,steel);
  steps(c,f,u,base,1.5,1.69,{landing:.76,tread:.284,deck:'#73614c',edge:'#998267'});
}

function riverHouse(c,b){
  const s=lot(c,b),{w,d,base,at}=s;
  const split=7.48,main=s.room(0,split),lean=s.room(split,w,.44,d-.22);
  const eave=base+2.99,trim=col(b.trim),wall=col(b.wall);
  walls(c,s,main,eave,wall);
  walls(c,s,lean,base+2.57,'#654b3a','boards',3);
  hippedRoof(c,c.polygon,main.ring,s.y+eave,2.38,col(b.roof),'hipped',wall,null,{edgeFaces:true});
  const upper=base+2.96,lower=base+2.54;
  const roofAt=(u,v)=>at(u,v,mix(upper,lower,(u-split)/(w-split)));
  c.slate.quad(roofAt(split,.21),roofAt(w+.3,.21),roofAt(w+.3,d+.13),roofAt(split,d+.13),
    col('#6d6e67'),[[0,0],[2.8,0],[2.8,2.7],[0,2.7]]);
  for(const v of [.21,d+.13]){
    const z=v<1?.44:d-.22;
    c.boards.face(at(split,z,lower),at(w,z,lower),at(split,z,upper),wall);
    beam(c.b,roofAt(split,v),roofAt(w+.3,v),.147,.143,dark);
  }
  beam(c.detail,roofAt(w+.3,.21),roofAt(w+.3,d+.13),.15,.13,post);
  for(const u of [1.85,4.24,6.57])cottageWindow(c,main.faces[3],u,base,.92,1.35,trim,40+Math.floor(u),2);
  for(const u of [1.68,3.64,5.68])cottageWindow(c,main.faces[2],u,base,.91,1.28,trim,72+Math.floor(u),2);
  for(const u of [2.2,4.68])cottageWindow(c,main.faces[0],u,base,.91,1.21,trim,54+Math.floor(u),1);
  const f=lean.faces[2];
  for(const u of [1.33,2.87,4.41])cottageWindow(c,f,u,base,.78,1.09,col('#adada2'),120+Math.floor(u),1);
  for(const u of [1.91,5.76])cottageWindow(c,lean.faces[1],u,base,.85,1.19,trim,15+Math.floor(u),1);
  door(c,f,w/2,base,col('#5b6b61'),post);
  for(const u of [5.73,6.39])block(c.detail,f,u-.1,u+.1,base-.01,base+2.59,.02,.113,oak);
  for(const y of [base+.39,base+2.01])plane(c.fine,f,5.79,6.36,y,y+.072,.12,dark);
  chimney(c,s.axis,3.42,eave+1.42,-4.36,1.54,'#62605b');
}

function compound(c,b){
  const s=lot(c,b),{w,d,base,at}=s;
  const split=8.37,gates=13.49;
  const main=s.room(0,split),entry=s.room(split,gates,.55,d-.21),yard=s.room(gates,w,.24,d-.14);
  const eave=base+2.97,wall=col(b.wall),trim=col(b.trim);
  walls(c,s,main,eave,wall);
  walls(c,s,entry,base+2.7,'#705740','boards',3);
  walls(c,s,yard,base+2.57,'#806248','boards',3);
  const gable=col('#926d49'),front=main.faces[2];
  hippedRoof(c,c.polygon,main.ring,s.y+eave,2.6,col('#807c70'),'gable',gable,
    [front.nx,front.nz,'across'],{edgeFaces:true});
  hippedRoof(c,c.polygon,yard.ring,s.y+base+2.57,1.76,col('#706657'),'gable',col('#7e6247'),
    [front.nx,front.nz,'across'],{edgeFaces:true});
  for(const [f,span,h,rise] of [[front,split,eave,2.6],[yard.faces[2],w-gates,base+2.57,1.76]]){
    const m=span/2;
    for(const a of [-.29,span+.29]){
      beam(c.detail,f.point(a,h,.31),f.point(m,h+rise,.31),.097,.15,cut);
      beam(c.fine,f.point(a,h-.053,.36),f.point(m,h+rise-.075,.36),.057,.084,trim);
    }
    for(let x=.22;x<span;x+=.204){
      const t=h+rise*(1-Math.abs(x-m)/(m+.29));
      plane(c.fine,f,x-.009,x+.009,h,t-.054,.31,oak);
    }
    block(c.detail,f,-.24,span+.24,h-.12,h+.034,.18,.39,col('#c2bda9'));
  }
  const m=split/2;
  sash(c,front,m,eave+.46,.79,1.014,32,{trim,depth:.317});
  plane(c.fine,front,m-.394,m+.394,eave+.97,eave+1.02,.416,trim);
  block(c.fine,front,m-.55,m+.55,eave+1.49,eave+1.59,.304,.46,trim);
  for(const u of [1.89,4.19,6.49])cottageWindow(c,front,u,base,1.02,1.39,trim,160+Math.floor(u),3);
  for(const i of [3,0])for(const u of [2.09,4.27,6.41])
    cottageWindow(c,main.faces[i],u,base,.96,1.27,trim,78+i*9+Math.floor(u),1);
  const passage=entry.faces[2],e=base+2.71;
  c.slate.quad(at(split,.38,e+.65),at(gates,.38,e+.65),at(gates,d+.19,e),at(split,d+.19,e),
    col('#887969'),[[0,0],[1.7,0],[1.7,2.7],[0,2.7]]);
  plane(c.boards,entry.faces[0],0,gates-split,e-.03,e+.65,0,wall);
  beam(c.detail,at(split,d+.19,e),at(gates,d+.19,e),.143,.157,dark);
  for(const u of [.19,1.83,3.89,4.96])
    block(c.detail,passage,u-.062,u+.062,base-.13,e,.044,.177,oak);
  door(c,passage,gates-w/2,base,col('#755844'),trim);
  storeDoor(c,yard.faces[2],base+2.57,5,oak,true);
  for(const u of [2.65,5.81])cottageWindow(c,yard.faces[1],u,base,.67,.71,cut,210+Math.floor(u),1);
  chimney(c,s.axis,4.95,eave+1.47,-4.94,1.49);
}

// Oak posts and the hand-cut, uneven pickets in front of the Kulikovo house.
function weatheredFence(c,line){
  for(let i=1;i<line.length;i++){
    const f=wallFrame(line[i-1],line[i],0),w=f.length;
    function p(u,y,d=0){
      const [x,,z]=f.point(u,0,d);
      return [x,c.at(x,z)+y,z];
    }
    const count=Math.ceil(w/2.62);
    for(let j=0;j<=count;j++){
      const x=w*j/count;
      if(j||i===1)beam(c.detail,p(x,-.14),p(x+.051,1.47,.014),.149,.12,post);
      if(j)for(const y of [.34,1.04])beam(c.detail,p(w*(j-1)/count,y),p(x,y),.062,.081,oak);
    }
    for(let j=0,u=.094;u<w-.06;u+=.173,j++){
      if(j===7||j===26)continue;
      const h=1.29+.112*Math.sin(j*13.48)+.064*Math.sin(j*7.3),r=.061;
      const top=u+.113*Math.sin(.48*j+i)+.025;
      const tint=boards[(j*3+i)%5];
      c.detail.quad(p(u-r,.047,-.053),p(u+r,.038,-.053),p(top+r,h,-.069),p(top-r,h,-.069),tint);
      c.fine.face(p(top-r,h,-.069),p(top+r,h,-.069),p(top+.012,h+.075,-.069),tint);
    }
  }
}

function logFrame(c,b){
  const s=lot(c,b),{w,d,at}=s;
  const timber=col('#c49158'),light=col('#e7bc83');
  for(const face of s.room(0,w).faces){
    skin(c.plaster,face,0,face.length,s.bottom,s.base,0,'#929089');
    plane(c.b,face,0,face.length,s.base-.05,s.base+.025,.018,steel);
  }
  for(let i=0;i<5;i++){
    const h=s.base+.12+i*.187;
    for(const z of [.115,d-.115])
      beam(c.b,at(-.21,z,h),at(w+.21,z,h),.214,.188,i%2?timber:light);
    for(const x of [.115,w-.115])
      beam(c.b,at(x,-.21,h+.094),at(x,d+.21,h+.094),.217,.187,i%2?light:timber);
  }
  for(let i=0;i<=5;i++){
    const u=.22+i*(w-.44)/5;
    beam(c.detail,at(u,.1,s.base+.996),at(u,d-.1,s.base+.996),.144,.126,light);
  }
  for(const z of [1.96,2.17,2.38])
    beam(c.detail,at(.28,z,s.base+1.12),at(w-.8,z,s.base+1.12),.172,.052,timber);
}


// The walking surface and the rendered deck share endpoints, width and
// elevations. A separate straight span at each change in heading or grade
// also preserves the bends in the desktop bridge catalogue.
function deck(context,a,b,width,start,end){
  const f=wallFrame(a,b,0),length=f.length,dx=-f.nz,dz=f.nx;
  const along=(x,z)=>(x-a[0])*dx+(z-a[1])*dz;
  const y=s=>mix(start,end,clamp(s/length));
  context.bridges.push({a,b,width,lift:0,
    contains(x,z){
      const s=along(x,z),r=(x-a[0])*dz-(z-a[1])*dx;
      return s>=-.025&&s<=length+.025&&Math.abs(r)<=width*.5;
    },
    heightAt(x,z){return y(along(x,z))}
  });
  return {length,y,p:(s,v,h=0)=>f.point(s,y(s)+h,v)};
}

function plankDeck(c,context,a,b,width,y0,y1,options={}){
  const {length:L,p,y}=deck(context,a,b,width,y0,y1),r=width/2;
  const {rails=false,steps=false,stays=true}=options;
  const n=Math.ceil(L/.185);
  const risers=steps?Math.max(1,Math.round(Math.abs(y1-y0)/.137)):1;
  const height=t=>steps?mix(y0,y1,Math.round(t*risers)/risers):y(t*L);
  const pt=(s,v,level)=>p(s,v,level-y(s));
  beam(c.b,p(0,0,-.126),p(L,0,-.126),width-.03,.164,post);
  let prev=y0;
  for(let i=0;i<n;i++){
    const u=L*i/n,t=L*(i+1)/n;
    const v=height((i+.5)/n),color=boards[(3*i+n)%5];
    const hl=steps?v:y(u),hr=steps?v:y(t);
    c.detail.quad(pt(u,-r,hl),pt(u,r,hl),pt(t-.008,r,hr),pt(t-.008,-r,hr),color);
    if(steps&&Math.abs(prev-hl)>.021)
      c.detail.quad(pt(u,-r,prev),pt(u,r,prev),pt(u,r,hl),pt(u,-r,hl),oak);
    for(const q of [-r,r])
      c.fine.quad(pt(u,q,hl-.082),pt(u,q,hl),pt(t,q,hr),pt(t,q,hr-.082),color);
    prev=hr;
  }
  const count=Math.max(1,Math.ceil(L/(rails?2.35:3.67)));
  for(const sign of [-1,1]){
    const v=sign*(r-.105);
    beam(c.detail,p(0,v,-.17),p(L,v,-.17),.133,.217,post);
    if(rails){
      beam(c.detail,p(0,v,.915),p(L,v,.915),.092,.078,cut);
      beam(c.detail,p(0,v,.47),p(L,v,.47),.059,.064,oak);
    }
    if(!stays&&!rails)continue;
    for(let k=0;k<=count;k++){
      const s=mix(.075,L-.075,k/count),h=rails?.965:.097;
      const top=p(s,v,h);
      beam(c.detail,stays?[top[0],c.at(top[0],top[2])-.28,top[2]]:p(s,v,-.22),
        top,.118,.123,post);
      if(stays&&!rails)beam(c.fine,p(s,v,h),p(s,v,h+.025),.129,.131,zinc);
    }
  }
}

function pier(cell,context,level,a,knee,tip,width=1.24,wide=width,rails=false){
  const c=cell(...a),land=Math.max(level+.16,c.at(...a)+.125),low=level+.487;
  const middle=Math.max(low,c.at(...knee)+.142);
  plankDeck(c,context,a,knee,width,land,middle,{rails});
  plankDeck(c,context,knee,tip,wide,middle,low);
}

function motorboat(cell,level,nose,tail,width,paint,cabin=false){
  const c=cell(...nose),f=wallFrame(nose,tail,level),L=f.length,r=width/2;
  const h=cabin?.82:.42;
  const hull=col(paint),inside=col('#b4b2a1');
  const section=(p,side,bottom=false)=>{
    const [s,w,v]=p;
    return f.point(s*L,bottom?-.16:h*v,w*r*side*(bottom?.65:1));
  };
  const lines=[[0,.025,1.36],[.075,.58,1.25],[.19,.88,1.11],[.43,1,1],[.73,1,1],[1,.834,.91]];
  for(let i=1;i<lines.length;i++){
    const a=lines[i-1],b=lines[i];
    for(const d of [-1,1]){
      const p=section(a,d),q=section(b,d);
      c.b.quad(p,q,section(b,d,true),section(a,d,true),hull);
      beam(c.detail,p,q,.092,.071,white);
    }
    const at=(t,d)=>f.point(t[0]*L,Math.min(h*.57,.45),t[1]*r*d*.78);
    c.b.quad(at(a,-1),at(a,1),at(b,1),at(b,-1),inside);
    if(i<3)c.b.quad(section(a,-1),section(a,1),section(b,1),section(b,-1),hull);
  }
  const stern=lines.at(-1);
  c.b.quad(section(stern,-1,true),section(stern,1,true),section(stern,1),section(stern,-1),hull);
  for(const s of cabin?[.71,.87]:[.29,.56,.81]){
    block(c.detail,f,s*L-.154,s*L+.154,h*.65,h*.65+.063,-r*.95,r*.95,cabin?white:cut);
  }
  if(cabin){
    block(c.b,f,.214*L,.582*L,.44,1.265,-r*.84,r*.84,white);
    block(c.b,f,.279*L,.552*L,1.26,1.919,-r*.76,r*.76,glass);
    block(c.b,f,.249*L,.571*L,1.91,2.014,-r*.805,r*.805,white);
    for(const d of [-1,1])for(const t of [.283,.427,.55]){
      beam(c.detail,f.point(L*t,1.238,r*.759*d),f.point(L*t,1.935,r*.759*d),.076,.074,white);
    }
    beam(c.fine,f.point(L*.485,1.99),f.point(L*.491,2.74),.043,.049,steel);
    block(c.detail,f,L*.462,L*.501,2.081,2.142,-.096,.096,zinc);
  }
  block(c.detail,f,L-.048,L+.34,h*.36,h*1.42,-.144,.144,steel);
  block(c.detail,f,L+.154,L+.275,-.109,h*.46,-.081,.081,steel);
}

function landingSign(c){
  const a=KU(106.6,472.1),b=KU(109.12,470.18);
  const floor=c.at(...a),f=wallFrame(a,b,floor);
  for(const u of [.13,f.length-.13]){
    const p=f.point(u,0);
    beam(c.detail,[p[0],c.at(p[0],p[2])-.2,p[2]],f.point(u,1.6),.128,.126,post);
  }
  for(const side of [f,wallFrame(b,a,floor)])
    label(c,side,f.length/2,1.365,.073,'КУЛИКОВО',f.length,.59,'#e3dfce','#343c39');
}

function kulikovo(cell,context,level){
  const top=KU(110.5,463),lower=KU(99,472),out=KU(99.3,486.6);
  const bend=KU(87.37,489.07),end=KU(87.45,496.2),c=cell(...top);
  const y0=c.at(...top)+.16,y1=Math.max(c.at(...lower)+.23,level+.69),low=level+.515;
  plankDeck(c,context,top,lower,1.72,y0,y1,{rails:true,steps:true});
  plankDeck(c,context,lower,out,1.61,y1,low,{rails:true});
  plankDeck(c,context,out,bend,1.88,low,low);
  plankDeck(c,context,bend,end,2.34,low,low);
  landingSign(c);
  pier(cell,context,level,KU(-19,157),KU(-24,157.73),KU(-33.7,159.1),1.16,1.39);
  motorboat(cell,level,KU(95.21,490.05),KU(99.34,488.77),1.2,'#7c9799');
  motorboat(cell,level,KU(102.09,490.82),KU(104.58,487.51),1.16,'#d4d7ce');
}

function privateLandings(cell,context,level){
  // Пеньки. На северном берегу у первой пристани выступает насыпь.
  for(const [a,b,end,w,cap] of [
    [[412.67,184.2],[415,185.3],[424,191.3],1.45,1.58],
    [[401.8,206.1],[402.45,211.7],[403.62,223.4],1.09,1.21],
    [[383.36,221.63],[388.46,228.3],[394.5,237.47],1.16,1.29],
    [[372.35,238.6],[376.1,244.4],[384.89,249.43],1.08,1.09],
    [[368.1,248.24],[372.86,251.76],[382.4,260.96],1.09,1.21],
  ])pier(cell,context,level,PE(...a),PE(...b),PE(...end),w,cap);
  motorboat(cell,level,PE(417.4,188.76),PE(422.12,192.52),1.55,'#d7d8cc');
  motorboat(cell,level,PE(398.39,212.67),PE(401.38,210.25),1.1,'#a4b5bc');

  // Заозерье. Две линии мостков рядом с деревенской пристанью и дальние
  // узкие сходни у отдельных дворов.
  for(const [a,b,end,w,cap] of [
    [[63,449.85],[63.2,444.9],[63.3,440.2],1.32,1.68],
    [[108.1,443.7],[106.89,437.2],[105.7,428.1],1.06,1.24],
    [[314.95,368.1],[311.2,360.7],[305.35,349],1.12,1.27],
    [[319,367.85],[318.25,359.9],[313.17,344.58],.99,1.11],
    [[535.5,194.33],[531.1,191],[522.22,183.26],1.04,1.18],
    [[628.7,230.71],[633.18,231.42],[642.25,232.4],1.09,1.67],
    [[701,161],[694.73,161.88],[685.5,166.67],1.12,1.32],
  ])pier(cell,context,level,ZA(...a),ZA(...b),ZA(...end),w,cap);
  const start=ZA(167.5,432.7),bend=ZA(174.72,423.3),tip=ZA(172.87,417.23);
  const c=cell(...start),low=level+.57;
  const y=Math.max(c.at(...bend)+.18,low);
  plankDeck(c,context,start,bend,1.44,c.at(...start)+.17,y,{rails:true});
  plankDeck(c,context,bend,tip,1.69,y,low);
  pier(cell,context,level,ZA(167.89,429.77),ZA(167.14,424.2),ZA(166.53,421.15),2.35,3.22);
  motorboat(cell,level,ZA(170.48,406.4),ZA(172.69,416.52),2.58,'#dbdbce',true);
  motorboat(cell,level,ZA(639.11,234.16),ZA(642.72,234.51),1.17,'#c9cfc6');

  // Черемшанка. Короткая плавучая секция у дачных лодок.
  const meet=CH(442.3,199.6),shore=CH(441.02,210.5),head=cell(...meet);
  plankDeck(head,context,shore,meet,1.32,head.at(...shore)+.13,level+.46);
  plankDeck(head,context,meet,CH(456.33,208.06),1.19,level+.46,level+.46);
  pier(cell,context,level,CH(502.41,233.2),CH(506.3,229),CH(510.63,224.85),1.31,1.78);
  motorboat(cell,level,CH(437.34,205.38),CH(439.5,200.6),1.21,'#dadbd1');
  motorboat(cell,level,CH(445.93,204.53),CH(443.79,207.5),1.11,'#9caeb3');
}


function tire(c,f,u,h,d,side){
  const rubber=col('#292e2d');
  const pos=(k,r,q)=>f.point(u+r*Math.cos(k*Math.PI/6),h+r*Math.sin(k*Math.PI/6),d+side*q);
  for(let i=0;i<12;i++){
    c.detail.quad(pos(i,.308,.03),pos(i,.308,.18),pos(i+1,.308,.18),pos(i+1,.308,.03),rubber);
    c.detail.quad(pos(i,.308,.18),pos(i,.16,.18),pos(i+1,.16,.18),pos(i+1,.308,.18),rubber);
    c.fine.quad(pos(i,.16,.18),pos(i,.16,.03),pos(i+1,.16,.03),pos(i+1,.16,.18),rubber);
  }
  beam(c.fine,f.point(u,h+.18,d+side*.126),f.point(u,.045,d-side*.064),.031,.032,post);
}

function pontoonHouse(c,axis,from,to,r,base,tall,frame,paint,windows,obstacle=true,terrace=false){
  const ring=[flat(axis.point(from,0,r)),flat(axis.point(to,0,r)),
    flat(axis.point(to,0,-r)),flat(axis.point(from,0,-r))];
  const deckY=axis.point(0,0)[1],top=base+tall;
  if(obstacle)c.collision.insert([ring]);
  for(const [i,a] of ring.entries()){
    const f=wallFrame(a,ring[(i+1)%4],deckY);
    const count=i%2?windows[1]:windows[0],step=f.length/count;
    skin(c.boards,f,0,f.length,base,top,0,paint,3.5,2.16);
    block(c.detail,f,-.034,f.length+.034,base+.066,base+.227,0,.083,frame);
    block(c.detail,f,-.035,f.length+.035,top-.193,top-.073,0,.095,frame);
    for(let j=0;j<count;j++){
      const a=step*j+.13,b=step*(j+1)-.13;
      const door=obstacle&&i===2&&j===2;
      const low=base+(door?.028:.654),high=top-.355,mid=(a+b)*.5;
      const pane=col(['#344342','#3c4b4c','#445656','#485753','#3d5155'][(j+2*i)%5]);
      plane(c.b,f,a-.084,b+.084,low-.056,high+.079,.027,frame);
      plane(c.b,f,a,b,low,high,.048,door?post:pane);
      if(door)plane(c.detail,f,a+.095,b-.095,low+.95,high-.128,.065,pane);
      else{
        newtownPane(c.glass,f,a,b,low,high,.056,j+11*i+Math.round(from*3),'hall',col('#adb7ae'));
        plane(c.detail,f,mid-.025,mid+.025,low,high,.063,frame);
        plane(c.detail,f,a,b,high-.285,high-.248,.067,frame);
        block(c.fine,f,a-.103,b+.103,low-.085,low-.031,.028,.14,zinc);
      }
      if(door)block(c.fine,f,b-.09,b-.065,low+.63,low+.818,.075,.148,zinc);
    }
    for(let j=0;j<=count;j+=2)
      block(c.detail,f,j*step-.064,j*step+.064,base+.027,top,.01,.115,frame);
  }
  if(terrace){
    block(c.b,axis,from-.013,to+.013,top-.076,3.312,-r+.061,r-.061,col('#766a58'));
    block(c.b,axis,from-.24,to+.24,top-.043,top+.116,-r-.279,r+.279,col('#873f35'));
  }else hippedRoof(c,c.polygon,ring,deckY+top,obstacle?.79:.55,col('#873f35'),'hipped',paint,
    null,{edgeFaces:true});
}

function oldLanding(cell,context,level){
  // The floating body is deliberately absent from the graded footprints.
  // Its outer deck is walkable. Only the enclosed saloons block movement.
  const y=level+1.381,north=CH(542.45,274.4),south=CH(542.45,306.8);
  const c=cell(...north),f=wallFrame(north,south,y),L=f.length,r=4.26;
  const iron=col('#494d47'),rust=col('#623e34'),board=col('#878a7b');
  const border=col('#b6b69f'),wood=col('#715340'),enamel=col('#8c9686');
  const toe=CH(531,293),end=CH(538.52,293);
  plankDeck(c,context,toe,end,1.78,c.at(...toe)+.145,y,{rails:true,stays:false});
  deck(context,north,south,2*r,y,y);
  block(c.b,f,.07,L-.07,-1.88,-.148,-r+.062,r-.062,board);
  block(c.b,f,0,L,-.181,-.035,-r,r,iron);
  for(let i=0;i<133;i++){
    const a=i*L/133,b=(i+1)*L/133;
    c.detail.quad(f.point(a,0,-r),f.point(a,0,r),f.point(b-.008,0,r),f.point(b-.008,0,-r),
      boards[(i*13+7)%boards.length]);
  }
  for(const side of [-1,1]){
    for(const h of [-1.231,-.275])beam(c.b,f.point(.026,h,side*r),f.point(L-.026,h,side*r),.115,.107,rust);
    for(let i=0;i<=11;i++){
      const a=.104+i*(L-.208)/11;
      beam(c.detail,f.point(a,-1.44,side*r),f.point(a,-.104,side*r),.116,.091,iron);
      if(i%2===1)tire(c,f,a,-.61,side*r,side);
      const h=.271+.63*Math.abs(Math.sin(i*18.17));
      c.fine.face(f.point(a-.26,-.316,side*(r-.051)),f.point(a+.288,-.316,side*(r-.051)),
        f.point(a-.12,-.316-h,side*(r-.051)),col('#78523c'));
    }
  }
  for(const u of [.047,L-.047]){
    for(const v of [-3.28,-1.64,0,1.64,3.28])
      beam(c.detail,f.point(u,-1.43,v),f.point(u,-.158,v),.127,.11,iron);
    for(const h of [-1.275,-.382])beam(c.b,f.point(u,h,-r),f.point(u,h,r),.16,.16,rust);
  }
  function rail(a,b){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.43);
    const pos=(t,y)=>f.point(mix(a[0],b[0],t),y,mix(a[1],b[1],t));
    for(let j=0;j<=n;j++)beam(c.detail,pos(j/n,.02),pos(j/n,.91),.047,.048,iron);
    for(const h of [.28,.57,.91])beam(c.fine,pos(0,h),pos(1,h),.041,.044,h===.91?wood:iron);
  }
  rail([.12,4.14],[L-.12,4.14]);
  rail([.12,-4.14],[17.45,-4.14]);
  rail([19.75,-4.14],[L-.12,-4.14]);
  for(const u of [.12,L-.12])rail([u,-4.14],[u,4.14]);
  pontoonHouse(c,f,2.02,22.08,2.57,.031,2.67,border,enamel,[14,4]);
  pontoonHouse(c,f,22.10,30.89,2.78,.031,2.83,border,wood,[6,4],true,true);
  pontoonHouse(c,f,21.87,30.63,2.39,3.37,2.41,border,board,[6,4],false);
  block(c.b,f,21.81,30.92,3.26,3.391,-2.797,2.797,wood);
  block(c.detail,f,27.2,27.61,5.39,6.72,.13,.54,rust);
  block(c.detail,f,27.125,27.68,6.59,6.746,.061,.61,iron);
  for(const u of [1.31,9.72,15.2,23.83,31.38])for(const side of [-1,1]){
    const d=side*3.935;
    block(c.detail,f,u-.135,u+.135,.01,.248,d-.13,d+.13,iron);
    block(c.detail,f,u-.26,u+.26,.22,.307,d-.14,d+.14,iron);
  }
}


// The light objects on the meadow stand in short rows. Their colour and
// height below the pale covers are inferred from nearby apiaries.
function apiaries(cell){
  const wood=col('#8b6e49'),lid=col('#dedbd0');
  const tints=['#85a69b','#a88b53','#879aaa','#a89b69','#68816d'].map(col);
  for(const [x,z,n,dx,dz] of [
    [751.3,142.5,3,2.38,-.35],[756.3,146.5,5,2.23,-.56],
    [760.9,141.1,5,2.09,-.32],[770.64,147.19,4,2.67,-.47],
    [762.7,153.28,3,2.11,-.51],[756.22,157.55,7,2.23,-.4],
    [298,602.8,7,2.09,-1.21],[311.7,594.41,5,1.92,-1.11],
    [309.16,601.91,4,1.41,-.68],[305.56,606.42,8,1.35,-.05],
    [304.85,611.21,6,1.72,-.09],
  ]){
    const k=Math.hypot(dx,dz),u=dx/k*.32,v=dz/k*.32;
    for(let i=0;i<n;i++){
      const [a,b]=ZA(x+i*dx,z+i*dz),c=cell(a,b);
      const f=wallFrame([a+u,b+v],[a-u,b-v],c.at(a,b));
      const top=.783+.08*(i%3);
      for(const s of [.078,.557])block(c.fine,f,s-.041,s+.041,-.184,.204,-.21,.23,wood);
      block(c.detail,f,.02,.62,.194,top,-.25,.25,tints[(i+2*n)%5]);
      block(c.detail,f,-.051,.691,top,top+.069,-.321,.324,lid);
      plane(c.fine,f,.02,.62,.482,.497,.262,wood);
      block(c.fine,f,.15,.49,.242,.263,.25,.377,lid);
      plane(c.fine,f,.158,.482,.265,.29,.262,dark);
    }
  }
}


// Isolated roadside hardstanding north-east of Kosogor. The outline of the
// two open racks is legible from above. Their heights are estimates.
function serviceYard(cell){
  const pt=(x,z)=>[x-46400,z+4600],c=cell(...pt(109,136));
  const frame=col('#bab8ab'),brace=col('#727977'),pale=col('#d2cdbb');
  function bar(a,b,r,h,paint){
    const [x,z]=pt(a[0],a[1]),[u,v]=pt(b[0],b[1]);
    const y0=c.at(x,z),y1=c.at(u,v);
    beam(c.b,[x,y0+h,z],[u,y1+h,v],r,r,paint);
  }
  function rack(a,b,height){
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/4.2);
    bar(a,b,.217,height,pale);
    bar(a,b,.106,height-.48,frame);
    for(let i=0;i<=count;i++){
      const [x,z]=pt(mix(a[0],b[0],i/count),mix(a[1],b[1],i/count)),y=c.at(x,z);
      beam(c.detail,[x,y-.138,z],[x,y+height+.12,z],.153,.153,brace);
      beam(c.detail,[x,y-.13,z],[x,y+.28,z],.44,.44,zinc);
    }
  }
  rack([92.19,143.83],[113.14,119.72],2.53);
  rack([113.14,119.72],[125.9,133.28],2.53);
  rack([125.9,133.28],[108.24,155.81],2.53);
  rack([121.2,134.16],[106.2,152.95],2.1);
  for(let i=0;i<5;i++){
    const a=[121.2-i*3.75,134.16+i*4.697],b=[124.61-i*3.9,134.86+i*4.98];
    bar(a,b,.12,2.15,frame);
  }
  const start=pt(105.83,156.62),end=pt(128.72,172.01);
  const f=wallFrame(start,end,(c.at(...start)+c.at(...end))*.5);
  for(let i=0;i<2;i++){
    const d=1.66*i;
    beam(c.detail,f.point(0,.75,d),f.point(f.length,.75,d),.21,.21,zinc);
    for(let u=.7;u<f.length;u+=3.8){
      const [x,,z]=f.point(u,0,d);
      beam(c.detail,[x,c.at(x,z)-.12,z],f.point(u,.76,d),.17,.19,steel);
    }
  }
  const canopy=wallFrame(pt(108,150),pt(116.5,139.42),c.at(...pt(112.16,144.66)));
  for(const d of [-1.75,1.76])for(const u of [0,canopy.length/2,canopy.length]){
    const [x,,z]=canopy.point(u,0,d);
    beam(c.detail,[x,c.at(x,z)-.12,z],canopy.point(u,3.3,d),.136,.131,brace);
  }
  for(const d of [-2.12,2.12])
    c.slate.quad(canopy.point(-.28,3.31,d),canopy.point(canopy.length+.28,3.31,d),
      canopy.point(canopy.length+.28,3.78),canopy.point(-.28,3.78),frame);
}


// Seven 18 m² modules and one 40 m² barnhouse stand on this clearing.
// The dark rolled roofs, pale ends, setback and rotation follow the aerial.
// Size and type in the listing for Сиролова гора
// https://perm.cian.ru/kupit-pomeshenie-permskiy-kray-chusovskoy-011276040/
// Reference for the curved profile and door trim of a «Викинг» module
// https://perm.dkedra.ru/catalog/viking_dom_semeynyy/
function campPod(c,b){
  const s=lot(c,b),{w,d,base,at}=s,f=faceAt(b.p,1,s.y),r=d/2;
  const roof=col('#563632'),wood=col(b.wall),trim=col(b.trim),sill=col('#4e3931');
  for(const u of [.2,w*.5,w-.2]){
    for(const z of [.23,d-.23]){
      const p=at(u,z,base-.13);
      beam(c.detail,[p[0],c.at(p[0],p[2])-.129,p[2]],p,.131,.127,steel);
    }
    beam(c.detail,at(u,.04,base-.177),at(u,d-.04,base-.177),.18,.146,oak);
  }
  block(c.b,s.axis,0,w,base-.134,base,-d,0,sill);
  const curve=[[0,0],[.017,1.19],[.061,1.61],[.155,1.924],[.302,2.208],
    [.525,2.451],[.8,2.642],[1.115,2.819],[r,2.973]];
  const point=(u,side,[z,y],dr=0)=>at(u,side>0?z-dr:d-z+dr,base+y);
  for(const side of [-1,1]){
    let travel=0;
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],t=curve[i],h=Math.hypot(a[1]-t[1],a[0]-t[0]);
      const tone=side===1?roof:col('#613d34');
      c.slate.quad(point(-.112,side,a),point(w+.112,side,a),point(w+.112,side,t),point(-.112,side,t),
        tone,[[0,travel],[w/1.7,travel],[w/1.7,travel+h/1.93],[0,travel+h/1.93]]);
      travel+=h/1.93;
      for(const u of [-.106,w+.106]){
        beam(c.detail,point(u,side,a),point(u,side,t),.12,.114,trim);
      }
      for(const u of [0,w]){
        const a1=point(u,side,a),a2=point(u,side,t);
        const v=side===1?1:-1;
        const m=at(u,r,base+1.22);
        c.boards.face(a1,a2,m,wood,[[v*(a[0]-r)*.35,a[1]*.44],[v*(t[0]-r)*.35,t[1]*.44],[0,.537]]);
      }
    }
  }
  for(const u of [0,w])
    c.boards.face(at(u,0,base),at(u,d,base),at(u,r,base+1.22),wood,[[0,0],[1,0],[.5,.537]]);
  beam(c.detail,at(-.141,r,base+2.984),at(w+.141,r,base+2.984),.121,.095,roof);
  block(c.detail,f,r-.578,r+.578,base-.02,base+2.145,.031,.108,trim);
  plane(c.detail,f,r-.435,r+.435,base+.121,base+2.011,.123,glass);
  newtownPane(c.glass,f,r-.435,r+.435,base+.121,base+2.011,.135,Math.round(s.y*10),'hall',col('#a3afae'));
  block(c.fine,f,r-.636,r+.636,base+2.115,base+2.205,.071,.179,trim);
  block(c.fine,f,r+.373,r+.409,base+.82,base+1.123,.115,.189,steel);
  for(const t of [.12,.19,.26,.33])plane(c.fine,f,.208,.38,base+t,base+t+.032,.021,trim);
  steps(c,f,r,base,1.32,1.35,{landing:.584,tread:.291,deck:'#583d30',edge:'#795948'});
  sash(c,faceAt(b.p,3,s.y),r,base+.95,1.27,.91,9,{trim});
}

function barnhouse(c,b){
  const s=lot(c,b),{w,d,base,axis}=s,house=s.room(0,w),f=house.faces[1];
  const timber=col(b.wall),roof=col('#51515b'),trim=col('#ceb58e'),high=base+2.75;
  walls(c,s,house,high,timber,'boards');
  hippedRoof(c,c.polygon,house.ring,s.y+high,b.rise,roof,'gable',timber,
    [f.nx,f.nz,'across'],{edgeFaces:true});
  for(const side of [house.faces[0],house.faces[2]]){
    for(let u=.33;u<w-.24;u+=.194)plane(c.fine,side,u,u+.014,base,high-.13,.021,oak);
    for(const u of [2.04,5.89])cottageWindow(c,side,u,base,1.343,1.394,trim,27+Math.floor(u),1);
  }
  const m=d/2;
  for(const x of [m-1.405,m+1.405]){
    block(c.detail,f,x-.695,x+.695,base+.17,high-.26,.021,.092,trim);
    plane(c.detail,f,x-.609,x+.609,base+.256,high-.343,.105,glass);
    newtownPane(c.glass,f,x-.609,x+.609,base+.256,high-.343,.123,Math.round(x*4),'hall',col('#a3afb3'));
    plane(c.fine,f,x-.028,x+.028,base+.256,high-.343,.138,oak);
  }
  door(c,f,m,base,col('#624533'),trim);
  c.detail.face(f.point(.42,high+.013,.321),f.point(d-.42,high+.013,.321),
    f.point(m,high+1.741,.321),glass);
  for(const u of [.42,d-.42])
    beam(c.detail,f.point(u,high,.345),f.point(m,high+1.765,.345),.115,.1,trim);
  beam(c.detail,f.point(m,high,.36),f.point(m,high+1.77,.36),.101,.1,trim);
  block(c.detail,f,.078,d-.078,high-.091,high+.058,.07,.397,oak);
  for(const u of [1.33,3.67])cottageWindow(c,house.faces[3],u,base,.95,1.23,trim,94+Math.floor(u),1);
  chimney(c,axis,2.06,high+.87,-d*.33,1.52,'#5b5854');
}


export function detail(cell,ground,context,plan){
  for(const b of plan.buildings){
    if(!b.custom)continue;
    const c=cell(...b.p[0]);
    if(b.custom==='riverHouse')riverHouse(c,b);
    if(b.custom==='zaCompound')compound(c,b);
    if(b.custom==='logFrame')logFrame(c,b);
    if(b.custom==='campPod')campPod(c,b);
    if(b.custom==='barnhouse')barnhouse(c,b);
  }
  for(const [kind,p] of plan.fences)
    if(kind==='custom')weatheredFence(cell(...p[0]),p);
  // The reservoir west of the rapids uses the local Chusovaya profile.
  // All banks within 500 m of these landings are at -9.60 in west_water.json.
  const level=-9.6;
  kulikovo(cell,context,level);
  privateLandings(cell,context,level);
  oldLanding(cell,context,level);
  apiaries(cell);
  serviceYard(cell);
}
