// Вереино и Малышата. Наблюдаемые фасады дворов и зданий воспроизведены
// по фото, боковые стены и высоты восстановлены по пропорциям. Ссылки
// на полевые снимки у соответствующих ракурсов в west_vereino_views.json.
// Дом причта — https://bezbarierov.permkrai.ru/node/20932
// Дом Чудиновых — https://uralstalker.com/pdf/2018/1806.pdf#page=41
import {block, plane, wallFrame} from './architecture.js';
import {col, faceAt, foundation, skin} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';
import {lettering} from './old_materials.js';
import {beam} from './plant.js';

const ash=col('#948a7b'), dark=col('#473f37'), iron=col('#484c4b'), zinc=col('#9da09a');
const cream=col('#e4e3d3'), wood=col('#795c42'), slate=col('#818583'), deep=col('#333839');
const green=col('#498275'), blue=col('#81a9d7'), faded=col('#bad2da'), pale=col('#dcdfd7');

function centre(p) {
  const n=p.length;
  return [p.reduce((s,q)=>s+q[0],0)/n,p.reduce((s,q)=>s+q[1],0)/n];
}

function frame(c,b) {
  const y=c.at(...centre(b.p)), faces=b.p.map((_,i)=>faceAt(b.p,i,y));
  const {bottom,hi}=foundation(c.at,b.p,y);
  return {c,y,faces,w:faces[0].length,d:faces[1].length,h:b.height,bottom,hi};
}

// A separately measured hip at either end allows the timber dwelling and
// its covered yard to share one long roof with a single half-hipped end.
function roof(s,rise,tint,left,right=left,over=.36) {
  const {faces,w,d,h,c}=s, p=faces[0].point;
  const l=-over, r=w+over, mid=d/2, top=h+rise, span=d/2+over;
  const i=left?left:l, j=right?w-right:r;
  const a=p(i,top,-mid), b=p(j,top,-mid);
  const mat=col(tint), climb=Math.hypot(span,rise)/3.12;
  for(const v of [over,-d-over]){
    const u=p(l,h,v), t=p(r,h,v);
    c.slate.quad(u,t,b,a,mat,[[l/3,0],[r/3,0],[j/3,climb],[i/3,climb]]);
    c.b.quad(u,t,p(r,h-.095,v),p(l,h-.095,v),dark);
    c.b.quad(p(l,h-.095,v),p(r,h-.095,v),p(r,h-.095,v>0?0:-d),p(l,h-.095,v>0?0:-d),ash);
  }
  for(const [x,k,end]of [[l,left,a],[r,right,b]]){
    const q=p(x,h,over), t=p(x,h,-d-over);
    if(k){
      c.slate.face(q,t,end,mat,[[0,0],[2*span/3,0],[span/3,Math.hypot(k+over,rise)/3]]);
      c.b.quad(q,t,p(x,h-.095,-d-over),p(x,h-.095,over),dark);
      c.b.quad(p(x,h-.095,-d-over),p(x,h-.095,over),
        p(x<0?0:w,h-.095,over),p(x<0?0:w,h-.095,-d-over),ash);
    }else{
      const g=x<0?0:w;
      c.boards.face(p(g,h-.04,0),p(g,h-.04,-d),p(g,top,-mid),col('#765a43'),
        [[0,0],[0,d/2.5],[rise/2.5,d/5]]);
    }
    for(const v of [q,t])beam(c.detail,v,end,.074,.095,zinc);
  }
  beam(c.detail,a,b,.11,.126,zinc);
}

// Shallow brick arches. The pier, reveal and curved top are kept separate so
// the infilled windows still read as former openings from across the road.
function head(batch,f,m,l,h,rise,d,fill) {
  const p=f.point;
  for(let i=0;i<8;i++){
    const a=i/4-1,b=a+.25;
    batch.face(p(m,h,d),p(m+a*l,h+rise*(1-a*a),d),p(m+b*l,h+rise*(1-b*b),d),fill);
  }
}

function opening(c,f,m,y,w,height,seed,style,opts={}) {
  const half=w/2,l=m-half,r=m+half,t=y+height,p=f.point;
  const brick=style==='brick', carved=style==='blue', blind=!!opts.blind;
  const frame=col(opts.frame??(brick?'#bbbdb5':carved?'#e8ecde':'#b4d6c7'));
  const arch=brick?.092:carved?.066:.018;
  const edge=carved?.126:brick?.065:.112;
  const ironwork=col('#53544d'), darks=col('#55463b');
  plane(c.b,f,l-edge,r+edge,y-.064,t,.023,darks);
  head(c.b,f,m,half+edge,t,arch+.03,.023,darks);
  if(brick){
    const key=[col('#a76c4f'),col('#975838'),col('#b16f52'),col('#935a40')];
    for(let i=0;i<11;i++){
      const a=i*2/11-1,b=a+1.93/11;
      const h=q=>t+arch*(1-q*q)+.017;
      c.detail.quad(p(m+a*(half+edge),h(a),.064),p(m+b*(half+edge),h(b),.064),
        p(m+b*(half+edge+.07),h(b)+.27,.068),p(m+a*(half+edge+.07),h(a)+.27,.068),key[(i+seed)%4]);
    }
  }
  if(blind){
    const fill=col(seed%2?'#b27758':'#a86648');
    skin(c.brick,f,l-.022,r+.022,y,t,.04,fill,3.08,2.51);
    head(c.b,f,m,half+.023,t,arch,.04,fill);
    return;
  }
  plane(c.detail,f,l-edge*.78,r+edge*.78,y-.015,t,.057,frame);
  head(c.detail,f,m,half+edge*.78,t,arch,.058,frame);
  newtownPane(c.glass,f,l+.027,r-.027,y+.052,t-.065,.074,seed,opts.kind??'room');
  const split=t-height*(brick?.35:.31);
  plane(c.detail,f,l,r,split-.025,split+.026,.093,frame);
  plane(c.detail,f,m-.022,m+.022,y+.017,split,.096,frame);
  if(!carved&&seed%4===0)plane(c.fine,f,m-.018,m+.018,split,t-.05,.096,frame);
  block(c.detail,f,l-edge,r+edge,y-.064,y-.003,.033,.16,carved?cream:frame);
  if(opts.grille){
    for(let i=0;i<4;i++){
      const x=l+.15+i*(w-.3)/3;
      plane(c.fine,f,x-.012,x+.012,y+.08,t-.07,.129,ironwork);
    }
    for(const x of [l+.04,r-.04]){
      beam(c.fine,p(x,split,.137),p(m,t-.03,.137),.022,.023,ironwork);
      beam(c.fine,p(x,split,.137),p(m,y+.18,.137),.022,.023,ironwork);
    }
  }
  if(carved||style==='log'){
    const trim=carved?faded:col('#90bbae');
    for(const x of [l-edge*.77,r+edge*.77]){
      plane(c.detail,f,x-.036,x+.036,y-.15,t+.055,.101,trim);
      plane(c.fine,f,x-.064,x+.064,t-.051,t+.046,.115,cream);
    }
    c.detail.face(p(l-edge,t+.03,.14),p(r+edge,t+.03,.14),p(m,t+arch+.061,.14),trim);
    if(carved)for(let j=-2;j<=2;j++){
      const x=m+j*.117;
      c.fine.face(p(x-.047,t+.044,.159),p(x+.047,t+.044,.159),p(x,t+.083,.159),cream);
    }
  }
}

function portal(c,f,m,y,w,paint,wooden=false) {
  const l=m-w/2,r=m+w/2,t=y+2.1,p=f.point;
  plane(c.detail,f,l-.089,r+.089,y-.03,t+.11,.087,dark);
  plane(c.detail,f,l,r,y,t,.111,col(paint));
  if(wooden){
    for(let j=1;j<7;j++){
      const x=l+j*w/7;
      plane(c.fine,f,x-.005,x+.005,y,t,.118,col('#513923'));
    }
    for(const k of [.27,1.71])block(c.fine,f,l,r,y+k,y+k+.09,.115,.149,wood);
  }else{
    for(const k of [.22,1.76])plane(c.fine,f,r-.035,r+.018,y+k,y+k+.136,.139,iron);
    plane(c.fine,f,l+.18,l+.31,t-.61,t-.41,.13,col('#cfcbc0'));
  }
  block(c.fine,f,l+.08,l+.13,y+.88,y+1.14,.11,.197,iron);
  for(let j=0;j<5;j++){
    const u=l+j*w/5;
    const x=p(u,0,1.26),v=p(u+w/5-.01,0,1.26);
    x[1]=c.at(x[0],x[2])+.056;v[1]=c.at(v[0],v[2])+.056;
    c.detail.quad(p(u,y+.01,.088),p(u+w/5-.01,y+.01,.088),v,x,
      j%2?col('#998163'):col('#95856d'));
  }
}

function clergy(c,b) {
  const s=frame(c,b),{w,h,faces,bottom}=s;
  const brick=col('#a06549'), stone=col('#988979'), band=col('#855238');
  const doorBase=Math.max(.13,s.hi+.04);
  for(const [k,f]of faces.entries()){
    const L=f.length;
    skin(c.plaster,f,0,L,bottom,.29,0,stone);
    skin(c.brick,f,0,L,.29,h,0,brick,3.3,2.73);
    for(const [y,a,d,m] of [
      [2.49,.086,.045,brick],[2.61,.12,.093,band],[2.76,.103,.141,iron],[2.87,.096,.178,dark],
      [4.045,.078,.074,band],[4.128,.063,.046,brick],[h-.62,.103,.069,band],
      [h-.517,.094,.15,brick],[h-.416,.105,.214,band],[h-.313,.097,.29,brick],[h-.219,.12,.36,band]
    ]){
      block(c.b,f,-d,L+d,y,y+a,0,d,m);
    }
    for(let i=1.47;i<L-.51;i+=3.13)plane(c.detail,f,i,i+.122,3.22,3.32,.016,dark);
    if(k===2){
      for(const [n,t]of [.923,.818,.672,.529,.39,.256,.094].entries()){
        const blind=n<2,m=w*t;
        opening(c,f,m,4.2,n<2?1.02:1.13,2.23,11+n,'brick',
          {blind,frame:n%3===0?'#73736a':n===4?'#b7bcb0':'#d1c9bc',kind:'hall'});
        if(!blind)opening(c,f,m,.45,1.01,1.41,2+n,'brick',
          {blind:n>3,grille:true,frame:'#aeb4a8',kind:'hall'});
      }
      skin(c.brick,f,w-4.35,w,bottom,2.52,.036,col('#c49181'),3.2,2.59);
      portal(c,f,w-1.38,doorBase,.89,'#758386');
      portal(c,f,w-3.29,doorBase,1.25,'#805037',true);
      block(c.detail,f,w-4.22,w-2.45,doorBase+2.09,doorBase+2.24,.063,.146,wood);
      block(c.detail,f,w-1.67,w-1.06,3.25,3.7,.042,.11,cream);
      lettering(c.letters,f,'8',w-1.365,3.47,.125,.191,.265,'#4c5758');
      for(const y of [3.29,3.38,3.59])plane(c.fine,f,w-1.54,w-1.19,y,y+.011,.13,ash);
      beam(c.detail,f.point(2.58,2.55,.031),f.point(2.58,h-.69,.044),.034,.038,iron);
      for(let n=0;n<7;n++)plane(c.fine,f,w-2.28,w-2.2+(n%3)*.072,.42+n*.23,.48+n*.23,.048,
        n%3?brick:stone);
    }else if(k===3){
      // The wall to the old church has a closed high doorway in a patched
      // brick reveal, and paired ventilation slots beneath the cornice.
      skin(c.brick,f,0,1.86,bottom,2.52,.036,col('#cb9987'),3.2,2.59);
      skin(c.brick,f,L*.49,L*.77,3.19,4.86,.027,col('#b5a08b'));
      plane(c.detail,f,L*.58,L*.672,3.31,5.89,.052,col('#92958c'));
      for(let u=.93;u<L;u+=2.07)plane(c.detail,f,u,u+.182,6.45,6.58,.031,dark);
    }else{
      const n=k===0?6:3;
      for(let i=0;i<n;i++) {
        const m=L*(i+.51)/n;
        opening(c,f,m,4.2,1.02,2.21,24+i,'brick',{blind:k===1&&i===1});
        if(k===1&&i===0)portal(c,f,m,doorBase,1.06,'#685037',true);
        else opening(c,f,m,.47,.94,1.37,10+i,'brick',{blind:i%3===1,grille:true});
      }
    }
  }
  roof(s,2.43,'#939691',4.5,4.5,.53);
  const f=faces[2],m=w*.527,p=f.point;
  // Small vent at the eave, with its own cap and two cheek walls.
  const y=h+.66;
  block(c.detail,f,m-.44,m+.44,y-.15,y+.52,-3.11,-1.35,wood);
  plane(c.detail,f,m-.29,m+.29,y+.03,y+.48,-1.344,deep);
  c.detail.face(p(m-.46,y+.52,-1.34),p(m+.46,y+.52,-1.34),p(m,y+.87,-1.34),wood);
  for(const a of [-1,1]){
    c.detail.quad(p(m+.53*a,y+.52,-1.21),p(m,y+.93,-1.21),p(m,y+.93,-3.74),p(m+.53*a,y+.52,-3.74),iron);
  }
  block(c.detail,f,3.98,4.16,h+1.7,h+3.24,-5.11,-4.94,iron);
  block(c.detail,f,3.94,4.2,h+3.22,h+3.31,-5.14,-4.91,zinc);
}

function flowerPatch(c,x,z,size,tone) {
  const y=c.at(x,z)+.016;
  const a=[x,y,z],h=size*(.79+.18*Math.sin(x*8+z));
  for(let j=0;j<3;j++){
    const t=Math.PI*2*j/3+x*.2,dx=Math.cos(t)*size,dz=Math.sin(t)*size;
    const b=[x+dx*.18,y+h,z+dz*.18];
    c.fine.face(a,[x+dx*.22-dz*.095,y+h*.43,z+dz*.22+dx*.095],b,col('#5a702e'));
    c.fine.face(a,[x-dx*.212,y+h*.7,z-dz*.212],b,col('#778f38'));
    c.fine.face([b[0]-dz*.112,b[1]-.041,b[2]+dx*.112],[b[0]+dz*.112,b[1]-.05,b[2]-dx*.112],
      [b[0]+dx*.05,b[1]+.067,b[2]+dz*.05],tone);
  }
}

function memorial(c,b) {
  const {faces,w,bottom}=frame(c,b),f=faces[2],m=w/2;
  for(const g of faces){
    skin(c.brick,g,0,g.length,bottom,2.4,0,col('#cdc7ad'),2.75,2.53);
    block(c.detail,g,-.05,g.length+.05,.018,.25,0,.095,col('#638094'));
    block(c.detail,g,-.06,g.length+.06,2.38,2.46,-.018,.07,ash);
  }
  plane(c.detail,f,.068,w-.068,.31,2.17,.052,col('#4482a8'));
  plane(c.detail,f,.124,w-.124,.37,2.12,.063,cream);
  lettering(c.letters,f,'1941  1945',m,1.974,.075,1.05,.121,'#2c536a');
  for(let r=0;r<16;r++){
    const y=1.78-r*.084;
    for(const s of [0,1]){
      const l=.18+s*.631;
      plane(c.fine,f,l,l+.45+.067*Math.sin(r*5+s),y,y+.011,.081,col('#8e9493'));
    }
  }
  block(c.detail,f,m-.098,m+.098,2.41,2.77,.003,.097,cream);
  const pt=i=>{const t=i*Math.PI/5,r=i%2?.157:.34;
    return f.point(m+Math.sin(t)*r,2.837+Math.cos(t)*r,.137);};
  for(let i=0;i<10;i++)c.detail.face(f.point(m,2.837,.21),pt(i),pt(i+1),col(i%2?'#c83d30':'#a42122'));
  for(let j=0;j<83;j++){
    const u=2.34+(j*1.937)%7.53,v=j<24?3.44+(j%5)*.093:-4.45+(j*3.089)%7.25;
    const [x,,z]=f.point(u,0,v);
    flowerPatch(c,x,z,(j<24?.51:.79)+(j%6)*.123,col(j%3?'#f4d334':'#fcfbed'));
  }
}


function diamond(batch,f,m,y,a,h,d,width,tone) {
  for(const k of [-1,1])for(const r of [-1,1]){
    batch.quad(f.point(m,y+k*h,d),f.point(m+r*a,y,d),f.point(m+r*(a-width),y,d),
      f.point(m,y+k*(h-width*h/a),d),tone);
  }
}

// Painted vertical corner boards, scalloped valance and two rows of openwork
// follow the 2018 side and front photographs of the Chudinov house.
function fretwork(c,f,h) {
  const L=f.length,b=c.detail,p=f.point;
  plane(c.b,f,0,L,h-.66,h-.19,.094,col('#537c78'));
  block(b,f,-.08,L+.08,h-.24,h-.156,0,.218,green);
  plane(c.b,f,0,L,h-.173,h-.106,.219,cream);
  plane(b,f,0,L,h-.676,h-.619,.132,cream);
  const n=Math.round(L/.261),w=L/n;
  for(let i=0;i<n;i++){
    const m=(i+.5)*w,l=m-w*.42,r=m+w*.42;
    const t=h-.24;
    b.face(p(l,t,.143),p(r,t,.143),p(m,t-.092,.149),pale);
    b.quad(p(l,t-.115,.128),p(m,t-.068,.128),p(r,t-.115,.128),p(m,t-.289,.128),faded);
    b.quad(p(l,t-.277,.131),p(r,t-.277,.131),p(r,t-.471,.131),p(l,t-.471,.131),cream);
    b.face(p(l,t-.471,.131),p(r,t-.471,.131),p(m,t-.541,.131),cream);
    c.fine.quad(p(m-w*.19,t-.386,.144),p(m,t-.318,.144),
      p(m+w*.19,t-.386,.144),p(m,t-.45,.144),green);
    c.fine.quad(p(m-w*.13,t-.156,.149),p(m,t-.123,.149),
      p(m+w*.13,t-.156,.149),p(m,t-.225,.149),col('#366158'));
  }
}

function carvedPost(c,f,m,a,b,w) {
  plane(c.detail,f,m-w,m+w,a,b,.112,col('#7d9fbd'));
  const q=Math.max(1,Math.round((b-a)/1.58)),dy=(b-a)/q;
  for(let i=0;i<q;i++){
    const y=a+(i+.5)*dy;
    diamond(c.detail,f,m,y,w*.76,dy*.42,.129,.028,cream);
    diamond(c.fine,f,m,y,w*.29,dy*.16,.139,.031,pale);
  }
  for(const side of [-1,1]){
    const u=m+side*(w-.021);
    plane(c.fine,f,u-.012,u+.012,a,b,.135,pale);
  }
}

function chudinov(c,b) {
  const s=frame(c,b),{w,d,h,faces,bottom}=s;
  const base=Math.max(.178,s.hi+.084);
  for(const [k,f]of faces.entries()){
    const L=f.length;
    skin(c.plaster,f,0,L,bottom,.308,0,ash);
    // The boarding is vertical above and below a belt of diagonal chevrons.
    const a=f.point, runs=Math.round(L/1.27);
    for(const [lo,hi,fill]of [[.308,2.59,col('#658fc3')],[2.59,h,blue]]){
      c.boards.quad(a(0,lo),a(L,lo),a(L,hi),a(0,hi),fill,
        [[lo/3,0],[lo/3,L/2.4],[hi/3,L/2.4],[hi/3,0]]);
    }
    for(let i=0;i<runs;i++){
      const l=i*L/runs,r=(i+1)*L/runs,t=i%2?-.301:.301;
      c.boards.quad(a(l,2.53,.034),a(r,2.53,.034),a(r,3.42,.034),a(l,3.42,.034),
        col(i%2?'#a7c6dc':'#9fbbd7'),[[0,0],[.36,.36],[.36-t,.36+t],[-t,t]]);
    }
    block(c.b,f,-.026,L+.026,2.482,2.538,.01,.099,col('#92b1c2'));
    block(c.b,f,-.026,L+.026,3.407,3.454,.01,.098,cream);
    for(let i=0;i<L-.04;i+=.133){
      c.fine.face(f.point(i,3.406,.104),f.point(i+.111,3.406,.104),f.point(i+.055,3.351,.104),cream);
    }
    fretwork(c,f,h);
    for(const u of [.189,L-.189])carvedPost(c,f,u,.285,h-.771,.187);
    if(k===2){
      for(const [j,t]of [.842,.668,.503,.342,.133].entries()){
        opening(c,f,L*t,3.689,.765,1.289,12+j,'blue');
      }
      for(const [j,t]of [.84,.638,.459].entries()){
        opening(c,f,L*t,.77,.784,1.45,18+j,'blue');
      }
      carvedPost(c,f,2.665,1.961,h-.776,.174);
      // Recessed single door, matching the rightmost corner under the fifth bay.
      plane(c.b,f,.341,2.476,base,2.626,.053,col('#577696'));
      plane(c.detail,f,.441,1.56,base,base+2.06,.112,col('#42668d'));
      plane(c.detail,f,.434,1.589,base+2.045,base+2.132,.137,dark);
      block(c.fine,f,1.41,1.461,base+.87,base+1.11,.112,.182,zinc);
      block(c.detail,f,.26,1.682,bottom,base-.005,.046,.61,ash);
      block(c.detail,f,1.92,2.46,base+.37,base+1.25,.089,.22,col('#6c899f'));
      for(let i=0;i<5;i++)plane(c.fine,f,2.012,2.378,base+1.04+i*.022,base+1.052+i*.022,.229,iron);
    }else if(k===3){
      for(const [j,t]of [.188,.378,.566,.76].entries()){
        opening(c,f,L*t,3.68,.771,1.295,31+j,'blue');
        if(j<3)opening(c,f,L*t,.76,.762,1.46,42+j,'blue');
      }
    }else{
      for(const [j,t]of [.18,.41,.64,.84].entries()){
        opening(c,f,L*t,3.679,.748,1.29,57+j,'blue');
        if(k===0&&j!==1)opening(c,f,L*t,.74,.76,1.47,74+j,'blue');
      }
    }
  }
  roof(s,3.45,'#aaa89c',w*.45,w*.45,.57);
  const f=faces[0];
  block(c.detail,f,w*.43,w*.43+.46,h+2.73,h+3.67,-d/2-.193,-d/2+.21,col('#946e57'));
  block(c.detail,f,w*.43-.041,w*.43+.5,h+3.66,h+3.77,-d/2-.25,-d/2+.265,ash);
  for(let j=0;j<18;j++){
    const x=f.point(.73+(j%6)*1.21,0,d*(-1)-1.41+(j%3)*.44);
    const z=f.point(-.734,0,-.75-j*.56);
    const q=j%2?x:z;
    flowerPatch(c,q[0],q[2],.78+(j%4)*.11,col(j%3?'#ad362a':'#e79e42'));
  }
}

function whiteFence(c,pts) {
  for(let j=1;j<pts.length;j++){
    const f=wallFrame(pts[j-1],pts[j],0);
    const h=f.length;
    const n=Math.max(1,Math.round(h/2.55)),step=h/n;
    // Set each span on its own two footings over the falling lane.
    const levels=Array.from({length:n+1},(_,i)=>{
      const [x,,z]=f.point(i*step,0);
      return c.at(x,z);
    });
    const at=(u,y,d=0)=>{
      const i=Math.min(n-1,Math.max(0,Math.floor(u/step)));
      return f.point(u,levels[i]+(levels[i+1]-levels[i])*(u/step-i)+y,d);
    };
    for(let i=0;i<=n;i++){
      const x=i*step;
      beam(c.detail,at(x,-.09),at(x,1.069),.054,.054,cream);
      if(!i)continue;
      for(const y of [.16,.77])beam(c.detail,at(x-step,y),at(x,y),.038,.045,cream);
      const m=x-step/2;
      for(const y of [.091,.843]){
        beam(c.detail,at(x-step,.462,.023),at(m,y,.023),.036,.036,cream);
        beam(c.detail,at(x,.462,.023),at(m,y,.023),.036,.036,cream);
      }
      for(let k=1;k<=14;k++){
        const u=x-step+k*step/15;
        beam(c.fine,at(u,-.023),at(u,.941+.052*Math.sin(k*.211)),.018,.017,pale);
      }
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6,b=a+Math.PI/6;
        beam(c.fine,at(m+.171*Math.cos(a),.463+.171*Math.sin(a),.041),
          at(m+.171*Math.cos(b),.463+.171*Math.sin(b),.041),.018,.021,cream);
      }
    }
  }
}

function porchDish(c,f,u,h) {
  const p=f.point;
  beam(c.detail,p(u,h-.12,.048),p(u,h-.121,.53),.05,.048,zinc);
  const hub=p(u,h+.045,.478);
  const rim=t=>p(u+.353*Math.cos(t),h+.324*Math.sin(t),.56-.153*Math.sin(t));
  for(let j=0;j<16;j++)c.detail.face(hub,rim(j*Math.PI/8),rim((j+1)*Math.PI/8),cream);
  beam(c.fine,p(u,h-.26,.634),p(u,h+.097,.91),.025,.025,iron);
  beam(c.fine,p(u,h+.04,.877),p(u,h+.13,.924),.068,.068,zinc);
}

function farmstead(c,b) {
  // Long house photographed above the bend at Malyshata. Slate roof over
  // the living part, a woodpile canopy and older timber gates to its right.
  const s=frame(c,b),{w,d,h,faces,bottom}=s,trim=col('#a9cbb9');
  const doorBase=Math.max(s.hi+.07,.218);
  for(const [k,f]of faces.entries()){
    const L=f.length;
    skin(c.plaster,f,0,L,bottom,.27,0,col('#82715e'));
    const split=k===2?w*.46:k===0?w*.54:0;
    if(k===2){
      skin(c.boards,f,0,split,.27,h,0,col('#806048'),2.44,2.62);
      skin(c.log,f,split,w,.27,h,0,col('#775038'),2.08,2.68);
      for(const [i,m]of [w-1.96,w-4.32,w-9.02].entries()){
        opening(c,f,m,.789,.917,1.254,i+12,'log',{frame:'#c5decd'});
      }
      portal(c,f,w-7.15,doorBase,1.47,'#74412c',true);
      porchDish(c,f,w-6.07,2.04);
      for(const u of [1.62,3.21,4.79]){
        plane(c.detail,f,u-.746,u+.746,.36,2.48,.031,dark);
      }
    }else{
      skin(k===1?c.boards:c.log,f,0,L,.27,h,0,k===1?wood:col('#764e35'),2.23,2.68);
      if(k===3||k===0){
        for(let j=1;j<=3;j++)opening(c,f,k===3?j*L/4:j*2.49,.8,.846,1.28,11+j,'log',{frame:'#c2d5c8'});
      }else{
        plane(c.detail,f,1.28,6.29,.18,2.52,.037,dark);
        for(let i=0;i<14;i++)plane(c.detail,f,1.319+.35*i,1.647+.35*i,.24,2.48,.065,
          i%2?col('#806342'):col('#756049'));
      }
    }
    plane(c.detail,f,0,L,h-.21,h-.12,.034,dark);
    for(const x of [0,L-.18])plane(c.detail,f,x,x+.18,.23,h-.12,.038,k===1?wood:trim);
  }
  roof(s,3.51,'#b2b4ac',3.69,0,.48);
  const f=faces[0],y=h+3.48,p=f.point;
  for(const [x,t]of [[4.55,.743],[10.84,.57]]){
    block(c.detail,f,x-.107,x+.107,y-.27,y+t,-d/2-.125,-d/2+.124,iron);
    block(c.fine,f,x-.14,x+.14,y+t-.055,y+t,-d/2-.15,-d/2+.15,green);
  }
  const rod=p(4.14,y+2.69,-d/2-.02);
  beam(c.detail,p(4.14,y-.12,-d/2-.02),rod,.042,.042,iron);
  for(let j=0;j<3;j++)beam(c.fine,p(3.89-j*.106,y+1.91+j*.242,-d/2),
    p(4.39+j*.106,y+1.91+j*.242,-d/2),.028,.028,iron);
  // A narrow roof ladder and the streaked ridge cap are characteristic of the photo.
  for(const x of [4.97,5.33])beam(c.fine,p(x,h+.05,-d-.47),p(x,y+.117,-d/2),.057,.056,dark);
  for(let j=0;j<15;j++){
    const z=-d-.47+(d/2+.47)*j/15;
    const h1=h+.093+(y-h+.069)*j/15;
    beam(c.fine,p(4.95,h1,z),p(5.37,h1,z),.045,.045,ash);
  }
  beam(c.detail,p(-.483,h+.046,-d-.49),p(3.69,y+.085,-d/2),.136,.105,col('#8f5a42'));
}

function store(c,b) {
  const {faces,w,d,h}=frame(c,b),f=faces[0],p=f.point;
  const a=-.07,z=-d-.34;
  c.slate.quad(p(-.21,h+.37,a),p(w+.21,h+.37,a),p(w+.21,h-.24,z),p(-.21,h-.24,z),
    slate,[[0,0],[w/3,0],[w/3,d/3],[0,d/3]]);
  beam(c.b,p(-.19,h-.29,z),p(w+.19,h-.29,z),.141,.124,dark);
  for(let i=0;i<4;i++){
    const m=.12+i*(w-.24)/3;
    beam(c.b,p(m,-.43,z+.15),p(m,h-.225,z+.15),.159,.151,wood);
    beam(c.detail,p(m,1.43,z+.15),p(m,h+.045,z+1.22),.086,.083,wood);
  }
  skin(c.boards,faces[2],.118,w-.118,.192,.729,.049,col('#968573'));
  plane(c.detail,faces[2],.24,w-.24,.724,1.64,-.64,dark);
  firewood(c,faces[2],.43,w-.43,-.39,.67,6);
}

function firewood(c,f,l,r,d,y,rows) {
  const bark=[col('#775841'),col('#866448'),col('#6e4d34')];
  const cut=[col('#c3a37a'),col('#9f7856'),col('#b2895e')];
  const length=r-l;
  for(let j=0;j<rows;j++){
    const base=y+j*.151;
    block(c.detail,f,l,r,base,base+.147,d-.71,d-.016,bark[j%3]);
    for(let i=0;i<Math.floor(length/.164);i++){
      const t=.15+(i%3)*.006,x=l+.173*i+.081*(j%2);
      if(x+t>r)break;
      c.fine.quad(f.point(x,base,d),f.point(x+t,base+.017,d),
        f.point(x+t*.93,base+.145,d),f.point(x+.022,base+.127,d),cut[(i+j)%3]);
    }
  }
}

function grave(c,p,h,tone,index) {
  const hue=col(tone);
  for(let j=1;j<p.length;j++){
    const a=p[j-1],b=p[j],y0=c.at(...a),y1=c.at(...b);
    const at=(t,h)=>[a[0]+(b[0]-a[0])*t,y0+(y1-y0)*t+h,a[1]+(b[1]-a[1])*t];
    for(const lift of [.18,h])beam(c.detail,at(0,lift),at(1,lift),.033,.035,hue);
    if(j===1)beam(c.detail,at(0,-.12),at(0,h+.08),.041,.041,hue);
    beam(c.detail,at(1,-.12),at(1,h+.08),.041,.041,hue);
    for(let i=1;i<8;i++){
      const t=i/8;
      const q=at(t,.18),r=at(t,h-.029);
      c.fine.quad(q,[q[0]+.022,q[1],q[2]+.018],[r[0]+.022,r[1],r[2]+.018],r,hue);
    }
  }
  const mid=centre(p), y=c.at(...mid);
  const f=wallFrame(p[1],p[2],y),m=f.length/2;
  block(c.detail,f,m-.59,m+.59,-.26,.18,-.68,-.23,col('#938f85'));
  if(index%3===0){
    const colour=index%2===0?wood:iron;
    block(c.b,f,m-.062,m+.062,.11,1.57,-.49,-.37,colour);
    block(c.b,f,m-.42,m+.42,1.081,1.19,-.483,-.345,colour);
    if(index%2===0)beam(c.detail,f.point(m-.24,.54,-.34),f.point(m+.24,.77,-.34),.073,.069,colour);
  }else{
    const fill=[ash,deep,col('#595b5a'),col('#b6b2a9')][index%4];
    block(c.b,f,m-.31,m+.31,.17,1.04+(index%5)*.064,-.49,-.34,fill);
    block(c.detail,f,m-.35,m+.35,.164,.303,-.57,-.23,col('#898981'));
  }
  block(c.detail,f,m-.45,m+.45,-.3,.121,-2.26,-.65,col('#706349'));
  if(index%5<2){
    const t=f.point(m,.19,-1.46);
    flowerPatch(c,t[0],t[2],.425,col(index%2?'#c54e48':'#ebd784'));
  }
}

// Wooden Trinity church. The photographed side shows weathered clapboards,
// three arched nave openings and a lower refectory between the two towers.
// https://hram-chus.narod.ru/p156aa1.html, photo images/p156_petrpavel.jpg
// The archive footprint and spacing of the two towers were read separately
// from the World Imagery Wayback sheet of 20 February 2005.
function trinity(c,b) {
  const base=c.at(...centre(b.axis)),axis=wallFrame(b.axis[0],b.axis[1],base);
  const P=(x,z,y)=>axis.point(x,y,-z);
  const coord=(x,z)=>{const p=P(x,z,0);return [p[0],p[2]]};
  const side=(x,z,X,Z)=>wallFrame(coord(x,z),coord(X,Z),base);
  const {bottom}=foundation(c.at,b.p,base);
  const grey=col('#b4ae98'),lime=col('#c6bea7'),pine=col('#8f836c');
  const plank=col('#786e5c'),mud=col('#685b49'),drip=col('#494238'),cavity=col('#2c2722');
  const roofRed=col('#815744'),red=col('#754b39'),flashing=col('#5e483c');
  const boards=(f,l,r,y,t,tone,d=.0)=>skin(c.boards,f,l,r,y,t,d,tone,3.03,3.72);

  function shell(l,r,w,h,tone,ends=true) {
    const a=[side(l,-w,r,-w),side(r,-w,r,w),side(r,w,l,w),side(l,w,l,-w)];
    for(const [i,f]of a.entries()){
      if(i%2&&!ends)continue;
      const n=f.length;
      skin(c.plaster,f,0,n,bottom,.16,0,mud,1.8,1.15);
      boards(f,0,n,.16,h,tone);
      block(c.b,f,0,n,.122,.265,.006,.089,plank);
      for(const u of [.006,n-.182]){
        block(c.detail,f,u,u+.176,.26,h-.326,.02,.131,pine);
        plane(c.fine,f,u+.096,u+.132,.26,h-.327,.14,lime);
      }
      for(const [z,r,d,t]of [[h-.48,.09,.081,grey],[h-.39,.147,.14,lime],
        [h-.245,.108,.198,pine],[h-.136,.136,.251,drip]])
        block(c.b,f,-d,n+d,z,z+r,.003,d,t);
      for(let j=0;j<Math.floor(n*.9);j++){
        const y=.48+.232*((i*7+j*5)%13),x=.22+((j*1.397+3*i)%(n-.65));
        if(y<h-.57)plane(c.fine,f,x,Math.min(x+.64+.08*j,n-.18),y,y+.018,.015,mud);
      }
    }
    return a;
  }

  // A gable may run either along the nave or across the two shallow wings.
  function gable(l,r,u,v,h,rise,paint,turn=false,over=.32) {
    const xyz=(x,z,y)=>turn?P(z,x,y):P(x,z,y),mid=(u+v)/2,top=h+rise;
    const a=xyz(l-over,mid,top),d=xyz(r+over,mid,top);
    for(const edge of [u-over,v+over]){
      const z=edge<u?u:v;
      const p=xyz(l-over,edge,h),q=xyz(r+over,edge,h);
      c.b.quad(p,q,d,a,paint);
      c.b.quad(p,q,xyz(r+over,edge,h-.108),xyz(l-over,edge,h-.108),drip);
      c.b.quad(xyz(l-over,edge,h-.108),xyz(r+over,edge,h-.108),
        xyz(r+over,z,h-.108),xyz(l-over,z,h-.108),pine);
      const n=Math.ceil((r-l)/.76);
      for(let i=0;i<=n;i++){
        const x=l-over+(r-l+2*over)*i/n;
        beam(c.fine,xyz(x,edge,h+.014),xyz(x,mid,top+.014),.028,.035,flashing);
      }
    }
    for(const x of [l,r]){
      const q=x===l?l-over:r+over;
      c.boards.face(xyz(x,u,h-.041),xyz(x,v,h-.041),xyz(x,mid,top),grey,
        [[0,0],[(v-u)/2.93,0],[(v-u)/5.86,rise/3.72]]);
      for(const z of [u-over,v+over])beam(c.detail,xyz(q,z,h-.015),xyz(q,mid,top),.135,.135,drip);
      beam(c.detail,xyz(q,u-.1,h-.091),xyz(q,v+.1,h-.091),.16,.112,plank);
    }
    beam(c.detail,a,d,.116,.097,flashing);
  }

  function vent(f,m,y,r,depth) {
    const p=f.point;
    for(let j=0;j<14;j++){
      const t=j*Math.PI/7,v=(j+1)*Math.PI/7;
      const q=(a,w)=>p(m+w*Math.cos(a),y+w*Math.sin(a),depth);
      c.detail.face(p(m,y,depth),q(t,r),q(v,r),cavity);
      c.detail.quad(q(t,r),q(t,r+.052),q(v,r+.052),q(v,r),pine);
    }
  }

  function arched(f,m,y,w,height,shutter=false) {
    const r=w/2,l=m-r,b=m+r,t=y+height,p=f.point;
    plane(c.b,f,l-.12,b+.12,y-.085,t,.042,mud);
    head(c.b,f,m,r+.12,t,r+.094,.042,mud);
    plane(c.b,f,l,b,y,t,.065,cavity);
    head(c.b,f,m,r,t,r,.065,cavity);
    if(shutter){
      for(let j=0;j<6;j++){
        const a=l+j*w/6;
        plane(c.detail,f,a,a+w/6-.02,y+.04,t,.077,j%3?plank:pine);
      }
    }else{
      plane(c.detail,f,l+.05,b-.05,y+.07,t-.09,.077,col('#48423a'));
      plane(c.fine,f,m-.032,m+.031,y,t,.097,mud);
      plane(c.fine,f,l,b,t-.16,t-.096,.097,mud);
    }
    for(const u of [l-.112,b+.012])block(c.detail,f,u,u+.1,y-.08,t,.045,.15,pine);
    block(c.detail,f,l-.16,b+.16,y-.13,y-.044,.068,.24,plank);
    for(let j=0;j<12;j++){
      const q=(i,d)=>p(m+d*Math.cos(i*Math.PI/12),t+d*Math.sin(i*Math.PI/12),.146);
      c.detail.quad(q(j,r),q(j,r+.108),q(j+1,r+.108),q(j+1,r),j%4?pine:grey);
    }
  }

  // Westerly entrance, bell tower base, refectory and east end.
  const porch=shell(0,1.29,2.28,3.87,pine);
  gable(0,1.29,-2.28,2.28,3.87,1.05,red);
  const tower=shell(1.29,6.47,3.48,4.44,col('#958975'));
  const hall=shell(6.47,13.61,3.09,5.01,col('#a79d87'));
  gable(6.47,13.61,-3.09,3.09,5.01,1.91,flashing);
  shell(13.61,21.33,4.09,6.18,lime);
  gable(13.61,21.33,-4.09,4.09,6.18,2.62,roofRed);
  const wings=shell(14.24,20.67,5.14,6.05,grey,false);
  gable(-5.14,5.14,14.24,20.67,6.05,2.81,red,true);
  const altar=shell(21.33,27.56,3.48,5.99,lime);
  gable(21.33,27.56,-3.48,3.48,5.99,2.15,roofRed);
  vent(altar[1],3.48,6.81,.247,.075);
  for(const i of [0,2]){
    for(const [j,u]of [1.39,3.215,5.04].entries())arched(wings[i],u,.78,.91,2.36,i===0&&j===1);
    plane(c.detail,wings[i],2.72,3.76,6.73,7.11,.064,drip);
    plane(c.detail,altar[i],2.19,3.22,1.21,3.39,.073,pine);
    plane(c.detail,altar[i],2.27,3.11,1.29,3.28,.091,cavity);
    plane(c.detail,altar[i],2.49,3.11,1.29,3.28,.102,mud);
    arched(tower[i],3.4,.72,.88,2.02,true);
    arched(hall[i],1.21,.67,.96,2.44);
    arched(hall[i],6.02,.67,.99,2.47,true);
  }
  for(const [f,u]of [[porch[3],2.28],[hall[2],4.09]]){
    plane(c.b,f,u-.79,u+.79,.176,2.99,.115,drip);
    for(let j=0;j<9;j++){
      const x=u-.68+j*.152;
      plane(c.detail,f,x,x+.131,.188,2.827,.14,j%3?mud:plank);
    }
    for(const y of [.48,2.31])block(c.detail,f,u-.68,u+.68,y,y+.126,.14,.185,drip);
    block(c.b,f,u-.88,u+.88,bottom,.17,.136,.723,pine);
  }
  // Missing awning boards and the remains of short timber brackets.
  for(const [i,x]of [1.11,1.84,2.64,3.45,4.16,4.92].entries()){
    const f=hall[2];
    beam(c.detail,f.point(x,3.76,.042),f.point(x,4.18,1.17),.129,.118,plank);
    beam(c.detail,f.point(x,4.54,.012),f.point(x,4.17,1.21),.153,.111,mud);
    if(i!==1&&i!==4)c.detail.quad(f.point(x-.29,4.58,.015),f.point(x+.31,4.58,.015),
      f.point(x+.31,4.228,1.12),f.point(x-.29,4.228,1.12),pine);
  }
  for(const i of [1,3]){
    const f=wings[i],n=f.length;
    boards(f,0,1.06,bottom,6.058,pine);
    boards(f,n-1.06,n,bottom,6.058,pine);
    for(const u of [0,n-.198])block(c.detail,f,u,u+.198,.134,5.76,.018,.114,plank);
  }

  // Radii below are measured from centre to wall, so square shaft and
  // octagonal drum use the same frame for ledges, facets and metal seams.
  function stack(x,n){
    const ring=(r,i)=>{
      const a=Math.PI*(i*2+1)/n, d=r/Math.cos(Math.PI/n);
      return [x+d*Math.cos(a),d*Math.sin(a)];
    };
    function walls(r,fn){
      for(let i=0;i<n;i++)fn(side(...ring(r,i),...ring(r,i+1)),i);
    }
    function band(r,y,end,top,paint,seam=false){
      for(let i=0;i<n;i++){
        const a=P(...ring(r,i),y),p=P(...ring(r,i+1),y);
        const d=P(...ring(end,i),top),t=P(...ring(end,i+1),top);
        const fill=Array.isArray(paint)?paint[i%paint.length]:paint;
        if(end)c.b.quad(a,p,t,d,fill);
        else c.b.face(a,p,d,fill);
        if(seam)beam(c.detail,a,d,.035,.044,flashing);
      }
    }
    return {walls,band};
  }

  function belfry(){
    const shell=stack(3.88,4);
    shell.band(3.82,4.43,2.46,5.2,flashing,true);
    shell.walls(2.54,(f,i)=>{
      const L=f.length,m=L/2,p=f.point;
      boards(f,0,L,5.1,8.18,i===1?pine:grey);
      for(const z of [5.12,7.21,7.49,7.73,7.86,10.96,11.13]){
        const w=z===7.49||z===11.13?.27:.137;
        block(c.b,f,-w,L+w,z,z+.148,.012,w,z<7.8?plank:pine);
      }
      // A through opening, including its soffit and both cheeks.
      const r=.847,l=m-r,t=m+r,y=8.18,h=10.03,rise=.747;
      for(const [u,v]of [[0,l],[t,L]])boards(f,u,v,y,11.19,grey);
      for(const u of [l,t]){
        c.b.quad(p(u,y,0),p(u,h,0),p(u,h,-.29),p(u,y,-.29),plank);
        block(c.detail,f,u-.065,u+.062,y-.026,h+.055,.015,.109,pine);
      }
      c.b.quad(p(l,y,0),p(t,y,0),p(t,y,-.29),p(l,y,-.29),plank);
      const arch=(j,d=0,delta=0)=>{
        const a=j*Math.PI/10;
        return p(m+(r+delta)*Math.cos(a),h+(rise+delta)*Math.sin(a),d);
      };
      const top=j=>p(m+r*Math.cos(j*Math.PI/10),11.19);
      for(let j=0;j<10;j++){
        c.b.quad(arch(j),arch(j+1),top(j+1),top(j),grey);
        c.detail.quad(arch(j),arch(j+1),arch(j+1,-.29),arch(j,-.29),plank);
        c.detail.quad(arch(j,.072),arch(j+1,.072),arch(j+1,.072,.11),arch(j,.072,.11),pine);
      }
      for(const u of [.05,L-.24])block(c.detail,f,u,u+.19,7.91,11.13,0,.132,pine);
    });
    shell.band(2.42,7.95,0,7.95,cavity);
    shell.band(2.57,11.1,0,11.1,drip);
    shell.band(2.81,11.23,2.81,11.42,plank);
    shell.band(2.95,11.42,2.24,11.72,flashing,true);
    shell.band(2.24,11.72,.136,16.24,[red,flashing,roofRed,flashing],true);
    shell.band(.136,16.24,.09,16.55,mud);
    beam(c.detail,P(3.88,0,16.51),P(3.79,.063,16.84),.078,.079,plank);
  }

  function drum(){
    const stack8=stack(17.455,8);
    stack8.walls(3.05,(f,i)=>{
      const l=f.length,m=l/2;
      // A gap in the cladding below the drum is evident on the sunlit side.
      boards(f,0,l,6.63,8.99,i%3===0?mud:pine);
      if(i%2===1)plane(c.b,f,.31,l-.28,8.08,8.98,.021,cavity);
      for(const x of [.113,l-.23])block(c.b,f,x,x+.141,7.02,9.1,.014,.133,plank);
      boards(f,0,l,8.96,12.24,i%2===0?lime:grey);
      block(c.b,f,-.063,.14,8.97,12.29,.017,.148,pine);
      plane(c.detail,f,.28,l-.28,9.33,11.35,.018,plank);
      head(c.detail,f,m,m-.28,11.35,.291,.021,plank);
      skin(c.boards,f,.375,l-.375,9.38,11.31,.045,i%2?grey:lime,2.92,3.57);
      head(c.detail,f,m,m-.375,11.305,.254,.051,i%2?grey:lime);
      for(const [y,h,d,t]of [[9.02,.13,.132,plank],[9.16,.128,.08,pine],
        [11.85,.1,.133,pine],[11.951,.126,.232,mud],[12.073,.126,.327,plank]])
        block(c.b,f,-d*.41,l+d*.41,y,y+h,-.01,d,t);
    });
    stack8.band(3.51,12.18,3.45,12.3,drip);
    stack8.band(3.45,12.3,2.69,12.62,red,true);
    const profile=[[2.69,12.6],[2.94,12.84],[3.08,13.66],[3,14.23],
      [2.71,14.69],[2.29,15.08],[1.47,15.56],[.77,16.06],[.264,16.53],[.082,16.83]];
    const patina=[col('#784b38'),col('#835847'),col('#734c41'),col('#885342')];
    for(let i=1;i<profile.length;i++)stack8.band(...profile[i-1],...profile[i],patina,true);
    stack8.band(.119,16.81,.078,17.2,grey);
    stack8.band(.078,17.2,0,17.31,mud);
  }
  belfry();
  drum();
}

function foundationRemains(c,b) {
  const {faces,w,d}=frame(c,b);
  const row=b.custom==='yard';
  const stone=[col('#989183'),col('#b3b0a2'),col('#858277'),col('#a39d8e')];
  const put=(q,i,j)=>{
    const [x,,z]=q.f.point(q.u,0,q.depth),y=c.at(x,z);
    const f=wallFrame([x,z],[x-q.f.nz,z+q.f.nx],y);
    block(c.b,f,0,q.l,-.23,q.h,0,q.t,stone[(i+j)%4]);
  };
  const slab=b.custom==='slab'||b.custom==='pad';
  if(slab){
    for(let i=0;i<w-.16;i+=2.85)for(let j=0;j<d-.1;j+=1.48){
      const k=Math.round(7*i+3*j),l=Math.min(w-.02-i,2.81);
      if(l<.135||k%13===0)continue;
      const t=Math.min(d-.026-j,1.458);
      if(t>.12)put({f:faces[0],u:i,depth:-j-t,l,t,h:.08+.016*(k%4)},k,0);
    }
    return;
  }
  for(const [j,f]of faces.entries()){
    const n=Math.round(f.length/2.41),l=f.length/n;
    for(let i=0;i<n;i++){
      const k=i*3+j*7+1;
      if((k%13<3||k%17>14)&&i>0&&i<n-1)continue;
      put({f,u:i*l,depth:-.38,l:l-.043,t:.45,h:.14+.054*(k%5)},i,j);
    }
  }
  if(row){
    const f=faces[0];
    for(let i=0;i<24;i++){
      if(i%9===0)continue;
      put({f,u:i*w/24,depth:-d*.32,l:w/24-.076,t:1.44,h:.27+.026*(i%4)},i,5);
      if(i%2===0)put({f,u:i*w/24+.068,depth:-d*.78,l:.41,t:.43,h:.52+.171*(i%5)},i,0);
    }
  }else{
    const f=faces[0];
    for(const [i,r]of [[4.34,-3.65],[9.6,-6.54],[13.79,-4.89],[16.8,-2.74]].entries())
      put({f,u:r[0],depth:r[1],l:1.48,t:.45,h:.22},i,1);
  }
}

// The surviving arched store on the west side of the road.
function hangar(c,b) {
  const {faces,bottom,w,d,h}=frame(c,b),f=faces[0],p=f.point;
  const foot=.68,rad=d/2;
  const arc=(i,x)=>{
    const a=Math.PI*i/14;
    return p(x,foot+(h+2.31-foot)*Math.sin(a),-rad+rad*Math.cos(a));
  };
  const red=[col('#834535'),col('#915246'),col('#955142'),col('#9e5a43')];
  for(let j=0;j<14;j++){
    const y=j*1.51;
    c.slate.quad(arc(j,0),arc(j,w),arc(j+1,w),arc(j+1,0),red[j%4],
      [[0,y],[w/2.07,y],[w/2.07,y+1.51],[0,y+1.51]]);
    for(const x of [0,w]){
      c.b.face(p(x,foot,-rad),arc(j,x),arc(j+1,x),col('#938477'));
      beam(c.detail,arc(j,x),arc(j+1,x),.149,.11,dark);
    }
  }
  for(const g of faces)skin(c.plaster,g,0,g.length,bottom,foot,0,ash);
  for(const k of [1,3]){
    const g=faces[k],m=g.length/2;
    for(const j of [-1,1]){
      const centre=m+j*1.23;
      skin(c.slate,g,centre-1.21,centre+1.21,.148,4.24,.068,col(k===1?'#776453':'#766b62'),1.76,2.28);
      for(const v of [.33,3.96])beam(c.detail,g.point(centre-1.21,v,.092),g.point(centre+1.21,v,.092),.087,.092,dark);
      beam(c.detail,g.point(m,.48,.083),g.point(m+2.39*j,3.9,.083),.082,.085,iron);
    }
    block(c.b,g,m-2.55,m+2.55,4.25,4.38,.02,.23,dark);
  }
}

function turningLoop(c,b) {
  const {faces,bottom,w,d,h}=frame(c,b);
  for(const [i,f]of faces.entries()){
    const L=f.length;
    skin(c.plaster,f,0,L,bottom,.46,0,ash);
    skin(c.brick,f,0,L,.46,h,0,col('#ac9983'),3.28,2.73);
    if(i%2===0){
      for(let j=1;j<=9;j++){
        const m=j*L/10;
        if(i===2&&j>6)continue;
        block(c.b,f,m-.84,m+.84,1.13,2.86,.008,.077,dark);
        plane(c.detail,f,m-.77,m+.77,1.23,2.77,.083,j%3===0?wood:col('#5b676a'));
        for(const r of [-.26,.26])plane(c.fine,f,m+r-.027,m+r+.027,1.22,2.78,.096,zinc);
      }
    }else{
      const mid=L/2;
      skin(c.boards,f,mid-2.06,mid+2.06,.16,3.55,.058,dark,1.79,2.8);
      block(c.detail,f,mid-.045,mid+.045,.21,3.59,.062,.141,wood);
    }
  }
  const f=faces[0],p=f.point,m=-d/2;
  for(let i=0;i<=12;i++){
    const x=i*w/12;
    for(const v of [.21,-d-.21])beam(c.b,p(x,h,v),p(x,h+1.71,m),.121,.161,wood);
  }
  for(const v of [.21,-d-.21]){
    c.slate.quad(p(-.25,h,v),p(w*.69,h,v),p(w*.69,h+1.71,m),p(-.25,h+1.71,m),iron,
      [[0,0],[7,0],[7,2],[0,2]]);
    for(let j=0;j<4;j++){
      const y=(j+1)/5;
      beam(c.b,p(w*.69,h+1.71*y,v+(m-v)*y),p(w,h+1.71*y,v+(m-v)*y),.13,.09,ash);
    }
  }
  c.boards.face(p(0,h,0),p(0,h,-d),p(0,h+1.71,m),wood,[[0,0],[0,4],[.77,2]]);
  const stacks=[
    [188.4,174.2],[187.5,176.5],[190.1,177.7],[193.4,178.45],
    [185.76,179.07],[188.59,179.58],[191.23,181.2],[194.05,181.74],
    [183.87,182.94],[186.57,182.1],[189.15,183.38],[192.26,184.58],[194.77,185.11],
    [183.06,185.76],[185.77,185.39],[188.26,186.71],[190.72,187.24],[193.33,188.46],
    [181.82,188.01],[184.48,188.97],[187.93,189.35],[190.66,190.07],[187.67,192.39],
  ];
  for(const [j,[u,v]]of stacks.entries()){
    const a=xz(u,v),y=c.at(...a),g=wallFrame(a,xz(u+1.9,v+.45),y);
    block(c.detail,g,-.63,.63,-.14,.76,-.86,.86,j%3===0?ash:wood);
    block(c.detail,g,-.72,.72,.761,.862,-.94,.94,pale);
    plane(c.fine,g,-.47,.47,.39,.46,.87,dark);
  }
}

const ca=Math.cos(39*Math.PI/180),sa=Math.sin(39*Math.PI/180);
function xz(u,v) {
  return [-22273.38+ca*u+sa*v,7753.89-sa*u+ca*v];
}

function churchyard(cell) {
  // The old church burned down in the late 2000s. These slabs and the scarred birch
  // are still visible in https://uralstalker.com/wp-content/uploads/2018/05/DSCN4524.jpg
  const c=cell(...xz(-64,-80)),tone=col('#c6c1ae');
  for(const [j,[u,v,a,h]]of [
    [-67.01,-76.12,.29,.56],[-65.7,-75.71,.56,.26],[-64.19,-76.44,-.28,.49],
    [-61.36,-78.92,1.08,.74],[-60.63,-85.24,-.83,.61],[-60.06,-86.31,1.74,.32],
    [-71.41,-87.37,2.1,.52],[-82.66,-90.13,-.36,.74],[-89.39,-88.14,.67,.29]
  ].entries()){
    const q=xz(u,v),y=c.at(...q),f=wallFrame(q,xz(u+Math.cos(a),v+Math.sin(a)),y);
    const p=f.point,t=j%2?.29:-.12;
    block(c.b,f,-.72,.72,-.23,.157,-.22,.28,ash);
    for(const dz of [-.12,.13]){
      c.detail.quad(p(-.69,.051,dz),p(.69,.051,dz),p(.69,h,t+dz),p(-.69,h,t+dz),tone);
    }
    c.detail.quad(p(-.69,h,t-.12),p(.68,h,t-.12),p(.68,h,t+.13),p(-.69,h,t+.13),pale);
    for(const x of [-.69,.69]){
      c.detail.quad(p(x,.051,-.12),p(x,.051,.13),p(x,h,t+.13),p(x,h,t-.12),tone);
    }
  }
  // Remnant of a wooden play slide on the lawn at the west end of the club.
  const start=xz(-49.34,-30.77),f=wallFrame(start,xz(-48.26,-30.19),c.at(...start));
  const p=f.point;
  for(const z of [-.47,.47]){
    for(const u of [-.39,.39])beam(c.detail,p(u,-.51,z),p(u,1.83,z),.093,.11,wood);
    beam(c.detail,p(-1.66,-.11,z),p(-.39,1.23,z),.083,.097,wood);
    beam(c.detail,p(.39,1.36,z),p(3.01,.16,z),.117,.132,wood);
    beam(c.detail,p(-.39,1.78,z),p(.39,1.78,z),.075,.075,wood);
  }
  block(c.detail,f,-.43,.44,1.12,1.23,-.48,.48,wood);
  c.detail.quad(p(.43,1.226,-.411),p(.43,1.226,.411),p(3.02,.08,.411),p(3.02,.08,-.411),zinc);
  for(let i=0;i<5;i++){
    const u=-1.56+.24*i;
    block(c.detail,f,u,u+.229,.109+.211*i,.161+.211*i,-.5,.5,wood);
  }
}

function streetWires(cell) {
  const poles=[[-84,-.81],[-39.1,-3.71],[1.17,-4.15],[42.31,-2.72],[87.88,-2.2]];
  const top=[],concrete=col('#aaa591');
  for(const [i,[u,v]]of poles.entries()){
    const q=xz(u,v),c=cell(...q),y=c.at(...q),f=wallFrame(q,xz(u+1,v),y),p=f.point;
    const h=i===2?8.39:7.93;
    beam(c.b,p(0,-.35),p(0,h),.18,.18,concrete);
    beam(c.detail,p(0,.16),p(0,1.61),.22,.216,ash);
    if(i===2){
      beam(c.b,p(.068,.64),p(.764,h-.24),.14,.158,ash);
      beam(c.detail,p(0,h-1.4),p(.712,h-1.4),.054,.061,iron);
    }
    for(const y of [h-.63,h-1.08]){
      beam(c.detail,p(0,y,-.32),p(0,y,.32),.053,.068,iron);
      for(const z of [-.28,.28])block(c.fine,f,-.061,.061,y+.026,y+.157,z-.055,z+.056,dark);
    }
    top.push([p(0,h-.51,-.28),p(0,h-.51,.28),p(0,h-.96,-.28),p(0,h-.96,.28)]);
    if(i===0)continue;
    for(let j=0;j<4;j++){
      const a=top[i-1][j],b=top[i][j];
      const sag=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-2.45*t*(1-t),a[2]+(b[2]-a[2])*t];
      for(let n=0;n<6;n++)beam(c.detail,sag(n/6),sag((n+1)/6),.022,.022,iron);
    }
  }
  const c=cell(...xz(4,-18)),q=xz(6.47,-18.39);
  const f=wallFrame(q,xz(1.87,-18.39),c.at(...xz(4.17,-18.39)));
  firewood(c,f,0,4.6,.14,.06,9);
  block(c.detail,f,-.16,4.78,1.413,1.49,-.76,.27,dark);
  for(const x of [.12,1.55,3.22,4.45])block(c.detail,f,x,x+.071,-.17,1.43,.151,.209,wood);
}

export function detail(cell,ground,context,plan) {
  const build={
    clergy,memorial,blue:chudinov,farmstead,awning:store,hangar,loop:turningLoop,
    yard:foundationRemains,apse:trinity,slab:foundationRemains,pad:foundationRemains,
  };
  for(const b of plan.buildings){
    if(b.custom)build[b.custom](cell(...centre(b.p)),b);
  }
  for(const [i,[kind,points,h,paint]]of plan.fences.entries()){
    if(kind!=='custom')continue;
    const c=cell(...centre(points));
    if(h>.9)whiteFence(c,points);
    else grave(c,points,h,paint,i);
  }
  churchyard(cell);
  streetWires(cell);
}
