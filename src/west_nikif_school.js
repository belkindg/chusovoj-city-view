// Two-storey classroom wings, kitchen, passage and gym of the village school.
// https://bezbarierov.permkrai.ru/node/26872 (before renovation)
// https://yandex.ru/maps/ (Никифорово, school photos in the village gallery).
import {plane,block} from './architecture.js';
import {beam,disc,shell} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {col,window,skin,steps} from './ne_pol_houses.js';
import {grid,door,body,volume,flower,ivory,paper,metal,oak,zinc,slate} from './west_nikif_shapes.js';

const cream=col('#edca91'),apricot=col('#e47b2e'),orange=col('#cf6026'),red=col('#833f38'),
  gutter=col('#67646a'),plinth=col('#a96153'),glass=col('#68818a'),wood=col('#9e5b3a');

// Long panes are divided by the actual steel mullions. The transom and the
// narrow opening lights continue through the large glazed strips.
function panes(c,f,l,r,y,h,count,seed,lights=[]) {
  const top=y+h,divider=y+.739*h,step=(r-l)/count;
  plane(c.b,f,l-.075,r+.075,y-.072,top+.082,.018,paper);
  plane(c.b,f,l,r,y,top,.038,glass);
  for(let j=0;j<count;j++){
    const a=l+j*step,b=l+(j+1)*step;
    newtownPane(c.glass,f,a+.012,b-.012,y,top,.061,seed+j,'hall');
    plane(c.detail,f,a-.035,a+.035,y-.03,top+.03,.09,ivory);
    if(lights.includes(j)){
      const t=a+(b-a)*.54;
      plane(c.detail,f,t-.025,t+.025,y,divider,.089,paper);
      plane(c.fine,f,a+.064,a+.157,divider-.089,divider-.056,.11,gutter);
    }
  }
  plane(c.detail,f,l,r,divider-.029,divider+.029,.093,paper);
  block(c.detail,f,l-.08,r+.08,y-.118,y-.061,-.01,.171,ivory);
  block(c.fine,f,l-.081,r+.081,top+.018,top+.091,.02,.136,paper);
}

function bench(c,s,u,v,length){
  const y=s.level(u,v),a=u-length*.5,b=u+length*.5;
  for(let i=0;i<3;i++)volume(s,[a,b,v-.234+i*.148,v-.099+i*.148],y+.445,y+.514,wood,c.detail);
  for(let i=0;i<2;i++)volume(s,[a,b,v+.203,v+.25],y+.61+i*.139,y+.731+i*.139,wood,c.detail);
  for(const x of [a+.32,b-.32]){
    beam(c.detail,s.p(x,v-.18,y-.094),s.p(x,v-.18,y+.45),.064,.068,metal);
    beam(c.detail,s.p(x,v+.19,y-.094),s.p(x,v+.19,y+.89),.061,.067,metal);
  }
}

function sports(c){
  // Posts and crossbars of the small equipment area to the east of the gym.
  const x=-36687,z=9303.4,g=grid(c,x,z,-31,c.at(x,z));
  const at=(u,v,h)=>g.p(u,v,g.level(u,v)+h);
  const blue=col('#286599'),amber=col('#e1a340');
  for(const [u,v,h,d]of [[-1.69,-3.64,1.84,1.99],[-1.69,-1.65,2.21,1.98],[-1.69,.33,2.45,2.03]]){
    for(const t of [v,v+d])beam(c.detail,at(u,t,-.12),at(u,t,h),.071,.072,blue);
    beam(c.detail,at(u,v,h),at(u,v+d,h),.054,.059,amber);
  }
  for(const u of [.88,1.57]){
    for(const v of [2.63,5.5])beam(c.detail,at(u,v,-.1),at(u,v,1.35),.059,.066,blue);
    beam(c.detail,at(u,2.36,1.35),at(u,5.79,1.35),.068,.062,amber);
  }
  for(const u of [-.89,.89])beam(c.detail,at(u,-6.53,-.15),at(u,-6.53,2.35),.078,.07,blue);
  for(let j=0;j<9;j++)beam(c.detail,at(-.89,-6.53,.31+.245*j),at(.89,-6.53,.31+.245*j),.04,.037,amber);
}

export function school(c,b){
  const y=b.p.reduce((sum,q)=>sum+c.at(...q),0)/4;
  const s=grid(c,-36708.4,9375.25,-29.84,y,38.14,75,-.87);
  const {p,line}=s;
  function wing(box,h=7.44,paint=cream,roof='#888286',skip=[]){
    const [a,b,l,r]=box;
    const fs=body(s,box,h,paint,'plaster',.5,red,skip);
    // One dark strip and a narrow folded drip edge run around the flat roof.
    volume(s,[a-.173,b+.178,l-.164,r+.166],h-.083,h+.057,gutter);
    volume(s,[a-.16,b+.166,l-.151,r+.15],h+.058,h+.092,roof);
    for(const [i,f]of fs.entries()){
      if(skip.includes(i))continue;
      if(h>6.9)plane(c.fine,f,0,f.length,3.68,3.7,.013,col('#bc916f'));
      block(c.detail,f,0,f.length,.007,.106,-.04,.14,ivory);
    }
    return fs;
  }
  const main=wing([0,38.14,-10.9,-.57],7.44,cream);
  wing([-.03,10.65,-17.82,-10.91],7.437,cream,'#8c8484',[0,2]);
  const kitchen=wing([-3.81,13.51,-28.5,-17.83],7.46,cream,'#8e8788');
  const east=wing([25.03,31.39,-19.89,-10.91],7.58,cream,'#807f82',[2]);
  const end=wing([31.4,38.14,-17.33,-10.91],7.441,apricot,'#969196',[2,3]);
  const vestibule=wing([13.52,18.36,-14.47,-10.91],3.28,cream,'#857c77',[2]);
  const link=wing([14.41,18.35,-42.08,-14.48],3.73,cream,'#817371',[2]);
  const gym=wing([8.85,20.85,-75.11,-42.09],6.59,cream,'#746a6b');
  const service=wing([20.86,24.48,-68.56,-58.98],3.72,cream,'#6e625c',[3]);
  // Southern elevation, read left to right as seen from Shkolnaya.
  const front=main[2];
  plane(c.plaster,front,0,5.35,.49,7.35,.02,orange);
  for(const [i,h]of [[0,1.05],[1,4.53]]){
    panes(c,front,6.18,13.78,h,2.08,6,12+9*i,[1,4]);
    for(const a of [15.28,17.21])panes(c,front,a,a+.9,h+.71,1.37,1,17+i);
    for(let j=0;j<5;j++){
      const l=19.21+3.34*j;
      panes(c,front,l,l+2.82,h,2.02,3,11+4*j+19*i,[1]);
    }
  }
  // Tall orange-framed courtyard return. The two large banks of glazing
  // are continuous across the junction between the main and end roofs.
  const side=line(38.14,-17.33,38.14,-.57);
  plane(c.plaster,side,0,16.76,.49,7.34,.022,cream);
  for(const [l,r]of [[0,.89],[8.12,8.91],[15.86,16.76]]){
    plane(c.plaster,side,l,r,.491,7.38,.033,orange);
  }
  for(const [j,h]of [[0,.959],[1,4.33]]){
    panes(c,side,1.02,7.95,h,2.34,5,37+9*j,[1,3]);
    panes(c,side,9.04,15.73,h,2.34,5,23+6*j,[0,3]);
    panes(c,east[1],.49,2.13,h+.133,2.04,2,41+j);
    for(const l of [2.53,6.79])panes(c,main[3],l,l+2.65,h+.074,1.96,3,j+4*l,[1]);
    for(let i=0;i<4;i++)panes(c,kitchen[0],1.07+4.01*i,3.79+4.01*i,h+.134,1.87,3,7*i+32*j,[0]);
    for(let i=0;i<2;i++)panes(c,kitchen[3],1.09+4.72*i,4.25+4.72*i,h+.11,1.89,3,111+j+i,[0]);
  }
  plane(c.plaster,east[1],0,2.56,.51,7.34,.015,apricot);
  plane(c.plaster,east[3],0,east[3].length,.51,7.35,.014,apricot);
  plane(c.plaster,main[0],10.65,25.03,.506,7.36,.012,apricot);
  panes(c,main[0],10.82,24.41,4.49,2.03,11,62,[2,4,8]);
  // The entrance is recessed, followed by a pale stairwell and one-storey link.
  const porch=wing([18.37,23.52,-13.57,-10.91],3.16,cream,'#73625e',[2]);
  const entry=porch[0],u=2.77;
  door(c,entry,u,.21,1.66,2.06,'#784733','#914e37');
  steps(c,entry,u,.208,2.33,1.13,{landing:.82});
  block(c.detail,entry,-.065,5.24,2.573,3.197,.023,.29,zinc);
  for(let i=0;i<5;i++)plane(c.fine,entry,0,5.18,2.635+i*.103,2.666+i*.103,.301,metal);
  block(c.detail,entry,u-.207,u+.207,2.77,3.105,.303,.343,col('#36547d'));
  window(c,vestibule[0],.55,1.11,.73,1.16,92,{sashes:1});
  plane(c.detail,link[1],0,link[1].length,3.08,3.662,.019,oak);
  for(const t of [2.33,7.86,13.52,19.04,23.41])panes(c,link[1],t,t+2.93,1.18,1.47,3,t+14);
  for(const t of [6.89,12.91,18.32])panes(c,link[3],t,t+2.91,1.22,1.41,3,t+8);
  for(const f of [gym[1],gym[3]]){
    for(let i=0;i<6;i++){
      const l=1.35+i*5.31;
      panes(c,f,l,l+3.66,4.29,1.664,3,9+i);
      block(c.detail,f,l-.55,l-.29,.525,6.479,-.021,.111,apricot);
    }
  }
  door(c,service[1],3.95,.23,1.78,2.23,'#684940',paper);
  steps(c,service[1],3.95,.23,2.43,1.47);
  for(const f of [kitchen[0],front,east[0],gym[0],end[0]]){
    const a=f.length-.17;
    beam(c.detail,f.point(a,.46,.162),f.point(a,f===gym[0]?6.506:7.31,.162),.086,.088,zinc);
    beam(c.detail,f.point(a,.46,.162),f.point(a,.278,.383),.086,.088,zinc);
  }
  for(const x of [6.17,23.26,34.63]){
    volume(s,[x-.16,x+.16,-5.83,-5.34],7.423,7.97,slate,c.detail);
    volume(s,[x-.229,x+.229,-5.91,-5.26],7.94,8.046,zinc,c.detail);
  }
  beam(c.detail,p(35.91,-6.21,7.48),p(35.91,-6.21,9.82),.038,.035,metal);
  bench(c,s,28.16,-20.59,3.65);
  bench(c,s,5.01,-29.64,2.73);
  for(const [x,v]of [[35.77,-18.3],[37.71,-18.3],[39.16,-13.19],[39.03,-9.72],[23.22,-16.31],[19.16,-22.93]]){
    const pt=s.q(x,v);
    flower(c,...pt,c.at(...pt),.37,'#d8b543',ivory);
  }
  sports(c);
}
