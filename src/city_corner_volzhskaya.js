import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {entry,gable,light,mix,plaque,shaft,tone} from './newtown_forms.js';
import {grade,strip} from './old_inner_forms.js';
import {P,charcoal,front,base,frame,part,boards,chevron,saddle,pickets,gate,sheet,stack,stroke} from './city_corner_forms.js';

const bottle='#416d5e',greyGreen='#679083';

function stripedGarage(c,f){
  // The long masonry wall runs along the road. The steel doors face east,
  // into the gap in front of the neighbouring log store.
  const [a,end,,b]=part(c,f,-.02,6.62,-2.384,-6.62,2.59,'#c2b9aa',
    {mat:'brick',band:.17,pitch:[.158,0,'#71644f',.23]});
  for(const s of [a,b,end]){
    for(const y of [1.52,1.97])plane(c.b,s,0,s.length,y,y+.082,.016,P('#9e523b'));
    c.detail(batch=>{
      for(let j=0;j<7;j++){
        const h=1.186+j*.202;
        plane(batch,s,0,s.length,h,h+.02,.024,P('#776e62'));
        for(let x=.23*(j%2);x<s.length-.03;x+=.462)
          plane(batch,s,x,x+.016,h,h+.201,.026,P('#887f73'));
      }
    });
  }
  gate(c,end,2.028,3.092,2.344,'#6c5146',3.91,true);
  c.detail(batch=>{
    for(let j=0;j<34;j++){
      const x=.63+j*.082,t=.31+.13*Math.cos(j*8);
      const low=grade(c,end,x)+.16;
      plane(batch,end,x,x+.069,low,low+t,.116,P(j%3?'#79564a':'#5e4c41'));
      plane(batch,end,x,x+.039,low+1.996-t*.45,low+2.055,.115,P('#705145'));
    }
    for(let j=0;j<8;j++){
      const x=.19+j*.833;
      block(batch,a,x-.067,x+.067,2.408,2.573,-.022,.239,P('#5d4939'));
    }
  });
  sheet(c,frame(f,[-3.739,-2.387],[-.022,-2.384]),1.647,'#87413b',2);
}
function logStore(c,f){
  const [wall,e,,w]=part(c,f,10.66,13.65,-5.65,-11.73,1.881,'#655344',{band:.124,pitch:[.27,2,'#685b4e']});
  for(const s of [wall,e,w]){
    for(let j=0;j<9;j++){
      const y=.158+j*.186,over=j%2?.095:.052;
      block(c.b,s,-over,s.length+over,y,y+.177,-.008,.049,P(j%2?'#736252':'#665647'));
      plane(c.b,s,0,s.length,y,y+.018,.058,charcoal);
    }
  }
  c.detail(b=>{
    for(let i=0;i<9;i++){
      const x=.14+i*.337,d=.22*Math.sin(i*7.9);
      b.quad(wall.point(x-.14,1.914,.29+d),wall.point(x+.14,1.914,.29+d),
        wall.point(x+.14,2.015,-1.89),wall.point(x-.14,2.015,-1.89),P(i%2?'#726355':'#827465'));
    }
  });
}
export function riversideHouse(c,ring){
  const f=front(c,ring,4),h=3.169;
  const [a,b,d,e]=part(c,f,-.162,6.479,-7.799,-17.619,h,'#dbd4c2',{band:.39,plinth:'#847b6c'});
  // Hipped brown roof and brick chimney belong to the white house behind
  // the garage. The red roof visible above it belongs to the next plot.
  gable(c,strip(f,-.162,6.479,-7.799,-17.619),base(f),h,2.04,'#874635','#784536',1,2.95,.34);
  shaft(c,a,3.291,4.48,.596,1.058,-4.77,'#974d3c');
  light(c,a,2.017,1.26,1.02,1.093,2,0,'#bcaf98');
  entry(c,b,1.598,.198,.933,1.966,'#68503e',0,false);
  for(const u of [4.481,7.14])light(c,b,u,1.104,.967,1.231,2,1,'#9d8b76');
  for(const u of [1.69,4.748])light(c,d,u,1.056,1.23,1.348,2,0,'#c1b6a4',0,true);
  light(c,e,3.033,1.11,1.166,1.29,2,2,'#bfb09b');
  stripedGarage(c,f);
  logStore(c,f);
  pickets(c,frame(f,[6.589,-6.62],[9.389,-5.916]),1.72,'#746451',.163,.158,false);
  sheet(c,frame(f,[9.389,-5.916],[10.66,-5.65]),1.705,'#8b4938');
}

function gambrel(c,a){
  const w=a.length,m=w/2,h=2.93,breakY=5.243,peak=7.093,length=7.058;
  const l=.686,r=w-l;
  const profile=[[-.19,h-.107],[l,breakY],[m,peak],[r,breakY],[w+.19,h-.107]];
  for(let j=1;j<profile.length;j++){
    const [p,q]=profile.slice(j-1,j+1),u=a.point(...p,.259),v=a.point(...q,.259);
    const s=a.point(...p,-length-.22),t=a.point(...q,-length-.22);
    c.b.quad(u,v,t,s,P(j===1||j===4?'#a6a6a3':'#9b968c'));
    beam(c.b,u,v,.123,.151,P('#5f554e'));
    beam(c.b,s,t,.123,.151,P('#675945'));
    beam(c.b,u,s,.11,.112,P(j===1?'#524d44':'#756756'));
    c.detail(b=>{
      const lift=([x,y,z])=>[x,y+.013,z];
      for(let i=1;i<13;i++){
        const k=i/13;
        b.quad(...[mix(u,s,k),mix(u,s,k+.0026),mix(v,t,k+.0026),mix(v,t,k)].map(lift),P('#827b6f'));
      }
      for(const k of [.336,.674])
        b.quad(...[mix(u,v,k),mix(u,v,k+.007),mix(s,t,k+.007),mix(s,t,k)].map(lift),P('#796e62'));
      for(const k of [.088,.28,.63,.85]){
        const A=mix(u,s,k),B=mix(v,t,k),D=mix(u,s,k+.079),E=mix(v,t,k+.079);
        b.quad(...[mix(A,B,.782),mix(A,B,.967),mix(D,E,.943),mix(D,E,.808)].map(lift),P(j%2?'#938b81':'#978a7c'));
      }
    });
  }
  beam(c.b,a.point(w+.19,h-.107,.287),a.point(w+.19,h-.107,-length-.235),.126,.142,charcoal);
  for(const d of [.004,-length]){
    c.b.face(a.point(l,breakY,d),a.point(r,breakY,d),a.point(m,peak,d),P('#696260'));
    if(d<0)c.b.quad(a.point(0,h-.014,d),a.point(w,h-.014,d),a.point(r,breakY,d),a.point(l,breakY,d),P('#69615a'));
    for(const [u,q] of [[0,l],[w,r]])
      c.b.face(a.point(u,h-.034,d),a.point(q,h-.034,d),a.point(q,breakY,d),P('#58514c'));
  }
  chevron(c,a,l,r,breakY,peak-breakY,'#807571');
  // Full-depth loggia with return walls, ceiling, handrail and door behind it.
  const rear=-1.228;
  for(const y of [h,breakY]){
    block(c.b,a,l,r,y-.123,y,rear,.134,P(y===h?'#775743':'#a89b85'));
  }
  for(const [u,q] of [[0,l],[w,r]]){
    block(c.b,a,q-.046,q+.046,h,breakY-.11,rear,.041,P(bottle));
    c.b.quad(a.point(u,h),a.point(q,breakY),a.point(q,breakY,rear),a.point(u,h,rear),P('#605951'));
  }
  plane(c.b,a,l,r,h-.013,breakY,rear,P('#47695c'));
  boards(c,a,l,r,h,breakY-.106,'#47695c',.186,rear+.015);
  light(c,a,l+1.052,h+.054,.813,1.956,1,2,'#dcd4c6',rear+.02);
  plane(c.b,a,l,r,h,h+.953,.113,P(greyGreen));
  boards(c,a,l,r,h,h+.953,greyGreen,.139,.127);
  block(c.b,a,l-.041,r+.041,h+.911,h+.98,.059,.167,P('#537868'));
  stack(c,a,.924,-3.114,4.327,5.891,.085);
  stack(c,a,4.219,-5.453,5.076,6.371,.091);
}
function archedCover(c,f,h,rise,fill){
  const p=(u,k)=>f.point(u,h+rise*Math.sin(Math.PI*k/9),-.476+.929*k/9);
  for(let j=0;j<9;j++){
    c.b.quad(p(0,j),p(f.length,j),p(f.length,j+1),p(0,j+1),tone(fill,1+.074*Math.sin(j*6.64)));
  }
  for(const x of [.076,f.length-.076])
    block(c.b,f,x-.033,x+.033,grade(c,f,x)-.148,h+rise,-.029,.065,P('#684931'));
}
function wicket(c,a){
  const door=frame(a,[1.957,5.059],[3.035,4.847]),gateSide=frame(a,[3.035,4.847],[5.675,4.323]);
  const h=1.815;
  sheet(c,door,h,'#98a997');
  const y=Math.max(grade(c,door,0),grade(c,door,door.length));
  archedCover(c,door,h+y+.052,.173,'#88452d');
  plaque(c,door,.527,y+1.479,.084,'17А',.421,.212,'#98a997','#512e27');
  sheet(c,gateSide,1.638,'#8b7453',2);
  archedCover(c,gateSide,1.665+grade(c,gateSide,gateSide.length*.49),.164,'#918879');
  c.detail(b=>{
    for(const t of [.633,1.007,1.403])for(let i=0;i<14;i++){
      const x=i*gateSide.length/14,d=grade(c,gateSide,x);
      stroke(b,gateSide,[x,t+d-.077],[x+.112,t+d],.039,.092,'#bdad95');
      stroke(b,gateSide,[x+.112,t+d],[x,t+d+.077],.039,.092,'#bdad95');
    }
  });
  pickets(c,frame(a,[-.164,2.896],[1.957,5.059]),1.61,'#767052',.191,.11);
  pickets(c,frame(a,[5.675,4.323],[13.24,2.93]),1.385,'#74604c',.178,.109);
}
export function atticHouse(c,ring){
  const f=front(c,ring,1),w=5.594,h=2.931,L=7.058;
  const [a,e,b]=part(c,f,0,w,0,-L,h,'#dbd0bc',{band:.29});
  plane(c.b,a,0,w,.28,h,.012,P(bottle));
  boards(c,a,0,w,.283,h,bottle,.15,.025);
  light(c,a,2.114,.86,.93,1.408,1,1,'#d5cebf',.03);
  light(c,e,2.292,1.194,.899,1.194,1,4,'#c3b79e');
  gambrel(c,a);
  light(c,b,2.669,3.372,1.168,1.313,2,0,'#a38d70');
  const [porch]=part(c,f,3.117,w,2.598,0,2.23,'#baa996',{mat:'brick',band:.199});
  saddle(c,porch,2.598,2.23,1.068,'#777168','#686059',{over:.193,rake:.218,pitch:.141,edge:'#435348'});
  chevron(c,porch,0,porch.length,2.23,1.068,'#776f66');
  entry(c,porch,1.233,.178,.906,1.798,'#b4aea3',0,false);
  const [garage]=part(c,f,-4.364,-.021,2.896,-5.061,2.545,'#649086',{pitch:[.402,1,'#75644c',.139]});
  gate(c,garage,2.39,3.438,2.289,'#688e86',2.75);
  for(let j=0;j<14;j++)plane(c.b,garage,.053,.536,1.942+.032*j,1.958+.032*j,.012,P('#465d53'));
  const [,,rear]=part(c,f,.033,w,-L,-8.852,2.495,'#b9ad94',{pitch:[.253,0,'#7d7465']});
  entry(c,rear,1.489,.126,.897,1.818,'#79624a',0,false);
  light(c,rear,3.792,1.049,1.132,.61,2,2,'#958873');
  wicket(c,a);
}

