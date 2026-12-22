// Street and yard faces. All walls, door landings and collision rings use the
// same orientation as the survey plan. The +u direction is left from the street.
import * as THREE from 'three';
import {plane,block,hippedRoof as roofGeometry,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {newtownPane,faceTile,ironDoor,notices} from './newtown_faces.js';
import {lettering} from './old_materials.js';
import {clamp,dist} from './ne_pol_ground.js';

const cache=new Map();
export function col(key){
  if(typeof key!=='string')return key;
  if(!cache.has(key))cache.set(key,new THREE.Color(key));
  return cache.get(key);
}
const offwhite=col('#ece8d9'),zinc=col('#9b9d92'),metal=col('#434b48'),
  clear=col('#68848e'),shade=col('#534e45'),stone=col('#989083');
const paints=['#bb724b','#e0d7b9','#86aa97','#94744f','#c39467','#c89b6b','#8fa8ac','#987967','#bd8f5b','#e3d7bc','#80a993','#b87f46'];
const framing=['#dad9c4','#e8e2c8','#d8e5df','#80bdb9','#ece5cc','#a7ccd0','#d6d1a6'];
const covers={r:'#96463c',g:'#39685b',u:'#254f99',b:'#677c8a',s:'#85877f',d:'#5e5e5a',w:'#aab3ad'};

export function skin(batch,f,l,r,y,t,d,fill,s=2.06,h=1.90){
  const p=f.point;
  batch.quad(p(l,y,d),p(r,y,d),p(r,t,d),p(l,t,d),col(fill),
    [[l/s,y/h],[r/s,y/h],[r/s,t/h],[l/s,t/h]]);
}
export function faceAt(p,i,y) {
  return wallFrame(p[i],p[(i+1)%p.length],y);
}
export function foundation(at,p,Y) {
  let lo=.4,hi=-.4;
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,Y),n=Math.ceil(f.length/1.48);
    for(let j=0;j<n;j++){
      const [x,,z]=f.point(j*f.length/n,0),g=at(x,z)-Y;
      lo=Math.min(lo,g);hi=Math.max(hi,g);
    }
  }
  return {bottom:Math.min(-.27,lo-.23),hi};
}
export function label(c,f,u,y,d,s,w,h,bg='#174367',ink='#fbfaf3'){
  block(c.fine,f,u-w/2,u+w/2,y-h/2,y+h/2,d,d+.03,col(bg));
  lettering(c.letters,f,s,u,y,d+.053,w*.91,h*.88,ink);
}

// Glass in a shallow reveal. A single shared atlas supplies the different
// curtains, stair panes, shopfront reflections and timber vestibule doors.
export function window(c,f,u,y,w,h,seed,opt={}){
  const {depth=0,trim=offwhite,kind='room',sashes=2,civic=false,carved=false}=opt;
  const b=c.detail,l=u-w*.5,r=u+w*.5,t=y+h,d=depth;
  const brim=carved ? .15:civic ? .13:.095;
  plane(b,f,l-brim,r+brim,y-.10,t+.1,d+.029,col(trim));
  plane(b,f,l-.026,r+.026,y-.03,t+.035,d+.044,shade);
  newtownPane(c.glass,f,l,r,y,t,d+.061,seed,kind);
  for(let j=1;j<sashes;j++){
    const a=l+w*j/sashes;
    plane(b,f,a-.027,a+.027,y,t,d+.075,col(trim));
  }
  if(h>1.72||civic)plane(b,f,l,r,y+h*.71,y+h*.71+.05,d+.085,col(trim));
  if(civic) {
    block(c.fine,f,l-.13,r+.13,y-.12,y-.056,d,d+.205,col(trim));
    block(c.fine,f,l-.14,r+.14,t+.03,t+.11,d,d+.13,col(trim));
    for(const a of [l-.12,r+.025])block(c.fine,f,a,a+.095,y-.09,t+.06,d,d+.105,col(trim));
  }else{
    plane(b,f,l-.15,r+.15,y-.12,y-.054,d+.118,col(trim));
    b.quad(f.point(l-.15,y-.054,d),f.point(r+.15,y-.054,d),f.point(r+.15,y-.054,d+.118),
      f.point(l-.15,y-.054,d+.118),zinc);
  }
  if(carved){
    block(c.fine,f,l-.19,r+.19,t+.045,t+.13,d+.01,d+.14,col(trim));
    c.fine.face(f.point(l-.13,t+.12,d+.064),f.point(r+.13,t+.12,d+.064),
      f.point(u,t+.29,d+.064),col(trim));
    const contrast=col('#556e67');
    for(const a of [l+.14,u,r-.14])c.fine.face(f.point(a-.065,t+.105,d+.082),
      f.point(a+.065,t+.105,d+.082),f.point(a,t+.16,d+.082),contrast);
  }
}

// Sample the actual toe of the flight. Cropping the stair run at the available
// setback keeps the smallest cottage porches out of the wheel tracks.
export function steps(c,f,u,top,width=2.08,cap=2.75,opt={}){
  const b=c.detail,deck=col(opt.deck||'#a8a497'),edge=col(opt.edge||'#cbc4ae');
  const l=u-width/2,r=u+width/2,tread=opt.tread||.306;
  const room=Math.max(.08,cap),landing=Math.min(opt.landing||1.08,room);
  const base=(v,q)=>{const [x,y,z]=f.point(v,0,q);return c.at(x,z)-y;};
  let n=1,drop=0;
  for(let i=0;i<3;i++){
    const g=base(u,landing+(n-1)*tread);
    n=clamp(Math.round((top-g)/.161),1,1+Math.floor((room-landing)/tread));
    drop=Math.max(0,(top-base(u,landing+(n-1)*tread))/n);
  }
  const run=landing+(n-1)*tread;
  const floor=Math.min(base(l,run),base(r,run),base(l,0),base(r,0),top-drop*n)-.19;
  for(let k=0;k<n;k++){
    const a=k===0?-.018:landing+(k-1)*tread,beyond=landing+k*tread,y=top-drop*k;
    block(b,f,l,r,floor,y-.054,a,beyond,deck);
    block(b,f,l-.026,r+.026,y-.054,y,a,beyond+.013,edge);
  }
  c.collision.flight(f,l,r,landing,tread,top,drop,n);
  if(opt.rails||n>4){
    const rail=col(opt.rails||'#4c5252');
    for(const a of [l+.075,r-.075]){
      for(const [q,y]of [[.13,top],[landing-.055,top],[run-.055,top-drop*(n-1)]]){
        beam(b,f.point(a,y-.05,q),f.point(a,y+.88,q),.047,.047,rail);
      }
      for(const h of [.47,.88]){
        beam(b,f.point(a,top+h,.08),f.point(a,top+h,landing),.053,.057,rail);
        beam(b,f.point(a,top+h,landing),f.point(a,top+h-drop*(n-1),run),.053,.057,rail);
      }
    }
  }
  return {run,landing,n};
}

function entrance(c,f,u,seed,top,house,trim,room=2.42){
  const b=c.detail,w=house ? .94:1.31,h=house?2.04:2.23;
  const wall=col(house?['#805434','#6d503a','#55776a','#6e5541'][seed%4]:'#514e48');
  const d=house ? .13:.18;
  block(b,f,u-w/2-.1,u+w/2+.1,top-.06,top+h+.11,-.02,d,trim);
  if(house){
    plane(b,f,u-w/2,u+w/2,top,top+h,d+.012,wall);
    plane(b,f,u-w/2+.11,u+w/2-.11,top+1.27,top+h-.13,d+.032,clear);
    for(const x of [u-w*.5+.08,u+.045])plane(c.fine,f,x,x+.34,top+.14,top+1.09,d+.028,col('#946b4e'));
  }else faceTile(c.glass,f,u-w/2,u+w/2,top,top+h,d+.012,ironDoor);
  block(c.fine,f,u+w*.33,u+w*.33+.043,top+.87,top+1.1,d+.06,d+.105,zinc);
  const depth=Math.min(house?1.36:1.85,room+.14);
  const span=house ? .85:1.18,high=top+h+.38;
  const {landing}=steps(c,f,u,top,house?1.46:2.22,room,
    house?{landing:.8,deck:'#776249',edge:'#938060'}:{landing:1.18});
  const lid=col(house?['#687b79','#77534d','#62736b'][seed%3]:'#66766e');
  if(house&&seed%3===0){
    for(const sign of [-1,1]){
      b.quad(f.point(u,high+.35),f.point(u+sign*span,high),f.point(u+sign*span,high,depth),f.point(u,high+.35,depth),lid);
    }
    b.face(f.point(u-span,high,depth),f.point(u+span,high,depth),f.point(u,high+.35,depth),trim);
  }else{
    b.quad(f.point(u-span,high+.15),f.point(u+span,high+.15),f.point(u+span,high,depth),f.point(u-span,high,depth),lid);
    block(b,f,u-span,u+span,high-.085,high+.01,depth-.05,depth,lid);
  }
  for(const q of [-1,1]){
    const a=u+(span-.19)*q;
    if(house&&seed%2===0)block(b,f,a-.05,a+.05,top,high+.05,Math.max(0,landing-.14),landing-.035,trim);
    else beam(b,f.point(a,high-.62,d),f.point(a,high,depth-.08),.06,.066,metal);
  }
  if(house){
    block(c.fine,f,u-.94,u-.64,top+1.15,top+1.46,0,.106,col('#356086'));
    plane(c.fine,f,u-.89,u-.69,top+1.37,top+1.4,.112,offwhite);
  }else{
    faceTile(c.glass,f,u+1.13,u+1.92,top+.87,top+1.43,.04,notices);
    block(c.fine,f,u-1.22,u-.91,top+1.61,top+1.88,0,.08,col('#28557b'));
  }
}

// Project the sheet ribs down the slope. Wall-coloured end triangles use
// a separate material from the roof so the gable remains a timber panel.
export function hippedRoof(c,polygon,p,Y,rise,roof,mode,wall,ridge=null,model=null){
  const uv=([x,,z],[X,,Z],points)=>{
    const L=Math.max(.01,Math.hypot(X-x,Z-z));
    return points.map(([a,h,b])=>[((a-x)*(X-x)+(b-z)*(Z-z))/(L*2.92),(h-Y)*.27]);
  };
  const sheet={
    quad(a,b,d,e,fill){
      if(Math.max(a[1],b[1],d[1],e[1])-Y>.15&&fill===roof)
        c.slate.quad(a,b,d,e,fill,uv(a,b,[a,b,d,e]));
      else c.b.quad(a,b,d,e,fill);
    },
    face(a,b,d,fill){
      if(fill===wall)c.b.face(a,b,d,fill);
      else c.slate.face(a,b,d,fill,uv(a,b,[a,b,d]));
    }
  };
  roofGeometry(sheet,polygon,p,Y,rise,roof,mode,wall,ridge,model);
}

export function chimney(c,f,u,y,d,h,smoke='#916356'){
  block(c.detail,f,u-.24,u+.24,y,y+h,d-.26,d+.26,col(smoke));
  block(c.detail,f,u-.29,u+.29,y+h-.13,y+h,d-.31,d+.31,zinc);
}
export function roofWindow(c,f,u,y,depth,roof){
  const b=c.detail,k=depth-1.2,t=y+.98;
  block(b,f,u-.7,u+.7,y,t,-depth,-k,col('#aca897'));
  plane(b,f,u-.44,u+.44,y+.075,t-.12,-k+.024,metal);
  for(let j=0;j<5;j++)plane(b,f,u-.44,u+.44,y+.13+j*.14,y+.19+j*.14,-k+.05,zinc);
  b.face(f.point(u-.75,t,-k),f.point(u+.75,t,-k),f.point(u,t+.58,-k),col('#d4ccb5'));
  for(const sign of [-1,1])b.quad(f.point(u,t+.64,-depth-1),f.point(u,t+.64,-k+.22),
    f.point(u+sign*.86,t,-k+.22),f.point(u+sign*.86,t,-depth-1),roof);
}

export function wallBase(c,f,bottom,top,edge,material,paint,plinth='#77736b',finish=2.03){
  const w=f.length;
  plane(c.b,f,0,w,bottom,edge,0,col(plinth));
  skin(material,f,0,w,edge,top,0,paint,finish,finish);
  plane(c.b,f,0,w,edge-.059,edge+.014,.03,col('#575f58'));
  plane(c.b,f,0,w,top-.12,top+.04,.045,shade);
}

export function cottage(c,id,roofKey,Y,room,p,earlier=false){
  const {bottom}=foundation(c.at,p,Y),k=id*31+59;
  const two=!earlier&&Math.abs(p[0][0]-12924.8)<.8&&Math.abs(p[0][1]+5326.2)<1;
  const wall=col(two?'#deb895':paints[k%paints.length]),trim=col(framing[(k>>1)%framing.length]);
  const roof=col(covers[roofKey]),modern=!earlier&&(two||roofKey==='u'||k%4===1);
  const front=faceAt(p,0,Y),depth=dist(p[1],p[2]),wide=front.length;
  const gable=k%5!==0,across=depth>=wide*.97;
  const top=two?6.22:3.11+(k%6)*.07,level=room<1.25 ? .25:.42;
  const rise=Math.min(2.95,Math.min(wide,depth)*(modern ? .34:.39));
  const material=modern?c.boards:c.log;
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length,b=c.detail,frontSide=!i;
    wallBase(c,f,bottom,top,level-.068,material,wall,'#70695d',modern?2.27:2.45);
    for(const a of [0,L-.145])plane(b,f,a,a+.145,level,top,.042,trim);
    plane(b,f,0,L,top-.22,top-.12,.065,trim);
    if(frontSide)entrance(c,f,L*.5,k,level,true,trim,room);
    const n=clamp(Math.floor(L/2.7),2,6);
    for(let floor=0;floor<(two?2:1);floor++){
      const m=frontSide&&!floor?Math.max(1,Math.floor((L-1.45)/5.25)):0;
      for(let j=0;j<(m?2*m:n);j++){
        const u=m?(j<m?1:-1)*(j%m+.5)*(L*.5-1.03)/m+(j<m?0:L):
          L*(j+.5)/n;
        if(!frontSide&&j===n-1&&i===2&&k%3===0)continue;
        const w=modern?1.28:1.05;
        window(c,f,u,level+.76+floor*2.87,w,modern?1.41:1.3,k+7*i+j,
          {trim,carved:!modern&&i===0,kind:(j+k)%3?'room':'hall'});
      }
    }
    if(gable&&across===(i%2===0)&&rise>1.25){
      const u=L/2;
      // Vent in the plank-clad gable sits on the projecting fascia plane.
      const d=.31;
      plane(b,f,u-.46,u+.46,top+.16,top+.93,d,trim);
      plane(b,f,u-.36,u+.36,top+.255,top+.84,d+.019,modern?clear:shade);
      plane(b,f,u-.021,u+.021,top+.25,top+.85,d+.03,trim);
    }
  }
  if(two)label(c,front,wide*.5+1.54,3.17,.098,'ЖДАНОВА 11',1.6,.36);
  const roofMode=gable?'gable':'hip';
  hippedRoof(c,c.polygon,p,Y+top,rise,roof,roofMode,wall,
    [front.nx,front.nz,across?'across':'along'],{edgeFaces:true});
  if(k%4!==0)chimney(c,front,wide*.38,top+.15,-depth*.52,rise+.51);
  if(!modern&&k%3===0){
    const q=front.point(wide*.3,top+rise+.68,-depth/2);
    beam(c.fine,front.point(wide*.3,top,-depth/2),q,.036,.036,metal);
    beam(c.fine,[q[0]-.55,q[1],q[2]],[q[0]+.55,q[1],q[2]],.03,.03,metal);
  }
  c.collision.insert([p]);
}

export function shed(c,id,kind,key,p){
  const x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;
  const Y=c.at(x,z),{bottom,hi}=foundation(c.at,p,Y),f=faceAt(p,0,Y),L=f.length,D=dist(p[1],p[2]);
  if(kind==='glass'){
    // A bent polycarbonate hoop frame. Keep its long axis parallel to the beds.
    const g=L<D?f:faceAt(p,1,Y),width=Math.min(L,D),length=Math.max(L,D);
    const arc=(j,d)=>g.point(width*(.5-.5*Math.cos(j*Math.PI/6)),.63+1.56*Math.sin(j*Math.PI/6),d);
    const glass=col(id%2?'#afc2b5':'#bbc7bc'),spine=col('#ebe9d7');
    for(let i=0;i<4;i++){
      const a=faceAt(p,i,Y);plane(c.b,a,0,a.length,bottom,.64,0,glass);
    }
    for(let j=0;j<6;j++){
      c.b.quad(arc(j,0),arc(j+1,0),arc(j+1,-length),arc(j,-length),glass);
      for(const d of [0,-length])c.b.face(arc(j,d),arc(j+1,d),g.point(width/2,.63,d),glass);
      for(let d=0;d<=length;d+=2)c.fine.quad(arc(j,-d),arc(j+1,-d),arc(j+1,-d-.072),arc(j,-d-.072),spine);
    }
    plane(c.detail,g,width/2-.46,width/2+.46,-.08,1.86,.022,zinc);
  }else{
    const garage=kind==='garage',w=L>10||garage,roof=col(covers[key]||covers.s);
    const wall=col(garage?'#b69b84':id%2?'#8a725b':'#745c47'),t=(garage?2.67:w?2.55:2.17)+hi*.74;
    for(let i=0;i<4;i++){
      const a=faceAt(p,i,Y);
      skin(garage?c.brick:c.boards,a,0,a.length,bottom,t,0,wall);
      plane(c.b,a,0,a.length,t-.13,t,.03,shade);
    }
    if(w){
      const n=Math.max(1,Math.floor(L/3.25)),span=Math.min(3.12,L/n-.22);
      for(let j=0;j<n;j++){
        const a=L*(j+.5)/n;
        block(c.detail,f,a-span/2,a+span/2,bottom,t-.2,0,.06,shade);
        for(const q of [-1,1]){
          const u=a+span*.25*q;
          plane(c.detail,f,u-span*.25+.055,u+span*.25-.055,bottom+.01,t-.3,.074,
            col(['#746058','#576c62','#707b7b','#76514b'][(j+id)%4]));
          plane(c.fine,f,u-.46,u+.46,1.1,1.16,.092,metal);
        }
      }
    }else{
      plane(c.detail,f,L/2-.58,L/2+.58,bottom,1.91,.022,shade);
      plane(c.detail,f,L/2-.51,L/2+.51,bottom,1.81,.037,col('#795c47'));
      if(L>4.4)plane(c.detail,f,.62,1.23,1.14,1.61,.026,clear);
    }
    hippedRoof(c,c.polygon,p,Y+t,garage ? .34:Math.min(1.5,.22*Math.min(L,D)),roof,
      garage?'shed':'gable',wall,null,{highSide:0});
  }
  c.collision.insert([p]);
}


// The two long wings either side of Lenin Street turn the corner, as do the
// smaller paired blocks behind them. The roof valleys follow their inner angle.
const fronts={1:[1],2:[2],3:[0],4:[0],5:[0],6:[0],7:[0],11:[5],
  13:[2],14:[4,5],15:[0,5],16:[0],17:[0],18:[0,2],19:[2],20:[0],21:[0],22:[0],23:[0],24:[0],25:[0]};
const bends={11:3,14:2,15:3,17:4};
const masonry=['#c9b58e','#c3af96','#bd7657','#dbbb86','#e3d6af','#b87456','#e0c490',
  '#c9cbba','#d5c6b1','#c28662','#dbcaa9','#b88569','#b7b6a5'];
const paintsRoof=['#787d7b','#757c7d','#626a6a','#6a716d','#91a2ab','#868880'];
function bentRoof(c,p,key,Y,rise,roof,wall) {
  // The concave point C is shared by two rectangular runs. Intersect the
  // inner sides with the opposite eaves to recover their two end corners.
  const i=bends[key],a=Array.from({length:6},(_,q)=>p[(i+q)%6]);
  const project=(v,o,t)=>{
    const k=((v[0]-o[0])*(t[0]-o[0])+(v[1]-o[1])*(t[1]-o[1]))/(dist(o,t)**2);
    return [o[0]+(t[0]-o[0])*k,o[1]+(t[1]-o[1])*k];
  };
  // Both intersecting hips run through the outside corner.
  const u=project(a[0],a[3],a[4]),v=project(a[0],a[3],a[2]);
  hippedRoof(c,c.polygon,[u,a[1],a[2],a[3]],Y,rise,roof,'hip',wall);
  hippedRoof(c,c.polygon,[v,a[3],a[4],a[5]],Y+.012,rise,roof,'hip',wall);
}
function leanBalcony(c,f,u,y,width,seed) {
  const l=u-width/2,r=u+width/2,b=c.fine;
  const enamel=col(seed%2?'#6f897c':'#8b7e6e');
  block(b,f,l,r,y-.17,y,0,1.06,stone);
  for(const edge of [l+.04,r-.04]){
    block(b,f,edge-.027,edge+.027,y,y+.96,.98,1.035,metal);
    block(b,f,edge-.027,edge+.027,y+.94,y+1,0,1.034,metal);
    beam(b,f.point(edge,y-.55,.04),f.point(edge,y-.14,.85),.065,.06,metal);
  }
  plane(b,f,l,r,y+.16,y+.84,1.006,enamel);
  for(let x=l+.29;x<r-.03;x+=.34)plane(b,f,x-.017,x+.017,y+.04,y+.96,1.017,metal);
  block(b,f,l,r,y+.94,y+.997,.991,1.072,metal);
}
function blockRow(c,f,index,id,eave,flrs,wantsEntry,trim) {
  const length=f.length,b=c.detail,seed=id*17+index*7;
  const step=id===18?3.92:3.07;
  let n=Math.max(1,Math.round(length/step));
  if(wantsEntry&&n>4&&n%2===0)n--;
  const entrances=wantsEntry?n>=11?[Math.floor(n*.25),Math.floor(n*.75)]:[Math.floor(n*.5)]:[];
  for(let j=0;j<n;j++){
    const u=length*(j+.5)/n;
    const entry=entrances.includes(j);
    if(entry){
      const shop=id===18,service=id===25;
      const room=id===1||id===11?1.82:id===25?1.7:2.35;
      if(!shop&&!service){
        for(const q of [-1,1])block(b,f,u+q*1.24-.1,u+q*1.24+.1,.4,eave-.17,0,.071,trim);
      }
      entrance(c,f,u,seed+j,service ? .28:shop ? .36:.53,false,trim,room);
      if(flrs>1){
        window(c,f,u,3.62,1.37,1.93,seed+j,{trim,civic:true,kind:'stair'});
        plane(b,f,u-.66,u+.66,5.89,6.03,.045,trim);
      }
      continue;
    }
    if(id===25){
      if(index%2)window(c,f,u,1.46,1.1,.9,j*3,{trim,kind:'stair'});
      continue;
    }
    const end=densityEnd(id,length);
    if(end&&n>=4&&(j===1||j===n-2)&&id%4===0)continue;
    for(let k=0;k<flrs;k++){
      const shop=id===18;
      const balcony=!end&&!wantsEntry&&k===1&&j%5===2&&id%3===1;
      const y=shop?1.05:balcony?3.87:1.32+k*3.11;
      const w=shop?2.24:end?1.22:(seed+j)%4===0?1.64:1.37;
      const h=shop?1.84:balcony?2.14:1.55;
      window(c,f,u,y,w,h,seed+31*k+j,{trim,sashes:shop||w>1.52?3:2,
        kind:shop?'shop':end?'hall':'room',civic:shop});
      if(balcony)leanBalcony(c,f,u,y,2.16,seed+j);
      if(!shop&&id%3===0)plane(b,f,u-w*.6,u+w*.6,y+h+.09,y+h+.21,.067,trim);
      if(!shop&&k===0&&j%2===0){
        plane(b,f,u-.27,u+.27,.18,.36,.041,shade);
        for(let q=-1;q<=1;q++)plane(c.fine,f,u+q*.14-.014,u+q*.14+.014,.18,.36,.052,zinc);
      }
    }
  }
  if(length>15){
    for(const q of [.49,length-.49]){
      block(b,f,q-.06,q+.06,.43,eave+.04,.086,.197,zinc);
      beam(c.fine,f.point(q,.43,.14),f.point(q,.21,.36),.1,.11,zinc);
      for(let h=1.5;h<eave;h+=2.81)block(c.fine,f,q-.081,q+.081,h,h+.056,.06,.21,metal);
    }
  }
}
function densityEnd(id,length){return length<17&&id!==18&&id!==24;}
export function schoolEra(c,id,Y,p) {
  const floors=[18,24,25].includes(id)?1:2;
  const t=floors===1?id===25?3.6:4.08:7.12+(id%3)*.18;
  const plaster=id%3!==2,paint=col(masonry[id%masonry.length]);
  const roof=col(id===24?'#c24a3e':id===17?'#774945':id===18?'#8c9daa':paintsRoof[id%paintsRoof.length]);
  const trim=col(id%3===1?'#ebdfc1':'#ede6d4');
  const rise=id===18?1.52:id===25?1.62:2.52, {bottom}=foundation(c.at,p,Y);
  for(let i=0;i<p.length;i++){
    const f=faceAt(p,i,Y),L=f.length,b=c.b,wantsEntry=fronts[id].includes(i);
    wallBase(c,f,bottom,t,.43,plaster?c.plaster:c.brick,paint,id%2?'#877568':'#736b61');
    block(b,f,-.055,L+.055,t-.32,t-.2,-.018,.155,trim);
    block(b,f,-.093,L+.093,t-.14,t+.026,-.018,.23,trim);
    if(floors>1&&id%2)plane(b,f,0,L,3.52,3.67,.052,trim);
    for(const a of [0,L-.38]){
      plane(b,f,a,a+.38,.43,t-.14,.044,trim);
      if(id%3===1)for(let h=.69;h<t-.37;h+=.39)plane(c.fine,f,a,a+.38,h,h+.046,.05,zinc);
    }
    blockRow(c,f,i,id,t,floors,wantsEntry,trim);
    if(L>18){
      if((wantsEntry||i===0)&&floors===2)roofWindow(c,f,L*.5,t+.56,3.1,roof);
      for(let u=7;u<L-3;u+=14)chimney(c,f,u,t,-3.34,rise+.32,id%2?'#c99d79':'#a26d59');
    }
    if(id===24&&i===3)label(c,f,1.82,3.41,.054,'ПАРКОВАЯ 11',1.83,.4);
  }
  if(p.length===4)hippedRoof(c,c.polygon,p,Y+t,rise,roof,'hip',paint,null,{edgeFaces:true});
  else {
    c.polygon(c.b,[p],Y+t-.015,roof);
    bentRoof(c,p,id,Y+t,rise,roof,paint);
  }
  c.collision.insert([p]);
}
