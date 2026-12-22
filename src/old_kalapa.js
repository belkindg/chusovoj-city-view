import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, mix, xz, trim, shadow, metal, zinc, glass, surface, steps } from './newtown_forms.js';
import { lettering } from './old_materials.js';

// Калаповская. Контуры домов 19 × 13 м общие, а отделка и ремонты
// различаются. Обход от северо-восточного угла по часовой стрелке.
// Строки окон идут вдоль стены, с улицы читаются справа налево.
// Источники — панорамы Google 07.2013, покрытия и дворы по аэрофото.
const houses={
  212:{door:2,base:.42,wall:'#b5b0a5',roof:'#898985',leaf:'#545452',
       east:['wwwxb','ggggg'],west:['ww xb','bbgww'],north:['xbww','wwbb'],slate:true},
  213:{door:0,base:.45,wall:'#d0c1a3',roof:'#724d41',leaf:'#614934',
       east:['wb ww','bwbww'],west:['wwgbw','wwbww']},
  214:{door:2,base:.41,wall:'#cabc9f',roof:'#a19e92',leaf:'#4a594f',
       east:['bbwww','bbgww'],south:['wbbw','wbbw'],slate:true},
  216:{door:2,base:.37,wall:'#afaea3',roof:'#754e41',leaf:'#336884',
       east:['wwwww','wwwWW'],west:['ww ww','wwbww'],south:['wbbw','wwww'],wash:true},
  217:{door:0,base:.53,wall:'#cfbea3',roof:'#734c3e',leaf:'#795744',
       east:['bg WW','bbbww'],west:['wwwll','wbwwb'],south:['wwww','wbbw']},
  218:{door:2,base:.48,wall:'#cdb698',roof:'#795845',leaf:'#596560',
       east:['bwwbb','wwwww'],south:['bbbw','wbbw']}
};
export const isKalapa=id=>Object.hasOwn(houses,id);
const casing={w:trim,W:paint('#e6e4d9'),b:paint('#755039'),l:paint('#5086a1'),g:paint('#606e6a')};
const timber=paint('#7f654b'),dark=paint('#3b3934'),brick=paint('#995733');
const mortar=paint('#d6d0c1'),chalk=paint('#efece0');
const longBays=[[.151,1.23],[.322,2.13],[.5,1.2],[.678,2.13],[.849,1.23]];
const endBays=[[.302,1.18],[.458,.62],[.542,.62],[.698,1.18]];
const directions=['east','south','west','north'];

// Проёмы в самой кладке. Стекло и переплёты отнесены вглубь на 12 см.
function sash(c,s,f,i,u,y,w,h,k,type){
  const a=u-w/2,r=u+w/2,t=y+h,p=f.point,frame=casing[type]||timber;
  const old='bglW'.includes(type),panes=w<.87?1:w>1.8?3:2;
  const shade=tone(houses[s.id].wall,.58);
  for(const x of [a,r])c.b.quad(p(x,y),p(x,t),p(x,t,-.16),p(x,y,-.16),shade);
  for(const j of [y,t])c.b.quad(p(a,j),p(r,j),p(r,j,-.16),p(a,j,-.16),shade);
  plane(c.b,f,a,r,y,t,-.155,frame);
  if(type==='x'){
    surface(c.boards,f,a+.04,r-.04,y+.04,t-.04,-.127,'#896954',2.2,2.48);
    c.detail(b=>{
      for(const x of [u-w*.23,u+w*.24])block(b,f,x-.046,x+.046,y+.06,t-.035,-.12,-.086,timber);
      for(let j=0;j<5;j++)plane(b,f,a+.06,r-.04,y+.19+j*.22,y+.22+j*.22,-.117,dark);
    });
    return;
  }
  const edge=old?.07:.056;
  for(let j=0;j<panes;j++){
    const x=a+j*w/panes;
    plane(c.b,f,x+(j?.029:edge),x+w/panes-(j===panes-1?edge:.029),y+edge,t-edge,-.139,
      tone(glass[(k+j*3)%7],old?.69:.91));
  }
  c.detail(b=>{
    if(old&&h>1.1){
      const end=type==='W'?r:r-w/2;
      plane(b,f,a+.018,end,t-.436,t-.391,-.11,frame);
      if(panes===3&&type==='b')plane(b,f,r-w/3,r-.02,t-.436,t-.391,-.11,frame);
    }
    if(w>1&&k%4!==2){
      const q=k%3===0?paint('#83908b'):paint('#a69e89');
      const x=a+edge,z=r-edge,d=-.123,sw=w*.125;
      if(k%4===1)plane(b,f,x,z,t-h*.232,t-edge,d,q);
      else{
        b.quad(p(x,t-edge,d),p(x+sw,t-edge,d),p(x+sw*.46,y+.09,d),p(x,y+.09,d),q);
        if(k%3)b.quad(p(z,t-edge,d),p(z-sw,t-edge,d),p(z-sw*.56,y+.09,d),p(z,y+.09,d),q);
      }
    }
    block(b,f,a-.057,r+.057,y-.056,y+.009,-.14,.087,old?tone(frame,.88):mortar);
    const white=s.id===217&&i===2&&y>3&&u<f.length*.65;
    if(white)for(const x of [a-.116,r])plane(b,f,x,x+.116,y-.035,t+.057,.013,chalk);
    const painted=white||s.id===217&&i===0&&u>f.length/2||s.id===218&&y<3&&u>f.length/2;
    if(w>1)block(b,f,a-.19,r+.19,t,t+.107,-.035,.035,painted?chalk:tone(houses[s.id].wall,.74));
  });
}
function doorway(c,s,f,u,y,w,h,style){
  const a=u-w/2,r=u+w/2,t=y+h;
  block(c.b,f,a-.075,r+.075,y-.05,t+.083,-.143,.021,mortar);
  plane(c.b,f,a,r,y,t,.033,shadow);
  surface(c.boards,f,a+.055,r-.055,y+.04,t-.062,.044,style.leaf,2,3.6);
  steps(c,f,u,y,1.81,0,.79);
  c.detail(b=>{
    for(let j=1;j<7;j++){
      const x=a+.06+j*(w-.12)/7;
      plane(b,f,x,x+.013,y+.05,t-.08,.053,tone(style.leaf,.51));
    }
    block(b,f,a+.151,a+.19,y+.84,y+1.085,.049,.125,metal);
    block(b,f,u-.116,u+.116,t+.25,t+.346,.01,.177,metal);
    block(b,f,u-.074,u+.074,t+.223,t+.271,.05,.151,mortar);
    if(s.id===217||s.id===213){
      for(let j=0;j<5;j++)block(b,f,u-.866,u+.866,y-.028,y+.009,.15*j,.15*j+.14,tone(timber,.82+j*.048));
    }
  });
}
function facade(c,s,i,style){
  const f=s.frames[i],L=f.length,cap=style.base,plaster=s.id===212||s.id===216;
  const batch=plaster?c.plaster:c.brick,socle=plaster?'#aca69b':'#ddd9ce';
  const line=i%2?endBays:longBays,scene=style[directions[i]];
  const entry=style.door===i;
  const apron=s.id===217||s.id===213?-.18:s.id===216 ? .363 : cap+.092;
  // Лестничная клетка начинается ниже пола квартиры со стороны склона.
  for(let storey=0;storey<2;storey++){
    const low=storey?3.46:s.floor,high=storey?s.top:3.46;
    const color=style.wash&&!storey?'#edece4':style.wash&&i===2?'#d1cdc2':style.wall;
    function strip(l,r,y,t){
      if(t<=y||r<=l)return;
      if(y<cap)surface(c.plaster,f,l,r,y,Math.min(cap,t),0,socle);
      if(t>cap)surface(batch,f,l,r,Math.max(y,cap),t,0,color);
    }
    let last=0;
    for(const [j,[frac,width]]of line.entries()){
      const central=entry&&frac===.5,bath=!!(i%2&&(j===1||j===2));
      const u=L*frac,door=central&&!storey;
      const w=central?(door?1.04:.938):width,h=door?2.05:bath?.74:central?1.62:1.429;
      const y=door?apron:central?3.76:cap+.711+storey*3.042+(bath?.683:0);
      const a=u-w/2,r=u+w/2;
      strip(last,a,low,high);
      strip(a,r,low,y);
      strip(a,r,y+h,high);
      if(door)doorway(c,s,f,u,y,w,h,style);
      else{
        const k=storey*3+s.id+i*7+j;
        sash(c,s,f,i,u,y,w,h,k,scene?.[storey][j]||((k%5===3)?'b':'w'));
      }
      last=r;
    }
    strip(last,L,low,high);
  }
  const ledge=(l,r,col)=>block(c.b,f,l,r,cap-.179,cap-.016,-.012,.058,paint(col));
  if(entry){
    ledge(0,L/2-.63,s.id===217?'#b5a99a':socle);
    ledge(L/2+.63,L,socle);
  }else ledge(0,L,socle);
  block(c.b,f,-.04,L+.04,s.top-.164,s.top,-.02,.084,tone(style.wall,.62));
}
function flaking(c,s){
  // На северном торце обнажены ряды шлакоблока. Верхний слой остальных
  // стен местами смыт, у дома 4А белили только нижнюю половину.
  if(s.id===212){
    const f=s.frames[3],mid=f.length/2;
    for(const [y,n]of [[2.72,3],[2.99,4],[3.26,5],[3.53,6],[3.8,6],[4.07,5],[4.34,3],[5.85,4],[6.12,6],[6.39,5]]){
      const x=mid-n*.211+(y>5?.5:.17);
      for(let j=0;j<n;j++)plane(c.b,f,x+j*.42,x+j*.42+.407,y,y+.25,.012,
        tone('#69615b',.74+.092*((j+Math.floor(y*10))%5)));
    }
  }
  for(const [i,f]of s.frames.entries()){
    c.detail(b=>{
      const n=Math.ceil(f.length/.37);
      for(let j=0;j<n;j++){
        const a=f.length*j/n,r=f.length*(j+1)/n;
        const y=s.top-.177-.019*Math.cos(j*5),d=.015;
        const p=(u,h)=>f.point(u,h,d);
        const low=k=>s.top-.435-.11*Math.sin(k*1.45)-.127*Math.cos(k*.69+i);
        b.quad(p(a,y),p(r,y),p(r,low(j+1)),p(a,low(j)),tone('#97968b',.938+.038*Math.sin(j)));
        if(j%3===1)continue;
        const h=3.412+.117*Math.cos(j*.68+i);
        const v=.058+.051*Math.sin(j*4);
        if(i===2&&Math.abs(r-f.length/2)<1.049)continue;
        b.quad(p(a,h),p(a+.045,h+v),p(a+.271,h+.04),p(a+.246,h-.033),tone('#a49e90',.98+.052*Math.sin(j)));
      }
    });
  }
  const f=s.frames[0];
  const base=s.id===216?'#afa797':'#cac4b5';
  const bands=s.id===216?[[5.78,3.78,3.15,.45],[9.7,3.79,1.74,.49],[15,3.85,2.65,.46],[12.8,5.93,4.1,.42]]:
    [[2.4,3.28,4.52,.64],[9.25,2.99,5.7,.55],[14.28,3.46,4.86,.54],[8.4,6.01,9.8,.35],[14.52,.66,6.5,.42]];
  for(const [u,y,w,h]of bands){
    for(let j=0;j<12;j++){
      const a=u-w/2+j*w/12;
      surface(c.plaster,f,a,a+w/12,y-h*(.49+.27*Math.cos(j*4)),y+h*(.37+.22*Math.sin(j*7)),.012,
        tone(base,.9+.07*Math.sin(j*2+y)));
    }
  }
}

// Разные заплаты на фальцевых крышах. Координаты в метрах от
// северо-восточного угла, одна грань ската на каждый лист.
const repairs={
  213:[[[6.7,0],[11.25,0],[11.25,5.1],[6.7,5.1]],[[2.8,0],[4.2,0],[4.2,2.55],[2.8,2.55]],
       [[16.2,4.2],[18.4,4.2],[18.4,6.6],[16.2,6.6]]],
  216:[[[17.6,4.1],[19.48,4.1],[19.48,6.45],[17.6,6.45]],[[2.4,8.1],[3.7,8.1],[3.7,9.1],[2.4,9.1]]],
  217:[[[5.9,1.25],[10.68,1.25],[10.68,6.37],[6.4,6.37]],[[11.75,-.42],[18.76,-.42],[12.57,6.36],[11.75,6.36]],
       [[4.09,2.02],[5.34,2.02],[5.34,3.25],[4.09,3.25]],[[10.7,11.9],[13.95,11.9],[13.95,13.31],[10.7,13.31]]],
  218:[[[.1,-.42],[4.62,-.42],[4.62,4.5],[.1,.1]],[[9.86,-.42],[10.74,-.42],[10.74,2.4],[9.86,2.4]],
       [[14.6,4.72],[18.9,.5],[18.9,12.44],[14.6,8.27]]]
};
function dormer(c,f,h){
  const p=f.point,u=f.length/2,l=u-.657,r=u+.657,y=h+.304;
  plane(c.b,f,l,r,y-.15,y+.644,-.46,dark);
  c.b.face(p(l,y+.64,-.46),p(u,y+.97,-.46),p(r,y+.64,-.46),dark);
  for(const x of [l,r]){
    c.b.face(p(x,y-.13,-.46),p(x,y+.66,-.46),p(x,y+.66,-3.14),timber);
    c.b.quad(p(x,y+.642,-.32),p(u,y+.98,-.32),p(u,y+.98,-4.12),p(x,y+.642,-3.14),metal);
    beam(c.b,p(x,y+.64,-.32),p(u,y+.98,-.32),.061,.082,dark);
  }
  c.detail(b=>{
    for(const x of [l+.07,r-.07,u-.206,u+.206])beam(b,p(x,y-.02,-.412),p(x,y+.651,-.412),.057,.067,timber);
    for(let j=0;j<6;j++)for(const x of [l+.062,u+.228])
      plane(b,f,x,x+.367,y+.08+j*.094,y+.116+j*.094,-.397,tone(timber,.8));
  });
}
function covering(c,s,style){
  const f=s.frames[0],L=f.length,D=(s.frames[1].length+s.frames[3].length)/2;
  const e=.442,H=s.top,D2=D/2,run=D2+e,rise=style.slate?1.975:2.084;
  const roof=paint(style.roof),batch=style.slate?c.slate:c.metal;
  const elevation=(u,v)=>H+rise*Math.min(u+e,L+e-u,v+e,D+e-v,run)/run;
  const p=(u,v,h=0)=>f.point(u,elevation(u,v)+h,-v);
  const corners=[[-e,-e],[L+e,-e],[L+e,D+e],[-e,D+e]],a=[D2,D2],b=[L-D2,D2];
  const sheet=(verts,color,lift=0,transposed=false)=>{
    const pts=verts.map(([u,v])=>p(u,v,lift));
    const uv=verts.map(([u,v])=>transposed?[v/2.64,u/2]:[u/2.64,v/2]);
    if(pts.length===4)batch.quad(...pts,color,uv);
    else batch.face(...pts,color,uv);
  };
  c.b.quad(...corners.map(([u,v])=>f.point(u,H-.031,-v)),dark);
  for(const [i,q]of corners.entries()){
    const r=corners[(i+1)%4],end=i===0||i===3?a:b;
    sheet(i%2?[q,r,end]:[q,r,i? a:b,end],tone(roof,[1,.97,.96,.9][i]),0,!!(i%2));
    beam(c.b,p(...q),p(...r),.12,.126,tone(roof,.62));
    beam(c.b,p(...q),p(...end),.122,.09,tone(roof,.78));
    c.detail(n=>{
      const len=i%2?D:L;
      for(let j=.41;j<len;j+=style.slate?1.13:.79){
        const lo=i%2?0:j,hi=i%2?j:0;
        const here=(x,y)=>p(i===2?L-x:i===1?L-x:x,i===2||i===3?D-y:y,.014);
        const d=Math.min(j,len-j,run-e);
        const from=i%2?here(-e,hi):here(lo,-e),to=i%2?here(d,hi):here(lo,d);
        beam(n,from,to,.021,.029,tone(roof,.79));
      }
    });
  }
  beam(c.b,p(...a),p(...b),.189,.13,tone(roof,1.18));
  for(const patch of repairs[s.id]||[])sheet(patch,paint('#adb1ae'),.039);
  // Четыре трубы на торце 4А, по три на кирпичных домах.
  const count=s.id===216?4:3;
  for(const side of [0,1])for(let j=0;j<count;j++){
    const offset=(style.slate?3.19:2.61)+.106*((j+s.id)%3),v=D2+(j-(count-1)*.5)*(count===4?2.04:2.32);
    const u=side?L-offset:offset,w=s.id===212?.57:j===1?1.11:.864;
    const base=elevation(u,v),top=H+rise+(style.slate?.377:.848)+.102*((j+side+s.id)%3);
    const red=s.id===214||s.id===216&&(j===1||j===2)||s.id===213&&j!==2;
    const color=red?brick:s.id===212?mortar:paint('#b19776');
    block(c.b,f,u-.313,u+.313,base-.22,base+.136,-v-w/2-.071,-v+w/2+.071,tone(roof,.68));
    block(c.b,f,u-.224,u+.224,base-.17,top,-v-w/2,-v+w/2,color);
    block(c.b,f,u-.274,u+.274,top,top+.079,-v-w/2-.057,-v+w/2+.057,dark);
    c.detail(n=>{
      block(n,f,u-.244,u+.244,top-.105,top-.034,-v-w/2-.049,-v+w/2+.049,tone(color,.72));
      if(red)for(let row=0;row<7;row++){
        const y=top-.245-row*.138;
        for(const side of [-1,1]){
          const q=v+w*.5*side;
          plane(n,f,u-.216,u+.216,y,y+.015,-q-.011*side,mortar);
          const x=u+side*.228;
          n.quad(f.point(x,y,-v-w/2),f.point(x,y,-v+w/2),f.point(x,y+.019,-v+w/2),f.point(x,y+.019,-v-w/2),mortar);
        }
      }
    });
  }
  for(const side of [0,2])dormer(c,s.frames[side],H);
  if(!style.slate)c.detail(n=>{
    const u=s.id===217?12.6:11.29,v=7.1;
    beam(n,p(u,v),p(u,v,2.13),.033,.033,metal);
    for(const h of [1.47,1.86])beam(n,p(u-.46,v,h),p(u+.46,v,h),.024,.025,metal);
  });
}
function dish(c,f,u,y,d){
  c.detail(b=>{
    const p=(a,h,depth)=>f.point(u+a,y+h,d-.23*h+depth);
    const point=j=>p(.354*Math.cos(j*Math.PI/7),.358*Math.sin(j*Math.PI/7),.101);
    for(let j=0;j<14;j++)b.face(p(0,0,0),point(j),point(j+1),j%2?mortar:chalk);
    beam(b,f.point(u,y-(d<0?.664:.26),d<0?d-.17:.015),p(0,0,0),.052,.052,metal);
    beam(b,p(0,-.297,.06),p(0,-.013,.315),.029,.029,metal);
    block(b,f,u-.053,u+.053,y-.07,y+.057,d+.277,d+.379,metal);
  });
}
function streetDetails(c,s){
  const [east,south,west]=s.frames;
  const tag={216:'4А',217:'3А',218:'6А'}[s.id];
  if(tag)c.detail((b,letters)=>{
    const col=paint('#274462'),u=east.length-.762;
    lettering(letters,east,'КАЛАПОВСКАЯ',u,2.488,.038,1.154,.21,col);
    lettering(letters,east,tag,u+.342,2.224,.043,.343,.233,col);
    if(s.id===218)lettering(letters,south,tag,5.91,.912,.052,.787,.695,dark);
    if(s.id===217){
      const center=west.point(.519,2.36,.046);
      const circle=j=>west.point(.519+.26*Math.cos(j*Math.PI/8),2.36+.259*Math.sin(j*Math.PI/8),.046);
      for(let j=0;j<16;j++)b.face(center,circle(j),circle(j+1),dark);
      lettering(letters,west,tag,.519,2.358,.06,.387,.303,chalk);
    }
  });
  if(s.id===216)dish(c,west,18.48,5.32,.391);
  if(s.id===218)dish(c,east,14.637,4.944,.433);
  if(s.id===217){
    dish(c,south,1.617,3.624,.46);
    dish(c,east,10.92,s.top+1.056,-1.48);
    dish(c,west,8.412,s.top+1.098,-1.625);
  }
  if(s.id===213)for(let j=0;j<2;j++)dish(c,west,1.46+j*.97,3.754+j*.64,.45);
  if([216,217,218].includes(s.id))c.detail(b=>{
    const f=south,p=f.point;
    const drop=s.id===216?7.86:5.06;
    const run=[[.61,4.12],[.61,3.756],[3.22,3.707],[drop,3.625],[10.76,3.798],[10.76,4.173]];
    for(let j=1;j<run.length;j++)beam(b,p(...run[j-1],.091),p(...run[j],.091),.024,.025,dark);
    for(const [u,y]of [run[0],run[5]])block(b,f,u-.142,u+.142,y-.08,y+.07,.011,.164,metal);
    beam(b,p(drop,3.625,.089),p(drop,.649,.071),.025,.025,metal);
  });
}

// Все основания и нижние кромки повторяют локальный рельеф.
const ground=(c,[x,z],lift=0)=>[x,c.at(x,z)+lift,z];
const at=(f,u,d)=>xz(f.point(u,0,d));
function footprint(c,f,l,r,a,d){
  const ring=[[l,a],[r,a],[r,d],[l,d]].map(([x,y])=>at(f,x,y));
  c.collision?.insert([ring]);
  return ring;
}
function path(c,f,start,end,a,r,color='#a79c89',height=.046){
  const n=Math.ceil((end-start)/1.07),m=Math.ceil((r-a)/1.79);
  const p=(i,j)=>ground(c,at(f,start+(end-start)*i/n,a+(r-a)*j/m),height);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    c.b.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),paint(color));
}
function fence(c,line,col,h,stars=false){
  const main=paint(col),boards=[.89,.94,1.07,1,.95].map(n=>tone(main,n));
  for(let k=1;k<line.length;k++){
    const f=wallFrame(line[k-1],line[k],0),L=f.length;
    const p=(u,y,d=0)=>ground(c,at(f,u,d),y);
    footprint(c,f,0,L,-.04,.04);
    c.detail(b=>{
      const spans=Math.ceil(L/(stars?3.39:2.58)),n=Math.ceil(L/(stars?.167:.156));
      for(let j=0;j<=spans;j++){
        const u=L*j/spans,e=u+L/spans;
        beam(b,p(u,-.087),p(u,h+.068),.1,.093,tone(main,.7));
        if(j===spans)break;
        for(const y of [.236,h-.22])beam(b,p(u,y),p(e,y),.058,.074,timber);
        if(stars){
          const x=(u+e)/2;
          for(let m=0;m<3;m++){
            const a=m*Math.PI/3+.54;
            const tip=d=>p(x+d*Math.cos(a),h*.58+d*Math.sin(a),-.064);
            beam(b,tip(-.312),tip(.312),.042,.07,chalk);
          }
        }
      }
      for(let j=0;j<n;j++){
        const a=(j+.095)*L/n,r=a+L/n*(stars?.542:.831);
        const t=h+.047*Math.cos(j*1.85)+(stars?.12*Math.sin(j*.246):.09*Math.cos(j*.312));
        b.quad(p(a,.047,.031),p(r,.047,.031),p(r,t,.031),p(a,t,.031),boards[(j*7)%5]);
      }
    });
  }
}
function bed(c,f,u,r,d,flowers){
  path(c,f,u,r,d-.44,d+.44,'#675039',.063);
  c.detail(b=>{
    const p=(x,y,v)=>ground(c,at(f,x,d+v),y);
    const leaves=['#5c7337','#798446','#62804a'].map(paint);
    for(let j=0;j<(r-u)*6;j++){
      const x=u+.04+j/6,v=.313*Math.sin(j*4.2),h=.264+.184*Math.cos(j*2.11);
      for(let s=0;s<3;s++){
        const dx=.163*Math.cos(s*1.98),dz=.15*Math.sin(s*1.98);
        b.face(p(x-dx,.065,v-dz),p(x+dx,.065,v+dz),p(x,h+.132,v),leaves[(j+s)%3]);
      }
      if(flowers&&j%4!==1){
        const fill=paint(['#c05b48','#e9b633','#a977a4','#dcdba1'][j%4]);
        b.face(p(x-.076,h+.08,v),p(x+.068,h+.097,v),p(x,h+.218,v+.053),fill);
        b.face(p(x,h+.089,v-.082),p(x+.01,h+.096,v+.102),p(x,h+.218,v+.056),fill);
      }
    }
  });
}
function greenhouse(c){
  const f=wallFrame([-3354.15,-1596.08],[-3354.87,-1601.73],0);
  const l=f.length,r=1.39;
  footprint(c,f,0,l,-r,r);
  const base=c.at(...at(f,l/2,0));
  const p=(u,j)=>f.point(u,base+.735+r*Math.sin(Math.PI*j/12),r*Math.cos(Math.PI*j/12));
  for(let j=0;j<12;j++)c.b.quad(p(0,j),p(l,j),p(l,j+1),p(0,j+1),tone('#bcc6ad',.948+.042*Math.cos(j)));
  for(const d of [-r,r])plane(c.b,f,0,l,base-.59,base+.735,d,paint('#8f9983'));
  for(const u of [0,l]){
    for(let j=0;j<12;j++)c.b.face(f.point(u,base+.734),p(u,j),p(u,j+1),paint('#abb39d'));
    c.b.quad(f.point(u,base-.59,r),f.point(u,base-.59,-r),p(u,12),p(u,0),paint('#8d987d'));
  }
  c.detail(b=>{
    for(let j=0;j<=6;j++){
      const u=j*l/6;
      for(let k=0;k<12;k++)beam(b,p(u,k),p(u,k+1),.047,.046,chalk);
      for(const d of [-r,r])beam(b,f.point(u,base-.31,d),f.point(u,base+.735,d),.057,.04,trim);
    }
    for(const d of [-.56,.56])beam(b,f.point(-.038,base-.194,d),f.point(-.038,base+1.915,d),.05,.042,zinc);
    for(const h of [.834,1.92])beam(b,f.point(-.038,base+h,-.56),f.point(-.038,base+h,.56),.05,.046,zinc);
  });
}
function logs(c,a,q,cover){
  const f=wallFrame(a,q,0),L=f.length;
  footprint(c,f,0,L,-1.14,0);
  const y=c.at(...at(f,L/2,-.49));
  block(c.b,f,0,L,y-.46,y+1.081,-1.109,0,timber);
  const tint=paint(cover);
  c.b.quad(f.point(-.171,y+1.48,-1.24),f.point(L+.19,y+1.404,-1.24),
    f.point(L+.19,y+1.158,.104),f.point(-.171,y+1.245,.104),tint);
  c.detail(b=>{
    const cols=Math.ceil(L/.198);
    const wood=['#c79b6a','#90704c','#ae7847','#987255','#b28862'].map(paint);
    for(let i=0;i<cols;i++){
      const u=(i+.49)*L/cols;
      for(let j=0;j<8;j++){
        const mid=y-.14+j*.17+.026*Math.sin(i*4),d=.073+.049*Math.cos(i+j*5);
        const end=k=>f.point(u+.093*Math.cos(k*Math.PI/3),mid+.083*Math.sin(k*Math.PI/3),d);
        const color=wood[(i*2+j*3)%5];
        b.quad(end(0),end(1),end(2),end(3),color);
        b.quad(end(3),end(4),end(5),end(0),color);
      }
    }
    for(let j=0;j<4;j++){
      const u=(j+.24)*L/4;
      beam(b,f.point(u,y+1.49-u*.019,-1.21),f.point(u+.153,y+1.28-u*.018,.127),.116,.042,tone(timber,.78));
    }
  });
}
// Небольшие дощатые сараи в центре проездов, серый гараж с лавкой у дороги.
function shed(c,x,z,w,d,roof,garage=false){
  const f0=wallFrame([x,z],[x-w*.991,z+w*.134],0);
  const ring=footprint(c,f0,0,w,-d,0);
  const levels=ring.map(pt=>c.at(...pt)),y=Math.max(...levels),low=Math.min(...levels)-y-.21;
  const f=wallFrame(ring[3],ring[2],y);
  const ht=garage?2.41:2.29,top=ht+.24,col=paint(garage?'#aaa9a1':'#766353');
  for(const v of [0,-d])surface(garage?c.plaster:c.boards,f,0,w,low,v?top:ht,v,col);
  for(const u of [0,w])c.b.quad(f.point(u,low),f.point(u,low,-d),f.point(u,top,-d),f.point(u,ht),tone(col,.87));
  const p=(u,v)=>f.point(u,ht-v*.24/d+.04,v);
  c.slate.quad(p(-.24,.28),p(w+.22,.28),p(w+.22,-d-.24),p(-.24,-d-.24),paint(roof),[[0,0],[w/2.36,0],[w/2.36,1],[0,1]]);
  beam(c.b,p(-.21,.26),p(w+.21,.26),.122,.121,dark);
  if(garage){
    const u=w*.52;
    block(c.b,f,u-1.45,u+1.45,low,ht-.12,-.028,.081,metal);
    for(const a of [u-1.409,u+.012])plane(c.b,f,a,a+1.395,low,ht-.19,.095,paint('#a7a49e'));
    block(c.b,f,u-.071,u+.14,1.013,1.227,.093,.182,timber);
    for(const x of [u-1.11,u+.964])path(c,f,x-.184,x+.184,.08,3.5);
    const seat=wallFrame(at(f,-.62,-2.24),at(f,-.62,-4.317),0);
    const base=c.at(...at(seat,1,0)),h=base+.476;
    block(c.b,seat,0,seat.length,h-.087,h,-.17,.17,timber);
    for(const end of [.23,seat.length-.23])block(c.b,seat,end-.107,end+.107,base-.19,h-.05,-.149,.149,dark);
  }else c.detail(b=>{
    const n=Math.ceil(w/.225);
    for(let j=0;j<n;j++){
      const a=j*w/n,r=(j+.932)*w/n;
      plane(b,f,a,r,low,ht-.041,.04+.029*Math.cos(j),tone(col,.61+.27*Math.cos(j*2)));
    }
    for(let j=0;j<w-1.16;j+=2.56){
      block(b,f,j+.231,j+1.235,low,1.94,.087,.11,dark);
      for(let k=0;k<5;k++)plane(b,f,j+.258+k*.19,j+.437+k*.19,low,1.884,.124,tone(timber,.64+.024*k));
      beam(b,f.point(j+.28,.121,.14),f.point(j+1.17,1.79,.14),.068,.1,tone(col,.87));
    }
  });
}
function cabinet(c,f,u,d,col){
  const y=c.at(...at(f,u,d));
  const ff=wallFrame(at(f,u-.429,d),at(f,u+.429,d),y);
  footprint(c,ff,0,.858,-.48,0);
  block(c.b,ff,0,.858,-.16,1.09,-.48,0,paint(col));
  block(c.b,ff,-.041,.898,1.09,1.151,-.515,.039,tone(col,.71));
  plane(c.b,ff,.061,.786,.092,.987,.021,tone(col,.79));
  block(c.b,ff,.115,.172,.465,.671,.019,.081,dark);
}

function utilityPoles(c){
  const poles=[[-3294.53,-1598.36],[-3319.97,-1593.91],[-3338.35,-1592.52],[-3357.66,-1590.74],[-3378.94,-1589.71]];
  const p=(i,h,d=0)=>ground(c,[poles[i][0],poles[i][1]+d],h);
  for(const [i]of poles.entries()){
    beam(c.b,p(i,-.32),p(i,6.99),.177,.19,tone(timber,.78));
    beam(c.b,p(i,-.2,-.159),p(i,1.977,-.159),.183,.183,zinc);
    c.detail(b=>{
      beam(b,p(i,6.684,-.382),p(i,6.684,.382),.067,.071,dark);
      if(i===2){
        beam(b,p(i,5.9),p(i,6.15,.742),.053,.055,metal);
        beam(b,p(i,6.09,.724),p(i,5.914,.724),.241,.25,dark);
        beam(b,p(i,5.918,.724),p(i,5.84,.724),.197,.198,trim);
      }
      if(i)for(const offset of [-.318,.318]){
        const pt=t=>{
          const q=mix(p(i-1,6.748,offset),p(i,6.748,offset),t);
          q[1]-=1.56*t*(1-t);
          return q;
        };
        for(let j=0;j<7;j++)beam(b,pt(j/7),pt((j+1)/7),.021,.022,dark);
      }
    });
  }
}
// Утоптанные участки двора по краю наезженной колеи.
function gravel(c,a,b,radius){
  const f=wallFrame(a,b,0),n=Math.ceil(f.length/.83),color=paint('#a29479');
  const p=(i,k)=>{
    const taper=Math.min(1,.31+.35*Math.min(i,n-i));
    return ground(c,at(f,f.length*i/n,k*radius*taper*(.93+.16*Math.sin(i*1.49+k))),k===0?.035:.024);
  };
  for(let i=0;i<n;i++)for(const k of [-1,1])
    c.plaster.quad(p(i,0),p(i+1,0),p(i+1,k),p(i,k),tone(color,.972+.026*Math.sin(i+k)),
      [[i/4,0],[(i+1)/4,0],[(i+1)/4,.47],[i/4,.47]]);
}
function grass(c,f,u,r,d,width){
  const colors=['#697436','#7b8547','#717944','#88934d','#8a8950'].map(paint);
  c.detail(b=>{
    for(let j=0;j<(r-u)*11;j++){
      const x=u+j/11,depth=d+width*.45*Math.sin(j*1.18);
      const p=(delta,v,h)=>ground(c,at(f,x+delta,depth+v),h);
      const h=.16+.162*Math.sin(j*1.73)**2;
      b.face(p(-.094,0,.01),p(.103,.013,.01),p(-.12,.02,h),colors[j%5]);
      b.face(p(-.101,.031,.01),p(.091,-.028,.01),p(.129,0,h*.92),colors[(j+2)%5]);
      b.face(p(0,-.103,.014),p(0,.127,.014),p(.01,.109,h+.074),colors[(j+3)%5]);
    }
  });
}
function yards(c,s,style){
  const [east,south,west]=s.frames;
  const door=s.frames[style.door],u=door.length/2;
  const length={212:3.11,213:4.02,214:4.88,216:2.39,217:4.16,218:4.36}[s.id];
  path(c,door,u-.772,u+.772,.719,length,s.id===216?'#9c9b8d':'#a39883',.046);
  if(s.id===212){
    fence(c,[[-3288.8,-1629.78],[-3278.36,-1631.13],[-3279.52,-1639.26]],'#766654',1.113);
    fence(c,[[-3279.8,-1640.6],[-3280.84,-1648.24],[-3286.64,-1647.51]],'#817463',1.024);
    grass(c,east,.15,18.34,5.33,2.22);
    grass(c,s.frames[3],.71,12.13,1.31,1.67);
    grass(c,south,.3,11.08,.83,.68);
    bed(c,east,1.92,8.14,2.04,false);
    bed(c,east,9.98,16.22,2.63,false);
    logs(c,[-3296.01,-1623.62],[-3298.5,-1623.28],'#6d6150');
  }else if(s.id===216){
    const point=(u,v)=>at(east,u,v);
    fence(c,[point(21.29,-6.1),point(21.29,3.77),point(19.84,3.77),point(19.84,5.98),point(10.67,5.98)],'#347866',1.18,true);
    bed(c,east,10.1,18.45,2.79,true);
    bed(c,east,2.52,9.3,3.73,false);
    cabinet(c,south,2.18,.678,'#397e69');
    path(c,south,5.4,9.35,.1,2.352,'#b9afa0');
    // Дальний и ближний ряды на аэрофото разделены поперечным проходом.
    shed(c,-3306.48,-1598.47,4.85,5.8,'#6c6354',true);
    shed(c,-3312.18,-1597.66,7.29,4.83,'#67635c');
    shed(c,-3307.04,-1605.05,6.34,3.54,'#a8b3b4');
    shed(c,-3314.87,-1608.97,8.52,3.19,'#888a81');
    shed(c,-3305.37,-1618.63,8.08,4.87,'#a1a5a6');
    shed(c,-3317.28,-1618.72,8.52,4.85,'#695649');
    shed(c,-3305.61,-1626.15,8.86,5.65,'#a29b90');
    shed(c,-3307.02,-1633.59,8.74,3.32,'#754e3b');
    shed(c,-3313.49,-1639.11,12.61,4.86,'#5d5b50');
    logs(c,[-3303.7,-1606.3],[-3306.56,-1605.97],'#726853');
    logs(c,[-3309.6,-1647.88],[-3313.51,-1647.36],'#716350');
    gravel(c,[-3294.62,-1601.31],[-3297.38,-1619.32],.842);
    gravel(c,[-3303.82,-1596.19],[-3308.72,-1597.18],1.12);
    gravel(c,[-3312.03,-1594.8],[-3318.85,-1595.55],1.21);
    gravel(c,[-3303.88,-1600.73],[-3305.71,-1615.48],1.274);
    gravel(c,[-3314.28,-1605.01],[-3324.8,-1603.27],.738);
    gravel(c,[-3305.11,-1623.49],[-3326.6,-1621.72],.926);
    gravel(c,[-3325.48,-1637.64],[-3322.16,-1612.31],1.167);
    grass(c,east,1.56,17.77,5.26,1.27);
    grass(c,south,.35,4.6,1.671,1.17);
    utilityPoles(c);
  }else if(s.id===217){
    gravel(c,[-3331.38,-1597.9],[-3333.48,-1611.76],1.137);
    gravel(c,[-3331.54,-1595.22],[-3338.41,-1593.55],.721);
    grass(c,east,11.27,18.53,.523,.61);
    grass(c,west,.87,15.16,4.76,2.66);
    cabinet(c,south,1.88,.688,'#9d5e32');
    cabinet(c,south,.987,.754,'#8b4939');
    bed(c,east,10.959,13.527,.885,true);
    fence(c,[[-3345.07,-1594.61],[-3354.48,-1593.36],[-3356.81,-1593.1],[-3358.17,-1605.04]],'#716253',1.329);
    greenhouse(c);
    const garden=wallFrame([-3350.42,-1596.65],[-3351.77,-1607.91],0);
    for(const d of [-.4,1.06,2.51])bed(c,garden,.2,10.51,d,d>1.4);
    logs(c,[-3354.56,-1591.95],[-3358.53,-1591.43],'#a44b39');
    logs(c,[-3360.93,-1600.14],[-3363.48,-1599.86],'#5f5644');
  }else if(s.id===213){
    gravel(c,[-3333.95,-1624.54],[-3336.47,-1643.1],.963);
    fence(c,[[-3350.11,-1624.7],[-3357.63,-1623.57],[-3359.51,-1638.92]],'#665744',1.25);
    shed(c,-3351.75,-1624.84,4.27,3.76,'#73574d');
    logs(c,[-3325.7,-1606.71],[-3326.24,-1610.97],'#806a55');
    bed(c,east,1.699,7.32,1.37,false);
  }else if(s.id===214){
    grass(c,east,1.24,17.58,3.57,2.07);
    bed(c,east,3.05,13.14,1.94,false);
    shed(c,-3361.23,-1619.73,5.76,2.53,'#7c6757');
    fence(c,[[-3360.42,-1620.29],[-3363.27,-1640.35],[-3370.23,-1639.37]],'#786953',1.17);
  }else{
    grass(c,east,.78,18.67,2.8,2.614);
    grass(c,south,.82,10.21,.858,1.112);
    cabinet(c,south,2.49,.741,'#9a643c');
    bed(c,east,2.08,8.46,1.19,false);
    // Грунтовый подъезд вдоль западных дверей виден сверху и с перекрёстка.
    const lane=wallFrame([-3381.74,-1587.52],[-3389.81,-1644.47],0);
    path(c,lane,0,lane.length,-1.77,1.77,'#99866b',.036);
    for(const t of [-.96,.96])path(c,lane,0,lane.length,t-.296,t+.296,'#aa9981',.057);
  }
}
export function oldKalapa(c,s){
  if(!isKalapa(s.id))return false;
  const style=houses[s.id];
  for(let i=0;i<4;i++)facade(c,s,i,style);
  if(s.id===212||style.wash)flaking(c,s);
  covering(c,s,style);
  streetDetails(c,s);
  yards(c,s,style);
  return true;
}
