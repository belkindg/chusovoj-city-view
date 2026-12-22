// База торга. Индивидуальные корпуса вдоль Клубной с адресами по Вильвенской.
// Привязка дворов, номера панорам и степень подтверждения отдельных фасадов
// сохранены в .build/dec18-fox/baseyard.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {wire} from './plant_power.js';
import {solid,flat,levels,light,plaque,drain,paint,tone,mix,metal,trim,shadow} from './newtown_forms.js';
import {apron,car,bay,awning,pitched,ribs,stack,point,rectangle,rel,cooler,cobalt,at} from './fox_base_forms.js';
import {delta,hangar} from './fox_base_trade.js';
export {foxBaseSite} from './fox_base_site.js';

const objects={
  '230987196':delta,       // Вильвенская, 67А
  '230987200':hangar,      // 68
  '230987201':northCourt,  // 67Г
  '230987197':redHall,     // 67Б
  '230987204':backShop,    // 67В
  '230987195':longStore,
  '230987206':workshop,    // 66
  '230987198':substation,
  '230987199':oldBase,
  '230987203':store65,
  '230987205':threeBays,
  '230987202':eastStore
};
export const foxBaseIds=new Set(Object.keys(objects));
export function foxBaseModel(c,key,r) { objects[key](c,r); }

const ivory='#ded9c6',gray='#b6b4aa',tin='#a5adb1',graphite='#53585e',slate='#536b7a',brick='#ad5446';
const grade=(c,r)=>levels(c.at,r).hi-.137;
const border=(c,f,h,col)=>block(c.b,f,-.041,f.length+.041,h-.15,h+.026,-.02,.139,paint(col));
function clerestory(c,f,y,num,w=1.69) {
  for(let j=0;j<num;j++)light(c,f,(j+.5)*f.length/num,y,w,1.06,2,3*j,trim);
}
function panels(c,f,h,w,fill) {
  const total=Math.round(f.length/w);
  for(let i=0;i<=total;i++){
    const u=i*f.length/total;
    block(c.b,f,u-.108,u+.108,.16,h,-.042,.025,paint(fill));
  }
}
function smallBlock(c,r,h,fill,colour,side=0) {
  const Y=grade(c,r);
  const walls=solid(c,r,Y,h,fill,'plaster',.29,'#797363');
  pitched(c,r.slice(side).concat(r.slice(0,side)),Y,h,.83,colour,fill);
  c.collision.insert([r]);
  return walls;
}
function redHall(c,r) {
  const Y=grade(c,r),h=5.7;
  const [north,east,south,west]=solid(c,r,Y,h,ivory,'plaster',.21,'#626561');
  pitched(c,r,Y,h,1.65,'#a84234',ivory,1,1.55);
  for(const f of [west,east]){
    panels(c,f,h,6.3,'#c4bdb0');
    clerestory(c,f,4.21,11,2.46);
    border(c,f,h,'#833a31');
    for(const t of [.01,.48,.985])drain(c,f,f.length*t,.1,h);
  }
  for(const f of [south,north]){
    bay(c,f,f.length*.47,4.55,4.15,'#375c7a');
    bay(c,f,f.length-.985,1.22,2.18,slate);
    light(c,f,1.91,3.25,2.09,1.12,2,3);
  }
}
function northCourt(c,r){
  redHall(c,r);
  apron(c,[[-1918.5,-1365.8],[-1913.5,-1405.6],[-1894.5,-1459],[-1878,-1495.5],[-1868.6,-1533.7],
    [-1745.3,-1520],[-1768.2,-1394.5],[-1816.4,-1395],[-1846.6,-1405],[-1902,-1407.3],[-1910,-1365.5]],'#a09b8e');
  const f=wallFrame(r[3],r[0],grade(c,r));
  for(const [x,z,w,h] of [[-1889,-1450,5.75,12.1],[-1882,-1468,8.4,6.1],[-1879,-1448,6.32,8.48]]){
    const g=wallFrame([x,z],[x+w,z+w*.26],0);
    const ring=rectangle(g,0,w,-h,0),Y=grade(c,ring);
    const walls=solid(c,ring,Y,2.89,'#a5abb0','plaster',.18);
    flat(c,ring,Y,2.89,'#366392',cobalt,.084);
    c.collision.insert([ring]);
    light(c,walls[1],h/2,.96,1.43,1.2,2,1);
    bay(c,walls[2],1.36,1.05,2.1,cobalt);
  }
  for(let i=0;i<8;i++) stack(c,f,9+i*7.21,5.8,3.89,8+i%4,i%3===2);
  for(let j=0;j<5;j++) stack(c,f,34.7+j*6.3,14.2,4.73,8,false);
  for(let j=0;j<3;j++)car(c,-1907+j*.4,-1386-j*3.12,98,j+1);
}
function backShop(c,r){
  const Y=grade(c,r),h=6.48,body=[r[0],r[1],r[2],r[7]];
  const [north,east,south,west]=solid(c,body,Y,h,'#cecbbc','plaster',.33,'#7d7c73');
  pitched(c,[r[1],r[2],r[7],r[0]],Y,h,1.93,'#838b96',gray,1,1.69);
  for(const f of [north,south]){
    clerestory(c,f,4.81,8,2.32);border(c,f,h,slate);
    for(const t of [.01,.53,.99])drain(c,f,t*f.length,0,h);
  }
  bay(c,south,36,5.1,4.1,'#687887',true);
  for(const f of [west,east])bay(c,f,f.length*.45,4.72,4.34,'#625f59');
  const vestibule=[r[6],r[3],r[4],r[5]],fs=solid(c,vestibule,Y,3.77,'#bcb7a4','stone',.25);
  flat(c,vestibule,Y,3.77,'#918b85',metal,.094);
  bay(c,fs[2],6.4,3.38,3.01,slate);
  light(c,fs[2],12,1.22,1.84,1.21,2,0);
}

function longStore(c,r){
  // The white west gable with three blue doorways is seen over the car park.
  const Y=grade(c,r),f=wallFrame(r[2],r[3],Y),p=(x,z)=>point(f,x,-z);
  const a=[r[2],r[3],r[4],r[5],r[0],r[1]],h=6.21;
  const left=solid(c,a,Y,h,ivory,'plaster',.29);
  const west=left[5],south=left[4];
  pitched(c,[r[1],r[2],p(37.5,0),r[0]],Y,h,2.78,tin,ivory);
  for(const w of [west,south,left[0]]){
    plane(c.b,w,0,w.length,.22,1.65,.021,paint(cobalt));
    border(c,w,h,slate);
    for(const t of [.01,.99])drain(c,w,w.length*t,.01,h);
  }
  for(const [u,w]of [[8.21,6.05],[21.3,8.95],[35.4,6.38]])bay(c,west,u,w,4.75,cobalt);
  for(let x=1.31;x<west.length;x+=10.26) {
    if(x>15&&x<26)continue;
    block(c.b,west,x,x+.24,4.89,5.19,.02,.45,metal);
  }
  for(const j of [0,1,2,3,4,5,6]) {
    const u=2.19+j*5.39;
    light(c,south,u,3.84,2.14,1.27,2,j,trim);
    if(j%3===0)cooler(c,south,u,2.84);
  }
  bay(c,south,4.68,1.45,2.27,'#395b75');
  const yardWing=rectangle(south,13.1,26.52,0,20.64);
  const doors=smallBlock(c,yardWing,3.72,'#c9c7b9','#315e96');
  bay(c,doors[0],5.3,3.6,3.28,cobalt);
  light(c,doors[0],10.6,1.25,1.46,1.08,2,1);
  // Rectangular end of the larger gray span, with a shallow northern offset.
  const main=[p(37.51,6.15),r[9],r[11],r[0]];
  const L=5.62,grey=solid(c,main,Y,L,'#b4afa3','stone',.33);
  pitched(c,[main[1],main[2],main[3],main[0]],Y,L,1.14,graphite,'#b5b1a0',1,3.5);
  const ext=[r[6],r[7],r[8],p(38.29,6.15)],extF=solid(c,ext,Y,5.01,gray,'stone',.27);
  flat(c,ext,Y,5.01,graphite);
  clerestory(c,extF[0],2.61,6);
  for(const side of [grey[0],grey[2]]){
    panels(c,side,L,6.09,'#c4bdb2');
    border(c,side,L,'#7a7972');
    for(const t of [.007,.495,.989])drain(c,side,side.length*t,.1,L);
  }
  for(const t of [7.8,15.55,31.45])light(c,grey[2],t,3.04,1.37,1.52,2,1);
  for(const u of [5.47,14.62,30.34])bay(c,grey[1],u,4.48,3.78,'#726b5e');
  for(const u of [55.6,64.8])bay(c,grey[2],u,4.83,3.67,'#675746');
  awning(c,grey[2],51.9,72.98,4.49,5.04,'#7e8583');
  for(const t of [52.98,54.8,59.3,62.22,67.8,70.62])stack(c,grey[2],t,2.47,1.66,9+Math.floor(t)%5);
  stack(c,grey[2],49.3,2.81,3.44,6);
  const out=[[-1735.7,-1317.2],[-1714.7,-1315.3],[-1715.8,-1302.68],[-1736.9,-1304.6]];
  const o=smallBlock(c,out,6.13,'#d6d1c9','#a6aaab',1);
  for(const side of [o[2],o[3]])for(const y of [1.06,3.97])clerestory(c,side,y,side===o[2]?4:2,1.32);
  bay(c,o[0],3.2,1.48,2.32,slate);
  apron(c,[[-1856,-1384],[-1848,-1407.5],[-1811,-1399],[-1798,-1387.2],[-1808,-1348.7],[-1846.8,-1351.5]],'#a7a194');
  apron(c,[[-1801,-1351.3],[-1711,-1340.2],[-1716,-1302.7],[-1777,-1296.3],[-1803,-1311.6]],'#ab9f88');
  apron(c,[[-1761,-1312],[-1752,-1316],[-1747.8,-1294.8],[-1742.8,-1282.8],[-1756.6,-1281.5]],'#877d6d',.126);
}
function workshop(c,r) {
  const Y=grade(c,r),f=wallFrame(r[8],r[0],Y),p=(x,z)=>point(f,x,-z);
  const h=5.59,main=[p(0,6.14),p(34.9,6.14),r[6],r[7]];
  const [north,east,south,west]=solid(c,main,Y,h,'#bdb8ac','brick',.25);
  pitched(c,[main[1],main[2],main[3],main[0]],Y,h,.92,'#584c45','#a69786',2,2.64);
  const root=[r[8],r[0],r[1],main[0]],back=solid(c,root,Y,4.95,'#9e9581','brick',.18);
  flat(c,root,Y,4.95,'#6f6a64');bay(c,back[0],14.2,3.8,3.68,'#585c5b');
  const shed=[p(34.9,6.14),r[3],r[4],r[5]],small=solid(c,shed,Y,3.56,'#b9b5a9','stone',.25);
  flat(c,shed,Y,3.56,'#4876ad',cobalt,.078);bay(c,small[2],3.14,2.96,2.8,'#425975');
  for(const side of [west,south]){
    border(c,side,h,'#574a43');panels(c,side,h,6,'#aba28f');
    for(let i=0;i<5;i++){
      const u=(i+.5)*side.length/5;
      block(c.b,side,u-1.72,u+1.72,3.11,4.81,-.02,.052,paint('#65574b'));
      for(let j=0;j<6;j++)plane(c.b,side,u-1.68,u+1.68,3.19+j*.274,3.23+j*.274,.067,shadow);
    }
  }
  for(const u of [7.26,23.26])bay(c,west,u,4.64,3.5,'#63382d');
  bay(c,south,28.41,3.55,3.11,'#735341');
  clerestory(c,north,3.81,6);clerestory(c,east,3.81,5);
  apron(c,[[-1699.8,-1386.7],[-1633.5,-1379.7],[-1633.7,-1367.3],[-1666.2,-1363.2],[-1673.7,-1324.3],[-1685.1,-1323.9],[-1689.8,-1365.5]],'#a59981');
  apron(c,[[-1686,-1354.9],[-1680.7,-1356],[-1673.6,-1293.5],[-1682.4,-1291.7]],'#998872',.121);
}
function substation(c,r){
  const Y=grade(c,r),walls=solid(c,r,Y,5.27,'#d0cdbf','brick',.28,'#787368');
  flat(c,r,Y,5.27,'#929692','#aaa899',.15);
  const f=walls[2];
  for(const u of [1.9,5.16]){
    bay(c,f,u,2.62,2.97,'#385d81');
    plane(c.b,f,u-1.35,u+1.35,3.53,4.66,.034,paint('#1a324a'));
    for(let i=0;i<7;i++)block(c.b,f,u-1.30,u+1.30,3.57+i*.153,3.64+i*.153,.051,.126,paint('#57728b'));
    for(const t of [-.48,.48])block(c.b,f,u+t-.035,u+t+.035,3.53,4.66,.064,.138,paint('#26425c'));
    c.b.face(f.point(u-.52,2.02,.153),f.point(u-.83,1.56,.153),f.point(u-.21,1.56,.153),paint('#d2ab4b'));
    beam(c.b,f.point(u-.47,1.886,.165),f.point(u-.578,1.669,.165),.033,.03,metal);
  }
  // Open concrete frame still visible to the west of the transformer kiosk.
  const p=(x,z,h)=>[x,Y+h,z],sx=-1674,sz=-1324,gray=paint('#807568');
  for(const x of [sx,sx+8.15])for(const z of [sz,sz+6.53]){
    beam(c.b,at(c,[x,z],-.18),p(x,z,8.04),.363,.36,gray);
    c.collision.insert([[[x-.18,z-.18],[x+.18,z-.18],[x+.18,z+.18],[x-.18,z+.18]]]);
    for(const h of [3.1,6.38,7.86]){
      if(x===sx)beam(c.b,p(x,z,h),p(x+8.15,z,h),.29,.36,gray);
      if(z===sz)beam(c.b,p(x,z,h),p(x,z+6.53,h),.26,.32,gray);
    }
  }
  const a=[-1657.6,-1315.8],b=[-1640,-1312.1];
  for(const q of [a,b]){
    const top=at(c,q,8.79);
    beam(c.b,at(c,q,-.19),top,.21,.204,paint('#605443'));
    beam(c.b,at(c,[q[0]+2.25,q[1]-1.19],-.13),at(c,q,7.42),.167,.182,paint('#837562'));
    for(let i=0;i<3;i++)beam(c.b,at(c,q,7.86+.357*i),at(c,[q[0]+.71,q[1]],7.86+.357*i),.085,.084,metal);
  }
  for(let j=0;j<3;j++)wire(c.b,at(c,a,7.9+j*.355),at(c,b,7.9+j*.355),.68,.025);
}
function oldBase(c,r) {
  // No roof is discernible in any of the three overhead views of this strip.
  const Y=grade(c,r);
  for(let i=0;i<4;i++){
    const f=wallFrame(r[i],r[(i+1)%4],Y);
    block(c.b,f,0,f.length,-.49,.43,-.49,0,paint('#878376'));
    if(i%2)for(let t=2;t<f.length;t+=6.2)block(c.b,f,t,t+.48,.43,.73,-.48,0,paint('#837564'));
  }
  apron(c,r,'#6e7048',.071);
}


function store65(c,r) {
  const Y=grade(c,r),h=6.54;
  const [north,east,south,west]=solid(c,r,Y,h,'#c8c7b8','plaster',.34,'#817f78');
  pitched(c,[r[1],r[2],r[3],r[0]],Y,h,1.12,'#72777d','#d0d0c1',1,2.7);
  for(const f of [south,west]){
    plane(c.b,f,0,f.length,.31,1.29,.023,paint(cobalt));
    ribs(c,f,h,'#a6a49c',0,.36,.276);
    border(c,f,h,cobalt);
    for(const x of [.065,f.length-.065])block(c.b,f,x-.187,x+.187,.21,h,0,.14,paint(cobalt));
  }
  for(const x of [18.3,37.3]){
    plane(c.b,south,x-1.15,x+1.15,.245,h,.047,paint('#35618a'));
    light(c,south,x,4.09,2.01,1.51,3,3,trim,.046);
  }
  for(let i=0;i<4;i++)bay(c,north,5.48+i*12.5,4.72,3.84,'#4f5f69',true);
  awning(c,north,0,55,5.06,6.08,'#6490bc',6.1);
  bay(c,east,3.27,3.58,3.64,'#49596b');
  bay(c,east,15.7,1.35,2.39,'#6c6e60');
  awning(c,east,0,east.length,4.63,6.68,'#b4b4ac');
  for(const [i,h] of [[6.2,14],[8.15,11],[10.1,13],[12.05,9]])stack(c,east,i,3.21,1.75,h);
  for(const x of [3.35,11.22])bay(c,west,x,4.76,3.92,cobalt);
  apron(c,[[-1625,-1377],[-1605,-1372],[-1554,-1362.6],[-1546,-1331.5],[-1578,-1323.4],[-1621,-1323]],'#a29e92');
}

function threeBays(c,r){
  const Y=grade(c,r),h=6.96;
  const [north,east,south,west]=solid(c,r,Y,h,'#cbc8b8','plaster',.43,'#776e63');
  const L=south.length;
  const nw=mix(r[0],r[3],.119),ne=mix(r[1],r[2],.119);
  pitched(c,[nw,ne,r[2],r[3]],Y,h,1.38,graphite,'#5079a1',3,3.29);
  pitched(c,[r[1],ne,nw,r[0]],Y,h,.61,'#747979','#afb0a7',1,3.76);
  // Three individual blue parapets, with the higher centre and raking sides.
  for(let i=0;i<3;i++){
    const u=L*i/3,v=L*(i+1)/3,centre=(u+v)/2,p=south.point;
    const crest=[[u,7.08],[centre-5.8,7.86],[centre-5.8,8.41],[centre+5.61,8.41],[centre+5.61,7.86],[v,7.08]];
    for(let j=1;j<crest.length;j++){
      const [x,y]=crest[j-1],[a,b]=crest[j];
      beam(c.b,p(x,y,.18),p(a,b,.18),.102,.124,paint('#395876'));
      if(a===x)continue;
      c.b.quad(p(x,5.98,.159),p(a,5.98,.159),p(a,b,.159),p(x,y,.159),paint('#547fa8'));
      c.detail(g=>{
        for(let t=x+.19;t<a-.08;t+=.26)plane(g,south,t,t+.041,5.99,y+(b-y)*(t-x)/(a-x),.171,paint('#426688'));
      });
    }
    border(c,wallFrame(point(south,u,.16),point(south,v,.16),Y),6.13,'#384f66');
  }
  // Two loading aprons and a red two-storey office at the eastern end.
  plane(c.b,south,0,23.07,.332,6.09,.084,paint('#ac3e33'));
  for(const x of [3.18,6.85,13.13,16.82,20.42])for(const y of [.88,3.82])light(c,south,x,y,1.61,1.72,2,5,trim,.098);
  plane(c.b,south,8.2,11.93,.32,6.09,.096,paint('#d8c9aa'));
  bay(c,south,10.08,1.74,2.41,'#ceccc3',true);
  for(const x of [2.71,4.12,18.6])cooler(c,south,x,2.91,.107);
  for(const x of [31,43.7,57.5,70.8])bay(c,south,x,4.58,3.83,'#666557',true);
  for(let i=0;i<9;i++)light(c,south,27+i*6.08,4.06,4.46,1.28,5,1,metal);
  awning(c,south,24.31,L-.1,5.15,5.99,'#858785',6.3);
  for(const i of [27.7,36.2,37.95,49.63,51.43,61.43,64.91,66.84,74.9])
    stack(c,south,i,2.71,1.62,8+Math.round(i)%6,i%3>1);
  for(const f of [east,west,north]){
    border(c,f,h,'#455969');
    panels(c,f,h,7.62,'#abab9f');
    for(const u of (f===west?[.01,.375,.75,.987]:[.01,.312,.69,.987]))drain(c,f,u*f.length,.02,h);
  }
  for(const u of [12.44,25.81,38.41])bay(c,east,u,6.19,4.91,cobalt);
  for(const x of [5.12,19.8,32.08,44.29])light(c,east,x,4.71,2.26,1.16,3,3);
  for(const x of [52.37,55.5,60.69])for(const y of [1.07,3.86])light(c,east,x,y,1.68,1.52,2,5);
  for(const x of [63.02,64.16]){
    const p=east.point;
    beam(c.b,p(x,rel(c,east,x,.54)+.02,.54),p(x,8.85,.54),.405,.407,paint('#aab0ad'));
    beam(c.b,p(x,8.85,.54),p(x,9.02,-.22),.402,.419,metal);
  }
  for(const x of [18.12,45.13,66.2])bay(c,north,x,4.78,4.59,slate);
  clerestory(c,west,4.28,8,3.55);bay(c,west,15,4.29,4.02,'#817364');
  apron(c,[[-1612,-1456.3],[-1594,-1460],[-1523,-1450],[-1528,-1425],[-1582,-1428],[-1588,-1382.8],[-1624,-1377.3]],'#aca898');
  apron(c,[[-1518,-1449.8],[-1458,-1437],[-1447.7,-1364.2],[-1516.4,-1365.4],[-1507,-1400]],'#a19a87');
  apron(c,[[-1595,-1385.5],[-1508.9,-1374.85],[-1485,-1368.5],[-1488,-1334.7],[-1549.3,-1325.7],[-1553,-1354],[-1596,-1365.4]],'#9c9b92',.124);
  // A strip of grass alongside the paved approach, between the rear
  // yard and the eastern loading doors.
  apron(c,[[-1500.5,-1424.4],[-1491,-1420],[-1495,-1385],[-1505.8,-1384.1]],'#788353',.137);
  const row=wallFrame([-1493.5,-1341.9],[-1516,-1338.52],0);
  for(const [u,d,h] of [[1,0,7],[3.3,1,9],[5.9,-.41,8],[8.18,.2,6],[11.6,0,8],[14.5,-.5,4],[18,-.28,7]])stack(c,row,u,d,2.1,h,false);
  entrance(c);
}
function entrance(c) {
  const left=[-1486.72,-1364.32],right=[-1477.1,-1363.41];
  const Y=Math.max(c.at(...left),c.at(...right)),f=wallFrame(right,left,Y),L=f.length;
  for(const u of [0,L]){
    block(c.b,f,u-.12,u+.12,rel(c,f,u)-.21,5.71,-.1,.1,paint('#375a86'));
    // The pair of gates stands open inside the yard, leaving the drive clear.
    const gate=wallFrame(point(f,u,-.18),point(f,u+(u ? .94 : -.94),-4.71),Y);
    for(const y of [.16,.32,1.96,2.42])block(c.b,gate,0,gate.length,y,y+.066,-.022,.033,paint('#345e7b'));
    for(let x=0;x<gate.length;x+=.21)block(c.b,gate,x,x+.037,.18,2.54,-.036,.041,metal);
    c.collision.insert([rectangle(gate,0,gate.length,-.07,.07)]);
  }
  plaque(c,f,L/2,5.34,.138,'ФАБИО-РУС',L-.17,1.017,'#274974','#efebdf');
  for(const [a,b] of [[[-1511,-1370.3],[-1512.3,-1362.9]],[[-1512.3,-1362.9],left],[right,[-1472.1,-1362.87]],[[-1466.25,-1362.3],[-1454.1,-1361.2]]]){
    const g=wallFrame(a,b,Y),n=Math.round(g.length/3.9);
    c.collision.insert([rectangle(g,0,g.length,-.11,.11)]);
    for(let j=0;j<n;j++){
      const u=g.length*j/n,v=g.length*(j+1)/n,h=rel(c,g,(u+v)/2)+2.27;
      block(c.b,g,u,v,h-2.7,h,-.12,.12,paint('#9a9485'));
      block(c.b,g,u-.08,u+.08,h-2.48,h+.096,-.16,.16,paint('#b4ab96'));
      c.detail(q=>{
        for(let s=0;s<5;s++)for(let i=0;i<3;i++){
          const x=u+(v-u)*(s+.5)/5,y=h-.47-i*.66;
          for(const k of [-1,1])q.quad(g.point(x-.28,y,.124),g.point(x,y+.28*k,.124),
            g.point(x+.28,y,.124),g.point(x,y,.18),paint(k===1?'#aaa593':'#7d7a6e'));
        }
      });
    }
  }
  const gate=wallFrame([-1466.39,-1361.27],[-1472.03,-1361.79],0);
  const mast=[-1471.1,-1332.1];
  const top=at(c,mast,9.57);
  beam(c.b,at(c,mast,-.12),top,.22,.22,paint('#665645'));
  const cross=wallFrame(mast,[-1470.2,-1331.78],top[1]);
  const holder=point(gate,gate.length-.58,-2.78);
  const anchor=at(c,holder,4.76);
  beam(c.b,at(c,holder,2.12),anchor,.106,.113,metal);
  for(let j=0;j<4;j++){
    const y=-.33-j*.285;
    block(c.b,cross,-.51,.58,y-.042,y+.042,-.05,.047,metal);
    wire(c.b,cross.point(.42,y+.086),[anchor[0],anchor[1]-.12*j,anchor[2]],1.16,.023);
  }
  const cabin=rectangle(gate,0,gate.length,-5.3,0);
  const w=smallBlock(c,cabin,2.94,'#c9c9c2','#285386');
  bay(c,w[0],1.18,1.05,2.23,'#43586e');
  light(c,w[0],3.67,1.14,1.79,1.31,2,1);
  light(c,w[1],2.37,1.1,2.14,1.29,2,2);
  ribs(c,w[0],2.93,'#b5b6ae');ribs(c,w[1],2.93,'#b5b6ae');
  apron(c,[[-1487.7,-1366],[-1451,-1362.7],[-1434,-1349],[-1437.9,-1334],[-1462,-1325],[-1477.5,-1327],[-1487,-1336]],'#969289',.108);
  apron(c,[[-1483.8,-1333.5],[-1467.6,-1335.4],[-1463.1,-1313.8],[-1480.65,-1312.8]],'#868379',.126);
  apron(c,[[-1474.3,-1335.9],[-1471.7,-1336.3],[-1469.1,-1331.5],[-1470.4,-1329.2],[-1473.4,-1330.5]],'#777d4f',.165);
  for(const [z,k] of [[-1355,4],[-1351.9,2],[-1348.8,0],[-1342.6,1]])car(c,-1483.12,z,267,k);
  car(c,-1461.44,-1357.5,3,2);car(c,-1458.42,-1357.3,4,4);
}
function eastStore(c,r) {
  const Y=grade(c,r),f=wallFrame(r[0],r[1],Y),p=(u,d)=>point(f,u,-d);
  const h=5.26,main=[r[0],r[1],p(16.4,44.1),p(.073,44.1)];
  const [north,east,south,west]=solid(c,main,Y,h,'#ceb7a3','brick',.32,'#796d65');
  pitched(c,main,Y,h,1.08,brick,'#bba38b');
  for(const side of [west,east]){
    panels(c,side,h,5.45,'#b39e89');border(c,side,h,'#793f38');
    for(const x of [.28,21.95,43.75])drain(c,side,x,.12,h);
  }
  for(const u of [5.36,14.92,27.82,38.06])bay(c,west,u,4.71,3.99,'#675044');
  bay(c,north,6.8,4.61,3.89,'#734c43');
  const annex=[main[3],main[2],p(16.48,62.77),r[6]],A=solid(c,annex,Y,4.33,gray,'stone',.28);
  flat(c,annex,Y,4.33,'#637279');
  c.polygon(c.b,[rectangle(f,0,16.4,-62.65,-55.56)],Y+4.36,paint('#b6b7af'));
  bay(c,A[3],8.7,3.88,3.57,slate);
  clerestory(c,A[2],2.5,3,1.78);
  const tip=[r[5],p(16.48,62.77),r[2],r[3]],T=solid(c,tip,Y,3.31,'#c7bfb0','brick',.24);
  flat(c,tip,Y,3.31,'#81685c','#846659',.07);
  bay(c,T[2],4.5,1.34,2.24,'#705e4b');light(c,T[2],1.91,1.13,1.33,1.33,2,0);
  light(c,T[3],3.07,1.11,1.31,1.26,2,2);
}

