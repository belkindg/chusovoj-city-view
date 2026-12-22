// Buildings documented in the regional accessibility archive and in the
// January 2026 photographs of the apartments for the new cement works.
import {plane,block,hippedRoof} from './architecture.js';
import {beam,shell,dome,disc} from './plant.js';
import {faceTile,condenser} from './newtown_faces.js';
import {col,skin,label,faceAt,window,foundation,steps} from './ne_pol_houses.js';
import {circle,tank,outline} from './ne_pol_ground.js';

const graphite=col('#373d3f'),steel=col('#858a84'),aluminium=col('#c8c8bd');
const white=col('#eeeade'),limestone=col('#e1dccc'),rust=col('#945a47');
const clay=col('#c47754'),roof=col('#736454'),stone=col('#86817b');

function pitchedCanopy(c,f,u,h,rise,span,run,paint){
  const b=c.detail;
  for(const s of [-1,1]){
    const inner=f.point(u,h+rise),outer=f.point(u,h+rise,run);
    b.quad(inner,outer,f.point(u+span*s,h,run),f.point(u+span*s,h),paint);
    beam(b,outer,f.point(u+span*s,h,run),.08,.11,graphite);
    beam(b,f.point(u+span*s,h),f.point(u+span*s,h,run),.076,.1,graphite);
  }
  b.face(f.point(u-span,h,run),f.point(u+span,h,run),f.point(u,h+rise,run),paint);
  beam(b,f.point(u-span,h,run),f.point(u+span,h,run),.078,.08,steel);
}
function pairOfDoors(c,f,u,base,width,height,trim,door,glazed=false){
  const b=c.detail,l=u-width/2,r=u+width/2;
  block(b,f,l-.13,r+.13,base-.04,base+height+.15,-.02,.087,trim);
  for(const a of [l,u]){
    plane(b,f,a+.015,a+width*.5-.015,base,base+height,.099,door);
    if(glazed)plane(b,f,a+.063,a+width*.5-.061,base+.19,base+height-.075,.116,col('#5e7580'));
  }
  plane(b,f,u-.024,u+.024,base,base+height,.132,trim);
  for(const x of [u-.14,u+.14]){
    block(b,f,x-.023,x+.023,base+.76,base+1.19,.16,.212,steel);
    for(const y of [.8,1.16])block(b,f,x-.019,x+.019,base+y-.021,base+y+.021,.11,.19,steel);
  }
}

function rosette(batch,f,u,y,r){
  for(const [size,d,c] of [[r+.022,.031,steel],[r,.042,white],[r-.068,.052,limestone]]){
    const p=j=>f.point(u+Math.cos(j*Math.PI/10)*size,y+Math.sin(j*Math.PI/10)*size,d);
    for(let i=0;i<20;i++)batch.face(p(i),p(i+1),f.point(u,y,d),c);
  }
}

export function school(c,Y,p,historic=false){
  const b=c.b,m=c.detail,e=8.54;
  const {bottom}=foundation(c.at,p,Y);
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,Y),w=f.length;
    const main=i===8,flank=i===6||i===10,t=main||w<2.3?e:7.92;
    plane(b,f,0,w,bottom,.37,0,col('#575a57'));
    skin(c.plaster,f,0,w,.37,t,0,limestone);
    block(m,f,-.01,w+.01,.31,.42,0,.073,white);
    for(const [base,top,d] of [[t-.43,t-.28,.087],[t-.23,t-.145,.153],[t-.14,t-.02,.28]])
      block(b,f,-d*.45,w+d*.45,base,top,0,d,white);
    if(w<3)continue;
    const n=main?5:flank?2:w>18?5:w>12?4:2;
    const side=main?1.66:flank?2.67:2;
    for(let j=0;j<n;j++){
      const u=side+(w-2*side)*j/(n-1);
      for(let k=0;k<2;k++){
        if(!k&&main&&j===2)continue;
        window(c,f,u,(main?1.19:1.26)+k*3.59,main?1.35:1.24,main?2.16:1.92,400+i*9+j+71*k,
          {trim:historic?col('#67503d'):white,kind:'hall',civic:true});
        if(historic){
          const y=(main?1.19:1.26)+k*3.59,w=(main?1.35:1.24)*.5,h=(main?2.16:1.92);
          for(const t of [.32,.51,.86])plane(c.fine,f,u-w,u+w,y+t*h,y+t*h+.032,.094,col('#543c2c'));
          for(const a of [u-w+.10,u+w-.10])plane(c.fine,f,a-.019,a+.019,y,y+h,.095,col('#543c2c'));
        }
      }
      if(main&&j!==2)rosette(c.fine,f,u,4.02,.46);
    }
    if(main||flank){
      const count=main?6:2;
      for(let j=0;j<count;j++){
        const u=main?j*(w-1.18)/5+.59:j===0 ? .51:w-.51;
        const hw=main ? .5:.45;
        block(m,f,u-hw,u+hw,.44,t-.39,-.01,.115,white);
        for(let h=.55;h<t-.74;h+=.433){
          block(c.fine,f,u-hw-.015,u+hw+.015,h,h+.361,.107,.178,limestone);
          plane(c.fine,f,u-hw,u+hw,h-.021,h+.005,.152,stone);
        }
      }
    }else if(w>12)for(const u of [.31,w-.31])block(m,f,u-.19,u+.19,.43,t-.39,.005,.086,white);
    if(flank)for(const u of [i===6 ? .36:w-.36]){
      block(m,f,u-.061,u+.061,.3,t-.12,.22,.34,steel);
      beam(m,f.point(u,.32,.285),f.point(u,.135,.56),.115,.115,steel);
    }
  }
  const f=faceAt(p,8,Y),u=f.length/2,peak=e+2.9;
  const top=f.point(u,peak,.04);
  b.face(f.point(0,e-.04,.04),f.point(f.length,e-.04,.04),top,limestone);
  for(const q of [-1,1]){
    beam(m,f.point(u+q*(u+.22),e-.08,.215),f.point(u,peak+.04,.215),.24,.18,white);
    beam(m,f.point(u+q*(u-.28),e-.25,.128),f.point(u,peak-.26,.128),.105,.08,stone);
  }
  block(m,f,-.25,f.length+.25,e-.045,e+.039,.08,.39,white);
  const roofColor=col('#848987');
  hippedRoof(b,c.polygon,[p[0],p[1],outline([423.44,117.05])[0],p[11]],Y+7.92,2.18,roofColor,'hip',limestone);
  hippedRoof(b,c.polygon,[p[4],p[5],p[6],outline([438.4,117.27])[0]],Y+7.92,2.18,roofColor,'hip',limestone);
  hippedRoof(b,c.polygon,[outline([422.35,105.43])[0],outline([439.7,105.68])[0],p[8],p[9]],
    Y+e,2.9,roofColor,'gable',limestone,[f.nx,f.nz,'across']);
  c.polygon(b,[p],Y+7.89,roofColor);
  for(const q of [-1,1]){
    block(m,f,u+q*1.15-.11,u+q*1.15+.11,.4,3.38,0,.265,white);
    block(m,f,u+q*1.15-.145,u+q*1.15+.145,.32,.55,0,.32,limestone);
  }
  steps(c,f,u,.39,2.25,2.41,{landing:1.54,deck:'#786e65',edge:'#c5baaa'});
  pairOfDoors(c,f,u,.39,1.76,2.39,stone,graphite);
  plane(m,f,u-.84,u+.84,2.51,2.72,.14,col('#635a4c'));
  if(historic){
    // Curved sheet on a pair of steel brackets, as on the older school view.
    const arch=(i,d)=>f.point(u+Math.sin(i*.1*Math.PI)*1.48,3.23+Math.cos(i*.1*Math.PI)*.87,d);
    for(let i=-5;i<5;i++){
      m.quad(arch(i,0),arch(i+1,0),arch(i+1,1.73),arch(i,1.73),graphite);
      beam(m,arch(i,1.73),arch(i+1,1.73),.067,.079,steel);
      if(!(i%2))beam(c.fine,f.point(u,3.23,1.71),arch(i,1.71),.036,.036,steel);
    }
    beam(m,arch(-5,1.72),arch(5,1.72),.069,.079,steel);
    for(const a of [-1,1])beam(m,f.point(u+1.09*a,2.91),arch(a*5,1.71),.058,.05,graphite);
  }else pitchedCanopy(c,f,u,3.23,.57,1.57,1.62,col('#61544c'));
  for(const v of [u-1.04,u+1.04])block(m,f,v-.049,v+.049,.36,3.27,1.27,1.36,steel);
  label(c,f,u,3.067,.104,'ШКОЛА',1.62,.395,'#803c33','#f2dfaa');
  label(c,faceAt(p,10,Y),1.39,3.53,.093,'КИРОВА 9',1.56,.39);
  for(const v of [u-3.16,u+3.16]){
    const [x,,z]=f.point(v,0,1.65),h=c.at(x,z);
    shell(m,x,z,h-.1,h+.18,.28,.24,stone,10);
    shell(m,x,z,h+.13,h+.47,.16,.455,aluminium,14);
    dome(m,x,z,h+.47,.455,.45,aluminium,14);
  }
  c.collision.insert([p]);
}

export function postOffice(c,Y,p,current=c){
  const b=c.b,m=c.detail,k=c.fine,{bottom}=foundation(c.at,p,Y);
  const t=7.89,cover=col('#734e42'),ochre=col('#ac6752');
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length;
    skin(c.brick,f,0,L,.46,t,0,clay);
    skin(c.plaster,f,0,L,bottom,.46,0,white);
    block(b,f,-.08,L+.08,t-.15,t+.06,-.03,.19,cover);
    for(let h=t-.54;h<t-.15;h+=.165)block(m,f,-.032,L+.032,h,h+.104,0,.067,ochre);
    const n=i%2===0?5:2;
    for(let j=0;j<n;j++){
      const u=i%2?L*(.26+j*.48):L*(.155+j*.1725),wide=(j===0||j===n-1)&&n===5;
      const w=wide?2.53:1.28;
      for(let q=0;q<2;q++){
        if(i===2&&j===2&&!q)continue;
        window(c,f,u,1.12+3.45*q,w,1.95,350+j+q*18+i*42,{trim:white,sashes:wide?3:2,civic:true,kind:wide?'room':'hall'});
      }
    }
    if(i===2)for(const a of [5.68,L-5.68]){
      for(const y of [1.1,4.57])for(let j=0;j<=5;j++)
        block(k,f,a-.67,a+.67,y+.38*j,y+.38*j+.134,.01,.114,ochre);
    }
    if(i!==2)for(const a of [.29,L-.29])block(m,f,a-.052,a+.052,.18,t-.1,.096,.2,steel);
  }
  hippedRoof(b,c.polygon,p,Y+t,2.49,cover,'hip',ochre,null,{edgeFaces:true});
  const f=faceAt(p,2,Y),u=f.length/2;
  block(m,f,u-.76,u+.76,t+.58,t+1.81,-5,-1.69,col('#544641'));
  plane(m,f,u-.6,u+.6,t+.73,t+1.67,-1.655,graphite);
  for(let j=0;j<7;j++)plane(k,f,u-.52,u+.52,t+.8+.112*j,t+.848+.112*j,-1.64,steel);
  for(const q of [-1,1]){
    m.quad(f.point(u,t+2.45,-1.41),f.point(u+q*1.01,t+1.79,-1.41),
      f.point(u+q*1.01,t+1.79,-5.5),f.point(u,t+2.45,-5.5),cover);
    beam(m,f.point(u,t+2.45,-1.39),f.point(u+q*1.01,t+1.79,-1.39),.064,.073,aluminium);
  }
  pairOfDoors(c,f,u,.158,1.71,2.34,white,steel);
  steps(c,f,u,.158,2.03,1.2,{landing:.95});
  // The low, sloping canopy and steel tube posts are visible on both archive views.
  const a=1.68,d=2.53;
  m.quad(f.point(u-a,3.17),f.point(u+a,3.17),f.point(u+a,2.61,d),f.point(u-a,2.61,d),roof);
  for(const q of [-1,1]){
    const x=u+1.36*q;
    beam(m,f.point(x,-.14,2.17),f.point(x,2.68,2.17),.108,.108,steel);
    beam(m,f.point(x,2.66),f.point(x,2.66,2.24),.102,.094,steel);
  }
  for(let v=u-a;v<=u+a;v+=.17)beam(k,f.point(v,3.175),f.point(v,2.625,d),.021,.024,zincGrey);
  label(current,f,f.length*.836,3.75,.062,'ПОЧТА РОССИИ',2.99,.47,'#2f588c');
  label(c,f,u+1.47,2.04,.081,'БИБЛИОТЕКА',1.01,.29,'#375f4d');
  label(current,f,u-1.44,1.74,.063,'ДОСУГ',.87,.26,'#76493c');
  block(k,f,u+1.08,u+1.74,1.01,1.61,.05,.353,col('#194f91'));
  plane(k,f,u+1.14,u+1.68,1.49,1.55,.362,graphite);
  label(current,f,u+1.41,1.29,.357,'618231',.5,.153,'#235898');
  label(c,faceAt(p,3,Y),5.67,2.63,.073,'ПАРКОВАЯ 23',1.84,.4);
  c.collision.insert([p]);
}
const zincGrey=col('#777d7c');

export function waterTower(c){
  const [x,z]=tank,Y=c.at(x,z),b=c.b,m=c.detail;
  const ring=circle(x,z,2.55,28),head=circle(x,z,3.97,28);
  for(let i=0;i<28;i++){
    const f=faceAt(ring,i,Y),g=faceAt(head,i,Y);
    skin(c.brick,f,0,f.length,.39,16.8,0,clay,2.25,2.08);
    skin(c.brick,g,0,g.length,17.38,21.83,0,clay,2.42,2.08);
    if(i%7===1)for(const h of [4.6,9.2,13.5]){
      plane(m,f,.084,f.length-.084,h,h+1.21,.021,graphite);
      plane(m,f,.133,f.length-.133,h+.095,h+1.15,.043,steel);
    }
    if(i%4===1){
      const u=f.length*.5;
      beam(m,f.point(u,15.41,.04),f.point(u,17.08,1.35),.105,.12,graphite);
      plane(m,g,.04,g.length-.04,18.79,20.02,.034,graphite);
      plane(m,g,.11,g.length-.11,18.89,19.94,.047,col('#78929e'));
      for(const h of [18.75,19.98])block(m,g,.015,g.length-.015,h,h+.083,.012,.155,ochreBrick);
    }
  }
  for(const [h,H,r,R,c0] of [[-.62,.45,2.71,2.71,stone],[.45,.61,2.7,2.55,white],
    [16.28,16.91,2.55,3.59,rust],[16.91,17.16,3.59,3.97,stone],[17.16,17.41,4.09,4.09,limestone],
    [21.59,21.86,4.02,4.02,ochreBrick],[21.86,21.99,4.16,4.16,limestone],
    [21.99,22.11,4.23,4.23,graphite],[22.11,23.05,4.23,.48,zincGrey],[23.05,23.41,.46,.46,graphite]]){
    shell(b,x,z,Y+h,Y+H,r,R,c0,28);
  }
  disc(b,x,z,Y+23.41,.46,graphite,18);
  for(const q of [-.33,.33])beam(m,[x-4.22,Y+.2,z+q],[x-4.22,Y+22.25,z+q],.056,.052,graphite);
  for(let h=.44;h<22.15;h+=.36)beam(m,[x-4.22,Y+h,z-.35],[x-4.22,Y+h,z+.35],.042,.045,graphite);
  for(let h=1.1;h<16.5;h+=3.5)for(const q of [-.33,.33])
    beam(m,[x-4.22,Y+h,z+q],[x-2.48,Y+h+.36,z+q],.055,.061,graphite);
  const f=faceAt(ring,20,Y);
  block(m,f,-.34,f.length+.34,.04,2.56,-.18,.052,col('#8f5743'));
  plane(m,f,-.21,f.length+.21,.04,2.4,.069,col('#4d5554'));
  c.collision.insert([ring]);
}
const ochreBrick=col('#af624b');


// Parkovaya 22. The white ventilated facade wraps around the polygonal
// south-east stair drum. Dark transoms alternate with full-height panes.
const tile=col('#ebece7'),trim=col('#c7c9c4'),sash=col('#303842'),roofGrey=col('#a0a6a3');
const skyGlass=['#7a919f','#8a9da7','#758993','#667983','#536a76','#6c8797','#718a9e','#768c9d',
  '#b9b79a','#748899','#61788c','#8496a1'].map(col);

function glassRun(c,f,l,r,y,h,seed,depth=.047){
  const b=c.detail,span=r-l,n=Math.max(1,Math.round(span/1.16));
  if(span<.25)return;
  plane(c.b,f,l,r,y,y+h,depth,sash);
  for(let j=0;j<n;j++){
    const a=l+span*j/n+.047,s=l+span*(j+1)/n-.047,key=(j*7+seed)%skyGlass.length;
    const pane=skyGlass[key];
    plane(b,f,a,s,y+.075,y+h-.07,depth+.022,pane);
    if((j+seed)%3!==1){
      plane(b,f,a,s,y+h*.64,y+h*.68,depth+.036,sash);
      if((j+seed)%7===0)plane(b,f,a,s,y+h*.36,y+h*.39,depth+.035,sash);
    }
    if((seed+2*j)%5===0)
      plane(c.fine,f,a+.025,a+.063,y+.105,y+h-.11,depth+.032,col('#b0c1c6'));
  }
}
function siding(c,f,y,t,w){
  const b=c.fine,n=Math.max(1,Math.round(w/.61));
  for(let j=1;j<n;j++){
    const a=w*j/n;
    plane(b,f,a-.008,a+.008,y,t,.019,trim);
  }
}
function workersDoor(c,f,u,cap=3.6){
  const width=2.48,h=3.34;
  pairOfDoors(c,f,u,1.02,1.84,2.21,graphite,sash,true);
  steps(c,f,u,1.02,width,cap,{landing:1.43,tread:.302,rails:'#9a9f9e',deck:'#b7bab5',edge:'#d0cfc4'});
  block(c.detail,f,u-1.33,u+1.33,h,h+.09,0,1.54,sash);
  for(const a of [u-1.24,u+1.24])block(c.detail,f,a-.033,a+.033,1.01,h,1.32,1.386,sash);
  block(c.fine,f,u+1.14,u+1.31,1.98,2.29,.099,.147,graphite);
  plane(c.fine,f,u+1.16,u+1.27,2.19,2.24,.16,col('#8dbd8e'));
}
const doors={11:5,23:1.8,43:14.6,46:20.4,47:16.2};

export function workers(c,Y,p){
  const b=c.b,m=c.detail,{bottom}=foundation(c.at,p,Y);
  const e=14.44;
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,Y),L=f.length,rotunda=i>=16&&i<=28;
    const trimDepth=rotunda ? .112:.161;
    skin(c.plaster,f,0,L,bottom,.61,0,'#c6c9c5');
    plane(b,f,0,L,.61,e,0,tile);
    for(const h of [.57,3.55,6.81,10.02,13.14]){
      const to=h>13?e:h+(h<3 ? .59:1.56);
      siding(c,f,h,to,L);
      plane(b,f,0,L,h,h+.032,.023,trim);
    }
    block(b,f,-.012,L+.012,e-.135,e+.03,-.14,trimDepth,trim);
    plane(m,f,0,L,e-.19,e-.125,.042,graphite);
    if(i!==22&&i!==24){
      const sill=rotunda ? .085:.15;
      for(let k=0;k<4;k++){
        const lo=k===0?1.174:5.03+3.19*(k-1),h=k===0?2.23:1.67;
        let l=0,r=L;
        if([0,4,5,31,35,36,48].includes(i)){
          if([0,36,4,48].includes(i))l=Math.min(3.5,L*.2);
          if([5,31,35,48].includes(i))r-=Math.min(3.5,L*.2);
        }
        if(!k&&i===48)l=7.6;
        if([1,2,3,11,23,38,46].includes(i)){
          const a=i===46?20.38:L*.5,w=i===46?3.27:Math.min(3.12,L*.48);
          glassRun(c,f,0,a-w,lo,h,i*9+k);
          glassRun(c,f,a+w,L,lo,h,i*9+5+k);
          if(k>0||!(i in doors))glassRun(c,f,a-w,a+w,lo-.54,h+1.16,i*7+k*4);
        }else if(!k&&i in doors){
          glassRun(c,f,l,doors[i]-1.76,lo,h,i);
          glassRun(c,f,doors[i]+1.76,r,lo,h,i+3);
        }else glassRun(c,f,l,r,lo,h,i*17+k*21);
        block(m,f,0,L,lo-.092,lo-.038,.012,sill,trim);
      }
    }
    if(i in doors){
      const u=doors[i];
      // Ground floor vestibule stands in a solid strip between loggias.
      plane(b,f,u-1.465,u+1.465,.63,3.43,.024,tile);
      workersDoor(c,f,u,i===23?3.27:3.45);
      if(i===23)label(c,f,u,3.92,.143,'ПАРКОВАЯ 22',2.22,.43,'#36434a');
    }
    if(i===43||i===47)for(const a of [2.9,7.13,L-3.49]){
      block(c.fine,f,a-.58,a+.58,.63,1.3,.04,.45,white);
      faceTile(c.glass,f,a-.553,a+.553,.664,1.273,.462,condenser);
    }
    if(i===48) {
      block(m,f,1.32,6.95,-.06,3.53,0,.117,trim);
      plane(m,f,1.51,6.76,-.01,3.24,.142,col('#68757d'));
      for(let z=.24;z<3.24;z+=.235)plane(c.fine,f,1.52,6.75,z,z+.029,.153,graphite);
      label(c,f,7.23,2.52,.075,'Р',.54,.61,'#265690');
      block(m,f,1.06,7.28,3.33,3.48,0,1.25,sash);
    }
    if(i===9||i===36||i===31) {
      // Upper floors project over a shallow recessed window strip.
      const a=L-.15;
      block(m,f,.12,a,3.37,4.02,-.06,.64,tile);
      plane(m,f,.12,a,3.97,4.023,.654,trim);
    }
  }
  c.polygon(b,[p],Y+e-.16,roofGrey);
  for(const i of [0,4,9,13,31,35,43,46,47]){
    const f=faceAt(p,i,Y);
    if(f.length<11)continue;
    for(let j=3.17;j<f.length-1.65;j+=5.27){
      const h=(j+i)%3>1.4?1.16:.74;
      block(m,f,j-.45,j+.45,e-.26,e+h,-5.4,-4.43,col('#d5d4c9'));
      block(m,f,j-.55,j+.55,e+h-.074,e+h+.046,-5.47,-4.37,steel);
      plane(m,f,j-.36,j+.36,e+h-.46,e+h-.19,-4.401,graphite);
    }
  }
  const [x,z]=outline([538.1,101.8])[0];
  shell(m,x,z,Y+e-.16,Y+e+.16,8.54,8.54,white,32);
  disc(m,x,z,Y+e+.16,8.54,roofGrey,32);
  shell(m,x,z,Y+e+.13,Y+e+.34,7.8,7.8,aluminium,32);
  disc(m,x,z,Y+e+.34,7.8,roofGrey,32);
  c.collision.insert([p]);
}

// The small detached wing along the back of the courtyard predates the new
// housing estate. The pitched roof and narrow bay match the older air photos.
export function schoolAnnex(c,p){
  const y=c.at(p[0][0]+10,p[0][1]+4),t=4.32;
  const {bottom}=foundation(c.at,p,y);
  for(let j=0;j<4;j++){
    const f=faceAt(p,j,y),w=f.length,side=j%2;
    plane(c.b,f,0,w,bottom,.43,0,stone);
    skin(c.plaster,f,0,w,.43,t,0,limestone);
    block(c.detail,f,0,w,.38,.46,0,.079,white);
    block(c.b,f,-.18,w+.18,t-.21,t,0,.18,white);
    for(const u of [.24,w-.24])block(c.detail,f,u-.14,u+.14,.45,t-.21,.01,.097,white);
    if(!side){
      for(let i=0;i<6;i++){
        const u=1.79+(w-3.58)*i/5;
        window(c,f,u,1.58,1.88,1.88,315+i+6*j,{trim:col('#746353'),kind:'hall',civic:true});
        for(const v of [-.29,.31])plane(c.fine,f,u+v-.023,u+v+.023,1.58,3.46,.113,steel);
      }
    }else if(j===3){
      pairOfDoors(c,f,w/2,.35,1.96,2.25,stone,graphite);
      steps(c,f,w/2,.35,2.43,2.98,{landing:1.49,deck:'#827562',edge:'#c1b8aa'});
      pitchedCanopy(c,f,w/2,2.97,.41,1.57,1.58,col('#60716a'));
    }else{
      for(const u of [2.24,w-2.24])window(c,f,u,1.85,1.52,1.53,303,{trim:stone,kind:'hall'});
    }
  }
  hippedRoof(c.b,c.polygon,p,y+t,1.78,col('#657670'),'gable',limestone);
  c.collision.insert([p]);
}
