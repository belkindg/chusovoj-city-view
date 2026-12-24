// Митейная гора. Пропорции построек по фотографиям и обмерам кровель.
// Церковь Всех Святых https://sobory.ru/article/?object=21209
// Ворота и стены https://sobory.ru/article/?object=16186
// Скит праведной Анны https://solikamsk-eparhia.ru/eparhia/monasterium/?id=22920
// Весь двор с востока https://визитчусовой.рф/chusovskiegorodki
import {block,plane} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {col,steps,skin} from './ne_pol_houses.js';
import {arch,archPane,body,cross,door,flower,gold,grid,ivory,metal,oak,onion,paper,
  rail,roof,roundel,site,slate,stone,tent,volume,zinc} from './west_nikif_shapes.js';

const lime=col('#f7f3e7'),cream=col('#efe8d9'),cornice=col('#e0dbc9'),
  windowShade=col('#495053'),iron=col('#423e38'),tin=col('#939fa9'),roofEdge=col('#69777f'),
  brass=col('#9a8258'),brassDark=col('#735b3c'),rose=col('#e8cabe');

function ledge(s,box,y,w,h,paint=ivory){
  const [a,b,l,r]=box;
  volume(s,[a-w,b+w,l-w,r+w],y,y+h,paint);
}

function square(cx,cz,w){
  const a=w*.5;
  return [cx-a,cx+a,cz-a,cz+a];
}

function bell(s,x,z,y,h,paint=brassDark){
  const {c}=s,[u,v]=s.q(x,z),at=s.y+y;
  const profile=[[0,.069],[.19,.085],[.27,.165],[.64,.22],[.77,.264],[.92,.376],[1,.382]];
  for(let i=1;i<profile.length;i++){
    const [a,r]=profile[i-1],[b,t]=profile[i];
    shell(c.detail,u,v,at-h*b,at-h*a,h*t,h*r,i===6?brass:paint,12);
  }
  disc(c.detail,u,v,at-h,h*.36,iron,12);
  shell(c.detail,u,v,at-h*1.113,at-h*.971,.052*h,.062*h,brass,8);
}

function openBell(s,u,v,y,w,pillar,under,rise,h,paint){
  const {c,p}=s,area=square(u,v,w),fs=s.fs(area),half=w/2;
  for(const a of [-half,half-pillar]){
    for(const b of [-half,half-pillar]){
      const box=[u+a,u+a+pillar,v+b,v+b+pillar];
      volume(s,box,y,y+h,paint);
      ledge(s,box,y+under-.29,.061,.086,cornice);
      ledge(s,box,y+under-.141,.107,.15,paper);
    }
  }
  for(const f of fs){
    arch(c,f,half,w-2*pillar,y+under,rise,y+h,pillar,paint,ivory,0,.115);
    const railY=y+Math.min(.85,h*.26);
    for(const ht of [y+.145,railY])
      beam(c.detail,f.point(pillar,ht,-.14),f.point(w-pillar,ht,-.14),.053,.068,iron);
    for(let i=1;i<11;i++){
      const x=pillar+i*(w-2*pillar)/11;
      beam(c.fine,f.point(x,y+.12,-.142),f.point(x,railY,-.142),.023,.028,iron);
    }
  }
  const levels=y+under+.09;
  beam(c.detail,p(u-half,v,levels),p(u+half,v,levels),.166,.176,iron);
  beam(c.detail,p(u,v-half,levels),p(u,v+half,levels),.166,.176,iron);
  bell(s,u,v,levels,h*.371);
  for(const sign of [-1,1])bell(s,u+sign*.248*w,v,levels,h*.181,brass);
  ledge(s,area,y+h-.057,.117,.16,paper);
  ledge(s,area,y+h+.105,.205,.091,cornice);
  ledge(s,area,y+h+.192,.277,.154,ivory);
}

// Folded tin on the square spire, diamond joints on the front four faces.
function spire(s,u,v,y,w,h,paint,taper=.18,pattern=true){
  const {p,c}=s;
  tent(s,u,v,w,w,y,y+h,paint,taper);
  if(!pattern)return;
  for(const f of s.fs(square(u,v,w))){
    const at=(x,z)=>f.point(w*.5+x,y+h*z,.017-.5*w*(1-taper)*z);
    const slope=.5*w*(1-taper);
    for(const sign of [-1,1]){
      // Clip the oblique seams at each hip.
      const k=.89*h;
      for(let a=-w*.5+.24;a<k+w*.5;a+=.83){
        const lo=Math.max(0,(a-w*.5)/(k-slope)),hi=Math.min(1,(a+w*.5)/(k+slope));
        if(hi>lo+.012)beam(c.fine,at(sign*(a-k*lo),lo),at(sign*(a-k*hi),hi),.014,.018,roofEdge);
      }
    }
  }
}

function relief(c,f,u,h,w,depth=.035){
  // Trefoil-like plaster frames above the paired nave windows.
  const r=w*.228,q=r*.84;
  for(const x of [u-w*.24,u+w*.24]){
    for(let i=0;i<7;i++){
      const at=(j,d)=>f.point(x+r*Math.cos(j*Math.PI/7),h+q*Math.sin(j*Math.PI/7),d);
      beam(c.detail,at(i,depth+.079),at(i+1,depth+.079),.078,.086,paper);
      beam(c.fine,at(i,depth+.048),at(i+1,depth+.048),.13,.052,cornice);
    }
  }
  for(const a of [-w*.52,w*.52])
    beam(c.detail,f.point(u+a,h,depth+.082),f.point(u,h+w*.44,depth+.082),.087,.089,ivory);
  block(c.detail,f,u-w*.556,u+w*.556,h-.117,h-.014,depth,depth+.173,cornice);
}

function naveWindow(c,f,u,low,high,w=.71){
  const h=high-low;
  archPane(c,f,u,low,w,h,.092,paper,.044,windowShade,true);
  for(const a of [-.236,.236])
    plane(c.fine,f,u+a*w-.015,u+a*w+.016,low,high-.023,.124,metal);
  for(let j=1;j<12;j++)
    plane(c.fine,f,u-w*.5,u+w*.5,low+j*h/12,low+j*h/12+.024,.134,zinc);
}

function blindFrieze(c,fs,base,h){
  for(const f of fs){
    const left=f.length*.137,right=f.length-left,span=right-left;
    plane(c.detail,f,left,right,base,base+h-.235,.017,cornice);
    plane(c.detail,f,left+.056,right-.056,base+.077,base+h-.235,.023,lime);
    for(let i=0;i<5;i++){
      const x=left+span*(i+.5)/5;
      roundel(c.detail,f,x,base+h-.245,.019,span/10,cornice,8,.287);
      roundel(c.detail,f,x,base+h-.261,.031,span/10-.048,lime,8,.246);
    }
    for(const k of [1,2,3]){
      const a=left+(k-.59)*span*.29,b=a+.209*span;
      plane(c.detail,f,a,b,base+.186,base+h*.492,.034,cornice);
      plane(c.fine,f,a+.042,b-.042,base+.204,base+h*.431,.044,lime);
    }
  }
}

function mainLantern(s,u,v){
  const {c,p,q}=s,[x,z]=q(u,v);
  const at=(i,r)=>q(u+r*Math.cos(Math.PI*(2*i+1)/8),v+r*Math.sin(Math.PI*(2*i+1)/8));
  const foot=10.54,high=13.31;
  for(let i=0;i<8;i++){
    const a=at(i,1.894),b=at(i+1,1.894);
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    const w=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const face=grid(c,...a,angle,s.y).line(0,0,w,0);
    skin(c.plaster,face,0,w,foot-.56,high,0,lime);
    const mid=w*.5;
    block(c.detail,face,mid-.48,mid+.48,foot+.287,high-.19,.01,.06,paper);
    plane(c.detail,face,mid-.398,mid+.398,foot+.37,high-.3,.07,windowShade);
    for(let j=-1;j<=1;j++)plane(c.detail,face,mid+j*.206-.014,mid+j*.206+.014,foot+.37,high-.31,.097,zinc);
    for(let j=1;j<10;j++)plane(c.fine,face,mid-.4,mid+.4,foot+.35+j*.218,foot+.383+j*.218,.103,zinc);
    block(c.detail,face,-.052,w+.052,high-.21,high-.062,.009,.193,paper);
  }
  for(const [y0,y1,r0,r1,paint]of [[13.18,13.3,1.92,2.14,cornice],[13.3,13.54,2.14,2.1,gold],
    [13.54,13.77,2.1,1.86,gold],[13.77,13.98,1.86,2.05,gold],[13.98,14.32,2.05,2.236,gold],
    [14.32,14.8,2.236,2.23,gold],[14.8,15.17,2.23,2.02,gold],[15.17,15.4,2.02,1.64,gold],
    [15.4,15.72,1.64,.931,gold],[15.72,16.02,.931,.43,gold],[16.02,16.425,.43,.106,gold]]){
    shell(c.b,x,z,s.y+y0,s.y+y1,r0,r1,paint,12);
    if(y1<15.3)shell(c.detail,x,z,s.y+y1-.018,s.y+y1+.012,r1+.025,r1+.021,brass,12);
  }
  shell(c.b,x,z,s.y+16.39,s.y+16.6,.151,.069,gold,9);
  cross(s,u,v,16.565,1.13);
}

function apse(s,center,width){
  const {c,p,line}=s;
  const outline=[[21.036,center-width],[22.26,center-width],[23.85,center-width*.49],
    [23.85,center+width*.49],[22.26,center+width],[21.036,center+width]];
  const apex=p(20.115,center,6.34);
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i],f=line(...a,...b);
    skin(c.plaster,f,0,f.length,s.bottom,.421,.008,cream);
    skin(c.plaster,f,0,f.length,.417,4.087,0,lime);
    for(const y of [1.411,3.912])block(c.detail,f,-.055,f.length+.055,y,y+.102,-.02,.152,paper);
    if(i===1||i===5)naveWindow(c,f,f.length*.5,1.72,3.42,.58);
    const at=([x,z])=>p(20.86+(x-20.86)*1.079,center+(z-center)*1.09,4.12);
    c.slate.face(at(a),at(b),apex,tin,[[0,0],[f.length/2.8,0],[f.length/5.6,1.43]]);
    beam(c.b,at(a),at(b),.102,.136,roofEdge);
    beam(c.detail,at(a),apex,.051,.071,zinc);
  }
}

function entrance(s,m){
  const {p,c}=s;
  const box=[1.53,3.723,m-2.258,m+2.258];
  const fs=body(s,box,4.64,lime,'plaster',.408,cream,[1]);
  roof(s,box,4.614,1.49,tin,{over:.175,endOver:.225,gable:lime,gableMaterial:'plaster',fascia:ivory,seam:.51,skip:[1]});
  for(const i of [0,2])naveWindow(c,fs[i],i===0?.913:1.28,1.46,3.292,.88);
  const f=fs[3],u=f.length*.5;
  door(c,f,u,1.146,1.861,2.22,'#624b3c',ivory);
  archPane(c,f,u,4.82,.399,.55,.19,ivory,.036,'#98664a',false);
  const w=4.14,l=-1.049,r=1.531,wall=.388;
  const portal=s.fs([l,r,m-w/2,m+w/2]);
  const a=portal[3];
  for(const x of [0,w-wall])block(c.b,a,x,x+wall,s.bottom,4.089,-wall,0,lime);
  arch(c,a,w/2,w-2*wall,2.446,1.369,4.06,wall,lime,ivory,0,.074);
  for(const i of [0,2]){
    const t=portal[i],x=i===0?wall:0;
    const len=r-l-wall,span=(len-.218)*.5;
    arch(c,t,x+span*.5,span,2.155,.58,4.069,wall,lime,ivory);
    arch(c,t,x+len-span*.5,span,2.155,.58,4.069,wall,lime,ivory);
    block(c.b,t,x+span,x+len-span,s.bottom,4.069,-wall,.001,lime);
    const y0=i===0?.87:1.28,y1=i===0?1.28:.87;
    c.b.quad(t.point(x,s.bottom),t.point(x+len,s.bottom),t.point(x+len,y1),t.point(x,y0),lime);
    c.b.quad(t.point(x,s.bottom,-.24),t.point(x+len,s.bottom,-.24),t.point(x+len,y1,-.24),t.point(x,y0,-.24),lime);
    c.b.quad(t.point(x,y0),t.point(x+len,y1),t.point(x+len,y1,-.24),t.point(x,y0,-.24),ivory);
  }
  volume(s,[l-.135,r+.04,m-w*.5-.124,m+w*.5+.124],4.055,4.197,ivory);
  volume(s,[l-.19,r+.045,m-w*.5-.177,m+w*.5+.177],4.196,4.253,tin);
  steps(c,f,u,1.143,2.43,3.29,{landing:.873,tread:.313,deck:'#a8a294',edge:'#c1baaa'});
  for(const v of [m-2.21,m+2.21]){
    beam(c.detail,p(l-.06,v,.027),p(l-.06,v,2.59),.066,.067,iron);
    const [x,z]=s.q(l-.06,v);
    shell(c.detail,x,z,s.y+2.53,s.y+2.98,.108,.19,col('#e8ddb7'),6);
    shell(c.detail,x,z,s.y+2.98,s.y+3.166,.228,.034,iron,6);
  }
}

// North side of the west porch. The sloping cellar hatch, short bench
// and surface conduit are visible below the two belfry windows.
function gardenSide(s){
  const {c,p}=s;
  const l=2.166,r=3.394,v=-.307,back=1.571;
  const front=s.line(l,v,r,v);
  block(c.detail,front,0,r-l,s.bottom,.587,v-back,0,cream);
  for(const u of [l,r]){
    c.detail.face(p(u,v,.586),p(u,back,.586),p(u,back,1.281),cream);
  }
  const edge=[p(l-.051,v-.057,.568),p(r+.062,v-.057,.568),
    p(r+.062,back,1.285),p(l-.051,back,1.285)];
  c.detail.quad(...edge,tin);
  for(let i=0;i<4;i++)beam(c.detail,edge[i],edge[(i+1)%4],.047,.058,iron);
  plane(c.detail,front,.34,.88,.095,.485,.037,iron);
  for(let x=.37;x<.86;x+=.096)plane(c.fine,front,x,x+.031,.123,.482,.046,stone);
  const north=s.line(0,0,18,0),u=7.41;
  block(c.detail,north,u-.308,u+.312,.983,1.612,.018,.368,cream);
  plane(c.fine,north,u-.247,u+.218,1.029,1.572,.372,cornice);
  for(const d of [-.153,.178]){
    const a=north.point(u+d,1.008,.324),b=north.point(u+d-.055,.808,.262);
    beam(c.detail,a,b,.044,.036,iron);
    beam(c.detail,b,north.point(u+d-.055,-.066,.284),.047,.042,iron);
  }
  // Timber bench on the grass inside the footpath, facing the gallery.
  const h=s.level(3.863,-1.139);
  c.collision.insert([[s.q(2.916,-1.348),s.q(4.816,-1.348),s.q(4.816,-.857),s.q(2.916,-.857)]]);
  for(const a of [3.163,4.563]){
    for(const z of [-1.292,-.974])beam(c.detail,p(a,z,s.level(a,z)-.112),p(a,z,h+.418),.055,.061,iron);
    beam(c.detail,p(a,-.974,h+.355),p(a,-.857,h+.811),.047,.055,iron);
  }
  for(const z of [-1.348,-1.211,-1.074])volume(s,[2.916,4.816,z,z+.115],h+.406,h+.464,oak,c.detail);
  for(const k of [0,1])volume(s,[2.916,4.816,-.942+.044*k,-.892+.044*k],
    h+.548+.151*k,h+.678+.151*k,oak,c.detail);
}

function allSaints(c,b){
  const s=site(c,b),{p,d}=s,m=d/2;
  // The gilded lantern and western belfry separate by 0.68° on the
  // opposite bank and 0.40° in the aerial view. At these sight angles the
  // centres are about twelve metres apart along the measured nave axis.
  const belfry=5.665,lantern=17.615;
  const nave=[belfry-2.354,lantern+3.603,0,d];
  const fs=body(s,nave,6.59,lime,'plaster',.42,cream);
  ledge(s,nave,6.382,.163,.151,paper);
  ledge(s,nave,6.516,.26,.114,cornice);
  roof(s,nave,6.631,1.74,tin,{over:.321,hip:1.47,fascia:roofEdge,material:'metal',seam:.648});
  for(const i of [0,2]){
    const f=fs[i],at=x=>i===0?x:f.length-x;
    for(const x of [.43,4.38,13.563,17.457]){
      const u=at(x);
      block(c.b,f,u-.362,u+.362,.41,6.442,-.04,.112,paper);
      for(const [base,ht,dep]of [[.49,.178,.182],[5.266,.093,.17],[6.169,.132,.214]])
        block(c.detail,f,u-.432,u+.432,base,base+ht,.023,dep,ivory);
    }
    block(c.b,f,0,f.length,1.337,1.439,.025,.137,ivory);
    for(const [j,x]of [2.43,7.452,10.635,15.425].entries()){
      const u=at(x);
      for(const v of j===1?[0]:[-.529,.529])naveWindow(c,f,u+v,1.659,4.322,.674);
      relief(c,f,u,4.735,1.96);
    }
  }
  const bellBox=square(belfry,m,4.71);
  const base=body(s,bellBox,10.068,lime,'plaster',6.51,null);
  blindFrieze(c,base,7.797,1.635);
  archPane(c,base[3],base[3].length/2,7.042,.73,.86,.39,ivory,.055,windowShade,false);
  ledge(s,bellBox,9.785,.116,.127,ivory);
  ledge(s,bellBox,9.917,.188,.138,paper);
  ledge(s,bellBox,10.048,.288,.101,tin);
  openBell(s,belfry,m,10.144,4.039,.884,2.289,1.104,4.037,lime);
  spire(s,belfry,m,14.514,4.784,7.59,tin,.171);
  volume(s,square(belfry,m,.796),22.084,22.549,ivory);
  onion(s,belfry,m,22.473,.763,col('#eac064'),1.151);
  const east=[lantern-3.604,lantern+3.604,.25,d-.25];
  const faces=body(s,east,9.695,lime,'plaster',6.463,null);
  blindFrieze(c,faces,7.72,1.306);
  ledge(s,east,9.51,.104,.101,cornice);
  ledge(s,east,9.627,.161,.106,paper);
  tent(s,lantern,m,7.73,d-.102,9.73,10.779,tin,.414,0,roofEdge);
  mainLantern(s,lantern,m);
  entrance(s,m);
  gardenSide(s);
  apse(s,m,2.88);
  const flue=[10.21,10.76,1.07,1.59];
  volume(s,flue,6.66,8.78,ivory,c.detail);
  ledge(s,flue,8.78,.071,.14,tin);
  // Narrow basement hatch, benches and the side garden under the church.
  const bx=[3.085,4.615,d-.06,d+1.141];
  body(s,bx,.87,cream,'plaster',.12,stone,[0]);
  roof(s,bx,.89,.27,tin,{over:.12,gable:lime});
  for(const x of [8.91,16.27]){
    const z=d+1.04,y=s.level(x,z);
    for(const v of [0,.175,.35])volume(s,[x-1.23,x+1.23,z+v,z+v+.145],y+.435,y+.492,oak,c.detail);
    for(const u of [x-.868,x+.868])beam(c.detail,p(u,z+.253,y-.2),p(u,z+.253,y+.437),.092,.094,iron);
  }
}

function polyWall(s,u,v,r,low,high,paint,decorate){
  const {c,q}=s;
  for(let i=0;i<8;i++){
    const pt=k=>q(u+r*Math.cos((k+.5)*Math.PI/4),v+r*Math.sin((k+.5)*Math.PI/4));
    const a=pt(i),b=pt(i+1),w=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const face=grid(c,...a,Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,s.y).line(0,0,w,0);
    skin(c.plaster,face,0,w,low,high,0,paint);
    decorate?.(face,i,w);
  }
}

function octagonalSpire(s,u,v,y,w,h,paint,finial){
  const {c}=s,[x,z]=s.q(u,v);
  const y0=s.y+y,r=w/2;
  shell(c.b,x,z,y0-.086,y0,r,r,roofEdge,8);
  shell(c.b,x,z,y0,y0+h,r,.072,paint,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI*.25;
    const pt=(ratio,k=0)=>{
      const span=r*(1-ratio)+.072*ratio;
      const angle=a+k;
      return [x+span*Math.cos(angle),y0+h*ratio,z+span*Math.sin(angle)];
    };
    beam(c.detail,pt(0),pt(1),.067,.059,zinc);
    if(h>3.6){
      for(let j=0;j<8;j++){
        const j0=j*.104,j1=(j+1)*.104;
        beam(c.fine,pt(j0),pt(j1,Math.PI*.25),.019,.026,roofEdge);
        beam(c.fine,pt(j1),pt(j0,Math.PI*.25),.019,.026,roofEdge);
      }
    }
  }
  if(finial){
    shell(c.b,x,z,y0+h-.092,y0+h+.31,.123,.03,gold,8);
    beam(c.detail,[x,y0+h+.22,z],[x,y0+h+.86,z],.043,.042,gold);
    c.detail.face([x,y0+h+.83,z],[x,y0+h+.522,z],[x-.65,y0+h+.476,z+.13],gold);
  }
}

function annaGate(c){
  const s=grid(c,-39489,10457.7,114,c.at(-39489,10457.7)),{p}=s;
  const buff=col('#d2b48a'),reddish=col('#b88b67'),paint=col('#843d40');
  const f=s.line(-2.17,-.285,2.17,-.285);
  for(const x of [-2.17,1.371]){
    const q=[x,x+.799,-.285,.285];
    body(s,q,3.73,buff,'brick',.27,'#987557');
    for(let j=0;j<11;j++)volume(s,[x-.023,x+.829,-.301,.298],.299+j*.317,.324+j*.317,reddish,c.detail);
  }
  arch(c,f,2.17,2.742,1.864,1.086,3.73,.57,buff,reddish,0,.269);
  for(let j=0;j<13;j++){
    const loc=(a,t)=>f.point(2.17+(1.364+t)*Math.cos(a),1.867+(1.08+t)*Math.sin(a),.063);
    const a=j*Math.PI/13+.011,b=(j+1)*Math.PI/13-.011;
    c.detail.quad(loc(a,0),loc(a,.248),loc(b,.248),loc(b,0),j===6?cornice:buff);
  }
  for(const direction of [-1,1]){
    const u=direction*1.368;
    // Open gate leaves on the inner side of the arch leave the approach clear.
    const f=s.line(u,-.23,direction*1.072,1.117);
    block(c.detail,f,0,f.length,.025,2.08,-.044,.025,paint);
    for(let j=0;j<8;j++){
      const x=.12+.159*j;
      plane(c.fine,f,x,x+.023,.072,2.054,.04,col('#6f3433'));
    }
    block(c.detail,f,.168,1.05,.956,1.587,.034,.049,paint);
    if(direction>0)block(c.fine,f,.47,1.02,1.681,1.86,.031,.063,brass);
  }
  for(const x of [-.606,.361])volume(s,[x,x+.245,-.271,.26],3.652,4.403,buff);
  arch(c,f,2.17,.724,4.286,.281,4.71,.536,buff,reddish,-.015,.162);
  for(const side of [-1,1]){
    const e=side*2.206,t=side*.5;
    for(const v of [-.277,.268])c.b.face(p(e,v,3.714),p(t,v,3.711),p(t,v,4.422),buff);
    c.b.quad(p(e,-.339,3.739),p(e,.355,3.739),p(t,.355,4.432),p(t,-.339,4.432),roofEdge);
  }
  for(let i=0;i<10;i++){
    const a=(j,k)=>p(.623*Math.cos(j*Math.PI/10),k,4.231+.55*Math.sin(j*Math.PI/10));
    c.b.quad(a(i,-.341),a(i+1,-.341),a(i+1,.304),a(i,.304),slate);
  }
  bell(s,0,-.018,4.479,.61);
  cross(s,0,0,4.739,.466,slate,0);
  // The walled enclosure and small icon recess flank the stone gate.
  const line=s.line(-4.37,-.29,-1.99,-.29);
  skin(c.brick,line,0,line.length,-.3,2.37,0,'#d6b68d',2.3,2.14);
  block(c.detail,line,-.034,line.length+.03,2.338,2.42,-.416,.121,col('#885047'));
  archPane(c,line,1.13,1.04,.6,.855,.12,col('#9f7052'),.061,col('#7b483f'),false);
  roundel(c.fine,line,1.13,1.55,.092,.153,gold);
  roundel(c.fine,line,1.13,1.516,.101,.113,col('#a65248'));
  for(const [x,z]of [[-2.44,-.66],[-2.98,-.591],[2.52,-.97],[3.15,-.58],[-3.83,-.71],[-4.27,-.67]]){
    const [u,v]=s.q(x,z);
    flower(c,u,v,c.at(u,v),.32,x>0?'#d7565e':'#ffbe48',col('#668454'));
  }
}

function anna(c,b) {
  const s=site(c,b),{w,d,p}=s,m=d/2;
  const box=[0,w-4.88,.16,d-.16];
  const sandstone=col('#dcbd92'),brick=col('#c07a60'),blue=col('#2375ac'),rib=col('#358cc6');
  const fs=body(s,box,4.3,sandstone,'brick',.438,'#9b8068');
  roof(s,box,4.26,1.81,b.roof,{hip:2.64,over:.337,fascia:'#783f38'});
  for(const i of [0,2]){
    const f=fs[i];
    for(const x of [1.92,5.15,8.38,11.61])archPane(c,f,x,1.09,1.17,2.26,.48,ivory,.027,col('#5e6461'));
    for(const y of [.712,3.59,3.83,4.098])plane(c.brick,f,0,f.length,y,y+.143,.025,brick);
  }
  const u=w-4.12;
  const base=[u-2.91,u+2.86,.25,d-.25],front=body(s,base,4.578,sandstone,'brick',.27,'#906f59');
  for(const f of front){
    for(let i=0;i<8;i++)skin(c.brick,f,0,f.length,2.07+i*.277,2.166+i*.277,.036,brick,1.51,1.778);
    block(c.b,f,-.062,f.length+.062,4.108,4.247,.01,.122,brick);
    block(c.b,f,-.09,f.length+.09,4.331,4.492,.01,.221,brick);
  }
  const g=front[1],mid=g.length/2;
  // Projecting blue half-round apse with three stepped archivolts.
  const vault=(j,r,v)=>g.point(mid+r*Math.cos(Math.PI*j/14),1.37+r*Math.sin(Math.PI*j/14),v);
  for(let i=0;i<14;i++){
    c.b.quad(vault(i,2.65,.16),vault(i+1,2.65,.16),vault(i+1,2.65,1.31),vault(i,2.65,1.31),blue);
    c.b.face(g.point(mid,1.37,1.309),vault(i,2.64,1.309),vault(i+1,2.64,1.309),blue);
    for(const r of [2.09,2.25,2.42,2.56])
      beam(c.detail,vault(i,r,1.34),vault(i+1,r,1.34),.116,.127,r>2.5?rib:paper);
  }
  block(c.b,g,mid-2.64,mid+2.64,s.bottom,1.37,0,1.31,sandstone);
  ledge(s,base,4.495,.216,.106,roofEdge);
  polyWall(s,u,m,2.508,4.593,6.36,ivory,(f,i,w)=>{
    const x=w*.5,r=w*.5;
    plane(c.detail,f,x-.094,x+.094,4.989,6.025,.042,col('#41687d'));
    block(c.detail,f,x-.133,x+.133,6.032,6.115,.015,.094,paper);
    for(let j=0;j<10;j++){
      const edge=(k,y,depth)=>f.point(x+r*Math.cos(Math.PI*k/10),y+.55*Math.sin(Math.PI*k/10),depth);
      c.b.face(f.point(x,6.345),edge(j,6.348,0),edge(j+1,6.348,0),paper);
      for(const h of [6.35,6.484])beam(c.b,edge(j,h,.041),edge(j+1,h,.041),.084,.073,h>6.44?rib:cornice);
    }
  });
  // Low spherical cap with bright blue ribs rather than a tall bulb.
  const center=s.q(u,m);
  for(let i=0;i<7;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
    shell(c.b,...center,s.y+6.3+1.592*Math.sin(a),s.y+6.3+1.592*Math.sin(b),2.56*Math.cos(a),i===6?0:2.56*Math.cos(b),blue,16);
    for(let j=0;j<8;j++){
      const t=j*Math.PI*.25;
      const pt=k=>p(u+2.569*Math.cos(k)*Math.cos(t),m+2.569*Math.cos(k)*Math.sin(t),6.304+1.593*Math.sin(k));
      beam(c.detail,pt(a),pt(b),.035,.041,rib);
    }
  }
  cross(s,u,m,7.84,.709,gold);
  annaGate(c);
}

function northGate(c){
  const x=-39283.4,z=10485;
  const s=grid(c,x,z,6,c.at(x,z)),{p,q}=s;
  const buff=col('#baae94'),khaki=col('#9b917e'),beige=col('#d0c1a4');
  const front=s.line(-3.09,-1.276,3.09,-1.276);
  for(const sign of [-1,1]){
    const mid=sign*4.349,box=[mid-1.83,mid+1.83,-1.19,1.19];
    const fs=body(s,box,4.67,buff,'plaster',.1,khaki);
    ledge(s,box,4.475,.06,.132,beige);
    ledge(s,box,4.573,.119,.094,khaki);
    tent(s,mid,0,4.011,2.82,4.661,5.876,slate,.063,1,roofEdge);
    const [x,z]=q(mid,0);
    shell(c.detail,x,z,s.y+5.847,s.y+6.247,.151,.021,gold,8);
    for(const i of [0,2]){
      const f=fs[i],u=f.length*.5;
      if(i===2&&sign>0){
        archPane(c,f,u,1.05,1.01,1.516,.26,beige,.026,windowShade,false);
      }else{
        block(c.detail,f,u-.577,u+.577,-.044,2.507,.021,.111,khaki);
        plane(c.b,f,u-.501,u+.501,-.03,2.424,.126,col('#22352c'));
        block(c.detail,f,u-.033,u+.033,.057,2.446,.103,.161,iron);
      }
      for(const edge of [u-.831,u+.831]){
        const [a,y,b]=f.point(edge,-.16,.178);
        shell(c.b,a,b,y-.21,y+3.28,.185,.186,beige,9);
        shell(c.detail,a,b,y+3.209,y+3.37,.213,.29,cornice,9);
        block(c.detail,f,edge-.344,edge+.344,3.157,3.264,-.011,.475,beige);
      }
      for(let j=0;j<12;j++){
        const at=(i,r,h,d)=>f.point(u+r*Math.cos(Math.PI*i/12),3.256+h*Math.sin(Math.PI*i/12),d);
        for(const [r,h,d,color]of [[.806,.716,.231,khaki],[.892,.834,.295,beige],[1.018,.982,.304,buff]]){
          beam(c.detail,at(j,r,h,d),at(j+1,r,h,d),.102,.107,color);
        }
      }
    }
    const x0=sign*2.503;
    volume(s,[x0-.269,x0+.269,-1.28,1.28],-.729,6.951,buff);
    for(const v of [-1.31,1.31]){
      const [a,b]=q(x0,v);
      shell(c.b,a,b,s.y-.61,s.y+4.927,.191,.191,beige,10);
      shell(c.detail,a,b,s.y+4.918,s.y+5.137,.178,.296,khaki,10);
      volume(s,[x0-.273,x0+.273,v-.319,v+.319],5.127,5.321,beige,c.detail);
      tent(s,x0,v,.69,.69,5.317,5.968,tin);
    }
    // Folded-back open grille. The concrete piers protect the passage.
    const leaf=s.line(x0-sign*.418,-1.09,x0-sign*.556,1.169);
    for(let j=0;j<13;j++){
      const a=j*leaf.length/12;
      beam(c.detail,leaf.point(a,.043),leaf.point(a,3.87),.048,.046,iron);
    }
    for(const h of [.116,1.57,3.674])beam(c.detail,leaf.point(0,h),leaf.point(leaf.length,h),.071,.074,iron);
  }
  arch(c,front,3.09,4.468,4.226,2.059,7.088,2.552,buff,beige,0,.175);
  for(const f of [front,s.line(3.09,1.276,-3.09,1.276)]){
    for(const u of [.356,5.824]){
      block(c.detail,f,u-.309,u+.309,5.138,7.04,-.513,.033,buff);
      for(const y of [5.19,5.527,5.866,6.199,6.521,6.838])plane(c.fine,f,u-.303,u+.303,y,y+.019,.054,khaki);
    }
    for(let j=0;j<20;j++)block(c.fine,f,.056+j*.303,.246+j*.303,6.814,6.971,-.082,.136,col('#a07352'));
  }
  const lid=[-3.12,3.12,-1.371,1.371];
  ledge(s,lid,6.988,.062,.146,beige);
  ledge(s,lid,7.129,.093,.086,tin);
  const stage=square(0,0,3.173);
  const plinth=body(s,stage,9.366,buff,'plaster',7.21,null);
  for(const f of plinth){
    for(const u of [.17,1.033,1.98,3.001])block(c.detail,f,u-.061,u+.061,7.247,8.383,.024,.117,beige);
    plane(c.detail,f,.133,3.046,8.311,8.432,.101,beige);
    for(let j=0;j<11;j++)block(c.fine,f,.053+.289*j,.238+.289*j,9.007,9.213,-.061,.152,khaki);
  }
  ledge(s,stage,9.202,.089,.104,buff);
  ledge(s,stage,9.306,.179,.113,roofEdge);
  polyWall(s,0,0,1.481,9.396,11.886,buff,(f,i,w)=>{
    if(i%2===1)archPane(c,f,w/2,9.54,.592,1.889,.302,beige,.033,iron,false);
    for(const u of [.064,w-.064])block(c.detail,f,u-.064,u+.064,9.404,11.72,-.076,.139,beige);
  });
  for(let j=0;j<3;j++)shell(c.b,x,z,s.y+11.718+j*.145,s.y+11.863+j*.145,1.5+j*.1,1.59+j*.1,j===2?roofEdge:beige,8);
  octagonalSpire(s,0,0,12.125,3.414,4.44,tin,false);
  shell(c.b,x,z,s.y+16.461,s.y+16.764,.224,.091,gold,8);
  cross(s,0,0,16.712,1.236,gold,0);
}

function corner(c,b){
  const s=site(c,b),{w,d}=s,u=w*.5,v=d*.5,small=b.height<4.5,h=b.height;
  const color=small?rose:lime,t=Math.min(w,d);
  const fs=body(s,s.dims,h,color,'plaster',.278,'#857765');
  for(const f of fs){
    const m=f.length/2;
    if(!small){
      for(const x of [m*.447,m*1.553])plane(c.detail,f,x-.052,x+.052,h*.54,h*.54+.611,.026,iron);
      for(let y=.84;y<h-.38;y+=.414)plane(c.fine,f,0,f.length,y,y+.014,.016,cornice);
    }
    block(c.detail,f,-.023,f.length+.023,h-.294,h-.218,-.01,.159,cornice);
  }
  ledge(s,s.dims,h-.204,.111,.127,color);
  ledge(s,s.dims,h-.082,.211,.129,roofEdge);
  tent(s,u,v,w+.448,d+.448,h+.06,h+.349,tin,.576);
  const upper=h+(small?1.17:1.948);
  polyWall(s,u,v,t*.429,h+.251,upper,color,(f,i,w)=>{
    if(i%2===1)plane(c.detail,f,w*.41,w*.59,h+.489,upper-.252,.021,windowShade);
  });
  octagonalSpire(s,u,v,upper-.01,t*1.022,small?2.62:4.85,tin,true);
}

export const masonry={allSaints,anna,corner,northGate};
