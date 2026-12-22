// Размерные листы используют исходные координаты модели дома. A4, 1:50.
import {H,roofAt,soffit,pitch,stovePoint} from '../src/garden19/house-plan.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const album=JSON.parse(await readFile('src/garden19/album.json','utf8'));
const S=120,ink='#253f38',pine='#2e6250',light='#edf1e9',faint='#8a9990',brown='#754938',gold='#98502d',blue='#366b80',edge='#9c8566',paper='#fdfbf5',g='#d7e6dd',wallInk='#443d31',ochre='#ead2aa';
const style='<style>*{box-sizing:border-box}html,body{margin:0;background:#d6dcd7}svg{display:block;width:100%;height:auto;background:'+paper+';font-family:"Segoe UI",sans-serif;page-break-after:always}svg:last-child{page-break-after:auto} @page{size:A4 landscape;margin:0}text{font-variant-numeric:tabular-nums} @media print{body{background:#fff}svg{width:297mm;height:209.98mm}}</style>';
const pages=[];let buf='',offset=0;
const X=z=>180+offset+(H.porch-z)*S,Y=x=>177+(x+H.half)*S,P=(x,z)=>[X(z),Y(x)];
const nn=(m,d=2)=>m.toFixed(d).replace('.',',');
const mm=x=>Math.round(x*1000);
function path(d,stroke=ink,w=2,fill='none',other=''){buf+='<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'" '+other+'/>'}
function l(x,y,u,v,c=ink,w=1,dash=''){path('M'+x+' '+y+' L'+u+' '+v,c,w,'none',dash?'stroke-dasharray="'+dash+'"':'')}
function line(x,z,u,v,...a){l(...P(x,z),...P(u,v),...a)}
function rec(x,y,w,h,fill,stroke='none',sw=1,rx=0){buf+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" rx="'+rx+'"/>'}
function rect(x,z,w,d,...a){rec(X(z+d/2),Y(x-w/2),d*S,w*S,...a)}
function dot(x,y,r,c,stroke='none',w=1.4){buf+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'}
function txt(x,y,s,n=18,c=ink,a='middle',w=400,rot=0,font='Segoe UI'){
 buf+='<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-family="'+font+'" fill="'+c+'" font-weight="'+w+'" font-size="'+n+'" '+(rot?'transform="rotate('+rot+' '+x+' '+y+')"':'')+'>'+s+'</text>'
}
function label(x,z,...a){txt(...P(x,z),...a)}
function rule(y){l(1070,y,1708,y,'#c7cabc',1.6)}
function begin(name,i,sub){
 offset=i===2?-77:0;buf='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1782 1260" role="img" aria-label="'+name+'"><defs><pattern id="pat'+i+'" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-1 8L8 -1M3 13L13 3" stroke="#d0c3ab" stroke-width="1.2"/></pattern></defs>';
 txt(71,53,'ЧУСОВОЙ     /     ЧМЗ-1     /     УЧАСТОК 19',19,pine,'start',650);txt(69,107,name,48,ink,'start',400,0,'Georgia');
 txt(988,102,sub,19,pine,'end');txt(1708,63,'РЕКОНСТРУКЦИЯ ПО ФОТО     ·     0'+i+' / 04',18,gold,'end',650);
 l(71,132,1709,132,ink,2);l(1034,161,1034,1151,'#c3c9bc',1.6)
}
function finish(){
 l(71,1172,1709,1172,ink,1.8);
 for(let i=0;i<4;i++)rec(72+i*60,1207,60,9,i%2?paper:ink,ink,1.1);
 for(let i=0;i<3;i++)txt(72+i*120,1200,i===2?'2 м':i,15,ink,i===0?'start':'middle');
 txt(369,1215,pages.length===3?'Шкала для листов 1–3  ·  Схема справа 1 ∶ 100':'М 1 ∶ 50 на листе A4',20,ink,'start',600);
 txt(1709,1215,'Размеры в метрах. Это оценки по кадрам и воспоминаниям владельца.',20,ink,'end');buf+='</svg>';pages.push(buf)
}
function info(y,s){txt(1071,y,s,26,ink,'start',600)}
function row(y,s,v,c=ink){txt(1072,y,s,20,ink,'start');txt(1708,y,v,21,c,'end',600)}
function note(y,s,c=ink){s.forEach((t,j)=>txt(1071,y+27*j,t,19,c,'start'))}
function shots(y,data,h){
 const w=(636-14*(data.length-1))/data.length;
 data.forEach(([n,s],i)=>{const x=1071+i*(w+14);buf+='<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice" href="'+album[n]+'"/>';txt(x,y+h+24,'№ '+n+'   '+s,16,ink,'start',500)})
}
function dims(a,b,q,guide,vert=false,caption){
 const u=Math.min(a,b),v=Math.max(a,b);
 const ln=(x,y,d,e,...args)=>vert?l(y,x,e,d,...args):l(x,y,d,e,...args)
 for(const x of [u,v]){
  ln(x,guide,x,q+(q>guide?8:-8),faint,.98);
  ln(x-5,q+5,x+5,q-5,ink,1.7)
 }
 ln(u-4,q,v+4,q,ink,1.26);
 const s=caption??nn((v-u)/S);
 if(vert)txt(q-7,(u+v)/2,s,17,ink,'middle',600,-90);
 else txt((u+v)/2,q-8,s,17,ink,'middle',600);
}
function chain(xx,q,ref,vertical=false){for(let i=0;i<xx.length-1;i++)dims(xx[i],xx[i+1],q,ref,vertical)}
function wall(x,z,u,v,w=.10){line(x,z,u,v,wallInk,w*S)}
function windowOn(axis,k,t){
 const [a,b]=H.windows[t];const lineAt=(d,c,w)=>axis==='x'?line(a,k+d,b,k+d,c,w):line(k+d,a,k+d,b,c,w);
 lineAt(0,'#d4eaf0',18);lineAt(0,blue,2.2);
 for(let e of [-.061,.061])lineAt(e,blue,1.55);
 const cross=t=>axis==='x'?line(t,k-.068,t,k+.068,blue,2):line(k-.068,t,k+.068,t,blue,2);
 cross(a);cross(b);cross((a+b)*.5)
}
function door(axis,k,id,rev,side){
 const [a,b]=H.doors[id],j=rev?b:a,t=rev?a:b,w=b-a;
 const p=(x,y)=>axis==='x'?P(x,k+y):P(k+y,x);
 const [x,y]=p(j,0),[xe,ye]=p(t,0),[xo,yo]=p(j,side*w);
 l(x,y,xe,ye,paper,19);l(x,y,xo,yo,pine,3.7);
 const sweep=(xe-x)*(yo-y)-(ye-y)*(xo-x)>0?1:0;
 path('M'+xe+' '+ye+' A'+w*S+' '+w*S+' 0 0 '+sweep+' '+xo+' '+yo,pine,1.6,'none','stroke-dasharray="5 4"');
 dot(x,y,3,pine)
}
function pin(x,z,c=gold){
 const [a,b]=P(x,z);dot(a,b,11,paper,c,2.5);dot(a,b,5,c);
 l(a-16,b,a+16,b,c,1);l(a,b-16,a,b+16,c,1)
}
function object(id,s,t=0,c=ochre){
 const [x,z,w,d]=H.furniture[id];
 rect(x,z,w,d,c,edge,1.65,4);
 if(['sofa','firstSofa','armchair'].includes(id)){
   const dir=id==='firstSofa'?1:-1;rect(x+dir*(w/2-.08),z,.135,d-.046,'#c49a6b',edge,1,5);
   for(let a of [-1,1])rect(x,z+a*(d/2-.055),w-.046,.083,'#eedec4',edge,1,3)
 }
 if(id==='bed'){rect(x+w*.5-.235,z,.367,d*.69,'#fbf1da',edge,1.3,6)}
 if(s)txt(X(z)+(t?5:0),Y(x)+(t?0:6),s,16,ink,'middle',500,t)
}
function step(above=false){
 const {foot,head,outer,inner,n}=H.flight,az=(outer+inner)/2;
 if(above)rect((H.inner+head)/2,(H.stop+outer)/2,H.inner-head,H.stop-outer,'#f4eddd');
 rect((head+foot)/2,az,foot-head,inner-outer,'#f0e2c9',edge,1.6);
 for(let i=1;i<n;i++)line(head+i*(foot-head)/n,outer,head+i*(foot-head)/n,inner,edge,1.25);
 line(foot-.05,az,head+.025,az,pine,3.4);
 for(let s of [-1,1])line(head+.018,az,head+.155,az+s*.086,pine,3.25);
}
function mark(x,z,n){dot(...P(x,z),13,pine);label(x+.047,z,n,16,'white','middle',600)}
function room(x,z,name,s,n=22){label(x,z,name,n,pine,'middle',650);if(s)label(x+.203,z,s,17,pine)}


{
 const {half:w,end:t,porch:p,wall:k,front:z,west:a,east:b,bath:v,reach:r}=H;
 begin('Первый этаж',1,'Аллея слева  ·  Теплица справа');
 rect(0,0,w*2,t*2,'#f5eddc');rect((-w+a)/2,(t+p)/2,a+w,p-t,'#f5eddc');
 rect((-w+a)/2,(v-t)/2,w+a,v+t,'#e8eeeb');rect((-w+a)/2,(v+p)/2,w+a,p-v,'#eee9d9');
 rect((w+b)/2,0,w-b,t*2,'#f4e7d6');
 const en=H.entry;
 rect(a+en.deck/2,(en.rim+t)/2,en.deck,en.rim-t,'#f5ead8',edge,1.7);
 for(let j=0;j<2;j++)rect(a+en.deck+(j+.5)*en.tread,(en.low+en.split)/2,en.tread,en.split-en.low,'#efe3d1',edge,1.6);
 line(a+.022,en.rim,a+en.deck,en.rim,brown,5);line(a+en.deck,en.rim,a+en.deck,en.split+.056,brown,5);
 for(const [id,s,t] of [['bench',''],['seatBath',''],['desk','Стол'],['shoes',''],['bags',''],['bed','Кровать',-90],['chest','Тумба'],['firstSofa','Диван'],['buffet','Буфет'],['dining','Стол'],['wardrobe','Шкаф',-90],['coats','']])object(id,s,t);
 for(const x of [-3.301,-2.866,-2.448])dot(...P(x,-1.96),13,'#fff8ea',edge);
 for(const [u,v]of [[H.heater,'#757874'],[H.bathTank,'#b8c6c4'] ])rect(u.x,u.z,u.w,u.d,v,wallInk,1.7,2);
 const {w:sw,d:sd}=H.stove;
 const stoveOutline=[[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>P(...stovePoint(u*sw/2,v*sd/2)).join(','));
 path('M'+stoveOutline.join(' L')+' Z',wallInk,1.8,'#88776a');
 line(...stovePoint(sw/2,-sd*.395),...stovePoint(sw/2,sd*.395),wallInk,5.2);
 const bench=H.shelf;
 rect(bench.x-.049,bench.z,.101,bench.length,'#9ca8a4',edge,1.4);
 const fold=bench.x-bench.reach;
 for(const side of [bench.z-bench.length/2,bench.z+bench.length/2])line(bench.x-.101,side,fold,side,pine,1.55,'5 4');
 line(fold,bench.z-bench.length/2,fold,bench.z+bench.length/2,pine,1.55,'5 4');
 rect((H.flight.head+b)/2,(H.stop+H.pantry.front)/2,H.flight.head-b,H.stop-H.pantry.front,'#e4dfce');
 step();
 wall(-k,p-.07,-k,-z-.065,.14);wall(k,t,k,-t,.14);
 wall(-w,-z,w,-z,.14);wall(-w,p-.07,a,p-.07,.14);
 wall(a-.07,p,a-.07,z,.14);wall(a-.14,z,w,z,.14);
 wall(-k,v,a,v);wall(a,z,a,-z);wall(b,z,b,-z);
 // Продольные стены по внутренней поверхности дают по 140 мм на наружную обшивку.
 windowOn('x',-z,'bed');windowOn('x',-z,'parlour');windowOn('x',-z,'vent');
 windowOn('z',-k,'bath');windowOn('z',-k,'side');windowOn('x',p-.07,'veranda');windowOn('z',k,'north');
 door('z',a-.07,'outside',true,1);door('x',v,'bath',true,1);door('z',a,'living',false,1);
 const [aa,bb]=H.doors.second;line(b,aa,b,bb,paper,16);line(b,aa,b,bb,pine,1.4,'5 4');
 line(H.flight.foot,H.pantry.front,b,H.pantry.front,edge,3);
 door('x',H.pantry.front,'pantry',false,-1);
 label(1.676,1.864,'3',18,pine,'middle',700);
 for(const A of [H.bathPipe,H.flue])pin(A.x,A.z);
 const washWidth=nn(a+H.inner-H.partition/2);
 room(-3.026,-1.101,'Баня',washWidth+' × 2,80');
 room(-2.656,2.029,'Веранда','до '+washWidth+' × 2,96',19);
 room(-.196,-.445,'Первая комната',nn(b-a-H.partition)+' × 4,36',21);
 room(2.76,-.203,'Вторая комната',nn(H.inner-b-H.partition/2)+' × 4,36',21);
 label(a+1.548,3.353,'Крыльцо',18,gold);label(a+1.815,3.353,'Вход ↑',18,pine,'middle',600);
 mark(-2.202,.371,'1');mark(2.215,-.125,'2');
 txt(X(1.463),Y(a+.23),'0,80',15,pine);txt(X(.611),Y(1.165),'0,90',15,pine);
 txt(X(1.542),Y(3.519),'Вверх',16,pine,'middle',600);
 dims(X(p),X(-t),1129,Y(w),false);chain([X(p),X(t),X(-t)],1151,Y(w));
 dims(Y(-w),Y(w),974,X(-t),true);chain([Y(-w),Y(a),Y(b),Y(w)],939,X(-t),true);
 chain([X(p),X(v),X(-t)],157,Y(-w));
 chain([Y(-w),Y(a)],158,X(p),true);
 info(186,'Как читается план');
 note(222,['С крыльца попадаем на веранду. Отсюда можно','пройти в баню или в первую комнату. Проход','во вторую выводит к буржуйке и лестнице.']);
 rule(303);info(346,'Основные размеры');
 row(384,'Основной объём с обшивкой','7,60 × 4,64');
 row(420,'Выступ веранды',nn(H.porchWidth)+' × 1,50');
 row(456,'Высота пола  /  просвет под домом','0,67  /  ≈ 0,20');
 row(492,'От пола до вагонки на потолке','2,16');
 row(528,'Ширина дверей с крыльца  /  в комнату','0,79  /  0,80');
 row(564,'Дверь в баню с порогом 8 см','0,76 × 1,67');
 rule(597);info(640,'Две печи');
 row(678,'1    Банная печь, корпус','0,42 × 0,67 × 1,16');
 row(714,'      Бак справа от топки','0,33 × 0,67 × 0,61');
 row(751,'2    Буржуйка вместе с ножками','0,66 × 0,36 × 0,80');
 row(787,'      Прутки по памяти владельца','≈ 0,30  ·  Ø 1–2 см',gold);
 shots(826,[['132','Веранда'],['135','Банная печь'],['129','Лестница']],144);
 note(1049,['3     Кладовка под лестницей и площадкой. Дверь','около '+nn(H.doors.pantry[1]-H.doors.pantry[0])+' × '+nn(H.doors.pantry[3]-H.doors.pantry[2])+' м. Счётчик на наружной стене.','Буржуйка развёрнута топкой на десять часов,','если смотреть от окон на лестницу. В бане пунктир','показывает полок в разложенном положении.'],pine);
 finish()
}
{
 begin('Второй этаж',2,'Как при подъёме  ·  Балкон справа');
 const A=H.landing,M=H.mezzanine,L=H.flight,t=H.end,w=H.half,k=H.wall,z=H.front;
 rect(0,0,2*w,2*t,light);
 rect((A.left+A.right)/2,(z+A.back)/2,A.right-A.left,z-A.back,'#f5eddc');
 rect((A.balLeft+A.right)/2,(A.back-t)/2,A.right-A.balLeft,A.back+t,'#e2e9d2');
 rect((A.right+w)/2,(M.wall+z)/2,w-A.right,z-M.wall,'#f0d7ba');
 rect((L.head+w)/2,(M.edge+M.wall)/2,w-L.head,M.edge-M.wall,'#e1c3a2');
 
 for(const [x,u] of [[-w,-2.69],[2.694,w]])rect((x+u)/2,0,u-x,t*2,'url(#pat2)');
 for(const [id,s] of [['sofa','Диван'],['tea','Стол'],['armchair','Кресло'],['cabinet','Шкаф']])object(id,s);
 wall(-k,t,-k,-t,.14);wall(k,t,k,-t,.14);wall(-w,z,w,z,.14);
 wall(A.left,z,A.left,A.back);wall(A.balLeft,A.back,A.balLeft,-z);wall(A.right,z,A.right,-z);
 wall(A.left,A.back,A.right,A.back);
 wall(A.right,M.wall,k,M.wall);
 wall(-w,-z,A.balLeft,-z,.14);wall(A.right,-z,w,-z,.14);
 line(A.balLeft,-z,A.right,-z,pine,5);
 for(let i=0;i<11;i++)line(A.balLeft+.104+i*.235,-z-.049,A.balLeft+.104+i*.235,-z+.055,pine,3.1);
 door('z',A.right,'room',true,-1);
 door('x',M.wall,'loft',false,-1);
 door('z',A.balLeft,'low',false,-1);door('x',A.back,'balcony',true,1);
 windowOn('x',z,'upper');windowOn('x',A.back,'balcony');
 line(A.seam,z,A.seam,A.back,'#927e5d',1.3,'8 6');
 for(const Q of [H.bathPipe,H.flue])pin(Q.x,Q.z);
 step(true);
 line(L.head,M.wall,L.head,M.edge,brown,6);
 for(const a of [M.edge,M.wall])dot(...P(L.head,a),4.8,brown);
 line(L.head,L.outer,L.foot,L.outer,brown,3);
 room(-2.759,.205,'Кладовка у бани','Вход с балкона',18);
 room(2.537,-.849,'Кладовка с гнездом','Общий объём под скатом',18);
 const wide=nn(A.right-.05-A.roomSide);room(-.239,.335,'Комната',wide+' × 3,45');
 txt(X(-1.806)+6,Y(-.178),'Балкон',20,pine,'middle',650,-90);
 txt(X(-2.04)+5,Y(-.21),'2,46 × 0,81',16,pine,'middle',500,-90);
 txt(X(1.649),Y(1.793),'Площадка',17,brown,'middle',600);
 txt(X((M.edge+M.wall)/2),Y(2.872),'Антресоль',16,brown,'middle',650,-90);
 txt(X((M.edge+M.wall)/2),Y(3.482),nn(M.edge-M.wall-.043),16,brown,'middle',650);
 label(2.03,.065,'2',16,gold,'middle',600);label(-2.254,.271,'1',16,gold,'middle',600);
 label(-1.698,-1.75,'≈ 1,40',16,pine,'middle',600);
 label(-3.353,.017,'Скат над кладовкой',17,pine);
 label(3.303,-.909,'Без перегородки',16,pine);
 chain([X(t),X(A.back),X(-t)],156,Y(-w));chain([Y(-w),Y(A.left),Y(A.right),Y(w)],X(-t)+42,X(-t),true);
 dims(Y(-w),Y(w),X(-t)+85,X(-t),true);
 chain([X(t),X(M.wall),X(-t)],1123,Y(w));dims(X(t),X(-t),1151,Y(w));
 chain([Y(A.right),Y(L.head),Y(L.foot)],X(t)-47,X(t),true);
 txt(X(t)-99,Y(2.35),'Подъём ↑',18,pine,'middle',600,-90);
 info(186,'У верхней ступени');
 note(223,['Прямо — белая дверь со стеклом. Справа — вход','в кладовку с гнездом и трубой буржуйки. Дальше','под скатом пространство ничем не разделено.']);
 rule(306);info(350,'Комната и балкон');
 row(389,'Ширина комнаты  /  балкона в свету',wide+'  /  '+nn(A.right-A.balLeft-H.partition));
 row(426,'Глубина балкона от плоскости фронтона','1,00');
 row(463,'Высота потолка у дивана и у шкафа',nn(A.knee-H.upper)+'  /  '+nn(A.flat-H.upper));
 row(500,'Окно в сторону аллеи','1,10 × 1,02');
 row(537,'Остеклённая дверь в комнату',nn(H.doors.room[1]-H.doors.room[0])+' × '+nn(H.doors.room[3]-H.upper));
 row(574,'Дверь с балкона к трубе бани','≈ 0,68 × 1,40',gold);
 rule(608);info(649,'Лестница и антресоль');
 row(687,'Площадка в свету',nn(L.head-A.right-H.partition/2)+' × '+nn(A.front-M.wall-.043));
 row(724,'Ширина марша  /  зазор у стены',nn(L.inner-L.outer)+'  /  ≈ '+nn(H.stop-L.inner));
 row(761,'Дверь в кладовку с гнездом','0,68 × 1,57');
 shots(802,[['139','Комната'],['140','Дверь'],['141','С балкона']],188);
 note(1077,['Короткие перила стоят между площадкой и антресолью.','Стена с дверью идёт прямо, вдоль антресоли перил нет.','Штриховкой показаны низкие места под кровлей.'],pine);
 finish()
}

{
 begin('Разрез дома',3,'Со стороны аллеи  ·  Лестница справа');
 const Y=h=>1073-S*h,X=x=>555+S*x;
 const {floor:f,upper:u,inner:k,ceiling:h,ridge:r,over:o,eave:e,half:w,landing:A,flight:L}=H;
 function run(x,y,a,b,c=wallInk,t=8){l(X(x),Y(y),X(a),Y(b),c,t)}
 function R(a,b,c,d,col){rec(X(a),Y(d),(c-a)*S,(d-b)*S,col)}
 R(-w,H.ground,w,f,'#d1b185');R(-w,f,H.west,h,'#ebece0');R(H.west,f,H.east,h,'#f6ebd5');R(H.east,f,w,h,'#f3e8d7');
 R(-w,h,L.head,u,'#c4a87b');
 path('M'+X(-w)+' '+Y(u)+' L'+X(w)+' '+Y(u)+' L'+X(0)+' '+Y(r-.089)+' Z',ink,1,light);
 path('M'+X(A.roomSide)+' '+Y(u)+' V'+Y(A.knee)+'L'+X(A.seam)+' '+Y(A.flat)+' H'+X(A.right)+'V'+Y(u)+'Z','none',0,'#f6e5c8');
 run(-4.04,0,3.786,0,pine,2);
 for(let x of [-3.575,H.west,H.east,3.579])R(x-.125,0,x+.125,H.ground,wallInk);
 for(let x of [-H.wall,H.wall])run(x,.2,x,3,wallInk,14);
 for(let x of [H.west,H.east])run(x,f,x,h);
 run(-w,f,w,f,brown,4.7);run(-w,h,L.head,h,edge,5);run(-w,u,L.head,u,brown,5);
 run(-o,e,0,r);run(0,r,o,e);run(A.left,u,A.left,A.knee);run(A.left,A.knee,A.seam,A.flat,brown,6);run(A.seam,A.flat,A.right,A.flat);
 run(A.right,A.flat,A.right,u);run(A.right,A.flat,-A.seam,A.flat,edge,4);run(-A.seam,A.flat,3.795,soffit(3.795),edge,4);
 const j=(A.roomSide+A.seam)*.5,i=soffit(j),t=Math.hypot(1,pitch);
 run(j,i,j-H.roofGap*pitch/t,i+H.roofGap/t,gold,3);
 dot(X(j),Y(i),4,gold);l(X(j),Y(i),X(-2.965),Y(5.753),gold,1.9);
 txt(X(-3.118),Y(6.026),'≈ 10 см',25,gold,'middle',600);
 txt(X(-3.118),Y(5.823),'От кровли до вагонки',16,pine);
 for(let i=0;i<L.n;i++){
  const p=j=>L.foot-(L.foot-L.head)*j/L.n,yy=f+L.rise*(i+1)/L.n;
  run(p(i),yy,p(i+1),yy,brown,4);run(p(i),yy-L.rise/L.n,p(i),yy,brown,3)
 }
 run(L.foot,f+.754,L.head,u+.738,brown,5);
 for(let j=0;j<=9;j++){
  let x=L.foot+(L.head-L.foot)*j/9,yy=f+(u-f)*j/9;
  run(x,yy+.059,x,yy+.745,brown,2.8)
 }
 const lo=H.bathPipe.x,hi=H.flue.x;
 for(const [x,z,y]of [[lo,H.heater,5.89],[hi,H.stove,5.673]]){
  run(x,f+z.h,x,y,brown,13);R(z.x-z.w/2,f+(z.leg||0),z.x+z.w/2,f+z.h,'#64594d');
  if(z.leg)for(let s of [-1,1])run(z.x+.259*s,f,z.x+.259*s,f+.301,ink,2.3);
  else {
   R(lo-.206,f+z.h,lo+.206,u+H.bathPipe.rise,'#d9d4c2');
   R(lo-.206,u,lo+.206,u+H.bathPipe.rise,'#b37d5a');
   for(let j=1;j<4;j++)run(lo-.206,u+H.bathPipe.rise*j/4,lo+.206,u+H.bathPipe.rise*j/4,'#f1e1c9',1.1);
   run(lo-.207,u+.163,-2.689,u+.333,edge,1.5);
   txt(X(-2.742),Y(u+.363),'0,30 м',16,brown,'end',600)
  }
  run(x-.137,y,x+.137,y,wallInk,4);
  txt(X(x),Y(y)-14,x===lo?'Баня':'Буржуйка',17,brown,'middle',600)
 }
 for(let [x,txt1]of [[-2.904,'Баня'],[-.284,'Первая комната'],[3.036,'Лестница']])txt(X(x),Y(x>1?2.594:1.623),txt1,19,pine,'middle',600);
 txt(X(.005),Y(4.231),'Комната',20,pine,'middle',600);
 dims(Y(f),Y(h),X(.825),X(.945),true);
 dims(Y(u),Y(A.flat),X(.769),X(.9),true);
 dims(Y(u),Y(A.knee),X(-1.483),X(A.roomSide),true,nn(A.knee-u));
 chain([Y(0),Y(f),Y(u)],60,X(-w),true);
 dims(X(-w),X(w),1123,Y(.2));
 dims(Y(h),Y(r),990,X(0),true,'3,73');
 txt(555,211,'Отметка конька',18,pine);txt(554,249,'≈ '+nn(H.ridge)+' м',29,ink,'middle',600);
 txt(555,1149,'Проекция на поперечную плоскость. Балкон и выступ веранды вне разреза.',17,pine);
 info(185,'Как оценены размеры');
 note(226,['На снимках фасадов сопоставлены одни и те же','углы стен, окна, свесы и конёк. Для фотографий','с телефона использовано фокусное расстояние','из метаданных с поправкой на перспективу.']);
 shots(344,[['98','Веранда'],['105','С аллеи'],['114','Из сада']],154);
 note(571,['Стена за диваном стоит над перегородкой бани.','В кладовке кирпичная часть трубы поднимается','на 30 см от пола, выше проходит круглая труба.']);
 shots(673,[['138','Кресло у балкона'],['137','Труба буржуйки']],169);
 rule(899);info(938,'Что известно приблизительно');
 note(973,['Масштаб задан по нескольким ориентирам, включая','двери и просвет под домом. Для главных размеров','разумно ориентироваться на десятки сантиметров.','Положение перегородок, крутизна и число ступеней','подобраны по кадрам. По памяти длина площадки','около 1–1,2 м. Ширина марша и антресоли оценочная.'],pine);
 finish()
}
{
 begin('Привязка проёмов',4,'Центры проёмов и труб в метрах');
 const {doors:d,windows:w}=H;
 const cols=[76,425,527,675,809,958];
 function head(y,title){
  txt(76,y,title,24,ink,'start',600);
  ['Проём','А','Б','Ширина','Высота','Низ¹'].forEach((v,i)=>txt(cols[i],y+34,v,17,pine,i?'middle':'start',600));
  l(76,y+49,997,y+49,pine,1.5)
 }
 function opening(y,id,k,axis,ref,base){
  const [a,b,c,t]=ref,m=(a+b)/2,x=axis==='x'?m:k,z=axis==='z'?m:k;
  const cells=[id,nn(x+H.half),nn(z+H.end),nn(b-a),nn(t-c),nn(c-base)];
  cells.forEach((v,i)=>txt(cols[i],y,v,19,i===1||i===2?pine:ink,i?'middle':'start',i>0?500:400));
  l(76,y+13,997,y+13,'#d5d9cc',1.25)
 }
 head(185,'Первый этаж');
 const level1=[
 ['Вход с крыльца',H.west,'z',d.outside],['Веранда → комната',H.west,'z',d.living],
 ['Веранда → баня',H.bath,'x',d.bath],['Проход между комнатами',H.east,'z',d.second],
 ['Кладовка под лестницей',H.pantry.front,'x',d.pantry],
 ['Окно веранды на аллею',H.porch,'x',w.veranda],['Боковое окно веранды',-H.half,'z',w.side],
 ['Окно в бане',-H.half,'z',w.bath],['Вентиляция в бане',-H.end,'x',w.vent],
 ['Окно у буфета',-H.end,'x',w.parlour],['Окно над кроватью',-H.end,'x',w.bed],['Окно над тумбой',H.half,'z',w.north]
 ];

 level1.forEach((v,i)=>opening(264+40*i,...v,H.floor));
 head(767,'Второй этаж');
 const level2=[['С площадки в комнату',H.landing.right,'z',d.room],['С площадки в кладовку',H.mezzanine.wall,'x',d.loft],['Выход на балкон',H.landing.back,'x',d.balcony],
 ['Низкая дверь с балкона',H.landing.balLeft,'z',d.low],['Окно на аллею',H.end,'x',w.upper],['Окно на балкон',H.landing.back,'x',w.balcony]];
 level2.forEach((v,i)=>opening(849+43*i,...v,H.upper));
 txt(76,1134,'¹ От пола соответствующего этажа до порога или нижнего края проёма.',18,pine,'start');
 info(187,'Откуда отложены размеры');
 note(225,['Начало обеих осей — наружный угол бани, ближайший','к стеклянной теплице. Вид сверху, как на планах.']);
 const sx=1623,sy=314,scale=60;
 const ax=z=>sx-scale*(H.end+z),ay=x=>sy+scale*(x+H.half);
 rec(ax(H.end),sy,scale*2*H.end,scale*2*H.half,'#f3ecde',wallInk,4);
 rec(ax(H.porch),sy,scale*1.5,scale*2.32,'#e9e5d8',wallInk,4);
 for(let x of [H.west,H.east])l(ax(H.end),ay(x),sx,ay(x),wallInk,3);
 l(ax(H.bath),sy,ax(H.bath),ay(H.west),wallInk,3);
 for(const [point,i]of [[H.bathPipe,1],[H.flue,2]]){
  const x=ax(point.z),y=ay(point.x);
  dot(x,y,12,pine);txt(x,y+6,''+i,16,'#fff','middle',600)
 }
 dot(sx,sy,7,gold);txt(sx+16,sy-8,'0',18,gold,'start',600);
 l(sx-1,sy-14,ax(H.porch),sy-14,gold,2.4);l(sx+18,sy+5,sx+18,ay(H.half),gold,2.4);
 for(const s of [-1,1]){l(ax(H.porch),sy-14,ax(H.porch)+13,sy-14+s*5,gold,2.4);l(sx+18,ay(H.half),sx+18+s*5,ay(H.half)-13,gold,2.4)}
 txt(1452,291,'Б',20,gold,'middle',600);txt(1661,550,'А',20,gold,'middle',600);
 txt(1212,542,'Аллея',18,pine,'middle',500,-90);txt(1695,542,'Теплица',18,pine,'middle',500,-90);
 txt(1546,375,'Баня',17,pine);
 txt(1294,391,'Веранда',17,pine);
 txt(1484,541,'Первая комната',17,pine);
 txt(1484,715,'Вторая комната',17,pine);
 note(814,['А  От стены бани в сторону бака.','Б  От стены под балконом в сторону аллеи.']);
 rule(880);info(917,'Оси труб');
 row(957,'1    Банная печь','А '+nn(H.bathPipe.x+H.half)+'    Б '+nn(H.bathPipe.z+H.end));
 row(995,'2    Буржуйка','А '+nn(H.flue.x+H.half)+'    Б '+nn(H.flue.z+H.end));
 note(1053,['В наружных стенах размеры даны по фасаду,','в перегородках — по средней линии. Сотые доли','метра нужны для совмещения деталей модели.'],pine);
 finish()
}
await writeFile('.build/plot19/dec17/plans.html','<!doctype html><html lang="ru"><meta charset="utf-8"><title>Чусовой. Дом на участке № 19</title>'+style+'<body>'+pages.join('')+'</body></html>');
