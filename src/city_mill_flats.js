import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { entry, frames, paint, plaque, surface, tone, xz } from './newtown_forms.js';
import { chalk, dark, dish, dormer, iron, pane, pos, rail, roof, shell, strip } from './city_mill_parts.js';

// Оси окон и группы балконов. Для каждой серии сохранили в том числе
// узкие простенки, глухие края и несовпадающие шаги окон первого и второго этажей.
const paired=[.092,.193,.297,.392,.461,.539,.608,.703,.807,.908];
const long=[.16,.26,.36,.45,.55,.64,.74,.84];
const plain=[.092,.208,.331,.447,.553,.669,.792,.908];
const store=[.16,.268,.362,.457,.543,.62,.701,.778,.856];
const flats={
  1:{front:3,wall:'#cebfaf',lower:'#ae8077',roof:'#89959a',axes:long,wide:[0,2,5,7],bal:[0,2,5,7],hood:[.28,.72],brick:true,cap:'#7b6255',flues:7},
  2:{front:3,wall:'#c9bfb4',lower:'#c1765e',roof:'#79756a',axes:plain,wide:[0,2,5,7],brick:true,flues:5},
  3:{front:1,wall:'#d5c9bb',roof:'#939fa4',axes:paired,bal:[1,[3,4],[5,6],8],brick:true,flues:5,ends:3},
  4:{front:1,wall:'#cfc4b5',roof:'#7c766b',axes:long,wide:[0,2,5,7],bal:[0,2,5,7],panel:{0:'#d7d7ce',2:'#dddcd4',5:'#806250',7:'#9c705b'},hood:[.18,.82],brick:true,cap:'#a4493c',flues:7},
  5:{front:3,wall:'#d0b78d',roof:'#9d9c92',axes:long,wide:[0,2,5,7],bal:[0,2,5,7],flues:7,ends:3},
  6:{front:1,wall:'#aca18e',roof:'#905846',axes:store,wide:[2,3,5,6],flues:2,ends:2},
  8:{front:3,wall:'#cf9d66',roof:'#61594e',axes:paired,bal:[1,[3,4],[5,6],8],hood:[.81],flues:5,ends:2},
  9:{front:0,wall:'#c37c5c',roof:'#929ba3',axes:paired,bal:[1,[3,4],[5,6],8],glass:{3:'#753e32'},flues:6,ends:2},
  10:{front:2,wall:'#b2a18d',roof:'#766e64',axes:paired,bal:[1,[3,4],[5,6],8],glass:{8:'#d2d4cd'},hood:[.19,.81],brick:true,flues:5,ends:2},
  11:{front:6,wall:'#c5a68a',band:'#e2d3bc',roof:'#7c766a',axes:long,wide:[0,2,5,7],bal:[0,2,5,7],hood:[.33,.66],flues:6},
  12:{front:1,wall:'#ccbea7',roof:'#827666',axes:plain,wide:[1,3,4,6],bal:[1,3,4,6],hood:[.19,.81],brick:true,flues:5,ends:3},
  14:{front:2,wall:'#d6d0be',roof:'#7b8684',axes:plain,wide:[2,5],trim:'#4f726d',flues:4,ends:2},
  15:{front:3,wall:'#e2d8c3',roof:'#736a5c',axes:paired,bal:[1,[3,4],[5,6],8],panel:{1:'#a7a69a'},gables:[.19,.81],flues:2,ends:2},
  16:{front:2,wall:'#b9a690',roof:'#7b7770',axes:[.105,.247,.441,.561,.753,.895],narrow:[2,3],flues:4,brick:true},
  17:{front:1,wall:'#bda991',roof:'#726b5b',axes:long,wide:[0,2,5,7],bal:[0,2,5,7],panel:{0:'#916b46'},glass:{2:'#d6d7d0',5:'#714d3e',7:'#853e2e'},hood:[.31,.7],flues:6,brick:true,ends:3},
  18:{front:3,wall:'#b05e4d',roof:'#7b5d52',axes:paired,bal:[1,[3,4],[5,6],8],flues:4,ends:2},
  34:{front:3,wall:'#cb8d78',roof:'#74665b',axes:[.107,.248,.407,.593,.752,.893],wide:[0,2,3,5],trim:'#874d41',cap:'#995244',gables:[.5],flues:5}
};

// Broken plaster on No. 7 reaches the sill band. The other façades only
// show a few damp patches and missing render at the plinth.
function renderWear(c,f,j,wall){
  if(![2,8,9,14,15,18,34].includes(j))return;
  const severe=j===15||j===14||j===34;
  c.detail(b=>{
    const p=f.point,fract=x=>x-Math.floor(x);
    const noise=t=>fract(Math.sin((t+1)*47.335+j*7.194)*337.24);
    const n=Math.round(f.length*(severe?.64:.184));
    function patch(x,y,w,h,col,d){
      const pt=(i,theta=i*Math.PI/7)=>{
        const radius=.64+.49*noise(x*136+y*71+(i%14));
        const u=Math.max(.01,Math.min(f.length-.01,x+w*Math.cos(theta)*radius));
        const v=Math.max(.228,y+h*Math.sin(theta)*radius+.053*Math.sin(theta*5+x));
        return p(u,v,d);
      };
      const center=p(x,y,d);
      for(let t=0;t<14;t++)b.face(center,pt(t),pt((t+1)%14),col);
    }
    for(let i=0;i<n;i++){
      const x=.436+(f.length-.872)*noise(i+2.59);
      const y=.48+.286*noise(i*1.121);
      const w=.15+1.456*noise(i+6),h=.072+.345*noise(i-2.12);
      const shade=paint(j===15?'#b19b7e':j===14?'#b5a68d':'#996c58');
      patch(x,y,w,h,shade,.017);
      if(severe){
        patch(x+.24,y+.084,w*.594,h*.671,tone(shade,.782),.019);
        const high=1.29+4.69*noise(i+90);
        patch(x,high,w*.748,h*.55,tone(wall,.827),.018);
        patch(x+.18,high-.13,w*.234,h*.673,tone(wall,.767),.019);
      }
    }
  });
}

const recess=1.453;
function shop(c,s,f){
  const u=pos(f,store[4]),p=f.point,b=c.b;
  for(const i of [2,3,5,6]){
    const x=pos(f,store[i]);
    block(b,f,x-1.26,x+1.26,1.27,2.89,.016,.126,paint('#d4d0c3'));
    // Monochrome food panels flanking the entrance. The third shows a cup.
    c.detail(n=>{
      const disc=(x,y,rx,ry,d,col)=>{
        const pt=q=>p(x+rx*Math.cos(q),y+ry*Math.sin(q),d);
        for(let k=0;k<14;k++)n.face(p(x,y,d),pt(k*.4488),pt((k+1)*.4488),paint(col));
      };
      plane(n,f,x-1.235,x+1.235,1.295,2.865,.14,paint('#737572'));
      if(i===5){
        disc(x,1.68,.95,.32,.152,'#a6a89f');
        n.quad(p(x-.41,1.73,.164),p(x+.41,1.73,.164),p(x+.61,2.37,.164),p(x-.61,2.37,.164),chalk);
        disc(x,2.38,.61,.212,.171,'#cfcec6');
        disc(x,2.38,.51,.144,.179,'#343832');
      }else if(i===2){
        disc(x,1.93,.978,.424,.154,'#b7b0a3');
        for(let j=0;j<3;j++){
          const t=x-.58+.575*j,y=1.89+.146*(j%2);
          disc(t,y,.406,.271,.158+j*.002,'#938d84');
          for(let k=-1;k<=1;k++)beam(n,p(t+k*.13-.038,y+.116,.179),p(t+k*.13+.059,y+.202,.179),.032,.038,chalk);
        }
      }else if(i===3){
        for(const t of [-.704,0,.703]){
          plane(n,f,x+t-.25,x+t+.25,1.482,2.423,.157,paint('#b6b7ac'));
          disc(x+t,1.482,.25,.087,.161,'#b6b7ac');
          disc(x+t,2.422,.248,.071,.161,'#dad4c4');
          plane(n,f,x+t-.253,x+t+.253,1.754,2.154,.164,paint('#83857e'));
          disc(x+t,1.956,.112,.112,.167,'#d5d1bf');
        }
      }else{
        for(let k=0;k<14;k++){
          const col=k%5,row=Math.floor(k/5),xc=x-.929+.442*col+.104*(row%2),yc=1.614+.451*row;
          disc(xc,yc,.264,.211,.15+.001*k,k%3?'#d7d5ca':'#b2b3ad');
          disc(xc-.043,yc+.021,.146,.12,.17+.001*k,'#a2a29a');
        }
      }
    });
  }
  const base=.891,nSteps=5,tread=.282,landing=.838,run=landing+tread*(nSteps-1);
  const door=wallFrame(xz(p(0,0,-recess)),xz(p(f.length,0,-recess)),s.y);
  const [x,Y,z]=door.point(u,0,run);
  const delta=(Y+base-c.at(x,z)-.041)/nSteps;
  const L=u-1.132,R=u+1.132;
  for(let i=0;i<nSteps;i++){
    const q=landing+i*tread;
    block(b,door,L,R,-.469,base-i*delta,i?q-tread:0,q,paint(i%2?'#a29180':'#968575'));
  }
  c.collision.flight(door,L,R,landing,tread,base,delta,nSteps);
  block(b,door,u-.818,u+.82,base,3.178,-.129,.127,paint('#592c2a'));
  plane(b,door,u-.739,u+.29,base+.039,3.131,.15,paint('#39474b'));
  block(b,door,u+.202,u+.239,1.772,2.123,.172,.22,chalk);
  block(b,door,u+.351,u+.761,1.966,2.588,.127,.149,paint('#bd603c'));
  for(const q of [2.12,2.266,2.44])plane(b,door,u+.393,u+.706,q,q+.026,.16,chalk);
  const edge=paint('#71433e'),top=paint('#d8d8cf');
  block(b,f,u-1.61,u+1.61,3.17,4.01,-.062,.897,top);
  plaque(c,f,u,3.6,.914,'КРЕПОСТЬ°',3.04,.708,'#dadbd7','#aa271f');
  plaque(c,f,pos(f,.662),3.238,.125,'ВАШ МАГАЗИН',4.62,.5,'#a39783','#367e29');
  for(const sign of [-1,1]){
    const x=u+sign*1.052;
    const at=(i,h)=>door.point(x,base-i*delta+h,landing+i*tread);
    beam(b,door.point(x,base+.93,.043),at(0,.93),.042,.056,edge);
    beam(b,at(0,.93),at(nSteps-1,.93),.044,.056,edge);
    beam(b,door.point(x,base+.38,.043),at(0,.38),.039,.049,edge);
    beam(b,at(0,.38),at(nSteps-1,.38),.039,.046,edge);
    beam(b,p(x,-.31,.56),p(x,3.2,.56),.067,.069,edge);
    c.detail(n=>{
      for(let i=0;i<nSteps;i++)beam(n,at(i,-.036),at(i,.933),.044,.036,edge);
      for(const d of [.284,.573])beam(n,door.point(x,base,d),door.point(x,base+.93,d),.036,.036,edge);
      for(let i=1;i<=4;i++)plane(n,f,u-1.6,u+1.6,3.18+.16*i,3.19+.16*i,.906,paint('#b5bab5'));
    });
  }
  for(const y of [3.83,3.66]){
    beam(b,p(0,y,.192),p(f.length,y,.192),.066,.066,paint('#ce9e35'));
  }
  beam(b,p(f.length*.79,s.top-.52,.023),p(f.length*.79,s.top+.95,.023),.063,.063,iron);
  dish(c,f,f.length*.79,s.top+1.13,.53);
  strip(c,f,u-6.3,u+7.6,.1,2.94,'#89857a');
}

function street(c,j,s,f,v){
  const {axes}=v;
  const baseTrim=v.trim||'#e2dac9';
  if(j===6){
    for(let i=0;i<=10;i++){
      const u=f.length*i/10;
      plane(c.b,f,Math.max(0,u-.068),Math.min(f.length,u+.068),.59,6.72,.016,paint('#c1b39e'));
    }
    for(const y of [3.45,6.43])plane(c.b,f,0,f.length,y,y+.14,.017,paint('#c2b8a9'));
    shop(c,s,f);
  }
  for(const [i,t]of axes.entries()){
    const u=pos(f,t),wide=v.wide?.includes(i),width=v.narrow?.includes(i)?.735:wide?(j===14?2.91:j===34?2.31:2.19):j===15?1.21:1.39;
    const group=v.bal?.find(k=>Array.isArray(k)?k.includes(i):k===i);
    const door=group!==undefined&&(!Array.isArray(group)||group[0]===i);
    for(let floor=0;floor<2;floor++){
      if(j===6&&!floor&&i>=2&&i<=6)continue;
      const y=1.284+3.037*floor,old=(i+floor+j)%3===0;
      const trim=v.trim&&j===34?baseTrim:old?(v.trim||'#725d4e'):baseTrim;
      const w=door&&floor&&!wide?1.16:width;
      if(j===6&&!floor){
        for(let k=0;k<5;k++)plane(c.b,f,u-w*.44+k*w*.215,u-w*.44+k*w*.215+.031,y,y+1.51,.132,iron);
      }
      if((j===15||j===18)&&!floor&&[0,5,8].includes(i)){
        plane(c.b,f,u-w*.5,u+w*.5,y-.04,y+1.62,.071,dark);
        plane(c.b,f,u-w*.5+.06,u+w*.5-.06,y,y+1.44,.087,paint(j===15?'#877360':'#966f50'));
        continue;
      }
      const low=door&&floor?y-.654:y;
      pane(c,f,u,low,w,y+1.54-low,i+j+floor*3,trim,wide?3:2,old||j===34);
      if(door&&floor){
        const x=wide?u+.43:u;
        plane(c.b,f,x-.435,x+.435,low+.06,y+.01,.12,paint(trim));
      }
      if(j===16||j===17||j===15||j===8||j===18||j===9){
        block(c.b,f,u-w*.5-.134,u+w*.5+.134,y+1.626,y+1.767,.011,.114,tone(v.wall,1.29));
      }
    }
  }
  for(const unit of v.bal||[]){
    const i=Array.isArray(unit)?unit[0]:unit;
    const end=Array.isArray(unit)?unit[1]:unit;
    const u=pos(f,(axes[i]+axes[end])/2);
    const width=Math.abs(axes[end]-axes[i])*f.length+(v.wide?.includes(i)?2.78:1.94);
    const glazing=v.glass?.[i],panel=v.panel?.[i];
    rail(c,f,u,width,3.64,glazing?'glass':panel?'panel':'open',glazing||panel||'#63574d');
    if(j===15||j===9||j===8||j===18){
      block(c.b,f,u-width*.51,u+width*.51,6.182,6.36,-.025,.156,tone(v.wall,1.38));
    }
  }
  for(const t of v.hood||[])dormer(c,f,pos(f,t),s.top,'#6e5746',v.roof);
  for(const t of v.gables||[])dormer(c,f,pos(f,t),s.top,v.wall,v.roof,j===34?3.98:2.63);
  for(const t of ({1:[.33],3:[.13,.727,.93],11:[.62,.702,.75],17:[.71,.84]}[j]||[]))dish(c,f,pos(f,t),3.52);
  if(j===17||j===12||j===9)beam(c.b,f.point(0,.93,.143),f.point(f.length,.93,.143),.064,.064,paint('#a78842'));
  if(j===17)beam(c.b,f.point(f.length,.93,.143),f.point(f.length,3.47,.143),.064,.064,paint('#a78842'));
  renderWear(c,f,j,v.wall);
}


function court(c,s,f,j,doors,windowCount){
  const short=doors>0&&f.length<18;
  const count=windowCount|| (short?5:Math.round(f.length/3.32));
  const doorIndex=doors===2?[Math.floor(count*.25),count-1-Math.floor(count*.25)]:doors?[Math.floor(count*.5)]:[];
  const w=Math.min(1.46,f.length/count*.51);
  for(let i=0;i<count;i++){
    const u=f.length*(i+.5)/count;
    if(doorIndex.includes(i)){
      entry(c,f,u,.52,1.16,2.091,j===34?'#785041':j===14?'#547259':'#60564d');
      strip(c,f,u-1.24,u+1.24,1.02,2.58,'#ae9e84',.054);
      pane(c,f,u,3.735,1.29,1.62,j+i,'#cabba7',2,true);
    }else{
      for(const y of [1.274,4.311])pane(c,f,u,y,w,1.525,i+j+(y>2?2:0),j===34?'#884f3d':(i+j)%3?chalk:'#82715d',2,(j+i)%2===0);
    }
  }
  if(doors)strip(c,f,-.69,f.length+.76,1.88,2.94,'#ab9b83',.044);
}

export function flatHouse(c,j,ring){
  const v=flats[j];
  let s;
  if(j===6){
    // The kerb is only 0.87 m from the façade on the street centreline
    // in this map. Keep all five treads off the lane by recessing the landing.
    const g=wallFrame(ring[1],ring[2],0),u=pos(g,store[4]),l=u-1.407,r=u+1.407;
    const opening=[[l,0],[l,-recess],[r,-recess],[r,0]].map(([x,d])=>xz(g.point(x,0,d)));
    const outline=[ring[0],ring[1],...opening,ring[2],ring[3]];
    s=shell(c,outline,6.724,v.wall,'plaster',.72);
    c.collision.insert([outline]);
    s.fs=frames(ring,s.y);
    const f=s.fs[1];
    surface(c.plaster,f,l,r,3.174,s.top,0,v.wall);
    block(c.b,f,l,r,3.152,3.174,-recess,.017,paint('#928471'));
  }else s=shell(c,ring,j===34?6.53:6.724,v.wall,v.brick?'brick':'plaster',.519,v.cap);
  const front=s.fs[v.front];
  const corners=ring.length===4?ring:(j===11?[0,5,6,7]:[0,1,2,3]).map(i=>ring[i]);
  roof(c,s,v.roof,j===6?1.68:j===34?1.93:2.22,j===34?4.3:j===16?4.69:6.33,v.flues,undefined,corners);
  if(ring.length>4)c.polygon(c.b,[corners],s.y+s.top-.02,paint('#756555'));
  for(const [i,f]of s.fs.entries()){
    if(v.lower){
      surface(c.plaster,f,0,f.length,.52,3.536,.008,v.lower);
      block(c.b,f,-.04,f.length+.04,3.5,3.61,.01,.095,tone(v.lower,.76));
    }
    if(v.band)surface(c.plaster,f,0,f.length,3.193,3.876,.009,v.band);
    if(i===v.front){street(c,j,s,f,v);continue;}
    const facing=f.nx*front.nx+f.nz*front.nz;
    if(j===16&&i===1){court(c,s,f,j,2);continue;}
    if(j===16&&i===0){court(c,s,f,j,0,5);continue;}
    if(j===16&&i===3){court(c,s,f,j,0,8);continue;}
    if(facing<-.95){
      if(ring.length>4){
        const recess=j===11?2:5;
        court(c,s,f,j,i===recess?0:1,4);
        if(i!==recess&&j===17)rail(c,f,f.length*.375,2.43,3.64,'glass','#a09275');
      }else{
        court(c,s,f,j,j===34?1:2);
      }
      continue;
    }
    if(f.length<4.4)continue;
    if(j===2&&i===0||j===11||j===17&&i===0||j===5&&i===2)continue;
    const n=v.ends||Math.max(2,Math.round(f.length/4.24));
    court(c,s,f,j,0,n);
    if(j===34||j===15)renderWear(c,f,j,v.wall);
  }
}

// The north roof and floors of the second Musinskaya block are gone on
// both available recent overhead images. Leave the southern end covered.
export function remnant(c,ring){
  const y=Math.max(...ring.map(q=>c.at(...q)))-.17;
  const f=wallFrame(ring[3],ring[0],y),L=f.length,w=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]),p=f.point;
  const ochre=paint('#ae8870'),exposed=paint('#776151');
  const n=7;
  function wall(a,b,h1,h2,fill){
    const [x,d]=a,[u,e]=b;
    c.b.quad(p(x,-.62,d),p(u,-.62,e),p(u,h2,e),p(x,h1,d),fill);
    beam(c.b,p(x,h1,d),p(u,h2,e),.24,.26,tone(fill,.71));
  }
  wall([0,0],[0,-w],6.41,6.41,ochre);
  wall([L,0],[L,-w],5.63,5.36,ochre);
  const heights=[6.41,6.41,6.28,5.16,4.15,3.33,4.24,5.63];
  for(let j=0;j<n;j++){
    const a=L*j/n,b=L*(j+1)/n;
    for(const d of [0,-w]){
      wall([a,d],[b,d],heights[j],heights[j+1],d===0?ochre:exposed);
      for(let k=0;k<(j<3?2:1);k++){
        const u=(a+b)*.5,h=1.21+2.965*k;
        const side=d===0?.021:-.021;
        plane(c.b,f,u-.78,u+.78,h,h+1.5,d+side,dark);
        c.detail(batch=>{
          for(const x of [u-.78,u+.78])beam(batch,p(x,h,d+2*side),p(x,h+1.5,d+2*side),.106,.096,exposed);
          if((j+k)%3===0)beam(batch,p(u-.78,h+.17,d+3*side),p(u+.78,h+1.34,d+3*side),.122,.116,exposed);
        });
      }
    }
  }
  for(const x of [L*.29,L*.71])wall([x,-.07],[x,-w+.07],x<L/2?6.1:2.62,3.61,exposed);
  wall([L*.29,-w*.49],[L,-w*.49],4.31,2.69,exposed);
  const stop=L*.3;
  for(const d of [0,-w]){
    c.b.quad(p(-.23,6.48,d),p(stop,6.48,d),p(stop-.49,8.07,-w/2),p(-.23,8.07,-w/2),paint('#74695f'));
    for(let j=0;j<5;j++){
      const u=stop+1.78*j,k=u*n/L,idx=Math.floor(k);
      const h=heights[idx]+(heights[idx+1]-heights[idx])*(k-idx);
      const ridge=p(u+.53,j<2?5.02-j*1.54:2.67-(j%3)*.39,-w*.49);
      beam(c.b,p(u,h-.114,d),ridge,.136,.145,exposed);
      if(j%2===0){
        c.b.quad(p(u,h-.169,d),p(u+.69,h-.512,d),p(u+1.109,2.88,-w*.4),p(u+.164,2.7,-w*.41),paint('#736658'));
      }
    }
  }
  c.b.face(p(0,6.37,0),p(0,8.12,-w*.5),p(0,6.37,-w),ochre);
  for(let j=0;j<26;j++){
    const x=stop+.9+(j*3.71)%(L-stop-1.84),z=-1.42-(j*1.827)%(w-2.63);
    beam(c.b,p(x-.72,.3,z),p(x+.71,.78+j%3*.52,z-.64),.62,1.13,j%2?exposed:paint('#9b907e'));
  }
}
