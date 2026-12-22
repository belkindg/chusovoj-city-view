// Октябрьская, 48. Северная мастерская, старый белёный цех и торец
// на развилке действительно отличаются и по высоте, и по материалам.
import { block, plane, wallFrame, renderSign } from './architecture.js';
import { beam, shell, disc, dome } from './plant.js';
import { light, paint, plaque } from './newtown_forms.js';
import { apron, bay, point, rel, ribs } from './fox_base_forms.js';
import { base, body, boards, dark, datum, flue, iron, lean, obstacle, pitch, verge } from './city_camp_forms.js';

const wine='#8c4244',oxide='#915645',sienna='#966953',red='#9c4642',lime='#c9c3ab';
const rust=paint('#79483c'),steel=paint('#565e5c'),blue=paint('#325a7c');

function loading(c,f){
  const p=f.point;
  // This roof is an open loading bay. Only the columns and stock block passage.
  pitch(c,f,[12.2,27.8,-18.51,-13.92],5.61,1.1,'#838681','#476242',false,.24,.21);
  const xs=[12.53,18.67,27.52];
  for(const z of [-14.12,-18.31]){
    for(const x of xs){
      const y=rel(c,f,x,z);
      beam(c.b,p(x,y-.13,z),p(x,5.65,z),.16,.16,rust);
      block(c.b,f,x-.166,x+.166,y-.04,y+.31,z-.166,z+.166,steel);
      obstacle(c,f,x-.16,x+.16,z-.16,z+.16);
    }
    for(const h of [3.76,5.52])beam(c.b,p(12.25,h,z),p(27.74,h,z),.128,.168,iron);
    for(let j=0;j<7;j++){
      const x=18.68+j*1.25;
      beam(c.b,p(x,3.8,z),p(x+1.25,4.36,z),.054,.062,rust);
      beam(c.b,p(x+1.25,4.36,z),p(x+1.25,3.81,z),.05,.053,rust);
    }
    beam(c.b,p(18.67,4.36,z),p(27.54,4.36,z),.074,.082,rust);
  }
  for(const x of xs)beam(c.b,p(x,5.49,-14.09),p(x,5.49,-18.42),.131,.169,iron);
  block(c.b,f,12.39,18.78,3.81,5.53,-18.36,-14.08,paint('#733f35'));
  c.detail(n=>{
    for(let i=0;i<19;i++)beam(n,p(12.6+i*.334,3.81,-18.38),p(12.6+i*.334,5.5,-18.38),.033,.047,rust);
    for(const x of [13.51,16.95,21.6,25.4])beam(n,p(x,5.59,-18.33),p(x,5.59,-14.07),.094,.089,steel);
  });
  // Blue steel frames, stacked rails and a cylindrical tank in the yard.
  for(const [x,z,w,h]of [[14.8,-18.1,1.84,1.89],[24.6,-16.32,2.14,2.12]]){
    const y=rel(c,f,x,z)+.117;
    for(const v of [x-w/2,x+w/2]){
      for(const q of [z-.56,z+.56])beam(c.b,p(v,y,q),p(v,y+h,z),.058,.054,blue);
      beam(c.b,p(v,y+.08,z-.56),p(v,y+.08,z+.56),.056,.055,blue);
    }
    beam(c.b,p(x-w/2,y+h,z),p(x+w/2,y+h,z),.069,.071,blue);
    obstacle(c,f,x-w/2,x+w/2,z-.56,z+.56);
  }
  const rack=Math.max(rel(c,f,28,-17.27),rel(c,f,31.5,-17.27))+.125;
  for(let i=0;i<9;i++){
    const q=-17.5+(i%3)*.28,y=rack+Math.floor(i/3)*.14;
    beam(c.b,p(27.95,y,q),p(31.44+(i%2)*.34,y,q),.17,.13,i%3?iron:rust);
  }
  obstacle(c,f,27.95,31.78,-17.61,-16.79);
  const [x,z]=point(f,37.24,-16.02),y=c.at(x,z)+.091;
  shell(c.b,x,z,y,y+2.64,1.02,1.02,paint('#815546'),14);
  dome(c.b,x,z,y+2.64,1.02,.24,paint('#79554c'),14);
  shell(c.b,x,z,y+2.83,y+3.02,.194,.194,iron,10);
  disc(c.b,x,z,y+3.02,.207,iron,10);
  obstacle(c,f,36.25,38.23,-17.01,-15.03);
}
function north(c,f){
  const main=[4.3,40.54,-13.84,-.33];
  const [ne,,sw]=body(c,f,main,3.72,'#8e8b80','stone',.94,'#94574a');
  pitch(c,f,main,3.72,2.27,wine,'#b7ad95',false,.23,.265);
  for(const z of [-9.76,-5.81])flue(c,f,z< -8?7.26:35.66,z,4.47,6.42);
  for(const [a,b] of [[.23,1.8],[3.45,4.6],[7.47,10],[12.58,14.55],[19.41,21.08],[26.51,28.2],[31,32.6]]){
    plane(c.b,sw,a,b,.51,.98,.008,paint('#966858'));
    plane(c.b,sw,a+.21,b-.12,.85,1.19,.009,paint('#966858'));
  }
  c.detail(n=>{
    // Remnants of two coats of paint on the blockwork facing the canopy.
    for(let i=0;i<64;i++){
      const u=.15+i*.56,h=.83+.38*Math.cos(i*4.5),w=.33+.16*Math.sin(i*7);
      if(Math.abs(u-20.29)<2.54)continue;
      const color=paint(['#a59280','#917d6c','#a06856'][i%3]);
      n.quad(sw.point(u,h,.017),sw.point(u+w,h-.04,.017),sw.point(u+w+.06,h+.124,.017),
        sw.point(u+.17,h+.189,.017),color);
    }
  });
  for(const x of [6.7,9.9,13.1,16.6,23.62,27.25,31.4,35.68]){
    light(c,sw,40.54-x,1.56,2.2,.99,2,Math.round(x),x>20?'#d8d5c9':'#b0aaa1');
  }
  for(let i=0;i<7;i++)light(c,ne,7.3+i*4.31,1.48,2.09,1.21,2,i,'#9d9789');
  bay(c,sw,40.54-20.25,3.79,2.98,'#2e5754');
  plaque(c,sw,40.54-8.33,2.67,.154,'48',.53,.42);
  const annex=[-3.53,4.3,-13.8,-6.43];
  const [, ,door,end]=body(c,f,annex,3.23,'#99988f','stone',.19);
  const rev=wallFrame(point(f,4.3,-13.8),point(f,-3.53,-13.8),base(f));
  lean(c,rev,[0,7.83,-7.37,0],3.23,2.76,'#803d43','#c7b385',.16);
  const link=[0,4.3,-6.44,-.33];
  body(c,f,link,3.24,'#888075','stone');
  lean(c,f,link,3.24,2.7,'#8b464c','#b3a581',.13);
  for(const u of [1.9,5.22])light(c,end,u,1.94,1.73,.59,2,0,'#c1bcab');
  for(const u of [1.37,6.63])light(c,door,u,1.92,1.1,.54,2,3,'#9f9c91');
  bay(c,door,4.51,2.16,2.47,'#4e7c98');
  const arch=(j,d)=>door.point(4.51+Math.cos(j*Math.PI/10)*1.33,2.72+Math.sin(j*Math.PI/10)*.64,d);
  for(let j=0;j<10;j++){
    c.b.quad(arch(j,.05),arch(j+1,.05),arch(j+1,1.28),arch(j,1.28),steel);
    beam(c.b,arch(j,1.28),arch(j+1,1.28),.045,.043,iron);
  }
  for(const j of [0,10])beam(c.b,arch(j,1.24),door.point(j?3.19:5.83,1.91,0),.055,.05,iron);
  loading(c,f);
}
function older(c,f){
  const old=[40.54,59.72,-13.87,-1.55];
  const [front,,back]=body(c,f,old,2.64,lime,'plaster',.28,'#958a7c');
  pitch(c,f,old,2.64,2.28,oxide,'#6e5746',false,.19,.71);
  const p=f.point;
  for(const [wall,u]of [[front,7.99],[back,11.19]]){
    const small=[u-1.77,u+1.77,-2.77,.16];
    block(c.b,wall,u-1.77,u+1.77,2.45,4.05,-2.77,.16,rust);
    pitch(c,wall,small,4.05,.63,oxide,sienna,true,.141,.62);
    bay(c,wall,u,2.94,2.82,'#849aa7');
    c.detail(n=>{
      for(let t=u-1.71;t<u+1.74;t+=.215)plane(n,wall,t,t+.019,3.16,4.04,.174,iron);
    });
  }
  block(c.b,f,53.02,53.58,3.65,6.13,-6.27,-5.65,paint('#95503b'));
  block(c.b,f,52.94,53.65,5.98,6.16,-6.35,-5.57,rust);
  pitch(c,f,[52.91,53.7,-6.38,-5.52],6.31,.26,'#544640','#59443a',false,.05,0);
  for(const u of [53.08,53.55])beam(c.b,p(u,6.15,-5.96),p(u,6.35,-5.96),.054,.059,iron);
  flue(c,f,57.22,-4.38,3.27,5.94,true);
  const cap=[59.72,62.35,-13.6,-1.98];
  const [,end]=body(c,f,cap,2.56,'#755b4d');
  pitch(c,f,cap,2.56,2.26,'#875046','#534335',false,.13,.67);
  boards(c,end,2.55,'#70513c',.08);
  const entry=[62.35,65.28,-13.58,-2.16];
  const [left,gate,right]=body(c,f,entry,2.46,red,'b',.12,'#85453b');
  lean(c,gate,[0,gate.length,-2.94,0],2.46,.46,'#834138','#8e4842',.111);
  for(const g of [left,gate,right])ribs(c,g,2.46,red,0,.12,.158);
  // Historical sign copied as lettering and an anvil silhouette from the
  // 2013 street view. No telephone numbers or guessed opening times.
  const u=6.18;
  block(c.b,gate,u-2.03,u+2.03,-.1,2.91,.015,.51,paint('#8b3b39'));
  bay(c,{...gate,point:(x,y,d=0)=>gate.point(x,y,d+.49)},u,3.69,2.41,'#964541');
  block(c.b,gate,u-2.03,u+2.03,2.84,4.01,.08,.427,paint('#dbd6bc'));
  plane(c.b,gate,u-1.04,u+1.04,2.88,3.97,.434,paint('#c69c52'));
  renderSign(c.signs,gate,u+.26,3.71,.443,'ООО',1.28,.45,'#c69c52','#913026','street');
  renderSign(c.signs,gate,u,3.16,.443,'ГЕФЕСТ',2.04,.53,'#c69c52','#943129','street');
  c.b.quad(gate.point(u-.46,3.79,.45),gate.point(u-.93,3.79,.45),gate.point(u-.75,3.66,.45),gate.point(u-.57,3.66,.45),iron);
  plane(c.b,gate,u-.75,u-.58,3.59,3.72,.45,iron);
  plane(c.b,gate,u-.84,u-.51,3.54,3.62,.45,iron);
  obstacle(c,gate,u-2.03,u+2.03,0,.54);
  plane(c.b,gate,8.32,11.22,.68,2.16,.051,paint('#633d38'));
  c.detail(n=>{
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const x=8.36+i*.35,y=.71+j*.35;
      for(const sign of [-1,1])beam(n,gate.point(x,y+(sign<0?.33:0),.076),gate.point(x+.33,y+(sign>0?.33:0),.076),.028,.026,rust);
    }
    const mast=x=>p(61.88,x,-8.46);
    beam(n,mast(4.56),mast(7.58),.031,.035,iron);
    for(const h of [6.43,6.82,7.18])beam(n,p(61.88,h,-8.98),p(61.88,h,-7.94),.027,.027,iron);
    const hub=p(60.69,4.9,-2.72);
    for(const x of [59.82,61.25])beam(n,p(x,2.76,-2.13),hub,.036,.04,steel);
    beam(n,hub,p(57.68,2.61,-1.54),.016,.019,iron);
  });
}
export function workshop(c,r){
  const f=datum(c,r,0);
  // Keep the narrower south-east end inside the fork of the two roads.
  const pad=path=>apron(c,path.map(([x,q])=>point(f,x,q)),'#afa294',.062);
  pad([[-3.63,-13.79],[-3.63,-19.77],[7.9,-23.92],[27,-21.16],[44,-18.52],[65.65,-15.19],[65.65,-13.58],[40,-13.72]]);
  pad([[0,-.43],[0,.77],[7,5.86],[29,2.76],[40.6,1.05],[40.6,-.43]]);
  pad([[40.59,-1.76],[40.59,.86],[60,-1],[65.45,-1.67],[65.45,-2.29]]);
  pad([[65.16,-13.66],[68.92,-13.76],[72,-12.66],[74,-6.42],[73,-3.05],[65.16,-2.27]]);
  north(c,f);older(c,f);
  verge(c,f,[54.86,64.98,-1.88,-1.18],.47,83,201);
  verge(c,f,[65.29,66.89,-13.74,-10.93],.62,42,199);
  verge(c,f,[65.33,66.73,-5.7,-2.42],.42,47,992);
  verge(c,f,[-.3,3.62,-.2,.59],.91,69,621);
  verge(c,f,[30,39.77,-17.31,-14.09],.34,88,632);
}
