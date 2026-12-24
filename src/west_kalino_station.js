// White railway building and the service structures within the Kalino triangle.
// The tracks and passenger platforms are drawn by the railway layer.
import {block,plane,wallFrame} from './architecture.js';
import {shell,disc,beam} from './plant.js';
import {col,faceAt,label,skin,window,foundation} from './ne_pol_houses.js';
import {base,cover,drain,entry,grid,roundel,trim,white,steel,zinc,glass,xz} from './west_kalino_forms.js';

const blue=col('#3e5367');
function arch(c,f,u,y,r,rise,paint,d){
  const at=i=>f.point(u-r*Math.cos(Math.PI*i/12),y+rise*Math.sin(Math.PI*i/12),d);
  for(let i=0;i<12;i++){
    c.detail.face(f.point(u,y,d),at(i),at(i+1),paint);
    beam(c.fine,at(i),at(i+1),.115,.11,white);
  }
}
export function station(c,b,Y){
  // The hipped block is stepped out on its rear half. The front gable and
  // door are well off-centre, opposite the approach from the north platform.
  const p=b.p,h=b.height,wall=col('#edece7'),roof=col('#93444a'),plinth='#48566a';
  const faces=base(c,p,Y,h,wall,c.plaster,.63,plinth),f=faces[0],{rect}=grid(f);
  cover(c,rect(0,0,f.length,faces[1].length),Y+h,3.48,roof);
  const rear=faces[5];
  c.b.quad(rear.point(-.25,h+.03,.27),rear.point(rear.length+.25,h+.03,.27),
    rear.point(rear.length+.25,h+1.39,-3.54),rear.point(-.25,h+1.39,-3.54),roof);
  for(const a of [0,rear.length])c.b.face(rear.point(a,h,.2),rear.point(a,h,-3.5),rear.point(a,h+1.36,-3.5),wall);
  const windows=[
    [2.26,4.91,13.05,15.72,20.64,23.28,28.34,31.02],
    [2.4,5.92,9.42],[1.95,4.52,9.76,12.32],[],[],
    [2.45,5.12,9.18,11.84,15.95,18.38],[2.28,5.95,9.56]
  ];
  for(let i=0;i<faces.length;i++){
    const side=faces[i],w=side.length;
    if(w<2)continue;
    trim(c,side,h);
    for(const u of [0,w-.59]){
      block(c.detail,side,u,u+.59,.63,h-.16,-.02,.092,wall);
      for(const y of [3.95,h-.37])block(c.detail,side,u-.05,u+.64,y,y+.135,.065,.153,white);
    }
    plane(c.detail,side,0,w,4.35,4.42,.05,white);
    for(const x of windows[i])for(let j=0;j<2;j++){
      if(i===5&&x===9.18&&!j)continue;
      window(c,side,x,1.02+3.56*j,1.13,1.63,i*31+j*7+Math.round(x*5),{trim:white});
    }
  }
  for(const [i,u]of [[0,3.64],[0,14.33],[0,27.11],[1,1.05],[2,13.52],[5,1.18],[6,9.9]])
    drain(c,faces[i],u,h,.197,col('#666467'));
  entry(c,rear,9.18,1.43,2.23,.43,1.89,{paint:blue,shade:steel});
  const u=8.55,r=2.67,d=.46;
  block(c.b,f,u-r,u+r,-.16,h,-.1,d,wall);
  plane(c.detail,f,u-r,u+r,-.09,.63,d+.017,col(plinth));
  const front=wallFrame(xz(f.point(0,0,d)),xz(f.point(f.length,0,d)),Y);
  for(const a of [u-1.01,u+1.01]){
    window(c,front,a,4.58,1.16,1.65,Math.round(a*14),{trim:white,civic:true});
    arch(c,front,a,6.61,.94,.58,col('#dddeda'),.047);
    block(c.detail,front,a-.95,a+.95,6.55,6.68,.013,.163,white);
  }
  for(const a of [u-r+.23,u+r-.23]){
    block(c.detail,front,a-.18,a+.18,.63,h+.13,.012,.123,white);
    block(c.fine,front,a-.24,a+.24,6.37,6.59,.057,.18,white);
  }
  block(c.detail,front,u-r,u+r,4.3,4.45,.02,.17,white);
  block(c.detail,front,u-r+.28,u+r-.28,3.29,3.48,.008,.16,white);
  entry(c,front,u,1.43,2.22,.46,1.93,{paint:blue,lower:'#405263',glazed:false});
  for(const a of [u-1.14,u+1.14]){
    block(c.detail,front,a-.14,a+.14,.46,3.26,0,.165,white);
    block(c.fine,front,a-.23,a+.23,2.89,3.19,0,.212,white);
  }
  const sp=(i,v)=>front.point(u-Math.cos(i*Math.PI/10)*1.06,2.93+.31*Math.sin(i*Math.PI/10),v);
  for(let i=0;i<10;i++){
    c.detail.quad(sp(i,0),sp(i+1,0),sp(i+1,1.34),sp(i,1.34),blue);
    beam(c.fine,sp(i,1.34),sp(i+1,1.34),.073,.08,zinc);
  }
  for(const a of [u-.97,u+.97])beam(c.detail,front.point(a,2.34,.19),front.point(a,2.97,1.29),.049,.047,steel);
  // Stepped white parapet above the dormer, with a single attic slit.
  const cap=h+3.63,face=front.point;
  c.b.face(face(u-r,h-.07),face(u+r,h-.07),face(u,cap+.09),wall);
  for(const sign of [-1,1]){
    const start=face(u+sign*r,h,.01),top=face(u,cap,.01);
    beam(c.detail,start,top,.22,.18,white);
    c.b.quad(start,top,face(u,cap-.04,-6.45),face(u+r*sign,h-.02,-6.45),roof);
    for(let k=0;k<3;k++){
      const level=h+.29*k,a=u+sign*(r-.19*k);
      block(c.detail,front,a-.26,a+.26,level-.19,level+.14,-.04,.149,white);
    }
  }
  roundel(c.detail,front,u,cap-.2,.12,.47,wall);
  plane(c.detail,front,u-.19,u+.19,h+.91,h+1.56,.055,steel);
  block(c.detail,front,u-.32,u+.32,h+.82,h+.93,.006,.151,white);
  for(const y of [h+1.06,h+1.22,h+1.38])plane(c.fine,front,u-.18,u+.18,y,y+.049,.07,zinc);
  label(c,f,5.12,3.5,.08,'КАЛИНО',1.47,.69,'#2c4b72');
}

function shutter(c,f,u,width,y,h,color,open=false){
  const l=u-width/2,r=u+width/2;
  plane(c.b,f,l-.16,r+.16,y,y+h+.15,.043,col('#302f2f'));
  if(!open){
    plane(c.detail,f,l,r,y,y+h,.08,col(color));
    for(let k=y+.27;k<y+h-.1;k+=.33)plane(c.fine,f,l,r,k,k+.028,.104,steel);
    for(const x of [u-.59,u+.59])plane(c.fine,f,x-.38,x+.38,y+h*.66,y+h*.66+.43,.115,glass);
    block(c.detail,f,u-.035,u+.035,y,y+h,.09,.13,steel);
  }
  for(const x of [l-.125,r+.125]){
    block(c.detail,f,x-.11,x+.11,y-.25,y+h+.19,.057,.22,zinc);
    for(let m=0;m<3;m++)plane(c.detail,f,x-.106,x+.106,y+.6*m,y+.6*m+.29,.23,col('#a84233'));
  }
  block(c.detail,f,l-.29,r+.29,y+h,y+h+.26,.035,.24,steel);
}
export function railwayShed(c,b,Y){
  const small=b.id==='293888431',p=b.p,h=5.7,gate=small?3:5;
  // Intersections of 293888379 and the pair 293888408 / 293888300 with
  // the actual gable. Recess the doors so the rail heads enter the shed.
  const lo=small?2.46:7.52,hi=small?7.39:16.73;
  const {bottom}=foundation(c.at,p,Y);
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,Y),w=f.length;
    const wall=(a,d)=>{
      plane(c.b,f,a,d,bottom,.56,0,col('#686765'));
      skin(c.brick,f,a,d,.56,h,0,b.wall);
    };
    trim(c,f,h,steel);
    if(i===gate){
      wall(0,lo);wall(hi,w);skin(c.brick,f,lo,hi,5.09,h,0,b.wall);
      const rear=wallFrame(xz(f.point(0,0,-4.03)),xz(f.point(w,0,-4.03)),Y);
      for(const x of [lo,hi])c.b.quad(f.point(x,bottom),f.point(x,5.2),
        rear.point(x,5.2),rear.point(x,bottom),col('#57514c'));
      plane(c.b,rear,lo,hi,bottom,5.21,0,col('#282929'));
      shutter(c,rear,(lo+hi)/2,hi-lo-.13,.39,4.61,'#505954');
      for(const x of [lo-.15,hi+.15]){
        block(c.detail,f,x-.14,x+.14,.05,5.19,-.13,.26,steel);
        for(let m=0;m<4;m++)plane(c.detail,f,x-.14,x+.14,.45*m+.12,.45*m+.32,.274,col('#ebc773'));
      }
      block(c.detail,f,lo-.35,hi+.35,5.08,5.36,.016,.35,steel);
      entry(c,f,hi+2.22,1.16,2.1,.29,1.33,{shade:steel,glazed:false});
    }else{
      wall(0,w);
      const n=Math.floor(w/4.4);
      for(let j=0;j<n;j++){
        const u=(j+.5)*w/n;
        window(c,f,u,2.03,2.32,2.12,11*i+j,{sashes:3,trim:zinc});
        if(j>0)block(c.detail,f,u-w/n/2-.18,u-w/n/2+.18,.51,h-.21,.02,.18,col('#aba293'));
      }
    }
  }
  if(small)cover(c,p,Y+h,2.24,b.roof,'gable',col(b.wall));
  else{
    const {rect}=grid(faceAt(p,0,Y));
    cover(c,rect(0,0,22.98,33.13),Y+h,1.69,b.roof,'hip',col(b.wall));
    cover(c,rect(11.81,31.65,11.16,8.91),Y+h-.12,1.08,b.roof,'hip',col(b.wall));
  }
}
export function waterTower(c,b,Y,x,z){
  const red=col(b.wall),tank=col('#736456'),cap=col('#535658');
  const ring=(a,d,r,t,paint,n=18)=>shell(c.b,x,z,Y+a,Y+d,r,t,paint,n);
  ring(-.58,.61,3.62,3.57,steel);
  ring(.61,8.79,3.47,3.28,red);
  for(const v of [.73,4.72,8.38,8.68])ring(v,v+.15,3.57-v*.018,3.57-v*.018,col('#a8795e'));
  ring(8.79,9.55,3.29,3.94,tank);
  ring(9.55,13.94,3.92,3.92,tank);
  for(const y of [9.54,10.84,12.92,13.73])ring(y,y+.115,4.01,4.01,cap);
  ring(13.95,16.08,4.26,.65,cap);ring(16.08,16.61,.58,.58,steel);
  ring(16.61,17.02,.79,0,cap);
  for(let k=0;k<18;k++){
    const t=(k+.5)*2*Math.PI/18,a=Math.cos(t),d=Math.sin(t);
    const f=wallFrame([x-3.39*d,z+3.39*a],[x-3.39*d-a,z+3.39*a-d],Y);
    if(k===3)entry(c,f,0,1.09,2.15,.32,1.36,{paint:'#6a5345',glazed:false});
    if(k%3===0){
      for(const y of [2.95,6.36]){
        plane(c.detail,f,-.32,.32,y,y+1.36,.075,steel);
        for(const h of [.44,.92])plane(c.fine,f,-.31,.31,y+h,y+h+.051,.095,zinc);
      }
      window(c,f,0,11.27,.54,.88,k+32,{depth:.49,trim:zinc,sashes:1});
    }
    beam(c.detail,f.point(.64,9.56,.44),f.point(.64,13.94,.44),.053,.06,steel);
  }
}
export function firehouse(c,b,Y){
  const h=b.height,p=b.p,faces=base(c,p,Y,h,b.wall,c.brick),f=faces[2];
  cover(c,p,Y+h,1.21,b.roof);
  for(const u of [4.01,9.49])shutter(c,f,u,4.31,.09,3.92,'#9d493f');
  entry(c,f,14.83,1.2,2.13,.37,1.81,{shade:steel,paint:'#994139'});
  label(c,f,14.83,3.45,.05,'ПОЖАРНАЯ ЧАСТЬ',4.26,.55,'#a23325');
  for(const i of [0,1,3]){
    const a=faces[i],n=i===0?5:3;
    for(let j=0;j<n;j++)window(c,a,a.length*(j+.5)/n,1.71,1.74,1.54,j+30*i,{trim:white});
  }
}


// Service building inside the fork toward Lysva, photographed from the west.
// https://railwayz.info/photolines/photo/129833 — May 2021
export function utility(c,b,Y){
  const p=b.p,h=b.height,F=base(c,p,Y,h,b.wall,c.plaster,.17,'#827969');
  const f=F[3],w=f.length,t=F[0].length,a=f.point;
  const edge=col(b.roof),door=col('#a5acaa'),frame=col('#6e787a');
  for(const s of F)trim(c,s,h,edge,.125);
  c.b.quad(a(-.235,h,.22),a(w+.235,h,.22),a(w+.235,h,-t-.22),a(-.235,h,-t-.22),edge);
  for(const site of [.066,.216,.365,.521,.691,.923]){
    const u=site*w,r=.758;
    plane(c.detail,f,u-r-.048,u+r+.048,.091,2.423,.045,frame);
    for(const hand of [-1,1]){
      const mid=u+hand*r/2;
      block(c.detail,f,mid-r/2+.018,mid+r/2-.018,.122,2.377,.047,.083,door);
      block(c.fine,f,u+hand*.062-.042,u+hand*.062+.042,1.281,1.338,.086,.144,steel);
      for(const y of [.53,1.937]){
        const v=u+hand*(r-.042);
        block(c.fine,f,v-.031,v+.031,y-.072,y+.072,.077,.128,frame);
      }
    }
  }
  const end=F[0];
  plane(c.detail,end,.59,1.04,1.372,1.98,.031,steel);
  for(const j of [1,2,3,4])plane(c.fine,end,.632,.998,1.368+j*.127,1.405+j*.127,.044,frame);
  // Narrow landing between the doors and the track. The rail layer owns the ballast.
  for(let j=0;j<8;j++){
    const u=w*j/8;
    block(c.detail,f,u+.01,u+w/8-.01,-.244,.107,.019,1.018,col('#a9a395'));
  }
}
