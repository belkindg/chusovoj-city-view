import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {resident,bicycle,transport} from './peak_life_models.js';
import {axes,wall,corners,strip,patch,bench,label,post,
  paint,paints,cream,timber,iron,stone,green,tar,dark,zinc} from './ne_vse_geometry.js';
import site from './ne_colony.json';

const origin=site.front.box,angle=origin[4],{xy}=axes(origin);
const soil=paint('#968167'),grit=paint('#b5a589'),sand=paint('#c9b38f'),rut=paint('#a48c6a');
const wood=paints('#ad875f #9d764f #8e6f4c #a68b65 #a07d57');
const neutral=paints('#a18c6f #88755e #83745e #907353 #9f8c74');
const paintwork=paints('#648074 #4c7777 #e0d6be #737151 #a27b55');
const trunk=paint('#d8d7ca'),bark=paint('#746040');
const salat=paints('#769255 #668449 #85a050 #62783a');
const leaf=paints('#75904b #6f884b #97a955 #84994b');
const berry=paints('#bf6a4d #d69533 #d4b65a #d7cfc1');
const hole=paint('#3d3328'),paper=paint('#e7dbb6');
const bind=(collision,box)=>collision.insert([corners(box)]);

function lane(b,[kind,w,path]){
  const {at}=b;
  if(kind==='board'){
    const n=65;
    strip(b.solid,at,path,w,wood[2],.088,.62,0,true);
    // Дощатый настил с отдельными поперечными стыками.
    for(let i=0;i<n;i++){
      const mid=(i+.5)/n,d=9.51+15.99*mid;
      strip(b.solid,at,[xy(-2-w/2,d),xy(-2+w/2,d)],15.99/n-.018,neutral[i%5],.102,.74);
    }
    return;
  }
  if(kind==='lane'){
    // Все полосы опираются на общие рёбра, в том числе на поперечном уклоне.
    const edges=[-w/2-.1,-w/2,-.916,-.554,.554,.916,w/2,w/2+.1];
    const shades=[soil,grit,rut,grit,rut,grit,soil];
    for(let i=0;i<7;i++){
      const a=edges[i],c=edges[i+1];
      strip(b.soil,at,path,c-a,shades[i],.077,.79,(a+c)*.5);
    }
  }else if(kind==='walk'){
    strip(b.soil,at,path,w,sand,.106,.61);
  }else{
    const step=path[0][1]>-5985?.369:.82;
    for(const side of [-1,1])strip(b.soil,at,path,w*.23,soil,.08,step,side*.385*w);
    strip(b.soil,at,path,w*.54,grit,.08,step);
  }
}

function fence(b,line,key,collision){
  const {at}=b,tone=paintwork[Math.floor(key/3)%5];
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[X,Z]=line[j];
    const l=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)*180/Math.PI;
    const box=[(x+X)/2,(z+Z)/2,l,.083,a],{xy}=axes(box);
    bind(collision,box);
    const n=Math.ceil(l/2.33);
    for(let k=0;k<=n;k++){
      const u=l*(k/n-.5),[ox,oz]=xy(u,0),y=at(ox,oz);
      post(b.solid,ox,oz,y-.169,y+1.04,.106,tone,true);
      if(k===n)continue;
      const [ex,ez]=xy(u+l/n,0),ey=at(ex,ez);
      for(const h of [.245,.706])beam(b.fine,[ox,y+h,oz],[ex,ey+h,ez],.065,.077,neutral[1]);
      const count=Math.max(2,Math.round(l/n/.171));
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,[sx,sz]=xy(u+t*l/n,-.049);
        const low=y+(ey-y)*t,h=low+.903+.047*Math.cos(t*6.28);
        const f=wall([sx,sz,.112,.018,a],0,low),p=f.point;
        plane(b.solid,f,0,.112,.095,h-low,0,tone);
        b.solid.face(p(0,h-low),p(.112,h-low),p(.056,h-low+.066),tone);
      }
    }
  }
}

function notice(b,u,d,collision){
  const [x,z]=xy(u,d),y=b.at(x,z),box=[x,z,2.66,.218,angle+180],f=wall(box,0,y);
  for(const t of [.192,2.468])block(b.solid,f,t-.061,t+.061,-.21,2.137,-.11,.037,green);
  block(b.solid,f,0,2.66,.829,2.017,-.101,.041,paint('#456478'));
  block(b.solid,f,-.116,2.777,2.037,2.129,-.251,.281,tar);
  for(let i=0;i<5;i++){
    const a=.156+i*.486,h=1.645-.039*(i%2);
    plane(b.fine,f,a,a+.396,h-.551,h,.074,i===3?cream:paper);
    for(let row=0;row<9;row++){
      const w=.246+((i+row*5)%8)*.013;
      plane(b.fine,f,a+.037,a+.037+w,h-.074-.049*row,h-.063-.049*row,.081,row?stone:dark);
    }
  }
  label(b,f,1.33,1.842,.083,'ОБЪЯВЛЕНИЯ',2.438,.264,'#345369','#f6edd1');
  bind(collision,box);
}
function rest(b,collision,x,z,a){
  bench(b,x,z,a,wood[0]);
  bind(collision,[x,z,1.95,.464,a]);
}
function publicSide(region,collision){
  const b=region.cell(...xy(0,10)),{at}=b;
  patch(b.soil,at,[...xy(-2,16.55),23.8,16.22,angle],grit,.042,.89);
  strip(b.soil,at,[xy(-18,9.37),xy(20.6,9.37)],2.96,soil,.055,1.05);
  notice(b,4.38,11.56,collision);
  const sit=xy(-7.56,10.123);
  rest(b,collision,...sit,angle+180);
  const [x,z]=xy(4.8,13.42);
  const [U,V]=xy(-6.05,11.33);
  resident(b.solid,[sit[0],at(...sit)+.028,sit[1]],angle+180,'read',2);
  resident(b.solid,[x,at(x,z)+.042,z],angle,'shopper',6);
  resident(b.solid,[U,at(U,V)+.048,V],angle-22,'man',3);
  const [a,c]=xy(8.4,10.03);
  bicycle(b.solid,[a,at(a,c)+.056,c],angle-90,3);
}

// Небольшие группы берёз и цветов принадлежат старой улице.
function crown(batch,x,y,z,r,h,col,n=7){
  const top=[x,y+h,z],foot=[x,y-.86*h,z];
  const point=(i,s,t)=>[x+r*s*Math.cos(6.2831853*i/n),y+t*h,z+r*s*Math.sin(6.2831853*i/n)];
  for(let i=0;i<n;i++){
    const a=point(i,.887,-.34),c=point(i+1,.887,-.34);
    const f=point(i+.27,.932,.286),g=point(i+1.27,.932,.286);
    batch.face(foot,a,c,col);batch.quad(a,c,g,f,col);batch.face(g,f,top,col);
  }
}
function birch(region,x,z,h,key){
  const b=region.cell(x,z),y=b.at(x,z);
  const lean=key%2?.295:-.277;
  beam(b.solid,[x,y-.16,z],[x+lean,y+h*.72,z+.14],.181,.185,trunk);
  for(let i=0;i<9;i++){
    const t=.026+.0365*i+.012*Math.sin(i*12.95+key*.44),u=x+lean*t/.72,v=z+.14*t/.72;
    const f=wall([u,v,.15,.18,i*73+key],0,y+h*t);
    plane(b.fine,f,.021,.147,0,.042+.023*(i%3),.023,bark);
  }
  for(let i=0;i<3;i++){
    const a=2.09*i+key,cx=x+Math.cos(a)*h*.087,cz=z+Math.sin(a)*h*.091;
    beam(b.solid,[x+lean*.62,y+h*.425,z+.071],[cx,y+h*.632,cz],.079,.081,bark);
    crown(b.solid,cx,y+h*(.572+.045*i),cz,h*.146,h*.253,leaf[(i+key)%4]);
  }
  crown(b.solid,x+lean,y+h*.768,z,h*.142,h*.254,leaf[(key+3)%4]);
}
function garden(b,house){
  const {box,doors,paint:k,front}=house,{xy,l,w}=axes(box),s=front===2?1:-1;
  const [x,z]=xy(0,s*(w/2+1.937)),r=box[4],size=doors[1]-doors[0]-2.97;
  patch(b.soil,b.at,[x,z,size,1.46,r],paint('#6d513c'),.058,.718);
  for(let row=0;row<2;row++){
    const n=Math.ceil(size/.49);
    for(let i=0;i<n;i++){
      const [a,c]=xy((i+.5)*size/n-size*.5,s*(w/2+1.652+.56*row)),y=b.at(a,c);
      crown(b.fine,a,y+.184,c,.243,.239,salat[(i+k+row)%4],5);
      if(row&&i%3!==2){
        const top=y+.388+.079*Math.sin(i*3.12);
        crown(b.fine,a,top,c,.111,.096,berry[(i+k)%4],5);
      }
    }
  }
}
function laundry(b,x,z,a,length){
  const {xy,point:q}=axes([x,z,length,.4,a]),y=b.at(x,z);
  for(const u of [-length/2,length/2]){
    const [X,Z]=xy(u,0);
    post(b.solid,X,Z,b.at(X,Z)-.19,y+2.196,.097,wood[1],true);
  }
  const top=u=>y+1.899+.202*(2*u/length)**2;
  for(let i=0;i<10;i++){
    const u=length*(i/10-.5),t=u+length/10;
    beam(b.fine,q(u,0,top(u)),q(t,0,top(t)),.018,.023,iron);
  }
  const cloth=paints('#eee8d3 #6b8c98 #ba9b8c #efe2b6 #c6ccbf');
  for(let i=0;i<5;i++){
    const u=length*(i/5-.488),span=length*.174,h=[1.09,.88,.689,1.14,.731][i];
    for(let j=0;j<4;j++){
      const r=u+j*span/4,s=r+span/4,w=j%2?.024:.144,v=j%2?.144:.024;
      b.solid.quad(q(r,.007,top(r)),q(s,.007,top(s)),q(s,v,top(s)-h),q(r,w,top(r)-h),cloth[i]);
    }
    for(const u0 of [u+.068,u+span-.073])beam(b.fine,q(u0,.01,top(u0)+.079),q(u0,.031,top(u0)-.061),.036,.044,wood[0]);
  }
}

function pump(b,collision){
  const box=[15318,-6135,1.46,1.12,43],f=wall(box,0,b.at(...box.slice(0,2))),p=f.point;
  block(b.solid,f,0,1.46,-.215,.121,-1.12,0,stone);
  block(b.solid,f,.335,.553,.122,1.324,-.69,-.463,green);
  block(b.solid,f,.29,.59,1.151,1.427,-.72,-.426,paint('#477160'));
  block(b.solid,f,.508,.934,.921,1.021,-.652,-.548,iron);
  block(b.solid,f,.864,.946,.784,.988,-.652,-.548,iron);
  beam(b.solid,p(.438,1.352,-.513),p(.092,1.592,-.513),.055,.064,tar);
  beam(b.solid,p(.092,1.592,-.513),p(-.449,1.292,-.513),.055,.064,tar);
  block(b.fine,f,.731,1.119,.119,.497,-.73,-.373,zinc);
  block(b.fine,f,.761,1.089,.492,.505,-.7,-.403,hole);
  bind(collision,box);
}

function stack(b,box,rows,collision){
  const {point:p,l,w}=axes(box),y=b.at(box[0],box[1]);
  const light=paint('#d2ae79');
  for(const u of [-l*.329,l*.329]){
    beam(b.solid,p(u,-w/2,y+.156),p(u,w/2,y+.156),.184,.219,tar);
  }
  for(let i=0;i<rows;i++){
    const r=.138,h=y+.396+i*.254,offset=i%2*.127;
    const count=Math.max(3,Math.floor((w-offset)/.28)-Math.floor(i/2));
    for(let j=0;j<count;j++){
      const d=(j+.5-count/2)*.28+offset-.054;
      const a=-l/2+.15*Math.cos(i+j*3.512),c=l/2+.129*Math.sin(7.236*i-j);
      const edge=(u,k)=>p(u,d+r*Math.cos(k*Math.PI/4),h+r*Math.sin(k*Math.PI/4));
      for(let k=0;k<8;k++){
        b.solid.quad(edge(a,k),edge(c,k),edge(c,k+1),edge(a,k+1),neutral[(j+i)%5]);
        b.solid.face(edge(a,k),edge(a,k+1),p(a,d,h),light);
        b.solid.face(edge(c,k+1),edge(c,k),p(c,d,h),light);
      }
    }
  }
  bind(collision,box);
}
function sawhorse(b,x,z,angle){
  const {point:p}=axes([x,z,1,1,angle]),y=b.at(x,z);
  for(const u of [-.72,.72])for(const s of [-1,1]){
    beam(b.solid,p(u,s*.387,y-.059),p(u,-s*.211,y+1.032),.071,.068,wood[1]);
  }
  beam(b.solid,p(-.84,0,y+.53),p(.84,0,y+.53),.082,.089,wood[0]);
  beam(b.solid,p(-1.24,0,y+.867),p(1.23,0,y+.867),.193,.194,timber);
}

function yard(region,collision){
  const b=region.cell(15233,-6185),{at}=b;
  patch(b.soil,at,[15234,-6180,29.18,21,44.2],grit,.031,1.023);
  const bed=(x,z)=>at(x,z)+.039;
  const body=transport(b.solid,[15233,bed(15233,-6185),-6185],137,'truck',0,bed);
  collision.insert([body]);
  resident(b.solid,[15235.2,bed(15235.2,-6185.7),-6185.7],218,'man',9);
  stack(b,[15243.24,-6177.88,5.86,1.81,44],4,collision);
  stack(b,[15216.99,-6181.83,4.29,1.69,44],3,collision);
  stack(b,[15226.84,-6159.43,5.78,1.83,134],5,collision);
  sawhorse(b,15245.9,-6170.1,44);
  const [x,z]=[15247.48,-6170.4];
  resident(b.solid,[x,at(x,z),z],267,'man',6);
}

function banks(region,collision){
  const b=region.cell(15367,-5969),{at}=b;
  stack(b,[15366.05,-5971.17,3.1,1.37,151],3,collision);
  sawhorse(b,15367.1,-5968.84,62);
  rest(b,collision,15361.73,-5958.01,157);
  resident(b.solid,[15361.73,at(15361.73,-5958.01),-5958.01],157,'sit',6);
  bicycle(b.solid,[15363.59,at(15363.59,-5959.07),-5959.07],79,4);
}

export function street(region,plan,collision){
  for(const route of plan.roads)lane(region.cell(...route[2][0]),route);
  for(const [i,line] of plan.fences.entries())fence(region.cell(...line[0]),line,i,collision);
  publicSide(region,collision);
  const b=region.cell(15326,-6113);
  for(const house of plan.buildings){
    if(house.doors?.length===2&&house.code!=='433')garden(region.cell(house.box[0],house.box[1]),house);
  }
  laundry(b,15328.94,-6104.7,132,5.68);
  laundry(b,15267.85,-6099.5,51,5.83);
  pump(b,collision);
  rest(b,collision,15336.94,-6128.61,134);
  for(const [x,z,angle,who,seed] of [
    [15319.35,-6134.23,308,'woman',3],[15335.84,-6127.78,45,'shopper',8],
    [15300.92,-6112.35,184,'schoolboy',4],[15300.2,-6113.44,165,'schoolgirl',4],
  ])resident(b.solid,[x,b.at(x,z),z],angle,who,seed);
  bicycle(b.solid,[15318.92,b.at(15318.92,-6119),-6119],43,2);
  for(const [i,[x,z,h]] of [
    [...xy(-18.89,15.8),9.28],[...xy(14.38,14.83),7.48],[...xy(17.56,15.39),8.14],
    [15314.41,-6140.2,7.34],[15308,-6118.05,7.72],[15333.12,-6101.39,8.71],
    [15352.71,-6114.86,8.32],[15309.31,-6080.72,8.47],[15360.45,-6136.49,6.89],
    [15268.2,-6090.83,6.63],[15258.45,-6107.25,8.48],[15451.08,-6035.5,8.141],
    [15347.44,-5978.46,8.56],[15342.27,-5972.76,6.43],[15329.93,-5954.27,7.932],
    [15430.26,-5972.25,7.83],[15433.78,-5976.49,9.01],
  ].entries())birch(region,x,z,h,i);
  yard(region,collision);
  banks(region,collision);
}

