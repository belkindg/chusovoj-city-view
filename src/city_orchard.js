// Seven private plots photographed from the street in 2013 and August 2025.
// Local u follows the street wall from right to left, positive d points outwards.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { groundedVehicleFrame, drawVehicle } from './vehicles.js';
import { frames, paint, tone, zinc, metal, light, wall, surface,
  pad, xz, mix, plaque } from './newtown_forms.js';
import { datum, point, strip, grade, door, bay, canopy } from './old_inner_forms.js';

const homes={
  '416506390':[0,brickCottage], '419827392':[4,flowerHouse], '419829537':[2,woodHouse],
  '414753775':[0,metro], '418307785':[0,kirova], '419829541':[0,koscheeva],
  '421615613':[5,lunacharsky]
};
export const cityOrchardIds=new Set(Object.keys(homes));
export const cityOrchardOpen=new Set(cityOrchardIds);
export function cityOrchardModel(c,key,ring){
  const [side,model]=homes[key],y=datum(c,ring);
  model(c,frames(ring,y)[side],ring,y);
}
const dark=paint('#473833'),umber=paint('#654337'),wood=paint('#987051');
const cream=paint('#e1ddce'),grey=paint('#817b72'),iron=paint('#474943');
const red=paint('#8e5042'),green=paint('#4d7545');
const gas=paint('#d6a02e'),leaf=paint('#65773c');
function parcel(c,f,l,r,d,t,H,col,mat='plaster',base=.31,hidden=[]){
  const ring=strip(f,l,r,d,t),y=f.point(0,0)[1],fs=frames(ring,y);
  const low=Math.min(...ring.map(p=>c.at(...p)))-y-.44;
  for(const [i,face] of fs.entries())if(!hidden.includes(i))wall(c,face,low,base,H,col,mat,'#80796b');
  c.collision.insert([ring]);
  return fs;
}
function siding(c,f,H,col,horizontal=true,step=.196,low=.311){
  const seam=tone(col,.578),glint=tone(col,1.169);
  c.detail(b=>{
    if(horizontal){
      for(let y=low+.072;y<H-.025;y+=step){
        plane(b,f,0,f.length,y,y+.018,.014,seam);
        plane(b,f,0,f.length,y+.018,y+.032,.015,glint);
      }
    }else for(let x=.024;x<f.length-.023;x+=step){
      plane(b,f,x,x+.023,low,H,.012,seam);
      plane(b,f,x+.023,x+.031,low,H,.012,glint);
    }
  });
}
function roofSheet(c,a,b,d,e,col,style){
  const fill=paint(col);
  c.b.quad(a,b,d,e,fill);
  const len=Math.hypot(...a.map((v,i)=>v-b[i]));
  const gap=style==='shingle'?.235:.168;
  c.detail(batch=>{
    const lip=tone(fill,.72),rib=tone(fill,1.151);
    const p=(s,t,h)=>{const pt=mix(mix(a,b,s),mix(e,d,s),t);pt[1]+=h;return pt;};
    const n=Math.round(len/gap);
    for(let j=0;j<n;j++){
      const t=j/n,k=t+.168/n;
      batch.quad(p(t,0,.009),p(k,0,.009),p(k,1,.009),p(t,1,.009),j%2?rib:lip);
    }
    if(style==='shingle'){
      const rows=Math.ceil(Math.hypot(...a.map((v,i)=>v-e[i]))/.318);
      for(let j=1;j<rows;j++){
        const t=j/rows,k=t+.129/rows;
        batch.quad(p(0,t,.018),p(1,t,.018),p(1,k,.018),p(0,k,.018),lip);
      }
    }
  });
}
// Roof ridge perpendicular to the supplied gable. The optional sag is local
// to the damaged Metrostroevskaya roof, with no change to the wall geometry.
function pitch(c,f,D,H,rise,roof,end,style='metal',over=.297,sag=0,masonry=false){
  const m=f.length/2;
  const y=(u,d)=>H+rise*(1-Math.abs(u-m)/m)-sag*Math.sin(Math.PI*d/D)**2;
  const p=(u,d,h=0)=>f.point(u,y(u,d)+h,-d);
  const cap=paint(end),edge=tone(roof,.69);
  for(const d of [0,D]){
    c.b.face(f.point(0,H-.007,-d),f.point(m,H+rise,-d),f.point(2*m,H-.007,-d),cap);
    const v=d?-.018:.018;
    c.detail(b=>{
      if(masonry){
        for(let y=.112;y<rise-.061;y+=.114){
          const w=m*(1-y/rise);
          plane(b,f,m-w,m+w,H+y,H+y+.009,v-d,tone(cap,.781));
        }
      }else for(let u=.082;u<2*m-.05;u+=.121)
        plane(b,f,u,u+.016,H,y(u,d),v-d,tone(cap,.702));
    });
    beam(c.b,f.point(-.051,H-.029,v-d),f.point(2*m+.05,H-.029,v-d),.108,.121,edge);
  }
  for(const u of [-over,2*m+over]){
    const n=sag?6:1;
    for(let i=0;i<n;i++){
      const a=-over+(D+2*over)*i/n,b=-over+(D+2*over)*(i+1)/n;
      roofSheet(c,p(u,a,.026),p(u,b,.026),p(m,b,.026),p(m,a,.026),sag?tone(roof,.913+.064*(i%3)):roof,style);
      beam(c.b,p(u,a),p(u,b),.119,.141,edge);
    }
    for(const d of [-over,D+over])beam(c.b,p(u,d),p(m,d),.129,.15,edge);
  }
  beam(c.b,p(m,-over,.041),p(m,D+over,.041),.152,.132,tone(roof,1.075));
}
function shed(c,f,D,H,rise,col,fill=grey){
  const W=f.length,p=(x,d)=>f.point(x,H+rise*d/D,-d);
  roofSheet(c,p(-.142,-.186),p(W+.142,-.186),p(W+.142,D+.133),p(-.142,D+.133),col);
  for(const x of [0,W])c.b.face(p(x,0),p(x,D),f.point(x,H,-D),fill);
  c.b.quad(p(0,D),p(W,D),f.point(W,H,-D),f.point(0,H,-D),fill);
  beam(c.b,p(-.154,-.173),p(W+.145,-.173),.088,.112,tone(col,.692));
}
// Compact dishes on the street-side corners of the two log houses.
function dish(c,f,x,h,d){
  const pt=(u,y,z)=>f.point(x+u,h+y,d+z),centre=pt(0,0,0);
  beam(c.b,f.point(x+.165,h-.388,.016),centre,.032,.033,iron);
  const rim=i=>pt(Math.cos(i*Math.PI/9)*.243,Math.sin(i*Math.PI/9)*.231,.037-Math.sin(i*Math.PI/9)*.083);
  for(let i=0;i<18;i++)c.b.face(centre,rim(i),rim(i+1),i%3?cream:paint('#c5c5b9'));
  beam(c.b,rim(13),pt(-.031,.014,.29),.018,.019,grey);
  block(c.b,f,x-.06,x+.015,h-.009,h+.042,d+.272,d+.37,tar);
}
function path(c,f,l,r,d0,d1,col='#a0957d'){
  pad(c,strip(f,l,r,d0,d1),col,.064);
}
function fence(c,f,l,r,d,H,col,type='metal'){
  const n=Math.ceil((r-l)/2.78),C=paint(col),slats=type==='picket',net=type==='mesh',boards=type==='boards';
  const y=u=>grade(c,f,u,d);
  const p=(u,h,q=0)=>f.point(u,y(u)+h,d+q);
  const post=(u,w,h,fill)=>block(c.b,f,u-w/2,u+w/2,y(u)-.146,y(u)+h,d-w/2,d+w/2,fill);
  for(let i=0;i<=n;i++){
    const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n;
    const size=boards?.281:net?.055:.094;
    post(a,size,H+.085,boards?paint('#aa9a84'):slats?tone(col,.79):iron);
    if(boards){
      post(a,size+.068,H+.103,paint('#918573'));
      block(c.b,f,a-.172,a+.172,y(a)+H+.103,y(a)+H+.139,d-.172,d+.172,grey);
      c.detail(batch=>{
        for(let j=0;j<9;j++){
          const x=a+(j%2-.5)*.144;
          plane(batch,f,x-.067,x+.054,y(a)+.154*j+.033,y(a)+.154*j+.149,d+.184,j%3?sand:cream);
        }
      });
    }
    if(i===n)break;
    if(slats||net)for(const t of [.211,H-.331])beam(c.b,p(a,t,-.043),p(b,t,-.043),.061,.06,tone(C,.74));
    else if(boards){
      for(let j=0;j<9;j++){
        const t=.142+(H-.168)*j/9;
        c.b.quad(p(a,t),p(b,t),p(b,t+.138),p(a,t+.138),j===2||j===6?paint('#a74828'):C);
      }
      beam(c.b,p(a,.105),p(b,.105),.156,.162,grey);
    }else c.b.quad(p(a,.057),p(b,.057),p(b,H),p(a,H),C);
    if(slats){
      for(let u=a+.077;u<b-.064;u+=.17){
        const t=H+.067*Math.sin(u*7.99),fill=tone(C,.867+.141*Math.cos(u*5.635));
        c.b.quad(p(u-.056,.067),p(u+.056,.067),p(u+.054,t-.098),p(u-.054,t-.098),fill);
        c.b.face(p(u-.054,t-.098),p(u+.054,t-.098),p(u,t),fill);
      }
    }else if(!boards)c.detail(batch=>{
      const shade=tone(C,.724);
      for(let x=a+.045;x<b-.027;x+=net?.194:.128){
        const w=net?.012:.029;
        batch.quad(p(x,.057,.009),p(x+w,.057,.009),p(x+w,H,.009),p(x,H,.009),shade);
      }
      if(net)for(let h=.047;h<H;h+=.129)batch.quad(p(a,h),p(b,h),p(b,h+.014),p(a,h+.014),C);
    });
  }
  const w=boards?.172:.052;
  c.collision.insert([strip(f,l,r,d+w,d-w)]);
}
const sand=paint('#b6a88f');
function grass(c,f,l,r,d,width,h){
  c.detail(b=>{
    const colors=['#58643b','#727843','#808451','#67804c','#827d52'].map(paint);
    for(let i=0;i<(r-l)*4.4;i++){
      const u=l+i*.228,v=d+.49*width*Math.cos(i*4.369),y=grade(c,f,u,v)-.058;
      for(let j=0;j<6;j++){
        const a=i*2.378+j*1.087,x=u+.153*Math.sin(a),z=v+.117*Math.cos(a);
        const p=(t,q,rise)=>f.point(x+t,y+rise,z+q);
        b.face(p(-.046,0,0),p(.044,.037,0),p(.188*Math.cos(a),.247*Math.sin(a),h*(.197+.688*Math.abs(Math.sin(a*3.912)))),colors[(j+i)%5]);
      }
    }
  });
}
function gardenBeds(c,street,first,setback,n){
  const f=wallFrame(point(street,0,0),point(street,0,-1),street.point(0,0)[1]);
  const d=-first;
  for(let i=0;i<n;i++){
    const x=setback+i*1.383;
    path(c,f,x,x+1.029,d,d-4.57,'#6e533d');
    grass(c,f,x,x+1.047,d-2.393,4.18,.522);
    c.detail(b=>{
      for(let j=0;j<15;j++){
        const v=d-.18-j*.282,y=grade(c,f,x+.493,v)+.074;
        for(const q of [.256,.754]){
          const a=x+q,fill=(i+j)%2?green:leaf;
          b.face(f.point(a-.236,y,v),f.point(a,y+.251,v+.115),f.point(a+.203,y,v),fill);
          b.face(f.point(a,y,v-.162),f.point(a-.109,y+.22,v),f.point(a,y,v+.156),fill);
        }
      }
    });
  }
}
function hopper(c,f,u,d,w,h,col){
  const H=grade(c,f,u,d);
  const p=(x,y,z)=>f.point(u+x,y+H,d+z);
  const pts=Array.from({length:12},(_,i)=>{
    const t=i*Math.PI/6,r=w*(.871+.119*Math.sin(i*4.615));
    return p(Math.cos(t)*r,.055,Math.sin(t)*r*.823);
  });
  for(let i=0;i<12;i++)c.b.face(pts[i],pts[(i+1)%12],p(.13,h,.052),tone(col,.895+.127*Math.cos(i*3.44)));
}
function boards(c,f,u,d,L,H,w,col){
  const y=grade(c,f,u,d),a=u-L/2,r=u+L/2;
  block(c.b,f,a,r,y-.102,y+H,d-w/2,d+w/2,col);
  c.detail(b=>{
    for(let j=0;j* .123<H;j++){
      const h=y+j*.123,fill=tone(col,.812+.151*Math.cos(j*3.61));
      block(b,f,a-.052*Math.cos(j),r+.068*Math.sin(j),h,h+.101,d-w*.51,d+w*.51+.027,fill);
    }
  });
  c.collision.insert([strip(f,a,r,d+w/2,d-w/2)]);
}

// Balashova. The alternating brick courses form the stepped V's visible
// both from the front and along the street, with ironwork over the low spans.
function patternedFence(c,f,l,r,d){
  const n=6,w=(r-l)/n;
  const p=(u,h,q=0)=>f.point(u,h+grade(c,f,u,d),d+q);
  const brick=paint('#ad763d'),cocoa=paint('#603c30');
  for(let i=0;i<=n;i++){
    const u=l+i*w,h=grade(c,f,u,d);
    block(c.b,f,u-.195,u+.195,h-.119,h+1.915,d-.191,d+.196,brick);
    for(let j=0;j<6;j++)block(c.b,f,u-.203,u+.203,h+.169+j*.304,h+.305+j*.304,d-.202,d+.21,cocoa);
    block(c.b,f,u-.263,u+.263,h+1.901,h+1.965,d-.262,d+.255,iron);
    for(let j=0;j<4;j++){
      const v=j=>p(u+Math.sin(Math.PI*.5*j+.785)*.359,1.965,Math.cos(Math.PI*.5*j+.785)*.359);
      c.b.face(v(j),v(j+1),p(u,2.114),grey);
    }
    if(i===n)break;
    const N=17,s=(w-.394)/N;
    for(let j=0;j<N;j++){
      const x=u+.197+j*s,k=Math.abs(j-8),height=.664+.113*Math.min(8,k);
      c.b.quad(p(x,.017),p(x+s,.017),p(x+s,height),p(x,height),brick);
      for(let t=0;t<5;t++){
        const y=height-.169-t*.352;
        if(y<.034)continue;
        c.b.quad(p(x,y,.014),p(x+s,y,.014),p(x+s,y+.166,.014),p(x,y+.166,.014),cocoa);
      }
      c.b.quad(p(x,height-.065,.03),p(x+s,height-.065,.03),p(x+s,height,.03),p(x,height,.03),dark);
    }
    c.detail(b=>{
      const arch=t=>p(u+.188+(w-.376)*t,1.479+.339*Math.sin(Math.PI*t),.026);
      for(const dx of [-.421,.421]){
        const curl=j=>{
          const a=j*Math.PI/5,r=.257-.0113*j;
          return p(u+w/2+dx+r*Math.cos(a)*Math.sign(dx),1.332+r*Math.sin(a),.074);
        };
        for(let j=0;j<14;j++)beam(b,curl(j),curl(j+1),.027,.029,iron);
      }
      for(let j=0;j<16;j++){
        beam(b,arch(j/16),arch((j+1)/16),.026,.028,iron);
        const x=u+.188+(w-.376)*j/16;
        const low=.631+.112*Math.abs(j-8);
        beam(b,p(x,low,.026),arch(j/16),.019,.018,iron);
        if(j%2===1)beam(b,p(x-.132,low+.222,.028),p(x+.131,low+.371,.028),.022,.022,iron);
      }
    });
  }
  c.collision.insert([strip(f,l-.205,r+.205,d+.212,d-.207)]);
}
function brickCottage(c,f,ring,y){
  const finish='#d5a45d',roof=paint('#483e3b'),timber=paint('#55372c');
  const [front,east,back,west]=parcel(c,f,-3.34,13.49,0,-9.247,3.382,finish,'brick');
  pitch(c,east,front.length,3.382,2.79,roof,finish,'shingle',.378,0,true);
  for(const end of [east,west]){
    for(const u of [2.355,6.867])light(c,end,u,.968,1.809,1.741,2,2,timber);
    light(c,end,end.length/2,4.697,.614,.686,1,3,timber);
  }
  for(const u of [1.11,14.434])light(c,front,u,.975,1.264,1.58,2,3,timber);
  for(const u of [2.184,5.422,10.761,14.118])light(c,back,u,1.011,1.586,1.489,2,4,timber);
  for(const face of [front,east,west,back])for(const u of [.179,face.length-.179])
    surface(c.brick,face,u-.187,u+.187,.21,3.387,.017,'#774c35');
  const pavilion=parcel(c,f,.438,7.22,1.686,0,3.382,finish,'brick',.307,[2])[0];
  pitch(c,pavilion,6.333,3.382,2.73,roof,finish,'shingle',.302,0,true);
  light(c,pavilion,3.391,.933,2.263,1.836,3,2,timber);
  light(c,pavilion,3.391,4.681,.551,.595,1,3,timber);
  for(const u of [.182,6.598])surface(c.brick,pavilion,u-.194,u+.194,.232,3.405,.024,'#73462e');
  door(c,front,2.573,'#4d382d',1.162,false,true,.321);
  const porch=wallFrame(point(f,-5.677,2.718),point(f,-.083,2.718),y);
  const canopyPoint=(t,d)=>porch.point(t,2.469+.527*Math.sin(Math.PI*t/porch.length),d);
  for(let i=0;i<10;i++){
    const a=i*porch.length/10,b=(i+1)*porch.length/10;
    c.b.quad(canopyPoint(a,0),canopyPoint(b,0),canopyPoint(b,-2.813),canopyPoint(a,-2.813),tone(red,.818+.069*(i%3)));
    beam(c.b,canopyPoint(a,0),canopyPoint(b,0),.057,.068,dark);
  }
  for(const u of [.097,porch.length-.094]){
    block(c.b,porch,u-.06,u+.06,-.321,2.491,-.151,-.039,dark);
    c.collision.insert([strip(porch,u-.061,u+.061,-.039,-.151)]);
  }
  boards(c,f,-4.541,.79,1.72,1.05,1.081,wood);
  // Snow stops and a gutter along the low eaves on the eastern wing.
  for(const x of [8.173,9.371,10.572,11.77,12.97])
    block(c.b,f,x-.099,x+.102,3.664,3.782,-.587,-.481,tar);
  beam(c.b,f.point(7.632,3.121,.397),f.point(13.864,3.121,.397),.093,.087,tar);
  beam(c.b,f.point(7.686,3.092,.297),f.point(7.348,2.878,.105),.101,.097,tar);
  beam(c.b,f.point(7.348,2.878,.105),f.point(7.348,.217,.105),.091,.094,tar);
  patternedFence(c,f,.181,23.212,3.717);
  fence(c,f,-11.4,-5.938,3.717,1.738,umber,'boards');
  path(c,f,-5.911,-.13,10.53,.181);
  // The yellow gas line rises at the opening for the car.
  const P=(x,h)=>f.point(x,grade(c,f,x,4.173)+h,4.173);
  for(const [a,b] of [[-10.905,-5.867],[-.199,23.473]]){
    beam(c.b,P(a,1.442),P(b,1.442),.053,.059,gas);
    for(let x=a+.389;x<b;x+=5.591)beam(c.b,P(x,-.173),P(x,1.456),.061,.063,gas);
  }
  for(const x of [-5.867,-.199])beam(c.b,P(x,1.441),P(x,3.605),.061,.057,gas);
  beam(c.b,P(-5.867,3.606),P(-.199,3.606),.056,.057,gas);
  hopper(c,f,6.688,7.091,1.646,.823,'#645d55');
  hopper(c,f,10.074,7.179,1.643,.524,'#a89d8a');
  grass(c,f,1.041,23.032,5.038,1.528,.449);
  gardenBeds(c,f,-.822,10.81,5);
  gardenBeds(c,f,4.199,10.81,5);
}
function basket(c,f,u,y,col){
  block(c.b,f,u-.361,u+.361,y,y+.168,.104,.469,paint('#784332'));
  beam(c.b,f.point(u-.264,y-.17,.079),f.point(u-.264,y,.437),.033,.035,iron);
  c.detail(b=>{
    for(let i=0;i<23;i++){
      const x=u+.326*Math.cos(i*2.77),v=.308+.173*Math.sin(i*5.257),h=y+.22+.209*Math.sin(i*4.841);
      b.face(f.point(x-.081,y+.125,.258),f.point(x+.071,y+.125,.319),f.point(x+.049,h+.129,v),i%2?green:leaf);
      const p=j=>f.point(x+.073*Math.cos(j*Math.PI/3),h+.068*Math.sin(j*Math.PI/3),v+.113);
      for(let j=0;j<6;j++)b.face(p(j),p(j+1),f.point(x,h,v+.156),tone(col,.951+.19*Math.sin(i*3.75)));
    }
  });
}
function flowerHouse(c,f,ring,y){
  const brown=paint('#6f402b'),roof=paint('#865346');
  const [front,west,,east]=parcel(c,f,-.057,12.605,0,-8.048,3.392,brown,'plaster',.396);
  pitch(c,west,front.length,3.392,3.265,roof,brown,'shingle',.363);
  for(const end of [west,east]){
    siding(c,end,3.32,brown,true,.213);
    light(c,end,4.074,4.243,1.515,1.294,3,2,dark);
  }
  light(c,west,3.436,1.191,1.617,1.329,2,0,dark);
  siding(c,front,3.381,brown,true,.223);
  for(const u of [.146,8.851,12.449]){
    block(c.b,front,u-.135,u+.135,.336,3.385,-.092,.113,tone(brown,.79));
    c.detail(b=>{for(let j=0;j<14;j++)
      block(b,front,u-.131,u+.131,.337+j*.211,.528+j*.211,.098,.212,j%2?wood:brown);});
  }
  for(const u of [2.397,5.959])light(c,front,u,1.107,1.642,1.519,2,4,dark);
  for(const u of [.921,4.176,7.775])basket(c,front,u,1.688,paint('#e03462'));
  dish(c,front,12.391,2.488,.371);
  beam(c.b,front.point(0,3.009,.434),front.point(12.629,3.009,.434),.122,.135,dark);
  for(let i=0;i<15;i++){
    const x=.153+i*.88;
    beam(c.b,front.point(x,3.289,.032),front.point(x,2.991,.416),.103,.113,brown);
  }
  c.detail(b=>{
    for(let i=0;i<52;i++){
      const x=.154+i*.241;
      beam(b,front.point(x,2.951,.432),front.point(x,2.922-.081*Math.abs(Math.sin(i)),.432),.009,.011,sand);
    }
    for(const x of [2.397,5.959]){
      for(const side of [-1,1]){
        const center=x+side*.581;
        plane(b,front,center-.14,center+.14,1.197,2.537,.082,paint('#b6b095'));
        for(let r=0;r<3;r++)plane(b,front,center-.103+r*.092,center-.078+r*.092,1.207,2.53,.086,paint('#918572'));
      }
    }
  });
  for(const u of [2.393,5.942])basket(c,front,u,.879,paint('#e5779e'));
  door(c,front,10.517,'#523324',1.267,false,true,.311);
  canopy(c,front,9.154,12.081,3.018,1.701,roof,false,.418);
  for(const u of [9.217,11.989]){
    block(c.b,front,u-.062,u+.062,-.269,2.607,1.51,1.637,red);
    c.collision.insert([strip(front,u-.062,u+.062,1.637,1.51)]);
  }
  const rear=parcel(c,f,3.521,12.564,-8.05,-11.114,2.54,brown,'plaster',.336,[0]);
  shed(c,rear[2],3.064,2.54,.759,roof,brown);
  light(c,rear[2],2.384,1.05,1.343,1.27,2,3,dark);
  block(c.b,f,12.694,12.882,.142,5.531,-6.721,-6.534,dark);
  block(c.b,f,12.649,12.932,5.497,5.578,-6.77,-6.49,tar);
  fence(c,f,-2.172,8.932,3.512,1.518,paint('#84523f'),'boards');
  fence(c,f,10.584,12.37,3.512,1.522,paint('#84523f'),'boards');
  path(c,f,8.971,10.538,7.644,1.674);
  path(c,f,6.81,12.55,7.644,3.771,'#b7a990');
  path(c,f,2.069,7.941,1.102,.104,'#78543e');
  for(const x of [3.151,4.538,6.183])basket(c,f,x,.455,paint('#c74b50'));
  boards(c,f,1.183,4.173,1.722,.538,.588,wood);
  const box=parcel(c,f,5.798,7.373,4.95,4.175,.456,wood);
  block(c.b,f,5.799,7.378,.427,.456,4.174,4.951,umber);
  for(const u of [6.208,6.927]){
    basket(c,box[0],u-5.798,.421,paint('#ed882c'));
    basket(c,box[0],u-5.798,.521,paint('#f47529'));
  }
  // Discarded tyres lie against the short stack of sawn timber.
  for(const [u,d,count] of [[.641,4.967,1],[1.262,4.912,2],[1.899,4.944,1]]){
    const h=grade(c,f,u,d);
    for(let i=0;i<count;i++){
      const p=(j,r,t)=>f.point(u+r*Math.cos(j*Math.PI/7),h+t+i*.188,d+r*Math.sin(j*Math.PI/7));
      for(let j=0;j<14;j++){
        c.b.quad(p(j,.311,-.037),p(j+1,.311,-.037),p(j+1,.311,.157),p(j,.311,.157),tar);
        c.b.quad(p(j,.32,.157),p(j+1,.32,.157),p(j+1,.184,.183),p(j,.184,.183),iron);
      }
    }
  }
  grass(c,f,-1.527,5.617,4.622,.581,.717);
  gardenBeds(c,f,5.291,12.346,4);
}
const tar=paint('#3f3c37');
function woodHouse(c,f,ring,y){
  // At no. 62 the old outline cuts across the new white garage. Both
  // street corners were triangulated from the two August panoramas.
  const boardsColor=paint('#533d33'),cedar=paint('#a25834'),roof=paint('#905745');
  const [front,west,back,east]=parcel(c,f,-4.224,4.965,-2.517,-12.401,6.063,boardsColor);
  pitch(c,front,9.884,6.063,3.122,roof,cedar,'shingle',.495);
  for(const face of [front,back,west,east]){
    siding(c,face,6.041,boardsColor,true,.199);
    for(const u of [.089,face.length-.089])block(c.b,face,u-.078,u+.078,.288,6.046,-.067,.071,umber);
  }
  for(const h of [1.155,4.006]){
    light(c,front,1.908,h,1.196,1.38,2,3,cream);
    light(c,front,6.673,h,1.978,1.38,3,1,cream);
    light(c,back,4.61,h,1.318,1.363,2,2,cream);
  }
  light(c,east,2.116,1.47,1.446,1.278,2,3,cream);
  for(const face of [front,east,west]){
    for(let j=0;j<27;j++){
      const h=.456+j*.201,fill=tone(boardsColor,.684+.621*Math.abs(Math.sin(j*37.51)));
      for(const x of [0,face.length-.183])block(c.b,face,x,x+.186,h,h+.172,.031,.104,fill);
      if(j%5===1)plane(c.b,face,.19,face.length-.193,h-.016,h+.137,.021,tone(fill,.976));
    }
  }
  dish(c,front,9.382,5.098,.331);
  beam(c.b,front.point(9.398,5.114,.336),front.point(9.184,3.078,.145),.021,.019,tar);
  beam(c.b,front.point(3.579,3.716,.083),front.point(3.579,.133,.083),.085,.091,tar);
  const end=wallFrame(point(f,4.952,-2.71),point(f,5.902,-2.71),y);
  canopy(c,end,-.01,.951,3.852,1.146,umber,false,.275);
  plane(c.b,end,.056,.932,.009,3.124,.024,dark);
  for(const h of [.135,.327,.517,.696,.831,1.018,1.231,1.423,1.598,1.751,1.991,2.141,2.371,2.572,2.739,2.871])
    plane(c.b,end,.052,.932,h,h+.167,.03,tone(umber,.811+.114*Math.sin(h*9)));
  for(const u of [.037,.921])block(c.b,end,u-.034,u+.036,-.185,3.891,.011,.074,dark);
  c.collision.insert([strip(end,0,.956,.066,-.037)]);
  plaque(c,front,8.658,2.077,.114,'Балашова 62',.944,.243);
  door(c,west,2.042,'#684231',1.031,true,false,.269);
  const garage=parcel(c,f,5.907,11.887,-.145,-3.517,2.848,'#e1dfcc');
  shed(c,garage[0],3.372,2.848,.128,grey);
  bay(c,garage[0],2.218,2.552,2.345,paint('#45413a'));
  block(c.b,garage[0],.08,5.917,2.534,2.706,.028,.192,paint('#68624b'));
  block(c.b,garage[0],.374,.694,1.445,1.964,.019,.18,cream);
  plane(c.b,garage[0],.481,.633,1.769,1.853,.184,dark);
  beam(c.b,garage[0].point(.528,1.476,.183),garage[0].point(.528,1.194,.11),.029,.026,iron);
  path(c,f,6.438,9.614,2.381,-.108);
  fence(c,f,-4.452,5.429,.124,1.613,paint('#813e2f'));
  boards(c,f,.122,1.142,4.626,.855,.958,paint('#999080'));
  const stackY=grade(c,f,.122,1.142);
  const tarp=(x,h,v)=>f.point(x,stackY+h,v);
  c.b.quad(tarp(-1.928,.867,.635),tarp(2.021,.867,.635),tarp(2.021,.878,1.584),tarp(-1.928,.878,1.584),cream);
  for(let i=0;i<8;i++){
    const x=-1.928+i*.492;
    c.b.quad(tarp(x,.878,1.584),tarp(x+.493,.878,1.584),tarp(x+.493,.517+.124*Math.sin(i+1),1.654),tarp(x,.517+.124*Math.sin(i),1.654),tone(cream,.947+.042*Math.cos(i)));
  }
  for(const x of [-1.427,.552,1.66])block(c.b,f,x-.059,x+.062,stackY+.877,stackY+.971,.633,1.709,wood);
  grass(c,f,-5.952,4.876,1.996,.627,.804);
  gardenBeds(c,f,2.082,13.184,4);
}

// Metrostroevskaya 117. The east view is screened by shrubs. The west
// view still shows one painted window beside a boarded opening.
function metro(c,f,ring,y){
  const old=paint('#79634e'),weather=paint('#9c8971'),top=paint('#8f6646');
  const [front,side,back]=parcel(c,f,1.207,7.034,0,-8.861,2.954,old,'plaster',.37);
  siding(c,front,2.946,old,false,.157);
  siding(c,side,2.941,old,false,.161);
  pitch(c,front,8.861,2.954,1.185,paint('#b4af9e'),top,'metal',.276,.137);
  for(const u of [.147,5.682,2.754])
    block(c.b,front,u-.044,u+.044,.267,2.98,.008,.104,umber);
  for(const h of [.465,2.832])
    block(c.b,front,0,5.811,h,h+.074,.014,.108,tone(old,.659));
  light(c,front,2.036,1.038,1.111,1.54,2,1,paint('#aeb8b1'),.046,true);
  for(const u of [1.502,2.565])block(c.b,front,u-.051,u+.053,.9,2.641,.126,.179,paint('#99a9a2'));
  beam(c.b,front.point(1.412,2.607,.152),front.point(2.039,2.758,.152),.072,.073,zinc);
  beam(c.b,front.point(2.039,2.758,.152),front.point(2.672,2.611,.152),.072,.073,zinc);
  block(c.b,front,3.626,4.772,.809,2.685,.021,.092,dark);
  for(let i=0;i<7;i++){
    const u=3.667+i*.154;
    plane(c.b,front,u,u+.139,.837,2.619,.103,tone(top,.789+.12*Math.cos(i*3.73)));
  }
  for(const h of [.972,1.705,2.581])block(c.b,front,3.662,4.723,h,h+.062,.107,.133,umber);
  c.detail(b=>{
    for(let i=0;i<15;i++){
      const h=.497+i*.127;
      for(const u of [2.829,4.843]){
        const w=u>4?.384:.363;
        beam(b,front.point(u,h,.052),front.point(u+w,h+.236,.052),.074,.078,weather);
        beam(b,front.point(u+w,h+.236,.052),front.point(u+2*w,h,.052),.069,.071,tone(weather,.792));
      }
    }
  });
  light(c,back,1.665,1.119,1.044,1.275,2,1,sand);
  const lean=parcel(c,f,.03,1.204,-.387,-8.815,2.143,'#81705b','plaster',.318,[1]);
  shed(c,lean[3],1.174,2.143,.777,grey);
  siding(c,lean[0],2.135,old,false,.137);
  // Buckled eaves, exposed rails and one sagging sheet on the east side.
  const porch=parcel(c,f,7.037,10.484,-.673,-5.116,1.88,'#60503f','plaster',.36,[0,3]);
  plane(c.b,porch[0],.029,3.41,.023,1.975,-.576,paint('#403530'));
  for(const x of [.141,.727,2.099,2.949,3.331])
    block(c.b,porch[0],x-.069,x+.069,-.136,1.957,-.158,-.027,tone(old,.641));
  for(const h of [.347,1.183,1.577,1.761])
    beam(c.b,porch[0].point(.064,h,.027),porch[0].point(3.448,h-.197,.022),.093,.096,tone(old,.686));
  for(let i=0;i<7;i++){
    const x=.124+.154*i;
    beam(c.b,porch[0].point(x,.24,.062),porch[0].point(x+.346,2.217,.061),.116,.068,tone(old,.734+.159*Math.cos(i)));
  }
  siding(c,porch[1],1.877,old,false,.139);
  block(c.b,porch[1],2.034,2.886,-.063,1.816,.009,.084,dark);
  plane(c.b,porch[1],2.091,2.819,.18,1.748,.094,paint('#574835'));
  const edge=(u,v)=>f.point(u,2.88-.236*(u-7.037)-.451*Math.sin((u-7.032)*.921)-.167*Math.sin(1.389*v),-v);
  for(let i=0;i<6;i++){
    const l=6.931+i*.642,r=l+.642;
    roofSheet(c,edge(l,.368),edge(l,5.423),edge(r,5.423),edge(r,.368),i%3?paint('#aca998'):grey);
    beam(c.b,edge(l,.395),edge(r,.395),.11,.104,dark);
  }
  for(let i=0;i<10;i++){
    const x=8.074+i*.243;
    const e=(x,k)=>{const p=edge(x,.379);p[1]+=.045-.347*k+.112*k*Math.cos((x-8.17)*2.88);p[0]+=f.nx*.39*k;p[2]+=f.nz*.39*k;return p;};
    c.b.quad(e(x,0),e(x+.243,0),e(x+.243,1),e(x,1),i%3?paint('#b1ad9b'):paint('#a59f8e'));
  }
  for(const u of [7.233,9.999])beam(c.b,f.point(u,1.771,-.723),edge(u,.753),.106,.095,old);
  block(c.b,f,3.189,3.271,3.116,5.456,-3.697,-3.612,tar);
  for(const [a,b] of [[-5.365,-2.777],[-.34,12.726]])
    fence(c,f,a,b,6.358,1.452,paint('#786e62'),'picket');
  const sideFence=wallFrame(point(f,12.843,6.328),point(f,12.366,-6.527),y);
  fence(c,sideFence,0,sideFence.length,0,1.462,paint('#786e62'),'picket');
  const box=parcel(c,f,-2.681,-.428,6.861,5.425,1.908,'#886145','plaster',.102);
  pitch(c,box[0],1.436,1.908,.511,paint('#79503d'),wood,'metal',.133);
  bay(c,box[0],1.109,1.986,1.669,paint('#87634c'));
  grass(c,f,-4.959,12.913,7.047,.981,.467);
  grass(c,f,-1.263,11.059,3.071,3.553,1.085);
  gardenBeds(c,f,-4.91,7.191,4);
}
function kirova(c,f,ring,y){
  const wallColor=paint('#a4cfcf'),gableColor=paint('#9dbf7f');
  const [front,east,back,west]=parcel(c,f,0,12.324,0,-10.462,3.244,wallColor);
  pitch(c,east,12.324,3.244,3.216,paint('#865058'),gableColor,'metal',.316);
  for(const end of [east,west]){
    light(c,end,5.21,4.317,.491,1.141,1,2,dark);
    block(c.b,end,-.072,end.length+.07,3.055,3.282,-.023,.132,umber);
    for(let j=0;j<7;j++){
      const x=5.21+(j-3)*.522;
      block(c.b,end,x-.033,x+.035,3.091,3.194,.136,.161,dark);
    }
    for(const u of [.23,end.length-.23]){
      for(let i=0;i<8;i++){
        const w=.134+(i%2)*.107;
        block(c.b,end,u-w,u+w,.304+i*.351,.651+i*.351,.012,.083,cream);
      }
    }
    for(const u of [2.946,5.223,7.471])light(c,end,u,1.194,1.013,1.368,2,4,cream);
  }
  for(const face of [front,back]){
    for(const u of [2.253,5.769,9.127])light(c,face,u,1.218,1.241,1.324,2,2,cream);
    for(const u of [.225,face.length-.225])for(let j=0;j<8;j++){
      const width=j%2?.673:.447;
      const a=u===.225?0:face.length-width;
      surface(c.plaster,face,a,a+width,.297+j*.352,.643+j*.352,.036,cream);
    }
  }
  // The reddish side roof and timber porch lie behind the maroon sheeting.
  const garage=parcel(c,f,12.327,17.963,-.197,-10.441,2.664,paint('#8e663e'),'plaster',.209,[3]);
  pitch(c,garage[0],10.244,2.664,.812,red,wood,'metal',.209);
  siding(c,garage[0],2.651,wood,false,.151);
  door(c,garage[0],1.342,'#866342',1.138,false,false,.174);
  light(c,garage[0],3.651,1.643,1.772,.473,3,3,wood);
  path(c,f,12.608,15.062,5.798,-.183);
  fence(c,f,-1.972,12.537,2.816,1.113,paint('#6b3435'));
  fence(c,f,15.197,19.414,2.816,1.207,paint('#713535'));
  grass(c,f,-1.946,12.414,3.948,1.788,.834);
  grass(c,f,-1.364,12.36,1.19,1.267,.712);
  gardenBeds(c,f,-7.465,6.643,5);
}
function koscheeva(c,f,ring,y){
  const pine=paint('#897669'),rake=paint('#4e4136'),trim=paint('#afa980');
  const [front,side,,west]=parcel(c,f,.001,8.115,0,-10.879,3.339,pine);
  pitch(c,front,10.879,3.339,2.493,paint('#838178'),paint('#65503c'),'metal',.422);
  for(const h of [3.057,3.194,3.268,3.401])
    block(c.b,front,-.126,8.239,h,h+.057,.085,.221,tone(rake,.52+.1*Math.sin(7*h)));
  for(const u of [.147,7.964]){
    block(c.b,front,u-.09,u+.093,.176,3.239,.022,.14,grey);
    for(let j=0;j<15;j++){
      const h=.226+.19*j;
      plane(c.b,front,u-.091,u+.092,h,h+.015,.152,rake);
    }
  }
  for(const end of [side,west])siding(c,end,3.306,pine,true,.226);
  for(const u of [.217,7.896])block(c.b,front,u-.139,u+.139,.277,3.364,-.054,.121,rake);
  block(c.b,front,-.143,8.216,3.153,3.307,.01,.147,rake);
  for(const u of [2.259,3.949,5.695]){
    light(c,front,u,.982,1.198,1.602,2,3,trim,.057,true);
    block(c.b,front,u-.705,u+.705,2.568,2.668,.144,.22,trim);
    beam(c.b,front.point(u-.606,2.652,.166),front.point(u,2.784,.166),.061,.081,trim);
    beam(c.b,front.point(u,2.784,.166),front.point(u+.596,2.652,.166),.061,.081,trim);
  }
  plaque(c,front,2.301,2.944,.129,'Кощеева 27А',1.077,.199);
  const olive=paint('#888a5e');
  c.detail(b=>{
    for(const x of [2.259,3.949,5.695]){
      for(const side of [-1,1]){
        const u=x+.645*side;
        block(b,front,u-.055,u+.055,.891,2.729,.075,.161,olive);
        for(const y of [.969,1.077,2.183,2.517,2.664])
          plane(b,front,u-.046,u+.046,y,y+.076,.169,trim);
      }
      for(let j=-3;j<=3;j++){
        const u=x+j*.169,h=2.673+.092*(1-Math.abs(j/4));
        b.face(front.point(u-.064,h,.194),front.point(u+.064,h,.194),front.point(u,h-.079,.203),olive);
      }
    }
  });
  c.detail(b=>{
    for(let i=0;i<31;i++){
      const h=.452+.084*i,col=i%3?pine:tone(pine,.705);
      for(const [l,r] of [[.36,1.488],[6.376,7.741]]){
        const s=l<1?1:-1;
        beam(b,front.point(l,h,.029),front.point((l+r)/2,h+.251*s,.029),.062,.071,col);
        beam(b,front.point((l+r)/2,h+.251*s,.029),front.point(r,h,.029),.062,.071,col);
      }
    }
    beam(b,front.point(4.057,5.722,-.052),front.point(4.057,6.729,-.052),.04,.041,metal);
    for(const h of [6.301,6.537])beam(b,front.point(3.759,h,-.052),front.point(4.362,h,-.052),.024,.024,metal);
  });
  const rear=parcel(c,f,-.01,11.469,-10.891,-18.304,2.782,paint('#745a43'));
  pitch(c,rear[1],11.479,2.782,1.772,paint('#784c40'),wood);
  light(c,rear[1],4.537,1.123,1.352,1.014,2,1,sand);
  const entry=parcel(c,f,-1.844,-.012,-.995,-7.131,2.438,'#766452','plaster',.202,[1]);
  shed(c,entry[3],1.832,2.438,.651,grey);
  door(c,entry[0],.93,'#5c4a3e',.899,false,false,.091);
  path(c,f,-1.489,-.231,6.414,-.977);
  const wicket=wallFrame(point(f,-1.551,3.416),point(f,-1.841,2.027),y);
  fence(c,wicket,0,wicket.length,0,1.196,paint('#6c6456'),'mesh');
  beam(c.b,wicket.point(.021,.203,.04),wicket.point(wicket.length-.023,1.169,.04),.043,.046,umber);
  fence(c,f,-7.822,-1.534,3.503,1.318,paint('#6c6456'),'mesh');
  fence(c,f,-.066,13.684,3.503,1.32,paint('#6e6557'),'mesh');
  grass(c,f,.17,13.459,1.827,2.796,1.293);
  grass(c,f,.216,13.872,5.098,2.557,1.153);
  grass(c,f,12.321,22.588,-4.267,12.231,1.203);
}
function lunacharsky(c,f,ring,y){
  const brick=paint('#a19c85'),shedTimber=paint('#765744');
  // Pale blockwork faces the junction. The old ridge remains visible behind it.
  const [front,east,,west]=parcel(c,f,.011,11.653,0,-5.648,3.773,brick,'brick',.247);
  shed(c,front,5.648,3.773,.145,paint('#4e5a43'),brick);
  surface(c.plaster,front,6.153,11.653,2.242,3.749,.025,shedTimber);
  for(const h of [2.461,2.764,3.031,3.341,3.582])
    plane(c.b,front,6.151,11.641,h,h+.045,.049,dark);
  bay(c,front,8.724,3.931,2.543,paint('#585d5d'));
  door(c,front,3.246,'#435245',1.519,false,false,.219);
  plaque(c,front,1.471,1.925,.077,'31',.391,.309);
  const body=parcel(c,f,-.027,11.651,-5.661,-16.817,3.156,'#705140','plaster',.331,[0]);
  pitch(c,body[1],11.678,3.156,2.945,paint('#57524d'),wood,'metal',.296);
  block(c.b,f,9.61,9.713,3.533,4.802,-1.661,-1.544,tar);
  block(c.b,f,9.552,9.784,4.803,4.852,-1.713,-1.491,grey);
  for(const x of [4.516,4.804,5.017,5.381,5.616,5.944]){
    const width=.131+.046*Math.sin(7*x);
    const h=2.823+.461*Math.sin(25*x);
    beam(c.b,front.point(x,.058,.319),front.point(x+.108,h,.093),width,.096,tone(shedTimber,.716+.394*Math.sin(x*4.41)));
  }
  for(const side of [body[1],body[3]]){
    siding(c,side,3.122,wood);
    for(const u of [3.415,6.376])light(c,side,u,1.07,1.372,1.314,3,2,sand,.016,true);
  }
  const wing=parcel(c,f,11.663,14.788,-10.711,-16.816,2.595,wood,'plaster',.257,[3]);
  shed(c,wing[1],3.125,2.595,.423,grey);
  light(c,wing[0],1.493,1.175,1.461,1.087,2,3,sand);
  block(c.b,f,10.937,11.052,3.126,5.11,-8.886,-8.778,tar);
  const set=wallFrame(point(f,0,0),point(f,1,0),datum(c,strip(f,3.462,9.874,10.119,7.714)));
  const tin=parcel(c,set,3.462,9.874,10.119,7.714,1.931,'#88533e','plaster',.067);
  pitch(c,tin[1],6.412,1.931,.534,paint('#815136'),red,'metal',.089);
  for(let i=0;i<=6;i++){
    const x=3.462+i*1.068;
    block(c.b,set,x-.026,x+.031,grade(c,set,x,10.125)-.14,1.943,10.116,10.177,sand);
    beam(c.b,set.point(x,1.917,10.197),set.point(x,2.48,8.917),.061,.067,sand);
  }
  bay(c,tin[3],1.177,2.095,1.712,red);
  c.detail(b=>{
    for(let i=0;i<23;i++){
      const u=3.665+.258*i,h=.531+.442*Math.cos(i*3.726);
      const col=i%3?paint('#804b34'):paint('#9a593d');
      const r=.039+.029*Math.cos(i*4.178);
      b.face(set.point(u-r,h,10.13),set.point(u+r,h,10.13),set.point(u,h+.517,10.133),col);
    }
  });
  fence(c,f,-.34,2.481,7.062,1.933,paint('#743e2e'));
  fence(c,f,2.512,25.881,7.062,1.946,paint('#7c4531'));
  const gate=wallFrame(point(f,-.403,7.031),point(f,-.403,.044),y);
  fence(c,gate,0,gate.length,0,1.963,paint('#784130'));
  const road=strip(f,-8.763,-.618,11.985,-.411);
  pad(c,road,'#877a62',.072);
  const P=groundedVehicleFrame(point(f,-4.019,2.812),45,1,(x,z)=>c.at(x,z)+.072,
    [[-1.24,.83,.294,.19],[1.20,.83,.294,.19]]);
  const opts={paint:'#353839'};
  drawVehicle(c.b,'vaz2109',P,opts);
  c.detail(b=>drawVehicle(b,'vaz2109',P,opts,true));
  c.collision.insert([[[-2.03,-.853],[2.03,-.853],[2.03,.853],[-2.03,.853]].map(v=>xz(P(...v,0)))]);
  grass(c,f,2.736,18.481,10.933,1.36,1.384);
  grass(c,f,-7.559,-1.091,-5.78,7.13,.879);
}

// Replace only segments crossed by a surveyed front garden, side gate
// or driveway. Keep the original outlines on the neighbouring lots.
const cuts=[
 [2144.3,1430.7,2187.1,1442.8,0,.797],
 [2187.1,1442.8,2188.3,1440.1,0,0],
 [2188.3,1440.1,2217.8,1447.5,.899,1],
 [1908.7,1354,1894.4,1350.1,0,0],
 [1725.5,1308.4,1677.2,1297.2,.047,1],
 [1783.5,1323.6,1735.2,1311.2,0,.91],
 [2797.2,1363.6,2845,1381.9,0,.63],
 [2845,1381.9,2835.2,1405.9,.491,1],
 [1189.2,839.6,1289.5,861.4,0,.983],
 [1307.6,865.4,1426.3,891.2,.011,1],
 [1732.4,1209.3,1805,1227.5,0,.413,.703,1],
 [1300.7,1759.6,1243,1705,0,.744],
 [1243,1705,1291.7,1660.4,.529,1]
];
const planting={
 '416506390':{
   zone:[-6.32,14.216,-9.811,4.189],
   trees:[[-7.656,1.31,4.57],[-10.371,4.697,3.027],[-8.154,4.986,2.237],
    [16.566,.812,2.456],[18.625,-2.883,3.938],[21.037,-5.56,5.911],[19.14,-9.49,4.155],
    [14.248,-13.21,3.98],[10.827,-16.36,4.034]]
 },
 '419827392':{
   zone:[-1.18,12.64,-11.643,5.136],
   trees:[[-1.229,4.332,1.427],[-3.047,-2.724,4.136],[4.527,4.625,1.206],[5.092,4.348,1.186],
     [-1.128,-4.972,4.24],[-.238,-9.984,4.882],[1.769,-12.721,4.686]]
 },
 '419829537':{
   zone:[-4.882,11.94,-12.57,2.143],
   trees:[[-5.556,-5.968,1.838],[-7.138,-7.375,1.356],[-6.222,-11.626,1.179],
     [3.18,1.017,.782],[4.834,1.619,.96]]
 },
 '414753775':{
   zone:[-3.01,12.858,-9.694,7.757],
   trees:[[3.414,2.22,2.576],[4.788,2.503,1.57],[8.28,2.246,1.55],[11.214,2.473,5.682],
    [10.938,5.194,2.433],[-5.859,6.822,5.263],[11.264,-7.937,6.89],[10.769,-12.34,7.186]]
 },
 '418307785':{
   zone:[-1.631,18.74,-10.987,4.221],
   trees:[[1.094,1.664,6.381,1],[2.633,1.213,4.81],[3.715,1.637,4.676],
     [5.996,1.233,5.612],[8.541,1.713,5.136],[10.781,1.173,3.897],
     [1.616,3.514,1.214],[5.468,3.471,1.106],[9.933,3.575,1.136],[16.371,1.32,3.43],
     [-2.321,-5.832,7.211],[11.134,-14.378,4.69]]
 },
 '419829541':{
   zone:[-2.231,11.889,-18.696,5.913],
   trees:[[4.657,1.625,4.557],[5.436,2.442,2.046],[7.66,1.353,2.162],
    [9.625,-2.225,3.431],[12.721,1.437,4.329],[15.25,-7.244,5.271],
    [18.156,-9.715,3.751],[18.257,-1.608,5.154],[23.33,-3.713,6.472],[27.645,-6.711,4.377],
    [-2.156,2.497,1.732],[-3.54,-2.38,2.867]]
 },
 '421615613':{
   zone:[-8.184,15.295,-17.064,11.249],
   trees:[[-2.297,-3.475,4.743],[-3.443,-6.219,5.337],[-2.756,-10.34,13.71,2],
    [-4.372,-9.582,6.929],[-3.952,-13.305,5.58],[-6.19,-10.55,4.521],[-4.871,-18.321,6.246],
    [-7.212,-7.773,3.159],[-6.485,-5.451,2.148],[-5.972,-3.572,1.918],[-3.616,-1.81,1.497],
    [-6.988,-14.827,6.198,2],[-4.782,-12.593,9.637,2],
    [-6.955,-1.693,2.517],[14.046,-3.567,4.388],[13.38,-7.568,3.715],[17.012,2.254,4.067],
    [20.108,-1.317,5.383],[10.458,8.712,2.308],[4.262,11.166,1.564],[6.98,10.558,1.121],[8.003,10.843,1.531]]
 }
};
export function cityOrchardPrepare(data){
  const fences=[];
  for(const row of data.fences){
    const pts=row[3],replace=[];
    for(let i=0;i<pts.length-2;i+=2){
      const cut=cuts.find(([x,z,u,v])=>x===pts[i]&&z===pts[i+1]&&u===pts[i+2]&&v===pts[i+3]);
      if(cut)replace.push([i,cut]);
    }
    if(!replace.length){fences.push(row);continue;}
    const retain=a=>{if(a.length>=4)fences.push([...row.slice(0,3),a]);};
    let start=0;
    for(const [i,cut] of replace){
      retain(pts.slice(start,i+2));
      const [x,z,u,v,...p]=cut;
      for(let j=0;j<p.length;j+=2)if(p[j+1]>p[j])retain([p[j],p[j+1]].flatMap(t=>[x+(u-x)*t,z+(v-z)*t]));
      start=i+2;
    }
    retain(pts.slice(start));
  }
  data.fences=fences;
  const yards=[];
  for(const row of data.buildings){
    const key=String(row[3]);if(!cityOrchardIds.has(key))continue;
    const p=row[2][0],i=homes[key][0]*2,j=(i+2)%p.length;
    const f=wallFrame([p[i],p[i+1]],[p[j],p[j+1]],0);
    yards.push({...planting[key],f,x:p[i],z:p[i+1]});
  }
  data.trees=data.trees.filter(([x,z])=>{
    if(x<1190||x>2890||z<820||z>1750)return true;
    for(const {x:a,z:b,f,zone:[l,r,lo,hi]} of yards){
      const u=(a-x)*f.nz+(z-b)*f.nx,d=(x-a)*f.nx+(z-b)*f.nz;
      if(u>l&&u<r&&d>lo&&d<hi)return false;
    }
    return true;
  });
  for(const {f,trees} of yards)
    for(const [i,[u,d,h,t]] of trees.entries())data.trees.push([...point(f,u,d),h,t??(h<3?6:h<5?5:0),i%6]);
}
