// Всесвятская на рубеже 1960-х и 1970-х. Уличная сторона Дорожной.
import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {baseWalls} from './ne_vse_houses.js';
import {axes,corners,wall,skin,post,roof,stack,paint,paints,label,cream,
  iron,stone,pale,tar,dark} from './ne_vse_geometry.js';

const siding=paints('#ebe5d1 #bbb7a5 #b79972 #92aa9c #d1b889 #b1b3ac');
const edging=paints('#356250 #476c7a #e8dfc7 #f0e7cf #3a6c68 #5c7c82');
const base=paints('#6f7161 #675b50 #6f5942 #637c73 #936c4e #697f7c');
const doors=paints('#4d6859 #4e676b #4a6f79 #43736a #796541 #507170');
const roofs=paints('#9b503d #808789 #79776d #82847c #97604c #757b7d');
const logs=paints('#a1886b #907156 #766451 #97826c #715842 #8c7a66');
const glazing=paints('#516566 #5b6964 #42504e #445558 #526064 #495e64');
const linen=paints('#c6c5a8 #c3b5a3 #d4d2ba #c3beb2');
const rust=paint('#885b42'),coal=paint('#303933'),bleach=paint('#efe9da');

// Крупный переплёт и узкие деревянные наличники. У жилья рельефный
// очельник и занавески, у мастерских своя сетка рам без наличников.
function sash(b,f,u,y,w,h,k,tone,style){
  const shop=style==='shop', home=style==='house',a=u-w/2,c=u+w/2,t=y+h,p=f.point;
  const trim=home?.124:.081;
  plane(b.solid,f,a-trim,c+trim,y-.08,t+.09,.045,tone);
  plane(b.solid,f,a,c,y,t,.059,glazing[k%glazing.length]);
  if(home&&k%5!==0){
    const shade=linen[k%4],l=y+h*(.47+.06*(k%4));
    for(const [side,dx] of [[a,1],[c,-1]]){
      b.fine.quad(p(side,y,.067),p(side+w*.125*dx,y,.067),
        p(side+w*.074*dx,l,.067),p(side,l,.067),shade);
      b.fine.quad(p(side,l,.067),p(side+w*.074*dx,l,.067),
        p(side+w*.35*dx,t,.067),p(side,t,.067),shade);
    }
  }
  const n=shop?Math.max(3,Math.ceil(w/.58)):w>1.18?3:2;
  const cross=home?cream:tone;
  for(let i=1;i<n;i++){
    const m=a+i*w/n;
    plane(b.solid,f,m-.025,m+.025,y,t,.085,cross);
  }
  for(const v of home?[.366,.697]:[.334,.666]){
    const s=y+h*v;
    plane(b.solid,f,a,c,s-.023,s+.023,.089,cross);
  }
  if(shop)return;
  block(b.fine,f,a-trim-.057,c+trim+.057,y-.086,y-.025,.018,.177,tone);
  if(!home)return;
  block(b.fine,f,a-.19,c+.19,t+.071,t+.158,.018,.143,tone);
  b.fine.face(p(a-.128,t+.16,.065),p(c+.128,t+.16,.065),p(u,t+.3,.065),tone);
  for(const x of [a-.064,c+.064]){
    plane(b.fine,f,x-.052,x+.052,y-.249,y-.079,.061,tone);
    b.fine.face(p(x-.052,y-.249,.061),p(x+.052,y-.249,.061),p(x,y-.323,.061),tone);
  }
}

function stoop(b,f,u,y,k,office,collision){
  const p=f.point,w=office?2.89:1.88,h=2.046,depth=office?1.25:1.06;
  const left=u-w/2,right=u+w/2,t=y+h+.31,trim=edging[k],fill=doors[k];
  const foot=p(u,0,depth+.58);
  const lower=b.at(foot[0],foot[2])-foot[1]+.045;
  const n=Math.min(4,Math.max(1,Math.round((y-lower)/.15))),rise=(y-lower)/n;
  const step=.293,d=depth+(n-1)*step;
  // Опоры и проступи опираются на общую площадку, подпорка уходит в грунт.
  block(b.solid,f,left,right,Math.min(lower-.19,-.17),y,-.02,depth,stone);
  for(let i=0;i<n;i++){
    const h0=y-i*rise,a=depth+(i-1)*step,e=depth+i*step;
    if(i)block(b.solid,f,left,right,lower-.19,h0-.045,a-.008,e,base[k]);
    block(b.solid,f,left-.024,right+.024,h0-.052,h0+.009,i?a:0,e+.018,logs[0]);
  }
  collision.flight?.(f,left,right,depth,step,y+.01,rise,n);
  const l=u-(office?.67:.512),r=2*u-l;
  block(b.solid,f,l-.107,r+.107,y,y+h+.1,.021,.098,trim);
  skin(b.board,f,l,r,y+.025,y+h,.121,fill,2.16);
  for(const v of [.1,.92,1.91])plane(b.fine,f,l+.046,r-.046,y+v,y+v+.08,.136,fill);
  if(office){
    plane(b.solid,f,u+.235,u+.27,y,y+h,.147,coal);
    for(const [x,X] of [[l+.075,u+.148],[u+.327,r-.075]])
      plane(b.fine,f,x,X,y+1.235,y+1.857,.145,glazing[1]);
  }
  block(b.fine,f,l+.14,l+.17,y+.864,y+1.132,.143,.223,iron);
  const cap=office?1.686:1.325;
  for(const side of [left+.077,right-.077]){
    block(b.solid,f,side-.055,side+.055,y,t,depth-.129,depth-.025,trim);
    beam(b.fine,p(side,t-.48,depth-.081),p(side,t-.091,.553),.073,.078,trim);
    beam(b.fine,p(side,y+.86,.029),p(side,y+.86,depth-.063),.077,.068,trim);
    for(const q of [.26,.48,.70])block(b.fine,f,side-.021,side+.021,y,y+.86,q-.02,q+.02,trim);
    if(n>1){
      const runEnd=d-.104;
      beam(b.fine,p(side,y+.852,depth-.065),p(side,y+.851-rise*(n-1),runEnd),.061,.064,trim);
      beam(b.fine,p(side,y-rise*(n-1),runEnd),p(side,y+.865-rise*(n-1),runEnd),.069,.062,trim);
    }
  }
  const color=office?roofs[0]:roofs[k],peak=t+(office?.54:.32);
  for(const x of [left-.23,right+.23]){
    b.solid.quad(p(x,t,-.022),p(x,t,cap),p(u,peak,cap),p(u,peak,-.022),color);
    beam(b.solid,p(x,t-.048,cap),p(u,peak-.048,cap),.099,.094,trim);
  }
  b.solid.face(p(left-.201,t,cap-.048),p(right+.201,t,cap-.048),p(u,peak,cap-.048),siding[k]);
  block(b.solid,f,left-.18,right+.18,t-.105,t,.008,cap-.054,trim);
}

function living(b,s,Y,collision){
  const {box,kind,paint:k,front,doors:porches}=s,l=box[2],w=box[3];
  const office=kind==='office',home=kind==='pair'||kind==='duplex';
  const h=office?3.878:kind==='lodge'?3.615:3.526, floor=office?.476:.432;
  const fs=baseWalls(b,s,corners(box),Y,h,.304,siding[k],b.board,true);
  for(let j=0;j<4;j++){
    const f=fs[j],L=f.length,end=j%2,entry=j===front;
    const visible=entry?porches:[];
    const margin=end?1.45:1.29;
    for(const u of [0,L-.177])block(b.solid,f,u,u+.177,.28,h,.011,.084,office?bleach:edging[k]);
    plane(b.solid,f,0,L,.325,.447,.023,base[k]);
    block(b.solid,f,-.042,L+.042,h-.292,h-.188,.012,.167,office?bleach:edging[k]);
    if(office){
      const joints=entry?[3.95,7.87,19.28,22.66,26.04]:end?[L*.5]:[6.68,13.19,19.67,26.17];
      for(const u of joints){
        block(b.fine,f,u-.061,u+.061,.43,h-.299,.013,.032,bleach);
      }
    }
    const cuts=[margin-1.11,...visible.flatMap(u=>[u-(office?2.07:1.23),u+(office?2.11:1.23)]),L-margin+1.11];
    for(let a=0;a<cuts.length;a+=2){
      const start=cuts[a],len=cuts[a+1]-start;
      const count=Math.max(0,Math.floor((len+.23)/(office?3.185:end?3.48:2.758)));
      for(let n=0;n<count;n++){
        const u=start+(n+.5)*len/count;
        sash(b,f,u,office?1.255:1.135,office?1.24:1.126,office?1.623:1.416,17*j+n+k*11,edging[k],home?'house':'office');
      }
    }
    if(entry){
      for(const u of porches)stoop(b,f,u,floor,k,office,collision);
      if(office){
        const u=porches[0]-2.368;
        block(b.solid,f,u-.684,u+.684,1.997,2.434,.087,.146,tar);
        label(b,f,u,2.217,.159,'УТ-389/10',1.308,.381,'#233b54','#f0ead7');
      }
    }
  }
  const r=office?2.475:w*.253;
  roof(b,box,Y+h,r,roofs[k],{over:.39,gable:office?logs[1]:base[k],trim:office?logs[2]:edging[k],drains:[]});
  for(const u of (l>17?[-l*.27,l*.27]:[0])){
    stack(b,box,u,-.87,Y+h+r-.77,1.74,.574,office?rust:paint('#926348'));
  }
}

function doubleLeaf(b,f,u,y,w,h,shade){
  const a=u-w/2,c=u+w/2,p=f.point;
  for(const v of [a-.107,c])block(b.solid,f,v,v+.102,y-.14,y+h+.1,.012,.157,tar);
  block(b.solid,f,a-.127,c+.127,y+h,y+h+.147,.009,.171,logs[0]);
  for(const x of [a,u]){
    const edge=x+w/2;
    skin(b.board,f,x+.017,edge-.017,y,y+h,.073,shade,2.81);
    for(const v of [.157,h-.287])plane(b.solid,f,x,edge,y+v,y+v+.097,.099,logs[0]);
    const from=x===a?x:edge,to=from===x?edge:x;
    beam(b.solid,p(from,y+.203,.108),p(to,y+h-.245,.108),.085,.055,logs[0]);
    for(const v of [.165,h-.268]){
      const t=x===a?x-.097:edge-.374;
      plane(b.fine,f,t,t+.48,y+v,y+v+.049,.159,iron);
    }
  }
  plane(b.solid,f,u-.025,u+.025,y,y+h,.129,dark);
  block(b.fine,f,u-.23,u+.23,y+.97,y+1.052,.135,.191,iron);
}

function work(b,s,Y){
  const {box,kind,paint:k}=s,l=box[2],w=box[3];
  const factory=kind==='works',barn=kind==='barn',long=kind==='long';
  const h=factory?4.955:long||barn?3.601:kind==='lean'?3.144:2.619;
  const tint=factory?(k===1?paint('#c1b295'):paint('#aca395')):logs[k];
  const fs=baseWalls(b,s,corners(box),Y,h,.239,tint,factory?b.brick:b.board,long);
  for(let j=0;j<4;j++){
    const f=fs[j],L=f.length,end=j%2,front=j===s.front;
    const bays=Math.max(1,Math.floor(L/(factory?5.42:long?6:3.29)));
    if(!factory&&!long&&!barn){
      if(front)for(let i=0;i<bays;i++)doubleLeaf(b,f,(i+.5)*L/bays,.128,Math.min(2.24,L/bays*.72),1.974,logs[(k+i+3)%logs.length]);
      continue;
    }
    const w0=L/bays;
    plane(b.solid,f,0,L,h-.368,h-.194,.034,base[k]);
    for(let i=0;i<bays;i++){
      const u=(i+.5)*w0;
      if(factory||long){
        const x=i*w0;
        block(b.solid,f,x,x+.176,.21,h-.15,.018,.163,base[k]);
      }
      if(front&&(barn||long&&i%3===0||factory&&(i===1||i===bays-2))){
        doubleLeaf(b,f,u,.15,Math.min(w0*.735,3.64),factory?3.496:2.651,doors[(k+i)%6]);
        if(factory)block(b.solid,f,u-2.228,u+2.228,3.858,4.026,-.08,1.49,roofs[1]);
      }else if(factory||long){
        const a=factory?1.489:1.13;
        sash(b,f,u,a,Math.min(w0*.55,3.3),factory?2.246:1.419,i+j+k,k===1?paint('#5c7668'):pale,'shop');
      }else if(end&&L>4.88){
        sash(b,f,u,1.753,1.49,.87,i+j,base[k],'shop');
      }
    }
  }
  const rise=factory?3.335:long||barn?w*.221:Math.min(.98,w*.23);
  roof(b,box,Y+h,rise,factory?roofs[k]:logs[(k+2)%6],
    {over:.392,trim:logs[2],gable:logs[k],small:!(factory||long||barn),drains:[]});
  if(factory){
    for(let i=0;i<3;i++){
      const a=(i-1)*l*.285;
      stack(b,box,a,.8,Y+h+rise-.85,1.59,.873,stone);
    }
  }
}

function storage(b,s,Y){
  const {box}=s,{l,w,xy}=axes(box);
  for(const d of [-w/2+.11,w/2-.11])for(let i=0;i<5;i++){
    const [x,z]=xy((i/4-.5)*(l-.33),d);
    post(b.solid,x,z,b.at(x,z)-.24,Y+3.36,.218,logs[2]);
  }
  for(const side of [0,2]){
    const f=wall(box,side,Y);
    block(b.solid,f,0,l,3.045,3.32,-.195,.033,logs[1]);
    for(let i=0;i<4;i++){
      const a=.36+i*l/4;
      for(let j=0;j<8+i%2*3;j++){
        const lo=.195+j*.218;
        block(b.solid,f,a,a+3.296,lo,lo+.178,-1.471,-.292,logs[(i+j+side)%4]);
      }
    }
  }
  roof(b,box,Y+3.39,1.284,roofs[1],{small:true,trim:logs[2],gable:base[1]});
}
export function building(b,s,collision){
  const [x,z]=s.box,Y=b.at(x,z);
  if(s.kind==='rack')storage(b,s,Y);
  else if(s.doors)living(b,s,Y,collision);
  else work(b,s,Y);
}

