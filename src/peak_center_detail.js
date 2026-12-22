import * as THREE from 'three';
import { block, plane } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { paint, tone, metal, trim, mix, shadow } from './newtown_forms.js';
import { context, finishCenter } from './skalny_center_finish.js';
import { worksMaterial } from './works.js';

export const ivory=paint('#f9eccf'),oak=paint('#825137'),iron=paint('#405257'),red=paint('#a53729');
const black=paint('#343934'),gold=paint('#edbf64');

// Все таблички центра помещаются на одном листе. Поля одинакового цвета
// оставлены по краям каждой ячейки для вида с противоположной стороны улицы.
export function start(ground,group,{Triangles,polygon,collision}) {
  const at=(x,z)=>ground.heightAt(x,z);
  const batch=new Triangles(),accents=new Triangles(),type=new Triangles();
  const details={add(_,draw){draw(accents);}};
  const canvas=typeof document==='undefined'?null:document.createElement('canvas');
  const ink=canvas?.getContext('2d');
  if(canvas){canvas.width=2048;canvas.height=1024;}
  let i=0;
  const cards=new Map();
  function letter(f,u,y,d,text,w,h,bg='#824038',fg='#fff7e3',font='Arial') {
    if(!ink)return;
    const key=[text,w,h,bg,fg,font].join('|');
    if(!cards.has(key)){
      const x=(i%4)*512,v=Math.floor(i/4)*64;
      if(v>=canvas.height)throw new Error('Заполнен лист вывесок Скального');
      i++;
      ink.save();
      ink.fillStyle=bg;
      ink.fillRect(x,v,512,64);
      const size=100*w/h;
      ink.translate(x+256,v+32);
      ink.scale(496/size,.77*64/100);
      ink.fillStyle=fg;
      ink.font='bold 76px '+font;
      ink.textAlign='center';
      ink.textBaseline='middle';
      ink.fillText(text,0,4,.948*size);
      ink.restore();
      cards.set(key,[(x+8)/2048,(x+504)/2048,1-(v+56)/1024,1-(v+8)/1024]);
    }
    const [x1,x2,y1,y2]=cards.get(key),p=f.point;
    type.quad(p(u+w/2,y-h/2,d),p(u-w/2,y-h/2,d),p(u-w/2,y+h/2,d),p(u+w/2,y+h/2,d),
      paint('#ffffff'),[[x1,y1],[x2,y1],[x2,y2],[x1,y2]]);
  }
  function finish(){
    finishCenter({group});
    for(const [b,label] of [[batch,'общественный центр'],[accents,'лепнина и столярка']]){
      if(!b.position.length)continue;
      const mesh=b.mesh(worksMaterial);
      mesh.name='Скальный · '+label;
      mesh.castShadow=true;
      group.add(mesh);
    }
    if(!type.position.length)return;
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    const mesh=type.mesh(new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide}));
    mesh.name='Скальный · вывески и афиши';
    group.add(mesh);
  }
  return {group,Triangles,polygon,at,batch,details,collision,letter,finish};
}

export function building(ctx,{axis,w,d,ring}) {
  ctx.collision.insert([ring]);
  return context(ctx,axis,ctx.at(...axis.p(w/2,d/2)));
}
export function heading(c,offset=0) {
  return Math.atan2(-c.axis.b,-c.axis.a)*180/Math.PI+offset;
}
export function badge(c,f,u,y,d,text,w,h,bg='#824038',fg='#fff7e3',font) {
  block(c.b,f,u-w/2-.045,u+w/2+.045,y-h/2-.04,y+h/2+.04,d-.076,d,paint(bg));
  plane(c.b,f,u-w/2-.024,u+w/2+.024,y-h/2-.019,y+h/2+.019,d+.014,paint(fg));
  c.letter(f,u,y,d+.027,text,w,h,bg,fg,font);
}
export function cornice(c,f,top,wash=ivory) {
  const w=f.length,fill=paint(wash);
  block(c.b,f,-.064,w+.064,top-.155,top-.046,-.04,.148,fill);
  plane(c.b,f,0,w,top-.259,top-.173,.03,tone(fill,.77));
  c.detail(b=>{
    for(let x=.07;x<w-.2;x+=.385)
      plane(b,f,x,x+.18,top-.264,top-.149,.056,fill);
  });
}
export function box(c,l,r,b,f,y,h,col) {
  const frame=c.frame(l,f,r,f);
  block(c.b,frame,0,r-l,y,h,0,f-b,paint(col));
}
export function slab(c,l,r,b,f,h,col) {
  const p=c.xyz;
  c.b.quad(p(l,b,h),p(l,f,h),p(r,f,h),p(r,b,h),paint(col));
}
export function stop(c,l,r,b,f) {
  c.collision.insert([c.rect(l,r,b,f)]);
}
export function news(c,f,u,y,d,w,h,title,kind=0) {
  const l=u-w/2,r=u+w/2;
  block(c.b,f,l-.064,r+.064,y-.08,y+h+.06,d-.113,d,oak);
  plane(c.b,f,l,r,y,y+h,d+.019,ivory);
  c.letter(f,u,y+h*.856,d+.038,title,w-.071,h*.221,kind?'#27585c':'#9e3b34','#f6ecd5','Georgia');
  const slots=Math.ceil(w/.72);
  c.detail(b=>{
    for(let i=0;i<slots;i++){
      const w1=(w-.061)/slots,L=l+.04+i*w1,W=w1-.035;
      plane(b,f,L,L+W,y+.045,y+h*.697,d+.037,paint(i%2?'#efdbb8':'#f7f3dc'));
      plane(b,f,L+.035,L+W-.035,y+h*.617,y+h*.647,d+.047,kind?iron:red);
      for(let j=0;j<8;j++){
        const a=y+h*(.09+j*.061);
        plane(b,f,L+.036,L+W*(j%3?.92:.72),a,a+h*.019,d+.053,tone(black,1.52));
      }
      if((i+kind)%3!==2) {
        plane(b,f,L+.027,L+W*.53,y+h*.204,y+h*.552,d+.066,paint(i%2?'#69767a':'#997251'));
        const C=L+.027+W*.22;
        b.face(f.point(C-W*.16,y+h*.217,d+.078),f.point(C+W*.193,y+h*.217,d+.078),
          f.point(C,y+h*.478,d+.078),gold);
      }
    }
  });
}

export function lamppost(c,u,v,high=3.58) {
  const [x,y,z]=c.g(u,v),b=c.b;
  for(const [a,l,r,s,col] of [[-.34,.4,.17,.127,iron],[.385,.535,.14,.084,metal],
    [.52,high,.08,.058,iron],[high-.07,high+.09,.095,.16,metal],
    [high+.063,high+.326,.14,.265,ivory],[high+.326,high+.565,.265,.145,ivory],
    [high+.557,high+.618,.143,0,ivory]])
    shell(b,x,z,y+a,y+l,r,s,col,9);
}
export function flag(c,u,v,h=5.9,direction=1) {
  const [x,y,z]=c.g(u,v);
  shell(c.b,x,z,y-.41,y+h,.067,.033,iron,8);
  shell(c.b,x,z,y+h,y+h+.177,.062,0,gold,7);
  const point=(s,d)=>c.g(u,v).map((a,i)=>a+[c.axis.a*direction*s-.23*c.axis.b*Math.sin(s*4.56),
    h-.12-.117*s-d,c.axis.b*direction*s+.23*c.axis.a*Math.sin(s*4.56)][i]);
  for(let i=0;i<10;i++){
    const a=.204*i,b=a+.204;
    c.b.quad(point(a,0),point(a,1.02),point(b,1.02),point(b,0),tone('#c62b25',.91+.14*Math.cos(i*.86)));
  }
}
export function picket(c,A,B,h=.85,col='#ebe4ce',full=false) {
  const len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.ceil(len/2.22);
  const post=paint(col),rail=tone(post,.75),point=(s,t)=>c.g(...mix(A,B,s),t);
  for(let i=0;i<=n;i++){
    beam(c.b,point(i/n,-.27),point(i/n,h+.122),.126,.126,post);
    if(!i)continue;
    for(const y of [.21,h-.176])beam(c.b,point((i-1)/n,y),point(i/n,y),.062,.086,rail);
  }
  const count=Math.ceil(len/(full?.14:.225));
  c.detail(b=>{
    for(let i=0;i<count;i++){
      const v=(i+.5)/count;
      beam(b,point(v,.047),point(v,h+.026*Math.sin(v*n*6.283)),.062,.111,post);
    }
  });
}
export function crates(c,u,v,w,d,h,n=2,produce=false) {
  for(let j=0;j<n;j++){
    const b=h+j*.35;
    box(c,u-w/2+.035,u+w/2-.035,v-d/2+.025,v+d/2-.025,b,b+.285,oak);
    for(let k=0;k<3;k++)box(c,u-w/2,u+w/2,v-d/2,v+d/2,b+.044+.105*k,b+.131+.105*k,tone('#bc925d',1-.052*k));
    for(const x of [u-w/2+.035,u+w/2-.087])box(c,x,x+.057,v-d/2-.018,v+d/2+.018,b,b+.349,'#c7a679');
  }
  if(!produce)return;
  c.detail(b=>{
    for(let i=0;i<7;i++){
      const [x,y,z]=c.xyz(u+Math.cos(i*2.4)*w*.3,v+Math.sin(i*2.4)*d*.283,h+n*.35-.045);
      shell(b,x,z,y,y+.132,.115,.073,produce===2?gold:paint('#af3730'),6);
      disc(b,x,z,y+.133,.074,produce===2?gold:red,6);
    }
  });
}

export function garageDoors(c,f,u,w,h,dye='#854733',d=0) {
  const l=u-w/2,r=u+w/2,b=c.b,painted=paint(dye);
  block(b,f,l-.15,r+.15,-.123,h+.161,d-.048,d+.076,paint('#656262'));
  plane(b,f,l,r,-.096,h,d+.097,shadow);
  plane(b,f,l+.066,r-.066,-.075,h-.065,d+.126,painted);
  for(let j=1;j<15;j++){
    const x=l+w*j/15;
    plane(b,f,x-.011,x+.01,.005,h-.062,d+.145,tone(painted,.62));
  }
  for(const a of [l+.071,u,r-.071])block(b,f,a-.037,a+.037,-.046,h-.042,d+.141,d+.194,iron);
  for(const y of [.177,h*.56,h-.212]) {
    block(b,f,l+.046,r-.046,y,y+.076,d+.142,d+.184,iron);
    for(const x of [l,r])block(b,f,x-.056,x+.056,y-.033,y+.133,d+.131,d+.209,metal);
  }
  for(const s of [-1,1]){
    const p=u+s*(w*.5-.124);
    beam(b,f.point(p,.285,d+.176),f.point(u+s*.082,h*.578,d+.176),.075,.079,iron);
    const a=Math.min(p+.047*s,u+s*.147),z=Math.max(p-.047*s,u+s*.147);
    plane(b,f,a+.055,z-.055,h*.744,h*.889,d+.165,shadow);
    plane(b,f,a+.103,z-.103,h*.757,h*.875,d+.177,paint('#546263'));
    block(b,f,(a+z)/2-.019,(a+z)/2+.019,h*.741,h*.883,d+.169,d+.215,iron);
    block(b,f,u+s*.129-.026,u+s*.129+.026,1.025,1.271,d+.187,d+.236,trim);
  }
  block(b,f,l-.227,r+.227,h+.137,h+.281,d-.04,d+.167,trim);
}
