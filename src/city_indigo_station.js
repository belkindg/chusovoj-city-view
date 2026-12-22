import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,steps,light,frames,shaft,entry,pad} from './newtown_forms.js';
import {point,datum,door,walls,eaves,gutters,apron} from './old_inner_forms.js';
import {close,flowerbed,gardenFence,plot} from './city_indigo_detail.js';
import {stationCourt} from './city_indigo_yard.js';

const plaster='#efda91',cornice='#f5edce',sill='#574d3f',green='#476a53';
const H=4.34,rise=2.43;

function roof(c,f){
  const p=(u,v,t=0)=>f.point(u,H+rise*t,-v);
  const a=p(-.41,-.42),b=p(24.6,-.42),d=p(24.6,29.865),e=p(-.41,29.865);
  const i=p(-.41,10.193),j=p(8.804,10.193),k=p(8.804,19.018),l=p(-.41,19.018);
  const nw=p(4.874,4.896,1),sw=p(4.874,24.449,1);
  const n=p(16.847,4.896,1),s=p(16.847,24.449,1),m=p(16.847,15.498,1);
  const nu=p(24.6,8.966),su=p(24.6,22.03),nl=p(29.59,8.966),sl=p(29.59,22.03),mid=p(29.59,15.498,1);
  const roof=paint('#758882'),edge=paint('#596c66');
  for(const [v,w,x,y]of [[a,b,n,nw],[i,j,n,nw],[j,k,s,n],[l,k,s,sw],[e,d,s,sw],
      [b,nu,m,n],[su,d,s,m],[nu,nl,mid,m],[su,sl,mid,m]]){
    c.b.quad(v,w,x,y,roof);
    beam(c.b,v,w,.156,.187,edge);
  }
  c.b.face(a,i,nw,roof);
  c.b.face(l,e,sw,roof);
  for(const [x,y]of [[a,nw],[i,nw],[e,sw],[l,sw],[b,n],[d,s],[nw,n],[sw,s],[n,s],[mid,m],
      [j,n],[k,s],[m,nu],[m,su],[nl,mid],[sl,mid],[a,i],[l,e]]){
    beam(c.b,x,y,.155,.129,edge);
  }
  // Narrow folds follow the hip and valley cuts instead of crossing them.
  c.detail(batch=>{
    const rib=tone(roof,.705),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    for(const [v,w,x,y]of [[a,b,n,nw],[i,j,n,nw],[j,k,s,n],[l,k,s,sw],[e,d,s,sw],[b,nu,m,n],[su,d,s,m],[nu,nl,mid,m],[su,sl,mid,m]]){
      const count=Math.ceil(Math.hypot(v[0]-w[0],v[2]-w[2])/.74);
      for(let j=1;j<count;j++)beam(batch,lerp(v,w,j/count),lerp(y,x,j/count),.023,.034,rib);
    }
  });
  shaft(c,f,4.79,5.653,.543,1.053,-21.994,'#b7ac90');
}

function windows(c,f,centres,w=1.347){
  for(const [i,u]of centres.entries()){
    light(c,f,u,1.16,w,1.954,2,3*i+1,'#f2edde',0,true);
    block(c.b,f,u-w/2-.084,u+w/2+.084,1.057,1.12,.046,.229,paint(sill));
    c.detail(b=>{
      plane(b,f,u-w/2-.092,u+w/2+.092,3.173,3.248,.054,paint(cornice));
      for(const x of [u-w/2-.071,u+w/2+.071])plane(b,f,x-.037,x+.037,1.122,3.19,.056,paint(cornice));
    });
  }
}

function portico(c,f){
  const w=4.86,y=.386,mid=15.498;
  const col=paint('#eeeade'),base=paint('#a29880');
  steps(c,f,mid,y,12.267,0,5.014);
  entry(c,f,mid,y+.042,1.993,2.524,'#426455',0,false,false);
  block(c.b,f,mid-1.025,mid+1.025,2.992,3.509,0,.119,paint('#ede1bd'));
  // Two pairs of square supports and the two shallow wall returns.
  for(const u of [9.863,12.772,18.224,21.133]){
    for(const [d0,d1]of [[w-.721,w],[-.016,.199]]){
      const a=u-.333,b=u+.333;
      block(c.b,f,a,b,y,3.909,d0,d1,col);
      block(c.b,f,a-.08,b+.08,y-.088,y+.146,d0-.058,d1+.064,base);
      for(const [h,t,q]of [[3.579,3.688,.034],[3.689,3.807,.079],[3.807,3.9,.122]]){
        block(c.b,f,a-q,b+q,h,t,d0-q,d1+q,col);
      }
      if(d0>0)close(c,f,a-.057,b+.057,d0-.042,d1+.049);
    }
    block(c.b,f,u-.398,u+.398,3.899,H,-.031,w+.046,paint(plaster));
  }
  block(c.b,f,9.349,21.647,H-.162,H+.055,-.03,w+.111,paint('#d6c792'));
  for(const u of [9.305,17.771]){
    block(c.b,f,u,u+3.92,3.908,H+.248,w-.69,w+.081,paint(plaster));
    block(c.b,f,u-.07,u+3.988,H+.157,H+.291,w-.77,w+.204,paint(cornice));
  }
  const p=(u,y,d=w+.001)=>f.point(u,y,d);
  const tip=p(mid,H+rise),left=p(8.966,H),right=p(22.03,H);
  c.b.face(left,right,tip,paint(plaster));
  for(const u of [8.966,22.03]){
    beam(c.b,p(u,H,w+.092),p(mid,H+rise,w+.092),.162,.181,col);
    beam(c.b,p(u,H-.138,w+.056),p(mid,H+rise-.183,w+.056),.079,.094,paint('#bba56f'));
  }
  c.b.face(p(8.966,H,-.02),p(22.03,H,-.02),p(mid,H+rise,-.02),paint(plaster));
  // Side returns of the porch, with a clear middle passage and row of windows.
  for(const u of [10.022,12.971,18.019,20.959]){
    const t=u<mid?.74:-.74;
    plane(c.b,f,u+Math.min(t,0),u+Math.max(t,0),3.794,3.919,w-.014,paint(cornice));
  }
  block(c.b,f,mid-1.054,mid+1.054,3.007,3.486,.119,.137,paint('#c5b78f'));
}

function entranceYard(c,f){
  const at=(u,v)=>point(f,u,-v);
  const gate=(a,b,h=1.477)=>gardenFence(c,at(...a),at(...b),h,green,.204);
  const fence=35.624;
  gate([fence,-21.48],[fence,14.094]);
  gate([fence,16.903],[fence,30.458]);
  gate([fence,34.771],[fence,51.6]);
  gate([-15.94,-21.48],[fence,-21.48]);
  gate([fence,51.6],[19.817,55.47]);
  const path=(l,r,a,b,col='#ada799',lift=.081)=>pad(c,plot(f,l,r,a,b),col,lift);
  path(28.937,38.298,13.898,17.105);
  path(29.472,31.27,5.392,25.797,'#a09888',.071);
  path(24.198,30.168,9.17,21.938,'#aba293',.077);
  path(24.12,25.254,-1.6,30.332,'#b9ae9f',.075);
  path(-13.156,-4.615,34.076,36.18,'#a49578',.074);
  path(-10.64,-8.713,35.892,42.434,'#9c8c6c',.075);
  path(-4.854,-1.035,42.704,62.112,'#968864',.075);
  path(-16.286,38.559,30.723,34.119,'#998f77',.067);
  path(-.992,25.665,-1.238,-.058,'#aea591',.069);
  for(const [v0,v1,seed]of [[5.26,12.89,1],[18,20,3],[22.812,29.733,0]]){
    const a=frames(plot(f,34.229,34.866,v0,v1),f.point(0,0)[1])[1];
    flowerbed(c,a,0,a.length,-.81,.163,seed);
  }
  // The driveway and pedestrian wicket are modelled open.
  for(const [v,l]of [[14.094,1.22],[16.903,1.22],[30.458,2.128],[34.771,2.128]])
    gate([fence,v],[fence-l,v],1.544);
}

export function station(c,r){
  const Y=datum(c,r),body=[r[0],r[1],...r.slice(6)];
  c.collision.insert([body]);
  const sides=walls(c,body,Y,H,plaster,'plaster','#66614d',.718);
  const [north,front,south,west,inner,centre,back,end]=sides;
  eaves(c,sides,H+.041,'#eaddad',.201);
  roof(c,north);
  windows(c,front,[2.49,5.243,7.997,11.278,19.714,22.942,25.699,28.059]);
  windows(c,north,[2.664,5.145,7.688,10.268,13.437,16.386,19.406,22.152]);
  windows(c,south,[2.363,5.287,8.113,11.332,17.004,20.016,22.504]);
  windows(c,centre,[2.127,5.124]);
  windows(c,inner,[3.245,6.483]);
  windows(c,back,[2.178,5.096,7.859],1.159);
  windows(c,end,[2.046,4.921,7.776]);
  windows(c,west,[2.46,5.507,8.157]);
  door(c,south,14.15,'#547965',1.301,true,false,.237);
  door(c,centre,7.667,'#56654e',1.22,false,false,.246);
  for(const f of [north,south])gutters(c,f,[.491,12.043,f.length-.469],H);
  gutters(c,front,[.509,8.927,22.213,29.089],H);
  apron(c,centre,-.121,centre.length+.116,5.17,'#a99c85',.071);
  apron(c,south,-.093,south.length+.186,1.226,'#aba692',.073);
  apron(c,south,13.351,15.056,3.237,'#aea594',.081);
  portico(c,front);
  entranceYard(c,north);
  stationCourt(c,north);
}
