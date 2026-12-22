import {T,place,random,pick,generator,shade,canvas,material,noise,steel,concrete,wood,pi,ground} from './kit.js';
import {floor,houseId} from './plot.js';
import {wall,windowOpening} from './walls.js';
import {bay} from './loggias.js';
import {landing,streetFace,pharmacy,backOfShop} from './lower.js';
const ledge='#d0cbbd', tar='#454547', plaster='#a39787', dark='#4a4745';
const storeys=9, step=2.835, top=26.97;
// Юности 14/16 — тот же тип секции, со своей раскладкой окон и собственным потоком вариаций.
export { step, top, windowSkin, glass, roof, aircon };
const plasterMats=new Map(), windows=[];
function windowSkin(i) {
  if (!windows[i]){
    const rnd=generator(i*6066+837);
    const tint=['#96a2a6','#acb5b6','#637783','#51626e','#99a6a7','#81959c','#697e84','#8d999f'][i%8];
    const tex=canvas(96,176,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,2,h);g.addColorStop(0,tint);g.addColorStop(.62,i%4===1?'#76858c':'#545c64');g.addColorStop(1,i%3===0?'#232b34':'#394349');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='rgba(32,39,38,.26)';
      c.beginPath();c.moveTo(0,h);
      for(let j=0;j<=w;j+=3)c.lineTo(j,h*(.69+.04*rnd()+.13*Math.sin(j/41+i)));
      c.lineTo(w,h);c.fill();
      if(i%6!==0){
        const u=i%4===0?w:w*(.09+rnd()*.59),dir=i%2===0;
        for(let x=0;x<u;x++){
          c.fillStyle='rgba('+(i%5?'226,216,195':'183,184,185')+','+(.32+.18*rnd()+.169*Math.sin(x*.43))+')';
          c.fillRect(dir?x:w-x,0,1,h);
        }
      }
      if(i===11||i===14){
        c.fillStyle='#cdc1ab99';c.fillRect(0,0,w,h*.55);
        c.fillStyle='#554c4566';for(let j=0;j<h*.55;j+=5)c.fillRect(0,j,w,1);
      }
      c.fillStyle='#eee6d012';c.fillRect(8,9,71,h*.36);c.fillRect(10,0,4,h);
      const rim=c.createLinearGradient(0,0,0,23);rim.addColorStop(0,'#16191ac7');rim.addColorStop(1,'#28222100');
      c.fillStyle=rim;c.fillRect(0,0,w,23);noise(c,w,h,7);
    });
    const m=material(tex,{roughness:.47,metalness:.065});
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
        'vec3 lookRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
        'float fres=1.-abs(dot(normal,normalize(vViewPosition)));',
        'float pSky=smoothstep(-.1,.22,lookRay.y);',
        'vec3 imageSky=mix(vec3(.075,.079,.06),mix(vec3(.63,.72,.75),vec3(.1,.26,.48),smoothstep(.0,.71,lookRay.y)),pSky);',
        'outgoingLight=mix(outgoingLight,imageSky,.076+.145*pSky+.35*fres*fres);',
        '#include <opaque_fragment>'].join('\n'));
    };windows[i]=m;
  }
  return windows[i];
}
function blocks(w,type,variant) {
  const key=type+'-'+variant;
  if(!plasterMats.has(key)){
    const r=generator(7003+variant*42+type);
    const map=canvas(Math.round(w*62),1664,(c,W,H)=>{
      c.fillStyle=variant===0?'#a69a89':'#a49987';c.fillRect(0,0,W,H);
      const m=H/top;
      function rect(x,y,dx,dy,col){c.fillStyle=col;c.fillRect(x*W/w,H-(y+dy)*m,dx*W/w,dy*m)}
      const stripe=(y,k,size=.044)=>rect(0,y,w,size+r()*.035,k);
      for(let f=0;f<10;f++){
        const y=.58+step*f;
        const fixed=type%2?f===3||f===4||f===6||f===7:f===1||f===2||f===3||variant&&f===6;
        const cuts=type%2?[0,.86,2.24,3.47,6,8.7,11.2,13.96,15.18,16.48,w]:[0,1.04,2.57,4.18,5.7,7.14,8.76,10.23,11.91,13.31,14.85,w];
        for(let i=1;i<cuts.length;i++){
          const x=cuts[i-1],dx=cuts[i]-x;
          rect(x,y,dx,step,r()>.42?'rgba(61,53,47,'+(r()*.10)+')':'rgba(245,239,228,'+r()*.1+')');
          const edge=variant&&type===1&&(f===1||f===5)?'#594f40c1':fixed?(r()>.64?'#ded8ccc9':'#dbd1c2b2'):(r()>.76?'#d1c6b59a':'#cec5b980');
          rect(x,y,(fixed?.056:.032)+r()*.046,2.11,edge);
          if(i%2===0)rect(x-.2,y+2.10,fixed?.075:.045,.73,edge);
          for(let j=0;j<5;j++)rect(x+r()*dx,y+.3+r()*1.86,.03+r()*.04,.1+r()*.51,'#9a89751c');
        }
        stripe(y,variant&&type===1&&(f===1||f===2||f===5||f===6)?'#56493fc1':fixed?'#dfdbd2da':'#d9d4c8a9',fixed?.082:.043);stripe(y-.039,'#7668527a',.018);stripe(y+2.10,variant&&type===1&&(f===1||f===5)?'#63594dd5':fixed?'#dedbd4cc':'#d8d2c684',fixed?.065:.039);
        if(type%2===0 && f>0&&f<9)for(let i=0;i<5;i++){
          const x=w*[.11,.303,.5,.697,.89][i];
          for(let n=0;n<7;n++)rect(x+(r()-.5)*1.57,y+r()*.53,.02+r()*.054,.38,'#46372618');
          rect(x-.81,y+.49,1.6,.10,'#332e2329');
        }
      }
      for(let i=0;i<960;i++)rect(r()*w,top-r()*.9,.009+r()*.047,r()*2.2,'#503b2721');
      for (let k=0;k<2;k++){
        const grad=c.createLinearGradient(0,k*H,0,k===0?48:H-90);
        grad.addColorStop(0,'#26170660');grad.addColorStop(1,'#362b2100');c.fillStyle=grad;c.fillRect(0,k===0?0:H-90,W,k===0?48:90);
      }
      const dots=generator(473+variant+type*123);
      for(let i=0;i<138000;i++){
        const x=dots()*W,y=dots()*H;
        c.fillStyle=['#faf5e550','#34232266','#faf3e446','#90806d47','#eed9b986'][i%5];
        c.fillRect(x,y,.68+dots()*1.77,.57+dots()*1.8);
      }
      noise(c,W,H,32,383+type);
    });
    plasterMats.set(key,material(map,{bumpMap:map,bumpScale:.015}));
  }
  return plasterMats.get(key);
}

function glass(p,x,y,z,w,h,n=2,finish='#ece9df',style='window',detail=true,rng=random) {
  const {box,panel}=p;
  const cut=!!p.holes&&y-h/2>3.465&&z<.05&&style!=='screen';
  if(cut){windowOpening(p,x,y,w,h);z=-.242}
  const stair=style==='stair', light=style==='screen';
  const low=detail&&!cut&&!light&&z<.2;if(low)z=.055;
  const c=shade(finish,.984+rng()*.175),win=Math.floor(rng()*16);
  box(x,y,z,w+.067,h+.064,.083,'#4e4841');
  box(x,y,z+.05,w,h,.034,c);
  panel(x,y,z+.076,w-.102,h-.097,windowSkin(win),shade('#ffffff',.85+rng()*.28));
  if(stair)for(let i=1;i<3;i++)box(x,y-h/2+h*i/3,z+.095,w,.072,.065,c);
  if (!stair) for(let i=1;i<n;i++)box(x-w/2+w*i/n,y,z+.094,light?.046:.073,h,.052,c);
  if(!light){
    if(cut||low){
      for(const s of [-1,1]){
        box(x+s*(w*.5-.054),y,z+.103,.045,h-.029,.054,c);
        box(x,y+s*(h*.5-.054),z+.104,w-.032,.042,.052,c);
      }
      if(!stair&&win%5!==1)box(x+.053,y-.104,z+.14,.025,.128,.065,'#bcb7ab',steel);
      if(!stair&&win%5===4)box(x-w*.21,y+.288,z+.106,w*.387,.044,.047,c);
    }else if(detail){
      // Четверть проёма, капельник и узкая тень под верхним откосом.
      for(const s of [-1,1]){
        box(x+s*(w*.5+.081),y,z+.108,.095,h+.255,.196,'#a39786',concrete);
        box(x+s*(w*.5+.026),y,z+.081,.026,h+.028,.135,'#8d8376');
        box(x+s*(w*.5-.044),y,z+.103,.047,h-.029,.06,c);
        box(x,y+s*(h*.5-.051),z+.104,w-.032,.049,.056,c);
      }
      box(x,y+h*.5+.076,z+.09,w+.251,.098,.18,'#a69782',concrete);
      box(x,y+h*.5+.012,z+.097,w+.046,.034,.12,'#82786c');
      box(x,y-h*.5-.044,z+.216,w+.189,.052,.131,'#dbd9d1',steel,0,.12);
      if(!stair&&win%5!==1)box(x+.053,y-.104,z+.14,.025,.128,.065,'#bcb7ab',steel);
      if(!stair&&win%5===4)box(x-w*.21,y+.288,z+.106,w*.387,.044,.047,c);
    }
    if(!cut)box(x,y-h/2-.028,z+.113,w+.133,.055,.194,ledge,steel);
    if(detail) {
      if(!cut&&!low)box(x-w/2-.054,y,z+.025,.074,h+.16,.083,plaster,concrete);
      if(!cut&&!low)box(x+w/2+.054,y,z+.025,.074,h+.16,.083,plaster,concrete);
      if(!stair && !low && win===6){
        const u=p.child(x-w/2+.05,y,z+.105,-.38);
        u.box(w*.22,0,0,w*.44,h-.11,.04,'#d4ccba');
        u.panel(w*.22,0,.027,w*.44-.087,h-.2,windowSkin(3));
      }
      if(!stair&&win===9){
        box(x+.22,y-h/2+.087,z+.165,.18,.17,.14,'#a96141');
        for(let j=0;j<4;j++)p.solid('ball',x+.22+(rng()-.5)*.28,y-h/2+.20+rng()*.16,z+.158,.052,.11,.05,'#587245');
      }
    }
  }
}
function aircon(p,x,y,z=.2) {
  p.box(x,y,z,.84,.53,.4,'#c4c2b5',steel);
  p.solid('round',x-.097,y,z+.212,.196,.023,.196,'#6d7270',steel,0,pi/2);
  for(let i=-3;i<=3;i++)p.box(x-.097,y+.044*i,z+.232,.35,.014,.019,'#a2a5a0');
  p.box(x+.25,y+.08,z+.21,.12,.067,.024,'#55778f');
  for(const d of [-.29,.29])p.box(x+d,y-.3,z,.054,.064,.48,tar);
  p.wire([x+.38,y-.07,z],[x+.7,y-.36,.06],.13,.021,'#d3cfc5',6);
}
function dish(p,x,y){
  p.bar([x,y,0],[x,y,.56],.033,tar);
  p.solid('ball',x,y+.1,.58,.32,.39,.085,'#d8d5cb',steel,.32,-.3);
  p.bar([x,y-.14,.63],[x+.12,y-.2,.97],.017,ledge);
  p.solid('ball',x+.12,y-.2,.97,.045,.055,.053,tar);
}
function steps(p,x,z,w,n,h,rails=true) {
  for(let i=0;i<n;i++){
    const H=h*(n-i)/n;
    p.box(x,H/2-.29,z+i*.32+.15,w,H+.58,.34,'#8e877e',concrete);
    p.box(x,H+.005,z+i*.32+.32,w+.01,.027,.043,'#bfb4a4');
  }
  if(!rails)return;
  for(const d of [-1,1]){
    const X=x+d*(w/2-.08);
    for(const y of [.5,.96])p.bar([X,h+y,z],[X,h/n+y,z+.32*(n-1)],.032,dark);
    for(let i=0;i<n;i++)p.bar([X,h*(n-i)/n,z+.32*i],[X,h*(n-i)/n+.97,z+.32*i],.019,dark);
  }
}
function door(p,x,h,w,c,detail) {
  const {box}=p;
  box(x,h+1.06,.109,w+.19,2.23,.15,'#403e38');
  box(x,h+1.056,.193,w,2.09,.074,c,steel);
  if(!detail)return;
  for(const i of [-1,1])box(x+i*w*.42,h+1.035,.238,.036,1.94,.02,shade(c,.76));
  box(x-.32,h+1,.28,.045,.29,.108,'#a9a499',steel);
  box(x-.38,h+1.22,.25,.098,.095,.025,'#aba99d',steel);
  box(x+.13,h+1.58,.24,.26,.083,.016,'#b6aba0');
}
function entrance(p,b,detail){
  if(detail)return landing(p,b,glass,aircon);
  for(let x of [-6.01,-3.05,3.05,6.01])glass(p,x,1.97,.105,1.43,1.43,2,ledge,'window',false);
  door(p,.18,.22,1.14,'#574332',false);
  p.box(.18,.025,1.21,3.33,.31,2.45,'#85837b',concrete);
  p.box(.18,2.72,1.22,3.31,.238,2.54,'#9c8f7b',concrete);
}

// Снизу вверх, слева направо при взгляде на фасад. Каждая пара — две лоджии.
// W белая, H деревянная, G старая серая, D тёмная, B синяя, O открытая.
const schedule=[
 {west:['--','GW','GG','OO','WO','WO','WW','WW','DB'],east:['--','WO','GW','OW','DW','GG','GW','OO','WW']},
 {west:['W-','HW','WG','OO','WW','OO','DW','OO','OW'],east:['-W','WO','OW','GG','OW','HD','GO','WW','WW']},
 {west:['--','GO','OG','GO','WH','OW','OH','WW','GO'],east:['--','OW','GG','OO','OG','GW','WO','OG','GW']},
 {west:['GG','GH','WH','OO','OO','GH','WW','WH','OW'],east:['--','HW','OW','WG','GO','WG','OO','OO','DO']}
];
const coats={G:'#aba9a1',W:'#e1e2de',H:'#998a77',D:'#747a7c',B:'#304f88',O:'#a69786'};
const trims={G:'#b7b3a8',W:'#ecebe4',H:'#745238',D:'#4f4842',B:'#d6d9d4',O:'#514842'};

function loggia(p,f,d,code,detail,other,accent) {
  const y=.61+step*f,x=d*2.62,a=p.child(x,y,0);
  const {box,bar,solid,panel}=a;
  const open=code==='O', w=5.24;
  const border=trims[code],color=code==='O'&&other?'#a76750':coats[code];
  box(0,.02,.68,w,.148,1.41,'#68615b',concrete);
  box(0,step-.036,.71,w,.103,1.47,'#807970',concrete);
  box(0,.6,1.337,w-.026,1.127,.101,shade(color,.931+random()*.105),code==='O'?concrete:steel);
  box(0,.104,1.376,w,.064,.067,open?'#594b3b':border);
  box(0,1.172,1.36,w,.064,.126,open?'#50483f':border);
  box(d*2.56,.637,.7,.105,1.08,1.36,color);
  if(d===1)box(-2.62,1.37,.65,.086,2.68,1.25,plaster);
  if(open){
    box(0,1.4,.023,w,2.73,.09,shade('#948573',.55),concrete);
    glass(a,-d*1.27,1.5,.09,1.61,1.49,2,ledge,'window',false);
    glass(a,d*1.23,1.258,.093,1.17,2.13,2,ledge,'window',false);
    bar([-2.58,1.31,1.34],[2.58,1.31,1.34],.032,dark);
    for(let k=0;k<=6;k++)bar([k*.852-2.55,1.086,1.34],[k*.852-2.55,1.31,1.34],.022,dark);
    if(detail){
      for(const s of [-1,1])bar([2.56*s,1.16,1.34],[2.56*s,2.73,1.34],.019,dark);
      if(accent){
        a.wire([-2.41,2.21,.99],[2.41,2.24,.99],.148,.012,'#aca899',9);
        for(let k=0;k<4;k++)box(k*.548-1.64,1.82,.99,.412,.655,.027,['#844740','#d5cec3','#374b60','#777a7a'][k],null,0,.13,(random()-.5)*.16);
      }
      if(random()>.6){
        box(1.88,.84,.87,.89,1.47,.61,'#77634d',wood);
        for(let i=0;i<=3;i++)box(i*.172+1.61,1.62,.92,.11,.18,.14,'#394e43');
      }
      for (let i=-1;i<=1;i++)box(i*1.5,.64,1.403,.031,1.026,.029,'#766858');
    }
  } else {
    const count=code==='W'?6:7;
    for(let k=0;k<count;k++){
      const cx=(k+.5)*w/count-w/2;
      panel(cx,1.96,1.311,w/count+.004,1.59,windowSkin((Math.floor(random()*7)+f+2)%16),shade('#ffffff',.8+random()*.26));
      box(cx-w/count/2,1.957,1.338,.051,1.6,.072,border);
    }
    box(w/2-.023,1.957,1.338,.051,1.6,.072,border);
    box(0,2.724,1.333,w,.088,.09,border);
    box(d*2.574,1.956,.687,.08,1.57,1.31,'#697377');
    for(let k=0;k<3;k++)box(d*2.574,1.952,.084+k*.602,.115,1.58,.062,border);
    if(code==='G'||code==='H'||(code==='W'&&f===8&&d<0))box(0,2.38,1.362,w,.059,.044,border);
    if(detail){
      const dz=code==='W'?.20:.38;
      for(let u=-2.54;u<2.6;u+=dz)box(u,.634,1.392,.019,1.02,.022,shade(color,.83));
      if(code==='H'||code==='G')for(let j=0;j<4;j++)box(random()*4-2,.775,1.402,.026,.24+random()*.54,.013,'#927d65');
      if(f===8){
        box(0,2.826,.78,w+.04,.071,1.58,tar,steel,0,.025);
        box(0,2.788,1.55,w+.045,.087,.043,dark);
      }
    }
  }
  if (detail&&f===8&&code==='O')box(0,2.791,.73,w,.083,1.471,'#675f53',steel);
}

function streetShop(p) {
  const {box}=p;
  box(0,1.085,.035,17.37,4.7,.072,'#cecec5',concrete);
  box(0,.88,.713,10.41,4.88,1.47,'#c5c1b4');
  for(const x of [-3.44,-1.27,1.7,3.788])glass(p,x,1.98,1.47,1.5,1.44,2,ledge,'window',false);
  const a=p.child(.04,0,1.48);door(a,0,.54,1.2,'#e4e2df',true);
  a.panel(0,1.916,.243,1.06,1.24,windowSkin(1));
  steps(a,0,.56,2.79,5,.55);
  a.box(0,.24,.25,2.74,.56,.51,'#858174');
  a.box(0,2.815,.436,2.21,.129,1.153,'#576969',steel);
  a.bar([-5.15,2.98,.04],[5.15,2.98,.04],.046,'#b4a061');
}
function groundEnd(p,b,detail){
  if(b&&detail)return pharmacy(p,aircon,glass,windowSkin);
  if(!b&&detail)return streetShop(p);
  p.box(0,1.64,.099,17.34,3.48,.161,'#b5afa6',concrete);
  for(let i=-2;i<=2;i++)glass(p,i*2.17,1.95,.23,1.41,1.41,2,ledge,'window',false);
}
function flank(p,w,index,face) {
  const b=index%2===1,detail=index<2,front=face===2;
  const {box,panel}=p;
  if(detail&&(front||face===0))p.holes=[];
  box(0,-.36,-.021,w+.012,1.94,.108,'#99948e',concrete);
  box(0,top-.02,0,w+.134,.147,.247,tar,steel);
  for(let k=0;k<10;k++){
    const u=(k-4.5)*(w-1.6)/10;
    box(u,26.414,.054,.16,.227,.047,'#4a453e');
  }
  if(face===0||front) {
    if(front)entrance(p,b,detail);
    if(!front&&!b&&detail)streetFace(p,windowSkin,aircon,door,steps);
    if(!front&&b&&detail){
      p.box(0,.318,.034,w,1.485,.07,'#b1b1a9',concrete);
      p.box(0,1.939,.044,w,2.987,.061,'#9d9a94',concrete);
    }
    for(let f=0;f<storeys;f++){
      if(f===0 && (front || (!b&&detail)))continue;
      const y=.61+step*f+1.537;
      if(front){
        glass(p,.087,y-.387,.013,1.27,2.11,1,'#c9c9c2','stair',detail);
      }
      for(const u of front?[-.374,-.187,.186,.375]:[-.39,-.195,0,.195,.39]){
        const size=1.379+(Math.abs(u)<.2?.055:0);
        glass(p,u*w,y,(!f&&detail)?.094:.016,size,1.436,2,random()>.13?'#e1e1d9':'#b8ad9f','window',detail);
      }
    }
    if(detail&&front) {
      for(const [u,f] of b?[[-5.37,4],[4.83,7]]:[[4.83,3],[4.96,5],[-2.14,4]]) dish(p,u,.94+step*f);
      if(!b)aircon(p,4.47,18.13);else aircon(p,-4.25,15.932);
    }
    return;
  }
  const west=face===3, seq=schedule[index][west?'west':'east'];
  if(!west)groundEnd(p,b,detail);
  else {
    p.box(0,1.27,.067,w-.05,4.2,.133,b?'#aea191':'#d6d6cb',concrete);
    if(!b&&detail)backOfShop(p);
    else if(!b) {
      for(const x of [-2.4,.13,2.67])glass(p,x,1.996,.153,1.52,1.27,2,ledge,'window',detail);
      door(p,4.169,.16,.97,'#684332',false);
    } else {
      for(const x of [1.06,3.91]){
        glass(p,x,2.02,.143,1.67,1.36,2,ledge,'window',detail);
        if(detail)for(let a=-4;a<=4;a++)p.bar([x+a*.19,1.323,.335],[x+a*.19,2.7,.335],.014,tar);
      }
    }
  }
  for(let f=0;f<storeys;f++)for(const d of [-1,1]){
    if(detail){bay(p,index,west,f,d,windowSkin);continue}
    const code=seq[f][d===-1?0:1];
    if(code!=='-') loggia(p,f,d,code,detail,index>=2,(index===1&&west&&d<0&&(f===5||f===8)) || (f===3&&index===0&&d>0));
  }
  if(detail&&b){
    // Под нижней лоджией — продолжение цоколя. Со двора на правых окнах решётка.
    box(west?-2.62:2.62,-.075,.739,5.225,1.316,1.25,west?'#a79e8b':'#c1c4c1',concrete);
    if(west){
      for(const x of [1.06,3.91]){
        for(const d of [-1,1]){
          box(x,2.019+d*.694,.335,1.782,.044,.032,'#544e49');
          box(x+d*.855,2.018,.335,.035,1.43,.034,'#4b4b46');
          for(let j=0;j<4;j++)p.bar([x+d*(j*.19+.043),1.34,.342],[x+d*(j*.19+.24),2.68,.342],.011,'#44443f');
        }
      }
    }
  }
  if(detail && west){
    if(!b) {dish(p,4.78,8.33);dish(p,5.27,13.17);aircon(p,5.78,10.36);}
    else {dish(p,5.51,18.8);aircon(p,-5.62,5.61);}
  }
}

function roof(p,w,l,id,rng=random){
  const {box,bar,solid}=p;
  box(0,26.601,0,w,.247,l,'#6c6965',concrete);
  for(let i=0;i<18;i++)box(0,26.73,-l/2+(i+.5)*l/18,w-.21,.025,l/18-.018,shade('#777471',.88+.148*rng()),concrete);
  for(const d of [-1,1]){
    box(0,26.832,d*(l/2-.097),w,.266,.18,'#77726a');
    box(d*(w/2-.096),26.832,0,.182,.266,l,'#716f68');
  }
  // Шахты у лестницы и парные вытяжки по обе стороны машинного помещения.
  box(0,27.47,.23,3.72,1.59,4.82,'#a59d90',concrete);
  box(0,28.291,.22,3.936,.139,5.02,'#575958',steel);
  box(0,28.372,.22,3.782,.035,4.86,'#777777',concrete);
  for(const x of [-1.338,1.348])box(x,28.422,.22,.036,.045,4.96,'#979895');
  for(const [x,z,len,turn] of [[-4.84,-.64,3.61,0],[4.859,-.64,3.6,0],[0,-5.079,2.69,0],[0,6.03,3.86,0]]){
    const a=p.child(x,26.72,z,turn);
    a.box(0,.453,0,len,.906,.757,'#aca697',concrete);
    for(let i=-1;i<=1;i++)a.box(len*.303*i,.67,.393,len*.222,.287,.046,tar);
    a.box(0,.961,0,len+.29,.118,1.051,'#585957',steel);
    if(id<2){
      for(let j=0;j<5;j++)a.box(0,.549+j*.056,.418,len-.095,.015,.062,'#837d70',steel);
      a.box(0,.043,0,len+.349,.166,1.107,'#494846',concrete);
      for(const d of [-1,1]){
        a.box(d*(len/2+.084),.982,0,.068,.12,1.154,'#535354');
        a.box(d*len*.328,1.029,0,.045,.026,.998,'#949087');
      }
    }
  }
  for(const x of [-4.041,4.08]){
    solid('round',x,27.06,4.82,.157,.687,.157,'#85847e',steel);
    solid('cone',x,27.472,4.82,.226,.182,.226,'#484b49',steel);
  }
  if(id>=2)return;
  // Проходы между вентиляционными шахтами, швы рулонов и фартуки парапета.
  const rnd=generator(2555+id*973);
  for(let i=0;i<18;i++){
    const z=-l*.5+(i+.5)*l/18,x=(rnd()-.5)*10.87;
    box(x,26.751,z,.057,.013,l/18-.064,'#595956');
    if(i%4===2)box(x+.392,26.751,z,.437,.014,.481,'#625d5a',concrete);
  }
  for(let d of [-1,1]){
    box(0,26.795,d*(l/2-.236),w-.41,.171,.149,'#56534e',null,0,.531*d);
    box(d*(w/2-.24),26.795,0,.153,.171,l-.366,'#56534e',null,0,0,-d*.53);
    for(let i=-4;i<=4;i++){
      box(i*1.751,27.057,d*(l/2-.032),.042,.024,.264,'#82796e',steel);
      box(d*(w/2-.036),27.057,i*1.911,.266,.024,.042,'#82796e',steel);
    }
  }
  box(.438,27.496,2.667,1.081,1.423,.079,'#494540',steel);
  box(.438,27.482,2.72,.943,1.364,.065,'#6e736f',steel);
  box(.106,27.444,2.79,.058,.195,.066,'#b9bbaf');
  box(.438,28.191,2.861,1.279,.073,.657,'#514d48',steel,0,.072);
  box(.438,26.831,2.932,1.26,.176,.671,'#7d7568',concrete);
  for(const d of [-1,1]){
    box(d*1.875,27.643,-.32,.092,.592,1.471,'#494640');
    for(let k=0;k<8;k++) box(d*1.912,27.392+.073*k,-.32,.113,.033,1.454,'#8b857c',steel);
  }
  for(const x of [-1.486,-.898])bar([x,26.81,2.876],[x,28.571,2.876],.028,tar);
  for(let j=0;j<6;j++)bar([-1.486,26.97+j*.286,2.876],[-.898,26.97+j*.286,2.876],.016,tar);
  for(let i=-3;i<=3;i++)box(i*.423,28.456,-2.201,.079,.113,.187,'#8f8b83',steel);
  const s=id===0?1:-1;
  bar([s*1.482,27.36,-1.1],[s*1.482,30.58,-1.1],.038,tar);
  for(let i=0;i<4;i++)bar([s*1.482-.46,29.426+.24*i,-1.1],[s*1.482+.46,29.426+.24*i,-1.1],.016,'#9a9990');
  for(let i=-1;i<=1;i++)bar([s*1.482,29.716,-1.1],[3.84*i,26.9,3.54*Math.cos(i*2.6)],.01,tar);
  for(let i=-5;i<=5;i++)box(i*1.126,26.792,-6.587,.115,.119,.46,plaster);
  bar([-6.52,26.875,-6.587],[6.51,26.875,-6.587],.018,tar);
}
export function towers(model,onlyTen=false){
  const ids=[houseId,'224479954'];
  if(!onlyTen)ids.push('224479948','224479938');
  const outlines=ids.map(id=>place.blocks[id]);
  const anchors=[];
  for(const [i,r] of outlines.entries()){
    const [x,z]=r[0],u=r[1][0]-x,v=r[1][1]-z;
    const w=Math.hypot(u,v),l=Math.hypot(r[3][0]-x,r[3][1]-z),yaw=Math.atan2(-v,u);
    const [X,Z]=[(x+r[2][0])/2,(z+r[2][1])/2];
    const base=i<2?floor:ground(X,Z)+.052;
    const p=model.world.child(X,base,Z,yaw);
    model.tag(i<2?'Космонавтов, 10':'Космонавтов, 8');
    p.box(0,12.61,0,w-(i<2?.712:.009),27.84,l-(i<2?.712:.009),'#998e7d',concrete);
    const fs=[p.child(0,0,-l/2,pi),p.child(w/2,0,0,pi/2),p.child(0,0,l/2),p.child(-w/2,0,0,-pi/2)];
    for(let k=0;k<4;k++){
      const length=k%2?l:w;
      flank(fs[k],length,i,k);
      wall(model,fs[k],length,top,blocks(length,k,i%2),i<2?'Космонавтов, 10':'Космонавтов, 8');
    }
    roof(p,w,l,i);
    anchors.push(fs);
  }
  model.tag('Связи');
  for(let i=0;i<anchors.length;i+=2){
    const a=anchors[i][1].at(-7.13,26.95,0),b=anchors[i+1][3].at(-7.3,26.95,0);
    model.world.wire(a.toArray(),b.toArray(),.3);
  }
  return anchors;
}