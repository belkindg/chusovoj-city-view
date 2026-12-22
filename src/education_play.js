// Малые формы для участков детских групп. Уровень настила задают углы
// самой веранды, нижние концы стоек и лестниц стоят на рельефе площадки.
import { Color } from 'three';
import { frame } from './lyamino.js';
import { beam } from './plant.js';

const color=s=>new Color(s),ash=color('#735d46'),wood=color('#b08358'),steel=color('#506369');
const cream=color('#f6e8c5'),silver=color('#b7bdba'),dark=color('#3f4847'),sand=color('#d6bc85');
const shades=['#c75f45','#edbd49','#4f9b87','#4b83ac'].map(color);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const atPoint=(at,[x,,z])=>at(x,z);
const foot=(at,[x,,z],dh=-.07)=>[x,at(x,z)+dh,z];
const sides=[-1,1];
const TAU=Math.PI*2;

// Фигурные выпилы и рисунки на стенах и щитах лежат в их собственной плоскости.
function circle(b,q,u,v,r,fill,n=12){
  const point=i=>q(u+Math.cos(i*TAU/n)*r,v+Math.sin(i*TAU/n)*r);
  const c=q(u,v);
  for(let i=0;i<n;i++)b.face(c,point(i),point(i+1),fill);
}
function boat(b,q,x,h,w,paints){
  const p=(s,v)=>q(x+w*s,h+w*v);
  b.quad(p(-.46,0),p(.46,0),p(.3,-.18),p(-.28,-.18),paints[2]);
  b.face(p(-.025,.048),p(-.025,.43),p(-.32,.048),cream);
  b.face(p(.011,.048),p(.011,.33),p(.38,.048),paints[0]);
  for(const side of sides){
    const t=side*.208;
    b.quad(p(t-.136,-.27),p(t,-.21),p(t+.136,-.27),p(t,-.248),cream);
  }
}
function flower(b,q,u,v,r,a,c){
  for(let j=0;j<6;j++){
    const t=j*TAU/6;
    circle(b,q,u+Math.cos(t)*r*.66,v+Math.sin(t)*r*.66,r*.326,a,7);
  }
  circle(b,q,u,v,r*.29,c,9);
}

function baseBoard(b,p,at,L,D,h,fill){
  const corners=[[-L,-D],[L,-D],[L,D],[-L,D]].map(([u,v])=>p(u,v,h));
  b.quad(...corners,fill);
  for(const [i,a] of corners.entries()){
    const z=corners[(i+1)%4];
    b.quad(a,z,foot(at,z,-.16),foot(at,a,-.16),mix(fill,ash,.42));
  }
}

export function veranda(batch,detail,at,item,index=0){
  const {at:centre,angle,size:[w,d,height],roof,back,wings}=item;
  const half=w/2-.12,T=d/2-.088,q=frame(centre,angle,0);
  const ground=sides.flatMap(a=>sides.map(b=>atPoint(at,q(a*half,b*T,0))));
  const y=Math.max(at(...centre)+.16,Math.max(...ground)+.098);
  const p=frame(centre,angle,y),panel=color(back??'#77a391'),metal=color(roof??'#567d8c');
  const ribs=mix(panel,cream,.45),rim=mix(metal,steel,.29);
  const H=height-.17,slope=D=>H+D*.092;
  const A=w/2+.044,B=d/2+.048;
  baseBoard(batch,p,at,half+.004,T,0,wood);
  batch.quad(p(-A,-B,slope(-B)),p(A,-B,slope(-B)),p(A,B,slope(B)),p(-A,B,slope(B)),metal);
  for(const s of sides){
    const h=slope(B*s);
    beam(batch,p(-A,B*s,h-.039),p(A,B*s,h-.039),.078,.113,rim);
    beam(batch,p(s*A,-B,slope(-B)-.032),p(s*A,B,slope(B)-.032),.068,.11,rim);
    for(const v of [-T+.065,T-.065]){
      const a=s*(half-.062);
      beam(batch,p(a,v,-.018),p(a,v,slope(v)),.108,.108,ribs);
    }
    if(!wings)continue;
    const u=s*(half-.063);
    batch.quad(p(u,-T,.016),p(u,T*.71,.016),p(u,T*.71,.89),p(u,-T,H-.19),panel);
    beam(batch,p(u,-T,H-.19),p(u,T*.71,.91),.086,.082,ribs);
    beam(batch,p(u,T*.71,.02),p(u,T*.71,.93),.091,.08,ribs);
  }
  if(!back)return;
  const k=-T+.065;
  batch.quad(p(-half,k,0),p(half,k,0),p(half,k,slope(k)),p(-half,k,slope(k)),panel);
  beam(batch,p(-half+.12,k+.31,.324),p(half-.12,k+.31,.324),.334,.068,wood);
  const bays=Math.max(2,Math.round(w/2.42));
  for(let j=0;j<=bays;j++){
    const x=(2*j/bays-1)*(half-.29);
    beam(batch,p(x,k+.35,0),p(x,k+.35,.31),.07,.082,steel);
    if(j&&j!==bays)beam(batch,p(x,k+.036,0),p(x,k+.036,slope(k)-.06),.071,.07,ribs);
  }
  if(w>6.35)beam(batch,p(0,T-.065,0),p(0,T-.065,slope(T)),.12,.11,ribs);
  detail.add(p(0,0,1),b=>{
    const line=(a,c,width,tone)=>beam(b,a,c,width,width,tone);
    // Доски и фальцы на односкатной кровле, раскосы под балкой.
    for(let j=1;j<d/.178-1;j++){
      const t=-T+.178*j;
      b.quad(p(-half,t,.004),p(half,t,.004),p(half,t+.011,.004),p(-half,t+.011,.004),ash);
    }
    for(let i=-A+.34;i<A;i+=.39)
      b.quad(p(i,-B,slope(-B)+.006),p(i+.026,-B,slope(-B)+.006),
        p(i+.026,B,slope(B)+.006),p(i,B,slope(B)+.006),rim);
    for(let x=-half+.15;x<half-.04;x+=.151){
      for(const s of sides){
        const v=k+s*.008;
        b.quad(p(x,v,0),p(x+.01,v,0),p(x+.01,v,slope(k)-.044),p(x,v,slope(k)-.044),mix(panel,steel,.35));
      }
    }
    for(const s of sides){
      line(p(s*(half-.06),T-.068,H-.5),p(s*(half-.54),T-.068,slope(T)-.077),.064,ribs);
      line(p(s*(half-.06),T-.068,H-.5),p(s*(half-.06),T-.61,slope(T-.61)-.058),.068,ribs);
      line(p(s*(half-.06),-T,H-.16),p(s*(half-.06),T*.71,.91),.047,cream);
    }
    const motif=(x,h)=>p(x,k+.019,h);
    const accent=shades[(index+1)%4];
    if(index%3===0){
      for(const s of sides)flower(b,motif,s*half*.58,.99,.272,cream,accent);
      circle(b,motif,-half*.29,1.394,.112,shades[1]);
    }else if(index%3===1){
      boat(b,motif,half*.5,1.04,1.1,[shades[1],ribs,accent]);
      circle(b,motif,-half*.47,1.24,.206,shades[1]);
    }else{
      for(let j=0;j<5;j++){
        const u=(j-2)*half*.353;
        b.quad(p(u-.11,k+.022,1.08),p(u,k+.022,1.24),p(u+.11,k+.022,1.08),p(u,k+.022,.92),j%2?ribs:cream);
      }
    }
    for(const h of [.544,.646])beam(b,p(.15-half,k+.093,h),p(half-.15,k+.093,h),.05,.086,wood);
    for(const s of sides){
      const u=half*s;
      for(let v=-T+.18;v<T*.66;v+=.177){
        const h=.85+(T*.71-v)/(T*1.71)*(H-1.09);
        b.quad(p(u-s*.054,v,.02),p(u-s*.054,v+.016,.02),p(u-s*.054,v+.016,h),p(u-s*.054,v,h),mix(panel,steel,.4));
      }
    }
  });
}

export function sandpit(batch,detail,at,[,x,z,angle=0,shade],index){
  const a=frame([x,z],angle,0);
  const g=Math.max(...sides.flatMap(s=>sides.map(d=>atPoint(at,a(s*.76,d*.76,0)))));
  const p=frame([x,z],angle,g+.127);
  baseBoard(batch,p,at,.758,.758,.02,sand);
  for(const side of sides){
    const u=side*.744;
    beam(batch,p(u,-.79,.01),p(u,.79,.01),.09,.245,shades[index%4]);
    beam(batch,p(-.7,u,.01),p(.7,u,.01),.09,.245,shades[(index+2)%4]);
    beam(batch,p(u,-.83,.133),p(u,.83,.133),.192,.05,shades[(index+1)%4]);
    beam(batch,p(-.64,u,.133),p(.64,u,.133),.18,.05,shades[(index+3)%4]);
  }
  if(shade??(index%3===1)){
    beam(batch,p(0,0,-.06),p(0,0,1.96),.083,.083,ash);
    const rim=(j,y,r=.88)=>p(r*Math.cos(j*TAU/10),r*Math.sin(j*TAU/10),y);
    for(let i=0;i<10;i++){
      batch.face(rim(i,1.626),rim(i+1,1.626),p(0,0,2.056),i%2?shades[index%4]:cream);
      batch.quad(rim(i,1.62),rim(i+1,1.62),rim(i+1,1.562),rim(i,1.562),shades[index%4]);
    }
  }
  detail.add(p(0,0,1),b=>{
    // Неровности песка и невысокое пластмассовое ведёрко.
    circle(b,(s,t)=>p(s,t,.024),-.31,.264,.205,mix(sand,wood,.28),8);
    if(!(index%2))return;
    const rim=(i,h,r)=>p(.396+r*Math.cos(i*TAU/8),.304+r*Math.sin(i*TAU/8),h);
    for(let j=0;j<8;j++){
      b.quad(rim(j,.015,.064),rim(j+1,.015,.064),rim(j+1,.194,.094),rim(j,.194,.094),shades[(index+1)%4]);
      b.face(rim(j,.183,.09),rim(j+1,.183,.09),p(.396,.304,.183),ash);
    }
  });
}

function swing(b,detail,p,footAt,c,offset){
  const [rail,paint,seat]=c;
  for(const a of sides){
    const u=1.39*a;
    for(const t of sides)beam(b,footAt(u,offset+.87*t),p(u,offset,2.33),.087,.087,paint);
    beam(b,p(u,offset-.49,1.046),p(u,offset+.49,1.046),.053,.053,rail);
  }
  beam(b,p(-1.52,offset,2.33),p(1.52,offset,2.33),.114,.117,paint);
  for(const u of [-.65,.65]){
    for(const t of sides){
      const x=u+t*.227;
      beam(b,p(x,offset,2.32),p(x,offset,.52),.032,.032,steel);
      beam(b,p(x,offset-.154,.529),p(x,offset+.164,.529),.036,.055,steel);
    }
    beam(b,p(u-.25,offset,.55),p(u+.25,offset,.55),.354,.066,seat);
    beam(b,p(u-.252,offset-.143,.823),p(u+.252,offset-.143,.823),.049,.152,rail);
    detail.add(p(u,offset,1),n=>{
      for(const t of sides){
        const x=u+t*.227;
        beam(n,p(x,offset-.15,.53),p(x,offset-.15,.9),.027,.027,steel);
        beam(n,p(x,offset-.165,.781),p(x,offset+.161,.781),.033,.033,rail);
        beam(n,p(x,offset+.159,.542),p(x,offset+.159,.78),.029,.029,steel);
        beam(n,p(x,offset-.088,2.263),p(x,offset+.088,2.263),.077,.065,dark);
      }
    });
  }
}

function slide(batch,detail,p,footAt,c,idx){
  const [canopy,post,rail]=c;
  const top=idx%3===0?2.49:2.37;
  const chute=.334,side=idx%3===1?.645:.729;
  for(const s of sides)for(const t of sides){
    const u=s*.74,q=t*side;
    beam(batch,footAt(u,q),p(u,q,top),.094,.094,post);
  }
  beam(batch,p(-.84,0,1.14),p(.84,0,1.14),2*side+.105,.145,wood);
  // Площадка с бортами, подоконником и крытой частью.
  for(const t of sides){
    const d=side*t;
    beam(batch,p(-.75,d,1.878),p(.75,d,1.878),.094,.094,rail);
    batch.quad(p(-.702,d,1.18),p(.702,d,1.18),p(.702,d,1.726),p(-.702,d,1.726),canopy);
    for(const u of [-.74,.74]){
      const v=t*(u<0?.394:.361);
      beam(batch,p(u,d,1.872),p(u,v,1.872),.055,.056,rail);
      beam(batch,p(u,v,1.873),p(u,v,1.168),.054,.054,rail);
    }
  }
  if(idx%3===1){
    for(const t of sides){
      batch.face(p(-.944,-.875*t,top),p(.944,-.875*t,top),p(0,0,top+.604),t>0?rail:canopy);
      batch.face(p(.944*t,-.875,top),p(.944*t,.875,top),p(0,0,top+.604),post);
    }
  }else for(const t of sides){
    batch.quad(p(-.957,.872*t,top),p(.957,.872*t,top),p(.957,0,top+.47),p(-.957,0,top+.47),canopy);
    batch.face(p(.824*t,-.846,top),p(.824*t,.846,top),p(.824*t,0,top+.456),rail);
    beam(batch,p(-.949,.862*t,top),p(.949,.862*t,top),.066,.065,canopy);
  }
  for(const t of sides){
    const v=t*.385;
    beam(batch,footAt(-2.042,v),p(-.78,v,1.138),.067,.117,post);
    beam(batch,p(-.747,v,1.888),p(-2.009,v,.797),.06,.061,rail);
    beam(batch,footAt(-2.012,v),p(-2.012,v,.81),.057,.057,rail);
  }
  for(let i=0;i<6;i++){
    const x=-2.02+i*.215;
    beam(batch,p(x,-.378,.182+i*.175),p(x,.378,.182+i*.175),.209,.052,i%2?wood:mix(wood,cream,.17));
  }
  const strip=[[.775,1.211],[1.064,1.173],[2.593,.399],[2.906,.294],[3.271,.27]];
  for(let i=1;i<strip.length;i++){
    const [x,y]=strip[i-1],[u,v]=strip[i];
    batch.quad(p(x,-chute,y),p(u,-chute,v),p(u,chute,v),p(x,chute,y),silver);
    for(const t of sides){
      const q=t*chute;
      beam(batch,p(x,q,y+.045),p(u,q,v+.045),.052,.178,rail);
    }
  }
  for(const v of [-.274,.274])beam(batch,footAt(2.938,v),p(2.938,v,.264),.056,.066,post);
  detail.add(p(0,0,1.2),b=>{
    for(const t of sides){
      const v=t*side;
      for(let i=-3;i<=3;i++){
        const x=i*.19;
        beam(b,p(x,v,1.718),p(x,v,1.89),.035,.036,rail);
      }
      const q=(x,y)=>p(x,v+t*.014,y);
      if(idx%3===1)boat(b,q,0,1.409,.648,[cream,post,rail]);
      else if(idx%3===0)for(const a of [-.32,.32])flower(b,q,a,1.464,.187,cream,rail);
      else for(const a of [-.36,0,.36])circle(b,q,a,1.452,.123,a===0?cream:rail,9);
      beam(b,p(-1.39,t*.38,.606),p(-1.39,t*.38,1.337),.045,.045,post);
      beam(b,p(-.71,t*.714,top-.025),p(.71,t*.714,top-.025),.069,.068,post);
      if(idx%3!==1){
        const u=t*.96;
        for(const s of sides)beam(b,p(u,s*.864,top+.01),p(u,0,top+.488),.049,.055,rail);
      }
    }
  });
}

function rocker(b,p,footAt,[a,c,d]){
  for(const q of [-.16,.16])beam(b,footAt(0,q),p(0,q,.6),.115,.105,c);
  beam(b,p(-1.235,0,.427),p(1.235,0,.701),.16,.124,a);
  beam(b,p(0,-.211,.566),p(0,.211,.566),.083,.09,steel);
  for(const s of sides){
    const H=.636+s*.114;
    beam(b,p(s,-.181,H),p(s,.181,H),.33,.065,d);
    beam(b,p(s*.75,0,H-.046),p(s*.75,0,H+.263),.046,.046,c);
    beam(b,p(s*.75,-.175,H+.263),p(s*.75,.175,H+.263),.047,.055,c);
  }
}

function climb(b,p,footAt,c){
  const curve=(i,v)=>i===0||i===10?footAt(i?1.31:-1.31,v):
    p(-1.31*Math.cos(i*Math.PI/10),v,1.079*Math.sin(i*Math.PI/10));
  for(let i=1;i<=10;i++){
    for(const v of [-.323,.323])beam(b,curve(i-1,v),curve(i,v),.059,.06,c[0]);
    if(i!==10)beam(b,curve(i,-.325),curve(i,.325),.042,.045,c[i%3]);
  }
}

// Двор на Лысьвенской, 78А. Дощатый кузов, кабина, колёса из шин.
function truck(b,detail,p,footAt,[hood,cab,bed]){
  beam(b,p(-1.202,0,.386),p(1.203,0,.386),.895,.165,cab);
  beam(b,p(.786,0,.612),p(1.189,0,.612),.853,.304,hood);
  beam(b,p(.014,0,.642),p(.288,0,.642),.713,.077,bed);
  for(const q of [-.421,.421]){
    beam(b,p(-1.2,q,.636),p(-.088,q,.636),.052,.289,bed);
    for(const u of [-.052,.797])beam(b,p(u,q,.407),p(u,q,1.38),.054,.061,cab);
  }
  beam(b,p(-1.17,-.422,.638),p(-1.17,.422,.638),.06,.295,bed);
  beam(b,p(-.14,0,1.392),p(.877,0,1.392),1.035,.103,hood);
  for(const t of sides)for(const u of [-.839,.867]){
    const rim=(v,h,i)=>p(u+h*Math.cos(i*TAU/14),t*v,.316+h*Math.sin(i*TAU/14));
    for(let i=0;i<14;i++){
      b.quad(rim(.33,.322,i),rim(.33,.322,i+1),rim(.52,.322,i+1),rim(.52,.322,i),dark);
      b.quad(rim(.52,.322,i),rim(.52,.322,i+1),rim(.52,.177,i+1),rim(.52,.177,i),dark);
    }
    const side=(s,h)=>p(s,t*.521,h);
    circle(b,side,u,.316,.179,hood,14);
    circle(b,side,u,.316,.079,cream,8);
    beam(b,footAt(u,t*.32),p(u,t*.32,.31),.134,.14,dark);
  }
  detail.add(p(0,0,1),n=>{
    beam(n,p(.76,0,.538),p(.561,0,.916),.056,.046,dark);
    circle(n,(u,v)=>p(.577+v*.42,u,.904+v*.89),0,0,.127,steel);
    const q=(u,v)=>p(1.197,u,v);
    for(const s of sides)circle(n,q,.295*s,.637,.072,cream);
    for(let j=-2;j<=2;j++)beam(n,q(.063*j,.502),q(.063*j,.693),.031,.024,steel);
    beam(n,p(1.211,-.489,.373),p(1.211,.489,.373),.078,.088,silver);
  });
}
export function playStructure(batch,detail,at,{at:centre,angle=0,kind,swings=true,palette,scale=1},index=0){
  const q=frame(centre,angle,at(...centre)+.091);
  const p=(s,u,h)=>q(s*scale,u*scale,h*scale),footAt=(s,u)=>foot(at,p(s,u,0));
  const c=(palette??['#d9ab49','#45978e','#bc604c']).map(color);
  if(kind==='climb')return climb(batch,p,footAt,c);
  if(kind==='rocker')return rocker(batch,p,footAt,c);
  if(kind==='truck')return truck(batch,detail,p,footAt,c);
  if(kind!=='swings')slide(batch,detail,p,footAt,c,index);
  if(swings||kind==='swings')swing(batch,detail,p,footAt,c,kind==='swings'?0:3.25);
}
