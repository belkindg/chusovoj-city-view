import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {entry,light,pad,plaque,tone} from './newtown_forms.js';
import {apron,grade,point} from './old_inner_forms.js';
import {P,white,charcoal,front,frame,part,saddle,boards,chevron,pickets,barrier,gate,sheet,fan,stroke,stack} from './city_corner_forms.js';

const sea='#3c806b',ivory=P('#f0efea'),night=P('#333735');
function quoins(c,f,h,ends){
  for(const end of ends){
    const x=end?f.length:0,d=end?-1:1;
    for(let j=0;j<10;j++){
      const b=.242+(h-.29)*j/10,t=.242+(h-.29)*(j+1)/10;
      plane(c.b,f,x-.025*d,x+d*(j%2?.385:.491),b,t,.037,ivory);
    }
  }
}
function boxedLight(c,f,u,y,wide=true){
  const w=wide?1.109:.934,H=1.483;
  light(c,f,u,y,w,H,wide?2:1,Math.round(u*3),ivory,.028);
  const a=u-w/2,r=u+w/2,t=y+H;
  for(const [l,s]of [[a-.139,a+.012],[r-.013,r+.139]])
    block(c.b,f,l,s,y-.115,t+.145,.014,.169,ivory);
  block(c.b,f,a-.143,r+.143,t,t+.143,.021,.184,ivory);
  block(c.b,f,a-.152,r+.152,y-.12,y+.012,.026,.223,ivory);
  if(wide)plane(c.b,f,u+.012,r-.06,y+.677,y+.712,.13,ivory);
  else{
    block(c.b,f,a-.197,r+.197,t+.118,t+.196,.019,.212,ivory);
    block(c.b,f,a-.145,r+.145,y-.165,y-.087,.01,.165,P('#dbd6c9'));
  }
}
function upperLight(c,s,u,y,w,panes,trim){
  plane(c.b,s,u-w/2,u+w/2,y,y+.31,.105,P(trim));
  for(let i=0;i<panes;i++){
    const x=u-w/2+i*w/panes;
    plane(c.b,s,x+.052,x+w/panes-.025,y+.054,y+.246,.123,P(i%2?'#3c4d46':'#293f3e'));
  }
}
function verandah(c,f,u,y,w,H,trim,arched){
  const l=u-w/2,r=u+w/2,t=y+H;
  plane(c.b,f,l,r,y,t,.065,P(trim));
  const a=l+.137,s=r-.137,n=arched?3:4;
  for(let j=0;j<n;j++){
    const x=a+j*(s-a)/n,q=x+(s-a)/n-.043;
    plane(c.b,f,x,q,y+.139,t-.143,.095,P(j%2?'#9a9990':'#918f86'));
    if(arched){
      for(const p of [x,q])stroke(c.b,f,[p,t-.768],[(x+q)/2,t-.543],.035,.118,trim);
      plane(c.b,f,(x+q)/2-.014,(x+q)/2+.014,t-.492,t-.119,.122,P(trim));
      plane(c.b,f,x,q,t-.8,t-.765,.122,P(trim));
    }else plane(c.b,f,x,q,y+.354,y+.391,.122,P(trim));
  }
  plane(c.b,f,a-.03,s+.03,t-.547,t-.475,.123,P(trim));
  block(c.b,f,l-.041,r+.041,y-.038,y+.086,.032,.17,P(trim));
}
function cornice(c,sides,h,w,rise,fill,edge,frontage,roof,L){
  const [a,b,,e]=sides;
  saddle(c,a,L,h,rise,roof,fill,{over:.376,rake:.393,edge,pitch:frontage?.173:.291});
  for(const side of [a,b,e])block(c.b,side,-.202,side.length+.2,h-.281,h-.125,-.039,.264,P(edge));
  for(const end of [a,sides[2]]){
    const x=w/2;
    chevron(c,end,0,w,h,rise,fill);
    fan(c,end,x,h+.868,frontage?.545:.502,frontage?'#5b9488':'#2d6757','#263d40',true);
    const lip=frontage?P('#62958a'):P('#a86655');
    c.b.quad(end.point(-.163,h+.071,.027),end.point(w+.163,h+.071,.027),
      end.point(w+.163,h-.142,.335),end.point(-.163,h-.142,.335),lip);
    c.detail(batch=>{
      for(let s=.195;s<w;s+=.454)
        beam(batch,end.point(s,h+.087,.021),end.point(s-.046,h-.129,.35),.016,.023,tone(lip,.63));
      for(const j of [-1,1]){
        const A=end.point(x,h+rise,.434),B=end.point(x+j*(x+.24),h-.208,.434);
        beam(batch,A,B,.072,.096,P(edge));
      }
      block(batch,end,x-.04,x+.04,h+rise-.248,h+rise+.059,.396,.478,P(edge));
    });
  }
}
function screen(c,f){
  const h=1.418,n=4,t=f.length/n;
  for(let i=0;i<=n;i++){
    const x=i*t,y=grade(c,f,x);
    block(c.b,f,x-.047,x+.047,y-.153,y+h+.041,-.047,.047,night);
    for(let j=0;j<4;j++){
      const tip=q=>f.point(x+(q<2?.097:-.097),y+h+.033,q===1||q===2?.097:-.097);
      c.b.face(tip(j),tip((j+1)%4),f.point(x,y+h+.177),night);
    }
    if(i){
      const v=grade(c,f,x-t);
      for(let q of [.087,h])beam(c.b,f.point(x,y+q),f.point(x-t,v+q),.044,.048,night);
      c.detail(b=>{
        for(let sign of [1,-1]){
          for(let s=-h;s<t;s+=.138){
            const l=Math.max(s,0),r=Math.min(s+h-.1,t);
            if(r<=l+.02)continue;
            const p=k=>[x-t+k,v+(y-v)*k/t+.062+(sign>0?k-s:h-.113-k+s)];
            stroke(b,f,p(l),p(r),.01,0,night);
          }
        }
      });
    }
  }
  barrier(c,f);
}
function gardenGate(c,f,h,fill,parts=2){
  sheet(c,f,h,fill,parts);
  const span=f.length/parts;
  for(let j=0;j<parts;j++){
    const u=j*span;
    const y=Math.max(...[u,u+span/2,u+span].map(t=>grade(c,f,t)));
    block(c.b,f,u-.045,u+.045,y-.156,y+h+.067,-.073,.08,night);
    for(let k of [.238,.756])for(let [x,s] of [[u,1],[u+span,-1]]){
      const t=y+k*h;
      plane(c.b,f,x,x+s*.249,t-.024,t+.024,.09,night);
      c.b.face(f.point(x+s*.187,t-.079,.096),f.point(x+s*.187,t+.079,.096),f.point(x+s*.295,t,.096),night);
    }
  }
}

// The two houses on this street share plaster rustication. No. 7 has the
// weathered roof, stepped glazing and chevron garage doors on the long wing.
export function sosnovaya7(c,ring){
  const f=front(c,ring,3),w=8.02,L=9.617,h=3.63;
  const home=part(c,f,.018,w+.018,0,-L,h,'#676568',{band:.243,plinth:'#dbdcda'});
  const [a,,d,e]=home;
  cornice(c,home,h,w,2.967,'#803f42','#603334',true,'#907e6c',L);
  for(const s of [a,e,d])quoins(c,s,h,[0,1]);
  for(const u of [1.861,4.066,6.215])boxedLight(c,a,u,.917);
  boxedLight(c,e,2.65,.91);
  plane(c.b,e,6.196,7.802,.833,2.571,.033,ivory);
  for(const u of [1.722,4.262,6.412])boxedLight(c,d,u,.943);
  stack(c,a,5.762,-6.286,4.301,6.263,.072);
  const [v,left,rear]=part(c,f,w+.018,19.68,-.404,-9.579,2.339,'#803a3e',
    {pitch:[1.093,3,'#805d51'],band:.196});
  boards(c,v,0,v.length,.198,3.382,'#803a3e',.161,.026,2.282);
  boards(c,left,0,left.length,.203,2.296,'#814b3d',.198,.025);
  verandah(c,v,1.453,1.022,2.142,1.656,sea,true);
  entry(c,v,3.67,.144,.984,2.006,'#773832',.031,false);
  upperLight(c,v,3.67,2.274,1.147,3,sea);
  const t=gate(c,v,5.929,2.568,2.259,'#783836',7.9);
  upperLight(c,v,5.929,t+.125,2.703,7,sea);
  c.detail(b=>{
    for(const u of [5.282,6.573]){
      for(let j=0;j<9;j++)for(const s of [-1,1]){
        const y=t-.429-.189*j;
        stroke(b,v,[u,y],[u+s*.587,y+.31],.017,.117,'#562f2d');
      }
    }
  });
  light(c,v,10.31,.631,1.459,1.404,3,4,'#856048',.026,true);
  plaque(c,v,2.898,2.751,.132,'7  СОСНОВАЯ',1.091,.237,'#38735b');
  entry(c,left,5.526,.129,.929,1.911,'#62352d',.022,false);
  light(c,rear,3.467,.907,1.512,1.019,3,2,'#828773');
  light(c,rear,7.916,.907,1.512,1.019,3,4,'#868975');
  const fence=frame(f,[-.447,6.989],[10.429,6.662]);
  screen(c,fence);
  pickets(c,frame(f,[10.429,6.662],[8.379,.011]),1.367,'#9c543f',.142,.125);
  gardenGate(c,frame(f,[10.429,6.662],[15.696,6.588]),1.423,'#9d523b',3);
  for(const x of [13.063,14.739]){
    const track=[[x-.237,7.486],[x+.237,7.486],[x+.081,11.928],[x-.486,11.928]];
    pad(c,track.map(q=>point(f,...q)),'#aa977c',.072);
  }
}

// The old outline of the outbuilding extends over the UAZ driveway. The
// satellite view and both street views put its slatted end east of the gate.
export function sevenWoodStore(c,ring){
  const f=front(c,ring,2);
  const [wall,slats,,side]=part(c,f,5.236,10.303,.016,-4.494,1.477,'#4e3b30',
    {pitch:[.252,2,'#675542',.218],band:.086});
  for(let i=0;i<10;i++){
    const x=i*wall.length/10;
    block(c.b,wall,x+.063,x+.098,.07,1.401,-.015,.067,P('#544234'));
  }
  for(const s of [wall,slats,side])for(let j=0;j<8;j++)
    plane(c.b,s,0,s.length,.146+j*.157,.249+j*.157,.097,P(j%2?'#6a503c':'#594838'));
  for(const x of [.08,1.551,2.96,4.939])block(c.b,wall,x-.059,x+.059,grade(c,wall,x)-.118,1.481,.075,.149,P('#5d4b3c'));
  plane(c.b,wall,1.613,2.89,.047,1.301,.153,P('#46372d'));
  block(c.b,wall,1.519,2.99,1.305,1.408,.071,.239,P('#736351'));
  pickets(c,frame(f,[10.264,0],[17.034,.237]),1.18,'#79624c',.145,.099);
}

// No. 5 has a brighter sheet roof, deeper corner casing, green transom,
// small enamel number and a detached timber garage by the road.
export function sosnovaya5(c,ring){
  const f=front(c,ring,3),w=7.247,L=9.342,h=3.689;
  const home=part(c,f,0,w,0,-L,h,'#575658',{band:.258,plinth:'#deddd9'});
  const [a,,b,e]=home;
  cornice(c,home,h,w,2.934,'#984940','#70322b',false,'#c4c8c7',L);
  for(const s of [a,b,e])quoins(c,s,h,[0,1]);
  for(const u of [1.514,3.617,5.728])boxedLight(c,a,u,.938,false);
  for(const u of [1.981,5.488])boxedLight(c,e,u,.98,false);
  for(const u of [1.59,4.988])boxedLight(c,b,u,.966,false);
  plane(c.b,e,6.504,7.928,.831,2.581,.037,ivory);
  for(const [u,y] of [[7.231,1.703],[7.231,1.904]]){
    const X=y>1.74?.214:.531;
    for(let j of [1,-1])for(let k of [1,-1])stroke(c.b,e,[u,y+j*X],[u+k*X,y],.024,.053,'#b5ab9f');
  }
  const [v,left,rear]=part(c,f,w,12.565,-.182,-9.371,2.581,'#8a4236',{pitch:[.837,3,'#836051'],band:.174});
  boards(c,v,0,v.length,.188,3.346,'#893e3b',.168,.016,2.522);
  verandah(c,v,1.114,1.087,1.661,1.383,'#277758',false);
  entry(c,v,3.317,.117,.951,2.017,'#71352f',.024,false);
  upperLight(c,v,3.317,2.264,1.095,2,'#397959');
  plaque(c,v,2.451,2.467,.135,'5',.389,.369,'#32648b');
  beam(c.b,v.point(.78,grade(c,v,.78,.466),.466),v.point(.78,4.541,.466),.055,.056,P('#a9946b'));
  for(const y of [3.806,4.283])block(c.b,v,.519,1.021,y,y+.041,.447,.481,charcoal);
  boards(c,left,0,left.length,.182,2.511,'#8a4536',.203);
  light(c,left,4.136,.872,1.197,1.332,2,3,'#817762',.02);
  light(c,rear,2.659,1.153,1.419,.915,3,2,'#57735a');
  pickets(c,frame(f,[-2.65,6.942],[5.93,6.784]),1.393,'#886e54',.149,.083,false);
  pickets(c,frame(f,[5.93,6.784],[5.624,.024]),1.335,'#775d49',.143,.09,false);
  gardenGate(c,frame(f,[5.93,6.784],[8.453,6.713]),1.416,'#915042',2);
  apron(c,v,2.709,3.954,2.818,'#95846b');
}
export function fiveGarage(c,ring){
  const f=front(c,ring,2),w=4.033;
  const [a,b,,e]=part(c,f,.012,w,0,-6.744,2.476,'#78614e',{pitch:[.162,0,'#696257'],band:.09});
  for(const s of [a,b,e]){
    boards(c,s,0,s.length,.094,2.466,'#77614e',.191,.022);
    if(s!==a)block(c.b,s,0,s.length,1.356,1.444,.01,.077,P('#9c846a'));
  }
  const top=gate(c,a,1.996,2.974,2.167,'#a39e90',2.775);
  block(c.b,a,.044,3.963,top+.116,2.572,.031,.137,P('#775140'));
  c.detail(b=>{
    for(let j=0;j<9;j++){
      const y=top-.202-j*.225;
      plane(b,a,.531,3.462,y,y+.021,.138,P('#75624e'));
      const x=1.348+.807*Math.sin(2.8*j);
      plane(b,a,x,x+.432,y+.029,y+.051,.139,P('#88563d'));
    }
    for(const x of [.373,3.606])block(b,a,x-.055,x+.055,grade(c,a,x)-.137,top+.09,.036,.123,P('#846953'));
  });
  plane(c.b,e,3.793,4.69,.942,1.633,.058,P('#966747'));
  plane(c.b,e,4.208,4.254,.932,1.631,.07,charcoal);
}

