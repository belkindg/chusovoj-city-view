// Школа на Мира, центр ремёсел и детский сад на Советской.
// https://bezbarierov.permkrai.ru/node/24383
// https://bezbarierov.permkrai.ru/node/24450
// https://bezbarierov.permkrai.ru/node/25492
import {wallFrame,plane} from './architecture.js';
import {col,skin,label,window as sash} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {uv,xz,onUV,on,lift,mix,frame,local,houseFrame,rect,rod,panel,
        cladding,shell,footing,door,sheet,roof,roofUV,flue,support,downpipe,
        roundAwning,awning,placard,row,chalk,pale,iron,black,burgundy,zinc,
        charcoal,red,brass} from './west_gorodki_shapes.js';

const masonry='#d3bfa3',accent='#954932',cool='#d4cfc0',stone='#928573';
const ocean='#3a6896',blue='#5485af',pine='#407361',lemon='#f1b330';
const steel='#3d4447';

// Two brick-colour bands with a checkerboard row at the top edge.
function schoolBands(c,f,l,r,y){
  plane(c.b,f,l,r,y,y+.113,.018,col(accent));
  plane(c.detail,f,l,r,y+.249,y+.311,.018,col('#b37558'));
  for(let u=l;u<r-.157;u+=.347)
    plane(c.detail,f,u,u+.156,y+.127,y+.243,.023,col(accent));
}

function schoolFront(c,f,count,doorIndex,span){
  const interval=span/count;
  const P=f.point;
  const color='#ddd3bc';
  for(let i=0;i<count;i++){
    const u=(i+.5)*interval,stair=i===doorIndex+1&&doorIndex>=0;
    for(let floor=0;floor<3;floor++){
      if(floor===0&&(i===doorIndex||stair))continue;
      const low=floor===0&&doorIndex>=0&&i<doorIndex;
      const bottom=stair?2.866+(floor-1)*3.23:(low?2.04:1.183)+floor*3.196;
      const w=Math.min(2.17,interval-.572);
      const h=low?1.15:2.075;
      sash(c,f,u,bottom,w,h,1202+i*63+floor*13,{trim:chalk,
        kind:stair?'stair':'hall',sashes:low?2:3});
      if(!low){
        for(const d of [-1,1])panel(c.fine,f,u+d*w/6,.052,bottom,h*.72,.094,chalk);
      }
      if(!floor&&!low)
        rect(c.detail,f,u,w+.275,.804,.148,.07,.178,'#b3a58d');
    }
    const edge=i*interval;
    if(i>0&&i<count)
      skin(c.brick,f,edge-.221,edge+.221,.893,10.177,.104,color);
    if(i>0&&i<count)
      rect(c.fine,f,edge,.518,.704,.191,.066,.231,'#a59579');
  }
  for(const y of [3.631,6.867]){
    if(doorIndex<0)schoolBands(c,f,0,f.length,y);
    else{
      schoolBands(c,f,0,(doorIndex+1)*interval,y);
      schoolBands(c,f,(doorIndex+2)*interval,f.length,y);
    }
  }
  rect(c.detail,f,span/2,span+.019,10.12,.251,.016,.23,'#b9a487');
  rect(c.detail,f,span/2,span+.026,.487,.182,.021,.172,'#af997c');
  if(doorIndex<0)return;
  const x=(doorIndex+.5)*interval;
  panel(c.detail,f,x,3.16,.318,2.809,.042,'#ad4941');
  door(c,f,x,.547,1.88,2.153,'#8d3633',false,.067);
  footing(c,f,x,.545,2.63,2.57,steel,1.09,'#938277');
  roundAwning(c,f,x,2.92,3.47,1.877,.581,'#535254');
  for(const d of [-1,1]){
    const u=x+d*1.49;
    rect(c.detail,f,u,.113,.268,2.722,.015,.179,'#803c31');
    const y=3.055;
    rod(c.fine,P(u,y,1.774),P(u,2.37,.171),.048,iron);
  }
  placard(c,f,x+1.941,1.74,.092,'#943835');
  label(c,f,x-1.926,2.395,.03,'13',.475,.317,'#326076');
}

function gym(c,z,b){
  const {Y,bottom,faces}=z;
  for(const [i,h]of [[0,5.68],[1,5.68],[2,4.76],[3,4.76],[7,5.68]]){
    const f=faces[i];
    cladding(c,f,bottom,.69,h,'#c2b9a9',stone,c.plaster);
    if(i===2)continue;
    if(i===7){
      row(c,f,3,1.89,2.13,2.22,4,{trim:chalk,sashes:3,kind:'hall'},.42,f.length-.31,[1]);
      door(c,f,f.length/2,.42,1.68,2.17,'#943931',false);
      footing(c,f,f.length/2,.42,2.01,1.96,null,.91);
      roundAwning(c,f,f.length/2,2.812,2.52,1.36,.251);
    }else{
      const n=i===3?4:5;
      row(c,f,n,i===3?1.41:2.04,1.97,1.916,123+i*62,{trim:chalk,sashes:3,kind:'hall'});
    }
    for(const y of [1.155,1.339])plane(c.fine,f,0,f.length,y,y+.072,.034,col('#a29785'));
    downpipe(c,f,.191,h,iron);
  }
  // Reduced wing heights leave the east upper wall of the classroom
  // block visible in the side view, with no floating strip of attic wall.
  const east=frame(Y,[1246.62,1182.92],[1246.45,1200.99]);
  cladding(c,east,bottom,.61,b.height,masonry,stone,c.brick);
  row(c,east,5,7.58,1.866,2.031,981,{sashes:3,trim:chalk,kind:'hall'});
  const back=frame(Y,[1262.38,1186.12],[1246.57,1185.92]);
  cladding(c,back,bottom,.68,5.68,cool,stone,c.plaster);
  const tail=faces[4];
  const d=19.16;
  cladding(c,tail,bottom,.66,4.76,cool,stone,c.plaster,0,d);
  row(c,tail,5,1.38,2.27,2.051,999,{sashes:3,trim:chalk,kind:'hall'},0,d);
  roofUV(c,Y,[1246.55,1170.26,1262.46,1186.2],5.678,2.04,b.roof,'gable');
  roofUV(c,Y,[1246.41,1185.92,1265.82,1201.18],4.821,.718,'#bab9b1','hip');
  return wallFrame(xz(tail.point(d,0)),xz(tail.point(tail.length,0)),Y);
}

export function school(c,b){
  const z=houseFrame(c,b),{Y,faces,bottom,height}=z;
  const front=faces[6],west=faces[5],rear=gym(c,z,b);
  for(const f of [west,rear,front])cladding(c,f,bottom,.899,height,masonry,stone,c.brick);
  schoolFront(c,front,22,12,front.length);
  schoolFront(c,rear,22,-1,rear.length);
  for(let i=0;i<3;i++)
    row(c,west,5,1.26+i*3.17,1.96,2.03,312+i*7,{sashes:3,kind:'hall',trim:chalk});
  for(const h of [3.631,6.867])schoolBands(c,west,0,west.length,h);
  for(const f of [front,rear]){
    for(const u of [.21,f.length*.301,f.length-.227])downpipe(c,f,u,10.49,'#856c58');
  }
  roof(c,front,-.46,front.length+.38,-18.57,.46,height,2.283,'#a34b43','hip',true);
  for(const u of [5.78,20.11,44.66,57.07])flue(c,front,u,-9.21,12.27,1.386,.622,'#a18c78');
  for(let x=1.48;x<front.length-.62;x+=4.33){
    rod(c.fine,front.point(x,10.783,-.52),front.point(x,11.368,-.57),.028,iron);
    rod(c.fine,front.point(x,11.367,-.57),
        front.point(Math.min(x+4.33,front.length),11.367,-.57),.022,iron);
  }
}

export function craft(c,b){
  const z=houseFrame(c,b),{f,faces}=z;
  const Y=.758,P=f.point,x=f.length*.522;
  shell(c,z,'#c2beb3',.644,'#e2ded0',c.brick);
  for(const i of [1,3]){
    const g=faces[i];
    for(let j=0;j<2;j++){
      row(c,g,14,j?4.583:1.31,1.91,1.792,87*i+45*j,
          {kind:'hall',trim:chalk,sashes:3},.327,g.length-.327,i===1&&!j?[7]:[]);
    }
    downpipe(c,g,.27,6.91,'#8f9593');
    downpipe(c,g,g.length-.27,6.91,'#8f9593');
  }
  roof(c,f,-.44,f.length+.44,-14.243,.48,7.052,1.414,'#92918a','gable',true,'#bdbbab');
  flue(c,f,6.25,-7.166,8.073,1.644,1.145,'#d2d3c9');
  flue(c,f,29.72,-7.181,8.017,1.277,.977,'#adaca4');
  door(c,f,x,Y,1.83,2.227,'#55433d',true);
  rect(c.b,f,x,4.744,-.137,.889,-.09,1.226,'#3b799c');
  footing(c,f,x,Y,3.41,2.826,steel,1.262,'#4a5051');
  const ochre='#ab824c';
  // Wide timber pediment on four dark steel posts with diagonal braces.
  roof(c,f,x-3.046,x+3.046,-.152,2.683,3.161,1.102,'#875a38','gable',false,ochre);
  for(let j=-10;j<=10;j++){
    const u=x+j*.268,h=.979-Math.abs(j)*.086;
    panel(c.fine,f,u,.023,3.211,h,2.696,'#81613c');
  }
  for(const a of [-1,1]){
    const side=x+a*2.43;
    support(c.detail,c,f,side,2.184,3.272,.082,steel);
    support(c.detail,c,f,side,.47,3.272,.082,steel);
    rod(c.detail,P(side,2.17,2.184),P(side-a*1.05,3.21,2.184),.06,steel);
    rod(c.detail,P(side,2.09,2.184),P(side,3.216,.56),.06,steel);
    rod(c.detail,P(side,3.159,2.184),P(side,3.158,.034),.095,steel);
  }
  rod(c.detail,P(x-2.523,3.153,2.184),P(x+2.523,3.153,2.184),.093,steel);
  placard(c,f,x+1.934,1.837,.11);
  label(c,f,x-1.525,2.279,.124,'ЦЕНТР РЕМЁСЕЛ',1.385,.371,'#903d30');

  const g=faces[2],p=g.point;
  const doorU=g.length*.486;
  door(c,g,doorU,3.627,1.065,2.123,'#6b5049',false);
  door(c,g,doorU,.341,1.065,2.114,'#806051',false);
  rect(c.detail,g,doorU,2.24,3.519,.106,.019,1.392,steel);
  for(const q of [doorU-1.047,doorU+1.047]){
    support(c.detail,c,g,q,1.298,3.589,.067,steel);
    rod(c.detail,p(q,3.57,1.31),p(q,4.623,1.31),.047,steel);
  }
  for(const h of [4.059,4.601])
    rod(c.detail,p(doorU-1.063,h,1.31),p(doorU+1.062,h,1.31),.052,steel);
  const edge=doorU+1.09;
  const toe=on(c,g,edge+4.23,1.14,.11);
  const rise=3.622+z.Y-toe[1];
  for(const d of [.162,1.319]){
    const a=p(edge,3.491,d),b=p(edge+4.23,3.491-rise,d);
    rod(c.detail,a,b,.065,steel,.16);
    rod(c.detail,lift(a,1.029),lift(b,1.029),.043,steel);
    for(let j=0;j<=6;j++){
      const s=mix(a,b,j/6);
      rod(c.detail,s,lift(s,1.029),.037,steel);
    }
  }
  for(let i=0;i<18;i++)rect(c.detail,g,edge+.235*(i+.5),.239,
       3.523-rise*(i+1)/18,.063,.143,1.351,'#6d6253');
}


function dormer(c,f,u,roofY,width=1.92) {
  const P=f.point;
  const h=roofY,r=width*.5;
  const a=P(u-r,h,-1.52),b=P(u+r,h,-1.52),t=P(u,h+1.801,-1.52);
  const e=P(u-r,h+1.2,-1.52),d=P(u+r,h+1.2,-1.52);
  c.b.quad(a,b,d,e,col('#3a6856'));
  c.detail.face(e,d,t,col('#39604f'));
  for(const s of [-1,1]){
    const back=P(u+s*r,h+1.2,-5.207);
    c.detail.face(P(u+s*r,h,-1.52),P(u+s*r,h+1.2,-1.52),back,col('#284f45'));
    const p=P(u+s*(r+.138),h+1.233,-1.343),q=P(u,h+1.864,-1.343);
    c.b.quad(p,q,P(u,h+1.864,-5.454),P(u+s*(r+.138),h+1.233,-5.454),col('#2a6354'));
    rod(c.detail,p,q,.087,'#183f38');
  }
  rect(c.detail,f,u,.934,h+.255,.983,-1.655,-1.472,'#d0d6cb');
  panel(c.detail,f,u,.777,h+.347,.823,-1.45,'#29413f');
  for(let j=0;j<6;j++)
    panel(c.fine,f,u,.764,h+.402+j*.136,.036,-1.43,'#86938a');
}

export function garden(c,b){
  const z=houseFrame(c,b),{bottom,faces,Y,height}=z;
  const high=height+.026,paint='#ead7a1',foot='#324941',roofColor='#2d7566';
  // The glazed passage is lower than either play block.
  for(const [i,f]of faces.entries()){
    const h=i===2?3.217:height;
    cladding(c,f,bottom,.776,h,paint,foot,c.boards);
    for(let y=.165;y<.741;y+=.145)
      plane(c.fine,f,0,f.length,y,y+.032,.014,col('#4b6358'));
    if(f.length<4)continue;
    const gable=i===6||i===4||i===0;
    if(i===8){
      row(c,f,4,1.135,1.813,1.659,452,{trim:chalk,sashes:2,kind:'hall'},.2,14.74);
      row(c,f,5,1.315,2.101,1.995,541,{trim:chalk,sashes:2},15.4,f.length-.51);
      continue;
    }
    if(i===2){
      row(c,f,4,1.26,2.4,1.543,i*764,{sashes:3,trim:chalk});
      continue;
    }
    const n=Math.max(1,Math.floor(f.length/(gable?3.611:3.105)));
    const entry=({1:8,4:3,5:9,7:5})[i];
    const x=entry==null?0:
      i===1?26.079:i===4?12.73:i===5?29.668:18.282;
    for(let j=0;j<n;j++){
      const u=.57+(f.length-1.14)*(j+.5)/n;
      if(x&&Math.abs(u-x)<2.19)continue;
      const w=j%5===2?1.014:j%4===3?1.687:1.422;
      sash(c,f,u,1.356,w,1.73,15*i+33*j,{kind:'room',sashes:w>1.11?2:1,trim:chalk});
    }
    if(x){
      door(c,f,x,.71,1.593,2.142,'#488880',false);
      footing(c,f,x,.701,1.941,2.302,'#47716c',.922);
      awning(c,f,x,3.042,2.481,1.358,'#39766a',.399);
      placard(c,f,x+1.233,1.826,.034,'#2f7a72');
    }
    downpipe(c,f,.28,height,'#dadeda');
    if(f.length>15)downpipe(c,f,f.length-.216,height,'#d2d9d0');
  }
  // Long compound roofs, overhanging short gables and small roof vents.
  const main=frame(Y,[881.31,1181.96],[903.35,1181.96]);
  roof(c,main,-.451,22.476,-57.371,.452,high,4.446,roofColor,'hip',false);
  for(const v of [1192,1209,1226]) {
    dormer(c,faces[5],1238.77-v,4.759,2.061);
    dormer(c,faces[7],v-1181.958,4.757,1.953);
    flue(c,main,8.38,-(v-1180),7.088,1.671,.654,'#c1c8bc');
  }
  for(const v of [1199,1217]){
    const f=local(main,9.74,1182-v);
    rect(c.b,f,0,5.18,7.379,1.618,-.77,.77,'#c5cdc4');
    roof(c,f,-2.71,2.71,-.92,.92,8.996,.449,'#8fa49d','gable',true);
  }
  const annex=frame(Y,[915.01,1228.61],[933.55,1228.61]);
  roof(c,annex,-.38,18.9,-48.953,.47,high,3.876,'#327566','gable',false,paint);
  roofUV(c,Y,[922.61,1258.26,939.21,1277.28],high+.045,3.122,'#3a7a69');
  roofUV(c,Y,[900.15,1228.82,915.22,1235.06],3.596,1.07,'#427669','gable');
  for(const v of [1240.8,1261.3])dormer(c,faces[1],1277.2-v,4.802,1.879);
  dormer(c,faces[9],14.93,4.821);
  for(const [i,u]of [[6,11.57],[0,11.42]])downpipe(c,faces[i],u,height-.09,'#e6e8dc');
}

export function gazebo(c,b){
  const z=houseFrame(c,b),{faces,Y,bottom}=z;
  const facade=faces[1];
  const h=2.213,d=faces[0].length;
  const blueRoof=b.roof==='#3377b0';
  const color=blueRoof?'#2766a2':'#b73139';
  const trim=blueRoof?'#4a8da9':'#d44837';
  const P=facade.point,w=facade.length;
  rect(c.b,facade,w/2,w,bottom,.18-bottom,-d,0,'#877055');
  for(const i of [0,2,3]){
    const f=faces[i];
    skin(c.boards,f,0,f.length,.156,i===3?1.87:1.044,.015,trim);
    rect(c.detail,f,f.length/2,f.length,.998,.086,.017,.108,'#dec39b');
  }
  for(const side of [0,-d]){
    for(const u of [.056,w/2,w-.056]){
      const v=side===0?u:w-u;
      rod(c.detail,P(v,.121,side),P(v,h,side),.088,lemon);
    }
    rect(c.b,facade,w/2,w+.211,h-.229,.256,side-.088,side+.088,color);
  }
  if(blueRoof)roof(c,facade,-.22,w+.22,-d-.23,.28,h,.756,color,'gable',true,trim);
  else{
    const q=[P(-.238,h,.28),P(w+.238,h,.28),P(w+.238,h+.489,-d-.256),
             P(-.238,h+.489,-d-.256)];
    sheet(c,q,'#8d423e');
    for(let i=0;i<4;i++)rod(c.detail,q[i],q[(i+1)%4],.1,'#824135',.119);
  }
  rect(c.detail,facade,w/2,w-.843,.521,.128,-d+.19,-d+.58,'#dcbb6d');
  for(const u of [.85,w-.85])
    rod(c.detail,P(u,.171,-d+.391),P(u,.586,-d+.391),.114,steel);
}

function colorCurb(c,a,b) {
  const distance=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const n=Math.max(1,Math.round(distance/1.773));
  const tones=['#82bfc2','#efe9d4','#92c3a2','#eee3c9','#d6c067','#e7ebdc'];
  for(let j=0;j<n;j++){
    const p=onUV(c,...mix(a,b,j/n),.098),q=onUV(c,...mix(a,b,(j+1)/n),.098);
    rod(c.detail,p,q,.129,tones[j%6],.198);
  }
}

function playground(c,u,v) {
  const f=frame(c.at(...uv(u,v)),[u,v],[u+1,v]),P=f.point;
  const paint='#c33931';
  // Two short slides share a timber platform.
  for(const i of [-1,1])for(const j of [-1,1])
    support(c.detail,c,f,.673*i,.642*j,2.56,.094,lemon);
  rect(c.detail,f,0,1.422,1.077,.097,-.721,.72,ocean);
  roof(c,f,-.881,.881,-.853,.853,2.396,.532,paint,'gable',false,lemon);
  for(const i of [-1,1]){
    skin(c.boards,f,-.66,.66,1.158,1.771,i*.643,i===1?paint:ocean);
    const d=i*.367;
    rod(c.detail,P(.656,1.15,d),on(c,f,2.78,d,.07),.107,paint,.182);
    rod(c.detail,P(-.689,1.132,d),on(c,f,-1.577,d,.071),.076,paint);
  }
  const a=P(.672,1.141,.37),q=P(.672,1.141,-.37);
  c.detail.quad(a,q,on(c,f,2.881,-.37,.079),on(c,f,2.881,.37,.079),col('#d8caa5'));
  for(let j=0;j<5;j++)
    rect(c.fine,f,-.76-.179*j,.207,1.012-.221*j,.07,-.357,.357,lemon);
}
function swings(c,u,v,w=4.44){
  const f=frame(c.at(...uv(u,v)),[u,v],[u+1,v]),P=f.point;
  for(const i of [-1,1]){
    const a=P(i*w/2,2.45,0);
    for(const j of [-1,1])rod(c.detail,on(c,f,i*w/2,.881*j,-.071),a,.091,'#b03a3e');
    const x=i*w*.219;
    for(const t of [-1,1])rod(c.fine,P(x+t*.324,2.436),P(x+t*.311,.526),.023,black);
    rect(c.detail,f,x,.748,.476,.065,-.194,.194,i===1?red:ocean);
  }
  rod(c.detail,P(-w/2-.113,2.456),P(w/2+.113,2.456),.126,'#44799e');
}
function bridge(c) {
  const u=895.1,v=1267.25;
  const f=frame(c.at(...uv(u,v)),[u,v],[u+1,v]),P=f.point;
  const orange='#e5a130';
  const t=x=>.319-.18*x*x;
  for(let i=-6;i<=6;i++){
    const d=i*.42,bias=.24*Math.sin(d*2.057);
    rect(c.fine,f,bias,1.231,.019,.057,d-.202,d+.245,'#449dbe');
    for(const s of [-1,1]){
      const x=bias+s*(.688+.083*Math.sin(i*1.79+s)),w=.228+.097*Math.sin(i)**2;
      rect(c.fine,f,x,w,.004,.133+.077*Math.cos(i*.67+s)**2,
           d-.182,d+.17,s===1?'#917859':'#a79672');
    }
  }
  for(let i=-6;i<=6;i++){
    const x=i*.172;
    rect(c.detail,f,x,.16,t(x)-.058,.076,-.62,.62,orange);
  }
  for(const s of [-1,1]){
    const d=s*.548;
    for(const x of [-.937,0,.937])
      rod(c.detail,P(x,t(x),d),P(x,t(x)+.785,d),.062,orange);
    for(let j=-6;j<6;j++){
      const a=j*.202,b=a+.202;
      rod(c.detail,P(a,t(a)+.79,d),P(b,t(b)+.79,d),.074,orange,.093);
    }
  }
}

function hoop(c,x,v,s){
  const post=onUV(c,x-1.2*s,v,0),top=lift(post,3.994);
  const f=frame(post[1],[x,v],[x,v-s]),P=f.point;
  rod(c.detail,lift(post,-.142),top,.123,steel);
  rod(c.detail,lift(top,-.226),P(0,3.751),.091,steel);
  rod(c.detail,lift(top,-1.11),P(0,3.692),.093,steel);
  rect(c.detail,f,0,1.8,3.002,1.181,-.093,.005,chalk);
  for(const y of [3.061,3.563])panel(c.fine,f,0,.598,y,.032,.023,red);
  for(const j of [-1,1])panel(c.fine,f,j*.284,.034,3.093,.47,.023,red);
  const rim=a=>P(.229*Math.cos(a),3.064,.307+.229*Math.sin(a));
  for(let i=0;i<14;i++){
    rod(c.detail,rim(i*TAU/14),rim((i+1)*TAU/14),.023,red);
    if(!(i%2))rod(c.fine,rim(i*TAU/14),P(0,2.577,.31),.011,whiteNet);
  }
}
const TAU=Math.PI*2,whiteNet='#e7e2d3';
function court(c){
  const stroke=(a,b,w=.082,color='#dcd5c6')=>
    rod(c.detail,onUV(c,...a,.059),onUV(c,...b,.059),w,color,.023);
  const q=[[1157,1203.5],[1190,1203.5],[1190,1218.7],[1157,1218.7]];
  for(let j=0;j<4;j++){
    const a=q[j],b=q[(j+1)%4];
    for(let k=0;k<16;k++)stroke(mix(a,b,k/16),mix(a,b,(k+1)/16));
  }
  const v=1211.1;
  for(const s of [-1,1]){
    const x=s===1?1157:1190;
    hoop(c,x+.643*s,v,s);
    for(const d of [-2.4,2.4])stroke([x,v+d],[x+5.42*s,v+d]);
    stroke([x+5.42*s,v-2.4],[x+5.42*s,v+2.4]);
    for(let j=-14;j<14;j++){
      const p=i=>[x+s*(.78+6.362*Math.cos(i*Math.PI/28)),v+6.362*Math.sin(i*Math.PI/28)];
      stroke(p(j),p(j+1));
    }
  }
  for(let j=0;j<12;j++)stroke([1173.5,1203.5+j*1.266],[1173.5,1203.5+(j+1)*1.266]);
  for(let j=0;j<18;j++){
    const p=i=>[1173.5+1.61*Math.cos(i*TAU/18),v+1.61*Math.sin(i*TAU/18)];
    stroke(p(j),p(j+1));
  }
}

export function educationGrounds(cell){
  const c=cell(...uv(890,1250));
  for(const p of [
    [[871.3,1177],[871.3,1236]],[[879.1,1181],[879.1,1233]],
    [[884,1241],[905,1241]],[[884,1248],[905,1248]],
    [[906.2,1248],[906.5,1275]],[[912.7,1241],[912.9,1274]],
    [[880.57,1252],[880.57,1261]],[[879.7,1259.9],[866.3,1259.9]]
  ])colorCurb(c,...p);
  bridge(c);
  playground(c,870.2,1238.2);
  playground(c,897.9,1249.3);
  swings(c,869.1,1269.7,4.23);
  for(const [x,y]of [[885.9,1266],[869.6,1271.4],[895.6,1251.1]]){
    const corners=[[x-1.41,y-1.174],[x+1.41,y-1.174],[x+1.41,y+1.174],[x-1.41,y+1.174]];
    for(let i=0;i<4;i++)
      rod(c.detail,onUV(c,...corners[i],.211),onUV(c,...corners[(i+1)%4],.211),
          .118,i%2?red:lemon,.286);
  }
  const a=cell(...uv(1174,1212));
  court(a);
  swings(a,1167,1114,6.72);
  playground(a,1177,1104);
  for(const [x,s]of [[1204,1],[1257,-1]]){
    const b=cell(...uv(x,1108));
    for(const i of [-1,1]){
      const p=onUV(b,x,1108+i*2.56),q=lift(p,2.316);
      rod(b.detail,p,q,.128,whiteNet);
      rod(b.detail,q,onUV(b,x-s*1.362,1108+i*2.56),.073,iron);
    }
    rod(b.detail,onUV(b,x,1105.44,2.316),onUV(b,x,1110.56,2.316),.116,whiteNet);
  }
  swings(cell(...uv(20,1248)),20,1248);
  playground(cell(...uv(21,1257)),21,1257);
}
