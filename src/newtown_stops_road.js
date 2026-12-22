import {block,plane,wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint} from './newtown_forms.js';
import {plate,post} from './newtown_stops_boards.js';
import {roadFrame,ground,located,turn,reverse,grade,paving,rail,barrier,xy,iron,steel,light,dark} from './newtown_stops_kit.js';

const finish=paint('#d3cdbc'),ochre=paint('#ceab56'),charcoal=paint('#2d3639');
const slats=paint('#b58360'),green=paint('#596943');
const flower=[paint('#de706e'),paint('#c65778'),paint('#e0a3aa'),paint('#f2ded4')];

// The side carriageway on Мира leaves a paved refuge in front of the
// kiosks. Follow the ground, rounding the exposed corners and dipping
// towards each of the three crossing approaches.
function refuge(c,f){
  const b=c.paving,stone=[paint('#a7a296'),paint('#a8a59a'),paint('#a4a298')];
  // Distances between the two radiused kerbs in the local street frame.
  const ends=[[3.59,5.93,19.64],[3.7,5.1,20.47],[4,4.46,21.11],[4.5,3.92,21.65],
    [5,3.63,21.93],[5.5,3.47,22.07],[6,3.42,22.12]];
  for(let j=1;j<=19;j++){
    const d=6+j*.94;
    ends.push([d,d<17.5?3.493-.0135*d:3.256-.026*(d-17.5),22.16-.006*d]);
  }
  const row=(i,j)=>{
    const [d,a,r]=ends[j],u=a+(r-a)*i/21;
    const dip=Math.max(0,1-Math.min(i,21-i,d-3.59)*.53);
    return grade(c,f,u,d,.204-.089*dip*dip);
  };
  function skirt(a,b1){
    const low=([x,y,z])=>[x,y-.302,z];
    b.quad(a,low(a),low(b1),b1,stone[2]);
  }
  let prev;
  for(let i=0;i<=21;i++){
    const next=Array.from({length:ends.length},(_,j)=>row(i,j));
    if(i)for(let j=1;j<ends.length;j++){
      b.quad(prev[j-1],next[j-1],next[j],prev[j],stone[(Math.floor(i/3)+Math.floor(j/3))%3]);
      if(i===1)skirt(prev[j],prev[j-1]);
      if(i===21)skirt(next[j-1],next[j]);
      if(j===1)skirt(prev[0],next[0]);
      if(j===ends.length-1)skirt(next[j],prev[j]);
    }
    prev=next;
  }
}

// A low steel railing with red planter boxes on the shop side of the
// pedestrian refuge at Мира / 50 лет ВЛКСМ (Yandex 15 August 2025).
function corner(c){
  const f=roadFrame(7.6,2254.8,75.8);
  refuge(c,f);
  // The break between the second and third uprights is the walk from
  // Мира. The longitudinal railing remains on the kerb side of it.
  const path=[[4.93,10.26],[4.93,8.4],[4.98,5.97],[5.57,5.16],[6.39,4.76],[7.61,4.76],[9.54,4.76],[11.97,4.76]];
  for(let i=0;i<path.length;i++){
    const [u,d]=path[i];
    beam(c.b,grade(c,f,u,d,-.08),grade(c,f,u,d,1.106),.055,.055,steel);
    if(i&&i!==2){
      const [x,v]=path[i-1];
      const segment=wallFrame(xy(f,u,d),xy(f,x,v),0);
      barrier(c,segment,0,segment.length,-.028,.028);
      for(const y of [.537,1.054])beam(c.b,grade(c,f,u,d,y),grade(c,f,x,v,y),.047,.046,light);
    }
  }
  // Pots stay entirely inside the corner, clear of both sloped approaches.
  for(const [n,[u,d]] of [[5.75,9.58],[7.42,5.62],[10.49,5.62],[10.07,10.67]].entries()){
    const m=located(f,u,d,ground(c,f,u,d));
    block(c.b,m,-.347,.347,-.08,.289,-.334,.334,steel);
    block(c.b,m,-.397,.397,.26,.713,-.38,.38,paint('#824337'));
    block(c.b,m,-.426,.426,.693,.746,-.404,.404,slats);
    block(c.b,m,-.361,.361,.734,.766,-.345,.345,green);
    barrier(c,f,u-.391,u+.391,d-.375,d+.375);
    c.detail(b=>{
      for(const h of [.302,.447,.592])block(b,m,-.405,.405,h,h+.021,-.389,.389,slats);
      for(let i=0;i<12;i++){
        const r=.104+.225*(i%3)/2,a=n*.74+i*2.4;
        const [x,y,z]=m.point(r*Math.cos(a),.76,r*Math.sin(a));
        const h=.161+.059*Math.sin(i*2+n),petal=flower[(n+i)%4];
        shell(b,x,z,y-.02,y+h,.142,.109,green,6);
        shell(b,x,z,y+h-.024,y+h+.047,.132,.076,green,6);
        for(let j=0;j<4;j++){
          const x1=x+.046*Math.cos(a+j*1.571),z1=z+.046*Math.sin(a+j*1.571);
          shell(b,x1,z1,y+h+.017,y+h+.065,.024,.041,petal,5);
          shell(b,x1,z1,y+h+.065,y+h+.078,.041,0,petal,5);
        }
      }
    });
  }
}

function lamp(b,f,u,y,color){
  const p=(a,d)=>f.point(u+.131*Math.sin(a),y+.131*Math.cos(a),d);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,v=a+Math.PI/6;
    b.face(f.point(u,y,.356),p(a,.331),p(v,.331),color);
    // A short visor covers the upper part of each signal lens.
    if(Math.cos(a+.26)>-.26)b.quad(p(a,.315),p(v,.315),p(v,.454),p(a,.454),dark);
  }
}

function signal(c,a,sign,greenLight){
  const b=c.b,x=.241;
  for(const h of [3.43,4.46])beam(b,a.point(0,h),a.point(x,h,.14),.051,.052,iron);
  block(b,a,x-.191,x+.191,3.299,4.579,.097,.314,charcoal);
  for(const [j,color]of [greenLight?'#593736':'#f65147','#62533b',greenLight?'#78edb1':'#31493e'].entries()){
    lamp(b,a,x,4.333-j*.394,paint(color));
  }
  plate(c,a,0,4.977,sign,greenLight?'priority':'yield',.703,.712);
  plate(c,a,0,2.126,sign,'СТОП',.708,.245);
}
function footSignal(c,a,sign,walk){
  // This housing faces across the road on its own bracket, beyond the
  // edge of the crossing board mounted on the same mast.
  for(const y of [2.348,2.916])beam(c.b,a.point(0,y),a.point(0,y,.551),.041,.043,iron);
  a=located(a,0,.458,a.point(0,0)[1]);
  block(c.b,a,-.173,.173,2.289,2.972,.058,.234,charcoal);
  for(const [h,active]of [[2.459,walk],[2.797,!walk]]){
    block(c.b,a,-.175,.175,h+.143,h+.177,.22,.411,iron);
    if(active)sign(a,0,h,.246,walk?'go':'wait',.304,.304);
    else plane(c.b,a,-.169,.169,h-.15,h+.141,.246,dark);
  }
}

function school(c,f,w,passage,sign){
  // One-way carriageways. The high plate spans only the traffic lane.
  const u=-passage/2-(f.nx>0?1.32:.49),d=-w/2-1.48,y=ground(c,f,u,d);
  const a=turn(f,u,d,-1,y);
  beam(c.b,grade(c,f,u,d,-.115),a.point(0,6.326),.125,.132,steel);
  for(const [h,k,r,t]of [[2.65,'cross',.884,.884],[3.513,'arrow',.691,.691],[4.092,'100 м',.633,.217],[4.814,'children',.992,.992]])
    plate(c,a,0,h,sign,k,r,t);
  beam(c.b,a.point(-.069,6.234),a.point(3.797,6.234),.116,.138,steel);
  beam(c.b,a.point(0,5.59),a.point(1.77,6.225),.072,.072,steel);
  plate(c,a,3.41,6.021,sign,'cross',.895,.895);
  post(c,f,passage/2+.32,w/2+1.37,-1,sign,'reverse');
  // Interrupted protection at the two sides of the walk. The service
  // entrance on the school side remains open.
  for(const s of [-1,1]){
    const q=s*(w/2+.55);
    if(f.nx<0&&s<0)rail(c,f,-10.69,-passage/2-.41,q,.8,.14);
    else rail(c,f,-14.39,-passage/2-.45,q,.8,.14);
    rail(c,f,passage/2+.42,12.62,q,.8,.14);
  }
}
function stripes(c,f,width,passage){
  const span=width-.56,n=2*Math.floor(span/.89)+1,dy=span/n;
  for(let j=0;j<n;j++){
    const d=-span/2+j*dy;
    paving(c,f,-passage/2,passage/2,d+.022,d+dy-.022,j%2?finish:ochre,.089,false,.74);
  }
}

// Low, worn speed cushions visible by the school, the blue shelter at
// Юности and the southern end of the Монетка parking area.
function hump(c,f,half){
  const colour=paint('#64635e'),n=Math.round((half-.24)/.295);
  const pitch=(half-.24)/n;
  const p=(u,v)=>grade(c,f,u,v,.039+.111*(1-(u/.967)**2));
  const offsets=[-.967,-.716,-.428,0,.428,.716,.967];
  for(let i=1;i<offsets.length;i++){
    const u=offsets[i-1],v=offsets[i];
    for(let j=-n;j<n;j++){
      const d=j*pitch,q=d+pitch;
      const marked=i===2&&!(j%2)||i===5&&j%2;
      c.paving.quad(p(u,d),p(v,d),p(v,q),p(u,q),marked?finish:colour);
      if(j===-n||j===n-1){
        const x=j<0?d:q;
        c.paving.quad(p(u,x),p(v,x),grade(c,f,v,x,.038),grade(c,f,u,x,.038),colour);
      }
    }
  }
}

export function crossings(cellAt,rows,sign){
  for(const [x,z,h,w,t,kind='']of rows){
    const c=cellAt(x,z),f=roadFrame(x,z,h);
    stripes(c,f,w,t);
    if(kind==='school'){
      school(c,f,w,t,sign);
      continue;
    }
    for(const s of [-1,1]){
      const u=s*(t/2+.26),d=s*(w/2+(kind==='fuel'&&s<0?.69:1.48));
      const atSignal=kind.startsWith('central');
      const a=post(c,f,u,d,s,sign,'cross',.832,.832,atSignal?2.744:2.702);
      plate(c,turn(f,u,d,-s,ground(c,f,u,d)),0,atSignal?2.744:2.702,sign,'reverse',.832,.832);
      if(kind==='high'&&s<0){
        // Коммунистическая, opposite the row of shops. One cantilever
        // on the west side carries the duplicate above the traffic lane.
        beam(c.b,a.point(0,.166),a.point(0,6.194),.112,.119,steel);
        beam(c.b,a.point(-.092,6.13),a.point(3.738,6.13),.104,.112,steel);
        beam(c.b,a.point(0,5.573),a.point(1.59,6.13),.061,.064,steel);
        plate(c,a,3.226,6.003,sign,'cross',.985,.985);
      }
      if(!atSignal)continue;
      const y=ground(c,f,u,d);
      const mira=kind!=='centralS';
      // Мира has the green phase. The transverse walk opens on the other axis.
      if(kind==='centralS'&&s===1||kind==='centralE'&&s===-1||kind==='centralW'&&s===1){
        beam(c.b,a.point(0,2.76),a.point(0,5.017),.091,.091,steel);
        signal(c,a,sign,mira);
      }
      footSignal(c,s<0?located(f,u,d,y):reverse(f,u,d,y),sign,!mira);
    }
  }
  // The north approach has a traffic signal, with no zebra in the junction.
  const c=cellAt(7.6,2254.8),f=roadFrame(7.6,2254.8,75.8);
  const u=-10.376,d=-5.34,y=ground(c,f,u,d),a=turn(f,u,d,-1,y);
  beam(c.b,a.point(0,-.09),a.point(0,5.02),.098,.098,steel);
  signal(c,a,sign,false);
  corner(c);
  // Небольшие указатели у «Монетки», дворового съезда и поворота на Сивкова.
  for(const [x,z,h,s,k]of [[168.27,2833.24,75.7,1,'P'],[177.5,2869.6,75.7,1,'hump'],
    [186.26,2889.72,75.7,1,'give'],[232.038,3072.31,74.5,1,'40']]){
    const site=cellAt(x,z),a=post(site,roadFrame(x,z,h),0,0,s,sign,k,.686,.686);
    if(k==='hump')plate(site,a,0,2.069,sign,'20',.587,.587);
  }
  for(const [x,z,h,w]of [[171.80,2870.05,75.88,3.5],[1003.24,2985.94,-104.96,4.05],
    [437.77,1934.14,75.29,4.05]])hump(cellAt(x,z),roadFrame(x,z,h),w);
  post(cellAt(442.25,1930.78),roadFrame(442.25,1930.78,75.29),0,0,1,sign,'hump',.696,.696);
  post(cellAt(998.29,2987.26),roadFrame(998.29,2987.26,-104.96),0,0,1,sign,'entry',.724,.724);
  const low=roadFrame(134.6,2725.9,74.47);
  rail(cellAt(134.6,2725.9),low,-10.91,6.42,-5.93,.89,.119);
}
