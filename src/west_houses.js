// Repeated construction details in the villages of the western valley.
// An individual footprint, entrance side and local eave level come first.
// The small pieces of joinery are variations, not address observations.
import {ruralRoof} from './west_roofs.js';
import {casement,veranda,storeDoor} from './west_joinery.js';
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,skin,steps,hippedRoof,chimney,label,window as sash,foundation} from './ne_pol_houses.js';
import {newtownPane,faceTile,ironDoor} from './newtown_faces.js';

const timber=['#a27954','#bd9162','#8f7154','#b5936b','#936d4d','#bf8960','#b29a71','#93765b'];
const siding=['#e5d6b8','#aed0bd','#c9b491','#8faeae','#e1c79b','#dbd8bf','#a3b78d','#ceb699'];
const stones=['#b58468','#bc7356','#cfbd9f','#d9c7af','#bcaa90','#cfcbc1','#d6b49a','#c38764'];
const roofs=['#95877a','#767975','#84847f','#8b503e','#848785','#796d65','#868983','#9e9b90','#448271','#7b8d9a'];
const edging=['#e6ecd9','#acc7be','#e4c893','#b0d4de','#78adbd','#e9e2bf','#f2e5cb','#97b5ab'];
const doors=['#346d68','#584a3c','#466380','#754e3b','#827464','#536479'];
const stone=col('#847e72'),shadow=col('#514b40'),enamel=col('#eee8d7'),zinc=col('#989e9a');
const barn=new Set(['shed','garage','barn','bath','farm','industrial']);
const home=new Set(['cottage','house']);
const pick=(v,n)=>v[(n>>>0)%v.length];
export function salt(id){
  let k=11939;
  for(const c of String(id))k=Math.imul(k^c.charCodeAt(0),16777619);
  return (k^(k>>>16))>>>0;
}
export function middle(p){
  let x=0,z=0;
  for(const a of p){x+=a[0];z+=a[1]}
  return [x/p.length,z/p.length];
}
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
export function doorClearance(f,u,w,near,owner,limit){
  // Protect the stair nose as well as its axis. Account for the whole road
  // width and leave a little exposed ground at the foot of the last riser.
  const [x,,z]=f.point(u,0);
  let gap=limit;
  for(const [a,b,margin,target] of near){
    // A garden path may terminate at the door, underneath the steps.
    if(target===owner||(!target&&margin<.1))continue;
    const ax=a[0]-x,az=a[1]-z,bx=b[0]-x,bz=b[1]-z;
    const s=-ax*f.nz+az*f.nx,t=-bx*f.nz+bz*f.nx;
    const d=ax*f.nx+az*f.nz,e=bx*f.nx+bz*f.nz;
    const side=w/2+margin+.14;
    if(Math.max(d,e)<-margin||Math.min(s,t)>side||Math.max(s,t)<-side)continue;
    let first=0,last=1;
    if(Math.abs(t-s)>.0001){
      const l=(-side-s)/(t-s),r=(side-s)/(t-s);
      first=Math.max(0,Math.min(l,r));last=Math.min(1,Math.max(l,r));
    }
    const a0=d+(e-d)*first,a1=d+(e-d)*last;
    if(Math.max(a0,a1)>=-margin)gap=Math.min(gap,Math.max(0,Math.min(a0,a1)-margin-.18));
  }
  return gap;
}

function door(c,f,u,top,stepY,r,trim,wide,canopy,paint,seed,publicDoor,porch){
  const h=Math.min(2.15,top-stepY-.23);
  const half=Math.min(wide*.35,publicDoor?.86:.5);
  if(h<1||half<.25)return;
  plane(c.detail,f,u-half-.09,u+half+.09,stepY-.03,stepY+h+.09,.025,trim);
  if(publicDoor){
    for(const s of [-1,1]){
      const a=u+(s<0?-half:0),b=a+half;
      plane(c.detail,f,a,b,stepY,stepY+h,.045,paint);
      newtownPane(c.glass,f,a+.065,b-.065,stepY+.6,stepY+h-.075,.064,seed+s,'hall');
      const q=u+s*.1;
      plane(c.fine,f,q-.025,q+.025,stepY+.86,stepY+1.24,.092,enamel);
    }
  }else if(seed%3===0)faceTile(c.glass,f,u-half,u+half,stepY,stepY+h,.056,ironDoor);
  else{
    skin(c.boards,f,u-half,u+half,stepY,stepY+h,.054,paint,2.1,2.5);
    for(const t of [stepY+.16,stepY+h-.2])
      plane(c.fine,f,u-half+.06,u+half-.06,t,t+.06,.071,shadow);
    if(seed%4!==0)newtownPane(c.glass,f,u-half+.11,u+half-.11,stepY+1.24,stepY+h-.16,.083,seed,'hall');
    block(c.fine,f,u+half-.13,u+half-.085,stepY+.83,stepY+1.05,.07,.14,zinc);
  }
  if(r<.28)return;
  const deep=!publicDoor&&porch!=='plain'&&r>.72&&stepY+2.18<top;
  const {landing}=steps(c,f,u,stepY,wide,r,{landing:publicDoor?1.04:deep?.995:.77,deck:publicDoor?'#97968b':'#72604c',
    edge:publicDoor?'#b7ad96':'#a68e71',tread:.285,rails:publicDoor&&r>1.28?'#434f4c':null});
  if(!canopy||r<.46)return;
  if(deep&&veranda(c,f,u,stepY,landing,wide,top,paint,trim,seed,porch==='veranda'))return;
  const y=Math.min(stepY+h+.37,top-.10),l=u-wide/2-.04,t=u+wide/2+.04,front=Math.min(1.22,r);
  if(seed%4===1&&!publicDoor&&y+.43<top+.18){
    for(const e of [l,t])c.slate.quad(f.point(e,y,0),f.point(e,y,front),f.point(u,y+.41,front),f.point(u,y+.41,0),paint);
    c.detail.face(f.point(l,y,front),f.point(t,y,front),f.point(u,y+.41,front),trim);
  }else{
    c.slate.quad(f.point(l,y+.12,0),f.point(t,y+.12,0),f.point(t,y,front),f.point(l,y,front),paint);
    plane(c.detail,f,l,t,y-.105,y,front,trim);
  }
  for(const a of [l+.12,t-.12]){
    if(r>.92&&seed%3!==0)beam(c.detail,f.point(a,stepY,.65),f.point(a,y,.65),.083,.083,trim);
    else beam(c.detail,f.point(a,y-.56,0),f.point(a,y-.05,front*.81),.055,.055,shadow);
  }
}
function greenhouse(c,p,Y){
  let i=0;
  for(let k=1;k<4;k++)if(length(p[k],p[(k+1)%4])>length(p[i],p[(i+1)%4]))i=k;
  const f=wallFrame(p[i],p[(i+1)%4],Y),w=f.length,d=length(p[i],p[(i+3)%4]);
  const base=col('#867868'),foil=col('#d4e1d8'),steel=col('#81948b');
  const at=(u,t)=>f.point(u,.73+Math.sin(t)*Math.min(1.6,d*.48),-(.5-.5*Math.cos(t))*d);
  for(const z of [0,-d]){
    plane(c.b,f,0,w,-.4,.14,z,base);
    plane(c.b,f,0,w,.14,.74,z,foil);
  }
  for(const u of [0,w]){
    c.b.quad(f.point(u,-.35),f.point(u,-.35,-d),f.point(u,.74,-d),f.point(u,.74),foil);
    for(let i=0;i<6;i++)c.b.face(f.point(u,.72,-d/2),at(u,Math.PI*i/6),at(u,Math.PI*(i+1)/6),foil);
    for(const x of [-d/2-.37,-d/2+.37])beam(c.detail,f.point(u,.06,x),f.point(u,1.68,x),.047,.047,steel);
  }
  for(let i=0;i<6;i++){
    const a=Math.PI*i/6,b=Math.PI*(i+1)/6;
    c.b.quad(at(0,a),at(0,b),at(w,b),at(w,a),foil);
    const m=Math.max(1,Math.round(w/1.25));
    for(let k=0;k<=m;k++){
      const x=k*w/m;
      const q=(x,t)=>{const v=at(x,t);v[1]+=.023;return v};
      c.fine.quad(q(x-.022,a),q(x+.022,a),q(x+.022,b),q(x-.022,b),steel);
    }
  }
}
function gates(c,f,high,seed,old){
  const w=f.length,h=Math.min(3.95,high-.22),paint=col(pick(doors,seed));
  const n=Math.max(1,Math.floor(w/(old?4.82:3.63))),step=w/n;
  for(let i=0;i<n;i++){
    const m=step*(i+.5),r=Math.min(1.58,step*.43);
    plane(c.detail,f,m-r-.064,m+r+.064,.03,h+.068,.04,shadow);
    for(const s of [-1,1]){
      const a=s<0?m-r:m+.02;
      skin(c.metal,f,a,a+r-.018,.065,h,.063,paint,.99,2);
      const hinge=s<0?a+.089:a+r-.10;
      if(!old&&w<9)for(const t of [.32,h-.53])
        plane(c.fine,f,hinge-.036,hinge+.036,t,t+.193,.114,zinc);
      plane(c.fine,f,a,a+r-.02,.23,.30,.079,shadow);
      plane(c.fine,f,a,a+r-.02,h-.32,h-.25,.079,shadow);
      plane(c.fine,f,m+s*.108-.03,m+s*.108+.03,.86,1.03,.091,zinc);
    }
  }
}

function balcony(c,f,m,y,w,seed,wall){
  const a=m-w*.52,b=m+w*.52,rail=col(pick(doors,seed+4));
  block(c.detail,f,a-.085,b+.085,y-.13,y,0,.94,stone);
  plane(c.boards,f,a,b,y+.07,y+.91,.92,rail);
  for(const u of [a,b])c.detail.quad(f.point(u,y),f.point(u,y,.92),f.point(u,y+.93,.92),f.point(u,y+.93),rail);
  for(const v of [a,(a+b)*.5,b])plane(c.fine,f,v-.022,v+.022,y+.01,y+1.05,.945,shadow);
  plane(c.fine,f,a,b,y+.98,y+1.05,.94,shadow);
  if(seed%3===0){
    for(const u of [a,b])c.detail.quad(f.point(u,y+1),f.point(u,y+1,.92),f.point(u,y+2.44,.92),f.point(u,y+2.44),wall);
    for(let k=0;k<3;k++)newtownPane(c.glass,f,a+k*(b-a)/3,a+(k+1)*(b-a)/3,y+1,y+2.41,.93,seed+k);
    block(c.detail,f,a,b,y+2.42,y+2.49,0,.99,zinc);
  }
}

// Distribute the observed lights among the sections either side of the
// door(s). Leaving a blank end wall is different from an unspecified count.
function bays(intervals,count,pitch,min){
  const lengths=intervals.map(([a,b])=>Math.max(0,b-a));
  if(count==null)return lengths.map(w=>w<min?0:Math.max(1,Math.round(w/pitch)));
  const row=lengths.map(()=>0);
  for(let k=0;k<count;k++){
    let best=-1,value=0;
    for(let i=0;i<lengths.length;i++){
      const d=lengths[i]/(row[i]+1);
      if(d>.88&&d>value){best=i;value=d}
    }
    if(best===-1)break;
    row[best]++;
  }
  return row;
}
function entrances(w,entries,wide){
  if(Array.isArray(entries))return entries.map(u=>u*w).filter(u=>u>wide*.5&&w-u>wide*.5).sort((a,b)=>a-b);
  const n=Math.max(1,Math.min(entries??1,Math.floor(w/(wide+.9))));
  return Array.from({length:n},(_,j)=>w*(j+.5)/n);
}
function blindWall(c,f,stepY,high,paint,seed){
  const w=f.length;
  if(w<3.26||high<1.94||seed%4===0)return;
  const u=w*(seed%3===1?.36:.57),y=Math.min(high-.74,stepY+1.21);
  const frame=paint.clone().multiplyScalar(1.31);
  plane(c.detail,f,u-.39,u+.39,y,y+.49,.029,frame);
  newtownPane(c.glass,f,u-.34,u+.34,y+.044,y+.447,.046,seed,'hall');
  plane(c.fine,f,u-.022,u+.022,y,y+.49,.058,frame);
}

export function house(c,item,near){
  const p=item.p,seed=salt(item.id??p[0]),kind=item.kind;
  const farm=barn.has(kind),rural=home.has(kind),isBlock=kind==='block',privateDoor=rural||kind==='bath';
  const [cx,cz]=middle(p);
  const Y=c.at(cx,cz);
  if(kind==='greenhouse'&&p.length===4)return greenhouse(c,p,Y);
  const floors=item.levels??(isBlock?2:1);
  const face=p.map((pt,i)=>wallFrame(pt,p[(i+1)%p.length],Y));
  const lengths=face.map(a=>a.length);
  const long=Math.max(...lengths),short=p.length===4?Math.min(...lengths):Math.min(14,long*.62);
  const low=kind==='shed'||kind==='bath'||kind==='garage';
  const plant=kind==='industrial'||kind==='farm';
  const levels={garage:2.47,shed:2.26,greenhouse:1.93,bath:2.66,barn:3.47,farm:4.13,industrial:5.36,ruin:1.24,tower:9.67};
  const high=item.height??levels[kind]??(rural?2.88*floors+.245+(seed%6)*.071:3.01*floors+.48);
  const shape=item.shape??(kind==='garage'||kind==='shed'&&seed%3===0?'shed':
    isBlock&&floors>2||p.length!==4&&!rural&&!isBlock?'flat':seed%5===1?'hipped':'gable');
  const kindWall=({boards:c.boards,log:c.log,plaster:c.plaster,brick:c.brick})[item.finish]??
    (kind==='house'?c.log:kind==='cottage'?c.boards:
     farm?(kind==='garage'||kind==='industrial'?c.metal:kind==='bath'?c.log:c.boards):
     isBlock&&floors<3&&seed%4===0?c.boards:seed%3===1?c.plaster:c.brick);
  const paint=col(item.wall??pick(rural?(kind==='house'?timber:siding):farm?timber:stones,seed));
  const roof=col(item.roof??pick(roofs,seed>>5)),trim=col(item.trim??pick(edging,seed>>9));
  const joinery=col(pick(doors,seed>>6)),inside=paint.clone().multiplyScalar(.72);
  const {bottom,hi}=foundation(c.at,p,Y);
  const privateTint=rural||item.trim?trim:enamel;
  const stepY=farm?Math.max(.095,hi+.051):Math.min(.64,Math.max(.27+((seed>>6)&3)*.028,hi+.161));
  const front=item.front??0,street=item.streetSide??front;
  const porch=item.porchType??(rural?(seed%7<2?'veranda':seed%3===0?'open':'plain'):'plain');
  const wood=kindWall===c.log||kindWall===c.boards,logs=kindWall===c.log;
  const axis=p.length===4?(item.ridge??(lengths[0]+lengths[2]>=lengths[1]+lengths[3]?0:1)):lengths.indexOf(long);
  const cornerTrim=logs&&seed%4<2&&!item.trim?inside:privateTint;
  const angle=seed%6;
  for(const [i,f] of face.entries()){
    const w=f.length,b=c.detail,q=seed+i*83;
    if(w<.06)continue;
    if(kind==='ruin'){
      for(let j=0;j<w;j+=1.64){
        if((Math.round(j*13)+q)%5===0)continue;
        skin(c.brick,f,j,Math.min(j+1.64,w),bottom,high*(.46+.165*((q+Math.round(j))%4)),0,paint);
      }
      continue;
    }
    const facing=i===street,entry=i===front&&w>1.29;
    const shown=entry||facing;
    const corner=rural&&wood?cornerTrim:inside;
    const doorColour=col(item.doorColor??joinery);
    const wallPaint=kind==='shed'||kind==='barn'?paint.clone().multiplyScalar(.84+.08*(q%4)):paint;
    skin(c.plaster,f,0,w,bottom,stepY,0,farm?shadow:stone,2.57,1.87);
    if((kind==='shed'||kind==='barn')&&wood&&seed%3!==1){
      const p=f.point;
      kindWall.quad(p(0,stepY),p(w,stepY),p(w,high),p(0,high),wallPaint,
        [[0,0],[0,w/2.68],[high/3,w/2.68],[high/3,0]]);
    }else skin(kindWall,f,0,w,stepY,high,0,wallPaint,kindWall===c.metal?1.05:2.36,logs?2.57:2.39);
    if(!farm||shown)plane(c.b,f,0,w,high-.135,high+.019,.022,shadow);
    if(!farm&&w>1.21){
      const post=logs?.178:.129;
      for(const a of [0,w-post])plane(b,f,a,a+post,stepY,high-.085,.037,corner);
      plane(b,f,0,w,high-.218,high-.127,.044,corner);
      if(isBlock)for(let h=1;h<floors;h++)plane(b,f,0,w,h*(high-stepY)/floors+stepY-.12,h*(high-stepY)/floors+stepY,.026,privateTint);
      if(rural&&shown){
        plane(b,f,0,w,stepY-.047,stepY+.068,.044,inside);
        if(logs){
          for(const a of [0,w-post]){
            const u=a<.1?a+post:a;
            b.quad(f.point(u,stepY,0),f.point(u,high-.17,0),f.point(u,high-.17,.094),f.point(u,stepY,.094),inside);
            plane(b,f,a,a+post,stepY,high-.17,.095,corner);
          }
        }
        if(stepY>.37&&w>3.94){
          const a=w*(.21+.029*(seed%3));
          plane(c.fine,f,a-.15,a+.15,stepY-.218,stepY-.087,.043,shadow);
        }
      }
    }
    if(farm&&entry&&kind!=='bath'){
      if(kind==='shed'||kind==='barn')storeDoor(c,f,high,q,paint,kind==='barn');
      else gates(c,f,high,q,kind!=='garage');
      continue;
    }
    if(farm&&!plant&&kind!=='bath'){
      if((kind==='barn'||kind==='shed')&&facing)blindWall(c,f,stepY,high,paint,q);
      continue;
    }
    const civic=!privateDoor&&!farm,doorWidth=Math.min(w-.24,civic?2.01:porch==='plain'?1.45:1.98);
    const doorsAt=entry?entrances(w,item.entries,doorWidth):[];
    const landing=Math.min(stepY,Math.max(.16,stepY-.041+((seed%5)*.021)));
    for(const u of doorsAt){
      const cap=doorClearance(f,u,doorWidth,near,item,Math.min(item.porch??1.61,1.85));
      door(c,f,u,high,landing,cap,privateTint,doorWidth,!farm||kind==='bath',doorColour,q,civic,porch);
      if(u!==doorsAt[0])continue;
      const number=String(item.address||'').replace(/\s*\((?:западный|восточный) берег\)$/u,'').match(/(?:^|[ ,№])(\d+[А-Яа-яA-Za-z]?(?:\/\d+)?)$/u)?.[1];
      if(number&&w>3.02)label(c,f,Math.min(w-.36,u+doorWidth/2+.26),landing+1.7,.116,number,.48,.273);
      const title=(item.name??'').trim();
      if(title&&civic&&title.length<30&&w>3.2&&high>3.15){
        const length=Math.min(w-.42,title.length*.25+.59,5.8);
        label(c,f,u,Math.min(high-.43,3.18),.145,title.toUpperCase(),length,.47,'#245059');
      }
    }
    if(kind==='tower'||w<1.51||high<2.24)continue;
    const start=.27,intervals=[];
    let cursor=start;
    for(const u of doorsAt){
      intervals.push([cursor,u-doorWidth*.5-.11]);
      cursor=u+doorWidth*.5+.11;
    }
    intervals.push([cursor,w-start]);
    const observed=item.windows?.[i];
    const pitch=plant?4.7:rural?
      (logs?(facing?2.27:2.72):(facing?2.63:3.02))+.097*(seed%4):3.22;
    const counts=bays(intervals,kind==='bath'&&observed==null?1:observed,pitch,kind==='bath'?1:1.23);
    for(let floor=0;floor<floors;floor++){
      const storey=(high-stepY)/floors;
      const base=stepY+storey*floor;
      const row=plant?Math.min(1.06,storey*.26):kind==='bath'?.61:
        Math.min(1.58,storey*(rural?.428+.016*angle:.47));
      const y=base+Math.min(storey-row-.34,plant?storey*.51:kind==='bath'?1.21:rural?.68+.05*(seed%4):.75);
      if(floor>0&&w>=2.5)for(const u of doorsAt)sash(c,f,u,base+.43,.93,1.59,q+floor,{kind:'hall',trim:privateTint});
      for(const [part,[a,b]] of intervals.entries()){
        const span=b-a,n=counts[part];
        for(let j=0;j<n;j++){
          if(observed==null&&!shown&&floor===0&&rural&&n>1&&j===n-1&&(q>>>3)%3===1)continue;
          const u=a+span*(j+.5)/n;
          const ww=Math.min(span/n-.37,plant?2.41:kind==='bath'?.67:logs?.874+.077*(seed%4):1.27+.075*(seed%4));
          if(ww<.47)continue;
          const k=q+floor*157+j*7+67*part;
          const balconySide=isBlock&&floor>0&&!entry&&w>long*.73&&(j+seed)%3===1;
          if(balconySide){
            newtownPane(c.glass,f,u-ww*.55,u+ww*.55,base+.1,base+2.2,.05,k);
            balcony(c,f,u,base+.093,Math.min(2.32,span/n-.21),k,paint);
          }else{
            const detailed=shown&&rural&&ww>.59;
            const carved=detailed&&logs&&seed%5===2;
            sash(c,f,u,y,ww,row,k,{trim:privateTint,carved,kind:plant||kind==='bath'?'hall':'room',
              sashes:ww>1.4?3:ww>.72?2:1});
            if(detailed)casement(c,f,u,y,ww,row,carved?1:logs?seed%3+1:(seed>>>4)%3,privateTint,joinery);
          }
        }
      }
    }
  }
  if(kind==='ruin')return;
  const eaves=Y+high;
  if(shape==='flat'||short<1.02||p.length<4){
    c.polygon(c.b,[p],eaves,roof);
    for(const f of face)plane(c.b,f,0,f.length,high-.095,high+.093,.025,zinc);
    if(long>7.5&&short>3.5){
      const f=face[lengths.indexOf(long)];
      block(c.detail,f,long*.33-.55,long*.33+.55,high-.02,high+.74,-1.76,-.99,paint);
      block(c.detail,f,long*.33-.62,long*.33+.62,high+.72,high+.84,-1.82,-.91,zinc);
    }
    return;
  }
  const span=p.length===4?(lengths[(axis+1)%4]+lengths[(axis+3)%4])*.5:short;
  const rise=item.rise??Math.min(shape==='shed'?.61:plant?3.1:rural?3.77:2.82,
    span*(shape==='shed'?.132:shape==='mansard'?.43:plant?.19:low?.239:.294+(seed%6)*.022));
  const panel=col(item.gable??(rural&&seed%4===0?trim:paint));
  if(shape==='shed'&&p.length===4)
    hippedRoof(c,c.polygon,p,eaves,rise,roof,shape,panel,null,{edgeFaces:true,highSide:front});
  else ruralRoof(c,item,face,axis,high,rise,shape,roof,panel,farm?inside:privateTint,seed,low||plant||kind==='barn');
  if((rural&&seed%6!==2||kind==='bath'||isBlock)&&rise>.43){
    const top=face[axis],len=top.length;
    const offset=p.length===4?-span*.46:-Math.min(1.26,len*.2);
    const pos=len*(.31+.08*(seed%5));
    chimney(c,top,pos,high+.025,offset,rise+.612,seed%5===1?'#dbd2bb':'#99604a');
    if(rural&&p.length===4&&seed%4===0){
      const a=top.point(len*.27,high+rise+1.51,-span*.52);
      beam(c.fine,top.point(len*.27,high,-span*.52),a,.031,.031,zinc);
      for(const y of [0,.25])beam(c.fine,[a[0]-.49,a[1]-y,a[2]],[a[0]+.49,a[1]-y,a[2]],.024,.024,shadow);
    }
  }
}
