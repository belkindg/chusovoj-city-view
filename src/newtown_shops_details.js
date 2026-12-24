// Street-level details of the registry office, library and trade pavilions.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, metal, trim, pad, steps, xz } from './newtown_forms.js';
import { board, entry, light } from './newtown_shops.js';
import { letters } from './newtown_shops_signs.js';

const leaves=['#577742','#446136','#627d41','#658245','#436835'].map(paint);
const flowers=['#c84b44','#c66573','#efd5c2','#d89a4b','#b9465d','#dfdad5'].map(paint);
const basaltTone=paint('#675d54');

// Both edges follow the walk. The soil, plants and the curb are all on
// the same side of the rail, clear of the steps and the side passage.
export function flowerStrip(c,f,a,b,d,w,seed){
  const at=(u,v,y=0)=>{
    const [x,,z]=f.point(u,0,v);
    return [x,c.at(x,z)+y,z];
  };
  const border=paint('#bbafa1'),count=Math.ceil((b-a)/1.194);
  pad(c,[at(a,d),at(b,d),at(b,d+w),at(a,d+w)].map(xz),'#5a503c',.087);
  for(const v of [d,d+w]){
    for(let i=0;i<count;i++){
      const x=a+(b-a)*i/count,t=x+(b-a)/count;
      beam(c.b,at(x,v,.052),at(t,v,.052),.092,.177,border);
    }
  }
  for(const x of [a,b])beam(c.b,at(x,d,.052),at(x,d+w,.052),.097,.177,border);
  c.detail(n=>{
    const count=Math.round((b-a)/.166);
    for(let i=0;i<count;i++){
      const k=(seed*37+i*83)%157;
      const x=a+(b-a)*(i+.48)/count,v=d+w*(.197+.594*(k/157));
      const [X,Y,Z]=at(x,v,.088),h=.188+.169*((k+29)%41)/41;
      for(let j=0;j<7;j++){
        const t=k*1.87+j*6.283/7,A=Math.cos(t),B=Math.sin(t);
        const p=(r,y,s=0)=>[X+A*r-B*s,Y+y,Z+B*r+A*s];
        const tip=.086+.112*((k+j)%5)/4;
        const col=leaves[(k+j)%5];
        n.face(p(0,0),p(.063,h*.72,-.064),p(tip,h*(.762+.14*(j%3))),col);
        n.face(p(0,0),p(.063,h*.58,.065),p(tip,h*(.762+.14*(j%3))),tone(col,.77));
      }
      const petal=flowers[Math.floor((i+seed)/5)%flowers.length];
      for(let j=0;j<5;j++){
        const t=j*1.257+k,x=Math.cos(t),z=Math.sin(t);
        const p=[X+x*.051,Y+h+.063,Z+z*.051];
        n.face([X,Y+h,Z],[p[0]-z*.032,p[1],p[2]+x*.032],[p[0]+z*.032,p[1],p[2]-x*.032],petal);
      }
      n.face([X-.027,Y+h+.056,Z-.016],[X,Y+h+.058,Z+.026],[X+.027,Y+h+.056,Z-.015],trim);
    }
  });
}

export function registryGate(c,f,m){
  // Мира, 4. The two linked rings hang from the metal fascia. Each
  // ring passes behind the other one at one of the two intersections.
  for(const k of [1,-1]){
    const p=i=>{
      const a=i*Math.PI/16;
      return f.point(m+k*.129+.267*Math.cos(a),3.172+.267*Math.sin(a),1.594+.057*k*Math.sin(a));
    };
    for(let i=0;i<32;i++)beam(c.b,p(i),p(i+1),.063,.069,paint(i%16<7?'#e7c06e':'#ae782c'));
  }
  // Red paint on the more recent frontage, with scrollwork visible
  // in the older close-up of the flower border.
  const rail=paint('#965344'),iron=paint('#984f42');
  const point=(x,y,d=18.96)=>{
    const [u,,v]=f.point(m+x,0,d);
    return [u,c.at(u,v)+y,v];
  };
  const a=-7.77,width=2.4,count=6;
  for(let i=0;i<=count;i++){
    const x=a+width*i;
    beam(c.b,point(x,-.03),point(x,1.031),.073,.081,rail);
    if(!i)continue;
    for(const y of [.174,.813])beam(c.b,point(x-width,y),point(x,y),.031,.034,rail);
    for(let j=0;j<8;j++){
      const P=t=>point(x-width+t*width/8,.853+.194*Math.sin(t*Math.PI/8));
      beam(c.b,P(j),P(j+1),.029,.034,rail);
    }
    c.detail(q=>{
      const mid=x-width/2;
      for(const k of [-1,1]){
        const start=mid+k*.495;
        for(const u of [start,mid+k*.896])beam(q,point(u,.184),point(u,.805),.023,.025,iron);
        for(const y of [.193,.784])beam(q,point(mid,y),point(start,.493),.026,.026,iron);
        for(const sign of [-1,1]){
          for(const turn of [-1,1]){
            const P=j=>{
              const t=j*.482,r=.201-.014*j;
              return point(start+k*(.201-r*Math.cos(t))*turn,.494+sign*(.187+r*Math.sin(t)));
            };
            for(let j=0;j<11;j++){
              const p=P(j),r=P(j+1);
              q.quad(p,r,[r[0],r[1]+.026,r[2]],[p[0],p[1]+.026,p[2]],rail);
            }
          }
        }
      }
      beam(q,point(mid,.827),point(mid,1.04),.024,.029,iron);
    });
  }
  flowerStrip(c,f,m+a+.057,m+a+width*count-.038,17.973,.824,7);
}

export function lionShop(c,f,s,top){
  // Коммунистическая, 12А. The short flight descends along the wall.
  // Keep the front handrail out of the approach to the stairs.
  const b=c.b,w=f.length,u=w*s.door;
  const rise=Math.max(.689,...[u-1.786,u,u+1.786].flatMap(x=>[.18,2.251].map(z=>{
    const [X,Y,Z]=f.point(x,0,z);
    return c.at(X,Z)-Y+.153;
  })));
  const roof=paint('#9f4242'),stone=paint('#917e6c'),frame=paint('#71463b');
  const t=top+.257,g=t+1.23,depth=1.41,r=1.495;
  for(const x of [u-r,u+r]){
    b.quad(f.point(x,t,.19),f.point(x,t,depth),f.point(u,g,depth),f.point(u,g,.011),roof);
    beam(b,f.point(x,t,depth),f.point(u,g,depth),.102,.127,tone(roof,.618));
    c.detail(n=>{
      for(let z=.333;z<depth;z+=.207)beam(n,f.point(x,t,z),f.point(u,g,z),.041,.073,tone(roof,.733));
    });
  }
  b.face(f.point(u-r,t,depth),f.point(u+r,t,depth),f.point(u,g,depth),tone(roof,.641));
  block(b,f,u-1.796,u+1.791,top+.018,top+.226,.103,1.559,frame);
  letters(c,f,u+.43,top+.61,1.585,2.652,.844,'ЛИОН','#fc493b','serif','#512223',2);
  const p=j=>f.point(u-1.362+.319*Math.cos(j*Math.PI/12),top+.577+.319*Math.sin(j*Math.PI/12),1.604);
  for(let j=0;j<24;j++)b.face(f.point(u-1.362,top+.577,1.604),p(j),p(j+1),trim);
  letters(c,f,u-1.356,top+.572,1.627,.491,.239,'8 – 23','#8c3c43','round','#733d3e');
  for(const x of [1.014,4.568])beam(b,f.point(x,s.height-.059,.064),f.point(x,s.height+.654,.064),.042,.049,metal);
  block(b,f,.583,4.921,s.height+.074,s.height+.682,-.016,.149,paint('#392c2c'));
  for(const v of [1.22,3.916]){
    beam(b,f.point(v,s.height+.577,.083),f.point(v,s.height+.915,.444),.029,.029,metal);
    block(b,f,v-.138,v+.138,s.height+.842,s.height+.925,.368,.558,metal);
  }
  for(const x of [w*.614,w*.762,w*.891]){
    block(b,f,x-.087,x+.087,s.height-.124,s.height+.505,-4.876,-4.701,metal);
    block(b,f,x-.138,x+.138,s.height+.457,s.height+.547,-4.913,-4.654,basaltTone);
  }
  letters(c,f,2.752,s.height+.374,.183,3.882,.376,'COFFEE  HOUSE','#f1eadb');
  for(const x of [w*.231,w*.61,w*.759,w*.901])light(c,f,x,1.158,.967,1.419,1,Math.floor(x),frame,.054,true);
  block(b,f,.412,3.365,.73,2.545,-.014,.074,paint('#645345'));
  letters(c,f,1.883,2.262,.102,2.67,.335,'АВТО    СПЕКТР','#ffbf55','slant');
  letters(c,f,1.898,1.662,.103,2.627,.272,'ВСЁ ДЛЯ РЕМОНТА','#f1e3c3');
  letters(c,f,1.891,1.219,.104,2.648,.341,'АВТОМОБИЛЯ','#f7eec7');
  const y=entry(c,f,u,rise,1.391,2.148,'#986136',.097,false,false,true);
  for(const x of [u-.437,u-.144,u+.15,u+.439]){
    block(b,f,x-.038,x+.038,t-.262,t+.082,1.504,1.61,trim);
  }
  for(const v of [2.764,2.958])beam(b,f.point(u+1.036,v,.021),f.point(u+1.036,v,1.427),.034,.041,frame);
  board(c,f,u-1.204,2.067,.074,.415);
  // Turn the wall frame through 90° so that both the tread geometry and
  // the height lookup start at the left end of the landing.
  const A=f.point(u+1.786,0,.083),B=f.point(u+1.786,0,2.251);
  const side=wallFrame(xz(A),xz(B),A[1]);
  steps(c,side,side.length/2,y,side.length,0,3.573,true);
  for(const x of [u-1.765,u,u+1.761])beam(b,f.point(x,y,2.18),f.point(x,y+.885,2.18),.047,.047,frame);
  beam(b,f.point(u-1.773,y+.878,2.18),f.point(u+1.766,y+.878,2.18),.054,.052,frame);
  beam(b,f.point(u+1.767,y+.883,2.18),f.point(u+1.767,y+.882,.092),.046,.041,frame);
  block(b,f,u-1.781,u+1.782,-.361,y-.035,2.242,2.282,stone);
  for(let i=1;i<10;i++){
    const t=u-1.78+i*.356,x=t+.084*Math.sin(i*5);
    beam(b,f.point(t,-.05,2.283),f.point(x,y*.47,2.283),.029,.023,basaltTone);
    beam(b,f.point(x,y*.47,2.283),f.point(t-.122,y-.063,2.283),.027,.022,basaltTone);
    if(i<9)beam(b,f.point(x,y*.47,2.283),f.point(t+.368,y*.55,2.283),.024,.019,basaltTone);
  }
  const rect=[[u-4.973,.017],[u+2.132,.017],[u+2.132,2.461],[u-4.973,2.461]];
  pad(c,rect.map(([x,d])=>xz(f.point(x,0,d))),'#a69c8e',.064);
}
