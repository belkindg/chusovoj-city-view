// Houses with individual masonry, roof and yard plans. Survey references in
// dec19-city/riverside include side and rear views reached from the cross streets.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drain,entry,frames,light,mix,pad,plaque,solid,steps,surface,tone} from './newtown_forms.js';
import {apron,canopy,grade,point,strip} from './old_inner_forms.js';
import {P,white,coal,datum,frame,barrier,stroke,trace,disc,fan,roof,shed,
  paling,panel,gateRoad} from './city_riverside_forms.js';

const silicate='#e0e0d7',rust='#9b4a37',ochre='#e4bb7f',wine='#742739',zinc=P('#ccc9bb');
function pier(c,f,u,h,col,s=.34){
  const y=grade(c,f,u);
  block(c.b,f,u-s/2,u+s/2,y-.23,y+h,-s/2,s/2,P(col));
  surface(c.brick,f,u-s/2,u+s/2,y-.23,y+h,s/2+.008,col);
  block(c.b,f,u-s/2-.033,u+s/2+.033,y+h,y+h+.078,-s/2-.029,s/2+.029,tone(col,.84));
}
function brickFence(c,f,a,b,masonry){
  const n=Math.max(1,Math.round((b-a)/2.45)),h=masonry?2.01:1.93;
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n;
    pier(c,f,u,h+.13,silicate);
    if(!i)continue;
    const l=u-(b-a)/n,y=grade(c,f,l),d=grade(c,f,u);
    if(!masonry){
      c.b.quad(f.point(l,y-.019),f.point(u,d-.019),f.point(u,d+h),f.point(l,y+h),P('#892f38'));
      continue;
    }
    const top=Math.max(y,d)+h-.085,low=Math.min(y,d)-.16;
    for(const t of [-.087,.087])surface(c.brick,f,l,u,low,top,t,silicate);
    c.b.quad(f.point(l,top,-.087),f.point(l,top,.087),f.point(u,top,.087),f.point(u,top,-.087),P('#c9c7bb'));
  }
  barrier(c,f,a,b);
}

// Береговая, 42. Bare side walls are visible from Kuibysheva Lane. The rear
// of the house has a small square light and two rows of offset windows.
export function beregovaya42(c,r){
  const Y=datum(c,r),h=6.69;
  const [f,,b]=solid(c,r,Y,h,silicate,'brick',.34,'#a99c91');
  roof(c,r,Y,h,3.96,'#8d303c',silicate,{mat:'brick',tiled:true,over:.53,edge:'#65212b'});
  gateRoad(c,f,2.18,3.21,2.4,'#503331',13.8,'#a19b90');
  entry(c,f,6.17,.21,1.084,2.22,'#95492f',0,false);
  for(const u of [9.41,12.04])light(c,f,u,1.15,1.53,1.31,2,1,white);
  light(c,f,2.29,4.07,1.61,1.58,2,2,white);
  light(c,f,6.08,3.49,3.11,2.14,4,1,white);
  light(c,f,10.71,4.04,2.01,1.62,3,3,white);
  light(c,f,7.04,7.31,1.65,1.4,2,2,white);
  for(const [x,y,w] of [[2.74,4.9,.69],[6.08,4.53,3],[10.71,4.91,.607]])
    plane(c.b,f,x-w/2,x+w/2,y,y+.052,.114,white);
  for(const x of [1.95,4.09])light(c,b,x,1.17,1.48,1.43,2,3,white);
  light(c,b,3.26,4.01,1.62,1.58);
  light(c,b,10.44,1.84,.74,.704,1,5);
  const front=wallFrame([2057.1,914.3],[2093.3,923.9],Y);
  const edge=(l,r)=>frame(front,[l,0],[r,0]);
  brickFence(c,front,0,6.36,true);
  panel(c,edge(6.54,10.76),1.94,'#762637',2);
  pier(c,front,10.95,2.14,silicate);
  panel(c,edge(11.137,12.352),1.95,'#44262a');
  brickFence(c,front,12.54,27.91,true);
  panel(c,edge(28.101,32.26),1.91,'#862638',2);
  brickFence(c,front,32.45,front.length,true);
  const lane=wallFrame([2050.8,945.7],[2057.1,914.3],Y);
  brickFence(c,lane,0,lane.length,false);
  apron(c,f,5.52,6.82,13.79,'#aaa499',.061,.84);
  apron(c,front,27.89,32.59,6.21,'#aaa498',.062,-4.37);
}

function scroll(b,f,x,y,a,h,d,col){
  const pts=[[0,-1],[-.74,-.54],[-1,.12],[-.79,.8],[0,1],[.76,.72],[.86,.12],[.39,-.11],[.22,.2]];
  trace(b,f,pts.map(([l,v])=>[x+l*a,y+v*h]),.021,col,d);
}
function barred(c,f,x,y,w,h,n=2){
  light(c,f,x,y,w,h,n,2,white);
  c.detail(b=>{
    for(let j=0;j<n;j++){
      const u=x+(j+.5-n*.5)*w/n;
      plane(b,f,u-.014,u+.014,y+.02,y+h,.144,white);
      for(const sign of [-1,1])for(const direction of [-1,1])
        scroll(b,f,u+direction*w/n*.168,y+h/2+sign*h*.215,direction*w/n*.245,sign*h*.21,.158,white);
    }
  });
}
function iron(c,f){
  const color=P('#854236'),N=Math.max(1,Math.round(f.length/2.74));
  for(let i=0;i<=N;i++){
    const x=f.length*i/N,y=grade(c,f,x);
    block(c.b,f,x-.061,x+.061,y-.13,y+1.34,-.06,.06,color);
    for(const s of [-1,1])c.b.face(f.point(x-.1,y+1.34,.084*s),f.point(x+.1,y+1.34,.084*s),f.point(x,y+1.51),color);
    if(!i)continue;
    const l=f.length*(i-1)/N,k=grade(c,f,l);
    const pos=(t,h)=>[l+t*(x-l),k+(y-k)*t+h+.239*Math.sin(Math.PI*t)];
    for(const height of [.168,.77,1.035]){
      const line=Array.from({length:13},(_,j)=>height===.168?[pos(j/12,0)[0],k+(y-k)*j/12+.168]:pos(j/12,height));
      trace(c.b,f,line,.046,color,.011);
    }
    for(let j=1;j<13;j++){
      const t=j/13,p=pos(t,1.15),low=k+(y-k)*t+.173;
      stroke(c.b,f,[p[0],low],p,.026,color,.018);
      c.detail(n=>{
        for(const s of [-1,1])scroll(n,f,p[0]+.049*s,p[1]-.094,.061*s,.126,.027,color);
        scroll(n,f,p[0],low+.121,.083,.121,.03,color);
      });
    }
  }
  barrier(c,f,0,f.length);
}
function turretCap(c,f,poly,h){
  const center=[9.786,-1.953];
  const top=f.point(center[0],h+1.47,center[1]);
  const pts=poly.map(([x,z])=>f.point(center[0]+1.139*(x-center[0]),h,center[1]+1.139*(z-center[1])));
  for(let i=0;i<pts.length;i++){
    const p=pts[i],q=pts[(i+1)%pts.length];
    c.b.face(p,q,top,P('#42534e'));
    beam(c.b,p,top,.079,.084,P('#374946'));
    beam(c.b,p,q,.13,.162,P('#4d5b53'));
  }
}

// A full rectangular eave would continue through the glass of the tower.
// Stop the front slope at the two return walls. The back pitch is continuous.
function greenRidge(c,west,east,h,tiles){
  const ends=[];
  for(const [i,f] of [west,east].entries()){
    const m=f.length/2,front=i?0:f.length,side=i?1:-1,shift=.56;
    const u=t=>front+side*t,at=t=>f.point(u(t),h+t*2.67/m,shift);
    const p=(t,y)=>f.point(u(t),y),uv=(t,y)=>[u(t)/2.08,y/1.92];
    const start=i?3.91:0,top=h+2.67,lo=h-.007;
    if(i){
      const y=h+2.67*start/m;
      c.brick.face(p(start,lo),p(start,y),p(m,top),P('#ad543e'),[uv(start,lo),uv(start,y),uv(m,top)]);
    }
    c.brick.face(p(start,lo),p(m,top),p(f.length,lo),P('#ad543e'),[uv(start,lo),uv(m,top),uv(f.length,lo)]);
    const a=at(-shift),b=at(m),d=f.point(u(f.length+shift),h-2.67*shift/m,shift);
    ends.push([a,b,d]);
    beam(c.b,at(i?3.794:-shift),b,.145,.138,zinc);
    beam(c.b,d,b,.145,.138,zinc);
  }
  const [[a,b,d],[A,B,D]]=ends;
  const roof=P(tiles);
  c.b.quad(b,B,D,d,roof);
  c.b.quad(a,mix(a,A,.421),mix(b,B,.421),b,roof);
  // Fill the two short valleys behind the octagon.
  for(const [eave,ridge,opposite,tip,x,z]of [[a,b,A,B,.421,.638],[A,B,a,b,0,.325]]){
    const outside=t=>mix(eave,ridge,t);
    const inside=t=>mix(opposite,tip,t);
    const corner=(u,v)=>mix(outside(v),inside(v),u);
    c.b.quad(corner(x,.63),corner(z,.63),corner(z,1),corner(x,1),roof);
  }
  beam(c.b,a,mix(a,A,.42),.133,.131,zinc);
  beam(c.b,b,B,.132,.146,P('#325d56'));
  beam(c.b,d,D,.116,.133,zinc);
  c.detail(n=>{
    for(let t=.049;t<1;t+=.057){
      const l=mix(a,b,t),r=mix(A,B,t);
      beam(n,l,mix(l,r,.418),.021,.023,P('#2c5149'));
      if(t>.63)beam(n,r,mix(r,l,.31),.02,.022,P('#2c5149'));
      beam(n,mix(d,b,t),mix(D,B,t),.023,.021,P('#2b5048'));
    }
  });
}

// Береговая, 99. The rounded cartographic outline records the projecting bay.
// Its masonry turns in flats, continued above the eaves by a glazed octagon.
export function beregovaya99(c,r){
  const Y=datum(c,r),F=wallFrame(r[0],r[1],Y),H=7.55,tiles='#397467';
  const oct=[[4.92,0],[7.787,3.161],[11.775,3.106],[14.62,-.18],[14.59,-4.086],
    [11.699,-6.938],[7.781,-6.915],[4.925,-4.069]];
  const t=oct.map(([x,d])=>point(F,x,d));
  t[0]=r[1];t[3]=r[8];
  const footprint=[r[0],...t.slice(0,4),r[9],r[10]];
  const [g,q,v,j,e,b,w]=solid(c,footprint,Y,H,'#ad543e','brick',.73,'#a59a8c');
  const sides=frames(t,Y);
  greenRidge(c,w,e,H,tiles);
  const cap=10.84;
  for(const [i,s] of sides.entries()){
    const m=s.length/2;
    surface(c.brick,s,0,s.length,H,cap,0,'#a85139');
    if(i<4||i===7){
      const n=i<3?3:2;
      light(c,s,m,7.844,s.length-.079,2.757,n,3,zinc);
      plane(c.b,s,0,s.length,9.419,9.502,.109,zinc);
      block(c.b,s,0,s.length,7.738,7.836,-.034,.123,P('#934b3e'));
    }
  }
  for(const s of [q,v,j]){
    const x=s.length/2;
    barred(c,s,x,1.943,1.572,1.704);
    light(c,s,x,5.317,1.582,1.53,2,1,white);
  }
  plane(c.b,v,1.571,2.438,.34,.719,.044,coal);
  turretCap(c,F,oct,cap);
  const spire=F.point(9.79,cap+1.47,-1.953);
  beam(c.b,spire,F.point(9.79,cap+2.19,-1.953),.029,.029,coal);
  beam(c.b,F.point(9.42,cap+2.07,-1.953),F.point(10.12,cap+2.07,-1.953),.036,.037,coal);
  gateRoad(c,g,1.948,3.073,2.297,'#664d3f',11.52,'#b79783',true);
  light(c,g,1.994,5.166,1.919,1.32,3,2,white);
  light(c,g,4.189,5.268,.648,.851,1,3);
  plaque(c,g,.756,3.282,.169,'Береговая 99',1.112,.226);
  block(c.b,g,3.766,4.054,1.26,1.709,.021,.164,P('#326885'));
  for(const [s,u] of [[g,.038],[b,.04],[e,.19],[w,.13]])drain(c,s,u,.28,H,zinc);
  // Lane side, offset basement roof and the upper attic pair.
  for(const x of [3.72,7.48])barred(c,w,x,2.39,.919,.868,1);
  light(c,w,6.24,5.18,1.208,1.46,2,3);
  for(const x of [4.85,7.63])light(c,w,x,7.801,1.347,1.145,2,5);
  const lean=strip(w,.16,w.length-.15,.716,.018);
  shed(c,lean,Y,1.58,.559,2,'#306455','#764236',{over:.061,collision:true});
  for(const x of [5.36,8.61])light(c,e,x,5.332,1.41,1.39,2,3);
  barred(c,e,6.89,7.952,1.264,1.19);
  // Entrance from the east garden, reached up a short flight from the front.
  const [porch]=frames(strip(e,3.21,9.05,2.45,.029),Y);
  block(c.b,e,3.21,9.05,-.72,.937,.015,2.45,P('#9a9283'));
  block(c.b,e,3.21,9.05,.9,1.031,.014,2.52,P('#c3b8a4'));
  const approach=frame(e,[3.21,.02],[3.21,2.434]);
  steps(c,approach,1.199,1.03,2.01,0,.37);
  c.collision.flight(e,3.21,9.05,2.454,.31,1.031,0,1);
  barrier(c,e,3.37,9.04,2.373,.156);
  barrier(c,e,8.764,9.04,1.24,2.378);
  canopy(c,e,3.066,9.19,4.602,2.782,tiles,false,1.084);
  for(const u of [3.412,8.836]){
    block(c.b,e,u-.17,u+.17,1.001,3.55,2.055,2.414,P(rust));
    surface(c.brick,e,u-.177,u+.177,1.02,3.57,2.42,rust);
  }
  surface(c.brick,porch,0,porch.length,1.01,1.916,0,rust);
  block(c.b,e,3.21,9.05,1.84,1.961,2.161,2.51,P('#b3624d'));
  plane(c.b,e,4.8,6.035,1.018,3.136,.096,P('#355850'));
  light(c,e,7.526,1.915,1.577,1.164);
  // Chamfered flower garden and the scrollwork separating the drive.
  iron(c,frame(F,[4.13,.12],[6.893,11.94]));
  iron(c,frame(F,[6.893,11.94],[14.612,9.904]));
  iron(c,frame(F,[16.342,9.471],[20.59,8.346]));
  pad(c,[point(F,14.703,9.97),point(F,16.331,9.479),point(F,17.64,1.927),
    point(F,17.619,-2.84),point(F,14.87,-2.761),point(F,14.606,3.11)],'#ba9782',.064);
  // Rear views show three low wrought-iron lights, an elevated turquoise door,
  // a short projecting service block, lean-to glazing and a brick stack.
  for(const x of [10.976,7.394])barred(c,b,x,2.653,1.029,.94,1);
  light(c,b,10.917,5.458,1.519,1.453,2,2);
  barred(c,b,4.61,5.304,1.191,1.392);
  const service=strip(b,2.573,5.243,2.04,.01);
  const [serviceFace,door]=solid(c,service,Y,3.803,rust,'brick',.677);
  c.collision.insert([service]);
  barred(c,serviceFace,1.409,2.439,.804,.742,1);
  entry(c,door,1.02,1.147,1.051,2.17,'#397369',0,false);
  block(c.b,b,2.363,5.787,3.7,4.216,-.01,2.25,P('#743d34'));
  const glasshouse=strip(b,.137,2.55,1.893,.02);
  const [glass]=shed(c,glasshouse,Y,2.193,.65,2,'#899487','#748482',{collision:true});
  light(c,glass,1.18,.464,2.124,1.642,3,4,'#9c907e');
  block(c.b,b,8.857,9.537,9.119,11.14,-6.131,-5.419,P(rust));
  surface(c.brick,b,8.86,9.53,9.12,11.13,-5.411,rust);
}

function quoin(c,f,u,y,top,dir){
  c.detail(n=>{
    for(let i=0;y+i*.124<top-.098;i++){
      const a=y+i*.124;
      plane(n,f,u,u+dir*(i%2?.239:.383),a,a+.113,.04,P(ochre));
    }
  });
}
function inlay(c,f,u,y,w,h,pediment=true){
  light(c,f,u,y,w,h,2,1,white);
  for(const s of [-1,1])quoin(c,f,u+s*(w/2+.059),y-.047,y+h,s);
  c.detail(n=>{
    for(let j=-4;j<=4;j++){
      const x=u+j*.202;
      plane(n,f,x-.097,x+.097,y+h+.056,y+h+.159,.061,P(ochre));
    }
    if(pediment)for(let j=0;j<6;j++)for(const s of [-1,1]){
      const x=u+s*j*.161;
      plane(n,f,x-.139,x+.143,y+h+.846-j*.127,y+h+.958-j*.127,.067,P(ochre));
    }
  });
}
// Cross gable ridges die into the main hip instead of sticking through it.
function dormer(c,f,u,h,w,rise,slope){
  const p=f.point,a=p(u-w,h,.51),z=p(u+w,h,.51),t=p(u,h+rise,.51),back=p(u,h+rise,.463-rise/slope);
  c.brick.face(p(u-w,h-.02),p(u+w,h-.02),p(u,h+rise),
    P('#aa523e'),[[(u-w)/2.08,h/1.92],[(u+w)/2.08,h/1.92],[u/2.08,(h+rise)/1.92]]);
  for(const end of [a,z]){
    c.b.face(end,t,back,P(wine));
    beam(c.b,end,t,.154,.161,white);
  }
  beam(c.b,t,back,.119,.104,white);
}
function hip(c,f,faces,h,depth){
  const end=3.373,rise=3.112,q=.463,L=f.length;
  const a=f.point(end,h+rise,-depth/2),z=f.point(L-end,h+rise,-depth/2);
  const corners=[[-q,q],[L+q,q],[L+q,-depth-q],[-q,-depth-q]].map(([u,d])=>f.point(u,h,d));
  for(let i=0;i<4;i++){
    const p=corners[i],b=corners[(i+1)%4];
    const t=i===0||i===3?a:z,r=i===1||i===0?z:a;
    if(t===r)c.b.face(p,b,t,P(wine));else c.b.quad(p,b,r,t,P('#8d3d43'));
    beam(c.b,p,b,.122,.181,zinc);
    beam(c.b,p,t,.119,.117,white);
    const e=faces[i];
    if(i===2||i===3)continue;
    const slope=rise/(i===0?depth/2+q:end+q);
    if(i===0)dormer(c,e,L/2,h,1.73,2.006,slope);
    for(const u of [e.length*.242,e.length*.758])dormer(c,e,u,h,1.245,.947,slope);
  }
  beam(c.b,a,z,.137,.115,white);
}
function porchPier(c,f,x,d,bottom,top){
  const body=P('#9f4e3d');
  block(c.b,f,x-.22,x+.22,bottom,top,d-.221,d+.221,body);
  const sides=frames(strip(f,x-.22,x+.22,d+.224,d-.224),f.point(0,0)[1]);
  for(const s of sides)c.detail(b=>{
    for(let j=0;j<(top-bottom)/.145-1;j++){
      const a=(j%3)*.12;
      plane(b,s,a,a+.208,bottom+j*.145,bottom+j*.145+.129,.014,P(ochre));
    }
  });
}
function walkway(c,f){
  const mid=f.length/2,reach=5.717,w=2.156,l=mid-w/2,r=mid+w/2;
  const at=d=>Math.max(...[l,mid,r].map(x=>grade(c,f,x,d)));
  const floor=Math.max(1.055,at(.37)+.94,at(reach)+1.102);
  const n=8,landing=2.96,step=(reach-landing)/(n-1),drop=(floor-at(reach)-.145)/(n-1);
  c.collision.flight(f,l,r,landing,step,floor,drop,n);
  for(let i=0;i<n;i++){
    const d=i?landing+(i-1)*step:0;
    const high=floor-drop*i;
    block(c.b,f,l,r,Math.min(high-.32,at(d)-.71),high,d,i?d+step:landing,P(i%2?'#8c8781':'#98948d'));
  }
  block(c.b,f,mid-.686,mid+.686,floor-.07,floor+2.251,.032,.146,coal);
  plane(c.b,f,mid-.557,mid+.557,floor+.034,floor+2.142,.155,P('#644437'));
  for(const s of [-1,1]){
    const u=mid+s*1.323;
    porchPier(c,f,u,reach-.06,grade(c,f,u,reach)-.24,2.536);
    for(const d of [.41,2.236])porchPier(c,f,u,d,grade(c,f,u,d)-.26,3.179);
    block(c.b,f,u-.186,u+.186,at(2)-.67,floor+.83,.02,2.612,P('#964e3a'));
    barrier(c,f,u-.209,u+.209,1.343,2.615);
    barrier(c,f,u-.23,u+.23,reach-.06,.446);
    c.detail(n=>{
      for(let k=0;k<11;k++)for(let j=0;j<4;j++){
        const d=.1+j*.527+(k%4)*.099,y=floor-.814+k*.143;
        const p=(d,y)=>f.point(u+s*.203,y,d);
        n.quad(p(d,y),p(d+.245,y),p(d+.245,y+.131),p(d,y+.131),P(ochre));
      }
      beam(n,f.point(u,2.053,2.53),f.point(u,1.318,reach-.118),.064,.064,P('#584737'));
    });
  }
  const sections=[[.021,3.103,4.789],[2.184,3.103,4.542],[3.28,2.446,3.739],[6.14,2.446,3.739]];
  const pos=(k,s)=>{const [d,y,t]=sections[k];return f.point(mid+s*1.802,s?y:t,d);};
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const a=pos(j,s),b=pos(j+1,s),v=pos(j+1,0),t=pos(j,0);
    c.b.quad(a,b,v,t,P('#7f293b'));
    beam(c.b,a,b,.094,.104,P('#683626'));
    c.detail(n=>{
      for(let i=.09;i<1;i+=.13)beam(n,mix(a,b,i),mix(t,v,i),.022,.027,P('#532531'));
    });
  }
  for(const s of [-1,1])beam(c.b,pos(3,s),pos(3,0),.182,.199,P('#b5824f'));
  beam(c.b,f.point(mid-1.114,2.949,6.139),f.point(mid+1.114,2.949,6.139),.152,.153,P('#b28756'));
  apron(c,f,mid-1.07,mid+1.07,9.194,'#a2988c',.061,reach);
}

// Волжская, 25А. The street porch continues over the stairs to the fence.
// The first-floor band, stepped window pediments and the attic rosette are brick.
export function volzhskaya25(c,r){
  const Y=datum(c,r),h=7.262;
  const all=solid(c,r,Y,h,'#ac5139','brick',.753,'#876d60');
  const [f,e,b,w]=all,m=f.length/2;
  hip(c,f,all,h,(w.length+e.length)/2);
  for(const face of all){
    const L=face.length;
    quoin(c,face,.004,.746,h,1);
    quoin(c,face,L-.004,.746,h,-1);
    plane(c.b,face,0,L,3.897,3.991,.027,P('#c39563'));
    c.detail(n=>{
      for(let x=.36;x<L-.28;x+=.415){
        plane(n,face,x,x+.216,h-.263,h-.14,.045,P(ochre));
        plane(n,face,x,x+.229,3.91,3.992,.045,P('#dbaf71'));
      }
    });
    const pos=face===b?[.237,.5,.763]:[.242,.758];
    for(const [i,q]of pos.entries()){
      const u=L*q;
      inlay(c,face,face===f?u+(i===0?-.486:.486):u,1.924,1.44,1.535,false);
      inlay(c,face,u,4.957,1.388,1.493,face===f||face===e);
      if(face===f||face===e){
        const x=face===f?u+(i===0?-.486:.486):u;
        for(const k of [-2,-1,0,1,2]){
          const d=.131+.178*(2-Math.abs(k));
          plane(c.b,face,x-d,x+d,3.884+k*.09,3.964+k*.09,.062,P(ochre));
        }
      }
    }
  }
  fan(c,f,m,5.733,.734,true);
  disc(c.b,f,m,8.066,.317,ochre,.043,16);
  disc(c.b,f,m,8.066,.213,coal,.056,16);
  for(const s of [-1,1]){
    plane(c.b,f,m+s*.671-.088,m+s*.671+.088,7.208,8.075,.047,P(ochre));
    trace(c.b,f,[[m,4.874],[m+s*1.604,3.158]],.123,ochre,.031);
  }
  walkway(c,f);
  const fence=wallFrame([-1658.7,1103.4],[-1642.1,1105.1],Y);
  for(const [a,d] of [[0,7.447],[10.596,fence.length]]){
    paling(c,frame(fence,[a,0],[d,0]),1.227,'#92816e',0,.211,.164);
    for(const u of [a+.131,(a+d)/2,d-.131]){
      const y=grade(c,fence,u);
      porchPier(c,fence,u,0,y-.16,y+1.631);
      block(c.b,fence,u-.266,u+.266,y+1.631,y+1.714,-.265,.265,zinc);
    }
  }
  const out=strip(b,5.18,11.974,2.916,.014);
  const [rear]=shed(c,out,Y,2.87,1.22,2,'#9b4141','#a45139',{collision:true,mat:'brick'});
  for(const x of [1.69,5.14])light(c,rear,x,1.194,1.416,1.348,2,3);
}
