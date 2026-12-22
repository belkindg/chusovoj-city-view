import {PI,TAU,tint,blend,unit,cross,add,mul,norm,sub,mix,up} from './forms.js';
import {beds,contains,limits,yellowEnd} from './plan.js';
import {shoot,head,direction as dir} from './growing.js';
import {foldedLeaf,corolla,phlox,lowBlue} from './botany.js';
const G=.125,leafy=0x56822d;
function blade(g,A,V,c,w=.004){
 const b=add(A,V),a=mul(unit(cross(Math.abs(V[1])>.99*norm(V)?[1,0,0]:up,V)),w*.5);
 g.q(sub(A,a),add(A,a),add(b,mul(a,.65)),sub(b,mul(a,.65)),c)
}
export function tuft(g,x,y,z,size,grass=0x71913b,n=3){
 const {rand:r}=g;
 const a=r(0,PI);
 for(let j=0;j<n;j++){
  let u=a+j*PI/n;
  let V=dir(u,.55*size,0),H=dir(u+.71,r(.08,.26)*size,size*r(.634,1.164));
  const A=[x,y-.006,z];
  g.q(sub(A,V),add(A,V),add(add(A,V),H),add(sub(A,V),H),tint(grass,r(.78,1.238)),'blades',[0,0,1,0,1,1,0,1],null,[.51,.51,1,1])
 }
}
export function bush(g,x,z,h,w,c,opts={}){
 const {rand:r,oval,shadow,pole}=g,y=opts.ground??G,a=r(0,TAU),stems=opts.stems||7,N=opts.N||20;
 shadow(x,z,w*1.54,w*1.53,y+.036,.75);
 for(let j=0;j<stems;j++){
  const az=a+j*2.4,L=h*r(.68,1.03),d=w*r(.16,.423);
  const A=[x+r(-.047,.047),y-.036,z+r(-.049,.068)],M=add(A,dir(az,d*.621,L*.462)),P=add(A,dir(az,d,L*.862));
  const k=tint(0x785239,r(.64,1.21));
  pole(A,M,.011*h,k,5,.006*h,'plain',false);
  pole(M,P,.006*h,k,4,.004*h,'plain',false);
  for(let t=0;t<N;t++){
   const th=t*2.394+a+j,u=(t+r(.16,1))/N;
   const B=mix(t<N*.33?A:M,t<N*.33?M:P,t<N*.33?u*3:(u-.33)*1.49);
   const size=(.36+.62*h)*r(.275,.464)*Math.min(1,w/h+.51);
   const C=add(B,dir(th,size*r(.39,.86),size*r(-.248,.749)+u*.077));
   const col=blend(tint(c,r(.69,1.26)),opts.highlight||0xa6aa39,r(0,.4)*u);
   shoot(g,B,C,size*.841,col,'twig',r(-2.175,2.426));
   // Листья на концах побегов и кисти держатся на веточках до самой точки C.
   if(opts.fruit||t%4===1)pole(B,C,.0037,blend(k,0x80923b,.747),4,.00165,'plain',false);
   if(t%4===1||opts.fruit&&t%3===0){
    const Al=add(C,dir(th+.59,.116,.027));
    if(opts.fruit){
     const colour=blend(col,0x87a242,.216+.141*Math.cos(th));
     pole(C,mix(C,Al,.212),.002,0x72803e,3,.001,'plain',false);
     foldedLeaf(g,C,Al,opts.raspberry?.084:.13,colour,opts.raspberry?'victoria':'currant',r(-1.01,1.01),.026,.012,2);
     if(opts.raspberry)for(let side of [-1,1]){
      const M=mix(B,C,.846),V=add(M,dir(th+.59+side*1.083,.091,.029*Math.cos(th+side)));
      foldedLeaf(g,M,V,.065,tint(colour,side>0?.866:1.058),'victoria',side*.56,.017,.01,2);
     }
    }
    else shoot(g,C,Al,.093,col,'leaf',r(-.77,.83),.027)
   }
   if(opts.fruit&&t>3&&t%8===0){
    let D=add(C,[0,-.036,0]);
    pole(C,add(C,[0,opts.raspberry?-.037:-.104,0]),.002,0x7d8d38,4,.001,'plain',false);
    if(opts.raspberry){
     for(let j=0;j<2;j++){
      const a=j*2.394+t,B=add(D,dir(a,.018,-.019*j)),C=blend(0x972034,0xdc2e43,r(.17,.99));
      pole(D,B,.0016,0x4e7c21,3,.0018,'plain',false);
      for(let k=0;k<6;k++){
       let U=add(B,dir(k*2.4,.0078,-.002*k));
       oval(...U,.0068,.009,.0066,tint(C,r(.76,1.2)),'painted',4,2)
      }
     }
    }else{
     for(let b=0;b<8;b++){
      const C=add(D,dir(b*2.4,.012-.00079*b,-.009*b));
      oval(...C,.008,.0085,.008,tint(opts.fruit,r(.82,1.234)),'painted',5,3)
     }
    }
   }
  }
 }
}
function strawberry(g,X,Z,s,wild){
 const {rand:r}=g;
 const A=[X,G-.012,Z],t=r(-PI,PI),k=wild?.736:1;
 for(let j=0;j<8;j++){
  let a=j*2.398+t,d=r(.048,.163)*s*k,h=r(.098,.25)*s*k;
  const p=dir(a,d,h),B=add(A,p);
  blade(g,A,p,0x778c2e);
  for(let f of [-1,0,1]){
   let D=dir(a+f*1.166,r(.079,.137)*s*k,r(-.043,.064));
   shoot(g,B,add(B,D),norm(D)*1.126,tint(0x537b2e,r(.78,1.36)),'victoria',r(-.6,.6),.022)
  }
  if(j===4&&r()>.363){
   const D=add(B,dir(a,.029,-.073));
   blade(g,B,sub(D,B),0x798c36);
   const col=r()>.29?0xcf301c:0xf5814b,V=add(D,[.001,-.023*k,.001]);
   g.pole(V,D,.003*k,tint(col,.84),7,.017*k,'painted',false);
   g.oval(...D,.017*k,.012*k,.017*k,col,'painted',7,3);
   for(let q=0;q<6;q++){
    const A=add(D,[0,.011*k,0]);
    g.tri(A,add(A,dir(q*1.05,.018*k,-.005*k)),add(D,dir(q*1.05+.57,.009*k,.007*k)),0x659331);
   }
  }
  if(j===5&&r()>.87)head(g,B,.037,0xfffcdb,'bloom',2)
 }
}
function onion(g,x,z,h,garlic){
 const {rand:r}=g,a0=r(0,TAU);
 for(let i=0;i<(garlic?7:6);i++){
  const t=a0+i*2.399,l=h*r(.63,1.208),a=[x,G-.032,z];
  const off=dir(t,r(.016,.066),l*.61),M=add(a,off),B=add(a,dir(t,r(.036,.188),i===0?.468*l:l*.964));
  let W=dir(t+PI/2+(i%3)*.46,garlic?.013:.006,0);
  const c=tint(garlic?0x677e35:0x488052,r(.77,1.29));
  g.q(sub(a,mul(W,.63)),add(a,mul(W,.63)),add(M,W),sub(M,W),c);
  g.tri(sub(M,W),add(M,W),B,tint(c,1.12));
  if(i===5&&r()<.045){
   const Y=[x,l*1.24+G,z];
   blade(g,a,sub(Y,a),c,.007);head(g,Y,garlic?.045:.06,0xf7ecd4,'gardenia')
  }
 }
}
function carrot(g,x,z,h){
 const {rand:r}=g;
 for(let i=0;i<5;i++){
  const a=i*2.397+r(-.5,.52),p=[x,G-.013,z],k=r(.58,1.238),V=dir(a,.147*k,h*k);
  shoot(g,p,add(p,V),.256*k,tint(0x77a431,r(.81,1.207)),'plume',r(-2.37,2.33),.019);
 }
}
function beet(g,x,z,h){
 const {rand:r}=g;
 g.oval(x,G,z,.05,.057,.05,0x6d2232,'plain',6,3);
 for(let i=0;i<9;i++){
  let a=i*2.37+x,V=dir(a,r(.066,.202),h*r(.3,1.06)),P=[x,G-.012,z];
  let A=add(P,mul(V,.463)),B=add(P,V);
  blade(g,P,mul(V,.673),0x97374a,.009);
  foldedLeaf(g,A,B,.128,blend(0x85514a,0x659339,r(.39,1)),'beetleaf',r(-.66,.71),.043,.018,3)
 }
}
function zucchini(g,x,z){
 const {rand:r,pole}=g,A=[x,G,z];
 for(let j=0;j<19;j++){
  const a=j*2.4+r(-.23,.23),l=r(.22,.536);
  const P=add(A,dir(a,l,r(.179,.618)));
  pole(A,P,.014,0x8aa344,5,.009,'plain',false);
  const c=blend(0x2f6b3c,0x698942,r());
  foldedLeaf(g,P,add(P,dir(a,r(.237,.459),r(-.2,.123))),r(.307,.483),c,'squash',r(-.78,.78),r(.04,.112),.048);
  if(j%5===0){
   const p=add(A,dir(a,.114,.113)),b=add(p,dir(a,.196,-.021)),d=add(b,dir(a,.072,.033));
   pole(p,b,.031,0x82a549,9,.049,'painted');
   pole(b,d,.049,0x99b54b,9,.016,'painted');head(g,d,.087,0xffbd24,'bloom')
  }
 }
}
function cabbage(g,x,z,v){
 const {rand:r}=g;
 // Широкие наружные листья ложатся на землю. Следующие
 // загибаются внутрь, перекрываясь над кочаном.
 const ph=r(0,TAU),p=[x,.129,z];
 g.shadow(x,z,v*.914,v*.916,.16,.54);
 g.oval(x,.129+.192*v,z,.124*v,.129*v,.122*v,0xb6c985,'felt',9,5);
 for(let j=0;j<18;j++){
  const u=j/18,a=ph+j*2.3994+r(-.17,.167),c=blend(0x577f71,0xc4d998,u**1.35);
  const W=v*(.352-.174*u)*r(.922,1.123),S=dir(a+1.571,1,0);
  const L=r(.89,1.19),M=add(p,dir(a,0,.17*u*v));
  const pos=t=>{
   const lift=.036+.18*Math.sin(t*2.65)*(.49+u)+t*(u<.33?.017:.166);
   const dx=.014+L*(t*.406*(1-u)**2+.143*Math.sin(t*(1.28+1.69*u))*Math.min(1,u*2.25));
   return add(M,dir(a,dx*v,lift*v*(1-.32*u)))
  };
  let prior;
  for(let k=0;k<=5;k++){
   let t=k*.2,q=pos(t);
   let row=[-1,0,1].map(d=>add(add(q,mul(S,d*W*.5)),dir(a,-u*.076*d*d,Math.cos(t*9+j)*.019*d+.041*d*d)));
   if(k)for(let d=0;d<2;d++){
    let left=d*.5,b=left+.5;
    g.q(prior[d],prior[d+1],row[d+1],row[d],tint(c,r(.925,1.096)),'cole',[left,t-.2,b,t-.2,b,t,left,t],null,[.51+.46*t,.54+.45*t,.62+.43*t,.61+.45*t])
   }
   prior=row
  }
 }
}
function rows(g,key,n,dy,fn,swap=false,margin=.12,min=0,max=1){
 const p=beds[key],[a,b,c,d]=limits(p),width=swap?d-b:c-a,len=swap?c-a:d-b;
 const r=g.rand,K=(swap?a:b)+margin*(max-min),H=len-margin*2;
 for(let i=0;i<n;i++){
  let o=(i+.5)*width/n;
  for(let j=min*H+r(.001,dy*.421);j<max*H+.005;j+=dy*r(.861,1.102)){
   const v=K+j,u=o+Math.sin(j*1.857+i)*.023+r(-.021,.018);
   let x=swap?v:a+u,z=swap?b+u:v;
   if(contains(p,x,z)&&r()<.978)fn(x,z,i,j);
  }
 }
}
function vegetables(g){
 const r=g.rand;
 const berry=(x,z)=>strawberry(g,x,z,r(.79,1.11),false),small=(x,z)=>strawberry(g,x,z,r(.73,.938),true);
 for(const [key,s,m] of [['carrots',6,.154],['weststrip',5,.172]])rows(g,key,s,m,(x,z)=>carrot(g,x,z,r(.193,.369)));
 rows(g,'onion',5,.154,(x,z)=>onion(g,x,z,r(.268,.547),false));
 rows(g,'allium',6,.157,(x,z,i)=>onion(g,x,z,r(.292,.564),i<4));
 rows(g,'lower',4,.226,(x,z)=>beet(g,x,z,r(.186,.309)),false,.147);
 rows(g,'cabbage',2,.616,(x,z)=>cabbage(g,x,z,r(.76,1.015)),false,.363);
 rows(g,'lowberry',3,.37,berry);
 rows(g,'peas',6,.141,(x,z)=>{if(z<8.937)onion(g,x,z,r(.518,.736),true)});
 rows(g,'peas',4,.359,(x,z)=>{if(z>9.082)small(x,z)});
 rows(g,'shortberry',5,.248,(x,z)=>strawberry(g,x,z,r(.78,1.09),false));
 rows(g,'gatebed',3,.329,(x,z)=>{if(x> -5.67&&x<2.387)berry(x,z)},true);
 rows(g,'starts',3,.444,(x,z)=>{if(x< -2.01)beet(g,x,z,r(.142,.238));else carrot(g,x,z,r(.136,.23))},true);
 // Четыре съёмные доски на грядке перед штабелем из облёта 15 июля.
 for(const [X,k] of [[-6.143,.118],[-4.83,-.082],[-3.461,.07],[-2.171,.164]])
  g.stick([X,.169,12.426],[X+k,.178,13.55],.143,.027,0xb1a998,'plank');
 rows(g,'berry',3,.373,(x,z,i,j)=>j>1.31&&j<5.18?berry(x,z):null,true,.186);
 rows(g,'boards',5,.364,(x,z,i,j)=>j>5.839&&small(x,z),true,.17);
 rows(g,'middle',3,.492,(x,z,i,j)=>x<1.432?berry(x,z):null,true,.236);
 rows(g,'westfruit',3,.381,berry);
 rows(g,'far',5,.222,(x,z)=>{if(x<.61)tuft(g,x,G,z,r(.157,.276),0x6c9b39);else beet(g,x,z,.196)},true);
 for(let i=0;i<5;i++)zucchini(g,-11.429+(i%2)*1.47,-3.719+Math.floor(i/2)*1.794);
 for(let j=0;j<3;j++)for(let i=0;i<7;i++)cabbage(g,-11.902+j*1.108+r(-.122,.115),-10.775+i*.837+r(-.118,.115),r(.803,1.32));
 rows(g,'spuds',9,.267,(x,z)=>z< -11.38&&beet(g,x,z,.244));
 for(let i=0;i<5;i++)bush(g,-1.301+i*1.096,-3.892,r(1.403,1.726),1.336,0x52812c,{fruit:0xc73941,raspberry:true,N:28,stems:9});
 for(let j=0;j<3;j++)for(let i=0;i<2;i++)bush(g,2.15+i*1.027,-6.508+j*1.201,r(1.183,1.557),1.277,0x4c7428,{fruit:0xbd2831,raspberry:true,N:25,stems:7});
 for(let j=0;j<6;j++)bush(g,6.953,-12.495+j*1.457,r(.763,1.226),1.643,0x53712f,{fruit:j<3?0x312033:0xae1c15,N:21,stems:8});
 for(let j=0;j<8;j++)bush(g,6.922,4.42+j*1.421,r(.714,1.31),1.483,0x445f22,{fruit:j>4?0x2d1f2a:0xc21b16,N:21,stems:8});
 for(let j=0;j<3;j++)bush(g,-7.767,-9.894-j*1.424,1.313,1.36,0x537728,{fruit:0x931029,N:23});
 bush(g,1.128,9.494,1.202,1.484,0x54772a,{fruit:0x362033,N:31,stems:9});
 bush(g,-1.318,13.108,.938,1.167,0x4e7235,{fruit:0x291b29,N:25,stems:8});
 g.flush('Овощи, малина, смородина и земляника')
}
// Заострённые метёлки на фото 123 и 162, веточки с бутонами под крупными чашелистиками.
function panicle(g,Q,a,D,color){
 const [x,y,z]=Q,L=D*1.15,B=add(Q,dir(a,L*.414,L*.966)),r=g.rand;
 const stem=t=>mix(Q,B,t),rot=r(-PI,PI),lime=blend(0xb6cf61,color,r(.03,.45));
 g.pole(Q,B,.0029,0x719341,5,.001,'plain',false);
 for(let k=0;k<21;k++){
  const t=k/21,V=stem(t),b=rot+k*2.4,radius=D*Math.pow(1-t,.616)*r(.365,.515);
  const F=add(V,dir(b,radius,L*(.12+.084*Math.cos(b-a))));
  g.pole(V,F,.00177,tint(0x729036,1+t*.25),3,.00064,'plain',false);
  for(let i=0;i<5;i++){
   const d=b+(i-2)*.236,j=r(-.125,.11);
   const scale=Math.max(.044,(i===1?.57:1)+j);
   const C=add(mix(V,F,scale),dir(d+PI*.5,D*(i-2)*.107,r(-.037,.028)*D+(i===1?.019:0)));
   const shade=blend(lime,color,r(.33,.97)*(1-t*t*.717));
   corolla(g,C,r(.158,.251)*D*(1-.163*t),tint(shade,r(.89,1.125)),'hydra',d+PI*.5+r(-.463,.441),r(.775,1.687)-t*.437);
  }
 }
 for(let j=0;j<6;j++)corolla(g,add(B,dir(a+j*2.4,.014,j*.004)),.031,lime,'hydra',a+j*2.4,.662);
}
function shrubFlower(g,X,Z,H,W,c,n=13,cone=false,foliage=0x58802b){
 const {rand:r,pole}=g;
 for(let j=0;j<n;j++){
  let a=j*2.3999+r(-.26,.26),h=H*r(.53,1.084),R=r(.08,.425)*W;
  let P=[X,G-.017,Z],Q=add(P,dir(a,R,h)),M=add(P,dir(a,R*.75,h*.43));
  pole(P,M,.006,0x80542c,4,.005,'plain',false);pole(M,Q,.005,0x617c2c,4,.0029,'plain',false);
  for(let i=1;i<=11;i++){
   const U=i<5?mix(P,M,i/5):mix(M,Q,(i-5)/8),b=i*2.39+a,w=W*r(.119,.269);
   const A=add(U,dir(b,w,r(-.049,.121)));
   if(cone){
    const C=blend(0x30551b,foliage,r(.4,1));
    const apex=add(U,dir(b,w*.798,r(-.06,.139)));
    foldedLeaf(g,U,apex,w*.513,tint(C,1.15),'leaf',r(-.836,.761),.033,.017,3);
    foldedLeaf(g,U,add(U,dir(b+PI,w*.616,r(-.038,.177))),w*.421,C,'leaf',r(-.93,.51),.028,.013,3);
   }else shoot(g,U,A,w*.664,tint(foliage,r(.766,1.353)),'leaf',r(-1.09,1.11),.035);
  }
  if(j%4===0)continue;
  const color=tint(c,r(.892,1.071)),D=r(.14,.237)*W;
  if(cone){
   panicle(g,Q,a,D*.934,color);
  }else{
   const kind=X< -7.48?'peony':'dahlia';
   for(let l=0;l<3;l++)corolla(g,add(Q,[0,.017*l,0]),D*(1.1-l*.134),tint(color,.89+l*.09),kind,a+2.388*l,1.183-l*.357);
  }
 }
}
function edging(g,ring,scale=1,closed=true){
 const {pole,line}=g,colour=0xf0ba31;
 for(let i=0;i<ring.length-(closed?0:1);i++){
  const a=ring[i],b=ring[(i+1)%ring.length],A=[a[0],.077,a[1]],B=[b[0],.077,b[1]];
  const W=norm(sub(B,A)),n=Math.max(1,Math.round(W/(.285*scale))),D=W/n;
  const p=(t,y)=>add(mix(A,B,t/W),[0,y*scale,0]);
  const C=tint(colour,i===0?1.051:i===2?.831:.953);
  pole(p(0,0),p(W,0),.008,C,5);
  for(let j=0;j<=n;j++){
   const left=j*D;
   pole(p(left,-.063),p(left,.194),.007,C,5);
   if(j===n)break;
   // Сердечки с двумя встречными завитками. Угловые стойки продолжаются в грунт.
   const mid=left+.5*D;
   if(j%2===0)pole(p(mid,-.01),p(mid,.216),.0055,C,4);
   for(let s of [-1,1]){
    for(let f=0;f<2;f++){
     const points=[p(mid,f?.101:.099)];
     for(let u=0;u<=17;u++){
      const t=u*PI*1.623/17-.812,k=.295*(1-1.63*t/16),dx=.247+k*Math.cos(t);
      const y=(f?.054:.177)+(f?-1:1)*D*k*Math.sin(t)*(j%2?.679:.86);
      points.push(p(mid+D*s*dx,y))
     }
     line(points,.006,C,4)
    }
   }
  }
 }
}
function marigold(g,x,z,h,c,n=9,kind='tagetes'){
 const r=g.rand;
 for(let j=0;j<n;j++){
  const a=j*2.395+r(-.22,.23),v=dir(a,r(.024,.168),h*r(.486,1.134)),P=[x,G,z],B=add(P,v);
  blade(g,P,v,0x688532,.007);
  for(let k=0;k<4;k++){
   let s=a+k*2.29,A=mix(P,B,.231+k*.189);
   shoot(g,A,add(A,dir(s,r(.086,.153),r(.016,.094))),.142,tint(0x507425,r(.708,1.38)),'twig',r(-2.1,2.1))
  }
  if(j%3!==2){
   const diameter=r(.063,.103),color=tint(c,r(.927,1.146));
   corolla(g,B,diameter,color,kind,a,r(.17,1.334));
   if(kind==='tagetes')corolla(g,add(B,[.002,.014,-.006]),diameter*.74,tint(color,1.088),kind,a+.816,r(.044,.881));
  }
 }
}
function spire(g,x,z,h,c,d=1){
 const r=g.rand,P=[x,G,z];
 for(let i=0;i<6;i++){
  const t=i*2.3999,K=add(P,dir(t,r(.041,.185),h*r(.58,1.032)));
  blade(g,P,sub(K,P),0x69853b,.008);
  for(let j=0;j<8;j++){
   let a=t+j*2.411,b=mix(P,K,.072+j*.069);
   shoot(g,b,add(b,dir(a,r(.06,.18),d===2?.38:r(.04,.105))),d===2?.037:.078,tint(0x42772a,r(.76,1.367)),'leaf',r(-1.32,1.32),.021)
  }
  for(let j=0;j<7;j++){
   const D=add(mix(P,K,.654+j*.053),dir(j*2.399,.019,.011));
   head(g,D,(d===2?.084:.051)*(1.12-.077*j),tint(c,r(.86,1.13)),'bloom',2);
  }
 }
}
function hosta(g,x,z,h,w,c){
 const {rand:r}=g;
 for(let j=0;j<26;j++){
  const t=j*2.4,d=r(.41,1.09)*w*.51,k=r(.34,1)*h,v=dir(t,d,k),P=[x,G,z];
  foldedLeaf(g,P,add(P,v),r(.156,.218)*w,blend(c,0xbac76f,r(.08,.48)),'funkia',r(-.744,.757),.12,.032,4)
 }
}
function flowers(g){
 const {rand:r}=g;
 // White panicles, violet and yellow pansies. Four sides of low yellow scrollwork.
 shrubFlower(g,3.109,-12.515,1.044,1.266,0xfffdd2,23,true,0x648532);
 edging(g,beds.hydra);
 for(let i=0;i<27;i++){
  let x=r(2.638,3.564),z=r(-13.54,-13.078);
  let C=i%5===0?0x491644:i%4===0?0xf7edbf:0xffd61c;
  marigold(g,x,z,r(.102,.21),C,5,'viola')
 }
 for(let j=0;j<47;j++){
  const t=j/46,z=-11.027+t*7.831,X=5.235+.089*Math.cos(t*4.785);
  marigold(g,X+r(-.054,.078),z,r(.164,.303),[0xf9781b,0xf9a518,0xf66913,0xe4511a][j%4],12);
  if(j%3!==0)marigold(g,X+.19,z+.047,r(.207,.344),j%4?0xf57312:0xf3a229,8)
 }
 for(let j=0;j<14;j++){
  let x=r(5.392,6.474),z=r(-2.739,-2.033);
  marigold(g,x,z,r(.207,.386),j%2?0xff7c0a:0x6b77d1)
 }
 // № 108 и 121. Низкая оградка огибает угол. Бархатцы идут вдоль борта до самого конца.
 edging(g,yellowEnd,1,false);
 for(let j=0;j<14;j++){
  const z=-13.413+j*.167,X=4.995+j*.023+r(-.045,.064);
  marigold(g,X,z,r(.218,.403),[0xe95c0a,0xf6941c,0xed6815,0xed7615][j%4],12);
  if(j<3||j>5)marigold(g,X+.237,z+r(-.042,.088),r(.236,.414),j%3?0xef6610:0xe88013,11)
 }
 for(let j=0;j<3;j++){
  bush(g,5.99+j*.026,-12.779+j*1.131,r(.869,1.043),1.012,0x567831,{fruit:0xbd2831,raspberry:true,N:17,stems:6})
 }
 for(let j=0;j<10;j++)marigold(g,5.15+j*.159,3.046+r(-.095,.117),r(.216,.498),j<3?0x4856c9:0xff731d,13);
 // Бортик у крыльца. По № 110 и 148 у края свешивается синяя лобелия.
 for(let j=0;j<11;j++){
  const x=.223+j*.313;
  if(j<4){
   hosta(g,x,3.97,.332,.765,0x739475);
   marigold(g,x,4.684,.241,j%2?0xe56d1d:0xffb30b);
   lowBlue(g,x,.175,3.619,r(.398,.562));
  }else marigold(g,x,3.893,r(.225,.431),j%2?0xf87b05:0xffad0c);
 }
 for(let j=0;j<4;j++)shrubFlower(g,-3.283+j*.766,5.533,.584,.761,[0xe28495,0xffe9cd,0xba2846,0xc12238][j],11);
 hosta(g,-1.582,5.018,.415,.912,0x548266);hosta(g,-.697,5.023,.374,.78,0x406c4a);
 for(let i=0;i<5;i++)lowBlue(g,5.16+i*.182,.151,3.209+r(-.081,.046),r(.451,.629));
 // № 149. Сальвия со сдвоенной светлой кромкой, далее низкая грядка и газон.
 for(let j=0;j<17;j++){
  let z=4.681+j*.221,X=3.583-.173*j/17;
  spire(g,X-.152+r(-.069,.029),z,r(.253,.478),j%6===1?0xf33e1b:0xe42416);
  spire(g,X+.063+r(-.061,.063),z,r(.284,.402),0xed2816);
  for(let s of [X-.371,X+.236]){
   let A=[s,G,z];
   for(let k=0;k<14;k++){
    let a=k*2.41;
    shoot(g,A,add(A,dir(a,r(.081,.183),r(.161,.328))),.146,blend(0x9cb5b2,0xe1ead9,r()),'silver',r(-1.39,1.661),.017)
   }
  }
 }
 for(let j=0;j<12;j++)marigold(g,2.631+r(-.151,.128),5.003+j*.302,r(.146,.287),j%3===1?0xfa7324:0xf39815);
 // Отдельные группы, где в разные месяцы видны георгины, астры, флоксы и гладиолусы.
 phlox(g,3.374,.129,11.107,.936,18);
 phlox(g,3.287,.068,11.859,1.071,13,0xf1cbea);
 hosta(g,5.141,14.769,.521,1.187,0xaab65b);
 hosta(g,5.39,14.048,.563,1.049,0x92a34a);
 phlox(g,5.842,.04,15.858,1.191,12);
 for(let j=0;j<7;j++){
  const X=-6.734+j*.715;
  const H=r(.548,.962);
  if(j<3)shrubFlower(g,X,11.212,H,.797,[0xc93125,0xf5b631,0xdf3f3d][j],9);
  else marigold(g,X,11.214,r(.326,.568),j%2?0x7a4baf:0xed7c94,13,'star');
 }
 for(let i=0;i<5;i++)spire(g,2.42,5.159+i*.724,r(.763,.965),[0xe46931,0xffad75,0xffecce,0xa73b46,0xde6344][i],2);
 for(let j=0;j<9;j++){
  let x=2.238+j*.214;marigold(g,x,-10.271,r(.238,.448),0xfabb1a,5)
 }
 // По облёту V27–29. Пионы, ирисы и цветы вдоль коротких поперечных проходов.
 for(const [X,Z,k,h]of [[-7.979,8.735,0xb62742,.799],[-8.214,6.758,0xffefdf,.803],[-9.664,-6.431,0xfda8c8,.872],[-9.492,-5.112,0xffe8d6,.741]]){
  shrubFlower(g,X,Z,h,.834,k,18,false,0x3d6d34)
 }
 for(let i=0;i<11;i++){
  let z=-13.21+i*.364,x=-7.76+r(-.346,.245);
  if(i>6)spire(g,x,z,r(.74,.99),[0xfc7955,0xf39446,0xc34543,0xffe4cb][i%4],2);
  else for(let j=0;j<16;j++)shoot(g,[x,G,z],add([x,G,z],dir(j*2.4,r(.013,.172),r(.357,.782))),.046,0x6d8b30,'leaf',r(-1.61,1.39),.017);
 }
 // № 108. Молодое хвойное деревце за бархатцами, у садовой скамьи.
 const trunk=[5.485,.115,-12.978];
 g.pole(trunk,add(trunk,[.006,.744,.012]),.017,0x684637,6,.003);
 for(let j=0;j<10;j++){
  const A=add(trunk,[0,.022+j*.064,0]);
  for(let i=0;i<13-j*.49;i++){
   const a=i*2.4+j*2.08+r(-.065,.065),L=(.224-j*.018)*r(.73,1.14);
   const B=add(A,dir(a,L,r(.099,.178))),C=add(B,dir(a,.018,.079));
   const hue=tint(j>7?0x769733:0x507929,r(.693,1.16));
   blade(g,A,sub(B,A),hue,.01);
   shoot(g,A,C,.117,hue,'twig',r(-1.35,1.37),.035);
   for(let k=0;k<8;k++){
    const stem=mix(A,B,.14+k*.117),da=a+(k%2?1:-1)*r(.368,1.297);
    const tip=add(stem,dir(da,L*r(.081,.306),r(.068,.157)));
    shoot(g,stem,tip,.077,tint(hue,.971+k*.043),'twig',r(-1.61,1.61),-.018);
    for(const s of [-1,0,1]){
     const p=mix(stem,tip,.45);
     blade(g,p,dir(da+s*1.19,r(.012,.032),r(.033,.078)),tint(hue,r(.896,1.228)),.0056)
    }
   }
  }
 }
 g.flush('Цветники от калитки до кладовки');
}
export function planting(g){
 vegetables(g);flowers(g)
}
