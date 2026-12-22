// Metre-sized instances. Stem positions are illustrative within the measured
// patch. No logging evidence is inferred from the presence of an instance.
export function forestFloorShapes(){
  const shapes=[];
  const add=(paint,...q)=>{for(const a of q)shapes.at(-1).push(...a,paint)};
  const quad=(paint,a,b,c,d)=>{add(paint,a,b,c);add(paint,a,c,d)};
  const v=(a,b)=>a.map((x,i)=>x+b[i]);
  const mul=(a,t)=>a.map(x=>x*t);
  function limb(a,b,r,R,paint,sides=5,head=null){
    let [x,y,z]=b.map((t,i)=>t-a[i]);
    const len=Math.hypot(x,y,z);x/=len;y/=len;z/=len;
    const c=Math.hypot(x,z),p=c>.01?[z/c,0,-x/c]:[1,0,0],q=[p[2]*y,z*p[0]-x*p[2],-p[0]*y];
    const around=(k,o,w)=>v(o,v(mul(p,w*Math.cos(k*6.2831853/sides)),mul(q,w*Math.sin(k*6.2831853/sides))));
    for(let i=0;i<sides;i++){
      const u=around(i,b,R),t=around(i+1,b,R);
      quad(i%3?paint:paint-0x0c0907,around(i,a,r),u,t,around(i+1,a,r));
      if(head!==null)add(head,b,u,t);
    }
  }
  const axis=(t,r,h)=>[Math.cos(t)*r,h,Math.sin(t)*r];
  // Short stump with flared buttresses and recessed growth rings.
  shapes.push([]);
  limb([0,-.14,0],[.02,.305,0],.245,.177,0x604332,10,0x896342);
  limb([.02,.302,0],[.02,.31,0],.153,.152,0xb79363,10,0xd7b782);
  limb([.02,.309,0],[.02,.313,0],.098,.094,0xaa8954,8,0xc69b68);
  for(let i=0;i<6;i++)limb(axis(2.4*i,.12,.175),axis(2.4*i,.47,-.042),.078,.023,0x684732,4);
  // Two snapped branches and a split end on a piece of slash.
  shapes.push([]);
  limb([-.97,.013,-.127],[.96,.102,.164],.108,.07,0x695341,6,0xb3905c);
  limb([.24,.061,.055],[.58,.37,-.22],.035,.011,0x8a6c41,4,0xc1a370);
  limb([-.42,.072,-.04],[-.21,.153,.47],.031,.011,0x725841,4);
  limb([-.61,.079,.46],[.83,.039,-.42],.055,.029,0x826a46,4);
  // Evergreen sapling, loose whorls of shoots with light tips.
  shapes.push([]);
  limb([0,-.075,0],[0,1.46,0],.027,.006,0x664931);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const theta=2.36*i+j*1.257,base=[0,.22+i*.176,0],r=.418-.055*i;
    const a=axis(theta,r,base[1]+.12),b=axis(theta+.55,r*.38,base[1]+.083),c=axis(theta-.65,r*.48,base[1]+.093);
    const d=axis(theta,r*.62,base[1]+.247);
    add(i<2?0x325838:0x45763c,base,b,d,base,d,c);
    add(i<3?0x476b38:0x67914a,d,b,a,d,a,c);
  }
  shapes.push([]);
  for(let i=0;i<8;i++){
    const t=i*2.4,a=axis(t,.18,.18),b=axis(t,.29,.61+.18*Math.sin(i*5.41));
    limb([0,-.085,0],b,.013,.006,0x726443,3);
    for(let j=0;j<5;j++){
      const root=v(mul(a,1-j/5),mul(b,j/5)),az=t+2.4*j;
      const tip=v(root,axis(az,.243,.16));
      quad([0x6e8e39,0x547631,0x91a43d,0x8caa46][(j*i+3*i+j)%4],root,v(root,axis(az-.89,.18,.12)),tip,v(root,axis(az+.92,.137,.097)));
    }
  }
  // Tussock and seed heads on glades, wet margins and service corridors.
  shapes.push([]);
  for(let j=0;j<20;j++){
    const t=j*2.4,h=.22+.27*(j%7)/7,e=axis(t,.31-.024*(j%5),h);
    const o=axis(t,.08,-.062),b=axis(t+.07,.157,.68*h),u=axis(t+1.57,.017,0);
    quad(j%5?0x84863c:0xa8a858,v(o,u),v(o,mul(u,-1)),v(b,mul(u,-.74)),v(b,mul(u,.74)));
    add(j%4?0xa5ab56:0xd1b676,v(b,mul(u,-.74)),e,v(b,mul(u,.74)));
    if(j%5===0)limb(e,v(e,axis(t,.041,.119)),.014,.005,0xdac185,3);
  }
  // Young deciduous stems in second growth.
  shapes.push([]);
  limb([0,-.08,0],[.054,1.54,0],.024,.007,0xbeb090);
  for(let i=0;i<13;i++){
    const t=i*2.4,h=.33+i*.08;
    let a=[.03*h,h,0],b=axis(t,.376-i*.013,h+.31);
    limb(a,b,.012,.004,0x7a6347,3);
    for(let j=0;j<6;j++){
      const root=v(mul(a,j*.097),mul(b,1-j*.097)),az=t+j*2.4;
      quad([0x608133,0x8dae44,0x9bb54e][(i+j)%3],root,v(root,axis(az-.97,.14,.086)),v(root,axis(az,.234,.139)),v(root,axis(az+.79,.126,.068)));
    }
  }
  // Arched fronds.
  shapes.push([]);
  for(let j=0;j<7;j++){
    const t=2.4*j;
    const at=(k,d)=>v(axis(t,.68*k,.908*k-.635*k*k),axis(t+1.57,d,0));
    limb(at(0,0),at(.6,0),.012,.007,0x5d7732,3);
    for(let n=2;n<10;n++){
      const k=n*.1;
      for(const sign of [-1,1])add(n>6?0x77943a:0x506b2f,at(k,0),at(k+.12,sign*(.19-.157*k)),at(k+.126,0));
    }
  }
  return shapes;
}

