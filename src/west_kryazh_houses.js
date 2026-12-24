// Дома Кряжа. Фасад 0 смотрит на улицу. Дверь, площадка крыльца
// и разрыв ограды задаются вместе в west_kryazh.py.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {lettering} from './old_materials.js';
import {localWing,customWing} from './west_kryazh_wings.js';
import {faces,streetWall,surrounds,projecting,doubleRoof,porchGlass,veranda16,gable,planks} from './west_kryazh_faces.js';
import {col,faceAt,foundation,skin,steps,hippedRoof,chimney,wallBase,window,label,shed} from './ne_pol_houses.js';

const slate={r:'#884939',s:'#8c8b81',w:'#afb9b8',d:'#4d4b4a',b:'#697886',g:'#306f61'};
const siding={
  // Стены, наличники и основной материал.
  logs:['#796c59','#b6d1d3','log'],timber:['#8b7961','#e5e0ca','log'],
  walnut:['#7d604b','#f0eada','log'],silver:['#aaa599','#e3e1cd','boards'],
  rust:['#a15e45','#f1e7d0','boards'],white:['#e9e3d9','#dfe7de','boards'],
  ivory:['#d8cdb7','#d6e7de','boards'],cream:['#d4bd94','#f4eee1','plaster'],
  amber:['#a77b57','#e7d8c1','log'],blue:['#7c9dad','#ece8cf','boards'],
  mint:['#9fb7aa','#f4efe6','boards'],apple:['#87a788','#efe7d8','boards'],
  ochre:['#b78155','#dfded2','boards'],pink:['#dda99c','#eee5db','boards'],
  redUpper:['#ac6049','#e3d0ae','boards'],greenUpper:['#88a778','#e4dabb','boards']
};
const iron=col('#4f514c'),chalk=col('#e8e5d9'),wood=col('#85684e'),dark=col('#4f463e');
const centre=p=>[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2];
const sideDoors={Ц1:'#624d3f',Ц3:'#477357',Ц7:'#38614c',Ц9:'#87a291',Ц11:'#6e5848',
  Ц14:'#904b35',Ц15:'#779389',Ц16:'#7d5143',Ц22:'#aa4334',Ц23:'#43614c'};

function porch(c,f,u,level,cap,tag,trim){
  const door=col(sideDoors[tag]||'#795844');
  const {landing}=steps(c,f,u,level,1.67,cap,{landing:.91,tread:.28,deck:'#756554',edge:'#a1957e'});
  const top=level+2.04;
  block(c.detail,f,u-.56,u+.56,level-.04,top+.1,-.01,.098,trim);
  skin(c.boards,f,u-.466,u+.466,level+.02,top,.107,door,1.24,1.78);
  plane(c.fine,f,u-.35,u+.35,top-.64,top-.15,.116,col('#495557'));
  plane(c.fine,f,u-.02,u+.02,top-.66,top-.13,.13,trim);
  block(c.fine,f,u+.3,u+.34,level+.84,level+1.07,.121,.18,iron);
  const w=1.02,h=top+.2;
  c.detail.quad(f.point(u-w,h+.24),f.point(u+w,h+.24),f.point(u+w,h,1.18),f.point(u-w,h,1.18),iron);
  plane(c.detail,f,u-w,u+w,h-.09,h,1.18,wood);
  for(const a of [u-.721,u+.721]){
    beam(c.detail,f.point(a,level,landing-.1),f.point(a,h,landing-.1),.087,.087,trim);
    beam(c.fine,f.point(a,h-.46,landing-.1),f.point(a,h+.09,.3),.071,.068,wood);
  }
}

// Центральная, 6. Тени между венцами, выпуски поперечных стен и один
// узкий наличник над нижними брёвнами хорошо различимы со стороны магазина.
function logRows(c,f,L,lo,hi,seams=[],warm=false){
  const grain=(warm?['#8a6650','#755547','#87624c','#927056','#83634b']:
    ['#7b7062','#6c645c','#706658','#756a5e','#81786e']).map(col);
  const n=Math.round((hi-lo)/.206),h=(hi-lo)/n;
  for(let i=0;i<n;i++){
    const y=lo+i*h;
    const p=(u,k,d)=>f.point(u,y+k*h,d);
    c.fine.quad(p(0,0,.01),p(L,0,.01),p(L,.36,.071),p(0,.36,.071),col('#463f37'));
    c.fine.quad(p(0,.36,.071),p(L,.36,.071),p(L,.72,.073),p(0,.72,.073),grain[i%5]);
    c.fine.quad(p(0,.72,.073),p(L,.72,.073),p(L,1,.01),p(0,1,.01),grain[(i+2)%5]);
    for(const u of seams){
      const d=i%2?.154:.118;
      c.fine.quad(p(u-.092,.16,d),p(u+.086,.16,d),p(u+.101,.71,d),p(u-.098,.71,d),grain[(i+1)%5]);
      c.fine.quad(p(u-.098,.71,d),p(u+.101,.71,d),p(u+.068,.95,d),p(u-.061,.95,d),dark);
    }
  }
}

function attachedYard(c,p){
  const y=c.at(...centre(p)),{bottom,hi}=foundation(c.at,p,y),f=faceAt(p,0,y);
  const L=f.length,D=faceAt(p,1,y).length;
  const eave=1.55+Math.max(.07,hi),rise=1.278;
  const top=u=>eave+rise*u/L;
  for(const i of [0,2]){
    const a=faceAt(p,i,y),A=i===0?0:-.45,B=i===0?L+.45:L;
    const h=u=>top(i===0?u:L-u);
    skin(c.log,a,A,B,bottom,1.23,0,col('#776c5e'),2.41,2.16);
    c.boards.quad(a.point(A,1.21),a.point(B,1.21),a.point(B,h(B)),a.point(A,h(A)),
      col('#665044'),[[0,0],[3,0],[3,h(B)/2],[0,h(A)/2]]);
  }
  for(const i of [1,3]){
    const a=faceAt(p,i,y);
    skin(c.boards,a,0,a.length,bottom,top(i===1?L:0),0,col('#756454'));
  }
  logRows(c,f,L+.42,.03,1.23);
  for(let u=.1;u<L+.3;u+=.178)
    plane(c.fine,f,u,u+.026,1.22,top(u)-.06,.031,dark);
  const u=L*.676;
  block(c.detail,f,u-.39,u+.39,-.06,1.97,.072,.162,dark);
  skin(c.boards,f,u-.295,u+.295,-.09,1.87,.171,col('#71655b'));
  plane(c.detail,f,u-.46,u+.46,1.91,2.02,.184,col('#938674'));
  const r=(u,d)=>f.point(u,top(u),d);
  c.slate.quad(r(-.21,.32),r(L+.47,.32),r(L+.47,-D-.22),r(-.21,-D-.22),
    col(slate.d),[[0,0],[3,0],[3,2.8],[0,2.8]]);
  beam(c.detail,r(-.21,.32),r(L+.47,.32),.079,.082,iron);
  c.collision.insert([p]);
}

function cottage(c,seed,row){
  const [tag,finish,cover,mode,count,p,[side,door,cap]]=row;
  const [paint,edge,surface]=siding[finish];
  const corner=tag==='Ц6',bankEnd=tag==='Б1',survey=faces[tag]||{};
  const wall=col(survey.wall||paint),trim=col(survey.trim||edge),roof=col(survey.roof||slate[cover]);
  const tall=finish==='greenUpper'||finish==='redUpper',timber=surface==='log';
  const y=c.at(...centre(p)),{bottom,hi}=foundation(c.at,p,y);
  const level=corner?Math.max(.166,hi+.082):Math.max(.37,hi+.21);
  const storey=survey.height??(2.72+.051*(seed%4));
  const top=level+storey*(tall?2:1),f=faceAt(p,0,y),W=f.length,D=faceAt(p,1,y).length;
  const rise=survey.rise??Math.min(3.1,(mode==='g'?W:mode==='l'?D:Math.min(W,D))*(mode==='h'?.289:.353));
  for(let i=0;i<4;i++){
    const a=faceAt(p,i,y),L=a.length,front=i===0;
    const up=level+storey;
    if(tall){
      wallBase(c,a,bottom,up,level-.07,c.brick,col('#e7e2d8'),'#766a5d',2.7);
      if(finish==='greenUpper'){
        planks(c,a,0,L,up,top,0,wall);
        skin(c.boards,a,0,L,up+.737,up+1.642,.019,col('#d2b871'));
        for(const h of [up+.712,up+1.626])plane(c.detail,a,0,L,h,h+.034,.053,col('#88763e'));
      }else{
        skin(c.brick,a,0,L,up,top,0,wall,2.48,2.27);
        for(const x of [0,L-.093])plane(c.detail,a,x,x+.093,up,top,.059,col('#ca9a56'));
      }
      plane(c.detail,a,0,L,up-.09,up+.06,.041,finish==='greenUpper'?wall:col('#8d846b'));
    }else wallBase(c,a,bottom,top,level-.07,c[surface],wall,'#74675b',timber?2.58:2.08);
    plane(c.detail,a,0,L,top-.21,top-.085,.054,col(timber?'#695748':edge));
    const shade=timber?col('#625141'):trim;
    for(const u of [0,L-.145])plane(c.detail,a,u,u+.145,level-.08,top,.06,shade);
    // В углах некоторых старых срубов видны чередующиеся торцы венцов.
    const raisedLogs=(corner&&(front||i===1))||
      (tag==='Ц7'&&(front||i===1))||(bankEnd&&i===1)||(['Ц18','К4','Б23'].includes(tag)&&front);
    if(corner&&(front||i===1)){
      logRows(c,a,L,level-.06,top-.12,front?[.08,L*.329,L-.08]:[.08,L-.08]);
      plane(c.detail,a,-.27,L+.27,top-.08,top+.025,.29,col('#a09f96'));
    }else if(raisedLogs){
      logRows(c,a,L,level-.06,top-.124,[.071,L-.071],tag!=='Б1');
    }else if(timber&&front&&tag.startsWith('Ц')){
      for(const u of [.03,L-.13]){
        for(let h=level;h<top-.25;h+=.215)
          plane(c.fine,a,u-.066,u+.176,h,h+.14,.105,col('#92795c'));
      }
    }
    if(front)streetWall(c,a,tag,level,top,L);
    if(front&&tag==='Ц3')porchGlass(c,a,level);
    if(side===i){
      if(front&&tag==='Ц16')veranda16(c,a,door,level,cap);
      else if(front&&['Ц21','Ц22','Ц23'].includes(tag))projecting(c,a,tag,door,level,cap);
      else porch(c,a,door,level,cap,tag,trim);
    }
    for(let floor=0;floor<(tall?2:1);floor++){
      const lower=tall&&!floor,measured=front?(lower?survey.lower:survey.panes):
        bankEnd&&i===1?[[.266,.87,1.26],[.571,.86,1.26]]:null;
      const atYard=lower&&((tag==='Ц21'&&i===3)||(tag==='Ц23'&&i===1));
      const n=measured?.length??(atYard?0:front?count:
        tag==='Ц6'&&i===1?3:tag==='Ц21'&&i===1?0:
        i===2?Math.min(3,Math.floor(L/3.65)):Math.min(2,Math.floor(L/3.26)));
      for(let j=0;j<n;j++){
        const spec=measured?.[j];
        let u=L*(spec?spec[0]:(j+.5)/n);
        if(corner&&i===1)u=L*[.117,.311,.525][j];
        if(tag==='Ц7'&&i===1)u=L*[.253,.563][j];
        const h=spec?.[2]??(lower?1.1:corner?1.161:1.31);
        const w=spec?.[1]??Math.min(L/n-.65,corner?.673:tag==='Ц7'?1.13:front&&timber?1.17:1.09);
        if(side===i&&!floor&&Math.abs(u-door)<(spec ? .78+w*.5 : 1.74))continue;
        const low=level+(corner?1.06:lower?.569:tag==='Ц23'?.755:h>1.53?.611:.787)+floor*storey;
        const depth=front&&tag==='Ц22'&&j===2?1.097:raisedLogs?.084:front?.033:0;
        // С дальнего ракурса остаётся тёмное стекло на месте проёма.
        plane(c.b,a,u-.49*w,u+.49*w,low+.03,low+h-.03,depth+.007,col('#485456'));
        const cut=front&&!corner&&!tall&&!['Ц7','Ц15','Ц4'].includes(tag)&&(timber||tag==='Ц9'||tag==='Ц11');
        window(c,a,u,low,w,h,seed*47+i*7+j+floor*17,
          {trim,depth,carved:cut,sashes:spec?.[3]??(w>1.35?3:2)});
        if(!front){
          if(bankEnd&&i===1)surrounds(c,a,tag,u,low,w,h,depth+.126,j,false);
          continue;
        }
        if(corner){
          const blue=col('#7b99a3');
          plane(c.fine,a,u-w/2,u+w/2,low+.74,low+.788,.177,trim);
          plane(c.fine,a,u-.465,u+.465,low+h+.061,low+h+.14,.165,blue);
        }else if(spec)surrounds(c,a,tag,u,low,w,h,depth+.126,j,floor>0);
      }
    }
    if(mode!=='h'&&(mode==='g')===(i%2===0)&&rise>1.31){
      gable(c,a,tag,top,tag==='Ц22'&&i===1?1.74:tag==='К8'&&i===1?2.39:rise,wall,trim,i);
    }
  }
  // С улицы видны номера на угловых стойках, не на дверях.
  if(/^Ц\d+$/.test(tag)&&!corner&&tag!=='Ц7'&&tag!=='Ц13'&&tag!=='Ц16'){
    label(c,f,.61,2.54,.134,tag.slice(1),.44,.292,'#355e79');
  }
  if(tag==='Ц22'||tag==='К8')doubleRoof(c,tag,y,top,rise,roof,wall,f,D);
  else hippedRoof(c,c.polygon,p,y+top,rise,roof,mode==='h'?'hip':'gable',wall,
    [f.nx,f.nz,mode==='g'?'across':'along'],{edgeFaces:true});
  const noPipe=['Ц21','Ц22','Ц23','Ц4','Б21','К14'].includes(tag);
  if(tag==='Ц7'||tag==='Ц18'||tag==='Ц1'){
    const u=tag==='Ц7'?.31:.58;
    beam(c.detail,f.point(W*u,top,-D*.55),f.point(W*u,top+rise+.365,-D*.55),.129,.129,iron);
    block(c.detail,f,W*u-.103,W*u+.103,top+rise+.245,top+rise+.35,-D*.55-.103,-D*.55+.103,dark);
  }else if(!noPipe)chimney(c,f,W*(mode==='g'?.49:bankEnd?.106:.42),top+.095,-D*(mode==='g'?.41:.493),rise+.48,
    seed%3?'#8f6755':'#9e9c8d');
  if(seed%5===2&&!noPipe&&!tag.startsWith('Ц')){
    const tip=f.point(W*.7,top+rise+.87,-D*.45);
    beam(c.fine,f.point(W*.7,top,-D*.45),tip,.033,.035,iron);
    beam(c.fine,[tip[0]-.5,tip[1],tip[2]],[tip[0]+.5,tip[1],tip[2]],.032,.033,iron);
  }
  c.collision.insert([p]);
}

// У боковых пристроев нет нескольких ворот, характерных для гаражного
// ряда. Окна и дверь смещены к уличной стороне, над ними низкий скат.
function addition(c,i,key,p,pitched=false){
  const y=c.at(...centre(p)),{bottom,hi}=foundation(c.at,p,y),t=2.51+Math.max(.08,hi);
  const wall=col(i%2?'#8d735b':'#74685a'),roof=col(slate[key]);
  const f=faceAt(p,0,y),rise=pitched?1.98:.69;
  for(let j=0;j<4;j++){
    const a=faceAt(p,j,y);
    skin(pitched?c.log:c.boards,a,0,a.length,bottom,t,0,wall);
    if(pitched&&j%2){
      const l=a.length;
      const g=(u,h)=>a.point(u,t+h,.315);
      c.boards.face(g(0,0),g(l,0),g(l/2,rise),col('#66574a'),[[0,0],[3.7,0],[1.85,1.4]]);
      for(const u of [-.29,l+.29])beam(c.detail,g(u,-.02),g(l/2,rise+.034),.115,.116,iron);
      plane(c.detail,a,0,l,t-.13,t+.04,.165,dark);
    }
    if(j===0){
      const u=a.length*.33;
      plane(c.detail,a,u-.59,u+.59,-.15,2.07,.048,dark);
      plane(c.fine,a,u-.49,u+.49,-.08,1.99,.063,wood);
      window(c,a,a.length*.69,1.02,.9,.76,i,{trim:wood});
    }
  }
  if(pitched)hippedRoof(c,c.polygon,p,y+t,rise,roof,'gable',wall,[f.nx,f.nz,'along'],{edgeFaces:true});
  else hippedRoof(c,c.polygon,p,y+t,rise,roof,'shed',wall,null,{highSide:2});
  c.collision.insert([p]);
}

// У №21 и №23 общий крытый двор. На снимке с улицы кровля доходит
// до обоих торцов. В плане оставлены раздельные контуры оснований.
function sharedYard(p,homes){
  const a=homes.find(row=>row[0]==='Ц21')[5],b=homes.find(row=>row[0]==='Ц23')[5];
  const [x,z]=p[0],dx=p[1][0]-x,dz=p[1][1]-z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
  const along=([X,Z])=>(X-x)*ux+(Z-z)*uz,depth=([X,Z])=>(X-x)*uz-(Z-z)*ux;
  const at=(u,d)=>[x+u*ux+d*uz,z+u*uz-d*ux];
  const l=along(b[1])-.065,r=along(a[0])+.065;
  const front=Math.min(depth(b[1]),depth(a[0]))-.074,back=Math.max(depth(b[2]),depth(a[3]))+.074;
  return [at(l,front),at(r,front),at(r,back),at(l,back)];
}

export function dwellings(cell,plan){
  plan.homes.forEach((row,i)=>cottage(cell(...row[5][0]),i+137,row));
  plan.other.forEach(([kind,cover,p],i)=>{
    const c=cell(...p[0]);
    if(kind==='yard23')p=sharedYard(p,plan.homes);
    if(customWing(kind))localWing(c,kind,p,slate[cover],i);
    else if(kind==='l')attachedYard(c,p);
    else if(kind==='a'||kind==='v'||(kind==='b'&&Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>10))
      addition(c,i,cover,p,kind!=='v');
    else shed(c,i+2123,kind==='G'?'garage':kind==='t'?'glass':'shed',cover,p);
  });
}

// На панораме 2013-го была открытая дверь и красная полоса вывески.
// С мая 2019-го у входа виден светлый тамбур со своим жестяным козырьком.
export function store(cell,plan){
  const p=plan.shop,v=plan.vest,c=cell(...p[0]),y=c.at(...centre(p)),f=faceAt(p,0,y);
  const t=3.58,L=f.length,front=L*.544,brown=col('#624a40'),cream=col('#ede3d1');
  const base=foundation(c.at,p,y).bottom;
  for(let i=0;i<4;i++){
    const a=faceAt(p,i,y),w=a.length;
    plane(c.b,a,0,w,base,.13,0,col('#756e61'));
    skin(c.slate,a,0,w,.12,t,.003,cream,2.94,2.26);
    skin(c.boards,a,-.05,w+.05,t-.05,t+1.25,.087,brown,2.64,2.41);
    plane(c.detail,a,0,w,t+1.19,t+1.31,.14,dark);
    for(const u of [0,w-.095])plane(c.detail,a,u,u+.095,.07,t,.048,brown);
    if(i!==0){
      for(let j=1;j<Math.floor(w/.18);j+=2)plane(c.fine,a,j*.18,j*.18+.015,.19,t,.028,col('#d1c9bb'));
    }
  }
  c.polygon(c.b,[p],y+t+1.29,col('#8d8b82'));
  const top=t+1.15,ink='#613346';
  block(c.b,f,front-1.76,front+1.76,t+.05,top,.092,.155,col('#faf1e7'));
  lettering(c.letters,f,'КРЯЖ',front-.016,t+.715,.172,3.14,.819,'#c88a83');
  lettering(c.letters,f,'КРЯЖ',front,t+.746,.191,3.14,.819,ink);
  lettering(c.letters,f,'ПРОДУКТЫ',front,t+.239,.197,1.98,.274,ink);
  const a=faceAt(v,0,y),u=a.length*.5;
  for(let i=0;i<4;i++){
    const face=faceAt(v,i,y);
    skin(i%2?c.boards:c.slate,face,0,face.length,-.22,2.58,0,col('#e7d6a6'));
    for(const r of [0,face.length-.078])plane(c.detail,face,r,r+.078,.1,2.58,.058,chalk);
  }
  for(const x of [.15,u+.58])plane(c.detail,a,x,x+.48,2.07,2.47,.033,col('#95896c'));
  block(c.detail,a,u-.584,u+.584,.105,2.32,-.033,.052,wood);
  skin(c.boards,a,u-.53,u+.53,.154,2.273,.062,col('#f5dda3'),1.7,1.96);
  block(c.fine,a,u-.435,u-.305,1.18,1.24,.08,.16,iron);
  const q=(x,d)=>a.point(x,2.58-(d-.22)*.13,d);
  c.slate.quad(q(-.19,-2.12),q(a.length+.19,-2.12),q(a.length+.19,.64),q(-.19,.64),
    col('#939995'),[[0,0],[1.25,0],[1.25,1.31],[0,1.31]]);
  plane(c.detail,a,-.19,a.length+.19,2.467,2.552,.64,brown);
  steps(c,a,u,.166,1.28,.53,{landing:.445});
  c.collision.insert([p]);c.collision.insert([v]);
}
