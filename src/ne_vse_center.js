// Спорта, 2. Западный фасад и крыльцо торцевого входа по серии фотографий
// из карточки 24567 краевой программы «Доступная среда».
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { baseWalls } from './ne_vse_houses.js';
import { sports,court,preschool } from './ne_vse_layout.js';
import { paint, plaster, stone, pale, dark, tar, green, iron, timber, blue, zinc, cream,
  axes, wall, skin, pane, doorway, stoop, label, post, stack, roof, roofTones, plumb,
  bench, patch, strip } from './ne_vse_geometry.js';

const teal=paint('#347f72'),mint=paint('#c2dedc'),white=paint('#f1eee5'), aqua=paint('#719d9b'),
  fir=paint('#25564f'),mail=paint('#30497d'),rust=paint('#98553b'),brick=paint('#b27152'),
  faded=paint('#b4a293'),board=paint('#84614b'), slate=paint('#72726e');

function porch(b,f){
  const p=f.point,u=f.length*.495,a=u-3.04,c=u+3.04,d=2.07,base=.206;
  block(b.solid,f,a-.22,c+.22,-.22,base,-.045,d+.12,white);
  block(b.stone,f,a-.27,c+.27,-.15,.11,d+.09,d+.41,pale);
  plane(b.stone,f,a,c,base,2.84,.035,mint);
  // A door leaf angled outwards, with the white information sheet on the
  // fixed half. The small vestibule is dark behind it.
  plane(b.solid,f,u-.77,u+.77,base,base+2.12,.057,white);
  plane(b.solid,f,u-.71,u+.71,base,base+2.054,.071,dark);
  plane(b.solid,f,u-.714,u-.02,base+.035,base+2.048,.092,fir);
  plane(b.fine,f,u-.436,u-.221,base+1.57,base+1.875,.108,white);
  for(let j=0;j<7;j++)plane(b.fine,f,u-.41,u-.24,base+1.588+j*.036,base+1.596+j*.036,.118,slate);
  const q=p(u+.704,0,.08),r=p(u+.505,0,.79);
  const leaf=wallFrame([q[0],q[2]],[r[0],r[2]],q[1]);
  block(b.solid,leaf,0,leaf.length,base+.034,base+2.046,-.033,.033,teal);
  block(b.fine,leaf,leaf.length-.08,leaf.length-.03,base+.88,base+1.13,.035,.11,iron);
  plane(b.fine,f,u+.95,u+2.54,base+.14,base+1.996,.052,white);
  for(const x of [a+.061,u-1.025,u+1.025,c-.061]){
    block(b.solid,f,x-.076,x+.076,base,2.72,d-.132,d+.034,teal);
  }
  for(const side of [-1,1]){
    const A=side<0?a:u+1.025, C=side<0?u-1.025:c;
    block(b.solid,f,A,C,base,1.45,d-.137,d-.012,white);
    block(b.solid,f,A-.015,C+.015,1.412,1.474,d-.186,d+.046,teal);
    const n=12;
    for(let j=0;j<n;j++){
      const x=A+(C-A)*j/n,l=(C-A)/n;
      plane(b.solid,f,x,x+l*.49,base,1.29,d+.012,teal);
      plane(b.solid,f,x,x+l,1.18,1.413,d+.017,teal);
      const apex=p(x+l*.5,1.069,d+.03);
      b.fine.face(p(x,1.19,d+.03),p(x+l,1.19,d+.03),apex,teal);
      const h=1.165;
      b.fine.quad(p(x+l*.3,h,d+.041),p(x+l*.5,h+.031,d+.041),
        p(x+l*.7,h,d+.041),p(x+l*.5,h-.031,d+.041),fir);
    }
    const t=side===-1?a+.044:c-.044;
    block(b.solid,f,t-.063,t+.063,base,2.7,.036,.19,teal);
    block(b.solid,f,t-.054,t+.054,base,1.44,.027,d,teal);
    block(b.solid,f,t-.059,t+.059,2.5,2.65,.03,d,board);
    for(let k=0;k<10;k++)block(b.fine,f,t-.061,t+.061,base+.032,1.164,.1+k*.193,.191+k*.193,white);
  }
  const rim=d+.205,e=2.778,peak=3.55;
  block(b.board,f,a-.089,c+.089,2.56,e,.004,rim,board);
  b.board.face(p(a-.21,e-.02,rim),p(c+.21,e-.02,rim),p(u,peak,rim),board,[[0,0],[3,0],[1.5,.48]]);
  for(const edge of [a-.33,c+.33]){
    b.sheet.quad(p(edge,e,.016),p(edge,e,rim+.12),p(u,peak,rim+.12),p(u,peak,.016),rust,
      [[0,0],[1.02,0],[1.02,1.45],[0,1.45]]);
    beam(b.solid,p(edge,e,rim+.105),p(u,peak,rim+.105),.093,.096,tar);
    beam(b.solid,p(edge,e,.024),p(edge,e,rim+.121),.095,.104,tar);
  }
  block(b.fine,f,u-.283,u+.283,2.881,3.269,rim-.027,rim+.054,white);
  label(b,f,u,3.063,rim+.064,'КЛУБ',.457,.114,'#eee8dc','#43483d');
  for(let i=0;i<52;i++){
    const x=a+(c-a)*i/52;
    b.fine.face(p(x,2.598,rim+.016),p(x+.114,2.598,rim+.016),p(x+.057,2.468,rim+.016),faded);
    b.fine.face(p(x+.024,2.567,rim+.019),p(x+.091,2.567,rim+.019),p(x+.057,2.53,rim+.019),tar);
  }
  for(const x of [a-1,a-3.57]){
    plumb(b.fine,p(x,-.105,.763),.11,.84,board);
    beam(b.fine,p(x,.49,.76),p(x,.49,1.18),.094,.125,board);
  }
  block(b.solid,f,a-3.88,a-.73,.491,.559,.703,1.196,timber);
  block(b.fine,f,a-3.91,a-.71,.67,.818,.675,.764,board);
}

function postalDoor(b,f,u,signs){
  doorway(b,f,u,.163,1.026,tar,'wood');
  stoop(b,f,u,.163,1.76,.74,zinc,'bare');
  block(b.stone,f,u-1.66,u+1.66,2.755,2.94,-.01,1.229,stone);
  for(const s of [-1,1])beam(b.fine,f.point(u+s*1.31,2.4,.026),f.point(u+s*1.31,2.755,1.01),.052,.054,iron);
  block(b.solid,f,u-1.26,u+1.26,2.319,2.732,.014,.138,mail);
  label(signs,f,u,2.521,.153,'ПОЧТА  РОССИИ',2.28,.333,'#324579','#f3f2ea');
  block(b.solid,f,u+1.053,u+1.655,1.184,1.808,.025,.344,mail);
  block(b.fine,f,u+1.116,u+1.592,1.626,1.701,.345,.372,dark);
  label(b,f,u+1.353,1.437,.351,'ПОЧТА',.432,.112,'#30497d','#e7e8ea');
  const p=f.point;
  // Blue half-cylinder hood above the wall telephone.
  for(let i=0;i<10;i++){
    const v=j=>[u-1.444+.48*Math.cos(j*Math.PI/10),.064+.57*Math.sin(j*Math.PI/10)];
    const [x,d]=v(i),[X,D]=v(i+1);
    b.fine.quad(p(x,1.35,d),p(X,1.35,D),p(X,1.829,D),p(x,1.829,d),mail);
    b.fine.face(p(x,1.829,d),p(X,1.829,D),p(u-1.444,2.119,.062),blue);
  }
  block(b.fine,f,u-1.668,u-1.222,1.06,1.584,.078,.199,cream);
  block(b.fine,f,u-1.538,u-1.44,1.13,1.418,.207,.279,dark);
  plane(b.fine,f,u+.784,u+1.27,1.919,2.222,.075,white);
}
export function club(b,s,ring,signs=b){
  const {box}=s, Y=b.at(box[0],box[1]),h=6.84;
  const fs=baseWalls(b,s,ring,Y,h,.19,paint('#d2c8b8'),b.stone);
  for(let i=0;i<4;i++){
    const f=fs[i],w=f.length;
    skin(b.brick,f,0,w,h-.636,h-.104,.033,brick);
    plane(b.solid,f,0,w,h-.159,h-.078,.041,stone);
    for(const k of [2.96,3.72,5.92])plane(b.fine,f,0,w,k,k+.056,.014,plaster);
    const n=Math.ceil(w/3.67);
    for(let j=1;j<n;j++){
      const x=w*j/n;
      plane(b.fine,f,x-.031,x+.031,.262,5.94,.017,plaster);
    }
    for(let j=0;j<n;j++){
      const x=(j+.12)*w/n;
      plane(b.fine,f,x-.023,x+.023,5.95,h-.655,.017,plaster);
    }
    if(i%2===0){
      const where=[2.82,6.31,8.74,12.79,16.51,19.81,23.88];
      for(let j=0;j<where.length;j++){
        const u=i===2?w-where[j]:where[j];
        pane(b,f,u,4.125,1.25,1.373,105+j*7,j<2?pale:cream,'room',j%3===0?'school':'');
        if(i===2&&(j===1||j===2))continue;
        pane(b,f,u,.92,1.264,1.446,113+j*7,j>1&&j<5?board:cream,'room',j===3?'school':'');
      }
      if(i===2)postalDoor(b,f,w-where[1],signs);
    }else{
      for(let j=0;j<4;j++){
        const u=3.43+j*2.91;
        pane(b,f,u,4.099,1.325,1.38,611+j*4,j<2?pale:white,'room',j>1?'school':'');
        if(i!==1)pane(b,f,u,.97,1.33,1.38,301+j*7,pale);
      }
      if(i===1)porch(b,f);
    }
  }
  const rise=2.38;
  roof(b,box,Y+h,rise,rust,{over:.37,trim:board,gable:slate,vents:2,drain:-h+.38});
  // Streaks of surviving light paint follow the true slopes of the rusty roof.
  const {l,w,point:P}=axes(box),W=w/2+.37;
  for(const sign of [-1,1])for(let i=0;i<57;i++){
    const x=((i*29)%61)/61*(l-.94)-l/2+.25;
    const d=(((i*83+21)%101)/102)*(W-1.18),length=.35+((51*i)%25)*.094;
    const p=(u,v)=>P(u,v*sign,Y+h+rise+.022-(rise+.08)*v/W);
    const t=Math.min(W-.15,d+length);
    b.fine.quad(p(x,d),p(x+.049+(i%4)*.031,d+.077),p(x+.079,t),p(x-.037,t-.046),i%3?faded:pale);
  }
}

// The eastern wall, two adjoining wide flights, service exit, half-buried
// tyres and the low play frame follow archive 24968, views 001 and 96–98.
const burgundy=paint('#7d3733'),rose=paint('#c58878'),lilac=paint('#ab9499');
function railing(b,f,a,c,d,D,y,Y,tone){
  const p=f.point;
  const N=Math.max(2,Math.ceil(Math.hypot(c-a,D-d)/.192));
  beam(b.solid,p(a,y+.846,d),p(c,Y+.846,D),.059,.067,tone);
  beam(b.fine,p(a,y+.111,d),p(c,Y+.111,D),.031,.036,tone);
  for(let j=0;j<=N;j++){
    const u=a+(c-a)*j/N,v=d+(D-d)*j/N,h=y+(Y-y)*j/N,w=j===0||j===N?.049:.024;
    beam(b.fine,p(u,h-.015,v),p(u,h+.834,v),w,w,tone);
  }
}
function schoolDoor(b,f,u,side=0){
  const p=f.point, y=.813, patio=1.05, end=patio+4*.31;
  const a=u-1.795,c=u+1.795;
  plane(b.solid,f,u-.532,u+.532,y,y+2.187,.035,tar);
  plane(b.solid,f,u-.501,u+.501,y+.015,y+2.15,.052,paint('#9b9f9e'));
  block(b.fine,f,u-.42,u-.331,y+1.042,y+1.133,.055,.141,stone);
  block(b.fine,f,u-.095,u+.095,y+2.277,y+2.398,.042,.16,slate);
  if(side!==0){
    block(b.solid,f,a,c,-.32,y,-.015,patio,stone);
    for(let k=1;k<=4;k++){
      const h=y-k*.147;
      block(b.stone,f,a+.018,c-.018,-.213,h,patio+(k-1)*.31,patio+k*.31,pale);
      plane(b.solid,f,a+.018,c-.018,h-.044,h,patio+k*.31+.018,plaster);
    }
    for(const sign of [-1,1]){
      const t=u+sign*1.66;
      railing(b,f,t,t,.058,patio,y,y,burgundy);
      railing(b,f,t,t,patio,end,y,.174,burgundy);
    }
    if(side>0){
      block(b.stone,f,a-.048,c+.12,3.343,3.467,0,1.336,stone);
      block(b.solid,f,a-.048,c+.12,3.442,3.512,-.012,1.398,iron);
    }else{
      plane(b.stone,f,a,c,3.339,3.489,.039,stone);
      block(b.solid,f,u-1.907,u-1.118,2.978,3.589,.024,.115,burgundy);
      label(b,f,u-1.512,3.359,.123,'ВСЕСВЯТСКАЯ',.713,.114,'#7d3733','#efdcac');
      label(b,f,u-1.512,3.172,.123,'ШКОЛА-САД',.683,.113,'#7d3733','#efdcac');
      plane(b.fine,f,u-.126,u+.126,y+1.34,y+1.709,.068,plaster);
    }
    return;
  }
  // The northern service stair descends parallel to the facade.
  block(b.stone,f,u-.943,u+.77,-.16,y,.015,1.487,stone);
  for(let k=1;k<5;k++)block(b.stone,f,u+.77+(k-1)*.299,u+.77+k*.299,-.149,y-k*.147,.067,1.485,pale);
  railing(b,f,u-.87,u+.77,1.406,1.406,y,y,aqua);
  railing(b,f,u-.87,u-.87,.055,1.406,y,y,aqua);
  railing(b,f,u+.77,u+1.955,1.406,1.406,y,.167,aqua);
}
export function school(b,s,ring,signs=b){
  const {box}=s, Y=b.at(box[0],box[1]);
  const h=7.57,eaves=roofTones.red;
  const fs=baseWalls(b,s,ring,Y,h,.238,paint('#dad6c9'),b.stone);
  for(let i=0;i<4;i++){
    const f=fs[i],w=f.length;
    const n=i%2?4:18;
    for(const t of [.677,3.44,4.29,6.958])plane(b.fine,f,0,w,t,t+.038,.018,cream);
    for(let k=1;k<n;k++) {
      const x=w*k/n;
      plane(b.fine,f,x-.02,x+.02,.692,h-.37,.023,plaster);
    }
    const door=i===0;
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      const entry=door&&(j===4||j===8||j===10);
      if(!door||j!==9){
        if(entry)schoolDoor(b,f,u,j===4?0:j===8?-1:1);
        else{
          pane(b,f,u,1.687,1.276,1.837,116+j*5,cream,'hall','school');
          block(b.fine,f,u-.72,u+.72,1.561,1.643,.061,.201,iron);
        }
      }
      if(door&&j===10)continue;
      const a=door&&j===9?u+.53:u;
      pane(b,f,a,4.91,1.288,1.858,101+j*7,cream,'hall','school');
      block(b.fine,f,a-.71,a+.71,4.773,4.86,.035,.206,iron);
    }
    if(door){
      plane(b.fine,f,.245,w-.253,3.635,3.667,.041,iron);
      const x=w*8.5/n;
      beam(b.fine,f.point(x-.744,3.649,.04),f.point(x-.958,4.36,.098),.034,.038,iron);
      block(b.fine,f,x-1.071,x-.823,4.27,4.443,.046,.223,slate);
      block(b.fine,f,x-1.076,x-.821,4.243,4.287,.043,.234,cream);
      const q=w-6.23;
      block(signs.fine,f,q-.49,q+.49,4.381,4.757,.022,.12,burgundy);
      label(signs,f,q,4.576,.131,'70 ЛЕТ ОКТЯБРЯ  2А',.889,.17,'#7d3733','#efdcac');
    }
  }
  roof(b,box,Y+h,1.943,eaves,{hip:5.1,over:.51,trim:rust,drain:-h+.298});
  for(const x of [-19,-5.41,4.54,16.91])stack(b,box,x,1.57,Y+h+1.124,1.329,.697,zinc);
  // Thin snow guards at the base of the low metal roof.
  for(const j of [0,2]){
    const p=fs[j].point;
    beam(b.fine,p(2,h+.428,-.859),p(box[2]-2,h+.428,-.859),.039,.039,iron);
    for(let x=2;x<box[2]-1.9;x+=2.6){
      beam(b.fine,p(x,h+.126,-.243),p(x,h+.432,-.859),.028,.031,iron);
      beam(b.fine,p(x,h+.277,-.665),p(x,h+.432,-.859),.03,.03,iron);
    }
  }
}
function tyre(b,x,z,a,paint){
  const {point:p}=axes([x,z,1.4,.37,a]),y=b.at(x,z);
  const P=(i,d,r=.748)=>p(r*Math.cos(i*Math.PI/14),d,y-.026+r*Math.sin(i*Math.PI/14));
  for(let j=0;j<14;j++){
    b.fine.quad(P(j,-.191),P(j+1,-.191),P(j+1,.191),P(j,.191),j%2?paint:saffron);
    b.fine.quad(P(j,-.191,.488),P(j+1,-.191,.488),P(j+1,.191,.488),P(j,.191,.488),charcoalTyre);
    for(const k of [-.19,.19])b.fine.quad(P(j,k),P(j+1,k),P(j+1,k,.488),P(j,k,.488),paint);
  }
}
const charcoalTyre=paint('#3c403c');
function climbing(b,x,z,a){
  const {point:p}=axes([x,z,2.38,1.19,a]),y=b.at(x,z);
  for(const q of [-1,1]){
    beam(b.fine,p(-1.04,q*.49,y+1.812),p(1.04,q*.49,y+1.812),.053,.055,saffron);
    for(const d of [-1,1]){
      beam(b.fine,p(d*1.06,q*.766,y+.011),p(d*1.06,q*.49,y+1.824),.059,.061,q===1?rose:lilac);
      beam(b.fine,p(d*.225,q*.766,y+.011),p(d*.225,q*.49,y+1.824),.048,.047,white);
      const P=(i,j)=>p(d*.658+.324*Math.cos(i*Math.PI/8),q*(.67-.103*j),y+.601+j*.83+.327*Math.sin(i*Math.PI/8));
      for(let j=0;j<2;j++)for(let i=0;i<16;i++)beam(b.fine,P(i,j),P(i+1,j),.028,.032,saffron);
    }
    for(let k=0;k<5;k++)beam(b.fine,p(-.23,q*(.708-.043*k),y+.354+k*.276),p(.23,q*(.708-.043*k),y+.354+k*.276),.03,.037,sky);
  }
  for(let k=0;k<6;k++)beam(b.fine,p(-1.024+.41*k,-.49,y+1.81),p(-1.024+.41*k,.49,y+1.81),.036,.04,aqua);
}

const saffron=paint('#e1ad49'),red=paint('#bb5b43'),sky=paint('#477f9a'),greenMat=paint('#7f925e');
export function pavilion(b,s){
  const {box}=s,y=b.at(box[0],box[1]),{l,w,point:p}=axes(box);
  patch(b.soil,b.at,box,pale,.054,1.5);
  for(const u of [-l/2,l/2])for(const d of [-w/2,w/2]){
    const [x,,z]=p(u,d,0);
    post(b.solid,x,z,b.at(x,z)-.11,y+2.35,.11,teal);
  }
  for(const j of [1,2,3]){
    const a=wall(box,(s.front+j)%4,y), height=j===2?2.29:1.12;
    skin(b.board,a,0,a.length,.17,height,.014,plaster);
    for(let i=0;i<Math.floor(a.length/.47);i++){
      plane(b.fine,a,i*.47+.055,i*.47+.27,.18,1.13,.026,[green,saffron,red,sky][i%4]);
    }
  }
  if(box[0]===15155){
    const rear=wall(box,2,y);
    skin(b.brick,rear,0,rear.length,.018,2.335,.047,brick);
    for(const u of [1.26,4.41]){
      plane(b.fine,rear,u-.55,u+.55,.12,1.165,.075,red);
      b.fine.face(rear.point(u-.61,1.165,.079),rear.point(u+.61,1.165,.079),rear.point(u,2.017,.079),sky);
      plane(b.fine,rear,u-.255,u+.255,.39,.903,.092,white);
    }
  }
  const rear=wall(box,(s.front+2)%4,y);
  block(b.solid,rear,.13,rear.length-.13,.387,.486,-.45,-.05,timber);
  roof(b,box,y+2.37,.82,roofTones[s.roof],{over:.33,small:true,gable:green});
}
function arc(b,x,z,r,width,tone,from=0,to=Math.PI*2,lift=.129) {
  const p=(a,d)=>{
    const u=x+d*Math.cos(a),v=z+d*Math.sin(a);
    return [u,b.at(u,v)+lift,v];
  };
  const n=Math.ceil((to-from)*Math.max(4,r)*1.5);
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,A=from+(to-from)*(i+1)/n;
    b.solid.quad(p(a,r),p(A,r),p(A,r-width),p(a,r-width),tone);
  }
}
function circle(b,x,z,r,tone){
  const p=(i,s)=>{
    const u=x+s*Math.cos(i*Math.PI/18),v=z+s*Math.sin(i*Math.PI/18);
    return [u,b.at(u,v)+.115,v];
  };
  const n=Math.ceil(r/1.78);
  for(let j=0;j<n;j++)for(let i=0;i<36;i++){
    const a=r*j/n,c=r*(j+1)/n;
    const P=p(i,c),Q=p(i+1,c);
    if(j===0)b.solid.face(p(i,a),P,Q,tone);
    else b.solid.quad(p(i,a),P,Q,p(i+1,a),tone);
  }
  arc(b,x,z,r,.22,pale);
}
function pitch(b){
  const {xy}=axes(sports);
  const mark=(a,c,w=.104)=>strip(b.fine,b.at,[xy(...a),xy(...c)],w,pale,.109,2.8);
  const p=(u,d,h)=>{
    const [x,z]=xy(u,d);return [x,b.at(x,z)+h,z];
  };
  patch(b.soil,b.at,sports,paint('#819267'),.066);
  const [x,z]=xy(0,0);
  arc(b,x,z,4.51,.107,pale,0,Math.PI*2,.111);
  mark([0,-12],[0,12]);
  for(const s of [-1,1]){
    mark([-21.5,s*12],[21.5,s*12]);
    mark([s*21.5,12],[s*21.5,-12]);
    mark([s*15,-6],[s*15,6]);
    for(const d of [-6,6])mark([s*21.5,d],[s*15,d]);
    for(const d of [-2.24,2.24]){
      beam(b.solid,p(s*21.5,d,.034),p(s*21.5,d,2.274),.106,.106,white);
      beam(b.fine,p(s*21.5,d,2.24),p(s*22.59,d,1.94),.049,.047,iron);
      beam(b.fine,p(s*22.59,d,1.94),p(s*23.09,d,.113),.054,.056,iron);
    }
    beam(b.solid,p(s*21.5,-2.24,2.274),p(s*21.5,2.24,2.274),.119,.103,white);
    for(let k=0;k<=17;k++){
      const d=-2.24+k*4.48/17;
      beam(b.fine,p(s*22.59,d,1.94),p(s*23.09,d,.158),.014,.014,pale);
    }
    for(let k=0;k<9;k++){
      const h=.16+.223*k,u=23.09-k*.0625;
      beam(b.fine,p(u*s,-2.24,h),p(u*s,2.24,h),.014,.014,pale);
    }
  }
  for(let j=-1;j<=1;j++)bench(b,...xy(j*6.7,14.36),sports[4],timber);
}
function swings(b,x,z,a){
  const box=[x,z,4.6,2.94,a],{point:P}=axes(box),y=b.at(x,z);
  for(const s of [-1,1]){
    const u=s*2.18;
    for(const d of [-1.04,1.04]){
      const [c,,e]=P(u,d,0);
      beam(b.solid,P(u,d,b.at(c,e)-.115),P(u,0,y+2.68),.088,.088,sky);
    }
    beam(b.solid,P(u,-.592,y+1.2),P(u,.592,y+1.2),.069,.076,sky);
  }
  beam(b.solid,P(-2.3,0,y+2.68),P(2.3,0,y+2.68),.098,.105,saffron);
  for(const u of [-.94,.94]){
    const f=wall([P(u,0,0)[0],P(u,0,0)[2],.78,.105,a],0,y);
    block(b.fine,f,0,.78,.59,.676,-.24,.125,red);
    for(const d of [-.312,.312]){
      beam(b.fine,P(u+d,0,y+.686),P(u+d,0,y+2.68),.029,.026,iron);
    }
  }
}
function slide(b,x,z,a){
  const box=[x,z,1.77,1.68,a],{point:P}=axes(box),y=b.at(x,z),f=wall(box,0,y);
  for(const u of [-.78,.78])for(const d of [-.73,.73]){
    const [X,,Z]=P(u,d,0);
    post(b.solid,X,Z,b.at(X,Z)-.09,y+3.17,.103,green);
  }
  block(b.solid,f,.012,1.75,1.24,1.41,-1.651,-.053,timber);
  for(const j of [1,3]){
    const side=wall(box,j,y);
    block(b.solid,side,.026,1.682,1.46,2.27,-.06,.015,saffron);
    for(let i=0;i<4;i++)plane(b.fine,side,.12+i*.377,.265+i*.377,1.55,2.21,.047,red);
  }
  roof(b,box,y+3.27,.845,red,{over:.21,small:true,hip:1});
  for(const u of [-.531,.531]){
    beam(b.solid,P(u,-.76,y+1.52),P(u,-3.13,y+.23),.118,.235,sky);
    beam(b.fine,P(u,-3.13,y+.23),P(u,-3.83,y+.23),.117,.2,sky);
    beam(b.solid,P(u,.8,y+1.426),P(u,2.31,y+.04),.11,.116,sky);
    beam(b.fine,P(u,.8,y+2.136),P(u,2.31,y+.748),.065,.061,green);
    beam(b.fine,P(u,2.31,y+.049),P(u,2.31,y+.748),.072,.065,green);
  }
  b.solid.quad(P(-.531,-.76,y+1.41),P(.531,-.76,y+1.41),P(.531,-3.13,y+.185),P(-.531,-3.13,y+.185),zinc);
  b.solid.quad(P(-.531,-3.13,y+.185),P(.531,-3.13,y+.185),P(.531,-3.83,y+.185),P(-.531,-3.83,y+.185),zinc);
  const steps=wall(box,2,y);
  for(let k=0;k<7;k++)block(b.fine,steps,.334,1.43,1.25-.18*k,1.32-.18*k,.20*k,.23+.20*k,timber);
}
function roundabout(b,x,z){
  const y=b.at(x,z);
  shell(b.solid,x,z,y+.148,y+.345,1.42,1.42,sky,16);
  disc(b.solid,x,z,y+.35,1.42,saffron,16);
  shell(b.solid,x,z,y+.29,y+1.23,.147,.147,iron,8);
  disc(b.solid,x,z,y+1.24,.148,red,8);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const f=wall([x+1.06*c,z+1.06*s,.85,.447,90+i*90],0,y);
    block(b.solid,f,0,.85,.596,.683,-.414,.014,red);
    block(b.fine,f,.012,.838,.806,1.131,-.068,.035,red);
    for(const q of [.139,.71])block(b.fine,f,q-.031,q+.031,.345,1.11,-.084,-.011,sky);
    beam(b.fine,[x,y+1.044,z],[x+c*.87,y+1.044,z+s*.87],.039,.052,iron);
  }
}
function courtGames(b){
  const {xy}=axes(court),q=[...xy(0,0),18.8,13.65,court[4]];
  patch(b.soil,b.at,q,paint('#adab9a'),.084,2.1);
  const mark=(a,c)=>strip(b.fine,b.at,[xy(...a),xy(...c)],.082,pale,.123,2);
  for(const s of [-1,1]){
    mark([9,s*6],[-9,s*6]);mark([9*s,-6],[9*s,6]);
    const [x,z]=xy(s*9.774,0),y=b.at(x,z);
    post(b.solid,x,z,y,y+3.349,.101,iron);
    const f=wall([x,z,1.674,.13,court[4]-s*90],0,y);
    block(b.solid,f,0,f.length,2.756,3.847,.31,.409,white);
    plane(b.fine,f,.483,1.18,2.943,3.429,.43,red);
    plane(b.fine,f,.544,1.118,3.004,3.367,.445,white);
    beam(b.fine,f.point(.835,2.6,-.075),f.point(.835,3.245,.353),.083,.081,iron);
    for(let k=0;k<12;k++){
      const p=n=>f.point(.835+.217*Math.sin(n*Math.PI/6),3.046,.668+.222*Math.cos(n*Math.PI/6));
      beam(b.fine,p(k),p(k+1),.038,.038,red);
    }
  }
  mark([0,-6],[0,6]);arc(b,q[0],q[1],1.86,.089,pale);
  const [x,z]=xy(18.17,0),[X,Z]=xy(-18.74,0);
  circle(b,x,z,7.39,paint('#bd8064'));
  circle(b,X,Z,6.92,paint('#baaa8d'));
  slide(b,x-1.2,z-.21,167);
  roundabout(b,x+3.3,z+.294);
  swings(b,X-.53,Z-.98,165);
  const y=b.at(X+1.03,Z+2.77);
  shell(b.solid,X+1.03,Z+2.77,y+.09,y+.41,1.447,1.447,sky,12);
  disc(b.solid,X+1.03,Z+2.77,y+.411,1.47,saffron,12);
  disc(b.solid,X+1.03,Z+2.77,y+.422,1.29,paint('#dcc392'),12);
  for(const t of [-19,-11,11,19])bench(b,...xy(t,7.95),court[4],t%2?green:timber);
}
export function publicYards(cell){
  pitch(cell(sports[0],sports[1]));
  courtGames(cell(court[0],court[1]));
  const b=cell(preschool[0],preschool[1]);
  patch(b.soil,b.at,preschool,paint('#cfba94'),.085,2);
  patch(b.soil,b.at,[15147.5,-6753,12.1,9.6,79.7],paint('#858a60'),.058);
  climbing(b,15146.6,-6751.1,168);
  for(const [x,z,c]of [[15148.5,-6755,sky],[15145.7,-6754.3,red],[15148.8,-6752.4,teal],[15147.1,-6750.1,burgundy]])tyre(b,x,z,169,c);
  slide(b,15169,-6758,165);
  swings(b,15167,-6763,169);
  bench(b,15164.8,-6756,79,teal);
  bench(b,15179.7,-6752,259,red);
}

