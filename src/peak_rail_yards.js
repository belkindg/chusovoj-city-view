import { Color } from 'three';
import { beam, pipe, shell } from './plant.js';
import { resident, bicycle, transport } from './peak_life_models.js';
import { yards } from './peak_rail_plan.js';
import { caseOfGoods } from './peak_rail_houses.js';
import { tree, bush, crown } from './city_roza_site.js';

const sides=[-1,1],rgb=t=>new Color(t);
const boards=rgb('#956e4a'), stake=rgb('#74563d'), acacia=rgb('#584531');
const tie=rgb('#4d392d'), steel=rgb('#5f6460'), iron=rgb('#303635');
const brass=rgb('#a57b4d'), flag=rgb('#b03929'), chalk=rgb('#e5d9bf');
const grit=rgb('#aa9779'), rim=rgb('#97866c'), rut=rgb('#917e64');
const stove=rgb('#654b3a'), blue=rgb('#426b78'), green=rgb('#4b7453');

export function trail(batch,ground,{line,width,type}){
  const motor=type==='service';
  const strips=motor?[-.59,-.415,-.331,-.234,.234,.331,.415,.59]:[-.605,-.356,0,.365,.61];
  const tint=motor?[rim,grit,rut,grit,rut,grit,rim]:[rim,grit,grit,rim];
  function normal(i){
    const [x,z]=line[i],[a,b]=line[i+1],k=1/Math.hypot(x-a,z-b);
    return [(z-b)*k,(a-x)*k];
  }
  const ends=line.map((v,i)=>{
    if(!i)return normal(0);
    if(i===line.length-1)return normal(i-1);
    const [a,b]=normal(i-1),[x,z]=normal(i);
    const k=1/Math.max(.72,1+x*a+z*b);
    return [(a+x)*k,(b+z)*k];
  });
  let prev;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i];
    const [n,m]=ends[i-1],[u,v]=ends[i];
    const count=Math.ceil(Math.hypot(a-x,b-z)/.932);
    for(let k=prev?1:0;k<=count;k++){
      const t=k/count;
      const row=strips.map((q,j)=>{
        const waviness=.026*Math.sin(x+t*(a-x)+.7*j)+.039*Math.cos(.61*(z+t*(b-z))+.57*j);
        const r=q*width+waviness;
        const X=x+t*(a-x)+r*(n+(u-n)*t),Z=z+t*(b-z)+r*(m+(v-m)*t);
        const height=j===0||j===strips.length-1?.009:(motor?.077:.058)-.039*Math.abs(q);
        return [X,ground.heightAt(X,Z)+height,Z];
      });
      if(prev){
        for(let j=1;j<strips.length;j++)
          batch.quad(prev[j-1],prev[j],row[j],row[j-1],tint[j-1]);
      }
      prev=row;
    }
  }
}

function cart(c,u,v,level){
  const {bar,p,batch,line}=c;
  for(const d of sides){
    bar(u,v+.313*d,level+.322,2.131,.09,.108,stake);
    for(const e of sides){
      const x=u+.627*e,z=v+.407*d;
      pipe(batch,[p(x,z-.049,level+.173),p(x,z+.049,level+.173)],.173,iron,11,true);
      pipe(batch,[p(x,z+.049*d,level+.173),p(x,z+.078*d,level+.173)],.091,steel,8,true);
    }
    line([u-.778,v+.348*d,level+.357],[u-.971,v+.348*d,level+1.079],.046,.05,iron);
  }
  for(let i=-2;i<=2;i++)bar(u,v+i*.178,level+.419,1.784,.168,.074,boards);
  bar(u-.975,v,level+1.073,.049,.751,.057,iron);
  caseOfGoods(c,u+.113,v,level+.454,.998,.698,.61);
}

function ties(c,u,v,levels=4){
  const {land,line,y,bar}=c;
  const h=land(u,v)-y;
  for(const z of sides){
    const low=land(u+z,v)-y-.12;
    bar(u+z,v,(h+low)/2,.166,1.377,Math.abs(h-low)+.224,stove);
  }
  for(let k=0;k<levels;k++){
    for(let j=-2;j<=2;j++){
      const x=u+.041*((k+j+3)%3-1);
      bar(x,v+.26*j,h+.169+.159*k,2.74,.251,.151,(k+j)%2?acacia:tie);
    }
  }
  for(const d of sides)line([u-1.264,v+.669*d,h+.13],[u+1.167,v+.669*d,h+.13],.061,.087,iron);
}

function toolRack(c,u,v){
  const {bar,land,y,line}=c;
  const h=land(u,v)-y;
  for(const d of sides){
    line([u+d*1.272,v,land(u+d*1.272,v)-y-.235],[u+d*1.272,v,h+1.682],.127,.118,stake);
    bar(u+d*1.272,v,h+1.693,.181,.159,.087,chalk);
  }
  bar(u,v,h+.984,2.79,.105,.169,boards);
  bar(u,v,h+.258,2.712,.117,.087,stake);
  const paint=[stake,boards,steel,stake,boards,stake,iron];
  for(let i=0;i<7;i++){
    const x=u-.908+i*.302;
    line([x,v+.192,h+.168],[x-.083,v+.148,h+1.502],.038,.039,paint[i]);
    if(i!==2&&i!==6)bar(x,v+.174,h+.303,.181,.042,.232,steel);
    if(i===0||i===4)bar(x-.085,v+.155,h+1.502,.167,.049,.057,boards);
  }
  line([u+1.282,v,h+1.681],[u+1.44,v,h+2.102],.049,.041,boards);
  c.panel([u+1.44,v,h+2.102],[u+1.78,v+.078,h+2.108],
          [u+1.738,v+.078,h+1.941],[u+1.372,v,h+1.935],flag);
}

function bench(c,u,v){
  const {bar,land,y,line}=c;
  const h=land(u,v)-y;
  for(const d of sides){
    const x=u+d*.819;
    line([x,v+.101,land(x,v+.101)-y-.131],[x,v+.101,h+.429],.117,.092,stake);
    line([x,v-.171,land(x,v-.171)-y-.122],[x,v-.267,h+.924],.113,.09,stake);
    bar(x,v,h+.362,.09,.583,.095,stake);
  }
  for(let j=-1;j<=1;j++)bar(u,v+.159*j,h+.446,2.101,.146,.063,c.paint);
  for(const t of [.69,.855])bar(u,v-.231,h+t,2.125,.052,.126,c.paint);
}

function fence(c,from,to){
  const {batch,road}=c;
  const point=(s,h)=>road(from[0]+s*(to[0]-from[0]),from[1]+s*(to[1]-from[1]),h);
  const length=Math.hypot(to[0]-from[0],to[1]-from[1]);
  const n=Math.ceil(length/2.49);
  for(let i=0;i<=n;i++){
    beam(batch,point(i/n,-.066),point(i/n,1.019),.108,.111,stake);
    if(i<n){
      for(const h of [.239,.727])beam(batch,point(i/n,h),point((i+1)/n,h),.067,.099,boards);
    }
  }
  const k=Math.ceil(length/.228);
  for(let i=0;i<k;i++){
    const t=(i+.5)/k;
    const [x,b,z]=point(t,0),[a,,d]=point(t+.01,0);
    const scale=.065/Math.hypot(x-a,z-d);
    const u=(a-x)*scale,v=(d-z)*scale,dx=-v,dz=u;
    const top=b+.89+.029*((i+3)%4);
    batch.quad([x-u+dx,b+.102,z-v+dz],[x+u+dx,b+.102,z+v+dz],
               [x+u+dx,top,z+v+dz],[x-u+dx,top,z-v+dz],i%5===0?stake:boards);
  }
}

function firewood(c,u,v){
  const {p,batch,land,y,bar}=c;
  const h=land(u,v)-y;
  bar(u,v,h+.403,2.76,.605,.789,stake);
  for(const d of sides)bar(u+d*1.422,v,h+.538,.108,.76,1.22,iron);
  // Split birch billets with pale end grain facing the yard.
  for(let j=0;j<6;j++)for(let i=0;i<17-j%2;i++){
    const x=u+(i-8+(j%2)*.5)*.159,t=h+.135*j+.096;
    const z=v+.341+.008*((i+j)%5);
    const edge=(k)=>p(x+.081*Math.cos(k*Math.PI/3),z,t+.076*Math.sin(k*Math.PI/3));
    for(let k=1;k<5;k++)batch.face(edge(0),edge(k),edge(k+1),(k+j)%3===0?brass:chalk);
  }
  bar(u,v,h+.926,3.093,.882,.089,stake);
}

function clothesline(c,u,v){
  const {line,y,land,bar}=c;
  const h=land(u,v)-y;
  for(const d of sides){
    const x=u+2.411*d;
    line([x,v,land(x,v)-y-.103],[x,v,h+1.994],.094,.094,stake);
  }
  const at=(x,y=0)=>[u+x,v+.071*Math.sin(2.4*x),h+1.883+.031*x*x-.181-y];
  const tint=[chalk,blue,green,chalk,flag,blue,chalk,chalk];
  for(let i=-4;i<4;i++){
    const x=i*.6;
    line(at(x),at(x+.6),.029,.023,iron);
    const drop=(i%2?.586:.775);
    c.panel(at(x+.031),at(x+.564),at(x+.543,drop),at(x+.024,drop),tint[i+4]);
  }
}

function barrel(c,u,v){
  const [x,y,z]=c.road(u,v);
  shell(c.batch,x,z,y-.081,y+.845,.302,.311,steel,11);
  shell(c.batch,x,z,y+.837,y+.854,.316,0,iron,11);
  for(const h of [.171,.638,.818])shell(c.batch,x,z,y+h,y+h+.036,.324,.324,iron,11);
}

function workStand(c,u,v){
  const {bar,p,line,land,y,batch}=c;
  const h=land(u,v)-y;
  for(const d of sides){
    const t=u+1.033*d;
    for(const k of sides)line([t,v+.291*k,land(t,v+.291*k)-y-.131],[t,v+.279*k,h+.733],.076,.078,steel);
    bar(t,v,h+.34,.072,.645,.067,steel);
  }
  bar(u,v,h+.783,2.635,.832,.125,boards);
  pipe(batch,[p(u-.88,v+.12,h+.934),p(u+.157,v+.12,h+.934)],.081,iron,8,true);
  bar(u+.632,v,h+.914,.342,.264,.113,steel);
  bar(u+.632,v+.103,h+1.033,.287,.073,.188,iron);
  line([u+.461,v+.241,h+.826],[u+.879,v+.241,h+1.003],.037,.037,iron);
}

function rails(c,u,v){
  const {land,y,bar}=c;
  const h=Math.max(land(u-2.71,v),land(u+2.71,v),land(u,v))-y;
  for(const d of sides){
    const x=u+1.72*d;
    const bottom=Math.min(h-.086,land(x,v-.719)-y-.065,land(x,v+.719)-y-.065);
    bar(x,v,(h+.156+bottom)*.5,.237,1.51,h+.156-bottom,stake);
  }
  for(let i=-2;i<=2;i++){
    const q=v+.222*i;
    bar(u,q,h+.171,5.418,.136,.033,iron);
    bar(u,q,h+.246,5.415,.04,.133,stake);
    bar(u,q,h+.33,5.418,.081,.048,steel);
  }
}


export function yard(c,collision){
  const {site,p,batch,b,a,land,y,road}=c;
  const heading=site.angle+90;
  const person=(u,v,bearing,kind='rail',seed=2,level)=>
      resident(batch,level===undefined?road(u,v,.014):p(u,v,level),bearing+heading,kind,seed);
  const cycle=(u,v,turn=0,seed=0)=>bicycle(batch,road(u,v,.016),heading+turn,seed);
  garden(c);
  if(site.kind==='home'){
    const mark=site.style;
    bench(c,1.29,b+.918);
    barrel(c,.5-a,-b-1.219);
    if(site!==yards.km156){
      const sign=mark%2===1?-1:1;
      firewood(c,-sign*(a-.771),-b-1.645);
      clothesline(c,-sign*(a-1.184),-b-4.351);
      fence(c,[-a-4.5,-12.62],[a+4.5,-12.62]);
      for(const d of sides)fence(c,[d*(a+4.5),-12.62],[d*(a+4.5),4.064]);
      fence(c,[-a-4.5,4.064],[-a-2.914,4.064]);
      fence(c,[a+4.51,4.064],[a+1.374,4.064]);
    }
    if(site===yards.km156){
      firewood(c,a-.831,-b-1.09);
      cycle(3.68,b+1.33,14,2);
    }else if(site===yards.km159){
      person(2.977,5.222,172,'woman',2);
      person(1.22,4.142,67,'sit',4);
      cycle(-1.03,b+.842,0,1);
    }else if(site===yards.km157){
      person(a+.94,b+1.33,206);
      toolRack(c,a+2.188,2.334);
    }else if(site===yards.km164){
      cycle(2.74,b+1.53,11,3);
    }
  }
  if(site===yards.skOffice){
    toolRack(c,.049,b+.861);
    ties(c,-a-3.787,b+1.686);
    rails(c,-a-4.622,b-.427);
    cycle(a-.799,b+1.052,-9,2);
    person(1.614,b+1.979,204,'rail',5);
    person(2.592,b+2.808,208,'man',6);
    bench(c,-.83,-b-.96);
  }else if(site===yards.skStore){
    ties(c,a+3.54,.941,6);
    ties(c,a+3.54,2.966,4);
    rails(c,a+4.915,-1.217);
    cart(c,-5.758,b+1.08,.003);
    person(3.919,b+.892,85,'man',4,.01);
    barrel(c,-a-1.072,b-1.655);
  }else if(site===yards.polWatch){
    bench(c,1.473,b+.952);
    barrel(c,a-.669,-b-.746);
    cycle(1.364,-b-.983,9,3);
    fence(c,[-4.13,-4.548],[a+1.968,-4.548]);
    fence(c,[a+1.968,-4.548],[a+1.968,.531]);
    person(-.515,b+1.727,87,'rail',1);
  }else if(site===yards.polTools){
    toolRack(c,1.79,b+.917);
    workStand(c,4.778,b+.057);
    ties(c,-5.676,1.274);
    ties(c,-5.676,-.612,6);
    rails(c,-6.64,-2.765);
    person(4.796,b+1.32,270,'man',6);
    barrel(c,4.706,-1.72);
  }else if(site===yards.north){
    cart(c,.664,b+1.261,land(.664,b+1.261)-y);
    person(-.991,b+1.04,32);
  }else if(site===yards.freight){
    cart(c,-5.975,b+.852,.015);
    person(-1.924,b+.894,18,'man',3,.012);
    barrel(c,a+1.167,b-1.174);
    barrel(c,a+1.992,b-1.048);
  }else if(site===yards.goods){
    const at=road(-.371,b+4.775);
    const shape=transport(batch,at,heading+181,'truck',2,(x,z)=>c.ground.heightAt(x,z)+.067);
    collision.insert([shape]);
    person(3.726,b+3.106,129,'man',1);
    person(3.627,b+.997,87,'rail',3,.01);
    workStand(c,-a-2.39,b-.572);
    barrel(c,-a-1.752,b-1.976);
    barrel(c,-a-2.536,b-2.144);
  }else if(site===yards.west){
    bench(c,.734,b+.84);
    cycle(2.339,b+1.61,-17,2);
    firewood(c,a+.879,-b-1.452);
    fence(c,[-a-2.237,4.51],[-a-2.237,-2.998]);
    fence(c,[a+2.114,4.51],[a+2.114,-5.83]);
  }else if(site===yards.east){
    workStand(c,1.04,b+.881);
    toolRack(c,a-.711,b+.648);
    rails(c,-.927,-b-1.876);
    ties(c,-1.76,-b-4.62,3);
    barrel(c,-a-1.813,1.055);
  }else if(site===yards.lumber){
    person(1.676,b+.741,118,'man',6,.01);
    person(-.695,b+.766,-8,'rail',1,.01);
    cart(c,-5.826,b+.91,.008);
  }
}


export function apron(c,batch){
  const {a,b,site,road}=c;
  if(site.kind==='shed'||site.kind==='canopy')return;
  const depth=site.kind==='depot'?site===yards.freight?3.22:4.19:site===yards.north?2.45:3.176;
  const m=Math.ceil((2*a+1.98)/.82),n=Math.ceil(depth/.72);
  const patch=site.kind==='home'?rgb('#9a8a67'):rgb('#9c8d73');
  let last;
  for(let k=0;k<=m;k++){
    const x=(a+1.044)*(2*k/m-1);
    const dx=.13*Math.sin(x*3.7)+.128*Math.cos(x*2.3);
    const row=[];
    for(let i=0;i<=n;i++){
      const v=b+.093+i/n*(depth+dx);
      const end=k===m||!k||i===n;
      row.push(road(x,v,end?.006:.035));
      if(last&&i)batch.quad(last[i-1],last[i],row[i],row[i-1],end?rim:patch);
    }
    last=row;
  }
}


function garden(c){
  const {batch,site,a,b,road}=c;
  const g={b:batch,at:(x,z)=>c.ground.heightAt(x,z)};
  const hedge=(u,v,r=.59,h=.91,col='#74904c')=>bush(g,site.xy(u,v),r,h,col);
  const birch=(u,v,r=1.72,h=6.85)=>tree(g,site.xy(u,v),r,h,'#779344');
  const patch=(u,v,w,h)=>{
    for(let i=0;i<14;i++){
      const x=u+w*(i/13-.5),z=v+.095*Math.sin(i*2.27),y=h*(.86+.22*Math.cos(i*1.94));
      crown(g,road(x,z,-.04),.193,y,'#7e914b',i*.72);
      if(i%3===1)crown(g,road(x,z,y-.081),.129,.168,i%2?'#dba543':'#d77858',i);
    }
  };
  if(site===yards.km156){
    birch(-8.574,-4.367,2.245,7.08);
    hedge(-6.86,-4.778);
    hedge(-5.91,-4.876,.679,1.115);
    fence(c,[-8.37,-5.54],[-8.37,2.471]);
    fence(c,[-8.37,2.471],[-a-.978,2.471]);
    patch(1.759,-b-.731,3.976,.411);
  }else if(site.kind==='home'){
    const sign=site.style%2===1?-1:1;
    birch(-sign*(a+2.612),-b-2.82,1.71,5.611);
    for(const t of sides){
      hedge(t*(a+1.011),b-.269,.862,1.323);
      hedge(t*(a+2.441),b+.179,.781,.968,'#677e3a');
      patch(t*(a+.784),b+1.87,1.657,.426);
    }
    const x=sign*(a+1.799);
    // Short vegetable rows in the grass beside the path to the wood shed.
    for(let j=0;j<3;j++){
      const v=-1.385+j*.751;
      for(let k=0;k<5;k++){
        const q=x+sign*(k*.483-.744);
        crown(g,road(q,v,-.04),.278,.353,'#647e44',j+k*.73);
      }
    }
  }else if(site===yards.skOffice){
    birch(8.496,-5.86,1.785,6.85);
    hedge(7.837,-4.18,.861,1.093);
    hedge(7.336,-3.255,.749,.822);
    patch(a+.937,-2.31,1.556,.342);
    fence(c,[8.39,-8.1],[8.39,.279]);
    fence(c,[8.39,-8.1],[3.46,-8.1]);
  }else if(site===yards.skStore){
    birch(-11.15,-3.95,1.995,6.98);
    birch(16.611,-4.237,1.631,6.141);
    for(const d of sides){
      hedge(d*(a+.739),-b-.183,.983,1.417);
      hedge(d*(a+2.093),-b-.439,.817,.993,'#526d39');
    }
    fence(c,[a+6.92,-b-.881],[a+6.92,1.633]);
  }else if(site===yards.polWatch){
    hedge(a+.813,-2.653);
    hedge(a+.831,-1.478,.631,.892);
    patch(a+.939,1.223,1.72,.424);
  }else if(site===yards.polTools){
    hedge(-4.85,-3.675,.571,.846);
    hedge(-5.622,-3.772,.691,.997,'#6a883d');
    patch(3.94,-2.62,1.164,.376);
  }else if(site===yards.west){
    birch(5.986,-4.881);
    hedge(5.495,-1.373,.877,1.511);
  }else if(site===yards.freight){
    birch(-a-7.35,-6.49,1.63,6.984);
    hedge(a+2.756,-2.157,.893,1.513);
    hedge(a+3.728,-1.619,.622,1.052);
  }else if(site===yards.north){
    hedge(a+.953,-1.74,.861,1.419);
    patch(-a-1.215,.921,1.971,.436);
  }
}

