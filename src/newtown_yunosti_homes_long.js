// Юности, 20. Фасад с улицы по 230729779-go2 и -ya1.
// Дворовая сторона хорошо видна за домом № 18 на снимках
// TWcb_6n5BwBPoqsi9ZLLWA и uwePaCFiQfnq4OvWWVG9xg. Между красными
// вставками две отдельные стопки балконов и две вертикали окон.
// Низ у входов и закрытые ветвями рамы восстановлены по соседним рядам.
import { T, canvas, noise, material, steel, concrete, pi, generator, shade } from './kosm10/kit.js';
import { step, top, windowSkin, glass } from './kosm10/house.js';
import { wall } from './kosm10/walls.js';
import { bay } from './kosm10/loggias.js';
import { glaze } from './kosm10/glazing.js';
import { steelDoor, keypad, notices, steelBin } from './kosm10/lower.js';

const red='#963f40', porcelain='#e8e5dd', ivory='#e8e2da', steelwork='#625e5c';
const decks=[
  ['--','GW','WW','WW','OW','GG','GW','WW','TW'],
  ['--','Wg','GG','WW','GO','WT','HW','TW','WW'],
  ['--','WW','WW','GG','TW','WG','WW','WW','GW'],
  ['--','WT','GW','WW','Gg','RG','WG','GW','WW']
];

function facing(m,t,i){
  const [x,z]=t.outline[i],[u,v]=t.outline[(i+1)%t.outline.length];
  const p=m.world.child((x+u)/2,t.base,(z+v)/2,Math.atan2(v-z,x-u));
  p.width=Math.hypot(u-x,v-z);
  return p;
}

function finish(w,bands,street,rng){
  const map=canvas(w>28?1024:512,728,(c,W,H)=>{
    const rect=(x,y,u,v,fill)=>{
      c.fillStyle=fill;
      c.fillRect((.5+x/w)*W,H-(y+v)*H/top,u*W/w,v*H/top);
    };
    rect(-w/2,0,w,top,'#e2dfd8');
    for(let j=0;j<Math.ceil(w/3.18);j++){
      const x=-w/2+3.18*j;
      rect(x,.24,.032,top,'#a9a397');
      for(let k=0;k<9;k++){
        const y=.61+step*k;
        rect(x,y,3.18,step,rng()>.5?'#776a5611':'#fffffa28');
        rect(x,y+.021,3.18,.039,'#8d81756d');
      }
    }
    for(const x of bands){
      const half=street?3.046:2.996;
      rect(x-half,0,2*half,top,street?'#9c4547':'#934041');
      for(let i=-2;i<=2;i++)rect(x+i*half*.5,.43,.037,top,'#512a267e');
      for(let k=0;k<9;k++){
        const y=.61+step*k,bright=street&&k>1&&k<8;
        const tint=bright?'#e1dfd7':'#692f2e';
        for(const offset of [0,2.14])rect(x-half,y+offset,2*half,bright?.105:.048,tint);
        for(let j=-1;j<=1;j++){
          rect(x+j*2.72,y,.061,2.14,tint);
          rect(x+j*2.72+.16,y+2.14,.066,.695,tint);
        }
      }
    }
    if(street)rect(-w/2,0,w,3.424,'#983f3e');
    for(let n=0;n<340;n++)rect((rng()-.5)*w,top-rng()*1.49,.034+rng()*.037,1.5,'#66492e1d');
    noise(c,W,H,12,317);
  });
  return material(map,{bumpMap:map,bumpScale:.009});
}

function balcony(p,x,i,j,rng){
  const y=.61+step*j,a=p.child(x,y,.029);
  const w=6.73,half=w/2;
  const colour=shade(porcelain,.87+.115*rng());
  a.box(0,.052,.613,w+.071,.138,1.336,'#b6afa2',concrete);
  a.box(0,.55,1.228,w,.952,.144,colour,concrete);
  a.box(0,1.023,1.236,w+.031,.069,.167,steelwork,steel);
  a.box(0,.114,1.306,w,.052,.053,'#ada69d');
  for(const side of [-1,1]){
    a.box(side*(half-.047),.554,.595,.103,.98,1.236,colour);
    a.box(side*(half-.041),1.91,.609,.075,1.681,1.226,'#afa595');
    a.box(side*(half+.005),1.91,.605,.046,1.638,.103,'#ddd7cc');
  }
  for(const u of [-2.21,2.204]){
    a.box(u,1.563,.069,1.689,1.624,.113,porcelain);
    a.panel(u,1.566,.134,1.542,1.474,windowSkin(j+i));
    a.box(u,1.565,.152,.064,1.515,.044,porcelain);
  }
  a.box(0,1.221,.078,.925,2.184,.082,porcelain);
  a.panel(0,1.633,.124,.813,1.205,windowSkin(12-j));
  const upper=j===8,open=(i?j===3:j===5);
  if(upper){
    a.box(0,2.779,.643,w+.228,.16,1.489,'#c5c1b7',concrete);
    a.box(0,2.87,.653,w+.25,.041,1.551,steelwork,steel);
  }
  for(const u of [-half,half])a.box(u,1.896,1.233,.07,1.746,.087,'#827c74',steel);
  if(open){
    for(let k=-6;k<=6;k++)a.box(k*.509,1.146,1.252,.026,.213,.025,steelwork,steel);
    a.box(0,1.243,1.252,w,.039,.054,steelwork,steel);
    return;
  }
  const n=j===4?10:8,post=j===4?'#655e54':'#d6d4cc';
  for(let n1=0;n1<n;n1++){
    const l=n1*w/n-half,t=w/n;
    a.box(l,1.916,1.234,.051,1.731,.064,post,steel);
    if(n1!==3||(j+i)%4!==2)a.panel(l+t*.5,1.913,1.224,t-.027,1.645,glaze,shade('#ebecee',.79+rng()*.24));
    if(j===4||(n1===0&&j%2===0))a.box(l+t/2,2.32,1.246,t,.045,.035,post);
  }
  for(const h of [1.091,2.717])a.box(0,h,1.236,w,.075,.083,post,steel);
}

function entrance(p,x,i,t,ground,flight,landing){
  const a=p.child(x,0,0),h=i?.404:.37;
  landing(a,t.base,ground,flight,3.768,h,2.118,true);
  steelDoor(a,0,h,i?'#484848':'#494039',false,1.32);
  keypad(a,-.856,h+1.144);
  notices(a,1.369,h+1.035);
  for(const d of [-1,1]){
    a.box(d*1.77,h+1.14,1.898,.103,2.33,.132,steelwork,steel);
    a.box(d*1.762,h+2.303,1.038,.098,.104,2.031,'#635958',steel);
    a.bar([d*1.76,h+1.997,1.896],[d*1.765,h+2.322,1.457],.025,steelwork);
  }
  a.box(0,h+2.411,1.045,4.26,.165,2.192,'#bdb8ad',concrete,0,.027);
  a.box(0,h+2.429,2.112,4.351,.185,.17,'#eee8df',steel,0,.027);
  a.box(0,h+2.282,.494,.338,.107,.281,'#f3ebd4');
  a.box(-2.513,3.071,.123,1.404,.319,.077,'#27384a');
  a.label('ЮНОСТИ  20',-2.513,3.071,.177,1.349,.293,'#304968');
  steelBin(a,-1.281,h,.608,'#425d54');
}

function cap(m,t){
  const p=facing(m,t,1),[x,z]=t.outline[0];
  const outline=new T.Shape(t.outline.map(([u,v])=>new T.Vector2(u-x,z-v)));
  const g=new T.ExtrudeGeometry(outline,{depth:.175,bevelEnabled:false});
  g.rotateX(-pi/2);
  const sheet=new T.Mesh(g,new T.MeshLambertMaterial({color:'#787570'}));
  sheet.position.set(x,t.base+26.402,z);
  sheet.receiveShadow=sheet.castShadow=true;sheet.name=t.address;m.group.add(sheet);
  for(let i=0;i<37;i++){
    const u=(i-18)*1.45;
    p.box(u,26.59,-7.474,1.434,.026,13.869,i%3?'#797773':'#817e77',concrete);
  }
  for(const x of [-10.587,12.361]){
    const q=p.child(x,26.612,-9.264);
    q.box(0,.859,0,4.405,1.746,3.846,'#d5d1c6',concrete);
    q.box(0,1.785,0,4.669,.166,4.212,'#5e6264',steel);
    q.box(0,1.88,0,4.475,.036,4.036,'#8d8b86');
    q.box(-.84,.817,-1.94,1.022,1.572,.071,'#56514c',steel);
    q.box(-1.212,.798,-1.995,.053,.168,.086,'#bcb7ab',steel);
    for(const side of [-1,1]){
      q.box(side*2.198,1.109,.509,.088,.657,1.24,'#515249');
      for(let j=0;j<7;j++)q.box(side*2.25,.868+j*.08,.51,.059,.032,1.34,'#ada596',steel);
      for(const d of [3.524,8.086]){
        const u=side*d;
        q.box(u,.387,1.21,1.929,.804,1.148,ivory,concrete);
        q.box(u,.828,1.21,2.167,.108,1.329,'#575554',steel);
        for(const k of [-1,0,1])q.box(u+k*.521,.542,1.794,.416,.257,.041,steelwork,steel);
      }
    }
  }
}

export function longHouse(m,t,ground,flight,landing){
  const rng=generator(77020);
  for(let i=0;i<t.outline.length;i++){
    const p=facing(m,t,i),w=p.width;
    const front=i===1,back=i===5,band=front?[-w/4,w/4]:back?[.264,.806].map(u=>(.5-u)*w):[];
    p.holes=[];
    const window=(x,y,width=1.391,height=1.437,kind='window')=>{
      glass(p,x,y,.015,width,height,2,rng()<.13?'#beb6a8':porcelain,kind,true,rng);
    };
    if(front){
      const ends=[-w/2+5.431,-5.331,5.331,w/2-5.431];
      for(const [index,x]of ends.entries()){
        const a=p.child(x,0,-.989);
        p.holes.push({left:x-5.217,right:x+5.217,bottom:.61+step,top:.61+9*step});
        for(const side of [-1,1])a.box(side*5.273,14.769,.579,.132,22.794,1.309,'#d2d0c7',concrete);
        a.box(0,26.211,.62,10.649,.112,1.256,'#7c7771');
        for(let j=1;j<=8;j++)for(const d of [-1,1])
          bay(a,6+index,false,j,d,windowSkin,{east:decks[index]});
        window(x-2.075,1.97,1.492);
        window(x+2.061,1.97,1.482);
      }
      for(const x of band){
        p.box(x,27.083,-.225,6.114,.289,.561,red);
        p.box(x,27.246,-.205,6.235,.057,.711,steelwork,steel);
        for(let j=0;j<9;j++)for(const d of [-1,1])window(x+d*1.371,1.988+j*step,1.261);
      }
    }else if(back){
      for(const [idx,x]of band.entries()){
        entrance(p,x,idx,t,ground,flight,landing);
        for(let j=1;j<9;j++){
          const y=2.012+j*step;
          window(x-1.481,y,1.34,1.426,'stair');
          window(x+1.421,y,1.352,1.412);
        }
      }
      const centre=(band[0]+band[1])/2;
      for(let j=0;j<9;j++){
        const y=2.009+j*step;
        for(const x of [centre-1.314,centre+1.314,band[0]+5.367,band[1]-5.264])window(x,y,1.401);
        for(const [idx,d]of [-1,1].entries()){
          const x=centre+d*6.256;
          if(j===0)for(const dx of [-1.65,1.63])window(x+dx,y,1.709);
          else balcony(p,x,idx,j,rng);
        }
      }
    }else if(i===0||i===2){
      for(let j=0;j<9;j++)window(w*(i===0?.33:-.33),2.001+j*step,1.296);
    }
    wall(m,p,w,top,finish(w,band,front,rng),t.address);
    const h=Math.min(-.97,t.foundation);
    p.box(0,(h+.566)/2,-.041,w+.031,.566-h,.199,front?'#6d3938':'#847068',concrete);
    p.box(0,.571,.083,w,.054,.154,'#b1ada3',steel);
    p.box(0,26.762,-.091,w+.027,.384,.197,'#aea69f');
    p.box(0,top,.013,w+.074,.072,.341,steelwork,steel);
    if(i===1||i===5)for(const s of [-1,1]){
      const x=s*(w*.5-.116);
      p.solid('rod',x,13.264,.161,.078,26.189,.078,'#a19a92',steel);
      for(let j=1;j<9;j++)p.box(x,.542+j*step,.161,.188,.051,.201,'#6f6860',steel);
      p.bar([x,.199,.157],[x,.096,.377],.083,'#918a7f');
    }
  }
  cap(m,t);
}

// На западной стороне № 18 у марша невысокие бетонные борта с белёным
// верхом (224365070-e03-go1). Для южного входа, скрытого деревьями,
// взят тот же профиль. У него меньше ступеней из-за подъёма двора.
function westSteps(m,t,ground,flight,landing){
  const p=facing(m,t,3);
  for(const door of t.profile.edgeFaces[3].entries){
    const a=p.child((.5-door.at)*p.width,0,0);
    const width=1.971,h=door.bottom,deck=1.042;
    const {tread,n,rise,low}=landing(a,t.base,ground,flight,width,h,deck);
    const run=tread*(n-1),edge=deck+run,top=h+.427,foot=top-rise*(n-1);
    const points=[[.033,low-.28],[edge+.053,low-.28],[edge+.053,foot],[deck,top],[.033,top]];
    const g=new T.ExtrudeGeometry(new T.Shape(points.map(v=>new T.Vector2(...v))),{depth:.205,bevelEnabled:false});
    g.rotateY(-pi/2);g.translate(.1025,0,0);
    const cheeks=new T.InstancedMesh(g,concrete,2);
    cheeks.name='Юности, 18 · лестницы со двора';
    cheeks.castShadow=cheeks.receiveShadow=true;
    const o=a.at(0,0,0);
    const matrix=new T.Matrix4().makeBasis(a.at(1,0,0).sub(o),a.at(0,1,0).sub(o),a.at(0,0,1).sub(o));
    for(const [j,d]of [-1,1].entries()){
      const x=d*(width/2+.086);
      cheeks.setMatrixAt(j,matrix.setPosition(a.at(x,0,0)));
      cheeks.setColorAt(j,new T.Color('#a36e52'));
      a.box(x,top+.009,deck/2,.228,.054,deck,'#e2d7bc',concrete);
      const slope=Math.atan2(top-foot,run+.053);
      a.box(x,(top+foot)/2+.01,deck+(run+.053)/2,.229,.062,Math.hypot(top-foot,run+.076),'#dfd5c1',concrete,0,slope);
    }
    m.group.add(cheeks);
  }
}

// Низ старой мастерской у № 18. На северной стене лестница доходит до
// заложенной двери второго этажа (amojYp8a77eKXzeUdw_7IQ), а с юга заметна
// синяя обшивка под рекламой мастерской (TWcb_6n5BwBPoqsi9ZLLWA).
export function workshop(m,t,ground,flight,landing){
  const p=facing(m,t,0),x=.166*p.width,h=2.985,w=1.602;
  const a=p.child(x-w/2,0,0);
  const outer=1.386;
  const at=a.at(w+3.807,0,.765);
  const low=ground.heightAt(at.x,at.z)-t.base+.004;
  const count=Math.max(8,Math.ceil((h-low)/.18)),rise=(h-low)/count,tread=3.807/(count-1);
  flight?.({point:(u,y,v=0)=>a.at(v,y,u).toArray()},.119,outer,w,tread,h,rise,count);
  a.box(w/2,h-.067,.733,w,.134,1.349,steelwork,steel);
  for(const u of [.074,w-.069]){
    const v=a.at(u,0,1.286),foot=ground.heightAt(v.x,v.z)-t.base-.17;
    a.box(u,(h+foot)/2,1.286,.079,h-foot,.079,'#6d655c',steel);
    a.box(u,h+.548,1.286,.039,1.112,.039,steelwork,steel);
  }
  for(const y of [.35,.709,1.064]){
    a.box(w/2,h+y,1.286,w+.026,.042,.046,steelwork,steel);
    a.box(.05,h+y,.704,.04,.044,1.272,steelwork,steel);
  }
  for(let k=1;k<count;k++){
    const u=w+(k-.5)*tread,y=h-k*rise;
    a.box(u,y-.031,.756,tread+.028,.061,outer-.093,steelwork,steel);
    a.box(u+tread/2,y-.021,.756,.027,.051,outer-.08,'#8e8a81',steel);
    if(k%4===1)for(const z of [.118,outer])a.box(u,y+.487,z,.039,1.193,.044,steelwork,steel);
  }
  for(const z of [.118,outer])for(const y of [-.146,.561,1.041]){
    const thickness=y<0?.096:.039;
    a.bar([w,h+y,z],[w+3.807,low+y,z],thickness,steelwork,steel,.043);
  }
  p.box(x,h+.923,.093,1.18,1.93,.084,'#888883',concrete);
  for(const u of [-.523,.523])p.box(x+u,h+.917,.157,.048,1.917,.069,steelwork);
  p.box(-2.971,3.048,1.195,6.438,.326,2.515,'#827971',concrete);
  p.box(-2.97,3.226,1.199,6.531,.072,2.61,'#5f5954',steel);
  for(const u of [-6.008,.094]){
    p.box(u,1.133,1.134,.369,3.668,2.289,'#9e9083',concrete);
    p.box(u,.053,1.244,.441,.95,2.484,'#84786c',concrete);
  }
  p.box(-2.957,1.624,.068,6.102,2.667,.082,'#a59e92',concrete);
  p.box(-2.965,.196,.088,6.108,.493,.133,'#766c5d',concrete);
  p.box(-2.964,2.718,2.121,5.997,.385,.424,'#8a7d6e',concrete);
  steelDoor(p,-3.109,.22,'#584638',false,1.309);
  landing(p.child(-3.109,0,0),t.base,ground,flight,1.862,.22,1.451);
  const pipe='#b79254';
  p.bar([.666,2.301,.212],[.666,6.19,.212],.032,pipe);
  p.bar([.666,2.301,.212],[p.width/2,2.301,.212],.032,pipe);
  for(const u of [.666,2.794,5.821])p.box(u,2.301,.142,.064,.158,.18,'#926a44',steel);
  const south=facing(m,t,2);
  const u=(.5-.46)*south.width;
  landing(south.child(u,0,0),t.base,ground,flight,2.024,.258,1.362);
  steelDoor(south,u,.258,'#89352d',false,1.218);
  for(const side of [-1,1]){
    south.box(u+side*.714,2.679,.724,1.532,.064,1.578,'#a0a099',steel,0,0,-side*.231);
    south.bar([u+side*1.264,2.48,.118],[u+side*1.264,2.48,1.398],.023,steelwork);
    south.bar([u+side*1.264,2.04,.118],[u+side*1.264,2.48,.899],.023,steelwork);
  }
  south.box(u,2.865,.725,.113,.073,1.593,'#bab7ad',steel);
  south.box(0,3.426,.193,8.269,.979,.167,'#d6d2c5');
  south.label('РЕМОНТ ОБУВИ',-2.179,3.43,.299,3.673,.835,'#e2ded3','#863d32');
  // Читается левая половина щита. Правее только силуэт мастера и башмак.
  const art=canvas(512,140,(c,w,h)=>{
    c.fillStyle='#dedcd4';c.fillRect(0,0,w,h);
    c.fillStyle='#463a30';c.beginPath();c.arc(78,26,15,0,2*pi);c.fill();
    c.fillRect(49,17,47,6);c.fillRect(61,8,27,12);
    c.beginPath();c.moveTo(61,43);c.lineTo(89,43);c.lineTo(120,77);
    c.lineTo(148,71);c.lineTo(150,81);c.lineTo(120,92);c.lineTo(80,77);
    c.lineTo(78,126);c.lineTo(43,126);c.closePath();c.fill();
    c.fillRect(157,55,35,34);c.beginPath();c.ellipse(197,85,33,11,0,0,2*pi);c.fill();
    c.fillRect(145,101,92,6);c.fillRect(174,107,23,29);
    c.fillStyle='#a54f43';c.fillRect(247,49,242,7);c.fillRect(247,99,242,7);
    c.fillStyle='#766c67';
    for(let i=0;i<3;i++)c.fillRect(252,64+i*11,208-i*11,4);
  });
  south.panel(1.921,3.431,.291,4.246,.887,material(art));
  westSteps(m,t,ground,flight,landing);
  // Выносная вертикальная табличка около внешнего угла.
  const returnSide=facing(m,t,3),v=-returnSide.width/2+.962;
  const bracket=returnSide.child(v,6.327,.676,pi/2);
  bracket.box(0,0,0,1.08,4.254,.204,'#324735',steel);
  for(const sign of [bracket,bracket.child(0,0,0,pi)]){
    for(const [i,ch] of Array.from('АПТЕКА').entries())sign.label(ch,0,1.562-i*.623,.113,.689,.59,'#285947','#e4e7ce');
  }
}

