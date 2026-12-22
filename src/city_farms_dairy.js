// Кордон. В 2013 г. у конца бетонной дороги видны два старых корпуса.
// Три синих пролёта с переходами появились позже. Цвет кровель, световые
// полосы, загоны и траншеи читаются на снимках Google, Esri и Яндекса.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {light,paint,tone,mix,solid,wall,trim,shadow,metal} from './newtown_forms.js';
import {bay,point,rectangle,at,apron,dist} from './fox_base_forms.js';
import {roof,datum,boards,woodenGate,strip,drive,rail,parked} from './city_farms_forms.js';
import {herd} from './city_farms_herd.js';

const blue='#275695',deepBlue='#234a79',silver='#a0a5a4',white='#dedfd8';
const soil='#856d56',gravel='#aea18c',driveFill='#b9ae9c';

function tilt(a,b,y,delta){
  const f=wallFrame(a,b,y);
  return {...f,point(u,h,d=0){return f.point(u,h+delta*u/f.length,d);}};
}

function barn(c,r,small){
  const [a,b,e,d]=r,base=c.at(...mix(a,d,.5)),end=c.at(...mix(b,e,.5));
  const dy=end-base,h=small?3.92:4.33,rise=small?2.79:4.14;
  const tint=small?'#375785':blue;
  const west=wallFrame(d,a,base),east=wallFrame(b,e,end);
  const north=tilt(a,b,base,dy),south=tilt(e,d,end,-dy);
  for(const f of [north,south]){
    const L=f.length,n=Math.round(L/6);
    wall(c,f,-.54,.43,h,white,'plaster','#888583');
    // Continuous adjustable curtains on the sides of the two long byres.
    if(!small){
      plane(c.b,f,.16,L-.16,.84,h-.29,.033,paint('#47595b'));
      plane(c.b,f,.16,L-.16,.87,1.96,.052,paint('#97aab5'));
      block(c.b,f,0,L,1.94,2.02,.041,.139,paint(silver));
      c.detail(g=>{
        for(const t of [1.22,1.59,2.69,3.36])plane(g,f,0,L,t,t+.036,.06,paint('#778887'));
      });
    }
    for(let i=0;i<=n;i++){
      const t=L*i/n;
      block(c.b,f,t-.078,t+.078,.3,h,-.033,.174,paint(white));
      if(i<n&&small){
        const x=t+L/n/2;
        if(i%6===2)bay(c,wallFrame(point(f,x-2,0),point(f,x+2,0),f.point(x,0)[1]),2,2.76,2.95,deepBlue);
        else light(c,f,x,1.36,2.43,1.39,3,i,trim);
      }
    }
    block(c.b,f,-.01,L+.01,h-.27,h,.03,.21,paint(tint));
  }
  for(const f of [west,east]){
    const L=f.length,gate=small?3.32:4.14;
    wall(c,f,-.45,.37,h,white,'plaster','#85827d');
    for(const t of small?[.5]:[.169,.5,.831]){
      bay(c,f,L*t,gate,small?3.15:3.72,deepBlue);
      // Upper glazed strip in the paired sliding leaves.
      for(const s of [-1,1]){
        const u=L*t+s*gate*.24;
        plane(c.b,f,u-.7,u+.7,2.14,2.87,.129,trim);
        plane(c.b,f,u-.636,u+.636,2.21,2.8,.143,paint('#455764'));
      }
    }
    for(const t of small?[.19,.81]:[.069,.316,.684,.931]){
      light(c,f,L*t,1.41,small?2.43:2.24,1.56,3,t*13,trim);
    }
    for(const u of [.146,L-.146])block(c.b,f,u-.108,u+.108,.22,h,-.028,.134,paint(tint));
    // Air intake below the continuous ridge light.
    const a=L*.5;
    plane(c.b,f,a-1.03,a+1.03,h+.61,h+1.83,.041,shadow);
    for(let i=0;i<8;i++)plane(c.b,f,a-1.04,a+1.04,h+.62+i*.15,h+.68+i*.15,.068,paint(silver));
    for(const s of [-1,1]){
      const x=a+s*(small?3.16:7.29);
      block(c.b,f,x-.22,x+.22,h+.25,h+.46,.03,.22,metal);
      block(c.b,f,x-.15,x+.15,h+.26,h+.39,.21,.247,trim);
    }
  }
  roof(c,r,base,h,rise,tint,small?'#cdd2d2':'#c9d5df',
    {over:.46,vent:small?1.67:2.19,run:small ? .51 : 1,pitch:1.48,delta:dy});
}

export function dairy(c,r){
  const span=(...idx)=>idx.map(i=>r[i]);
  // The three roofs have different lengths and widths. Retain the two
  // narrow open courts on either side of the central cross-passage.
  barn(c,span(9,10,11,8),false);
  barn(c,span(5,14,15,4),true);
  barn(c,span(1,18,19,0),false);
  for(const q of [span(12,13,6,7),span(16,17,2,3)]){
    const Y=datum(c,q);
    const fs=solid(c,q,Y,3.35,'#bdcad4','plaster',.31);
    roof(c,q,Y,3.35,.61,blue,white,{over:.02});
    for(const f of [fs[0],fs[2]])light(c,f,f.length*.51,1.29,1.72,1.21,2,2);
  }
  // Long concrete strips stop at the cross-passage. Public space remains
  // open at both ends between the three separately roofed halls.
  for(const q of [span(8,7,6,5),span(12,11,14,13),span(4,3,2,1),span(16,15,18,17)])
    strip(c,q,'#bbb5a6',.079,9);
  const west=wallFrame(r[0],r[9],0),east=wallFrame(r[10],r[19],0);
  strip(c,rectangle(west,-3,west.length+4,-3.8,8.3),gravel,.103,6);
  strip(c,rectangle(east,-2,east.length+1.5,-4,9.14),driveFill,.107,3.6);
  strip(c,span(14,11,18,15),driveFill,.103,3.6);
  const back=wallFrame(r[19],r[0],0);
  strip(c,rectangle(back,-3,back.length+3,-.45,4),gravel,.092,7);
}

export function oldByre(c,r){
  const main=[r[0],r[1],r[2],r[7]],Y=datum(c,main),h=3.78;
  const [outer,south,inner,front]=solid(c,main,Y,h,'#d8d6c7','brick',.29,'#817d70');
  // The photographed front is whitewashed, with a boarded gable
  // and three unequal doors. The new roof has a continuous light strip.
  roof(c,main,Y,h,5.05,'#a6b4b9','#81796d',{vent:1.79,planks:true,over:.42});
  for(const [s,width] of [[.219,2.86],[.445,3.14],[.678,3.51]])woodenGate(c,front,s*front.length,width,3.04,'#847e75');
  block(c.b,front,7.93,8.2,3.33,3.57,.036,.24,metal);
  for(const t of [.32,.69])woodenGate(c,south,south.length*t,3.16,3.01,'#786f63');
  for(const f of [outer,inner]){
    for(let i=1;i<=14;i++){
      const u=(i-.5)*f.length/14;
      if(f===inner&&u>29&&u<51)continue;
      if(f===outer&&(i===4||i===10))woodenGate(c,f,u,2.72,2.97,'#8c8677');
      else light(c,f,u,1.83,2.29,1.08,3,i,paint('#cbcbc1'));
    }
  }
  const wing=[r[3],r[4],r[5],r[6]];
  const w=solid(c,wing,Y,3.49,'#d5d4c3','brick',.29);
  roof(c,wing,Y,3.49,2.34,blue,white);
  bay(c,w[1],6.65,3.2,2.98,'#425c72');
  for(const f of [w[0],w[2]])for(let j=0;j<4;j++)light(c,f,2.86+5.61*j,1.35,1.85,1.24,3,j);
  strip(c,rectangle(front,-.5,front.length+.6,-.14,14.1),driveFill,.104);
  const west=[r[7],[-2650,4321],[-2626,4346],r[6]];
  strip(c,west,soil,.082);rail(c,west);
  const east=[r[3],r[2],[-2589,4370],[-2609,4369],[-2617,4359]];
  strip(c,[r[3],r[2],east[3],east[4]],soil,.084);
  rail(c,east.slice(1));
}

export function hayBarn(c,r){
  const Y=datum(c,r),h=4.84,wall='#7b766a';
  const fs=solid(c,r,Y,h,wall,'plaster',.22,'#6c6860');
  roof(c,r,Y,h,2.46,blue,wall,{planks:true});
  for(const f of fs){
    boards(c,f,.18,h,wall);
    block(c.b,f,0,f.length,1.97,2.035,.02,.072,paint('#62594d'));
  }
  woodenGate(c,fs[3],fs[3].length*.5,4.42,3.92,'#766d61');
  woodenGate(c,fs[1],fs[1].length*.44,3.81,3.87,'#6e685d');
  block(c.b,fs[0],fs[0].length-2.71,fs[0].length-1.74,.14,2.12,.022,.111,paint('#844937'));
  strip(c,rectangle(fs[2],.2,fs[2].length-1.4,.24,3.2),'#9a8a6b',.096);
}

// Concrete walls border the feed lanes, the ends facing the drive are open.
function bunker(c,q,filled){
  strip(c,q,'#b2a998',.082,4.1);
  for(const [a,b]of [[q[0],q[1]],[q[2],q[3]]]){
    const f=wallFrame(a,b,0),n=Math.ceil(f.length/3.4);
    c.collision.insert([rectangle(f,0,f.length,-.137,.137)]);
    for(let i=0;i<n;i++){
      const u=f.length*i/n,v=f.length*(i+1)/n;
      const y=c.at(...point(f,(u+v)/2,0));
      block(c.b,f,u-.012,v+.012,y-.41,y+2.32,-.12,.12,paint(i%3===0?'#9c998d':'#aba99c'));
      c.detail(g=>block(g,f,u-.042,u+.064,y-.36,y+2.33,-.169,.169,paint('#8f8b82')));
    }
  }
  if(!filled)return;
  const [a,b,d,e]=q;
  const sample=(u,v)=>mix(mix(a,b,.04+(filled-.04)*u),mix(e,d,.04+(filled-.04)*u),.008+.984*v);
  c.collision.insert([[[0,0],[1,0],[1,1],[0,1]].map(t=>sample(...t))]);
  // The open end slopes down towards the yard. Leave the parallel concrete
  // walls of the trench exposed, including along the empty half.
  const surface=(i,j)=>{
    const q=sample(i/10,j/8);
    const h=(1.42+.82*Math.sin(Math.PI*j/8)+.126*Math.cos(4*i+3*j))*Math.min(i*.42,1,(11-i)*.49);
    return at(c,q,.112+h);
  };
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
    const ink=tone('#8f7753',.97+.063*Math.cos(i*2+j));
    c.b.quad(surface(i,j),surface(i,j+1),surface(i+1,j+1),surface(i+1,j),ink);
  }
  for(const j of [0,8])for(let i=0;i<10;i++){
    c.b.quad(surface(i,j),surface(i+1,j),at(c,sample((i+1)/10,j/8),.049),
      at(c,sample(i/10,j/8),.049),paint('#786043'));
  }
  for(let j=0;j<8;j++)c.b.quad(surface(10,j),surface(10,j+1),at(c,sample(1,(j+1)/8),.05),at(c,sample(1,j/8),.05),paint('#67563c'));
}

function northernPen(c){
  const edge=[[-2868.3,4308.3],[-2881,4286],[-2830,4230],[-2804,4248],
    [-2792,4227],[-2766,4223],[-2744,4217],[-2734.1,4237]];
  rail(c,edge);
  const divide=[-2790.2,4266.9];
  rail(c,[edge[3],divide]);
  strip(c,[edge[0],edge[1],edge[2],divide],soil,.084);
  apron(c,[edge[2],edge[3],divide],soil,.088);
  strip(c,[divide,edge[3],edge[4],edge[5]],soil,.087);
  strip(c,[divide,edge[5],edge[6],edge[7]],soil,.084);
  herd(c,[[-2828,4252,4],[-2789,4239,6],[-2769,4232,4],[-2758,4229,3]]);
}

function easternPen(c){
  const edge=[[-2631.6,4297.3],[-2567,4237],[-2547,4238],[-2527,4272],[-2524,4374],[-2566.5,4349.3]];
  rail(c,edge);
  strip(c,[edge[0],edge[1],edge[2],edge[3]],soil,.085,4.7);
  strip(c,[edge[0],edge[3],edge[4],edge[5]],soil,.085,4.7);
  herd(c,[[-2597,4296,5],[-2558,4299,4],[-2546,4292,5],[-2550,4344,3],[-2568,4330,2]]);
}

export function dairyYard(cellAt){
  northernPen(cellAt(-2789,4245));
  easternPen(cellAt(-2581,4296));
  const c=cellAt(-2686,4274);
  // Blue-roofed shed stands on a grass island between the two drives.
  drive(c,[[-2689,4220],[-2684,4246],[-2663,4278],[-2649,4300],[-2658,4320],[-2676,4348]],9,gravel,.102);
  drive(c,[[-2688,4235],[-2697,4252],[-2702,4269],[-2693,4298],[-2680,4329]],10.3,driveFill,.127);
  drive(c,[[-2693,4298],[-2674,4311],[-2656,4318],[-2637,4334]],9.1,gravel,.095);
  drive(c,[[-2698,4252],[-2724,4258]],9,driveFill,.098);
  drive(c,[[-2687,4245],[-2665,4259],[-2641,4280],[-2634,4301]],10,gravel,.081);
  drive(c,[[-2678,4343],[-2647,4358],[-2633,4354]],7.7,gravel,.107);
  drive(c,[[-2681,4159],[-2667,4160],[-2630,4182],[-2591,4216]],6.2,'#a99984',.066);
  strip(c,[[-2722,4256],[-2704,4203],[-2691,4202],[-2685,4249]],driveFill,.113,3.3);
  strip(c,[[-2721,4257],[-2690,4231],[-2685,4254],[-2705,4273]],driveFill,.112,3.62);
  strip(c,[[-2718,4261],[-2693,4256],[-2694,4294],[-2715,4298]],driveFill,.113,3.75);
  strip(c,[[-2696,4286],[-2648,4313],[-2654,4343],[-2680,4344]],'#b19f86',.073);
  strip(c,[[-2691,4334],[-2740,4360],[-2730,4371],[-2709,4364]],'#887963',.084,3.65);
  drive(c,[[-2675,4343],[-2694,4358],[-2717,4371],[-2730,4373],[-2742,4366],[-2747,4358]],5.3,'#aa9981',.118);
  drive(c,[[-2676,4345],[-2689,4367],[-2707,4381],[-2768,4410],[-2819,4425],[-2827,4429]],4.2,'#a79577',.117);
  drive(c,[[-2820,4401],[-2803,4418],[-2777,4411],[-2766,4402],[-2763,4369]],3.2,'#aa9a7e',.113);
  bunker(c,[[-2680,4206],[-2658,4178],[-2640,4192],[-2665,4221]],0);
  bunker(c,[[-2676,4245],[-2634,4192],[-2615,4207],[-2658,4260]],.49);
  bunker(c,[[-2655,4263],[-2610,4210],[-2591,4225],[-2636,4279]],.47);
  parked(c,-2699,4242,193,'mtz80','#9b4827',.094);
  parked(c,-2669,4309,136,'uaz452','#c7c5b6',.102);
  // Low bank and dark bed of the settling pond west of the barns.
  const p=cellAt(-2878,4425);
  const basin=[[-2917,4399],[-2868,4390],[-2853,4390],[-2824,4441],[-2835,4452],[-2898,4475],[-2918,4434]];
  const centre=[-2878,4424];
  for(let i=0;i<basin.length;i++){
    const a=basin[i],b=basin[(i+1)%basin.length],n=Math.ceil(dist(a,b)/6);
    const row=(j,ratio,y)=>at(p,mix(mix(a,b,j/n),centre,ratio),y);
    for(let j=0;j<n;j++){
      p.b.quad(row(j,-.09,0),row(j+1,-.09,0),row(j+1,0,.61),row(j,0,.61),paint('#7e7755'));
      p.b.quad(row(j,0,.61),row(j+1,0,.61),row(j+1,.12,.04),row(j,.12,.04),paint('#695b4b'));
    }
  }
  apron(p,basin.map(a=>mix(a,centre,.09)),'#57453d',.082);
  p.collision.insert([basin]);
}
