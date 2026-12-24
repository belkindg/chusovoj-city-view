// Верхнечусовские Городки. Мира, 11 и памятные места.
// Сопоставлены старый фронтон в карточке ДК № 24552, вид библиотеки № 24569
// и более поздний снимок с орнаментом и надписью «Городки. Начатие».
import * as THREE from 'three';
import {plane} from './architecture.js';
import {shell as cylinder,disc} from './plant.js';
import {col,window as sash,skin,label} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {at,uv,xz,mix,lift,frame,local,houseFrame,rect,rod,panel,onUV,
        cladding,footing,door,sheet,roof,downpipe,awning,
        chalk,pale,iron,black,red,burgundy,zinc,charcoal} from './west_gorodki_shapes.js';

const TAU=2*Math.PI;
const deepRed='#b22c37',rail='#31363f',silver='#c2bdb0',marble='#dfdcd0';
const line=(b,f,a,q,width,color)=>rod(b,f.point(...a),f.point(...q),width,color);
function sign(c,f,s,x,y,d,w,h,ink){
  lettering(c.letters,f,s,x,y,d,w,h,ink);
}

function clubBanner(c,f){
  const x=12.9,P=f.point;
  panel(c.b,f,x,12.66,.75,3.41,.021,'#762633');
  panel(c.detail,f,x,12.47,.8,3.29,.035,'#6c2435');
  // The rosette is clipped by the door and the board at its head.
  function weave(r,n,phase,width,fill){
    let last;
    for(let i=0;i<=20;i++){
      const a=phase+TAU*i*n/20;
      const p=[x+r*Math.cos(a),2.32+r*Math.sin(a),.058];
      if(last){
        for(let j=0;j<12;j++){
          const q=mix(last,p,(j+.5)/12);
          if(q[1]>.82&&q[1]<4.1&&Math.abs(q[0]-x)>.91)
            line(c.fine,f,mix(last,p,j/12),mix(last,p,(j+1)/12),width,fill);
        }
      }
      last=p;
    }
  }
  weave(2.86,3,0,.043,'#fbecce');
  weave(2.56,3,.158,.036,'#faf2e5');
  weave(2.19,3,0,.047,'#ede7d8');
  weave(1.68,5,.16,.051,'#d9ac66');
  for(const s of [-1,1]){
    sign(c,f,s===1?'ГОРОДКИ':'НАЧАТИЕ',x+4.53*s,2.57,.082,2.54,.55,'#f2f0e5');
    for(const j of [0,1])
      panel(c.fine,f,x+4.44*s,1.84+j*.72,1.03+j*.093,.02,.066,'#d3b9ae');
    rect(c.detail,f,x+s*6.33,.091,.7,3.56,.002,.086,chalk);
  }
  rect(c.fine,f,x,1.76,3.34,.59,.029,.082,'#e8dbaf');
  sign(c,f,'ДОМ КУЛЬТУРЫ',x,3.66,.095,1.48,.175,'#694144');
  for(const i of [-1,1]){
    const a=x+i*.519;
    c.fine.face(P(a-.24,3.39,.094),P(a+.24,3.39,.094),P(a,3.47,.094),col('#b4893d'));
  }
}

function stageRoof(c,f){
  const P=f.point;
  const front=.41,rear=-8.06;
  function gable(d) {
    const a=P(-.39,4.38,d),b=P(6.53,7.11,d),e=P(20.36,5.31,d);
    const wall='#ddd8b5';
    c.b.face(a,e,b,col(wall));
    c.b.face(a,P(20.36,4.38,d),e,col(wall));
    for(let j=0;j<108;j++){
      const u=-.31+j*.192;
      const h=u<6.53?4.38+(u+.39)*2.73/6.92:7.11-(u-6.53)*1.8/13.83;
      if(h>4.51)plane(c.fine,f,u,u+.011,4.39,h-.08,d+.018,col('#bfb997'));
    }
    rod(c.detail,a,b,.117,zinc);
    rod(c.detail,b,e,.117,zinc);
    return [a,b,e];
  }
  const [a,b,e]=gable(front),[q,r,s]=gable(rear);
  sheet(c,[a,q,r,b],'#813c37');
  sheet(c,[s,e,b,r],'#933e36');
  rod(c.detail,b,r,.112,'#887269');
  rect(c.b,f,13.1,14.19,4.05,.35,-2.46,.43,'#ddd7b8');
  rect(c.detail,f,12.9,14.65,4.57,.78,.412,.472,'#eee8d7');
  sign(c,f,'ЦЕНТР КУЛЬТУРЫ ПЕРМСКОГО КРАЯ 2023',12.9,4.956,.495,11.69,.477,'#512d44');
  for(const u of [6.28,19.53]){
    const v=u<10?'#a35838':'#447954';
    for(let i=0;i<6;i++){
      const a=TAU*i/6,b=TAU*(i+1)/6;
      c.fine.face(P(u,4.98,.501),P(u+.21*Math.cos(a),4.98+.21*Math.sin(a),.501),
        P(u+.21*Math.cos(b),4.98+.21*Math.sin(b),.501),col(i%2?v:'#c3a364'));
    }
    panel(c.fine,f,u,.44,4.69,.027,.508,v);
  }
  // Upper hall with a raised red clerestory above the long side rooms.
  rect(c.b,f,10.24,12.49,3.75,2.15,-29.4,-7.94,'#a4393b');
  roof(c,f,3.63,16.86,-29.74,-7.84,5.85,1.51,'#87483d','gable',false,'#963835');
  roof(c,f,-.34,20.37,-33.13,-7.91,3.76,1.42,'#95513f','hip',false);
}

export function culture(c,b){
  const z=houseFrame(c,b),{Y,bottom,faces}=z;
  const f=frame(Y,[1289,1207.6],[1309,1207.6]),P=f.point;
  const inset=local(f,0,-2.4);
  for(const i of [0,1,3,4])
    cladding(c,faces[i],bottom,.14,i===0?4.38:i===4?5.2:4.28,
             deepRed,'#a39b91',c.plaster);
  cladding(c,faces[2],bottom,.745,4.19,'#e4d9b5',silver,c.boards);
  clubBanner(c,inset);
  const doorX=12.9;
  door(c,inset,doorX,.75,1.87,2.43,'#787d7e',false,.045);
  footing(c,inset,doorX,.742,4.18,3.3,'#8a8179',1.45,'#a8a194');
  // A straight narrow concrete ramp next to the entrance stairs.
  for(const u of [15.07,16.09]){
    const t=P(u,.748,-1.21),q=at(c,xz(P(u,0,1.81)),.08);
    c.detail.quad(t,q,lift(q,-.2),P(u,bottom,-1.21),col('#a9a59c'));
    if(u<16) {
      const v=at(c,xz(P(16.09,0,1.81)),.08);
      c.detail.quad(t,P(16.09,.748,-1.21),v,q,col('#a7a597'));
      rod(c.detail,lift(t,.76),lift(q,.68),.036,rail);
      for(const a of [t,q])
        rod(c.detail,a,lift(a,a===t?.76:.68),.036,rail);
    }
  }
  rect(c.b,f,15.58,1.04,bottom,.74-bottom,-2.4,-1.21,silver);
  for(const i of [5,6,7]){
    const g=faces[i],end=i===6;
    cladding(c,g,bottom,.22,3.79,deepRed,'#95887c',c.plaster);
    if(!end){
      const from=i===5?0:24.8;
      panel(c.b,g,from+4,8,3.73,(i===5?1.62:.7),.005,deepRed);
    }
    if(end){
      for(const u of [2.3,5.3,15.8,18.3])
        sash(c,g,u,1.06,1.83,1.77,88+u,{trim:chalk,sashes:2});
    }else{
      // West side faces the approach from the school and the library.
      const sequence=i===7?
        [[2.3,2.45],[5.77,2.56],[9.07,2.5],[11.49,.92],[14.11,2.65],
         [21.14,2.92],[24.81,2.98],[28.11,2.13],[30.75,1.74]]:
        [[2.57,2.91],[6.64,2.81],[10.4,2.9],[15.05,2.78],
         [19.06,2.81],[23.38,2.93],[28.29,2.34]];
      for(const [u,w]of sequence)
        sash(c,g,u,1.07,w,1.77,130+i*10+u,{trim:chalk,kind:'hall',sashes:w>2.5?3:w>1?2:1});
      downpipe(c,g,.34,3.78,'#8a4e3b');
      downpipe(c,g,31.28,3.78,'#8a4e3b');
    }
  }
  const side=faces[7];
  door(c,side,17.59,.46,1.77,2.19,'#adaca4',false);
  footing(c,side,17.59,.459,2.29,2.54,black,1.19);
  awning(c,side,17.59,2.81,3.23,1.63,'#70302f');
  for(const d of [-1,1])rod(c.detail,side.point(17.59+d*1.01,.44,1.05),
      side.point(17.59+d*1.01,2.95,1.05),.046,rail);
  label(c,side,16.19,1.98,.043,'БИБЛИОТЕКА',.93,.26,'#794137');
  stageRoof(c,f);
}

function swan(c,f,u,y,d,s,wing) {
  const head=[[.08,-.015],[.18,.03],[.31,.048],[.62,.069],[.835,.072],
    [.883,.08],[.913,.104],[.982,.128],[1.035,.122],[1.087,.105],
    [1.16,.068],[1.077,.052],[.975,.051],[.755,.034],[.47,.014],
    [.25,-.002],[.176,-.041],[.094,-.066],[-.026,-.071],[-.137,-.051],
    [-.204,-.018],[-.249,.046],[-.32,.143],[-.392,.204],[-.466,.242],
    [-.523,.281],[-.565,.351],[-.626,.416],[-.691,.458],[-.65,.476],
    [-.581,.465],[-.482,.45],[-.382,.411],[-.276,.354],[-.189,.266],
    [-.148,.299],[-.115,.353],[-.023,.408],[.004,.449],[.021,.541],
    [.04,.624],[.081,.681],[.143,.713],[.202,.726],[.259,.791],
    [.314,.84],[.345,.847],[.331,.738],[.31,.642],[.317,.481],
    [.289,.388],[.232,.308],[.211,.24],[.195,.171],[.174,.108]];
  const far=[[.023,.118],[-.09,.476],[-.105,.598],[-.143,.639],
    [-.245,.756],[-.337,.874],[-.39,.9],[-.371,.811],[-.291,.582],
    [-.221,.452],[-.189,.39],[-.142,.231]];
  function stencil(path,depth,paint){
    const points=path.map(([a,b])=>new THREE.Vector2(u+s*a,y+s*b));
    const tris=THREE.ShapeUtils.triangulateShape(points,[]);
    const p=i=>f.point(points[i].x,points[i].y,depth);
    for(const [a,b,e]of tris)c.detail.face(p(a),p(b),p(e),col(paint));
    for(let i=0;i<path.length;i++)
      rod(c.fine,p(i),p((i+1)%path.length),.0085,wing?'#5f6671':'#8a8d8e');
  }
  stencil(far,d-.02,'#c7d1db');
  stencil(head,d,wing?'#f0f1ea':'#d2d8db');
  panel(c.fine,f,u+.951*s,.022,y+.091*s,.026,d+.012,rail);
  line(c.fine,f,[u+.08*s,y+.09*s,d+.013],[u-.31*s,y+.241*s,d+.013],.007,iron);
}

// Ермаковы лебеди. Силуэты и V-образная ажурная опора по фотографии
// «Уральского следопыта», август 2018, с. 45.
export function swans(c,b){
  const {Y}=houseFrame(c,b),f=frame(Y,[1310,1180],[1311,1180]),P=f.point;
  const dark='#24232a';
  const [x,z]=uv(1310,1180);
  rect(c.b,f,0,.286,-.19,.396,-.13,.13,dark);
  for(const i of [-1,1])
    rod(c.b,P(i*.045,.115),P(i*.293,.579),.084,dark,.096);
  cylinder(c.b,x,z,Y+.552,Y+.617,.497,.51,col(dark),24);
  disc(c.b,x,z,Y+.618,.514,col('#57545b'),24);
  for(let axis=0;axis<2;axis++){
    const g=axis?frame(Y,[1310,1180],[1310,1181]):f;
    for(const side of [-1,1]){
      const curve=(p,q,r,s)=>{
        const sample=t=>{const a=mix(p,q,t),b=mix(q,r,t),c=mix(r,s,t);
          const [x,y]=mix(mix(a,b,t),mix(b,c,t),t);return g.point(x*side,y,0);};
        for(let j=0;j<14;j++)rod(c.detail,sample(j/14),sample((j+1)/14),.0145,dark);
      };
      curve([.39,.62],[.681,.98],[.541,1.23],[.371,1.498]);
      curve([.371,1.498],[.21,1.91],[.52,2.09],[0,2.266]);
      curve([.337,.62],[.31,.951],[.111,1.44],[.007,2.259]);
      curve([.37,.856],[.017,.725],[.081,.919],[.171,.939]);
      curve([.074,1.559],[.337,1.625],[.212,1.753],[.372,1.815]);
      for(const [u,h,r]of [[.375,.74,.096],[.322,1.207,.187],[.472,1.553,.088],
                           [.281,1.952,.132],[.116,2.105,.092]]){
        const trace=t=>g.point(side*(u+r*(1-t*.61)*Math.cos(t*7.55)),
            h+r*(1-t*.67)*Math.sin(t*7.55),.011);
        for(let j=0;j<17;j++)rod(c.detail,trace(j/17),trace((j+1)/17),.012,dark);
      }
      for(const [u,h]of [[.204,1.12],[.42,1.473],[.113,1.804]]){
        const p=t=>g.point(u*side+.071*Math.cos(t),h+.074*Math.sin(t),.018);
        for(let j=0;j<5;j++)
          c.fine.face(g.point(u*side,h,.018),p(j*TAU/5),p((j+.49)*TAU/5),col(dark));
      }
    }
  }
  swan(c,f,.159,2.551,-.062,.776,false);
  swan(c,f,0,2.275,.045,.896,true);
}


function star(c,f,u,y,d,r,paint){
  const P=f.point;
  const a=(i,z)=>P(u+r*(i%2?.407:1)*Math.sin(i*Math.PI/5),
    y+r*(i%2?.407:1)*Math.cos(i*Math.PI/5),z);
  for(let i=0;i<10;i++){
    const fill=col(paint).clone().multiplyScalar(i%2?.72:1.16);
    c.b.face(P(u,y,d+.196),a(i,d+.033),a(i+1,d+.033),fill);
    c.b.quad(a(i,d),a(i+1,d),a(i+1,d+.033),a(i,d+.033),col('#722727'));
    c.b.face(P(u,y,d),a(i,d),a(i+1,d),col('#823330'));
    rod(c.detail,a(i,d+.042),a(i+1,d+.042),.026,'#e1af6a');
  }
}

function garland(c,f,u,y,d,r){
  const P=f.point;
  for(let j=0;j<14;j++){
    const a=j*TAU/14,l=r*(.7+.267*Math.sin(j*1.6)**2);
    const x=u+l*Math.cos(a),h=y+l*Math.sin(a);
    const p=P(x,h,d+.049);
    rod(c.fine,P(u,y-.29,d+.003),p,.018,'#355635');
    const colors=['#b22931','#f1d5ae','#c64b68','#99262c','#e5a2ae'];
    for(let z=0;z<5;z++){
      const corner=t=>P(x+.057*Math.sin(t),h+.055*Math.cos(t),d+.066);
      c.detail.face(p,corner(z*TAU/5),corner((z+1)*TAU/5),col(colors[(j+z%2)%5]));
    }
  }
}

export function memorial(c,b){
  const {Y}=houseFrame(c,b);
  const f=frame(Y,[1464,806],[1464,805]),P=f.point;
  const stone='#4d4c4f';
  // The memorial is a narrow upright slab, separate from its wide plinth.
  rect(c.b,f,0,3.34,-.28,.694,-1.18,1.23,stone);
  rect(c.b,f,0,3.43,.411,.107,-1.23,1.28,'#69686b');
  rect(c.detail,f,0,2.84,.51,.076,.24,1.14,'#999791');
  rect(c.detail,f,0,1.74,.019,.215,1.21,1.55,stone);
  rect(c.detail,f,0,1.86,.228,.066,1.19,1.59,'#7a7878');
  for(const u of [-1.09,-.54,0,.54,1.09])
    panel(c.fine,f,u,.012,.031,.372,1.235,'#24252b');
  rect(c.b,f,0,1.85,.501,4.055,-.226,.073,'#e6e5dc');
  rect(c.b,f,0,1.88,4.52,.051,-.238,.084,'#d9d9ce');
  star(c,f,.626,5.154,.065,.713,'#bd3b36');
  rect(c.detail,f,.561,.969,4.269,.43,.071,.17,black);
  sign(c,f,'1941-1945',.561,4.486,.189,.849,.242,'#f6e5bc');
  for(const y of [2.51,3.129]){
    rect(c.detail,f,0,1.526,y,.596,.074,.121,'#34383b');
    // Fine lines reproduce the densely inscribed plaques from a distance.
    // No personal names are inferred from unreadable lettering.
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.367;
      for(let k=0;k<13;k++){
        const w=.217+.09*Math.sin(j*134+k*43+y)**2;
        panel(c.fine,f,u+.14-w/2,w,y+.047+k*.038,.016,.126,'#c3beb0');
      }
    }
    for(const u of [-.71,.71])for(const a of [.046,.551])
      panel(c.fine,f,u,.024,y+a,.021,.132,pale);
  }
  rect(c.detail,f,0,.637,1.077,.908,.076,.127,'#3d3e41');
  const inscription=['ВЕЧНАЯ','СЛАВА','ЗЕМЛЯКАМ','ПАВШИМ','В БОЯХ','ЗА НАШУ','РОДИНУ'];
  for(const [i,s]of inscription.entries())
    sign(c,f,s,0,1.893-.118*i,.146,s.length*.057,.074,'#efe9d7');
  for(const u of [-.82,.804])star(c,f,u,.938,.193,.341,'#a93c32');
  for(const [j,u]of [-1.1,-.63,-.19,.12,.66,1.06].entries()){
    garland(c,f,u,.787+.075*Math.sin(j),.56+.18*Math.cos(j),.16+.039*j%3);
    const a=P(u,.592,.75);
    rod(c.detail,a,P(u+.038,.75,.65),.12,'#426140');
  }
  // Three-sided open railing and tiled surround.
  const square=[[-1.62,3.52],[-2.97,3.52],[-2.97,-2.74],[2.97,-2.74],
    [2.97,3.52],[1.62,3.52]];
  const ground=(u,d,h)=>at(c,xz(P(u,0,d)),h);
  for(let i=1;i<square.length;i++){
    const a=square[i-1],q=square[i],n=Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])/2.12);
    for(let j=0;j<n;j++){
      const o=mix(a,q,j/n),r=mix(a,q,(j+1)/n);
      rod(c.detail,ground(...o,-.09),ground(...o,.813),.076,rail);
      for(const y of [.12,.638])rod(c.detail,ground(...o,y),ground(...r,y),.033,rail);
      for(const t of [.33,.66]){
        const p=mix(o,r,t);
        rod(c.fine,ground(...p,.119),ground(...p,.634),.021,rail);
      }
    }
  }
  rod(c.detail,ground(1.62,3.52,-.09),ground(1.62,3.52,.813),.074,rail);
  for(let i=-5;i<=5;i++){
    const t=i*.553;
    for(let j=-5;j<6;j++){
      rod(c.fine,ground(t,j*.548,.044),ground(t,(j+1)*.548,.044),.014,'#8c8981',.013);
      rod(c.fine,ground(j*.548,t,.044),ground((j+1)*.548,t,.044),.014,'#8c8981',.013);
    }
  }
}

function bed(c,u,v,w,h,round=false){
  const p=(i,d)=>onUV(c,u+Math.cos(i)*w*.5,v+Math.sin(i)*h*.5,d);
  const stone='#c8c4b2';
  const edges=round?Array.from({length:24},(_,i)=>p(i*TAU/24,.133)):
    [[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>onUV(c,u+a*w/2,v+b*h/2,.134));
  for(let i=0;i<edges.length;i++)
    rod(c.detail,edges[i],edges[(i+1)%edges.length],.149,stone,.228);
  const leaves=['#7e953f','#658139','#819640'],blooms=['#b74254','#e6ad3c','#e8c8bf','#ab3143'];
  const n=round?14:Math.round(w*h*.31);
  for(let j=0;j<n;j++){
    const x=round?Math.cos(TAU*j/n)*w*.403:((j*.618)%1-.5)*(w-.8);
    const y=round?Math.sin(TAU*j/n)*h*.403:((j*.429)%1-.5)*(h-.72);
    const a=onUV(c,u+x,v+y,.117),b=lift(a,.167+.142*Math.sin(j*.61)**2),r=.16;
    for(const k of [0,2]){
      const q=[...a],z=[...a];q[k]-=r;z[k]+=r;
      c.fine.face(q,z,b,col(leaves[j%3]));
      q[1]=z[1]=b[1]-.082;
      c.fine.face(q,z,lift(b,.063),col(blooms[j%4]));
    }
  }
}

export function squares(cell){
  const c=cell(...uv(1310,1180));
  for(const [y,n]of [[1169.7,3.3],[1180,10.8],[1189.8,2.9],[1196.4,3]])
    bed(c,1310,y,8.4,n);
  bed(c,1323,1185,7.32,7.32,true);
  // The short return wall immediately north of the memorial is visible
  // on the older aerial as well as in the contemporary summer view.
  const a=cell(...uv(1462,785));
  const p=[[1460.75,780.9],[1462.59,780.9],[1462.59,789.2],[1460.75,789.2]];
  for(let i=1;i<p.length;i++){
    const l=onUV(a,...p[i-1],.477),r=onUV(a,...p[i],.477);
    rod(a.b,l,r,.356,'#958d7d',.976);
    rod(a.detail,lift(l,.54),lift(r,.54),.402,'#d1cdbc',.117);
  }
  for(let v=779;v<793;v+=2){
    const l=onUV(a,1445,v,.046),r=onUV(a,1462,v,.046);
    rod(a.fine,l,r,.016,'#8d887b',.013);
  }
  for(let u=1446;u<1462;u+=2)
    rod(a.fine,onUV(a,u,778,.047),onUV(a,u,792.7,.047),.017,'#8d887b',.013);
  const pole=onUV(a,1446.55,811.9,-.11),head=lift(pole,7.4);
  rod(a.b,pole,head,.132,zinc);
  for(const s of [-1,1]){
    const arm=t=>{const q=uv(1446.55,811.9+s*1.83*t);return [q[0],
      head[1]+1.01*(1-(1-t)**2),q[1]];};
    for(let i=0;i<7;i++)rod(a.detail,arm(i/7),arm((i+1)/7),.064,iron);
    rod(a.detail,arm(.78),arm(1.17),.237,charcoal,.111);
  }
}
