// Успенский скит. Основные виды и изменения кровли:
// https://uspchus.cerkov.ru/ — поставленная в 2026 году синяя глава.
// https://sobory.ru/article/?object=16247 — стены, алтарь, лавка, звонница.
// https://визитчусовой.рф/chusovskiegorodki — двор с высоты (Д. Бельтюков).
// https://uraloved.ru/chusovskie-gorodki-i-uspenskiy-monastir — лестница и купель.
// Строительные леса на восьмерике временные, старая западная колокольня утрачена.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,label,skin,steps} from './ne_pol_houses.js';
import {survey,body,gable,pane,door,visor,bench,pipe,iron,lime,zinc,pine,glass,charcoal} from './west_uspen_parts.js';

const white=col('#ebe9dd'), chalk=col('#fcf9ea'), pale=col('#cecabc'),
  steel=col('#69747b'), sea=col('#357894'), teal=col('#57a797'),
  lead=col('#474a4d'), gold=col('#e4b765'), soot=col('#34302e');
const {PI,sin,cos}=Math;

function wheel(batch,p,profile,n,paint,phase=0){
  const at=([r,y],i)=>p(r*cos(i*2*PI/n+phase),r*sin(i*2*PI/n+phase),y);
  for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j],ink=col(b[2]??paint);
    for(let i=0;i<n;i++){
      const u=at(a,i),v=at(a,i+1),q=at(b,i+1),r=at(b,i);
      if(!b[0])batch.face(u,v,q,ink);
      else if(!a[0])batch.face(v,q,r,ink);
      else batch.quad(u,v,q,r,ink);
    }
  }
}
function cross(c,p,y,size,paint){
  const pt=(u,h)=>p(0,u*size,y+h*size),ink=col(paint);
  const edge=(l,b,r,t,girth)=>beam(c.b,pt(l,b),pt(r,t),size*girth,size*girth,ink);
  edge(0,-.055,0,1,.064);edge(-.27,.67,.27,.67,.069);
  edge(-.14,.86,.14,.86,.053);edge(-.162,.33,.162,.218,.055);
}
function spire(c,p,y,size,ink){
  wheel(c.b,p,[[.11*size,y],[.15*size,y+.115*size],[.12*size,y+.22*size],[.06*size,y+.28*size]],8,ink);
  cross(c,p,y+.253*size,size,ink);
}

function arc(batch,f,u,y,r,h,d,paint,thick=0){
  const at=(i,a=0)=>f.point(u+(r+a)*cos(i*PI/10),y+(h+a)*sin(i*PI/10),d);
  for(let i=0;i<10;i++){
    if(thick)batch.quad(at(i),at(i+1),at(i+1,thick),at(i,thick),paint);
    else batch.face(f.point(u,y,d),at(i),at(i+1),paint);
  }
}

function roundWindow(c,f,u,y,w,h,ornate=true){
  const p=f.point,r=w/2,t=y+h-r,l=u-r,b=u+r;
  const edge=ornate?.148:.108;
  plane(c.b,f,l,b,y,t,.032,glass);
  arc(c.b,f,u,t,r,r,.032,glass);
  arc(c.detail,f,u,t,r,r,.077,chalk,edge);
  arc(c.fine,f,u,t,r+edge,r+edge,.055,pale,.029);
  for(const a of [l,b]){
    const sign=a===l?-1:1;
    block(c.detail,f,a,a+edge*sign,y-.06,t+.01,0,.104,chalk);
    if(ornate)block(c.detail,f,a-.2,a+.2,t-.064,t+.04,0,.152,white);
  }
  for(const s of [-1,1]){
    const a=u+s*w/6;
    plane(c.detail,f,a-.022,a+.022,y,t,.071,chalk);
    c.fine.quad(p(u,t,.058),p(u+s*.036,t,.058),
      p(u+s*r*.566,t+r*.84,.058),p(u+s*r*.5,t+r*.853,.058),chalk);
  }
  for(const a of [t,t-h*.28,t-h*.47,t-h*.66])
    plane(c.detail,f,l,b,a-.023,a+.023,.063,chalk);
  block(c.detail,f,l-edge-.065,b+edge+.065,y-.125,y-.027,0,.196,chalk);
  if(ornate){
    for(const sign of [-1,1]){
      const corner=u+sign*(r+.278);
      block(c.detail,f,corner-.081,corner+.081,y-.084,t+.36,0,.174,white);
      block(c.detail,f,corner-.132,corner+.132,t+.29,t+.395,0,.206,chalk);
      beam(c.detail,p(corner,t+.38,.114),p(u+sign*.12,t+r+.72,.114),.16,.148,chalk);
    }
    block(c.detail,f,u-.17,u+.17,t+r+.637,t+r+.796,0,.195,white);
  }
}

function whiteWall(c,s,f,h,base=.79){
  skin(c.plaster,f,0,f.length,s.bottom,base,0,'#44403b',2.9,2.9);
  skin(c.plaster,f,0,f.length,base,h,0,white,3.36,3.68);
  block(c.detail,f,-.023,f.length+.023,h-1.03,h-.905,-.04,.145,chalk);
  block(c.detail,f,-.093,f.length+.093,h-.216,h-.055,-.03,.201,chalk);
}
function pilaster(c,s,f,u,w,h){
  block(c.b,f,u-w/2,u+w/2,s.bottom,.79,-.018,.165,soot);
  block(c.b,f,u-w/2,u+w/2,.79,h,-.018,.159,white);
  for(const [a,v] of [[h-.94,.17],[h-.48,.11],[h-.175,.155]])
    block(c.detail,f,u-w/2-.08,u+w/2+.08,a,a+v,-.016,.267,chalk);
}

// Patches of visible brick on the west gable and below the upper cornice.
function worn(c,f,u,y,span,length,d=.021){
  const n=Math.max(7,Math.round(length/.099));
  const taper=i=>.47+.53*sin(PI*(i+.33)/n);
  for(let i=0;i<n;i++){
    const z=y+i*length/n,a=.43+.169*sin(6.85*i+u),w=(.041+.287*Math.abs(cos(2.53*i+taper(i))))*taper(i);
    skin(c.brick,f,u+(a-w)*span,u+(a+w)*span,z,z+.923*length/n,
      d,i%5===0?'#b28063':'#d5c4af',2.36,2.48);
  }
}

function octagon(c,s){
  const p=(a,b,h)=>s.pt(22.67+a,b,h);
  const corner=i=>[22.67+4.46*cos((i+.5)*PI/4),4.46*sin((i+.5)*PI/4)];
  const h=17.68;
  for(let i=0;i<8;i++){
    const f=s.wall(...corner(i),...corner(i+1)),a=f.length;
    skin(c.plaster,f,0,a,10.45,h,0,white,3.1,3.24);
    skin(c.brick,f,0,a,h-.63,h-.16,.018,'#aa7557',2.37,2.15);
    block(c.b,f,-.14,a+.14,12.34,12.52,-.09,.243,pale);
    block(c.detail,f,-.045,a+.045,12.56,12.78,-.03,.151,chalk);
    block(c.b,f,-.1,a+.1,h-.99,h-.78,-.05,.176,chalk);
    for(const u of [a*.299,a*.701])roundWindow(c,f,u,12.94,.903,3.37,false);
    const pier=(x,v,y)=>f.point(x,y,v);
    wheel(c.detail,pier,[[.24,12.54],[.24,12.83],[.183,12.89],[.18,16.38],[.235,16.49],[.24,16.77]],8,chalk);
  }
  wheel(c.b,p,[[4.45,h-.2],[4.74,h-.11],[4.82,h+.123],[4.42,h+.26]],8,white,PI/8);
  const dome=[[4.44,h+.21],[4.63,h+.81],[4.69,h+1.36],[4.55,h+2.07],
    [4.24,h+2.74],[3.85,h+3.31],[3.28,h+3.82],[2.48,h+4.08],
    [1.28,h+4.29],[.81,h+4.54],[.47,h+4.94],[.26,h+5.45],[.15,h+5.78]];
  wheel(c.b,p,dome,8,'#1849a8',PI/8);
  for(let i=0;i<8;i++){
    const v=(i+.5)*PI/4;
    const at=([r,y],a)=>p((r+.021)*cos(a),(r+.021)*sin(a),y);
    for(let k=1;k<dome.length;k++){
      const a=dome[k-1],b=dome[k];
      c.detail.quad(at(a,v-.007),at(a,v+.007),at(b,v+.007),at(b,v-.007),col('#4270ac'));
    }
  }
  spire(c,p,h+5.69,1.48,gold);
}

function church(c,b){
  const s=survey(c,b,0,3.23),h=b.height;
  const nave=[5.43,-6.28,17.64,6.28],crossing=[17.64,-7.36,27.7,7.36];
  const main=s.rect(nave),wings=s.rect(crossing);
  for(const i of [0,2]){
    const f=main[i],t=wings[i];
    whiteWall(c,s,f,h);
    pilaster(c,s,f,i===0?.614:f.length-.614,1.224,h);
    for(const u of [2.71,6.14,9.57])roundWindow(c,f,u,2.54,1.293,3.68);
    worn(c,f,i===0?8.1:1.31,1.04,1.74,.93);
    whiteWall(c,s,t,h);
    pilaster(c,s,t,.66,1.32,h);pilaster(c,s,t,t.length-.66,1.32,h);
    const m=t.length/2;
    arc(c.detail,t,m,5.53,2.574,2.47,.063,pale,.246);
    arc(c.detail,t,m,5.54,2.61,2.53,.115,chalk,.23);
    for(const d of [-1,1]){
      const u=m+d*2.74;
      block(c.detail,t,u-.117,u+.117,.83,5.59,0,.132,chalk);
      block(c.detail,t,u-.284,u+.284,5.356,5.487,0,.219,chalk);
      block(c.detail,t,m+d*.103,m+d*2.53,1.258,1.396,0,.095,white);
      roundWindow(c,t,m+d*.908,2.46,1.286,3.73,false);
    }
    block(c.detail,t,m-.116,m+.116,.89,2.34,0,.088,chalk);
    arc(c.detail,t,m,6.707,.511,.505,.087,chalk,.093);
    arc(c.detail,t,m,9.293,.74,.787,.081,pale,.173);
    pipe(c,f,i===0?.153:f.length-.153,.225,.15,h+.124,.153,'#315a53');
  }
  const west=main[3];
  whiteWall(c,s,west,h);
  for(const u of [.81,west.length-.81])pilaster(c,s,west,u,1.62,h);
  worn(c,west,2.35,5.28,1.26,4.21);worn(c,west,8.52,5.35,.84,1.65);
  worn(c,west,9.68,1.16,1.64,1.82);worn(c,west,1.38,1.31,1.07,1.12);
  for(const [x,v] of [[17.64,6.28],[27.7,5.33]]){
    whiteWall(c,s,s.wall(x,-7.36,x,-v),h);whiteWall(c,s,s.wall(x,v,x,7.36),h);
  }
  const end=s.wall(27.69,-5.33,27.69,5.33);
  skin(c.plaster,end,0,10.66,h-.25,h+1.24,0,white);
  const apse=i=>[27.7+5.33*sin(i*PI/9),-5.33*cos(i*PI/9)];
  const edge=i=>s.pt(27.7+5.61*sin(i*PI/9),-5.61*cos(i*PI/9),h-.035);
  for(let i=0;i<9;i++){
    const f=s.wall(...apse(i),...apse(i+1));
    whiteWall(c,s,f,h-.12);
    if(i===2||i===4||i===6)roundWindow(c,f,f.length/2,2.69,1.2,3.43);
    c.b.face(edge(i),edge(i+1),s.pt(27.64,0,h+1.21),col('#355d4e'));
    c.detail.quad(edge(i),edge(i+1),f.point(f.length,h-.22),f.point(0,h-.22),lead);
    if(i%2===0)beam(c.detail,edge(i),s.pt(27.64,0,h+1.21),.041,.047,steel);
  }
  gable(c,s,[5.43,-6.28,27.7,6.28],h,2.94,b.roof,'#958c7b',{edge:'#35483f',skip:[1],over:.41});
  gable(c,s,crossing,h,2.95,b.roof,white,{across:true,edge:'#35483f',finish:'plaster',over:.38});
  pipe(c,main[2],10.73,-2.28,h+.54,h+1.87,.42,white);
  octagon(c,s);
  const porch=[0,-3.23,5.43,3.23],fs=body(c,s,porch,3.18,'#e4dfcf','boards',.207,'#827e73',[1]);
  gable(c,s,porch,3.18,2.59,'#a8b0af','#e9e4d8',{edge:'#9b9f99',skip:[1]});
  for(const k of [0,2,3]){
    const face=fs[k];
    for(let u=.119;u<face.length;u+=.171){
      const t=k===3?3.18+2.594*(1-Math.abs(2*u/face.length-1)):3.18;
      plane(c.detail,face,u-.013,u+.009,.22,t,.011,col('#b2ab96'));
    }
  }
  const f=fs[3];
  door(c,f,3.18,.247,1.39,2.08,'#6f3e34',sea,{double:true});
  steps(c,f,3.18,.25,1.89,1.42,{landing:.64,tread:.31});
  pane(c,f,1.37,1.12,1.076,1.36,sea,{sashes:3,carved:true,civic:true});
  block(c.detail,f,2.882,3.52,3.52,4.28,-.009,.12,lead);
  plane(c.fine,f,2.96,3.46,3.58,4.2,.137,pale);
  plane(c.fine,f,3.184,3.238,3.667,4.072,.146,sea);
  plane(c.fine,f,3.057,3.389,3.93,3.978,.146,sea);
  label(c,f,4.764,2.082,.044,'УСПЕНСКИЙ ХРАМ',1.345,.307,'#366886');
  bench(c,f,6.65,3.1,2.12,teal,false);
}

function monastic(c,b){
  const s=survey(c,b),box=[0,0,8.24,42.06],h=b.height;
  const fs=body(c,s,box,h,b.wall,'plaster',.184,'#b2ad97');
  gable(c,s,box,h,3.45,b.roof,b.wall,{across:true,edge:'#284965',finish:'plaster',
    patches:[[0,12.05,13.16,.49,.76,'#c5cac7'],[1,23.9,24.86,.75,.985,'#bfc5c9']]});
  const trim='#62a5b9';
  for(const k of [0,2]){
    for(const u of [1.51,4.12,6.73])pane(c,fs[k],u,1.03,1.19,1.303,trim,{carved:true,civic:true});
    plane(c.detail,fs[k],3.53,4.71,h+.275,h+1.99,.04,sea);
    plane(c.detail,fs[k],3.66,4.58,h+.37,h+1.85,.062,pine);
  }
  const f=fs[1];
  for(const u of [1.35,9.67,12.84,15.77,18.69,22.28,25.79,28.71,31.68,34.82,38.05])
    pane(c,f,u,1.04,1.156,1.283,trim,{carved:true,civic:true});
  for(let u=1.64;u<=40;u+=3.46)pane(c,fs[3],u,1.04,1.15,1.28,trim);
  door(c,f,40.8,.275,1.19,2.19,'#784e44','#387698');
  steps(c,f,40.8,.273,1.64,1.26,{landing:.79});
  const wing=[8.21,2.59,10.92,8.12],porch=body(c,s,wing,h,b.wall,'plaster',.211,'#8a8673',[3]);
  gable(c,s,[5.18,2.59,10.92,8.12],h,2.39,b.roof,b.wall,{skip:[0],edge:'#284965',finish:'plaster'});
  const ff=porch[1];
  pane(c,porch[0],1.27,1.04,1.09,1.27,trim,{carved:true,civic:true});
  pane(c,porch[2],1.38,1.04,1.09,1.27,trim,{carved:true,civic:true});
  for(const u of [1.014,4.523])pane(c,ff,u,1.04,1.025,1.27,trim,{carved:true,civic:true});
  plane(c.detail,ff,2.42,3.11,4.04,4.73,.02,sea);
  plane(c.detail,ff,2.54,2.99,4.15,4.62,.04,glass);
  door(c,ff,2.767,.486,1.536,2.203,'#7d3f3a','#3282ae',{double:true});
  visor(c,ff,2.767,2.914,2.703,1.23,'#818985');
  steps(c,ff,2.767,.486,2.83,2.4,{landing:.913,tread:.337,deck:'#724e3b',edge:'#94725b',rails:'#464746'});
  bench(c,ff,.844,3.52,2.16,'#499dd1');
  bench(c,ff,4.587,3.49,2.24,'#499dd1');
  // Low wooden platform along the entrance axis.
  const q=ff.point,at=(x,d)=>{
    const [u,,v]=q(x,0,d);return [u,c.at(u,v)+.078,v];
  };
  for(let i=0;i<18;i++){
    const d=1.579+i*.181,colr=i%4===1?'#9b8468':'#84705c';
    c.detail.quad(at(1.48,d),at(4.06,d),at(4.06,d+.17),at(1.48,d+.17),col(colr));
  }
}

function belfry(c,b){
  const s=survey(c,b),fs=s.rect(s.box),h=b.height;
  const center=(u,v,y)=>s.pt(s.w/2+u,s.d/2+v,y),frame=col(b.wall);
  for(const [i,f] of fs.entries()){
    const w=f.length;
    block(c.b,f,-.12,w+.12,s.bottom,.287,-.19,.09,pale);
    block(c.b,f,-.115,.125,.12,h+.055,-.15,.108,frame);
    block(c.b,f,-.169,w+.169,h-.212,h+.052,-.2,.158,frame);
    block(c.detail,f,-.223,w+.223,h+.021,h+.139,-.236,.215,lime);
    const intervals=i===3?[[.073,1.02],[2.51,w-.121]]:[[.085,w-.094]];
    for(const [l,r] of intervals){
      block(c.detail,f,l,r,.955,1.044,-.06,.04,frame);
      const n=Math.round((r-l)/.384);
      for(let k=0;k<n;k++){
        const u=l+(r-l)*k/n,v=l+(r-l)*(k+1)/n;
        for(const sign of [1,-1]){
          const a=sign===1?.32:.975,b=sign===1?.975:.32;
          c.detail.quad(f.point(u,a),f.point(u+.069,a),f.point(v+.069,b),f.point(v,b),chalk);
        }
      }
    }
    for(const k of [0,1]){
      const a=k?w:0,sign=k?-1:1;
      beam(c.detail,f.point(a,h-.91),f.point(a+sign*.78,h-.19),.072,.081,lime);
      for(let r=0;r<3;r++){
        const m=a+sign*(r+.89)*.17;
        c.fine.face(f.point(m-.1,h-.176),f.point(m+.1,h-.176),f.point(m,h-.627+.108*r),white);
      }
    }
  }
  wheel(c.b,center,[[3.038,h+.131],[1.329,h+.552],[.084,h+3.019]],4,'#b0b9ba',PI/4);
  for(const a of [-1,1])for(const d of [-1,1]){
    beam(c.detail,center(a*2.148,d*2.148,h+.147),center(a*.94,d*.94,h+.56),.049,.035,steel);
    beam(c.detail,center(a*.94,d*.94,h+.56),center(a*.055,d*.055,h+3.034),.051,.036,zinc);
  }
  spire(c,center,h+3.01,.682,steel);
  // The larger bell hangs near the western post; smaller ones share a beam.
  beam(c.detail,s.pt(.1,1.21,h-.195),s.pt(s.w-.1,1.21,h-.195),.12,.164,pine);
  for(const [x,scale] of [[.54,1.15],[1.29,.74],[1.82,.59],[2.22,.53],[2.58,.39],[2.87,.347]]){
    const p=(u,v,y)=>s.pt(x+u,1.21+v,h-.22+y*scale);
    wheel(c.detail,p,[[.026,0],[.09,-.117],[.173,-.148],[.226,-.47],[.295,-.558],[.296,-.613],[.25,-.611],[.204,-.5]]
      .map(([r,y])=>[r*scale,y]),10,'#50443a');
    beam(c.fine,p(0,0,-.455),p(0,0,-.679),.05*scale,.05*scale,charcoal);
  }
}

function gatehouse(c,b){
  const s=survey(c,b),fs=body(c,s,s.box,b.height,b.wall,'plaster',.12,'#8b877d'),h=b.height;
  gable(c,s,s.box,h,4.34,b.roof,b.wall,{across:true,edge:'#2c5f88',finish:'plaster',over:.43});
  const f=fs[0],paint=col('#65beb9'),length=f.length;
  const cap=(u,y,w,rise)=>{
    for(const sign of [-1,1]){
      const p=f.point,a=u+sign*w/2;
      const x=u+sign*w*.326;
      c.detail.face(p(a,y,.064),p(u,y,.064),p(u,y+rise,.064),paint);
      c.detail.face(p(a,y,.064),p(x,y+rise*.723,.064),p(u,y+rise,.064),paint);
      beam(c.fine,p(a,y,.085),p(x,y+rise*.72,.085),.072,.07,paint);
      beam(c.fine,p(x,y+rise*.72,.085),p(u,y+rise,.085),.072,.07,paint);
    }
  };
  const u=1.261,t=.166;
  door(c,f,u,t,1.035,1.985,'#8e443d',paint);
  cap(u,t+1.934,1.36,.428);
  arc(c.detail,f,u,t+1.948,.525,.198,.156,col('#8e443d'));
  plane(c.fine,f,u-.364,u-.121,1.34,1.555,.166,pale);
  pane(c,f,3.599,1.02,1.187,1.246,paint,{civic:true});
  cap(3.599,2.266,1.556,.522);
  arc(c.detail,f,3.599,2.267,.552,.278,.143,glass);
  for(const [a,r] of [[1.653,.734],[2.647,.936],[3.644,.761]]){
    plane(c.b,f,a-.301,a+.301,4.194,4.194+r,.03,paint);
    cap(a,4.194+r,.651,.254);
    plane(c.b,f,a-.193,a+.193,4.314,4.194+r,.082,glass);
    arc(c.detail,f,a,4.194+r,.193,.13,.103,glass);
    plane(c.fine,f,a-.203,a+.203,4.18+r,4.203+r,.112,chalk);
  }
  bench(c,f,3.44,.636,1.605,'#594334',false);
  pipe(c,f,length-.065,.062,.074,h+.26,.101,lead);

  // Open pedestrian gate with a little blue roof and a pair of folded
  // yellow leaves. Origin and normal follow the surveyed gatehouse.
  const portal=[-2.995,1.085,-.979,2.346],ink=col('#2e8bc0');
  gable(c,s,portal,2.32,.798,'#2898d1',white,{across:true,over:.211,edge:'#29668b'});
  for(const a of [-2.815,-1.141])block(c.detail,f,a-.081,a+.081,-.25,2.354,-1.861,-1.679,lime);
  for(let a=-1.075;a<.002;a+=.132){
    plane(c.detail,f,a,a+.118,-.14,1.341,-1.75,ink);
    c.detail.face(f.point(a,1.34,-1.75),f.point(a+.118,1.34,-1.75),f.point(a+.06,1.46,-1.75),ink);
  }
  cross(c,(x,v,y)=>s.pt(x-1.992,1.712+v,y),3.113,.39,iron);
  for(const [a,l,r,t] of [[-3.05,1.723,-3.393,3.263],[-6.27,1.723,-6.021,3.287]]){
    const frame=s.wall(a,l,r,t),w=frame.length,paint=col('#c8b343');
    block(c.detail,frame,-.066,.066,-.216,1.958,-.072,.075,lead);
    for(let i=0;i<10;i++){
      const u=w*i/10;
      plane(c.detail,frame,u,u+.094,-.08,1.756+u*.19,.012,paint);
    }
    for(const h of [.326,1.352])plane(c.detail,frame,0,w,h,h+.092,.034,paint);
    beam(c.detail,frame.point(0,1.747),frame.point(w,2.022),.063,.081,paint);
  }
}

function shopHouse(c,b){
  const s=survey(c,b),fs=body(c,s,s.box,b.height,b.wall,'boards',.342);
  gable(c,s,s.box,b.height,3.19,b.roof,'#625040',{edge:'#4d4338'});
  gable(c,s,[1.59,-.071,7.86,s.d/2],b.height,2.84,'#675f58','#695544',
    {across:true,skip:[1],over:.393,edge:'#544338'});
  for(const k of [1,3]){
    const f=fs[k];
    for(const u of [s.d*.293,s.d*.716]){
      pane(c,f,u,3.643,1.12,1.422,'#67a4bb');
      pane(c,f,u*.51+s.d*.252,6.52,1.235,.901,'#7a7269');
    }
  }
  for(const k of [0,2]){
    const f=fs[k];
    for(const u of [1.81,4.292,6.75]){
      pane(c,f,u,3.634,1.09,1.39,'#659bb5');
      if(k===0&&u===4.292)continue;
      pane(c,f,u,.99,1.09,1.387,'#65a1b9');
    }
  }
  pane(c,fs[0],4.741,6.317,1.71,.898,'#786d65',{depth:.102,sashes:3});
  door(c,fs[0],4.292,.412,1.05,2.114,'#75513d',sea);
  visor(c,fs[0],4.292,2.727,1.842,1.26,'#3680ad');
  steps(c,fs[0],4.292,.413,1.8,2.05);
}

function stall(c,b){
  const s=survey(c,b,1),fs=body(c,s,s.box,b.height,b.wall,'plaster',.246);
  const h=b.height,p=s.pt;
  c.b.quad(p(-.42,-.33,h),p(s.w+.41,-.33,h),p(s.w+.41,s.d+.337,h+.375),p(-.42,s.d+.337,h+.375),zinc);
  plane(c.b,fs[0],-.42,s.w+.41,h-.154,h,.33,steel);
  for(const k of [1,3]){
    const f=fs[k];
    c.plaster.face(f.point(0,h-.043),f.point(f.length,h-.043),f.point(k===1?f.length:0,h+.392),
      white,[[0,0],[1,0],[.5,.5]]);
  }
  for(const u of [2.612,5.677])pane(c,fs[0],u,1.014,1.317,1.537,'#4b89ae',{civic:true,carved:true});
  label(c,fs[0],1.282,2.777,.046,'ЦЕРКОВНАЯ',2.323,.249,'#c7c4b4','#273036');
  label(c,fs[0],.892,2.521,.046,'ЛАВКА',1.556,.25,'#c7c4b4','#273036');
  door(c,fs[3],s.d*.509,.27,.946,2.106,'#774737',sea,{glazed:true});
  visor(c,fs[3],s.d*.509,2.554,1.843,1.246,'#387fa9');
  steps(c,fs[3],s.d*.509,.27,1.684,1.742);
}

// Выступающие выпуски брёвен квадратов часовни и купели. Торцы белёные.
function logFrame(c,s,box,y,h,n,paint){
  const faces=s.rect(box),step=(h-y)/n,wall=col(paint),light=col('#f4ead4'),shadow=col('#c8baa5');
  for(const f of faces){
    const p=f.point;
    for(let i=0;i<n;i++){
      const mid=y+(i+.5)*step,w=f.length;
      const row=(a,d)=>[p(-.229,mid+a*step,d),p(w+.229,mid+a*step,d)];
      let prior=row(-.514,-.058);
      for(const [a,d] of [[-.247,.028],[.239,.028],[.516,-.058]]){
        const r=row(a,d);
        c.detail.quad(prior[0],prior[1],r[1],r[0],wall);
        prior=r;
      }
      const at=(u,j)=>p(u+.501*step*cos(j*PI*.25),mid+.501*step*sin(j*PI*.25),.235);
      for(const x of [0,w])for(let j=0;j<8;j++){
        const a=at(x,j),b=at(x,j+1);
        c.detail.face(p(x,mid,.235),a,b,j===5?shadow:light);
        c.fine.quad(a,b,p(x+.501*step*cos((j+1)*PI*.25),mid+.501*step*sin((j+1)*PI*.25),.006),
          p(x+.501*step*cos(j*PI*.25),mid+.501*step*sin(j*PI*.25),.006),j>4?shadow:light);
      }
    }
    skin(c.log,f,0,f.length,y,h,-.066,wall,2.2,2.21);
  }
  return faces;
}

// Щипец с «бочкой» над входом. Ломаная повторяет закруглённый лист железа.
function barrel(c,f,u,start,end,profile,surface,edge,close=false,fill=lime){
  const p=(x,y,d)=>f.point(u+x,y,d);
  for(const side of [-1,1]){
    for(let i=1;i<profile.length;i++){
      const [a,b]=profile[i-1],[r,t]=profile[i];
      const x=a*side,y=r*side,colr=col(surface);
      c.b.quad(p(x,b,start),p(x,b,end),p(y,t,end),p(y,t,start),colr);
      c.detail.quad(p(x,b,end),p(y,t,end),p(y,t-.106,end),p(x,b-.106,end),col(edge));
      if(close){
        const d=end-.245;
        c.boards.quad(p(x,b,d),p(y,t,d),p(y,profile[0][1]-.035,d),p(x,profile[0][1]-.035,d),col(fill),
          [[x/2.3,b/2.3],[y/2.3,t/2.3],[y/2.3,0],[x/2.3,0]]);
      }
    }
  }
}
function chapel(c,b){
  const s=survey(c,b,3),h=b.height;
  const green=col('#108955'),sky=col('#1086bd');
  const sides=body(c,s,s.box,.646,'#a25236','boards',.053,'#6a4b36');
  const walls=logFrame(c,s,[.403,.402,s.w-.403,s.d-.402],.833,h,13,'#9f5130');
  for(const [i,f] of sides.entries()){
    const k=walls[i];
    c.b.quad(f.point(-.086,.647,.08),f.point(f.length+.086,.647,.08),
      k.point(k.length,.884,.036),k.point(0,.884,.036),zinc);
    block(c.b,k,-.437,k.length+.437,h-.124,h+.109,-.08,.442,sky);
    if(i) pane(c,k,k.length/2,1.732,.737,1.158,sky,{sashes:1,depth:.052,carved:true});
  }
  const p=(u,v,y)=>s.pt(s.w*.5+u,s.d*.5+v,y);
  wheel(c.b,p,[[3.391,h+.089],[1.042,h+.769]],4,'#a2aeb3',PI/4);
  for(const a of [-1,1])for(const k of [-1,1]){
    beam(c.detail,p(a*2.393,k*2.393,h+.105),p(a*.736,k*.736,h+.78),.044,.047,steel);
  }
  const u=s.w/2,v=s.d/2,upper=[u-.681,v-.681,u+.681,v+.681];
  logFrame(c,s,upper,h+.708,h+1.59,4,'#9f4f32');
  wheel(c.b,p,[[1.489,h+1.432],[1.5,h+1.576],[.411,h+1.956,'#adb7bd']],4,sky,PI/4);
  wheel(c.b,p,[[.335,h+1.894],[.326,h+2.44],[.436,h+2.51],[.628,h+2.87],[.663,h+3.13],
    [.597,h+3.34],[.356,h+3.693],[.156,h+3.944],[.057,h+4.128]],12,'#b5bbbe');
  for(let i=0;i<6;i++){
    const a=i*PI/3,at=(r,y)=>p(r*cos(a),r*sin(a),h+y);
    beam(c.fine,at(.446,2.536),at(.678,3.096),.027,.025,steel);
    beam(c.fine,at(.678,3.096),at(.16,3.954),.03,.021,steel);
  }
  spire(c,p,h+4.04,.646,chalk);
  const f=walls[0],m=f.length/2;
  door(c,f,m,.88,1.04,1.975,'#5c3829','#2b6754',{depth:.067});
  const landing=1.451,tread=.254,n=5,tip=landing+(n-1)*tread;
  const [x,y,z]=f.point(m,0,tip),drop=(.874-(c.at(x,z)-y))/n;
  for(let i=0;i<n;i++){
    const low=i?landing+(i-1)*tread:0,end=landing+i*tread,top=.874-drop*i;
    block(c.detail,f,m-.702,m+.702,-.561,top-.045,low,end,col('#755238'));
    block(c.detail,f,m-.721,m+.721,top-.045,top,low,end+.024,col('#a37b58'));
  }
  c.collision.flight(f,m-.721,m+.721,landing,tread,.874,drop,n);
  barrel(c,f,m,-.035,1.888,[[1.062,2.61],[.892,2.718],[.904,2.989],[.842,3.255],[.694,3.453],
    [.415,3.686],[.205,3.914],[0,4.119]],zinc,green);
  for(const sign of [-1,1]){
    const a=m+sign*.724;
    block(c.detail,f,a-.048,a+.048,-.18,1.782,.337,1.587,green);
    for(const d of [.431,.956,1.529])block(c.detail,f,a-.062,a+.061,1.681,3.182,d-.051,d+.051,green);
    const p=f.point;
    beam(c.detail,p(a,-.115,tip),p(a,.963,tip),.099,.10,green);
    beam(c.detail,p(a,1.774,1.509),p(a,.965,tip+.145),.099,.122,green);
  }
}

function well(c,b){
  const s=survey(c,b,2),h=b.height,u=s.w*.5;
  const blue=col('#378db8'),dark=col('#435941');
  const fs=logFrame(c,s,[.102,.102,s.w-.102,s.d-.102],.225,h,11,'#44684c');
  const f=fs[0],m=f.length/2;
  for(const a of fs)skin(c.boards,a,0,a.length,s.bottom,.25,.017,'#675340');
  const roof=[[2.663,h],[2.13,h+.234],[1.762,h+.591],[1.523,h+1.144],[1.296,h+1.818],
    [.981,h+2.263],[.523,h+2.728],[0,h+3.183]];
  barrel(c,f,m,-s.d-.285,.393,roof,'#929997',iron,true,'#9e7450');
  barrel(c,fs[2],m,.006,.392,roof,'#969b96',iron,true,'#866044');
  // Timber veranda above the return landing of the hillside flight.
  const l=-1.33,r=f.length+.24;
  block(c.b,f,l,r,-.47,.243,.057,2.69,col('#735942'));
  skin(c.plaster,f,l,r,-1.95,.12,2.72,'#8d9893');
  block(c.detail,f,l-.032,r+.029,.236,.341,.024,2.753,col('#ad9278'));
  c.collision.flight(f,l,r,2.754,.31,.341,0,1);
  for(let i=1;i<16;i++){
    const d=.17*i;
    c.fine.quad(f.point(l,.344,d),f.point(r,.344,d),f.point(r,.344,d+.01),f.point(l,.344,d+.01),col('#735942'));
  }
  for(const [a,z] of [[l,.08],[l,1.348],[l,2.688],[m-.915,2.688]]){
    block(c.detail,f,a-.056,a+.056,.302,1.337,z-.054,z+.054,dark);
  }
  for(const y of [.91,1.343]){
    block(c.detail,f,l-.062,l+.062,y-.042,y+.057,.064,2.734,dark);
    block(c.detail,f,l,m-.915,y-.042,y+.057,2.64,2.736,dark);
  }
  for(const sign of [-1,1]){
    const a=m+.842*sign;
    block(c.detail,f,a-.074,a+.074,.32,1.493,.088,1.134,pine);
    for(const d of [.167,1.04])block(c.detail,f,a-.065,a+.065,1.476,2.564,d-.061,d+.061,pine);
  }
  barrel(c,f,m,.043,1.418,[[1.372,2.417],[1.062,2.533],[.878,2.746],[.781,3.281],
    [.584,3.686],[.251,4.016],[0,4.247]],zinc,blue,true,'#2e88ae');
  for(let i=0;i<12;i++){
    const y=2.475+.142*i,half=[1.17,.961,.852,.812,.793,.751,.715,.655,.597,.477,.335,.181][i];
    plane(c.fine,f,m-half,m+half,y,y+.019,1.189,col('#215a71'));
  }
  door(c,f,m,.353,1.16,1.923,'#6e4735','#916641',{depth:.067,glazed:true});
  plane(c.fine,f,m-1.517,m-1.071,1.69,2.031,.252,col('#b59068'));
  // Blue plank siding on the flank visible from the last turn.
  const side=fs[1];
  skin(c.boards,side,.235,side.length-.165,-.45,2.367,.114,'#287aac',2.1,2.18);
  pane(c,fs[3],fs[3].length*.49,1.181,.674,.828,'#9f8060',{depth:.073});
  // A small two-line sign on the outer rail marks the side flight.
  const mid=(l+m-.915)/2;
  label(c,f,mid,1.197,2.744,'НАБОР',.828,.229,'#e1d3bd','#903c36');
  label(c,f,mid,.97,2.744,'ВОДЫ',.828,.228,'#e1d3bd','#903c36');
  const arrow=col('#ac5542');
  plane(c.fine,f,mid-.738,mid-.486,1.041,1.136,2.768,arrow);
  c.fine.face(f.point(mid-.889,1.088,2.77),f.point(mid-.702,.973,2.77),f.point(mid-.702,1.206,2.77),arrow);
  return f.point(m,.341,2.745);
}

function stele(c,b){
  const s=survey(c,b),f=s.rect(s.box)[0],m=s.w/2,h=b.height,p=f.point;
  const stone=col('#30373a'),etch=col('#c2cbca');
  block(c.b,f,0,s.w,s.bottom,.136,-s.d,.016,pale);
  block(c.b,f,.13,s.w-.13,.136,.224,-s.d+.068,-.068,steel);
  block(c.b,f,m-.536,m+.536,.211,h,-s.d+.212,-.224,stone);
  block(c.detail,f,m-.545,m+.545,h-.041,h,-s.d+.211,-.214,iron);
  // Белые силуэты на тёмной плите. На дальнем снимке различимы лебеди,
  // штрихи центрального рисунка и контур лодки, мелкий текст не читается.
  const stroke=(points,w=.026,ink=etch)=>{
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i],l=Math.hypot(x-u,y-v);
      const a=(y-v)*w/(l*2),t=(u-x)*w/(l*2);
      c.detail.quad(p(m+x-a,y-t,-.205),p(m+x+a,y+t,-.205),p(m+u+a,v+t,-.205),p(m+u-a,v-t,-.205),ink);
    }
  };
  const swan=(x,y,k)=>{
    const at=(u,v)=>[x+u*k,y+v*k];
    const contour=[[.03,.218],[.077,.26],[.126,.26],[.163,.215],[.154,.157],[.102,.085],[.136,.034]];
    stroke(contour.map(q=>at(...q)),.034*k,lime);
    for(const [a,z,u,v] of [[.076,.027,.314,.169],[.113,.01,.339,.063],[.137,.028,.227,.196]]){
      const vertex=(i,j)=>p(m+x+i*k,y+j*k,-.202);
      c.detail.face(vertex(a,z),vertex(u,v),vertex(.236,-.017),chalk);
    }
    stroke([at(.091,.041),at(.131,-.008),at(.265,-.016),at(.333,.022)],.026*k);
  };
  swan(-.5,.559,1.21);swan(-.173,.493,.972);swan(.071,.692,1.14);
  for(const y of [.332,.412,1.13])stroke([[-.436,y],[-.301,y+.032],[-.18,y],[-.057,y+.035],[.146,y],[.274,y+.026],[.454,y]],.013);
  stroke([[-.46,1.449],[-.306,1.246],[.274,1.238],[.459,1.527],[.014,1.43],[-.46,1.449]],.037);
  for(const x of [-.26,-.13,.013,.187])stroke([[x+.166,1.594],[x-.09,1.056]],.021);
  stroke([[.266,1.441],[.266,2.769],[-.191,2.951],[-.321,2.923],[-.178,2.788],[.26,2.691]],.026);
  stroke([[.187,2.604],[-.269,2.489],[-.388,2.222],[-.411,1.822],[-.031,1.74],[.211,1.872],[.187,2.604]],.037);
  for(const r of [.175,.123,.044])stroke(Array.from({length:15},(_,i)=>[-.096+r*cos(i*PI/7),2.229+r*sin(i*PI/7)]),.025);
  const frame=s.wall(-3.986,-.85,-2.756,-1.302);
  const y=Math.max(...[0,frame.length].map(u=>{const [x,o,z]=frame.point(u,0);return c.at(x,z)-o}));
  for(const u of [.065,frame.length-.065])block(c.detail,frame,u-.042,u+.042,y-.741,y+1.794,-.04,.043,iron);
  block(c.b,frame,0,frame.length,y+.944,y+1.809,-.036,.073,col('#305675'));
  for(let i=0;i<5;i++)plane(c.fine,frame,.063,frame.length-.083-(i%3)*.12,y+1.109+.131*i,y+1.141+.131*i,.08,white);
}

// По старым фотографиям ступени к источнику бетонные, поручень деревянный.
// Высоты снимаем с той же модели земли, по которой идёт посетитель.
// В конце спуска лестница снова поднимается к настилу перед купелью.
function staircase(cell,ground,path,wood,landing,turn){
  let route=path;
  if(landing)route=path.slice(0,-2).concat([[landing[0],landing[2]]]);
  const w=wood?1.365:1.666,edge=wood?col('#6f5137'):col('#a39884');
  const colors=wood?['#8c6749','#9f7d58','#8a6d4e']:['#c6bcaa','#cec5b4','#b6af9e'];
  // Both directions share one level at an elbow. On the reverse bends the
  // outer corners can otherwise sample markedly different sides of the hill.
  const joints=route.map(([x,z],i)=>{
    let y=ground.heightAt(x,z);
    for(const q of [route[i-1],route[i+1]]){
      if(!q)continue;
      const dx=q[0]-x,dz=q[1]-z,l=Math.hypot(dx,dz);
      for(const u of [-.49,.49])y=Math.max(y,ground.heightAt(x+u*w*dz/l,z-u*w*dx/l));
    }
    return y+.118;
  });
  let previous;
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[ex,ez]=route[i];
    const len=Math.hypot(ex-x,ez-z),nx=(z-ez)/len,nz=(ex-x)/len;
    const xy=(u,q)=>[x+nx*u+nz*q,z+nz*u-nx*q];
    const c=cell(x,z),f=wallFrame(xy(-w/2,0),xy(w/2,0),0),p=f.point;
    const isLast=landing&&i===route.length-1;
    const raw=q=>Math.max(...[-.49,0,.49].map(t=>ground.heightAt(...xy(w*t,q))))+.118;
    const start=joints[i-1]-raw(0),finish=joints[i]-raw(len),bend=Math.min(len/2,1.36);
    const base=q=>{
      const y=raw(q)+start*Math.max(0,1-q/bend)+finish*Math.max(0,1-(len-q)/bend);
      if(turn&&i===1)return y+(turn[1]-y)*Math.max(0,1-q/3.141);
      const factor=isLast?Math.max(0,1-(len-q)/3.25):0;
      return factor?y+(landing[1]-y)*factor:y;
    };
    const stations=[0];
    function divide(a,b){
      if(b-a>.83||(b-a>.228&&Math.abs(base(a)-base(b))>.154)){
        const m=(a+b)/2;
        divide(a,m);divide(m,b);
      } else stations.push(b);
    }
    divide(0,len);
    for(let j=1;j<stations.length;j++){
      const a=stations[j-1],b=stations[j],m=(a+b)/2;
      const y=Math.max(base(a),base(m),base(b))+.015;
      const frame=wallFrame(xy(-w/2,a-.006),xy(w/2,a-.006),y);
      c.collision.flight(frame,0,w,b-a+.012,.3,0,0,1);
      const fill=col(colors[(j+2*i)%3]);
      const end=b+.008;
      c.detail.quad(p(0,y,a),p(w,y,a),p(w,y,end),p(0,y,end),fill);
      for(const q of [a,b]){
        c.detail.quad(p(0,y,q),p(w,y,q),p(w,y-.37,q),p(0,y-.37,q),edge);
      }
      for(const u of [0,w]){
        const low=Math.min(ground.heightAt(...xy(u-w/2,a)),ground.heightAt(...xy(u-w/2,b)),y-.299)-.113;
        c.detail.quad(p(u,y,a),p(u,y,b),p(u,low,b),p(u,low,a),edge);
      }
    }
    // Leave a break in the main handrail at the right turn down to the water.
    const span=isLast?len-1.872:len;
    const n=Math.ceil(span/2.406),u=w-.059;
    for(let k=0;k<=n;k++){
      const q=span*k/n,y=base(q),top=p(u,y+.916,q);
      const [X,,Z]=p(u,y,q);
      beam(c.detail,[X,Math.min(y,ground.heightAt(X,Z))-.142,Z],top,.049,.048,wood?pine:lead);
      if(previous)beam(c.detail,previous,top,.082,.096,wood?pine:col('#786752'));
      previous=top;
    }
  }
}

function railAlong(cell,ground,path){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/1.926);
    const c=cell(...a),ink=col('#607346');
    let old;
    for(let j=0;j<=n;j++){
      const t=j/n,x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t,y=ground.heightAt(x,z);
      beam(c.detail,[x,y-.112,z],[x,y+1.119,z],.093,.092,pine);
      if(old)for(const h of [.57,1.008])beam(c.detail,[old[0],old[1]+h,old[2]],[x,y+h,z],.06,.102,ink);
      old=[x,y,z];
    }
  }
}

function courtyard(cell,ground){
  const center=(u,v)=>[u-43500,v+8500];
  const c=cell(...center(169,373));
  const at=(u,v,h=0)=>{
    const [x,z]=center(u,v);
    return [x,ground.heightAt(x,z)+h,z];
  };
  // Wooden wicket at the right turn below the altar.
  const a=center(206.405,400.697),b=center(208.436,399.487);
  const f=wallFrame(a,b,ground.heightAt(...center(207.432,400.086))),p=f.point,w=f.length;
  for(const v of [0,w]){
    block(c.detail,f,v-.079,v+.079,-.54,2.034,-.074,.072,pine);
    beam(c.detail,p(v,2.008),p(w/2,2.962),.154,.137,pine);
    beam(c.detail,p(v,1.559),p(v===0?.421:w-.421,2.34),.086,.083,pine);
  }
  block(c.detail,f,-.125,w+.125,1.998,2.103,-.052,.051,pine);
  for(const [x,z,angle,l] of [[153.51,367.39,62.7,4.2],[159.11,366.68,63.5,10.62],
    [165.63,378.56,63.5,4.3],[168.623,386.658,-16.1,9.246],[170.764,381.134,-16.1,7.034]]){
    const sx=cos(angle*PI/180),sz=sin(angle*PI/180);
    for(let k=0;k<l;k+=.436){
      const v=.263*sin(k*26.31),u=x+sx*k-sz*v,t=z+sz*k+sx*v;
      const h=.208+.083*sin(3.72*k);
      const color=col(['#dfaa44','#a05157','#e5d7bb','#c66b77'][Math.floor(k*2.4)%4]);
      for(let i=0;i<3;i++){
        const a=i*2.095;
        c.fine.face(at(u+.19*cos(a),t+.19*sin(a)),at(u+.21*cos(a+1.966),t+.21*sin(a+1.966)),at(u,t,h),
          i===1?col('#738949'):col('#506840'));
        c.fine.face(at(u+.114*cos(a),t+.114*sin(a),h-.07),at(u+.119*cos(a+1.961),t+.119*sin(a+1.961),h-.07),
          at(u,t,h+.068),color);
      }
    }
  }
  const l=center(168.29,380.06),r=center(170.443,379.49);
  const side=wallFrame(r,l,ground.heightAt(...l));
  bench(c,side,side.length*.5,.36,2.19,'#5b95a0');
  const gate=wallFrame(center(140.22,345.21),center(139.4,343.72),ground.heightAt(...center(139.81,344.46)));
  for(const u of [.05,gate.length-.05])block(c.detail,gate,u-.035,u+.035,-.29,1.921,-.046,.045,iron);
  block(c.detail,gate,0,gate.length,.864,1.866,-.05,.055,iron);
  plane(c.detail,gate,.046,gate.length-.046,.91,1.821,.063,white);
  label(c,gate,gate.length/2,1.674,.071,'УСПЕНСКИЙ СКИТ',1.371,.188,'#30647c');
  for(let j=0;j<5;j++)plane(c.fine,gate,.17,gate.length-.15-(j%3)*.099,1.063+j*.088,1.084+j*.088,.086,steel);
  railAlong(cell,ground,[[199.61,525.107],[203.641,527.143],[208.61,524.04],[211.88,520.79],[213.85,518.03]].map(a=>center(...a)));
  railAlong(cell,ground,[[313.22,380.12],[315.72,379.94],[318.28,379.42]].map(a=>center(...a)));
}

export const skit={church,monastic,belfry,gatehouse,shopHouse,stall,chapel,well,stele};
export function landscape(cell,ground,plan,landing){
  for(const [i,path] of (plan.stairs??[]).entries())staircase(cell,ground,path,i!==0,i===0?landing:null,i===2?landing:null);
  courtyard(cell,ground);
}
