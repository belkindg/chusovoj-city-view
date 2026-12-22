// ЛиАЗ-677. Metres. X = passenger's right, Y = up, front points along -Z.
// Geometry and pivots are shared by Three.js and the D3D11 resource builder.
export const doors=[-1.43,4.02], wheelbase=5.15, axles=[-2.94,2.21];
export const part={shell:0,cabin:1,pane:2,board:3,wheel:4,leaf:8,glass:16,shade:24,far:25,brake:26};
export const seatViews=[
  // Local x, eye, z, initial yaw and pitch in degrees.
  [-.88,2.08,-.35,-37,-4,'У левого окна'],
  [.89,2.06,1.34,26,-6,'У правого окна'],
  [-.08,2.40,2.69,0,-8,'В проходе'],
  [.12,2.17,4.62,-12,-4,'Задняя площадка'],
  [-.52,2.08,-2.08,164,-6,'Спиной по ходу'],
  [.17,2.40,-1.77,13,-8,'У кабины']
];
export function liazGeometry(){
  const list=Array.from({length:27},()=>({p:[],c:[],n:[],uv:[]}));
  const TAU=Math.PI*2;
  const honey=0xe3981f, drop=0xbd7115, straw=0xffbd3d, cream=0xffe6b0,
    bone=0xfff2cf, clay=0xdca051, rust=0x753a23, trim=0x36312c, rubber=0x201f1e, dark=0x151b1e,
    zinc=0xaeb7b8, chrome=0xdce0d9, silver=0x818789, white=0xfbf9e9, blue=0xa0c8cf,
    red=0xb52d1c, wine=0x8a3641, orange=0xff7622, green=0x41554e;
  const row0=[0,1572,209,64],plate=[1036,1642,339,61],
    floorMap=[517,1785,495,238],grain=[5,1784,485,243],vinyl=[1028,1784,492,240];
  let m=list[0];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
    add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],
    cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
    unit=a=>{const r=Math.hypot(...a)||1;return a.map(x=>x/r)};
  function vertex(a,n,c,uv){
    m.p.push(...a);m.n.push(...n);m.c.push(c>>16&255,c>>8&255,c&255);
    if(uv)m.uv.push(uv[0]/1536,uv[1]/2048);
    else m.uv.push(.4,.997);
  }
  function tri(a,b,c,k){
    const n=unit(cross(sub(b,a),sub(c,a)));
    vertex(a,n,k);vertex(b,n,k);vertex(c,n,k);
  }
  function quad(a,b,c,d,k,uv){
    const n=unit(cross(sub(b,a),sub(c,a)));
    let u,v,w,t;
    if(uv){const [x,y,r,h]=uv;u=[x,y+h];v=[x+r,y+h];w=[x+r,y];t=[x,y]}
    vertex(a,n,k,u);vertex(b,n,k,v);vertex(c,n,k,w);
    vertex(c,n,k,w);vertex(d,n,k,t);vertex(a,n,k,u);
  }
  function panel(p,dx,dz,h,k,uv){
    const [x,y,z]=p,l=x-dx*.5,r=x+dx*.5,a=z-dz*.5,b=z+dz*.5;
    quad([l,y-h*.5,a],[r,y-h*.5,b],[r,y+h*.5,b],[l,y+h*.5,a],k,uv);
  }
  function box(x,y,z,w,h,l,c){
    const a=x-w*.5,b=x+w*.5,u=y-h*.5,v=y+h*.5,f=z-l*.5,t=z+l*.5;
    const p=[a,u,f],q=[b,u,f],r=[b,v,f],s=[a,v,f],A=[a,u,t],B=[b,u,t],C=[b,v,t],D=[a,v,t];
    quad(q,p,s,r,c);quad(A,B,C,D,c);quad(p,A,D,s,c);quad(B,q,r,C,c);
    quad(D,C,r,s,c);quad(p,q,B,A,c);
  }
  function tube(a,b,r,k,n=7,top=r,caps=true){
    const g=unit(sub(b,a)),u=unit(cross(g,Math.abs(g[1])>.85?[1,0,0]:[0,1,0])),v=cross(g,u);
    const q=i=>add(u.map(t=>t*Math.cos(i*TAU/n)),v,Math.sin(i*TAU/n));
    let p=add(a,u,r),h=add(b,u,top);
    for(let i=1;i<=n;i++){
      const d=q(i),e=add(a,d,r),f=add(b,d,top);
      quad(p,e,f,h,k);
      if(caps){tri(a,e,p,k);tri(b,h,f,k)}
      p=e;h=f;
    }
  }
  const pipe=(a,b,r=.016,c=chrome)=>tube(a,b,r,c,8,r,false);
  function chain(p,w,k){for(let j=1;j<p.length;j++)pipe(p[j-1],p[j],w,k)}
  function ring(c,u,v,r,w,k,n=20){
    const p=[];
    for(let j=0;j<=n;j++)p.push(add(add(c,u,r*Math.cos(j*TAU/n)),v,r*Math.sin(j*TAU/n)));
    chain(p,w,k);
  }
  function oval(center,rx,ry,rz,col,sides=10,rows=6){
    const loc=(i,j)=>{const t=i*TAU/sides,h=Math.PI*(j/rows-.5);
      return add(center,[rx*Math.cos(t)*Math.cos(h),ry*Math.sin(h),rz*Math.sin(t)*Math.cos(h)])};
    for(let i=0;i<sides;i++)for(let j=0;j<rows;j++){
      const a=loc(i,j),b=loc(i+1,j),c=loc(i+1,j+1),d=loc(i,j+1);
      if(j===0)tri(a,d,c,col);else if(j===rows-1)tri(a,d,b,col);else quad(b,a,d,c,col);
    }
  }
  // A rounded glazing gasket with a separate clear centre, never an opaque window decal.
  function frame(P,w,h,rad=.073,t=.036,k=trim,glass=2,fill=blue){
    let a,b,first,second;
    for(let j=0;j<=16;j++){
      const i=j%16,p=Math.floor(i/4),x=p===0||p===3?1:-1,y=p<2?1:-1;
      const theta=(p+(i%4)/3)*Math.PI*.5,u=w*.5-rad,v=h*.5-rad;
      const q=r=>P(u*x+Math.cos(theta)*r,v*y+Math.sin(theta)*r);
      const c=q(rad),d=q(rad-t);
      if(j){
        quad(a,c,d,b,k);
        const keep=m;m=list[glass];tri(P(0,0),b,d,fill);m=keep;
      }else{first=c;second=d}
      a=c;b=d;
    }
  }
  function sideWindow(s,z,w,vent=true,low=1.498,hi=2.584){
    const x=s*1.237,y=(low+hi)/2;
    frame((a,b)=>[x,y+b,z-s*a],w,hi-low,.085,.043,rubber);
    if(vent){
      box(x,hi-.359,z,.049,.046,w-.026,trim);
      box(x+s*.019,hi-.359,z,.019,.019,w-.04,zinc);
      box(x,hi-.196,z,.042,.33,.048,trim);
      box(x-s*.023,hi-.409,z,.024,.037,w-.054,chrome);
      box(x-s*.064,hi-.244,z-.067,.068,.101,.037,trim);
    }
  }
  // Lower panels, wheel arches and rubber-lined recesses.
  const spans=[[-4.945,-2.125],[-.735,3.34],[4.70,4.99]];
  function flank(a,b,s){
    const x=s*1.222;
    box(x,1.364,(a+b)*.5,.054,.27,b-a,honey);
    const arches=axles.filter(g=>g>=a&&g<=b);
    let p=a;
    for(const g of arches){
      const r=.726;
      if(g-r>p)box(x,.803,(p+g-r)*.5,.054,.86,g-r-p,honey);
      for(let i=0;i<16;i++){
        const at=(j,d)=>[s*1.251,.526+d*Math.sin(Math.PI*j/16),g-d*Math.cos(Math.PI*j/16)];
        const u=at(i,r),v=at(i+1,r),l=at(i,r-.049),h=at(i+1,r-.049);
        quad(u,v,[v[0],1.243,v[2]],[u[0],1.243,u[2]],honey);
        quad(u,l,h,v,trim);
        quad(l,[.992*s,l[1],l[2]],[.992*s,h[1],h[2]],h,dark);
      }
      p=g+r;
    }
    if(b>p)box(x,.803,(p+b)*.5,.054,.86,b-p,honey);
    for(const [lo,hi]of [[.386,.423],[1.423,1.458]]){
      if(hi<1&&arches.length)continue;
      box(s*1.254,(lo+hi)*.5,(a+b)*.5,.021,hi-lo,b-a,lo<1?drop:chrome);
    }
    for(const q of [-3.72,-2.16,.68,3.18,4.89])if(q>a&&q<b)box(1.251*s,.901,q,.006,.98,.012,drop);
    box(x,2.679,(a+b)*.5,.055,.204,b-a,honey);
  }
  flank(-4.945,4.99,-1);
  for(const [a,b]of spans)flank(a,b,1);
  const cut=[-4.944,-4.058,-2.142,-.708,.622,1.952,3.313,4.712,4.98];
  for(const s of [-1,1]){
    for(let i=0;i<cut.length-1;i++){
      if(s>0&&(i===2||i===6))continue;
      const a=cut[i],b=cut[i+1],w=b-a;
      if(w<.4)box(s*1.22,2.03,(a+b)*.5,.059,1.144,w,honey);
      else sideWindow(s,(a+b)*.5,w-.059,i!==0&&i!==6);
    }
    for(const z of cut)box(s*1.212,2.081,z,.087,1.236,.087,honey);
    box(s*1.23,2.716,0,.071,.192,9.92,honey);
    box(s*1.242,2.807,.02,.044,.036,9.96,zinc);
    // Side rubbing strip ends at the front stairwell.
    const mid=s>0?-.052:-.757,len=s>0?1.344:2.75;
    box(s*1.254,.923,mid,.016,.038,len,trim);
    box(s*1.259,.937,mid,.016,.012,len,zinc);
    for(const z of [-4.51,-2.221,1.32,3.185,4.85]){
      box(s*1.259,.522,z,.018,.072,.146,trim);
      box(s*1.273,.523,z,.019,.05,.121,z===4.85?red:orange);
    }
    for(const g of axles)box(s*.982,.742,g,.027,1.075,1.42,dark);
  }
  // Engine and underframe. Leaving both stairwells cut through the floor matters
  // when looking down into an open door from the rear platform.
  box(0,.609,.01,1.731,.366,8.55,0x343435);
  box(0,.683,-3.65,1.745,.917,2.56,trim);
  box(-.413,.858,.48,1.56,.12,5.94,0x58544d);
  box(.78,.858,1.265,.84,.12,4.048,0x58544d);
  box(-.431,.586,4.277,1.527,.123,1.456,0x55504d);
  for(const g of axles)tube([-1.02,.498,g],[1.02,.498,g],.097,dark,8);
  for(const [g,i]of doors.map((z,i)=>[z,i])){
    const y=i?.652:.925;
    for(const s of [-1,1])box(.82,y*.5+.12,g+s*.684,.837,y-.202,.064,drop);
    for(let n=0;n<(i?2:3);n++){
      const h=y-.274*n,u=.425+n*(i?.47:.316);
      box(u,h-.15,g,i?.455:.317,.29,1.318,0x685b4d);
      box(u,h-.017,g,i?.469:.327,.033,1.331,0x4e514f);
      for(let j=1;j<=4;j++)box(u-.139+j*.061,h+.002,g,.018,.007,1.272,0x757574);
      box(u+(i?.228:.158),h-.021,g,.025,.036,1.327,0xe1d4aa);
    }
    box(1.217,2.643,g,.071,.262,1.413,honey);
    box(1.19,2.505,g,.081,.041,1.338,dark);
    box(1.219,.333,g,.11,.063,1.416,zinc);
    panel([1.263,2.647,g],0,-.492,.13,bone,i?[876,1642,151,61]:[695,1642,174,61]);
    for(const s of [-1,1]){
      box(1.199,1.432,g+.679*s,.064,2.174,.055,rubber);
      pipe([1.103,.567,g+s*.63],[.984,1.67,g+s*.63],.026,zinc);
    }
  }
  // Rounded corners of the pressed body, including the narrow rear corner windows.
  for(const s of [-1,1])for(const f of [-1,1]){
    const radius=f<0?.28:.244;
    const Z=f<0?-4.946:4.989;
    const pt=(a,y,r=radius)=>[s*(1.246-radius+Math.cos(a)*r),y,Z+f*r*Math.sin(a)];
    for(let j=0;j<6;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      for(const [l,u,k]of [[.378,1.49,honey],[1.49,2.586,f<0?honey:0x516566],[2.586,2.821,honey],[.355,.54,white]])
        quad(pt(a,l),pt(b,l),pt(b,u),pt(a,u),k);
    }
  }
  // Curved roof sheet with rolled eaves and three ventilation hatches.
  for(let i=0;i<20;i++){
    const pt=(j,z)=>{const a=j*Math.PI/20;return [1.25*Math.cos(a),2.773+.26*Math.sin(a),z]};
    const a=pt(i,-5.145),b=pt(i+1,-5.145),c=pt(i+1,5.19),d=pt(i,5.19);
    quad(a,b,c,d,i<2||i>17?honey:cream);tri(a,[0,2.774,-5.145],b,honey);tri(c,[0,2.774,5.19],d,honey);
  }
  for(const z of [-3.77,-1.19,1.594,3.825]){
    box(0,3.018,z,.964,.051,.736,drop);box(0,3.055,z,.917,.047,.674,cream);
  }
  // Front sheet, split windscreen, lights, perforated grilles and destination boxes.
  box(0,.91,-5.16,1.951,1.094,.131,honey);
  box(0,2.688,-5.118,2.077,.283,.108,honey);
  for(const s of [-1,1]){
    frame((u,v)=>[s*.494-u,2.015+v,-5.214+.056*v],.982,1.146,.116,.042,rubber);
    box(s*.988,2.014,-5.189,.045,1.179,.088,honey);
    box(s*.572,2.699,-5.18,.811,.248,.084,trim);
    box(s*.912,2.875,-5.165,.146,.073,.061,trim);
    box(s*.914,2.875,-5.202,.128,.057,.019,orange);
    for(let j=0;j<13;j++)box(s*.77,.597+.02*j,-5.231,.594,.011,.026,0x735339);
    tube([s*.837,.717,-5.237],[s*.837,.717,-5.257],.156,trim,17);
    tube([s*.837,.717,-5.258],[s*.837,.717,-5.268],.127,chrome,18);
    tube([s*.837,.717,-5.27],[s*.837,.717,-5.282],.107,0xfff2c2,18);
    box(s*.879,1.143,-5.234,.152,.086,.043,rust);
    box(s*.879,1.143,-5.261,.122,.061,.022,orange);
    const a=[s*.945,1.465,-5.28],b=[s*.615,1.815,-5.258];
    pipe(a,b,.014,trim);pipe([s*.427,1.58,-5.277],[s*.708,2.076,-5.269],.013,rubber);
    chain([[s*1.209,2.397,-4.867],[s*1.48,2.475,-4.958],[s*1.489,2.21,-4.958]],.025,trim);
    box(s*1.493,2.132,-4.958,.167,.315,.063,trim);
    box(s*1.493,2.132,-4.921,.145,.292,.016,blue);
  }
  box(0,2.01,-5.2,.051,1.157,.066,honey);
  box(0,2.699,-5.18,.341,.26,.105,trim);
  box(0,.422,-5.225,2.313,.15,.091,bone);
  box(0,.444,-5.277,.574,.136,.015,trim);
  panel([0,.444,-5.287],-.538,0,.117,white,plate);
  box(0,.922,-5.233,.832,.843,.021,drop);
  box(0,.926,-5.249,.796,.798,.023,honey);
  for(const Y of [.608,1.18])for(let i=0;i<8;i++)box(0,Y+i*.014,-5.266,.628,.008,.013,0x664029);
  panel([0,.95,-5.269],-.244,0,.08,chrome,row0);


  // Rear sheet and window. The rear step sits below the main floor.
  box(0,.915,5.178,2.031,1.115,.09,honey);
  box(0,2.694,5.152,2.099,.29,.083,honey);
  frame((u,v)=>[u,2.015+v,5.219],1.97,1.158,.139,.051,rubber);
  box(0,.421,5.226,2.32,.152,.094,bone);
  box(0,.618,5.233,.609,.173,.03,dark);
  panel([0,.62,5.252],.554,0,.139,white,plate);
  for(const s of [-1,1]){
    box(s*.871,.888,5.245,.144,.496,.043,trim);
    for(let k=0;k<4;k++)box(s*.871,.704+k*.118,5.279,.118,.096,.034,[bone,red,0xb12d22,orange][k]);
    box(s*.964,2.716,5.226,.135,.073,.071,orange);
  }
  panel([0,1.194,5.231],.977,0,.172,cream,[214,1572,436,64]);
  // Dashboard and driver compartment. Driver occupies the left front corner.
  m=list[1];
  box(0,1.087,-3.748,2.27,.355,2.653,0x6e5541);
  box(0,1.144,-4.865,2.216,.388,.56,0x583f32);
  box(-.564,1.329,-4.745,.84,.227,.255,trim);
  for(const [x,y,r]of [[-.53,1.359,.103],[-.75,1.333,.065],[-.321,1.333,.066]]){
    tube([x,y,-4.614],[x,y,-4.598],r,zinc,16);
    tube([x,y,-4.596],[x,y,-4.592],r*.87,dark,16);
    pipe([x,y,-4.59],[x+.44*r,y+.58*r,-4.59],.006,white);
  }
  box(.477,1.292,-4.466,1.066,.27,1.126,0x876e4b);
  box(.477,1.444,-4.471,1.025,.053,1.042,0x57413b);
  box(-.638,1.291,-3.702,.55,.21,.558,0x553932);
  box(-.638,1.657,-3.463,.544,.68,.092,0x674036);
  const ctr=[-.626,1.552,-4.269];
  pipe([-.626,1.193,-4.44],ctr,.041,trim);
  ring(ctr,[1,0,0],[0,.56,.83],.243,.018,dark,22);
  for(const s of [-1,1])pipe(ctr,[-.626+s*.235,1.552,-4.269],.017,trim);
  const navy=0x3e5765,skin=0xcb9271;
  oval([-.64,1.668,-3.835],.232,.348,.175,navy,12,7);
  oval([-.64,2.102,-3.874],.119,.153,.126,skin,12);
  oval([-.64,2.177,-3.853],.126,.103,.138,0x49372f);
  oval([-.637,2.101,-3.996],.028,.031,.039,skin);
  tube([-.64,1.907,-3.849],[-.64,2.028,-3.86],.075,skin);
  for(const s of [-1,1]){
    const x=-.639+.187*s,j=[x+.094*s,1.553,-4.001],k=[x,1.598,-4.228];
    tube([x,1.825,-3.82],j,.082,navy,8,.066);
    tube(j,k,.061,skin,8,.047);oval(k,.052,.06,.062,skin,8,5);
    box(-.642+s*.005,2.059,-3.739,.014,.163,.056,0x41332b);
  }
  box(0,1.196,-2.598,2.378,.58,.062,drop);
  box(0,2.716,-2.598,2.387,.263,.068,straw);
  box(0,1.522,-2.577,2.368,.067,.044,zinc);
  for(const x of [-1.124,-.35,.436,1.149])box(x,2.046,-2.583,.048,1.18,.06,zinc);
  frame((u,v)=>[u-.737,2.068+v,-2.598],.761,1.033,.052,.025,trim);
  frame((u,v)=>[u+.043,2.068+v,-2.598],.778,1.033,.052,.025,trim);
  frame((u,v)=>[u+.79,2.068+v,-2.598],.721,1.033,.052,.025,trim);
  panel([0,2.691,-2.552],1.377,0,.154,bone,[0,1642,685,61]);
  box(.24,1.649,-2.543,.141,.108,.093,0x272322);
  pipe([-.143,1.554,-2.485],[-.143,1.9,-2.485],.019,zinc);
  // Linear lights, curved ceiling, hatches, vertical stanchions and articulated rails.
  for(let j=0;j<16;j++){
    const P=(n,z)=>[1.184*Math.cos(n*TAU/32),2.59+.293*Math.sin(n*TAU/32),z];
    quad(P(j,-5.089),P(j,5.137),P(j+1,5.137),P(j+1,-5.089),j<3||j>=13?0xf7d190:bone);
  }
  for(const z of [-2.507,-.812,.712,2.226,3.208,4.818]){
    for(let j=0;j<14;j++){
      const arc=i=>[1.163*Math.cos(i*Math.PI/14),2.576+.279*Math.sin(i*Math.PI/14),z];
      pipe(arc(j),arc(j+1),.014,zinc);
    }
  }
  for(const z of [-1.16,1.601,3.852]){
    box(0,2.838,z,.783,.045,.648,clay);box(0,2.803,z,.706,.035,.578,bone);
    for(const t of [-.241,.241])pipe([-.119,2.77,z+t],[.119,2.77,z+t],.017,silver);
  }
  for(const x of [-.533,.533]){
    for(const z of [-1.791,-.309,1.178,2.666,4.154]){
      box(x,2.792,z,.133,.067,1.299,silver);
      box(x,2.753,z,.106,.04,1.256,0xfff9db);
    }
    pipe([x,2.591,-2.517],[x,2.591,4.975],.021,zinc);
    for(const z of [-2.419,-.709,.683,2.213,3.297,4.724]){
      pipe([x,2.58,z],[x,2.811,z],.015,zinc);
      tube([x,2.591,z-.031],[x,2.591,z+.031],.03,silver);
    }
  }
  for(const x of [-1.149,1.149]){
    const left=x<0,segments=left?[[-2.52,4.982]]:[[-.732,3.323],[4.715,4.98]];
    for(const [a,b]of segments){
      const p=x+(left?.025:-.025);
      const arch=2.21;
      panel([x,1.214,(a+b)*.5],0,Math.sign(x)*(b-a),.597,0x975429,grain);
      box(p,1.495,(a+b)*.5,.113,.037,b-a,chrome);
      box(p,1.423,(a+b)*.5,.047,.078,b-a,straw);
      box(p,1.006,(a+b)*.5,.071,.12,b-a,drop);
      if(a<arch && b>arch)box(x*.896,1.039,arch,.263,.249,1.213,clay);
      pipe([p-.027*Math.sign(x),1.59,a],[p-.027*Math.sign(x),1.59,b],.016,zinc);
      for(let j=a+.21;j<b;j+=.872)pipe([x,1.467,j],[p-.027*Math.sign(x),1.596,j],.012,silver);
    }
  }
  panel([0,1.055,5.11],-2.201,0,.783,0x975429,grain);
  box(0,1.468,5.088,2.24,.065,.076,chrome);
  for(const z of [-2.105,-.736,3.324,4.714]){
    const x=.443;
    pipe([x,.657,z],[x,2.67,z],.022,zinc);
    pipe([x,1.734,z],[1.153,1.734,z],.019,chrome);
    pipe([x,1.223,z],[1.153,1.223,z],.019,zinc);
    for(const y of [1.224,1.734])tube([x,y-.036,z],[x,y+.036,z],.034,silver);
    if(z===-.736||z===3.324){
      box(.751,1.293,z,.587,.625,.043,straw);
      box(.751,1.293,z,.556,.571,.052,cream);
    }
  }
  // Hatches in the linoleum, metal nosing on the single rear step.
  function lino(x0,x1,z0,z1,y,c){
    quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c,floorMap);
  }
  lino(-1.185,.341,-2.552,3.282,.928,0xab8471);
  lino(.341,1.182,-.731,3.282,.928,0x9c7866);
  for(let i=0;i<5;i++)lino(-1.13,-.416,-2.267+i*1.048,-1.221+i*1.048,.929,green);
  lino(.36,1.131,-.731,3.258,.929,green);
  lino(-1.185,.341,3.284,5.124,.655,0x937668);
  lino(.341,1.18,4.692,5.094,.655,0x937668);
  box(-.402,.781,3.288,1.559,.284,.055,trim);
  box(-.402,.931,3.262,1.56,.026,.068,chrome);
  for(const z of [-1.583,.465,2.523]){
    box(.022,.933,z,.53,.012,.73,zinc);box(.022,.943,z,.501,.007,.698,0x967361);
    box(.022,.949,z+.224,.099,.008,.024,trim);
  }
  // Spring seats with padded back, grab handles, piping and tubular frames.
  function seat(x,z,count,reverse=false){
    const w=count*.437,sg=reverse?-1:1,floor=.934;
    const y=floor+.428,h=z+sg*.213;
    for(const side of [-1,1]){
      const k=x+(w*.5-.054)*side;
      box(k,1.105,z,.038,.365,.047,clay);
      box(k,.958,z,.057,.031,.332,clay);
      box(k,1.239,z,.046,.036,.451,clay);
    }
    box(x,1.215,z,w-.022,.041,.033,zinc);
    for(let j=0;j<count;j++){
      const u=x+(j-(count-1)/2)*.437;
      box(u,y-.065,z,.425,.101,.435,wine);
      box(u,y-.116,z,.43,.02,.435,0x58272c);
      box(u,y+.152,h,.423,.474,.084,wine);
      box(u,y+.148,h-sg*.026,.409,.439,.071,0x963c42);
      panel([u,y+.15,h+sg*.044],.402*sg,0,.439,0x87333a,vinyl);
      tube([u-.21,y+.382,h],[u+.21,y+.382,h],.041,0x9a4546,8);
      tube([u-.206,y-.062,z-sg*.202],[u+.206,y-.062,z-sg*.202],.049,0x9e4649,8);
    }
    const xx=x-Math.sign(x)*(w*.5+.014);
    chain([[xx,y-.078,h-sg*.131],[xx,y-.012,h+sg*.06],[xx,y+.361,h+sg*.064],
      [xx,y+.478,h+sg*.037],[xx+Math.sign(x)*.081,y+.53,h],
      [xx+Math.sign(x)*.285,y+.53,h],[xx+Math.sign(x)*.338,y+.474,h],
      [xx+Math.sign(x)*.338,y+.355,h]],.013,chrome);
    tube([xx,y+.324,h+sg*.066],[xx,y+.378,h+sg*.066],.02,silver);
  }
  seat(-.637,-2.218,2,true);
  for(let i=0;i<5;i++)seat(.674,-.318+i*.755,2);
  for(let i=0;i<7;i++)seat(i<2?-.89:-.665,-1.48+i*.716,i<2?1:2);
  seat(-.02,-2.211,1,true);
  // Fare box with a mechanical crank, slot, indicator and folded ticket roll.
  box(-1.046,1.505,-1.058,.219,.356,.338,silver);
  box(-1.046,1.691,-1.058,.239,.044,.344,chrome);
  box(-1.043,1.719,-1.061,.16,.019,.045,dark);
  tube([-.949,1.474,-1.052],[-.859,1.474,-1.052],.063,zinc,12);
  pipe([-.859,1.474,-1.052],[-.859,1.427,-1.15],.015,trim);
  pipe([-.865,1.427,-1.15],[-.802,1.427,-1.15],.021,trim);
  panel([-.933,1.594,-1.058],0,-.263,.078,bone,[0,1710,189,54]);
  panel([-.931,1.391,-1.039],0,-.106,.054,white,[656,1572,130,64]);
  for(const [x,z]of [[-.461,-.472],[-.329,1.497],[-.331,3.01]]){
    pipe([x,1.247,z],[x,2.59,z],.019,zinc);pipe([x,2.59,z],[-.533,2.59,z],.018,silver);
  }
  for(const x of [-1.198,1.198]){
    for(const z of [-.043,2.665]){
      box(x,2.669,z,.054,.128,.873,honey);
      panel([x*.974,2.67,z],0,.601*Math.sign(x),.095,bone,[1205,1572,324,64]);
    }
  }
  panel([0,2.661,5.097],-1.063,0,.11,cream,[198,1710,528,54]);
  panel([1.169,2.666,-1.42],0,.972,.114,bone,[734,1710,709,54]);


  // The two destination names flank the number. Their texture row follows
  // the actual direction of travel, including on the circular routes.
  m=list[3];
  panel([.574,2.7,-5.225],-.761,0,.199,bone,[0,0,390,56]);
  panel([0,2.7,-5.238],-.279,0,.212,white,[392,0,98,56]);
  panel([-.574,2.7,-5.225],-.761,0,.199,bone,[492,0,390,56]);
  panel([.672,1.668,-5.221],-.353,0,.24,white,[392,0,98,56]);
  panel([.612,1.702,5.232],.411,0,.287,bone,[392,0,98,56]);
  panel([1.267,1.641,.069],0,-1.077,.246,bone,[888,0,648,56]);
  panel([1.267,1.623,-3.068],0,-.419,.238,bone,[392,0,98,56]);
  // Each wheel has its own origin so axle rotation uses distance travelled.
  for(let i=0;i<4;i++){
    m=list[4+i];
    const s=i%2?1:-1;
    const drum=(a,b,r,c,n=22)=>tube([s*a,0,0],[s*b,0,0],r,c,n);
    drum(-.135,.135,.497,0x222323,28);
    for(const t of [-.081,-.014,.064])drum(t,t+.013,.502,0x303131,28);
    drum(.129,.146,.439,0x282928);drum(.147,.156,.332,zinc);drum(.156,.161,.299,trim);
    drum(.161,.172,.233,0x6f7371);drum(.172,.197,.111,0x373d3c);
    for(let k=0;k<10;k++){
      const a=TAU*k/10;
      for(const [r,x,c,g]of [[.192,.177,trim,.033],[.121,.194,zinc,.014]])
        tube([s*.168,r*Math.cos(a),r*Math.sin(a)],[s*x,r*Math.cos(a),r*Math.sin(a)],g,c,6);
    }
    if(i>=2)drum(-.387,-.142,.497,rubber,24);
  }
  // Four folding leaves per doorway, mirrored in pairs. Positive local Z
  // always points to the rear before the hinge is animated.
  for(let i=0;i<8;i++){
    m=list[i+8];const col=i%4===0||i%4===3?0xf7e6c6:0xfff1cc;
    box(0,.949,0,.042,1.163,.328,col);
    box(0,2.403,0,.042,.191,.328,col);
    for(const s of [-1,1]){
      box(0,1.939,s*.149,.043,.847,.038,col);
      box(0,1.428,s*.163,.049,2.124,.013,trim);
    }
    frame((u,v)=>[.001,1.917+v,-u],.26,.817,.063,.027,rubber,i+16);
    box(.021,1.127,0,.006,.409,.256,cream);
    box(-.026,.943,0,.011,1.122,.279,straw);
    for(const y of [.556,1.406,2.33])box(.028,y,.135,.026,.09,.04,silver);
    if(i%4===2)panel([-.039,1.216,0],0,.276,.058,bone,[798,1572,400,64]);
  }
  m=list[24];
  quad([-1.396,.013,5.08],[1.396,.013,5.08],[1.396,.013,-5.08],[-1.396,.013,-5.08],0x151719);
  m=list[26];
  for(const s of [-1,1])box(s*.871,.822,5.301,.121,.101,.018,0xff3822);
  m=list[25];
  box(0,.934,0,2.482,1.127,10.405,honey);
  box(0,2.016,0,2.401,1.084,10.291,0x394849);
  box(0,2.723,0,2.479,.329,10.325,honey);
  box(0,2.928,0,2.14,.155,10.203,cream);
  for(const x of [-1.208,1.208])for(const z of cut)box(x,2.016,z,.076,1.15,.071,honey);
  for(const z of axles)tube([-1.247,.501,z],[1.247,.501,z],.508,trim,12);
  for(const z of doors)box(1.234,1.445,z,.045,2.116,1.324,bone);
  box(0,.431,-5.242,2.393,.147,.072,bone);
  for(const x of [-.829,.829])box(x,.747,-5.251,.231,.228,.029,bone);
  return list;
}

