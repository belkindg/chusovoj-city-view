// Right-bank farmsteads. Each plan ring starts on the side facing the lane.
// Side porches and paths are fitted together by tools/west_ant.py.
import plan from './west_ant_plan.json';
import {block,plane,wallFrame} from './architecture.js';
import {fronts,dressElevation,roofEnd} from './west_ant_fronts.js';
import {beam} from './plant.js';
import {col,faceAt,foundation,hippedRoof,skin,window,steps,chimney,wallBase} from './ne_pol_houses.js';

const cover={
  w:'#babeb7',s:'#858881',r:'#9d4137',o:'#805046',m:'#6e3935',
  b:'#446b91',n:'#284f92',g:'#467465',p:'#c18587',e:'#267672',k:'#577052',a:'#686761',d:'#534d49'
};
const pale=col('#d8d3bc'),dark=col('#50483e'),steel=col('#505653'),tin=col('#a4aba6');
const metres=([x,z],[a,b])=>Math.hypot(x-a,z-b);

function entrance(c,f,entry,sill,roof,trim,id){
  const [,t,limit]=entry,b=c.detail,wood=col(['#6f513d','#426764','#8b694a','#5e665d'][id%4]);
  const {landing}=steps(c,f,t,sill,1.48,limit,{deck:'#756752',edge:'#9a8367',landing:Math.min(.72,limit-.3),tread:.29});
  block(b,f,t-.57,t+.57,sill-.045,sill+2.09,-.023,.074,trim);
  plane(b,f,t-.481,t+.481,sill,sill+2.01,.093,wood);
  plane(b,f,t-.35,t+.35,sill+1.24,sill+1.84,.106,col('#445457'));
  for(const u of [t-.38,t+.025])plane(c.fine,f,u,u+.352,sill+.18,sill+1.02,.111,col('#96816b'));
  block(c.fine,f,t+.341,t+.398,sill+.94,sill+1.12,.117,.168,tin);
  const q=Math.min(1.24,limit+.09),top=sill+2.36,half=.87;
  for(const side of [-1,1]){
    const u=t+side*.68;
    beam(b,f.point(u,sill,landing-.09),f.point(u,top,landing-.09),.086,.091,trim);
    if(id%3!==1)beam(c.fine,f.point(u,sill+.79,.046),f.point(u,sill+.79,landing-.09),.073,.064,wood);
  }
  if(id%3===0){
    for(const u of [t-half,t+half])
      b.quad(f.point(u,top),f.point(u,top,q),f.point(t,top+.27,q),f.point(t,top+.27),roof);
    b.face(f.point(t-half,top,q),f.point(t+half,top,q),f.point(t,top+.27,q),trim);
  }else{
    b.quad(f.point(t-half,top+.17),f.point(t+half,top+.17),f.point(t+half,top,q),f.point(t-half,top,q),roof);
  }
  plane(b,f,t-half,t+half,top-.09,top+.01,q,trim);
}

function sideWindows(c,f,left,right,y,view,id){
  const span=right-left;
  if(span<1.38)return;
  const historic=view.material==='log'||view.carve;
  const count=Math.min(4,Math.max(1,Math.floor((span+.17)/(historic?3.51:3.06))));
  const gap=span/count,w=Math.min(gap-.42,historic?.862:1.166);
  for(let i=0;i<count;i++){
    const x=left+(i+.5)*gap;
    const h=historic?1.239:1.32;
    window(c,f,x,y+.752,w,h,id*41+i,{trim:view.frame,kind:i?'room':'hall',depth:.011});
    if(historic)plane(c.detail,f,x-w/2,x+w/2,y+1.55,y+1.595,.091,view.frame);
  }
}

// The old dachas have a steep lower pitch and a short cap above the
// attic. Keep the outline, cladding and changes of pitch on both ends.
function mansard(c,p,Y,eave,rise,roof,view,index){
  const f=faceAt(p,0,Y),w=f.length,d=metres(p[1],p[2]);
  const elbow=rise*(index===252?.64:index===18?.712:.67);
  const xEdge=index===252?.098:index===21?.142:.124;
  const profile=[[-.31,eave-.13],[w*xEdge,eave+elbow],[w*.5,eave+rise],
    [w*(1-xEdge),eave+elbow],[w+.31,eave-.13]];
  const face=(i,z)=>f.point(profile[i][0],profile[i][1],z);
  const edge=index===256?col('#39869a'):index===252?col('#1e5653'):view.frame;
  for(let i=0;i<4;i++){
    const a=profile[i],b=profile[i+1],length=(d+.63)/2.2;
    c.slate.quad(face(i,.32),face(i+1,.32),face(i+1,-d-.31),face(i,-d-.31),roof,
      [[0,a[1]*.32],[0,b[1]*.32],[length,b[1]*.32],[length,a[1]*.32]]);
    for(const depth of [.32,-d-.31]){
      const left=face(i,depth),right=face(i+1,depth);
      c.detail.quad(left,right,f.point(b[0],b[1]-.122,depth),f.point(a[0],a[1]-.122,depth),edge);
    }
  }
  for(const u of [0,w]){
    const t=u?u+.31:-.31;
    c.detail.quad(f.point(u,eave-.13),f.point(t,eave-.13),f.point(t,eave-.13,-d),f.point(u,eave-.13,-d),edge);
  }
  for(const side of [0,2]){
    const g=faceAt(p,side,Y),point=(t,h)=>g.point(t,h,.03);
    const a=point(-.31,eave-.13),b=point(w+.31,eave-.13),l=point(w*xEdge,eave+elbow);
    const r=point(w*(1-xEdge),eave+elbow),tip=point(w*.5,eave+rise);
    c.boards.quad(a,b,r,l,view.end,[[0,0],[0,w*.4],[elbow*.44,w*(1-xEdge)*.4],[elbow*.44,w*xEdge*.4]]);
    c.boards.face(l,r,tip,view.end,[[elbow*.44,w*xEdge*.4],[elbow*.44,w*(1-xEdge)*.4],[rise*.44,w*.2]]);
    if(!side&&(index===77||index===123)){
      const P=(u,t)=>g.point(u,eave+t,.052);
      const y=elbow*.97,margin=w*xEdge+.06;
      for(let m=0;m<6;m++){
        const k=(w-2*margin)/6,u=margin+m*k,v=u+k;
        const q=m%2?1:-1;
        c.boards.quad(P(u,.042),P(v,.042),P(v,y),P(u,y),view.end,
          [[0,0],[k*.41,q*k*.39],[k*.41-q*y*.32,y*.33+q*k*.39],[-q*y*.32,y*.33]]);
      }
    }
    plane(c.detail,g,-.19,w+.19,eave-.15,eave+(index===256?.083:.018),.091,edge);
    if(!side||view.roof==='longMansard')roofEnd(c,g,index,eave,rise,view,false,true);
    else if(index!==406&&view.loft!=='shutter')window(c,g,w*.5,eave+.55,.915,1,index+812,{trim:view.frame,depth:.05});
  }
}

// The 1966 view in the Kuznetsov family album shows projecting log ends
// and deep timber eaves on the older four-sided roofs. The log material
// repeats every twelve courses. Match the return joints to those courses.
function logReturn(c,f,base,top,side){
  const pitch=2.42/12,cut=col('#a47a50'),core=col('#654934'),shade=col('#48372d');
  const i=side===1?0:f.length;
  const u=i+side*.087;
  const start=Math.ceil(base/pitch)+.5;
  for(let j=0;start+j<top/pitch;j++){
    const y=pitch*(start+j),span=.173+.028*((j+(side===1?0:1))%2);
    const edge=(n,d)=>f.point(u+.104*Math.cos(n*Math.PI/3),y+.103*Math.sin(n*Math.PI/3),d);
    const colour=j%3?cut:col('#916942');
    for(let n=0;n<6;n++){
      if(n<4)c.fine.face(edge(0,span),edge(n+1,span),edge(n+2,span),colour);
      if(n===1||n===4||(side===1)===(n===2||n===3))
        c.fine.quad(edge(n,0),edge(n+1,0),edge(n+1,span),edge(n,span),n<3?core:shade);
    }
  }
}

// Both gables have a raised middle section. On Полевая it carries a
// fanlight. At the eastern bend the roof shelters a deep timber balcony.
function raisedGable(c,p,Y,eave,rise,roof,view,index){
  const deck=view.loft==='porch';
  const f=faceAt(p,0,Y),w=f.length,d=metres(p[1],p[2]),l=w*(deck?.194:.237);
  const step=rise*(deck?.329:.401),cap=rise*(deck?.617:.724);
  const profile=[[-.14,0],[l,step],[l,cap],[w*.5,rise],[w-l,cap],[w-l,step],[w+.14,0]];
  const darkRust=col('#875344'),aged=col('#928066');
  for(let i=0;i<6;i++){
    const [a,y]=profile[i],[b,t]=profile[i+1];
    const r=y*.473,s=t*.473,h=d*.44;
    const surface=a===b?c.boards:c.slate;
    const paint=a===b?view.end:!deck&&(i===2||i===3)?darkRust:roof;
    const D=a===b?.024:deck&&(i===2||i===3)?1.284:.214;
    surface.quad(f.point(a,eave+y,D),f.point(b,eave+t,D),
      f.point(b,eave+t,-d-D),f.point(a,eave+y,-d-D),paint,[[0,r],[0,s],[h,s],[h,r]]);
    for(const depth of [D,-d-D]){
      if(a===b){
        plane(c.detail,f,a-.04,a+.04,eave+step,eave+cap,depth*1.6,aged);
      }else{
        c.detail.quad(f.point(a,eave+y,depth),f.point(b,eave+t,depth),
          f.point(b,eave+t-.103,depth),f.point(a,eave+y-.103,depth),i===2||i===3?dark:aged);
      }
    }
  }
  for(const i of [0,2]){
    const g=faceAt(p,i,Y),P=(x,h)=>g.point(x,eave+h,.021);
    c.boards.quad(P(-.14,0),P(w+.14,0),P(w-l,step),P(l,step),view.end,
      [[0,0],[0,w*.42],[step*.45,(w-l)*.42],[step*.45,l*.42]]);
    skin(c.boards,g,l,w-l,eave+step,eave+cap,.021,view.end);
    const K=(x,h)=>g.point(x,eave+h,deck?1.227:.021);
    c.boards.face(K(l,cap),K(w-l,cap),K(w*.5,rise),view.end,
      [[0,0],[0,(w-2*l)*.42],[(rise-cap)*.4,(w-2*l)*.21]]);
    if(deck){
      c.detail.quad(P(l,cap),P(w-l,cap),K(w-l,cap),K(l,cap),dark);
      plane(c.detail,g,l-.075,w-l+.075,eave+cap-.11,eave+cap,1.23,pale);
      const side=faceAt(p,i+1,Y);
      window(c,side,d*.5,eave+step+.096,1.201,.916,index+i,{trim:pale,depth:-l+.034});
    }else plane(c.detail,g,-.131,w+.131,eave-.148,eave+.014,.121,steel);
    if(!i)roofEnd(c,g,index,eave,rise,view,false,true);
  }
}

function house(c,k,p,door,Y,foundationInfo,index){
  const id=index+173,view=fronts[index],trim=view.frame,wall=view.wall,roof=col(cover[k[1]]);
  const w=metres(p[0],p[1]),depth=metres(p[1],p[2]),front=faceAt(p,0,Y);
  const two=k[0]==='T',hip=view.roof==='hip',shed=view.roof==='shed';
  const across=!['long','longMansard'].includes(view.roof);
  const broken=['mansard','longMansard'].includes(view.roof);
  const level=Math.max(.34+(id%4)*.043,foundationInfo.hi+.14);
  const height=level+(view.story??(two?5.836:view.cut||view.material==='log'?2.68:2.83))+(id%3)*.055;
  const rise=view.rise??(broken?Math.min(3.72,Math.max(2.83,w*.394)):
    shed?.72:Math.min(3.14,(hip?.302:.385)*Math.min(w,depth)));
  const bottom=foundationInfo.bottom;
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length,old=view.material==='log';
    wallBase(c,f,bottom,height,level-.084,c[view.material],wall,old?'#695643':'#837a6e',old?2.42:2.05);
    if(old||view.cut){
      plane(c.detail,f,0,L,height-.31,height-.124,.068,dark);
      plane(c.detail,f,-.21,L+.21,height-.137,height-.093,.225,col('#8e7256'));
      if(!i&&view.cut)for(const side of [1,-1])logReturn(c,f,level-.082,height-.186,side);
    }else if(view.material!=='brick'){
      const finish=view.chevron||view.carve?dark:trim;
      for(const t of [0,L-.135])plane(c.detail,f,t,t+.135,level-.038,height,.045,finish);
      plane(c.detail,f,0,L,height-.24,height-.144,.059,finish);
    }
    dressElevation(c,f,index,i,level,height,view,door);
    const covered=plan.covered[index]?.includes(i);
    const hasDoor=door[3]===undefined&&i===door[0];
    if(hasDoor&&view.loft==='fan'){
      const t=door[1];
      steps(c,f,t,level,1.29,door[2],{deck:'#80796c',edge:'#958776',landing:.5,tread:.285});
      plane(c.detail,f,t-.555,t+.555,level-.02,level+2.08,.064,dark);
      skin(c.boards,f,t-.49,t+.49,level,level+2.02,.079,col('#d49a39'));
      block(c.fine,f,t+.35,t+.424,level+.98,level+1.09,.08,.142,dark);
    }else if(hasDoor)entrance(c,f,door,level,roof,trim,id);
    if(i&&(!covered||hasDoor)&&!(index===159&&i===1)){
      const skip=hasDoor?door[1]:0;
      if(hasDoor)sideWindows(c,f,.175,skip-1.04,level,view,id+i);
      sideWindows(c,f,hasDoor?skip+1.04:.192,L-.193,level,view,id+i+8);
    }
    if(i&&two)sideWindows(c,f,.214,L-.214,level+2.96,view,id+i+14);
    if(i&&!hip&&!broken&&!shed&&view.roof!=='raised'&&(i%2===0)===across&&rise>1.41&&!covered){
      window(c,f,L*.5,height+.27,rise>2.35?1.02:.658,Math.min(.95,rise*.417),id*71+i,{depth:.315,trim});
    }
  }
  if(view.roof==='raised'){
    raisedGable(c,p,Y,height,rise,roof,view,index);
  }else if(broken){
    const ring=across?p:[p[1],p[2],p[3],p[0]];
    mansard(c,ring,Y,height,rise,roof,view,index);
  }else{
    hippedRoof(c,c.polygon,p,Y+height,rise,roof,shed?'shed':hip?'hip':'gable',view.end,
      [front.nx,front.nz,across?'across':'along'],{highSide:0,edgeFaces:true});
    if((across&&!shed)||view.loft==='dormer')roofEnd(c,front,index,height,rise,view,hip);
  }
  if(index===123){
    const g=faceAt(p,3,Y),u=depth*.384,h=height+rise*.792;
    block(c.boards,g,u-1.08,u+1.08,height+.984,h,-2.06,.059,col('#b8997b'));
    window(c,g,u,height+1.439,1.29,.814,index,{trim:pale,depth:.07});
    block(c.detail,g,u-1.23,u+1.23,h,h+.136,-2.097,.186,roof);
  }
  if(!shed&&!two&&view.loft!=='fan'&&(view.cut||id%3!==0||index===248||index===149||index===123))
    chimney(c,front,w*.452,height-.014,-depth*.524,rise+.491,id%2?'#92583c':'#aaa394');
  if(id%6===2&&!view.dish){
    const q=front.point(w*.31,height+rise+.83,-depth*.42);
    beam(c.fine,front.point(w*.31,height,-depth*.42),q,.039,.038,steel);
    for(const h of [0,-.17])beam(c.fine,[q[0]-.64,q[1]+h,q[2]],[q[0]+.64,q[1]+h,q[2]],.035,.035,steel);
  }
}

// White polycarbonate tunnels are narrow enough for one or two beds. Their
// curved covers end at the plan edge rather than extending into the next lot.
function tunnel(c,p,Y,{bottom,hi},id){
  const w=metres(p[0],p[1]),d=metres(p[1],p[2]);
  const f=faceAt(p,w<=d?0:1,Y),width=f.length,length=Math.max(w,d);
  const sill=.6+Math.max(0,hi-.2),rise=Math.min(1.58,width*.65);
  const hood=col(['#c7cfc1','#d7dacf','#b9c6c1','#bacdc5'][id%4]);
  const at=(i,z)=>f.point(.5*width*(1-Math.cos(i*Math.PI/6)),sill+rise*Math.sin(i*Math.PI/6),z);
  for(let i=0;i<4;i++){
    const side=faceAt(p,i,Y);
    plane(c.b,side,0,side.length,bottom,sill,0,hood);
  }
  const n=Math.ceil(length/2.08);
  for(let i=0;i<6;i++){
    c.b.quad(at(i,0),at(i+1,0),at(i+1,-length),at(i,-length),hood);
    for(const z of [0,-length])c.b.face(at(i,z),at(i+1,z),f.point(width*.5,sill,z),hood);
    for(let j=0;j<=n;j++){
      const z=-j*length/n;
      const point=(k,t)=>f.point(width*.5-(width*.5+.018)*Math.cos(k*Math.PI/6),
        sill+(rise+.018)*Math.sin(k*Math.PI/6),t);
      c.fine.quad(point(i,z+.031),point(i+1,z+.031),point(i+1,z-.031),point(i,z-.031),tin);
    }
  }
  plane(c.detail,f,width/2-.45,width/2+.45,-.05,sill+rise-.24,.026,col('#899f98'));
  plane(c.detail,f,width/2-.393,width/2+.39,-.03,sill+rise-.31,.044,hood);
}

// Open machine sheds, enclosed farm entrances and the long glazed porches
// are separate surveyed volumes. The shade roof has only corner collisions.
function yardRoom(c,k,p,Y,{bottom,hi},index){
  const f=faceAt(p,0,Y),w=f.length,d=metres(p[1],p[2]),kind=k[0];
  const windowed=kind==='F',lean=kind==='J',side=kind==='X',canopy=kind==='A',ruin=kind==='R';
  const oldBarn=kind==='H',closed=windowed||oldBarn||lean||side;
  const roof=col(cover[k[1]]),frame=windowed?col(index===399?'#a0b1a4':'#c4bda8'):dark;
  const wing=index===226||index===227;
  const paint=wing?col('#24694f'):side?col('#f4ebdb'):windowed?col(index===399?'#748778':'#8a7261'):
    lean?col(index===438?'#677455':'#ac8760'):col(index%2?'#755340':'#725948');
  const trim=side?col('#e5dac4'):frame;
  const level=Math.max(.31,hi+.12),height=level+(canopy?1.964:side?2.73:windowed?2.14:oldBarn?2.228:1.95);
  const high=side||index===227||index===380||index===411?3:index===461||index===457?0:1;
  const rise=wing?.519:oldBarn?Math.min(2.03,Math.min(w,d)*.327):canopy?.31:side?1.85:windowed?.664:.592;
  const P=f.point;
  if(canopy||ruin){
    for(let i=0;i<4;i++){
      const [x,z]=p[i];
      const u=i===0||i===3?0:w,v=i>1?-d:0;
      block(c.detail,f,u-.062,u+.062,bottom,height,v-.06,v+.06,ruin?dark:steel);
      if(canopy)c.collision.insert([[[x-.067,z-.067],[x+.067,z-.067],[x+.067,z+.067],[x-.067,z+.067]]]);
    }
  }
  if(ruin){
    // The open roof frame in the grass at the gap between the two rows.
    for(let i=0;i<4;i++){
      const g=faceAt(p,i,Y);
      skin(c.log,g,0,g.length,bottom,i?.846:1.17,0,paint);
    }
    for(let q=0;q<7;q++){
      const z=-d*q/6;
      for(const x of [0,w])beam(c.detail,P(x,height,z),P(.48*w,height+1.47,z),.109,.14,dark);
    }
    for(const x of [0,.22,.48,.75,1]){
      const h=height+1.47*(1-Math.abs(2*x-1));
      beam(c.detail,P(w*x,h,.11),P(w*x,h,-d-.21),.115,.094,paint);
    }
    return;
  }
  if(closed){
    for(let i=0;i<4;i++){
      const g=faceAt(p,i,Y),L=g.length;
      const material=side?c.brick:oldBarn&&i?c.log:c.boards;
      wallBase(c,g,bottom,height,level-.146,material,paint,'#796d5d',oldBarn?2.47:1.86);
      if(windowed||lean&&index===438){
        const count=Math.max(1,Math.round(L/1.64)),step=(L-.21)/count;
        if(i!==high)for(let j=0;j<count;j++){
          const t=(j+.5)*step+.105;
          window(c,g,t,level+.494,step-.168,1.22,index*11+i*7+j,{trim,sashes:step>1.57?3:2});
          for(const h of [level+.854,level+1.316])plane(c.detail,g,t-step*.5,t+step*.5,h,h+.05,.11,trim);
        }
      }
      if(oldBarn||lean){
        for(const t of [0,L-.129])plane(c.detail,g,t,t+.129,bottom,height,.036,dark);
      }
    }
  }
  hippedRoof(c,c.polygon,p,Y+height,rise,roof,oldBarn?'gable':'shed',paint,
    oldBarn?[f.nx,f.nz,w<d*.78?'across':'along']:null,{highSide:canopy?2:high,edgeFaces:oldBarn});
  if(wing||index===399||index===401||side){
    // Planked infill across the narrow seam below the shared eave.
    const l=high===1?w-.024:-.48,right=high===1?w+.48:.024;
    skin(side?c.brick:c.boards,f,l,right,bottom,height+rise-.14,.008,paint);
    if(wing)plane(c.detail,f,l,right,height+rise-.167,height+rise-.02,.086,steel);
  }
  if(side){
    const entry=plan.structures[98][2];
    entrance(c,f,entry,level,roof,trim,98);
    window(c,f,w*.733,level+.806,1.297,1.119,384,{trim:col('#956d53'),sashes:3});
    for(let j=0;j<14;j++){
      const t=j*Math.PI/7,r=(j+1)*Math.PI/7;
      const point=(u,rad)=>P(1.41+Math.cos(u)*rad,height+.61+Math.sin(u)*rad,.027);
      c.detail.quad(point(t,.224),point(r,.224),point(r,.326),point(t,.326),col('#a35b42'));
      c.detail.face(point(t,.224),point(r,.224),P(1.41,height+.61,.027),dark);
    }
    for(const y of [level+.169,level+2.37])
      plane(c.detail,f,.1,w-.1,y,y+.101,.04,col('#b67855'));
    return;
  }
  if(canopy){
    for(let i=0;i<4;i++){
      const g=faceAt(p,i,Y);
      block(c.detail,g,0,g.length,height-.147,height,-.064,.053,steel);
    }
  }else if(oldBarn||index===411){
    const width=Math.min(w-.44,w>6?3.42:2.57),t=w*.552;
    const u=Math.min(t,w-.15-width*.5),y=height-.16;
    plane(c.detail,f,u-width*.5-.112,u+width*.5+.112,bottom,y+.07,.051,dark);
    for(const s of [-1,1]){
      const x=u+s*(width*.25+.016),a=x-width*.25+.028,b=x+width*.25-.028;
      const shade=index===350?col('#7f4335'):index===411?col('#8a847c'):paint;
      c.boards.quad(P(a,bottom,.073),P(b,bottom,.073),P(b,y,.073),P(a,y,.073),shade,
        [[0,0],[0,(b-a)*.39],[1.25,(b-a)*.39],[1.25,0]]);
      for(const h of [.442,y-.39])plane(c.detail,f,a,b,h,h+.082,.097,dark);
      beam(c.fine,P(x-s*width*.21,.502,.112),P(x+s*width*.21,y-.337,.112),.073,.04,frame);
    }
    if(w>6.9){
      const x=w*.159;
      plane(c.detail,f,x-.514,x+.514,bottom,2.05,.057,steel);
      plane(c.detail,f,x-.427,x+.427,bottom,1.981,.077,paint);
      plane(c.fine,f,x-.394,x+.39,1.34,1.748,.093,dark);
    }
  }
}

function outbuilding(c,k,p,Y,{bottom,hi},index){
  const id=index+841;
  const kind=k[0],open=kind==='O',garage=kind==='G',bath=kind==='B';
  const front=faceAt(p,0,Y),w=front.length,d=metres(p[1],p[2]);
  const height=(index===406?2.15:garage||open?2.56:bath?2.36:w>9?2.47:2.06)+Math.max(0,hi-.09);
  const garagePaint={13:'#e6e0d2',60:'#f4f3e9',85:'#e8e6e4',105:'#b8b9b4',128:'#eeeee9',209:'#a46441',249:'#b9c5c0',432:'#ccc3bc'};
  const roof=col(open?'#983f45':cover[k[1]]),walls=index===76?col('#8bbadc'):open?col('#883a3b'):garage?col(garagePaint[index]??'#a49c8d'):
    col(['#846348','#785e4d','#866c52','#776853','#95765b'][id%5]);
  const material=bath||index===160?c.log:garage?c.plaster:c.boards;
  for(let i=open?1:0;i<4;i++){
    const side=faceAt(p,i,Y),L=side.length;
    const start=open&&i===1?L*.47:0;
    skin(material,side,start,L,bottom,height,0,walls,2.06,2.51);
    plane(c.b,side,0,L,height-.13,height,.025,dark);
    if(open){
      const first=side.point(start,0),a=side.point(start,0,-.13),b=side.point(L,0,-.13);
      c.collision.insert([[[first[0],first[2]],p[(i+1)%4],[b[0],b[2]],[a[0],a[2]]]]);
      plane(c.detail,side,start,L,bottom,height,-.131,col('#392e2d'));
      if(start){
        block(c.detail,side,0,start,height-.1,height+.09,-.063,.05,walls);
        block(c.detail,side,start-.064,start+.064,bottom,height,-.114,.02,steel);
      }
    }
  }
  if(index===160){
    hippedRoof(c,c.polygon,p,Y+height,.762,roof,'shed',dark,null,{highSide:0});
    plane(c.detail,front,w*.368,w*.506,bottom,1.91,.068,dark);
    plane(c.detail,front,w*.374,w*.5,bottom,1.867,.086,col('#753b31'));
    for(const s of [-1,1])logReturn(c,front,bottom,height-.121,s);
    return;
  }
  if(index===406){
    // Shuttered log cabin at the junction, standing with its blind gable
    // towards the turn. The rusted mansard still shows in the 2013 view.
    const fascia=col('#625448');
    mansard(c,[p[3],p[0],p[1],p[2]],Y,height,2.74,col('#8f4938'),
      {frame:fascia,end:col('#79716a')},index);
    for(const s of [-1,1])logReturn(c,front,bottom,height-.121,s);
    const t=w*.367;
    plane(c.detail,front,t-.814,t+.814,.63,1.771,.071,dark);
    skin(c.boards,front,t-.756,t+.756,.687,1.711,.081,col('#8e837a'));
    for(const h of [.813,1.509])plane(c.detail,front,t-.756,t+.756,h,h+.125,.094,fascia);
    return;
  }
  const rise=garage||open?.26:Math.min(1.66,Math.min(w,d)*.277);
  hippedRoof(c,c.polygon,p,Y+height,rise,roof,garage||open?'shed':'gable',walls,null,
    {highSide:0,edgeFaces:!open&&!garage});
  if(open){
    for(const u of [0,w]){
      block(c.detail,front,u-.085,u+.085,bottom,height+.22,-.12,.08,steel);
    }
    block(c.detail,front,-.1,w+.1,height-.06,height+.27,-.12,.08,walls);
    const tip=front.point(-1.44,0,1.47);
    const door=wallFrame(p[0],[tip[0],tip[2]],Y);
    // Leave the front and the western corner of the shelter open onto
    // the meadow, including the clearance past the swing leaf.
    const leaf=door.point(door.length,.05);
    c.collision.insert([[p[0],[leaf[0],leaf[2]],[leaf[0]+door.nx*.11,leaf[2]+door.nz*.11],
      [p[0][0]+door.nx*.11,p[0][1]+door.nz*.11]]]);
    block(c.detail,door,0,door.length,.05,height-.08,-.02,.077,col('#a64b4f'));
    for(const side of [-.028,.09]){
      for(const h of [.21,1.42,height-.21])plane(c.detail,door,0,door.length,h,h+.077,side,dark);
      for(const t of [.09,.99,door.length-.11])plane(c.detail,door,t,t+.063,.08,height-.08,side,dark);
    }
    c.collision.insert([[[p[1][0]-.07,p[1][1]-.07],[p[1][0]+.07,p[1][1]-.07],
      [p[1][0]+.07,p[1][1]+.07],[p[1][0]-.07,p[1][1]+.07]]]);
  }else if(garage){
    const broad=index===60||index===85||index===128;
    const n=broad?1:k==='Gwa'?2:Math.max(1,Math.floor(w/3.44));
    const span=Math.min(broad?4.26:3.21,w/n-.328);
    for(let i=0;i<n;i++){
      const mid=(index===60?.321:index===85?.301:(i+.5)/n)*w,l=mid-span/2,r=mid+span/2;
      plane(c.detail,front,l-.07,r+.07,bottom,height-.14,.04,steel);
      const tint={13:'#e9e5cd',60:'#2d7568',85:'#3b383c',105:'#cecac5',128:'#c7c7c2',209:'#894e33',249:'#b8ccd0',432:'#aaa89d'};
      const hue=col(tint[index]??['#71594f','#637570','#925247','#5d767e'][id%4]);
      for(const a of [l,mid]){
        plane(c.detail,front,a+.031,a+span*.5-.031,bottom,height-.24,.058,hue);
        for(const y of [.34,height-.48])plane(c.fine,front,a+.05,a+span*.5-.05,y,y+.058,.069,steel);
      }
    }
  }else{
    const t=w*.41;
    plane(c.detail,front,t-.63,t+.63,bottom,1.94,.052,dark);
    plane(c.detail,front,t-.55,t+.55,bottom,1.82,.064,walls);
    if(w>=4.9){
      const a=w*.76;
      plane(c.detail,front,a-.42,a+.42,1.07,1.78,.041,pale);
      plane(c.detail,front,a-.34,a+.34,1.14,1.71,.057,steel);
      plane(c.fine,front,a-.026,a+.026,1.13,1.75,.069,pale);
    }
    if(bath)chimney(c,front,w*.45,height-.02,-d*.52,rise+.47);
  }
}

// The little covered well in the blue yard on the descent. A crank and
// a wooden drum span the uprights below the steep sheet-metal roof.
function well(c,p,Y,{bottom}){
  const f=faceAt(p,1,Y),P=f.point,w=f.length,d=metres(p[0],p[1]);
  const wood=col('#be7950'),tin=col('#9d5640'),cedar=col('#d7a473');
  for(let i=0;i<4;i++){
    const g=faceAt(p,i,Y);
    skin(c.log,g,0,g.length,bottom,.944,.006,wood,2.5,1.472);
  }
  block(c.detail,f,-.033,w+.033,.92,1.013,-d-.044,.044,cedar);
  const z=-d*.5;
  for(const x of [.095,w-.095])
    block(c.detail,f,x-.053,x+.053,1.01,1.979,z-.064,z+.064,cedar);
  beam(c.detail,P(.088,1.36,z),P(w-.082,1.36,z),.178,.173,wood);
  beam(c.fine,P(w-.082,1.36,z),P(w+.092,1.36,z),.039,.041,steel);
  beam(c.fine,P(w+.092,1.36,z),P(w+.092,1.166,z),.031,.037,steel);
  beam(c.fine,P(w+.092,1.166,z),P(w+.223,1.166,z),.049,.052,steel);
  for(const t of [-d-.146,.146]){
    c.detail.quad(P(-.097,1.722,t),P(w+.097,1.722,t),P(w+.097,2.204,z),P(-.097,2.204,z),tin);
    for(const x of [-.096,w+.096])beam(c.detail,P(x,1.708,t),P(x,2.188,z),.066,.077,cedar);
  }
}

export function settlement(cell){
  for(const [id,[style,p,entry]] of plan.structures.entries()){
    const x=(p[0][0]+p[2][0])*.5,z=(p[0][1]+p[2][1])*.5;
    const c=cell(x,z),Y=c.at(x,z),foot=foundation(c.at,p,Y);
    if(entry)house(c,style,p,entry,Y,foot,id);
    else if('FHJXAR'.includes(style[0]))yardRoom(c,style,p,Y,foot,id);
    else if(style[0]==='P')tunnel(c,p,Y,foot,id+119);
    else if(style[0]==='W')well(c,p,Y,foot);
    else outbuilding(c,style,p,Y,foot,id);
    if(style[0]!=='O'&&style[0]!=='A')c.collision.insert([p]);
  }
}
