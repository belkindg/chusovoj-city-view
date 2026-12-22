import {sketch,tau,between} from './peak_life_mesh.js';

const iron='#565957',chrome='#a8ada8',tyre='#302e2b';
const enamel=['#3f6156','#6f3231','#333f57','#32403c','#654432'];
export const pedal=k=>[.055+k*.107,k*.135,.335-k*.121];
export const grip=k=>[.362,k*.252,1.075];
export const hip=-.143;
const crank=[.055,0,.335];

function wheel(m,s) {
  const {rod,rim,quad}=m,h=.354;
  // The thin inside flange is separate, so the sky shows through the spokes.
  rim(s,0,h,[[.324,-.024],[.35,-.015],[.354,0],[.35,.015],[.324,.024]],tyre,24);
  rim(s,0,h,[[.308,-.012],[.324,-.015],[.324,.015],[.308,.012]],chrome,24);
  rod([s,-.066,h],[s,.066,h],.029,iron,8);
  for(let i=0;i<12;i++) {
    const angle=i*tau/12;
    const axle=[s,i%2?.033:-.033,h],end=[s+.314*Math.cos(angle),0,h+.314*Math.sin(angle)];
    const u=[.003*Math.sin(angle),.001,-.003*Math.cos(angle)];
    const offset=(p,k)=>p.map((v,j)=>v+u[j]*k);
    quad(offset(axle,-1),offset(axle,1),offset(end,1),offset(end,-1),chrome);
    quad([s,axle[1]-.003,h],[s,axle[1]+.003,h],[end[0],.003,end[2]],[end[0],-.003,end[2]],chrome);
  }
  // Metal guards over both tyres.
  const a=s>0?.85:.04,b=s>0?3.1:3.22;
  const arch=(t,k)=>[s+.39*Math.cos(t),k*.036,h+.39*Math.sin(t)];
  for(let i=0;i<14;i++) {
    const l=a+(b-a)*i/14,r=a+(b-a)*(i+1)/14;
    quad(arch(l,-1),arch(l,1),arch(r,1),arch(r,-1),'#9c9b8b');
  }
  for(const k of [-1,1])rod([s,k*.067,h],arch(s>0?2.79:2.59,k),.005,chrome,4,.005,0);
}

export function cycle(m,id,stand,shade) {
  const {rod,rim,form,box}=m,paint=enamel[id%enamel.length];
  shade?.stamp(m.p,.587,0,.32,.111);
  shade?.stamp(m.p,-.517,0,.32,.111);
  const front=[.587,0,.354],back=[-.517,0,.354],seat=[-.10,0,.773],neck=[.397,0,.847];
  wheel(m,front[0]);wheel(m,back[0]);
  // Roadster frame, chain case and pedals.
  rod(crank,seat,.022,paint);rod(seat,[hip,0,.93],.016,chrome);
  rod(crank,[.436,0,.715],.023,paint);
  rod([.436,0,.715],neck,.026,paint);
  rod(seat,neck,.019,paint);
  for(const k of [-1,1]){
    for(const p of [seat,crank])rod([back[0],k*.062,back[2]],p,.012,paint,5);
    rod([front[0],.061*k,front[2]],[.436,.022*k,.715],.014,paint,6,.021);
    rod([front[0],.071*k,front[2]],[front[0],.077*k,front[2]],.017,chrome);
    const target=pedal(k),shaft=.078*k;
    rod([.055,shaft,.335],[target[0],shaft,target[2]],.013,chrome);
    rod([target[0],shaft,target[2]],[target[0],.182*k,target[2]],.012,iron);
    box(target[0]-.038,target[0]+.038,target[1]-.046,target[1]+.046,target[2]-.009,target[2]+.009,tyre);
  }
  rod([.055,-.084,.335],[.055,.084,.335],.022,chrome,7);
  rim(.055,.066,.335,[[.076,-.008],[.096,-.008],[.096,.008],[.076,.008]],chrome,14);
  for(let i=0;i<5;i++) {
    const a=tau*i/5;
    rod([.055,.066,.335],[.055+.081*Math.cos(a),.066,.335+.081*Math.sin(a)],.006,chrome,4,.006,0);
  }
  for(const k of [-1,1])rod([.055,.065,.335+k*.094],[back[0],.065,.354+k*.036],.009,iron,4);
  // Curved bars, lamp, leather saddle, rear rack and reflector.
  rod(neck,[.357,0,1.013],.018,chrome);rod([.357,0,1.013],[.449,0,1.042],.016,chrome);
  rod([.449,-.163,1.042],[.449,.163,1.042],.014,chrome);
  for(const k of [-1,1]){
    const t=grip(k),end=[.449,.163*k,1.042];
    rod(end,t,.015,chrome);rod(between(end,t,.36),between(end,t,1.4),.019,'#624434');
    rod([-.66,.071*k,.778],[-.25,.071*k,.778],.011,iron,4);
    rod([back[0],.069*k,.354],[-.61,.071*k,.778],.009,iron,4);
    rod([-.25,.071*k,.778],[-.10,.01*k,.773],.008,iron,4);
  }
  for(const x of [-.65,-.49,-.31])rod([x,-.07,.778],[x,.07,.778],.009,iron,4);
  rod([.41,0,.86],[.507,0,.86],.038,chrome,8,.05);
  rod([.507,0,.86],[.516,0,.86],.045,'#e7dfbe',8);
  rod([-.862,0,.533],[-.893,0,.542],.032,'#a6352b',8);
  form([[.898,hip,0,.078,.066],[.927,hip+.034,0,.128,.096],[.951,hip+.012,0,.117,.082]],'#4d3428');
  if(stand)rod([-.324,-.052,.348],[-.416,-.229,.002],.011,iron,5);
}

export function bicycle(batch,at,heading,seed=0,shade) {
  cycle(sketch(batch,at,heading),Math.abs(seed|0),true,shade);
}
