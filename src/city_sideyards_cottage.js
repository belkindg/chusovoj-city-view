import {block} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,levels,frames,solid,light,entry,plaque,trim,metal,shadow,zinc} from './newtown_forms.js';
import {point,rel,rect,mat,slab,face,occupy,fence,tunnel,bush,bed,patch,parked,stock,joints,metalRoof} from './city_sideyards_site.js';

function cladding(c,f,y,t){
  c.detail(batch=>{
    const n=Math.ceil(f.length/1.74),width=f.length/n;
    for(let i=0;i<n;i++){
      const shift=(i+1)%2?1:-1;
      for(let h=y-width;h<t;h+=.208){
        const l=Math.max(0,y-h),r=Math.min(width,t-h);
        if(r-l<.017)continue;
        const q=(x,z)=>f.point(width*(i+(shift===1?0:1))+x*shift,h+x+z,.012);
        batch.quad(q(l,0),q(r,0),q(r,.016),q(l,.016),paint('#875533'));
      }
    }
  });
  for(const u of [0,f.length-.164])slab(c,f,u,u+.164,y-.03,t+.05,-.06,.043,'#945732');
  slab(c,f,0,f.length,y-.03,y+.093,.011,.072,'#86522d');
}

function carved(c,f,u){
  const y=1.02,t=2.571,w=.89;
  light(c,f,u,y,w,t-y,1,0,'#f1e9db',.024);
  for(const s of [-1,1]){
    const x=u+s*.471;
    slab(c,f,x-.069,x+.069,y-.112,t+.215,.031,.123,'#f3ebdf');
    face(c,f,x-.011,x+.011,y-.047,t+.102,.125,'#c4baa7');
  }
  slab(c,f,u-.52,u+.52,t-.028,t+.096,.033,.161,'#eee9da');
  slab(c,f,u-.515,u+.515,t+.095,t+.286,.032,.052,'#57382b');
  for(const [a,h,d]of [[.555,.29,.163],[.601,.349,.193],[.63,.393,.218]])
    slab(c,f,u-a,u+a,t+h-.042,t+h,.055,d,'#eee6d6');
  // White crossed scrolls sit in a dark open band below each projecting cap.
  c.detail(batch=>{
    for(let i=0;i<4;i++){
      const l=u-.459+.228*i,r=l+.228;
      for(const side of [0,1]){
        const a=side?t+.269:t+.119,b=side?t+.112:t+.277;
        beam(batch,f.point(l,a,.113),f.point(r,b,.113),.031,.038,trim);
        block(batch,f,l-.021,l+.026,a-.022,a+.021,.089,.144,trim);
      }
    }
  });
}

function gableEnd(c,f,eave,peak,wood,slot){
  const L=f.length,half=L*.5;
  c.b.face(f.point(0,eave-.012),f.point(L,eave-.012),f.point(half,peak+.01),paint(wood));
  if(slot){
    face(c,f,half-.638,half+.638,eave-.011,peak-.993,.042,'#362c28');
    slab(c,f,half-.078,half+.078,eave,peak-.45,.032,.089,'#ddc3a0');
    return;
  }
  for(let y=eave+.13;y<peak-.061;y+=.168){
    const l=half*(y-eave)/(peak-eave);
    face(c,f,l,L-l,y,y+.019,.011,'#713c26');
  }
  light(c,f,half,eave+1.291,.458,.707,1,2,'#eee3cf',.042);
}

function roof(c,f,depth,eave,rise,wood,slot=false){
  const L=f.length,h=L*.5,top=eave+rise;
  const over=slot?.27:.413;
  const ridge=d=>f.point(h,top,d),color=slot?'#7c303a':'#782c37';
  for(const u of [-over,L+over]){
    const edge=d=>f.point(u,eave-.151,d);
    metalRoof(c,edge(.56),edge(-depth-.39),ridge(.56),ridge(-depth-.39),color,true);
    beam(c.b,edge(.562),ridge(.562),.13,.154,paint('#8b482e'));
  }
  // Scalloped skirt under the street gable.
  const l=-.224,r=L+.224;
  metalRoof(c,f.point(l,eave+.329,-.037),f.point(r,eave+.329,-.037),
    f.point(l,eave-.137,.682),f.point(r,eave-.137,.682),slot?'#7d2f33':'#652c27');
  if(!slot){
    const step=(r-l)/22;
    for(let j=0;j<22;j++){
      const u=l+j*step;
      c.b.quad(f.point(u,eave-.132,.696),f.point(u+step*.87,eave-.132,.696),
        f.point(u+step*.61,eave-.271,.697),f.point(u+step*.27,eave-.271,.697),paint('#692f25'));
    }
  }
  gableEnd(c,f,eave,top,wood,slot);
}

// The blockwork is contiguous with the timber house in the August 2025
// panorama. The open storage bay is modelled to the back wall of its recess.
function unfinished(c,f){
  const box=rect(f,17.32,23.52,-12.49,-1.26),Y=levels(c.at,box).hi;
  const end=solid(c,box,Y,3.361,'#d8cbb7','plaster',.284,'#9d8a78');
  occupy(c,box);
  for(const a of end)joints(c,a,.286,3.36,.623,.292);
  roof(c,end[0],end[1].length,3.361,2.995,'#b9a68e',true);
  gableEnd(c,end[2],3.361,6.356,'#b9a68e',true);
  light(c,end[0],3.34,1.06,2.278,1.62,3,0,'#806752',.033);
  for(const u of [2.754,8.07]){
    slab(c,end[1],u-.98,u+.98,1.076,2.512,-.008,.037,'#534435');
    face(c,end[1],u-.91,u+.91,1.156,2.462,.049,'#302d26');
  }
  // A low connecting roof and the small projecting gable over the wide bay.
  const l=11.92,r=17.32,z=-1.26,T=3.331;
  const b=rect(f,l,r,-12.33,-4.71),base=levels(c.at,b).hi;
  const walls=solid(c,b,base,3.06,'#ae9e88','plaster',.166);
  occupy(c,b);
  entry(c,walls[0],.943,.156,.966,2.13,'#554238',0,false);
  stock(c,f,14.06,16.57,-3.61,1.05,12,'#9c744d');
  for(const [u,v]of [[l,l+.23],[13.54,13.83],[16.94,r]]){
    const pillar=rect(f,u,v,z-.416,z);
    const fs=solid(c,pillar,base,T,'#d9cbb8','plaster',.18);
    joints(c,fs[0],.2,T);
    occupy(c,pillar);
  }
  const front=frames(rect(f,l,r,-8.08,z),base)[0];
  for(const u of [l+.015,r-.015]){
    const wall=(v,d)=>f.point(u,v,d);
    c.b.quad(wall(3.022,z),wall(T+.24,z),wall(4.623,-5.73),wall(3.02,-12.33),paint('#af8359'));
  }
  face(c,walls[2],0,walls[2].length,2.987,3.195,.017,'#997554');
  slab(c,front,0,r-l,2.72,T,-.452,.01,'#c5b7a0');
  slab(c,front,0,r-l,T-.148,T+.021,.017,.328,'#b49770');
  slab(c,front,0,r-l,2.889,2.948,-11.07,-.049,'#875f40');
  metalRoof(c,f.point(l,T,.052),f.point(r,T,.052),
    f.point(l,4.644,-5.73),f.point(r,4.644,-5.73),'#863843',true);
  metalRoof(c,f.point(l,4.644,-5.73),f.point(r,4.644,-5.73),
    f.point(l,3.052,-12.57),f.point(r,3.052,-12.57),'#82303a',true);
  c.b.face(f.point(l+.92,T+.032,-.451),f.point(r-.55,T+.032,-.451),f.point(14.88,4.576,-.451),paint('#553428'));
  for(const u of [l+.92,r-.55])
    metalRoof(c,f.point(u,T+.032,-.339),f.point(u,3.966,-2.69),
      f.point(14.88,4.576,-.339),f.point(14.88,4.61,-4.921),'#803342',true);
  mat(c,rect(f,12.034,17.17,-4.69,2.95),'#9b825e',.055);
}

export function metrostroyevskaya(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[1],p=(u,d)=>point(f,u,d);
  const box=rect(f,4.792,11.92,-10.96,-1.1),Y=levels(c.at,box).hi;
  const E=3.444,H=2.965;
  const [g,left,rear,right]=solid(c,box,Y,E,'#bc7f4d','plaster',.379,'#8d6754');
  occupy(c,box);
  for(const a of [g,left,right,rear])cladding(c,a,.378,E-.112);
  for(const u of [2.015,3.64,5.27])carved(c,g,u);
  carved(c,right,7.076);
  light(c,right,1.603,1.362,.819,.963,2,3,'#d6c8ae',.021,true);
  light(c,rear,1.694,1.152,1.061,1.32,2,5,'#d9d2bc',.02);
  entry(c,rear,5.23,.396,1.069,2.128,'#744833',0,true,true);
  roof(c,g,right.length,E,H,'#a05831');
  gableEnd(c,rear,E,E+H,'#9c5837',false);
  plaque(c,g,g.length-.278,2.931,.093,'142',.441,.237,'#64483c','#f2dfbb');
  for(const [y,h,col]of [[3.081,.074,'#926543'],[3.16,.082,'#65442f'],[3.242,.105,'#78502f']])
    slab(c,g,-.085,g.length+.085,y,y+h,.023,.187,col);
  c.detail(batch=>{
    for(let i=0;i<64;i++){
      const u=.01+i*.111;
      batch.face(g.point(u,3.119,.203),g.point(u+.084,3.119,.203),g.point(u+.029,3.024,.203),paint('#d6c4a8'));
    }
  });
  const chimney=(u,d,b,t,w,ink)=>{
    const p=(h)=>g.point(u,h,d);
    pipe(c.b,[p(b),p(t)],w,ink,9,true);
    pipe(c.b,[p(t+.024),p(t+.084)],w*1.65,metal,9,true);
  };
  chimney(3.28,-4.404,5.851,6.851,.119,shadow);
  chimney(.942,-7.97,3.944,6.393,.086,zinc);
  chimney(.33,-9.037,3.411,5.248,.072,zinc);
  unfinished(c,f);
  const pipeCol=paint('#ddaf37'),x=6.02,d=3.465;
  const gas=[[x,-.091,d],[x,1.943,d],[x,2.073,d-.159],[x,2.074,-.643],
    [x,2.084,-.798],[4.59,2.084,-.799],[4.59,2.084,-2.478],[4.826,2.084,-2.481]];
  for(let i=1;i<gas.length;i++)pipe(c.b,[f.point(...gas[i-1]),f.point(...gas[i])],.037,pipeCol,7);
  pipe(c.b,[f.point(x,-.1,d),f.point(x,.592,d)],.072,pipeCol,7);
  slab(c,f,x+.068,x+.204,.994,1.236,d-.023,d+.041,'#e5ac2d');
  for(const y of [.68,1.462])slab(c,f,x-.061,x+.061,y,y+.056,d-.054,d+.054,metal);
  const q=u=>p(u,3.17+.016*u);
  fence(c,[2913.88,1396.93],q(6.05),1.655,'#8a7965');
  fence(c,q(6.05),q(12.062),1.774,'#974f3a');
  fence(c,q(13.519),p(17.06,3.743),1.91,'#785444','tight');
  fence(c,p(17.06,3.743),[2883.15,1384.8],1.736,'#827364','tight');
  parked(c,p(9.76,4.923),293,'#39393c','niva',.011);
  mat(c,[p(11.821,5.872),p(13.548,5.872),p(13.333,1.25),p(12.01,1.25)],'#a78c68',.086);
  bush(c,p(4.77,.639),1.657,2.76,'#496129');
  bush(c,p(3.448,.183),1.347,1.86,'#5f743d');
  tunnel(c,rect(f,-1.32,1.72,-13.13,-6.608));
  tunnel(c,rect(f,-6.97,-4.42,-14.42,-8.71));
  bed(c,f,-6.53,.872,-2.1,.974,'#68812d','#dc9783');
  bed(c,f,-6.53,.872,-4.06,.964,'#537231');
  patch(c,f,-7.57,3.73,-.41,2.87,82,.833,'#667b38','#e6e3bd');
  stock(c,f,-6.938,-2.361,4.33,.718,12,'#9c6e47',true);
}
