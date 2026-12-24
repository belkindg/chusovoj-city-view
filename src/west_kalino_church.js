// The log church and the small shelter over the spring are separate sites.
// Profiles and fittings follow the exterior photographs linked in the album.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {col,faceAt,skin,window,foundation} from './ne_pol_houses.js';
import {cover,entry,grid,roundel,site,white,glass,xz} from './west_kalino_forms.js';

const timber=col('#875436'),oak=col('#69432c'),end=col('#ead9be'),gold=col('#cfaa5c'),
  roof=col('#3062a0'),rib=col('#5a85ae'),enamel=col('#244d91'),iron=col('#584937');
function cross(c,x,z,y,s){
  const p=(a,h)=>[x-.24*a*s,y+h*s,z+.97*a*s];
  const t=.068*s;
  beam(c.b,p(0,0),p(0,1.52),t,t,gold);
  for(const [r,h,d]of [[.38,1.07,0],[.19,1.31,0],[.26,.48,.125]])
    beam(c.b,p(-r,h-d),p(r,h+d),t,t,gold);
}
function cupola(c,x,z,y,s){
  const layers=[[0,.394],[.09,.442],[.195,.382],[.78,.358],[.84,.419],[.97,.423],
    [1.02,.356],[1.19,.532],[1.42,.64],[1.65,.614],[1.86,.491],[2.1,.232],[2.32,.084],[2.45,.057]];
  for(let i=1;i<layers.length;i++){
    const [h0,r0]=layers[i-1],[h1,r1]=layers[i];
    shell(c.b,x,z,y+h0*s,y+h1*s,r0*s,r1*s,i<=6?white:enamel,14);
  }
  shell(c.detail,x,z,y+2.41*s,y+2.61*s,.137*s,.031*s,gold,10);
  for(let k=0;k<10;k++){
    const a=k*Math.PI/5,dx=Math.cos(a),dz=Math.sin(a),u=x+dx*.639*s,v=z+dz*.639*s;
    const f=wallFrame([u,v],[u-dz,v+dx],y+1.44*s);
    roundel(c.fine,f,0,0,.015,.039*s,gold,5);
  }
  cross(c,x,z,y+2.54*s,s);
}
function tent(c,x,z,y,profile){
  for(let k=1;k<profile.length;k++){
    const [h0,r0]=profile[k-1],[h1,r1]=profile[k];
    shell(c.b,x,z,y+h0,y+h1,r0,r1,roof,8);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,s=Math.cos(a),t=Math.sin(a);
      beam(c.detail,[x+r0*s,y+h0,z+r0*t],[x+r1*s,y+h1,z+r1*t],.049,.05,rib);
    }
  }
}
function ends(c,f,u,high,low=.37){
  block(c.detail,f,u-.128,u+.128,low,high,-.12,.211,oak);
  for(let y=low+.139;y<high;y+=.282)roundel(c.fine,f,u,y,.218,.136,end,8);
}
function logWall(c,p,y,h){
  const {bottom}=foundation(c.at,p,y);
  return p.map((_,i)=>{
    const f=faceAt(p,i,y);
    plane(c.b,f,0,f.length,bottom,.374,0,col('#654638'));
    skin(c.log,f,0,f.length,.36,h,0,timber,2.86,.282*12);
    return f;
  });
}
function bellTower(c,Y,frame){
  const {a,rect}=grid(frame),x0=2.72,v=4.15;
  const [x,z]=a(x0,v),base=rect(.96,2.39,3.52,3.52);
  for(let i=0;i<4;i++){
    const f=faceAt(base,i,Y);
    skin(c.log,f,0,f.length,4.06,6.28,.005,timber,3.22,3.38);
    for(const u of [.087,f.length-.087])ends(c,f,u,6.29,4.43);
  }
  cover(c,base,Y+6.27,.52,roof,'hip',timber);
  const at=(i,r,h)=>[x+r*Math.cos(Math.PI*i/4),Y+h,z+r*Math.sin(Math.PI*i/4)];
  shell(c.detail,x,z,Y+6.68,Y+6.83,1.196,1.195,oak,8);
  disc(c.detail,x,z,Y+6.83,1.194,timber,8);
  for(let i=0;i<8;i++){
    beam(c.b,at(i,1.05,6.77),at(i,1.05,8.24),.157,.157,oak);
    beam(c.detail,at(i,1.05,8.17),at(i+1,1.05,8.17),.21,.19,timber);
  }
  shell(c.detail,x,z,Y+7.42,Y+7.63,.35,.23,iron,12);
  shell(c.detail,x,z,Y+7.63,Y+8.1,.23,.13,iron,12);
  shell(c.detail,x,z,Y+8.21,Y+8.3,1.56,1.56,timber,8);
  tent(c,x,z,Y+8.3,[[0,1.58],[.48,1.18],[3.72,.384]]);
  cupola(c,x,z,Y+12,.492);
}
function lantern(c,Y,frame){
  const {a,rect}=grid(frame),u=13.34,v=4.65;
  const [x,z]=a(u,v),base=rect(u-3.32,v-3.32,6.64,6.64);
  for(let i=0;i<4;i++){
    const side=faceAt(base,i,Y);
    skin(c.log,side,0,side.length,3.91,6.73,0,timber,3.15,3.38);
    ends(c,side,.103,6.72,4.23);ends(c,side,side.length-.103,6.72,4.23);
  }
  cover(c,base,Y+6.71,1.39,roof,'hip',timber);
  tent(c,x,z,Y+7.03,[[0,3.25],[.58,2.25],[2.71,.71]]);
  cupola(c,x,z,Y+9.68,1.04);
  for(const dx of [-1,1])for(const dz of [-1,1]){
    const [a0,b0]=a(u+dx*1.98,v+dz*1.98),t=site(a0,b0,Y,9.94);
    const platform=grid(t).rect(-.66,-.66,1.32,1.32);
    for(let i=0;i<4;i++){
      const f=faceAt(platform,i,Y);
      skin(c.boards,f,0,f.length,7.26,7.99,.003,oak);
      c.detail.face(f.point(0,7.99),f.point(f.length,7.99),f.point(.66,8.56),timber);
    }
    cover(c,platform,Y+7.99,.61,roof,'hip',timber);
    cupola(c,a0,b0,Y+8.52,.534);
  }
}
function portal(c,f,u,w,h,rise,out,inside,door=true){
  const p=f.point;
  c.log.face(p(u-w*.5,h,out),p(u+w*.5,h,out),p(u,h+rise,out),timber,
    [[0,h/3.38],[w/3.22,h/3.38],[w/6.44,(h+rise)/3.38]]);
  for(const side of [-1,1]){
    const a=u+(w*.5+.23)*side,d=out+.39;
    c.b.quad(p(a,h-.063,d),p(u,h+rise+.18,d),p(u,h+rise+.18,-inside),p(a,h-.063,-inside),roof);
    beam(c.detail,p(a,h-.067,d),p(u,h+rise+.158,d),.174,.154,rib);
    for(let k=1;k<=7;k++){
      const q=k/8;
      roundel(c.fine,f,u+(a-u)*q,h+rise*(1-q)-.124,d-.014,.103,end,8);
    }
  }
  if(!door)return;
  const t=h+.17;
  roundel(c.detail,f,u,t,out+.042,.509,oak,8);
  roundel(c.detail,f,u,t,out+.053,.39,glass,8);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/4,r=.413*Math.cos(a),q=.413*Math.sin(a);
    beam(c.fine,p(u-r,t-q,out+.092),p(u+r,t+q,out+.092),.052,.063,oak);
  }
  entry(c,f,u,1.09,2.24,.763,2.09,{width:1.89,rails:'#5c4936',deck:'#654735',edge:'#7c583d',
    landing:.79,glazed:false,trim:oak,paint:'#8b4e35',lower:'#78442d'});
}
function roadsideBoard(c,f,u){
  const blue=col('#316198'),cream=col('#eee2bc');
  block(c.detail,f,u-.628,u+.628,.16,1.99,.131,.255,blue);
  roundel(c.detail,f,u,1.983,.251,.628,blue);
  for(const [dx,h,r]of [[-.14,1.78,.328],[.217,1.58,.221]]){
    roundel(c.fine,f,u+dx,h,.27,r,gold);
    roundel(c.fine,f,u+dx,h-.026,.283,r*.68,col('#ad6949'));
  }
  c.fine.face(f.point(u-.54,.67,.29),f.point(u+.515,.67,.29),f.point(u+.013,1.55,.28),col('#984538'));
  plane(c.detail,f,u-.615,u+.615,.22,.66,.263,cream);
}
export function church(c,b,Y){
  const F=logWall(c,b.p,Y,4.18),f=F[12],front=F[8],endFace=F[11],{a,rect}=grid(f);
  cover(c,rect(-.05,-.03,16.83,8.4),Y+4.17,1.97,roof,'gable',timber);
  // The sanctuary is a faceted apse with one uninterrupted fan of roof panels.
  const [x,z]=a(16.19,4.93);
  for(let i=0;i<=6;i++){
    const s=F[i],p=s.point;
    c.b.face(p(-.24,4.19,.23),p(s.length+.24,4.19,.23),[x,Y+5.46,z],roof);
    ends(c,s,.11,4.19);
    if(i===1||i===5)window(c,s,s.length*.51,1.59,.65,1.22,33+i,{trim:oak,sashes:1});
  }
  for(const [i,us]of [[8,[.282,1.04,5.72,6.46]],[10,[.24,6.23,9.36]],[11,[.61,2.43,5.88,7.77]],
    [12,[.61,3.38,9.96,10.83,15.89,16.51]]])
    for(const u of us)ends(c,F[i],u,4.22);
  window(c,F[10],3.48,2.05,.84,.93,27,{trim:oak});
  window(c,f,6.44,2.05,.82,.95,43,{trim:oak});
  roadsideBoard(c,f,1.93);
  portal(c,front,front.length/2,6.73,4.12,2.16,.029,5.49);
  portal(c,f,13.34,6.64,4.12,2.16,.029,4.58);
  for(const s of [F[7],F[9]])block(c.detail,s,-.19,s.length+.21,4.03,4.18,.09,.29,timber);
  // Projecting western porch under the open belfry. The stair remains inside
  // the gravel loop at its foot.
  const u=endFace.length/2;
  entry(c,endFace,u,1.26,2.22,.732,2.06,{width:2.28,landing:.81,rails:'#614433',deck:'#634332',edge:'#87644b',
    trim:oak,glazed:false,paint:'#8d4b33',lower:'#76402b'});
  for(const a0 of [u-1.49,u+1.49]){
    block(c.detail,endFace,a0-.11,a0+.11,-.15,3.92,.716,.919,oak);
    for(let j=0;j<4;j++)beam(c.detail,endFace.point(a0,3.1+j*.264,-.11),
      endFace.point(a0,3.1+j*.264,1.17+j*.293),.268,.253,timber);
  }
  portal(c,endFace,u,4.06,4.04,1.67,1.92,2.15,false);
  bellTower(c,Y,f);
  lantern(c,Y,f);
}
export function spring(c,b,Y){
  const F=logWall(c,b.p,Y,b.height),f=F[0],cx=f.length/2;
  for(const s of F)for(const u of [.117,s.length-.117])ends(c,s,u,b.height,.375);
  cover(c,b.p,Y+b.height,1.91,b.roof);
  entry(c,f,cx,1,1.98,.296,1.28,{trim:oak,glazed:false,paint:'#653f2b',lower:'#704932',deck:'#684836',edge:'#946d4e'});
  for(const i of [1,3])window(c,F[i],2.65,1.21,.74,.7,17+i,{trim:oak});
  const [x,,z]=f.point(cx,0,-2.65);
  cross(c,x,z,Y+4.31,.82);
}
