import { beam } from './plant.js';
import { paint, tone } from './newtown_forms.js';

// July 2013 street views. Each key is the building OSM id. The comment gives
// its number in the facade survey. Positions in metres from the middle of
// the surveyed wall. Positive x is to the viewer's right, z towards the viewer.
// [object, x, z, angle from x towards z in degrees, length, width, height, finish]
const yards={
  400590126: [ // 288 · Вильвенская 54
    ['split',7.94,2.33,-83,4.12,0.48,1.35,'tin'],
    ['split',9.5,-7.29,-83,4.14,0.78,1.52,'patched']
  ],
  400590196: [ // 292
    ['split',-10.43,-3.16,95,5.68,0.79,1.37,'bare'],
    ['split',-10.09,-7.96,95,3.51,0.68,1.27,'patched']
  ],
  400590157: [ // 368 · Каспийская 4
    ['split',-6.27,0.62,1,2.58,0.77,1.43,'patched'],
    ['drum',11.96,-4.34,-8,1.56,1.56,2.75,'tank']
  ],
  230985290: [ // 424 · Клубная 3
    ['drum',-12.94,1.19,-3,0.72,0.72,0.88,'red'],
    ['drum',2.76,0.86,5,0.66,0.66,0.94,'rust'],
    ['drum',5.64,1.35,3,0.61,0.61,0.87,'brown'],
    ['drum',10.86,0.97,1,0.67,0.67,0.85,'dark'],
    ['drum',11.66,0.93,0,0.67,0.67,0.88,'brown'],
    ['drum',13.75,1.95,8,0.64,0.64,0.93,'rust'],
    ['frame',5.18,4.61,-7,2.03,1.27,0.54],
    ['plants',-0.89,5.46,-4,8.55,4.45,0.46,'grass'],
    ['plants',9.13,7.84,7,8.4,3.56,0.39,'grass']
  ],
  336442699: [ // 534 · Калужская 21
    ['split',-5.98,5.69,-1,7.15,0.84,1.14,'wave'],
    ['boards',-3.92,6.65,-4,4.12,0.68,0.16,'grey'],
    ['plants',-8.07,6.59,-2,2.49,0.78,0.41,'grass']
  ],
  336428025: [ // 593 · Республиканская 19
    ['split',13.56,0.63,0,3.02,0.9,1.45,'patched'],
    ['horse',12.29,1.7,13,0.94,0.68,0.94]
  ],
  336135812: [ // 694
    ['drum',3.02,-11.19,176,0.66,0.66,0.9,'blue'],
    ['horse',1.18,-15.4,140,2.34,0.98,0.89,'bench'],
    ['scrap',-0.58,-12.32,176,4.92,2.58,1.38],
    ['scrap',-5.28,-13.31,159,3.76,1.95,0.81],
    ['boards',-4.44,-16.95,151,3.13,0.92,0.44,'fresh'],
    ['scrap',7.68,-13.68,175,2.95,1.96,0.86],
    ['shelter',8.26,-11.4,180,4.58,1.91,2.44]
  ],
  336187720: [ // 757 · Менделеева 7
    ['tyre',-5.14,7.84,27,0.85,0.85,0.21,'flower'],
    ['tyre',-3.24,6.38,10,0.76,0.76,0.18,'flower'],
    ['tyre',-2.24,4.95,12,0.85,0.85,0.215],
    ['tyre',-0.63,5.15,48,0.82,0.82,0.205,'flower'],
    ['plants',-4.4,5.49,13,1.78,0.93,0.19,'grass']
  ],
  336187705: [ // 772 · Менделеева 19
    ['round',-2.45,2.92,2,5.35,0.85,1.36,'bare'],
    ['slats',-0.45,3.72,7,0.77,0.49,1.13],
    ['seat',1.27,2.6,0,1.46,0.52,0.83]
  ],
  336199777: [ // 816 · Менделеева 56
    ['drum',-2.86,3.97,5,0.62,0.62,0.91,'blue'],
    ['boards',-8.09,3.86,-2,2.94,0.61,0.29,'fresh'],
    ['boards',-5.46,3.77,-4,2.09,0.62,0.47,'fresh']
  ],
  335300978: [ // 893 · Речная 16
    ['split',1.4,5.62,-5,5.78,0.95,1.12,'wave'],
    ['plants',-3.56,6.32,-5,3.41,0.91,0.67,'grass'],
    ['plants',-2.55,4.08,-5,3.71,1.06,1.06,'flowers']
  ],
  231552015: [ // 895 · Речная 18
    ['tyre',-4.72,4.11,9,0.76,0.76,0.2],
    ['split',-2.84,3.99,-1,2.19,0.8,1.27,'tin'],
    ['round',-1.26,4.08,2,0.84,0.71,0.52],
    ['stump',-0.5,4.34,0,0.45,0.45,0.47],
    ['scrap',1.31,5.82,4,1.74,0.89,0.18],
    ['plants',1.85,2.42,-1,5.27,1.23,0.77,'flowers']
  ],
  335300530: [ // 928 · Крупской 45
    ['slab',-1.91,8.29,-5,5.63,0.91,1.54,'logs']
  ],
  335302742: [ // 1022
    ['wash',4.49,6.45,-13,4.92,0.31,1.96],
    ['frame',1.52,11.61,-37,1.56,0.94,0.67],
    ['plants',1.32,8.87,-1,8.35,2.65,0.63,'grass'],
    ['plants',4.58,12.42,-1,3.11,3.85,0.57,'grass'],
    ['plants',-2.49,11.96,-10,3.75,2.46,0.69,'grass']
  ],
  335292021: [ // 1050 · Луговая 11А
    ['split',-0.74,4.61,1,7.95,0.84,1.34,'tin']
  ],
  231454400: [ // 1076 · Полевая 1Г
    ['pool',-9.07,-6.1,0,3.14,3.14,0.58]
  ],
  332819954: [ // 2403 · Решетникова 9
    ['tunnel',-0.12,10.12,0,6.13,2.93,2.16],
    ['plants',0.74,14.35,1,9.45,4.75,0.47,'white'],
    ['plants',4.31,9.91,0,1.84,3.78,0.41,'white']
  ],
  335247979: [ // 2708 · Линейная 8
    ['tunnel',1.32,14.51,90,5.96,2.86,2.13],
    ['drum',3.21,6.88,0,0.68,0.68,2.17,'stand'],
    ['plants',0.11,20.46,-3,5.51,4.87,0.38,'crop'],
    ['plants',-1.67,14.79,4,2.16,5.41,0.41,'crop']
  ]
};

const bark=paint('#574334'),deep=paint('#3b3128'),timber=paint('#806a54');
const weathered=paint('#81786a'),dark=paint('#434643'),edge=paint('#c6c4b6');
const ends=['#b58257','#986b49','#af8667','#b59371','#ca9a67','#b89269','#d0ae81','#815d44'].map(paint);
const planks=['#73634e','#958570','#a88d68','#634e3d','#7d6a53','#9f8164'].map(paint);
const zinc=['#85847f','#8a8a82','#9f9e95','#b2afa3'].map(paint);
const tau=2*Math.PI;

// The photographed tops range from a few old boards to overlapping sheets
// of corrugated slate. The sheet ridges run across the pile.
function cover({b,p,l,w,h,style,rand}){
  if(!style)return;
  const count=Math.ceil(l/1.17);
  for(let i=0;i<count;i++){
    const lo=-l/2+i*l/count,hi=lo+l/count;
    const wave=style==='wave'||style==='patched'&&i%3!==1;
    const color=wave?zinc[(i+1)%4]:style==='bare'?weathered:i%2?paint('#815746'):paint('#6b6660');
    const lift=h+.016+rand()*.037;
    const back=-w/2+rand()*.04,front=w/2-rand()*.05;
    const n=wave?Math.round((hi-lo)/.072):1;
    const point=(j,v)=>p(lo+(hi-lo)*j/n,v,lift-.08*v+(j%2&&wave?.029:0));
    for(let j=0;j<n;j++)b.quad(point(j,back),point(j,front),point(j+1,front),point(j+1,back),color);
    if(!wave||rand()<.3){
      const d=rand()*.25-.13;
      beam(b,p(lo+.025,d,lift+.04),p(hi-.028,d+.035,lift+.041),.092,.059,timber);
    }
  }
}

// Stagger split faces, with occasional unsplit rounds or thin bark-edged
// offcuts. A dark inset fills the gaps and stacked crosspieces tie the ends.
function woodpile(ctx){
  const {b,p,ground,l,w,h,kind,style,rand}=ctx;
  const rounds=kind==='round',slabs=kind==='slab';
  const crib=!rounds&&l>1.94;
  const half=l/2-.058,r=w/2-.064;
  const pitch=rounds?.236:slabs?.102:.159;
  const rows=Math.max(2,Math.round(h/pitch));
  const dy=h/rows;
  const side=slabs?.32:crib?.34:0;
  const extent=half-side;
  // Closed, recessed rows of bark at the back of each stack.
  for(let i=0;i<rows;i++){
    const y=(i+.5)*dy;
    const core=extent+(crib?.055:rounds?-.095:0);
    beam(b,p(-core,0,y),p(core,0,y),r*2-.038,dy*.993,i%2?deep:bark);
    if(crib)for(const sign of [-1,1]){
      const x=sign*(half-side/2)+(rand()-.5)*.041;
      const v=r+.014-rand()*.041;
      const strips=i%2?2:Math.max(2,Math.round(v/.082));
      for(let k=0;k<strips;k++){
        const offset=(k+.5)/strips-.5;
        const col=ends[Math.floor(rand()*8)];
        if(i%2){
          const t=x+offset*side;
          beam(b,p(t,-v,y),p(t+.012,v,y+.008),side/strips*.94,dy*.9,col);
        }else{
          const u=offset*2*v;
          beam(b,p(x-side/2-.014,u,y),p(x+side/2+.015,u+.008,y),
            v*1.88/strips,dy*.9,col);
        }
      }
    }
    const step=rounds?.246:slabs?.285:.194;
    const count=Math.max(2,Math.round(2*extent/step)+(i%2));
    let lo=-extent;
    for(let j=1;j<=count;j++){
      const hi=j===count?extent:extent*(2*(j+.44*(rand()-.5))/count-1);
      const x=(hi+lo)/2,rx=(hi-lo)*.5;
      const height=dy*(.45+.085*rand());
      const z=r+.006+rand()*.048;
      const tilt=(rand()-.5)*(slabs?.86:.59);
      const n=rounds?8:slabs?4:i%3?5:6;
      const front=[],back=[];
      for(let k=0;k<n;k++){
        const a=tau*k/n+tilt;
        const u=slabs?(k===0||k===3?-1:1)*(.74+.29*rand()):Math.cos(a)*(.9+.14*rand());
        const v=slabs?(k<2?-1:1)*(.64+.38*rand()):Math.sin(a)*(.91+.11*rand());
        const px=x+u*rx,py=y+(v+tilt*u)*height;
        front.push(p(px,z,py));
        back.push(p(px,-r-.006,py));
      }
      const color=ends[Math.floor(rand()*8)];
      for(let k=1;k+1<n;k++){
        b.face(front[0],front[k],front[k+1],color);
        b.face(back[0],back[k+1],back[k],color);
      }
      // Let the upper edge of each log project above its neighbours.
      if(rounds&&(j===1||j===count||i===rows-1)){
        for(let k=0;k<n;k++){
          const next=(k+1)%n;
          b.quad(front[k],front[next],back[next],back[k],planks[(k+2)%6]);
        }
      }else {
        const k=slabs?2:1;
        b.quad(front[k],front[k+1],back[k+1],back[k],planks[(i+j)%6]);
      }
      if(rounds&&rand()<.54)b.face(front[2],p(x,z+.003,y),front[3],tone(color,.66));
      lo=hi;
    }
  }
  for(const v of [-1,1]){
    const z=v*(r-.039);
    b.quad(ground(-half,z,-.12),ground(half,z,-.12),p(half,z,.071),p(-half,z,.071),deep);
  }
  if(style==='logs'){
    // Крупской, 45. Two long bark-covered poles lie above the flat offcuts.
    for(const side of [-1,1]){
      const z=side*.135;
      for(let i=0;i<8;i++){
        const pt=(x,k)=>p(x,z+.116*Math.cos(k*tau/8),h+.107+.116*Math.sin(k*tau/8));
        b.quad(pt(-half,i),pt(-half,i+1),pt(half,i+1),pt(half,i),planks[i%6]);
        for(const x of [-half,half])b.face(p(x,z,h+.107),pt(x,i),pt(x,i+1),ends[3]);
      }
    }
  }else cover(ctx);
}

// Both tiers of the slab pile share one footprint along a narrow verge.
function twinStack(ctx){
  const tier=(v,portion,scale,style)=>{
    const shift=fn=>(x,z,h)=>fn(x,v+z,h);
    woodpile({...ctx,p:shift(ctx.p),ground:shift(ctx.ground),
      l:ctx.l*scale,w:ctx.w*portion,h:ctx.h*scale,style});
  };
  tier(-ctx.w*.195,.61,1,'logs');
  tier(ctx.w*.305,.39,.76);
}

// Rotational profiles are pairs of radius and height. A band can use
// alternating painted sectors, as on the reused tyres on Менделеева.
function lathe({b,p},segments,bands){
  const point=(j,[r,y])=>p(r*Math.cos(j*tau/segments),r*Math.sin(j*tau/segments),y);
  for(let i=1;i<bands.length;i++){
    const a=bands[i-1],c=bands[i],col=c[2];
    for(let j=0;j<segments;j++){
      const color=Array.isArray(col)?col[j%col.length]:col;
      if(c[0]===0)b.face(point(j,a),point(j+1,a),point(j,c),color);
      else b.quad(point(j,a),point(j+1,a),point(j+1,c),point(j,c),color);
    }
  }
}

const steel={red:'#9f3b2d',rust:'#9b553b',brown:'#73493a',dark:'#4e4d46',
  blue:'#23568e',tank:'#704939',stand:'#275796'};
function drum(ctx){
  const {b,p,ground,w,h,style}=ctx;
  const tank=style==='tank',raised=tank||style==='stand';
  const col=paint(steel[style]),lip=tone(col,.64);
  const r=w*.468,base=raised?h-(tank?1.36:.88):-.054;
  if(raised){
    // Raised water tank on a grey timber base. The smaller blue drum on
    // Линейная sits on an open rack.
    const a=r*.68;
    for(const dir of [-1,1]){
      const z=a*dir;
      for(const x of [-a,a])beam(b,ground(x,z,-.12),p(x,z,base),.087,.091,dark);
      if(tank){
        for(let i=0;i<7;i++){
          const x=(2*i/7-1)*a;
          const wood=i%3?weathered:timber;
          b.quad(ground(x,z,-.06),ground(x+a*.272,z,-.06),p(x+a*.272,z,base),p(x,z,base),wood);
          b.quad(ground(z,x,-.06),ground(z,x+a*.272,-.06),p(z,x+a*.272,base),p(z,x,base),wood);
        }
      }else beam(b,p(-a,z,.04),p(a,z,base),.048,.05,weathered);
      for(const y of [base-.056,base*.39]){
        beam(b,p(-a-.044,z*1.05,y),p(a+.044,z*1.05,y),.084,.098,dark);
        beam(b,p(z*1.05,-a,y),p(z*1.05,a,y),.084,.098,dark);
      }
    }
    beam(b,p(-r*.87,0,base-.03),p(r*.87,0,base-.03),r*1.7,.08,weathered);
  }
  const wall=[col,tone(col,.92),col,col,tone(col,.8),tone(col,.97)];
  const profile=[[r,base],[r,base+.047,lip]];
  if(!tank)for(const t of [.31,.68]){
    const y=base+(h-base)*t;
    profile.push([r,y-.03,wall],[r+.016,y-.01,col],[r+.016,y+.011,col],[r,y+.029,lip]);
  }
  profile.push([r,h-.027,wall],[r+.011,h-.019,col],[r+.011,h,lip],
    [r-.017,h,col],[r-.017,h-.043,dark],[0,h-.043,tank?dark:paint('#775644')]);
  lathe(ctx,tank?18:12,profile);
  if(tank)for(const sign of [-1,1]){
    const x=sign*r*.8;
    for(const z of [-.09,.09])beam(b,p(x,z,h-.034),p(x,z,h+.105),.021,.021,lip);
    beam(b,p(x,-.09,h+.103),p(x,.09,h+.103),.023,.024,lip);
  }
}

const rubber=paint('#3c3b37');
const tyrePaint=['#ebdfc7','#a14f42','#e3dcca','#578674','#eee2c3','#647c9b'].map(paint);
function tyre(ctx){
  const {b,p,w,h,style}=ctx;
  const r=w*.5,color=style?tyrePaint:rubber;
  lathe(ctx,18,[[r*.91,-.054],[r,.029,rubber],[r,h*.74,color],[r*.89,h,color],
    [r*.68,h*1.03,color],[r*.61,h*.82,rubber],[r*.61,-.018,rubber]]);
  if(!style)return;
  lathe(ctx,18,[[r*.62,.79*h],[0,.79*h,paint('#655139')]]);
  for(let i=0;i<13;i++){
    const a=i*2.39,x=r*.27*Math.cos(a),z=r*.27*Math.sin(a);
    const y=h*(1.47+.41*Math.cos(i*1.2));
    b.face(p(x-.055,z,h*.78),p(x+.055,z,h*.78),p(1.52*x,1.42*z,y),paint('#667c37'));
    b.face(p(x,z-.048,h*.78),p(x,z+.048,h*.78),p(1.43*x,1.53*z,y+.043),paint('#879447'));
  }
}

function pool(ctx){
  const {w,h}=ctx;
  const r=w/2,blue=paint('#2b75b2');
  lathe(ctx,24,[[r*.91,-.15],[r,h*.34,paint('#68a6c8')],[r*.947,h*.77,paint('#78bbdc')],
    [r,h*.87,blue],[r*.979,h,paint('#549cdb')],[r*.91,h,paint('#67aadd')],
    [r*.89,h*.91,blue],[r*.9,h*.77,paint('#397699')],[0,h*.77,paint('#6299a8')]]);
}

function boards({b,p,ground,l,w,h,style,rand}){
  const fresh=style==='fresh',color=fresh?paint('#d5b889'):weathered;
  const rows=Math.max(2,Math.round(h/.054));
  for(const x of [-l*.32,l*.32]){
    beam(b,ground(x,-w*.42,.023),ground(x,w*.42,.023),.106,.093,bark);
  }
  for(let j=0;j<rows;j++){
    const n=3+j%2,step=w/n;
    for(let i=0;i<n;i++){
      const t=(i+.5)*step-w/2,y=.045+(h-.045)*(j+.5)/rows;
      const c=tone(color,.71+.43*rand());
      beam(b,p(l*(-.5+.09*rand()),t,y),p(l*(.5-.09*rand()),t+.024*rand(),y),
        step*.945,(h-.045)*.94/rows,c);
    }
  }
}

// The workshop has offcuts of several lengths, pale laths above darker
// old boards and a patch of smaller pieces to the left of the entrance.
function scrap({b,p,ground,l,w,h,rand}){
  const chips=h<.2;
  const count=chips?42:Math.ceil(l*w*5.3);
  // The offcuts lean on a compact heap with a lower rim and a rough crown.
  const radius=chips?.34:.31;
  const rim=(i,t)=>{
    const a=tau*i/9;
    const x=l*(radius-t*.168)*Math.cos(a),z=w*(.31-t*.16)*Math.sin(a);
    return t?p(x,z,h*(.45+.13*Math.sin(a*3))):ground(x,z,-.09);
  };
  for(let i=0;i<9;i++){
    b.quad(rim(i,0),rim(i+1,0),rim(i+1,1),rim(i,1),i%2?bark:deep);
    b.face(rim(i,1),rim(i+1,1),p(0,0,.73*h),bark);
  }
  for(let i=0;i<count;i++){
    const angle=rand()*tau,dx=Math.cos(angle),dz=Math.sin(angle);
    const t=i/count;
    const low=ground(l*dx*(.31+rand()*.14),w*dz*(.33+rand()*.11),.012+rand()*.032);
    const z=w*(rand()-.5)*.36,x=l*(rand()-.5)*.24;
    const high=p(x-l*.11*dx,z-w*.063*dz,h*(.39+.38*t));
    const color=rand()<.23?ends[6]:planks[i%6];
    beam(b,low,high,chips?.05:.077+.072*rand(),chips?.028:.056,color);
    if(i%2===0){
      const half=l*(.16+.14*rand()),a=w*(rand()-.5)*.41;
      const y=h*(.13+.68*t);
      beam(b,p(x-half,z-a,y*.86),p(x+half,z+a,y),chips?.057:.11,chips?.03:.053,planks[(i+1)%6]);
    }
  }
}

function horse({b,p,ground,l,w,h,style}){
  const top=style==='bench',a=l*(top?.287:.41),r=w*.397;
  const col=top?timber:weathered;
  for(const x of [-a,a]){
    for(const side of [-1,1]){
      const dx=side*.034;
      beam(b,ground(x+dx,side*r,-.054),p(x+dx,-side*r*(top?.57:.89),h-.055),.064,.078,col);
    }
    beam(b,p(x,-r*.79,.27),p(x,r*.79,.27),.044,.058,timber);
    if(top)beam(b,p(x,-r,h-.106),p(x,r,h-.106),.067,.112,timber);
  }
  beam(b,p(-a,0,top?.26:h*.55),p(a,0,top?.26:h*.55),.071,.081,bark);
  if(top){
    for(let i=0;i<5;i++){
      const z=(i-2)*w*.18;
      beam(b,p(-l*.49,z,h-.023),p(l*.49,z,h-.023),w*.175,.051,planks[(i+1)%6]);
    }
    for(let i=0;i<3;i++){
      const y=h+.041+i*.063;
      beam(b,p(-l*.48+i*.072,.11,y),p(l*.47-i*.047,-.062,y),.139,.06,ends[6-i]);
    }
  }
}

function gardenTimber({b,p,ground,l,w,h,kind}){
  if(kind==='slats'){
    for(let i=-2;i<=2;i++){
      const x=i*l*.195;
      beam(b,ground(x,w*.42,-.06),p(x,-w*.46,h),l*.128,.042,weathered);
    }
    for(const t of [.15,.75]){
      const d=(.52-t*.88)*w;
      beam(b,p(-l/2,d,h*t),p(l/2,d,h*t),.044,.1,timber);
    }
  }else if(kind==='seat'){
    for(const x of [-l*.34,l*.34]){
      beam(b,ground(x,-w*.36,-.113),p(x,-w*.42,h),.073,.073,bark);
      beam(b,ground(x,w*.34,-.11),p(x,w*.34,.43),.074,.074,bark);
    }
    beam(b,p(-l/2,0,.449),p(l/2,0,.449),w*.77,.069,weathered);
    beam(b,p(-l/2,-w*.326,h-.108),p(l/2,-w*.326,h-.108),.069,.181,timber);
  }
}

// Low freestanding firewood bay behind the offcuts in view 694.
function shelter(ctx){
  const {b,p,ground,l,w,h,rand}=ctx;
  const a=l/2-.136,r=w/2-.145;
  const top=v=>h-.134+.166*v;
  for(const z of [-r,r])for(const x of [-a,a]){
    beam(b,ground(x,z,-.156),p(x,z,top(z)),.097,.106,timber);
    beam(b,p(x,z,top(z)-.422),p(x-Math.sign(x)*.538,z,top(z)-.082),.071,.086,weathered);
  }
  for(const z of [-r,r])beam(b,p(-a-.081,z,top(z)-.049),p(a+.081,z,top(z)-.049),.12,.132,bark);
  for(let i=0;i<25;i++){
    const x=a*(2*i/25-1),d=x+a*.079;
    b.quad(ground(x,-r,-.125),ground(d,-r,-.125),p(d,-r,top(-r)),p(x,-r,top(-r)),i%4?bark:deep);
  }
  for(let i=0;i<9;i++){
    const z=r*(2*i/9-1),d=z+r*.215;
    b.quad(ground(-a,z,-.089),ground(-a,d,-.089),p(-a,d,top(d)),p(-a,z,top(z)),i%3?deep:bark);
  }
  for(let i=0;i<31;i++){
    const x=l*(i/31-.5),d=x+l/31;
    const g=(u,v,dy)=>p(u,v,top(v)+dy);
    const q=w/2-.06*rand();
    const color=i>22?zinc[0]:paint('#65544d');
    b.quad(g(x,-q,0),g(x,q,0),g((x+d)/2,q,.031),g((x+d)/2,-q,.031),color);
    b.quad(g((x+d)/2,-q,.031),g((x+d)/2,q,.031),g(d,q,0),g(d,-q,0),color);
  }
  woodpile({...ctx,kind:'split',l:2.19,w:.78,h:1.43,
    p:(x,z,y)=>p(x+.72,z-.25,y),ground:(x,z,y)=>ground(x+.72,z-.25,y)});
  for(let j=0;j<4;j++){
    const x=-a+.24+j*.207;
    beam(b,ground(x,r*.86,-.051),p(x+.19,r*.067,1.67+.44*rand()),.179,.041,planks[j]);
  }
}

function coldFrame({b,p,ground,l,w,h}){
  const a=l/2,r=w/2;
  const film=paint('#a7b4ac');
  for(const side of [-1,1]){
    const x=a*side,d=r*side;
    b.quad(ground(-a,d,-.11),ground(a,d,-.11),p(a,d,.19),p(-a,d,.19),timber);
    b.quad(ground(x,-r,-.11),ground(x,r,-.11),p(x,r,.19),p(x,-r,.19),weathered);
    b.face(p(x,-r,.19),p(x,r,.19),p(x,0,h),film);
    b.quad(p(-a,d,.19),p(a,d,.19),p(a,0,h),p(-a,0,h),film);
    for(const x0 of [-a,0,a])beam(b,p(x0,d,.19),p(x0,0,h+.011),.046,.041,edge);
    beam(b,p(-a,d,.2),p(a,d,.2),.052,.055,edge);
  }
  beam(b,p(-a,0,h),p(a,0,h),.049,.055,edge);
}

// Ribbed polycarbonate. The arch is seen broadside on Решетникова and
// end-on, with a framed door and vent, in the garden on Линейная.
export function tunnel({b,p,ground,l,w,h,detail=f=>f(b)}){
  const a=l*.49,r=w*.49,y=h-r;
  const frame=paint('#d0d1c8'),rail=paint('#67736f');
  const arc=(x,i)=>{
    const t=i*Math.PI/12;
    return p(x,r*Math.cos(t),y+r*Math.sin(t));
  };
  const sidewall=paint('#879285');
  for(const dir of [-1,1]){
    const z=dir*r,x=dir*a;
    b.quad(ground(-a,z,-.24),ground(a,z,-.24),p(a,z,y),p(-a,z,y),sidewall);
    b.quad(ground(x,-r,-.24),ground(x,r,-.24),p(x,r,y),p(x,-r,y),sidewall);
    for(let i=0;i<12;i++){
      const u=arc(x,i),v=arc(x,i+1);
      b.face(p(x,0,y),u,v,paint('#b4c2ba'));
      if(dir<0)continue;
      const col=paint(i===0||i===11?'#95a29a':i===1||i===10?'#b4c4be':'#c3cfc9');
      b.quad(arc(-a,i),u,v,arc(-a,i+1),col);
    }
    detail(b=>{
      beam(b,p(-a,z,.09),p(a,z,.09),.061,.079,rail);
      beam(b,p(-a,z,y),p(a,z,y),.038,.039,frame);
      const end=dir*(a+.026);
      for(const d of [-.49,.49])beam(b,ground(end,d,-.071),p(end,d,h-.114),.049,.051,rail);
      for(const y0 of [1.7,h-.223])beam(b,p(end,-.49,y0),p(end,.49,y0),.051,.043,rail);
      beam(b,p(end,-(r-.03),.99),p(end,(r-.03),.99),.036,.03,rail);
      beam(b,p(end,-.39,1.08),p(end,-.39,1.24),.09,.039,dark);
    });
  }
  detail(b=>{
    const n=Math.round(l);
    for(let j=0;j<=n;j++){
      const x=a*(2*j/n-1);
      for(const z of [-r,r])beam(b,ground(x,z,-.085),p(x,z,y),.047,.047,frame);
      for(let i=0;i<12;i++)beam(b,arc(x,i),arc(x,i+1),.043,.043,frame);
    }
  });
}

function clothesline({b,p,ground,l,h}){
  const a=l/2-.046;
  const height=x=>h-.034-.18*(1-(x/a)**2);
  const line=x=>p(x,0,height(x));
  for(const x of [-a,a])beam(b,ground(x,0,-.17),p(x,0,h+.053),.069,.077,timber);
  for(let i=0;i<16;i++)beam(b,line(a*(i/8-1)),line(a*((i+1)/8-1)),.016,.016,edge);
  // Two scarlet garments with a lighter piece on the right, as seen
  // through the pickets. Narrow folded strips follow the drooping line.
  const cloth=(left,right,length,color,legs)=>{
    for(const x of [left+.043,right-.043]){
      beam(b,p(x,.017,height(x)+.047),p(x-.014,.042,height(x)-.057),.023,.023,ends[6]);
    }
    for(let i=0;i<9;i++){
      const corner=(j,t)=>{
        const x=left+(right-left)*j/9;
        const bottom=legs&&j>=4&&j<=5?.59:1;
        const y=height(x)-length*bottom*t-.028*Math.sin(j*1.65)*t;
        return p(x+t*.037,.026*Math.sin(j*2.1)+.083*t*t,y);
      };
      const tone0=tone(color,.89+.11*Math.sin(i*2.1));
      b.quad(corner(i,0),corner(i+1,0),corner(i+1,1),corner(i,1),tone0);
    }
  };
  cloth(-1.09,-.41,.72,paint('#be222a'),true);
  cloth(-.36,.46,.68,paint('#ac1927'),false);
  cloth(.55,1.06,.46,paint('#edeee9'),false);
}

const greens=['#536c30','#617b39','#768742','#788e4b','#8b9140','#556c40'].map(paint);
const flowers=['#d4a7c4','#edb03e','#cd5b52','#d99bca'].map(paint);
// Patches only where visible in front of the glass, by the washing line
// and along flowered sections of the picket fences.
function plants({b,ground,l,w,h,style,rand}){
  const grass=style==='grass',field=style==='crop'||style==='white';
  const count=Math.ceil(l*w*(grass?7:field?5:9));
  for(let i=0;i<count;i++){
    const x=(rand()-.5)*(l-.48),z=(rand()-.5)*(w-.46);
    const y=h*(.44+.62*rand());
    const [X,Y,Z]=ground(x,z);
    const phi=rand()*tau;
    for(let j=0;j<5;j++){
      const a=phi+j*tau/5,c=Math.cos(a),s=Math.sin(a);
      const reach=.095+.11*rand(),width=grass?.049:.094;
      const tip=[X+reach*c,Y+y*(.64+.36*rand()),Z+reach*s];
      const left=[X-width*s,Y-.024,Z+width*c],right=[X+width*s,Y-.024,Z-width*c];
      const color=greens[Math.floor(6*rand())];
      if(grass)b.face(left,right,tip,color);
      else b.quad(left,right,[X+reach*c+width*s,Y+.61*y,Z+reach*s-width*c],tip,color);
    }
    if(style==='flowers'||style==='white'&&rand()<.28){
      const col=style==='white'?paint('#e1e3c8'):flowers[i%4];
      const size=style==='white'?.041:.066;
      b.face([X-.028,Y,Z],[X+.028,Y,Z],[X,Y+y,Z],greens[1]);
      b.face([X-size,Y+y-size*.51,Z],[X+size,Y+y,Z],[X,Y+y+size,Z+size*.41],col);
      b.face([X,Y+y,Z-size],[X,Y+y-size*.51,Z+size],[X-size*.36,Y+y+.96*size,Z],col);
    }
  }
}

const draw={
  split:woodpile,round:woodpile,slab:twinStack,shelter,drum,tyre,horse,scrap,boards,pool,tunnel,plants,
  seat:gardenTimber,slats:gardenTimber,frame:coldFrame,wash:clothesline,
  stump:ctx=>lathe(ctx,10,[[ctx.w/2,-.074],[ctx.w*.43,ctx.h,bark],[0,ctx.h,ends[6]]])
};

export function oldYardLife(c,s,key){
  const objects=yards[key];
  if(!objects)return;
  const wall=s.frames[s.front];
  for(const [kind,x,z,degrees,l,w,h,style] of objects){
    const a=degrees*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
    const xy=(u,v)=>{
      const [X,,Z]=wall.point(wall.length/2-x-u*cos+v*sin,0,z+u*sin+v*cos);
      return [X,Z];
    };
    const ground=(u,v,y=0)=>{
      const [X,Z]=xy(u,v);
      return [X,c.at(X,Z)+y,Z];
    };
    // Only substantial solids need walking barriers. The camera can step
    // over offcuts, flowers and boards. Keep all approaches clear.
    const solid=kind==='tunnel'||kind==='shelter'||kind==='slab'||draw[kind]===woodpile&&h>.75;
    if(solid){
      const u=l/2-.085,v=w/2-.07;
      c.collision.insert([[xy(-u,-v),xy(u,-v),xy(u,v),xy(-u,v)]]);
    }
    c.detail(b=>{
      let seed=(s.id*313+Math.round(x*997+z*47))>>>0;
      const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      // Keep circular rims level. Long stacks follow the grade along the street.
      const long=solid||kind==='boards';
      const lo=ground(long?-l/2:0,0)[1],hi=long?ground(l/2,0)[1]:lo;
      const p=(u,v,y)=>{
        const [X,Z]=xy(u,v);
        return [X,lo+(hi-lo)*(.5+u/l)+y,Z];
      };
      draw[kind]({b,p,ground,l,w,h,style,kind,rand});
    });
  }
}
