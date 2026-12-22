import { paint, tone, solid, frames, light, entry, plaque, gable, shaft, drain, pad, mix, atHeight } from './newtown_forms.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';

// u increases towards the left as seen from the street, v goes into the lot.
export function lotFrame(x,z,w,d,az){
  const a=az*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const p=(u,v)=>[x+c*(u-w/2)-s*(v-d/2),z+s*(u-w/2)+c*(v-d/2)];
  p.rect=(l,t,r,b)=>[p(l,t),p(r,t),p(r,b),p(l,b)];
  return p;
}
function bay(p,u,r){
  return Array.from({length:7},(_,k)=>p(u-r*Math.cos(Math.PI*k/6),-r*Math.sin(Math.PI*k/6)));
}
export function outline({p,name,w,d}){
  const wing=(a,b,r)=>[p(0,0),p(a,0),p(a,-r),p(b,-r),p(b,0),p(w,0),p(w,d),p(0,d)];
  if(name==='E4')return [p(0,0),...bay(p,11.3,3.15),p(w,0),p(w,d),p(0,d)];
  if(name==='E11')return [p(0,0),p(3.5,0),p(3.5,-5.12),p(10.4,-5.12),p(10.4,-2.14),p(12.75,-2.14),p(12.75,0),p(16.75,0),p(16.75,d),p(0,d)];
  if(name==='E2')return wing(7.6,11.65,1.12);
  if(name==='P2')return wing(5.4,15.21,3.14);
  if(name==='E15')return wing(10.25,18.89,3.92);
  if(name==='E19')return wing(5.32,10,1.6);
  if(name==='E10'||name==='E12')return wing(8.36,10.74,1.05);
  if(['P8','P10','P12'].includes(name))return [p(0,2),p(w*.48,2),p(w*.48,0),p(w,0),p(w,d),p(0,d)];
  if(name==='P14')return [p(0,0),p(w,0),p(w,d-2.75),p(w-4.13,d-2.75),p(w-4.13,d),p(0,d)];
  return p.rect(0,0,w,d);
}
const timber='#ae6d44', dark='#4e3830', cocoa='#563d3b', steel='#53555a', cream='#f0e5cd',
  green='#2e665a', red='#953f38', yellow='#dbb881', butter='#ddc7a5', brick='#ac5741';
const glass=paint('#435561'),white=paint('#ebe7dc');
function lightAt(c,f,u,y,w=1.44,h=1.48,n=2,trim=cream,d=0,m=false){
  light(c,f,u,y,w,h,n,Math.round(u*1.6+y),trim,d,m);
}
function door(c,f,u,y=.47,col=dark,hood=false,glazed=false){
  entry(c,f,u,y,1.08,2.16,col,0,hood,glazed);
}
function garage(c,f,u,w,col=dark,h=2.42){
  const l=u-w/2,r=u+w/2,b=c.b,t=.097;
  block(b,f,l-.12,r+.12,.03,h+.145,-.03,.084,paint('#403935'));
  plane(b,f,l,r,t,h,.099,paint(col));
  c.detail(n=>{
    for(let y=.45;y<h-.02;y+=.35)plane(n,f,l,r,y-.017,y+.013,.115,tone(col,.63));
    block(n,f,u-.23,u+.23,.73,.77,.12,.164,paint('#373837'));
  });
}
function deckRail(c,f,l,r,y,d,h=.93,col=dark){
  const b=c.b,L=paint(col);
  for(const a of [l,r])block(b,f,a-.055,a+.055,y,y+h,d-.048,d+.048,L);
  block(b,f,l,r,y+h-.062,y+h,d-.057,d+.057,L);
  block(b,f,l,r,y+.063,y+.116,d-.04,d+.04,L);
  c.detail(n=>{
    for(let u=l+.17;u<r-.1;u+=.18)block(n,f,u-.018,u+.018,y+.1,y+h-.052,d-.022,d+.022,L);
  });
}
function arch(c,f,u,y,w,h,trim=cream,d=0){
  const r=w/2,t=y+h-.44;
  lightAt(c,f,u,y,w,h-.44,2,trim,d);
  for(const [v,g,col]of [[r,.008,paint(trim)],[r-.095,.022,glass]]){
    const a=k=>f.point(u+v*Math.cos(k*Math.PI/8),t+(.45*v/r)*Math.sin(k*Math.PI/8),d+.085+g);
    for(let k=0;k<8;k++)c.b.face(f.point(u,t,d+.085+g),a(k),a(k+1),col);
  }
  plane(c.b,f,u-.025,u+.025,t,t+.4,d+.126,paint(trim));
}
function loft(c,f,u,y,w,rise){
  const p=(x,t)=>f.point(u+x,y+t,.095),q=[p(-w/2,0),p(w/2,0),p(w/2,.96),p(0,rise),p(-w/2,.96)];
  c.b.quad(q[0],q[1],q[2],q[4],glass);c.b.face(q[2],q[3],q[4],glass);
  for(let i=0;i<5;i++)beam(c.b,q[i],q[(i+1)%5],.11,.112,paint(dark));
  for(let i=-2;i<=2;i++)beam(c.b,p(i*w/6,0),p(i*w/6,rise-(rise-.96)*Math.abs(i)/3),.054,.052,white);
  beam(c.b,p(-w/2,.86),p(w/2,.86),.048,.046,white);
}
function peak(c,p,Y,w,d,e,h,u,roof,wall,trim=dark,cut=0){
  const t=(x,z,a)=>atHeight(p(x,z),Y+a);
  for(const z of cut?[d]:[0,d])c.b.face(t(0,z,e-.02),t(w,z,e-.02),t(u,z,h),paint(wall));
  if(cut){
    const a=e+(h-e)*cut/u;
    c.b.quad(t(cut,0,e-.022),t(w,0,e-.022),t(u,0,h),t(cut,0,a),paint(wall));
    c.b.face(t(0,2,e-.022),t(cut,2,e-.022),t(cut,2,a),paint(wall));
    c.b.quad(t(cut,0,e-.02),t(cut,2,e-.02),t(cut,2,a),t(cut,0,a),tone(wall,.82));
  }
  const r=t(u,-.48,h+.08),s=t(u,d+.48,h+.08);
  for(const x of [-.41,w+.41]){
    const y=e-.38*(h-e)/Math.max(2,Math.abs(x-u));
    const a=t(x,-.48,y),b=t(x,d+.48,y);
    c.b.quad(a,b,s,r,paint(roof));
    for(const [l,k]of [[a,b],[a,r],[b,s]])beam(c.b,l,k,.15,.17,paint(trim));
    c.detail(n=>{
      for(let z=.19;z<d+.25;z+=.77){
        const q=(z+.48)/(d+.96);
        beam(n,mix(a,b,q),mix(r,s,q),.035,.047,tone(roof,.73));
      }
    });
  }
  beam(c.b,r,s,.19,.144,tone(roof,1.12));
}
function shell(c,l,e,wall,roof,{hip=0,side=1,mat='brick',socle=.48,base='#8f7c6c',peakAt,back=2,end=wall,trim=cream,flanks=true}={}){
  const {p,w,d,y,h}=l,r=p.rect(0,0,w,d);
  const all=solid(c,r,y,e,wall,mat,socle,base),f=all[0];
  if(peakAt)peak(c,p,y,w,d,e,h,peakAt,roof,end,trim);
  else gable(c,r,y,e,h-e,roof,end,side,hip,.44);
  for(let k=0;k<back;k++){
    const b=socle+.83+2.93*k;
    for(const i of [1,2,3]){
      if(!flanks&&i!==2)continue;
      const q=all[i],n=i===2?Math.max(2,Math.round(w/4.35)):Math.max(1,Math.floor(d/4.25));
      for(let j=0;j<n;j++){
        if(i===3&&j===0&&n>=3&&k===0)continue;
        const pos=(j+.55)/(n+.1)*q.length;
        lightAt(c,q,pos,b,i===2?1.64:j===0?.87:1.29,k?1.43:1.39,i===2?3:2,trim,l.name==='P6'?.111:0);
      }
    }
  }
  if(e>=3.25&&w>9){
    for(const q of [all[1],all[3]])drain(c,q,.24,socle,e,paint(steel));
    if(l.name!=='E1')shaft(c,all[2],w*.64,h-2.55,.62,2.86,-1.7,tone(wall,.8));
  }
  return f;
}
function wing(c,l,a,b,r,e,wall,roof,top,hip=0,mat='brick',base=.46){
  const {p,y}=l,poly=p.rect(a,-r,b,.14);
  const [f]=solid(c,poly,y,e,wall,mat,base);
  if(top)gable(c,p.rect(a,-r,b,hip?Math.max(2.4,r):.08),y,e,top-e,roof,wall,1,hip,.27);
  return f;
}
function quoin(c,f,h,col){
  for(const u of [0,f.length-.41]){
    plane(c.b,f,u,u+.41,.52,h,.035,paint(col));
    c.detail(n=>{
      for(let y=.78;y<h;y+=.36)plane(n,f,u,u+.41,y-.022,y,.043,tone(col,.71));
    });
  }
}
function unfinished(c,l){
  const {p,w,d,name,y,h}=l,front=wallFrame(p(0,0),p(w,0),y);
  const blockwork=name==='E9',floor=name==='P18',sunk=name==='E25';
  const band=(a,b,t=.37,H=blockwork?.67:h)=>{
    const f=wallFrame(p(...a),p(...b),y);
    block(c.b,f,0,f.length,-.48,H,-t/2,t/2,paint(sunk?'#978c77':'#b7b1a1'));
    block(c.b,f,-.016,f.length+.016,H-.059,H,-t*.56,t*.56,paint('#cfcbba'));
    if(H>.31){
      const edge=(u,v)=>{const [x,,z]=f.point(u,0,v);return [x,z];};
      c.collision.insert([[edge(0,-t/2),edge(f.length,-t/2),edge(f.length,t/2),edge(0,t/2)]]);
    }
  };
  const pts=name==='P14'?[[0,0],[w,0],[w,d-2.75],[w-4.13,d-2.75],[w-4.13,d],[0,d]]:[[0,0],[w,0],[w,d],[0,d]];
  for(let i=0;i<pts.length;i++)band(pts[i],pts[(i+1)%pts.length]);
  if(floor){
    for(let i=0;i<9;i++)block(c.b,front,.2,w-.21,h-.25,h+.02,-d+.23+1.31*i,-d+1.50+1.31*i,paint(i%2?'#cbcbc4':'#bdb7a9'));
    c.collision.insert([p.rect(0,0,w,d)]);
    band([1.7,d],[1.7,d+2.5],.34,.48);band([1.7,d+2.5],[7,d+2.5],.34,.48);
    pad(c,p.rect(-2,-1,w+1,d+3),'#b19a77');
  }else{
    band([w*.31,0],[w*.31,d]);band([w*.31,d*.5],[w,d*.5]);band([0,d*.7],[w*.31,d*.7]);
    band([0,d*.28],[w*.31,d*.28]);
    if(blockwork||name==='E17'||name==='P14')pad(c,p.rect(-.9,-.83,w+.94,d+1.1),'#b4a087');
  }
  if(!blockwork&&!floor)return;
  // Газоблоки на Ермака, 9 лежат разрозненными рядами и на поддонах.
  if(blockwork){
    for(let k=0;k<4;k++)for(let i=0;i<23;i++){
      const u=.15+.587*i+.29*(k%2);
      if((u>6&&u<8)||(i<5&&k>0)||(i>8&&i<18&&k>1)||(k===3&&i<21))continue;
      block(c.b,front,u,u+.568,.67+.25*k,.9+.25*k,-.192,.19,paint(i%3?'#c8c6b7':'#d1cdbb'));
    }
    for(const i of [1,2,3]){
      const r=frames(p.rect(0,0,w,d),y)[i];
      for(let n=0;n<Math.floor(r.length/1.18);n++)block(c.b,r,1.18*n,1.18*n+1.16,.67,.95+((i+n)%3)*.24,-.19,.19,paint('#cecdbe'));
    }
  }
  for(const [u,v,k]of [[1.5,-1.9,3],[3.8,-2,2],[w-1,-1.73,3]]){
    block(c.b,front,u-.65,u+.65,0,.18,-v-.53,-v+.53,paint('#987a56'));
    for(let j=0;j<k;j++)for(let i=0;i<2;i++)block(c.b,front,u-.59+i*.6,u-.006+i*.6,.18+j*.31,.474+j*.31,-v-.5,-v+.5,paint(j%2?'#b8bbad':'#cec9ba'));
  }
  if(blockwork){
    block(c.b,front,-6.1,-3.7,-.22,2.4,-3.35,2.64,paint('#c1baaa'));
    for(const u of [-5.93,-5.23,-4.59,-3.84])block(c.b,front,u-.034,u+.034,.04,2.32,2.64,2.711,paint('#786755'));
    c.collision.insert([p.rect(-6.1,-2.64,-3.7,3.35)]);
    block(c.b,front,-2.8,-1.52,-.17,1.03,1.08,2.2,paint('#dedcca'));
  }
}
// На снимках двенадцатилетний интервал. В доме №2 вместо двух малых
// фронтонов уже один высокий с пятиугольным витражом. В №3 закрыта лоджия.
function firstHouses(c,l){
  const {p,w,y,name}=l;
  if(name==='E2'){
    const wall='#b7aea1',f=shell(c,l,6.46,wall,'#874c45',{mat:'plaster',peakAt:8.58,trim:'#eee8d9'});
    for(const u of [1.99,4.36]){
      lightAt(c,f,u,1.41,1.94,1.59,3);lightAt(c,f,u,4.48,1.94,1.59,3);
    }
    for(const u of [14.71,16.82])lightAt(c,f,u,4.39,1.52,1.56);
    garage(c,f,15.87,3.55,'#625449');
    lightAt(c,f,6.45,4.68,.89,1.17,1);
    const q=wing(c,l,7.6,11.65,1.12,6.23,wall,cocoa,null,0,'plaster');
    door(c,q,1.95,.35,dark,false,true);
    for(const a of [.61,3.43])lightAt(c,q,a,.89,.6,1.69,1);
    lightAt(c,q,2,3.87,3.02,2.04,3,cream,0,true);
    gable(c,p.rect(7.27,-1.52,11.98,.63),y,6.19,.71,cocoa,wall,0,1.08,.25);
    loft(c,f,9.79,6.68,4.58,2.14);
    return;
  }
  if(name==='E3'){
    const f=shell(c,l,6.19,yellow,'#543c38',{peakAt:5.1,trim:dark,base:'#846451'});
    for(const z of [1.34,4.49])lightAt(c,f,2.22,z,1.53,1.59,2,dark);
    garage(c,f,11.51,3.52,'#634833');
    door(c,f,5.69,.61,dark,false,true);
    lightAt(c,f,7.81,1.18,1.13,1.68,1,dark);
    lightAt(c,f,6.75,4.21,4.27,1.78,6,dark,0,true);
    const q=(u,t)=>f.point(u,t,.088),a=q(9.49,4.09),b=q(13.31,4.09),r=q(13.31,5.45),s=q(9.49,6.61);
    c.b.quad(a,b,r,s,glass);
    for(const [u,v]of [[a,b],[b,r],[r,s],[s,a]])beam(c.b,u,v,.124,.127,paint(dark));
    for(const k of [.25,.5,.75])beam(c.b,mix(a,b,k),mix(s,r,k),.078,.086,paint(dark));
    beam(c.b,q(9.49,5.18),q(13.31,5.18),.076,.085,paint(dark));
    for(const u of [4.07,6.49])lightAt(c,f,u,7,.48,1,1,dark);
    block(c.b,f,4.47,9.17,3.42,3.63,.03,.79,paint('#ae8859'));
    return;
  }
  if(name==='E4'){
    const wall='#ddd7c4',roof='#354535',f=shell(c,l,6.84,wall,roof,{hip:5.2,side:0,mat:'plaster',socle:.52});
    const pts=bay(p,11.3,3.15),q=solid(c,pts,y,7.03,wall,'plaster',.5);
    const apex=atHeight(p(11.3,-.47),y+9.45);
    for(let i=0;i<6;i++){
      const a=atHeight(pts[i],y+7.04),b=atHeight(pts[i+1],y+7.04);
      c.b.face(a,b,apex,tone(roof,i%2?.89:1.05));beam(c.b,a,b,.139,.154,white);
      beam(c.b,a,apex,.065,.059,paint('#53654f'));
      if(i===0||i===5)continue;
      const b0=q[i];lightAt(c,b0,b0.length/2,1.22,1.16,1.74,1);
      arch(c,b0,b0.length/2,4.31,1.13,2.02);
    }
    for(const u of [1.6,4.22,6.83]){
      arch(c,f,u,.86,2.02,2.33,'#f4e4cf');
      lightAt(c,f,u,4.45,2,1.64,2);
    }
    for(const u of [.32,2.88,5.49,7.98])block(c.brick,f,u-.174,u+.174,.45,6.77,.14,1.52,paint('#d2a07d'));
    block(c.b,f,.089,8.17,3.52,3.75,.04,1.63,paint('#dab191'));
    deckRail(c,f,.24,8,3.74,1.55,.94,'#564841');
    for(const u of [1.59,4.19,6.74]){
      for(let i=0;i<10;i++){
        const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
        const t=(r,k)=>f.point(u+Math.cos(k)*r,2.37+Math.sin(k)*r*.78,1.56);
        c.b.quad(t(1.11,a),t(1.33,a),t(1.33,b),t(1.11,b),paint('#ddae8b'));
      }
    }
    lightAt(c,f,16.41,4.28,2.78,1.76,4,'#b49b7a',0,true);
    lightAt(c,f,16.45,1.24,2.29,1.57,3);
    shaft(c,f,14.81,6.33,.56,3.95,-1.38,'#d4c7b2');
    const west=wallFrame(p(0,l.d),p(0,0),y);
    door(c,west,6.69,.5,dark,true,true);
    return;
  }
  // Отдельная низкая постройка в западной части того же двора.
  const f=shell(c,l,3.05,'#cfa77b','#74493e',{side:0,socle:.32,back:1});
  door(c,f,2.21,.33,dark,false);
  lightAt(c,f,5.9,1.14,2.28,1.27,3);
}
function eastPair(c,l){
  const whiteHouse=l.name==='E12',wall=whiteHouse?'#e5e0d6':'#ae5742',roof=whiteHouse?'#404953':cocoa;
  const f=shell(c,l,4.11,wall,roof,{back:1,mat:whiteHouse?'plaster':'brick',socle:.82,base:'#915242',peakAt:8.14,end:whiteHouse?'#978776':wall,trim:whiteHouse?cream:dark});
  const q=wing(c,l,8.36,10.74,1.05,3.73,wall,roof,4.25,1.01,whiteHouse?'plaster':'brick',.8);
  lightAt(c,q,1.19,1.54,1,1.91,1,whiteHouse?cream:dark,0,true);
  if(whiteHouse){
    lightAt(c,f,2.56,1.52,3.14,1.39,3);
    lightAt(c,f,13.62,1.67,2.08,1.37,2);door(c,f,6.08,.91,'#383639');
    c.detail(n=>{
      for(let i=1;i<11;i++){
        const u=i*1.46,top=8.08-Math.abs(8.14-u)*.51;
        if(top>4.15)plane(n,f,u,u+.029,4.1,top,.032,paint('#766958'));
      }
    });
  }else{
    quoin(c,f,4.1,'#cd845d');garage(c,f,2.62,3.17,'#644235');
    door(c,f,6.05,.82,dark,true);
    for(const u of [6.76,8.15,9.54])lightAt(c,f,u,4.61,.96,2.04,1,dark,0,true);
    plane(c.b,f,7.84,8.44,7.59,8.01,.041,paint(dark));
    plaque(c,f,.95,3.24,.06,'10',.61,.46);
  }
}
function amber(c,l){
  // Высокая щипцовая часть справа и пологая пристройка над гаражом.
  // На №11 окно узкого торца выходит из Т-образного выступа в пять метров.
  const t=l.name==='E11',wall=t?'#bf8f57':'#ae825b',roof='#563637';
  const {p,y,d}=l,core=t?10.36:9.16,w=t?16.75:l.w;
  const f=shell(c,{...l,w:core},6.45,wall,roof,{trim:t?cream:dark,peakAt:t?6.88:4.65,flanks:false});
  const front=wallFrame(p(0,d),p(0,0),y);
  for(const u of [.22,.69])for(const h of [1.36,4.53])lightAt(c,front,u*d,h,1.37,1.44,2,t?cream:dark);
  const wingTop=t?6.56:4.22,poly=p.rect(core,0,w,d),a=solid(c,poly,y,3.17,wall,'brick',.36);
  for(const v of [0,d])c.b.face(atHeight(p(core,v),y+3.13),atHeight(p(w,v),y+3.13),atHeight(p(core,v),y+wingTop),paint(wall));
  const at=(x,z,h)=>atHeight(p(x,z),y+h),offset=t?.36:1.46;
  const A=at(core-.21,-offset,wingTop+.21),B=at(w+.32,-offset,3.13);
  c.b.quad(A,B,at(w+.32,d+.42,3.13),at(core-.21,d+.42,wingTop+.21),paint(roof));
  beam(c.b,A,B,.139,.156,paint(dark));
  garage(c,a[0],t?4.36:2.08,3.21,'#51372c');
  lightAt(c,a[1],d*.57,1.42,1.51,1.21);
  if(t){
    const q=wing(c,l,3.5,10.4,5.12,6.83,wall,roof,9.58,0);
    lightAt(c,q,3.54,1.34,1.31,1.48);
    lightAt(c,q,3.54,4.46,1.58,1.62);
    lightAt(c,q,3.54,7.32,.73,1.06,1);
    for(const u of [.15,q.length-.15])plane(c.b,q,u-.11,u+.11,.51,6.84,.056,paint('#794731'));
    const flank=wallFrame(p(3.5,0),p(3.5,-5.12),y);
    door(c,flank,2.13,.58,dark,true);
    const k=wing(c,l,10.39,12.75,2.14,3.16,wall,roof,null);
    lightAt(c,k,1.17,1.37,1.87,1.44,3);
    c.b.quad(at(10.36,-2.37,3.95),at(12.96,-2.37,3.17),at(12.96,.14,3.17),at(10.36,.14,3.95),paint(roof));
    lightAt(c,a[0],1.22,4.16,1.16,1.17);
    lightAt(c,f,1.48,1.44,1.21,1.46);
    return;
  }
  for(const t of [1.29,4.21])lightAt(c,f,2.99,t,2.39,2.04,3,dark,0,true);
  lightAt(c,f,7.27,4.81,1.54,1.19,2,dark);
  door(c,f,7.42,.48,dark,false,true);
  gable(c,p.rect(5.69,-1.61,9.31,1.5),y,3.23,.8,roof,wall,1,0,.21);
  for(const u of [5.73,9.3])block(c.brick,f,u-.16,u+.16,.02,3.24,1.39,1.69,paint(yellow));
}
function newBrick(c,l){
  const high=l.name==='E6',f=shell(c,l,6.78,'#a6533c',high?'#a83e36':'#456455',{peakAt:high?8.62:8.27,trim:'#d4c7ad',base:'#835844'});
  for(const u of [2.25,5.61,10.2,14.07]){
    const wide=u<3||u>13;
    lightAt(c,f,u,4.48,wide?2.15:1.05,1.61,wide?3:1);
    if(u<12&&(!high||u<9))lightAt(c,f,u,1.31,wide?2.06:1.08,1.63,wide?3:1);
  }
  door(c,f,high?10.93:7.9,.6,dark,true);
  garage(c,f,14.04,3.21,'#694537',2.51);
  if(high)arch(c,f,8.62,7.23,1.68,1.84);
  else lightAt(c,f,8.27,7.09,1.05,1.13,1);
  for(const y of [3.7,6.53])plane(c.b,f,.1,l.w-.1,y,y+.087,.026,paint('#c97852'));
}
function north(c,l){
  const {p,w,y,name}=l;
  if(name==='E15'){
    const f=shell(c,l,7.02,yellow,'#623c36',{trim:dark,peakAt:9.49});
    quoin(c,f,7.02,'#865134');
    for(const a of [3.52,8.6,14.48]){
      lightAt(c,f,a,4.52,2.34,1.67,3,dark);
      for(const h of [4.28,6.26])block(c.b,f,a-1.4,a+1.4,h,h+.15,0,.17,paint('#825134'));
    }
    for(const a of [3.52,7.21])lightAt(c,f,a,1.27,2.26,1.8,3,dark);
    for(const a of [8.17,10.81])lightAt(c,f,a,7.64,1.8,1.39,2,dark);
    const g=wing(c,l,10.25,18.89,3.92,3.53,yellow,'#713c37',5.15,3.74);
    garage(c,g,5.39,3.75,'#51342a',2.58);door(c,g,1.46,.44,dark);
    quoin(c,g,3.51,'#945d37');
    return;
  }
  if(name==='E19'){
    const roof='#903a41',wall='#ac9271',f=shell(c,l,6.88,wall,roof,{side:0,hip:6.13});
    for(const u of [2.35,12.93])for(const t of [1.42,4.46])lightAt(c,f,u,t,1.93,1.5,2);
    const q=wing(c,l,5.32,10,1.6,6.82,wall,roof,7.67,1.54);
    lightAt(c,q,2.34,4.46,1.87,1.54,2);
    door(c,q,2.34,.46,dark,true,true);
    for(const h of [1.36,4.46])for(const f2 of [wallFrame(p(5.32,0),p(5.32,-1.6),y),wallFrame(p(10,-1.6),p(10,0),y)])lightAt(c,f2,.8,h,.85,1.54,1);
    for(const u of [[0,5.28],[10.04,w]])plane(c.b,f,u[0],u[1],3.49,3.76,.034,paint('#caad83'));
    return;
  }
  if(name==='E21'){
    const wall='#e3d5bf',roof='#51363a',f=shell(c,l,5.42,wall,roof,{side:0,back:1,mat:'plaster',trim:dark});
    quoin(c,f,5.42,'#b79c83');
    for(const u of [2.78,11.92])lightAt(c,f,u,1.41,1.96,1.53,2,dark);
    door(c,f,7.14,.44,dark,false,true);
    const poly=p.rect(5.42,-1.21,9.34,.72),g=solid(c,poly,y,6.21,wall,'plaster',3.51,wall,3.44);
    gable(c,p.rect(5.42,-1.21,9.34,4.72),y,6.2,1.63,roof,wall,1,0,.24);
    arch(c,g[0],1.96,3.63,1.39,2.4,dark);
    block(c.b,f,5.27,9.51,3.36,3.58,-.09,2.46,paint('#dfd0b9'));
    deckRail(c,f,5.43,9.31,3.58,2.37,.97,'#6c5040');
    const west=wallFrame(p(w,0),p(w,l.d),y);
    block(c.b,west,1.31,8.94,3.23,3.47,-.07,1.12,paint('#e4d1b8'));
    deckRail(c,west,1.38,8.83,3.45,1.07,1.04,'#6b5651');
    for(const u of [3.03,5.13,7.22])lightAt(c,west,u,3.59,1.04,2.16,1,dark);
    for(const a of [5.45,9.31]){
      block(c.b,f,a-.13,a+.13,-.15,3.43,1.71,1.99,paint('#c0b497'));
      block(c.b,f,a-.05,a+.05,4.47,4.55,1.19,2.36,paint('#695040'));
    }
    return;
  }
  // Ермака, 1. С западного поворота виден один этаж под вальмами,
  // полукруглый проём и крытое крыльцо справа от центрального окна.
  const wall='#e3d8c0';
  const f=shell(c,l,3.89,wall,cocoa,{side:1,hip:6.61,mat:'plaster',back:1});
  for(const u of [1.63,12.59])lightAt(c,f,u,1.46,1.48,1.56);
  lightAt(c,f,7.68,1.41,2.19,1.67,3);
  door(c,f,4.32,.53,dark,false,true);
  gable(c,p.rect(3.24,-.2,10.04,6.5),y,3.92,2.49,cocoa,wall,1,0,.3);
  const m=wallFrame(p(3.24,-.2),p(10.04,-.2),y);
  for(let k=0;k<10;k++){
    const q=j=>m.point(3.4+.83*Math.cos(j*Math.PI/10),4.65+.83*Math.sin(j*Math.PI/10),.08);
    c.b.face(m.point(3.4,4.65,.08),q(k),q(k+1),paint('#d9d7c3'));
    beam(c.b,q(k),q(k+1),.071,.064,white);
  }
  block(c.b,m,2.51,4.28,4.57,4.65,.03,.145,white);
  for(const u of [3.24,5.42])block(c.b,f,u-.054,u+.054,-.09,3.16,1.43,1.54,paint(steel));
  gable(c,p.rect(3.06,-1.62,5.59,.26),y,3.11,.5,'#5c4036',wall,1,0,.17);
  shaft(c,f,11.06,4.09,.75,3.15,-6.57,'#9f5f40');
  c.detail(b=>{
    for(let i=0;i<14;i++)plane(b,f,0,w,.6+i*.23,.615+i*.23,.012,tone(wall,.71));
  });
}
function logHouse(c,l){
  const {w,p,d,y}=l;
  const f=shell(c,l,5.22,timber,green,{mat:'plaster',back:1,peakAt:5.53});
  const fs=frames(p.rect(0,0,w,d),y);
  for(const q of fs){
    // Curved log profile and projecting joints on all four elevations.
    c.detail(b=>{
      for(let j=0;j<17;j++){
        const base=.46+j*.28,over=j%2?.176:.256;
        const pt=(u,k)=>q.point(u,base+.14-.14*Math.cos(k*Math.PI/4),.014+.104*Math.sin(k*Math.PI/4));
        for(let k=0;k<4;k++){
          b.quad(pt(-over,k),pt(q.length+over,k),pt(q.length+over,k+1),pt(-over,k+1),tone(timber,[.61,.9,1.19,.88][k]));
          for(const a of [-over,q.length+over])b.face(pt(a,k),pt(a,k+1),q.point(a,base+.14,-.06),paint('#c68954'));
        }
      }
    });
  }
  c.detail(b=>{
    for(let i=0;i<10;i++){
      const y=5.24+i*.27,L=(i+.92)/11;
      block(b,f,5.51*L,w-5.74*L,y,y+.245,-.03,.082,paint(i%2?'#a26945':'#b6764c'));
    }
  });
  for(const u of [2.19,9.04])for(const h of [1.26,4.09])lightAt(c,f,u,h,1.53,1.28,2,cream,.105);
  door(c,f,5.62,.52,dark,false);
  for(const u of [4.83,6.56])block(c.b,f,u-.111,u+.111,.21,6.54,-.05,.26,paint('#995d34'));
  block(c.b,f,4.52,w,3.37,3.55,-.03,1.15,paint('#995d34'));
  deckRail(c,f,4.65,w-.16,3.52,1.09,.92,'#e3cfb7');
  for(const a of [fs[1],fs[3]])lightAt(c,a,4.84,3.94,1.51,1.13,2,cream,.109);
}
function porchPair(c,l){
  const {name,p,w,d,h,y}=l,poly=outline(l);
  const col=name==='P8'?'#e1cdaa':name==='P10'?'#d3b182':'#d7b993';
  const r=solid(c,poly,y,5.12,col,'brick',.44,'#907766');
  c.collision.insert([poly]);peak(c,p,y,w,d,5.12,h,w*.505,name==='P12'?'#604540':'#493a40',col,dark,w*.48);
  const outer=wallFrame(p(0,0),p(w,0),y),cut=w*.48;
  const a=r[0],b=r[2];
  door(c,a,a.length*.67,.49,dark);
  lightAt(c,a,a.length*.23,1.38,.93,1.34,1);
  lightAt(c,a,a.length*.52,4.45,1.85,1.38);
  for(const t of [1.41,4.35])lightAt(c,b,b.length*.58,t,1.48,1.51);
  for(const i of [3,4,5])for(const u of [r[i].length*.29,r[i].length*.72]){
    lightAt(c,r[i],u,1.36,1.44,1.51);
    if(i===4)lightAt(c,r[i],u,4.26,1.42,1.47);
  }
  for(const u of [.22,cut*.53]){
    block(c.brick,outer,u-.182,u+.182,-.13,u===.22?5.12:3.47,-.34,.011,paint(col));
    c.collision.insert([p.rect(u-.18,0,u+.18,.33)]);
  }
  block(c.b,outer,.03,cut,3.39,3.56,-2,.041,paint('#ad9179'));
  block(c.brick,outer,.05,cut,3.51,4.38,-.24,.017,paint(col));
  block(c.b,outer,.02,cut,4.38,4.48,-.275,.045,paint('#dfcead'));
  block(c.brick,outer,0,.21,3.55,5.12,-2,.03,paint(col));
  quoin(c,b,5.1,'#d4b78e');
  for(const u of [cut+.19,w-.16])drain(c,outer,u,.47,5.12,paint(steel));
  shaft(c,r[4],w*.51,h-2.8,.62,2.65,-2.8,'#a78970');
}
function postnikovy(c,l){
  const {p,w,y,name}=l;
  if(name==='P2'){
    const f=shell(c,l,6.51,butter,'#594439',{peakAt:7.66,trim:dark});
    for(const u of [3.41,8.12,12.13])lightAt(c,f,u,4.59,1.24,1.37,2,dark);
    lightAt(c,f,3.41,1.43,1.26,1.42,2,dark);
    lightAt(c,f,7.81,7.08,.84,1.03,1,dark);
    const g=wing(c,l,5.4,15.21,3.14,3.32,butter,'#5a4037',4.61);
    door(c,g,1.63,.47,dark);
    lightAt(c,g,3.76,1.21,1.13,1.53,2,dark);garage(c,g,7.19,3.46,'#553a30');
    return;
  }
  if(name==='P4'){
    const core={...l,w:8.36},f=shell(c,core,5.49,brick,green,{back:1,peakAt:4.16,flanks:false});
    const rect=p.rect(8.36,.39,w,l.d),front=solid(c,rect,y,3.29,brick,'brick',.32)[0];
    garage(c,front,2.11,3.28,'#775040');
    const a=atHeight(p(8.27,-.02),y+4.74),b=atHeight(p(w+.28,-.02),y+3.28);
    c.b.face(front.point(0,3.27),front.point(front.length,3.27),front.point(0,4.67),paint(brick));
    c.b.quad(a,b,atHeight(p(w+.28,l.d+.32),y+3.28),atHeight(p(8.27,l.d+.32),y+4.74),paint(green));
    beam(c.b,a,b,.13,.15,paint('#d9d0b7'));
    door(c,f,1.73,.4,dark,true);lightAt(c,f,5.77,1.36,1.66,1.59);
    for(const u of [1.84,5.84])lightAt(c,f,u,4.21,1.71,1.48);
    const side=wallFrame(p(0,l.d),p(0,0),y);
    for(const a of [2.07,6.67])for(const t of [1.25,4.05])lightAt(c,side,a,t,1.25,1.33,2,dark);
    shaft(c,side,4.65,5.64,.64,2.52,-3.04,brick);
    return;
  }
  const f=shell(c,l,name==='P16'?4.44:5.72,name==='P16'?'#cb9f76':'#cbb18d','#624646',{side:1,back:1,mat:'plaster'});
  for(const u of [w*.17,w*.8])lightAt(c,f,u,1.36,1.67,1.57,2);
  door(c,f,w*.47,.47,dark,true);
  for(const a of [.36,.6])lightAt(c,f,w*a,4.21,1.42,1.49,2);
}
function innerLane(c,l){
  const {name,w,d}=l;
  if(name==='E8A'){
    const rect=l.p.rect(0,0,w,d),a=solid(c,rect,l.y,4.02,'#d5c6ad','brick',.64);
    // Light hip and the open reveals of the shell facing the access drive.
    gable(c,rect,l.y,4.02,3.29,'#d4cbbc','#bdb4a5',1,5.33,.36);
    for(const [i,f]of a.entries())for(const u of [.18,.51,.82]){
      const centre=u*f.length;
      block(c.b,f,centre-.83,centre+.83,i===0&&u===.51?.53:1.51,3.17,.007,.04,paint('#514943'));
      block(c.b,f,centre-.91,centre+.91,3.16,3.33,.01,.11,paint('#c1b49d'));
    }
    return;
  }
  const short=name==='E8B'||name==='E12B',tall=name==='E4A'||name==='E6B'||name==='E12A';
  const col=({E4A:'#cea983',E6A:'#b88768',E6B:'#bd9978',E12A:'#d5b589',E12B:'#bc916e'})[name]||'#bca17e';
  const f=shell(c,l,short?3.27:tall?6.13:4.26,col,name==='E12B'?'#59666a':cocoa,{side:short?0:1,back:tall?2:1,hip:name==='E4A'?5.14:0});
  if(short){
    garage(c,f,w*.67,3.19,'#77554a');door(c,f,w*.19,.39,dark);
    return;
  }
  for(const u of [.17,.82])lightAt(c,f,w*u,1.35,1.83,1.49,3);
  door(c,f,w*.46,.46,dark,true,true);
  if(tall)for(const a of [.19,.46,.76])lightAt(c,f,w*a,4.44,1.59,1.47);
  else lightAt(c,f,w*.52,4.01,1.48,1.32);
  if(name==='E4A'||name==='E6B'){
    block(c.b,f,w*.31,w*.63,3.53,3.74,0,1.59,paint('#b49b7b'));
    deckRail(c,f,w*.32,w*.62,3.74,1.53);
    for(const u of [.32,.62])block(c.b,f,w*u-.108,w*u+.108,-.19,3.54,1.31,1.53,paint('#885d40'));
  }
}
export function dwelling(c,l){
  const {name,p,w,d}=l;
  if(l.h<2){unfinished(c,l);return;}
  if(!l.id)c.collision.insert([outline(l)]);
  pad(c,p.rect(-.69,-.77,w+.69,d+.69),'#a59b88',.058);
  switch(name){
    case 'E2': case 'E3': case 'E4': case 'E4g': firstHouses(c,l);break;
    case 'E10': case 'E12': eastPair(c,l);break;
    case 'E11': case 'E13': amber(c,l);break;
    case 'E6': case 'E8': newBrick(c,l);break;
    case 'E1': case 'E15': case 'E19': case 'E21': north(c,l);break;
    case 'P6': logHouse(c,l);break;
    case 'P8': case 'P10': case 'P12': porchPair(c,l);break;
    case 'P2': case 'P4': case 'P16': case 'P20': postnikovy(c,l);break;
    default:innerLane(c,l);
  }
}
