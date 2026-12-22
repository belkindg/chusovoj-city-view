import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { entry, light, mix, paint, plaque, tone } from './newtown_forms.js';
import { carving, chalk, dark, dish, iron, joinery, pane, pos, rail, roof, shell, strip } from './city_mill_parts.js';

function porch(c,f,u,h,color){
  const p=f.point;
  entry(c,f,u,h,1.23,2.084,color,0,false);
  for(const dir of [-1,1]){
    const x=u+dir*1.4;
    c.b.quad(p(u,h+3.08,-.03),p(x,h+2.37,-.03),p(x,h+2.37,1.53),p(u,h+3.08,1.53),paint('#794e3e'));
    beam(c.b,p(x,h+2.37,1.53),p(u,h+3.08,1.53),.099,.131,paint('#c39f7d'));
    block(c.b,f,x-.063,x+.063,-.53,h+2.37,1.17,1.32,paint(color));
  }
  strip(c,f,u-1.1,u+1.1,1.11,3.48,'#baaa91',.051);
}

// Two-storey timber houses. Window pairs on the end walls are separated by
// the two small openings visible above the service pipes from Musinskaya.
export function timberBlock(c,j,ring){
  const color=({0:'#71665a',7:'#795541',24:'#6b5f56',25:'#625044'})[j];
  const s=shell(c,ring,6.337,color,'plaster',.396,j===25?'#ccc5b1':'#715f50');
  const lane={0:1,7:2,24:3,25:1}[j];
  const long=ring[0][1]===ring[1][1]?0:1;
  roof(c,s,j===0?'#706758':'#918b7e',j===0?2.27:2.737,0,j===0?1:2,long);
  for(const [k,f]of s.fs.entries()){
    joinery(c,f,s.top,color,j===25?'log':'board');
    if(f.length<17){
      for(const [i,t]of [.276,.449,.551,.724].entries()){
        const narrow=i===1||i===2,u=pos(f,t);
        for(let level=0;level<2;level++){
          if(narrow&&j===7&&level===0&&i===1)continue;
          const h=1.187+level*2.915+(narrow?.569:0),w=narrow?.59:1.61;
          pane(c,f,u,h,w,narrow?.88:1.523,i+j+level,narrow?'#c9bda6':(level&&j===25?'#d7b58a':chalk),narrow?1:2,!narrow&&level===1);
        }
      }
      pane(c,f,f.length*.5,6.926,.86,1.07,j,'#86725d',2);
      if(j===7&&k===3||j===24&&k===0)dish(c,f,f.length-.61,3.95);
      continue;
    }
    for(let idx=0;idx<8;idx++){
      const u=pos(f,[.092,.201,.329,.436,.564,.671,.799,.908][idx]);
      const useDoor=k===lane&&(idx===2||idx===5);
      for(let level=0;level<2;level++){
        if(useDoor&&!level){
          porch(c,f,u,.428,j===25?'#796952':'#704739');
          continue;
        }
        const wide=idx===1||idx===6;
        pane(c,f,u,1.213+2.934*level,wide?1.924:1.528,1.487,j+idx+level,level&&idx%3===1?'#b69672':chalk,wide?3:2,idx%3===2);
      }
    }
    if(k===lane){
      strip(c,f,-.13,f.length+.2,1.93,j===0?2.35:3.13,'#ac9d84',.046);
      if(j===7)dish(c,f,.42*f.length,4.881);
    }
  }
}

function opening(c,f,t,y,w,h,trim,k,ornate=false,sashes=2){
  const u=pos(f,t);
  pane(c,f,u,y,w,h,k,trim,sashes,ornate);
  if(ornate)carving(c,f,u,y,w,h,trim,trim==='#b6d5cc'?'#3b7165':'#6d8b95');
}
export function pair(c,j,ring){
  const s=shell(c,ring,3.211,'#e0ded0','plaster',.27,'#988d78');
  roof(c,s,'#938d81',2.23,0,2,1);
  const trim=j===22?'#5081a1':'#a46a45';
  for(const [k,f]of s.fs.entries()){
    if(k===3||k===1){
      for(const [i,t]of [.195,.417,.583,.805].entries()){
        const wide=i===1||i===2;
        opening(c,f,t,.957,wide?2.16:1.487,1.48,chalk,j+i,false,wide?3:2);
        const u=pos(f,t),w=wide?1.19:.851;
        block(c.b,f,u-w,u+w,2.48,2.627,.016,.122,paint(trim));
        for(const sign of [-1,1])block(c.b,f,u+w*sign-.052,u+w*sign+.052,.89,2.56,.01,.092,paint(trim));
      }
    }else{
      joinery(c,f,s.top,'#90775d');
      porch(c,f,f.length*.635,.33,'#7c725a');
      opening(c,f,.286,1.591,2.6,.89,'#cabda1',j,false,4);
      plane(c.b,f,f.length*.45,f.length*.55,3.644,4.34,.034,dark);
    }
  }
}

const plans={
  20:['#dda991','#a1a4a0',3.61,3.49,'clap'],
  21:['#357759','#9e5042',3.24,3.07,'board'],
  26:['#623e2c','#765448',3.23,2.32,'log'],
  29:['#cfbd9b','#825346',3.38,2.418,'brick']
};
export function cottage(c,j,ring){
  const [wall,cover,top,rise,style]=plans[j];
  const s=shell(c,ring,top,wall,style==='brick'?'brick':'plaster',.376);
  roof(c,s,cover,rise,j===26?4.6:0,j===20?0:1,j===29?0:1);
  for(const [k,f]of s.fs.entries()){
    if(style!=='brick')joinery(c,f,top,wall,style);
    const end=j===29?k===1||k===3:k===0||k===2;
    const trim=j===26?'#d8d0ba':j===20?'#efe4d7':'#e0dac3';
    if(end&&j!==26){
      if(j===20&&k===2){
        opening(c,f,.51,top+.24,1.63,1.89,trim,3);
        rail(c,f,f.length*.5,2.51,top+.24,'panel','#d6cec3');
        for(const t of [-1,1]){
          const x=f.length*.5+t*1.16;
          beam(c.b,f.point(x,top+.298,.984),f.point(x,top+2.177,.984),.13,.13,chalk);
        }
        block(c.b,f,f.length*.5-1.39,f.length*.5+1.39,top+2.111,top+2.23,-.089,1.31,paint(cover));
      }else opening(c,f,.5,top+.59,.773,.93,trim,1);
    }
    if(j===26&&end){
      for(const t of [.034,.965])block(c.b,f,pos(f,t)-.103,pos(f,t)+.103,.403,top,.06,.208,chalk);
    }
    for(const [idx,t]of (end?[.24,.5,.76]:j===26?[.147,.32,.569,.792]:[.18,.4,.61,.824]).entries()){
      const door=k===(j===26?1:j===20||j===29?3:1)&&idx===0;
      if(door){entry(c,f,pos(f,t),.447,1.012,2.042,j===20?'#997254':'#746046');continue;}
      if(j===20&&k===1&&idx===3)continue;
      opening(c,f,t,1.104,j===20?1.166:1.292,1.536,trim,j+idx,j===21||j===26);
    }
    if(j===20&&k===1){
      plaque(c,f,f.length-.91,2.348,.146,'Набережная 83',1.379,.265);
      block(c.b,f,.14,4.24,.44,2.891,.03,.117,paint('#936644'));
      for(let i=0;i<5;i++)light(c,f,.622+.753*i,1.251,.714,1.309,1,i,chalk,.117,true);
      block(c.b,f,-.017,4.39,2.849,2.964,-.024,.32,paint('#805448'));
    }
  }
}

function garage(c,f,u,w=3.13,tint='#734c3b'){
  const left=u-w*.5,right=u+w*.5;
  block(c.b,f,left-.106,right+.106,.03,2.885,-.09,.142,iron);
  plane(c.b,f,left,right,.049,2.791,.161,paint(tint));
  c.detail(b=>{
    for(let x=left+.167;x<right;x+=.164)plane(b,f,x,x+.02,.076,2.772,.183,tone(tint,.69));
    block(b,f,u-.018,u+.018,.064,2.789,.17,.238,dark);
  });
  strip(c,f,left-.24,right+.24,.09,3.46,'#a39886',.058);
}

// Broken roof pitches of No. 36 and the offset ridge above the garage at 27.
// Build both gables against the surveyed corners, not a horizontal bounding box.
function profile(c,s,points,roof,end,batch=c.b){
  const a=s.fs[0],b=s.fs[2],wall=paint(end),cover=paint(roof);
  const point=(side,t,h,d=0)=>side?b.point((1-t)*b.length,s.top+h,d):a.point(t*a.length,s.top+h,d);
  for(let j=1;j<points.length;j++){
    const [t,y]=points[j-1],[v,h]=points[j];
    for(const side of [0,1]){
      const length=side?b.length:a.length;
      const uv=(u,w)=>[length*(side?1-u:u)/2.08,(s.top+w)/1.92];
      batch.quad(point(side,t,-.01),point(side,v,-.01),point(side,v,h),point(side,t,y),wall,
        [uv(t,-.01),uv(v,-.01),uv(v,h),uv(t,y)]);
      beam(c.b,point(side,t,y,.288),point(side,v,h,.288),.123,.132,tone(cover,1.22));
    }
    const q=point(0,t,y,.302),r=point(0,v,h,.302),p=point(1,t,y,.302),d=point(1,v,h,.302);
    c.b.quad(q,r,d,p,cover);
    beam(c.b,p,q,.152,.165,tone(cover,.83));
    c.detail(n=>{
      for(let i=.071;i<.98;i+=.087)beam(n,mix(q,p,i),mix(r,d,i),.035,.044,tone(cover,.79));
    });
  }
  if(points[0][1]>.002){
    const f=s.fs[3],h=points[0][1];
    plane(c.b,f,0,f.length,s.top-.016,s.top+h,0,wall);
  }
}

// Two attached volumes are split on the original edges, keeping the complete
// footprint and its single collision boundary. Left is as seen from the road.
function wings(ring,fraction){
  const [a,b,d,e]=ring,m=mix(a,b,fraction),n=mix(e,d,fraction);
  return [[m,b,d,n],[a,m,n,e]];
}
export function compound(c,j,ring){
  const [home,wing]=j===32?(()=>{const [a,b,d,e,g,h]=ring,p=mix(h,g,.49);return [[d,e,g,p],[a,b,p,h]];})()
    :wings(ring,({27:.347,28:.376,30:.421,31:.407,33:.656})[j]);
  const [col,roofColor,sideCol,trim,top]=({
    27:['#643d33','#625e53','#856247','#ded8c8',3.415],
    28:['#348183','#944641','#b48b5e','#d6e2d1',3.748],
    30:['#8e5035','#803b37','#7e4835','#699286',3.349],
    31:['#a05238','#843f3a','#9f5438','#dfdfd4',3.717],
    32:['#d5d5c4','#498556','#9f7348','#41806d',3.352],
    33:['#8e7255','#766756','#73533a','#d6cfb9',2.943]
  })[j];
  const house=j===33?wing:home,extension=j===33?home:wing;
  const s=shell(c,house,top,col,j===31?'brick':'plaster',.436);
  const annex=shell(c,extension,j===31?3.335:2.962,sideCol,j===31?'brick':'plaster',.336);
  const f=s.fs[0],b=annex.fs[0];
  if(j===31)profile(c,s,[[0,2.337],[.229,3.932],[1,0]],roofColor,col,c.brick);
  else if(j===33)profile(c,s,[[0,0],[.168,2.16],[.5,3.119],[.832,2.16],[1,0]],roofColor,'#665548');
  else roof(c,s,roofColor,j===32?3.423:2.31,0,1,j===32?1:0);
  roof(c,annex,j===27?'#5c4340':j===33?'#787263':roofColor,j===33?.58:1.576,0,0,0);
  for(const [i,g]of s.fs.entries()){
    if(j!==31)joinery(c,g,s.top,col,j===33||j===27?'log':j===28?'board':'clap');
    if(i===0||i===(j===33?1:3))continue;
    for(const [idx,t]of [.283,.713].entries())opening(c,g,t,1.127,1.234,1.441,trim,j+idx);
  }
  for(const [i,g]of annex.fs.entries())if(j!==31&&i!==(j===33?3:1))joinery(c,g,annex.top,sideCol,'board');
  if(j===31){
    opening(c,f,.277,1.126,1.92,1.741,trim,4,false,3);
    opening(c,f,.738,1.126,1.326,1.741,trim,2);
    opening(c,f,.367,4.318,.596,1.009,trim,4,false,1);
    opening(c,f,.731,4.672,1.293,1.72,trim,3);
    plaque(c,f,f.length-.691,3.111,.113,'Заводская 27',1.176,.244);
    garage(c,b,b.length*.33,3.217,'#533a30');
    entry(c,b,b.length*.799,.206,1.03,2.418,'#524038',0,false);
    const p=b.point;
    c.b.quad(p(-.156,3.242,0),p(b.length+.166,3.242,0),p(b.length+.166,2.929,1.792),p(-.156,2.929,1.792),paint('#89443b'));
    block(c.b,b,-.16,b.length+.18,2.787,2.925,1.642,1.794,chalk);
    for(const t of [.026,.957])block(c.b,b,b.length*t-.073,b.length*t+.073,-.315,2.834,1.544,1.737,chalk);
  }else if(j===28){
    for(const [i,t]of [.175,.5,.825].entries())opening(c,f,t,1.28,1.366,1.672,trim,i,true);
    garage(c,b,b.length*.48,4.21);
    for(const x of [-1,1]){
      plane(c.b,b,b.length*.48+x*.996-.822,b.length*.48+x*.996+.822,2.395,2.689,.22,paint('#4c6256'));
    }
  }else if(j===33){
    opening(c,f,.51,.913,1.167,1.458,trim,1);
    opening(c,f,.5,3.749,1.287,1.138,'#766456',3);
    opening(c,b,.55,1.147,2.241,1.037,'#678584',3,false,4);
    entry(c,annex.fs[1],annex.fs[1].length*.315,.284,1.01,2.012,'#665346');
  }else{
    const axes=j===27?[.471]:j===32?[.189,.5,.808]:[.142,.44,.765];
    for(const [i,t]of axes.entries())opening(c,f,t,1.141,1.299,1.489,trim,i+j,j!==30);
    if(j===27)opening(c,f,.804,2.073,.948,.375,'#766050',3);
    if(j===32)opening(c,f,.5,4.334,.938,1.074,'#665544',4);
    entry(c,b,b.length*.736,.371,1.094,2.022,j===27?'#d0cbbb':'#66422e');
  }
}
