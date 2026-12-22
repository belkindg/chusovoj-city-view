// Оси участка соответствуют длинным кромкам грядок и теплиц на снимке.
import { block, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { mix, pad, paint, tone, xz } from './newtown_forms.js';

const wood=paint('#745e47'),steel=paint('#747b77');
export const corners=(a,b,r,t)=>[[a,b],[r,b],[r,t],[a,t]];
export function plot(c,x,z,angle){
  const rad=angle*Math.PI/180;
  const f=wallFrame([x,z],[x+Math.cos(rad),z+Math.sin(rad)],0);
  const xy=(u,v)=>xz(f.point(u,0,-v));
  const p=(u,v,up=0)=>{
    const [x,z]=xy(u,v);
    return [x,c.at(x,z)+up,z];
  };
  const soil=(loop,color,lift=.051)=>pad(c,loop.map(a=>xy(...a)),color,lift);
  const hit=loop=>c.collision.insert([loop.map(a=>xy(...a))]);
  return {c,f,xy,p,soil,hit};
}

// A foundation is only a perimeter. Its interior remains walkable.
export function footing(site,x,z,w,d,height=.28,thickness=.29){
  const {c,p,soil}=site;
  const ring=corners(x,z,x+w,z+d);
  soil(ring,'#8b816d');
  const concrete=paint('#b6b2a3');
  for(let i=0;i<4;i++){
    const a=ring[i],b=ring[(i+1)%4];
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.5);
    for(let j=0;j<n;j++){
      const point=t=>p(...mix(a,b,t/n),height*.5-.022);
      const extra=thickness*n/(2*(i%2?d:w));
      beam(c.b,point(j-(j===0?extra:0)),point(j+1+(j===n-1?extra:0)),thickness,height+.044,concrete);
    }
  }
}

const scatter=q=>{const v=Math.sin(q*37.831)*24613.49;return v-Math.floor(v);};
export function grass({c,p},u,v,a,b,n,h=.65){
  const shades=['#75824b','#556e3c','#829055','#7d854a','#536636','#627842'].map(paint);
  c.detail(out=>{
    for(let i=0;i<n;i++){
      const t=i*1.873+u*.642+v;
      const phi=scatter(t)*Math.PI*2,r=Math.sqrt(scatter(t+7));
      const [x,y,z]=p(u+r*a*Math.cos(phi),v+r*b*Math.sin(phi),.009);
      for(let j=0;j<4;j++){
        const dx=Math.cos(t+j*1.55),dz=Math.sin(t+j*1.55);
        const top=h*(.55+.42*scatter(t)+.12*Math.sin(j*3.65)),w=.052+.037*scatter(j+t);
        out.face([x-w*dz,y,z+w*dx],[x+w*dz,y,z-w*dx],
          [x+.18*dx,y+top,z+.18*dz],shades[(i+j*2)%6]);
      }
    }
  });
}
const plant=['#667b3c','#819547','#4c763f','#546f3e','#788344','#5f7734'].map(paint);
const earth=['#725640','#685143','#654a38','#78634b'].map(paint);

// Low boarded beds, with the cut rows and cross-paths left between them.
export function beds({c,p},x,z,count,length,space,across=false,style=0){
  const width=space*.72;
  const pt=(u,v,h)=>across?p(x+v,z+u,h):p(x+u,z+v,h);
  for(let j=0;j<count;j++){
    const v=space*j;
    const n=Math.max(2,Math.ceil(length/1.8)),fill=earth[(j+style)%4];
    for(let i=0;i<n;i++){
      const a=length*i/n,b=length*(i+1)/n;
      c.b.quad(pt(a,v,.127),pt(b,v,.127),pt(b,v+width,.127),pt(a,v+width,.127),fill);
      for(const side of [v,v+width])
        beam(c.b,pt(a,side,.059),pt(b,side,.059),.042,.168,wood);
      if((j+style)%4!==2){
        for(const row of [.26,.74]){
          const d=v+row*width,h=.193+.033*((i+j)%3);
          const leaf=plant[(style+j*3+i)%6];
          c.b.quad(pt(a,d-.11,.14),pt(b,d-.11,.14),pt(b,d,h+.047),pt(a,d,h),leaf);
          c.b.quad(pt(a,d,h),pt(b,d,h+.047),pt(b,d+.11,.14),pt(a,d+.11,.14),leaf);
        }
      }
    }
    for(const u of [0,length])beam(c.b,pt(u,v,.055),pt(u,v+width,.055),.056,.187,wood);
    if((j+style)%4===2)continue;
    c.detail(out=>{
      for(let i=.19;i<length;i+=.38){
        const shade=plant[(style+j+Math.floor(i*5))%6];
        for(const row of [.26,.74]){
          const offset=v+row*width;
          const h=.26+.096*Math.sin(i*2+j)**2;
          out.face(pt(i-.105,offset,.173),pt(i+.16,offset,.173),pt(i,offset+.135,h),shade);
          out.face(pt(i-.132,offset,.19),pt(i+.16,offset,.19),pt(i,offset-.143,h),shade);
        }
      }
    });
  }
}

// Pale roofing panels on a frame. The side facing the observer can be
// open over a bed. The plinth reaches the soil even on a cross-slope.
export function greenhouse(site,x,z,length,width,arch=false,across=false,open=false){
  const {c,xy,hit}=site;
  const loop=corners(x,z,x+(across?width:length),z+(across?length:width));
  const heights=loop.map(q=>c.at(...xy(...q))),base=Math.max(...heights)+.1;
  const a=xy(x,across?z+length:z);
  const f=wallFrame(a,xy(x+(across?0:length),z),base);
  const pt=(u,v,h)=>f.point(u,h,-v);
  const y0=Math.min(...heights)-base-.18;
  const frame=paint(arch?'#d2d4c9':'#737a75');
  const glazing=['#afc4bb','#c3d1c8','#a1b9b3','#bdcbc4','#c8d1c5'].map(paint);
  const profile=arch?Array.from({length:9},(_,i)=>[width*(1-Math.cos(i*Math.PI/8))*.5,.59+1.62*Math.sin(i*Math.PI/8)]):
    [[0,1.59],[width*.5,2.18],[width,1.59]];
  const eave=profile[0][1],n=Math.round(length/(arch?1.08:1.29));
  block(c.b,f,0,length,y0,.035,-width,0,wood);
  const cap=profile.concat([[width,0],[0,0]]);
  for(const u of [0,length]){
    for(let i=0;i<cap.length;i++){
      const a=cap[i],b=cap[(i+1)%cap.length];
      c.b.face(pt(u,...a),pt(u,...b),pt(u,width/2,1),glazing[i%5]);
      beam(c.b,pt(u,...a),pt(u,...b),.046,.058,frame);
    }
    const center=width/2,offset=u===0?-.035:.035;
    for(const v of [center-.43,center+.43])
      beam(c.b,pt(u+offset,v,0),pt(u+offset,v,1.81),.056,.05,steel);
    for(const h of [.12,.94,1.81])beam(c.b,pt(u+offset,center-.43,h),pt(u+offset,center+.43,h),.057,.06,steel);
  }
  for(let i=0;i<n;i++){
    const a=i*length/n,b=(i+1)*length/n;
    for(let j=0;j<profile.length-1;j++){
      const q=profile[j],r=profile[j+1];
      const color=glazing[(i+2*j)%5];
      c.b.quad(pt(a,...q),pt(b,...q),pt(b,...r),pt(a,...r),color);
      if(i)beam(c.b,pt(a,...q),pt(a,...r),.043,.055,frame);
    }
    for(const v of [0,width]){
      if(!open||i===0||i===n-1||v===width){
        c.b.quad(pt(a,v,0),pt(b,v,0),pt(b,v,eave),pt(a,v,eave),tone(glazing[i%5],.77));
      }else{
        beam(c.b,pt(a,v,.35),pt(b,v,.35),.058,.066,frame);
      }
      if(i)beam(c.b,pt(a,v,0),pt(a,v,eave),.049,.057,frame);
    }
  }
  for(const [v,h]of [profile[0],profile[profile.length>>1],profile.at(-1)])
    beam(c.b,pt(0,v,h),pt(length,v,h),.055,.069,frame);
  if(open)for(const v of [.53,width-.53])
    block(c.b,f,.12,length-.12,.06,.33,-v-.32,-v+.32,plant[2]);
  hit(loop);
}

export function planks({c,p},a,b,height,color,gate=false){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const col=paint(color);
  const f=wallFrame(xz(p(...a)),xz(p(...b)),0);
  const at=(i,h,d=0)=>{
    const [x,,z]=f.point(i,0,d);
    return [x,c.at(x,z)+h,z];
  };
  const n=Math.ceil(len/2.48);
  for(let i=0;i<n;i++){
    const l=len*i/n,r=len*(i+1)/n;
    c.b.quad(at(l,-.015),at(r,-.015),at(r,height),at(l,height),col);
    for(const h of [.28,height-.29])beam(c.b,at(l,h,.054),at(r,h,.054),.065,.082,tone(col,.75));
    if(gate)beam(c.b,at(l,.25,.068),at(r,height-.26,.068),.061,.073,tone(col,.73));
  }
  for(let i=0;i<=n;i++)beam(c.b,at(len*i/n,-.11),at(len*i/n,height+.08),.113,.119,wood);
  c.detail(out=>{
    for(let i=.12;i<len-.06;i+=.158){
      for(const d of [-.017,.017]){
        out.quad(at(i,0,d),at(i+.021,0,d),at(i+.021,height,d),at(i,height,d),tone(col,.55));
      }
    }
  });
  c.collision.insert([[[0,-.072],[len,-.072],[len,.072],[0,.072]].map(([u,d])=>xz(f.point(u,0,d)))]);
}

export function lumber(site,x,z,length,width,height){
  const {c,f,xy,hit}=site;
  const polygon=corners(x,z,x+length,z+width);
  const h=polygon.map(q=>c.at(...xy(...q)));
  const y=Math.max(...h)+.089;
  for(const a of [x+.34,x+length-.47])
    block(c.b,f,a,a+.154,Math.min(...h)-.1,y,-z-width,-z,wood);
  const boards=['#8f7256','#ab8963','#80634b','#997550','#ba9c71'].map(paint);
  const rows=Math.round(height/.114),count=Math.ceil(width/.245);
  for(let j=0;j<rows;j++){
    const bottom=y+j*.114;
    for(let i=0;i<count;i++){
      const edge=-z-width+width*i/count+.037*Math.cos(j);
      const seed=j*count+i;
      const left=x-.081+scatter(seed)*.214;
      block(c.b,f,left,left+length+.17*scatter(seed+8),bottom,bottom+.107,
        edge,edge+width/count-.014,boards[(j*3+i*2)%5]);
    }
  }
  if(height>.38)hit(polygon);
}
