import {glaze} from './glazing.js';
import {T,pi,canvas,noise,steel,wood,concrete,material,generator,shade} from './kit.js';

// Слева направо с улицы или со двора, порядок рядов снизу вверх.
// Свои коды у глухих вставок, сварной решётки, старых рам и нового профиля.
const rows=[
  {west:['--','GW','GG','OO','WO','WO','WW','WW','DB'],east:['--','WO','gS','OW','HW','GG','SW','OO','WW']},
  {west:['W-','gW','WG','HO','WW','OO','DW','OO','OW'],east:['-W','WC','OW','Gg','OW','HR','GO','WW','TW']}
];
const palette={W:'#e4e5df',T:'#d7d7d4',G:'#a3a19b',g:'#c0bbae',D:'#6c6e6e',R:'#828789',B:'#334977',H:'#877c74',O:'#979188',S:'#aaacab',C:'#918e89'};
const iron='#4e4640',salt='#dddfdb',tins=new Map();
function sheet(c,seed){
  const k=(seed>=72?'yun-':'')+c+seed%3;if(tins.has(k))return tins.get(k);
  const rand=generator(51+seed);
  const newer='WTSB'.includes(c);
  const tex=canvas(640,144,(ctx,w,h)=>{
    ctx.fillStyle=palette[c];ctx.fillRect(0,0,w,h);
    if(newer){
      const hor=c==='S';
      for(let i=0;i<(hor?h:w);i+=hor?9:12){
        ctx.fillStyle='#231f1c20';ctx.fillRect(hor?0:i,hor?i:0,hor?w:1.7,hor?2:h);
        ctx.fillStyle='#fffde934';ctx.fillRect(hor?0:i+2,hor?i+2:0,hor?w:1.48,hor?1:h);
      }
    }else{
      for(let i=0;i<5;i++){
        ctx.fillStyle='rgba(58,46,39,'+(rand()*.14)+')';ctx.fillRect(i*128,0,128,h);
        ctx.fillStyle='#49372881';ctx.fillRect(i*128,0,1.95,h);
      }
      for(let i=0;i<181;i++){
        const x=rand()*w;
        ctx.fillStyle=rand()>.5?'#57483919':'#d3cab713';
        ctx.fillRect(x,0,rand()**3*12+1,rand()**2*h);
      }
      for(let i=0;i<13;i++){
        const x=rand()*w,y=i%4===0?0:h;
        for(let n=0;n<64;n++){
          ctx.fillStyle=n%2?'#67381876':'#ab653b55';
          ctx.fillRect(x+(rand()-.5)*47,y+(y?-1:1)*rand()**3*25,rand()*4.2+1,rand()*5.4);
        }
      }
      if(c==='R'){
        ctx.fillStyle='#565f64';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,57);
        for(let i=0;i<=64;i++)ctx.lineTo(i*10,56+rand()*9+19*Math.sin(i*.179));ctx.lineTo(w,0);ctx.fill();
      }
    }
    const grad=ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#1a181750');grad.addColorStop(.12,'#1a181705');grad.addColorStop(.93,'#46382910');grad.addColorStop(1,'#201d1935');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);noise(ctx,w,h,newer?7:23,seed);
  });
  const m=material(tex,{bumpMap:tex,bumpScale:.013,roughness:.78});
  tins.set(k,m);return m;
}
function tube(a,x,y,z,w,h,d,c){a.box(x,y,z,w,h,d,c,steel)}
function rear(a,d,seed,c,win){
  const light='WT'.includes(c),r=generator(156*seed+17);
  a.box(0,1.41,.018,5.206,2.74,.06,light?'#ada69a':'#786f61',concrete);
  const door=d*1.039,other=-d*1.339;
  function pane(x,y,w,h){
    a.box(x,y,.066,w+.135,h+.143,.076,'#48433d');
    a.box(x,y,.106,w+.082,h+.096,.047,light?salt:'#c3bcb2');
    a.panel(x,y,.141,w,h,win((seed+5)%16),shade('#eef3fd',.65+r()*.62));
    a.box(x,y,.151,.057,h,.061,salt);
    a.box(x,y-h*.5-.039,.165,w+.16,.057,.168,'#bcb7ab');
  }
  pane(other,1.602,1.44,1.378);
  pane(door+d*.582,1.591,1.012,1.377);
  const pivot=a.child(door-d*.362,.151,.12,seed%5===3?-.88*d:.0);
  if(seed%5===3)a.box(door,1.197,.078,.857,2.096,.036,'#282a29');
  pivot.box(d*.42,1.046,.027,.827,2.096,.047,light?salt:seed%2?'#a78c76':'#d0c5b6');
  pivot.panel(d*.42,1.39,.059,.722,1.258,win((seed+3)%16));
  pivot.box(d*.42,.389,.061,.684,.589,.027,'#b8b2a7');
  pivot.box(d*.738,.991,.082,.03,.139,.113,'#747062');
  if(seed%3!==1){
    const x=d*2.288;
    const b=a.child(x,.102,.488);
    b.box(0,.849,0,.615,1.69,.67,seed%2?'#947759':'#655044',wood);
    b.box(0,.85,.353,.057,1.69,.025,'#453e36');
    for(let j=0;j<4;j++)b.solid('round',.13*j-.231,1.776,.186,.056,.168,.056,j%2?'#466052':'#7a8472');
  }
  if(c==='O'||seed%4===2) {
    const x=d*1.68;
    a.box(x,1.167,1.262,1.035,.199,.275,seed%4===1?'#9b573b':'#676457');
    a.box(x,1.278,1.262,.968,.013,.229,'#47322b');
    for(let j=0;j<11;j++){
      const u=x+(r()-.5)*.906;
      const h=1.279+r()*.233;
      a.bar([u,1.232,1.23],[u+.036,h,1.28],.011,'#546045');
      a.solid('stone',u,h,1.267,.074,.086,.072,j%4?'#5f7139':seed%3?'#b54740':'#dba298');
    }
  }
  if((seed%4===1||c==='O')&&seed%7!==1) {
    for(let i=0;i<2;i++)a.wire([-2.545,2.382,.632+i*.226],[2.55,2.353,.632+i*.226],.102,.008,'#b8b1a1');
    if((seed%3===2&&c==='O')||[53,59,36].includes(seed)){
      for(let i=0;i<4;i++){
        const x=-1.375+i*.628+r()*.14,h=.411+r()*.58,y=2.261+(x*x)*.017;
        a.box(x,y-h/2,.896,.53,h,.018,['#879194','#ad6450','#d9d7ce','#4b5260'][(i+seed)%4],null,0,.117,(r()-.51)*.094);
        for(const d of [-1,1])a.box(x+d*.212,y,.86,.025,.063,.039,'#d1c271');
      }
    }
  }
}
export function bay(p,index,west,f,d,win,schedule=rows[index]){
  const c=schedule[west?'west':'east'][f][d<0?0:1];
  if(c==='-')return;
  const seed=index*36+(west?18:0)+f*2+(d<0?0:1),r=generator(752+243*seed);
  const a=p.child(d*2.62,.61+2.835*f,0);
  const newer='WTSB'.includes(c),old='gGH'.includes(c),open=c==='O'||c==='C';
  const trim=newer?'#e5e6e1':c==='H'?'#623e2e':c==='g'?'#a3977e':c==='D'?'#524944':'#aaa69c';
  const color=palette[c],w=5.234;
  const reach=1.326+(newer?.048:r()*.034);
  const upper=f===8;
  const low=1.022+(newer?.04:0);
  a.box(0,.036,.654,w,.132,1.377,'#776e63',concrete);
  if(upper){
    a.box(0,2.781,.736,w,.133,1.523,'#605b56',concrete);
    a.box(0,2.866,.767,w+.008,.068,1.609,'#454242',steel,0,.033);
    a.box(0,2.794,1.561,w+.01,.118,.045,'#493e37',steel);
    for(let k=0;k<3;k++)a.bar([k*2.438-2.46,2.303,1.309],[k*2.438-2.46,2.743,1.492],.019,'#4c4842');
  }
  rear(a,d,seed,c,win);
  if(d===1)a.box(-2.62,1.39,.652,.054,2.723,1.251,'#928775',concrete);
  a.box(0,.56,reach-.062,w-.018,low-.075,.083,color);
  a.panel(0,.558,reach-.013,w-.023,low-.065,sheet(c,seed));
  a.box(d*2.568,.555,reach/2,.092,low-.063,reach,color);
  a.box(0,.078,reach-.011,w,.071,.091,newer?shade(color,.86):'#514942',steel);
  a.box(0,low+.007,reach-.011,w,.047,.115,newer?trim:iron,steel);
  a.box(0,low+.047,reach-.057,w,.071,.038,newer?'#b4b1a8':'#403e3b');
  if(open){
    const h=1.197;
    for(let j=0;j<=9;j++)a.box(-2.591+j*.576,1.121,reach-.017,.018,.213,.029,iron);
    for(const k of [-1,1]) {
      a.bar([2.57*k,.145,reach-.077],[2.57*k,2.741,reach-.077],.017,iron);
      a.bar([2.57*k,h,.097],[2.57*k,h,reach],.021,iron);
    }
    a.bar([-2.608,h,reach],[2.608,h,reach],.022,iron);
    for(let j=0;j<=4;j++)a.box(-2.594+j*1.296,.555,reach,.018,.94,.029,'#675f55');
    if(c==='C'){
      for(let j=0;j<=26;j++){
        const x=-2.565+j*.197;
        a.bar([x,1.085,reach],[x,2.711,reach],.01,'#443f39');
        if(!(j%2))for(const u of [1.574,2.32]){
          for(const d of [-1,1])a.bar([x,u-.249,reach],[x+d*.165,u+.071,reach],.009,'#59554b');
        }
      }
      for(const yy of [1.29,2.04,2.62])a.box(0,yy,reach,5.184,.027,.02,'#403930');
    }
    return;
  }
  const n=old?8:c==='D'?7:6;const y=(low+2.8)*.5,H=2.724-low,Z=reach-.061;
  const tint=shade(c==='B'?'#bbccde':c==='g'?'#f4ead9':'#f8fbff',.79+r()*.27);
  for(const side of [-1,1])a.box(0,side>0?2.706:low+.073,Z,w,.075,.091,trim);
  for(let j=0;j<n;j++){
    const L=-2.602+j*5.204/n,b=5.204/n;
    const gap=(seed%3===0||c==='B')&&j===(d>0?n-1:2);
    const edge=c==='g'&&(j===0||j===n-1);
    const swing=(seed%4===2||c==='R')&&j===3;
    a.box(L,y,Z,newer?.049:.034,H,.065,trim);
    const b1=a.child(L,y,Z,swing?.31:0);
    if(edge)b1.box(b*.5,0,0,b-.043,H-.05,.067,'#87837b',wood);
    else if(!gap)b1.panel(.5*b,0,0,b-.039,H-.055,glaze,shade(tint,.75+.46*r()));
    if(j===n-1||swing)b1.box(b-.01,0,0,.036,H,.069,trim);
    if(old||c==='T'||j===1&&seed%3===1)b1.box(b*.5,.442,0,b,.048,.048,trim);
    if(swing||j===2&&newer||c==='T'){
      for(const d of [-1,1]){
        b1.box(b*.5,.758*d,.026,b,.032,.046,trim);
        b1.box(b*.5+(b*.5-.051)*d,0,.026,.035,1.535,.046,trim);
      }
      b1.box(.092,-.033,.057,.024,.128,.057,iron);
    }
  }
  const side=a.child(d*2.578,y,.694,d*pi/2);
  side.panel(0,0,0,1.238,H-.056,glaze,tint);
  for(const x of [-.607,-.062,.607])side.box(x,0,0,.055,H,.088,trim);
  side.box(0,.746,0,1.24,.072,.086,trim);
  side.box(0,-.796,0,1.24,.068,.098,trim);
  if(old)side.box(0,.424,0,1.24,.051,.057,trim);
}
