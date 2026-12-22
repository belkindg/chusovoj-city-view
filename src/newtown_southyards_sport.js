import { beam } from './plant.js';
import { paint, mix } from './newtown_forms.js';
import { local, patch, obstacle, scuff } from './newtown_southyards_ground.js';

const chalk=paint('#e3e1ca'),frame=paint('#365c54'),wire=paint('#536960');
const red=paint('#b64730'),aged=paint('#b1a790'),steel=paint('#706d5d');
const surfaces={sand:'#c4ad86',gravel:'#b5a68c',court:'#537765',dirt:'#ad9871',grit:'#8b8881',volley:'#b3a68c'};
const sides=[-1,1];
const up=([x,y,z],h)=>[x,y+h,z];

// A line strip is sampled at ground height on both edges so that even the
// outside arc does not cross through the playing surface on the hillside.
function paintLines(b,p){
  const at=(u,v)=>p.foot(u,v,.021);
  const stripe=(x,z,u,v,width=.105)=>{
    const dx=u-x,dz=v-z,n=Math.hypot(dx,dz),k=Math.ceil(n/.86);
    const [cx,cz]=[-dz*width/(2*n),dx*width/(2*n)];
    let q=at(x-cx,z-cz),r=at(x+cx,z+cz);
    for(let j=1;j<=k;j++){
      const X=x+dx*j/k,Z=z+dz*j/k;
      const a=at(X-cx,Z-cz),d=at(X+cx,Z+cz);
      b.quad(q,r,d,a,chalk);
      q=a;r=d;
    }
  };
  const arc=(u,radius,start,sweep)=>{
    const pt=(r,a)=>at(u+r*Math.cos(a),r*Math.sin(a));
    const n=Math.ceil(Math.abs(radius*sweep)/.59);
    for(let i=0;i<n;i++){
      const a=start+sweep*i/n,d=start+sweep*(i+1)/n;
      b.quad(pt(radius-.053,a),pt(radius+.053,a),pt(radius+.053,d),pt(radius-.053,d),chalk);
    }
  };
  for(const s of sides){
    stripe(14*s,-7.5,14*s,7.5);
    stripe(-14,s*7.5,14,7.5*s);
    stripe(8.2*s,-2.45,8.2*s,2.45);
    for(const d of sides){
      stripe(8.2*s,d*2.45,14*s,d*2.45);
      stripe(12.45*s,d*6.6,14*s,d*6.6);
    }
    arc(8.2*s,1.8,s*Math.PI/2,Math.PI);
    arc(12.45*s,6.6,s*Math.PI/2,Math.PI);
  }
  stripe(0,-7.5,0,7.5);
  arc(0,1.8,0,2*Math.PI);
}

function basket(c,p,s){
  const b=c.b;
  const base=p.foot(12.52*s,0)[1]-p(0,0)[1];
  const point=(u,v,h)=>p(s*u,v,base+h);
  const brace=(u,v,h,x,z,y,w,col)=>beam(b,point(u,v,h),point(x,z,y),w,w,col);
  beam(b,p.foot(14.961*s,0,-.128),point(14.961,0,3.68),.14,.14,frame);
  brace(14.961,0,3.66,12.93,0,3.66,.111,frame);
  brace(14.961,0,2.63,13.24,0,3.66,.09,frame);
  beam(b,point(12.9,-.91,3.46),point(12.9,.91,3.46),.073,1.076,chalk);
  brace(12.88,0,3.04,12.53,0,3.04,.065,red);
  const ring=(i,h=3.05,r=.231)=>point(12.51+r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6),h);
  for(let i=0;i<12;i++)beam(b,ring(i),ring(i+1),.033,.035,red);
  c.detail(n=>{
    for(const end of sides){
      const x=12.853;
      const v=.314*end;
      n.quad(point(x,v,3.048),point(x,v,3.513),point(x,v+.048*end,3.513),point(x,v+.048*end,3.048),red);
      const y=end===1?3.485:3.048;
      n.quad(point(x,-.339,y),point(x,.339,y),point(x,.339,y+.041),point(x,-.339,y+.041),red);
    }
    for(let i=0;i<12;i+=2){
      const a=ring(i+1,2.69,.154);
      for(const j of [i,i+2])n.quad(ring(j),ring(j+.12),up(a,.012),a,chalk);
    }
  });
}

function goal(c,p,dir,depth,vintage){
  const b=c.b,white=vintage?aged:chalk;
  const at=(u,v,h)=>p.foot(u*dir,v,h);
  const cross=at(depth,0,2.04)[1]-p(0,0)[1];
  const post=z=>p(dir*depth,z,cross);
  beam(b,post(-1.55),post(1.55),.091,.091,white);
  for(const z of [-1.513,1.513]){
    beam(b,at(depth,z,-.058),post(z),.083,.087,white);
    beam(b,at(depth+.965,z,.013),post(z),.063,.071,vintage?steel:frame);
    beam(b,at(depth,z,.043),at(depth+.965,z,.043),.057,.073,vintage?steel:frame);
    if(!vintage)for(let j=0;j<3;j++){
      const q=mix(at(depth,z,0),post(z),.1+j*.347);
      beam(b,q,up(q,.28),.097,.097,red);
    }
  }
  beam(b,at(depth+.965,-1.51,.05),at(depth+.965,1.51,.05),.063,.056,vintage?steel:frame);
  if(!vintage)c.detail(n=>{
    for(let i=-7;i<=7;i++){
      const v=i*.2;
      const d=at(depth+.965,v,.05);
      n.quad(d,at(depth+.965,v+.015,.05),post(v+.015),post(v),aged);
    }
    for(let i=1;i<11;i++){
      const side=z=>mix(at(depth+.965,z,.05),post(z),i/11);
      n.quad(side(-1.53),side(1.53),up(side(1.53),.016),up(side(-1.53),.016),aged);
    }
  });
}

function cage(c,p,x,z,u,v,height){
  const b=c.b,n=Math.ceil(Math.hypot(u-x,v-z)/2.7);
  const at=(i,h)=>p.foot(x+(u-x)*i/n,z+(v-z)*i/n,h);
  for(let i=0;i<=n;i++){
    beam(b,at(i,-.18),at(i,height+.059),.079,.081,frame);
    if(i===n)break;
    for(const h of [.124,height])beam(b,at(i,h),at(i+1,h),.058,.064,frame);
  }
  // Only the large mesh is visible from a distance. Use strips for the welded
  // wire and keep the two openings aligned with the paths to the courtyards.
  c.detail(q=>{
    for(let i=0;i<n;i++){
      for(let j=1;j<12;j++){
        const k=i+j/12;
        q.quad(at(k,.13),at(k+.007,.13),at(k+.007,height),at(k,height),wire);
      }
      for(let h=.364;h<height-.1;h+=.232){
        q.quad(at(i,h),at(i+1,h),at(i+1,h+.016),at(i,h+.016),wire);
      }
    }
  });
  obstacle(c,p,Math.min(x,u)-.045,Math.max(x,u)+.045,Math.min(z,v)-.045,Math.max(z,v)+.045);
}

function volleyball(c,p){
  const b=c.b;
  for(const v of [-5.22,5.22]){
    beam(b,p.foot(0,v,-.116),p(0,v,2.625),.103,.106,steel);
    beam(b,p(0,v,1.83),p(0,v,2.615),.109,.113,chalk);
  }
  const point=(v,h)=>p(0,v,h+.115*(v/5.22)**2);
  for(const s of sides){
    beam(b,point(0,2.244),point(s*5.22,2.244),.033,.071,chalk);
    beam(b,point(0,1.315),point(s*5.22,1.315),.026,.028,steel);
  }
  c.detail(n=>{
    for(let k=-27;k<=27;k++){
      const v=k*.181;
      n.quad(point(v,1.325),point(v+.018,1.325),point(v+.018,2.22),point(v,2.22),steel);
    }
    for(let j=1;j<6;j++){
      const h=1.315+j*.153;
      for(const v of [-4.95,4.95])n.quad(point(0,h),point(0,h+.015),point(v,h+.015),point(v,h),steel);
    }
  });
  obstacle(c,p,-.045,.045,-5.22,5.22);
}

export function court(c,[name,x,z,a,length,width,type]){
  const p=local(c.at,x,z,a,.077);
  const sports=['court','grit','volley','dirt'].includes(type);
  patch(type==='court'?c.rubber:c.sand,p,length,width,surfaces[type],.077,sports ? .084 : .59,sports?1.025:1.38);
  if(type==='court'){
    paintLines(c.rubber,p);
    for(const s of sides){
      basket(c,p,s);
      goal(c,p,s,13.82,false);
      cage(c,p,s*15.12,-8.71,s*15.12,8.71,3.65);
    }
    cage(c,p,-15.09,-8.71,-8.99,-8.71,2.52);
    cage(c,p,-6.06,-8.71,15.09,-8.71,2.52);
    cage(c,p,-15.09,8.71,10.34,8.71,2.52);
    cage(c,p,14.77,8.71,15.09,8.71,2.52);
  }else if(type==='volley')volleyball(c,p);
  else if(type==='dirt'||type==='grit'){
    const t=type==='grit';
    const pitch=t?local(c.at,x,z,a+90,.077):p;
    for(const s of sides){
      goal(c,pitch,s,t?12.72:11.48,true);
      if(!t)scuff(c.sand,pitch,s*10.29,0,1.85,2.28,'#c8b48c');
    }
  }
}

