import { block, plane } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { solid, gable, entry, drain, metal, paint, tone, shadow, trim } from './newtown_forms.js';
import { context, pane, bench, bed, padShape, border, wreath } from './skalny_center_finish.js';
import { bush, tree } from './city_roza_site.js';
import { memorial } from './skalny_center_plan.js';
import { canteen, workshop, bakery } from './peak_center_plan.js';
import { resident, bicycle } from './peak_life_models.js';
import { building, box, stop, garageDoors, cornice, badge, heading, news, iron, ivory, oak, red, picket, lamppost, crates } from './peak_center_detail.js';

// Выход из столовой на тропу к интернату. Конечная точка общая со школьным двором.
const school=canteen.axis.uv([9435,-7581]);
export const mapRoads=[
  ['path',1.65,'',false,false,canteen.axis.ring([[7.342,-.14],[7.342,-5.25],school])]
];

function kitchenStack(c,u,v,h,r) {
  const [x,z]=c.p(u,v),b=c.b;
  shell(b,x,z,c.Y-.517,c.Y+h,r,.686*r,paint('#aa6045'),12);
  for(let y=1.396;y<h-.886;y+=1.276){
    const k=r*(1-.314*y/h)+.038;
    shell(b,x,z,c.Y+y,c.Y+y+.082,k,k,metal,12);
  }
  shell(b,x,z,c.Y+h-.407,c.Y+h+.076,.873*r,.879*r,paint('#995e43'),12);
  disc(b,x,z,c.Y+h+.08,.879*r,paint('#bc8c72'),12);
  disc(b,x,z,c.Y+h+.092,.542*r,shadow,12);
}
function dining(ctx) {
  const c=building(ctx,canteen),b=c.b,{w,d}=canteen;
  const ring=c.rect(0,w,5.6,d);
  const [back,right,front,left]=solid(c,ring,c.Y,4.665,'#e4bc7a','stone',.572,'#786657');
  gable(c,ring,c.Y,4.667,2.739,'#7e5140','#decda9',1,3.427,.378);
  const kitchen=c.rect(4.8,19.86,0,8.7);
  const [exit,side]=solid(c,kitchen,c.Y,3.546,'#d9ba8b','brick',.533);
  gable(c,kitchen,c.Y,3.55,1.477,'#677270','#e9d6b2',0,1.753,.286);
  kitchenStack(c,17.683,4.547,9.929,.51);
  for(const f of [left,right,front,back]){
    cornice(c,f,4.68);
    for(const x of [.238,f.length-.238]){
      block(b,f,x-.177,x+.177,.477,4.538,-.02,.095,trim);
      drain(c,f,x,.033,4.631,metal,.231);
    }
    plane(b,f,.01,f.length,.585,.747,.03,paint('#965842'));
  }
  for(const f of [left,right]){
    for(let j=0;j<5;j++){
      if(f===right&&j===0)continue;
      const x=1.964+3.516*j;
      pane(c,f,x,1.081,2.095,2.337,3,33+j,'hall',trim,.026,.713);
      block(b,f,x-1.207,x+1.207,3.511,3.616,.014,.173,ivory);
    }
  }
  for(const x of [2.231,5.088,10.956,13.824]){
    pane(c,front,x,1.013,2.057,2.424,3,Math.floor(x*5),'hall',ivory,0,.702);
    block(b,front,x-1.152,x+1.152,3.526,3.659,.052,.147,trim);
  }
  pane(c,back,2.378,1.145,1.468,2.106,2,67,'room');
  for(const x of [5.617,8.489,11.39,13.743])pane(c,exit,x,1.176,1.41,1.487,2,Math.floor(x),'room');
  for(const x of [1.867,6.964])pane(c,side,x,1.088,1.387,1.544,2,58,'hall');
  entry(c,exit,2.542,.282,1.53,2.19,'#546960',0,true,true);
  entry(c,side,4.367,.359,1.611,2.141,'#7e513b',0,false);
  entry(c,front,8.02,.458,1.992,2.298,'#6d4d38',0,false,true);
  for(const x of [6.459,9.581]){
    const [X,,Z]=front.point(x,0,1.365);
    shell(b,X,Z,c.Y-.274,c.Y+3.014,.146,.108,ivory,10);
    block(b,front,x-.178,x+.178,-.233,.51,1.159,1.558,paint('#965b40'));
    block(b,front,x-.185,x+.185,2.835,3.08,1.153,1.576,ivory);
    stop(c,x-.148,x+.148,24.796,25.163);
  }
  block(b,front,5.992,10.048,3.012,3.147,-.04,1.842,ivory);
  block(b,front,5.914,10.126,3.14,3.234,-.015,1.918,paint('#823f35'));
  badge(c,front,8.022,3.696,.197,'СТОЛОВАЯ',4.492,.714,'#983b2c','#fff6d7','Georgia');
  badge(c,front,6.568,2.218,.178,'МЕНЮ',.544,.213,'#f0dda5','#7d3024');
  plane(b,front,6.318,6.821,1.495,2.094,.178,ivory);
  for(let i=0;i<7;i++)plane(b,front,6.363,6.733+.035*(i%2),1.551+i*.068,1.57+i*.068,.19,iron);
  c.pad(5.438,10.585,23.5,30.817,'#c1b095',.062,1.114);
  for(const x of [2.687,13.485]){
    bed(c,x,25.526,3.296,1.166,'#c8c3ab',['#b73421','#e4ad38','#f3dfc3']);
    stop(c,x-1.649,x+1.649,24.944,26.112);
  }
  bench(c,13.323,27.064,2.196);
  stop(c,12.17,14.47,26.777,27.323);
  resident(b,c.g(13.78,27.067,.028),heading(c),'sit',12);
  resident(b,c.g(10.177,26.684,.068),heading(c,49),'miner',3);
  c.pad(-3.447,5.515,27.79,30.656,'#bdaa8c',.071,1.092);
  c.pad(-3.447,-1.238,4.7,27.851,'#bdaa8c',.054,1.137);
  const [u,v]=school;
  padShape(c,[[6.517,-.326],[8.167,-.326],[8.167,-5.407],[u+.772,v-.315],
    [u-.772,v+.315],[6.517,-5.094]],'#c1ae8f',.067,1.366);
  for(const [x,z]of [[9.486,-9.337],[6.224,-15.815],[.263,-10.632]])tree(c,c.p(x,z),1.747,7.774,'#6d873f');
  for(const [x,z]of [[3.525,-6.572],[2.531,-9.028],[1.591,-11.683],[7.974,-9.824],[6.98,-12.66],[5.382,-16.22]])
    bush(c,c.p(x,z),.678,.867,'#688145');
  c.pad(-3.425,6.65,4.051,5.587,'#bdab8f',.062,1.03);
  padShape(c,[[2.678,4.236],[4.328,4.236],[4.33,-4.621],[6.717,-4.621],
    [6.74,-6.276],[2.678,-6.276]],'#b8a684',.074,1.29);
  for(const x of [-3.789,18.591])lamppost(c,x,24.726,3.427);
  for(const [x,z]of [[-4.837,8.721],[-4.759,16.893],[19.305,17.73]])tree(c,c.p(x,z),2.115,8.947,'#628041');
  for(let i=0;i<6;i++)bush(c,c.p(-.825,7.86+i*2.73),.751,1.198,'#708648');
  picket(c,[13,-7.271],[23.74,-7.271],.999);
  picket(c,[23.74,-7.271],[23.74,9.187],.999);
  c.pad(19.747,23.427,.772,8.595,'#a99273',.068,1.29);
  for(const x of [21.962,22.862])crates(c,x,6.749,.829,.636,c.g(x,6.749,.065)[1]-c.Y,3);
}

function mill(ctx) {
  const c=building(ctx,bakery),{w,d,ring}=bakery,b=c.b;
  const [back,right,front,left]=solid(c,ring,c.Y,3.835,'#ddc49e','brick',.676,'#817260');
  gable(c,ring,c.Y,3.861,2.348,'#685a4b','#cca576',0,0,.343);
  // Кирпичный канал от печей к отдельно стоящей трубе.
  kitchenStack(c,14.822,-2.135,13.69,.807);
  box(c,14.198,15.462,-2.156,.096,-.089,1.769,'#9d6449');
  stop(c,14.04,15.631,-2.943,.056);
  for(const f of [front,left,back,right]){
    cornice(c,f,3.848,'#eddaba');
    for(const x of [.177,f.length-.177])block(b,f,x-.142,x+.142,.49,3.64,-.03,.101,paint('#b26140'));
  }
  for(const x of [1.911,5.021,8.642,11.713]){
    pane(c,front,x,1.12,1.746,1.671,2,Math.floor(34+x),'hall',ivory,.031,.672);
    block(b,front,x-1.064,x+1.064,2.832,2.957,0,.189,ivory);
  }
  for(const f of [left,right,back]) {
    const n=f===back?5:4;
    for(let j=0;j<n;j++){
      const x=(j+.5)*f.length/n;
      if(f===back&&j===1){entry(c,f,x,.394,1.465,2.054,'#784936');continue;}
      if(f===back&&j===4)continue;
      pane(c,f,x,1.531,1.324,1.252,2,9+j,'hall',trim,.046);
    }
  }
  entry(c,front,15.429,.412,1.589,2.275,'#814931',0,true,true);
  badge(c,front,9,3.287,.182,'ХЛЕБОПЕКАРНЯ',5.641,.646,'#7a4326','#fff1ca','Georgia');
  badge(c,front,13.947,2.074,.159,'ХЛЕБ',.717,.297,'#88442a');
  for(const x of [.434,17.55])drain(c,front,x,.131,3.778,metal,.224);
  // Стол под навесом, ящики и хлебные лотки.
  c.pad(1.134,14.388,11.937,16.632,'#b9ab91',.065,1.177);
  padShape(c,[[1.437,16.467],[4.143,16.467],[6.729,32.627],[4.048,32.627]],'#b59e7e',.061,1.527);
  for(const u of [6.343,11.411]){
    const [x,y,z]=c.g(u,14.757);
    beam(b,[x,y-.184,z],c.xyz(u,14.757,3.087),.137,.14,oak);
    beam(b,c.xyz(u,14.757,2.388),c.xyz(u,13.672,3.046),.124,.12,oak);
  }
  b.quad(c.xyz(6.053,12.051,3.158),c.xyz(11.762,12.051,3.158),c.xyz(11.762,15.211,2.879),c.xyz(6.053,15.211,2.879),paint('#6a6059'));
  box(c,6.042,11.781,15.157,15.238,2.746,2.91,'#784b32');
  for(const [u,v]of [[6.667,14.124],[10.974,14.123],[6.667,14.791],[10.974,14.791]])
    box(c,u-.073,u+.073,v-.066,v+.066,-.394,1.103,oak);
  box(c,6.475,11.163,14.048,14.861,1.059,1.164,'#b69068');
  for(let j=0;j<4;j++){
    const u=7.127+1.112*j;
    box(c,u-.504,u+.504,14.134,14.787,1.163,1.246,'#d6ad75');
    for(let i=0;i<4;i++){
      const x=u-.35+.239*i;
      box(c,x-.097,x+.097,14.235,14.718,1.242,1.359,'#b2602b');
      beam(b,c.xyz(x,14.271,1.376),c.xyz(x,14.675,1.376),.159,.077,paint('#d18c3e'));
    }
  }
  stop(c,6.268,11.495,13.961,14.922);
  resident(b,c.g(8.118,13.421,.065),heading(c),'woman',7);
  resident(b,c.g(9.23,15.77,.075),heading(c,188),'shopper',21);
  for(const v of [12.84,13.66])crates(c,13.317,v,.902,.644,c.g(13.317,v,.072)[1]-c.Y,2);
  for(const u of [1.144,15.513])lamppost(c,u,17.646,3.243);
  picket(c,[-2.433,16.887],[1.221,16.887],1.056,'#d8be90');
  picket(c,[13.116,16.887],[20.568,16.887],1.056,'#d8be90');
  for(const [u,v]of [[-.663,18.331],[15.846,18.981],[17.916,18.757]])bush(c,c.p(u,v),1.06,1.264,'#6d7c47');
}

function repair(ctx) {
  const c=building(ctx,workshop),{ring,w,d}=workshop;
  const [back,right,front,left]=solid(c,ring,c.Y,4.241,'#c7a790','brick',.376,'#655f57');
  gable(c,ring,c.Y,4.253,1.842,'#524f49','#c38965',0,0,.388);
  for(const f of [back,left,front,right]){
    for(const x of [.196,f.length-.196])block(c.b,f,x-.144,x+.144,-.014,4.204,-.019,.094,paint('#8b5b42'));
    plane(c.b,f,.015,f.length,3.874,4.048,.043,paint('#a96a49'));
  }
  for(const x of [2.692,7.198])garageDoors(c,front,x,3.677,3.492,'#3c5e59');
  pane(c,front,11.192,1.02,2.156,1.947,3,163,'hall');
  entry(c,front,14.217,.252,1.372,2.171,'#45655e');
  badge(c,front,12.867,3.43,.145,'МАСТЕРСКАЯ',4.344,.536,'#654239');
  for(const f of [left,right,back]){
    const n=f===back?5:3;
    for(let j=0;j<n;j++)pane(c,f,(.5+j)*f.length/n,1.937,1.779,1.403,2,j+22,'hall');
  }
  c.pad(.178,w-.314,d-.046,15.58,'#978c77',.085,1.112);
  for(const u of [7.84,9.592,11.376,13.115,14.934]){
    const [x,y,z]=c.g(u,-1.482);
    shell(c.b,x,z,y-.017,y+.861,.327,.324,paint('#674b3a'),10);
    for(const h of [.194,.643,.837])shell(c.b,x,z,y+h,y+h+.04,.347,.342,metal,10);
    disc(c.b,x,z,y+.869,.339,paint('#8c674c'),10);
  }
  stop(c,7.384,15.383,-1.857,-1.096);
  picket(c,[3.255,-3.353],[18.472,-3.353],1.487,'#8c7555',true);
  picket(c,[18.472,-3.353],[18.472,8.47],1.487,'#8c7555',true);
  for(const u of [10.217,12.754])border(c,[[u,d+.15],[u,d+2.64]],.077,.036,'#d8c5a2',.115);
  resident(c.b,c.g(10.173,11.67,.089),heading(c,82),'man',7);
}

function draughts(c,u,v) {
  const f=c.frame(u+.52,v,u-.52,v),h=c.g(u,v,.052)[1]-c.Y;
  block(c.b,f,.402,.636,h-.567,h+.754,-.117,.117,iron);
  block(c.b,f,-.03,1.065,h+.693,h+.775,-.5,.5,oak);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=.213+i*.076,z=-.304+j*.076;
    const col=(i+j)%2?paint('#794231'):paint('#f0ce94');
    const p=(a,b)=>f.point(x+a,h+.783,z+b);
    c.b.quad(p(0,0),p(.076,0),p(.076,.076),p(0,.076),col);
    if((i+j)%2&&((j<=1&&i!==3)||(j>=6&&i!==6)||(j===2&&i===3)||(j===5&&i===6))){
      const [X,Y,Z]=p(.038,.038),fig=j<4?ivory:shadow;
      shell(c.b,X,Z,Y,Y+.038,.031,.033,fig,6);
      disc(c.b,X,Z,Y+.038,.033,fig,6);
    }
  }
  for(const k of [-1,1]){
    const x=v+.938*k;
    bench(c,u,x,1.285,k===1);
    resident(c.b,c.g(u,x,.037),heading(c,k===1?180:0),'sit',k===1?6:4);
  }
  stop(c,u-.664,u+.664,v-1.201,v+1.222);
}
function grove(ctx) {
  // Поздний мемориал здесь ещё не поставлен, оставляем берёзы и проход с улицы.
  const c=context(ctx,memorial,ctx.at(...memorial.p(0,0)));
  const f=c.frame(2.151,1.216,-2.151,1.216);
  for(const x of [.347,3.961])block(c.b,f,x-.099,x+.099,-.292,3.235,-.127,.103,iron);
  news(c,f,2.151,.659,.121,4.222,2.321,'ВЕСТИ ШАХТЫ');
  block(c.b,f,-.103,4.406,3.03,3.137,-.252,.434,paint('#693e37'));
  c.pad(-2.288,2.253,1.103,7.462,'#c4b294',.055,1.312);
  c.pad(2.152,5.754,3.996,8.719,'#c4b294',.062,.968);
  c.pad(-1.17,1.174,7.413,14.997,'#baa589',.071,1.197);
  stop(c,-2.217,2.237,.937,1.508);
  draughts(c,4.197,6.278);
  avenue(c);
  for(const k of [-1,1]){
    const u=k*3.086;
    bed(c,u,10.317,2.349,.865,'#d8cfba',['#bf4033','#ecb334','#e1dad4']);
    stop(c,u-1.18,u+1.18,9.879,10.757);
    lamppost(c,u,11.833,3.477);
  }
  bench(c,-3.486,7.744,2.472);
  stop(c,-4.76,-2.196,7.493,7.989);
  bicycle(c.b,c.g(-2.627,5.728,.077),heading(c,74),2);
  resident(c.b,c.g(.586,2.962,.056),heading(c,184),'miner',13);
}
export function services(ctx) {
  dining(ctx);
  mill(ctx);
  repair(ctx);
  grove(ctx);
}

// Продольный проход вдоль Смирнова между двумя рядами посадок.
// Южный выход остаётся напротив свободной части тротуара.
function avenue(c) {
  const gravel='#bbaa8b';
  c.pad(-50.493,-6.722,-.912,1.169,gravel,.061,1.657);
  padShape(c,[[-7.08,-.931],[-5.49,-.428],[-1.115,3.207],[-2.453,4.855],[-7.068,1.128]],
    gravel,.073,1.173);
  c.pad(-31.017,-28.746,1.144,15.382,gravel,.062,1.207);
  for(const [u,v] of [[-40.24,-1],[-22.42,-1],[-16.79,1]]){
    const z=v*2.074;
    c.pad(u-2.148,u+2.148,Math.min(v,z),Math.max(v,z)+.316,gravel,.057,1.179);
    bench(c,u,z,2.682,v===1);
    stop(c,u-1.373,u+1.373,z-.27,z+.27);
  }
  for(let i=0;i<6;i++){
    for(const sign of [-1,1]){
      const u=-46.828+6.165*i+.714*sign,z=sign*(5.063+.687*Math.cos(3*i));
      const k=sign+1.736*i;
      tree(c,c.p(u,z),1.963+.263*Math.sin(k),7.322+.984*Math.cos(k),i%3===1?'#738837':'#617e43');
    }
  }
  for(let j=0;j<8;j++){
    const u=-47.107+4.627*j;
    if(Math.abs(u+30)<3)continue;
    for(const z of [10.349,-10.766])
      bush(c,c.p(u,z),1.161+.118*Math.cos(u*z),1.2+.244*Math.sin(u+z),'#6c8245');
  }
  for(const u of [-47.198,-32.119,-15.625])lamppost(c,u,-2.427,3.451);
  resident(c.b,c.g(-40.238,-2.053,.062),heading(c),'read',27);
}
