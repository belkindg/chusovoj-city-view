import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { entry, paint, plaque, tone, xz } from './newtown_forms.js';
import { chalk, dark, iron, pane, plot, pos, roof, shell, strip } from './city_mill_parts.js';

const slate=paint('#61676a'),blue=paint('#2a5984');
const pt=(c,x,z,h)=>[x,c.at(x,z)+h,z];
function stop(c){
  const a=[-5994.1,-164.45],b=[-5990.03,-164.87];
  const f=wallFrame(a,b,Math.max(c.at(...a),c.at(...b))+.05),w=f.length;
  const tint=paint('#346288');
  strip(c,f,-1.85,w+1.3,-3.24,1.227,'#8b8377');
  const panel=(l,r,s,t)=>{
    block(c.b,f,l,r,-.37,2.359,s,t,tint);
    c.collision.insert([plot(f,l,r,s,t)]);
  };
  panel(0,w,-1.696,-1.589);
  panel(-.012,.093,-1.61,.009);
  panel(w-.093,w+.012,-1.61,.009);
  block(c.b,f,-.149,w+.138,2.319,2.519,-1.842,.184,blue);
  block(c.b,f,.207,w-.198,.478,.579,-1.531,-1.003,paint('#84715a'));
  for(const u of [.49,w-.49])block(c.b,f,u-.056,u+.056,-.32,.49,-1.414,-1.283,iron);
  c.detail(n=>{
    for(let i=.132;i<w;i+=.124)plane(n,f,i,i+.025,-.12,2.318,-1.573,tone(tint,.65));
    for(const u of [2.17,2.81])plane(n,f,u-.24,u+.24,1.211,1.865,-1.542,paint('#ada895'));
  });
  const q=wallFrame([-6007.8,-162.8],[-6006.98,-162.87],c.at(-6007.4,-162.84));
  block(c.b,q,.362,.45,-.361,2.724,-.076,.012,slate);
  block(c.b,q,.055,.769,1.949,2.839,-.008,.067,blue);
  plane(c.b,q,.117,.708,2.127,2.781,.079,chalk);
  block(c.b,q,.182,.635,2.296,2.562,.08,.1,dark);
  for(let u=.221;u<.609;u+=.127)plane(c.b,q,u,u+.087,2.433,2.532,.113,chalk);
  for(const u of [.242,.538])block(c.b,q,u-.044,u+.044,2.219,2.342,.08,.1,dark);
}

// Recessed blue entrance, six blind arches and the stop facing the road.
export function bath(c,ring){
  const s=shell(c,ring,4.263,'#deded2','plaster',.224,'#7d9d9b');
  const f=s.fs[3],u=pos(f,.133),p=f.point;
  roof(c,s,'#787469',1.846,0,3,1);
  for(const [i,g]of s.fs.entries()){
    block(c.b,g,-.126,g.length+.126,3.948,4.127,-.046,.198,paint('#dfddd1'));
    if(i!==3)for(const t of [.5,.72]){
      pane(c,g,pos(g,t),2.027,.849,.783,i,'#c9c5b4');
    }
  }
  const pale=paint('#d7d6c6');
  block(c.b,f,u-1.79,u+1.788,.228,2.968,.02,.107,paint('#8c9b8f'));
  for(const x of [u-1.701,u+1.701])block(c.b,f,x-.115,x+.115,.116,3.017,.041,.346,pale);
  block(c.b,f,u-1.846,u+1.846,2.923,3.928,.003,.341,pale);
  entry(c,f,u,.297,1.139,2.434,'#285581',.029,false);
  plaque(c,f,u,3.446,.376,'БАНИ',2.162,.544,'#275589','#f5eee0');
  strip(c,f,u-1.671,u+1.671,.644,8.161,'#a09886');
  for(let i=0;i<6;i++){
    const x=pos(f,.297+i*.083);
    const arc=(t,r)=>p(x+r*Math.cos(t),2.272+r*Math.sin(t),.111);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/12,h=(j+1)*Math.PI/12;
      c.b.quad(arc(a,.408),arc(a,.738),arc(h,.738),arc(h,.408),chalk);
      c.b.face(p(x,2.272,.101),arc(a,.408),arc(h,.408),paint('#968b74'));
    }
    pane(c,f,x,1.721,.831,.638,i,'#b2aa97',1);
    block(c.b,f,x-.41,x+.41,1.743,2.314,.078,.127,paint('#746851'));
    block(c.b,f,x-.618,x+.618,2.281,2.353,.127,.19,pale);
  }
  pane(c,f,pos(f,.859),2.279,.835,.767,3,'#a9a797',1);
  const gate=wallFrame([-5992.91,-153.24],[-5990.67,-153.34],s.y);
  block(c.b,gate,0,gate.length,-.427,2.843,-3.414,.044,paint('#95836d'));
  block(c.b,gate,-.141,gate.length+.133,2.834,2.991,-3.53,.14,slate);
  c.collision.insert([plot(gate,0,gate.length,-3.414,.044)]);
  stop(c);
  woodpile(c,[-5988.42,-154.55],[-5985.84,-154.601]);
  verge(c,[-6009.29,-154.343],[-5999.53,-154.713],57,.94,.58);
}

// The original small cottage appears only on the older street view. The
// overhead images show an open yard, with low metal boxes along its south edge.
export function garageYard(c,ring){
  const f=wallFrame(ring[1],ring[2],Math.max(...ring.map(q=>c.at(...q)))-.08);
  strip(c,f,-.06,f.length,-9.3,.51,'#938b6c',.038);
  verge(c,[-6063.36,-204.411],[-6053.67,-206.49],42,1.95,.785);
  for(const [i,u]of [2.12,5.261,10.374].entries()){
    const col=paint(['#8e6448','#8a7e70','#8e5142'][i]);
    const left=u-1.534,right=u+1.534;
    const back=i===2?-3.412:-4.834;
    block(c.b,f,left,right,-.443,2.297,back,-.206,col);
    c.collision.insert([plot(f,left,right,back,-.206)]);
    block(c.b,f,left-.067,right+.067,2.291,2.398,back-.14,-.086,iron);
    plane(c.b,f,left+.094,right-.094,.031,2.153,-.171,tone(col,.793));
    block(c.b,f,u-.022,u+.022,.073,2.114,-.191,-.121,iron);
    c.detail(n=>{
      for(const x of [left+.193,right-.191]){
        for(const h of [.289,1.789])block(n,f,x-.068,x+.068,h,h+.178,-.194,-.129,iron);
      }
      for(const y of [.124,2.09])plane(n,f,left+.098,right-.093,y,y+.051,-.137,iron);
      block(n,f,u-.19,u+.15,.945,1.022,-.183,-.077,paint('#646059'));
    });
  }
}

function woodpile(c,a,b){
  const f=wallFrame(a,b,Math.max(c.at(...a),c.at(...b))),L=f.length;
  const timber=paint('#916e4b');
  block(c.b,f,.032,L-.016,-.291,1.039,-.708,.015,timber);
  c.collision.insert([plot(f,.032,L-.016,-.708,.015)]);
  c.detail(n=>{
    for(let j=0;j<9;j++){
      const h=.01+.131*j;
      for(let x=.088+.056*(j%2);x<L-.089;x+=.177){
        const d=.039+.032*Math.sin(42*x+j*5);
        plane(n,f,x-.074,x+.074,h,h+.113,d,tone(timber,1.123+.53*Math.abs(Math.sin(41*x-j*7))));
      }
    }
    block(n,f,-.077,L+.107,1.202,1.263,-.794,.188,paint('#726052'));
  });
}
function verge(c,a,b,n,width,h){
  const g=wallFrame(a,b,0);
  c.detail(batch=>{
    for(let j=0;j<n;j++){
      const [x,,z]=g.point(g.length*(j+.29)/n,0,width*.44*Math.sin(j*7.361));
      const y=c.at(x,z);
      for(let i=0;i<5;i++){
        const phi=j+i*1.2566,l=h*(.411+.589*Math.abs(Math.sin(j*.741+2*i)));
        const dx=.104*Math.sin(phi),dz=.104*Math.cos(phi);
        batch.face([x-dx,y-.039,z-dz],[x+dx,y-.039,z+dz],[x+1.5*dz,y+l,z-1.5*dx],
          paint(['#767436','#839043','#78833d','#5b6831','#858545'][i]));
      }
    }
  });
}

function pickets(c,a,b,color,height,design=false){
  const f=wallFrame(a,b,0),p=f.point,L=f.length;
  const y=u=>c.at(...xz(p(u,0)));
  const tint=paint(color),pieces=Math.ceil(L/1.94);
  for(let i=0;i<pieces;i++){
    const lo=L*i/pieces,r=L*(i+1)/pieces;
    for(const h of [.322,height-.211])beam(c.b,p(lo,y(lo)+h),p(r,y(r)+h),.09,.104,tone(tint,.81));
    block(c.b,f,lo-.044,lo+.051,y(lo)-.124,y(lo)+height+.029,-.06,.047,tint);
  }
  const count=Math.max(1,Math.floor(L/.143));
  for(let i=0;i<count;i++){
    const u=(i+.5)*L/count,h=y(u),top=h+height+.04*Math.sin(i*.37);
    plane(c.b,f,u-.055,u+.055,h+.125,top,.08,i%4?tint:tone(tint,.867));
    c.b.face(p(u-.055,top,.08),p(u+.055,top,.08),p(u,top+.074,.08),tint);
  }
  if(design)for(const t of [.138,.5,.862]){
    const u=t*L,h=y(u)+height*.555;
    const q=(x,z,d=.113)=>p(u+x,h+z,d);
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6,x=Math.cos(angle),z=Math.sin(angle);
      const at=(r,v)=>q((x*r-z*v)*(i%3?1:1.63),z*r+x*v);
      c.b.quad(at(.053,0),at(.258,.117),at(i%3?.391:.52,0),at(.258,-.117),chalk);
    }
    block(c.b,f,u-.094,u+.094,h-.098,h+.098,.118,.169,paint('#b46f55'));
  }
}

function redFence(c){
  const a=[-6560.72,-187.64],b=[-6540.12,-181.427],f=wallFrame(a,b,0),p=f.point;
  const y=u=>c.at(...xz(p(u,0)));
  const gates=[0,2.951,6.727,8.051,11.339,14.69,17.848,f.length];
  for(const [i,u]of gates.entries()){
    const h=y(u);
    block(c.b,f,u-.218,u+.218,h-.19,h+1.998,-.244,.253,paint('#934d38'));
    block(c.b,f,u-.251,u+.251,h+1.878,h+1.918,-.278,.282,paint('#dcb79d'));
    block(c.b,f,u-.267,u+.267,h+1.984,h+2.057,-.286,.292,paint('#bb8e6c'));
    const right=gates[i+1];
    if(!right)continue;
    const gate=i===1||i===2;
    const rise=h+(gate?.047:.255);
    block(c.b,f,u+.118,right-.118,rise,h+1.717,-.011,.089,paint(gate?'#624232':'#963e34'));
    if(!gate)block(c.b,f,u+.136,right-.136,h-.229,rise,-.127,.166,paint('#894a36'));
    c.detail(n=>{
      if(gate)for(let x=u+.323;x<right-.27;x+=.161)plane(n,f,x,x+.025,rise,h+1.708,.112,iron);
      else for(let z=rise+.061;z<h+1.674;z+=.136)plane(n,f,u+.224,right-.222,z,z+.017,.112,paint('#763025'));
      if(i===2)block(n,f,u+.418,u+.861,h+1.28,h+1.363,.087,.151,chalk);
    });
  }
  strip(c,f,2.643,8.188,-9.68,.24,'#aa9f8c');
  strip(c,f,2.613,7.818,.26,3.922,'#a39d8d');
}

function pipe(c,path,size,tint){
  const pts=path.map(([x,z,h])=>pt(c,x,z,h));
  const skin=paint(tint),outer=tone(skin,.68);
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];
    beam(c.b,a,b,size,size,skin);
    const L=Math.hypot(a[0]-b[0],a[2]-b[2]);
    if(L>1.352&&size>.19)c.detail(n=>{
      for(let u=.917;u<L-.1;u+=1.766){
        const q=t=>a.map((v,k)=>v+(b[k]-v)*t/L);
        beam(n,q(u-.041),q(u+.041),size+.038,size+.036,outer);
      }
    });
  }
  for(const [i,[x,z,h]]of path.entries()){
    if(i&&path[i-1][0]===x&&path[i-1][1]===z&&h>path[i-1][2]||i+1<path.length&&path[i+1][0]===x&&path[i+1][1]===z&&h>path[i+1][2])continue;
    beam(c.b,pt(c,x,z,-.142),pt(c,x,z,h-.012),.117,.122,paint('#624332'));
  }
}

export function millYards(cellAt){
  // Heat main raised over the single access lane between Musinskaya 1 and 1А.
  let c=cellAt(-6306,8);
  pipe(c,[[-6306.4,-14.22,2.49],[-6306.6,-4.24,2.47],[-6306.79,3.39,2.41],[-6306.79,3.39,4.778],[-6306.87,12.28,4.778],[-6306.87,12.28,2.498],[-6306.8,21.76,2.537],[-6307.04,30.65,2.512]],.349,'#605b50');
  pickets(c,[-6307.39,-12.07],[-6307.188,-6.416],'#a28d78',1.014);
  pickets(c,[-6307.38,21.25],[-6307.14,28.55],'#8d7d64',1.06);
  pickets(c,[-6375.29,15.37],[-6375.24,31.03],'#917d69',1.16);
  pickets(c,[-6375.21,35.48],[-6375.03,38.74],'#7f725f',1.14);
  pickets(c,[-6375.21,54.84],[-6374.88,75.41],'#908573',1.106);
  woodpile(c,[-6308.19,-11.983],[-6308.09,-8.381]);
  c=cellAt(-6064,-256);
  pickets(c,[-6064.167,-259.327],[-6061.591,-251.43],'#8f8172',1.159);
  c=cellAt(-6153,-180);
  pipe(c,[[-6158.39,-276.29,2.95],[-6158.42,-255.81,2.84],[-6158.42,-255.81,4.821],[-6158.13,-248.79,4.841],[-6157.29,-238.15,4.76]],.293,'#615a4c');
  pipe(c,[[-6149.7,-178.46,2.64],[-6148.54,-166.02,2.641],[-6148.54,-166.02,5.33],[-6147.79,-152.99,5.345],[-6147.92,-146.14,5.24]],.319,'#675f50');
  pipe(c,[[-6142.84,-181.41,3.419],[-6142.66,-164.384,3.419],[-6142.66,-164.384,5.084],[-6141.37,-153.17,5.131],[-6141.16,-147.26,4.98]],.091,'#c49635');
  for(const [x,z]of [[-6184.44,-162.29]]){
    beam(c.b,pt(c,x,z,-.15),pt(c,x,z,1.818),.496,.537,paint('#675340'));
    beam(c.b,pt(c,x,z,1.287),pt(c,x+.496,z,2.12),.28,.269,paint('#74604c'));
  }
  c=cellAt(-6298,-261);
  verge(c,[-6302.31,-286.62],[-6301.74,-266.393],75,1.851,.848);
  verge(c,[-6301.06,-235.88],[-6300.45,-217.59],42,1.624,.479);
  woodpile(c,[-6294.69,-237.59],[-6297.72,-237.539]);
  c=cellAt(-6282,-151);
  pipe(c,[[-6301.36,-178.9,1.266],[-6301.21,-162.25,1.296],[-6301.21,-162.25,4.894],[-6296.07,-149.86,4.91],[-6295.34,-141.337,4.88]],.145,'#776044');
  for(const [a,b] of [
    [[-6297,-149.569],[-6256,-149.66]], [[-6256,-149.66],[-6184,-151.236]],
    [[-6184,-151.236],[-6159,-152.06]], [[-6078,-156.836],[-6042,-158.605]],
    [[-6016,-160.77],[-5984,-163.61]], [[-5984,-163.61],[-5945,-166.92]]
  ]){
    const f=wallFrame(a,b,0);
    for(let u=0;u<f.length;u+=4.44)strip(c,f,u,Math.min(u+4.44,f.length),-.806,.806,'#aaa396',.046);
  }
  c=cellAt(-6596,-185);
  redFence(c);
  pickets(c,[-6600.15,-197.12],[-6592.36,-196.11],'#82735d',1.34);
  pickets(c,[-6584.09,-175.115],[-6579.38,-174.79],'#42715b',1.356);
  pickets(c,[-6634.49,-209.38],[-6630.28,-208.03],'#82745f',1.316);
  pickets(c,[-6629.02,-207.671],[-6614.87,-203.199],'#82745f',1.316);
  verge(c,[-6633.18,-210.39],[-6614.34,-204.77],66,1.083,.61);
  c=cellAt(-6882,-307);
  verge(c,[-6864.84,-210.34],[-6855.16,-204.19],85,3.271,.969);
  verge(c,[-6866.64,-216.79],[-6860.18,-231.716],75,2.732,.759);
  pickets(c,[-6878.987,-308.271],[-6869.5,-304],'#3b7cb1',1.319,true);
  const gate=wallFrame([-6883.933,-310.487],[-6878.987,-308.271],c.at(-6881.46,-309.379));
  block(c.b,gate,0,gate.length,-.116,1.994,-.1,.068,paint('#85442e'));
  block(c.b,gate,gate.length*.5-.021,gate.length*.5+.021,-.041,1.994,.049,.114,dark);
  c.detail(n=>{
    for(let u=.088;u<gate.length;u+=.144)plane(n,gate,u,u+.013,.061,1.916,.074,paint('#673320'));
  });
  for(const t of [.25,.75]){
    const u=t*gate.length;
    plane(c.b,gate,u-.89,u+.89,1.627,1.896,.082,paint('#324739'));
    const p=gate.point;
    for(let k=0;k<8;k++){
      const phi=k*Math.PI/4;
      const at=(r,s)=>p(u+r*Math.cos(phi)-s*Math.sin(phi),.928+r*Math.sin(phi)+s*Math.cos(phi),.117);
      c.b.quad(at(.025,0),at(.175,.076),at(.278,0),at(.175,-.076),chalk);
    }
    for(let k=-2;k<=2;k++)block(c.b,gate,u+k*.302-.023,u+k*.302+.023,1.638,1.889,.083,.106,paint('#bac0a8'));
  }
  strip(c,gate,-.37,gate.length+.178,-7.58,4.672,'#ac9d83');
}
