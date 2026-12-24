// Vegetables, gravel tracks, electricity and simple yard fences. The terrain
// sampler is shared with the porch and the walking collision geometry.
import plan from './west_ant_plan.json';
import {wallFrame,block,plane} from './architecture.js';
import {beam} from './plant.js';
import {col} from './ne_pol_houses.js';
import {trace,ribbon,mix} from './ne_pol_ground.js';
import {riverbank} from './west_ant_shore.js';

const iron=col('#4d534f'),stone=col('#949184'),cap=col('#ccc7b7');
const boards=['#8c7056','#948476','#788477','#977c60','#776959','#777f6a','#755b50'].map(col);
const soil={e:col('#948061'),t:col('#947b5b'),f:col('#899251'),g:col('#71543e')};
const vegetables=['#638147','#758445','#526c31','#788d42','#718c46','#959748'].map(col);

const uOf=(x,z)=>.9*(x+6300)+Math.sqrt(.19)*(z+920);
const gravel=col('#a29588'),grit=col('#998d80'),loam=col('#8f8173');
const edgeDust=col('#988b71'),dry=col('#9e9182'),pressed=col('#928274');

function surface(i,kind,row){
  const u=uOf(row.x,row.z);
  if(i===0){
    // Stone on the narrow older terrace. Past the turn down to the
    // meadow the packed earth gives way to two separate wheel tracks.
    if(u<658)return 'gravel';
    if(u<1380)return 'brown';
    if(u<1672)return 'bare';
    if(u<2075)return 'dirt';
    return u>2312&&u<2486?'bare':'grass';
  }
  if(i===1){
    if(u<1758)return 'gravel';
    if(u<2190)return 'dirt';
    return 'grass';
  }
  if(i===2)return row.s<93?'grass':'brown';
  return kind==='r'?'brown':kind==='d'?'grass':'path';
}

function tread(c,rows,w,kind,lift){
  if(rows.length<2)return;
  const strip=(offsets,dy,hue)=>ribbon(c.loose,c.at,rows,offsets,dy+lift,hue);
  if(kind==='path'){
    strip([-w,w],.039,col('#a59772'));
    return;
  }
  const soft=kind==='grass'||kind==='bare';
  if(!soft){
    const road=kind==='dirt'?loam:kind==='brown'?grit:gravel;
    strip([-w-.106,-w+.227],.043,edgeDust);
    strip([w-.227,w+.106],.043,edgeDust);
    strip([-w,-w*.5,0,w*.5,w],.066,road);
  }else if(kind==='bare'){
    strip([-w,0,w],.042,col('#92805d'));
  }
  const d=Math.min(.817,w*.599),q=kind==='grass'?.334:kind==='bare'?.348:.289;
  const cover=kind==='gravel'?dry:kind==='brown'?pressed:kind==='grass'?col('#94816d'):col('#877869');
  for(const offset of [-d,d])strip([offset-q,offset+q],soft?.064:.084,cover);
}

// Scuffed patches in the loose pink-brown fill seen in the street views.
// Locate each patch on a straight part of the measured curve. Their faint
// rims follow the finished terrain even on the short climb from the river.
function hollows(c,rows,list,station=r=>uOf(r.x,r.z)){
  for(const [u,offset,length,width] of list){
    const row=rows.find(r=>station(r)>=u);
    if(!row)continue;
    const position=(du,dv,dy)=>{
      const x=row.x-row.nz*du+row.nx*(dv+offset);
      const z=row.z+row.nx*du+row.nz*(dv+offset);
      return [x,c.at(x,z)+dy,z];
    };
    const centre=position(0,0,.151);
    const pt=(j,r,dy)=>{
      const t=j*Math.PI/5,scale=r*(1+.151*Math.sin(t*4+u));
      return position(Math.cos(t)*length*scale,Math.sin(t)*width*scale,dy);
    };
    const wet=col(width>.48?'#af9f8f':'#968170');
    for(let j=0;j<10;j++){
      const p=pt(j,1,.151),q=pt(j+1,1,.151);
      c.fine.quad(p,q,pt(j+1,1.37,.149),pt(j,1.37,.149),col('#796854'));
      c.fine.face(centre,p,q,wet);
    }
  }
}

function lanes(cell){
  for(const [i,[,width,kind,axis]] of plan.roads.entries()){
    const c=cell(...axis[0]),rows=trace(axis,i<3?1.76:2.05);
    const half=width*.5;
    for(const r of rows){
      const type=surface(i,kind,r);
      const m=type==='grass'||type==='bare'?Math.min(1,1.451/half):1;
      const k=m*(1+.046*Math.cos(.056*r.s)+.043*Math.sin(.34*r.s));
      r.nx*=k;r.nz*=k;
    }
    const level=i===0?.055:i===1?.039:.011+.0012*(i%10);
    let prev=0,fill=surface(i,kind,rows[0]);
    for(let j=1;j<rows.length;j++){
      const next=surface(i,kind,rows[j]);
      if(next===fill)continue;
      tread(c,rows.slice(prev,j+1),half,fill,level);
      prev=j;fill=next;
    }
    tread(c,rows.slice(prev),half,fill,level);
    if(i===0)hollows(c,rows,[
      [18,-.62,1.61,.51],[22,.74,.68,.247],[225,.69,1.18,.53],[237,-.71,.625,.245],
      [388,-.822,.856,.337],[440,.862,1.17,.335],[711,.74,1.031,.327],
      [724,.617,1.28,.595],[864,-.67,1.22,.573],[872,.476,1.032,.592],
      [1032,.163,1.287,.83],[1049,-.698,1.449,.491],[1064,.716,.93,.451],
      [1199,-.587,1.126,.316],[1224,.7,1.67,.418],[1339,.662,.74,.29],
      [1531,-.698,1.227,.267],[1838,-.531,1.691,.559],[1851,.611,.846,.464],
      [1999,-.812,.86,.473],[2004,-.383,1.12,.335]
    ]);
    if(i===5)hollows(c,rows,[[9,.564,2.619,.524],[12,-.65,1.658,.391],[63,.334,1.6,.46]],r=>r.s);
    if(i===44)hollows(c,rows,[[14,.523,.726,.312],[36,-.63,1.43,.396],[58,.12,2.042,.711]],r=>r.s);
    if(i===1)hollows(c,rows,[[1775,-.618,.796,.231],[1911,.74,1.19,.31],[1934,-.7,.98,.243],[2093,.55,.651,.27]]);
  }
  for(const [i,[width,axis]] of plan.paths.entries()){
    const c=cell(...axis[0]),rows=trace(axis,1.36),half=width*.5;
    const full=width>=3,walk=width<2;
    if(full||walk){
      const kind=walk?col('#a39878'):col('#a79276');
      ribbon(c.loose,c.at,rows,[-half,half],.054+(i%7)*.0009,kind);
    }
    if(!walk){
      for(const t of [-.763,.763])ribbon(c.loose,c.at,rows,[t-.269,t+.269],.065+(i%7)*.0011,col('#97866c'));
      // Flared, compacted first metres at the edge of the driving lane.
      if(!full&&rows.length>2){
        const neck=rows.slice(0,Math.min(4,rows.length)).map((p,k)=>{
          const r=1.38-k*.118;
          return {...p,nx:p.nx*r,nz:p.nz*r};
        });
        ribbon(c.loose,c.at,neck,[-half,0,half],.052,edgeDust);
      }
    }
  }
}

function beds(cell){
  for(const [i,[kind,p]] of plan.plots.entries()){
    const c=cell(...p[0]),f=wallFrame(p[0],p[1],0),width=f.length;
    const depth=Math.hypot(p[1][0]-p[2][0],p[1][1]-p[2][1]);
    const point=(s,t,h)=>{
      const [x,,z]=f.point(s,0,-t);
      return [x,c.at(x,z)+h,z];
    };
    const strips=(b,x1,x2,step,h,fill)=>{
      const n=Math.max(1,Math.ceil(depth/step));
      let a=point(x1,0,h),d=point(x2,0,h);
      for(let j=1;j<=n;j++){
        const t=depth*j/n,l=point(x1,t,h),r=point(x2,t,h);
        b.quad(a,d,r,l,fill);
        a=l;d=r;
      }
    };
    const blocks=Math.ceil(width/4);
    for(let u=0;u<blocks;u++)strips(c.loose,u*width/blocks,(u+1)*width/blocks,4,.042,soil[kind]);
    if(kind==='f')continue;
    const green=kind==='g',n=Math.max(2,Math.floor(width/(green?.86:1.42)));
    for(let j=0;j<n;j++){
      const a=width*j/n,d=width/n;
      if(green){
        strips(c.detail,a+d*.094,a+d*.91,3.25,.09,col('#644c36'));
        if((j+i)%7!==0)strips(c.fine,a+d*.19,a+d*.77,3.15,.16,vegetables[(j+2*i)%vegetables.length]);
      }else{
        strips(c.detail,a+d*.19,a+d*.62,4,.086,kind==='e'?col('#917458'):col('#a18a63'));
      }
    }
  }
}

// Clumps in the narrow verge between the frontage fence and the wheel
// track. The fence runs have already been clipped around gates and steps.
function verge(c,f,t,seed,offset=0){
  const s=Math.sin(seed*2.097),Q=f.point(t,0,offset+(s>0?.235:-.25));
  const [x,,z]=Q,y=c.at(x,z)-.047;
  for(let i=0;i<11;i++){
    const r=i*2.39+seed,dx=Math.sin(r),dz=Math.cos(r);
    const u=x+.125*dx+.25*s*f.nz,v=z+.17*dz-.25*s*f.nx;
    const h=y+.153+.25*Math.cos(.63*r)**2;
    const top=[u+.091*dx,h,v+.1*dz];
    c.fine.face([u-.044*dz,y,v+.044*dx],[u+.044*dz,y,v-.044*dx],top,
      vegetables[(seed+i)%vegetables.length]);
    if(i%4===1&&seed%3){
      const petals=col(seed%3===1?'#dac274':'#e9e2ca');
      c.fine.face([top[0]-.036,h+.031,top[2]],[top[0]+.044,h+.029,top[2]],
        [top[0],h-.014,top[2]+.035],petals);
    }
  }
}

// Tall grass in the unenclosed front gardens and alongside old plank fences.
// The intervals are measured along the facade, leaving porches and gateways open.
function wildflowers(cell){
  for(const [id,l,r,depth,rows] of [
    [98,.36,8.08,.94,3],[384,2.84,5.31,.976,2],[109,.98,7.76,.94,1],
    [110,.82,7.87,.969,1],[142,.68,7.63,.843,1],[149,.61,6.55,1.01,2],
    [151,.68,9.2,.819,1],[222,.38,7.21,1.35,2],[226,.38,5.82,2.487,2],
    [227,.28,4.11,1.61,2],[229,3.48,6.92,2.85,3],[406,.39,5.26,.881,2]
  ]){
    const [,p]=plan.structures[id],f=wallFrame(p[0],p[1],0),c=cell(...p[0]);
    for(let n=0;n<rows;n++)for(let t=l,j=0;t<r;t+=.691,j++){
      const seed=id*263+n*57+j;
      verge(c,f,t+Math.sin(seed)*.17,seed,depth+n*.612+Math.cos(seed*1.1)*.188);
    }
  }
}

const rails={
  white:'#d9d6be',mint:'#79adab',wine:'#733734',teal:'#52887e',blue:'#225f92',grey:'#887f73',
  red:'#933f34',redlow:'#994f40',scallop:'#904a40',weathered:'#91867d',sky:'#5293ad',walnut:'#785342',black:'#363e39',
  mesh:'#595f58',brick:'#9f5848',arch:'#8c5131',wood:'#82705b',low:'#948579'
};

function guard(c,a,b,narrow){
  const f=wallFrame(a,b,0);
  c.collision.insert([[[a[0]+f.nx*narrow,a[1]+f.nz*narrow],[b[0]+f.nx*narrow,b[1]+f.nz*narrow],
    [b[0]-f.nx*narrow,b[1]-f.nz*narrow],[a[0]-f.nx*narrow,a[1]-f.nz*narrow]]]);
}

function bars(c,f,l,r,a,b,top,shade){
  const P=f.point;
  for(const sign of [1,-1]){
    const h0=sign===1?a+.206:a+top-.158,h1=sign===1?b+top-.158:b+.206;
    c.fine.quad(P(l,h0,.016),P(r,h1,.016),P(r,h1+.025,.016),P(l,h0+.025,.016),shade);
  }
}

function fence(cell,kind,[a,b],id){
  const c=cell(...a),f=wallFrame(a,b,0),P=f.point;
  const masonry=kind==='brick',yard=kind==='yard',L=f.length;
  const slats=['low','mint','white','redlow','walnut','scallop','weathered'].includes(kind);
  const link=kind==='mesh'||kind==='sky';
  const solid=!yard&&!slats&&!link;
  const height=yard?1.026:kind==='scallop'?1.42:masonry?1.789:link?.992:solid?1.486+.073*(id%4):1.071+.033*(id%5);
  const shade=kind==='low'?col(id%3?'#8a8172':'#726f61'):rails[kind]?col(rails[kind]):boards[id%boards.length];
  const pitch=yard?4.56:2.61,n=Math.ceil(L/pitch);
  const ground=t=>{const [x,,z]=P(t,0);return c.at(x,z);};
  const narrow=yard?.042:masonry?.128:.061;
  guard(c,a,b,narrow);
  let h0=ground(0);
  for(let i=0;i<=n;i++){
    const t=L*i/n,p=L*(i-1)/n,y=ground(t);
    const post=yard?c.fine:c.detail;
    post.quad(P(t-narrow,y-.21),P(t+narrow,y-.21),P(t+narrow,y+height+.064),P(t-narrow,y+height+.064),shade);
    post.quad(P(t,y-.21,-narrow),P(t,y-.21,narrow),P(t,y+height+.064,narrow),P(t,y+height+.064,-narrow),shade);
    if(masonry){
      block(c.detail,f,t-.201,t+.201,y-.165,y+height+.184,-.199,.2,shade);
      block(c.detail,f,t-.244,t+.244,y+height+.176,y+height+.263,-.247,.246,col('#723b35'));
    }else if(!yard&&(i===0||i===n)&&L>4){
      block(c.detail,f,t-.065,t+.065,y-.13,y+height+.081,-.066,.066,shade);
      plane(c.fine,f,t-.072,t+.072,y+height+.027,y+height+.078,.072,iron);
    }
    if(!i)continue;
    if(!yard&&(id+i)%4===1)verge(c,f,t-.39,id+5*i);
    if(solid){
      const wall=masonry?c.brick:c.fence;
      wall.quad(P(p,h0-.075),P(t,y-.075),P(t,y+height-.036),P(p,h0+height-.036),shade,
        masonry?[[0,0],[(t-p)*.4,0],[(t-p)*.4,height*.45],[0,height*.45]]:
        [[0,0],[0,(t-p)*.4],[height*.45,(t-p)*.4],[height*.45,0]]);
      c.detail.quad(P(p,h0+height-.036,-.06),P(t,y+height-.036,-.06),
        P(t,y+height-.036,.06),P(p,h0+height-.036,.06),iron);
    }else{
      const rail=yard?c.fine:c.detail;
      for(const step of [yard?.51:.242,height-.128]){
        const bar=yard?.039:link?.042:.074;
        rail.quad(P(p,h0+step),P(t,y+step),P(t,y+step+bar),P(p,h0+step+bar),yard?iron:shade);
      }
      if(link){
        bars(c,f,p,t,h0,y,height,shade);
        for(let j=1;j<7;j++){
          const q=j/7,x=mix(p,t,q),v=mix(h0,y,q);
          plane(c.fine,f,x-.013,x+.013,v+.226,v+height-.11,.019,shade);
        }
      }else if(slats){
        const m=Math.ceil((t-p)/.217);
        for(let j=0;j<m;j++){
          const q=(j+.5)/m,x=mix(p,t,q),v=mix(h0,y,q);
          const top=v+height+(kind==='scallop'?.283*Math.sin(q*Math.PI):.024*Math.sin(j*1.7+i*.81));
          const half=kind==='white'?.063:.072;
          const foot=v+.062,board=kind==='weathered'?(j%4<2?col('#a44f46'):col('#d3c8bd')):shade;
          c.fine.quad(P(x-half,foot,.036),P(x+half,foot,.036),P(x+half,top,.036),P(x-half,top,.036),board);
          if(kind!=='low'||(id%5===0))
            c.fine.face(P(x-half,top,.036),P(x+half,top,.036),P(x,top+.086,.036),board);
        }
      }
    }
    h0=y;
  }
  if(!yard&&id%4===2&&L>3.5){
    const h=ground(.3),q=id%8===2?.11:-.11;
    block(c.fine,f,.108,.522,h+.73,h+1.062,q-.069,q+.066,col(id%3?'#486c7d':'#407058'));
    for(const sign of [-1,1])plane(c.fine,f,.149,.48,h+.957,h+.98,q+sign*.072,iron);
  }
}

// Keep both leaves folded back into the yard, leaving room for the path.
function gateway(cell,style,ends){
  const c=cell(...ends[0]),shade=col(rails[style]),open=['mesh','black','low'].includes(style);
  const height=open?1.223:style==='arch'?1.918:1.649;
  for(const i of [0,2]){
    const a=ends[i],b=ends[i+1],f=wallFrame(a,b,c.at(...a)),P=f.point,w=f.length;
    const rise=Math.max(0,c.at(...b)-c.at(...a))+.095;
    guard(c,a,b,.09);
    const post=open?iron:shade;
    block(c.detail,f,-.091,.091,-.184,rise+height+.098,-.096,.094,post);
    block(c.detail,f,-.109,.109,rise+height+.098,rise+height+.169,-.113,.11,iron);
    for(const y of [rise+.15,rise+height-.115])
      block(c.detail,f,.066,w,y,y+.063,-.043,.043,post);
    block(c.detail,f,w-.069,w,rise+.056,rise+height+.042,-.036,.047,post);
    if(open){
      bars(c,f,.102,w,rise,rise,height,post);
      for(let j=1;j<9;j++){
        const t=.129+j*(w-.181)/9;
        plane(c.fine,f,t-.019,t+.019,rise+.169,rise+height-.038,.012,shade);
      }
    }else{
      const h=x=>rise+height+(style==='arch'?.222*Math.sin(x*1.38):0);
      const x=.079,s=(w-x)*.49;
      c.fence.quad(P(x,rise),P(w,rise),P(w,h(w)),P(x,h(x)),shade,[[0,0],[0,s],[height*.54,s],[height*.54,0]]);
      if(style==='wood'||style==='arch'||style==='grey')
        beam(c.fine,P(x,rise+.21,.063),P(w-.052,rise+height-.151,.063),.104,.058,shade);
    }
    for(const y of [rise+.19,rise+height-.081]){
      block(c.fine,f,.004,.327,y-.048,y+.029,.049,.073,iron);
      block(c.fine,f,.031,.119,y-.102,y+.098,.061,.132,iron);
    }
  }
}

// Split rounds by the rowan on Полевая. The same surveyed footprint
// keeps the log ends, a walking player and the vegetation off the road.
function firewood(cell){
  const p=plan.timber,c=cell(...p[0]),f=wallFrame(p[0],p[1],c.at(...p[0]));
  const P=f.point,cut=col('#af8662'),edge=col('#694630'),bark=col('#625446');
  for(let row=0;row<4;row++)for(let j=0;j<7-row;j++){
    const x=.144+(j+row*.51)*.236,y=.11+row*.201;
    const r=.108+.011*Math.cos(2.741*j+row),z=-.091+.079*Math.sin(j*2.43+row);
    const ring=(i,d,R=r)=>P(x+R*Math.cos(i*Math.PI/3),y+R*Math.sin(i*Math.PI/3),d);
    for(let i=0;i<6;i++){
      if(i<4)c.fine.face(ring(0,z),ring(i+1,z),ring(i+2,z),cut);
      c.fine.quad(ring(i,z),ring(i+1,z),ring(i+1,-1.064),ring(i,-1.064),i===1||i===3?edge:bark);
    }
  }
  c.collision.insert([p]);
}

function distribution(cell){
  for(const line of plan.poles){
    let prev;
    for(let i=0;i<line.length;i++){
      const [x,z]=line[i],c=cell(x,z),y=c.at(x,z);
      const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
      const f=wallFrame(a,b,0),height=7.42+.12*(i%3);
      const tilt=Math.abs(uOf(x,z)-1994.18)<.2&&z<-90;
      const p=(u,h,d=0)=>{
        const lean=tilt?h/height:0;
        return [x+u*f.nx-d*f.nz+.32*lean,y+h,z+u*f.nz+d*f.nx+1.16*lean];
      };
      beam(c.b,p(0,-.31),p(0,height),.165,.175,tilt?col('#57453b'):stone);
      beam(c.detail,p(-.61,height-.19),p(.61,height-.19),.071,.078,iron);
      for(const u of [-.47,.47])beam(c.fine,p(u,height-.19),p(u,height+.035),.093,.088,cap);
      if(tilt){
        c.detail.face(p(.102,1.99,-.141),p(.102,1.99,.141),p(.102,2.248),col('#d1a04e'));
      }else if(i%3===1){
        beam(c.detail,p(0,height-1.42),p(1.06,height-.81),.055,.052,iron);
        beam(c.detail,p(1.06,height-.81),p(1.47,height-.85),.235,.147,stone);
        beam(c.fine,p(1.11,height-.92),p(1.45,height-.94),.195,.069,cap);
      }
      c.collision.insert([[[x-.09,z-.09],[x+.09,z-.09],[x+.09,z+.09],[x-.09,z+.09]]]);
      const tips=[p(-.47,height+.009),p(.47,height+.009)];
      if(prev){
        for(const side of [0,1]){
          const m=prev[side],n=tips[side];
          const at=(t,h)=>[mix(m[0],n[0],t),mix(m[1],n[1],t)-Math.sin(t*Math.PI)*.68+h,mix(m[2],n[2],t)];
          for(let j=0;j<6;j++){
            const l=j/6,r=(j+1)/6;
            c.detail.quad(at(l,0),at(r,0),at(r,.029),at(l,.029),iron);
          }
        }
      }
      prev=tips;
    }
  }
}

// Blue hood, red payphone and the small suspended marker at the corner
// of Набережная, as seen in the July 2013 panorama. The hood opens to the road.
function payphone(cell){
  const x=-5271.35,z=-402.41,u=.9,v=Math.sqrt(.19),c=cell(x,z);
  const f=wallFrame([x+u*.5,z+v*.5],[x-u*.5,z-v*.5],c.at(x,z)),P=f.point;
  const blue=col('#316da4'),inner=col('#1e4878'),red=col('#b72e2a'),dark=col('#262c31');
  const pole=col('#704a39'),ivory=col('#e5dbc3'),steel=col('#99aab2');
  block(c.detail,f,.441,.559,-.181,1.23,-.033,.082,steel);
  block(c.detail,f,.477,.523,.39,3.32,-.216,-.169,pole);
  block(c.detail,f,.368,.632,3.195,3.394,-.191,-.16,ivory);
  c.collision.insert([[[x-.099,z-.099],[x+.099,z-.099],[x+.099,z+.099],[x-.099,z+.099]]]);
  for(const [i,j] of [[.396,.47],[.47,.531],[.531,.603]]){
    const y=i<.47||i>.5?3.336:3.261,t=6.596-y;
    beam(c.fine,P(i,y,-.15),P(j,t,-.15),.016,.013,dark);
  }
  const at=(n,a,d)=>P(.5+a*Math.cos(n*Math.PI/10),1.448+a*1.027*Math.sin(n*Math.PI/10),d);
  for(let i=0;i<20;i++){
    const j=i+1;
    c.detail.quad(at(i,.381,-.089),at(j,.381,-.089),at(j,.386,.266),at(i,.386,.266),blue);
    c.detail.quad(at(i,.381,-.089),at(j,.381,-.089),at(j,.223,-.19),at(i,.223,-.19),blue);
    c.detail.face(at(i,.223,-.19),at(j,.223,-.19),P(.5,1.448,-.19),blue);
    c.detail.quad(at(i,.35,-.079),at(j,.35,-.079),at(j,.359,.266),at(i,.359,.266),inner);
    c.detail.quad(at(i,.386,.266),at(j,.386,.266),at(j,.359,.266),at(i,.359,.266),blue);
    c.detail.face(at(i,.35,-.079),at(j,.35,-.079),P(.5,1.448,-.079),inner);
  }
  block(c.detail,f,.357,.651,1.235,1.586,-.076,.12,red);
  block(c.fine,f,.37,.514,1.501,1.554,.12,.134,dark);
  plane(c.fine,f,.389,.493,1.513,1.544,.136,col('#85a599'));
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const t=.391+i*.038,y=1.329+j*.038;
    plane(c.fine,f,t,t+.026,y,y+.024,.126,ivory);
  }
  block(c.detail,f,.556,.592,1.319,1.521,.131,.183,dark);
  for(const y of [1.298,1.512])block(c.detail,f,.546,.611,y,y+.062,.116,.188,dark);
  for(let i=0;i<11;i++){
    const point=t=>P(.576-.168*t,1.298-.224*Math.sin(t*Math.PI)-.041*t,.164+.148*Math.sin(t*Math.PI));
    beam(c.fine,point(i/11),point((i+1)/11),.012,.011,steel);
  }
  plane(c.fine,f,.373,.629,1.602,1.685,.081,ivory);
  plane(c.fine,f,.378,.622,1.654,1.672,.088,red);
}

export function villageSite(cell,level){
  lanes(cell);
  beds(cell);
  wildflowers(cell);
  for(const [id,[kind,p]] of plan.fences.entries())fence(cell,kind,p,id);
  for(const [kind,ends] of plan.gates)gateway(cell,kind,ends);
  payphone(cell);
  firewood(cell);
  distribution(cell);
  riverbank(cell,level);
}
