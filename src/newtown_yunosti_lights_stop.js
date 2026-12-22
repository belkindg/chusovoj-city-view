// Переход напротив гаражей. Blue metal waiting room on the northeast
// verge, the opposite stop marked with a flag. The 2025 photographs show
// a yellow-white zebra and a separate pair of lamps on the crossing.
import {beam} from './plant.js';
import {block} from './architecture.js';
import {paint} from './newtown_forms.js';
import {turn,ground,located,grade,barrier,paving,steel,iron,light,wood} from './newtown_stops_kit.js';

const cobalt=paint('#204e85'), deep=paint('#183e68'), pale=paint('#396c9e');
const base=paint('#aaa69d'), paper=paint('#e8e5d8'), edge=paint('#c5c1b4');
const cream=paint('#cfac53'),coal=paint('#212626'),glass=paint('#423f36');

function shelter(c,f,boards){
  // The original 2 m asphalt path and curb continue through the stop.
  // Put the approach and the waiting area on opposite sides of that path.
  const b=c.b,s=-16.72,off=10.884,y=ground(c,f,s,off)+.235;
  const left=-25,right=-12.82;
  paving(c,f,left,right,4.234,6.824,base,.167,true,.54);
  // Keep the 8% longitudinal gradient along the footway. The first metre
  // of the ramp transitions from that gradient to the level bench slab.
  const floor=(u,d)=>.167+(y-ground(c,f,u,d)-.167)*Math.min(1,(d-8.82)/.993);
  paving(c,f,s-2.31,s+2.31,8.82,12.042,base,floor,true,.365);
  const room=located(f,s,off,y),p=room.point;
  // Thin corrugated side and back panels, an open front and a bench.
  block(b,room,-1.993,1.993,.109,2.245,.845,.917,deep);
  barrier(c,f,s-1.99,s+1.99,off+.815,off+.92);
  for(let x=-1.89;x<1.95;x+=.155){
    block(b,room,x,x+.073,.126,2.206,.814,.927,cobalt);
  }
  for(const side of [-1,1]){
    const x=1.956*side;
    block(b,room,x-.033,x+.033,.125,2.208,-.91,.9,cobalt);
    barrier(c,f,s+x-.04,s+x+.04,off-.91,off+.9);
    for(let d=-.83;d<.84;d+=.153)block(b,room,x-.063,x+.063,.155,2.21,d,d+.06,pale);
    for(const d of [-.917,.848]){
      beam(b,p(x,.005,d),p(x,2.36,d),.088,.084,deep);
      block(b,room,x-.081,x+.081,0,.066,d-.088,d+.088,steel);
    }
    for(const v of [.21,1.04,2.179])beam(b,p(x,v,-.933),p(x,v,.902),.051,.048,deep);
  }
  for(const x of [-1.66,0,1.66]){
    beam(b,p(x,.01,.31),p(x,.43,.31),.072,.072,iron);
    beam(b,p(x,.42,.211),p(x,.42,.828),.067,.06,iron);
  }
  for(const [z,h] of [[.318,.498],[.499,.498],[.68,.498]])
    block(b,room,-1.812,1.812,h-.062,h,z-.078,z+.078,wood);
  for(const h of [.753,.942])block(b,room,-1.82,1.82,h-.068,h+.068,.733,.771,wood);
  barrier(c,f,s-1.77,s+1.77,off+.256,off+.778);
  // Sloping hood and rolled blue edges. The street side faces negative depth.
  beam(b,p(0,2.248,1.01),p(0,2.484,-1.164),4.27,.077,steel);
  for(const d of [1.02,-1.156]){
    const h=d>0?2.24:2.47;
    beam(b,p(-2.169,h,d),p(2.169,h,d),.097,.146,cobalt);
  }
  for(const x of [-2.132,-1.2,0,1.2,2.132]){
    beam(b,p(x,2.221,1.02),p(x,2.45,-1.166),.066,.092,deep);
  }
  const sign=(u,d)=>{
    boards.stake(f,u,d,2.94);
    boards.plate(f,u,d,Math.sign(d),'bus',2.568,.65,.957,true);
  };
  sign(-11.59,5.67);sign(4.264,-5.723);
}

function crossing(c,f,boards) {
  const b=c.b;
  // Stripe ends stop inside the outer wheel track. Low checkerboard
  // aprons mark both edges of the raised transition in the panorama.
  for(let i=0;i<17;i++){
    const d=-3.791+i*.446;
    paving(c,f,-1.625,1.625,d+.012,d+.428,i%2?cream:paper,.092,false,.48);
    for(const side of [-1,1]){
      const k=side*(1.716+(i%2)*.17);
      paving(c,f,k-.083,k+.083,d,d+.439,edge,.091,false,.34);
    }
  }
  for(const side of [-1,1]){
    const apron=(u,d)=>.066+.1*Math.min(1,Math.max(0,(Math.abs(d)-4.18)/2.55));
    const low=side>0?4.044:-6.857;
    paving(c,f,-2.401,2.401,low,low+2.813,base,apron,true,.405);
    for(const shift of [-2.352,2.352]){
      paving(c,f,shift-.047,shift+.047,low,low+2.813,edge,(u,d)=>apron(u,d)+.011,true,.426);
    }
    const u=side*2.967,d=side*5.833;
    const post=turn(f,u,d,side,ground(c,f,u,d)),p=post.point;
    block(b,post,-.071,.071,-.141,6.94,-.068,.068,light);
    // The broad striped marker faces the oncoming lane.
    block(b,post,-.136,.136,.176,1.972,.074,.103,coal);
    for(let i=0;i<5;i++){
      const h=.185+i*.35;
      b.quad(p(-.136,h,.104),p(.136,h+.187,.104),p(.136,h+.353,.104),p(-.136,h+.166,.104),paper);
    }
    beam(b,p(0,5.83),p(.225,6.031),.061,.065,steel);
    beam(b,p(.22,6.026),p(1.645,6.562),.057,.053,steel);
    beam(b,p(1.565,6.54),p(2.134,6.68),.215,.124,iron);
    beam(b,p(1.639,6.501),p(2.089,6.622),.183,.075,paper);
    boards.plate(f,u,d,side,'walk',2.588,.852,.852,true,.133);
    boards.plate(f,u,d,side,'warn',3.403,1.036,.574,false,.136);
    block(b,post,-.162,.162,3.258,3.549,-.243,-.052,coal);
    block(b,post,-.106,.106,3.288,3.502,-.26,-.243,glass);
  }
  const a=grade(c,f,-2.967,-5.833,6.916),d=grade(c,f,2.967,5.833,6.916);
  let last=a;
  for(let i=1;i<=6;i++){
    const t=i/6,p=a.map((v,j)=>v+(d[j]-v)*t-(j===1?.44*t*(1-t):0));
    beam(b,last,p,.022,.022,iron);last=p;
  }
}

export function yunostiCrossing(c,line,plates){
  const site={...c,paving:c.b}, f=line(1143);
  shelter(site,f,plates);
  crossing(site,f,plates);
}
