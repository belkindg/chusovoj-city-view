import { frames, paint, tone, clamp, surface } from './newtown_forms.js';
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { colours, lettering, wallColor } from './old_materials.js';
import { wallLights } from './old_windows.js';
import { roof } from './old_roofs.js';
import { entrance, panelDoors } from './old_entries.js';
import { localFeatures } from './old_details.js';
import { balconyLights, oldBalconies } from './old_balconies.js';
import { isOldShop, shopLights, oldVitrines } from './old_vitrines.js';
import { oldGogol } from './old_gogol.js';
import { oldKalapa } from './old_kalapa.js';
import { oldDepot } from './old_depot.js';
import { oldService } from './old_service.js';
import { oldTimber, timberLights } from './old_timber.js';
import { oldSlope } from './old_slope.js';
import { blueStop } from './audit_blue_stop.js';
import { auditCw } from './audit_cw_houses.js';
import { southShibaHouse } from './audit_ss_houses.js';
import { sovFacade } from './audit_sov_facades.js';
import { shibanPart } from './city_shiban_parts.js';
import { oldCottages } from './old_cottages.js';

const foundation=['#81796c','#8d8472','#756f63','#867d72','#978b7b'].map(paint);
const wood=paint('#76533d'),metal=paint('#464f4f'),light=paint('#e9dfbf');
const pale=paint('#dedbce'),shade=paint('#303b42');

function isInside(p,ring,margin){
  let inside=false;
  const [x,z]=p;
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
    if(margin>0){
      const dx=c-a,dz=d-b;
      const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
      if((x-a-dx*t)**2+(z-b-dz*t)**2<margin*margin)return false;
    }
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}
// Sample all sides, including long walls. Dimensions and base levels are
// shared by the envelope, the window courses, stairs and the collision mesh.
export function measureHouse(spec,ring,at) {
  const [code,front,blind,door,doorU,limit,id,address,flags]=spec;
  const features=flags?flags.split(','):[],type=code[0];
  let low=Infinity,high=-Infinity,total=0,samples=0;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const n=Math.ceil(Math.hypot(u-x,v-z)/.79);
    for(let j=0;j<n;j++){
      const h=at(x+(u-x)*j/n,z+(v-z)*j/n);
      low=Math.min(low,h);high=Math.max(high,h);total+=h;samples++;
    }
  }
  const y=Math.max(total/samples-.079,high-.235);
  const walls=frames(ring,y);
  const attic=features.includes('loft')||id>=3001&&type==='M'&&code[2]==='n';
  const floors=attic?1:'DBM'.includes(type)||id===1224?2:type==='A'?3:1;
  const pitch=type==='D'?2.92:type==='B'?3.12:type==='M'?2.89:2.98;
  const floor=low-y-.45;
  const cap=type==='M'?.406:type==='D'?.272:id===134?.58:type==='T'?.067:type==='G'?.117:type==='S'?.157:.243+(id%5)*.033;
  let top=type==='H'?3.11+.058*(id%8):type==='T'?1.5:type==='G'&&floors===1?2.53+.077*(id%4):
    type==='S'?2.44+.064*(id%6):type==='W'?4.27+.157*(id%9):type==='P'?3.54+.148*(id%6):pitch*floors+.413;
  if(id===445)top=5.85;
  if(id===131)top=4.28;
  if(id===251)top=2.98;
  if(id===464)top=3.03;
  if(id===508)top=5.46;
  if(id===827||id===2223)top=3.36;
  if(id===1224)top=6.1;
  if(id===2766)top=3.52;
  if(features.includes('base'))top=.29;
  if(attic)top=3.65;
  const finish=colours(code,id),swatch=spec[11];
  if(swatch){
    if(swatch.wall)finish.house=paint(swatch.wall);
    for(const k of ['roof','trim','upper','lower'])if(swatch[k])finish[k]=paint(swatch[k]);
  }
  if(features.includes('logs'))finish.material='log';
  if(features.includes('siding'))finish.material='boards';
  const colourOf=key=>{
    const k=features.find(v=>v.length===key.length+1&&v.startsWith(key));
    return k?wallColor(k.slice(-1),id):null;
  };
  const other=walls.reduce((winner,w,i)=>i!==front&&!(blind>>i&1)&&(winner===front||w.length>walls[winner].length)?i:winner,front);
  return {id,code,front,ring,frames:walls,door,doorU,limit,blind,y,top,pitch,floors,address,floor,cap,
    second:other,features,enclosure:spec[9]||'',parts:spec[10],has:key=>features.includes(key),inside:(p,m)=>isInside(p,ring,m),
    freight:type==='W'&&walls[front].length>4.85, ...finish,
    cornerPaint:colourOf('post'),extensionPaint:colourOf('wing')};
}
function plate(c,s,f){
  if(!s.address||f.length<3.23||'GST'.includes(s.code[0])||s.has('ruin')||s.has('empty'))return;
  const text=s.address.replace(/^(улица |ул\. )/i,'');
  const id=text.match(/\d+[А-Яа-я]?([/\-]\d+)?$/)?.[0]||'';
  if(!id)return;
  const name=text.slice(0,text.length-id.length).trim().replace('переулок','пер.').replace('проспект','пр.');
  const compact=f.length<5||s.code[0]==='H'&&s.id%3!==1;
  const label=compact?id:(name+' '+id);
  const w=compact?.333:.82+.018*label.length, h=compact?.255:.244;
  const place=s.id%2===0?f.length-w/2-.247:w/2+.247;
  const y=compact?Math.min(2.49,s.top-.391):Math.min(2.797,s.top-.282);
  const color=paint(['#285272','#25536a','#285582','#31645d'][s.id%4]);
  c.detail((b,letters)=>{
    plane(b,f,place-w/2-.018,place+w/2+.018,y-h/2-.016,y+h/2+.016,.152,pale);
    plane(b,f,place-w/2,place+w/2,y-h/2,y+h/2,.161,color);
    lettering(letters,f,label,place,y,.173,w*.91,h*.91);
  });
}
function wallFinish(c,s,f,i){
  const {id,code,has,cap,floor,top,material,trim}=s;
  const extra=s.extensionPaint&&s.frames.length>4&&i!==s.front&&f.length<5.7;
  const house=extra?s.extensionPaint:s.house;
  if(id===131&&i<=2)return; // Small vestibule below the main eaves.
  const w=f.length,half=code[0]==='D'||id===508;
  const front=s.front===i,log=material==='log';
  const sill=id===134?paint('#437b78'):has('base')||id%8?foundation[id%5]:paint('#bbb8a3');
  const height=has('base')?top:cap;
  const baseColor=id===1240?paint('#a63d2b'):sill;
  surface(c.plaster,f,0,w,floor,height,0,baseColor);
  if(has('base')){
    block(c.b,f,.013,w-.013,height-.102,height,.008,-.207,sill);return;
  }
  const face=c[material];
  if(has('chevron')&&(front||id===510)){
    // Staggered herringbone boarding, with the grain meeting at each batten.
    const count=Math.max(2,Math.round(w/1.39)),span=w/count;
    for(let j=0;j<count;j++){
      const x=span*j,r=x+span;
      const k=((j%2)*2-1)*span*.64;
      c.boards.quad(f.point(x,cap),f.point(r,cap),f.point(r,top),f.point(x,top),house,
        [[0,cap/2.52],[span/3,(cap+k)/2.52],[span/3,(top+k)/2.52],[0,top/2.52]]);
      if(j)plane(c.b,f,x-.03,x+.03,cap,top,.013,tone(house,.85));
    }
  }else if(id===508||id===71||id===1352||has('truss')&&s.floors>1){
    surface(c.brick,f,0,w,cap,s.pitch,0,s.lower||(id===1352?paint('#b3936a'):pale));
    surface(id===508?c.boards:c.log,f,0,w,s.pitch,top,0,s.upper||house,3.5,2.78);
  }else if((s.lower||s.upper)&&s.floors>1&&!extra){
    const tile=material==='brick'?2.18:3.49,repeat=log?2.71:material==='brick'?2.11:2.53;
    surface(face,f,0,w,cap,s.pitch,0,s.lower||house,tile,repeat);
    surface(s.upper?c.plaster:face,f,0,w,s.pitch,top,0,s.upper||house,tile,repeat);
  }else if(code[0]==='T'){
    surface(c.b,f,0,w,cap,top,0,paint('#a4bbab'));
  }else{
    surface(face,f,0,w,cap,top,0,house,material==='brick'?2.18:3.49,log?2.71:material==='brick'?2.11:2.53);
  }
  if(w<.43)return;
  if(log||material==='boards'||half){
    const corner=s.cornerPaint||(has('corners')||id===134||id===1684?light:has('blue')?paint('#558fab'):has('saw')?trim:tone(house,.74));
    for(const x of [.034,w-.153])plane(c.b,f,x,x+.126,cap,top,.037,corner);
    plane(c.b,f,0,w,cap-.024,cap+.074,.055,tone(house,.6));
    if(half)plane(c.b,f,0,w,s.pitch-.04,s.pitch+.13,.046,tone(house,.71));
    if((log&&w>=3.5)||id===288)c.detail(batch=>{
      for(let j=0;cap+.211*j<top-.1;j++){
        const low=cap+.211*j;
        const x=j%2?w-.055:.073;
        block(batch,f,x-.098,x+.098,low,low+.187,-.054,.148,corner);
      }
    });
  }
  if(code[0]==='T'||has('empty'))c.detail(batch=>{
    for(let x=.21;x<w;x+=1.23)plane(batch,f,x-.029,x+.029,cap,top,.04,shade);
  });
  if(id===1240)plane(c.b,f,0,w,cap,cap+.41,.041,paint('#992e23'));
  if(front&&!isOldShop(id)&&![276,424,2784].includes(id))plate(c,s,f);
}

// The main part and its extensions share a site and door coordinates.
// Only the higher of the two walls runs along a cut edge.
function section(s,[role,ring,front,blind,seams,door,doorU,variant]){
  const walls=frames(ring,s.y);
  const part={...s,parts:null,role,ring,front,blind,seams,door,doorU,frames:walls,
    inside:(p,m)=>isInside(p,ring,m),address:role?'':s.address};
  if(variant)return shibanPart(s,part,variant);
  if(!role)return part;
  if(role==='D'){
    part.code=s.code.slice(0,2)+'g'+s.code[3]+'?'+s.code[5];
    part.top-=.12;
    return part;
  }
  const cut=walls.find((f,i)=>seams>>i&1);
  const garage=role==='G',store=role==='S';
  part.lean=[-cut.nx,-cut.nz];
  part.floors=1;
  part.code=(garage?'G':store?'S':'H')+s.code[1]+'s'+s.code[3]+(store?'0':'1')+s.code[5];
  part.top=Math.min(s.top-.19,garage?2.71:store?2.53:2.79);
  part.cap=garage?.11:Math.min(.212,s.cap);
  part.house=s.extensionPaint||tone(s.house,garage?.82:store?.76:1.09);
  if(!garage&&(!'BM'.includes(s.code[0])||s.extensionPaint))part.material='boards';
  part.roof=tone(s.roof,store?.76:.92);
  part.features=door<0?[]:s.features.filter(k=>k==='stoop');
  if(s.has('wingBroken'))part.features.push('ruin');
  part.has=k=>part.features.includes(k);
  return part;
}
export function drawHouse(c,s){
  if(s.id===5688){blueStop(c,s);return false;}
  if(southShibaHouse(c,s)||auditCw(c,s))return;
  if(s.parts){
    for(const part of s.parts)drawHouse(c,section(s,part));
    return;
  }
  // These complete models include their own outbuildings and yard paths.
  if(oldGogol(c,s)||oldKalapa(c,s)||oldDepot(c,s)||oldService(c,s)||oldCottages(c,s))return false;
  const {door,frames}=s;
  const threshold=door>=0?entrance(c,s,frames[door]):undefined;
  for(let i=0;i<frames.length;i++){
    const f=frames[i];
    if(s.role&&s.seams>>i&1)continue;
    wallFinish(c,s,f,i);
    if(s.has('base')||sovFacade(c,s,f,i,threshold))continue;
    if(balconyLights(c,s,f,i,threshold)||shopLights(c,s,f,i,threshold))continue;
    if(timberLights(c,s,f,i,threshold))continue;
    panelDoors(c,s,f,i);
    wallLights(c,s,f,i,threshold);
  }
  if(oldTimber(c,s))return;
  if(!s.has('base')&&![131,827,2223].includes(s.id))roof(c,s);
  if(!s.role)localFeatures(c,s);
  oldBalconies(c,s);
  oldVitrines(c,s);
  return oldSlope(c,s);
}
