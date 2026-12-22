// 50 лет ВЛКСМ, 2/3. Архивная съёмка Google, май 2019, камера
// _Xrnd-0DSnuZ_Qk7vCn4vw. Двенадцать осей слева от эркера, жёлтые
// вставки и открытое крыльцо. Положение дорожек и ограды оценено по фото.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint,surface,xz,pad} from './newtown_forms.js';
import {newtownPane} from './newtown_faces.js';

const pale=paint('#dedbcf'),honey=paint('#c99758'),red=paint('#894d3f');
const bronze=paint('#733134'),yellow=paint('#d3a853'),concrete=paint('#9e9a91');

export function patternedBrick(c,f,u,y,width,height) {
  const b=c.b,r=width/2;
  // Gold courses along the window heads and nested rectangles below the sill.
  if(y>7.5){
    const top=y+height;
    surface(c.brick,f,u-r-.21,u+r+.21,top+.097,top+.366,.043,honey);
    for(const side of [-1,1]){
      const x=u+side*(r+.154);
      surface(c.brick,f,x-.079,x+.079,top-.197,top+.112,.044,honey);
    }
    surface(c.brick,f,u-r+.09,u+r-.09,y-1.508,y-.39,.039,honey);
    surface(c.brick,f,u-r+.342,u+r-.342,y-1.307,y-.591,.046,'#a36348');
    surface(c.brick,f,u-.184,u+.184,y-1.063,y-.835,.053,honey);
  }
  plane(b,f,u-r-.13,u+r+.13,y+height+.013,y+height+.095,.052,red);
}

function fence(c,f,labels,u0,u1,v) {
  const n=Math.ceil((u1-u0)/3.63),step=(u1-u0)/n;
  const p=(u,h,v0=v)=>{
    const [x,z]=xz(f.point(u,0,v0));
    return [x,c.at(x,z)+h,z];
  };
  for(let i=0;i<=n;i++){
    const l=u0+i*step,r=l+step;
    beam(c.b,p(l,-.08),p(l,1.703),.071,.071,bronze);
    if(i<n){
      for(const h of [.16,1.45])beam(c.b,p(l,h),p(r,h),.031,.033,bronze);
      const w={point:(s,h,d)=>p(s,h,d+v)};
      labels.print(w,'fence5',l,r,.065,1.608,0);
    }
  }
  c.collision.insert([[[u0,v-.042],[u1,v-.042],[u1,v+.042],[u0,v+.042]].map(([u,v])=>xz(f.point(u,0,v)))]);
}

function yard(c,f,labels) {
  const plot=(l,r,v,w)=>[[l,v],[r,v],[r,w],[l,w]].map(([u,d])=>xz(f.point(u,0,d)));
  pad(c,plot(-3.08,3.08,.16,18.55),'#928f86',.076);
  pad(c,plot(-10.6,14.25,18.55,20.47),'#938e83',.076);
  for(const s of [-1,1]){
    const low=s<0?-12:3.08,high=s<0?-3.08:27;
    pad(c,plot(low,high,8.24,10.42),'#9b968b',.076);
    fence(c,f,labels,low,high,17.45);
    const count=s<0?1:3;
    for(let i=0;i<count;i++){
      const start=3.9+i*7.17,end=start+6.54;
      const v=11.32,w=15.34;
      const p=(u,d,h)=>{
        const [x,z]=xz(f.point(s*u,0,d));
        return [x,c.at(x,z)+h,z];
      };
      pad(c,plot(s*start,s*end,v,w),'#79704e',.042);
      for(const d of [v,w])for(let j=0;j<3;j++)
        beam(c.b,p(start+j*2.18,d,.052),p(start+j*2.18+2.18,d,.052),.115,.141,pale);
      for(const x of [start,end])beam(c.b,p(x,v,.052),p(x,w,.052),.115,.141,pale);
      c.detail(b=>{
        for(let j=0;j<14;j++){
          const [x,y,z]=p(start+.219+.46*j,v+.265+2.9*Math.sin(j*7.43)**2,.048);
          shell(b,x,z,y,y+.189,.182,.117,paint(j%2?'#527139':'#6b793e'),5);
          shell(b,x,z,y+.17,y+.245,.093,.056,paint(['#ebe6cf','#a74d59','#e6b668'][j%3]),5);
        }
      });
    }
  }
}

export function schoolFive(c,site,walls,base,labels) {
  const ring=site.outline,b=c.b;
  const f=wallFrame(ring[8],ring[18],base),centre=f.length/2;
  const coord={point:(s,h,v)=>f.point(s+centre,h,v)};
  const panel=(i,y)=>[ring[i][0],base+y,ring[i][1]];
  // The surveyed arc is the upper floor. At ground level the chord is the
  // recessed entrance and the four columns are separate collision solids.
  for(let j=8;j<18;j++){
    const edge=walls[j],w=edge.length;
    surface(c.brick,edge,0,w,3.28,site.eave,0,site.wall);
    block(b,edge,-.019,w+.019,3.21,3.35,-.039,.045,honey);
    block(b,edge,0,w,site.eave-.177,site.eave+.023,-.021,.125,red);
    b.face(coord.point(0,3.242,0),panel(j,3.242),panel(j+1,3.242),concrete);
    const left=j%2===1;
    if(j<9||j>16)continue;
    const l=left?.762:.011,r=left?w-.011:w-.762;
    plane(b,edge,l-.058,r+.058,4.35,10.294,.032,pale);
    newtownPane(c.panes,edge,l+.036,r-.036,4.45,7.06,.056,13*j,'hall');
    newtownPane(c.panes,edge,l+.036,r-.036,7.14,10.18,.056,13*j+1,'hall');
    for(const y of [5.36,6.87,8.62])
      plane(b,edge,l,r,y-.033,y+.033,.087,pale);
    for(const side of [l,r])block(b,edge,side-.044,side+.044,4.34,10.29,.022,.094,pale);
    if(j===9||j===16){
      const u=left?0:r+.07;
      surface(c.brick,edge,u,u+.623,4.24,10.27,.061,honey);
    }
  }
  for(const j of [9,12,14,17]){
    const [x,z]=ring[j],h=c.at(x,z);
    shell(b,x,z,h-.12,base+3.237,.343,.343,yellow,12);
    for(const dh of [.82,3.15])shell(b,x,z,base+dh-.08,base+dh+.074,.379,.394,honey,12);
    shell(b,x,z,h-.12,base+.749,.419,.419,red,12);
    c.collision.insert([[[x-.34,z-.34],[x+.34,z-.34],[x+.34,z+.34],[x-.34,z+.34]]]);
  }
  const level=.63,D=3.18;
  block(b,coord,-4.5,4.5,-.32,level,.021,D,concrete);
  const step=(level-(c.at(...xz(coord.point(0,0,D+.99)))-base+.085))/3;
  for(let j=0;j<3;j++){
    const h=level-step*j,d=D+.33*j;
    block(b,coord,-3.23,3.23,-.35,h,d,d+.33,concrete);
    block(b,coord,-3.18,3.18,h-.033,h+.004,d+.298,d+.341,pale);
  }
  c.collision.flight?.(f,centre-3.23,centre+3.23,D+.33,.33,level,step,3);
  for(const s of [-1,1]){
    for(const v of [.26,1.66,3.083])beam(b,coord.point(s*4.36,level,v),coord.point(s*4.36,level+.925,v),.045,.05,bronze);
    for(const h of [.22,.91]){
      beam(b,coord.point(s*4.36,level+h,.25),coord.point(s*4.36,level+h,D),.045,.046,bronze);
      beam(b,coord.point(s*4.36,level+h,D),coord.point(s*3.17,level+h,D),.045,.046,bronze);
      beam(b,coord.point(s*3.17,level+h,D),coord.point(s*3.17,level+h-3*step,D+.99),.045,.047,bronze);
    }
    for(const v of [0,.99])beam(b,coord.point(s*3.17,level-v*step/.33,D+v),coord.point(s*3.17,level+.939-v*step/.33,D+v),.045,.048,bronze);
  }
  block(b,coord,-2.42,2.42,level,3.18,.005,.068,red);
  for(let j=0;j<4;j++){
    const a=-2.21+j*1.105;
    newtownPane(c.panes,f,a+centre+.037,a+centre+1.06,level+.25,2.94,.078,j,'entry');
    block(b,coord,a-.038,a+.038,level,2.937,.061,.144,bronze);
  }
  for(const x of [-.108,.108])beam(b,coord.point(x,1.39,.169),coord.point(x,1.93,.169),.031,.034,pale);
  labels.print(f,'school5',centre-1.72,centre+1.72,2.76,3.175,.18);
  yard(c,coord,labels);
  southLoggia(c,site,walls,base,labels);
}

// Прямоугольный южный выступ. На фото школы (паспорт 24540) под
// высоким остеклением три лестницы. Двери стоят на шесть метров
// глубже наружной линии опор, восточное полукруглое крыльцо отдельно.
function southLoggia(c,site,walls,base,labels){
  const {b}=c,ring=site.outline,f=wallFrame(ring[20],ring[23],base);
  const L=f.length,bay=L/3,depth=(walls[20].length+walls[22].length)*.5;
  const soffit=3.732,sill=4.775,head=10.438;
  const steel=paint('#523735'),slab=paint('#888076'),cream=paint('#dfd0ac');
  const p=f.point;
  for(const i of [20,21,22]){
    const panel=walls[i];
    surface(c.brick,panel,0,panel.length,soffit,site.eave,.009,'#a25f46');
    block(b,panel,-.028,panel.length+.028,soffit,soffit+.414,-.034,.112,cream);
    block(b,panel,-.036,panel.length+.036,soffit+.389,soffit+.477,-.059,.153,honey);
    block(b,panel,-.04,panel.length+.04,site.eave-.29,site.eave-.117,-.043,.126,red);
    if(i===21){
      const pane=panel.length/6;
      for(let n=0;n<6;n++){
        const u=(n+.5)*pane,l=u-1.024,r=u+1.024;
        surface(c.brick,panel,l-.37,r+.37,sill-.239,head+.14,.023,honey);
        block(b,panel,l-.107,r+.107,sill-.098,head+.092,.021,.092,pale);
        for(let row=0;row<6;row++){
          const y=sill+row*(head-sill)/6;
          newtownPane(c.panes,panel,l,r,y,y+(head-sill)/6-.046,.104,17*n+row,'hall');
        }
        block(b,panel,u-.032,u+.032,sill,head,.108,.167,pale);
        block(b,panel,l-.13,r+.13,sill-.151,sill-.067,.038,.224,concrete);
      }
    }
    for(const h of [site.eave+.23,site.eave+.553])
      beam(b,panel.point(0,h,-.17),panel.point(panel.length,h,-.17),.036,.032,steel);
    for(let x=.41;x<panel.length;x+=1.42)
      beam(b,panel.point(x,site.eave-.1,-.17),panel.point(x,site.eave+.57,-.17),.029,.034,steel);
  }
  block(b,f,0,L,soffit-.082,soffit,-.041,depth,cream);
  surface(c.brick,f,0,L,-.49,soffit-.07,.014,'#96503e');
  for(let i=0;i<=3;i++){
    const u=i===0?.418:i===3?L-.418:i*bay;
    block(b,f,u-.332,u+.332,-.57,soffit,depth-.785,depth-.085,yellow);
    block(b,f,u-.373,u+.373,-.59,.81,depth-.819,depth-.056,red);
    block(b,f,u-.349,u+.349,.787,.924,depth-.796,depth-.069,honey);
    c.collision.insert([[[u-.346,depth-.831],[u+.346,depth-.831],[u+.346,depth-.041],[u-.346,depth-.041]].map(([x,d])=>xz(p(x,0,d)))]);
  }
  const y=.773,d=depth-.32,t=.345;
  for(let i=0;i<3;i++){
    const u=(i+.5)*bay,l=u-2.744,r=u+2.744;
    const low=c.at(...xz(p(u,0,d+4*t)))-base;
    const rise=(y-low-.084)/4;
    block(b,f,l,r,Math.min(low-.44,-.39),y,.021,d,slab);
    for(let j=0;j<4;j++){
      const h=y-j*rise,v=d+j*t;
      block(b,f,l,r,Math.min(low-.45,-.4),h,v,v+t,concrete);
      block(b,f,l+.02,r-.02,h-.066,h+.008,v+t-.064,v+t+.006,j===0||j===3?yellow:slab);
    }
    c.collision.flight?.(f,l,r,d+t,t,y,rise,4);
    block(b,f,u-1.783,u+1.783,y,3.18,.02,.119,cream);
    for(const side of [-1,1]){
      const x=u+side*.823;
      block(b,f,x-.81,x+.81,y+.014,3.062,.107,.174,steel);
      const handle=u+.145*side;
      beam(b,p(handle,y+.79,.234),p(handle,y+1.361,.234),.036,.038,pale);
      for(const h of [.812,1.342])beam(b,p(handle,y+h,.136),p(handle,y+h,.247),.036,.035,pale);
      const w=u+side*2.74;
      for(const k of [.38,1.02]){
        beam(b,p(w,y+k,3.07),p(w,y+k,d),.039,.042,bronze);
        beam(b,p(w,y+k,d),p(w,y+k-4*rise,d+4*t),.039,.042,bronze);
      }
      for(const v of [3.08,d,d+4*t-.025]){
        const h=y-Math.max(0,v-d)*rise/t;
        beam(b,p(w,h-.025,v),p(w,h+1.055,v),.035,.036,bronze);
      }
    }
    block(b,f,u-.519,u+.519,soffit-.186,soffit-.07,2.853,3.142,pale);
  }
  labels.print(f,'school5',L*.5-1.41,L*.5+1.41,3.179,3.551,.181);
}
