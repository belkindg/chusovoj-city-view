// Лысьвенская, 105. Фотографии карты доступности (2021–2023),
// западный торец и гараж со стороны подъезда в панораме августа 2025.
import {block,plane,renderSign,wallFrame} from './architecture.js';
import {beam,disc,pipe,shell} from './plant.js';
import {levels,solid,light,steps,flat,frames,paint,tone,metal,shadow,zinc,mix,trim,plaque} from './newtown_forms.js';
import {slab,face,point,rect,rel,mat,occupy,parked,wallLamp,panelDoor,seat} from './city_south_site.js';

const red='#c7323d',panel='#bfb4a9',dark='#938c84',white='#f2f2ec',stripe=paint('#80776c');
const steel=paint('#98948c'),blue=paint('#2878a5');
const turn=(f,a,b,d0,d1)=>wallFrame(point(f,a,d0),point(f,b,d1),f.point(0,0)[1]);

// Porcelain tiles run across the corners and the short projection at the back.
function tiles(c,f,h,base=-.38){
  const n=f.length;
  c.detail(b=>{
    for(let i=1,k=Math.round(n/.71);i<k;i++){
      const u=n*i/k;
      plane(b,f,u-.007,u+.007,base,h,.015,stripe);
    }
    for(let y=.605;y<h;y+=.695)plane(b,f,.01,n-.01,y-.008,y+.008,.017,stripe);
  });
}

function band(c,f){
  const n=f.length;
  tiles(c,f,7.36);
  slab(c,f,-.017,n+.017,3.398,4.088,-.016,.037,red);
  slab(c,f,-.16,n+.16,7.282,7.45,-.188,.148,white);
  slab(c,f,-.168,n+.168,7.387,8.012,-.202,.169,red);
  slab(c,f,-.18,n+.18,8.007,8.074,-.25,.175,'#55494c');
}

function number(c,f,u,y,d){
  slab(c,f,u-.671,u+.671,y-.194,y+.194,d-.063,d,'#f5f3ed');
  renderSign(c.signs,f,u+.183,y,d+.015,'ЛЫСЬВЕНСКАЯ',.971,.354,'#194786',white,'street');
  renderSign(c.signs,f,u-.482,y,d+.016,'105',.357,.336,white,'#252633','street');
}

function guard(c,p,q,n){
  const ledge=([x,y,z])=>[x,y+1.03,z];
  beam(c.b,ledge(p),ledge(q),.052,.057,steel);
  for(const end of [p,q])beam(c.b,end,ledge(end),.047,.047,steel);
  c.detail(b=>{
    for(let i=1;i<n;i++){
      const a=mix(p,q,i/n);
      beam(b,a,ledge(a),.024,.024,steel);
    }
  });
}

// The fire escape returns above the concrete steps. Only its footprint
// at ground level blocks walking. Keep the full lower staircase accessible.
function fireEscape(c,f){
  const mid=2.16,top=4.392;
  const P=f.point;
  slab(c,f,.19,1.55,mid-.134,mid,.12,2.4,steel);
  slab(c,f,4.636,6.755,top-.285,top,.003,2.4,red);
  for(const [a,b]of [[.21,1.517],[4.724,6.671]])for(const x of [a,b]){
    const y=x>2?top:mid;
    for(const d of [2.35,.18]){
      const foot=x>2?(d>1?1.224:1.909):-.64;
      slab(c,f,x-.042,x+.042,foot,y-.12,d-.041,d+.04,steel);
    }
  }
  const low=rel(c,f,4.069,.68)+.09;
  const run=(side,h0,h1,count,distance,landing)=>{
    const width=side.length,delta=(h0-h1)/count,t=distance/(count-1);
    for(let i=1;i<count;i++){
      const y=h0-delta*i,q=landing+t*(i-1);
      slab(c,side,0,width,y-.065,y,q,q+t+.019,'#77756c');
    }
    for(const x of [.035,width-.035]){
      const s=side.point(x,h0-.047,landing),e=side.point(x,h1+.047,landing+distance);
      beam(c.b,s,e,.081,.138,steel);
      guard(c,s,e,count+5);
    }
  };
  run(turn(f,1.55,1.55,1.234,.16),mid,low,12,2.519,0);
  run(turn(f,4.636,4.636,1.265,2.375),top,mid,13,3.086,0);
  occupy(c,rect(f,.188,4.079,.124,2.4));
  for(const [a,b,h]of [[.2,1.55,mid],[4.636,6.744,top]]){
    guard(c,P(a,h,2.369),P(b,h,2.369),Math.round((b-a)/.17));
    const u=h===top?b:a;
    guard(c,P(u,h,2.369),P(u,h,.15),14);
  }
  guard(c,P(4.656,top,.15),P(4.656,top,1.23),6);
  panelDoor(c,f,5.69,top,1.454,2.31,0,white,true);
}

// The lower flight is flanked by solid red sloping cheeks, not the metal
// balustrade used on the emergency exit above.
function west(c,f){
  const u=5.695,y=1.02,a=u-.894,b=u+.894,deck=1.283,run=2.1,t=run/7;
  const end=deck+run,low=rel(c,f,u,end)+.083,drop=(y-low)/8,P=f.point;
  panelDoor(c,f,u,y,1.536,2.28,0,white);
  c.collision.flight(f,a,b,deck,t,y,drop,8);
  for(let i=0;i<8;i++){
    const p=i?deck+t*(i-1):0,q=i?deck+t*i:deck;
    slab(c,f,a,b,low-.304,y-drop*i,p,q,'#958d81');
    face(c,f,a,b,y-drop*i-.037,y-drop*i,q+.002,'#c3b9a9');
  }
  for(const [l,r]of [[a-.423,a],[b,b+.423]]){
    slab(c,f,l,r,low-.354,y+.936,0,deck,red);
    for(const s of [l,r])c.b.quad(P(s,low-.31,deck),P(s,low-.31,end),
      P(s,low+.855,end),P(s,y+.936,deck),paint(red));
    c.b.quad(P(l,y+.936,deck),P(l,low+.855,end),P(r,low+.855,end),P(r,y+.936,deck),paint(red));
    face(c,f,l,r,low-.31,low+.855,end,red);
    occupy(c,rect(f,l,r,0,end));
  }
  const base=7.01;
  slab(c,f,base,10.46,-.67,1.903,0,1.19,panel);
  slab(c,f,base-.04,10.51,1.903,2.001,-.035,1.283,zinc);
  occupy(c,rect(f,base,10.46,0,1.19));
  tiles(c,turn(f,base,10.46,1.19,1.19),1.906);
  c.detail(b=>{
    for(let x=base;x<10.51;x+=.199)beam(b,P(x,2.035,0),P(x,2.026,1.317),.055,.061,zinc);
  });
  fireEscape(c,f);
  number(c,f,.951,3.743,.081);
  wallLamp(c,f,1.9,5.49);
}

function skiRack(c,f,u,d){
  const [x,y,z]=f.point(u,.391,d);
  const ring=h=>Array.from({length:17},(_,i)=>[x+.494*Math.cos(i*Math.PI/8),y+h,z+.494*Math.sin(i*Math.PI/8)]);
  c.detail(b=>{
    for(const v of [.043,1.342])pipe(b,ring(v),.022,blue,5);
    beam(b,[x,y,z],[x,y+1.354,z],.058,.058,blue);
    for(const h of [.043,1.342])for(let i=0;i<8;i++)beam(b,[x,y+h,z],ring(h)[2*i],.018,.025,blue);
    for(const p of ring(1.342))beam(b,p,[p[0],p[1]+.056,p[2]],.021,.028,blue);
  });
}

function foyer(c,f){
  // Outer glazed doors open on the south, with a full-width pavement at the base.
  const a=.028,r=7.145,u=(a+r)/2,d=4.172,y=.404,t=3.505;
  const ring=rect(f,a,r,0,d);
  occupy(c,ring);
  const sides=frames(ring,f.point(0,0)[1]);
  for(const side of [sides[1],sides[3]]){
    slab(c,side,0,side.length,-.624,3.637,-.179,0,panel);
    tiles(c,side,3.641);
  }
  const wall=sides[0];
  slab(c,wall,0,wall.length,-.609,t,-.21,0,panel);
  tiles(c,wall,t);
  slab(c,f,a-.097,r+.1,t,3.81,-.041,d+.74,white);
  slab(c,f,a-.119,r+.123,3.81,3.874,-.055,d+.777,'#83817a');
  for(const s of [a+.217,r-.217]){
    const p=f.point(s,y-.162,d+.052),q=f.point(s+(s<u?-.16:.16),t,d+.519);
    beam(c.b,p,q,.426,.37,paint(red));
  }
  const q=d+.027,v=1.62,h=3.319;
  for(const [l,b] of [[a+.49,u-.752],[u+.752,r-.49]]){
    face(c,f,l,b,v,h,q,white);
    for(let i=0;i<2;i++){
      const x=l+i*(b-l)/2;
      face(c,f,x+.044,x+(b-l)/2-.044,v+.058,2.445,q+.021,'#465054');
      face(c,f,x+.044,x+(b-l)/2-.044,2.516,h-.057,q+.021,'#404b50');
    }
    slab(c,f,l-.03,b+.03,v-.042,v+.008,d-.028,d+.214,white);
  }
  panelDoor(c,f,u,y,1.476,2.084,d,white,true);
  face(c,f,u-.747,u+.747,2.45,h,d+.095,white);
  face(c,f,u-.678,u+.678,2.524,h-.066,d+.112,'#404d50');
  renderSign(c.signs,f,u-.38,y+1.664,d+.136,'ВХОД',.282,.126,'#176446',white,'street');
  const l=a-1.067,b=r+.46;
  slab(c,f,l,b,-.295,y-.025,d-.032,d+1.31,'#c5bcac');
  slab(c,f,u-.89,u+.89,y-.023,y-.011,d+.062,d+1.013,shadow);
  c.collision.flight(wall,l-a,b-a,1.31,.28,y-.025,.14,1);
  c.detail(g=>{
    for(let x=l+.511;x<b;x+=.516)beam(g,f.point(x,y-.023,d),f.point(x,y-.023,d+1.31),.013,.011,stripe);
    for(let x=a;x<r+.125;x+=.185)beam(g,f.point(x,3.901,0),f.point(x,3.908,d+.803),.054,.054,zinc);
    for(const x of [u-1.3,u+1.3]){
      const [X,Y,Z]=f.point(x,t-.066,d+.36);
      shell(g,X,Z,Y,Y+.065,.082,.101,trim,7);
      disc(g,X,Z,Y,.082,trim,7);
    }
  });
  for(const pos of [u-2.234,r-.823]){
    const [x,h,z]=f.point(pos,y-.029,d+.263);
    shell(c.b,x,z,h,h+.288,.131,.186,trim,8);
    shell(c.b,x,z,h+.282,h+.483,.18,.095,paint('#54733e'),8);
    disc(c.b,x,z,h+.48,.095,paint('#924236'),8);
  }
  slab(c,f,u+1.597,u+1.923,y+.049,y+.711,d+.096,d+.399,shadow);
  skiRack(c,f,a-.48,d+.677);
  number(c,f,1.54,7.674,.21);
  const side=sides[3];
  plaque(c,side,1.332,2.177,.039,'P',.539,.639,'#1b55a4','#fffdf1');
  face(c,side,1.042,1.622,1.492,1.853,.043,white);
  c.detail(b=>{
    const p=(u,y)=>side.point(u,y,.056);
    const wheel=Array.from({length:13},(_,i)=>p(1.375+.084*Math.cos(i*Math.PI/6),1.632+.084*Math.sin(i*Math.PI/6)));
    pipe(b,wheel,.013,metal,5);
    pipe(b,[p(1.371,1.787),p(1.349,1.667),p(1.227,1.667),p(1.193,1.595)],.016,metal,5);
    beam(b,p(1.39,1.793),p(1.363,1.799),.058,.055,metal);
  });
}

function heart(c){
  const a=[1671.28,3885.16],b=[1671.88,3882.81];
  const f=wallFrame(a,b,c.at(...a)),P=f.point,p=paint('#b73b37');
  slab(c,f,.03,2.357,-.159,.137,-.078,.075,p);
  const line=(u,v,x,y)=>beam(c.b,P(u,v,0),P(x,y,0),.078,.102,p);
  // The red Я and open-air heart by the pine at the split in the drive.
  line(1.536,.097,1.536,1.082);
  line(1.546,1.029,2.08,1.029);
  line(2.08,1.029,2.142,.909);
  line(2.142,.925,2.142,.651);
  line(2.142,.655,2.045,.563);
  line(2.064,.562,1.58,.562);
  line(1.802,.574,2.133,.112);
  const ring=[[0,.712],[.109,.86],[.26,.915],[.386,.875],[.476,.765],[.483,.574],
    [.395,.42],[.124,.09],[0,0],[-.124,.09],[-.395,.42],[-.483,.574],[-.476,.765],
    [-.386,.875],[-.26,.915],[-.109,.86]];
  for(let i=0;i<ring.length;i++){
    const at=(j,d)=>P(.91+ring[j][0],.119+ring[j][1],d);
    const j=(i+1)%ring.length;
    for(const d of [-.048,.048])c.b.face(at(i,d),at(j,d),P(.91,.617,d),p);
    c.b.quad(at(i,-.048),at(j,-.048),at(j,.048),at(i,.048),p);
  }
  line(.31,.108,.31,1.704);
  line(.31,1.802,.31,1.915);
  occupy(c,rect(f,.03,2.357,-.077,.077));
}

function forecourt(c,r,f){
  // Follow the measured bend of the access road. The other branch passes
  // north of the little island, below the high pine.
  const asphalt='#999891';
  mat(c,[[1661.7,3879.1],[1662.2,3875.4],[1688,3874.3],[1687.4,3883.2]],asphalt,.096);
  mat(c,[[1676.9,3877.6],[1687.9,3877.3],[1681.9,3901.3],[1670.1,3899.3]],asphalt,.091);
  mat(c,[[1673.6,3898.3],r[3],[1719.9,3909.4],[1722.9,3918.57]],asphalt,.093);
  mat(c,[[1673.6,3898.3],[1722.9,3918.57],[1714.3,3922.6],[1679.1,3906.78]],asphalt,.098);
  mat(c,rect(f[2],-.18,38.8,-.03,6.91),asphalt,.108);
  mat(c,rect(f[0],-.2,38.8,-.07,5.223),'#a69e95',.103);
  mat(c,[[1721.54,3896.4],[1723.1,3890.3],[1748.61,3894.34],[1748.16,3919.99]],asphalt,.096);
  mat(c,[[1721.54,3896.4],[1748.16,3919.99],[1717.9,3917.6],[1717.86,3909.12]],asphalt,.094);
  mat(c,[[1713.89,3916.76],[1748.13,3919.44],[1747.84,3921.52],[1714.2,3922.61]],asphalt,.087);
  mat(c,[[1713.19,3920.42],[1718.59,3921.57],[1720.48,3933.7],[1711.301,3932.15]],'#94877b',.084);
  parked(c,point(f[1],6.7,1.594),16,'#4e5054','vaz2109');
  parked(c,point(f[0],34.96,1.641),105,'#d8d6cd','niva');
  heart(c);
}

export function metallurg(c,r){
  const Y=levels(c.at,r).hi-.43;
  const fs=solid(c,r,Y,7.98,panel,'plaster',1.296,dark);
  flat(c,r,Y,7.897,'#666662','#474948',.111);
  for(const f of fs)band(c,f);
  const [north,east,south,end]=fs;
  forecourt(c,r,fs);
  for(const level of [0,1]){
    const y=level?5.045:1.383;
    for(let i=0;i<13;i++){
      const u=1.955+2.884*i;
      if(level||i>=3)light(c,south,u,y,2.079,1.769,3,i*4+level,white,.024);
      if(i<2||i>3)light(c,north,u,y,2.062,1.763,3,i*3+level,white,.024);
    }
    light(c,east,6.77,y,2.249,1.769,3,3+level,white,.024);
  }
  west(c,end);
  foyer(c,south);
  for(const u of [12.88,23.62,32.26])wallLamp(c,south,u,5.361);
  wallLamp(c,east,11.877,5.858);
  for(const [u,w]of [[17.61,2.692],[23.04,3.85],[29.12,3.782],[35.01,2.66]]){
    const p=south.point;
    const a=u-w/2,b=u+w/2;
    face(c,south,a+.115,b-.115,.123,.834,.03,metal);
    c.b.quad(p(a,.961,.02),p(b,.961,.02),p(b,.566,1.012),p(a,.566,1.012),paint('#b95851'));
    for(const x of [a+.085,b-.085])beam(c.b,p(x,.256,.02),p(x,.563,1.011),.039,.047,metal);
    occupy(c,rect(south,a,b,0,.959));
  }
  const bay=rect(north,6.372,12.086,0,1.396);
  const rear=solid(c,bay,Y,7.968,panel,'plaster',1.296,dark);
  flat(c,bay,Y,7.892,'#666662',metal,.125);
  for(const i of [0,1,3])band(c,rear[i]);
  occupy(c,bay);
  for(const u of [1.405,4.201])light(c,rear[0],u,3.026,1.43,1.835,2,4,white,.023);
  for(const [u,d,h,w]of [[4.42,5.781,1.246,.21],[11.78,9.39,.639,.17],[17.02,6.521,.675,.15],
    [26.55,6.391,1.148,.38],[26.62,7.892,1.204,.343],[29.54,4.412,.767,.179],[34.35,8.44,.822,.188]]){
    const [x,y,z]=north.point(u,7.88,-d);
    shell(c.b,x,z,y,y+h,w,w,zinc,8);
    shell(c.b,x,z,y+h,y+h+.183,w*1.539,.011,metal,8);
  }
}

export function garage(c,r){
  const Y=levels(c.at,r).hi-.135;
  const fs=solid(c,r,Y,4.968,'#d49b88','brick',.123,'#736862');
  flat(c,r,Y,4.975,'#a9adaa','#6f6e66',.115);
  const f=fs[0];
  for(const [i,[u,w]]of [[4.221,4.407],[12.185,4.961],[18.86,3.352]].entries()){
    const a=u-w/2,r=u+w/2,t=i===2?3.809:3.995;
    const y=Math.max(rel(c,f,a,.13),rel(c,f,r,.13))+.127;
    slab(c,f,a-.107,r+.107,y-.209,t+.079,-.036,.062,'#564745');
    for(const [l,b]of [[a,u-.031],[u+.031,r]]){
      const col=['#666560','#575b5b','#686761'][i];
      face(c,f,l,b,y,t,.077,col);
      c.detail(g=>{
        for(let x=l+.257;x<b;x+=.433)plane(g,f,x-.015,x+.015,y+.067,t-.075,.094,tone(col,.72));
        for(const h of [.38,1.79,3.161]){
          const x=l===a?l+.072:b-.157;
          block(g,f,x,x+.087,y+h,y+h+.255,.087,.162,shadow);
        }
      });
    }
    slab(c,f,a-.236,r+.236,t+.095,t+.284,-.03,.156,'#826656');
    if(i!==2)panelDoor(c,f,u-.717,y,.949,2.185,.088,'#696d6a');
    wallLamp(c,f,u,4.397);
    mat(c,rect(f,a-.368,r+.368,0,3.212),'#847972',.128);
  }
  const wing=fs[4];
  panelDoor(c,wing,2.225,.126,1.51,2.502,0,'#68625f');
  steps(c,wing,2.225,.126,1.933);
  seat(c,fs[5],3.01,.653,2.121,'#4c6d76');
  mat(c,[[1666.76,3926.6],[1673.29,3905.28],[1715.35,3917.94],[1713.2,3932.47]],'#94877b',.088);
  mat(c,[[1696.31,3925.932],[1713.2,3932.47],[1710.58,3938.62],[1693.9,3940.56]],'#a89583',.089);
  mat(c,[[1670.76,3918.6],[1676.26,3916.76],[1673.93,3929.63],[1668.18,3928.17]],'#968577',.093);
  parked(c,[1705.97,3925.55],191,'#c5c3bb','niva',.096);
  const p=wallFrame([1699.45,3934.77],[1707.48,3936.59],0);
  for(let i=0;i<4;i++){
    const a=i*2.41,b=a+2.41,h=2.241+(i%2)*.34;
    const q=(u,y)=>p.point(u,rel(c,p,u)+y);
    beam(c.b,q(a,-.164),q(a,h),.081,.081,blue);
    if(i<3)beam(c.b,q(a,h-.08),q(b,h-.08),.042,.041,blue);
    if(i===2)for(let j=0;j<6;j++)beam(c.b,q(a,.38+j*.312),q(b,.38+j*.312),.035,.035,blue);
  }
  occupy(c,rect(p,0,7.24,-.061,.061));
}
