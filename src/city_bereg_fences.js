import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,surface,metal,trim,shadow} from './newtown_forms.js';
import {land,point,segment,along,rect,sheets,iron,round,curl,pitched,number} from './city_bereg_forms.js';

const warm=paint('#e1bf89'),red=paint('#a84d3b'),pink=paint('#c07579'),wine=paint('#7f3043');
const stone=paint('#9a8982');
const flagstone=['#886763','#78615a','#765959','#9d7872','#775e62','#966969','#6f5857'].map(paint);
function baseShade(c,f,l,r){
  const y=land(c,f,l),a=land(c,f,r);
  return [Math.min(y,a),Math.max(y,a)];
}
export function barrier(c,f,l,r,depth=.108){
  c.collision.insert([rect(f,l,r,-depth,depth)]);
}
function pillar(c,f,x,y,cap,col){
  const stonework=col===warm,w=stonework?.203:.218;
  const finish=stonework?stone:col;
  block(c.b,f,x-w,x+w,y-.151,cap,-w,w,finish);
  surface(stonework?c.stone:c.brick,f,x-w,x+w,y-.141,cap,w+.012,finish,2.46,2.42);
  if(stonework){
    const top=f.point(x,cap+.121),p=(i,d)=>f.point(x+i,cap,d);
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]])
      c.b.face(p(a*.235,b*.235),p(-b*.235,a*.235),top,wine);
    c.detail(n=>{
      // Неравномерная расшивка каменной облицовки.
      const J=7;
      const pt=(j,i)=>[x+(i===0?-w:i===2?w:.086*Math.cos(3.43*j+x)),
        y+(cap-y)*j/J+(j===0||j===J?0:.081*Math.cos(8.3*j+i*4.09+x))];
      for(let j=0;j<J;j++){
        for(let i=0;i<2;i++){
          const p=[pt(j,i),pt(j,i+1),pt(j+1,i+1),pt(j+1,i)];
          const a=.25*(p[0][0]+p[1][0]+p[2][0]+p[3][0]),b=.25*(p[0][1]+p[1][1]+p[2][1]+p[3][1]);
          n.quad(...p.map(([u,h])=>f.point(a+.934*(u-a),b+.948*(h-b),w+.021)),
            flagstone[(j*11+i+Math.floor(x))%flagstone.length]);
        }
      }
    });
  }else{
    const capColor=tone(col,1.101);
    block(c.b,f,x-w-.064,x+w+.064,cap-.203,cap-.068,-.275,.276,capColor);
    block(c.b,f,x-w-.023,x+w+.023,cap-.067,cap+.05,-.241,.243,col);
    if(col===pink){
      block(c.b,f,x-.15,x+.15,cap+.049,cap+.157,-.154,.156,capColor);
      for(let h=y+.362;h<cap-.36;h+=.5)block(c.b,f,x-.256,x+.256,h,h+.192,-.254,.252,capColor);
    }
  }
}
function topIron(c,f,l,r,y){
  const count=Math.ceil((r-l)/.348),step=(r-l)/count;
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const u=l+i*step,x=u+step*.5,b=u+step;
      const p=(a,t)=>f.point(a,y+t,.018);
      beam(n,p(u,.003),p(u,.399),.022,.021,iron);
      beam(n,p(u,.396),p(x,.536),.026,.026,iron);
      beam(n,p(x,.536),p(b,.396),.026,.026,iron);
      beam(n,p(x,.478),p(x,.653),.022,.022,iron);
      n.face(p(x-.052,.614),p(x+.052,.614),p(x,.732),iron);
    }
  });
}
export function wall(c,f,l,r,height,style='red',spacing=3.783,ironwork=false){
  const mat=style==='pink'?pink:style==='stone'?warm:red;
  const count=Math.max(1,Math.round((r-l)/spacing)),step=(r-l)/count;
  const lip=style==='stone'?wine:tone(mat,.793);
  for(let j=0;j<count;j++){
    const a=l+step*j,b=a+step,[lo,hi]=baseShade(c,f,a,b),top=hi+height;
    block(c.b,f,a,b,lo-.186,top,-.113,.113,mat);
    surface(c.brick,f,a,b,lo-.031,top,.123,mat,style==='stone'?3.951:2.238,style==='stone'?5.263:2.467);
    block(c.b,f,a,b,lo-.162,hi+.192,-.137,.141,style==='stone'?stone:tone(mat,.4));
    block(c.b,f,a,b,top-.031,top+.042,-.124,.135,lip);
    if(ironwork)topIron(c,f,a+.128,b-.126,top+.035);
    const extra=style==='stone'?.086:.226;
    if(!j)pillar(c,f,a,land(c,f,a),top+extra,mat);
    pillar(c,f,b,land(c,f,b),top+extra,mat);
  }
  barrier(c,f,l,r,.139);
}
export function closed(c,f,l,r,h,col,double=false,ironwork=false){
  const fill=paint(col),[lo,hi]=baseShade(c,f,l,r);
  const bottom=hi+.077,top=hi+h;
  block(c.b,f,l,r,bottom+(ironwork?.162:0),top,-.059,.057,fill);
  const face=along(f,l,r);
  sheets(c,face,bottom+(ironwork?.166:0),top,fill,.071,.123);
  for(const x of double?[l,(l+r)/2,r]:[l,r])block(c.b,f,x-.029,x+.029,lo+.069,top+.033,-.079,.091,tone(fill,.62));
  for(const y of [top,bottom])block(c.b,f,l,r,y-.025,y+.028,-.087,.076,tone(fill,.89));
  c.detail(n=>{
    const edge=tone(fill,1.34);
    const x=double?(l+r)*.5+.156:l+.113;
    block(n,f,x-.026,x+.026,hi+.836,hi+1.077,.081,.159,iron);
    if(ironwork){
      const count=Math.ceil((r-l)/.295),step=(r-l)/count;
      for(let j=0;j<count;j++){
        const v=l+j*step,m=v+step/2;
        beam(n,f.point(v,bottom),f.point(v+step,bottom+.203),.023,.023,edge);
        beam(n,f.point(v,bottom+.203),f.point(v+step,bottom),.023,.023,edge);
        const rise=.157+.351*Math.sin(Math.PI*(m-l)/(r-l));
        const lift=x=>.143+.351*Math.sin(Math.PI*(x-l)/(r-l));
        beam(n,f.point(v,top+lift(v),.026),f.point(v+step,top+lift(v+step),.026),.026,.026,edge);
        beam(n,f.point(m,top),f.point(m,top+rise),.024,.026,edge);
        curl(n,f,m,top+rise*.625,.033,.126,.378,edge);
        n.face(f.point(m-.046,top+rise),f.point(m+.046,top+rise),f.point(m,top+rise+.116),edge);
      }
    }
  });
  barrier(c,f,l,r,.081);
}
export function pickets(c,f,l,r,height,color,step=.168,solid=false){
  const base=paint(color),dark=tone(base,.693),n=Math.ceil((r-l)/step),w=(r-l)/n;
  for(const y of [.329,height-.376]){
    const count=Math.ceil((r-l)/2.34);
    for(let i=0;i<count;i++){
      const x=l+(r-l)*i/count,t=l+(r-l)*(i+1)/count;
      const g=land(c,f,x),q=land(c,f,t);
      beam(c.b,f.point(x,g+y,-.062),f.point(t,q+y,-.062),.064,.082,dark);
      if(y<.4)block(c.b,f,x-.04,x+.04,g-.096,g+height-.126,-.153,-.056,dark);
    }
  }
  const half=w*(solid?.493:.326);
  for(let i=0;i<n;i++){
    const u=l+(i+.5)*w,y=land(c,f,u),t=y+height+(solid?0:.044*Math.sin(i*11.62));
    const col=tone(base,.884+.147*Math.sin(i*19.842));
    // Открытые промежутки между планками видны и с тропинки, и со двора.
    plane(c.b,f,u-half,u+half,y+.048,t,.024,col);
    if(!solid)c.b.face(f.point(u-half,t,.024),f.point(u+half,t,.024),f.point(u,t+.069,.024),col);
  }
  barrier(c,f,l,r,.054);
}
export function masonry49(c,f){
  const a=segment(f,[-14.716,.271],[21.897,.278]),z=14.716;
  // Дорожная стена. Крытая калитка правее окон, въезд рядом с ней.
  wall(c,a,0,z-4.182,2.191,'stone',3.419);
  closed(c,a,z-4.097,z-.166,2.19,wine,true);
  pillar(c,a,z-.121,land(c,a,z-.121),land(c,a,z-.121)+2.334,warm);
  closed(c,a,z+.061,z+1.326,2.152,'#733040');
  wall(c,a,z+1.52,z+16.733,2.191,'stone',3.065);
  wall(c,a,z+18.281,a.length,2.17,'stone');
  closed(c,a,z+16.89,z+18.113,2.06,wine);
  const roof=along(a,z-.44,z+1.853,.729);
  const y=land(c,a,z+.5);
  pitched(c,roof,1.883,y+2.446,.498,wine,'#632734','#773043',.109,.17);
  block(c.b,a,z-.462,z+1.871,y+2.319,y+2.428,-1.196,.713,pineTint);
  block(c.b,a,z-.257,z-.026,y+1.033,y+1.36,.225,.337,paint('#a34240'));
  number(c,a,z+19.517,y+1.833,.169,'Береговая 49',1.192);
  for(const x of [z-.394,z+1.846]){
    const u=x<z?x+.265:x-.263;
    block(c.b,a,u-.052,u+.052,y+.194,y+2.097,.342,.454,wine);
    beam(c.b,a.point(u,y+2.064,.399),a.point(x,y+2.403,.603),.096,.115,wine);
    beam(c.b,a.point(u,y+.204,.399),a.point(u,y+.072,.62),.108,.114,wine);
  }
  const side=segment(f,[21.902,.278],[22.445,-20.65]);
  wall(c,side,0,side.length,2.038,'stone',3.631);
}
const pineTint=paint('#ba824d');
export function brick110(c,f){
  const front=segment(f,[-.094,7.38],[23.079,7.506]);
  wall(c,front,0,9.741,1.874,'red',3.299);
  closed(c,front,9.927,11.113,1.925,wine,false,true);
  wall(c,front,11.33,14.437,1.876);
  closed(c,front,14.64,18.561,1.922,wine,true,true);
  wall(c,front,18.771,front.length,1.913);
  for(const x of [14.443,18.763]){
    const y=land(c,front,x);
    pillar(c,front,x,y,y+2.766,red);
  }
  block(c.b,front,11.194,11.468,land(c,front,11.3)+.998,land(c,front,11.3)+1.326,.206,.299,iron);
  for(const [p,q] of [[[23.079,7.506],[23.032,-1.066]],[[-2.594,4.427],[-.094,7.38]],[[-2.341,-17.252],[-2.594,4.427]]]){
    const v=segment(f,p,q);
    wall(c,v,0,v.length,1.81);
  }
}
export function enclosure19(c,f){
  const v=segment(f,[-11.09,8.914],[23.62,7.408]);
  wall(c,v,0,v.length,1.945,'pink',3.964,true);
  const s=segment(f,[23.62,7.408],[23.474,-11.579]);
  wall(c,s,0,2.851,2.536,'pink');
  wall(c,s,9.827,s.length,2.39,'pink',3.838,true);
  const base=land(c,s,6.51);
  const gateway=paint('#398061');
  for(const x of [2.851,7.663,9.83]){
    pillar(c,s,x,base-.123,base+3.552,pink);
    block(c.b,s,x-.376,x+.376,base+3.116,base+3.262,-.326,.329,pink);
  }
  closed(c,s,3.033,7.48,2.433,gateway,true);
  closed(c,s,7.841,9.651,2.435,gateway);
  topIron(c,s,3.034,7.467,base+2.407);
  topIron(c,s,7.863,9.639,base+2.411);
  block(c.b,s,2.698,9.976,base+2.981,base+3.227,-.169,.166,pink);
  block(c.b,s,2.651,10.036,base+3.214,base+3.337,-.28,.27,tone(pink,.862));
  for(let x=2.932;x<9.894;x+=.276)block(c.b,s,x-.072,x+.072,base+2.983,base+3.126,.143,.243,tone(pink,1.037));
  number(c,s,1.571,base+1.764,.193,'Метростроевская 19Б',1.71);
}

