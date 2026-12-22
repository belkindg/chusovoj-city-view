import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,levels,frames,solid,light,entry,gable,trim,shadow} from './newtown_forms.js';
import {point,rel,rect,mat,slab,face,occupy,fence,tunnel,bush,bed,patch,parked,joints,metalRoof} from './city_sideyards_site.js';

// Мирный переулок 5Б. On the street line the 2025 garage replaces the
// 2013 log house. The single roof falls from the red gate to the board fence.
export function mirny(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[3],p=(u,d)=>point(f,u,d);
  const box=rect(f,4.2,10.32,-4.64,3.25),y=levels(c.at,box).hi;
  const fs=solid(c,box,y,3.49,'#c6bba6','plaster',.192,'#8b6352');
  const [g,north,rear,south]=fs,w=g.length,D=south.length;
  occupy(c,box);
  for(const face of fs)joints(c,face,.19,3.49,.55,.253);
  for(const face of [g,rear]){
    const u=face===g?w:0;
    c.b.face(face.point(0,3.485),face.point(w,3.485),face.point(u,3.94),paint('#bfb292'));
  }
  face(c,north,0,north.length,3.48,3.942,0,'#bfb292');
  metalRoof(c,g.point(-.334,3.51,.45),g.point(-.334,3.51,-D-.43),
    g.point(w+.34,4.013,.45),g.point(w+.34,4.013,-D-.43),'#873947');
  const gateY=Math.max(...[1.3,3.05,4.87].map(u=>rel(c,g,u,.133)))+.108;
  const h=gateY+2.75;
  slab(c,g,1.12,4.99,gateY-.58,gateY,-.12,.18,'#877b6f');
  slab(c,g,1.2,4.92,gateY-.02,h+.16,-.02,.034,shadow);
  face(c,g,1.29,4.83,gateY,h,.053,'#513831');
  slab(c,g,.79,5.33,h+.012,h+.231,-.034,.138,'#aaa18c');
  for(const x of [.84,4.88]){
    for(let i=0;i<5;i++){
      const a=.445+i*.5;
      slab(c,g,x,x+.408,a,a+.235,.009,.139,i%2?'#a15f46':'#ab6348');
      face(c,g,x,x+.408,a+.111,a+.122,.145,'#ad927d');
    }
  }
  c.detail(batch=>{
    for(let i=1;i<18;i++)plane(batch,g,1.295,4.83,gateY+i*.152,gateY+i*.152+.013,.074,paint('#341f1d'));
    for(let i=0;i<=10;i++){
      const u=i*w/10;
      block(batch,g,u-.04,u+.04,3.35+u*.075,3.452+u*.075,-.04,.36,paint('#996942'));
    }
    for(let i=0;i<=10;i++){
      const u=i*D/10;
      block(batch,south,u-.05,u+.05,3.302,3.451,-.049,.27,paint('#8d603e'));
    }
  });
  for(const u of [D*.31,D*.69]){
    light(c,south,u,2.248,.72,.451,1,1,trim,.026);
    slab(c,south,u-.48,u+.48,2.77,2.882,0,.136,'#977561');
  }
  entry(c,rear,1.33,.163,.99,2.1,'#695248',0,false);
  const red='#a03d48';
  fence(c,[1829.25,1185.37],p(4.2,3.25),2.14,red,'sheet');
  fence(c,p(10.32,3.25),p(14.6,3.244),2.14,red,'sheet');
  fence(c,p(15.87,3.241),[1833.25,1167.51],1.73,'#8f8278','tight');
  fence(c,p(.05,-8.49),p(.05,3.16),1.87,'#74695d','tight');
  mat(c,[p(3.29,10.62),p(11.16,10.33),p(10.28,3.24),p(4.28,3.24)],'#b4aa94',.083);
  mat(c,[p(14.4,9.91),p(15.76,9.9),p(15.87,-4.98),p(14.59,-4.98)],'#93826c');
  mat(c,rect(f,6.8,15.84,-7.37,-5.94),'#97856e');
  parked(c,p(12.46,6.72),191,'#817856','uaz469',.011);
  const annex=rect(f,5.02,11.31,-24.08,-16.31),Y=levels(c.at,annex).hi;
  const store=solid(c,annex,Y,2.92,'#91684c','plaster',.238);
  occupy(c,annex);
  gable(c,annex,Y,2.92,1.44,'#853e3f','#85553d',0,0,.23);
  entry(c,store[0],2.16,.197,1.14,2.06,'#654536',0,false);
  light(c,store[0],4.53,1.41,1.07,.92,2,3);
  light(c,store[3],3.37,1.62,1.21,.68,2,1);
  for(const a of store)c.detail(batch=>{
    for(let y=.32;y<2.92;y+=.204)plane(batch,a,0,a.length,y,y+.016,.013,paint('#593e2d'));
  });
  for(const [u,d,r,h]of [[2.61,-9.39,1.71,2.56],[11.21,-12.75,2.18,4.33],[1.07,4.35,.99,1.71],[3.15,5.12,.85,1.33],[12,-.94,1.42,2.4]])
    bush(c,p(u,d),r,h,'#626c2d');
  patch(c,f,-.45,3.26,3.7,8.98,77,1.18,'#5e722c','#c7c674');
  patch(c,f,1.03,4.19,-8.37,.41,36,.77,'#798038');
}

function pavilion(c,f,u,d){
  const center=point(f,u,d),y=c.at(...center);
  const g=wallFrame(center,point(f,u+1,d),y);
  const ink=paint('#25705d');
  const pt=(i,h,r=1.49)=>g.point(r*Math.cos(i*Math.PI/3),h,r*Math.sin(i*Math.PI/3));
  const edge=i=>[pt(i,0)[0],pt(i,0)[2]];
  for(let i=0;i<6;i++){
    const a=edge(i),b=edge(i+1),frame=wallFrame(a,b,y);
    beam(c.b,pt(i,c.at(...a)-y-.112),pt(i,2.02),.078,.078,ink);
    beam(c.b,pt(i,2.02),pt(i+1,2.02),.083,.093,ink);
    c.b.face(pt(i,2.027,1.717),pt(i+1,2.027,1.717),g.point(0,2.886,0),tone(ink,1+.13*(i%3)));
    if(i===1)continue;
    for(const h of [.38,.843])beam(c.b,pt(i,h),pt(i+1,h),.064,.068,ink);
    for(let j=1;j<6;j++){
      const x=frame.length*j/6;
      slab(c,frame,x-.018,x+.018,.38,.841,-.028,.028,ink);
    }
    occupy(c,rect(frame,0,frame.length,-.052,.052));
  }
  slab(c,g,-.65,.65,.696,.77,-.383,.38,'#c0af87');
  slab(c,g,-.086,.086,-.21,.696,-.083,.083,ink);
  occupy(c,rect(g,-.564,.565,-.325,.325));
}

// Балашова. The two-storey house carrying the 62 plaque and the green roof
// carrying 64 are on either side of the assigned outline. Its west end has
// the block-built terrace, the rest opens onto the garden.
export function balashova(c,ring){
  const f=frames(ring,levels(c.at,ring).hi)[2],p=(u,d)=>point(f,u,d);
  const box=rect(f,8.41,16.9,-7.37,.97),Y=levels(c.at,box).hi;
  const fs=solid(c,box,Y,3.03,'#aea58e','plaster',.338,'#89816f');
  occupy(c,box);
  for(const a of fs){
    joints(c,a,.34,3.03,.64,.272);
    const n=Math.ceil(a.length/1.91);
    for(let i=0;i<n;i++){
      const u=a.length*i/n;
      slab(c,a,u-.044,u+.046,3.06,4.254,-.141,-.051,'#363637');
    }
    for(const h of [3.23,3.456,3.681,3.903,4.161])slab(c,a,0,a.length,h,h+.048,-.116,-.054,'#393839');
    slab(c,a,-.048,a.length+.048,2.96,3.124,-.19,.055,'#5d544c');
  }
  c.polygon(c.b,[box],Y+3.035,paint('#948479'));
  entry(c,fs[3],2.12,.193,1.12,2.11,'#735949',0,false);
  light(c,fs[3],6.47,1.21,1.27,1.044,2,0,'#aa977d');
  light(c,fs[2],3.42,1.46,1.18,.81,2,1,'#aa977d');
  const q=u=>p(u,13.53-.0082*u);
  fence(c,[1763.39,1318.44],q(4.09),1.542,'#857964');
  fence(c,q(5.53),[1735.2,1311.2],1.56,'#847966');
  fence(c,q(8.71),p(8.64,1.07),1.598,'#72604f');
  mat(c,[p(3.91,15.73),p(5.57,15.76),p(5.65,-5.82),p(4.19,-5.81)],'#9b8561');
  mat(c,rect(f,4.15,8.32,-6.15,-4.71),'#967954',.076);
  tunnel(c,rect(f,-3.92,-.77,-8.27,-2.04));
  pavilion(c,f,-8.28,-3.39);
  for(let i=0;i<6;i++)bed(c,f,-11.84,3.13,1.53+i*1.845,.98,i%2?'#718538':'#687736');
  for(let i=0;i<3;i++)bed(c,f,.47,3.15,-1.38-i*1.715,.93,'#608336',['#d38b48','#dc67a0','#ece8a3'][i]);
  for(const [u,d,r,h]of [[7.21,4.29,1.48,2.8],[6.84,6.37,1.22,2.33],[-6.17,-6.82,1,2.53],
    [-11.69,-1.53,1.33,2.4],[-12.17,9.12,1.347,2.03]])
    bush(c,p(u,d),r,h,'#687938');
  patch(c,f,-11.7,3.78,10.89,12.67,151,1.36,'#81913b','#d8d6a6');
  patch(c,f,5.81,8.13,6.74,12.06,49,.86,'#657933','#e78a57');
  patch(c,f,-6.64,-4.6,-4.07,-1.12,44,1.31,'#71913f','#fbdaad');
  patch(c,f,-12.92,-11.96,-9.41,6.38,59,1.47,'#798638','#e89a77');
  for(const [u,d]of [[-11.65,-4.33],[-6.5,-5.77],[-5.34,-4.26]])bush(c,p(u,d),.78,1.31,'#576c27');
}
