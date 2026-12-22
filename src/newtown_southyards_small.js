import { beam, shell, disc } from './plant.js';
import { paint, mix, tone } from './newtown_forms.js';
import { obstacle, patch, local } from './newtown_southyards_ground.js';

const steel=paint('#555d58'),old=paint('#7b6451'),concrete=paint('#ada99a'),dark=paint('#363c38');
const colours=['#63806e','#6a868a','#7f5942'].map(paint);
const boards=['#97704c','#789284','#b07d4c'].map(paint);
const sides=[-1,1];
const up=([x,y,z],h)=>[x,y+h,z];

export function barrier(c,[x,z,X,Z,v]){
  const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz);
  const p=local(c.at,(x+X)*.5,(z+Z)*.5,Math.atan2(dz,dx)*180/Math.PI);
  const n=Math.ceil(l/2.44),b=c.b,tint=colours[v];
  const h=[.52,.75,.66][v],at=(i,y)=>p.foot(l*(i/n-.5),0,y);
  for(let i=0;i<=n;i++){
    beam(b,at(i,-.19),at(i,h+.067),.064,.069,tint);
    if(i===n)break;
    beam(b,at(i,h),at(i+1,h),.059,.064,tint);
    if(v!==0)beam(b,at(i,.18),at(i+1,.18),.042,.044,tint);
  }
  if(v!==0)c.detail(q=>{
    for(let i=0;i<n;i++){
      if(v===1){
        for(const d of [0,1])beam(q,at(i+d,.19),at(i+1-d,h-.012),.036,.038,tint);
      }else for(let k=1;k<4;k++){
        const u=i+k*.25;
        beam(q,at(u,.18),at(u,h),.037,.039,tint);
      }
    }
  });
  obstacle(c,p,-l/2,l/2,-.045,.045);
}

function bench(c,p,v){
  const b=c.b,wood=boards[v],leg=v===2?concrete:steel;
  for(const d of sides){
    const x=.761*d;
    if(v===2){
      const bottom=Math.min(p.foot(x,-.21)[1],p.foot(x,.21)[1])-p(0,0)[1]-.056;
      const mid=(.43+bottom)*.5;
      beam(b,p(x,-.21,mid),p(x,.21,mid),.203,.43-bottom,leg);
    }else{
      for(const s of sides)beam(b,p.foot(x,.19*s,-.09),p(x,.19*s,.432),.067,.077,leg);
      beam(b,p(x,-.22,.397),p(x,.22,.397),.067,.077,leg);
    }
    if(v!==2)beam(b,p(x,-.197,.393),p(x,-.278,.913),.047,.058,leg);
  }
  for(let i=-1;i<=1;i++)beam(b,p(-.973,.155*i,.455),p(.973,.155*i,.455),.141,.056,i===1?tone(wood,.92):wood);
  if(v!==2)for(let i=0;i<2;i++){
    const z=-.204-.025*i,h=.673+.164*i;
    beam(b,p(-.963,z,h),p(.963,z,h),.052,.142,wood);
  }
  obstacle(c,p,-.93,.93,-.215,.215);
}

function urn(c,p,v){
  const b=c.b,[x,y,z]=p(0,0);
  shell(b,x,z,y-.07,y+.533,.158,.231,colours[v],8);
  shell(b,x,z,y+.532,y+.599,.241,.248,steel,8);
  shell(b,x,z,y+.598,y+.544,.25,.188,dark,8);
  disc(b,x,z,y+.546,.194,dark,8);
}

function picnic(c,p,v){
  const b=c.b;
  for(const side of sides){
    const u=.627*side;
    beam(b,p.foot(u,0,-.16),p(u,0,.774),.144,.137,steel);
    beam(b,p(u,-.859,.37),p(u,.859,.37),.104,.079,steel);
    beam(b,p(-.971,side*.787,.45),p(.971,side*.787,.45),.307,.084,boards[v]);
  }
  const top=boards[(v+1)%3];
  for(let i=-2;i<=2;i++)beam(b,p(-.963,i*.157,.773),p(.963,i*.157,.773),.145,.068,top);
  if(v===2)c.detail(q=>{
    const point=(i,j)=>p(.012+.065*i,-.259+.065*j,.814);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)q.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),((i+j)%2)?old:concrete);
  });
  obstacle(c,p,-.96,.96,-.905,.905);
}

function bikeStand(c,p,v){
  const b=c.b,col=colours[v];
  // Tube frames and a wheel channel, with the last position occasionally occupied.
  for(const u of [-.911,0,.911]){
    for(const s of sides)beam(b,p.foot(u,.279*s,-.11),p.foot(u,.279*s,.755),.046,.046,col);
    beam(b,p.foot(u,-.279,.755),p.foot(u,.279,.755),.047,.047,col);
  }
  if(v!==1)return;
  c.detail(q=>{
    const point=(x,h)=>p.foot(x,-.213,h);
    const [ax,,az]=p(0,0),[bx,,bz]=p(1,0);
    const axle=x=>point(x,.326);
    for(const u of [-.518,.518]){
      const [x,y,z]=axle(u);
      const rim=(i,r)=>[x+Math.cos(i)*r*(bx-ax),y+Math.sin(i)*r,z+Math.cos(i)*r*(bz-az)];
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7,t=(i+1)*Math.PI/7;
        q.quad(rim(a,.29),rim(a,.333),rim(t,.333),rim(t,.29),dark);
        if(i%2===0)q.face(axle(u),rim(a,.298),rim(a+.055,.298),steel);
      }
    }
    const chain=point(-.1,.296),seat=point(-.196,.804),fork=point(.39,.745),colour=paint('#7a4238');
    for(const [a,d]of [[chain,seat],[chain,fork],[seat,fork],[seat,axle(-.518)],[chain,axle(-.518)],[fork,axle(.518)],[fork,point(.38,.977)]])beam(q,a,d,.035,.034,colour);
    beam(q,p.foot(.38,-.38,.978),p.foot(.38,-.029,.978),.033,.037,dark);
    beam(q,point(-.28,.816),point(-.105,.816),.114,.048,dark);
  });
}

function lineFrame(c,p,v,drying){
  const b=c.b,col=colours[v],w=drying?1.982:1.411;
  const rise=Math.max(...sides.map(s=>p.foot(w*s,0)[1]))-p(0,0)[1];
  const h=Math.max(drying?1.883:1.737,rise+(drying?1.668:1.49));
  for(const s of sides){
    const u=w*s;
    beam(b,p.foot(u,0,-.164),p(u,0,h+.047),.087,.086,col);
    if(drying){
      beam(b,p(u,-1.057,h),p(u,1.057,h),.069,.068,col);
      for(const d of sides)beam(b,p(u,0,h-.331),p(u,.498*d,h),.044,.044,col);
    }
  }
  if(!drying){
    beam(b,p(-1.503,0,h),p(1.503,0,h),.094,.088,col);
    if(v===1)beam(b,p(-1.42,0,.63),p(1.42,0,.63),.055,.061,col);
  }else c.detail(q=>{
    for(let j=-2;j<=2;j++){
      const a=p(-w,.457*j,h),d=p(w,.457*j,h);
      const mid=up(mix(a,d,.5),-.076-.013*j);
      for(const end of [a,d])q.quad(mid,end,up(end,.02),up(mid,.02),steel);
    }
  });
}

// Galvanised bin area, including the separate collection cage on Лысьвенская.
function waste(c,p,v){
  const b=c.b,col=colours[v],back=tone(col,.89);
  patch(c.paving,p,4.16,2.28,concrete,.065,.017);
  const panel=(x,z,X,Z,fill)=>{
    const base=Math.min(p.foot(x,z)[1],p.foot(X,Z)[1])-p(0,0)[1]-.072;
    const mid=(1.538+base)*.5;
    beam(b,p(x,z,mid),p(X,Z,mid),.068,1.538-base,fill);
  };
  for(const d of sides){
    const u=1.93*d;
    for(const z of [-.866,1.034])beam(b,p.foot(u,z,-.147),p(u,z,1.616),.078,.083,steel);
    panel(u,-.84,u,1.04,back);
    beam(b,p(u,-.92,1.566),p(u,1.04,1.566),.1,.086,steel);
  }
  panel(-1.93,1.035,1.93,1.035,col);
  beam(b,p(-1.95,1.035,1.566),p(1.95,1.035,1.566),.106,.086,steel);
  for(const s of [-1,0,1]){
    const x=s*1.187;
    if(!v&&s===1)continue;
    const y=p.foot(x,0)[1]-p(0,0)[1],body=tone(col,s===0 ? .85 : 1.09);
    beam(b,p(x-.495,.05,y+.545),p(x+.495,.05,y+.545),.867,.898,body);
    beam(b,p(x-.53,.05,y+1.022),p(x+.53,.05,y+1.022),.928,.105,dark);
    beam(b,p(x-.396,-.452,y+.858),p(x+.396,-.452,y+.858),.052,.057,steel);
    if(v===1)beam(b,p(x-.52,.125,y+1.102),p(x+.52,.125,y+1.102),.771,.095,body);
  }
  if(v===0){
    const net=paint('#589078');
    for(const x of [.645,1.741]){
      for(const z of [-.566,.634])beam(b,p.foot(x,z,.024),p(x,z,1.433),.043,.045,net);
      beam(b,p(x,-.566,1.429),p(x,.634,1.429),.044,.045,net);
    }
    for(const z of [-.566,.634])beam(b,p(.645,z,1.429),p(1.741,z,1.429),.049,.047,net);
    c.detail(n=>{
      for(let j=1;j<=10;j++){
        const x=.645+j*.0996,y=.12+j*.119;
        n.quad(p(x,-.566,.123),p(x+.014,-.566,.123),p(x+.014,-.566,1.43),p(x,-.566,1.43),steel);
        n.quad(p(.645,-.566,y),p(.645,-.566,y+.014),p(1.741,-.566,y+.014),p(1.741,-.566,y),steel);
      }
    });
  }
  obstacle(c,p,-1.91,1.91,-.86,1.05);
}

const fixtures={bench,bin:urn,table:picnic,rack:bikeStand,trash:waste,
  rug:(c,p,v)=>lineFrame(c,p,v,false),laundry:(c,p,v)=>lineFrame(c,p,v,true)};
export function fitting(c,p,type,v){
  if(!fixtures[type])return false;
  fixtures[type](c,p,v);
  return true;
}

const soil=['#756049','#807058','#6c624c','#8b7958','#715f4f','#796649','#786349'];
const foliage=['#70823e','#5f793e','#769052','#586f36'].map(paint);
const buds=['#eac762','#ebe1c3','#ca6353','#dd9984','#a083b5'].map(paint);
export function garden(c,[x,z,a,l,w,v]){
  const b=c.b,p=local(c.at,x,z,a),q=l*.5,r=w*.5,tint=colours[v%3],side=-r+.055;
  patch(c.sand,p,l,w,soil[v],.062,.13,1.35);
  // Low whitewash edging, painted angle irons, or a broken line of timber.
  const edge=v===1||v===4?concrete:v===2||v===6?old:tint;
  const m=Math.ceil(l/1.54);
  for(let i=0;i<m;i++){
    const from=l*i/m-q,to=l*(i+1)/m-q;
    beam(b,p.foot(from,side,.064),p.foot(to-.031,side,.064),.101,.165,edge);
    if(v===0||v===3||v===5){
      beam(b,p.foot(from,side,-.09),p.foot(from,side,.504),.048,.054,tint);
      beam(b,p.foot(from,side,.421),p.foot(to,side,.421),.052,.055,tint);
    }
  }
  if(v===0||v===3||v===5)beam(b,p.foot(q,side,-.09),p.foot(q,side,.504),.05,.052,tint);
  c.detail(n=>{
    const count=Math.floor(l/.43);
    const seed=x*19.7+z*.293;
    for(let i=0;i<count;i++){
      const u=(i+.59)*l/count-q,z=.16*w*Math.sin(seed+i*3.3);
      const h=.297+.135*Math.sin(i*1.47+seed)+.048*(v%3);
      const top=p.foot(u,z,h),colour=foliage[(i+v)%4];
      for(const d of sides){
        const left=p.foot(u+.19*d,z-.19,.082),right=p.foot(u+.194*d,z+.194,.08);
        n.face(left,top,right,colour);
        n.face(right,top,p.foot(u-.19*d,z+.195,.08),foliage[(i+v+1)%4]);
      }
      if(i%4===v%4)continue;
      const bloom=buds[(v+Math.floor(i/3))%buds.length];
      n.face(up(top,.056),p.foot(u-.087,z-.049,h-.036),p.foot(u+.081,z+.036,h-.021),bloom);
      n.face(up(top,.063),p.foot(u-.061,z+.059,h-.023),p.foot(u+.074,z-.061,h-.021),bloom);
    }
  });
}
