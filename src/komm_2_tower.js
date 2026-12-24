// Коммунистическая 2/1. Nine-storey bookend of the long block, looking
// across the avenue (edge 4) and into the court (edges 0, 1 and 2).
import {block,plane} from './architecture.js';
import {flat,frames,levels,metal,paint,plaque,shadow,shaft,steps,surface,wall} from './newtown_forms.js';
import {light,entry,glass} from './newtown_shops.js';
import {newtownPane} from './newtown_faces.js';
import {alleyMural} from './newtown_shops_signs.js';

const floor=.76, pitch=2.8, attic=floor+9*pitch, roof=attic+1.15;
const tile='#dad6cc', chalk='#e4e1d8', mortar='#979286', ochre='#c9bba0', cement='#aca496';

// Observed order, from the ground up. The first stack on the avenue
// is at the painted end. Keep the very different old and replacement
// frames, partially closed loggias and completely open ones separate.
// 2019 courtyard and 2025 avenue views (see the source list for 2/1).
const avenue=[
  'ovissbrmd', 'omwboivsa', 'owwgOowdd', 'vwagrivvs',
];
const court=['wsogavisd','gsimbsiss'];
const bars={
  d: ['#51443b',10,true], b: ['#724d39',9,true], r: ['#995b41',9,true],
  w: ['#f4f2ea',6], s: ['#dad9d0',8,true], m: ['#a8a69b',9,true],
  v: ['#caccca',6], i: ['#efeee6',8], g: ['#9da6a1',7],
  a: ['#eeeae0',6], o:null, O:null,
};

// The grout of the ceramic facing is continuous across the solid
// parapets. Around repaired sections the joints are considerably darker.
function faced(c,f,l,r,y,t,d,fill=tile,patch=false){
  surface(c.plaster,f,l,r,y,t,d,fill);
  c.detail(q=>{
    const n=Math.max(1,Math.round((r-l)/.542)),step=(r-l)/n;
    const line=paint(patch?'#7c7469':mortar),g=patch?.023:.014;
    for(let i=1;i<n;i++){
      const x=l+i*step;
      plane(q,f,x-g,x+g,y,t,d+.011,line);
    }
    for(let k=Math.floor((y-floor)/(pitch/6))+1;;k++){
      const h=floor+k*pitch/6;
      if(h>t-.012)break;
      plane(q,f,l,r,h-g,h+g,d+.012,line);
    }
  });
}

// Each pier closes the side of a recess, including the return where
// the central part steps forward.
function pier(c,f,l,r,d,top,low=floor,col=tile){
  block(c.b,f,l,r,low,top,-1.27,d-.015,paint('#b4ada0'));
  faced(c,f,l,r,low,top,d,col);
  for(let k=1;k<=9;k++){
    const y=floor+pitch*k;
    plane(c.b,f,l,r,y-.014,y+.024,d+.017,paint('#a39e92'));
  }
}

function vents(c,f,positions,d,top){
  for(const u of positions)for(const x of [u-.126,u+.126]){
    plane(c.b,f,x-.084,x+.084,top-.815,top-.579,d+.032,shadow);
  }
}

function windows(c,f,u,d,types,first=0){
  for(let k=first;k<9;k++){
    const wood=types[k]==='t',color=wood?'#b8af9e':types[k]==='w'?'#eeeae2':'#d0d0c7';
    const y=floor+k*pitch;
    light(c,f,u,y+.878,1.36,1.435,2,Math.floor(u*8)+k,color,d,wood);
    c.detail(b=>{
      plane(b,f,u-.715,u+.715,y+2.316,y+2.391,d+.057,paint('#918a7d'));
      for(const x of [u-.703,u+.703])block(b,f,x-.021,x+.021,y+.82,y+2.33,d+.015,d+.12,paint('#c6bfb2'));
    });
  }
}

function lights(c,f,l,r,y,t,d,style,key,grille){
  const [color,n,transom]=bars[style];
  const frame=paint(color),s=(r-l)/n;
  const rail=transom?t-.413:t;
  const ajar=style==='a'?2:style==='m'?5:-1;
  // Keep the room windows behind the balcony. The same instanced
  // glazing and tint are used by the browser and desktop renderers.
  const tint=paint(transom?'#b7b2a9':style==='v'?'#dadad0':'#e9e8df');
  for(const v of [y+.023,t-.023])plane(c.b,f,l,r,v-.023,v+.023,d,frame);
  if(transom)plane(c.b,f,l,r,rail-.028,rail+.026,d,frame);
  for(let i=0;i<=n;i++){
    const u=l+i*s;
    plane(c.b,f,u-.025,u+.025,y,t,d+.021,frame);
  }
  for(let i=0;i<n;i++){
    const a=l+i*s+.024,z=l+(i+1)*s-.024;
    if(i===ajar){
      block(c.b,f,z-.075,z,y+.042,rail-.034,d+.02,d+.136,frame);
    }else{
      if(c.panes&&(grille||style==='d'||style==='v'||(key+i)%5===0)){
        newtownPane(c.panes,f,a,z,y+.042,rail-.028,d-.135,key+i,'loggia');
      }
      glass(c,f,a,z,y+.045,rail-.027,d,tint);
    }
    if(transom)glass(c,f,a,z,rail+.025,t-.043,d,tint);
  }
  block(c.b,f,l-.015,r+.015,y-.042,y+.015,d-.03,d+.104,frame);
  c.detail(q=>{
    for(let i=2;i<n;i+=2)block(q,f,l+i*s-.023,l+i*s+.023,y+.03,t-.02,d-.023,d+.042,frame);
    if(grille){
      for(let i=1;i<=30;i++){
        const u=l+(r-l)*i/31;
        plane(q,f,u-.012,u+.012,y,t,d+.117,metal);
      }
      for(const v of [y+.21,t-.195])plane(q,f,l,r,v,v+.029,d+.123,metal);
    }
  });
}

function stack(c,f,l,r,d,top,styles,index,outer){
  const b=c.b,back=d-1.235,mid=(r+l)/2;
  surface(c.plaster,f,l,r,floor,attic,back,'#9f9a8d');
  for(let k=0;k<9;k++){
    const y=floor+pitch*k,t=y+pitch,style=styles[k],open=!bars[style],key=37*index+13*k;
    const sill=y+.955;
    block(b,f,l,r,y-.085,y+.081,back-.031,d-.017,paint(cement));
    block(b,f,l,r,y+.065,sill,d-.157,d-.018,paint('#bcb5a8'));
    faced(c,f,l,r,y,sill,d,k===4&&index===3?ochre:k===1?chalk:tile);
    block(b,f,l,r,sill-.029,sill+.015,d-.23,d+.061,paint('#8e8a82'));
    if(outer&&index===3&&k===0)plane(b,f,l,r,sill-.19,sill-.025,d+.027,paint('#aa6648'));
    const weep=index%2?r-.46:l+.46;
    plane(b,f,weep-.067,weep+.067,y+.28,y+.403,d+.021,shadow);
    const shift=index%2?1:-1;
    light(c,f,mid+.58*shift,y+.924,2.1,1.356,3,key,'#d9d8cd',back);
    light(c,f,mid-1.147*shift,y+.182,.937,2.129,1,key+4,'#d4cfc4',back);
    if(style==='o'){
      block(b,f,l+.34,l+1.32,sill+.015,sill+.117,d-.195,d-.036,paint('#6f6b58'));
      block(b,f,l+.38,l+1.29,sill+.112,sill+.182,d-.186,d-.047,paint('#69704a'));
    }
    if(!open){
      const x=style==='a'&&!outer?r-1.46:r;
      lights(c,f,l,x,sill+.018,t-.112,d-.123,style,key,!outer&&index===1&&k<2);
    }
  }
  block(b,f,l,r,attic-.124,top,back-.03,d-.02,paint(cement));
  faced(c,f,l,r,attic,top,d);
  vents(c,f,[l+1.42,r-1.407],d,top);
}

// The visible depth change is along both sides of the central pair of
// window axes. There is no row of freestanding balconies on this face.
function avenueWall(c,f){
  const L=f.length,step=.86,high=roof+.645;
  const spans=[
    [.55,6.491,0], [7.042,12.948,step],
    [L-12.948,L-7.042,step], [L-6.491,L-.55,0],
  ];
  for(const [i,[l,r,d]]of spans.entries()){
    stack(c,f,l,r,d,d?high:roof,avenue[i],i,true);
    shaft(c,f,(l+r)*.5,roof-.054,1.14,.73,-2.46,'#b9b4a9');
  }
  for(const [l,r] of [[0,.55],[L-.55,L]])pier(c,f,l,r,0,roof);
  for(const [l,r] of [[6.491,7.042],[12.948,L-12.948],[L-7.042,L-6.491]])pier(c,f,l,r,step,high);
  for(const d of [-1,1])windows(c,f,L*.5+d*1.875,step,d>0?'wvwwtvwwv':'vwtwvwvww');
  vents(c,f,[L*.5-1.76,L*.5+1.76],step,high);
  block(c.b,f,6.49,L-6.49,roof-.044,high,-5.17,step-.045,paint('#c9c3b8'));
  block(c.b,f,6.43,L-6.43,high-.084,high+.031,-5.24,step+.093,metal);
  block(c.b,f,6.477,L-6.477,floor-.452,floor,-.17,step,paint(cement));
}

function landingStack(c,f,l,r,top,d){
  // Open half-storey landings above the left door, a brick spandrel
  // under each stair light and one weathered concrete return.
  const b=c.b,back=d-.993;
  surface(c.plaster,f,l,r,floor,top,back,'#b3a99c');
  for(let k=1;k<=9;k++){
    const y=floor+k*pitch-.39;
    block(b,f,l,r,y-.128,y+.026,back-.054,d,paint('#a49d91'));
    faced(c,f,l,r,y-.39,y,d+.019,tile);
    if(k<9){
      surface(c.stone,f,l,l+1.015,y+.018,y+.961,back+.052,'#985036');
      light(c,f,l+.55,y+.978,1.003,1.335,1,k+2,'#d0cfc5',back+.084);
    }
  }
  block(b,f,l,r,attic-.368,top,-1.29,d-.018,paint('#aeaa9e'));
  faced(c,f,l,r,attic,top,d);
}

function courtWall(c,f,landing,apron){
  const b=c.b,L=f.length,m=L*.522,d=.391,high=roof+.552;
  const a=3.731,z=L-a,left=m+.325,right=m+2.515;
  for(const [l,r]of [[0,a],[z,L]])pier(c,f,l,r,0,roof);
  for(const [l,r]of [[a,a+.538],[z-.538,z]])pier(c,f,l,r,d,high);
  const l=a+.538,r=z-.538;
  pier(c,f,l+5.866,left,d,high+.808);
  pier(c,f,right,r-5.866,d,high+.808);
  landingStack(c,f,left,right,high+.808,d);
  stack(c,f,l,l+5.866,d,high,court[0],0,false);
  stack(c,f,r-5.866,r,d,high,court[1],1,false);
  faced(c,f,z,L,floor+2*pitch,floor+4*pitch,.024,'#ccc8b9',true);
  windows(c,f,1.838,0,'wwvvwtvww');
  windows(c,f,L-1.758,0,'vtwvwwwwv');
  windows(c,f,m-1.59,d,'-wwvwwvwt',1);
  vents(c,f,[1.838,L-1.758],0,roof);
  // Broader repair joints beside the stairs.
  faced(c,f,l+5.866,left,floor+3*pitch,floor+5*pitch,d+.024,'#cfc8ba',true);
  for(const [l0,r0,t]of [[a,z,high],[l+5.866,r-5.866,high+.808]]){
    block(b,f,l0,r0,roof-.04,t,-4.267,d-.045,paint('#c7c1b4'));
    block(b,f,l0-.066,r0+.066,t-.097,t+.047,-4.36,d+.089,metal);
  }
  vents(c,f,[m-1.785,m+1.926],d,high+.808);
  // Retain the surveyed door centre, threshold and route. Both leaves
  // use the same concrete porch and thin suspended canopy.
  const y=landing(c,f,m,.62,2.02);
  block(b,f,a,z,floor-.373,floor,-.052,d,paint(cement));
  const hatch=m+2.922;
  block(b,f,m+.74,hatch+1.09,y-.08,y+2.69,-.688,d+.006,paint('#c7c1b9'));
  block(b,f,m+1.285,m+1.605,y-.034,y+2.727,d-.086,d+.742,paint('#bfb59c'));
  plane(b,f,m-.641,m+.641,y+1.994,y+2.661,d+.162,paint('#9e6631'));
  entry(c,f,m,y,1.209,2.065,'#493333',d,false,false,true);
  entry(c,f,hatch,y,.965,1.999,'#513c32',d,false,false,true);
  const center=m+1.448;
  steps(c,f,center,y,5.936,d,1.267,true);
  block(b,f,m-1.319,hatch+1.28,y+2.644,y+2.797,d-.08,d+1.636,paint('#a7a19a'));
  block(b,f,m-1.374,hatch+1.337,y+2.772,y+2.834,d-.04,d+1.704,metal);
  plaque(c,f,m-.295,y+4.16,d+.143,'Коммунистическая   2/1',1.105,.242);
  apron(c,f,center,6.041,6.21);
  c.detail(q=>{
    const pipe=paint('#58534c');
    for(const [p,v,dep]of [[0,a,0],[a,z,d],[z,L,0]]){
      block(q,f,p,v,3.81,3.896,dep+.039,dep+.122,pipe);
      block(q,f,p,v,3.744,3.782,dep+.035,dep+.094,metal);
    }
    for(const p of [a,z])block(q,f,p-.04,p+.04,3.81,3.896,.027,d+.122,pipe);
    block(q,f,L-3.757,L-3.685,3.862,6.147,.032,.119,pipe);
    block(q,f,0,l+5.791,1.345,1.394,d+.019,d+.092,paint('#ddb538'));
    for(const x of [0,a])block(q,f,x-.026,x+.026,1.345,1.394,.044,d+.092,paint('#ddb538'));
  });
}

export function tower2(context,r,landing,apron){
  const c={...context,use:'residence'};
  const {base:Y,lo}=levels(c.at,r),bottom=lo-Y-.58;
  flat(c,r,Y,roof,'#77736b',metal,.057);
  for(const [j,f]of frames(r,Y).entries()){
    const L=f.length;
    if(j===0||j===4){
      wall(c,f,bottom,floor,floor,cement,'plaster','#aba497');
      if(j===0)courtWall(c,f,landing,apron);
      else avenueWall(c,f);
      continue;
    }
    wall(c,f,bottom,floor,roof,tile,'plaster','#b1aa9d');
    if(j===3){
      alleyMural(c,f,roof-.127);
      for(let u=.85;u<L-.53;u+=2.645)plane(c.b,f,u,u+.472,1.412,1.698,.036,shadow);
      continue;
    }
    faced(c,f,0,L,floor,roof,.015,j===5?'#cec8bc':tile);
    if(j===2){
      faced(c,f,0,L,floor+pitch,floor+3*pitch,.036,'#ccc6b9',true);
      // The setback next to the mural has two banks of room windows,
      // not another stack of loggias (view from the end of the court).
      windows(c,f,1.632,.022,'wwwwwvvtw');
      windows(c,f,L-1.633,.022,'wvwwvwwwt');
      vents(c,f,[1.632,L-1.633],.022,roof);
    }
    if(j===1)for(let k=0;k<9;k++){
      const y=floor+k*pitch;
      plane(c.b,f,1.286,2.075,y+.89,y+2.289,.047,shadow);
      plane(c.b,f,1.322,2.035,y+.936,y+2.214,.062,paint(k%3?'#886e51':'#695744'));
    }
    if(j===1||j===2)block(c.b,f,0,L,3.81,3.896,.054,.128,metal);
  }
}
