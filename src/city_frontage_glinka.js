// Глинки, 13. Вход виден в створе между сараем и решёткой красного гаража.
// Подводим дорожку к свободному концу решётки, сам гараж принадлежит city_pairs.
import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {paint,light,steps,trim,glass} from './newtown_forms.js';
import {land,lane,segment,boards,corrugated,gable,lean,slope,fence,white,dark} from './city_pairs_forms.js';
import {building,mesh,reveal,rearDoor,poles} from './city_frontage_yard.js';

function yellow(c,f){
  const ivory=paint('#d9d3aa'),pale=paint('#d1ccad'),silver=paint('#b3bcb8');
  const faces=building(c,f,10.697,16.177,-10.931,3.489,3.083,ivory,'plaster',.197,'#a1967f');
  const [v,side,back]=faces,w=v.length,m=1.26;
  corrugated(c,v,0,w,.168,3.081,ivory,.028,.143);
  corrugated(c,side,0,side.length,.204,3.08,pale,.012,.169);
  const h=x=>4.459-(x<m?(m-x)*.392:(x-m)*1.372/(w-m));
  const p=(x,d)=>v.point(x,h(x),d);
  for(const d of [0,-side.length]){
    c.b.face(v.point(0,3.078,d),p(0,d),p(m,d),ivory);
    c.b.face(v.point(0,3.078,d),p(m,d),p(w,d),ivory);
    c.b.face(v.point(0,3.078,d),p(w,d),v.point(w,3.078,d),ivory);
  }
  c.b.quad(v.point(0,3.076,0),p(0,0),p(0,-side.length),v.point(0,3.076,-side.length),ivory);
  for(const x of [w+.243,-.238]){
    slope(c,p(x,.226),p(x,-side.length-.221),p(m,.226),p(m,-side.length-.221),silver,.23,trim);
    beam(c.b,p(m,.231),p(x,.231),.071,.081,trim);
  }
  beam(c.b,p(m,.231),p(m,-side.length-.226),.097,.082,silver);
  c.detail(n=>{
    for(let x=.112;x<w-.015;x+=.143)
      plane(n,v,x-.013,x+.008,3.08,h(x)-.014,.046,paint('#bdb58f'));
  });
  // Фрамуга и две филёнки на красно-коричневой двери.
  const u=2.584,y=.276;
  block(c.b,v,u-.606,u+.605,.016,y+2.178,.037,.147,pale);
  block(c.b,v,u-.553,u+.558,y,y+2.135,.092,.19,dark);
  plane(c.b,v,u-.493,u+.486,y+.023,y+2.078,.203,paint('#78362b'));
  for(const [a,b] of [[.166,.784],[.973,1.907]]){
    block(c.b,v,u-.401,u+.398,y+a,y+b,.198,.218,paint('#552f27'));
    plane(c.b,v,u-.363,u+.362,y+a+.051,y+b-.053,.224,paint('#774234'));
  }
  block(c.b,v,u-.464,u-.406,1.158,1.493,.215,.268,trim);
  block(c.b,v,u-.456,u-.282,1.376,1.423,.266,.307,trim);
  plane(c.b,v,u-.023,u+.025,y+1.574,y+1.622,.235,trim);
  block(c.b,v,u-.565,u+.562,y+2.24,y+2.596,.031,.125,pale);
  plane(c.b,v,u-.51,u+.509,y+2.279,y+2.55,.14,glass[0]);
  steps(c,v,u,y,1.831,.057,.738);
  light(c,back,2.28,1.089,1.511,1.175,2,2,white,.037,true);
  block(c.b,side,4.507,4.953,2.794,5.324,-1.416,-.905,paint('#91513b'));
  block(c.b,side,4.481,4.982,5.145,5.258,-1.445,-.865,paint('#78452e'));
}
function summerGarden(c,f){
  const lattice=segment(f,[19.704,8.979],[21.971,7.764]);
  mesh(c,lattice,0,lattice.length,.985,'#3e6b71',.164);
  const side=segment(f,[21.971,7.764],[22.093,-9.823]);
  fence(c,side,0,side.length,1.362,'#726152','pale',2.709);
  const wood=segment(f,[21.968,7.784],[21.47,15.917]);
  fence(c,wood,0,wood.length,1.705,'#70614f','pale',2.025);
  const other=segment(f,[-3.531,5.811],[-3.67,-11.627]);
  fence(c,other,0,other.length,1.424,'#836e57','picket');
  lane(c,f,[[12.657,3.719],[13.748,3.728],[13.658,5.635],[14.709,6.515],
    [17.079,7.874],[19.306,8.721],[20.41,10.731],[20.358,15.238],[19.068,15.827],
    [19.353,11.856],[18.393,9.474],[16.643,8.918],[14.27,7.326],[12.608,6.271]],'#a08f74');
  // Заросший цветник с несколькими кистями сирени справа от крыльца.
  c.detail(n=>{
    for(let i=0;i<16;i++){
      const x=11.19+.569*Math.sin(i*2.063),d=5.779+.632*Math.cos(3.396*i);
      const y=land(c,f,x,d),t=y+.572+.253*Math.sin(6.615*i);
      beam(n,f.point(x-.062,y,d+.08),f.point(x,t,d),.024,.032,paint('#5d7141'));
      for(let j=0;j<4;j++){
        const u=x+.079*Math.sin(i+1.84*j),h=t+.041*j;
        beam(n,f.point(u,h,d),f.point(u+.033,h+.084,d+.041),.083,.084,paint(j%2?'#ad5a8a':'#bd84b2'));
      }
    }
  });
  poles(c,f,[[-4.394,7.827,7.609],[21.869,7.496,7.203]],2,[[1,9.338,2.287,4.277]]);
}
export function glinka13(c,r,f){
  const wall=paint('#b9b1ab'),turquoise=paint('#408e85');
  const [v,,rear,side]=building(c,f,3.626,13.211,-5.343,2.242,4.178,wall,'plaster',.644,'#928a7d');
  gable(c,side,9.59,4.178,2.857,turquoise,'#c3c5c3','#45846a',.34,.121);
  for(const q of [v,side,rear])boards(c,q,.642,4.172,wall,.025,.159,true);
  for(const u of [1.994,4.141])reveal(c,v,u,1.914,1.094,1.56,1,1,white);
  for(const u of [1.769,4.932])light(c,side,u,1.713,1.243,1.553,2,2,white,.023);
  light(c,rear,5.946,1.813,1.691,1.546,2,5,white,.034);
  block(c.b,v,5.938,6.419,1.147,1.762,.027,.091,paint('#a18d81'));
  const small=building(c,f,-.113,3.647,-5.301,1.814,2.147,'#856f54');
  lean(c,small[0],7.139,2.149,.534,'#b7b8b0','#876843','#786857',.21,true);
  boards(c,small[0],.187,2.14,'#866e54');
  rearDoor(c,small[0],1.381,.116,'#665139');
  const tail=building(c,f,16.136,18.539,-11.178,.046,2.633,'#988665');
  lean(c,tail[0],11.247,2.638,-.422,'#a2aca6','#ad9e80','#958869',.29,true);
  boards(c,tail[0],.261,2.625,'#928366');
  yellow(c,f);
  summerGarden(c,f);
}
