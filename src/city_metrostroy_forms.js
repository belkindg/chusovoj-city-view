// Street elevations and garden details for the Метростроевская and Балашова plots.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,trim,metal,mix} from './newtown_forms.js';
import {rectangle} from './fox_base_forms.js';
import {floorAt} from './old_rail_forms.js';

export const aged=paint('#735a44'),iron=paint('#4b4540');
export const concrete=paint('#b8b4a7'), red=paint('#9a3e3b');
export const front=(r,i,y)=>wallFrame(r[i],r[(i+1)%r.length],y);
export const footprint=(c,f,l,r,back,out)=>c.collision.insert([rectangle(f,l,r,back,out)]);
export const grade=(c,f)=>(x,y,d=0)=>f.point(x,floorAt(c,f,x,d)+y,d);

export function boards(c,f,low,top,col,step=.18,l=0,r=f.length){
  const k=paint(col);
  plane(c.b,f,l,r,low,top,.006,k);
  c.detail(b=>{
    for(let i=0,y=low;y<top;i++,y+=step){
      const h=Math.min(y+step,top),ink=tone(k,.96+.119*Math.sin(i*3.72));
      plane(b,f,l,r,y,h,.014,ink);
      plane(b,f,l,r,h-.015,h,.022,tone(ink,.61));
    }
  });
}

// These fences replace only the photographed portions of the street frontage.
export function sheet(c,a,z,height,col,step=2.58){
  const f=wallFrame(a,z,0),p=grade(c,f),n=Math.ceil(f.length/step),k=paint(col);
  footprint(c,f,0,f.length,-.048,.047);
  for(let i=0;i<=n;i++){
    const x=i*f.length/n,l=(i-1)*f.length/n;
    beam(c.b,p(x,-.092),p(x,height+.05),.085,.089,tone(k,.59));
    if(!i)continue;
    c.b.quad(p(l,.045),p(x,.045),p(x,height),p(l,height),i%2?k:tone(k,.945));
    beam(c.b,p(l,height),p(x,height),.047,.053,tone(k,.82));
  }
  c.detail(b=>{
    for(let x=.074;x<f.length-.058;x+=.143){
      b.quad(p(x,.054,.019),p(x+.032,.054,.019),p(x+.032,height,.019),p(x,height,.019),tone(k,.69));
      b.quad(p(x+.031,.054,.019),p(x+.047,.054,.015),p(x+.047,height,.015),p(x+.031,height,.019),tone(k,1.19));
    }
  });
  return f;
}
export function pales(c,a,z,h,col,rounded=false){
  const f=wallFrame(a,z,0),p=grade(c,f),n=Math.ceil(f.length/2.43),k=paint(col);
  const post=tone(k,.73),spacing=rounded?.159:.171;
  footprint(c,f,0,f.length,-.066,.076);
  for(let i=0;i<=n;i++){
    const x=i*f.length/n,l=(i-1)*f.length/n;
    beam(c.b,p(x,-.16),p(x,h-.03),.094,.091,post);
    if(i)for(const y of [.22,h*.78])beam(c.b,p(l,y),p(x,y),.057,.078,post);
  }
  for(let j=0,l=.01;l<f.length-.084;j++,l+=spacing){
    const r=l+.119,shift=.01*Math.sin(j*.482);
    const y=h-.044+.014*Math.sin(j*3.18),fill=tone(k,.91+.179*Math.sin(j*1.84));
    c.b.quad(p(l,.047,.051),p(r,.047,.051),p(r+shift,y,.051),p(l+shift,y,.051),fill);
    if(rounded)c.b.quad(p(l,y,.051),p(r,y,.051),p(r-.032,y+.04,.051),p(l+.032,y+.04,.051),fill);
  }
  return f;
}

// Weeds between the slats, aggregate and rough sward along the shoulders.
export function weeds(c,f,x1,x2,d,span,height,count){
  c.detail(b=>{
    const leaf=['#697137','#879049','#576236','#9a874d','#8a8547'].map(paint);
    for(let j=0;j<count;j++){
      const x=x1+(x2-x1)*(j+.5+.42*Math.cos(8.2*j+d))/count,v=d+span*.5*Math.sin(j*7.3+x1);
      const h=height*(.712+.272*Math.sin(j*5.43+d)),y=floorAt(c,f,x,v);
      for(let k=0;k<5;k++){
        const t=2.414*k+2*j,dx=Math.sin(t),dz=Math.cos(t),w=.038+.014*Math.cos(4*t);
        const q=(s,l,vh)=>f.point(x+dx*s-dz*l,y+vh,v+dz*s+dx*l);
        const u=h*(.864+.192*Math.sin(k*7.46)),ink=leaf[(j+k)%5];
        const a=q(-w,.115,.57*u),r=q(w,.115,.57*u);
        b.quad(q(-w,.054,-.046),q(w,.054,-.046),r,a,ink);
        b.face(a,r,q(.02,.227+.155*Math.cos(j+k),u),ink);
        if(k<3)b.face(q(-w,.12,.22*u),q(w,.12,.51*u),q(.01,.32,.63*u),leaf[(j+2*k)%5]);
        if(k===1&&j%3===1)b.face(q(-.027,.11,.93*u),q(.023,.14,.938*u),q(.018,.183,1.087*u),leaf[3]);
      }
    }
  });
}

// Dense patches of low scrub on the sites of the old houses.
export function scrub(c,f,x,d,w,h){
  const p=grade(c,f);
  for(let j=0;j<3;j++){
    const u=x+w*.44*(j-1),v=d+.25*w*Math.cos(4.9*j+x);
    const t=h*(.79+.205*Math.sin(8.74*j+d)),radius=w*(.42+.13*Math.cos(j+x));
    const tip=p(u,t,v),base=p(u,-.052,v);
    const edge=(i,up)=>{
      const a=i*Math.PI/3,r=radius*(up?.68:1);
      return p(u+r*Math.sin(a),t*(up?.78:.29)+.13*Math.cos(a*2.9+j),v+r*Math.cos(a));
    };
    for(let i=0;i<6;i++){
      const a=edge(i,0),b=edge((i+1)%6,0),g=edge(i,1),q=edge((i+1)%6,1);
      const k=tone(j===1?'#607b39':'#526837',.99+.142*Math.sin(4.91*i+x));
      c.b.face(base,b,a,tone(k,.73));
      c.b.quad(a,b,q,g,k);
      c.b.face(g,q,tip,tone(k,1.14));
    }
  }
}
export function heap(c,f,x,d,rx,rz,h,col){
  const p=grade(c,f),n=13,peak=p(x+.13*rx,h,d-.08*rz);
  function edge(i,t){
    const angle=i*2*Math.PI/n,dist=t*(1+.124*Math.sin(i*4.83+x));
    return p(x+rx*Math.sin(angle)*dist,t===1?.062:h*(.48+.15*Math.cos(i*2.81)),d+rz*Math.cos(angle)*dist);
  }
  for(let j=0;j<n;j++){
    const k=(j+1)%n,a=edge(j,1),r=edge(k,1),s=edge(j,.58),t=edge(k,.58);
    const ink=tone(col,.95+.082*Math.sin(j*4.1));
    const tri=(...v)=>c.stone.face(...v,ink,v.map(([u,,d])=>[u/2.8,d/2.8]));
    tri(a,r,t);tri(t,s,a);tri(s,t,peak);
  }
  if(h>.47)footprint(c,f,x-rx*.57,x+rx*.57,d-rz*.54,d+rz*.54);
}

// A wicket and independent leaves in a run of profiled sheet.
export function gate(c,f,l,w,h,col,letter=false){
  const p=grade(c,f),ink=tone(col,.63),r=l+w;
  const post=(x,h)=>beam(c.b,p(x,.01,.09),p(x,h,.09),.073,.085,ink);
  for(const x of [l,l+w/2,r,r+1.08])post(x,h+.08);
  for(const y of [.092,h-.055])beam(c.b,p(l,y,.08),p(r+1.08,y,.08),.06,.059,ink);
  beam(c.b,p(r+.78,.91,.15),p(r+.78,1.08,.15),.064,.061,trim);
  if(letter){
    const y=floorAt(c,f,r+.36,.105)+1.15;
    block(c.b,f,r+.16,r+.56,y-.22,y+.235,.098,.251,metal);
    plane(c.b,f,r+.206,r+.513,y+.088,y+.128,.259,iron);
    block(c.b,f,r+.13,r+.59,y+.22,y+.251,.065,.289,concrete);
  }
  c.detail(b=>{
    for(const x of [l,r])for(const y of [.31,h-.36])beam(b,p(x-.086,y,.148),p(x+.086,y,.148),.087,.085,metal);
    beam(b,p(l+w/2-.154,1.08,.143),p(l+w/2+.165,1.08,.143),.07,.073,metal);
  });
}
export function gas(c,points,width=.047){
  const yellow=paint('#dbac36');
  for(let j=1;j<points.length;j++)pipe(c.b,[points[j-1],points[j]],width,yellow,7,true);
}

// A measured roof section, with knee points for the broken slopes.
// The front and rear planes of the gables coincide with the wall faces.
export function folded(c,f,depth,profile,roof,end,cap=trim,over=.35,omit=-1){
  const p=f.point,low=profile[0][1]-.02,cover=paint(roof);
  for(let j=1;j<profile.length;j++){
    const [l,y]=profile[j-1],[r,t]=profile[j],edge=tone(cover,.75);
    for(const d of [0,-depth]){
      if(omit===(d===0?0:2))continue;
      const a=p(l,low,d),b=p(r,low,d),g=p(l,y,d),k=p(r,t,d);
      c.b.quad(a,b,k,g,paint(end));
    }
    const m=(t-y)/(r-l),x=j===1?l-over:l,v=j===profile.length-1?r+over:r;
    const a=p(x,y+(x-l)*m,over),b=p(v,t+(v-r)*m,over);
    const g=p(x,y+(x-l)*m,-depth-over),k=p(v,t+(v-r)*m,-depth-over);
    c.b.quad(a,b,k,g,cover);
    for(const [A,B]of [[a,b],[g,k]])beam(c.b,A,B,.145,.162,paint(cap));
    beam(c.b,a,g,.154,.147,tone(cover,1.17));
    if(j===profile.length-1)beam(c.b,b,k,.152,.146,edge);
    c.detail(n=>{
      for(let d=.35;d<depth;d+=.58){
        const s=d/depth;
        beam(n,mix(a,g,s),mix(b,k,s),.043,.042,edge);
      }
    });
  }
}

// Upper sashes follow the two pitches of the roof.
export function slopedLight(c,f,l,r,y,topL,topR,n=3,divider=0,d=0){
  const p=(x,h,v)=>f.point(x,h,d+v),s=(x)=>topL+(topR-topL)*(x-l)/(r-l);
  const pane=(x1,x2,dz,offset,ink)=>{
    c.b.quad(p(x1,y+offset,dz),p(x2,y+offset,dz),p(x2,s(x2)-offset,dz),p(x1,s(x1)-offset,dz),ink);
  };
  pane(l-.042,r+.042,.045,-.05,iron);
  pane(l,r,.064,0,trim);
  for(let i=0;i<n;i++){
    const x=l+(r-l)*i/n;
    pane(x+(i?.034:.084),x+(r-l)/n-(i===n-1?.084:.034),.078,.083,paint(i===1?'#334852':'#4a5a5c'));
  }
  if(divider)plane(c.b,f,l,r,divider-.052,divider+.052,d+.098,trim);
  block(c.b,f,l-.074,r+.074,y-.073,y+.012,d+.015,d+.198,trim);
}

// A real recessed opening through one gable. The wall is clipped at the jambs
// so the railing and shaded rear wall are visible from oblique viewpoints.
export function recessed(c,f,section,l,r,lo,hi,depth,col,lining){
  const p=f.point,wall=paint(col),w=paint(lining),base=section[0][1]-.012;
  for(let j=1;j<section.length;j++){
    const [a,b]=section[j-1],[x,y]=section[j],s=u=>b+(u-a)*(y-b)/(x-a);
    const stops=[a,...[l,r].filter(u=>u>a&&u<x),x];
    for(let i=1;i<stops.length;i++){
      const v=stops[i-1],t=stops[i],notch=v>=l&&t<=r;
      const q=notch?hi:base;
      if(q<=Math.min(s(t),s(v)))c.b.quad(p(v,q),p(t,q),p(t,s(t)),p(v,s(v)),wall);
      if(notch&&lo>base)plane(c.b,f,v,t,base,lo,0,wall);
    }
  }
  for(const x of [l,r])c.b.quad(p(x,lo),p(x,hi),p(x,hi,-depth),p(x,lo,-depth),w);
  for(const h of [lo,hi])c.b.quad(p(l,h),p(r,h),p(r,h,-depth),p(l,h,-depth),tone(w,.74));
  plane(c.b,f,l,r,lo,hi,-depth,tone(w,.52));
  plane(c.b,f,l+.44,l+1.32,lo,Math.min(hi,lo+2.11),-depth+.013,tone(w,.72));
  plane(c.b,f,l+.52,l+1.24,lo+.86,Math.min(hi,lo+2.04),-depth+.027,paint('#303b3d'));
}

export function tileCourses(c,f,L,y,rise,col,over){
  c.detail(b=>{
    const mid=f.length/2;
    for(const sign of [-1,1]){
      for(let i=.27;i<mid+over;i+=.305){
        const x=mid+i*sign,h=y+rise*(1-i/mid);
        beam(b,f.point(x,h,over),f.point(x,h,-L-over),.038,.041,tone(col,.71));
      }
    }
  });
}
