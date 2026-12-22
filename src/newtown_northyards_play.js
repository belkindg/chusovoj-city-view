import {disc,shell} from './plant.js';
import {paint,tone} from './newtown_forms.js';
import {axes,barrier,fixture} from './newtown_northyards_tools.js';

// Площадки Коммунистической, 6 и Юности. В качестве образца комплекса
// взята публикация «Чусовского рабочего» от 21 октября 2020, с. 2.
// https://souztv.online/sites/default/files/newspaper/pdf/2020-10/ilovepdfmerged9.pdf#page=2
// Снимок показывает деревянные башни и цветную трубу. Места отдельных
// снарядов, размеры и сочетания остальных малых форм реконструированы.
const palettes=[
  ['#b54936','#418565','#e3aa3b'],
  ['#3e7790','#b54a38','#e9b343'],
  ['#308066','#d59539','#b94837'],
  ['#4b8277','#5d7889','#d9b85d']
].map(v=>v.map(paint));
const pine=paint('#b58452'),pale=paint('#d6bf92'),steel=paint('#798589');
const rubber=paint('#444946'), sand=paint('#d8b982'), enamel=paint('#e8e1cc');

function playgroundTower(cell,x,z,a,n,double){
  const pos=axes(x,z,a),[red,green,yellow]=palettes[n];
  const y=cell.at(x,z)+.089;
  const top=(u,v)=>cell.at(...pos(u,v))+.089-y;
  const {leg,stick,point,face}=fixture(cell.b,cell.at,x,z,a,y);
  const floor=double?1.08:1.23;
  const left=double?-1.54:-.43,right=double?1.04:-.43,edge=.595;
  const front=right+edge,back=left-edge;
  const stop=double?3.49:3.24,start=double?-3.46:-2.91;
  function turret(c,shade,flip){
    for(const s of [-1,1])for(const v of [-1,1])leg(c+s*.55,v*.55,floor+1.36,.108,pine);
    stick([c-.65,0,floor-.065],[c+.65,0,floor-.065],1.24,.132,pine);
    for(const s of [-1,1]){
      stick([c-.551,s*.552,floor+.706],[c+.551,s*.552,floor+.706],.094,.092,shade);
      stick([c-.539,s*.556,floor+.111],[c+.539,s*.556,floor+.111],.07,.16,shade);
    }
    const peak=point(c,0,floor+2.108),roof=(s,v)=>point(c+s*.822,v*.822,floor+1.302);
    for(const s of [-1,1]){
      cell.b.face(roof(s,-1),roof(s,1),peak,tone(shade,.83));
      cell.b.face(roof(-1,s),roof(1,s),peak,shade);
    }
    stick([c,0,floor+2.0],[c,0,floor+2.48],.032,.032,steel);
    cell.b.face(point(c,0,floor+2.48),point(c+.426*flip,0,floor+2.37),point(c,0,floor+2.254),yellow);
    barrier(cell,pos(c-.566,0),pos(c+.566,0),1.15);
    cell.detail(b=>{
      const {stick}=fixture(b,cell.at,x,z,a,y);
      for(const s of [-1,1]){
        for(let i=-2;i<=2;i++)stick([c+i*.184,.555*s,floor+.15],[c+i*.184,.555*s,floor+.68],.034,.034,red);
        stick([c-.832,s*.814,floor+1.302],[c+.832,s*.814,floor+1.302],.055,.085,pale);
        stick([c+.814*s,-.821,floor+1.302],[c+.814*s,.821,floor+1.302],.055,.085,pale);
      }
    });
  }
  turret(left,red,1);
  if(double){
    turret(right,green,1);
    // Открытые торцы тоннеля, тёмный пол внутри и наружные бандажи.
    const band=(u,U,r,col)=>{
      const rim=(q,i)=>[q,Math.cos(i*Math.PI/7)*r,floor+.464+Math.sin(i*Math.PI/7)*r];
      for(let i=0;i<14;i++)face(rim(u,i),rim(U,i),rim(U,i+1),rim(u,i+1),col);
    };
    const start=left+.569,end=right-.569;
    band(start,end,.466,yellow);
    for(const u of [start,(start+end)/2,end-.087])band(u,u+.088,.511,red);
    stick([start,0,floor-.036],[end,0,floor-.036],.536,.086,pine);
    // Поперечная лесенка у площадки башни.
    for(const u of [right-.363,right+.363]){
      stick([u,1.54,top(u,1.54)-.08],[u,.646,floor-.048],.085,.081,green);
    }
    for(let i=0;i<5;i++){
      const t=(i+1)/6,h=(1-t)*top(right,1.54)+floor*t;
      stick([right-.375,1.54-.895*t,h],[right+.375,1.54-.895*t,h],.061,.063,red);
    }
  }
  const foot=top(start,0), N=Math.max(4,Math.ceil((floor-foot)/.191));
  for(let i=0;i<N;i++){
    const s=start+i*(back-start)/N,h=foot+(i+1)*(floor-foot)/N;
    const span=(back-start)/N;
    stick([s+span*.5,-.391,h-.041],[s+span*.5,.391,h-.041],span+.011,.084,pine);
  }
  for(const s of [-1,1]){
    const v=s*.411,ground=top(start,v);
    leg(start,v,foot+.58,.067,red);
    stick([start,v,ground-.036],[back,v,floor-.012],.082,.108,red);
    stick([start,v,foot+.548],[back,v,floor+.669],.052,.062,red);
    const near=(start+back)/2;
    stick([near,v,(foot+floor)/2],[near,v,(foot+floor)/2+.616],.043,.043,red);
  }
  const ground=top(stop,0), width=.337;
  let prev;
  for(const [t,h] of [[0,1],[.136,.968],[.261,.806],[.747,.121],[.875,.027],[1,0]]){
    const u=front+(stop-front)*t,y1=ground+.169+(floor-ground-.169)*h;
    if(prev){
      const [r,yy]=prev;
      face([u,-width,y1],[r,-width,yy],[r,width,yy],[u,width,y1],double?green:steel);
      for(const s of [-1,1]){
        const v=width*s;
        face([u,v,y1-.054],[r,v,yy-.054],[r,v,yy+.135],[u,v,y1+.135],green);
        stick([r,v,yy+.135],[u,v,y1+.135],.037,.038,yellow);
      }
    }
    prev=[u,y1];
  }
  for(const s of [-1,1])leg(stop-.191,s*.294,ground+.186,.054,steel);
  barrier(cell,pos(front,0),pos(stop,0),.65);
  barrier(cell,pos(start,0),pos(back,0),.79);
}

function playBoat(cell,x,z,a,n){
  const y=cell.at(x,z)+.102, pos=axes(x,z,a), [hull,rim,flag]=palettes[n];
  const {stick,leg,point,face}=fixture(cell.b,cell.at,x,z,a,y);
  const pts=[[-2.5,-1.024],[1.27,-1.19],[2.737,0],[1.27,1.19],[-2.5,1.024]];
  for(let i=0;i<pts.length;i++){
    const p=pts[i],q=pts[(i+1)%pts.length];
    const h=u=>.38+Math.max(0,u-.36)*.108;
    face([...p,-.332],[...q,-.332],[...q,h(q[0])],[...p,h(p[0])],hull);
    stick([...p,h(p[0])],[...q,h(q[0])],.103,.074,rim);
    cell.b.face(point(0,0,.079),point(...p,.103),point(...q,.103),sand);
  }
  for(const s of [-1,1]){
    stick([-.569,.904*s,.377],[.732,.904*s,.377],.308,.068,pine);
    for(const t of [-.484,.671])leg(t,.93*s,.342,.081,pine);
  }
  leg(.42,0,3.81,.108,pine);
  stick([-.186,0,1.285],[1.941,0,1.285],.082,.081,pine);
  cell.b.face(point(.48,0,3.47),point(.48,0,1.38),point(1.89,0,1.38),enamel);
  cell.b.face(point(.34,0,3.41),point(-1.717,0,1.142),point(.34,0,1.42),flag);
  cell.b.face(point(.42,0,3.812),point(1.034,0,3.675),point(.42,0,3.527),hull);
  for(const s of [-1,1])for(const u of [-2.31,-1.09])leg(u,s*.818,1.912,.084,rim);
  stick([-2.49,0,1.935],[-.932,0,1.935],1.93,.108,rim);
  stick([-2.45,0,.478],[-1.073,0,.478],1.74,.111,pine);
  for(const s of [-1,1])stick([-2.31,.839*s,.81],[-1.092,.839*s,.81],.092,.512,hull);
  barrier(cell,pos(-2.46,0),pos(1.68,0),1.98);
  cell.detail(b=>{
    const {stick,point}=fixture(b,cell.at,x,z,a,y);
    for(let i=0;i<4;i++){
      const t=i*Math.PI/4,du=.24*Math.cos(t),dh=.24*Math.sin(t);
      stick([-.995,-du,1.012-dh],[-.995,du,1.012+dh],.038,.032,pale);
    }
    const wheel=i=>[-.995,.17*Math.cos(i*Math.PI/6),1.012+.17*Math.sin(i*Math.PI/6)];
    for(let i=0;i<12;i++)stick(wheel(i),wheel(i+1),.023,.024,rim);
    for(let i=0;i<5;i++){
      const c=-1.91+.61*i;
      for(const s of [-1,1]){
        const z=s*(1.102+.044*c+.027);
        const o=j=>point(c+.086*Math.cos(j*Math.PI/4),z,.194+.086*Math.sin(j*Math.PI/4));
        for(let j=0;j<8;j++)b.face(point(c,z,.194),o(j),o(j+1),enamel);
      }
    }
  });
}

function carousel(cell,x,z,a,n){
  const y=cell.at(x,z)+.117, [rim,seat,riser]=palettes[n];
  shell(cell.b,x,z,y-.114,y+.924,.105,.105,riser,10);
  shell(cell.b,x,z,y+.147,y+.223,1.201,1.201,rim,16);
  disc(cell.b,x,z,y+.224,1.194,paint('#ad835d'),16);
  disc(cell.b,x,z,y+.943,.205,seat,12);
  for(let i=0;i<4;i++){
    const {stick}=fixture(cell.b,cell.at,x,z,a+i*90,y);
    stick([.61,0,.222],[.916,0,.612],.056,.06,rim);
    stick([.828,0,.617],[1.114,0,.617],.488,.087,seat);
    stick([1.078,0,.619],[1.134,0,.995],.053,.052,rim);
    stick([1.151,-.227,.963],[1.151,.227,.963],.058,.18,seat);
    stick([.083,0,.862],[.56,0,.862],.051,.047,riser);
    stick([.521,0,.84],[.521,0,.215],.052,.052,riser);
  }
  const p=axes(x,z,a);
  barrier(cell,p(-.936,0),p(.936,0),1.872);
}

function playFrame(cell,k,x,z,a,n){
  const level=cell.at(x,z)+.092,p=axes(x,z,a),[red,blue,gold]=palettes[n];
  const {stick,leg,point}=fixture(cell.b,cell.at,x,z,a,level);
  const ground=(u,v)=>cell.at(...p(u,v))+.081-level;
  if(k==='swing'){
    for(const s of [-1,1]){
      for(const v of [-1,1]){
        const foot=[1.737*s,1.059*v];
        stick([...foot,ground(...foot)-.087],[1.592*s,0,2.613],.083,.078,red);
      }
      stick([1.682*s,-.74,.807],[1.682*s,.74,.807],.063,.058,blue);
      const v=Number(n%2===0 && s>0)*.192;
      stick([s*.811-.28,v,.463],[s*.811+.28,v,.463],.328,.076,gold);
      for(const side of [-1,1]){
        const u=s*.811+.248*side;
        stick([u,v,.49],[u,0,2.604],.022,.022,steel);
        stick([u-.041,0,2.55],[u+.041,0,2.55],.127,.107,blue);
      }
      if(s<0){
        stick([s*.811-.28,-.13,.829],[s*.811+.28,-.13,.829],.058,.214,gold);
        for(const side of [-1,1]){
          const u=s*.811+.232*side;
          stick([u,-.122,.467],[u,-.122,.868],.046,.046,red);
        }
      }
    }
    stick([-1.801,0,2.613],[1.801,0,2.613],.098,.092,blue);
  }else if(k==='bar'){
    for(let i=0;i<4;i++)leg(-1.944+1.296*i,0,[1.404,1.823,2.338,2.338][i],.069,blue);
    for(let i=0;i<3;i++){
      const u=-1.944+1.296*i,h=[1.323,1.737,2.24][i];
      stick([u,0,h],[u+1.296,0,h],.046,.046,red);
      if(i===0&&n%2===0)for(let j=1;j<5;j++)stick([u,0,.265*j],[u+1.296,0,.265*j],.037,.037,gold);
    }
  }else if(k==='ladder'){
    for(const s of [-1,1]){
      for(const t of [-1,1])leg(s*1.298,t*.53,2.029,.072,blue);
      stick([-1.32,s*.53,2.007],[1.32,s*.53,2.007],.064,.061,red);
    }
    for(let i=-3;i<=3;i++)stick([i*.348,-.53,2.01],[i*.348,.53,2.01],.048,.046,gold);
    for(const s of [-1,1])for(let i=1;i<7;i++)stick([s*1.297,-.531,i*.299],[s*1.297,.531,i*.299],.048,.047,i%2?gold:red);
  }else if(k==='board'){
    const tilt=.087*(n%2?-1:1);
    for(const s of [-1,1]){
      leg(0,s*.154,.644,.082,blue);
      const h=.614+1.488*s*tilt;
      stick([s*1.287,0,h+.087],[s*1.768,0,h+.087],.338,.074,gold);
      stick([s*1.17,0,h+.014],[s*1.17,0,h+.426],.056,.059,red);
      stick([s*1.17,-.206,h+.423],[s*1.17,.206,h+.423],.047,.046,red);
      const [u,v]=p(s*1.614,0),y=cell.at(u,v)+.065;
      shell(cell.b,u,v,y-.093,y+.126,.165,.158,rubber,8);
      disc(cell.b,u,v,y+.126,.157,rubber,8);
    }
    stick([-1.769,0,.614-tilt*1.769],[1.769,0,.614+tilt*1.769],.167,.113,blue);
  }else if(k==='sandbox'){
    stick([-1.156,0,-.04],[1.156,0,-.04],2.27,.365,sand);
    for(const s of [-1,1]){
      stick([-1.22,s*1.168,.086],[1.22,s*1.168,.086],.11,.492,red);
      stick([s*1.17,-1.115,.086],[s*1.17,1.115,.086],.111,.492,blue);
      stick([-.973,1.144*s,.344],[.973,1.144*s,.344],.269,.061,gold);
      for(const v of [-1,1])cell.b.face(point(s*.696,v*1.21,.342),point(s*1.2,v*.696,.342),point(s*1.2,v*1.21,.342),blue);
    }
  }else if(k==='truck'){
    stick([-1.13,0,.382],[1.13,0,.382],1.163,.249,blue);
    stick([.567,0,.739],[1.174,0,.739],1.149,.586,red);
    for(const side of [-1,1]){
      for(const u of [-.575,.51])leg(u,.54*side,1.39,.066,red);
      for(const c of [-.714,.769]){
        const wheel=(j,t,r)=>point(c+r*Math.cos(j*Math.PI/6),t*side,.297+r*Math.sin(j*Math.PI/6));
        for(let i=0;i<12;i++){
          cell.b.face(point(c,.763*side,.297),wheel(i,.763,.294),wheel(i+1,.763,.294),rubber);
          cell.b.quad(wheel(i,.763,.294),wheel(i+1,.763,.294),wheel(i+1,.564,.294),wheel(i,.564,.294),rubber);
          cell.b.face(point(c,.769*side,.297),wheel(i,.769,.137),wheel(i+1,.769,.137),gold);
        }
      }
      stick([1.164,.348*side,.842],[1.223,.348*side,.842],.167,.142,enamel);
    }
    stick([-.643,0,1.424],[.612,0,1.424],1.26,.092,gold);
    stick([-.44,-.506,.731],[-.44,.506,.731],.116,.511,red);
    barrier(cell,p(-1.095,0),p(1.095,0),1.214);
  }
}

export function playForm(cell,k,x,z,a,n){
  if(k==='tube'||k==='tower')playgroundTower(cell,x,z,a,n,k==='tube');
  else if(k==='circle')carousel(cell,x,z,a,n);
  else if(k==='boat')playBoat(cell,x,z,a,n);
  else playFrame(cell,k,x,z,a,n);
}
