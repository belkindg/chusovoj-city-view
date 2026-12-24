// Поверхности и предметы, которые видны при прогулке по Городкам.
// Данные привязаны к тому же плану, что дома и ограды (tools/west_gorodki_streets.py).
import {wallFrame} from './architecture.js';
import {col} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {lamp} from './west_yards.js';
import {uv,mid,mix,at,rod,rect,panel} from './west_gorodki_shapes.js';

const zinc='#8d918f',iron='#454946',shadow='#35332d', light='#eee5c9';
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const shift=(q,dx,dz,s)=>[q[0]+s*dx,q[1]+s*dz];
const slot=(p,d,s,y)=>[p[0]+d[0]*s,p[1]+y,p[2]+d[1]*s];

// Уличные фонари на траверсах воздушной линии и два плафона на спаренной
// дуге в сквере у обелиска. Кронштейны светят в сторону дороги.
export function streetLamp(c,a){
  const [x,z,h,kind,dx,dz]=a;
  if(!kind)return lamp(c,a);
  const y=c.at(x,z), root=[x,y,z], d=[dx,dz], pt=(u,v)=>slot(root,d,u,v);
  if(kind===2){
    rod(c.b,pt(0,-.18),pt(0,h-.79),.109,'#939690');
    rod(c.detail,pt(0,-.14),pt(0,.75),.158,'#767d7b');
    for(const side of [1,-1]){
      let p=pt(0,h-1.63);
      for(let k=1;k<=6;k++){
        const t=k*Math.PI/12, q=pt(side*1.02*(1-Math.cos(t)),h-1.63+Math.sin(t)*1.44);
        rod(c.detail,p,q,.065,'#898e89');p=q;
      }
      rod(c.detail,p,pt(side*1.58,h-.22),.254,iron,.141);
      rod(c.fine,pt(side*1.02,h-.30),pt(side*1.56,h-.33),.21,light,.082);
    }
    return;
  }
  rod(c.b,pt(0,-.36),pt(0,h),.166,'#a39e91',.177);
  rod(c.detail,pt(0,-.19),pt(0,.63),.213,'#89867c');
  rod(c.detail,pt(-.82,h-.33),pt(.82,h-.33),.071,iron,.087);
  rod(c.detail,pt(0,h-1.36),pt(.98,h-.88),.065,zinc,.071);
  rod(c.detail,pt(.95,h-.89),pt(1.66,h-.91),.288,'#656967',.14);
  rod(c.fine,pt(.98,h-.96),pt(1.57,h-.98),.242,light,.082);
  rod(c.fine,pt(0,h-1.74),pt(.92,h-.91),.036,iron);
  for(const t of [-.68,0,.68]){
    rod(c.fine,pt(t,h-.32),pt(t,h-.095),.039,iron);
    rod(c.fine,pt(t,h-.22),pt(t,h-.101),.118,'#6b736b');
  }
  // Бандаж и тёмная табличка на придорожной грани опоры.
  rod(c.fine,pt(0,1.54),pt(0,1.592),.196,iron);
  rod(c.fine,pt(.1,1.67),pt(.1,1.83),.112,'#454e59',.031);
}

function span(cell,a,b){
  const c=cell(...mid([a.slice(0,2),b.slice(0,2)])),L=len(a,b);
  const endpoint=(r,s)=>slot(at(c,r,r[2]-.103),[r[4],r[5]],s,0);
  const tint=col('#42413c'), n=Math.max(3,Math.ceil(L/9)), sag=Math.min(1,L*.018);
  for(const s of [-.68,0,.68]){
    const start=endpoint(a,s),end=endpoint(b,s);
    const offset=p=>[p[0],p[1]-.027,p[2]];
    let p=start;
    for(let j=1;j<=n;j++){
      const t=j/n,q=mix(start,end,t);
      q[1]-=4*sag*t*(1-t);
      c.detail.quad(p,q,offset(q),offset(p),tint);
      p=q;
    }
  }
}

function walkway(cell,w,path){
  for(let i=1;i<path.length;i++){
    const a=path[i-1], b=path[i], L=len(a,b);
    if(L<.02)continue;
    const dx=(b[1]-a[1])/L,dz=(a[0]-b[0])/L,n=Math.ceil(L/1.45);
    const c=cell(...mix(a,b,.5));
    let q=a;
    for(let j=1;j<=n;j++){
      const r=mix(a,b,j/n),side=(p,s,h=.083)=>at(c,shift(p,dx,dz,s),h);
      const t=w*.5;
      c.street.quad(side(q,-t),side(r,-t),side(r,t),side(q,t),col('#b0aca0'));
      if(j<n)c.fine.quad(side(r,-t,.09),side(r,t,.09),side(mix(r,q,.013),t,.09),
        side(mix(r,q,.013),-t,.09), col('#84847e'));
      for(const s of [-1,1]){
        const h=(j%4===2?'#bab6aa':'#c3c0b5');
        rod(c.detail,side(q,s*(t+.043),.073),side(r,s*(t+.043),.073),.091,h,.083);
      }
      q=r;
    }
  }
}

// Перепад высоты на спуске к Заводской измеряем из текущего рельефа.
// Ступени идут вниз от верхнего торца, просвет между поручнями 1,56 м.
function stairway(cell,line){
  const c=cell(...line[0]),w=1.76;
  let last;
  // Площадка на смене направления и начало следующего марша. При
  // сглаженном рельефе высота промежуточных проступей меняется вместе с ним.
  for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],d=len(p,q);
    if(d<.35)continue;
    const j=(i>1?.66:0),k=i<line.length-1?.66:0;
    const a=mix(p,q,j/d),b=mix(p,q,1-k/d);
    if(d>j+k+.15){
      const [first,end]=stairFlight(cell,a,b);
      if(last)for(const s of [.062,1.698]){
        rod(c.detail,last(s,.972),first(s,.972),.069,'#526b6e');
        rod(c.fine,last(s,.466),first(s,.466),.039,'#566e71');
      }
      last=end;
    }
    if(i===line.length-1)continue;
    const r=line[i+1],u=r[0]-p[0],v=r[1]-p[1],l=len(p,r);
    const y=c.at(...q)+.129;
    const low=shift(q,u/l,v/l,-.81);
    const f=wallFrame(shift(low,-v/l,u/l,-w*.5),shift(low,-v/l,u/l,w*.5),y);
    const after=mix(q,r,.66/len(q,r));
    const rise=Math.min(.154,Math.max(.046,(c.at(...b)-c.at(...after))*.48));
    rect(c.b,f,w*.5,w,-.366,.366+rise,0,.81,'#bdb9ae');
    rect(c.b,f,w*.5,w,-.366,.366,.81,1.62,'#bdb9ae');
    c.collision.flight(f,0,w,.81,.81,rise,rise,2);
  }
}
function stairFlight(cell,a,b){
  const c=cell(...mid([a,b]));
  const reverse=c.at(...a)<c.at(...b);
  if(reverse)[a,b]=[b,a];
  const L=len(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const count=Math.max(1,Math.ceil(L/.711)),run=L/count;
  const cross=(i,s)=>shift(mix(a,b,i/count),-dz,dx,s);
  const level=i=>Math.max(...[-.82,0,.82].map(t=>c.at(...cross(i,t))))+.104;
  let prev,first,end;
  for(let i=0;i<count;i++){
    const y=level(i),next=level(i+1),f=wallFrame(cross(i,-.88),cross(i,.88),y);
    rect(c.b,f,.88,1.76,-Math.max(.225,y-next+.09),Math.max(.225,y-next+.09),0,run+.006,
      i%3===1?'#b5afa2':'#bcb7aa');
    rect(c.fine,f,.88,1.76,-.051,.052,run-.051,run+.02,'#ddd9cb');
    c.collision.flight(f,0,1.76,run+.002,run,0,0,1);
    for(const s of [.062,1.698]){
      rod(c.detail,f.point(s,.006,0),f.point(s,next-y+.006,run),.087,'#8f8e83',.092);
      if(i%3===0||i===count-1){
        const y0=i===count-1?run:0;
        const high=f.point(s,.972,y0);
        rod(c.detail,f.point(s,-.083,y0),high,.052,'#466064');
        if(prev){
          const other=prev.point(s,.972);
          rod(c.detail,other,high,.069,'#526b6e');
          rod(c.fine,prev.point(s,.466),f.point(s,.466,y0),.039,'#566e71');
        }
      }
    }
    if(i===0)first=(s,h)=>f.point(s,h);
    if(i===count-1)end=(s,h)=>f.point(s,h,run);
    if(i%3===0)prev=f;
  }
  return reverse?[(s,h)=>end(1.76-s,h),(s,h)=>first(1.76-s,h)]:[first,end];
}

function letterbox(cell,[line,H,sign,t,label]){
  const c=cell(...line[1]),b=c.fine;
  const f=wallFrame(line[0],line[1],c.at(...line[1]));
  // Ящик и его кронштейн снаружи пропускают раскрытую внутрь створку.
  const u=f.length+.228,y=H-.35;
  const fill=['#4b7383','#55716b','#795d52','#41618a','#687075','#667c6a','#618389'][t];
  const plate=(centre,w,bottom,h,p,q,color)=>rect(b,f,centre,w,bottom,h,
    Math.min(sign*p,sign*q),Math.max(sign*p,sign*q),color);
  plate(u-.1,.531,y-.025,.052,.024,.113,iron);
  plate(u,.353,y,.327,.074,.201,fill);
  plate(u,.39,y+.29,.044,.071,.235,'#919289');
  panel(b,f,u,.276,y+.214,.033,sign*.205,shadow);
  panel(b,f,u,.25,y+.249,.011,sign*.206,light);
  panel(b,f,u+.124,.021,y+.098,.021,sign*.207,'#b3af99');
  if(label){
    const frame=sign>0?f:wallFrame(line[1],line[0],c.at(...line[1]));
    lettering(c.letters,frame,label,sign>0?u:f.length-u,y+.117,.211,.167,.091);
  }
}

function craftGate(cell){
  const c=cell(...uv(1234,1020)),f=wallFrame(uv(1233.1,1020),uv(1239.14,1020),c.at(...uv(1234,1020)));
  for(const i of [1.8,6.04])rect(c.detail,f,i,.139,-.21,2.34,-.084,.084,'#b7b5a6');
  // Слева от калитки два синих полотна, приподнятые на сварной раме.
  const blue='#2452b6',pale='#3869c7';
  for(const i of [2.865,4.977]){
    rect(c.detail,f,i,2.082,.409,1.508,-.043,.044,blue);
    for(let j=-10;j<=10;j++)panel(c.fine,f,i+j*.098,.034,.412,1.49,.048,pale);
    for(let j=-3;j<=3;j++)rect(c.fine,f,i+j*.316,.037,.037,.372,-.011,.029,'#484c49');
    rect(c.fine,f,i,2.093,.031,.063,-.014,.04,'#555855');
  }
  // Повернутая внутрь створка и красный знак у стойки справа.
  rect(c.detail,f,.037,.062,.18,1.557,-1.584,-.068,blue);
  for(let i=1;i<=14;i++)rect(c.fine,f,.037,.078,.181,1.55,-i*.1-.044,-i*.1-.012,pale);
  rect(c.detail,f,0,.085,-.24,2.66,-.048,.026,'#844f39');
  rect(c.detail,f,0,.058,1.84,1.049,-.031,.026,'#dedbd2');
  for(const y of [.62,1.52])rect(c.fine,f,1.82,.189,y,.093,.042,.094,'#754533');
  for(let j=0;j<20;j++){
    const point=i=>f.point(Math.cos(i*Math.PI/10)*.306,2.708+Math.sin(i*Math.PI/10)*.306,.063);
    c.detail.face(f.point(0,2.708,.063),point(j),point(j+1),col('#c44239'));
  }
  panel(c.detail,f,0,.483,2.644,.128,.071,'#f2e7d8');
  // Выставленные на сетке светлые листы с цветными рисунками.
  for(let i=0;i<4;i++){
    const u=-.91-i*.526;
    panel(c.fine,f,u,.42,.942,.606,.044,'#eee9d9');
    panel(c.fine,f,u,.296,1.036,.415,.049,['#b5c6cb','#d6bb94','#cbbe9d','#879b93'][i]);
    for(let j=0;j<6;j++){
      const petal=n=>f.point(u+.09*Math.cos(n*Math.PI/3),1.248+.135*Math.sin(n*Math.PI/3),.055);
      c.fine.face(f.point(u,1.21,.056),petal(j),petal(j+1),col(['#b76d49','#86784f','#468185','#d1ae5a'][i]));
    }
  }
}

export function streetDetail(cell,ground,context,plan){
  const streets=plan.streets;
  if(!streets)return;
  craftGate(cell);
  for(const p of streets.stair)stairway(cell,p);
  for(const p of streets.pollards??[])pollard(cell,p);
  for(const branch of streets.drops??[])powerDrop(cell,branch);
  // Два прямоугольных уширения на поворотах верхней дорожки.
  for(const [u,v,dx,dz] of [[1562,965,.895,-.448],[1647.82,918.79,.773,-.634]]){
    const c=cell(...uv(u,v));
    for(const sign of [-1,1]){
      const q=(s,t)=>at(c,uv(u+dx*s-dz*t*sign,v+dz*s+dx*t*sign),.093);
      c.street.quad(q(-1.64,.821),q(1.64,.821),q(1.64,1.576),q(-1.64,1.576),col('#bdb9ad'));
      rod(c.detail,q(-1.64,1.58),q(1.64,1.58),.1,'#bebcaf');
    }
  }
  for(const [w,line] of streets.walks)walkway(cell,w,line);
  for(const [p,q] of streets.wires)span(cell,p,q);
  for(const box of streets.boxes)letterbox(cell,box);
  for(const q of streets.ditches){
    const obstruction=streets.decks.filter(([w,[a,b]])=>len(a,q[0])<len(q[0],q.at(-1))+7);
    ditch(cell,q,obstruction);
  }
  for(const q of streets.decks)bridgelet(cell,q);
  for(const q of streets.school??[])schoolGate(cell,q);
  memorialWalk(cell);
  terminal(cell);
}

// Деревянные мостки на поперечных лежнях. Для твёрдых подходов вместо
// досок кладётся плита. Опора персонажа следует уклону короткими полосами.
function bridgelet(cell,[w,[a,b],paved]){
  const c=cell(...mid([a,b]));
  const L=len(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const strip=(p,s)=>shift(p,-dz,dx,s),top=p=>at(c,p,.154);
  const t=w*.49,n=paved?1:Math.max(4,Math.round(w/.195));
  for(const s of [.065,.935]){
    const p=mix(a,b,s);
    rod(c.fine,at(c,strip(p,-t-.029),.046),at(c,strip(p,t+.029),.046),.174,'#615949',.125);
  }
  for(let j=0;j<n;j++){
    const left=-t+2*t*j/n+.006,right=-t+2*t*(j+1)/n-.006;
    const stagger=paved?0:.017*Math.sin(j*7.3+a[0]);
    const p=strip(shift(a,dx,dz,stagger),left),q=strip(shift(a,dx,dz,stagger),right);
    const r=strip(shift(b,dx,dz,-stagger),right),s=strip(shift(b,dx,dz,-stagger),left);
    const color=paved?'#a9a598':['#998873','#a4957e','#8e8273','#9b8e7f','#a19682'][j%5];
    c.detail.quad(top(p),top(q),top(r),top(s),col(color));
    const edge=(A,B)=>c.fine.quad(top(A),top(B),at(c,B,.068),at(c,A,.068),col('#716659'));
    edge(p,q);edge(s,r);edge(p,s);if(j===n-1)edge(q,r);
    if(!paved){
      const u=left+(right-left)*.39;
      const nail=(t,s)=>at(c,strip(mix(a,b,t),u+s),.16);
      for(const t of [.065,.935])c.fine.quad(nail(t,-.009),nail(t,.009),
        nail(t+.01,.009),nail(t+.01,-.009),col('#504c44'));
    }
  }
  for(let i=0;i<4;i++){
    const p=mix(a,b,i/4),f=wallFrame(strip(p,-t),strip(p,t),c.at(...mix(a,b,(i+.5)/4))+.15);
    c.collision.flight(f,0,2*t,L/4+.002,L/4,0,0,1);
  }
}

// На гаревом грунте дно канавы едва заметно. Невысокие рыхлые откосы,
// тёмный ил внизу, жёсткая прошлогодняя трава и куртины по бровке.
function ditch(cell,path,obstruction){
  const c=cell(...path[0]);
  let state=Math.abs(Math.floor(path[0][0]*87+path[0][1]*132));
  const random=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
  const tones=['#81874c','#626942','#514d36','#61633e','#8a884d'].map(col);
  const blades=['#848e4a','#8e9b52','#7d8a4b','#a59f60','#6b843e','#698044','#aba257'].map(col);
  let previous;
  for(let k=1;k<path.length;k++){
    const a=path[k-1],b=path[k],L=len(a,b);
    if(L<.03)continue;
    const dx=(b[1]-a[1])/L,dz=(a[0]-b[0])/L,n=Math.ceil(L/1.33);
    for(let i=previous?1:0;i<=n;i++){
      const p=mix(a,b,i/n),width=.811+random()*.2;
      const lateral=(random()-.5)*.095;
      const q=(s,h)=>at(c,shift(p,dx,dz,s*width+lateral),h);
      const shoulder=.117+random()*.04;
      const row=[q(-.756,.012),q(-.397-random()*.1,shoulder),q(-.149,.035),
                 q(.146,.038),q(.413+random()*.103,shoulder+.011),q(.746,.013)];
      if(previous)for(let k=0;k<5;k++){
        c.detail.quad(previous[k],previous[k+1],row[k+1],row[k],tones[k].clone().multiplyScalar(.918+random()*.13));
      }
      previous=row;
      // Пятно под мостком и подход к нему оставляем открытыми.
      if(obstruction.some(([w,[a,b]])=>{
        const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+
          (p[1]-a[1])*(b[1]-a[1]))/len(a,b)**2));
        return len(p,mix(a,b,t))<w*.5+.6;
      }))continue;
      for(let t=0;t<4;t++){
        const s=(t%2===0?-1:1)*(.385+.247*random()),root=q(s,.072);
        const h=.139+random()*.293,shade=blades[Math.floor(random()*blades.length)];
        const step=(random()-.5)*.53;
        root[0]-=dz*step;root[2]+=dx*step;
        for(let j=-2;j<=2;j++){
          const angle=6.28*random(),r=.022+random()*.039;
          const blade=(d,y,drift)=>[root[0]+d*Math.cos(angle)+dx*drift,root[1]+y,root[2]+d*Math.sin(angle)+dz*drift];
          c.fine.face(blade(-r,0,.04*j),blade(r,0,.04*j),blade(.041,h*(.69+random()*.56),.127*j),shade);
        }
        if(random()<.13){
          const y=h*.81,tip=[root[0]+.022,root[1]+y,root[2]-.018];
          c.fine.face(tip,[tip[0]-.033,tip[1]-.071,tip[2]+.012],
             [tip[0]+.016,tip[1]-.074,tip[2]+.017],col('#ddcb90'));
        }
      }
    }
  }
}

function schoolGate(cell,[[a,b],h]){
  const c=cell(...a),L=len(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  // На фото у школы разноширокие створки с лучевым заполнением:
  // большой зелёный щит и калитка выцветшего охристого цвета.
  for(const [p,sign] of [[a,1],[b,-1]]){
    const gate=sign>0,green=gate?'#bca278':'#30785a';
    const lenAlong=(gate?.12:.192)*L,depth=(gate?.29:.51)*L;
    const q=shift(shift(p,-v,u,depth),u,v,lenAlong*sign);
    const pt=(d,y)=>at(c,mix(p,q,d),y);
    rod(c.detail,pt(0,-.217),pt(0,1.453),.098,'#457861');
    rod(c.detail,pt(0,1.32),pt(1,1.32),.045,green);
    rod(c.detail,pt(1,1.32),pt(1,.125),.048,green);
    rod(c.detail,pt(1,.125),pt(0,.125),.055,green);
    const corner=pt(gate?1:0,.125);
    for(let j=0;j<5;j++){
      rod(c.fine,corner,pt(gate?j/5:1-j/5,1.32),.023,green);
      if(j)rod(c.fine,corner,pt(gate?0:1,.125+.239*j),.022,green);
    }
    rod(c.fine,pt(.92,1.047),pt(.92,.17),.037,green);
  }
}

function memorialWalk(cell){
  const c=cell(...uv(1450,806));
  for(let i=0;i<13;i++){
    const a=1444.98+i*1.226,b=a+1.226;
    const q=(x,y,h=.096)=>at(c,uv(x,806+y),h);
    c.street.quad(q(a,-1.395),q(b,-1.395),q(b,1.395),q(a,1.395),col('#5c5c56'));
    for(const d of [-1.46,1.46])rod(c.detail,q(a,d,.091),q(b,d,.091),.132,'#dedbd1',.135);
    c.loose.quad(q(a,1.527,.067),q(b,1.527,.067),q(b,2.01,.064),q(a,2.01,.064),col('#b4926a'));
  }
}

function terminal(cell){
  // Павильон, скамья, урна и указатель уже построены на площадке
  // west_roads_detail. У наружной кромки сохраняется низкое ограждение.
  const c=cell(...uv(1462.3,725.47));
  for(let j=0;j<3;j++){
    const a=at(c,uv(1462.78+j*1.35,725.48),.082),b=at(c,uv(1464.11+j*1.35,725.48),.082);
    rod(c.detail,a,b,.134,'#a6a397',.164);
  }
}

// Обрезанные деревья вдоль Ф. Энгельса. Молодые ветки поднимаются
// веером по окружности среза, старая кора остаётся в нижней части ствола.
function pollard(cell,[x,z,h]){
  const c=cell(x,z),y=c.at(x,z),b=c.detail;
  const p=(r,t,v)=>[x+r*Math.cos(t)+.019*v,y+v,z+r*Math.sin(t)-.028*v];
  const phase=x*.72;
  const bark=['#635642','#6c6251','#524d43','#736852','#5f5949','#746b58','#594f41'];
  for(let i=0;i<7;i++){
    const t=phase+i*Math.PI*2/7,u=t+Math.PI*2/7;
    const radius=.153+.015*Math.sin(i+z),nextRadius=.153+.015*Math.sin((i+1)%7+z);
    const a=p(radius,t,0),top=p(.132,t,h),q=p(.132,u,h);
    b.quad(a,p(nextRadius,u,0),q,top,col(bark[i]));
    b.face(top,q,p(0,0,h),col('#aa926e'));
    rod(c.fine,p(.122,t,.48),p(.29,t,-.05),.087,bark[i]);
    if(i%2)rod(b,p(.066,t,h-.52),p(.386,t,h-.15),.112,bark[i]);
    for(let j=0;j<3;j++){
      const angle=t+.15*j,reach=.4+.32*Math.sin(2*i+j*.67)**2;
      const up=1.03+.83*Math.cos(i+j*.95)**2,root=p(.101,angle,h-.14);
      const tip=p(reach,angle,h+up);
      rod(c.fine,root,tip,.025,'#6e5f45');
      for(let k=1;k<=8;k++){
        const q=mix(root,tip,k/8),s=angle+(k%2?1.36:-1.36);
        const leaf=(r,a,z)=>[q[0]+r*Math.cos(a),q[1]+z,q[2]+r*Math.sin(a)];
        c.fine.quad(q,leaf(.092,s-.62,.052),leaf(.207,s,.129),leaf(.109,s+.62,.067),
          col(['#779749','#879c4d','#718942','#8da35b'][(i+k+j)%4]));
      }
    }
  }
}

function powerDrop(cell,[post,house]){
  const c=cell(...house);
  const pole=at(c,post,post[2]-1.67),hook=at(c,house,house[2]);
  const span=len(post,house),dx=(post[1]-house[1])/span,dz=(house[0]-post[0])/span;
  rod(c.fine,[hook[0],hook[1]-.61,hook[2]],hook,.048,iron);
  // Кронштейн стоит в 94 мм от самого угла. Два хомута крепят его
  // к стене под свесом кровли, независимо от направления подвода.
  for(const h of [-.31,-.53]){
    const start=[hook[0],hook[1]+h,hook[2]];
    rod(c.fine,start,slot(start,[dz,-dx],.106,0),.044,iron);
  }
  rod(c.fine,[hook[0],hook[1]-.08,hook[2]],[hook[0],hook[1]+.056,hook[2]],.094,'#737b72');
  for(const s of [-.036,.036]){
    let prev=slot(pole,[dx,dz],s,0);
    for(let i=1;i<=4;i++){
      const t=i*.25;
      const q=slot(mix(pole,hook,t),[dx,dz],s,-Math.min(.51,span*.021)*4*t*(1-t));
      c.fine.quad(prev,q,[q[0],q[1]-.024,q[2]],[prev[0],prev[1]-.024,prev[2]],col('#403e35'));
      prev=q;
    }
  }
}
