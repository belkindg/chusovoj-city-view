// «Наукоград», корпуса на Коммунистической, 4, 5, 10 и 14.
// Положение крыльев и дорожек по ортофото. Крыльца и ворота сверены по
// карточкам 24060/24070/24066/24064 на bezbarierov.permkrai.ru.
// Для разметки и устройства дворов использованы собственные местные оси.
import * as THREE from 'three';
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe,shell} from './plant.js';
import {wallText} from './plant_halls.js';
import {frame} from './lyamino.js';

const paint=hex=>new THREE.Color(hex);
const [white,wall,stone,iron,steel,roof,red,yellow,green,blue,cream,grass,wood,soil]=[
  '#e8e5d7','#c9c3b4','#a8a291','#414744','#657170','#656c70','#bb493d',
  '#e7ad37','#4e945a','#447493','#debd88','#71964f','#96745a','#785e45'].map(paint);
const toys=[red,yellow,green,blue,paint('#e0b6ab'),paint('#83596a')];
const xz=([x,,z])=>[x,z];
const mix=(a,b,t)=>a+t*(b-a);
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const near=(c,fn)=>c.detail.add(c.pos(0,0),fn);
function faceLabel(b,w,x,y,d,width,h,text,bg,ink){
  plane(b,w,x-width/2,x+width/2,y,y+h,d,bg);
  const u=Math.min(h*.089,width*.93/(text.length*6-1));
  wallText(b,(s,v)=>w.point(x-s,y+(h-7*u)*.5+v,d+.008),text,u,ink);
}
function enamel(b,w,u,y,d,r,tone){
  const p=i=>w.point(u+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),d);
  for(let i=0;i<12;i++)b.face(w.point(u,y,d),p(i),p(i+1),tone);
}
function tub(b,p,tone){
  const [x,y,z]=p;
  shell(b,x,z,y,y+.28,.133,.218,tone,9);
  shell(b,x,z,y+.264,y+.312,.225,.225,tone,9);
  shell(b,x,z,y+.3,y+.437,.21,.106,grass,8);
  for(let i=0;i<5;i++)shell(b,x+.13*Math.cos(i*1.257),z+.13*Math.sin(i*1.257),y+.36,y+.41+.017*(i%3),.063,.043,i%2?yellow:red,6);
}

// Два марша к южной калитке д. 10. Между ними остаётся пешеходная
// дорожка. На краях сопряжение с профилем крыльев из education_ground.
export function scienceGrades(ground){
  const a=-19.25*Math.PI/180,dx=Math.cos(a),dz=Math.sin(a);
  return [{bounds:[-301,1980,-249,2053],spacing:1.5,gradeGround(x,z,y){
    const u=(x+309)*dx+(z-1978)*dz,v=(z-1978)*dx-(x+309)*dz;
    const side=Math.abs(u-20.29);
    if(v<=22||v>=75||side>=10.8)return;
    const t=smooth((v-22)/6.4)*smooth((75-v)/9)*smooth((10.8-side)/6.8);
    const d=Math.min(Math.hypot(Math.max(0,u-15),Math.max(0,v-26.08)),
      Math.hypot(Math.max(0,25.95-u),Math.max(0,v-24.91)));
    const outer=mix(y,49.36-.015*Math.min(4,d),smooth((13-d)/9));
    const level=49.34+.012*(Math.min(v,30.9)-22)+1.05*clamp((v-30.9)/3.24)
      +1.82*clamp((v-34.14)/24.3)+.81*clamp((v-58.44)/2.74)+.078*Math.max(0,v-61.18);
    return {distance:-t,weight:t,y:mix(outer,level,t)};
  }}];
}

// На площадках и пандусах коллизия должна повторять верх покрытия.
// Делим наклонный участок на отрезки до 18 см только для пешего режима.
function walkingSurface(c,w,left,right,from,to,high,low=high){
  const count=high===low?1:Math.ceil((to-from)/.18);
  const length=(to-from)/count,drop=(high-low)/count;
  const face={point:(u,h,d)=>w.point(u,h,from+d)};
  c.collision.flight?.(face,left,right,length,length,high-drop*.5,drop,count);
}

function gate(c,[kind,a,d,x,z]){
  const f=wallFrame(xz(c.pos(a,d)),xz(c.pos(x,z)),0);
  const L=f.length,solo=kind==='wicket'||kind==='sail',scroll=kind==='scroll',gold=kind==='gold';
  const metal=paint(scroll?'#287454':gold?'#366b4e':kind==='sail'?'#9b5044':'#54786a');
  const accent=paint('#cba359'),h=solo?1.61:1.74;
  const p=(s,q,y)=>{
    const [u,v]=xz(f.point(s,0,q));
    return [u,c.at(u,v)+y,v];
  };
  const mid=scroll||gold?1.31:0;
  for(const s of mid?[0,mid,L]:[0,L]){
    beam(c.fixed,p(s,0,-.16),p(s,0,h+.17),.139,.15,metal);
    beam(c.fixed,p(s,0,h+.142),p(s,0,h+.178),.173,.18,iron);
  }
  function leaf(start,dir,width,turn,ornament){
    const A=(u,y)=>p(start+dir*u*Math.cos(turn),-u*Math.sin(turn),y);
    for(const y of [.16,h])beam(c.fixed,A(0,y),A(width,y),.052,.053,metal);
    for(const x of [0,width])beam(c.fixed,A(x,.16),A(x,h),.047,.051,metal);
    near(c,b=>{
      const m=width/2;
      if(ornament){
        const loop=(x,y,r,from,to)=>{
          const curve=[];
          for(let i=0;i<=14;i++){
            const q=mix(from,to,i/14);
            curve.push(A(x+r*Math.cos(q),y+r*Math.sin(q)));
          }
          for(let i=1;i<curve.length;i++)beam(b,curve[i-1],curve[i],.018,.019,accent);
        };
        if(scroll){
          for(const k of [0,1]){
            const x=m+(k-.5)*width*.28,y=.566+.759*k;
            loop(x,y,.326,0,Math.PI*2);loop(x-.088,y,.201,.18,Math.PI*2);
            for(const s of [-1,1])beam(b,A(m+s*.04,.94),A(m+s*m,.94+s*.72),.021,.023,accent);
          }
        }else{
          loop(m,.388,.215,0,Math.PI);
          for(let i=0;i<9;i++)beam(b,A(m,.388),A(i*width/8,h),.017,.021,accent);
        }
      }else{
        for(let x=.145;x<width-.06;x+=.145)beam(b,A(x,.155),A(x,h),.022,.026,metal);
        if(kind==='sail')beam(b,A(.03,.25),A(width-.03,h-.12),.041,.033,accent);
      }
    });
  }
  if(mid)leaf(.062,1,mid-.13,1.396,true);
  if(solo)leaf(.09,1,L-.18,1.43,false);
  else for(const dir of [1,-1])leaf(dir>0?mid+.065:L-.065,dir,(L-mid)*.5-.085,1.19,mid>0);
  if(kind!=='service'){
    const y=p(-.48,0,1.26)[1];
    near(c,b=>faceLabel(b,f,-.48,y,.122,.83,.253,'НАУКОГРАД',green,white));
  }
}

function stripe(c,b,x,z,a,d,col=white,w=.087,height=.116){
  const n=Math.max(1,Math.ceil(Math.hypot(x-a,z-d)/.83));
  for(let i=0;i<n;i++){
    const p=t=>c.p(mix(x,a,t),mix(z,d,t),height);
    beam(b,p(i/n),p((i+1)/n),w,.013,col);
  }
}
function verge(c,b,[kind,x,z,a,d]){
  const len=Math.hypot(x-a,z-d);
  const rainbow=kind==='rainbow',picket=rainbow||kind==='yellow';
  const s=kind==='blue'?blue:kind==='trim'?red:green;
  const at=(i,h)=>c.p(mix(x,a,i),mix(z,d,i),h);
  const n=Math.ceil(len/2.12);
  for(let i=0;i<=n;i++){
    beam(b,at(i/n,-.063),at(i/n,.614),.055,.055,s);
    if(!i)continue;
    beam(b,at((i-1)/n,.593),at(i/n,.593),.046,.047,picket?wood:kind==='blue'?blue:yellow);
    if(picket)beam(b,at((i-1)/n,.145),at(i/n,.145),.028,.028,wood);
  }
  if(picket){
    const m=Math.ceil(len/.147);
    for(let j=0;j<m;j++){
      const t=(j+.5)/m;
      const col=rainbow?toys[j%5]:yellow;
      b.quad(at(t-.39/m,.086),at(t+.39/m,.086),at(t+.39/m,.551),at(t-.39/m,.551),col);
      b.face(at(t-.39/m,.551),at(t+.39/m,.551),at(t,.613),col);
    }
  }
}

const blossoms={
  'science-4':['#e7d6cd','#c25c68','#f4edcf','#deb53d'],
  'science-5':['#d15434','#f2bb35','#ef9031','#c05d4a'],
  'science-10':['#f4eee0','#dfd9c3','#bc6176','#f5eed5'],
  'science-14':['#9075b0','#ad94c0','#b195b8','#e7cf77']
};
for(const id in blossoms)blossoms[id]=blossoms[id].map(paint);
const leaves=['#476744','#649046','#647a42','#799841','#627943','#557448'].map(paint);
function flowerbed(c,b,[,x,z,a,d]){
  const nx=Math.ceil((a-x)/.64),nz=Math.ceil((d-z)/.64);
  const tall=c.site.id==='science-14',flowers=blossoms[c.site.id];
  if(c.site.id==='science-4'||c.site.id==='science-5'){
    for(const r of [z,d])stripe(c,b,x,r,a,r,stone,.072,.107);
    for(const r of [x,a])stripe(c,b,r,z,r,d,stone,.072,.107);
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const corner=(u,v)=>c.p(mix(x,a,(i+u)/nx),mix(z,d,(j+v)/nz),.047);
    const A=corner(0,0),B=corner(1,0),C=corner(1,1),D=corner(0,1);
    const p=(u,v,h)=>[0,1,2].map(k=>A[k]+u*(B[k]-A[k])+v*(D[k]-A[k])+(k===1?h:0));
    b.quad(A,B,C,D,soil);
    const k=i*43+j*13+17*i*j,theta=k*1.627,flower=flowers[k%4];
    const m=.5+.086*Math.cos(theta),n=.5+.097*Math.sin(theta);
    const bud=.195+.04*(k%5)+(tall?.074:0);
    const radial=(r,angle,y)=>p(m+r*Math.cos(angle),n+r*Math.sin(angle),y);
    const root=p(m,n,.003),center=p(m,n,bud*.73);
    for(let t=0;t<8;t++){
      const u=theta+t*Math.PI/4,r=.519+.078*Math.sin(u*5.73);
      const outer=radial(r,u,bud*(.47+.157*Math.cos(u*6.28)));
      const l=radial(.346,u-.46,bud*.65),q=radial(.359,u+.44,bud*.71);
      b.face(l,outer,q,leaves[(k+t)%6]);
      b.face(l,q,center,leaves[(k+t+1)%6]);
      b.face(root,l,outer,leaves[(k+t+4)%6]);
    }
    if(tall&&k%3===0)continue;
    const x0=m+.106*Math.sin(theta),z0=n+.121*Math.cos(theta);
    const tip=p(x0,z0,bud),head=p(x0,z0,bud+.061);
    b.quad(p(m-.014,n,.025),p(m+.014,n,.025),p(x0+.016,z0,bud),p(x0-.016,z0,bud),grass);
    const petal=t=>p(x0+.152*Math.cos(t),z0+.163*Math.sin(t),bud+.027+.022*Math.cos(t*3));
    for(let t=0;t<6;t++){
      const a=theta+t*Math.PI/3;
      b.face(tip,petal(a),petal(a+Math.PI/3),flower);
    }
    b.face(p(x0-.034,z0,bud-.008),p(x0+.095,z0,bud-.008),head,yellow);
  }
}
function booth(c,b,[,x,z,h,t]){
  const [u,y,v]=c.p(x,z,.074),p=frame([u,v],c.yaw+h,y);
  const trim=t===2?red:blue;
  for(const q of [-.95,.95])for(const d of [-.88,.88]){
    const [a,r]=xz(p(q,d,0));
    beam(b,[a,c.at(a,r)-.09,r],p(q,d,1.57),.086,.082,trim);
  }
  for(let i=0;i<9;i++){
    const col=t===0?toys[(i+2)%6]:i%2?cream:yellow;
    const y=.152+i*.158;
    for(const q of [-.949,.949]){
      if(i>=4&&i<=6){
        for(const side of [-1,1])beam(b,p(q,.33*side,y),p(q,.875*side,y),.058,.149,col);
      }else beam(b,p(q,-.88,y),p(q,.88,y),.058,.149,col);
    }
    beam(b,p(-.94,-.869,y),p(.94,-.869,y),.061,.15,col);
  }
  for(const side of [-1,1])beam(b,p(0,0,2.28),p(1.147*side,0,1.49),2.24,.109,trim);
  beam(b,p(-.81,-.613,.39),p(.81,-.613,.39),.381,.097,wood);
}
function playExtras(c){
  near(c,b=>{
    for(const row of c.site.science.yards){
      const [kind,x,z,a,d]=row;
      if(kind==='bed')flowerbed(c,b,row);
      else if(kind==='chalet')booth(c,b,row);
      else if(kind==='tyre'){
        for(let i=0;i<d;i++){
          const [u,y,v]=c.p(x,z,.02),p=frame([u,v],c.yaw+a,y);
          const [l,r]=xz(p(i*.85,0,0)),t=c.at(l,r)-y;
          const pts=Array.from({length:9},(_,j)=>p(i*.85+.349*Math.cos(j*Math.PI/8),0,t+.063+.349*Math.sin(j*Math.PI/8)));
          pipe(b,pts,.089,toys[(i+1)%4],6);
        }
      }else if(kind==='sport'){
        const v=.106;
        for(const i of [x,a])stripe(c,b,i,z,i,d,white,.074,v);
        for(const i of [z,d,(z+d)/2])stripe(c,b,x,i,a,i,white,.074,v);
        for(let j=0;j<28;j++){
          const u=k=>[(x+a)/2+1.66*Math.cos(Math.PI*k/14),(z+d)/2+1.66*Math.sin(Math.PI*k/14)];
          stripe(c,b,...u(j),...u(j+1),white,.062,v);
        }
      }else verge(c,b,row);
    }
  });
}


// Южное крыло «Ладушек». Лестницы поднимаются от двух углов к дверям
// второго этажа. Между площадками сохраняется ряд из четырёх окон.
function escapes(c,b,w,dir){
  const p=w.point,mid=w.length*(dir>0?.855:.145),h=3.864;
  const ironRed=paint('#805447'),outer=mid+dir*1.14;
  const foot=mid+dir*4.97,end=p(foot,0,1.04);
  const bottom=c.at(...xz(end))-end[1]+.082;
  block(b,w,mid-1.135,mid+1.135,h-.158,h,.37,1.56,stone);
  block(b,w,mid-.99,mid+.99,h-.12,h,-.035,.45,wall);
  const u=mid-.68*dir;
  block(b,w,u-.449,u+.449,h,h+2.25,.019,.117,white);
  plane(b,w,u-.36,u+.36,h+.758,h+2.149,.125,blue);
  for(const d of [.489,1.532]){
    beam(b,p(outer,h-.116,d),p(foot,bottom-.038,d),.079,.127,ironRed);
    beam(b,p(outer,h+.98,d),p(foot,bottom+.978,d),.041,.038,ironRed);
    for(let j=0;j<=9;j++){
      const f=j/9,s=mix(outer,foot,f),y=mix(h,bottom,f);
      beam(b,p(s,y-.09,d),p(s,y+.98,d),.025,.026,ironRed);
    }
  }
  for(let i=0;i<20;i++){
    const s=mix(outer,foot,(i+.5)/20),y=mix(h,bottom,i/20);
    beam(b,p(s,y,.481),p(s,y,1.55),.234,.069,ironRed);
  }
  const back=mid-1.13*dir;
  const side={point:(s,y,d)=>p(back+dir*d,y,1.016-dir*s)},tread=Math.abs(foot-outer)/20;
  c.collision.flight?.(side,-.51,.51,Math.abs(outer-back)+tread,tread,h,(h-bottom)/20,20);
  for(const q of [.384,1.51]){
    beam(b,p(back,h,q),p(back,h+.991,q),.049,.048,ironRed);
  }
  beam(b,p(back,h+.978,.384),p(back,h+.978,1.552),.044,.043,ironRed);
  beam(b,p(back,h+.978,1.557),p(outer,h+.978,1.557),.044,.043,ironRed);
  for(let n=0;n<14;n++){
    const s=mix(back,outer,n/14);
    beam(b,p(s,h,1.557),p(s,h+.98,1.557),.021,.021,ironRed);
  }
}
function ladushki(c){
  const {walls,eave}=c.models[0],b=c.fixed;
  const terra=paint('#985849'),brick=paint('#c99556'),tile=paint('#cfcac0'),dark=paint('#432e26');
  const w=walls[23],u=w.length/2;
  block(b,w,u-1.594,u+1.594,-.21,3.41,-.02,1.139,wall);
  block(b,w,u-1.687,u+1.687,3.217,3.42,-.029,1.35,stone);
  block(b,w,u-1.028,u+1.028,.27,2.497,1.125,1.174,dark);
  block(b,w,u-2.12,u+2.12,-.26,.342,1.02,2.53,stone);
  block(b,w,u-2.12,u+.824,-.23,.203,2.529,2.91,stone);
  for(const s of [-1,1])plane(b,w,u+s*.986,u+s*1.295,.344,3.226,1.174,brick);
  b.quad(w.point(u+.827,.342,2.53),w.point(u+2.117,.342,2.53),
    w.point(u+2.117,.097,4.04),w.point(u+.827,.097,4.04),tile);
  for(const x of [.828,2.111])b.quad(w.point(u+x,.342,2.53),w.point(u+x,.097,4.04),
    w.point(u+x,-.09,4.04),w.point(u+x,-.09,2.53),stone);
  c.collision.flight?.(w,u-2.12,u+.827,2.53,.38,.365,.162,2);
  walkingSurface(c,w,u+.827,u+2.12,0,2.53,.365);
  walkingSurface(c,w,u+.827,u+2.12,2.53,4.04,.342,.097);
  for(const side of [-1,1])escapes(c,b,walls[18],side);
  near(c,q=>{
    for(const w of walls){
      const y=eave-.206,count=Math.max(2,Math.round(w.length/.99));
      for(let j=0;j<count;j++){
        const t=w.length/count,s=t*j;
        plane(q,w,s,s+.505*t,y-.493,y-.346,.041,terra);
        for(const p of [s,s+.365*t])plane(q,w,p,p+t*.14,y-.352,y,.041,terra);
      }
      plane(q,w,0,w.length,y,y+.084,.042,terra);
    }
    for(let i=0;i<9;i++)for(let j=0;j<3;j++){
      const x=u-2.12+i*.47,d=1.14+j*.464;
      block(q,w,x+.009,x+.461,.344,.365,d,d+.453,tile);
    }
    for(let j=0;j<19;j++)for(const a of [-1,1]){
      plane(q,w,u+a*.989,u+a*1.296,.41+j*.145,.427+j*.145,1.181,white);
    }
    for(const shift of [-1.69,1.69])tub(q,w.point(u+shift,.365,1.532),shift<0?blue:green);
    beam(q,w.point(u+.314,.35,1.185),w.point(u+.314,2.5,1.185),.018,.015,iron);
    beam(q,w.point(u+.18,1.18,1.24),w.point(u+.18,1.415,1.24),.035,.039,white);
    // Кирпичные простенки, ажурные завитки над полотнами и две наклейки.
    for(const s of [-1,1]){
      for(let i=0;i<8;i++){
        const a=u+s*(.632+.164*Math.sin(i*Math.PI/8));
        const t=u+s*(.632+.164*Math.sin((i+1)*Math.PI/8));
        const low=j=>2.821+.231*Math.cos(j*Math.PI/8);
        beam(q,w.point(a,low(i),1.219),w.point(t,low(i+1),1.219),.013,.018,iron);
      }
    }
    faceLabel(q,w,u,2.581,1.235,1.071,.533,'ЛАДУШКИ',paint('#c97451'),white);
    plane(q,w,u+.488,u+.812,1.61,2.135,1.19,white);
    for(const h of [1.745,2.003]){
      enamel(q,w,u+.65,h,1.198,.107,red);
      enamel(q,w,u+.65,h,1.203,.083,white);
      beam(q,w.point(u+.576,h-.062,1.212),w.point(u+.715,h+.062,1.212),.02,.021,red);
    }
    for(const k of [0,1])enamel(q,w,u+.839-.307*k,2.271,1.197,.083,k?red:yellow);
    for(const line of c.site.fences){
      if(!line.tall)continue;
      for(let i=1;i<line.points.length;i++){
        const a=line.points[i-1],t=line.points[i],n=Math.ceil(Math.hypot(t[0]-a[0],t[1]-a[1])/2.75);
        const at=(j,h)=>{
          const x=mix(a[0],t[0],j/n),z=mix(a[1],t[1],j/n);
          return [x,c.at(x,z)+h,z];
        };
        for(let j=0;j<n;j++)for(const y of [.441,.658,.91,1.151,1.342]){
          const r=y===.91?.042:.014;
          q.quad(at(j,y-r),at(j+1,y-r),at(j+1,y),at(j,y),paint('#6f967e'));
        }
      }
    }
    for(let k=0;k<27;k+=1.65)stripe(c,q,-34.08,-25+k,-34.08,-24.34+k);
    for(let i=0;i<19;i++){
      const p=t=>[-34.04+1.08*Math.cos(Math.PI*t/19),-10.55+1.08*Math.sin(Math.PI*t/19)];
      stripe(c,q,...p(i),...p(i+1));
    }
  });
}
function raisedLink(c,b){
  const y=c.models[0].base;
  // The glazed diagonal gallery ends at a low service building.
  const coords=[[1.46,-14.74],[15.68,-31.81],[15.69,-26.17],[4.16,-12.39]];
  const p=coords.map(t=>xz(c.pos(...t)));
  const girders=paint('#aba796'),clear=paint('#536872');
  for(let i=0;i<4;i++){
    const edge=wallFrame(p[i],p[(i+1)%4],y),l=edge.length;
    block(b,edge,0,l,3.115,6.091,-.06,.016,girders);
    if(i%2===0){
      const n=Math.round(l/1.19);
      for(let j=0;j<n;j++){
        const t=l/n;
        plane(b,edge,j*t+.044,(j+1)*t-.04,4.05,5.61,.039,clear);
      }
      for(const h of [4.04,5.27,5.66])block(b,edge,0,l,h,h+.055,.014,.096,white);
    }
  }
  for(const h of [3.117,6.119])b.quad(...p.map(([x,z])=>[x,y+h,z]),h>4?roof:wall);
  for(const [x,z]of [[7.32,-19.05],[13.93,-26.25]]){
    const [u,v]=xz(c.pos(x,z));
    beam(b,c.p(x,z,-.14),[u,y+3.24,v],.328,.32,stone);
  }
}
function rainbow(c){
  const {walls}=c.models[0],b=c.fixed,w=walls[6],u=w.length*.5;
  raisedLink(c,b);
  const navy=paint('#254975'),ash=paint('#938878'),sky=paint('#7baac0'),dark=paint('#56524a');
  // Broad white pavement and low front stairs connect both doors.
  block(b,w,u-5.67,u+5.58,-.175,.481,0,1.04,ash);
  for(let j=0;j<3;j++)block(b,w,u-1.671,u+1.621,-.14,.477-.119*j,1.034+j*.318,1.37+j*.318,stone);
  c.collision.flight?.(w,u-1.671,u+1.621,1.37,.318,.477,.119,3);
  walkingSurface(c,w,u-5.67,u-1.671,0,1.04,.481);
  walkingSurface(c,w,u+1.621,u+5.58,0,1.04,.481);
  const at=(x,y,q)=>w.point(u+x,y,q);
  const arc=(j,d)=>at(1.092*Math.cos(j*Math.PI/16),2.991+.835*Math.sin(j*Math.PI/16),d);
  for(let i=0;i<16;i++){
    b.quad(arc(i,-.03),arc(i,.938),arc(i+1,.938),arc(i+1,-.03),navy);
    beam(b,arc(i,.949),arc(i+1,.949),.039,.041,steel);
    if(i%2===0)beam(b,arc(i,.95),arc(i,-.01),.031,.031,steel);
  }
  for(const k of [-1,1]){
    beam(b,at(k*.971,2.37,.087),at(k*1.063,3.02,.923),.034,.032,steel);
    block(b,w,u+.753*k,u+.928*k,.485,3.005,.04,.103,white);
  }
  plane(b,w,u-.75,u+.75,2.533,3.011,.126,iron);
  plane(b,w,u-.727,u+.727,.485,2.565,.125,navy);
  const v=walls[14];
  block(b,v,.69,3.684,3.178,3.35,.11,1.26,stone);
  plane(b,v,1.14,2.434,3.351,5.527,.111,dark);
  for(const side of [.743,3.61])beam(b,v.point(side,3.36,1.22),v.point(side,4.33,1.22),.057,.052,wood);
  for(const h of [3.721,4.308])beam(b,v.point(.732,h,1.22),v.point(3.631,h,1.22),.082,.094,wood);
  for(const s of [.614,1.233])beam(b,v.point(s,3.359,.27),v.point(s,7.84,.27),.055,.051,iron);
  for(let i=0;i<=13;i++)beam(b,v.point(.603,3.48+i*.306,.278),v.point(1.248,3.48+i*.306,.278),.039,.043,iron);
  near(c,q=>{
    for(const k of [-1,1]){
      for(const x of [1.63,3.15])tub(q,at(x*k,.487,.647),wood);
      tub(q,at(.884*k,1.538,.299),iron);
      for(const d of [.166,.451])beam(q,at(.884*k,1.821,d),at(.938*k,2.94,.582),.012,.012,iron);
    }
    // Coloured door panel with a rainbow and flower shapes.
    const arc=(j,r)=>at(r*Math.cos(Math.PI*j/15),1.657+r*Math.sin(Math.PI*j/15),.155);
    for(let i=0;i<5;i++)for(let j=0;j<15;j++){
      const r=.711-.078*i;
      q.quad(arc(j,r),arc(j+1,r),arc(j+1,r-.076),arc(j,r-.076),[red,cream,yellow,green,sky][i]);
    }
    for(const x of [-.494,-.201,.203,.452]){
      const y=1.035+Math.abs(x)*.726;
      beam(q,at(x,.507,.146),at(x,y,.146),.029,.032,grass);
      for(let j=0;j<8;j++){
        const t=Math.PI*j/4;
        beam(q,at(x,y,.165),at(x+.115*Math.cos(t),y+.115*Math.sin(t),.165),.048,.044,x>0?yellow:white);
      }
    }
    block(q,w,u-.74,u+.74,.495,.518,.1,.461,green);
    const veranda=wallFrame(xz(c.pos(24.41,-4.74)),xz(c.pos(18.74,-4.74)),0);
    const h=c.p(21.59,-6.11,.421)[1];
    bPaint(q,veranda,h);
    function bPaint(mesh,v,y){
      plane(mesh,v,0,v.length,y-.18,y+1.03,.01,white);
      for(const [word,mid,tone]of [['НАУКО',4.07,yellow],['ГРАД',1.384,blue]])
        faceLabel(mesh,v,mid,y+.064,.024,2.243,.628,word,white,tone);
    }
    // Road-safety practice circuit with the crossing opposite the main door.
    for(let j=-29;j<=22;j+=1.82)stripe(c,q,-27.427,j,-27.427,j+.655,white,.111);
    for(let x=-25;x< -10.96;x+=1.68)stripe(c,q,x,5.043,x+.752,5.043,white,.112);
    for(const d of [2.923,7.151])stripe(c,q,-25.72,d,-10.59,d,white,.106);
    for(let i=0;i<14;i++)stripe(c,q,-16.19,3.153+.292*i,-15.46,3.153+.292*i,white,.109,.132);
    for(const d of [4.04,6.07])for(const x of [-23,-13.38]){
      const s=d>5?1:-1;
      stripe(c,q,x,d,x+s*.625,d);
      for(const r of [-1,1])stripe(c,q,x+s*.396,d+r*.116,x+s*.652,d);
    }
  });
}


// Коммунистическая, 10. К старому корпусу пристроен блок с красными
// кровлями. Его южные торцы обрамляют подход к двум чёрным дверям.
function ship(b,w,u,y,d,scale=1){
  const p=(x,h)=>w.point(u-x*scale,y+h*scale,d);
  const flag=paint('#b74437'),sea=paint('#1e598a');
  const tri=(a,k,r,col)=>b.face(p(...a),p(...k),p(...r),col);
  b.quad(p(-.437,.236),p(.44,.205),p(.315,.04),p(-.324,.046),yellow);
  beam(b,p(.135,.225),p(.135,.798),.044*scale,.033*scale,wood);
  tri([-.399,.597],[.116,.728],[.116,.285],flag);
  tri([.161,.689],[.383,.319],[.168,.319],white);
  for(const x of [-.283,.005,.293])tri([x-.173,-.119],[x,.052],[x+.157,-.119],sea);
}
function flight(c,z1,z2,w,n,tone){
  const x=20.29;
  // Each tread bears on the final sloping surface. Match the approach on
  // either end. The pink edging follows the steps instead of crossing them.
  const y=(z,d)=>c.p(x+d,z,.092)[1],point=(z,d,h)=>c.pos(x+d,z,h);
  for(let i=0;i<n;i++){
    const a=mix(z1,z2,i/n),b=mix(z1,z2,(i+1)/n);
    const q=(d,h=0)=>Math.max(y(b,d),y(a,d))+.008+h;
    const top={point:(s,h,d)=>point(a+d,-s,h)};
    c.collision.flight?.(top,-w/2,w/2,b-a,.25,q(0),0,1);
    for(const [d,t,col]of [[-w/2,w/2,stone],[-w/2-.133,-w/2,tone],[w/2,w/2+.133,tone]]){
      const top=col===tone?.077:0;
      const A=point(a,d,q(d,top)),B=point(b,d,q(d,top)),C=point(b,t,q(t,top)),D=point(a,t,q(t,top));
      c.fixed.quad(A,B,C,D,col);
      c.fixed.quad(A,D,point(a,t,y(a,t)-.142),point(a,d,y(a,d)-.142),wall);
      for(const side of [d,t]){
        const h=q(side,top);
        c.fixed.quad(point(a,side,h),point(b,side,h),point(b,side,y(b,side)-.123),point(a,side,y(a,side)-.123),col);
      }
    }
  }
}
function sail(c){
  const b=c.fixed,w=c.models[3].walls[2],u=w.length/2;
  const dark=paint('#3a3733'),apron=paint('#ccc7b5');
  block(b,w,u-2.656,u+2.656,-.12,.175,0,1.694,apron);
  walkingSurface(c,w,u-2.656,u+2.656,0,1.694,.175);
  block(b,w,u-2.918,u+2.918,2.605,2.725,-.12,1.625,white);
  block(b,w,u-2.943,u+2.943,2.717,2.782,-.094,1.671,paint('#78896c'));
  plane(b,w,u-2.556,u+2.556,.127,4.008,.037,white);
  for(const dir of [-1,1]){
    const x=dir*2.47+u;
    block(b,w,x-.104,x+.104,.16,2.64,.013,1.383,white);
    const g=u+dir*.114*w.length;
    block(b,w,g-.566,g+.566,.164,2.431,.051,.093,dark);
  }
  ship(b,w,u,4.643,.126,1.305);
  const terracotta=paint('#925650');
  for(const [m,i]of [[1,2],[2,2]]){
    const q=c.models[m],front=q.walls[i],back=q.walls[m===1?4:6],d=m===1?28.15:29.7;
    const len=front.length,top=q.eave+.286;
    const crown=front.point(len/2,top+1.07,.256);
    for(const dir of [-1,1]){
      const x=dir<0?-.23:len+.24;
      b.quad(front.point(x,top,.256),crown,front.point(len/2,top+1.07,-d),front.point(x,top,-d),terracotta);
      beam(b,front.point(x,top,.265),crown,.111,.085,roof);
    }
    for(const edge of [front,back]){
      const l=edge.length;
      b.face(edge.point(0,top-.14,.03),edge.point(l,top-.14,.03),edge.point(l/2,top+1.064,.03),paint('#c5bba6'));
      plane(b,edge,l*.5-.278,l*.5+.278,top-.234,top+.314,.089,iron);
      for(let i=0;i<4;i++)plane(b,edge,l*.5-.287,l*.5+.287,top-.168+i*.124,top-.131+i*.124,.095,wood);
    }
  }
  // Eaves, narrow brick string course and air grilles.
  near(c,q=>{
    for(const i of [0,1,2,3]){
      for(const wall of c.models[i].walls)for(let t=.622;t<wall.length-.51;t+=2.6){
        plane(q,wall,t-.067,t+.067,5.908,6.027,.046,dark);
      }
    }
    faceLabel(q,w,u,1.41,.118,.67,.337,'10',green,white);
    for(const s of [-1,1]){
      const m=u+s*w.length*.114;
      plane(q,w,m-.118,m+.12,1.701,1.847,.118,white);
      for(let i=0;i<3;i++)plane(q,w,m-.073,m+.069,1.73+i*.037,1.742+i*.037,.123,iron);
      beam(q,w.point(m-.438,.99,.163),w.point(m-.438,1.193,.163),.041,.036,iron);
    }
    plane(q,w,u-.34,u+.34,6.388,7.036,.071,wood);
    for(let i=0;i<5;i++)plane(q,w,u-.301,u+.301,6.436+i*.115,6.467+i*.115,.086,iron);
    const p=c.models[1].walls[2];
    faceLabel(q,p,1.35,3.02,.08,1.21,.347,'ДЕТСКИЙ САД',yellow,dark);
    for(let i=1;i<13;i++)stripe(c,q,19.32,34.14+i*1.88,21.26,34.14+i*1.88,stone,.029,.108);
  });
  const border=paint('#c98676');
  flight(c,30.89,34.14,2.116,7,border);
  flight(c,58.44,61.18,1.91,5,border);
}
function goldfish(c){
  const b=c.fixed,w=c.models[0].walls[11],u=w.length/2;
  const ivory=paint('#e3d499'),pink=paint('#bb8d82'),metal=paint('#553a37'),bark=paint('#522e28');
  const p=(s,h,d)=>w.point(u+s,h,d);
  const deck=(a,v,l,h,x,t,col)=>block(b,w,u+a,u+v,l,h,x,t,col);
  const stem=1.015,front=1.864;
  deck(-3.017,3.036,-.175,stem,0,front,pink);
  deck(-3.074,3.087,3.686,3.82,-.09,2.047,wall);
  deck(-3.141,3.154,3.815,3.887,-.06,2.152,blue);
  plane(b,w,u-2.98,u+2.98,stem,3.699,.026,ivory);
  for(const s of [-2.937,2.936])deck(s-.098,s+.098,stem-.02,3.699,.023,front,white);
  for(const t of [-1,1]){
    const h=t>0?.12:-.121,x=h*w.length;
    deck(x-.681,x+.681,stem,3.166,.055,.115,bark);
  }
  const rail=(s,a,x,t,y,d)=>{
    for(const k of [.678,.944])beam(b,p(s,a+k,x),p(t,y+k,d),.04,.042,metal);
    const n=Math.max(1,Math.ceil(Math.hypot(x-d,t-s)/1.3));
    for(let j=0;j<=n;j++){
      const k=j/n,u=mix(s,t,k),h=mix(a,y,k),v=mix(x,d,k);
      beam(b,p(u,h-.033,v),p(u,h+.945,v),.044,.043,metal);
    }
  };
  const last=4.04,low=p(0,0,last);
  const toe=c.at(...xz(low))-low[1]+.094;
  c.collision.flight?.(w,u-2.898,u-.945,front,(last-front)/6,stem,(stem-toe)/7,7);
  walkingSurface(c,w,u-.945,u+3.036,0,front,stem);
  walkingSurface(c,w,u-3.017,u-2.898,0,front,stem);
  for(let i=0;i<6;i++)deck(-2.898,-.945,-.197,mix(stem,toe,(i+1)/7),
    mix(front,last,i/6),mix(front,last,(i+1)/6),stone);
  for(const s of [-2.882,-.993])rail(s,stem,front,s,toe,last);
  // Three parallel runs with two level turning platforms. Each run is tied
  // into the same top landing. The ground end follows the final road grade.
  const start=3.458,end=7.832,turnAt=9.187,stop=p(-.24,0,turnAt);
  const lo=c.at(...xz(stop))-stop[1]+.094;
  const y1=mix(lo,stem,1/3),y2=mix(lo,stem,2/3);
  const x0=-.896,x1=.374,x2=1.64,x3=2.957;
  deck(x0,x2,-.152,y1,front,start,pink);
  deck(x1,x3,-.172,y2,end,turnAt,pink);
  deck(x2,x3,-.161,stem,front,start,pink);
  deck(x0,x1,-.159,lo,end,turnAt,stone);
  walkingSurface(c,w,u+x0,u+x2,front,start,y1);
  walkingSurface(c,w,u+x2,u+x3,front,start,stem);
  walkingSurface(c,w,u+x1,u+x3,end,turnAt,y2);
  walkingSurface(c,w,u+x0,u+x1,end,turnAt,lo);
  for(const [s,t,a,h] of [[x0,x1,y1,lo],[x1,x2,y1,y2],[x2,x3,stem,y2]]){
    b.quad(p(s,a,start),p(t,a,start),p(t,h,end),p(s,h,end),stone);
    walkingSurface(c,w,u+s,u+t,start,end,a,h);
    for(const x of [s,t]){
      b.quad(p(x,a,start),p(x,-.131,start),p(x,-.131,end),p(x,h,end),pink);
      beam(b,p(x,a+.027,start),p(x,h+.027,end),.056,.071,pink);
    }
  }
  rail(x0,y1,front,x0,y1,start);rail(x0,y1,start,x0,lo,end);rail(x0,lo,end,x0,lo,turnAt);
  rail(x1,y1,start,x1,y2,end);rail(x1,y2,end,x1,y2,turnAt);
  rail(x2,stem,front,x2,stem,start);rail(x2,stem,start,x2,y2,end);
  rail(x3,stem,front,x3,stem,start);rail(x3,stem,start,x3,y2,end);rail(x3,y2,end,x3,y2,turnAt);
  rail(x1,y2,turnAt,x3,y2,turnAt);rail(x0,stem,front,x2,stem,front);
  rail(x0,y1,front+.093,x2,y1,front+.093);
  near(c,q=>{
    // Плакат профессий на жёлтой стене между дверями.
    const paper=paint('#c7dbd7'),navy=paint('#39557d');
    plane(q,w,u-1.027,u+1.027,1.196,3.092,.074,navy);
    plane(q,w,u-.993,u+.993,1.226,3.059,.083,paper);
    for(const [title,y]of [['ВСЕ РАБОТЫ ХОРОШИ,',2.808],['ВЫБИРАЙ НА ВКУС!',2.629]]){
      wallText(q,(s,t)=>p(-s,y+t,.099),title,.016,navy);
    }
    for(let j=0;j<4;j++){
      const x=j*.462-.69,tone=[cream,white,blue,red][j];
      const card=(a,v,low,top,d,color)=>plane(q,w,u+x+a,u+x+v,low,top,d,color);
      card(-.118,.118,1.642,2.087,.104,tone);
      for(const sign of [-1,1]){
        const p0=x+sign*.074;
        beam(q,p(p0,1.652,.114),p(x+sign*.118,1.339,.115),.066,.048,navy);
        beam(q,p(p0,2.04,.114),p(x+sign*.196,1.858+.099*j,.115),.047,.054,tone);
      }
      enamel(q,w,u+x,2.195,.116,.118,cream);
      card(-.148,.139,2.254,2.319,.125,tone);
      card(-.085,.088,2.319,2.391,.125,tone);
    }
    for(const s of [-1,1]){
      const m=u+s*.12*w.length;
      plane(q,w,m-.131,m+.132,2.57,2.771,.129,white);
      beam(q,w.point(m+.507,1.795,.151),w.point(m+.507,2.079,.151),.049,.045,steel);
      enamel(q,w,m+.411,2.887,.13,.1,red);
      enamel(q,w,m+.411,2.887,.139,.061,white);
    }
    for(const [x,z]of [[13.37,-4.58],[20.17,3.45]]){
      for(let i=0;i<5;i++){
        const [a,h,v]=c.p(x,z,.155+.155*i);
        shell(q,a,v,h,h+.106,.507-i*.084,.496-i*.081,toys[(i+2)%4],5);
      }
    }
  });
}

export function science(c){
  const [x,z,yaw]=c.site.science.frame;
  const axis=frame([x,z],yaw,0);
  const pos=(s,d,y=0)=>axis(s,d,y);
  const p=(s,d,h=0)=>{
    const [a,v]=xz(pos(s,d));
    return [a,c.at(a,v)+h,v];
  };
  const campus={...c,pos,p,yaw};
  for(const g of c.site.science.gates)gate(campus,g);
  playExtras(campus);
  const draw={'science-4':ladushki,'science-5':rainbow,'science-10':sail,'science-14':goldfish};
  draw[c.site.id](campus);
}

