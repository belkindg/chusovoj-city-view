// Координаты двора отсчитываются от уличного фасада. Положительная глубина
// ведёт к улице, отметки длинных оград берутся вдоль каждого пролёта.
import {wallFrame,block,plane} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint,xz,mix,tone,metal,plaque} from './newtown_forms.js';
import {drapePolygon} from './works.js';

export const at=(f,u,d=0)=>xz(f.point(u,0,d));
export const Y=f=>f.point(0,0)[1];
export const segment=(f,p,q)=>wallFrame(at(f,...p),at(f,...q),Y(f));
export const along=(f,x0,x1,d=0)=>segment(f,[x0,d],[x1,d]);
export const rect=(f,x0,x1,d0,d1)=>[at(f,x0,d1),at(f,x1,d1),at(f,x1,d0),at(f,x0,d0)];
export const land=(c,f,u,d=0)=>c.at(...at(f,u,d))-Y(f);
export const stop=(c,f,x0,x1,d0,d1)=>c.collision.insert([rect(f,x0,x1,d0,d1)]);
export const dark=paint('#514637'),silver=paint('#b9bcb7'),white=paint('#f1eddb');
export function lane(c,f,ring,tint='#aa9b83',height=.051){
  drapePolygon(c.paving,c.at,ring.map(a=>at(f,...a)),paint(tint),height,1.396);
}
export function nameplate(c,f,u,y,d,text,w){
  if(typeof document!=='undefined')plaque(c,f,u,y,d,text,w,.265,'#235083','#faf5dc');
}
export function vent(c,f,u,d,lo,hi,col='#604b41',r=.096){
  const [x,y,z]=f.point(u,0,d);
  shell(c.b,x,z,y+lo,y+hi,r,r,paint(col),10);
  shell(c.b,x,z,y+hi-.038,y+hi+.044,r+.028,r+.028,dark,10);
  shell(c.b,x,z,y+hi+.142,y+hi+.242,r+.078,.027,metal,10);
  for(const side of [-1,1])beam(c.b,f.point(u+r*side,hi,d),f.point(u+r*side,hi+.153,d),.022,.026,dark);
}
export function boards(c,f,lo,hi,col,d=.017,step=.187,horiz=false){
  const base=paint(col);
  c.detail(n=>{
    const hues=[.94,1.069,1.024,.847,1.014,.988,.978].map(t=>tone(base,t));
    const shadow=tone(base,.668);
    const w=f.length;
    if(horiz){
      for(let j=0;lo+j*step<hi-.003;j++){
        const a=lo+j*step,b=Math.min(hi,a+step);
        plane(n,f,0,w,a,b,d,hues[j%7]);
        plane(n,f,0,w,a,Math.min(a+.017,b),d+.004,shadow);
      }
    }else for(let j=0;j*step<w-.006;j++){
      const a=j*step,b=Math.min(w,a+step);
      plane(n,f,a,b,lo,hi,d,hues[(j*4)%7]);
      plane(n,f,a,Math.min(a+.016,b),lo,hi,d+.004,shadow);
    }
  });
}
export function corrugated(c,f,a,b,lo,hi,col,d=.033,step=.133){
  const mat=paint(col);
  plane(c.b,f,a,b,lo,hi,d,mat);
  c.detail(n=>{
    const dark=tone(mat,.711),light=tone(mat,1.172);
    for(let x=a+.032;x<b-.058;x+=step){
      n.quad(f.point(x,lo,d),f.point(x+.017,lo,d+.023),f.point(x+.017,hi,d+.023),f.point(x,hi,d),dark);
      plane(n,f,x+.017,x+.039,lo,hi,d+.023,mat);
      n.quad(f.point(x+.039,lo,d+.023),f.point(x+.055,lo,d),f.point(x+.055,hi,d),f.point(x+.039,hi,d+.023),light);
    }
  });
}
export function slope(c,a,b,p,q,col,spacing=.307,edge=null){
  c.b.quad(a,b,q,p,paint(col));
  if(edge)beam(c.b,a,b,.115,.121,paint(edge));
  const width=Math.hypot(a[0]-b[0],a[2]-b[2]);
  if(spacing>0)c.detail(n=>{
    const lift=([x,y,z])=>[x,y+.009,z];
    const rib=tone(col,.692);
    for(let t=spacing/width;t<1;t+=spacing/width)
      beam(n,lift(mix(a,b,t)),lift(mix(p,q,t)),.023,.031,rib);
  });
}
export function gable(c,f,D,h,rise,roof,face,edge,over=.317,step=.241){
  const w=f.length,m=w*.5;
  // Обрез стен по контуру может немного расходиться с прямым коньком.
  const top=h+.086,tint=paint(edge);
  const p=(u,d)=>f.point(u,top+rise*(1-Math.abs(u-m)/m),d);
  for(const d of [0,-D]){
    c.b.quad(f.point(0,h-.026,d-.008),f.point(w,h-.026,d-.008),p(w,d),p(0,d),tint);
    c.b.face(p(0,d),p(w,d),p(m,d),paint(face));
  }
  for(const x of [0,w])c.b.quad(f.point(x+.006,h-.041,0),f.point(x+.006,h-.041,-D),p(x,-D),p(x,0),tint);
  for(const x of [-over,w+over]){
    slope(c,p(x,over),p(x,-D-over),p(m,over),p(m,-D-over),roof,step,edge);
    for(const d of [over,-D-over])beam(c.b,p(x,d),p(m,d),.119,.148,paint(edge));
  }
  beam(c.b,p(m,over+.076),p(m,-D-over-.076),.152,.088,paint(edge));
  c.detail(n=>{
    const shade=tone(face,.672),bright=tone(face,1.104);
    for(let u=.088;u<w-.037;u+=.139){
      const t=top+rise*(1-Math.abs(u-m)/m)-.04;
      if(t<=top)continue;
      plane(n,f,u-.012,u,top,t,.026,shade);
      plane(n,f,u,u+.014,top,t,.026,bright);
    }
  });
}
export function lean(c,f,D,low,rise,col,face,edge,step=.228,abut=false){
  const w=f.length;
  const p=(x,d)=>f.point(x,low+rise*(rise>0?x/w:x/w-1),d);
  const h=low+Math.abs(rise),u=rise>0?w:0;
  for(const d of [0,-D])c.b.face(f.point(u,low,d),p(u,d),p(w-u,d),paint(face));
  c.b.quad(f.point(u,low,0),f.point(u,low,-D),f.point(u,h,-D),f.point(u,h,0),paint(face));
  const a=abut&&u===0?0:-.212,b=abut&&u===w?w:w+.226,front=abut?.148:.289;
  slope(c,p(a,front),p(a,-D-.167),p(b,front),p(b,-D-.167),col,step,edge);
  for(const d of [front,-D-.168])beam(c.b,p(a,d),p(b,d),.119,.127,paint(edge));
  beam(c.b,p(b,front),p(b,-D-.167),.126,.137,paint(edge));
}
export function hood(c,f,a,b,h,drop,run,roof,from=0){
  const p=x=>f.point(x,h-drop,from+run);
  slope(c,p(a),p(b),f.point(a,h,from),f.point(b,h,from),roof,.221,tone(roof,.793));
  for(const x of [a+.138,b-.138]){
    beam(c.b,f.point(x,h,from),p(x),.071,.093,dark);
    beam(c.b,f.point(x,h-.637,from),f.point(x,h-.144,from+run*.622),.052,.061,dark);
  }
}
export function fence(c,f,a,b,h,col,mode='pale',pitch=2.38){
  const wood=mode==='pale'||mode==='picket',base=paint(col);
  const count=Math.ceil((b-a)/pitch),w=(b-a)/count,frame=mode==='white'?white:tone(base,.689);
  for(let j=0;j<=count;j++){
    const u=a+w*j,y=land(c,f,u),top=y+h+.069;
    block(c.b,f,u-.055,u+.055,y-.093,top,-.119,.022,frame);
    if(mode==='white'){
      block(c.b,f,u-.082,u+.082,top-.026,top+.024,-.141,.045,white);
      const [X,Y,Z]=f.point(u,top,-.049);
      shell(c.b,X,Z,Y+.023,Y+.153,.083,.016,white,6);
    }
    if(j===count)break;
    const v=u+w,z=land(c,f,v),p=(x,t,d)=>f.point(u+x,y+(z-y)*x/w+t,d);
    for(const t of [.294,h-.35])beam(c.b,p(0,t,-.036),p(w,t,-.036),.061,.087,frame);
    if(wood){
      const n=Math.ceil(w/(mode==='pale'?.145:.17)),gap=w/n;
      for(let i=0;i<n;i++){
        const x=(i+.5)*gap,r=gap*(mode==='pale'?.445:.36),s=.026*Math.sin(i*33.16+j*3.59);
        const top=h+.044*Math.cos(i*4.413+j),mat=tone(base,.939+.154*Math.sin(i*17.34+j));
        c.b.quad(p(x-r,.03,.008),p(x+r,.03,.008),p(x+r+s,top,.008),p(x-r+s,top,.008),mat);
        if(mode==='picket')c.b.face(p(x-r+s,top,.008),p(x+r+s,top,.008),p(x+s,top+.091,.008),mat);
      }
    }else{
      c.b.quad(p(.034,.035,.006),p(w-.034,.035,.006),p(w-.034,h,.006),p(.034,h,.006),base);
      if(mode==='white')beam(c.b,p(0,h,.004),p(w,h,.004),.075,.064,white);
      c.detail(n=>{
        const dark=tone(base,.68),bright=tone(base,1.117);
        for(let t=.106;t<w-.063;t+=.129){
          n.quad(p(t,.034,.011),p(t+.021,.034,.031),p(t+.021,h,.031),p(t,h,.011),dark);
          n.quad(p(t+.022,.034,.031),p(t+.037,.034,.008),p(t+.037,h,.008),p(t+.022,h,.031),bright);
        }
      });
    }
  }
  stop(c,f,a,b,-.092,.075);
}
export function gate(c,f,a,b,h,col,twice=false){
  const y=Math.max(land(c,f,a),land(c,f,b)),frame=tone(col,.655);
  block(c.b,f,a,b,y+.061,y+h,-.055,.032,paint(col));
  corrugated(c,f,a,b,y+.09,y+h-.038,col,.046,.128);
  for(const x of twice?[a,(a+b)/2,b]:[a,b])
    block(c.b,f,x-.037,x+.037,y+.012,y+h+.053,-.067,.092,frame);
  for(const z of [y+.086,y+h-.022])block(c.b,f,a,b,z-.024,z+.027,-.072,.077,frame);
  const x=twice?(a+b)/2+.097:a+.122;
  block(c.b,f,x-.019,x+.028,y+.816,y+1.089,.082,.148,metal);
  stop(c,f,a,b,-.069,.068);
}
export function box(c,f,u,y,col,depth=.152){
  block(c.b,f,u-.143,u+.143,y-.187,y+.172,depth-.123,depth,paint(col));
  block(c.b,f,u-.164,u+.164,y+.168,y+.206,depth-.146,depth+.053,tone(col,.844));
  plane(c.b,f,u-.108,u+.108,y+.052,y+.087,depth+.019,dark);
  c.detail(n=>{for(let i=-2;i<=2;i++)plane(n,f,u+.04*i-.008,u+.04*i+.008,y-.123,y-.098,depth+.019,metal);});
}
