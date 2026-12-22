import { Color } from 'three';
import { beam, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { crossings, pipes, route, mainBridge, halt, nearest } from './ne_rail_track.js';
import { lens } from './ne_rail_power.js';

const white=new Color('#ebe8db'),red=new Color('#a43428'),blue=new Color('#335777');
const steel=new Color('#777970'),slate=new Color('#656960'),rail=new Color('#58524a');
const black=new Color('#31342e'),dark=new Color('#252925'),brown=new Color('#6b5444');
const wall=new Color('#a69f90'),cap=new Color('#c4baab'),deck=new Color('#928e7e');
const iron=new Color('#727267'),concrete=new Color('#b2ab9c'),water=new Color('#6f8171');
const boards=[new Color('#8b7964'),new Color('#917c62'),new Color('#86745e')];
const rubber=new Color('#484a45'),cream=new Color('#e1d9bd');
const lift=(p,h)=>[p[0],p[1]+h,p[2]];

function level(mesh,ground,deck){
  const {track,s,slope,half,width,x,z,ux,uz,road,walk}=deck;
  if(track.bare)return;
  const active=road===477965235, timber=track.old||walk;
  const place=(along,q,h)=>track.point(s+along+q*slope,q,h);
  const corner=(v,q)=>{
    const p=place(v,q,.312);
    // Keep the outside boards above the crossfall on the skew gravel crossing.
    if(road===1524347027&&Math.abs(q)>1.15){
      p[1]=Math.max(p[1],ground.heightAt(p[0],p[2])+.178);
    }
    return p;
  };
  function section(start,end,skin){
    const count=timber?Math.ceil((end-start)/.216):1;
    const panels=Math.max(1,Math.round(2*half/(timber?3.7:1.20)));
    for(let i=0;i<count;i++){
      const a=start+i*(end-start)/count+.004,b=start+(i+1)*(end-start)/count-.004;
      for(let j=0;j<panels;j++){
        const l=-half+j*(2*half/panels)+.007,r=-half+(j+1)*(2*half/panels)-.007;
        const tint=timber?boards[(i+j)%3]:skin;
        const A=corner(l,a),B=corner(r,a),C=corner(r,b),D=corner(l,b);
        mesh.quad(A,B,C,D,tint);
        if(timber){
          const mid=(a+b)/2;
          for(const u of [l+.114,r-.114]){
            const bolt=(d,q)=>lift(corner(u+d,mid+q),.005);
            mesh.quad(bolt(-.022,-.021),bolt(.022,-.021),bolt(.022,.021),bolt(-.022,.021),rail);
          }
        }
        if(!j)mesh.quad(lift(A,-.16),A,D,lift(D,-.16),timber?brown:skin);
        if(j===panels-1)mesh.quad(B,lift(B,-.16),lift(C,-.16),C,timber?brown:skin);
      }
      if(i===0||i===count-1){
        const q=i===0?a:b;
        mesh.quad(place(-half,q,.156),corner(-half,q),corner(half,q),place(half,q,.156),black);
      }
    }
  }
  section(-.69,.69,rubber);
  for(const sign of [-1,1]){
    const rim=walk?1.97:2.62;
    section(sign<0?-rim:.863,sign<0?-.863:rim,steel);
    beam(mesh,place(-half,.7*sign,.273),place(half,.7*sign,.273),.025,.041,rail);
    if(!walk){
      const outside=sign*rim;
      const count=Math.ceil(half*1.25);
      for(let j=0;j<count;j++){
        const l=half*(2*j/count-1),r=half*(2*(j+1)/count-1);
        const edge=sign*(rim+.27);
        const a=corner(l,outside),b=corner(r,outside),c=corner(r,edge),d=corner(l,edge);
        mesh.quad(a,b,c,d,timber?brown:steel);
        mesh.quad(c,d,lift(d,-.164),lift(c,-.164),timber?brown:steel);
      }
    }
  }
  if(walk)return;
  // A bell and paired lamps at the main road. Minor mine crossings are
  // unstaffed and use only a painted crossbuck.
  for(const side of [-1,1]){
    const hand=-side, shift=width*.5+.84;
    let along=active?7.5:6.2;
    let px,pz;
    for(let i=0;i<6;i++){
      px=x+ux*along*side-uz*shift*hand;
      pz=z+uz*along*side+ux*shift*hand;
      if(!nearest(px,pz,3.65))break;
      along+=1.20;
    }
    const base=ground.heightAt(px,pz);
    const point=(u,v,h)=>[px+ux*u*side-uz*v*side,base+h,pz+uz*u*side+ux*v*side];
    const top=active?3.63:2.41;
    const h=top-.43;
    beam(mesh,point(0,0,-.13),point(0,0,.22),.31,.29,wall);
    beam(mesh,point(0,0,.1),point(0,0,top),.095,.108,steel);
    for(const dir of [-1,1]){
      const u=.06+.031*dir;
      const arm=(f,a)=>point(f,dir*.69*a,h+.365*a);
      beam(mesh,arm(u,-1),arm(u,1),.037,.18,red);
      beam(mesh,arm(u+.021,-.92),arm(u+.021,.92),.014,.105,white);
    }
    if(active){
      beam(mesh,point(.04,-.49,2.35),point(.04,.49,2.35),.098,.115,black);
      for(const q of [-.35,.35]){
        beam(mesh,point(-.12,q,2.35),point(.14,q,2.35),.402,.421,dark);
        lens(mesh,(u,v,w)=>point(.142+u,q+v,2.35+w),.274,red);
      }
      shell(mesh,px,pz,base+3.62,base+3.78,.148,.064,black,10);
      beam(mesh,point(-.11,0,.88),point(.09,0,.88),.293,.41,slate);
      for(let i=0;i<6;i++){
        const X=px+side*ux*(2.5+i*2.15),Z=pz+side*uz*(2.5+i*2.15);
        const y=ground.heightAt(X,Z);
        beam(mesh,[X,y-.13,Z],[X,y+.73,Z],.135,.146,white);
        beam(mesh,[X,y+.47,Z],[X,y+.61,Z],.142,.152,black);
      }
    }
  }
}

function bridge(mesh,ground){
  const p=route.main.point,a=mainBridge.start,b=mainBridge.end;
  // The 7.5-m span is mapped as a bridge. Its short deck uses two steel
  // beams seated on concrete abutments rather than a tall truss.
  for(const [s,dir] of [[a,-1],[b,1]]){
    const [x,,z]=p(s-dir*1.8);
    const floor=Math.min(ground.heightAt(x,z),p(s)[1]-2.25)-.5;
    const base=p(s)[1]-floor;
    beam(mesh,p(s,-2.42,-.5-base/2),p(s,2.42,-.5-base/2),.936,base-.86,wall);
    beam(mesh,p(s,-2.56,-.746),p(s,2.56,-.746),1.17,.318,cap);
    for(const k of [-1,1]){
      const x=p(s,k*2.09,-.82),y=p(s+dir*3.14,k*3.1,-.82);
      beam(mesh,x,y,.384,1.86,wall);
      beam(mesh,lift(x,.916),lift(y,.916),.41,.132,cap);
    }
  }
  beam(mesh,p(a-.12,0,-.088),p(b+.12,0,-.088),4.32,.229,concrete);
  for(let s=a+.65;s<b-.1;s+=1.45)beam(mesh,p(s,-1.93,-.37),p(s,1.93,-.37),.12,.30,slate);
  for(const k of [-1,1]){
    beam(mesh,p(a-.32,k*1.51,-.39),p(b+.32,k*1.51,-.39),.125,.47,slate);
    beam(mesh,p(a-.32,k*1.51,-.571),p(b+.32,k*1.51,-.571),.287,.076,iron);
    beam(mesh,p(a-.42,k*2.03,.048),p(b+.42,k*2.03,.048),.811,.216,cap);
    beam(mesh,p(a-1,k*2.33,.129),p(b+1,k*2.33,.129),.123,.141,concrete);
    for(let i=0;i<=7;i++){
      const s=a-1+(b-a+2)*i/7;
      beam(mesh,p(s,k*2.32,.13),p(s,k*2.32,1.205),.047,.051,steel);
    }
    for(const h of [.63,1.18])beam(mesh,p(a-1,k*2.32,h),p(b+1,k*2.32,h),.042,.051,steel);
    beam(mesh,p(a-1.45,k*.52,.273),p(b+1.45,k*.52,.273),.069,.076,rail);
    beam(mesh,p(a-2.85,k*.26,.247),p(a-1.45,k*.52,.273),.069,.074,rail);
    beam(mesh,p(b+2.85,k*.26,.247),p(b+1.45,k*.52,.273),.069,.074,rail);
  }
}

function conduit(mesh,pipe){
  const {a,b,width:w}=pipe;
  const len=Math.hypot(a[0]-b[0],a[2]-b[2]),u=(b[0]-a[0])/len,v=(b[2]-a[2])/len;
  const p=(s,q,h)=>[a[0]+u*s-v*q,a[1]+(b[1]-a[1])*s/len+h,a[2]+v*s+u*q];
  for(const [s,sign] of [[0,-1],[len,1]]){
    const P=(d,q,h)=>p(s+sign*d,q,h),roof=w*.72;
    beam(mesh,P(-.34,-w*.95,roof),P(-.34,w*.95,roof),.89,.23,wall);
    beam(mesh,P(-.36,-w,roof+.13),P(-.36,w,roof+.13),.96,.127,cap);
    mesh.quad(P(-.32,-w*.61,-.15),P(-.32,w*.61,-.15),
        P(-.32,w*.61,roof),P(-.32,-w*.61,roof),dark);
    for(const k of [-1,1]){
      beam(mesh,P(-.28,k*w*.67,-.32),P(-.28,k*w*.67,roof),.66,w*.33,wall);
      beam(mesh,P(-.11,k*w*.69,roof*.32),P(1.81,k*w*1.31,.12),.24,roof+.28,concrete);
      beam(mesh,P(-.11,k*w*.69,roof*.82+.15),P(1.81,k*w*1.31,roof*.52+.2),.28,.11,cap);
    }
    if(w>1.27){
      mesh.quad(P(-.31,-w*.5,0),P(-.31,w*.5,0),P(1.95,w*.64,-.02),P(1.95,-w*.64,-.02),water);
    }
  }
}

function stop159(mesh,ground){
  const p=halt.point;
  const limits=[13,...halt.chain.filter(s=>s>13&&s<65),65];
  const toe=([x,y,z])=>[x,Math.min(ground.heightAt(x,z)-.16,y-.24),z];
  for(let j=1;j<limits.length;j++){
    const a=limits[j-1],b=limits[j];
    const A=p(a,-1.94,.52),B=p(b,-1.94,.52),C=p(b,-4.35,.52),D=p(a,-4.35,.52);
    mesh.quad(A,B,C,D,deck);
    mesh.quad(A,toe(A),toe(B),B,wall);
    mesh.quad(C,toe(C),toe(D),D,wall);
    if(j===1)mesh.quad(A,D,toe(D),toe(A),wall);
    if(j===limits.length-1)mesh.quad(B,C,toe(C),toe(B),wall);
    beam(mesh,lift(A,-.046),lift(B,-.046),.149,.107,white);
    beam(mesh,p(a,-2.41,.523),p(b,-2.41,.523),.06,.009,cream);
  }
  for(const s of [13,65]){
    const side=s===13?-1:1;
    for(let k=0;k<3;k++){
      const u=s+side*(k+.5)*.36,h=.52-(k+1)*.152;
      beam(mesh,p(u,-3.98,h-.229),p(u,-2.19,h-.229),.368,.458,cap);
    }
  }
  // Low stopping place on the clearing side. Sign and bench face the line.
  const where=31.3;
  const [cx,cy,cz]=p(where,-4.02,.52);
  const [x,,z]=p(where+1,-4.02,.52);
  const d=Math.hypot(x-cx,z-cz),ux=(x-cx)/d,uz=(z-cz)/d;
  const at=(u,v,y)=>[cx+u*ux-uz*v,cy+y,cz+u*uz+ux*v];
  for(const u of [-.86,.86])beam(mesh,at(u,0,-.15),at(u,0,2.34),.064,.075,slate);
  beam(mesh,at(-1.21,0,2.1),at(1.21,0,2.1),.115,.584,blue);
  for(const k of [-1,1])wallText(mesh,(s,h)=>at(k*s,.067*k,1.965+h),'159 КМ',.04,white);
  for(const u of [-.87,.87])beam(mesh,p(42+u,-3.74,.40),p(42+u,-3.74,.97),.176,.302,slate);
  for(let i=0;i<4;i++)beam(mesh,p(40.8,-3.5-i*.134,.988),p(43.2,-3.5-i*.134,.988),.126,.063,boards[i%3]);
}

export function structures(mesh,g){
  for (const x of crossings)level(mesh,g,x);
  for (const x of pipes)conduit(mesh,x);
  bridge(mesh,g);
  stop159(mesh,g);
}
