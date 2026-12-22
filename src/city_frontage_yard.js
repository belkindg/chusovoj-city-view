// Дворовые постройки и инженерные вводы вдоль четырёх фасадов.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {paint,tone,trim,metal,glass,solid,light,steps,mix} from './newtown_forms.js';
import {Y,at,rect,land,stop,white,dark} from './city_pairs_forms.js';

export function building(c,f,a,b,back,front,h,wall,mat='plaster',plinth=.337,base='#877867'){
  const ring=rect(f,a,b,back,front);
  c.collision.insert([ring]);
  return solid(c,ring,Y(f),h,wall,mat,plinth,base);
}
export const shift=(f,dy)=>wallFrame(at(f,0),at(f,f.length),Y(f)+dy);
export function reveal(c,f,u,sill,w,h,n,k,rim=white,cross=false){
  const a=u-w*.5,b=u+w*.5,t=sill+h;
  block(c.b,f,a-.091,b+.094,sill-.085,t+.088,.007,.113,paint(rim));
  light(c,f,u,sill,w,h,n,k,trim,.074,cross);
  block(c.b,f,a-.106,b+.104,sill-.097,sill-.026,.091,.279,paint(rim));
}
// В окне две рамы. Форточка занимает верхнюю треть одной створки.
export function casement(c,f,u,y,w,h,col,edge=white){
  const a=u-w*.5,b=u+w*.5,t=y+h,trim=paint(col);
  block(c.b,f,a-.079,b+.08,y-.072,t+.073,.024,.113,paint(edge));
  plane(c.b,f,a,b,y,t,.12,trim);
  plane(c.b,f,a+.075,b-.075,y+.076,t-.075,.14,glass[2]);
  block(c.b,f,u-.059,u+.031,y+.032,t-.031,.13,.175,trim);
  block(c.b,f,u+.025,b-.056,t-.447,t-.386,.127,.17,trim);
  block(c.b,f,a-.106,b+.112,y-.097,y-.019,.095,.263,paint(edge));
}
export function splitGate(c,f,a,b,lo,hi,col,d=.133){
  const mid=(a+b)/2,color=paint(col),rim=tone(color,.57);
  block(c.b,f,a-.06,b+.062,lo-.131,hi+.077,.014,d-.024,rim);
  for(const x of [a,mid])block(c.b,f,x+.014,x+mid-a-.014,lo-.093,hi,d-.024,d,color);
  block(c.b,f,mid-.026,mid+.027,lo-.083,hi+.011,d,d+.036,rim);
  for(const r of [.207,.823]){
    const t=lo+r*(hi-lo);
    for(const x of [a,b])block(c.b,f,x-.048,x+.049,t-.067,t+.066,d-.003,d+.054,metal);
  }
  const y=(lo+hi)*.5;
  block(c.b,f,mid-.045,mid+.041,y-.053,y+.06,d+.035,d+.11,dark);
  block(c.b,f,mid-.015,mid+.102,y-.081,y-.017,d+.097,d+.137,metal);
}
const cable=paint('#45423c'),pine=paint('#795c43'),insulator=paint('#b5b39e');
function line(c,a,b,slack=.32,r=.015){
  const n=8;
  let p=a;
  for(let j=1;j<=n;j++){
    const t=j/n,q=mix(a,b,t);
    q[1]-=4*slack*t*(1-t);
    beam(c.b,p,q,r,r,cable);p=q;
  }
}
export function poles(c,f,row,levels,drops=[]){
  const taps=[];
  for(const [u,d,h] of row){
    const ground=land(c,f,u,d),[x,y,z]=f.point(u,ground,d);
    shell(c.b,x,z,y-.243,y+h,.139,.096,pine,9);
    shell(c.b,x,z,y+h,y+h+.056,.103,.103,dark,9);
    const branches=[];
    for(let i=0;i<levels;i++){
      const sign=i%2?1:-1;
      const t=ground+h-.276-.515*i,q=d+sign*.288;
      beam(c.b,f.point(u,t-.069,d),f.point(u,t-.023,q),.024,.022,cable);
      const [a,b,e]=f.point(u,t,q);
      shell(c.b,a,e,b-.053,b+.067,.046,.041,insulator,7);
      shell(c.b,a,e,b+.011,b+.042,.066,.064,white,7);
      branches.push([a,b+.01,e]);
    }
    for(let i=0;i<levels;i++)if(taps.length)line(c,taps[taps.length-1][i],branches[i],.399+.062*i);
    taps.push(branches);
    stop(c,f,u-.125,u+.128,d-.126,d+.119);
  }
  for(const [index,u,d,h,count=1] of drops){
    const a=f.point(u,h,d);
    beam(c.b,f.point(u,h-.403,d),f.point(u,h+.116,d),.057,.064,metal);
    for(let k=0;k<count;k++)line(c,taps[index][levels-1-k],[a[0],a[1]-.117*k,a[2]],.238,.017);
  }
}
// Решётка в стальной раме, звенья сетки появляются вблизи.
export function mesh(c,f,a,b,h,col='#675345',spacing=.174){
  const z=paint(col),m=Math.ceil((b-a)/2.34);
  for(let j=0;j<=m;j++){
    const x=a+(b-a)*j/m,y=land(c,f,x);
    block(c.b,f,x-.034,x+.034,y-.171,y+h+.041,-.069,.003,z);
    if(j===m)break;
    const u=a+(b-a)*(j+1)/m,t=land(c,f,u);
    const p=(s,k)=>f.point(x+s,y+(t-y)*s/(u-x)+k,0);
    for(const k of [.084,h])beam(c.b,p(0,k),p(u-x,k),.037,.041,z);
    c.detail(n=>{
      const H=h-.085;
      for(let d=-H;d<u-x;d+=spacing){
        const p0=Math.max(d,0),p1=Math.min(d+H,u-x);
        for(const L of [-1,1]){
          const q=L<0?h:.085;
          beam(n,p(p0,q+L*(p0-d)),p(p1,q+L*(p1-d)),.009,.01,z);
        }
      }
    });
  }
  stop(c,f,a,b,-.06,.056);
}
export function lumber(c,f,u,d,w,h,col='#917357'){
  const base=land(c,f,u,d),color=paint(col);
  const p=Math.ceil(h/.116),step=h/p;
  const a=u-w*.5,b=u+w*.5;
  block(c.b,f,a+.148,b-.162,base-.322,base+h-.084,d-.417,d+.321,tone(color,.707));
  for(let i=0;i<p;i++){
    const t=base+i*step,q=Math.sin(9.717*i),m=Math.cos(3.732*i);
    block(c.b,f,a+.226*q,b+.21*m,t,t+step*.797,d-.418,d+.389+.036*q,tone(color,.796+.11*(i%4)));
  }
  stop(c,f,a,b,d-.417,d+.4);
}
export function heap(c,f,x,d,w,r,h,palette){
  const peak=f.point(x-.19*w,land(c,f,x,d)+h,d-.115*r);
  const p=(i,k)=>{
    const a=Math.PI*i/7,rad=(k ? .56 : 1)+.087*Math.cos(9*a);
    const u=x+rad*w*Math.cos(a),v=d+rad*r*Math.sin(a);
    return f.point(u,land(c,f,u,v)+(k?h*(.674+.123*Math.sin(4*a)):-.047),v);
  };
  for(let i=0;i<14;i++){
    const a=p(i,0),b=p(i+1,0),q=p(i,1),s=p(i+1,1);
    c.b.face(a,b,q,palette[i%4]);c.b.face(q,b,s,palette[(3*i+1)%4]);
    c.b.face(q,s,peak,palette[(3*i+2)%4]);
  }
  stop(c,f,x-.69*w,x+.69*w,d-.69*r,d+.69*r);
}
export function rearDoor(c,f,u,y,color){
  const height=Math.max(y,land(c,f,u,.266)+.169);
  block(c.b,f,u-.566,u+.559,height,height+2.103,-.028,.134,dark);
  plane(c.b,f,u-.47,u+.47,height,height+2.024,.153,paint(color));
  block(c.b,f,u-.36,u-.331,height+.957,height+1.19,.164,.219,trim);
  steps(c,f,u,height,1.503,.019,.864);
}
