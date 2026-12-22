// The gardens by Naberezhnaya and Shkolnaya replace two outlines of lost
// houses. The small rear structures have their own, separate collision rings.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { entry, gable, levels, light, mix, pad, paint, solid, tone } from './newtown_forms.js';
import { crossing, herbs, sheetFence, track } from './city_grass_yard.js';

function shed(c,r,red){
  const y=levels(c.at,r).base,h=red?2.36:2.11,rise=red?1.14:.83;
  const base=red?'#876247':'#ceaa78',roof=red?'#963e35':'#89443f';
  const walls=solid(c,r,y,h,base,'plaster',.17,'#716354');
  c.collision.insert([r]);
  gable(c,r,y,h,rise,roof,base,1,0,.19);
  for(const f of walls)c.detail(n=>{
    for(let i=0;i<f.length;i+=.181){
      plane(n,f,i,Math.min(i+.171,f.length),.17,h,.009,tone(base,.84+.11*Math.cos(i*13.4)));
    }
    for(const u of [0,f.length-.086])block(n,f,u,u+.086,.17,h,.01,.042,paint('#72523d'));
  });
  const [front,east]=walls;
  if(red){
    // Exposed zinc patch on the front of the west roof slope.
    const [a,b,d,e]=r,mid=mix(a,b,.5),end=mix(d,e,.5);
    const p=(s,t,h)=>{const [x,z]=mix(s,t,h);return [x,y+2.409,z];};
    const ridge=t=>{const [x,z]=mix(mid,end,t);return [x,y+2.409+rise,z];};
    c.b.quad(p(a,e,-.016),p(a,e,.443),ridge(.443),ridge(-.016),paint('#c0beb5'));
    for(let j=0;j<=6;j++)beam(c.b,p(a,e,.072*j),ridge(.072*j),.029,.044,paint('#97958c'));
    entry(c,front,front.length*.51,.17,2.53,1.92,'#5e4540',0,false);
    for(const u of [2.1,8.55])light(c,east,u,.97,1.03,.81,2,0,'#bcaa8c');
    c.detail(n=>{
      const d=front.length*.51;
      for(const k of [-1,1]){
        beam(n,front.point(d+k*1.21,.24,.182),front.point(d+k*.07,1.92,.182),.051,.067,paint('#91705a'));
        for(const h of [.51,1.69])block(n,front,d+k*1.22-.095,d+k*1.22+.095,h,h+.064,.169,.197,paint('#292e2c'));
      }
    });
  }else{
    entry(c,east,2.09,.15,1.04,1.75,'#694937',0,false);
    light(c,east,5.81,.91,1.07,.86,2,3,'#e5e3d8');
    for(const v of [2.26,2.39,2.52])plane(c.b,front,front.length/2-.37,front.length/2+.37,v,v+.058,.023,paint('#655340'));
  }
}

function greenhouse(c,s,u,v,length){
  const r=1.51,h=.57,ring=s.box(u-r,u+r,v,v+length),y=levels(c.at,ring).hi+.046;
  const frame=paint('#d7d8cc'),base=paint('#817564'),skin=paint('#b7c6b9');
  c.collision.insert([ring]);
  const P=(a,z,H)=>s.f.point(u+a,y+H,-v-z);
  const arch=(i,z,edge=.0)=>P((r+edge)*Math.cos(i*Math.PI/12),z,h+(r+edge)*Math.sin(i*Math.PI/12));
  const count=Math.round(length);
  for(const k of [-1,1]){
    const a=k*r;
    c.b.quad(P(a,0,-.46),P(a,length,-.46),P(a,length,h),P(a,0,h),tone(skin,.82));
    beam(c.b,P(a,0,0),P(a,length,0),.12,.15,base);
    beam(c.b,P(a,0,h),P(a,length,h),.066,.059,frame);
  }
  for(let i=0;i<12;i++){
    c.b.quad(arch(i,0),arch(i+1,0),arch(i+1,length),arch(i,length),tone(skin,.95+.06*Math.sin(i*1.33)));
  }
  for(const t of [0,length]){
    c.b.quad(P(-r,t,-.46),P(r,t,-.46),P(r,t,h),P(-r,t,h),tone(skin,.92));
    for(let i=0;i<12;i++)c.b.face(P(0,t,h),arch(i,t),arch(i+1,t),skin);
    const d=t+(t?.033:-.033);
    c.b.quad(P(-.51,d,.054),P(.51,d,.054),P(.51,d,1.77),P(-.51,d,1.77),paint('#909f8d'));
    for(const i of [-.52,.52])beam(c.b,P(i,d,.026),P(i,d,1.83),.061,.066,frame);
    for(const o of [.06,1.22,1.81])beam(c.b,P(-.52,d,o),P(.52,d,o),.062,.058,frame);
  }
  c.detail(n=>{
    for(let j=0;j<=count;j++){
      const d=j*length/count;
      for(let i=0;i<12;i++)beam(n,arch(i,d,.019),arch(i+1,d,.019),.043,.044,frame);
      for(const u of [-r,r])beam(n,P(u,d,.017),P(u,d,h),.055,.055,frame);
    }
  });
}

function rows(c,s,u,v,num,len){
  const soil=paint('#756046'),edge=paint('#a89066');
  const greens=['#62783b','#798b46','#56713b','#7f9254'].map(paint);
  for(let i=0;i<num;i++){
    const x=u+i*1.18,t=v+len-(i%3)*.41;
    pad(c,s.box(x-.412,x+.412,v,t),tone(soil,.89+.09*(i%3)),.051);
    const {P}=s;
    for(const dz of [t,v])beam(c.b,P(x-.45,dz,.068),P(x+.45,dz,.068),.046,.134,edge);
    for(const dx of [-.42,.42])beam(c.b,P(x+dx,v,.068),P(x+dx,t,.068),.042,.134,edge);
    if(i%4===3)continue;
    c.detail(n=>{
      const m=Math.floor((t-v)/.46);
      for(let j=0;j<m;j++){
        const z=v+(j+.5)*(t-v)/m,w=x+Math.sin(j*4.226)*.128;
        const h=.29+.051*Math.sin(2.37*j)+.053*(i%3);
        const [x0,H,z0]=P(w,z,.046);
        for(let k=0;k<4;k++){
          const a=j+1.57*k,p=Math.cos(a),q=Math.sin(a),g=greens[(k+j+i)%4];
          n.quad([x0,H,z0],[x0+.19*p-.115*q,H+h*.7,z0+.19*q+.115*p],
            [x0+.26*p,H+h,z0+.26*q],[x0+.19*p+.115*q,H+h*.7,z0+.19*q-.115*p],g);
        }
      }
    });
  }
}

export function nabGarden(c,s){
  // This line meets the existing fences of both neighbours. The opening
  // and the short concrete apron line up with the birch on the 2025 view.
  const front=u=>[u,-4.848+.03077*u];
  for(const [a,b]of [[-.15,5.26],[5.26,8.84],[10.59,27.41]]){
    sheetFence(c,s,front(a),front(b),1.82,a===5.26?'#783832':'#813832');
  }
  sheetFence(c,s,front(10.59),[10.91,-3.02],1.82,'#753b32');
  s.fill([[7.94,-6.47],[10.67,-6.38],[10.56,-3.82],[8.43,-3.87]],'#aaa390',.064);
  track(c,s,[[9.66,-4.1],[9.68,4.26],[9.23,8.21],[9.91,13.37],[9.84,28.84]],.82);
  track(c,s,[[9.36,7.65],[6.66,7.42],[5.41,7.37]],.67);
  track(c,s,[[5.26,13.58],[9.88,13.52]],.65);
  crossing(c,s,18.28,-9.635,.039,[20.78,-5.21]);
  s.fill([[21.38,-5.94],[27.45,-5.78],[27.42,-4.22],[21.92,-4.42]],'#aea99f',.068);
  // The low side window faces the garden. Two independent barrel vaults
  // run end to end on the cultivated side of the property.
  shed(c,s.region([[.73,5.02],[5.57,5.22],[5.26,12.89],[.44,12.71]]),false);
  greenhouse(c,s,6.96,14.15,6.56);
  greenhouse(c,s,7.06,21.78,6.94);
  s.fill([[10.75,8.56],[24.92,8.91],[25.29,28.96],[10.5,28.89]],'#857157',.032);
  rows(c,s,11.64,9.2,7,12.64);
  rows(c,s,1.6,15.01,3,8.11);
  herbs(c,s,[.43,-5.19],[7.85,-5.05],48,.45,.36);
  herbs(c,s,[11.03,-4.99],[20.46,-4.74],56,.36,.43);
  herbs(c,s,[21.43,3.2],[24.56,7.6],25,.71,.38);
}

export function schoolYard(c,s){
  const front=u=>[u,-8.795+.0929*u];
  for(const [a,b]of [[.58,3.34],[3.34,7.37],[7.37,13.72],[15.53,18.8]]){
    sheetFence(c,s,front(a),front(b),1.72,a===3.34?'#84493b':'#724335');
  }
  sheetFence(c,s,front(15.53),[15.68,-5.8],1.72,'#794738');
  track(c,s,[[14.72,-10.91],[14.62,-7.13],[14.37,-3.92],[12.87,.17],[11.9,5.48],[9,8.89],[6.14,9.52]],.81,'#a79c7a');
  const shedRing=s.region([[3.6,10.33],[8.41,11.61],[5.48,22.67],[.66,21.4]]);
  shed(c,shedRing,true);
  // A few light patches in the grass, well short of a continuous foundation.
  for(const [a,b,w,d]of [[10.05,1.61,1.09,.76],[11.11,1.28,.81,.79],[10.67,2.58,1.18,.62],[9.79,2.57,.48,.51],[5.62,3.32,.57,.21]]){
    pad(c,s.box(a,a+w,b,b+d),'#b5ae9c',.072);
  }
  rows(c,s,11.58,14.98,3,4.6);
  herbs(c,s,[.76,-4.19],[1.72,9.69],57,.61,.52);
  herbs(c,s,[7.21,2.79],[10.36,3.01],24,.47,.32);
  herbs(c,s,[1.2,21.89],[5.28,23.17],23,.32,.39);
  herbs(c,s,[6.54,21.14],[8.57,13.69],33,.41,.5);
  herbs(c,s,[1,-9.03],[13.48,-8.02],39,.21,.32);
}
