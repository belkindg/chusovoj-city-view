import { block, plane } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, tone, zinc, metal, shadow, glass, drain, pad, flat, gable, plaque, shaft, surface } from './newtown_forms.js';
import { grade, strip } from './old_inner_forms.js';
import { chalk, rust, steel, joint, house, joints, column, vent, casement, dish, door, wiring, grill, aerial, condenser, obstacle } from './city_flats_facades.js';
import { flowers, verge } from './city_flats_yards.js';

function latticeBalcony(c,h,f,u,j){
  const y=h.cap+j*h.pitch,w=2.685,D=1.03;
  block(c.b,f,u-w/2-.09,u+w/2+.09,y-.168,y,-.046,D+.141,paint('#918a7e'));
  casement(c,f,u+.58,y+.122,.776,2.091,7*j,1);
  casement(c,f,u-.513,y+.808,1.258,1.406,j+4,2);
  const a=u-w/2,r=u+w/2;
  for(const x of [a,r]){
    beam(c.b,f.point(x,y,D),f.point(x,y+1.025,D),.054,.054,steel);
    beam(c.b,f.point(x,y+1.023,.039),f.point(x,y+1.023,D),.053,.055,steel);
    plane(c.b,f,x===a?a:r-.539,x===a?a+.539:r,y+.076,y+.94,D-.016,paint('#655953'));
  }
  for(const t of [.055,1.022])beam(c.b,f.point(a,y+t,D),f.point(r,y+t,D),.053,.053,steel);
  c.detail(b=>{
    for(let k=0;k<12;k++){
      const x=a+w*k/12,X=x+w/12;
      for(let j=0;j<3;j++){
        const p=(v,d)=>f.point(x+(X-x)*v,y+.057+.321*(j+d),D+.012);
        for(const z of [0,1]){
          const mid=p(z,.5);
          beam(b,p(.5,0),mid,.021,.022,steel);
          beam(b,mid,p(.5,1),.021,.023,steel);
        }
      }
    }
    for(const x of [a,r])for(let i=1;i<7;i++){
      const d=D*i/7;
      beam(b,f.point(x,y,d),f.point(x,y+1.021,d),.026,.026,steel);
    }
  });
}

// Molodyozhnaya 3: one common entrance and two small open balconies above
// it. The narrow windows break the thirteen axes into groups of 3+5+3.
export function dormitory(c,ring){
  const h=house(c,ring,5,2.854,.326,.858,'#d6d2c6','#d8d3c4');
  const [f,south,back,north]=h.all,L=f.length,T=h.top;
  flat(c,ring,h.y,T,'#726c63','#504b43',.114);
  for(const edge of h.all){
    const n=edge.length>20?13:4;
    joints(c,h,edge,n,'#c3bfaf',.037);
    surface(c.brick,edge,0,edge.length,T-1.022,T-.126,.035,'#d3c8b5',2.03,1.39);
    for(let k=0;k<3;k++){
      const t=T-.279-k*.103;
      block(c.b,edge,-.031,edge.length+.031,t-.093,t,-.026,.252-k*.063,tone('#cabfac',.92-.097*k));
    }
    for(let x=1.103;x<edge.length;x+=3.085)plane(c.b,edge,x-.096,x+.096,T-.974,T-.766,.057,shadow);
    c.detail(b=>{
      for(let i=0;i<n;i++){
        const a=(i+.503)*edge.length/n;
        for(const [k,expand] of [[2,.361],[4,.712],[7,.191]]){
          const seed=3*i+k,upper=h.cap+(seed%5)*h.pitch+.632;
          const x=a-.982+expand*1.677;
          const low=upper-((seed%3)*.202+.201);
          plane(b,edge,x-.143,x+.19,low,upper,.023,tone(h.wall,.828+.03*(seed%4)));
          plane(b,edge,x-.049,x+.092,low-.076,upper+.135,.029,tone(h.wall,.782+.034*(seed%6)));
        }
      }
    });
  }
  for(const edge of [f,back]){
    const x=edge.length/13;
    for(let i=0;i<13;i++){
      const u=(i+.5)*x,small=i===3||i===9;
      for(let j=0;j<5;j++){
        if(edge===f&&i===6&&(j===0||j===2||j===4))continue;
        const seed=i*19+j*7+(edge===f?2:1);
        casement(c,edge,u,h.cap+j*h.pitch+.802,small?1.112:2.035,1.391,seed,small?2:3);
      }
      if(edge===f&&i===0)grill(c,edge,u,h.cap+.807,2.041,1.392);
    }
    for(const x of [.006,.389,.611,.994])drain(c,edge,x*edge.length,grade(c,edge,x*edge.length),T,zinc,.209);
  }
  // Abraded limewash below the southern bank of windows.
  c.detail(b=>{
    for(const i of [1,3,9,10,11,12]){
      const x=(i+.5)*L/13;
      const reach=.38+.09*(i%5);
      const stain=(k,edge)=>{
        const u=(k-5)*reach*.189;
        const d=Math.sin(k*17.711+i*3.456)*.086;
        return f.point(x+u+d,.346+(edge?.094+.32*(1-u*u)+d*1.131:d),.032);
      };
      for(let k=0;k<10;k++)b.quad(stain(k,0),stain(k+1,0),stain(k+1,1),stain(k,1),paint('#c0b9ab'));
    }
  });
  for(let k=0;k<4;k++){
    shaft(c,f,L*(.132+k*.244),T,1.533,.839,-4.133,'#b9ac9e');
    shaft(c,f,L*(.126+k*.244),T,1.309,.937,-9.164,'#bbb1a4');
  }
  for(const j of [2,4])latticeBalcony(c,h,f,L*.5,j);
  verge(c,f,.115,L*.341,1.276,2.146,.296);
  verge(c,f,L*.647,L-.127,1.171,1.73,.257);
  const u=L*.5;
  surface(c.plaster,f,u-1.566,u+1.566,-.259,2.769,.041,'#abc6b6');
  const y=door(c,f,u,'#666a66',{width:1.135,span:1.758,lift:.103,style:'bare',walk:5.369,landing:.762});
  block(c.b,f,u-4.728,u+4.728,y+2.657,y+2.87,-.076,1.551,paint('#867f73'));
  block(c.b,f,u-4.747,u+4.747,y+2.861,y+2.931,-.045,1.609,paint('#756e63'));
  pad(c,strip(f,u-4.55,u+4.55,1.418,5.463),'#99958b',.061);
  wiring(c,f,.131,L*.831,3.226,.367,8);
  wiring(c,f,.333,L*.826,3.157,.176,9);
  dish(c,f,L-.843,6.388,.327,.343);
  dish(c,f,L-5.561,9.15,.266,.364);
  plaque(c,f,L-1.239,2.894,.083,'МОЛОДЁЖНАЯ 3',1.995,.258,'#e0ddce','#3b3835');
  for(const k of [.619,.788])column(c,h,south,south.length*k,1.083,Math.round(17*k));
  for(const k of [.368,.586,.785])column(c,h,north,north.length*k,1.041,Math.round(27*k),1);
  const middle=north.length*.533,step=grade(c,north,middle)+.561;
  for(const u of [middle-1.289,middle+1.289]){
    // Paired service doors on a common slab at the birch end.
    block(c.b,north,u-.506,u+.506,step,step+2.068,.031,.112,paint('#7a4032'));
    plane(c.b,north,u+.291,u+.318,step+.839,step+1.124,.131,steel);
  }
  const a=middle-2.783,r=middle+2.783;
  block(c.b,north,a-.188,r+.188,step+2.381,step+2.543,-.04,1.451,paint('#848176'));
  const drop=(step-grade(c,north,middle,1.915)-.037)/4;
  for(let j=0;j<4;j++)block(c.b,north,a,r,step-1.09,step-j*drop,j?1.281+(j-1)*.316:-.04,1.281+j*.316,paint('#938b7e'));
  c.collision.flight(north,a,r,1.281,.316,step,drop,4);
  c.detail(b=>{
    for(const x of [a+.068,r-.068]){
      beam(b,north.point(x,step+.816,.041),north.point(x,step+.816,1.231),.041,.04,steel);
      for(let i=0;i<9;i++)beam(b,north.point(x,step-.021,.07+i*.143),north.point(x,step+.818,.07+i*.143),.029,.029,steel);
    }
  });
}

// A pier separates the two glazed loggias on each gable. Fronts in the
// long elevations project slightly more than a metre, including the soffit.
function brickPier(c,f,l,r,y,t,d,fill){
  block(c.b,f,l,r,y,t,-.033,d,paint(fill));
  surface(c.brick,f,l,r,y,t,d+.018,fill,1.996,1.42);
  for(const x of [l-.007,r+.007]){
    const q=(v,u)=>f.point(x,v,u);
    c.brick.quad(q(y,.033),q(y,d),q(t,d),q(t,.033),paint(fill),
      [[0,y/1.42],[d/1.996,y/1.42],[d/1.996,t/1.42],[0,t/1.42]]);
  }
}
function gallery(c,h,f,u,w,style,seed,red,paired=false){
  // The south-east end of No 4 meets the bend on Molodyozhnaya.
  const D=red&&f===h.all[2]?.237:1.195,toneBrick=red?'#a75e42':'#d4cfc3';
  const a=u-w/2,r=u+w/2,l=a+.31,v=r-.31;
  for(const [x,X] of [[a,l],[v,r]]){
    brickPier(c,f,x,X,h.cap-.147,h.top-.167,D,toneBrick);
    block(c.b,f,x,X,h.lo-h.y-.276,h.cap-.126,-.032,D,paint('#e0d7c5'));
  }
  obstacle(c,f,a,r,0,D);
  for(let j=0;j<h.storeys;j++){
    const t=h.cap+j*h.pitch,T=t+h.pitch-.124,mode=style[j],k=seed+j;
    const solid=mode==='r'||!red;
    const lower=solid?(mode==='r'?'#baa083':'#d6d3c6'):mode==='g'?'#cbc4ad':mode==='t'?'#b0a292':'#e4e0d8';
    const frame=mode==='t'?paint('#a08b75'):mode==='g'?paint('#bcb5a7'):chalk;
    const closed=mode!=='O';
    const front=closed?D-.037:D-.059;
    block(c.b,f,l-.048,v+.048,t-.149,t+.032,-.011,D+.039,tone(zinc,.931));
    block(c.b,f,l,v,t,t+1.033,front-.167,front,paint(lower));
    if(solid)surface(c.brick,f,l,v,t,t+1.039,front+.008,lower,2.13,1.371);
    if(!closed){
      casement(c,f,u-.978,t+.118,.851,2.118,k,1,.078,chalk,true);
      casement(c,f,u+1.109,t+.806,1.837,1.429,k+7,3,.078,chalk,true);
      casement(c,f,u-1.933,t+.799,.986,1.436,k+5,2,.078,chalk,true);
      plane(c.b,f,l,v,t+1.031,t+1.099,front+.021,steel);
      continue;
    }
    const n=mode==='w'||mode==='r'?6:10;
    plane(c.b,f,l,v,t+1.031,T,front,frame);
    plane(c.b,f,l+.074,v-.074,t+1.086,T-.066,front+.021,glass[k%7]);
    if(k%4===2)plane(c.b,f,l+.077,l+(v-l)*.274,t+1.097,T-.375,front+.031,tone('#d3c5ae',.665));
    c.detail(b=>{
      if(mode==='w'&&red)for(let x=l+.123;x<v-.069;x+=.128)
        plane(b,f,x,x+.017,t+.087,t+.966,front+.023,tone(lower,.747));
      for(let i=1;i<n;i++){
        const x=l+i*(v-l)/n;
        plane(b,f,x-.028,x+.028,t+1.055,T,front+.042,frame);
      }
      if(n>7)plane(b,f,l,v,T-.435,T-.387,front+.049,frame);
      if(k%7===1)plane(b,f,l+(v-l)*.407,l+(v-l)*.495,t+1.109,T-.454,front+.037,shadow);
      if(!solid)plane(b,f,l,v,t+.976,t+1.029,front+.029,metal);
    });
  }
  block(c.b,f,a-.06,r+.052,h.top-.217,h.top-.083,-.055,D+.247,paint('#534e4b'));
  if(!paired){
    const slope=(x,d)=>f.point(x,h.top+.116-.153*d,d);
    c.b.quad(slope(a,-.371),slope(r,-.371),slope(r,D+.246),slope(a,D+.246),red?paint('#5f4c42'):zinc);
  }
}

function dormer(c,f,u,y,rise){
  const w=2.06,q=(x,t,d)=>f.point(u+x,t,-d);
  const top=y+.832*rise,bottom=y+.405*rise;
  block(c.b,f,u-w/2,u+w/2,bottom,top,-5.883,-2.784,paint('#827566'));
  plane(c.b,f,u-.76,u+.76,bottom+.028,top-.067,-2.764,shadow);
  c.b.quad(q(-1.279,top,2.497),q(1.279,top,2.497),q(1.279,top+.153,6.662),q(-1.279,top+.153,6.662),paint('#878379'));
  c.detail(b=>{
    for(const t of [-.67,0,.67])beam(b,q(t,bottom,2.729),q(t,top,2.729),.063,.059,steel);
    beam(b,q(-1.283,top,2.503),q(1.28,top,2.503),.074,.069,steel);
  });
}

export function loggias(c,ring,number){
  const red=number===4,count=red?3:2;
  const h=house(c,ring,count,2.875,red?.925:1.038,.172,red?'#c7beb1':'#d4d0c6',red?'#e7e3db':'#ded1bd','stone');
  const court=h.all[red?1:0],road=h.all[red?3:2],L=road.length,rise=red?2.106:2.155;
  const roof=red?'#6d5348':'#928e84';
  gable(c,ring,h.y,h.top,rise,roof,'#8b7969',red?1:0,5.772,.389);
  for(const end of red?[h.all[0],h.all[2]]:[h.all[1],h.all[3]]){
    const n=end.length/2;
    const levels=red?['wgt','Ogw']:end===h.all[1]?['Og','gO']:['ww','wt'];
    for(let i=0;i<2;i++)gallery(c,h,end,n*(i+.5),n-.014,levels[i],i*3+number,red,true);
    // Whole short elevation covered by the two adjacent loggias.
    const p=(x,d)=>end.point(x,h.top-.058-.13*d,d);
    c.b.quad(p(-.368,-.496),p(end.length+.368,-.496),p(end.length+.368,1.595),p(-.368,1.595),paint(roof));
  }
  for(const f of [road,court]){
    joints(c,h,f,16,'#d8d2c6',.128);
    c.detail(b=>{
      for(let j=0;j<count;j++){
        const y=h.cap+j*h.pitch;
        plane(b,f,0,f.length,y+.521,y+.565,.033,paint('#d8cfc1'));
      }
    });
  }
  const roadStyles=red?['rwt','gtw','wgw']:['gg','tg','gg'];
  for(let k=0;k<3;k++)gallery(c,h,road,L*(.249+.251*k),6.633,roadStyles[k],number+5*k,red);
  for(const x of [.066,.135,.342,.412,.588,.658,.865,.934]){
    const u=L*x;
    column(c,h,road,u,1.373,Math.round(x*53));
    vent(c,road,u,h.cap,.704);
  }
  for(const d of [-1,1]){
    const x=k=>court.length*(.5+k*d);
    gallery(c,h,court,x(.073),6.832,red?(d>0?'wgO':'ttw'):'ww',5+(d+1)*3,red);
    for(const offset of [.191,.344,.421]){
      column(c,h,court,x(offset),1.316,Math.round(x(offset)));
      vent(c,court,x(offset),h.cap,.687);
    }
    const u=x(.269);
    door(c,court,u,d>0?'#554843':'#56524c',{style:'slab',lift:.36,span:2.896,walk:6.733});
    for(let i=1;i<count;i++)casement(c,court,u,h.cap+i*h.pitch+.499,1.194,1.623,number*7+i);
    if(red){
      for(const i of [.161,.331,.379,.437])flowers(c,court,x(i),3.641,2.106,1.273,Math.floor(i*67),true);
      condenser(c,court,x(.144),2.762);
    }
  }
  for(let j=0;j<(red?5:4);j++){
    const u=L*(.132+j*.736/(red?4:3));
    shaft(c,road,u,h.top+.844,1.326,rise-.299,j%2?-4.845:-6.418,red?'#aa5c40':'#b4967f');
  }
  if(!red){
    for(const k of [.282,.727])dormer(c,road,L*k,h.top,rise);
    for(const [x,j] of [[.326,1],[.346,1],[.412,1],[.579,1],[.628,2],[.701,1],[.891,1]])dish(c,road,L*x,h.cap+h.pitch*j+(j===1?.045:-.143),.349,.468);
    flowers(c,h.all[1],h.all[1].length*.719,1.936,2.66,.939,11,true);
  }else{
    dish(c,h.all[2],1.088,3.46,.352,.645);
    dish(c,court,L*.733,5.032);
    aerial(c,court,L*.447,h.top+rise*.741,-4.639);
    const [x,,z]=road.point(6.385,0,4.53),y=c.at(x,z);
    shell(c.b,x,z,y-.101,y+.239,.478,.439,tone(zinc,.847),14);
    disc(c.b,x,z,y+.24,.444,tone(zinc,.857),14);
    disc(c.b,x,z,y+.27,.337,steel,14);
    for(const k of [.172,.239])flowers(c,h.all[2],h.all[2].length*k,.951,.857,.694,12,true);
    // The worn tyres visible from the bend are lower and darker than
    // the painted flower beds on the side with the two stairwells.
    const end=h.all[2];
    for(const k of [.397,.462,.527]){
      const [a,,b]=end.point(end.length*k,0,.71),t=c.at(a,b);
      shell(c.b,a,b,t-.046,t+.152,.324,.331,paint('#555853'),12);
      disc(c.b,a,b,t+.154,.33,paint('#545650'),12);
      disc(c.b,a,b,t+.156,.228,paint('#645540'),12);
    }
    verge(c,end,end.length*.31,end.length*.684,.53,.255,.379);
  }
  for(const x of [.014,.986])drain(c,court,x*court.length,grade(c,court,x*court.length),h.top,zinc);
}

// Pervomayskaya 3. The small square bathroom lights and tall stair lights
// have their own rhythm, independent of the normal two-leaf casements.
export function wooden(c,ring){
  const h=house(c,ring,2,2.914,.399,.322,'#765442','#727066');
  const a=h.all,f=joint(a,1,3),west=a[5],T=h.top;
  gable(c,[ring[0],ring[1],ring[4],ring[5]],h.y,T,2.119,'#918e85','#876c55',1,0,.468);
  dormer(c,f,f.length*.454,T,1.591);
  for(const edge of a){
    const L=edge.length;
    c.detail(b=>{
      const n=Math.round(L/.163);
      for(let i=0;i<n;i++){
        const x=i*L/n,r=(i+1)*L/n;
        const k=(i*17+Math.floor(i/8))%23;
        const outside=grade(c,edge,x)+.207;
        const y=3.823+Math.sin(i*1.621)*.536;
        plane(b,edge,x,r-.012,outside,y,.031,tone('#675044',.624+.033*k));
        plane(b,edge,x,r-.012,y,T-.121,.031,tone('#885740',.688+.035*k));
        plane(b,edge,r-.012,r,outside,T-.121,.036,tone(steel,.838));
      }
    });
    block(c.b,edge,-.024,.162,h.lo-h.y+.003,T,-.02,.129,tone('#54443b',.762));
  }
  for(const end of [a[0],a[4]]){
    const L=end.length;
    for(const i of [1,2,3])block(c.b,end,L*i/4-.079,L*i/4+.081,-.236,T,-.041,.155,paint('#4c3e35'));
    const x=L/2;
    plane(c.b,end,x-.286,x+.286,T+.534,T+1.317,.042,shadow);
    c.detail(b=>{
      for(let i=.185;i<L;i+=.185){
        const dy=2.101*(1-Math.abs(2*i/L-1));
        plane(b,end,i-.017,i+.008,T,T+dy,.024,tone('#765543',.787));
      }
    });
  }
  for(const edge of [f,west]){
    const L=edge.length;
    for(const x of [.155,.345,.5,.655,.845])block(c.b,edge,x*L-.068,x*L+.068,-.152,T,-.017,.096,paint('#493933'));
    for(const k of [0,1]){
      const u=(k+.5)*L/2;
      const at=v=>u+v*L/2;
      for(const offset of [-.412,-.258,-.117,.117,.258,.412]){
        const x=at(offset),small=Math.abs(offset)<.159;
        for(let j=0;j<2;j++){
          const y=h.cap+j*h.pitch+(small?1.307:.769);
          const seed=3+j+Math.round(7*x);
          casement(c,edge,x,y,small?.63:1.36,small?.884:1.422,seed,small?1:2,.098,seed%4?chalk:'#b6a695');
        }
      }
      if(edge===f){
        const y=door(c,f,u,k?'#844b37':'#477d98',{style:'bare',lift:.169,walk:3.532,intercom:false,width:1.148,span:1.659,landing:.798});
        const q=(w,d)=>f.point(u+w,y+2.511-.277*d,d);
        c.b.quad(q(-1.042,.035),q(1.042,.035),q(1.042,1.044),q(-1.042,1.044),k?rust:zinc);
        for(const d of [-.88,.88])beam(c.b,q(d,1.01),f.point(u+d,y+1.596,.061),.07,.072,paint('#684b3a'));
        casement(c,f,u,h.cap+h.pitch+.267,1.124,2.095,4+k,2,.102,'#a89789',true);
        plane(c.b,f,u-.545,u+.545,h.cap+h.pitch+.821,h.cap+h.pitch+.866,.139,paint('#a89789'));
      }else column(c,h,edge,u,1.348,5*k+8);
    }
    wiring(c,edge,.077,L-.083,3.295,.111,5);
  }
  dish(c,a[4],a[4].length*.843,3.176,.398,.661);
  plaque(c,west,.526,3.183,.154,'3',.292,.494,'#e5e1d5','#3d4c64');
  verge(c,a[4],.122,a[4].length-.154,.773,1.143,.438);
  verge(c,west,.279,west.length-.473,1.491,2.337,.471);
  flowers(c,f,f.length-2.856,1.238,5.192,1.383,7);
  flowers(c,f,12.835,.994,3.395,1.351,1);
}
