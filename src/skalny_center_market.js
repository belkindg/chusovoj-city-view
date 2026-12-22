import { block, plane } from './architecture.js';
import { parkedCar } from './newtown_parking_cars.js';
import { beam } from './plant.js';
import { drain, entry, gable, metal, paint, shadow, solid, tone, trim } from './newtown_forms.js';
import { shop, marketDoor } from './skalny_center_plan.js';
import { border, context, padShape, pane, sign, wreath } from './skalny_center_finish.js';

const green=paint('#3e7a47'),red=paint('#b83a31'),white=paint('#f4efdd'),zinc=paint('#a6aaaa');
const sheet=paint('#b04d42');

function parking(c) {
  c.pad(1.09,32.6,21.59,23.21,'#b6b1a6',.061,1.45);
  c.pad(-5.05,4.39,14.97,23.24,'#8a8275',.046,2.2);
  c.pad(32.45,36.99,5.29,23.29,'#a8a397',.052,2.1);
  c.pad(28.22,32.56,15.23,21.69,'#a39b8f',.051,1.74);
  c.pad(3.01,5.955,15.41,21.7,'#aaa291',.053,1.71);
  padShape(c,[[-13.27,23.16],[37.12,23.16],[38.38,33.82],[-13.96,31.51]],'#817d75',.042,2);
  padShape(c,[[35.74,23.21],[40.88,23.18],[39.33,32.39],[35.74,32.97]],'#817d75',.046,1.83);
  for(const [a,b] of [[1.11,7.98],[12.68,31.85]])
    border(c,[[a,23.191],[b,23.191]],.128,.148,'#c2bcae',.096);
  for(const x of [1.446,4.085,6.761,13.584,16.214,18.847,21.482,24.12,26.759,29.39]) {
    c.pad(x,x+.112,23.36,27.064,'#ccc6ac',.067,.88);
    border(c,[[x+.471,23.525],[x+1.877,23.525]],.15,.161,'#aaa698',.097);
  }
  // У понижения бордюра сохраняем свободное место от дверей к Смирнова.
  for(let j=0;j<7;j++)c.pad(9.102,11.84,23.48+j*.549,23.72+j*.549,j%2?'#cac5ac':'#d7c191',.067,.96);
  // На снимке машины в двух местах. Модели и оттенки примерные.
  for(const [u,v,heading,type,colour] of [[5.41,25.124,144.2,'compact','#cecec7'],[17.53,25.384,323.5,'vaz2109','#65453c']]){
    parkedCar(c,[...shop.p(u,v),heading,type,colour],(x,z)=>c.at(x,z)+.043);
  }
  for(const x of [7.998,12.72]){
    const a=c.g(x,22.918,.074),b=c.g(x,22.918,.815);
    beam(c.b,a,b,.112,.112,green);
    beam(c.b,c.g(x,22.918,.597),c.g(x,22.918,.703),.116,.117,white);
  }
}

function brand(c,f) {
  block(c.b,f,-.073,f.length+.074,2.834,3.662,-.091,.142,red);
  block(c.b,f,-.089,f.length+.088,2.735,2.833,.069,.176,green);
  block(c.b,f,-.099,f.length+.097,3.64,3.753,.038,.202,white);
  const x=9.21;
  sign(c,f,x,3.249,.163,'Пятёрочка',5.42,.777,'#b83a31','#fff9e9');
  wreath(c,f,x+3.319,3.214,.211,.627,20,white);
  wreath(c,f,x+3.319,3.214,.225,.552,20,red);
  sign(c,f,x+3.34,3.189,.241,'5',.653,.721,'#b83a31','#fff8e6');
  c.b.quad(f.point(x+3.302,3.842,.267),f.point(x+3.196,4.008,.267),f.point(x+2.814,4.121,.267),
    f.point(x+2.951,3.908,.267),green);
}
function entryDoors(c,f) {
  const x=28.2-marketDoor;
  block(c.b,f,x-2.047,x+2.047,.029,2.711,-.086,.094,metal);
  for(const u of [x-1.447,x-.482,x+.482,x+1.447]){
    pane(c,f,u,.131,.958,2.412,1,Math.floor(u*23),'shop',zinc,.119,.81);
    plane(c.b,f,u-.412,u+.412,.837,.947,.253,red);
    plane(c.b,f,u-.411,u+.411,.963,.998,.255,trim);
    plane(c.b,f,u-.41,u+.408,.257,.293,.253,white);
  }
  block(c.b,f,x-.51,x+.51,2.366,2.498,.193,.326,shadow);
  block(c.b,f,x-.12,x+.12,2.368,2.459,.308,.368,metal);
  block(c.b,f,x-2.252,x+2.252,2.544,2.686,-.129,1.526,metal);
  block(c.b,f,x-2.273,x+2.273,2.646,2.831,1.468,1.566,red);
  block(c.b,f,x-2.146,x+2.146,-.145,.096,-.131,1.453,paint('#b2ada3'));
  for(const s of [-1,1]) {
    const u=x+2.122*s;
    beam(c.b,f.point(u,.079,1.359),f.point(u,2.559,1.359),.079,.085,metal);
    beam(c.b,f.point(u,1.97,1.357),f.point(u,2.525,.641),.063,.064,metal);
  }
  const panel=x-2.422;
  block(c.b,f,panel-.272,panel+.272,1.12,1.896,.057,.116,red);
  for(let i=0;i<5;i++)plane(c.b,f,panel-.177,panel+.178,1.225+i*.091,1.246+i*.091,.136,trim);
}
export function market(ctx){
  const c=context(ctx,shop,ctx.at(...shop.p(11,15)));
  const core=c.rect(0,32.45,0,15.464),porch=c.rect(5.91,28.2,15.36,21.684);
  const main=solid(c,core,c.Y,3.896,'#d2cab5','brick',.47,'#7e7169');
  const ext=solid(c,porch,c.Y,3.776,'#dbd8c7','brick',.44,'#7c746a');
  gable(c,core,c.Y,3.896,2.125,sheet,'#d7c9b8',0,2.689,.295);
  // Скат над выступающей торговой частью примыкает к несущей крыше.
  const p=ext[2].point,w=ext[2].length;
  const a=p(-.31,3.771,.342),b=p(w+.31,3.771,.342),q=p(.027,4.598,-9.272),r=p(w-.03,4.598,-9.272);
  c.b.quad(a,b,r,q,tone(sheet,.89));
  c.b.face(p(-.03,3.774,-6.448),a,q,paint('#b5a08a'));
  c.b.face(p(w+.03,3.774,-6.448),b,r,paint('#b5a08a'));
  c.detail(n=>{
    for(let j=.23;j<w;j+=.292)beam(n,p(j,3.779,.347),p(j,4.624,-9.24),.028,.037,tone(sheet,.658));
  });
  for(let i=0;i<5;i++)pane(c,ext[2],1.859+i*2.734,.622,2.474,1.986,2,39+i,'shop',metal);
  for(const f of [ext[1],ext[3]])for(let j=0;j<2;j++)pane(c,f,1.57+j*3.01,.676,2.384,1.925,2,j+100,'shop',metal);
  for(const f of [main[1],main[3]]) {
    for(const u of [3.376,6.86,10.21,13.44])pane(c,f,u,1.521,1.854,1.222,2,6,'hall',zinc);
    block(c.b,f,-.056,f.length+.055,3.091,3.261,.019,.067,green);
    drain(c,f,.313,.031,3.91);
  }
  for(const u of [9.96,13.104,16.218,19.375])pane(c,main[0],u,1.838,1.751,.889,2,59,'hall');
  entry(c,main[0],5.398,.182,1.424,2.281,'#6e786e');
  block(c.b,main[0],24.62,28.82,.059,3.103,.025,.118,shadow);
  block(c.b,main[0],24.794,28.652,.223,2.914,.121,.193,paint('#8d9898'));
  for(let i=0;i<8;i++)plane(c.b,main[0],24.802,28.62,.29+i*.332,.32+i*.332,.205,metal);
  block(c.b,main[0],24.312,29.09,3.114,3.324,.027,2.019,metal);
  entryDoors(c,ext[2]);brand(c,ext[2]);
  parking(c);
}
