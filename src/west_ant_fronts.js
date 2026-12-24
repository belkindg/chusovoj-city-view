// Streets of Антыбары, from the western end of Набережная to Полевая.
// Indices follow west_ant_survey.py, not postal numbers. Each row records
// the visible elevation. Positions are fractions from the observer's right.
// A concealed front or a replacement roof uses the outline and local style.
// See the linked 2013 street photographs in west_ant_views.json.
import {block,plane} from './architecture.js';
import {col,window,skin} from './ne_pol_houses.js';

const white='#f4efe0',ivory='#e3dcc6',pale='#c5bba6',aqua='#82bdb6',sky='#80b8d2';
const oak='#966b46',pine='#b88956',grey='#867567',dark='#5d4536',old='#755843';
const pair=[.32,.68],three=[.238,.5,.762],four=[.168,.39,.61,.832];
const center=[.5],none=[];
const slim={w:.84,h:1.38},wide={w:1.51,h:1.29},small={w:.8,h:.88};
function front(material,roof,wall,frame,end,lights,loft='',attrs={}){
  return {material,roof,wall:col(wall),frame:col(frame),end:col(end),lights,loft,...attrs};
}

export const fronts={
  0:front('log','mansard',old,white,grey,center,'shutter',{w:1.21,h:1.25,rise:3.46,cut:true}),
  1:front('boards','gable','#81a8bd',white,sky,[.34],'small'),
  3:front('boards','gable','#60a7af',white,'#8ebabb',pair,'small',{skirt:old}),
  7:front('boards','mansard','#e5b5ac',white,white,center,'wide',wide),
  8:front('boards','mansard',pine,ivory,oak,pair,'single'),
  9:front('boards','gable','#e5ded0',white,'#b6cec8',three,'small'),
  12:front('log','mansard',dark,white,dark,pair,'single',{cut:true}),
  15:front('log','gable','#cc914f','#946134',pine,[.27],'vent',{cut:true}),
  16:front('boards','gable',pine,white,pine,center,'small'),
  18:front('log','mansard',old,white,'#859562',pair,'wide',{...slim,cut:true}),
  21:front('boards','mansard','#f1c9bd',white,'#8c7047',[.55],'split',{w:1.3,h:1.23}),
  25:front('boards','gable','#8f9970',ivory,old,pair,'small'),
  29:front('log','mansard',old,white,oak,center,'turquoise',{...wide,cut:true}),
  32:front('brick','gable','#e4d1bb',white,'#a65442',center,'vent',{w:1.33,rise:3.6,carve:'diamond'}),
  35:front('brick','long','#b76349',oak,oak,[.215,.5,.785],'',{w:1.53,rise:3.43}),
  40:front('boards','gable','#985746',ivory,grey,pair,'small'),
  43:front('boards','gable',oak,white,oak,pair,'single'),
  44:front('boards','long','#dfceaa',white,ivory,four),
  50:front('boards','long','#dbbb89',white,old,[.11,.305,.5,.695,.89],'',{w:1.4,h:1.17,skirt:'#75a7c6'}),
  51:front('boards','gable',old,sky,oak,pair,'deck',{rise:3.64}),
  53:front('log','gable',old,white,grey,pair,'single'),
  55:front('boards','gable','#925945',ivory,pine,pair,'small'),
  58:front('log','long','#6e6455','#76a3aa',old,three,'',{cut:true}),
  63:front('log','gable','#bd955e',white,'#d9bb91',pair,'small',{rise:3.54}),
  65:front('boards','gable',grey,white,old,pair,'small'),
  66:front('boards','mansard','#d5cebe',white,oak,pair,'wide'),
  70:front('plaster','mansard','#bda684',white,'#b88853',center,'wide',{...wide}),
  71:front('boards','gable','#ae7650',white,ivory,three,'single'),
  75:front('boards','mansard','#eda85d',sky,oak,center,'wide',wide),
  77:front('boards','mansard','#945942',aqua,'#aa6e39',center,'wide',{...wide}),
  80:front('log','long',dark,sky,grey,four,'',{w:.97,h:1.39,carve:'blue',cut:true,rise:2.42}),
  86:front('boards','gable','#b07849','#874f3b','#d5b386',[.18,.405,.852],'broad',{chevron:true,rise:3.67,dish:true}),
  90:front('boards','hip',dark,white,old,three,'',{...slim,rise:1.7,carve:'simple'}),
  95:front('log','long','#694d3b','#aaa289',dark,[.247,.496],'',{...slim,rise:1.81,cut:true}),
  98:front('brick','gable','#ede5d5','#946143','#e9e1d4',[.268,.732],'arches',{rise:1.79,w:1.3,h:1.55}),
  101:front('boards','long','#7b5a40','#92775c',old,three,'',{chevron:true}),
  107:front('log','long','#664c36','#aeb8ad',grey,three,'',{...slim,rise:1.74,carve:'lace',cut:true}),
  109:front('plaster','shed','#b7b7ab',white,grey,[.48,.84],'',{w:1.38,h:1.19}),
  110:front('brick','gable','#ede2cd','#976340','#a4754d',three,'balcony',{w:.965,h:1.469,rise:3.74,dish:true,story:3.09,sill:.864}),
  115:front('boards','mansard',pine,white,pine,pair,'single'),
  123:front('plaster','mansard','#bdb2a1','#e8d2b2','#c79674',[.669],'wide',{rise:3.48,w:1.36,h:1.39}),
  126:front('boards','gable','#c1aa8b','#9bc8d4',dark,three,'single',{...slim,carve:'blue',dish:true}),
  131:front('log','hip','#7a5943','#c0cabd',dark,four,'',{w:.99,h:1.43,cut:true,rise:2.26,carve:'simple'}),
  138:front('log','hip','#624837','#b8b298',dark,pair,'',{w:.91,h:1.36,cut:true,rise:2.61,dish:true}),
  142:front('boards','gable','#835f4a',white,'#705842',[.218,.461,.693],'tall',
    {...slim,rise:2.97,carve:'lace',chevron:true,skirt:'#796250'}),
  146:front('boards','mansard','#cd9765',ivory,'#8c6340',pair,'twin',{rise:3.22,w:1.27}),
  149:front('boards','hip','#785742','#a8bcca',dark,three,'dormer',
    {...slim,h:1.495,sill:.791,rise:2.15,carve:'arch',skirt:'#7c4e3b',chevron:true}),
  151:front('boards','hip','#82573c','#bdc4c1',dark,four,'',
    {...slim,rise:2.45,carve:'lace',skirt:'#74503a',chevron:true,dish:true}),
  156:front('boards','gable','#ad7e53','#78aab3','#ac774a',pair,'vent',
    {...slim,carve:'crown',rise:2.84,chevron:true}),
  159:front('boards','mansard','#5188ab',sky,old,pair,'small',{rise:2.732}),
  162:front('boards','mansard','#95623f',pale,oak,pair,'small'),
  164:front('boards','gable','#895b37',white,old,[.22,.55],'',{w:1,h:.69,sill:1.36,rise:1.68}),
  166:front('log','gable','#695240',pale,grey,pair,'vent',{cut:true}),
  170:front('log','hip',dark,sky,grey,three,'',{cut:true,carve:'blue'}),
  171:front('boards','gable',pine,white,ivory,pair,'small'),
  175:front('boards','gable','#ead7ab',white,'#216391',none,'small',{rise:2.3}),
  181:front('boards','gable','#a49889',ivory,grey,pair,'shutter'),
  185:front('boards','gable','#83a1b5',white,pale,pair,'single'),
  186:front('log','gable','#766357','#b2a796','#806647',pair,'broad',{cut:true,skirt:'#988c7e'}),
  187:front('boards','gable','#8b7362',ivory,grey,three,'small'),
  189:front('boards','gable','#b68a59',white,dark,three,'',{...slim,cut:true,chevron:true,rise:2.65}),
  193:front('boards','long','#96523b',white,old,[.24,.71],'',{carve:'simple'}),
  197:front('boards','gable','#946744',ivory,pine,three,'single'),
  200:front('log','hip','#5e4834',grey,old,[.28,.72],'',{...small,cut:true}),
  208:front('boards','long','#927355','#829399',grey,[.21,.61],'',{w:1.28,h:1,rise:2.53}),
  212:front('boards','gable','#71a167',ivory,'#619d56',none,'single',{rise:2.86}),
  216:front('boards','hip','#67432e','#beb09b',dark,three,'',{...slim,carve:'arch',rise:2.27}),
  218:front('log','gable','#644a37','#9ab6b1',dark,three,'vent',
    {...slim,carve:'simple',cut:true,rise:2.55}),
  222:front('log','long','#6f5440',grey,dark,[.26,.77],'',{...small,rise:2.14}),
  229:front('boards','raised','#24694e','#276553','#1b6652',none,'fan',{story:2.291,rise:3.06}),
  230:front('boards','longMansard','#31776d',ivory,'#b87552',[.225,.797],'wide'),
  240:front('boards','longMansard','#6ab49e',white,'#60a193',none,'tall'),
  248:front('log','mansard','#997044',ivory,'#af8452',three,'twin',{cut:true}),
  252:front('boards','mansard','#9f6644',white,'#ac6a46',three,'single',{dish:true,rise:3.83}),
  256:front('log','mansard','#82573c',white,'#5eb9c9',pair,'wide',{...slim,cut:true,rise:3.31,carve:'simple'}),
  262:front('boards','mansard','#73a1ab',white,'#d2b378',[.47,.754],'deck',{w:1.23,h:.85}),
  263:front('log','gable','#563b29','#f1e5b2',old,three,'vent',
    {...slim,cut:true,carve:'lace',rise:2.86}),
  265:front('brick','gable','#e2e2d7',white,'#9fb8c4',[.56],'small',wide),
  272:front('boards','gable','#956a4a',white,dark,pair,'',{...slim,cut:true,chevron:true,dish:true}),
  280:front('boards','mansard','#b8947d',white,'#786259',pair,'wide',{rise:3.78,w:.939,h:1.23}),
  293:front('log','hip','#654632','#bca893',grey,[.135,.321,.575,.836],'',
    {...slim,cut:true,rise:2.4}),
  297:front('boards','long','#aa6039',ivory,pine,center,'',{w:1.12,h:.91,rise:3.25}),
  303:front('log','gable',old,sky,grey,pair,'single'),
  307:front('boards','gable','#c48d5a',white,pine,three,'wide',{rise:3.41}),
  309:front('log','gable','#614b39',white,dark,pair,'small',{cut:true}),
  314:front('log','gable','#71513e','#bb8365',grey,center,'',{...slim,cut:true}),
  317:front('boards','long','#943f32','#a9ca91','#b47d59',three,'',{carve:'crown'}),
  323:front('boards','gable','#895b3b','#729ba9',grey,[.274,.662],'vent'),
  330:front('boards','raised','#8a4633',white,'#764536',pair,'porch',{rise:4.07,carve:'crown',w:.885,h:1.44,chevron:true}),
  333:front('boards','hip','#73543b','#a9bda2',grey,pair,'',{w:1.04,h:1.17}),
  334:front('boards','gable','#966249',white,oak,three,'single'),
  337:front('log','hip','#715541',ivory,grey,three),
  338:front('boards','mansard','#edcbc3',white,'#eccac4',pair,'twin'),
  340:front('boards','gable','#ab7353',white,pine,pair,'small'),
  341:front('log','gable','#ad7857',ivory,old,pair,'wide',{rise:3.32,w:1.294,h:1.373}),
  343:front('boards','gable','#d1c6ad',white,pale,center,'shutter',{rise:3.5}),
  366:front('boards','gable','#e0c6a8',white,ivory,three,'wide'),
  453:front('boards','hip','#8d4035','#a4ce98',oak,pair,'',{carve:'crown'})
};


const iron=col('#454948'),black=col('#3c3531'),bone=col('#f0ead9');
const brickRed=col('#ad593e'),joint=col('#493425'),glazing=col('#465862');
const moss=col('#3a786f'),zinc=col('#b5b8b3'),gold=col('#cea357');

function strip(batch,f,x,y,X,Y,width,z,paint){
  const l=Math.hypot(X-x,Y-y),a=(Y-y)*width/(2*l),b=(x-X)*width/(2*l);
  batch.quad(f.point(x-a,y-b,z),f.point(X-a,Y-b,z),f.point(X+a,Y+b,z),f.point(x+a,y+b,z),paint);
}

// A ring of squared brick courses gives the toothed edge of the red
// diamonds over the windows. The row wraps round both side elevations.
function diamond(c,f,x,y,size,d,fill){
  const dx=size*.28,h=size*.115;
  for(let i=-2;i<=2;i++){
    const a=dx*(2-Math.abs(i)),q=y+i*h;
    for(const sign of a?[-1,1]:[0]){
      const t=x+a*sign;
      plane(c.detail,f,t-dx*.53,t+dx*.53,q-h*.55,q+h*.55,d,fill);
    }
  }
}

function motif(c,f,id,i,y,top){
  const L=f.length;
  if(id===32){
    if(!i||i===2){
      for(const q of [L*.14,L*.86])for(let n=0;n<4;n++)
        diamond(c,f,q,y+.34+n*.62,.59,.017,brickRed);
    }else{
      for(let a=y+.085;a<top-.21;a+=.54)
        plane(c.brick,f,.06,L-.06,a,a+.25,.014,brickRed);
    }
    return;
  }
  if(id===110){
    for(let n=0;n<5;n++)diamond(c,f,L*(n+.5)/5,y+.432,.68,.018,brickRed);
    for(let n=0;n<6;n++)diamond(c,f,L*(n+.5)/6,top-.43,.716,.018,brickRed);
    for(const u of three){
      const x=L*u;
      for(const dir of [-1,1])for(let n=0;n<10;n++){
        const t=x+dir*.695,a=y+.72+n*.164,b=.19-(n%2)*.084;
        plane(c.detail,f,t-b,t+b,a,a+.158,.019,brickRed);
      }
      plane(c.detail,f,x-.75,x+.75,y+2.165,y+2.26,.095,moss);
    }
    return;
  }
  const parts=i%2===0?6:10;
  for(let n=0;n<parts;n++)diamond(c,f,L*(n+.5)/parts,y+.254,.816,.017,brickRed);
  const uprights=i===0?[.094,.5,.906]:[.076,.92];
  for(const t of uprights){
    for(let n=0;n<4;n++)diamond(c,f,L*t,y+.881+n*.532,.713,.017,brickRed);
    for(let n=0;n<11;n++){
      const w=n%2?.152:.085,q=y+3.085+n*.172;
      plane(c.detail,f,L*t-w,L*t+w,q,q+.156,.023,brickRed);
    }
  }
  for(let i=0;i<2;i++){
    const y0=y+2.52+i*.193;
    plane(c.detail,f,.03,L-.03,y0,y0+.045,.022,brickRed);
    for(let j=0;j<L/.234-1;j+=2)plane(c.detail,f,.15+j*.234,.29+j*.234,y0+.062,y0+.146,.023,brickRed);
  }
  for(const t of [top-.25,top-.14]){
    plane(c.b,f,-.09,L+.09,t,t+.115,.079,bone);
    plane(c.detail,f,-.1,L+.1,t,t+.028,.088,iron);
  }
}

function casing(c,f,x,y,w,h,paint,style){
  const l=x-w*.5-.107,r=x+w*.5+.107,a=y+h;
  const P=f.point,b=c.fine;
  const trim=style==='blue'?bone:paint;
  if(style==='arch'){
    const span=r-l;
    for(let j=0;j<10;j++){
      const u=l+span*j/10,v=l+span*(j+1)/10;
      const p=a+.137+.125*Math.sin(j*Math.PI/10),q=a+.137+.125*Math.sin((j+1)*Math.PI/10);
      b.quad(P(u,a+.028,.102),P(v,a+.028,.102),P(v,q,.102),P(u,p,.102),trim);
      strip(b,f,u,p,v,q,.036,.121,joint);
    }
  }else{
    plane(c.detail,f,l-.053,r+.053,a+.01,a+.166,.115,paint);
    plane(b,f,l-.09,r+.09,a+.144,a+.201,.145,trim);
    plane(b,f,l-.051,r+.051,a+.095,a+.12,.127,joint);
    if(style==='lace'||style==='crown'){
      for(let i=0;i<9;i++){
        const s=(r-l)/9,u=l+s*i,base=a+.181;
        const height=(i===4?.121:i%2?.045:.091)+(style==='crown'?.046:0);
        b.face(P(u,base,.159),P(u+s,base,.159),P(u+s*.5,base+height,.159),trim);
      }
    }
  }
  for(const t of [l-.031,r-.03]){
    plane(b,f,t,t+.06,y-.149,a+.091,.098,paint);
    plane(b,f,t+.018,t+.035,y-.09,a+.041,.102,joint);
    if(style==='lace'||style==='crown'){
      b.face(P(t-.024,y-.101,.135),P(t+.098,y-.101,.135),P(t+.024,y-.248,.135),paint);
    }
  }
  if(style==='blue'){
    plane(c.detail,f,l+.052,r-.052,a-.34,a-.278,.102,bone);
    for(const t of [l+.057,r-.096])plane(b,f,t,t+.045,y,a,.111,bone);
  }
}

function planks(c,f,x1,x2,low,high,wall,n=6,diagonal=true){
  // Rotate the grain of each strip in UV space, so a chevron wall and
  // vertical boarding can share the original offline timber texture.
  const P=f.point,a=.013;
  for(let i=0;i<n;i++){
    const u=x1+(x2-x1)*i/n,v=x1+(x2-x1)*(i+1)/n;
    const uv=(t,h)=>{
      const d=t-u,r=h-low,s=i%2?1:-1;
      return diagonal?[.28*(r-s*d),.31*(d+s*r)]:[r*.44,d*.44];
    };
    c.boards.quad(P(u,low,a),P(v,low,a),P(v,high,a),P(u,high,a),wall,
      [uv(u,low),uv(v,low),uv(v,high),uv(u,high)]);
  }
}

function dish(c,f,x,y){
  const t=(a,d=.395)=>f.point(x+Math.cos(a)*.296,y+Math.sin(a)*.336,d+.055*Math.sin(a));
  const step=Math.PI/7;
  for(let n=0;n<14;n++)c.detail.face(f.point(x,y,.358),t(step*n),t(step*(n+1)),bone);
  block(c.fine,f,x-.041,x+.041,y-.36,y-.307,.063,.535,iron);
  block(c.fine,f,x-.03,x+.03,y-.355,y-.209,.521,.602,zinc);
}

function balcony(c,f,id,x,y,d,width,high){
  const l=x-width*.5,r=x+width*.5,depth=d+.86,P=f.point;
  const green=id===110,brick=id===98;
  const fill=brick?iron:green?moss:col('#8f735f');
  const rail=brick?.944:1.01;
  block(c.detail,f,l-.064,r+.064,y-.193,y-.025,d-.078,depth+.089,green?gold:fill);
  for(let n=0;n<4;n++){
    const u=l+width*n/3;
    block(c.detail,f,u-.042,u+.042,y-.027,y+rail,depth-.031,depth+.031,fill);
    if(brick)block(c.detail,f,u-.064,u+.064,y-.32,y-.178,d-.06,depth,iron);
  }
  if(brick)return;
  for(const q of [y+.105,y+rail-.084]){
    block(c.detail,f,l,r,q,q+.063,depth-.034,depth+.034,fill);
    for(const t of [l,r]){
      block(c.detail,f,t-.03,t+.03,q,q+.061,d-.051,depth,fill);
    }
  }
  if(green){
    for(let i=0;i<24;i++){
      const u=l+i*width/24,v=l+(i+1)*width/24;
      const mid=(u+v)/2+(i<12?.1:-.1);
      strip(c.fine,f,u,y+.16,mid,y+.541,.045,depth,zinc);
      strip(c.fine,f,mid,y+.541,u,y+rail-.084,.045,depth,zinc);
    }
  }else skin(c.boards,f,l,r,y-.027,y+rail-.04,depth+.004,col(id===262?'#cec4b1':'#85644c'));
  const roof=green?col('#604d3c'):col('#84684b');
  for(const t of [l,r])
    block(c.detail,f,t-.056,t+.056,y+rail-.06,y+high,depth-.05,depth+.05,fill);
  if(green){
    const h=y+high+.07;
    c.slate.quad(P(l-.2,h,depth+.21),P(r+.2,h,depth+.21),P(r+.2,h+.23,d-.12),P(l-.2,h+.23,d-.12),
      roof,[[0,0],[2,0],[2,.47],[0,.47]]);
    const band=(base,z)=>{
      plane(c.detail,f,l-.21,r+.21,base-.127,base,z,gold);
      const step=(width+.42)/38;
      for(let j=0;j<38;j++){
        const t=l-.21+step*j;
        c.fine.face(P(t,base-.125,z),P(t+step,base-.125,z),P(t+.5*step,base-.198,z),gold);
      }
    };
    band(h+.007,depth+.228);
    band(y-.074,depth+.097);
    return;
  }
  const tip=y+high+.44;
  for(const t of [l-.11,r+.11])
    c.slate.quad(P(t,y+high,depth+.145),P(x,tip,depth+.145),P(x,tip,d-.17),P(t,y+high,d-.17),
      roof,[[0,0],[1,0],[1,.56],[0,.56]]);
  c.detail.face(P(l-.11,y+high,depth+.147),P(r+.11,y+high,depth+.147),P(x,tip,depth+.147),fill);
}

function sidePorch(c,f,y,x,width,shade){
  const d=.66,top=y+2.18;
  for(const a of [x-width/2,x+width/2])block(c.detail,f,a-.05,a+.05,y-.26,top,0,d,shade);
  plane(c.detail,f,x-width/2,x+width/2,y-.26,top,d,col('#5b594a'));
  plane(c.detail,f,x-width/2+.071,x+width/2-.071,y-.18,top-.06,d+.024,shade);
  for(const t of [x-.023,x+.023])plane(c.fine,f,t-.014,t+.014,y-.1,top,d+.04,iron);
}

export function dressElevation(c,f,k,i,y,top,view,door){
  const L=f.length,id=k,trim=view.frame,P=f.point;
  if(id===98||!i&&(id===32||id===110))motif(c,f,id,i,y,top);
  if(i===1&&id===98){
    for(const u of [.27,.66]){
      const x=L*u;
      plane(c.detail,f,x-.99,x+.99,y+4.81,y+5.024,.028,brickRed);
    }
  }
  if(i!==0){
    if((id===156||id===189||id===272)&&i!==2)planks(c,f,.148,L-.148,y,top-.236,view.wall,10);
    return;
  }

  const bottom=y+(view.sill??.741),height=view.h??1.338,wide=view.w??1.03;
  const sill=bottom-.158;
  if(view.chevron||view.skirt){
    const split=view.skirt?sill:y-.087;
    if(view.skirt){
      planks(c,f,.1,L-.1,y-.09,sill, col(view.skirt),8,view.chevron);
      plane(c.detail,f,0,L,sill-.079,sill+.017,.081,view.frame);
    }
    planks(c,f,.13,L-.13,split,top-.207,view.wall,10,!view.skirt);
    if(id===149){
      for(const u of view.lights){
        const x=L*u,mid=(y+sill)/2-.045;
        const h=.204,w=.264,a=.044;
        for(const dir of [1,-1]){
          strip(c.detail,f,x+dir*w,mid,x,mid+h,.061,a,bone);
          strip(c.detail,f,x+dir*w,mid,x,mid-h,.061,a,bone);
          for(const sign of [-1,1])
            strip(c.fine,f,x+dir*w*.72,mid,x,mid+sign*h*.72,.027,a+.014,trim);
        }
      }
      // Relief on the corner boards appears in both views of this cottage.
      for(const x of [.203,L-.203]){
        const edging=col('#604336'),raised=col('#926e55');
        plane(c.detail,f,x-.171,x+.171,y-.07,top-.271,.071,edging);
        for(const dy of [.361,1.19,2.016]){
          const a=y+dy;
          for(let j=0;j<12;j++){
            const u=j*Math.PI/6,t=u+Math.PI/12;
            const t1=x+.137*Math.sin(u),t2=x+.137*Math.sin(u+Math.PI/6);
            c.fine.face(P(t1,a+.236*Math.cos(u),.081),P(t2,a+.236*Math.cos(u+Math.PI/6),.081),
              P(x+.041*Math.sin(t),a+.082*Math.cos(t),.102),j%2?raised:col('#7f5b44'));
          }
          for(const s of [-1,1])
            plane(c.fine,f,x-.145,x+.145,a+s*.297,a+s*.297+.045,.098,raised);
        }
      }
    }
  }
  if(view.material==='boards'&&!view.chevron&&id!==21&&id!==175&&!view.skirt){
    planks(c,f,.127,L-.127,y-.065,top-.242,view.wall,1,false);
  }
  if(id===21)sidePorch(c,f,0,L*.199,L*.282,col('#8d4847'));
  if(id===109){
    const seam=col('#9c9786');
    for(let j=0;j<6;j++){
      const row=y+j*.37;
      plane(c.detail,f,.02,L-.02,row,row+.028,.009,seam);
      for(let u=.12+(j%2)*.39;u<L-.06;u+=.78)
        plane(c.fine,f,u,u+.026,row,row+.37,.009,seam);
    }
    planks(c,f,-.04,L+.04,top-.62,top+.61,col('#ab9684'),1,false);
    plane(c.detail,f,-.074,L+.074,top-.672,top-.568,.074,iron);
  }
  for(const [n,a] of view.lights.entries()){
    const x=L*a;
    if(door[3]===undefined&&door[0]===0&&Math.abs(door[1]-x)<wide/2+.997)continue;
    const w=id===109&&!n?1.63:id===109?.66:wide;
    const bars=w>1.28?3:w<.84?1:2;
    plane(c.b,f,x-w/2,x+w/2,bottom,bottom+height,.019,glazing);
    window(c,f,x,bottom,w,height,id*17+n,{trim,sashes:bars,depth:.014});
    if(height>1.06&&id!==126&&id!==175){
      const h=bottom+height*(id===50?.49:.699);
      plane(c.detail,f,x-w/2,x+w/2,h-.023,h+.023,.105,trim);
    }
    if(id===50||id===142||id===131||id===110||id===189){
      plane(c.fine,f,x-w/2,x+w/2,bottom+.342,bottom+.373,.106,bone);
    }
    if(view.carve)casing(c,f,x,bottom,w,height,trim,view.carve);
  }
  if(id===98){
    for(const [idx,t] of [.267,.733].entries()){
      const x=L*t;
      window(c,f,x,y+3.346,1.55,1.62,id*3+idx,{trim:col('#83664d'),sashes:3});
    }
    block(c.detail,f,L*.5-.51,L*.5+.51,y+2.89,y+4.99,-.015,.062,col('#674b32'));
    plane(c.detail,f,L*.5-.444,L*.5+.444,y+2.958,y+4.927,.068,bone);
    window(c,f,L*.5,y+3.77,.746,1.026,17,{sashes:1,trim:bone,depth:.067});
    balcony(c,f,id,L*.5,y+2.895,.058,L*.769,2.143);
  }
  if(id===149||id===151||id===142||id===216||id===218){
    plane(c.detail,f,.02,L-.02,top-.284,top-.246,.082,joint);
    plane(c.detail,f,-.159,L+.159,top-.187,top-.141,.175,col('#9a7251'));
    for(let j=0;j<Math.floor(L/.151);j++){
      const t=.15*j;
      c.fine.face(P(t,top-.256,.128),P(t+.148,top-.256,.128),P(t+.074,top-.336,.128),col('#9a7251'));
    }
  }
  if(view.dish){
    const gable=[86,110,126,252,272].includes(id);
    dish(c,f,L*(id===138?.145:id===110?.857:.601),gable?top+.376:top-.54);
  }
  if(id===263){
    plane(c.detail,f,.1,L-.1,top-.23,top-.132,.123,gold);
  }
}


function halfRound(c,f,x,y,r,d,edge,rays=false){
  const P=f.point,span=(i,q)=>P(x+q*Math.cos(Math.PI*i/14),y+q*Math.sin(Math.PI*i/14),d);
  for(let i=0;i<14;i++){
    c.detail.face(P(x,y,d),span(i,r),span(i+1,r),rays?glazing:black);
    c.detail.quad(span(i,r),span(i+1,r),span(i+1,r+.103),span(i,r+.103),edge);
    if(rays&&i%2===1)
      strip(c.fine,f,x,y,x+r*Math.cos(Math.PI*i/14),y+r*Math.sin(Math.PI*i/14),.039,d+.018,edge);
  }
  plane(c.detail,f,x-r-.09,x+r+.09,y-.042,y+.017,d+.008,edge);
}

function dormer(c,f,x,top,rise){
  const P=f.point,h=top+rise*.81,w=.76,d=-.67;
  block(c.b,f,x-w,x+w,top+.179,h,-3.1,d,col('#67442f'));
  window(c,f,x,top+.626,.985,.661,32,{trim:col('#a49b82'),depth:d});
  block(c.detail,f,x-w-.15,x+w+.15,h,h+.113,-3.06,d+.174,col('#87402e'));
}

export function roofEnd(c,f,index,y,rise,view,isHip=false,isMansard=false){
  const kind=view.loft;
  const w=f.length,mid=w*.5,P=f.point;
  if(isHip){
    if(kind==='dormer')dormer(c,f,mid,y,rise);
    return;
  }
  const d=isMansard?.071:.324;
  if(!isMansard){
    const z=d-.019;
    // This extra face is only used on the nearest gable above the street.
    c.boards.face(P(-.273,y,z),P(w+.273,y,z),P(mid,y+rise-.02,z),view.end,
      [[0,0],[0,w*.435],[rise*.47,w*.2175]]);
    for(const a of [-.29,w+.29]){
      const colour=col('#614d3b');
      strip(c.detail,f,a,y-.036,mid,y+rise-.012,.132,d+.014,colour);
    }
    const eaves=col(index===98?'#a9a092':'#62513f');
    plane(c.detail,f,-.264,w+.264,y-.122,y+.037,d+.042,eaves);
    c.detail.quad(P(-.251,y+.06,d),P(w+.251,y+.06,d),P(w+.251,y-.079,d+.263),P(-.251,y-.079,d+.263),eaves);
  }
  if(!kind)return;
  if(kind==='arches'){
    for(const x of [.266,.5,.734])halfRound(c,f,w*x,y+.248,.291,d+.026,brickRed);
    return;
  }
  if(kind==='porch'){
    const shade=col('#563836'),oak=col('#7a5147');
    const l=mid-w*.303,r=mid+w*.303;
    plane(c.detail,f,mid-1.606,mid-.54,y,y+2.038,d+.037,bone);
    window(c,f,mid+.465,y+.751,1.766,1.12,330,{depth:d+.044,trim:bone,sashes:3});
    block(c.detail,f,l-.086,r+.086,y-.195,y+.032,-.012,1.18,bone);
    for(const t of [l,r]){
      block(c.detail,f,t-.068,t+.068,y,y+1.041,-.004,1.136,shade);
      plane(c.detail,f,t-.047,t+.047,y-.015,y+1.058,1.166,bone);
    }
    const gap=(r-l)/24;
    for(let j=0;j<24;j++)skin(c.boards,f,l+j*gap+.011,l+(j+1)*gap-.011,y+.058,y+1.03,1.126,j%2?shade:oak);
    plane(c.detail,f,l,r,y+.081,y+.16,1.14,shade);
    plane(c.detail,f,l,r,y+.996,y+1.087,1.14,shade);
    return;
  }
  if(kind==='fan'){
    halfRound(c,f,mid,y+1.032,.91,d+.057,gold,true);
    for(let i=0;i<20;i++){
      const t=Math.PI*i/20,u=t+Math.PI/20;
      strip(c.fine,f,mid+1.176*Math.cos(t),y+1.034+1.176*Math.sin(t),
        mid+1.176*Math.cos(u),y+1.034+1.176*Math.sin(u),.031,d+.066,gold);
    }
    for(const x of [mid-1.174,mid+1.174])plane(c.detail,f,x-.021,x+.021,y+.949,y+1.054,d+.07,gold);
    return;
  }
  if(kind==='deck'||kind==='balcony'){
    const h=kind==='deck'?1.81:2.055;
    const l=kind==='deck'?.49:.512;
    const a=mid-w*.053;
    plane(c.detail,f,a-l,a+l,y,y+h,d+.015,bone);
    window(c,f,a,y+.732,.716,1.15,index+1,{trim:bone,depth:d+.018});
    window(c,f,a+1.269,y+.737,1.06,.982,index+2,{trim:bone,depth:d+.018});
    balcony(c,f,index,mid,y+.065,d,index===110?w*.559:Math.min(4.15,w*.49),h+.047);
    return;
  }
  if(index===0){
    const wood=col('#645144');
    for(const a of [-1.002,1.002])window(c,f,mid+a,y+.691,.71,.886,32,{trim:wood,depth:d+.019});
    plane(c.detail,f,mid-.404,mid+.404,y+.057,y+1.673,d+.032,bone);
    block(c.detail,f,mid-1.69,mid+1.69,y-.11,y,d-.15,d+.563,wood);
    for(const a of [-1.59,1.59])block(c.detail,f,mid+a-.038,mid+a+.038,y,y+1.174,d+.48,d+.55,wood);
    for(let k=0;k<=13;k++){
      const x=mid-1.52+3.04*k/13;
      plane(c.detail,f,x-.053,x+.053,y+.022,y+.954,d+.507,wood);
    }
    plane(c.detail,f,mid-1.614,mid+1.614,y+.881,y+.969,d+.56,wood);
    return;
  }
  if(index===146){
    skin(c.boards,f,w*.085,w*.915,y+.066,y+1.871,d+.008,col('#846047'));
    c.detail.quad(P(.041,y+.135,.053),P(w-.041,y+.135,.053),
      P(w+.188,y-.258,.762),P(-.188,y-.258,.762),col('#815044'));
    plane(c.detail,f,-.188,w+.188,y-.332,y-.251,.762,joint);
  }
  if(index===280)skin(c.boards,f,mid-1.28,mid+1.28,y+.073,y+2.19,d+.009,col('#675a50'));
  if(kind==='shutter'||kind==='vent'){
    const half=kind==='vent'?.272:.597,base=y+.347;
    const height=kind==='vent'?.461:1.452;
    plane(c.detail,f,mid-half,mid+half,base,base+height,d+.021,joint);
    for(const t of [mid-half,mid])skin(c.boards,f,t+.024,t+half-.022,base+.031,base+height-.04,d+.036,col('#7c6757'));
    plane(c.fine,f,mid-half-.06,mid+half+.06,base-.041,base+.014,d+.057,col(pale));
    return;
  }
  const width=({small:.765,single:.972,tall:.83,wide:1.562,turquoise:1.419,broad:1.97,twin:.98,split:1.137})[kind];
  const height=({small:.627,single:1.03,tall:1.335,wide:.999,turquoise:.89,broad:1,twin:.978,split:1.1})[kind];
  const gap=kind==='twin'?.656:kind==='split'?w*.192:0;
  const offset=(kind==='split'?-w*.053:0);
  const low=y+Math.max(.265,Math.min(.913,rise*.42-height*.48));
  const trim=kind==='turquoise'||index===75?col('#59a8ac'):index===280?col('#625348'):view.frame;
  for(const s of gap?[-gap,gap]:[0]){
    const t=mid+s+offset;
    const span=kind==='split'&&s<0?width*.799:width;
    plane(c.b,f,t-span/2,t+span/2,low,low+height,d+.009,glazing);
    window(c,f,t,low,span,height,index+Math.round(s*7),
      {trim,depth:d+.013,sashes:span>=1.5?3:span<.74?1:2});
    if(height>.818)plane(c.detail,f,t-span*.5,t+span*.5,low+height*.66,low+height*.66+.043,d+.104,bone);
    if(kind==='turquoise'||index===77){
      for(const a of [t-span*.5-.174,t+span*.5+.104])
        plane(c.detail,f,a,a+.073,low-.136,low+height+.16,d+.07,trim);
    }
  }
}
