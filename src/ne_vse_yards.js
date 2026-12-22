import * as THREE from 'three';
import {beam} from './plant.js';
import {drapePolygon} from './works.js';
import lot from './ne_vse_map.json';
import {railDrive,railWalk,deck} from './ne_vse_layout.js';
import {axes,paint,paints,stone,pale,dark,iron,timber,zinc,plaster,green,cream,tar,
  post,strip,patch,radians} from './ne_vse_geometry.js';

const gravel=paint('#b1a68e'),light=paint('#bfb399'), earth=paint('#978564'), kerb=paint('#aa9f8a'),
  asphalt=paint('#656867'), turf=paint('#8b8c65'), dirt=paint('#847358');
const panels=paints('#776755 #776552 #85715c #8e806c #736654 #826754');
const metal=paints('#376a57 #8f4a43 #617e85 #5f767a #516c80 #8e8781');
const gardens=paints('#968860 #867456 #8b805a #8b8459 #756a4e #948764');
const stems=paints('#84724a #70764b #72834d #817c4e #696f46');
const trackPaint=paint('#a59577');
const signKey=(x,z)=>Math.floor(Math.abs(x*47+z*29));
function street(b,[id,kind,width,name,surface,p]){
  const path=kind==='path',branch=kind==='service', loose=surface==='track', asphalted=surface==='paved';
  const lane=asphalted?asphalt:loose?trackPaint:surface==='slab'?pale:
    (id===746185787||id===289938483||id===289938478?light:gravel);
  const y=asphalted?.135:branch?.108:path?.084:loose?.098:.126;
  const level=id===289938471?deck(railDrive,y):y;
  const step=asphalted||id===289938477?1.17:path?1.9:kind==='track'?3.15:2.36;
  const edge=asphalted?.53:path?.09:loose?.27:.425;
  if(!path)strip(b.soil,b.at,p,width+edge*2,asphalted?gravel:loose?turf:kerb,
    asphalted?deck(railDrive,.075):y-.041,step+.13);
  strip(b.soil,b.at,p,width,lane,level,step,0,asphalted);
  if(!path&&loose){
    // Two lighter wheel tracks with a strip of coarse grass in the centre.
    for(const s of [-1,1])strip(b.soil,b.at,p,.473,light,y+.021,step,.747*s);
  }else if(!path&&!branch&&!asphalted){
    for(const s of [-1,1])strip(b.soil,b.at,p,.135,earth,y+.019,step,s*(width*.5-.17));
  }
}
function walk(b,w,kind,p){
  const decked=p.some(([x,z])=>Math.abs(x-14941.61)<1&&Math.abs(z+7025.77)<1);
  const colour=kind==='board'?pale:kind==='slab'?plaster:kind==='grit'?light:earth;
  const slab=kind==='slab';
  const lift=decked?deck(railWalk,.075):slab?.098:kind==='grit'?.078:.069;
  const bands=slab?3:w>=1.52&&!decked?2:1;
  for(let k=0;k<bands;k++)strip(b.soil,b.at,p,w/bands,colour,lift,slab?.713:1.19,
    w*((k+.5)/bands-.5),decked);
  if(kind==='board')for(let k=1;k<p.length;k++){
    const [x,z]=p[k-1],[a,d]=p[k],r=Math.hypot(a-x,d-z),u=(a-x)/r,v=(d-z)/r;
    for(let j=.17;j<r;j+=.387){
      const point=t=>[x+j*u-v*t,z+j*v+u*t];
      strip(b.fine,b.at,[point(-w*.49),point(w*.49)],.022,tar,.081,1.22);
    }
  }
}
function garden(b,kind,rect,j){
  const {xy,l,w}=axes(rect),flower=kind==='flower';
  const shade=flower?stems[j%stems.length]:gardens[j%gardens.length];
  patch(b.soil,b.at,rect,shade,.047,4.58);
  if(l<3.1||w<2.9)return;
  const count=Math.min(7,Math.floor(w/1.32));
  for(let k=0;k<count;k++){
    const d=w*((k+.5)/count-.5),r=(j+3*k)%5;
    const edge=.5+.19*((k+j)%4);
    strip(b.soil,b.at,[xy(-l/2+edge,d),xy(l/2-edge,d)],Math.min(w/count*.58,1.1),
      flower||r>0?stems[r]:dirt,.074,3.95);
    if(flower&&k%2){
      const tone=[cream,paint('#bd5d50'),paint('#cb974c')][j%3];
      for(let v=-l/2+1.3;v<l/2-.8;v+=.59){
        const [x,z]=xy(v,d),y=b.at(x,z);
        const p=[x,y+.31,z];
        b.fine.face([x-.166,y+.077,z],p,[x+.17,y+.077,z],green);
        b.fine.face([x,y+.125,z-.18],p,[x,y+.125,z+.13],green);
        b.fine.face([x-.085,y+.274,z],p,[x+.098,y+.37,z],tone);
      }
    }
  }
}
function barePatch(b,p){
  const top=p.map(([x,z])=>[x,b.at(x,z)+.036,z]);
  const tris=THREE.ShapeUtils.triangulateShape(p.map(([x,z])=>new THREE.Vector2(x,z)),[]);
  for(const [a,c,d]of tris){
    const q=[top[a],top[c],top[d]], heights=q.map(pt=>pt[1]);
    if(Math.max(...heights)-Math.min(...heights)>.77)continue;
    b.soil.face(...q,dirt,q.map(v=>[v[0]/4,v[2]/4]));
  }
}

function fence(b,kind,p,id){
  const gate=kind==='gate',back=kind==='low',wicket=kind==='wicket',front=kind==='front'||wicket;
  const arch=kind==='gardenArch',rail=kind==='sport'||kind==='school'||kind==='iron';
  const wire=kind==='sport'||kind==='iron';
  const sheet=kind==='metal'||gate;
  const ht=arch?1.04:kind==='sport'?3.28:kind==='school'?1.42:kind==='iron'?2.05:
    back?.934:front?1.16:sheet?1.56:1.29;
  const colour=rail?kind==='sport'?zinc:green:sheet?metal[id%6]:
    front&&id%2?metal[id%6]:panels[id%6];
  const brace=rail?iron:back||!sheet?tar:iron;
  for(let k=1;k<p.length;k++){
    const [x,z]=p[k-1],[X,Z]=p[k],l=Math.hypot(X-x,Z-z);
    if(l<.12)continue;
    const dx=(X-x)/l,dz=(Z-z)/l;
    const n=gate?1:Math.ceil(l/(back?3.27:2.83)), step=l/n;
    const Q=(u,d)=>[x+u*dx+d*dz,z+u*dz-d*dx];
    for(let j=0;j<n;j++){
      const u=j*step, v=u+step;
      const A=Q(u,0),B=Q(v,0),y0=b.at(...A),y1=b.at(...B);
      const at=(s,h,d=0)=>{
        const q=Q(u+s*step,d);return [q[0],y0+s*(y1-y0)+h,q[1]];
      };
      const band=(a,c,h,t,d,paint,batch=b.solid)=>{
        const xy=[[a*step/2,h/2],[c*step/2,h/2],[c*step/2,t/2],[a*step/2,t/2]];
        batch.quad(at(a,h,d),at(c,h,d),at(c,t,d),at(a,t,d),paint,xy);
      };
      const postWidth=gate?.139:rail?.088:.115;
      if(j===0)post(b.solid,A[0],A[1],y0-.12,y0+ht+.066,postWidth,brace);
      post(b.solid,B[0],B[1],y1-.12,y1+ht+.068,postWidth,brace,front||gate);
      if(arch){
        for(const h of [.17,ht-.062])band(0,1,h,h+.072,.013,cream);
        const n=Math.max(2,Math.round(step/.363));
        for(let v=0;v<n;v++){
          const pt=(q,h,r)=>at((v+.5+r*Math.cos(q*Math.PI/5))/n,h+.16*Math.sin(q*Math.PI/5),.013);
          for(let k=0;k<10;k++)beam(b.fine,pt(k,.821,.471),pt(k+1,.821,.471),.022,.023,cream);
          beam(b.fine,at((v+.5)/n,.17,.013),at((v+.5)/n,.717,.013),.032,.033,v%2?cream:paint('#be9694'));
        }
        continue;
      }
      if(back){
        for(const h of [.34,.784])band(0,1,h,h+.098,.045,colour);
        continue;
      }
      if(rail){
        for(const h of [.163,ht-.056])band(0,1,h,h+.064,.041,colour);
        if(wire){
          const cols=Math.ceil(step/.39);
          for(let v=1;v<cols;v++)band((v-.022)/cols,(v+.022)/cols,.21,ht-.06,0,iron,b.fine);
          for(let h=.51;h<ht-.15;h+=.36)band(0,1,h,h+.019,.015,iron,b.fine);
        }else{
          const cols=Math.ceil(step/.187);
          for(let v=1;v<cols;v++)band((v-.094)/cols,(v+.094)/cols,.12,ht+.022,0,colour,b.fine);
        }
        continue;
      }
      if(front){
        if(wicket){
          beam(b.fine,at(.04,.23,-.051),at(.956,.915,-.051),.042,.068,timber);
          beam(b.fine,at(.786,.773,.041),at(.917,.773,.041),.068,.076,iron);
        }
        for(const h of [.273,.83])band(0,1,h,h+.088,-.021,brace);
        const cols=Math.ceil(step/.204);
        for(let v=0;v<cols;v++){
          const left=(v+.108)/cols,right=(v+.883)/cols;
          const t=ht-.129+.068*Math.cos(v*Math.PI*2/cols);
          band(left,right,.116,t,.034,colour);
          b.solid.face(at(left,t,.034),at(right,t,.034),at((v+.495)/cols,t+.086,.034),colour);
        }
      }else{
        band(0,1,.071,ht-.035,0,colour,sheet?b.sheet:b.board);
        band(0,1,ht-.072,ht,.014,brace);
        if(gate){
          band(.489,.511,.074,ht,.036,iron);
          for(const u of [.012,.988]){
            beam(b.fine,at(u,.139,.036),at(.5,ht-.094,.036),.04,.064,zinc);
            band(u-.01,u+.01,.11,ht,.022,iron);
          }
          for(const h of [.131,ht-.091])band(.022,.978,h,h+.049,.043,iron);
          band(.461,.539,.74,.925,.073,iron);
        }
      }
    }
  }
}

function powerLine(b,points){
  let last;
  for(const [x,z,a]of points){
    const y=b.at(x,z),c=Math.cos(radians(a)),s=Math.sin(radians(a));
    const p=(u,h,d=0)=>[x+u*c-s*d,y+h,z+u*s+c*d];
    post(b.solid,x,z,y-.175,y+7.24,.169,stone,true);
    post(b.fine,x,z,y-.055,y+.71,.185,cream);
    post(b.fine,x,z,y+.711,y+.85,.186,tar);
    beam(b.solid,p(0,6.975,-.806),p(0,6.975,.806),.088,.109,iron);
    beam(b.solid,p(0,5.923),p(1.174,6.188),.084,.087,zinc);
    beam(b.fine,p(0,5.42),p(.773,6.094),.037,.044,iron);
    beam(b.solid,p(.94,6.155),p(1.584,6.155),.295,.15,iron);
    beam(b.fine,p(.967,6.076),p(1.54,6.076),.25,.066,cream);
    const wire=q=>p(0,7.15,q);
    const insulators=[-.61,.61].map(wire);
    for(const [u,h,v] of insulators)post(b.fine,u,v,y+6.977,h,.084,dark,true);
    if(last&&Math.hypot(last[0][0]-x,last[0][2]-z)<49){
      for(const i of [0,1]){
        const A=last[i],B=insulators[i];
        const node=(t,h)=>[A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1])-.63*4*t*(1-t)+h,A[2]+t*(B[2]-A[2])];
        for(let k=0;k<7;k++){
          const a=k/7,c=(k+1)/7;
          b.fine.quad(node(a,0),node(c,0),node(c,.023),node(a,.023),iron);
        }
      }
    }
    last=insulators;
  }
}
export function surroundings({cell}){
  const traction=cell(...lot.traction[0]);
  drapePolygon(traction.soil,traction.at,lot.traction,paint('#919d7e'),.036,6.3);
  for(const row of lot.streets)street(cell(...row[5][0]),row);
  for(const [w,k,p]of lot.paths)walk(cell(...p[0]),w,k,p);
  for(const [kind,r]of lot.gardens)garden(cell(r[0],r[1]),kind,r,signKey(...r));
  for(const p of lot.patches)barePatch(cell(...p[0]),p);
  for(const [k,p]of lot.fences)fence(cell(...p[0]),k,p,signKey(...p[0]));
  for(const row of lot.lights)powerLine(cell(...row[0]),row);
  for(const [x,z,k] of lot.tufts)grass(cell(x,z),x,z,k);
}


const herbs=paints('#887d4c #8d904e #6b773e #70763a #888956 #a39b60 #988c56');
const petals=paints('#ffbf48 #db6b50 #facd59 #e4d9a8 #e48e77');
function grass(b,x,z,type){
  const y=b.at(x,z)-.041, key=signKey(x,z);
  const h=.175+.256*(key%103)/103, r=type?.198:.336;
  for(let j=0;j<7;j++){
    const q=j*2.394+key;
    const u=Math.cos(q),v=Math.sin(q),a=x+.55*u*r,c=z+.55*v*r;
    const p=[x+u*r,y+h*(1-.041*j),z+v*r];
    b.fine.face([a+v*.08,y,c-u*.08],[a-v*.08,y,c+u*.08],p,herbs[(key+j)%herbs.length]);
    if(type===2&&j%2===0){
      const [x1,y1,z1]=p;
      b.fine.face([x1-.055,y1+.056,z1+.028],p,[x1+.052,y1+.075,z1-.028],petals[key%5]);
      b.fine.face([x1+.025,y1+.045,z1+.054],p,[x1-.038,y1+.05,z1-.048],petals[key%5]);
    }
  }
}

