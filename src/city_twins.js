import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, metal, shadow, surface, solid, gable, frames } from './newtown_forms.js';
import { row, patch, door, stack, dish, dormer, uAt, ground } from './city_twins_elements.js';
import { miraHouse, miraAnnex, miraThree } from './city_twins_mira.js';
import { twinsYard, courtyardTrees } from './city_twins_yards.js';

// Лямино, south of the sawmill. Wall numbers refer to the original OSM
// rings. Street views from July 2013, roof plans from satellite imagery.
// [facing wall, eaves, roof rise, wall finish, roof colour, hip length, material]
const houses={
  '232948643':[3,6.15,0,'#b8ae9a','#71665c',0,'brick'], // Мира 1А
  '232948562':[1,7.37,3.16,'#bc9082','#8e9ca2',7.31], // Мира 1
  '232948635':[2,7.31,3.42,'#c78373','#624342',7.78], // Мира 2
  '232948611':[1,7.47,2.79,'#b98072','#807a70',5.64], // Мира 3
  '232948588':[2,7.33,3.38,'#be887b','#6b4739',7.76], // Мира 4
  '232948569':[2,7.37,3.25,'#b68b7d','#9da6a6',7.78], // Мира 5
  '232948601':[0,6.44,2.55,'#d6d3c8','#89837d',0], // Горького 6А
  '427242017':[1,6.51,2.66,'#e0ded2','#824839',0], // Горького 7
  '232948581':[1,6.61,2.71,'#d8d5c9','#6f635c',0], // Горького 8
  '232948644':[1,6.37,2.58,'#bc6d60','#9c4739',0], // Горького 9
  '232948600':[1,6.49,2.79,'#b56e50','#694339',5.73,'brick'], // Чехова 1
  '232948580':[3,6.46,2.62,'#c8b9a2','#664136',5.7,'brick'], // Чехова 2
  '232948604':[0,6.45,2.72,'#bfb19c','#794032',0,'brick'], // Маяковского 4
  '232948585':[1,6.47,2.49,'#e2ded2','#a5abab',0], // Маяковского 11
  '232948608':[1,6.61,2.44,'#cfbfac','#868682',5.69,'brick'], // Маяковского 15
  '232948657':[1,6.56,2.77,'#ac6448','#999893',0,'brick'] // Ломоносова 20
};
export const cityTwinsIds=new Set(Object.keys(houses));
export function cityTwinsPrepare(data){data.trees.push(...courtyardTrees);}

const weathered=paint('#685344');
function loft(c,f,eave,rise,boards){
  if(boards)c.detail(b=>{
    for(let x=.31;x<f.length-.22;x+=.243){
      const h=rise*(1-Math.abs(2*x/f.length-1));
      plane(b,f,x-.013,x+.013,eave+.006,eave+h,.015,paint('#443831'));
    }
  });
  const m=f.length*.5;
  plane(c.b,f,m-.325,m+.325,eave+.42,eave+1.42,.026,paint('#282420'));
  c.detail(b=>{
    for(const x of [m-.35,m+.35])block(b,f,x-.04,x+.04,eave+.37,eave+1.49,.01,.083,weathered);
    for(const y of [eave+.37,eave+1.44])block(b,f,m-.39,m+.39,y-.027,y+.038,.01,.1,weathered);
  });
}

function roof(c,s,ring,Y,F,front,eave,rise,col,hip,wall){
  const g=F[front],back=F[(front+2)%4],W=F[(front+1)%4].length;
  const boards=[581,604,657,644].includes(s);
  gable(c,ring,Y,eave,rise,col,boards?'#614d40':wall,front,hip,.393);
  if(!hip)for(const i of [1,3])loft(c,F[(front+i)%4],eave,rise,boards);
  // The two sides of the flue stacks do not repeat the same spacing.
  const layout={
    601:[[.145,.475,.862],[.146,.281,.587,.776,.86]],
    17:[[.18,.317,.683,.819],[.21,.782]],
    581:[[.139,.294,.654,.802],[.165,.73]],
    644:[[.141,.3,.73],[.245,.744]],
    600:[[.27,.73],[.215,.65]],
    580:[[.29,.722],[.222,.62]],
    604:[[.178,.322,.658,.7,.836],[.132,.296,.781]],
    585:[[.091,.246,.51,.62,.816,.882],[.169,.763]],
    608:[[.24,.554,.794],[.276,.711]],
    657:[[.129,.31,.37,.726,.794,.912],[.248,.688]]
  }[s];
  for(const [i,f] of [g,back].entries()){
    for(const [j,t]of layout[i].entries()){
      const distance=s===657?(j%2?3.08:4.67):s===604?2.47+(j%2)*1.04:s===585?3.87:W*(j%2?.266:.357);
      const color=s===657&&j<=2?'#ad6046':s===604?'#988775':'#d1ccbf';
      stack(c,f,t,eave,rise,W,distance,hip,color,s===657?.46:s===601?.78:.63,s===657?.88:1.12+(j%2)*.12);
    }
  }
  if(s===644||s===580||s===600)dormer(c,s===600?back:g,.507,eave,rise,W,col,2.38,1.16);
  if(s===657||s===601){
    const f=s===657?g:back,u=uAt(f,s===657?.838:.443),d=1.63,h=eave+rise*(d+.39)/(W/2+.39)+.19;
    block(c.b,f,u-.48,u+.48,h-.48,h+.7,-3.71,-d,shadow);
    block(c.b,f,u-.63,u+.63,h+.7,h+.81,-3.78,-d+.18,paint('#796757'));
    const r=s===657?.674:.41;
    beam(c.b,f.point(u,h+.78,-d-.48),f.point(u,h+.88+r,-d-.48),.084,.079,metal);
    dish(c,f,u,h+.88+r,r,-d-.16,.441);
  }
}

// The narrow kitchen windows and the wider three-pane living-room windows
// alternate differently at the four buildings around the Gorkogo junction.
function gorkogo(c,s,F,eave){
  const [east,front,west,back]=F;
  const lower=.89,upper=3.99,h=1.56;
  if(s===581){
    for(const f of F){
      surface(c.brick,f,0,f.length,3.08,eave,.014,'#a3604c');
      block(c.b,f,-.065,f.length+.065,3.025,3.118,-.01,.081,paint('#ae9d89'));
    }
    const xx=[.085,.226,.354,.499,.645,.777,.913];
    row(c,front,xx,[1.81,1.22,1.77,1.24,1.78,1.19,1.85],lower,h);
    row(c,front,xx,[-1.81,1.22,1.77,1.24,1.78,1.19,1.85],upper,h);
    row(c,back,xx,[1.42,0,-1.66,1.71,1.71,0,-1.42],lower,h);
    row(c,back,xx,[1.42,-1.19,-1.66,1.71,-1.71,1.19,-1.42],upper,h);
    for(const t of [.226,.777])door(c,back,t,'#705343','slate');
    return;
  }
  if(s===601){
    const f=F[0],b=F[2];
    const x=[.081,.193,.303,.407,.501,.599,.706,.813,.921];
    row(c,f,x,[1.05,1.96,0,1.88,1.08,1.88,0,1.96,1.05],lower,h);
    row(c,f,x,[-1.05,1.96,-1.17,1.88,1.08,-1.88,-1.17,1.96,1.05],upper,h);
    for(const t of [.303,.706])door(c,f,t,'#624738','slate',1.18);
    for(const y of [lower,upper])row(c,b,[.077,.178,.279,.325,.43,.567,.672,.723,.822,.925],
      [1.39,1.36,-.86,.86,1.4,-1.4,-.86,.86,1.36,1.39],y,h);
    patch(c,b,5.1,-.03,3.94,1.16,'#b4a18c',.016);
    dish(c,F[1],F[1].length*.414,7.39,.31);dish(c,F[1],F[1].length*.47,7.89,.33);
    return;
  }
  const xx=[.087,.238,.365,.501,.636,.762,.913];
  row(c,back,xx,[-1.81,-.98,1.79,1.06,1.8,-1,-1.82],lower,h);
  row(c,back,xx,[-1.81,-.98,1.79,1.06,1.8,1,1.82],upper,h);
  const pos=[.081,.14,.247,.316,.405,.499,.602,.684,.754,.858,.921];
  row(c,front,pos,[1.1,-.57,-1.09,0,1.32,1.34,1.4,0,-1.12,.58,-1.12],upper,h);
  row(c,front,pos,[1.1,0,0,-.55,1.32,1.34,1.4,-.56,0,.58,-1.12],lower,h);
  for(const t of [.247,.754])door(c,front,t,s===644?'#683f2f':'#604636',s===644?null:'wood',.97);
  if(s===644){
    patch(c,back,1.67,.21,4.75,1.4,'#c68171');
    patch(c,front,2.94,.39,3.17,.91,'#c08b79');
    patch(c,east,east.length*.48,.11,4.18,.84,'#aa7467');
    const p=front.point;
    c.detail(n=>beam(n,p(.11,2.98,.134),p(front.length-.11,2.98,.134),.045,.049,paint('#894535')));
  }else{
    for(const [x,y]of [[.11,3.77],[.17,3.51],[.24,3.8]])dish(c,west,uAt(west,x),y,.31);
  }
}

function chekhov(c,s,F,eave){
  const facade=F[s===600?1:3],back=F[s===600?3:1];
  for(const f of F){
    if(s===580){
      surface(c.brick,f,0,f.length,eave-.55,eave,.011,'#a65d43');
      surface(c.brick,f,f.length*.293,f.length*.706,3.97,eave-.56,.011,'#aa6148');
    }
    block(c.b,f,-.07,f.length+.07,eave-.11,eave,-.014,.085,paint('#705644'));
    if(s===600)surface(c.plaster,f,0,f.length,-.21,.89,.012,'#ddd9cc');
  }
  const t=[.109,.287,.499,.713,.891];
  for(const y of [.97,4.05]){
    row(c,facade,t,[1.26,1.39,1.1,-1.39,1.26],y,1.49,true);
    row(c,back,t,[1.26,1.39,y<2?0:1.1,1.39,-1.26],y,1.49,true);
    for(const end of [F[0],F[2]])row(c,end,[.314,.445,.555,.685],
      [1.43,.89,y<2?-.85:-.68,y<2?1.43:-1.43],y,1.49,true);
  }
  door(c,back,.5,'#654337','slate',1.18,0,.62,.129);
  if(s===600){
    dish(c,F[2],uAt(F[2],.91),3.18,.397);
    dish(c,F[3],uAt(F[3],.914),3.12,.327);
    const u=uAt(F[2],.152);
    block(c.b,F[2],u-.47,u+.47,ground(c,F[2],u)-.16,.98,.017,.518,paint('#81372e'));
  }
}

function brickBand(c,f,eave,red){
  surface(c.brick,f,0,f.length,eave-.59,eave-.22,.012,red?'#aa5436':'#a3927e');
  block(c.b,f,-.07,f.length+.07,eave-.222,eave-.122,-.01,.113,paint('#b8a98f'));
  c.detail(n=>{
    for(let i=.1;i<f.length-.13;i+=.257){
      const a=f.point(i,eave-.123,.02),b=f.point(i+.145,eave-.123,.02);
      const top=f.point(i+.068,eave+.01,.136);
      n.face(a,b,top,paint('#cabca4'));
    }
  });
}

function mayakovsky(c,s,F,eave){
  const f=F[s===604?0:1],b=F[s===604?2:3];
  if(s===604){
    for(const wall of F){
      brickBand(c,wall,eave,true);
      surface(c.plaster,wall,0,wall.length,-.24,.833,.014,'#e0ded4');
    }
    const x=[.072,.184,.268,.315,.424,.554,.671,.742,.792,.918];
    row(c,f,x,[1.42,1.39,1,.93,1.38,1.39,1.34,-.92,.96,1.32],.91);
    row(c,f,x,[-1.42,-1.39,-1,.93,1.38,1.39,1.34,-.92,-.96,1.32],3.93);
    const xx=[.076,.181,.289,.402,.499,.602,.714,.816,.921];
    row(c,b,xx,[-1.16,1.89,1.12,1.86,1.08,1.84,-1.16,1.78,1.12],3.93);
    row(c,b,xx,[1.16,1.89,0,1.86,-1.08,1.84,0,1.78,1.12],.91);
    for(const t of [.289,.714])door(c,b,t,'#643629');
    return;
  }
  if(s===585){
    const x=[.095,.228,.324,.431,.567,.674,.772,.904];
    row(c,f,x,[1.36,-1.11,-1.2,-1.91,-1.91,-1.2,-1.11,-1.36],3.94);
    row(c,f,x,[-1.36,-1.11,0,-1.91,1.91,0,-1.11,1.36],.89);
    for(const y of [.89,3.94]){
      row(c,b,x,[1.36,-1.11,1.2,-1.91,1.91,-1.2,1.11,1.36],y);
      row(c,F[2],[.244,.758],[-1.22,1.28],y);
    }
    for(const g of [F[0],F[2]])surface(c.plaster,g,0,g.length,.22,eave,.012,'#b7aa98');
    patch(c,F[2],.16,.31,4.13,3.98,'#a3927d',.02);
    for(const t of [.324,.674])door(c,f,t,'#99613f','slate',1.37);
    dish(c,f,uAt(f,.37),4.15,.381);
    c.detail(n=>beam(n,f.point(.184,3.04,.132),f.point(f.length*.79,3.04,.132),.073,.059,paint('#895e4d')));
    return;
  }
  for(const g of [F[0],F[2]]){
    const x=[.123,.293,.46,.54,.706,.875];
    row(c,g,x,[1.32,1.21,.59,-.59,-1.22,1.33],.94,1.51);
    row(c,g,x,[-1.32,-1.21,-.59,-.59,1.22,1.33],4.02,1.51);
  }
  const x=[.124,.244,.336,.43,.564,.665,.764,.878];
  row(c,f,x,[1.37,1.12,-1.21,1.82,-1.83,1.26,-1.1,-1.39],4.02);
  row(c,f,x,[1.37,0,-1.21,1.82,1.83,1.26,0,1.39],.94);
  for(const y of [.94,4.02])row(c,b,x,[1.37,-1.12,-1.21,1.82,1.83,1.26,-1.1,1.39],y);
  for(const t of [.244,.764])door(c,f,t,'#88472f','slate',1.2);
  dish(c,f,uAt(f,.19),3.83,.316);
}

function lomonosov(c,F,eave){
  const [east,f,west,b]=F;
  for(const g of F){
    brickBand(c,g,eave,false);
    surface(c.brick,g,0,g.length,.23,1.11,.013,'#b9ab94');
  }
  surface(c.brick,f,.12,f.length*.337,4.34,5.64,.017,'#d3c2ac');
  const xx=[.065,.162,.266,.366,.462,.559,.652,.749,.844,.935];
  row(c,f,xx,[1.93,1.91,1.94,1.87,1.71,1.75,1.86,1.94,1.92,-1.84],1.16,1.46,true);
  row(c,f,xx,[1.93,1.91,1.94,1.87,1.71,1.75,-1.86,-1.94,-1.92,-1.84],4.16,1.46);
  row(c,b,xx,[1.93,1.91,0,1.87,1.71,1.75,1.86,0,1.92,1.84],1.16,1.46,true);
  row(c,b,xx,[1.93,1.91,1.12,1.87,1.71,-1.75,1.86,1.12,-1.92,1.84],4.16,1.46);
  for(const g of [east,west])for(const y of [1.16,4.16])row(c,g,[.42,.574],[-.64,.625],y,1.42);
  for(const t of [.266,.749])door(c,b,t,'#64463f','slate',1.25);
  const u=east.length*.5,p=east.point;
  c.detail(n=>{
    const bottom=ground(c,east,u,.17)+.34;
    for(const x of [u-.274,u+.274])beam(n,p(x,bottom,.18),p(x,eave+.42,.18),.039,.04,metal);
    for(let h=bottom;h<eave+.42;h+=.31)beam(n,p(u-.275,h,.18),p(u+.275,h,.18),.032,.032,metal);
  });
}

// Follow the highest point on the perimeter, including the sides between
// the four corners. Each entrance takes its own threshold from the slope.
export function cityTwinsModel(c,key,ring){
  const s=Number(key.slice(-3));
  const [front,eave,rise,wall,color,hip,material='plaster']=houses[key];
  const heights=[];
  for(const f of frames(ring,0)){
    const count=Math.ceil(f.length/1.45);
    for(let i=0;i<count;i++)heights.push(ground(c,f,i*f.length/count));
  }
  const Y=Math.max(...heights)-.29;
  const base=s===600||s===604?'#cbc5b6':'#888073';
  const F=solid(c,ring,Y,eave,wall,material,.29,base,Math.min(...heights)-Y-.55);
  if(s===611)miraThree(c,ring,F,Y,eave,rise);
  else if(s===643)miraAnnex(c,ring,F,Y,eave);
  else if([562,635,588,569].includes(s))miraHouse(c,key,ring,F,Y,front,eave,rise,color);
  else{
    if([601,17,581,644].includes(s))gorkogo(c,s,F,eave);
    else if(s===580||s===600)chekhov(c,s,F,eave);
    else if(s===657)lomonosov(c,F,eave);
    else mayakovsky(c,s,F,eave);
    roof(c,s,ring,Y,F,front,eave,rise,color,hip,wall);
  }
  twinsYard(c,s,F);
}