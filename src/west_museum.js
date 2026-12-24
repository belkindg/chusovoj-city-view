// Outdoor exhibition in Kuchino. Both yards use map coordinates, not a
// detached copy of the model. Reference photographs and plans are linked
// in west_museum_views. Small fittings and construction heights are estimates.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {col,faceAt,foundation,label,skin,steps} from './ne_pol_houses.js';

const timber=col('#776350'), iron=col('#414644'), zinc=col('#8e928b'),
  glass=col('#465557'), green=col('#265343'), white=col('#e3decc'), stone=col('#78776f');
const xz=a=>[a[0],a[2]];
const mix=(a,b,f)=>a.map((v,i)=>v+f*(b[i]-v));

// Fine rods have a double-sided silhouette. Rails, stair stringers and
// columns use solid sections only near the visitor.
function line(batch,a,b,w,color){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  const offset=len>.01 ? [dz*w*.5/len,0,-dx*w*.5/len] : [w*.5,0,0];
  const side=len>.01 ? [0,w*.5,0] : [0,0,w*.5];
  for(const v of [offset,side]){
    const p=(q,s)=>[q[0]+s*v[0],q[1]+s*v[1],q[2]+s*v[2]];
    batch.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),color);
  }
}

function roof(c,p,y,rise,paint,gable,overhang=.29,standingSeam=true,endOverhang=overhang){
  // p[0]..p[1] and p[3]..p[2] are the two eaves. Using both rather
  // than a bounding rectangle retains the bend in the repair workshop.
  const [a,b,d,e]=p, length=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const width=Math.hypot(a[0]-e[0],a[1]-e[1]),depth=Math.hypot(width*.5,rise);
  const pt=(u,k)=>{const [x,z]=mix(mix(a,b,u),mix(e,d,u),k);return [x,y+rise*(1-Math.abs(1-2*k)),z];};
  const l=-overhang/length, r=1+endOverhang/length, drop=overhang/width,deck=col(paint);
  for(const k of [-drop,1+drop]){
    const start=pt(l,k),end=pt(r,k),ridge=pt(r,.5),top=pt(l,.5);
    c.slate.quad(start,end,ridge,top,deck,[[0,0],[length/3,0],[length/3,depth/3],[0,depth/3]]);
    line(c.b,start,end,.116,timber);
    for(const u of [l,r])line(c.detail,pt(u,k),pt(u,.5),.115,white);
    // Standing seams on the painted roofs. Grey asbestos roofs retain
    // the tighter corrugation of the shared slate material.
    if(standingSeam&&length>5){
      const seams=Math.ceil(length/.76);
      for(let j=1;j<seams;j++){
        const u=j/seams,A=pt(u,k),B=pt(u,.5);
        c.fine.quad(A,B,[B[0],B[1]+.032,B[2]],[A[0],A[1]+.032,A[2]],iron);
      }
    }
  }
  line(c.detail,pt(l,.5),pt(r,.5),.14,deck);
  for(const u of [0,1]){
    const board=gable!=='plaster',batch=board?c.boards:c.plaster;
    const uv=board?[[0,0],[0,width/2.9],[rise/3,width/5.8]]:[[0,0],[width/4,0],[width/8,rise/4]];
    batch.face(pt(u,0),pt(u,1),pt(u,.5),board?col(gable):white,uv);
    if(board&&rise>1.3){
      const a=pt(u?1.001:-.001,.46),b=pt(u?1.001:-.001,.54);
      c.detail.quad([a[0],y+.14,a[2]],[b[0],y+.14,b[2]],
        [b[0],y+.62,b[2]],[a[0],y+.62,a[2]],iron);
    }
  }
}

function walls(c,b,F,low,plinth,finish){
  for(const f of F){
    const w=f.length,h=b.height;
    skin(c.plaster,f,0,w,low,plinth,0,b.id==='137896683'?'#615e58':'#77736b');
    skin(c[finish],f,0,w,plinth,h,0,b.wall,finish==='brick'?2.96:2.73,finish==='log'?2.43:2.27);
    plane(c.detail,f,0,w,h-.14,h,.02,finish==='log'?timber:col('#b6ae9f'));
    if(finish==='log'||finish==='boards'){
      for(const v of [0,w-.20])block(c.detail,f,v,v+.20,plinth,h,-.01,.089,
        finish==='boards'?timber:col('#bcb3a0'));
    }
  }
}

// Timber sash windows with a putty line, shallow sill and, where present,
// a separate metal grille. A dark backing remains at long range.
function windowBay(c,f,u,y,w,h,trim=green,style='sash',d=0){
  const a=u-w*.5,b=u+w*.5,t=y+h;
  plane(c.b,f,a-.08,b+.08,y-.08,t+.08,d+.033,trim);
  plane(c.b,f,a,b,y,t,d+.046,glass);
  newtownPane(c.glass,f,a,b,y,t,d+.057,Math.round(13*u+113*y),style==='office'?'hall':'stair');
  const panes=style==='office'||w<1.15?2:3;
  for(let j=1;j<panes;j++){
    const x=a+w*j/panes;
    plane(c.detail,f,x-.027,x+.027,y,t,d+.072,trim);
  }
  for(const v of style==='sash'?[.34,.68]:[.72]){
    const q=y+h*v;
    plane(c.detail,f,a,b,q-.024,q+.024,d+.077,trim);
  }
  const lip=(v,k)=>f.point(v,y-.055-.035*k,d+.07+.134*k);
  c.detail.quad(lip(a-.14,0),lip(b+.14,0),lip(b+.14,1),lip(a-.14,1),zinc);
  if(style==='bars'||style==='blind'){
    const n=Math.max(4,Math.round(w/.165));
    for(let i=0;i<=n;i++){
      const x=a+i*w/n;
      plane(c.fine,f,x-.014,x+.014,y-.053,t+.053,d+.127,iron);
    }
    for(const v of [.07,.36,.64,.93]){
      const q=y+h*v;
      plane(c.fine,f,a-.056,b+.056,q-.016,q+.016,d+.144,iron);
    }
    if(style==='blind')for(let j=0;j<6;j++){
      const q=y+h*j/6,slat=(v,k)=>f.point(v,q+k*h/7,d+.16+.084*(1-k));
      c.detail.quad(slat(a-.05,0),slat(b+.05,0),slat(b+.05,1),slat(a-.05,1),col('#8c8173'));
    }
  }
}
function door(c,f,u,Y,paint,w=1.13,canopy=true,rail=false){
  const a=u-w*.5,b=u+w*.5,t=Y+2.08;
  block(c.detail,f,a-.09,b+.09,Y-.04,t+.09,-.028,.078,iron);
  plane(c.b,f,a,b,Y,t,.094,col(paint));
  if(w>1.36)plane(c.detail,f,u-.015,u+.015,Y,t,.103,iron);
  block(c.fine,f,a+.118,a+.149,Y+.85,Y+1.09,.093,.172,zinc);
  if(canopy){
    const p=(v,k)=>f.point(v,t+.31-k*.21,k*1.33);
    c.b.quad(p(a-.43,0),p(b+.43,0),p(b+.43,1),p(a-.43,1),col('#785343'));
    line(c.detail,p(a-.43,1),p(b+.43,1),.089,timber);
    for(const x of [a-.25,b+.25])line(c.detail,f.point(x,t-.47,.048),p(x,.81),.085,timber);
  }
  if(Y>.103&&c.collision?.flight)steps(c,f,u,Y,w+.69,rail?2.3:1.42,
    {landing:rail?1.15:.78,rails:rail?'#434945':false});
}

function flight(c,f,u,v,low,high){
  const b=c.detail,p=f.point,n=Math.ceil((high-low)/.185),t=(v-u)/n,rise=(high-low)/n;
  const a=.27,d=1.37;
  for(let i=1;i<=n;i++){
    const y=low+rise*i,x=u+i*t;
    b.quad(p(x-t,y,a),p(x,y,a),p(x,y,d),p(x-t,y,d),iron);
    plane(c.fine,f,x-t,x,y-.038,y,d,zinc);
  }
  for(const j of [a,d]){
    beam(b,p(u,low-.05,j),p(v,high-.05,j),.086,.126,iron);
    for(const k of [.47,.94])line(b,p(u,low+k,j),p(v,high+k,j),.047,iron);
    for(let i=0;i<4;i++){
      const x=u+i*(v-u)/3,y=low+i*(high-low)/3;
      line(b,p(x,y,j),p(x,y+.94,j),.051,iron);
    }
  }
}
function landing(c,f,u,v,y){
  const p=f.point;
  block(c.detail,f,Math.min(u,v),Math.max(u,v),y-.12,y,.012,1.44,iron);
  for(const k of [.45,.94]){
    line(c.detail,p(u,y+k,1.41),p(v,y+k,1.41),.047,iron);
    line(c.detail,p(v,y+k,.054),p(v,y+k,1.41),.047,iron);
  }
  for(const d of [.066,1.41])line(c.detail,p(v,y,d),p(v,y+.94,d),.051,iron);
}

function wornPlaster(c,f,u,y,w,h,d=.012){
  const outline=[[-.48,-.25],[-.21,-.49],[.17,-.37],[.45,-.46],[.37,-.05],[.52,.34],[.124,.37],[-.13,.49],[-.21,.33],[-.47,.41],[-.39,.05]];
  const centre=f.point(u,y,d),edge=outline.map(([x,z])=>f.point(u+w*x,y+h*z,d));
  for(let i=0;i<edge.length;i++)c.fine.face(centre,edge[i],edge[(i+1)%edge.length],col('#c9bda2'));
}
function headquarters(c,b,F,Y){
  const [front,end,rear,north]=F,h=b.height,w=front.length;
  // End the roof at the booth face so its rake clears the top door.
  roof(c,b.p,Y+h,1.36,b.roof,'plaster',.29,true,.012);
  for(const f of F)for(let i=0;i<3;i++){
    const y=h-.25+i*.091;
    block(c.detail,f,-.07,f.length+.07,y,y+.065,.012,.085+.051*i,white);
  }
  for(let i=0;i<12;i++){
    const u=1.87+i*3.36;
    windowBay(c,front,u,4.38,1.42,1.61,white,'office');
    if(i!==6&&i!==7&&i!==10)windowBay(c,front,u,1.13,1.37,1.58,white,'bars');
    windowBay(c,rear,u,4.36,1.39,1.58,white,'bars');
    if(i!==1&&i!==2&&i!==5)windowBay(c,rear,u,1.19,1.36,1.52,white,'bars');
  }
  for(const f of [north,end])for(const u of f===north?[2.48,7.4,12.41]:[3.7,8.12]){
    if(f===north||u>7)windowBay(c,f,u,1.14,1.38,1.56,white,'bars');
    windowBay(c,f,u,4.32,1.44,1.59,white,'bars');
  }
  for(const f of F){
    for(const u of [.21,f.length-.21]){
      const p=f.point;
      line(c.detail,p(u,.42,.09),p(u,h-.13,.09),.093,col('#969482'));
      line(c.detail,p(u,.42,.09),p(u,.19,.43),.093,zinc);
    }
    for(let i=0;i<Math.floor(f.length/3.2);i++){
      const u=1.23+i*3.36;
      wornPlaster(c,f,u,3.77,.56+.34*Math.sin(i+2),.24+.21*Math.sin(3*i));
      wornPlaster(c,f,u+.38,4.11,.41,.116);
      if(i%3!==1)wornPlaster(c,f,u-.5,.65,.55,.22);
    }
  }
  // Sheet canopy with thin tubular posts, twin blue/black doors and plaques.
  for(const u of [23.23,25.96,35.47])door(c,front,u,.199,u===25.96?'#16577e':'#393b39',1.39,false);
  label(c,front,24.61,1.85,.05,'ВС-389/36',1.05,.41,'#782e27','#e9c48a');
  label(c,front,24.61,1.34,.04,'ПЕРМЬ-36',1.14,.5,'#e4d5a7','#333c42');
  label(c,front,23.23,1.59,.124,'МУЗЕЙ',.78,.38,'#d5bd89','#353935');
  const p=front.point;
  c.b.quad(p(-.35,3.45,.02),p(w+.27,3.45,.02),p(w+.27,2.97,2.58),p(-.35,2.97,2.58),iron);
  for(const [d,y]of [[2.52,2.93],[.12,3.42]])line(c.detail,p(-.35,y,d),p(w+.27,y,d),.135,iron);
  for(let i=0;i<11;i++){
    const u=.36+i*(w-.72)/10;
    beam(c.detail,p(u,-.18,2.4),p(u,2.98,2.4),.086,.086,iron);
    line(c.detail,p(u,3.41,.02),p(u,2.92,2.54),.1,timber);
    if(i!==5&&i!==6&&i!==8&&i!==9)line(c.detail,p(u,.99,2.4),p(u+(w-.72)/10,.99,2.4),.055,iron);
  }
  door(c,rear,18.15,.68,'#4f514e',1.28,true,true);
  block(c.detail,rear,3.98,8.06,.02,3.99,-.06,.129,col('#565b5c'));
  plane(c.detail,rear,5.98,6.05,.05,3.97,.145,iron);
  for(const u of [4.14,7.94])for(const y of [.37,3.62])plane(c.fine,rear,u-.14,u+.14,y,y+.081,.159,zinc);
  for(const k of [1.6,1.88])line(c.detail,rear.point(3.8,4.19,.22),rear.point(3.78+k,4.13,.24),.043,iron);
  // Upper booth cantilevered out of the rear corner. Its west windows
  // turn around the projecting end, as on the museum's outdoor photographs.
  const q=end.point,D=16.72;
  block(c.b,end,3.51,14.86,6.89,9.88,-4.43,.076,col('#d8d0b6'));
  block(c.b,end,14.82,D,6.97,9.88,-4.43,.068,col('#d7d0bc'));
  block(c.b,end,3.26,D+.24,9.86,10.03,-4.72,.29,iron);
  const side=wallFrame(xz(q(D,0,0)),xz(q(D,0,-4.43)),Y);
  for(const u of [1.13,3.25])windowBay(c,side,u,7.97,1.91,1.3,white,'office');
  for(const u of [7.26,15.33])windowBay(c,end,u,7.89,u>10?1.83:1.1,1.36,white,'office',.08);
  plane(c.b,end,4.07,5.22,7.06,9.22,.097,col('#995439'));
  for(const u of [10.94,13.64,15.25])wornPlaster(c,end,u,7.47,.61,.34,.089);
  line(c.detail,q(9.21,8.17,.079),q(9.21,8.44,.54),.075,iron);
  block(c.fine,end,9.09,9.34,8.33,8.49,.39,.62,iron);
  line(c.fine,q(9.15,8.1,.11),q(10.31,7.47,.117),.024,iron);
  line(c.fine,q(10.31,7.47,.117),q(12.47,7.15,.117),.024,iron);
  const toe=xz(q(3.16,0,.83));
  flight(c,end,3.16,5.38,c.at(...toe)-Y-.04,2.32);
  flight(c,end,5.38,8.14,2.32,4.69);
  flight(c,end,8.14,5.38,4.69,7.06);
  landing(c,end,8.14,9.25,4.69);
  landing(c,end,5.38,3.81,7.06);
  // Satellite telephone on a steel frame at the roadside end of the porch.
  for(const dx of [-.54,.54])line(c.detail,p(w+.74+dx,-.08,1.58),p(w+.74,2.13,1.58),.075,col('#305681'));
  line(c.detail,p(w+.74,.58,1.58),p(w+.74,2.58,1.58),.104,col('#305681'));
  block(c.detail,front,w+.48,w+.99,.79,1.45,1.46,1.87,col('#316d96'));
  const dish=(u,r)=>p(w+.74+.51*r*Math.cos(u),2.5+.53*r*Math.sin(u),1.65+.22*r*r-.16*r*Math.sin(u));
  for(let i=0;i<16;i++)c.fine.face(dish(0,0),dish(i*Math.PI/8,1),dish((i+1)*Math.PI/8,1),white);
  line(c.fine,dish(0,0),p(w+.74,2.66,2.28),.031,iron);
}

function exhibition(c,b,F,Y){
  const [a,bay,rear,side]=F;
  if(b.id==='137896694'){
    // Low whitewashed brick building and the dark blue door under a hood.
    roof(c,b.p,Y+b.height,2.35,b.roof,'plaster');
    door(c,a,8.7,.26,'#24445f',1.07);
    windowBay(c,a,2.09,.85,1.11,1.53,iron,'blind');
    windowBay(c,a,5.94,1.08,.8,1.3,iron,'bars');
    for(const u of [2.15,6.09,9.95])windowBay(c,rear,u,1.01,.83,1.32,iron,'bars');
    for(const f of [bay,side])for(const u of [3.15,8.29])windowBay(c,f,u,1.53,.66,.91,iron,'bars');
    for(const [u,v]of [[.3,3.25],[4.13,5.83],[6.27,7.36],[9.66,12.38]]){
      skin(c.brick,a,u,v,.24,.4,.014,'#a88567');
    }
    const p=a.point;
    for(const [A,B]of [[[.77,2.15,.091],[.77,3.94,.15]],[[.77,3.94,.15],[.77,4.06,.32]],[[.77,4.06,.32],[.77,3.95,.63]]]){
      line(c.fine,p(...A),p(...B),.045,iron);
    }
    block(c.fine,a,.63,.91,3.83,3.92,.49,.77,zinc);
    return;
  }
  const med=b.id==='137896678',bath=b.id==='137896691',store=b.id==='137896674';
  const course=med?[...b.p.slice(1),b.p[0]]:b.p;
  roof(c,course,Y+b.height,bath?1.77:store?2.37:med?2.23:2.63,b.roof,store?'#c9a776':'#a57b52');
  const row=(f,centres,h=1.56,w=1.4,y=.88)=>{
    for(const u of centres)windowBay(c,f,u,y,w,h);
  };
  if(b.id==='137896673'){
    row(a,[2.26,5.4,8.43,12.5,21.49,25.22,28.67,32.24,35.11],1.68,1.47);
    row(rear,[2.1,5.28,9.07,12.62,16.28,20.78,24.22,27.33,30.49,34.37]);
    row(side,[3.43,10.49]);
    door(c,side,7.55,.25,'#685742');
    door(c,bay,7,.29,'#5d574b',1.45);
  }else if(b.id==='137896684'){
    row(rear,[1.85,7.55,10.4,13.28,16.63,19.77,23.14,25.97,31.52]);
    row(a,[2.67,6.26,9.9,13.39,16.84,21.12,24.21,27.55,30.94]);
    row(bay,[2.44,5.01,9.66]);row(side,[3.08,8.73]);
    for(const u of [4.3,28.62])door(c,rear,u,.32,'#456255');
  }else if(med){
    row(bay,[2.1,5.6,9.41,12.74,19.5,22.31]);
    row(side,[2.01,5.69,8.77,12.49,15.55,19.04,22.76]);
    for(const f of [a,rear])row(f,[2.71,7.04]);
    door(c,bay,15.92,.33,'#516353',1.24);
  }else if(store){
    row(a,[2.65,6.56,10.62,14.15],1.62,1.67);
    row(rear,[2.67,6.78,10.96,14.52],1.62,1.67);
    row(bay,[3.1,10.12,12.97]);row(side,[3.99,10.89]);
    door(c,bay,6.2,.5,'#35654c',1.22,false,true);
  }else{
    row(a,[2.08,9.69,13.83,19.36],.87,1.21,1.53);
    row(rear,[2.81,6.61,11.19,15.36,19.4],.83,1.08,1.56);
    door(c,a,5.79,.33,'#71604f');
    block(c.b,a,18.63,19.48,b.height+1,b.height+2.84,-4.29,-3.51,col('#98725a'));
    block(c.detail,a,18.53,19.58,b.height+2.79,b.height+2.93,-4.37,-3.43,stone);
  }
}

// The detached southern yard has a long log building with white masonry
// piers, shuttered openings and short walled exercise courts on the north.
function southWing(c,b,F,Y){
  const p=b.p;
  roof(c,[p[1],p[2],p[3],p[0]],Y+b.height,2.46,b.roof,'#736052',.29,false);
  for(const i of [0,1,2,3,7]){
    const f=F[i],n=({0:3,1:12,2:3,3:6,7:4})[i],w=f.length/n;
    for(let k=0;k<=n;k++){
      const u=k*w;
      block(c.detail,f,u-.196,u+.196,.26,b.height+.095,-.07,.239,white);
      block(c.detail,f,u-.215,u+.215,-.21,.46,-.087,.25,stone);
      if(k===n)continue;
      if(i===0&&k===1){
        for(const v of [.31,.71])windowBay(c,f,u+w*v,.96,1.09,1.27,timber,'blind');
      }else if(i===1&&k===3||i===3&&k===3||i===7&&k===2){
        const j=i===3?22.68:i===7?12.5:19.25;
        door(c,f,j,.47,'#695947',1.21,false);
      }else if(i!==2||k===1){
        windowBay(c,f,u+w*.48,1.06,1.25,1.24,timber,i===3?'bars':'blind');
      }
    }
  }
  for(let i=4;i<=6;i++)skin(c.plaster,F[i],0,F[i].length,.19,b.height,.03,'#b1ada1');
  block(c.b,F[5],-.11,F[5].length+.11,b.height,b.height+.12,-5.5,.116,zinc);
  for(const u of [3.3,6.63,9.91])block(c.detail,F[5],u-.083,u+.083,b.height+.05,b.height+.25,-5.23,.08,stone);
  for(const u of [10.22,31.39,59.11]){
    block(c.b,F[1],u-.31,u+.31,5.41,6.93,-6.12,-5.56,zinc);
    block(c.detail,F[1],u-.39,u+.39,6.88,7.01,-6.2,-5.5,iron);
  }
}

function stack(c,f,u,d,h){
  const [x,y,z]=f.point(u,0,d);
  shell(c.b,x,z,y-.16,y+h,.37,.265,zinc,10);
  for(let v=1.13;v<h;v+=2.57)shell(c.detail,x,z,y+v,y+v+.1,.407-v*.005,.407-v*.005,iron,10);
  shell(c.b,x,z,y+h-.23,y+h+.1,.34,.34,iron,10);
  disc(c.detail,x,z,y+h+.1,.31,col('#393932'),10);
}

function workshops(c,b,F,Y){
  const p=b.p,h=b.height;
  if(b.id==='1030344801'){
    roof(c,[p[1],p[2],p[5],p[0]],Y+h,3.12,b.roof,'#8d6b50');
    roof(c,[p[2],p[3],p[4],p[5]],Y+h,3.12,b.roof,'#8d6b50');
    const f=F[3];
    door(c,f,11.46,.097,'#684a37',1.2,false);
    windowBay(c,f,6.88,1.41,2.43,1.07);
    windowBay(c,f,15.7,1.44,2.25,1.09);
    plane(c.detail,f,0,f.length,h-.1,h+.074,.052,col('#824d36'));
    for(const i of [0,1,2,4,5]){
      const side=F[i],n=Math.round(side.length/5.48);
      for(let k=0;k<n;k++){
        const u=side.length*(k+.5)/n;
        if(i===1&&Math.abs(u-10.25)<3.48)continue;
        if((i===2||i===4)&&k===n-1){
          const base=c.at(...xz(side.point(u,0,.15)))-Y;
          block(c.b,side,u-1.83,u+1.83,base-.093,3.77,-.02,.075,col('#844a37'));
          for(const x of [u-1.69,u,u+1.69])plane(c.detail,side,x-.05,x+.05,base-.07,3.71,.101,timber);
        }else windowBay(c,side,u,1.46,2.34,1.12);
      }
    }
    door(c,F[1],10.25,.13,'#755f4a',1.39,false);
    for(const i of [2,3,4]){
      const f=F[i];
      for(const u of [0,f.length-.34])block(c.detail,f,u,u+.34,-.04,h,-.02,.095,white);
    }
  }else{
    roof(c,[p[1],p[2],p[3],p[0]],Y+h,1.82,b.roof,'#756555',.29,false);
    door(c,F[0],6.71,.146,'#463d39',1.32,false);
    door(c,F[1],25,.16,'#5c5849',1.39,false);
    for(const f of [F[1],F[3]])for(const u of [2.4,7,11.35,15.57,20.12,24.84]){
      if(f===F[1]&&u>23)continue;
      windowBay(c,f,u,2.2,2.73,1.83,iron);
    }
    for(const u of [2.54,10.61])windowBay(c,F[0],u,1.82,2.24,2.24,iron);
    stack(c,F[3],20.73,1.33,20.24);
    const a=F[3].point;
    for(const u of [15.14,25.23])line(c.detail,a(20.73,13.19,1.33),a(u,5.11,.05),.048,iron);
  }
}

// A separate machinery display, open to the sky on a timber platform.
function sawFrame(c,f){
  const p=f.point,w=f.length;
  block(c.b,f,0,w,-.27,.35,-8.4,0,timber);
  c.boards.quad(p(0,.362),p(w,.362),p(w,.362,-8.4),p(0,.362,-8.4),col('#a09783'),[[0,0],[0,7.5],[3.5,7.5],[3.5,0]]);
  for(const q of [-5.11,-3.79]){
    beam(c.detail,p(1.14,.534,q),p(w-1,.534,q),.12,.17,iron);
    block(c.b,f,8.17,8.67,.49,3.41,q-.16,q+.16,iron);
    block(c.b,f,7.21,8.36,1.13,1.48,q-.18,q+.18,col('#52574a'));
    for(const u of [3.87,5.54,11.23,13.44,15.71])block(c.detail,f,u-.07,u+.07,.55,1.36,q-.08,q+.08,zinc);
  }
  for(const y of [1.56,2.78,3.27])block(c.b,f,8.16,8.66,y-.17,y+.17,-5.35,-3.57,iron);
  for(const u of [3.87,5.54,11.23,13.44,15.71])beam(c.detail,p(u,1.35,-5.72),p(u,1.35,-3.14),.12,.12,iron);
  for(const u of [6.24,9.91]){
    for(const d of [-7.55,-5.86])line(c.detail,p(u,.25,d),p(u,2.66,d),.155,timber);
  }
  c.b.quad(p(6.12,2.56,-7.76),p(10.13,2.56,-7.76),p(10.13,2.86,-5.45),p(6.12,2.86,-5.45),col('#645447'));
}

function auxiliary(c,b,F,Y){
  const [a,bay,rear,side]=F,p=b.p,h=b.height;
  if(b.id==='1030344789'){
    const end=xz(a.point(F[4].length,0));
    roof(c,[p[4],p[5],p[0],end],Y+h,1.67,b.roof,'#947354');
    block(c.b,rear,-.11,rear.length+.11,h-.07,h+.06,-2.76,.16,zinc);
    door(c,side,4.18,.143,'#52694f',1.19,false);
    for(const u of [2.1,5.31,8.67,11.6])windowBay(c,a,u,1.02,1.22,1.32,green);
    for(const u of [2.11,4.8,9.6,13.36,16.32])windowBay(c,F[4],u,.96,1.31,1.36,green);
    windowBay(c,rear,2.36,.91,2.87,1.53,green);
    windowBay(c,side,1.12,.91,1.61,1.53,green);
    return;
  }
  if(b.id==='museumPatio'){
    block(c.b,a,-.11,a.length+.11,h-.07,h+.06,-4.39,.086,zinc);
    for(const u of [2.78,5.56])line(c.detail,a.point(u,h+.087,0),a.point(u,h+.087,-4.32),.12,stone);
    return;
  }
  if(b.id==='137896667'){
    block(c.b,a,-.07,a.length+.07,h-.04,h+.109,-12.65,.095,zinc);
    door(c,a,2.21,.167,'#595743',1.26,false);
    for(const f of [bay,side])for(const u of [2.64,6.15,9.76])windowBay(c,f,u,2.04,1.34,.67,iron,'bars');
    return;
  }
  const along=bay.length>a.length||b.id==='museumPorch';
  roof(c,along?[p[1],p[2],p[3],p[0]]:p,Y+h,Math.min(1.84,(along?a:bay).length*.255),b.roof,'#826246',.19);
  if(b.id==='137896671'){
    for(const u of [1.78,6.16,12.5])door(c,rear,u,.14,'#466f62',1.1,false);
    for(const u of [1.86,5.12,9.09,13.55])windowBay(c,a,u,1.54,1.14,.78,green);
    label(c,rear,3.11,1.9,.05,'ТУАЛЕТ',1.03,.35);
  }else if(b.id==='museumPorch'){
    door(c,a,2.04,.218,'#52493b',1.09,false);
    for(const u of [.681,3.39])windowBay(c,a,u,.94,.68,1.39);
    for(const f of [bay,side])windowBay(c,f,1.06,1,1.02,1.41);
  }else if(b.id==='1030344790'){
    door(c,a,2.95,.29,'#685748',1.07,false);
    for(const f of [bay,side])for(const u of [1.96,5.53])windowBay(c,f,u,1.09,1.78,1.22);
    for(const u of [1.48,4.54])windowBay(c,rear,u,1,1.44,1.28);
  }else if(b.id==='museumBoiler'){
    door(c,bay,4.47,.17,'#5d493d',1.19,false);
    stack(c,a,1.26,1,7.99);
  }else if(b.id==='museumBooth'){
    door(c,a,5.54,.14,'#53683e',1.08,false);
    windowBay(c,a,2.22,.88,2.12,1.32,green);
    windowBay(c,bay,2.14,1,2.9,1.26);
  }else{
    door(c,a,a.length*.49,.117,'#68573f',1.19,false);
    windowBay(c,bay,bay.length*.46,1.13,1.01,.84,iron);
  }
}

function observation(c,b,F,Y,low){
  for(const f of F){
    const w=f.length,h=b.height;
    for(let i=0;i<6;i++){
      const t=i*(h-1.67)/6;
      skin(c.brick,f,0,w,i===0?low:t,t+(h-1.67)/6,0,i%2?'#aa9e85':'#b8ab92',4.7,3.2);
    }
    skin(c.boards,f,0,w,h-1.67,h,0,'#6b523c');
    windowBay(c,f,w*.5,h-1.22,w-.46,.74,timber,'office');
    plane(c.detail,f,0,w,h-1.69,h-1.54,.035,timber);
  }
  roof(c,b.p,Y+b.height,.64,b.roof,'#67503b',.32);
}

// Span by span to follow the final ground. The visible fence, gates and
// collision segments all use exactly the same open lines from the plan.
function boundaries(cell,plan){
  for(const [type,p,h,paint] of plan.fences){
    if(type!=='custom')continue;
    const boards=h>2.35,leaf=paint==='#4c7051'||paint==='#b6b1a6',base=col(paint);
    const muted=base.clone().multiplyScalar(.919);
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],f=wallFrame(a,b,0);
      const n=Math.ceil(f.length/(boards?3.69:4.22)),du=f.length/n;
      for(let j=0;j<n;j++){
        const u=j*du,v=u+du,x=f.point(u,0),z=f.point(v,0);
        const c=cell(x[0],x[2]),y=c.at(x[0],x[2]),dy=c.at(z[0],z[2])-y;
        const point=(s,k,d=0)=>f.point(u+s*du,y+s*dy+k,d);
        const strip=(batch,k,w,d,fill)=>batch.quad(point(0,k,d),point(1,k,d),point(1,k+w,d),point(0,k+w,d),fill);
        const tint=(i+j)%3===0?muted:base;
        const post=s=>line(c.b,point(s,-.2,.05),point(s,h+.08,.05),boards?.14:.093,boards?tint:iron);
        post(0);
        if(j===n-1&&i===p.length-1)post(1);
        if(boards){
          // Board texture runs along the height of the fence.
          const top=h-((i+j)%5)*.017;
          c.fence.quad(point(0,-.16),point(1,-.16),point(1,top),point(0,top),tint,
            [[0,0],[0,du/2.61],[h/3.15,du/2.61],[h/3.15,0]]);
          for(const k of [.39,h-.52])strip(c.detail,k,.132,.08,tint);
          if(leaf){
            for(const d of [-.092,.092])line(c.detail,point(0,.48,d),point(1,h-.42,d),.118,tint);
          }else if(h>=2.7){
            line(c.fine,point(0,h-.02),point(0,h+.36,.23),.043,iron);
            for(const d of [.09,.22])strip(c.fine,h+d*1.49,.019,d,iron);
          }
        }else{
          for(let k=0;k<6;k++)strip(c.detail,.2+(h-.26)*k/5,.024,0,base);
          if((i+j)%4===2)line(c.fine,point(0,.17),point(1,h-.19),.034,iron);
        }
      }
    }
  }
}

function displayBoards(cell){
  // Blue metal easels used on the footpaths and a large annotated plan
  // beside the main entrance. No image assets are downloaded by the viewer.
  for(const [x,z,u,v,name]of [
    [-22139.6,3291.22,.57,-.82,'ЖИЛОЙ БАРАК'],
    [-22171.8,3250.12,-.57,.82,'УПРАВЛЕНИЕ'],
    [-22234.24,3232.51,.49,-.87,'МЕДСАНЧАСТЬ'],
    [-22146.55,3323.33,.54,-.84,'ШИЗО'],
    [-22121.32,3221.78,.78,.63,'МАСТЕРСКИЕ'],
    [-22446.3,3741.58,.996,.081,'ОСОБЫЙ РЕЖИМ']
  ]){
    const c=cell(x,z),f=wallFrame([x,z],[x-v,z+u],c.at(x,z)),p=f.point;
    for(const k of [-.385,.385])for(const d of [-.26,.26]){
      line(c.fine,p(k,-.053,d),p(k,.93,.02),.033,col('#304e75'));
    }
    block(c.detail,f,-.39,.39,.17,.91,-.018,.025,white);
    label(c,f,0,.77,.04,name,.73,.16,'#e7e5dc','#184674');
    for(let i=0;i<5;i++)plane(c.fine,f,-.31,.28-(i%2)*.12,.55-.056*i,.569-.056*i,.052,zinc);
  }
  const x=-22054.89,z=3252.7,c=cell(x,z),f=wallFrame([x,z],[x-.46,z+.88],c.at(x,z));
  const dark=col('#393c39');
  for(const u of [-.47,.47])line(c.detail,f.point(u,-.11),f.point(u,2.17),.089,dark);
  block(c.b,f,-.565,.565,.22,2.25,-.036,.044,dark);
  label(c,f,0,2.03,.067,'ПЕРМЬ-36',1,.27,'#393c39');
  plane(c.detail,f,-.473,.473,.67,1.79,.073,col('#d7d3c1'));
  plane(c.detail,f,-.473,.473,.91,1.13,.078,col('#8d3630'));
  for(const u of [-.313,-.112,.103,.308])plane(c.fine,f,u-.049,u+.049,1.22,1.54+.14*Math.sin(11*u),.093,stone);
}

function courtyard(cell){
  const posts=[];
  for(const [x,z]of [[-22078.6,3228.6],[-22104.02,3216.84],[-22130.5,3190.3],[-22158.12,3180.88],[-22187,3165.56]]){
    const c=cell(x,z),y=c.at(x,z),p=[x,y+6.75,z];
    line(c.b,[x,y-.19,z],[x,y+6.95,z],.18,timber);
    line(c.detail,[x-.69,y+6.56,z],[x+.69,y+6.56,z],.087,iron);
    if(posts.length)for(const off of [-.61,.61]){
      const q=posts[posts.length-1],a=[q[0]+off,q[1]-.12,q[2]],b=[p[0]+off,p[1]-.12,p[2]];
      const mid=mix(a,b,.5);mid[1]-=.39;
      line(c.fine,a,mid,.024,iron);
      line(c.fine,mid,b,.024,iron);
    }
    posts.push(p);
  }
  // Low boardwalk beside the rear exit.
  const a=[-22068.58,3231.73],b=[-22076.83,3226.76],c=cell(...a);
  const f=wallFrame(a,b,0),board=(u,d)=>{
    const [x,,z]=f.point(u,0,d);
    return [x,c.at(x,z)+.078,z];
  };
  for(let i=0;i<20;i++){
    const u=f.length*i/20,v=f.length*(i+1)/20-.013;
    c.detail.quad(board(u,0),board(v,0),board(v,.77),board(u,.77),i%3?zinc:stone);
    for(const d of [0,.77])line(c.fine,board(u,d),board(v,d),.075,timber);
  }
}

// Historic vehicle displayed alongside the southern entry.
function exhibitVan(cell){
  const a=[-22445.62,3754.68],b=[-22439.18,3755.2],c=cell(...a);
  const f=wallFrame(a,b,c.at(...a)),p=f.point,cab=col('#a26b4e'),body=col('#c8c9c3');
  c.collision?.insert?.([[xz(p(0,0,-1.06)),xz(p(f.length,0,-1.06)),xz(p(f.length,0,1.06)),xz(p(0,0,1.06))]]);
  const box=(l,r,y,t,w,fill)=>block(c.detail,f,l,r,y,t,-w,w,fill);
  box(.05,6.4,.49,.8,.8,iron);
  box(2.83,6.42,.82,3.06,1.086,body);
  box(2.8,6.46,3.05,3.17,1.101,col('#d4d3c7'));
  box(1.46,2.72,.76,1.65,.98,cab);
  box(1.65,2.74,1.64,2.36,.91,glass);
  box(1.54,2.77,2.34,2.47,.997,cab);
  box(.2,1.62,.74,1.52,.74,cab);
  box(0,.25,.47,.65,1.128,timber);
  for(const d of [-1,1]){
    for(const u of [1.68,2.49,2.7])plane(c.detail,f,u-.049,u+.049,1.61,2.35,d*.943,cab);
    for(const u of [3.06,5.97])plane(c.fine,f,u-.041,u+.041,.91,2.94,d*1.10,zinc);
    line(c.fine,p(1.79,1.67,d*.96),p(1.52,2,d*1.26),.052,iron);
    for(const u of [1,5.19]){
      block(c.detail,f,u-.68,u+.68,1.02,1.17,d-.184,d+.184,cab);
      for(let k=0;k<12;k++){
        const wheel=(i,v,r=.51)=>p(u+r*Math.cos(i*Math.PI/6),.5+r*Math.sin(i*Math.PI/6),d*v);
        c.detail.quad(wheel(k,1.14),wheel(k+1,1.14),wheel(k+1,.76),wheel(k,.76),iron);
        c.detail.face(wheel(k,1.14),wheel(k+1,1.14),p(u,.5,d*1.14),col('#272a2b'));
        c.fine.face(wheel(k,1.154,.285),wheel(k+1,1.154,.285),p(u,.5,d*1.154),zinc);
      }
    }
  }
  const rear=wallFrame(xz(p(6.42,0,1.09)),xz(p(6.42,0,-1.09)),c.at(...a));
  block(c.detail,rear,.077,2.103,.45,.63,-.024,.11,iron);
  block(c.detail,rear,.31,1.87,.9,2.91,-.016,.027,col('#b9bcb5'));
  for(const u of [.35,1.08,1.83])plane(c.detail,rear,u-.022,u+.022,.94,2.85,.057,zinc);
  for(const u of [.16,2.03])plane(c.detail,rear,u-.066,u+.066,.68,.826,.07,col('#913829'));
  for(const u of [.41,1.73])for(const y of [1.19,2.53])plane(c.detail,rear,u-.106,u+.105,y,y+.07,.064,iron);
  const front=wallFrame(xz(p(.2,0,-.95)),xz(p(.2,0,.95)),c.at(...a));
  for(let j=0;j<8;j++)plane(c.detail,front,.51+j*.118,.568+j*.118,.84,1.26,.021,iron);
  for(const d of [-.603,.603])block(c.detail,front,.85+d,1.05+d,1.16,1.35,-.082,.014,white);
}

export function detail(cell,ground,context,plan){
  for(const b of plan.buildings){
    if(!b.custom)continue;
    const [x,z]=b.p[0],c=cell(x,z);
    const y=b.p.reduce((s,v)=>s+ground.heightAt(...v),0)/b.p.length;
    const {bottom}=foundation(c.at,b.p,y),F=b.p.map((_,i)=>faceAt(b.p,i,y));
    if(b.kind==='tower'){
      observation(c,b,F,y,bottom);
      continue;
    }
    if(b.id==='museumSaw'){
      sawFrame(c,F[0]);
      continue;
    }
    const log=['137896684','137896673','137896678','137896674','1030344796'].includes(b.id);
    const boards=['1030344804','museumBooth','museumPorch','museumShelter'].includes(b.id);
    const brick=['137896694','137896691','1030344801','1030344805','137896667'].includes(b.id);
    walls(c,b,F,bottom,b.id==='137896683'?.48:.244,log?'log':boards?'boards':brick?'brick':'plaster');
    switch(b.id){
      case '137896683': headquarters(c,b,F,y);break;
      case '1030344796': southWing(c,b,F,y);break;
      case '1030344801': case '1030344805': workshops(c,b,F,y);break;
      case '137896673': case '137896684': case '137896678':
      case '137896674': case '137896694': case '137896691': exhibition(c,b,F,y);break;
      default: auxiliary(c,b,F,y);
    }
  }
  boundaries(cell,plan);
  displayBoards(cell);
  courtyard(cell);
  exhibitVan(cell);
}
