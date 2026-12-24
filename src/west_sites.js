// Дальний план нужен и с высоты полутора километров. Вблизи видны
// люки, швы, арматура, площадки обслуживания и детали временных домиков.
import {beam,pipe} from './plant.js';
import {col} from './ne_pol_houses.js';
import {mid} from './west_gorodki_shapes.js';

const pale='#d9d9cc',steel='#778283',dark='#3e4746',red='#a74c38',
      zinc='#b7bdb8',rust='#85614c',yellow='#d6a542';
const bar=(b,a,d,w,h,k)=>beam(b,a,d,w,h,col(k));
function box(b,x,y,z,w,h,d,color){
  bar(b,[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],d,h,color);
}
function tube(b,a,d,r,color,n=10){
  pipe(b,[a,d],r,col(color),n,true);
}
function platform(c,x,z,w,d,add=-.07){
  const y=Math.max(...[-1,1].flatMap(i=>[-1,1].map(j=>c.at(x+i*w/2,z+j*d/2))))+.19+add;
  const depth=Math.max(.41,y-Math.min(...[-1,1].flatMap(i=>[-1,1].map(j=>c.at(x+i*w/2,z+j*d/2))))+.09);
  box(c.b,x,y-depth,z,w,depth,d,'#959287');
  return y;
}
function module(c,b){
  const [x,z]=mid(b.p),w=b.p[1][0]-b.p[0][0],d=b.p[2][1]-b.p[1][1];
  const y=platform(c,x,z,w+.31,d+.29),h=b.height,dir=w>d?1:-1;
  box(c.b,x,y,z,w,h,d,b.wall);
  const along=(m,v,h1,depth,width,height,thick,color)=>{
    if(dir>0)box(m,x+v,y+h1,z+depth,width,height,thick,color);
    else box(m,x+depth,y+h1,z+v,thick,height,width,color);
  };
  const span=Math.max(w,d),r=Math.min(w,d)/2;
  for(const sign of [-1,1]){
    along(c.detail,0,h-.22,sign*(r+.02),span,.15,.1,dark);
    along(c.detail,0,.11,sign*(r+.03),span,.16,.1,dark);
    for(let p=-span*.5+.05;p<span/2;p+=.43)
      along(c.fine,p,.22,sign*(r+.023),.033,h-.49,.04,steel);
    for(let p=-span*.5+2.83;p<span/2-1;p+=2.98){
      along(c.detail,p,.94,sign*(r+.061),1.32,1.28,.062,pale);
      for(const i of [-1,1])along(c.glass,p+i*.3,1.01,sign*(r+.11),.54,1.14,.06,'#394d56');
    }
  }
  const entry=-span*.5+1;
  along(c.b,entry,.06,r+.06,1.18,2.16,.15,dark);
  along(c.detail,entry,.11,r+.163,.99,2.01,.1,steel);
  along(c.detail,entry,.96,r+.24,.14,.05,.083,pale);
  along(c.detail,entry,2.23,r+.39,1.44,.089,1.05,zinc);
  along(c.b,entry,-.15,r+.31,1.39,.26,.65,'#858078');
  box(c.b,x,y+h,z,w+.26,.18,d+.27,b.custom==='shop'?steel:b.wall);
  for(let s=-span/2;s<span/2;s+=1.52)along(c.detail,s,h+.18,0,.061,.047,2*r+.17,zinc);
  const tx=x-.32*w,tz=z+.31*d;
  tube(c.detail,[tx,y+h,tz],[tx,y+h+.67,tz],.096,dark);
  box(c.detail,tx,y+h+.68,tz,.32,.071,.32,zinc);
}
function vessel(c,[x,z,len,r]){
  const y=platform(c,x,z,2*r+.27,len+.83),cy=y+r+.75;
  const t=len/2-.26;
  for(const pos of [-.33,-.14,.14,.33]){
    box(c.b,x,y,z+pos*len,1.56*r,1.42,.61,steel);
    box(c.detail,x,y+.03,z+pos*len,1.8*r,.18,.98,dark);
  }
  tube(c.b,[x,cy,z-t],[x,cy,z+t],r,zinc,18);
  for(let p=-t;p<t-.25;p+=4.2)
    tube(c.detail,[x,cy,z+p],[x,cy,z+p+.072],r+.038,steel,18);
  for(const sign of [-1,1]){
    const end=z+t*sign;
    tube(c.b,[x,cy,end],[x,cy,end+sign*.14],r*.97,pale,18);
    tube(c.detail,[x,cy,end+sign*.14],[x,cy,end+sign*.26],r*.78,zinc,18);
    tube(c.detail,[x,cy,end],[x,cy,end+sign*.57],.27,dark);
    tube(c.detail,[x,cy,end+sign*.49],[x,cy,end+sign*.65],.39,red,10);
    const p=z+sign*.29*len;
    tube(c.b,[x,cy+r-.23,p],[x,cy+r+.33,p],.46,steel);
    tube(c.detail,[x,cy+r+.31,p],[x,cy+r+.4,p],.55,pale);
  }
  const side=x-r-.13;
  box(c.detail,side,cy+.56,z,.64,.1,len-.4,steel);
  for(let i=0;i<=8;i++){
    const zz=z+(2*i/8-1)*t;
    box(c.detail,side-.24,cy+.64,zz,.045,.97,.045,yellow);
    box(c.fine,side+.21,cy-.03,zz,.08,.63,.08,dark);
  }
  for(const h of [1.16,1.61])box(c.detail,side-.24,cy+h,z,.05,.047,len-.51,yellow);
  for(let i=0;i<2*r+.2;i+=.34)
    box(c.fine,side,y+.25+i,z+t,.55,.041,.062,steel);
}
function rack(c,a,b,w=.17){
  const [x1,z1]=a,[x2,z2]=b,l=Math.hypot(x2-x1,z2-z1);
  const nx=(z2-z1)/l,nz=(x1-x2)/l,parts=Math.ceil(l/6.85);
  let prev;
  for(let i=0;i<=parts;i++){
    const t=i/parts,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
    const y=c.at(x,z),v=y+1.18,at=(d,h)=>[x+nx*d,v+h,z+nz*d];
    for(const sign of [-1,1])bar(c.b,at(.49*sign,-1.37),at(.49*sign,-.11),.119,.115,steel);
    bar(c.b,at(-.68,-.17),at(.68,-.17),.125,.12,dark);
    if(prev){
      tube(c.b,prev(-.21,.05),at(-.21,.05),w,zinc,8);
      tube(c.b,prev(.24,.016),at(.24,.016),w*.73,steel,7);
      if(i%5===1){
        tube(c.detail,at(-.21,.04),at(-.21,.41),.087,red);
        tube(c.detail,at(-.21,.39),at(-.21,.46),.24,red);
      }
    }
    prev=at;
  }
}
function flare(c){
  const x=-46576,z=-8288,y=platform(c,x,z,3.04,3.04),h=11.8;
  for(const dx of [-1,1])for(const dz of [-1,1]){
    bar(c.b,[x+dx*1.29,y,z+dz*1.29],[x+dx*.27,y+h-1,z+dz*.27],.15,.147,dark);
    bar(c.detail,[x+dx*1.23,y+.44,z+dz*1.23],[x-dx*.55,y+7.6,z+dz*.54],.081,.091,steel);
  }
  tube(c.b,[x,y,z],[x,y+h,z],.34,rust);
  tube(c.b,[x,y+h-.9,z],[x,y+h+.09,z],.446,dark);
  for(let j=0;j<3;j++){
    const s=j===0?1:j===1?.75:.38,r=.55*s;
    const p=[x-2.45*s,y+h+2.46*s,z-.36*s];
    for(let i=0;i<6;i++){
      const rim=k=>[x+Math.cos(k*Math.PI/3)*r,y+h+.08,z+Math.sin(k*Math.PI/3)*r];
      c.b.face(rim(i),rim(i+1),p,col(['#e97c33','#ffd76c','#fff0ad'][j]));
    }
  }
}
function vehicle(c,[x,z,type]){
  const y=c.at(x,z)+.42;
  box(c.b,x,y,z,2.4,.64,6.84,dark);
  box(c.b,x,y+.56,z+2.65,2.43,1.81,2.12,type?'#b48040':'#698282');
  box(c.glass,x,y+1.33,z+2.67,2.48,.68,2.19,'#394b51');
  box(c.detail,x,y+2.31,z+2.66,2.54,.13,2.24,zinc);
  if(type)box(c.b,x,y+.61,z-1.04,2.58,1.24,4.74,rust);
  else tube(c.b,[x,y+1.72,z+1.26],[x,y+1.72,z-3.54],1.09,'#9ba89e',12);
  for(const dz of [-2.87,-1.46,2.46]){
    tube(c.detail,[x-1.31,y+.11,z+dz],[x+1.31,y+.11,z+dz],.55,'#333738',10);
    for(const a of [-1,1])tube(c.fine,[x+1.31*a,y+.11,z+dz],[x+1.37*a,y+.11,z+dz],.29,steel);
  }
}
function slash(c,x,z,len,turn,diam){
  const dx=Math.cos(turn)*len*.5,dz=Math.sin(turn)*len*.5;
  const a=[x-dx,c.at(x-dx,z-dz)+diam*.57,z-dz],b=[x+dx,c.at(x+dx,z+dz)+diam*.55,z+dz];
  tube(c.detail,a,b,diam*.5,'#715a43',6);
  for(const v of [a,b])tube(c.fine,v,[v[0],v[1]+.01,v[2]],diam*.31,'#b3986b',6);
}
export function detail(cell,ground,context,plan){
  for(const b of plan.buildings)module(cell(...mid(b.p)),b);
  for(const v of plan.vessels)vessel(cell(v[0],v[1]),v);
  for(const line of plan.racks)for(let i=1;i<line.length;i++)
    rack(cell(...line[i-1]),line[i-1],line[i]);
  for(const [x,z] of plan.drops){
    const c=cell(x,z),y=c.at(x,z);
    for(const d of [-.21,.24])tube(c.b,[x+d,y+1.21,z],[x+d,y-.18,z],d<0?.17:.124,d<0?zinc:steel,8);
  }
  for(const p of plan.works)vehicle(cell(p[0],p[1]),p);
  for(const q of plan.slash)slash(cell(q[0],q[1]),...q);
  const c=cell(-46456,-8445);
  for(const [x,z]of [[-46414,-8455],[-46530,-8443]]){
    const y=platform(c,x,z,4.5,14);
    for(let i=-1;i<=1;i++){
      tube(c.b,[x+i*1.37,y+1,z-6],[x+i*1.37,y+1,z+6],.57,steel);
      for(let j=-5;j<=5;j+=2.51)box(c.detail,x+i*1.37,y,z+j,1.1,.81,.25,dark);
    }
  }
  flare(cell(-46576,-8288));
}
