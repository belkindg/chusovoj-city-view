// Fixtures along the western route. Stop colours, approach boards and the
// river parapets follow the July 2018 Street View observations of 57К-0011.
import * as THREE from 'three';
import {beam} from './plant.js';
import {block,plane,wallFrame} from './architecture.js';
import {lettering} from './old_materials.js';
import {drapePolygon} from './works.js';
import {trace,ribbon} from './ne_pol_ground.js';
import {lanes} from './west_roads.json';

const C=value=>new THREE.Color(value),white=C('#ebe8d9'),zinc=C('#969d9a'),dark=C('#434644'),
  red=C('#ad4033'),blue=C('#18549b'),board=C('#195087'),enamel=C('#1c5f94'),light=C('#357ca7'),
  beige=C('#c4bfab'),yellow=C('#d2ae50'),black=C('#373f3f'),green=C('#c8db54'),
  timber=C('#79573d'),straw=C('#dfa844'),iron=C('#596367'),concrete=C('#aca998'),
  road=C('#686c6d'),gravel=C('#ac9e83'),dirt=C('#a18e6d');
const sq=x=>x*x;
const plan=p=>[p[0],p[2]];
const dot=(x,z,u,v)=>x*u+z*v;

export function widening(x,z){
  for(const [cx,cz,west,east,taper,extra] of lanes){
    const dx=x-cx;
    if(dx< -west||dx>east)continue;
    const t=Math.min(1,((dx<0?west:east)-Math.hypot(dx,z-cz))/taper);
    if(t>0)return extra*t*t*(3-2*t);
  }
  return 0;
}

function edgesOf(roads){
  const segments=[];
  for(const [,width,k,p,id] of roads){
    if(k==='p'||width<2.1)continue;
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z;
      const len=Math.hypot(dx,dz);
      if(len<.02)continue;
      segments.push({id,x,z,width,k,len,u:dx/len,v:dz/len});
    }
  }
  return (x,z,highway=false,only=0)=>{
    let d=Infinity,point;
    for(const s of segments){
      if(highway&&s.k!=='h'||only&&s.id!==only)continue;
      const a=Math.max(0,Math.min(s.len,dot(x-s.x,z-s.z,s.u,s.v)));
      const X=s.x+a*s.u,Z=s.z+a*s.v,value=sq(x-X)+sq(z-Z);
      if(value>=d)continue;
      d=value;
      point={...s,x:X,z:Z,offset:dot(x-X,z-Z,-s.v,s.u)};
    }
    if(point.k==='h')point.width+=2*widening(point.x,point.z);
    return point;
  };
}

// Positive lateral distance is to the right in the direction of travel.
function frame({x,z,u,v},direction=1){
  return (s,q)=>[x+direction*(s*u-q*v),z+direction*(s*v+q*u)];
}
function front(c,p,s,q,w){
  return wallFrame(p(s,q+w*.5),p(s,q-w*.5),c.at(...p(s,q)));
}
function surface(c,p,start,end,left,right,y,color,steps=1,batch=c.street){
  if(end<=start)return;
  const r=trace([p(start,0),p(end,0)],1.85);
  // trace() has its normal on the left.
  ribbon(batch,c.at,r,Array.from({length:steps+1},(_,i)=>-right+(right-left)*i/steps),y,color);
}
function roadsideSymbol(c,p,s,q,isStop){
  const f=front(c,p,s,q,1),b=c.detail,d=c.fine;
  block(b,f,.461,.539,-.23,2.68,-.048,.037,zinc);
  if(isStop){
    block(b,f,.195,.805,1.98,2.892,.035,.077,blue);
    plane(b,f,.252,.748,2.194,2.821,.086,white);
    plane(d,f,.292,.708,2.378,2.619,.098,dark);
    for(let n=0;n<4;n++)plane(d,f,.321+n*.095,.387+n*.095,2.502,2.589,.106,white);
    for(const t of [.38,.62])plane(d,f,t-.042,t+.042,2.336,2.421,.102,dark);
  }else{
    block(b,f,0,1,1.99,2.99,.025,.07,green);
    plane(b,f,.08,.92,2.07,2.91,.081,blue);
    b.face(f.point(.126,2.152,.091),f.point(.5,2.825,.091),f.point(.874,2.152,.091),white);
    for(let j=-1;j<=1;j++)plane(d,f,.461+j*.147,.541+j*.147,2.19,2.234,.099,black);
    for(const [x,h,u,a] of [[.414,2.262,.495,2.411],[.621,2.262,.495,2.411],
      [.495,2.411,.463,2.564],[.353,2.44,.459,2.523],[.595,2.423,.459,2.523]])
      beam(d,f.point(x,h,.111),f.point(u,a,.111),.035,.035,dark);
    plane(d,f,.412,.5,2.566,2.652,.108,dark);
  }
}

function warning(cell,near,[x,z,d,type,way,margin=1.55]){
  const a=near(x,z,!way,way),p=frame(a,d),c=cell(x,z);
  const f=front(c,p,0,a.width*.5+margin,1);
  block(c.detail,f,.464,.536,-.23,2.43,-.043,.033,zinc);
  const plate=(u,y,r,h,q,col)=>c.detail.face(
    f.point(u-r,y,q),f.point(u+r,y,q),f.point(u,y+h,q),col);
  plate(.5,1.88,.484,.837,.035,red);
  plate(.5,1.953,.368,.635,.052,white);
  const bar=(x,y,X,Y,w)=>beam(c.fine,f.point(x,y,.072),f.point(X,Y,.072),w,w,black);
  if(type==='1.23'){
    for(const [u,h,k] of [[.43,2.218,1],[.634,2.139,.77]]){
      // Two running figures on the crossing approach.
      const line=(x,y,X,Y,w=.036)=>bar(u+x*k,h+y*k,u+X*k,h+Y*k,w*k);
      block(c.fine,f,u-.076*k,u-.011*k,h+.072*k,h+.139*k,.069,.107,black);
      line(-.031,.061,.034,-.063,.055);
      line(.018,-.05,-.067,-.105);
      line(-.067,-.105,-.142,-.195);
      line(.036,-.063,.106,-.127);
      line(.106,-.127,.185,-.103);
      line(-.022,.026,-.087,.008);
      line(-.087,.008,-.126,-.062);
      line(.003,.014,.134,.004);
    }
  }else{
    const path=[[.373,2.006],[.373,2.154],[.398,2.184],[.428,2.18],
      [.566,2.084],[.596,2.084],[.615,2.111],[.615,2.25],[.586,2.309],[.5,2.366]];
    for(let i=1;i<path.length;i++)bar(...path[i-1],...path[i],.037);
  }
}

function bench(c,f,u,w,q){
  for(const x of [u+.23,u+w-.23])block(c.detail,f,x-.054,x+.054,-.02,.48,q-.191,q+.152,iron);
  for(let j=0;j<3;j++)block(c.detail,f,u,u+w,.459,.541,q-.225+.16*j,q-.083+.16*j,timber);
}

function shelter(c,p,name,away,local){
  const span=local?3.06:3.7,depth=local?1.53:1.77,t=span*.5;
  const footprint=[p(-t,away),p(t,away),p(t,away+depth),p(-t,away+depth)];
  const level=Math.max(...footprint.map(q=>c.at(...q)))+.159;
  const f=wallFrame(footprint[0],footprint[1],level),b=c.b,d=c.detail;
  block(b,f,-.15,span+.15,-.84,.006,-depth-.13,.32,concrete);
  block(b,f,0,span,.015,2.371,-depth-.037,-depth+.032,enamel);
  for(const x of [0,span-.062]){
    block(b,f,x,x+.062,.012,2.347,-depth,.029,enamel);
    block(d,f,x-.015,x+.081,.008,2.36,-.04,.065,local?iron:straw);
  }
  for(let x=.067;x<span-.05;x+=.157)
    block(c.fine,f,x,x+.018,.087,2.3,-depth-.052,-depth-.034,light);
  // Blue enamel shell with ochre back, timber seating and a steel fascia.
  plane(d,f,.091,span-.091,.6,2.257,-depth+.045,straw);
  for(const u of [.09,t]){
    const w=t-.127;
    const v=u+w*.5;
    for(let i=0;i<8;i++){
      const h=Math.PI*i/8,j=Math.PI*(i+1)/8;
      d.face(f.point(v,1.14,-depth+.063),
        f.point(v+.4*w*Math.cos(h),1.14+.71*Math.sin(h),-depth+.063),
        f.point(v+.4*w*Math.cos(j),1.14+.71*Math.sin(j),-depth+.063),light);
    }
    plane(d,f,u+w*.1,u+w*.9,.602,1.146,-depth+.063,light);
  }
  bench(c,f,.22,span-.44,-depth+.363);
  block(b,f,-.21,span+.21,2.31,2.41,-depth-.157,.273,local?iron:enamel);
  block(b,f,-.065,span+.065,2.345,2.726,.087,.151,board);
  plane(d,f,.018,span-.018,2.377,2.397,.157,white);
  lettering(c.letters,f,name,t,2.542,.171,Math.min(span-.29,name.length*.232),.262);
  const [x,z]=p(-t-.81,away+.53),bin=wallFrame([x-.298,z],[x+.298,z],c.at(x,z));
  block(d,bin,0,.594,.109,.671,-.286,.274,straw);
  block(d,bin,.057,.538,.669,.69,-.225,.217,dark);
  for(let j=0;j<3;j++)plane(c.fine,bin,.064,.534,.19+j*.118,.212+j*.118,.281,yellow);
  const wall=(u,v,q,r)=>c.collision?.insert?.([[
    f.point(u,0,q),f.point(v,0,q),f.point(v,0,r),f.point(u,0,r)
  ].map(plan)]);
  wall(0,span,-depth,-depth+.09);
  for(const x of [0,span-.086])wall(x,x+.086,-depth,.018);
}

// Two shelters flank the marked crossing outside Вереино. The lettering on
// the older blue-and-yellow side panels follows the 2018 photograph.
function villageBay(c,p,w,name){
  const curb=w+3.24;
  const strip=[[-40,w-.21],[-13,curb],[13,curb],[37,w-.21]];
  for(let i=0;i+1<strip.length;i++){
    const [s,u]=strip[i],[t,v]=strip[i+1],steps=Math.ceil((t-s)/1.8);
    const point=(j,k)=>{
      const f=j/steps,[x,z]=p(s+f*(t-s),w-.26+(u+f*(v-u)-w+.26)*k);
      return [x,c.at(x,z)+.097,z];
    };
    for(let j=0;j<steps;j++)for(const k of [0,.5])
      c.street.quad(point(j,k),point(j+1,k),point(j+1,k+.5),point(j,k+.5),road);
  }
  // Yellow stopping restriction, curb and the paved waiting area.
  surface(c,p,-6.6,6.6,curb-.05,curb+5,.146,road,4);
  surface(c,p,-6.9,6.9,curb-.15,curb+.034,.169,concrete,1);
  for(let j=0;j<8;j++){
    const point=k=>{
      const [x,z]=p(-12+3*k,k%2?w+.35:curb-.21);
      return [x,c.at(x,z)+.13,z];
    };
    beam(c.detail,point(j),point(j+1),.106,.014,yellow);
  }
  roadsideSymbol(c,p,9.44,curb+.8,true);
  const span=3.74,d=1.78,offset=curb+2.61;
  const f=wallFrame(p(-span/2,offset),p(span/2,offset),c.at(...p(0,offset))+.153);
  block(c.b,f,-.25,span+.25,-.61,.015,-d-.19,.39,concrete);
  for(const u of [0,span-.096]){
    for(const q of [0,-d])block(c.b,f,u,u+.096,-.026,2.33,q-.067,q+.056,yellow);
    block(c.b,f,u+.012,u+.084,.351,2.299,-d,-.057,board);
  }
  for(let i=0;i<36;i++){
    const u=i*span/36;
    block(c.detail,f,u,u+span/36+.002,.398,2.23,-d-.046,-d+.031,i%2?board:enamel);
  }
  bench(c,f,.24,span-.48,-d+.374);
  const roof=(u,q)=>f.point(u,2.42-.344*Math.pow((q+d/2)/(d*.5+.3),2),q);
  for(let i=0;i<8;i++){
    const q=-d-.3+i*(d+.6)/8,t=q+(d+.6)/8;
    c.b.quad(roof(-.19,q),roof(span+.19,q),roof(span+.19,t),roof(-.19,t),enamel);
    for(const u of [-.19,span+.19])beam(c.detail,roof(u,q),roof(u,t),.059,.037,straw);
  }
  for(const side of [-1,1]){
    const u=side>0?span+.135:-.135;
    const a=f.point(u,0,-d/2+side*.975),b=f.point(u,0,-d/2-side*.975);
    const sign=wallFrame(plan(a),plan(b),a[1]);
    block(c.b,sign,0,1.95,1.824,2.263,0,.037,white);
    plane(c.detail,sign,.023,1.927,1.848,2.24,.044,board);
    lettering(c.letters,sign,name,.975,2.04,.054,1.74,.291);
  }
}

const stopRoad={1:314964017,2:314964017,3:164921414,4:164921414,
  5:373857304,6:993323096,7:993323096,8:47982931,9:47982931,12:54393777};

function stop(cell,near,[x,z,title,id,way,covered,onPad,axis,style]){
  const a=axis?{x:x+axis[1]*axis[3],z:z-axis[0]*axis[3],u:axis[0],v:axis[1],
    width:axis[2],offset:axis[3],k:'g'}:
    near(x,z,way===undefined?id>0&&id!==3622965488:way===0,way??stopRoad[-id]);
  const c=cell(x,z),p=frame(a,a.offset<0?-1:1);
  const w=a.width/2,major=a.k==='h',hasCover=covered??((major&&id!==897277647)||id===-9);
  if(style==='vereino'){villageBay(c,p,w,title);return;}
  if(id===-12){
    const q=Math.abs(a.offset);
    surface(c,p,-5.49,5.49,q-1.73,q+1.73,.126,beige,2);
    surface(c,p,-3.25,2.58,w-.26,q-1.67,.074,gravel,4,c.loose);
    roadsideSymbol(c,p,3.92,q-.93,true);
    shelter(c,p,title,q-.23,true);
    return;
  }
  if(!major){
    const edge=Math.max(w+1.08,Math.abs(a.offset));
    const q=onPad?edge:Math.min(w+3.8,edge);
    const stopWidth=hasCover?3.26:1.63;
    if(id===-41052)surface(c,p,-3.85,4.35,w-.36,q-.89,.101,gravel,2,c.loose);
    surface(c,p,-3.8,4.3,q-1.27,q+stopWidth,.117,beige,2);
    roadsideSymbol(c,p,hasCover?2.73:1.15,q,true);
    if(hasCover)shelter(c,p,title,q+.14,true);
    else if(id===-2||id===-4||id===-6||id===3622965488){
      const f=wallFrame(p(-2,q+.6),p(0,q+.6),Math.max(c.at(...p(-2,q+.6)),c.at(...p(0,q+.6)))+.116);
      bench(c,f,.055,1.94,0);
    }
    return;
  }
  const curb=w+3.53;
  // Taper the pull-out at both ends. Keep the waiting platform and its sign
  // outside the travelled way, including stops surveyed near the centreline.
  const bay=[[-23,w-.21],[-8.9,curb],[8.9,curb],[23,w-.21]];
  for(let j=1;j<bay.length;j++){
    const [lo,l]=bay[j-1],[hi,h]=bay[j];
    const count=Math.ceil((hi-lo)/1.35);
    const point=(n,r)=>{
      const t=n/count,m=lo+(hi-lo)*t;
      const [x,z]=p(m,w-.28+(l+(h-l)*t-w+.28)*r);
      return [x,c.at(x,z)+.114,z];
    };
    for(let i=0;i<count;i++)for(const q of [0,.5])
      c.street.quad(point(i,q),point(i+1,q),point(i+1,q+.5),point(i,q+.5),road);
  }
  surface(c,p,-8.92,8.92,curb,curb+3.63,.136,concrete,2);
  for(let s=-9;s<9;s+=1.5){
    const v=point=>{
      const [x,z]=p(point,curb+.055);
      return [x,c.at(x,z)+.148,z];
    };
    beam(c.detail,v(s),v(s+1.5),.17,.18,Math.round(s/1.5)%2?white:dark);
  }
  for(let s=-15;s<15;s+=3.1)
    surface(c,p,s,s+1.19,w-.226,w-.101,.143,white);
  roadsideSymbol(c,p,4.75,curb+.65,true);
  if(hasCover)shelter(c,p,title,curb+1.508,false);
}

function crossing(cell,near,[x,z,,,way]){
  const a=near(x,z,!way,way),c=cell(x,z),p=frame(a),w=a.width*.5;
  for(let i=-4;i<=4;i++){
    const s=i*.879;
    surface(c,p,s-.216,s+.216,-w+.123,w-.123,.149,i%2?white:yellow,6);
  }
  for(const d of [-1,1]){
    const q=frame(a,d);
    roadsideSymbol(c,q,-2.716,w+1.67,false);
    surface(c,q,-2.38,2.38,w+.025,w+2.25,.118,beige,2);
  }
}


function arrow(c,f,u,y,direction){
  const p=(x,h)=>f.point(u+(direction?x*direction:h),y+(direction?h:-x),.098);
  c.detail.quad(p(.173,-.04),p(.173,.04),p(-.026,.04),p(-.026,-.04),white);
  c.detail.face(p(-.232,0),p(-.018,-.13),p(-.018,.13),white);
}

// Text and distances are the ones visible on the approach boards. Positive
// direction is eastbound. A negative turn means left from that driver's view.
const directions=[
  [-42736.47,6214.65,1,[['УСПЕНКА  2',1]]],
  [-41420.4,7442.33,1,[['АНДРЮКОВО  3',-1]]],
  [-41420.4,7442.33,-1,[['АНДРЮКОВО  3',1]]],
  [-38587.2,8482.78,1,[['ЧЕСНОКОВО  2',-1]]],
  [-38587.2,8482.78,-1,[['ЧЕСНОКОВО  2',1]]],
  [-35513.97,7246.52,1,[['ЧУСОВОЙ  37',0],['НИКИФОРОВО  3',1]]],
  [-35513.97,7246.52,-1,[['ПЕРМЬ  79',0],['БЕРЕЗНИКИ  192',0],['НИКИФОРОВО  3',-1]]],
  [-32880.45,5366.44,1,[['ЧУСОВОЙ  34',0],['ЦЕНТРАЛЬНЫЙ  5',1]]],
  [-28804.26,2923.08,1,[['ЧУСОВОЙ',0],['ШУШПАНКА',-1]]],
  [-27141.31,2795.67,1,[['ЧУСОВОЙ  26',0],['ШУШПАНКА  1',-1]],17],
  [-27141.31,2795.67,-1,[['ПЕРМЬ  90',0],['БЕРЕЗНИКИ  204',0],['ШУШПАНКА  1',1]]],
  [-22240.17,729.56,-1,[['ПЕРМЬ  95',0],['БЕРЕЗНИКИ  209',0],['МОХНУТИНО  1',-1],['КУЧИНО  3',-1]]],
  [-20398.2,422.37,1,[['ЧУСОВОЙ  19',0],['БОРИСОВО  1',1],['КОПАЛЬНО  3',1]]],
  [-20398.2,422.37,-1,[['ПЕРМЬ  97',0],['БЕРЕЗНИКИ  211',0],['БОРИСОВО  1',-1],['КОПАЛЬНО  3',-1]]],
  [-17836.86,-845.38,1,[['КОПАЛЬНО  1',1]]],
  [-17836.86,-845.38,-1,[['КОПАЛЬНО  1',-1]]]
];

function boardAt(c,p,s,q,items,water=false){
  const N=items.length,padding=water?.43:1.01;
  const w=Math.max(2.35,Math.max(...items.map(([t])=>t.length))*.206+padding);
  const f=front(c,p,s,q+w/2,w);
  const low=water?1.34:1.72,high=low+N*.53+.11;
  for(const u of [w*.15,w*.85]){
    const [x,,z]=f.point(u,0);
    const foot=c.at(x,z);
    beam(c.b,[x,foot-.16,z],f.point(u,high-.147),.073,.074,white);
    beam(c.detail,[x,foot-.115,z],[x,foot+.512,z],.079,.081,black);
  }
  block(c.b,f,0,w,low,high,-.039,.062,white);
  plane(c.b,f,.033,w-.033,low+.031,high-.031,.076,board);
  for(let j=0;j<N;j++){
    const [text,dir]=items[j],h=high-.322-j*.53;
    const side=dir??items[j-1]?.[1]??0;
    const offset=water?0:side===1?.245:-.245;
    if(!water&&dir!==null)arrow(c,f,dir===1?.349:w-.349,h,dir);
    if(j>0&&dir!==null&&items[j-1][1]!==dir)plane(c.detail,f,.051,w-.051,h+.25,h+.272,.087,white);
    lettering(c.letters,f,text,w/2+offset,h,.096,Math.min(w-padding+.06,text.length*.225),.324);
  }
}

// The monastery and the town share one long, three-post blue board on
// the approach to Брагино from Пермь (Street View, July 2018).
function braginoBoard(cell,near){
  const a=near(-39202,8726,true),p=frame(a);
  const c=cell(...p(0,a.width/2+4.6)),f=front(c,p,0,a.width/2+4.6,6);
  for(const u of [1.49,3,4.51]){
    const [x,,z]=f.point(u,0);
    beam(c.b,[x,c.at(x,z)-.19,z],f.point(u,3.74),.091,.091,white);
  }
  block(c.b,f,0,6,1.78,3.94,-.046,.059,white);
  plane(c.b,f,.048,5.952,1.821,3.899,.067,board);
  const rows=['ВЕРХНЕ-ЧУСОВСКАЯ','КАЗАНСКАЯ ТРИФОНОВА','ПУСТЫНЬ','ВЕРХНЕ-ЧУСОВСКИЕ','ГОРОДКИ'];
  rows.forEach((text,i)=>{
    const w=text.length*.223;
    lettering(c.letters,f,text,5.838-w/2,3.63-i*.392,.093,w,.334);
  });
  lettering(c.letters,f,'2',1.27,2.846,.093,.223,.334);
  lettering(c.letters,f,'6 5',1.27,2.062,.093,.617,.334);
  // The lettering atlas has no decimal comma.
  plane(c.detail,f,1.234,1.302,1.91,1.987,.096,white);
  c.detail.face(f.point(1.236,1.912,.096),f.point(1.296,1.912,.096),
    f.point(1.323,1.849,.096),white);
  arrow(c,f,.443,2.851,1);
}

const namedSpans={
  93770369:'УСОЛКА',121042556:'БРУСУН',121042558:'ШУШПАНКА',
  167775999:'БОЯРКА',167776329:'СТЕПКОВКА'
};
function signs(cell,near,roads,plan){
  braginoBoard(cell,near);
  for(const [x,z,d,labels,back=38,way] of directions.concat(plan.signs??[])){
    const a=near(x,z,!way,way),p=frame(a,d);
    const setback=way===375515460?2.42:1.7;
    boardAt(cell(...p(-back,6)),p,-back,way?a.width/2+setback:5.88,labels);
  }
  for(const [x,z,d,text,way,margin=1.5,axis] of plan.entry??[]){
    // The approach from Саламатово starts on the original city mesh.
    const a=axis?{x,z,u:axis[0],v:axis[1],width:axis[2]}:near(x,z,!way,way);
    const p=frame(a,d),q=a.width/2+margin;
    boardAt(cell(...p(0,q)),p,0,q,[[text]],true);
  }
  for(const [,width,k,p,id] of roads){
    if(!namedSpans[id])continue;
    for(const d of [1,-1]){
      const [x,z]=d===1?p[0]:p.at(-1);
      const aim=frame(near(x,z,true),d);
      const s=id===121042556&&d===1?-7.1:id===121042558&&d===-1?-7.5:-15;
      boardAt(cell(...aim(s,6)),aim,s,width/2+1.74,[['Р. '+namedSpans[id]]],true);
    }
  }
}

// Black and white pressed steel at the outside bends of Мичурино and
// Нижнее Калино. The folded profile follows the verge between each post.
function guardrail(cell,path){
  const line=trace(path,1.34);
  let previous,post=0;
  const length=line.at(-1)?.s??0;
  for(const {x,z,nx,nz,s} of line){
    const c=cell(x,z),ground=c.at(x,z);
    const top=.78-.42*Math.max(0,1-Math.min(s,length-s)/3.55);
    const point=(h,q)=>[x+q*nx,ground+top+h,z+q*nz];
    const face=[point(0,-.039),point(-.083,.045),point(-.173,-.007),
      point(-.258,.045),point(-.326,-.039)];
    if(previous){
      const paint=s%5.28<1.33?dark:white;
      for(let k=1;k<face.length;k++){
        c.detail.quad(previous[k-1],face[k-1],face[k],previous[k],paint);
      }
    }
    if(s>=post||s===length){
      post=s+3.35;
      beam(c.b,point(-top-.19,-.095),point(-.04,-.095),.113,.101,dark);
      beam(c.fine,point(-.165,-.126),point(-.165,.047),.053,.053,zinc);
    }
    previous=face;
  }
}

function drain(cell,[,x,z,w,angle,head]){
  const c=cell(x,z),u=Math.cos(angle),v=Math.sin(angle);
  const p=frame({x,z,u,v});
  if(head<.3){
    // Low field ford. Leave wet grass and pale stones on both shoulders.
    for(const side of [-1,1])for(let s=-3.9;s<=4;s+=1.37){
      const [a,b]=p(s,side*(w*.5+.21*Math.sin(2*s)));
      const f=wallFrame([a-.217,b-.01],[a+.212,b+.008],c.at(a,b));
      block(c.fine,f,.046,.386,-.132,.126,-.137,.131,s>0?gravel:concrete);
    }
    return;
  }
  const level=c.at(x,z);
  for(const d of [-1,1]){
    const q=d*(w*.5+1.06);
    const f=wallFrame(p(d*1.427,q),p(-d*1.427,q),level);
    block(c.detail,f,.118,2.735,-head-.49,.135,-.43,.015,concrete);
    const center=f.point(1.425,-head+.362,.052);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,r=(j+1)*Math.PI/6;
      const tip=(t,s)=>f.point(1.425+Math.cos(t)*s,-head+.362+Math.sin(t)*s,.053);
      c.detail.face(center,tip(a,.477),tip(r,.477),dark);
      c.detail.quad(tip(a,.475),tip(a,.563),tip(r,.563),tip(r,.475),beige);
    }
    for(const s of [.19,2.574]){
      block(c.detail,f,s-.086,s+.086,.021,.61,-.318,-.143,white);
      block(c.fine,f,s-.092,s+.092,.329,.497,-.324,-.136,dark);
    }
  }
}

function junctions(cell,roads){
  const nodes=new Map(),add=([x,z],[a,b],width,k,path,index,dir)=>{
    const size=Math.hypot(a-x,b-z);
    if(size<.35)return;
    const key=Math.round(x*100)+','+Math.round(z*100);
    let node=nodes.get(key);
    if(!node)nodes.set(key,node={x,z,arms:[]});
    node.arms.push({u:(a-x)/size,v:(b-z)/size,half:width/2+(k==='h'?widening(x,z):0),k,size,
      angle:Math.atan2(b-z,a-x),path,index,dir});
  };
  for(const [,w,k,p] of roads)if(k!=='p')for(let i=1;i<p.length;i++){
    add(p[i-1],p[i],w,k,p,i-1,1);
    add(p[i],p[i-1],w,k,p,i,-1);
  }
  const follow=(a,run)=>{
    const path=[a.path[a.index]];
    for(let j=a.index+a.dir;a.path[j]&&run>.01;j+=a.dir){
      const [x,z]=path.at(-1),[u,v]=a.path[j],length=Math.hypot(u-x,v-z);
      if(length<.02)continue;
      const t=Math.min(1,run/length);
      path.push([x+(u-x)*t,z+(v-z)*t]);
      run-=length;
    }
    return trace(path,1.8);
  };
  const junctions=[];
  for(const {x,z,arms} of nodes.values()){
    if(arms.length<3)continue;
    const highway=arms.some(a=>a.k==='h');
    if(highway)junctions.push([x,z]);
    const paved=highway||arms.some(a=>a.k==='a');
    const ramp=highway&&arms.some(a=>a.k!=='h'&&a.k!=='a')&&widening(x,z)===0;
    const c=cell(x,z),batch=paved?c.street:c.loose;
    const material=ramp?gravel:paved?road:arms.every(a=>a.k==='d')?dirt:gravel;
    const height=highway?.111:paved?.083:.067;
    arms.sort((a,b)=>a.angle-b.angle);
    for(let i=0;i<arms.length;i++){
      const a=arms[i],b=arms[(i+1)%arms.length];
      const angle=(b.angle-a.angle+2*Math.PI)%(2*Math.PI);
      if(angle<.46||angle>2.61)continue;
      const sin=Math.sin(angle),cos=Math.cos(angle);
      const length=(b.half+a.half*cos)/sin;
      const h=x+a.u*length-a.v*a.half,l=z+a.v*length+a.u*a.half;
      const radius=Math.min(ramp?4.19:highway?(widening(x,z)>2?17.4:10.65):paved?5.4:3.26,.46*(a.size+b.size)+1.93);
      const tip=(arm,run,side)=>{
        const at=follow(arm,Math.max(1,run+radius)).at(-1);
        return [at.x-side*at.nx*arm.half-h,at.z-side*at.nz*arm.half-l];
      };
      const [du,dv]=tip(a,length,1),[eu,ev]=tip(b,(a.half+b.half*cos)/sin,-1);
      // Carry the inner fan beneath the curved approach. At long slip
      // radii its first chord can miss the road by more than half a metre.
      const lap=highway&&radius>13?1.72:.54;
      const shape=(t,r)=>{
        const u=h+(sq(1-t)*du+sq(t)*eu)*r-lap*(1-r)*(a.u+b.u);
        const v=l+(sq(1-t)*dv+sq(t)*ev)*r-lap*(1-r)*(a.v+b.v);
        return [u,c.at(u,v)+height,v];
      };
      const count=highway?7:4;
      for(let j=0;j<count;j++){
        const t=j/count,q=(j+1)/count;
        if(!highway)batch.face(shape(t,0),shape(t,1),shape(q,1),material);
        else{
          batch.face(shape(t,0),shape(t,.43),shape(q,.43),material);
          batch.quad(shape(t,.43),shape(t,1),shape(q,1),shape(q,.43),material);
        }
      }
    }
    if(highway)for(const a of arms)if(a.k!=='h'){
      const span=ramp?6.12:widening(x,z)>2?32.6:18.76;
      const approach=follow(a,span).filter(r=>r.s>1.31);
      if(approach.length>1)ribbon(c.street,c.at,approach,
        [-a.half,-a.half*.34,a.half*.34,a.half],.119,ramp?gravel:road);
    }
  }
  return junctions;
}


// The aerial reference shows separate turning lanes at Брагино and on
// the approach to the Усолка. The shorter junction at Брусун has painted
// channelisation islands within the common asphalt apron.
function stripe(c,r,t,a,b=a,width=.122,y=.154){
  const point=(p,q)=>{
    const x=p.x-p.nx*q,z=p.z-p.nz*q;
    return [x,c.at(x,z)+y,z];
  };
  const w=width*.5;
  c.street.quad(point(r,a-w),point(t,b-w),point(t,b+w),point(r,a+w),white);
}

function laneArrow(c,p,s,q,turn){
  const at=(u,v)=>{
    const [x,z]=p(s+u,q+v);
    return [x,c.at(x,z)+.179,z];
  };
  surface(c,p,s-2.3,s+.367,q-.101,q+.101,.178,white);
  if(!turn){
    c.street.face(at(2.04,0),at(.301,-.466),at(.301,.466),white);
  }else{
    c.street.quad(at(.194,0),at(.416,0),at(.416,turn*.782),at(.194,turn*.782),white);
    c.street.face(at(.305,turn*1.282),at(-.028,turn*.725),at(.64,turn*.725),white);
  }
}

function widenPaint(cell,roads,network,near){
  for(const [,w,k,points,id] of roads){
    if(k!=='h'||network.bridges.includes(id))continue;
    const row=trace(points,1.94);
    for(let j=1;j<row.length;j++){
      const a=row[j-1],b=row[j],x=(a.x+b.x)/2,z=(a.z+b.z)/2;
      const reach=widening(x,z);
      if(!reach)continue;
      const [X,Z,left,right,fade,extra]=lanes.find(([u,v,l,r])=>
        Math.hypot(x-u,z-v)<(x<u?l:r));
      const s=Math.hypot(x-X,z-Z)*(x<X?-1:1),toEnd=(s<0?left:right)-Math.abs(s);
      const c=cell(x,z),q=w/2-.195;
      const qa=q+widening(a.x,a.z),qb=q+widening(b.x,b.z);
      const zebra=network.crossings.some(([u,v])=>sq(u-x)+sq(v-z)<23);
      if(zebra)continue;
      const branch=Math.abs(s)<(X>-12000?32:14);
      if(!branch){
        for(const side of [-1,1]){
          const bay=network.stops.some(([u,v])=>sq(u-x)+sq(v-z)<23*23&&
            side*((u-x)*a.nx+(v-z)*a.nz)<0);
          if(!bay)stripe(c,a,b,side*qa,side*qb);
        }
      }
      if(Math.abs(s)>6){
        if(toEnd>fade*.9||extra<2){
          for(const side of [-1,1])stripe(c,a,b,.135*side);
        }else stripe(c,a,b,0);
      }
      if(extra>2&&Math.abs(s)>15&&reach>2.18){
        if(Math.abs(s)%6.32<2.66){
          for(const side of [-1,1])stripe(c,a,b,side*(qa-3.43),side*(qb-3.43));
        }
      }
      // The central island at the Брусун turn tapers to the through lanes.
      if(X>-12000&&Math.abs(s)>31&&toEnd>7){
        const h=Math.min(1.89,Math.max(0,reach-.072));
        const q=-h;
        stripe(c,a,b,q);stripe(c,a,b,-q);
        if(Math.abs(s)%5.93<1.96)stripe(c,a,b,q,-q,.248);
      }
    }
  }
  for(const [x,z,,,,extra] of lanes){
    if(extra<2)continue;
    for(const direction of [-1,1]){
      const p=frame(near(x,z,true),direction),c=cell(x,z);
      laneArrow(c,p,-32,5.13,0);
      laneArrow(c,p,-32,1.78,-1);
    }
  }
  // Close narrow wedges between the three surveyed arms in Верхнее Калино.
  const c=cell(-10864,-3485);
  const routes=[725180904,725180906].map(id=>roads.find(r=>r[4]===id)[3]);
  const top=[-10867.58,-3511.64],foot=[-10863.61,-3479.25];
  const place=(x,z,h=.127)=>[x,c.at(x,z)+h,z];
  for(const path of routes){
    const ring=path[0][1]<path.at(-1)[1]?path:path.slice().reverse(),r=trace(ring,1.81);
    const size=r.at(-1).s;
    const point=(j,t)=>{
      const {x,z,s}=r[j],w=s/size;
      const u=top[0]+(foot[0]-top[0])*w,v=top[1]+(foot[1]-top[1])*w;
      return place(u+(x-u)*t,v+(z-v)*t);
    };
    for(let i=1;i<r.length;i++){
      const last=r[i].s/size;
      const bands=5;
      if(last<.031)continue;
      for(let k=0;k<bands;k++){
        const a=k/bands,b=(k+1)/bands;
        c.street.quad(point(i-1,a),point(i,a),point(i,b),point(i-1,b),road);
      }
    }
  }
  for(const [a,b,d] of [
    [[-10869.05,-3497],[-10878.74,-3479.25],[-10868.59,-3483.3]],
    [[-10864.78,-3501],[-10861.51,-3486.16],[-10849.14,-3491.12]]
  ]){
    const edge=(q,r,w=.15)=>ribbon(c.street,c.at,trace([q,r],1.5),[-w/2,w/2],.175,white);
    const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    edge(a,b);edge(b,d);edge(d,a);
    for(let u=.19;u<=.91;u+=.145)edge(mix(a,b,u),mix(a,d,u-.108),.24);
  }
}

function roadPosts(cell,roads,plan,joins){
  // Visible red reflectors stay on the outer edge of the gravel, leaving
  // both shoulders of the carriageway open at each turn and stopping bay.
  const skip=joins.concat(plan.crossings,plan.stops);
  for(const [,width,k,p,i] of roads){
    if(k!=='h'||plan.bridges.includes(i))continue;
    const path=trace(p,18),last=path.at(-1)?.s??0;
    let next=54;
    for(const a of path){
      if(a.s<next||last-a.s<25)continue;
      next+=Math.abs(a.x)%17+99;
      if(skip.some(([x,z])=>sq(a.x-x)+sq(a.z-z)<34*34))continue;
      for(const d of [-1,1]){
        const w=width*.5+1.248+widening(a.x,a.z);
        const x=a.x-d*w*a.nx,z=a.z-d*w*a.nz,c=cell(x,z);
        const f=wallFrame([x+d*a.nx*.079,z+d*a.nz*.079],[x-d*a.nx*.079,z-d*a.nz*.079],c.at(x,z));
        plane(c.detail,f,0,.158,-.13,.88,0,white);
        plane(c.detail,f,0,.158,.522,.766,.014,dark);
        plane(c.fine,f,.026,.132,.61,.693,.024,red);
        const side=wallFrame([x,z],[x-d*a.nz*.12,z+d*a.nx*.12],c.at(x,z));
        plane(c.detail,side,0,.12,-.128,.878,0,white);
      }
    }
  }
}

export function roadDetails(cell,roads,plan){
  const near=edgesOf(roads);
  const joins=junctions(cell,roads);
  widenPaint(cell,roads,plan,near);
  roadPosts(cell,roads,plan,joins);
  for(const row of plan.stops)stop(cell,near,row);
  for(const row of plan.crossings)crossing(cell,near,row);
  for(const row of plan.drains)drain(cell,row);
  signs(cell,near,roads,plan);
  for(const row of plan.warnings??[])warning(cell,near,row);
  for(const path of plan.barriers??[])guardrail(cell,path);
  for(const path of plan.walks??[]){
    const c=cell(...path[path.length>>1]),line=trace(path,1.36);
    // Gravel separates the kerb from the painted edge and tapers into the bay.
    ribbon(c.loose,c.at,line.filter(a=>a.s>13),[-1.61,-.58],.052,beige);
    ribbon(c.street,c.at,line,[-.66,0,.66],.129,road);
    for(const s of [-1,1]){
      const q=s*.69;
      ribbon(c.street,c.at,line,[q-.069,q+.069],.157,concrete);
    }
  }
  for(const [kind,path] of plan.pads??[]){
    const c=cell(...path[0]);
    const fill={a:road,c:concrete,d:dirt,g:gravel}[kind]??gravel;
    drapePolygon(kind==='a'?c.street:c.loose,c.at,path,fill,.093,4.2);
  }
}
