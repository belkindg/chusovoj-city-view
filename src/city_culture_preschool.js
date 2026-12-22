// Первомайская, 11А. Второй корпус «Незабудки» на Свободы стоит отдельно.
// Воротца и крыльца показаны на фотографиях краевой карты доступности.
// Для закрытой берёзами части участка использованы контуры и кровли со спутника.
import { block, plane, renderSign } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { newtownPane } from './newtown_faces.js';
import { local, patch } from './newtown_southyards_ground.js';
import { groupYards, reeds } from './city_culture_group.js';
import { drain, frames, gable, light, metal, paint, shaft, surface, trim, tone } from './newtown_forms.js';
import { barrier, bed, bench, door, dormer, flight, frame, ground, paving } from './city_culture_forms.js';

const blue=paint('#346ea8'),post=paint('#2184ad'),wood=paint('#ac7345');
const fleck='#c1b2a2',iron=paint('#454948'),white=paint('#f0efe8'),panel=paint('#e4e3dc');
const Y=6.47,eave=7.064,rise=2.263,gate=-22.81;
const colors=['#5c9ca7','#d994a4','#eabf46','#529674','#e6e2ce'];
const walks=[[-30.35,0,-3.48,-1.18],[-5.771,-3.692,-22.252,4.391],[-5.65,56.529,2.118,4.205],[52.414,54.647,-22.417,2.312],[-32.94,54.746,-22.385,-19.585],[24.723,26.673,4.2,19.665],[47.106,49.066,4.2,19.697],[47.136,81.235,15.148,17.291],[-17.451,-15.424,-1.277,10.43],[47.35,48.98,19.68,28.82],[48.91,50.21,27.28,28.82]];
const shelters=[[-18.705,14.584,6.137,3.131],[62.092,20.034,6.716,3.769],[51.709,35.827,6.525,3.481]];
const yards=[[-16.371,-4.55,6.198,13.594],[22.083,32.67,7.423,15.828],[49.315,60.561,23.487,32.717]];
export function keepYardTree(u,d){
  if(u<-34||u>82||d<-28||d>44)return true;
  if(u>-3.343&&u<53.15&&d>-18.52&&d<4.87)return false;
  for(const [a,b,l,r]of walks)if(u>a-.98&&u<b+.98&&d>l-1&&d<r+1)return false;
  for(const [a,b,w,t]of shelters)if(Math.abs(u-a)<w*.5+.86&&Math.abs(d-b)<t*.5+.83)return false;
  for(const [a,b,l,r]of yards)if(u>a&&u<b&&d>l&&d<r)return false;
  return true;
}

export function preschool(c,ring){
  const fs=frames(ring,Y),[west,wingA,,front,,wingB,east,f]=fs,b=c.b;
  for(const s of fs){
    surface(c.stone,s,0,s.length,-.886,.408,0,'#999288');
    surface(c.stone,s,0,s.length,.408,eave,0,fleck,2.86,2.75);
    block(b,s,-.039,s.length+.048,eave-.197,eave+.043,-.031,.177,trim);
    c.detail(n=>{
      for(const h of [.389,3.312,3.532,6.452])plane(n,s,0,s.length,h,h+.032,.023,paint('#8f887d'));
      for(let u=2.813;u<s.length;u+=3.111)plane(n,s,u,u+.027,.386,6.978,.024,paint('#938f85'));
    });
  }
  roof(c,ring,fs);
  // Large transom windows to the children's groups and high service
  // windows on the opposite side. Keep the white concrete jamb strips.
  const groups=[[2.127,4.831],[7.537,10.241],[12.947],[18.169,20.875],[23.584,26.288],[28.992,31.696],[34.402,37.106],[39.811,42.515],[45.215]];
  for(const level of [0,1]){
    for(const seq of groups)groupset(c,f,seq,level);
    if(level)for(const x of [15.617,47.94])groupset(c,f,[x],level);
    for(const s of [wingA,wingB]){
      const line=[1.744,4.389,7.037,9.688,12.327,14.975];
      for(const [j,u] of line.entries()){
        const height=level===1&&((s===wingB&&j>1)||j===0)?.988:1.868;
        light(c,s,u,2.832-height+level*3.157,1.993,height,2,j+level,white,0,height>1.1);
        if(j!==line.length-1)surface(c.plaster,s,u+1.06,u+1.598,2.783-height+level*3.157,2.863+level*3.157,.019,panel);
      }
    }
    for(const u of [3.179,5.884])groupset(c,west,[u],level);
    for(const seq of [[2.128,4.773],[6.752,9.159]])groupset(c,east,seq,level,1.915);
    if(level)groupset(c,east,[11.737],level,1.915);
    for(const u of [1.849,4.595,10.601,13.347])groupset(c,front,[u],level);
  }
  light(c,front,7.642,4.096,1.631,2.271,2,4,white,0,true);
  for(const [s,u] of [[f,1.067],[f,17.017],[f,32.982],[f,49.437],[wingA,.372],[wingB,16.692],[front,.519],[front,14.729]])drain(c,s,u,.065,eave);
  porch(c,east,11.73,true);
  porch(c,f,47.963);
  porch(c,f,15.629);
  porch(c,front,7.653);
  grille(c,east,9.159);
  bed(c,east,1.344,10.127,.398,1.152,1,false);
  bed(c,f,.94,13.739,.566,1.587,2,false);
  bed(c,f,18.194,25.298,.517,1.573,2,false);
  bed(c,f,38.061,46.29,.503,1.568,2,false);
  yard(c,f);
  reeds(c,east,7.845,9.839,.933);
  reeds(c,f,13.131,13.735,.948);
  reeds(c,f,39.418,40.607,.951);
}

function groupset(c,f,seq,level,w=2.089){
  const bottom=1.032+3.185*level;
  const top=bottom+1.845;
  for(const u of seq){
    const l=u-w/2,r=u+w/2,k=Math.round(u*17)+9*level;
    // Светлые откосы, две створки под одной фрамугой. На окне у крыльца
    // решётка крепится к откосам перед рамой.
    plane(c.b,f,l-.065,r+.065,bottom-.066,top+.071,.037,paint('#777669'));
    plane(c.b,f,l,r,bottom,top,.067,white);
    for(const i of [0,1]){
      newtownPane(c.panes,f,i?u+.028:l+.08,i?r-.08:u-.028,bottom+.083,top-.073,.078,
        k+i,(!level&&k%3===0)?'hall':'room');
    }
    const v=top-.445;
    plane(c.b,f,l,r,v-.037,v+.037,.093,white);
    c.detail(b=>{
      block(b,f,l-.094,r+.094,bottom-.078,bottom+.018,.02,.203,white);
      block(b,f,u-.034,u+.034,bottom+.055,v,.085,.119,white);
      block(b,f,l+.02,r-.02,v-.034,v+.037,.086,.114,white);
      for(const x of [l+.033,r-.033])block(b,f,x-.034,x+.034,bottom+.012,top,.084,.111,white);
      plane(b,f,l-.043,r+.043,top+.022,top+.052,.054,panel);
      // Ручка открывающейся створки.
      block(b,f,u+.035,u+.064,bottom+.755,bottom+.847,.082,.126,white);
    });
  }
  if(seq.length===2)surface(c.plaster,f,seq[0]+w/2+.037,seq[1]-w/2-.037,bottom-.112,bottom+1.922,.019,panel);
}
function grille(c,f,u){
  // Белая решётка с ромбами и завитками и отлив над ней.
  const p=(x,y,d=.198)=>f.point(u+x,y,d);
  const b=c.b,off=paint('#798788');
  b.quad(p(-1.047,3.023,.036),p(1.047,3.023,.036),p(1.047,2.964,.334),p(-1.047,2.964,.334),off);
  beam(b,p(-1.052,2.959,.331),p(1.052,2.959,.331),.027,.047,trim);
  c.detail(n=>{
    const line=(a,b,w=.017)=>beam(n,a,b,w,w,white);
    for(const x of [-.925,-.499,0,.499,.925])
      line(p(x,1.041),p(x,2.869),.023);
    for(const y of [1.054,1.961,2.864])line(p(-.939,y),p(.939,y),.023);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        line(p(s*.499,1.961+t*.87),p(s*.917,1.961));
        line(p(s*.499,1.961+t*.87),p(s*.027,1.961));
      }
      for(const mid of [1.515,2.402])for(const t of [-1,1]){
        let a=p(s*.24,mid);
        for(let j=1;j<=9;j++){
          const r=.166-.008*j,angle=j*.51;
          const z=p(s*(.24+r*(1-Math.cos(angle))),mid+t*(r*Math.sin(angle)+j*.012));
          line(a,z,.014);a=z;
        }
        if(t===1)line(p(s*.287,mid),p(0,mid),.014);
      }
    }
  });
}

function nameboard(c,f,u,y,d){
  // Табличка с синими незабудками на деревянном фронтоне. Один общий
  // материал для двух строк вывески, окантовки и цветков.
  const finish='#8cc8bf',ink='#192e49',q=y+.127;
  block(c.b,f,u-.491,u+.491,q-.26,q+.26,d-.104,d-.041,paint('#486c65'));
  const sign=renderSign(c.signs,f,u,q,d-.029,'Незабудка',.964,.506,finish,ink,'street');
  const map=sign.material.map,canvas=map.image;
  canvas.width=684;canvas.height=360;
  const g=canvas.getContext('2d');
  g.fillStyle=finish;g.fillRect(0,0,684,360);
  for(const [x,v,r] of [[98,117,23],[65,175,22],[82,236,33],[135,286,22],[582,63,18],[613,101,18]]){
    for(let j=0;j<5;j++){
      const a=2*Math.PI*j/5;
      g.fillStyle=j%2?'#3059a3':'#566ab1';
      g.beginPath();g.arc(x+r*.72*Math.cos(a),v+r*.72*Math.sin(a),r*.54,0,Math.PI*2);g.fill();
    }
    g.fillStyle='#f0d171';g.beginPath();g.arc(x,v,r*.314,0,Math.PI*2);g.fill();
  }
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  for(const [text,x,v,size,w] of [['Муниципальное бюджетное дошкольное',300,28,22,489],
      ['образовательное учреждение',300,55,22,473],['Детский сад № 34',395,143,48,465],
      ['«Незабудка»',399,211,66,487],['п. Лямино',421,287,24,177],['ул. Первомайская, 11А',421,317,24,400]]){
    g.font=(size>28?'bold ':'')+size+'px Segoe UI, sans-serif';
    g.fillText(text,x,v,w);
  }
  for(const x of [14,670])for(const v of [15,345]){
    g.beginPath();g.arc(x,v,4,0,Math.PI*2);g.fill();
  }
  map.needsUpdate=true;
}

function porchDetails(c,f,u,y,h,d,primary){
  const p=(x,v,q)=>f.point(u+x,v,q);
  c.detail(b=>{
    const board=paint('#dccda9'),ala=paint('#886742');
    // Звонок, уголки, таблички на двери и налобная планка козырька.
    for(const [x,v,w,t] of (primary?[[.17,1.572,.334,.201],[.17,1.351,.334,.196],[-.133,1.413,.197,.095]]:[[.078,1.315,.384,.177]])){
      plane(b,f,u+x-w/2,u+x+w/2,y+v-t/2,y+v+t/2,.095,board);
      for(let j=0;j<(t>.12?4:2);j++){
        const k=y+v+t*.312-j*.031;
        plane(b,f,u+x-w*.36,u+x+w*.36,k,k+.007,.101,ala);
      }
    }
    for(let i=0;i<3;i++)block(b,f,u+.515,u+.556,y+.297+i*.758,y+.411+i*.758,.069,.127,iron);
    beam(b,p(-1.225,h-.024,d-.126),p(1.225,h-.024,d-.126),.087,.145,wood);
    for(const s of [-1,1]){
      block(b,f,u+s*1.031-.098,u+s*1.031+.098,h-.065,h+.013,1.219,1.385,post);
      for(let j=0;j<=6;j++){
        const x=s*j*.194,v=h+.782-j*.115;
        beam(b,p(x,v,0),p(x,v,d),.025,.029,tone(blue,1.253));
      }
      beam(b,p(s*1.302,h,.015),p(s*1.302,h,d+.026),.051,.044,trim);
    }
    if(!primary)return;
    block(b,f,u-.71,u-.614,y+1.802,y+2.001,.015,.127,white);
    block(b,f,u-.696,u-.627,y+1.889,y+1.984,.127,.136,iron);
    block(b,f,u-.681,u-.648,y+1.823,y+1.866,.133,.156,post);
    const [x,,z]=p(-.726,h,d+.044),v=f.point(0,h)[1];
    beam(b,p(-.726,h+.242,d-.074),p(-.726,h+.242,d+.044),.047,.056,metal);
    shell(b,x,z,v+.106,v+.247,.066,.037,metal,12);
    shell(b,x,z,v+.088,v+.134,.117,.05,metal,12);
    shell(b,x,z,v-.016,v+.089,.066,.081,paint('#eee6c7'),12);
    disc(b,x,z,v-.017,.067,trim,12);
    for(let j=1;j<8;j++){
      const x=1.025+j*.124;
      beam(b,p(x,y-.31,1.284),p(x,y+.803,1.284),.026,.026,post);
    }
  });
}

function roof(c,ring,fs){
  const [west,wingA,,front,,wingB,east,f]=fs;
  gable(c,[ring[1],ring[6],ring[7],ring[0]],Y,eave,rise,blue,wood,0,0,.399);
  const p=front.point,b=c.b,mid=front.length/2;
  const peak=eave+rise+.044;
  // A transverse roof with two valleys meeting the long ridge.
  b.face(p(0,eave),p(front.length,eave),p(mid,peak),wood);
  for(const [u,edge] of [[0,-.343],[front.length,front.length+.343]]){
    const a=p(edge,eave-.049,.454),q=p(mid,peak,.454),v=p(mid,peak,-10.254);
    b.quad(a,p(edge,eave-.049,-3.213),v,q,blue);
    beam(b,a,q,.096,.125,trim);
    beam(b,p(u,eave,-3.303),v,.111,.075,tone(blue,.7));
  }
  beam(b,p(mid,peak,.473),p(mid,peak,-10.312),.138,.142,tone(blue,1.17));
  for(const s of [west,east,front]){
    c.detail(n=>{
      const k=tone(wood,.79);
      for(let u=.18;u<s.length;u+=.194){
        const h=rise*(1-Math.abs(2*u/s.length-1));
        if(h>.134)plane(n,s,u,u+.033,eave+.063,eave+h-.027,.026,k);
      }
    });
  }
  for(const a of [5.601,24.746,42.204])dormer(c,f,a,eave,rise/6.941,1.697,1.357,.747,blue);
  for(const s of [wingA,wingB])dormer(c,s,8.691,eave,rise/6.941,1.764,1.342,.744,blue);
  for(const [s,u,d] of [[wingA,4.503,4.293],[wingA,13.55,5.092],[wingA,14.685,5.04],[wingB,4.31,4.494],[wingB,5.702,4.634],[wingB,12.29,5.522],[f,4.781,4.439],[f,41.267,4.724]]){
    shaft(c,s,u,eave+.772,.713,1.762,-d,'#bcbdb6');
  }
}

function porch(c,f,u,primary=false){
  const b=c.b,p=f.point,y=ground(c,f,u,1.492)+.366;
  const postHeight=y+2.471,w=1.194,d=1.468;
  door(c,f,u,y,1.102,2.157,primary?'#763c40':'#553438');
  flight(c,f,u-w-.062,u+w+.062,1.432,y,2,.334,'#b4afa5');
  paving(c,f,u-w-.095,u+w+.093,1.734,2.436,'#aaa498',.059);
  for(const s of [-1,1]){
    const a=u+s*1.031;
    block(b,f,a-.136,a+.136,y-.363,y+.037,0,1.714,paint('#aaa598'));
    const [px,py,pz]=p(a,y,1.301);
    shell(b,px,pz,py,py+2.53,.05,.05,post,10);
    barrier(c,f,a-.093,a+.093,1.234,1.368);
    b.quad(p(u+s*1.294,postHeight,d),p(u+s*1.294,postHeight),p(u,postHeight+.765),p(u,postHeight+.765,d),blue);
    beam(b,p(u+s*1.294,postHeight,d),p(u,postHeight+.765,d),.091,.112,wood);
  }
  b.face(p(u-1.247,postHeight,d-.088),p(u+1.247,postHeight,d-.088),p(u,postHeight+.739,d-.088),wood);
  b.quad(p(u-1.24,postHeight),p(u+1.24,postHeight),p(u+1.24,postHeight,d-.072),p(u-1.24,postHeight,d-.072),wood);
  if(primary){
    nameboard(c,f,u,postHeight,d);
    for(const u1 of [u+1.034,u+2.014]){
      beam(b,p(u1,y-.376,1.284),p(u1,y+.808,1.284),.061,.06,post);
    }
    for(const h of [y+.142,y+.81])beam(b,p(u+1.047,h,1.284),p(u+2.014,h,1.284),.052,.049,post);
    barrier(c,f,u+1.029,u+2.034,1.251,1.315);
  }
  porchDetails(c,f,u,y,postHeight,d,primary);
  c.detail(n=>{
    for(const a of [-.76,.76])beam(n,p(u+a,y+1.976,.064),p(u+a,y+2.482,.577),.046,.056,wood);
    if(!primary)block(n,f,u-.115,u+.115,y+2.245,y+2.378,.311,.447,white);
    for(let j=-7;j<=7;j++){
      const x=j*.145;
      plane(n,f,u+x,u+x+.021,postHeight,postHeight+.68-.538*Math.abs(x),d-.065,tone(wood,.795));
    }
  });
}

function yard(c,f){
  const paths={...c,paving:c.asphalt};
  for(const [i,[a,b,l,r]] of walks.entries())paving(paths,f,a,b,l,r,'#b0aca4',.055+.003*(i%3),1.936);
  for(const [a,b,l,r]of yards){
    const [x,,z]=f.point((a+b)/2,0,(l+r)/2);
    const q=local(c.at,x,z,Math.atan2(f.nx,-f.nz)*180/Math.PI);
    patch(c.sand,q,b-a,r-l,'#c7ad85',.047,.491,1.6);
  }
  groupYards(c,f);
  for(const [u,d,w,t]of shelters)shelter(c,f,u,d,w,t);
  // The narrow foot entrance faces the end porch. The service drive
  // passes the other side, inside the school boundary.
  const path=[[gate,-19.18],[gate,-3.088],null,[gate,-1.421],[gate,30.357],[21.86,42.151],[64.737,43.527],[66.827,17.513],null,[66.995,14.773],[69.087,-11.384],[45.521,-25.823],[3.699,-27.114],[gate,-23.063]];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];if(!a||!b)continue;
    fence(c,frame(f,...a,...b));
  }
  entrance(c,f);
  // Две створки хозяйственных ворот распахнуты к ограде.
  for(const [a,b] of [[-23.063,-23.367],[-19.18,-18.903]]){
    const s=frame(f,gate,a,gate+1.842,b);
    fence(c,s);
    beam(c.b,s.point(.08,ground(c,s,.08,0)+.21),s.point(s.length-.08,ground(c,s,s.length-.08,0)+1.65),.041,.043,metal);
  }
  // Разрывы в штакетнике ведут к восточной площадке и на веранду.
  for(const [l,r,d]of [[-20.86,-17.705,3.879],[-15.177,-7.18,3.879],
    [27.941,34.495,6.299],[48.393,50.345,33.788],[53.09,60.237,33.788]])pickets(c,f,l,r,d);
  bench(c,f,28.346,17.856,2.07,['#38917e','#5c79b0','#d6a93c']);
  bench(c,f,54.05,21.817,2.09,['#458877','#c78444']);
}

function entrance(c,f){
  // В кадре у входа листки прикреплены к открывающейся створке.
  const s=frame(f,gate+1.52,-1.595,gate,-1.421),w=s.length;
  const y=ground(c,s,w/2),p=(x,h,d=0)=>s.point(x,y+h,d);
  const b=c.b,k=paint('#564746'),card=paint('#f5f2e8');
  for(const d of [-3.088,-1.421]){
    const h=ground(c,f,gate,d);
    block(b,f,gate-.063,gate+.065,h-.14,h+1.888,d-.074,d+.074,k);
    block(b,f,gate-.079,gate+.082,h+1.883,h+1.919,d-.091,d+.091,tone(k,1.28));
  }
  for(const h of [.114,1.781])beam(b,p(0,h),p(w,h),.058,.061,k);
  for(const x of [0,w])beam(b,p(x,.091),p(x,1.81),.069,.082,k);
  for(let j=1;j<12;j++){
    const x=j*w/12;
    beam(b,p(x,.118),p(x,1.781),.019,.022,k);
  }
  barrier(c,s,-.03,w,-.046,.049);
  const boards=[[.404,1.476,.41,.17],[.946,1.459,.343,.197],[.379,1.124,.437,.33],[.941,1.126,.44,.31]];
  for(const [x,h,a,t] of boards)block(b,s,x-a/2,x+a/2,y+h-t/2,y+h+t/2,.042,.052,card);
  for(const [h,text]of [[1.513,'ПОСТОРОННИМ'],[1.443,'ВХОД ЗАПРЕЩЁН']])
    renderSign(c.signs,s,.404,y+h,.059,text,.369,.064,'#f5f2e8','#4b4341','street');
  c.detail(n=>{
    for(const [x,h,a,t]of boards.slice(1)){
      for(let j=0;j<5;j++){
        const z=y+h+t*(.322-j*.153),r=a*(j===0?.361:.221+(j%3)*.049);
        plane(n,s,x-r,x+r,z,z+(j===0?.014:.009),.058,paint('#8b877c'));
      }
    }
    for(const h of [.299,1.529])beam(n,p(w-.041,h),p(w+.025,h+.105),.08,.076,k);
    block(n,s,.017,.162,y+.93,y+1.026,-.048,.08,k);
    block(n,s,.079,.223,y+.996,y+1.031,.079,.126,metal);
    // Трещины между старым асфальтом и дорожкой внутри ограды.
    const seam=(u,d)=>f.point(u,ground(c,f,u,d)+.065,d);
    for(const [u,d,v,r]of [[-23.173,-3.43,-22.946,-2.741],[-22.946,-2.741,-23.064,-2.156],
      [-23.064,-2.156,-22.903,-1.295],[-22.953,-2.742,-23.393,-2.31],[-4.477,-1.713,-3.975,-1.575]]){
      n.quad(seam(u,d),seam(v,r),seam(v+.021,r-.012),seam(u+.018,d-.017),paint('#706e65'));
    }
  });
}

function fence(c,s){
  const p=s.point,b=c.b,w=s.length,n=Math.ceil(w/2.718);
  const point=(u,h)=>p(u,ground(c,s,u,0)+h,0);
  barrier(c,s,0,w,-.042,.042);
  for(let j=0;j<=n;j++){
    const u=w*j/n;
    beam(b,point(u,-.145),point(u,1.809),.065,.069,iron);
    if(!j)continue;
    for(const h of [.176,1.725])beam(b,point(w*(j-1)/n,h),point(u,h),.048,.043,iron);
  }
  c.detail(t=>{
    const m=Math.ceil(w/.173);
    for(let i=1;i<m;i++){
      const u=w*i/m;
      t.quad(point(u-.014,.157),point(u+.014,.157),point(u+.014,1.749),point(u-.014,1.749),iron);
    }
  });
}
function pickets(c,f,l,r,d){
  const p=f.point,n=Math.ceil((r-l)/.231);
  for(let j=0;j<n;j++){
    const a=l+(r-l)*j/n,h=ground(c,f,a,d);
    plane(c.b,f,a,a+.119,h+.057,h+.734,d,paint(colors[j%5]));
    if(j%7===0)block(c.b,f,a-.016,a+.084,h-.128,h+.771,d-.082,d,white);
    if(j%7===0){
      const x=Math.min(a+1.619,r);
      for(const v of [.211,.559])beam(c.b,p(a,h+v,d-.042),p(x,ground(c,f,x,d)+v,d-.039),.051,.053,white);
    }
  }
  barrier(c,f,l,r,d-.06,d+.04);
}

function shelter(c,f,u,d,w,t){
  const s=frame(f,u+w/2,d+t*.5,u-w/2,d+t*.5),p=s.point,b=c.b;
  const corners=[0,w].flatMap(x=>[0,t].map(v=>ground(c,s,x,v)));
  const y=Math.max(ground(c,s,w/2,t/2)+.181,Math.max(...corners)+.063),top=y+2.162;
  const k=paint(u<0?'#6fa9a4':u>60?'#7da99c':'#729ca7');
  const beamColor=paint(u>60?'#98835c':'#477a74'),mat=paint('#b2b8b3'),shutter=paint('#e2cb86');
  // На верхней стороне откоса настил лежит на цоколе. На низкой
  // стороне добавляется проступь, если одной ступени недостаточно.
  const rise=y-Math.min(ground(c,s,0,t),ground(c,s,w*.5,t),ground(c,s,w,t))-.038;
  const count=Math.max(1,Math.ceil(rise/.263)),step=rise/count;
  for(let i=0;i<count;i++)block(b,s,0,w,Math.min(...corners)-.296,y-i*step,i?t+(i-1)*.273:0,t+i*.273,paint('#b0a599'));
  c.collision.flight(s,0,w,t,.273,y,step,count);
  block(b,s,.012,w-.012,y,top,-.046,.062,k);
  barrier(c,s,0,w,-.048,.068);
  const height=u<0?1.012:.781;
  const q=(a,v,l=0)=>p(a,top+.298*v/t+l,v);
  b.quad(q(-.243,-.18),q(w+.243,-.18),q(w+.243,t+.4),q(-.243,t+.4),mat);
  for(const v of [-.177,t+.389])beam(b,q(-.25,v),q(w+.25,v),.082,.129,trim);
  for(const a of [.068,w-.068]){
    const sign=a<1?1:-1;
    block(b,s,a-.059,a+.059,y,y+height,0,t,k);
    barrier(c,s,a-.043,a+.043,0,t);
    beam(b,p(a,y,t-.058),p(a,top+.284,t-.058),.089,.087,beamColor);
    beam(b,p(a,y+height,.035),p(a,y+height,t-.062),.129,.063,trim);
    beam(b,p(a,y+height,.047),p(a,top- .062,.047),.109,.11,beamColor);
    beam(b,q(a,-.169,-.068),q(a,t+.368,-.068),.088,.129,beamColor);
    beam(b,p(a,top-.379,t-.058),p(a+sign*.672,top+.216,t-.058),.094,.087,beamColor);
  }
  beam(b,p(.053,top+.223,t-.056),p(w-.053,top+.223,t-.056),.102,.133,beamColor);
  for(const x of [w/3,2*w/3])beam(b,p(x,y,.092),p(x,top-.01,.092),.099,.093,trim);
  // Непрерывная скамья оставляет свободной середину веранды.
  for(const x of [.571,w/3,2*w/3,w-.571]){
    beam(b,p(x,y,.376),p(x,y+.319,.376),.064,.072,beamColor);
    beam(b,p(x,y+.304,.072),p(x,y+.304,.566),.067,.055,beamColor);
  }
  for(const v of [.261,.381,.501])block(b,s,.297,w-.297,y+.333,y+.394,v-.055,v+.055,wood);
  barrier(c,s,.304,w-.304,.154,.566);
  for(const z of [.562,.709])beam(b,p(.298,y+z,.159),p(w-.298,y+z,.159),.039,.117,shutter);
  c.detail(n=>{
    for(let a=.136;a<w-.075;a+=.179){
      for(const z of [-.054,.071])plane(n,s,a,a+.012,y+.036,top-.039,z,tone(k,.777));
      n.quad(q(a,-.182,.008),q(a+.022,-.182,.008),q(a+.022,t+.391,.008),q(a,t+.391,.008),tone(mat,.72));
    }
    for(let v=.149;v<t;v+=.164){
      n.quad(p(.033,y+.008,v),p(w-.033,y+.008,v),p(w-.033,y+.008,v+.014),p(.033,y+.008,v+.014),tone(wood,.55));
      for(const x of [.002,w-.002]){
        n.quad(p(x,y+.019,v),p(x,y+.019,v+.018),p(x,y+height-.034,v+.018),p(x,y+height-.034,v),tone(k,.602));
      }
    }
    for(let i=0;i<3;i++){
      const x=(i+.5)*w/3;
      beam(n,q(x,-.106,-.054),q(x,t+.318,-.054),.081,.112,beamColor);
      const a=x-.784,tone0=paint(colors[(i+1)%5]);
      for(let j=0;j<3;j++){
        const x0=a+j*.531;
        n.quad(p(x0,y+1.282,.079),p(x0+.193,y+1.483,.079),
          p(x0+.387,y+1.282,.079),p(x0+.193,y+1.08,.079),j===1?tone0:trim);
      }
    }
  });
}
