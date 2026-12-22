import { block, wallFrame } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { drawVehicle, groundedVehicleFrame } from './vehicles.js';
import { wallText } from './plant_halls.js';
import { frames, levels, metal, mix, paint, shadow, tone, trim, xz, zinc } from './newtown_forms.js';
import { face, mat, occupy, parked, point, rect, rel, slab } from './city_south_site.js';
import { house, perimeter, workshopEdge } from './ne_central_site.js';

// Grounded posts make the visual edge and the walk boundary agree on both
// sides of a slope. Breaks in each polyline are entrances, not closed gates.
function fence(c,points,kind='rail') {
  const concrete=kind==='wall', board=kind==='board', slats=kind==='slats';
  const pitch=concrete?2.73:slats?2.65:3.6, H=concrete?3.38:board?1.85:slats?1.36:1.17;
  const colour=paint(concrete?'#cdcfc4':board?'#928877':slats?'#856f57':'#736754');
  const width=concrete?.215:board?.149:.114;
  for(let i=1;i<points.length;i++){
    const f=wallFrame(points[i-1],points[i],0),L=f.length,n=Math.ceil(L/pitch);
    if(!concrete)occupy(c,rect(f,0,L,-width*.5,width*.5));
    for(let j=0;j<=n;j++){
      const a=L*j/n,b=L*(j+1)/n,y=rel(c,f,a,0);
      slab(c,f,a-width/2,a+width/2,y-.26,y+H+.108,-width/2,width/2,tone(colour,.83));
      if(j===n)break;
      const z=rel(c,f,b,0), p=(t,h,q=0)=>f.point(a+(b-a)*t,y+(z-y)*t+h,q);
      if(concrete||board){
        const v=tone(colour,j%3===1?.95:1);
        for(const side of [-1,1]) {
          const q=side*width*.32;
          c.b.quad(p(0,-.22,q),p(1,-.22,q),p(1,H,q),p(0,H,q),v);
          if(concrete)c.b.quad(p(0,.33,q*1.13),p(1,.33,q*1.13),p(1,-.14,q*1.13),p(0,-.14,q*1.13),tone(v,.64));
        }
        if(concrete) {
          // Pale prefabricated panels, dark foundation and horizontal joints
          // on the street face. The closed courtyard is one solid obstacle.
          for(const h of [.4,1.33,2.26,3.17]) {
            c.b.quad(p(0,h,.081),p(1,h,.081),p(1,h+.043,.081),p(0,h+.043,.081),tone(v,.73));
          }
          if(points[i][1]<-2750&&points[i-1][1]<-2750)c.detail(n=>{
            for(const h of [.54,1.47,2.4]){
              n.quad(p(.075,h,.079),p(.925,h,.079),p(.925,h+.67,.079),p(.075,h+.67,.079),tone(v,1.074));
              n.quad(p(.075,h,.084),p(.925,h,.084),p(.925,h+.047,.084),p(.075,h+.047,.084),tone(v,.82));
            }
          });
        }
        beam(c.b,p(0,H),p(1,H),width,concrete?.14:.058,tone(colour,.73));
      } else {
        for(const h of [.41,H-.14])
          beam(c.b,p(0,h),p(1,h),.067,.094,tone(colour,1.14));
        if(slats)c.detail(n=>{
          for(let k=.18;k<b-a-.07;k+=.194){
            const t=k/(b-a),s=.064/(b-a),h=H+.053*Math.sin(k*7+j);
            n.quad(p(t-s,.094,.048),p(t+s,.094,.048),p(t+s,h,.048),p(t-s,h,.048),tone(colour,1+.13*Math.sin(j+k*11)));
          }
        });
      }
    }
  }
}

function tank(c,f,u,d,paintwork) {
  const [x,z]=point(f,u,d),y=c.at(x,z)+.045;
  const fill=paint(paintwork);
  shell(c.b,x,z,y-.092,y+.845,.302,.302,fill,12);
  disc(c.b,x,z,y+.834,.286,shadow,12);
  for(const h of [.223,.61,.838])shell(c.b,x,z,y+h-.019,y+h+.019,.317,.317,tone(fill,.81),12);
}

// A small garden tunnel follows the long side of the individual lot.
// The ground remains continuous below the opaque polycarbonate silhouette.
function tunnel(c,f,a,b,d) {
  const radius=1.43,ring=rect(f,a,b,d-radius,d+radius),Y=levels(c.at,ring).base;
  const film=paint('#abc1ba'),edge=paint('#d4dad1');
  occupy(c,ring);
  const p=(u,t)=>f.point(u,Y+.71+radius*Math.sin(t),d+radius*Math.cos(t));
  for(const q of [d-radius,d+radius]){
    const low=Math.min(rel(c,f,a,q),rel(c,f,b,q))-.19;
    slab(c,f,a,b,low,Y+.71,q-.034,q+.034,film);
    slab(c,f,a,b,Y+.52,Y+.62,q-.054,q+.054,edge);
  }
  for(let j=0;j<8;j++){
    const t=j*Math.PI/8,v=(j+1)*Math.PI/8;
    c.b.quad(p(a,t),p(b,t),p(b,v),p(a,v),film);
    for(const u of [a,b])c.b.face(f.point(u,Y+.71,d),p(u,t),p(u,v),film);
    c.detail(n=>{
      for(let u=a;u<=b+.04;u+=(b-a)/6)beam(n,p(u,t),p(u,v),.053,.052,edge);
    });
  }
  for(const u of [a,b]){
    const L=Math.min(rel(c,f,u,d-radius),rel(c,f,u,d+radius))-.18;
    slab(c,f,u-.02,u+.02,L,Y+.71,d-radius,d+radius,film);
    for(const q of [d-.394,d+.394])slab(c,f,u-.041,u+.041,L,Y+1.83,q-.027,q+.027,edge);
    slab(c,f,u-.046,u+.046,Y+1.81,Y+1.87,d-.421,d+.421,edge);
  }
}

function garden(c,[x,z,a,b,width,cold],index) {
  const f=wallFrame([x,z],[a,b],0),L=f.length;
  const p=(u,d)=>point(f,u,d);
  fence(c,[p(2.8,0),p(L,0),p(L,width),p(0,width),p(0,0)],'slats');
  mat(c,rect(f,.33,L-.34,.25,width-.24),'#998469',.037,2.12);
  const start=cold?10.86:3.04;
  if(cold)tunnel(c.today,f,1.21,9.8,width-.6-1.43);
  tank(c,f,1.1,1.08,index%2?'#477079':'#845948');
  const rows=Math.floor((width-.8)/1.47);
  for(let j=0;j<rows;j++){
    const q=.59+j*1.47,edge=L-.82;
    const col=['#687d3e','#82894a','#718543','#897355','#66753c'][(j+index)%5];
    mat(c,rect(f,start,edge,q,q+.974),col,.076,1.75);
    c.detail(n=>{
      for(let x=start+.41;x<edge-.15;x+=.68){
        const d=q+.48,h=rel(c,f,x,d)+.093;
        const v=.17+.05*Math.sin(3*x+index+j);
        const center=f.point(x,h+v,d),ink=tone(col,1.29);
        for(const s of [-1,1])n.face(f.point(x-.254,h,d+.15*s),f.point(x+.236,h,d+.22*s),center,ink);
      }
    });
  }
}

export const gardenLots=[
    [15429.6,-2933.5,15447,-2939.7,8.1,true],
    [15451,-2907,15480,-2916,11.62,true],
    [15492.4,-2906.3,15509,-2911,5.8,false],
    [15503,-2869.7,15536,-2880,9.8,true],
    [15493,-2838.9,15539,-2839.6,12.9,false],
    [15498.5,-2801.7,15526,-2808.1,13.1,true],
    [15325,-2930,15362,-2944,16.7,true],
    [15357,-2973,15375,-2971,8.3,false]
];

function gardenPlots(c) {
  gardenLots.forEach((p,i)=>garden(c,p,i));
  // Open paddocks along the two branches of the western lane.
  const fields=[
    [[15258,-2953],[15314,-2979.8],[15317,-2936],[15279,-2923]],
    [[15279,-2918.8],[15331,-2930.7],[15344,-2907],[15299,-2880]],
    [[15178,-2891.4],[15224,-2909],[15255,-2871],[15180,-2855]],
    [[15113,-2888.1],[15141,-2880.2],[15143,-2873.2],[15122,-2863.1]]
  ];
  for(const [i,p] of fields.entries()) {
    mat(c,p,i%2?'#999b64':'#8f995b',.044,3.42);
    fence(c,[mix(p[0],p[1],.176),p[1],p[2],p[3],p[0]]);
  }
  fence(c,[[15315,-2969],[15342,-2989.1],[15369,-2984.8]]);
  fence(c,[[15428.7,-2921.8],[15429.7,-2926.2],[15448.1,-2931.7]],'slats');
  fence(c,[[15489,-2845],[15487,-2853.6],[15490.5,-2854.4]],'slats');
  fence(c,[[15402,-2812.1],[15405.6,-2801.9],[15407,-2773.7],[15399.1,-2773.5]],'slats');
  fence(c,[[15375.2,-2774.5],[15374.1,-2796.9],[15383.4,-2797.7]],'slats');
  fence(c,[mix(workshopEdge[5],workshopEdge[6],.38),...workshopEdge.slice(6,12)],'board');
  fence(c.today,[...perimeter.slice(12),...perimeter.slice(0,9)],'wall');
}

function lamp(c,[x,z],dx,dz) {
  const base=c.at(x,z),p=(dy,d=0)=>[x+dx*d,base+dy,z+dz*d];
  const finish=paint('#97948a');
  shell(c.b,x,z,base-.2,base+7.67,.147,.087,finish,7);
  shell(c.b,x,z,base-.04,base+1.15,.155,.147,trim,7);
  shell(c.b,x,z,base+1.15,base+1.34,.152,.149,shadow,7);
  beam(c.b,p(6.45),p(7.09,1.35),.062,.077,metal);
  beam(c.b,p(7.09,1.35),p(7.1,1.84),.089,.13,metal);
  beam(c.b,p(7.1,1.5),p(7.1,2.19),.29,.139,zinc);
  beam(c.b,p(7.03,1.55),p(7.03,2.16),.226,.065,paint('#e9e1be'));
  const s=(v,h)=>[x+dz*v,base+h,z-dx*v];
  beam(c.b,s(-.53,7.39),s(.53,7.39),.098,.113,metal);
  for(const v of [-.4,.4])beam(c.b,s(v,7.41),s(v,7.59),.086,.09,trim);
  return [s(-.4,7.56),s(.4,7.56)];
}

function lights(c,line,u,v) {
  let last;
  for(const a of line){
    const next=lamp(c,a,u,v);
    if(last)for(const [j,b] of next.entries()){
      const mid=last[j],p=t=>{
        const q=mix(mid,b,t);
        q[1]-=2.3*t*(1-t);
        return q;
      };
      for(let i=1;i<=7;i++)beam(c.b,p((i-1)/7),p(i/7),.023,.026,shadow);
    }
    last=next;
  }
}

function sign(c) {
  const x=15479.3,z=-3113.3;
  const f=wallFrame([x-1.65,z-1.32],[x+1.65,z+1.32],c.at(x,z)),m=f.length/2;
  for(const u of [m-1.19,m+1.19])slab(c,f,u-.049,u+.049,-.33,2.06,-.139,-.051,zinc);
  slab(c,f,0,f.length,1.4,2.19,-.071,.033,shadow);
  face(c,f,.052,f.length-.052,1.448,2.14,.044,trim);
  wallText(c.b,(u,y)=>f.point(m-u,1.61+y,.057),'ЦЕНТРАЛЬНЫЙ',.054,shadow);
}

function line(c,a,b) {
  const f=wallFrame(a,b,0),p=(u,h,d)=>f.point(u,rel(c,f,u,0)+h,d);
  for(const u of [0,f.length]){
    beam(c.b,p(u,-.21,0),p(u,1.89,0),.062,.072,metal);
    beam(c.b,p(u,1.86,-.85),p(u,1.86,.85),.058,.052,metal);
  }
  for(const q of [-.69,-.22,.22,.69]) {
    const s=p(0,1.88,q),t=p(f.length,1.88,q),m=mix(s,t,.5);
    m[1]-=.16;
    beam(c.b,s,m,.017,.022,zinc);
    beam(c.b,m,t,.017,.022,zinc);
  }
}

export function flowers(c,id,side,u,fill) {
  const f=frames(house(id),0)[side];
  // Edge boards and low planting sit just outside the concrete skirt.
  const end=u+3.8;
  mat(c,rect(f,u,end,.57,1.53),'#635540',.069,1.18);
  for(const d of [.56,1.53]) {
    const p=t=>f.point(t,rel(c,f,t,d)+.101,d);
    beam(c.b,p(u),p(end),.07,.169,paint('#adaca2'));
  }
  for(const d of [u,end]){
    const y=rel(c,f,d,1.06);
    slab(c,f,d-.04,d+.04,y-.14,y+.176,.52,1.56,'#adaca2');
  }
  c.detail(n=>{
    for(let j=0;j<16;j++){
      const [x,z]=point(f,u+.21+(j%8)*.458,j<8?.844:1.26),h=c.at(x,z)+.086;
      const p=h+.216+.048*Math.sin(j*34);
      shell(n,x,z,h,p,.16,.108,paint(j%2?'#4a692c':'#617637'),5);
      disc(n,x,z,p,.111,paint(j%3?fill:'#efda8a'),5);
    }
  });
}

export function timber(c,a,b,n) {
  const f=wallFrame(a,b,0),L=f.length;
  occupy(c,rect(f,0,L,-.58,.58));
  for(let j=0;j<n;j++)for(let k=.115;k<L-.07;k+=.214) {
    const d=rel(c,f,k,0)+.096+j*.188;
    const ink=paint('#7f5f46'),face=paint(j%2?'#d5b27d':'#af875b');
    beam(c.b,f.point(k,d,-.53),f.point(k,d,.53),.20,.186,ink);
    c.detail(m=>block(m,f,k-.081,k+.081,d-.078,d+.077,.527,.54,face));
  }
}

// Short grasses and flowers along the unmown edges. Keep the asphalt-free
// central track, the footpath and every opening clear even at close range.
function margin(c,a,b,width=.62) {
  const f=wallFrame(a,b,0),L=f.length;
  const palette=['#6e733e','#899446','#929456','#9e9f62','#777f38'].map(paint);
  c.detail(n=>{
    for(let i=0;i<L*8;i++){
      const u=(i+.5)*.125,d=width*Math.sin(18*u+a[0])*(.65+.34*Math.cos(u*33));
      const y=rel(c,f,u,d)-.043;
      const h=.186+.058*Math.sin(u*22)+.043*Math.sin(2.14*u);
      const s=.032+.015*Math.cos(u*35);
      for(let j=-1;j<=1;j++){
        const p=(dx,dy,dz)=>f.point(u+dx,y+dy,d+dz);
        n.face(p(-s,0,j*s),p(s,0,-j*s),p(s*j*2,h*(j===0?1.35:1),.074*j),palette[(i+j+6)%5]);
      }
    }
  });
}

function gardenEdges(c) {
  for(const [a,b,w] of [
    [[15503,-2859.8],[15541,-2861.1],.83],[[15492,-2854.2],[15531,-2854.5],.65],
    [[15541.9,-2878.3],[15543,-2862],.65],[[15499,-2823.4],[15531.6,-2821.8],.57],
    [[15506,-2893],[15525,-2904.9],.62],[[15423,-2985.2],[15434,-2983.3],.42],
    [[15418.6,-2992.9],[15416.8,-2985.5],.36],[[15421.6,-2997.4],[15436.7,-3026.8],.28],
    [[15393,-2913.2],[15379.5,-2887.8],.57],[[15389,-2931.4],[15395.4,-2950.7],.41],
    [[15188,-2942.6],[15198.5,-2940.8],.45],[[15143,-2936.2],[15151,-2934],.25],
    [[15235,-2949.5],[15245,-2965],.76],[[15236,-2916.8],[15248,-2934],.63],
    [[15417.1,-2885.6],[15414.2,-2895.1],.31],[[15429.4,-2883.3],[15434.3,-2869.1],.49],
    [[15437.2,-2815.8],[15442.5,-2805.8],.32],[[15430.7,-2923.8],[15440.3,-2927.4],.42]
  ])margin(c,a,b,w);
  fence(c,[[15437.1,-3027.9],[15444,-3021.1],[15453,-3010.6]],'slats');
  fence(c,[[15437.1,-3027.9],[15431.7,-3016.8]],'slats');
  fence(c,[[15427.6,-3008.7],[15422,-2998.2],[15437.4,-2995.4]],'rail');
  fence(c,[[15453,-2994.7],[15459,-2990.3],[15470.2,-2984.7]],'slats');
  fence(c,[[15540.3,-2877.5],[15543,-2863.6],[15539.1,-2862.5]],'rail');
  fence(c,[[15498.5,-2860.9],[15519,-2861.8],[15533.6,-2862.3]],'slats');
  fence(c,[[15437,-2832.2],[15439.8,-2824.2]]);
  fence(c,[[15445.3,-2814.9],[15447.8,-2805.5]]);
}

function lorry(c) {
  const wheels=[[-1.99,1.14,.47,.37],[2.32,1.11,.47,.27]];
  const f=groundedVehicleFrame([15195.9,-2936.36],244,1,(x,z)=>c.at(x,z)+.052,wheels);
  const options={paint:'#708891',body:'#735b45'};
  drawVehicle(c.b,'gaz3307Flat',f,options);
  c.detail(n=>drawVehicle(n,'gaz3307Flat',f,options,true));
  occupy(c,[[3.27,-1.17],[3.27,1.17],[-3.26,1.17],[-3.26,-1.17]].map(([u,d])=>xz(f(u,d,.1))));
}

function farm(c) {
  lorry(c.today);
  // Stacked timber below the long barns.
  timber(c,[15182.7,-2925.1],[15189,-2926.2],4);
  timber(c,[15428,-2996.5],[15435,-2994.3],4);
  const front=frames(house(461),0)[5];
  tank(c,front,.71,1.12,'#527177');
  tank(c,front,1.42,1.12,'#815c4b');
}

export function surroundings(c) {
  gardenPlots(c);
  gardenEdges(c);
  farm(c);
  sign(c.today);
  lights(c,[[15462,-3085.4],[15440,-3052.7],[15423.6,-3024.5],[15410.4,-2993.3],
    [15402.4,-2968.8],[15391.9,-2938.3],[15379.4,-2909],[15362,-2880.9],[15342.9,-2858.1]],.92,.37);
  lights(c,[[15350,-2849.3],[15367,-2843.2],[15396.1,-2847.5],[15410.6,-2849.4],
    [15436,-2853.4],[15459,-2856.7]],0,1);
  lights(c,[[15440,-2844],[15445,-2829],[15453,-2806],[15465,-2795]],.96,-.3);
  line(c,[15424.6,-2877.6],[15427.4,-2868.9]);
  line(c,[15411.4,-2898.5],[15414.2,-2889.8]);
  flowers(c,431,2,7.32,'#ce614b');
  flowers(c,431,2,23.91,'#e0a049');
  flowers(c,364,0,22.4,'#b66771');
  flowers(c,379,2,5.85,'#c45b48');
  flowers(c,411,0,6.38,'#e0a049');
  timber(c,[15433,-3057],[15437,-3054.3],4);
  timber(c,[15446,-3079.3],[15442,-3081.9],5);
  timber(c,[15152,-2932.1],[15144.6,-2929.1],4);
  timber(c,[15177,-2906.3],[15172,-2904.4],4);
  parked(c.today,[15416.4,-2855.7],162,'#d2cbbc','vaz2109',.056);
  parked(c.today,[15424.1,-2857.8],342,'#8d4437','niva',.056);
  parked(c.today,[15426.9,-2842.7],348,'#545c60','vaz2109',.056);
  parked(c.today,[15381.5,-2835.4],81,'#716348','niva',.057);
  parked(c.today,[15444.8,-2795.7],165,'#d1d1c3','vaz2109',.056);
  parked(c.today,[15484.5,-3017.3],341,'#6a7f89','niva',.056);
}
