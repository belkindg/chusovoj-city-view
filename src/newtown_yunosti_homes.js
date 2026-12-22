// Юности, 14 и 16. Как на Космонавтов, 10, каждая секция имеет пять
// оконных осей, лестницу на дворовой стороне и по две лоджии с боков.
// Здесь торцы почти на четверть оборота развёрнуты к другой улице.
// Обмер — узлы OSM, привязка по панорамам 3GW6bBhw8mghB1HGO5qpVw,
// 85d3_58-LgLcgf9r_AqaMA, uwePaCFiQfnq4OvWWVG9xg, SQJWTlE-4Z08DkTraQyqIQ
// и ND4HAnax3PGSH2WIDEXWWQ. Закрытые пристройкой и деревьями окна
// восстановлены по соседним рядам. Цвет отдельных рам приблизительный.
import { model, generator, material, canvas, noise, steel, concrete, pi } from './kosm10/kit.js';
import { step, top, windowSkin, glass, roof } from './kosm10/house.js';
import { shop } from './newtown_yunosti_homes_shops.js';
import { longHouse, workshop } from './newtown_yunosti_homes_long.js';
import { wall } from './kosm10/walls.js';
import { bay } from './kosm10/loggias.js';
import { skin, plinth, steelDoor, keypad, notices, canopy, steelBin } from './kosm10/lower.js';

// Снизу вверх, как на фотографии. west/east из системы Космонавтов
// здесь соответственно северная и южная стороны секции.
const pairs = {
  '224479949':{id:2,no:14,first:1,
    west:['W-','CO','gW','GH','OO','WG','GW','OO','WW'],
    east:['--','GG','WH','WG','HO','GW','OW','GG','GW']},
  '402591764':{id:3,no:14,first:0,
    west:['--','GW','Gg','GO','HW','OO','WG','OH','WG'],
    east:['--','GW','OO','HW','GO','WW','HG','OW','GH']},
  '224479950':{id:4,no:16,first:1,
    west:['-W','HO','GG','WW','GW','OW','WG','OO','GW'],
    east:['--','Gg','HG','gH','HG','GW','GW','GW','GW']},
  '224479957':{id:5,no:16,first:1,
    west:['--','GW','WG','GH','OO','HW','OW','GW','HW'],
    east:['--','GH','WW','HO','OG','WW','GO','WG','WW']}
};
const skins=new Map();

// У № 16 заметен ремонт стыков светлым раствором. На № 14 осталась
// тёмная расшивка. Сетку швов выводим между осями, а не поверх стекла.
function panels(spec,side) {
  const light=spec.no===16, key=spec.id*2+Number(side);
  if(!skins.has(key)){
    const r=generator(761+key);
    const tex=canvas(side?736:640,1024,(c,w,h)=>{
      const span=side?17.46:15.94;
      const rect=(x,y,u,v,colour)=>{
        c.fillStyle=colour;
        c.fillRect(x*w/span,h-(y+v)*h/top,u*w/span,v*h/top);
      };
      rect(0,0,span,top,light?'#9d9992':'#998f80');
      const cuts=side?[0,.74,2.15,3.46,6.04,8.73,11.42,14.00,15.23,16.69,span]
        :[0,.95,2.61,4.18,5.68,7.17,8.77,10.29,11.82,13.4,14.99,span];
      for(let i=0;i<=9;i++){
        const y=.61+step*i, fresh=light&&(spec.id===4||[1,2,4,6].includes(i));
        const mortar=fresh?'#dfdcd3db':light?'#cfc9bca6':'#65574663';
        for(let j=1;j<cuts.length;j++){
          const a=cuts[j-1],len=cuts[j]-a;
          rect(a,y,len,step,r()<.5?'rgba(60,48,36,'+r()*.126+')':'rgba(247,243,222,'+r()*.105+')');
          rect(a,y,.028+r()*.039,2.094,mortar);
          if(j%2)rect(a+.23,y+2.094,.031+r()*.03,step-2.094,mortar);
          const x=a+r()*len;
          for(let n=0;n<4;n++)rect(x+r()*.18,y+2.095-.48*r(),.018+r()*.059,.43*r(),'#4c433518');
        }
        for(const seam of [y,y+2.094]){
          rect(0,seam-.017,span,.047,'#453e3460');
          rect(0,seam,span,.033+r()*(fresh?.041:.017),mortar);
        }
        if(!side&&i<9)for(const u of [.11,.305,.5,.695,.89]){
          const x=u*span;
          rect(x-.79,y+.48,1.56,.12,'#433d333b');
          for(let k=0;k<10;k++)rect(x+(r()-.5)*1.54,y+.47*r(),.026+r()*.082,.18+r()*.33,'#362b2116');
        }
      }
      for(let i=0;i<390;i++)rect(r()*span,top-.1-r()*.93,.011+r()*.057,1.1,'#28211e1c');
      for(let i=0;i<46000;i++){
        c.fillStyle=i%2?'#30281e34':'#fff8e341';
        c.fillRect(r()*w,r()*h,.57+r()*1.16,.65+r()*1.21);
      }
      noise(c,w,h,31,741+key);
    });
    skins.set(key,material(tex,{bumpMap:tex,bumpScale:.015}));
  }
  return skins.get(key);
}

// Высоты каждого порога учитывают замощение у нижней ступени.
// Одна и та же площадка задаёт и геометрию, и высоту шага в прогулке.
function landing(p,base,ground,flight,w,h,run,rail=false) {
  const tread=.307,half=w/2;
  const grade=(u,d)=>{
    const t=p.at(u,0,d);
    return ground.heightAt(t.x,t.z)-base;
  };
  let low=0,foot=0,n=1;
  for(;n<12;n++){
    const d=run+(n-1)*tread;
    const heights=[-half,0,half].map(x=>grade(x,d));
    low=Math.min(low,...heights);
    foot=Math.max(...heights)+.068;
    if(h-foot<n*.174)break;
  }
  const rise=Math.max(.04,Math.min(.174,(h-foot)/n));
  const frame={point:(x,y,d=0)=>p.at(-x,y,d).toArray()};
  flight?.(frame,-half,half,run,tread,h,rise,n);
  for(let k=0;k<n;k++){
    const front=run+k*tread,end=k?tread:run,level=h-k*rise;
    const bottom=low-.24;
    p.box(0,(level+bottom)/2,front-end/2,w,level-bottom,end,'#938d84',concrete);
    p.box(0,level-.031,front-.022,w+.026,.064,.081,'#bab5a6',concrete);
    if(rail)for(const d of [-1,1]){
      const x=d*(half-.079);
      p.bar([x,level,front-.089],[x,level+.903,front-.089],.026,'#384353');
      for(const dy of [.456,.886])
        p.bar([x,level+dy,front-.089],[x,level+dy+(k?rise:0),front-end+.02-(k?.109:0)],.026,'#454f60');
    }
  }
  return {tread,n,rise,low};
}

function lobby(p,w,s,base,ground,flight,window){
  const b=s.id%2===1,h=b?.27:.3,door=b?.233:.025;
  const half=w/2-.007;
  skin(p,-half,half,b?3:1,.59,3.428,.099);
  plinth(p,half*2);
  for(const u of [-.383,.191,.383])window(u*w,1.99,.13,1.36,1.463);
  if(b)for(const u of [.191,.383]){
    const x=u*w;
    for(let n=-3;n<=3;n++){
      const a=x+n*.182;
      p.bar([a,1.259,.344],[a,2.722,.344],.013,'#453f39');
      for(const y of [1.42,2.28])for(const d of [-1,1])
        p.bar([a,y,.343],[a+d*.09,y+.234,.343],.009,'#60534d');
    }
    for(const y of [1.254,1.981,2.723])p.box(x,y,.346,1.376,.031,.035,'#544b43');
  }
  {
    const pipe='#c09955',y=3.096;
    p.bar([-half,y,.277],[half,y,.277],.042,pipe);
    for(let i=-3;i<=3;i++)p.box(i*2.13,y,.17,.058,.135,.25,'#817665',steel);
    p.bar([half-.21,y,.277],[half-.21,.535,.277],.041,pipe);
    p.bar([half-.21,.535,.277],[half-.21,.535,.03],.041,pipe);
  }
  const side=-.192*w;
  steelDoor(p,side,.136,b?'#69645d':'#504c43',false,1.04);
  p.box(side,-.06,.512,1.312,.393,1.017,'#918880',concrete);
  steelDoor(p,door,h,b?'#365949':'#4b3630',false,1.183);
  keypad(p,door-.766,h+1.228);
  notices(p,-1.49,1.524);
  const front=p.child(door,0,0);
  const depth=b?2.344:2.094;
  landing(front,base,ground,flight,b?3.641:3.141,h,depth);
  canopy(p,door,h,b);
  if(b)for(const d of [-1,1])p.box(door+d*1.624,h+1.16,2.175,.119,2.318,.125,'#356857',steel);
  else p.box(door,h+2.494,2.149,3.123,.179,.128,'#562d26',steel);
  p.box(door,h+.009,.715,1.318,.019,.639,'#423f3c');
  steelBin(p,b?-.945:1.053,h,.86,b?'#466156':'#6e5b4a');
  const x=half-1.228;
  p.box(x,2.965,.334,1.79,.34,.052,'#203962',steel);
  p.label('ЮНОСТИ   '+s.no,x,2.965,.367,1.733,.305,'#234375');
}

function tower(m,t,s,ground,flight){
  const r=t.outline, i=s.first;
  const [a,b,c,d]=[r[i],r[i+1],r.at(i-2),r.at(i-1)];
  // У № 16 в месте примыкания пристройки контур разбит ещё одним узлом.
  const dx=(b[0]+c[0]-a[0]-d[0])*.5,dz=(b[1]+c[1]-a[1]-d[1])*.5;
  const w=Math.hypot(dx,dz),l=((c[1]+d[1]-a[1]-b[1])*dx-(c[0]+d[0]-a[0]-b[0])*dz)*.5/w;
  const x=(a[0]+b[0]+c[0]+d[0])/4,z=(a[1]+b[1]+c[1]+d[1])/4;
  const section=m.world.child(x,t.base,z,Math.atan2(-dz,dx));
  const rng=generator(1432*s.id+773);
  const h=Math.min(t.foundation,-1.33);
  section.box(0,(26.49+h)/2,0,w-.711,26.49-h,l-.711,'#928b7b',concrete);
  const frames=[section.child(0,0,-l/2,pi),section.child(w/2,0,0,pi/2),
    section.child(0,0,l/2),section.child(-w/2,0,0,-pi/2)];
  frames.forEach((p,k)=>{
    const side=(k&1)!==0,entry=k===2,span=side?l:w;
    const window=(x,y,d,width,height,stair=false)=>{
      const colour=stair?'#574b41':rng()<.18?'#bcad9b':'#e8e6db';
      glass(p,x,y,d,width,height,stair?1:2,colour,stair?'stair':'window',true,rng);
    };
    p.box(0,(h+.598)/2,-.053,span+.01,.598-h,.195,'#968977',concrete);
    p.box(0,top-.02,0,span+.123,.133,.224,'#494443',steel);
    const count=side?11:10;
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*(span-1.198)/count;
      p.box(u,top-.543,.053,.149,.235,.048,'#443e39');
      p.box(u,top-.672,.061,.237,.024,.062,'#ab9d88');
    }
    if(side){
      const sideLeft=k===3,first=(sideLeft?s.west:s.east)[0];
      plinth(p,span);
      for(const direction of [-1,1]){
        const open=first[direction<0?0:1]==='-';
        if(open)for(const u of [1.24,3.88])window(direction*u,1.99,.097,1.469,1.377);
        else p.box(direction*2.62,-.216,.702,5.224,1.626,1.291,'#a59d8d',concrete);
        for(let floor=0;floor<9;floor++)bay(p,s.id,sideLeft,floor,direction,windowSkin,s);
      }
    }else{
      p.holes=[];
      if(entry)lobby(p,span,s,t.base,ground,flight,window);
      else plinth(p,span);
      for(let floor=entry?1:0;floor<9;floor++){
        const y=.61+floor*step+1.537;
        const pitch=entry?.188:.195;
        for(let n=-2;n<=2;n++){
          const stair=entry&&n===0;
          const u=stair?.083:n*pitch*span;
          window(u,y-(stair?.387:0),floor?.016:.12,stair?1.226:1.384,stair?2.11:1.435,stair);
          if(stair&&floor<3)p.box(u,y-1.25,-.086,1.07,.287,.072,'#73483c');
        }
      }
    }
    wall(m,p,span,top,panels(s,side),t.address);
  });
  roof(section,w,l,s.id%2,rng);
}

export function yunostiHomes(group,flight) {
  let m;
  return {
    add(placement,ground){
      if(placement?.key==='230729779'){
        m??=model(); m.tag('Юности, 20');
        longHouse(m,placement,ground,flight,landing);
        return true;
      }
      if(placement?.key==='224365070'){
        m??=model(); m.tag('Юности, 18 · мастерские');
        workshop(m,placement,ground,flight,landing);
        return false;
      }
      const pair=pairs[placement?.key];
      if(!pair){
        if(placement?.key!=='230729785'&&placement?.key!=='230729786')return false;
        m??=model();
        m.tag('Юности · торговые пристройки');
        shop(m,placement,ground,flight,landing);
        return true;
      }
      m??=model();
      m.tag('Юности · парные девятиэтажки');
      tower(m,placement,pair,ground,flight);
      return true;
    },
    finish(){if(m)group.add(m.flush())}
  };
}
