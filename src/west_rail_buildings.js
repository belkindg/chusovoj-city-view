import {beam} from './plant.js';
import {plane,block} from './architecture.js';
import {col,window as sash} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {middle} from './west_houses.js';
import {base,cover,drain,entry,trim,white} from './west_kalino_forms.js';
import {C,block as box,frame} from './west_rail_parts.js';
import {octagon,tank} from './west_rail_towers.js';

// Low white service building by the south stairs, the long cream shed and
// the red roof visible beyond it on the view towards the west throat.
// https://railwayz.info/photolines/photo/116539
function office(c,b,Y) {
  const small=b.custom==='stationOffice',shed=b.custom==='longOffice';
  const plinth=small?'#a43940':'#783e38';
  const h=b.height,wall=col(b.wall);
  const faces=base(c,b.p,Y,h,wall,small?c.brick:c.plaster,small?.335:.459,plinth);
  const paint=small?col('#a64d51'):wall;
  cover(c,b.p,Y+h,small?1.391:shed?1.108:2.227,col(b.roof),'gable',paint);
  const openings=small?
    [[2.4,11.247],[],[2.15,6.648,10.858],[]]:
    shed?[[3.526,7.201,11.12,15.784,19.494,24.224,29.577,32.837],[],[6.246,11.7,21.87,29.57],[]]:
    [[2.11,4.715,7.248,12.16,14.775,17.37],[2.071,5.26,8.473,11.755],
     [2.441,6.62,10.62,14.692,17.546],[2.254,5.554,8.651,11.975]];
  for(const [i,f]of faces.entries()) {
    trim(c,f,h,small?col('#78706c'):white);
    for(const s of openings[i]) {
      const y=small?1.017:shed?1.18:1.365,w=small?1.126:shed?1.014:1.492,H=small?1.45:shed?1.32:1.874;
      sash(c,f,s,y,w,H,i*131+Math.round(s*25),{trim:white,civic:!shed});
      if(small||shed)for(let j=1;j<=7;j++){
        const u=s+w*(j/8-.5);
        beam(c.fine,f.point(u,y,.17),f.point(u,y+H,.17),.02,.018,C.bright);
        if(j===4)beam(c.fine,f.point(s-w/2,y+.206,.174),f.point(s+w/2,y+H-.156,.174),.026,.024,C.zinc);
      }
    }
    if(i%2===0) {
      drain(c,f,.41,h,.229,C.zinc);
      if(!small)drain(c,f,f.length-.575,h,.232,C.zinc);
    }else if(small) {
      block(c.detail,f,-.16,f.length+.16,h-.037,h+.109,-.017,.301,C.iron);
      for(let j=0;j<7;j++)
        plane(c.fine,f,f.length/2-.32,f.length/2+.32,h+.256+.065*j,h+.291+.065*j,.043,C.charcoal);
    }
  }
  const rear=faces[3],side=faces[1];
  if(small) {
    // The striped red brick side faces the tracks, the gable door the stairs.
    const front=faces[0];
    for(let i=0;i<5;i++)for(const [s,t]of [[0,1.301],[3.421,5.554],[8.024,10.117],[12.45,front.length]])
      plane(c.detail,front,s,t,.521+i*.604,.784+i*.604,.034,col('#a96558'));
    entry(c,side,3.259,.978,2.199,.166,.522,{glazed:false,paint:'#787d7d',landing:.396});
    entry(c,front,6.797,1.065,2.105,.227,.956,{glazed:false,paint:'#884e42',landing:.562});
  }else if(shed){
    // A roller gate within the narrow gable, with a steel diamond grille.
    const s=side.length/2,w=2.024;
    block(c.detail,side,s-w,s+w,.169,2.966,.016,.123,white);
    plane(c.detail,side,s-w+.097,s+w-.097,.219,2.86,.139,C.shadow);
    for(let i=0;i<16;i++) {
      const a=s-w+.113+i*.236;
      plane(c.detail,side,a,a+.063,.237,2.88,.156,C.grey);
    }
    for(const y of [.308,1.574,2.747])block(c.fine,side,s-w,s+w,y,y+.056,.139,.223,C.zinc);
    for(const d of [-1,1])
      beam(c.fine,side.point(s-w+.139,d<0?.391:2.698,.201),side.point(s+w-.139,d>0?.391:2.698,.201),.061,.068,C.zinc);
    entry(c,faces[0],27.01,1.266,2.041,.309,1.13,{glazed:false,paint:'#797f7b',shade:'#915848'});
    entry(c,rear,rear.length/2,2.994,2.821,.13,.457,{glazed:false,paint:'#9f9274'});
  }else {
    for(const f of faces) {
      plane(c.detail,f,0,f.length,3.799,3.983,.039,white);
      for(const s of [0,f.length-.326])block(c.detail,f,s,s+.326,.413,h-.164,.002,.105,white);
    }
    entry(c,faces[0],9.767,1.377,2.28,.477,1.37,
      {paint:'#626e70',shade:'#903f47',landing:.817,width:2.336});
    const u=side.length*.5;
    block(c.detail,side,u-1.137,u+1.137,h+.258,h+.958,.01,.076,C.bright);
    for(let j=0;j<10;j++)plane(c.fine,side,u-.988,u+.988,h+.301+.059*j,h+.339+.059*j,.091,C.shade);
  }
}

function star(batch,P,s,q,y,r,depth) {
  const pt=i=>P(s+Math.sin(Math.PI*i/5)*(i%2?r*.427:r),q,y+Math.cos(Math.PI*i/5)*(i%2?r*.427:r));
  for(let i=0;i<10;i++) {
    batch.face(pt(i),pt(i+1),P(s,q-depth,y),i%2?C.red:C.wine);
    batch.face(pt(i+1),pt(i),P(s,q+depth,y),i%2?C.wine:C.red);
  }
}

// Village memorial on the short path off the passenger platform.
// https://yandex.ru/maps/org/142544647745/
function monument(c,b,P) {
  const height=b.height;
  box(c.b,P,0,0,.003,3.154,2.513,.131,C.curb);
  for(let j=0;j<10;j++)for(let i=0;i<9;i++)
    box(c.fine,P,(i-4)*.335,(j-4.5)*.239,.071,.328,.232,.029,(i+j)%5?C.concrete:C.slab);
  box(c.b,P,0,0,.099,1.601,.924,.167,C.slab);
  const rim=(i,r,h)=>P(i===0||i===3?-r:r,i<2?-r:r,h);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    c.b.quad(rim(i,.356,.175),rim(j,.356,.175),rim(j,.154,height),rim(i,.154,height),
      i%2?C.stone:C.concrete);
    c.b.face(rim(i,.154,height),rim(j,.154,height),P(0,0,height+.053),C.slab);
  }
  beam(c.b,P(0,0,height),P(0,0,height+.373),.033,.033,C.wine);
  star(c.b,P,0,0,height+.351,.189,.05);
  // The plaque follows the taper of the monument. Read from the platform.
  const front=(y,d)=>-.356+.202*(y-.175)/(height-.175)-d;
  const f={point:(x,y,d)=>P(x,front(y,d),y)};
  plane(c.detail,f,-.204,.204,1.153,1.572,.011,C.wine);
  plane(c.detail,f,-.198,.198,1.159,1.567,.014,C.charcoal);
  for(const [s,y,w]of [['ПАМЯТЬ ГЕРОЯМ 1918',1.537,.316],['ВЕЧНАЯ ПАМЯТЬ ГЕРОЯМ',1.356,.34],
    ['ПАВШИМ В БОЯХ ЗА',1.323,.301],['ОСВОБОЖДЕНИЕ РОДИНЫ',1.29,.331]])
    lettering(c.letters,f,s,0,y,.017,w,.035,'#eee8d8');
  for(let j=0;j<5;j++)for(let i=0;i<8;i++)
    plane(c.fine,f,-.167+i*.042,-.131+i*.042,1.503-.027*j,1.506-.027*j,.017,C.curb);
  for(const sign of [-1,1]){
    beam(c.detail,f.point(-sign*.029,1.17,.02),f.point(sign*.155,1.244,.02),.004,.004,C.yellow);
    for(let j=0;j<5;j++) {
      const s=(.029+.027*j)*sign,y=1.183+j*.012;
      c.detail.face(f.point(s,y,.02),f.point(s-.007*sign,y+.017,.02),f.point(s+.004*sign,y+.029,.02),C.cream);
      c.detail.face(f.point(s,y,.02),f.point(s+.012*sign,y-.007,.02),f.point(s+.035*sign,y,.02),C.cream);
    }
  }
  star(c.detail,P,0,front(1.222,.028),1.222,.043,.006);
}

export function detail(cell,ground,context,plan) {
  for(const b of plan.buildings) {
    if(!b.custom)continue;
    const [x,z]=middle(b.p),c=cell(x,z),Y=c.at(x,z);
    const P=frame([x,Y,z],[.8859507,-.4637795]);
    if(b.custom==='octagon')octagon(c,b,P);
    else if(b.custom==='tank')tank(c,b,P);
    else if(b.custom==='monument')monument(c,b,P);
    else office(c,b,Y);
  }
}
