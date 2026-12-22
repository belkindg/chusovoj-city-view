// Old timber house on the river side. The 2013 pass shows different finishes
// at the two ends of one roof, not two full-height apartment blocks.
// Roof and trim use that pass and the 2022 overhead view. The rear is inferred.
import { block, plane, wallFrame } from './architecture.js';
import { beam, pipe } from './plant.js';
import { paint, trim, tone, xz, light, mix } from './newtown_forms.js';
import { datum, walls, grade, door, strip, apron, canopy } from './old_inner_forms.js';

const timber=paint('#a48161'), old=paint('#876849'), pine=paint('#37805d');
const green=paint('#327555'), sea=paint('#78ae9d'), blue=paint('#406da4');
const tile=paint('#a64d3e'), red=paint('#8f3c34'), brown=paint('#6b4d3f');
const iron=paint('#54504a');
function window(c,f,u,w=1.56,frame=blue,seed=1){
  const y=.99,h=1.47,a=u-w/2,r=u+w/2;
  const tall=frame===blue;
  for(const x of [a-.113,r])block(c.b,f,x,x+.116,y-.126,y+h+.138,.022,.15,frame);
  for(const t of [y-.112,y+h])block(c.b,f,a-.14,r+.14,t,t+.117,.018,.154,frame);
  light(c,f,u,y,w,h,w>1.54?3:2,seed,trim,.074,false);
  c.detail(b=>{
    const q=f.point;
    plane(b,f,a+.064,a+.49,y+1.02,y+1.066,.196,trim);
    block(b,f,a-.16,r+.16,y+h+.084,y+h+.146,.074,.238,tone(frame,1.19));
    if(tall){
      for(const x of [a-.059,r+.059]){
        const h0=y+1.217;
        b.quad(q(x-.042,h0,.163),q(x,h0+.11,.163),q(x+.042,h0,.163),q(x,h0-.11,.163),trim);
      }
      b.quad(q(u-.137,y-.061,.161),q(u,y-.008,.161),q(u+.137,y-.061,.161),q(u,y-.096,.161),trim);
    }
    plane(b,f,r-.4,r-.1,y+.11,y+h-.081,.157,paint(seed%2?'#c6b0a3':'#a39489'));
  });
}
function boards(c,f,l,r,top,fill,vertical=false){
  const lo=grade(c,f,(l+r)/2)+.4;
  plane(c.b,f,l,r,lo,top,.023,fill);
  c.detail(b=>{
    if(vertical){
      for(let u=l+.05;u<r-.04;u+=.179)plane(b,f,u,u+.016,lo,top,.027,tone(fill,.8));
    }else{
      for(let y=lo+.06;y<top;y+=.173)plane(b,f,l,r,y,y+.016,.027,tone(fill,.71));
    }
  });
}
function fence(c,f,a,r,d,wire=false,col='#928071'){
  const n=Math.ceil((r-a)/2.19);
  const p=(u,h)=>f.point(u,grade(c,f,u,d)+h,d);
  const posts=wire?iron:paint('#6f5c51');
  c.collision.insert([strip(f,a,r,d-.041,d+.041)]);
  for(let j=0;j<=n;j++){
    const u=a+(r-a)*j/n;
    beam(c.b,p(u,-.13),p(u,wire?1.47:1.06),.085,.086,posts);
    if(!j)continue;
    const v=u-(r-a)/n;
    for(const y of wire?[.11,1.36]:[.22,.78])beam(c.b,p(v,y),p(u,y),.046,wire?.028:.077,posts);
  }
  c.detail(b=>{
    if(wire){
      for(let u=a;u<r-.01;u+=.207)for(const dir of [-1,1]){
        const left=Math.max(a,u+Math.min(0,dir*.93)),right=Math.min(r,u+Math.max(0,dir*.93));
        const y=x=>.119+(x-u)/(dir*.93)*1.23;
        beam(b,p(left,y(left)),p(right,y(right)),.009,.009,posts);
      }
    }else{
      for(let i=0,u=a+.02;u<r-.119;u+=.159,i++){
        const slant=.021*Math.sin(i*17),height=.99+.067*Math.cos(i*2.1);
        const hue=tone(col,[.88,1,.72,.94,1.16][i%5]);
        b.quad(p(u,.082),p(u+.095,.082),p(u+.095+slant,height),p(u+slant,height),hue);
        b.face(p(u+slant,height),p(u+.095+slant,height),p(u+.046+slant,height+.063),hue);
      }
    }
  });
}

// Both front gables run right through to the back wall. The longitudinal
// ridge meets each cross ridge in a valley, with no internal roof faces.
function twinRoof(c,P){
  const low=3.21,high=6.17,front=.36,back=-13.22,mid=-6.37;
  const q=(x,z,h)=>P(x,z,h);
  const faces=(a,b,d,e,col,n)=>{
    c.b.quad(a,b,d,e,col);
    c.detail(bb=>{
      for(let j=1;j<n;j++)beam(bb,mix(a,b,j/n),mix(e,d,j/n),.042,.054,tone(col,.77));
      for(const t of [.239,.488,.733])beam(bb,mix(a,e,t),mix(b,d,t),.046,.056,tone(col,.81));
    });
  };
  const roof=(l,r,x,w,sgn)=>{
    const a=q(l,front,low),b=q(l,back,low),d=q(r,front,low),e=q(r,back,low);
    const f=q(x,front,high),g=q(x,mid,high),h=q(x,back,high);
    faces(a,b,h,f,tile,23);
    c.b.face(d,f,g,tile);c.b.face(e,g,h,tile);
    beam(c.b,a,b,.158,.14,tone(red,.78));
    beam(c.b,f,h,.206,.154,tone(tile,.76));
    for(const [A,B,M,z]of [[a,d,f,0],[b,e,h,sgn>0?-12.92:-12.39]]){
      const fill=sgn>0?timber:old;
      const tip=q(x,z,high);
      c.b.face(q(l,z,low-.025),q(r,z,low-.025),tip,fill);
      for(const end of [A,B])beam(c.b,end,M,.129,.154,tone(old,1.16));
      beam(c.b,A,B,.33,.114,tone(tile,.91));
      c.detail(bb=>{
        for(let u=Math.min(l,r)+.155;u<Math.max(l,r);u+=.179){
          const k=1-Math.abs(u-x)/(Math.abs(l-r)/2);
          if(k>.041)beam(bb,q(u,z+.029,low),q(u,z+.029,low+(high-low)*k-.058),.018,.018,tone(fill,.59));
        }
      });
    }
    const f0=wallFrame(xz(q(x+2,0,0)),xz(q(x-2,0,0)),q(x,0,0)[1]);
    light(c,f0,2,3.54,.93,1.01,2,w,'#91806d',.059,false);
    for(const [a,b]of [[d,g],[e,g]])beam(c.b,a,b,.123,.071,tone(tile,.87));
    return [d,e,g];
  };
  const west=roof(-.39,8.11,3.86,3,1),east=roof(38.56,29.95,34.255,6,-1);
  for(const i of [0,1]){
    faces(west[i],east[i],east[2],west[2],i?red:tile,47);
    beam(c.b,west[i],east[i],.125,.154,old);
  }
  beam(c.b,west[2],east[2],.171,.121,tone(tile,.8));
}

export function timberHouse(c,r){
  const Y=datum(c,r),e=3.23;
  const base=wallFrame(r[1],r[0],Y),P=(x,z,h)=>base.point(x,h,-z);
  const xy=(x,z)=>xz(P(x,z,0));
  const along=(x1,x2,z=0)=>wallFrame(xy(x2,z),xy(x1,z),Y);
  const front=along(0,38.19),face=walls(c,r,Y,e,
    [timber,timber,old,old,'#936651',green,green,green,green],'plaster','#726b60',.43);
  const west=face[1],east=face[7];
  boards(c,front,0,18.85,e,green,true);
  boards(c,front,18.85,30.09,e,timber);
  boards(c,front,30.09,38.19,e,timber,true);
  boards(c,west,0,west.length,e,timber);
  boards(c,east,0,east.length,e,pine,true);
  twinRoof(c,P);
  // A small longitudinal lean-to over the projecting rear vestibule.
  const roof=[P(11.29,-15.42,3.26),P(19.91,-15.42,3.26),P(19.91,-11.69,3.82),P(11.29,-11.69,3.82)];
  c.b.quad(...roof,paint('#7c5040'));
  for(const i of [1,3])c.b.face(roof[i],roof[(i+1)%4],P(i===1?19.68:11.52,-11.68,3.17),old);
  beam(c.b,roof[0],roof[1],.14,.163,old);
  for(const f of [face[2],face[6]]){
    for(let u=1.38;u<f.length-1;u+=3.35)window(c,f,u,1.34,f===face[2]?sea:blue,Math.round(u));
  }
  door(c,face[4],5.81,'#614d46',.96,false);
  window(c,face[4],2.21,1.36,sea,4);
  // Street facade, read from the west end towards the painted half.
  for(const [x,w]of [[2.69,1.39],[5.26,1.89],[8.85,1.11]])window(c,front,38.19-x,w,sea,Math.round(x));
  for(const [x,w]of [[20.89,1.39],[23.66,1.49],[26.54,1.49],[28.79,1.14],[32.97,1.83],[35.81,1.42]])
    window(c,front,38.19-x,w,blue,Math.floor(x));
  for(const [s,w]of [[1.81,2.09],[5.09,1.72],[11.25,1.38]])window(c,west,s,w,sea,2);
  window(c,east,10.59,2.45,blue,2);
  window(c,east,3.15,1.55,blue,3);
  for(const u of [.12,8.11,30.08,38.04]){
    const t=u>10?sea:trim;
    block(c.b,front,u-.09,u+.091,.36,e,.021,.077,t);
    c.detail(b=>{
      for(const y of [.76,1.96,2.92])b.quad(front.point(u-.075,y,.087),front.point(u,y+.15,.087),front.point(u+.075,y,.087),front.point(u,y-.15,.087),u>10?old:blue);
    });
  }
  for(const u of [7.83,31.12]){
    const center=front.point(u,2.72,.32);
    c.detail(b=>{
      const p=(a,w)=>front.point(u+w*Math.cos(a),2.72+w*Math.sin(a),.39);
      for(let j=0;j<13;j++)b.face(center,p(j*Math.PI*2/13,.281),p((j+1)*Math.PI*2/13,.281),trim);
      beam(b,front.point(u,2.39,.01),center,.036,.054,iron);
    });
  }

  const porch=(l,r,d,col)=>{
    const ring=[xy(l,0),xy(r,0),xy(r,d),xy(l,d)];
    c.collision.insert([ring]);
    const sides=walls(c,ring,Y,2.83,[null,col,col,col],'plaster',tone(col,.72),.49);
    const top=t=>P(t,.01,3.18);
    c.b.face(top(r),P(r,d,2.83),P(r,0,2.83),col);
    c.b.face(top(l),P(l,d,2.83),P(l,0,2.83),col);
    canopy(c,front,38.19-r-.065,38.19-l+.065,3.19,d+.31,col===red?'#9f4236':'#929598',false,.386);
    return sides;
  };
  const veranda=porch(9.84,16.86,1.76,red);
  light(c,veranda[2],4.37,1.06,4.72,1.49,7,4,trim);
  light(c,veranda[3],.835,1.06,1.38,1.49,2,1,trim);
  door(c,veranda[2],1.017,'#633e39',1.01,false,false,.248);
  const lobby=porch(16.92,19.04,1.59,green);
  door(c,lobby[2],1.04,'#3d6355',1.34,false,false,.28);
  apron(c,front,19.28,23.1,3.41,'#ad9f89');
  door(c,west,8.74,'#66564b',.99,false,false,.25);
  canopy(c,west,7.26,10.13,2.99,1.57,'#b7b7aa',true);
  door(c,east,7.02,'#42614c',1.01,false);
  canopy(c,east,5.43,8.66,2.98,1.71,'#507561',true);

  fence(c,front,28.34,38.19,2.21,true);
  fence(c,front,23.19,28.35,2.64,false,'#90594c');
  fence(c,front,.15,18.84,2.74,false,'#917665');
  fence(c,west,-2.21,7.62,2.16,true);
  fence(c,west,9.29,12.77,2.16,false,'#829183');
  // Smaller wooden rail below the utility line on the green side.
  const support=x=>{
    const h=grade(c,front,x,2.53);
    block(c.b,front,x-.048,x+.047,h-.22,4.65,2.47,2.58,iron);
    return front.point(x,4.29,2.518);
  };
  const a=support(1.24),b=support(12.56);
  pipe(c.b,[a,b],.095,paint('#a2917d'),8,true);
}
