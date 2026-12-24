// Коммунистическая, 2. Five wings in outline order, from the end of
// 2/6 to the joint with tower 2/1. In the photographs u grows to the left.
// Storeys in every stack run upwards. A dash omits a balcony, not a floor.
// Sources: May 2019 Street View in the courtyard and at the two arches,
// August 2025 Yandex panoramas across the avenue (glazing and shop fronts).

import {Color} from 'three';
import {condenser,faceTile} from './newtown_faces.js';

const base=.61,pitch=2.828;
const white='#f6f5f0',light='#f3f2ec',iron='#747b76',teal='#70929a';
// Mostly PVC replacements. Old divided lights, coloured corrugated panels,
// brown timber and exposed railings remain in specific stacks.
const finishes={
  w:[white,light,'ribbed'], s:['#f1f1ec','#eaece9','siding'],
  i:['#d8d7cd','#e6e6e2','sheet'], v:['#cfcdc3','#cccac2','sheet'],
  a:['#bdbdb4','#d0d1c9','ribbed'], u:['#c6c1b3','#999283','ribbed',true],
  m:['#aaa698','#a49c8e','sheet',true], d:['#aba090','#644831','sheet',true],
  t:['#ac9d8c','#926441','sheet',true], h:['#c1bcab','#7a6f61','ribbed',true],
  b:[teal,'#558593','ribbed',true], g:['#5d897a','#548876','ribbed',true],
  y:['#c5ad7d','#72563e','sheet',true],
  p:['#c6b1a0','#d9dbd6','siding'], n:['#739ba0','#e3e1d9','ribbed'],
  c:['#dcdad0','#dedbd2','slab'], j:['#ebece7','#afa995','sheet',true],
  o:['#b7b4a6',iron,'sheet'], r:['#948a79','#555751','picket'],
  e:['#7e9873','#4c6856','sheet'], l:['#939b73','#65714d','sheet'],
  z:['#988775','#745d49','sheet'], q:['#719bab','#506970','ribbed'],
};

function balcony(style,width){
  const [paint,frame,apron,transom=false]=finishes[style];
  const open='orezlq'.includes(style),wide=width>4.7;
  const sashes=wide?(transom?[1,1,1,1,1,1,1,1,1,1]:style==='i'?[1,1.24,1,1,1,1.24,1]:
    style==='w'?[1,1,1,1,1,1,1,1]:[1,.95,1.17,1.17,.95,1]):
    transom?[1,1,1,1,1,1]:style==='s'?[1,1.27,1.27,1]:style==='v'?[1,1,1,1,1]:
    width<3.05?[1,1,1,1]:[1,1,.96,1,1];
  return {
    panel:style==='r'?'rail':open?'solid':'glazed',metalRail:open,
    screen:style==='r'?'#827465':undefined,
    railHeight:open?.793:.928,header:.128,paint,frame,apron,transom,
    panes:sashes.length,sashes,roomLights:wide,
    glazing:transom?'#404e52':style==='a'?'#5d696a':'#4e6067',
    ajar:style==='a'?2:-1,
  };
}

function clear(f){
  for(const key of ['windows','widths','heights','sills','apartmentBays'])f[key]=[];
  f.komm.lights=[];
  f.surveyWindows=f.photoPanes=true;
  f.foundation='#a9a69c';
  delete f.blanked;
}

function glazing(width,style){
  const panes=width<.99?1:width>1.81?3:2;
  const frame={w:'#eeede7',a:'#cac7b9',t:'#ac9e85',b:teal,g:'#4e8164',d:'#736557',i:'#dedbd0'}[style]||white;
  return {panes,frame,transom:style==='t'||style==='d',ajar:style==='o'?0:-1,
    sashes:panes===1?[1]:panes===3?[1,1.12,1]:style==='a'?[.86,1.14]:[1,1]};
}

function windows(f,L,y,axes,h=1.398){
  if(!axes.length)return;
  axes.sort((a,b)=>a[0]-b[0]);
  f.windows.push(axes.map(([u])=>u/L));
  f.widths.push(axes.map(([,w])=>w));
  f.sills.push(y);
  f.heights.push(h);
  f.komm.lights.push(axes.map(([,w,style])=>glazing(w,style)));
}

function stack(f,L,u,width,styles,kind,{start=base,step=pitch,...options}={}){
  const flush=kind==='loggia',returning=kind==='corner',levels=[];
  for(const [k,style] of [...styles].entries()){
    if(style==='-')continue;
    const bay={
      at:u/L,width,base:start+step*k,height:step-.124,
      depth:flush?.118:returning?.914:1.073,inset:flush?1.053:0,access:true,
      ...balcony(style,width),...options,
    };
    levels[k]=bay;
    f.apartmentBays.push(bay);
  }
  return levels;
}

// The north block has a *different* middle section. Where the other
// two have projecting balconies there are three-light windows instead.
// The fourth floor of 2/2 carries the old green frame next to the tower.
const avenue=[
  [
    ['mwwiz','idwde','dwoaw','iwsww'],
    [null,'tiwiw','isduw',null],
    ['wzzgo','iiupw','wsvmw','tazwl'],
  ],
  null,
  [
    ['wwuow','diwso','tihod','uwsrw'],
    ['isloi','tdwmc','iwswo','uwaew'],
  ],
  null,
  [
    ['-uwbw','-wjss','-ghww','-haww'],
    ['-aqww','-dpww','-gwwo','-iwww'],
  ],
];

function street(f,L,section){
  const spans=avenue[section],run=L/spans.length;
  const axes=[];
  for(const [i,[a,b,c,d]]of spans.entries()){
    const x=i*run;
    // Mirrored half-sections. The slit beside each hanging balcony
    // is a separate window and must remain visible beside the railing.
    for(const side of [1,-1]){
      const at=u=>x+(side===1?u:1-u)*run;
      const projecting=side===1?a:d,recessed=side===1?b:c;
      const custom=section===0&&i===1&&side===-1;
      axes.push([at(.052),1.275,side===1?'wiwwa':'wawiw']);
      if(projecting){
        const bays=stack(f,L,at(.165),run*.113,projecting,'balcony');
        if(section===0&&i===2&&side===1){
          bays[2].paint='#876856';
          bays[3].paint='#546c37';
        }
        if(section!==4&&i===0&&side===1||section===0&&i===2||section===4&&side===-1){
          bays[4].cover=bays[4].panel==='glazed'?'awning':'canopy';
        }
        // Repairs on 2/2, visible directly over the orange canopy in
        // the August 2025 close view from the opposite side of the road.
        if(section===4&&i===0){
          if(side===1)Object.assign(bays[3],{paint:'#abc1c1',frame:'#889e9b',insert:'rust'});
          else Object.assign(bays[2],{paint:'#d0ceba',frame:'#6f8989',insert:'sheet',transom:true});
        }
        if(section===4&&i===1&&side===1)bays[2].paint='#82acbe';
        // Left of the arch on 2/4 a blue panel survives in the open railing.
        if(section===2&&i===0&&side===-1)bays[3].screen='#89a2b6';
        axes.push([at(.244),.758,i?'wwawo':'iawwi']);
      }else{
        axes.push([at(.168),2.038,side===1?'iwwia':'wistw'],[at(.247),.74,custom?'-awwi':'wiwai']);
      }
      const bays=stack(f,L,at(.404),run*.178,recessed,'loggia',{sideWall:.054,sidePaint:'#beb8a8'});
      if(section===0&&i===0){
        if(side===1){
          bays[4].paint='#487259';
          bays[3].frame='#41463e';
          bays[1].frame='#42372e';
          bays[0].grille=true;
        }else bays[2].paint='#82948b';
      }
      if(section===2&&i===0&&side===-1){
        bays[3].paint='#94a9a3';
        bays[2].paint='#a8b6ad';
      }
      if(section===4&&i===0&&side===-1){
        bays[2].paint='#b8b1a2';
        bays[2].frame='#eceadf';
        bays[1].frame='#e0dfc8';
        bays[1].insert='green';
      }
      if(section===4&&i===1&&side===-1){
        bays[1].insert='green';
        bays[4].insert='boxes';
        bays[4].paint='#cfb7a7';
        bays[4].railHeight=.811;
      }
      if(custom)f.komm.vestibule=at(.249);
    }
  }
  // 2/2 sits behind the full-length retail annex. The ground floor
  // is inside that volume, with the projections starting above it.
  for(let k=section===4?1:0;k<5;k++){
    windows(f,L,base+.855+pitch*k,axes.filter(t=>t[2][k]!=='-').map(([x,w,s])=>[x,w,s[k]]));
  }
}

const courts=[
  [['gwiwi','iwmww'],['nzuww','owiis'],['btiwe','wvemu']],
  null,
  [['wwpyi','iwasi'],['wuwsw','giiws']],
  null,
  [['-wwis','-wiww'],['-wsww','-siws']],
];
function courtyard(f,L,section){
  const spans=courts[section],run=L/spans.length;
  const axes=[];
  for(const [i,pair] of spans.entries()){
    const wide=section===0&&i===1;
    for(const side of [1,-1]){
      const at=u=>run*(i+(side===1?u:1-u));
      const width=run*(wide?.178:.085);
      const pos=at(wide?.096:.052);
      const previous=side===1?i>0:i<spans.length-1;
      const bays=stack(f,L,pos,width,pair[side===1?0:1],'loggia',{depth:.116,sideWall:.047,sidePaint:'#c0bcaf'});
      if(section===0){
        if(i===0&&side===1)bays[0].paint='#346b57';
        if(i===0&&side===-1)bays[0].paint='#965444';
        if(i===1&&side===1)bays[0].paint='#39747e';
        if(i===1&&side===-1)bays[0].paint='#ccccbe';
        if(i===2&&side===1)bays[4].paint='#78987c';
      }
      if(section===2&&i===0&&side===1){
        bays[2].drape=true;
        bays[3].apron='siding';
        bays[4].apron='siding';
      }
      if(!wide)axes.push([at(.163),2.066,section===0&&!i&&side===1?'gwgwt':section===4?'gwwiw':'waiww']);
      axes.push([at(.35),1.294,side===1?'wwiaw':'wiwwt'],[at(.452),1.307,previous?'iwwia':'awwii']);
    }
  }
  for(let k=0;k<5;k++){
    windows(f,L,base+.848+pitch*k,axes.map(([x,w,s])=>[x,w,s[k]]));
    if(k<4)windows(f,L,3.264+pitch*k,f.entries.map((e,i)=>[L*e.at,1.367,(i+k)%3?'i':'a']),.746);
  }
  f.komm.pipe=3.093;
}

function stretch(points,i){
  const [x,z]=points[i],[u,v]=points[(i+1)%points.length];
  return [u-x,v-z];
}

function length(points,i){
  return Math.hypot(...stretch(points,i));
}

// A measured change of direction at both corners. The two frame runs
// project to their common outer arris rather than a flat third pane.
function reach(points,i,depth){
  const [x,z]=stretch(points,i),[u,v]=stretch(points,i+1);
  return depth*Math.tan(.5*Math.atan2(Math.abs(x*v-z*u),x*u+z*v));
}
function wrap(f,L,north,end,rise){
  const width=north?3.168:3.252;
  stack(f,L,end?L-width/2:width/2,width,north?'-wweoy':'-ipthw','corner',{
    corner:end?'end':'start',customCorner:true,cornerReach:rise,
    sideWall:end?[.128,0]:[0,.128],sidePaint:'#d6d0c3',
  });
  for(const [k,bay]of f.apartmentBays.entries()){
    if(!bay.corner)continue;
    bay.sashes=north||k<1?[1,1,1]:k===1?[1,1,1,1,1]:[1,1,1,1];
    bay.panes=bay.sashes.length;
    if(north&&k===2)bay.paint='#53773f';
    if(north&&k===3)bay.paint='#b8aa8b';
    if(north&&k===4)bay.paint='#b29e79';
    if(!north&&k===1)bay.paint='#eae7e1';
    if(!north&&k===2)bay.paint='#c3a782';
    if(!north&&k===3){
      bay.paint='#9aa0a1';
      bay.frame='#5d5850';
    }
    if(!north&&k===4){
      bay.frame='#c0b9a2';
      bay.transom=true;
      bay.sashes=[1,1,1,1,1];
      bay.panes=5;
    }
  }
}

// The arch floors sit half a level above the neighbouring rooms. Keep
// both arch clearances intact. A pair of windows replaces the first
// balcony above the tunnel, followed by only three balconies.
function overpass(f,L,north,outer){
  const a=f.passages[0],u=L*a.at;
  const pos=u-.947,side=u+1.549;
  const y=a.height+.587;
  windows(f,L,y,[[pos,north?1.44:1.784,north?'i':'a'],[side,1.089,'a']]);
  for(let k=0;k<3;k++)windows(f,L,y+pitch*(k+1),[[side,1.071,k===2?'i':'w']]);
  stack(f,L,pos,2.736,north?(outer?'avi':'miw'):'yws','balcony',{
    start:y+pitch-.786,depth:.81,
  });
}

function bend(f,wing,i,section,L){
  const north=section===1,last=wing.outline.length-1;
  if(i===last||i===last-1){
    const end=i===last-1;
    wrap(f,L,north,end,reach(wing.outline,last-1,.914));
    if(end){
      stack(f,L,5.515,2.951,north?'-wldtw':'-iywoi','balcony');
      for(let k=1;k<6;k++)windows(f,L,base+.858+k*pitch,[
        [2.264,1.305,'wwiaw'[k-1]],[8.529,1.262,'wawio'[k-1]],[11.469,1.965,'iwwaw'[k-1]],
      ]);
      if(north){
        windows(f,L,base+.629,[[2.264,1.305],[5.53,1.797],[8.529,1.262],[11.469,1.965]]);
        f.komm.serviceLeaf=L-1.457;
      }else{
        windows(f,L,.895,[[11.469,1.987]],1.957);
        f.komm.shutters=[2.16,5.427,8.514];
      }
    }else{
      overpass(f,L,north,true);
      const x=north?8.623:8.093;
      for(let k=1;k<6;k++)windows(f,L,base+.858+k*pitch,[
        [5.39,2.024,'wiwwa'[k-1]],[x,1.304,'wawwi'[k-1]],
      ]);
      if(north)windows(f,L,base+.629,[[1.546,1.253],[5.39,2.024],[x,1.304]]);
      else f.komm.shutters=[5.323,8.108];
    }
    f.cladding=north?[[0,1,.42,3.206,'#e6e4de']]:[[0,1,.42,3.248,'#c9b7a4']];
    if(!north)f.komm.tilesAtShop=end?'end':'start';
  }else if(i===1){
    overpass(f,L,north,false);
    const x=north?5.868:7.415;
    for(let k=0;k<5;k++)windows(f,L,base+1.189+k*pitch,[[x,north?1.642:1.978,k===3?'i':'w']]);
    f.komm.pipe=4.487;
  }else if(i===2){
    const u=L*f.entries[0].at;
    for(let k=0;k<4;k++){
      windows(f,L,(north?3.56:3.839)+k*pitch,[[u,1.395,k===2?'a':'i']],.742);
    }
    if(!north){
      for(let k=1;k<5;k++)windows(f,L,base+1.108+k*pitch,[[4.41,1.352,'wwia'[k-1]]]);
      windows(f,L,1.523,[[4.41,1.344]]);
      stack(f,L,L-1.717,2.948,'-miws','loggia',{depth:.251,start:1.018});
    }
    f.komm.pipe=north?3.327:3.677;
  }else if(i===3&&north){
    for(let k=0;k<5;k++)windows(f,L,base+.977+k*pitch,[[4.65,1.327,'wiwai'[k]]]);
    stack(f,L,L-1.874,2.964,'swewo','balcony',{start:1.689,depth:.868});
    f.apartmentBays[2].paint='#689038';
    f.apartmentBays[4].cover='canopy';
    f.komm.pipe=3.26;
  }
}

export function shape2(house){
  if(String(house.id)!=='230732700')return;
  for(const [section,wing]of house.wings.entries()){
    const p=wing.profile,corner=section%2!==0;
    p.wall=corner?'#dfdcd1':section===4?'#e1ded4':section===2?'#e4e0d5':'#ddd9cd';
    for(const [i,f]of p.edgeFaces.entries()){
      if(!f.komm?.vents)continue;
      const L=length(wing.outline,i);
      clear(f);
      if(corner)bend(f,wing,i,section,L);
      else if(i===3)street(f,L,section);
      else if(i===1)courtyard(f,L,section);
      else if(i===2&&section===4){
        f.komm.serviceLeaf=2.847;
        f.komm.pipe=3.093;
        f.cladding=[[0,.707,.52,3.02,'#cee0d7']];
      }
      // Expansion joints follow the existing half-metre tile grid.
      const divisions=Math.round(L/(corner?3.25:8.18));
      f.joints={width:.038,color:'#a0998c',
        u:Array.from({length:divisions-1},(_,k)=>Math.round(2*L*(k+1)/divisions)/2/L),
        y:Array.from({length:corner?5:4},(_,k)=>Math.round(2*(base+pitch*(k+1)))/2-.019)};
    }
  }
}

// Heavy re-pointing is local to the arches, individual window piers
// and a few end panels. Cut the joint lines at actual openings, including
// the landing lights and the underside of the through-passage.
function repair(f,holes,l,r,y,t){
  const {sheet}=f.joinery,colour='#827b6c';
  function gaps(a,b,cuts,draw){
    for(const [u,v]of cuts.sort((p,q)=>p[0]-q[0])){
      if(a>=b||u>=b)break;
      if(a<u-.006)draw(a,u);
      a=Math.max(a,v);
    }
    if(a<b-.006)draw(a,b);
  }
  for(let x=Math.ceil(l*2)*.5;x<=r;x+=.5){
    const cuts=holes.filter(h=>Math.abs(h.u-x)<h.half+.046).map(h=>[h.bottom-.02,h.top+.02]);
    gaps(y,t,cuts,(a,b)=>sheet(x-.025,x+.025,a,b,.019,colour));
  }
  for(let v=Math.ceil(y*2)*.5;v<=t;v+=.5){
    const cuts=holes.filter(h=>h.top>=v-.058&&h.bottom<=v+.058).map(h=>[h.u-h.half-.023,h.u+h.half+.023]);
    gaps(l,r,cuts,(a,b)=>sheet(a,b,v-.023,v+.023,.018,colour));
  }
}

function shutters(f,k,simple){
  const {box,sheet}=f.joinery;
  for(const x of k.shutters){
    const a=x-.895,z=x+.895,y=.848,t=2.957;
    const lift=k.tilesAtShop==='end'?(x<4?.671:x<7?.395:.558):0;
    box(a-.081,z+.081,y-.077,t+.128,.033,.104,'#998d7a');
    if(lift){
      sheet(a,z,y,y+lift,.124,'#565a55');
      for(const u of [a+.57,a+1.22])sheet(u-.033,u+.033,y,y+lift,.14,light);
    }
    sheet(a,z,y+lift,t,.124,'#e3e0d8');
    box(a-.086,z+.086,t-.043,t+.159,.079,.286,'#d0cec5');
    if(simple)continue;
    for(let h=y+lift+.073;h<t-.062;h+=.088)sheet(a,z,h-.009,h+.009,.132,'#bdbeb8');
    for(const u of [a,z])box(u-.04,u+.04,y-.022,t,.064,.167,'#dfdcd0');
    box(a,z,y-.069,y+.006,.059,.216,'#a39d8d');
  }
  // At the shop a strip of light masonry remains under the roller
  // shutters, and muted red panels return around the existing doorway.
  const end=k.tilesAtShop==='end',L=f.length;
  const a=end?0:3.254,r=end?L-3.254:L-(L*.175+2.216);
  sheet(a,r,.109,.644,.078,'#aa8970');
  if(!simple)for(let y=.185;y<.633;y+=.097)sheet(a,r,y,y+.009,.085,'#decdb7');
  const signs=end?[[L-3.173,L-2.382],[L-.869,L-.087]]:[[.053,.796],[2.505,3.199]];
  for(const [l,z]of signs){
    sheet(l,z,.69,3.135,.087,'#d2d0c5');
    sheet(l,z,2.897,3.135,.094,'#9f3734');
    if(simple)continue;
    const center=(l+z)*.5,red=new Color('#b74b45');
    const p=(x,y)=>f.point(x,y,.097);
    f.joinery.b.quad(p(l,2.897),p(z,2.897),p(z,2.181),p(center,1.826),red);
    f.joinery.b.quad(p(l,.69),p(center,1.263),p(z,1.581),p(z,.69),red);
    sheet(l+.083,z-.088,1.566,1.832,.106,'#e6e1d9');
  }
  if(!end){
    box(.831,2.473,.71,3.109,.04,.114,'#979587');
    sheet(.886,2.421,.829,3.045,.126,'#d6d3cd');
    if(!simple)for(let y=.868;y<3.041;y+=.091)sheet(.89,2.42,y,y+.013,.141,'#afada3');
  }
}

function service(f,k,simple){
  const {box,sheet}=f.joinery,x=k.serviceLeaf;
  box(x-.748,x+.748,.086,2.375,-.042,.096,'#5c4d41');
  sheet(x-.696,x+.696,.129,2.315,.115,k.section===4?'#723e32':'#513833');
  if(simple)return;
  box(x+.302,x+.346,.143,2.312,.095,.142,'#432f27');
  box(x+.153,x+.23,1.003,1.24,.122,.187,'#a7a594');
  if(k.section===4){
    box(x-.961,x+.961,2.415,2.493,-.025,.78,'#83a69e');
    box(x-.938,x+.938,2.482,2.546,.546,.839,'#657a73');
  }else{
    sheet(x+.935,x+1.55,2.252,2.626,.084,'#84382f');
    for(const h of [2.36,2.45])sheet(x+1.018,x+1.481,h,h+.02,.093,'#dbc993');
  }
}

function vestibule(f,x,simple){
  const {box,sheet}=f.joinery;
  const l=x-1.573,r=x+1.573;
  box(l,r,-.214,3.286,-.036,.596,'#bd8c60');
  box(l-.09,r+.09,3.235,3.33,-.063,.803,'#764f47');
  box(x-1.142,x+1.142,.012,2.534,.554,.674,light);
  sheet(x-.978,x+.978,.169,2.394,.701,'#425057');
  for(const p of [x-.528,x+.492])sheet(p-.049,p+.049,.15,2.416,.713,white);
  sheet(x-.967,x+.967,.829,.917,.718,white);
  sheet(x-.966,x+.978,2.625,3.2,.635,'#a4313f');
  if(simple)return;
  for(let y=.12;y<3.226;y+=.107)sheet(l,r,y,y+.012,.611,'#e0bd96');
  box(x+.339,x+.394,.946,1.335,.709,.79,iron);
  // White letterforms on the small red ЕКЦ plaque, as photographed.
  for(const u of [x+.72,x+.234,x-.261,x-.582])sheet(u-.039,u+.039,2.74,3.106,.664,light);
  for(const h of [2.745,2.901,3.057])sheet(x+.458,x+.729,h,h+.046,.668,light);
  sheet(x-.604,x-.251,2.734,2.784,.668,light);
  sheet(x-.644,x-.581,2.679,2.763,.668,light);
  for(let i=0;i<6;i++){
    const p=x+.212-.041*i;
    for(const direction of [-1,1]){
      const h=2.901+direction*i*.029;
      sheet(p-.028,p+.028,h,h+.049,.667,light);
    }
  }
}

function cornerPost(f,bay,simple){
  const {box,sheet}=f.joinery;
  const u=f.length+bay.cornerReach,d=bay.depth;
  const y=bay.base+bay.railHeight,t=bay.base+bay.height-bay.header;
  if(bay.panel==='glazed'){
    box(u-.036,u+.044,y-.008,t+.012,d-.066,d+.053,bay.frame);
    if(!simple)sheet(u-.019,u+.014,y,t,d+.061,light);
  }else{
    box(u-.028,u+.028,y-.049,bay.base+.961,d-.052,d+.015,'#565755');
  }
}

function crown(f,bay,top,simple){
  const {box,sheet,b}=f.joinery;
  const end=bay.corner==='end',d=bay.depth,y=bay.base+bay.height-.085,t=top+.27;
  const a=end?f.length-bay.width:0,r=end?f.length:bay.width;
  const l=end?a:-bay.cornerReach,z=end?r+bay.cornerReach:r;
  const p=f.point,stone=new Color('#c7c1b3'),edge=end?a:r;
  sheet(l,z,y,t,d+.018,'#d9d5cb');
  box(edge-.063,edge+.063,y,t,-.034,d+.025,'#c9c5bb');
  b.quad(p(a,t,0),p(r,t,0),p(z,t,d),p(l,t,d),stone);
  sheet(l,z,t-.075,t+.035,d+.038,'#53534e');
  if(simple)return;
  for(let x=l+.468;x<z-.061;x+=.468)sheet(x-.011,x+.011,y,t-.077,d+.029,'#888574');
  sheet(l,z,t-.42,t-.397,d+.029,'#8d8878');
  const u=(l+z)/2;
  sheet(u-.078,u+.078,t-.539,t-.314,d+.037,'#4b4338');
}

const coolers={
  '0.3':[[75.87,7.113]], '2.1':[[5.651,6.342]],
  '3.4':[[12.977,3.586],[12.977,4.496],[10.075,9.311]],
  '3.5':[[4.008,6.751]], '4.3':[[9.31,12.865],[2.979,7.378],[42.057,7.017]],
};
function condensers(f,k){
  const units=coolers[k.section+'.'+k.i];
  if(!units)return;
  const {box,panels}=f.joinery;
  for(const [x,y,d=0]of units){
    for(const u of [x-.305,x+.305])box(u-.025,u+.025,y-.332,y-.285,d-.036,d+.478,'#71706d');
    box(x-.409,x+.409,y-.282,y+.269,d+.064,d+.423,'#cfcec5');
    faceTile(panels,f,x-.396,x+.396,y-.266,y+.256,d+.439,condenser);
  }
}

function barredWindows(f,holes){
  const {sheet,b}=f.joinery,p=f.point,iron=new Color('#94a095');
  for(const h of holes){
    if(h.kind!=='window'||h.bottom>1.68||h.half<.73)continue;
    const l=h.u-h.half+.06,r=h.u+h.half-.06;
    for(let x=l;x<=r;x+=.144){
      b.quad(p(h.u-.011,h.bottom,.134),p(h.u+.011,h.bottom,.134),
        p(x+.012,h.top,.135),p(x-.012,h.top,.135),iron);
    }
    for(const x of [l,r])sheet(x-.018,x+.018,h.bottom,h.top,.134,'#879484');
    for(const y of [h.bottom+.224,h.top-.291])sheet(l,r,y,y+.022,.142,'#899386');
  }
}

function repairsOnLoggia(f,bay,simple){
  const {sheet,box}=f.joinery,x=bay.at*f.length,d=bay.depth,y=bay.base;
  const l=x-bay.width/2,r=x+bay.width/2,t=y+bay.railHeight;
  if(bay.insert==='rust'){
    sheet(x-.32,x+.32,y+.014,t,d+.034,'#a06848');
    if(!simple)for(const u of [x-.345,x+.344])box(u-.031,u+.031,y,t,d-.022,d+.068,'#7d8881');
  }else if(bay.insert==='sheet'){
    sheet(x-.255,x+.436,y+.015,t,d+.037,'#78857b');
    sheet(x+.362,x+.479,y+.015,t,d+.048,'#a89b78');
    if(!simple)box(l+.064,r-.064,t-.032,t+.023,d-.031,d+.076,'#708e8e');
  }else if(bay.insert==='green'){
    const top=y+bay.height-.162;
    sheet(l+.113,r-.113,t,top,d-.253,x<30?'#9daa5e':'#618559');
    if(!simple){
      const u=x<30?x-.719:x+.868;
      for(const v of [u-.437,u+.433])sheet(v-.028,v+.028,t,top-.251,d-.217,'#e6e0c9');
      sheet(u-.454,u+.453,top-.286,top-.229,d-.216,'#e4dfca');
    }
  }else if(!simple&&bay.insert==='boxes'){
    for(const u of [x-1.364,x+.134,x+1.599]){
      box(u-.418,u+.418,t+.078,t+.186,d-.023,d+.216,'#ac8069');
      for(const off of [-.328,-.11,.117,.327]){
        box(u+off-.087,u+off+.087,t+.18,t+.32,d+.018,d+.18,'#697e4c');
        sheet(u+off-.051,u+off+.045,t+.264,t+.355,d+.19,off<0?'#ae3e31':'#9a453f');
      }
    }
  }
}

export function detail2(f,face,model,holes,ground,simple){
  const k=face.komm,L=f.length;
  if(k.serviceLeaf)service(f,k,simple);
  if(k.shutters)shutters(f,k,simple);
  if(k.vestibule)vestibule(f,k.vestibule,simple);
  for(const bay of face.apartmentBays||[]){
    if(bay.insert)repairsOnLoggia(f,bay,simple);
    if(bay.corner==='end')cornerPost(f,bay,simple);
    if(bay.corner&&bay.base+bay.height>model.eave-1)crown(f,bay,model.eave,simple);
  }
  if(simple||!holes?.length)return;
  condensers(f,k);
  if(k.section===2&&k.i===1)repair(f,holes,3.49,16.91,3.689,12.917);
  if(face.passages?.length){
    const {at,height}=face.passages[0],x=at*L;
    repair(f,holes,Math.max(.114,x-3.7),Math.min(L-.08,x+3.62),height+.234,model.eave-.26);
  }else if(k.section===0&&k.i===3){
    repair(f,holes,.512*L,.658*L,11.776,model.eave-.128);
    repair(f,holes,1.5,4.635,1.05,7.477);
  }else if(k.section===2&&k.i===3){
    repair(f,holes,.098,6.1,.967,7.883);
    repair(f,holes,29.5,35.6,11.068,model.eave-.316);
  }else if(k.section===4&&k.i===1){
    barredWindows(f,holes);
  }else if(k.section===3&&k.i===2)repair(f,holes,.186,L-.857,3.531,13.597);
}
