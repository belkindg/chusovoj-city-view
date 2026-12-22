import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, light, surface } from './newtown_forms.js';

const ivory=paint('#eee9df'), pane=paint('#495c62'), iron=paint('#453b37');

// Street-facing attic windows only. The wide windows in the gables at
// Koscheeva 53 and 72 are visible from the cross streets.
const windows={
  // id: [width, height, sashes, spacing of paired windows, side wall index]
  5531:[1.87,1.34,3],5493:[2.62,1.09,3],5484:[4.27,2.02,4],
  5461:[1.16,1.2,2],4539:[1.12,1.31,2,3.49],4521:[2.16,1.38,3,4.25],
  5761:[1.59,1.6,2],5751:[1.54,1.09,2,0,2],5743:[3.87,1.12,5],
  5744:[1.94,1.39,2],6025:[1.43,.98,2],6043:[1.12,1.54,2,3.11],
  6047:[1.28,1.78,2],6050:[1.61,2.04,2,3.56],6087:[3.04,1.54,3],6049:[1.04,1.34,2],6063:[2.55,1.46,4],
  6074:[3.28,1.38,4,0,1],6077:[1.96,1.27,3,0,4],6098:[2.33,1.29,3,0,4],
  6093:[.64,.88,1],6096:[1.34,1.06,2],6102:[1.65,1.2,2],
  5598:[1.23,1.66,2,2.97],5605:[1.39,1.17,2],5619:[2.37,1.3,3]
};

// Metrostroyevskaya 121. The outer top corner of each window is cut
// parallel to its roof slope. The white inner sash follows the casing.
function logPair(c,s,f,u,peak,span){
  const p=f.point, base=s.top+.13*peak;
  for(const sign of [-1,1]){
    const x=u+sign*.091*span,side=Math.min(.109*span,1.31);
    const frame=(inset,depth,colour)=>{
      const a=x+sign*inset,b=x+sign*(side-inset);
      const y=base+inset,high=base+peak*.48-inset,low=base+peak*.25-inset;
      c.b.quad(p(a,y,depth),p(b,y,depth),p(b,low,depth),p(a,high,depth),colour);
    };
    frame(0,.049,s.trim);
    frame(.083,.067,ivory);
    frame(.139,.084,pane);
    c.detail(b=>{
      const l=Math.min(x,x+sign*side),r=Math.max(x,x+sign*side);
      block(b,f,l-.06,r+.06,base-.067,base+.019,.04,.19,s.trim);
      plane(b,f,x+sign*side*.51-.027,x+sign*side*.51+.027,base+.08,base+peak*.356,.107,ivory);
    });
  }
}

export function csAttic(c,s,f,u,peak){
  const span=2*Math.min(u,f.length-u);
  if(s.id===5460&&span>5){logPair(c,s,f,u,peak,span);return true;}
  const item=windows[s.id];
  if(!item||f!==s.frames[item[4]??s.front])return false;
  const [width,height,n,sep=0]=item;
  const extent=Math.min((sep+width)/span,.49);
  const scale=Math.min(1,extent*span/(sep+width));
  const broken=s.code[2]==='n'||s.has('mansard');
  const sill=s.top+peak*(s.id===5484?.036:.115);
  const h=Math.min(height,peak*(broken?.74-.39*extent:.81-extent));
  if(h<.43||width*scale<.5)return false;
  for(const d of sep?[-1,1]:[0])
    light(c,f,u+d*sep*scale/2,sill,width*scale,h,n,s.id,s.id===6047?ivory:s.trim,.018);
  return true;
}

// A room with a transverse ridge on Balashova 53A, and smaller dormers
// recessed into the slopes of Balashova 86 and 30. Depth terminates in
// the main roof. No detached wall or window extends below the eaves.
function projection(c,s,f,{width,head,rise,depth,back,clad,side}){
  const mid=f.length/2,half=width/2,eave=s.top+head,ridge=eave+rise;
  const p=(x,y,t)=>f.point(mid+x,y,t);
  const b=c.b,edge=tone(s.roof,.66);
  surface(c[s.material],f,mid-half,mid+half,s.top-.02,eave,depth,clad);
  b.face(p(-half,eave,depth),p(half,eave,depth),p(0,ridge,depth),clad);
  for(const sign of [-1,1]){
    const x=sign*half;
    b.quad(p(x,s.top,depth),p(x,s.top,back),p(x,eave,back),p(x,eave,depth),side);
    const tip=x+sign*.18,low=eave-.06;
    b.quad(p(tip,low,depth+.18),p(0,ridge+.065,depth+.18),p(0,ridge+.065,back),p(tip,low,back),s.roof);
    beam(b,p(tip,low,depth+.18),p(0,ridge+.06,depth+.18),.087,.093,edge);
    beam(b,p(tip,low,depth+.18),p(tip,low,back),.066,.084,edge);
  }
  b.face(p(-half,eave,back),p(half,eave,back),p(0,ridge,back),clad);
  const h=Math.min(1.37,head*.63);
  if(s.id===5799){
    for(const dx of [-.78,.78])light(c,f,mid+dx,eave-h-.22,.98,h,2,2,s.trim,depth);
  }else light(c,f,mid,eave-h-.22,width*.56,h,2,2,s.trim,depth);
}

// Two distinct garages. One has a full plain upper floor with narrow side
// lights. The other has a pair of tall windows in a steep blue mansard.
function garage(c,s,f,i){
  const white=s.id===6093;
  if(white){
    plane(c.b,f,0,f.length,s.pitch-.072,s.pitch+.087,.041,iron);
    if(i===1||i===3)light(c,f,f.length*.5,s.pitch+.67,.99,1.64,2,3,'#7b624c',.016,true);
  }
  if(i!==s.front)return;
  const left=f.length*(white?.408:.282),right=left+Math.min(3.68,f.length*.46);
  const base=Math.max(...[left,right,(left+right)/2].map(x=>{
    const p=f.point(x,0,.1);
    return c.at(p[0],p[2])-p[1];
  }))+.052;
  const top=base+(white?2.34:2.51),coat=paint(white?'#393334':'#924e3c');
  plane(c.b,f,left-.116,right+.116,base-.065,top+.135,.04,iron);
  plane(c.b,f,left,right,base,top,.072,coat);
  c.detail(b=>{
    const center=(left+right)/2;
    plane(b,f,center-.021,center+.021,base,top,.107,iron);
    for(const x of [left,right-.152])for(const y of [base+.299,top-.361])
      block(b,f,x,x+.152,y,y+.074,.076,.129,iron);
    block(b,f,center-.099,center+.103,base+.87,base+.982,.076,.174,iron);
  });
}

// Balashova 61. The dark railing and two unequal window groups sit
// immediately over the boundary between painted masonry and red brick.
function balcony61(c,s,f){
  const deck=s.pitch+.18,x=f.length*.5,l=x-3.21,r=x+3.21;
  light(c,f,x-1.66,1.08,2.32,1.36,3,0,ivory);
  light(c,f,x+2.12,1.08,1.42,1.36,2,1,ivory);
  light(c,f,x-1.67,deck+.051,.96,2.17,1,2,ivory);
  light(c,f,x-.42,deck+.73,1.47,1.49,2,3,ivory);
  light(c,f,x+2.13,deck+.73,1.42,1.49,2,4,ivory);
  block(c.b,f,l-.07,r+.07,deck-.15,deck,.014,.861,iron);
  block(c.b,f,l,r,deck+.934,deck+1.01,.72,.805,iron);
  for(const u of [l,r]){
    block(c.b,f,u-.041,u+.041,deck,deck+1,.71,.795,iron);
    block(c.b,f,u-.041,u+.041,deck+.933,deck+1,.017,.794,iron);
  }
  c.detail(b=>{
    for(let u=l+.158;u<r-.065;u+=.158)plane(b,f,u-.022,u+.022,deck,deck+.94,.773,iron);
    for(const u of [l,r])for(let z=.15;z<.7;z+=.15)
      block(b,f,u-.022,u+.022,deck,deck+.94,z-.022,z+.022,iron);
  });
}

export function csStorey(c,s,f,i){
  const main=i===s.front;
  if(s.id===6093||s.id===5598){garage(c,s,f,i);return true;}
  if(s.id===5762&&s.role==='G'){
    if(main){
      // Dark double doors, a separate small entrance and a narrow light.
      const q=f.length;
      const coat=paint('#51352e');
      plane(c.b,f,q*.51,q*.92,.076,2.394,.04,iron);
      plane(c.b,f,q*.524,q*.907,.105,2.333,.062,coat);
      plane(c.b,f,q*.71,q*.718,.103,2.34,.077,iron);
      plane(c.b,f,q*.227,q*.403,.097,2.173,.046,iron);
      plane(c.b,f,q*.239,q*.391,.145,2.121,.07,coat);
      light(c,f,q*.092,.97,.62,1.13,1,2,ivory,.009,true);
    }
    return true;
  }
  if(s.id===5762&&main){balcony61(c,s,f);return true;}
  if(s.id===5484&&i===3){
    for(const t of [.27,.67])light(c,f,t*f.length,1.06,1.74,1.31,2,1,s.trim);
    return true;
  }
  if(s.id===5751&&(i===1||i===2)){
    for(const t of i===1?[.38,.64]:[.56])light(c,f,t*f.length,1.12,1.12,1.28,2,2,s.trim);
    return true;
  }
  if(s.id===6098&&i===4){
    light(c,f,f.length*.52,1.02,1.63,1.32,2,1,s.trim);
    return true;
  }
  if(s.id===6074&&i===1){
    light(c,f,f.length*.51,1.2,1.46,.85,2,0,'#886748');
    return true;
  }
  if(s.id===5707&&i===0){
    for(const t of [.26,.78]){
      light(c,f,f.length*t,1.1,1.45,1.43,2,2,ivory,.009,true);
      light(c,f,f.length*t,s.pitch+1.22,1.05,1.06,1,0,ivory,.009);
    }
    return true;
  }
  if(s.id===5759&&i===1){
    // Two collinear segments form the east gable. Its shallow open
    // balcony sits over the side wall, not over the street windows.
    const g=wallFrame(s.ring[1],s.ring[3],s.y),mid=g.length*.5;
    const y=s.top-.044,l=mid-1.91,r=mid+1.91;
    const red=paint('#834837');
    light(c,g,mid,y+.037,.98,2.08,1,2,ivory,.013,true);
    block(c.b,g,l,r,y-.109,y,.017,.714,red);
    block(c.b,g,l,r,y+.94,y+1.01,.59,.682,iron);
    for(const x of [l,r])block(c.b,g,x-.039,x+.039,y,y+.99,.59,.684,iron);
    c.detail(b=>{
      for(let x=l+.2;x<r-.1;x+=.2)plane(b,g,x-.023,x+.023,y,y+.96,.66,iron);
      for(const x of [l,r])block(b,g,x-.036,x+.036,y+.94,y+1.01,.015,.673,iron);
    });
  }
  if(s.id===5743&&i===3){
    projection(c,s,f,{width:1.67,head:2.21,rise:.23,depth:-.17,back:-2.33,clad:s.roof,side:s.roof});
  }
  if(s.id===5775&&main){
    projection(c,s,f,{width:2.78,head:2.31,rise:.77,depth:.153,back:-4.88,clad:s.house,side:paint('#9b9c9b')});
  }
  if(s.id===5744&&i===2){
    projection(c,s,f,{width:2.39,head:2.18,rise:.76,depth:-.74,back:-3.92,clad:paint('#795338'),side:paint('#735339')});
  }
  if(s.id===5799&&main){
    // The recess at the entrance breaks the facade into three walls.
    // Centre the double dormer on the entire eave.
    const edge=wallFrame(s.ring[1],s.ring[6],s.y);
    projection(c,s,edge,{width:3.49,head:2.81,rise:.27,depth:-1.57,back:-5.21,clad:paint('#b98455'),side:s.roof});
  }
  if(s.id===5531&&main)c.detail(b=>{
    for(const a of [0,f.length-.3]){
      for(let y=s.cap+.13;y<s.top-.09;y+=.273)plane(b,f,a,a+.3,y,y+.115,.027,ivory);
    }
    for(let x=.51;x<f.length-.45;x+=.42)plane(b,f,x,x+.178,s.top-.183,s.top-.072,.044,ivory);
  });
  return false;
}
