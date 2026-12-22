// Housing on Lysvenskaya, Vysotnaya, Sevastopolskaya and the adjoining lanes.
// The long faces of the six Gertsena/Sevastopolskaya blocks are split at the
// actual entrance nodes in the map. Their staircase positions are in metres.
import { block, plane, wallFrame, hippedRoof } from './architecture.js';
import { beam, shell } from './plant.js';
import { frames, flat, surface, paint, tone, xz, levels, gable, entry, plaque, drain, shaft, trim, zinc, metal, shadow, pad, clamp } from './newtown_forms.js';
import { survey, balconies } from './newtown_flats_survey.js';
import { course, glazing, room, porch, gasLine, address, airUnit, dish, flowers } from './newtown_flats_joinery.js';
import { faceTile, panelSlot } from './newtown_faces.js';

// The public high-rise also uses this helper with its own balcony positions.
// Deep paired bays on the short end walls are inset into the mapped footprint.
export function loggia(c,f,u,w,base,pitch,count,seed,color,form,options={},s={}){
  const {b}=c,a=u-w/2,r=u+w/2,hip=form==='hip';
  const {inset,first=hip?1:0,boarded,open,fence}=options;
  const depth=inset?.169:hip||fence?1.01:1.24,back=inset?-1.044:0;
  const pier=paint(inset?s.wall:s.roadStacks||s.overEntry?'#aa9e89':hip?'#c1bbae':color);
  const height=base+pitch*count;
  const cheek=(x,reverse)=>{
    const lo=back-.012,hi=depth+.036;
    return wallFrame(xz(f.point(x,0,reverse?hi:lo)),xz(f.point(x,0,reverse?lo:hi)),f.point(0,0)[1]);
  };
  if(inset)f.openings.push([a,r,base,height-.14]);
  if(!first&&form!=='tower'){
    block(b,f,a-.04,r+.04,Math.min(-1,c.at(...xz(f.point(u,0,depth)))-f.point(0,0)[1]-.12),base-.114,.014,depth-.114,paint(s.base||'#898273'));
  }
  for(let j=first;j<count;j++){
    const y=base+j*pitch,k=seed+5*j;
    const closed=options.closed||boarded||(!open&&(s.roadStacks?k%11!==4:k%7>1));
    const finish=paint(boarded?['#82725e','#635448','#94857a'][k%3]:s.coating||[color,'#d2cbc0','#afb6b2',color,'#d7d3bf','#c7bba9'][k%6]);
    const frame=boarded&&k%4!==0||s.oldFrames&&k%3!==1?paint('#796650'):k%5===0?metal:trim;
    block(b,f,a-.074,r+.074,y-.143,y,back-.042,depth+.066,paint('#928e84'));
    if(!closed){
      plane(b,f,a,r,y,y+pitch-.125,back+.065,tone(s.openEnd?'#a95342':s.wall||'#887569',.54));
      glazing(c,f,u-w*.16,y+.741,w*.417,1.356,w>3?3:2,k,trim,back+.103,'room');
      plane(b,f,u+w*.111,u+w*.32,y+.09,y+2.16,back+.111,trim);
      glazing(c,f,u+w*.215,y+.62,w*.20,1.531,1,k+8,trim,back+.128,'room');
    }
    if(!fence){
      block(b,f,a,r,y+.012,y+.95,depth-.104,depth,finish);
      if(((s.roadStacks||s.overEntry)&&!s.stripe)||form==='bay'){
        surface(c.brick,f,a,r,y+.023,y+.95,depth+.017,finish);
      }else{
        const slot=boarded?3:hip?k%2:s.blue?5:s.stripe?4:k%6;
        faceTile(c.panes,f,a+.011,r-.011,y+.023,y+.945,depth+.019,panelSlot(slot),finish);
      }
    }
    for(const t of [a,r]){
      if(!hip&&!fence){
        block(b,f,t-.082,t+.082,y,y+pitch-.104,back-.012,depth+.036,pier);
        if(s.roadStacks||s.overEntry||inset||form==='bay'){
          const wing=cheek(t+(t===a?-.082:.082),t===r);
          surface(c.brick,f,t-.084,t+.084,y,y+pitch-.095,depth+.054,pier);
          surface(c.brick,wing,0,wing.length,y,y+pitch-.105,.018,pier);
        }
      }else{
        const p=f.point;
        if(!fence)b.quad(p(t,y),p(t,y,depth),p(t,y+.952,depth),p(t,y+.952),finish);
        if(closed){
          const wing=cheek(t,t===r);
          glazing(c,wing,wing.length/2,y+.942,wing.length,pitch-1.062,1,k+7,frame,0,'loggia');
        }
      }
    }
    if(closed)glazing(c,f,u,y+.954,w-(hip?.03:.16),pitch-1.068,Math.max(2,Math.round(w/(boarded?.63:.817))),k,frame,depth-.04,'loggia',boarded||k%3===2);
    block(b,f,a-.034,r+.034,y+.936,y+1.003,depth-.112,depth+.056,frame);
    c.detail(n=>{
      if(boarded)for(let x=a+.213;x<r-.046;x+=.226){
        plane(n,f,x-.019,x+.019,y+.072,y+.912,depth+.027,tone(finish,.53));
      }
      if(!closed){
        const h=fence?1.013:1.178;
        for(let x=a+.087;x<r-.03;x+=fence?.149:.49)plane(n,f,x-.017,x+.017,y+(fence?0:.945),y+h,depth+.046,metal);
        plane(n,f,a,r,y+h-.059,y+h,depth+.064,metal);
        if(s.openEnd&&j===1){
          // Laundry behind the open balustrade at Толбухина, 5А.
          beam(n,f.point(a,y+1.93,-.37),f.point(r,y+1.876,-.37),.015,.016,metal);
          for(let v=0;v<4;v++){
            const x=u-.936+v*.513,t=y+1.911-v*.004;
            const p=(w,h,d)=>f.point(x+w,t+h,-.37+d);
            n.quad(p(0,0,0),p(.453,0,0),p(.491,-.62+.051*v,.085),p(.033,-.648+.061*v,.095),
              paint(['#d7d2bb','#728392','#b8b1a3','#a26e57'][v]));
          }
        }
        if(fence){
          plane(n,f,a,r,y+.194,y+.227,depth+.046,metal);
          for(const t of [a,r]){
            for(const v of [.205,.985])beam(n,f.point(t,y+v,0),f.point(t,y+v,depth),.039,.039,metal);
            for(let v=.154;v<depth+.08;v+=.142){
              n.quad(f.point(t,y,v-.012),f.point(t,y,v+.012),f.point(t,y+.992,v+.012),f.point(t,y+.992,v-.012),metal);
            }
          }
        }
      }
    });
  }
  if(!fence)block(b,f,a-.145,r+.145,height-.193,height-.061,back-.04,depth+.141,paint(s.cap||'#505957'));
}

function panelSeams(c,f,s,h,pitch,end){
  const width=f.length,light=s.lightJoint||s.brightSeams;
  const col=paint(s.redJoint?'#c4684e':light?'#e5ddcd':end?'#cfbfab':'#998d7d');
  const step=width/Math.max(1,Math.round(width/(end?3.34:3.04)));
  const beamH=end?.44:.356;
  const strip=(a,r,y,t,d,fill)=>course(c.b,f,a,r,y,t,d,fill);
  for(let i=0;i<s.floors;i++){
    const low=.62+i*pitch,top=low+pitch;
    strip(0,width,low,low+beamH,.014,tone(s.wall,i%2?.93:.87));
    for(const y of [low,low+beamH])strip(0,width,y,y+.048,.027,col);
    for(let j=step;j<width-.14;j+=step){
      const x=j+(end&&i%2?.122:0);
      strip(x-.041,x+.041,low+beamH,top,.018,col);
      if(end)strip(x+.191,x+.259,low+.026,low+beamH,.021,col);
    }
  }
  if(h-.62-pitch*s.floors>.8){
    const top=.62+pitch*s.floors;
    if(s.stripe||s.overEntry)strip(0,width,top-.086,top+(s.overEntry?.381:.805),.036,paint(s.stripe||s.accent));
    if(end&&s.stripe)strip(0,width,top-.08,top+.291,.053,trim);
    for(let u=1.01;u<width-.59;u+=2.17)
      plane(c.b,f,u-.081,u+.081,h-.668,h-.402,.058,shadow);
  }
}

function bay(c,f,u,width,pitch,count,fill){
  const b=c.b,H=.55+pitch*count;
  const a=u-width/2,r=u+width/2;
  block(b,f,a,r,.15,H,.005,.53,paint(fill));
  const front=bayFace(c,f,a+.55,r-.55,.96,.96,fill,H);
  const left=bayFace(c,f,a,a+.55,.53,.96,fill,H);
  const right=bayFace(c,f,r-.55,r,.96,.53,fill,H);
  for(let j=0;j<count;j++){
    const y=1.42+j*pitch;
    glazing(c,front,front.length/2,y,Math.min(1.67,front.length-.29),1.42,2,j,trim,.032,'room');
    for(const side of [left,right])glazing(c,side,side.length/2,y,.5,1.41,1,j+2,trim,.033,'room');
  }
  block(b,f,a-.13,r+.13,H-.13,H+.076,-.07,1.119,trim);
}
function bayFace(c,f,a,r,loD,hiD,col,h){
  const p=xz(f.point(a,0,loD)),q=xz(f.point(r,0,hiD));
  const ff=frames([p,q,xz(f.point(r,0,0)),xz(f.point(a,0,0))],f.point(0,0)[1])[0];
  c.b.quad(ff.point(0,.18),ff.point(ff.length,.18),ff.point(ff.length,h),ff.point(0,h),paint(col));
  return ff;
}

function stairsBay(c,f,x,s,top,pitch,count,frameColor,seed,overEntry){
  const {b,at}=c;
  const isShort=s.form==='gable'||s.form==='timber',isBay=s.form==='bay';
  const width=isShort?1.01:1.31;
  const [px,py,pz]=f.point(x,0,.84);
  const y=Math.max(.135,at(px,pz)-py+.146);
  const threshold=porch(c,f,x,y,width,2.081,isShort?'#785748':s.blue?'#405970':['#4b6869','#65554c','#484f47'][(s.seed+seed)%3],.055,isShort,s.blue,!isShort&&(seed===1||(s.seed+seed)%3!==0));
  if(!overEntry){
    const head=Math.max(threshold+2.743,2.75);
    for(let j=1;j<count;j++){
      const iy=head+(j-1)*pitch;
      if(iy+1.39<top-.02)room(c,f,x,iy,1.39,1.32,2,s.seed+seed+j,frameColor,true,'stair');
    }
  }
  if(!isShort){
    const color=paint(isBay?s.accent:s.form==='red'?'#f1e1cd':s.wall);
    course(b,f,x-1.32,x+1.32,.32,top-.34,.044,tone(color,1.12));
  }
  if(s.number&&seed%2===0)address(c,f,x+(s.blue?1.539:isShort?.944:1.108),threshold+1.572,s.number);
  const [ex,,ez]=f.point(x,0,5);
  pad(c,[-1.08,1.08,1.13,-1.13].map((a,k)=>xz(f.point(x+a,0,k<2?.25:Math.hypot(ex-px,ez-pz)+.35))),'#afa596',.043);
}

// Street-facing pickup counters on Лысьвенская, 83 and 95. The other
// entrances open into the yard. Keep their separate existing stair flights.
function pickup(c,f,parcel,corner=false){
  const L=f.length,w=parcel?1.26:1.497,x=corner?L-2.387:parcel?4.47:L*.44;
  const l=corner?L-4.653:parcel?0:.038,r=corner?L:parcel?6.649:L-.046;
  const col=paint(parcel?'#bbb078':'#a5b7b4');
  const [px,py,pz]=f.point(x,0,.752);
  const y=Math.max(.129,c.at(px,pz)-py+.14);
  block(c.b,f,l,r,Math.min(y-.53,-.38),3.202,.006,.157,col);
  entry(c,f,x,y,w,2.065,parcel?'#553f36':'#80513c',.182,false);
  for(const sign of [-1,1])glazing(c,f,x+sign*w*.25,y+.614,w*.5-.051,1.32,1,sign+3,parcel?metal:trim,.362,'shop');
  const h=y+2.21;
  const p=f.point;
  if(!parcel){
    for(const u of [2.18,5.29,14.54])glazing(c,f,u,1.021,u<4?1.377:1.945,1.566,2,Math.floor(u*8),trim,.182,'shop');
    plaque(c,f,4.145,3.31,.238,'WILDBERRIES',5.217,.497,'#8d3466');
    block(c.b,f,L-2.79,L-1.24,y,2.418,.141,.203,paint('#777873'));
    airUnit(c,f,6.894,2.149,.16);
    plane(c.b,f,L-2.563,L-1.373,2.174,2.292,.218,zinc);
    block(c.b,f,L-2.692,L-2.656,.836,1.245,.196,.261,zinc);
  }else if(!corner){
    plaque(c,f,1.465,2.777,.203,'OZON',1.703,.465,'#304e79');
    plaque(c,f,x-.963,1.973,.198,'OZON',.535,.268,'#943a69');
  }
  const roof=paint(parcel?'#814b3b':'#6e6259');
  for(const side of [-1,1]){
    const q=x+side*1.418;
    c.b.quad(p(x,h+.452,.084),p(q,h+.049,.084),p(q,h-.052,1.394),p(x,h+.364,1.394),roof);
    c.b.face(p(q,h-.052,1.393),p(x,h+.364,1.393),p(x,h-.052,1.393),paint(parcel?'#704738':'#d4cdba'));
    beam(c.b,p(q,h-.052,1.396),p(x,h+.364,1.396),.058,.084,roof);
    const v=x+side*(w/2+.264);
    beam(c.b,p(v,y-.076,.817),p(v,y+.739,.817),.037,.037,metal);
    beam(c.b,p(v,y+.756,.86),p(v,y+.854,.151),.044,.042,metal);
  }
  c.detail(q=>{
    if(parcel)for(let v=l+.152;v<r-.055;v+=.138)plane(q,f,v-.008,v+.008,-.13,3.167,.167,tone(col,.76));
    else for(let v=.076;v<3.18;v+=.144)plane(q,f,l,r,v,v+.012,.168,tone(col,.71));
  });
}

// The aperture schedule belongs to the wall. The same cuts are used for
// panel repairs, ground floor paint and the structural brickwork.
function finish(c,f,s,low,h,pitch,side,tag,mat){
  const b=c.b,L=f.length,small=s.form==='gable',hip=s.form==='hip',end=side==='end';
  const base=s.base||(small||hip?'#d1cbbc':'#8e887b');
  surface(c.stone,f,0,L,low,.62,0,base);
  surface(c.stone,f,0,L,.55,.623,.012,tone(base,.732));
  course(c[mat],f,0,L,.62,h,0,paint(s.wall));
  if(s.lower)course(c.plaster,f,0,L,.62,3.383,.009,paint(s.lower));
  if(mat==='stone'||s.redJoint)panelSeams(c,f,s,h,pitch,end);
  if(hip||small){
    const brick=s.accent==='#945444';
    if(s.highBand){
      for(const y of [4.359,4.732,5.102,5.478,5.859])course(c.brick,f,0,L,y,y+.104,.024,paint('#965946'));
    }else if(!s.plaster){
      course(b,f,0,L,3.29,3.368,.025,paint(brick?s.accent:tone(s.wall,.77)));
      if(brick)for(let j=.126;j<L-.255;j+=.546)plane(b,f,j,j+.234,3.368,3.484,.026,paint(s.accent));
    }
  }
  if(s.form==='timber')for(let j=.66;j<h-.13;j+=.217)course(b,f,0,L,j,j+.023,.022,shadow);
  if(s.form==='bay'){
    course(b,f,0,L,.589,.728,.035,paint('#7a3728'));
    course(b,f,0,L,.728,.803,.036,paint('#d6cbbb'));
  }
  if(s.pipe||small&&!s.brick&&!s.plaster)gasLine(c,f,3.466,tag===s.front);
  for(const [j,x,y,d]of s.dishes||[])if(j===tag)dish(c,f,x,y,d);
  if(s.flowerBox===tag)flowers(c,f,5.946,3.927,.169);
  if(s.ac&&side==='out'){
    airUnit(c,f,L*.397,5.029);
    airUnit(c,f,L*.601,7.964);
  }
  if(s.rail&&L>4)c.detail(q=>{
    const rise=s.roofStyle==='lowHip'||s.form==='bay'?.08:.172;
    const level=h+rise;
    plane(q,f,0,L,level+.383,level+.421,-.063,metal);
    plane(q,f,0,L,level+.159,level+.188,-.062,metal);
    const n=Math.ceil(L/2.321);
    for(let i=0;i<=n;i++){
      const u=i*L/n;
      plane(q,f,u-.018,u+.018,h-.08,level+.417,-.057,metal);
    }
  });
  block(b,f,-.07,L+.07,h-.221,h-.09,-.044,.151,tone(s.wall,.77));
  if(!s.blocked?.includes(tag)&&end&&!s.twinEnds&&!s.rearWing&&L>8&&s.number&&tag===(s.front+1)%s.sides){
    const x=s.parcel===tag?L-1.2:.974;
    address(c,f,x,2.769,s.number);
  }
}

function facade(c,f,s,side,h,level,tag){
  const {b}=c,L=f.length,F=s.floors;
  const bayHouse=s.form==='bay',panels=['block','band'].includes(s.form);
  const small=s.form==='gable'||s.form==='timber',hip=s.form==='hip';
  const end=side==='end',front=side==='in',base=.59;
  const seed=s.seed+tag*827,frameColor=paint(s.form==='timber'?'#d5ccb9':'#e7e2d6');
  if(L<2.2||s.blocked?.includes(tag))return;
  if(end&&(panels||bayHouse||s.form==='red'||s.blankEnds)){
    if(L>6&&s.blankEnds)drain(c,f,.26,-.1,h,metal);
    return;
  }
  if(s.pickup===tag)pickup(c,f,false);
  if(s.parcel===tag)pickup(c,f,true);
  // The corner counter on Лысьвенская, 95 and the shop on № 83
  // stay on the street even when the residential stairs face the yard.
  const shop=s.shop && tag===(s.storeEdge??s.front);
  const corner=tag===s.parcelReturn;
  if(corner)pickup(c,f,true,true);
  const axes=front&&s.axes?.length?s.axes:front?Array.from({length:s.entries},(_,j)=>L*(j+.5)/s.entries):[];
  const boxes=balconies(s,side,L,axes,tag);
  for(const [k,u]of axes.entries())if(u>1.06&&u<L-1.06)stairsBay(c,f,u,s,h,level,F,frameColor,k,s.overEntry);
  const reserved=axes.map(u=>[u,small?2.11:2.76]);
  for(const [j,opt]of boxes.entries()){
    const x=opt.x*L,w=opt.width;
    if(x-w/2<.103||x+w/2>L-.103)continue;
    loggia(c,f,x,w,base,level,F,seed+j+3,s.accent,s.form,opt,s);
    if(opt.first===1&&!opt.aboveDoor)room(c,f,x,base+.772,w>2.56?1.899:1.263,1.432,w>2.56?3:2,seed+j,frameColor);
    reserved.push([x,w]);
  }
  if(bayHouse&&!front){
    for(const location of [.122,.312,.69,.882]){
      bay(c,f,L*location,3.21,level,F,s.accent);
      reserved.push([L*location,3.21]);
    }
  }
  const spans=[];
  let lo=.64;
  for(const [u,w]of reserved.sort((a,b)=>a[0]-b[0])){
    spans.push([lo,u-w*.5-.16]);
    lo=Math.max(lo,u+w*.5+.16);
  }
  spans.push([lo,L-.64]);
  const blank=s.brickedUp&&end;
  for(const [start,stop]of spans){
    const space=stop-start;
    if(space<1.46)continue;
    const n=tag===s.pickup?6:end&&!reserved.length
      ?Math.max(1,Math.min(s.loftPair?5:2,Math.floor(space/2.16)))
      :Math.max(1,Math.round(space/(small?2.94:s.narrow?3.26:3.14)));
    for(let i=0;i<n;i++){
      const norm=(i+.5)/n;
      const x=end&&!reserved.length&&n===2?L*(.343+.314*i):start+norm*space;
      const w=Math.min(space/n-.58,tag===s.pickup&&[1,4].includes(i)?1.677:small?1.117:hip||s.narrow?1.317:bayHouse?1.666:1.547);
      const key=seed+i*37+Math.round(x*7);
      for(let j=0;j<F;j++){
        const y=base+j*level+.772,idx=key+j*13;
        if(!j&&((shop&&Math.abs(x-L/2)<2.801+w/2)||tag===s.pickup||tag===s.parcel&&x-w*.5<6.728||corner&&x+w*.5>L-4.678))continue;
        if(blank||s.bricked&&s.bricked[0]===tag&&s.bricked[1]===j&&s.bricked[2]===i){
          plane(b,f,x-w/2-.038,x+w/2+.038,y-.021,y+1.446,.039,tone(s.wall,.68));
          surface(c.brick,f,x-w/2,x+w/2,y,y+1.419,.053,tone(s.wall,1.11));
          continue;
        }
        const vintage=small&&idx%5<2||s.oldFrames&&idx%3===1;
        const frame=vintage?paint(idx%2?'#92745b':'#a48c75'):idx%12===4?lightWood:frameColor;
        const panes=w>1.529&&idx%5!==2?3:2;
        room(c,f,x,y,w,small?1.543:1.432,panes,idx,frame,vintage||idx%7===4);
        if(bayHouse)block(b,f,x-w*.5-.185,x+w*.5+.185,y+1.482,y+1.731,.012,.116,paint(s.accent));
        if(s.grilles&&j===0)c.detail(q=>{
          for(let k=1;k<=7;k++)plane(q,f,x-w/2+k*w/8-.012,x-w/2+k*w/8+.012,y+.02,y+1.517,.031,trim);
          for(const v of [.236,.741,1.186])plane(q,f,x-w/2,x+w/2,y+v,y+v+.028,.041,trim);
        });
      }
      const [xx,yy,zz]=f.point(x,0);
      if(c.at(xx,zz)-yy<.07&&i%2===0&&tag!==s.pickup){
        plane(b,f,x-.354,x+.354,.169,.374,.044,paint('#504e42'));
        c.detail(q=>{for(let k=1;k<=3;k++)plane(q,f,x-.349,x+.349,.166+k*.052,.181+k*.052,.062,metal);});
      }
    }
  }
  if(L>5&&!end&&!boxes.some(x=>x.inset))for(const x of [.328,L-.332]){
    if(corner&&x>L-4.68)continue;
    const [px,py,pz]=f.point(x,0,.277);
    drain(c,f,x,c.at(px,pz)-py-.064,h,zinc);
  }
  if(shop){
    const x=L*.5;
    block(b,f,x-2.75,x+2.75,.16,3.16,0,.37,paint('#d1b792'));
    entry(c,f,x,.39,1.45,2.07,'#deddd4',.41,false,true);
    for(const a of [-1.79,1.79])glazing(c,f,x+a,.91,1.35,1.38,2,seed,trim,.399,'shop');
    plaque(c,f,x,2.908,.49,s.shop,5.39,.631,'#294971');
  }
}

const lightWood=paint('#bbab93');

function attic(c,f,H,rise,pair){
  const u=f.length/2,b=c.b;
  for(const x of pair?[u-.96,u+.96]:[u]){
    const col=paint(pair?'#d8d4bf':'#908372');
    const y=H+rise*.378;
    block(b,f,x-.426,x+.426,y-.061,y+.78,-.082,.048,col);
    plane(b,f,x-.344,x+.344,y+.034,y+.693,.062,shadow);
    if(pair)glazing(c,f,x,y+.036,.694,.631,1,6,trim,.079,'stair');
    else c.detail(q=>{
      for(let i=0;i<6;i++)plane(q,f,x-.352,x+.352,y+.084+i*.096,y+.117+i*.096,.084,metal);
    });
  }
  c.detail(n=>{
    for(let x=.32;x<f.length-.13;x+=.224){
      const h=rise*(1-Math.abs((x-u)/u));
      if(h>.121)plane(n,f,x-.013,x+.013,H+.018,H+h-.066,.018,paint('#45382f'));
    }
  });
}
function dormer(c,f,H){
  const u=f.length*.5,b=c.b,p=f.point;
  block(b,f,u-.559,u+.559,H+.262,H+1.293,-3.668,-1.026,paint('#61574c'));
  b.face(p(u-.56,H+1.288,-1.025),p(u+.56,H+1.288,-1.025),p(u,H+1.682,-1.025),paint('#574f41'));
  for(const d of [-1,1]){
    b.quad(p(u,H+1.693,-.884),p(u+d*.686,H+1.234,-.884),p(u+d*.686,H+1.234,-3.614),p(u,H+1.693,-3.614),metal);
  }
  plane(b,f,u-.396,u+.396,H+.711,H+1.226,-1.01,shadow);
  c.detail(q=>{
    for(let k=1;k<6;k++)plane(q,f,u-.41,u+.41,H+.702+k*.084,H+.731+k*.084,-.987,zinc);
  });
}

export function flats(c,r,spec,key){
  const s=survey(spec,key),{b}=c,F=s.floors,dim=levels(c.at,r);
  const tall=['block','band','line'].includes(s.form);
  const pitch=s.form==='timber'?2.837:s.form==='bay'?3.072:2.91,H=pitch*F+(tall?1.566:.935);
  const Y=dim.base,all=frames(r,Y);
  const n=r.length,front=s.front,full=all[front],W=full.length;
  s.sides=n;
  const mat=s.brick?'brick':s.plaster||s.form==='timber'||s.form==='gable'||s.redJoint?'plaster':tall||s.coarse?'stone':'brick';
  for(let j=0;j<n;j++){
    const f=all[j],dot=full.nx*f.nx+full.nz*f.nz;
    const side=j===front?'in':dot<-.86&&f.length>W*.55?'out':'end';
    f.openings=[];
    f.jamb=tone(s.wall,.721);
    f.lintel=tone(s.wall,.417);
    facade(c,f,s,side,H,pitch,j);
    finish(c,f,s,dim.lo-Y-.58,H,pitch,side,j,mat);
    f.openings=null;
  }
  const roof=s.roof;
  if(!s.roofStyle&&(tall||s.form==='long')){
    flat(c,r,Y,H,roof,tone(s.wall,.71),.172);
    for(let i=0;i<s.entries;i++){
      const x=s.axes?.[i]??W*(i+.5)/s.entries;
      shaft(c,full,x,H-.01,2.7,1.12,-2.91);
      if(x>4.9)shaft(c,full,x-3.49,H-.01,1.231,.826,-6.68);
    }
  }else{
    const half=all[(front+1)%n].length/2;
    const lowHip=s.roofStyle==='lowHip',hip=s.form==='hip'||s.form==='bay'||lowHip;
    const rise=lowHip?1.428:hip?clamp(half*.313,1.67,2.57):clamp(half*.459,2.12,3.22);
    if(n===4){
      gable(c,r,Y,H,rise,roof,hip?s.wall:'#706151',front,hip?half*.81:0,.435);
      for(const j of [(front+1)%n,(front+3)%n]){
        if(!hip)attic(c,all[j],H,rise,s.redJoint);
        else if(s.dormer)dormer(c,all[j],H);
      }
      for(let i=0;i<s.entries;i++){
        const x=W*(i+.5)/s.entries;
        shaft(c,full,x,H+rise*.41,.834,rise*.61+.66,-half+.86,lowHip?'#dad4c4':s.form==='gable'?'#aa775a':'#b99e82');
      }
      if(s.form==='bay'){
        const f=all[(front+2)%n],u=f.length*.479,[x,,z]=f.point(u,0,-.47);
        shell(b,x,z,Y+H-.27,Y+H+.76,1.23,1.23,paint(s.accent),10);
        shell(b,x,z,Y+H+.72,Y+H+2.84,1.416,0,metal,10);
      }
    }else{
      hippedRoof(b,c.polygon,r,Y+H,rise,paint(roof),'hip',paint(s.wall));
      shaft(c,full,W*.56,H+.18,.798,rise+.41,-3.24);
      if(s.pickup){
        const f=all[s.pickup];
        shaft(c,f,f.length*.512,H+.132,.601,rise+.626,-3.692,'#b49c7a');
      }
    }
  }
}
