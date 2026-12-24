// Корпус, видимый от развилки. Габариты, проём и лента стёкол
// берутся из той же секции, что и в plant_halls.
import halls from './plant_halls.json';
import { wallFrame } from './architecture.js';
import { printPanel, fill, poly } from './old_street_art.js';

const wing=halls.ways['230485731'].parts.find(p=>p.id==='trudovaya-vault-south-wing');
const ink='#2a343a',chalk='#ebe7d2',ochre='#edba57',pink='#d75373',aqua='#2f858d';
function mural(g){
  const line=(color,w,points)=>{
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();
    for(const [x,y]of points)g.lineTo(x,y);
    g.stroke();
  };
  function rect(x,y,w,h,c,edge=false){
    g.fillStyle=c;g.fillRect(x,y,w,h);
    if(edge){g.lineWidth=2.4;g.strokeStyle=ink;g.strokeRect(x,y,w,h);}
  }
  function bridge(x,y,w){
    const arc=t=>[x+t*w,y-76*Math.sin(t*Math.PI)];
    for(let i=0;i<10;i++){
      const p=i/10,t=p+.1;
      line(ink,11,[arc(p),arc(t)]);
      line(ink,5,[arc(p),[x+t*w,y],[x+p*w,y],arc(p)]);
    }
    rect(x,y,w,8,ink);
  }
  function truss(x,y,w,h,color){
    rect(x,y,w,h,color,true);
    for(let a=x;a<x+w-13;a+=26)line(ink,3,[[a,y],[a+13,y+h],[a+26,y]]);
  }
  fill(g,'#e5e2c9',1300,302);
  for(let i=0;i<13;i++){
    const x=i*108,y=[-21,25,68][i%3],dz=(i%2?1:-1)*52;
    line([aqua,ochre,pink,chalk,'#7c7097'][i%5],i%3===2?17:32,
      [[x,-11],[x+dz,43],[x+dz*.12,y+117],[x+dz*.54,202],[x+80,307]]);
  }
  // Цеха на дальнем плане.
  for(const [x,y,w,h,c] of [[95,45,97,180,ochre],[147,43,117,126,'#cc6747'],
    [284,94,95,174,'#698d89'],[341,169,169,78,'#43909d'],[498,151,238,129,'#73858e'],
    [768,195,121,59,'#c35c3b'],[854,119,106,157,ochre],[1048,127,57,144,ink],[1133,97,105,142,aqua]]){
    rect(x,y,w,h,c,true);
    poly(g,ink,[[x-5,y],[x+w*.24,y-22],[x+w+9,y],[x+w,y+2]]);
    for(let j=x+6;j<x+w-7;j+=12)rect(j,y+11,6,h*.36,'#b1c6bd',true);
  }
  // Цветные ленты, крановые пролёты, фермы и верхушки труб.
  for(const [x,y,w]of [[429,32,58],[501,10,34],[768,41,56],[1077,25,24],[1215,6,47]]){
    rect(x,y,w,144,aqua,true);rect(x+5,y+3,5,120,'#a0cbc0');rect(x-3,y,w+6,9,chalk,true);
  }
  for(const [x,y,w,h]of [[112,78,434,12],[274,228,239,21],[518,158,376,16],[924,207,271,19]]){
    truss(x,y,w,h,'#b4453f');
    for(const a of [x+11,x+w-23])rect(a,y+h,10,266-y-h,ink);
  }
  for(let i=0;i<4;i++){
    const x=522+i*84;
    rect(x,111,32,157,ochre,true);rect(x+5,111,5,157,'#faf3ae');
    rect(x-5,127,42,9,'#895737',true);rect(x-3,242,38,4,ink);
    rect(x,19+i*8,32,48-i*8,ochre,true);
    poly(g,'#a05032',[[x,19+i*8],[x+11,3+i*7],[x+24,3+i*7],[x+32,19+i*8]]);
  }
  for(const [x,y,w,c]of [[294,21,182,pink],[475,123,171,ochre],[987,133,196,pink]]){
    poly(g,c,[[x-18,y],[x+41,y-15],[x+w,y+12],[x+77,y+26],[x-18,y+4]]);
    line(ink,4,[[x-9,y],[x+46,y-13],[x+w,y+12],[x+77,y+26],[x-12,y+4]]);
  }
  bridge(-34,237,255);bridge(914,249,308);
  for(let i=0;i<8;i++){
    const w=107-i*10;
    rect(1025-w*.5,134+i*6,w,6,i%2?ink:ochre,true);
  }
  // Мелкие шестерни, барабаны и нижний ярус мостовой фермы.
  for(let i=0;i<19;i++){
    const x=i*73-16,y=264+Math.cos(2*i)*14,r=20+5*(i%3);
    g.save();g.translate(x,y);
    if(i%3)for(let j=0;j<10;j++){
      g.rotate(Math.PI/5);rect(-5,r-2,10,9,ink);
    }
    g.beginPath();g.arc(0,0,r,0,2*Math.PI);
    g.fillStyle=[ochre,pink,aqua,'#d46338'][i%4];g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();
    for(let j=0;j<3;j++){
      g.rotate(Math.PI/3);line(ink,2,[[-r,0],[r,0]]);
    }
    g.beginPath();g.arc(0,0,r*.44,0,2*Math.PI);
    g.fillStyle=chalk;g.fill();g.stroke();g.restore();
  }
  truss(165,236,290,12,'#ecbb62');
  for(const x of [74,284,359,425,834,882,1143,1215]){
    const y=100*Math.sin(x)+116;
    line(ink,15,[[x,229],[x,y+23],[x+18,y],[x+49,y],[x+49,y-66]]);
    line(x%2?pink:chalk,9,[[x,229],[x,y+23],[x+18,y],[x+49,y],[x+49,y-66]]);
    for(let j=0;j<4;j++)rect(x-9,221-15*j,18,3,ink);
  }
  for(let i=0;i<1300;i+=4.95){
    rect(i,0,1.26,302,'rgba(30,40,37,.35)');
    rect(i+1.38,0,.92,302,'rgba(255,251,242,.31)');
  }
}
export function millWall(c){
  const ring=wing.ring,Y=ring.map(p=>c.at(...p)).sort((a,b)=>a-b)[Math.floor(ring.length/2)];
  const f=wallFrame(ring[2],ring[3],Y),L=f.length;
  const gate=wing.gates[0],window=wing.endGlazing.find(w=>w.side==='q+');
  const range=({anchor:[x,z],width})=>{
    const t=(x-ring[3][0])*f.nz-(z-ring[3][1])*f.nx;
    return [t-.5*width-.135,t+.5*width+.135];
  };
  const [ga,gb]=range(gate),[left,right]=range(window);
  const bottom=1.16,top=wing.height-.169;
  const low=window.bottom-.105,up=window.bottom+window.height+.105;
  const head=Math.max(2,Math.min(low-.11,c.at(...gate.anchor)-Y+gate.height+.315));
  function panel(a,d,b,t){
    const w=Math.ceil(1300*(d-a)/L),h=Math.ceil(302*(t-b)/(top-bottom));
    printPanel(c,f,L-d,L-a,b,t,.074,w,h,g=>{
      g.scale(w*L/((d-a)*1300),h*(top-bottom)/((t-b)*302));
      g.translate(-1300*a/L,-302*(top-t)/(top-bottom));
      mural(g);
    });
  }
  panel(0,L,up,top);
  panel(0,left,low,up);
  panel(right,L,low,up);
  panel(0,L,head,low);
  panel(0,ga,bottom,head);
  panel(gb,L,bottom,head);
  // Роспись переходит за угол. Оба ряда стекла вынесены вперёд на 15 см.
  const end=wallFrame(ring[1],ring[2],Y);
  printPanel(c,end,0,end.length,bottom,wing.height+1.29,.074,462,304,(g,w,h)=>{
    g.scale(w/456,h/302);g.translate(-416,0);mural(g);
  },[top,11.38,top]);
}
