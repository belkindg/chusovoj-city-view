// Characteristic buildings between Kuchino and Bragino. Footprints and
// sections used for pedestrian collision come from west_villages1_plan.json.
import * as THREE from 'three';
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {lettering} from './old_materials.js';
import {newtownPane} from './newtown_faces.js';
import {col,faceAt,foundation,skin,label,steps,chimney,window as sash} from './ne_pol_houses.js';
import {middle} from './west_houses.js';
import {andryukovo,survey as turnPlan} from './andryukovo_house.js';

const ivory=col('#eee8db'),glass=col('#49595e'),shadow=col('#3e3833'),
  iron=col('#454b4a'),zinc=col('#a5a69f'),stone=col('#87857b'),
  oak=col('#6e4126'),timber=col('#8a5b3b'),red=col('#b1202c');
const xz=p=>[p[0],p[2]];
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

// One repeating end-grain map for all timber stacks. The atlas uses the
// same canvas upload, UV coordinates and repeat mode in both renderers.
export function timberEnds(texture){
  const map=texture((g,n)=>{
    let state=13619;
    const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const tau=2*Math.PI,cells=12,dx=n/cells;
    const faces=['#d1a879','#b89266','#cba379','#d2af7f','#b18d69','#c8a076'];
    g.fillStyle='#37291e';g.fillRect(0,0,n,n);
    for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
      const u=(i+.5*(j%2)+.13*(random()-.5))*dx,v=(j+.5+.1*(random()-.5))*dx;
      const r=dx*(.385+random()*.119),a=tau*random(),b=2*random()-.8;
      const tone=faces[Math.floor(random()*faces.length)];
      for(const x of u<dx?[u,u+n]:u>n-dx?[u,u-n]:[u]){
        g.save();g.translate(x,v);g.rotate(a);g.scale(1,.94);
        const ring=(size,s)=>{g.beginPath();g.arc(b,0,size,0,tau);g.strokeStyle=s;g.stroke()};
        g.fillStyle=tone;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
        g.lineWidth=2.5;ring(r-.9,'#614529');
        g.lineWidth=.78;
        for(const k of [.18,.39,.52,.69,.78])ring(k*r,'rgba(114,70,28,.35)');
        g.beginPath();g.moveTo(0,0);g.lineTo(r*.54,b);g.lineTo(r,0);g.strokeStyle='#725033';g.stroke();
        g.restore();
      }
    }
  },512);
  return new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide});
}

// The slope is sampled under all four ends of the stack. The log courses
// remain horizontal across each small pile and step with the loading area.
function stack(c,p,index){
  const [x,z]=middle(p),y=c.at(x,z);
  const f=faceAt(p,0,y),d=dist(p[1],p[2]),w=f.length;
  const rise=1.42+(index*7%11)*.14, inset=Math.min(1.75,w*.22);
  const bark=col(['#8e6d53','#664d37','#88705c','#765e45','#a28866'][index%5]);
  const ends=col(['#d0bb9c','#ddd1b8','#dbc0a4','#efdec8','#c8ab8a'][index%5]);
  const bed=(u,t)=>{const [x,,z]=f.point(u,0,-t);return c.at(x,z)-y};
  const cut=(u,t,h)=>f.point(u,bed(u,t)+h,-t);
  for(const s of [0,d]){
    const left=bed(0,s),right=bed(w,s);
    c.cuts.quad(cut(0,s,-.09),cut(w,s,-.09),cut(w-inset,s,rise),cut(inset,s,rise),ends,
      [[0,left/3.45],[w/3.9,right/3.45],[(w-inset)/3.9,(rise+right)/3.45],
        [inset/3.9,(rise+left)/3.45]]);
  }
  for(const a of [0,w]){
    const u=a===0?inset:w-inset;
    c.log.quad(cut(a,0,-.09),cut(a,d,-.09),cut(u,d,rise),cut(u,0,rise),bark,
      [[0,0],[1,0],[1,rise/3.58],[0,rise/3.58]]);
  }
  const courses=Math.ceil((w-2*inset)/.338);
  const top=(u,t)=>cut(u,t,rise+.024);
  c.log.quad(top(inset,0),top(inset,d),top(w-inset,d),top(w-inset,0),bark,
    [[0,0],[1,0],[1,courses/12],[0,courses/12]]);
  // Only the crown needs rounded silhouettes. Cut timber below is a four-
  // face surface, irrespective of the number of individual log ends.
  for(let j=0;j<courses;j+=3){
    const step=(w-2*inset)/courses,u=inset+(j+.5)*step;
    const l=.09*((j*3+index)%5)-.12,r=d-.09*((j+index)%4)+.13;
    const a=top(u-step*.5,l),b=top(u-step*.5,r),e=top(u+step*.5,l),g=top(u+step*.5,r);
    const m=cut(u,l,rise+.136),n=cut(u,r,rise+.136);
    c.fine.quad(a,b,n,m,bark);c.fine.quad(m,n,g,e,bark);
    c.fine.face(a,m,e,ends);c.fine.face(b,n,g,ends);
  }
}

// Raised stone pedestal and oil drop at the turning to Verkhnechusovskie
// Gorodki. Four curved metal straps get narrower as they meet at the top.
function petals(batch,x,y,z){
  const shades=['#8198a8','#c7d8e0','#e0e7ed','#a4bdcd'].map(col);
  const lip=col('#dfe2dd'),edge=col('#738792');
  for(let k=0;k<4;k++){
    const a=(k*90+25)*Math.PI/180,dx=Math.cos(a),dz=Math.sin(a);
    const ring=t=>{
      const angle=t*Math.PI,open=Math.sin(angle),up=(1-Math.cos(angle))*.5;
      const r=.901*open+.079*(1-up),h=3.826+1.577*up;
      const inside=r-.068*open-.228*Math.sin(2.13*angle/2)*(1-up);
      const half=.084-.05*up+.021*open;
      const pt=(s,b,dh)=>[x+dx*s+dz*b,y+h+dh,z+dz*s-dx*b];
      const rise=.238*(1-up)*Math.cos(angle);
      return [pt(r,-half,0),pt(r,half,0),pt(inside,half,rise),pt(inside,-half,rise)];
    };
    let prev=ring(0);
    for(let j=1;j<=28;j++){
      const next=ring(j/28);
      const outside=shades[(k+(j>6?1:0)+(j>16?1:0))%4];
      const fill=[outside,lip,edge,shades[k]];
      for(let e=0;e<4;e++){
        const r=(e+1)%4;
        batch.quad(prev[e],prev[r],next[r],next[e],fill[e]);
      }
      prev=next;
    }
  }
  // A tear with a rounded lower bulb and a drawn-out neck.
  const profile=[[4.194,.018],[4.215,.135],[4.273,.241],[4.359,.327],[4.47,.381],
    [4.586,.402],[4.695,.394],[4.79,.361],[4.89,.303],[4.995,.222],[5.125,.13],
    [5.256,.057],[5.39,.012]];
  const colors=['#0b0b0c','#161716','#101116','#18212f','#25314a','#364461','#6d85a4'].map(col);
  const sample=(i,k)=>{
    const [h,r]=profile[i],a=k*Math.PI/16;
    return [x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  };
  for(let j=1;j<profile.length;j++)for(let k=0;k<32;k++){
    let s=j<=3?0:j<=6?1:j<10?3:2;
    if(j===7&&k%7>=2)s=2;
    if(j>=7&&j<=10&&k%8===3)s+=j===9?3:1;
    batch.quad(sample(j-1,k),sample(j-1,k+1),sample(j,k+1),sample(j,k),colors[s]);
  }
  disc(batch,x,z,y+profile[0][0],profile[0][1],colors[1],24);
  shell(batch,x,z,y+3.827,y+4.217,.013,.013,edge,8);
}

function relief(c,f,id){
  const m=f.length/2,light=col('#adb0aa'),ink=col('#29292a'),grey=col('#696c6b');
  const engraving=(a,b,w,color=ink)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    const ps=(v,t)=>f.point(m+v[0]+t*w*dy/l,v[1]-t*w*dx/l,.029);
    c.fine.quad(ps(a,-.5),ps(b,-.5),ps(b,.5),ps(a,.5),color);
  };
  plane(c.detail,f,m-.347,m+.347,1.247,3.178,.014,grey);
  plane(c.detail,f,m-.346,m+.346,1.262,1.613,.018,col('#464746'));
  const part=(x,h,w)=>plane(c.fine,f,m+x-w,m+x+w,1.61,h,.024,ink);
  for(const x of [-.305,-.222,.206,.284])part(x,1.676+Math.abs(x)*.48,.017);
  if(id%2===0){
    // Wooden derrick, with its shed roof and a lattice base.
    for(const s of [-1,1]){
      engraving([.214*s,1.59],[.056*s,2.831],.032);
      engraving([.095*s,2.825],[0,2.916],.025);
    }
    engraving([0,2.864],[0,3.014],.012);
    for(let i=0;i<7;i++){
      const w=.199-.021*i,v=1.656+i*.166;
      engraving([-w,v],[w,v],.021);
      engraving([-w,v],[w-.021,v+.165],.014);
      engraving([w,v],[-w+.021,v+.165],.012);
    }
    engraving([-.184,1.597],[-.04,2.834],.069);
    engraving([-.163,1.694],[-.07,2.801],.009,light);
  }else{
    // Horsehead and counterweight of a pumpjack.
    for(const s of [-1,1])engraving([.16*s,1.617],[0,2.479],.027);
    engraving([-.241,2.805],[.249,2.123],.064);
    engraving([-.241,2.821],[-.302,2.559],.096);
    engraving([-.31,2.651],[-.31,1.767],.012);
    engraving([.206,2.159],[.22,1.73],.027);
    for(let j=0;j<5;j++){
      const w=.14-j*.024,v=1.709+j*.137;
      engraving([-w,v],[w,v],.017);
    }
    part(.186,1.78,.069);
  }
  for(const v of [.697,1.19])plane(c.fine,f,m-.345,m+.345,v,v+.008,.025,grey);
  for(const u of [-.347,.341])plane(c.fine,f,m+u,m+u+.008,.698,1.19,.025,grey);
  lettering(c.letters,f,id===1?'2009':'1929',m,1.129,.042,.268,.072,'#dad6c9');
  for(let i=0;i<6;i++){
    const h=1.039-i*.047,r=.26-(i*11%5)*.024;
    plane(c.fine,f,m-r,m+r,h,h+.008,.028,grey);
  }
  for(const x of [-.27,.27])for(const y of [.732,1.145])engraving([x-.015,y],[x+.015,y],.013,light);
}

function monument(c,p,y){
  const [x,z]=middle(p),dark=col('#22252a'),black=col('#181b1e'),shine=col('#3d4147');
  const silver=col('#c2c9ca');
  for(const [r,lo,hi,fill] of [[2.27,-.2,.135,dark],[1.854,.116,.202,shine]]){
    shell(c.b,x,z,y+lo,y+hi-.016,r,r,black,48);
    shell(c.b,x,z,y+hi-.016,y+hi,r,r-.018,shine,48);
    disc(c.b,x,z,y+hi,r-.018,fill,48);
  }
  const ring=side=>p.map(([u,v])=>[x+(u-x)*side/2.066,z+(v-z)*side/2.066]);
  const low=ring(2.07),high=ring(.924);
  for(let i=0;i<4;i++){
    const a=faceAt(low,i,y),f=faceAt(high,i,y);
    plane(c.b,a,0,a.length,.201,.363,0,black);
    c.b.quad(a.point(0,.363),a.point(a.length,.363),f.point(f.length,.571),f.point(0,.571),shine);
    plane(c.b,f,0,f.length,.571,3.568,0,dark);
    plane(c.detail,f,0,.047,.579,3.563,.004,black);
    plane(c.detail,f,f.length-.043,f.length,.579,3.563,.004,black);
    for(const h of [1.218,2.904])plane(c.fine,f,0,f.length,h,h+.009,.019,black);
    relief(c,f,i);
  }
  const f=faceAt(high,0,y);
  block(c.b,f,-.023,.947,3.551,3.623,-.947,.023,black);
  shell(c.b,x,z,y+3.62,y+3.73,.282,.282,zinc,24);
  disc(c.b,x,z,y+3.73,.282,zinc,24);
  shell(c.b,x,z,y+3.73,y+3.848,.235,.195,silver,24);
  disc(c.b,x,z,y+3.848,.195,silver,24);
  petals(c.b,x,y,z);
}

// Local frames run clockwise on the plan. Positive depth always faces out.
function wall(c,f,kind,lo,base,eave,paint){
  plane(c.b,f,0,f.length,lo,base,0,stone);
  skin(c[kind],f,0,f.length,base,eave,0,paint,kind==='brick'?3:2.58,kind==='log'?2.49:2.32);
  plane(c.detail,f,0,f.length,base-.055,base+.014,.022,iron);
  plane(c.detail,f,0,f.length,eave-.096,eave+.007,.033,zinc);
}
function opening(c,f,u,y,w,h,seed,kind='room',trim=ivory){
  plane(c.b,f,u-w/2-.06,u+w/2+.06,y-.06,y+h+.06,.013,trim);
  plane(c.b,f,u-w/2,u+w/2,y,y+h,.019,glass);
  sash(c,f,u,y,w,h,seed,{kind,trim,sashes:w>1.84?3:2,civic:kind==='hall'});
}
function leaf(c,f,u,y,w,tone,shade=false){
  const l=u-w/2,r=u+w/2,t=y+2.15;
  plane(c.b,f,l-.084,r+.084,y,t+.113,.03,shadow);
  plane(c.b,f,l,r,y,t,.059,tone);
  for(const x of [l,r])block(c.detail,f,x-.04,x+.04,y,t+.079,.03,.117,zinc);
  plane(c.detail,f,l,r,t,t+.083,.093,ivory);
  plane(c.detail,f,l+.085,r-.085,y+.94,t-.117,.069,glass);
  newtownPane(c.glass,f,l+.097,r-.097,y+.953,t-.129,.083,Math.floor(u*79),'hall');
  block(c.fine,f,r-.109,r-.067,y+.77,y+1.04,.07,.163,iron);
  if(shade){
    const ext=1.38;
    block(c.detail,f,l-.45,r+.45,t+.273,t+.365,-.021,ext,zinc);
    for(const x of [l-.235,r+.235])beam(c.detail,f.point(x,t-.182,.026),f.point(x,t+.28,1.138),.052,.056,iron);
  }
}

function gable(c,f,d,h,rise,tone,gableTone,opts={}){
  const {eave=.34,verge=.35,overlap=0,start=0,end=f.length,closing=end}=opts;
  const width=end-start,a=start-verge,b=end+verge,depth=Math.hypot(d*.5,rise);
  const pt=(u,k,dh=0)=>f.point(u,h+rise*(1-Math.abs(2*k-1))+dh,-k*d);
  const tin=col(tone),ridge=col('#5c5149');
  for(const k of [-eave/d,1+eave/d]){
    const dl=k<0?tin:col(opts.south??tone);
    c.slate.quad(pt(a,k),pt(b,k),pt(b+overlap,.5),pt(a-overlap,.5),dl,
      [[a/2.51,0],[b/2.51,0],[(b+overlap)/2.51,depth/2.9],[(a-overlap)/2.51,depth/2.9]]);
    c.b.quad(pt(a,k),pt(b,k),pt(b,k,-.124),pt(a,k,-.124),ridge);
    if(!overlap)for(const u of [a,b])
      c.detail.quad(pt(u,k),pt(u,.5),pt(u,.5,-.129),pt(u,k,-.129),ivory);
    if(width>6)for(let u=start+.55;u<end-.14;u+=1.39)
      c.fine.quad(pt(u,k),pt(u,.5),pt(u,.5,.029),pt(u,k,.029),ridge);
  }
  beam(c.detail,pt(a-overlap,.5),pt(b+overlap,.5),.108,.084,tin);
  if(!overlap)for(const u of [start,closing]){
    c.boards.face(pt(u,0),pt(u,1),pt(u,.5),col(gableTone),[[0,0],[d/3,0],[d/6,rise/2.5]]);
    if(d>5.5){
      const x=u===start?u-.02:u+.02;
      c.detail.quad(pt(x,.463),pt(x,.537),pt(x,.537,-.47),pt(x,.463,-.47),shadow);
      for(let j=0;j<4;j++){
        const y=-.102*j-.121;
        c.fine.quad(pt(x,.463,y),pt(x,.537,y),pt(x,.537,y-.027),pt(x,.463,y-.027),zinc);
      }
    }
  }
}

// Low two-storey maintenance building west of the petrol station. The
// different north and south sheets on the saddle roof show up from the road.
function service(c,b,y){
  const {p,height:h}=b,{bottom}=foundation(c.at,p,y);
  const fronts=p.map((_,i)=>faceAt(p,i,y));
  for(let i=0;i<4;i++){
    const f=fronts[i],w=f.length;
    wall(c,f,'brick',bottom,.31,h,b.wall);
    plane(c.detail,f,0,w,3.39,3.64,.047,col('#8e6551'));
    for(const x of [.12,w-.28])block(c.detail,f,x,x+.16,.26,h,0,.115,col('#9b7f69'));
    const n=i%2===0?4:6;
    for(let j=0;j<n;j++)opening(c,f,w*(j+.5)/n,4.15,1.52,1.24,i*21+j,'hall');
    if(i===3){
      const tone=col('#727a7a');
      for(const u of [3.18,8.1,13.02,17.94]){
        plane(c.b,f,u-2.05,u+2.05,.06,3.17,.036,iron);
        skin(c.boards,f,u-1.88,u+1.88,.096,3.06,.059,tone,2.46,2.94);
        for(let j=-1;j<=1;j++){
          const l=u+j-.369;
          plane(c.detail,f,l-.044,l+.778,1.992,2.407,.073,iron);
          newtownPane(c.glass,f,l,l+.734,2.042,2.362,.087,19+j,'hall');
        }
        for(const x of [u-2,u+1.87])block(c.detail,f,x,x+.13,.08,3.16,.04,.16,zinc);
      }
      leaf(c,f,21.5,.169,1.17,iron,true);
      steps(c,f,21.5,.169,1.63,1.32);
    }else{
      for(let j=0;j<n;j++){
        const u=w*(j+.5)/n;
        if(i===2&&j===2){
          leaf(c,f,u,.176,1.24,iron,true);
          steps(c,f,u,.176,1.68,1.38);
        }else opening(c,f,u,1.13,1.52,1.42,i*13+j+17,'hall');
      }
    }
  }
  gable(c,fronts[1],fronts[0].length,h,1.38,b.roof,b.wall,{south:'#626f7d'});
  chimney(c,fronts[1],4.7,h+.89,-6.2,1.5,'#877162');
}

function canopyLogo(c,f,h){
  const w=f.length,u=w/2,r=Math.min(2.78,w*.22),s=r*.67;
  plane(c.b,f,0,w,h,h+.16,.018,ivory);
  plane(c.b,f,0,w,h+.16,h+.77,.019,red);
  c.b.quad(f.point(u-s,h+.13,.038),f.point(u+s,h+.13,.038),
    f.point(u+r,h+.77,.038),f.point(u-r,h+.77,.038),ivory);
  lettering(c.letters,f,'АЗС',u,h+.444,.083,2.056,.568,'#b51f2d');
  plane(c.detail,f,0,w,h-.068,h+.015,.035,zinc);
}

function dispenser(c,p,y,number){
  const F=p.map((_,i)=>faceAt(p,i,y));
  const m=F[0].length*.5,r=F[1].length*.5,high=number!==0;
  const f=F[0];
  // The access strips retain their grade. Follow it on the curb, but keep
  // the pump floor and the underside of the canopy level.
  const rim=(u,v)=>{
    const [a,,b]=f.point(u,0,-v);
    return c.at(a,b)-y+(high?.222:.184);
  };
  const top=rim(m,r)+.022,n=Math.ceil(r*2);
  const pt=(u,v,t)=>f.point(u,rim(u,v)+t,-v);
  const edge=(u,v,a,b)=>{
    c.b.quad(pt(u,v,-.348),pt(a,b,-.348),pt(a,b,-.061),pt(u,v,-.061),stone);
    c.detail.quad(pt(u,v,-.061),pt(a,b,-.061),pt(a,b,0),pt(u,v,0),ivory);
  };
  for(let j=0;j<n;j++){
    const v=2*r*j/n,b=2*r*(j+1)/n;
    c.b.quad(pt(0,v,0),pt(2*m,v,0),pt(2*m,b,0),pt(0,b,0),ivory);
    for(const u of [0,m*2])edge(u,v,u,b);
  }
  edge(0,0,m*2,0);edge(0,2*r,m*2,2*r);
  if(high){
    // Pillars lie in the physical island, not on either circulation lane.
    for(const d of [.43,r*2-.43]){
      const [a,,b]=f.point(m,top,-d),base=y+rim(m,d);
      shell(c.b,a,b,base-.089,y+4.637,.296,.296,ivory,12);
      shell(c.detail,a,b,base-.089,base+.178,.321,.321,zinc,12);
    }
    block(c.b,f,m-.131,m+.131,2.939,4.54,-r*2+.56,-.56,red);
    for(const side of [1,3]){
      const depth=-m+.164;
      const t=F[side],u=t.length/2;
      lettering(c.letters,t,String(number-(side===1?0:1)),u+1.317,3.678,depth,.396,.618);
      for(let i=0;i<3;i++)
        lettering(c.letters,t,['95','80','92'][i],u-1.49,4.229-.46*i,depth,.386,.321,'#eae3d3');
    }
  }
  const body=high?.665:.418,span=high?.779:.42;
  block(c.b,f,m-body*.5,m+body*.5,top-.16,top+1.722,-r-span,-r+span,ivory);
  block(c.detail,f,m-body*.53,m+body*.53,top+1.621,top+1.736,-r-span-.023,-r+span+.023,zinc);
  for(const side of [1,3]){
    const t=F[side],u=t.length*.5,d=-m+body*.5+.015;
    plane(c.detail,t,u-span+.051,u+span-.051,top+1.021,top+1.481,d,iron);
    plane(c.fine,t,u-span+.108,u+span-.108,top+1.163,top+1.422,d+.014,col('#97a39b'));
    plane(c.fine,t,u-span+.051,u+span-.051,top+.838,top+.9,d+.003,red);
    const length=high?2:1;
    for(let j=0;j<length;j++){
      const off=span-.087-.211*j;
      const end=t.point(u+off,top+1.15,d+.092);
      const tube=[t.point(u+off,top+1.584,d+.06),t.point(u+off+.186,top+1.24,d+.191),
        t.point(u+off+.165,top+.36,d+.211),t.point(u+off+.067,top+.132,d+.196),
        t.point(u+off-.105,top+.186,d+.159),t.point(u+off-.098,top+.866,d+.116),end];
      for(let k=1;k<tube.length;k++)beam(c.fine,tube[k-1],tube[k],.032,.032,iron);
      beam(c.detail,end,t.point(u+off-.058,top+.945,d+.088),.065,.089,j?red:col('#3d6249'));
    }
  }
}

function station(c,b,y){
  const {p}=b,{bottom}=foundation(c.at,p,y);
  const F=p.map((_,i)=>faceAt(p,i,y));
  for(const [i,f]of F.entries()){
    const w=f.length;
    wall(c,f,'plaster',bottom,.184,3.152,'#f6f6f1');
    plane(c.detail,f,0,w,2.86,3.117,.025,ivory);
    if(i===0){
      for(const u of [4.08,6.86])opening(c,f,u,.881,1.72,1.423,477+i+u,'shop');
      leaf(c,f,1.32,.183,1.24,ivory);
      steps(c,f,1.32,.183,1.8,1.03,{landing:.89});
    }else if(i===2){
      opening(c,f,2.51,1,1.28,1.26,21,'hall');
      opening(c,f,6.36,1,1.28,1.26,22,'hall');
    }else if(i===3)opening(c,f,w*.5,.933,1.38,1.39,25,'hall');
  }
  const w=F[0].length,d=F[1].length;
  block(c.b,F[0],-.235,w+.235,3.098,3.284,-d-.235,.235,red);
  block(c.b,F[0],-.297,w+.297,3.282,3.365,-d-.297,.297,zinc);
  // OSM roof 1156998804. Its west edge joins the operator's booth.
  const a=p[1],e=p[0],r=21.429,dir=[(e[1]-a[1])/-w,(e[0]-a[0])/w];
  const far=t=>[t[0]+r*dir[0],t[1]+r*dir[1]];
  const cover=[e,far(e),far(a),a],frame=faceAt(cover,0,y);
  block(c.b,frame,0,r,4.546,5.422,-w,0,ivory);
  for(let i=0;i<4;i++)canopyLogo(c,faceAt(cover,i,y),4.643);
  for(let j=0;j<=16;j++){
    const u=j*r/16;
    plane(c.fine,frame,Math.max(0,u-.011),Math.min(r,u+.011),5.344,5.423,.025,zinc);
    c.detail.quad(frame.point(u-.012,4.537),frame.point(u+.012,4.537),
      frame.point(u+.012,4.537,-w),frame.point(u-.012,4.537,-w),zinc);
  }
  for(const u of [2,8.52,15,19.3])for(const z of [2.1,w-2.1]){
    block(c.detail,frame,u-.42,u+.42,4.458,4.534,-z-.173,-z+.173,zinc);
    block(c.fine,frame,u-.391,u+.391,4.441,4.459,-z-.14,-z+.14,ivory);
  }
}

// Concrete curbs on the separate island east of the dispensers and the
// characteristic white posts along the shoulder of the station access.
function forecourt(cell){
  const x=-22259.37,z=603.8,c=cell(x,z),f=wallFrame([x,z],[x+1,z+.096],c.at(x,z));
  const pt=(u,v,h)=>{
    const [a,,b]=f.point(u,0,v);
    return [a,c.at(a,b)+h,b];
  };
  for(const [a,b] of [[[-.76,-6.6],[4.77,-6.6]],[[4.77,-6.6],[4.77,7.2]],
                     [[4.77,7.2],[-.76,7.2]],[[-.76,7.2],[-.76,1.4]],[[-.76,-1.4],[-.76,-6.6]]]){
    const n=Math.ceil(dist(a,b)/2.55);
    const curb=(k,off)=>pt(a[0]+(b[0]-a[0])*(k+off)/n,a[1]+(b[1]-a[1])*(k+off)/n,.156);
    for(let i=0;i<n;i++)beam(c.detail,curb(i,.009),curb(i,.991),.319,.305,ivory);
  }
  for(const u of [1.65,3.3])for(const v of [-4.2,1.1,4.3]){
    const [a,h,b]=pt(u,v,0);
    shell(c.detail,a,b,h-.061,h+.396,.454,.451,zinc,10);
    disc(c.detail,a,b,h+.404,.47,iron,10);
  }
  for(const v of [-4.82,4.8]){
    beam(c.detail,pt(3.17,v,0),pt(3.17,v,2.36),.079,.079,zinc);
    const [a,h,b]=pt(3.17,v,2.34);
    shell(c.detail,a,b,h,h+.128,.109,.109,stone,8);
    disc(c.detail,a,b,h+.138,.133,zinc,8);
  }
  for(const [px,pz] of [[-22244.8,637.3],[-22252.2,577.8],[-22312,584.6]]){
    const h=c.at(px,pz),P=[px,h+7.14,pz],Q=[px-.37,h+7.74,pz+.41];
    shell(c.detail,px,pz,h-.057,h+7.14,.124,.083,zinc,7);
    beam(c.detail,P,Q,.077,.077,zinc);
    beam(c.detail,Q,[px-.72,h+7.67,pz+.81],.23,.133,ivory);
  }
  for(let i=0;i<7;i++){
    const a=-22238.22-i*.813,b=676.7-i*4.43,h=c.at(a,b);
    shell(c.detail,a,b,h-.086,h+.824,.071,.071,iron,6);
    shell(c.detail,a,b,h+.823,h+.959,.078,.072,ivory,6);
    disc(c.detail,a,b,h+.961,.074,ivory,6);
  }
}

// The gables of the two wings pass the ends of the cross-bar. Its slopes
// extend to the intersection with each roof rather than stopping at a gap.
function kuchino(c,b,y){
  const {p,height:h}=b,{bottom,hi}=foundation(c.at,p,y);
  const face=p.map((_,i)=>faceAt(p,i,y)),base=Math.max(.41,hi+.127);
  const paint=col('#854840'),trim=col('#e0dccc');
  for(let i=0;i<face.length;i++){
    const f=face[i],w=f.length,mid=w/2;
    wall(c,f,'plaster',bottom,base,h,b.wall);
    for(const u of [.08,w-.259]){
      plane(c.detail,f,u,u+.156,base,h-.08,.04,trim);
      if(w>10)beam(c.fine,f.point(u+.12,base,.18),f.point(u+.12,h,.18),.09,.09,zinc);
    }
    if(w<3.6)continue;
    const entry=i===7||i===10||i===1;
    const n=entry?2*Math.floor((w-3)/6.45)+1:Math.max(2,Math.floor(w/3.34));
    for(let j=0;j<n;j++){
      const u=w*(j+.5)/n;
      if(entry&&j===(n-1)/2){
        leaf(c,f,mid,base,1.55,col('#49635b'),true);
        steps(c,f,mid,base,2.13,2.07,{landing:1.06,rails:'#566258'});
        if(i===7)label(c,f,mid+1.27,base+1.967,.104,'32',.41,.259);
      }else{
        const fw=i===9||i===2||i===6?1.429:1.817;
        opening(c,f,u,base+.832,fw,1.808,31*i+j,'hall',trim);
      }
    }
  }
  const pitch=.294;
  for(const i of [1,7]){
    const f=face[i],d=face[i+1].length;
    gable(c,f,d,h,d*pitch/2,paint,b.wall);
    for(const offset of [2.1,f.length-2.62]){
      const side=i===7?1:-1;
      const point=(u,v)=>f.point(u,h+pitch*(d*.5-Math.abs(v-d*.5))+.029,-v);
      const v=d*.5;
      // Silver sheet repairs near the two ridge ends.
      c.slate.quad(point(offset-.331,v),point(offset+.331,v),
        point(offset+.331,v+side*4.62),point(offset-.331,v+side*4.62),zinc);
    }
    const u=i===1?24.6:21.3;
    chimney(c,f,u,h+pitch*d*.32,-d*.595,1.36,'#866b58');
    chimney(c,f,u+1.27,h+pitch*d*.32,-d*.591,1.17,'#ae9a80');
  }
  const bridge=face[4];
  // The inner junction is measured perpendicular to the cross-bar.
  const span=Math.abs((p[11][0]-p[4][0])*bridge.nx+(p[11][1]-p[4][1])*bridge.nz);
  gable(c,bridge,span,h,span*pitch/2,paint,b.wall,{eave:.27,verge:0,overlap:span*.5});
}

// The roadside house near Timkino has an open gable frame over the end
// porch and a continuous V-braced railing along the highway façade.
function roadside(c,b,y){
  const {p}=b,F=p.map((_,i)=>faceAt(p,i,y)),front=F[0],end=F[1],L=front.length,D=end.length;
  const {bottom,hi}=foundation(c.at,p,y),deck=Math.max(.33,.166+hi),h=deck+2.99;
  const cap=col('#b48a54'),sides=col('#844d31'),cream=col('#ede2c1');
  const u0=1.64,porch=3.009,side=1.82;
  for(let i=0;i<4;i++){
    const f=F[i],w=f.length;
    wall(c,f,i===3?'plaster':'log',bottom,deck,h,i===3?'#eeeae3':b.wall);
    for(const u of [.02,w-.127])block(c.detail,f,u,u+.105,deck,h,0,.078,oak);
  }
  // A lower white service bay at the western end.
  skin(c.plaster,front,0,u0,deck,h,.009,ivory);
  opening(c,front,.762,deck+.832,.809,1.18,51,'hall');
  for(const x of [4.71,10.51,13.331])opening(c,front,x,deck+.837,1.323,1.294,53+x,'room',cream);
  for(const x of [2.12,5.99,11.16])opening(c,F[2],x,deck+.961,1.23,1.18,77+x,'room',cream);
  for(const x of [1.31,D-1.46])opening(c,end,x,deck+.804,1.197,1.336,11+x,'room',cream);
  const mid=D*.47;
  leaf(c,end,mid,deck,1.24,cream);
  c.detail.face(end.point(mid-1,deck+2.205,.092),end.point(mid+1,deck+2.205,.092),
    end.point(mid,deck+2.62,.092),cream);
  const fore=wallFrame(xz(front.point(0,0,side)),xz(front.point(L,0,side)),y);
  const span=D+side+.38;
  gable(c,fore,span,h,1.675,'#813932','#986e43',{start:u0,end:L+porch,closing:L,verge:.289,eave:.245});
  skin(c.boards,front,u0,L,h-.015,h+side*3.35/span,.001,b.wall);
  skin(c.boards,F[2],0,L-u0,h-.015,h+.38*3.35/span,.001,b.wall);
  block(c.b,front,-.161,u0+.05,h-.107,h+.052,-D-.176,.13,col('#874937'));
  const platform=(f,l,r,d)=>{
    block(c.b,f,l,r,bottom,deck-.092,0,d,col('#665340'));
    block(c.detail,f,l-.05,r+.05,deck-.093,deck,0,d+.045,cap);
    for(let v=.147;v<d;v+=.161)
      c.fine.quad(f.point(l,deck+.005,v),f.point(r,deck+.005,v),
        f.point(r,deck+.005,v+.01),f.point(l,deck+.005,v+.01),oak);
    c.collision.flight(f,l,r,d,.29,deck,0,1);
  };
  platform(front,u0,L,side);
  platform(end,-side,D+.38,porch);
  const outside=wallFrame(xz(end.point(0,0,porch)),xz(end.point(D,0,porch)),y);
  steps(c,outside,mid,deck,1.93,1.94,{landing:.531,deck:'#96734d',edge:'#b69165',rails:'#654024'});
  const balustrade=(f,line,d,gap)=>{
    const low=deck+.086,high=deck+1.047;
    const point=(u,v)=>f.point(u,v,d);
    for(let i=0;i<line.length;i++){
      const x=line[i];
      block(c.detail,f,x-.075,x+.075,deck,h-.074,d-.078,d+.078,sides);
      if(!i||i===gap)continue;
      const prev=line[i-1],m=(x+prev)*.5;
      beam(c.b,point(prev,high),point(x,high),.114,.122,oak);
      beam(c.b,point(prev,low),point(x,low),.125,.146,sides);
      beam(c.detail,point(prev,high-.058),point(m,low),.099,.118,oak);
      beam(c.detail,point(x,high-.058),point(m,low),.099,.118,oak);
    }
    beam(c.b,point(line[0],h-.076),point(line.at(-1),h-.076),.167,.161,cap);
    const close=(a,b)=>c.collision.insert([[
      xz(f.point(a,0,d-.073)),xz(f.point(b,0,d-.073)),
      xz(f.point(b,0,d+.073)),xz(f.point(a,0,d+.073))]]);
    close(line[0],gap?line[gap-1]:line.at(-1));
    if(gap)close(line[gap],line.at(-1));
  };
  balustrade(front,[u0,3.794,6,8.252,10.52,12.789,L,L+porch],side);
  balustrade(end,[-side,.334,mid-1.003,mid+1.003,D-.7,D+.38],porch,3);
  balustrade(F[2],[-porch,-1.47,0],.38);
  const ridge=D*.5-(side-.38)*.5;
  const apex=outside.point(ridge,h+1.593,.032);
  for(const u of [-side,D+.38]){
    beam(c.b,apex,outside.point(u,h,.032),.145,.151,oak);
    const j=(ridge+u)*.5;
    beam(c.detail,outside.point(ridge,h,.032),outside.point(j,h+.758,.032),.102,.11,sides);
  }
  beam(c.detail,outside.point(ridge,h,.032),apex,.106,.11,sides);
}

// The two 2017 views look respectively at the SW and SE walls.
function turnHomestead(c,b,y){
  const [x0,z0]=b.p[3], [x1,z1]=b.p[2], w=Math.hypot(x1-x0,z1-z0);
  const a=(x1-x0)/w,s=(z1-z0)/w;
  const world=([x,h,z])=>[x0+a*x-s*z,y+h,z0+s*x+a*z];
  const ring=[[turnPlan.barnEnd,turnPlan.barnBack],[0,turnPlan.barnBack],[0,turnPlan.barnFront],[turnPlan.barnEnd,turnPlan.barnFront]];
  c.collision.insert([ring.map(([x,z])=>xz(world([x,0,z])))]);
  andryukovo((_,material,p,q,r,color,uv)=>{
    const broad=material==='glass'||Math.max(...[0,1,2].map(i=>Math.max(p[i],q[i],r[i])-Math.min(p[i],q[i],r[i])))>.54;
    const batch=broad?c.b:c.detail;
    if(uv&&['vertical','horizontal','barn','roof'].includes(material)){
      // Orient the shared municipal grain individually for each plank.
      c.boards.face(world(p),world(q),world(r),color,uv.map(([u,v])=>material==='roof'?[v*1.6,u*.071]:[u*1.13,v*.47]));
    }else batch.face(world(p),world(q),world(r),color);
  },true);
}
export function detail(cell,ground,context,plan){
  const booth=plan.buildings.find(b=>b.id==='1156998803');
  const level=booth&&ground.heightAt(...middle(booth.p));
  for(const [kind,points,height,colour]of plan.fences){
    if(kind==='wire'&&colour==='#234b42')clinicFence(cell,points,height);
    if(kind!=='custom')continue;
    if(height>1)storageWall(cell,points,height);
    else stoneWall(cell(...points[0]),points);
  }
  for(const b of plan.buildings){
    if(!b.custom)continue;
    const [x,z]=middle(b.p),c=cell(x,z),y=c.at(x,z);
    switch(b.id){
      case 'bo1':
      case 'bo2':
      case 'bo9': borisovoPair(c,b,y); break;
      case 'kus19': kushmaHipped(c,b,y); break;
      case 'braz1': blueManor(c,b,y); break;
      case 'andOldTurn': turnHomestead(c,b,y); break;
      case 'andOldTurnStore': break; // The connected yard shares the house datum.
      case 'and1': westRedHouse(c,b,y); break;
      case 'and2': southBlueHouse(c,b,y); break;
      case 'and3': pairedHouse(c,b,y); break;
      case 'and34': cornerHouse(c,b,y); break;
      case 'gla1':
      case 'gla2': glazunovoPair(c,b,y); break;
      case 'bra1':
      case 'bra5': braginoRow(c,b,y); break;
      case 'gla3': glazunovoHouse(c,b,y); break;
      case 'tim1': timkinoHouse(c,b,y); break;
      case 'timOldHall': farmHall(c,b,y,true); timkinoYard(cell); break;
      case 'shOldFarm': upperFarm(c,b); break;
      case 'glaOldHall': farmHall(c,b,y,false); break;
      case '137896669': kuchino(c,b,y); break;
      case 'ku63': clinic(c,b,y); break;
      case 'roadHouse': roadside(c,b,y); break;
      case 'oilDrop': monument(c,b.p,y); break;
      case '1156998801': service(c,b,y); break;
      case '1156998803': station(c,b,y); forecourt(cell); break;
      case 'pumpA': dispenser(c,b.p,level??y,2); break;
      case 'pumpB': dispenser(c,b.p,level??y,4); break;
      case 'pumpC': dispenser(c,b.p,y,0); break;
    }
  }
  for(const [i,p] of plan.solids.entries())stack(cell(...middle(p)),p,i);
  // Rows of small light squares in two of the western garden plots.
  if(plan.buildings.some(h=>h.id==='and1'))andryukovoHives(cell);
  if(plan.buildings.some(h=>h.id==='kus12'))kushmaPool(cell);
  if(plan.buildings.some(h=>h.id==='1030332180'))kuchinoPonds(cell);
}

// Low coursed stone wall with a pale coping along the turnout.
function stoneWall(c,points){
  const colors=['#ad9f89','#928979','#c2b49e','#aea18c','#b5ab98'].map(col);
  for(let i=1;i<points.length;i++){
    const f=wallFrame(points[i-1],points[i],0),w=f.length;
    const n=Math.ceil(w/1.41);
    const at=(u,h,d=0)=>{
      const [x,,z]=f.point(u,0,d);
      return [x,c.at(x,z)+h,z];
    };
    for(let k=0;k<n;k++){
      const a=w*k/n,b=w*(k+1)/n;
      for(const side of [-1,1]){
        const d=side*.178;
        c.b.quad(at(a,-.17,d),at(b,-.17,d),at(b,.491,d),at(a,.491,d),stone);
        c.b.quad(at(a,.48,side*.21),at(b,.48,side*.21),at(b,.562,side*.21),at(a,.562,side*.21),ivory);
      }
      c.b.quad(at(a,.562,-.21),at(b,.562,-.21),at(b,.562,.21),at(a,.562,.21),ivory);
    }
    for(const u of [0,w])
      c.b.quad(at(u,-.13,-.186),at(u,-.13,.186),at(u,.562,.186),at(u,.562,-.186),zinc);
    for(let row=0;row<4;row++){
      const pitch=.483+row*.056;
      for(let j=0;j<Math.ceil(w/pitch)+1;j++){
        const u=(j-.51*(row%2))*pitch;
        const a=Math.max(0,u+.008),b=Math.min(w,u+pitch-.008);
        if(b-a<.023)continue;
        const t=.012+.117*row,s=t+.108,fill=colors[(j+7*i+2*row)%colors.length];
        for(const d of [-.192,.192])
          c.fine.quad(at(a,t,d),at(b,t,d),at(b,s,d),at(a,s,d),fill);
      }
    }
  }
}

// On the southern clearing the two slopes have different coverings.
// The small vestibule and the principal room share the western gable.
function glazunovoHouse(c,b,y){
  const {p}=b,fs=p.map((_,i)=>faceAt(p,i,y)),front=fs[3];
  const {bottom,hi}=foundation(c.at,p,y),deck=Math.max(.41,hi+.128),eave=deck+2.83;
  const blue=col('#96b9b3'),cream=col('#f4ebce'),paint=col(b.wall);
  for(const [i,f]of fs.entries()){
    wall(c,f,i===3?'boards':'log',bottom,deck,eave,paint);
    const w=f.length;
    for(const u of [.108,w-.108])block(c.detail,f,u-.086,u+.086,deck,eave,.018,.127,cream);
    for(const u of i===3?[1.74,3.49,8.57]:i===0?[2.22,4.33,7.22]:i===2?[2.67,7.55]:[4.86]){
      const sill=deck+.821;
      opening(c,f,u,sill,.963,1.3,i*37+u,'room',cream);
      for(const side of [-1,1]){
        const x=u+side*.562;
        block(c.detail,f,x-.056,x+.056,sill-.116,sill+1.378,.045,.137,blue);
      }
      block(c.detail,f,u-.66,u+.66,sill+1.36,sill+1.477,.048,.13,blue);
      block(c.fine,f,u-.713,u+.713,sill+1.467,sill+1.54,.037,.18,cream);
      block(c.fine,f,u-.647,u+.647,sill-.163,sill-.09,.048,.15,cream);
    }
  }
  const w=front.length,u=w*.5;
  leaf(c,front,u,deck,.955,blue);
  steps(c,front,u,deck,1.78,1.72,{deck:'#87684c',edge:'#a2805b',landing:.904,rails:'#6e5c4d'});
  const l=u-1.05,r=u+1.05;
  for(const x of [l+.055,r-.055]){
    block(c.detail,front,x-.055,x+.055,deck-.105,eave-.366,1.02,1.134,timber);
    beam(c.fine,front.point(x,eave-.866,1.07),front.point(x,eave-.315,.46),.071,.081,oak);
  }
  const cap=(x,d)=>front.point(x,eave-.208-d*.157,d);
  c.b.quad(cap(l,0),cap(r,0),cap(r,1.36),cap(l,1.36),col('#89352c'));
  beam(c.detail,cap(l,1.34),cap(r,1.34),.076,.089,cream);
  gable(c,fs[0],w,eave,2.715,b.roof,'#906745',{south:'#b3b4af'});
  const windowY=eave+.253;
  opening(c,front,u,windowY,.69,.918,345,'room',cream);
  for(const i of [0,2]){
    const f=fs[i];
    block(c.detail,f,0,f.length,eave-.142,eave-.061,.055,.13,cream);
  }
  chimney(c,fs[0],5.79,eave+1.61,-4.04,1.81,'#ab7760');
}

// The 66-metre roof and side annex can be measured on several older
// snapshots. The vents, masonry and western fold are reconstructed.
function farmHall(c,b,y,timkino){
  const {p}=b,fs=p.map((_,i)=>faceAt(p,i,y)),{bottom,hi}=foundation(c.at,p,y);
  const deck=Math.max(hi+.099,.165),eave=deck+(timkino?3.76:3.34),rise=timkino?2.342:1.958,D=fs[1].length;
  const chalk=col('#d4c6b1'),oxide=col('#823f31'),wood=col('#786654');
  for(const [i,f]of fs.entries()){
    const w=f.length;
    wall(c,f,'brick',bottom,deck,eave,col(b.wall));
    if(i%2){
      const u=w/2;
      plane(c.b,f,u-2.32,u+2.32,deck-.029,deck+3.14,.038,shadow);
      for(const side of [-1,1]){
        const x=u+1.116*side;
        skin(c.boards,f,x-1.083,x+1.083,deck+.035,deck+3.06,.066,wood);
        for(const h of [.46,2.68])block(c.detail,f,x-1.08,x+1.08,deck+h,deck+h+.11,.072,.123,iron);
        beam(c.detail,f.point(x-1.03*side,deck+.56,.118),f.point(x+1.03*side,deck+2.68,.118),.11,.092,oak);
        block(c.fine,f,x-side*.945-.046,x-side*.945+.046,deck+1.14,deck+1.41,.12,.192,iron);
      }
      block(c.detail,f,u-2.67,u+2.67,deck+3.16,deck+3.262,.05,.79,zinc);
      for(const x of [1.62,w-1.62])opening(c,f,x,deck+1.44,1.08,.916,i*37,'hall',chalk);
      continue;
    }
    const bays=timkino?14:12;
    for(let j=0;j<bays;j++){
      const x=(j+.5)*w/bays;
      if(i===0&&Math.abs(x-w*.51)<(timkino?8.42:4.9))continue;
      if(i===2&&(j===3||j===9)){
        skin(c.boards,f,x-1.1,x+1.1,deck,deck+2.47,.064,wood);
        for(const g of [-.93,0,.93])block(c.detail,f,x+g-.038,x+g+.038,deck,deck+2.49,.074,.117,oak);
        plane(c.detail,f,x-1.29,x+1.29,deck+2.47,deck+2.61,.084,zinc);
      }else{
        const lo=deck+1.47;
        plane(c.b,f,x-1.13,x+1.13,lo-.073,lo+1.09,.029,chalk);
        plane(c.b,f,x-1.04,x+1.04,lo,lo+1.01,.053,glass);
        for(const u of [-.534,0,.534])plane(c.detail,f,x+u-.035,x+u+.034,lo,lo+1.01,.071,wood);
        plane(c.detail,f,x-1.05,x+1.05,lo+.56,lo+.622,.078,wood);
        block(c.detail,f,x-1.14,x+1.14,lo-.092,lo-.018,.046,.196,stone);
      }
    }
    for(let j=0;j<=bays;j++){
      const u=.19+(w-.38)*j/bays;
      block(c.detail,f,u-.187,u+.187,deck-.1,eave-.012,.017,.188,chalk);
    }
  }
  gable(c,fs[0],D,eave,rise,b.roof,'#82715d',{eave:.418,verge:.32,south:timkino?'#8d8b89':'#9c4636'});
  if(timkino){
    // Lighter replacement roof sheets across the middle of the long hall.
    const f=fs[0],pt=(x,k)=>f.point(x,eave+rise*(1-Math.abs(2*k-1))+.036,-D*k);
    for(const [a,b]of [[26.51,28.61],[37.81,44.98],[55.36,57.03]]){
      for(const side of [0,1])c.detail.quad(pt(a,side),pt(b,side),pt(b,.5),pt(a,.5),ivory);
    }
  }
  for(const u of timkino?[8.75,24.42,58.75,72.99]:[10.91,32.55,53.93]){
    const f=fs[0],v=-D*.5,top=eave+rise+1.12;
    block(c.b,f,u-.429,u+.429,eave+rise-.33,top,v-.39,v+.39,wood);
    block(c.detail,f,u-.45,u+.45,top-.369,top,v-.41,v+.41,shadow);
    for(const dh of [-.332,-.207,-.082])block(c.fine,f,u-.471,u+.471,top+dh,top+dh+.06,v-.43,v+.43,zinc);
    block(c.b,f,u-.655,u+.655,top,top+.11,v-.566,v+.566,timkino?iron:oxide);
  }
}

function andryukovoHives(cell){
  const roofs=[ivory,zinc,col('#557fa2')],boxes=['#5795ac','#bd9c5f','#adc4b9','#747f66'].map(col);
  for(const [x,z,n,dx,dz]of [[61.62,451.16,3,2.89,-.54],[61.97,454.36,3,2.71,-.62],
      [62.62,457.91,3,2.82,-.57],[287.02,399.52,4,2.92,.49],[286.23,402.85,5,2.95,.49],
      [307.45,407.11,4,2.57,.73],[306.76,410.02,4,2.61,.67]]){
    for(let j=0;j<n;j++){
      const a=x+j*dx-40080,b=z+j*dz+5300,c=cell(a,b);
      const f=wallFrame([a+.31,b+.1*dz],[a-.31,b-.1*dz],c.at(a,b));
      const h=j%3===1?.778:.875;
      for(const u of [.07,.55])block(c.fine,f,u-.031,u+.031,-.14,.241,-.49,-.036,oak);
      block(c.detail,f,.018,.602,.21,h,-.499,.038,boxes[(j+n)%4]);
      block(c.detail,f,-.05,.67,h,h+.064,-.545,.096,roofs[(j+n)%3]);
      block(c.fine,f,.148,.472,.263,.294,.038,.177,ivory);
      plane(c.fine,f,.156,.464,.296,.327,.041,shadow);
    }
  }
}

// The yard occupies the southern half of this long, narrow roof.
// A windowed porch and high barn doors break up the east elevation.
function timkinoHouse(c,b,y){
  const {p}=b,fs=p.map((_,i)=>faceAt(p,i,y)),front=fs[1],w=front.length,d=fs[0].length;
  const {bottom,hi}=foundation(c.at,p,y),deck=Math.max(.38,hi+.123),eave=deck+2.86;
  const wood=col('#866342'),dark=col('#65472e'),teal=col('#749589'),paint=col('#e5dfc7');
  for(const [i,f]of fs.entries()){
    wall(c,f,i===2?'boards':'log',bottom,deck,eave,i===2?wood:col(b.wall));
    for(const u of [.075,f.length-.075])block(c.detail,f,u-.079,u+.079,deck,eave,.008,.101,wood);
    if(i%2){
      const a=i===1?w*.5+.795:0,t=i===1?w:w*.5-.795;
      skin(c.boards,f,a,t,deck,eave,.014,wood);
      for(const x of [a+.094,t-.089])block(c.detail,f,x-.06,x+.06,deck,eave,.021,.122,dark);
      block(c.detail,f,0,w,eave-.178,eave-.053,.074,.144,teal);
    }
    for(const u of i===1?[1.58,3.94,6.24]:i===3?[2.35,11.27,14.43,16.54]:[]){
      const l=u-.57,r=u+.57,base=deck+.83;
      opening(c,f,u,base,1.01,1.315,11+u,'room',paint);
      for(const x of [l,r])block(c.detail,f,x-.072,x+.072,base-.14,base+1.47,.026,.124,teal);
      block(c.detail,f,l-.11,r+.11,base-.134,base-.073,.062,.187,paint);
      block(c.detail,f,l-.085,r+.085,base+1.339,base+1.509,.051,.127,teal);
      block(c.detail,f,l-.14,r+.14,base+1.509,base+1.575,.034,.17,paint);
      for(const t of [-.315,0,.315]){
        const x=u+t,cy=base+1.424;
        c.fine.quad(f.point(x-.085,cy,.132),f.point(x,cy+.064,.132),
          f.point(x+.085,cy,.132),f.point(x,cy-.064,.132),paint);
      }
    }
  }
  // Paired timber doors and a small hayloft shutter.
  for(const center of [12.03,13.95]){
    const a=center-.95,r=center+.95;
    block(c.b,front,a-.019,r+.019,deck-.287,eave-.188,.014,.062,shadow);
    skin(c.boards,front,a,r,deck-.268,eave-.25,.086,dark);
    for(const h of [deck+.041,eave-.587])block(c.detail,front,a,r,h,h+.085,.076,.129,wood);
    const side=center<13?1:-1;
    beam(c.detail,front.point(center+.888*side,deck+.155,.116),
      front.point(center-.887*side,eave-.6,.116),.1,.079,wood);
    block(c.fine,front,center+side*.828-.03,center+side*.828+.03,deck+.82,deck+1.11,.116,.173,iron);
  }
  block(c.detail,front,10.87,15.11,eave-.264,eave-.134,.04,.51,zinc);
  const u=w*.5,l=u-1.069,r=u+1.069,cap=deck+2.46;
  leaf(c,front,u,deck,.938,teal);
  for(const x of [l,r]){
    block(c.detail,front,x-.061,x+.061,deck-.104,cap,.948,1.071,teal);
    block(c.detail,front,x-.052,x+.052,deck,deck+.81,.005,1.024,wood);
    block(c.detail,front,x-.057,x+.057,deck+.845,cap-.187,.018,1.027,glass);
    for(const d of [.052,.35,.687,1.019])
      block(c.fine,front,x-.084,x+.084,deck+.808,cap-.104,d-.026,d+.027,paint);
    for(const h of [deck+.819,cap-.537,cap-.163])
      block(c.fine,front,x-.094,x+.094,h,h+.055,.014,1.029,paint);
  }
  steps(c,front,u,deck,2.2,1.89,{deck:'#886445',edge:'#a58162',landing:1.13});
  block(c.b,front,l-.163,r+.163,cap-.149,cap-.044,-.047,1.356,col('#836759'));
  block(c.detail,front,l-.146,r+.146,cap-.218,cap-.118,1.247,1.336,teal);
  gable(c,front,d,eave,2.64,b.roof,'#896b53',{south:'#696560'});
  chimney(c,front,5.05,eave+1.91,-4.46,1.7,'#956451');
}

function timkinoYard(cell){
  // Wrapped bales on the open triangle at the approach to the old hall.
  const colors=['#d1d5ce','#e7e3d4','#d3dddc'].map(col);
  for(let row=0;row<4;row++){
    const count=[7,9,16,11][row];
    for(let i=0;i<count;i++){
      const x=-39660+607.7+row*1.793+i*.603;
      const z=6090+460.1+i*1.849-row*.33;
      const c=cell(x,z),h=c.at(x,z),tone=colors[(row+i)%3];
      shell(c.detail,x,z,h-.152,h+1.09,.83,.819,tone,9);
      shell(c.detail,x,z,h+1.09,h+1.19,.819,.694,tone,9);
      disc(c.detail,x,z,h+1.19,.695,tone,9);
    }
  }
}

// Walls follow the drive openings cut in the plan, including pedestrian collision.
function storageWall(cell,points,height){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],f=wallFrame(a,b,0),n=Math.ceil(f.length/4);
    const c=cell(...a);
    const pt=(u,h,d)=>{
      const [x,,z]=f.point(u,0,d);
      return [x,c.at(x,z)+h,z];
    };
    for(let j=0;j<n;j++){
      const l=f.length*j/n,r=f.length*(j+1)/n;
      for(const k of [-.121,.121]){
        c.b.quad(pt(l,-.14,k),pt(r,-.14,k),pt(r,height,k),pt(l,height,k),stone);
      }
      c.b.quad(pt(l,height,-.121),pt(r,height,-.121),pt(r,height,.121),pt(l,height,.121),zinc);
    }
    for(let j=0;j<=n;j++){
      const u=f.length*j/n,h=pt(u,0,0)[1];
      block(c.detail,f,u-.067,u+.067,h-.126,h+height+.019,-.139,.139,col('#66675d'));
    }
  }
}

// Compound roofs distinguish the first three courts of Golubyata, the long
// scarlet house farther down the same lane and the western cluster of
// Bragino. The eaves and roof breaks follow the shadows and ridges. Window
// spacing and timber cladding are interpretations where there is no street view.
function homestead(c,b,y){
  const fs=b.p.map((_,i)=>faceAt(b.p,i,y));
  const {hi,bottom}=foundation(c.at,b.p,y),deck=Math.max(.35,hi+.114),W=fs[0].length,D=fs[1].length;
  const pt=(x,z,h)=>fs[0].point(x,h,-z);
  const edge=(x,z,X,Z)=>wallFrame(xz(pt(x,z,0)),xz(pt(X,Z,0)),y);
  function rect(x,z,X,Z){
    return [edge(x,z,X,z),edge(X,z,X,Z),edge(X,Z,x,Z),edge(x,Z,x,z)];
  }
  const trim=col(b.trim||'#f4eddf');
  function side(f,h,spots=[],kind=b.finish||'boards',paint=b.wall,w=1.18){
    wall(c,f,kind,bottom,deck,h,col(paint));
    const l=f.length;
    for(const u of [.095,l-.095])block(c.detail,f,u-.062,u+.062,deck,h,.043,.102,trim);
    for(const spot of spots){
      const [u,level=0,size=w]=Array.isArray(spot)?spot:[spot];
      const sill=deck+.792+level*2.555;
      opening(c,f,u,sill,size,1.32,Math.round(l*113+u*47+level),'room',trim);
      for(const a of [-1,1]){
        const x=u+a*(size*.5+.097);
        block(c.detail,f,x-.039,x+.039,sill-.12,sill+1.41,.039,.125,trim);
      }
      block(c.detail,f,u-size*.5-.17,u+size*.5+.17,sill+1.38,sill+1.479,.053,.164,trim);
      block(c.fine,f,u-size*.5-.203,u+size*.5+.203,sill+1.455,sill+1.515,.047,.206,trim);
      if(kind==='log'){
        for(const s of [-1,1]){
          const x=u+s*(size*.5+.097);
          block(c.fine,f,x-.051,x+.051,sill-.207,sill+.016,.085,.139,col('#628e88'));
        }
      }
    }
  }
  function entrance(shade=true){
    const f=fs[b.front],u=f.length/2;
    leaf(c,f,u,deck,1.015,oak,shade);
    steps(c,f,u,deck,1.792,b.porch||1.761,{deck:'#886956',edge:'#ba946e',landing:.85,rails:'#6e604f'});
  }
  function hip(x,z,X,Z,h,rise,tone,axis=0,q=.358){
    const w=X-x,d=Z-z,f=rect(x,z,X,Z)[axis],l=f.length,k=axis===0?d:w;
    const a=-q,t=l+q,m=Math.min(k*.47,l*.451),r=k/2;
    const A=f.point(a,h,q),B=f.point(t,h,q),C=f.point(t,h,-k-q),E=f.point(a,h,-k-q);
    const M=f.point(m,h+rise,-r),N=f.point(l-m,h+rise,-r),roof=col(tone);
    const dl=Math.hypot(r+q,rise)/2.67;
    const uv=[[a/2.5,0],[t/2.5,0],[(l-m)/2.5,dl],[m/2.5,dl]];
    for(const [u,v,i,j]of [[A,B,M,N],[E,C,M,N]]){
      c.slate.quad(u,v,j,i,roof,uv);
      beam(c.detail,u,v,.094,.111,trim);
      beam(c.detail,u,i,.077,.084,roof);
      beam(c.detail,v,j,.077,.084,roof);
    }
    for(const [u,v,j]of [[A,E,M],[B,C,N]]){
      c.slate.face(u,v,j,roof,[[0,0],[(k+2*q)/2.51,0],[(k+2*q)/5.02,dl]]);
      beam(c.detail,u,v,.095,.111,trim);
    }
    beam(c.detail,M,N,.108,.116,roof);
  }
  function shelter(f,d,h,rise,tone,sides=[0,1],q=.238){
    const a=-q,t=f.length+q,r=d+.118;
    const p=(u,k)=>f.point(u,h+rise*k/d,-k);
    const shade=col(tone);
    c.slate.quad(p(a,-q),p(t,-q),p(t,r),p(a,r),shade,
      [[a/2.54,0],[t/2.54,0],[t/2.54,d/2.61],[a/2.54,d/2.61]]);
    beam(c.detail,p(a,-q),p(t,-q),.087,.11,trim);
    for(const i of sides){
      const u=f.length*i;
      c.boards.face(p(u,0),p(u,d),f.point(u,h,-d),col(b.gable||b.wall),
        [[0,0],[d/2.56,rise/2.53],[d/2.56,0]]);
      const x=i?t:a;
      beam(c.detail,p(x,-q),p(x,r),.092,.107,trim);
    }
  }
  return {fs,W,D,deck,pt,side,edge,rect,hip,shelter,entrance,trim};
}

// Blue roof, western Bragino. The SW corner has an open recessed gallery
// under a stepped edge; the east slope has a projecting cross gable.
function blueManor(c,b,y){
  const {fs,W,D,deck,pt,side,edge,rect,entrance,trim}=homestead(c,b,y);
  const e=deck+3.04,top=e+3.67,pale=col('#d7c59c');
  const notch=3.42,back=D-2.78;
  side(fs[0],e,[2.61,5.14,9.74]);
  side(fs[1],e,[2.84,5.5,[9,0,1.84],[11.49,0,1.84],15.42,18.35]);
  side(edge(W,D,notch,D),e,[2.48,5.01,7.11]);
  side(edge(notch,D,notch,back),e,[1.48]);
  side(edge(notch,back,0,back),e,[1.56]);
  side(edge(0,back,0,0),e,[2.3,5.07,10.14,12.24,16.11]);
  entrance(true);
  const roof=col(b.roof),h=(x,z)=>pt(x,z,top-(top-e)*Math.abs(1-2*x/W));
  const low=-.462,high=W+.462,l=-.389,r=D+.389,m=W/2;
  function sheet(a,t,x,X){
    c.slate.quad(h(x,a),h(x,t),h(X,t),h(X,a),roof,[[a/2.56,0],[t/2.56,0],[t/2.56,Math.abs(X-x)/2.56],[a/2.56,Math.abs(X-x)/2.56]]);
    beam(c.detail,h(x,a),h(x,t),.092,.135,trim);
    for(let z=a+.236;z<t;z+=1.22)beam(c.fine,h(x,z),h(X,z),.027,.044,roof);
  }
  sheet(l,r,high,m);sheet(l,back+.36,low,m);
  sheet(back+.36,r,notch-.33,m);
  beam(c.detail,h(low,back+.36),h(notch-.33,back+.36),.094,.094,trim);
  beam(c.detail,h(m,l),h(m,r),.116,.11,roof);
  for(const z of [0,D]){
    const a=z?notch:0;
    c.boards.quad(pt(a,z,e),h(a,z),h(m,z),pt(m,z,e),pale,
      [[0,0],[0,(top-e)*a*2/W/2.5],[(m-a)/2.5,(top-e)/2.5],[(m-a)/2.5,0]]);
    c.boards.face(pt(m,z,e),h(m,z),h(W,z),pale,[[0,0],[0,(top-e)/2.5],[m/2.5,0]]);
    const f=z?fs[2]:fs[0];
    for(const x of [m-.81,m+.81])opening(c,f,x,e+.491,1.132,1.304,31+x,'room',trim);
    beam(c.detail,h(m,z?r:l),h(high,z?r:l),.135,.124,trim);
    beam(c.detail,h(m,z?r:l),h(z?notch-.33:low,z?r:l),.135,.124,trim);
  }
  c.boards.quad(pt(notch,back,e),pt(notch,D,e),h(notch,D),h(notch,back),pale,
    [[0,0],[1,0],[1,1],[0,1]]);
  c.boards.face(pt(0,back,e),pt(notch,back,e),h(notch,back),pale,[[0,0],[1.31,0],[1.31,.79]]);
  const porch=edge(0,back,notch,back);
  block(c.detail,porch,0,notch,deck-.19,deck-.011,-2.79,0,timber);
  for(const x of [.12,notch-.126])block(c.detail,porch,x-.075,x+.075,deck-.061,e-.351,-2.75,-2.58,trim);
  const cap=edge(notch,D,0,D);
  const A=cap.point(-.12,e-.33,.196),B=cap.point(notch+.26,e-.33,.196);
  c.b.quad(A,B,cap.point(notch+.26,e+.01,-2.88),cap.point(-.12,e+.01,-2.88),zinc);
  beam(c.detail,A,B,.086,.107,trim);
  for(let u=.1;u<notch;u+=.214)block(c.fine,cap,u-.028,u+.028,deck,deck+.931,-.171,-.112,trim);
  block(c.detail,cap,.04,notch,deck+.915,deck+1,-.204,-.085,oak);
  const x=W+.664,z=10.46,w=3.48,peak=e+2.917,X=W-(peak-e)/(top-e)*m;
  for(const s of [-1,1]){
    const a=pt(x,z+s*w,e-.104),t=pt(x,z,peak),k=pt(X,z,peak),j=pt(W,z+s*w,e+.053);
    c.slate.quad(a,t,k,j,roof,[[0,0],[0,1.55],[(x-X)/2.38,1.55],[(x-W)/2.38,0]]);
    beam(c.detail,a,t,.127,.111,trim);
    const f=fs[1];
    c.boards.face(f.point(z+s*w,e,.341),f.point(z,e,.341),f.point(z,peak,.341),pale,[[0,0],[1.49,0],[1.49,1.21]]);
    beam(c.detail,f.point(z+s*w,e,.341),f.point(z+s*w,e,-.012),.123,.165,trim);
  }
  block(c.detail,fs[1],z-w,z+w,e-.138,e+.042,-.022,.352,pale);
  const face=edge(W+.34,z-w,W+.34,z+w);
  opening(c,face,w,e+.48,1.49,1.3,83,'room',trim);
  beam(c.detail,pt(x,z,peak),pt(X,z,peak),.132,.111,roof);
  chimney(c,fs[1],4.72,top-1.05,-5.09,1.89,'#a87556');
}

// Three adjoining volumes. The red hipped core on the SW corner predates
// the lighter eastern wing; it is the only large roof in this yard in 2016.
function westRedHouse(c,b,y){
  const {fs,W,D,deck,side,rect,hip,shelter,entrance,trim}=homestead(c,b,y);
  const core=rect(0,D-8.68,6.27,D),north=rect(0,0,4.13,D-8.68);
  const east=rect(6.27,D-11.27,W,D),utility=rect(4.13,0,W,D-11.27);
  const h=deck+3.19,hN=deck+2.61,hE=deck+2.79;
  side(core[2],h,[1.36,3.17,5.13],'log','#b68758',1.12);
  side(core[3],h,[2.32,5.71],'log','#b68758');
  side(core[0],h,[],'log','#b68758');
  side(core[1],h,[],'log','#b68758');
  hip(0,D-8.68,6.27,D,h,2.49,b.roof,1);
  side(north[0],hN,[2.2]);side(north[3],hN,[2.39,5.19]);
  side(north[1],hN);
  shelter(north[0],D-8.58,hN,1.41,'#963b35');
  side(utility[0],hN,[1.74,4.49],'boards','#afa391');
  side(utility[1],hN,[2.47],'boards','#afa391');
  shelter(utility[0],D-11.19,hN,.78,'#978778');
  side(east[1],hE,[D-11.27+4.62,D-11.27+2.24,1.01],'boards','#e0c8a1');
  side(east[2],hE,[1.28,3.5],'boards','#e0c8a1');
  side(east[0],hE,[],'boards','#c49c71');
  side(rect(4.13,D-11.27,6.27,D-8.68)[0],hE,[],'boards','#c49c71');
  shelter(east[1],W-4.27,hE,1.59,'#c55c4c');
  for(const x of [1.944,4.791,6.067,8.273,10.688]){
    block(c.fine,east[1],x-.042,x+.042,deck+.068,hE-.082,.01,.123,trim);
  }
  entrance(true);
  chimney(c,fs[3],4.69,h+1.72,-2.43,1.44,'#aa6f53');
}
function southBlueHouse(c,b,y){
  const {fs,W,D,deck,side,rect,hip,shelter,entrance}=homestead(c,b,y);
  const e=deck+3.32,low=deck+2.54;
  const m=rect(0,0,W-2.64,D-2.46);
  side(m[0],e,[[1.91,0,1.97],[4.37,0,1.99],9.57],'boards');
  side(m[1],e);side(m[2],e);side(m[3],e,[2.61,5.32,8.17]);
  gable(c,m[0],m[1].length,e,3.29,b.roof,'#8aafad',{south:'#3a5468'});
  for(const f of [m[1],m[3]]){
    const u=f.length*.5;
    for(const d of [-.887,.887])opening(c,f,u+d,e+.392,1.155,1.41,16+d);
  }
  const end=rect(W-2.64,0,W,D-2.46),south=rect(0,D-2.46,W,D);
  side(end[0],low,[1.32]);side(end[1],low,[2.14,4.46,6.78,8.97]);
  side(south[1],low,[1.29]);side(south[3],low,[1.19]);
  side(south[2],low,[1.87,3.67,5.45,8.75,10.52,12.33]);
  shelter(end[1],2.74,low,.735,'#a5abad');
  shelter(south[2],2.61,low,.728,'#bec5c7');
  entrance(true);
  for(const x of [1.62,5.3,8.89,12.2]){
    block(c.detail,south[2],x-.058,x+.058,deck+.086,deck+.475,.061,.187,iron);
  }
  chimney(c,fs[0],2.12,e+2.52,-4.2,1.316,'#945440');
}
function pairedHouse(c,b,y){
  const {fs,W,D,deck,side,rect,shelter,entrance}=homestead(c,b,y);
  const split=5.77,m=rect(split,0,W,D-1.89),shed=rect(0,0,split,D),porch=rect(split,D-1.89,W,D);
  const h=deck+2.95,low=deck+2.515;
  side(m[0],h,[4.69,6.62,8.58],'log');
  side(m[1],h,[2.83,6.51],'log');
  side(m[2],h);side(m[3],h);
  gable(c,m[0],D-1.89,h,2.59,'#713b36','#a48257',{south:'#56484a'});
  opening(c,m[1],m[1].length/2,h+.289,.943,1.128,11);
  side(shed[0],low,[],'boards','#a67353');
  side(shed[3],low,[2.68,8],'boards','#a67353');
  side(shed[2],low,[1.58,3.97],'boards','#a67353');
  shelter(shed[3],split+.035,low,1.53,'#ae5949');
  const f=shed[0],paint=col('#74503b');
  skin(c.boards,f,.63,4.98,deck-.123,low-.154,.043,paint,2.1,2.52);
  for(const x of [.597,2.823,4.95])block(c.detail,f,x-.061,x+.061,deck-.149,low-.082,.058,.126,oak);
  for(const a of [.729,2.973])beam(c.detail,f.point(a,deck+.126,.095),f.point(a+1.78,low-.358,.095),.084,.118,timber);
  side(porch[2],low,[1.73,3.48,5.28,7.03,8.72]);
  side(porch[1],low);
  shelter(porch[2],2.13,low,.528,'#b6b7ae');
  entrance(true);
  chimney(c,fs[1],6.41,h+1.69,-3.16,1.72,'#965540');
}
function cornerHouse(c,b,y){
  const {fs,W,D,deck,side,rect,entrance,trim}=homestead(c,b,y);
  const h=deck+5.19,l=W-4.42;
  const second=spots=>spots.concat(spots.map(u=>[u,1]));
  side(fs[0],h,second([1.85,4.56,7.46,10.39,12.93,16.86]));
  side(fs[1],h,second([2.72,5.47,8.11]));
  side(fs[2],h,second([2.05,4.68,7.91,10.47,13.57,16.32]));
  side(fs[3],h,[2.13,8.46,[2.13,1],[5.31,1],[8.46,1]]);
  gable(c,fs[0],D,h,2.95,'#8b2023','#a75a44',{south:'#ac3933',eave:.491});
  const front=fs[3];
  opening(c,front,D*.5,h+.41,.93,1.14,15);
  entrance();
  for(const f of fs)block(c.detail,f,0,f.length,deck+2.446,deck+2.58,.035,.108,trim);
  const wing=rect(l,-.284,W+.128,3.72);
  gable(c,wing[3],W+.128-l,h,2.08,'#8b2c29','#bd7955',{verge:.437});
  side(wing[0],h,[1.14,3.32,[1.14,1],[3.32,1]]);
  opening(c,wing[0],wing[0].length/2,h+.26,.868,1.06,17);
  chimney(c,fs[2],W-3.7,h+2.12,-4.34,1.62,'#a86b58');
}

function glazunovoPair(c,b,y){
  const {fs,W,D,deck,side,entrance,trim}=homestead(c,b,y);
  const first=b.id==='gla1',h=deck+(first?2.78:2.695),rise=first?2.43:2.16;
  const windows=first?[[2.06,4.48],[],[1.65,3.69,8.59,10.63],[2.61,5.31]]
                     :[[1.63,6.71],[2.48,6.51],[2.05,4.35,6.72],[4.96]];
  for(const [i,f]of fs.entries()){
    side(f,h,windows[i],'log',b.wall,1.014);
    for(let j=0;j<12;j++){
      const level=deck+.074+j*.219;
      for(const a of [.124,f.length-.124])
        block(c.fine,f,a-.097,a+.097,level,level+.135,.1,.142,timber);
    }
  }
  gable(c,fs[0],D,h,rise,b.roof,b.gable,{south:first?'#bcbcb1':'#bec0bd'});
  const front=fs[b.front],u=front.length/2;
  for(const a of [.91,-.91])block(c.detail,front,u+a-.054,u+a+.054,deck-.051,h-.194,.922,1.063,oak);
  entrance(false);
  const p=(x,d)=>front.point(u+x,h-.079-.224*d,d);
  c.b.quad(p(-1.11,0),p(1.11,0),p(1.11,1.32),p(-1.11,1.32),zinc);
  beam(c.detail,p(-1.11,1.32),p(1.11,1.32),.089,.132,trim);
  if(first)opening(c,fs[3],D/2,h+.202,.77,.916,13);
  chimney(c,fs[0],first?7.98:2.19,h+rise-1.12,-D*.4,1.74,'#b4876e');
}

// A dwelling and its timber yard share the southern skirt of a long roof.
function braginoRow(c,b,y){
  const {fs,W,D,deck,side,entrance}=homestead(c,b,y);
  const barn=b.id==='bra5',h=deck+(barn?2.73:2.78);
  if(!barn){
    side(fs[0],h,[2.72,4.73,8.08],'log');
    side(fs[1],h);side(fs[2],h,[2,4.12,5.95,11.74,13.81],'log',b.wall,.97);
    side(fs[3],h,[2.96,6.13],'log');
    entrance(true);
    label(c,fs[2],W*.5+1.05,deck+1.704,.124,'1',.48,.274);
    chimney(c,fs[0],5.02,h+1.78,-D*.39,1.615,'#96634c');
  }else{
    for(const f of fs)side(f,h,[],'boards');
    const f=fs[2];
    for(const x of [1.36,3.35,5.58]){
      const r=x+.937,l=x-.937;
      skin(c.boards,f,l,r,deck-.216,h-.265,.067,timber,2.12,2.35);
      beam(c.detail,f.point(l,deck-.11,.096),f.point(r,h-.344,.096),.069,.108,oak);
      for(const y of [deck+.247,h-.612])
        block(c.detail,f,l+.162,r-.134,y,y+.118,.061,.154,oak);
    }
  }
  gable(c,fs[0],D,h,2.421,barn?'#625758':'#6c6665','#826547',
    {south:barn?'#b6b3a9':'#c1beb4',verge:.381});
}

// The settlement's own November 2014 photograph shows pale horizontal
// boarding, narrow jambs, two unequal side windows, two full-size bays
// towards the slope and a screened porch. September 2015 gives the green
// colour under the snow. The roof plan and its orientation match kus19.
// https://kushma.ru/wp-content/uploads/2016/01/img_20141130_122006.jpg
// https://kushma.ru/wp-content/uploads/2016/01/img_20150929_172009.jpg
function kushmaHipped(c,b,y){
  const {fs,deck,W,D,hip,side,entrance,trim,pt}=homestead(c,b,y);
  const {bottom}=foundation(c.at,b.p,y),e=deck+2.974;
  side(fs[0],e,[2.51,8.23],'boards','#c19d6d',1.38);
  side(fs[1],e,[1.93],'boards','#caa36b');
  for(const i of [2,3]){
    const f=fs[i],w=f.length;
    wall(c,f,'boards',bottom,deck,e,col(b.wall));
    for(const x of [.088,w-.088]){
      block(c.detail,f,x-.088,x+.088,deck,e-.015,.031,.096,trim);
      block(c.fine,f,x-.037,x+.037,deck,e-.022,.089,.123,col('#cca26f'));
    }
    for(let k=1;k<16;k++){
      const h=deck+k*.179;
      plane(c.fine,f,.148,w-.148,h-.008,h+.003,.007,col('#b69268'));
    }
  }
  const flank=fs[3],front=fs[2];
  opening(c,flank,4.53,deck+.862,1.83,1.45,41,'room',trim);
  opening(c,flank,9.91,deck+1.162,1.26,1.06,19,'room',trim);
  for(const x of [W-1.85,W-4.79]){
    opening(c,front,x,deck+.846,1.854,1.481,33+x,'room',trim);
    block(c.detail,front,x-1.061,x-1.004,deck+.774,deck+2.429,.018,.113,trim);
    block(c.detail,front,x+.998,x+1.06,deck+.774,deck+2.429,.018,.113,trim);
    block(c.detail,front,x-1.092,x+1.092,deck+2.396,deck+2.463,.026,.138,trim);
  }
  const pine=col('#c29866');
  for(const f of [front,fs[1]]){
    const l=f===front?.188:D-3.812,r=f===front?4.84:D-.181;
    for(const u of [l,r])block(c.detail,f,u-.09,u+.087,deck,e,.031,.153,trim);
    for(const h of [deck+.27,deck+1.265,deck+2.231]){
      block(c.detail,f,l,r,h,h+.118,.022,.144,pine);
      if(h>deck+1.88)continue;
      plane(c.b,f,l+.072,r-.055,h+.117,h+.954,.022,shadow);
      const bays=f===front?4:3;
      for(let k=0;k<bays;k++){
        const a=l+.07+(r-l-.14)*k/bays,t=a+(r-l-.14)/bays;
        newtownPane(c.glass,f,a+.022,t-.022,h+.134,h+.932,.043,18+k,'hall');
        block(c.fine,f,a-.024,a+.025,h+.09,h+1.016,.071,.093,oak);
      }
    }
  }
  entrance(true);
  hip(0,0,W,D,e,2.887,b.roof,1,.564);
  for(const f of fs){
    block(c.detail,f,-.42,f.length+.42,e-.114,e+.041,.393,.546,col('#4e6e63'));
    block(c.fine,f,-.492,f.length+.492,e-.119,e-.051,.534,.634,zinc);
  }
  const [x,,z]=pt(2.77,3.18,0);
  shell(c.detail,x,z,y+e+1.04,y+e+2.708,.119,.119,iron,10);
  shell(c.fine,x,z,y+e+2.708,y+e+2.792,.166,.148,zinc,10);
  chimney(c,fs[0],W*.62,e+2.066,-D*.55,1.422,'#715846');
}
function kushmaPool(cell){
  const x=-47822.9,z=5642.2,c=cell(x,z),y=c.at(x,z),r=2.53;
  shell(c.b,x,z,y-.56,y+.196,r+.254,r+.221,stone,20);
  disc(c.b,x,z,y+.215,r+.212,zinc,20);
  disc(c.detail,x,z,y+.248,r,col('#567874'),20);
}

// Upper turning at Shushpanka. In the February 2005 imagery the centre
// strip was open to the snow, with two distinct runs of transverse ribs.
function upperFarm(c,b){
  const f=faceAt(b.p,0,0),w=f.length,d=faceAt(b.p,1,0).length;
  const pt=(u,z,h=0)=>{
    const p=f.point(u,0,-z);
    p[1]=c.at(p[0],p[2])+h;
    return p;
  };
  const mortar=col('#b9b4a1'),soot=col('#87786a'),cement=col('#a29e91');
  const segment=(u,U,z,Z,h,tone)=>{
    const q=pt((u+U)/2,(z+Z)/2)[1];
    block(c.b,f,u,U,q-.56,q+h,-Z,-z,tone);
  };
  const n=17,span=w/n;
  for(let j=0;j<n;j++){
    const u=span*j,U=u+span;
    for(const front of [true,false]){
      const z=front?0:d-.438;
      const h=front?(j===12?1.52:2.89):(j===4?1.24:j===13?1.88:2.61);
      const q=pt((u+U)/2,z)[1],stain=(j+Number(front))%6===3?cement:mortar;
      segment(u,U,z,z+.438,Math.min(h,1.48),stain);
      if(h>1.48){
        for(const a of [u,U-1.24])block(c.b,f,a,a+1.24,q+1.48,q+h,-z-.438,-z,stain);
        if(j%8!==4)block(c.b,f,u+1.24,U-1.24,q+h-.334,q+h,-z-.438,-z,cement);
        if(h>2.24){
          block(c.detail,f,u+.03,U-.03,q+h,q+h+.081,-z-.468,-z+.03,soot);
        }
      }
      const inner=front?5.97:d-5.97;
      if(front?j!==13:j!==4){
        segment(u,u+.245,inner-.11,inner+.19,h-.28,cement);
        beam(c.b,pt(u+.12,z+.24,h-.18),pt(u+.12,inner+.04,h-.28),.22,.27,cement);
        if(j>0&&(front?j!==14:j!==5)){
          const prev=front?(j===13?1.52:2.89):(j===14?1.88:2.61);
          beam(c.detail,pt(u,inner+.04,h-.29),pt(u-span,inner+.04,prev-.29),.121,.188,soot);
        }
        if(j===0||j===15||j===16){
          const Z=z+.25;
          c.b.quad(pt(u,Z,h-.1),pt(U,Z,h-.1),pt(U,inner,h-.186),pt(u,inner,h-.186),zinc);
        }
      }
      segment(u+.02,U-.02,inner-.28,inner+.32,.38,cement);
    }
  }
  for(const u of [0,w-.46]){
    for(const z of [0,d-8.67]){
      segment(u,u+.46,z,z+4.34,2.82,mortar);
      segment(u,u+.46,z+4.34,z+8.67,2.99,mortar);
    }
    const h=pt(u,d/2)[1]+2.98;
    block(c.b,f,u,u+.46,h-.36,h,-d/2-1.96,-d/2+1.96,cement);
  }
}

// The health post at Kuchino. The cream prefabricated panels, pale roller
// shutters and handrails follow the regional access survey of the clinic.
// https://bezbarierov.permkrai.ru/node/20908
function clinic(c,b,y){
  const fs=b.p.map((_,i)=>faceAt(b.p,i,y)),[f,s]=fs;
  const {bottom,hi}=foundation(c.at,b.p,y),deck=Math.max(.408,hi+.246),top=deck+2.998;
  const paint=col(b.wall),bottle=col('#234e40'),rail=col('#538167'),slat=col('#479b8f'),
    white=col('#e5e7de'),shade=col('#9da5a3'),walk=col('#52695c');
  const line=(a,d,w,tone=rail,q=c.detail)=>beam(q,f.point(...a),f.point(...d),w,w,tone);
  // North face carries the door, both shutters and the two green rainpipes.
  for(const [i,g] of fs.entries()){
    const w=g.length;
    wall(c,g,'plaster',bottom,deck,top,paint);
    plane(c.b,g,0,w,bottom,deck,.022,bottle);
    for(let dh=.49;dh<2.92;dh+=.49)
      plane(c.detail,g,0,w,deck+dh,deck+dh+.019,.021,col('#c5bfa7'));
    for(const u of [0,w-.082])plane(c.detail,g,u,u+.082,deck,top,.037,white);
    for(const u of !i?[1.35,8.47]:i===2?[2.14,5.84,8.52]:[2.06,6.42]){
      const t=deck+.976;
      plane(c.b,g,u-.614,u+.614,t-.048,t+1.611,.042,shade);
      plane(c.b,g,u-.572,u+.572,t,t+1.611,.049,white);
      block(c.detail,g,u-.657,u+.657,t+1.474,t+1.661,.07,.207,white);
      block(c.detail,g,u-.605,u+.605,t-.042,t-.008,.036,.124,white);
      for(let j=0;j<19;j++)plane(c.fine,g,u-.561,u+.561,t+.077*j,t+.077*j+.011,.057,shade);
    }
    if(i%2===0){
      block(c.b,g,-.23,w+.23,top-.136,top-.022,.16,.29,bottle);
      for(const x of [.23,w-.23]){
        beam(c.detail,g.point(x,.28,.131),g.point(x,top-.33,.131),.082,.082,bottle);
        beam(c.detail,g.point(x,top-.33,.131),g.point(x,top-.092,.23),.082,.082,bottle);
      }
    }
  }
  gable(c,f,s.length,top,.65,b.roof,b.wall,{eave:.27,verge:.22,south:'#407065'});
  const mast=f.point(8.18,top+.73,.187),pole=[-22221.2,c.at(-22221.2,2350)+5.99,2350];
  beam(c.detail,f.point(8.18,top-.19,.187),mast,.046,.046,iron);
  let prev=mast;
  for(let j=1;j<=10;j++){
    const t=j/10,p=pole.map((v,i)=>v*t+mast[i]*(1-t));
    p[1]-=.738*4*t*(1-t);
    beam(c.fine,prev,p,.021,.021,iron);
    prev=p;
  }
  const u=6.415;
  plane(c.b,f,u-.572,u+.572,deck,deck+2.208,.058,white);
  plane(c.b,f,u-.511,u+.511,deck+.06,deck+2.142,.064,col('#b9c4c3'));
  plane(c.b,f,u-.208,u+.208,deck+.894,deck+1.532,.075,glass);
  newtownPane(c.glass,f,u-.191,u+.191,deck+.915,deck+1.513,.079,37,'hall');
  block(c.fine,f,u-.468,u-.425,deck+.791,deck+1.056,.076,.15,iron);
  block(c.detail,f,6.193,6.546,deck+2.47,deck+2.69,.036,.11,ivory);
  block(c.detail,f,5.138,5.477,deck+1.697,deck+2.11,.045,.182,shade);
  line([5.42,top-.136,.146],[5.42,deck+1.52,.146],.038,iron);
  line([5.42,deck+1.52,.146],[5.29,deck+1.825,.146],.038,iron);
  block(c.b,f,7.007,7.631,deck+1.11,deck+2.024,.043,.082,bottle);
  lettering(c.letters,f,'ФАП',7.319,deck+1.834,.092,.485,.158,'#fdfbf4');
  lettering(c.letters,f,'КУЧИНО',7.319,deck+1.671,.092,.532,.113,'#fdfbf4');
  for(let j=0;j<4;j++)plane(c.fine,f,7.092,7.373,deck+1.198+j*.082,deck+1.217+j*.082,.091,white);

  // Wheelchair ramp along the façade. The opposite edge of the landing
  // opens onto the two steps, directly in line with the entrance gate.
  const at=(x,d)=>{const a=f.point(x,0,d);return c.at(a[0],a[2])-y;};
  const foot=at(-.21,1.08)+.064;
  const run=x=>foot+(deck-foot)*(x+.21)/5.73;
  const ramp=(x,d,h=0)=>f.point(x,run(x)+h,d);
  block(c.b,f,5.52,7.324,deck-.127,deck,.038,1.836,walk);
  for(let i=1;i<=2;i++){
    const d=1.824+.307*i,h=deck+(at(u,2.446)+.039-deck)*i/3;
    block(c.b,f,5.593,7.237,h-.073,h,d-.326,d,walk);
    block(c.fine,f,5.593,7.237,h-.032,h+.007,d-.044,d+.004,rail);
  }
  for(const d of [.498,1.734]){
    beam(c.b,ramp(-.21,d,-.048),ramp(5.52,d,-.048),.064,.129,bottle);
    for(const h of [.16,.654,.94]){
      beam(c.b,ramp(-.21,d,h),ramp(5.52,d,h),.045,.041,rail);
      line([5.52,deck+h,d],[5.598,deck+h,d],.045);
    }
    for(let i=0;i<=5;i++){
      const x=-.21+5.73*i/5;
      beam(c.detail,f.point(x,at(x,d)-.08,d),ramp(x,d,.952),.044,.044,rail);
    }
  }
  c.b.quad(ramp(-.21,.461),ramp(5.52,.461),ramp(5.52,1.764),ramp(-.21,1.764),walk);
  for(let j=1;j<60;j++){
    const x=-.21+5.73*j/60;
    beam(c.fine,ramp(x,.482,.008),ramp(x,1.724,.008),.017,.019,bottle);
  }
  for(const x of [5.59,7.27]){
    line([x,at(x,1.79)-.1,1.79],[x,top-.155,1.79],.081,bottle);
    for(const h of [.64,.945]){
      line([x,deck+h,1.79],[x,at(x,2.58)+h+.024,2.58],.051);
      if(x>6)line([x,deck+h,.095],[x,deck+h,1.79],.051);
    }
    if(x>6)line([x,deck,.143],[x,deck+.971,.143],.049);
  }
  block(c.b,f,5.09,7.84,top-.276,top-.177,.021,2.245,bottle);
  for(let j=0;j<24;j++)block(c.detail,f,5.111+.116*j,5.146+.116*j,
                            top-.191,top-.137,.028,2.225,col('#3d705d'));
  // Low concrete edge around the lawn, the open gate and the seat
  // between the two paths.
  for(const [x1,d1,x2,d2]of [[-1.59,.33,-1.59,4.88],[-1.61,4.88,4.21,4.88],
      [5.51,2.4,5.51,3.21],[.025,3.21,5.52,3.21],[7.31,2.38,7.31,8.84],
      [5.49,6.75,5.49,8.84]]){
    line([x1,at(x1,d1)+.068,d1],[x2,at(x2,d2)+.068,d2],.084,white);
  }
  const h=at(4.622,5.77)+.47;
  for(const d of [5.12,6.54]){
    for(const x of [4.324,4.726])line([x,at(x,d)-.1,d],[x,h,d],.058,bottle);
    line([4.324,h,d],[4.191,h+.486,d],.052,bottle);
    line([4.263,h-.04,d],[4.815,h-.04,d],.062,bottle);
  }
  for(const a of [4.29,4.434,4.578,4.722])block(c.detail,f,a,a+.125,h,h+.041,4.962,6.696,slat);
  for(const x of [4.234,4.191]){
    const t=h+.273+(4.234-x)*3.94;
    block(c.detail,f,x,x+.052,t,t+.121,4.962,6.696,slat);
  }
  const hg=at(5.57,7.01);
  for(const p of [5.57,7.25])line([p,hg-.118,7.01],[p,hg+1.873,7.01],.087,bottle);
  for(const t of [.086,1.834])line([5.57,hg+t,7.01],[5.02,hg+t,5.558],.062,bottle);
  line([5.02,hg+.091,5.558],[5.02,hg+1.838,5.558],.065,bottle);
  for(let j=1;j<14;j++){
    const x=5.57-.55*j/14,d=7.01-1.452*j/14;
    line([x,hg+.121,d],[x,hg+1.826,d],.011,iron,c.fine);
  }
  for(let j=1;j<7;j++)line([5.57,hg+.096+.246*j,7.01],[5.02,hg+.096+.246*j,5.558],.011,iron,c.fine);
}

// Fine welded vertical mesh above the post-and-wire frame. The passages
// are cut in the same footprint as the pedestrian collision map.
function clinicFence(cell,p,h){
  const wire=col('#295249');
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],f=wallFrame(a,b,0),c=cell(...a);
    const n=Math.ceil(f.length/2.46);
    for(let j=0;j<n;j++){
      const l=f.length*j/n,r=f.length*(j+1)/n;
      const y0=c.at(...xz(f.point(l,0))),y1=c.at(...xz(f.point(r,0)));
      const pt=(x,y)=>f.point(x,y0+(y1-y0)*(x-l)/(r-l)+y);
      const k=Math.ceil((r-l)/.098);
      for(let a=0;a<k;a++){
        const u=l+a*(r-l)/k;
        c.fine.quad(pt(u-.004,.031),pt(u+.004,.031),pt(u+.004,h),pt(u-.004,h),wire);
      }
      for(const v of [.057,.163,.422,.761,.945])c.fine.quad(
        pt(l,v*h-.006),pt(r,v*h-.006),pt(r,v*h+.006),pt(l,v*h+.006),wire);
    }
  }
}

// Two distinct small garden pools along Naberezhnaya. Water is flat
// within each graded bank. The white edging outlines only the upper one.
function kuchinoPonds(cell){
  function pool(x,z,p,edge){
    const X=-22620+x,Z=2030+z,c=cell(X,Z);
    const y=c.at(X,Z),width=edge?.542:.185,dy=edge?.123:.079;
    const contour=new THREE.SplineCurve(p.map(([u,v])=>new THREE.Vector2(u,v)).concat(
      [new THREE.Vector2(...p[0])])).getPoints(p.length*4).slice(0,-1);
    const verts=THREE.ShapeUtils.triangulateShape(contour,[]);
    const water=col(edge?'#506f6b':'#435f62'),rim=edge?ivory:col('#837d62');
    const inside=[],outside=[];
    for(const [i,point]of contour.entries()){
      const a=contour[(i+contour.length-1)%contour.length],b=contour[(i+1)%contour.length];
      const d=width/a.distanceTo(b),u=point.x-22620,v=point.y+2030;
      inside.push([u,y+.064,v]);
      outside.push([u+d*(b.y-a.y),y+dy,v+d*(a.x-b.x)]);
    }
    for(const [i,j,k]of verts)c.b.face(inside[i],inside[k],inside[j],water);
    for(const [i,a]of outside.entries()){
      const j=(i+1)%outside.length,b=outside[j];
      const low=([u,g,v])=>[u,Math.min(g-.09,c.at(u,v)-.16),v];
      c.b.quad(inside[i],inside[j],b,a,rim);
      c.b.quad(a,b,low(b),low(a),stone);
    }
  }
  pool(575.64,291.26,[[573.81,288.06],[575.16,285.96],[577.61,285.38],
    [580.59,286.48],[582.11,288.31],[581.61,290.74],[579.34,292.12],
    [577.16,293.44],[575.67,296.45],[573.14,298.39],[571.21,297.79],
    [570.22,295.31],[571.2,293.64],[573.02,292.49],[573.96,290.71]],true);
  pool(650.18,406.54,[[644.7,405.23],[646.48,402.52],[651.64,402.97],
    [655.97,404.78],[655.64,408.27],[653.42,410.26],[646.35,409.71]],false);
}


// Три дома Верхней. На крайних скатах сохранился старый шифер.
// На восточном доме одна половина перекрыта красным листом.
// Рисунок рам по фасаду на с. 42 «Уральского следопыта» № 4 за 2018 г.
// Адрес в подписи не указан, поэтому это местный образец отделки.
function borisovoPair(c,b,y){
  const {W,D,deck,rect,side,shelter,trim}=homestead(c,b,y);
  const west=b.id==='bo1',patched=b.id==='bo9';
  const wing=west?1.96:2.28,l=wing,r=W-wing,w=r-l,h=deck+2.92;
  const p=rect(l,0,r,D),middle=w/2,ochre=col('#bf874f');
  for(const i of [1,3]){
    side(p[i],h);
    const porch=i===1?rect(r,1.26,W,D-2.16):rect(0,1.26,l,D-2.16);
    const top=deck+2.39,f=porch[i];
    for(const j of [0,i,2])side(porch[j],top,[],'boards',west?'#765441':'#986c4b');
    const u=f.length*.5;
    leaf(c,f,u,deck,.958,oak);
    if(b.id==='bo2'&&i===1)label(c,f,u-.81,deck+1.7,.119,'8',.48,.273);
    steps(c,f,u,deck,1.48,1.52,{deck:'#947654',edge:'#b4916a',landing:.81,rails:'#665d53'});
    opening(c,f,u+1.48,deck+.95,.91,1.03,51,'room',ivory);
    if(f.length>6.46)opening(c,f,u-1.47,deck+.95,.89,1.03,58,'room',ivory);
    shelter(f,wing,top,.455,west?'#80786e':'#92999b');
  }
  for(const i of [0,2]){
    const f=p[i];
    side(f,h);
    const sill=deck+.754;
    block(c.detail,f,.01,w-.01,h-.37,h-.14,.076,.146,oak);
    block(c.detail,f,.01,w-.01,h-.141,h-.086,.083,.157,shadow);
    for(const part of [0,1]){
      const stain=part===1&&patched?col('#d9b179'):ochre;
      const casing=part===1&&patched?ivory:trim;
      const n=i===2?4:3,s=(middle-1.15)/n,offset=part*middle;
      // Под окнами видна светлая доска. Угловые остатки сруба
      // выглядывают из-за ставней с краёв группы.
      block(c.detail,f,offset+.32,offset+middle-.32,sill-.196,sill-.11,.075,.105,ivory);
      for(let j=0;j<n;j++){
        const u=offset+.575+s*(j+.5),size=.989,a=u-size*.5,bx=u+size*.5;
        opening(c,f,u,sill,size,1.36,part*13+16*j+i,'room',casing);
        for(const d of [-1,1]){
          const q=u+d*.568;
          block(c.detail,f,q-.054,q+.054,sill-.064,sill+1.586,.043,.146,casing);
          if(i===2){
            const center=q+d*.183;
            block(c.detail,f,center-.119,center+.119,sill-.05,sill+1.489,.022,.093,stain);
            for(const dx of [-.051,.044])
              plane(c.fine,f,center+dx-.004,center+dx+.004,sill-.03,sill+1.482,.096,oak);
          }
        }
        block(c.detail,f,a-.148,bx+.148,sill+1.396,sill+1.618,.034,.137,casing);
        block(c.detail,f,a-.165,bx+.165,sill+1.603,sill+1.68,.057,.159,ivory);
        block(c.detail,f,a-.145,bx+.145,sill+1.374,sill+1.422,.065,.145,ivory);
        block(c.fine,f,a-.036,bx+.036,sill-.028,sill+.021,.049,.151,ivory);
      }
    }
    for(const x of [.236,middle,w-.236])
      block(c.detail,f,x-.1,x+.1,deck+.02,h-.36,.038,.138,col('#8c5a3b'));
  }
  const rise=west?2.33:2.54;
  gable(c,p[0],D,h,rise,b.roof,b.gable);
  // Нижний слой шифера общий, заменённые листы лежат поверх
  // ровно на одной половине, видны с обеих сторон дома.
  if(patched||west){
    const a=patched?middle:.17,t=patched?w+.35:w*.247,q=.34/D;
    const tone=col(patched?'#af362b':'#776354');
    const f=(u,k)=>p[0].point(u,h+rise*(1-Math.abs(2*k-1))+.049,-k*D);
    for(const k of [-q,1+q]){
      c.slate.quad(f(a,k),f(t,k),f(t,.5),f(a,.5),tone,
        [[0,0],[(t-a)/2.46,0],[(t-a)/2.46,D/5],[0,D/5]]);
      beam(c.detail,f(a,k),f(a,.5),.083,.082,tone);
    }
    beam(c.detail,f(a,.5),f(t,.5),.107,.108,tone);
  }
  for(const x of [w*.217,w*.793]){
    block(c.detail,p[0],x-.202,x+.202,h+rise-.83,h+rise+.65,-D*.5-.32,-D*.5+.19,col('#984733'));
    block(c.detail,p[0],x-.274,x+.274,h+rise+.62,h+rise+.72,-D*.5-.38,-D*.5+.24,iron);
  }
}
